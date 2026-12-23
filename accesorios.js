// Agrupa piezas de colores en una sola malla: cometas, cubos, ajuares, recados y demás trastos del camping.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {deshace} from './luz-personas.js'
const {PI}=Math
const perfiles=new Map()
const esmalte=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.18})
esmalte.onBeforeCompile=deshace
function fundir(nombre,dibujar){
 if(perfiles.has(nombre))return perfiles.get(nombre)
 const pos=[],nrm=[],rgb=[],caras=[],c=new T.Color(),up=new T.Vector3(0,1,0)
 const sumar=(g,h,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
  if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  const {position:p,normal:n}=g.attributes,off=pos.length/3
  pos.push(...p.array);nrm.push(...n.array)
   c.set(h)
  for(let i=0;i<p.count;i++)rgb.push(c.r,c.g,c.b)
  const ix=g.index
  for(let i=0;i<(ix?.count??p.count);i++)caras.push(off+(ix?ix.getX(i):i))
 }
 const tubo=(h,r,a,b,k=8)=>{
  const d=new T.Vector3(...a),e=new T.Vector3(...b),v=e.clone().sub(d),u=d.lerp(e,.5)
  const g=new T.CylinderGeometry(r,r,v.length(),k)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  sumar(g,h,u.x,u.y,u.z)
 }
 const curva=(h,r,ps,k=7)=>{
  const path=new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p)))
  sumar(new T.TubeGeometry(path,ps.length*2,r,k),h)
 }
 const caja=(h,x,y,z,w,a,l,r=0,u=0,v=0,wz=0)=>sumar(r?new RoundedBoxGeometry(w,a,l,1,r):new T.BoxGeometry(w,a,l),h,x,y,z,u,v,wz)
 const bola=(h,x,y,z,rx,ry=rx,rz=rx)=>sumar(new T.SphereGeometry(1,12,7).scale(rx,ry,rz),h,x,y,z)
 const aro=(h,x,y,z,r,d,k=8,N=40)=>sumar(new T.TorusGeometry(r,d,k,N),h,x,y,z,0,PI/2)
 dibujar({sumar,tubo,curva,caja,bola,aro})
 const g=new T.BufferGeometry()
 for(const [key,value] of [['position',pos],['normal',nrm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(value,3))
 g.setIndex(caras)
 perfiles.set(nombre,g)
 return g
}
export const geometriaAccesorio=fundir
export {esmalte}
