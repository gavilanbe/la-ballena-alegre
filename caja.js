import * as T from 'three'
import {crearGenero} from './genero.js'
import {crearColmado} from './colmado.js'
import {crearExtra} from './extras.js'
import {dinero,dentroSuper} from './surtido.js'
import {deshace} from './luz-personas.js'

const {PI,sin,min,max}=Math
const limitar=u=>min(1,max(0,u)),mar=0x12575a
// Animación de la caja central y de la cesta que lleva Anahí.
export function montarCaja(scene,player){
 const tienda=new T.Group()
 tienda.name='Mercado · caja 2'
 tienda.position.set(216,0,207.3);tienda.rotation.y=-.04;scene.add(tienda)
 tienda.updateMatrixWorld(true)
 const colmado=crearColmado(tienda,scene)
 const dependienta=crearExtra(11,'caja'),b=dependienta.root
 b.position.set(8.43,.101,-1.381);b.rotation.y=-.39;b.name='Cajera'
 tienda.add(b)
 const cesta=new T.Group()
 player.root.add(cesta);cesta.name='Cesta del supermercado';cesta.visible=false
 const metal=0xc3cbc7,verde=0x11855c
 const cubo=new T.BoxGeometry()
 const materiales=new Map()
 function pieza(grupo,x,y,z,w,h,d,color,forma=cubo,ang=0){
  if(!materiales.has(color))materiales.set(color,new T.MeshLambertMaterial({color}))
  const m=new T.Mesh(forma,materiales.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=ang;grupo.add(m)
  return m
 }
 // Las piezas rígidas del asa y la rejilla se agrupan en una malla.
 pieza(cesta,0,-.349,0,.225,.02,.335,mar)
 for(const s of [-1,1]){
  for(let k=0;k<4;k++){
   pieza(cesta,s*.112,-.325+k*.039,0,.016,.026,.356,verde)
   pieza(cesta,0,-.325+k*.039,s*.168,.214,.026,.016,verde)
  }
  for(const z of [-.16,0,.16])pieza(cesta,s*.112,-.274,z,.019,.167,.021,verde)
  pieza(cesta,s*.117,-.183,0,.03,.025,.366,verde)
  pieza(cesta,0,-.183,s*.17,.225,.027,.028,verde)
  pieza(cesta,s*.106,-.09,0,.018,.193,.02,metal,cubo,s*.13)
 }
 pieza(cesta,0,0,0,.209,.029,.028,mar)
 const rejilla=new T.MeshLambertMaterial();rejilla.onBeforeCompile=deshace
 const inst=new T.InstancedMesh(cubo,rejilla,cesta.children.length)
 cesta.children.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);inst.setColorAt(i,m.material.color)})
 cesta.clear();cesta.add(inst)
 const productos=crearGenero();for(const m of productos)tienda.add(m)
 const visor=document.createElement('canvas')
 visor.width=256;visor.height=96
 const luz=new T.CanvasTexture(visor);luz.colorSpace=T.SRGBColorSpace
 const cara=new T.Mesh(new T.PlaneGeometry(.334,.137),new T.MeshBasicMaterial({map:luz,toneMapped:false}))
 cara.position.set(8.694,1.702,-.565);cara.rotation.y=-PI/2;tienda.add(cara)
 const pantalla=cara.clone();pantalla.position.set(8.75,1.699,-.378);pantalla.rotation.y=0;tienda.add(pantalla)
 pieza(tienda,8.75,1.699,-.402,.359,.161,.038,0x183835)
 // La línea roja del lector
 const haz=pieza(tienda,8.42,1.17,-.2,.012,.19,.34,0xff3626);haz.material=new T.MeshBasicMaterial({color:0xff3626,transparent:true,opacity:.55});haz.visible=false
 let antes=null,cerca=false
 function marcar(total){
  if(antes===total)return
  antes=total
  const g=visor.getContext('2d')
  g.fillStyle='#192e2a';g.fillRect(0,0,256,96)
  g.font='bold 61px monospace';g.fillStyle='#85ff96';g.textAlign='right';g.fillText(dinero(total),245,68,234)
  luz.needsUpdate=true
 }
 const hueco=(j,q)=>q.set((j%2-.5)*.112,-.33,(Math.floor(j/2)-1)*.112)
 const cestaEn=(j,q)=>cesta.localToWorld(hueco(j,q))
 function actualizar(t,dt,p,camera,lista,lleva,cobro,mostrador){
  const pos=camera.position,visible=max(Math.abs(pos.x-224)-3,Math.abs(pos.z-207))<26
  tienda.visible=visible;colmado.actualizar(t,dt,p,camera)
  if(!visible&&!cerca)return
  cerca=visible;b.visible=visible
  const dentro=dentroSuper(p.x,p.z)
  if(visible){
   const junto=dentro&&Math.hypot(p.x-224.4,p.z-206.26)<4,hacia=Math.atan2(p.x-224.4,p.z-206.26)
   dependienta.update(t,dt,{detalle:junto?1:0,lookYaw:junto?max(-.64,min(.64,hacia+.39)):.17*sin(t*.71),
     lookPitch:cobro?.24:.105,action:cobro?.fin!=null?'wave':cobro?'talk':'idle',pasar:cobro?.mano||0,bus:cobro?.fin!=null?sin(PI*limitar(cobro.fin/.9)):0,hacia:.07})
  }
  marcar(cobro?.importe||0)
  haz.visible=!!(cobro?.luz>0)
  if(!lleva&&!mostrador.abierto)cesta.visible=false
  const enBrazo=lleva&&!mostrador.abierto
  if(enBrazo){
   if(cesta.parent!==player.root){player.root.add(cesta);cesta.scale.setScalar(1)}
   cesta.visible=true
   const mano=player.limbs.find(l=>l.s<0).wrist
   mano.updateWorldMatrix(true,false)
   cesta.position.set(0,-.029,.056).applyMatrix4(mano.matrixWorld)
   player.root.worldToLocal(cesta.position)
   cesta.rotation.set(.063*sin(t*5),0,0)
  }
  if(cobro)return
  if(!mostrador.abierto)mostrador.reponer(dentro||p.distanceTo(pos)>40)
  else mostrador.reponer(true)
  // Los que van en la cesta la siguen, ya sea en el brazo o delante de la cámara.
  datosCesta(lista,mostrador)
 }
 function datosCesta(lista,mostrador){
  lista.forEach((id,j)=>{
   const q=productos[id];if(mostrador.vuela(id))return
   if(q.parent!==cesta)cesta.add(q)
   q.visible=true;q.scale.setScalar(.92*q.userData.caben);hueco(j,q.position);q.rotation.set(0,j*1.3,(j%2-.5)*.16)
  })
 }
 return {colmado,actualizar,tienda,productos,cesta,cestaEn}
}
