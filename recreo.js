// El patio de juegos por dentro: reparte los mandos a cada aparato, mueve la
// cámara con él y enseña los botones. La física está en juegos-parque.js.
import {$} from './ui.js'
import {familiar} from './cuaderno.js'
import {picto} from './pictos.js'
const {min,max,exp,PI,sign}=Math
const mix=(a,b,f)=>a+(b-a)*f
const limitar=u=>max(0,min(1,u)),ease=u=>(u=limitar(u))*u*(3-2*u)
let pulsado=false
export function iniciarRecreo(e,aspecto){
 const r=e.ride
 e.motor=r.motor(e.back);e.perfil=null;e.reloj=0;e.finAviso=0;e.toques=0;e.otras=0;e.salir=e.hecho=false;e.alzar=0
 e.vertical=limitar((.98-aspecto)*1.95)
 e.baseRumbo=r.yaw+r.camara;e.baseCam=r.inclinacion??.195
 e.baseZoom=r.zoom+e.vertical*(r.tipo==='columpio'?.92:.57)
 e.rumbo=e.baseRumbo;e.cam=e.baseCam;e.zoom=e.baseZoom
 e.duration=Infinity;pulsado=false
}
export function jugar(e){if(e.motor){e.toques=1;e.ultimoToque=e.reloj}}
export function otraAccion(e){if(e.motor){if(e.muestra?.otra)e.otras=1;else if(!e.muestra?.reposo&&!e.muestra?.mando&&!e.ride.agua)e.salir=true}}
export function bajarse(e){if(e.motor)e.salir=true}
// Metros con una coma, como se cuentan en el patio.
export const metros=d=>d.toFixed(1).replace('.',',')+' m'

export function avanzarRecreo(e,dt,op){
 e.reloj+=dt
 const m={
  toca:!!e.toques,otra:!!e.otras,salir:e.salir,mantiene:op.mantiene||pulsado,lado:op.lado||0,anda:op.anda,
  suelo:op.suelo,choca:op.choca,
  sonar:(id,o)=>op.sonar(id,o),
  polvo:q=>{if(!op.quieto)op.polvo(q)},
  avisar(txt,t=1.6){e.aviso=txt;e.finAviso=e.reloj+t},
  hecho(){e.hecho=true},
  marcar(id,d,rotulo=''){
   const cm=Math.round(d*100),antes=op.marcas[id]||0,mejor=cm>antes
   if(mejor)op.marca(id,cm)
   m.avisar((mejor&&antes?'¡Récord! ':rotulo)+metros(cm/100),2.4)
   op.sonar(mejor?antes?'win':'ding':'tap')
   if(mejor&&antes)op.sonar('risa')
  }
 }
 e.toques=e.otras=0
 const q=e.motor.avanzar(dt,m)
 e.muestra=q;e.alzar=q.alzar||0
 camara(e,q,dt,op.quieto,op.choca)
 return q
}
// De los perfiles posibles, el que tenga menos troncos y postes por medio.
function despejado(e,q,lado,choca){
 let mejor=lado*1.28,menos=Infinity
 for(const [k,g] of [1.28,1.05,1.55,.82,1.85,.55,.25,-.3,-.6,-.9,-1.2,-1.5].entries()){
  const r=e.ride.yaw+lado*g;let n=k*.3
  for(const d of [.3,1.6,3])for(let l=.9;l<5.2;l+=.25){
   const x=q.x+d*Math.sin(e.ride.yaw)-l*Math.sin(r),z=q.z+d*Math.cos(e.ride.yaw)-l*Math.cos(r)
   // Cerca de la lente un tronco tapa media pantalla: se mira también a los lados.
   for(const b of l>2.6?[-.45,0,.45]:[0])if(choca({x:x+b*Math.cos(r),z:z-b*Math.sin(r)},1.3))n+=l>2.6?2:1
  }
  if(n<menos){menos=n;mejor=lado*g}
 }
 return mejor
}
function camara(e,q,dt,quieto,choca){
 if(quieto)return
 const j=e.ride,lado=sign(j.camara)
 let rumbo=e.baseRumbo,cam=e.baseCam,zoom=e.baseZoom
 if(j.agua){
  if(q.bajoAgua){rumbo=q.yaw;cam=.10;zoom=mix(zoom,2.7,q.bajoAgua)}
  else if(q.yawLibre)rumbo=q.yaw+.25
  else if(j.tipo==='toboganAgua'&&!q.arriba)rumbo=q.reposo||q.nada?e.rumbo:q.yaw+.55
  if(q.aire){zoom+=.9;cam+=.03}
  // Tumbada, la pared del canal la taparía: se mira más desde arriba.
  if(j.tipo==='toboganAgua'&&q.velocidad)cam+=q.plancha?.34:.12
 }else if(j.tipo==='columpio'){
  zoom+=.5*(q.amplitud||0)
  // Al saltar, de perfil y desde un poco atrás: se ve entero el vuelo.
 if(q.salto){
   e.perfil??=despejado(e,q,lado,choca);rumbo=j.yaw+e.perfil;cam+=.07;zoom+=.45}
 }else if(j.tipo==='trepador'&&!j.colgada){
  const v=q.vista||0
  // Arriba se abre el plano detrás de ella para ver lo que ella ve.
  if(v)rumbo=q.yaw+.5*lado
  cam+=.12*v;zoom+=.55*v
  if(q.palo){const f=e.motor.s.t,ver=ease(f/1.2)*(1-ease((f-2.4)/1.4));rumbo+=ver*j.giroPalo;cam-=.12*ver;zoom-=.6*ver}
 }else if(j.tipo==='tobogan'){
  const abajo=q.pose==='slide'||q.reposo||q.plancha>.5||q.seatMix>.5?1:0
  if(j.rampa){if(q.mira||abajo)rumbo+=0}
  else rumbo+=lado*abajo*.36
  if(j.casa)rumbo=j.yaw-1.42-.91*abajo+(q.ventana||0)*(.91*abajo-.151)
  const w=q.ventana||0
  cam=(.16+.13*abajo)*(1-w)+.036*w
  zoom+=.29*abajo-.969*w+(q.plancha?.35:0)
 }
 const k=1-exp(-dt*3.4)
 e.rumbo+=Math.atan2(Math.sin(rumbo-e.rumbo),Math.cos(rumbo-e.rumbo))*k
 e.cam+=(cam-e.cam)*k;e.zoom+=(zoom-e.zoom)*k
}

// Dos botones y poco más: el principal lleva dentro la altura que se ha cogido
// y se enciende cuando toca empujar.
const iconos={'Saltar':'saltar','De cabeza':'nadar','Subir':'arriba','Tirarse':'nadar','Asomarse':'mirar'}
let preparado=false
function preparar(){
 preparado=true
 const b=$('jugarParque'),suelta=()=>{pulsado=false}
 b.addEventListener('pointerdown',()=>{pulsado=true})
 for(const ev of ['pointerup','pointercancel','pointerleave','lostpointercapture'])b.addEventListener(ev,suelta)
 addEventListener('blur',suelta)
}
function escribir(el,txt){if(el.textContent!==txt)el.textContent=txt}
export function indicador(e,prefs,movil){
 const boton=$('jugarParque'),otro=$('otroParque'),panel=$('acciones'),activo=!!e?.ride
 if(!activo&&!panel.classList.contains('recreo'))return
 if(!preparado)preparar()
 panel.classList.toggle('recreo',activo)
 const q=activo&&e.muestra||{},mando=activo&&q.mando||'',otra=activo&&q.otra||''
 if(boton.hidden!==!mando){boton.hidden=!mando;if(!mando)pulsado=false}
 if(otro.hidden!==!otra)otro.hidden=!otra
 if(!activo)return
 $('cancelarTrayecto').classList.toggle('discreto',!!(q.reposo||e.ride.agua&&!mando||q.aire||q.palo||q.plancha!=null||q.pose==='slide'||e.salir))
 const aviso=e.reloj<e.finAviso?e.aviso:q.pista||''
 $('fase').hidden=!aviso
 $('fase').classList.toggle('grito',!!aviso)
 if(aviso)escribir($('fase'),aviso)
 if(otra){
  escribir(otro.lastElementChild,otra);escribir(otro.firstElementChild,movil?'':familiar(prefs,'KeyE'))
  if(otro.dataset.p!==otra){otro.dataset.p=otra;otro.children[1].innerHTML=picto(iconos[otra]||'usar')}
 }
 if(!mando)return
 escribir(boton.children[1],mando);escribir(boton.firstChild,movil?'':familiar(prefs,'Space'))
 const barra=boton.lastElementChild
 if(barra.hidden!==(q.nivel==null))barra.hidden=q.nivel==null
 boton.classList.toggle('acierto',!!q.ahora)
 if(!barra.hidden)barra.style.setProperty('--nivel',(100*q.nivel).toFixed(1)+'%')
}
