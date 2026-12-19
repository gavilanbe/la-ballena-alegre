import * as T from 'three'

// Las dos hojas verdes permanecen abiertas en horario de verano. Las barras
// del control responden al paso por cada carril, también al volver a salir.
export const controlEntrada={x:233.36,z:192.622}
export function crearBarreras(scene){
 const dos=[],mat=new T.MeshLambertMaterial({vertexColors:true})
 const cubo=new T.BoxGeometry(),eje=new T.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2)
 const lector=new T.BoxGeometry(.143,.046,.026)
 for(let [x,k] of [[231.83,1],[238.27,-1]]){
  const vertices=[],normales=[],colores=[],indices=[],rgb=new T.Color()
  function pieza(x,y,z,w,h,d,c,forma=cubo){
   const {position:p,normal:n}=forma.attributes,id=vertices.length/3
   rgb.set(c)
   for(let i=0;i<p.count;i++){
    vertices.push(x*k+w*p.getX(i),y+h*p.getY(i),z+d*p.getZ(i))
    normales.push(n.getX(i),n.getY(i),n.getZ(i));colores.push(rgb.r,rgb.g,rgb.b)
   }
   for(const j of forma.index.array)indices.push(j+id)
  }
  pieza(1.583,0,0,2.935,.126,.102,0xfffae9)
  pieza(1.589,-.071,0,2.917,.017,.066,0x354544)
  for(let i=0;i<4;i++){
   pieza(.524+i*.686,0,0,.313,.128,.106,0xc42e29)
   for(let u of [-1,1])pieza(.524+i*.686,.032,u*.053,.29,.017,.002,0xec644a)
  }
  pieza(3.018,0,0,.067,.137,.116,0x414b46)
  pieza(.106,0,0,.413,.18,.142,0x475358)
  pieza(.293,0,0,.026,.186,.15,0x979e98)
  pieza(0,0,0,.244,.244,.18,0x223d42,eje)
  pieza(0,0,0,.161,.161,.19,0xa7bab6,eje)
  pieza(0,0,0,.086,.086,.21,0x3e4c4a,eje)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normales,3))
  geo.setIndex(indices)
  const mesh=new T.Mesh(geo,mat)
  mesh.name=k>0?'Barrera de entrada':'Barrera de salida'
  mesh.position.set(x,1.158,controlEntrada.z)
  mesh.receiveShadow=true;scene.add(mesh)
  const luz=new T.Mesh(lector,new T.MeshBasicMaterial({color:0xe74a25}))
  luz.name='Testigo del paso'
  luz.position.set(x-.13*k,1.28,192.66)
  scene.add(luz)
  dos.push({k,mesh,luz,abierta:false,u:0,asiento:1})
 }
 cubo.dispose();eje.dispose()
 let ultimo=-12
 return (t,dt,p)=>{
  let suena=false
  for(const a of dos){
   const {mesh,luz,k}=a
   const dx=Math.abs(p.x-(k>0?controlEntrada.x:236.71)),dz=Math.abs(p.z-192.64)
   const abrir=dx<(a.abierta?2.54:1.946)&&dz<(a.abierta?7.25:5.86)
   if(abrir&&!a.abierta&&t-ultimo>2.7&&dz>1.3){ultimo=t;suena=true}
   a.abierta=abrir
   let u=a.u
   if(abrir)u=Math.max(Math.min(1,u+dt*1.225),Math.min(1,(3.43-dz)*.42))
   else u=Math.max(0,u-dt*.912)
   if(!u&&a.u>0){
    a.asiento=0
    if(dx<8&&dz<17&&!suena)suena='cierre'
   }
   if(u===1&&a.u<1)a.asiento=0
   if(u===a.u&&a.asiento>=.36)continue
   if(u>0&&u<1)a.asiento=1
   a.u=u
   // Curva de leva, breve sobrecarrera contra el tope y retorno del muelle.
   const muelle=Math.exp(-a.asiento*14)*Math.sin(a.asiento*35)
   mesh.rotation.z=k*(1.435*u*u*(3-2*u)+muelle*(u>.99?.029:.019))
   a.asiento+=dt
   luz.material.color.setHex(u>.82?0x4bdd90:u>.01?0xffbe47:0xe74a25)
  }
  return suena
 }
}
