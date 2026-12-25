// El raíl: empujar la bandeja, topar, frenar, y lo que se coge en cada sitio. Puri sirve lo caliente:
// un toque es una ración; mantener, más. Soltar a tiempo es cosa de quien juega.
import * as T from 'three'
import {lim,suave,mez,hacia} from './formas.js'
import {crearPlato} from './comida.js'
import {espera,hasta,durante} from './mando.js'
import {agarra,sigue} from './linea.js'
import {MODO,FRENTE,repone,puriDice} from './sirve.js'
import {LA_DE} from './recuerdo.js'
import {RAIL,PLATOS,ORDEN,CAJA,HUECO_DE} from './medidas.js'
const {min,max,abs,sin,PI,exp,sign,floor,random}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),H=PI/2,elige=L=>L[random()*L.length|0]
const arco=(a,b,alto,u,o)=>o.set(mez(a.x,b.x,u),mez(a.y,b.y,u)+4*alto*u*(1-u),mez(a.z,b.z,u))

// ── Empujar ── Una masa sobre tubos: cuesta arrancarla, corre sola y hace tac en cada junta.
export function rueda(q,dt,fuerza=0,tira=null){
 const {B,G}=q,z0=q.z;if(tira!=null)q.v+=(lim((tira-q.z)*13,-2.3,2.3)-q.v)*(1-exp(-16*dt));else{q.v+=fuerza*3.6*dt;q.v-=q.v*1.45*dt;q.v-=sign(q.v)*min(abs(q.v),.24*dt);q.v=lim(q.v,-1.5,1.5)
  // Un imán flojito: si se queda casi parada junto a algo, acaba delante.
  if(!fuerza&&abs(q.v)<.34){const e=junto(q,q.z,.20);if(e)q.v+=((PLATOS[e].z-q.z)*11-q.v*3.4)*dt}}
 let z=q.z+q.v*dt;const w=abs(q.v)
 // Quien va delante también está en la cola.
 for(const c of G.clientes)if(c.fase==='cola'||c.fase==='paga'){const d=(c.bz??c.z)-z;if(d>0&&d<.775){z=(c.bz??c.z)-.775;if(q.v>.22&&!(c.susto>.6)){topa(q,c,q.v)}q.v=min(q.v,-.30*q.v)}else if(d<0&&d>-.775&&q.v<0){z=(c.bz??c.z)+.775;if(q.v<-.22&&!(c.susto>.6))topa(q,c,-q.v);q.v=max(q.v,-.30*q.v)}}
 if(z<RAIL.ini){z=RAIL.ini;if(q.v<-.2){q.suena('junta',{fuerza:1.4});B.golpe(.5)}q.v*=-.25}
 if(z>RAIL.fin){z=RAIL.fin;if(q.v>.18){q.suena('tope',{fuerza:.4+q.v*.6});B.golpe(.4+q.v);q.tiembla(.7*q.v)}q.v*=-.42}
 q.z=z;const j=z=>floor((z-RAIL.ini+.36)/RAIL.junta);q.tac=max(0,(q.tac||0)-dt*9);if(j(z)!==j(z0)){q.tac=1;q.suena('junta',{fuerza:.35+w*.75,tono:.92+.16*random()});B.golpe(.10+.42*w);q.tiembla(.10+.16*w)}
 q.corre=(q.corre||0)+abs(z-z0);if(q.corre>.27&&w>.12){q.corre=0;q.suena('rueda',{fuerza:.35+w*.8,tono:.86+.24*w})}
 B.grupo.position.set(RAIL.x,RAIL.y+.0035*q.tac,q.z);B.grupo.rotation.set(0,-H,.006*q.tac,'YXZ')
 // Quien juega va detrás, con pasos cortos de lado.
 const y=q.mando.yo,yz=hacia(y.z,q.z,10,dt);if(abs(yz-y.z)>.0008)q.K.anda(abs(yz-y.z)/dt,dt);y.z=yz;y.x=hacia(y.x,q.cerca??-.27,q.cerca?5:9,dt);y.g=-H}
function topa(q,c,v){c.susto=2.2;q.suena('topetazo',{fuerza:.5+v*.6});q.B.golpe(.5+v);q.tiembla(.8*v);c.a.director.animo?.({sorpresa:1});q.topes=(q.topes||0)+1;if(!(q.dicho>q.t))c.dice(q.M,elige(q.topes>2?['¡Que sí, que ya voy!','¿Tienes hambre o qué?','¡Otra vez! ¡Qué prisas!']:['¡Ep!','¡Cuidao, criatura!','Tranquila, que hay para todos.','¡Oi, oi, oi!']),{dur:1.7});q.dicho=q.t+2.4}
// El sitio de la línea que queda delante de `z`.
export const junto=(q,z,r=.30)=>{let m=null,n=r;for(const id of ORDEN){const d=abs(PLATOS[id].z-z);if(d<n){n=d;m=id}}return m}
const lleno=(q,t)=>!HUECO_DE[t].some(h=>!q.B.de(h)),servido=(q,t)=>q.B.platos.some(p=>PLATOS[p.id].tramo===t)
// Dónde llevar la vista en el raíl: algo por delante de la bandeja, hacia donde va, y hacia donde apunta el dedo.
export function vista(q,k=4,vmax=2.05){const v=lim(q.v,-1,1)*.16,r=q.esc.raton,m=r.visto&&!r.tactil?r.x*-.10:0,x=junto(q,q.z,.34),alto=x===9||x===11?.10:0;q.plano([-.42,1.53,q.z+.02],[-1.60,1.03+alto*.7,q.z+v+m],{k,vmax,fov:66})}

// ── El bucle del raíl ──
export function*rail(q){
 const {B,mando:m,esc}=q;agarra(q);vista(q);q.sugiere=[0,1,2,3,4].map(t=>{const L=ORDEN.filter(id=>PLATOS[id].tramo===t);return L.includes(q.hoy)?q.hoy:L[(q.V.n+(t===2?0:t))%L.length]})
 const cosas=()=>[...ORDEN.map(id=>({id,p:()=>q.vitrina[id]?.sitio||FRENTE[id]||[-1.62,1.10,PLATOS[id].z],r:id===2?.32:.26})),...q.S.grifos.map(([x,y,z],i)=>({id:11,sabor:i,x:x+.02,y:y+.10,z,r:.085,prio:-.06})),{caja:true,x:CAJA.maquina[0],y:1.24,z:CAJA.maquina[1],r:.24},{bandeja:true,p:()=>[RAIL.x+.10,RAIL.y,q.z],r:.20,prio:.12}]
 q.cosas=cosas();q.fresca();let meta=null,ocio=0,arr=null,mano=null,tecla=0,empuja=0
 // Puri saluda en cuanto te ve la bandeja; si ya has venido, sabe quién eres y qué te gusta.
 const la=LA_DE[q.V.fav],hoy=PLATOS[q.hoy].lee.toLowerCase();m.guion(function*(){yield*espera(.45);yield*hasta(()=>abs(q.G.puri.z-q.z)<.95,1.4);if(abs(q.G.puri.z-q.z)<1.2)puriDice(q,q.V.n?la?[`¡Anda, ${la}! ¿Lo de siempre?`,`¡Mira quién vuelve! ¡${la[0].toUpperCase()+la.slice(1)}!`]:[`¡Otra vez por aquí! Hoy, ${hoy}.`]:['¡Hola, reina! ¿Qué te apetece?','¡Pasa, pasa! ¿Qué te pongo?'])}())
 // Coger lo que sea y seguir donde se estaba. Lo que se pulse justo al final no se pierde.
 const ve=function*(id){meta=null;mano=null;if(abs(PLATOS[id].z-q.z)>.20)yield*ruedaHasta(q,PLATOS[id].z);if(abs(q.z-PLATOS[id].z)<.62&&!(yield*toma(q,id)))meta=sigue1(q);q.cosas=cosas();q.fresca();ocio=0;tecla=0;empuja=0;arr=null}
 // Tocar sin apuntar a nada: lo que se tiene delante, si cabe; y si no, a lo siguiente.
 const delante=()=>{const e=junto(q,q.z);return e!=null&&!servido(q,PLATOS[e].tramo)&&!lleno(q,PLATOS[e].tramo)&&(q.sugiere[PLATOS[e].tramo]===e||abs(q.v)<.25)?e:null}
 while(true){
  const dt=yield,eje=(esc.teclas.KeyA||esc.teclas.ArrowLeft?1:0)-(esc.teclas.KeyD||esc.teclas.ArrowRight?1:0),r=esc.raton
  if(q.pulsado){const c=q.pulsado;q.pulsado=null;if(c.raton)arr={x:r.x,z:q.z,t:0,c:c.cosa,va:false};else{const e=delante();if(e!=null){yield*ve(e);continue}meta=sigue1(q)}}
  // Un dedo que se mueve de lado empuja; quieto encima de algo, lo pide.
  if(arr){arr.t+=dt;const dx=(r.x-arr.x)*.5*m.ancho(.78);if(abs(dx)>.030)arr.va=true
   if(arr.va){meta=null;if(mano!=null){mano=null;agarra(q)}rueda(q,dt,0,arr.z-dx);if(!r.abajo)arr=null;vista(q,6);continue}
   if(!r.abajo||arr.t>.14){const c=arr.c;arr=null;if(c?.id!=null){if(lleno(q,PLATOS[c.id].tramo)&&(q.dicho>q.t||abs(PLATOS[c.id].z-q.z)>.45)){meta=sigue1(q);continue}q.sabor=c.sabor;yield*ve(c.id);continue}if(c?.caja)meta=CAJA.z;else if(!r.abajo||!c){const e=delante();if(e!=null){yield*ve(e);continue}meta=sigue1(q)}}}
  // Mantener la tecla es seguir empujando: se pasa de largo por donde no apetezca, y al soltar, corre sola.
  tecla=q.aprieta&&!arr?tecla+dt:0;if(tecla>.32){empuja=1;meta=null}else if(empuja){empuja=0}
  if(eje)meta=null
  let f=eje||empuja*.8;if(meta!=null){const d=meta-q.z;f=lim(d*3.6-q.v*1.7+sign(d)*.08,-1,1);if(abs(d)<.022&&abs(q.v)<.10){q.v*=.2;meta=null}}
  rueda(q,dt,f);vista(q)
  if(q.z>CAJA.z-.05&&(abs(q.v)<.35||empuja)){q.cosas=[];esc.ensenaSi(null,0);yield*ruedaHasta(q,CAJA.z);return}
  // Parada delante de algo que cabe: la mano ya se va hacia ello.
  const e=junto(q,q.z,.26),quiere=e!=null&&abs(q.v)<.16&&!f&&meta==null&&!servido(q,PLATOS[e].tramo)&&!lleno(q,PLATOS[e].tramo)?e:null
  if(quiere!==mano){mano=quiere;if(mano==null)agarra(q);else{const s=FRENTE[mano]||[-1.60,1.12,PLATOS[mano].z],o={f:'abierta',rx:-.7,v:5.5,x:0,y:0,z:0};m.mano(0,()=>{o.x=mez(-1.02,s[0],.62);o.y=s[1]+.10+.012*sin(q.t*3);o.z=s[2]-.05;return o})}}
  ocio=mano!=null&&!r.abajo?ocio+dt:0;esc.ensenaSi(mano!=null?q.V.n<2&&ocio>.2?'manten':'toca':q.z<CAJA.z-.4&&abs(q.v)<.1?'desliza':null,dt,q.V.n?4:2.2)
 }
}
// A dónde lleva la tecla de siempre cuando ya no hay nada que coger delante: a lo siguiente que falta, o a la caja.
function sigue1(q){for(let t=0;t<5;t++)if(!servido(q,t)&&PLATOS[q.sugiere[t]].z>q.z-.12)return PLATOS[q.sugiere[t]].z;return CAJA.z}
// Los últimos milímetros se los come el roce: ahí se da por llegada. Si alguien estorba, no se insiste.
export function*ruedaHasta(q,z,v=1){let s=0,quieta=0;while(s<4){const dt=yield;s+=dt;const d=z-q.z;rueda(q,dt,lim(d*4.2-q.v*1.9+sign(d)*.075,-v,v));if(q.fase==='rail')vista(q);quieta=abs(q.v)<.03?quieta+dt:0;if(abs(d)<.018&&abs(q.v)<.14||quieta>.14&&abs(d)<.05||quieta>.8){q.v*=.15;return}}}

// ── Coger algo ──
function*toma(q,id){
 const {B,G,mando:m,M}=q,e=PLATOS[id],h=HUECO_DE[e.tramo].find(h=>!B.de(h));q.esc.ensenaSi(null,0);q.cosas=[]
 // No cabe: la mano se lo piensa, y se nota en la bandeja.
 if(!h){q.suena('tintineo');B.golpe(.3);if(!(q.dicho>q.t)){M.dice('yo',elige(['¡No me cabe más!','Que luego no me lo acabo…']),{en:[.5,.42],dur:1.5});q.dicho=q.t+3}m.mano(0,{x:-1.25,y:1.12,z:e.z,f:'indice',rx:-.6,ry:.4,v:12});yield*espera(.45);agarra(q);return false}
 if(FRENTE[id]&&!q.vitrina[id])yield*repone(q,id,true)
 const p=q.vitrina[id]||crearPlato(id);delete q.vitrina[id];p.precio=e.precio;q.va=p;if(!p.grupo.parent){p.grupo.visible=false;q.raiz.add(p.grupo)}q.sueltos.add(p)
 q.v*=.3;try{yield*MODO[e.modo](q,id,p,h)}finally{q.va=null;q.cerca=null}
 q.sueltos.delete(p);if(LA_DE[id])q.V.fav=id;agarra(q);if(FRENTE[id])m.guion(repone(q,id));return true}

// Del sitio donde esté el plato a su hueco, por el aire, y posarlo. La mano `i` lo lleva por el borde.
export function*aBandeja(q,p,h,{dur=.46,alto=.13,i=0,dx=.085,dy=.016,dz=-.075,f='pinza',rx=-.95,ry=0,giro=0,toma=false}={}){
 const {B,mando:m}=q,g=p.grupo;m.mano(i,sigue(g,dx,dy,dz,f,rx,{ry,toma}));const a=g.position.clone(),b=V(),s=B.sitio(h),g0=g.rotation.y,rx0=g.rotation.x,rz0=g.rotation.z
 yield*durante(dur,(u,dt)=>{const k=suave(u);rueda(q,dt||.016,0);B.punto(s.x,s.y+.028,s.z,b);arco(a,b,alto,k,g.position);g.rotation.set(rx0*(1-k),mez(g0,-H+giro,k),rz0*(1-k),'YXZ');p.avanza(dt||0,0,0)})
 const y0=g.position.y;yield*durante(.075,(u,dt)=>{rueda(q,dt||.016,0);B.punto(s.x,mez(s.y+.028,s.y,u*u),s.z,g.position)})
 B.toma(p,h);if(h==='mas')p.grupo.rotation.z+=.10;q.posa(.75);m.aplasta(g,.35);if(p.R?.malla)p.golpe(.8);yield*espera(.09)}
