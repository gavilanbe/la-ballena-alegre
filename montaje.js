import {aspecto} from './aspecto.js'
import {casete} from './casete.js'
import {picto} from './pictos.js'
import {mando,vestirPanel} from './panel.js'
import {corte,partitura,parquesDe,nombrePista,iconoDe,lugarToma} from './partitura.js'
import {guardarWav} from './estudio.js'
const mm=t=>'0:'+String(Math.floor(t)).padStart(2,'0')
export function mesaCinta(el,a,audio,save){
 const $=s=>el.querySelector('#'+s)
 let parar=null,viva=true,trabajando=false,solo=null
 const opciones=parquesDe(a)
 const total=()=>partitura(a).fin
 el.innerHTML=`<h2>Montar la cinta</h2><b data-cab id="duracionCorte"></b><div class="mesaCinta">
 <div id="magnetofono">${casete({hechas:a.sonidos.length,titulo:'Mi cinta de julio'})}<div class="lector"><small id="lecturaPista"></small><b aria-live="polite" id="ahoraCinta"></b><div class="surco"><b></b></div></div>
 <div class="transportar">${mando('escucharCorte','play','Escuchar')}<button id="sonidoCinta"></button></div></div>
 <div class="orden"><div id="cortes"></div><p id="detalleCorte" role="status"></p><div class="row">${mando('wav','disquete','Guardar canción')}${mando('restaurarCorte','rebobinar','Como estaba','cream')}</div></div></div>`
 vestirPanel('estudio',{quieto:true})
 const mandar=(p,texto)=>{$('escucharCorte').innerHTML='<i>'+picto(p)+'</i><span>'+texto+'</span>'},dice=(b,texto)=>b.querySelector('span').textContent=texto
 function estado(texto){$('detalleCorte').textContent=texto}
 const explicar=()=>estado('')
 function quieto(){
  parar?.();parar=null;solo=null
  $('magnetofono').classList.remove('sonando');mandar('play','Escuchar')
  $('lecturaPista').textContent='Cara A'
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
  $('magnetofono').classList.add('sonando');mandar('parar','Parar')
  let marca=''
  parar=audio.interpretar(plan,t=>{
   const i=Math.max(0,Math.floor((t-plan.tramos[0].t)/plan.largo)),s=plan.tramos[i]
   $('duracionCorte').textContent=mm(Math.ceil(plan.fin-t))
   el.querySelector('.surco b').style.width=t/plan.fin*100+'%'
   const eco=s?.eco&&t>s.eco&&t<s.eco+1.09
   const k=i+'-'+!!eco
   if(marca!==k){
    marca=k
    $('lecturaPista').textContent=s?(id==null?(i+1)+' de '+plan.tramos.length:'Suelta'):aspecto.nombre+' y Mar'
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
    <button class="oirtoma" aria-label="Oír ${nombrePista(c,id)}"><b>${i+1}</b><i>${picto(iconoDe(c,id))}</i><span>${lugarToma[id]}<em>${nombrePista(c,id)}</em></span></button>
    ${capaz?`<button class="variante" aria-label="${rotulo}" ${id===23?'':'aria-pressed="'+c.doble(id)+'"'}><i>${picto(id===23?'rebobinar':c.doble(id)?'ok':'mas')}</i>${alt}</button>`:''}
    <span class="mueve"><button class="subeCorte" aria-label="Subir ${lugarToma[id]}" ${i===0?'disabled':''}>${picto('arriba')}</button><button class="bajaCorte" aria-label="Bajar ${lugarToma[id]}" ${i===c.sonidos.length-1?'disabled':''}>${picto('abajo')}</button></span>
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
 $('restaurarCorte').onclick=()=>{quieto();delete a.montaje;save();pintar();estado('')}
 $('wav').onclick=async()=>{
  if(trabajando)return
  const niveles=audio.estado()
  if(!(niveles.ambiente||niveles.musica||niveles.efectos))return estado('Todo está en silencio. Sube algún volumen en la radio.')
  trabajando=true;quieto()
  const b=$('wav');b.disabled=true;dice(b,'Grabando…')
  $('cortes').inert=true;$('restaurarCorte').disabled=true
  try{
   const blob=await guardarWav(a,niveles)
   if(!viva)return
   const link=document.createElement('a'),url=URL.createObjectURL(blob)
   link.href=url;link.download='La Ballena Alegre · Mi cinta de julio.wav';el.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(url),20000)
   estado('Lista, en WAV.')
  }catch{if(viva)estado('Este navegador no puede. Tu cinta sigue aquí.')}
  finally{trabajando=false;if(viva){$('cortes').inert=false;$('restaurarCorte').disabled=!a.montaje;b.disabled=false;dice(b,'Guardar canción')}}
 }
 pintar();quieto();explicar()
 return ()=>{viva=false;parar?.()}
}
