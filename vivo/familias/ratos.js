// Los buenos ratos: lo que pasa sin que nadie lo organice. Cada pieza es una ficha de ratos/.
import {RATOS} from '../ratos.js'
import {COLOR as C,cielo,suelo,sol,pino,nube,seto} from '../fondos.js'
import {monigote} from '../monigotes.js'
import {TRASTOS as O,BICHOS} from '../dibujos.js'
const por=Object.fromEntries(RATOS.map(f=>[f.id,f]))
export default {
 id:'ratos',titulo:'Los buenos ratos',donde:'Por el camping',picto:'pompa',semilla:47,sobres:3,gesto:'viva',
 piezas:RATOS.map(f=>f.id),nombre:k=>por[k].nombre,pista:k=>por[k].pista,icono:(d,k)=>por[k].icono(d),
 deNoche:k=>por[k].hora==='tarde',
 // «Buscar» lleva a donde suele pasar, y al llegar pasa.
 puede:(M,k)=>por[k].puede?.(M)??true,
 busca(M,k){M.ratos.pide(k);const q=por[k].donde?.(M);return q&&{...q,rato:k}},
 insignia:d=>por.pelota.icono(d),
 dibujo(d){cielo(d,C.cielo,.62);sol(d,40,36,15);nube(d,210,34,1);pino(d,292,206,150);suelo(d,C.hierba,.64);seto(d,60,168,110,30)
  monigote(d,'yo',{x:150,y:216,h:116,cara:'risa',mi:[-40,-62],md:[36,-30]});monigote(d,4,{x:246,y:214,h:88,cara:'risa',mi:[-30,-52],md:[24,-34]})
  por.pelota.icono(d,196,206,.74);for(const [x,y,r] of [[86,60,11],[108,84,7],[70,92,8],[122,52,5]]){d.ovalo(x,y,r,r,'#bfe9f8',{claro:true});d.linea(`M${x-r*.5} ${y-r*.35}Q${x-r*.3} ${y-r*.7} ${x+r*.1} ${y-r*.65}`)}},
 musica:{aire:'swing',ritmo:132,acordes:'F Dm Gm C7',timbre:'silbido',melodia:'C6 .5, A5 .5, F5 1, D6 .5, C6 .5, A5 1, Bb5 .5, D6 .5, G5 1, E6 .5, D6 .5, C6 2'}
}
