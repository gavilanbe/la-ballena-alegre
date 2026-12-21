import {casete} from './casete.js'
import {dibujo} from './verano.js'
import {corte,partitura,parquesDe,nombrePista,iconoDe,lugarToma} from './partitura.js'
import {guardarWav} from './estudio.js'
const mm=t=>'0:'+String(Math.floor(t)).padStart(2,'0')
const flecha='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" aria-hidden="true"><path d="M5 10l7-7 7 7m-7-7v18"/></svg>'
export function mesaCinta(el,a,audio,save,volver){
 const $=s=>el.querySelector('#'+s)
 let parar=null,viva=true,trabajando=false,solo=null
 const opciones=parquesDe(a)
 const total=()=>partitura(a).fin
 el.innerHTML=`<div class="juliocinta">
 <header><small>La Ballena Alegre &nbsp; ✦ &nbsp; Julio de 2005</small><h2>Mi cinta de julio</h2></header>
 <div id="magnetofono">${casete(a.sonidos.length)}<div><small id="lecturaPista"></small><b aria-live="polite" id="ahoraCinta">Lo que suena en julio</b><div class="surco"><b></b></div>
 <div class="transportar"><button id="escucharCorte">▶ Escuchar</button><button id="sonidoCinta"></button><span id="duracionCorte"></span></div></div></div>
 <div class="indicacionCorte">Orden de la verbena <button id="restaurarCorte">↺ Orden del viaje</button></div>
 <div id="cortes"></div>
 <div id="detalleCorte" role="status"></div>
 <footer><button id="volverCinta">‹ Mochila</button><button id="wav" class="primary">Guardar WAV</button></footer>
 </div>`
 function estado(texto){$('detalleCorte').textContent=texto}
 const explicar=()=>estado(a.sonidos.includes(23)&&opciones.length===1?'Prueba otro juego del parque para guardar una segunda toma.':'Toca una fila para oírla. Los cambios se guardan en la partida.')
 function quieto(){
  parar?.();parar=null;solo=null
  $('magnetofono').classList.remove('girando');$('escucharCorte').textContent='▶ Escuchar'
  $('lecturaPista').textContent=a.sonidos.length+' de 5 sonidos · Cara A'
  $('ahoraCinta').textContent='Lo que suena en julio'
  $('duracionCorte').textContent=mm(Math.ceil(total()))
  el.querySelector('.surco b').style.width='0%'
  el.querySelectorAll('.renglon').forEach(b=>b.classList.remove('sonando'))
 }
 function reproducir(id){
  const mismo=parar&&id===solo
  quieto()
  if(mismo)return
  solo=id
  const plan=partitura(a,id==null?'cancion':'solo',id)
  explicar()
  $('magnetofono').classList.add('girando')
  $('escucharCorte').textContent='■ Parar'
  let marca=''
  parar=audio.interpretar(plan,t=>{
   const i=Math.max(0,Math.floor((t-plan.tramos[0].t)/plan.largo)),s=plan.tramos[i]
   $('duracionCorte').textContent=mm(Math.ceil(plan.fin-t))
   el.querySelector('.surco b').style.width=t/plan.fin*100+'%'
   const eco=s?.eco&&t>s.eco&&t<s.eco+1.09
   const k=i+'-'+!!eco
   if(marca!==k){
    marca=k
    $('lecturaPista').textContent=s?(id==null?'Pista '+(i+1)+' / '+plan.tramos.length:'Toma aislada'):'Anahí y Mar'
    $('ahoraCinta').textContent=eco?s.respuesta:s?s.titulo:'La llamada de la torre'
    el.querySelectorAll('.renglon').forEach(b=>b.classList.toggle('sonando',+b.dataset.corte===s?.id))
   }
  },quieto)
 }
 function pintar(){
  const c=corte(a)
  $('cortes').innerHTML=c.sonidos.map((id,i)=>{
   const capaz=id===23?opciones.length>1:![0,2].includes(id)||!!a.tomas?.[id]
   const alt=id===23?'Otra toma':id===0?'Vecino':id===2?'Llaves':id===31?'Gotas':'Gaviota'
   const rotulo=id===23?'Cambiar de juego':(c.doble(id)?'Quitar ':'Añadir ')+alt.toLowerCase()
   return `<div class="renglon" data-corte="${id}">
    <button class="oirtoma" aria-label="Oír ${nombrePista(c,id)}"><i>${i+1}</i>${dibujo(iconoDe(c,id))}<span><b>${lugarToma[id]}</b><em>${nombrePista(c,id)}</em></span></button>
    ${capaz?`<button class="variante" aria-label="${rotulo}" ${id===23?'':'aria-pressed="'+c.doble(id)+'"'}>${id===23?'↻ ':c.doble(id)?'✓ ':'+ '}${alt}</button>`:'<span class="sinEco">Una toma</span>'}
    <button class="subeCorte" aria-label="Subir ${lugarToma[id]}" ${i===0?'disabled':''}>${flecha}</button>
    <button class="bajaCorte" aria-label="Bajar ${lugarToma[id]}" ${i===c.sonidos.length-1?'disabled':''}>${flecha}</button>
   </div>`
  }).join('')
  const guardar=(id,boton)=>{
   quieto();save();pintar();explicar()
   const fila=el.querySelector('[data-corte="'+id+'"]'),b=fila.querySelector(boton)
   ;(b.disabled?fila.querySelector('.oirtoma'):b).focus({preventScroll:true})
   fila.scrollIntoView({block:'nearest'})
  }
  for(const [i,b] of [...el.querySelectorAll('.renglon')].entries()){
   const id=+b.dataset.corte
   b.querySelector('.oirtoma').onclick=()=>reproducir(id)
   for(const [sel,d] of [['.subeCorte',-1],['.bajaCorte',1]])b.querySelector(sel).onclick=()=>{
    const orden=c.sonidos.slice();orden.splice(i,1);orden.splice(i+d,0,id)
    a.montaje={...a.montaje,orden};guardar(id,sel)
   }
   const v=b.querySelector('.variante')
   if(v)v.onclick=()=>{
    a.montaje??={}
    if(id===23)a.montaje.juego=opciones[(opciones.indexOf(c.juego)+1)%opciones.length]
    else{a.montaje.extras??={};a.montaje.extras[id]=!c.doble(id)}
    guardar(id,'.variante');reproducir(id)
   }
  }
  $('restaurarCorte').disabled=!a.montaje
 }
 $('escucharCorte').onclick=()=>parar?quieto():reproducir(null)
 $('restaurarCorte').onclick=()=>{quieto();delete a.montaje;save();pintar();estado('Vuelves al orden y las tomas originales del viaje.')}
 $('volverCinta').onclick=volver
 $('wav').onclick=async()=>{
  if(trabajando)return
  const niveles=audio.estado()
  if(!(niveles.ambiente||niveles.musica||niveles.efectos))return estado('Sube algún volumen en Radio Ballena antes de guardar.')
  trabajando=true;quieto()
  const b=$('wav');b.disabled=true;b.textContent='Grabando…'
  $('cortes').inert=true;$('restaurarCorte').disabled=true
  try{
   const blob=await guardarWav(a,niveles)
   if(!viva)return
   const link=document.createElement('a'),url=URL.createObjectURL(blob)
   link.href=url;link.download='La Ballena Alegre · Mi cinta de julio.wav';el.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(url),20000)
   estado('Cinta preparada en estéreo · WAV a 44,1 kHz')
  }catch{if(viva)estado('Este navegador no ha podido generar el WAV. Tu cinta sigue en la mochila.')}
  finally{trabajando=false;if(viva){$('cortes').inert=false;$('restaurarCorte').disabled=!a.montaje;b.disabled=false;b.textContent='Guardar WAV'}}
 }
 pintar();quieto();explicar()
 return ()=>{viva=false;parar?.()}
}
