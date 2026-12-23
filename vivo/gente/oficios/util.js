// Herramientas de los oficios: andar hasta un sitio, agarrar un palo con las manos, agacharse.
import * as T from 'three'
const {hypot,atan2,max,min,sin,cos,PI}=Math
export const lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),mez=(a,b,f)=>a+(b-a)*f
// Sube de a a b, se queda y baja de c a d.
export const pulso=(u,a,b,c,d)=>sv((u-a)/(b-a))*(1-sv((u-c)/(d-c)))
// Andar o correr hasta un punto, mirando a donde haga falta: también de lado y hacia atrás.
export function ve(o,x,z,v,dt,rumbo,G){
 const q=o.p,dx=x-q.x,dz=z-q.z,d=hypot(dx,dz),r=o.actor.root.rotation,quiere=d<.05?0:min(v,.35+d*4.5);o.vel=(o.vel||0)+lim(quiere-(o.vel||0),-14*dt,11*dt);const k=min(d,o.vel*dt)
 if(d>1e-4){q.x+=dx/d*k;q.z+=dz/d*k}o.pose.walked=k;o.pose.speed=G.hacia(o.pose.speed,k/max(1e-4,dt),12,dt)
 const w=lim(G.vuelta((rumbo??(d>.2?atan2(dx,dz):r.y))-r.y)*8,-7,7);r.y=G.vuelta(r.y+w*dt);o.pose.turn=w;q.y=G.M.suelo(q.x,q.z);return d}
// De metros en el suelo del sitio (x a su izquierda, z delante) a metros del mundo.
export const alMundo=(q,x,z)=>[q.x+x*cos(q.a)+z*sin(q.a),q.z-x*sin(q.a)+z*cos(q.a)]
const ARRIBA=new T.Vector3(0,1,0),S=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),p=[0,0,0],f=[0,0,0],n=[0,0,0]
// Un palo cuya punta de abajo está en `a` y mira hacia `b`: metros desde los pies.
export function palo(m,a,b){S.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();m.position.set(a[0],a[1],a[2]);m.quaternion.setFromUnitVectors(ARRIBA,S)}
// La mano que lo agarra a `u` metros de `a`. `hacia`: a dónde apuntan los dedos antes de cerrarse.
export function agarra(c,s,w,a,b,u,hacia=[0,0,1],polo=[1,-.5,-.4],o={agarre:.95,estira:.10}){
 S.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();F.set(hacia[0],hacia[1],hacia[2]);F.addScaledVector(S,-F.dot(S)).normalize();N.crossVectors(S,F).multiplyScalar(s<0?1:-1)
 p[0]=a[0]+S.x*u-F.x*.066-N.x*.030;p[1]=a[1]+S.y*u-F.y*.066-N.y*.030;p[2]=a[2]+S.z*u-F.z*.066-N.z*.030;f[0]=F.x;f[1]=F.y;f[2]=F.z;n[0]=N.x;n[1]=N.y;n[2]=N.z;c.enRaiz(s,w,p,f,n,polo,o)}
// Doblar las rodillas para coger algo del suelo.
export function agacha(c,k){if(k<=.001)return;c.baja+=.215*k;c.fondo-=.075*k;c.tx+=.55*k;c.hx-=.12*k;for(const s of [-1,1])c.pie(s,min(1,k*1.6),{x:.026*k,z:(s>0?.070:-.060)*k,punta:s<0?.52*k:0,gira:.20*k})}
