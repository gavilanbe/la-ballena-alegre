import * as T from 'three'
import {crearGenero} from './genero.js'
import {crearColmado,alumbrar} from './colmado.js'
import {crearExtra} from './extras.js'
import {articulos,dinero,dentroSuper} from './surtido.js'
import {deshace} from './luz-personas.js'
import {TINTES} from './super/cestas.js'

const {PI,sin,min,max}=Math
const mar=0x12575a
// Animación de la caja central y de la cesta que lleva Anahí.
export function montarCaja(scene,player){
 const tienda=new T.Group()
 tienda.name='Mercado · caja 2'
 tienda.position.set(216,0,207.3);tienda.rotation.y=-.04;scene.add(tienda)
 tienda.updateMatrixWorld(true)
 const colmado=crearColmado(tienda,scene)
 const dependienta=crearExtra(11,'caja'),b=dependienta.root;b.traverse(o=>{o.castShadow=false})
 b.position.set(8.38,.101,-1.15);b.rotation.y=-.10;b.name='Cajera'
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
 // La misma que se sacó de la pila de la puerta, con su color, también por los pasillos.
 const pintadas=cesta.children.flatMap((m,i)=>m.material===materiales.get(verde)?[i]:[]);let tinta=0
 function tinte(c=0){if(c===tinta)return;tinta=c;const q=new T.Color(c?TINTES[c]:verde);for(const i of pintadas)inst.setColorAt(i,q);inst.instanceColor.needsUpdate=true}
 cesta.clear();cesta.add(inst)
 const local=tienda.matrixWorld.clone().invert(),productos=crearGenero(m=>alumbrar(m,scene,local));for(const m of productos)tienda.add(m)
 const visor=document.createElement('canvas')
 visor.width=256;visor.height=96
 const luz=new T.CanvasTexture(visor);luz.colorSpace=T.SRGBColorSpace
 const cara=new T.Mesh(new T.PlaneGeometry(.334,.137),new T.MeshBasicMaterial({map:luz,toneMapped:false}))
 cara.position.set(8.694,1.702,-.565);cara.rotation.y=-PI/2;tienda.add(cara)
 const pantalla=cara.clone();pantalla.position.set(8.75,1.699,-.378);pantalla.rotation.y=0;tienda.add(pantalla)
 pieza(tienda,8.75,1.699,-.402,.359,.161,.038,0x183835)
 // La cortina roja del lector: sale de la raya del cristal, se abre y se deshace en el aire.
 const luzRoja=document.createElement('canvas');luzRoja.width=4;luzRoja.height=64
 {const g=luzRoja.getContext('2d'),d=g.createLinearGradient(0,64,0,0);d.addColorStop(0,'#ff3626');d.addColorStop(.22,'#ff3626a0');d.addColorStop(1,'#ff362600');g.fillStyle=d;g.fillRect(0,0,4,64)}
 const abanico=new T.PlaneGeometry(.31,.185).rotateY(PI/2).translate(0,.0925,0);{const q=abanico.attributes.position;for(let i=0;i<4;i++)if(q.getY(i)<.01)q.setZ(i,q.getZ(i)*.76)}
 const roja=new T.CanvasTexture(luzRoja);roja.colorSpace=T.SRGBColorSpace
 const haz=new T.Mesh(abanico,new T.MeshBasicMaterial({map:roja,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide,toneMapped:false}));haz.name='Luz del lector';haz.position.set(8.42,1.0935,-.36);haz.visible=false;tienda.add(haz)
 let antes=null,cerca=false;const enTienda=new T.Vector3()
 function marcar(total,id,cambio){
  const k=total+'/'+id+'/'+cambio;if(antes===k)return
  antes=k
  const g=visor.getContext('2d')
  g.fillStyle='#192e2a';g.fillRect(0,0,256,96)
  g.fillStyle='#85ff96';g.textAlign='right';if(cambio!=null){g.font='bold 21px monospace';g.textAlign='left';g.fillText('CAMBIO',12,26);g.textAlign='right';g.font='bold 61px monospace';g.fillText(dinero(cambio),245,80,234)}else if(id!=null){g.font='bold 21px monospace';g.textAlign='left';g.fillText(articulos[id].nombre.toUpperCase(),12,26,150);g.textAlign='right';g.fillText(dinero(articulos[id].precio),245,26);g.font='bold 56px monospace';g.fillText(dinero(total),245,82,234)}else{g.font='bold 61px monospace';g.fillText(dinero(total),245,68,234)}
  luz.needsUpdate=true
 }
 const hueco=(j,q)=>q.set((j%2-.5)*.112,-.33,(Math.floor(j/2)-1)*.112)
 const cestaEn=(j,q)=>cesta.localToWorld(hueco(j,q))
 function actualizar(t,dt,p,camera,lista,lleva,cobro,mostrador){
  const pos=camera.position,visible=max(Math.abs(pos.x-224)-3,Math.abs(pos.z-207))<26
  tienda.visible=visible;colmado.actualizar(t,dt,p,camera)
  if(!visible&&!cerca)return
  if(!visible)mostrador.recoge()
  cerca=visible;b.visible=visible
  const dentro=dentroSuper(p.x,p.z)
  if(visible){
   const junto=dentro&&Math.hypot(p.x-224.43,p.z-206.49)<4,hacia=Math.atan2(p.x-224.43,p.z-206.49)
   const S=cobro&&mostrador.abierto?mostrador.S.estadoCajera?.():null
   if(S)dependienta.update(t,dt,S)
   else dependienta.update(t,dt,{detalle:junto?1:0,lookYaw:junto?max(-.64,min(.64,hacia+.14)):.17*sin(t*.71),
     lookPitch:cobro?.24:.105,action:mostrador.S.saludaCajera>0?'wave':'idle'})
  }
  marcar(cobro?.importe||0,cobro?.ultimo,cobro?.cambioVisto)
  // La línea roja, siempre encendida mientras se pasa; al leer, un destello.
  haz.visible=!!cobro&&cobro.fin==null&&mostrador.estado.modo==='cinta';if(haz.visible)haz.material.opacity=cobro.luz>0?(cobro.rojo?.45+.45*sin(t*50):1):.42+.08*sin(t*23)
  enTienda.copy(p).sub(tienda.position).applyAxisAngle(tienda.up,.04);if(visible)mostrador.vive(t,dt,dentro?enTienda:null,enTienda)
  if(!lleva&&!mostrador.abierto)cesta.visible=false
  const enBrazo=lleva&&!mostrador.abierto
  if(enBrazo){
   if(cesta.parent!==player.root){player.root.add(cesta);cesta.scale.setScalar(1)}
   cesta.visible=true;tinte(mostrador.S.memo.cesta)
   const mano=player.limbs.find(l=>l.s<0).wrist
   mano.updateWorldMatrix(true,false)
   cesta.position.set(0,-.029,.056).applyMatrix4(mano.matrixWorld)
   player.root.worldToLocal(cesta.position)
   cesta.rotation.set(.063*sin(t*5),0,0)
  }
  if(cobro)return
  mostrador.reponer(mostrador.abierto||dentro||p.distanceTo(pos)>40,enTienda,dt)
  // Los que van en la cesta la siguen en el brazo; en primera persona los lleva el mostrador (compra3d.js).
  if(!mostrador.abierto)datosCesta(lista)
 }
 function datosCesta(lista){
  // Lo que ha salido de la lista y no tiene balda (jamón, chicles, la lata de la torre) deja de ir en la cesta.
  for(const q of productos)if(q.visible&&q.parent!==tienda&&!lista.includes(q.userData.id))q.visible=false
  lista.forEach((id,j)=>{
   const q=productos[id]
   if(q.parent!==cesta)cesta.add(q)
   q.visible=true;q.scale.setScalar(.92*q.userData.caben);hueco(j,q.position);q.rotation.set(0,j*1.3,(j%2-.5)*.16)
  })
 }
 return {colmado,actualizar,tienda,productos,cesta,cestaEn,cajera:dependienta,viste:m=>alumbrar(m,scene,local)}
}
