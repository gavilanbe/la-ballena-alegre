// La nota del plan que llevas entre manos: un dibujito por cada cosa que falta.
// Está a lápiz; al conseguirla, se colorea.
import {dibujar,crearColoreado,contornear} from './lapices.js'
const E=2,{min,max}=Math
export function crearNota(K,M,alTocar){
 const el=document.createElement('button');el.id='nota';el.hidden=true;el.innerHTML='<b></b><span class="pasos"></span><span class="tira" hidden><i></i></span><kbd>Tab</kbd>'
 document.getElementById('controls').append(el);el.onclick=()=>{el.blur();alTocar(r)}
 const [titulo,pasos,tira]=el.children;let r=null,celdas=[],medida=-1,saca=0
 // Lo normal es ir por orden; un plan puede decir cuáles lleva con `hecho(e,i)`.
 const lleva=i=>r.plan.hecho?!!r.plan.hecho(r.e,i):i<r.e.n
 function celda(plan,i,hecha){
  const c=document.createElement('canvas'),d=dibujar(m=>(plan.paso||plan.icono)(m,i),{w:64,h:64,semilla:7+i*13});c.width=c.height=64*E;pasos.append(c)
  const o={c,x:c.getContext('2d'),d,q:null,u:0,hecha:false,plan,i};lapiz(o);if(hecha){o.hecha=true;o.u=1;o.q=crearColoreado(d,E);o.q.hasta(1);colores(o)}return o
 }
 const lapiz=o=>{o.x.clearRect(0,0,128,128);contornear(o.x,o.d,{c:'#8a90a8',k:.95,escala:E})}
 const colores=o=>{o.x.clearRect(0,0,128,128);o.x.drawImage(o.q.capa,0,0);contornear(o.x,o.d,{c:o.u<1?'#6a6f8c':null,escala:E})}
 function abrir(nuevo){
  const otra=r!==nuevo;r=nuevo;clearTimeout(saca)
  if(!r){if(!el.hidden&&!K.prefs.quieto){const a=el.animate([{translate:'0 0',opacity:1},{translate:'60px -10px',rotate:'12deg',opacity:0}],{duration:240,easing:'ease-in'});a.onfinish=()=>{if(!r)el.hidden=true}}else el.hidden=true;return}
  const {plan}=r;titulo.textContent=plan.titulo;pasos.textContent='';el.dataset.plan=plan.id
  const n=plan.pasos??plan.meta;pasos.hidden=!!plan.medidor&&!plan.pasos;tira.hidden=!plan.medidor;pasos.style.setProperty('--n',n>5?Math.ceil(n/2):n)
  celdas=pasos.hidden?[]:Array.from({length:n},(_,i)=>celda(plan,i,lleva(i)));medida=-1;medir();el.hidden=false
  if(otra&&!K.prefs.quieto)el.animate([{translate:'70px -20px',rotate:'14deg',opacity:0},{translate:'-6px 3px',rotate:'-1deg',opacity:1,offset:.6},{translate:'2px 0',rotate:'3deg',offset:.82},{translate:'0 0',rotate:'2deg'}],{duration:430,easing:'ease-out'})
 }
 function poner(){if(!r)return
  celdas.forEach((o,i)=>{if(lleva(i)&&!o.hecha){o.hecha=true;o.q=crearColoreado(o.d,E);o.u=0;M.sonar('cerita');if(!K.prefs.quieto)o.c.animate([{scale:1},{scale:1.42,rotate:'-9deg',offset:.35},{scale:.94,rotate:'4deg',offset:.75},{scale:1,rotate:'0deg'}],{duration:560,easing:'ease-out'})}
   else if(!lleva(i)&&o.hecha){o.hecha=false;o.u=0;o.q=null;lapiz(o)}})}
 function medir(){if(!r?.plan.medidor||tira.hidden)return;const v=max(0,min(1,r.plan.medidor(r.e,M)));if(Math.abs(v-medida)>.004){medida=v;tira.style.setProperty('--v',v.toFixed(3))}}
 function avanzar(dt){if(el.hidden||!r)return
  medir();for(const o of celdas)if(o.hecha&&o.u<1){o.u=min(1,o.u+dt/.62);o.q.hasta(o.u);colores(o)}}
 return {el,abrir,poner,avanzar,sacude(){if(!K.prefs.quieto)el.animate([{rotate:'2deg'},{rotate:'-3deg'},{rotate:'5deg'},{rotate:'2deg'}],{duration:260})},get plan(){return r}}
}
