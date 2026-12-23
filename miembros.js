// Brazos y piernas de dos huesos, y las manos que se apoyan en algo.
// Todo se resuelve en el espacio del padre de la articulación.
import * as T from 'three'
const {acos,atan2,sqrt,max,min,abs,sin,cos}=Math
const V=()=>new T.Vector3(),D=V(),u=V(),e=V(),f=V(),X=V(),Y=V(),Z=V(),M=new T.Matrix4(),EJE_Y=new T.Vector3(0,1,0)
const Q=()=>new T.Quaternion(),q1=Q(),q2=Q(),UNO=Q(),lim=(v,a,b)=>max(a,min(b,v))
export const EJE_X=new T.Vector3(1,0,0)
// cierra: 1 en el codo (el antebrazo va hacia delante) y -1 en la rodilla.
export function alcanzar(qa,qb,desde,meta,polo,a,b,cierra){
 D.subVectors(meta,desde);const d=D.length();if(d<1e-5)D.set(0,-1,0);else D.divideScalar(d)
 const l=lim(d,abs(a-b)+.014,(a+b)*.9985),cb=lim((a*a+l*l-b*b)/(2*a*l),-1,1),sb=sqrt(1-cb*cb)
 e.copy(polo).addScaledVector(D,-polo.dot(D));if(e.lengthSq()<1e-7)e.set(0,0,1).addScaledVector(D,-D.z);e.normalize()
 u.copy(D).multiplyScalar(cb).addScaledVector(e,sb)
 f.copy(D).multiplyScalar(l).addScaledVector(u,-a).divideScalar(b)
 const c=lim(u.dot(f),-1,1),s=sqrt(max(0,1-c*c))
 Y.copy(u).negate()
 if(s>1e-3){if(cierra>0)Z.copy(f).addScaledVector(u,-c);else Z.copy(u).multiplyScalar(c).sub(f);Z.divideScalar(s)}else Z.copy(e).multiplyScalar(-cierra)
 X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);qa.setFromRotationMatrix(M.makeBasis(X,Y,Z));qb.setFromAxisAngle(EJE_X,-cierra*acos(c))
 return d-l
}
// Orientación de una mano: hacia dónde van los dedos y hacia dónde mira la palma.
export function palma(q,s,dedos,mira){
 Y.copy(dedos).normalize().negate();X.copy(mira).multiplyScalar(-s);X.addScaledVector(Y,-X.dot(Y));if(X.lengthSq()<1e-7)X.set(1,0,0).addScaledVector(Y,-Y.x)
 X.normalize();Z.crossVectors(X,Y);return q.setFromRotationMatrix(M.makeBasis(X,Y,Z))
}
export const torcion=q=>{let a=2*atan2(q.y,q.w);return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a}
// Una muñeca no se dobla más de lo que da: se recorta el quiebro y el giro por separado.
export function muneca(q,quiebro=1.12,giro=1.75){
 const t=torcion(q);q1.setFromAxisAngle(EJE_Y,t);q2.copy(q).multiply(q1.invert());if(q2.w<0)q2.set(-q2.x,-q2.y,-q2.z,-q2.w)
 const a=2*acos(min(1,q2.w));if(a>quiebro)q2.slerp(UNO,1-quiebro/a)
 return q.copy(q2).multiply(q1.setFromAxisAngle(EJE_Y,lim(t,-giro,giro)))
}
// Muelle con masa: llega, se pasa un poco y se asienta.
export class Muelle{
 constructor(x=0,w=12,z=.6){this.x=x;this.v=0;this.w=w;this.z=z}
 va(meta,dt,w=this.w,z=this.z){let n=max(1,Math.ceil(dt*w*1.7));const h=dt/n;while(n--){this.v+=(w*w*(meta-this.x)-2*z*w*this.v)*h;this.x+=this.v*h}return this.x}
 pon(x){this.x=x;this.v=0}
}
// Ruido suave de tres ondas sin periodo común.
export const soplo=(t,k)=>.5*sin(t*.83+k*1.7)+.32*sin(t*1.37+k*2.9)+.18*sin(t*2.61+k*4.3)
