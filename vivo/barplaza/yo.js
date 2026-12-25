// El cuerpo de quien juega dentro del bar: a dónde va cada mano (en las medidas del local), cómo anda y cómo se sienta.
import * as T from 'three'
import {AGARRES} from '../../figura.js'
const {sin,cos,PI,min,max,exp,atan2,hypot}=Math,lim=(v,a,b)=>max(a,min(b,v)),suave=u=>(u=lim(u,0,1))*u*(3-2*u),vuelta=a=>atan2(sin(a),cos(a))
// Cómo se pone la mano para cada cosa: a dónde van los dedos y a dónde mira la palma (x, hacia la otra mano), lo que hay
// de la muñeca a lo que se toca y el grueso de la palma. Cada forma de figura.js viene mirando a un sitio: `NACE` dice a cuál.
const NACE={reposo:s=>[[0,-1,0],[-s,0,0]],frente:()=>[[0,0,1],[0,-1,0]],poste:s=>[[0,0,1],[-s,0,0]],cuenco:()=>[[0,0,1],[0,1,0]],plato:s=>[[-s,0,0],[0,1,0]]}
const marco=(f,n)=>{const F=new T.Vector3(...f).normalize(),N=new T.Vector3(...n);N.addScaledVector(F,-N.dot(F)).normalize();return new T.Matrix4().makeBasis(F,N,new T.Vector3().crossVectors(F,N))}
const mano=(forma,f,n,lejos=.072,hondo=.022)=>{const giros=[],toca=[];for(const s of [-1,1]){const [f0,n0]=NACE[AGARRES[forma]?.giro||'reposo'](s);giros.push(new T.Quaternion().setFromRotationMatrix(marco([-s*f[0],f[1],f[2]],[-s*n[0],n[1],n[2]]).multiply(marco(f0,n0).transpose())));toca.push(new T.Vector3(...f0).multiplyScalar(lejos).addScaledVector(new T.Vector3(...n0),hondo))}return {forma,giros,toca}}
export const MANO={
 vaso:mano('vaso',[.20,-.05,1],[1,.02,-.20],.058,.026),barra:mano('reposo',[.16,-.05,1],[.05,-1,-.05],.060,.018),agarra:mano('barra',[.10,-.30,.95],[0,-.95,-.30],.072,.020),
 pinza:mano('pinza',[.35,-.55,.75],[.40,-.70,-.60],.100,.018),indice:mano('indice',[.04,.02,1],[.30,-.95,0],.128,.004),pan:mano('borde',[.70,.10,.72],[.60,-.10,-.60],.088,.022),
 alto:mano('abierta',[-.25,1,.10],[0,-.10,1],.085,0),frente:mano('abierta',[.85,.45,-.05],[-.05,0,-1],.066,.022),cara:mano('abierta',[.05,1,-.10],[1,0,-.20],.070,.020),bajo:mano('cuenco',[.15,.05,1],[0,1,-.05],.070,.022),ficha:mano('pinza',[.24,.92,.30],[.10,-.24,.95],.098,.020),naipe:mano('pinza',[.42,.80,.42],[.10,.42,-.90],.056,.016),bolsa:mano('abierta',[.10,.80,.58],[1,-.05,-.15],.076,.016),lado:mano('pinza',[.86,.10,.42],[.38,-.30,-.86],.092,.016)}
export function crearYo(X){
 const {K,M}=X,H=[-1,1].map(s=>({s,k:0,K:0,x:0,y:0,z:0,giro:new T.Quaternion(),rx:-1.4,ry:0,rz:0,forma:'reposo',fuera:.63,alza:-.72,frente:-.44,q:[0,0,0],t:1,dur:.2,de:[0,0,0],alto:0,meta:null,g:MANO.barra}))
 const E={inclina:0,giro:0,ladea:0,lado:0,fondo:0,nuca:0,vuelve:0,tuerce:0,agacha:0,salto:0,bascula:0,cadera:0},C={contenta:0,ceja:0,risa:0,cierra:0,aprieta:0,hincha:0,saca:0,pasma:0,tuerce:0,sesga:0,bizca:0,bosteza:0,redonda:0},Q={...E},D={...C},enc={cara:{},mano:s=>{const h=H[s<0?0:1];return h.k>.002?h:null}}
 const o={H,Q,D,E,C,k:9,vista:null,pies:null,firme:0,swing:0,sinMochila:false,sinCabeza:false,vuelco:0,eje:.8,sube:0,
  // Una mano a un punto del local; `meta` puede ser una función que lo vaya dando.
  lleva(s,meta,g='barra',{dur=.2,alto=0,fuera,alza,frente}={}){const h=H[s];h.meta=meta;h.g=typeof g==='string'?MANO[g]:g;h.de[0]=h.x;h.de[1]=h.y;h.de[2]=h.z;h.t=h.k<.05?1:0;h.dur=dur;h.alto=alto;h.K=1;h.fuera=fuera??.70;h.alza=alza??-.62;h.frente=frente??-.44;return o},
  baja(s){H[s].K=0;return o},bajaTodo(){H[0].K=H[1].K=0;return o},
  // Dónde queda cogido lo que lleva la mano (en las medidas del local).
  tick(dt){
   const k=1-exp(-o.k*dt);for(const n in E){E[n]+=(Q[n]-E[n])*k;enc[n]=E[n]}for(const n in C){C[n]+=(D[n]-C[n])*(1-exp(-10*dt));enc.cara[n]=C[n]}
   // Labios en «o», para una pajita o para soplar. El tarareo es lo que redondea la boca, pero va y viene: se le quita el vaivén.
   enc.cara.tararea=C.redonda<.01?0:C.redonda*1.6/(.55+.45*sin(K.t*3.1))
   const g=X.rumboBar(0),hu=K.rumbo-g,c=cos(hu),s0=sin(hu),[u0,v0]=X.desdeBar(K.p.x,K.p.z)
   for(const h of H){h.k+=(h.K-h.k)*(1-exp(-(h.K?14:8)*dt));if(h.k<.003){h.k=0;continue}const m=h.g;if(h.meta){const q=typeof h.meta==='function'?h.meta(dt):h.meta;if(q){h.q[0]=q[0];h.q[1]=q[1];h.q[2]=q[2]}}
    const l=h.s<0?0:1;if(h.k<.06&&h.t>=1)h.giro.copy(m.giros[l]);else h.giro.slerp(m.giros[l],1-exp(-15*dt));e0.setFromQuaternion(h.giro,'YXZ');h.rx=e0.x;h.ry=e0.y;h.rz=e0.z
    // Lo que se toca está delante de la muñeca, por donde van los dedos y por donde mira la palma.
    F.copy(m.toca[l]).applyQuaternion(h.giro);const du=h.q[0]-u0,dv=h.q[2]-v0,x=du*c-dv*s0-F.x,z=du*s0+dv*c-F.z,y=h.q[1]-K.p.y-F.y
    h.t=min(1,h.t+dt/max(.01,h.dur));const u=suave(h.t);h.x=h.de[0]+(x-h.de[0])*u;h.y=h.de[1]+(y-h.de[1])*u+h.alto*4*u*(1-u);h.z=h.de[2]+(z-h.de[2])*u;h.forma=m.forma
    // Volcada de cabeza, las manos siguen yendo a donde se les dice: se deshace el vuelco.
    if(o.vuelco){const v=o.vuelco,c1=cos(v),s1=sin(v),y1=h.y-o.sube-o.eje+o.eje*c1,z1=h.z+o.eje*s1;h.y=y1*c1+z1*s1;h.z=z1*c1-y1*s1;e0.setFromQuaternion(qv.setFromAxisAngle(EX,-v).multiply(h.giro),'YXZ');h.rx=e0.x;h.ry=e0.y;h.rz=e0.z}}
   {const w=typeof o.vista==='function'?o.vista():o.vista;enc.vista=w?M.vista(...X.W(w,v3).toArray()):undefined}enc.pies=o.pies;enc.firme=o.firme;enc.sinMochila=o.sinMochila;enc.sinCabeza=o.sinCabeza;enc.vuelco=o.vuelco||undefined;enc.eje=o.eje;enc.sube=o.sube;K.motion.encargo=enc},
  // Andar mandado hasta un punto del local. Devuelve true al llegar.
  anda(u,v,dt,vel=1.7){const [x,z]=X.enBar(u,v),dx=x-K.p.x,dz=z-K.p.z,d=hypot(dx,dz);if(d<.04)return true;const l=min(d,min(vel,max(.5,d*4))*dt);K.p.x+=dx/d*l;K.p.z+=dz/d*l;K.p.y+=(M.suelo(K.p.x,K.p.z)-K.p.y)*(1-exp(-18*dt));K.rumbo+=vuelta(atan2(dx,dz)-K.rumbo)*(1-exp(-10*dt));K.anda(l/dt,dt);return false},
  // La mochila, apoyada en el suelo de un saltito. Devuelve la malla para poder quitarla al levantarse.
  sueltaMochila([u,v],g){const m=M.mochila();if(!m)return null;const [x,z]=X.enBar(u,v),y1=M.suelo(x,z)+.005,r=X.rumboBar(g),x0=K.p.x,z0=K.p.z,y0=K.p.y+.45;m.rotation.set(0,r,0);M.anima(.42,w=>{m.position.set(x0+(x-x0)*w,y0+(y1-y0)*w*w+.18*sin(PI*w),z0+(z-z0)*w);m.rotation.set(-.10*w,r,.35*sin(PI*w))},()=>X.suena('saco',[u,.3,v],{fuerza:.8}));return m},
  gira(g,dt,k=8){K.rumbo+=vuelta(X.rumboBar(g)-K.rumbo)*(1-exp(-k*dt))},
  limpia(){for(const n in E){E[n]=Q[n]=0}for(const n in C)C[n]=D[n]=0;for(const h of H){h.k=h.K=0;h.meta=null;h.t=1}o.vista=null;o.pies=null;o.firme=0;o.sinMochila=o.sinCabeza=false;o.vuelco=o.sube=0;M.cuerpo(null);K.motion.seatMix=undefined;K.motion.swing=0}}
 const v3=new T.Vector3(),F=new T.Vector3(),e0=new T.Euler(),qv=new T.Quaternion(),EX=new T.Vector3(1,0,0)
 return o
}
