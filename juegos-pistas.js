import * as T from 'three'
import {picto} from './pictos.js'
import {campo,pista} from './pistas.js'

// El tenis: seis pelotas que devolver al círculo que se ilumina. La petanca está en vivo/petanca/.
const {PI,abs,min,max}=Math
const limitar=(x,a=0,b=1)=>max(a,min(x,b))
const combinar=(a,b,t)=>a+(b-a)*t
const suavizar=t=>limitar(t)**2*(3-2*limitar(t))
const marfil=0xfff7ce,coral=0xf34a1c,FIN=6

// Sólo se crean las piezas móviles al jugar por primera vez. Las comparten las dos pistas.
function materializar(scene,player){
 const raiz=new T.Group(),mano=new T.Group()
 raiz.name='Tenis · partida';raiz.position.set(pista[0],0,pista[1]);raiz.rotation.y=-pista[4]
 scene.add(raiz);player.limbs[0].wrist.add(mano)
 const materiales=new Map()
 function pieza(padre,geometria,color,x=0,y=0,z=0,plano=false){
  const k=color+(plano?'p':'m')
  if(!materiales.has(k))materiales.set(k,plano?new T.MeshBasicMaterial({color,side:T.DoubleSide}):new T.MeshPhongMaterial({color,shininess:47,specular:0x57534c}))
  const m=new T.Mesh(geometria,materiales.get(k));padre.add(m);m.position.set(x,y,z);return m
 }
 const R=.083,pelota=pieza(raiz,new T.SphereGeometry(R,20,14),0xecff35),sombra=pieza(raiz,new T.CircleGeometry(1,24),0x4f3023,0,0,0,true)
 pelota.castShadow=true;sombra.material.transparent=true;sombra.material.opacity=.37;sombra.material.depthWrite=false;sombra.rotation.x=-PI/2
 const tenis={m:pelota,
  situar(x,y,z){pelota.visible=sombra.visible=true;pelota.position.set(x,y,z);sombra.position.set(x,.115,z);sombra.scale.setScalar(R*(1.12+min(.75,y*.45)))},
  ocultar(){pelota.visible=sombra.visible=false}}
 const raqueta=new T.Group()
 mano.add(raqueta)
 pieza(raqueta,new T.CylinderGeometry(.026,.023,.24,10),0x43332a,0,-.082)
 for(const s of [-1,1])pieza(raqueta,new T.CylinderGeometry(.014,.019,.233,9),coral,0,-.263,.043*s).rotation.x=-s*.431
 const marco=pieza(raqueta,new T.TorusGeometry(.182,.017,8,36),coral,0,-.56)
 marco.rotation.y=PI/2;marco.scale.y=1.21
 const hilos=[]
 for(let i=-5;i<=5;i++){
  const a=i/6,r=Math.sqrt(1-a*a)
  hilos.push(0,-.56+r*.219,a*.181,0,-.56-r*.219,a*.181,0,-.56+a*.219,r*.181,0,-.56+a*.219,-r*.181)
 }
 const trama=new T.BufferGeometry()
 trama.setAttribute('position',new T.Float32BufferAttribute(hilos,3))
 raqueta.add(new T.LineSegments(trama,new T.LineBasicMaterial({color:marfil})))
 const circulos=[-1,0,1].map(()=>{
  const aro=pieza(raiz,new T.RingGeometry(1.66-.154,1.66,54),marfil,0,.119,0,true)
  aro.rotation.x=-PI/2;aro.material=aro.material.clone();return aro
 })
 return {raiz,mano,tenis,circulos}
}

function marcador(){
 const el=document.createElement('section')
 el.id='partido';el.hidden=true;el.setAttribute('aria-label','Partida en las pistas')
 el.innerHTML=`<button class="volverAca" id="dejarPista" title="Salir de la pista · Esc" aria-label="Salir de la pista">${picto('volver')}</button>
 <div class="cabeceraPista"><i id="signoPista">${picto('tenis')}</i><div><strong id="deporte">Tenis</strong><small id="pistaNumero"></small></div>
 <span id="cuentaBolas" class="bolas"></span><strong id="tanteo"></strong></div>
 <div class="accionPista">
 <div id="notaPista" role="status"></div>
 <div id="pulsoPista" hidden><i></i></div>
 <div class="mandoPista">
 <div id="apuntar">
 <label><span>Apunta</span><input aria-label="Dirección" id="direccionPista" type="range" min="-1" max="1" step="1"><b id="ladoPista"></b></label>
 </div>
 <button id="lanzar"><i>${picto('tenis')}</i><span></span><kbd>E</kbd></button>
 </div></div>`
 document.body.append(el)
 const ui={el}
 for(const nodo of el.querySelectorAll('[id]'))ui[nodo.id]=nodo
 return ui
}

export function crearPartidos(scene,player,camera,prefs,audio,save,salir){
 let modelos,ui,partida,u,turno,fase,tiempo,objetivo,aciertos,vuelo,rebote,gesto,marcas=[]
 const punto=new T.Vector3()
 const aviso=t=>{if(ui.notaPista.textContent!==t)ui.notaPista.textContent=t}
 const boton=(t,b=false)=>{ui.lanzar.children[1].textContent=t;ui.lanzar.disabled=b}
 const sonido=id=>audio.fx(id)
 function iniciar(f){
  fase=f;tiempo=0;ui.el.dataset.fase=f
 }
 function apuntar(){
  const valor=+ui.direccionPista.value
  ui.ladoPista.textContent=valor===0?'Centro':valor<0?'Izquierda':'Derecha'
  objetivo=valor+1
  modelos.circulos.forEach((m,i)=>{
   m.position.set(u+(i-1)*3,-.001+.113,-8.7)
   m.material.color.setHex(i===objetivo?0xffd83d:marfil)
  })
 }
 function actualizar(){
  ui.cuentaBolas.innerHTML=Array.from({length:FIN},(_,i)=>`<i class="${marcas[i]==null?i===turno?'toca':'':marcas[i]?'dentro':'fallo'}"></i>`).join('')
  ui.cuentaBolas.setAttribute('aria-label','Pelota '+min(turno+1,FIN)+' de '+FIN)
  ui.tanteo.textContent=aciertos+' de '+FIN
 }
 function preparar(){
  iniciar('listo')
  actualizar()
  ui.apuntar.hidden=false;ui.pulsoPista.hidden=true
  ui.direccionPista.disabled=false
  // La pelota se devuelve en el círculo que se ilumina en cada servicio.
  const destino=[1,0,2,0,1,2][turno]
  modelos.circulos.forEach((m,i)=>m.scale.setScalar(i===destino?1:.64))
  ui.direccionPista.value=0
  aviso('Apunta al círculo grande · '+['Izquierda','Centro','Derecha'][destino])
  boton('Recibir')
  apuntar()
 }
 function empezar(e){
  if(!modelos){
   modelos=materializar(scene,player);ui=marcador()
   ui.dejarPista.onclick=salir;ui.lanzar.onclick=accion
   ui.direccionPista.oninput=apuntar
  }
  partida=e;u=e.pista;turno=aciertos=0
  gesto=-10;partida.gesto=partida.carga=0
  ui.el.hidden=false;document.body.classList.add('enPistas')
  ui.el.dataset.juego='tenis'
  ui.pistaNumero.textContent='Pista '+(u<0?1:2)
  modelos.raiz.visible=modelos.mano.visible=true
  modelos.tenis.ocultar();marcas=[]
  preparar()
 }
 function cerrar(){
  modelos.raiz.visible=modelos.mano.visible=false;ui.el.hidden=true
  document.body.classList.remove('enPistas');partida=null
 }
 function completar(){
  iniciar('fin')
  ui.apuntar.hidden=true;ui.pulsoPista.hidden=true
  actualizar()
  const records=prefs.deportes??={},nuevo=aciertos>(records.tenis??-1)
  if(nuevo){records.tenis=aciertos;save()}
  aviso((nuevo?'¡Nueva marca! · ':'Récord · ')+records.tenis+' de '+FIN)
  boton('Repetir')
 }
 function accion(){
  if(!partida)return
  if(fase==='fin')return empezar(partida)
  if(fase==='listo'){
   iniciar('saque');rebote=false
   ui.pulsoPista.hidden=false;ui.pulsoPista.firstChild.style.left='0%'
   aviso('Golpea cuando la aguja entre en el verde')
   boton('Golpear')
  }else if(fase==='saque'){
   gesto=partida.t
   devolver(abs(tiempo-1.85)<=.248)
  }
 }
 function tecla(e){
  if(e.code==='Tab'||e.code==='Enter'&&e.target.closest('#partido button'))return
  e.preventDefault()
  if(e.code==='Escape'){salir();return}
  if(['KeyE','Space','Enter'].includes(e.code)){if(!e.repeat)accion();return}
  if(!['listo','saque'].includes(fase))return
  const dx=Number(['ArrowRight','KeyD'].includes(e.code))-Number(['ArrowLeft','KeyA'].includes(e.code))
  if(dx)ui.direccionPista.value=Number(ui.direccionPista.value)+dx
  apuntar()
 }
 function recibir(){
  const t=tiempo
  const b=t>=1.4
  if(b&&!rebote){rebote=true;sonido('boteTenis')}
  const k=b?(t-1.4)/.45:t/1.4
  const y=.18+(b?k*(1.71-.99*k):(1-k)*(1.36+4.58*k))
  // Frenar al entrar en la zona de golpeo mantiene el contacto cerca de la
  // raqueta durante toda la ventana de juego, también a baja tasa de cuadros.
  const z=t<1.6?9.32+(t-1.6)*11.8:9.32+(t-1.6)*1.63
  modelos.tenis.situar(u+.861,y,z)
  ui.pulsoPista.firstChild.style.left=limitar(t/2.16)*100+'%'
  if(t>2.1)devolver(false)
 }
 function devolver(bien){
  vuelo=modelos.tenis.m.position.clone()
  ui.pulsoPista.hidden=true;ui.direccionPista.disabled=true
  boton('Golpear',true)
  if(!bien){
   marcas[turno]=false;actualizar()
   aviso(tiempo<1.6?'Un poco pronto…':'Se escapó por poco')
   modelos.tenis.ocultar()
   iniciar('pausa');return
  }
  iniciar('resto')
  rebote=false
  aviso('¡Buen golpe!')
 }
 function devolverAlFondo(){
  const contacto=.062
  if(tiempo<contacto){
   const f=tiempo/contacto
   modelos.tenis.situar(combinar(vuelo.x,u+.84,f),combinar(vuelo.y,.98,f),combinar(vuelo.z,9.84,f))
   return
  }
  if(!rebote){sonido('raqueta');rebote=true}
  const t=(tiempo-contacto)/1.51,k=limitar(t)
  const y=combinar(.98,.18,k)+k*(1-k)*6.32
  const x=combinar(u+.84,u+(objetivo-1)*3,k)
  modelos.tenis.situar(x,y,combinar(9.84,-8.7,k))
  if(t<1)return
  sonido('boteTenis')
  if(modelos.circulos[objetivo].scale.x===1){aciertos++;marcas[turno]=true;aviso('¡Diana!')}
  else{marcas[turno]=false;aviso('Casi… apunta al círculo grande')}
  actualizar();iniciar('pausa')
 }
 function avanzar(dt,e){
  tiempo+=dt
  if(fase==='saque')recibir()
  else if(fase==='resto')devolverAlFondo()
  else if(fase==='pausa'&&tiempo>1.17){
   modelos.tenis.ocultar()
   if(++turno===FIN)completar()
   else preparar()
  }
  e.carga=fase==='saque'?suavizar((tiempo-1.32)*3.1):0
  e.gesto=suavizar((e.t-gesto)/.147)*(1-suavizar((e.t-gesto-.17)/.48))
 }
 function encuadrar(){
  const movil=camera.aspect<.87,v=10.43
  const a=campo(u+(movil?.56:1.75),v+5.19),b=campo(u,v-3.9)
  camera.position.set(a[0],3.43,a[1])
  camera.lookAt(punto.set(b[0],.48,b[1]))
  const angulo=movil?65:49
  if(camera.fov!==angulo){camera.fov=angulo;camera.updateProjectionMatrix()}
 }
 return {empezar,avanzar,tecla,encuadrar,cerrar}
}
