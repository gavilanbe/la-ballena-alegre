import {miniatura} from './vivo/recuerdos/mural/miniatura.js'
import {probador} from './probador.js'
import {figura,postal as vistaLugar,carasFoto,marcarPuesto} from './bolsillos.js'
import {mando,montarPanel,vestirPanel,filtrosPlano,buscadorPlano} from './panel.js'
import {casete,sonidosCinta} from './casete.js'
import {pictoSitio,encuadre} from './sitios.js'
import {rinconesBar,cartaBar,atenderBar} from './merienda.js'
import {cercaBarPlaza,asientosTerraza} from './barplaza-planta.js'
import {bajada as tramoEscena,enBajada,tabla as tablaEscena,alpha as ejeEscena} from './escenario.js'
import {llamar,dibujar,billar} from './actividades-patio.js'
import {planoPatio,archivoJonas} from './croquis-patio.js'
import {mostradorPizza,animacion} from './fachada.js'
import {atenderPizza,cartaPizza} from './pizzeria.js'
import {cochesLavado,lavado,mangueras} from './lavacoches.js'
import {crearFuentes,fuentes,fuenteEn,enFuente,medidas} from './fuente.js'
import {crearGrifo} from './grifo.js'
import {crearDucha} from './ducha.js'
import {crearChorro} from './chorro.js'
import {nuevoTrago,avanzarTrago,pedirOtro,puesto,haciaFuente} from './trago.js'
import {nuevoLavado,avanzarLavado,pedirPompa} from './lavado.js'
import {nuevoRemojo,avanzarRemojo,pedirCancion} from './remojo.js'
import {nuevoBarquito,avanzarBarquito,pedirBarco} from './barquito.js'
import {crearRemolino} from './remolino.js'
import {accionesPatio,enSala,enCiber,enPatio,jonas,puntoJonas} from './patio.js'
import {iniciarVoces,leerVoces} from './entonacion.js'
import {prepararServicio} from './servir.js'
import {self,dentroSelf,dentroBar,localSelf,orientacionSelf,mesasSelf} from './mostrador.js'
import {agua as aguaPiscina,NIVEL} from './agua-piscina.js'
import {zambullida,buceo,toboganAgua,montarOrca,burbujear,bordes,deGrande} from './juegos-agua.js'
import {arcosAgua,puertaAgua,hamacasAgua,dentroAgua} from './recinto.js'
import {avanzarRecreo,iniciarRecreo,jugar,otraAccion,bajarse,indicador as ayudaParque} from './recreo.js'
import {tocon} from './tocon.js'
import {rutasJulio,rutaDe,nombreDe,mostrarJulios,sobreFinal,controlesFinal,escuchaSecreta} from './julios.js'
import {partitura,recordarJuego,corte} from './partitura.js'
import {primeraFoto} from './vivo/recuerdos/tesoros/camara.js'
import {mesaCinta} from './montaje.js'
import {cuaderno,familiar,matasellos} from './cuaderno.js'
import {ilustrarAccion,ilustrarGesto,pictoAccion,girar,huecosHUD,rotularSitio,apuntarMeta,velocidad,golpeImpulso,contar,ayudaTeclas} from './hud.js'
import {contarSitio} from './relato.js'
import {picto} from './pictos.js'
import {crearMenu} from './menu.js'
import {crearFondo} from './fondo.js'
import {cota,pendiente as rasanteEn} from './relieve.js'
import * as paseo from './paseo.js'
import {sitios,deFila,invitados,paraContar,sonidoParque,posdata} from './historias.js'
import {crearCharla,paginas} from './pandilla.js'
import {firmita} from './costumbres.js'
import {manual} from './manual.js'
import {sobreCarta,voltear,papelito} from './papel.js'
import {leerCopia,descargarCopia} from './partida.js'
import {crearMar} from './mar.js'
import {mirarObjetivo,revelar} from './postal-mar.js'
import {crearPulso,perspectiva} from './ritmo-corporal.js'
import {crearApoyos,lente,pila} from './luz-personas.js'
import {planoDos,planoPostal,planoFuente,costadoFuente,planoLavado,planoRemojo,planoBarco,abrirLente,marcoFoto,revelarCuadro} from './encuadre.js'
import {crearAmistad,paseoConMar,senalMar} from './amigas.js'
const amigas=crearAmistad(),juntoAMar=paseoConMar()
let controlPaseo,pausaPaseo,textoPaseo=''
import {contiene} from './lindes.js'
import {calleEn,callesN,placaD,centroPlaca,tramoConNombre} from './n5.js'
import {abrirRadio} from './radio.js'
import temas from './temas.json'
import {prepararFila,escucharFila,verFila,anticiparFila} from './primera-fila.js'
import {precalentar} from './precalentar.js'
import {verbena} from './verbena.js'
import {techo,cubierta,topeSalto,limiteDintel} from './entradas.js'
import {accesos} from './recorridos.js'
import {asoma,fronda} from './arboles.js'
import {compras} from './compras.js'
import {mundoSuper,dentroSuper,localSuper,secciones,rincones} from './surtido.js'
let mercado
import {camino} from './camino.js'
import {etiquetas,titulo,fase} from './acciones-ui.js'
import {controlRitmo} from './rendimiento.js'
import vistas from './vistas.json'
import * as T from 'three'
import {campo,desdeCampo,grava,calles,pista} from './pistas.js'
import {crearPartidos} from './juegos-pistas.js'
import {mesasPong,sitioPong} from './vivo/pong/mesas.js'
import {pesca} from './arcade.js'
import {montarMundo,contact} from './mundo.js'
import {vida} from './vida.js'
import {crearSombras} from './sombras.js'
import {crearPisadas} from './pisadas.js'
import {crearPinaza,crearPierna} from './pinaza.js'
import {crearCabanas} from './cabana.js'
import {crearPinones} from './pinones.js'
let pinaza,pierna,cabanas,pinones,arrastrar=false,ultimoRoce=-1
const claro={x:-99,z:-99,r:3.2,label:'Hacer una cabaña',type:'cabana',nueva:true,altura:.95,prio:.7,permite:()=>claro.sitio&&!montada}
import {crearSonido} from './sonido.js'
import {ponerHierba} from './efectos.js'
import {hierbaEn} from './prado.js'
import {enCesped} from './recinto.js'
import {crearPersonaje} from './personaje.js'
import {crearCreador} from './creador.js'
import {aspecto,ponerAspecto} from './aspecto.js'
import {crearReloj as crearNocturno} from './noche.js'
import {crearVivo} from './vivo/index.js'
import {crearPortada} from './portada.js'
import {pasar as cambiarEscena} from './paso.js'
import {equipar} from './plazas.js'
import {clamp,angle,mix,floorAt,resolve,boom,pool,vaso,coast} from './fisica.js'
import {atlas,here,list} from './mapa.js'
import {slide,places,roads,dist,lots,equipo} from './model.js'
import {$,format,tasks,isTouch,link} from './ui.js'
import catalog from './catalog.json'
const V=T.Vector3,{cos,sin,hypot,PI,atan2,exp}=Math
const horas=[0,.045,.12,.25,.39,.61]
ponerHierba(hierbaEn,enCesped)
const saved='laBallena.verano.5'
let ritmo,fiesta,mar,charla,visita=null,zonaMar=null
let prefs={adaptive:true,stats:false,stamps:[],sound:true,eco:isTouch,last:19,first:false,been:false}
try{Object.assign(prefs,JSON.parse(localStorage.getItem(saved)||'{}'))}catch{}
const movimientoSistema=matchMedia('(prefers-reduced-motion: reduce)')
prefs.movimientoAuto??=prefs.quieto==null
function seguirSistema(){
 if(!prefs.movimientoAuto)return
 prefs.quieto=movimientoSistema.matches
 document.body.classList.toggle('b-quieto',prefs.quieto)
 const opcion=document.querySelector('[data-pref="quieto"]')
 if(opcion)opcion.checked=prefs.quieto
}
seguirSistema()
movimientoSistema.addEventListener?.('change',seguirSistema)
ponerAspecto(prefs.aspecto,prefs.nombre)
let guardadoLocal=true
const save=()=>{try{localStorage.setItem(saved,JSON.stringify(prefs));guardadoLocal=true}catch{guardadoLocal=false}}
let creador,alCrear=null,entrada,partidos,ponienteBar,pizzeria,lavar,manantial,caudal,grifo,ducha,remolino,camera,scene,renderer,updateWorld,life,extras,p,player,shadow,cart,audio,started=false,t=0,last=0,early=0,now=0,toastUntil=0,day=0,dusk=0,panel='',keys={},closest=here(19),selected=19,free=false,forceTarget=0,near,friend,active,auto,drag,mapUI
import {crearSeguimiento,tejado} from './camara.js'
const seguimiento=crearSeguimiento()
let pieBici=1,buscarPie=true,salidaParque=null
let asomado=0,ultimoArrastre=-10,bajada=-10,subida=-10,recentrar=-10,rumboCentro=0,rumboAntes=0
const motion={pulsoCorporal:true},pulsoCorporal=crearPulso()
let sucesoAntes=''
const gestos=['sonrisa','saludo','guino','risa','calma','curiosa','atenta','asombro','orgullo','nostalgia']
const puntoAtencion=new V()
let miradaVecino=null,desdeMirada=0
let gesto=0,posando=0,interlocutor=null,encuentro=0,anguloCharla=0,planoCharla=null
let desdeAsiento=null
import {elegirApoyo,trayectoriaLargo} from './actividades.js'
import {tiempos,teclaBici} from './contactos.js'
let pulsacionBici=null,fotoPendiente=false
let salute=-10,photoAt=-10,shade,tracks,feet,apoyos,apoyoBici,jumpWindow=0,orbitVel=0,leadX=0,leadZ=0,extraFov=0,eyeLine=.93
// El descansillo queda por debajo de la cota cero, pero sigue en seco.
function enAgua(p,y=p.y){return y<-.27&&!enBajada(p.x,p.z)}
let vel=new V(),stick={x:0,y:0},yaw=0,pitch=.201,zoom=4.69,bearing=0,viewLen=4.8,ground=true,swim=false,space=false,glide=false,gap=0,guide=0,air=0
import {mesa} from './mesas.js'
let servicio, salirMesa,humedad=0,arcoActivo=null
import {postal,preferencias} from './brisa-ui.js'
let opcionesBrisa,limpiarCinta,opTimer,pulsoZ,iconoPrevio,teclasCerca
const usadas=new Set()
function avisoSonoro(txt){
 if(!prefs.sonoras||prefs.libre)return
 $('efecto').innerHTML=picto('nota')+'<span></span>';$('efecto').lastElementChild.textContent=txt;$('efecto').hidden=false;clearTimeout(opTimer);opTimer=setTimeout(()=>$('efecto').hidden=true,2150)
}
let actualN=callesN[0],focoPlaca=centroPlaca(actualN.placa)
let mode=0,lens=53,camYaw=0,camPitch=0,orbit=26,camY=10.6,roll=0
const vistaFuente={peso:0,libre:1,rumbo:0,alto:0,largo:0,x:0,y:0,z:0,fov:62}
let cameraFloor=new V(),direction=new V(),eye=new V(),move=new V(),boomTarget=new V(),trackPoint=new V()
const slidePath=new T.CatmullRomCurve3(slide.map(p=>new V(...p))),target=id=>here(id),task=id=>tasks.find(a=>a[0]===id)
const mobile=()=>document.body.classList.contains('mobile')
import {bancosBungalo,alojamientoEn,alojamientos,mundo as puntoCasa} from './bungalos.js'
const idBungalo={pistas:28,pinar:44,piscina:35,levante:45}
const events=[]
function spot(x,z,r,label,type,opts={}){events.push({x,z,r,label,type,...opts})}
const goals={}
import {detallesVivos} from './detalles-vivos.js'
let diario
import {acampada,claveParcela,accesoParcela,caravanas,tiendas,accionesParcela,dentroParcela,puntoParcela} from './acampada.js'
function gameItems(){
 // Se juega en las dos mesas despejadas. Desde las otras se va a la de al lado.
 for(const [x,z,mesa] of [...mesasPong.map(m=>[m[0],m[1],m]),[219.799,186.45,mesasPong[1]],[215.571,196.581,mesasPong[0]]])spot(x,z,2.9,'Ping-pong','ping',{pin:'star',prio:-.36,mesa,pasos:()=>[sitioPong(mesa)]})
 accionesPatio(spot)
 spot(239.55,201.66,2.44,'Ver el plano de época','cotejo',{num:138,prio:-.5})

 spot(188.5,158.3,27,'Rodear la torre','tower',{stamp:19,permite:p=>p.z<170.5||p.x>200})
 spot(185.58,182.507,4.387,'El mural de Jonás','info',{lugar:27,permite:p=>p.z<182.69&&p.z>178.69&&p.x<189.38})
 spot(246.82,214.89,3.8,'Tocar la campanilla','bell',{stamp:2,rumbo:PI/2,cam:.139,zoom:2.37,pasos:()=>[[246.316,215.16]],msg:'¡Riiing! Ya estamos de vacaciones.',pose:'wave'})
 spot(241.23,201.91,3.85,'Consultar el plano','map')
 spot(243,207.8,2.4,'Usar el cajero','atm',{msg:'Una retirada de 20 euros. ¡A por helados!',fx:'bell'})
 spot(222.9,199,2.5,'Preparar una postal','photo')
 spot(233.34,193,5.3,'Saludar al entrar','wave',{fx:'wave',msg:'¡Bienvenidos a La Ballena Alegre!',pose:'wave'})
 for(const f of fuentes)spot(f.x,f.z,3.1,'Beber de la fuente','water',{fuente:f,pose:'water',pasos:()=>[puesto(f)]})
 for(const calle of callesN)spot(calle.placa.x,calle.placa.z,calle===callesN[0]?5.34:3.58,'Mirar la tablilla '+calle.codigo,'sign',calle===callesN[0]?{calle,stamp:20}:{calle})
 spot(256.86,250.15,2.8,'Comparar las indicaciones','cotejo',{num:189})
 spot(placaD.x,placaD.z,3.8,'Mirar la tablilla D','cotejo',{num:106})
 spot(513.85,146.61,3.2,'Examinar el mojón','cotejo',{num:127})
 for(const u of calles)spot(...campo(u,grava.aro),5.95,'Jugar a la petanca','petanca',{pista:u,pin:'info',altura:.67,prio:-.36,permite:p=>Math.abs(desdeCampo(p.x,p.z)[0]-u)<=1.69&&vivo.petanca.libre(u),pasos:()=>[campo(u,grava.aro)]})
 for(const m of [-8,8]){
  spot(...campo(m,10.43),7,'Entrenar al tenis','tenis',{pista:m,pin:'info',altura:1.08,permite:p=>{const [u,v]=desdeCampo(p.x,p.z);return Math.abs(u)<16.85&&v>0&&v<15.94},pasos:()=>[campo(m,10.43)]})
  const lado=Math.sign(m)
  spot(...campo(17*lado,0),4.6,'Entrenar al tenis','tenis',{pista:m,altura:1.27,pasos:()=>[campo(16*lado,.73),campo(15.27*lado,3),campo(m,10.43)]})
 }
 spot(374.84,141.12,3.1,'Comparar el acceso al tenis','cotejo',{num:132})
 spot(221.6,400.4,2.3,'Ver el escenario en 2005','cotejo',{num:98})
 spot(81,264,3.4,'Recoger la piña','prize',{stamp:4,prize:1,msg:'Una piña para llevar a casa.'})
 spot(347,539,3.4,'Recoger la concha','prize',{stamp:32,prize:0,msg:'Todavía suena el mar.'})
 accesos(spot,extras)
 spot(578.61,329,5.1,'Pedir un refresco','bar',{stamp:11,fx:'water',pose:'drink',msg:'Un refresco en la barra verde.'})
 spot(268.1,391,5.1,'Sentarse a comer','meal',{pose:'meal',msg:'¡Hoy hay paella!'})
 spot(...self(-.98,-5.64),12.8,'Coger una bandeja','self',{
   permite:p=>dentroSelf(p.x,p.z)&&localSelf(p.x,p.z)[1]<6.73&&localSelf(p.x,p.z)[0]>-1.11,
   rumbo:orientacionSelf-.427,cam:.237,zoom:2.72,altura:1.55,prio:-.394,pin:'meal',
   pasos:p=>{const [u,z]=localSelf(p.x,p.z);return [...(z>-.12?[self(.72,-1)]:[]),self(-.522,-5.67)]}
 })
 rinconesBar(spot)
 asientosTerraza(spot)
 for(const [x,z] of mesasSelf)for(const s of [-1,1]){
  const [u,v]=self(x+.93*s,z)
  spot(u,v,1.67,'Sentarse a la mesa','seat',{seat:[u,.594,v,-s*PI/2+.041],permite:p=>dentroSelf(p.x,p.z)&&localSelf(p.x,p.z)[1]>7.1&&!servicio.cola.reservada(u,v)})
 }
 spot(555,43,9,'Chutar a portería','goal',{stamp:12,fx:'ball',duration:2.55})
 for(let {x,z,a} of extras.wc.duchas)spot(x,z,3.8,'Abrir la ducha','shower',{stamp:21,fx:'water',msg:'¡Fuera arena!',duration:3.2,
  rumbo:-PI/2-a,cam:.103,zoom:2.26,pin:'drop',altura:1.55,
  permite:p=>(p.x-x)*cos(a)>-.58&&Math.abs(z-p.z)<1.17,
  pasos:p=>hypot(x-p.x,z-p.z)<.35?[]:[[x,z]]})
 for(const o of extras.wc.cabinas){
  // Se entra hasta debajo de la alcachofa, con sitio para girarse.
  const u=sin(o.a),v=cos(o.a),punto=(a,b)=>({x:o.pared.x+a*v-b*u,z:o.pared.z+b*v+a*u})
  const apoyo=[[0,.40],[0,.46],[.04,.42],[-.04,.42]].map(q=>punto(...q)).find(q=>!resolve({...q},o.base,.291))
  if(!apoyo)continue
  const {x,z}=apoyo
  spot(o.x,o.z,Math.min(1.7,o.fondo-.18),'Ducharse','shower',{
   cabina:o,rumbo:PI-o.a,pose:'aseo',pin:'drop',altura:1.34,
   permite:p=>Math.abs(p.y-o.base)<.15&&(p.z-o.z)*v-(p.x-o.x)*u>-.27&&Math.abs((p.x-o.x)*v+(p.z-o.z)*u)<o.ancho*.39,
   pasos:()=>[[x,z]]})
 }
 // De pie ante la taza, con las puntas de los pies casi debajo.
 for(const o of extras.wc.inodoros){
  const u=sin(o.a),v=cos(o.a),x=o.pared.x-.748*u,z=o.pared.z+.748*v
  if(resolve({x,z},o.base,.291))continue
  spot(x,z,1.42,'Tirar de la cadena','cadena',{inodoro:o,rumbo:PI-o.a,pose:'aseo',altura:.98,pasos:()=>[[x,z]],
   permite:p=>Math.abs(p.y-o.base)<.15&&(p.z-z)*v-(p.x-x)*u>-.30&&Math.abs((p.x-x)*v+(p.z-z)*u)<o.ancho*.42})
 }
 for(const o of extras.wc.placas)if(o.foto){
  const u=sin(o.a),v=cos(o.a)
  spot(o.x,o.z,1.66,'Comparar el azulejo','cotejo',{num:o.foto,altura:o.y-o.base,prio:-.99,
   permite:p=>(p.z-o.z)*v-(p.x-o.x)*u>.12&&Math.abs((p.x-o.x)*v+(p.z-o.z)*u)<.72})
 }
 for(let m of extras.wc.maquinas)spot(m.x,m.z,3.62,'Poner la lavadora '+m.numero,'laundry',{
  maquina:m,rumbo:PI-m.a,cam:.147,zoom:2.727,pose:'wash',fx:'bell',msg:'Las toallas dan vueltas tras el cristal.',pasos:()=>[[m.x,m.z]]})
 // Buscar un apoyo delante del lavabo sin dejar los pies dentro de un tabique.
 for(let o of [...extras.wc.lavabos,...extras.wc.pilas]){
  let hallado=false
  for(const u of [0,.08,-.08,.16,-.16,.24,-.24,.32,-.32,.391,-.391]){
   for(const v of [0,.065,-.038,.144]){
    let x=o.x+u*cos(o.a)-v*sin(o.a),z=o.z+u*sin(o.a)+v*cos(o.a)
    if(resolve({x,z},o.base,.291))continue
    let rumbo=atan2(o.grifo.x-x,o.grifo.z-z)
    spot(x,z,o.pila?1.32:1.76,o.pila?'Lavarse en la pila':'Lavarse las manos','wash',{
     lavabo:o,rumbo,pose:'aseo',pasos:()=>[[x,z]],
     permite:p=>(p.z-z)*cos(o.a)-(p.x-x)*sin(o.a)>-.33&&Math.abs((p.x-x)*cos(o.a)+(p.z-z)*sin(o.a))<.87})
    hallado=true;break
   }
   if(hallado)break
  }
 }
 const bx=sin(tocon.rumbo),bz=cos(tocon.rumbo)
 spot(tocon.x,tocon.z,1.67,'Sentarse en el tocón','seat',{
  tocon:true,altura:1.04,seat:[tocon.x+.286*bx,tocon.y+tocon.asiento+.006,tocon.z+.286*bz,tocon.rumbo],
  pasos:()=>[[tocon.x+.73*bx,tocon.z+.73*bz]],permite:p=>p.z>tocon.z-1
 })
 bancosBungalo(spot)
 accionesParcela(spot)
 for(let x of [185.4,199.8,214.2,223.4])spot(x,220.3,1.96,'Sentarse en el banco','seat',{seat:[x,.645,220.49,0]})
 for(const [x,z,a] of hamacasAgua)spot(x,z,1.95,'Descansar en la tumbona','seat',{
  seat:[x+.024*sin(a),.49,z-.024*cos(a),-a],hamaca:true,permite:p=>p.y>=0&&dentroAgua(p.x,p.z)&&!vivo?.gentio.ocupado(x,z)})
 for(const ducha of extras.agua.duchas){
  const {x,z,poste}=ducha
  spot(x,z,poste?2.23:1.76,poste?'Pasar por la ducha':'Refrescarse','shower',{
    ducha,rumbo:poste?.87:2.22,cam:.091,zoom:2.69,fx:'water',duration:3.26,pin:'drop',altura:1.55,
    permite:p=>p.y>=0&&(poste?p.x<247.66&&p.x>245.03:dentroAgua(p.x,p.z)),
    pasos:p=>hypot(x-p.x,z-p.z)<.09?[]:[[x,z]]})
 }
 for(const salir of [false,true])spot(puertaAgua.x,puertaAgua.z,salir?5.48:8.21,salir?'Salir a la terraza':'Entrar a las piscinas','pasoPiscina',{
   permite:p=>dentroAgua(p.x,p.z)===salir&&p.y>=0&&Math.abs(p.z-puertaAgua.z)>1.65,
   pasos:()=>salir?[[246.46,413.67],[246.46,409.53],[246.37,407.28]]:[[246.42,409.48],[246.48,413.73],[246.51,415.32]],
   rumbo:salir?PI:0,cam:.143,zoom:3.14,pin:salir?'leave':'enter',salir,prio:salir?.22:-.14
 })
 spot(249.24,409.44,2.51,'Leer el panel de las piscinas','panelAgua',{pin:'info',permite:p=>!dentroAgua(p.x,p.z)&&p.x>247.25&&p.z<410.32})
 spot(285.43,404.11,5.43,'Buscar la entrada','buscarPiscina',{pin:'pin',permite:p=>p.z<405.19})
 for(let x of [266.5,270,273.5,277]){let z=401.3;spot(x,z+1,2.29,'Sentarse en la terraza','seat',{seat:[x,.63,z+1.11,0]})}
 spot(142.94,190.5,10.43,'Las cinco bóvedas','info',{pin:'info',altura:2.26,lugar:42,permite:p=>p.x>143.89&&p.z<200.5})
 spot(113.87,188.44,9.21,'La casa del loco','info',{pin:'info',altura:2.39,lugar:43,permite:p=>p.z>188.64})
 spot(156.99,212.02,6.39,'La esquina de la foto 70','cotejo',{num:70,altura:2.64,permite:p=>p.z>212.38})
 spot(mostradorPizza.x-.27,mostradorPizza.z,5.96,'Pedir una pizza','pizzeria',{
  pin:'meal',altura:1.55,prio:-.36,
  permite:p=>p.x<mostradorPizza.x-.34&&p.z>220.67&&p.z<225.46&&p.y<.34,
  pasos:p=>p.x<240.96?[[239.62,222.05],[mostradorPizza.x-1.11,mostradorPizza.z]]:[[mostradorPizza.x-1.11,mostradorPizza.z]]
 })
 spot(animacion.x-.29,animacion.z,4.92,'Ver actividades','tablon',{
  pin:'info',altura:1.63,prio:-.28,
  permite:p=>p.x<animacion.x-.34&&p.z>217.93&&p.z<=220.67&&p.y<.34
 })
 for(const coche of cochesLavado){
  const s=coche.lado
  spot(lavado.x+2.98,lavado.z+.10+s*.62,4.91,'Lavar el '+coche.nombre,'lavacoches',{
   pin:'drop',altura:1.04,coche,fx:'lavacoches',pose:'idle',duration:3.88,
   permite:p=>p.x>lavado.x+.39&&p.z>lavado.z-1.04&&p.z<lavado.z+1.12&&p.y<.3,
   pasos:()=>[[lavado.x+2.72,lavado.z+.02+s*.08]],rumbo:-PI/2+s*.216,cam:.228,zoom:3.48
  })
 }
 spot(jonas[0],jonas[1],3.24,'Bailar en Jonás','disco',{fx:'dance',duration:7.41,pose:'play'})
 for(const s of [-1,1]){
  const [x,z]=puntoJonas(s*2.519,4.673)
  spot(x,z,1.31,'Sentarse junto a la pista','seat',{bancoJonas:true,prio:-.887,seat:[x,.579,z,PI-jonas[2]],permite:p=>(p.x-jonas[0])+(p.z-jonas[1])<7.227})
 }
 // El mostrador naranja conserva el polo directo, solo por el lado del cliente.
 spot(...mundoSuper(1.86,4.64),1.79,'Comprar un helado','ice',{pose:'ice',msg:'Un polo de naranja para el camino.',
   permite:p=>{const [u,v]=localSuper(p.x,p.z);return v>3.199&&v<5.68&&u<3.32},prio:-.36})
 mercado.registrar()
 for(const lado of [-1,1])spot(263.25+11.52*lado*cos(.062),421.55-11.52*lado*sin(.062),6.86,'Nadar un largo','largo',{
  pin:'drop',lado,prio:.14,permite:p=>p.y<-.3&&vaso(p.x,p.z)===1&&lado*((p.x-263.25)*cos(.062)-(p.z-421.55)*sin(.062))>9.6})
 // Los juegos del agua comparten mandos con el parque, pero se entra a ellos mojada.
 const enAguaDe=(k,p)=>p.y<-.3&&vaso(p.x,p.z)===k
 const juegoAgua=(x,z,r,nombre,ride,op)=>spot(x,z,r,nombre,'ride',{ride:{agua:true,x,z,yaw:0,camara:0,zoom:3.6,inclinacion:.2,radio:r,...ride},pin:'drop',altura:1.2,...op})
 juegoAgua(309,440.34,3.1,'Meterse en las burbujas',{id:'spa',tipo:'spa',motor:burbujear(),yaw:2.2+PI,camara:2.5,zoom:3},{prio:-1.17,permite:p=>p.y>=0&&dentroAgua(p.x,p.z)||enAguaDe(4,p)})
 for(const b of bordes)juegoAgua(b.x,b.z,2.1,'Tirarse al agua',{id:'zambullida',tipo:'zambullida',motor:zambullida(b),yaw:b.yaw,camara:-1.05,zoom:4.1},{prio:-.5,permite:p=>p.y>=0&&p.y<.4&&dentroAgua(p.x,p.z)&&vaso(p.x,p.z)===0})
 juegoAgua(263.25,421.55,14,'Bucear a por los aros',{id:'buceo',tipo:'buceo',motor:buceo(),zoom:3.4},{prio:.05,permite:p=>enAguaDe(1,p)&&Math.abs(deGrande(p.x,p.z)[0])<9.6})
 const orca={ride:{id:'orca',tipo:'orca',motor:montarOrca(),agua:true,yaw:0,camara:.25,zoom:3.9,inclinacion:.24,radio:3,get x(){return aguaPiscina.orca.x},get z(){return aguaPiscina.orca.z}},pin:'star',altura:1.1,prio:-.5,permite:p=>p.y>=0&&p.y<.4&&dentroAgua(p.x,p.z)||enAguaDe(5,p)}
 spot(0,0,3.4,'Montar en la ballena','ride',orca)
 Object.defineProperties(events[events.length-1],{x:{get:()=>aguaPiscina.orca.x},z:{get:()=>aguaPiscina.orca.z}})
 Object.assign(events.find(e=>e.type==='slide'),{ride:{id:'toboganAgua',tipo:'toboganAgua',agua:true,motor:toboganAgua({ruta:slidePath}),yaw:-PI/2,camara:.8,zoom:4.4,inclinacion:.36,radio:2}})
 for(let o of events)if(o.stamp&&!goals[o.stamp])goals[o.stamp]=o
 goals[8]=puertaAgua
 goals[23]=events.find(e=>e.ride?.id==='lila')
 goals[31]=events.find(e=>e.type==='subirSlide')
 goals[22]=events.find(e=>e.type==='dance')
}
const stampCount=()=>prefs.stamps.length
function refresh(){
 pintarAltavoz()
 const seguir=partida.iniciada?'Seguir el verano':'Empezar el verano'
 $('start').querySelector('span').textContent=seguir
 $('luzTitulo').setAttribute('aria-pressed',String(!!dusk));$('sonidoTitulo').setAttribute('aria-pressed',String(!!prefs.sound))
 entrada?.poner('start',{texto:seguir})
 entrada?.poner('luzTitulo',{picto:dusk?'atardecer':'sol'})
 entrada?.poner('sonidoTitulo',{picto:prefs.sound?'sonido':'mudo'})
}
function toast(txt,n=3,soloVoz=false){$('toast').classList.toggle('dialogo',active?.type==='talk');$('toast').classList.toggle('soloVoz',soloVoz);$('toast').textContent=txt;$('toast').hidden=!txt;toastUntil=t+n}
function collect(id,junto=false){
 if(!id||prefs.stamps.includes(id))return
 prefs.stamps.push(id);save();refresh();if(guide===id)guide=0
 if(stampCount()===tasks.length){audio.fx('win');toast('¡Álbum completo! Pulsa G para volar con la sombrilla.',6)}
 else{audio.fx('stamp');if(!junto)toast('✦  '+task(id)[1]+'   ·   '+stampCount()+' de '+tasks.length+' recuerdos',3.3)}
}
let limpiarRadio
function abrirMusica(){
 if(panel==='radio')return close()
 limpiarRadio=abrirRadio({audio,temas,sheet,cerrar:volverAtras})
 audio.radio(true)
}
function anularZ(){clearTimeout(pulsoZ);pulsoZ=0}
let quitarProbador,quitarBici,menu,fondo,vieneDelMenu=false,conTeclas=false
function close(silencio=false){
 quitarProbador?.();quitarProbador=null;quitarBici?.();quitarBici=null;quitarRutas?.()
 mapUI?.destroy?.()
 anularZ();teclasCerca=null
 limpiarCinta?.();limpiarCinta=null
 salirMesa?.();salirMesa=null
 if(opMusical){opMusical.salir();opMusical=null}
 if(panel==='radio'){
  limpiarRadio?.();limpiarRadio=null;audio.radio(false)
  if(!started&&tour<0)audio.activar(false)
 }else if(silencio!==true&&started&&panel&&panel!=='final')audio.fx('close')
 if(silencio!==true)vieneDelMenu=false
 const nitido=panel==='menu';menu?.cerrar()
 ritmo?.reiniciar();panel='';delete document.body.dataset.panel;$('dialog').hidden=true;mapUI=null;if(nitido)resize();keys={};space=false;stick.x=stick.y=0;$('pad').firstElementChild.style.transform='';document.activeElement?.blur()
}
// Una foto borrosa del camping, sin el cartel ni Anahí del menú por medio.
function velar(previo){if(fondo&&!previo)fondo.capturar(scene,camera)}
const elMenu=()=>{
 const o=historia&&!partida.fin?objetivo():null,luz=dusk?'atardecer':'sol'
 const dibujo=Array.isArray(foco||pendiente())?{0:'bici',2:'campana',23:'columpio',31:'tobogan',32:'concha',22:'baile'}[(foco||pendiente())[0]]:'cinta'
 return {
  sitio:$('location').textContent,
  meta:o?{picto:dibujo||'bandera',texto:o.nombre,dato:'a '+Math.round(hypot(o.x-p.x,o.z-p.z))+' m'}:{picto:historia?'nota':'caminar',texto:historia?'La cinta de Mar':partida.iniciada?'Seguir el verano':'Empezar el verano',dato:''},
  cuaderno:{dato:(r=>r.hechos+'/'+r.de)(vivo.resumen())},cinta:{dato:partida.sonidos.length+'/5'},album:{dato:stampCount()+'/'+tasks.length},chapas:{dato:chapas()+'/28'},
  luz:{picto:luz,texto:dusk?'Tarde':'Día'},sonido:{picto:prefs.sound?'sonido':'mudo',texto:prefs.sound?'Sonido':'Silencio'}
 }
}
function abrirMenu(desde){
 if(!started||mode||carrera||tour>=0)return
 velar(panel);close(true);audio.pararBici();panel=document.body.dataset.panel='menu';vieneDelMenu=false
 resize();menu.abrir(elMenu(),dusk);audio.fx('chapa')
 // Con el teclado, el menú recuerda la placa por la que se salió
 if(desde&&conTeclas)menu.enfocar(desde)
 menu.fotograma(0,.001)
}
const destinos={
 volver:()=>close(),
 meta(){if(!historia)return comenzar();if(partida.fin)return album(0);close();if(!foco)foco=null;guide=0;now=0;recentrar=-10;const q=targetForGuide();if(q)yaw=atan2(q.x-p.x,q.z-p.z)},
 cuaderno:()=>album(5),plano:()=>atlasPanel(),cinta:()=>album(0),ropa:()=>album(1),chapas:()=>album(2),rutas:()=>album(3),album:()=>album(4),
 camara(){close();openCamera(1)},radio:()=>abrirMusica(),ayuda:()=>help(),ajustes:()=>opcionesBrisa.ajustar(),partida:()=>copias(),portada:()=>salirAPortada()
}
function elegirEnMenu(id){
 if(id==='sonido'){sound();return menu.poner(elMenu())}
 if(id==='luz'){
  light();menu.luz(dusk);menu.poner(elMenu())
  // La luz cambia también detrás del cartel
  day=dusk;updateWorld(t,0,day,p,prefs.eco);fondo.capturar(scene,camera);return
 }
 const ir=()=>{if(panel!=='menu')return;destinos[id]();if(panel&&panel!=='menu')vieneDelMenu=id}
 if(prefs.quieto||DEBUG&&location.search.includes('still'))ir()
 else setTimeout(ir,85)
}
function sheet(id,html,wide=false){
 const previo=panel,d=$('dialog')
 const altura=previo==='album'&&id==='album'?$('content').querySelector('.vitrina')?.scrollTop||0:0,misma=d.dataset.pagina===String(pagina)
 velar(previo);close(true);audio?.pararBici();panel=document.body.dataset.panel=id;fondo?.pintar()
 d.dataset.panel=id;d.dataset.pagina=id==='album'?pagina:'';$('sheet').classList.toggle('wide',wide);$('content').innerHTML=html;d.hidden=false;atras=null
 vestirPanel(id,{tab:pagina,previo,quieto:!!prefs.quieto||movimientoSistema.matches});cuaderno(id);$('content').scrollTop=0
 if(altura&&misma)$('content').querySelector('.vitrina').scrollTop=altura
 if(started&&id!=='radio'&&id!=='final')audio.fx(id==='album'?(previo==='album'?'broche':'cremallera'):id==='map'?'plegar':'open')
}
// La flecha del tablero vuelve al panel anterior, al menú o al juego
let atras=null
function volverAtras(){
 if(atras){const f=atras;atras=null;f()}
 else if(vieneDelMenu&&panel!=='menu')abrirMenu(vieneDelMenu)
 else close()
}
// Quién lleva el juego de cada acción con cámara y mandos propios.
const motorDe=a=>a.type==='vivo'?a.motor:a.type==='self'?servicio:a.type==='lineal'||a.type==='cobro'?mercado.mostrador:partidos
function resetActions(){
 if(active?.deporte)motorDe(active).cerrar()
 fotoPendiente=false;photoAt=-10;pulsacionBici=null
 if(active?.type==='self'){
  vel.set(0,0,0);keys={};space=false;stick.x=stick.y=0
 }
 if(active?.historia){
  charla.cerrar()
  if(active.vecino)active.vecino.focus=2
  retener()
 }
 if(active?.type==='bell')audio.prepararToma(false)
 if(active?.ride)ayudaParque(null,prefs,false)
 if(active?.estreno)finMusica=true
 if(active?.publico)document.body.classList.remove('enEscena')
 if(active?.type==='talk'){
  if(active.vecino)active.vecino.talk=0
  if(active.t<active.duration&&$('toast').textContent===active.msg)toast('')
  audio.fx('finConversacion')
 }
 if(active?.type==='dance'||active?.type==='disco')audio.cortarBaile()
 if(active?.type==='seat'&&(active.salida==null||active.salida>0)&&active.back&&active.t>0){
  // La simulación sale ya por el punto transitable de entrada. El esqueleto
  // termina de levantarse allí sin bloquear el primer movimiento del mando.
  desdeAsiento={x:p.x,y:p.y,z:p.z,hamaca:!!active.hamaca}
  active.back.yaw=bearing
 }
 if(active?.back){p.copy(active.back);bearing=active.back.yaw??bearing;swim=enAgua(p);cameraFloor.copy(p)}
 if(active?.ride){
  const salida=active.ride.agua?null:extras.parks.haciaCamino(p,resolve)
  p.y=floorAt(p.x,p.z);ground=true;vel.set(0,0,0);swim=enAgua(p);aguaPiscina.spa=0
  if(salida!=null)salidaParque={inicio:t,desde:bearing,hasta:salida}
  if(salida==null)yaw=bearing
  else if(!active.libre&&!drag){rumboCentro=salida;recentrar=t}
 }
 if(active?.ducha){extras.agua.llave(null);arcoActivo=null}
 else if(active?.type==='shower')extras.wc.mojar(0)
 elegida=null;now=0
 active=null;free=false
}
function start(id){
 pulsoCorporal.reiniciar()
 amigas.cortar();juntoAMar.fin()
 visita=null
 montar(false);foco=null;hastaPista=-1;vivo.recoloca()
 close();posibles=[];$('premio').hidden=true;document.body.classList.add('playing');$('title').hidden=true;entrada.mostrar(false)
 if(!started){audio.activar(prefs.sound);started=true;resize();early=t;audio.fx('bell')}
 mode=0;exitCamera();resetActions();interlocutor=null;encuentro=0
 salidaParque=null;seguimiento.reiniciar();bajada=subida=recentrar=ultimoArrastre=-10;player.reset();desdeAsiento=null;salute=photoAt=-10;tracks.ocultar();leadX=leadZ=extraFov=jumpWindow=orbitVel=gap=0;eyeLine=.93;friend=null;miradaVecino=null;desdeMirada=0
 let o=here(id)||here(19);selected=o.id;guide=0
 let [x,z]=o.eye
 if(id===1&&camera.aspect<.82)z-=Math.min(11.9,Math.max(0,9.21/camera.aspect-10.25))
 p.set(x,floorAt(x,z),z);for(let i=0;i<5;i++)resolve(p)
 p.y=floorAt(p.x,p.z);swim=enAgua(p);ground=true;air=0;glide=false;near=null;now=0;vel.set(0,0,0)
 yaw=atan2(o.target[0]-p.x,o.target[1]-p.z);bearing=yaw;pitch=id===19?-.303:.192
 if(id===20){
  pitch=.221
  if(camera.aspect<.82)yaw=bearing=yaw+clamp(.441-.58*camera.aspect,0,.254)
 }
 zoom=id===20?3.47+clamp((.88-camera.aspect)*2.57,0,1.61):id===19?5.33:4.65;viewLen=zoom;closest=o
 if([9,35,44,45,28].includes(id)){pitch=.033;zoom=viewLen=camera.aspect<.82?5.39:3.64}
 if(id===42||id===43){
  pitch=id===42?.014:-.074
  zoom=viewLen=camera.aspect<.82?6.08:4.118
 }
 if(id===46||id===18){pitch=.24;zoom=viewLen=camera.aspect<.82?4.65:3.85}
 if(id===41){pitch=.19;zoom=viewLen=camera.aspect<.82?4.65:3.58}
 if(id===40){pitch=.123;zoom=viewLen=camera.aspect<.82?5.11:4.33}
 if(id===27){pitch=-.034;zoom=viewLen=camera.aspect<.82?6.72:5.27}
 if(id===37||id===38||id===39){pitch=.083;zoom=viewLen=id===38?3.29:3.74}
 if(id===38&&camera.aspect<.82){
  yaw=bearing=-2.579;pitch=.023;zoom=viewLen=5.484
 }
 if(id===47){
  pitch=.085;zoom=viewLen=3.5
  if(camera.aspect<.82){yaw=bearing=yaw+.075;pitch=.11;zoom=viewLen=5.1}
 }
 if(id===33||id===36){pitch=.099;zoom=viewLen=3.35}
 if(id===33&&camera.aspect<.86){
  p.z=374.32;p.y=floorAt(p.x,p.z)
  yaw=bearing=-1.783;pitch=.03;zoom=viewLen=Math.min(8.95,3.77/camera.aspect)
 }
 if(id===8){
  pitch=.13;zoom=viewLen=3.81
  if(camera.aspect<.86){
   p.set(247.52,floorAt(247.52,405.14),405.14)
   yaw=bearing=.029;pitch=.11;zoom=viewLen=5.43
  }
 }
 prefs.been=true;prefs.last=o.id;save()
 actualizarHUD();cameraFloor.copy(p);updateLocation();audio.ir(p.x,p.z,dusk);toast('')
 if(historia)return
 if(id!==19&&task(id)&&!prefs.stamps.includes(id)){guide=id;toast(task(id)[3],4)}
}
const lotesN=lots.filter(l=>l.calleN)
let zonaN,sectorPiscina
function updateLocation(calle,sector){
 zonaN=calle;sectorPiscina=sector
 rotularSitio(calle&&(calle!=='N5'||closest.id!==20)?'Calle '+calle:sector||closest.title,prefs)
 $('location').title='Historia y fotografías de '+closest.title+' · I'
}
function atlasPanel(id=closest.id){
 selected=id
 sheet('map',`<h2>Plano del camping</h2><div class="atlas"><div class="vitrina map"><canvas id="chart" aria-label="Plano interactivo. Elige un lugar en la lista o pulsa en el plano."></canvas>
 <div class="capas"><button id="toggle" aria-pressed="false"><i>${picto('avioneta')}</i><span>Vuelo 2005</span></button><button id="parcelas" aria-pressed="false"><i>${picto('caravana')}</i><span>Parcelas</span></button></div>
 <div class="stack"><button id="centrarme" title="Centrar en Anahí" aria-label="Centrar en Anahí">${picto('centrar')}</button><button id="zin" aria-label="Acercar">${picto('mas')}</button><button id="zout" aria-label="Alejar">${picto('menos')}</button><button id="verPlano" title="Ver todo" aria-label="Ver todo">${picto('plano')}</button></div><aside id="credit" hidden></aside></div>
 <div class="ficha diarioMapa"><div id="mapName" aria-live="polite"></div><div class="row mapactions">${mando('go','avioneta','Ir aquí')}${mando('guide','flecha','Guiarme','cream')}${mando('moreInfo','info','Historia','cream')}</div>
 <div id="callesN" role="group" aria-label="Calles de la fuente al parque" hidden></div>${buscadorPlano}
 <div class="listing">${list.map(p=>`<button data-spot="${p.id}"><i>${picto(pictoSitio[p.id])}</i><span>${p.id===41?'Pizzería y Animación':p.title}</span>${task(p.id)?`<em class="${prefs.stamps.includes(p.id)?'ya':''}">${picto(prefs.stamps.includes(p.id)?'ok':'estrella')}</em>`:''}</button>`).join('')}</div>
 <p hidden id="legend"><span style="--c:#1d4167">Asfalto</span><span style="--c:#fcbe52">Tierra</span><span style="--c:#ad4540">Mixto</span><span class="duda" style="--c:#866957">Dudoso</span></p></div></div>`)
 const rotulos=$('callesN')
 for(const calle of callesN){
  const b=document.createElement('button')
  b.textContent=b.dataset.calle=calle.codigo;b.title=calle.lugar
  b.setAttribute('aria-label',calle.codigo+' · '+calle.lugar)
  b.onclick=()=>mapUI.enfocar(calle)
  rotulos.appendChild(b)
 }
 const resaltar=calle=>{for(const b of rotulos.children)b.setAttribute('aria-pressed',String(calle?.codigo===b.dataset.calle))}
 const lista=$('content').querySelector('.listing')
 if(!Array.isArray(prefs.sitios))prefs.sitios=[]
 const sitios=prefs.sitios
 let pin=null
 const distancia=(x,z)=>started?Math.round(hypot(x-p.x,z-p.z))+' m':''
 const rotular=(arte,nombre,dato,extra='')=>{$('mapName').innerHTML=`<div class="arte">${arte}</div><div class="letrero"><h3><strong>${nombre}</strong></h3>${dato?'<span>'+dato+'</span>':''}</div>${extra}`;enfocarFicha()}
 const irA=(dibujo,texto)=>{$('go').innerHTML=`<i>${picto(dibujo)}</i><span>${texto}</span>`}
 function choose(n){
  resaltar(null)
  pin=null;irA('avioneta','Ir aquí');$('guide').hidden=$('moreInfo').hidden=false
  selected=n;mapUI.set(n)
  for(let b of document.querySelectorAll('[data-spot]')){
   let on=+b.dataset.spot===n;b.classList.toggle('sel',on);b.onclick=()=>choose(+b.dataset.spot)
   b.setAttribute('aria-pressed',String(on))
   if(on&&!b.hidden){let q=b.parentElement;if(b.offsetTop-q.offsetTop<q.scrollTop||b.offsetTop-q.offsetTop+b.offsetHeight>q.scrollTop+q.clientHeight)q.scrollTop=b.offsetTop-q.offsetTop-q.clientHeight*.35}
  }
  rotular(vistaLugar(n),here(n).title,distancia(here(n).x,here(n).z),'<button id="guardarSitio">'+picto('corazon')+'</button>')
  const boton=$('guardarSitio')
  function marcar(){
   const guardado=sitios.includes(n)
   boton.setAttribute('aria-pressed',String(guardado))
   boton.title=(guardado?'Quitar de mis sitios':'Guardar en mis sitios')+' · '+here(n).title
   boton.setAttribute('aria-label',boton.title)
   marcarPuesto(boton,prefs)
  }
  marcar()
  boton.onclick=()=>{
   const pos=sitios.indexOf(n)
   if(pos<0)sitios.push(n)
   else sitios.splice(pos,1)
   save();marcar();actualizarSitios()
   if(started)audio.fx(pos<0?'ding':'tap')
  }
 }
 function pinDrop(x,z,calle){
  resaltar(calle);pin=[x,z,calle];let r,d=1e5
  for(let b of roads)for(let i=1;i<b.p.length;i++){
    let v=dist(x,z,b.p[i-1],b.p[i]);if(v<d){r=b;d=v}
  }
  const lot=lots.find(l=>contiene(l,x,z)),via=d<r.w/2+.6
  const kind={asfalto:'Asfalto',tierra:'Tierra',mixto:'Firme mixto',dudoso:'Firme dudoso'}[r.surface]
  const codigo=tramoConNombre(r.id,x,z)
  const [nombre,dato]=calle?[calle.codigo,calle.lugar]:lot?.dentro?['Claro entre setos',lot.calleN?'Calle de '+lot.calleN:'Junto a la avenida']:lot?['Parcela',Math.round(lot.bounds[2]-lot.bounds[0])+' × '+Math.round(lot.bounds[3]-lot.bounds[1])+' m']:via?[codigo?'Calle '+codigo:r.name,kind]:['Punto libre','']
  const lejos=distancia(x,z)
  rotular('<i class="grande">'+picto(calle||codigo&&via?'calle':lot?'caravana':via?'caminar':'plano',calle?.codigo||codigo||'')+'</i>',nombre,[dato,lejos].filter(Boolean).join(' · '))
  for(let el of lista.children){el.classList.remove('sel');el.setAttribute('aria-pressed','false')}
  irA('caminar',calle?'Entrar en '+calle.codigo:'Caminar aquí');$('guide').hidden=$('moreInfo').hidden=true
 }
 mapUI=cart.map($('chart'),p,yaw,selected,choose,pinDrop,partida.bici&&suelta.fuera?suelta.S:null)
 const actualizarSitios=filtrosPlano(lista,sitios,ids=>{
  mapUI.filtrar(ids)
  if(ids?.size&&(pin||!ids.has(selected)))choose(ids.values().next().value)
 })
 choose(selected)
 $('centrarme').onclick=()=>mapUI.centrar()
 $('centrarme').hidden=!started
 $('verPlano').onclick=()=>mapUI.entero()
 $('parcelas').onclick=()=>{
  if(rotulos.hidden&&($('content').querySelector('[data-spot][hidden]')||$('misSitios').getAttribute('aria-pressed')==='true'))$('content').querySelector('[data-grupo="Todos"]').click()
  const on=mapUI.plots()
  $('parcelas').setAttribute('aria-pressed',String(on))
  $('content').querySelector('.diarioMapa').classList.toggle('conParcelas',on);$('legend').hidden=rotulos.hidden=!on
 }
 $('toggle').onclick=()=>{
  const boton=$('toggle'),pie=$('credit')
  const indicar=estado=>{
   const plano=estado==='fallo'||estado==='plano'
   boton.setAttribute('aria-pressed',String(!plano))
   pie.textContent={lista:'ICGC · 03/07/2005 · Mosaico adaptado',plano:'',cargando:'Cargando el vuelo…',fallo:'No se pudo cargar. Prueba otra vez.'}[estado];pie.hidden=!pie.textContent
  }
  let estado
  const on=mapUI.switch(s=>{estado=s;indicar(s)})
  if(!estado)indicar(on?'lista':'plano')
 }
 $('zin').onclick=()=>mapUI.zoom(1.48);$('zout').onclick=()=>mapUI.zoom(.68)
 $('go').onclick=()=>{
  if(!pin)return start(selected)
  if(pin[2])return visitarCalle(pin[2])
  const [x,z]=pin
  let best=places.reduce((a,b)=>hypot(a.x-x,a.z-z)<hypot(b.x-x,b.z-z)?a:b)
  start(best.id);guide=0;toast('');p.set(x,floorAt(x,z),z)
  for(let j=0;j<8;j++)resolve(p)
  p.y=floorAt(p.x,p.z);swim=enAgua(p);pitch=.21;cameraFloor.copy(p)
  const parcela=lots.find(l=>l.dentro&&contiene(l,x,z))
  let vx=best.x-p.x,vz=best.z-p.z
  yaw=bearing=parcela?(parcela.side==='S'?0:PI):hypot(vx,vz)>2?atan2(vx,vz):0
 }
 $('guide').onclick=()=>guiarA(selected)
 $('moreInfo').onclick=()=>info(selected,()=>atlasPanel(selected))
}
// La ficha cuenta el sitio. De dónde sale cada dato y qué es aproximado se lee en su desplegable.
function info(id,desde){
 let o=here(id),r=catalog.filter(i=>o.pics.includes(i.n))
 let msg=task(id)?.[3]||''
 let detail=[5,15,16,17,25,30].includes(id)?'Las fotos 72, 75–77 y 120–122 sirven de referencia para los interiores. La asignación de las cabinas a cada edificio es aproximada.':id===35?'Se usa como referencia la planta del Chalet Finlandés de la web histórica.':''
 const huellas={
  47:'El pilar de ladrillo, el alero de tejas y el frente abierto salen de la foto 96; la barra en L, de la web de 2006; los taburetes y el porche, de las fotos 115 y 116. El reparto de dentro, la carta y la clientela son del juego.',
  44:'El plano del chalé finlandés muestra dos dormitorios al fondo y la entrada acristalada hacia la calle. La foto 106 sitúa la tablilla D en el cruce. Las medidas y el ajuar son aproximados.',
  45:'La foto y el plano del Campitel muestran una habitación adelantada junto a la terraza. Los huecos bajo las copas, los colores y el mobiliario se han interpretado para el juego.',
  28:'La web del camping muestra una casita amarilla sobre apoyos con un peldaño frente a la puerta. La vegetación oculta varias cubiertas en el vuelo de julio.',
  9:'Las franjas claras de los porches quedan en los bordes exteriores de las dos hileras. Se han usado las fotos del finlandés y del Campitel como guía para las fachadas.',

  42:'La planta de Francesc Mitjans sitúa los almacenes al oeste del supermercado. La figura 86 del estudio de Ariana Luna Martich muestra cinco bóvedas y dos puertas en los extremos. La cubierta original está documentada, aunque pudo cambiar antes de 2005.',
  43:'La foto 152 sí muestra este edificio, que en el camping se conocía como la casa del loco. Un campista recuerda que por detrás era distinto: hueco, con una verja metálica, su candado y la misma losa fina y gris haciendo de techo. El interior y sus trastos son inventados. Es distinto del que se ve junto a las plazas en la foto 70. Hemos estimado su posición al oeste de los almacenes por la malla, el pinar y las caravanas de las fotos 151 a 153. No conocemos su función ni la parcela exacta.',
  46:'Un campista recuerda varias pistas de petanca juntas a la derecha del tenis. El claro aparece en el vuelo de 2005. El número, la longitud y el equipamiento son aproximaciones para el juego.',
  41:'Un campista recuerda el orden de los locales desde la fuente. Primero la pizzería, luego Animación y por último Recepción. El rótulo y la ventanilla se inspiran en la foto del camping. Las medidas del porche, la cocina y las recetas son aproximaciones.',
  40:'La solera y las franjas transversales del vuelo de julio encajan con los paños de la foto 70. La web del camping muestra dos coches rojos y el muro en cuatro idiomas. Combinar el rótulo y las lonas en una misma fecha es una interpretación.',
  27:'El plano del camping sitúa la discoteca (7) más allá de los billares (5) y los juegos (6). El techo en diagonal se reconoce en los vuelos. La puerta y el mural son aproximados. La pista y los bancos siguen una postal anterior al cierre.',
  1:'Las fotos 68 y 137 muestran la garita y los controles. La malla sobre el zócalo aparece en la foto 1952, posterior al cierre. El trazado de la valla es aproximado.',
  19:'Las fotos de 2005 permiten reconocer la torre. Las vistas posteriores al cierre ayudan a reconstruir su estructura.',
  20:'En la foto 106 se distingue una tablilla con la D. La flecha azul de N5, las letras blancas y la entrada desde la fuente proceden del recuerdo de un campista. Recuerda la sucesión N5, N4, N3, N2 y N1 hasta el parque. Los tres accesos intermedios y los límites de las parcelas son aproximados.',
  23:'Un campista recuerda el tocón partido en las baldosas junto al seto y la subida al alejarse del tobogán azul. La forma del tronco y la pendiente son aproximadas.',
  29:'Un antiguo campista sitúa este parque junto al bar de Levante. La posición de cada juego es aproximada.',
  33:'La fachada se ha reconstruido con la foto 105. La ubicación de la puerta y las guías metálicas proceden del recuerdo de un campista.',
  36:'Pide en la barra o siéntate en la terraza. La carta, la camarera y las conversaciones son recreaciones. La puerta y las distancias son aproximadas.',
  30:'El recuerdo de unos baños tras el bar se ha contrastado con el vuelo aéreo. Las fotos 119 a 122 sirven de referencia para interpretar el interior.'
 }
 const [relato,procedencia]=contarSitio(o.info),nota=[procedencia,huellas[id]||detail].filter(Boolean).join(' ')

 const quedan=started?Math.round(hypot(o.x-p.x,o.z-p.z)):0
 // Los vecinos de cada sitio, para seguir el paseo sin salir de la ficha
 const vecinos=([3,27,37,38,39].includes(id)?[39,37,38,27,3]:[35,44,45,28,9].includes(id)?[35,44,45,28]:[40,42,43].includes(id)?[40,42,43]:[]).filter(n=>n!==id)
 const web='https://web.archive.org/web/',casa=(t,f)=>web+'20060621'+t+'id_/http://www.masterasp.com:80/res_estab/ballena_alegre1/img/contenidos/4-05_'+f
 const [modelo,imagen,fecha,planta]=id===28?['sport','sport2','155249','155139']:id===45?['campitel','campitel2','155315','155035']:['finlandes','finlandes2a','155327','155223']
 const fuentes=[
  ...[35,44,45,28,9].includes(id)?[[casa(fecha,imagen+'.jpg'),'Foto del camping'],[casa(planta,modelo+'_plano.gif'),'Plano de la casita']]:[],
  ...id===42?[['https://dau.url.edu/bitstream/handle/20.500.14342/2714/Luna-Martich-MPIA.pdf?isAllowed=y&amp;sequence=5#page=63','Figura 86 · Almacenes']]:[],
  ...id===41?[[web+'20040218134813id_/http://www.masterasp.com:80/res_estab/ballena_alegre1/img/contenidos/2-03_pizza2.jpg','La pizzería abierta'],['https://www.facebook.com/photo/?fbid=10224276239906862&amp;set=pcb.10160940472314882','Esquina de recepción'],['https://www.facebook.com/photo/?fbid=10224276241626905&amp;set=pcb.10160940472314882','Animación y PIZZAS'],[web+'20011217032407/http://www.ballena-alegre.com/ballena1/cast/map.htm','Guía de 2001']]:[],
  ...id===40?[[web+'20040218130117id_/http://www.masterasp.com:80/res_estab/ballena_alegre1/img/contenidos/1-02_lavacoche1.jpg','Foto del lavacoches'],['https://www.facebook.com/media/set/?set=oa.10153407420214882&amp;type=3','Guía antigua del camping']]:[],
  ...id===27?[[web+'20011217032407/http://www.ballena-alegre.com/ballena1/cast/map.htm','Plano y leyenda de 2001'],['https://www.facebook.com/photo/?fbid=1104320435835261&amp;set=gm.10165462710059882','Postal de la pista'],['https://www.facebook.com/photo/?fbid=575094162091227&amp;set=pcb.10162428863624882','La barra y la celosía'],['https://www.facebook.com/photo/?fbid=457628157674858&amp;set=gm.10152094177909882','El mural del DJ']]:[],
  ...r.map(i=>[i.p,i.description,i.n])
 ]
 sheet('info',`<h2 data-picto="${pictoSitio[id]||'info'}">${o.title}</h2>${quedan>12?'<b data-cab>'+quedan+' m</b>':''}
 <div class="historia"><div class="retrato"><div class="arte">${vistaLugar(id)}</div>${vecinos.length?`<nav class="rutasPatio">${vecinos.map(n=>`<button data-patio="${n}"><i>${picto(pictoSitio[n]||'pin')}</i>${n===39?'Patio':here(n).title}</button>`).join('')}</nav>`:''}</div>
 <div class="cuento"><p>${relato}</p>${[3,27,37,38,39].includes(id)?'<div class="croquisPatio">'+planoPatio(id)+'</div>':''}
 ${nota?`<details class="apunte"><summary><i>${picto('libreta')}</i>Cómo se ha reconstruido</summary><p>${nota}</p></details>`:''}
 <details class="fuentesSitio"><summary><i>${picto('fotos')}</i>Fotos y documentos<b>${fuentes.length}</b></summary><div class="refs">${fuentes.map(([url,n,f])=>link(url,(f?'<b>'+f+'</b> ':'')+n)).join('')}</div>${id===27?'<p class="caption">Las del grupo piden iniciar sesión.</p>':''}</details></div></div>
 <div class="row">${mando('toVisit','avioneta','Ir aquí')}${id===23?mando('alTocon','pino','Ir al tocón','cream'):''}${mando('toMap','plano','Plano','cream')}${r.length||[40,42,43].includes(id)?mando('cotejar','fotos','Comparar fotos','cream'):''}</div>`,true)
 atras=desde||null
 enfocarFicha()
 if(id===27)archivoJonas($('content'),cart.vuelo)
 if($('alTocon'))$('alTocon').onclick=visitarTocon
 $('content').querySelectorAll('[data-patio]').forEach(b=>b.onclick=()=>start(Number(b.dataset.patio)))
 if($('cotejar'))$('cotejar').onclick=()=>{comparar([40,42,43].includes(id)?o.pics[0]:r[0]?.n,o.pics);atras=()=>info(id,desde)}
 $('toVisit').onclick=()=>start(id);$('toMap').onclick=()=>atlasPanel(id)
}
// El progreso de la aventura es independiente de las doce estampas históricas.
import {crearConduccion} from './conducir.js'
import {crearSuelta} from './bici-suelta.js'
import {crearApoyoBici} from './apoyo-bici.js'
import {taller} from './taller-bici.js'
import {cielo as cieloBici} from './bici-tela.js'
import {ADORNOS} from './bici-adornos.js'
import {cartaCromo,CROMOS} from './vivo/cromos.js'
import {crearEfectosBici} from './bici-efectos.js'
import {alzaRampa,rampas} from './rampas.js'
import {grabadora,nombreToma,respuesta} from './grabadora.js'
import {rumboN5,cita,enRecepcion,cercaN5,juntos,primeraVuelta,planN5,indicios,aRecepcion,aMar} from './vuelta.js'
import {hallazgos,iconoHallazgo} from './coleccion.js'
import {crearRally,rutas} from './rally.js'
import {crearJuguetes} from './juguetes.js'
import {concierto} from './verano.js'
const partida=prefs.aventura={amistad:[],estrellas:false,iniciada:false,bici:false,fin:false,sonidos:[],items:[],marcas:{},color:0,cometa:true,pato:true,iman:true,...prefs.aventura}
const bolsa=new Set(partida.items),chapas=()=>bolsa.size-tesoros.filter(h=>bolsa.has(h.id)).length
const tesoros=hallazgos.filter(h=>h.tipo==='tesoro'),piezas=hallazgos.filter(h=>h.tipo==='chapa')
const pinturas=[['Menta','#16ad9d',0],['Sandía','#ee554d',2],['Añil','#6971db',6],['Mandarina','#ff8a28',10],['Mora','#ac50a2',17],['Noche','#263857',28],['Oro','#ffc026',-1],['Nácar','#eceabd',-2],['Chicle','#fc77b3',-3]]
const pinta=i=>i===8?partida.estrellas:i===6?partida.fin:i===7?rutas.every(r=>partida.marcas[r.id]):chapas()>=pinturas[i][2]
const colorBici=()=>pinturas[partida.color]?.[1]||'#16ad9d'
const biciN5={x:241.87,z:253.18}
const temasCinta=[
 [0,'El timbre de mi bici','Busca la bici de N5 y toca su timbre.','Recoge la bici',20,'bici','La cesta tiene un agujero. ¡Pero el timbre suena como el primer día!'],
 [2,'La llegada','Toca la campanilla del mostrador de recepción.','Toca la campanilla',2,'llama','Aquel sonido era el principio de todas las vacaciones.'],
 [23,'Los pies en el aire','Monta en un juego de cualquiera de los dos parques.','Juega en el parque',23,'parque','Si cierras los ojos, casi parece que estás volando.'],
 [31,'Una ola en la piscina','Sube al tobogán de la piscina y lánzate al agua.','Tírate al agua',31,'agua','Ha salpicado hasta la toalla de la abuela.'],
 [32,'El rumor del mar','Recoge la concha que hay junto a la orilla.','Busca la concha',32,'concha','Ahora podremos escuchar las olas en pleno diciembre.'],
 [22,'La última verbena','Sube al escenario por los escalones laterales y toca la cinta.','Sube al escenario',22,'musica','La plaza entera se sabe la canción.']
]
let capaJuego,historia=false,foco=null,pagina=0,rally,juguetes,suelta,conduce,fxBici,pasoLado=null,rectoDesde=0,sueltoDesde=0,avisoVetado=-9,montada=false,rodar=0,giro=0,energia=1,agotada=false,carrera=null,opMusical,finMusica=false,noticia=0,autosave=0,proximaPista=null,hastaPista=-1
const grabado=id=>id===22?partida.fin:partida.sonidos.includes(id)
const listaCompleta=()=>partida.sonidos.length>=5
const pendiente=()=>{const id=rutaDe(partida).orden.find(i=>!grabado(i));return temasCinta.find(r=>r[0]===id)}
let equipoN5,marAqui=false,contactoMar,carrilN5=false,escuchaRemota=false,mostrarGiro=false
const volverN5=()=>!carrera&&!guide&&(foco===cita||(!foco&&historia&&primeraVuelta(partida)))
const ensayando=()=>equipoN5?.duo&&!escuchaRemota
function tiempoDuo(){
 if(!ensayando()||prefs.quieto)return -1
 const compas=equipoN5.ritmo
 if(compas<6.56)return -1
 return Math.min(6.88,Math.min(compas-6.56,6.32)*.307/.45+Math.max(0,compas-12.88)*.307/.34)
}
const avisarBici=()=>partida.bici&&!grabado(0)&&!carrera
function retener(){
 keys={};drag=null;stick.x=stick.y=0;space=false;giro=rodar=0;jumpWindow=0;vel.set(0,0,0)
 document.body.classList.remove('enMarcha');$('velocidad').textContent='0';$('pad').firstElementChild.style.transform=''
}
function montarGrabadora(){
 equipoN5=grabadora({audio,prefs,partida,ordenador:!mobile(),
  cerrar(){
   escuchaRemota=false
   if(active?.type==='bell'){collect(2,true);resetActions()}
   retener();now=0;actualizarHUD()
  },
  aceptar(id,n){
   partida.tomas??={};partida.tomas[id]=n
   if(partida.montaje?.extras)delete partida.montaje.extras[id]
   if(id===2)collect(2,true)
   if(!grabado(id))grabar(id)
   else {save();premio('Grabación actualizada',nombreToma(partida,id),casete({pegatinas:pegatinasCinta(),hechas:partida.sonidos.length}))}
   if(primeraVuelta(partida))toast('Mar te espera en N5. Escucha la fuente de camino.',5.4)
   if(id===0&&!grabado(2)&&!foco&&historia&&cercaN5(p))toast('Sigue el asfalto con la fuente a tu derecha.',3.1)
   guardarPos();actualizarHUD();now=0
  },
  finalizar(primero){
   partida.ensayoN5=primero;partida.aplazarN5=false
   if(foco===cita)foco=null
   save()
  }
 })
}
function reunion(){
 if(!planN5(partida))return
 montar(false);retener();toast('');$('premio').hidden=true
 bearing=atan2(cita.x-p.x,cita.z-p.z)
 equipoN5.ensayo()
}
function ubicacionMar(){
 sheet('pieza',papelito({id:'miRecuerdo',titulo:'¿Recuerdas la vuelta?',firma:'Mar',texto:'Con el mar por delante, deja recepción a la izquierda. Sigue el asfalto hasta la fuente. Párate un momento a escuchar el agua. Te espero donde empieza la tierra, junto a nuestra flecha azul.',
  botones:mando('deMemoria','estrella','De memoria')+mando('conAyuda','flecha','Con la flecha','cream')+mando('llegarN5','avioneta','Viajar cerca','cream')+mando('dejarN5','cinta','Seguir grabando','cream')}))
 const volver=(ayuda,ir)=>{
  if(ir)start(20);else close()
  if(ir)encuadrarN5()
  historia=true;partida.aplazarN5=false;partida.guiaN5=ayuda;actualizarHUD()
  guide=0;foco=cita;now=0;save()
 }
 $('deMemoria').onclick=()=>volver(false,false)
 $('conAyuda').onclick=()=>volver(true,false)
 $('llegarN5').onclick=()=>volver(false,true)
 $('dejarN5').onclick=()=>{partida.aplazarN5=true;guide=0;foco=null;save();close();now=0}
}
function lanzarEnsayo(){
 // Después de la fiesta Mar sigue en el escenario. El dúo se conserva en la mochila.
 if(active){close();toast('Termina primero lo que estás haciendo.',2);return}
 close();retener();toast('');$('premio').hidden=true
 escuchaRemota=true;equipoN5.ensayo(true)
}
function oirToma(id){
 if(limpiarCinta){limpiarCinta();return}
 if(!prefs.sound)sound()
 // En la ficha se conserva la toma original, también después de montar la cinta.
 const b=$('escuchaPista'),plan=partitura({...partida,montaje:null},'solo',id)
 b.textContent='■ Parar'
 const parar=audio.interpretar(plan,null,()=>limpiarCinta?.())
 limpiarCinta=()=>{parar();limpiarCinta=null;b.textContent='Oír la grabación'}
}

function guardarPos(){
 if(!started||!historia||active||!ground||free||mode||carrera||swim)return
 const prev=partida.pos
 if(prev&&prev[0]===p.x&&prev[1]===p.z&&prev[2]===yaw&&prev[3]===montada&&prev[4]===dusk&&prev[5]===banador&&prev[6]===closest.id)return
 partida.pos=[p.x,p.z,yaw,montada,dusk,banador,closest.id]
 save()
}
function encuadrarN5(){
 const estrecho=clamp((.84-camera.aspect)/.4,0,1)
 yaw=bearing=-1.52+estrecho*.217;pitch=.237+.101*estrecho;zoom=viewLen=3.82+estrecho*2.35
}
// La puerta del camping: la primera vez se llega en coche; después, desde el armario.
function hacerse(luego,llegada=true){
 close(true);resetActions();toast('');$('title').hidden=true;entrada.mostrar(false);document.body.classList.remove('playing');started=false
 dusk=llegada?0:dusk;vestir(false);montar(false);creador.abrir(player,{llegada});alCrear=luego;resize();tick(.001)
}
function cambiarAspecto(){
 const q=[p.x,p.y,p.z,yaw,bearing,montada,banador,pitch,zoom]
 cambiarEscena(()=>hacerse(()=>{
  started=true;document.body.classList.add('playing');p.set(q[0],q[1],q[2]);cameraFloor.copy(p);yaw=q[3];bearing=q[4];pitch=q[7];zoom=viewLen=q[8];player.reset();player.root.visible=true;vel.set(0,0,0);ground=true
  if(q[5])montar(true);vestir(q[6]);resize();now=0;proximity();actualizarHUD();audio.ir(p.x,p.z,dusk)
 },false),!!prefs.quieto||DEBUG&&location.search.includes('still'))
}
function comenzar(aPie=false){
 let nuevo=!partida.iniciada,q=partida.pos
 // Si se guardó junto al seto antes de añadir el tocón, conservar el lugar.
 if(q&&hypot(q[0]-tocon.x,q[1]-tocon.z)<tocon.r+.45){
  q[0]=tocon.x+.84;q[1]=tocon.z+.66
 }
 historia=partida.iniciada=true
 start(q?.[6]||rutaDe(partida).inicio);guide=0;toast('')
 if(!nuevo&&q){
  p.set(q[0],floorAt(q[0],q[1]),q[1]);cameraFloor.copy(p)
  yaw=bearing=q[2];dusk=day=q[4];vestir(q[5]);pitch=.21;zoom=viewLen=4.6
  if(q[3]&&partida.bici)montar(true)
  audio.ir(p.x,p.z,dusk);refresh()
 }else if(!partida.julio){
  encuadrarN5()
  // Quien acaba de bajar del coche entra andando: la bici espera al fondo, en N5.
  if(nuevo&&aPie===true){p.set(233.5,floorAt(233.5,199),199);cameraFloor.copy(p);yaw=bearing=.10;pitch=.15;zoom=viewLen=4.2;audio.ir(p.x,p.z,dusk)}
 }
 guardarPos();save();actualizarHUD();proximity()
 // La carta se lee ya delante de la parcela, no sobre la portada.
 if(nuevo&&!partida.bici){tick(.001);carta()}
}
function carta(){
 sheet('carta',sobreCarta({vista:vistaLugar(19),texto:rutaDe(partida).carta,lugar:partida.julio?rutaDe(partida).lugar:'Calle N5'})+'<div class="row">'+mando('vamos',['bici','parque','concha'][partida.julio||0],['Ir a por la bici','Ir al parque','Buscar la concha'][partida.julio||0])+'</div>')
 enfocarFicha();voltear($('content'),prefs.quieto||movimientoSistema.matches||DEBUG&&location.search.includes('still'),()=>audio.fx('plegar'))
 $('vamos').onclick=close
}
// `callada`: el sonido lo pone quien la coge. `desde`: de qué punto de la pantalla sale su dibujo.
function recoger(h,{callada,desde}={}){
 if(bolsa.has(h.id))return
 bolsa.add(h.id);partida.items.push(h.id)
 if(foco===h)foco=null
 if(h===proximaPista)hastaPista=-1
 const n=chapas(),extra=({2:'Pintura sandía',4:'Imán para chapas',6:'Pintura añil',8:'Más impulso',10:'Pintura mandarina',17:'Pintura mora',28:'¡Colección completa!'})[n]
 premio(h.nombre,h.tipo==='tesoro'?'Tesoro · '+usos[h.simbolo]:n+' / 28 chapas'+(extra?'  ·  '+extra:''),h.tipo==='tesoro'?figura(h.simbolo):'<img src="'+iconoHallazgo(h)+'">')
 const breve=h.tipo==='chapa'&&!extra
 if(breve)noticia=t+1.7
 if(!callada)audio.fx(breve?'ding':'win')
 actualizarHUD();save();if(desde)salirDe(desde)
}
// El dibujo del premio viene volando desde donde estaba la cosa.
function salirDe([x,y]){
 const el=$('premio'),q=el.firstElementChild;if(!q||prefs.quieto||movimientoSistema.matches)return
 situarPremio();el.getAnimations().forEach(a=>a.cancel());const r=q.getBoundingClientRect(),dx=x-r.x-r.width/2,dy=y-r.y-r.height/2
 el.animate([{backgroundColor:'transparent',boxShadow:'none',borderColor:'transparent',offset:0},{backgroundColor:'transparent',boxShadow:'none',borderColor:'transparent',offset:.55},{offset:1}],{duration:520})
 q.animate([{transform:`translate(${dx}px,${dy}px) scale(.42) rotate(-200deg)`,easing:'cubic-bezier(.3,.1,.5,1)'},{transform:`translate(${dx*.42}px,${dy*.42-46}px) scale(1.25) rotate(-60deg)`,offset:.55,easing:'cubic-bezier(.4,0,.6,1)'},{transform:'scale(1.12,.9)',offset:.80},{transform:'none'}],{duration:560})
 el.lastElementChild?.animate([{opacity:0,transform:'translateX(-14px)',offset:0},{opacity:0,transform:'translateX(-14px)',offset:.62},{opacity:1,transform:'none'}],{duration:640})
}
// Escoger un espacio para el premio en pantalla. El tamaño real incluye el
// texto ampliado y el área segura del dispositivo. No medir el DOM en reposo.
let proximoAviso=0,accionPremio
const puntoAviso=new V()
function situarPremio(){
 const el=$('premio')
 if(t<proximoAviso||el.hidden||prefs.libre||panel||mode)return
 proximoAviso=t+.17
 const w=el.offsetWidth,h=el.offsetHeight,W=innerWidth,H=innerHeight
 if(!w||!h)return
 const margen=Math.min(20,.028*W),izq=margen,der=W-margen-w
 const zonas=[]
 camera.updateMatrixWorld()
 function punto(x,y,z,r){
  puntoAviso.set(x,y,z).project(camera)
  if(puntoAviso.z<0||puntoAviso.z>1)return
  const u=W*(1+puntoAviso.x)/2,v=H*(1-puntoAviso.y)/2
  zonas.push([u-r,v-r,u+r,v+r,8])
 }
 const r=Math.min(W*.16,H*.117)
 for(const y of [.68,1.04,1.33])punto(p.x,p.y+y,p.z,r)
 if(accionPremio==='bell')punto(246.636,1.225,215,r*.8)
 if(accionPremio==='slide'){let v=slidePath.getPointAt(.94);punto(v.x,v.y,v.z,r)}
 for(const [x,y,X,Y] of huecosHUD(t))zonas.push([x-6,y-6,X+6,Y+6,2])
 let mejor=Infinity,l=der,a=85
 const tope=H<470?74:W<500?111:90
 const anteriorX=parseFloat(el.style.left),anteriorY=parseFloat(el.style.top)
 for(let y=tope;y<=Math.max(tope,H-h-(H<460?64:122));y+=14){
   for(const x of [der,izq]){
    let c=y*.05+(x===der?0:4)+(x===anteriorX&&y===anteriorY?-14:0)
    for(const [x0,y0,x1,y1,peso] of zonas)c+=peso*Math.max(0,Math.min(x+w,x1)-Math.max(x,x0))*Math.max(0,Math.min(y+h,y1)-Math.max(y,y0))
    if(c<mejor){mejor=c;l=x;a=y}
   }
 }
 el.style.left=l+'px';el.style.top=a+'px';el.style.right='auto'
}
function premio(nombre,texto,imagen){
 proximoAviso=0;accionPremio=active?.type
 noticia=t+3.45
 const el=$('premio')
 el.innerHTML=imagen+'<div><b>'+nombre+'</b><span>'+texto+'</span></div>'
 el.hidden=false;el.getAnimations().forEach(a=>a.cancel())
 if(!prefs.quieto)el.animate([{opacity:0,transform:'translateX(40px) rotate(4deg)'},{opacity:1,transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:380})
}
function grabar(id){
 if(grabado(id))return
 const pista=temasCinta.find(r=>r[0]===id)
 if(!pista||id===22)return
 partida.sonidos.push(id);save();sonidoMar(id)
 if(foco===pista)foco=null
 if(guide===pista[4])guide=0
 if(id===2&&foco===temasCinta[1])foco=null
 if(listaCompleta()&&foco===cita)foco=null
 premio(pista[1],(listaCompleta()?'¡Cinta lista! Vuelve al escenario':'Grabación '+partida.sonidos.length+' de 5')+(active?.conSello?' · ✦ '+stampCount()+'/12':''),casete({pegatinas:pegatinasCinta(),hechas:partida.sonidos.length}))
 actualizarHUD()
}
function objetivo(){
 if(carrera){
  const {ruta,indice}=carrera,[x,z]=ruta.puntos[indice]
  return {x,z,nombre:carrera.aviso||'Siguiente aro',cuenta:(indice+1)+' / '+ruta.puntos.length,siguientes:ruta.puntos.slice(indice+1,indice+5)}
 }
 if(guide)return null
 if(volverN5())return aMar(p,partida.guiaN5)
 const v=foco||(historia?pendiente():null)
 if(!v)return null
 if(v===rutaDe(partida))return {...v,nombre:v.pista}
 if(!Array.isArray(v))return v
 if(enRecepcion(p)&&v[0]!==2)return {x:243,z:214.992,nombre:'Sal de recepción'}
 let obj=v[0]===0?biciN5:goals[v[0]],nombre=v[3]
 if(v[0]===0&&partida.bici){
  if(montada)return null
  return {x:biciN5.x,z:biciN5.z,nombre:mobile()?'Monta y toca el timbre':'Sube con R y toca H'}
 }
 if(v[0]===2)return aRecepcion(p)
 if(v[0]===23&&partida.julio===1){
  obj=events.find(e=>e.ride?.id==='rojo')||obj
  nombre='Parque de Levante'
 }
 if(v[0]===23&&near?.type==='ride')obj=near
 if(v[0]===22){
  if(obj.permite(p))nombre='Toca la cinta'
  else obj=events.filter(e=>e.type==='stageUp').sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0]
 }
 return {x:obj.x,z:obj.z,nombre}
}
function ubicar(v,viaje){
 let lugar=Array.isArray(v)?(v[0]===23&&partida.julio===1?29:v[4]):v.zona
 if(viaje)start(lugar)
 else close()
 guide=0;foco=v;toast('');now=0
 let q=objetivo()
 if(viaje&&q){q=itinerario(q);if(v===temasCinta[0])encuadrarN5();else{yaw=bearing=atan2(q.x-p.x,q.z-p.z);pitch=.206}}
 actualizarHUD()
}
function actualizarHUD(){
 contar([['chapa',chapas(),28],...(partida.pinones?.[0]?[['pina',partida.pinones[0]]]:[]),...(historia?[['cinta',partida.sonidos.length,5]]:[])],prefs)
 $('montar').hidden=!partida.bici
 $('montar').setAttribute('aria-label',montada?'Bajar de la bici':'Subir a la bici');$('montar').classList.toggle('bajar',montada)
 $('timbre').hidden=!montada||!!carrera
 $('energia').hidden=!montada
 $('jump').innerHTML=picto('saltar')
 $('jump').setAttribute('aria-label',montada?'Saltar con la bici':'Saltar y planear')
 $('pierna').innerHTML=montada?'<b>STOP</b><kbd>X</kbd>':picto('pierna')+'<kbd>X</kbd>'
 $('pierna').title=montada?'Derrapar · Mantén X':'Arrastrar el pie · Mantén X';$('pierna').setAttribute('aria-label',montada?'Frenar y derrapar':'Arrastrar el pie')
 document.body.classList.toggle('ciclista',montada)
 document.body.classList.toggle('tocaN5',montada&&avisarBici())
 document.body.classList.toggle('corriendo',!!carrera)
 $('crono').hidden=!carrera;if(!carrera)$('parcial').hidden=true
 $('salirRuta').hidden=!carrera
 ayudaTeclas(montada,k=>familiar(prefs,k))
 if(suelta?.fuera)suelta.bici.visible=started
}
function timbre(otra=false){
 if(!montada||equipoN5.activa||carrera||panel||mode||pulsacionBici)return
 pulsacionBici={inicio:Math.max(t,subida+.39),otra:otra===true}
}
function moverTimbre(){
 const e=pulsacionBici
 motion.pulsacion=0
 if(!e)return
 if(!montada||mode||carrera){pulsacionBici=null;return}
 const u=t-e.inicio
 motion.pulsacion=teclaBici(u)
 if(u>=.29)pulsacionBici=null
 if(u<tiempos.bici||e.sono)return
 e.sono=true
 const otra=e.otra
 avisoSonoro('Timbre de bicicleta')
 life?.campers.aviso(p,bearing)
 audio.fx('bicibell')
 if(!prefs.quieto)$('timbre').animate([{transform:'rotate(-16deg)'},{transform:'rotate(18deg)'},{transform:'rotate(0)'}],{duration:240})
 if(e.automatica){grabar(0);return}
 if(avisarBici()||otra===true){
  if(partida.automaticaN5&&otra!==true){grabar(0);return}
  retener();equipoN5.toma(0,true,cercaN5(p))
 }
}
// Bajarse: despacio, con la pata de cabra y un pasito al lado; en marcha, de un brinco, y la bici sigue sola.
function dejarBici(){
 const B=conduce.B,v=B.v,u=player.bici.userData
 suelta.deja(v,{curso:B.curso,roll:u.inclinacion,giro:u.giro,lado:pieBici});guardaBici=1.2
 if(Math.abs(v)>2.2||B.aire){
  const f=Math.min(5.2,Math.abs(v)*.74)*Math.sign(v||1),l=pieBici*1.15
  vel.set(sin(B.curso)*f+cos(bearing)*l,5.7+(B.aire?Math.max(0,B.vy)*.4:0),cos(B.curso)*f-sin(bearing)*l);ground=false;gap=.16;air=0;audio.fx('jump')
  carrerilla.rumbo=atan2(vel.x,vel.z);carrerilla.v=hypot(vel.x,vel.z);carrerilla.t=0;carrerilla.dura=.30+.075*carrerilla.v
 }else{vel.set(0,0,0);pasoLado={t:0,x:cos(bearing)*pieBici*.42-sin(bearing)*.05,z:-sin(bearing)*pieBici*.42-cos(bearing)*.05}}
}
// Subirse: si está cerca, viene de donde está; si no, un silbido y aparece por detrás.
function traerBici(){
 const cerca=suelta.fuera?suelta.distancia(p):99
 motion.vieneBici=.40+.05*Math.min(6,cerca);pasoLado=null
 if(cerca>7.5){
  const b=player.bici,h=Math.min(boomLibre(),3.6);b.position.set(p.x-sin(yaw)*h,p.y,p.z-cos(yaw)*h);b.rotation.set(0,yaw,0);if(b.parent!==scene)scene.add(b);b.visible=true;motion.vieneBici=.56;audio.fx('bici:silbido')
 }
 suelta.coge();audio.fx('bici:viene')
}
const puntoLibre=new T.Vector3()
function boomLibre(){let d=0;for(;d<3.6;d+=.4){puntoLibre.set(p.x-sin(yaw)*(d+.4),p.y,p.z-cos(yaw)*(d+.4));if(resolve(puntoLibre,p.y,.2)||Math.abs(floorAt(puntoLibre.x,puntoLibre.z)-p.y)>.3)break}return Math.max(.5,d)}
let guardaBici=0,brio=0
// Al saltar en marcha se cae corriendo: unos pasos que se van apagando, salvo que se mande otra cosa.
const carrerilla={t:9,dura:0,v:0,rumbo:0}
function montar(si,desdeN5=false){
 pulsacionBici=null;fotoPendiente=false
 subida=bajada=recentrar=-10
 if(!si){
  carrilN5=false
  if(!montada&&!carrera)return
  bajada=t
  if(buscarPie)pieBici=elegirApoyo(p,bearing,pieBici,floorAt,resolve)
  if(montada)dejarBici()
  carrera=null;montada=false;rodar=giro=0;space=false;zoom=4.35;now=0
 }else{
  if(!partida.bici)return ubicar(temasCinta[0],false)
  if(active||!ground||swim||free||enBajada(p.x,p.z)||p.y-cota(p.x,p.z)>.31||techo(p.x,p.z)<Infinity){toast('Busca un sitio llano al aire libre para sacar la bici.',2.4);return}
  const manual=!desdeN5&&!carrera
  if(manual){subida=t;rumboAntes=bearing}
  if(!montada)traerBici()
  montada=true;rodar=giro=0;bearing=yaw;pieBici=elegirApoyo(p,bearing,1,floorAt,resolve);buscarPie=false;vel.set(0,0,0);jumpWindow=0;salute=photoAt=-10;conduce.parar(bearing,p);rectoDesde=sueltoDesde=t
  if(!manual){pitch=.246;zoom=4.62}
  else if(zoom<2.8)zoom=3.64
  early=t-4;now=0
  if(desdeN5){
   carrilN5=historia&&!grabado(2)&&!foco
   if(!historia||partida.automaticaN5)pulsacionBici={inicio:t,automatica:true}
   else if(!mobile())toast('También puedes tocar el timbre con H.',2.6)
  }
 }
 actualizarHUD()
}
function alternarBici(){
 if(carrera)return pararRuta()
 // Al lado de la bici, R la coge aunque lo que se ofrezca en ese momento sea otra cosa.
 if(!montada&&!partida.bici){const b=events.find(e=>e.type==='bici');if(b&&hypot(p.x-b.x,p.z-b.z)<b.r)act(b);else ubicar(temasCinta[0],false);return}
 montar(!montada)
}
const firmeBici=()=>pinaza.litros(p.x,p.z,.45)>2.4?'pinaza':paseo.superficie(p.x,p.y-Math.max(0,conduce.B.alto),p.z)
function pedalear(dt){
 const B=conduce.B
 // Si alguien la ha movido (una salida, un «último aro»), se empieza de cero desde ahí.
 if(B.rumbo!==bearing||Math.abs(B.v-rodar)>1e-9)conduce.parar(bearing,p)
 const stickY=-stick.y,gas=keys.KeyW||keys.ArrowUp?1:keys.KeyS||keys.ArrowDown?-1:Math.abs(stickY)>.09?stickY:0
 // Una pequeña desviación del pulgar no cancela la ayuda de N5.
 const lateral=clamp((Math.abs(stick.x)-.073)/.79,0,1)
 const volante=Math.sign(stick.x)*lateral*(.57+.43*lateral)
 const f=clamp((keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)-volante,-1,1)
 const frena=!!(keys.KeyX||arrastrar)
 if(energia>.29)agotada=false
 const boost=!frena&&gas>.38&&!agotada&&!!(keys.ShiftLeft||keys.ShiftRight||stickY>.92)
 energia=clamp(energia+dt*(boost?(bolsa.size>=8&&chapas()>=8?-.104:-.16):.116),0,1)
 if(!energia)agotada=true
 const rasante=rasanteEn(p.x,p.z,sin(bearing),cos(bearing))
 const fuerza=clamp(1-2.7*rasante*Math.sign(gas),.8,1.14)
 // Al estrenar la bici, sólo acompañamos la pequeña curva del seto.
 // Girar o acelerar permite apartarse de la sugerencia al instante.
 if(carrilN5&&(Math.abs(f)>.085||boost||frena||B.aire||gas<0||p.z<222||!historia||carrera||guide||foco&&foco!==temasCinta[1]))carrilN5=false
 const rodandoARecepcion=historia&&!grabado(2)&&!carrera&&!guide&&(!foco||foco===temasCinta[1])&&p.z<227&&p.z>210&&p.x>232&&p.x<243&&cos(bearing)<-.65
 const limitePaseo=rodandoARecepcion?3.15+4.45*suave((Math.abs(p.z-215)-2)/8):7.6
 const meta=gas<0?gas*2.9*fuerza:gas*(boost?11.6:limitePaseo)*fuerza
 const firme=firmeBici(),agua=p.z>457&&!B.aire&&p.y<-.055&&p.z>coast(p.x)-.1
 const v0=B.v,previoV=Math.abs(v0),ox=p.x,oz=p.z,curso0=B.curso,rumbo0=bearing
 motion.traccion=!!gas&&!frena&&!B.aire&&gas*meta>0&&v0*gas>=0&&Math.abs(meta)>=Math.abs(v0)-.13
 conduce.paso(dt,{gas,meta,volante:f,frenaAtras:frena,corre:boost,mantiene:space||!!keys.Space,firme,fuerza,rasante,agua,
  guia:carrilN5?q=>q.v>.01?atan2(242.55-6.02*suave((247-p.z+3.8)/20)-p.x,-3.8):null:null},p)
 rodar=B.v;giro=B.giro;bearing=B.rumbo
 // La cámara sigue a la marcha; en un derrape se asoma un poco hacia donde mira la rueda.
 const gira=atan2(sin(B.curso-curso0),cos(B.curso-curso0));yaw+=gira
 if(prefs.sigue&&!drag&&Math.abs(rodar)>.08){
  const demora=suave((t-ultimoArrastre-.68)/.44)
  yaw=angle(yaw,B.curso+.34*B.deriva*B.patina,1-exp(-dt*4.25*demora))
 }
 if(!drag&&pitch<.07)pitch=mix(pitch,.22,1-exp(-dt*5))
 vel.set((p.x-ox)/Math.max(.001,dt),0,(p.z-oz)/Math.max(.001,dt))
 motion.walked=hypot(p.x-ox,p.z-oz);motion.speed=Math.min(13.23,vel.length())
 motion.turn=atan2(sin(bearing-rumbo0),cos(bearing-rumbo0))/Math.max(dt,.001)
 motion.accel=B.aire?0:clamp((Math.abs(rodar)-previoV)/Math.max(.001,dt),-24,12)
 if(motion.speed>1.17)buscarPie=true
 if(buscarPie&&motion.speed<.98&&!B.aire){
  pieBici=elegirApoyo(p,bearing,pieBici,floorAt,resolve);buscarPie=false
 }
 if(motion.speed<.085||motion.speed<previoV*.43)motion.traccion=false
 // De paseo largo y recto se suelta de manos; en rueda libre, las piernas al aire.
 const recto=Math.abs(f)<.06&&gas>.5&&!frena&&!boost&&!B.aire&&motion.speed>6.1&&!pulsacionBici&&!prefs.quieto
 if(!recto)rectoDesde=t
 if(gas||frena||B.aire||motion.speed<4.6||B.sucesos.length||prefs.quieto)sueltoDesde=t
 Object.assign(motion,{aireBici:B.aire,vyBici:B.vy,alturaBici:B.alto,agachaBici:B.agacha>=0?1:0,deriva:B.deriva,patina:B.patina,caballito:B.caballito,morro:B.morro+B.cola,sprintBici:boost&&gas>0?1:0,
  sinManos:t-rectoDesde>2.7?1:0,libreBici:t-sueltoDesde>.42||B.aire&&B.tAire>.10&&frena?1:0,alaBici:B.aire&&B.tAire>.05&&frena?1:0,bloqueada:B.patina>.3,firmeRueda:firme,aguaBici:agua,cromo:!!player.bici.userData.percha?.tiene('cromo')})
 for(const e of B.sucesos)sucesoBici(e,firme)
 // Las piernas al aire, en un salto que lo merezca, van con su gritito: uno por vuelo.
 if(!B.aire)yuju=false;else if(motion.alaBici&&!yuju&&B.alto>.35){yuju=true;audio.fx('vozAnahi',{tono:1.17,variante:2,respuesta:true});energia=Math.min(1,energia+.08)}
 const kmh=Math.round(motion.speed*3.6)
 velocidad(String(kmh),energia,agotada)
 document.body.classList.toggle('enMarcha',kmh>5)
 return 'idle'
}
// Lo que pasa conduciendo se nota en el cuerpo, en el oído, en la mano y en la pantalla.
const ruidoBici=(id,f=1,s={})=>audio.fx(id,{pan:s.pan,ambiente:(s.ambiente??1)*(.30+.70*clamp(f,0,1)),tono:1.10-.17*clamp(f,0,1)+.03*(Math.random()-.5)})
let yuju=false
const CAE={asfalto:'bici:cae',grava:'bici:caeTierra',pinaza:'bici:caeBlando',arena:'bici:caeBlando'}
const tiembla=ms=>{if(prefs.vibra!==false&&!prefs.quieto)navigator.vibrate?.(ms)}
function sucesoBici(e,firme){
 const {tipo,f}=e
 if(tipo==='salta'){motion.saleBici=1;ruidoBici('bici:salta',.8);vivo.bici.vuela(e)}
 else if(tipo==='vuela'){motion.saleBici=.6;vivo.bici.vuela(e)}
 else if(tipo==='cae'){motion.golpeBici=Math.max(motion.golpeBici||0,f);ruidoBici(CAE[firme]||'bici:cae',clamp(f/6.5,.08,1));if(f>3)tiembla(12+f*3);if(f>5.2)vivo.M.camaraLenta(.25,.05);vivo.bici.aterriza(e)}
 else if(tipo==='choca'){motion.choqueBici=Math.max(motion.choqueBici||0,f);ruidoBici('bici:choca',clamp(f/8,.15,1));tiembla([20,30,Math.round(10+f*4)]);if(f>3.5)vivo.M.camaraLenta(.12,.07);vivo.bici.golpe(f)}
 else if(tipo==='bordillo'){motion.golpeBici=Math.max(motion.golpeBici||0,1.1+2.4*f);ruidoBici(CAE[firme]||'bici:cae',.12+.3*f)}
 else if(tipo==='tiron'){motion.tironBici=f;energia=Math.min(1,energia+.10+.12*f);golpeImpulso(prefs);ruidoBici('bici:tiron',.4+.6*f);tiembla(18)}
 else if(tipo==='arranca')ruidoBici('bici:arranca',.3+.7*f)
 else if(tipo==='vetado'&&f>.4&&!carrera&&t>avisoVetado){avisoVetado=t+6;if(t>toastUntil)toast(mobile()?'Toca «Bajar» para seguir a pie.':'Pulsa R para seguir a pie.',1.8)}
}

const reloj=s=>Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0')
const medalla=(r,s)=>s<=r.oro?'Oro':s<=(r.tiempo+r.oro)/2?'Plata':s<=r.tiempo?'Bronce':'Ruta completa'
function salida(ruta){
 start(ruta.zona);guide=0;toast('');foco=null
 p.set(ruta.x,floorAt(ruta.x,ruta.z),ruta.z);cameraFloor.copy(p)
 yaw=bearing=ruta.yaw;dusk=day=0;refresh()
 montar(true);zoom=5.1;pitch=.256;viewLen=zoom;energia=1;agotada=false
 carrera={ruta,indice:0,tiempo:0,iniciada:false}
 paseo.nuevaVuelta(carrera,partida)
 actualizarHUD();proximity();audio.fx('bell')
 $('premio').hidden=true
}
function pararRuta(){
 if(!carrera)return
 const r=carrera.ruta
 sheet('pista',`<h2 data-picto="pausa">${r.nombre}</h2><b data-cab>${reloj(carrera.tiempo)}</b><div class="opciones">${mando('sigue','play','Seguir')}${mando('ultimoAro','volver',(carrera.indice?'Último aro':'A la salida')+' <em>+3 s</em>','cream')}${mando('otraVez','rebobinar','Empezar de nuevo','cream')}${mando('abandono','salir','Dejar la ruta','cream')}</div>`)
 $('sigue').onclick=close;$('otraVez').onclick=()=>salida(r)
 $('ultimoAro').onclick=()=>{yaw=bearing=paseo.retomar(carrera,p);vel.set(0,0,0);rodar=giro=0;cameraFloor.copy(p);close();now=0}
 $('abandono').onclick=()=>{close();carrera=null;actualizarHUD();now=0}
}
function pasar(){
 if(!carrera||!carrera.iniciada)return
 const a=carrera,r=a.ruta
 a.indice++;now=0;energia=Math.min(1,energia+.055)
 a.tramos.push(Math.round(a.tiempo*100));golpeImpulso(prefs)
 // Contra tu mejor vuelta, en cada aro: verde por delante, rojo por detrás
 const de=a.fantasma?a.mejor?.tramos?.[a.tramos.length-1]:null
 if(de!=null&&a.indice<r.puntos.length){const d=(a.tramos.at(-1)-de)/100,e=$('parcial');e.textContent=(d>0?'+':'−')+Math.abs(d).toFixed(2).replace('.',',');e.className=d>0?'tarde':'';e.hidden=false;for(const q of e.getAnimations?.()||[]){q.cancel();q.play()}}
 if(a.indice<r.puntos.length){if(prefs.sound)audio.nota([0,4,5,2,1,0][(a.indice-1)%6]);return}
 const mejor=partida.marcas[r.id],primera=!pinta(7)
 const nuevo=!mejor||a.tiempo<mejor
 const diferencia=paseo.recordarVuelta(a,partida,nuevo)
 if(nuevo)partida.marcas[r.id]=a.tiempo
 carrera=null;rodar=0;actualizarHUD();audio.fx('win');guardarPos();save()
 const logro=medalla(r,a.tiempo),plata=(r.tiempo+r.oro)/2,falta=logro==='Oro'?0:logro==='Plata'?r.oro:logro==='Bronce'?plata:r.tiempo
 sheet('pista',`<h2 data-picto="bandera">${r.nombre}</h2><b data-cab>${r.puntos.length} aros</b><div class="llegadaRuta ${logro.toLowerCase().split(' ')[0]}"><i>${picto(logro==='Ruta completa'?'bandera':'trofeo')}</i><div><b>${reloj(a.tiempo)}</b><span>${logro}${nuevo?' · ¡Tu mejor marca!':' · Tu récord, '+reloj(mejor)}</span></div></div>
 <div class="tiempos">${[['Oro',r.oro],['Plata',plata],['Bronce',r.tiempo]].map(([n,t])=>`<div class="${n.toLowerCase()} ${logro===n?'tuya':''}"><i>${picto('trofeo')}</i><b>${reloj(t).slice(0,-3)}</b></div>`).join('')}</div>
 <p>${[diferencia?.trim(),primera&&pinta(7)?'Has ganado la pintura nácar.':'',falta?'Te faltan '+(a.tiempo-falta).toFixed(2).replace('.',',')+' s para la siguiente copa.':'¡Una vuelta perfecta!'].filter(Boolean).join(' ')}</p>
 <div class="row">${mando('otraVez','rebobinar','Otra vuelta')}${mando('verRutas','bici','Rutas','cream')}${mando('sigue','caminar','Seguir','cream')}</div>`)
 $('sigue').onclick=close;$('otraVez').onclick=()=>salida(r);$('verRutas').onclick=()=>album(3)
}
function tocarCinta(){
 sheet('concierto','')
 opMusical=concierto($('content'),audio,()=>{
  close()
  for(const id of invitados(partida))partida.fila[id===1?'vino':'toco']=1
  partida.fin=true;historia=true;foco=null;guide=0;dusk=1;refresh();guardarPos();save()
  toast('');audio.ir(p.x,p.z,dusk);ejecutar(goals[22]);active.estreno=true;audio.acentos(partitura(partida,'baile'))
 },partida)
 pintarAltavoz()
}
function caratula(){close();prefs.caratula=true;save();openCamera(2);toast('Elige el encuadre y pulsa Guardar',3)}
let aLaVuelta=false
function despedida(releer=false){
 finMusica=false
 actualizarHUD()
 retener()
 sheet('final',sobreFinal(partida))
 const d=$('dialog'),cv=$('instante'),ctx=cv.getContext('2d')
 const anterior=camera.clone(),antes=p.clone(),giro=player.root.rotation.y
 const tiempo=performance.now()
 let raf=0,estampada=false,ultimo=0,clic=false
 const tranquila=prefs.quieto||matchMedia('(prefers-reduced-motion: reduce)').matches
 const animar=!releer&&!tranquila
 const alturas=[floorAt(241.42,251.29),floorAt(240.97,250.33)]
 const visitaMar={x:240.97,z:250.33,y:alturas[1],giro:1.04}
 const toma={...motion,amiga:null,bike:false,banador:false,swim:false,visible:true,humedad:0,tarde:1,activa:null,action:'idle',actionTime:0,walked:0,speed:0,grounded:true,vx:0,vz:0,vy:0,step:0,gazePitch:-.01,gaze:.33,turn:0,seatMix:0,focus:true,land:0,skid:0,empuje:0,miraAMar:null,pendiente:0,peralte:0,portraitTime:0,greeting:-1,cameraTime:-1}
 const despedirse=!!partida.fila?.salto
 if(despedirse){visitaMar.amiga={llamada:0};toma.amiga={}}
 const ocultar=[capaJuego,...diario.escena,...life.tesoros,...life.campers.map(c=>c.actor.root),...feet]
 const visibles=ocultar.map(q=>q.visible)
 let posUltimo=-1
 // Se filma con los mismos modelos y la cámara de juego. Al salir del plano
 // se restablecen el encuadre y la posición jugable, también al releer la carta.
 function dibujar(seg,dt){
  if(estampada)return
  const k=suave(clamp(seg/3.65,0,1))
  const ahora=t+seg
  camera.aspect=1.6;camera.fov=30.5;camera.updateProjectionMatrix()
  camera.position.set(246.32-.97*k,1.56-.27*k,249.18+.59*k)
  camera.lookAt(240.95,.94,251.22)
  p.set(241.42,alturas[0],251.29)
  player.root.rotation.y=2.05+.34*k
  player.root.visible=true
  if(despedirse){
   senalMar(toma.amiga,seg-.578,true)
   senalMar(visitaMar.amiga,seg-1.026,true)
  }else{
   toma.action=seg<1.53?'wave':'idle';toma.greeting=seg<1.53?seg:-1
  }
  toma.actionTime=seg
  if(posUltimo<0)for(let i=0;i<10;i++)player.update(ahora,.052,toma)
  player.update(ahora,dt,toma)
  mar(ahora,dt,p,true,null,visitaMar)
  contactoMar.visible=true;contactoMar.position.set(visitaMar.x,visitaMar.y+.017,visitaMar.z)
  shadow.visible=true;shadow.position.set(p.x,p.y+.021,p.z);shadow.scale.setScalar(.78)
  tracks.ocultar()
  extras.update(ahora,dt,camera,p)
  for(const q of ocultar)q.visible=false
  updateWorld(ahora,dt,1,p,prefs.eco)
  shade.update(p,1,prefs.eco)
  renderer.render(scene,camera)
  ctx.drawImage(renderer.domElement,0,0,cv.width,cv.height)
  p.copy(antes);player.root.rotation.y=giro
  posUltimo=seg
 }
 function terminar(){
  if(estampada)return
  cancelAnimationFrame(raf)
  if(posUltimo<3.6)dibujar(3.65,.032)
  estampada=true
  if(!clic)audio.fx('broche')
  d.classList.remove('rodando')
  camera.copy(anterior);resize()
  for(let i=0;i<ocultar.length;i++)ocultar[i].visible=visibles[i]
  mar.actor.root.visible=false;contactoMar.visible=false
  $('content').scrollTop=0
 }
 function foto(ms){
  const seg=(ms-tiempo)*.001
  if(document.hidden){raf=requestAnimationFrame(foto);return}
  if(seg>=3.65){terminar();return}
  if(ms-ultimo>=32){
   dibujar(seg,ultimo?Math.min(.066,(ms-ultimo)*.001):.033);ultimo=ms
   if(seg>=2.91&&!clic){clic=true;audio.fx('broche');$('rotuloFin').textContent='Hasta Navidad, '+aspecto.nombre+'.'}
  }
  raf=requestAnimationFrame(foto)
 }
 renderer.setDrawingBufferSize(1152,720,1)
 d.classList.toggle('rodando',animar)
 audio.estudio(true)
 let cerrarMusica=controlesFinal(partida,audio,terminar)
 if(animar){
  $('leerFin').onclick=terminar
  dibujar(0,.033)
  raf=requestAnimationFrame(foto)
 }else terminar()
 aLaVuelta=!releer
 limpiarCinta=()=>{
  terminar();cerrarMusica();audio.estudio(false)
  if(aLaVuelta&&!partida.oroVisto){
   partida.oroVisto=true;save()
   pedidoOro=true
  }
  aLaVuelta=false
 }
 $('albumFin').onclick=caratula
 $('seguir').onclick=()=>{close();if(!releer){historia=true;dusk=day=1;start(20);encuadrarN5();guardarPos();refresh()}}
 if(!releer)$('seguir').querySelector('span').textContent='Volver a N5'
}
let pedidoOro=false
function extraJulio(enSitio=false){
 const r=rutaDe(partida)
 if(!enSitio&&!partida.margen){
  sheet('pieza',papelito({titulo:'Cara B',lugar:r.sitio,firma:'Mar',texto:r.texto,botones:botonesDestino()}))
  atras=()=>album(0)
  const ir=viaje=>{ubicar(r,viaje);actualizarHUD()}
  $('seguirPista').onclick=()=>ir(false);$('irCerca').onclick=()=>ir(true)
  return
 }
 retener()
 sheet('caraB',`<h2>${r.respuesta}</h2><div id="pruebaB"></div>`)
 $('sheet').setAttribute('aria-label',r.respuesta)
 limpiarCinta=escuchaSecreta(partida,audio,()=>{
  partida.margen=true
  if(foco===r)foco=null
  save();close();proximity();actualizarHUD()
  premio('Cara B · Grabada',r.respuesta,picto('nota'))
 })
 if(!enSitio)atras=()=>album(0)
}
function verJulios(){
 if(carrera||active||mode){
  close();toast('Termina antes la actividad.',2);return
 }
 guardarPos()
 const archivos=Array.isArray(prefs.veranos)?prefs.veranos:[]
 const conservar=()=>JSON.parse(JSON.stringify({juego:'La última verbena',version:1,aventura:partida,stamps:prefs.stamps}))
 function cambiar(doc,i=-1){
  const lista=archivos.slice()
  if(i>=0)lista.splice(i,1)
  lista.unshift(conservar())
  // No se abandona una partida si el navegador no puede guardar ambas.
  try{
   localStorage.setItem(saved,JSON.stringify({...prefs,aventura:doc.aventura,stamps:doc.stamps,veranos:lista}))
  }catch{
   $('confirmarJulio').textContent='No caben los dos veranos en el navegador. Guarda antes una copia.'
   return
  }
  prefs.veranos=lista
  cargarVerano(doc)
 }
 mostrarJulios(partida,archivos,{sheet,ficha:ponerFicha,vista:vistaLugar,cuentas:(v,sellos)=>cuentas(v,sellos||prefs.stamps),
  nuevo:julio=>{
   const numero=1+Math.max(partida.numero||1,...archivos.map(d=>d.aventura.numero||1))
   cambiar({aventura:{julio,numero,amistad:[],estrellas:false,iniciada:false,bici:false,fin:false,sonidos:[],items:[],marcas:{},color:0,cometa:true,pato:true,iman:true},stamps:[]})
  },
  abrir:i=>cambiar(archivos[i],i),
  descargar:i=>{const d=i<0?conservar():archivos[i];descargarCopia(d.aventura,d.stamps)}
 })
}
function cargarVerano(doc){
 const a=doc.aventura
 resetActions();finMusica=false;montar(false);dusk=day=0;vestir(false)
 retener();pedidoOro=false;pagina=0;proximaPista=null;hastaPista=-1;visita=null;escuchaRemota=false
 for(const k of Object.keys(partida))delete partida[k]
 delete partida.saltos;Object.assign(partida,a);prefs.stamps=doc.stamps;life.campers.reiniciar();ponerMarcas()
 vivo.cargar();mercado.cargar()
 bolsa.clear();partida.items.forEach(id=>bolsa.add(id))
 if(!pinta(partida.color))partida.color=0
 if(partida.pos){
  const [x,z]=partida.pos,h=floorAt(x,z),v=new V(x,h,z)
  if(h<-.3&&!enBajada(x,z)||hypot(x-tocon.x,z-tocon.z)>tocon.r+.45&&resolve(v,h)&&hypot(x-v.x,z-v.z)>.1)delete partida.pos
 }
 refresh();comenzar();save()
}


const sellado=id=>prefs.stamps.includes(id)||grabado(id)
function nuevasAcciones(e){
 if(e.type==='prize'){if(montada)montar(false);if(vivo.recuerdos.cuento.empieza(e.stamp))return true}
 if(e.type==='caraB'){if(montada)montar(false);extraJulio(true);return true}
 if(e.type==='bici'){
  if(guide===20)guide=0
  e.pasos=()=>[[242.17,253.06]];e.rumbo=rumboN5;return false
 }
 if(e.type==='sonarN5'){
  if(!montada)montar(true)
  if(montada)timbre(grabado(0))
  return true
 }
 if(e.type==='marN5'){e.pasos=()=>[[243.83,252.37]];return false}
 if(e.type==='rutaBici'){salida(e.ruta);return true}
 if(e.type==='estreno'){montar(false);tocarCinta();return true}
}
const usos={cometa:'Vuela al pasear',flotador:'Nada contigo',caracola:'Escucha el mar',radio:'Elige una canción',camara:'Hazte un retrato'}
const botonesDestino=()=>mando('seguirPista','flecha','Guiarme')+mando('irCerca','avioneta','Viajar','cream')
function seguirDestino(v){
 $('seguirPista').onclick=()=>ubicar(v,false)
 $('irCerca').onclick=()=>ubicar(v,true)
}
function efectoGrabado(id){
 return ({0:'bicibell',2:'bell',23:({muelle:'spring',trepador:'climb',esfera:'climb',casita:'slide',tobogan:'slide'})[partida.juegoParque]||'swing',31:'splash',32:'shell'})[id]
}
function sonidoMar(id){
 const i=partida.sonidos.indexOf(id),motivo=[0,4,5,2,1,0]
 if(!prefs.sound||i<0||id===2)return
 audio.nota(motivo[i])
 if(i===4)setTimeout(()=>{if(prefs.sound&&!panel)audio.nota(0)},280)
}
function tocarRecuerdo(){
 const label=$('sonandoAhora'),b=$('rebobinar'),caja=$('casetera'),mandar=(p,texto)=>{b.innerHTML='<i>'+picto(p)+'</i><span>'+texto+'</span>'}
 if(limpiarCinta){limpiarCinta();return}
 const plan=partitura(partida),filas=[...document.querySelectorAll('[data-escena]')]
 mandar('parar','Parar');caja.classList.add('sonando')
 let previo=-1
 const parar=audio.interpretar(plan,t=>{
  const i=Math.max(0,Math.floor((t-plan.tramos[0].t)/plan.largo))
  const marca=i+'-'+!!prefs.sound
  if(marca===previo)return
  previo=marca
  const s=plan.tramos[i]
  for(const fila of filas)fila.classList.toggle('suena',temasCinta[fila.dataset.escena][0]===s?.id)
  const toma=s?.id===23?s.titulo.toLowerCase():s?.titulo
  label.textContent=(prefs.sound?'':'Sin sonido · ')+(s?(i+1)+' · '+temasCinta.find(v=>v[0]===s.id)[1]+' · '+toma:'La llamada de la torre')
 },()=>limpiarCinta?.())
 limpiarCinta=()=>{parar();for(const f of filas)f.classList.remove('suena');label.textContent='';mandar('play','Oír la cinta');caja.classList.remove('sonando');limpiarCinta=null}
}
function abrirMesaCinta(){
 sheet('estudio','',true);atras=()=>album(0)
 limpiarCinta=mesaCinta($('content'),partida,audio,save)
 pintarAltavoz()
}
// Las preferencias de ropa son independientes del progreso del verano.
function vestirAnahi(){
 audio?.voz?.(aspecto.look?.voz||0)
 player.sombrero(!!prefs.sombrero)
 player.camiseta(!!prefs.blusa)
}
function estiloAnahi(panel){
 panel.innerHTML='<button data-look="sombrero" aria-label="Sombrero de paja">'+figura('sombrero')+'<span>Sombrero</span></button><button data-look="blusa" aria-label="Blusa blanca">'+figura('blusa')+'<span>Blusa</span></button>'
 function sincronizar(){
  for(const b of panel.querySelectorAll('[data-look]')){
   const opcion=b.dataset.look
   b.setAttribute('aria-pressed',String(!!prefs[opcion]))
   b.title=opcion==='blusa'?(prefs.blusa?'Volver a las rayas':'Ponerse la blusa blanca'):(prefs.sombrero?'Quitarse el sombrero':'Ponerse el sombrero')
  }
 }
 for(const b of panel.querySelectorAll('[data-look]')){
  b.onclick=()=>{
   const k=b.dataset.look;prefs[k]=!prefs[k]
   vestirAnahi();sincronizar();save();audio.fx('broche');b.blur()
  }
 }
 sincronizar()
}

let vistaAlbum=0,elegidaCinta=null,elegidoSello=null,elegidaChapa=null,elegidaRuta=0
const dibujosCinta=[...sonidosCinta,'baile'],piezasCinta=['bici','timbre','flotador','gota','caracola','radio']
const pegatinasCinta=()=>temasCinta.slice(0,5).map((v,i)=>[dibujosCinta[i],grabado(v[0])])
const cada=(sel,fn)=>document.querySelectorAll('['+sel+']').forEach(b=>b.onclick=()=>fn(b.getAttribute(sel),b))
const marcar=(sel,b)=>document.querySelectorAll('['+sel+']').forEach(o=>o.setAttribute('aria-pressed',String(o===b)))
// La ficha de la derecha: foto u objeto, nombre, una línea y lo que se puede hacer
function ponerFicha({arte,nombre,lugar='',texto='',botones='',mas=''}){
 const f=$('ficha');if(!f)return
 f.innerHTML=`<div class="arte">${arte}</div><div class="letrero"><h3>${nombre}</h3>${lugar?'<span>'+lugar+'</span>':''}</div><div class="notas">${texto?'<p>'+texto+'</p>':''}${mas}</div>${botones?'<div class="row">'+botones+'</div>':''}`
 enfocarFicha()
}
function guiarA(id){if(!started)start(19);close();exitCamera();foco=null;guide=id;toast('Sigue la flecha hacia '+here(id).title,3)}
function fichaCinta(v){
 elegidaCinta=v
 const i=temasCinta.indexOf(v),[id,nombre,pista,,zona,,frase]=v,hecha=grabado(id),sitio=id===23&&(partida.parque||(partida.julio===1?29:0))||zona
 const cerrada=id===22&&!listaCompleta()
 ponerFicha({arte:vistaLugar(sitio)+figura(piezasCinta[i]),nombre,lugar:here(sitio).title,
  texto:cerrada?'Se abre con los cinco sonidos.':hecha&&id===23?'Grabaste '+sonidoParque(partida)+'.':hecha?'«'+frase+'»':id===23&&partida.julio===1?'Prueba el tobogán rojo, junto al bar de Levante.':indicios[i]||pista,
  mas:hecha&&nombreToma(partida,id)?'<p class="toma">'+nombreToma(partida,id)+'</p>':'',
  botones:cerrada?'':hecha&&id!==22?mando('escuchaPista','play','Escuchar'):botonesDestino()})
 if($('escuchaPista'))$('escuchaPista').onclick=()=>oirToma(id)
 if($('seguirPista'))seguirDestino(v)
}
function fichaSello(id){
 elegidoSello=id
 const [,nombre,,pista]=task(id),ya=prefs.stamps.includes(id)
 ponerFicha({arte:vistaLugar(id)+(ya?matasellos:''),nombre,lugar:here(id).title,texto:ya?'':pista,
  botones:mando('irSello','flecha','Guiarme')+mando('volarSello','avioneta','Viajar','cream')+mando('selloPlano','plano','Plano','cream')})
 $('irSello').onclick=()=>guiarA(id);$('volarSello').onclick=()=>start(id);$('selloPlano').onclick=()=>atlasPanel(id)
}
function fichaChapa(h){
 if(h===MURAL)return fichaMural()
 elegidaChapa=h
 const tuyo=bolsa.has(h.id),esTesoro=h.tipo==='tesoro',equipable=['flotador','cometa'].includes(h.simbolo),k=h.simbolo==='cometa'?'cometa':'pato'
 ponerFicha({arte:(esTesoro?tuyo&&h.simbolo==='camara'&&primeraFoto()?'<img alt="" class="estreno" src="'+primeraFoto()+'">':figura(h.simbolo):'<img alt="" src="'+iconoHallazgo(h)+'">'),nombre:h.nombre,lugar:here(h.zona).title,texto:tuyo&&!esTesoro?'':h.pista,
  botones:!tuyo?botonesDestino():esTesoro?mando('equipar',equipable?(partida[k]?'cerrar':'ok'):h.simbolo==='radio'?'radio':h.simbolo==='camara'?'camara':'concha',equipable&&partida[k]?'Guardar':usos[h.simbolo]):''})
 $('ficha').classList.toggle('falta',!tuyo)
 if(!tuyo)seguirDestino(h)
 if($('equipar'))$('equipar').onclick=()=>{
  if(equipable){partida[k]=!partida[k];save();audio.fx('broche');fichaChapa(h);return}
  if(h.simbolo==='radio')return abrirMusica()
  if(h.simbolo==='camara'){close();openCamera(2);return}
  if(!prefs.sound)sound();audio.fx('shell');$('equipar').querySelector('span').textContent='Se oyen las olas…'
 }
 if(tuyo&&esTesoro)paseo.tesoro(h,partida,p,save,close,openCamera,abrirMusica,id=>audio.fx(id))
}
// La tabla de N5, como está ahora mismo.
const MURAL={id:'mural',nombre:'La ballena de N5'}
function fichaMural(){
 const {delante,puestas}=vivo.recuerdos.mural,n=puestas().length
 elegidaChapa=MURAL
 ponerFicha({arte:'<canvas class="tablaN5"></canvas>',nombre:MURAL.nombre,lugar:here(20).title,texto:n<28?n+' de 28 chapas clavadas.':'',botones:botonesDestino()})
 $('ficha').classList.remove('falta');miniatura($('ficha').querySelector('canvas'),puestas());seguirDestino({...delante,zona:20,nombre:MURAL.nombre,cerca:4.5})
}
function fichaRuta(i){
 elegidaRuta=i
 const r=rutas[i],mejor=partida.marcas[r.id],plata=(r.tiempo+r.oro)/2,logro=mejor?medalla(r,mejor):''
 ponerFicha({arte:vistaLugar([32,23,34][i]),nombre:r.nombre,lugar:r.puntos.length+' aros',
  mas:'<div class="tiempos">'+[['Oro',r.oro],['Plata',plata],['Bronce',r.tiempo]].map(([n,t])=>`<div class="${n.toLowerCase()} ${logro===n?'tuya':''}"><i>${picto('trofeo')}</i><b>${reloj(t).slice(0,-3)}</b></div>`).join('')+'</div>'+(mejor?`<p class="marca"><b>${reloj(mejor)}</b> ${logro}</p>`:'')
   +(partida.bici?`<label class="lleva"><input type="checkbox" id="verRival" ${partida.rival===false?'':'checked'}><span>Ver mi mejor vuelta</span></label>`:''),
  botones:partida.bici?mando('correr','crono','Correr'):mando('correr','flecha','Ir a por la bici')})
 $('correr').onclick=()=>partida.bici?salida(r):ubicar(temasCinta[0],true)
 if($('verRival'))$('verRival').onchange=e=>{partida.rival=e.target.checked;save()}
 pintarRutas()
}
function pintarRutas(){
 const cv=$('planoRutas');if(!cv)return
 const pintar=()=>cart.recorrido(cv,rutas.map(r=>({puntos:[[r.x,r.z],...r.puntos],id:r.id})),elegidaRuta)
 pintar();quitarRutas?.();const o=new ResizeObserver(pintar);o.observe(cv);quitarRutas=()=>{o.disconnect();quitarRutas=null}
}
let quitarRutas
// Lo que se gana juntando chapas, en el orden en que llega
const premiosChapas=()=>[...pinturas.map(([n,c,a],i)=>({a,n,tinta:c})).filter(q=>q.a>0),{a:4,n:'Imán',p:'iman'},{a:8,n:'Más impulso',p:'rayo'}].sort((a,b)=>a.a-b.a)
function album(n=pagina,cual){
 if(enCamino()){
  const ruta=active.type==='route'
  sheet('interrumpir',`<h2>${active.ride?.nombre||fase(active)}</h2><div class="mitad"><i>${ilustrarAccion(active.e||active)}</i><div class="row">${mando('reanudar','play','Seguir')}${mando('salirYVer','parar',ruta?'Detenerse aquí':'Dejarlo aquí','cream')}</div></div>`)
  $('reanudar').onclick=close
  $('salirYVer').onclick=()=>{close();resetActions();proximity();album(n)}
  return
 }
 if(carrera)return pararRuta()
 pagina=n
 const nC=chapas(),nT=bolsa.size-nC,lleno=stampCount()===tasks.length
 let cuerpo='',cab=''
 const hojas=n>4?vivo.paginas.pagina(n):null;if(hojas)({cab,cuerpo}=hojas)
 if(n===0){
  const s=partida.sonidos.length,extra=rutaDe(partida)
  cab=`<b data-cab>${s}/5</b>`
  cuerpo=`<div class="vitrina deCinta"><div id="casetera">${casete({pegatinas:pegatinasCinta(),hechas:s,titulo:partida.montaje?'Mi montaje':'Lo que suena en julio'})}<b id="sonandoAhora" aria-live="polite"></b></div>
  <div class="escenas">${temasCinta.map((v,i)=>{const hecha=grabado(v[0]),cerrada=v[0]===22&&!listaCompleta();return `<button data-escena="${i}" class="${hecha?'hecha':cerrada?'cerrada':pendiente()===v?'actual':''}" ${hecha?'aria-label="'+v[1]+' · Grabada"':''}><i>${picto(dibujosCinta[i])}</i><b>${v[1]}</b>${hecha?'<em>'+picto('ok')+'</em>':''}</button>`}).join('')}</div>
  <div class="tira">${s?mando('rebobinar','play','Oír la cinta','cream')+mando('editarCinta','tijeras','Montarla','cream'):''}${partida.fin?mando('hazDisco','fotos','Carátula','cream')+mando('verCarta','carta','Carta de Mar','cream'):''}${juntos(partida)?mando('irMar','gente',partida.ensayoN5!=null?'Oír el dúo':planN5(partida)?'Ensayar con Mar':'Escuchar con Mar','cream'):''}${mando('extraJulio','nota',partida.margen?extra.respuesta:'Cara B','cream')}${partida.fin||partida.numero||prefs.veranos?.length?mando('verJulios','sol','Mis veranos','cream'):''}<label class="lleva"><input type="checkbox" id="rumbo" ${historia?'checked':''}><span>Guía</span></label></div></div>`
 }else if(n===2){
  cab=`<b data-cab>${nC}/28</b>`
  const boton=(h,i)=>`<button title="${h.nombre}" aria-label="${h.nombre}" data-obj="${h.id}" class="${bolsa.has(h.id)?'':'pendiente'}">${h.tipo==='tesoro'?figura(h.simbolo):bolsa.has(h.id)?'<img alt="" src="'+iconoHallazgo(h)+'">':'<b>'+(i+1)+'</b>'}</button>`
  cuerpo=`<div class="vitrina deChapas"><div class="chapas">${piezas.map(boton).join('')}</div>
  <div class="logros" style="--va:${premiosChapas().reduce((s,q,i,l)=>{const a=i?l[i-1].a:0;return s+Math.min(1,Math.max(0,(nC-a)/(q.a-a)))},0)/premiosChapas().length}">${premiosChapas().map(q=>`<span class="${nC>=q.a?'ya':''}" title="${q.n} · ${q.a} chapas">${q.p==='iman'&&nC>=q.a?`<button id="magnet" aria-label="Imán" aria-pressed="${!!partida.iman}">${picto('iman')}</button>`:`<i ${q.tinta?'style="--tinta:'+q.tinta+'"':''}>${picto(q.p||'gota')}</i>`}<b>${q.a}</b></span>`).join('')}</div>
  <div class="tesoros">${tesoros.map(boton).join('')}<button class="mural" title="${MURAL.nombre}" aria-label="${MURAL.nombre}" data-obj="mural"><canvas class="tablaN5"></canvas></button></div></div>`
 }else if(n===3){
  cab=`<b data-cab>${rutas.filter(r=>partida.marcas[r.id]).length}/3</b>`
  cuerpo=`<div class="vitrina deRutas"><canvas id="planoRutas" aria-hidden="true"></canvas><div class="rutas">${rutas.map((r,i)=>`<button data-ruta="${i}"><b>${i+1}</b><span>${r.nombre}</span>${partida.marcas[r.id]?'<em class="'+medalla(r,partida.marcas[r.id]).toLowerCase()+'">'+picto('trofeo')+'</em>':''}</button>`).join('')}</div></div>`
 }else if(n===4){
  const amigos=partida.amistad.length
  cab=`<div data-cab class="pestanas" role="group" aria-label="Páginas del álbum"><button id="verRecuerdos" aria-pressed="${!vistaAlbum}"><i>${picto('fotos')}</i>${stampCount()}/12</button><button id="verFila" aria-pressed="${!!vistaAlbum}"><i>${picto('gente')}</i>${amigos}/24</button></div>`
  cuerpo=vistaAlbum?'<div class="vitrina deAmigos">'+paginas(partida)+'<div class="firmas">'+(partida.amistad.map(i=>firmita(i,nombres[i])).join('')||'')+Array.from({length:Math.max(0,24-amigos)},()=>'<span class="hueco"></span>').join('')+'</div></div>'
   :`<div class="vitrina deAlbum"><div class="notes">${tasks.map(([id,nombre],i)=>`<button class="stamp ${prefs.stamps.includes(id)?'won':''}" data-task="${id}" style="--g:${[-1.6,1.1,-.6,1.8,-1.2,.7,1.5,-1.9,.5,-1,1.3,-.4][i]}deg"><span class="foto">${prefs.stamps.includes(id)?vistaLugar(id)+matasellos:'<i>'+picto(pictoSitio[id])+'</i>'}</span><b class="pieLugar">${nombre}</b></button>`).join('')}</div></div>`
 }
 sheet('album',`<h2>${['La cinta de Mar','Ropa y bici','Chapas y tesoros','Rutas en bici','Álbum','Mi cuaderno','Cromos'][n]}</h2>${cab}<div id="paginas">${n===1?'':cuerpo+'<aside id="ficha" class="ficha" aria-live="polite"></aside>'}</div>`)
 if(n===1){
  quitarProbador=probador($('paginas'),{
   prefs,traje:{blusa:!!prefs.blusa,sombrero:!!prefs.sombrero,agua:banador},
   bloqueado:swim?'Sal del agua para cambiarte':active||!ground?'Termina la acción para cambiarte':'',
   sonar:id=>audio.fx(id),cerrar:close,
   bici:partida.bici?'<div class="pinturas">'+pinturas.map(([n,c,a],i)=>`<button data-pintura="${i}" title="${n}" aria-pressed="${partida.color===i}" aria-label="${n}" class="${pinta(i)?'':'cerrada'}" style="--pintura:${c}"></button>`).join('')+'</div>':'',
   cambiar:traje=>{
    prefs.sombrero=traje.sombrero;prefs.blusa=traje.blusa
    vestirAnahi();vestir(traje.agua);save()
   },
   aspecto:cambiarAspecto,
   retrato:()=>{close();openCamera(2);orbit=Math.max(1.81,Math.min(2.7,.99/camera.aspect))}
  })
  if($('buscaBici'))$('buscaBici').onclick=()=>ubicar(temasCinta[0],true)
  quitarBici=taller(partida,pinturas,pinta,save,()=>audio.fx('tap'),prefs.quieto||movimientoSistema.matches,{piezas:vivo.bici.piezas(),lleva:()=>partida.adornos||[],pon:ponAdorno,cuelga:id=>vivo.bici.suenaA(id),carta:repe,suena:(id,f)=>id==='timbreBici'?audio.fx('bicibell'):ruidoBici(id,f),matricula:aspecto.nombre})
 }
 if(hojas)vivo.paginas.abrir(n,{ficha:ponerFicha,mando,cual})
 if(n===0){
  const abrir=(v,b)=>{marcar('data-escena',b);fichaCinta(v)},v=temasCinta.includes(elegidaCinta)?elegidaCinta:pendiente()||temasCinta[listaCompleta()?5:0]
  cada('data-escena',(i,b)=>{abrir(temasCinta[+i],b);audio.fx('tap')});abrir(v,document.querySelector('[data-escena="'+temasCinta.indexOf(v)+'"]'))
  $('extraJulio').onclick=()=>extraJulio()
  $('rumbo').onchange=e=>{historia=e.target.checked;partida.iniciada=true;foco=null;guide=0;save();actualizarHUD();now=0}
  if($('verCarta'))$('verCarta').onclick=()=>despedida(true)
  if($('verJulios'))$('verJulios').onclick=()=>{verJulios();atras=()=>album(0)}
  if($('irMar'))$('irMar').onclick=()=>partida.ensayoN5!=null||!planN5(partida)?lanzarEnsayo():ubicacionMar()
  if($('rebobinar')){$('rebobinar').onclick=tocarRecuerdo;$('editarCinta').onclick=abrirMesaCinta}
  if($('hazDisco'))$('hazDisco').onclick=caratula
 }else if(n===2){
  const abrir=(h,b)=>{marcar('data-obj',b);fichaChapa(h)},h=elegidaChapa||pistaCercana()||piezas[0]
  if($('magnet'))$('magnet').onclick=()=>{partida.iman=!partida.iman;$('magnet').setAttribute('aria-pressed',String(partida.iman));audio.fx('broche');save();toast(partida.iman?'Imán puesto':'Imán guardado',1.6)}
  miniatura(document.querySelector('.tesoros .tablaN5'),vivo.recuerdos.mural.puestas())
  cada('data-obj',(id,b)=>{abrir(id==='mural'?MURAL:hallazgos.find(h=>h.id===id),b);audio.fx('tap')});abrir(h,document.querySelector('[data-obj="'+h.id+'"]'))
 }else if(n===3){
  const abrir=(i,b)=>{marcar('data-ruta',b);fichaRuta(+i)}
  cada('data-ruta',(i,b)=>{abrir(i,b);audio.fx('tap')});abrir(elegidaRuta,document.querySelector('[data-ruta="'+elegidaRuta+'"]'))
 }else if(n===4){
  $('verRecuerdos').onclick=()=>{vistaAlbum=0;album(4)};$('verFila').onclick=()=>{vistaAlbum=1;album(4)}
  if(vistaAlbum)fichaAmigos()
  else{
   const abrir=(id,b)=>{marcar('data-task',b);fichaSello(+id)},id=elegidoSello||tasks.find(q=>!prefs.stamps.includes(q[0]))?.[0]||19
   cada('data-task',(id,b)=>{abrir(id,b);audio.fx('tap')});abrir(id,document.querySelector('[data-task="'+id+'"]'))
   if(lleno){$('ficha').querySelector('.row').insertAdjacentHTML('beforeend',mando('gift','sombrilla','Volar en sombrilla','primary'));$('gift').onclick=()=>{close();launch()}}
  }
 }
}
function fichaAmigos(i=-1){
 const a=partida.amistad
 if(i>=0){
  const r=partida.recuerdos?.[i]
  ponerFicha({arte:r?vistaLugar(r[0]):firmita(i,nombres[i]),nombre:nombres[i],lugar:r?here(r[0]).title:'',texto:'«'+(r?.[2]||life.campers[i].original)+'»',mas:'<div class="deQuien">'+firmita(i,nombres[i])+'</div>'})
 }else{
  const cerca=pistaCercana()
  ponerFicha({arte:vistaLugar(32),nombre:'Postal con Mar',lugar:here(32).title,botones:mando('irPostalMar','camara','Hacerla'),
   mas:a.length>=3&&cerca?mando('miPista','buscar','Pedir una pista','cream'):''})
  $('irPostalMar').onclick=postalOrilla
  if($('miPista'))$('miPista').onclick=()=>{elegidaChapa=cerca;album(2)}
 }
 cada('data-firma',(i,b)=>{if(!b.closest('.ficha')){marcar('data-firma',b);fichaAmigos(+i)}})
 for(const b of document.querySelectorAll('[data-amigo]'))b.onclick=()=>visitar(b.dataset.amigo)
}


const nombres=['Pau','Noa','Dani','Àlex','Iris','Martí','Laia','Pol','Nora','Jan','Núria','Mireia','Leo','Cesc','Ada','Biel','Alba','Teo','Nil','Elsa','Aina','Ferran','Ona','Roc']
function pistaCercana(){
 let dif=Infinity,v
 for(let h of hallazgos){
  if(bolsa.has(h.id))continue
  let d=hypot(h.x-p.x,h.z-p.z)
  if(d<dif){dif=d;v=h}
 }
 return v
}
function arcadeRef(){
 const e=events.find(o=>o.type==='arcade'),v=places.reduce((a,b)=>hypot(a.x-e.x,a.z-e.z)<hypot(b.x-e.x,b.z-e.z)?a:b)
 return {x:e.x,z:e.z,nombre:'Recreativos',zona:v.id}
}
function anotarVecino(v){
 vivo.suceso('charla',v.i)
 const a=partida.amistad
 if(!a.includes(v.i)){
  partida.recuerdos??={};partida.recuerdos[v.i]=[closest.id,day>.55,v.say]
  a.push(v.i);save()
  premio(nombres[v.i]+' ha firmado',a.length===3?'¡Ya puedes pedir pistas en el álbum!':a.length+' de 24 firmas',picto('gente'))
  audio.fx(a.length===3?'win':'stamp')
 }
 proximaPista=pistaCercana()
 if(proximaPista){
  hastaPista=t+7
  $('pistaAmigo').lastElementChild.textContent='Pedir una pista a '+nombres[v.i]
 }
}
const actoresHistoria={}
let rumboAmiga=0,pasoPostal=0
function iniciarPaseo(){
 retener();juntoAMar.iniciar(mar.actor.root)
 visita=null;salidaParque=null;recentrar=-10
}
function actualizarPaseo(){
 const ver=juntoAMar.activo&&!active&&!mode&&started
 if(controlPaseo.hidden===ver){
  controlPaseo.hidden=!ver
  document.body.classList.toggle('conMar',ver)
 }
 if(!ver)return
 const texto=juntoAMar.final?'Ya estamos en la plaza':juntoAMar.auto?'Parar un momento':'Seguir con Mar'
 if(texto!==textoPaseo){
  if(juntoAMar.final)visita='plaza'
  textoPaseo=texto;pausaPaseo.querySelector('span').textContent=texto
  pausaPaseo.disabled=juntoAMar.final
  pausaPaseo.querySelector('kbd').hidden=juntoAMar.final
 }
}
function montarCharlas(){
 controlPaseo=document.createElement('section')
 controlPaseo.id='deLaMano';controlPaseo.hidden=true
 controlPaseo.innerHTML=`<button id="ritmoMar"><kbd>O</kbd><span></span></button><button id="finMar" aria-label="Terminar el paseo con Mar" title="Terminar el paseo · Esc">${picto('cerrar')}</button>`
 $('controls').append(controlPaseo)
 pausaPaseo=$('ritmoMar')
 pausaPaseo.onclick=()=>juntoAMar.seguir()
 $('finMar').onclick=()=>juntoAMar.fin()
 charla=crearCharla({audio,prefs,partida,
  senal:amigas.senal,pasear:iniciarPaseo,puedePasear:()=>!juntoAMar.activo,
  oir(id,eco){
   if(eco)respuesta(audio,id)
   else audio.fx(efectoGrabado(id))
  },
  foto(){
   return revelar(renderer,scene,p,mar.posicion)
  },
  salir(){
   const firma=active?.firma
   resetActions();guardarPos();proximity()
   if(firma){
    premio(firma+' ha firmado','Álbum · Primera fila',picto('gente'))
    audio.fx('stamp')
   }
  },
  anotar(k,firma,frase){
   const b=active.vecino
   if(firma&&!partida.amistad.includes(b.i)){
    partida.recuerdos??={}
    partida.recuerdos[b.i]=[sitios[k].zona,day>.55,frase]
    partida.amistad.push(b.i);active.firma=sitios[k].nombre
   }
   save()
  }
 })
 for(const [k,s] of Object.entries(sitios)){
  const vecino=s.indice!=null?life.campers[s.indice]:{p:mar.posicion,eyes:1.21}
  actoresHistoria[k]={type:'talk',historia:k,pin:'habla',vecino,label:'Hablar con '+s.nombre,altura:vecino.eyes+.68}
 }
}
const ojoA=new V(),ojoB=new V()
function aLaVista(p,q){
 ojoA.set(p.x,p.y+1.14,p.z);ojoB.set(q.x,q.y+1.14,q.z)
 return boom(ojoA,ojoB,.08)+.09>=ojoA.distanceTo(ojoB)
}
function postalOrilla(){
 visitar('orilla')
 // Poner a Mar en la playa antes de medir el eje de la conversación.
 const s=sitios.orilla
 mar.posicion.set(s.x,floorAt(s.x,s.z),s.z)
 ejecutar(actoresHistoria.orilla)
 charla.quietud()
}
function visitar(k){
 const s=sitios[k]
 start(s.zona)
 const q=s.indice!=null?actoresHistoria[k].vecino.p:new V(s.x,floorAt(s.x,s.z),s.z)
 // Elegir suelo firme frente a su posición actual. No sacar al vecino de su itinerario.
 const rumbo=k==='orilla'?PI/2:k==='plaza'?1.58:k==='levante'?.17:k==='jan'?-.37:1.58
 for(let i=0;i<20;i++){
  const a=rumbo+Math.ceil(i*.5)*.312*(i%2?1:-1)
  const v=new V(q.x+sin(a)*1.71,0,q.z+cos(a)*1.71)
  v.y=floorAt(v.x,v.z)
  if(resolve(v,v.y,.4)||Math.abs(v.y-q.y)>.25||!aLaVista(v,q))continue
  p.copy(v);break
 }
 guide=0;visita=k
 const b=actoresHistoria[k].vecino
 if(s.indice!=null){b.focus=6;b.quiet=1;b.rest=0}
 yaw=bearing=atan2(q.x-p.x,q.z-p.z)
 if(s.indice==null)yaw+=k==='plaza'?-1.146:.811
 pitch=.214;zoom=viewLen=3.62;cameraFloor.copy(p)
 guardarPos();toast('');now=0
}
function marCercana(){
 if(active?.type==='dance'||active?.estreno||active?.e?.type==='stageUp'||active?.e?.type==='stageDown')return null
 if(active?.historia&&sitios[active.historia].indice==null)return active.historia
 if(juntoAMar.activo)return 'plaza'
 if(Math.abs(p.x-345)<24&&Math.abs(p.z-534)<25)return 'orilla'
 if(Math.abs(p.x-582)<24&&Math.abs(p.z-344)<23)return 'levante'
 if(p.x>201&&p.x<235&&p.z>369&&p.z<397.8&&p.y<.4)return 'plaza'
 return null
}
function colocarMar(lugar,dt){
 const s=sitios[lugar],a=atan2(p.x-s.x,p.z-s.z)
 const posa=active?.retrato
 if(lugar!=='orilla'||!mar.actor.root.visible)pasoPostal=0
 const meta=posa?suave((posa.t-.23)/1.21):0
 pasoPostal+=clamp(meta-pasoPostal,-dt*1.12,dt*1.16)
 const d=hypot(p.x-s.x,p.z-s.z),giro=active?.retrato?.mar??(active?.juntas?0:a)
 rumboAmiga=angle(rumboAmiga,giro,mar.actor.root.visible?1-exp(-dt*7):1)
 let x=s.x,z=s.z
 if(d<1.09){
  const pos=new V()
  for(let i=0;i<14;i++){
   const h=a+Math.ceil(i/2)*.438*(i%2?1:-1)
   pos.set(p.x-sin(h)*1.09,0,p.z-cos(h)*1.09)
   pos.y=floorAt(pos.x,pos.z)
   if(!resolve(pos,pos.y,.29)){x=pos.x;z=pos.z;break}
  }
 }
 if(pasoPostal>0&&d<3.12){
  const paso=pasoPostal*Math.max(0,d-1.071)
  x+=paso*sin(a);z+=paso*cos(a)
 }
 return {x,z,y:floorAt(x,z),giro:rumboAmiga,
  voz:active?.historia===lugar?active.turno?.otro:null,quieta:active?.juntas}
}
function ofrecerCharlas(){
 if(carrera||mode||swim)return
 for(const k of ['noa','jan',zonaMar]){
  if(!k)continue
  const e=actoresHistoria[k],q=e.vecino.p
  if(e.vecino.orden)continue
  const d=p.distanceToSquared(q)
  if(d>11.56||Math.abs(q.y-p.y)>.63||!aLaVista(p,q))continue
  e.x=q.x;e.z=q.z
  e.nombre=paraContar(k,partida)?sitios[k].nombre:''
  posibles.push(e)
 }
 if(visita&&p.distanceToSquared(actoresHistoria[visita].vecino.p)>20)visita=null
}

// El camping vivo (vivo/): planes, cuaderno, cromos y juegos con motor propio.
// Todo lo que necesita del juego pasa por aquí; los planes no tocan nada más.
let vivo
const nocturno=crearNocturno()
function prepararVivo(){
 vivo=crearVivo({
  scene,camera,renderer,audio,events,player,motion,prefs,partida,nombres,save,atiende:null,get pinaza(){return pinaza},
  get gente(){return life.campers},get p(){return p},get t(){return t},get dia(){return day},
  get guinada(){return mode?camYaw:yaw},set guinada(v){yaw=v;recentrar=-10},get alzada(){return pitch},set alzada(v){pitch=v},get rumbo(){return bearing},set rumbo(v){bearing=v},
  get foco(){return foco},set foco(v){foco=v;guide=0;now=0},
  get tactil(){return mobile()},get panel(){return panel},get modo(){return mode},get activo(){return active},get empezada(){return started},
  get ocupada(){return !!active||carrera||juntoAMar.activo||equipoN5.activa},get enSuelo(){return ground&&!swim},bajoTecho:(x,z)=>techo(x,z)<Infinity,get enBici(){return montada},get enAgua(){return swim},
  nombre:()=>aspecto.nombre||'Anahí',refrescar(){now=0},
  motor(motor,label){keys={};drag=null;space=false;stick.x=stick.y=0;vel.set(0,0,0);orbitVel=jumpWindow=0;active={type:'vivo',motor,label,t:0,duration:Infinity,deporte:true};now=0;toast('')},
  soltar(){if(active?.type==='vivo'){resetActions();proximity()}},frenar(){vel.set(0,0,0);keys={};stick.x=stick.y=0},
  mojar(k=1){humedad=Math.max(humedad,k)},
  // Andar mandado por un plan: a tantos metros por segundo, para que muevan las piernas.
  anda(v,dt){motion.speed=v;motion.walked=v*dt},
  marcoFoto:()=>marcoFoto(prefs.formato),lente:()=>fov(58),techoHUD:()=>vivo?.pong.abierto?vivo.pong.techo:mercado?.mostrador.abierto?26:mobile()?92:70,montarse(si){if(montada!==si)montar(si)},
  avisa:(texto,n)=>toast(texto,n),
  anuncio({plan,e,record,oro}){premio(record?'¡Tu mejor marca!':plan.titulo,(plan.escribe&&e.marca!=null?plan.escribe(e.marca):'¡Otra vez!')+(oro?' · Un sobre':''),'<canvas id="pegaAviso"></canvas>');vivo.paginas.pegatina($('pegaAviso'),plan)},
  cerrar:()=>close(),abrirPagina(n,cual){if(!panel&&started&&!active)album(n,cual)},abrirSobre(){close();vivo.fiesta.sobre()},
  anochecer(si){if(!!dusk!==si){light();if(historia)partida.luzManual=true}},
  // Levantar la mano, y cuánto hace que la levantó. La sombra de quien se suma a la escena.
  // La bici, para los retos (vivo/bici.js): cómo va, dónde está si no se monta, y colgarle algo.
  bici:{get B(){return conduce.B},get fuera(){return !!suelta?.fuera},get x(){return suelta.S.x},get z(){return suelta.S.z},get color(){return colorBici()},pon:(k,estrena)=>ponAdorno(k,true,estrena),golpe:v=>player.bici.userData.golpe(v)},
  get enCarrera(){return !!carrera},enCuadro(x,y,z){puntoAviso.set(x,y,z).project(camera);return Math.abs(puntoAviso.z)<1?{x:(puntoAviso.x+1)/2*innerWidth,y:(1-puntoAviso.y)/2*innerHeight}:null},
  saluda(){salute=t;audio.fx('wave')},get saludo(){return t-salute},sombrea(raiz,si){if(si)shade?.sumar(raiz);else shade?.restar(raiz)},
  // La noche cerrada, solo mientras haga falta (un plan la pide y la devuelve).
  noche(si){nocturno.pide(si)},get oscuro(){return nocturno.valor},
  // Los recuerdos (vivo/recuerdos/): qué hay por el camping, qué lleva ya y si ahora se puede coger.
  sellado,premiar(e){active={...e,t:0,duration:0};endAction()},
  hallazgos,capa:capaJuego,tiene:id=>bolsa.has(id),chapas,recoger,cometaDesde:v=>juguetes.cometaDesde(v),get juega(){return started&&!mode&&!active&&!equipoN5.activa&&!free&&!carrera},
  get iman(){return !!partida.iman&&bolsa.size>=4&&chapas()>=4},get sinObjetos(){return !mode&&!!prefs.sinObjetos},get velocidad(){return hypot(vel.x,vel.z)},
  cargarPagina:(n,cual)=>album(n,cual)
 })
}
function prepararVerano(){
 montarCharlas()
 $('pistaAmigo').onclick=()=>{hastaPista=-1;if(proximaPista){elegidaChapa=proximaPista;album(2)}}
 
 $('montar').onclick=alternarBici;$('timbre').onclick=timbre;$('salirRuta').onclick=pararRuta
 $('contador').onclick=()=>album(2)
 const decor=new T.Group();decor.name='Aventura';scene.add(decor);capaJuego=decor
 conduce=crearConduccion({vetado:(x,z,f,y)=>f<-.36||enBajada(x,z)||techo(x,z)<Infinity||f-cota(x,z)-alzaRampa(x,z)>.31})
 fxBici=crearEfectosBici({escena:scene,motas:()=>vivo?.M.motas,pinaza:()=>pinaza,quieto:()=>prefs.quieto,reloj:()=>t})
 rally=crearRally(decor);juguetes=crearJuguetes(decor)
 montarGrabadora()
 suelta=crearSuelta(player.bici,scene,{suena:(id,f,q)=>{if(started&&!mode){puntoAtencion.set(q.x,p.y,q.z);const s=perspectiva(p,puntoAtencion,yaw);ruidoBici(id,f,s)}},polvo:(q,f)=>fxBici.polvareda(paseo.superficie(q.x,q.y,q.z),q.x,q.z,f),firme:paseo.superficie})
 player.bici.userData.pintar(colorBici());document.fonts?.ready.then(()=>{placa=''})
 if(!partida.bici||!suelta.carga(partida.aparcada))suelta.aparca(biciN5.x,biciN5.z,rumboN5)
 spot(biciN5.x,biciN5.z,4.85,'Recoger mi bici','bici',{pin:'bell',altura:1.55,permite:()=>!partida.bici,prio:-2})
 spot(biciN5.x,biciN5.z,6.6,'Grabar el timbre','sonarN5',{permite:()=>partida.bici&&!carrera&&(!grabado(0)||montada&&historia&&!partida.automaticaN5),prio:-2})
 for(const r of rutasJulio)spot(r.x,r.z,r.radio,'Cara B · '+r.sitio,'caraB',{pin:'music',altura:1.75,permite:()=>historia&&!carrera&&rutaDe(partida)===r&&!partida.margen,prio:.24})
 spot(cita.x,cita.z,5.25,'Ensayar con Mar','marN5',{permite:()=>historia&&planN5(partida)&&!carrera,prio:-2.6,pin:'star',altura:1.75})
 for(const r of rutas)spot(r.x,r.z,4.2,'Correr · '+r.nombre,'rutaBici',{permite:()=>partida.bici&&!carrera,prio:-1.55,ruta:r})
 const s=goals[22]
 spot(s.x,s.z,s.r,'Tocar la cinta','estreno',{permite:p=>listaCompleta()&&s.permite(p),prio:-2})
 actualizarHUD()
 addEventListener('pagehide',guardarPos)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)guardarPos()})
}
// La bici, la lleve alguien o no.
const quienPasa={x:0,z:0,y:0,vx:0,vz:0,aparta(dx,dz){const x=p.x,z=p.z;p.x+=dx;p.z+=dz;if(resolve(p,p.y,.29)){p.x=x;p.z=z}}}
let placa='',faltan=null
// Lo que lleva colgado (bici-adornos.js). Se gana en vivo/bici.js y se pone y se quita en el taller.
const repe=()=>{const L=Object.entries(vivo?.V.cromos||{}).filter(([n])=>CROMOS[n-1]).sort((a,b)=>b[1]-a[1]);return cartaCromo(L[0]?.[1]>1?+L[0][0]:47,2)}
const vestirBici=(estrena=false)=>player.bici.userData.adornar(partida.adornos||[],{carta:repe,estrena,suena:(id,f)=>{if(started&&!mode)ruidoBici(id,f)}})
function ponAdorno(k,si,estrena=false){const L=(partida.adornos||[]).filter(q=>q!==k);if(si)L.push(k);partida.adornos=L;vestirBici(estrena);save()}
// Suelta, la bici ya no cuelga de quien juega: entra por su cuenta en el pase de sombras de los cuerpos.
let sombraDe=null,conPiezas=0,vestida
function sombraBici(){
 const b=player.bici,sola=suelta.fuera,n=b.userData.percha?.todo.size||0
 if(sola===sombraDe&&n===conPiezas)return
 if(sola!==sombraDe){if(sola)shade.sumar(b);else shade.restar(b)}
 sombraDe=sola;conPiezas=n
 // Nunca en el mapa del camping, que se guarda: dejaría su sombra pintada donde ya no está.
 b.traverse(o=>{if(o.isMesh&&(o.userData.echa??=o.castShadow)){o.castShadow=false;o.layers.enable(5)}})
}
// Antes de mover el cuerpo: las manos y los pies van a donde la bici está en este fotograma, no en el anterior.
function biciSuelta(dt){
 // Los adornos que aún no se tienen se van haciendo de uno en uno: el día que se ganen no puede haber un tirón.
 if(partida.adornos!==vestida){vestida=partida.adornos;vestirBici()}
 if(!faltan){const q=vestirBici();faltan=Object.keys(ADORNOS).filter(k=>!q.todo.has(k))}else if(faltan.length&&started&&!active&&(faltan.t=(faltan.t||0)+dt)>.5){faltan.t=0;player.bici.userData.percha?.haz(faltan.shift())}
 if(placa!==aspecto.nombre)player.bici.userData.matricula(placa=aspecto.nombre)
 if(!montada)player.bici.userData.pintar(colorBici())
 if(pasoLado){
  // El paso al lado al bajarse. Si se echa a andar, ya se aparta sola.
  const va=t=>.40*suave((t-.10)/.34)+.60*suave((t-.46)/.32),a=va(pasoLado.t),b=va(pasoLado.t+=dt),k=b-a;if(k>0&&!montada&&ground&&!swim&&motion.speed<1.2){const x=p.x,z=p.z;p.x+=pasoLado.x*k;p.z+=pasoLado.z*k;if(resolve(p,p.y,.29)||Math.abs(floorAt(p.x,p.z)-p.y)>.2){p.x=x;p.z=z;pasoLado=null}else p.y=floorAt(p.x,p.z)}if(pasoLado?.t>.80)pasoLado=null
 }
 sombraBici()
 if(suelta.fuera){
  Object.assign(quienPasa,{x:p.x,y:p.y,z:p.z,vx:vel.x,vz:vel.z});suelta.tick(dt,started&&!mode&&!active&&!montada&&ground?quienPasa:null)
  if(guardaBici>0&&suelta.quieta&&(guardaBici-=dt)<=0){partida.aparcada=suelta.datos();save()}
 }
}
function biciTick(dt){
 const B=conduce.B
 fxBici.tick(dt,{p,rumbo:bearing,curso:montada?B.curso:bearing,v:montada?B.v:0,deriva:montada?B.deriva:0,patina:montada?B.patina:0,aire:B.aire,firme:motion.firmeRueda||'asfalto',montada,agua:montada&&motion.aguaBici,sucesos:montada?B.sucesos:null})
}
function veranoTick(dt){
 capaJuego.visible=started&&!active?.historia&&(!mode||prefs.limpia===false)
 if(suelta.fuera)suelta.bici.visible=capaJuego.visible||started&&!mode
 const jugando=started&&!mode&&!active&&!equipoN5.activa
 paseo.eco(t,p,yaw,jugando&&!carrera,partida,audio,save,toast)
 biciTick(dt)
 const pedir=jugando&&hastaPista>t&&!carrera
 if($('pistaAmigo').hidden===pedir)$('pistaAmigo').hidden=!pedir
 if(foco?.nombre==='Recreativos'&&hypot(p.x-foco.x,p.z-foco.z)<5||foco?.cerca&&hypot(p.x-foco.x,p.z-foco.z)<foco.cerca)foco=null
 if(t>noticia&&!$('premio').hidden)$('premio').hidden=true
 if(t>autosave){autosave=t+2.6;guardarPos()}
 if(carrera){
  if(keys.KeyW||keys.ArrowUp||stick.y<-.12||Math.abs(rodar)>.045)carrera.iniciada=true
  if(carrera.iniciada)carrera.tiempo+=dt
  paseo.puntos(carrera,p,bearing)
  $('crono').textContent=carrera.iniciada?reloj(carrera.tiempo):mobile()?'Mueve el mando':'Pedalea con W'
 }
 rally.update(t,dt,p,started&&!mode&&partida.bici&&(carrera||!historia||(!ensayando()&&(!cercaN5(p)||p.z>260||grabado(2)&&partida.ensayoN5!=null))),carrera,pasar)
 if(carrera?.cruza){const gana=carrera.cruza>0;carrera.cruza=0;ruidoBici('bici:pasa',gana?1:.4);if(gana){energia=Math.min(1,energia+.06);tiembla(10)}}
 juguetes(t,dt,p,bearing,vel,jugando&&partida.cometa&&bolsa.has('t01')&&!swim&&!carrera&&!free&&techo(p.x,p.z)===Infinity,started&&partida.pato&&bolsa.has('t05')&&swim,player.root)
 if(pedidoOro&&jugando&&!panel&&partida.fin){
  pedidoOro=false
  premio('Un regalo en la mochila','Pintura dorada','<i style="color:#d99a00">'+picto('bici')+'</i>')
 }
 if(finMusica&&!panel)despedida()
}


let tour=-1,reelTime=0,paused=false,oldLight=0
function tourStart(){
 tour=0;resize()
 oldLight=dusk;paused=false;$('takePause').innerHTML=picto('pausa');audio.activar(prefs.sound)
 document.body.classList.add('tour');$('title').hidden=true;$('visit').hidden=false;entrada.mostrar(false)
 changeTake(0)
}
function changeTake(n){
 tour=(n+vistas.length)%vistas.length;reelTime=0
 let q=vistas[tour]
 $('takeName').innerHTML='<i>'+picto(pictoSitio[q[0]]||'camara')+'</i><strong>'+q[1]+'</strong><b>'+(tour+1)+'<em>/'+vistas.length+'</em></b>'
 p.set(q[2][0],0,q[2][2]);day=q[5]
}
function tourEnd(walk=false){
 let id=vistas[tour][0]
 tour=-1;dusk=oldLight;day=dusk;$('visit').hidden=true;$('title').hidden=false;if(!walk)entrada.mostrar(true,false);if(suelta.fuera)suelta.bici.visible=false;document.body.classList.remove('tour')
 if(walk)start(id)
 else{resize();audio.activar(false)}
}
function tourUpdate(dt){
 if(!paused)reelTime+=dt
 if(reelTime>7.44)changeTake(tour+1)
 let [id,title,from,to,lens,tone]=vistas[tour],a=reelTime/7.44
 day=tone
 camera.position.set(...from);camera.lookAt(...to);fov(lens*(1.053-.105*a)+Math.max(0,1-camera.aspect)*12)
 $('timebar').style.width=(100*a)+'%'
 player.root.visible=false;shadow.visible=false;feet.forEach(o=>o.visible=false);tracks.ocultar();shade.ocultar();apoyoBici.ocultar()
 servicio.atender(t,dt,p);extras.update(t,dt,camera,p);life(t,dt,camera,p,0,null,false);updateWorld(t,dt,day,p,prefs.eco&&mode!==3)
 manantial.ver(t,camera);caudal.avanzar(dt,t,{camara:camera});grifo.avanzar(dt,t,{camara:camera});ducha.avanzar(dt,t)
 audio.update(t,dt,{x:p.x,y:p.y,z:p.z,yaw:atan2(to[0]-from[0],to[2]-from[2]),speed:0,grounded:true,tarde:day,tour:true})
 renderer.render(scene,camera)
}
// Lo que hay en una partida, en tres placas
const cuentas=(a,sellos)=>`<div class="cuentas">${[['cinta',a.sonidos.length,5],['chapa',a.items.filter(id=>!tesoros.some(h=>h.id===id)).length,28],['fotos',sellos.length,12]].map(([p,n,de])=>`<span><i>${picto(p)}</i><b>${n}</b><em>/${de}</em></span>`).join('')}</div>`
function copias(){
 guardarPos();save()
 const veranos=(partida.fin||prefs.veranos?.length)&&!active&&started
 sheet('partida',`<h2>Mi partida</h2><b data-cab>${nombreDe(partida).split(' · ')[0]}</b><div class="partida"><div class="caja">${casete({pegatinas:pegatinasCinta(),hechas:partida.sonidos.length})}</div>${cuentas(partida,prefs.stamps)}
 <p role="status" id="lectura">${guardadoLocal?'Se guarda sola en este navegador.':'Este navegador no guarda. Descárgate una copia.'}</p></div>
 <div class="row">${mando('sacar','disquete','Guardar copia')}${mando('meter','subir','Abrir copia','cream')}${veranos?mando('archivadas','sol','Mis veranos','cream'):''}</div><input id="fichero" type="file" accept=".json,application/json" hidden>`)
 if(veranos)$('archivadas').onclick=()=>{verJulios();atras=copias}
 $('sacar').onclick=()=>descargarCopia(partida,prefs.stamps)
 $('meter').onclick=()=>$('fichero').click()
 $('fichero').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  const panelFichero=e.target
  let doc
  try{
   // Las tres carreras pueden incluir miles de muestras de la vuelta fantasma.
   if(file.size>1024*1024)throw Error()
   doc=leerCopia(await file.text(),{hallazgos,tasks,rutas,places})
  }catch{
   if(panelFichero.isConnected)$('lectura').textContent='Ese archivo no es una copia del juego. Tu partida sigue igual.'
   return
  }
  if(!panelFichero.isConnected)return
  const a=doc.aventura
  sheet('partida',`<h2>¿Cuál quieres?</h2><div class="dosPartidas"><section><h3>La tuya</h3><div class="caja">${casete(partida.sonidos.length)}</div>${cuentas(partida,prefs.stamps)}${mando('cancelarCopia','ok','Me la quedo','cream')}</section>
   <i>${picto('volver')}</i><section><h3>La copia</h3><div class="caja">${casete(a.sonidos.length)}</div>${cuentas(a,doc.stamps)}${mando('aceptarCopia','subir','Abrir esta')}</section></div>
   <p class="caption">Si abres la copia, la tuya se borra.</p>`,true)
  atras=copias
  $('cancelarCopia').onclick=copias
  $('aceptarCopia').onclick=()=>{
   cargarVerano(doc)
   toast('Partida recuperada',2.2)
  }
 }
}


function help(){
 sheet('help',`<h2>Cómo jugar</h2>${manual(prefs,mobile())}<div class="row">${mando('resume','play',started?'Seguir':'Jugar')}${mando('masOpciones','ajustes','Ajustes','cream')}${mando('source','libreta','Fuentes','cream')}<small class="version">6.40.0</small></div>`,true)
 $('masOpciones').onclick=()=>{opcionesBrisa.ajustar();atras=help}
 $('source').onclick=()=>{credits();atras=help}
 $('resume').onclick=()=>started?close():comenzar()
}
// La flecha blanca barre la pantalla igual que al entrar.
function salirAPortada(){
 cambiarEscena(()=>{
  guardarPos();historia=false;montar(false);exitCamera();resetActions();close();started=false
  document.body.classList.remove('playing');$('controls').hidden=true;$('title').hidden=false;if(suelta?.fuera)suelta.bici.visible=false
  audio.activar(false);toast('');refresh();actualizarHUD();resize();entrada.mostrar(true,false);tick(.001)
 },prefs.quieto||DEBUG&&location.search.includes('still'))
}
function credits(){
 sheet('sources','<h2>Fuentes</h2><div class="fuentes"><p>El trazado combina el '+link('https://visors.icgc.cat/fototeca/','vuelo 2005134 del ICGC')+' del 3 de julio, el '+link('https://www.flickr.com/photos/oele/387185793/','panel de recepción')+' del 21 de julio y el '+link('https://web.archive.org/web/20011220083705id_/http://ballena-alegre.com:80/ballena1/imagen/mapa.jpg','plano de servicios')+'. Las proporciones se apoyan en el '+link('https://dau.url.edu/bitstream/handle/20.500.14342/2714/Luna-Martich-MPIA.pdf?isAllowed=y&sequence=5','estudio de Ariana Luna Martich')+'.</p><p>El mapa incluye un mosaico adaptado de los fotogramas del ICGC. Se ha girado el plano para dejar el mar abajo. Hay errores de ajuste de varios metros. '+link('https://www.icgc.cat/es/Ayuda/Aviso-legal','Condiciones de uso')+'.</p><p>Las fotos de '+link('https://www.flickr.com/photos/oele/albums/72157594532391737/','oeleboele')+' y Joep van de Sanden se enlazan desde cada lugar. El archivo de la antigua web ayudó a identificar los alojamientos y sus plantas.</p><h3>Qué se ha interpretado</h3><p>Un campista recuerda el camino de tierra de N5, la flecha azul con letras blancas y los setos que separaban las parcelas de la avenida. La posición de los huecos bajo las copas está estimada. El perfil y la posición del poste se han estimado a partir de la '+link('https://www.flickr.com/photos/oele/387182465/','tablilla D de la foto 106')+'. El campista sitúa N1 frente al parque y recuerda el orden de N5 a N1. La correspondencia de N4, N3 y N2 con los ramales intermedios es una hipótesis. Se desconoce la numeración de las parcelas. De los '+roads.length+' trazados, '+roads.filter(r=>r.surface==='dudoso').length+' tienen firme incierto. Se han aproximado alturas, edificios, mobiliario, distribución interior, setos, pinos y vehículos.</p><p>Los personajes, las conversaciones, los juegos y los sonidos son originales. El camping se presenta con ambiente de verano aunque el día del vuelo muchas parcelas estaban vacías.</p></div>',true)
}
function arcade(){salirMesa=pesca(sheet,audio,{ganada:!!partida.estrellas,ganar(){partida.estrellas=true;save()}})}
function launch(){
 if(carrera)return pararRuta()
 if(stampCount()<tasks.length)return
 montar(false);resetActions();p.y=33;vel.y=0;ground=false;air=1;free=true;pitch=.47;zoom=8
 toast('Sombrilla abierta · Salta para aterrizar')
}
let posibles=[],elegida=null,banador=false,anteriorAgua=false
function vestir(b,manual=false){
 if(b===banador)return
 banador=b
 if(manual){
  audio.fx('wardrobe')
  toast(b?'Bañador y gafas · ¡Al agua!':'Lista para pasear',1.8)
  if(!prefs.quieto)$('cambio').animate([{opacity:0},{opacity:1,offset:.24},{opacity:0}],{duration:420})
 }
}
function cambiar(){
 if(!started||panel||mode||carrera)return
 if(swim||active?.type==='ladder'||active?.type==='slide')return toast('Sal del agua para cambiarte',1.8)
 if(!ground||active)return toast('Termina la acción para cambiarte',1.6)
 vestir(!banador,true)
}
function enCamino(){return ['route','ladder','slide','ride'].includes(active?.type)}
// Lo que el parque necesita saber del mundo y del mando.
const mandosParque={
 get mantiene(){return !!(keys.Space||keys.KeyW||keys.ArrowUp)&&!panel&&!mode},
 get lado(){return clamp((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.x,-1,1)},
 get anda(){return !!(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight)||hypot(stick.x,stick.y)>.2},
 get quieto(){return prefs.quieto},
 get marcas(){return partida.saltos||{}},
 suelo:(x,z)=>floorAt(x,z),
 choca:(q,y)=>resolve({x:q.x,z:q.z},floorAt(q.x,q.z)+y,.29),
 sonar:(id,o)=>audio.fx(id,o),
 polvo:q=>extras.parks.polvo(q),
 marca(id,cm){(partida.saltos??={})[id]=cm;extras.parks.ponerMarca(id,cm);save()}
}
function ponerMarcas(){for(const j of extras.parks.juegos)if(j.tipo==='columpio')extras.parks.ponerMarca(j.id,partida.saltos?.[j.id]||0)}
function usar(){
 if(active?.ride){if(!panel&&!mode)otraAccion(active);return}
 if(!enCamino())act()
}
function nombreAccion(e){
 if(!e)return ''
 if(e.type==='stageUp'&&posibles.length===1)return 'Subir al escenario'
 if(e.type==='water'&&e.fuente.id==='N5'&&historia&&!partida.gotasN5)return 'Escuchar la fuente'
 if(e.type==='sonarN5')return grabado(0)?'Repetir el timbre':montada?'Tocar el timbre':'Subir y grabar'
 if(e.type==='bell'&&grabado(2)&&historia&&!partida.automaticaN5)return 'Repetir la campanilla'
 if(e.type==='prize'&&sellado(e.stamp))return e.stamp===32?'Escuchar la concha':'Oler la piña'
 return e.label
}
function accionesCerca(){
 if(active||panel||mode||!ground||!started||equipoN5.activa||posibles.length<2)return
 const lista=posibles.slice()
 let cursor=Math.max(0,lista.indexOf(near))
 sheet('accionesCerca',`<h2>Aquí cerca</h2>${mobile()?'':`<div data-cab class="teclitas"><kbd>${familiar(prefs,'KeyZ')}</kbd><kbd>${familiar(prefs,'KeyE')}</kbd></div>`}<div class="listaCerca">${lista.map((e,i)=>`<button data-accion="${i}" aria-pressed="${i===cursor}"><i>${ilustrarAccion(e)}</i><span>${nombreAccion(e)}</span></button>`).join('')}</div>`)
 const botones=Array.from($('content').querySelectorAll('[data-accion]'))
 const enfocar=i=>{
  botones[cursor].setAttribute('aria-pressed','false')
  cursor=(i+lista.length)%lista.length
  botones[cursor].setAttribute('aria-pressed','true')
 }
 botones.forEach((b,i)=>{
  b.onfocus=()=>enfocar(i)
  b.onclick=()=>{close();elegida=lista[i];act(elegida)}
 })
 teclasCerca=e=>{
  const k=opcionesBrisa.tecla(e.code)
  if(!['KeyZ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE','Enter','Space'].includes(k))return false
  if(e.target===$('close')&&['Space','Enter'].includes(k))return false
  e.preventDefault()
  if(e.repeat)return true
  if(['KeyE','Enter','Space'].includes(k))botones[cursor].click()
  else{enfocar(cursor+(['ArrowUp','ArrowLeft'].includes(k)||e.shiftKey?-1:1));botones[cursor].focus();audio.fx('tap')}
  return true
 }
}
function elegir(){
 if(active||posibles.length<2)return
 elegida=posibles[(posibles.indexOf(near)+1)%posibles.length]
 proximity();audio.fx('tap')
}
// El trayecto en diagonal desde la entrada secundaria a las neveras
// puede rebasar el límite de una búsqueda. Se divide en el pasillo de cajas.
function rutaSuper(origen,meta){
 return camino(origen,[meta])||camino(origen,[mundoSuper(4.21,-.31),meta])
}
function irSuper(k,[x,z,a]){
 if(!dentroSuper(p.x,p.z)||active||!ground)return
 const meta=mundoSuper(x,z),ruta=rutaSuper(p,meta)
 if(!ruta){toast('Acércate un poco más por el pasillo.',2.4);return}
 const e={type:'pasilloSuper',seccion:k,frente:a-.04,
  label:k==='caja'?'Caja 2':(secciones[k]||rincones[k])[0],zoom:3.15,cam:.237}
 if(!ruta.length)return ejecutar(e)
 let largo=0,prev=[p.x,p.z]
 for(const q of ruta){largo+=hypot(q[0]-prev[0],q[1]-prev[1]);prev=q}
 active={type:'route',ruta,e,t:0,resta:largo,total:largo,duration:Infinity}
 vel.set(0,0,0);jumpWindow=0;now=0
}
function act(fijado){
 if(carrera)return
 if(!started||panel||mode||!ground||equipoN5.activa)return
 if(active){
  if(active.faena?.tipo==='partir'){if(pinones.golpear(active.faena))now=0;return}
  if(active.type==='alManillar'||active.type==='bell'||active.type==='route'&&active.e.type==='door'&&active.t<.65)return
  if(active.tocon||active.hamaca||active.bancoJonas||active.porche||active.sillaBar||active.cabana){levantarse();return}
  if(active.trago){if(pedirOtro(active.trago)){audio.fx('tap');now=0}return}
  if(active.lavado){if(pedirPompa(active.lavado)){audio.fx('tap');now=0}return}
  if(active.remojo){if(pedirCancion(active.remojo)){audio.fx('tap');now=0}return}
  if(active.barco){if(pedirBarco(active.barco)){audio.fx('tap');now=0}return}
  if(active.ride){bajarse(active);return}
  if(active.estreno)finMusica=true;resetActions();proximity();return
 }
 proximity()
 let e=fijado||near
 if(!e){salute=t;audio.fx('wave');return}
 if(fijado&&!posibles.includes(e)&&(e.historia||e.type!=='talk'))return
 elegida=null
 if(visita&&e.historia!==visita)visita=null
 if(nuevasAcciones(e))return
 if(montada)montar(false)
 if(e.type==='super'){irSuper(e.seccion,mercado.destino(e.seccion));return}
 if(e.type==='panelAgua'){
  sheet('panelAgua',`<h2>Antes de bañarte</h2><div class="normas">${[['ducha','Ducha'],['piscina','Bañador'],['nadar','Pequeña, a la derecha'],['tobogan','Tobogán, al fondo']].map(([p,n])=>`<span><i>${picto(p)}</i>${n}</span>`).join('')}</div><div class="row">${mando('cambiarPanel',banador?'ropa':'piscina',banador?'Ponerme la ropa':'Ponerme el bañador')}</div>`)
  $('cambiarPanel').onclick=()=>{close();vestir(!banador,true)}
  return
 }
 if(e.type==='buscarPiscina'){
  guide=8;now=0;toast('Sigue la valla hacia el escenario. Busca las duchas verdes.',4);return
 }
 if(e.type==='tablon'){
  const actividades=[[23,'parque','Juegos','Parque infantil','#fbd21a'],[22,'baile','Baile','Plaza de Poniente','#df3327'],[13,'playa','Playa','La Murtra','#1a4fa3']]
  sheet('tablon',`<h2>Hoy en el camping</h2><div class="corcho">${actividades.map(([id,p,nombre,lugar,color],i)=>`<button data-actividad="${id}" style="--c:${color};--g:${[-2.2,1.2,-1][i]}deg"><i>${picto(p)}</i><b>${nombre}</b><span>${lugar}</span></button>`).join('')}</div>`)
  for(const b of $('content').querySelectorAll('[data-actividad]'))b.onclick=()=>atlasPanel(Number(b.dataset.actividad))
  return
 }
 if(e.type==='deshacer'){
  sheet('deshacer',`<h2>¿Deshacer la cabaña?</h2><div class="row">${mando('siDeshacer','ok','Deshacer')}${mando('noDeshacer','volver','Dejarla','cream')}</div>`)
  $('siDeshacer').onclick=()=>{close();cabanas.deshacer(e.deshacer);now=0};$('noDeshacer').onclick=close
  return
 }
 if(e.type==='map')return atlasPanel(2)
 if(e.type==='cotejo')return comparar(e.num)
 if(e.type==='llamada')return llamar(sheet,audio,close,!!prefs.quieto||movimientoSistema.matches)
 if(e.type==='pc'){salirMesa=dibujar(sheet,audio,prefs,save);return}
 if(e.type==='billar'){salirMesa=billar(sheet,audio,prefs,save);return}
 if(e.type==='arcade')return arcade()
 if(e.type==='fut'){salirMesa=mesa(sheet,audio,prefs,save);return}
 if(e.type==='info')return info(e.lugar??closest.id)
 if(e.type==='photo')return openCamera(1)
 if(e.type==='tower'){toast('');collect(19);openCamera(4);return}
 if(e.type==='sign'){actualN=e.calle;focoPlaca=centroPlaca(actualN.placa);toast('');if(e.stamp)collect(e.stamp);openCamera(5);return}
 if(e.ride?.agua&&!banador)vestir(true,true)
 if(e.pasos){
  const pasos=e.pasos(p)
  if(e.type==='stageUp'&&listaCompleta()&&partida.fila?.salto)amigas.senal(true)
  if(e.type==='door'&&e.sale&&e.puerta.nombre==='Recepción'&&volverN5()){
   // Dejar atrás la jardinera antes de ofrecer el control de la vuelta.
   pasos.push([236.33,215.16])
   e={...e,vuelveN5:true}
  }
  const ruta=camino(p,pasos)
  if(!ruta){toast('Acércate un poco más por el lado libre.',1.8);return}
  if((['slide','subirSlide','ladder','shower'].includes(e.type)||e.type==='pasoPiscina'&&!e.salir)&&!banador)vestir(true,true)
  if(ruta.length){
   if(!['slide','subirSlide','ladder'].includes(e.type)||!banador)toast('')
   const largo=ruta.reduce((d,q,i)=>d+hypot(q[0]-(i?ruta[i-1][0]:p.x),q[1]-(i?ruta[i-1][1]:p.z)),0)
   active={type:'route',ruta,e,t:0,resta:largo,total:largo,duration:Infinity}
   vel.set(0,0,0);jumpWindow=0;now=0
   return
  }
 }
 ejecutar(e)
}
function ejecutar(e){
 if(e.usa){active=null;near=null;now=0;e.usa(vivo.M,e);return}
 if(e.type==='ping'){active=null;now=0;vivo.jugarPong(e.mesa);return}
 if(e.type==='petanca'){active=null;now=0;vivo.jugarPetanca(e.pista);return}
 if(e.type==='tenis'){
  keys={};drag=null;space=false;stick.x=stick.y=0;vel.set(0,0,0);orbitVel=jumpWindow=0
  active={...e,t:0,duration:Infinity,deporte:true}
  bearing=yaw=PI-pista[4];pitch=.23;cameraFloor.copy(p)
  partidos.empezar(active);now=0;return
 }
 if(e.poniente){
  active=null;now=0;vel.set(0,0,0)
  cartaBar(sheet,sabor=>{
   close()
   active={type:'merienda',sabor,t:0,duration:3.691,lookAt:PI,rumbo:PI-.631,cam:.235,zoom:2.53}
   audio.fx('merienda')
  })
  return
 }
 if(e.type==='pizzeria'){active=null;now=0;vel.set(0,0,0);vivo.M.pizza.pide();return}
 if(e.type==='pasilloSuper'){
  active=null;now=0;keys={};drag=null;space=false;stick.x=stick.y=0;vel.set(0,0,0)
  active=mercado.llegar(e);return
 }
 if(e.type==='self'){
  active={...e,t:0,duration:Infinity,deporte:true};servicio.iniciar(active);now=0;return
 }
 if(e.type==='pasoPiscina'){
  active=null;now=0;if(!e.salir&&guide===8)guide=0
  toast(e.salir?'Terraza de Poniente':'¡Al agua!',1.53);return
 }
 if(e.type==='marN5'){active=null;reunion();return}
 if(e.type==='bici'){
  active={type:'alManillar',duration:.798,t:0,desde:p.clone(),rumbo:rumboN5,cam:.22,zoom:3.74}
  return
 }
 if(e.type==='subirSlide')e=events.find(o=>o.type==='slide')
 if(['stageUp','stageDown','subirTrasera','bajarTrasera','mirador','bajarSlide','door'].includes(e.type)){
  if(e.type==='stageUp'&&listaCompleta()&&partida.fila?.salto)amigas.senal(true)
  if(e.type==='door'&&e.sale&&e.puerta.nombre==='Recepción'&&volverN5())mostrarGiro=true
 
  active=null;now=0;return
 }
 if(e.type==='cabana'){
  active=null;now=0;vel.set(0,0,0)
  if(!e.sitio)return
  const c=cabanas.levantar(e.sitio)
  active={type:'cabana',t:0,duration:2.75,pose:'pick',lookAt:atan2(c.x-p.x,c.z-p.z)}
  toast('Arrastra pinaza contra los palos',4.2);return
 }
 if(e.type==='pina'||e.type==='partir'){
  now=0;vel.set(0,0,0)
  if(!e.cual||hypot(e.cual.x-p.x,e.cual.z-p.z)>.7){active=null;return}
  const mira=atan2(e.cual.x-p.x,e.cual.z-p.z),parte=e.type==='partir'
  const zoom=(parte?1.62:2.2)*(camera.aspect<.82?parte?1.6:1.25:1),lado=parte?.95:.62
  // La cámara busca el lado desde el que se ven las manos sin un seto delante.
  const libre=r=>{let n=0;for(let d=.45;d<=zoom+.35;d+=.2){if(resolve({x:p.x-sin(r)*d,z:p.z-cos(r)*d},0,.2))break;n++}return n}
  let rumbo=mira+PI-lado,mejor=-1
  for(const g of [-lado,lado,-lado-.45,lado+.45,-.25,.25,-1.9,1.9]){const n=libre(mira+PI+g);if(n>mejor){mejor=n;rumbo=mira+PI+g}}
  active={type:e.type,x:e.x,z:e.z,t:0,duration:Infinity,pose:'aseo',lookAt:mira,faena:pinones.nueva(e,p),
   ojos:parte?.36:.74,cam:parte?.13:.2,zoom,rumbo}
  toast('');return
 }
 active={...e,t:0,duration:e.duration||2.24}
 if(e.type==='water'){
  active.trago=nuevoTrago(e.fuente,e.fuente.id==='N5'&&historia&&!partida.gotasN5)
  active.duration=Infinity;active.lookAt=haciaFuente(e.fuente);active.costado=costadoFuente(e.fuente,yaw);now=0;return
 }
 if(e.type==='wash'){active.lavado=nuevoLavado(e.lavabo);active.duration=Infinity;active.lookAt=e.rumbo;now=0;return}
 if(e.cabina){active.remojo=nuevoRemojo(e.cabina);active.duration=Infinity;now=0;return}
 if(e.type==='cadena'){active.barco=nuevoBarquito(e.inodoro);active.duration=Infinity;active.lookAt=e.rumbo;now=0;return}
 if(['seat','ride','slide','goal','ladder'].includes(e.type)){active.back=p.clone();active.back.yaw=bearing;if(e.type==='seat')active.duration=Infinity}
 if(e.type==='largo'){
  const c=cos(.062),s=sin(.062),u=(p.x-263.25)*c-(p.z-421.55)*s
  const transversal=clamp((p.x-263.25)*s+(p.z-421.55)*c,-5.45,5.45)
  const d=Math.abs(u)+11.62
  const retroceso=clamp(12.04-Math.abs(u),0,2.44),preparacion=.381+retroceso*.462
  Object.assign(active,{desde:p.clone(),d,preparacion,retroceso,duration:preparacion+(d+retroceso)/2.31+.486,rumbo:.062-e.lado*PI/2,cam:.143,zoom:3.83,
   metaX:263.25-e.lado*11.62*c+transversal*s,metaZ:421.55+e.lado*11.62*s+transversal*c})
 }
 if(e.ducha)extras.agua.llave(e.ducha)
 else if(e.type==='shower')extras.wc.mojar(5)
 if(e.type==='prize')active.pose='pick'
 if(e.type==='laundry')e.maquina.tambor.userData.resta=12
 if(e.type==='shower')active.pose='shower'
 if(e.type==='talk'&&e.historia){
  retener();visita=null;toast('');$('premio').hidden=true
  orbitVel=0;recentrar=-10
  active.duration=Infinity;active.pose='idle'
  active.lookAt=atan2(e.vecino.p.x-p.x,e.vecino.p.z-p.z)
  iniciarCharla(e.vecino)
  charla.abrir(e.historia,active)
  return
 }
 if(e.type==='talk'){
  toast(e.msg,4.7);active.pose='wave';active.duration=3
  active.vecino=e.vecino||friend
  iniciarVoces(active,e.msg||active.vecino?.say||'¡Hola!','¡Hola!')
  if(active.vecino)iniciarCharla(active.vecino)
 }
 else if(e.msg&&e.type!=='bell')toast(e.msg,2.1)
 else if(e.type==='bell'){toast('');audio.prepararToma(true)}
 if(!active.back&&e.type!=='dance'&&e.type!=='largo')active.lookAt=e.rumbo??atan2(e.x-p.x,e.z-p.z)
 if(e.type==='nudillos')active.lookAt=PI-ejeEscena
 if(e.coche)active.lookAt=atan2(e.coche.cx-p.x,e.coche.cz-p.z)
 const evento=({talk:'wave',atm:'atm',shower:'shower',laundry:'laundry',spa:'spa',ice:'ice',bar:'drink',meal:'meal',seat:'seat',prize:'prize',ladder:'ladder',ride:e.ride?.agua?null:'tap'}[e.type]??e.fx)
 if(evento){avisoSonoro(({door:'Puerta',splash:'Chapuzón',ball:'Patada al balón',shower:'Ducha',laundry:'Centrifugado',poolslide:'Agua del tobogán',tap:e.ride?.nombre||'Toque',dance:'La última verbena',talk:'Saludo'})[evento]||e.label)}
 if(evento&&e.type!=='talk')audio.fx(evento,{prize:e.prize,sale:e.sale,x:p.x,z:p.z})
 if(e.type==='dance'){
  if(listaCompleta()){
   prepararFila(partida,active)
   document.body.classList.toggle('enEscena',!!active.publico.length)
  }
  active.rumbo=-1.025;active.cam=.064;active.zoom=5.1
 }
 if(e.type==='bell'&&!prefs.first){active.rumbo=.405;active.zoom=2.19;active.cam=.247}
 if(e.type==='goal'){yaw=PI+.47;pitch=.087;zoom=3.87}
 if(e.ride)iniciarRecreo(active,camera.aspect)
 if(e.type==='seat'){
  if(e.tocon||e.hamaca||e.bancoJonas||e.porche||e.sillaBar||e.cabana){
   active.rumbo=e.seat[3]+PI+.77;active.cam=.247;active.zoom=2.57+clamp((.89-camera.aspect)*2.46,0,1.21)
   if(e.porche){active.rumbo=e.seat[3]+PI+e.lado*.243;active.cam=.123;active.zoom=camera.aspect<.82?2.36:2.86}
   if(e.sillaBar){active.rumbo=e.seat[3]+PI+.69;active.cam=.202;active.zoom=camera.aspect<.82?2.36:2.05}
   if(e.bancoJonas){active.rumbo=e.seat[3]+PI+.285;active.cam=.123}
   if(e.cabana){active.rumbo=e.seat[3]+PI+.06;active.cam=.07;active.zoom=camera.aspect<.82?4.1:3.3}
   if(e.hamaca){active.rumbo+=.34;active.cam=.334;active.zoom+=.25}
   if(prefs.quieto){yaw=active.rumbo;pitch=active.cam;zoom=active.zoom}
  }else{yaw=e.seat[3]+PI;pitch=.144;zoom=2.9}
 }
 now=0
}
function endAction(){
 let e=active
 if(e.type==='alManillar'){
  active=null;p.set(biciN5.x,floorAt(biciN5.x,biciN5.z),biciN5.z);yaw=bearing=rumboN5
  partida.bici=true
  if(foco===temasCinta[0])foco=null
  montar(true,true);guardarPos();save();return
 }
 if(e.ride?.agua){e.back=null;p.y=floorAt(p.x,p.z);swim=enAgua(p);pitch=.2;zoom=4.2}
 else  if(e.type==='ladder'){let [x,z]=e.lado(e.sale?.94:-.94);p.set(x,floorAt(x,z),z);e.back=null;swim=!e.sale}
 if(e.type==='ride'){p.y=floorAt(p.x,p.z);e.back=null}
 if(e.type==='largo'){p.x=e.metaX;p.z=e.metaZ;bearing=e.rumbo+PI;toast('¡Un largo! · '+Math.round(e.d)+' m',2.1)}
 if(e.type==='pizza')toast('¡Todavía está calentita!',2)
 if(e.coche)toast('¡Listo! Hasta se reflejan los pinos.',2)
 if(e.type==='goal'){audio.fx('win');toast('¡Gooooool!',2)}
 if(e.stamp){
  e.conSello=!prefs.stamps.includes(e.stamp)&&!grabado(e.stamp)&&['bell','slide','prize','ride'].includes(e.type)&&temasCinta.some(a=>a[0]===e.stamp)
  collect(e.stamp,e.conSello)
 }
 if(e.type==='talk'&&e.vecino)anotarVecino(e.vecino)
 if(e.type==='water'&&e.fuente.id==='N5'&&historia&&!partida.gotasN5){
  partida.gotasN5=true;save()
  premio('Un ritmo escondido','El agua de la fuente sonará con Mar.',picto('gota'))
  if(prefs.sound)audio.nota(2)
  if(volverN5()){yaw=bearing=-.466;pitch=.21;zoom=4.26}
 }
 if(e.type==='ride'&&!e.ride.agua){
  if(!grabado(23)){partida.parque=e.stamp;partida.juegoParque=e.ride.tipo}
  else{
   const otra=recordarJuego(partida,e.stamp,e.ride.tipo)
   if(otra){save();premio('Nueva toma del parque',otra+' · Editar cinta',picto('columpio'))}
  }
  grabar(23)
  if(!partida.fila?.salto&&zonaMar&&p.distanceToSquared(mar.posicion)<10)visita=zonaMar
 }
 else if((e.type==='bell'&&(!historia||partida.automaticaN5)||['slide','prize'].includes(e.type))&&e.stamp!==4)grabar(e.stamp)
 if(e.type==='prize'&&e.stamp===32&&!partida.fila?.ola&&zonaMar==='orilla')visita=zonaMar
 if(e.estreno)finMusica=true
 resetActions()
 if(e.type==='merienda')elegida=events.find(o=>o.type==='door'&&o.sale&&o.puerta.nombre==='Bar de Poniente')
 if(e.type==='nudillos')elegida=events.find(o=>o.type==='subirTrasera')
 if(e.coche)elegida=events.find(o=>o.coche&&o.coche!==e.coche)
}
function orientar(e,dt){
 if(e.rumbo==null||drag||Math.abs(orbitVel)>.1||e.libre)return
 const vista=e.rumbo+(e.type==='largo'?PI*(e.vuelta||0):0)
 yaw=angle(yaw,vista,1-exp(-dt*5.2))
 pitch=mix(pitch,e.cam??.129,1-exp(-dt*5.4))
 zoom=mix(zoom,e.zoom??(e.type==='door'?2.96:4.39),1-exp(-dt*5))
}
function avanzar(a,dt){
 const e=a.e,ox=p.x,oz=p.z,ob=bearing
 const subiendo=e.type==='mirador'||e.type==='subirSlide'
 let paso=e.trasera?1.52:e.vuelveN5?2.36:e.type==='door'?1.73:swim?1.69:p.y>.25?1.67:2.56
 let tramo=Math.min(a.resta,paso*dt*clamp(Math.min(a.t*5.9,a.resta*2.9+.3),.32,1))
 while(tramo>0&&a.ruta.length){
  const [x,z]=a.ruta[0],d=hypot(x-p.x,z-p.z),l=Math.min(tramo,d)
  const f=d<1e-6?1:l/d
  if(d>.018)bearing=angle(bearing,atan2(x-p.x,z-p.z),1-exp(-dt*13))
  p.x=mix(p.x,x,f);p.z=mix(p.z,z,f);p.y=floorAt(p.x,p.z)
  a.resta-=l;tramo-=l
  if(d<=l+.0001)a.ruta.shift()
 }
 motion.walked=hypot(p.x-ox,p.z-oz);motion.speed=motion.walked/(dt||1)
 motion.turn=atan2(sin(bearing-ob),cos(bearing-ob))/(dt||1)
 if(e.type==='bajarTrasera'&&a.resta<.49)bearing=angle(bearing,PI-ejeEscena,suave(1-a.resta/.49))
 if(!a.libre){
  if(e.type==='pasilloSuper'){
   a.rumbo=a.resta<1.04?e.frente:bearing;a.cam=.259;a.zoom=3.04;orientar(a,dt)
  }
  else if(e.vuelveN5&&a.resta<3.8){a.rumbo=.224;a.cam=.209;a.zoom=4.25;orientar(a,dt*.63)}
  else if(e.type==='marN5'){a.rumbo=-.99;a.cam=.171;a.zoom=3.63;orientar(a,dt*.69)}
  else if(e.type==='door'&&e.parcela&&!e.sale&&!e.parcela.tienda&&a.resta<.97){
   // La mirada recorre la cocina y termina en el testero, lejos del tabique.
   a.rumbo=e.rumbo+1.049*suave(1-a.resta/.97);a.cam=e.cam;a.zoom=2.65
   orientar(a,dt)
  }
  else if(e.type==='ride'){a.rumbo=bearing;a.cam=.25;orientar(a,dt*.35)}
  else if(subiendo&&p.z<434.19){a.rumbo=-1.382;a.cam=.21;orientar(a,dt*.6)}
  else orientar(e,dt)
 }
 if(e.type==='door'&&!a.abrir&&hypot(e.x-p.x,e.z-p.z)<.62){
  audio.fx('door',{sale:e.sale,inside:e.puerta.grupo});a.abrir=true
 }
 if(!a.ruta.length||a.resta<.0001){
  ejecutar(e);now=0
 }
 return 'idle'
}
const suave=k=>(k=clamp(k,0,1))*k*(3-2*k)
function levantarse(){
 if(active.salida==null){
  active.salida=clamp(active.t/.48,0,1)
  active.back.yaw=active.seat[3]
  active.libre=true
 }
}
// El trago lleva su propio reloj, compartido por el cuerpo, el agua y la cámara.
function beber(e,dt){
 const q=e.trago,[x,z]=puesto(e.fuente),k=1-exp(-dt*9)
 p.x=mix(p.x,x,k);p.z=mix(p.z,z,k);p.y=floorAt(p.x,p.z)
 const fin=avanzarTrago(q,dt,id=>{
  audio.fx(id,{x:p.x,z:p.z})
  if(id==='brota'){avisoSonoro('Agua de la fuente');now=0}
 })
 if(fin){endAction();return}
 if(q.oye>.3&&!e.oyendo){e.oyendo=true;toast('¿Oyes el ritmo de las gotas?',1.95)}
 return e.pose
}
// Lavarse las manos: igual, con el reloj de lavado.js.
function lavarse(e,dt){
 const q=e.lavado,[x,z]=e.pasos()[0],k=1-exp(-dt*9)
 p.x=mix(p.x,x,k);p.z=mix(p.z,z,k);p.y=floorAt(p.x,p.z)
 const fin=avanzarLavado(q,dt,id=>{
  audio.fx(id.replace(/\d$/,''),{x:p.x,z:p.z})
  if(id==='mana')avisoSonoro('Agua en el lavabo')
  else if(id==='soplo')avisoSonoro(aspecto.nombre+' sopla una pompa')
 })
 if(fin){endAction();return}
 return e.pose
}
// Y ducharse, con el de remojo.js: la lleva por el plato y le da la vuelta.
function remojarse(e,dt){
 const q=e.remojo,{o}=q,c=cos(o.a),s=sin(o.a),k=1-exp(-dt*11)
 const fin=avanzarRemojo(q,dt,id=>{
  audio.fx(id.replace(/\d$/,''),{x:p.x,z:p.z,...(/^canta/.test(id)&&{variante:+id.at(-1)})})
  if(id==='rocia')avisoSonoro('Agua de la ducha')
  else if(id==='canta0')avisoSonoro(aspecto.nombre+' canta la melodía de la torre')
 })
 p.x=mix(p.x,o.pared.x+q.x*c-q.z*s,k);p.z=mix(p.z,o.pared.z+q.z*c+q.x*s,k);p.y=mix(p.y,floorAt(p.x,p.z)+(q.z<o.plato-.1?.038:0),k)
 bearing=e.lookAt=angle(bearing,PI-o.a-q.delta,1-exp(-dt*(q.t<.5?10:34)))
 if(fin){endAction();return}
 return e.pose
}
// Y tirar de la cadena, con el de barquito.js.
function botar(e,dt){
 const q=e.barco,[x,z]=e.pasos()[0],k=1-exp(-dt*10)
 p.x=mix(p.x,x,k);p.z=mix(p.z,z,k);p.y=floorAt(p.x,p.z)
 const fin=avanzarBarquito(q,dt,id=>{
  audio.fx(id.replace(/\d$/,''),{x:p.x,z:p.z,...(/\d$/.test(id)&&{variante:+id.at(-1)})})
  if(id==='descarga')avisoSonoro('Agua de la cisterna')
  else if(id==='pito')avisoSonoro(aspecto.nombre+' silba un saludo marinero')
 })
 if(fin){endAction();return}
 return e.pose
}
function runAction(dt){
 if(!active)return
 let e=active
 e.t+=dt
 if(e.type==='vivo')return e.motor.avanzar(dt,e)||'idle'
 if(e.type==='self')return servicio.avanzar(dt,e)||'idle'
 if(e.deporte){motorDe(e).avanzar(dt,e);return 'idle'}
 if(e.type==='route')return avanzar(e,dt)
 if(e.trago)return beber(e,dt)
 if(e.lavado)return lavarse(e,dt)
 if(e.remojo)return remojarse(e,dt)
 if(e.barco)return botar(e,dt)
 if(e.t>=e.duration){endAction();return}
 if(e.coche){
  e.agarre=suave(e.t/.48)*suave((e.duration-e.t)/.47)
  e.lookAt=atan2(e.coche.cx+1.12*cos((e.t-.45)*2.63)*cos(e.coche.angulo)-p.x,e.coche.cz-p.z)
 }
 if(e.type==='merienda'){
  e.tComida=Math.max(0,e.t-1.446)
  e.lookAt=PI+2.231*suave((e.t-1.323)/.669)
  e.rumbo=PI-.631-.292*suave((e.t-.846)/1.07)
  if(e.tComida&&!e.probar){e.probar=true;audio.fx(e.sabor===2?'ice':'drink')}
  if(!prefs.quieto)orientar(e,dt)
  return e.tComida?(e.sabor===2?'ice':'drink'):'idle'
 }
 if(e.type==='pizza'){
  e.tComida=Math.max(0,e.t-1.62)
  e.lookAt=PI/2-2.116*suave((e.t-1.17)/.66)
  if(!e.sonando){audio.fx('pizza');e.sonando=true}
  orientar(e,dt)
  return e.tComida?'ice':'idle'
 }
 const f=e.t/e.duration
 orientar(e,dt)
 if(e.type==='largo'){
  const q=trayectoriaLargo(e)/e.d,ox=p.x,oz=p.z,ob=bearing
  p.x=mix(e.desde.x,e.metaX,q);p.z=mix(e.desde.z,e.metaZ,q)
  e.resta=(1-q)*e.d
  motion.walked=hypot(p.x-ox,p.z-oz);motion.speed=motion.walked/(dt||1)
  if(e.impulso>.54&&!e.empujada){audio.fx('splash');e.empujada=true}
  if(e.vuelta>.33&&!e.tocaBorde){audio.fx('splash');e.tocaBorde=true}
  bearing=angle(bearing,e.rumbo+PI*e.vuelta,1-exp(-dt*16))
  motion.turn=atan2(sin(bearing-ob),cos(bearing-ob))/Math.max(dt,.001)
  if(e.vuelta&&!e.libre&&!drag&&!prefs.first)yaw=angle(yaw,e.rumbo+PI*e.vuelta,1-exp(-dt*7))
  return 'idle'
 }
 if(e.type==='alManillar'){
  const q=suave((f-.28)/.72)
  p.x=mix(e.desde.x,biciN5.x,q);p.z=mix(e.desde.z,biciN5.z,q)
  bearing=angle(bearing,rumboN5,1-exp(-dt*17))
  suelta.S.roll=-.085*(1-suave((f-.25)/.45))
  return 'idle'
 }
 if(e.type==='bell'&&e.t>=tiempos.campana&&!e.tocado){
  audio.fx('bell');avisoSonoro('Campanilla de recepción');e.tocado=true;life.campers.campana=0
  if(historia&&!partida.automaticaN5){
   retener();equipoN5.toma(2,true)
  }
 }
 if(e.type==='bell'&&!equipoN5.activa&&e.t>1.94&&!e.refran){e.refran=true;audio.recogerNota()}
 if(e.type==='bell'&&e.t>1.17){
  // Dejar sitio a la mano cuando vuelve a la altura de la cadera.
  const dx=.258*(suave((e.t-1.17)/.54)-suave((e.t-1.17-dt)/.54))
  p.x-=dx;motion.walked=dx;motion.speed=dx/Math.max(.001,dt)
  if(dx>.0001)return 'walk'
 }
 if(e.type==='seat'){
  if(e.tocon||e.hamaca||e.bancoJonas||e.porche||e.sillaBar||e.cabana){
   if(e.salida!=null){
    e.salida-=dt/.32
    if(e.salida<=0){resetActions();now=0;return 'idle'}
   }
   if(e.t>1.04)e.libre=true
   const f=suave(e.salida??clamp(e.t/.48,0,1))
   motion.seatMix=f
   p.set(mix(e.back.x,e.seat[0],f),mix(e.back.y,e.seat[1],f),mix(e.back.z,e.seat[2],f))
   if(e.salida==null)bearing=angle(e.back.yaw,e.seat[3],suave(Math.min(1,e.t/.31)))
  }else{p.set(...e.seat);bearing=e.seat[3]}
  return 'sit'
 }
 if(e.type==='dance'){
  
  escucharFila(e,audio)
  e.rumbo=-1.025+(prefs.quieto?0:.21)*sin(.79*e.t)
  e.zoom=(listaCompleta()?(camera.aspect<.65?5.4:3.74):4.97)+(prefs.quieto?0:.61)*cos(1.71*e.t)
  bearing=angle(bearing,PI-1.025+sin(Math.min(e.t,6.82)*PI/.614)*.62*(1-suave((e.t-6.57)/.311)),1-exp(-dt*9));return 'play'}
 if(e.type==='ladder'){
  const alpha=e.sale?f:1-f,h=suave((alpha-.17)/.58)
  const r=-.36-.58*suave(1-alpha/.26)+.44*suave((alpha-.48)/.25)+.86*suave((alpha-.73)/.27)
  const [x,z]=e.lado(r),[xx,zz]=e.lado(1)
  const w=suave(f*4),a=atan2(xx-e.x,zz-e.z)
  bearing=angle(e.back.yaw,a,w)
  let ox=p.x,oz=p.z
  p.set(mix(e.back.x,x,w),mix(-.675,.155,h)+.052*sin(PI*h),mix(e.back.z,z,w))
  e.borde=r
  swim=alpha<.117
  if(!e.sale&&swim&&!e.wet){audio.fx('splash');motion.land=.65;e.wet=true}
  if(alpha>.74||swim){motion.walked=hypot(p.x-ox,p.z-oz);motion.speed=motion.walked/(dt||1);return 'idle'}
  motion.climbPhase=(h*1.5+.25)%1;motion.climbStep=.257
  return 'climb'
 }
 if(e.ride){
  const q=avanzarRecreo(e,dt,mandosParque)
  if(q.cancela){resetActions();proximity();return}
  if(q.pose==='idle'||q.pose==='balance'){motion.walked=hypot(q.x-p.x,q.z-p.z);motion.speed=motion.walked/(dt||1)}
  p.set(q.x,q.y,q.z);bearing=q.yaw
  motion.swing=q.vaiven??q.swing??0;motion.seatMix=q.seatMix;motion.climbPhase=q.climbPhase;motion.climbStep=q.climbStep
  if(q.golpe)motion.land=q.golpe
  else if(q.aterriza&&!e.enArena){e.enArena=true;motion.land=.73}
  if(q.fin){
   if(e.hecho){endAction();if(q.repetir){const otra=events.find(o=>o.ride===e.ride);if(otra)act(otra)}}
   else{e.back=null;p.y=floorAt(p.x,p.z);resetActions()}
   proximity();return
  }
  return q.pose
 }
 if(e.type==='goal'){p.set(555.22,.102,43.658);bearing=PI+.16;return 'kick'}
 if(e.type==='talk'&&e.historia){
  e.marTiempo=e.juntas?(e.marTiempo||0)+dt:0
  if(e.retrato)mirarObjetivo(p,e.vecino.p,e.retrato)
  e.lookAt=e.retrato?.anahi??(e.juntas?0:atan2(e.vecino.p.x-p.x,e.vecino.p.z-p.z))
  return 'idle'
 }
 if(e.type==='talk'){
  leerVoces(e,e.t)
  const b=e.vecino
  if(b){
   e.lookAt=atan2(b.p.x-p.x,b.p.z-p.z)
  }
  if(e.t>1.16)return 'idle'
 }
 return e.pose||'wave'
}
function itinerario(dest){
 if(!dest||carrera||free)return dest
 // La playa está vallada. Guiar al hueco más próximo al recorrido,
 // y cambiar de objetivo al cruzar el umbral, sin colocar hitos en el cerco.
 if(dest===puertaAgua&&!swim){
  if(p.x>251&&p.z<409&&p.x<296&&!dentroAgua(p.x,p.z))return {x:248,z:407.02,nombre:'Hacia la terraza'}
  return {...puertaAgua,nombre:'Entrada de las piscinas'}
 }
 if(!swim&&dentroAgua(dest.x,dest.z)!==dentroAgua(p.x,p.z)){
  const entra=dentroAgua(dest.x,dest.z)
  if(entra&&p.z<409&&p.x>251&&p.x<296)return {x:248,z:407.02,nombre:'Hacia la terraza'}
  return {...puertaAgua,nombre:entra?'Entrada de las piscinas':'Salida por las duchas'}
 }
 if(swim&&pool(p.x,p.z)){
  let escalera=near?.type==='ladder'&&near.sale?near:null
  if(!escalera){
   let d=Infinity
   for(const e of events)if(e.type==='ladder'&&e.sale&&e.destino===vaso(p.x,p.z)){
    const dist=hypot(e.x-p.x,e.z-p.z)
    if(dist<d){escalera=e;d=dist}
   }
  }
  if(escalera)return {x:escalera.x,z:escalera.z,nombre:'Sal por la escalerilla'}
 }
 const haciaMar=dest.z>460&&p.z<456.18,haciaTierra=dest.z<451&&p.z>455.47
 if(haciaMar||haciaTierra){
  let x=0,l=Infinity
  for(let u of [153.4,220,289.5,387,457,547]){
   let d=hypot(u-p.x,455.8-p.z)+hypot(u-dest.x,455.8-dest.z)
   if(d<l){l=d;x=u}
  }
  return {x,z:haciaMar?457:454.5,nombre:haciaMar?'Paso a la playa':'Paso al camping'}
 }
 return dest
}
function targetForGuide(){let id=guide;if(!guide||carrera)return itinerario(objetivo())
 let a=goals[id]
 if(a)return itinerario(a)
 let q=here(id)
 return itinerario({x:q.eye[0],z:q.eye[1]})
}
function proximity(){
 let closestDistance=1e6,o=closest,chosen=null,score=999
 for(let b of places){
 if(b.id===41&&(p.x>mostradorPizza.x||p.z>226.1))continue
 let d=hypot(b.x-p.x,b.z-p.z)
 if(b.id===selected&&hypot(b.eye[0]-p.x,b.eye[1]-p.z)<4.4)d=0;
 if(d<closestDistance){closestDistance=d;o=b}}
 const alojamiento=alojamientoEn(p.x,p.z,.64)
 if(alojamiento)o=here(idBungalo[alojamiento.fila])
 const zona=calleEn(p.x,p.z,()=>lotesN.find(l=>contiene(l,p.x,p.z))?.calleN)
 let sector
 if(p.x>237&&p.x<243&&p.z>217.93&&p.z<=220.67){sector='Animación';o=here(41)}
 else if(p.x>237&&p.x<243&&p.z>220.67&&p.z<225.46)o=here(41)
 else if(p.x>168&&p.x<189.38&&p.z>178.69&&p.z<182.69)o=here(27)
 else if(enCiber(p.x,p.z))o=here(38)
 else if(enSala(p.x,p.z))o=here(37)
 else if(enPatio(p.x,p.z)&&!(selected===38&&hypot(p.x-193.4,p.z-189.279)<3.15)&&!(selected===37&&hypot(p.x-191.8,p.z-178.7)<3.6))o=here(39)
 else if(dentroSuper(p.x,p.z))o=here(3)
 else if(dentroSelf(p.x,p.z))o=here(33)
 else if(dentroBar(p.x,p.z))o=here(36)
 else if(cercaBarPlaza(p.x,p.z))o=here(47)
 if(dentroAgua(p.x,p.z)){
  if(p.x>286&&p.x<304&&p.z>=414&&p.z<443)o=here(31)
  else{
   o=here(8)
   if(hypot(p.x-309,p.z-440.34)<4.03)sector='Jacuzzi'
   else if(p.x<246.9&&p.x>237.36&&p.z>416&&p.z<425.1)sector='Piscina pequeña'
   else if(p.x>306&&p.z>413&&p.z<439)sector='Piscina de la isla'
   else if(p.x>250&&p.x<277.6&&p.z>414&&p.z<429)sector='Piscina grande'
  }
 }else if(p.x>279&&p.x<291&&p.z>399&&p.z<405.45){o=here(8);sector='Aparcabicis'}
 if(o!==closest||zona!==zonaN||sector!==sectorPiscina){closest=o;updateLocation(zona,sector)}
 if(!active)pinones.buscar(p)
 claro.sitio=!active&&ground&&started&&!montada&&!swim?cabanas.sitio(p,bearing):null
 if(claro.sitio){claro.x=claro.sitio.x;claro.z=claro.sitio.z}
 const pinazaCerca=started&&!mode&&!active&&(montada||!swim&&!carrera&&pinaza.litros(p.x,p.z,.7)>12)
 if($('pierna').hidden===pinazaCerca){$('pierna').hidden=!pinazaCerca;if(!pinazaCerca)arrastrar=false}
 posibles=[]
 for(let e of events){
 if((e.parcela||e.sillaBar)&&(Math.abs(e.x-p.x)>e.r||Math.abs(e.z-p.z)>e.r))continue
 let d=hypot(e.x-p.x,e.z-p.z)
 if(d>e.r&&!(e.type==='water'&&e.fuente.id==='N5'&&historia&&juntos(partida)&&!partida.gotasN5&&d<5.35)||e.permite&&!e.permite(p))continue
 if(e.type==='stageUp'&&p.z<397.8&&d>3.44)continue
 if(e.type==='door'&&e.puerta.grupo.startsWith('wc')&&p.y>1.18)continue
 if(e.type==='wash'&&Math.abs(e.lavabo.base-p.y)>.13)continue
 if(e.type==='ride'&&p.z>399&&p.x<237&&d>4.1)continue
 if(e.type==='ride'&&p.y>.25||e.type==='wash'&&p.y<0)continue
 if(e.type==='ladder'&&d>2.7){
   const [u,v]=e.lado(e.sale?-.9:.9)
   if((p.x-e.x)*(u-e.x)+(p.z-e.z)*(v-e.z)<.14)continue
 }
 let rank=(e.type==='bici'&&!historia&&foco!==temasCinta[0]?1:e.prio??0)+d/e.r+(e.type==='tower'?.55:0)+(['seat','wash'].includes(e.type)?.25:0)
 if(e.type==='door'&&e.puerta.nombre==='Recepción'&&historia&&(!e.sale&&!grabado(2)||e.sale&&grabado(2)))rank-=2.2
 if(e.type==='door'&&e.sale&&e.puerta.nombre==='Recepción'&&historia&&grabado(2))rank-=1.4
 if(e.type==='door'&&!e.sale&&e.puerta.grupo==='recepcion'&&d>4.5&&volverN5()&&cos(yaw-atan2(e.x-p.x,e.z-p.z))<.5)continue
 if(e.type==='bell'&&historia&&!grabado(2))rank-=2
 if(e.type==='sonarN5'&&grabado(0))rank+=2.7
 if(e.type==='water'&&e.fuente.id==='N5'&&historia&&!partida.gotasN5)rank-=2.45
 if(e.type==='ride'&&d<(e.ride.radio??1))rank-=.4
 if(e.type==='ladder'&&d>3.32)rank+=.35
 if(e.type==='door'&&e.sale&&d>1.17)rank+=.37
 if(['door','ride','stageUp'].includes(e.type)&&d>1.9)rank+=.127*(1-cos(yaw-atan2(e.x-p.x,e.z-p.z)))
 if(e.type==='ride'&&d>1.1)rank+=.114*(1-cos(yaw-atan2(e.x-p.x,e.z-p.z)))
 // Quien propone un plan manda sobre lo que tiene al lado, pero no de espaldas.
 if(e.delante&&d>1.35)rank+=3.4*suave((.45-cos(yaw-atan2(e.x-p.x,e.z-p.z)))/.6)
 if(e.type==='door'&&Math.abs(d)<1.02)rank-=.17
 if(e.type==='door'&&e.sale&&cos(yaw-e.rumbo)>.66)rank-=1.23
 if(e.type==='door'&&e.sale&&e.puerta.nombre==='Autoservicio'&&cos(yaw-e.rumbo)<.31)rank+=1.38
 e.rank=rank;posibles.push(e)
 if(rank<score){score=rank;chosen=e}
 }
 posibles.sort((a,b)=>a.rank-b.rank)
 const tipos=new Set()
 posibles=posibles.filter(e=>{
  if(!['wash','shower'].includes(e.type))return true
  if(tipos.has(e.type))return false
  tipos.add(e.type);return true
 })
 ofrecerCharlas()
 if(!posibles.includes(elegida)&&(elegida?.historia||!friend||elegida?.vecino!==friend))elegida=null
 if(elegida)chosen=elegida
 if(friend&&!friend.orden&&!carrera&&!deFila(friend.i)){
   const hablar={type:'talk',vecino:friend,x:friend.p.x,z:friend.p.z,label:'Hablar con '+nombres[friend.i],msg:friend.say,fx:'talk'}
   posibles.push(hablar)
   if(elegida?.type==='talk'&&!elegida.historia)elegida=hablar
   if(!chosen||elegida===hablar)chosen=hablar
 }
 const visitaCerca=visita&&posibles.find(o=>o.historia===visita)
 if(!elegida&&visitaCerca)chosen=visitaCerca
 if(!chosen)chosen=posibles.find(o=>o.historia)
 if(montada&&avisarBici()&&!chosen&&!active)chosen={type:'sonarN5',label:'Grabar el timbre'}
 if(!chosen&&!montada)chosen=mercado.sigue(p)
 if(!chosen&&closestDistance<9)chosen={type:'info',label:'Ver historia'}
 // Con las manos ocupadas en un plan sólo se ofrece lo suyo.
 if(vivo?.M.absorto){posibles=posibles.filter(e=>e.type==='vivo');chosen=posibles[0]||null}
 near=chosen
 if(carrera){near=chosen=null;posibles=[]}
 let label=active?titulo(active):nombreAccion(chosen)
 const guiado=enCamino()
 if(!ground&&!guiado)label=null
 if(prefs.libre&&!active&&chosen?.type==='info')label=null
 $('acciones').hidden=!label
 $('act').hidden=!label||guiado
 const gesto=active?.trago||active?.lavado||active?.remojo||active?.barco||active?.faena
 $('act').setAttribute('aria-pressed',!!(gesto?.otro||gesto?.otra))
 $('otra').hidden=!!active||posibles.length<2
 if(!$('otra').hidden){
  const n=posibles.length
  if($('otra').lastElementChild.textContent!==String(n)){
   $('otra').lastElementChild.textContent=n
   $('otra').setAttribute('aria-label','Elegir entre '+n+' acciones')
  }
 }
 $('acciones').classList.toggle('trayecto',guiado)
 $('cancelarTrayecto').hidden=!guiado
 $('ciclos').classList.toggle('guardada',guiado||swim||!!active&&!montada)
 if(guiado&&$('cancelarTrayecto').lastElementChild.textContent!==label)$('cancelarTrayecto').lastElementChild.textContent=label
 if(label&&!guiado){
  const i=gesto?active.type:active?'x':chosen.type+'-'+(chosen.type==='vivo'?pictoAccion(chosen):chosen.pin)+'-'+(chosen.calle?.codigo||chosen.ride?.id)
  if(iconoPrevio!==i){iconoPrevio=i;$('miniAccion').innerHTML=gesto?ilustrarGesto(active):active?picto('cerrar'):ilustrarAccion(chosen)}
  for(const [b,k] of [['act',familiar(prefs,'KeyE')],['otra',familiar(prefs,'KeyZ')]]){
   const el=$(b).querySelector('kbd')
   if(el.textContent!==k)el.textContent=k
  }
 }
 if(active?.type==='route')$('fase').style.setProperty('--avance',Math.round(100*(1-active.resta/active.total))+'%')
 else $('fase').style.removeProperty('--avance')
 let sub=active?fase(active):''
 ayudaParque(active,prefs,mobile())
 $('fase').hidden=!sub
 if(sub&&!active?.ride&&$('fase').textContent!==sub)$('fase').textContent=sub
 if(label&&!guiado&&$('act').lastElementChild.textContent!==label){
  $('act').lastElementChild.textContent=label
  girar($('act'),prefs)
 }
 let dest=active?null:targetForGuide()
 if(dest&&!carrera&&chosen&&hypot(chosen.x-dest.x,chosen.z-dest.z)<.88&&hypot(p.x-dest.x,p.z-dest.z)<chosen.r)dest=null
 $('goal').hidden=!dest
 $('goal').classList.toggle('memoriaN5',!!dest?.memoria)
 if(dest){
 let dx=dest.x-p.x,dz=dest.z-p.z,d=hypot(dx,dz)
 apuntarMeta(yaw-atan2(dx,dz),dest.nombre||task(guide)?.[1]||here(guide)?.title,dest.cuenta||(dest.memoria?'':Math.round(d)+' m'))
 if(d<2.1&&!carrera&&guide&&!dest.nombre)guide=0
 }
 cart.mini(p,yaw,dest?.memoria?null:dest,prefs.orientado,partida.bici&&suelta.fuera?suelta.S:null)
}
function jump(){
 if(active?.ride){
  if(!panel&&!mode)jugar(active)
  return
 }
 if(enCamino())return
 if(montada){space=true;conduce.salta();return}
 if(!started||panel||mode)return
 if(active)resetActions()
 if(free){free=false;space=false;return}
 space=true
 // Al encadenar saltos se acepta el toque antes de aterrizar, sin alargar la flexión en tierra.
 jumpWindow=ground?.155:.211
 if((!ground&&gap<.103)||swim)takeOff()
}
function takeOff(){
 vel.y=swim?6.65:7.94;ground=false;gap=.16;air=0;jumpWindow=0
 audio.fx(swim?'splash':'jump')
 swim=false
}
function walk(dt){
 if(active?.deporte)return runAction(dt)
 if(montada)return pedalear(dt)
 let x=(keys.KeyA?1:0)-(keys.KeyD?1:0),z=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
 const stickLen=hypot(stick.x,stick.y),analog=clamp((stickLen-.128)/.872,0,1)
 if(analog>0){x-=stick.x*analog/stickLen;z-=stick.y*analog/stickLen}
 const keyTurn=(keys.ArrowLeft||keys.KeyQ?1:0)-(keys.ArrowRight?1:0)
 orbitVel=mix(orbitVel,2.24*keyTurn,1-exp(-dt*(keyTurn?14:22)))
 if(keyTurn)recentrar=-10
 yaw+=dt*orbitVel
 if(juntoAMar.activo&&!mode){
  const u=juntoAMar.guiar(p,dt,active||!ground||free||swim||hypot(x,z)>.008||keyTurn||drag)
  if(u){
   yaw=angle(yaw,-2.496+.67*suave((juntoAMar.avance-3)/7),1-exp(-dt*3.4))
   x=sin(u.rumbo-yaw)*u.paso;z=cos(u.rumbo-yaw)*u.paso
  }
 }
 let sigue=0
 if(carrerilla.t<carrerilla.dura){
  if(hypot(x,z)>.008||active||swim||jumpWindow>0||suelta.fuera===false)carrerilla.t=9
  else{if(ground)carrerilla.t+=dt;sigue=1-(carrerilla.t/carrerilla.dura)**1.6;const f=.35+.65*sigue;x=sin(carrerilla.rumbo-yaw)*f;z=cos(carrerilla.rumbo-yaw)*f}
 }
 const length=hypot(x,z),moving=length>.008
 if(moving&&t-salute<1.53&&hypot(vel.x,vel.z)<.043)salute=-10
 if(moving&&active&&(active.t>.16||active.type==='wave'||active.pose==='drink'||active.pose==='water'||active.pose==='ice'||active.type==='seat')&&!['slide','ride','dance','goal','route','ladder','self'].includes(active.type))resetActions()
 if(active){
  let pose=runAction(dt)
  if(pose){
   vel.set(0,0,0)
   if(active?.lookAt!=null)bearing=angle(bearing,active.lookAt,1-exp(-dt*12))
   return pose
  }
  if(motion.land)return 'idle'
 }
 if(jumpWindow>0&&ground&&jumpWindow<=.091)takeOff()
 jumpWindow=jumpWindow>0&&ground?Math.max(.001,jumpWindow-dt):Math.max(0,jumpWindow-dt)
 const slow=keys.KeyX,arrastra=arrastrando()
 const sprint=keys.ShiftLeft||keys.ShiftRight
 const pace=arrastra?1.5-.62*pierna.estado.carga:slow?1.12:sprint?5.75:analog>0?2.45+3.3*clamp((analog-.68)/.32,0,1)**1.4:2.13
 const limit=swim?2.67:free?12.4:glide?6.7:sigue?Math.max(1.1,carrerilla.v*sigue):Math.min(pace,vivo?.tope??99)
 const direc=atan2(x,z)+yaw
 const inclinacion=ground&&moving&&!swim?rasanteEn(p.x,p.z,sin(direc),cos(direc)):0
 const salidaBici=1-.78*(1-suave((t-bajada)/.168))
 const magnitude=salidaBici*limit*(1-clamp(inclinacion*1.35,-.054,.101))/Math.max(1,length)
 move.set((x*cos(yaw)+z*sin(yaw))*magnitude,0,(z*cos(yaw)-x*sin(yaw))*magnitude)
 const want=atan2(move.x,move.z)
 motion.avanza=moving;motion.destino=want
 if(moving&&pitch<-.17&&!drag)pitch=mix(pitch,.16,1-exp(-dt*2))
 let ox=p.x,oz=p.z,ob=bearing,oldSpeed=hypot(vel.x,vel.z)
 let skid=0,steps=Math.max(1,Math.ceil(dt*100)),h=dt/steps
 for(let i=0;i<steps;i++){
  const easing=ground?(swim?5.5:15):glide?6:9
  const speed=hypot(vel.x,vel.z)
  const reverse=move.x*vel.x+move.z*vel.z<-.115
  const braking=!moving||reverse||speed>limit+.35
  let heading=moving?atan2(sin(want-bearing),cos(want-bearing)):0
  // Sólo en el empate exacto de 180° elegir el costado que deja espacio
  // al pie libre. El módulo angular y la velocidad de avance son idénticos.
  if(ground&&!swim&&Math.abs(heading)>PI-1e-8)heading=PI*player.ladoGiro()
  // Al invertir la marcha, primero se apoya el pie y luego sale
  // el cuerpo en la nueva dirección. Se conserva el control en diagonal.
  const aimSpeed=ground&&!swim?1-.94*suave((Math.abs(heading)-.56)/2.14):1
  const moveX=move.x*aimSpeed,moveZ=move.z*aimSpeed
  const dv=hypot(moveX-vel.x,moveZ-vel.z)
  const accel=ground?(swim?6.9:braking?32:22.3):glide?22:14
  const blend=Math.min(1-exp(-h*easing*(braking&&!swim?1.54:1)),h*accel/Math.max(.0001,dv))
  if(ground&&braking&&!swim)skid=Math.max(skid,clamp((speed-2.36)/3,0,1))
  vel.x=mix(vel.x,moveX,blend);vel.z=mix(vel.z,moveZ,blend)
  if(!moving&&hypot(vel.x,vel.z)<.043){vel.x=0;vel.z=0}
  if(moving){
   const angularLimit=(swim?7.4:ground?15.7:11.2)*h
   bearing+=clamp(heading*(1-exp(-h*(swim?9.8:18))),-angularLimit,angularLimit)
  }
  let px=p.x,pz=p.z
  p.x+=h*vel.x;p.z+=h*vel.z
  if(resolve(p,Math.max(0,p.y))){
   // Quitar solo la componente bloqueada. El resto de la velocidad
   // sigue la pared, sin acumular empuje contra un obstáculo.
   let nx=p.x-px-h*vel.x,nz=p.z-pz-h*vel.z
   let den=nx*nx+nz*nz
   if(den>1e-12){
    let inward=Math.min(0,(nx*vel.x+nz*vel.z)/den)
    vel.x-=nx*inward;vel.z-=nz*inward
   }
  }
  let f=floorAt(p.x,p.z)
  if(f>p.y+.285&&(p.y>-.285||enBajada(p.x,p.z))){
   if(floorAt(px,p.z)<=p.y+.285){p.x=px;vel.x=0}
   else if(floorAt(p.x,pz)<=p.y+.285){p.z=pz;vel.z=0}
   else{p.x=px;p.z=pz;vel.x=vel.z=0}
   f=floorAt(p.x,p.z)
  }
  if(ground&&!swim&&p.y-f>.066&&p.y-f<=.4&&!enAgua(p,f))motion.bordillo=p.y-f
  if(ground&&f<p.y-.4){ground=false;vel.y=-.3;gap=0}
  if(!ground){
   gap+=h;air+=h
   glide=free||space&&vel.y<0&&air>.28
   const gravity=vel.y>0&&!space?28:21.1
   const next=free?-1.35:Math.max(glide?-1.61:-24,vel.y-gravity*h)
   const tope=vel.y>0?topeSalto(p.x,p.z):Infinity
   const antes=p.y
   p.y+=.5*(vel.y+next)*h;vel.y=next
   if(antes<=tope&&p.y>tope){p.y=tope;vel.y=0}
   motion.alturaLibre=Math.max(0,p.y-f)
   if(p.y<=f&&vel.y<=0){
    motion.llegada=glide?'planeo':air<.32?'borde':hypot(vel.x,vel.z)>3?'carrera':'salto'
    // Respetar el toque anticipado una vez, en el primer fotograma de suelo.
    if(jumpWindow>0&&!enAgua(p,f))jumpWindow=.001
    motion.land=clamp((-vel.y-.95)/7.75,.084,1)
    vel.y=0;air=0;glide=false;free=false;ground=true
    if(enAgua(p,f))audio.fx('splash')
   }
  }
  if(ground){p.y=f;gap=0;swim=enAgua(p,f)}
 }
 if(dt>0){
  // La velocidad de animación se mide después de resolver el paso.
  motion.walked=Math.min(hypot(p.x-ox,p.z-oz),dt*Math.max(limit,oldSpeed)+.004)
  motion.speed=motion.walked/dt
  motion.turn=atan2(sin(bearing-ob),cos(bearing-ob))/dt
  motion.accel=clamp((hypot(vel.x,vel.z)-oldSpeed)/dt,-30,30)
  motion.skid=skid
  motion.gaze=clamp(motion.turn*.046,-.55,.55)
 }
 return glide?'glide':'idle'
}
// Mantener X, o el botón, estira la pierna si hay pinaza a los pies.
function arrastrando(){
 return !!(keys.KeyX||arrastrar)&&started&&!mode&&!active&&!carrera&&ground&&!swim&&!montada&&pinaza.litros(p.x,p.z,.7)>(pierna.estado.activa?1.2:5)
}
function rozar(litros){
 if(t-ultimoRoce<.36)return
 ultimoRoce=t;audio.fx('skid',{surface:'pinaza'})
 const {x,zPie}=pierna.estado
 if(!prefs.quieto)tracks.soltar(x,zPie,bearing,clamp(.18+litros*.05,.2,.8))
}
// Elige un lado con sitio para la cámara. Al terminar el saludo, el
// encuadre vuelve al ángulo del jugador sin modificar la dirección de marcha.
function iniciarCharla(b){
 if(prefs.first&&!active?.historia||swim||b.wet)return
 planoCharla=planoDos(p,b,yaw,camera.aspect,active?.historia)
 anguloCharla=planoCharla.angulo;interlocutor=b
}
function elegirGesto(i){
 gesto=i;posando=t
 for(const [j,b] of $('gestos').querySelectorAll('[data-gesto]').entries()){
  b.setAttribute('aria-pressed',String(j===i))
  if(j===i)b.scrollIntoView({block:'nearest',inline:'center'})
 }
}
function exitCamera(){
 mode=0;document.body.classList.remove('shooting');$('photo').hidden=true;$('controls').hidden=!started;auto=false;keys={};space=false;viewLen=zoom
 if(camera.view?.enabled)camera.clearViewOffset()
}
const radioLibreN5=1.072
function distanciaPlaca(aspecto){
 return Math.min(4,Math.max(.88,.96/aspecto))
}
function openCamera(n){
 $('discoFoto').hidden=!partida.fin
 if(carrera)return pararRuta()
 if(montada)montar(false)
 if(!started)return
 ritmo.restaurar()
 document.body.classList.remove('desplegar');document.body.classList.add('shooting');$('photo').hidden=false;$('controls').hidden=true
 keys={};space=false
 toast('');mode=n;camPitch=pitch;camYaw=yaw;lens=56;orbit=6;auto=false;camY=1.42
 $('gestos').hidden=mode!==2
 $('estiloFoto').hidden=mode!==2||banador
 if(mode===2&&!banador)estiloAnahi($('estiloFoto'))
 if(mode===2){
  camPitch=.082;camYaw=bearing+PI-.378;orbit=3.09;lens=42;elegirGesto(gesto)
 }
 if(mode===3){camPitch=.88;orbit=49}
 if(mode===4){camPitch=.094;orbit=32.4;camYaw=-.21;auto=true;camY=12.4;lens=54}
 if(mode===5){camPitch=.081;orbit=distanciaPlaca(camera.aspect);camYaw=-PI-actualN.placa.angulo-.14;camY=actualN.placa.alto-.033;lens=42}
 $('angle').querySelector('span').textContent=['','A pie','Retrato','Aérea','La torre',actualN.codigo][n]
 $('angle').querySelector('i').innerHTML=picto(['','mirar','gente','avioneta','torre','calle'][n])
 subeFoto=marcoFoto(prefs.formato).sube;encuadrarFoto()
}
// El visor rodea justo lo que se guarda y, en libre, lo que dejan a la vista los mandos
let subeFoto=0,apartaFoto=0
function encuadrarFoto(){
 if(!mode)return
 const f=document.querySelector('.finder'),n=prefs.formato||0;let {x,y,w,h}=marcoFoto(n)
 if(!n){
  const a=$('opFoto').getBoundingClientRect(),b=document.querySelector('.disparador').getBoundingClientRect(),pie=matchMedia('(max-width:900px) and (orientation:portrait)').matches
  x=pie?14:innerWidth-a.left+16;y=pie?a.bottom+15:a.top;w=innerWidth-2*x;h=b.top-17-y
 }
 f.classList.toggle('formato',n>0)
 Object.assign(f.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 document.body.style.setProperty('--mandosFoto',Math.round(innerHeight-document.querySelector('.disparador').getBoundingClientRect().top)+'px')
}
function fov(n){
 if(camera.fov!==n){camera.fov=n;camera.updateProjectionMatrix()}
}
function adjust(s){
 if(!mode)zoom=clamp(zoom+s*.63,1.35,9.5)
 else if(mode===1)lens=clamp(lens+s*5,18,89)
 else orbit=clamp(orbit*Math.pow(1.13,s),[1,1,Math.max(1.26,Math.min(2.7,.927/camera.aspect)),8,4.6,.47][mode],[10,10,14,137,64,7][mode])
}
function photoCam(dt){
 let target=eye.copy(p)
 // Con el recorte apaisado y el móvil de pie, la cámara sube y se aparta para que quepa la cara
 const marco=marcoFoto(prefs.formato),paso=prefs.quieto?1:1-Math.exp(-dt*12)
 apartaFoto=mix(apartaFoto,mode===2&&!swim?clamp((.62-marco.h/innerHeight)/.3,0,1):0,paso);subeFoto=Math.abs(subeFoto-marco.sube)<.4?marco.sube:mix(subeFoto,marco.sube,paso)
 if(subeFoto)camera.setViewOffset(innerWidth,innerHeight,0,subeFoto,innerWidth,innerHeight)
 else if(camera.view?.enabled)camera.clearViewOffset()
 target.y+=swim?1.39:1.04
 if(mode===2){
  const cerca=clamp((3.09-orbit)/1.84,0,1)
  target.y=p.y+(swim?1.41:.847)+(swim?.02:.369)*cerca-(banador&&!swim?.038:0)+.29*apartaFoto*(1-cerca)
 }
 if(mode===4){target.set(188.5,camY,158.3)
  if(auto){camYaw+=dt*.214;camPitch=.062+.33*(1-cos(camYaw))*.5}
 }
 if(mode===5)target.set(focoPlaca.x,camY,focoPlaca.z)
 if(mode===3){target.y=0;camPitch=clamp(camPitch,.18,1.525)}
 if(mode===1){target.y=p.y+(swim?2.16:1.479)}
 if(keys.ArrowLeft)camYaw+=dt*1.52
 if(keys.ArrowRight)camYaw-=dt*1.52
 if(keys.ArrowUp)camPitch-=dt*1.05
 if(keys.ArrowDown)camPitch+=dt*1.05
 camPitch=clamp(camPitch,-1.34,1.5)
 direction.set(sin(camYaw)*cos(camPitch),-sin(camPitch),cos(camYaw)*cos(camPitch))
 if(mode===1){camera.position.copy(target);target.add(direction)}
 else{
  // Mantener la lectura de la tablilla al girar junto al seto incluso en vertical.
  const distancia=mode===5?Math.min(radioLibreN5,orbit):orbit*(1+.45*apartaFoto)
  camera.position.copy(target).addScaledVector(direction,-distancia)
  camera.position.y=Math.max(.31,camera.position.y)
 }
 if(mode===2&&p.y<techo(p.x,p.z))camera.position.y=Math.min(camera.position.y,techo(p.x,p.z),techo(camera.position.x,camera.position.z))
 camera.lookAt(target)
 player.root.visible=mode===2||mode===3
 fov(mode===5&&orbit>radioLibreN5?Math.min(104,360/PI*Math.atan(Math.tan(lens*PI/360)*orbit/radioLibreN5)):lens)
}
// En los aseos la lente va derecha de seguir a Anahí al plano del gesto, y al revés:
// mezclar los dos puntos de mira haría pasar el rayo por el marco de una puerta.
const relevo={t:1,dura:1,toma:false,p:new T.Vector3(),q:new T.Quaternion(),fov:50,f:new T.Quaternion(),antes:{p:new T.Vector3(),q:new T.Quaternion(),fov:50}}
function position(dt){
 situar(dt)
 const r=relevo,u=r.antes,toma=!!(active?.remojo||active?.lavado)&&!prefs.first
 if(toma!==r.toma){
  r.toma=toma;r.dura=toma?.86:.62
  r.t=prefs.quieto||prefs.first||u.p.distanceToSquared(camera.position)>9?1:0
  r.p.copy(u.p);r.q.copy(u.q);r.fov=u.fov
 }
 if(r.t<1){
  r.t=Math.min(1,r.t+dt/r.dura)
  const k=suave(r.t)
  camera.position.lerpVectors(r.p,camera.position,k)
  camera.quaternion.slerpQuaternions(r.q,r.f.copy(camera.quaternion),k)
  fov(mix(r.fov,camera.fov,k));player.root.visible=true
 }
 u.p.copy(camera.position);u.q.copy(camera.quaternion);u.fov=camera.fov
}
function situar(dt){
 lenteMeta.set(0,0)
 if(creador.visible)return creador.camara(dt)
 player.root.visible=true
 if(!started)return entrada.camara()
 extras.parks.despejar(null)
 if(mode)return photoCam(dt)
 let ride=active?.type==='ride'||active?.type==='slide'
 const interior=dentroParcela(p.x,p.z)
 let first=(prefs.first||interior&&p.y<interior.y+2.15)&&!juntoAMar.auto&&active?.type!=='self'&&!active?.historia&&!ensayando()&&!montada&&!ride&&active?.type!=='ladder'&&active?.type!=='seat'&&active?.type!=='dance'&&!active?.trago&&!active?.lavado&&!active?.remojo&&!active?.barco
 const factor=1-exp(-8*dt),rushing=clamp((motion.speed-2.22)/3.53,0,1)
 const dirigir=montada&&!drag&&prefs.sigue&&!prefs.quieto&&t-ultimoArrastre>1.12&&!equipoN5.activa
 const retraso=seguimiento.girar(dt,motion.turn,motion.speed,!dirigir)
 const ahead=first||ride||active||prefs.quieto?0:montada?Math.min(.109,.87/Math.max(1,motion.speed)):Math.min(.174,.86/Math.max(.5,motion.speed))
 const baja=seguimiento.salto(dt,!first&&!ride&&!active&&(!ground||montada&&conduce.B.aire)&&!swim&&!glide&&!prefs.quieto?clamp(p.y-floorAt(p.x,p.z),0,1.22):0)
 leadX=mix(leadX,ahead*vel.x,factor);leadZ=mix(leadZ,ahead*vel.z,factor)
 extraFov=mix(extraFov,first||prefs.quieto?0:rushing*3.64+(glide?1.09:0)+brio*6.5,1-exp(-5*dt))
 cameraFloor.x=p.x;cameraFloor.z=p.z
 cameraFloor.y=mix(cameraFloor.y,p.y,1-exp(-(ground?14:11)*dt))
 let low=swim&&!ride
 eye.copy(cameraFloor)
 eyeLine=mix(eyeLine,montada?1.16:low?1.56:glide?1.34:active?.ojos??(active?.type==='seat'?.55:.93),1-exp(-dt*12))
 eye.y+=first?(low?1.68:1.366):eyeLine-baja
 if(!first){
  // El punto que se mira va por delante, pero nunca al otro lado de una pared.
  const l=hypot(leadX,leadZ);let k=1
  if(l>.12){boomTarget.set(eye.x+leadX*(1+.25/l),eye.y,eye.z+leadZ*(1+.25/l));k=clamp((boom(eye,boomTarget,.16)-.25)/l,0,1)}
  eye.x+=leadX*k+cos(yaw)*seguimiento.lateral;eye.z+=leadZ*k-sin(yaw)*seguimiento.lateral
 }
 if(active?.type==='bell'&&!first&&!active.libre){
  const k=suave(active.t/.41)
  eye.x+=.144*k;eye.z-=.066*k;eye.y+=.18*k
 }
 if(ride)eye.y=p.y+.74
 if(active?.ride){
  const q=active.muestra
  const factor=suave(active.t/.6)*suave((active.duration-active.t)/.6)
  eye.y+=factor*((q?.foco??.74)-.74)
  if(q?.centro&&!active.libre){
   const f=factor*(prefs.quieto?.88:.51)*(q.centroPeso??1)
   eye.x=mix(eye.x,q.centro.x,f);eye.z=mix(eye.z,q.centro.z,f)
   eye.y=mix(eye.y,q.centro.y,f)
  }
  if(q?.palo)extras.parks.despejar(p,false,true)
 }
 if(active?.type==='dance'&&listaCompleta()){
  const w=.5*suave(active.t/.44)
  eye.x=mix(eye.x,mar.posicion.x,w);eye.z=mix(eye.z,mar.posicion.z,w)
 }
 if(ensayando()&&marAqui){
  eye.x=(p.x+mar.posicion.x)*.5;eye.z=(p.z+mar.posicion.z)*.5;eye.y=p.y+.57
 }
 if(active?.type==='merienda'&&!first&&!active.libre){
  const k=suave(active.t/.364)*suave((active.duration-active.t)/.527)
  eye.z-=.652*k;eye.y+=.362*k;eye.x+=.081*k
 }
 if(active?.type==='pizza'&&!first&&!active.libre){
  // Mirar desde el lado libre del porche, con la entrega centrada entre ambos.
  const k=suave(active.t/.422)*suave((active.duration-active.t)/.513)
  eye.x+=.542*k;eye.y+=.177*k;eye.z+=.049*k
 }
 if(active?.coche&&!first&&!active.libre){
  // Con la cámara centrada en el pasillo, el coche de enfrente queda fuera del brazo de cámara.
  eye.z+=active.coche.lado*.506*(active.agarre||0)
 }
 if(eye.y<.59)eye.y=.59
 let heading=yaw-retraso,up=pitch,largo=zoom
 brio=mix(brio,montada&&!first&&!active&&!drag&&!prefs.quieto?clamp((motion.speed-5.6)/6,0,1):0,1-exp(-dt*(montada?2.6:5)))
 if(brio>.001){up-=(.075+.10*Math.max(0,pitch-.1))*brio;largo*=1-.115*brio}
 if(ensayando()&&marAqui){
  const radio=hypot(mar.posicion.x-p.x,mar.posicion.z-p.z)
  heading=-.99
  largo=Math.max(3.21,(radio+1.19)/(1.12*camera.aspect));up=.155
 }
 if(juntoAMar.activo&&!first&&!active){
  const q=mar.posicion,d=p.distanceTo(q),peso=1-suave((d-2)/2.68)
  eye.x=mix(eye.x,(q.x+p.x)*.5,peso);eye.z=mix(eye.z,(q.z+p.z)*.5,peso)
  eye.y=mix(eye.y,p.y+.851,peso)
  largo=mix(largo,Math.max(3.57,(d+1.236)/camera.aspect),peso)
  up=mix(up,.155,peso)
 }
 let medioAlto=0,mezclaCharla=0
 if(interlocutor){
  const sigue=active?.type==='talk'&&active.vecino===interlocutor&&!first&&!active.libre
  if(sigue&&(drag||Math.abs(orbitVel)>.16))active.libre=true
  encuentro=mix(encuentro,sigue&&!active.libre?1:0,1-exp(-dt*(sigue?6.26:9.25)))
  if(!sigue&&encuentro<.006){interlocutor=null;encuentro=0}
  else{
   const q=interlocutor.p,d=p.distanceTo(q),f=suave(encuentro)
   if(planoCharla.aspecto!==camera.aspect){
    planoCharla=planoDos(p,interlocutor,yaw,camera.aspect,active?.historia,planoCharla.lado)
    anguloCharla=planoCharla.angulo
   }
   const enc=planoCharla
   heading=angle(yaw,anguloCharla,f);up=mix(pitch,enc.alto,f)
   eye.x=mix(eye.x,(q.x+p.x)/2,f);eye.z=mix(eye.z,(q.z+p.z)/2,f)
   eye.y=mix(eye.y,enc.foco,f)
   largo=mix(zoom,enc.largo,f)
   medioAlto=enc.medioAlto;mezclaCharla=f
   if(active?.historia){
    const mirar=suave((active.marTiempo||0)/.88)
    mezclaCharla*=1-mirar
    if(mirar){
     const desvio=Math.abs(q.x-p.x)<.58?(q.z>p.z?-.73:.73):0
     heading=angle(heading,desvio,mirar);up=mix(up,.078,mirar)
     eye.y=mix(eye.y,.888,mirar)
     largo=mix(largo,Math.max(3.28,(d+1.42)/(1.05*camera.aspect)),mirar)
    }
   }
  }
 }
 if(active?.retrato){
  const v=active.retrato,k=suave(v.t/.93),pos=planoPostal(p,mar.posicion,camera.aspect)
  heading=angle(heading,pos.angulo,k)
  eye.x=mix(eye.x,pos.x,k);eye.z=mix(eye.z,pos.z,k);eye.y=mix(eye.y,pos.y,k)
  up=mix(up,.063,k);largo=mix(largo,pos.largo,k)
  medioAlto=Math.tan(pos.fov*PI/360)*pos.largo;mezclaCharla=k
 }
 const v=vistaFuente
 const plano=active?.trago||active?.lavado||active?.remojo||active?.barco
 if(plano){
  if(drag||Math.abs(orbitVel)>.16)active.libre=true
  Object.assign(v,active.trago?planoFuente(active.trago,camera.aspect,active.costado):active.remojo?planoRemojo(active.remojo,camera.aspect,prefs.quieto):active.barco?planoBarco(active.barco,camera.aspect,prefs.quieto):planoLavado(active.lavado,camera.aspect,prefs.quieto))
  // Con poco movimiento, o al venir de primera persona, se corta al plano.
  // La cadena se ve desde la pared, al otro lado de ella: ahí se corta siempre.
  const corte=prefs.quieto||prefs.first||!active.trago,k=corte?+(plano.foco>0):plano.foco
  v.corta=!!active.barco
  v.libre=active.libre?v.corta?0:mix(v.libre,0,1-exp(-dt*7)):1;v.peso=k*v.libre
 }else v.peso=prefs.quieto||v.corta||relevo.toma||v.peso<.004?0:v.peso*exp(-dt*6)
 const bebiendo=first?0:v.peso
 if(bebiendo){
  heading=angle(heading,v.rumbo,bebiendo);up=mix(up,v.alto,bebiendo);largo=mix(largo,v.largo,bebiendo)
  eye.x=mix(eye.x,v.x,bebiendo);eye.y=mix(eye.y,v.y,bebiendo);eye.z=mix(eye.z,v.z,bebiendo)
 }
 if(equipoN5.activa&&enRecepcion(p)&&!first&&!equipoN5.duo){
  eye.x=246.278;eye.y=1.04;eye.z=215.038
  heading=.669;up=.177;largo=2.41
 }
 if(!first&&!ride&&active?.type!=='dance'&&!interlocutor){
  const altura=topeSalto(p.x,p.z)
  const frente=topeSalto(p.x+sin(heading)*1.32,p.z+cos(heading)*1.32)
  const entrada=seguimiento.umbral(dt,altura!==Infinity,frente!==Infinity,active?.e?.type==='door')
  largo=mix(largo,Math.min(largo,camera.aspect<.76?2.96:2.55),entrada)
 }
 const fuera=topeSalto(p.x,p.z)===Infinity&&!first&&!active&&!ride&&!interlocutor&&!equipoN5.activa&&!swim&&!free&&ground
 const evita=fuera&&up>-.04&&up<.69&&largo>2.1&&!drag&&t-ultimoArrastre>.38
 up=seguimiento.despejar(dt,p,eye,heading,up,largo,montada?.195:.147,!evita||prefs.quieto)
 const pasillo=!first&&!ride&&!interlocutor&&!montada&&!swim&&!equipoN5.activa&&
  (!active||active?.e?.type==='door'||active?.type==='seat'||active?.type==='bar'||active?.cabina&&active.libre)
 const libre=drag||Math.abs(orbitVel)>.16||t-ultimoArrastre<.51||active?.libre||prefs.quieto
 const ajuste=seguimiento.hombro(dt,eye,heading,up,largo,!pasillo||libre||up<-.04||up>.68)
 if(pasillo&&!prefs.quieto)heading+=ajuste
 // Delante de un mostrador, la cámara sube y se hace un poco a un lado: si no, la cabeza de quien juega tapa a quien atiende.
 const atiende=vivo?.M?.pizza;asomado=mix(asomado,pasillo&&!active&&!drag&&t-ultimoArrastre>5&&atiende?.asoma||0,1-exp(-dt*2.4))
 if(asomado>.002&&!first){const s=asomado*atiende.lado*(camera.aspect<1?.10:.30);up=mix(up,Math.max(up,.35),asomado);eye.x-=cos(heading)*s;eye.z+=sin(heading)*s}
 if(ride&&active.ride?.casa&&!active.libre&&!prefs.quieto){
  const ventana=active.back?.ventana||0
  eye.y+=ventana*.152
  largo+=.19*ventana
 }
 direction.set(sin(heading)*cos(up),-sin(up),cos(heading)*cos(up))
 if(first){
 camera.position.copy(eye);camera.lookAt(eye.add(direction));player.root.visible=false;fov(interior?(camera.aspect<.82?91:77):69);return
 }
 // Levantar la mirada sobre el pretil al descender. La cámara sigue
 // admitiendo giro y primera persona para inspeccionar la puerta de cerca.
 const escalones=enBajada(p.x,p.z)
 if(escalones){
  const k=suave((.16-cameraFloor.y)/1.08)
  up=Math.max(up,.26+.36*k)
  largo=Math.min(largo,3.54)
  direction.set(sin(heading)*cos(up),-sin(up),cos(heading)*cos(up))
 }
 boomTarget.copy(eye).addScaledVector(direction,-largo)
 boomTarget.y=Math.max(boomTarget.y,.31+cota(boomTarget.x,boomTarget.z))
 const enTorre=p.x>=292&&p.x<298.24&&p.z>431.62&&p.z<437.69&&p.y>.31
 // Al tirar de la cadena la lente no sale de la cabina: la hoja entreabierta no la frena.
 const sinBarrera=!!active?.barco||escalones&&cos(heading+ejeEscena)<.06&&sin(heading+ejeEscena)<.04||ride||active?.type==='dance'||enTorre&&(boomTarget.x>p.x-.47&&boomTarget.z>p.z-.2||active?.type==='route')
 const alcance=eye.distanceTo(boomTarget)
 const raso=!sinBarrera&&!first&&!active&&!ride&&!interlocutor&&!equipoN5.activa&&!free&&cubierta(p.x,p.z)===Infinity
 let duro=sinBarrera?alcance:Math.min(boom(eye,boomTarget,.14,raso?2:0),limiteDintel(eye,boomTarget))
 // Un pilar que pasa por delante no mueve la cámara. Si se queda tapando, se pone delante de él.
 if(raso){const pilar=boom(eye,boomTarget,.05,1);pilarDelante=clamp(pilarDelante+(pilar<duro-.1?dt:-dt*3),0,.8);if(pilarDelante>.55)duro=Math.min(duro,pilar)}
 const max=raso?tejado(eye,heading,up,Math.min(duro,alcance)):duro
 viewLen=seguimiento.distancia(dt,viewLen,max,!fuera,duro<alcance-.001&&duro<=max,heading,eye,boomTarget,vel,fuera&&!sinBarrera)
 camera.position.lerpVectors(eye,boomTarget,Math.min(1,viewLen/Math.max(.01,boomTarget.distanceTo(eye))))
 // Al salir, la lente no puede quedarse detrás de la cocina o de la lona.
 if(pasillo&&!interior&&dentroParcela(camera.position.x,camera.position.z)){
  camera.position.copy(p);camera.position.y+=1.331
  camera.lookAt(eye.copy(camera.position).add(direction))
  player.root.visible=false;fov(camera.aspect<.82?89:73);return
 }
 const buzo=active?.ride?.agua&&active.muestra?.bajoAgua||0
 if(buzo>.35){
  // La lente bucea con ella: ni sale del agua ni atraviesa el gresite.
  const q=active.muestra,c=q.y+.55,sx=sin(heading),sz=cos(heading)
  eye.set(p.x+.5*sx,c-.08,p.z+.5*sz)
  camera.position.set(p.x-2.5*sx,Math.min(NIVEL-.28,c+.95),p.z-2.5*sz)
  for(let i=0;i<12&&!['0.3,0','-0.3,0','0,0.3','0,-0.3'].every(q=>{const [a,b]=q.split(',');return vaso(camera.position.x+ +a,camera.position.z+ +b)===1});i++)camera.position.lerp(eye,.12)
 }
 document.body.classList.toggle('buceando',camera.position.y<NIVEL&&vaso(camera.position.x,camera.position.z)>0)
 let squeeze=buzo>.35?0:clamp((1.57-viewLen)/.47,0,1)*(1-bebiendo)
 camera.position.y+=.36*squeeze;eye.y+=.36*squeeze
 const alto=techo(p.x,p.z)
 if(p.y<alto&&alto<Infinity)camera.position.y=Math.min(camera.position.y,alto,techo(camera.position.x,camera.position.z))
 const tope=pasillo?.79:1.14
 if(viewLen<tope&&!interlocutor&&bebiendo<.35)player.root.visible=false
 // Contra una pared la lente se arrima: antes de taparlo todo, quien juega se va deshaciendo.
 if(interlocutor)lenteMeta.set(.5,.9);else if(!bebiendo&&buzo<=.35)lenteMeta.set(tope+.05,tope+.52)
 if(fuera&&player.root.visible)extras.parks.despejar(p,montada)
 if(pitch<-.08&&!ride&&!active?.historia){
 const goal=move.copy(camera.position).addScaledVector(direction,viewLen)
 goal.y=Math.min(goal.y,eye.y+viewLen*.237)
 camera.lookAt(eye.lerp(goal,clamp((-pitch-.08)/.17,0,1)));fov(63+extraFov)
 }else{
  camera.lookAt(eye)
  const vertical=clamp(1.35-camera.aspect*1.53,0,1)
  const amplitud=ensayando()&&marAqui?Math.max(62,2*Math.atan(1.68/Math.max(.4,viewLen*camera.aspect))*180/PI):62
  const anchoToma=equipoN5.activa&&!equipoN5.duo&&enRecepcion(p)?19*vertical:0
  const lenteDoble=2*Math.atan(medioAlto/Math.max(.32,viewLen))*180/PI
  const rescate=pasillo&&!prefs.quieto?clamp((Math.min(largo,3.8)-viewLen)*9.4,0,22):0
  fov(Math.min(98,mix(mix(amplitud+anchoToma+extraFov+rescate,clamp(lenteDoble,active?.retrato?42:52,94),mezclaCharla),bebiendo?abrirLente(v,viewLen):62,bebiendo)))
 }
}
function snapshot(){
 const encargo=paseo.postal(partida,bolsa,p,save)
 ritmo.restaurar()
 const marco=marcoFoto(prefs.formato),cuadro=revelarCuadro(renderer,scene,camera,marco)
 audio.fx('pic')
 // Un bicho bien cogido va al cuaderno; lo demás, a la postal.
 if(vivo.foto(cuadro,marco))return toast('')
 ensenarCopia(postal(cuadro,prefs,mode===4?'La torre':mode===5?actualN.codigo:closest.title,partida,corte(partida).sonidos))
 toast('¡Postal lista!',1.7,true)
}
// La copia recién hecha se asoma un momento y se va a la mochila
let copiaRecien
function ensenarCopia(papel){
 copiaRecien?.remove()
 const mini=copiaRecien=document.createElement('canvas'),k=Math.min(1,1000/Math.max(papel.width,papel.height)),c=mini.getContext('2d')
 mini.width=papel.width*k;mini.height=papel.height*k;c.imageSmoothingQuality='high';c.drawImage(papel,0,0,mini.width,mini.height)
 mini.className='copiaRecien';mini.setAttribute('aria-hidden','true');$('photo').parentElement.append(mini);setTimeout(()=>mini.remove(),1950)
}
function resize(){
 // La portada se mueve poco: admite más definición para que el cartel sea nítido.
 const w=innerWidth,h=innerHeight,cartel=!started&&tour<0||panel==='menu',[tope,area]=cartel?[2.2,3.3e6]:prefs.eco?[1,750000]:[1.64,2950000]
 const r=Math.min(tope,devicePixelRatio||1.25,Math.sqrt(area/(w*h)))
 const factor=ritmo?.factor??1
 // Evita invalidar los dos búferes al volver a aplicar el mismo tamaño.
 if(renderer.getPixelRatio()!==r*factor||renderer.domElement.width!==Math.floor(w*r*factor)||renderer.domElement.height!==Math.floor(h*r*factor))
  renderer.setDrawingBufferSize(w,h,r*factor)
 if(mode===5&&camera.aspect!==w/h)orbit=clamp(orbit*distanciaPlaca(w/h)/distanciaPlaca(camera.aspect),.47,7)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 if(panel&&panel!=='menu')fondo?.pintar()
 if(mapUI)requestAnimationFrame(mapUI.draw)
}
function toggleV(){prefs.first=!prefs.first;save();toast(prefs.first?'Primera persona':'Vista de paseo',1.33)}
function pintarAltavoz(){
 const b=$('sonidoCinta')
 if(!b)return
 b.innerHTML=picto(prefs.sound?'sonido':'mudo')
 b.setAttribute('aria-label','Sonido')
 b.setAttribute('aria-pressed',String(!!prefs.sound))
 b.title=prefs.sound?'Silenciar · B':'Activar sonido · B'
 b.onclick=sound
}
function sound(){audio.interruptor();$('altavozFin')?.dispatchEvent(new Event('actualizar'))}
function light(){if(historia)partida.luzManual=true;nocturno.pide(false);dusk=1-dusk;guardarPos();refresh();if(started)audio.ir(p.x,p.z,dusk)}
function back(){
 if(panel)volverAtras()
 else if(carrera)pararRuta()
 else if(mode)exitCamera()
 else if(active?.ride)bajarse(active)
 else if(active)resetActions()
 else if(juntoAMar.activo)juntoAMar.fin()
 else abrirMenu()
}
import {abrirArchivo} from './archivo.js'
import {crearExtra} from './extras.js'
import {POSTURAS} from './vivo/gente/posturas.js'
import {FIGURANTES,figurante} from './vivo/gente/figurantes.js'
import {perro,RAZAS} from './vivo/bichos/perro.js'
let teclaArchivo
// Una foto del camping desde cualquier sitio, sin Anahí ni nada del juego por medio
function tomaVista(cv,ojo,mira,fov,luz){
 const [x,y,z]=ojo,center=new V(x,floorAt(x,z),z)
 const saved=camera.clone(),seen=player.root.visible,sh=shadow.visible
 player.root.visible=false;shadow.visible=false;feet.forEach(o=>o.visible=false);tracks.ocultar();shade.ocultar();apoyoBici.ocultar()
 camera.position.set(x,y,z);camera.lookAt(...mira);camera.aspect=cv.width/cv.height;camera.fov=fov;camera.updateProjectionMatrix()
 extras.update(t,.016,camera,center);life(t,.016,camera,center,0,null,false);updateWorld(t,.016,luz,center,prefs.eco)
 manantial.ver(t,camera);caudal.raiz.visible=false;const aguas=[grifo,ducha,remolino].map(q=>[q.raiz,q.raiz.visible]);for(const [q] of aguas)q.visible=false
 const estado=[...diario.escena,...life.tesoros,...suelta.fuera?[suelta.bici]:[],...life.campers.map(c=>c.actor.root)].map(m=>{const v=m.visible;m.visible=false;return [m,v]});const ambientacion=capaJuego.visible,amiga=mar.actor.root.visible;mar.actor.root.visible=capaJuego.visible=false
 extras.wc.espejos.dibujar(renderer,camera,null,t);renderer.render(scene,camera);capaJuego.visible=ambientacion;mar.actor.root.visible=amiga;caudal.raiz.visible=true;for(const [q,v] of aguas)q.visible=v;for(let [m,v] of estado)m.visible=v
 const c=cv.getContext('2d')
 c.imageSmoothingQuality='high';c.drawImage(renderer.domElement,0,0,cv.width,cv.height)
 camera.copy(saved);player.root.visible=seen;shadow.visible=sh
 fondo.pintar()
}
// La postal de la ficha se enfoca con una foto recién hecha, con la luz que haya
let enfocando
function enfocarFicha(){
 clearTimeout(enfocando)
 const hueco=$('content').querySelector('.arte .ventana[data-vista]')
 if(!hueco||prefs.eco)return
 enfocando=setTimeout(()=>{
  if(!hueco.isConnected||document.hidden)return
  const caja=hueco.parentElement,cv=document.createElement('canvas'),k=Math.min(2,devicePixelRatio||1),[ojo,mira,fov]=encuadre(+hueco.dataset.vista,vistas,here(+hueco.dataset.vista),floorAt)
  cv.width=caja.clientWidth*k;cv.height=caja.clientHeight*k
  // El encuadre se hizo a 2:1; si la ficha es más alta, se abre un poco
  const abre=Math.max(1,2/(cv.width/cv.height))**.62
  tomaVista(cv,ojo,mira,2*Math.atan(Math.tan(fov*PI/360)*abre)*180/PI,day)
  hueco.after(cv)
  if(!prefs.quieto)cv.animate([{opacity:0},{opacity:1}],{duration:180})
 },DEBUG&&location.search.includes('still')?0:140)
}
function comparar(numero,local){
 if(carrera)return pararRuta()
 teclaArchivo=abrirArchivo({sheet,numero,local,cerrar:volverAtras,
  render:(cv,r)=>tomaVista(cv,r.eye,r.look,r.fov,.11),
  walk(r){
   let [x,y,z]=r.eye,[xx,yy,zz]=r.look
   start(r.id)
   if(y>4){toast('Vista alta · Te dejo a los pies de la torre',3);return}
   p.set(x,floorAt(x,z),z);for(let i=0;i<10;i++)resolve(p)
   p.y=floorAt(p.x,p.z);swim=enAgua(p);cameraFloor.copy(p)
   yaw=bearing=atan2(xx-x,zz-z);pitch=clamp(atan2(y-yy,hypot(xx-x,zz-z)),-.62,.65)
   guide=0;now=0;zoom=viewLen=3.63;toast('Foto '+r.n+' · '+here(r.id).title,2.4)
  }
 })
}

function centrarVista(){
 if(active||!started||panel||mode||equipoN5.activa)return
 rumboCentro=bearing;recentrar=t;ultimoArrastre=-10;orbitVel=0
}
function inputs(){
 opcionesBrisa=preferencias(prefs,save,sheet,{
  eco:[()=>prefs.eco,v=>{prefs.eco=v;save();ritmo.restaurar();resize()}],
  adaptive:[()=>prefs.adaptive,v=>{prefs.adaptive=v;ritmo.restaurar();save()}],
  stats:[()=>prefs.stats,v=>{prefs.stats=v;ritmo.mostrar();save()}],
  first:[()=>prefs.first,v=>{if(!!prefs.first!==v)toggleV()}],
  automaticaN5:[()=>partida.automaticaN5,v=>{partida.automaticaN5=v;save();actualizarHUD()}]
 },mobile)
 carasFoto()
 // Los lienzos que se guardan como imagen también escriben con estas letras
 for(const f of ['400 20px Mano','800 20px Rotulo','900 20px Rotulo','700 20px Letra'])document.fonts.load(f)
 function actualizarFoto(){
  const n=prefs.formato||0,dice=(id,texto,si)=>{$(id).querySelector('span').textContent=texto;$(id).setAttribute('aria-pressed',String(si))}
  dice('aspecto',['Libre','Vertical','Horizontal'][n],n>0);$('aspecto').dataset.formato=n
  dice('pieFoto','Lugar',!!prefs.pie);dice('capaFoto','Chapas',!prefs.limpia);dice('discoFoto','Carátula',!!prefs.caratula)
  encuadrarFoto()
 }
 for(const [id,k] of [['aspecto','formato'],['capaFoto','limpia'],['pieFoto','pie'],['discoFoto','caratula']])click(id,()=>{prefs[k]=k==='formato'?((prefs[k]||0)+1)%3:!prefs[k];actualizarFoto();save()})
 actualizarFoto();addEventListener('resize',actualizarFoto)

 click('archivoBtn',()=>comparar());click('escuchar',abrirMusica)
 addEventListener('resize',resize)
 function click(id,fn){$(id).onclick=()=>{$(id).blur();fn()}}
 click('tour',tourStart);click('takeNext',()=>changeTake(tour+1));click('takePrev',()=>changeTake(tour-1));click('takePause',()=>{paused=!paused;$('takePause').innerHTML=picto(paused?'play':'pausa')});click('takeExit',()=>tourEnd(false));click('takePlay',()=>tourEnd(true))
 // En las pruebas a fotograma parado no hay cortinilla que esperar.
 const saltarPaso=()=>prefs.quieto||DEBUG&&location.search.includes('still')
 const partir=()=>{audio.activar(prefs.sound);cambiarEscena(partida.iniciada||DEBUG&&location.search.includes('still')&&!location.hash.includes('llegada')?comenzar:()=>hacerse(()=>comenzar(true)),saltarPaso())}
 click('start',partir);click('how',help);click('close',volverAtras);click('more',abrirMenu)
 click('introMap',()=>{historia=false;atlasPanel(prefs.last)});click('mini',()=>atlasPanel())
 click('luzTitulo',light);click('sonidoTitulo',sound);click('goal',()=>{if(volverN5())return ubicacionMar();if(carrera)return pararRuta();if(guide||foco){guide=0;foco=null;now=0;return}album(0)})
 click('cam',()=>openCamera(1));click('angle',()=>openCamera(mode>=5||mode===3&&closest.id!==19||mode===4?1:mode+1))
 for(const [i,b] of $('gestos').querySelectorAll('[data-gesto]').entries())b.onclick=()=>{b.blur();elegirGesto(i);marcarPuesto(b,prefs);audio.fx('tap')}
 click('exitPhoto',exitCamera);click('snap',snapshot)
 click('plus',()=>adjust(-1));click('less',()=>adjust(1));click('location',()=>info(closest.id))
 click('jugarParque',()=>{if(active?.ride)jump()});click('otroParque',usar);click('act',usar);click('cancelarTrayecto',()=>{if(enCamino()&&active.t>.32){back();proximity()}});click('otra',accionesCerca)
 $('dialog').onclick=e=>{if(e.target===$('dialog'))close()}
 $('world').onwheel=e=>{if(!panel&&started)adjust(Math.sign(e.deltaY))}
 $('world').oncontextmenu=e=>e.preventDefault()
 const fisicas=new Map()
 addEventListener('pointerdown',()=>{conTeclas=false},true)
 addEventListener('keydown',e=>{
 conTeclas=true
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(active?.deporte&&!panel){motorDe(active).tecla(e);return}
 if(panel==='album'&&!e.repeat){
  if(e.code==='KeyM'){e.preventDefault();atlasPanel();return}
  if(/^(Digit|Numpad)[1-7]$/.test(e.code)){
   e.preventDefault();$('secciones').querySelector('[data-tab="'+(Number(e.code.slice(-1))-1)+'"]').click();return
  }
  if(e.code==='Space'&&e.target.closest('button'))return
 }
 if(e.target.id==='buscarSitio'&&!['Escape','Tab'].includes(e.code))return
 if(panel==='merienda'&&/^(Digit|Numpad)[1-3]$/.test(e.code)){
  e.preventDefault()
  if(!e.repeat)$('content').querySelector('[data-merienda="'+(Number(e.code.slice(-1))-1)+'"]')?.click()
  return
 }
 if(panel==='pizzas'&&/^(Digit|Numpad)[1-3]$/.test(e.code)){
  e.preventDefault()
  if(!e.repeat)$('content').querySelector('[data-pizza="'+(Number(e.code.slice(-1))-1)+'"]')?.click()
  return
 }
 if(panel==='super'&&mercado.tecla(e)){e.preventDefault();return}
 if(panel==='accionesCerca'&&teclasCerca?.(e))return
 if(e.code==='Escape'&&e.repeat)return
 if(panel&&e.code==='Tab'&&panel!=='comparar'){
  const b=[...$('sheet').querySelectorAll('button:not(:disabled),input,select,summary,[tabindex="0"]'),...$('secciones').querySelectorAll('button')].filter(o=>o.getClientRects().length)
  if(b.length){
   const i=b.indexOf(document.activeElement)
   e.preventDefault();b[i<0?(e.shiftKey?b.length-1:0):(i+(e.shiftKey?-1:1)+b.length)%b.length]?.focus()
   return
  }
 }
 // El cuaderno, a una tecla. Dentro de los paneles, el tabulador sigue siendo el de siempre.
 if(e.code==='Tab'&&!e.shiftKey&&started&&!panel&&!mode&&!active&&!carrera&&tour<0&&!creador.visible&&!charla?.activa&&!equipoN5.activa&&!vivo.K.activo&&!vivo.dialogo){e.preventDefault();if(!e.repeat)vivo.cuaderno();return}
 if(['Space','Enter'].includes(e.code)&&e.target.closest?.('button,summary,input')&&e.target.matches(':focus-visible')&&!charla?.activa&&!equipoN5.activa )return
 if(charla?.activa){
  e.preventDefault()
  if(!e.repeat){
   if(e.code==='KeyB')sound()
   else charla.tecla(e.code==='Tab'&&e.shiftKey?'TabInversa':opcionesBrisa.tecla(e.code)==='KeyE'?'KeyE':e.code)
  }
  return
 }
 if(equipoN5.activa){
  if(e.code==='Tab'){
   e.preventDefault()
   const botones=[...document.querySelectorAll('#radioN5 button')],i=botones.indexOf(document.activeElement)
   botones[(i+(e.shiftKey?-1:1)+botones.length)%botones.length]?.focus()
   return
  }
  e.preventDefault()
  if(!e.repeat){if(e.code==='KeyB'){sound();equipoN5.actualizarSonido()}else equipoN5.tecla(e.code)}
  return
 }
 if(panel==='comparar'){if(!e.repeat)teclaArchivo(e);return}
 if(panel==='ajustes'&&e.target?.closest('[data-bind]')&&e.code!=='Escape')return
 let k=panel||mode||!started?e.code:opcionesBrisa.tecla(e.code)
 if(!e.repeat){fisicas.set(e.code,k);keys[k]=true}
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(tour>=0){if(k==='Escape')tourEnd();if(k==='ArrowRight')changeTake(tour+1);if(k==='ArrowLeft')changeTake(tour-1);if(k==='Space')$('takePause').click();if(k==='Enter')tourEnd(true);if(k==='KeyB')sound();return}
 if(k==='KeyU'&&started&&!mode&&!panel&&!carrera){$('despejar').click();return}
 if(panel==='final'&&$('dialog').classList.contains('rodando')&&['Escape','Enter','Space','KeyE'].includes(k)){$('leerFin').click();return}
 if(k==='Escape'){back();return}
 if(panel==='caraB'&&/^(Digit|Numpad)[1-3]$/.test(k)){document.querySelector('[data-ritmo="'+(+k.at(-1)-1)+'"]')?.click();return}
 if(carrera&&!panel&&['KeyJ','KeyC','KeyI','KeyM','KeyF','KeyR','KeyG'].includes(k))return pararRuta()
 if(k==='KeyN'&&(!panel||panel==='radio'||panel==='help')&&!mode){abrirMusica();return}
 if(['radio','album','estudio','concierto','pieza','final','caraB'].includes(panel)&&k==='KeyB'){sound();return}
 if(panel==='carta'&&(k==='Enter'||k==='Space'))return close()
 if(panel==='concierto'){opMusical?.tecla(k);return}
 if(panel==='menu'){
  if(menu.tecla(k))return
  if(k==='KeyJ'||k==='KeyB'||k==='KeyL'){k==='KeyJ'?album():elegirEnMenu(k==='KeyB'?'sonido':'luz');return}
  if(k==='KeyM')destinos.plano()
  return
 }
 if(panel){if(k==='KeyJ'&&(panel==='album'||panel==='pieza'||panel==='estudio')||k==='KeyM'&&panel==='map'||k==='KeyI'&&panel==='info')close();return}
 if(creador.visible){if(creador.tecla(e))e.preventDefault();return}
 if(!started&&entrada.tecla(k))return
 if(!mode&&k==='KeyF'){comparar();return}
 if(k==='KeyB')sound()
 if(k==='KeyK'){prefs.stats=!prefs.stats;ritmo.mostrar();save()}
 if(k==='KeyL')light()
 if(k==='KeyM')atlasPanel()
 if(!started){if(k==='Enter'||k==='Space')partir();return}
 if(k==='KeyC')mode?exitCamera():openCamera(1)
 if(mode===2&&k==='KeyH'){elegirGesto((gesto+1)%gestos.length);return}
 if(mode){if(k==='Enter'||k==='Space'||k==='KeyP')snapshot();if(k==='Minus')adjust(1);if(k==='Equal')adjust(-1);return}
 if(k==='KeyP'&&!e.repeat){
  if(ground&&!active&&!swim&&!montada){
   if(t-photoAt>=.86){photoAt=t;fotoPendiente=true}
  }else snapshot()
 }
 if(k==='KeyI')info(closest.id)
 if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown'].includes(k))usadas.add(montada?'bici':'pie')
 if(k==='KeyE'||k==='Enter')usar()
 if(k==='KeyY')centrarVista()
 if(k==='KeyT')cambiar()
 if(k==='KeyZ'&&!active&&posibles.length>1){anularZ();pulsoZ=setTimeout(()=>{pulsoZ=0;accionesCerca()},305)}
 if(k==='Space')jump()
 if(k==='KeyR'&&!enCamino())alternarBici()
 if(k==='KeyO'&&juntoAMar.activo&&!active){juntoAMar.seguir();return}
 if(k==='KeyH'&&mercado.activa&&!montada)return mercado.abrirLista()
 if(k==='KeyH'&&!active&&ground&&!swim&&!montada&&zonaMar&&partida.fila?.salto&&p.distanceToSquared(mar.posicion)<13){
  amigas.senal(false);salute=-10;return
 }
 if(k==='KeyH'&&montada)return timbre()
 if(k==='KeyH'&&!active&&ground&&!swim){salute=t;audio.fx('wave')}
 if(k==='KeyV')montada?toast('Baja de la bici para cambiar de vista.'):toggleV()
 if(k==='KeyG')launch()
 if(k==='KeyJ')album()
 })
 addEventListener('keyup',e=>{const k=fisicas.get(e.code);fisicas.delete(e.code);if(!k)return;delete keys[k];if(k==='KeyZ'&&pulsoZ){anularZ();if(!panel&&!mode)elegir()}if(k==='Space')space=false})
 addEventListener('blur',()=>{arrastrar=false;anularZ();fisicas.clear();keys={};space=false;drag=null;stick.x=stick.y=0})
 document.addEventListener('visibilitychange',()=>{last=0;ritmo.reiniciar();if((started||tour>=0)&&!document.hidden)audio.activar(prefs.sound)})
 const world=$('world')
 world.onpointerdown=e=>{
 if(!started||panel)return
 if(e.pointerType==='touch')document.body.classList.add('mobile')
 world.setPointerCapture(e.pointerId);auto=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,move:0,stamp:t}
 }
 world.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.move+=hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
 let rate=prefs.sensibilidad*3.63/Math.max(620,innerHeight)
 if(mode){camYaw+=dx*rate;camPitch=clamp(camPitch-dy*rate,-1.28,1.51)}
 else {if(drag.move>4){recentrar=-10;ultimoArrastre=t;if(active)active.libre=true}yaw+=dx*rate;pitch=clamp(pitch-dy*rate,-1.22,1.13)}
 }
 world.onpointerup=e=>{
 if(drag?.id===e.pointerId){
 if(drag.move<5&&t-drag.stamp<.34&&!mode&&(near||mobile()))usar()
 drag=null}
 }
 world.onpointercancel=()=>drag=null
 let pad=$('pad'),finger=null,toqueCentro=false,desdeCentro=0
 pad.onpointerdown=e=>{
  if(finger!==null)return
  finger=e.pointerId;pad.setPointerCapture(finger)
  toqueCentro=true;desdeCentro=e.timeStamp;pad.onpointermove(e)
 }
 pad.onpointermove=e=>{if(finger!==e.pointerId)return
 let b=pad.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2,d=Math.max(b.width*.34,hypot(dx,dy))
 if(hypot(dx,dy)>b.width*.118)toqueCentro=false
 stick.x=dx/d;stick.y=dy/d;pad.firstElementChild.style.transform='translate('+stick.x*b.width*.31+'px,'+stick.y*b.height*.31+'px)'
 }
 pad.onpointerup=e=>{
  if(finger===e.pointerId&&toqueCentro&&e.timeStamp-desdeCentro<235)centrarVista()
 }
 pad.onlostpointercapture=e=>{
  if(finger!==e.pointerId)return
  stick.x=stick.y=0;finger=null;toqueCentro=false;pad.firstElementChild.style.transform=''
 }
 $('pierna').onpointerdown=e=>{e.preventDefault();$('pierna').setPointerCapture(e.pointerId);arrastrar=true;$('pierna').setAttribute('aria-pressed','true')}
 $('pierna').onlostpointercapture=()=>{arrastrar=false;$('pierna').setAttribute('aria-pressed','false')}
 $('pierna').oncontextmenu=e=>e.preventDefault()
 $('jump').onpointerdown=e=>{e.preventDefault();$('jump').setPointerCapture(e.pointerId);jump()}
 $('jump').onlostpointercapture=()=>space=false
}
function tick(delta,skip=false){
 if(panel||document.hidden)return
 const paso=clamp(delta,0,.083),dt=paso*(vivo?.ritmo(paso)??1)
 t+=dt
 if(tour>=0){contactoMar.visible=false;if(suelta.fuera)suelta.bici.visible=false;for(let m of diario.escena)m.visible=false;mar.actor.root.visible=false;capaJuego.visible=false;tourUpdate(dt);return}
 if(toastUntil<t)$('toast').hidden=true
 const objetivoLuz=dusk||(historia&&!partida.fin&&!partida.luzManual?horas[partida.sonidos.length]:0)
 day=clamp(day+Math.sign(objetivoLuz-day)*Math.min(Math.abs(objetivoLuz-day),dt*((dusk||mode||partida.luzManual) ? .76 : .063)),0,1)
 scene.userData.noche.value=nocturno.avanzar(dt,day);cieloBici.tarde.value=day;cieloBici.noche.value=scene.userData.noche.value
 motion.speed=motion.walked=motion.skid=motion.turn=motion.accel=motion.land=motion.gaze=motion.swing=0
 motion.avanza=undefined;motion.destino=0;motion.llegada='';motion.bordillo=0;motion.alturaLibre=Infinity
 motion.traccion=false;motion.empuje=motion.fasePedal=undefined
 motion.saleBici=motion.golpeBici=motion.choqueBici=motion.tironBici=0
 if(!montada){motion.aireBici=motion.bloqueada=motion.aguaBici=false;motion.patina=motion.deriva=motion.caballito=motion.morro=motion.sprintBici=motion.sinManos=motion.libreBici=motion.alaBici=motion.agachaBici=motion.vyBici=0;conduce.B.aire=false}
 motion.seatMix=motion.climbStep=motion.climbPhase=undefined
 if(t-recentrar<.64&&!mode&&!active&&!drag){
  const k=1-exp(-dt*12.7)
  yaw=angle(yaw,montada?bearing:rumboCentro,k)
  pitch=mix(pitch,montada?.237:.193,k)
  if(t-recentrar>.54)recentrar=-10
 }
 if(montada&&t-subida<.53&&t-ultimoArrastre>1&&!drag)pitch=mix(pitch,.246,1-exp(-dt*8))
 equipoN5.tick(dt);moverTimbre();charla.tick(dt)
 if(mostrarGiro&&!active&&!mode){
  mostrarGiro=false
  if(volverN5()){yaw=bearing=.224;pitch=.21;zoom=4.25}
 }
 let pose=equipoN5.activa&&!active?'idle':started&&!mode?walk(dt):'idle'
 if(started&&!mode&&!active?.ducha){
  const arco=ground&&!swim&&p.y<.28&&Math.abs(p.x-246.49)<.65&&p.z>=409.69&&p.z<413.61?arcosAgua[Math.floor((p.z-409.69)/.98)]:null
  if(arco!==arcoActivo){
   if(arco&&!arcoActivo){
    if(montada&&!carrera)montar(false)
    if(!banador)vestir(true,true)
    audio.fx('water')
   }
   extras.agua.llave(arco)
   arcoActivo=arco
  }
 }
 if(guide===8&&dentroAgua(p.x,p.z))guide=0
 if(started&&swim&&!banador)vestir(true)
 if(started&&!montada&&ground&&!swim&&!active&&!banador){
  const playa=p.z>482,piscina=dentroAgua(p.x,p.z)
  if(!anteriorAgua&&(playa||piscina)&&t>early+3&&t>=toastUntil){toast(mobile()?'Métete y te pones el bañador':'Pulsa T para ponerte el bañador',3.4);anteriorAgua=true}
  else if(!playa&&!piscina)anteriorAgua=false
 }
 if(!started&&creador.visible){creador.actualizar(dt,player);if(creador.visible){p.copy(creador.sitio);bearing=creador.rumbo;ground=true;swim=false;vel.set(0,0,0)}}
 else if(!started){entrada.actualizar(t,dt,day);p.copy(entrada.sitio);bearing=entrada.rumbo;ground=true;swim=false;vel.set(0,0,0)}
 if(active||!ground||swim||mode||montada){salute=photoAt=-10;fotoPendiente=false}
 motion.voz=null;motion.reconoce=false;motion.portrait='';motion.focus=motion.probador=false;motion.gazePitch=0;motion.dialogueTime=-1
 if(!started){const g=(creador.visible?creador:entrada).gesto(motion);if(g)pose=g[0]}
 if(started&&mode===2){
  const a=camYaw+PI-bearing,w=atan2(sin(a),cos(a)),adj=1-suave((Math.abs(w)-1.21)/1.08)
  pose=gesto===1?'wave':'idle';motion.portrait=gestos[gesto];motion.portraitTime=t-posando
  motion.gaze=clamp(w,-.91,.91)*adj
  motion.gazePitch=clamp(-camPitch+.142/orbit,-.47,.396)*adj
 }else if(started&&!mode){
  const habla=active?.type==='talk'
  if(habla){
   motion.voz=active.turno?.yo
   motion.dialogueTime=active.contesta??-1
  }
  // Al cruzarse dos vecinos, mantener la mirada mientras el primero
  // siga al alcance. Esto nunca cambia el botón de interacción.
  const cerca=vivo.K.atiende||(!active&&motion.speed<.22&&!montada&&!swim?friend:null)
  if(!cerca)miradaVecino=null
  else if(!miradaVecino||miradaVecino!==cerca&&
    (miradaVecino.p.distanceToSquared(p)>7.84||t-desdeMirada>.64&&
     cerca.p.distanceToSquared(p)+.53<miradaVecino.p.distanceToSquared(p))){
   miradaVecino=cerca;desdeMirada=t
  }
  const b=habla?active.vecino:miradaVecino
  if(b&&!active?.juntas){
   const q=puntoAtencion.copy(b.p)
   q.y+=b.eyes
   // El cuenco de la cucharilla está 18 cm por delante de su empuñadura.
   // Usar la posición articulada de la última imagen, incluso sin sonido.
   const mano=motion.voz?.mano||0
   if(mano&&b.cucharas){
    const utensilio=b.cucharas[0]
    utensilio.updateWorldMatrix(true,false)
    ojoA.set(0,0,.18).applyMatrix4(utensilio.matrixWorld)
    q.lerp(ojoA,mano)
   }
   const dx=q.x-p.x,dz=q.z-p.z,dist=hypot(dx,dz),a=atan2(dx,dz)-bearing
   const rel=atan2(sin(a),cos(a))
   if(Math.abs(rel)<1.76&&(habla||dist<2.8)){
    motion.focus=true;motion.reconoce=!habla&&t-desdeMirada<2.45
    motion.gaze=clamp(rel,-.71,.71)
    motion.gazePitch=clamp(atan2(p.y+(swim?1.47:banador?1.166:1.21)-q.y,Math.max(.49,dist)),-.41,.462)
   }
  }
 }
 if(salidaParque){
  if(mode||active||montada||!ground||motion.speed>.05||!started)salidaParque=null
  else{
   const f=suave((t-salidaParque.inicio)/.486),prev=bearing
   bearing=angle(salidaParque.desde,salidaParque.hasta,f)
   motion.turn=atan2(sin(bearing-prev),cos(bearing-prev))/Math.max(.001,dt)
   motion.gaze=clamp(.092*motion.turn,-.58,.58)
   if(f===1)salidaParque=null
  }
 }
 player.root.rotation.y=montada&&t-subida<.218?angle(rumboAntes,bearing,suave((t-subida)/.218)):bearing
 motion.pieBici=pieBici
 motion.enlace=montada?t-subida:t-bajada
 const inWater=active?.ride?!!active.muestra?.nada:swim&&!(active?.type==='vivo'&&motion.encargo?.hacePie)
 motion.agua=inWater&&p.z>457?vivo?.mar.altura(p.x,p.z)+.019:null
 aguaPiscina.sombra(p,p.y<.1&&vaso(p.x,p.z)>0);pila.value.set(Math.hypot(p.x-285,p.z-425)<95?1:0,t,dusk,scene.userData.tiempo?.nublo?.value||0)
 const enAire=active?.ride&&active.muestra?.aire?active.muestra:null
 Object.assign(motion,{banador,swim:inWater,grounded:ground&&!enAire&&!motion.aireBici,vy:enAire?enAire.vy:vel.y,vx:vel.x,vz:vel.z,action:pose,actionTime:mode===2||!started?motion.portraitTime:active?.tComida??(active?.visita||active?.t),floor:floorAt})
 if(started&&pose==='idle'&&!active&&t-salute<1.53){
   motion.greeting=t-salute
   if(motion.speed<.04){motion.action='wave';motion.actionTime=motion.greeting}
 }else motion.greeting=-1
 if(started&&!active&&t-photoAt<.86){motion.cameraTime=t-photoAt}
 else motion.cameraTime=-1
 motion.seatedSwing=pose==='sit'&&active?.ride?.tipo==='columpio'
 Object.assign(motion,{bike:montada,freno:montada&&!!(keys.KeyX||arrastrar||(keys.KeyS||keys.ArrowDown||stick.y>.3)&&rodar>.6),oscuro:scene.userData.noche?.value*.6+clamp((day-.45)*1.6,0,1),cadencia:montada?motion.speed:0,giroBici:giro,colorBici:colorBici()})
 humedad=inWater||arcoActivo||active?.type==='shower'&&!(active.remojo?.t<active.remojo?.h.gozo-.2)?1:Math.max(0,humedad-dt*.051)
 motion.humedad=humedad;motion.activa=active?.type==='vivo'?null:active;motion.ayuda=prefs.agarres
 motion.tarde=day;motion.miraAMar=active?.type==='dance'?mar.posicion:null
 motion.firmePie=ground&&!montada&&!swim?tracks.firme(p.x,p.z):''
 motion.firmeBici=montada?motion.firmeRueda||'asfalto':''
 motion.impulso=ground&&jumpWindow>0?1:0
 motion.reposo=started&&!mode&&!active&&techo(p.x,p.z)===Infinity
 motion.pendiente=ground?rasanteEn(p.x,p.z,sin(bearing),cos(bearing)):0
 motion.peralte=ground?rasanteEn(p.x,p.z,cos(bearing),-sin(bearing)):0
 if(ground&&p.x>207.5&&p.x<212&&p.z>377&&p.z<393){
  const u=.43*sin(bearing),v=.43*cos(bearing)
  motion.pendiente=clamp((floorAt(p.x+u,p.z+v)-floorAt(p.x-u,p.z-v))/.86,-.055,.055)
 }
 const relojDuo=tiempoDuo()
 if(ensayando()){
  motion.focus=true;motion.gaze=0;motion.gazePitch=.017
  if(relojDuo>=0){
   motion.action='play';motion.actionTime=relojDuo;motion.miraAMar=mar.posicion
  }
 }
 motion.desdeAsiento=desdeAsiento;desdeAsiento=null
 motion.grabadora=equipoN5.activa&&!equipoN5.duo
 motion.botonCinta=equipoN5.pulsacion
 if(juntoAMar.activo&&(!started||carrera||montada||free||swim||active?.type==='dance'||active?.e?.type==='stageUp'))juntoAMar.fin()
 const caminante=juntoAMar.activo?juntoAMar.avanzar(p,mode?0:dt,floorAt,resolve,motion.speed):null
 actualizarPaseo()
 const conMar=started&&historia&&planN5(partida)&&!carrera&&(!mode||mode===2)&&hypot(p.x-cita.x,p.z-cita.z)<38
 const lugar=started&&!carrera&&(!mode||mode===2)&&!conMar?marCercana():null
 if(marAqui!==conMar||zonaMar!==lugar)mar.actor.root.visible=false
 zonaMar=lugar
 marAqui=conMar
 // Si Anahí se acerca mucho, Mar se aparta para no ocupar su sitio.
 const rumboMar=atan2(p.x-cita.x,p.z-cita.z),margen=marAqui?Math.max(0,1.42-hypot(p.x-cita.x,p.z-cita.z)):0
 let baseMar=marAqui?{x:cita.x-sin(rumboMar)*margen,z:cita.z-cos(rumboMar)*margen,y:floorAt(cita.x,cita.z),giro:rumboMar}:null
 if(lugar)baseMar=colocarMar(lugar,dt)
 if(lugar&&caminante){
  const voz=baseMar.voz
  baseMar=caminante;baseMar.voz=voz
 }
 const escena=active?.type==='dance'
 const tarima=!baseMar&&!active&&listaCompleta()&&p.y>1.17&&p.y<1.46&&hypot(p.x-221.4,p.z-405.44)<5.35
 const zona=!!baseMar||escena||tarima
 const sitio=baseMar||mar.posicion
 const distancia=zona?hypot(sitio.x-p.x,sitio.z-p.z):Infinity
 const compas=partida.fila?.salto&&(ensayando()||escena)?
   (escena?active.t*1.278:equipoN5.ritmo-4.39):null
 amigas.paso(dt,lugar||(conMar?'N5':tarima?'tarima':null),distancia,active,compas,!!partida.fila?.salto)
 const pareja=zona&&!mode&&!swim&&!montada&&motion.cameraTime<0&&(!active||escena||active.historia===lugar)
 motion.amiga=pareja?amigas.anahi:null
 if(pareja&&baseMar){
  baseMar.amiga=amigas.mar
  if(active?.juntas){
   baseMar.mirar=amigas.mar.turno*clamp(atan2(p.x-baseMar.x,p.z-baseMar.z),-.923,.923)
   motion.focus=true
   motion.gaze=amigas.anahi.turno*clamp(atan2(baseMar.x-p.x,baseMar.z-p.z),-.923,.923)
  }else if(!active&&distancia<3.51){
   const u=atan2(baseMar.x-p.x,baseMar.z-p.z)-bearing
   const rel=atan2(sin(u),cos(u))
   const peso=caminante&&motion.speed>.14?Math.abs(caminante.mirar):motion.speed<.24?1:0
   if(peso&&Math.abs(rel)<2.33){
    motion.focus=true;motion.gaze=peso*clamp(rel,-.86,.86);motion.reconoce=true
   }
  }
 }
 const retrato=active?.retrato
 if(retrato&&baseMar){
  const k=retrato.inclinar
  baseMar.retrato=retrato;baseMar.mirar=0
  motion.portrait=retrato.pose;motion.portraitTime=retrato.t
  motion.focus=true;motion.gazePitch=-.028+.065*k
  const hacia=atan2(baseMar.x-p.x,baseMar.z-p.z)-bearing
  motion.gaze=k*.39*clamp(atan2(sin(hacia),cos(hacia)),-1,1)
  motion.amiga=null;baseMar.amiga=null
 }
 if(started&&!mode)pulsoCorporal.respirar(motion,p,dt,audio.fx)
 else motion.soplo=0
 mercado.actualizar(dt,p,started&&!mode&&!carrera&&!montada&&ground,active,motion)
 if(dt>0)motion.arrastre=pierna.avanzar(dt,arrastrando(),p,bearing,motion.speed,rozar)
 biciSuelta(dt)
 motion.step=player.update(t,dt,motion)
 // Lo que hace con el cuerpo también se oye: la palmada al mosquito y la piedrecita que rueda.
 if(motion.suceso!==sucesoAntes){sucesoAntes=motion.suceso;if(motion.suceso)audio.fx(motion.suceso==='palmada'?'palmas':'grava')}
 if(motion.step&&!montada&&!swim)pinaza.pisar(motion.step.x,motion.step.z)
 if(active?.type==='cabana')active.tComida=active.t%1.22
 cabanas.avanzar(dt,t,p)
 if(pinones.avanzar(dt,active?.faena,p,bearing,{pasea:started&&!mode&&!active&&!carrera&&ground,quieto:prefs.quieto})){resetActions();proximity()}
 {const q=active?.faena,ver=!!q&&q.tipo==='partir'&&['pone','espera','golpe','rebota','abre'].includes(q.fase)
  if($('fuerza').hidden===ver)$('fuerza').hidden=!ver
  if(ver)$('fuerza').style.setProperty('--f',(q.fase==='espera'?q.fuerza:q.fase==='golpe'?q.cae:0).toFixed(3))}
 pinaza.actualizar(p,!mode||mode<4,prefs.eco)
 lavar(active,camera)
 manantial.ver(t,camera)
 caudal.avanzar(dt,t,{trago:active?.trago,camara:camera,oir:(id,o)=>{
  if(started&&!mode){puntoAtencion.set(o.x,p.y,o.z);const s=perspectiva(p,puntoAtencion,yaw);audio.fx('goteo',{pan:s.pan,ambiente:s.ambiente,tono:o.k<1?1.22:1})}
 }})
 grifo.avanzar(dt,t,{lavado:active?.lavado,camara:camera,oir:(id,o)=>{
  if(started&&!mode){puntoAtencion.set(o.x,p.y,o.z);const s=perspectiva(p,puntoAtencion,yaw);audio.fx(id==='gota'?'goteo':id,{pan:s.pan,ambiente:s.ambiente,tono:o.k<1?1.22:1.08})}
 }})
 ducha.avanzar(dt,t,{remojo:active?.remojo,oir:(id,o)=>{
  if(started&&!mode){puntoAtencion.set(o.x,p.y,o.z);const s=perspectiva(p,puntoAtencion,yaw);audio.fx(id,{pan:s.pan,ambiente:.55*s.ambiente})}
 }})
 remolino.avanzar(dt,t,{barco:active?.barco,camara:camera})
 pizzeria(t,dt,p,camera,active)
 ponienteBar(t,dt,p,camera,active)
 motion.swimPhase=player.swimPhase
 const danza=relojDuo
 mar(t,dt,p,!!baseMar||started&&(listaCompleta()||historia&&partida.sonidos.length>=3&&day>.55)&&(!mode||mode===2),active?.type==='dance'?active.t:conMar&&danza>=0&&danza<6.9?danza:null,baseMar,escena||tarima?amigas.mar:null)
 contactoMar.visible=!!baseMar
 if(baseMar)contactoMar.position.set(baseMar.x,baseMar.y+.017,baseMar.z)
 position(dt)
 if(!mode&&started&&!active)fxBici.camara(camera,dt,{vuela:montada&&conduce.B.aire&&!!conduce.B.sale?.rampa,montada,bank:player.bici.userData.inclinacion||0,deriva:conduce.B.deriva,patina:conduce.B.patina})
 mercado.colocar(t,dt,p,camera)
 if(active?.deporte){player.root.visible=true;motorDe(active).encuadrar(active,dt,player)}
 if(!mode&&active?.publico){
  if(!prefs.quieto&&!skip)anticiparFila(renderer,scene,camera,active)
  verFila(camera,active,prefs.quieto,fov)
 }
 motion.visible=!montada&&started&&(!mode||mode===2||mode===3)
 tracks(t,dt,p,bearing,motion)
 apoyos.actualizar(p,player,bearing,motion,active,started&&(!mode||mode===2||mode===3))
 apoyoBici.tick(started&&(!mode||mode===2||mode===3))
 veranoTick(dt)
 if(tour<0)vivo.tick(dt)
 pisarPrado(dt)
 fiesta(mode||prefs.quieto?null:active)
 servicio.atender(t,dt,p);extras.update(t,dt,camera,p)
 life.campers.enJuego=started;life.campers.duo=ensayando();life.campers.verano=partida;life.campers.sellos=prefs.stamps;life.campers.tarde=day;life.campers.escena=mode;life.campers.bici=montada;life.campers.estorba=vivo.M.estorba;life.campers.corte=vivo.M.cortando
 friend=life(t,dt,camera,p,bearing,active,swim)
 if(started&&!mode)pulsoCorporal.sonar(motion,p,interlocutor?anguloCharla:yaw,life.campers,audio.fx)
 if(fotoPendiente&&t-photoAt>=tiempos.disparo){fotoPendiente=false;snapshot()}
 diario.update(t,dt,camera,p,active,motion,swim,started&&(partida.sonidos.length>=3||day>.41),!!mode||!started,extras.wc)
 if(mode&&prefs.limpia!==false){
   capaJuego.visible=false;mar.actor.root.visible=false;contactoMar.visible=false;for(const m of life.tesoros)m.visible=false

 }

 const barrera=updateWorld(t,dt,day,p,prefs.eco&&mode!==3);if(barrera&&started)audio.fx(barrera==='cierre'?'close':'gate')
 if(started){
  audio.update(t,dt,{...motion,x:p.x,y:p.y,z:p.z,yaw:mode?camYaw:yaw,tarde:day,
   tipo:active?.type,juego:active?.ride?.tipo,accionId:active?.ride?.id,sale:active?.sale,
   progreso:active?active.t/active.duration:0,cano:caudal.estado,grifo:grifo.estado,ducha:ducha.estado,lluvia:vivo.tiempo.llueve,cubierto:vivo.tiempo.llueve>0&&vivo.tiempo.cubierto()})
  if(active?.ride)ayudaParque(active,prefs,mobile())
  if(!mode&&!equipoN5.activa&&t>now){now=t+.109;proximity()}
  $('helpkeys').hidden=t-early>18||!!carrera||!!active||usadas.has(montada?'bici':'pie')
  if(vivo.K.atiende&&!vivo.dialogo)vivo.K.atiende=null
  if(!mode&&!skip){etiquetas(camera,p,active||!ground?[]:posibles,near,act,t);if(t<=noticia)situarPremio()}
 }
 if(active?.retrato)charla.exponer()
 if(!DEBUG||!skip){
  shade.dibujar(p,day,prefs.eco,()=>{
   extras.wc.espejos.dibujar(renderer,camera,player.root,t,prefs.eco)
   abrirRamas(dt);aclararLente(dt)
  })
  asoma.ventana.value.w=0;lente.value.set(0,0)
  if(!skip)materiales?.avanza(dt,started?2:5)
 }
}
// Todo el que anda por el prado de levante deja rastro en la hierba (prado.js).
const piesPrado=[],antesPrado=new Map()
function pisarPrado(dt){
 const prado=scene.userData.prado;if(!prado)return
 piesPrado.length=0
 const pie=(id,x,z,r,f=1)=>{const a=antesPrado.get(id)||[x,z],vx=(x-a[0])/Math.max(dt,.001),vz=(z-a[1])/Math.max(dt,.001),v=Math.hypot(vx,vz),k=v>.3&&v<14?Math.min(1,v/2.4)/v:0;a[0]=x;a[1]=z;antesPrado.set(id,a);piesPrado.push([x,z,r,vx*k,vz*k,f])}
 if(started&&!mode)pie('yo',p.x,p.z,montada?.46:.44)
 for(const v of life.campers)if(v.p&&Math.abs(v.p.x-p.x)<11&&Math.abs(v.p.z-p.z)<11)pie(v,v.p.x,v.p.z,.30)
 for(const o of vivo.gentio.vivos)if(o.p&&Math.abs(o.p.x-p.x)<11&&Math.abs(o.p.z-p.z)<11)pie(o,o.p.x,o.p.z,.29)
 for(const o of vivo.perros.vivos||[])if(o.p&&Math.abs(o.p.x-p.x)<11&&Math.abs(o.p.z-p.z)<11)pie(o,o.p.x,o.p.z,.25)
 if(antesPrado.size>90)antesPrado.clear()
 prado.tick(dt,p.x,p.z,piesPrado)
}
// El follaje que tapa a quien juega se abre; en una charla, el hueco abarca a las dos personas.
let ramasAbiertas=0,metida=0,pilarDelante=0
function abrirRamas(dt){
 const si=started&&!mode&&!creador.visible&&player.root.visible,k=interlocutor?suave(encuentro):0,q=interlocutor?.p||p
 ramasAbiertas=mix(ramasAbiertas,si?1:0,1-exp(-9*dt))
 asoma.ventana.value.set(mix(p.x,(p.x+q.x)/2,k),p.y+.84,mix(p.z,(p.z+q.z)/2,k),ramasAbiertas)
 // Con la cámara metida en una copa se aparta casi todo el ramaje, no solo lo que tapa a quien juega.
 const c=camera.position,copa=u=>fronda(scene,mix(c.x,p.x,u),mix(c.y,p.y+.84,u),mix(c.z,p.z,u))
 metida=mix(metida,si?Math.max(copa(0),copa(.3),.7*copa(.55)):0,1-exp(-5*dt))
 asoma.hueco.value=mix(.95,Math.max(.95,p.distanceTo(q)*.5+.6),k)+1.7*metida
 asoma.cerca.value=.95+1.5*metida
}
// Lo mismo con la gente: la que se cruza pegada a la lente, y quien juega si la cámara no tiene sitio detrás.
// En las escenas, solo mientras la cámara viaja de un plano a otro: en un primer plano, cerca se está a propósito.
const lenteMeta=new T.Vector2(),lenteAhora=new T.Vector2(),lenteEra=new T.Vector3()
function aclararLente(dt){
 const va=lenteEra.distanceTo(camera.position)/Math.max(dt,.001);lenteEra.copy(camera.position)
 // El autoservicio entra con un corte de cámara: lo que quedase de seguirla andando se comería los brazos.
 if(active?.type==='self')lenteAhora.set(0,0)
 if(mode||!started||active?.publico||active?.type==='self')lenteMeta.set(0,0)
 else if(vivo.K.activo||active?.deporte){if(va>(vivo.K.activo?.motor?.roza||2.2)&&va<60)lenteMeta.set(.75,1.35);else lenteMeta.set(0,0)}
 lenteAhora.lerp(lenteMeta,1-exp(-dt*14));lente.value.copy(lenteAhora)
}
let proximaRadio=0,materiales=null
function frame(ms){
 if(last===Infinity)return
 if(panel==='menu'){menu.fotograma(ms);last=0;requestAnimationFrame(frame);return}
 if(panel==='radio'&&ms>=proximaRadio){audio.sala(ms*.001);proximaRadio=ms+99}
 if(document.hidden||panel){last=0;requestAnimationFrame(frame);return}
 // En pantallas de 90, 120 y 144 Hz se aprovecha cada
 // refresco de paseo. Portada y visita en pausa no necesitan ese ritmo.
 const andando=started||tour>=0&&!paused||creador.visible||entrada.viva
 const dt=last?(ms-last)/1000:1/60
 if(!last||andando||dt>=.032){
  last=ms
  if(started)ritmo.muestra(dt,!mode&&!active?.ride)
  // Un tropiezo en un fotograma no puede dejar el juego congelado para siempre: el siguiente se pide igual.
  try{tick(dt)}finally{requestAnimationFrame(frame)}
  return
 }
 requestAnimationFrame(frame)
}
function visitarTocon(){
 start(23);guide=0
 const x=tocon.x+1.16,z=tocon.z+.14
 p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
 const estrecho=clamp((.9-camera.aspect)/.46,0,1)
 yaw=-.46-.393*estrecho;bearing=-1.763;pitch=.414+.064*estrecho;zoom=viewLen=3.04+1.65*estrecho
 toast('');now=0;proximity()
}
function visitarCalle(calle){
  const [x,z]=calle.visita
  start(calle.codigo==='N1'?23:20);guide=0
  yaw=bearing=-1.42;pitch=.122;zoom=viewLen=3.12
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  elegida=events.find(o=>o.calle===calle)
  toast('');now=0;proximity()
}
function entrarDesdePlano(){
 const hash=new URLSearchParams(location.hash.slice(1))
 let n=Number(hash.get('foto')),id=Number(hash.get('lugar'))
 if(n&&catalog.some(f=>f.n===n))return comparar(n)
 if(Number.isInteger(id)&&id>0&&id<=places.length)return start(id)
 if(hash.has('bar'))return start(36)
 if(hash.has('trasera')){
  const [x,z]=tablaEscena(tramoEscena.arriba,tramoEscena.eje)
  start(22);p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  bearing=-ejeEscena-PI/2;yaw=bearing-.566;pitch=.55
  zoom=viewLen=camera.aspect<.82?4.5:3.92;guide=0;toast('')
  return
 }
 const alojamientoCamping=hash.has('acampada')&&acampada.find(q=>claveParcela(q)===hash.get('acampada'))
 if(alojamientoCamping||hash.has('caravana')||hash.has('tienda')||hash.has('avance')){
  const q=alojamientoCamping||(hash.has('tienda')?tiendas.find(q=>q.x===233.68):caravanas.find(q=>q.x===227.1))
  const [x,z]=hash.has('avance')?puntoParcela(q,1.32,2.54):accesoParcela(q)
  start(20);p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  bearing=yaw=PI-q.a;pitch=.122;zoom=viewLen=3.36
  return
 }
 const paseo={
  pan:[3,218.21,219.87,3.124,.197],fuente:[2,246.6,245.1,-1.64,.211],
  mesa:[20,228.18,247.66,-3.22,.54],parque:[23,224.13,389.88,-1.83,.21],
  cola:[33,283.57,374.33,-1.841,.31]
 }[hash.get('rutina')]
 if(Array.isArray(paseo)){
  const [sitio,x,z,a,h]=paseo
  start(sitio);p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  bearing=yaw=a;pitch=h
  if(sitio!==33)zoom=viewLen=sitio===20?4.56:5.16
  return
 }
 const vecino=hash.get('vecino')
 if(vecino==='noa'||vecino==='jan')return visitar(vecino)
 if(hash.has('postal'))return postalOrilla()
 if(hash.has('mar')){
  const lugar=hash.get('mar')
  // La visita asigna la prioridad al hablar. El primer fotograma coloca
  // a Mar en su sitio antes de comparar distancias con los columpios.
  return visitar(lugar==='orilla'||lugar==='levante'?lugar:'plaza')
 }
 if(hash.has('anahi')){
  start(19)
  p.set(170.14,floorAt(170.14,136.3),136.3)
  cameraFloor.copy(p);bearing=-2.966;yaw=.68;pitch=.1
  openCamera(2);camYaw=.119;camPitch=-.124
  orbit=camera.aspect<.86?2.54:1.75;lens=42
  elegirGesto(0);return
 }
 if(hash.has('petanca'))return start(46)
 if(hash.has('barplaza'))return start(47)
 if(hash.has('tenis'))return start(18)
 if(hash.has('pizzeria')||hash.has('pizzería'))return start(41)
 if(hash.has('bungalo')){
  const b=alojamientos[Number(hash.get('bungalo'))]
  if(b){
   const [x,z]=puntoCasa(b,b.u,b.puerta+1.12)
   start(idBungalo[b.fila])
   p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
   bearing=yaw=PI-b.a;pitch=.122;zoom=viewLen=3.186
   return
  }
 }
 if(hash.has('bungalos'))return start(35)
 if(hash.has('bungalos-pinar'))return start(44)
 if(hash.has('campitel'))return start(45)
 if(hash.has('sport'))return start(28)
 if(hash.has('almacenes'))return start(42)
 if(hash.has('mahones')||hash.has('casadelloco'))return start(43)
 if(hash.has('lavacoches'))return start(40)
 if(hash.has('jonas')||hash.has('discoteca'))return start(27)
 if(hash.has('patio'))return start(39)
 if(hash.has('locutorio'))return start(38)
 if(hash.has('juegos'))return start(37)
 if(hash.has('billar')||hash.has('telefono')){
  const tel=hash.has('telefono')
  start(tel?2:37)
  const [x,z]=tel?[241.42,203.987]:[201.15,176.05]
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  yaw=bearing=tel?1.622:PI;pitch=tel?.077:.286;zoom=viewLen=3.092;now=0;proximity();return
 }
 if(hash.has('pingpong')){
  start(2);guide=0
  const [x,z]=[219.9,192.93]
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  yaw=bearing=atan2(219.132-x,190.772-z);pitch=.2;zoom=viewLen=4.2;toast('');now=0;proximity();return
 }
 if(hash.has('bici')){
  // Ya en la bici y delante de una rampa: #bici, o #bici=pinos, playa o poniente
  const r=rampas.find(r=>r.id===hash.get('bici'))||rampas.find(r=>r.id==='levante'),x=r.x-sin(r.giro)*21,z=r.z-cos(r.giro)*21
  partida.bici=true;start(places.reduce((a,b)=>hypot(b.eye[0]-x,b.eye[1]-z)<hypot(a.eye[0]-x,a.eye[1]-z)?b:a).id);guide=0
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p);yaw=bearing=r.giro;pitch=.2;toast('');montar(true);now=0;proximity();return
 }
 if(hash.has('super')){
  start(3);guide=0
  const [x,z]=mundoSuper(4.203,camera.aspect<.82?9.116:8.52)
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  yaw=bearing=PI-.04;pitch=.023;zoom=viewLen=camera.aspect<.82?5.67:4.71
  toast('Entra a hacer la compra',2.4);now=0;proximity();return
 }
 if(hash.has('self')){
  if(hash.get('self')==='bar')return start(36)
  start(33)
  const vistas={calle:[290.39,362.28,-.35,.087,3.8],fila:[282.57,372.65,-.921,.21,2.77],mesa:[280.81,386.45,.31,.171,2.68]}
  const sitio=vistas[hash.get('self')]
  if(sitio){
   const [x,z,a,h,d]=sitio
   p.set(x,floorAt(x,z),z);cameraFloor.copy(p);yaw=bearing=a;pitch=h;zoom=viewLen=d
  }
  now=0;proximity();return
 }
 if(hash.has('piscina')){
  const sitios={entrada:[246.22,407.58,.037,.13,3.81],pasillo:[228.28,411.37,1.726,.093,3.04],vaso:[276.84,411.86,-1.06,.151,3.71],infantil:[246.2,416.25,-.801,.237,3.54],largo:[251.93,425.05,1.633,.13,3.83],libre:[305.51,413.27,1.017,.109,3.28],hamacas:[264.83,433.41,-.534,.214,3.64],jacuzzi:[306.87,438.49,.829,.284,3.54],bicis:[285.9,401.38,-.417,.159,3.22],ducha:[246.44,410.48,.57,.13,3.24]}
  start(8);guide=0
  if(!hash.get('piscina')||hash.get('piscina')==='entrada'){now=0;proximity();return}
  const [x,z,angulo,h,d]=sitios[hash.get('piscina')]||sitios.entrada
  yaw=bearing=angulo;pitch=h;zoom=viewLen=d
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  swim=enAgua(p)
  if(dentroAgua(x,z))vestir(true)
  toast('');now=0;proximity();return
 }
 if(hash.has('tocon'))return visitarTocon()
 const calle=callesN.find(c=>c.codigo===hash.get('calle')?.toUpperCase())
 if(calle)return visitarCalle(calle)
 if(hash.has('parque')){
  const deseo=hash.get('parque')
  const j=extras.parks.juegos.find(j=>j.id===(deseo==='levante'?'rojo':deseo))||extras.parks.juegos.find(j=>j.id==='bola')
  start(j.x>500?29:23);guide=0
  let x=j.x,z=j.z
  const vertical=clamp((1-camera.aspect)*1.8,0,1)
  if(j.casa){
   // La ventana de la casita se entiende mejor desde el pasillo del bar.
   x-=2.49;z+=.857
   yaw=1.161+.154*vertical;pitch=-.034+.058*vertical;zoom=viewLen=4.763+vertical*.57
   bearing=atan2(j.x-x,j.z-z)
  }else if(j.id==='bola'){
   yaw=j.yaw+.335-.13*vertical;pitch=.048;zoom=viewLen=4.789+.63*vertical;bearing=j.yaw
  }else{
   yaw=j.yaw+j.camara*.69;pitch=.146;zoom=viewLen=3.639+.37*vertical;bearing=j.yaw
  }
  p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
  elegida=events.find(o=>o.ride===j)
  toast('');now=0;proximity();return
 }
 if(hash.has('aseos')){
  // La fachada del WC 1 o, por dentro, delante de cada cosa.
  const dentro={
   lavabo:[5,1,4,-.50,e=>e.lavabo&&!e.lavabo.pila],pila:[5,1,14,-.60,e=>e.lavabo?.pila],
   ducha:[15,3,1,0,e=>e.cabina],vater:[15,3,1,0,e=>e.inodoro]
  }[hash.get('aseos')]
  if(Array.isArray(dentro)){
   const [sitio,edificio,n,giro,es]=dentro
   const e=events.filter(e=>es(e)&&(e.lavabo||e.cabina||e.inodoro).id===edificio)[n],[x,z]=e.pasos()[0]
   start(sitio);guide=0;p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
   bearing=e.rumbo;yaw=bearing+giro;pitch=.12
  }else{
   start(5);guide=0
   const u=-1.042,v=6.095,x=141+u*cos(-.11)-v*sin(-.11),z=292+u*sin(-.11)+v*cos(-.11)
   p.set(x,floorAt(x,z),z);cameraFloor.copy(p)
   yaw=bearing=PI-.193+.169*clamp((.9-camera.aspect)/.46,0,1);pitch=.119;zoom=viewLen=3.26
  }
  toast('');now=0;proximity();return
 }
 if(hash.has('cuesta')){
  start(23);guide=0;p.set(213.44,floorAt(213.44,378.94),378.94);cameraFloor.copy(p)
  yaw=bearing=-1.583;pitch=.17;zoom=viewLen=3.94
  toast('Del tobogán azul a las parcelas de Poniente',2.45);return
 }
 if(!hash.has('paseo'))return
 let [x,z]=hash.get('paseo').split(',').map(Number)
 if(!(x>=11&&x<=626&&z>=-23&&z<=600))return
 let dest=places.reduce((a,b)=>hypot(a.x-x,a.z-z)<hypot(b.x-x,b.z-z)?a:b)
 start(dest.id);guide=0;p.set(x,floorAt(x,z),z)
 for(let i=0;i<10;i++)resolve(p)
 p.y=floorAt(p.x,p.z);swim=enAgua(p);cameraFloor.copy(p)
 let hereLot=lots.find(l=>contiene(l,x,z))
 yaw=bearing=hereLot?({N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2})[hereLot.side]:atan2(dest.x-x,dest.z-z)
 pitch=.19;zoom=viewLen=3.34;toast(hereLot?(hereLot.calleN?hereLot.calleN+' · ':'')+'Entrada estimada de parcela':'Punto elegido en el plano',2.9)
}

function* init(){
 yield [41,'Llegando a la entrada…']
 montarPanel({plano:()=>atlasPanel(),seccion:n=>{album(n);$('secciones').querySelector('[data-tab="'+n+'"]').focus({preventScroll:true})},fuera:()=>{if(panel&&panel!=='final')close()}});refresh()
 if(isTouch)document.body.classList.add('mobile')
 scene=new T.Scene();camera=new T.PerspectiveCamera(58,1,.065,900)
 renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,preserveDrawingBuffer:DEBUG,powerPreference:'high-performance'})
 resize()
 updateWorld=yield* montarMundo(renderer,scene,camera,prefs.eco)
 yield [80,'Saludando a los vecinos…']
 extras=equipar(scene);fiesta=verbena(scene);life=vida(scene);life.campers.guardar=save;player=crearPersonaje();lavar=mangueras(scene,player);manantial=crearFuentes(scene);caudal=crearChorro(scene,manantial,player,floorAt);grifo=crearGrifo(scene,extras.wc,player,floorAt);ducha=crearDucha(scene,extras.wc,player,floorAt);remolino=crearRemolino(scene,extras.wc,player,floorAt);pizzeria=atenderPizza(scene);ponienteBar=atenderBar(scene);vestirAnahi();p=player.root.position;scene.add(player.root);ponerMarcas()
 player.root.traverse(m=>{m.castShadow=false});shadow=contact(scene,1.13,true)
 mar=crearMar(scene);contactoMar=contact(scene,.91);contactoMar.visible=false
 shade=crearSombras(renderer,scene,camera,player,{campers:[...life.campers,{actor:mar.actor}]})
 tracks=crearPisadas(scene);pinaza=crearPinaza(scene);pierna=crearPierna(pinaza)
 cabanas=crearCabanas({scene,renderer,pinaza,partida,save,events,sonar:(id,o)=>{if(started)audio.fx(id,o)},avisar:()=>{audio.fx('risa');toast('¡Ya tienes cabaña!',2.8);now=0}})
 events.push(claro)
 pinones=crearPinones({scene,events,pinaza,partida,save,muneca:player.limbs[0].wrist,
  sonar:(id,o,v=1)=>{if(!started||mode)return;puntoAtencion.set(o.x,p.y,o.z);const s=perspectiva(p,puntoAtencion,yaw);audio.fx(id,{pan:s.pan,ambiente:s.ambiente,tono:1,fuerza:v})},
  avisar:(que,n,[llevas,comidos])=>{
   if(que==='saca')toast(n?n+' piñones'+(comidos||llevas>n?'':' · Busca una piedra plana'):'Ya no te caben más',n?3:2)
   if(que==='chafa')toast('¡Chafado!',.9)
   if(que==='come')toast(n.hechos===1?'¡Qué rico!':'¡Qué ricos! '+n.hechos+' piñones',2.4)
   actualizarHUD();now=0
  }})
 player.manosFaena=pinones.mano
 events.push(pinones.coger,pinones.partir)
 feet=[-1,1].map(()=>{let o=contact(scene,.39,true);o.rotation.order='YXZ';o.scale.x=.64;return o})
 apoyos=crearApoyos(scene,shadow,feet);apoyoBici=crearApoyoBici(scene,player.bici)
 ritmo=controlRitmo(renderer,prefs,resize,$('stats'))
 yield [87,'Preparando la mochila…']
 cart=atlas();audio=crearSonido(prefs,save,refresh,false,equipo.caravanas);diario=detallesVivos(scene,audio);servicio=prepararServicio(scene,audio,()=>{resetActions();proximity()},()=>vivo)
 partidos=crearPartidos(scene,player,camera,prefs,audio,save,()=>{resetActions();proximity()})
 mercado=compras({scene,player,audio,partida,spot,sheet,close,save,toast,ir:irSuper,
  puedeAbrir:()=>!panel&&!active&&!mode&&ground&&!montada&&!carrera,
  camera,prefs,vivo:()=>vivo,salir:()=>{resetActions();proximity()},
  comer:()=>ejecutar({type:'ice',pose:'ice',rumbo:bearing,label:'Tomar el polo'})})
 gameItems();prepararVerano();prepararVivo()
 fondo=crearFondo(renderer)
 menu=crearMenu({renderer,fondo,sonar:id=>audio.fx(id),quieto:()=>!!prefs.quieto||matchMedia('(prefers-reduced-motion: reduce)').matches,traje:()=>({agua:banador,blusa:!!prefs.blusa,sombrero:!!prefs.sombrero}),elegir:elegirEnMenu})
 creador=crearCreador({scene,camera,renderer,floorAt,audio,quieto:()=>!!prefs.quieto||movimientoSistema.matches,sombras:shade,alListo:(look,nombre)=>{
  prefs.aspecto=look;prefs.nombre=nombre;prefs.sombrero=!!look?.cabeza;prefs.blusa=false;ponerAspecto(look,nombre);save()
  const seguir=alCrear;alCrear=null;cambiarEscena(()=>{creador.cerrar();creador.recuerdos();vestirAnahi();seguir()},!!prefs.quieto||DEBUG&&location.search.includes('still'))
 }})
 entrada=crearPortada({scene,camera,renderer,floorAt,sonar:id=>audio.fx(id),quieto:()=>!!prefs.quieto})
 entrada.mostrar(true,DEBUG&&location.search.includes('still')?false:'espera');refresh()
 yield [94,'¡Ya se ve la torre!']
 inputs();if(aspecto.look)creador.recuerdos();materiales=precalentar(renderer,scene,camera);tick(.001)
 // El montaje del cartel y de la segunda Anahí es indivisible. Hacerlo
 // durante la carga evita bloquear un fotograma al empezar a caminar.
 materiales.lanzar(shade.prepararFranja)
 // Aprovechar el enlace de los programas en la GPU para llenar la caché.
 audio.anticipar()
 yield [97,'Preparando el cartel…']
 fondo.preparar();menu.preparar()
 materiales.avanza(0,10)
 entrarDesdePlano()
 if(DEBUG)window.test={get suelta(){return suelta},lejos:v=>{zoom=viewLen=v},get conduce(){return conduce},get fxBici(){return fxBici},cubierta,get materiales(){return materiales},perro,RAZAS,crearExtra,POSTURAS,caravanas,tiendas,puntoParcela,FIGURANTES,figurante,get vivo(){return vivo},creador,hacerse,cambiarAspecto,ponerAspecto,pinones,pinaza,pierna,cabanas,claro,agua:aguaPiscina,get pong(){return vivo.pong},caudal,grifo,ducha,remolino,plano:()=>vistaFuente.peso?{largo:vistaFuente.largo,real:viewLen,peso:vistaFuente.peso}:null,abrir:{ayuda:help,ajustes:()=>opcionesBrisa.ajustar(),partida:copias,fuentes:credits,info,comparar,accionesCerca,pararRuta,torre:tocarCinta,extraJulio,julios:verJulios,final:()=>despedida(true),estudio:abrirMesaCinta,carta,vuelta:ubicacionMar,radio:abrirMusica,foto:openCamera,toma:(...a)=>equipoN5.toma(...a),ensayo:(...a)=>equipoN5.ensayo(...a),arcade,paseo:iniciarPaseo},get portada(){return entrada},encuadre:id=>encuadre(id,vistas,here(id),floorAt),bolsa,cuadro:tick,abrirMenu,cuadroMenu:(dt=1/30,n=1)=>{for(let i=0;i<n;i++)menu.fotograma(0,dt)},get menu(){return menu},mercado,rutaSuper,postalOrilla,apoyos,servicio,mar,amigas,juntoAMar,visitar,audio,partida,comenzar,alternarBici,hallazgos,rutas,album,ubicar,temasCinta,salida,guardarPos,prefs,get carrera(){return carrera},get pedalea(){return montada},camino,ropa:cambiar,resetActions,runOtra:()=>usar(),opciones:()=>posibles,accion:()=>active,proxima:()=>near,floorAt,extras,pool,ritmo,start,player,camera,renderer,scene,shadow,life,motion,feet,setKeys(k){keys=k},jump,release(){space=false},setYaw(v){yaw=v},resetPose(x,z,a,h=.16){start(19);p.set(x,floorAt(x,z),z);swim=enAgua(p);bear(a);pitch=h;cameraFloor.copy(p);function bear(a){yaw=bearing=a}},shot(e,l,f=42){camera.position.set(...e);camera.lookAt(...l);fov(f);updateWorld(t,0,day,p,prefs.eco);shade.update(p,day,prefs.eco);extras.wc.espejos.dibujar(renderer,camera,player.root,t,prefs.eco);renderer.render(scene,camera)},wave(){active={type:'wave',pose:'wave',t:0,duration:1.65}},time:()=>t,sim(n,d=.06){for(let j=0;j<n;j++)tick(d,true)},get(){return {ground,banador,swim,glide,yaw,bearing,p:p.toArray(),near:near?.type,active:active?.type,mode,closest:closest.title,stats:renderer.info.render,stamps:prefs.stamps,vis:player.root.visible}},eye(e,l,f=57){camera.position.set(...e);camera.lookAt(...l);fov(f);player.root.visible=false;shadow.visible=false;feet.forEach(o=>o.visible=false);tracks.ocultar();shade.ocultar();life(t,.01,camera,p,bearing,null,false);extras.update(t,.016,camera,p);updateWorld(t,.016,day,p);extras.wc.espejos.dibujar(renderer,camera,null,t);renderer.render(scene,camera)},pose(x,z,a,h=.23){p.set(x,floorAt(x,z),z);yaw=a;pitch=h;cameraFloor.copy(p)},sun(v){day=dusk=v},stop(){last=Infinity},step(n=1,d=.04){for(let i=0;i<n;i++)tick(d)},goals,events,act,openCamera,exitCamera,places,raw(){return $('world').toDataURL('image/jpeg',.97)},walk,proximity,resolve,runAction}
 if(!DEBUG||!location.search.includes('still'))requestAnimationFrame(frame)
}
// Dejar pintar entre lotes costosos sin añadir tiempo mínimo de espera.
async function abrirCamping(){
 const viaje=window.llegada,instantaneo=DEBUG&&location.search.includes('still')
 try{
  for(const etapa of init()){
   viaje.avanzar(...etapa)
   if(!instantaneo&&!document.hidden)await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
  }
  viaje.terminar(instantaneo);entrada.arrancar()
 }catch(error){
  console.error(error)
  viaje.fallo()
 }
}
abrirCamping()
