import * as T from 'three'
import {antesDeProyectar,limitarColor} from './recorte.js'

// Las celdas contienen matrices ya compuestas en espacio de mundo. Cada
// combinación de forma, material y nivel recibe una sola lista de dibujo.
// Los datos de la GPU se conservan hasta que cambia la selección de celdas.
function lista(scene,origen,geo,vista){
 const m=new T.InstancedMesh(geo,origen.material,0)
 m.matrixAutoUpdate=m.matrixWorldAutoUpdate=m.frustumCulled=m.visible=false
 m.name=origen.name;m.userData.campo=true
 m.receiveShadow=true;m.castShadow=origen.castShadow
 m.customDepthMaterial=origen.customDepthMaterial
 m.renderOrder=origen.renderOrder
 m.boundingSphere=new T.Sphere(new T.Vector3(),1000)
 scene.add(m)
 const q={m,bloques:[],fuera:[],pos:new Int32Array(0),tope:0,n:0,ocultos:0,total:0,color:0}
 if(m.castShadow){
  limitarColor(m,q,vista)
  m.onBeforeShadow=(r,obj,cam,luz)=>{if(luz===vista.sol)m.count=q.sombra}
  m.onAfterShadow=()=>{m.count=q.total}
 }
 return q
}
function enviar(q){
 const {m,bloques,total}=q,n=q.n+q.ocultos
 m.visible=total>0
 if(!total)return
 if(total>q.tope){
  if(q.tope)m.dispose()
  const tope=q.tope=Math.max(128,2**Math.ceil(Math.log2(total*1.25)))
  m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(tope*16),16).setUsage(T.DynamicDrawUsage)
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tope*3),3).setUsage(T.DynamicDrawUsage)
  q.pos=new Int32Array(tope*3);q.antes=0
 }
 let inicio=total,fin=0,dest=0
 const a=m.instanceMatrix,c=m.instanceColor
 for(let j=0;j<n;j++){
  const b=j<q.n?bloques[j]:q.fuera[j-q.n],k=b.cantidad
  // Reutilizar únicamente el mismo tramo de la lista inmediatamente
  // anterior. Una celda puede cambiar de distancia, banco o número de piezas.
  const pos=j*3
  if(j>=q.antes||q.pos[pos]!==dest||q.pos[pos+1]!==b.id||q.pos[pos+2]!==k){
   q.pos[pos]=dest;q.pos[pos+1]=b.id;q.pos[pos+2]=k
   if(b.maximo===k){
    a.array.set(b.matrices,dest*16);c.array.set(b.tintas,dest*3)
   }else{
    a.array.set(b.matrices.subarray(0,k*16),dest*16);c.array.set(b.tintas.subarray(0,k*3),dest*3)
   }
   if(dest<inicio)inicio=dest
   fin=dest+k
  }
  dest+=k
 }
 q.antes=n;m.count=total
 if(fin>inicio){
  // Three vacía los tramos al subirlos. Borrarlos aquí perdería los de una
  // selección que no llegó a pintarse y dejaría árboles sin tronco.
  // Si hubo varias selecciones sin dibujar, unir los tramos pendientes.
  // Evita una llamada bufferSubData por cada simulación intermedia.
  if(a.updateRanges.length){
   const r=a.updateRanges[0]
   inicio=Math.min(inicio,r.start/16);fin=Math.max(fin,(r.start+r.count)/16)
   a.clearUpdateRanges();c.clearUpdateRanges()
  }
  a.addUpdateRange(inicio*16,(fin-inicio)*16);a.needsUpdate=true
  c.addUpdateRange(inicio*3,(fin-inicio)*3);c.needsUpdate=true
 }
}
export function recolector(scene){
 const grupos=new Map(),listas=[],celdas=[]
 const vista={camara:null,sol:null,ojo:new T.Matrix4(),proyeccion:new T.Matrix4()},esfera=new T.Sphere()
 // Los setos, pinos y matas más densos tienen miles de triángulos por
 // ejemplar. En las celdas que pisan el borde se comprueba cada ejemplar.
 // Usar ambas formas y dejar sitio para la oscilación de hojas y ramas.
 let id=0
 const matriz=new T.Matrix4()
 function separar(b){
  if(!b.h.boundingBox)b.h.computeBoundingBox()
  if(!b.l.boundingBox)b.l.computeBoundingBox()
  const forma=b.h.boundingBox.clone().union(b.l.boundingBox),piezas=[]
  for(let i=0;i<b.maximo;i++){
   matriz.fromArray(b.matrices,16*i)
   const box=forma.clone().applyMatrix4(matriz).expandByScalar(.6)
   piezas.push({id:++id,box,maximo:1,cantidad:1,matrices:b.matrices.subarray(16*i,16*i+16),tintas:b.tintas.subarray(3*i,3*i+3)})
  }
  return piezas
 }
 function registrar(b){
  const m=b.m,k=m.name+(m.castShadow?'s':'')
  const densa=m.castShadow&&(b.h.index?.count??b.h.attributes.position.count)>=600
  let grupo=grupos.get(k)
  if(!grupo){
   const bancos=[]
   for(let i=0;i<=(m.castShadow?1:0);i++){
    const cerca=lista(scene,m,b.h,vista),lejos=b.h!==b.l?lista(scene,m,b.l,vista):cerca
    bancos.push({cerca,lejos})
    listas.push(cerca);if(lejos!==cerca)listas.push(lejos)
   }
   grupo={bancos};grupos.set(k,grupo)
  }
  b.id=++id
  b.matrices=m.instanceMatrix.array;b.tintas=m.instanceColor.array;b.maximo=m.count
  if(densa&&m.count>1)b.piezas=separar(b)
  b.bancos=grupo.bancos;b.cast=m.castShadow;b.m=null
  b.alcance=Math.sqrt(Math.max(b.range,b.eco??0))
  b.distancia=Math.sqrt(b.limits[0])
  celdas.push(b);ampliacion=0
 }
 // Mantener, en el mismo orden, todas las celdas a las que podría llegar
 // la cámara en sus próximos 8 metros, en cualquier dirección. Al cambiar
 // de zoom se redondea el alcance hacia arriba. La prueba exacta de distancia,
 // detalle y encuadre se sigue haciendo en cada fotograma.
 const candidatas=[],centro=new T.Vector3(),margen=8
 let ampliacion=0
 function reunir(pos,detalle){
  const escala=detalle>=1?1:detalle>=.25?2:Infinity
  if(escala===ampliacion&&centro.distanceToSquared(pos)<margen*margen)return
  centro.copy(pos);ampliacion=escala
  candidatas.length=0
  for(let i=0;i<celdas.length;i++){
   const b=celdas[i],x=b.x-pos.x,y=b.y-pos.y,z=b.z-pos.z
   const radio=Math.min(b.alcance,b.distancia*escala)+margen
   if(x*x+y*y+z*z<=radio*radio)candidatas.push(b)
  }
 }
 function roza(f,b){
  for(const p of f.planes)if(p.normal.x*b.x+p.normal.y*b.y+p.normal.z*b.z+p.constant<b.r+2)return true
  return false
 }
 // Una celda detrás de la cámara puede dar sombra, pero solo si está
 // dentro del volumen del sol. La cámara de lluvia sigue necesitando el
 // conjunto completo. Dejar los descartes al final y limitar únicamente
 // el pase de profundidad de esa luz, antes de subir las matrices.
 const reserva=[]
 function alSol(sol,b){
  if(b.r===undefined)return sol.intersectsBox(b.box) // pieza con margen de viento
  esfera.center.set(b.x,b.y,b.z);esfera.radius=b.r+2
  return sol.intersectsSphere(esfera)
 }
 antesDeProyectar(scene,(_,f,sol,luz)=>{
  vista.sol=sol&&luz||null
  if(!vista.sol)return
  for(const q of listas){
   if(!q.m.castShadow||!q.total)continue
   let largo=q.color,k=0,r=0
   for(let j=0;j<q.ocultos;j++){
    const b=q.fuera[j]
    if(alSol(sol,b)){q.fuera[k++]=b;largo+=b.cantidad}
    else reserva[r++]=b
   }
   if(k&&r){
    for(let i=0;i<r;i++)q.fuera[k+i]=reserva[i]
    enviar(q)
   }
   // Si solo quedan celdas visibles, recortar también la cola lejana.
   if(!k)for(let i=q.n-1;i>=0&&!alSol(sol,q.bloques[i]);i--)largo-=q.bloques[i].cantidad
   q.sombra=largo
  }
 })
 // Three actualiza los atributos de instancia una vez por frame. Al renovar
 // las sombras avanza el contador entre el pase de color y el de profundidad.
 // Alternar también con dos renovaciones consecutivas evita leer datos viejos.
 let indice=0,alternar=false
 function seleccionar(camera,f,eco,sombras,detalle){
  if(alternar)indice=1-indice
  alternar=sombras
  const pos=camera.position
  const e=camera.matrixWorldInverse.elements
  const fondo=eco?113:176
  vista.camara=camera;vista.ojo.copy(camera.matrixWorldInverse);vista.proyeccion.copy(camera.projectionMatrix)
  for(let j=0;j<listas.length;j++){
   const q=listas[j];q.n=q.total=q.color=q.ocultos=0
  }
  reunir(pos,detalle)
  for(let j=0;j<candidatas.length;j++){
   const b=candidatas[j],dx=b.x-pos.x,dy=b.y-pos.y,dz=b.z-pos.z
   const d2=dx*dx+dy*dy+dz*dz
   if(d2>(eco?b.eco:b.range))continue
   const d=d2*detalle*(eco&&b.menor?1.52:1)
   if(d>b.limits[0])continue
   const sombra=b.cast&&sombras
   let fuera=false
   if(sombra&&d2<=12544){
    esfera.center.set(b.x,b.y,b.z);esfera.radius=b.r+2
    fuera=!f.intersectsSphere(esfera)
   }else{
    if(-e[2]*dx-e[6]*dy-e[10]*dz>fondo+b.r)continue
    if(!f.intersectsBox(b.box))continue
   }
   let i=b.limits.length-1
   while(i>0&&d>b.limits[i])i--
   const banco=b.bancos[b.cast?indice:0]
   const q=d>(eco?b.lite:b.normal)?banco.lejos:banco.cerca
   b.cantidad=b.qty[i];q.total+=b.cantidad
   if(fuera)q.fuera[q.ocultos++]=b
   else if(b.piezas&&roza(f,b)){
    for(let k=0;k<b.cantidad;k++){
     const pieza=b.piezas[k]
     if(f.intersectsBox(pieza.box)){q.bloques[q.n++]=pieza;q.color++}
     else q.fuera[q.ocultos++]=pieza
    }
   }else{q.bloques[q.n++]=b;q.color+=b.cantidad}
  }
  for(let j=0;j<listas.length;j++)enviar(listas[j])
 }
 return {registrar,seleccionar}
}

