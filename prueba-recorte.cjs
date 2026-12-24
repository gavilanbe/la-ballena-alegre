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

// Una sola celda densa a caballo del borde. Las dos instancias ocultas
// siguen estando disponibles para sombras, espejos y fotos.
const bosque=new T.Scene(),pinar=recolector(bosque),copa=new T.BoxGeometry(1,1,1,8,8,8)
const pinos=new T.InstancedMesh(copa,material,3)
pinos.castShadow=true
for(const [i,x] of [-4,0,4].entries()){
 pinos.setMatrixAt(i,posicion(x))
 pinos.setColorAt(i,new T.Color(i/2,1,1))
}
pinos.computeBoundingBox()
pinar.registrar({m:pinos,x:0,y:0,z:0,r:5,h:copa,l:forma,limits:[10000],qty:[3],box:pinos.boundingBox,range:10000,normal:10000})
for(const x of [0,4,-4,0]){
 dibuja(x)
 const pv=new T.Matrix4().multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse)
 pinar.seleccionar(camara,new T.Frustum().setFromProjectionMatrix(pv),false,x===0,1)
 const m=bosque.children.find(o=>o.visible)
 m.onBeforeRender(null,bosque,camara)
 assert.deepEqual(xs(m),[x])
 assert.equal(m.instanceColor.getX(0),.5+x/8)
 m.onAfterRender()
 m.onBeforeRender(null,bosque,camara.clone())
 assert.deepEqual(xs(m).sort((a,b)=>a-b),[-4,0,4])
 m.onAfterRender()
}
console.log('OK · copas y colores al cruzar el borde de una celda')

// El mapa de obstáculos debe dar el mismo primer contacto que resolve,
// también en celdas que se solapan con varias listas de colisiones.
const fuente=require('esbuild').buildSync({entryPoints:['fisica.js'],format:'cjs',platform:'node',bundle:true,write:false}).outputFiles[0].text
const modulo={exports:{}}
new Function('module','exports',fuente)(modulo,modulo.exports)
const {add,resolve,marcarSuelo,quitar}=modulo.exports
const n=40,mapa=new Uint8Array(n*n),ref=mapa.slice(),punto={}
function comprobar(i,j){
 const x0=i*n,z0=j*n
 for(let v=0;v<n;v++)for(let u=0;u<n;u++){
  punto.x=(x0+u+.5)*.1;punto.z=(z0+v+.5)*.1
  ref[v*n+u]=resolve(punto,0,.02)?1:0
 }
 marcarSuelo(mapa,x0,z0,n,.1,.02)
 assert.deepEqual(mapa,ref)
}
for(const [x,z] of [[225,240],[280,413],[245,403],[526,214],[315,532],[361,130]]){
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)comprobar(Math.floor(x/4)+i,Math.floor(z/4)+j)
}
const cuerpo=add(9.95,9.95,2,4,1.235,.40)
comprobar(2,2);quitar(cuerpo);comprobar(2,2)
console.log('OK · huellas de pinaza, lindes y obstáculos móviles')

// El cambio de zoom puede revelar celdas sin mover la cámara. Dentro
// del margen también se puede entrar y salir del alcance en un solo paso.
const jardin=new T.Scene(),flores=recolector(jardin),flor=malla()
flor.count=1;flor.setMatrixAt(0,posicion(0));flor.setColorAt(0,new T.Color(1,1,1))
flor.computeBoundingBox()
flores.registrar({m:flor,x:0,y:0,z:0,r:1,h:forma,l:forma,limits:[100],qty:[1],box:flor.boundingBox,range:10000,eco:6400,normal:10000})
camara.far=120;camara.updateProjectionMatrix()
for(const [z,detalle,visible] of [[19,1,false],[19,.25,true],[36,.25,false],[36,.0625,true],[14,1,false],[9,1,true],[11,1,false]]){
 camara.position.set(0,0,z);camara.updateMatrixWorld()
 const pv=new T.Matrix4().multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse)
 flores.seleccionar(camara,new T.Frustum().setFromProjectionMatrix(pv),false,false,detalle)
 assert.equal(jardin.children[0].visible,visible)
}
console.log('OK · zoom y desplazamiento dentro del margen de cámara')
