import {figura} from './bolsillos.js'
import {$,icon} from './ui.js'
import {dibujo} from './verano.js'

// Gráfica de la papelería de Anahí. Las tintas y los perfiles se comparten
// entre el sello postal, el lomo de la libreta y las fichas del plano.
export function litoral(tarde=false){
 const cielo=tarde?'#fb9b67':'#84d5cd',monte=tarde?'#ce6552':'#4aaba7'
 return `<svg aria-hidden="true" class="litoral" viewBox="0 0 360 224" preserveAspectRatio="xMidYMid slice">
 <path fill="${cielo}" d="M0 0h360v224H0z"/>
 <circle cx="238" cy="87" r="52" fill="#ffdb74"/>
 <path fill="#fff5ce" d="M0 56h24q18-20 35-6 15-27 47-8 23-5 37 15H0M269 67q10-16 31-12 17-28 38-9 9-8 22-4v25"/>
 <path fill="none" stroke="#1b4852" stroke-linecap="round" stroke-width="2.8" d="M202 36q7 0 11 5 5-6 11-7m8 16q5-2 10 2 4-6 9-6M156 68q5-1 8 3 4-4 9-4"/>
 <path fill="${monte}" d="M0 125l48-39 21 9 29-8 39 21 38-14 40 14 29-2 19-9 33 8 23-13 41 22v52H0"/>
 <path fill="#1c8190" d="M0 128h360v96H0z"/>
 <path d="M226 130l29 2-36 4 22 3-34 2 56 4-23 2-29-2 13-1-26-3 27-4-10-2 19-2Z" fill="#ffdf91"/>
 <path fill="#fff9dc" d="m279 131 15-26v26zm18-22v22h9zm-22 25h34l-7 5h-21zm-26 24h48l-17 2h-31zm71-12h43v3h-54z"/>
 <path fill="#ffeba4" d="M0 149q77-7 145 6t93 4q-37 14-99 17 102-1 136 12l85-5v41H0z"/>
 <path d="M0 137q74-18 126 1l65 12-36 9L0 169z" fill="#7d963e"/>
 <g stroke="#184656" stroke-width="2.4" stroke-linejoin="round"><path fill="#fff5d5" d="M99 142V31l10 2 21-4v113l-21 2z"/><path fill="#50888a" d="M99 142V31l9 3v110Z"/>
 <path d="M119 28V12l14 3-14 4" fill="#e8583f"/><path fill="#fffcdb" d="M94 26h41v15H94z"/></g>
 <path d="M112 48v86m6-86v86m6-86v86" fill="none" stroke="#cdb88a" stroke-dasharray="2 2" stroke-width="4"/>
 <text x="114.5" y="36.5" text-anchor="middle" fill="#bd412c" font-family="Lilita" font-size="9">CAMPING</text>
 <path fill="#173f50" d="M109 56q2-9 10-4 4 4 7 0l-2-4 6 2q-1 10-11 11z"/><path d="M111 73h16m-16 5h16" stroke="#cf5134" stroke-width="3"/>
 <path d="M56 202q-20-83-13-158m-1 52L11 46m33 55L79 33M15 224Q38 76 9 27" fill="none" stroke="#163c45" stroke-width="10"/>
 <path fill="#164651" d="M0 0h114Q96 17 80 17q14 3 14 17L72 45l-13-3-7 11-20 5-14-5L0 68zM0 179q12-19 28-14 26-38 52-6 15-35 42 0 10-3 29 10l-22 15-75 8 51 9-4 7-70 5-9 11H0z"/>
 <path fill="#33816c" d="M0 0h94Q63 27 46 15 42 35 0 27zM2 179q13-20 25-11l15 11q9-36 31-26l9 8q18-37 40-2l14 7-41-2-45 18Z"/>
 <path fill="#224750" d="M291 224q34-30 30-113h4q7 68-17 113zM324 115q-22 2-33 20 1-19 19-23-15-6-34-1 12-17 38-9-13-19-24-20 20-3 34 15 4-25 32-27-21 14-23 29 15-10 27-7v9l-22 7q13 5 18 23-15-13-24-11v20z"/>
 <path fill="#143e49" d="M0 207q20-16 47-4 9-26 46-18l19 11 21-4 27 11 95 8q15-24 47-13 21-32 58-19v45H0z"/>
 <path fill="#fff1ca" d="M115 183q19-7 38-6l27 2 48 7 30 1q-61 8-84-1-36-6-59-3"/>
 <path d="M129 175l23-33 26 33z" stroke="#903d2b" stroke-width="2" fill="#f36440"/><path d="M152 142l38-1 30 28-42 6z" fill="#ffae39"/><path fill="#1d4855" d="m152 151-11 24h23z"/>
 </svg>`
}
export const matasellos=`<svg class="matasellos" viewBox="0 0 142 84" aria-hidden="true">
 <g stroke="currentColor" fill="none" stroke-width="2"><circle cx="44" cy="42" r="37"/><circle cx="44" cy="42" r="32" stroke-width="1"/><path d="M12 32h64M12 53h64m6-24q12-9 27-1t29-1M82 40q12-9 27-1t29-1M82 51q12-9 27-1t29-1"/></g>
 <g fill="currentColor" text-anchor="middle"><text x="44" y="47" font-family="Nunito" font-size="12">JUL 05</text><text x="44" y="27" font-family="Lilita" font-size="15">N5</text><text x="44" y="66" font-family="Lilita" font-size="11">★</text></g></svg>`
export const sello=`<div class="selloPostal">${litoral(true)}<b>VILADECANS</b></div>${matasellos}`
export const franjas='<div aria-hidden="true" class="bandas"></div>'
export function escalas(valor){
 return '<div class="escalas" aria-hidden="true">'+[0,1,2,3,4].map(i=>'<i class="'+(i<valor?'llena':'')+'"></i>').join('')+'</div>'
}
export function cuaderno(panel,prefs){
 const el=$('content')
 el.onscroll=null
 el.classList.remove('desplazado')
 if(panel==='album')el.onscroll=()=>el.classList.toggle('desplazado',el.scrollTop>24)
 $('sheet').setAttribute('aria-label',el.querySelector('h2')?.textContent||'La Ballena Alegre')
 if(panel==='help'){
  const lista=el.querySelector('.guide'),intro=el.querySelector('p')
  lista.insertAdjacentHTML('beforebegin','<details class="teclasPost"><summary>Controles del juego</summary></details>')
  lista.previousElementSibling.append(lista)
  intro.insertAdjacentHTML('beforebegin','<details class="notaPost"><summary>El encargo de Mar</summary></details>')
  intro.previousElementSibling.append(intro)
  el.querySelector('h2').insertAdjacentHTML('afterend','<div class="vistasPost">'+litoral()+'</div>')
  const acciones=el.querySelector('.row')
  acciones.before($('resume'))
  const s=['masOpciones','miPartida','openM','abreRadio','scale','toggleV','source','door']
  for(let i=0;i<s.length;i++){
   let b=$(s[i]);if(!b)continue
   b.insertAdjacentHTML('afterbegin',icon(['menu','star','pin','music','sun','cam','photos','leave'][i]))
   acciones.append(b)
  }
  $('openM').textContent='Plano del camping';$('openM').insertAdjacentHTML('afterbegin',icon('pin'))
  el.querySelector('small').textContent='La Ballena Alegre   ·   Julio de 2005'
 }
 if(panel==='album'){
  el.querySelector('header').insertAdjacentHTML('beforeend',matasellos)
  el.querySelectorAll('[data-escena]').forEach((b,i)=>{
   b.insertAdjacentHTML('afterbegin','<small class="numeroPista">'+(i===5?'★':'0'+(i+1))+'</small>')
   if(b.classList.contains('hecha'))b.setAttribute('aria-label','Grabada · '+b.innerText)
  })
 }
 if(panel==='map'){
  const primer=el.querySelector('h2')
  primer.insertAdjacentHTML('beforebegin','<small class="localidad">Viladecans &nbsp; / &nbsp; Julio de 2005</small>')
  const elem=el.querySelector('[data-spot]')?.parentElement
  if(elem){
   elem.insertAdjacentHTML('beforebegin','<label class="buscaLugar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input id="buscarSitio" placeholder="Buscar por lugar o número" type="search" aria-label="Buscar en el plano"><span id="cuantos"></span></label><div id="sinSitio" hidden>Prueba con «piscina» o «N5».</div>')
   const busca=$('buscarSitio'),filas=Array.from(elem.querySelectorAll('[data-spot]'))
   const simple=q=>q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
   busca.oninput=()=>{
    const q=simple(busca.value)
    for(const b of filas)b.hidden=!!q&&!(simple(b.textContent).includes(q)||simple(b.textContent.replace(/^(\d\d)/,'$1 ')).includes(q))
    const n=filas.filter(b=>!b.hidden).length
    $('cuantos').textContent=n
    $('sinSitio').hidden=n!==0
    elem.scrollTop=0
   }
   busca.oninput()
   busca.onkeydown=e=>{
    if(e.code==='Escape'&&busca.value){busca.value='';busca.oninput();e.preventDefault();e.stopPropagation()}
    if(e.code==='Enter'){const b=filas.find(b=>!b.hidden);if(b){e.preventDefault();b.click();busca.blur();$('go').focus()}}
   }
  }
 }
 if(!prefs.quieto&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&['album','carta','pista','help','info','map','acerca','ajustes'].includes(panel)){
  el.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:168,easing:'ease-out'})
 }
}

// Miniaturas a escala de las acciones. Mantienen el mismo grosor de línea que las de la cinta.
const miniaturas={
 super:'<path fill="#36bf91" d="M6 22H58L53 54H11Z"/><path fill="#ffcc5e" d="M4 20H60V28H4Z"/><path d="M15 20 26 6m23 14L38 6M22 35l1 11m9-11v11m10-11-1 11" fill="none" stroke-width="5"/>',
 sign:'<path fill="#cb8a4c" d="M12 19h8v41h-8z"/><path fill="#1e7097" d="M4 10h42l15 14-15 14H4z"/><text x="12" y="31" font-family="Lilita" font-size="21" fill="white" stroke="none">CALLE</text>',
 tobogan:'<path fill="#e95138" d="M6 17h23v13H6z"/><path d="M8 16v-6a5 5 0 0 1 10 0v7m1 0v-6a5 5 0 0 1 10 0v6" stroke="#51696a" fill="none"/><path d="M8 30v27m12-27v27M8 37h12M8 46h12"/><path fill="#47b4df" d="M21 19h9c11 4 7 28 26 28h5v10h-8C31 57 32 30 21 29z"/><path d="M33 26q6 19 13 21" stroke="#bceff3" fill="none"/>',
 trepador:'<path fill="#a5d9bb" d="M3 47Q3 14 32 12q28 1 29 35z"/><path fill="none" d="M3 47l8-21 7 21 14-35 14 35 7-21 8 21m-49-21h41M18 47l14-20 14 20"/><circle fill="#f35d38" cx="32" cy="12" r="6"/><circle fill="#ffb434" cx="12" cy="26" r="5"/><circle fill="#209e8f" cx="53" cy="26" r="5"/>',
 muelle:'<path d="M31 33v4l10 4-16 5 16 5-10 5m-11 0h24" stroke-width="4" fill="none"/><path fill="#ffce59" d="M5 22q10 6 22 1Q22 9 37 7q14 0 13 13v8c0 19-44 17-45-6Z"/><path fill="#ea6842" d="M49 18l11 6-11 4Z"/><circle cx="40" cy="15" r="1.5"/><path d="M15 27q3 10 15 4" fill="none"/>',
 aguaFuente:'<path fill="#8bbbac" d="M20 53h24v7H20zm6-44h12v44H26z"/><path fill="#195e5e" d="M19 11q0-9 13-9t13 9Z"/><path fill="#f1ba6a" d="M32 17h20q5 0 5 6v5h-7v-4H32z"/><path fill="#71cbe9" d="M54 33q-11 14 0 15 11-2 0-15Z"/><path fill="#235c60" d="M23 32h18v7H23z"/>',
 lavabo:'<path fill="#9bc5cc" d="M18 27V13a12 12 0 0 1 24 0v5h-8v-5a4 4 0 0 0-8 0v14z"/><path d="M38 23v6m-6-5v4m12-4v4" stroke="#238bc6"/><path fill="#fffdf3" d="M6 32h52q0 12-18 17v11H24V49Q6 45 6 32Z"/><path fill="#92d7d0" d="M4 30h56v7H4z"/>',
 acceso:'<path fill="#ffecbc" d="M10 58V8h42v50z"/><path fill="#238b85" d="M12 8l26 7v45l-26-4z"/><circle cx="31" cy="34" r="3" fill="#ffca5a"/><path stroke-width="5" fill="none" d="M3 58h57"/>',
 toalla:'<path fill="#75b9c9" d="M11 48V16q11-10 21 0t21 0v32q-10 10-21 0t-21 0z"/><path fill="#fff7df" d="M11 24q10-10 21 0t21 0v9q-10 10-21 0t-21 0z"/><path d="M11 8v44m-4 4h8m38-48v44m-4 4h8" stroke-width="4"/>',
 caballo:'<path d="M31 33v4l10 4-16 5 16 5-10 5m-11 0h24" stroke-width="4" fill="none"/><path fill="#d48445" d="M6 22q8-11 18 2h7L40 7l7 3 6-4-1 8 9 9-5 7-8-4q-3 15-24 13T6 22Z"/><path fill="#f45b39" d="M17 21h14v9H17z"/><circle cx="47" cy="18" r="1.6"/>'
}
export function ilustrarAccion(e){
 const tipo=e.type==='ride'?e.ride?.id==='caballo'?'caballo':e.ride?.tipo:e.type
 const objeto=({bici:'bici',sonarN5:'timbre',bell:'timbre',prize:'caracola',ladder:'gafas',shower:'gota',rutaBici:'bandera',estreno:'cinta',photo:'camara',cotejo:'album',map:'plano',ice:'helado'})[tipo]
 // El único span de la acción es su texto. Las pruebas y ayudas lo leen aparte.
 if(objeto)return figura(objeto,'i')
 const nombre=({slide:'tobogan',subirSlide:'tobogan',water:'aguaFuente',door:'acceso',wash:'lavabo',laundry:'toalla'})[tipo]||tipo
 if(miniaturas[nombre])return `<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="#163f49" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${tipo==='sign'?miniaturas.sign.replace('CALLE',e.calle.codigo):miniaturas[nombre]}</svg>`
 const s=({bici:'bici',sonarN5:'llama',bell:'llama',ride:'parque',prize:'concha',ladder:'agua',shower:'agua',rutaBici:'bandera',stageUp:'musica',estreno:'cinta'})[e.type]
 return s?dibujo(s):icon(e.pin||({talk:'habla',photo:'cam',cotejo:'photos',tower:'tower',map:'map'})[e.type]||'pin')
}

export function familiar(prefs,key){
 const k=Object.keys(prefs.teclas||{}).find(i=>prefs.teclas[i]===key)||key
 return k.replace('Key','').replace('Space','Espacio').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowRight','→').replace('ArrowLeft','←')
}
export function prepararBotones(prefs){
 const b=$('bandeja')
 b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#ed6e3c" stroke="currentColor" stroke-width="2.2" d="M3 9h22v13H3z"/><path d="M10 9V5h8v4M3 15h22" stroke="currentColor" fill="none" stroke-width="2"/><path d="M8 13v5m12-5v5" stroke="#ffedac" stroke-width="3"/></svg>'
 b.setAttribute('aria-label','Abrir herramientas')
 b.title='Herramientas'
 $('more').setAttribute('aria-label','Pausa y ajustes')
 $('mini').setAttribute('aria-label','Abrir el plano del camping')
 $('otra').title='Ver todas las acciones · Mantén '+familiar(prefs,'KeyZ')
 $('otra').setAttribute('aria-haspopup','dialog')
 $('otra').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 5h1m0 7H3m0 7h1M9 5h12M9 12h12M9 19h12"/></svg>')
 const fila=$('utiles')
 for(let [k,label,tecla] of [['ropa','Ropa','T'],['light','Luz','L'],['cam','Postal','C'],['radioBtn','Radio','N'],['sound','Sonido','B'],['despejar','Vista limpia','U']]){
  const el=$(k);el.dataset.texto=label;el.dataset.atajo=tecla;el.setAttribute('aria-label',k==='despejar'?el.title:label+' · '+tecla)
  fila.append(el)
 }
 const cerrar=()=>{document.body.classList.remove('desplegar');b.setAttribute('aria-expanded','false')}
 b.setAttribute('aria-controls','utiles');cerrar()
 b.onclick=()=>{
  const abierto=document.body.classList.toggle('desplegar')
  b.setAttribute('aria-expanded',String(abierto))
  b.blur()
 }
 fila.addEventListener('click',e=>{if(e.target.closest('button'))cerrar()})
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#top'))cerrar()},{capture:true})
 document.addEventListener('focusin',e=>{if(!e.target.closest('#top'))cerrar()})
 return cerrar
}
