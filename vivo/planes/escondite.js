// El escondite de Cesc: se cuenta contra el pino, se busca a la pandilla por la plaza
// y a la última persona hay que ganarle la carrera hasta el pino.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {monigote,busto} from '../monigotes.js'
import {TRASTOS as O} from '../dibujos.js'
import {COLOR as C,cielo,suelo,pino,sol} from '../fondos.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const PINO={x:230.5,z:397.0},CUENTA={x:230.10,z:396.45,g:.63},PANDA=[0,4,22,21,13]
// Dónde cabe alguien: sitio, cuánto se agacha y hacia qué lado se asoma.
const RINCONES=[
 {x:213.4,z:393.0,a:.55,l:1},{x:223.1,z:371.0,a:1.0,l:-1},{x:212.0,z:402.1,a:.35,l:1},{x:228.15,z:376.55,a:0,l:1},{x:229.5,z:411.2,a:.75,l:-1},
 {x:240.0,z:384.6,a:.10,l:-1},{x:216.2,z:403.5,a:.8,l:-1},{x:213.4,z:386.7,a:.45,l:1},{x:244.9,z:394.4,a:.5,l:1}]
const PILLADO={0:['susto','¡Jo! ¿Se me veía la gorra?'],4:['botes','¡No vale, me estaba riendo!'],22:['susto','¡Casi, casi no me ves!'],21:['bigote','Yo… miraba la palmera.'],13:['susto','¡Halaaa!']}
const ESPERA={0:'jarras',4:'botes',22:'palmas',21:'abanica',13:'coja'}
let j=null
function crearCuenta(M,r){
 const {K}=M,esc=j.escena||=crearEscena(K,{clase:'jEscondite',salir:()=>K.soltar()}),s={n:0,t:0,mira:0,veces:0,fase:'va'},cara={ceja:0,contenta:0,cierra:0,aprieta:0}
 const espia=()=>{if(s.fase!=='cuenta'||s.mira>0)return;s.mira=1;if(!s.veces++){const i=j.gente.find(o=>o.i!==21).i;M.luego(.35,()=>{M.gesto(i,'senala',1.2);M.dice(i,'¡Eh, no vale mirar!',{dur:1.4})})}}
 return {s,escena:esc,cine:true,despeja:1.6,
  abrir(){esc.abrir({pulsa:espia,tecla:t=>{if(t==='Space'||t==='KeyE'||t==='Enter')espia()}});M.desdeAqui();s.x0=K.p.x;s.z0=K.p.z},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt;s.mira=max(0,s.mira-dt*.9)
   if(s.fase==='va'){const u=suave(t/.55);p.x=mez(s.x0,CUENTA.x,u);p.z=mez(s.z0,CUENTA.z,u);if(t<.55)K.anda(1.8,dt);K.rumbo+=M.vuelta(CUENTA.g-K.rumbo)*(1-exp(-11*dt));if(t>.75){s.fase='cuenta';s.t=0;esparce(M,r)}}
   else if(s.fase==='cuenta'){K.rumbo=CUENTA.g;const quiere=min(10,1+(t/.56|0));if(quiere>s.n&&t<5.7){s.n=quiere;M.dice('yo',String(quiere===9?'nueve…':quiere===10?'¡y diez!':['¡Uno!','dos','tres','cuatro','cinco','seis','siete','ocho'][quiere-1]),{dur:.55,clase:'cuenta'});M.sonar('xilo',{tono:2**(([0,2,4,5,7,9,11,12,14,16][quiere-1])/12),fuerza:.55})}
    if(t>5.9){s.fase='voy';s.t=0;M.dice('yo','¡Voy!',{dur:.9});M.gesto('yo','grita',1.2)}}
   else{K.rumbo+=M.vuelta(CUENTA.g+PI-K.rumbo)*(1-exp(-10*dt));if(t>1.25){j.t0=K.t;j.busca=true;K.soltar();return 'idle'}}
   const w=s.fase==='cuenta'?suave(t/.25):s.fase==='voy'?1-suave(t/.18):0,q=M.hacia(s.q||0,s.mira>.12?1:0,12,dt),b=sin(K.t*2*PI/.56*.5);s.q=q
   cara.cierra=.98*w*(1-q);cara.contenta=.5*w+.5*q;cara.ceja=.8*q;cara.aprieta=.2*w
   M.cuerpo(w>.01?{agacha:.05*w+.03*w*abs(b),inclina:.17*w,nuca:.16*w-.10*q,vuelve:.62*q,ladea:.03*b*w,cara,
    mano:k=>({k:w,x:k<0?mez(-.075,-.21,q):.075,y:k<0?mez(1.035,.92,q):1.045,z:.300,rx:-2.5,rz:k*-1.05,forma:'abierta',fuera:1,alza:-.35,frente:.2})}:null)
   return 'idle'},
  // Quien cuenta, de lado contra el tronco, y la plaza entera detrás para ver cómo se esconden
  encuadrar(q,dt){const alto=K.camera.aspect<1,y=M.suelo(PINO.x,PINO.z);if(s.fase==='voy')M.camara([K.p.x-1.7,y+1.35,K.p.z-2.2],[K.p.x,y+1.0,K.p.z],{fov:46,dt,k:7});else M.camara(alto?[231.7,y+1.55,399.1]:[232.55,y+1.38,397.35],alto?[229.4,y+1.02,395.0]:[228.6,y+.93,394.9],{fov:alto?64:56,dt,k:5})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();if(!j.busca&&r.activa){for(const o of j.gente)M.pose(o.i,null);reune(M)}}
 }
}
// Cada cual sale corriendo a su rincón.
function esparce(M,r){
 const L=[...RINCONES.keys()];if(r.otra||j.vueltas>0)for(let i=L.length-1;i>0;i--){const k=random()*(i+1)|0;[L[i],L[k]]=[L[k],L[i]]}
 j.gente.forEach((o,n)=>{o.s=RINCONES[L[n]];o.visto=false;o.sitio=false;o.risa=5+4*random();o.asoma=0;o.agacha=0
  M.luego(.12*n,()=>{if(!r.activa)return;M.ir(o.i,o.s.x,o.s.z,{v:4.1+.5*random(),mira:null,al:b=>{o.sitio=true;Object.assign(b.orden,{rumbo:atan2(PINO.x-o.s.x,PINO.z-o.s.z),fijo:true,mira:null,espera:true})}})})})
 // Quien no haya llegado cuando acabe la cuenta aparece ya en su rincón
 M.luego(6.6,()=>{for(const o of j.gente)if(!o.sitio&&r.activa){o.sitio=true;M.plantar(o.i,o.s.x,o.s.z,{rumbo:atan2(PINO.x-o.s.x,PINO.z-o.s.z),fijo:true,mira:null,espera:true})}})
}
// La pandilla alrededor del pino, antes de empezar y al acabar.
const corro=n=>{const a=CUENTA.g+PI+[-1.15,-.62,.62,1.15,1.62][n];return [PINO.x+sin(a)*2.5,PINO.z+cos(a)*2.5]}
function reune(M){j.gente.forEach((o,n)=>{const [x,z]=corro(n);o.visto=o.sitio=false;M.ir(o.i,x,z,{v:3.6,al:b=>Object.assign(b.orden,{espera:true})})})}
function pillar(M,r,o){
 const {K}=M,{e}=r,b=M.vecino(o.i);o.visto=true;M.pose(o.i,null);const quedan=j.gente.filter(q=>!q.visto),ult=!quedan.length
 e.datos.v={...e.datos.v,[o.i]:1};M.sonar('xilo',{tono:2**([0,4,7,12,16][min(4,e.n)]/12)});M.sonar('xilo',{tono:2**([4,7,12,16,19][min(4,e.n)]/12),delay:.09})
 const [g,t]=PILLADO[o.i];M.mirar(b.p.x,b.p.z);M.gesto('yo','senala',1.2);Object.assign(b.orden,{mira:undefined,fijo:false,rumbo:undefined});M.gesto(o.i,g,1.3)
 const m=crearHallazgo(M,b,ult?.95:1.35,()=>{
  if(ult){carrera(M,r,o);return}
  const n=PANDA.indexOf(o.i),[x,z]=corro(n);M.ir(o.i,x,z,{v:2.9,al:b=>Object.assign(b.orden,{espera:true,accion:'idle'})});r.suma()})
 M.dice('yo',`¡${K.nombres[o.i]}!`,{dur:.8});M.dice(o.i,ult?'¡Por mí y por todos!':t,{tarda:.42,dur:1.6});K.motor(m,'');M.desdeAqui()
}
function crearHallazgo(M,b,dur,al){
 const {K}=M,s={t:0};return {s,cine:true,despeja:.5,tecla(){},avanzar(dt){s.t+=dt;M.mirar(b.p.x,b.p.z,1-exp(-12*dt));if(s.t>dur){K.soltar();al()}return 'idle'},
  encuadrar(q,dt){const l=atan2(b.p.x-K.p.x,b.p.z-K.p.z);s.g??=M.despejado(b.p.x,b.p.z,l+.55,2.7);const y=b.p.y+b.eyes*.86,D=K.camera.aspect<1?3.0:2.5;M.camara([b.p.x-sin(s.g)*D,y+.28,b.p.z-cos(s.g)*D],[b.p.x,y-.05,b.p.z],{fov:42,dt,k:9})},
  cerrar(){K.lente()}}
}
// La carrera hasta el pino.
function carrera(M,r,o){
 const {K}=M,b=M.vecino(o.i),v=o.i===21?2.5:3.45;j.carrera={o,t:0};M.ir(o.i,PINO.x+.75,PINO.z+.35,{v,mira:null,al:()=>{if(j.carrera)llega(M,r,false)}});M.sonar('jadeo',{x:b.p.x,z:b.p.z})}
function llega(M,r,gano){
 const {K}=M,{e}=r,o=j.carrera.o;j.carrera=null;j.busca=false;M.sonar('tronco');M.golpe(.03)
 // El golpe sacude el pino: caen agujas y un par de piñas
 M.motas({x:PINO.x,y:M.suelo(PINO.x,PINO.z)+3.0,z:PINO.z},{n:26,color:['#8a9a3f','#b98d4b','#6d7f33'],vel:.8,sube:.2,cae:2.2,roza:1.2,dur:2.2,tam:.048,crece:1,ancho:1.5,alfa:1,forma:'aguja'})
 for(let i=0;i<2;i++){const q=j.pinas[i],a=2.4+i*1.7+random();q.visible=true;q.position.set(PINO.x+sin(a)*.8,M.suelo(PINO.x,PINO.z)+3.4,PINO.z+cos(a)*.8);const y=M.suelo(PINO.x+sin(a)*1.1,PINO.z+cos(a)*1.1)+.05;M.luego(.12*i,()=>M.anima(.62,u=>{q.position.y=mez(y+3.35,y,u*u);q.rotation.x=u*5},()=>{M.sonar('pinaSuelo',{x:q.position.x,z:q.position.z});M.anima(.5,u=>{q.position.x+=sin(a)*.006;q.position.y=y+.16*4*u*(1-u)*(1-u);q.rotation.x=5+u*3})}))}
 const seg=Math.round(K.t-j.t0),todos=j.gente.map(q=>q.i)
 if(gano){K.frenar();M.mirar(PINO.x,PINO.z);M.gesto('yo','grita',1.4);M.dice('yo','¡Por mí y por todos mis compañeros!',{dur:1.7});const w=M.vecino(o.i);w.orden.ruta=null;Object.assign(w.orden,{espera:true,mira:undefined});M.gesto(o.i,'resopla',2)}
 else{M.gesto(o.i,'viva',2);M.dice(o.i,'¡Salvada la pandilla!',{dur:1.7});M.gesto('yo','risa',1.6)}
 for(const i of todos)if(i!==o.i)M.luego(.2+.3*random(),()=>M.gesto(i,gano?'viva':'risa',2))
 r.suma();M.luego(1.9,()=>r.fin({oro:gano&&seg<=100,marca:seg}))
}
export default {
 id:'escondite',titulo:'¡Voy!',de:13,donde:'La plaza',picto:'escondite',semilla:53,meta:5,manual:true,sesion:true,menos:true,repite:true,
 puesto:{x:226.6,z:394.6,rumbo:-2.4},llama:'¡Faltas tú!',
 si:M=>PANDA.every(i=>i===13||M.disponible(i)||j?.gente),
 pide:[{t:'¿Jugamos al escondite?',g:'botes'},{t:'Tú paras. ¡Cuenta hasta diez!',g:'cuentaOjos',dur:1.6}],otra:[{t:'¿Otra? ¡Ahora sí que no me encuentras!',g:'botes'}],
 recuerda:'¡Cuenta en el pino!',gesto:'viva',alegria:'viva',escribe:m=>m+' s',dato:e=>e.oro?'Por mí y por todos':'',
 icono:d=>{d.forma('M27 58Q29 40 26 26L38 26Q36 40 38 58Z','#a86b3c').ovalo(32,18,21,13,'#6fae4a');d.ovalo(45,44,9,9.5,'#ffd9a0');d.linea('M38 41Q45 32 52 41',{g:2.6}).punto(41.6,46,1.5).punto(48.6,46,1.5).linea('M42 49.5Q45 52.5 48 49.5')},
 paso:(d,i,e)=>busto(PANDA[i],e?.datos?.v?.[PANDA[i]]?'risa':'sonrisa')(d),hecho:(e,i)=>!!e.datos?.v?.[PANDA[i]]||e.estado===2&&!e.datos?.v,
 dibujo:d=>{cielo(d,C.cielo,.42);sol(d,276,36);suelo(d,'#f3e2bd',.62);pino(d,86,206,1.45)
  monigote(d,'yo',{x:126,y:214,h:112,cara:'dormida',mi:[-20,-68],md:[8,-70]});monigote(d,13,{x:262,y:206,h:84,cara:'risa',mi:[-8,-60],md:[28,-24]});d.forma('M232 160Q238 150 252 152Q270 146 284 154Q298 152 300 166L300 210L230 210Z','#5fa84f')
  monigote(d,4,{x:196,y:150,h:56,cara:'risa'});d.forma('M176 132L216 132L214 156L178 156Z','#d98a4a');O.corazon?.(d,160,84,.3)},
 musica:{aire:'swing',ritmo:138,acordes:'C Am Dm G7',timbre:'ukelele',melodia:'G4 .5, C5 .5, E5 .5, C5 .5, A4 .5, C5 .5, E5 1, D5 .5, F5 .5, A5 .5, F5 .5, G5 1, B4 .5, C5 1.5'},
 preparar(M){const pina=()=>{const m=M.prop('Piña del escondite',({sumar})=>{for(let i=0;i<6;i++){const y=-.045+i*.019,r=.030*sin(PI*(i+1)/7.2)+.008;for(let k=0;k<8;k++){const a=k/8*2*PI+i*.4;sumar(new T.IcosahedronGeometry(1,0).scale(.012,.006,.014),i%2?'#8a5a34':'#a06c40',sin(a)*r,y,cos(a)*r)}}});m.visible=false;M.K.scene.add(m);return m};j={pinas:[pina(),pina()],vueltas:0,gente:null}},
 empezar(M,e,r){
  M.tomar(r,PANDA);j.busca=false;j.carrera=null;j.gente=PANDA.map(i=>({i,visto:false}));e.datos={}
  // Llegan corriendo de donde no se les ve
  j.gente.forEach((o,n)=>{const [x,z]=corro(n),b=M.vecino(o.i);if(M.dist(b.p)>16){const g=M.K.guinada+PI+(n-2)*.35;let a=null;for(const d of [11,9,7,14]){const q={x:M.K.p.x+sin(g)*d,z:M.K.p.z+cos(g)*d};if(!M.choca({...q},M.suelo(q.x,q.z)+.1,.4)){a=q;break}}a??={x:221+n*1.5,z:388};M.plantar(o.i,a.x,a.z,{rumbo:g+PI})}M.ir(o.i,x,z,{v:3.9,al:b=>Object.assign(b.orden,{espera:true})})})
  r.entrada=M.sitio({x:CUENTA.x,z:CUENTA.z,r:2.2,prio:-3,texto:'Contar hasta diez',icono:'escondite',permite:()=>r.activa&&!j.busca&&!j.carrera,usa:()=>{const m=crearCuenta(M,r);M.K.motor(m,'');m.abrir()}})
  r.grito=M.sitio({x:0,z:-999,r:10,prio:-4,texto:'¡Te veo!',icono:'escondite',permite:()=>j.busca&&!!j.ojo,usa:()=>{const o=j.ojo;j.ojo=null;if(o)pillar(M,r,o)}})
 },
 tick(dt,M,e,r){
  const {K}=M;if(!j.gente)return
  if(j.carrera){j.carrera.t+=dt;if(M.dist(PINO)<1.35)llega(M,r,true);return}
  if(!j.busca)return
  let mejor=null,md=99
  for(const o of j.gente){if(o.visto||!o.sitio)continue
   const b=M.vecino(o.i),d=M.dist(b.p),g=atan2(b.p.x-K.p.x,b.p.z-K.p.z),delante=cos(g-K.guinada);o.t=(o.t||0)+dt
   // Se asoman cuando nadie mira y se encogen cuando alguien se acerca
   const quiere=d>11||delante<.2?.5+.5*sin(o.t*.9+o.i):0;o.asoma=M.hacia(o.asoma,quiere,quiere?2.4:9,dt);o.agacha=M.hacia(o.agacha,min(1,o.s.a+(d<7?.25:0)),5,dt)
   const ri=o.rie>0?(o.rie-=dt,abs(sin(o.rie*17))):0,A=o.asoma*o.s.l;(o.p||={cara:{}}).agacha=o.agacha*(1-.25*o.asoma)+.05*ri;Object.assign(o.p,{lado:.10*A,ladea:.24*A,inclina:.10*o.agacha,nuca:-.12*o.agacha,vuelve:-.16*A,mano:o.agacha>.3?s=>({k:.9,x:s*.105,y:.60-.20*o.agacha,z:.24,rx:-1.9,forma:'abierta',fuera:.7}):null});o.p.cara={contenta:.7+.5*ri,ceja:.5*o.asoma,aprieta:.5*(1-ri),risa:.7*ri};b.pose.encargo=o.p
   if((o.risa-=dt)<0&&d<19){o.risa=(d<9?4:7)+4*random();o.rie=.7;M.sonar('risita',{x:b.p.x,z:b.p.z,y:b.p.y+.9,fuerza:1.6,tono:{0:1.15,4:1.3,22:1.22,21:.62,13:1.0}[o.i]});if(K.t-j.t0>50)M.dice(o.i,'ji, ji',{dur:1})}
   if(d<9&&d<md&&delante>.72&&M.seVe(b.p.x,b.p.z,mez(.92,.62,o.agacha)*(b.eyes/1.05))){md=d;mejor=o}}
  j.ojo=mejor;if(mejor){const b=M.vecino(mejor.i);r.grito.x=b.p.x;r.grito.z=b.p.z}else r.grito.x=0,r.grito.z=-999
 },
 objetivo:(M)=>M.K.activo?null:j.carrera?{x:PINO.x,z:PINO.z,nombre:'¡Al pino!'}:!j.busca&&M.dist(CUENTA)>2.4?{x:CUENTA.x,z:CUENTA.z,nombre:'El pino'}:null,
 acabar(M,e,r,bien){r.entrada?.quitar();r.grito?.quitar();r.entrada=r.grito=null;j.busca=false;j.carrera=null;j.vueltas++;for(const i of PANDA)M.pose(i,null);if(!bien||r.otra)M.devolver(r,PANDA)},
 despues(M,e,r){M.devolver(r,PANDA)},
 limpiar(M){if(j){j.gente=null;j.busca=false;j.carrera=null}}
}
