import fotos from './catalog.json'
import fichas from './comparaciones.json'
import {$} from './ui.js'

const docs=fichas.map(r=>({...r,...fotos.find(i=>i.n===r.n)}))
const terms={ajuste:'Cambio en el modelo',referencia:'Referencia visual',pendiente:'Identificación parcial'}
let online=false,chosen=79
export function abrirArchivo({sheet,render,walk,cerrar,numero,local}){
 sheet('comparar','<section id="archivo"><small id="archiveHead"></small><h2 id="caption"></h2>'+
 '<div class="archivo-nav"><select id="filter" aria-label="Filtrar las imágenes"><option value="all">Todas las fotos</option><option value="adjust">Cambios</option><option value="unknown">Con dudas</option><option value="land">Calles y parcelas</option><option value="2005">Verano de 2005</option><option value="2013">Después del cierre</option>'+(local?'<option value="area">Este lugar</option>':'')+'</select><select id="which" aria-label="Ir a la foto"></select></div>'+
 '<div class="pareja"><div class="recuadro"><div id="front"></div><span id="from"></span></div><div class="recuadro"><canvas id="replica" width="1000" height="750"></canvas><div id="fuera" hidden>Vista fuera del recorrido</div><span id="vers">El camping · 3D</span></div></div>'+
 '<div class="leyenda"><button class="archivo-swap" id="changeFoto"></button><a id="openSource" rel="noopener noreferrer" target="_blank"></a></div>'+
 '<p id="nota"></p><div class="archivo-pie"><button id="anterior" class="round" aria-label="Anterior">‹</button><b id="cuenta"></b><button class="round" id="siguiente" aria-label="Siguiente">›</button><button id="viaje" class="primary">Pasear aquí</button></div></section>',true)
 let subset=docs,i=0
 function source(r){
  const host=$('front');$('from').hidden=!online&&!r.eye
  host.replaceChildren()
  $('from').textContent=online?'Foto · '+r.year:'Maqueta anterior · 3D'
  $('changeFoto').textContent=online?'Ver el juego anterior':[102,103,166,167].includes(r.n)?'Ver azulejo original en Flickr':'Ver original de Flickr'
  $('openSource').textContent=r.author+' · Flickr ↗'
  $('openSource').href=r.p
  const anterior=$('archivo-'+r.n)
  if(!online&&!anterior){
    host.textContent=r.eye?'Vista anterior no disponible':'Fotografía de contexto'
    return
  }
  let im=new Image();im.alt=r.description;im.decoding='async'
  if(online){
   const a=document.createElement('a');a.target='_blank';a.rel='noopener noreferrer';a.href=r.p
   im.referrerPolicy='no-referrer'
   im.onerror=()=>{a.textContent='Foto no disponible aquí · Abrir Flickr ↗'}
   a.append(im);host.append(a);im.src=r.url
  }else{host.append(im);im.src=anterior.textContent}
 }
 function show(n){
  i=(n+subset.length)%subset.length
  let r=subset[i];chosen=r.n
  $('which').value=r.n
  $('caption').textContent=r.description
  $('archiveHead').textContent='Foto '+r.n+' · '+r.year+' · '+r.author+'    /    '+(r.eye?terms[r.tipo]:'Contexto')
  $('cuenta').textContent=(i+1)+' de '+subset.length
  $('nota').textContent=r.nota+(r.year===2013?' Esta toma es posterior al cierre.':'')
  $('viaje').hidden=$('replica').hidden=$('vers').hidden=!r.eye
  $('fuera').hidden=!!r.eye
  source(r)
  if(r.eye)render($('replica'),r)
  $('viaje').onclick=()=>walk(r)
 }
 function reset(n){
  let k=$('filter').value
  subset=docs.filter(r=>k==='area'?local.includes(r.n):k==='adjust'?r.tipo==='ajuste':k==='unknown'?r.tipo==='pendiente':k==='land'?[4,6,9,10,20,21,26].includes(r.id)||/parcela|asfalto|poste|señal|calle|cruce|camino|entrada/i.test(r.description):k==='all'||String(r.year)===k)
  if(!subset.length)subset=docs
  $('which').replaceChildren(...subset.map(r=>new Option(r.n+' · '+r.description,r.n)))
  show(Math.max(0,subset.findIndex(r=>r.n===n)))
 }
 $('filter').onchange=()=>reset(chosen)
 $('which').onchange=()=>show(subset.findIndex(r=>r.n===+$('which').value))
 $('changeFoto').onclick=()=>{online=!online;source(subset[i])}
 $('anterior').onclick=()=>show(i-1);$('siguiente').onclick=()=>show(i+1)
 if(local)$('filter').value='area'
 reset(numero??chosen)
 return e=>{
  if(e.code==='Escape'){cerrar();return}
  if(e.target.tagName==='SELECT')return
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();show(i+(e.code==='ArrowLeft'?-1:1))}
 }
}
