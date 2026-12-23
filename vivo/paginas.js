// Las páginas del panel: el cuaderno con los planes y el álbum de cromos.
import {dibujar,estampa,contornear,papel} from './lapices.js'
import {monigote} from './monigotes.js'
import {TRASTOS} from './dibujos.js'
import {CROMOS,cartaCromo,nombreCromo,copia,arteSobre} from './cromos.js'
import {troquel,estrella} from './celebrar.js'
const $=id=>document.getElementById(id),giros=[-1.7,1.2,-.7,1.9,-1.3,.6,1.6,-1.9,.8,-1.1,1.3,-.5]
export function crearPaginas(K,M,vivo){
 const {V,lista,por,cromos}=vivo
 let elegido='',cromo=0,ver='planes'
 const dibujo=(r,E,color)=>estampa(dibujar(r.plan.dibujo,{w:320,h:240,semilla:r.plan.semilla||11}),{escala:E,color,clave:'plan-'+r.plan.id+(r.plan.dibujo.length>1?K.nombre():'')})
 // Un plan que aún no conoces es solo quien lo tiene, a lápiz.
 const quien=(r,E)=>estampa(dibujar(d=>{monigote(d,r.plan.de,{x:142,y:226,h:172,cara:'sonrisa',md:[34,-62]});d.linea('M196 78Q190 44 222 34Q262 26 276 52Q284 84 244 88L214 90Q206 100 194 104Q200 92 202 84Q198 82 196 78Z',{g:2.4});d.linea('M226 52Q228 42 238 43Q249 45 246 55Q243 61 238 65M238 74L238 76',{g:3.4})},{w:320,h:240,semilla:r.plan.de+4}),{escala:E,color:false,clave:'quien-'+r.plan.id})
 const arte=(r,E)=>r.e.estado===2?dibujo(r,E,true):r.e.estado===1||r.plan.de==null?dibujo(r,E,false):quien(r,E)
 const pinta=(c,f)=>{c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0)}
 function pagina(n){
  if(n===5){const hechos=lista.filter(r=>r.e.estado===2).length
   return {cab:`<b data-cab>${hechos}/${lista.length}</b>`,cuerpo:`<div class="vitrina deCuaderno"><div class="hojitas">${lista.map((r,i)=>`<button data-plan="${r.plan.id}" class="${['','va','hecha'][r.e.estado]}" style="--g:${giros[i%12]}deg"><canvas></canvas>${r.e.estado||r.plan.de==null?r.plan.titulo:K.nombres[r.plan.de]+'…'}</button>`).join('')}</div></div>`}}
  return {cab:`<b data-cab>${cromos.tengo()}/${cromos.total}</b>`,cuerpo:`<div class="vitrina"><div class="albumCromos">${CROMOS.map(c=>`<button data-cromo="${c.n}" aria-label="${V.cromos[c.n]?nombreCromo(c):'Cromo '+c.n}">${V.cromos[c.n]?'':c.n}${V.cromos[c.n]>1?`<em>+${V.cromos[c.n]-1}</em>`:''}</button>`).join('')}</div></div>`}
 }
 function abrir(n,{ficha,mando,cual}){
  if(n===5){
   for(const b of document.querySelectorAll('[data-plan]')){const r=por[b.dataset.plan];pinta(b.firstChild,arte(r,1));if(r.e.oro){const o=document.createElement('canvas');o.className='oroMini';pinta(o,troquel(estrella,2));b.append(o)}
    b.onclick=()=>{K.audio.fx('tap');elige(r.plan.id)}}
   const elige=id=>{elegido=id;const r=por[id],{plan,e}=r;for(const b of document.querySelectorAll('[data-plan]'))b.setAttribute('aria-pressed',String(b.dataset.plan===id))
    const conoce=e.estado||plan.de==null,puede=vivo.ofrece(r)||r.activa,marca=e.marca!=null&&plan.escribe?plan.escribe(e.marca):''
    ficha({arte:'<canvas id="arteFicha"></canvas>',nombre:conoce?plan.titulo:K.nombres[plan.de],lugar:plan.donde,mas:marca?`<p class="marcaPlan">${marca}</p>`:'',
     botones:puede?mando('irPlan',r.activa?'caminar':'buscar',r.activa?'Seguir':e.estado===2?'Repetir':'Ir a ver'):plan.hora==='tarde'&&K.dia<.5&&(!plan.tras||[].concat(plan.tras).every(vivo.cumplido))?mando('esperaTarde','atardecer','Esperar a la tarde'):''})
    $('ficha').querySelector('.arte').classList.add('fichaHoja');pinta($('arteFicha'),arte(r,2))
    if($('irPlan'))$('irPlan').onclick=()=>vivo.ir(r);if($('esperaTarde'))$('esperaTarde').onclick=()=>{K.anochecer(true);vivo.ir(r)}}
   elige(cual||(por[elegido]&&elegido)||(lista.find(r=>r.activa)||lista.find(r=>r.e.estado===0)||lista[0]).plan.id)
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
