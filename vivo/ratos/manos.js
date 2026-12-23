// Lo que hacen las manos de quien juega durante un rato: dar unos pasos hasta algo, cogerlo, llevarlo y darlo en mano.
// const H=crearManos(M); H.coge(objeto,{…}) · H.da(vecino,{…}) · H.haz(segundos,f) · H.tick(dt) en cada fotograma · H.limpia()
import * as T from 'three'
const {sin,cos,min,max,hypot,atan2,exp,PI}=Math,mez=(a,b,f)=>a+(b-a)*f
export const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
// Cómo se lleva algo en la derecha mientras se anda, y dónde queda dentro de la mano.
export const PORTE={x:-.20,y:.86,z:.27,rx:-.35,rz:-PI*.9,forma:'cuenco',fuera:.8},EN_MANO={pos:[0,-.085,.045],rot:[0,0,0]}
export function crearManos(M){
 const {K}=M;let a=null,fase=0,puesto=false
 const pon=o=>{puesto=!!o;M.cuerpo(o)},empieza=q=>{a={t:0,...q};K.frenar()},gira=(x,z,dt)=>{K.rumbo+=M.vuelta(atan2(x-K.p.x,z-K.p.z)-K.rumbo)*(1-exp(-15*dt))}
 // Unos pasos hasta quedarse a `dist` de un punto; lo que sigue empieza al llegar.
 function pasos(x,z,dist,luego){const d=hypot(x-K.p.x,z-K.p.z),u=1-dist/max(.01,d);if(Math.abs(d-dist)<.06)return luego();empieza({que:'va',x0:K.p.x,z0:K.p.z,x1:K.p.x+(x-K.p.x)*u,z1:K.p.z+(z-K.p.z)*u,dur:.05+.30*Math.abs(d-dist),mira:{x,z},luego})}
 const enMano=(o,q,{pos,rot}=EN_MANO)=>{M.mano(q,0).add(o);o.position.set(...pos);o.rotation.set(...rot)}
 const H={o:null,porte:PORTE,agarre:EN_MANO,enMano,
  get ocupadas(){return !!a},
  // Agacharse a por algo que está en el suelo (o a `y` del suelo).
  coge(o,{porte=PORTE,agarre=EN_MANO,dist=.44,suena='',al}={}){const p=o.getWorldPosition(new T.Vector3());pasos(p.x,p.z,dist,()=>empieza({que:'coge',o,porte,agarre,suena,al,p}))},
  // Ponérselo en la mano sin más.
  toma(o,{porte=PORTE,agarre=EN_MANO}={}){H.o=o;H.porte=porte;H.agarre=agarre;enMano(o,'yo',agarre)},
  // Dárselo a un vecino: los dos alargan la mano y pasa de una a otra.
  da(b,{agarre=H.agarre,suena='cromo',al}={}){pasos(b.p.x,b.p.z,.92,()=>empieza({que:'da',b,agarre,suena,al,o:H.o}))},
  // Un gesto propio: f(t,u) devuelve lo que hace el cuerpo.
  haz(dur,f,{mira,al}={}){empieza({que:'haz',dur,f,mira,al})},
  suelta(){const o=H.o;H.o=null;return o},
  tick(dt){
   if(K.activo)return
   if(!a){if(H.o){fase+=(K.motion.walked||0)*5.2;const P=H.porte,y=.012*sin(fase*2)*min(1,K.motion.speed),v=sv(H.nuevo=(H.nuevo||0)+dt*5);pon({cara:{contenta:.4},...(P.cuerpo||{}),mano:s=>s<0?{k:.95*v,...P,y:P.y+y}:P.otra?{k:.95*v,...P.otra,y:P.otra.y+y}:null})}else{H.nuevo=0;if(puesto)pon(null)}return}
   a.t+=dt;K.frenar();const o=a,t=o.t;if(o.mira||o.b)gira((o.mira||o.b.p).x,(o.mira||o.b.p).z,dt);else if(o.p)gira(o.p.x,o.p.z,dt)
   const acaba=()=>{a=null;o.al?.(o.o)}
   if(o.que==='va'){const u=sv(t/o.dur);K.p.x=mez(o.x0,o.x1,u);K.p.z=mez(o.z0,o.z1,u);K.p.y=M.suelo(K.p.x,K.p.z);K.anda(min(2.4,hypot(o.x1-o.x0,o.z1-o.z0)/o.dur),dt);if(t>=o.dur){a=null;o.luego()}}
   else if(o.que==='coge'){
    const P=o.porte,h=max(0,o.p.y-K.p.y),bajo=1-sv((h-.1)/.6),c=sv(t/.22)*(1-sv((t-.38)/.24)),sube=sv((t-.38)/.24),L=M.enMi(o.p.x,o.p.y,o.p.z)
    if(!o.ya&&t>.31){o.ya=true;H.o=o.o;H.porte=P;H.agarre=o.agarre;H.nuevo=1;enMano(o.o,'yo',o.agarre);if(o.suena)M.sonar(o.suena)}
    pon({agacha:(.18+.70*bajo)*c,inclina:(.16+.48*bajo)*c,nuca:.18*c,cara:{ceja:.35*c,contenta:.4},mano:s=>s<0?{k:max(c,sube),x:mez(L[0],P.x,sube),y:mez(h+.085,P.y,sube),z:mez(max(.26,L[2]),P.z,sube),rx:mez(.2,P.rx,sube),rz:(P.rz||0)*sube,forma:o.ya?P.forma:'abierta',fuera:P.fuera??.7,alza:mez(-.4,P.alza??-.72,sube)}:P.otra?{k:sube,...P.otra}:{k:c,x:.20,y:.36+.3*(1-bajo),z:.18,rx:.3,forma:'reposo',fuera:.7}})
    if(t>.64)acaba()}
   else if(o.que==='da'){
    const c=sv(t/.26)*(1-sv((t-.58)/.24)),e=o.b.eyes/1.105,P=H.porte,y=.90*mez(1,e,.5)
    if(!o.ya&&t>.38){o.ya=true;const w=o.o;H.o=null;K.scene.attach(w);enMano(w,o.b,o.agarre);if(o.suena)M.sonar(o.suena)}
    pon({inclina:.16*c,giro:.16*c,cara:{contenta:.8,ceja:.2},mano:s=>s<0?{k:o.ya?c:1,x:mez(P.x,-.05,c),y:mez(P.y,y,c),z:mez(P.z,.47,c),rx:-.2,rz:-PI*.9,forma:o.ya?'abierta':P.forma,fuera:.6}:null})
    M.pose(o.b.i,{inclina:.14*c,giro:.14*c,cara:{contenta:1,ceja:.5,risa:.3},mano:s=>s<0?{k:o.ya?1:c,x:mez(-.16,-.05,c)*e,y:mez(.84*e,y+.02,c),z:mez(.28,.44,c)*e,rx:-.2,rz:-PI*.9,forma:o.ya?'cuenco':'abierta',fuera:.6}:null})
    if(t>.82)acaba()}
   else{pon(o.f(t,min(1,t/o.dur)));if(t>=o.dur)acaba()}},
  limpia(){M.quitar(H.o);H.o=a=null;if(puesto)pon(null)}}
 return H}
