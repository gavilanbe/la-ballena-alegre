import * as T from 'three'

// Las celdas contienen matrices ya compuestas en espacio de mundo. Cada
// combinación de forma, material y nivel recibe una sola lista de dibujo.
// Los datos de la GPU se conservan hasta que cambia la selección de celdas.
function lista(scene,origen,geo){
 const m=new T.InstancedMesh(geo,origen.material,0)
 m.matrixAutoUpdate=m.matrixWorldAutoUpdate=m.frustumCulled=m.visible=false
 m.name=origen.name;m.userData.campo=true
 m.receiveShadow=true;m.castShadow=origen.castShadow
 m.customDepthMaterial=origen.customDepthMaterial
 m.renderOrder=origen.renderOrder
 m.boundingSphere=new T.Sphere(new T.Vector3(),1000)
 scene.add(m)
 return {m,bloques:[],pos:new Int32Array(0),tope:0,n:0,total:0}
}
function enviar(q){
 const {m,bloques,total,n}=q
 m.visible=total>0
 if(!total)return
 if(total>q.tope){
  if(q.tope)m.dispose()
  const tope=q.tope=Math.max(128,2**Math.ceil(Math.log2(total*1.25)))
  m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(tope*16),16).setUsage(T.DynamicDrawUsage)
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tope*3),3).setUsage(T.DynamicDrawUsage)
  q.pos=new Int32Array(tope*2);q.antes=0
 }
 let inicio=total,fin=0,dest=0
 const a=m.instanceMatrix,c=m.instanceColor
 for(let j=0;j<n;j++){
  const b=bloques[j],k=b.cantidad
  // Reutilizar únicamente el mismo tramo de la lista inmediatamente
  // anterior. Una celda puede cambiar de distancia, banco o número de piezas.
  const clave=b.id*65536+k
  if(j>=q.antes||q.pos[j*2]!==dest||q.pos[j*2+1]!==clave){
   q.pos[j*2]=dest;q.pos[j*2+1]=clave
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
  a.addUpdateRange(inicio*16,(fin-inicio)*16);a.needsUpdate=true
  c.addUpdateRange(inicio*3,(fin-inicio)*3);c.needsUpdate=true
 }
}
export function recolector(scene){
 const grupos=new Map(),listas=[],celdas=[]
 function registrar(b){
  const m=b.m,k=m.name+(m.castShadow?'s':'')
  let grupo=grupos.get(k)
  if(!grupo){
   const bancos=[]
   for(let i=0;i<=(m.castShadow?1:0);i++){
    const cerca=lista(scene,m,b.h),lejos=b.h!==b.l?lista(scene,m,b.l):cerca
    bancos.push({cerca,lejos})
    listas.push(cerca);if(lejos!==cerca)listas.push(lejos)
   }
   grupo={bancos};grupos.set(k,grupo)
  }
  b.id=celdas.length+1
  b.matrices=m.instanceMatrix.array;b.tintas=m.instanceColor.array;b.maximo=m.count
  b.bancos=grupo.bancos;b.cast=m.castShadow;b.m=null
  celdas.push(b)
 }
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
  for(let j=0;j<listas.length;j++)listas[j].n=listas[j].total=0
  for(let j=0;j<celdas.length;j++){
   const b=celdas[j],dx=b.x-pos.x,dy=b.y-pos.y,dz=b.z-pos.z
   const d2=dx*dx+dy*dy+dz*dz
   if(d2>(eco?b.eco:b.range))continue
   const d=d2*detalle*(eco&&b.menor?1.52:1)
   if(d>b.limits[0])continue
   const sombra=b.cast&&sombras
   if(!sombra||d2>12544){
    if(-e[2]*dx-e[6]*dy-e[10]*dz>fondo+b.r)continue
    if(!f.intersectsBox(b.box))continue
   }
   let i=b.limits.length-1
   while(i>0&&d>b.limits[i])i--
   const banco=b.bancos[b.cast?indice:0]
   const q=d>(eco?b.lite:b.normal)?banco.lejos:banco.cerca
   q.bloques[q.n++]=b
   b.cantidad=b.qty[i];q.total+=b.cantidad
  }
  for(let j=0;j<listas.length;j++)enviar(listas[j])
 }
 return {registrar,seleccionar}
}

