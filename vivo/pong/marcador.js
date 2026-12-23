// El marcador del ping-pong (../tanteo.js) y la escalera de rivales.
import {dibujar,crearColoreado,contornear} from '../lapices.js'
import {busto} from '../monigotes.js'
import {troquel,estrella} from '../celebrar.js'
import {crearTanteo} from '../tanteo.js'
import {picto} from '../../pictos.js'
import {RIVALES} from './rivales.js'
const E=2.4
export function crearMarcador(K,M,capa,{elegir,jugar}){
 const el=document.createElement('div');el.className='pongUI'
 const tanteo=crearTanteo(K,M),{cartones,grito,anima}=tanteo
 el.innerHTML=`<p class="pistaPong" hidden></p>
 <div class="escalera" hidden><div class="peldanos"></div><button class="sigue jugarPong">${picto('pingpong')}<span>Jugar</span></button></div>`
 el.prepend(cartones,grito);capa.append(el)
 const [,,pista,escalera]=el.children,peldanos=escalera.firstChild,boton=escalera.lastChild
 let cartas=[],puesto=-1
 // Cada peldaño es un retrato: a lápiz hasta que se le gana.
 function montarEscalera(nivel){
  peldanos.textContent='';cartas=RIVALES.map((r,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span');c.width=c.height=64*E;n.textContent=K.nombres[r.i];b.append(c,n);peldanos.append(b)
   const d=dibujar(busto(r.i,'sonrisa'),{w:64,h:64,semilla:9}),o={b,c,d,x:c.getContext('2d'),q:null,u:0,hecho:i<nivel};b.disabled=i>nivel;b.onclick=e=>{e.stopPropagation();if(puesto===i)jugar();else elegir(i)}
   if(o.hecho){o.u=1;o.q=crearColoreado(d,E);o.q.hasta(1);premia(o)}pinta(o);return o})}
 const premia=o=>{const e=troquel(estrella,1.5);e.className='estrellaPong';o.b.append(e);return e}
 const pinta=o=>{o.x.clearRect(0,0,o.c.width,o.c.height);if(o.q)o.x.drawImage(o.q.capa,0,0);contornear(o.x,o.d,o.u>=1?{escala:E}:{c:o.b.disabled?'#b9bccb':'#6a6f8c',k:.95,escala:E})}
 return {el,gesto:tanteo.gesto,tantos:tanteo.tantos,grita:tanteo.grita,encarga:tanteo.encarga,rival:tanteo.rival,
  pista(t){pista.hidden=!t;if(t)pista.textContent=t},
  ver(que){tanteo.ver(que==='juego');escalera.hidden=que!=='escalera';if(que!=='juego')pista.hidden=true
   if(que==='escalera')anima(escalera,[{translate:'0 130%'},{translate:'0 -8px',offset:.7},{translate:'0 0'}],{duration:380})},
  escalera(nivel,cual,gana=-1){montarEscalera(gana>=0?gana:nivel);this.marca(cual)
   if(gana>=0){const o=cartas[gana];o.q=crearColoreado(o.d,E);o.u=.001;o.hecho=true;o.premia=true;o.b.disabled=false;const s=cartas[gana+1];if(s)s.espera=true}},
  marca(i){puesto=i;cartas.forEach((o,j)=>o.b.setAttribute('aria-pressed',j===i))},get puesto(){return puesto},
  boton,avanza(dt){
   tanteo.avanza(dt)
   for(const [j,o] of cartas.entries())if(o.q&&o.u<1){const a=o.u;o.u=Math.min(1,o.u+dt/1.15);if(a<=.001)M.sonar('ceras',{dura:1});o.q.hasta(o.u);pinta(o);if(o.u>=1&&o.premia){o.premia=false;M.sonar('pegatina');const e=premia(o);anima(e,[{scale:3,opacity:0},{scale:.85,opacity:1,offset:.6},{scale:1}],{duration:260})
     const s=cartas[j+1];if(s?.espera){s.espera=false;s.b.disabled=false;pinta(s);anima(s.b,[{scale:1},{scale:1.13,rotate:'-4deg',offset:.4},{scale:1}],{duration:340});elegir(j+1)}}}
  }}
}
