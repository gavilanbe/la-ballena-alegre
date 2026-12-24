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
assert.deepEqual(xs(plantas),[0,6]) // la segunda planta está detrás del borde, pero da sombra
plantas.onBeforeRender(null,escena,camara)
assert.deepEqual(xs(plantas),[0])
assert.equal(plantas.instanceColor.getX(0),.5)
plantas.onAfterRender()
assert.deepEqual(xs(plantas),[0,6])
assert.equal(plantas.instanceColor.getX(1),0)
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
const {recolector}=require('./lotes.js'),campo=new T.Scene(),sol=luz.clone()
sol.position.x=sol.target.position.x=-12
campo.add(sol,sol.target);campo.updateMatrixWorld()
const lotes=recolector(campo)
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
 return campo.children.find(m=>m.isInstancedMesh&&m.visible)
}
const lote=seleccionar(0,true)
assert.deepEqual(xs(lote),[0,12,-12])
campo.onBeforeRender({shadowMap:{needsUpdate:true}},campo,camara)
lote.onBeforeShadow(null,lote,camara,sol.shadow.camera)
assert.deepEqual(xs(lote),[0,-12])
lote.onAfterShadow()
assert.deepEqual(xs(lote),[0,-12,12])
lote.onBeforeRender(null,campo,camara)
assert.deepEqual(xs(lote),[0])
lote.onAfterRender()
lote.onBeforeRender(null,campo,camara.clone())
assert.deepEqual(xs(lote),[0,-12,12])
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
const fuente=require('esbuild').buildSync({stdin:{contents:"export * from './fisica.js';export {crearPinaza} from './pinaza.js'",resolveDir:process.cwd()},format:'cjs',platform:'node',bundle:true,write:false}).outputFiles[0].text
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

// A ambos lados de la costura de la textura circular, un solo punto alto
// debe conservar los cuatro cuadrados que toca, incluso al girar y al
// cruzar un bloque sin modificar la textura.
const arena=new T.Scene(),cenital=new T.OrthographicCamera(-1,1,1,-1,.1,80)
arena.userData.pinar={campo:{value:null},centroCampo:{value:new T.Vector3()}}
const suelo=modulo.exports.crearPinaza(arena),geo=suelo.malla.geometry
cenital.up.set(0,0,-1)
function encuadrar(x,z){
 cenital.position.set(x,20,z);cenital.lookAt(x,0,z);cenital.updateMatrixWorld()
 arena.onBeforeRender({shadowMap:{}},arena,cenital)
}
for(const [i,j] of [[1999,4999],[2000,5000],[2001,4998],[1998,5001]]){
 suelo.pon(i,j,.4)
 for(let d=-6;d<=6;d++){
  const p={x:(i+d+.5)/10,z:(j-d+.5)/10}
  suelo.actualizar(p,true,false)
  encuadrar(206,500)
  assert.equal(geo.drawRange.count,0)
  encuadrar(200,500)
  const indices=new Set()
  for(let k=0;k<geo.drawRange.count;k+=6)indices.add(geo.index.array[k])
  const v=(j-Math.floor(p.z/.1)+76)*153+i-Math.floor(p.x/.1)+76
  for(const a of [v,v-1,v-153,v-154])assert(indices.has(a))
  const version=geo.index.version
  encuadrar(200.003,500)
  assert.equal(geo.index.version,version)
 }
}
console.log('OK · bordes de la pinaza, giros de cámara y reutilización del índice')

// El mismo esqueleto puede pasar por la profundidad local, el espejo y
// el color. Una foto posterior y el siguiente cuadro deben leer la pose nueva.
const {Esqueleto,crearSombras}=require('./sombras.js')
const mundo=new T.Scene(),jugador={root:new T.Group()},hueso=new T.Bone()
mundo.add(jugador.root);jugador.root.add(hueso)
mundo.userData.pasos={uLocalSun:{},uLocalDepth:{},uLocalMatrix:{}}
mundo.userData.horaToldo={value:0}
const esqueleto=new Esqueleto([hueso])
esqueleto.computeBoneTexture()
const motor={shadowMap:{needsUpdate:false},initRenderTarget(){},getRenderTarget(){return null},setRenderTarget(){},render(){esqueleto.update()}}
const sombras=crearSombras(motor,mundo,camara,jugador,{campers:[]})
let destino=camara,preparados=0
motor.getRenderTarget=()=>destino
motor.setRenderTarget=t=>{destino=t}
motor.compile=(objeto,luz,escena)=>{
 assert(destino.isWebGLRenderTarget)
 assert(objeto.isInstancedMesh&&objeto.material===escena.overrideMaterial)
 assert(luz.layers.test(objeto.layers))
 preparados++
}
sombras.prepararFranja()
assert.equal(preparados,1)
assert.equal(destino,camara)
motor.compile=()=>{throw Error('Enlace interrumpido')}
assert.throws(()=>sombras.prepararFranja(),/Enlace interrumpido/)
assert.equal(destino,camara)
camara.position.set(0,0,10)
for(const x of [1,2]){
 hueso.position.x=x
 const version=esqueleto.boneTexture.version
 sombras.dibujar(jugador.root.position,.5,false,()=>esqueleto.update())
 assert.equal(esqueleto.boneTexture.version,version+1)
 assert.equal(esqueleto.boneMatrices[12],x)
}
hueso.position.x=3;mundo.updateMatrixWorld();esqueleto.update()
assert.equal(esqueleto.boneMatrices[12],3)
assert.equal(mundo.matrixWorldAutoUpdate,true)
console.log('OK · una textura por pose, espejos y fotos independientes')

// El gesto puede cambiar varias veces antes de volver al plano. Una foto,
// una consulta de los labios o la sombra pueden ser su primera lectura.
const {crearRostro}=require('./rostro.js')
let lecturas=0
const relieve={cara(x,y){lecturas++;return .2-x*x-y*y},oscuro:()=>1}
const nuevoRostro=()=>crearRostro(new T.Group(),relieve,new T.MeshBasicMaterial())
const espera=nuevoRostro(),seguido=nuevoRostro()
const uno=espera.malla.geometriaBase,otro=seguido.malla.geometriaBase
assert.notEqual(uno.index,otro.index)
assert.equal(uno.index.array,otro.index.array)
for(const k of Object.keys(uno.attributes))assert.notEqual(uno.attributes[k].array,otro.attributes[k].array)
function expresar(r,v,abre){
 r.sonrisa(v,.1,.3,.01,.002,0,.7)
 for(const l of r.lados)r.ojo(l,abre,.004*v,0,.1,.002,.001,0)
 r.fin()
}
const cono=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse))
espera.malla.position.x=500;espera.malla.updateMatrixWorld()
for(const v of [.15,.3,.8]){
 const antes=lecturas
 expresar(espera,v,.8)
 assert.equal(cono.intersectsObject(espera.malla),false)
 assert.equal(lecturas,antes)
 expresar(seguido,v,.8)
 assert(seguido.malla.geometry.attributes.position.version>0)
}
espera.malla.position.x=0;espera.malla.updateMatrixWorld()
assert(cono.intersectsObject(espera.malla))
const canales=espera.malla.geometry.attributes,unaVez=lecturas
for(const [nombre,a] of Object.entries(canales))assert.deepEqual(a.array,seguido.malla.geometry.attributes[nombre].array)
assert.equal(espera.malla.geometry.attributes.position.version,1)
assert.equal(lecturas,unaVez)
const materialAntes=canales.tipo.version
expresar(espera,.2,.9)
assert.equal(espera.malla.geometry.attributes.tipo.version,materialAntes)
expresar(espera,.2,.1)
assert.equal(espera.malla.geometry.attributes.tipo.version,materialAntes+1)
console.log('OK · última expresión al entrar en plano, una malla por gesto y apertura del iris')
