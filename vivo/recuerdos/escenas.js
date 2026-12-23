// Una escena corta: se acerca y luego va un paso detrás de otro. Cada paso dice cuánto dura, qué hace
// el cuerpo, qué se oye y desde dónde se mira. La usan los tesoros y las dos piezas del cuento.
// Ver COMO-ANADIR.md, «Los recuerdos».
import * as T from 'three'
import {crearEscena} from '../escena.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI}=Math
export const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mz=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
// La mano, en una línea: dónde (a su izquierda, arriba, delante), cómo gira y qué forma tiene.
export const pose=(x,y,z,rx=0,ry=0,rz=0,forma='pinza',fuera=.8,alza=-.3)=>({k:1,x,y,z,rx,ry,rz,forma,fuera,alza})
// Lo mismo para las dos, en espejo.
export const dos=(x,y,z,rx=0,ry=0,rz=0,forma='pinza',fuera=.8,alza=-.3)=>s=>pose(s*x,y,z,rx,s*ry,s*rz,forma,fuera,alza)

// El cuerpo pasa de un gesto al siguiente sin saltos: cada número va a buscar al nuevo.
export function crearCuerpo(M){
 let a={},cara={},vista=null,pies=[{},{}];const manos=[{k:0},{k:0}]
 const acerca=(d,q,f)=>{for(const n of new Set([...Object.keys(d),...Object.keys(q)])){const v=q[n];if(typeof v==='number'||v===undefined){const x=mz(d[n]||0,v||0,f);if(abs(x)<1e-4&&!v)delete d[n];else d[n]=x}else d[n]=v}return d}
 return {
  // v: con cuánta prisa cambia, por segundo.
  pon(q,dt,v=15){const f=1-exp(-v*dt),{cara:c,mano,pies:p,vista:w,...r}=q||{};acerca(a,r,f);acerca(cara,c||{},f)
   vista=w?[mz(vista?.[0]||0,w[0],f),mz(vista?.[1]||0,w[1],f)]:null
   for(const s of [0,1]){const o=manos[s],n=mano?.(s?1:-1);if(n){const k=n.k??1;if(o.k<.04)Object.assign(o,n,{k:mz(o.k,k,f)});else{const {forma,...num}=n;acerca(o,{...num,k},f);o.k=max(.0001,o.k);o.forma=forma}}else o.k=mz(o.k,0,f);acerca(pies[s],p?.[s]||{},f)}
   M.cuerpo({...a,cara:{...cara},...(vista?{vista:[...vista]}:{}),pies:[{...pies[0]},{...pies[1]}],mano:s=>{const o=manos[s<0?0:1];return o.k>.004?o:null}})},
  quita(){a={};cara={};vista=null;pies=[{},{}];manos[0].k=manos[1].k=0;M.cuerpo(null)}}
}

// Una cosa llevada en las manos: va con las muñecas y gira con calma hacia donde se le pide. {de: 0|1 si es
// con una sola, x y z desde las manos (a su izquierda, arriba, delante) o `en` un punto del mundo, rx ry rz, k prisa}
const EY=new T.Vector3(0,1,0)
export function crearCarga(K,M,o){
 const a=new T.Vector3(),b=new T.Vector3(),va=new T.Vector3(),meta=new T.Vector3(),q=new T.Quaternion(),qr=new T.Quaternion(),qi=new T.Quaternion(),qm=new T.Quaternion(),e=new T.Euler();let puesta=false
 return {suelta(){puesta=false},get puesta(){return puesta},
  lleva({de=null,x=0,y=0,z=0,en=null,rx=0,ry=0,rz=0,k=12,kg=k}={},dt){
   M.mano('yo',de??0).getWorldPosition(a);if(de===null)a.lerp(M.mano('yo',1).getWorldPosition(b),.5)
   qr.setFromAxisAngle(EY,K.rumbo);qi.copy(qr).invert()
   if(!puesta){va.copy(o.position).sub(a).applyQuaternion(qi);q.copy(qi).multiply(o.quaternion);puesta=true}
   if(en)meta.copy(en).sub(a).applyQuaternion(qi);else meta.set(x,y,z)
   va.lerp(meta,1-exp(-k*dt));q.slerp(qm.setFromEuler(e.set(rx,ry,rz,'YXZ')),1-exp(-kg*dt))
   o.position.copy(va).applyQuaternion(qr).add(a);o.quaternion.copy(qr).multiply(q);o.updateMatrixWorld(true)}}
}
// El último paso de casi todo: por encima del hombro, a la mochila.
export const alSaco=(K,M,o,carga,{escala=1,al}={})=>({dur:.70,salta:9,v:17,entra(s){s.e0=o.scale.x},
 hace(t){const k=sv(t/.34);return {giro:-.30*k,inclina:.05*k,nuca:-.05,cara:{contenta:1.1,ceja:.3},mano:z=>z<0?pose(mz(-.13,-.15,k),mz(.98,1.20,k),mz(.26,-.10,k),mz(-1.6,-3.6,k),0,0,'cuenco',1,.4):null}},
 sigue(t,dt,s){carga.lleva({de:0,x:.06,y:.04,z:t<.30?.06:-.10,k:20},dt);const u=sv((t-.36)/.24);o.scale.setScalar(max(.001,s.e0*(1-u)));if(t>.40&&s.una('saco')){M.sonar('saco',{fuerza:.6});al?.(s)}}})

export function crearEscenas(K,M){
 let esc=null,va=null
 const cuerpo=crearCuerpo(M),w=new T.Vector3()
 // E: {x,z,g} dónde se pone y hacia dónde mira · pasos · estorba {x,z,r} (lo que hay que rodear) · fin(s,entera) al cerrar
 // Un paso: {dur | hasta(t,s), pide:'toca'|'manten', entra(s), hace(t,dt,s)→cuerpo, sigue(t,dt,s) con el cuerpo ya puesto,
 //           toma(t,s,alta)→{ojo,mira,fov,k}, corta (la cámara no viaja), v (prisa del cuerpo), salta (desde cuándo se puede saltar)}
 function corre(E){
  if(va||K.activo)return null
  esc||=crearEscena(K,{clase:'jRecuerdo',salir:()=>K.soltar()})
  const g=E.g,B={x:E.bx??E.x,z:E.bz??E.z,y:M.suelo(E.bx??E.x,E.bz??E.z)},s={t:0,T:0,g,mio:false,visto:{},E,
   // De la escena al mundo: a la izquierda de quien juega, arriba y delante.
   L:(x,y,z)=>[B.x+x*cos(g)+z*sin(g),B.y+y,B.z-x*sin(g)+z*cos(g)],
   una:c=>!s.visto[c]&&(s.visto[c]=true),suena:(id,o)=>M.sonar(id,o),
   // Quien juega, puesta en un punto de la escena (y a cuánto del suelo).
   pon(x,z,alto=0){const [X,,Z]=s.L(x,0,z);K.p.set(X,M.suelo(X,Z)+alto,Z)},
   // Ya es suyo: el dibujo sale volando desde donde está la cosa.
   coge(h,de){if(s.mio)return;s.mio=true;let q=null;if(de){w.copy(de).project(K.camera);q=[(w.x+1)/2*innerWidth,(1-w.y)/2*innerHeight]}K.recoger(h,{callada:true,desde:q})},
   sigue(){paso(n+1)},get alta(){return K.camera.aspect<1},get pulsado(){return esc.raton.abajo||Object.keys(esc.teclas).length>0},raton:esc.raton,teclas:esc.teclas}
  // El camino hasta su sitio, dando un rodeo si lo que se va a coger está en medio.
  const P=[[K.p.x,K.p.z]],X=E.x,Z=E.z,q=E.estorba;if(q){const [a,b]=P[0],dx=X-a,dz=Z-b,l=hypot(dx,dz)||1,u=((q.x-a)*dx+(q.z-b)*dz)/l,e=((q.x-a)*dz-(q.z-b)*dx)/l;if(u>.05&&u<l&&abs(e)<q.r){const f=(e>0?-1:1)*(q.r+.10);P.push([q.x+dz/l*f,q.z-dx/l*f])}}P.push([X,Z])
  const largo=P.slice(1).reduce((n,p,i)=>n+hypot(p[0]-P[i][0],p[1]-P[i][1]),0),llega=.10+largo/2.7
  const pasos=[{dur:llega,v:12,salta:9,toma:E.pasos[0].toma,hace(t){const u=sv(t/llega);let d=u*largo,i=1;for(;i<P.length-1;i++){const l=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=l)break;d-=l}const [a,b]=P[i-1],[c,e]=P[i],l=hypot(c-a,e-b),f=l?min(1,d/l):1,x=mz(a,c,f),z=mz(b,e,f);K.p.set(x,M.suelo(x,z),z);const h=l>.12&&u<.86?atan2(c-a,e-b):g;K.rumbo+=M.vuelta(h-K.rumbo)*(1-exp(-13*s.dt));if(largo>.1)K.anda(largo/llega*1.5*sin(PI*min(1,t/llega)),s.dt);return E.llegando?.(t,s)||null}},...E.pasos]
  let n=-1,fuera=false
  function paso(i){n=i;s.t=0;s.pulso=false;const p=pasos[n];if(!p){fuera=true;K.soltar();return}if(p.corta)M.ojoNuevo=true;p.entra?.(s)}
  E.empieza?.(s)
  const pulsa=()=>{const p=pasos[n];if(!p)return;if(p.pide){s.pulso=true;p.toca?.(s)}else if(s.t>(p.salta??.3))paso(n+1)}
  const motor=va={cine:true,despeja:E.despeja??1.2,escena:esc,s,get paso(){return pasos[n]},get n(){return n},tecla:e=>esc.tecla(e),
   avanzar(dt){s.dt=dt;s.t+=dt;s.T+=dt;const p=pasos[n];if(!p)return 'idle'
    if(n)K.rumbo+=M.vuelta((s.mira??g)-K.rumbo)*(1-exp(-12*dt));esc.ensenaSi(p.pide&&!p.calla?.(s)?p.pide:null,dt,p.tras??.7,p.con)
    cuerpo.pon(p.hace?.(s.t,dt,s),dt,p.v);E.tick?.(dt,s);if(pasos[n]===p&&(p.hasta?p.hasta(s.t,s):s.t>=p.dur))paso(n+1);return 'idle'},
   encuadrar(a,dt){const p=pasos[n]||pasos[pasos.length-1];p.sigue?.(s.t,dt,s);E.sigue?.(dt,s);let i=n;while(i>0&&!pasos[i]?.toma)i--;const c=pasos[i]?.toma?.(s.t,s,s.alta)
    // De camino, si el plano queda al otro lado, la cámara no le pasa por encima: la sigue desde donde estaba y corta al llegar.
    if(c&&!n){const [ax,,az]=M.ojo.toArray();s.tras??=llega>.42&&abs(M.vuelta(atan2(ax-B.x,az-B.z)-atan2(c.ojo[0]-B.x,c.ojo[2]-B.z)))>1.45?[ax,M.ojo.y,az]:0
     if(s.tras){if(s.t<llega*.62){const f=.16*sv(s.t/llega),[x,y,z]=s.tras;M.camara([mz(x,K.p.x,f),y-.25*f,mz(z,K.p.z,f)],[K.p.x,K.p.y+.95,K.p.z],{fov:46,dt,k:7});return}s.tras=0;M.ojoNuevo=true}}
    if(c)M.camara(c.ojo,c.mira,{fov:c.fov,dt,k:c.k??5})},
   cerrar(){va=null;esc.cerrar();cuerpo.quita();K.lente();K.p.y=M.suelo(K.p.x,K.p.z);E.fin?.(s,fuera)}}
  M.desdeAqui();K.motor(motor,'');esc.abrir({pulsa,tecla:c=>{if(['Space','Enter','KeyE'].includes(c))pulsa();else pasos[n]?.pulsaTecla?.(c,s)}});paso(0);return s}
 return {corre,get va(){return va},limpiar(){if(va)K.soltar()}}
}
