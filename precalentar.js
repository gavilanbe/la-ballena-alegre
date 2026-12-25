// Prepara los materiales antes de que hagan falta, unos pocos por fotograma y desde la portada.
import {Material,MeshLambertMaterial,MeshStandardMaterial,WebGLRenderTarget,MeshDepthMaterial,RGBADepthPacking,FrontSide,BackSide,DoubleSide} from 'three'

import {deshace} from './luz-personas.js'
import {materialConcha} from './vivo/conchas3d.js'
import {materialHamaca} from './vivo/hamacas/tela.js'
import {materialMural} from './vivo/recuerdos/mural/tabla.js'
import {periodico} from './vivo/gente/ajuar.js'

// Las variantes se guardan por material. Evitar una cadena, dos listas y un
// identificador nuevo por malla cada vez que se repasa todo el camping.
function variante(o,geo){
 const g=geo.attributes
 return (o.isInstancedMesh?1:0)|(o.instanceColor?2:0)|(o.receiveShadow?4:0)|
  (o.isSkinnedMesh?8:0)|(o.isPoints?16:0)|(o.isLine?32:0)|(o.isSprite?64:0)|
  (g.uv?128:0)|(g.uv1?256:0)|(g.normal?512:0)|(geo.morphAttributes?.position?1024:0)|
  ((g.color?.itemSize||0)<<11)
}
// Dos cosas que no se ven y que se pagan en cada fotograma. Si una malla repetida y una suelta comparten
// material, Three vuelve a buscar el programa cada vez que pasa de una a otra: las repetidas llevan un gemelo
// que lee todo del original (color, mapas, opacidad, uniformes) y solo tiene de suyo el programa. Y un cristal
// de dos caras se pinta dos veces, con cambio de programa entre medias; si no escribe profundidad, de una vez
// queda igual. Va después del primer fotograma, que es cuando los porches ponen su luz a los materiales.
function unSoloPrograma(scene){
 const usos=new Map()
 scene.traverse(o=>{
  const m=o.material
  if(!o.isMesh||!m||Array.isArray(m))return
  if(m.transparent&&m.side===DoubleSide&&!m.depthWrite&&!m.forceSinglePass){m.forceSinglePass=true;m.needsUpdate=true}
  if(m.isShaderMaterial||m.isMeshBasicMaterial)return
  // Sueltas, repetidas y repetidas con color propio: tres programas distintos.
  let u=usos.get(m);if(!u)usos.set(m,u=[[],[],[]])
  u[o.isInstancedMesh?o.instanceColor||o.userData.campo?2:1:0].push(o)
 })
 for(const [m,u] of usos){
  const clases=u.filter(L=>L.length)
  for(const L of clases.slice(1)){
   const g=Object.assign(Object.create(m),{_listeners:undefined})
   for(const o of L)o.material=g
  }
 }
}
export function precalentar(renderer,scene,camera){
 const hecho=new WeakMap(),sombras=new WebGLRenderTarget(4,4),negros=new Map()
 let cola=null,espera=0,cupo=2,total=0
 // compile solo busca luces en la escena de destino. Son las mismas tres
 // para todos los lotes. No recorrer miles de huesos dos veces por tanda.
 const destino=Object.create(scene),sinNiebla=Object.create(destino)
 destino.children=scene.children.filter(o=>o.isLight)
 sinNiebla.fog=null
 const reverso={[FrontSide]:BackSide,[BackSide]:FrontSide,[DoubleSide]:DoubleSide}
 function negro(m){
  const side=m.shadowSide??reverso[m.side]
  const k=side+4*((m.map?m.map.channel+1:0)+8*(m.alphaMap?m.alphaMap.channel+1:0)+(m.alphaTest>0?64:0))
  if(!negros.has(k))negros.set(k,new MeshDepthMaterial({depthPacking:RGBADepthPacking,side,map:m.map||null,alphaMap:m.alphaMap||null,alphaTest:m.alphaTest||0}))
  return negros.get(k)
 }
 function anota(o,m,k,sombra){
  let vistos=hecho.get(m)
  if(!vistos)hecho.set(m,vistos=new Set())
  if(vistos.has(k))return
  vistos.add(k);total++;cola.push([o,m,sombra])
 }
 function mira(o){
  if(!o.material)return
  // Para conocer los atributos no hace falta esculpir las caras ocultas.
  const geo=o.geometriaBase||o.geometry
  if(!geo)return
  const k=variante(o,geo),m=o.material
  if(Array.isArray(m)){
   for(const a of m)anota(o,a,k,false)
   if(o.castShadow)for(const a of m)anota(o,o.customDepthMaterial||negro(a),k,true)
  }else{
   anota(o,m,k,false)
   if(o.castShadow)anota(o,o.customDepthMaterial||negro(m),k,true)
  }
 }
 function reune(){
  cola=[]
  scene.traverse(mira)
  // Lo que ya está a la vista se compila solo. Primero lo escondido.
  cola.sort((a,b)=>(a[0].visible?1:0)-(b[0].visible?1:0))
 }
 const doble=([o,m])=>{const q=Object.create(o);q.material=m;return q}
 // compile pide el enlace pero Three deja la lectura de uniformes y los
 // diagnósticos para el primer dibujo. No pedirlos con la GPU aún ocupada.
 const gl=renderer.getContext(),paralelo=renderer.extensions.has('KHR_parallel_shader_compile')
 const pendientes=[]
 function compila(L,aSombra){
  if(!L.length)return
  const q=L.map(doble),antes=renderer.getRenderTarget()
  if(aSombra)renderer.setRenderTarget(sombras)
  try{renderer.compile({traverse:f=>q.forEach(f),traverseVisible(){}},camera,aSombra?sinNiebla:destino)}
  finally{if(aSombra)renderer.setRenderTarget(antes)}
 }
 function terminar(ms){
  const fin=performance.now()+ms
  while(pendientes.length){
   const p=pendientes[0]
   if(p.program&&!p.isReady())break
   pendientes.shift()
   if(!p.program)continue
   // Solo se omiten los logs de shaders enlazados con éxito. Ante un
   // fallo se mantiene íntegro el diagnóstico de Three.
   const debug=renderer.debug,comprobar=debug.checkShaderErrors
   if(gl.getProgramParameter(p.program,gl.LINK_STATUS))debug.checkShaderErrors=false
   try{p.getUniforms()}finally{debug.checkShaderErrors=comprobar}
   if(performance.now()>=fin)break
  }
 }
 // Aprovechar el montaje del menú para que la GPU ya trabaje en los
 // programas del mundo. En equipos sin compilación paralela, por tandas.
 function lanzar(prepararFranja){
  if(!cola?.length)return
  unSoloPrograma(scene)
  // Estos objetos se crean por proximidad o al ganar un premio, fuera
  // del primer recorrido de la escena. El papel aporta el mismo canal UV
  // que las láminas y el cromo. Solo se enlazan programas, no hay dibujo.
  const hoja=periodico().alas[0],map=hoja.material.map
  const lamina=new MeshStandardMaterial({map,emissiveMap:map})
  const cromo=new MeshLambertMaterial({map,side:DoubleSide})
  lamina.onBeforeCompile=cromo.onBeforeCompile=deshace
  const mural=materialMural(scene,{})
  mural.map=map
  const tardios=[hoja.material,lamina,cromo,mural,materialHamaca(0),materialConcha('cristal')]
  const lote=tardios.map(m=>[hoja,m,false])
  // Variantes de compilación con sus propios listeners y sin crear
  // texturas, geometrías ni alterar materiales que ya están en escena.
  const copia=(m,cambios)=>Object.assign(Object.create(m),{_listeners:undefined},cambios)
  function varianteDe(busca,cambios,objeto){
   const par=cola.find(([,m,s])=>!s&&busca(m))
   if(!par)return
   const [o,m]=par
   lote.push([objeto||o,copia(m,cambios),false])
  }
  // Los comensales son transparentes sin recorte alfa. Three enlaza
  // ambos lados por separado al entrar en el self.
  for(const nombre of ['Persona','Rasgos']){
   varianteDe(m=>m.name===nombre&&m.isMeshStandardMaterial&&!m.transparent,{transparent:true})
  }
  // Luciérnagas, casco y luces del ferri y objetos de colección.
  const normal=Material.prototype.onBeforeCompile
  // En vertical, desde la entrada ya se ven el rótulo, la sombrilla y
  // el vidrio del carrito, además del globo de los planes.
  lote.push([hoja,copia(lamina,{emissiveMap:null,onBeforeCompile:normal}),false],
   [hoja,copia(lamina,{map:null,emissiveMap:null,onBeforeCompile:normal,side:DoubleSide,flatShading:true,vertexColors:true}),false],
   [hoja,copia(lamina,{map:null,emissiveMap:null,transparent:true}),false])
  varianteDe(m=>m.isSpriteMaterial&&m.map,{fog:false,toneMapped:false,alphaTest:0})
  varianteDe(m=>m.isPointsMaterial&&m.map,{fog:false,vertexColors:true,toneMapped:false})
  varianteDe(m=>m.isMeshLambertMaterial&&!m.map&&m.onBeforeCompile===normal,{fog:false,vertexColors:true,transparent:false,side:FrontSide},hoja)
  varianteDe(m=>m.isMeshBasicMaterial&&!m.map&&m.onBeforeCompile===normal,{fog:false,vertexColors:false,transparent:true,toneMapped:false,side:FrontSide},hoja)
  varianteDe(m=>m.isMeshPhongMaterial&&!m.map&&!m.envMap&&m.onBeforeCompile===normal,{vertexColors:true,transparent:false,side:DoubleSide},hoja)
  // El tejido de las pistas se dibuja por ambos lados en un solo pase.
  varianteDe(m=>m.isMeshLambertMaterial&&!m.map&&m.onBeforeCompile===normal,{map,vertexColors:false,transparent:true,side:DoubleSide,forceSinglePass:true},hoja)
  // Los montículos de la orilla usan el shader del terreno, con el
  // color de cada instancia ya incorporado en el color de los vértices.
  const suelo=cola.find(([o,,s])=>!s&&o.isInstancedMesh&&o.instanceColor&&o.geometry.attributes.nivelLocal)
  if(suelo)lote.push([Object.assign(Object.create(suelo[0]),{instanceColor:null}),suelo[1],false])
  const programas=renderer.info.programs,desde=programas.length
  prepararFranja()
  // Si el enlace bloquea, repartirlos entre las primeras tandas de portada.
  if(!paralelo){cola.unshift(...lote);return}
  cola.push(...lote)
  // Limitar las consultas síncronas a los programas de la carga.
  // Al recorrer el mundo solo se lanzan las nuevas compilaciones.
  compila(cola.filter(e=>!e[2]),false);compila(cola.filter(e=>e[2]),true)
  for(let i=desde;i<programas.length;i++)pendientes.push(programas[i])
  cola.length=0
 }
 function avanza(dt,ms=3.5){
  if(pendientes.length)terminar(ms*.5)
  if(!cola){if((espera-=dt)>0)return;reune();return}
  if(!cola.length){cola=null;espera=2.5;return}
  const t=performance.now(),L=cola.splice(0,Math.round(cupo));compila(L.filter(e=>!e[2]),false);compila(L.filter(e=>e[2]),true)
  const va=performance.now()-t;cupo=Math.max(1,Math.min(12,cupo*Math.min(1.6,Math.max(.4,ms/Math.max(va,.2)))))
 }
 return {avanza,lanzar,get quedan(){return (cola?.length??0)+pendientes.length},get hechos(){return total}}
}
