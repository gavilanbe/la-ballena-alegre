// Pequeñas ilustraciones vectoriales originales. Comparten tinta con el logo de la ballena.
const signos={
 bolsa:'<path fill="#fcb657" d="M22 18V8q10-6 20 0v10"/><rect x="4" y="29" width="56" height="23" rx="6" fill="#1eae99"/><rect x="11" y="12" width="42" height="46" rx="11" fill="#ef623c"/><path fill="#ff9561" d="M10 28V18q0-6 7-6h30q7 0 7 6v10Q32 37 10 28Z"/><rect x="17" y="38" width="30" height="16" rx="5" fill="#ffad47"/><path d="M20 24v11m24-11v11" stroke-width="6"/><path stroke="#fff1bc" d="M22 43h19M21 17h19"/>',
 bici:'<g fill="#e4f2dc" stroke-width="4"><circle cx="14" cy="40" r="11"/><circle cx="50" cy="40" r="11"/></g><path d="M33 40H14l9-15 20-3-10 18-12-20m29 20-9-24h6" stroke-width="4.2" stroke="currentColor"/><path d="M17 19h8m15-3 6-1m-15 27 4-4"/><circle cx="33" cy="40" r="2" fill="#ffc438"/>',
 chapa:'<circle cx="32" cy="32" r="28" fill="#e48328"/><circle cx="32" cy="30" r="26" fill="#ffcf4d"/><path d="M15 27a17 17 0 0114-14" stroke="#fffadc" stroke-width="5"/><path fill="#fffae2" stroke="#d87922" d="M32 14l4.8 10.1 11 1.8-8 7.6 2 11L32 39l-10 5.5 2-11-8-7.6 11-1.8z"/>',
 cinta:'<rect x="3" y="11" width="58" height="42" rx="8" fill="#ff7850"/><rect x="9" y="16" width="46" height="24" rx="5" fill="#fff5c9"/><circle cx="20" cy="30" r="5"/><circle cx="44" cy="30" r="5"/><path d="M15 52l3-7h28l3 7" fill="#ffbe47"/>',
 llama:'<rect x="6" y="44" width="52" height="9" rx="4" fill="#ca7044"/><path d="M11 40a21 21 0 0142 0zM32 18v-6m-5-1h10" fill="#ffc653"/><path d="M18 34l5-6" stroke="white"/>',
 rampa:'<path d="M6 54l8-40h12m-19 31h16M9 34h14M11 24h11" fill="none" stroke="#a6662d" stroke-width="5"/><path d="M15 22V10q0-9 10-4l5 4v13" fill="#ffb24c"/><path d="M12 16l18-1C46 19 35 44 59 42v11C29 55 37 26 19 26h-7z" fill="#3ec3df"/><path d="M17 28v25m10-21 2 21M7 55h29" stroke-width="4"/>',
 salto:'<path d="M13 57h38M31 33c-33 10 34 8 0 16l2 8" stroke-width="5"/><path d="M20 20Q16-1 35 6q14 6 9 23l14-6Q55 42 23 38l4-13Z" fill="#ffcf51"/><path d="M20 13L4 18l16 5Z" fill="#f66c41"/><circle cx="30" cy="14" r="2"/><path d="M39 26l-9-3q4 13 14 5Z" fill="#fb9343"/>',
 redTrepa:'<path d="M4 51Q6 10 31 10t29 41Z" fill="#abe0c3"/><path d="M4 51Q6 10 31 10t29 41M32 10Q18 19 18 51M32 10q14 9 14 41M10 28h44M6 40h52M32 10v41" fill="none" stroke="#bb4a33" stroke-width="4"/>',
 parque:'<path stroke-width="6" d="M6 54l8-40h36l8 40" stroke="#ed7648"/><path d="M20 14v23m24-23v23"/><path fill="#24bea4" d="M16 36q16 4 32 0v8q-16 4-32 0Z"/><path d="M10 14h44" stroke-width="6"/>',
 agua:'<path fill="#56ccee" d="M32 5Q14 29 14 39a18 18 0 0036 0Q50 29 32 5Z"/><path d="M21 38q0 8 8 11" stroke="#fff" stroke-width="5"/>',
 concha:'<path fill="#fd997c" d="M23 51 5 35q-4-10 6-13 2-10 12-8 9-11 18 0 10-2 12 8 10 3 6 13L41 51l2 5H21z"/><path d="m13 26 12 17m26-17L39 43M25 21l5 22m9-22-5 22" stroke="#fff0b7"/>',
 musica:'<path fill="#45bdb0" d="M19 48V16l33-6v32h-5V23l-23 4v21z"/><g fill="#ff805f"><ellipse cx="14" cy="48" rx="10" ry="8"/><ellipse cx="42" cy="42" rx="10" ry="8"/></g>',
 freno:'<circle cx="32" cy="32" r="26" fill="#ef674d"/><path stroke="#fff" stroke-width="8" d="M17 32h30"/>',
 rayo:'<path fill="#ffbf3e" d="M27 6h23L36 26h15L19 58l7-23H12Z"/>',
 iman:'<path fill="#ff755f" d="M8 11h15v23a9 9 0 0018 0V11h15v23a24 24 0 01-48 0Z"/><path d="M8 20h15m18 0h15"/>',
 premio:'<path d="M14 9 30 39 40 33 31 9z" fill="#f25d44"/><path d="M50 9 34 39 23 33 33 9z" fill="#48c5b4"/><circle cx="32" cy="40" r="18" fill="#ffc953"/><path d="m32 28 3 8 9 1-7 6 2 8-7-5-7 5 2-8-7-6 9-1z" fill="#fff4ba" stroke="none"/>',
 bandera:'<path d="M11 57V8h43v30H11" fill="#fff4dd" stroke-width="4"/><path d="M12 9h14v14H12zm14 14h14v14H26zm14-14h14v14H40z" fill="#1b414c"/>'
}
export function dibujo(id,c='#17a391'){
 return `<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" style="color:${c}" stroke="#163f49" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">${signos[id]}</svg>`
}
export function casete(n){
 const rueda=x=>`<circle cx="${x}" cy="68" r="19" fill="#143a44"/><circle cx="${x}" cy="68" r="10.8" fill="#fff8d9" stroke="#769995" stroke-width="4.5" stroke-dasharray="3.5 7.8"/>`
 return `<svg aria-hidden="true" class="cassette" viewBox="0 0 230 150"><rect x="4" y="8" width="222" height="137" rx="14" fill="#133b4b"/><rect x="4" y="4" width="222" height="133" rx="13" fill="#ffc34e" stroke="#163c48" stroke-width="6"/><rect x="13" y="14" width="204" height="95" rx="9" fill="#fffbdf"/>
 <path fill="#f36442" d="M13 44h204v48H13z"/><path fill="#f59a4c" d="M13 85h204v8H13z"/><path fill="#29a290" d="M13 93h204v6H13z"/>
 <text x="115" y="36" text-anchor="middle" fill="#184757" font-family="Lilita" font-size="18">VERANO DEL 05</text>
 <rect x="32" y="48" width="166" height="40" rx="20" fill="#1c5457"/>${rueda(53)}${rueda(177)}
 <rect x="78" y="57" width="74" height="22" rx="5" fill="#103241"/>
 ${Array.from({length:5},(_,i)=>'<rect x="'+(83+13*i)+'" y="61" width="10" height="14" rx="2" fill="'+(i<n?'#ffcd59':'#618485')+'"/>').join('')}
 <path fill="#f29d38" stroke="#183d47" stroke-width="3" d="M37 139l8-23h140l8 23Z"/><g fill="#173f49"><circle cx="69" cy="129" r="5"/><circle cx="161" cy="129" r="5"/><circle cx="18" cy="124" r="3"/><circle cx="212" cy="124" r="3"/></g></svg>`
}
export function portada(){
 document.querySelector('.year').innerHTML='Viladecans <span>✦</span> Julio de 2005'
 document.querySelector('#introMap').textContent='Paseo libre'
}
export function juegoUI(){
 return `<button id="contador" title="Ver mis chapas"></button><button id="album" title="Abrir la mochila · J"></button>`
}
// La radio y la plaza comparten los índices, el ritmo y los colores.
import {frase as patron,ritmo,notas,colores as color,teclaMusical} from './melodia.js'
import {partitura,lugarToma} from './partitura.js'
export function concierto(el,audio,terminar,partida){
 let libre=false,rapidez=401,fase=0,paso=0,oyendo=false,timers=[],fin=false,guiada=false,entrada=false,parar=null
 const plan=partitura(partida,'entrada')
 el.innerHTML=`<div class="ensayo plazaJulio"><small>La última verbena <span>&nbsp; · &nbsp; Anahí y Mar</span></small><h2>La llamada de la torre</h2>
 <div id="ordenEscena">${casete(5)}<div><div class="piezasEscena">${plan.tramos.map(s=>'<i title="'+s.titulo+'">'+dibujo(s.icono)+'</i>').join('')}</div>
 <div class="surco"><b></b></div></div></div>
 <b id="ronda"></b><div id="secuencia"></div>
 <div id="teclas">${notas.map((n,i)=>'<button data-tono="'+i+'" style="--tecla:'+color[i]+';--barra:'+i+'" aria-label="'+n+', tecla '+(i+1)+'"><b>'+n+'</b><span>'+(i+1)+'</span></button>').join('')}</div>
 <p id="aviso" aria-live="polite"></p><div class="row"><button id="oir" class="cream">Escuchar otra vez</button><button id="pista" class="cream" aria-pressed="false">Mostrar notas</button><button id="velEnsayo" class="cream">Más lento</button><button id="libreEnsayo" class="cream">Ensayo libre</button></div>
 <div class="entradaPie"><button id="sonidoCinta"></button><button id="volverIntro">↻ Oír mi entrada</button></div></div>`
 const $=s=>el.querySelector('#'+s),botones=[...el.querySelectorAll('[data-tono]')]
 const fichas=[...el.querySelectorAll('.piezasEscena i')]
 const luego=(f,n)=>timers.push(setTimeout(f,n))
 const frase=()=>patron.slice(0,[3,4,6][fase])
 function dibujar(){
  if(entrada)return
  $('ronda').textContent=libre?'Ensayo libre':'Toma '+(fase+1)+' de 3'
  $('secuencia').innerHTML=frase().map((n,i)=>`<b style="--tecla:${color[n]}" class="${i<paso?'ok':guiada||oyendo?'ver':''}">${i<paso||guiada||oyendo?notas[n]:'·'}${i<paso||guiada||oyendo?'<em>'+(i<paso?'✓':n+1)+'</em>':''}</b>`).join('')
  botones.forEach((b,n)=>b.classList.toggle('suave',!libre&&!frase().includes(n%7)))
 }
 function suena(n){
  if(audio.estado().activo)audio.nota(n)
  const b=botones[n]
  b.classList.add('tocada');luego(()=>b.classList.remove('tocada'),300)
 }
 function detener(){
  parar?.();parar=null
  timers.forEach(clearTimeout);timers=[];audio.detenerNotas();oyendo=false;entrada=false
  botones.forEach(b=>b.classList.remove('tocada'))
  fichas.forEach(b=>b.classList.remove('asi'))
  $('ordenEscena').classList.remove('girando')
  el.querySelector('.surco b').style.width='100%'
  $('oir').textContent='Oír frase';$('volverIntro').disabled=false
 }
 function escuchar(){
  if(fin)return
  detener()
  paso=0;oyendo=true;dibujar();$('aviso').textContent='Mira las láminas y escucha la frase.'
  frase().forEach((n,i)=>luego(()=>{suena(n);$('secuencia').children[i].classList.add('ok')},280+ritmo[i]*rapidez))
  luego(()=>{oyendo=false;dibujar();$('aviso').textContent=libre?'Toca a tu aire.':'Tu turno. Toca la misma secuencia.'},415+(ritmo[frase().length-1]+1)*rapidez)
 }
 function introduccion(){
  if(fin)return
  detener();entrada=true;libre=false;paso=0
  $('libreEnsayo').textContent='Ensayo libre'
  $('oir').textContent='Saltar entrada';$('volverIntro').disabled=true
  $('ordenEscena').classList.add('girando')
  $('ronda').textContent='Mar pone tu cinta'
  $('secuencia').textContent='Un momento…'
  botones.forEach(b=>b.classList.add('suave'))
  let marca=''
  parar=audio.interpretar(plan,t=>{
   const i=Math.min(plan.tramos.length-1,Math.max(0,Math.floor((t-plan.tramos[0].t)/plan.largo)))
   el.querySelector('.surco b').style.width=t/plan.fin*100+'%'
   const s=plan.tramos[i],eco=s.eco&&s.eco<t
   const ahora=i+'-'+!!eco+'-'+audio.estado().activo
   if(marca===ahora)return
   marca=ahora
   fichas.forEach((b,j)=>b.classList.toggle('asi',i===j))
   $('ronda').textContent='Tu cinta   ·   '+(i+1)+' de '+fichas.length
   $('secuencia').textContent=eco?s.respuesta:s.id===23?s.titulo:lugarToma[s.id]
   $('aviso').textContent=(audio.estado().activo?'':'Sin sonido · ')+s.titulo
  },escuchar)
 }
 function pulsa(i){
  if(oyendo||entrada||fin||!botones[i])return
  suena(i)
  if(libre){$('aviso').textContent='♪ '+notas[i]+' · Prueba otras combinaciones';return}
  if(frase()[paso]!==i%7){
   $('aviso').textContent=guiada?'Sigue con '+notas[frase()[paso]]+' · '+(frase()[paso]+1):'Sigue desde la última nota acertada.'
   return
  }
  paso++;dibujar();$('aviso').textContent='¡Así suena!'
  if(paso===frase().length){
   if(fase===2){fin=true;$('aviso').textContent='¡Cinta lista! Que empiece el baile.';luego(terminar,850)}
   else{oyendo=true;luego(()=>{fase++;escuchar()},790)}
  }
 }
 botones.forEach((b,i)=>b.onclick=()=>pulsa(i))
 $('oir').onclick=escuchar
 $('volverIntro').onclick=introduccion
 $('velEnsayo').onclick=()=>{rapidez=rapidez===401?667:401;$('velEnsayo').textContent=rapidez===401?'Más lento':'Ritmo normal';if(!entrada&&!libre)escuchar()}
 $('libreEnsayo').onclick=()=>{
  if(fin)return
  detener();libre=!libre;paso=0;dibujar()
  $('libreEnsayo').textContent=libre?'Volver al reto':'Ensayo libre'
  if(libre)$('aviso').textContent='Toca a tu aire. Para repetir esta frase, pulsa Oír frase.'
  else escuchar()
 }
 $('pista').onclick=()=>{guiada=!guiada;$('pista').textContent=guiada?'Ocultar notas':'Mostrar notas';$('pista').setAttribute('aria-pressed',String(guiada));dibujar()}
 audio.estudio(true);introduccion()
 return {tecla(k){const n=teclaMusical(k);if(n>=0)pulsa(n)},salir(){detener();audio.estudio(false)}}
}
