// Lo que se dice en voz alta: un bocadillo pequeño pegado a la cabeza de quien habla.
import * as T from 'three'
import {perspectiva} from '../ritmo-corporal.js'
const {min,max,abs}=Math,v=new T.Vector3()
const vozDe=b=>b==='yo'?['vozAnahi',1]:b.i===1?['vozNoa',1]:b.i===9?['vozJan',1]:['vozVecino',.95+.043*((b.i||0)%7)]
export function crearBocadillos(K){
 const capa=document.createElement('div');capa.id='bocadillos';document.body.append(capa)
 const vivos=[]
 // Lo que un bocadillo no debe tapar: el plano, la nota del plan, los botones y los demás bocadillos.
 const NO=['.corner','#nota','#rumboRuta','#top','.jugando:not([hidden]) .volverAca'],TIENDA='#tienda3d:not([hidden]) :is(h2,.notaSuper,#sumaTienda,#etiquetas span)';let muros=[],medidos=-9
 function mide(){
  if(K.t-medidos<.35&&K.t>=medidos)return;medidos=K.t;muros=[]
  for(const e of [...NO.map(q=>document.querySelector(q)),...document.querySelectorAll(TIENDA)]){if(!e||e.hidden)continue;const r=e.getBoundingClientRect();if(r.width>8&&r.height>8&&getComputedStyle(e).visibility!=='hidden')muros.push([r.left,r.top,r.right,r.bottom])}
 }
 // El sitio libre más cercano: se prueban los huecos pegados a cada cosa que estorba.
 function aparta(l,t,w,h,lista){
  const pisa=(x,y)=>lista.some(([a,b,c,d])=>x<c+7&&x+w>a-7&&y<d+7&&y+h>b-7);if(!pisa(l,t))return [0,0]
  const X=[l],Y=[t];for(const [a,b,c,d] of lista){X.push(c+8,a-8-w);Y.push(d+8,b-8-h)}
  let m=1e9,q=[0,0];for(const x of X)if(x>=6&&x+w<=innerWidth-6)for(const y of Y)if(y>=6&&y+h<=innerHeight*.8){const e=abs(x-l)+abs(y-t)*1.15;if(e<m&&!pisa(x,y)){m=e;q=[x-l,y-t]}}
  return q
 }
 function quita(o,ya){const i=vivos.indexOf(o);if(i<0)return;vivos.splice(i,1);if(o.b!=='yo'&&o.b.orden&&o.b.orden.accion==='talk')o.b.orden.accion=o.previa;if(ya||K.prefs.quieto)o.el.remove();else{const a=o.el.firstChild.animate([{scale:1,opacity:1},{scale:.7,opacity:0}],{duration:130,easing:'ease-in',fill:'forwards'});a.onfinish=()=>o.el.remove()}}
 // `b`: un vecino, 'yo' o cualquier cosa con sitio {p,eyes}. `en`: en primera persona, dónde de la pantalla (0 a 1).
 function dice(b,texto,{dur,al,tarda=0,voz=true,clase='',en}={}){
  for(const o of [...vivos])if(o.b===b)quita(o,true)
  const el=document.createElement('div'),pal=texto.split(' ');el.className='dicho '+clase;el.hidden=true
  el.innerHTML='<p>'+pal.map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ')+'</p>';capa.append(el)
  const o={b,el,en,t:-tarda,dur:dur??max(1.5,.75+texto.length*.062),al,texto,voz,golpes:max(1,Math.ceil(pal.length/6)),dados:0,previa:b!=='yo'?b.orden?.accion:'',w:0,h:0}
  vivos.push(o);return o
 }
 function sonar(o){
  const q=o.b==='yo'?K.p:o.b.p
  // Una posición rota deja muda la frase, nunca parado el juego. En las pruebas, se dice de quién era.
  if(!Number.isFinite(q.x+q.y+q.z+K.p.x+K.p.y+K.p.z+K.guinada)){if(DEBUG)console.error('Voz sin sitio '+JSON.stringify([o.texto,o.b==='yo'?'yo':o.b.i,[q.x,q.y,q.z].map(String),K.p.toArray().map(String),String(K.guinada)]));return}
  const [id,tono]=vozDe(o.b),s=perspectiva(K.p,q,K.guinada),pregunta=o.texto.includes('?'),fuerte=o.texto.includes('!')
  K.audio.fx(id,{...s,tono:tono*(1+.03*(o.dados%2)),variante:pregunta&&o.dados===o.golpes-1?1:fuerte&&!o.dados?2:3})
 }
 function avanzar(dt){
  if(vivos.length)capa.hidden=false   // escondida mediría cero
  const puestos=[];if(vivos.length)mide()
  for(const o of [...vivos]){
   const antes=o.t;o.t+=dt;if(o.t<0)continue
   // De una punta a otra del camping no se lee lo que dice un vecino: ni al irse por el plano ni al dejarlo hablando.
   const s=o.b.p,lejos=o.b!=='yo'&&!o.en&&K.gente[o.b.i]===o.b&&min(Math.hypot(s.x-K.p.x,s.z-K.p.z),Math.hypot(s.x-K.camera.position.x,s.z-K.camera.position.z))>45
   if(lejos){o.el.hidden=true;if(o.t>=o.dur){quita(o,true);o.al?.()}continue}
   if(antes<0||o.el.hidden){o.el.hidden=false;if(!K.prefs.quieto)o.el.firstChild.animate([{scale:.3,rotate:'-7deg',opacity:0},{scale:1.09,rotate:'2deg',opacity:1,offset:.55},{scale:.97,rotate:'-.6deg',offset:.8},{scale:1,rotate:'0deg'}],{duration:290,easing:'ease-out'});o.w=o.el.offsetWidth;o.h=o.el.offsetHeight}
   if(o.voz&&o.dados<o.golpes&&o.t>=o.dados*.92){sonar(o);o.dados++}
   const habla=o.t<o.dur-.45
   if(o.b!=='yo'&&o.b.orden&&o.b.orden.accion!==(habla?'talk':o.previa)&&(habla||o.b.orden.accion==='talk'))o.b.orden.accion=habla?'talk':o.previa
   if(o.t>=o.dur){quita(o);o.al?.();continue}
   const q=o.b==='yo'?K.p:o.b.p,alto=(o.b==='yo'?1.22:(o.b.eyes||1)+.30)
   // Quien juega puede estar tumbado, agachado o por los aires: por encima de donde tenga la cabeza.
   if(o.b==='yo'&&!K.prefs.first&&!o.en){K.player.head.getWorldPosition(v);v.y+=.43}else v.set(q.x,q.y+alto,q.z)
   v.project(K.camera);const fuera=v.z>1||abs(v.x)>1.25||v.y<-1.3
   let x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;if(v.z>1){x=innerWidth-x;y=innerHeight*.6}if(o.en){x=o.en[0]*innerWidth;y=o.en[1]*innerHeight}
   const mx=o.w/2+12,X=max(mx,min(innerWidth-mx,x)),Y=max(o.h+K.techoHUD(),min(innerHeight*(o.en?1:.72),y))
   // Se corre con un poco de inercia; al nacer ya sale en su sitio.
   const [ax,ay]=o.en?[0,0]:aparta(X-o.w/2,Y-o.h-14,o.w,o.h,[...muros,...puestos]),k=o.dx==null||K.prefs.quieto?1:1-Math.exp(-11*dt);o.dx=(o.dx||0)+(ax-(o.dx||0))*k;o.dy=(o.dy||0)+(ay-(o.dy||0))*k
   const L=X-o.w/2+o.dx,A=Y-o.h-14+o.dy;puestos.push([L,A,L+o.w,A+o.h])
   o.el.classList.toggle('lejos',(fuera||o.dy>10)&&!o.en)
   o.el.style.transform=`translate3d(${L.toFixed(1)}px,${A.toFixed(1)}px,0)`;o.el.style.setProperty('--pico',max(16,min(o.w-16,x-L)).toFixed(0)+'px')
  }
  capa.hidden=!vivos.length||!!K.panel||K.modo>0
 }
 return {dice,avanzar,calla(b){for(const o of [...vivos])if(!b||o.b===b)quita(o,true)},salta(b){const o=vivos.find(o=>o.b===b);if(!o)return false;if(o.t<.25)return true;quita(o);o.al?.();return true},de:b=>vivos.find(o=>o.b===b),get textos(){return vivos.filter(o=>o.t>=0).map(o=>o.texto)}}
}
