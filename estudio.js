// Intérprete compartido por el escenario, la mochila y la mezcla WAV.
import {campana} from './bici-sonido.js'
import {sintetiza} from './efectos.js'
import {muestra} from './paisaje.js'
import {partitura} from './partitura.js'
const muestras=new Map(),{sin,cos,PI,exp,min,max}=Math
const familias=['nylon','piano','lamina','bajo','escoba','caja']
function instrumento(ctx,nombre){
 const sr=32000,perc=nombre==='escoba'||nombre==='caja'
 const dur=perc?.29:nombre==='bajo'?1.06:3.47
 const b=ctx.createBuffer(1,Math.ceil(sr*dur),sr),a=b.getChannelData(0)
 const arm={
  nylon:[[1,.75,2.1],[2,.45,3.8],[3,.238,5],[4,.155,6.12],[6,.072,8],[7,.071,7.23],[9,.043,15],[11,.027,25]],
  piano:[[1,.71,1.56],[2,.29,2.41],[3,.11,3.18],[4,.056,3.7],[5,.058,5.47],[6,.024,7]],
  bajo:[[1,.88,2],[2,.44,2.83],[3,.181,4.23],[4,.057,5.71],[6,.041,12]],
  lamina:[[1,.81,3.96],[2,.245,2.42],[3.982,.261,13],[5.512,.106,6.87],[8.65,.066,15],[10.23,.037,31]]
 }
 let seed=547930,n0=0,n1=0,pico=.001
 const azar=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1
 const fase=2*PI*261.625565
 if(!perc)for(const [k,g,d] of arm[nombre]){
  const freq=fase*k*(1+(nombre==='lamina'?0:.000028)*k*k)
  const phi=azar()*1.34
  let ang=phi,amp=g
  const pendiente=exp(-d/sr)
  for(let i=0;i<a.length;i++){
   const t=i/sr
   a[i]+=amp*sin(ang)
   ang+=freq/sr*(1+(nombre==='bajo'?.029:.0043)*exp(-t*48))
   amp*=pendiente
  }
 }
 for(let i=0;i<a.length;i++){
  const t=i/sr,w=fase*t
  n0+=.67*(azar()-n0);n1+=.22*(n0-n1)
  if(perc){
   a[i]=(n0-n1)*exp(-t*(nombre==='escoba'?39:23))
   if(nombre==='caja')a[i]+=.45*sin(w*.706)*exp(-37*t)+.145*sin(w*1.74)*exp(-65*t)
  }else if(nombre==='piano'){
   a[i]+=.28*sin(w*1.0029+.51)*exp(-1.81*t)+.17*sin(w*.9981)*exp(-2.01*t)
   a[i]+=n1*exp(-67*t)*.062
  }else if(nombre==='nylon'){
   a[i]+=.13*sin(w*.9973)*exp(-3.19*t)+.08*sin(w*2.007)*exp(-3.3*t)
   a[i]+=(n0-n1)*exp(-83*t)*.331+.14*sin(w*.751)*exp(-72*t)
  }
  const ataque=nombre==='piano'?.009:nombre==='nylon'?.0034:perc?.0011:.0019
  a[i]*=min(1,t/ataque,(dur-t)/.043)
  pico=max(pico,Math.abs(a[i]))
 }
 for(let i=0;i<a.length;i++)a[i]/=pico
 return b
}
function obtener(ctx,n){
 if(n.startsWith('aire-')){
  const id=n.slice(5)
  return muestra(ctx,id,['pino','sala','brisa','vaso','espuma','fuente'].includes(id))
 }
 if(!muestras.has(n)){
  const b=familias.includes(n)?instrumento(ctx,n):n==='bici'?campana(ctx):sintetiza(ctx,n,0,n==='climb'?'metal':'',false)
  muestras.set(n,b)
 }
 return muestras.get(n)
}
export function interpreta(ctx,buses,plan,offset=0){
 const voces=[],canales={},nodos=[]
 const material=plan.eventos.map(e=>obtener(ctx,e.tipo))
 const inicio=ctx.currentTime+(ctx.startRendering?0:.048),fin=inicio+plan.fin-offset
 for(const [k,v] of Object.entries(buses)){
  const g=ctx.createGain();g.connect(v);canales[k]=g;nodos.push(g)
  g.gain.setValueAtTime(0,inicio);g.gain.linearRampToValueAtTime(1,inicio+.017)
  g.gain.setValueAtTime(1,max(inicio+.018,fin-.21));g.gain.linearRampToValueAtTime(0,fin)
 }
 // Dos reflexiones asimétricas, sólo para los instrumentos.
 for(const [d,vol,pan] of [[.078,.124,-.56],[.131,.116,.48],[.246,.065,.09]]){
  const g=ctx.createGain(),eco=ctx.createDelay(.4),f=ctx.createBiquadFilter()
  g.gain.value=vol;eco.delayTime.value=d;f.frequency.value=3380
  canales.musica.connect(eco).connect(f).connect(g)
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p).connect(buses.musica);nodos.push(p)}
  else g.connect(buses.musica)
  nodos.push(g,f,eco)
 }
 for(const [i,e] of plan.eventos.entries()){
  const b=material[i],l=min(b.duration/e.vel,e.dur||999,plan.fin-e.t)
  const recorte=max(0,offset-e.t),d=l-recorte
  if(d<.003)continue
  const at=inicio+max(0,e.t-offset),src=ctx.createBufferSource(),g=ctx.createGain()
  const nivel=e.g*(e.tipo==='bici'?3.23:e.canal==='musica'?1.43:1)
  src.buffer=b;src.playbackRate.value=e.vel
  g.gain.setValueAtTime(0,at)
  g.gain.linearRampToValueAtTime(nivel,at+min(d*.21,e.tipo.startsWith('aire-')&&e.dur?.185:.001))
  g.gain.setValueAtTime(nivel,at+d-min(d*.34,e.canal==='ambiente'?.32:.132))
  g.gain.linearRampToValueAtTime(0,at+d)
  let p
  if(e.pan&&ctx.createStereoPanner){p=ctx.createStereoPanner();p.pan.value=e.pan;src.connect(p).connect(g)}
  else src.connect(g)
  g.connect(canales[e.canal])
  src.onended=()=>{src.disconnect();p?.disconnect();g.disconnect()}
  src.start(at,recorte*e.vel);src.stop(at+d+.002);voces.push(src)
 }
 let parado=false
 function parar(){
  if(parado)return
  parado=true
  const t=ctx.currentTime
  for(const g of Object.values(canales)){
   const v=g.gain.value;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(0,t+.036)
  }
  for(const s of voces)s.stop(t+.041)
  setTimeout(()=>nodos.forEach(n=>n.disconnect()),350)
 }
 return {parar,inicio}
}
export const nivelDe=(k,v)=>v**1.49*({musica:.83,ambiente:1.04,efectos:1,voces:1})[k]
export async function renderizar(plan,niveles){
 const sr=44100,n=Math.ceil(plan.fin*sr)
 const ctx=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,n,sr)
 const buses={}
 for(const k of ['musica','ambiente','efectos']){
  const g=ctx.createGain();g.gain.value=nivelDe(k,niveles[k]);g.connect(ctx.destination);buses[k]=g
 }
 interpreta(ctx,buses,plan)
 return ctx.startRendering()
}
export function onda(b){
 const n=b.length,L=b.getChannelData(0),R=b.getChannelData(1)
 const bytes=new ArrayBuffer(44+4*n),v=new DataView(bytes)
 const tag=(i,s)=>{for(const t of s)v.setUint8(i++,t.charCodeAt(0))}
 const i32=(i,x)=>v.setUint32(i,x,true),i16=(i,x)=>v.setUint16(i,x,true)
 tag(0,'RIFF');i32(4,36+4*n);tag(8,'WAVEfmt ');i32(16,16);i16(20,1);i16(22,2)
 i32(24,b.sampleRate);i32(28,4*b.sampleRate);i16(32,4);i16(34,16);tag(36,'data');i32(40,4*n)
 let pico=.001
 for(let i=0;i<n;i++)pico=max(pico,Math.abs(L[i]),Math.abs(R[i]))
 const gain=min(2.36,.886/pico)*32767
 for(let i=0;i<n;i++){i16(44+4*i,Math.round(L[i]*gain));i16(46+4*i,Math.round(R[i]*gain))}
 return bytes
}
export async function guardarWav(a,niveles){
 const buffer=await renderizar(partitura(a),niveles)
 return new Blob([onda(buffer)],{type:'audio/wav'})
}
