// Contar con los ojos tapados. A oscuras se oye por dónde se va cada cual; si mantienes, miras entre los dedos… hasta que te pillan.
import {sin,cos,PI,min,max,abs,exp,atan2,hypot,lim,sv,mez,vuelta,hacia,random,viste,toma} from './comun.js'
const NUM=['uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez'],ESCALA=[0,2,4,5,7,9,11,12,14,16],T1=.68
export function crearCuenta(M,capa,S,{gente,al,deja}){
 const {K}=M,B=S.base,s={fase:'va',t:0,n:0,reloj:0,mira:0,pide:false,pillo:0,cierra:0,castigo:0,giro:0,meta:0,p:0},cara={ceja:0,contenta:0,cierra:0,aprieta:0}
 // Al mirar, todo el que siga por medio se queda de piedra, de puntillas, con un pie en el aire.
 const quietos=new Map(),mira2=(b,d)=>d<13&&abs(vuelta(atan2(b.p.x-K.p.x,b.p.z-K.p.z)-B.g))>=(B.ciega??.75)&&M.seVe(b.p.x,b.p.z,.8)
 const cerca=()=>{let m=null,md=99;for(const o of gente){const b=M.vecino(o.i),d=M.dist(b.p);if(b.orden?.ruta&&d<md&&d>1.5&&mira2(b,d)){md=d;m=o}}return m}
 const para=()=>{for(const o of gente){const b=M.vecino(o.i),q=b.orden,d=M.dist(b.p);if(q?.ruta&&!quietos.has(o.i)&&d>1.5&&mira2(b,d)){quietos.set(o.i,q.v);q.v=.02;q.vel=0;M.gesto(o.i,'puntillas',1.7)}}}
 const sigue=()=>{for(const [i,v] of quietos){const q=M.vecino(i).orden;if(q)q.v=v||4}quietos.clear();s.de=null}
 const espia=()=>{if(s.fase==='cuenta'&&s.castigo<=0){s.pide=true;capa.esc.pista(null);s.de=cerca();para()}},deja_=()=>{s.pide=false;sigue()}
 const riñe=()=>{
  // Quien esté más a mano se da cuenta, y la cuenta vuelve dos números atrás.
  const L=[...gente].sort((a,b)=>M.dist(M.vecino(a.i).p)-M.dist(M.vecino(b.i).p)),o=s.de||L[0];s.pillo++;s.castigo=1.15;s.pide=false;M.luego(.5,()=>s.fase==='cuenta'&&sigue())
  if(o){M.dice(o.i,s.pillo>1?'¡Que te estoy viendo un ojo!':'¡Eh, no vale mirar!',{dur:1.5});M.gesto(o.i,'senala',1.2);const b=M.vecino(o.i);if(b.orden)b.orden.mira=undefined}
  capa.cuenta(NUM[max(0,s.n-1)]||'',{});M.luego(.30,()=>{if(s.fase!=='cuenta')return;capa.cuenta('',{tacha:true});M.sonar('esc:nada');s.n=max(0,s.n-2);s.reloj=.62-T1})}
 return {s,escena:capa.esc,cine:true,roza:12,despeja:.8,con:b=>M.dist(b.p)>.95&&gente.some(o=>o.i===b.i),
  abrir(){capa.abrir({pulsa:espia,suelta:deja_,tecla:t=>{if(/^(Space|KeyE|Enter)/.test(t))espia()},levanta:deja_});M.desdeAqui();s.x0=K.p.x;s.z0=K.p.z;s.g0=K.rumbo},
  tecla:t=>capa.esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt
   if(s.fase==='va'){
    // Hasta la pared, y la frente contra los brazos.
    const d=hypot(s.x0-B.x,s.z0-B.z),T=max(.35,d/2.6),u=sv(t/T);p.x=mez(s.x0,B.x,u);p.z=mez(s.z0,B.z,u);if(t<T)K.anda(d/T,dt);K.rumbo+=vuelta(B.g-K.rumbo)*(1-exp(-10*dt))
    if(t>T+.55){s.fase='cuenta';s.t=0;s.reloj=-.18;K.rumbo=B.g;al.empieza()}}
   else if(s.fase==='cuenta'){
    K.rumbo=B.g;s.castigo=max(0,s.castigo-dt);s.mira=hacia(s.mira,s.pide?1:0,s.pide?9:13,dt)
    s.abierto=s.pide?(s.abierto||0)+dt:0;if(s.pide)para();if(s.abierto>.95)riñe()
    s.reloj+=dt
    if(s.reloj>T1&&s.n<10&&s.castigo<.45){s.reloj=0;const n=NUM[s.n++];capa.cuenta(n);M.sonar('xilo',{tono:2**(ESCALA[s.n-1]/12),fuerza:.5});M.sonar('cuenta',{fuerza:.5})}
    // Lo que se oye con los ojos cerrados, cada cosa por su lado.
    al.oye?.(dt,s)
    if(t>1.0)capa.esc.ensenaSi(s.pillo||s.mira>.5?null:'manten',dt,1.6)
    // La cabeza se vuelve hacia quien pase más cerca.
    const o=s.de||(s.pide?null:cerca()),b=o&&M.vecino(o.i),g=b?lim(vuelta(atan2(b.p.x-p.x,b.p.z-p.z)-B.g),-2.55,2.55):B.reojo;s.meta=hacia(s.meta,B.ciega!==0&&abs(g)<1?1.2*(g<0?-1:1):g,s.mira>.15?4:20,dt);s.giro=s.meta*sv(s.mira*1.15)
    K.guinada=B.g+s.giro
    if(s.n>=10&&s.reloj>T1+.25&&s.castigo<=0){s.fase='grita';s.t=0;capa.esc.pista(null);capa.cuenta('');capa.calla();s.grito=0;sigue();al.acaba?.()}}
   else{
    // «¡Quien no se haya escondido, tiempo ha tenido!»
    K.rumbo+=vuelta((B.hacia??B.g+PI)-K.rumbo)*(1-exp(-9*dt));if(s.grito<1){s.grito=1;M.gesto('yo','grita',2.1);M.dice('yo','¡Quien no se haya escondido…',{dur:1.05});M.sonar('esc:hojas',{fuerza:.3})}
    if(s.grito<2&&t>1.12){s.grito=2;M.dice('yo','…tiempo ha tenido!',{dur:1.0});M.sonar('palote')}
    if(t>2.15){s.fase='ya';K.guinada=M.despejado(p.x,p.z,K.rumbo,2.5);K.soltar();al.fin(s);return 'idle'}}
   const w=s.fase==='va'?sv((t-(s.fase==='va'?.25:0))/.5):s.fase==='cuenta'?1:1-sv(t/.2),cerrado=s.fase==='cuenta'?1-.985*sv(s.mira):s.fase==='va'?0:0
   s.p=s.fase==='cuenta'?hacia(s.p,cerrado,t<.4?9:15,dt):0;s.dentro=s.fase==='cuenta'
   capa.ojos(s.dentro?s.p:0,s.dentro?sv(s.mira*1.4)*.98:0)
   cara.cierra=.98*w;cara.contenta=.5*w;cara.aprieta=.2*w
   viste(M,w>.01?{sinCabeza:s.dentro,agacha:.05*w,inclina:.17*w,nuca:.16*w,cara,
    mano:k=>s.dentro?null:({k:w,x:k<0?-.075:.075,y:1.045,z:.300,rx:-2.5,rz:k*-1.05,forma:'abierta',fuera:1,alza:-.35,frente:.2})}:null)
   return 'idle'},
  encuadrar(q,dt){
   const alto=K.camera.aspect<1,p=K.p,y=M.suelo(B.x,B.z)
   if(s.dentro){K.player.root.visible=false;if(!s.corte){s.corte=true;M.ojoNuevo=true}const g=B.g+s.giro,o=.05;M.camara([p.x+sin(g)*o,y+1.06,p.z+cos(g)*o],[p.x+sin(g)*3,y+.98-.10*sv(s.mira),p.z+cos(g)*3],{fov:alto?74:62,dt,k:40});return}
   if(s.fase==='va'){const c=B.cam(alto),f=()=>M.camara(c.ojo,c.mira,{fov:c.fov,dt,k:4.5});if(s.toma)f();else{s.toma=1;toma(M,f)}return}
   if(!s.fuera){s.fuera=true;M.ojoNuevo=true}const c=B.grito(alto);M.camara(c.ojo,c.mira,{fov:c.fov-4*sv(s.t/2),dt,k:5})},
  cerrar(){capa.cerrar();viste(M,null);K.lente();if(s.fase!=='ya'){K.guinada=M.despejado(K.p.x,K.p.z,B.hacia??B.g+PI,2.5);deja()}}
 }
}
