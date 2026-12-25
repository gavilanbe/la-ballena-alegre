// Lo poco que se dibuja encima: cuatro botones con lo que no es evidente, y el nombre de la figura cuando sale.
const I={
 harina:'<path d="M20 16q12-7 24 0l-4 6q9 9 9 21q0 13-17 13T15 43q0-12 9-21z"/><path d="M22 22h20" stroke="#fffdf5" stroke-width="3.6"/><path d="M26 38h12M32 32v12" stroke="#fffdf5" stroke-width="4"/>',
 aire:'<ellipse cx="32" cy="18" rx="23" ry="7.500"/><path d="M12 36q-5-7 0-13M52 36q5-7 0-13" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/><path d="M22 58V43q0-5 4.500-5t4.500 5v15zM33 58V43q0-5 4.500-5t4.500 5v15z"/>',
 lanza:'<circle cx="13" cy="46" r="8.500"/><path d="M22 34Q32 16 46 21" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-dasharray=".5 8"/><path d="M52 8h7v48h-7z"/><path d="M50 16q-9 1-8 8t1 8q-1 7 7 7z"/>',
 cara:'<path d="M32 5q24 0 24 26T32 60Q8 60 8 31T32 5z"/><circle cx="23" cy="26" r="3.600" fill="#fffdf5"/><circle cx="41" cy="26" r="3.600" fill="#fffdf5"/><path d="M32 38q-5-5-11 0q-5 4-9 0q2 9 11 8q6-1 9-5q3 4 9 5q9 1 11-8q-4 4-9 0q-6-5-11 0z" fill="#fffdf5"/>'}
const TITULO={harina:['Echar harina','F'],aire:['Lanzarla al aire','E'],lanza:['Tirarla contra algo','Q'],cara:['Ponérsela','C']}
let hoja=null
export function estilo(){if(hoja)return;hoja=document.createElement('style');hoja.textContent=`
.barraMasa{position:absolute;right:max(20px,env(safe-area-inset-right));top:50%;translate:0 -50%;display:flex;flex-direction:column;gap:16px;z-index:3;transition:opacity .25s,translate .25s}
.barraMasa.fuera{opacity:0;translate:30px -50%;pointer-events:none}
.barraMasa.fuera button{pointer-events:none}
.barraMasa button{position:relative;width:58px;height:56px;padding:7px;border:0;border-radius:9px;background:#fdfcf5;color:#111318;box-shadow:0 0 0 4px #f8c916,0 6px 0 1px #c89c0b,0 9px 14px #0005;pointer-events:auto;cursor:pointer;touch-action:manipulation}
.barraMasa button:active{translate:0 3px;box-shadow:0 0 0 4px #f8c916,0 3px 0 1px #c89c0b,0 5px 9px #0005}
.barraMasa button:focus-visible{outline:4px solid #2b6fe0;outline-offset:5px}
.barraMasa svg{display:block;width:100%;height:100%;fill:currentColor}
.barraMasa kbd{position:absolute;right:-9px;bottom:-9px;min-width:20px;height:20px;border-radius:5px;background:#111318;color:#fff;font:700 12px/20px system-ui;text-align:center;border:0;padding:0}
@media(hover:hover){.barraMasa button:hover{background:#1f57b8;color:#fff}.barraMasa button:hover svg [fill="#fffdf5"]{fill:#1f57b8}.barraMasa button:hover svg [stroke="#fffdf5"]{stroke:#1f57b8}}
@media(hover:none){.barraMasa kbd{display:none}}
.dichoMasa{position:absolute;left:50%;top:max(26px,env(safe-area-inset-top));translate:-50% 0;z-index:3;padding:9px 20px 10px;border-radius:12px;background:#fdfcf5;color:#111318;font:900 clamp(20px,3.1vmin,30px)/1.1 Rotulo,sans-serif;box-shadow:0 0 0 4px #f8c916,0 7px 0 1px #c89c0b,0 12px 20px #0005;pointer-events:none;white-space:nowrap;scale:0;transition:scale .28s cubic-bezier(.3,1.7,.5,1)}
.dichoMasa.si{scale:1}
@media(max-aspect-ratio:1/1){.barraMasa{right:auto;left:50%;top:auto;bottom:max(26px,env(safe-area-inset-bottom));translate:-50% 0;flex-direction:row;gap:20px}.barraMasa.fuera{translate:-50% 30px}.jMasa .ensena{bottom:calc(max(26px,env(safe-area-inset-bottom)) + 88px)}.dichoMasa{top:max(84px,env(safe-area-inset-top))}}
@media(prefers-reduced-motion:reduce){.dichoMasa,.barraMasa{transition:none}}`;document.head.append(hoja)}
export function botones(el,hace){
 estilo();const b=document.createElement('div');b.className='barraMasa fuera';for(const k in hace){const q=document.createElement('button');q.type='button';q.title=`${TITULO[k][0]} · ${TITULO[k][1]}`;q.setAttribute('aria-label',TITULO[k][0]);q.dataset.masa=k;q.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">${I[k]}</svg><kbd>${TITULO[k][1]}</kbd>`;q.onpointerdown=e=>e.stopPropagation();q.onpointerup=e=>e.stopPropagation();q.onclick=e=>{e.stopPropagation();q.blur();hace[k]()};b.append(q)}
 const d=document.createElement('output');d.className='dichoMasa';d.setAttribute('role','status');el.append(b,d);let reloj=0
 return {b,pon(){b.classList.remove('fuera');d.classList.remove('si')},ve(si){b.classList.toggle('fuera',!si)},dice(t){clearTimeout(reloj);if(!t){d.classList.remove('si');return}d.textContent=t;d.classList.add('si');reloj=setTimeout(()=>d.classList.remove('si'),2600)}}}
