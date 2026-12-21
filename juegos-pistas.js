import * as T from 'three'
import {picto} from './pictos.js'
import {campo,pista,grava,calles} from './pistas.js'

const {PI,abs,hypot,sin,cos,min,max}=Math
const limitar=(x,a=0,b=1)=>max(a,min(x,b))
const combinar=(a,b,t)=>a+(b-a)*t
const suavizar=t=>limitar(t)**2*(3-2*limitar(t))
const distancia=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const cm=d=>Math.round(d*100)+' cm'
const alto=.107
const marfil=0xfff7ce,coral=0xf34a1c,azul=0x16749e

// Sólo se crean las piezas móviles al jugar por primera vez. Las comparte todo el recinto.
function materializar(scene,player){
 const raiz=new T.Group(),mano=new T.Group()
 raiz.name='Pistas · partida';raiz.position.set(pista[0],0,pista[1]);raiz.rotation.y=-pista[4]
 scene.add(raiz);player.limbs[0].wrist.add(mano)
 const materiales=new Map()
 function pieza(padre,geometria,color,x=0,y=0,z=0,plano=false){
  const k=color+(plano?'p':'m')
  if(!materiales.has(k))materiales.set(k,plano?new T.MeshBasicMaterial({color,side:T.DoubleSide}):new T.MeshPhongMaterial({color,shininess:47,specular:0x57534c}))
  const m=new T.Mesh(geometria,materiales.get(k));padre.add(m);m.position.set(x,y,z);return m
 }
 const bola=new T.SphereGeometry(1,20,14),disco=new T.CircleGeometry(1,24)
 function pelota(color,r,estrias=false){
  const m=pieza(raiz,bola,color)
  m.scale.setScalar(r);m.castShadow=true
  if(estrias)for(const y of [-.225,.225]){
   pieza(m,new T.TorusGeometry(.98,.04,5,28),azul,0,y).rotation.x=PI/2
  }
  const sombra=pieza(raiz,disco,0x4f3023,0,0,0,true)
  sombra.material.transparent=true;sombra.material.opacity=.37;sombra.material.depthWrite=false
  sombra.rotation.x=-PI/2
  function situar(x,y,z){
   m.visible=sombra.visible=true;m.position.set(x,y,z)
   sombra.position.set(x,.115,z);sombra.scale.setScalar(r*(1.12+min(.75,y*.45)))
  }
  return {m,r,situar,ocultar(){m.visible=sombra.visible=false}}
 }
 const bolas=Array.from({length:3},()=>pelota(0xb4c9d2,.066,true))
 const boliche=pelota(coral,.046),tenis=pelota(0xecff35,.083)
 const enMano=pieza(mano,bola,0xb4c9d2,0,-.071,.041)
 enMano.scale.setScalar(.066)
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
 function marca(color,r,ancho){
  const m=pieza(raiz,new T.RingGeometry(r-ancho,r,54),color,0,.119,0,true)
  m.rotation.x=-PI/2;return m
 }
 const medida=pieza(raiz,new T.PlaneGeometry(1,1),0xfffce4,0,.129,0,true)
 medida.rotation.order='YXZ';medida.rotation.x=-PI/2
 const meta=marca(0xf54424,.275,.046),blanco=marca(0x086c75,.202,.061)
 const circulos=[-1,0,1].map(()=>{
  const aro=marca(marfil,1.66,.154);aro.material=aro.material.clone();return aro
 })
 const guia=new T.InstancedMesh(bola,new T.MeshBasicMaterial({color:0x086c75}),12)
 guia.frustumCulled=false;raiz.add(guia)
 const matriz=new T.Matrix4()
 function linea(x,z,u,v){
  for(let i=0;i<12;i++){
   const k=i/12
   matriz.makeScale(.033,.016,.063).setPosition(combinar(x,u,k),.121,combinar(z,v,k))
   guia.setMatrixAt(i,matriz)
  }
  guia.instanceMatrix.needsUpdate=true
 }
 return {raiz,mano,enMano,raqueta,bolas,boliche,tenis,meta,blanco,circulos,guia,linea,medida}
}

function marcador(){
 const el=document.createElement('section')
 el.id='partido';el.hidden=true;el.setAttribute('aria-label','Partida en las pistas')
 el.innerHTML=`<button class="volverAca" id="dejarPista" title="Salir de la pista · Esc" aria-label="Salir de la pista">${picto('volver')}</button>
 <div class="cabeceraPista"><i id="signoPista"></i><div><strong id="deporte"></strong><small id="pistaNumero"></small></div>
 <span id="cuentaBolas" class="bolas"></span><strong id="tanteo"></strong></div>
 <div class="accionPista">
 <div id="notaPista" role="status"></div>
 <div id="pulsoPista" hidden><i></i></div>
 <div class="mandoPista">
 <div id="apuntar">
 <label><span>Apunta</span><input aria-label="Dirección" id="direccionPista" type="range" min="-100" max="100" step="1"><b id="ladoPista"></b></label>
 <label id="potencia"><span>Fuerza</span><input aria-label="Fuerza" id="fuerzaPista" type="range" min="0" max="100" step="1"><b id="metrosPista"></b></label>
 </div>
 <button id="lanzar"><i></i><span></span><kbd>E</kbd></button>
 </div></div>`
 document.body.append(el)
 const ui={el}
 for(const nodo of el.querySelectorAll('[id]'))ui[nodo.id]=nodo
 return ui
}

export function crearPartidos(scene,player,camera,prefs,audio,save,salir){
 let modelos,ui,partida,tenis,u,turno,fase,tiempo,dist,objetivo,aciertos,mejor,guia,fin,vuelo,cercania,semilla=0,rebote,gesto
 let bolas,actual,boliche,marcas=[]
 const posicion=new T.Vector3(),punto=new T.Vector3()
 const aviso=t=>{if(ui.notaPista.textContent!==t)ui.notaPista.textContent=t}
 const boton=(t,b=false)=>{ui.lanzar.children[1].textContent=t;ui.lanzar.disabled=b}
 const sonido=id=>audio.fx(id)
 function iniciar(f){
  fase=f;tiempo=0;ui.el.dataset.fase=f
 }
 function apuntar(){
  const valor=+ui.direccionPista.value
  dist=4.5+.072*Number(ui.fuerzaPista.value)
  guia={x:u+valor*.014,z:grava.aro-dist}
  ui.metrosPista.textContent=Math.round(+ui.fuerzaPista.value)+' %'
  ui.fuerzaPista.style.setProperty('--lleno',ui.fuerzaPista.value+'%')
  ui.ladoPista.textContent=valor===0?'Centro':tenis?(valor<0?'Izquierda':'Derecha'):Math.abs(valor)+(valor<0?' izq.':' der.')
  if(tenis){
   objetivo=valor+1
   modelos.circulos.forEach((m,i)=>{
    m.position.set(u+(i-1)*3,-.001+.113,-8.7)
    m.material.color.setHex(i===objetivo?0xffd83d:marfil)
   })
  }else{
   modelos.blanco.position.set(guia.x,.126,guia.z)
   modelos.linea(u,grava.aro-.65,guia.x,guia.z)
  }
 }
 function actualizar(){
  ui.cuentaBolas.innerHTML=Array.from({length:fin},(_,i)=>`<i class="${marcas[i]==null?i===turno?'toca':'':marcas[i]?'dentro':'fallo'}"></i>`).join('')
  ui.cuentaBolas.setAttribute('aria-label',(tenis?'Pelota ':'Bola ')+min(turno+1,fin)+' de '+fin)
  ui.tanteo.textContent=tenis?aciertos+' de '+fin:mejor<Infinity?cm(mejor):'Al boliche'
 }
 function preparar(){
  iniciar('listo');modelos.medida.visible=false
  actualizar()
  ui.apuntar.hidden=false;ui.pulsoPista.hidden=true
  modelos.enMano.visible=modelos.guia.visible=modelos.blanco.visible=!tenis
  ui.fuerzaPista.disabled=ui.direccionPista.disabled=false
  if(tenis){
   // La pelota se devuelve en el círculo que se ilumina en cada servicio.
   const destino=[1,0,2,0,1,2][turno]
   modelos.circulos.forEach((m,i)=>m.scale.setScalar(i===destino?1:.64))
   ui.direccionPista.value=0
   aviso('Apunta al círculo grande · '+['Izquierda','Centro','Derecha'][destino])
   boton('Recibir')
  }else{
   modelos.meta.position.set(boliche.x,.12,boliche.z)
   aviso(turno?'Acércate aún más al boliche rojo':'Deja tu bola cerca del boliche rojo')
   boton('Lanzar')
  }
  apuntar()
 }
 function empezar(e){
  if(!modelos){
   modelos=materializar(scene,player);ui=marcador()
   ui.dejarPista.onclick=salir;ui.lanzar.onclick=accion
   ui.direccionPista.oninput=ui.fuerzaPista.oninput=apuntar
  }
  partida=e;tenis=e.type==='tenis';u=e.pista;turno=aciertos=cercania=0;mejor=Infinity;fin=tenis?6:3
  gesto=-10;partida.gesto=partida.carga=0
  ui.el.hidden=false;document.body.classList.add('enPistas')
  ui.deporte.textContent=tenis?'Tenis':'Petanca'
  ui.el.dataset.juego=tenis?'tenis':'petanca'
  ui.signoPista.innerHTML=ui.lanzar.firstChild.innerHTML=picto(tenis?'tenis':'petanca')
  ui.pistaNumero.textContent='Pista '+(tenis?(u<0?1:2):1+calles.indexOf(u))
  ui.potencia.hidden=tenis
  ui.direccionPista.max=tenis?1:100;ui.direccionPista.min=tenis?-1:-100
  ui.direccionPista.value=0;ui.fuerzaPista.value=50
  modelos.raiz.visible=modelos.mano.visible=true
  modelos.raqueta.visible=tenis;modelos.meta.visible=!tenis
  for(const m of modelos.circulos)m.visible=tenis
  for(const b of [...modelos.bolas,modelos.tenis,modelos.boliche])b.ocultar()
  bolas=[];marcas=[]
  if(!tenis){
   const variante=++semilla+calles.indexOf(u)*2
   boliche={x:u+.808*sin(variante*1.94),z:grava.aro-8.38+1.548*cos(variante*1.43),vx:0,vz:0,...modelos.boliche}
   boliche.situar(boliche.x,alto+boliche.r,boliche.z)
   bolas.push(boliche)
  }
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
  const records=prefs.deportes??={}
  const marca=tenis?aciertos:Math.round(mejor*100)
  const nuevo=tenis?marca>(records.tenis??-1):marca<(records.petanca??Infinity)
  if(nuevo){records[partida.type]=marca;save()}
  aviso((nuevo?'¡Nueva marca! · ':'Récord · ')+(tenis?records.tenis+' de '+fin:records.petanca+' cm'))
  boton('Repetir')
 }
 function accion(){
  if(!partida)return
  if(fase==='fin')return empezar(partida)
  if(fase==='listo'){
   if(tenis){
    iniciar('saque');rebote=false
    ui.pulsoPista.hidden=false;ui.pulsoPista.firstChild.style.left='0%'
    aviso('Golpea cuando la aguja entre en el verde')
    boton('Golpear')
   }else{
    iniciar('impulso')
    ui.direccionPista.disabled=ui.fuerzaPista.disabled=true
    modelos.guia.visible=modelos.blanco.visible=false
    boton('Lanzar',true);aviso('Sigue la bola…')
   }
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
  const dy=Number(['ArrowUp','KeyW'].includes(e.code))-Number(['ArrowDown','KeyS'].includes(e.code))
  if(dx)ui.direccionPista.value=Number(ui.direccionPista.value)+dx*(tenis?1:e.shiftKey?1:4)
  if(!tenis&&dy)ui.fuerzaPista.value=Number(ui.fuerzaPista.value)+dy*(e.shiftKey?1:2)
  apuntar()
 }

 function soltar(){
  modelos.enMano.getWorldPosition(posicion)
  modelos.raiz.worldToLocal(posicion)
  modelos.enMano.visible=false
  actual={...modelos.bolas[turno],x:posicion.x,z:posicion.z,vx:0,vz:0}
  bolas.push(actual)
  vuelo={x:posicion.x,z:posicion.z,y:posicion.y,duracion:.75+.035*dist,segundo:false}
  iniciar('vuelo')
 }
 // Vuelo y primer bote, luego rodadura sobre arena y choques con el boliche y el resto de bolas.
 function lanzar(){
  const k=tiempo/vuelo.duracion
  const rebota=k>=1,q=limitar((k-1)/.23)
  if(rebota&&!vuelo.segundo){vuelo.segundo=true;sonido('grava')}
  const f=rebota?.83+q*.079:.83*k
  const y=alto+actual.r+(rebota?.484*q*(1-q):(1-k)*(vuelo.y-alto-actual.r+4.905*vuelo.duracion**2*k))
  actual.x=combinar(vuelo.x,guia.x,f);actual.z=combinar(vuelo.z,guia.z,f)
  actual.situar(actual.x,y,actual.z)
  actual.m.rotation.x=-k*7
  if(k>=1.23){
   const avance=hypot(guia.x-vuelo.x,guia.z-vuelo.z)
   const escala=Math.sqrt(2*3.4*.091/avance)
   actual.vx=(guia.x-vuelo.x)*escala;actual.vz=(guia.z-vuelo.z)*escala
   iniciar('rodar')
  }
 }
 function rodar(dt){
  const pasos=Math.ceil(dt*180)
  let enMarcha=false,choque=false
  for(let n=0;n<pasos;n++){
   const h=dt/pasos
   for(const b of bolas){
    const vel=hypot(b.vx,b.vz),k=vel?max(0,1-3.4*h/vel):0
    b.x+=b.vx*h*(1+k)/2;b.z+=b.vz*h*(1+k)/2
    b.m.rotation.x+=b.vz*h/b.r;b.m.rotation.z-=b.vx*h/b.r
    b.vx*=k;b.vz*=k
    const l=grava.w/2-b.r,f=grava.d/2-b.r
    if(abs(b.x-u)>l){b.x=limitar(b.x,u-l,u+l);b.vx*=-.39}
    if(abs(b.z-grava.v)>f){b.z=limitar(b.z,grava.v-f,grava.v+f);b.vz*=-.39}
   }
   for(let i=1;i<bolas.length;i++)for(let j=0;j<i;j++){
    const a=bolas[i],b=bolas[j],d=distancia(a,b),solape=a.r+b.r-d
    if(solape<=0)continue
    const x=d?(a.x-b.x)/d:1,z=d?(a.z-b.z)/d:0
    const imp=(b.vx-a.vx)*x+(b.vz-a.vz)*z
    const masa=b===boliche?.17:1,parte=masa/(1+masa)
    a.x+=solape*x*parte;a.z+=solape*z*parte;b.x-=solape*x*(1-parte);b.z-=solape*z*(1-parte)
    if(imp<=0)continue
    if(imp>.19)choque=true
    const dv=imp*1.61
    a.vx+=x*dv*parte;a.vz+=z*dv*parte;b.vx-=x*dv*(1-parte);b.vz-=z*dv*(1-parte)
   }
  }
  if(choque)sonido('aceroBolas')
  for(const b of bolas){
   b.situar(b.x,alto+b.r,b.z)
   if(hypot(b.vx,b.vz)>.009)enMarcha=true
  }
  modelos.meta.position.set(boliche.x,.12,boliche.z)
  if(enMarcha&&tiempo<2)return
  // Se mide entre superficies y se vuelven a medir las anteriores tras cada choque.
  const medida=b=>max(0,distancia(b,boliche)-b.r-boliche.r)
  const cerca=bolas.slice(1).reduce((a,b)=>medida(a)<medida(b)?a:b)
  mejor=medida(cerca)
  const cinta=modelos.medida
  cinta.visible=true;cinta.position.set((cerca.x+boliche.x)/2,.129,(cerca.z+boliche.z)/2)
  cinta.rotation.y=Math.atan2(cerca.x-boliche.x,cerca.z-boliche.z)
  cinta.scale.set(.026,distancia(cerca,boliche),1)
  marcas[turno]=true
  aviso((medida(actual)<.25?'¡Buen tiro! · ':'Esta bola · ')+cm(medida(actual)))
  actualizar();iniciar('pausa')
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
  if(fase==='impulso'&&tiempo>=.44){soltar();gesto=e.t-.09}
  if(fase==='vuelo')lanzar()
  else if(fase==='rodar')rodar(dt)
  else if(fase==='saque')recibir()
  else if(fase==='resto')devolverAlFondo()
  else if(fase==='pausa'&&tiempo>1.17){
   modelos.tenis.ocultar()
   if(++turno===fin)completar()
   else preparar()
  }
  const impulso=fase==='impulso'
  e.carga=impulso?sin(PI*limitar(tiempo/.338)):tenis&&fase==='saque'?suavizar((tiempo-1.32)*3.1):0
  e.gesto=impulso?suavizar((tiempo-.299)/.222):suavizar((e.t-gesto)/.147)*(1-suavizar((e.t-gesto-.17)/.48))
 }
 function encuadrar(e,dt){
  const movil=camera.aspect<.87
  const v=tenis?10.43:grava.aro
  const seguir=!prefs.quieto&&!tenis&&['vuelo','rodar','pausa','fin'].includes(fase)
  const foco=seguir?limitar((v-actual.z)/dist):0
  cercania=combinar(cercania,foco,1-Math.exp(-dt*(seguir?6:5)))
  const dx=tenis?(movil?.56:1.75):(movil?.65:2.08)
  const a=campo(u+dx*(1-cercania),v+(tenis?5.19:4.71)-cercania*dist)
  const b=campo(u+cercania*(tenis?0:(boliche.x+guia.x)/2-u),v-(tenis?3.9:2.61)-cercania*max(0,dist-2.51))
  camera.position.set(a[0],tenis?3.43:3.89-1.42*cercania,a[1])
  camera.lookAt(punto.set(b[0],.48,b[1]))
  const angulo=movil?65:tenis?49:46
  if(camera.fov!==angulo){camera.fov=angulo;camera.updateProjectionMatrix()}
 }
 return {empezar,avanzar,tecla,encuadrar,cerrar}
}
