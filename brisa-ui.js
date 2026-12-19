const $=s=>document.getElementById(s)
const opciones=[['libre','Paseo limpio · U'],['orientado','Orientar el minimapa al caminar'],['zurda','Controles táctiles para zurdos'],['sinObjetos','Ocultar chapas y tesoros al pasear'],['fijar','Dejar las herramientas a la vista'],['quieto','Cámara tranquila y menos destellos'],['grande','Ampliar textos'],['agarres','Indicar agarres del trepador'],['sonoras','Mostrar avisos de sonido'],['sigue','Centrar la cámara sobre la bici'],['limpia','Ocultar objetos del juego en las fotos'],['pie','Añadir lugar y fecha a la postal']]
const acciones=[['KeyW','Avanzar'],['KeyS','Atrás'],['KeyA','Izquierda'],['KeyD','Derecha'],['Space','Salto o freno'],['KeyE','Usar'],['KeyZ','Elegir'],['KeyR','Bici'],['KeyJ','Mochila'],['KeyM','Mapa'],['KeyY','Centrar cámara']]
export function preferencias(prefs,save,sheet,help){
 const porDefecto=['sigue','limpia','pie']
 for(const n of porDefecto)prefs[n]??=true
 prefs.teclas??={}
 prefs.sensibilidad??=1
 function aplicar(){
  for(const n of ['libre','quieto','grande','fijar','zurda'])document.body.classList.toggle('b-'+n,!!prefs[n])
  $('despejar').setAttribute('aria-pressed',String(!!prefs.libre))
  $('despejar').title=(prefs.libre?'Volver a ver la interfaz':'Paseo limpio')+' · U'
  $('despejar').innerHTML=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/>${prefs.libre?'<path d="M3 3L21 21"/>':''}</svg>`
  $('despejar').setAttribute('aria-label',$('despejar').title)
  if(prefs.libre)document.body.classList.remove('desplegar')
  save()
 }
 $('despejar').onclick=()=>{prefs.libre=!prefs.libre;aplicar();$('despejar').blur()}

 function tecla(key){
  return prefs.teclas[key]||key
 }
 function ajustar(){
  let decor=()=>acciones.map(([k,n])=>`<button class="crema" data-bind="${k}">${n} <kbd>${(Object.keys(prefs.teclas).find(v=>prefs.teclas[v]===k)||k).replace('Key','').replace('Space','Espacio')}</kbd></button>`).join('')
  sheet('ajustes',`<small>Cuaderno de verano · Opciones</small><h2>A tu manera</h2>
  <div class="brisa-op">${opciones.map(([k,v])=>`<label><input type="checkbox" data-pref="${k}" ${prefs[k]?'checked':''}> ${v}</label>`).join('')}</div>
  <label class="giro">Giro <input id="sens" type="range" min="0.35" max="2" step=".05" value="${prefs.sensibilidad}"><b id="porc">${Math.round(100*prefs.sensibilidad)} %</b></label>
  <h3>Teclado</h3><p class="caption" id="ayTeclas">Elige una acción y pulsa la tecla que prefieras. Dos acciones pueden intercambiarse.</p>
  <div class="nuevasTeclas">${decor()}</div><div class="row"><button id="ajVolver" class="primary">Listo</button><button class="cream" id="original">Restaurar teclas</button></div>`)
  for(const el of document.querySelectorAll('[data-pref]'))el.oninput=()=>{if(el.dataset.pref==='quieto')prefs.movimientoAuto=false;prefs[el.dataset.pref]=el.checked;aplicar()}
  $('sens').oninput=e=>{prefs.sensibilidad=+e.target.value;$('porc').textContent=Math.round(100*prefs.sensibilidad)+' %';save()}
  $('original').onclick=()=>{prefs.teclas={};save();ajustar()}
  $('ajVolver').onclick=help
  for(const b of document.querySelectorAll('[data-bind]'))b.onclick=()=>{
    b.textContent='Pulsa una tecla…';b.focus()
    b.onkeydown=e=>{
     if(e.code==='Escape')return
     e.preventDefault();e.stopPropagation()
     const nueva=e.code,k=b.dataset.bind
     if(!/^(Key[A-Z]|Space|Arrow(Left|Right|Up|Down))$/.test(nueva)||['KeyB','KeyK','KeyL','KeyC','KeyT','KeyU','KeyN','KeyG','KeyH','KeyP','KeyI','KeyV','KeyF'].includes(nueva)){
      $('ayTeclas').textContent='Tecla reservada. Prueba otra letra.';return
     }
     const vieja=Object.keys(prefs.teclas).find(v=>prefs.teclas[v]===k)||k
     prefs.teclas[vieja]=tecla(nueva);prefs.teclas[nueva]=k;save();ajustar()
    }
    b.onblur=()=>{b.onkeydown=null}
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
 c.fillStyle='#fff5d9';c.fillRect(0,0,papel.width,papel.height)
 c.drawImage(cv,(cv.width-W)/2,(cv.height-H)/2,W,H,b,b,w,h)
 c.translate(b,b+h)
 if(prefs.pie){
   c.fillStyle='#163e47';c.font=w*.042+'px Lilita';c.fillText('La Ballena Alegre',0,w*.06)
   c.fillStyle='#b84831';c.textAlign='right';c.font='800 '+w*.023+'px Nunito';c.fillText(nombre+'   ·   Julio de 2005',w,w*.058,w*.55)
 }
 if(cinta){
  c.translate(0,f);c.scale(w/1000,w/1000)
  c.fillStyle='#194453';c.beginPath();c.roundRect(0,0,1000,272,23);c.fill()
  c.fillStyle='#f9da91';c.beginPath();c.roundRect(24,18,952,171,13);c.fill()
  c.textAlign='left';c.fillStyle='#0c3f4a';c.font='38px Lilita';c.fillText('La última verbena',48,68)
  c.font='italic bold 26px Georgia';c.fillStyle='#b54027';c.fillText('Para Anahí, de Mar',687,63,255)
  for(const [i,s] of ['#ee6843','#f8993c','#ffc64b','#24ae9f'].entries()){c.fillStyle=s;c.fillRect(24,93+i*23,952,23)}
  for(const x of [115,885]){c.beginPath();c.fillStyle='#164250';c.arc(x,139,38,0,6.3);c.fill();c.beginPath();c.strokeStyle='#fffae5';c.lineWidth=7;c.setLineDash([9,7]);c.arc(x,139,22,0,6.3);c.stroke()}
  c.setLineDash([]);c.fillStyle='#153940';c.beginPath();c.roundRect(179,91,642,95,16);c.fill()
  c.textAlign='center'
  for(let i=0;i<orden.length;i++){
    let id=orden[i],x=239+i*130
    c.save();c.translate(x,139);c.strokeStyle='#ffeab6';c.lineWidth=5;c.lineJoin=c.lineCap='round'
    c.stroke(new Path2D(({0:'M-16 0a10 10 0 1 1-1 0m32 0a10 10 0 1 1-1 0M-17 10L0 10 -10 -10 10 -10 16 10M10 -10L7 -18H-1M-10 -10L-12 -17H-20',2:'M-22 12H22M-19 6A19 19 0 0 1 19 6ZM0 -13V-20M-4 -20H4',23:'M-22 19L-12 -19H12L22 19M-8 -19V6H8V-19M-11 9H11',31:'M-24 -6Q-18 -14 -12 -6T0 -6T12 -6T24 -6M-24 8Q-18 0 -12 8T0 8T12 8T24 8',32:'M-6 18L-21 -4Q-20 -19 0 -19Q20 -19 21 -4L6 18ZM-9 -12L-3 10M9 -12L3 10'})[id]))
    c.font='800 21px Nunito';c.fillStyle='#fff1cb';c.fillText(({0:'Bici',2:'Llegada',23:'Parque',31:'Piscina',32:'Mar'})[id],0,98);c.restore()
  }
 }
 const a=document.createElement('a');a.download='La Ballena Alegre · '+(cinta?'Mi cinta':nombre)+'.jpg';a.href=papel.toDataURL('image/jpeg',.965);a.click()
}
