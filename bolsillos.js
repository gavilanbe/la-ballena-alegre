import {$} from './ui.js'

const objetos=['cinta','rayas','chapa','bandera','album','plano','bolsa','sombrero','blusa','gafas','camara','brujula','radio','flotador','cometa','caracola','timbre','sol','sombrilla','bici','pino','helado','estrella','gota','barra','luna','fruta','sandia','agua','zumo','galletas','cacao','cubo','pelota','polo','cono','cesta','limon','margarita','jamon','huerta','estrellaMar']
export function figura(nombre,etiqueta='span'){
 const i=objetos.indexOf(nombre)
 if(i<0)return ''
 return `<${etiqueta} aria-hidden="true" class="recorte" style="background-position:${i%6*20}% ${Math.floor(i/6)*100/6}%"></${etiqueta}>`
}
export function postal(n){
 if(!n||n<1||n>46)return ''
 return `<span aria-hidden="true" class="ventana" style="background-position:${(n-1)%5*25}% ${Math.floor((n-1)/5)*100/9}%"></span>`
}
export function movimiento(prefs){
 return !prefs.quieto&&!matchMedia('(prefers-reduced-motion: reduce)').matches
}
export function aparicion(id,prev,prefs){
 const el=$('content'),hoja=$('sheet'),otra=prev===id
 if(id==='help'){
  const vista=el.querySelector('.vistasPost')
  if(vista)vista.innerHTML=postal(19)
  for(const [k,obj] of Object.entries({miPartida:'album',openM:'plano',abreRadio:'radio',scale:'sol',toggleV:'camara',source:'brujula',door:'sombrilla'})){
   $(k)?.querySelector('svg')?.replaceWith(...fragmento(figura(obj)))
  }
 }
 if(id==='album'){
  const opciones=['bici','timbre','flotador','gota','caracola','radio']
  for(const [i,b] of el.querySelectorAll('[data-escena]').entries()){
   b.querySelector('svg')?.replaceWith(...fragmento(figura(opciones[i])))
  }
  for(const [i,b] of el.querySelectorAll('.rutas article>div:first-child').entries())b.innerHTML=postal([32,23,34][i])+'<b>0'+(i+1)+'</b>'
 }
 if(!movimiento(prefs))return
 if(!otra&&!['final','comparar','concierto'].includes(id)){
  const inicio=id==='album'?'translate(-6%,-5%) scale(.82) rotate(-3deg)':id==='map'?'scale(.8,.52) rotate(3deg)':'translateY(22px) scale(.93)'
  hoja.animate([{transform:inicio,opacity:.2},{transform:'scale(1.012)',opacity:1,offset:.71},{transform:'none'}],{duration:310,easing:'cubic-bezier(.15,.7,.27,1)'})
 }
 if(id==='album'){
  if(!otra)for(const [i,b] of el.querySelectorAll('.bolsillos button').entries())b.animate([{translate:'0 14px',scale:.5,opacity:0},{translate:'0 -4px',scale:1.07,opacity:1,offset:.75},{translate:'0 0',scale:1}],{duration:340,delay:64+i*39,fill:'backwards'})
  el.querySelector('.interior').animate([{opacity:.32,translate:'0 18px'}, {opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})
 }
}
function fragmento(html){
 const t=document.createElement('template');t.innerHTML=html;return t.content.childNodes
}
export function bolsillos(n,tab){
 const nombres=['cinta','rayas','chapa','bandera','album','plano']
 return `<div class="bolsillos" role="group" aria-label="Bolsillos de la mochila"><div class="lona">
 <div class="bordado"><b>Anahí</b><span>★</span></div>
 ${[...tab,'Mapa'].map((s,i)=>`<button ${i===5?'id="planoBolsa"':'data-tab="'+i+'" aria-pressed="'+(i===n)+'"'} style="--sitio:${i}" title="${s} · ${i===5?'M':i+1}">${figura(nombres[i])}<strong>${s}</strong></button>`).join('')}
 </div></div>`
}
export function marcarPuesto(el,prefs){
 if(movimiento(prefs))el.animate([{scale:'.84',rotate:'-4deg'},{scale:'1.045',rotate:'2deg',offset:.65},{scale:'1',rotate:'0deg'}],{duration:260,easing:'ease-out'})
}
export function herramientas(){
 for(const [i,b] of document.querySelectorAll('[data-gesto]').entries()){
  b.insertAdjacentHTML('afterbegin',`<span class="caraFoto" aria-hidden="true" style="background-position:${i%5*25}% ${i<5?0:100}%"></span>`)
 }
 for(const [id,nombre] of [['bandeja','brujula'],['ropa','rayas'],['cam','camara'],['radioBtn','radio']])$(id).innerHTML=figura(nombre)
 for(const [id,nombre] of [['archivoBtn','camara'],['escuchar','radio']]){
  const el=$(id)
  el.querySelector('i')?.remove()
  el.insertAdjacentHTML('afterbegin',figura(nombre))
 }
 $('ropa').dataset.texto='Probador'
 $('ropa').removeAttribute('aria-pressed')
 $('ropa').title='Abrir el probador de Anahí · T para cambiarse rápido'
 $('ropa').setAttribute('aria-label',$('ropa').title)

}
export function filtrosPlano(lista,favoritos,alFiltrar){
 const rotulo=document.querySelector('#dialog h2')
 rotulo.insertAdjacentHTML('afterend','<button id="misSitios" data-grupo="Favoritos" aria-pressed="false" title="Ver mis favoritos" aria-label="Ver mis favoritos">♥ <span>Mis sitios</span> <b></b></button>')
 const buscador=$('buscarSitio'),cont=buscador.parentElement
 const grupos={Todos:[],Comer:[7,11,24,33,36,41],Agua:[8,13,20,21,26,31,32,34],Jugar:[12,18,46,22,23,27,29,37],Dormir:[4,9,10,28,35,44,45],Servicios:[1,2,3,5,14,15,16,17,25,30,38,39,40,42,43]}
 cont.insertAdjacentHTML('afterend','<div class="filtrosLugar" role="group" aria-label="Tipo de sitio">'+Object.keys(grupos).map(g=>`<button data-grupo="${g}" aria-pressed="${g==='Todos'}">${g}</button>`).join('')+'</div>')
 grupos.Favoritos=favoritos
 let grupo='Todos'
 const contador=$('misSitios').querySelector('b')
 function refrescar(){
  contador.textContent=favoritos.length
  for(const b of lista.children)b.classList.toggle('guardado',favoritos.includes(+b.dataset.spot))
 }
 refrescar()
 const buscar=buscador.oninput,botones=$('content').querySelectorAll('[data-grupo]')
 buscador.oninput=()=>{
  buscar()
  for(const b of lista.children)if(grupo!=='Todos'&&!grupos[grupo].includes(+b.dataset.spot))b.hidden=true
  const visibles=Array.from(lista.children).filter(b=>!b.hidden).map(b=>+b.dataset.spot)
  $('cuantos').textContent=visibles.length
  $('sinSitio').hidden=visibles.length!==0
  $('sinSitio').textContent=grupo==='Favoritos'&&!favoritos.length?'Toca el corazón de una foto para guardar el lugar.':'Sin resultados. Prueba otro nombre o elige Todos.'
  alFiltrar(visibles.length===lista.children.length?null:new Set(visibles))
 }
 for(const b of botones)b.onclick=()=>{
  grupo=grupo===b.dataset.grupo?'Todos':b.dataset.grupo
  if(grupo==='Todos'||grupo==='Favoritos')buscador.value=''
  for(const c of botones)c.setAttribute('aria-pressed',String(c.dataset.grupo===grupo))
  buscador.oninput()
 }
 return ()=>{
  refrescar()
  if(grupo==='Favoritos')buscador.oninput()
 }
}
