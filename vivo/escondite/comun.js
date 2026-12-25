// Cuentas que comparten todas las piezas del escondite.
import {Vector3} from 'three'
export const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,floor,round,sqrt}=Math
export const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,sv=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,vuelta=a=>atan2(sin(a),cos(a))
export const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),elige=l=>l[random()*l.length|0]
// Sube y baja: 0 fuera de [a,d], 1 entre b y c.
export const pulso=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
// Baraja sin tocar la lista que le dan.
export const baraja=L=>{const q=[...L];for(let i=q.length-1;i>0;i--){const k=random()*(i+1)|0;[q[i],q[k]]=[q[k],q[i]]}return q}
// Al jugar se deja la mochila apoyada en la base: todo lo que se le pide al cuerpo va sin ella.
let suelta=false;export const sueltaMochila=v=>{suelta=v},viste=(M,o)=>{if(suelta){o||={};o.sinMochila=true}M.cuerpo(o)}
// Al tomar la cámara: si entre donde está y donde va hay una pared o una columna, corta en vez de atravesarla.
export const toma=(M,pinta)=>{const C=M.K.camera,p=C.position,x=p.x,y=p.y,z=p.z,o=M.ojo.clone(),f=M.foco.clone(),l=M.zoom;M.ojoNuevo=true;pinta();if(hypot(p.x-x,p.z-z)<9&&M.seVe(p.x,p.z,p.y-M.suelo(p.x,p.z),.13,{x,y:y-1.12,z})){M.ojo.copy(o);M.foco.copy(f);M.zoom=l;M.ojoNuevo=false;pinta()}}
// Suelta una postura entera: fundida, o de un corte cuando el plano también corta.
export const desmonta=(b,corta=false)=>{b.pose.tardaPostura=corta?.001:undefined;b.pose.postura=null}
// Dentro del cubo la cabeza llena el hueco: aunque el cuerpo se balancee, no se sale del eje.
const EJE=new Vector3();export const centra=(M,i,x,z)=>{const p=M.vecino(i).p,h=M.cabezaDe(i);h.updateWorldMatrix(true,false);h.localToWorld(EJE.set(0,.16,0));const ax=x-EJE.x,az=z-EJE.z;if(ax*ax+az*az<.2){p.x=x+lim(p.x-x+.35*ax,-.16,.16);p.z=z+lim(p.z-z+.35*az,-.16,.16)}}
// En los sitios estrechos la cabeza (k) y el cuerpo (e) encogen un pelín, y ni los rizos ni la barriga atraviesan nada. Sin más, vuelven a los suyos.
const TALLA=new Map();export const testa=(M,i,k=1,e=1)=>{const h=M.cabezaDe(i),R=M.vecino(i).actor.root.scale;if(!TALLA.has(i))TALLA.set(i,[h.scale.x,R.x]);const [c,r]=TALLA.get(i);h.scale.setScalar(c*k);R.set(r*e,r,r*e)}
