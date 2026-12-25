// Los ratos: cosas que pasan solas por el camping y a las que te puedes sumar.
// Cada uno es una ficha en ratos/. Aquí solo se decide cuándo toca, con quién y cuándo se acaba.
// Añadir uno es escribir su ficha y ponerla en RATOS: su dibujo sale solo en el cuaderno.
import * as T from 'three'
import pelota from './ratos/pelota.js'
import pompas from './ratos/pompas.js'
import palo from './ratos/palo.js'
import megafonia from './ratos/megafonia.js'
import globos from './ratos/globos.js'
import gaviota from './ratos/gaviota.js'
import flotador from './ratos/flotador.js'
import cometa from './ratos/cometa.js'
import cambio from './ratos/cambio.js'
import guitarra from './ratos/guitarra.js'
import tormenta from './ratos/tormenta.js'
import siesta from './ratos/siesta.js'
import {guerra,volcar} from './ratos/bano.js'
import atreves from './ratos/atreves.js'
export const RATOS=[pelota,palo,cambio,pompas,globos,gaviota,flotador,cometa,guitarra,siesta,guerra,volcar,tormenta,megafonia,atreves]
const {random,sin,cos,atan2,abs,max,exp}=Math

// ocupado(): hay un plan entre manos que no admite distracciones. reserva(): vecinos que no se tocan.
export function crearRatos(K,M,{V,ocupado,reserva}){
 const por=Object.fromEntries(RATOS.map(f=>[f.id,f])),hace={};let va=null,espera=22,busca=null,desde=0,mira=0
 const veces=id=>V.hallado.ratos?.[id]||0,hora=f=>!f.hora||(f.hora==='tarde'?K.dia>.5:K.dia<.5)
 // No se cruza con nada que pida atención.
 const cabe=()=>!K.modo&&!K.panel&&!K.ocupada&&!M.absorto&&!M.celebrando&&!M.hablaCon()&&!M.nocheEn&&!ocupado()
 // Quién está de paseo y sin nada entre manos: ni en el agua, ni con un recado, ni metido en un plan.
 const suelto=(i,no=reserva())=>{const b=K.gente[i];return !b.wet&&!b.recado&&M.libre(i)&&!no.includes(i)},evita=new Set()
 // Quién anda cerca y sin nada que hacer: [vecino, distancia], de cerca a lejos.
 function gente({de=5,a=22,vale=()=>true,visto=false}={}){
  // Quien lo busca desde el cuaderno llega hasta su lado: de cerca también vale.
  if(busca)de=Math.min(de,1.2)
  const no=reserva();return K.gente.map(b=>[b,M.dist(b.p)]).filter(([b,d])=>d>de&&d<a&&suelto(b.i,no)&&(!visto||M.enPantalla(b.p.x,b.p.z))&&vale(b)).sort((p,q)=>p[1]-q[1])}
 function empieza(f,datos={}){
  const s=va={f,t:0,veces:veces(f.id),plan:{id:'rato '+f.id,de:null},...datos}
  // Vivirlo de verdad: se apunta en el cuaderno. La tarjeta solo sale la primera vez.
  s.vive=()=>{if(s.vivido)return;s.vivido=true;M.halla('ratos',f.id,{callada:veces(f.id)>0});M.suceso('rato',f.id)}
  if(busca===f.id){busca=null;if(K.foco?.rato===f.id)K.foco=null}
  M.tomar(s,s.gente||=[]);f.empieza(M,s);return s}
 function acaba(){if(!va)return;const s=va;va=null;hace[s.f.id]=K.t;s.f.acaba?.(M,s);M.devolver(s,s.gente);espera=M.entre(34,70)}
 function tick(dt){
  for(const q of [...llevan]){const d=M.dist(q.b.p);if(d>34||d>9&&!M.enPantalla(q.b.p.x,q.b.p.z,.6))deja(q)}
  if(va){
   // Si empieza algo de más peso, el rato se deshace sin ruido.
   if(M.celebrando||M.nocheEn||ocupado()&&!va.f.discreto)return acaba()
   // Quien juega se pone con otra cosa (una hamaca, un perro, un recuerdo): el rato se entera.
   if(!!K.activo!==!!va.aparte){va.aparte=!!K.activo;if(va.aparte)va.f.aparte?.(M,va)}
   va.t+=dt;if(va.f.tick(dt,M,va)===false||va.donde&&M.dist(va.donde)>(va.f.lejos||42))acaba();return}
  if((mira-=dt)>0)return;mira=.45;espera-=.45;const seco=K.enSuelo&&!K.enAgua;if(espera>0&&!busca||!seco&&!K.enAgua||!cabe())return
  // El que se ha pedido desde el cuaderno, primero, y durante un minuto, solo; luego, los que no se han vivido.
  const L=RATOS.filter(f=>(seco||f.agua)&&hora(f)&&(busca===f.id||espera<=0&&!(busca&&K.t-desde<60)&&K.t-(hace[f.id]??-1e3)>(f.cada||150))).map(f=>[f,busca===f.id?9:random()*(f.peso||1)*(veces(f.id)?1:2.6)]).sort((a,b)=>b[1]-a[1])
  for(const [f] of L){const q=f.busca(M,{gente,pedido:busca===f.id});if(q)return empieza(f,q)}
  if(espera<=0)espera=3}
 // Lo que alguien se lleva puesto al acabar: sigue ahí mientras se le vea.
 const llevan=[];M.seLoLleva=(b,o)=>llevan.push({b,o});const deja=q=>{M.quitar(q.o);llevan.splice(llevan.indexOf(q),1)}
 // Lo que se queda tirado: cae al suelo donde esté y ahí sigue mientras alguien lo mire.
 M.seQueda=(o,alto=.02,suena)=>{const p=o.position,y0=p.y,y1=M.suelo(p.x,p.z)+alto,cae=Math.sqrt(max(0,y0-y1)/4.9);if(cae>.06)M.anima(cae,u=>{p.y=y0+(y1-y0)*u*u},()=>{if(suena)M.sonar(suena,{x:p.x,z:p.z,fuerza:.5})});else p.y=y1;llevan.push({b:{p:{x:p.x,z:p.z}},o})}
 // Al pararse, la cámara se aparta a un lado para que se vea lo que pasa detrás de quien juega.
 const ojo={k:0,t:0,l:1,d:3.4,p:new T.Vector3(),m:new T.Vector3(),q:new T.Quaternion(),a:new T.Matrix4()}
 function encuadra(dt){
  const P=va?.interes,C=K.camera,d=P?M.dist(P):99,g=P?atan2(P.x-K.p.x,P.z-K.p.z):0
  const si=P&&!K.activo&&!K.modo&&!K.panel&&!K.prefs.first&&!K.enBici&&!K.enAgua&&d>.9&&d<(va.f.cerca||13)&&K.motion.speed<.35&&abs(M.vuelta(g-K.guinada))<1.35
  ojo.t=si?ojo.t+dt:0;const mete=si&&ojo.t>.28;ojo.k+=((mete?1:0)-ojo.k)*(1-exp(-(mete?2.8:6.5)*dt));if(ojo.k<.004){ojo.k=0;ojo.puesto=false;return}
  if(si){const alto=C.aspect<.85,ang=alto?.62:.52,D=alto?4.5:3.5,corto=alto?2.6:1.1
   if(!ojo.puesto){ojo.puesto=true;let n0=-9;for(const l of [1,-1]){let s=.4;for(;s<D+.2;s+=.2){ojo.p.set(K.p.x-sin(g+l*ang)*s,0,K.p.z-cos(g+l*ang)*s);if(M.choca(ojo.p,K.p.y+1.2,.16)||M.suelo(ojo.p.x,ojo.p.z)>K.p.y+.9)break}const n=Math.min(s,D)-abs(M.vuelta(g+l*ang-K.guinada))*.5;if(n>n0){n0=n;ojo.l=l;ojo.d=Math.min(s-.2,D)}}ojo.g=g;ojo.r=ojo.d;if(ojo.d<corto){ojo.k=0;ojo.t=-1.2;ojo.puesto=false;return}}
   ojo.g+=M.vuelta(g-ojo.g)*(1-exp(-3*dt));const h=ojo.g+ojo.l*ang,w=alto?.52:Math.min(.62,.34+.5/max(1,d)),lejos=Math.min(d,5)*ojo.r/D
   // Lo que pasa se mueve y el brazo gira con ello: se recoge antes de atravesar una pared o un toldo. Si no cabe, manda la cámara de paseo.
   let s=.4;for(;s<ojo.d;s+=.2){ojo.p.set(K.p.x-sin(h)*s,0,K.p.z-cos(h)*s);if(M.choca(ojo.p,K.p.y+1.2,.16))break}const r=s<ojo.d?s-.2:ojo.d;ojo.r+=(r-ojo.r)*(1-exp(-(r<ojo.r?18:2.5)*dt));if(ojo.r<corto)ojo.t=-1.2
   ojo.p.set(K.p.x-sin(h)*ojo.r,K.p.y+(alto?1.72:1.42),K.p.z-cos(h)*ojo.r);ojo.m.set(K.p.x+sin(g)*lejos*w,K.p.y+.82,K.p.z+cos(g)*lejos*w)}
  const k=ojo.k*ojo.k*(3-2*ojo.k);ojo.a.lookAt(ojo.p,ojo.m,C.up);ojo.q.setFromRotationMatrix(ojo.a);C.position.lerp(ojo.p,k);C.quaternion.slerp(ojo.q,k)}
 return {tick,encuadra,por,lista:RATOS,acaba,limpiar(){acaba();for(const q of [...llevan])deja(q);espera=22;busca=null;evita.clear()},
  // Para el cuaderno: ir a donde suele pasar y que pase al llegar.
  pide(id){busca=id;desde=K.t;evita.clear()},get pedido(){return busca},suelto,
  // Se ha llegado hasta su lado y no ha podido ser: la próxima vez, con otra persona.
  descarta(i){evita.add(i)},
  // Para `donde`: quién está más a mano para hacerlo. Al aire libre y sin nada que hacer. `vale`: lista de vecinos o condición.
  quien(vale){const no=reserva(),L=K.gente.filter(b=>suelto(b.i,no)&&(Array.isArray(vale)?vale.includes(b.i):!vale||vale(b))).map(b=>[b,M.dist(b.p)+(K.bajoTecho(b.p.x,b.p.z)?80:0)+(evita.has(b.i)?500:0)]).sort((p,q)=>p[1]-q[1]);return L[0]?{x:L[0][0].p.x,z:L[0][0].p.z,b:L[0][0]}:null},
  // Para las pruebas: que empiece ya, si aquí cabe.
  prueba(id,datos){acaba();const q=datos||por[id].busca(M,{gente,pedido:busca===id});return q?empieza(por[id],q):null},
  get va(){return va},set espera(s){espera=s},get espera(){return espera}}
}
