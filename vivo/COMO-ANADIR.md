# Cómo añadir cosas al camping

Todo lo que se puede hacer en el camping vive en **fichas**: un archivo por cosa, más una línea en una lista. Del resto (el globo encima del vecino, la nota, la flecha, el cuaderno, la celebración, los sobres, guardar la partida, el botón «Buscar» y las pruebas) se encarga el juego al ver la ficha.

| Quiero añadir… | Escribo | Lo apunto en |
|---|---|---|
| Un **plan** (lo pide un vecino y se cumple) | `planes/mi-plan.js` | `planes.js` |
| Un **rato** (pasa solo y te puedes sumar) | `ratos/mi-rato.js` | `ratos.js` |
| Una **colección** (cosas que se van encontrando) | `familias/mi-coleccion.js` | `familias.js` |
| Un **bicho** | su cuerpo en `bichos/especies.js`, su dibujo en `dibujos.js` ([los cinco pasos](#un-bicho)) | `SITIOS` en `bichos/fauna.js` |
| Un **perro** | su raza en `bichos/perro.js`, su vida en `perros/fichas.js` | su retrato, en `familias/perros.js` |
| Un **idioma**, y su saludo en la colección | una línea en `gente/holas.js` | ahí mismo |
| Algo que **llevar en la mano** | su dibujo en `gente/ajuar.js` | ahí mismo |
| **Plantas**, un jardín, un seto | `macizo()` (`../macizos.js`) | donde se planten |
| Un **cromo** | una línea en `cromos.js` | ahí mismo |
| Un **rincón con gente** (toallas, partidas, siestas…) | `estampas/mi-rincon.js` | `estampas.js` |
| Un **oficio**: lo que hace esa gente | `gente/oficios/mi-oficio.js` | `gente/oficios.js` |
| Un **recado**: gente que pasa por la calle | una línea en `gente/recados.js` | ahí mismo |
| Un **tesoro**: algo único que se coge con su propia escena | `recuerdos/tesoros/mi-tesoro.js` y su ficha en `coleccion.js` | `TESOROS` en `recuerdos/tesoros/index.js` |
| Otra manera de **celebrar una chapa** | una línea en `GESTOS`, en `recuerdos/chapas.js` | ahí mismo |
| Una **hamaca** | el punto medio entre dos pinos | `SITIOS` en `hamacas/index.js` |
| Algo para **colgarle a la bici** | su forma en `../bici-adornos.js` y su dibujo en `familias/bici.js` ([los pasos](#la-bici)) | `RETOS`, en `bici.js` |
| Una **rampa** | una línea en `../rampas.js` | ahí mismo |
| Un **sonido** o una **música** | una línea en `sonidos.js`, o `musica:` en la ficha | ahí mismo |
| Un **gesto** de los vecinos | una línea en `gestos-vivos.js` | ahí mismo |

## Un plan, paso a paso

1. Copia `planes/ejemplo.js` con otro nombre. Es un plan entero (a Àlex se le vuela el sombrero) y está comentado.
2. Cambia `id`, quién lo pide (`de`), dónde espera (`puesto`), lo que dice y los dibujos.
3. Ponlo en la lista de `planes.js`, en el orden en que quieres verlo en el cuaderno.
4. `node build.cjs --dev && node prueba-vivo.cjs`. La prueba lo pide, lo guarda, lo deja a medias, lo cumple y lo repite sin que haya que escribir nada.

### La ficha

| Campo | Qué es |
|---|---|
| `id` | Letras y números, hasta 24. No se cambia nunca: con él se guarda. |
| `titulo` · `donde` · `picto` | Título de la hoja (26 letras), sitio (48) y pictograma del botón (`pictos.js`). |
| `de` · `puesto:{x,z,rumbo,accion}` · `llama` | Número de vecino (los de `NOMBRES`, en `cromos.js`), dónde espera y qué grita al verte pasar. |
| `pide` · `otra` · `recuerda` · `alRecordar` | Lo que dice al pedirlo, al repetirlo y si le preguntas a medias. Cada frase: `{t, g: gesto, dur, yo: true, i: otro vecino}`. |
| `meta` · `pasos` · `medidor` | Cuántas cosas hay que conseguir, y si la nota enseña dibujos sueltos o una barra. |
| `icono(d)` · `paso(d,i,e)` · `dibujo(d)` | El globo y cada cosa de la nota (64×64) y la hoja que se colorea (320×240). |
| `musica` | La cancioncilla de cumplirlo: `{aire, ritmo, acordes, timbre, melodia}`. |
| `hora` · `tras` · `si(M,V)` | Solo de `'dia'` o de `'tarde'`, después de otros planes, o cuando tú digas. |
| `manual` | No acaba solo al llegar a `meta`: lo acabas tú con `r.fin()`. |
| `sesion` | No se guarda a medias. |
| `repite` · `menos` · `escribe(marca)` · `dato(e)` | Se puede repetir; la marca buena es la más baja; cómo se escribe y qué pone al pie de la hoja. |
| `paseo` · `reserva(M,e)` | Se hace paseando, así que pueden pasar ratos; estos vecinos no se tocan. |
| `gesto` · `alegria` · `frente` | Qué hacen quien juega y el vecino al celebrarlo, y hacia dónde se mira. |
| `foto` | En la celebración, en vez del dibujo, una foto. |

### Lo que pasa

| Función | Cuándo |
|---|---|
| `preparar(M,e,r)` | Una vez, al entrar: construir objetos. |
| `empezar(M,e,r,vuelve)` | Al aceptarlo, o al volver a entrar con él a medias (`vuelve`). |
| `tick(dt,M,e,r)` | En cada fotograma, mientras se hace. |
| `objetivo(M,e,r)` | A dónde apunta la flecha: `{x,z,nombre}` o `null`. |
| `oir:{tipo(M,e,r,dato)}` | Algo ha pasado en el camping: `halla`, `rato`, `charla`… (`M.suceso` avisa de lo que quieras). |
| `acabar(M,e,r,bien)` | Se cumple o se deja. **Aquí se recoge todo lo que se puso.** |
| `despues(M,e,r)` · `limpiar(M,e,r)` | Al cerrar la celebración · al cargar otra partida. |
| `restaurar` · `fondo(dt,…)` | Si ya está cumplido: lo que se queda puesto en el camping para siempre. |

`e` es lo que se guarda (`e.n`, `e.marca`, `e.oro` y lo que pongas en `e.datos`: números, textos cortos, sí o no, y listas de números). `r` es de esta partida: `r.suma()`, `r.pon(n)`, `r.fin({oro,marca})`, `r.deja()`, `r.activa`, `r.otra` (se está repitiendo).

## Un rato

```js
export default {
 id:'chist', nombre:'Chist', pista:'A la hora de comer', peso:1.4, cada:200, lejos:36, hora:'dia',
 icono(d){…},                          // sale solo en «Los buenos ratos» del cuaderno
 donde:M=>M.ratos.quien([1,6,8]),      // a dónde lleva «Buscar»: el que esté más a mano de esa lista
 busca(M,{gente,pedido}){              // ¿puede empezar aquí y ahora? Con quién y dónde, o null
  for(const [b] of gente({de:4,a:16,vale:b=>[1,6,8].includes(b.i)}))if(M.seVe(b.p.x,b.p.z))return {gente:[b.i],donde:{x:b.p.x,z:b.p.z}}
  return null},
 empieza(M,s){…},                      // s es suyo: guarda ahí lo que quieras
 tick(dt,M,s){…; s.vive(); …},         // s.vive() cuando de verdad se ha participado; devolver false lo acaba
 aparte(M,s){…},                       // opcional: quien juega se ha puesto con otra cosa (una hamaca, un perro)
 acaba(M,s){…},                        // recoger. También se llama si te vas o empieza un plan
 ensayo(M){…}                          // solo para las pruebas: lo que tiene que haber pasado antes (conocer a un perro…)
}
```

Los ratos no se cruzan con nada importante, no se repiten seguidos y salen antes los que aún no se han vivido. Para probar uno: `test.vivo.ratos.pide('chist')`.

**Que nada se esfume al acabar.** Lo que alguien se lleva puesto, `M.seLoLleva(vecino,objeto)`; lo que se queda tirado, `M.seQueda(objeto,altura,sonido)`: cae al suelo y ahí sigue mientras se mire. Y si lo que se lleva es grande, que se vaya andando con ello antes de devolver `false` (`cometa.js`, fase `marcha`).

**Que «Buscar» no falle.** Quien pulsa «Buscar» llega andando hasta el sitio, así que tiene que poder empezar también de cerca:

- `pedido` avisa de que lo han pedido desde el cuaderno: ahí conviene ser menos exigente (`pelota.js`: si está demasiado cerca para chutar, se aparta con la pelota en los pies; si no hay nadie, llega corriendo).
- `gente()` y `M.ratos.quien()` ya saltan a quien tiene un recado o un plan. Si se elige a mano, `M.ratos.suelto(i)`.
- Si al llegar no arranca, la flecha se va a otro sitio: `donde` puede dar uno distinto cada vez.
- `hora:'dia'` o `'tarde'` cambia el botón por «Esperar a la mañana» o «Esperar a la tarde». `agua:true` deja que empiece también nadando.

## Una colección

La ficha dice qué piezas tiene, cómo se llaman, su pista y su dibujo (`familias/conchas.js` es la más completa). Con `busca(M,k)`, el cuaderno pone el botón «Buscar» y la flecha; con `hora:k=>'dia'` o `'tarde'`, espera antes a su hora. Hay tres maneras de encontrar una pieza:

- **Del suelo**: con `sueltas` (cuántas, dónde, cómo se crea y cómo se mira cada una) se reparten y se cogen solas.
- **Con la cámara**: como los bichos.
- **Como quieras**: `M.halla('mi-coleccion','pieza')` desde cualquier plan o rato. La tarjeta, el cuaderno y la celebración al completarla salen solos.

## Gente de fondo

Los 24 vecinos tienen nombre y planes; la gente de fondo está de vacaciones y ya está. Solo existe cerca de quien juega, y de lejos son siluetas. Hacen falta dos fichas:

**El rincón** (`estampas/`) dice dónde hay alguien, quién y con qué oficio. `azar(n,k)` da siempre lo mismo para el mismo sitio, así que cada cual está donde estaba ayer.

```js
export default {
 id:'ajedrez', lugar:'parcela', hora:'dia',           // dia, tarde o noche; cada sitio puede llevar la suya
 sitios:(M,azar)=>[{x:240,z:300,a:0,quien:'dieter',oficio:'ajedrez',grupo:'partida',jefe:true},
                   {x:240,z:301.2,a:Math.PI,edad:['mayor'],oficio:'ajedrez',grupo:'partida'}],
 decorado(K,M){…}                                     // lo que está siempre, haya gente o no
}
```

**El oficio** (`gente/oficios/`) es lo que hace: `prepara(o,G)` lo coloca y le da sus cosas, `tick(o,dt,G)` lleva el juego y `hace(c,t,dt,J,o)` mueve el cuerpo encima de la postura.

| Para… | |
|---|---|
| **Postura** | `G.postura(o,'silla',{…},segundos)`. Están en `gente/posturas.js`: tumbarse, sentarse en la arena, de rodillas, en bici, en una hamaca… |
| **Sus cosas** | `G.cuelga(o,libro(2),'pecho',x,y,z)`: `mano0`, `mano1`, `cabeza`, `pecho`, `raiz` o `mundo`. Las hechas están en `gente/ajuar.js`. |
| **Llegar tú** | `o.cerca` va de 0 a 1. Que levante la vista, baje el periódico o esconda la carta. |
| **Hablar** | `G.dice(o,texto)` y `replica(o)` para contestar a un saludo. Cada cual habla su idioma: `idioma(o.ficha.id)`. |
| **De lejos** | `silueta:'arena'`, una de las de `gente/lejanos.js`. |
| **Moverse con algo** | `mueve(o,dt,G)` coloca el cuerpo en cada fotograma (una hamaca, una colchoneta). |
| **Que llueva** | Nada: se levanta, se tapa con lo que tenga y corre a techo; al escampar vuelve y sigue. Si le da igual (está en el agua), `lluvia:'igual'`. Si antes tiene algo que hacer, `lluvia(o,G)` lo empieza y devuelve cuántos segundos (`tiende` recoge la colada). |

`G.vivos` son los que hay ahora mismo. Con `test.vivo.gentio.G.todos=true` se dibujan aunque no los mire la cámara del juego.

Lo que hay que saber al escribir un oficio:

- **La vista es obligatoria.** `prepara` deja puesto `o.vista=[giro,cabeceo]`: hacia dónde mira cuando no pasa nada.
- **Manos ocupadas.** Si el oficio mueve las manos, `o.pose.ocupada=[1,1]` (derecha, izquierda). Si no, los gestos de estar quieto se mezclan con los suyos.
- **Hay nombres que no se tocan**: `f p q n actor ficha cosas pose az boca`. En las pruebas, pisarlos da error.
- **Fuera de cámara no se piensa.** Si tiene que enterarse de lo que haces aunque no se le vea, `siempre:true` (quien vigila la piscina).
- **Lo que cuelga de la mano** se coloca en `tras(o,dt,G)`, que corre cuando el cuerpo ya se ha movido: en `tick` iría un fotograma por detrás (el silbato de `socorrista.js`).
- **La sombra** va a los pies. Si el cuerpo está en alto, `o.manchaY` dice a qué altura cae y `o.tinta`, cuánto se nota.
- **De compras o en bañador**: `lugar:'playa'` los viste de playa; `viste:'socorro'`, de uniforme.
- **Cada cual en su idioma**: `HOLAS[idioma(o.ficha.id)]` trae cómo saluda de día y de tarde, de qué charla y cómo presenta a su perro.
- **Quien camina** no es un rincón, es un recado: `gente/recados.js` explica cada campo en la cabecera. Con `lluvia:true` solo sale cuando llueve.

Si con esa gente se puede jugar, dale `prefiere:8` a su oficio: son los metros de ventaja que lleva al decidir quién aparece. Y pon `oficio:'…'` en la ficha del rato: al pulsar «Buscar» en el cuaderno, seguro que está.

## Un bicho

El saltamontes es el último que ha entrado y sirve de guía. Son cinco sitios:

1. **El cuerpo**, en `bichos/especies.js`: `crearCarne(nombre,{tubos,bolas,laminas,puas,mechones})` lo modela y `HACER` lo apunta. `carne.js` cuenta qué admite cada pieza.
2. **Dónde vive**: una línea en `SITIOS`, y en `TARDE`, `DIA` o `GRUPO` si solo sale a unas horas o va en compañía (`bichos/fauna.js`).
3. **Qué hace**: una función con su nombre en ese mismo archivo. `b.s` son sus articulaciones y `e.d`, a cuántos metros estás.
4. **El dibujo** del cuaderno en `BICHOS` y su nombre en `NOMBRES_BICHOS` (`dibujos.js`).
5. **La pista** en `PISTAS` y su hueco en la lámina (`familias/bichos.js`). Si canta, su sonido en `sonidos.js`.

Si no vive en un sitio sino por todas partes, como él, `bichos/saltamontes.js` enseña a repartirlo.

## Un perro

`perros/fichas.js` dice de quién es, en qué caravana vive, dónde le gusta que le rasquen, hasta dónde te sigue y cómo duerme. Su cuerpo (raza, manto, collar) está en `bichos/perro.js`. El saludo, las caricias, el paseo con correa y la colección salen solos. Para contar con alguno desde un juego: `M.perros.amigo(8)` da el que esté suelto cerca y `M.perros.presta()` pide a quien lo pasea que le quite la correa.

## La bici

Se conduce en `../conducir.js` (velocidad, salto, derrape, choques), la mueve quien la monta en `../jinete.js` y se dibuja en `../bici.js`. Cuando se baja, se queda en el mundo: `../bici-suelta.js`. El polvo, las huellas, las rayas de aire y la cámara están en `../bici-efectos.js`; los ruidos, en `../bici-ruidos.js` (sueltos) y `../bici-sonido.js` (los que duran).

**Un adorno**, en tres sitios:

1. `../bici-adornos.js`: una función que recibe la bici y devuelve `{mallas, tick(dt,s), golpe(v)}`. Con `pieza()` hereda la pintura; `s` trae la velocidad, el viento, hacia dónde cae lo que cuelga (`s.W`) y cuánto han girado las ruedas. Añádela a `ADORNOS`.
2. `familias/bici.js`: su nombre, la pista de cómo se gana y el dibujo a cera.
3. `bici.js`: su línea en `RETOS`. `mide(b,dt,lleva)` devuelve lo que lleva y `meta` es cuánto hace falta; con `guarda`, se acumula de un día a otro. En `SUENA`, a qué suena al colgarse.

Sale solo en el cuaderno, en la bici y en el tablero del taller, y se guarda con la partida.

**Una rampa** es una línea en `../rampas.js`: dónde, hacia dónde se sube, si va sobre ladrillos o sobre cajas y su color. Necesita unos veinte metros libres antes y quince después. Pone sus estacas, guarda su récord y clava la banderita; la gente que pasea la rodea.

`node prueba-bici.cjs` salta todas las rampas y gana todos los adornos jugando.

## Los recuerdos

Las chapas, los cinco tesoros, las dos piezas del cuento y la ballena de N5 están en `recuerdos/`. Ninguno flota ni brilla: cada cosa está puesta en su sitio a su manera y se coge según lo que es, según lo que pesa y según cómo llega a la mano.

**Una chapa** se coge sin parar. `CAZAS` dice cómo llega (por alto, con dos palmas, de cabeza, por la espalda…) y `GESTOS`, lo que se hace con ella según su dibujo. Cada una suena con la siguiente nota de `TONADA`; las 28 seguidas son la canción entera.

**Un tesoro** es una ficha: `{simbolo, texto, icono, monta, quieta, escena, quita}`. `monta` lo coloca, `quieta` lo mueve mientras espera (la brisa, la aguja de la radio) y `escena` devuelve los pasos de cogerlo. La más corta de leer es `tesoros/pato.js`.

```js
escena(K,M,o){return {x:o.x,z:o.z-.4,g:0,estorba:{x:o.x,z:o.z,r:.4},despeja:1.5,pasos:[
 {dur:.8,toma:(t,s)=>({ojo:[…],mira:[…],fov:s.alta?58:46}),            // desde dónde se mira; s.alta es en vertical
  hace:(t,dt,s)=>({agacha:.9*sv(t/.3),cara:{ceja:.8},mano:dos(.15,.5,.4)})}, // qué hace el cuerpo
 {pide:'toca',hasta:(t,s)=>s.veces>2,toca:s=>{…}},                       // toca, manten o desliza: espera a quien juega
 {dur:.6,entra(s){s.coge(o.h,o.g.position)}}                             // desde aquí ya es suyo
]}}
```

| Lo que ya está hecho | |
|---|---|
| **Andar hasta él** | El primer paso va solo: se acerca rodeando lo que diga `estorba` y corta de plano si la cámara quedaba al otro lado. |
| **La cosa en las manos** | `crearCarga(K,M,o)` la lleva con su peso; `alSaco(K,M,o,carga)` es el paso de meterla en la mochila. |
| **Que nada flote** | `bulto(K,x,z,alto)` levanta un montoncito con el mismo suelo, y `pisoVisto(K,x,z)` da la altura a la que se ve, que no siempre es la que se pisa. |
| **Correa, pato, radio** | `correa.js` cuelga con su peso, `hinchable.js` se infla de verdad y `dial.js` son las emisoras: añadir una es una línea en `EMISORAS`. |
| **Una foto de papel** | `retrata(K,{ojo,mira})` (`revelado.js`) saca una con su grano y su fecha. |
| **Un sonido que dura** | `M.suena(id,{vol})` devuelve `{pon(vol,agudos),corta()}` y `M.oido({x,y,z})`, cómo se oye algo desde aquí. |
| **Los de alrededor** | `M.gentio.jalea({x,z},13,{gesto:['viva','aplaude'],dice:'¡Olé!'})`. |
| **Quieta de verdad** | `firme:1` en el cuerpo quita el vaivén de estar de pie, para colgarse o apoyar la mano justo en un punto. |

Si se deja a medias, vuelve a su sitio; si ya era suyo (`s.coge`), se lo lleva. Lo que se devuelve en `cara` admite ceja, contenta, aprieta, pasma, risa, hincha, sesga, tuerce, bizca, bosteza y saca.

**La ballena de N5** (`mural/`) es una tabla con 28 agujeros. `dibujo.js` tiene todo lo que hay pintado: para cambiarla por otra cosa se toca solo ese archivo, con el contorno por donde van las chapas y los mismos lápices del cuaderno. Cada chapa clavada pinta el trozo que le cae más cerca. `clavar.js` es la escena y el final; `chorro.js`, el agua; `miniatura.js`, la que se ve en el cuaderno.

**La urraca** va de chapa en chapa y se posa en la tabla cuando no queda ninguna cerca. `zona.chapa` y `zona.percha`, en `bichos/fauna.js`, sirven para llevarla a cualquier otra cosa que reluzca.

Para pedirle a un vecino que se acerque un momento, aunque esté esperando con su plan: `const suelta=M.prestar(i)` y, al acabar, `suelta?.()`.

## El mar

`oleaje.js` es la única fuente: de ahí salen las olas que se dibujan, las que mojan la arena y las que mueven a quien nada. No se copia ningún número en otro sitio.

| Para… | |
|---|---|
| **Saber** | `M.mar.altura(x,z)`, la superficie ahora mismo · `M.mar.hondo(x,z)`, lo que cubre · `M.mar.falta(x,z)`, segundos hasta la próxima cresta · `M.mar.orilla` |
| **Mojar** | `M.mar.chapuzon(x,z,k)` · `M.mar.gotas(x,z,k,n,rumbo,abre)` · `M.mar.onda(x,z,radio,vel,dura,fuerza,corona)` |
| **La ola grande** | `M.mar.grande(x,z,{alto,tras})` la pide y devuelve los segundos que tarda en llegar ahí |
| **Entrar y salir** | `M.mar.entra(o,{puntos,fuerza})` y `M.mar.sale(o)`: hace las salpicaduras de lo que se le diga mientras esté dentro |
| **Empaparse** | `calar(o,a,T,lado)` (`mar/calado.js`) añade a cualquier pose el susto, taparse y sacudirse como un perro |

Los que se bañan son gente de fondo con oficio (`gente/oficios/mar.js`): `olas`, `salpica`, `remojo`, `indeciso`, `flotando`, `muerto`, `pato`, `pino` y `largos`. Se colocan en `estampas/mar.js` diciendo a cuántos metros de la orilla: hasta 1 cubre las rodillas, a 1,7 la cintura y desde 2,8 el pecho.

Los juegos dentro del agua están en `mar/`: `guerra.js` y `colchoneta.js`, cada uno un motor, y `index.js` les pone el botón. Dos cosas que hay que saber:

- `M.cuerpo({hacePie:true,…})` deja a quien juega de pie en el agua, en vez de nadando.
- Mientras hay un motor abierto, la gente de fondo se calla. Quien participa va en `dos:[…]` y sí habla.

En la piscina es lo mismo: `M.mar` sabe si hay vaso debajo (`M.mar.vaso(x,z)`) y responde con el agua de esa piscina. Las tumbonas, las toallas, el césped, la solera y el seto están en `../recinto.js`, sacados del vuelo de 2005; la gente se tumba en las que ya hay.

## Plantas y suelo

Todo lo verde comparte hoja, viento y sombra. Se planta con un macizo, en metros:

```js
const jardin=macizo()                                   // ../macizos.js
jardin.seto(x,z,u,v,1.4,.9,{y})                         // tramo recortado de un punto a otro: alto y grueso
jardin.arbusto(x,z,2,1.3)                               // grande y redondo
jardin.mata(x,z,.7,.4,VERDES.claro[0],{flores:15,petalos:LANTANA})
jardin.palma({x,y,z,clase:'datilera',alto:4,s:1})       // washingtonia, datilera, palmito, abanico
jardin.yuca(x,y,z,.4,{lirio:true}); jardin.hierba(x,z,.25)
jardin.plantar(scene,formas,'Mi jardín')                // una sola vez, al final
```

- **La hierba que se pisa** es una alfombra que va con la cámara: `../prado.js` (alta y seca, la de levante) y `../cesped.js` (corta y regada, la de la piscina). Las dos comparten la huella. Para sembrar otra, se apunta su trozo en `userData.prado.zonas`.
- **El trazado sale de la foto.** `node trazado/prado.mjs` saca del vuelo dónde había hierba seca y `node trazado/arbolado.mjs`, el pie de cada árbol. `trazado/pinar.mjs` hace lo mismo con el pinar.
- **Lo que suena al pisar** lo decide `material()`, en `../efectos.js`.

## Que nada dé un tirón

Lo que se ve por primera vez obliga a la tarjeta gráfica a compilar su material, y eso cuesta hasta 70 ms. `../precalentar.js` lo hace antes, poco a poco: basta con que el objeto esté en la escena, aunque sea invisible. Si algo se dibuja fuera de pantalla (una miniatura, un reflejo), que sea en el mismo formato que el lienzo; si no, se compila todo otra vez.

Y lo que se quita de la escena sigue ocupando sitio en la tarjeta gráfica hasta que se suelta. Lo que se repite (una sombra, una huella, un pliego de periódico) comparte siempre la misma geometría y el mismo material, y con `M.prop` ya es así. Lo que se hace a propósito para un rato y no va a volver se suelta con `dispose()` al quitarlo.

## Dibujar

Un dibujo es una función que recibe la mano: `d=>d.forma(trazo,color).linea(trazo).ovalo(x,y,a,b,color).punto(x,y,r)`. Sale a lápiz y se colorea a ceras sin hacer nada más. Los trazos van **en un solo texto y con órdenes absolutas en mayúscula** (`M L H V Q C Z`). Hay piezas hechas en `fondos.js` (pinos, mar, tienda, caravana…), `dibujos.js` (bichos, conchas, trastos y sitios) y `monigotes.js`: `monigote(d, vecino o 'yo', {x,y,h,mi,md,cara})` dibuja a cualquiera con su ropa y su pelo. Para escribir dentro del dibujo, `rotulo(d,texto,{x,y,k})` (`letras.js`), que es letra de cuaderno, trazo a trazo.

## La caja de herramientas (`M`)

| Para… | |
|---|---|
| **Botones** | `M.sitio({x,z,r,texto,icono,permite,usa,altura,prio})`, y `.quitar()` al acabar. Gana la `prio` más baja; con `delante:true` solo si se le está mirando. |
| **Tiempo** | `M.luego(s,f)` · `M.anima(dur,(u,dt,t)=>{…},alAcabar)` |
| **Objetos** | `M.prop(nombre,({sumar,caja,tubo,bola,aro})=>…)` · `M.poner(o,x,z)` · `M.quitar(o)` · `M.vuela(o,meta,{dur,alto})` · `M.mano(quien,0 o 1)` · `M.cabezaDe(i)` |
| **Vecinos** | `M.ir(i,x,z,o)` · `M.mandar(i,orden)` · `M.plantar(i,x,z)` · `M.tomar(r,ids)` y `M.devolver(r,ids)` · `M.libre(i)` · `M.gesto(i,'risa')` · `M.humor` · `M.pose(i,…)` |
| **Corro** | `M.corro({x,z},r)`, los vecinos de cerca lo celebran · `M.mirad({x,y,z},{s,r,gesto,menos})`, todo el que ande por allí se para, se vuelve y lo mira |
| **Hablar** | `M.dice(quien,texto)` · `M.hablan()` dice cuántos bocadillos hay abiertos, por si es mejor callar · `M.conversa(b,frases,alAcabar)` · `M.aguanta(s)` deja quieto el plano de la charla unos segundos más, para que se vea lo que se dan |
| **Quien juega** | `M.cuerpo({agacha,inclina,giro,cara,mano…})` y `M.cuerpo(null)` · `M.mirar(x,z)` · `M.paso(v)` · `M.absorto=true` con las manos ocupadas |
| **Cámara** | `M.encuadre({x,z,y,giro,dist,fov,dt})` · `M.camara([ojo],[mira],{fov,dt})` · `M.despejado(x,z,rumbo,dist)` busca un lado sin nada delante |
| **Gusto** | `M.sonar(id,{x,z,tono,fuerza})` · `M.motas(q,{n,color,vel…})` (con `forma:'aguja'` o `'trozo'` caen girando) · `M.golpe(k)` · `M.camaraLenta(f,s)` · `new M.Bote()` (muelle) |
| **Cielo** | `M.tiempo.pon({nublo,lluvia,arco},segundos)` · `K.anochecer(true)` · `M.cierraNoche({x,z})` · `M.alumbra(k,color)` |
| **Amigos** | `M.perros.amigo(20)` da el perro conocido más cercano · `M.hamacas.libre(20)`, una hamaca vacía |
| **Sitio** | `M.choca` · `M.suelo(x,z)` · `M.seVe(x,z,alto)` · `M.enPantalla(x,z)` · `M.dist(p)` · `M.claro(x,z,r)`, un corro llano y sin nada · `M.recto(x0,z0,x,z)`, si se llega andando en línea recta |
| **Premios** | `M.premio(n)` da sobres de cromos · `M.halla(coleccion,pieza)` |

Si hace falta un juego con mandos propios (tirar, tocar palmas, jugar al ping-pong), se escribe un motor `{abrir,cerrar,encuadrar,tecla}`, se abre con `K.motor(motor)` y se acaba con `K.soltar()`. `crearEscena` (`escena.js`) ya trae ratón, dedo, teclas y botón de salir.

## Reglas de la casa

- **Se recoge todo** en `acabar`, `acaba` y `limpiar`: objetos, botones, gestos y vecinos.
- **Lo que se da, pasa de mano en mano.** Si un plan empieza con un objeto, quien lo propone ya lo tiene mientras espera (`fondo`, con `siempre:true`) y se ve cómo cambia de manos: la cartera de `correo.js`, el tarro de `luciernagas.js` y el rastro de `petanca.js`.
- **Nada de premios iguales.** Cada cosa se coge y se celebra según lo que es.
- **Poco texto.** Frases de hasta 64 letras y nada que explique lo que ya se ve.
- **Con teclado y con el dedo**, y en vertical: `K.tactil`, `K.camera.aspect<1`.
- **Los paseos, libres.** Un sólido en el camino de un vecino lo deja ahí parado; `npm run vivo` dice a quién y dónde.
- **De cerca, se transparenta.** Lo que lleve una persona o un animal pasa por `deshace` (`../luz-personas.js`), para que no tape la cámara cuando se le echa encima. `M.prop` ya lo trae; un material propio, con `material.onBeforeCompile=deshace`.
- **Sin sorteos en `model.js`.** El mundo sale siempre igual porque sus sorteos van en orden: lo nuevo se construye en `preparar`.

## Comprobarlo

- `test.vivo.repasa()` en la consola (con `test.html`) repasa todas las fichas y dice en claro qué falta: un pictograma o un gesto que no existe, un texto largo, un puesto con algo en medio, un acorde mal escrito.
- `npm run vivo` pasa cada ficha de punta a punta. Con `-- --tactil`, en tamaño de móvil. Con `-- --parte=ejemplo`, solo la plantilla.
- Si una ficha falla jugando, el juego no se para: se retira esa y sigue lo demás. En las pruebas sí salta el error.
