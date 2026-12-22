import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {sin,cos,PI,hypot,min,max,abs,pow,sign}=Math,tau=2*PI

// Herramientas para modelar loza y grifería: secciones que se van cosiendo una
// tras otra. `luz` guarda por vértice cuánta claridad llega a cada recoveco.

// Cada anillo es una lista de puntos [x,y,z] con la misma cantidad de puntos.
export function forrar(anillos,luces=[],{abierto=false}={}){
 const n=anillos[0].length,p=[],l=[],ix=[]
 anillos.forEach((a,i)=>{
  for(const v of a){p.push(...v);l.push(luces[i]??1)}
  if(!i)return
  for(let j=0;j<n-(abierto?1:0);j++){
   const u=i*n+j,v=i*n+(j+1)%n
   ix.push(u-n,u,v,v,v-n,u-n)
  }
 })
 return geometria(p,ix,l)
}
export function geometria(p,ix,l){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 if(l)g.setAttribute('luz',new T.Float32BufferAttribute(l,1))
 g.setIndex(ix);return g
}
// Junta varias piezas en una, cada una colocada con su matriz.
export function unir(...piezas){
 const p=[],l=[],ix=[],v=new T.Vector3()
 for(const [g,m,k=1] of piezas.map(q=>Array.isArray(q)?q:[q])){
  const n=p.length/3,a=g.attributes.position,b=g.attributes.luz
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);if(m)v.applyMatrix4(m);p.push(v.x,v.y,v.z);l.push((b?b.getX(i):1)*k)}
  if(g.index)for(const i of g.index.array)ix.push(n+i);else for(let i=0;i<a.count;i++)ix.push(n+i)
 }
 return geometria(p,ix,l)
}
export const poner=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz))

// Perfil de revolución [radio, altura]. Un tercer valor 1 marca un canto vivo:
// se repite el punto para que la luz no lo redondee.
export function torno(perfil,n=20,luces){
 const filas=[],l=[]
 perfil.forEach(([r,y,vivo],i)=>{
  for(let k=0;k<(vivo?2:1);k++){filas.push(Array.from({length:n},(_,j)=>[r*cos(j/n*tau),y,r*sin(j/n*tau)]));l.push(luces?.[i]??1)}
 })
 const g=forrar(filas,l)
 // Entre las dos copias de un canto vivo no hay cara.
 if(perfil.some(q=>q[2])){
  const ix=[];let f=0
  perfil.forEach(([,,vivo],i)=>{
   if(i){for(let j=0;j<n;j++){const u=f*n+j,v=f*n+(j+1)%n;ix.push(u-n,u,v,v,v-n,u-n)}}
   f+=vivo?2:1
  })
  g.setIndex(ix)
 }
 return g
}
// Tubo de grosor variable a lo largo de una curva suave por `puntos`.
export function tubo(puntos,radios,{tramos=18,lados=12,tapa=true}={}){
 const c=new T.CatmullRomCurve3(puntos.map(p=>new T.Vector3(...p)),false,'centripetal'),m=c.computeFrenetFrames(tramos,false)
 const filas=[],q=new T.Vector3()
 for(let i=0;i<=tramos;i++){
  const u=i/tramos,k=u*(radios.length-1),a=Math.floor(min(k,radios.length-1.001)),r=radios[a]+(radios[a+1]-radios[a])*(k-a)
  c.getPointAt(u,q)
  filas.push(Array.from({length:lados},(_,j)=>{const s=sin(j/lados*tau)*r,t=cos(j/lados*tau)*r,N=m.normals[i],B=m.binormals[i];return [q.x+N.x*t+B.x*s,q.y+N.y*t+B.y*s,q.z+N.z*t+B.z*s]}))
 }
 if(tapa)for(const [i,orden] of [[0,'unshift'],[tramos,'push']]){c.getPointAt(i/tramos,q);filas[orden](Array.from({length:lados},()=>[q.x,q.y,q.z]))}
 return forrar(filas)
}
// Rectángulo o elipse según el exponente: 2 es una elipse, 8 casi un rectángulo.
export const superelipse=(a,b,p,ang)=>{const c=cos(ang),s=sin(ang),r=pow(pow(abs(c)/a,p)+pow(abs(s)/b,p),-1/p);return [r*c,r*s]}
// Caja con los cantos matados.
export function cajon(w,h,d,r=.01,n=2){
 const g=new RoundedBoxGeometry(w,h,d,n,r);g.deleteAttribute('uv');g.deleteAttribute('normal')
 return mergeVertices(g,1e-5)
}
