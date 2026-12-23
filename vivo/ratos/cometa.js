// La cometa: alguien no consigue levantarla sin ayuda. Se la aguantas, la sueltas con la racha y sube.
// Y luego la llevas tú: va hacia donde apuntas, y si le das la vuelta entera es un rizo.
import * as T from 'three'
import {crearManos,sv} from './manos.js'
import {crearEscena} from '../escena.js'
import {dibujar,estampa} from '../lapices.js'
import {SITIOS} from '../dibujos.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random,sqrt}=Math,TAU=2*PI,mez=(a,b,f)=>a+(b-a)*f,lim=(v,m)=>max(-m,min(m,v))
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),ex=new T.Vector3(),ey=new T.Vector3(),ez=new T.Vector3(),m1=new T.Matrix4(),q1=new T.Quaternion()
const W=.86,A=1.10,LARGO=6.6,N=17,PASO=.135,CORTE=.36   // ancho, alto, hilo, nudos de la cola
let tela=null
function pintada(){if(tela)return tela;const c=document.createElement('canvas');c.width=512;c.height=640;const x=c.getContext('2d'),y0=640*CORTE;for(const [k,X,Y,h] of [['#ff6a5c',0,0,y0],['#ffcf3f',256,0,y0],['#3fa9e0',0,y0,640-y0],['#5fc46a',256,y0,640-y0]]){x.fillStyle=k;x.fillRect(X,Y,256,h)}
 x.globalAlpha=.10;x.fillStyle='#fff';for(let i=0;i<70;i++)x.fillRect(random()*512,random()*640,60+random()*90,2);x.globalAlpha=1;x.fillStyle='#fffdf4';x.beginPath();x.ellipse(256,262,132,104,0,0,TAU);x.fill()
 x.drawImage(estampa(dibujar(d=>SITIOS.ballena(d,60,52,1.30),{w:120,h:100,semilla:5}),{escala:2.2,fondo:false}),124,152,264,220);x.strokeStyle='#fffdf4';x.lineWidth=16;x.beginPath();x.moveTo(256,0);x.lineTo(512,y0);x.lineTo(256,640);x.lineTo(0,y0);x.closePath();x.stroke()
 tela=new T.CanvasTexture(c);tela.colorSpace=T.SRGBColorSpace;tela.anisotropy=8;return tela}
// La cometa mira a quien la lleva (+z), con la punta arriba (+y). La cola va suelta por el mundo.
// Con `cuerpo` se le pone otra vela: `talle` es de donde cuelga la cola y `brida`, donde se ata el hilo.
export function crearCometa(M,{cuerpo,talle=[0,-A/2,0],brida=[0,A*(.5-CORTE),.03],colores=['#ff6a5c','#ffcf3f','#3fa9e0','#fffdf4'],paso=PASO}={}){
 const g=new T.Group(),yc=A*(.5-CORTE);if(cuerpo)g.add(cuerpo);else{const P=[[0,A/2,0],[W/2,yc,-.10],[0,-A/2,0],[-W/2,yc,-.10],[0,yc,.035]],U=[[.5,1],[1,1-CORTE],[.5,0],[0,1-CORTE],[.5,1-CORTE]],geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute(U.flat(),2));geo.setIndex([4,1,0, 4,2,1, 4,3,2, 4,0,3]);geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({map:pintada(),side:T.DoubleSide,roughness:.72,emissive:0xffffff,emissiveMap:pintada(),emissiveIntensity:.16}));m.castShadow=true;const varas=M.prop('Varas de cometa',({tubo})=>{tubo('#8a5a34',.009,[0,A/2,-.012],[0,-A/2,-.012],6);tubo('#8a5a34',.008,[-W/2,yc,-.112],[0,yc,.018],6);tubo('#8a5a34',.008,[0,yc,.018],[W/2,yc,-.112],6)});g.add(m,varas)}g.name='Cometa'
 // cola: una cinta con lazos
 const cg=new T.BufferGeometry(),pos=new Float32Array(N*2*3),col=new Float32Array(N*2*3),I=[],C=colores,t=new T.Color();for(let i=0;i<N;i++){t.set(C[(i>>1)%C.length]);for(const k of [0,1])col.set([t.r,t.g,t.b],(i*2+k)*3);if(i<N-1){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}cg.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));cg.setAttribute('color',new T.BufferAttribute(col,3));cg.setIndex(I)
 const cinta=new T.Mesh(cg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));cinta.frustumCulled=false;cinta.name='Cola de cometa'
 const lazos=new T.InstancedMesh((()=>{const b=new T.BufferGeometry(),q=.085;b.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-q,.05,.01,-q,-.05,.01,0,0,0,q,-.05,.01,q,.05,.01],3));b.computeVertexNormals();return b})(),new T.MeshBasicMaterial({side:T.DoubleSide}),5);for(let i=0;i<5;i++)lazos.setColorAt(i,t.set(C[(i+1)%C.length]));lazos.frustumCulled=false;lazos.name='Lazos'
 // hilo: panza suave entre la mano y la brida
 const hg=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(19*3),3).setUsage(T.DynamicDrawUsage)),hilo=new T.Line(hg,new T.LineBasicMaterial({color:0xfffdf4,transparent:true,opacity:.85}));hilo.frustumCulled=false;hilo.name='Hilo';hilo.visible=false
 M.K.scene.add(g,cinta,lazos,hilo);const p=Array.from({length:N},()=>new T.Vector3()),o=p.map(()=>new T.Vector3());let puesta=false
 function cola(dt,viento,t){
  v1.set(...talle).applyMatrix4(g.matrixWorld);if(!puesta||v1.distanceTo(p[0])>3){puesta=true;p.forEach((q,i)=>{q.copy(v1);q.y-=i*paso*.6;q.z-=i*.03;o[i].copy(q)})}
  const n=max(1,Math.ceil(dt*70)),h=min(.05,dt)/n;for(let s=0;s<n;s++){for(let i=1;i<N;i++){const q=p[i],w=o[i],vx=(q.x-w.x)*.985,vy=(q.y-w.y)*.985,vz=(q.z-w.z)*.985;w.copy(q);const f=i/N,r=viento*(1+.45*sin(t*7.3-i*.62));q.x+=vx+(sin(t*4.1-i*.8)*1.7*viento*f)*h*h*6;q.y+=vy+(-4.2+sin(t*5.2-i*.7)*2.4*viento)*h*h*6*.4;q.z+=vz-(4.6*r)*h*h*3.2;const y=M.suelo(q.x,q.z)+.02;if(q.y<y){q.y=y;q.x=mez(q.x,w.x,.6);q.z=mez(q.z,w.z,.6)}}
   for(let k=0;k<5;k++){p[0].copy(v1);for(let i=1;i<N;i++){const a=p[i-1],b=p[i];v2.subVectors(b,a);const d=v2.length()||1e-4,e=(d-paso)/d;if(i===1)b.addScaledVector(v2,-e);else{a.addScaledVector(v2,e*.5);b.addScaledVector(v2,-e*.5)}}}}
  const cam=M.K.camera.position;for(let i=0;i<N;i++){const a=p[max(0,i-1)],b=p[min(N-1,i+1)];v2.subVectors(b,a);v3.subVectors(cam,p[i]).cross(v2).normalize().multiplyScalar(.030*(1-.35*i/N));for(const k of [0,1]){const q=k?1:-1;pos.set([p[i].x+v3.x*q,p[i].y+v3.y*q,p[i].z+v3.z*q],(i*2+k)*3)}}cg.attributes.position.needsUpdate=true
  for(let i=0;i<5;i++){const j=2+i*3,a=p[j-1],b=p[min(N-1,j+1)];ey.subVectors(a,b).normalize();ez.subVectors(cam,p[j]).normalize();ex.crossVectors(ey,ez).normalize();ez.crossVectors(ex,ey);m1.makeBasis(ex,ey,ez).setPosition(p[j]);lazos.setMatrixAt(i,m1)}lazos.instanceMatrix.needsUpdate=true}
 return {g,hilo,cola,ata(de,k=1){hilo.visible=!!de;if(!de)return;v2.set(...brida).applyMatrix4(g.matrixWorld);const a=hg.attributes.position,L=de.distanceTo(v2);for(let i=0;i<19;i++){const u=i/18;a.setXYZ(i,mez(de.x,v2.x,u),mez(de.y,v2.y,u)-.055*L*k*4*u*(1-u)*(1-.35*u),mez(de.z,v2.z,u))}a.needsUpdate=true},
  quita(){for(const x of [g,cinta,lazos,hilo])M.quitar(x);for(const x of [cinta,lazos,hilo]){x.geometry.dispose();x.material.dispose()}lazos.dispose()},suelta(){puesta=false}}}

// ── El vuelo: acimut y altura sobre quien la lleva; acelera hacia donde se apunta ──
export function crearVuelo(M){const F={a:0,e:.35,va:0,ve:0,ma:0,me:.86,giro:0,L:3,suma:0,rizos:0,vel:0,g0:0}
 F.avanza=(dt,t,racha=.5)=>{const n=max(1,Math.ceil(dt*60)),h=dt/n;for(let i=0;i<n;i++){const da=F.ma-F.a,de=F.me-F.e,d=hypot(da,de),f=min(1,d*2.2)*(5.4+2.2*racha);F.va+=(da/(d||1)*f-F.va*2.5)*h;F.ve+=(de/(d||1)*f-F.ve*2.5-.25)*h;F.a+=F.va*h;F.e+=F.ve*h;if(F.e<.10){F.e=.10;F.ve=abs(F.ve)*.4}if(F.e>1.42){F.e=1.42;F.ve*=-.3}if(abs(F.a)>1.25){F.a=lim(F.a,1.25);F.va*=-.3}}
  F.vel=hypot(F.va,F.ve);const quiere=F.vel>.30?atan2(-F.va,F.ve):.16*sin(t*1.9),k=min(1,(F.vel-.2)*1.6),g1=M.vuelta(mez(0,1,k)*quiere+(1-max(0,k))*.16*sin(t*1.9)-F.giro),pa=g1*(1-exp(-(4+7*max(0,k))*dt));F.giro+=pa;
  // Un rizo: la punta ha dado la vuelta entera.
  F.suma=F.vel>.45?F.suma+pa:F.suma*exp(-3*dt);if(abs(F.suma)>TAU*.94){F.suma=0;F.rizos++;return true}return false}
 // Coloca la cometa en el cielo, de cara a la mano que la lleva.
 F.coloca=(C,mano,rumbo,t)=>{const ce=cos(F.e),h=rumbo+F.a;C.g.position.set(mano.x+sin(h)*ce*F.L,mano.y+sin(F.e)*F.L,mano.z+cos(h)*ce*F.L);ez.subVectors(mano,C.g.position).normalize();ey.set(0,1,0);ex.crossVectors(ey,ez).normalize();ey.crossVectors(ez,ex);m1.makeBasis(ex,ey,ez);C.g.quaternion.setFromRotationMatrix(m1);q1.setFromAxisAngle(v1.set(0,0,1),F.giro+.03*sin(t*11));C.g.quaternion.multiply(q1);q1.setFromAxisAngle(v1.set(1,0,0),-.42+.05*sin(t*6.3));C.g.quaternion.multiply(q1);C.g.updateMatrixWorld(true)}
 return F}
const racha=t=>{const u=t%3.7;return sv((u-1.5)/.5)*(1-sv((u-2.9)/.5))}
export default {
 id:'cometa',nombre:'Rizos en el aire',pista:'En la playa, cuando hay viento',peso:1.8,cada:260,lejos:75,hora:'dia',cerca:9,
 icono(d){d.forma('M36 3L60 24L33 27Z','#ffcf3f').forma('M36 3L33 27L9 16Z','#ff6a5c').forma('M33 27L60 24L28 53Z','#5fc46a').forma('M9 16L33 27L28 53Z','#3fa9e0').linea('M36 3L28 53M9 16L60 24',{g:2.2});d.linea('M28 53Q18 52 18 58Q17 64 8 60');d.forma('M20 53L12 51L15 58Z','#ff6a5c')},
 donde:()=>({x:372,z:496}),
 busca(M){
  const {K}=M;if(K.p.z<482||K.p.z>526||K.bajoTecho(K.p.x,K.p.z)||K.motion.speed>4.6)return null
  const i=[21,12,3,2].find(i=>M.ratos.suelto(i)&&!M.visto(K.gente[i],30));if(i==null)return null
  // Aparece por detrás o por un lado, y la arena tiene que estar despejada hacia los pinos.
  for(const g of [1.95,-1.95,2.4,-2.4,PI]){const a=K.guinada+g,x=K.p.x+sin(a)*12,z=K.p.z+cos(a)*12;if(z<476||z>534||M.enPantalla(x,z))continue;v1.set(x,0,z);if(M.choca(v1,M.suelo(x,z)+.2,.4))continue
   for(const [ox,oz] of [[0,0],[4,0],[-4,0],[0,-4],[6,-3],[-6,-3]]){const X=K.p.x+ox,Z=K.p.z+oz;let ok=Z>480;for(let q=-2;q<=9&&ok;q+=1.2)for(const l of [-1.4,0,1.4]){v1.set(X+l,0,Z-q);if(M.choca(v1,M.suelo(X+l,Z-q)+.3,.42))ok=false}if(ok)return {gente:[i],sitio:{x:X,z:Z},donde:{x:X,z:Z},sale:{x,z}}}}
  return null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]];s.e=b.eyes/1.105;s.H=crearManos(M);s.C=crearCometa(M);s.F=crearVuelo(M);s.fase='llega';s.tf=0;s.falla=0;s.pal=new T.Vector3();s.carrete=M.prop('Carrete',({sumar})=>{sumar(new T.CylinderGeometry(.030,.030,.075,12).rotateZ(PI/2),'#fffdf4');for(const q of [-1,1])sumar(new T.CylinderGeometry(.045,.045,.012,14).rotateZ(PI/2),'#e2483a',q*.043,0,0)});s.interes=b.p
  const q=s.sitio;M.plantar(b.i,s.sale.x,s.sale.z,{manosLibres:true,espera:true});const lejos=M.dist(b.p);const g=atan2(s.sale.x-K.p.x,s.sale.z-K.p.z);M.ir(b.i,K.p.x+sin(g)*2.3,K.p.z+cos(g)*2.3,{v:2.3,manosLibres:true,espera:true,al:()=>{s.fase='pide';s.tf=0;b.orden.mira=undefined;M.dice(b,'¿Me la aguantas? Yo tiro del hilo.',{dur:2.8})}})
  M.luego(1.2,()=>{if(M.ratos.va===s)M.dice(b,'¡Eh! ¡Una manita!',{dur:1.8})});M.mano(b.i,1).add(s.carrete);s.carrete.position.set(0,-.07,.045)
  s.toma=M.sitio({x:0,z:-999,r:2.6,prio:-3,altura:1.6,texto:'Aguantar la cometa',icono:'cometa',permite:()=>s.fase==='pide'&&!s.H.ocupadas,usa:()=>aguanta(M,s)})
  s.solta=M.sitio({x:0,z:-999,r:4,prio:-4,altura:1.9,texto:'Soltarla',icono:'cometa',permite:()=>s.fase==='lista'&&!s.H.ocupadas,usa:()=>suelta(M,s)})
  s.lleva=M.sitio({x:0,z:-999,r:3.2,prio:-3,altura:1.6,texto:'Llevarla',icono:'cometa',permite:()=>s.fase==='vuela'&&!K.activo&&s.tf>.6,usa:()=>pilota(M,s)})},
 tick(dt,M,s){
  const {K}=M,b=s.b,C=s.C,e=s.e,t=s.t;s.tf+=dt;s.H.tick(dt);s.toma.x=s.lleva.x=b.p.x;s.toma.z=s.lleva.z=b.p.z;s.solta.x=K.p.x;s.solta.z=K.p.z;const ra=s.racha=racha(t)
  // Rachas: arena que corre y rayas de viento
  if(s.fase==='lista'||s.fase==='vuela'&&s.t<60){if(ra>.3&&(s.ar=(s.ar||0)-dt)<0){s.ar=.05;const x=s.sitio.x+(random()-.5)*9,z=s.sitio.z+(random()-.2)*7;M.motas({x,y:M.suelo(x,z)+.03,z},{n:2,color:['#ecd6a4','#e2c48a'],vel:.4,sube:.35,cae:.5,roza:.4,dur:.8,tam:.020,suave:.6,alfa:.7,dir:[0,-7]})}if(ra>.5&&!s.sopla){s.sopla=true;M.sonar('racha',{fuerza:.9})}else if(ra<.1)s.sopla=false}
  if(s.fase==='llega'||s.fase==='pide'||s.fase==='marcha'){alBrazo(M,s,dt)
   if(s.fase==='pide'&&s.tf>40)marcha(M,s,'Bueno, ya probaré luego.')
   // Se va con ella hasta que nadie mira.
   if(s.fase==='marcha')return !(M.dist(b.p)>60||s.tf>2&&!M.enPantalla(b.p.x,b.p.z,.8)||s.tf>90)
   if(s.fase==='pide'&&M.dist(b.p)>5&&(s.sig=(s.sig||0)-dt)<0){s.sig=1.4;const h=atan2(b.p.x-K.p.x,b.p.z-K.p.z);M.ir(b.i,K.p.x+sin(h)*2.2,K.p.z+cos(h)*2.2,{v:2.5,manosLibres:true,espera:true})}}
  else if(s.fase==='toma'||s.fase==='lista'){sosten(M,s,dt);M.mano(b.i,1).getWorldPosition(s.pal);C.ata(s.pal,1.3)
   if(s.fase==='lista'){M.pose(b.i,{inclina:-.06,cara:{ceja:.5,contenta:.5},mano:q=>({k:1,x:q*.10*e,y:(.86+.03*sin(t*3+q))*e,z:.30*e,rx:-.5,forma:'pinza'})});b.orden.mira={x:C.g.position.x,y:C.g.position.y,z:C.g.position.z};if(s.tf>5&&!s.dijo){s.dijo=true;M.dice(b,'¡Espera a que sople!',{dur:2})}if(M.dist(s.sitio)>3.2&&s.tf>1)K.frenar()}}
  else if(s.fase==='cae'){caida(M,s,dt)}
  else if(s.fase==='vuela'&&!K.activo){// la lleva su dueño, tan tranquilo
   s.F.ma=.42*sin(t*.55);s.F.me=.92+.16*sin(t*.9);s.F.avanza(dt,t,ra);posa(M,s,dt,b,1);s.interes=null
   if(s.tf>9&&M.dist(b.p)>24&&!M.enPantalla(C.g.position.x,C.g.position.z,C.g.position.y-M.suelo(b.p.x,b.p.z)))return false
   if(s.tf>75){s.fase='recoge';s.tf=0;s.L1=s.F.L;M.dice(b,'Por hoy ya está.',{dur:1.8})}}
  else if(s.fase==='recoge'){// Se la va trayendo, mano sobre mano, y a la bolsa del brazo.
   const u=min(1,s.tf/2.9),v=sv(u);Object.assign(s.F,{L:mez(s.L1,.62,v),ma:.22*sin(t*1.3)*(1-v),me:mez(.98,.50,v)});s.F.avanza(dt,t,.2);posa(M,s,dt,b,1)
   const k=1-sv((s.tf-2.7)/.2);M.pose(b.i,{inclina:-.06,nuca:-.20+.16*v,cara:{contenta:.9,ceja:.3},pies:[{z:-.06},{z:.07}],mano:q=>{const w=sin(t*8.5+(q>0?0:PI));return {k:1,x:q*.06*e,y:(.92+.10*w)*e,z:(.31+.07*w*k)*e,rx:-1.0,forma:'pinza',fuera:.8}}});if((s.jala=(s.jala||0)-dt)<0){s.jala=.37;M.sonar('zas',{x:b.p.x,z:b.p.z,fuerza:.22,tono:1.5})}
   if(u>=1)marcha(M,s)}},
 acaba(M,s){s.H.limpia();for(const e of [s.toma,s.solta,s.lleva])e.quitar();if(s.motor)M.K.soltar();s.C.quita();M.quitar(s.carrete);if(['toma','lista'].includes(s.fase))M.cuerpo(null);M.calla(s.b)}
}
// Bajo el brazo, con la cola a rastras. Si venía por el aire, llega hasta ahí sin saltos.
function alBrazo(M,s,dt){
 const b=s.b,e=s.e,C=s.C;s.bajo=(s.bajo||0)+(b.speed||0)*dt*5;M.pose(b.i,{mano:q=>q<0?{k:.95,x:-.19*e,y:.70*e,z:.17*e,rx:-.2,rz:-.3,forma:'barra',fuera:.9}:{k:.9,x:.18*e,y:.84*e,z:.26*e,rx:-.5,forma:'pinza'}})
 const g=b.yaw,o=C.g,u=s.de?sv(s.tf/.55):1;v1.set(b.p.x-cos(g)*.30*e+sin(g)*.06,b.p.y+(.74+.012*sin(s.bajo*2))*e,b.p.z+sin(g)*.30*e+cos(g)*.06);o.rotation.set(1.25,g-PI/2,.10,'YXZ');if(u<1){o.quaternion.slerp(s.de.q,1-u);v1.lerp(s.de.p,1-u)}else s.de=null
 o.position.copy(v1);o.updateMatrixWorld(true);C.cola(dt,.25,s.t);C.ata(null)}
// Y se la lleva playa adelante, lejos de quien mira.
function marcha(M,s,dice){
 const {K}=M,b=s.b,g0=atan2(b.p.x-K.p.x,b.p.z-K.p.z);s.de=s.fase==='recoge'?{p:s.C.g.position.clone(),q:s.C.g.quaternion.clone()}:null;s.fase='marcha';s.tf=0;s.interes=null;if(dice)M.dice(b,dice,{dur:2});b.orden&&(b.orden.fijo=false)
 for(const d of [30,22,14])for(const a of [0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1]){const x=b.p.x+sin(g0+a)*d,z=b.p.z+cos(g0+a)*d;if(z<480||z>532||!M.claro(x,z,.6)||!M.recto(b.p.x,b.p.z,x,z))continue;M.ir(b.i,x,z,{v:1.6,manosLibres:true,espera:true});return}
 s.tf=60}
// La sujeta en alto, de cara al hilo; con la racha tira y tiembla.
function sosten(M,s,dt){const K=M.K,C=s.C,g=K.rumbo,ra=s.fase==='lista'?s.racha:0,w=ra*(.020*sin(s.t*31)+.012*sin(s.t*47)),y=1.16+.03*ra;if(!s.H.ocupadas)M.cuerpo({agacha:.03*ra,inclina:-.05-.10*ra+w,cara:{ceja:.4+.4*ra,aprieta:.4*ra,contenta:.6},nuca:-.10,pies:[{z:-.06*ra},{z:.08*ra}],mano:q=>({k:1,x:q*.115+w,y:y-.07,z:.25,rx:-2.1,forma:'pinza',fuera:1,alza:.2})})
 C.g.position.set(K.p.x-sin(g)*.05+cos(g)*w,K.p.y+y+.34+w,K.p.z-cos(g)*.05-sin(g)*w);C.g.rotation.set(-.68-.16*ra+w*2,g,w*1.5,'YXZ');C.g.updateMatrixWorld(true);C.cola(dt,.25+.85*ra,s.t)}
function aguanta(M,s){
 const {K}=M,b=s.b,q=s.sitio;s.fase='toma';s.tf=0;M.pose(b.i,null);const g=0   // de cara al mar: el hilo queda del lado del agua
 s.H.haz(.55,(t,u)=>{const k=sv(u);K.rumbo+=M.vuelta(g-K.rumbo)*.12;return {cara:{contenta:.8},mano:z=>({k,x:z*.115,y:mez(.8,1.09,k),z:.25,rx:-2.1*k,forma:'pinza',fuera:1})}},{al(){K.rumbo=g}})
 const x=K.p.x,z=K.p.z+5.4;s.sitio={x:K.p.x,z:K.p.z};const l=b.p.x<x?-1:1;M.mandar(b.i,{ruta:[...(b.p.z<z-4?[[x+l*1.35,K.p.z-.1]]:[]),[x+l*1.0,K.p.z+2.4],[x,z]],v:2.6,manosLibres:true,espera:true,atraviesa:true,al:()=>{b.orden.rumbo=PI;b.orden.fijo=true;s.fase='lista';s.tf=0;M.dice(b,'¡Cuando sople, suéltala!',{dur:2.4})}})}
function suelta(M,s){
 const {K}=M,b=s.b;s.bien=s.racha>.35;const p=s.C.g.position;s.tf=0;M.sonar(s.bien?'racha':'papel',{fuerza:1.1});M.sonar('zas')
 if(s.bien){M.mano(b.i,1).getWorldPosition(s.pal);const d=v1.subVectors(p,s.pal);Object.assign(s.F,{L:d.length(),a:M.vuelta(atan2(d.x,d.z)-PI),e:atan2(d.y,hypot(d.x,d.z)),ve:.9,va:0,ma:0,giro:0});s.L0=s.F.L;s.fase='vuela';M.calla(b);M.gesto(b.i,'viva',1.8);return pilota(M,s,true)}
 s.fase='cae';s.H.haz(.8,t=>abre(t,0),{});s.falla++;s.cv={x:(random()-.5)*.5,y:.7,z:.6};M.dice(b,s.falla===1?'¡Sin viento no!':'¡Cuando sople, cuando sople!',{dur:1.8});M.gesto(b.i,'risa',1.4)}
// Abre las manos y la sigue con la cabeza.
function abre(t,bien){const k=1-sv((t-.45)/.4),u=sv(t/.14);return {agacha:-.06*u*k,nuca:-.26*k,cara:{ceja:1*k,pasma:bien*.5*k,contenta:.8},mano:q=>({k,x:q*mez(.115,.30,u),y:1.13,z:.19,rx:-2.7,forma:'abierta',fuera:1,alza:.3})}}
// Sin viento: panzazo en la arena.
function caida(M,s,dt){const g=s.C.g,v=s.cv,y=M.suelo(g.position.x,g.position.z)+.05;if(!s.panza){v.y-=5.2*dt;g.position.x+=v.x*dt;g.position.y+=v.y*dt;g.position.z+=v.z*dt;g.rotation.x+=2.9*dt;g.rotation.z+=1.1*dt;if(g.position.y<y+.10){s.panza=true;s.tp=0;M.sonar('pinaSuelo',{tono:.8});M.sonar('papel');M.motas({x:g.position.x,y,z:g.position.z},{n:14,color:['#ecd6a4','#e2c48a'],vel:1.1,sube:.7,dur:.6,tam:.032})}}
 else{s.tp+=dt;g.position.y=mez(g.position.y,y,1-exp(-12*dt));g.rotation.x=mez(g.rotation.x,PI/2,1-exp(-9*dt));if(s.tp>1.2&&!s.H.ocupadas){s.panza=false;const x=g.position.x,z=g.position.z;s.H.haz(.9,t=>{const K=M.K,c=sv(t/.3)*(1-sv((t-.45)/.35)),h=atan2(x-K.p.x,z-K.p.z),d=hypot(x-K.p.x,z-K.p.z);if(t<.3&&d>.5){K.p.x+=sin(h)*2.2/60;K.p.z+=cos(h)*2.2/60;K.anda(2,1/60)}K.rumbo+=M.vuelta((t<.45?h:0)-K.rumbo)*.16;if(t>.40){const u=sv((t-.40)/.4),G=K.rumbo;g.position.set(mez(x,K.p.x-sin(G)*.05,u),mez(y,K.p.y+1.50,u),mez(z,K.p.z-cos(G)*.05,u));g.rotation.x=mez(PI/2,-.68,u)}return {agacha:.85*c,inclina:.6*c,mano:q=>({k:1,x:q*.115,y:mez(1.09,.20,c),z:mez(.25,.42,c),rx:-2.1*(1-c),forma:'pinza',fuera:1})}},{al(){s.fase='lista';s.tf=2;M.K.rumbo=0}})}}
 g.updateMatrixWorld(true);s.C.cola(dt,.2,s.t);M.mano(s.b.i,1).getWorldPosition(s.pal);s.C.ata(s.pal,1.5)}
// Quien la lleva: manos al hilo, y tira cuando ella tira.
function posa(M,s,dt,b,k){const e=s.e,F=s.F,t=s.t;M.mano(b.i,1).getWorldPosition(s.pal);F.coloca(s.C,s.pal,PI,t);s.C.cola(dt,.55+.5*min(1,F.vel),t);s.C.ata(s.pal);b.orden.mira=s.C.g.position;const u=min(1,F.vel*.8);M.pose(b.i,{inclina:-.07-.05*u,nuca:-.20,giro:-F.a*.3,cara:{contenta:1,ceja:.5},pies:[{z:-.06},{z:.07}],mano:q=>({k:1,x:(q*.07-F.a*.12)*e,y:(.92+(q>0?.05:-.03)+.03*sin(t*4+q*1.6)*(.4+u))*e,z:(.32-.03*u)*e,rx:-1.0,forma:'pinza',fuera:.8})})}
// ── La llevas tú ──
// Recién soltada: sube, se corre hasta quien tira del hilo y, sin parar, pasa el carrete.
function pilota(M,s,sube){
 const {K}=M,b=s.b,C=s.C,F=s.F;let esc,fuera=false,tt=0,ma=-F.ma,me=F.me,zona=0,fase=sube?'sube':'va',tf=0;const jala=new M.Bote(0,11,.4),mano=new T.Vector3()
 const salir=()=>{if(!fuera){fuera=true;K.soltar()}};esc=s.esc||=crearEscena(K,{clase:'vuelo',salir:()=>s.salir()});s.salir=salir;F.rizos=0;F.suma=0
 const x0=K.p.x,z0=K.p.z,x1=b.p.x+.95,z1=b.p.z,lejos=hypot(x1-x0,z1-z0),corre=max(.45,lejos/3.9),pasa=q=>{fase=q;tf=0},arrastra={mueve(r){if(!r.tactil||r.abajo){ma=lim(r.x*1.15,1.12);me=mez(.30,1.36,max(0,min(1,(r.y+.62)/1.45)))}}}
 const motor=s.motor={cine:true,tecla:e=>esc.tecla(e),
  avanzar(dt){tt+=dt;tf+=dt;const T_=esc.teclas,h=(T_.KeyD||T_.ArrowRight?1:0)-(T_.KeyA||T_.ArrowLeft?1:0),w=(T_.KeyW||T_.ArrowUp?1:0)-(T_.KeyS||T_.ArrowDown?1:0)
   if(fase==='sube'){const u=sv(tf/1.9);F.L=mez(s.L0,LARGO,u);F.ma=.25*sin(tf*2.4)*u;F.me=mez(.45,.98,u);F.avanza(dt,s.t,1);K.p.y=M.suelo(K.p.x,K.p.z);if(tf<.9)M.cuerpo(abre(tf,1));else if(!s.salta){s.salta=true;M.cuerpo(null);M.gesto('yo','viva',1.1)}
    if(tf>1.2&&!s.grita){s.grita=true;M.dice(b,'¡Vuelaaa! ¡Toma, llévala!',{dur:2.2})}if(tf>2.0){s.salta=s.grita=false;s.vive();pasa('va')}posa(M,s,dt,b,1);return 'idle'}
   if(fase==='va'){const u=min(1,tf/corre),v=sv(u),g=atan2(x1-x0,z1-z0);K.p.x=mez(x0,x1,v);K.p.z=mez(z0,z1,v);K.p.y=M.suelo(K.p.x,K.p.z);const d=u<.82&&lejos>.8?g:PI;K.rumbo+=M.vuelta(d-K.rumbo)*(1-exp(-10*dt));K.anda(lejos/corre*sin(PI*min(1,u))*1.4,dt);F.ma=.3*sin(s.t*.8);F.me=.98;F.avanza(dt,s.t,s.racha);posa(M,s,dt,b,1);M.cuerpo({cara:{contenta:1},nuca:-.12});ma=-F.ma;me=F.me
    if(u>=1){pasa('mia');s.mia=true;M.mano('yo',1).add(s.carrete);s.carrete.position.set(0,-.07,.045);M.sonar('cuerdaTensa');M.pose(b.i,null);M.gesto(b.i,'aplaude',1.2)}return 'idle'}
   if(h||w){ma=lim(ma+h*2.7*dt,1.15);me=max(.16,min(1.38,me+w*1.9*dt))}F.ma=-ma;F.me=me;K.rumbo+=M.vuelta(PI-K.rumbo)*(1-exp(-10*dt));K.p.y=M.suelo(K.p.x,K.p.z);if(F.avanza(dt,s.t,s.racha))cuentaRizo()
   // Al pasar deprisa silba.
   if(F.vel>1.25&&(zona-=dt)<0){zona=.5;M.sonar('zas',{x:C.g.position.x,z:C.g.position.z,tono:1.2+.3*min(1,F.vel-1.2),fuerza:.5})}
   const v=min(1,F.vel*.6),k=sv(tf/.3);jala.va(v,dt);M.cuerpo({inclina:-.06-.10*jala.x,ladea:F.a*.10,giro:-F.a*.34,cadera:-F.a*.12,nuca:-.10-.16*F.e,vuelve:-F.a*.3,agacha:.05*v,cara:{contenta:.8+.4*v,ceja:.4,risa:s.ri>0?.9:0},pies:[{z:-.05-.05*v},{z:.08+.04*v}],mano:q=>({k,x:q*.075-F.a*.17,y:.90+(q>0?.05:-.03)+.035*sin(s.t*5+q*1.4)*(.3+v),z:.33-.05*jala.x,rx:-1.0,forma:'pinza',fuera:.8})});s.ri=(s.ri||0)-dt
   b.orden.mira=C.g.position;M.pose(b.i,{nuca:-.16,cara:{contenta:1}});esc.ensenaSi(tf<9&&F.rizos<1?'acaricia':null,dt,.8,{tecla:'← ↑ → ↓'});if(tf>8&&!s.pista&&!F.rizos){s.pista=true;M.dice(b,'¡Dale la vuelta entera!',{dur:2.2})}return 'idle'},
  encuadrar(a,dt){M.mano(fase==='mia'?'yo':b.i,1).getWorldPosition(mano);if(fase==='mia')F.L=mez(F.L,LARGO,1-exp(-3*dt));F.coloca(C,mano,PI,s.t);C.cola(dt,.55+.5*min(1,F.vel),s.t);C.ata(mano,.8)
   const al=K.camera.aspect<.85,q=C.g.position,k=al?.42:.36,u=fase==='sube'?sv(tf/1.7):1,cielo=k+(fase==='mia'?.11:-.04),xm=mez(b.p.x+.35,(b.p.x+x1)/2+.3,al?0:.5),dz=al?3.5:3.0
   // Primero, bajo y al lado de quien tira: se ve soltarla y subir. Luego, los dos de espaldas y mucho cielo.
   M.camara([mez(b.p.x+1.5,xm+(al?.1:.35)-F.a*.5,u),b.p.y+mez(.72,al?.75:.62,u),b.p.z+mez(1.9,dz,u)],[mez(mez(x0,q.x,.5),mez(xm,q.x,k+.12),u),mez(mez(b.p.y+1.0,q.y,.35),mez(b.p.y+1.2,q.y,cielo),u),mez(mez(z0,q.z,.5),mez(b.p.z,q.z,.6),u)],{fov:mez(al?62:50,al?68:55,u),dt,k:tt<.05?1e4:4.2})},
  cerrar(){esc.cerrar();s.motor=null;s.mia=false;M.cuerpo(null);K.lente();M.mano(b.i,1).add(s.carrete);s.carrete.position.set(0,-.07,.045);s.tf=0;K.guinada=PI;s.vive();if(F.rizos)M.dice(b,F.rizos>4?'¡'+F.rizos+' rizos! Te la tendría que regalar.':F.rizos>1?'¡'+F.rizos+' rizos! Nada mal.':'¡Un rizo! ¡Bien!',{dur:2.4})}}
 function cuentaRizo(){const n=F.rizos;s.ri=1.2;M.sonar('chispita',{tono:.92+.08*min(8,n)});M.sonar('racha',{tono:1.3});M.dice('yo',n===1?'¡Rizo!':n<12?'¡'+['','','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Once'][n]+'!':'¡'+n+'!',{dur:.9});if(n===1||n===3||n===6)M.gesto(b.i,n>1?'viva':'aplaude',2);if(n===5&&!s.veces)M.premio(1)
  const p=C.g.position;M.motas({x:p.x,y:p.y,z:p.z},{n:14,color:['#ff6a5c','#ffcf3f','#3fa9e0','#5fc46a','#fffdf4'],vel:1.6,sube:1.0,cae:1.1,roza:1.4,dur:1.1,tam:.036,crece:1,ancho:.2,alfa:1,forma:'trozo'})}
 M.desdeAqui();M.ojoNuevo=true;K.motor(motor,'');esc.abrir(arrastra)}
