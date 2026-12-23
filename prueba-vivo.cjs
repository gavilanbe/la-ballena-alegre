// El camping vivo, ficha a ficha: todo lo que haya en planes.js, familias.js y ratos.js pasa por aquí
// sin apuntarlo en ningún sitio. Por partes, para hacerlas a la vez:
//   node prueba-vivo.cjs [--tactil]                   todas, de tres en tres
//   node prueba-vivo.cjs --parte=planes:0/3 [--tactil] una
const {spawn}=require('node:child_process'),fs=require('node:fs')
const movil=process.argv.includes('--tactil'),pide=process.argv.find(a=>a.startsWith('--parte='))?.slice(8)
const PARTES=['fichas','planes:0/3','planes:1/3','planes:2/3','ratos:0/3','ratos:1/3','ratos:2/3','tiempo','hamacas','mar','cuaderno','colecciones','gente','chubasco','recuerdos:0/3','recuerdos:1/3','recuerdos:2/3','ejemplo']
if(!pide){
 const cola=[...PARTES];let mal=0
 const sigue=()=>new Promise(fin=>{const q=cola.shift();if(!q)return fin();const h=spawn(process.execPath,[__filename,'--parte='+q,...(movil?['--tactil']:[])],{stdio:['ignore','pipe','pipe']});let o='';h.stdout.on('data',d=>o+=d);h.stderr.on('data',d=>o+=d);h.on('close',c=>{console.log((c?'✗ ':'✓ ')+q+'\n'+o.trimEnd().split('\n').map(l=>'   '+l).join('\n'));if(c)mal++;fin(sigue())})})
 Promise.all([sigue(),sigue(),sigue()]).then(()=>process.exit(mal?1:0))
}else{
const dir=movil?'qa/vivo-movil':'qa/vivo';fs.mkdirSync(dir,{recursive:true})
const [parte,trozo='0/1']=pide.split(':'),[k,n]=trozo.split('/').map(Number)
require('./banco-prueba.cjs')(async({p,ev,assert,wait})=>{
 const foto=async q=>{await wait(350);await p.screenshot({path:dir+'/'+q+'.jpg',quality:90})}
 await ev(()=>{
  test.stop?.();test.audio.activar(false);test.start(20);test.step(6,1/30);const V=test.vivo;V.V.visto=true
  window.V=V;window.K=V.K;window.M=V.M;window.anda=(n,d=1/30)=>test.sim(n,d)
  window.hasta=(n,f,d=1/30)=>{for(let i=0;i<n;i++){if(f())return i;test.sim(1,d)}return f()?n:-1}
  window.tecla=c=>{for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true}))}
  // Lo que no puede quedar colgando cuando algo se acaba.
  // Lo que va y viene con la gente y los bichos no cuenta como algo que un plan se deja.
  const DE_PASO=/^(Figurante|Contacto|Chanclas|Crema|Perro|Correa|Sombra de|Suelta|Ferri|Bañistas|Bicho|Tr[ií]o|Pareja|Gaviota|Gorri)/
  window.restos=()=>({motor:!!K.activo,lento:V.tope,encargo:!!K.motion.encargo,ordenes:K.gente.filter(b=>b.orden&&!b.orden.ruta&&!V.dueno.has(b.i)).map(b=>b.i),cosas:K.scene.children.reduce((m,o)=>{const n=(o.name||o.type).replace(/ \d+$/,'');if(!DE_PASO.test(n))m[n]=(m[n]||0)+1;return m},{})})
  window.limpio=()=>{V.V.planes={};K.partida.vivo=V.V;V.cargar();anda(6)}
  window.antes=r=>{for(const id of [].concat(r.plan.tras||[])){V.V.planes[id]={estado:2,n:V.por[id].plan.meta,datos:{}};antes(V.por[id])}
   // Los que piden llevar unos cuantos hechos
   if(r.plan.si&&!r.plan.si(M,V.V))for(const q of V.lista)if(q!==r&&!r.plan.si(M,V.V))V.V.planes[q.plan.id]={estado:2,n:q.plan.meta,datos:{}}}
  window.sitio=(x,z,d=2)=>{for(const r of [d,d+.8,d+1.6])for(let i=0;i<16;i++){const a=i/16*6.283,q={x:x+Math.sin(a)*r,z:z+Math.cos(a)*r},y=M.suelo(q.x,q.z);if(!M.choca({...q},y+.4,.3)&&Math.abs(y-M.suelo(x,z))<.4)return [q.x,q.z,a+Math.PI]}return [x,z+d,Math.PI]}
 })

 if(parte==='fichas'||parte==='ejemplo'){
  const malos=await ev(()=>V.repasa());assert.deepEqual(malos,[],malos.join('\n'))
  console.log('Fichas en orden',await ev(()=>[V.lista.length+' planes',V.hallazgos.lista.length+' colecciones',V.ratos.lista.length+' ratos'].join(', ')))
  // Nada de lo que se añade corta el paseo de nadie: quien topa con un sólido se queda ahí para siempre.
  const topes=await ev(()=>{const q=K.p.clone(),L=[];for(const b of K.gente){if(b.wet)continue;let ya=false;for(let s=0;s<b.path.L;s+=.15){b.path.at(s,q);const x=q.x,z=q.z;q.y=M.suelo(x,z);M.choca(q,q.y+.02,.27);const d=Math.hypot(q.x-x,q.z-z)>.03;if(d&&!ya)L.push(K.nombres[b.i]+' en '+x.toFixed(1)+', '+z.toFixed(1));ya=d}}return L})
  assert.deepEqual(topes,[],'algo corta el paseo de '+topes.join(' · '))
  // Una copia de otra versión, o tocada a mano, no rompe nada.
  await ev(()=>{K.partida.vivo={v:1,planes:{latas:{estado:7,n:'x'},noExiste:{estado:2,n:3},correo:{estado:1,n:2,datos:{quedan:[1,2],raro:{a:1}}}},hallado:{bichos:{ardilla:-3,unicornio:2}},cromos:{999:4},sobres:'muchos'};V.cargar();anda(30)});await ev(()=>limpio())
 }

 if(parte==='planes'||parte==='ejemplo'){
  const ids=parte==='ejemplo'?['ejemplo']:(await ev(()=>V.lista.map(r=>r.plan.id))).filter((_,i)=>i%n===k)
  for(const id of ids){
   const base=await ev(id=>{limpio();const r=V.por[id];antes(r);V.cargar();const tarde=r.plan.hora==='tarde';if(tarde!==(K.dia>.5)){K.anochecer(tarde);anda(200)}
    if(r.plan.puesto){const q=r.plan.puesto,[x,z,g]=sitio(q.x,q.z,2.1);test.resetPose(x,z,g,0)}anda(20);return restos()},id)
   // Quien lo propone está en su sitio y se le puede hablar.
   const de=await ev(id=>V.por[id].plan.de,id)
   if(de!=null){
    assert(await ev(id=>{const r=V.por[id];return hasta(400,()=>V.dueno.get(r.plan.de)===id&&!!K.gente[r.plan.de].orden?.espera)},id)>=0,id+': no llega a su puesto')
    assert(await ev(id=>{const r=V.por[id];M.ojoNuevo=true;V.pedir(r);for(let i=0;i<40&&V.dialogo;i++){V.sigue();anda(6)}anda(20);return r.activa},id),id+': no empieza al hablar')
   }else await ev(id=>{V.empezar(V.por[id]);anda(20)},id)
   await ev(()=>anda(60));const o=await ev(id=>{const r=V.por[id],q=r.plan.objetivo?.(M,r.e,r);return q?[q.x,q.z,q.nombre]:null},id);if(o)assert(Number.isFinite(o[0]+o[1])&&o[2],id+': objetivo '+o)
   // Guardar y volver a entrar a medias.
   const m=await ev(id=>{const r=V.por[id];K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar();anda(40);return [r.activa,r.e.estado,!!r.plan.sesion]},id);assert.deepEqual(m.slice(0,2),m[2]?[false,0]:[true,1],id+': al volver a entrar '+m)
   // Dejarlo no deja nada colgando.
   const d=await ev(id=>{const r=V.por[id];if(!r.activa)V.empezar(r);anda(30);V.dejar(r);if(K.activo)K.soltar();anda(40);return {e:r.e.estado,a:r.activa,s:!!r.plan.sesion,r:restos()}},id)
   assert(!d.a&&d.e===(d.s?0:1),id+': al dejarlo '+JSON.stringify(d));assert(!d.r.motor&&d.r.lento==null&&!d.r.encargo&&!d.r.ordenes.length,id+': queda colgando '+JSON.stringify(d.r))
   // Cumplirlo: la hoja, el sobre de cromos y vuelta al paseo.
   const f=await ev(id=>{const r=V.por[id];V.empezar(r);anda(20);r.e.n=r.plan.meta;V.cumplir(r,{oro:true,marca:3});if(K.activo)K.soltar();const llega=hasta(200,()=>V.fiesta.activa);return [llega,r.e.estado]},id);assert(f[0]>=0&&f[1]===2,id+': no se celebra '+f)
   await ev(()=>{anda(90);test.step(1,1/30)});await foto('plan-'+id)
   assert(await ev(()=>{for(let i=0;i<60&&V.fiesta.activa;i++){tecla('Space');anda(14)}anda(20);return !V.fiesta.activa}),id+': la celebración no termina')
   // Ya cumplido, se vuelve a entrar y sigue como quedó; si se repite, se puede repetir.
   const r2=await ev(id=>{const r=V.por[id];K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar();anda(40);const a=[r.e.estado,r.e.oro];if(r.plan.repite){V.empezar(r,true);anda(40);V.dejar(r);if(K.activo)K.soltar();anda(30)}return [...a,r.e.n,restos()]},id)
   assert(r2[0]===2&&r2[1]===true,id+': no queda cumplido');assert(!r2[3].motor&&!r2[3].encargo,id+': al repetir queda colgando');const quedan=Object.entries(r2[3].cosas).map(([n,k])=>[n,k-(base.cosas[n]||0)]).filter(([,k])=>k>0),total=quedan.reduce((a,[,k])=>a+k,0);assert(total<26,id+': deja '+total+' cosas de más: '+quedan.map(([n,k])=>k+' '+n).join(', '))
   console.log('Plan',id,'· se pide, se guarda, se deja, se cumple y se repite')
  }
 }

 if(parte==='ratos'){
  const ids=(await ev(()=>V.ratos.lista.map(f=>f.id))).filter((_,i)=>i%n===k)
  for(const id of ids){
   // Con el botón de verdad: se abre el cuaderno, se pulsa «Buscar» y se sigue la flecha hasta que empieza.
   const sale=await ev(id=>{const f=V.ratos.por[id],malas=[];for(const [x0,z0] of [[233,199],[300,300],[300,500]]){
     limpio();test.resetPose(x0,z0,0,0);anda(90);f.ensayo?.(M);K.abrirPagina(5,'ratos/'+id);const b=document.querySelector('#irPieza');if(!b)return 'sin botón';b.click();
     const lejos=f.agua?50:22;let q=K.foco,saltos=0;const n=hasta(1500,()=>{if(V.ratos.va?.f.id===id)return true;q=K.foco||q;if(!q)return false;const d=M.dist(q)
       // De lejos, a saltos; el último trecho, andando en línea recta.
       if(d>lejos+3&&saltos++<12)for(let r=lejos,ok=false;r>3&&!ok;r-=2)for(let a=0;a<12&&!ok;a++){const x=q.x+Math.sin(a*.52)*r,z=q.z+Math.cos(a*.52)*r;if(M.claro(x,z,.6)&&!K.bajoTecho(x,z)&&M.recto(x,z,q.x+(x-q.x)/r*(f.agua?21:1.2),q.z+(z-q.z)/r*(f.agua?21:1.2))){const foco=K.foco;test.resetPose(x,z,Math.atan2(q.x-x,q.z-z),0);K.foco=foco;ok=true}}
       const g=Math.atan2(q.x-K.p.x,q.z-K.p.z);K.guinada+=M.vuelta(g-K.guinada)*.2;test.setKeys(d>2.6?{KeyW:true}:{});return false});test.setKeys({});if(n<0)malas.push([x0,z0]+' → '+(q?[q.x.toFixed(0),q.z.toFixed(0),'a '+M.dist(q).toFixed(1)]:'sin flecha'))}
    V.ratos.limpiar();return malas.join(' · ')},id)
   // Una hamaca puede quedar tras un seto: ahí hay que rodear, y esta prueba no sabe.
   assert(!sale||id==='siesta'&&sale.split('·').length<2,id+': con «Buscar» no empieza: '+sale)
   // Buscarlo como desde el cuaderno: se va a donde suele pasar y pasa.
   const va=await ev(id=>{limpio();const f=V.ratos.por[id],tarde=f.hora==='tarde';if(tarde!==(K.dia>.5)){K.anochecer(tarde);anda(200)}
    // Como quien pulsa «Buscar» y sigue la flecha: aparece a unos metros y va andando hacia allí.
    window.monta=()=>{f.ensayo?.(M)
     for(let v=0;v<7;v++){V.ratos.pide(id);let q=f.donde?.(M);if(!q)continue;let ok=false
      for(const d of [16,13,20,10])for(let i=0;i<20&&!ok;i++){const a=((i*7+v*3)%20)/20*6.283,x=q.x+Math.sin(a)*d,z=q.z+Math.cos(a)*d;if(M.choca({x,z,y:0},M.suelo(x,z)+.4,.3)||K.bajoTecho(x,z))continue;test.resetPose(x,z,a+Math.PI,0);ok=M.seVe(q.x,q.z,.8,.2)}
      const n=hasta(300,()=>{if(V.ratos.va?.f.id===id)return true;q=q.b?.p||q;const g=Math.atan2(q.x-K.p.x,q.z-K.p.z);K.guinada+=M.vuelta(g-K.guinada)*.2;test.setKeys(M.dist(q)>3?{KeyW:true}:{});return false});test.setKeys({});if(n>=0)return v*300+n;V.ratos.limpiar()}return -1}
    const t=monta();return [t,restos()]},id)
   assert(va[0]>=0,id+': no empieza');await ev(()=>{anda(150);test.step(1,1/30)});await foto('rato-'+id)
   // Hasta el final, mirando y paseando alrededor.
   const fin=await ev(id=>{let i=0;for(;i<5400&&V.ratos.va?.f.id===id;i++){if(i===4900&&V.ratos.va.donde){const q=V.ratos.va.donde,[x,z,g]=sitio(q.x,q.z,24);test.resetPose(x,z,g,0)}   // quien toca, sigue mientras se le escuche
    if(i%90===0&&!K.activo){const k=['KeyW','KeyA','KeyD','KeyS'][(i/90|0)%4];test.setKeys(i%180?{}:{[k]:true})}anda(1)}test.setKeys({});anda(90);return [i,restos(),V.ratos.va?.f.id]},id)
   assert(fin[0]<5400,id+': no acaba nunca');assert(!fin[1].motor&&!fin[1].encargo&&fin[1].lento==null&&!fin[1].ordenes.length,id+': queda colgando '+JSON.stringify(fin[1]))
   // Marcharse lejos a mitad, volver a entrar a mitad, y ponerse con un plan a mitad.
   for(const como of ['lejos','cargar','plan']){
    const q=await ev(([id,como])=>{const f=V.ratos.por[id];limpio();if(monta()<0)return 'no empieza';anda(100);if(como==='lejos'){if((f.lejos||0)>500){V.ratos.limpiar();return ''}const q=V.ratos.va?.donde||K.p;q.z>400?test.resetPose(234,205,0,0):test.resetPose(383,478,0,0);anda(60)}else if(como==='cargar'){K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar();anda(20)}else{if(K.activo)K.soltar();V.empezar(V.por.rayuela);anda(40);const a=V.ratos.va?.f.id===id;V.dejar(V.por.rayuela);if(K.activo)K.soltar();if(a)return 'sigue con el plan';anda(20)}
     const r=restos();return V.ratos.va?.f.id===id||r.motor||r.encargo||r.ordenes.length?JSON.stringify([V.ratos.va?.f.id,r]):''},[id,como]);assert.equal(q,'',id+' · '+como+': '+q)}
   console.log('Rato',id,'· dura',(fin[0]/30).toFixed(0)+' s; marcharse, volver a entrar y ponerse con un plan')
  }
 }

 if(parte==='tiempo'){
  await ev(()=>{window.tormenta=()=>{V.ratos.pide('tormenta');return V.ratos.prueba('tormenta')};limpio();test.resetPose(240,262,0,0);tormenta()});assert(await ev(()=>V.ratos.va?.f.id==='tormenta'),'no hay tormenta')
  assert(await ev(()=>hasta(900,()=>V.tiempo.va.lluvia>.8))>=0,'no llueve');await ev(()=>{anda(200);test.step(1,1/30)});await foto('lluvia')
  assert(await ev(()=>V.tiempo.charcos?.().length>0),'sin charcos')
  // Andar por los charcos, resguardarse, ponerse con un plan en mitad del aguacero.
  await ev(()=>{for(const q of V.tiempo.charcos()){const [x,z]=[q.x,q.z];test.resetPose(x,z-1,0,0);test.setKeys({KeyW:true});anda(40);test.setKeys({})}test.resetPose(243.5,212,0,0);anda(60)})
  await ev(()=>{V.empezar(V.por.correo);anda(200);V.dejar(V.por.correo)});assert(await ev(()=>hasta(3600,()=>V.tiempo.va.lluvia<.01&&V.tiempo.va.nublo<.05))>=0,'no escampa después de empezar un plan')
  // Otra vez, y ahora se vuelve a entrar con todo mojado.
  await ev(()=>{limpio();test.resetPose(240,262,0,0);tormenta();hasta(900,()=>V.tiempo.va.lluvia>.8);anda(100);V.cargar();anda(4)});const s=await ev(()=>[V.tiempo.va.lluvia,V.tiempo.va.nublo,V.tiempo.va.arco]);assert(s.every(v=>v<.02),'al entrar en otra partida sigue lloviendo '+s)
  // Entera, con su arcoíris, y dos veces seguidas.
  for(let i=0;i<2;i++){assert(await ev(()=>{limpio();test.resetPose(383,478,.8,0);tormenta();return hasta(4600,()=>V.tiempo.va.arco>.6)})>=0,'sin arcoíris');if(!i){await ev(()=>{K.guinada=V.tiempo.haciaArco;anda(30);test.step(1,1/30)});await foto('arcoiris')}assert(await ev(()=>hasta(3600,()=>!V.ratos.va))>=0,'la tormenta no acaba')}
  console.log('Aguacero, charcos, un plan a mitad, volver a entrar y arcoíris dos veces')
 }

 if(parte==='hamacas'){
  const H=await ev(()=>{limpio();window.H=V.hamacas;return [H.lista.length,H.sitios]});assert.equal(H[0],H[1],'hay hamacas sin sus dos pinos: '+H)
  // Ninguna estorba: por los dos lados se pasa.
  const topes=await ev(()=>H.lista.map(h=>[-1,1].map(s=>{const q={x:h.x+Math.cos(h.g)*s*1.25,z:h.z-Math.sin(h.g)*s*1.25,y:0};return !M.choca(q,M.suelo(q.x,q.z)+.05,.27)}).some(Boolean)?0:h.n).filter(Boolean));assert.deepEqual(topes,[],'no se puede llegar a la hamaca '+topes)
  // Tumbarse, mecerse, dormirse y despertar de cada manera, con los pies en el suelo y sin dejar nada.
  await ev(()=>{V.V.hallado={perros:Object.fromEntries(V.perros.lista.map(d=>[d.id,1]))};window.va=(q,lado=1)=>{const h=window.h=H.lista.find(h=>h.n===0);for(const a of V.gentio.vivos)if(a.q?.hamaca===h)a.q.hora='x';test.resetPose(h.x+Math.cos(h.g)*1.3*lado,h.z-Math.sin(h.g)*1.3*lado,h.g-Math.PI/2*lado,0);test.step(3,1/30);anda(40);H.tumba(h,{que:q})}})
  for(const [q,lado] of [['pina',1],['mariposa',-1],['perro',1]]){
   await ev(([q,l])=>va(q,l),[q,lado]);assert(await ev(()=>hasta(200,()=>K.activo?.motor?.s?.fase==='mece'))>=0,q+': no se tumba')
   assert(await ev(()=>{for(let i=0;i<5;i++){tecla('Space');K.activo.motor.tecla({code:'Space',preventDefault(){}});anda(37)}return Math.abs(h.fi)<1.2&&hasta(60,()=>Math.abs(h.fi)>.2)>=0}),q+': no se mece')
   assert(await ev(()=>hasta(900,()=>K.activo?.motor?.s?.fase==='sueno'))>=0,q+': no se duerme');await ev(()=>{anda(50);test.step(1,1/30)});if(lado>0)await foto('siesta-ojos-'+q)
   assert(await ev(()=>hasta(600,()=>K.activo?.motor?.s?.fase==='despierta'))>=0,q+': no se despierta');assert.equal(await ev(()=>K.activo.motor.s.que),q);await ev(()=>{anda(52);test.step(1,1/30)});await foto('siesta-'+q)
   assert(await ev(()=>hasta(400,()=>!K.activo))>=0,q+': no se baja');const r=await ev(()=>{anda(90);return [restos(),K.enSuelo,Math.abs(K.p.y-M.suelo(K.p.x,K.p.z))<.05,K.player.figura.mallas.equipaje.visible,K.player.head.scale.x,V.V.hallado.ratos?.siesta||0,K.scene.children.filter(o=>/^(Mochila|Piña|Mariposa) (en el suelo|de la siesta)$/.test(o.name)).length]});assert(!r[0].motor&&!r[0].encargo&&r[1]&&r[2]&&r[3]&&r[4]===1&&r[5]>0&&!r[6],q+': queda colgando '+JSON.stringify(r))}
  // Salir a medias en cada momento.
  for(const f of ['va','salta','mece','cae','sueno','despierta','baja'])assert.deepEqual(await ev(f=>{va('perro');if(hasta(1600,()=>K.activo?.motor?.s?.fase===f)<0)return 'no llega a '+f;K.soltar();anda(60);return [!!K.activo,!!K.motion.encargo,K.player.figura.mallas.equipaje.visible,K.player.head.scale.x,h.mia]},f),[false,false,true,1,false],'al salir en '+f)
  // A quien se tumba en plena guerra de globos se le deja en paz, y lo que se queda tirado sigue ahí mientras se mire.
  const paz=await ev(()=>{let s=null;for(const q of H.lista){h=q;test.resetPose(h.x+Math.cos(h.g)*2.2,h.z-Math.sin(h.g)*2.2,h.g-Math.PI/2,.2);for(const a of V.gentio.vivos)if(a.q?.hamaca===h)a.q.hora='x';anda(40);if(h.o)continue;for(let k=0;k<8&&!s;k++){s=V.ratos.prueba('globos');if(!s)K.guinada+=.8}if(s)break}
   if(!s)return 'no empieza';if(hasta(600,()=>s.ataques>0)<0)return 'no tira';const cubo=s.balde;H.tumba(h,{que:'pina'});anda(8);const n=s.ataques,moja=s.recibe;anda(520);return [s.ataques-n,s.recibe-moja,V.ratos.va===s,document.querySelectorAll('.gotasPantalla').length,!!cubo.parent||!M.enPantalla(s.cubo.x,s.cubo.z,.6)]})
  assert.deepEqual(paz,[0,0,false,0,true],'en la hamaca le siguen tirando globos: '+paz);await ev(()=>{if(K.activo)K.soltar();limpio()})
  // Mecer a quien está dentro: se le habla y no se cae nadie.
  const m=await ev(()=>{const G=V.gentio;G.G.todos=true;for(const h of H.lista){if(!G.plazas.some(q=>q.hamaca===h&&q.hora==='dia'))continue;test.resetPose(h.x+Math.cos(h.g)*22,h.z-Math.sin(h.g)*22,0,0);anda(90);if(!h.o)continue;test.resetPose(h.x+Math.cos(h.g)*1.25,h.z-Math.sin(h.g)*1.25,h.g-Math.PI/2,0);anda(20);const e=test.proxima();if(e?.label!=='Mecer')return 'sin aviso: '+e?.label;for(let i=0;i<6;i++){e.usa();anda(24)}test.step(1,1/30);return [!!h.o,Math.abs(h.fi)<1.3]}return 'nadie'})
  await foto('mecer');assert.deepEqual(m,[true,true],'al mecer '+m);await ev(()=>{V.gentio.G.todos=false});console.log('Hamacas:',H[0],'· siesta entera de tres maneras, a medias en siete momentos, y mecer a otra persona')
 }

 if(parte==='mar'){
  // Llegar al agua como se llega andando: se aparece lejos, se deja que se llene, y se entra.
  await ev(()=>{window.B=V.banos;window.pulsa=c=>K.activo.motor.tecla({code:c,preventDefault(){}});window.suelta=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c,bubbles:true}))
   window.junto=(que,n=0)=>{V.ratos.pide(que==='salpica'?'guerra':'volcar');const q=V.gentio.plazas.filter(q=>q.oficio===que&&(que!=='salpica'||q.jefe))[n];test.resetPose(q.x,q.z-26,0,0);anda(60);if(!q.o)return null;const dx=que==='salpica'?.62:.3;test.resetPose(q.o.p.x+dx,q.o.p.z-1.5,0,0);anda(16);return q.o}
   window.sueltos=()=>K.scene.children.filter(o=>/^(Sombrero de algas|Cangrejo del sombrero|Colchoneta suelta)$/.test(o.name)).length+(K.player.head.children.some(o=>/algas|Cangrejo/.test(o.name))?10:0)})
  // Guerra de agua: a quien se le da se queda a medias, y a ti igual.
  for(const como of ['salta','revuelca']){
   assert(await ev(()=>(limpio(),window.A=junto('salpica'),!!A)),'nadie se salpica');assert.equal(await ev(()=>test.proxima()?.label),'Guerra de agua')
   await ev(()=>{test.proxima().usa()});assert(await ev(()=>hasta(120,()=>K.activo?.motor?.s?.fase==='juega'))>=0,'no se entra en el corro')
   const g=await ev(()=>{const s=K.activo.motor.s;pulsa('KeyA');anda(20);const llena=s.k;suelta('KeyA');anda(12);const da=s.da;s.sig=0;let rec=hasta(200,()=>s.rec>0);return [llena,da>0,rec>=0,!!K.partida]});assert(g[0]>.95&&g[1]&&g[2],'ni da ni recibe '+g);await ev(()=>{anda(3);test.step(1,1/30)});await foto('guerra-'+como)
   assert(await ev(()=>{const s=K.activo.motor.s;s.da=9;return hasta(260,()=>s.fase==='mira')})>=0,'no viene la grande')
   const f=await ev(c=>{const s=K.activo.motor.s;if(c==='salta'){hasta(200,()=>s.llega-K.t<.34,1/60);pulsa('Space')}return hasta(400,()=>s.fase===(c==='salta'?'fin':'revuelca'))},como);assert(f>=0,como+': no pasa')
   if(como==='revuelca'){assert(await ev(()=>hasta(200,()=>K.player.head.children.some(o=>/algas/.test(o.name)&&o.visible)))>=0,'sin sombrero');await ev(()=>{anda(50);test.step(1,1/30)});await foto('guerra-sombrero')}
   assert(await ev(()=>hasta(400,()=>!K.activo))>=0,como+': no acaba');const r=await ev(()=>{anda(150);return [restos(),sueltos(),V.mar.crece,K.p.y-M.suelo(K.p.x,K.p.z),V.V.hallado.ratos?.guerra||0,A.dest,A.e.manda]});assert(!r[0].motor&&!r[0].encargo&&r[0].lento==null&&!r[1]&&r[2]<.05&&Math.abs(r[3])<.05&&r[4]>0&&!r[5]&&!r[6],como+': queda colgando '+JSON.stringify(r))}
  for(const f of ['va','juega','mira','revuelca','fin']){const r=await ev(f=>{limpio();window.A=junto('salpica');if(!A)return 'nadie';B.guerra();const s=K.activo.motor.s;if(f!=='va'&&f!=='juega')s.da=9;if(hasta(700,()=>s.fase===f)<0)return 'no llega a '+f;anda(4);K.soltar();anda(140);return [!!K.activo,!!K.motion.encargo,sueltos(),!!A.dest,A.e.manda]},f);assert.deepEqual(r,[false,false,0,false,false],'guerra, al salir en '+f)}
  // La colchoneta: a compás, tres empujones; y quien iba encima vuelve a tumbarse.
  await ev(()=>{window.vuelca=n=>{window.A=junto('flotando',n);if(!A)return 'nadie';A.s.harta=0;const e=test.proxima();if(e?.label!=='Volcar')return 'sin aviso: '+e?.label;e.usa();if(hasta(120,()=>K.activo?.motor?.s?.fase==='juega')<0)return 'no llega';return ''};window.empujones=max=>{let n=0;for(;n<max&&A.s.v<0;n++){pulsa('Space');anda(32)}return n}})
  assert.equal(await ev(()=>(limpio(),vuelca(0))),'');const e=await ev(()=>empujones(9));assert(e>=2&&e<=5,'cuesta '+e+' empujones');await ev(()=>{hasta(200,()=>A.s.v>2.3);test.step(1,1/30)});await foto('volcar')
  assert(await ev(()=>hasta(300,()=>!K.activo))>=0,'volcar no acaba');const w=await ev(()=>{const n=hasta(200,()=>A.s.v<0);anda(120);return [n>=0,A.pose.postura?.clave?.startsWith('bocarriba'),Math.abs(A.vuelco)<.01,sueltos(),A.s.harta>0,V.V.hallado.ratos?.volcar||0,restos().motor,restos().encargo,Math.abs(A.actor.root.position.y)<.5]});assert.deepEqual(w,[true,true,true,0,true,1,false,false,true],'la colchoneta no vuelve a su ser '+w)
  for(const v of [-1,.9,1.5,2.6,3.6,4.6]){const r=await ev(v=>{limpio();const q=vuelca(0);if(q)return q;if(v>0){empujones(9);hasta(300,()=>A.s.v>=v)}else{pulsa('Space');anda(6)}K.soltar();hasta(500,()=>A.s.v<0&&!A.s.n);anda(120);return [!!K.activo,!!K.motion.encargo,sueltos(),A.pose.postura?.clave?.startsWith('bocarriba')]},v);assert.deepEqual(r,[false,false,0,true],'volcar, al salir en '+v)}
  // Quien nada sube y baja con las olas; en la piscina, no.
  const o=await ev(()=>{limpio();test.resetPose(300,553,0,0);anda(20);const L=[];for(let i=0;i<150;i++){anda(1);L.push(K.motion.agua)}test.resetPose(263,421,0,0);anda(10);return [Math.max(...L)-Math.min(...L),K.motion.agua]});assert(o[0]>.15&&o[0]<.6&&o[1]==null,'la ola no mueve a quien nada '+o)
  // Por la solera no se corre: pitan aunque se pase por detrás y sin que se vea a quien vigila. Andando, no.
  const pito=await ev(()=>{const corre=(prisa)=>{limpio();test.resetPose(274,431.6,-1.5,0);anda(60);const S=V.gentio.vivos.find(o=>o.q.oficio==='socorrista');if(!S)return 'no hay nadie';S.pitadas=0;S.aviso=S.corre=0;test.setKeys({KeyW:true,ShiftLeft:prisa});anda(70);test.setKeys({});anda(20);return S.pitadas}
   const r=[corre(true),corre(false)];limpio();test.resetPose(275,431.6,Math.atan2(5.4,-13.6),0);anda(40);const S=V.gentio.vivos.find(o=>o.q.oficio==='socorrista');S.pitadas=S.aviso=S.corre=0;test.setKeys({KeyW:true,ShiftLeft:true});anda(52);test.setKeys({});r.push(S.pitadas,hasta(160,()=>S.s.asi>0)>=0);return r});assert.deepEqual(pito,[1,0,1,true],'el silbato '+pito)
  // Lo que se dibuja es la pose de este fotograma, también justo después de rehacer las sombras.
  const d=await ev(()=>{limpio();junto('salpica');const L=[];K.scene.traverseVisible(o=>{if(o.isSkinnedMesh&&o.name==='Persona')L.push(o)});const m=L[0].matrixWorld.clone();let peor=0;for(let i=0;i<6;i++){K.renderer.shadowMap.needsUpdate=i%2===0;anda(5);test.step(1,1/30);for(const o of L){const s=o.skeleton;if(!V.gentio.vivos.some(a=>a.seve&&a.dc<9&&a.actor.root===o.parent))continue;for(let b=0;b<s.bones.length;b++){m.multiplyMatrices(s.bones[b].matrixWorld,s.boneInverses[b]);for(let k=12;k<15;k++)peor=Math.max(peor,Math.abs(m.elements[k]-s.boneMatrices[b*16+k]))}}}return peor});assert(d<.002,'los cuerpos se dibujan con la pose del fotograma anterior: '+d)
  console.log('Mar: guerra con salto y con revolcón, volcar en',e,'empujones, a medias en once momentos, y la ola que mueve a quien nada')
 }

 if(parte==='colecciones'){
  const cierra=async q=>{for(let i=0;i<14&&await ev(()=>!!K.activo);i++){await ev(()=>{anda(50);tecla('Enter');anda(50)});await wait(60)}assert(!await ev(()=>!!K.activo),q+': la celebración no se cierra')}
  for(const id of await ev(()=>V.hallazgos.lista.map(r=>r.f.id))){
   // La primera, una repetida y todas menos una; y al llegar la última, su hoja.
   const q=await ev(id=>{limpio();V.V.hallado={};V.cargar();test.resetPose(234,212,.4,0);anda(10);const r=V.hallazgos.por[id],P=r.f.piezas,s0=V.V.sobres,a=M.halla(id,P[0]);anda(24);const t=V.hallazgos.tarjeta.abierta,b=M.halla(id,P[0]);for(const k of P.slice(1,-1))M.halla(id,k,{callada:true});anda(220)
    const o=[a.nueva,t,b.nueva,b.veces,r.e.n,r.e.estado,!!V.fiesta.activa,V.V.sobres-s0],c=M.halla(id,P.at(-1));return {o,completa:!!c.completa,sobres:V.V.sobres-s0,quiere:r.f.sobres||2,n:P.length}},id)
   assert.deepEqual(q.o,[true,true,false,2,q.n-1,1,false,0],id+': no se apunta bien');assert(q.completa&&q.sobres===q.quiere,id+': al completarla no da sus sobres')
   assert(await ev(()=>hasta(200,()=>V.fiesta.activa))>=0,id+': no se celebra');await ev(()=>{anda(150);test.step(1,1/30)});await foto('coleccion-'+id);await cierra(id)
   const f=await ev(id=>{const r=V.hallazgos.por[id];V.cargar();anda(30);M.halla(id,r.f.piezas[0]);anda(200);return [r.e.estado,r.e.n===r.f.piezas.length,!!V.fiesta.activa,restos().motor]},id);assert.deepEqual(f,[2,true,false,false],id+': no se queda completa')
   console.log('Colección',id,'· nueva, repetida, completa y guardada')
  }
  // Saludar enseña idiomas: la primera vez se aprende y la siguiente ya se saluda en el suyo.
  {const q=await ev(()=>{limpio();V.V.hallado={};V.cargar();const G=V.gentio,dichas=[],M0=M.dice;M.dice=(b,t,o)=>{dichas.push([b==='yo',t]);return M0(b,t,o)}
    // Alguien de fuera que esté quieto y a la vista desde un sitio despejado.
    const L=G.plazas.filter(q=>q.id&&q.oficio==='sol'&&q.toca).map(q=>{const g=q.a||0;return [q,q.x+Math.sin(g)*2.3,q.z+Math.cos(g)*2.3,g+Math.PI]}).filter(([,x,z])=>M.claro(x,z,.5));let r=null
    for(const [q,x,z,g] of L.slice(0,12)){test.resetPose(x+34,z-8,g,0);anda(20);test.resetPose(x,z,g,0);anda(40);if(!q.o)continue
     dichas.length=0;K.saluda();anda(100);const uno={dichas:[...dichas],sabe:Object.keys(V.V.hallado.holas||{})};dichas.length=0;anda(120);K.saluda();anda(80);r={uno,dos:[...dichas],n:V.V.hallado.holas};if(uno.sabe[0]!=='es')break}
    M.dice=M0;return r&&{...r,di:V.hallazgos.por.holas.f.di(r.uno.sabe[0])}})
   assert(q,'nadie a quien saludar');assert.deepEqual(q.uno.dichas[0],[true,'¡Hola!'],'no se saluda en el de siempre');assert(q.uno.dichas.some(([yo])=>!yo),'no contestan');assert.equal(q.uno.sabe.length,1,'no se aprende el idioma')
   assert.deepEqual(q.dos[0],[true,q.di],'no se usa lo aprendido');console.log('Saludos · aprendido',q.uno.sabe[0],'y usado:',q.dos[0][1])}
  // Quien pasea a su perro lo lleva siempre al lado, también cuando no lo ve nadie; y si buscas quien te traiga el palo, le suelta la correa.
  {const q=await ev(()=>{limpio();V.V.hallado={perros:{canela:1}};V.cargar();const P=V.perros,G=V.gentio;test.resetPose(243,300,0,0);anda(20);for(const a of [...G.vivos])if(a.rec)G.baja(a);G.paso.vivos.length=0;P.lista.forEach(d=>d.d=d.id==='canela'?90:0)
    const r=G.paso.prueba('perro',243,305,Math.PI);if(!r)return 'nadie lo saca';const o=r[0],c=o.can;let m=0;const mide=n=>{for(let i=0;i<n&&!o.fuera;i++){anda(1);m=Math.max(m,Math.hypot(c.G.p.x-o.p.x,c.G.p.z-o.p.z))}}
    mide(60);test.resetPose(243,300,Math.PI,0);mide(240);if(o.fuera)return 'se ha ido';const g=o.actor.root.rotation.y;test.resetPose(o.p.x+Math.sin(g)*4,o.p.z+Math.cos(g)*4,g+Math.PI,0);mide(8);const ve=o.actor.root.visible&&c.G.visible&&!!c.correa.parent
    V.ratos.pide('palo');const n=hasta(500,()=>!c.amo),q={m:+m.toFixed(2),ve,suelto:n>=0,sin:!c.correa.parent,rec:o.rec?.id,juega:hasta(200,()=>V.ratos.va?.f.id==='palo')>=0};V.ratos.pide(null);test.resetPose(234,212,.4,0);anda(40);return q})
   assert(q.m<1.9&&q.ve,'el perro no va con su gente: '+JSON.stringify(q));assert.deepEqual([q.suelto,q.sin,q.rec,q.juega],[true,true,'paseo',true],'no lo sueltan: '+JSON.stringify(q));console.log('Con correa · a',q.m,'m como mucho; y suelto para jugar')}
  // Quien se va del todo no deja nada en la tarjeta gráfica.
  {const q=await ev(()=>{limpio();const R=test.renderer.info.memory,cuenta=()=>[R.geometries,R.textures],G=V.gentio;for(let i=0;i<2;i++){test.resetPose(240,262,0,0);anda(30);test.step(1,1/30)}
    // Con el tiempo parado: que no cuente quien pase por la calle mientras tanto.
    const pinta=()=>test.shot([K.p.x,K.p.y+1.4,K.p.z-2],[K.p.x,K.p.y+.7,K.p.z+3],50),ids=['mari','bruno','anke','john','rosa','nico'],pasa=k=>{const o=test.crearExtra(700+k,test.figurante(ids[k%ids.length],k,'calle'));K.scene.add(o.root);o.root.position.set(K.p.x,K.p.y,K.p.z+3);pinta();K.scene.remove(o.root);o.cuerpo.retirar();pinta()}
    for(let k=0;k<6;k++)pasa(k);const a=cuenta();for(let j=0;j<3;j++)for(let k=0;k<6;k++)pasa(k);return [a,cuenta()]})
   assert(q[1][0]-q[0][0]<=2&&q[1][1]-q[0][1]<=1,'se queda memoria de la gente que se va: '+JSON.stringify(q));console.log('Memoria · 18 personas que vienen y se van:',q.join(' → '))}
  // Lo que se coge del suelo, pieza a pieza.
  for(const i of await ev(()=>V.hallazgos.sueltas.F.map((_,i)=>i))){
   const hay=await ev(i=>{limpio();V.V.hallado={};V.cargar();const s=V.hallazgos.sueltas.F[i],z=s.q.zona;test.resetPose(z.x,z.z-3,0,0);anda(30);window.S=s;return s.hay.map(o=>o.k)},i);assert(hay.length>5&&new Set(hay).size===hay.length,'pocas piezas a la vista: '+hay)
   for(const [j,k] of hay.entries()){
    const n=await ev(k=>{const o=S.hay.find(o=>o.k===k);if(!o)return 'se ha ido';const [x,z,g]=sitio(o.x,o.z,1);test.resetPose(x,z,g,0);anda(8);if(!S.cerca)return 'no se ofrece';S.e.usa();return hasta(400,()=>!K.activo||V.fiesta.activa)<0?'no acaba':''},k);assert(!n,k+': '+n)
    const q=await ev(k=>[V.V.hallado[S.r.f.id]?.[k],S.hay.some(o=>o.k===k),!!K.motion.encargo,V.tope],k);assert.deepEqual(q,[1,false,false,null],k+' queda colgando')}
   console.log('Del suelo:',hay.join(', '))
   await ev(()=>{hasta(200,()=>V.fiesta.activa)});if(await ev(()=>!!V.fiesta.activa))await cierra('sueltas')
  }
 }

 if(parte==='gente'){
  // Quien se arrima a la lente se borra entero: se mira a cada oficio, cada recado y cada vecino, con todo lo que llevan.
  const r=await ev(()=>{limpio();const G=V.gentio,R=test.renderer,gl=R.getContext(),mal=new Set(),visto=new Set(),hechos=new Set(),va=G.G.todos;G.G.todos=true
    const mira=(quien,root)=>root.traverse(o=>{if(!o.isMesh)return;for(let q=o;q;q=q.parent)if(!q.visible)return
      for(const m of [].concat(o.material)){const c=R.properties.get(m).currentProgram;if(!c)continue;visto.add(m);m.userData.borra??=gl.getAttachedShaders(c.program).some(s=>gl.getShaderSource(s).includes('uLente'));if(!m.userData.borra)mal.add(quien+' · '+(o.name||m.name||m.type))}})
    const todos=()=>{test.step(1,1/30);mira('yo',test.player.root);for(const b of test.life.campers)if(b.actor?.root)mira('vecino',b.actor.root);for(const o of G.vivos){mira(o.rec?.id||o.q?.oficio||'de paso',o.actor.root);if(o.q)hechos.add(o.q.oficio)}}
    const oficios=new Map();for(const q of G.plazas){const L=oficios.get(q.oficio)||oficios.set(q.oficio,[]).get(q.oficio);if(L.length<2&&L.every(p=>p.id!==q.id))L.push(q)}
    for(const [que,L] of oficios)for(const q of L){test.resetPose(q.x+2.5,q.z+2.5,Math.PI*1.25,0);anda(16);todos();if(hechos.has(que))break}
    const recados=G.paso.recados;for(const id of recados){test.resetPose(243,300,0,0);anda(3);G.paso.prueba(id,243,306,Math.PI);anda(8);todos();anda(30);todos()}
    G.G.todos=va;return {mal:[...mal],n:visto.size,oficios:oficios.size,hechos:hechos.size,recados:recados.length}})
  assert.equal(r.mal.join(', '),'','piezas que no se borran de cerca: '+r.mal.join(', '));assert(r.hechos>r.oficios*.6&&r.recados>10&&r.n>20,'se ha mirado a poca gente: '+JSON.stringify(r));console.log('Gente ·',r.hechos,'de',r.oficios,'oficios,',r.recados,'recados y los vecinos:',r.n,'materiales, todos se borran al arrimarse')
  // En una charla: se dibuja toda la gente que entra en el plano, y quien pasa por delante no tapa a nadie.
  const c=await ev(()=>{limpio();const v=K.p.clone(),C=K.camera,en=q=>{C.updateMatrixWorld();v.set(q.x,q.y+.7,q.z).project(C);return v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95&&Math.hypot(q.x-C.position.x,q.z-C.position.z)<44};let charlas=0,entran=0,ven=0,cruces=0,tapan=0
   for(const r of V.lista){const b=K.gente[r.plan.de];if(!b||r.plan.hora==='tarde')continue;const g=b.yaw;test.resetPose(b.p.x+Math.sin(g)*1.5,b.p.z+Math.cos(g)*1.5,g+Math.PI,.05);anda(20);if(r.activa||!r.plan.pide)continue;V.pedir(r);anda(24);if(!V.dialogo||V.dialogo.b!==b){V.cortar();continue}charlas++
    for(const a of V.gentio.vivos)if(en(a.actor.root.position)){entran++;if(a.actor.root.visible)ven++}
    const a=V.gentio.vivos.find(a=>a.rec);if(a){cruces++;for(let i=0;i<14;i++){const X=(K.p.x+b.p.x)/2,Z=(K.p.z+b.p.z)/2,dx=b.p.x-K.p.x,dz=b.p.z-K.p.z,l=Math.hypot(dx,dz),s=(i/13-.5)*.9;a.actor.root.position.set(C.position.x+(X-C.position.x)*.45+dx/l*s,K.p.y,C.position.z+(Z-C.position.z)*.45+dz/l*s);test.sim(1,1/60)}if(a.actor.cuerpo.malla.material.opacity>.2)tapan++}
    V.cortar();anda(4)}
   return {charlas,entran,ven,cruces,tapan}})
  assert(c.charlas>=5&&c.cruces>=3,'casi no se ha charlado '+JSON.stringify(c));assert(c.ven===c.entran&&!c.tapan,'en las charlas falta gente o alguien tapa '+JSON.stringify(c));console.log('Charlas ·',c.charlas,'· de fondo,',c.ven,'de',c.entran,'· cruzan por delante',c.cruces,'y tapan',c.tapan)
  // M.mirad: quien anda por allí se para, se vuelve y mira; al acabar, cada cual sigue con lo suyo.
  const m=await ev(()=>{limpio();const G=V.gentio;test.resetPose(243,300,0,0);anda(30);G.paso.prueba('pan',243,309,Math.PI);G.paso.prueba('toalla',243,316,Math.PI);anda(20);const p={x:233,y:6,z:311},L=G.vivos.filter(o=>o.rec&&!o.rec.bici&&M.dist(o.p,p)<24),va=G.G.todos,b=K.gente.find(b=>!b.orden&&!b.wet&&Math.hypot(b.p.x-p.x,b.p.z-p.z)>40)
   G.G.todos=true;const n=M.mirad(p,{s:4,r:26}),miran=new Set(),cara=(q,g)=>Math.abs(M.vuelta(Math.atan2(p.x-q.x,p.z-q.z)-g));for(let i=0;i<40;i++){anda(3);for(const o of L)if(o.vel<.05&&cara(o.p,o.actor.root.rotation.y)<.6&&o.pose.lookPitch<-.1)miran.add(o)}const quietos=miran.size;anda(150);G.G.todos=va
   const q={x:b.p.x+5,y:b.p.y+5,z:b.p.z+1};M.mirad(q,{s:3,r:8});let vecino=false;for(let i=0;i<30;i++){anda(3);vecino||=!!b.orden?.pasmo&&Math.abs(M.vuelta(Math.atan2(q.x-b.p.x,q.z-b.p.z)-b.yaw))<.5}anda(150)
   return {n,andan:L.length,quietos,vecino,siguen:L.filter(o=>!o.pasmo&&(o.vel>.3||o.fuera)).length,sueltos:K.gente.filter(b=>b.orden?.pasmo).length}})
  assert(m.andan>=1&&m.quietos===m.andan&&m.siguen===m.andan&&m.vecino&&!m.sueltos,'M.mirad: '+JSON.stringify(m));console.log('Miran ·',JSON.stringify(m))
 }
 if(parte==='chubasco'){
  // Rompe a llover: nadie se queda al raso como si nada. Escampa: cada cual vuelve a su sitio y a lo suyo.
  let huyen=0,vuelven=0
  for(const [que,x,z] of [['playa',516,508],['piscina',262,428],['parcelas',243,300]]){
   const r=await ev(([x,z])=>{limpio();M.tiempo.limpiar();const G=V.gentio,C=G.G.chubasco,cubre=o=>M.tiempo.techos.cubierto(o.p.x,o.p.z,o.p.y),quien=o=>o.q.oficio+' '+o.ficha.id+' '+(o.fase||'');test.resetPose(x,z,0,0);G.G.todos=true;anda(60)
    const antes=G.vivos.filter(o=>!o.rec).map(o=>({q:o.q,id:o.ficha.id})),enterrado=antes.find(a=>a.q.oficio==='enterrado')
    M.tiempo.pon({nublo:1,lluvia:1},1);let hundido=0;for(let i=0;i<140;i++){anda(3);for(const o of C.huidos)if(o.p.y<M.suelo(o.p.x,o.p.z)-.12&&o.fase!=='alza')hundido++}
    const L=G.vivos.filter(o=>!o.rec),igual=o=>o.f.lluvia==='igual'||o.q.oficio==='enterrado',quietos=L.filter(o=>o.q.oficio!=='huye'&&!igual(o)&&!(o.seVa>-1)&&!o.q.asiento&&!cubre(o)).map(quien),mojados=L.filter(o=>o.q.oficio==='huye'&&o.fase==='techo'&&!o.raso&&!cubre(o)).map(quien),huyen=C.huidos.length,aqui=C.huidos.filter(o=>o.fase==='techo'&&!o.sinVuelta).map(o=>({q:o.antes,id:o.ficha.id})),sigue=!enterrado||enterrado.q.o?.ficha.id===enterrado.id
    M.tiempo.pon({nublo:0,lluvia:0},1);const n=hasta(2100,()=>C.est!=='cae'&&!C.huidos.length),faltan=aqui.filter(a=>a.q.o?.ficha.id!==a.id).map(a=>a.q.oficio+' '+a.id),cojos=G.vivos.filter(o=>o.q.oficio==='huye'||!isFinite(o.p.x+o.p.y+o.p.z)).length;anda(120)
    const tapados=K.gente.filter(b=>b.pose.encargo&&b.pose.encargo===b.bajoLluvia||b.prisa>1.02).map(b=>b.i),colgados=G.plazas.filter(q=>q.huido).length;G.G.todos=false
    return {gente:antes.length,huyen,quietos,mojados,hundido,sigue,n,vuelven:aqui.length,faltan,cojos,tapados,colgados}},[x,z])
   huyen+=r.huyen;vuelven+=r.vuelven;console.log('Chubasco en',que,'·',JSON.stringify(r))
   assert(!r.quietos.length&&!r.mojados.length&&!r.hundido&&r.sigue,que+': alguien se queda al raso '+JSON.stringify(r));assert(r.n>=0&&!r.faltan.length&&!r.cojos&&!r.tapados.length&&!r.colgados,que+': al escampar no vuelven '+JSON.stringify(r))}
  assert(huyen>(movil?6:14)&&vuelven>(movil?3:8),'casi nadie corre: '+huyen+' y '+vuelven)
  // Por la calle: quien pasea aprieta el paso con las manos en la cabeza, y salen los paraguas, que se cierran al escampar.
  const c=await ev(()=>{limpio();M.tiempo.limpiar();const G=V.gentio,P=G.paso,fuera=()=>{for(const o of [...G.vivos])if(o.rec)G.baja(o);P.vivos.length=0};test.resetPose(243,300,0,0);G.G.todos=true;anda(20);fuera();P.prueba('toalla',243,309,0);const o=P.vivos.find(o=>o.rec.id==='toalla'),seco=(anda(45),o.vel);M.tiempo.pon({nublo:1,lluvia:1},.6);let moja=0,vel=0;for(let i=0;i<60;i++){anda(4);moja=Math.max(moja,o.moja||0);vel=Math.max(vel,o.vel)}
   G.limpiar();P.prueba('paraguas',243,309,0);P.prueba('paraguas2',243,304,0);anda(30);const L=P.vivos.filter(o=>o.par),abiertos=L.filter(o=>o.abierto===1).length,secos=P.vivos.filter(o=>o.rec.lluvia&&o.moja>.05).length;M.tiempo.pon({nublo:0,lluvia:0},.6);anda(220);const cerrados=L.filter(o=>o.fuera||o.abierto===0).length;G.G.todos=false
   return {seco,vel,moja,paraguas:L.length,abiertos,secos,cerrados}})
  console.log('Por la calle ·',JSON.stringify(c));assert(c.moja>.9&&c.vel>c.seco*1.5,'quien pasea no se da prisa '+JSON.stringify(c));assert(c.paraguas>=2&&c.abiertos===c.paraguas&&!c.secos&&c.cerrados===c.paraguas,'los paraguas '+JSON.stringify(c))
  // Borrón a media carrera: no queda nadie ni nada por el suelo.
  const b=await ev(()=>{const G=V.gentio,C=G.G.chubasco,cuenta=()=>K.scene.children.reduce((m,o)=>{if(!/^(Contacto|Suelta|Perro|Correa|Bicho|Sombra de bicho|Tr[ií]o|Pareja|Gaviota|Gorri|Ferri)/.test(o.name)){const n=o.name||o.type;m[n]=(m[n]||0)+1}return m},{});limpio();M.tiempo.limpiar();test.resetPose(516,508,0,0);anda(10);G.limpiar();const a=cuenta();G.G.todos=true;anda(40);M.tiempo.pon({nublo:1,lluvia:1},.6);anda(75);const corren=C.huidos.length;G.limpiar();M.tiempo.limpiar();const d=cuenta();G.G.todos=false;return {corren,sobran:Object.keys(d).filter(n=>d[n]>(a[n]||0)),huidos:C.huidos.length+C.olvidadas.length}})
  console.log('Borrón ·',JSON.stringify(b));assert(b.corren>2&&!b.sobran.length&&!b.huidos,'al limpiar queda algo '+JSON.stringify(b))
  await ev(()=>{test.resetPose(516,503,0,0);test.step(4,1/30);anda(40);M.tiempo.pon({nublo:1,lluvia:1},.6);anda(60);test.step(2,1/30)});await foto('chubasco')
 }
 if(parte==='recuerdos'){
  // Hace lo que pide la escena hasta que acaba: tocar, mantener o esperar. `para(v)` la corta donde se diga.
  await ev(()=>{window.escena=(max,para)=>{const E=V.recuerdos.escenas,t=si=>dispatchEvent(new KeyboardEvent(si?'keydown':'keyup',{code:'Space',key:' ',bubbles:true}));let baja=false,r=0;for(let i=0;i<max;i++){const v=E.va;if(!v||para?.(v)){if(baja)t(false);return i}const q=v.paso
     if(q?.pide==='manten'&&v.s.t>.4){if(!baja)t(baja=true)}else if(baja)t(baja=false);if(q?.pide==='toca'&&(r-=1/30)<0){r=.5;t(true);t(false)}test.sim(1,1/30)}if(baja)t(false);return -1}
   window.queda=()=>[!!K.activo,!!K.motion.encargo,V.tope]})
  if(k===0){// Las chapas, andando, corriendo, en bici y sin animaciones: cada una acaba en la mochila y no deja nada detrás.
   const L=await ev(()=>V.recuerdos.chapas.L.map(o=>o.h.id));assert.equal(L.length,28)
   for(const [i,id] of L.entries()){
    const r=await ev(({i,id})=>{const o=V.recuerdos.chapas.L.find(o=>o.h.id===id),como=i%4;K.prefs.quieto=como===3;const [x,z,g]=sitio(o.x,o.z,como===1?3.4:2.2);test.resetPose(x,z,g,0);if(como===2){K.partida.bici=true;K.montarse(true)}anda(4);const antes=K.chapas(),teclas=como===1?{KeyW:true,ShiftLeft:true}:{KeyW:true};for(let j=0;j<240&&!K.tiene(id);j++){const q=Math.atan2(o.x-K.p.x,o.z-K.p.z);K.rumbo=q;test.resetPose(K.p.x+Math.sin(q)*.06,K.p.z+Math.cos(q)*.06,q,0);anda(1)}test.setKeys({})
     const n=hasta(200,()=>K.tiene(id)&&!V.recuerdos.chapas.va);if(como===2)K.montarse(false);K.prefs.quieto=false;anda(4);return {n,mas:K.chapas()-antes,q:queda()}},{i,id})
    assert(r.n>=0&&r.mas===1,id+' no se coge: '+JSON.stringify(r));assert.deepEqual(r.q,[false,false,null],id+' queda colgando')}
   await ev(()=>test.step(1,1/30));await foto('chapas');console.log('Las 28 chapas se cogen, a pie, corriendo, en bici y sin animaciones')}
  if(k===1){// Los tesoros y el cuento: dejarlos a medias no los pierde, y enteros son suyos.
   for(const que of await ev(()=>[...V.recuerdos.tesoros.L.map(o=>o.f.simbolo),...V.recuerdos.cuento.L.map(o=>o.f.sello)])){
    const r=await ev(que=>{const R=V.recuerdos,cuento=typeof que==='number',A=cuento?R.cuento:R.tesoros,o=A.de(que),suyo=()=>cuento?K.sellado(que):K.tiene(o.h.id);const [x,z,g]=sitio(o.x,o.z,1.4);test.resetPose(x,z,g,0);anda(20);const hay=o.hay
     A.empieza(o);const va=!!R.escenas.va;escena(600,v=>v.n>=2&&!v.s.mio||v.s.mio);const era=R.escenas.va?.s.mio;tecla('Escape');anda(30);const m={hay:o.hay,suyo:suyo(),era:!!era,q:queda()};if(m.suyo)return {hay,va,m,fin:0,suyo:true,q:queda()}
     A.empieza(o);const fin=escena(2400);anda(60);while(K.panel)K.cerrar();return {hay,va,m,fin,suyo:suyo(),q:queda(),n:K.activo?.type}},que)
    assert(r.hay&&r.va,que+': no está o no empieza '+JSON.stringify(r));assert(r.m.suyo===r.m.era&&(r.m.suyo||r.m.hay),que+': a medias se pierde '+JSON.stringify(r.m));assert.deepEqual(r.m.q,[false,false,null],que+': a medias queda colgando');assert(r.fin>=0&&r.suyo,que+': no acaba '+JSON.stringify(r));assert.deepEqual(r.q,[false,false,null],que+': queda colgando');console.log(que,'· a medias, entero y suyo')}
   await ev(()=>test.step(1,1/30));await foto('tesoros')}
  if(k===2){// El mural: clavar, dejarlo a medias, el chorro, el grifo, el cuaderno y la urraca.
   const pon=(x,o)=>ev(([x,o])=>{const A=V.recuerdos.mural.A,X=A.x+x*Math.cos(A.g)+o*Math.sin(A.g),Z=A.z-x*Math.sin(A.g)+o*Math.cos(A.g);test.resetPose(X,Z,A.g+Math.PI,0);anda(60)},[x,o])
   const ids=await ev(()=>V.recuerdos.chapas.L.map(o=>o.h.id));await ev(ids=>{for(const id of ids.slice(0,3))K.recoger(K.hallazgos.find(h=>h.id===id),{callada:true})},ids);await pon(0,1.5)
   assert.equal(await ev(()=>test.proxima()?.label),'Clavar 3 chapas');await ev(()=>{test.proxima().usa();escena(500,()=>V.V.mural===1);tecla('Escape');anda(30)});let r=await ev(()=>[V.V.mural,V.recuerdos.mural.puestas().length,...queda()]);assert.deepEqual(r,[1,1,false,false,null],'dejar de clavar: '+r)
   await pon(0,1.5);r=await ev(()=>{V.recuerdos.mural.clava();const n=escena(1200);return [n>=0,V.V.mural,V.recuerdos.mural.faltan(),...queda()]});assert.deepEqual(r,[true,3,0,false,false,null],'clavar: '+r)
   await ev(ids=>{for(const id of ids.slice(3))K.recoger(K.hallazgos.find(h=>h.id===id),{callada:true});V.V.mural=27},ids);await pon(0,1.5);r=await ev(()=>{V.recuerdos.mural.clava();const n=escena(3600);const s=V.V.sobres;anda(120);return [n>=0,V.V.mural,V.recuerdos.mural.chorro.abierto,V.recuerdos.mural.crios.length,V.lista.some(r=>r.ocupa),...queda()]});assert.deepEqual(r,[true,29,true,0,false,false,false,null],'la última: '+r);await ev(()=>test.step(1,1/30));await foto('mural')
   await pon(1.5,.9);r=await ev(()=>{const L=[];for(let i=0;i<2;i++){L.push(test.proxima()?.label);test.proxima().usa();anda(40)}return [...L,V.recuerdos.mural.chorro.abierto,...queda()]});assert.deepEqual(r,['Cerrar el grifo','Abrir el grifo',true,false,false,null],'el grifo: '+r)
   r=await ev(()=>{const a=!!V.recuerdos.mural.percha;test.proxima().usa();anda(40);return [a,!!V.recuerdos.mural.percha]});assert.deepEqual(r,[false,true],'la percha: '+r)
   await pon(1,17);assert(await ev(()=>hasta(1200,()=>V.fauna.vivos.some(b=>b.tipo==='urraca'&&b.est==='mira'&&Math.abs(b.p.y+b.y-V.recuerdos.mural.percha.y)<.03)))>=0,'la urraca no se posa')
   await ev(()=>{K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar();anda(20);test.album(2);document.querySelector('[data-obj=mural]').click()});await p.waitForSelector('#ficha .tablaN5.ya',{timeout:20000});assert.equal(await ev(()=>V.V.mural),29);await foto('mural-cuaderno')
   await p.click('#seguirPista');r=await ev(()=>{const q=K.foco;test.resetPose(q.x,q.z+1,0,0);anda(30);return [q.nombre,!!K.foco]});assert.deepEqual(r,['La ballena de N5',false],'guiar: '+r);console.log('El mural: a medias, entero, el grifo, la urraca y el cuaderno')}
 }

 if(parte==='cuaderno'){
  // Todas las hojas, vacías y llenas, y los cromos.
  for(const lleno of [false,true]){
   await ev(lleno=>{limpio();if(lleno){for(const r of V.lista)V.V.planes[r.plan.id]={estado:2,n:r.plan.meta,oro:true,marca:4,datos:{}};for(const {f} of V.hallazgos.lista){V.V.hallado[f.id]=Object.fromEntries(f.piezas.map(k=>[k,3]));V.V.planes[f.id]={estado:2,n:f.piezas.length,datos:{}}}for(let i=1;i<=48;i++)V.V.cromos[i]=2;K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar();anda(20)}},lleno)
   const cuales=await ev(()=>[null,...V.lista.map(r=>r.plan.id),...V.hallazgos.lista.flatMap(r=>[r.f.id,...r.f.piezas.map(q=>r.f.id+'/'+q)])])
   for(const q of cuales){const t=await ev(q=>{if(!K.panel)K.abrirPagina(5,q??undefined);else K.cargarPagina(5,q??undefined);return document.querySelector('#ficha')?.innerText.trim().length||0},q);assert(t>2,'hoja '+q+' vacía')}
   await wait(400);await foto('cuaderno-'+(lleno?'lleno':'vacio'));await ev(()=>{K.cargarPagina(6)});await foto('cromos-'+(lleno?'lleno':'vacio'));await ev(()=>{K.cerrar();anda(10)});console.log(cuales.length,'hojas del cuaderno',lleno?'llenas':'por hacer')
  }
  // El estreno, si se pide, y que un menú abierto a medias lo recoja.
  await ev(()=>{limpio();V.V.visto=false;V.estreno.saca();anda(8)});await wait(1500);await foto('estreno');assert(await ev(()=>{anda(110);return V.V.visto&&!V.estreno.abierto}),'el cuaderno no se guarda');await wait(1200);assert.equal(await p.locator('#estreno').count(),0)
  await ev(()=>{limpio();V.V.visto=false;V.estreno.saca();anda(20);K.abrirPagina(5)});await wait(200);assert.equal(await ev(()=>getComputedStyle(document.getElementById('estreno')).visibility),'hidden','el estreno tapa el menú')
  await ev(()=>{K.cerrar();anda(110)});await wait(1200);assert(await ev(()=>V.V.visto&&!document.getElementById('estreno')),'el estreno no acaba al cerrar el menú')
  console.log('Estreno del cuaderno, entero y a medias')
 }
},{...(movil?{width:390,height:844,touch:true}:{width:1100,height:680}),semilla:17,busca:parte==='ejemplo'?'still&ejemplo':'still'}).catch(e=>{console.error(e.message?.slice(0,1500)||e);process.exit(1)})
}
