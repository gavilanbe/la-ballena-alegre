// Los tesoros. Cada uno está en su sitio de una manera, se coge de otra y acaba siendo suyo con una
// escena propia. Añadir uno: un fichero aquí al lado, su línea en TESOROS y su ficha en coleccion.js.
import cometa from './cometa.js'
import caracola from './caracola.js'
import camara from './camara.js'
import radio from './radio.js'
import pato from './pato.js'
export const TESOROS=[cometa,caracola,camara,radio,pato]
const LEJOS=78
// Una ficha: {simbolo, texto, icono, r, altura,
//   sitio(M,o)→{x,z} si no es el de la ficha, monta(K,M,o) lo pone, quieta(o,dt,d) mientras espera,
//   escena(K,M,o)→{x,z,g,pasos,…} (escenas.js), quita(M,o) lo recoge todo}
export function crearTesoros(K,M,E){
 const L=TESOROS.map(f=>{const h=K.hallazgos.find(h=>h.simbolo===f.simbolo),o={h,f,K,M,x:h.x,z:h.z,hay:false}
  Object.assign(o,f.sitio?.(M,o));o.e=M.sitio({x:o.x,z:o.z,r:f.r||1.9,prio:f.prio??-.45,altura:f.altura||1,texto:f.texto,icono:f.icono,permite:()=>o.hay&&!E.va&&!K.enBici&&!K.tiene(h.id)&&(f.permite?.(K,o)??true),usa:()=>empieza(o)});return o})
 const quita=o=>{if(!o.hay)return;o.hay=false;o.f.quita(M,o)},pon=o=>{if(!o.hay){o.hay=true;o.f.monta(K,M,o)}}
 function empieza(o){const q=o.f.escena(K,M,o),fin=q.fin;q.fin=(s,entera)=>{o.va=false;fin?.(s,entera)
   // Dejarlo a medias no lo pierde: si ya era suyo, se lo lleva; si no, vuelve a su sitio.
   if(s.mio)quita(o);else{quita(o);pon(o)}}
  o.va=true;if(!E.corre(q))o.va=false}
 function tick(dt){for(const o of L){if(o.va)continue;const d=M.dist(o);if(K.tiene(o.h.id)||d>LEJOS){quita(o);continue}pon(o);o.f.quieta?.(o,dt,d)}}
 return {tick,L,empieza,de:simbolo=>L.find(o=>o.f.simbolo===simbolo),limpiar(){for(const o of L)if(!o.va)quita(o)}}
}
