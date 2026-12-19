import * as T from 'three'
import {alpha} from './escenario.js'
// Efectos efímeros para el baile. Fuera de la verbena la cercha queda desnuda.
export function verbena(scene){
 const g=new T.Group()
 g.rotation.y=-alpha;g.position.set(221.4,0,405.44);g.visible=false;scene.add(g)
 const {sin,cos,PI}=Math, m=new T.Object3D(),color=new T.Color()
 const colores=[0xf83e4f,0xffcb43,0x24cfb9,0x4783ec,0xff7c39,0xff6ebc]
 function inst(geo,n,mat={}){
  const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial(mat),n)
  mesh.frustumCulled=false;g.add(mesh);return mesh
 }
 const luz=inst(new T.SphereGeometry(1,8,6),25)
 const discos=inst(new T.CircleGeometry(1,20),9,{transparent:true,opacity:.32,depthWrite:false})
 const motas=inst(new T.PlaneGeometry(1,1),122,{side:T.DoubleSide})
 const tira=[new T.Vector3(-4.4,4.77,-2.548),new T.Vector3(0,4.21,-2.548),new T.Vector3(4.4,4.77,-2.548)]
 const curva=new T.CatmullRomCurve3(tira)
 g.add(new T.Mesh(new T.TubeGeometry(curva,36,.015,4,false),new T.MeshBasicMaterial({color:0x344143})))
 const origenes=Array.from({length:25},(_,j)=>curva.getPointAt(j/24))
 for(let i=0;i<motas.count;i++)motas.setColorAt(i,color.setHex(colores[i%6]))
 for(let i=0;i<9;i++)discos.setColorAt(i,color.setHex(colores[i%6]))
 for(let i=0;i<25;i++)luz.setColorAt(i,color.setHex(colores[i%6]))
 return a=>{
  g.visible=a?.type==='dance'
  if(!g.visible)return
  const t=a.t,r=t/.307
  m.rotation.set(0,0,0)
  for(let i=0;i<25;i++){
   let size=.079+.019*cos(PI*r-i*1.16)
   m.position.copy(origenes[i]);m.position.y-=.068
   m.scale.set(size,size*1.292,size);m.updateMatrix();luz.setMatrixAt(i,m.matrix)
  }
  luz.instanceMatrix.needsUpdate=true
  m.rotation.set(-PI/2,0,0)
  for(let i=0;i<9;i++){
   let d=.55+.23*cos(i*1.1-r*PI/1.5)
   m.position.set(-3.85+.956*i+.12*cos(t+i),1.302+.001*i,-1.23+.72*sin(2*t+i*1.3))
   m.scale.set(d*1.15,d,1);m.updateMatrix();discos.setMatrixAt(i,m.matrix)
  }
  discos.instanceMatrix.needsUpdate=true
  for(let i=0;i<motas.count;i++){
   const k=i*.618033%1,u=(t*.515+k)%1,h=4.151-3.15*u+.134*cos(t*3+i)
   const size=.083*Math.min(1,u*7,(1-u)*7,t*2,(a.duration-t)*2)
   m.position.set(3.681*sin(i*4.137)+.43*sin(2.12*t+i),h,-1.14+sin(i*1.654)*1.266+.282*cos(t*1.81+i))
   m.scale.set(size,size*.47,1);m.rotation.set(2.715*t+i,t*2.016+i*.3,t*2.7+i)
   m.updateMatrix();motas.setMatrixAt(i,m.matrix)
  }
  motas.instanceMatrix.needsUpdate=true
 }
}
