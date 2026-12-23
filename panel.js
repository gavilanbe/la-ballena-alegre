import {picto} from './pictos.js'
import {figura} from './bolsillos.js'
import {$} from './ui.js'

// Armazón de todos los paneles: un tablero colgado del tubo, con su banda azul,
// y la columna de placas para pasar de una sección a otra sin volver al menú.
export const secciones=[['plano','Plano'],['libreta','Cuaderno',5],['cromos','Cromos',6],['cinta','La cinta',0],['album','Álbum',4],['chapa','Chapas',2],['bici','Rutas',3],['ropa','Ropa',1]]
const pictos={
 help:'ayuda',ajustes:'ajustes',partida:'disquete',julios:'sol',sources:'libreta',info:'info',map:'plano',comparar:'fotos',radio:'radio',
 pista:'cinta',estudio:'cinta',caraB:'nota',concierto:'baile',llamada:'telefono',pc:'ordenador',billar:'billar',arcade:'arcade',mesa:'futbolin',
 super:'cesta',merienda:'bar',pizzas:'pizza',tablon:'libreta',panelAgua:'piscina',accionesCerca:'lista',interrumpir:'pausa',pieza:'chapa'
}
export const mando=(id,p,texto,clase='primary',extra='')=>`<button ${id?`id="${id}" `:''}class="${clase}" ${extra}>${p?`<i>${picto(p)}</i>`:''}<span>${texto}</span></button>`
// Tres cosas para elegir, servidas bajo el toldo de quien las vende
export const mostrador=(dato,lista)=>`<div class="toldillo"></div><div class="mostrador">${lista.map(([forma,nombre,nota,color],i)=>`<button data-${dato}="${i}" style="--c:${color}"><span class="plato">${figura(forma)}</span><kbd>${i+1}</kbd><b>${nombre}</b><em>${nota}</em></button>`).join('')}</div>`
export function montarPanel({plano,seccion,fuera}){
 const nav=$('secciones')
 nav.innerHTML=secciones.map(([p,t,n],i)=>`<button ${n==null?'id="planoBolsa"':`data-tab="${n}"`} title="${t}${n==null?' · M':' · '+(n+1)}"><i>${picto(p)}</i><span>${t}</span></button>`).join('')
 for(const b of nav.children)b.onclick=()=>b.id?plano():seccion(+b.dataset.tab)
 // Tocar fuera del tablero vuelve al juego
 $('dialog').addEventListener('pointerdown',e=>{if(e.target===$('dialog')||e.target===$('tablero'))fuera()})
}
export function vestirPanel(id,{tab,previo,quieto}){
 const el=$('content'),nav=$('secciones'),con=id==='map'||id==='album'
 // Tres tamaños: el tablero, el tablero grande y el papel suelto
 $('dialog').classList.toggle('grande',con||id==='julios'||id==='comparar')
 $('dialog').classList.toggle('conSecciones',con)
 $('dialog').classList.toggle('suelto',['carta','pieza','final'].includes(id))
 nav.hidden=!con
 if(con)for(const b of nav.children)b.setAttribute('aria-pressed',String(b.id?id==='map':id==='album'&&+b.dataset.tab===tab))
 const h=el.querySelector('h2')
 if(h&&!el.querySelector('.cab,.sinCab')){
  const cab=document.createElement('header'),antes=h.previousElementSibling
  cab.className='cab'
  const p=h.dataset.picto||(id==='album'?secciones.find(s=>s[2]===tab)[0]:pictos[id])
  if(p)cab.insertAdjacentHTML('beforeend',`<i>${picto(p)}</i>`)
  cab.append(h)
  if(antes?.matches('small')){cab.append(antes)}
  for(const e of el.querySelectorAll('[data-cab]'))cab.append(e)
  el.prepend(cab)
 }
 if(quieto)return
 const tablero=$('tablero'),mismo=previo==='map'||previo==='album'
 if(con&&mismo){
  // Entre secciones el tablero no se mueve: solo cambia lo que hay dentro
  for(const e of el.children)if(!e.matches('.cab'))e.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:210,easing:'cubic-bezier(.2,.8,.3,1)'})
 }else tablero.animate([{translate:'0 -46px',rotate:'-.9deg',opacity:0},{translate:'0 5px',rotate:'.35deg',opacity:1,offset:.6},{translate:'0 -1px',rotate:'-.1deg',offset:.84},{translate:'0 0',rotate:'0deg'}],{duration:380,easing:'cubic-bezier(.2,.75,.35,1)'})
}

const grupos={
 Todos:['lista',[]],Comer:['comer',[7,11,24,33,36,41]],Agua:['nadar',[8,13,20,21,26,31,32,34]],Jugar:['balon',[12,18,46,22,23,27,29,37]],
 Dormir:['tienda',[4,9,10,28,35,44,45]],Servicios:['wc',[1,2,3,5,14,15,16,17,25,30,38,39,40,42,43]],Favoritos:['corazon',[]]
}
export const buscadorPlano=`<label class="buscaLugar"><i>${picto('buscar')}</i><input id="buscarSitio" placeholder="Buscar" type="search" aria-label="Buscar en el plano"><b id="cuantos"></b></label>
 <div class="filtrosLugar" role="group" aria-label="Tipo de sitio">${Object.entries(grupos).map(([g,[p]])=>`<button data-grupo="${g}" ${g==='Favoritos'?'id="misSitios" aria-label="Mis sitios"':''} aria-pressed="${g==='Todos'}"><i>${picto(p)}</i><span>${g==='Favoritos'?'Míos':g==='Servicios'?'Útiles':g}</span></button>`).join('')}</div><div id="sinSitio" hidden></div>`
const simple=q=>q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
export function filtrosPlano(lista,favoritos,alFiltrar){
 const busca=$('buscarSitio'),filas=[...lista.children],botones=[...document.querySelectorAll('[data-grupo]')]
 let grupo='Todos'
 function filtrar(){
  const q=simple(busca.value),ids=grupo==='Favoritos'?favoritos:grupos[grupo][1],visibles=[]
  for(const b of filas){
   const id=+b.dataset.spot,si=(grupo==='Todos'||ids.includes(id))&&(!q||simple(b.textContent).includes(q))
   b.hidden=!si;b.classList.toggle('guardado',favoritos.includes(id));if(si)visibles.push(id)
  }
  $('cuantos').textContent=visibles.length;lista.scrollTop=0
  $('sinSitio').hidden=visibles.length>0
  $('sinSitio').textContent=grupo==='Favoritos'&&!favoritos.length?'Toca el corazón de una foto para guardarla aquí.':'Nada por aquí.'
  alFiltrar(visibles.length===filas.length?null:new Set(visibles))
 }
 busca.oninput=filtrar
 busca.onkeydown=e=>{
  if(e.code==='Escape'&&busca.value){busca.value='';filtrar();e.preventDefault();e.stopPropagation()}
  if(e.code==='Enter'){const b=filas.find(b=>!b.hidden);if(b){e.preventDefault();b.click();busca.blur();$('go').focus()}}
 }
 for(const b of botones)b.onclick=()=>{
  grupo=grupo===b.dataset.grupo?'Todos':b.dataset.grupo
  if(grupo==='Todos'||grupo==='Favoritos')busca.value=''
  for(const c of botones)c.setAttribute('aria-pressed',String(c.dataset.grupo===grupo))
  filtrar()
 }
 $('cuantos').textContent=filas.length
 for(const b of filas)b.classList.toggle('guardado',favoritos.includes(+b.dataset.spot))
 return ()=>{for(const b of filas)b.classList.toggle('guardado',favoritos.includes(+b.dataset.spot));if(grupo==='Favoritos')filtrar()}
}
