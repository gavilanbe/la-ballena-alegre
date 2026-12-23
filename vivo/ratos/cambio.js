// Tengui, falti: alguien pasa sus repes uno a uno. Los que ya tienes se cantan solos; cuando salga
// uno que te falta hay que gritar «¡Falti!» antes de que lo pase. Cuesta dos de tus repes.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {cartaCromo,dorso,CROMOS,nombreCromo} from '../cromos.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,mez=(a,b,f)=>a+(b-a)*f,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const CW=.129,CH=.172,PEQUES=[0,4,7,9,13,22],v1=new T.Vector3()
let reverso=null
const mira=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Una cartulina que se dobla: dos caras sobre la misma malla.
function crearCarta(){
 const g=new T.PlaneGeometry(CW,CH,10,1),P=g.attributes.position,x0=Array.from(P.array),pinta=luz=>new T.MeshStandardMaterial({roughness:.5,alphaTest:.5,emissive:0xffffff,emissiveIntensity:luz}),a=pinta(.30),b=pinta(.18);b.side=T.BackSide;b.map=b.emissiveMap=reverso||=mira(dorso());a.map=a.emissiveMap=reverso
 const G=new T.Group(),m=new T.Mesh(g,a);m.castShadow=true;G.add(m,new T.Mesh(g,b));G.name='Cromo';let k0=0
 return {o:G,n:0,pon(n,t){this.n=n;a.map=a.emissiveMap=t},
  // k: curva a lo ancho; lado: desde qué borde
  dobla(k,lado=1){if(abs(k-k0)<.002)return;k0=k;for(let i=0;i<P.count;i++){const x=x0[i*3],u=(x*lado/CW+.5);P.setZ(i,k*u*u*.5);P.setX(i,x-lado*abs(k)*u*u*.10)}P.needsUpdate=true;g.computeVertexNormals()},
  quita(){G.parent?.remove(G);g.dispose();a.dispose();b.dispose()}}}
// Lo que va saliendo del montón: alguno que falta, entre muchos que ya tienes.
function baraja(M){const falta=M.cromos.faltan().map(c=>c.n),si=CROMOS.map(c=>c.n).filter(n=>!falta.includes(n)),saca=L=>L.splice(random()*L.length|0,1)[0],f=[],t=[];while(f.length<3&&falta.length)f.push(saca(falta));while(t.length<8&&si.length)t.push(saca(si));const L=[];L.push(...t.splice(0,2+(random()*2|0)));for(const n of f)L.push(n,...t.splice(0,1+(random()*3|0)));return [...L,...t]}
export default {
 id:'cambio',nombre:'Tengui, falti',pista:'Con dos cromos repes en el bolsillo',peso:2,cada:170,lejos:26,
 icono(d){d.forma('M27 11L55 17L48 52L20 46Z','#cfe8ff').linea('M31 17L50 21L45 45L26 41Z',{g:2.2});d.forma('M9 21L37 13L47 47L19 56Z','#fffdf4').forma('M14 25L35 19L42 43L22 49Z','#ffd35a').ovalo(28,34,6.5,6.5,'#ef5a48')},
 donde:M=>{const L=PEQUES.filter(i=>M.libre(i)).map(i=>M.K.gente[i]).sort((a,b)=>M.dist(a.p)-M.dist(b.p));return M.cromos.cambiable()&&L[0]&&{x:L[0].p.x,z:L[0].p.z}},
 busca(M,{gente}){
  const {K}=M;if(!M.cromos.cambiable()||K.bajoTecho(K.p.x,K.p.z))return null
  for(const [b] of gente({de:4,a:19,vale:b=>PEQUES.includes(b.i)}))if(!K.bajoTecho(b.p.x,b.p.z)&&M.enPantalla(b.p.x,b.p.z)&&M.seVe(b.p.x,b.p.z,.7,.1))return {gente:[b.i],donde:{x:b.p.x,z:b.p.z}}
  return null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]];s.e=b.eyes/1.105;s.fase='llama';s.tf=0;s.grito=.3;s.lista=baraja(M);s.i=0;s.tex=new Map();s.interes=b.p;s.tratos=0;s.vueltas=0
  s.C=[crearCarta(),crearCarta(),crearCarta()];s.pila=M.prop('Montón de cromos',({sumar})=>{for(let i=0;i<7;i++)sumar(new T.BoxGeometry(CW*.985,CH*.985,.0034).rotateZ((random()-.5)*.06),i%2?'#f4efe0':'#dcd3bd',(random()-.5)*.004,(random()-.5)*.004,-.004-i*.0038)});s.G=new T.Group();s.G.add(s.pila);K.scene.add(s.G);s.pasa=0
  M.mandar(b.i,{ruta:null,mira:undefined,espera:true,manosLibres:true})
  s.sitio=M.sitio({x:0,z:-999,r:2.3,prio:-3,altura:1.55,texto:'Cambiar cromos',icono:'cromos',permite:()=>s.fase==='llama'&&M.cromos.cambiable(),usa:()=>juega(M,s)})},
 tick(dt,M,s){
  const b=s.b;s.tf+=dt;s.sitio.x=b.p.x;s.sitio.z=b.p.z;prepara(s)
  if(s.fase==='llama'){hojea(M,s,dt,s.t%1.5<.3?s.t%1.5/.3:0);if((s.grito-=dt)<0){s.grito=M.entre(6,9);M.dice(b,M.elige(['¡Cambio cromooos!','¿Quién tiene repes?','¡Tengui, falti! ¡Tengui, falti!']),{dur:2})}return s.t<75}
  if(s.fase==='fin')return s.tf<3.2},
 acaba(M,s){if(s.motor)M.K.soltar();s.sitio.quitar();for(const c of s.C)c.quita();for(const o of s.da||[])o.quita();M.quitar(s.G);for(const t of s.tex.values())t.dispose();M.calla(s.b)}
}
// Un dibujo por fotograma, para que no se note.
function prepara(s){if(s.tex.size>=s.lista.length)return;const n=s.lista.find(n=>!s.tex.has(n));if(n)s.tex.set(n,mira(cartaCromo(n,3)));if(!s.puesta){s.puesta=true;enseña(s)}}
const da=(s,n)=>{let t=s.tex.get(n);if(!t)s.tex.set(n,t=mira(cartaCromo(n,3)));return t},vuelta=(s,i)=>s.lista[((i%s.lista.length)+s.lista.length)%s.lista.length]
function enseña(s){const [a,b]=s.C;a.pon(vuelta(s,s.i),da(s,vuelta(s,s.i)));if(s.lista.length>1)b.pon(vuelta(s,s.i+1),da(s,vuelta(s,s.i+1)));for(const c of s.C)c.o.parent||s.G.add(c.o)}
// El montón en la mano izquierda; con la derecha pasa el de encima al final. u: 0 a 1 mientras pasa.
function hojea(M,s,dt,u,o={}){
 const b=s.b,e=s.e,g=b.yaw,S=mez(1,1.32,o.cerca||0),alto=mez(.765,.805,o.cerca||0)*e,lejos=mez(.375,.46,o.cerca||0)*e,G=s.G;G.visible=true;G.scale.setScalar(S);G.position.set(b.p.x+sin(g)*lejos,b.p.y+alto,b.p.z+cos(g)*lejos);G.rotation.set(-.30,g+(o.gira||0),0,'YXZ')
 const [a,n,x]=s.C,k=sv(u/.52),w=sv((u-.46)/.54);x.o.visible=false;n.o.visible=s.lista.length>1;n.o.position.set(0,0,.0012);n.o.rotation.set(0,0,-.012);n.dobla(0)
 a.o.position.set(-.118*k*(1-w)-.012*w,.010*sin(PI*k)-.006*w,mez(mez(.0036,.030,sin(PI*min(1,k))),-.034,w));a.o.rotation.set(0,-.35*k*(1-w),.20*k*(1-w));a.dobla(.075*sin(PI*min(1,u*1.5))*(1-w),-1)
 // La postura
 const m=k*(1-w);M.pose(b.i,{inclina:.05,nuca:mez(.13,.03,o.cerca||0)-(o.mira||0)*.12,cara:{contenta:.7,ceja:.15+.35*(o.mira||0),...(o.cara||{})},mano:q=>q>0?{k:1,x:.028*e,y:alto-.078*S*e,z:lejos-.028*e,rx:-1.0,rz:.5,forma:'cuenco',fuera:.75}:{k:1,x:(-.090-.086*m)*S*e,y:alto+(.012+.02*m)*e,z:lejos+(.020+.015*m)*e,rx:-.75,ry:.5,rz:-.7,forma:'pinza',fuera:.8}})}
// ── El cambio ──
function juega(M,s){
 const {K}=M,b=s.b,e=s.e;let esc,fuera=false,fase='llega',t=0,tt=0,u=0,dicho=false,racha=0,regalo=null,plano=1,riñe=0
 const salir=()=>{if(regalo){regalo.deja();return}if(!fuera){fuera=true;K.soltar()}};esc=s.esc||=crearEscena(K,{clase:'tengui',salir:()=>s.salir()});s.salir=salir
 let boton=esc.el.querySelector('.canta');if(!boton){boton=document.createElement('button');boton.className='canta';boton.innerHTML='<kbd>E</kbd><b>¡Falti!</b>';esc.el.append(boton)}boton.onpointerdown=q=>{q.stopPropagation();s.canta()};boton.classList.remove('va')
 const yoEn=()=>K.camera.aspect<.85?[.27,.84]:[.25,.90],pasa=f=>{fase=f;t=0},actual=()=>vuelta(s,s.i),falta=()=>!M.V.cromos[actual()],g0=atan2(K.p.x-b.p.x,K.p.z-b.p.z),x0=K.p.x,z0=K.p.z,D=1.0,x1=b.p.x+sin(g0)*D,z1=b.p.z+cos(g0)*D
 s.fase='juega';s.interes=null
 s.canta=()=>{if(!['muestra','pasa'].includes(fase)||riñe>0)return;boton.classList.remove('toca');void boton.offsetWidth;boton.classList.add('toca')
  if(fase==='muestra'&&falta()&&t>.08){M.calla('yo');M.dice('yo','¡¡FALTI!!',{dur:1.2});M.sonar('palote');M.golpe(.035);boton.classList.remove('va');cambia();return}
  if(fase==='muestra'){riñe=1.15;M.sonar('pitido',{tono:.5,fuerza:.4});M.dice(b,M.elige(['¡Si ese lo tienes!','¡Ese lo tienes, listilla!'.replace('listilla','mira bien'),'¿Otra vez ese?']),{dur:1.1})}}
 function cambia(){// Dos míos por uno suyo
  s.par=M.cromos.paga(2);s.pide=actual();s.da=s.par.map(c=>{const o=crearCarta();o.pon(c.n,da(s,c.n));return o});pasa('trato')}
 function trato(dt){
  const c=s.C[0],toma=sv((t-.12)/.30),cruza=t>.80,abre=sv((t-.86)/.34);hojea(M,s,dt,0,{gira:0,mira:1})
  if(!s.suelta&&t>.10){s.suelta=true;M.mano(b.i,0).add(c.o);c.o.position.set(0,-.010,.125);c.o.rotation.set(0,PI/2,0);c.dobla(0);s.da.forEach((o,i)=>{M.mano('yo',0).add(o.o);o.o.position.set(.004*i,-.010+.006*i,.122-.012*i);o.o.rotation.set(-.16*i,-PI/2,0)});M.sonar('cromo')}
  if(cruza&&!s.cruzo){s.cruzo=true;M.sonar('cromo',{tono:1.2});M.sonar('palma',{tono:1.3});M.mano('yo',0).add(c.o);c.o.position.set(0,-.010,.125);c.o.rotation.set(0,-PI/2,0);s.da.forEach((o,i)=>{M.mano(b.i,0).add(o.o);o.o.rotation.set(-.16*i,PI/2,0)})}
  const lleva=(z,al)=>({k:1,x:mez(mez(-.15,-.045,toma),z?-.10:-.11,abre)*al,y:mez(mez(.74,.87,toma),z?1.02:.88,abre)*al,z:mez(mez(.26,.44,toma),z?.34:.30,abre)*al,rx:mez(-.35,z?-.75:-.5,abre),rz:0,forma:'pinza',fuera:.7})
  M.cuerpo({inclina:.10*toma*(1-abre),giro:.12*toma*(1-abre),nuca:.10*abre,cara:{contenta:1.1,ceja:.5,risa:.7*sv((t-.9)/.2)},mano:q=>q<0?lleva(true,1):null})
  M.pose(b.i,{inclina:.08*toma*(1-abre),giro:.12*toma*(1-abre),nuca:.14*abre,cara:{contenta:.9,ceja:.4},mano:q=>q<0?lleva(false,e):{k:1,x:.09*e,y:.70*e,z:.30*e,rx:-1,rz:.5,forma:'cuenco',fuera:.75}})
  s.G.position.set(b.p.x+sin(b.yaw)*.33*e+cos(b.yaw)*.07*e,b.p.y+.755*e,b.p.z+cos(b.yaw)*.33*e-sin(b.yaw)*.07*e)
  if(t>1.28){for(const o of s.da)o.quita();s.da=null;s.suelta=s.cruzo=false;c.o.visible=false;s.G.add(c.o);pasa('regalo');regalo=M.cromos.regala(s.pide,esc.el,()=>{regalo=null;tras()})}}
 function tras(){s.tratos++;s.lista=s.lista.filter(n=>n!==s.pide);s.i=s.lista.length?s.i%s.lista.length:0;s.C[0].o.visible=true;const queda=s.lista.some(n=>!M.V.cromos[n]);M.cuerpo(null)
  if(!queda||!M.cromos.cambiable()){s.adios=queda?'¡Te has quedado sin repes!':M.elige(['¡Hala, a completarlo!','¡Ya me los has quitado todos!']);if(!fuera){fuera=true;K.soltar()}return}
  enseña(s);M.dice(b,'¿Otro?',{dur:.9});pasa('vuelve')}
 const motor=s.motor={cine:true,tecla(q){if(['KeyE','Space','Enter'].includes(q.code)){q.preventDefault();if(q.repeat)return;if(regalo)regalo.toca();else s.canta();return}esc.tecla(q)},
  avanzar(dt){tt+=dt;t+=dt;const w=sv(tt/.45);if(tt<.6){K.p.x=mez(x0,x1,w);K.p.z=mez(z0,z1,w);K.p.y=M.suelo(K.p.x,K.p.z);K.anda(hypot(x1-x0,z1-z0)/.45,dt)}K.rumbo+=M.vuelta(g0+PI-K.rumbo)*(1-exp(-10*dt));b.orden.rumbo=g0;b.orden.fijo=true;const Q=K.camera.position;b.orden.mira=fase==='trato'?K.p:{x:Q.x,y:Q.y-.9,z:Q.z}
   regalo?.avanzar(dt);if(fase==='trato'){trato(dt);return 'idle'}if(fase==='regalo'){M.pose(b.i,{cara:{contenta:1,risa:.5},nuca:-.05,mano:q=>q>0?{k:1,x:.09*e,y:.70*e,z:.30*e,rx:-1,rz:.5,forma:'cuenco',fuera:.75}:null});return 'idle'}
   if(fase==='llega'){hojea(M,s,dt,0,{mira:1,cerca:w,gira:.10*w});if(t>.75){boton.classList.add('va');enseña(s);pasa('muestra')}}
   else if(fase==='vuelve'){hojea(M,s,dt,0,{mira:1,cerca:1,gira:.10});if(t>.8){boton.classList.add('va');pasa('muestra')}}
   else if(fase==='muestra'){const f=falta(),v=s.vueltas,dur=f?max(.62,1.25-.16*v-.05*s.tratos):max(.34,.70-.035*racha-.07*v);riñe-=dt
    if(!dicho&&t>.10){dicho=true;if(!f){racha++;M.calla('yo');M.dice('yo',racha>4&&random()<.35?M.elige(['Tenguitengui…','Repe.','También.']):'Tengui',{dur:dur*.92,en:yoEn()})}else{M.calla('yo');racha=0}}
    hojea(M,s,dt,0,{mira:riñe>0?1:0,cerca:1,gira:.10,cara:riñe>0?{ceja:.6,risa:.5,sesga:.3}:f&&t>dur*.55?{ceja:.7,contenta:1.2}:{}});if(t>dur&&riñe<=0){if(f&&!s.aviso&&!M.quieto){s.aviso=true}pasa('pasa');M.sonar('cromo',{tono:.92+.12*random(),fuerza:.8})}}
   else if(fase==='pasa'){u=min(1,t/.24);hojea(M,s,dt,u,{cerca:1,gira:.10});if(u>=1){if(falta())perdido();s.C.push(s.C.shift());const x=s.C.pop();s.C=[s.C[0],x,...s.C.slice(1)].slice(0,3);s.i++;if(s.i>=s.lista.length){s.i=0;s.vueltas++}enseña(s);hojea(M,s,0,0,{cerca:1,gira:.10});dicho=false;pasa('muestra')}}
   if(fase!=='trato'&&fase!=='regalo')M.cuerpo({nuca:.05,inclina:.04,cara:fase==='muestra'&&falta()?{pasma:.6,ceja:.9,contenta:.4}:{contenta:.35,cierra:dicho&&t<.25?.35:0}});return 'idle'},
  encuadrar(a,dt){const al=K.camera.aspect<.85,h=g0,R=[cos(h),-sin(h)],dos=fase==='trato',mx=(b.p.x+K.p.x)/2,mz_=(b.p.z+K.p.z)/2;if(dos!==(plano===2)){plano=dos?2:1;M.ojoNuevo=true}
   if(dos){const d=al?1.95:1.55;M.camara([mx+R[0]*d+sin(h)*.12,b.p.y+1.02,mz_+R[1]*d+cos(h)*.12],[mx,b.p.y+(al?.80:.82),mz_],{fov:al?50:42,dt,k:6})}
   // En primera persona: su cara, los cromos y nada en medio.
   else{const d=al?1.22:1.20,l=al?.05:.15;K.player.root.visible=false;M.camara([b.p.x+sin(h)*d+R[0]*l,b.p.y+1.06*e+.02,b.p.z+cos(h)*d+R[1]*l],[b.p.x+sin(h)*.22,b.p.y+(al?.86:.79)*e,b.p.z+cos(h)*.22],{fov:al?52:40,dt,k:6})}},
  cerrar(){regalo?.quita();regalo=null;esc.cerrar();K.player.root.visible=true;if(s.tratos)s.vive();s.motor=null;M.cuerpo(null);K.lente();boton.classList.remove('va');for(const o of s.da||[])o.quita();s.da=null;s.C[0].o.visible=true;M.pose(b.i,null);M.quitar(s.G);s.fase='fin';s.tf=0;b.orden.fijo=false;b.orden.rumbo=undefined;b.orden.mira=undefined;M.dice(b,s.adios||(s.tratos?'¡Hala, hasta otra!':'¡Pues nada!'),{dur:2});M.gesto(b.i,s.tratos?'viva':'hombros',2)}}
 function perdido(){racha=0;M.dice('yo',M.elige(['¡Eh, eh! ¡Atrás!','¡Ese, ese!','¡No, espera!']),{dur:.9,en:yoEn()});dicho=true}
 M.desdeAqui();M.ojoNuevo=true;K.motor(motor,'');esc.abrir({});M.calla(b);M.dice(b,'¡A ver qué tienes!',{dur:1.1})}
