import fotos from './catalog.json'
import fichas from './comparaciones.json'
import {picto} from './pictos.js'
import {mando} from './panel.js'
import {$} from './ui.js'

// La foto y el juego, una encima del otro y con una cortinilla para compararlos.
const docs=fichas.map(r=>({...r,...fotos.find(i=>i.n===r.n)}))
const estado={ajuste:'Cambio en el modelo',referencia:'Referencia visual',pendiente:'Con dudas'}
const filtros=[['all','fotos','Todas'],['area','pin','Este sitio'],['adjust','ajustes','Cambios'],['unknown','ayuda','Con dudas'],['land','calle','Calles'],['2005','sol','2005'],['2013','atardecer','Tras el cierre']]
let real=false,elegida=79,corte=50
export function abrirArchivo({sheet,render,walk,cerrar,numero,local}){
 sheet('comparar',`<h2>Comparar fotos</h2><b data-cab id="cuenta"></b><div id="paginas"><div class="vitrina deArchivo" id="archivo">
  <div class="filtrosFoto" role="group" aria-label="Fotos">${filtros.filter(f=>f[0]!=='area'||local).map(([k,p,n])=>`<button data-filtro="${k}"><i>${picto(p)}</i><span>${n}</span></button>`).join('')}</div>
  <div class="cortina"><div class="lienzo"><canvas id="replica" width="1120" height="840"></canvas><div id="front"></div><span id="from"></span><span id="vers">El juego</span>
   <div class="tirador"><i>${picto('flecha')}${picto('flecha')}</i></div><input id="corte" type="range" min="0" max="100" step=".1" aria-label="Cortinilla entre la foto y el juego"></div></div>
  <div class="carretilla"><button id="anterior" aria-label="Anterior">${picto('volver')}</button><div id="tiraFotos"></div><button id="siguiente" aria-label="Siguiente">${picto('flecha')}</button></div>
  <input type="hidden" id="which"></div>
  <aside id="ficha" class="ficha" aria-live="polite"></aside></div>`)
 let subset=docs,i=0
 const anterior=r=>$('archivo-'+r.n)?.textContent
 const cortar=v=>{corte=v;$('archivo').style.setProperty('--x',v+'%')}
 function fuente(r){
  const host=$('front');host.replaceChildren()
  const hay=anterior(r)
  $('from').textContent=real?'Foto · '+r.year:'Antes'
  $('changeFoto')?.setAttribute('aria-pressed',String(real))
  if(!real&&!hay){host.innerHTML='<b>'+picto('camara')+'</b>';return}
  const im=new Image();im.alt=r.description;im.decoding='async'
  if(real){
   im.referrerPolicy='no-referrer'
   im.onerror=()=>{host.innerHTML='<b>'+picto('camara')+'<span>No se puede abrir aquí</span></b>'}
  }
  im.src=real?r.url:hay;host.append(im)
 }
 function tira(){
  const n=subset.length,ver=Math.min(9,n),desde=Math.max(0,Math.min(n-ver,i-(ver>>1)))
  $('tiraFotos').replaceChildren(...subset.slice(desde,desde+ver).map((r,j)=>{
   const b=document.createElement('button'),hay=anterior(r)
   b.setAttribute('aria-pressed',String(desde+j===i));b.setAttribute('aria-label',r.description);b.onclick=()=>show(desde+j)
   b.classList.toggle('lejos',Math.abs(desde+j-i)>2)
   if(hay){const im=new Image();im.alt='';im.decoding='async';im.src=hay;b.append(im)}else b.innerHTML=picto('camara')
   return b
  }))
 }
 function show(n){
  i=(n+subset.length)%subset.length
  const r=subset[i];elegida=r.n
  $('which').value=r.n
  $('cuenta').textContent=(i+1)+'/'+subset.length
  $('archivo').classList.toggle('sola',!r.eye)
  $('ficha').innerHTML=`<div class="letrero"><h3 id="caption">${r.description}</h3><span>Foto ${r.n} · ${r.year} · ${r.author}</span></div>
   <div class="notas"><p>${r.nota}${r.year===2013?' La foto es posterior al cierre.':''}</p>${r.eye?'<p class="toma">'+estado[r.tipo]+'</p>':''}</div>
   <div class="row">${r.eye?mando('viaje','caminar','Pasear aquí'):''}${mando('changeFoto','fotos','Foto real','cream','aria-pressed="'+real+'"')}<a class="cream" id="openSource" rel="noopener noreferrer" target="_blank" href="${r.p}"><i>${picto('salir')}</i><span>Flickr</span></a></div>`
  $('changeFoto').onclick=()=>{real=!real;fuente(subset[i])}
  if($('viaje'))$('viaje').onclick=()=>walk(r)
  fuente(r);tira()
  if(r.eye)render($('replica'),r)
 }
 function filtrar(k,n){
  subset=docs.filter(r=>k==='area'?local.includes(r.n):k==='adjust'?r.tipo==='ajuste':k==='unknown'?r.tipo==='pendiente':k==='land'?[4,6,9,10,20,21,26].includes(r.id)||/parcela|asfalto|poste|señal|calle|cruce|camino|entrada/i.test(r.description):k==='all'||String(r.year)===k)
  if(!subset.length)subset=docs
  for(const b of document.querySelectorAll('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===k))
  show(Math.max(0,subset.findIndex(r=>r.n===n)))
 }
 for(const b of document.querySelectorAll('[data-filtro]'))b.onclick=()=>filtrar(b.dataset.filtro,elegida)
 $('corte').value=corte;cortar(corte)
 $('corte').oninput=e=>cortar(+e.target.value)
 const lienzo=document.querySelector('.lienzo'),llevar=e=>{const b=lienzo.getBoundingClientRect(),v=Math.min(100,Math.max(0,(e.clientX-b.left)/b.width*100));$('corte').value=v;cortar(v)}
 lienzo.onpointerdown=e=>{lienzo.setPointerCapture(e.pointerId);llevar(e);lienzo.onpointermove=llevar}
 lienzo.onpointerup=lienzo.onlostpointercapture=()=>lienzo.onpointermove=null
 $('anterior').onclick=()=>show(i-1);$('siguiente').onclick=()=>show(i+1)
 filtrar(local?'area':'all',numero??elegida)
 return e=>{
  if(e.code==='Escape'){cerrar();return}
  if(e.target.id==='corte')return
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();show(i+(e.code==='ArrowLeft'?-1:1))}
 }
}
