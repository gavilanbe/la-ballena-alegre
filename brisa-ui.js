import {picto,pintarPicto} from './pictos.js'
import {pieDeFoto} from './papel.js'
import {pegar,lugarToma} from './partitura.js'
import {mando} from './panel.js'
import {familiar} from './cuaderno.js'
const $=s=>document.getElementById(s)
// Cada interruptor lleva su dibujo; los que no guardan una preferencia simple
// llegan de fuera con su propia manera de leerse y de cambiarse.
const opciones=[
 ['Cámara','camara',[['first','gente','Primera persona'],['quieto','tumbona','Tranquila'],['sigue','bici','Centrada en la bici']]],
 ['Pantalla','mirar',[['libre','panel','Paseo limpio'],['grande','lista','Textos grandes'],['orientado','plano','Minimapa que gira'],['zurda','mando','Mandos para zurdos',1]]],
 ['Avisos','campana',[['sonoras','sonido','Avisos de sonido'],['agarres','trepar','Agarres del trepador'],['sinObjetos','chapa','Esconder chapas'],['automaticaN5','grabar','Grabar al pasar']]],
 ['Fotos','fotos',[['limpia','camara','Sin objetos del juego'],['pie','carta','Con lugar y fecha']]],
 ['Imagen','ajustes',[['eco','rayo','Modo ligero'],['adaptive','centrar','Resolución automática'],['stats','crono','Medidor']]]
]
const acciones=[['KeyW','Avanzar'],['KeyS','Atrás'],['KeyA','Izquierda'],['KeyD','Derecha'],['Space','Saltar o frenar'],['KeyE','Usar'],['KeyZ','Elegir'],['KeyR','Bici'],['KeyJ','La cinta'],['KeyM','Plano'],['KeyY','Centrar cámara']]
const reservadas=['KeyB','KeyK','KeyL','KeyC','KeyT','KeyU','KeyN','KeyG','KeyH','KeyP','KeyI','KeyV','KeyF']
export function preferencias(prefs,save,sheet,propias={},movil=()=>false){
 for(const n of ['sigue','limpia','pie'])prefs[n]??=true
 prefs.teclas??={}
 prefs.sensibilidad??=1
 function aplicar(){
  for(const n of ['libre','quieto','grande','zurda'])document.body.classList.toggle('b-'+n,!!prefs[n])
  $('despejar').setAttribute('aria-pressed',String(!!prefs.libre))
  $('despejar').title=(prefs.libre?'Volver a ver la interfaz':'Paseo limpio')+' · U'
  $('despejar').setAttribute('aria-label',$('despejar').title)
  save()
 }
 $('despejar').onclick=()=>{prefs.libre=!prefs.libre;aplicar();$('despejar').blur()}
 const tecla=key=>prefs.teclas[key]||key
 const puesto=k=>propias[k]?!!propias[k][0]():!!prefs[k]
 function ajustar(){
  sheet('ajustes',`<h2>Ajustes</h2><div class="ajustes">
  ${opciones.map(([titulo,p,filas])=>`<section><h3><i>${picto(p)}</i>${titulo}</h3>${titulo==='Cámara'?`<label class="giro"><i>${picto('mirar')}</i><span>Giro</span><input id="sens" type="range" min="0.35" max="2" step=".05" value="${prefs.sensibilidad}" aria-label="Velocidad de giro"><b id="porc"></b></label>`:''}${filas.filter(f=>!f[3]||movil()).map(([k,d,n])=>`<label><i>${picto(d)}</i><span>${n}</span><input type="checkbox" data-pref="${k}" ${puesto(k)?'checked':''}></label>`).join('')}</section>`).join('')}
  ${movil()?'':`<section class="misTeclas"><h3><i>${picto('mando')}</i>Teclas</h3><div id="nuevasTeclas"></div><p id="ayTeclas" role="status"></p>${mando('original','rebobinar','Las de siempre','cream')}</section>`}</div>`,true)
  const giro=()=>{$('porc').textContent=Math.round(100*prefs.sensibilidad)+' %';$('sens').style.setProperty('--lleno',(prefs.sensibilidad-.35)/1.65*100+'%')}
  giro();$('sens').oninput=e=>{prefs.sensibilidad=+e.target.value;giro();save()}
  for(const el of document.querySelectorAll('[data-pref]'))el.onchange=()=>{
   const k=el.dataset.pref
   if(propias[k]){propias[k][1](el.checked);return}
   if(k==='quieto')prefs.movimientoAuto=false
   prefs[k]=el.checked;aplicar()
  }
  if(movil())return
  pintarTeclas()
  $('original').onclick=()=>{prefs.teclas={};save();pintarTeclas()}
 }
 function pintarTeclas(){
  $('original').disabled=!Object.keys(prefs.teclas).length
  $('nuevasTeclas').innerHTML=acciones.map(([k,n])=>`<button data-bind="${k}"><span>${n}</span><kbd>${familiar(prefs,k)}</kbd></button>`).join('')
  for(const b of document.querySelectorAll('[data-bind]')){
   const k=b.dataset.bind,cap=b.querySelector('kbd'),antes=cap.textContent
   b.onclick=()=>{
    b.classList.add('espera');cap.textContent='?';$('ayTeclas').textContent='';b.focus()
    b.onkeydown=e=>{
     if(e.code==='Escape')return
     e.preventDefault();e.stopPropagation()
     const nueva=e.code
     if(!/^(Key[A-Z]|Space|Arrow(Left|Right|Up|Down))$/.test(nueva)||reservadas.includes(nueva)){$('ayTeclas').textContent='Esa ya hace otra cosa. Prueba otra.';return}
     const vieja=Object.keys(prefs.teclas).find(v=>prefs.teclas[v]===k)||k
     prefs.teclas[vieja]=tecla(nueva);prefs.teclas[nueva]=k;save();$('ayTeclas').textContent='';pintarTeclas()
     document.querySelector('[data-bind="'+k+'"]')?.focus()
    }
   }
   b.onblur=()=>{b.onkeydown=null;b.classList.remove('espera');cap.textContent=antes}
  }
 }
 aplicar()
 return {ajustar,tecla}
}
export function postal(cv,prefs,nombre,partida,orden){
 const cinta=partida.fin&&prefs.caratula
 const vertical=prefs.formato===1
 const ratio=vertical?.75:prefs.formato===2?1.5:cv.width/cv.height
 const W=Math.round(Math.min(cv.width,cv.height*ratio)),H=Math.round(Math.min(cv.height,cv.width/ratio))
 const w=Math.min(2500,Math.max(1200,W)),h=Math.round(w/ratio)
 const b=Math.round(w*.029),f=prefs.pie?w*.094:b
 const papel=document.createElement('canvas'),c=papel.getContext('2d')
 papel.width=w+2*b;papel.height=h+b+f+(cinta?w*.304:0)
 c.fillStyle='#fdfcf5';c.fillRect(0,0,papel.width,papel.height)
 c.drawImage(cv,(cv.width-W)/2,(cv.height-H)/2,W,H,b,b,w,h)
 c.translate(b,b+h)
 if(prefs.pie)pieDeFoto(c,w,f,nombre)
 if(cinta){
  // La carátula de la cinta, con los sonidos en el orden en que suenan
  c.translate(0,f);c.scale(w/1000,w/1000)
  c.fillStyle='#fbd21a';c.beginPath();c.roundRect(0,0,1000,272,18);c.fill()
  c.fillStyle='#fdfcf5';c.beginPath();c.roundRect(20,18,960,88,9);c.fill()
  c.fillStyle='#14171b';c.beginPath();c.roundRect(34,32,60,60,9);c.fill()
  c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fdfcf5';c.font='900 42px Rotulo';c.fillText('A',64,64)
  c.textAlign='left';c.fillStyle='#16357a';c.font='400 46px Mano';c.fillText('La última verbena',118,62)
  c.textAlign='right';c.fillStyle='#df3327';c.font='400 33px Mano';c.fillText('Para Anahí, de Mar',958,64)
  c.fillStyle='#df3327';c.fillRect(0,118,1000,8)
  c.textAlign='center'
  for(const [i,id] of orden.entries()){
   const x=20+i*194
   c.fillStyle='#1a4fa3';c.beginPath();c.roundRect(x,140,184,114,11);c.fill()
   pintarPicto(c,pegar[id],x+56,146,72,{tinta:'#fdfcf5',chapa:'#1a4fa3'})
   c.fillStyle='#fdfcf5';c.font='800 22px Rotulo';c.fillText(lugarToma[id],x+92,235)
  }
 }
 const a=document.createElement('a');a.download='La Ballena Alegre · '+(cinta?'Mi cinta':nombre)+'.jpg';a.href=papel.toDataURL('image/jpeg',.965);a.click()
}
