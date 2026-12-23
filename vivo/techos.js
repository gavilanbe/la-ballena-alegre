// Dónde se está a cubierto. Se mira el camping desde arriba una vez cada pocos metros y se guarda la altura
// de lo que haya: tejados, toldos, sombrillas. Las copas de los pinos no cuentan: ahí también llueve.
import * as T from 'three'
const {abs,round,max,min}=Math
export const LADO=46,N=256,ALTO=15
export function crearTechos(K){
 const cam=new T.OrthographicCamera(-LADO/2,LADO/2,LADO/2,-LADO/2,0,ALTO+2),T0=K.scene.userData.tiempo,mat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,blending:T.NoBlending}),datos=new Uint8Array(N*N*4),centro=T0.centroTecho
 let rt=null,pide=0,hay=false;cam.up.set(0,0,-1)
 function mira(renderer){
  const {scene}=K,copa=scene.userData.arboleda?.copa,no=[],x=round(K.p.x),z=round(K.p.z),antes=renderer.getRenderTarget(),fondo=scene.background,niebla=scene.fog,color=new T.Color(),alfa=renderer.getClearAlpha();renderer.getClearColor(color)
  rt||=new T.WebGLRenderTarget(N,N,{magFilter:T.NearestFilter,minFilter:T.NearestFilter,generateMipmaps:false})
  const gente=new Set([K.player.root,...K.gente.map(b=>b.actor.root),...scene.children.filter(o=>o.name.startsWith('Figurante'))]);scene.traverse(o=>{if(gente.has(o)||(o.isMesh||o.isPoints||o.isSprite||o.isLine)&&(!o.castShadow||o.material===copa||o.isSprite||o.isPoints)){if(o.isMesh&&o.children.length&&!gente.has(o)){no.push([o,o.layers.mask]);o.layers.mask=0}else if(o.visible){no.push([o]);o.visible=false}}})
  cam.position.set(x,ALTO,z);cam.lookAt(x,0,z);cam.updateMatrixWorld();const auto=renderer.shadowMap.autoUpdate,nec=renderer.shadowMap.needsUpdate,al=scene.onAfterRender;renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false;scene.background=null;scene.fog=null;scene.overrideMaterial=mat;scene.onAfterRender=()=>{}
  try{renderer.setRenderTarget(rt);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,N,N,datos);centro.value.set(x,z);T0.techo.value=rt.texture;hay=true}
  finally{scene.overrideMaterial=null;scene.background=fondo;scene.fog=niebla;scene.onAfterRender=al;renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=nec;renderer.setRenderTarget(antes);renderer.setClearColor(color,alfa);for(const [o,m] of no)if(m!=null)o.layers.mask=m;else o.visible=true}
 }
 // La altura de lo que hay encima de un punto, o -2 si no hay nada.
 function alto(x,z){if(!hay)return -2;const i=((x-centro.value.x)/LADO+.5)*N|0,j=(.5-(z-centro.value.y)/LADO)*N|0;if(i<0||j<0||i>=N||j>=N)return -2;const k=(j*N+i)*4,d=datos[k+3]/256+datos[k+2]/65536+datos[k+1]/16777216;return d>.998?-2:ALTO-d*(ALTO+2)}
 return {alto,mira,cubierto:(x,z,y=0)=>alto(x,z)>y+1.25||K.bajoTecho(x,z),centro,get listo(){return hay},
  // Hay que verlo todo de una vez: se aprovecha el dibujo en que se rehacen las sombras, que no recorta nada.
  tick(quiere){const r=K.renderer;if(!r.isWebGLRenderer)return;if(pide>0){if(--pide===0)mira(r);return}
   if(quiere&&(!hay||abs(K.p.x-centro.value.x)>8||abs(K.p.z-centro.value.y)>8)){r.shadowMap.needsUpdate=true;pide=1}}}
}
