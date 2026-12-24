import * as T from 'three'

// Lotes en coordenadas de mundo. La lista completa no se modifica: también se
// usa para consultar las copas, cambiar de cámara y volver a dibujar el sol.
const originales=new WeakMap(),porEscena=new WeakMap()
export const matricesCompletas=m=>originales.get(m)??m.instanceMatrix.array.subarray(0,m.count*16)

// La cámara definitiva puede ser la de una postal o una foto con recorte.
// Three ya actualizó sus matrices aquí, pero aún no subió los atributos.
export function antesDeProyectar(scene,seleccionar){
 let lotes=porEscena.get(scene)
 if(!lotes){
  lotes=[]
  porEscena.set(scene,lotes)
  const luz=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
  const antes=scene.onBeforeRender,f=new T.Frustum(),pv=new T.Matrix4()
  scene.onBeforeRender=function(renderer,s,camara,destino){
   antes.call(this,renderer,s,camara,destino)
   f.setFromProjectionMatrix(pv.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse))
   // El sol puede ver plantas que no ve la cámara. Three calcula este
   // mismo volumen un poco más tarde, al dibujar la profundidad.
   let sol=null
   if(renderer.shadowMap.needsUpdate||renderer.shadowMap.autoUpdate){
    if(luz)luz.shadow.updateMatrices(luz)
    sol=luz?.shadow.getFrustum()??true
   }
   for(const lote of lotes)lote(camara,f,sol)
  }
 }
 lotes.push(seleccionar)
}

// Conserva el orden relativo y copia juntos matriz y colores. Si no entra ni
// sale nadie del encuadre, no hay que escribir en los búferes de la GPU.
export function recortarInstancias(scene,m,{margen=0,otra,atributos=[],movil=false}={}){
 const n=m.count,indices=new Int32Array(n).fill(-1),esferas=[],matriz=new T.Matrix4()
 const canales=[m.instanceMatrix,...(m.instanceColor?[m.instanceColor]:[]),...atributos]
 const datos=canales.map(a=>{a.setUsage(T.DynamicDrawUsage);return a.array.slice()})
 originales.set(m,datos[0].subarray(0,n*16))
 const g=m.geometry
 if(!g.boundingSphere)g.computeBoundingSphere()
 const forma=g.boundingSphere.clone()
 if(otra){if(!otra.boundingSphere)otra.computeBoundingSphere();forma.union(otra.boundingSphere)}
 function situar(i,a){
  const s=esferas[i]??=new T.Sphere()
  s.copy(forma).applyMatrix4(a)
  s.radius+=margen
 }
 if(!movil)for(let i=0;i<n;i++)situar(i,matriz.fromArray(datos[0],16*i))
 const activas=movil?new Uint8Array(n):null
 antesDeProyectar(scene,(_,f,sol)=>{
  if(!m.visible||!m.parent)return
  const sombra=m.castShadow&&sol
  let k=0,cambio=false
  for(let i=0;i<n;i++){
   if(activas&&!activas[i])continue
   if(!f.intersectsSphere(esferas[i])&&!(sombra&&(sombra===true||sombra.intersectsSphere(esferas[i]))))continue
   if(indices[k]!==i){
    indices[k]=i;cambio=true
    for(let j=0;j<canales.length;j++){
     const {array,itemSize:w}=canales[j],src=datos[j]
     for(let u=0;u<w;u++)array[k*w+u]=src[i*w+u]
    }
   }
   k++
  }
  m.count=k
  if(cambio)for(const a of canales)a.needsUpdate=true
 })
 if(movil)return (i,a)=>{
  activas[i]=a?1:0
  if(a){a.toArray(datos[0],16*i);situar(i,a);indices.fill(-1)}
 }
}
