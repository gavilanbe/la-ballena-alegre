import * as T from 'three'
// Cada matriz requiere cuatro lecturas de textura. Los vértices rígidos
// solo usan el primer hueso. Con un peso nulo, reutilizar esa matriz no
// cambia la suma de posiciones ni la de normales que calcula Three.
export function pesosActivos(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <skinbase_vertex>',`
 #ifdef USE_SKINNING
  mat4 boneMatX=getBoneMatrix(skinIndex.x);
  mat4 boneMatY=skinWeight.y==0.?boneMatX:getBoneMatrix(skinIndex.y);
  mat4 boneMatZ=skinWeight.z==0.?boneMatX:getBoneMatrix(skinIndex.z);
  mat4 boneMatW=skinWeight.w==0.?boneMatX:getBoneMatrix(skinIndex.w);
 #endif`)
}

// Three cuenta cada render como otro fotograma. Entre la sombra local,
// el espejo y el dibujo principal la pose no cambia. Preparar una sola
// textura de huesos para todos ellos. Fuera del dibujo del juego (creador,
// fotografías y retratos) se vuelve al comportamiento normal de Three.
let pase=0,siguiente=0
export class Esqueleto extends T.Skeleton{
 update(){
  if(pase&&this.ultimoPase===pase)return
  super.update()
  this.ultimoPase=pase
 }
}

// El sol de la maqueta se almacena en caché. Los cuerpos tienen su propio
// pase local de profundidad, centrado en Anahí. Así se conservan las sombras
// de la vegetación y se evita redibujar el camping al flexionar una rodilla.
export function crearSombras(renderer,scene,camera,player,life){
 const n=768,layer=5,matrix=new T.Matrix4(),light=new T.OrthographicCamera(-7.3,7.3,7.3,-7.3,.5,40)
 const target=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,
   depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType)})
 // WebGL 2 compara e interpola las cuatro texelas vecinas en una sola lectura.
 target.depthTexture.compareFunction=T.GreaterEqualCompare
 target.depthTexture.minFilter=target.depthTexture.magFilter=T.LinearFilter
 renderer.initRenderTarget(target)
 const casters=new T.Scene()
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 depth.onBeforeCompile=pesosActivos
 const shadow=scene.userData.pasos
 shadow.uLocalDepth.value=target.depthTexture
 shadow.uLocalMatrix.value=matrix
 light.layers.set(layer)
 // Referencias no propietarias. Cada raíz sigue en el mundo y mantiene
 // su árbol de huesos. El pase de profundidad solo visita estas raíces.
 casters.overrideMaterial=depth
 const mark=obj=>{
  casters.children.push(obj)
  obj.traverse(o=>{if(o.isMesh)o.layers.enable(layer)})
 }
 // El faldón se proyecta en el pase local, con la misma onda que la lona visible.
 const franja=new T.InstancedMesh(new T.BoxGeometry(.381,.32,.094),depth,75)
 franja.layers.set(layer);franja.frustumCulled=false;casters.add(franja)
 // El faldón es el único instanciado en este pase. Su programa necesita
 // el destino local, sin las luces ni la niebla de la escena principal.
 function prepararFranja(){
  const anterior=renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  try{renderer.compile(franja,light,casters)}
  finally{renderer.setRenderTarget(anterior)}
 }
 const m=new T.Matrix4()
 function proyectar(origin){
   franja.visible=Math.abs(origin.x-247)<30&&Math.abs(origin.z-402)<14
   if(!franja.visible)return
   const t=scene.userData.horaToldo.value
   for(let i=0;i<75;i++){
     const x=236.1+Math.floor(i/25)*9.41+(i%25-12)*.377,d=(x-240)*.84
     franja.setMatrixAt(i,m.makeTranslation(x,3.051+.019*Math.sin(t*2.15-d),400.5+.043*Math.cos(t*1.65-d)))
   }
   franja.instanceMatrix.needsUpdate=true
 }
 mark(player.root)
 for(const npc of life.campers)mark(npc.actor.root)
 function ocultar(){shadow.uLocalSun.value=0}
 function update(origin,day,eco){
  if(eco||origin.distanceToSquared(camera.position)>22*22){ocultar();return}
  proyectar(origin)
  light.position.set(-45,70-48*day,-38).normalize().multiplyScalar(19).add(origin)
  light.lookAt(origin);light.updateMatrixWorld(true)
  matrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
  const pending=renderer.shadowMap.needsUpdate,prev=renderer.getRenderTarget()
  renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(target);renderer.render(casters,light)
  renderer.setRenderTarget(prev)
  renderer.shadowMap.needsUpdate=pending
  shadow.uLocalSun.value=.388-.072*day
 }
 // Lo escondido ni se ve ni hace sombra: se coloca una vez y ya no se recalcula hasta que vuelve a verse.
 // Quien juega, siempre: en primera persona no se dibuja, pero sus manos siguen contando.
 const puestos=new WeakSet()
 function recolocar(){
  for(const o of scene.children){
   if(!o.visible&&o!==player.root&&puestos.has(o))continue
   puestos.add(o);o.updateMatrixWorld(true)
  }
 }
 // Las personas del pase local son referencias a los mismos nodos del
 // mundo. Calcular sus huesos una vez para la sombra y la imagen del juego.
 // Las fotos independientes mantienen la actualización normal de Three.
 function dibujar(origin,day,eco,antes){
  const auto=scene.matrixWorldAutoUpdate,previo=pase
  if(auto)recolocar()
  scene.matrixWorldAutoUpdate=casters.matrixWorldAutoUpdate=false
  pase=++siguiente
  try{
   update(origin,day,eco)
   antes()
   renderer.render(scene,camera)
  }finally{
   pase=previo
   scene.matrixWorldAutoUpdate=auto;casters.matrixWorldAutoUpdate=true
  }
 }
 return {update,dibujar,ocultar,prepararFranja,sumar:mark,restar(obj){const i=casters.children.indexOf(obj);if(i>=0)casters.children.splice(i,1)}}
}

export const declaraciones=`
 uniform highp sampler2DShadow uLocalDepth;
 uniform float uLocalSun;
 uniform mat4 uLocalMatrix;
 float sombraPasos(vec3 world){
  if(uLocalSun<.001)return 1.;
  vec3 uvw=(uLocalMatrix*vec4(world,1.)).xyz*.5+.5;
  float edge=max(abs(uvw.x-.5),abs(uvw.y-.5));
  if(edge>=.5||uvw.z>=1.||uvw.z<0.)return 1.;
  vec2 st=uvw.xy*768.-.5;
  vec2 f=fract(st);
  vec2 a=2.-f,b=1.+f;
  vec2 centre=floor(st)+.5;
  vec2 lo=(centre-1.+1./a)/768.;
  vec2 hi=(centre+1.+f/b)/768.;
  float z=uvw.z-.0004;
  float lit=a.x*a.y*texture(uLocalDepth,vec3(lo,z))+
    b.x*a.y*texture(uLocalDepth,vec3(hi.x,lo.y,z))+
    a.x*b.y*texture(uLocalDepth,vec3(lo.x,hi.y,z))+
    b.x*b.y*texture(uLocalDepth,vec3(hi,z));
  return 1.-uLocalSun*(1.-smoothstep(.41,.5,edge))*lit/9.;
 }
`
