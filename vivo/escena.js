// La capa de un juego con motor propio: recibe el ratón, el dedo y las teclas, y lleva el botón de salir.
import {picto} from '../pictos.js'
// El gesto que hay que hacer, dibujado y sin explicarlo: se va en cuanto sale una vez.
const DEDO='<svg viewBox="0 0 96 84" aria-hidden="true"><circle class="onda" cx="44" cy="20" r="13"/><circle class="aro" cx="44" cy="20" r="15" pathLength="100"/><g class="dedo"><path d="M37.5 20a6.5 6.5 0 0 1 13 0V39q2.6-3.4 7-1.6q2.2-2.8 6.6-1q6.4 1.200 6.400 8.600v8.500q0 17-16.500 17h-4.500q-8.500 0-13.800-8.200l-8.200-13.300q-2.700-5.200 1.300-7.300q4.200-1.700 8.700 4.300z"/><path class="raya" d="M57.500 41v8M64.200 41.500v7.500"/></g></svg>'
export function crearEscena(K,{clase='',salir}){
 const el=document.createElement('section');el.className='jugando '+clase;el.hidden=true
 el.innerHTML=`<button class="volverAca" title="Salir · Esc" aria-label="Salir">${picto('volver')}</button><div class="ensena" hidden>${DEDO}<kbd>espacio</kbd></div>`;document.body.append(el)
 const raton={x:0,y:0,abajo:false,tactil:false,visto:false,desde:0,x0:0,y0:0},teclas={},ensena=el.lastChild
 let dedo=null,al={},quiere=null,desde=0
 const lee=e=>{raton.x=e.clientX/innerWidth*2-1;raton.y=1-e.clientY/innerHeight*2;raton.tactil=e.pointerType==='touch';raton.visto=true}
 const empieza=()=>{desde=K.t;if(quiere==='toca')pista(null)},acaba=()=>{if(quiere==='manten'&&desde&&K.t-desde>.45)pista(null);desde=0}
 const suelta=e=>{if(dedo===null)return;dedo=null;raton.abajo=false;acaba();al.suelta?.(raton,e)}
 // 'toca', 'manten' (se va al mantener de verdad) o 'acaricia' y 'desliza' (las quita el juego). null: fuera.
 function pista(q,{tecla='espacio'}={}){if(q===quiere)return;quiere=q;if(q){ensena.dataset.q=q;ensena.lastChild.textContent=tecla;ensena.hidden=false;ensena.classList.remove('adios');desde=0}else{ensena.classList.add('adios');const e=ensena;setTimeout(()=>{if(!quiere)e.hidden=true},260)}}
 el.firstChild.onclick=e=>{e.stopPropagation();salir()};el.firstChild.onpointerdown=e=>e.stopPropagation()
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{if(dedo!==null||e.button>0)return;lee(e);dedo=e.pointerId;try{el.setPointerCapture(dedo)}catch{}raton.abajo=true;raton.desde=K.t;raton.x0=raton.x;raton.y0=raton.y;empieza();al.pulsa?.(raton,e)}
 el.onpointermove=e=>{if(dedo!==null&&e.pointerId!==dedo)return;lee(e);al.mueve?.(raton,e)}
 el.onpointerup=e=>{if(e.pointerId===dedo){lee(e);suelta(e)}};el.onpointercancel=e=>{if(e.pointerId===dedo)suelta(e)}
 const arriba=e=>{if(teclas[e.code]){delete teclas[e.code];acaba();al.levanta?.(e.code)}},fuera=()=>{for(const k in teclas)delete teclas[k];suelta()}
 // Lo que se espera ahora mismo. Si pasa un rato y no se hace nada, sale dibujado; al hacerlo, se va.
 let espera=null,ocio=0
 function ensenaSi(q,dt,tras=1.3,op){if(q!==espera){espera=q;ocio=0;pista(null)}if(!q)return;if(raton.abajo||Object.keys(teclas).length){ocio=0;return}if((ocio+=dt)>tras)pista(q,op)}
 return {el,raton,teclas,pista,ensenaSi,get abierta(){return !el.hidden},
  abrir(oyentes={}){al=oyentes;el.hidden=false;document.body.classList.add('enJuego');addEventListener('keyup',arriba);addEventListener('blur',fuera)},
  cerrar(){el.hidden=true;fuera();al={};pista(null);espera=null;ensena.hidden=true;document.body.classList.remove('enJuego');removeEventListener('keyup',arriba);removeEventListener('blur',fuera)},
  // main.js pasa aquí cada tecla mientras dura el juego.
  tecla(e){if(e.code==='Escape'){e.preventDefault();if(!e.repeat)salir();return}
   if(/^(Arrow|Key[WASDEQZX]|Space|Enter|Shift)/.test(e.code))e.preventDefault();if(e.repeat)return;teclas[e.code]=true;empieza();al.tecla?.(e.code,e)}}
}
