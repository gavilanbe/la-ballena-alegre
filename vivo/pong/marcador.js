// El marcador de cartones con las dos caras a ceras, los gritos y la escalera de rivales.
import {dibujar,crearColoreado,contornear} from '../lapices.js'
import {monigote} from '../monigotes.js'
import {troquel,estrella} from '../celebrar.js'
import {picto} from '../../pictos.js'
import {RIVALES} from './rivales.js'
const FONDO={yo:'#ffd9a0',7:'#ffd6b0',5:'#d6ecb4',2:'#c9e4ff',10:'#ffd0c8',16:'#e4d6f6'},caras=new Map()
// Solo la cabeza, bien grande, con el gesto que toque.
export const busto=(q,gesto='sonrisa',fondo=true)=>d=>{if(fondo)d.ovalo(32,33,30,30,FONDO[q]||'#ffe7b8',{linea:false,junta:4.4});monigote(d,q,{x:32,y:121,h:118,cara:gesto,sinPiernas:true})}
function cara(q,gesto){const k=q+gesto;if(!caras.has(k))caras.set(k,troquel(busto(q,gesto),2.5,9,3));return caras.get(k)}
const GESTOS=['sonrisa','risa','pena','grito','asombro','enfado']
export const olvidaCaras=()=>{for(const k of caras.keys())if(k.startsWith('yo'))caras.delete(k)}
const E=2.4
export function crearMarcador(K,M,capa,{elegir,jugar}){
 const el=document.createElement('div');el.className='pongUI'
 el.innerHTML=`<div class="cartones" role="status"><canvas width="166" height="166"></canvas><b><span>0</span></b><i></i><b class="suyo"><span>0</span></b><canvas width="166" height="166"></canvas></div>
 <strong class="gritoPong"></strong><p class="pistaPong" hidden></p>
 <div class="escalera" hidden><div class="peldanos"></div><button class="sigue jugarPong">${picto('pingpong')}<span>Jugar</span></button></div>`
 capa.append(el)
 const [cartones,grito,pista,escalera]=el.children,[cy,na,,nb,ce]=cartones.children,peldanos=escalera.firstChild,boton=escalera.lastChild
 let rival=0,ant=[0,0],vuelve=[0,0],gestos=['',''],tG=0,cartas=[],puesto=-1
 const quieto=()=>!!K.prefs.quieto,anima=(e,k,o)=>quieto()?null:e.animate(k,{easing:'ease-out',...o})
 const pon=(c,q,g)=>{const x=c.getContext('2d');x.clearRect(0,0,166,166);x.drawImage(cara(q,g),0,0,166,166)}
 // Dibujar una cara cuesta: se hacen de una en una mientras se elige rival.
 const cola=[];const encarga=q=>{for(const g of GESTOS)if(!caras.has(q+g)&&!cola.some(o=>o[0]===q&&o[1]===g))cola.push([q,g])}
 function gesto(i,g,dura=0){const q=i?rival:'yo';if(gestos[i]!==g+q){gestos[i]=g+q;const c=i?ce:cy;pon(c,q,g);anima(c,[{scale:'1.16 .86'},{scale:'.93 1.09',offset:.5},{scale:'1 1'}],{duration:240})}vuelve[i]=dura}
 function tantos(p,saca){[na,nb].forEach((b,i)=>{if(p[i]!==ant[i]){const s=b.firstChild,n=p[i];const cambia=()=>{s.textContent=n;anima(b,[{transform:'rotateX(-86deg)'},{transform:'rotateX(14deg)',offset:.7},{transform:'rotateX(0)'}],{duration:190})};const a=anima(b,[{transform:'rotateX(0)'},{transform:'rotateX(86deg)'}],{duration:110,easing:'ease-in'});a?a.onfinish=cambia:cambia()}});ant=[...p];cartones.classList.toggle('sacaEl',!!saca)}
 function grita(t,clase='',dura=1.1){grito.textContent=t;grito.className='gritoPong '+clase;tG=t?dura:0;if(t)anima(grito,[{scale:.35,opacity:0,rotate:'-9deg'},{scale:1.16,opacity:1,rotate:'-2deg',offset:.6},{scale:1,rotate:'-3deg'}],{duration:270})}
 // Cada peldaño es un retrato: a lápiz hasta que se le gana.
 function montarEscalera(nivel){
  peldanos.textContent='';cartas=RIVALES.map((r,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span');c.width=c.height=64*E;n.textContent=K.nombres[r.i];b.append(c,n);peldanos.append(b)
   const d=dibujar(busto(r.i,'sonrisa'),{w:64,h:64,semilla:9}),o={b,c,d,x:c.getContext('2d'),q:null,u:0,hecho:i<nivel};b.disabled=i>nivel;b.onclick=e=>{e.stopPropagation();if(puesto===i)jugar();else elegir(i)}
   if(o.hecho){o.u=1;o.q=crearColoreado(d,E);o.q.hasta(1);premia(o)}pinta(o);return o})}
 const premia=o=>{const e=troquel(estrella,1.5);e.className='estrellaPong';o.b.append(e);return e}
 const pinta=o=>{o.x.clearRect(0,0,o.c.width,o.c.height);if(o.q)o.x.drawImage(o.q.capa,0,0);contornear(o.x,o.d,o.u>=1?{escala:E}:{c:o.b.disabled?'#b9bccb':'#6a6f8c',k:.95,escala:E})}
 return {el,gesto,tantos,grita,
  pista(t){pista.hidden=!t;if(t)pista.textContent=t},
  encarga,rival(i){rival=i;ant=[0,0];na.firstChild.textContent=nb.firstChild.textContent='0';gestos=['',''];gesto(0,'sonrisa');gesto(1,'sonrisa')},
  ver(que){if(que==='juego'&&cartones.hidden){cartones.hidden=false;anima(cartones,[{translate:'var(--cx,0) -130%'},{translate:'var(--cx,0) 9px',offset:.62},{translate:'var(--cx,0) -3px',offset:.82},{translate:'var(--cx,0) 0'}],{duration:420});M.sonar('palote',{tono:.8,fuerza:.6})}else cartones.hidden=que!=='juego';escalera.hidden=que!=='escalera';if(que!=='juego'){grita('');pista.hidden=true}
   if(que==='escalera')anima(escalera,[{translate:'0 130%'},{translate:'0 -8px',offset:.7},{translate:'0 0'}],{duration:380})},
  escalera(nivel,cual,gana=-1){montarEscalera(gana>=0?gana:nivel);this.marca(cual)
   if(gana>=0){const o=cartas[gana];o.q=crearColoreado(o.d,E);o.u=.001;o.hecho=true;o.premia=true;o.b.disabled=false;const s=cartas[gana+1];if(s)s.espera=true}},
  marca(i){puesto=i;cartas.forEach((o,j)=>o.b.setAttribute('aria-pressed',j===i))},get puesto(){return puesto},
  boton,avanza(dt){
   if(cola.length)cara(...cola.shift())
   if(tG>0&&(tG-=dt)<=0){grito.textContent=''}
   for(const i of [0,1])if(vuelve[i]>0&&(vuelve[i]-=dt)<=0)gesto(i,'sonrisa')
   for(const [j,o] of cartas.entries())if(o.q&&o.u<1){const a=o.u;o.u=Math.min(1,o.u+dt/1.15);if(a<=.001)M.sonar('ceras',{dura:1});o.q.hasta(o.u);pinta(o);if(o.u>=1&&o.premia){o.premia=false;M.sonar('pegatina');const e=premia(o);anima(e,[{scale:3,opacity:0},{scale:.85,opacity:1,offset:.6},{scale:1}],{duration:260})
     const s=cartas[j+1];if(s?.espera){s.espera=false;s.b.disabled=false;pinta(s);anima(s.b,[{scale:1},{scale:1.13,rotate:'-4deg',offset:.4},{scale:1}],{duration:340});elegir(j+1)}}}
  }}
}
