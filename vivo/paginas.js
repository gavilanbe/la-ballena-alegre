// Las páginas del panel: el cuaderno con los planes y el álbum de cromos.
import {dibujar,estampa,contornear,papel} from './lapices.js'
import {monigote} from './monigotes.js'
import {TRASTOS} from './dibujos.js'
import {CROMOS,cartaCromo,nombreCromo,copia,arteSobre} from './cromos.js'
import {troquel,estrella} from './celebrar.js'
import {fotoDe} from './camara.js'
import {picto} from '../pictos.js'
const $=id=>document.getElementById(id),giros=[-1.7,1.2,-.7,1.9,-1.3,.6,1.6,-1.9,.8,-1.1,1.3,-.5]
export function crearPaginas(K,M,vivo){
 const {V,lista,por,cromos,hallazgos}=vivo,todas=[...lista,...hallazgos.lista],todo={...por,...hallazgos.por}
 let elegido='',cromo=0,ver='planes',pieza_=''
 const dibujo=(r,E,color)=>estampa(dibujar(r.plan.dibujo,{w:320,h:240,semilla:r.plan.semilla||11}),{escala:E,color,clave:'plan-'+r.plan.id+(r.plan.dibujo.length>1?K.nombre():'')})
 // Un plan que aún no conoces es solo quien lo tiene, a lápiz.
 const quien=(r,E)=>estampa(dibujar(d=>{monigote(d,r.plan.de,{x:142,y:226,h:172,cara:'sonrisa',md:[34,-62]});d.linea('M196 78Q190 44 222 34Q262 26 276 52Q284 84 244 88L214 90Q206 100 194 104Q200 92 202 84Q198 82 196 78Z',{g:2.4});d.linea('M226 52Q228 42 238 43Q249 45 246 55Q243 61 238 65M238 74L238 76',{g:3.4})},{w:320,h:240,semilla:r.plan.de+4}),{escala:E,color:false,clave:'quien-'+r.plan.id})
 const arte=(r,E)=>r.e.estado===2?dibujo(r,E,true):r.e.estado===1||r.plan.de==null?dibujo(r,E,false):quien(r,E)
 const pinta=(c,f)=>{c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0)}
 // Lo que solo pasa de día, o al caer la tarde: el botón espera a su hora.
 const espera=h=>h==='tarde'&&K.dia<.5||h==='dia'&&K.dia>.5?h:'',ESPERA={tarde:['atardecer','Esperar a la tarde'],dia:['sol','Esperar a la mañana']}
 function pagina(n){
  if(n===5){
   const hechos=todas.filter(r=>r.e.estado===2).length,pes=(id,ico,t,cuenta)=>`<button data-ver="${id}" title="${t}" aria-label="${t}" aria-pressed="${ver===id}" style="--p:${(([a,b])=>a/b)(cuenta.split('/')).toFixed(2)}"><i>${picto(ico)}</i>${cuenta}</button>`,r=hallazgos.por[ver]
   return {cab:`<div data-cab class="pestanas" role="group" aria-label="Páginas del cuaderno">${pes('planes','libreta','Planes',hechos+'/'+todas.length)}${hallazgos.lista.map(q=>pes(q.f.id,q.f.picto,q.f.titulo,q.tengo()+'/'+q.f.piezas.length)).join('')}</div>`,
    cuerpo:r?`<div class="vitrina deCuaderno"><div class="especies${r.f.foto?' deFotos':''}">${r.f.piezas.map((k,i)=>`<button data-pieza="${k}" class="${r.veces(k)?'hecha':''}${/\S{10}/.test(r.f.nombre(k))?' larga':''}" style="--g:${giros[i%12]}deg">${r.f.foto&&r.veces(k)&&fotoDe(k)?`<img alt="" src="${fotoDe(k)}">`:'<canvas></canvas>'}<span>${r.veces(k)?r.f.nombre(k):'¿?'}</span></button>`).join('')}</div></div>`
     :`<div class="vitrina deCuaderno"><div class="hojitas">${todas.map((r,i)=>`<button data-plan="${r.plan.id}" class="${['','va','hecha'][r.e.estado]}" style="--g:${giros[i%12]}deg"><canvas></canvas>${r.e.estado||r.plan.de==null?r.plan.titulo:K.nombres[r.plan.de]+'…'}</button>`).join('')}</div></div>`}}
  return {cab:`<b data-cab>${cromos.tengo()}/${cromos.total}</b>`,cuerpo:`<div class="vitrina"><div class="albumCromos">${CROMOS.map(c=>`<button data-cromo="${c.n}" aria-label="${V.cromos[c.n]?nombreCromo(c):'Cromo '+c.n}">${V.cromos[c.n]?'':c.n}${V.cromos[c.n]>1?`<em>+${V.cromos[c.n]-1}</em>`:''}</button>`).join('')}</div></div>`}
 }
 // Una pieza de una colección: su foto o su dibujo, y una pista mientras no aparece.
 function abrirFamilia(r,{ficha,mando,pieza}){
  const {f}=r,dib=(k,E)=>estampa(dibujar(d=>f.icono(d,k),{w:64,h:64,semilla:7+k.length*5}),{escala:E,color:!!r.veces(k),fondo:false,clave:f.id+k})
  const elige=k=>{pieza_=k;for(const b of document.querySelectorAll('[data-pieza]'))b.setAttribute('aria-pressed',String(b.dataset.pieza===k));const n=r.veces(k),foto=f.foto&&n&&fotoDe(k),h=espera(f.hora?.(k))
   ficha({arte:foto?`<img id="arteFicha" class="fotoFicha" alt="" src="${foto}">`:'<canvas id="arteFicha"></canvas>',nombre:n?f.nombre(k):'¿?',lugar:n?'':f.pista?.(k)||'',mas:n>1?`<p class="marcaPlan">×${n}</p>`:'',botones:f.busca&&(f.puede?.(M,k)??true)?h?mando('irPieza',...ESPERA[h]):mando('irPieza','buscar','Buscar'):''})
   $('ficha').querySelector('.arte').classList.add('fichaHoja');if(!foto)pinta($('arteFicha'),dib(k,6))
   if($('irPieza'))$('irPieza').onclick=()=>{if(h)K.anochecer(h==='tarde');K.cerrar();vivo.buscar(f,k,n?f.nombre(k):f.pista?.(k)||f.titulo)}}
  for(const b of document.querySelectorAll('[data-pieza]')){const c=b.querySelector('canvas');if(c)pinta(c,dib(b.dataset.pieza,3));b.onclick=()=>{K.audio.fx('tap');elige(b.dataset.pieza)}}
  elige(f.piezas.includes(pieza)?pieza:f.piezas.includes(pieza_)?pieza_:f.piezas.find(k=>r.veces(k))||f.piezas[0])}
 function abrir(n,{ficha,mando,cual}){
  if(n===5){
   // Se puede pedir una hoja («hielo»), una colección («conchas») o una pieza («conchas/vieira»).
   const [a,pieza]=String(cual||'').split('/');if(cual&&(hallazgos.por[a]&&(pieza||cual===a)?a:'planes')!==ver){ver=hallazgos.por[a]?a:'planes';return K.cargarPagina(5,cual)}
   for(const b of document.querySelectorAll('[data-ver]'))b.onclick=()=>{ver=b.dataset.ver;K.audio.fx('tap');K.cargarPagina(5)}
   if(hallazgos.por[ver])return abrirFamilia(hallazgos.por[ver],{ficha,mando,pieza})
   for(const b of document.querySelectorAll('.hojitas [data-plan]')){const r=todo[b.dataset.plan];pinta(b.firstChild,arte(r,1));if(r.e.oro){const o=document.createElement('canvas');o.className='oroMini';pinta(o,troquel(estrella,2));b.append(o)}
    b.onclick=()=>{K.audio.fx('tap');elige(r.plan.id)}}
   const elige=id=>{elegido=id;const r=todo[id],{plan,e}=r;for(const b of document.querySelectorAll('.hojitas [data-plan]'))b.setAttribute('aria-pressed',String(b.dataset.plan===id))
    const conoce=e.estado||plan.de==null,puede=vivo.ofrece(r)||r.activa,marca=e.marca!=null&&plan.escribe?plan.escribe(e.marca):r.f?r.tengo()+' de '+r.f.piezas.length:''
    const retrato=e.estado===2&&plan.foto?.()
    ficha({arte:retrato?`<img id="arteFicha" class="fotoFicha apaisada" alt="" src="${retrato}">`:'<canvas id="arteFicha"></canvas>',nombre:conoce?plan.titulo:K.nombres[plan.de],lugar:plan.donde,mas:marca?`<p class="marcaPlan">${marca}</p>`:'',
     botones:r.f?mando('verFamilia',r.f.picto,'Ver'):puede?mando('irPlan',r.activa?'caminar':'buscar',r.activa?'Seguir':e.estado===2?'Repetir':'Ir a ver'):espera(plan.hora)&&(!plan.tras||[].concat(plan.tras).every(vivo.cumplido))?mando('esperaHora',...ESPERA[espera(plan.hora)]):''})
    $('ficha').querySelector('.arte').classList.add('fichaHoja');if(!retrato)pinta($('arteFicha'),arte(r,2))
    if($('verFamilia'))$('verFamilia').onclick=()=>{ver=r.f.id;K.cargarPagina(5)}
    if($('irPlan'))$('irPlan').onclick=()=>vivo.ir(r);if($('esperaHora'))$('esperaHora').onclick=()=>{K.anochecer(plan.hora==='tarde');vivo.ir(r)}}
   elige(todo[cual]?cual:(todo[elegido]&&elegido)||(lista.find(r=>r.activa)||lista.find(r=>r.e.estado===0)||lista[0]).plan.id)
  }else{
   for(const b of document.querySelectorAll('[data-cromo]')){const k=+b.dataset.cromo;if(V.cromos[k]){const c=copia(cartaCromo(k,1.5));b.prepend(c)}b.onclick=()=>{K.audio.fx('cromo');elige(k)}}
   const elige=k=>{cromo=k;const c=CROMOS[k-1],hay=V.cromos[k]||0;for(const b of document.querySelectorAll('[data-cromo]'))b.setAttribute('aria-pressed',String(+b.dataset.cromo===k))
    ficha({arte:'<canvas id="arteFicha"></canvas>',nombre:hay?nombreCromo(c):'Cromo '+k,lugar:'',mas:hay>1?`<p>Repe · ${hay-1}</p>`:'',botones:V.sobres?mando('abreSobre','carta',V.sobres>1?'Abrir un sobre · '+V.sobres:'Abrir el sobre'):''})
    $('ficha').querySelector('.arte').classList.add('fichaHoja');if(hay)pinta($('arteFicha'),cartaCromo(k,3));else{const x=$('arteFicha');x.width=396;x.height=528;const g=x.getContext('2d');g.setLineDash([16,11]);g.lineWidth=5;g.strokeStyle='#b9ae92';g.strokeRect(24,24,348,480);g.font='900 120px Rotulo,Arial';g.fillStyle='#cfc4a8';g.textAlign='center';g.textBaseline='middle';g.fillText(k,198,270)}
    if($('abreSobre'))$('abreSobre').onclick=()=>K.abrirSobre()}
   elige(cual||cromo||+Object.keys(V.cromos)[0]||1)
  }
 }
 return {pagina,abrir,pegatina:(c,plan)=>c&&pinta(c,troquel(plan.icono,3))}
}
