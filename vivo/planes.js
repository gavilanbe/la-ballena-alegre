// Los planes del verano, en el orden del cuaderno. Añadir uno es escribir su ficha en planes/
// y ponerla en esta lista. Cómo se escribe una ficha: COMO-ANADIR.md.
import latas from './planes/latas.js'
import correo from './planes/correo.js'
import farolillos from './planes/farolillos.js'
import luciernagas from './planes/luciernagas.js'
import rayuela from './planes/rayuela.js'
import escondite from './planes/escondite.js'
import esconditeLavabos from './planes/escondite-lavabos.js'
import esconditeParque from './planes/escondite-parque.js'
import castillo from './planes/castillo.js'
import hielo from './planes/hielo.js'
import naturalista from './planes/naturalista.js'
import gato from './planes/gato.js'
import petanca from './planes/petanca.js'
import pong from './planes/pong.js'
import noche from './planes/noche.js'
import ejemplo from './planes/ejemplo.js'
export const PLANES=[latas,correo,farolillos,luciernagas,rayuela,escondite,esconditeLavabos,esconditeParque,castillo,naturalista,hielo,gato,petanca,pong,noche]
if(DEBUG&&location.search.includes('ejemplo'))PLANES.push(ejemplo)   // la plantilla, solo en las pruebas
