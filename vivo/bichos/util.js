// Lo que comparten todos los cuerpos de bichos: curvas, colores y patas.
import * as T from 'three'
const {sin,cos,min,max,abs,PI,exp,sqrt,pow,hypot,atan2}=Math
export const TAU=2*PI,vuelta=a=>atan2(sin(a),cos(a)),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
export const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mz=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v))
export const fr=x=>x-Math.floor(x),ruido=(a,b)=>fr(sin(a*127.1+b*311.7)*43758.5)
const c1=new T.Color(),c2=new T.Color()
export const mezcla=(a,b,k)=>'#'+c1.set(a).lerp(c2.set(b),lim(k,0,1)).getHexString(T.SRGBColorSpace)
// Lomo y barriga: 1 arriba, -1 abajo; costado: 1 a los lados.
export const lomo=a=>sin(a),costado=a=>abs(cos(a))
// Un punto girado alrededor de otro: guiñada, cabeceo y ladeo.
export function gira(o,[x,y,z],g,h=0,l=0){const cl=cos(l),sl=sin(l);let X=x*cl-y*sl,Y=x*sl+y*cl;const ch=cos(h),sh=sin(h),Z=z*ch-Y*sh;Y=Y*ch+z*sh;const cg=cos(g),sg=sin(g);return [o[0]+X*cg+Z*sg,o[1]+Y,o[2]+Z*cg-X*sg]}
export const con=(p,a,b,c)=>[p[0],p[1],p[2],a,b??a,c??b??a]
// Rodilla entre cadera y pie: se dobla hacia (dx,dy,dz).
export const codo=(a,b,k,dx,dy,dz)=>[(a[0]+b[0])/2+dx*k,(a[1]+b[1])/2+dy*k,(a[2]+b[2])/2+dz*k]
// El pie de quien anda: apoyado medio ciclo y en el aire el otro medio.
export const pisa=(f,largo,alto,apoyo=.6)=>{f=fr(f);if(f<apoyo){const u=f/apoyo;return [mz(largo/2,-largo/2,u),0]}const u=(f-apoyo)/(1-apoyo);return [mz(-largo/2,largo/2,sv(u)),alto*sin(PI*u)]}
// La mancha que hace en el suelo lo que está apoyado.
let sombraMat=null,sombraGeo=null
export function sombraBlanda(r){if(!sombraMat){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#0000008c');g.addColorStop(.45,'#00000054');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);sombraMat=new T.MeshBasicMaterial({map:t,color:0x000000,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4})}
  const m=new T.Mesh(sombraGeo||=new T.PlaneGeometry(1,1).rotateX(-PI/2),sombraMat);m.renderOrder=2;m.scale.set(r*2.0,1,r*2.0);m.name='Sombra de bicho';return m}
