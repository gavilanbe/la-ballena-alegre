// Las manos, la cámara, el dedo y el tiempo del autoservicio. Todo en metros del local (medidas.js):
// aquí es donde se pasa al mundo y al cuerpo de quien juega.
import * as T from 'three'
import {ang,RUMBO,SUELO} from './medidas.js'
const {min,max,abs,exp,hypot,sin,cos,tan,PI}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cA=cos(ang),sA=sin(ang)
export const mundo=(x,y,z,o=V())=>o.set(280.4+x*cA-z*sA,y,375.6+x*sA+z*cA)
export const local=(v,o=V())=>{const x=v.x-280.4,z=v.z-375.6;return o.set(x*cA+z*sA,v.y,z*cA-x*sA)}
// Dónde cae el agarre de cada forma de mano, visto desde la muñeca derecha (la izquierda, en espejo):
// con `toma`, lo que se pide es que las yemas estén en ese sitio, y no la muñeca.
const AGARRE={pinza:[.032,-.036,.078],borde:[.030,-.036,.074],indice:[.041,-.002,.111],barra:[.010,-.030,.066],aro:[.036,-.040,.075],vaso:[.052,.012,.070],palo:[.030,.010,.066],cuchara:[.030,.024,.070],cuenco:[0,.030,.080],plato:[.100,.017,.005],abierta:[.012,-.060,.010],puño:[.033,-.075,.020],libre:[.012,-.060,.010]},eT=new T.Euler(),vT=new T.Vector3()
const curva=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),EJES=['x','y','z']
// El brazo como un muelle sin rebote: arranca, corre y frena. `pegada` ya no se queda atrás de su sitio; si acaba
// de cambiar de idea, solo recorre lo que le faltaba. Así una mano nunca salta de un lado a otro.
export function alcanza(m,o,pegada,w,dt){if(!pegada||m.era!==m.quiere){m.d.copy(m.p).sub(o);m.era=m.quiere}const e=exp(-w*dt);for(const a of EJES){const t=(m.w[a]+w*m.d[a])*dt;m.d[a]=(m.d[a]+t)*e;m.w[a]=(m.w[a]-w*t)*e;m.p[a]=o[a]+m.d[a]}}

// ── Guiones ── Cada escena es un generador: `yield` espera un cuadro y devuelve los segundos que han pasado.
export function*espera(s){while(s>0)s-=yield}
export function*hasta(f,s=1e9){while(!f()&&s>0)s-=yield}
export function*durante(s,f){let t=0;f(0,0);while(t<s){const dt=yield;t+=dt;f(min(1,t/s),dt)}}

export function crearMando(K,M,escena){
 // ── El tiempo ──
 let hilos=[]
 const T0={guion(g){const h={g,vivo:true,mata(){if(h.vivo){h.vivo=false;g.return()}}};hilos.push(h);const r=g.next(0);if(r.done)h.vivo=false;return h},
  corre(dt){const L=hilos;for(const h of L)if(h.vivo&&h.g.next(dt).done)h.vivo=false;hilos=hilos.filter(h=>h.vivo)},
  mataTodo(){const L=hilos;hilos=[];for(const h of L)h.mata()}}
 // ── Las manos ── 0 la derecha, 1 la izquierda. `quiere`: un sitio, o una función que lo diga en cada cuadro.
 const manos=[0,1].map(i=>({i,p:V(),d:V(),w:V(),a:V(),era:null,k:0,t:0,quiere:null,v:15,q:{x:0,y:0,z:0,f:'libre',rx:0,ry:0,rz:0},sale:{k:0,x:0,y:0,z:0,rx:0,ry:0,rz:0,forma:'libre',fuera:.9,alza:-.6,goma:3}}))
 const yo={x:0,z:0,g:-PI/2,y:SUELO},w=V(),w2=V(),cam={ojo:V(),foco:V(),aOjo:V(),aFoco:V(),fov:60,aFov:60,k:4,vmax:2.05,golpe:0,t:0,corte:true,cabeceo:0}
 const cuerpo={sinCabeza:true,sinMochila:true,inclina:0,giro:0,ladea:0,fondo:0,cadera:0,agacha:0,nuca:0,vuelve:0,cara:{},vista:null,pies:null,
  mano(s){const m=manos[s<0?0:1];if(m.k<.004)return null;return m.sale}}
 function lleva(m,dt){
  const o=typeof m.quiere==='function'?m.quiere():m.quiere
  if(!o){m.era=null;m.k=max(0,m.k-dt*5.5);if(m.k<=0)return}else{
   if(m.k<=0){const a=yo.g,l=m.i?.20:-.20;m.p.set(yo.x+cos(a)*l+sin(a)*.22,yo.y+.62,yo.z-sin(a)*l+cos(a)*.22);m.w.set(0,0,0);m.era=null;m.t=o.toma?1:0;m.a.fromArray(AGARRE[o.f||'libre']);m.sale.goma=o.goma??4.4}m.t+=((o.toma?1:0)-m.t)*(1-exp(-16*dt))
   m.k=min(1,m.k+dt*(o.fija?9:5.5));const pegada=o.fija&&m.k>.98;alcanza(m,o,pegada,pegada?30:(o.v||m.v)*1.35,dt)
   const g=1-exp(-13*dt),q=m.q;q.rx+=((o.rx||0)-q.rx)*g;q.ry+=((o.ry||0)-q.ry)*g;q.rz+=((o.rz||0)-q.rz)*g;q.f=o.f||'libre';m.sale.fuera+=((o.fuera??.9)-m.sale.fuera)*g;m.sale.alza+=((o.alza??-.6)-m.sale.alza)*g;m.sale.goma+=((o.goma??4.4)-m.sale.goma)*g}
  mundo(m.p.x,m.p.y,m.p.z,w);const [x,y,z]=M.enMi(w.x,w.y,w.z),s=m.sale;let ax=0,ay=0,az=0;m.a.lerp(vT.fromArray(AGARRE[m.q.f]),1-exp(-18*dt));if(m.t>.001){const a=m.a;vT.set(m.i?-a.x:a.x,a.y,a.z).multiplyScalar(m.t).applyEuler(eT.set(m.q.rx,m.q.ry,m.q.rz,'YXZ'));ax=vT.x;ay=vT.y;az=vT.z}s.k=curva(m.k);s.x=x-ax;s.y=y-ay;s.z=z-az;s.rx=m.q.rx;s.ry=m.q.ry;s.rz=m.q.rz;s.forma=m.q.f}
 // ── Muelles: lo que se posa se aplasta y vuelve ──
 let muelles=[];const tras=new Set()
 const mando={...T0,manos,yo,cam,cuerpo,escena,mundo,local,
  // La mano `i` va a un sitio del local. null: la suelta.
  mano(i,q){manos[i].quiere=q},suelta(){manos[0].quiere=manos[1].quiere=null},
  // Dónde está la mano y a cuánto le queda de su sitio.
  en:i=>manos[i].p,falta(i){const m=manos[i],o=typeof m.quiere==='function'?m.quiere():m.quiere;return o?hypot(o.x-m.p.x,o.y-m.p.y,o.z-m.p.z)+(m.k<.95?1:0):0},
  *lleva(i,q,cerca=.012,tope=.8){manos[i].quiere=q;yield;yield*hasta(()=>mando.falta(i)<cerca,tope)},
  pon(x,z,g){yo.x=x;yo.z=z;if(g!=null)yo.g=g},
  aplasta(o,v=1,{k=520,c=15,x=.45}={}){let m=muelles.find(m=>m.o===o);if(!m)muelles.push(m={o,e:o.scale.clone(),s:0,v:0});m.v-=2.4*v;m.K=k;m.C=c;m.X=x},
  mueve(dt){for(const m of muelles){const n=Math.ceil(dt*120)||1,h=dt/n;for(let i=0;i<n;i++){m.v+=(-m.K*m.s-m.C*m.v)*h;m.s+=m.v*h}const q=1-m.X*m.s;m.o.scale.set(m.e.x*q,m.e.y*(1+m.s),m.e.z*q);if(abs(m.s)+abs(m.v)*.05<.001){m.o.scale.copy(m.e);m.fin=true}}if(muelles.length)muelles=muelles.filter(m=>!m.fin)},
  // ── La cámara ── `corte`: de golpe, y en ese mismo cuadro el pelo está quieto y las manos vacías, abajo. Si no, llega sin pasar de `vmax`, que es lo que aguanta la lente sin desvanecer lo cercano.
  mira(ojo,foco,{fov=62,k=4,corte=false,vmax=2.05}={}){cam.aOjo.set(...ojo);cam.aFoco.set(...foco);cam.aFov=fov;cam.k=k;cam.vmax=vmax;if(corte){cam.corte=true;K.player.figura.peinado.reset();for(const m of manos)if(!m.quiere)m.k=0}},
  tiembla(v=1){if(!K.prefs.quieto)cam.golpe=min(1.6,cam.golpe+v)},
  encuadra(dt){const C=K.camera
   if(cam.corte){cam.ojo.copy(cam.aOjo);cam.foco.copy(cam.aFoco);cam.fov=cam.aFov;cam.corte=false;M.corte=K.t}else{const u=1-exp(-cam.k*dt);w.copy(cam.aOjo).sub(cam.ojo).multiplyScalar(u);const l=w.length(),t=cam.vmax*dt;if(l>t)w.multiplyScalar(t/l);cam.ojo.add(w);cam.foco.lerp(cam.aFoco,1-exp(-cam.k*1.25*dt));cam.fov+=(cam.aFov-cam.fov)*u}
   cam.t+=dt;cam.golpe=max(0,cam.golpe-dt*(1.2+cam.golpe*7));const g=cam.golpe,b=K.prefs.quieto?0:1
   mundo(cam.ojo.x,cam.ojo.y+b*(.0016*sin(cam.t*1.3)+cam.cabeceo)+g*.010*sin(cam.t*61),cam.ojo.z,M.ojo);mundo(cam.foco.x+b*.004*sin(cam.t*.7),cam.foco.y+g*.016*sin(cam.t*47+1),cam.foco.z+b*.004*sin(cam.t*.53),M.foco)
   C.position.copy(M.ojo);C.lookAt(M.foco);if(abs(C.fov-cam.fov)>.004){C.fov=cam.fov;C.updateProjectionMatrix()}M.zoom=C.fov;M.ojoNuevo=false},
  // ── El dedo ── Qué cosa hay debajo. Cada una: {p:()=>[x,y,z] o x,y,z, r metros, …}
  px(x,y,z,r=.1){const C=K.camera;mundo(x,y,z,w);w2.copy(w).applyMatrix4(C.matrixWorldInverse);const d=-w2.z;if(d<.05)return null;w.project(C);return {x:w.x,y:w.y,r:r/(d*tan(C.fov*PI/360)),d}},
  debajo(cosas,raton,margen=.05){let m=null,n=1e9;const a=innerWidth/innerHeight;for(const c of cosas){if(c.si&&!c.si())continue;const p=c.p?c.p():[c.x,c.y,c.z],q=mando.px(p[0],p[1],p[2],c.r||.1);if(!q)continue;const d=hypot((q.x-raton.x)*a,q.y-raton.y)-q.r-margen*(raton.tactil?1.8:1);if(d<0&&d+(c.prio||0)<n){n=d+(c.prio||0);m=c}}return m},
  // Cuántos metros son, a la distancia `d` de la lente, un movimiento de una pantalla de ancho.
  ancho(d){return 2*d*tan(K.camera.fov*PI/360)*innerWidth/innerHeight},
  // Un paso de todo: manos, muelles y cuerpo. `K.p` acaba donde diga `yo`.
  // Lo que va en la mano se coloca cuando la mano ya está en su sitio de este cuadro.
  pega(f){tras.add(f);return ()=>tras.delete(f)},
  avanza(dt){T0.corre(dt);mando.mueve(dt);mundo(yo.x,yo.y,yo.z,w);K.p.x=w.x;K.p.y=w.y;K.p.z=w.z;K.rumbo=yo.g+RUMBO;for(const m of manos)lleva(m,dt);for(const f of tras)f();M.cuerpo(cuerpo)},
  cierra(){T0.mataTodo();tras.clear();for(const m of muelles)m.o.scale.copy(m.e);muelles=[];for(const m of manos){m.quiere=null;m.k=0}Object.assign(cuerpo,{sinCabeza:true,inclina:0,giro:0,ladea:0,fondo:0,cadera:0,agacha:0,nuca:0,vuelve:0,tuerce:0,vista:null,pies:null});for(const k in cuerpo.cara)cuerpo.cara[k]=0;cam.cabeceo=cam.golpe=0;yo.y=SUELO;M.cuerpo(null)}
 }
 return mando}
