import * as T from 'three'
import {cota,xmin,xmax,zmin,zmax,paso} from './relieve.js'

// Cortes comunes a las capas de grava, tierra, caminos y setos. Al compartir
// también la diagonal, una rodada delgada no se entierra en mitad de la curva.
const eps=1e-8
const eje=(p,k)=>k===2?p.x+p.z:k?p.z:p.x
function cortar(poly,k,t){
 const bajo=[],alto=[]
 let a=poly[poly.length-1],s=eje(a,k)-t
 for(let b of poly){
  let d=eje(b,k)-t
  if(s< -eps&&d>eps||d< -eps&&s>eps){
   let v=a.clone().lerp(b,s/(s-d))
   bajo.push(v);alto.push(v)
  }
  if(d<=eps)bajo.push(b)
  if(d>=-eps)alto.push(b)
  a=b;s=d
 }
 return [bajo,alto]
}
function lote(){
 const pos=[],nivel=[],rgb=[],idx=[]
 let color
 function cara(poly,c){
  if(c?.isColor)color=c
  if(poly.length<3)return
  const n=nivel.length
  for(const p of poly){
   pos.push(p.x,p.y+cota(p.x,p.z),p.z)
   nivel.push(p.y)
   rgb.push(color.r,color.g,color.b)
  }
  for(let i=2;i<poly.length;i++)idx.push(n,n+i-1,n+i)
 }
 function dividir(poly,k=0){
  if(poly.length<3)return
  let a=Infinity,b=-Infinity
  for(const v of poly){
   let d=eje(v,k);a=Math.min(a,d);b=Math.max(b,d)
  }
  const lo=k===2?xmin+zmin:k?zmin:xmin
  const hi=k===2?xmax+zmax:k?zmax:xmax
  if(b<=lo+eps||a>=hi-eps){cara(poly);return}
  const siguiente=k===2?cara:dividir
  let t=Math.max(lo,paso*(Math.floor((a+eps)/paso)+1))
  for(;t<b-eps&&t<=hi;t+=paso){
   const [u,v]=cortar(poly,k,t)
   if(t===lo)cara(u)
   else siguiente(u,k+1)
   poly=v
   if(t===hi){cara(poly);return}
  }
  siguiente(poly,k+1)
 }
 function incluir(geo,m,c,fuera){
  // Los grandes polígonos del camping no deben extender el volumen de
  // visibilidad de la cuesta a toda la escena. El resto va en otro lote.
  const limites=[[0,xmin,true],[0,xmax,false],[1,zmin,true],[1,zmax,false]]
  const att=geo.attributes.position,arr=geo.index?.array
  const vertices=Array.from({length:att.count},(_,i)=>new T.Vector3().fromBufferAttribute(att,i).applyMatrix4(m))
  color=c
  const n=arr?arr.length:vertices.length
  for(let j=0;j<n;j+=3){
   let tri=arr?[vertices[arr[j]],vertices[arr[j+1]],vertices[arr[j+2]]]:vertices.slice(j,j+3)
   if(fuera)for(const [e,t,bajo] of limites){
    const cortes=cortar(tri,e,t)
    fuera.cara(cortes[bajo?0:1],c)
    tri=cortes[bajo?1:0]
    if(tri.length<3)break
   }
   if(tri.length>=3)dividir(tri)
  }
 }
 function cerrar(){
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.setAttribute('nivelLocal',new T.Float32BufferAttribute(nivel,1))
  shape.setIndex(idx);shape.computeVertexNormals()
  return {shape,m:[new T.Matrix4()],c:[new T.Color(0xffffff)]}
 }
 return {incluir,cerrar,cara}
}
export function modelarTerreno(parts){
 const nombre='Relieve · salida del parque hacia Poniente'
 if(parts[nombre])return
 const suelo=lote(),fuera=lote(),setos=lote(),bounds=new T.Box3()
 for(const [zona,shapes] of Object.entries(parts)){
  const seto=zona.startsWith('Setos de poniente')
  for(const [g,l] of Object.entries(shapes)){
   // base0 queda por debajo del relleno de todo el recinto.
   if(g==='base0')continue
   const firme=g.startsWith('base')||((g==='box'||g==='round')&&
     (seto||/^(Caminos|Suelo de las parcelas|Poniente · antenas)/.test(zona)))
   if(firme&&!l.shape.boundingBox)l.shape.computeBoundingBox()
   let keep=0
   for(let i=0;i<l.m.length;i++){
    const m=l.m[i],a=m.elements
    if(firme){
     bounds.copy(l.shape.boundingBox).applyMatrix4(m)
     if((seto||bounds.max.y<.2)&&bounds.max.x>xmin&&bounds.min.x<xmax&&bounds.max.z>zmin&&bounds.min.z<zmax){
      (seto?setos:suelo).incluir(l.shape,m,l.c[i],g.startsWith("base")?fuera:null)
      continue
     }
    }
    a[13]+=cota(a[12],a[14])
    if(keep<i){l.m[keep]=m;l.c[keep]=l.c[i]}
    keep++
   }
   l.m.length=l.c.length=keep
  }
 }
 parts[nombre]={basePoniente:suelo.cerrar(),setoPoniente:setos.cerrar()}
 parts['Terreno y playa'].baseExterior=fuera.cerrar()
}
