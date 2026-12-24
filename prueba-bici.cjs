// La bici entera: salto, derrape, tirón, choques, bajarse despacio y en marcha, la bici que se queda en el mundo y la que acude.
require('./banco-prueba.cjs')(async({p,start,ev,assert})=>{
 await start()
 const r=await ev(()=>{
  const t=test,p=t.player.root.position,m=t.motion,B=t.conduce.B,mal=[],nota={},ok=(si,...q)=>{if(!si)mal.push(q.map(x=>typeof x==='number'?+x.toFixed(3):x).join(' '))}
  const {abs,hypot,max,min,sin,cos}=Math,paso=(n,h=1/60)=>t.sim(n,h),sano=()=>[p.x,p.y,p.z,B.v,B.rumbo,B.curso,B.vy].every(Number.isFinite)
  // La bici está siempre en un solo sitio: o la lleva alguien o está en el suelo.
  const una=que=>ok(t.pedalea?!t.suelta.fuera&&t.player.bici.parent!==t.scene:t.suelta.fuera&&t.player.bici.parent===t.scene,'dónde está la bici',que)
  t.audio.activar(false);t.partida.bici=true;t.vivo.V.visto=true
  const ir=(x,z,a)=>{t.setKeys({});if(t.pedalea)t.alternarBici();t.resetPose(x,z,a);paso(10);t.alternarBici();paso(50);ok(t.pedalea,'subirse');una('al subirse')}
  const calle=()=>ir(526,214,0)
  // ── Salto: se nota, dura lo justo y manteniendo la tecla llega más alto ──
  const salta=(tecla,h=1/60)=>{calle();t.setKeys({KeyW:true});paso(Math.round(1.7/h),h);const y0=p.y;t.conduce.salta();t.setKeys({KeyW:true,Space:tecla});let alto=0,aire=0,cae=0;for(let i=0;i<Math.round(1.2/h);i++){paso(1,h);alto=max(alto,p.y-y0);if(B.aire)aire+=h;for(const e of B.sucesos)if(e.tipo==='cae')cae++}ok(abs(p.y-t.floorAt(p.x,p.z))<.01&&cae===1,'cae una vez',cae);return {alto,aire}}
  const corto=salta(false),largo=salta(true),lento=salta(true,1/30),fino=salta(true,1/120)
  ok(corto.alto>.16&&corto.alto<.36,'salto corto',corto.alto);ok(largo.alto>corto.alto*1.25&&largo.alto<.62,'salto largo',largo.alto);ok(largo.aire>.3&&largo.aire<.62,'tiempo en el aire',largo.aire)
  ok(abs(lento.alto-fino.alto)<.05,'igual a 30 que a 120',lento.alto,fino.alto);nota.salto=[corto,largo,lento,fino]
  // ── Derrape: se cruza, frena, deja marca y al soltarlo da un tirón ──
  for(const lado of [1,-1]){calle();t.setKeys({KeyW:true,ShiftLeft:true});paso(130);const v0=B.v,h0=t.fxBici.vivas;t.setKeys({KeyX:true,[lado>0?'KeyA':'KeyD']:true});let cruz=0,inclina=0,pie=9;for(let i=0;i<30;i++){paso(1);if(abs(B.deriva)>abs(cruz))cruz=B.deriva;inclina=min(inclina,-abs(t.player.bici.userData.inclinacion));const l=t.player.limbs.find(l=>l.s===lado);if(i>16)pie=min(pie,l.sole.y-p.y)}
   const v1=B.v;ok(v0>11&&v1<v0-2.2&&v1>3,'frena derrapando',v0,v1);ok(cruz*lado>.55,'se cruza',cruz);ok(inclina<-.3,'se tumba',inclina);ok(pie<.05&&pie>-.03,'el pie roza el suelo',pie);ok(t.fxBici.vivas>h0+6,'deja marca')
   t.setKeys({KeyW:true});let tiron=0,v2=0;for(let i=0;i<20;i++){paso(1);for(const e of B.sucesos)if(e.tipo==='tiron')tiron=e.f;v2=max(v2,B.v)}
   ok(tiron>.4&&v2>v1+.8,'tirón al soltar',tiron,v1,v2);ok(sano(),'números');nota['derrape'+lado]={v0,v1,v2,cruz,tiron}}
  // ── Choque: rebota, no atraviesa y la cámara no se le mete delante ──
  for(const [x,z,a] of [[526,222,-1.45],[398,330,1.57],[341,415,2.6]]){ir(x,z,a);t.setKeys({KeyW:true});let choque=0,cerca=9;for(let i=0;i<300&&!choque;i++){paso(1);for(const e of B.sucesos)if(e.tipo==='choca')choque=e.f}
   ok(choque>3,'choca',x,z,choque);ok(B.v<.2,'rebota',B.v);for(let i=0;i<24;i++){paso(1);const c=t.camera.position;cerca=min(cerca,hypot(c.x-p.x,c.z-p.z))}ok(cerca>1.4,'cámara al chocar',x,z,cerca);ok(sano(),'números')}
  // ── Bajarse despacio: se queda de pie al lado. Subirse otra vez desde ahí ──
  calle();t.setKeys({KeyW:true});paso(60);t.setKeys({KeyS:true});while(B.v>.2)paso(1);t.setKeys({});paso(20);t.alternarBici();paso(60)
  ok(!t.pedalea&&t.suelta.de_pie,'de pie en su pata',t.suelta.S.modo);const d=t.suelta.distancia(p);ok(d>.2&&d<.75,'a un paso de ella',d);una('al bajarse')
  const g=t.partida.aparcada;paso(80);ok(Array.isArray(t.partida.aparcada)&&hypot(t.partida.aparcada[0]-t.suelta.S.x,t.partida.aparcada[1]-t.suelta.S.z)<.02,'se guarda dónde está',JSON.stringify(t.partida.aparcada||g))
  // ── En marcha: se salta, se cae corriendo y la bici sigue sola hasta tumbarse ──
  calle();t.setKeys({KeyW:true});paso(100);const vb=B.v;t.alternarBici();t.setKeys({});let vuelo=0,corre=0;for(let i=0;i<60;i++){paso(1);vuelo=max(vuelo,p.y-t.floorAt(p.x,p.z));if(t.get().ground)corre=max(corre,m.speed)}
  ok(vuelo>.3,'salta de la bici',vuelo);ok(corre>1.5,'cae corriendo',corre);const x0=t.suelta.S.x,z0=t.suelta.S.z;let n=0;while(!t.suelta.quieta&&n++<900)paso(1)
  ok(t.suelta.quieta&&abs(t.suelta.S.roll)>.9,'acaba tumbada',t.suelta.S.modo,t.suelta.S.roll,n);ok(hypot(t.suelta.S.x-526,t.suelta.S.z-214)>12,'ha rodado');una('tras rodar sola');nota.sola={vb,n,roll:t.suelta.S.roll}
  // ── Un silbido desde lejos y acude ──
  t.resetPose(398,330,1.57);paso(10);ok(t.suelta.distancia(p)>20,'lejos');t.alternarBici();let salto=0;for(let i=0;i<50;i++){const y=p.y;paso(1);salto=max(salto,abs(p.y-y))}ok(t.pedalea&&salto<.2,'acude y se sube',salto);una('al silbar')
  // ── Datos de la partida: ida y vuelta ──
  t.alternarBici();paso(80);const D=t.suelta.datos();t.suelta.aparca(300,470,0);ok(t.suelta.carga(D)&&hypot(t.suelta.S.x-D[0],t.suelta.S.z-D[1])<1e-6,'cargar');ok(!t.suelta.carga(null)&&!t.suelta.carga([1,2])&&!t.suelta.carga([1,NaN,0,0]),'datos rotos')
  // ── Por la orilla: salpica, frena y no se mete en lo hondo ──
  ir(430,541,1.2);t.setKeys({KeyW:true});let hondo=0,vmax=0;for(let i=0;i<150;i++){paso(1);hondo=min(hondo,p.y);if(i>120)vmax=max(vmax,B.v)}ok(hondo<-.08&&hondo>-.5,'entra hasta donde hace pie',hondo);ok(vmax<5,'el agua frena',vmax);nota.agua={hondo,vmax}
  t.setKeys({});paso(20);if(t.pedalea)t.alternarBici();paso(60);una('al final')
  return {mal,nota}})
 console.log(JSON.stringify(r.nota));assert.deepEqual(r.mal,[])
 // ── Lo que se gana montando, las rampas y el taller ──
 const q=await ev(()=>{
  const t=test,p=t.player.root.position,B=t.conduce.B,V=t.vivo,mal=[],nota={},ok=(si,...q)=>{if(!si)mal.push(q.map(x=>typeof x==='number'?+x.toFixed(3):x).join(' '))}
  const {abs,hypot,max,min,sin,cos}=Math,paso=(n,h=1/60)=>t.sim(n,h),bici=t.player.bici,percha=()=>bici.userData.percha
  const ir=(x,z,a)=>{t.setKeys({});if(t.pedalea)t.alternarBici();t.resetPose(x,z,a);paso(10);t.alternarBici();paso(50);ok(t.pedalea,'subirse')}
  const limpio=()=>{delete V.V.hallado.ballenita;V.V.planes.ballenita&&(V.V.planes.ballenita.datos={});V.bici.carga();t.partida.adornos=[];paso(1)}
  const pista=V.bici.pista,uw=i=>{const m=pista.mallas[i],g=m.rotation.y,dx=p.x-m.position.x,dz=p.z-m.position.z;return [dx*sin(g)+dz*cos(g),dx*cos(g)-dz*sin(g)]}
  // Esprintar cansa: sin aliento se llega despacio y el salto se queda corto. Antes de cada intento, un respiro.
  const respira=()=>{t.setKeys({});paso(270,1/30)}
  const ante=(i,u,w,r=0)=>{const m=pista.mallas[i],g=m.rotation.y;ir(m.position.x+sin(g)*u+cos(g)*w,m.position.z+cos(g)*u-sin(g)*w,g+r)}
  // Cada rampa tiene sitio para cogerla y para caer, y deja apuntada su marca
  limpio();nota.saltos=[]
  for(let i=0;i<pista.mallas.length;i++){respira();ante(i,-19,0);t.setKeys({KeyW:true,ShiftLeft:true});let largo=0,lado=0,choca=0;for(let k=0;k<300&&!largo;k++){paso(1);lado=max(lado,abs(uw(i)[1]));for(const e of B.sucesos){if(e.tipo==='choca')choca=e.f;if(e.tipo==='cae'&&uw(i)[0]>2)largo=e.largo}}
   ok(!choca,'rampa libre',i,choca);ok(largo>6&&largo<11,'vuelo de la rampa',i,largo);ok(lado<.4,'sale recta',i,lado);paso(30);ok(pista.banderas[i].g.visible,'banderita',i);ok(abs(Object.values(V.V.planes.ballenita.datos).find(d=>abs(d-largo)<.06)-largo)<.06,'marca guardada',i,largo);nota.saltos.push(+largo.toFixed(1))}
  // Volando y con la tecla del freno, las piernas se abren de par en par; al caer vuelven a los pedales, y si uno se tira en marcha no se queda el gesto
  {const separa=()=>{const [a,b]=t.player.limbs.map(l=>l.sole);return hypot(a.x-b.x,a.z-b.z)};respira();ante(1,-16,0);t.setKeys({KeyW:true,ShiftLeft:true});for(let k=0;k<320&&!B.aire;k++)paso(1);paso(1);const antes=separa();t.setKeys({KeyW:true,KeyX:true});let abre=0;for(let k=0;k<60&&B.aire;k++){paso(1);abre=max(abre,separa())}t.setKeys({KeyW:true});paso(40);const luego=separa();ok(antes<.45&&abre>.72&&luego<.45,'piernas al aire',antes,abre,luego);nota.piernas=+abre.toFixed(2)
   ante(1,-16,0);t.setKeys({KeyW:true,ShiftLeft:true});for(let k=0;k<320&&!B.aire;k++)paso(1);t.setKeys({KeyX:true});paso(8);ok(t.motion.alaBici===1,'abre');t.alternarBici();t.setKeys({});paso(2);ok(!t.motion.alaBici,'sin gesto a pie');paso(90);t.alternarBici();paso(60);limpio()}
  // Saltando justo en el labio se llega más lejos
  respira();ante(2,-19,0);t.setKeys({KeyW:true,ShiftLeft:true});let hop=0,lejos=0;for(let k=0;k<320&&!lejos;k++){paso(1);if(!hop&&uw(2)[0]>.5){hop=1;t.conduce.salta();t.setKeys({KeyW:true,ShiftLeft:true,Space:true})}for(const e of B.sucesos)if(e.tipo==='cae'&&uw(2)[0]>2)lejos=e.largo}ok(lejos>nota.saltos[2]+2,'salto en el labio',lejos,nota.saltos[2]);nota.labio=lejos
  // De lado y por detrás no se entra: choca la rueda, no el sillín
  ante(2,0,-7,Math.PI/2);t.setKeys({KeyW:true});paso(150);ok(uw(2)[1]<-1.1,'de lado',uw(2)[1]);ante(2,7,0,Math.PI);t.setKeys({KeyW:true});paso(150);ok(uw(2)[0]>1.3,'por detrás',uw(2)[0])
  // Un bordillo del paseo se sube; un cromo que ya no existe no rompe la bici
  ir(290.33,372,0);t.setKeys({KeyW:true});paso(130);ok(p.z>381,'sube el bordillo del paseo',p.z)
  {const antes=V.V.cromos;V.V.cromos={999:4};t.partida.adornos=['cromo'];paso(2);ok(percha().tiene('cromo'),'cromo de otra versión');V.V.cromos=antes;t.partida.adornos=[]}
  // Las tres carreras se pueden hacer: en línea recta de aro en aro no hay nada que las corte
  for(const r of t.rutas){let x=r.x,z=r.z;r.puntos.forEach(([X,Z],i)=>{const d=hypot(X-x,Z-z),n=Math.ceil(d/.3);let y=t.floorAt(x,z);for(let j=1;j<=n;j++){const q=p.clone().set(x+(X-x)*j/n,0,z+(Z-z)*j/n),u=q.x,v=q.z,f=t.floorAt(u,v);if(f-y>.33||f<-.36){ok(0,r.id,'escalón antes del aro',i+1,u,v);break}y=f;if(t.resolve(q,f,.25)&&hypot(q.x-u,q.z-v)>.34){ok(0,r.id,'algo corta el paso al aro',i+1,u,v);break}}x=X;z=Z})}
  // Contra tu mejor vuelta: en cada aro, por delante o por detrás; y adelantar a tu sombra se nota
  {const r=t.rutas[0],piloto=(n,f)=>{for(let k=0;k<n&&t.carrera&&!f?.();k++){const c=t.carrera,[X,Z]=c.ruta.puntos[c.indice],e=Math.atan2(X-p.x,Z-p.z)-B.rumbo,g=Math.atan2(sin(e),cos(e));t.setKeys({KeyW:true,...(g>.04?{KeyA:true}:g<-.04?{KeyD:true}:{})});paso(1)}},parcial=document.getElementById('parcial')
   const vuelta=v=>{const h=[[0,Math.round(r.x*100),Math.round(r.z*100),Math.round(r.yaw*100)]],tr=[];let x=r.x,z=r.z,s=0;for(const [X,Z] of r.puntos.slice(0,5)){const d=hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z),n=Math.ceil(d);for(let j=1;j<=n;j++)h.push([Math.round((s+d*j/n/v)*100),Math.round((x+(X-x)*j/n)*100),Math.round((z+(Z-z)*j/n)*100),Math.round(a*100)]);s+=d/v;tr.push(Math.round(s*100));x=X;z=Z}return {huella:h,tramos:tr}}
   const era=t.partida.vueltas;for(const [v,tarde] of [[40,true],[2,false]]){t.partida.vueltas={[r.id]:vuelta(v)};t.salida(r);let cruza=0;piloto(900,()=>{cruza=t.carrera.cruza||cruza;return t.carrera.indice===2});ok(!parcial.hidden&&parcial.classList.contains('tarde')===tarde&&parcial.textContent[0]===(tarde?'+':'−'),'parcial',v,parcial.textContent)}
   t.partida.vueltas=era;t.setKeys({});t.abrir.pararRuta();document.getElementById('abandono').click();ok(!t.carrera&&parcial.hidden,'sin parcial al dejarlo')}
  // ── Cada adorno se gana haciendo lo suyo, y se queda puesto ──
  const tiene=k=>!!V.V.hallado.ballenita?.[k],gana=(k,n=240)=>{for(let i=0;i<n&&!(tiene(k)&&t.partida.adornos.includes(k));i++)paso(1,1/30);ok(tiene(k),'se gana',k);ok(t.partida.adornos?.includes(k)&&percha().tiene(k),'se cuelga',k)}
  limpio();ir(526,214,0);ok(!t.partida.adornos.length&&!percha().puestos.size,'empieza sin nada')
  t.setKeys({KeyW:true,ShiftLeft:true});paso(130);gana('cromo')
  limpio();ir(526,214,0);t.setKeys({KeyW:true,ShiftLeft:true});paso(150);t.setKeys({KeyX:true,KeyA:true});paso(70);gana('cuentas')
  limpio();ir(526,214,-1.45);t.setKeys({KeyW:true,ShiftLeft:true});for(let i=0;i<300&&!B.sucesos.some(e=>e.tipo==='choca');i++)paso(1);t.setKeys({});gana('patito')
  limpio();respira();ante(1,-19,0);t.setKeys({KeyW:true,ShiftLeft:true});paso(260);t.setKeys({});gana('banderin')
  limpio();ir(526,190,0);V.V.planes.ballenita.datos.metros=985;t.setKeys({KeyW:true});paso(160);t.setKeys({});gana('alforjas')
  // Por la orilla, corrigiendo el rumbo como lo haría cualquiera
  const mar=x=>{let z=505;while(z<575&&t.floorAt(x,z)>-.09)z+=.25;return z}
  limpio();ir(330,mar(330)-2.4,1.57);for(let i=0;i<1100&&!tiene('molinillo');i++){const falta=mar(p.x+4)-2.4-p.z,quiere=Math.PI/2-max(-.7,min(.7,falta*.25)),e=Math.atan2(sin(quiere-B.rumbo),cos(quiere-B.rumbo));t.setKeys({KeyW:true,...(e>.05?{KeyA:true}:e<-.05?{KeyD:true}:{})});paso(1)}t.setKeys({});nota.orilla=[+p.x.toFixed(0),+p.z.toFixed(0)];gana('molinillo')
  limpio();ir(526,190,0);t.motion.sinManos=0;t.setKeys({KeyW:true});let suelta=0;for(let i=0;i<700&&!tiene('cintas');i++){paso(1);suelta=max(suelta,t.motion.sinManos||0)}t.setKeys({});ok(suelta>0,'se suelta de manos',suelta);gana('cintas')
  // ── Todo puesto: se mueve sin romper nada y vuelve igual al cargar ──
  const todas=V.bici.piezas().map(q=>q.id);t.partida.adornos=todas.slice();ir(526,214,0);t.setKeys({KeyW:true,ShiftLeft:true});paso(200);t.setKeys({KeyX:true,KeyD:true});paso(40);t.setKeys({});paso(60)
  ok(percha().puestos.size===todas.length,'todo puesto',percha().puestos.size);let rota=0,caras=0;bici.updateWorldMatrix(true,true);bici.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))rota++;if(o.isMesh&&o.castShadow)caras++});ok(!rota,'mallas con números',rota);ok(!caras,'sin sombra pintada en el mapa del camping',caras)
  t.partida.adornos=['luces','loquesea'];paso(2);ok(percha().puestos.size===1&&percha().tiene('luces'),'otra partida, otros adornos',[...percha().puestos].join())
  // La sombra del apoyo la acompaña montada y aparcada
  const velo=t.scene.getObjectByName('Contacto · bici');t.step(1,1/60);ok(velo.visible&&hypot(velo.position.x-p.x,velo.position.z-p.z)<.4,'contacto montada');t.alternarBici();paso(90);t.step(1,1/60);ok(velo.visible&&hypot(velo.position.x-t.suelta.S.x,velo.position.z-t.suelta.S.z)<.45,'contacto aparcada')
  return {mal,nota}})
 console.log(JSON.stringify(q.nota));assert.deepEqual(q.mal,[])
 // El enlace directo: ya en la bici, mirando a la rampa; y de ahí, recto, se vuela
 for(const id of ['','poniente']){await p.goto('http://brisa.test/?still&e='+(id||'x')+'#bici'+(id&&'='+id));const e=await ev(()=>{const t=test,p=t.player.root.position,B=t.conduce.B;t.audio.activar(false);t.vivo.V.visto=true;t.sim(60,1/60);const monta=t.pedalea,titulo=!document.getElementById('title').hidden;t.setKeys({KeyW:true,ShiftLeft:true});let largo=0;for(let k=0;k<330&&!largo;k++){t.sim(1,1/60);for(const e of B.sucesos)if(e.tipo==='cae'&&e.largo>5)largo=e.largo}return {monta,titulo,largo}});assert(e.monta&&!e.titulo&&e.largo>6,'enlace #bici '+id+' '+JSON.stringify(e))}
})
