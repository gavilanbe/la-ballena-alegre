import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {crearExtra} from './extras.js'
import {mundoSuper,dinero,articulos,dentroSuper} from './surtido.js'

const {PI,sin,cos,min,max}=Math
const limitar=u=>min(1,max(0,u)),suave=u=>limitar(u)**2*(3-2*limitar(u))
const blanco=0xfff3d9,mar=0x12575a
// Animación de la caja central y de la cesta que lleva Anahí.
export function montarCaja(scene,player){
 const tienda=new T.Group()
 tienda.name='Mercado · caja 2'
 tienda.position.set(216,0,207.3);tienda.rotation.y=-.04;scene.add(tienda)
 const dependienta=crearExtra(11,'caja'),b=dependienta.root
 b.position.set(8.43,.101,-1.381);b.rotation.y=-.39;b.name='Cajera'
 tienda.add(b)
 const cesta=new T.Group()
 player.root.add(cesta);cesta.name='Cesta del supermercado'
 const metal=0xc3cbc7,verde=0x11855c
 const cubo=new T.BoxGeometry(),redondo=new T.SphereGeometry(.5,9,6),cil=new T.CylinderGeometry(.5,.46,1,10)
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
 const inst=new T.InstancedMesh(cubo,new T.MeshLambertMaterial(),cesta.children.length)
 cesta.children.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);inst.setColorAt(i,m.material.color)})
 cesta.clear();cesta.add(inst)
 const envases=new T.MeshLambertMaterial({vertexColors:true})
 const cono=new T.CylinderGeometry(.5,.03,1,10)
 const productos=articulos.map(({forma:f,tinta})=>{
  const q=new T.Group(),c=new T.Color(tinta)
  if(f==='barra'){
   pieza(q,0,.195,0,.082,.434,.093,c,redondo,-.15)
   for(let j=0;j<3;j++)pieza(q,.009+.006*j,.243+j*.05,.039,.052,.015,.013,blanco,cubo,.42)
  }else if(f==='agua'||f==='zumo'){
   pieza(q,0,.093,0,.105,.186,.105,c,cil)
   pieza(q,0,.178,0,.105,.081,.105,c,redondo)
   pieza(q,0,.223,0,.059,.046,.057,mar,cil)
   pieza(q,0,.093,0,.107,.081,.107,blanco,cil)
  }else if(f==='luna'){
   for(let j=-2;j<=2;j++){
    const u=Math.abs(j)
    pieza(q,.036*j,.045-u*.006,.014*j*j,.068,.094-.022*u,.083-.016*u,u===1?c:0xedaa46,redondo,-.14*j)
   }
  }else if(f==='pelota'||f==='fruta'||f==='sandia'){
   const r=f==='pelota'?.173:f==='sandia'?.152:.119
   pieza(q,0,r*.5,0,r,r,r,f==='sandia'?0x63ac4b:c,redondo)
   if(f==='pelota'){
    pieza(q,0,r*.5,0,r+.003,.078,r+.003,blanco,cil)
    pieza(q,0,r*.5,0,r+.005,.038,r+.005,0x33babc,cil)
   }else if(f==='fruta')pieza(q,.022,.119,0,.07,.032,.066,verde,redondo,.4)
   else for(const s of [-1,0,1])pieza(q,0,.076,0,.154,.156,.016,0x367739,redondo).rotation.y=s*Math.PI/3
  }else if(f==='cubo'){
   pieza(q,0,.075,0,.145,.143,.145,c,cil)
   pieza(q,0,.145,0,.16,.022,.16,0xffbd30,cil)
   pieza(q,0,.154,0,.135,.014,.135,mar,cil)
   pieza(q,.023,.186,0,.025,.134,.025,0xe6462b,cil,-.37)
   pieza(q,.055,.251,0,.065,.028,.026,0xe6462b,cubo,-.37)
  }else if(f==='polo'){
   pieza(q,0,.048,0,.031,.096,.014,0xd78e50)
   pieza(q,0,.145,0,.097,.142,.06,c)
   pieza(q,0,.216,0,.1,.079,.062,c,redondo)
   for(const s of [-1,1])pieza(q,.021*s,.149,0,.013,.105,.065,0xffc448)
  }else if(f==='cono'){
   pieza(q,0,.083,0,.099,.166,.099,c,cono)
   pieza(q,0,.186,0,.124,.126,.124,blanco,redondo)
   pieza(q,0,.222,0,.104,.074,.11,0x7d4632,redondo)
  }else{
   const tubo=f==='cacao',forma=tubo?cil:cubo
   pieza(q,0,.101,0,.131,.202,.098,c,forma)
   pieza(q,0,.122,0,.135,.077,.102,blanco,forma)
   pieza(q,0,.205,0,.136,.021,.106,0xffb52f,forma)
   for(const s of [-1,1])pieza(q,0,.122,.052*s,.057,.063,.012,tubo?c:0xdf8a3d,redondo)
  }
  // Anahí puede llevar seis artículos. Una sola malla por artículo,
  // compartida entre la cesta, la cinta y la salida de caja.
  const piezas=q.children.map(m=>{
   m.updateMatrix()
   const g=m.geometry.clone().applyMatrix4(m.matrix),n=g.attributes.position.count
   const color=new T.BufferAttribute(new Float32Array(3*n),3)
   for(let i=0;i<n;i++)m.material.color.toArray(color.array,3*i)
   return g.setAttribute('color',color)
  })
  const objeto=new T.Mesh(mergeGeometries(piezas),envases)
  objeto.visible=false;tienda.add(objeto);return objeto
 })
 const visor=document.createElement('canvas')
 visor.width=256;visor.height=96
 const luz=new T.CanvasTexture(visor);luz.colorSpace=T.SRGBColorSpace
 const cara=new T.Mesh(new T.PlaneGeometry(.334,.137),new T.MeshBasicMaterial({map:luz,toneMapped:false}))
 cara.position.set(8.694,1.702,-.565);cara.rotation.y=-PI/2;tienda.add(cara)
 const pantalla=cara.clone();pantalla.position.set(8.75,1.699,-.378);pantalla.rotation.y=0;tienda.add(pantalla)
 pieza(tienda,8.75,1.699,-.402,.359,.161,.038,0x183835)
 let antes=null,cache='',cerca=false
 function marcar(total){
  if(antes===total)return
  antes=total
  const g=visor.getContext('2d')
  g.fillStyle='#192e2a';g.fillRect(0,0,256,96)
  g.font='bold 61px monospace';g.fillStyle='#85ff96';g.textAlign='right';g.fillText(dinero(total),245,68,234)
  luz.needsUpdate=true
 }
 function actualizar(t,dt,p,camera,lista,lleva,venta){
  const pos=camera.position
  const visible=Math.abs(pos.x-224)<29&&Math.abs(pos.z-207)<26
  tienda.visible=visible
  cesta.visible=!!lleva
  if(!visible&&!cerca)return
  cerca=visible
  const dtc=venta?.t??0,pasados=venta?.pasados??0
  b.visible=visible
  if(visible){
   const cerca=dentroSuper(p.x,p.z)&&Math.hypot(p.x-224.4,p.z-206.26)<4
   const hacia=Math.atan2(p.x-224.4,p.z-206.26)
   const mano=venta?.pagando||0
   dependienta.update(t,dt,{detalle:cerca?1:0,lookYaw:cerca?max(-.64,min(.64,hacia+.39)):.17*sin(t*.71),
     lookPitch:venta?.36:.105,action:venta?'talk':'idle',pasar:venta&&pasados<lista.length?.5+.5*cos((dtc-.68)*2*PI/.39):0,bus:mano,hacia:.07})
  }
  marcar(venta?.importe||0)
  const clave=(venta?'v':lleva?'c':'-')+lista.join(',')
  if(cache!==clave){
   cache=clave
   for(const q of productos)q.visible=false
   if(venta||lleva)lista.forEach((id,j)=>{
    const q=productos[id];q.visible=true
    if(venta){
     tienda.add(q);q.scale.setScalar(1.11)
    }else{
     cesta.add(q);q.scale.setScalar(id===0?.955:.76)
     q.position.set((j%2-.5)*.11,-.332,(Math.floor(j/2)-1)*.111)
     q.rotation.set(0,0,(j%2-.5)*.13)
    }
   })
  }
  if(lleva){
   const mano=player.limbs.find(l=>l.s<0).wrist
   mano.updateWorldMatrix(true,false)
   cesta.position.set(0,-.029,.056).applyMatrix4(mano.matrixWorld)
   player.root.worldToLocal(cesta.position)
   cesta.rotation.x=.063*sin(t*5)
  }
  if(venta)lista.forEach((id,j)=>{
   const q=productos[id],u=suave((dtc-.18-j*.39)/.6),k=suave((dtc-.7-j*.39)/.42)
   q.position.set(7.23-j*.162+(.96+j*.162)*u+.713*k,1.107+.225*sin(PI*k),-.205+.051*k)
   q.rotation.set(0,.14*j,0)
   q.visible=j>=pasados-1&&k<.99
  })
 }
 return {actualizar}
}
