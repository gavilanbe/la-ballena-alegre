import {aspecto as elegido} from './aspecto.js'
import * as T from 'three'
import {crearPersonaje} from './personaje.js'
import {figura,movimiento,marcarPuesto} from './bolsillos.js'
import {picto} from './pictos.js'
import {mando} from './panel.js'

// Un solo maniquí, independiente de la animación, el agua y la posición del mundo.
let perchero
function modelo(){
 const gl=new T.WebGLRenderer({alpha:true,antialias:true}),anahi=crearPersonaje()
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,12),escena=new T.Scene()
 const sol=new T.DirectionalLight('#fff0dd',2.24),borde=new T.DirectionalLight('#ffe3a2',2.1)
 sol.position.set(-3,4,5);borde.position.set(1,3,-4)
 escena.add(anahi.root,sol,borde,new T.HemisphereLight('#fffaff','#ffe3cc',2.07))
 const cv=gl.domElement
 cv.id='maniqui';cv.tabIndex=0
 cv.setAttribute('aria-label','Anahí en 3D. Arrastra o usa las flechas para girar.')
 cam.position.set(0,1.08,4);cam.lookAt(0,.82,0)
 let t=0
 function pintar(dt,giro,pose,traje){
  const w=cv.clientWidth,h=cv.clientHeight
  if(!w||!h)return
  const factor=Math.min(2,Math.max(1.25,devicePixelRatio),850/h)
  const ancho=Math.round(w*factor),alto=Math.round(h*factor)
  if(cv.width!==ancho||cv.height!==alto){
   gl.setSize(ancho,alto,false)
   cam.top=Math.max(.93,.5*h/w);cam.bottom=-cam.top
   cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
  }
  t+=dt
  anahi.root.rotation.y=giro
  anahi.update(t,dt,{speed:0,vy:0,grounded:true,banador:traje.agua,portrait:pose,portraitTime:t,action:'idle',walked:0,focus:true,gaze:0})
  gl.render(escena,cam)
 }
 return {pintar,cv,anahi}
}
const poses=[['','Quieta'],['sonrisa','Sonrisa'],['saludo','Saludo'],['guino','Guiño'],['risa','Risa']]
export function probador(panel,{prefs,traje,cambiar,cerrar,retrato,aspecto,sonar,bloqueado,bici}){
 const inicio={...traje}
 const botones=[['rayas',elegido.look?'La mía':'Rayas'],['blusa','Blusa'],['sombrero','Sombrero'],['gafas','Bañador']]
 panel.innerHTML=`<div class="vitrina deRopa"><div class="espejo"><div class="toldo"></div><div class="mandosGiro"><button aria-label="Girar a la izquierda">${picto('volver')}</button><button id="gestoAnahi">Posar</button><button aria-label="Girar a la derecha">${picto('flecha')}</button></div></div>
 <div class="garaje" id="garaje">${bici?'':`<i class="silueta">${picto('bici')}</i>${mando('buscaBici','flecha','Ir a por la bici')}`}</div></div>
 <aside class="ficha deRopa" id="estiloEquipo"><div class="armario">${botones.map(([k,n])=>`<button data-look="${k}">${figura(k)}<b>${n}</b></button>`).join('')}</div>
 <span id="conjunto" role="status"></span><div class="row">${mando('verAspecto','cara','Aspecto')}${mando('verAnahi','camara','Retrato')}${mando('deshacerLook','rebobinar','Deshacer','cream')}</div>${bici?'<div class="letrero"><h3>La bici</h3><span id="tallerNota"></span><div id="opColor"></div></div>'+bici:''}</aside>`
 const {pintar,anahi,cv}=perchero??=modelo()
 const q=s=>panel.querySelector(s),espejo=q('.espejo'),botonesRopa=panel.querySelectorAll('[data-look]')
 espejo.prepend(cv)
 let vista=.15,giro=.15,gesto=0,mano,id=0,antes=0,visible=true,abierto=true
 const calma=()=>!movimiento(prefs)
 function ver(t){
  id=0
  if(!visible||!abierto)return
  const dt=Math.min(.07,(t-antes)/1000)
  if(dt>=1/25||!antes||mano){
   antes=t
   vista+=calma()||mano?giro-vista:(giro-vista)*(1-Math.exp(-dt*14))
   pintar(dt,vista,poses[gesto][0],traje)
  }
  if(!calma())id=requestAnimationFrame(ver)
 }
 function refrescar(){
  if(!abierto)return
  if(calma()){vista=giro;pintar(.06,vista,poses[gesto][0],traje)}
  else if(!id)id=requestAnimationFrame(ver)
 }
 const pantalla=new IntersectionObserver(([d])=>{visible=d.isIntersecting;if(visible)refrescar()})
 const tamano=new ResizeObserver(refrescar)
 pantalla.observe(cv);tamano.observe(cv)
 function sincronizar(){
  const {agua,blusa,sombrero}=traje
  anahi.camiseta(blusa);anahi.sombrero(sombrero)
  const estado={rayas:!agua&&!blusa,blusa:!agua&&blusa,sombrero:!agua&&sombrero,gafas:agua}
  for(const b of botonesRopa){
   b.setAttribute('aria-pressed',String(estado[b.dataset.look]))
   b.disabled=!!bloqueado
  }
  q('#deshacerLook').disabled=Object.keys(inicio).every(k=>inicio[k]===traje[k])
  q('#conjunto').textContent=bloqueado||(agua?'Bañador y gafas':(blusa?'Blusa blanca':'Camiseta de rayas')+(sombrero?' y sombrero':''))
  espejo.classList.toggle('mar',agua)
  refrescar()
 }
 function elegir(k,b){
  if(k==='volver')Object.assign(traje,inicio)
  else if(k==='gafas')traje.agua=!traje.agua
  else{
   if(k==='sombrero')traje.sombrero=traje.agua||!traje.sombrero
   else traje.blusa=k==='blusa'
   traje.agua=false
  }
  cambiar(traje);sincronizar();sonar('broche');marcarPuesto(b,prefs)
  if(!calma())cv.animate([{transform:'scale(1)'},{transform:'scale(.96,1.035)'},{transform:'none'}],{duration:285})
 }
 for(const b of botonesRopa)b.onclick=()=>elegir(b.dataset.look,b)
 q('#deshacerLook').onclick=e=>elegir('volver',e.currentTarget)
 q('#verAnahi').onclick=retrato
 q('#verAspecto').onclick=aspecto;q('#verAspecto').disabled=!!bloqueado
 q('#gestoAnahi').onclick=()=>{
  giro=Math.round(giro/(2*Math.PI))*Math.PI*2
  gesto=(gesto+1)%poses.length;q('#gestoAnahi').textContent=gesto?poses[gesto][1]:'Posar'
  if(calma())for(let j=0;j<7;j++)pintar(.065,giro,poses[gesto][0],traje)
  sonar('tap');refrescar()
 }
 function girar(signo){giro+=signo*Math.PI/3;refrescar()}
 q('.mandosGiro button:first-child').onclick=()=>girar(-1)
 q('.mandosGiro button:last-child').onclick=()=>girar(1)
 cv.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.code)){
   e.stopPropagation();e.preventDefault();girar(e.code==='ArrowRight'?1:-1)
  }
 }
 cv.onpointerdown=e=>{mano=[e.pointerId,e.clientX,vista];cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(mano&&mano[0]===e.pointerId){giro=mano[2]+(e.clientX-mano[1])*.022;refrescar()}}
 cv.onlostpointercapture=()=>{mano=null}
 sincronizar()
 pintar(.058,vista,'',traje)
 return ()=>{
  abierto=false;cancelAnimationFrame(id);pantalla.disconnect();tamano.disconnect()
  cv.onpointerdown=cv.onpointermove=cv.onkeydown=cv.onlostpointercapture=null
  cv.remove()
 }
}
