// Lee anahi.bin: mallas, pesos y relieve de la cara que esculpe escultura/esculpir.mjs.
import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
let hecho=null,vestuario=null
function abrir(id){
 const nodo=document.getElementById(id),texto=atob(nodo.textContent.trim()),z=new Uint8Array(texto.length)
 for(let i=0;i<texto.length;i++)z[i]=texto.charCodeAt(i)
 nodo.textContent=''
 const u=unzlibSync(z),largo=new DataView(u.buffer,u.byteOffset).getUint32(0,true)
 const cab=JSON.parse(new TextDecoder().decode(u.subarray(4,4+largo))),base=u.byteOffset+Math.ceil((4+largo)/4)*4
 const lee=([o,n],Tipo)=>new Tipo(u.buffer,base+o,n)
 const filas=([o,n],k,esc)=>{const a=lee([o,n],Int16Array),r=new Float32Array(n),m=n/k;for(let e=0;e<k;e++){let s=0;for(let i=0;i<m;i++){s+=a[e*m+i];r[i*k+e]=s/esc}}return r}
 const sueltas=(q,k,Tipo,f=v=>v,Sale=Tipo)=>{const a=lee(q,Tipo),r=new Sale(a.length),m=a.length/k;for(let e=0;e<k;e++)for(let i=0;i<m;i++)r[i*k+e]=f(a[e*m+i]);return r}
 const octa=q=>{const o=sueltas(q,2,Int8Array),r=new Float32Array(o.length*1.5)
  for(let i=0;i<o.length/2;i++){let x=o[i*2]/127,y=o[i*2+1]/127;const zz=1-Math.abs(x)-Math.abs(y);if(zz<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}const l=Math.hypot(x,y,zz)||1;r[i*3]=x/l;r[i*3+1]=y/l;r[i*3+2]=zz/l}
  return r}
 const mallas={},c=new T.Color()
 for(const [n,m] of Object.entries(cab.mapa)){
  if(n==='cara')continue
  const g=new T.BufferGeometry(),A=(k,a,t,norm=false)=>g.setAttribute(k,new T.BufferAttribute(a,t,norm))
  A('position',filas(m.p,3,m.esc),3);A('normal',octa(m.n),3);A('dato',filas(m.d,3,m.esc),3)
  A('skinWeight',sueltas(m.w,4,Uint8Array,v=>v/31,Float32Array),4);A('skinIndex',sueltas(m.b,4,Uint8Array),4)
  A('sombra',Float32Array.from(lee(m.s,Uint8Array),v=>v/63),1)
  const col=new Float32Array(m.nv*3),tipo=new Uint8Array(m.nv);let k=0
  for(const [cuantos,t,color] of m.z){c.set(color);for(let i=0;i<cuantos;i++,k++){tipo[k]=t;col[k*3]=c.r;col[k*3+1]=c.g;col[k*3+2]=c.b}}
  if(m.c){const v=lee(m.c,Uint8Array);for(let i=0;i<m.nv;i++)col[i*3]=col[i*3+1]=col[i*3+2]=v[i]/255}
  A('color',col,3);A('tipo',Float32Array.from(tipo),1);if(m.g)A('hebra',octa(m.g),3)
  const d=lee(m.i,m.corto?Int16Array:Int32Array),I=new Uint32Array(d.length);let alto=0
  for(let i=0;i<d.length;i++){const v=alto-d[i];I[i]=v;if(v===alto)alto++}
  g.setIndex(new T.BufferAttribute(I,1));g.userData.zonas=m.r;g.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),1.6)
  mallas[n]=g
 }
 return {cab,lee,mallas}
}
// El vestuario de los vecinos y del personaje propio: su «color» es una ranura de la paleta.
export function datosGente(){
 if(!vestuario){const {cab,mallas}=abrir('gente-malla');vestuario={huesos:cab.huesos,mallas,ranuras:Object.fromEntries(Object.entries(cab.mapa).map(([n,m])=>[n,m.z]))}}
 return vestuario
}
export function datosAnahi(){
 if(hecho)return hecho
 const {cab,lee,mallas}=abrir('anahi-malla')
 // Relieve de la cara, con interpolación cúbica: lo recorren párpados y labios.
 const k=cab.mapa.cara,d=lee(k.z,Int16Array),Z=new Float32Array(d.length),S=Float32Array.from(lee(k.s,Uint8Array),v=>v/255)
 for(let i=0,s=0;i<d.length;i++){s+=d[i];Z[i]=s/16000}
 // Mantener la precisión original de los pesos de interpolación (Float32)
 // sin escribir y releer una tabla por cada punto de párpados y labios.
 const {fround}=Math,nx=k.nx
 function cara(x,y){
  let u=(x-k.x0)/k.h,v=(y-k.y0)/k.h;u=Math.max(1,Math.min(nx-2.001,u));v=Math.max(1,Math.min(k.ny-2.001,v))
  const i=u|0,j=v|0
  u-=i;v-=j
  const a=u*u,b=a*u,c=v*v,d=c*v
  const p=fround(-.5*b+a-.5*u),q=fround(1.5*b-2.5*a+1),r=fround(-1.5*b+2*a+.5*u),s=fround(.5*b-.5*a)
  let f=(j-1)*nx+i-1
  let z=fround(-.5*d+c-.5*v)*(p*Z[f]+q*Z[f+1]+r*Z[f+2]+s*Z[f+3]);f+=nx
  z+=fround(1.5*d-2.5*c+1)*(p*Z[f]+q*Z[f+1]+r*Z[f+2]+s*Z[f+3]);f+=nx
  z+=fround(-1.5*d+2*c+.5*v)*(p*Z[f]+q*Z[f+1]+r*Z[f+2]+s*Z[f+3]);f+=nx
  return z+fround(.5*d-.5*c)*(p*Z[f]+q*Z[f+1]+r*Z[f+2]+s*Z[f+3])
 }
 function oscuro(x,y){
  const u=Math.max(0,Math.min(k.nx-1.001,(x-k.x0)/k.h)),v=Math.max(0,Math.min(k.ny-1.001,(y-k.y0)/k.h)),i=u|0,j=v|0,a=u-i,b=v-j,f=j*k.nx+i
  return (S[f]*(1-a)+S[f+1]*a)*(1-b)+(S[f+k.nx]*(1-a)+S[f+k.nx+1]*a)*b
 }
 return hecho={huesos:cab.huesos,pelo:cab.pelo,mallas,cara,oscuro}
}
