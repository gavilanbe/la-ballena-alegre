import {picto} from './pictos.js'
import {mando,vestirPanel} from './panel.js'
// La radio y la plaza comparten los índices, el ritmo y los colores.
import {casete} from './casete.js'
import {frase as patron,ritmo,notas,colores as color,teclaMusical} from './melodia.js'
import {partitura,lugarToma} from './partitura.js'
export function concierto(el,audio,terminar,partida){
 let libre=false,rapidez=401,fase=0,paso=0,oyendo=false,timers=[],fin=false,guiada=false,entrada=false,parar=null
 const plan=partitura(partida,'entrada')
 el.innerHTML=`<h2>La llamada de la torre</h2><b data-cab id="ronda"></b><div class="ensayo">
 <div id="ordenEscena">${casete({hechas:5})}<div><div class="piezasEscena">${plan.tramos.map(s=>'<i title="'+s.titulo+'">'+picto(s.icono)+'</i>').join('')}</div><div class="surco"><b></b></div></div><button id="sonidoCinta"></button></div>
 <div id="secuencia"></div>
 <div id="teclas">${notas.map((n,i)=>'<button data-tono="'+i+'" style="--tecla:'+color[i]+';--barra:'+i+'" aria-label="'+n+', tecla '+(i+1)+'"><b>'+n+'</b><kbd>'+(i+1)+'</kbd></button>').join('')}</div>
 <p id="aviso" aria-live="polite"></p><div class="row">${mando('oir','play','Oír frase','cream')}${mando('pista','ayuda','Ver notas','cream','aria-pressed="false"')}${mando('velEnsayo','crono','Despacio','cream','aria-pressed="false"')}${mando('libreEnsayo','nota','A mi aire','cream','aria-pressed="false"')}${mando('volverIntro','rebobinar','Mi entrada','cream')}</div></div>`
 vestirPanel('concierto',{quieto:true})
 const dice=(b,texto)=>b.querySelector('span').textContent=texto
 const $=s=>el.querySelector('#'+s),botones=[...el.querySelectorAll('[data-tono]')]
 const fichas=[...el.querySelectorAll('.piezasEscena i')]
 const luego=(f,n)=>timers.push(setTimeout(f,n))
 const frase=()=>patron.slice(0,[3,4,6][fase])
 function dibujar(){
  if(entrada)return
  $('ronda').textContent=libre?'Libre':(fase+1)+'/3'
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
  $('ordenEscena').classList.remove('sonando')
  el.querySelector('.surco b').style.width='100%'
  dice($('oir'),'Oír frase');$('volverIntro').disabled=false
 }
 function escuchar(){
  if(fin)return
  detener()
  paso=0;oyendo=true;dibujar();$('aviso').textContent='Escucha'
  frase().forEach((n,i)=>luego(()=>{suena(n);$('secuencia').children[i].classList.add('ok')},280+ritmo[i]*rapidez))
  luego(()=>{oyendo=false;dibujar();$('aviso').textContent=libre?'A tu aire':'Ahora tú'},415+(ritmo[frase().length-1]+1)*rapidez)
 }
 function introduccion(){
  if(fin)return
  detener();entrada=true;libre=false;paso=0
  $('libreEnsayo').setAttribute('aria-pressed','false')
  dice($('oir'),'Saltar');$('volverIntro').disabled=true
  $('ordenEscena').classList.add('sonando')
  $('ronda').textContent='Tu cinta'
  $('secuencia').textContent='Mar pone tu cinta'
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
   $('ronda').textContent=(i+1)+'/'+fichas.length
   $('secuencia').textContent=eco?s.respuesta:s.id===23?s.titulo:lugarToma[s.id]
   $('aviso').textContent=(audio.estado().activo?'':'Sin sonido · ')+s.titulo
  },escuchar)
 }
 function pulsa(i){
  if(oyendo||entrada||fin||!botones[i])return
  suena(i)
  if(libre){$('aviso').textContent=notas[i];return}
  if(frase()[paso]!==i%7){
   $('aviso').textContent=guiada?'Ahora, '+notas[frase()[paso]]:'Esa no. Sigue desde ahí.'
   return
  }
  paso++;dibujar();$('aviso').textContent='¡Así suena!'
  if(paso===frase().length){
   if(fase===2){fin=true;$('aviso').textContent='¡Que empiece el baile!';luego(terminar,850)}
   else{oyendo=true;luego(()=>{fase++;escuchar()},790)}
  }
 }
 botones.forEach((b,i)=>b.onclick=()=>pulsa(i))
 $('oir').onclick=escuchar
 $('volverIntro').onclick=introduccion
 $('velEnsayo').onclick=()=>{rapidez=rapidez===401?667:401;$('velEnsayo').setAttribute('aria-pressed',String(rapidez!==401));if(!entrada&&!libre)escuchar()}
 $('libreEnsayo').onclick=()=>{
  if(fin)return
  detener();libre=!libre;paso=0;dibujar()
  $('libreEnsayo').setAttribute('aria-pressed',String(libre))
  if(libre)$('aviso').textContent='A tu aire'
  else escuchar()
 }
 $('pista').onclick=()=>{guiada=!guiada;$('pista').setAttribute('aria-pressed',String(guiada));dibujar()}
 audio.estudio(true);introduccion()
 return {tecla(k){const n=teclaMusical(k);if(n>=0)pulsa(n)},salir(){detener();audio.estudio(false)}}
}
