import {picto} from './pictos.js'
// Dos imágenes en el mismo sitio y un tirador para pasar de una a otra.
export const tirador=nombre=>`<div class="tirador"><i>${picto('flecha')}${picto('flecha')}</i></div><input id="corte" type="range" min="0" max="100" step=".1" aria-label="${nombre}">`
export function montarCortina(raiz,inicio,alMover){
 const lienzo=raiz.querySelector('.lienzo'),corte=raiz.querySelector('#corte')
 const poner=v=>{corte.value=v;raiz.style.setProperty('--x',v+'%');alMover?.(+v)}
 const llevar=e=>{const b=lienzo.getBoundingClientRect();poner(Math.min(100,Math.max(0,(e.clientX-b.left)/b.width*100)))}
 corte.oninput=()=>poner(corte.value)
 lienzo.onpointerdown=e=>{lienzo.setPointerCapture(e.pointerId);llevar(e);lienzo.onpointermove=llevar}
 lienzo.onpointerup=lienzo.onlostpointercapture=()=>lienzo.onpointermove=null
 poner(inicio)
 return poner
}
// En pantallas estrechas solo se ven cinco miniaturas alrededor de la elegida.
export function cercanas(i,total,caben=5){
 const desde=Math.max(0,Math.min(total-caben,i-(caben>>1)))
 return j=>j>=desde&&j<desde+caben
}
