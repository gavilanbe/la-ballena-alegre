// Lo que comparten los puestos del súper: medidas, curvas y cuentas de pantalla.
import * as T from 'three'
export {Muelle} from '../miembros.js'
export const {PI,sin,cos,tan,atan,atan2,min,max,abs,exp,hypot,floor,ceil,round,sqrt,random,sign}=Math
export const sat=u=>u<0?0:u>1?1:u,suave=u=>(u=sat(u))*u*(3-2*u),mez=(a,b,u)=>a+(b-a)*u,lim=(v,a,b)=>max(a,min(b,v))
// Llega deprisa y frena; coge carrerilla; se pasa un poco y vuelve.
export const frena=u=>1-(1-sat(u))**3,arranca=u=>sat(u)**2.4,pasa=(u,k=1.4)=>{u=sat(u)-1;return 1+(k+1)*u*u*u+k*u*u}
export const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),entre=(a,b)=>a+(b-a)*random()
// Al azar; pero si son frases, la que hace más que no se oye: nadie dice dos veces seguidas lo mismo.
const oidas=new Map();let turno=0
export const elige=l=>{const n=l.length,i=random()*n|0;let s=l[i];if(n<2||typeof s!=='string')return s;let v=1/0;for(let k=0;k<n;k++){const f=l[(i+k)%n],c=oidas.get(f)||0;if(c<v){v=c;s=f}}oidas.set(s,++turno);return s}
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// Azar que da siempre lo mismo para la misma cosa: así cada lata está torcida igual que ayer.
export const fijo=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)}
// Una textura dibujada con un lienzo.
export function lienzo(w,h,pinta){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.g=g;t.pinta=(...a)=>{g.save();pinta?.(g,w,h,...a);g.restore();t.needsUpdate=true;return t};if(pinta)t.pinta();return t}
export const texto=(g,s,x,y,tam,color,{giro=0,borde='',ancho=1e4,tipo='Rotulo,Arial',peso=900,ali='center'}={})=>{g.save();g.translate(x,y);g.rotate(giro);g.font=`${peso} ${tam}px ${tipo}`;g.textAlign=ali;g.textBaseline='middle';const w=g.measureText(s).width;if(w>ancho)g.scale(ancho/w,ancho/w);if(borde){g.lineJoin='round';g.lineWidth=tam*.24;g.strokeStyle=borde;g.strokeText(s,0,0)}g.fillStyle=color;g.fillText(s,0,0);g.restore()}
