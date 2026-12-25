// Lo que se ve encima mientras se pide: tres chapas de precio, la bolsa de quien tiene prisa, la llama y el reloj del punto.
import {PRECIOS} from './papeles.js'
export const NOMBRES=['Margarita','Jamón y champiñón','De la huerta']
const I={
 porcion:'<path d="M9 17q23-13 46 0L35 57q-3 5-6 0z"/><path d="M9 17q23-13 46 0" fill="none" stroke="#c98a3a" stroke-width="7" stroke-linecap="round"/><circle cx="27" cy="30" r="4.600" fill="#d8371f"/><circle cx="39" cy="28" r="4.200" fill="#d8371f"/><circle cx="32" cy="43" r="4" fill="#d8371f"/>',
 fuego:'<path d="M33 4q3 12 13 20 9 8 9 19 0 18-23 18T9 43q0-10 8-17 1 7 6 9Q21 17 33 4z" fill="#e8501f"/><path d="M33 30q2 7 7 11 4 4 4 8 0 9-12 9t-12-9q0-6 5-9 1 4 3 5 0-8 5-15z" fill="#ffc531"/>'}
let hoja=null
function estilo(){if(hoja)return;hoja=document.createElement('style');hoja.textContent=`
.cartaPz{position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));translate:-50% 0;display:flex;gap:16px;align-items:stretch;z-index:3;transition:opacity .22s,translate .22s;max-width:calc(100vw - 20px)}
.cartaPz.fuera,.hornoPz.fuera,.yaPz.fuera,.prisaPz.fuera{opacity:0;translate:-50% 40px;pointer-events:none}
.cartaPz.fuera button{pointer-events:none}
.cartaPz button,.hornoPz,.prisaPz{position:relative;border:0;border-radius:10px;background:#fdfcf5;color:#111318;box-shadow:0 0 0 4px #c3372a,0 6px 0 1px #8b2119,0 10px 16px #0005;pointer-events:auto;cursor:pointer;touch-action:manipulation;font:inherit}
.cartaPz button{display:block;white-space:normal;min-width:148px;padding:9px 14px 10px;font:900 18px/1.1 Rotulo,sans-serif;text-align:center}
.cartaPz button small{display:block;margin-top:3px;font:800 15px/1 Rotulo,sans-serif;color:#b3261a}
.cartaPz button.si{background:#ffe9a8;translate:0 -5px}
.cartaPz button:active,.hornoPz:active{box-shadow:0 0 0 4px #c3372a,0 3px 0 1px #8b2119,0 5px 9px #0005}
.cartaPz button:focus-visible,.hornoPz:focus-visible,.prisaPz:focus-visible,.yaPz:focus-visible{outline:4px solid #2b6fe0;outline-offset:5px}
.cartaPz kbd,.hornoPz kbd,.prisaPz kbd{position:absolute;right:-9px;bottom:-9px;min-width:21px;height:21px;padding:0 3px;border-radius:5px;background:#111318;color:#fff;font:700 12px/21px system-ui;text-align:center;border:0}
.prisaPz{position:absolute;right:max(24px,env(safe-area-inset-right));bottom:max(22px,env(safe-area-inset-bottom));z-index:3;padding:8px 12px 9px;box-shadow:0 0 0 4px #f8c916,0 6px 0 1px #c89c0b,0 9px 14px #0005;font:900 16px/1.05 Rotulo,sans-serif;transition:opacity .22s,translate .22s}
.prisaPz svg{display:block;width:52px;height:44px;margin:0 auto 4px;fill:#ffd257}
.prisaPz.fuera{translate:40px 0}
.hornoPz{position:absolute;left:50%;bottom:max(24px,env(safe-area-inset-bottom));translate:-50% 0;z-index:3;padding:7px 20px 9px 12px;display:flex;align-items:center;gap:9px;font:900 21px/1 Rotulo,sans-serif;transition:opacity .22s,translate .22s}
.hornoPz svg{width:38px;height:38px}
.jPizza .ensena{bottom:calc(max(24px,env(safe-area-inset-bottom)) + 74px)}
.yaPz{position:absolute;left:50%;bottom:max(26px,env(safe-area-inset-bottom));translate:-50% 0;z-index:3;width:126px;height:126px;border:0;border-radius:50%;background:conic-gradient(from 210deg,#f2e2bb 0 86deg,#e9b95c 86deg 164deg,#ffe14d 164deg 204deg,#8a4a1c 204deg 240deg,#0000 240deg);box-shadow:0 0 0 4px #fdfcf5,0 8px 20px #0007;pointer-events:auto;cursor:pointer;touch-action:manipulation;transition:opacity .22s,translate .22s,scale .12s;padding:0}
.yaPz b{position:absolute;inset:17px;border-radius:50%;background:#c3372a;color:#fff;display:grid;place-items:center;font:900 34px/1 Rotulo,sans-serif}
.yaPz i{position:absolute;inset:-7px;rotate:calc(210deg + var(--k,0)*240deg)}
.yaPz i::before{content:"";position:absolute;left:50%;top:0;width:9px;height:27px;translate:-50% 0;border-radius:5px;background:#111318;box-shadow:0 0 0 3px #fff}
.yaPz.justo{scale:1.10}.yaPz.justo b{background:#1f8a45}
.yaPz:active{scale:.94}
@media(hover:hover){.cartaPz button:hover{background:#ffe9a8}.hornoPz:hover,.prisaPz:hover{background:#1f57b8;color:#fff}}
@media(hover:none){.cartaPz kbd,.hornoPz kbd,.prisaPz kbd{display:none}}
@media(max-aspect-ratio:1/1){.cartaPz{gap:12px;width:calc(100vw - 28px)}.cartaPz button{min-width:0;flex:1 1 0;padding:9px 4px 9px;font-size:15px}.prisaPz{bottom:calc(max(22px,env(safe-area-inset-bottom)) + 92px)}}
@media(prefers-reduced-motion:reduce){.cartaPz,.hornoPz,.yaPz,.prisaPz{transition:none}}`;document.head.append(hoja)}
export function crearCarta(el,al){
 estilo();const quieto=q=>{q.onpointerdown=e=>e.stopPropagation();q.onpointerup=e=>e.stopPropagation();return q},boton=(clase,html,fn,padre=el,data={})=>{const b=quieto(document.createElement('button'));b.type='button';b.className=clase;b.innerHTML=html;Object.assign(b.dataset,data);b.onclick=e=>{e.stopPropagation();b.blur();fn(e)};padre.append(b);return b}
 const fila=quieto(document.createElement('div'));fila.className='cartaPz fuera';fila.setAttribute('role','group');fila.setAttribute('aria-label','¿Cuál quieres?');el.append(fila)
 const L=NOMBRES.map((n,i)=>{const b=boton('',`${n}<small>${PRECIOS[i]} €</small><kbd>${i+1}</kbd>`,()=>al.elige(i),fila,{pizza:i});b.onpointerenter=e=>{if(e.pointerType==='mouse')al.senala(i)};return b})
 const prisa=boton('prisaPz fuera',`<svg viewBox="0 0 64 64" aria-hidden="true">${I.porcion}</svg>Porción<kbd>X</kbd>`,()=>al.prisa(),el,{pide:'prisa'});prisa.title='Una porción ya hecha, para llevar · X'
 const horno=boton('hornoPz fuera',`<svg viewBox="0 0 64 64" aria-hidden="true">${I.fuego}</svg>Al horno<kbd>E</kbd>`,()=>al.horno(),el,{pide:'horno'})
 const ya=boton('yaPz fuera','<i></i><b>¡Ya!</b>',()=>al.ya(),el,{pide:'ya'});ya.setAttribute('aria-label','¡Ya! Sacar la pizza');ya.onpointerdown=e=>{e.stopPropagation();al.ya()}
 const ve=(q,si)=>{q.classList.toggle('fuera',!si);q.tabIndex=si?0:-1;if(q===fila)L.forEach(b=>{b.tabIndex=si?0:-1})}
 return {fila,L,fase(f){ve(fila,f==='elige');ve(prisa,f==='elige');ve(horno,f==='monta');ve(ya,f==='horno')},marca(i){L.forEach((b,k)=>b.classList.toggle('si',k===i))},reloj(k,justo){ya.style.setProperty('--k',Math.min(1,k/1.5).toFixed(3));ya.classList.toggle('justo',justo)},listo(si){horno.style.opacity=si?'':.55}}}
