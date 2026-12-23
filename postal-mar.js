import {aspecto} from './aspecto.js'
import * as T from 'three'
import {planoPostal} from './encuadre.js'
import {picto} from './pictos.js'
import {pieDeFoto} from './papel.js'

const {PI,atan2,sin,cos}=Math
const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const gira=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k
export function mirarObjetivo(p,q,v){
 const plano=planoPostal(p,q,1.5)
 const a=atan2(plano.cx-p.x,plano.cz-p.z),b=atan2(plano.cx-q.x,plano.cz-q.z)
 const giro=suave(v.t/1.26),risa=suave((v.t-3.18)/.794)
 const junto=atan2(q.x-p.x,q.z-p.z)
 v.anahi=gira(0,gira(a,junto,.427*risa),giro)
 v.mar=gira(0,gira(b,junto+PI,.41*risa),giro)
 v.inclinar=risa
 v.pose=v.t<1.38?'':v.t<3.51?'sonrisa':'risa'
}
// Dibujar una vez con los mismos materiales y el mismo espacio de color
// que usa el paseo. Otra superficie WebGL obligaría a compilar de nuevo
// los materiales justo al disparar. La copia a 2D queda en el navegador.
export async function revelar(renderer,scene,p,q){
 const w=1620,h=1080,plano=planoPostal(p,q,w/h)
 const cam=new T.PerspectiveCamera(plano.fov,w/h,.075,900)
 cam.position.set(plano.cx,plano.y+.209,plano.cz)
 cam.lookAt(plano.x,plano.y,plano.z)
 const papel=document.createElement('canvas')
 papel.width=w;papel.height=h
 const antes=renderer.getSize(new T.Vector2()),escala=renderer.getPixelRatio()
 try{
  renderer.setDrawingBufferSize(w,h,1)
  renderer.render(scene,cam)
  papel.getContext('2d').drawImage(renderer.domElement,0,0)
 }finally{
  // Restablecer el tamaño y el visor antes de dibujar el mismo fotograma
  // en pantalla, incluso al fotografiar en vertical o con resolución variable.
  renderer.setDrawingBufferSize(antes.x,antes.y,escala)
 }
 return papel
}
const tituloToma=['A la de tres','La risa']
// Las copias llevan el borde blanco del papel y el pie escrito a mano.
function papelDeVerano(tomas){
 const tira=document.createElement('canvas'),c=tira.getContext('2d'),dos=tomas.length===2
 tira.width=1720;tira.height=dos?2422:1268
 c.fillStyle='#fdfcf5';c.fillRect(0,0,1720,tira.height)
 for(const [j,{imagen}] of tomas.entries())c.drawImage(imagen,50,49+1108*j)
 c.translate(50,tira.height-(dos?178:128));pieDeFoto(c,1620,dos?150:112,aspecto.nombre+' y Mar')
 return tira
}
export function laboratorio(el,audio,prefs,foto,volver){
 const sala=document.createElement('section')
 sala.id='carreteMar';sala.hidden=true;sala.setAttribute('aria-label','Postal de '+aspecto.nombre+' y Mar')
 el.append(sala)
 let accion=null,v,tomas=[],elegida=0,anterior='',volviendo=false
 const $=n=>sala.querySelector(n)
 function ocultar(){
  if(!accion)return
  accion.retrato=null;accion=null;v=null;tomas=[];sala.hidden=true;sala.replaceChildren()
  el.classList.remove('retratoMar');el.focus({preventScroll:true})
 }
 function cancelar(){
  ocultar();volver()
 }
 function cambiar(i){
  elegida=i
  for(const btn of sala.querySelectorAll('[data-tomamar]'))btn.setAttribute('aria-pressed',String(+btn.dataset.tomamar===i))
  const foto=tomas[i].imagen
  $('.cabMar span').textContent=tituloToma[i]
  foto.setAttribute('role','img');foto.setAttribute('aria-label',i?aspecto.nombre+' y Mar se ríen al mirarse':aspecto.nombre+' y Mar miran a cámara')
  $('.fotoMar').replaceChildren(foto)
 }
 function descargar(dos){
  const copia=papelDeVerano(dos?tomas:[tomas[elegida]])
  copia.toBlob(blob=>{
   if(!blob)return
   const enlace=document.createElement('a'),url=URL.createObjectURL(blob)
   enlace.href=url;enlace.download='La Ballena Alegre · '+aspecto.nombre+' y Mar · '+(dos?'Las dos':tituloToma[elegida])+'.jpg'
   enlace.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
  },'image/jpeg',.966)
  audio.fx('tap')
 }
 function mostrar(){
  const papel=(id,p,texto,titulo)=>`<button id="${id}" title="${titulo}"><i>${picto(p)}</i><span>${texto}</span></button>`
  sala.innerHTML=`<div class="reveladas"><button id="cerrarFotos" aria-label="Volver a la orilla" title="Volver · Esc">${picto('volver')}</button>
   <div><div class="copiaMar"></div></div>
   <div class="eligeMar">${tituloToma.map((n,i)=>`<button data-tomamar="${i}"><span>${n}</span></button>`).join('')}</div>
   <div class="guardaMar">${papel('repetirMar','rebobinar','Repetir','Repetir las dos · R')}${papel('unaMar','disquete','Guardar esta','Guardar la elegida')}${papel('dosMar','fotos','Guardar las dos','Guardar las dos · P')}</div>
  </div>`
  // La copia lleva dentro el pie, así que se monta una vez y solo cambia la foto.
  $('.copiaMar').innerHTML='<div class="fotoMar"></div><div class="cabMar"><span></span><small>Julio de 2005</small></div>'
  for(const b of sala.querySelectorAll('[data-tomamar]')){
   const mini=document.createElement('canvas');mini.width=360;mini.height=240
   mini.getContext('2d').drawImage(tomas[+b.dataset.tomamar].imagen,0,0,360,240);b.prepend(mini)
  }
  for(const b of sala.querySelectorAll('[data-tomamar]'))b.onclick=()=>cambiar(+b.dataset.tomamar)
  $('#repetirMar').onclick=()=>iniciar(accion)
  $('#unaMar').onclick=()=>descargar(false);$('#dosMar').onclick=()=>descargar(true)
  $('#cerrarFotos').onclick=cancelar
  cambiar(0);el.focus({preventScroll:true})
 }
 function iniciar(a){
  accion=a;v=a.retrato={t:0,mar:0,anahi:0,inclinar:0}
  tomas=[];anterior='';volviendo=false
  el.classList.add('retratoMar')
  el.append(sala);sala.hidden=false
  sala.innerHTML=`<div class="marcoMar" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="relojMar" role="status" aria-live="polite"></div><button id="cancelarMar">Cancelar</button>`
  $('#cancelarMar').onclick=cancelar
  el.focus({preventScroll:true});avanzar(0)
 }
 function avanzar(dt){
  if(!v||volviendo)return
  v.t+=dt
  const texto=v.t<3?String(Math.ceil(3-v.t)):v.t<4.22?'Una más…':'¡Ya está!'
  if(texto!==anterior){
   $('.relojMar').textContent=texto;anterior=texto
   if(v.t<3)audio.fx('tap')
  }
 }
 function exponer(){
  if(!v||volviendo)return
  if(v.t>=(tomas.length?4.22:3)&&tomas.length<2){
   const serie=tomas,toma={i:serie.length}
   serie.push(toma)
   foto().then(imagen=>{
    if(serie!==tomas)return
    toma.imagen=imagen
    presentar()
   }).catch(()=>{
    if(serie!==tomas)return
    volviendo=true
    $('.relojMar').textContent='No se pudo revelar'
    $('#cancelarMar').textContent='Volver'
   })
   audio.fx('pic')
   if(!prefs.quieto&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('.marcoMar').animate([{opacity:1},{opacity:.32},{opacity:1}],{duration:218})
  }
  presentar()
 }
 function presentar(){
  if(!volviendo&&v.t>4.54&&tomas.length===2&&tomas.every(o=>o.imagen)){volviendo=true;mostrar()}
 }
 function tecla(k){
  if(k==='Escape')return cancelar()
  const b=document.activeElement,items=Array.from(sala.querySelectorAll('button'))
  if(k==='Tab'||k==='TabInversa'){
   const i=items.indexOf(b)
   items[(i+(k==='Tab'?1:items.length-1)+items.length)%items.length].focus()
  }else if(['KeyE','Enter','Space'].includes(k)&&items.includes(b))b.click()
  else if(volviendo&&$('#dosMar')){
   if(['ArrowRight','Digit2','Numpad2'].includes(k))cambiar(1)
   if(['ArrowLeft','Digit1','Numpad1'].includes(k))cambiar(0)
   if(k==='KeyR')iniciar(accion)
   if(k==='KeyP')descargar(true)
   if(k==='KeyE'&&!items.includes(b))cancelar()
  }
 }
 return {get activa(){return !!accion},iniciar,ocultar,avanzar,exponer,tecla}
}
