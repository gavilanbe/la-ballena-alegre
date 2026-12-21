// Tres maneras de recorrer el último julio. Son recuerdos de ficción.
import {corte,partitura,motivoB} from './partitura.js'
import {posdata} from './historias.js'
import {casete} from './casete.js'
import {dibujo} from './verano.js'
import {litoral,franjas,matasellos} from './cuaderno.js'
const $=s=>document.getElementById(s)
export const rutasJulio=[
 {nombre:'La bici de N5',lugar:'N5',inicio:20,orden:[0,2,23,31,32,22],icono:'bici',
  carta:'Te dejo mi bici junto a la flecha azul de N5. Toca el timbre y espera un poco. Igual te contesta alguien…',
  sitio:'La torre',pista:'Escucha al pie de la torre',x:188,z:142,zona:19,radio:6,
  texto:'Mar dice que, si cantas mirando hacia arriba, la torre te devuelve la canción. ¿Te acuerdas de cómo empezaba?',
  fragmento:'Re · La · Si',respuesta:'La llamada de la torre',recuerdo:'En diciembre, cuando oiga esas tres notas, voy a mirar hacia arriba. Aunque esté en casa.'},
 {nombre:'Las cucharillas de Jan',lugar:'Levante',inicio:29,orden:[23,32,31,0,2,22],icono:'rampa',
  carta:'Empieza por el parque de Levante. Jan dice que desde el bar se oye hasta cómo cogemos aire antes de bajar por el tobogán. La bici te espera en N5.',
  sitio:'El bar de Levante',pista:'Busca las cucharillas',x:577.3,z:338,zona:11,radio:5.8,
  texto:'Jan se ha dejado dos cucharillas dentro de un vaso. Una golpea el cristal dos veces. La otra siempre llega un poco tarde.',
  fragmento:'Tin, tin… tan',respuesta:'Las cucharillas del bar',recuerdo:'He intentado tocar lo de Jan con las cucharillas de casa. Creo que el secreto estaba en el vaso del bar.'},
 {nombre:'Una ola para diciembre',lugar:'La orilla',inicio:32,orden:[32,31,23,2,0,22],icono:'concha',
  carta:'Esta vez empieza por la concha de la orilla. Deja un hueco al final de la cinta. Quiero oír el mar cuando nos toque ponernos el abrigo. La bici sigue en N5.',
  sitio:'El espigón',pista:'Escucha en el espigón',x:159.55,z:548,zona:34,radio:5.7,
  texto:'En la punta del espigón suena algo que apenas se oye desde la arena. Primero una gaviota. Después el agua vuelve entre las piedras.',
  fragmento:'Gaviota · espuma',respuesta:'El agua del espigón',recuerdo:'He sacudido las zapatillas encima de la cama. Todavía salía arena del espigón. No se lo digas a mamá.'}
]
export const rutaDe=a=>rutasJulio[a.julio]||rutasJulio[0]
export function primeraLinea(a){
 const c=corte(a)
 const juego=c.juego.split('-')[1]
 const parque=juego==='esfera'?'La esfera dando vueltas y tú empeñada en subirte otra vez.':juego==='casita'?'Los pasos en la casita del parque. Me acuerdo de lo bien que nos escondíamos ahí.':juego==='tobogan'?'Ese segundo de silencio justo antes de bajar por el tobogán.':juego==='muelle'?'El muelle, que chirriaba incluso después de bajarnos.':juego==='trepador'?'El golpecito de las zapatillas en la última barra.':'Las cadenas al volver hacia atrás en el columpio.'
 return [
  'He rebobinado hasta el principio.',
  ({0:c.doble(0)?'Tu timbre y, desde el otro lado del seto, la bici que te contestó.':'Tu timbre, justo en la curva de N5.',2:c.doble(2)?'La campanilla y aquellas llaves que sonaban detrás del mostrador.':'La campanilla de cuando llegábamos cargadas de bolsas.',23:parque,31:'El chapuzón. ¡Se oye hasta el agua que me cayó encima!',32:'El mar. Me había olvidado de lo cerca que sonaba.'})[c.sonidos[0]]
 ].join(' ')
}
export function nombreDe(a){return (a.numero?'Verano '+a.numero:'Primer verano')+' · '+rutaDe(a).lugar}
export function cabecera(a,hayGuardados){
 const q=rutaDe(a)
 const extra=a.margen?('Grabado · '+q.respuesta):q.pista
 return `<div class="papelB"><button id="extraJulio">${dibujo('musica')}<span><small>Cara B · Opcional</small>${extra}</span></button>${a.fin?'<button id="verCarta">Carta de Mar</button>':''}${a.fin||a.numero||hayGuardados?'<button id="verJulios">Mis veranos</button>':''}</div>`
}
export function mostrarJulios(a,archivos,{sheet,nuevo,abrir,descargar,volver}){
 const muestra=(v,i)=>`<div class="archivoJulio">${dibujo(rutaDe(v).icono)}<div><b>${nombreDe(v)}</b><small>${v.fin?'Después de la verbena':v.sonidos.length+' de 5 sonidos'}${v.margen?' · Cara B':''}</small></div>${i<0?'<em>En juego</em>':'<button data-abrir="'+i+'">Continuar</button>'}<button data-copia="${i}" aria-label="Descargar copia de ${nombreDe(v)}">↓ Copia</button></div>`
 sheet('julios',`<div class="misVeranos">
 <header><small>La Ballena Alegre &nbsp; ✦ &nbsp; Julio de 2005</small><h2>Mis veranos</h2></header>
 <section>${muestra(a,-1)}${archivos.map((v,i)=>muestra(v.aventura,i)).join('')}</section>
 <div class="elige"><h3>Otra forma de empezar</h3><p>Elige dónde encontrarás la carta de Mar. Cada recorrido tiene una grabación escondida. Guardaremos tu partida actual para que puedas volver.</p>
 <div class="tresJulios">${rutasJulio.map((r,i)=>`<button data-julio="${i}">${dibujo(r.icono)}<b>${r.nombre}</b><small>${r.sitio}</small></button>`).join('')}</div>
 <div id="confirmarJulio" aria-live="polite"></div></div>
 <button class="cream" id="volverJulios">Volver</button></div>`)
 for(const b of document.querySelectorAll('[data-abrir]'))b.onclick=()=>abrir(+b.dataset.abrir)
 for(const b of document.querySelectorAll('[data-copia]'))b.onclick=()=>descargar(+b.dataset.copia)
 for(const b of document.querySelectorAll('[data-julio]'))b.onclick=()=>{
  const i=+b.dataset.julio,r=rutasJulio[i]
  for(const z of document.querySelectorAll('[data-julio]'))z.setAttribute('aria-pressed',String(z===b))
  $('confirmarJulio').innerHTML=`<p>${r.carta}</p><button id="crearJulio" class="primary">Empezar · ${r.lugar}</button>`
  $('crearJulio').onclick=()=>nuevo(i)
  $('crearJulio').scrollIntoView({block:'nearest'})
 }
 $('volverJulios').onclick=volver
}
export function sobreFinal(a){
 const r=rutaDe(a),pie=posdata(a)
 const detalle=a.margen?r.recuerdo:a.dedicatoria?'He vuelto a escuchar mi dedicatoria en la radio. Sigo sin saber cómo conseguías pedalear con el helado en la mano.':a.carrete?.length?'He metido una de tus fotos en la caja de la cinta. Al abrirla se ha caído un poco de arena.':''
 return `<article class="postalFin">${franjas}
 <section class="fotoFin"><div class="polaroid"><canvas id="instante" width="1152" height="720" aria-label="Anahí y Mar junto a la flecha azul de N5 al atardecer"></canvas>
 <div id="rotuloFin">Una última vez, en N5.</div><button id="leerFin">Leer la carta ›</button><em>En la curva de N5 &nbsp; · &nbsp; Julio de 2005</em></div>
 <div class="etiquetaFin">${casete(5)}<div><small id="ladoFin">${nombreDe(a)}</small><b id="pistaFin" aria-live="polite">Lo que suena en julio</b><div class="rayita"><i></i></div><button id="altavozFin"></button></div></div>
 <div id="pasesFin">${partitura(a).tramos.map(s=>'<i title="'+s.titulo+'">'+dibujo(s.icono)+'</i>').join('')}</div></section>
 <section class="notaFin"><small>Para Anahí &nbsp; · &nbsp; Última tarde</small><h2>Hasta Navidad</h2>
 <p>${primeraLinea(a)}</p><p>He escrito nuestros nombres en la cinta. Tú te la quedas hasta Navidad, luego me la mandas. Así podemos volver a N5 cada vez que le demos la vuelta.</p>
 ${detalle?'<p>'+detalle+'</p>':''}${pie?'<p>'+pie+'</p>':''}
 <div class="rubrica">${matasellos}<i>Mar</i></div>
 </section>
 <footer><button id="oirFin" class="primary">▶ Escuchar la cinta</button><button id="postalFin" class="cream">Guardar postal</button><button id="albumFin">Crear carátula</button><button id="seguir">Seguir paseando ›</button></footer></article>`
}
export function controlesFinal(a,audio,estampa){
 const plan=partitura(a),pasos=[...document.querySelectorAll('#pasesFin i')]
 const b=$('oirFin'),s=$('pistaFin'),l=$('ladoFin'),linea=document.querySelector('.rayita i')
 let parar=null
 function fin(){
  parar?.();parar=null
  $('pasesFin').classList.remove('play')
  pasos.forEach(n=>n.classList.remove('suena'))
  l.textContent=nombreDe(a);s.textContent='Lo que suena en julio';linea.style.width='0%'
  b.textContent='▶ Escuchar la cinta'
 }
 b.onclick=()=>{
  if(parar)return fin()
  estampa()
  b.textContent='■ Parar la cinta'
  $('pasesFin').classList.add('play')
  let marca=''
  parar=audio.interpretar(plan,t=>{
   const i=Math.max(0,Math.floor((t-plan.tramos[0].t)/plan.largo)),m=plan.tramos[i]
   const eco=a.margen&&t>=plan.inicioB&&t<=plan.finB
   const k=i+'-'+eco+'-'+audio.estado().activo
   linea.style.width=t/plan.fin*100+'%'
   if(marca===k)return
   marca=k
   pasos.forEach((v,j)=>v.classList.toggle('suena',i===j))
   s.textContent=m?.titulo||(eco?rutaDe(a).respuesta:'La llamada de la torre')
   l.textContent=(audio.estado().activo?'':'Sin sonido · ')+(m?'Recuerdo '+(i+1)+' de 5':eco?'Cara B':'Con Mar')
  },fin)
 }
 $('postalFin').onclick=()=>{estampa();guardarPostal(a,plan)}
 const altavoz=$('altavozFin')
 const pintarlo=()=>{altavoz.textContent=audio.estado().activo?'Silenciar':'Activar sonido';altavoz.setAttribute('aria-pressed',String(audio.estado().activo))}
 altavoz.onclick=()=>{audio.interruptor();pintarlo()}
 pintarlo()
 altavoz.addEventListener('actualizar',pintarlo)
 return ()=>parar?.()
}
function guardarPostal(a,plan){
 const cv=document.createElement('canvas');cv.width=1584;cv.height=1250
 const c=cv.getContext('2d')
 c.fillStyle='#fffae5';c.fillRect(0,0,cv.width,cv.height)
 for(let i=0;i<34;i++){
  c.fillStyle=i%2?'#19726d':'#ed6040'
  for(const j of [9,1225])c.fillRect(13+46*i,j,32,15)
 }
 c.drawImage($('instante'),48,52,1488,930)
 const sombra=c.createRadialGradient(204,45,17,204,45,450)
 sombra.addColorStop(0,'rgba(8,38,47,.45)');sombra.addColorStop(1,'rgba(8,38,47,0)')
 c.fillStyle=sombra;c.fillRect(48,52,1488,930)
 c.fillStyle='#133f4b';c.font='60px Lilita';c.fillText('La Ballena Alegre',76,161)
 c.fillStyle='#fff5d5';c.fillText('La Ballena Alegre',76,156)
 c.fillStyle='#164651';c.font='44px Lilita';c.fillText('Hasta Navidad',54,1045)
 c.font='italic 31px Georgia';c.fillText('Para Anahí, de Mar.  N5, julio de 2005.',53,1095)
 for(const [i,s] of plan.tramos.entries()){
  const x=54+i*298
  c.fillStyle=i%2?'#b6452f':'#156d65'
  c.beginPath();c.arc(x+19,1170,19,0,Math.PI*2);c.fill()
  c.font='25px Lilita';c.fillStyle='#fff9de';c.textAlign='center';c.fillText(String(i+1),x+19,1179)
  c.font='25px Nunito';c.fillStyle='#164651';c.textAlign='left';c.fillText(s.titulo,x+49,1179,234)
 }
 c.fillStyle='#ba4b32';c.font='33px Lilita';c.textAlign='right';c.fillText(nombreDe(a),1530,1046)
 if(a.margen){c.font='26px Nunito';c.fillText('Cara B · '+rutaDe(a).respuesta,1530,1094)}
 const link=document.createElement('a');link.download='La Ballena Alegre · '+nombreDe(a)+'.jpg';link.href=cv.toDataURL('image/jpeg',.965);link.click()
}

// La misma grabación se oye en el lugar y vuelve como respuesta al final de la cinta.
export function escuchaSecreta(a,audio,confirmar,volver){
 const r=rutaDe(a),i=a.julio||0
 const pasos=[[0,1,2],[0,0,1],[0,1,1,0]][i]
 const teclas=[['Re','La','Si'],['Cristal','Cuchara'],['Gaviota','Espuma']][i]
 const plan=motivoB(i)
 const caja=$('pruebaB')
 caja.innerHTML=`<small>${r.sitio} &nbsp; · &nbsp; Cara B</small><h2>${r.respuesta}</h2><p>${r.texto}</p>
 <div class="ritmoB">${teclas.map((n,j)=>'<button data-ritmo="'+j+'"><i>'+(j+1)+'</i> '+n+'</button>').join('')}</div>
 <div class="ecoB" aria-live="polite"></div><div class="row"><button id="sonarB" class="cream">Oír otra vez</button>
 <button class="primary" id="grabarB" hidden>Grabar en la cara B</button><button id="volverB">Volver</button></div>`
 const botones=[...caja.querySelectorAll('[data-ritmo]')]
 let pos=0,parar=null,acabado=!!a.margen,sonando=false
 const rotulo=s=>caja.querySelector('.ecoB').textContent=s
 function luz(j){botones.forEach((b,k)=>b.classList.toggle('suena',k===j))}
 function reproducir(){
  parar?.();pos=0;sonando=true
  let prev=-2
  rotulo('Fíjate en el orden…')
  parar=audio.interpretar(plan,t=>{
   const j=plan.golpes.findIndex(n=>t>=n&&t<n+.29)
   if(prev===j)return
   prev=j;luz(pasos[j])
   if(j>=0)rotulo((j+1)+' de '+pasos.length+' · '+teclas[pasos[j]])
  },()=>{parar=null;sonando=false;luz(-1);rotulo(acabado?'Ya suena al final de tu canción.':'Ahora tú · '+pasos.map(j=>teclas[j]).join(' · '))})
 }
 botones.forEach((b,j)=>b.onclick=()=>{
  if(sonando)return
  parar?.()
  const e=plan.eventos[pasos.indexOf(j)]
  parar=audio.interpretar({fin:1.04,eventos:[{...e,t:.013}]},null,null)
  luz(j)
  if(acabado)return
  if(j===pasos[pos])pos++
  rotulo(pos===pasos.length?'¡Lo tienes! Guárdalo para Mar.':'Sigue con '+teclas[pasos[pos]]+' · '+pos+' de '+pasos.length)
  if(pos===pasos.length){acabado=true;$('grabarB').hidden=false}
 })
 $('sonarB').onclick=reproducir
 $('grabarB').onclick=confirmar
 $('volverB').onclick=volver
 reproducir()
 return ()=>parar?.()
}
