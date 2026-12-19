import {laboratorio} from './postal-mar.js'
import {iniciarVoces,leerVoces} from './entonacion.js'
import {sitios,contar,senal,senalId,ritmoJan,sonidoParque,parque,paraContar,citaParque} from './historias.js'
import {icon,$} from './ui.js'

const dibujo={
 noa:'<path fill="#f06446" d="M27 33Q17 5 5 13Q2 33 23 37L9 49l14 1 4-11 5 17 10-7-8-13q20-4 22-24Q37 6 30 33"/><path stroke="#fff0b0" d="m11 18 11 11m27-11L36 29m-2 14 2 5"/><path fill="#ffc750" d="M22 30q6-5 12 0l1 7q-6 6-14 0Z"/>',
 jan:'<g fill="#e5f6f3"><path d="M18 46 41 22C42-1 67 5 51 24q-5 5-10 3L22 51c-6 5-9-1-4-5Z"/><path d="m42 45-19-22C26 7 8 2 8 14q0 12 11 13l19 23c5 6 9-1 4-5Z"/></g><path stroke="#398693" d="m51 13-5 6m-32-3 3 4"/><path stroke="#be4237" d="M30 13V6m14 27 9 2m-42 0 6-3"/>',
 plaza:'<path fill="#1e9189" d="M6 48 18 8h26l11 40h-5L41 13H21L11 48Z"/><path d="M23 13v23m14-23v23"/><rect x="17" y="34" width="26" height="7" rx="3" fill="#ef5e43"/><path stroke="#b65d34" d="m23 47 7 2 8-2"/>',
 orilla:'<circle cx="33" cy="27" r="13" fill="#ff9855"/><path d="M33 8V4m18 10 3-4m-37 4-3-4m-1 16H7m47 0h3"/><path fill="#51c5c6" d="M5 32q6 5 13 0t13 0 13 0 12 0v11q-5 5-12 0-7 6-13 0-7 5-13 0-7 5-13 0Z"/><path stroke="#197477" d="M18 50q6 4 13 0t13 0"/>'
}
export function pegatina(k){
 return '<svg class="pegatina" aria-hidden="true" viewBox="0 0 62 62"><circle cx="31" cy="31" r="30" fill="'+({noa:'#b8e4d7',jan:'#ffda7c',orilla:'#ffe2a6'}[k]||'#fbc4a7')+'"/><g stroke="#183d47" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round">'+(dibujo[k]||dibujo.plaza)+'</g></svg>'
}
function nota(k,a){
 const f=a.fila||{}
 if(k==='noa'){
  if(f.ana)return 'Ana llegó con el delantal puesto. Olía a vainilla.'
  if(f.vino)return 'Vi su pañuelo en primera fila. ¿Llegó Ana?'
  if(f.bus)return 'Probamos '+senal(f)+(f.bus===2?(f.noa===1?' con otra bici':' con las llaves'):' a solas')+'. Me guarda sitio delante.'
  if(f.noa)return 'Nuestra señal es '+senal(f)+'. '+(a.sonidos.includes(senalId(f))?'Ya puedo ponérsela.':'Quiero que la oiga en la cinta.')
  return 'Cada vez que se levanta la barrera, mira hacia la carretera.'
 }
 if(k==='jan'){
  if(f.bis)return 'El bis fue para su abuelo. ¡Llevaba una cucharilla de repuesto!'
  if(f.toco)return '¡Se atrevió a tocar! Quiero saber cómo le fue.'
  if(f.duo)return 'Ensayamos con '+sonidoParque(a)+'. Tocará en primera fila.'
  if(f.jan)return 'Nuestro ritmo es '+ritmoJan(f)+'. '+(a.sonidos.includes(23)?'Le voy a poner el parque.':'Nos falta el sonido del parque.')
  return 'Si te acercas a la terraza, se oyen unas cucharillas.'
 }
 if(k==='orilla')return f.ola===1?'La ola pequeña no cuenta. Todavía nos queda una.':f.ola===2?'Dejamos la grabadora boca abajo y nos quedamos calladas.':'Hay un rato del verano que a Mar nunca le sale en las fotos.'
 if(f.salto&&f.sitio===sitios[k].zona)return (f.salto===1?'Paramos de contar en dos y medio.':'Ninguna de las dos saltaba del columpio.')+' Fue en '+parque(f.sitio)+'.'
 if(f.otro)return 'Su parque favorito era Levante. Desde la terraza la veía su madre.'
 if(f.salto)return 'Me falta preguntarle cuál era su parque favorito.'
 return k==='plaza'?'A veces mira hacia el columpio que hay junto al murete.':'A Mar le gusta venir cuando se encienden las luces del bar.'
}
export function minifila(a){
 const f=a.fila||{},proxima=f.sitio===23?'levante':f.sitio===29?'plaza':citaParque(a)
 const id=['noa','jan',proxima,'orilla'].find(k=>paraContar(k,a)&&((k==='noa'&&f.noa)||(k==='jan'&&f.jan)||(k===proxima&&a.sonidos.includes(23))||(k==='orilla'&&a.sonidos.includes(32))))
 return `<button id="misHistorias">${pegatina(id||'noa')}<span>Primera fila<em>${id?sitios[id].nombre+' · '+sitios[id].lugar:'Noa, Jan y Mar'}</em></span>›</button>`
}
export function paginas(a){
 const f=a.fila||{}
 const orden=['noa','jan',f.sitio===29?'levante':'plaza','orilla',f.sitio===29?'plaza':'levante']
 if(!f.sitio&&citaParque(a)==='levante') [orden[2],orden[4]]=[orden[4],orden[2]]
 return `<div class="postales"><small>Álbum de Anahí · Julio de 2005</small><h2>Primera fila</h2>${orden.map(k=>{
  const s=sitios[k]
  return `<article>${pegatina(k)}<div><h3>${s.nombre} <span>${s.lugar}</span></h3><p>${nota(k,a)}</p></div><button data-amigo="${k}">${paraContar(k,a)?'Ir a ver':'Volver'} ${icon('north')}</button></article>`
 }).join('')}<button id="irPostalMar">${icon('cam')} Postal con Mar</button> <button class="cream" id="misFirmas">Volver al álbum</button></div>`
}
const compases={prueba:[0,.27],ritmo1:[0,.307,.921],ritmo2:[0,.614,.921]}
// Controlado por el mismo reloj que la marcha y la expresión facial.
// Al salir no quedan teclas, respuestas ni sonidos programados.
export function crearCharla({audio,prefs,partida,oir,salir,anotar,foto,senal,pasear,puedePasear}){
 const el=document.createElement('section')
 el.id='encuentro';el.hidden=true;el.tabIndex=-1;el.role='dialog';el.setAttribute('aria-modal','true')
 document.body.append(el)
 let actual,cap,k,paso,pendientes=[],transcurrido=0,lista,primero=false,pausa=0
 const carrete=laboratorio(el,audio,prefs,foto,()=>{$('volverPaseo')?.focus({preventScroll:true})})
 function pintar(texto,botones,titulo){
  const persona=sitios[k],quieta=actual.juntas
  const parque=k==='plaza'||k==='levante'
  if(parque&&partida.fila?.salto&&!quieta){
   if(!paso)botones.push(['H','Nuestro saludo',()=>senal(false)])
   if(k==='plaza'&&paso&&puedePasear())botones.unshift(['P','Juntas a la plaza',()=>{salir();pasear()}])
  }
  el.classList.toggle('respirar',pausa>0)
  el.classList.toggle('juntas',!!quieta)
  el.dataset.quien=k
  el.setAttribute('aria-label','Con '+persona.nombre)
  el.innerHTML=`<div class="bocadillo"><button id="dejarCharla" aria-label="Dejar la conversación" title="Volver · Esc">${icon('x')}</button>
   <div class="banda">${pegatina(k)}<strong>${persona.nombre}</strong><span>${persona.lugar}</span></div>
   <div aria-live="polite"><p>${texto}</p></div>
   <div class="respuestas">${botones.map(([letra,etiqueta,fn],i)=>`<button data-voz="${i}" class="${letra==='E'?'pasar':''}"><kbd>${letra}</kbd>${etiqueta}</button>`).join('')}</div>
  </div>`
  lista=[...el.querySelectorAll('[data-voz]')]
  lista.forEach((b,i)=>b.onclick=botones[i][2])
  $('dejarCharla').onclick=salir
  el.focus({preventScroll:true})
  const cartel=$('insignia')
  cartel.innerHTML=titulo||''
  cartel.hidden=!titulo
  if(!prefs.quieto&&!quieta)el.querySelector('p').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:164})
 }
 function voz(){
  audio.fx('talk',{respuesta:true,tono:k==='jan'?1.16:k==='noa'?.94:1.04})
 }
 function escenas(texto,n,replica=''){
  pendientes=[];transcurrido=0;actual.golpe=-1
  audio.fx('finConversacion')
  const notas=compases[n],fin=notas?.at(-1)
  // Jan marca en el aire el ritmo elegido. El ensayo no añade sonido,
  // ni tiene reloj aparte que pueda quedar en marcha tras cerrar el diálogo.
  const ensayo=notas?.length===3?1.228:0
  const espera=notas?.length?ensayo+fin+.368:typeof n==='number'?(partida.tomas?.[n]?1.58:.86):0
  const toma=n===23&&(k==='levante'||k==='plaza')
  iniciarVoces(actual,texto,replica,toma?1.648:espera)
  const v=actual.turno
  if(k==='noa'){
   const palabra=texto.search(/barrera|\bbus\b|autobús|parada|desde la entrada|ha pasado de largo/i)
   if(palabra>=0)v.barrera=v.inicio+v.otra.total*palabra/texto.length
  }
  pausa=0
  if(k==='orilla'&&replica){
   v.inicio=v.ella.total+1.184
   pausa=v.inicio
  }
  if(toma){v.toma=true;v.marPrimero=primero;primero=!primero}
  if(replica)audio.fx('talk',{respuesta:true,tono:1.23,ambiente:.79})
  pendientes.push([v.inicio,'voz'])
  // La segunda entrada respeta la pausa de la frase larga.
  if(v.otra.total>2.9)pendientes.push([v.inicio+v.otra.pausa+.109,'voz'])
  if(n==null)return ''
  if(typeof n==='number'){
   if(toma)pendientes.unshift([.396,'play',n])
   else oir(n)
   if(partida.tomas?.[n])pendientes.unshift([.82,'eco',n])
   return icon('music')+({0:'Timbre de N5',2:'Campanilla',23:sonidoParque(partida)})[n]+(partida.tomas?.[n]?(n===0?' + respuesta':' + llaves'):'')
  }
  if(!notas)return ''
  if(ensayo)v.ensayo=notas
  v.finRitmo=ensayo+fin+.186
  pendientes.unshift(...notas.map((u,i)=>[ensayo+u+.186,'ritmo',i]))
  return 'Cucharillas <span>'+notas.map((v,i)=>'<i style="margin-left:'+(i?32*(v-notas[i-1]):0)+'px"></i>').join('')+'</span>'
 }
 function quietud(){
  pausa=0
  if(partida.fila?.salto)senal(true,true)
  actual.juntas=true;actual.turno=null;actual.contesta=-1;actual.golpe=-1;pendientes=[]
  audio.escuchaN5(true)
  actual.dice=-1
  audio.fx('finConversacion')
  pintar('',[],null)
  el.querySelector('.respuestas').innerHTML=`<button id="juntasFoto" disabled>${icon('cam')} Postal <kbd>P</kbd></button><button class="pasar" id="volverPaseo"><kbd>E</kbd> Volver</button>`
  lista=[$('volverPaseo'),$('juntasFoto')]
  lista[0].onclick=salir
  lista[1].onclick=()=>{if(!carrete.activa)carrete.iniciar(actual)}
 }
 function terminar(n=1){
  const aprendiendo=!partida.fila?.salto&&(k==='plaza'||k==='levante')
  if(cap.guardar){
   const memoria=cap.guardar(n)
   Object.assign(partida.fila??={},memoria)
   anotar(k,cap.firma,cap.final(n))
  }
  if(aprendiendo)senal(true)
  paso=2
  const eco=cap.eco?.(n)
  const texto=cap.final(n),titulo=escenas(texto,eco,cap.opciones?.[n-1])
  pintar(texto,[['E',cap.mar?'Mirar el mar':'Hasta luego',cap.mar?quietud:salir]],titulo)
 }
 function seguir(){
  paso=1
  const opciones=cap.opciones?.map((q,i)=>[i+1,q,()=>terminar(i+1)])||[['E',cap.remate||(cap.final?'Seguir':cap.mar?'Mirar el mar':'Hasta luego'),cap.final?()=>terminar():cap.mar?quietud:salir]]
  pintar(cap.pregunta,opciones,escenas(cap.pregunta,cap.sonido))
 }
 function abrir(id,e){
  k=id;actual=e;cap=contar(k,partida);paso=0;eleccion=null
  actual.juntas=false;actual.contesta=-1
  el.hidden=false
  document.body.classList.add('conversando')
  for(const id of ['top','controls'])$(id).inert=true
  pintar(cap.saludo,[['E',cap.boton||'Seguir',seguir]],escenas(cap.saludo))
 }
 function cerrar(){
  if(!actual)return
  carrete.ocultar()
  if(actual.juntas)audio.escuchaN5(false)
  actual=null;pendientes=[];el.hidden=true;$('insignia').hidden=true
  el.innerHTML='';document.body.classList.remove('conversando')
  for(const id of ['top','controls'])$(id).inert=false
 }
 function tecla(c){
  if(carrete.activa)return carrete.tecla(c)
  const b=document.activeElement,indice=lista.indexOf(b)
  if(c==='Escape')return salir()
  if(c==='Tab'||c==='TabInversa'||c.startsWith('Arrow')){
   const op=[...lista,$('dejarCharla')].filter(o=>o.offsetWidth)
   const i=op.indexOf(b)
   op[(i+(c==='ArrowLeft'||c==='ArrowUp'||c==='TabInversa'?-1:1)+op.length)%op.length]?.focus()
  }else if(['Digit1','Digit2','Numpad1','Numpad2'].includes(c)&&paso===1&&cap.opciones)lista[Number(c.slice(-1))-1].click()
  else if(c==='KeyH'||c==='KeyP'&&!actual.juntas)lista.find(b=>b.querySelector('kbd')?.textContent===c.slice(-1))?.click()
  else if(c==='Enter'||c==='KeyE'||c==='Space'){
   if(b===$('dejarCharla')||indice>=0)b.click()
   else if(lista.length===1||actual.juntas)lista[0].click()
   else if(lista.some(b=>b.classList.contains('pasar')))lista.find(b=>b.classList.contains('pasar')).click()
   else lista[0].focus()
  }else if(c==='KeyP'&&actual.juntas)lista[1].click()
 }
 function tick(dt){
  if(!actual)return
  transcurrido+=dt
  if(pausa&&transcurrido>=pausa){pausa=0;el.classList.remove('respirar')}
  leerVoces(actual,transcurrido)
  if(actual.golpe>=0)actual.golpe+=dt
  while(pendientes.length&&transcurrido>=pendientes[0][0]){
   const [,tipo,i]=pendientes.shift()
   if(tipo==='voz')voz()
   else if(tipo==='play')oir(i)
   else if(tipo==='eco')oir(i,true)
   else{
    audio.fx('cucharas',{pan:.14*(i%2?1:-1),respuesta:true,tono:i===2?.86:1.08})
    actual.golpe=0
    $('insignia').querySelectorAll('i')[i]?.classList.add('tocada')
   }
  }
  carrete.avanzar(dt)
  if(actual.juntas&&actual.marTiempo>=.91&&lista[1].disabled)lista[1].disabled=false
 }
 const sello=document.createElement('div')
 sello.id='insignia';sello.hidden=true;document.body.append(sello)
 return {abrir,cerrar,tick,tecla,quietud,exponer:carrete.exponer,get activa(){return !!actual}}
}
