import {aspecto} from './aspecto.js'
import {tiempos,teclaCinta} from './contactos.js'
// Grabaciones de la escena. El juego no pide el micrófono del dispositivo.
import {frase as llamada,notas as nombres,colores} from './melodia.js'
import {casete} from './casete.js'
import {picto} from './pictos.js'
export const etiquetasToma={
 0:['Solo mi timbre','Dos bicis en N5'],
 2:['Solo la campanilla','Con el llavero']
}
export const nombreToma=(p,id)=>etiquetasToma[id]?.[p.tomas?.[id]??0]
export function respuesta(audio,id){
 if(id===0)audio.fx('respuestaN5')
 if(id===2)audio.fx('llaves',{pan:.32,ambiente:1.13})
}

const botonesToma=(id,select)=>etiquetasToma[id].map((s,i)=>`<button data-toma="${i}" aria-pressed="${select===i}"><i>${'AB'[i]}</i><span>${s}</span></button>`).join('')
const barra=Array.from({length:48},(_,i)=>{
 const h=i%24,f=Math.exp(-.131*h)
 return '<i style="height:'+Math.round(4+33*f*(.45+.49*Math.abs(Math.cos(i*4.32))))+'px"></i>'
}).join('')
const boton=(id,p,texto,k='',extra='')=>`<button id="${id}" ${extra}><i>${picto(p)}</i><span>${texto}</span>${k?'<kbd>'+k+'</kbd>':''}</button>`
const caja=(lugar,rotulo,n,dentro)=>`<section class="magneto" role="dialog" aria-modal="true" aria-labelledby="fraseToma">
 <button id="fueraToma" aria-label="Volver al paseo" title="Volver · Esc">${picto('cerrar')}</button>
 <div class="cabToma"><div class="tapa">${casete(n)}</div><div class="lector"><small>${lugar}</small><strong id="fraseToma" role="status">${rotulo}</strong>${dentro}</div></div>`
const cerca=(id)=>id===0?'Calle N5':'Recepción'
export function grabadora({audio,prefs,partida,ordenador,cerrar,aceptar,finalizar}){
 const el=document.createElement('div')
 el.id='radioN5';el.hidden=true;document.body.appendChild(el)
 const $=s=>el.querySelector(s)
 let estado=null,proximo=0,reloj=0,cola=[],duo=false,primer=0
 function abrir(html){
  document.activeElement?.blur();el.innerHTML=html+'</section>';el.hidden=false
  document.body.classList.add('escuchandoN5')
  $('#fueraToma').onclick=()=>salir()
  audio.escuchaN5(true)
 }
 function salir(){
  if(!estado)return
  cola=[];estado=null;duo=false;reloj=0;el.hidden=true;el.replaceChildren()
  document.body.classList.remove('escuchandoN5');el.classList.remove('sonando')
  audio.escuchaN5(false);audio.detenerNotas();audio.silenciarCinta()
  cerrar()
 }
 const dice=(id,s)=>{$(id).querySelector('span').textContent=s}
 function rotulo(s){if($('#fraseToma'))$('#fraseToma').textContent=s}
 function agenda(t,fn){cola.push([t,fn])}
 function secuencia(){cola.sort((a,b)=>a[0]-b[0]);proximo=0;reloj=0}
 function nota(i){if(prefs.sound)audio.nota(i)}
 function muestra(id,cual,primera=false){
  cola=[]
  el.classList.remove('quieta')
  estado.id=id;estado.cual=cual;estado.guardando=false
  dice('#guardarToma',estado.prev?'Confirmar cambio':'Guardar en la cinta')
  for(const b of el.querySelectorAll('[data-toma]'))b.setAttribute('aria-pressed',Number(b.dataset.toma)===cual)
  $('.onda').classList.toggle('corta',!cual);el.classList.add('sonando')
  const texto=id===0?'¡Rin! Mi timbre':'¡Din! La campanilla'
  rotulo(texto)
  estado.repite=!primera
  if(!primera){
   rotulo('Rebobinando…')
   agenda(tiempos.cinta,()=>{
    audio.fx('tap');audio.fx(id===0?'bicibell':'bell');rotulo(texto)
   })
  }
  if(cual)agenda(id===2?.91:.82,()=>{respuesta(audio,id);rotulo(id===0?'¡Alguien me ha contestado!':'¡Las llaves del mostrador!')})
  if(id===2){audio.recogerNota(1.37);agenda(1.415,()=>rotulo('La guitarra recoge el La…'))}
  agenda(id===2?2.36:1.74,()=>{rotulo(estado.prev?'¿Cambiamos la toma?':'¿Qué guardamos para Mar?');el.classList.add('quieta');el.classList.remove('sonando')})
  secuencia()
 }
 function toma(id,yaSono=false,admiteEco=true){
  if(estado)return
  const prev=partida.sonidos.includes(id),cual=prev?(partida.tomas?.[id]??0):+admiteEco
  estado={id,cual,prev};duo=false
  const lugar=id===0&&!admiteEco?'En bici':cerca(id);estado.lugar=lugar
  abrir(caja(lugar+' · '+(prefs.sound?'Grabadora':'Sin sonido'),'Escucha…',partida.sonidos.length,`<div class="onda" aria-hidden="true">${barra}<b></b></div>`)+
  `<div class="elegirToma">${admiteEco?botonesToma(id,cual):'<span>Vuelve a N5 para grabar la respuesta del vecino.</span>'}</div>
  <div class="mandos">${boton('otraToma','rebobinar','Otra vez')}${boton('guardarToma','grabar','',ordenador?'E':'')}</div>`)
  for(const b of el.querySelectorAll('[data-toma]'))b.onclick=()=>muestra(id,+b.dataset.toma)
  $('#otraToma').onclick=()=>muestra(id,estado.cual)
  $('#guardarToma').onclick=()=>{
   if(estado.guardando)return
   const elegido=estado.cual
   // Una pulsación rápida no debe omitir el segundo sonido elegido.
   const hasta=elegido?(id===2?.945:.88):estado.repite?tiempos.cinta+.046:0
   if(reloj<hasta){
    estado.guardando=true
    dice('#guardarToma','Guardando…')
    agenda(hasta,()=>{salir();aceptar(id,elegido)})
    cola.sort((a,b)=>a[0]-b[0]);return
   }
   salir();aceptar(id,elegido)
  }
  muestra(id,cual,yaSono)
 }
 function fraseSonidos(id,inicio){
  agenda(inicio,()=>{
   rotulo(nombreToma(partida,id))
   if(prefs.sound)audio.zonaCinta(id)
   audio.fx(id===0?'bicibell':'bell')
  })
  if(partida.tomas?.[id]===1)agenda(inicio+.82,()=>respuesta(audio,id))
 }
 function fraseMar(inicio,desde,hasta,ritmo){
  for(let i=desde;i<hasta;i++)agenda(inicio+(i-desde)*ritmo,()=>{
   const n=llamada[i];nota(n)
   const pasos=el.querySelectorAll('.seis span')
   for(let j=0;j<pasos.length;j++)pasos[j].classList.toggle('suena',i===j)
   rotulo('Mar   ·   '+llamada.slice(desde,i+1).map(k=>nombres[k]).join('   '))
  })
 }
 function escoger(){
  estado.paso='elige';rotulo('¿Con cuál me contestas, '+aspecto.nombre+'?')
  const m=$('.mandos')
  m.innerHTML=[0,2].map((i,j)=>boton('',i?'campana':'bici',i?'Campanilla':'Mi timbre',ordenador?j+1:'','data-contesta="'+i+'"')).join('')
  for(const b of el.querySelectorAll('[data-contesta]'))b.onclick=()=>acompanar(+b.dataset.contesta)
 }
 function acompanar(id){
  if(estado.paso!=='elige')return
  estado.paso='suena';primer=id;cola=[];el.classList.add('sonando')
  $('.mandos').innerHTML='<span>La vuelta de N5  ·  '+aspecto.nombre+' y Mar</span>'
  fraseSonidos(id,0)
  fraseMar(1.96,3,6,.47)
  fraseSonidos(2-id,3.8)
  agenda(5.61,()=>{
   rotulo(partida.gotasN5?'¡Y la fuente lleva el ritmo!':'Ahora, a la vez…')
   if(partida.gotasN5)audio.fx('water',{pan:.23,ambiente:.79})
  })
  if(partida.gotasN5)agenda(12.44,()=>audio.fx('water',{pan:-.18,ambiente:.59}))
  // Reprise de seis notas, dos compases de seis corcheas.
  fraseMar(6.56,0,6,.45)
  fraseSonidos(id,9.3);fraseSonidos(2-id,11.1)
  fraseMar(12.88,0,6,.34)
  agenda(15.62,()=>{
   rotulo(partida.tomas?.[0]?'¡Hasta los vecinos hacen coro!':partida.tomas?.[2]?'Guardaremos las llaves para volver.':'Así sabré volver hasta con los ojos cerrados.')
   estado.paso='fin'
   $('.mandos').innerHTML=boton('bisN5','rebobinar','Otro orden')+boton('seguirN5','caminar','Seguir el paseo',ordenador?'E':'')
   el.classList.remove('sonando')
   $('#bisN5').onclick=()=>{escoger();acompanar(2-primer)}
   $('#seguirN5').onclick=salir
   finalizar(primer)
  })
  secuencia()
 }
 function ensayo(repeticion=false){
  if(estado)return
  estado={paso:'mar'};duo=true;cola=[]
  abrir(caja(repeticion?'Mi cinta · La vuelta de N5':'Mar · Junto a N5','¿Te acuerdas de nuestra canción?',partida.sonidos.length,`<div class="seis">${llamada.map(n=>'<span style="--tecla:'+colores[n]+'">'+nombres[n]+'</span>').join('')}</div>`)+
    `<div class="mandos"><span>Escucha a Mar y responde con tu cinta.</span></div>`)
  fraseMar(1.08,0,3,.54);agenda(2.94,()=>{escoger();if(repeticion&&partida.ensayoN5!=null)acompanar(partida.ensayoN5)});secuencia()
 }
 function tick(dt){
  if(!estado)return
  reloj+=dt
  while(proximo<cola.length&&cola[proximo][0]<=reloj)cola[proximo++][1]()
  if(!duo&&estado&&reloj<2.66)el.style.setProperty('--posicion',Math.min(1,reloj/(estado.id===2?1.93:1.68))*100+'%')
 }
 function tecla(k){
  if(k==='Escape')return salir()
  if((k==='Enter'||k==='Space')&&el.contains(document.activeElement))return document.activeElement.click()
  if(duo){
   if(k==='Digit1'||k==='Digit2')return $('[data-contesta="'+(k==='Digit1'?0:2)+'"]')?.click()
   if(k==='KeyE'||k==='Enter')return ($('#seguirN5')||$('[data-contesta]'))?.click()
  }else if(['KeyE','Enter','Space'].includes(k))$('#guardarToma')?.click()
  else if(['KeyA','Digit1'].includes(k))$('[data-toma="0"]')?.click()
  else if(['KeyD','Digit2'].includes(k))$('[data-toma="1"]')?.click()
  else if(k==='KeyH'||k==='KeyR')$('#otraToma')?.click()
 }
 function actualizarSonido(){
  if(estado?.lugar)$('.lector small').textContent=estado.lugar+' · '+(prefs.sound?'Grabadora':'Sin sonido')
 }
 return {actualizarSonido,get pulsacion(){return estado?.repite&&!duo?teclaCinta(reloj):0},get activa(){return !!estado},get duo(){return duo},get ritmo(){return estado?.paso==='suena'||estado?.paso==='fin'?reloj:-1},salir,toma,ensayo,tick,tecla}
}
