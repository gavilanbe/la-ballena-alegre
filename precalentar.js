// Prepara los materiales antes de que hagan falta, unos pocos por fotograma y desde la portada.
// Estrenar uno delante de quien juega cuesta entre 10 y 70 ms. Pedido con tiempo, casi nada: lo
// compila la tarjeta gráfica por su cuenta y, cuando aparece, ya está.
import {WebGLRenderTarget,MeshDepthMaterial,RGBADepthPacking,FrontSide,BackSide,DoubleSide} from 'three'
// Lo que hace que un mismo material pida otro programa.
const variante=(o,m)=>{const g=o.geometry.attributes;return m.uuid+'|'+[o.isInstancedMesh,o.instanceColor,o.receiveShadow,o.isSkinnedMesh,o.isPoints,o.isLine,o.isSprite,g.color?.itemSize,g.uv,g.uv1,g.normal,o.geometry.morphAttributes?.position].map(v=>v===true?1:v?typeof v==='number'?v:1:0).join('')}
// `encargos`: lo que conviene tener hecho antes de que se pida (el menú, el fondo de los paneles…).
// Se hacen de uno en uno, cuando ya no queda nada en la cola.
export function precalentar(renderer,scene,camera,encargos=[]){
 const hecho=new Set(),sombras=new WebGLRenderTarget(4,4),negros=new Map(),sinNiebla=Object.create(scene);sinNiebla.fog=null;let cola=null,espera=0,cupo=2
 // Lo que no trae sombra propia la echa con el material negro de three, que cambia con la cara y el recorte.
 function negro(m){
  const side=m.shadowSide??{[FrontSide]:BackSide,[BackSide]:FrontSide,[DoubleSide]:DoubleSide}[m.side],k=[side,m.map?.channel,m.alphaMap?.channel,m.alphaTest>0].join()
  if(!negros.has(k))negros.set(k,new MeshDepthMaterial({depthPacking:RGBADepthPacking,side,map:m.map||null,alphaMap:m.alphaMap||null,alphaTest:m.alphaTest||0}))
  return negros.get(k)}
 function reune(){
  cola=[]
  const mira=o=>{
   if(!o.material||!o.geometry)return
   for(const m of [].concat(o.material)){const k=variante(o,m);if(!hecho.has(k)){hecho.add(k);cola.push([o,m,false])}}
   // Una copa echa su sombra con un material propio, que se pinta en otro lienzo.
   if(o.castShadow)for(const m of [].concat(o.material)){const d=o.customDepthMaterial||negro(m),k=variante(o,d);if(!hecho.has(k)){hecho.add(k);cola.push([o,d,true])}}
  }
  scene.traverse(mira)
  // Lo que ya está a la vista se compila solo; primero, lo escondido.
  cola.sort((a,b)=>(a[0].visible?1:0)-(b[0].visible?1:0))
 }
 // El objeto tal cual, pero solo él y con ese material: ni hijos ni sitio en la escena.
 const doble=([o,m])=>{const q=Object.create(o);q.material=m;return q}
 function compila(L,aSombra){
  if(!L.length)return
  const q=L.map(doble),antes=renderer.getRenderTarget()
  if(aSombra)renderer.setRenderTarget(sombras)
  renderer.compile({traverse:f=>q.forEach(f),traverseVisible(){}},camera,aSombra?sinNiebla:scene)
  if(aSombra)renderer.setRenderTarget(antes)
 }
 // Una tanda por fotograma, de lo que quepa en `ms`. Al acabar, vuelve a mirar de vez en cuando.
 function avanza(dt,ms=3.5){
  if(!cola){if((espera-=dt)>0)return;reune();return}
  if(!cola.length){if(encargos.length)return encargos.shift()();cola=null;espera=2.5;return}
  const t=performance.now(),L=cola.splice(0,Math.round(cupo));compila(L.filter(e=>!e[2]),false);compila(L.filter(e=>e[2]),true)
  const va=performance.now()-t;cupo=Math.max(1,Math.min(12,cupo*Math.min(1.6,Math.max(.4,ms/Math.max(va,.2)))))
 }
 return {avanza,get quedan(){return cola?.length??0},get hechos(){return hecho.size}}
}
