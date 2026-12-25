// Lo que dicen Rosa, en la caja, y Montse, en la charcutería: según lo que llevas, y sin repetirse. Quien elige es
// `elige` (comun.js): se queda con la que hace más que no se oye.
import {articulos} from '../surtido.js'
import {elige} from './comun.js'
// Una por producto, en el orden de surtido.js.
export const COMENTA=[
 ['Aún quema. ¿Llega entera a casa?','De la última hornada. Huele, huele.','La barra, y a correr, que se enfría.'],
 ['Este no llega ni a la puerta.','Con mantequilla. Se nota en los dedos.'],
 ['Cuidado con la camiseta, que chorrea.','Huele a julio, ¿eh?'],
 ['¿Y la llevas sin carrito?','Menuda pieza. Con las dos manos.'],
 ['Agua, que hoy pega.','Fresquita. Y otra a la nevera, ¿no?'],
 ['El de naranja, el que se acaba.','Bien frío, y a la sombra del pino.'],
 ['De mojar. Sin prisa, que se caen.','Estas duran lo que dura la tarde.'],
 ['Este es el del bueno.','Bien cargado, que luego hay piscina.'],
 ['¿Castillo o foso?','Mañana quiero ver ese castillo.'],
 ['¡A ver quién la infla ahora!','Que no se la lleve el viento, ¿eh?'],
 ['Corre, que se te derrite.','Luego la lengua naranja, ya verás.'],
 ['Por la punta no, que gotea.','El de la punta de chocolate. Fino.'],
 ['De Mallorca, y de esta mañana.','Vas a llevar azúcar hasta en las cejas.'],
 ['Con pecas, que son los buenos.','Uno antes de nadar. O dos.'],
 ['Bien fría y a la sombra.','Esta pica un poquito. De gustito.'],
 ['Crujen desde aquí.','Escóndelas, que no llegan a la piscina.'],
 ['¡Un flotador! Mira qué bien.','Con esto no te hundes ni queriendo.'],
 ['La cucharita va en la tapa.','De fresa de verdad. Casi.'],
 ['Pan de payés… eso pide tomate.','Este aguanta hasta el domingo.'],
 ['Las he contado yo. Faltará una.','Para el café con leche, ¿no?'],
 ['Yo no he visto esa palmera, ¿eh?','Luego ese morro de chocolate…'],
 ['Los huesos, a ver quién llega más lejos.','¡Pendientes para toda la parcela!'],
 ['Valencianas. No hay más que hablar.','De zumo. Y de mesa también.'],
 ['¿Lo has apretado por el culo?','Con jamón, y ya has cenado.'],
 ['Esta noche aquí no duerme nadie.','Ábrela despacito, que salta.'],
 ['Con fartons ya sería de cine.','Horchata a las cinco. Qué idea.'],
 ['Agítalo bien. Más. Así.','Y luego, bigote de chocolate.'],
 ['Directa a la nevera, ¿eh?','Para el cacao, ¿a que sí?'],
 ['¿Y el cromo? Dentro, dentro.','Si te sale repetido, me lo cambias.'],
 ['¿Con pan o con el dedo?','Yo no pregunto cuánto dura el bote.'],
 ['Ahora sí que vas a ver el fondo.','Con eso, ni un pez se te escapa.'],
 ['Ponte, que luego vienen los lloros.','Detrás de las orejas también.'],
 ['Cincuenta seguidas o no cuenta.','Lejos de las toallas, por favor.'],
 ['¿De qué color toca hoy la lengua?','Veinticinco céntimos de felicidad.'],
 ['Que no se te caiga el chocolate.','Ese son tres bocados. O dos.'],
 ['Por los lados primero, hazme caso.','Mi favorito. No se lo digas a nadie.'],
 ['¿Te ha dado Montse a probar?','Finito, como lo corta Montse.'],
 ['Con membrillo, ni te cuento.','De la casa. Se acaba siempre.'],
 ['Mortadela. Con aceituna, espero.','La aceituna, para el final.'],
 ['Uno, y a lavarse los dientes.','De los que tiñen. Luego no digas.'],
 ['Globos, pero no en la caja.','Que no acabe debajo de la mesa.'],
 ['De la torre, ¿eh? Hay que valer.','¿De arriba o de abajo? Ay…']
]
export const SANDIA={verde:['Está verde, ¿eh? Un par de días al sol.','Uy, a esta le falta verano.'],buena:['Toc, toc. Esta te ha salido buena.','Esta suena a gloria. Buen oído.'],pasada:['Esta, para hoy. Ni un día más.','Esta va muy hecha. Cena de sandía.']}
export const CUSCURRO=['Y ese cuscurro, ¿quién se lo ha comido?','Aquí falta un trozo. ¿Los ratones?','Esta barra viene con mordisco. Vale.']
const de=(ids,s)=>ids.reduce((n,i)=>n+(articulos[i].seccion===s),0)
// Al llegar mira la cesta antes de saludar.
export function saludo(ids,veces){
 const L=[],hay=i=>ids.includes(i)
 if(ids.length>5)L.push('¡Cesta llena! ¿Cuántos sois?','Esto es merienda para toda la calle.')
 if(ids.length===1)L.push('¿Solo eso? Pasa, pasa.','Una cosita y a correr. Pasa.')
 if(de(ids,'helado')>1)L.push('Deprisa, que esto gotea.','¿Todo eso es para ti? Yo no digo nada.')
 if(de(ids,'costa')>1)L.push('Hoy hay playa. No me digas más.')
 if(hay(3)||hay(23))L.push('¡Menuda pieza! Con cuidado.')
 if(hay(0)&&hay(41))L.push('Pan y tomate. Aquí hay cena.')
 if(hay(0)&&hay(2)&&hay(5))L.push('¡Ese es el desayuno de la N5!')
 if(L.length&&Math.random()<.7)return elige(L)
 return elige(veces?['¡Hola otra vez! ¿Qué llevas?','Tú por aquí, qué sorpresa.','Ponlo ahí, que corre la cinta.','¿Qué tal estaba el agua?','Ya te echaba de menos, fíjate.']:['¡Buenas! Ponlo en la cinta.','¡Hola! Ve dejándolo por aquí.'])
}
export function adios(ids,cambio){
 if(!cambio)return elige(['¡Justo! Así da gusto.','Clavado. ¿Buscas trabajo?','Ni un céntimo de más. ¡Olé!'])
 const L=['Aquí tienes. ¡Que aproveche!','Toma, corazón. Hasta mañana.','Tu cambio y tu tique.','¡Fins demà!','Tápate la cabeza, que hoy pega.']
 if(de(ids,'helado'))L.push('Toma. ¡Y corre, que se derrite!','A la sombra, y sin hablar. ¡Corre!')
 if(de(ids,'costa'))L.push('¡Hala, al agua! Y ponte crema.')
 if(ids.length>4)L.push('Pesa, ¿eh? Con las dos manos.')
 return elige(L)
}
export const ANTOJO=['Ya caíste. Siempre caen.','Si te lo pide el cuerpo…','Uno para el camino, claro.','Los ponen ahí a mala idea. Yo no.']
export const BOTE=['¡Booote!','¡Al bote que va!','¡Eso es un cliente!','¡Gracias, guapura!'],BOTE_YA=['¡Que os vais a arruinar!','Con esto, un gelat. ¡Doble!','¡Cierro y me voy a la playa!']
export const RAPIDO=['Más despacito, que no lo lee.','Uy, tan rápido no.','Con calma, que no es una carrera.'],REPITE=['Dale otra vez, que no lo ha leído.','A ver la rayita…','Uy. La rayita, que está arrugada.']
// ── Montse ──
export const PIDES={36:['York. Del dulce, del bueno.','Marchando ese jamón.','York para el señorío.'],37:['Queso de la casa. Buena mano.','El quesito. Marchando.','Queso, como tiene que ser.'],38:['Mortadela, con su aceituna.','La de la aceituna. Me gusta.','Mortadela. Eso es merendar.']}
export const QUE=['¿Qué te pongo?','Tú dirás.','¿Qué va a ser?','A ver, a ver. ¿Qué toca?'],OTRO=n=>[`¿${n}, como el otro día?`,`¿Lo de siempre? ¿${n}?`,`${n} otra vez, ¿o cambiamos?`]
export const BASTA=['Tú me dices basta.','Cuando quieras, paro.','Tú mandas. Dime cuándo.'],CIEN=['Cien gramos. ¿Más?','Ya van cien. ¿Sigo?'],PIEZA=['¡Que me quedo sin pieza!','¡Para, que me dejas sin nada!']
export const CORTADO=g=>g<60?['Con esto no meriendas.','Finito, finito. Como me gusta.','Para un bocadillo de muñeca.']:g<92?['¿Así? Pues así.','Lo justo. Muy bien.']:g<=108?['¡Cien clavados! Ni pesando.','Cien. Tengo el ojo en la mano.']:g<170?['Un pelín más, que estás creciendo.','Generoso. Así me gusta.']:['Esto ya es una fiesta.','¿Viene a cenar toda la calle?']
export const PRUEBA=['Y esta, para el camino.','Toma, prueba. Invita la casa.','A ver qué te parece.','Abre la boca. Bueno, la mano.'],PROBADO=['¿A que sí?','Esa cara lo dice todo.','Pues hay más, ¿eh?','Ya no quieres otra. Lo sé.']
