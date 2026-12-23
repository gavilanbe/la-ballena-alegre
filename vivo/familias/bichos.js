// Los bichos del camping: se consiguen en foto. Dónde viven y qué hacen está en bichos/fauna.js.
import {BICHOS,NOMBRES_BICHOS} from '../dibujos.js'
import {TARDE,DIA} from '../bichos/fauna.js'
import {COLOR as C,cielo,suelo,sol,pino,seto} from '../fondos.js'
import {monigote} from '../monigotes.js'
const PISTAS={lagartija:'Al sol, en la piedra',ardilla:'Al pie de un pino',abubilla:'Donde hay pinaza',cotorra:'Cerca de las palmeras',gaviota:'En la orilla',cangrejo:'En la arena mojada',erizo:'Junto a los setos, de noche',mariposa:'Entre las flores',libelula:'Encima del agua',caracol:'A la sombra, sin prisa',rana:'Donde hay agua, de noche',murcielago:'Alrededor de las farolas, de noche',urraca:'Donde reluce una chapa',saltamontes:'Entre la hierba seca'}
export default {
 id:'bichos',titulo:'Los bichos del camping',donde:'Con la cámara',picto:'bicho',semilla:83,foto:true,sobres:3,gesto:'viva',
 piezas:Object.keys(BICHOS),nombre:k=>NOMBRES_BICHOS[k],pista:k=>PISTAS[k],icono:(d,k)=>BICHOS[k](d,32,33,1),
 busca:(M,k)=>M.fauna.sitio([k],true),hora:k=>TARDE[k]?'tarde':DIA[k]?'dia':'',
 insignia:d=>BICHOS.lagartija(d,32,33,1),
 // El retrato de familia
 dibujo(d){cielo(d,C.cielo,.60);sol(d,286,34,14);pino(d,34,212,168);suelo(d,C.hierba,.62);seto(d,262,170,120,34)
  monigote(d,'yo',{x:160,y:214,h:112,cara:'risa',mi:[-38,-44],md:[40,-46]})
  BICHOS.cotorra(d,205,112,.72);BICHOS.abubilla(d,250,122,.80);BICHOS.murcielago(d,214,40,.80);BICHOS.mariposa(d,112,74,.66);BICHOS.libelula(d,272,82,.72);BICHOS.gaviota(d,150,34,.85);BICHOS.urraca(d,56,128,.74)
  BICHOS.ardilla(d,66,186,.92);BICHOS.erizo(d,108,216,.86);BICHOS.rana(d,212,212,.76);BICHOS.caracol(d,262,212,.74);BICHOS.cangrejo(d,300,192,.70);BICHOS.saltamontes(d,160,226,.50);d.ovalo(24,218,28,13,'#b9b4ac');BICHOS.lagartija(d,24,206,.70)},
 musica:{aire:'rumba',ritmo:122,acordes:'C F G C',timbre:'flauta',melodia:'G5 .5, C6 .5, E6 .5, D6 .5, C6 1, A5 .5, C6 .5, B5 .5, D6 .5, G5 1, E6 .5, C6 1.5'}
}
