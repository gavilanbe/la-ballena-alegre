import {picto} from './pictos.js'
// Notas de la llamada de la torre. Una unidad temporal equivale a una corchea.
export const escala=[62,64,66,67,69,71,73,74]
export const notas=['Re','Mi','Fa♯','Sol','La','Si','Do♯','Re']
export const frase=[0,4,5,2,1,0],ritmo=[0,1,3,4,5,6]
export const colores=['#df3327','#e8701a','#f2b705','#4f9d3a','#1a8f8a','#1a4fa3','#7b4a9c','#df3327']
export const teclaMusical=k=>/^(Digit|Numpad)[1-8]$/.test(k)?Number(k.slice(-1))-1:-1
export function celesta(ctx,salida){
 const banco=new Map(),voces=new Set()
 function sonido(i){
  if(banco.has(i))return banco.get(i)
  // El ataque de la marimba y las parciales de la campana de la entrada.
  const sr=24000,b=ctx.createBuffer(1,Math.round(sr*1.72),sr),x=b.getChannelData(0)
  const f=440*2**((escala[i]-69)/12),{sin,PI,exp}=Math
  for(let j=0;j<x.length;j++){
   const t=j/sr,a=2*PI*t*f
   const madera=sin(a)*exp(-4.82*t)+.34*sin(a*3.973)*exp(-18*t)+.083*sin(a*9.72)*exp(-39*t)
   const metal=sin(2*a)*exp(-1.5*t)+.31*sin(4*a)*exp(-2.2*t)+.18*sin(a*5.508)*exp(-4.2*t)+.105*sin(8.68*a)*exp(-4.61*t)
   const funde=Math.min(1,t/.0025,(1.72-t)/.185)
   x[j]=(.78*madera+.22*metal)*funde
  }
  banco.set(i,b);return b
 }
 function parar(){
  for(const [src,g] of voces){
   g.gain.setTargetAtTime(0,ctx.currentTime,.018)
   src.stop(ctx.currentTime+.12)
  }
  voces.clear()
 }
 function tocar(i){
  const ejemplo=i===-1
  if(ejemplo)parar()
  const lista=ejemplo?frase:[i],ini=ctx.currentTime+(ejemplo?.061:.006)
  for(const [k,n] of lista.entries()){
   const src=ctx.createBufferSource(),g=ctx.createGain()
   src.buffer=sonido(n);g.gain.value=ejemplo?[.43,.394,.387,.423,.361,.441][k]:.412
   src.connect(g);g.connect(salida)
   const voz=[src,g];voces.add(voz)
   src.onended=()=>{src.disconnect();g.disconnect();voces.delete(voz)}
   src.start(ini+(ejemplo?ritmo[k]*30/114:0))
  }
 }
 return {tocar,parar}
}
export const instrumento=`<section class="ramotivo" aria-label="Instrumento">
 <div><h4>La llamada de la torre</h4><button type="button" class="cream raoir" aria-label="Escuchar las seis notas"><i>${picto('play')}</i><span>Oír</span></button></div>
 <div class="rafrase">${frase.map(i=>'<b style="--tecla:'+colores[i]+'">'+notas[i]+'</b>').join('')}</div>
 <div class="ralaminas">${notas.map((nombre,n)=>'<button type="button" data-nota="'+n+'" aria-label="'+nombre+', tecla '+(n+1)+'" style="--barra:'+n+';--tecla:'+colores[n]+'"><kbd>'+(n+1)+'</kbd>'+nombre+'</button>').join('')}</div>
 <div class="ramensaje" aria-live="polite">Toca las seis notas en orden</div>
</section>`
export function tocarMelodia(raiz,audio,al){
 const teclas=[...raiz.querySelectorAll('[data-nota]')],pauta=[...raiz.querySelectorAll('.rafrase b')]
 const mensaje=raiz.querySelector('.ramensaje'),oir=raiz.querySelector('.raoir')
 let secuencia=[],muestra=false,tareas=new Set()
 const rotular=si=>{oir.firstElementChild.innerHTML=picto(si?'parar':'play');oir.lastElementChild.textContent=si?'Parar':'Oír'}
 function luego(t,f){const id=setTimeout(()=>{tareas.delete(id);f()},t);tareas.add(id)}
 function limpiar(){
  tareas.forEach(id=>clearTimeout(id));tareas.clear()
  if(muestra)audio.detenerNotas()
  muestra=false;secuencia=[]
  mensaje.textContent='Toca las seis notas en orden'
  for(const n of [...teclas,...pauta])n.classList.remove('raon')
  rotular(false)
 }
 function pulsar(n){
  if(muestra||secuencia.length===frase.length)limpiar()
  audio.nota(n)
  secuencia.push(n%7)
  while(secuencia.some((q,i)=>frase[i]!==q))secuencia.shift()
  pauta.forEach((b,i)=>b.classList.toggle('raon',i<secuencia.length))
  teclas[n].classList.add('raon')
  luego(186,()=>teclas[n].classList.remove('raon'))
  mensaje.textContent=secuencia.length===6?'¡Ahí está La Ballena!':secuencia.length?'Sigue con '+notas[frase[secuencia.length]]:'Empieza por Re'
  if(secuencia.length===6)luego(2800,limpiar)
 }
 al(oir,'click',()=>{
  if(muestra){limpiar();return}
  limpiar();muestra=true
  audio.nota(-1);rotular(true);mensaje.textContent='Escucha el ritmo'
  for(const [j,n] of frase.entries()){
   const espera=61+ritmo[j]*30000/114
   luego(espera,()=>{teclas[n].classList.add('raon');pauta[j].classList.add('raon')})
   luego(espera+194,()=>teclas[n].classList.remove('raon'))
  }
  luego(2440,limpiar)
 })
 for(const [n,b] of teclas.entries()){
  al(b,'pointerdown',e=>{if(e.button===0)pulsar(n)})
  al(b,'click',e=>{if(e.detail===0)pulsar(n)})
 }
 al(window,'keydown',e=>{
  if(e.repeat||e.metaKey||e.altKey||e.ctrlKey||teclaMusical(e.code)<0||!teclas[0].getClientRects().length)return
  e.preventDefault();pulsar(teclaMusical(e.code))
 })
 return limpiar
}
