import {crearCola} from './cola.js'
import {figura} from './bolsillos.js'
import {picto} from './pictos.js'
import {guias,pulso,tiempos} from './contactos.js'
import {crearExtra} from './extras.js'
import {crearBandeja} from './autoservicio.js'
import {self,localSelf,puestos,mesasSelf,orientacionSelf,ang} from './mostrador.js'
const nombres=['Ensalada','Gazpacho','Paella','Tortilla','Sandía','Flan','Ventana','Interior']
const titulos=['Elige el primero','¿Y de segundo?','Un postre','Elige tu mesa']
const {PI,sin,cos,hypot,atan2,exp}=Math
const suavizar=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const giro=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
const formas=['ensalada','gazpacho','paella','tortilla','sandia','flan'],vistas=['sol','comer']
const dibujo=n=>n<6?figura(formas[n],'i'):`<i>${picto(vistas[n-6])}</i>`
export function prepararServicio(scene,audio,cancelar){
 const bandeja=crearBandeja(scene),ui=document.createElement('section')
 ui.id='autoservicio';ui.hidden=true;ui.setAttribute('aria-label','Self-service')
 document.body.appendChild(ui)
 const cola=crearCola(scene,bandeja)
 let pedido=null,seleccion=0
 const caja=crearExtra(21,true),[cx,cz]=self(-3.104,4.099)
 caja.root.name='Self-service · caja'
 caja.root.position.set(cx,.282,cz);caja.root.rotation.y=PI/2-ang
 scene.add(caja.root)
 let saludo=-8,cerca=false
 function atender(t,dt,p){
  cola.actualizar(t,dt,p,pedido)
  const dx=p.x-cx,dz=p.z-cz,d=dx*dx+dz*dz
  caja.root.visible=d<35*35
  if(!caja.root.visible){cerca=false;return}
  if(!cerca&&d<13&&dx>0){cerca=true;saludo=t}
  if(d>22)cerca=false
  const mira=dx>0&&d<57
  caja.update(t,dt,{lookYaw:mira?Math.max(-1,Math.min(1,ang-atan2(dz,dx))):.24*sin(t*.71),
   lookPitch:mira?.104:0,action:cerca&&t-saludo<2?'wave':'idle',actionTime:t-saludo})
 }
 function pintar(){
  const o=pedido,i=o.lista.length
  const txt=o.espera?titulos[i]:o.fase==='mesa'?'¡Buen provecho!':o.fase==='andar'?'A la mesa':i===3?'Pasamos por caja':i===0?'Coge la bandeja':'Desliza la bandeja'
  ui.innerHTML=`<header><b>${txt}</b><button aria-label="Salir del self-service" id="dejarPedido">${picto('cerrar')}</button></header>`+
   (o.espera?`<div class="escoge">${[0,1].map(n=>`<button data-op="${n}" class="${i===3?'mesa':''}"><kbd>${n+1}</kbd>${dibujo(2*i+n)}<span>${nombres[2*i+n]}</span></button>`).join('')}</div>`:'')+
   (i||o.espera?`<div class="elegidos">${[0,1,2].map(j=>o.lista[j]==null?`<b class="${j===i&&o.espera?'toca':''}"></b>`:`<span title="${nombres[o.lista[j]]}">${dibujo(o.lista[j])}</span>`).join('')}</div>`:'')+
   (o.fase==='mesa'?`<button id="finComida"><i>${picto('caminar')}</i><u>Levantarse</u><kbd>E</kbd></button>`:'')
  ui.querySelector('#dejarPedido').onclick=dejar
  if(o.fase==='mesa')ui.querySelector('#finComida').onclick=dejar
  for(const el of ui.querySelectorAll('[data-op]'))el.onclick=()=>elegir(+el.dataset.op)
  marcar(0)
 }
 function marcar(i){
  seleccion=i
  for(const el of ui.querySelectorAll('[data-op]'))el.setAttribute('aria-pressed',String(+el.dataset.op===i))
 }
 function elegir(k){
  const o=pedido
  if(!o?.espera)return
  o.espera=false;o.edad=0;o.libre=false
  if(o.lista.length<3){
   o.lista.push(o.lista.length*2+k)
   o.fase='guias';audio.fx('cucharas')
  }else{
   o.fase='andar';o.silla=k===0?1:0;o.signo=k===0?1:-1
   audio.fx('bandeja')
  }
  pintar()
 }
 function iniciar(o){
  pedido=o;Object.assign(o,{lista:[],soporte:{},espera:false,fase:'guias',edad:0,t:0,duration:Infinity,rumbo:-.854,cam:.334,zoom:2.79})
  document.body.classList.add('enSelf')
  ui.hidden=false;pintar();audio.fx('open')
 }
 function terminar(){
  pedido=null;ui.hidden=true;ui.replaceChildren()
  document.body.classList.remove('enSelf');bandeja.ocultar()
 }
 function tecla(k){
  if(!pedido)return false
  if(pedido.saliendo)return true
  if(k==='Escape'){dejar();return true}
  if(k==='Enter'||k==='KeyE'||k==='Space'){
   if(pedido.fase==='mesa')dejar()
   else if(pedido.espera)elegir(seleccion)
   return true
  }
  if(k==='ArrowLeft'||k==='KeyA')marcar(0)
  if(k==='ArrowRight'||k==='KeyD')marcar(1)
  if(k==='Digit1'||k==='Numpad1')elegir(0)
  if(k==='Digit2'||k==='Numpad2')elegir(1)
  return true
 }
 // Primero ceder el peso y después retirar las manos. Un cierre forzado
 // (viaje, nueva partida) conserva la salida inmediata de terminar().
 function dejar(){
  const o=pedido
  if(!o||o.saliendo)return
  o.saliendo={t:0,cuchara:o.tComida,agarre:o.agarre||0,pago:o.pago||0}
  o.espera=false
  ui.hidden=true
 }
 function avanzar(o,dt,p,m,rumbo){
  const salida=o.saliendo
  if(salida){
   salida.t+=dt
   const f=suavizar(salida.t/.31)
   o.pago=salida.pago*(1-f)
   o.agarre=salida.agarre*(1-f)
   if(o.fase==='mesa'){
    m.seatMix=1
    if(salida.cuchara>.065&&salida.cuchara<2.1){
     o.tComida=salida.cuchara+(2.16-salida.cuchara)*suavizar(salida.t/.242)
     if(o.tComida>=2.1)bandeja.devolver()
    }
   }
   if(o.fase==='andar'){
    // Acompañar la bajada hasta que el objeto se guarda en las manos.
    salida.y??=o.soporte.y
    o.soporte.y=salida.y-.162*f
    bandeja.guardar(o.soporte.y,1-suavizar((salida.t-.09)/.18))
   }
   if(salida.t>=.316)cancelar()
   return [o.fase==='mesa'?(o.tComida<2.1?'meal':'sit'):'idle',rumbo]
  }
  o.edad+=dt
  const f=o.edad,i=o.lista.length,ox=p.x,oz=p.z
  let a=orientacionSelf,pose='idle',u=-.522,v=puestos[i],y=.126
  let bu,bv,by=guias.altura,ba=orientacionSelf
  o.pago=0;o.cargar=0;o.inclinar=0
  if(o.fase==='guias'){
   const t=suavizar((f-(i?.311:.47))/(i===3?1.32:1.55))
   v=puestos[i]+(puestos[i+1]-puestos[i])*t
   bu=guias.centro;bv=v
   o.agarre=suavizar((o.t-.064)/.361)
   if(t>0&&o.sonidoGuia!==i){o.sonidoGuia=i;audio.fx('bandeja')}
   if(i===3&&t===1){
    o.pago=pulso(f,1.635,1.936,2.093,2.343)
    if(!o.pagado&&f>=tiempos.pago){o.pagado=true;bandeja.cobrar(true);audio.fx('ding')}
   }
   o.rumbo=-1.426+1.014*suavizar((v+5.73)/2.12)-.33*suavizar((v-2.51)/2.38)
   o.cam=.474;o.zoom=innerWidth<innerHeight?2.96:2.41
   if(t===1&&!o.espera&&(i!==3||f>=2.345)){o.espera=true;pintar();audio.fx('tap')}
  }else{
   if(f>.58)bandeja.cobrar(false)
   const [tx,tz]=mesasSelf[o.silla],s=o.signo
   const salir=suavizar((f-.284)/.65),paso=suavizar((f-.427)/2.4),girar=suavizar((f-2.371)/.853)
   const lado=suavizar((f-2.62)/.93),sentarse=suavizar((f-3.54)/.7)
   u=-.522*(1-salir)+lado*(tx-s*1.52)+s*.59*sentarse
   v=puestos[4]+paso*(tz-puestos[4])
   a=salir*PI/2+girar*s*PI/2+orientacionSelf
   ba=giro(rumbo,a,1-exp(-dt*17))
   const alzar=suavizar(f/.278),apoyar=suavizar((f-3.69)/.416)
   const recoger=Math.max(sin(PI*salir),sin(PI*girar))
   const llevar=.523-.032*alzar-.037*recoger+.033*apoyar
   bu=u+sin(ba+ang)*llevar;bv=v+cos(ba+ang)*llevar
   by+=(.116+.006*sin(12*f)+.018*recoger)*alzar
   by+=(.948-by)*apoyar
   y+=.472*sentarse;m.seatMix=sentarse
   o.agarre=1-suavizar((f-4.107)/.25)
   o.inclinar=sentarse;o.cargar=alzar*(1-apoyar)
   if(apoyar===1&&!o.apoyada){o.apoyada=true;audio.fx('tap')}
   o.rumbo=-.463*(1-sentarse)-ang-.569*s*sentarse
   o.zoom=2.744;o.cam=.271+.09*sentarse
   if(f>=4.37){
    if(o.fase!=='mesa'){o.fase='mesa';audio.fx('meal');pintar()}
    pose=f<6.61?'meal':'sit'
    o.tComida=f-4.37
   }
  }
  const [x,z]=self(u,v),[x1,z1]=self(bu,bv)
  p.set(x,y,z);m.walked=hypot(x-ox,z-oz);m.speed=m.walked/(dt||1)
  Object.assign(o.soporte,{x:x1,y:by,z:z1,a:ba})
  bandeja.dibujar(x1,by,z1,ba,o.lista,f,o.fase==='mesa'&&o.tComida>.065&&o.tComida<2.1)
  return [pose,giro(rumbo,a,1-exp(-dt*17))]
 }

 return {iniciar,terminar,tecla,avanzar,atender,cola}
}
