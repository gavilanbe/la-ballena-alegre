// Lo que hace la gente de fondo. Cada oficio es una ficha en oficios/; añadir uno es escribirla allí y
// ponerlo en un sitio desde una estampa. Cómo se escribe: COMO-ANADIR.md.
import * as tumbados from './oficios/tumbados.js'
import * as arena from './oficios/arena.js'
import * as sentados from './oficios/sentados.js'
import * as parcela from './oficios/parcela.js'
import {voley,palas,corro} from './oficios/pelota.js'
import {hamaca} from './oficios/hamaca.js'
import * as mar from './oficios/mar.js'
import {tumbona,bordillo,burbujas} from './oficios/piscina.js'
import {bomba,tobogan} from './oficios/chapuzones.js'
import {ensena,aprende} from './oficios/nadar.js'
import {socorrista} from './oficios/socorrista.js'
import {monitora,aquagym} from './oficios/aquagym.js'
export const OFICIOS={...tumbados,...arena,...sentados,...parcela,voley,palas,corro,hamaca,olas:mar.olas,salpica:mar.salpica,remojo:mar.remojo,indeciso:mar.indeciso,flotando:mar.flotando,muerto:mar.muerto,pato:mar.pato,pino:mar.pino,largos:mar.largos,tumbona,bordillo,burbujas,bomba,tobogan,ensena,aprende,socorrista,monitora,aquagym}
