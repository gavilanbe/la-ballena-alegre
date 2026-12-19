import * as T from 'three'

// Una sola imagen para el espejo visible más próximo. Cámara detrás del
// azogue, con el propio rectángulo de vidrio como ventana de proyección.
// No se vuelve a dibujar el camping ni se actualizan sus mapas de sombra.
export function espejosDeAseo(){
 const lista=[],ojo=new T.PerspectiveCamera(),sala=new T.Scene()
 const relleno=new T.HemisphereLight(0xfff9e3,0xe3c4a0,1.8)
 const sol=new T.DirectionalLight(0xfff2d2,1.64)
 sol.position.set(-2,6,3)
 // Solo se ve por los huecos al fondo, igual que el decorado del pinar.
 // La luz baja al suelo y las copas difusas indican el exterior a contraluz.
 const fondo=document.createElement('canvas')
 fondo.width=256;fondo.height=96
 const ctx=fondo.getContext('2d')
 const g=ctx.createLinearGradient(0,0,0,96)
 for(const [u,color] of [[0,'#83bace'],[.41,'#cae7dd'],[.45,'#9baf69'],[.5,'#e1cc9a'],[1,'#b29466']])g.addColorStop(u,color)
 ctx.fillStyle=g;ctx.fillRect(0,0,256,96)
 for(let j=0;j<21;j++){
  const x=j*13+3*Math.sin(j),h=46+6*Math.cos(j*2.35)
  ctx.fillStyle='#886d4d';ctx.fillRect(x,0,2,h)
  ctx.fillStyle=j%2?'#669260':'#89a65a'
  ctx.beginPath();ctx.ellipse(x,-4+12*Math.sin(j),19,17,0,0,7);ctx.fill()
 }
 const fondoTex=new T.CanvasTexture(fondo)
 fondoTex.colorSpace=T.SRGBColorSpace;sala.background=fondoTex
 sala.add(relleno,sol)
 const frustum=new T.Frustum(),pv=new T.Matrix4(),v=new T.Vector3(),dir=new T.Vector3()
 const cristal=new T.MeshBasicMaterial({color:0xe9f5ef,toneMapped:false})
 const anteriores=new T.Vector3(1e5,1e5,1e5)
 let destino,actual,ultimo=-1000
 function registrar(grupo,centro,alto,ancho,h){
  const u=new T.Vector3(Math.cos(centro.a),0,Math.sin(centro.a))
  const n=new T.Vector3(-u.z,0,u.x)
  const p=new T.Vector3(centro.x,centro.base+alto,centro.z)
  const geo=new T.PlaneGeometry(ancho,h)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
  const m=new T.Mesh(geo,cristal)
  m.position.copy(p);m.rotation.y=-centro.a;m.visible=false
  m.name='Espejo del aseo '+centro.id
  // Hermano del bloque. No aparece en la escena reflejada.
  grupo.parent.add(m)
  lista.push({m,p,n,u,ancho,h,grupo,esfera:new T.Sphere(p,Math.hypot(ancho,h)*.5)})
 }
 function dibujar(renderer,camera,bruna,t,ligero=false){
  if(actual)actual.m.visible=false
  let elegido=null,dos=ligero?4.6**2:12.4**2,listo=false
  const c=camera.position
  for(const s of lista){
   const d=s.p.distanceToSquared(c)
   if(d>dos||!s.grupo.visible)continue
   if(!listo){
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    listo=true
   }
   if(!frustum.intersectsSphere(s.esfera)||v.subVectors(c,s.p).dot(s.n)<.13)continue
   if(Math.abs(v.dot(s.u))>s.ancho/2+.42||Math.abs(c.y-s.p.y)>1.67)continue
   elegido=s;dos=d
  }
  if(!elegido){actual=null;return}
  const {p,n,u,ancho,h,grupo,m}=elegido
  if(elegido===actual&&bruna&&t>=ultimo&&t-ultimo<(ligero?1/18:1/30)&&anteriores.distanceToSquared(c)<.001){
   m.visible=true;return
  }
  if(!destino){
   destino=new T.WebGLRenderTarget(512,160,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
   cristal.map=destino.texture;cristal.needsUpdate=true
  }
  anteriores.copy(c);ultimo=t;actual=elegido
  v.subVectors(c,p)
  const distancia=v.dot(n),lateral=v.dot(u),y=v.y
  ojo.position.copy(c).addScaledVector(n,-2*distancia)
  ojo.lookAt(dir.copy(ojo.position).add(n))
  ojo.near=distancia+.007;ojo.far=distancia+17
  const k=ojo.near/distancia
  ojo.projectionMatrix.makePerspective((lateral-ancho*.5)*k,(lateral+ancho*.5)*k,(h*.5-y)*k,(-h*.5-y)*k,ojo.near,ojo.far)
  ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert()
  const ant=renderer.getRenderTarget(),sombras=renderer.shadowMap.needsUpdate
  const previa=bruna?.visible,techo=grupo.children.filter(q=>q.name.includes(' · cubierta ')&&!q.visible)
  // Los nodos mantienen su padre original, su transformada y sus esqueletos.
  // El avatar sigue apareciendo cuando la cámara pasa a primera persona.
  const hijos=sala.children
  const nAntes=hijos.length
  try{
   for(const q of techo)q.visible=true
   hijos.push(grupo)
   if(bruna&&bruna.position.distanceToSquared(p)<85){
    bruna.visible=true;hijos.push(bruna)
   }
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(destino)
   renderer.render(sala,ojo)
  }finally{
   renderer.setRenderTarget(ant)
   renderer.shadowMap.needsUpdate=sombras
   hijos.length=nAntes
   if(bruna)bruna.visible=previa
   for(const q of techo)q.visible=false
  }
  m.visible=true
 }
 return {registrar,dibujar,lista}
}
