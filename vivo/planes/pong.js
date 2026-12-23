// La liga del patio: cinco rivales, uno detrás de otro. El juego entero está en vivo/pong/.
import {monigote} from '../monigotes.js'
import {COLOR as C,cielo,suelo,pino,pala,sol} from '../fondos.js'
import {RIVALES} from '../pong/rivales.js'
import {busto} from '../pong/marcador.js'
import {mesasPong,puesto} from '../pong/mesas.js'
const [px,pz]=puesto(mesasPong[1]).mundo(-1.05,-1.55)
export default {
 id:'pong',titulo:'La liga del patio',de:10,espera:true,donde:'Las mesas del patio',picto:'pingpong',semilla:31,meta:5,manual:true,
 puesto:{x:px,z:pz,rumbo:puesto(mesasPong[1]).rumbo+Math.PI*.80},llama:'¿Una partida?',
 pide:[{t:'Para jugar conmigo hay que ganar antes a los demás.',g:'jarras'},{t:'Empieza por Pol. Y suerte.',g:'reverencia'}],
 recuerda:(M,e)=>e.n===3?'Ya te toca conmigo.':'Te quedan '+(5-e.n)+'. Aquí te espero.',
 gesto:'viva',alegria:'reverencia',
 escribe:n=>'Peloteo más largo: '+n,dato:e=>'Peloteo más largo: '+e.marca,
 icono:d=>{pala(d,24,24,17,-.5,C.rojo);pala(d,43,27,17,.5,C.azul);d.ovalo(34,9,5,5,C.amarillo)},
 paso:(d,i)=>busto(RIVALES[i].i,'sonrisa')(d),
 dibujo:d=>{cielo(d,C.cielo,.56);sol(d,284,34,12);pino(d,34,166,130);suelo(d,C.tierra,.56)
  monigote(d,16,{x:246,y:178,h:112,cara:'risa',mi:[-30,-44],md:[24,-30]});pala(d,212,124,11,-.6,C.morado)
  d.forma('M66 150L262 150L296 186L30 186Z','#3f7fb8',{ang:.05}).raya('M164 150L162 186',C.blanco,{g:3}).linea('M70 186L64 222M256 186L262 222M112 186L110 212M214 186L216 212',{g:3})
  d.forma('M46 158L280 158L280 142L46 142Z','#f4fbff',{ang:1.2}).linea('M46 142L280 142M86 142L86 158M126 142L126 158M166 142L166 158M206 142L206 158M246 142L246 158',{g:1.3})
  monigote(d,'yo',{x:104,y:232,h:138,cara:'grito',md:[42,-70],mi:[-34,-40],pd:[18,0],pi:[-14,-2]});pala(d,168,122,15,.7,C.rojo)
  d.ovalo(206,74,7,7,C.naranja).linea('M176 104Q188 82 198 76',{g:2}).linea('M170 96Q180 78 190 70',{g:1.6})},
 musica:{aire:'swing',ritmo:138,acordes:'C Am F G C',timbre:'marimba',melodia:'G4 .5, C5 .5, E5 .5, G5 1.5, E5 .5, A5 .5, G5 1, F5 .5, D5 .5, G5 1.5, B4 .5, D5 .5, C5 2'},
 // Se abre sola la mesa; el progreso lo lleva la escalera, así que retomarlo no la abre.
 empezar(M,e,r,vuelve){r.pon(Math.min(5,M.V.pong.nivel||0));if(!vuelve&&!M.pong.abierto)M.luego(.35,()=>{if(r.activa&&!M.pong.abierto)M.pong.entrar(mesasPong[1])})},
 objetivo:(M,e)=>{const [x,z]=puesto(mesasPong[1]).mundo(-1.93,0);return M.dist({x,z})>9?{x,z,nombre:'Ping-pong'}:null}
}
