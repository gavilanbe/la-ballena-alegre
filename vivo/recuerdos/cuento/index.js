// Las dos piezas del cuento que están en el suelo. main.js pone el aviso, el sello y la cinta; aquí
// viven lo que se ve y la escena. Una ficha: {sello, monta(K,M,o,ya), quita(M,o), escena(K,M,o,{ya})→pasos}
import vieira from './vieira.js'
import pina from './pina.js'
export const PIEZAS=[vieira,pina]
const LEJOS=70
export function crearCuento(K,M,E){
 const L=PIEZAS.map(f=>{const e=K.events.find(e=>e.type==='prize'&&e.stamp===f.sello);return {f,e,x:e.x,z:e.z,hay:false}})
 const quita=o=>{if(o.hay){o.hay=false;o.f.quita(M,o)}},pon=o=>{const ya=K.sellado(o.f.sello);if(o.hay&&o.ya!==ya)quita(o);if(!o.hay){o.hay=true;o.ya=ya;o.f.monta(K,M,o,ya)}}
 return {L,de:sello=>L.find(o=>o.f.sello===+sello),
  // La primera vez, al acabar, main.js da lo que toca. Las siguientes es solo por gusto.
  empieza(q0){const o=typeof q0==='number'?L.find(o=>o.f.sello===q0):q0;if(!o)return false;const ya=K.sellado(o.f.sello);pon(o);const q=o.f.escena(K,M,o,{ya}),fin=q.fin;q.fin=(s,entera)=>{fin?.(s,entera);o.va=false;if(!ya&&s.mio){quita(o);M.luego(0,()=>K.premiar(o.e))}else if(!ya){quita(o);pon(o)}};o.va=true;const va=E.corre(q);if(!va)o.va=false;return !!va},
  tick(){for(const o of L)if(!o.va){if(M.dist(o)>LEJOS)quita(o);else pon(o)}},
  limpiar(){for(const o of L)if(!o.va)quita(o)}}
}
