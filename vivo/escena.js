// La capa de un juego con motor propio: recibe el ratón, el dedo y las teclas, y lleva el botón de salir.
import {picto} from '../pictos.js'
export function crearEscena(K,{clase='',salir}){
 const el=document.createElement('section');el.className='jugando '+clase;el.hidden=true
 el.innerHTML=`<button class="volverAca" title="Salir · Esc" aria-label="Salir">${picto('volver')}</button>`;document.body.append(el)
 const raton={x:0,y:0,abajo:false,tactil:false,visto:false,desde:0,x0:0,y0:0},teclas={}
 let dedo=null,al={}
 const lee=e=>{raton.x=e.clientX/innerWidth*2-1;raton.y=1-e.clientY/innerHeight*2;raton.tactil=e.pointerType==='touch';raton.visto=true}
 const suelta=e=>{if(dedo===null)return;dedo=null;raton.abajo=false;al.suelta?.(raton,e)}
 el.firstChild.onclick=e=>{e.stopPropagation();salir()};el.firstChild.onpointerdown=e=>e.stopPropagation()
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{if(dedo!==null||e.button>0)return;lee(e);dedo=e.pointerId;try{el.setPointerCapture(dedo)}catch{}raton.abajo=true;raton.desde=K.t;raton.x0=raton.x;raton.y0=raton.y;al.pulsa?.(raton,e)}
 el.onpointermove=e=>{if(dedo!==null&&e.pointerId!==dedo)return;lee(e);al.mueve?.(raton,e)}
 el.onpointerup=e=>{if(e.pointerId===dedo){lee(e);suelta(e)}};el.onpointercancel=e=>{if(e.pointerId===dedo)suelta(e)}
 const arriba=e=>{if(teclas[e.code]){delete teclas[e.code];al.levanta?.(e.code)}},fuera=()=>{for(const k in teclas)delete teclas[k];suelta()}
 return {el,raton,teclas,get abierta(){return !el.hidden},
  abrir(oyentes={}){al=oyentes;el.hidden=false;document.body.classList.add('enJuego');addEventListener('keyup',arriba);addEventListener('blur',fuera)},
  cerrar(){el.hidden=true;fuera();al={};document.body.classList.remove('enJuego');removeEventListener('keyup',arriba);removeEventListener('blur',fuera)},
  // main.js pasa aquí cada tecla mientras dura el juego.
  tecla(e){if(e.code==='Escape'){e.preventDefault();if(!e.repeat)salir();return}
   if(/^(Arrow|Key[WASDEQZX]|Space|Enter|Shift)/.test(e.code))e.preventDefault();if(e.repeat)return;teclas[e.code]=true;al.tecla?.(e.code,e)}}
}
