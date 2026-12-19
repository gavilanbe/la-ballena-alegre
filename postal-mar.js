import * as T from 'three'
import {planoPostal} from './encuadre.js'
import {icon} from './ui.js'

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
function papelDeVerano(tomas){
 const tira=document.createElement('canvas'),c=tira.getContext('2d')
 const varias=tomas.length===2,ancho=1720
 tira.width=ancho;tira.height=varias?2422:1268
 c.fillStyle='#fffae9';c.fillRect(0,0,ancho,tira.height)
 for(const [j,{imagen,i}] of tomas.entries()){
  const y=49+1154*j
  c.drawImage(imagen,50,y)
  c.fillStyle='#173e49';c.beginPath();c.roundRect(81,y+30,116,53,24);c.fill()
  c.font='30px Lilita';c.fillStyle='#fff5cf';c.fillText(i?'02 / 02':'01 / 02',96,y+67)
  if(varias&&!j){
   c.beginPath();c.moveTo(41,1166);c.lineTo(1679,1166);c.lineWidth=3;c.strokeStyle='#cbbfa5';c.setLineDash([12,12]);c.stroke();c.setLineDash([])
  }
 }
 const y=tira.height-66
 c.fillStyle='#193e48';c.font='66px Lilita';c.fillText('Anahí y Mar',52,y+13)
 c.fillStyle='#aa432e';c.font='900 34px Nunito';c.textAlign='right'
 c.fillText('La Ballena Alegre   ·   Julio de 2005',1664,y+6)
 c.lineWidth=8;c.lineCap='round'
 for(let i=0;i<2;i++){
  c.strokeStyle=i?'#159888':'#f29a42';c.beginPath();c.moveTo(457,y-18+i*19)
  for(let x=457;x<719;x+=52)c.bezierCurveTo(x+14,y-36+i*19,x+38,y+i*19,x+52,y-18+i*19)
  c.stroke()
 }
 return tira
}
export function laboratorio(el,audio,prefs,foto,volver){
 const sala=document.createElement('section')
 sala.id='carreteMar';sala.hidden=true;sala.setAttribute('aria-label','Postal de Anahí y Mar')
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
  foto.setAttribute('role','img');foto.setAttribute('aria-label',i?'Anahí y Mar se ríen al mirarse':'Anahí y Mar miran a cámara')
  $('.copiaMar').replaceChildren(foto)
 }
 function descargar(dos){
  const copia=papelDeVerano(dos?tomas:[tomas[elegida]])
  copia.toBlob(blob=>{
   if(!blob)return
   const enlace=document.createElement('a'),url=URL.createObjectURL(blob)
   enlace.href=url;enlace.download='La Ballena Alegre · Anahí y Mar · '+(dos?'Las dos':elegida?'La risa':'A la de tres')+'.jpg'
   enlace.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
  },'image/jpeg',.966)
  audio.fx('tap')
 }
 function mostrar(){
  sala.innerHTML=`<div class="reveladas">
   <div class="cabMar"><span>Anahí y Mar</span><small>Julio de 2005</small><button aria-label="Volver a la orilla" id="cerrarFotos">${icon('x')}</button></div>
   <div class="copiaMar"></div>
   <div class="eligeMar"><button data-tomamar="0">01 · A la de tres</button><button data-tomamar="1">02 · La risa</button></div>
   <div class="guardaMar"><button id="repetirMar" title="Repetir las dos tomas">Repetir</button><button id="unaMar">Guardar esta</button><button id="dosMar">Guardar las dos</button></div>
  </div>`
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
