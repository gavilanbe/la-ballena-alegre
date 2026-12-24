// Probar la selección sin depender de la GPU ni del tiempo de un fotograma.
const assert=require('node:assert/strict'),T=require('three')
const {recortarInstancias,matricesCompletas}=require('./recorte.js')
const escena=new T.Scene(),luz=new T.DirectionalLight(),camara=new T.OrthographicCamera(-2,2,2,-2,.1,20)
luz.castShadow=true
luz.position.set(6,0,10);luz.target.position.set(6,0,0)
Object.assign(luz.shadow.camera,{left:-2,right:2,top:2,bottom:-2})
luz.shadow.camera.updateProjectionMatrix()
escena.add(luz,luz.target)
function dibuja(x,sol=false){
 camara.position.set(x,0,10);camara.updateMatrixWorld();escena.updateMatrixWorld()
 escena.onBeforeRender({shadowMap:{needsUpdate:sol}},escena,camara,null)
}
const malla=()=>new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
const posicion=x=>new T.Matrix4().makeTranslation(x,0,0)
const xs=m=>Array.from({length:m.count},(_,i)=>m.instanceMatrix.array[i*16+12])
const plantas=malla()
plantas.castShadow=true
for(const [i,x] of [6,0,30].entries()){
 plantas.setMatrixAt(i,posicion(x));plantas.setColorAt(i,new T.Color(i/2,1,1))
}
escena.add(plantas);recortarInstancias(escena,plantas)
dibuja(0)
assert.deepEqual(xs(plantas),[0])
assert.equal(plantas.instanceColor.getX(0),.5)
const version=plantas.instanceMatrix.version
dibuja(.1)
assert.equal(plantas.instanceMatrix.version,version)
dibuja(0,true)
assert.deepEqual(xs(plantas),[6,0]) // la primera planta está detrás del borde, pero da sombra
dibuja(30)
assert.deepEqual(xs(plantas),[30])
assert.equal(matricesCompletas(plantas)[12],6)
const gente=malla(),ropa=new T.InstancedBufferAttribute(new Float32Array([1,2,3]),1)
escena.add(gente)
const pon=recortarInstancias(escena,gente,{movil:true,atributos:[ropa]})
pon(2,posicion(-1));pon(0,posicion(1))
dibuja(0)
assert.deepEqual(xs(gente),[1,-1])
assert.deepEqual([...ropa.array.slice(0,2)],[1,3])
pon(0,null);dibuja(0)
assert.deepEqual(xs(gente),[-1])
assert.equal(ropa.getX(0),3)
pon(2,posicion(6));dibuja(0)
assert.equal(gente.count,0)
dibuja(6)
assert.deepEqual(xs(gente),[6])
pon(1,posicion(5));dibuja(6)
assert.deepEqual(xs(gente),[5,6])
assert.deepEqual([...ropa.array.slice(0,2)],[2,3])
console.log('OK · cámaras, sombras fuera de plano, matrices y colores de las siluetas')

// Cuando toca renovar el mapa de sombras, Three debe poder usar todas las
// celdas. La misma lista sirve para el color y para una segunda cámara.
const {recolector}=require('./lotes.js'),campo=new T.Scene(),lotes=recolector(campo)
const forma=new T.BoxGeometry(),material=new T.MeshBasicMaterial()
for(const x of [12,0,-12]){
 const m=new T.InstancedMesh(forma,material,1)
 m.castShadow=true;m.setMatrixAt(0,posicion(x));m.setColorAt(0,new T.Color(1,1,1))
 m.computeBoundingBox()
 lotes.registrar({m,x,y:0,z:0,r:1,h:forma,l:forma,limits:[10000],qty:[1],box:m.boundingBox,range:10000,normal:10000})
}
function seleccionar(x,sol){
 dibuja(x)
 const pv=new T.Matrix4().multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse)
 lotes.seleccionar(camara,new T.Frustum().setFromProjectionMatrix(pv),false,sol,1)
 return campo.children.find(m=>m.visible)
}
const lote=seleccionar(0,true)
assert.deepEqual(xs(lote),[0,12,-12])
lote.onBeforeRender(null,campo,camara)
assert.deepEqual(xs(lote),[0])
lote.onAfterRender()
lote.onBeforeRender(null,campo,camara.clone())
assert.deepEqual(xs(lote),[0,12,-12])
lote.onAfterRender()
seleccionar(-12,false)
const siguiente=seleccionar(12,false)
assert.deepEqual(xs(siguiente),[12])
assert.equal(siguiente.instanceMatrix.updateRanges.length,1)
assert.equal(siguiente.instanceColor.updateRanges.length,1)
console.log('OK · celdas visibles, pase de sombras y selecciones consecutivas')
