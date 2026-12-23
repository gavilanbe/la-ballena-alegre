// Los cartones del tanteo: dos caras a ceras que se alegran y se enfadan, los puntos que se pasan y los gritos.
// Sirve para cualquier juego de dos: ping-pong, petanca…
import {busto} from './monigotes.js'
import {troquel} from './celebrar.js'
const caras=new Map()
function cara(q,gesto){const k=q+gesto;if(!caras.has(k))caras.set(k,troquel(busto(q,gesto),2.5,9,3));return caras.get(k)}
const GESTOS=['sonrisa','risa','pena','grito','asombro','enfado']
export const olvidaCaras=()=>{for(const k of caras.keys())if(k.startsWith('yo'))caras.delete(k)}
export function crearTanteo(K,M){
 const caja=document.createElement('div');caja.innerHTML=`<div class="cartones" role="status"><canvas width="166" height="166"></canvas><b><span>0</span></b><i></i><b class="suyo"><span>0</span></b><canvas width="166" height="166"></canvas></div><strong class="gritoPong"></strong>`
 const [cartones,grito]=caja.children,[cy,na,,nb,ce]=cartones.children
 let rival=0,ant=[0,0],vuelve=[0,0],gestos=['',''],tG=0
 const quieto=()=>!!K.prefs.quieto,anima=(e,k,o)=>quieto()?null:e.animate(k,{easing:'ease-out',...o})
 const pon=(c,q,g)=>{const x=c.getContext('2d');x.clearRect(0,0,166,166);x.drawImage(cara(q,g),0,0,166,166)}
 // Dibujar una cara cuesta: se hacen de una en una mientras se puede.
 const cola=[];const encarga=q=>{for(const g of GESTOS)if(!caras.has(q+g)&&!cola.some(o=>o[0]===q&&o[1]===g))cola.push([q,g])}
 function gesto(i,g,dura=0){const q=i?rival:'yo';if(gestos[i]!==g+q){gestos[i]=g+q;const c=i?ce:cy;pon(c,q,g);anima(c,[{scale:'1.16 .86'},{scale:'.93 1.09',offset:.5},{scale:'1 1'}],{duration:240})}vuelve[i]=dura}
 function tantos(p,saca){[na,nb].forEach((b,i)=>{if(p[i]!==ant[i]){const s=b.firstChild,n=p[i];const cambia=()=>{s.textContent=n;anima(b,[{transform:'rotateX(-86deg)'},{transform:'rotateX(14deg)',offset:.7},{transform:'rotateX(0)'}],{duration:190})};const a=anima(b,[{transform:'rotateX(0)'},{transform:'rotateX(86deg)'}],{duration:110,easing:'ease-in'});a?a.onfinish=cambia:cambia()}});ant=[...p];cartones.classList.toggle('sacaEl',!!saca)}
 function grita(t,clase='',dura=1.1){grito.textContent=t;grito.className='gritoPong '+clase;tG=t?dura:0;if(t)anima(grito,[{scale:.35,opacity:0,rotate:'-9deg'},{scale:1.16,opacity:1,rotate:'-2deg',offset:.6},{scale:1,rotate:'-3deg'}],{duration:270})}
 function ver(si){if(!si){cartones.hidden=true;grita('');return}if(!cartones.hidden)return;cartones.hidden=false;anima(cartones,[{translate:'var(--cx,0) -130%'},{translate:'var(--cx,0) 9px',offset:.62},{translate:'var(--cx,0) -3px',offset:.82},{translate:'var(--cx,0) 0'}],{duration:420});M.sonar('palote',{tono:.8,fuerza:.6})}
 cartones.hidden=true
 return {cartones,grito,gesto,tantos,grita,encarga,ver,anima,
  rival(i){rival=i;ant=[0,0];na.firstChild.textContent=nb.firstChild.textContent='0';gestos=['',''];gesto(0,'sonrisa');gesto(1,'sonrisa')},
  avanza(dt){if(cola.length)cara(...cola.shift());if(tG>0&&(tG-=dt)<=0)grito.textContent='';for(const i of [0,1])if(vuelve[i]>0&&(vuelve[i]-=dt)<=0)gesto(i,'sonrisa')}}
}
