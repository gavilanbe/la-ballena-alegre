import {crearExtra} from './extras.js'
import {crearBandeja} from './autoservicio.js'
import {self,localSelf,puestos,mesasSelf,orientacionSelf,ang} from './mostrador.js'
const nombres=['Ensalada','Gazpacho','Paella','Tortilla','Sandía','Flan','Ventana','Interior']
const titulos=['Elige el primero','¿Y de segundo?','Un postre','Elige tu mesa']
const {PI,sin,cos,hypot,atan2,exp}=Math
const suavizar=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const giro=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
const base='<ellipse cx="35" cy="39" rx="31" ry="15" fill="#d2dfd8"/><ellipse cx="35" cy="35" rx="31" ry="15" fill="white" stroke="#1b5962" stroke-width="2"/><ellipse cx="35" cy="35" rx="25" ry="11" fill="#edf1df" stroke="#65a398" stroke-width="2"/>'
const cuenco='<path d="M8 26Q13 53 35 52Q57 52 62 26Z" fill="#78bfbb" stroke="#155259" stroke-width="2"/><ellipse cx="35" cy="26" rx="27" ry="12" fill="white" stroke="#155259" stroke-width="2"/>'
const dibujo=[
 cuenco+'<path fill="#659036" d="M12 27Q4 10 24 16Q25 -2 41 13Q64 4 57 29Q34 43 12 27"/><path fill="#b5d348" d="M17 29Q14 15 31 21Q30 10 38 16L42 28Q51 17 57 26Q40 40 17 29"/><circle cx="21" cy="22" r="6" fill="#e24f2e"/><circle cx="46" cy="16" r="5" fill="#e34a28"/>',
 cuenco+'<ellipse cx="35" cy="27" rx="24" ry="9" fill="#da4725"/><path fill="#ffe49a" d="M23 23h7v7h-7zm17 -4h6v6h-6z"/><path d="m31 29 6-4 4 5-6 2Z" fill="#85bd4b"/>',
 base+'<path d="M10 36Q16 10 42 17Q58 20 60 36Q41 51 10 36" fill="#f3b12c"/><path d="M17 29q4-8 12-4m11 10q5-10 11-4" stroke="#e45829" stroke-width="5" fill="none"/><circle cx="33" cy="29" r="4" fill="#799744"/><path d="M49 10a12 12 0 0 1 11 14L44 21Z" fill="#ffe170"/>',
 base+'<path d="M12 30L45 14Q60 22 55 38L14 44Z" fill="#dc8027" stroke="#9c531c" stroke-width="2"/><path d="M12 30L45 14Q58 20 56 27L13 34Z" fill="#ffcc58"/><path d="m28 39 5-1m6-3 5-1" stroke="#ffe8aa" stroke-width="3"/><circle cx="18" cy="22" r="6" fill="#d84527"/>',
 base+'<path d="M6 22Q27 72 64 31L31 5Z" fill="#468338"/><path d="M9 22Q29 62 62 30L31 5Z" fill="#ffeda0"/><path d="M12 21Q31 54 59 28L31 5Z" fill="#ff5c51"/><path d="m25 23-1 3m11-6v4m9 2 1 3" stroke="#642e2d" stroke-width="3" stroke-linecap="round"/>',
 base+'<ellipse cx="35" cy="37" rx="22" ry="7" fill="#ac5026"/><path d="m16 36 6-19h26l6 19Q36 46 16 36" fill="#ffcb64"/><ellipse cx="35" cy="17" rx="14" ry="5" fill="#99442a"/><circle cx="35" cy="10" r="6" fill="#ffedd9"/>',
 '<rect x="11" y="6" width="48" height="43" rx="4" fill="#87d4e5" stroke="#185560" stroke-width="4"/><circle cx="45" cy="18" r="7" fill="#ffd357"/><path fill="#2499a3" d="M13 30h44v17H13z"/><path d="M34 7v40M6 50h58" stroke="#185560" stroke-width="5"/>',
 '<path d="M35 3v17" stroke="#145054" stroke-width="3"/><path d="M16 28Q35 -9 54 28Z" fill="#f9b532"/><path d="M16 34v18M54 34v18M9 34h52" stroke="#86402d" stroke-width="5"/><path d="M11 34h48v9H11z" fill="#099584"/>'
]
const icono=n=>'<svg aria-hidden="true" viewBox="0 0 70 58">'+dibujo[n]+'</svg>'
export function prepararServicio(scene,audio,cancelar){
 const bandeja=crearBandeja(scene),ui=document.createElement('section')
 ui.id='autoservicio';ui.hidden=true;ui.setAttribute('aria-label','Self-service')
 document.body.appendChild(ui)
 let pedido=null,seleccion=0
 const caja=crearExtra(21,true),[cx,cz]=self(-3.104,4.099)
 caja.root.name='Self-service · caja'
 caja.root.position.set(cx,.282,cz);caja.root.rotation.y=PI/2-ang
 scene.add(caja.root)
 let saludo=-8,cerca=false
 function atender(t,dt,p){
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
  ui.innerHTML='<header><b>'+txt+'</b><button aria-label="Salir del self-service" id="dejarPedido">×</button></header>'+
   (o.espera?'<div class="escoge">'+[0,1].map(n=>'<button data-op="'+n+'">'+icono(2*i+n)+'<span>'+nombres[2*i+n]+'</span><kbd>'+(n+1)+'</kbd></button>').join('')+'</div>':'')+
   (i?'<div class="elegidos">'+o.lista.map(n=>'<span>'+icono(n)+nombres[n]+'</span>').join('')+'</div>':'')+
   (o.fase==='mesa'?'<button id="finComida">Levantarse</button>':'')
  ui.querySelector('#dejarPedido').onclick=cancelar
  if(o.fase==='mesa')ui.querySelector('#finComida').onclick=cancelar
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
   audio.fx('ding')
  }
  pintar()
 }
 function iniciar(o){
  pedido=o;Object.assign(o,{lista:[],espera:false,fase:'guias',edad:0,t:0,duration:Infinity,rumbo:-.854,cam:.334,zoom:2.79})
  document.body.classList.add('enSelf')
  ui.hidden=false;pintar();audio.fx('open')
 }
 function terminar(){
  pedido=null;ui.hidden=true;ui.replaceChildren()
  document.body.classList.remove('enSelf');bandeja.ocultar()
 }
 function tecla(k){
  if(!pedido)return false
  if(k==='Escape'){cancelar();return true}
  if(k==='Enter'||k==='KeyE'||k==='Space'){
   if(pedido.fase==='mesa')cancelar()
   else if(pedido.espera)elegir(seleccion)
   return true
  }
  if(k==='ArrowLeft'||k==='KeyA')marcar(0)
  if(k==='ArrowRight'||k==='KeyD')marcar(1)
  if(k==='Digit1'||k==='Numpad1')elegir(0)
  if(k==='Digit2'||k==='Numpad2')elegir(1)
  return true
 }
 function avanzar(o,dt,p,m,rumbo){
  o.edad+=dt
  const f=o.edad,i=o.lista.length,ox=p.x,oz=p.z
  let a=orientacionSelf,pose='idle',u=-.522,v=puestos[i],y=.126
  let bu,bv,by=.897,ba=orientacionSelf
  if(o.fase==='guias'){
   const t=suavizar((f-(i?.343:.454))/(i===3?1.66:1.55))
   v=puestos[i]+(puestos[i+1]-puestos[i])*t
   bu=-1.045-.516*(1-suavizar(o.t/.45));bv=v;by+=.523*(1-suavizar(o.t/.45))
   o.agarre=suavizar(o.t/.46)
   if(t>0&&o.sonidoGuia!==i){o.sonidoGuia=i;audio.fx('bandeja')}
   o.rumbo=-1.426+1.014*suavizar((v+5.73)/2.12)-.33*suavizar((v-2.51)/2.38);o.cam=.474;o.zoom=innerWidth<innerHeight?2.96:2.41
   if(t===1&&!o.espera){o.espera=true;pintar();audio.fx('tap')}
  }else{
   const [tx,tz]=mesasSelf[o.silla],s=o.signo
   const giro=suavizar(f/.63),paso=suavizar((f-.28)/2.52),girar=suavizar((f-2.37)/.86)
   const lado=suavizar((f-2.62)/.93),sentarse=suavizar((f-3.54)/.7)
   u=-.522*(1-giro)+lado*(tx-s*1.52)+s*.59*sentarse
   v=puestos[4]+paso*(tz-puestos[4])
   a=giro*PI/2+girar*s*PI/2+orientacionSelf
   const llevar=.522-.109*giro
   bu=u+sin(a+ang)*llevar;bv=v+cos(a+ang)*llevar
   by=.899+.043*giro+.008*sin(12*f)
   const apoyar=suavizar((f-3.74)/.61)
   bu+=(tx-.19*s-bu)*apoyar;bv+=(tz+.053-bv)*apoyar
   by+=(.948-by)*apoyar+.134*sin(PI*apoyar)
   ba=a;y+=.472*sentarse;m.seatMix=sentarse
   o.agarre=1-suavizar((f-3.58)/.646)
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
  bandeja.dibujar(x1,by,z1,ba,o.lista,f,o.fase==='mesa'&&o.tComida>.19)
  return [pose,giro(rumbo,a,1-exp(-dt*17))]
 }
 return {iniciar,terminar,tecla,avanzar,atender}
}
