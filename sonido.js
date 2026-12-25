import {interpreta,nivelDe} from './estudio.js'
import {muestra} from './paisaje.js'
import {buclesBici,campana,crearAudioBici} from './bici-sonido.js'
// Motor de música por zonas, con una sola pista larga en memoria una vez terminado el fundido.
import {celesta} from './melodia.js'
import {crearEfectos,ponerVoz,prepararAmbiente} from './efectos.js'
import {crearPaisaje} from './paisaje.js'
import {recintoSonoro} from './entradas.js'
import temas from './temas.json'

const nombres=temas.map(o=>o.id)
const limite=(x,a,b)=>Math.max(a,Math.min(x,b))
const ajusteInicial={musica:.66,ambiente:.79,efectos:.82,voces:.77}

const columnas=new Set(['juegos','billares','supermercado','internet','oficina','botiquin','recepcion'])
function lugar(x,z,tarde,inside,tipo){
 if(tarde>.53)return 'tarde'
 if(z>=457)return 'mar'
 if(inside==='jonas'||tipo==='dance'||(x>216&&x<229&&z>=399&&z<412))return 'verbena'
 if((x>205&&x<223&&z>369&&z<399)||(x>576&&x<600&&z>338&&z<357)||(x>535&&z<101)||(x>338&&x<383&&z>112&&z<183))return 'parques'
 if(x>=235&&x<338&&z>=410&&z<446)return 'agua'
 if(inside==='bar'||inside==='comedor'||inside==='autoservicio'||(x>568&&z>320&&z<=338)||(z>=366&&z<410&&x>=230&&x<293))return 'levante'
 if(columnas.has(inside)||(x>=158&&x<260&&z<=228))return 'torre'
 if(z<165||z>=270&&z<367||x<147&&z<446||x>385&&z<446)return 'pinar'
 return 'n5'
}
export function crearSonido(prefs,save,refrescar,externo=false,caravanas=[]){
 const avances=caravanas.map(({x,z,a})=>[x,z,Math.cos(a),Math.sin(a)])
 function bajoLona(x,y,z){
  if(y>2.16)return false
  for(const [X,Z,c,s] of avances){
   const u=x-X,v=z-Z
   if(Math.abs(u)<4.4&&Math.abs(v)<4.4&&Math.abs(c*u+s*v)<2.767&&Math.abs(v*c-u*s-1.42)<1.4)return true
  }
  return false
 }
 let hilo=null,teclado,bajar=0,demostracion=false,ctx,principal,musica,fondo,fxbus,voces,efectos,paisaje,baile,duck,cue,reloj=0
 let enUso=false,enRadio=externo,automatico=!externo,enPausa=externo,activo=null,solicitud=0,repetir=false,umbral=-1
 let zona='torre',destino='torre',cambio=0,proximo=0,reanudar=0,retraso=0
 let actual=externo?nombres[0]:null,buscando=false,pista=null,espera=null,pendiente=null,ultimo=null,intervalo=-1,interior=false
 let escenaAnterior=null,ocupado=false
 const mix={}
 for(let k in ajusteInicial){
  const v=prefs.mezcla?.[k]
  mix[k]=Number.isFinite(v)?limite(v,0,1):ajusteInicial[k]
 }
 function nivel(k,v){
  if(!(k in mix)||!Number.isFinite(v))return
  mix[k]=limite(v,0,1);prefs.mezcla={...mix};save()
  volumenes(.034)
 }
 function suave(param,v,lag=.05){
  param.cancelScheduledValues(ctx.currentTime)
  param.setTargetAtTime(v,ctx.currentTime,lag)
 }
 function volumenes(lag){
  if(!ctx)return
  for(const [k,g] of Object.entries({musica,ambiente:fondo,efectos:fxbus,voces})){
   const escala=nivelDe(k,mix[k])
   suave(g.gain,escala,lag)
  }
 }
 function oculta(){return document.hidden&&!externo}
 function despertar(){
  if(!ctx||ctx.state==='running'||oculta()||!prefs.sound||!enUso)return
  ctx.resume()?.catch(()=>{})
 }
 let ambienteVivo,rueda,ecoCorto,ambienteCinta,proximoRuido=0
 function silenciarCinta(){
  if(ambienteCinta&&ctx){suave(ambienteCinta.g.gain,0,.063);ambienteCinta.src.stop(ctx.currentTime+.29);ambienteCinta=null}
 }
 function zonaCinta(id){
  if(!prefs.sound||!enUso||!ctx)return
  silenciarCinta()
  const src=ctx.createBufferSource(),g=ctx.createGain(),now=ctx.currentTime
  src.buffer=muestra(ctx,({0:'pino',2:'sala',23:'brisa',31:'vaso',32:'espuma'})[id],true);src.loop=true
  src.connect(g).connect(fondo);g.gain.value=0;g.gain.linearRampToValueAtTime(.052,now+.22);g.gain.setTargetAtTime(0,now+2.01,.31)
  src.onended=()=>{src.disconnect();g.disconnect();if(ambienteCinta?.src===src)ambienteCinta=null}
  src.start();src.stop(now+3.09);ambienteCinta={src,g}
 }
 function paisajeDetalle(s,n){
  if(cintaN5||armando||producto||n<proximoRuido||s.tour)return
  const {x,z,yaw}=s
  for(const [u,v,tipo,lim] of [[246.7,215,'llaves',6.5],[555,43,'ball',20],[218.8,194.8,'tap',8],[250,397,'plegar',9],[188.5,158.3,'cuerda',19],[241,362,'broche',13],[241,260,'cremallera',18],[581,331,'llaves',8]]){
    const d=Math.hypot(u-x,v-z)
    if(d>lim)continue
    efectos.fx(tipo,{pan:-.83*Math.sin(Math.atan2(u-x,v-z)-yaw),ambiente:.26*(1-.82*d/lim)})
    proximoRuido=n+9.7+Math.sin(n*.76)*3.81;return
  }
  proximoRuido=n+.732
 }

 // Abrir el audio del aparato cuesta un décimo de segundo la primera vez: mejor al cargar que al pulsar.
 let previo=null,bancoBici,ambiente
 if(!externo&&prefs.sound)try{
  previo=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
  // Dejar listos los nueve bucles sin arrancar el audio al dar el primer pedal.
  bancoBici=buclesBici(previo)
  bancoBici.timbre=campana(previo)
 }catch{}
 function anticipar(){
  if(!previo||ambiente)return
  try{
   ambiente=prepararAmbiente(previo)
   // Llenar la caché de los bucles del paisaje durante el enlace de
   // shaders. El primer paso por la piscina y la orilla solo los consulta.
   for(const nombre of ['brisa','pino','sala','fuente','vaso','chorro','rompiente','espuma'])muestra(previo,nombre,true)
  }
  catch(error){console.warn('Se cargarán los sonidos al usarlos',error)}
 }
 function preparar(){
  if(ctx)return true
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return false
  try{
   ctx=previo||new AC({latencyHint:'interactive'});previo=null
   const bus=(target,ganancia=1)=>{const a=ctx.createGain();a.gain.value=ganancia;a.connect(target);return a}
   const lim=ctx.createDynamicsCompressor()
   lim.threshold.value=-5;lim.knee.value=5;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.158
   lim.connect(ctx.destination)
   principal=bus(lim,0)
   // En el súper la música sale de los altavoces del techo: sin graves ni brillo, como un hilo musical.
   const techo=ctx.createBiquadFilter(),cono=ctx.createBiquadFilter();techo.type='highpass';techo.frequency.value=10;techo.Q.value=-3;cono.type='lowpass';cono.frequency.value=20000;cono.Q.value=-3;techo.connect(cono).connect(principal);hilo=[techo.frequency,cono.frequency,false]
   musica=bus(techo,0);fondo=bus(principal,0);fxbus=bus(principal,0)
   duck=bus(musica);baile=bus(musica)
   voces=bus(principal,0)
   efectos=crearEfectos(ctx,fxbus,!externo,voces,ambiente)
   if(!externo){
    const sala=ctx.createDelay(.12);sala.delayTime.value=.059
    ecoCorto=ctx.createGain();ecoCorto.gain.value=0
    fxbus.connect(sala).connect(ecoCorto).connect(principal)
   }
   if(!externo)rueda=crearAudioBici(ctx,fxbus,bancoBici)
   ambienteVivo=bus(fondo);paisaje=crearPaisaje(ctx,ambienteVivo)
   volumenes(.004);intensidad()
   if(!externo)cargar('pasos').then(b=>cue=b).catch(err=>console.warn('Verbena',err))
   return true
  }catch(error){console.warn('Audio',error);ctx?.close?.();ctx=null;return false}
 }
 async function cargar(id){
  if(pista?.id===id)return pista.buffer
  const el=document.getElementById('bso-'+id)
  if(!el)throw Error('Falta la pista '+id)
  if(el.dataset.audio){
   const respuesta=await fetch(el.dataset.audio)
   if(!respuesta.ok)throw Error('No se pudo cargar '+id)
   return ctx.decodeAudioData(await respuesta.arrayBuffer())
  }
  const cod=el.textContent
  let data
  if(Uint8Array.fromBase64)data=Uint8Array.fromBase64(cod)
  else{
   const bin=atob(cod);data=new Uint8Array(bin.length)
   for(let j=0;j<bin.length;j++)data[j]=bin.charCodeAt(j)
  }
  return await new Promise((ok,fail)=>ctx.decodeAudioData(data.buffer,ok,fail))
 }
 function detener(o,d=.18){
  if(!o||o.acabado)return
  o.acabado=true
  const n=ctx.currentTime,g=o.g.gain
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(n)
  else{const vol=g.value;g.cancelScheduledValues(n);g.setValueAtTime(vol,n)}
  g.linearRampToValueAtTime(0,n+d)
  o.src.stop(n+d+.008)
 }
 function sonar(buffer,donde,inicio,ataque,fin,esperar=.012){
  const src=ctx.createBufferSource(),g=ctx.createGain(),at=ctx.currentTime+esperar
  src.buffer=buffer;src.connect(g);g.connect(donde)
  g.gain.setValueAtTime(0,at)
  g.gain.linearRampToValueAtTime(1,at+ataque)
  const op={src,g,at,inicio,acabado:false}
  src.onended=()=>{src.disconnect();g.disconnect();if(!op.acabado)fin(op)}
  src.start(at,inicio)
  return op
 }
 function posicion(){
  if(!activo)return reanudar
  return limite(ctx.currentTime-activo.at+activo.inicio,0,activo.src.buffer.duration)
 }
 function final(o){
  if(activo!==o)return
  activo=null
  if(buscando)return
  reanudar=0
  if(enPausa)return
  if(enRadio){
   reproducir(repetir?actual:nombres[(nombres.indexOf(actual)+1)%nombres.length],0,'lista')
  }else if(!automatico)reproducir(actual,0,'lista')
  else proximo=ctx.currentTime+10.2+Math.random()*5
 }
 async function reproducir(id,seg=0,razon='zona'){
  if(!nombres.includes(id))return
  const antiguo=actual
  const n=++solicitud
  actual=id;reanudar=seg;proximo=0
  if(enPausa||!enUso||!prefs.sound||!preparar())return
  if(!oculta())despertar()
  buscando=true
  try{
   // Solo se descodifica una pista larga a la vez. Si se pulsa Siguiente repetidamente
   // saltamos directamente a la última selección sin acumular archivos.
   if(espera&&pendiente!==id){await espera.catch(()=>{});if(n!==solicitud)return}
   if(!espera||pendiente!==id){pendiente=id;espera=cargar(id)}
   const buffer=await espera
   if(n!==solicitud)return
   const busqueda=razon==='buscar',automatic=razon==='zona'
   // Caminando, deja terminar el compás de la pieza saliente. Los viajes del
   // mapa y las teclas de la cinta responden sin esperar una barra de compás.
   let esperar=.012
   if(razon==='caminar'&&activo&&pista){
    const t=temas.find(t=>t.id===pista.id)
    const barra=(t.compas==='4/4'?4:3)*60/t.bpm
    const resto=barra-posicion()%barra
    if(resto<barra&&posicion()+resto<t.duracion-2.67)esperar=Math.max(esperar,resto)
   }
   const fundido=busqueda?.035:razon==='caminar'?esperar+.174:automatic?1.16:.29
   const entrada=busqueda?.028:!activo?.032:automatic?1.33:.195
   if(activo)detener(activo,fundido)
   pista={id,buffer}
   activo=sonar(buffer,duck,limite(seg,0,Math.max(0,buffer.duration-.035)),entrada,final,esperar)
   reloj=ctx.currentTime
   reanudar=0
  }catch(err){
   if(n===solicitud){actual=antiguo;proximo=ctx.currentTime+18;console.warn('No se pudo leer '+id,err)}
  }finally{if(n===solicitud){buscando=false;espera=null}}
 }
 // El mismo reloj que reproduce los ataques gobierna los rótulos. Una partida
 // silenciada conserva la representación visual sin despertar AudioContext.
 let pararBaile,producto=null,ecoToma=null,armando=false,ensayo=false
 function prepararToma(si){
  armando=si
  intensidad()
 }
 function recogerNota(retardo=0){
  if(!ctx||!enUso||!prefs.sound||document.hidden)return
  ecoToma?.parar()
  const nota=(t,m,g,p)=>({canal:'musica',tipo:'nylon',t:t+retardo,g,pan:p,vel:2**((m-60)/12),dur:1.26})
  ecoToma=interpreta(ctx,{musica,ambiente:fondo,efectos:fxbus},{fin:1.92+retardo,eventos:[
   nota(.012,57,.16,-.21),nota(.048,69,.285,.14),nota(.289,66,.153,-.18),nota(.556,62,.202,.04)
  ]})
 }
 function estudio(si){ensayo=si;intensidad()}
 function interpretar(plan,ver,alFin){
  producto?.()
  let t=0,raf=0,marca=performance.now(),pista=null,sigue=true
  function detener(){
   if(!sigue)return
   sigue=false;cancelAnimationFrame(raf)
   pista?.parar();pista=null
   if(producto===detener)producto=null
   document.removeEventListener('visibilitychange',volver)
   intensidad()
  }
  function visibilidadPieza(){
   marca=performance.now()
   if(document.hidden){pista?.parar();pista=null}
  }
  function pulso(){
   if(!sigue||document.hidden)return
   const ahora=performance.now()
   if(prefs.sound&&enUso&&ctx&&ctx.state==='running'){
    if(!pista&&t<plan.fin-.08){
     pista=interpreta(ctx,{musica,ambiente:fondo,efectos:fxbus},plan,t)
     pista.desde=t
    }
    if(pista)t=pista.desde+Math.max(0,ctx.currentTime-pista.inicio)
    else t+=(ahora-marca)*.001
   }else{
    if(pista){pista.parar();pista=null}
    t+=(ahora-marca)*.001
   }
   marca=ahora
   ver?.(Math.min(plan.fin,t))
   if(t>=plan.fin){detener();alFin?.();return}
   if(sigue)raf=requestAnimationFrame(pulso)
  }
  function volver(){visibilidadPieza();if(!document.hidden){cancelAnimationFrame(raf);raf=requestAnimationFrame(pulso)}}
  // El navegador puede suspender también las animaciones de interfaz.
  document.addEventListener('visibilitychange',volver)
  producto=detener;intensidad()
  pulso()
  return detener
 }
 function acentos(plan){
  pararBaile?.parar()
  if(ctx&&prefs.sound&&enUso&&ocupado)pararBaile=interpreta(ctx,{musica,ambiente:fondo,efectos:fxbus},plan)
 }

 let cintaN5=false
 function escuchaN5(activa){cintaN5=activa;armando=false;intensidad()}
 // Una musiquilla de premio pide paso: la cinta se aparta mientras suena.
 let aparte=0
 function apartar(seg){if(!ctx)return;clearTimeout(aparte);aparte=setTimeout(()=>{aparte=0;intensidad()},seg*1000);intensidad()}
 function intensidad(){
  if(!ctx)return
  const nivel=aparte?.10:producto||ensayo?.009:ocupado?.023:cintaN5?.052:armando?.15:demostracion?.136:enRadio?1.25:1
  suave(duck.gain,nivel,nivel<.2?armando?.122:.042:.375)
  if(ambienteVivo)suave(ambienteVivo.gain,producto?.078:ensayo?.22:armando||cintaN5?1.13:1,.155)
 }
 function cortarBaile(){
  pararBaile?.parar();pararBaile=null
  if(!ocupado)return
  ocupado=false;detener(escenaAnterior,.19);escenaAnterior=null;intensidad()
 }
 function fx(id,s={}){
  if(!ctx||!enUso||!prefs.sound||document.hidden)return
  if(id==='respuestaN5')return rueda?.timbre(true)
  if(id==='bicibell')return rueda?.timbre()
  if(id==='door'){
   umbral=ctx.currentTime
   if(s.inside==='lona')return efectos.fx('wardrobe',s)
  }
  if(id==='dance'){
   cortarBaile()
   if(enPausa)return
   if(cue){
    ocupado=true;intensidad()
    escenaAnterior=sonar(cue,baile,0,.012,()=>{ocupado=false;escenaAnterior=null;intensidad()})
   }
   return
  }
  if(id==='pic')efectos.fx('carrete',{delay:.268,pan:-.102})
  if(id==='bis')return
  if(s.aparta)apartar(s.aparta)
  else if(id.startsWith('musica-'))apartar((s.dura||3.6)+(s.delay||0))
  efectos.fx(id,s)
 }
 const voz=i=>{if(ponerVoz(i))efectos?.olvidar()}
 function visibilidad(){
  if(!ctx)return
  clearTimeout(retraso)
  const visible=prefs.sound&&enUso&&!oculta()
  suave(principal.gain,visible?.936:0,visible?.061:.014)
  if(!visible)detenerNotas()
  rueda?.pausa(!visible);efectos.pausa(!visible);paisaje.pausa(!visible)
  if(visible)despertar()
  else retraso=setTimeout(()=>{if(!prefs.sound||!enUso||oculta())ctx.suspend()?.catch(()=>{})},105)
 }
 function activar(on){
  enUso=!!on
  if(on&&prefs.sound)preparar()
  visibilidad()
  if(on&&ctx&&!activo&&!buscando&&!enPausa&&actual&&!proximo)reproducir(actual,reanudar,'volver')
 }
 function interruptor(){
  prefs.sound=!prefs.sound;save();refrescar()
  if(prefs.sound)activar(true)
  else visibilidad()
 }
 function pedir(){
  if(!prefs.sound)interruptor()
  else if(!enUso||!ctx)activar(true)
  despertar()
 }
 function escuchar(id){
  // La botonera también puede utilizarse con la cinta en pausa.
  if(!actual&&!activo)enPausa=true
  pedir()
  fx(id,{x:200,z:250,speed:2.13,side:1,surface:id==='chancla'||id==='mojado'?'placa':undefined})
 }
 function detenerNotas(){
  teclado?.parar()
  clearTimeout(bajar);demostracion=false;intensidad()
 }
 function nota(n){
  if(!actual&&!activo)enPausa=true
  pedir()
  if(!ctx)return
  teclado??=celesta(ctx,fxbus)
  demostracion=true;intensidad()
  teclado.tocar(n)
  clearTimeout(bajar)
  bajar=setTimeout(()=>{demostracion=false;intensidad()},n===-1?2290:820)
 }
 function tocar(id){
  if(!nombres.includes(id))return
  const offset=id===actual?posicion():0
  const mismo=id===actual&&activo&&!enPausa
  automatico=false;pedir();enPausa=false
  if(!mismo)reproducir(id,offset,'manual')
 }
 function pausa(){
  if(!prefs.sound||!enUso){pedir();if(activo&&!enPausa)return}
  if(enPausa||(!activo&&!buscando)){
   enPausa=false;pedir();reproducir(actual||zona,reanudar,'manual')
  }else{
   enPausa=true;solicitud++;buscando=false;reanudar=posicion();detener(activo,.074);activo=null;espera=null;cortarBaile()
  }
 }
 function buscar(pos){
  if(!actual||!Number.isFinite(pos))return
  const dur=temas.find(t=>t.id===actual).duracion
  reanudar=limite(pos,0,dur-.035)
  if(!enPausa&&enUso&&prefs.sound)reproducir(actual,reanudar,'buscar')
  else if(activo){detener(activo,.029);activo=null}
 }
 function porZona(){
  if(externo){repetir=!repetir;return}
  automatico=true;pedir();enPausa=false
  if(actual!==zona||!activo)reproducir(zona,0,'zona')
 }
 function sala(t){
  if(!enRadio||!ctx||!enUso||!prefs.sound||oculta()||ctx.state!=='running'||mix.ambiente===0)return
  const p=ultimo||{x:184.6,z:135}
  paisaje.update(t,.1,{...p,inside:interior,yaw:0,tarde:zona==='tarde'?1:0,speed:0})
 }
 function radio(abierta){
  enRadio=abierta
  if(abierta){
   if(prefs.sound)activar(true)
   if(!actual||(!activo&&!enPausa&&!buscando))reproducir(zona,0,'radio')
  }
  intensidad()
 }
 function estado(){
  return {id:actual,posicion:posicion(),sonando:!!activo&&!enPausa&&!oculta()&&enUso&&prefs.sound,auto:externo?repetir:automatico,cargando:buscando,activo:prefs.sound,...mix}
 }
 function update(t,dt,s){
  if(!enUso||!prefs.sound||!ctx||document.hidden||ctx.state!=='running')return
  const n=ctx.currentTime
  if(n>=intervalo){
   intervalo=n+.081
   const antes=interior
   interior=recintoSonoro(s.x,s.y||0,s.z)
   if(ecoCorto)suave(ecoCorto.gain,String(interior).startsWith('wc')?.188:interior?.044:0,.14)
   {const si=interior==='supermercado';if(hilo[2]!==si){hilo[2]=si;suave(hilo[0],si?460:10,si?.22:.5);suave(hilo[1],si?2900:20000,si?.22:.5)}}
   if(!externo)paisajeDetalle(s,n)
   const z=s.tour?'torre':lugar(s.x,s.z,s.tarde,interior,s.tipo)
   const viaje=!!ultimo&&Math.hypot(s.x-ultimo.x,s.z-ultimo.z)>14
   if(!externo&&ultimo&&!viaje&&!s.tour&&s.tipo!=='door'&&Math.abs(s.speed)>.09&&antes!==interior&&n-umbral>.72){
    // Las hojas del súper son de cristal y ya suenan solas al abrirse (super/ambiente.js).
    if((interior||antes)!=='supermercado')fx('door',{sale:!interior,inside:interior||antes})
   }
   ultimo={x:s.x,z:s.z}
   if(destino!==z){destino=z;cambio=viaje?n-5:n}
   if(viaje||n-cambio>1.82||!actual)zona=z
   if(automatico&&!enPausa&&!buscando&&!ocupado&&!enRadio){
    if(!actual||actual!==zona&&(viaje||n-reloj>6.36)||!activo&&n>=proximo)reproducir(zona,0,viaje?'zona':'caminar')
   }
  }
  s.inside=interior||(bajoLona(s.x,s.y,s.z)?'lona':false)
  rueda?.update(t,dt,s);efectos.update(t,dt,s);paisaje.update(t,dt,s)
 }
 function ir(x,z,tarde){
  interior=recintoSonoro(x,0,z)
  zona=destino=lugar(x,z,tarde,interior)
  ultimo={x,z};intervalo=-1
  if(automatico&&prefs.sound&&enUso&&!enPausa&&(actual!==zona||!activo&&!buscando))reproducir(zona)
 }
 document.addEventListener('visibilitychange',visibilidad)
 for(const ev of ['pointerdown','pointerup','keydown'])window.addEventListener(ev,despertar,{passive:true,capture:true})
 return {anticipar,prepararToma,recogerNota,estudio,interpretar,acentos,escuchaN5,zonaCinta,silenciarCinta,pararBici:()=>rueda?.update(0,0,{bike:false}),activar,interruptor,update,fx,voz,escuchar,nota,detenerNotas,cortarBaile,nivel,tocar,sala,automatico:porZona,pausa,buscar,estado,radio,ir,
 ...(DEBUG?{diagnostico:()=>({ctx,principal,activo,automatico,zona,interior,cue,ocupado,duck,fxbus,voces,musica,fondo,pista})}:{})}
}
