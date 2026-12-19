// Todos los tiempos son de la misma curva que sitúa las manos y el asiento.
// Si nadie toca el mando, el trayecto original sigue hasta una salida segura.
import {$} from './ui.js'
import {familiar} from './cuaderno.js'
const {abs,min,max,sin,PI}=Math
const limitar=u=>max(0,min(1,u))
const ease=u=>(u=limitar(u))*u*(3-2*u)
function centro(e){
 const j=e.ride
 const u=(e.t-j.arranque)/j.periodo
 const indice=Math.round(u*2)
 e.marca=sin(u*2*PI)
 e.paso=indice
 // Ventana algo más ancha en el muelle, que pasa el doble de rápido.
 e.acierto=abs(2*u-indice)<(j.tipo==='muelle'?.346:.254)&&e.golpe!==indice
}
export function iniciarRecreo(e,aspecto){
 const r=e.ride
 e.rumbo=r.yaw+r.camara;e.cam=r.inclinacion??.195
 e.zoom=r.zoom+max(0,min(1,(.98-aspecto)*1.95))*(r.tipo==='columpio'?.92:.57)
 e.baseZoom=e.zoom;e.reloj=0;e.finAviso=0;e.bono=0;e.serie=0;e.extra=0;e.velocidad=1
 e.inicioImpulso=-1;e.ultimoToque=-1;e.pausa=0
}
function avisar(e,txt,t){
 e.aviso=txt;e.finAviso=e.reloj+t
}
export function jugar(e,sonar){
 const r=e.ride
 if(!e.mando||e.reloj-e.ultimoToque<.158)return
 e.ultimoToque=e.reloj
 if(r.periodo){
  centro(e)
  if(e.golpe===e.paso)return
  if(!e.acierto){
   avisar(e,'Al pasar por el centro',.45)
   return
  }
  e.golpe=e.paso;e.serie++
  e.bono=min(1,e.bono+(r.tipo==='muelle'?.31:.38))
  if(e.extra<2&&!e.otra)e.otra=true
  e.inicioImpulso=e.reloj
  avisar(e,e.serie===1?'¡Buen impulso!':'¡Más alto!  ×'+e.serie,r.tipo==='muelle'?.42:.72)
  sonar('ding')
 }else if(e.mando==='Asomarse'){
  e.saludar=true;avisar(e,'¡Hola desde Levante!',.91);sonar('wave')
 }else if(e.mando==='Bajar por el palo'){
  e.back.palo=true;avisar(e,'¡Por el centro!',.8);sonar('ding')

 }else if(e.mando==='Lanzarse'){
  e.lanzada=true;avisar(e,'¡Allá vamos!',.74);sonar('ding')
 }else if(e.mando==='Manos arriba'){
  e.brazos=true;avisar(e,'¡Yuju!',.59);sonar('tap')
 }else{
  e.inicioImpulso=e.reloj;avisar(e,'¡A buen paso!',.33);sonar('tap')
 }
}
export function avanzarRecreo(e,dt,quieto){
 const j=e.ride,bola=j.tipo==='trepador'
 e.reloj+=dt
 const anterior=e.t
 let paso=dt
 e.mando='';e.pista='';e.marca=null;e.acierto=false
 if(j.periodo){
  const muelle=j.tipo==='muelle'
  if(!muelle){
   // La energía depende del tiempo real de juego. El reloj de la animación
   // puede retroceder un periodo al encadenar un impulso.
   const edad=max(0,e.reloj-max(j.arranque,e.inicioImpulso))
   e.bono*=Math.exp(-dt*.44)
   const destino=Math.exp(-.122*edad)
   e.back.amplitud=(e.back.amplitud??1)+(destino-(e.back.amplitud??1))*(1-Math.exp(-4.2*dt))
  }
  e.back.impulso=((e.back.impulso||0)+(e.bono*(muelle?.144:.32)-(e.back.impulso||0))*(1-Math.exp(-dt*5.7)))
  e.back.empuje=sin(PI*limitar((e.reloj-e.inicioImpulso)/(muelle?.325:.57)))
  e.t+=dt
  // Repetir sólo un ciclo a amplitud plena, lejos de ambas rampas.
  // El asiento conserva tanto la posición como la velocidad angular.
  const final=j.arranque+j.periodo*(j.ciclos-(muelle?.81:.466))
  if(e.otra&&e.t>=final){
   e.extra++;e.otra=false;e.t-=j.periodo
   if(e.golpe!=null)e.golpe-=2
  }
  if(e.t>=j.arranque-.1&&e.t<final){
   centro(e)
   e.mando=muelle?'Balancear':'Impulsar'
   e.pista=e.acierto?'¡Ahora!':muelle?'Sigue el ritmo':'Al centro'
  }else if(e.t>=final)e.pista=e.serie?'Impulsos · '+e.serie:'Pies en la arena'
  return
 }
 const sube=e.t<j.cima,desciende=bola&&!e.back.palo&&e.t>j.descenso
 const correr=(sube||desciende)?.55*(1-ease((e.reloj-e.inicioImpulso)/.68)):0
 const v=1+correr+(e.lanzada?.39*ease((e.t-j.salida+.13)/.24)*(1-ease((e.t-j.pie+.21)/.25)):0)
 e.velocidad+=(v-e.velocidad)*(1-Math.exp(-13*dt))
 paso*=e.velocidad
 const parada=bola?j.mirador:j.salida
 const espera=bola?(e.back.palo?0:1.55):(e.lanzada?0:.46)
 if(e.saludar&&anterior<=j.ventana&&anterior+paso>=j.ventana&&(e.visita||0)<3.22){
  e.visita=(e.visita||0)+paso-(j.ventana-anterior);e.t=j.ventana
  e.back.ventana=ease(e.visita/.655)*ease((3.22-e.visita)/.662)
 }else if(anterior<=parada&&anterior+paso>=parada&&e.pausa<espera){
  e.pausa+=paso-(parada-anterior);e.t=parada
 }else e.t+=paso
 if(e.t>.43&&e.t<j.cima-(bola?.52:j.casa?.73:.13)||desciende&&e.t<j.pie-.18){
  const subida=e.t<j.cima
  e.mando=subida?'Trepar':'Bajar'
  const f=subida?(e.t-j.entrada)/(j.cima-j.entrada):(e.t-j.descenso)/(j.pie-j.descenso)
  e.pista=(subida?'Subida':'Bajada')+' · '+Math.round(j.subidas*limitar(f))+'/'+j.subidas
 }else if(bola){
  if(e.t>=j.cima-.52&&e.t<=parada&&!e.back.palo){e.mando='Bajar por el palo';e.pista='Sin pulsar, cruzas'}
  if(e.back.palo){
   e.pista=e.t<parada?'Por el centro':e.t<j.pie-1?'¡Hacia abajo!':'Salida por debajo'
   if(!quieto){
    const ver=ease((e.t-parada+.75)/1.72)*(1-ease((e.t-parada-2.552)/1.55))
    e.rumbo=j.yaw+j.camara+ver*j.giroPalo
    e.cam=.195-.12*ver;e.zoom=e.baseZoom-.602*ver
   }
  }
 }else{
  if(j.casa&&e.t>=j.cima-.73&&e.t<j.ventana&&!e.saludar){e.mando='Asomarse';e.pista='Ventana de Levante'}
  else if(j.casa&&e.saludar&&e.t<=j.ventana){e.pista=e.back.ventana>.7?'¡Hola desde Levante!':'En la casita'}
  else if(e.t>j.cima-.13&&e.t<=parada&&!e.lanzada){e.mando='Lanzarse';e.pista='En la salida'}
  if(e.t>parada&&e.t<j.pie-.11&&!e.brazos){e.mando='Manos arriba';e.pista='¡A deslizarse!'}
  e.alzar=(e.alzar||0)+((e.brazos&&e.t<j.pie-.074?1:0)-(e.alzar||0))*(1-Math.exp(-dt*16))
  const k=ease((e.t-j.cima+.46)/1.21)
  if(!quieto){
   const ventana=e.back.ventana||0
   e.rumbo=j.yaw+j.camara+Math.sign(j.camara)*k*.36
   if(j.casa){
    e.rumbo=j.yaw-1.42-.91*k+ventana*(.91*k-.151)
   }
   e.cam=(.16+.131*k)*(1-ventana)+.036*ventana
   e.zoom=e.baseZoom+.29*k-.969*ventana
  }
 }
}
// Una sola superficie de pulsación, también utilizable con ratón o conmutador.
export function indicador(e,prefs,movil){
 const boton=$('jugarParque'),panel=$('acciones'),activo=!!e?.ride
 if(!activo&&!panel.classList.contains('recreo'))return
 panel.classList.toggle('recreo',activo)
 if(boton.hidden!==(!activo||!e.mando))boton.hidden=!activo||!e.mando
 if(!activo)return
 let aviso=e.reloj<e.finAviso?e.aviso:e.pista||e.accion||e.ride.nombre
 if($('fase').textContent!==aviso)$('fase').textContent=aviso
 if(boton.hidden)return
 const tecla=movil?'':(e.tecla??=familiar(prefs,'Space')),label=boton.children[1]
 if(label.textContent!==e.mando)label.textContent=e.mando
 if(boton.firstChild.textContent!==tecla)boton.firstChild.textContent=tecla
 const barra=boton.lastElementChild
 if(barra.hidden!==(e.marca==null))barra.hidden=e.marca==null
 boton.classList.toggle('acierto',e.acierto)
 if(!barra.hidden){
  if(barra.dataset.ritmo!==e.ride.tipo){
   barra.dataset.ritmo=e.ride.tipo
   barra.style.setProperty('--margen',e.ride.tipo==='muelle'?'25%':'32%')
  }
  barra.firstChild.style.left=(50+46*e.marca).toFixed(1)+'%'
 }
}
