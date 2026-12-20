// Se ejecuta en cuanto llega el primer bloque de HTML, incluso sin WebGL.
window.llegada=(()=>{
 const porId=id=>document.getElementById(id)
 const raiz=document.documentElement,postal=porId('loading'),ruta=postal.querySelector('.l-ruta')
 const paso=porId('l-paso'),ayuda=porId('l-ayuda'),aviso=postal.querySelector('.l-aviso')
 let activo=true,quieto=matchMedia('(prefers-reduced-motion: reduce)').matches
 try{
  const prefs=JSON.parse(localStorage.getItem('laBallena.verano.5')||'{}')
  if(!prefs.movimientoAuto&&prefs.quieto)quieto=true
 }catch{}
 raiz.classList.add('abriendo')
 postal.classList.toggle('l-quieto',quieto)
 const pista=setTimeout(()=>{
  ayuda.textContent=navigator.maxTouchPoints?'En la mochila de Anahí puedes cambiarle la ropa.':'Pulsa J para abrir la mochila de Anahí o M para ver el plano.'
  ayuda.hidden=false
 },6500)
 const reiniciar=()=>location.reload()
 const espera=setTimeout(()=>{
  const boton=document.createElement('button')
  boton.textContent='Volver a cargar'
  boton.onclick=reiniciar
  ayuda.replaceChildren('¿Tarda demasiado? ',boton)
  ayuda.hidden=false
 },18000)
 // Las fases rápidas pueden coincidir en un solo fotograma. Evitar el
 // parpadeo del rótulo sin retener la furgoneta ni retrasar la partida.
 let rotulo=-Infinity
 function avanzar(km,texto){
  if(!activo)return
  ruta.style.setProperty('--km',(km-100)+'%')
  ruta.setAttribute('aria-valuenow',km)
  ruta.setAttribute('aria-valuetext',texto)
  const ahora=performance.now()
  if(km===100||ahora-rotulo>=540){
   paso.textContent=texto
   rotulo=ahora
  }
 }
 function cerrar(){
  activo=false
  removeEventListener('error',fallo)
  clearTimeout(pista)
  clearTimeout(espera)
  ayuda.hidden=true
 }
 function fallo(){
  if(!activo)return
  cerrar()
  const local=location.protocol==='file:'
  porId('l-mapa').href=local?'Plano%20de%20calles%20y%20parcelas.html':'plano.html'
  porId('l-radio').href=local?'Radio%20Ballena.html':'radio.html'
  porId('l-reintento').onclick=reiniciar
  porId('l-motivo').textContent='Prueba a recargar la partida. Si el problema continúa, comprueba que tu navegador admite WebGL 2 y tiene la aceleración gráfica activada.'
  postal.querySelector('.l-viaje').hidden=true
  aviso.hidden=false
  aviso.focus()
 }
 function terminar(inmediato){
  if(!activo)return
  postal.classList.add('l-listo')
  avanzar(100,'¡Ya estamos aquí!')
  cerrar()
  raiz.classList.remove('abriendo')
  function retirar(){
   postal.hidden=true
   postal.replaceChildren()
   delete window.llegada
  }
  if(inmediato||quieto||document.hidden||!postal.animate)return retirar()
  const salida=postal.animate([
   {clipPath:'circle(73% at 50% 51%)',offset:0},
   {clipPath:'circle(73% at 50% 51%)',offset:.27},
   {clipPath:'circle(0% at 50% 51%)'}
  ],{duration:610,easing:'cubic-bezier(.44,.02,.47,1)'})
  salida.finished.then(retirar,retirar)
 }
 addEventListener('error',fallo)
 return {avanzar,terminar,fallo}
})()
