// Cambio de escena: la placa de la flecha cruza la pantalla y deja el sitio nuevo.
import {picto} from './pictos.js'
const cuadro=()=>new Promise(r=>requestAnimationFrame(r))
let capa,cruzando=false
export async function pasar(hacer,quieto=false){
 if(cruzando)return
 if(quieto||document.hidden||!document.body.animate)return hacer()
 cruzando=true
 if(!capa){
  capa=document.createElement('div');capa.id='paso';capa.setAttribute('aria-hidden','true')
  capa.innerHTML='<div><i>'+picto('flecha')+'</i></div>';document.body.append(capa)
 }
 capa.hidden=false
 const placa=capa.firstElementChild,mover=(a,b,duration,easing)=>placa.animate([{transform:a},{transform:b}],{duration,easing,fill:'both'}).finished
 try{
  await mover('translateX(-101%)','none',330,'cubic-bezier(.45,.05,.8,.55)')
  hacer();await cuadro();await cuadro()
  await mover('none','translateX(101%)',410,'cubic-bezier(.2,.5,.35,1)')
 }finally{capa.hidden=true;cruzando=false}
}
