import {$} from './ui.js'

const objetos=['cinta','rayas','chapa','bandera','album','plano','bolsa','sombrero','blusa','gafas','camara','brujula','radio','flotador','cometa','caracola','timbre','sol','sombrilla','bici','pino','helado','estrella','gota','barra','luna','fruta','sandia','agua','zumo','galletas','cacao','cubo','pelota','polo','cono','cesta','limon','margarita','jamon','huerta','estrellaMar','ensalada','gazpacho','paella','tortilla','flan','bandeja','ensaimada','platanos','limonada','patatas','rosco','tarrina']
export function figura(nombre,etiqueta='span'){
 const i=objetos.indexOf(nombre)
 if(i<0)return ''
 return `<${etiqueta} aria-hidden="true" class="recorte" style="background-position:${i%6*20}% ${Math.floor(i/6)*100/8}%"></${etiqueta}>`
}
export function postal(n){
 if(!n||n<1||n>47)return ''
 return `<span aria-hidden="true" class="ventana" data-vista="${n}" style="background-position:${(n-1)%5*25}% ${Math.floor((n-1)/5)*100/9}%"></span>`
}
export function movimiento(prefs){
 return !prefs.quieto&&!matchMedia('(prefers-reduced-motion: reduce)').matches
}
export function marcarPuesto(el,prefs){
 if(movimiento(prefs))el.animate([{scale:'.84',rotate:'-4deg'},{scale:'1.045',rotate:'2deg',offset:.65},{scale:'1',rotate:'0deg'}],{duration:260,easing:'ease-out'})
}
// Las caras de Anahí en los botones de gestos de la cámara.
export function carasFoto(){
 for(const [i,b] of document.querySelectorAll('[data-gesto]').entries()){
  b.insertAdjacentHTML('afterbegin',`<span class="caraFoto" aria-hidden="true" style="background-position:${i%5*25}% ${i<5?0:100}%"></span>`)
 }
}
