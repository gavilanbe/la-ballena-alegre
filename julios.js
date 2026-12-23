import {aspecto} from './aspecto.js'
// Tres maneras de recorrer el último julio. Son recuerdos de ficción.
import {corte,partitura,motivoB} from './partitura.js'
import {posdata} from './historias.js'
import {casete} from './casete.js'
import {picto,pintarPicto} from './pictos.js'
import {mando} from './panel.js'
import {matasellos} from './cuaderno.js'
import {selloMar} from './papel.js'
const $=s=>document.getElementById(s)
export const rutasJulio=[
 {nombre:'La bici de N5',lugar:'N5',inicio:20,orden:[0,2,23,31,32,22],icono:'bici',color:'#fbd21a',
  carta:'Te dejo mi bici junto a la flecha azul de N5. Toca el timbre y espera un poco. Igual te contesta alguien…',
  sitio:'La torre',pista:'Escucha al pie de la torre',x:188,z:142,zona:19,radio:6,
  texto:'Mar dice que, si cantas mirando hacia arriba, la torre te devuelve la canción. ¿Te acuerdas de cómo empezaba?',
  fragmento:'Re · La · Si',respuesta:'La llamada de la torre',recuerdo:'En diciembre, cuando oiga esas tres notas, voy a mirar hacia arriba. Aunque esté en casa.'},
 {nombre:'Las cucharillas de Jan',lugar:'Levante',inicio:29,orden:[23,32,31,0,2,22],icono:'comer',color:'#8ccb4e',
  carta:'Empieza por el parque de Levante. Jan dice que desde el bar se oye hasta cómo cogemos aire antes de bajar por el tobogán. La bici te espera en N5.',
  sitio:'El bar de Levante',pista:'Busca las cucharillas',x:577.3,z:338,zona:11,radio:5.8,
  texto:'Jan se ha dejado dos cucharillas dentro de un vaso. Una golpea el cristal dos veces. La otra siempre llega un poco tarde.',
  fragmento:'Tin, tin… tan',respuesta:'Las cucharillas del bar',recuerdo:'He intentado tocar lo de Jan con las cucharillas de casa. Creo que el secreto estaba en el vaso del bar.'},
 {nombre:'Una ola para diciembre',lugar:'La orilla',inicio:32,orden:[32,31,23,2,0,22],icono:'concha',color:'#6ec3e8',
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
const cintaDe=a=>casete({hechas:a.sonidos.length,titulo:nombreDe(a).split(' · ')[0],fondo:rutaDe(a).color})
// Cada verano es una cinta en la estantería. Los que faltan, cintas por grabar.
export function mostrarJulios(a,archivos,{sheet,ficha,vista,cuentas,nuevo,abrir,descargar}){
 const todas=[{v:a,i:-1},...archivos.map((d,i)=>({v:d.aventura,i,sellos:d.stamps}))]
 sheet('julios',`<h2>Mis veranos</h2><b data-cab>${todas.length}</b><div id="paginas"><div class="vitrina deJulios">
 <div class="estante">${todas.map(({v,i})=>`<button data-verano="${i}">${cintaDe(v)}<b>${rutaDe(v).lugar}</b>${i<0?'<em>En juego</em>':v.fin?'<em>'+picto('ok')+'</em>':''}</button>`).join('')+'<span class="hueco"></span>'.repeat((3-todas.length%3)%3)}</div>
 <h3>Grabar otra</h3><div class="estante porGrabar">${rutasJulio.map((r,i)=>`<button data-julio="${i}"><i style="--c:${r.color}">${picto(r.icono)}</i><b>${r.nombre}</b></button>`).join('')}</div></div>
 <aside id="ficha" class="ficha" aria-live="polite"></aside></div>`)
 const marcar=b=>{for(const z of document.querySelectorAll('[data-verano],[data-julio]'))z.setAttribute('aria-pressed',String(z===b))}
 for(const b of document.querySelectorAll('[data-verano]'))b.onclick=()=>{
  const {v,i,sellos}=todas[+b.dataset.verano+1],r=rutaDe(v)
  marcar(b)
  ficha({arte:vista(r.inicio),nombre:nombreDe(v).split(' · ')[0],lugar:r.nombre,mas:cuentas(v,sellos)+(v.margen?'<p>Cara B · '+r.respuesta+'</p>':'')+'<p id="confirmarJulio" role="status"></p>',
   botones:(i<0?'':mando('','cinta','Seguir este','primary','data-abrir="'+i+'"'))+mando('','disquete','Guardar copia','cream','data-copia="'+i+'"')})
  const f=$('ficha');f.querySelector('[data-copia]').onclick=()=>descargar(i)
  if(i>=0)f.querySelector('[data-abrir]').onclick=()=>abrir(i)
 }
 for(const b of document.querySelectorAll('[data-julio]'))b.onclick=()=>{
  const i=+b.dataset.julio,r=rutasJulio[i]
  marcar(b)
  ficha({arte:vista(r.inicio),nombre:r.nombre,lugar:'Empieza en '+r.lugar,mas:'<p class="aMano">'+r.carta+'</p><p id="confirmarJulio" role="status"></p>',botones:mando('crearJulio','grabar','Empezar este')})
  $('crearJulio').onclick=()=>nuevo(i)
 }
 document.querySelector('[data-verano]').click()
}
export function sobreFinal(a){
 const r=rutaDe(a),pie=posdata(a)
 const detalle=a.margen?r.recuerdo:a.dedicatoria?'He vuelto a escuchar mi dedicatoria en la radio. Sigo sin saber cómo conseguías pedalear con el helado en la mano.':a.carrete?.length?'He metido una de tus fotos en la caja de la cinta. Al abrirla se ha caído un poco de arena.':''
 return `<article class="postalFin sinCab">
 <section class="fotoFin"><div class="polaroid"><canvas id="instante" width="1152" height="720" aria-label="${aspecto.nombre} y Mar junto a la flecha azul de N5 al atardecer"></canvas>
 <div id="rotuloFin">Una última vez, en N5.</div>${mando('leerFin','carta','Leer la carta')}<em>La curva de N5</em></div>
 <div class="etiquetaFin">${casete({hechas:5,titulo:'Lo que suena en julio',fondo:r.color})}</div></section>
 <section class="notaFin"><h2>Hasta Navidad</h2>
 <p>${primeraLinea(a)}</p><p>He escrito nuestros nombres en la cinta. Tú te la quedas hasta Navidad, luego me la mandas. Así podemos volver a N5 cada vez que le demos la vuelta.</p>
 ${detalle?'<p>'+detalle+'</p>':''}${pie?'<p>'+pie+'</p>':''}
 <div class="rubrica"><b class="firma">Mar</b>${selloMar}${matasellos}</div>
 </section>
 <footer><div class="lecturaFin"><span id="pasesFin">${partitura(a).tramos.map(s=>'<i title="'+s.titulo+'">'+picto(s.icono)+'</i>').join('')}</span><span class="cual"><b id="pistaFin" aria-live="polite">Lo que suena en julio</b><small id="ladoFin">${nombreDe(a)}</small></span><button id="altavozFin" aria-label="Sonido"></button><div class="rayita"><i></i></div></div>
 ${mando('oirFin','play','Oír la cinta')}${mando('postalFin','camara','Guardar postal','cream')}${mando('albumFin','fotos','Carátula','cream')}${mando('seguir','flecha','Seguir','cream')}</footer></article>`
}
export function controlesFinal(a,audio,estampa){
 const plan=partitura(a),pasos=[...document.querySelectorAll('#pasesFin i')]
 const mandar=(p,texto)=>{b.innerHTML='<i>'+picto(p)+'</i><span>'+texto+'</span>'}
 const b=$('oirFin'),s=$('pistaFin'),l=$('ladoFin'),linea=document.querySelector('.rayita i')
 let parar=null
 function fin(){
  parar?.();parar=null
  $('pasesFin').classList.remove('play')
  pasos.forEach(n=>n.classList.remove('suena'))
  l.textContent=nombreDe(a);s.textContent='Lo que suena en julio';linea.style.width='0%'
  mandar('play','Oír la cinta');document.querySelector('.postalFin')?.classList.remove('sonando')
 }
 b.onclick=()=>{
  if(parar)return fin()
  estampa()
  mandar('parar','Parar');document.querySelector('.postalFin').classList.add('sonando')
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
 const pintarlo=()=>{altavoz.innerHTML=picto(audio.estado().activo?'sonido':'mudo');altavoz.setAttribute('aria-pressed',String(audio.estado().activo))}
 altavoz.onclick=()=>{audio.interruptor();pintarlo()}
 pintarlo()
 altavoz.addEventListener('actualizar',pintarlo)
 return ()=>parar?.()
}
function guardarPostal(a,plan){
 const cv=document.createElement('canvas');cv.width=1584;cv.height=1250
 const c=cv.getContext('2d')
 c.fillStyle='#fdfcf5';c.fillRect(0,0,cv.width,cv.height)
 c.drawImage($('instante'),48,48,1488,930)
 c.fillStyle='#16357a';c.textAlign='left';c.font='76px Mano';c.fillText('Hasta Navidad',56,1086)
 c.font='38px Mano';c.fillText('Para '+aspecto.nombre+', de Mar',58,1146)
 plan.tramos.forEach((s,i)=>{
  const x=760+i*150
  c.fillStyle='#fbd21a';c.beginPath();c.roundRect(x,1014,128,128,18);c.fill()
  c.fillStyle='#fdfcf5';c.beginPath();c.roundRect(x+8,1022,112,112,12);c.fill()
  pintarPicto(c,s.icono,x+22,1036,84,{tinta:'#14171b',chapa:'#fdfcf5'})
 })
 c.fillStyle='#565c66';c.font='700 28px Letra';c.textAlign='right';c.fillText('La Ballena Alegre · N5 · Julio de 2005'+(a.margen?' · Cara B: '+rutaDe(a).respuesta:''),1536,1202)
 const link=document.createElement('a');link.download='La Ballena Alegre · '+nombreDe(a)+'.jpg';link.href=cv.toDataURL('image/jpeg',.965);link.click()
}

// La misma grabación se oye en el lugar y vuelve como respuesta al final de la cinta.
export function escuchaSecreta(a,audio,confirmar){
 const r=rutaDe(a),i=a.julio||0
 const pasos=[[0,1,2],[0,0,1],[0,1,1,0]][i]
 const teclas=[['Re','La','Si'],['Cristal','Cuchara'],['Gaviota','Espuma']][i]
 const plan=motivoB(i)
 const caja=$('pruebaB')
 caja.innerHTML=`<p class="aMano">${r.texto}</p>
 <div class="ritmoB">${teclas.map((n,j)=>'<button data-ritmo="'+j+'"><i>'+picto([['campana','campana','campana'],['bar','comer'],['mar','espigon']][i][j])+'</i><b>'+n+'</b><kbd>'+(j+1)+'</kbd></button>').join('')}</div>
 <div class="pasosB">${pasos.map(()=>'<i></i>').join('')}</div><div class="ecoB" aria-live="polite"></div>
 <div class="row">${mando('grabarB','grabar','Grabar en la cara B','primary','hidden')}${mando('sonarB','rebobinar','Otra vez','cream')}</div>`
 const puntos=[...caja.querySelectorAll('.pasosB i')],llevas=n=>puntos.forEach((q,j)=>q.classList.toggle('ya',j<n))
 const botones=[...caja.querySelectorAll('[data-ritmo]')]
 let pos=0,parar=null,acabado=!!a.margen,sonando=false
 const rotulo=s=>caja.querySelector('.ecoB').textContent=s
 function luz(j){botones.forEach((b,k)=>b.classList.toggle('suena',k===j))}
 function reproducir(){
  parar?.();pos=0;sonando=true;llevas(acabado?pasos.length:0)
  let prev=-2
  rotulo('Fíjate en el orden')
  parar=audio.interpretar(plan,t=>{
   const j=plan.golpes.findIndex(n=>t>=n&&t<n+.29)
   if(prev===j)return
   prev=j;luz(pasos[j])
   if(j>=0){rotulo(teclas[pasos[j]]);llevas(j+1)}
  },()=>{parar=null;sonando=false;luz(-1);rotulo(acabado?'Ya está en tu cinta':'Ahora tú');if(!acabado)llevas(0)})
 }
 botones.forEach((b,j)=>b.onclick=()=>{
  if(sonando)return
  parar?.()
  const e=plan.eventos[pasos.indexOf(j)]
  parar=audio.interpretar({fin:1.04,eventos:[{...e,t:.013}]},null,null)
  luz(j)
  if(acabado)return
  if(j===pasos[pos])pos++
  llevas(pos)
  rotulo(pos===pasos.length?'¡Lo tienes!':'Ahora, '+teclas[pasos[pos]])
  if(pos===pasos.length){acabado=true;$('grabarB').hidden=false}
 })
 $('sonarB').onclick=reproducir
 $('grabarB').onclick=confirmar
 reproducir()
 return ()=>parar?.()
}
