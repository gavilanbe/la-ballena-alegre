// Alguien del bar: anda por su pasillo, mira, habla y lleva cada mano a un punto de la barra con su peso.
// Todo va en las medidas del local; las manos cuentan desde la muñeca.
import * as T from 'three'
import {crearExtra} from '../../extras.js'
import {contact} from '../../mundo.js'
import {SUELO} from '../../barplaza-planta.js'
const {sin,cos,atan2,hypot,exp,min,max,abs,PI}=Math,lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,k)=>a+(b-a)*k,suave=u=>(u=lim(u,0,1))*u*(3-2*u),vuelta=a=>atan2(sin(a),cos(a))
// Cómo coge cada cosa: hacia dónde van los dedos, hacia dónde mira la palma (x, hacia su lado) y cuánto cierra.
export const GARRA={
 vaso:{f:[-.10,-.05,1],n:[-1,0,-.12],agarre:.74},mesa:{f:[-.10,-.12,1],n:[0,-1,-.10],agarre:.06},pano:{f:[-.15,-.42,.9],n:[0,-.9,-.35],agarre:.42},
 alza:{f:[0,1,.12],n:[0,-.1,1],agarre:.08},bajo:{f:[0,.10,1],n:[0,1,-.10],agarre:.72},pinza:{f:[-.18,-.62,.78],n:[-.25,-.75,-.62],agarre:.70,indice:.35},
 dedo:{f:[-.05,.02,1],n:[0,-1,0],agarre:.92,indice:1},puno:{f:[-.25,-.2,.95],n:[-.55,-.8,-.1],agarre:1},palo:{f:[-.35,-.25,.9],n:[-.75,-.65,0],agarre:.95},abierta:{f:[.25,.95,.18],n:[-.1,-.05,1],agarre:0,abre:.8},cadera:{f:[-.65,-.45,-.4],n:[-.8,0,-.5],agarre:.35}}
export function crearPersona(K,M,G,{i,ficha,nombre,u,v,g=0,vel=1.15}){
 const a=crearExtra(i,ficha),r=a.root;r.name=nombre;r.rotation.y=g;r.position.set(u,SUELO,v);G.add(r);r.traverse(m=>{m.castShadow=false});K.sombrea?.(r,true)
 const mancha=contact(G,.95);mancha.name='Contacto · bar';mancha.position.set(u,SUELO+.006,v)
 const P=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),cab=new T.Vector3(),p=[0,0,0],f=[0,0,0],n=[0,0,0]
 const mano=s=>({s,w:0,W:0,P:new T.Vector3(),de:new T.Vector3(),F:new T.Vector3(0,-1,0),N:new T.Vector3(0,0,-1),t:1,dur:.3,alto:0,meta:null,garra:GARRA.mesa,ag:.2,polo:[.75,-.70,-.40],listo:false})
 const h=[mano(-1),mano(1)],C={tx:0,ty:0,tz:0,hx:0,hy:0,hz:0,baja:0,fondo:0,lado:0,salto:0,cadera:0,talones:0},cara={contenta:.35,ceja:0,risa:0,cierra:0,aprieta:0,hincha:0,sesga:0,tuerce:0,pasma:0}
 const pose={speed:0,walked:0,grounded:true,action:'idle',lookYaw:0,lookPitch:0,detalle:0,ocupada:[0,0],manosFuera:true}
 const o={a,r,i,nombre,u,v,g,G:g,vel,y:SUELO,h,q:{...C},k:7,cara,ruta:null,mirar:null,pose,boca:{p:new T.Vector3(),eyes:.06,i},dicho:null,anda:false,t:7*i%11,silla:null,sentado:0,pie:0,oculto:false,debe:0,d:0,carga:[null,null],
  // Un punto del local visto desde sus pies: a su izquierda, arriba y delante.
  enMi(q,out=P){const x=q[0]-r.position.x,z=q[2]-r.position.z,c=cos(o.g),s=sin(o.g);return out.set(x*c-z*s,q[1]-o.y,x*s+z*c)},
  // Lleva una mano (0 derecha, 1 izquierda) a un punto o a lo que devuelva una función. `alto`: el arco que hace.
  lleva(s,meta,garra='mesa',{dur=.32,alto=0,polo,ya=false}={}){const m=h[s];m.meta=meta;m.garra=typeof garra==='string'?GARRA[garra]:garra;m.de.copy(m.P);if(!m.listo||m.w<.05){a.manos[s].getWorldPosition(cab);r.worldToLocal(cab).multiplyScalar(1);m.de.copy(cab);m.listo=true}m.t=ya?1:0;m.dur=dur;m.alto=alto;m.W=1;if(polo)m.polo=polo;else m.polo=[.75,-.70,-.40];return o},
  // Lo mismo, con el objeto que hay que coger: la muñeca se queda detrás de él.
  coge(s,q,garra='vaso',op){const g=GARRA[garra];return o.lleva(s,()=>{const w=typeof q==='function'?q():q,k=s?1:-1,c=cos(o.g),e=sin(o.g),x=k*g.f[0]*.062+k*g.n[0]*.030,z=g.f[2]*.062+g.n[2]*.030,y=g.f[1]*.062+g.n[1]*.030;tmp[0]=w[0]-(x*c+z*e);tmp[1]=w[1]-y;tmp[2]=w[2]-(z*c-x*e);return tmp},garra,op)},
  baja(s,ya){h[s].W=0;if(ya)h[s].w=0;return o},get llego(){return !o.ruta},llegaMano:s=>h[s].t>=1,
  // Algo que se queda en la mano. De pie (un vaso) va con su eje hacia el pulgar.
  enMano(s,m,{lejos=.066,hondo=.034,alto=0,pie=true,giro}={}){const k=s?1:-1;a.manos[s].add(m);m.position.set(-k*alto,-lejos,-hondo);m.rotation.set(0,0,0);if(giro)m.rotation.set(...giro);else if(pie)m.rotation.z=k*PI/2;return m},
  // Algo cogido por un punto que está a `alto` de su base. No se tuerce con la muñeca: se inclina lo que diga `giro` [cabeceo, rumbo, ladeo].
  sostiene(s,obj,{alto=.07,giro=[0,0,0],suelto=false}={}){if(obj.parent!==G)G.add(obj);o.carga[s]={obj,alto,giro,suelto};obj.visible=true;return o.carga[s]},
  deja(s,q,ry){const c=o.carga[s];o.carga[s]=null;if(c&&q){c.obj.position.set(q[0],q[1],q[2]);c.obj.rotation.set(0,ry??c.obj.rotation.y,0)}return c?.obj},
  va(u,v,g){const L=hypot(u-o.u,v-o.v);if(L<.02){o.G=g??o.G;o.ruta=null;return o}o.ruta={u,v,g:g??o.G,L};return o},
  gira(g){o.G=g;return o},
  // Si juegas a otra cosa con su propia cámara (dibujar junto al tocón), lo del bar no se cuela por el borde de la pantalla.
  di(texto,op={}){if(K.activo&&(M.local?.lejos||0)>4)return o;o.dicho=M.dice(o.boca,texto,op);return o},calla(){M.calla(o.boca);o.dicho=null},gesto(n,d){a.director.forzar(n,d);return o},
  tick,limpia(){o.carga[0]=o.carga[1]=null;for(const m of h){m.w=m.W=0;m.listo=false;m.meta=null;m.t=1}for(const k in C)C[k]=0;o.q={...C};o.ruta=null;o.mirar=null;o.calla()}}
 const tmp=[0,0,0],Q0={...C}
 pose.hace=(c,t,dt,J)=>{
  for(const k in C)c[k]+=C[k];for(const k in cara)c[k]=(c[k]||0)+cara[k]
  for(const m of h){if(m.w<.004)continue;const s=m.s,x=m.garra;p[0]=m.P.x;p[1]=m.P.y;p[2]=m.P.z;m.F.toArray(f);m.N.toArray(n);c.enRaiz(s,suave(m.w),p,f,n,m.polo,{agarre:m.ag,abre:x.abre||0,indice:x.indice||0,estira:.10})}
  o.hace?.(c,t,dt,J)}
 function tick(dt,cam){
  // De lejos se mueve a saltos más largos, y si desde donde se mira no asoma, casi nada.
  o.debe+=dt;if(o.debe<(!G.visible?.2:o.d>20?.045:o.d>12?.03:0))return;dt=o.debe;o.debe=0
  o.t+=dt;let andado=0,vel=0
  if(o.ruta){const q=o.ruta,dx=q.u-o.u,dz=q.v-o.v,d=hypot(dx,dz),lado=q.L<.62;vel=min(o.vel*(lado?.62:1),max(.25,d*3.4));const l=min(d,vel*dt);if(d<.012){o.u=q.u;o.v=q.v;o.G=q.g;o.ruta=null}else{o.u+=dx/d*l;o.v+=dz/d*l;andado=l;if(!lado&&d>.22){o.G=atan2(dx,dz)}else o.G=q.g}if(lado){andado=0;vel=0}}
  o.g+=vuelta(o.G-o.g)*(1-exp(-(o.kg||9)*dt));r.rotation.y=o.g;r.position.set(o.u,o.y,o.v);mancha.position.set(o.u,(o.suelo??SUELO)+.006,o.v);mancha.visible=r.visible
  const k=1-exp(-o.k*dt);for(const n in C)C[n]+=((o.q[n]||0)-C[n])*k
  for(const m of h){m.w+=(m.W-m.w)*(1-exp(-(m.W?11:6)*dt));if(!m.meta||m.w<.002)continue
   m.t=min(1,m.t+dt/max(.01,m.dur));const u=suave(m.t),q=typeof m.meta==='function'?m.meta(dt):m.meta;o.enMi(q,F);m.P.lerpVectors(m.de,F,u);m.P.y+=m.alto*4*u*(1-u)
   const kk=1-exp(-14*dt),g=m.garra;F.set(m.s*g.f[0],g.f[1],g.f[2]).normalize();N.set(m.s*g.n[0],g.n[1],g.n[2]).normalize();if(!m.fijo){m.F.lerp(F,kk).normalize();m.N.lerp(N,kk).normalize()}m.ag+=((m.aprieta??g.agarre)-m.ag)*kk}
  // La vista: un punto del local, o al frente.
  let yaw=0,cab_=0;if(o.mirar){const q=typeof o.mirar==='function'?o.mirar():o.mirar;if(q){o.enMi(q,F);yaw=lim(atan2(F.x,F.z),-1.35,1.35);cab_=lim(-atan2(F.y-a.altura,hypot(F.x,F.z)),-.5,.6)}}
  pose.lookYaw=yaw;pose.lookPitch=cab_;pose.speed=vel;pose.walked=andado;pose.ocupada[0]=h[0].w;pose.ocupada[1]=h[1].w
  const d=o.dicho,habla=d&&d.t>0&&d.t<d.dur-.4;if(d&&d.t>=d.dur)o.dicho=null;pose.action=habla?'talk':'idle'
  if(o.silla!=null){pose.silla=o.silla;pose.sentado=o.sentado;pose.suelo=o.pie}else{pose.silla=undefined;pose.sentado=undefined;pose.suelo=undefined}
  pose.sereno=o.sereno??(o.silla!=null||h[0].w>.2||h[1].w>.2)
  a.cabeza.getWorldPosition(cab);const D=cam?cam.position.distanceTo(cab):4;pose.detalle=D<9?1:D<14?.4:0;o.d=D
  a.update(o.t,dt,pose);o.boca.p.copy(cab)
  // Lo que lleva cogido va donde está de verdad la mano, no donde se le ha pedido.
  for(const s of [0,1]){const c=o.carga[s];if(!c)continue;const g=h[s].garra,k=s?1:-1,co=cos(o.g),si=sin(o.g),x=k*(g.f[0]*.062+g.n[0]*.030),z=g.f[2]*.062+g.n[2]*.030;G.worldToLocal(a.manos[s].getWorldPosition(F));F.x+=x*co+z*si;F.y+=g.f[1]*.062+g.n[1]*.030;F.z+=z*co-x*si
   c.obj.rotation.set(c.giro[0],o.g+c.giro[1],c.giro[2],'YXZ');N.set(0,c.alto,0).applyQuaternion(c.obj.quaternion);c.obj.position.copy(F).sub(N)}}
 return o
}
