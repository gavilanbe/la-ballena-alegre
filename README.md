# La Ballena Alegre · Hasta Navidad

[**Jugar en el navegador**](https://gavilanbe.github.io/la-ballena-alegre/) · [Cartucho de gavilanbe 64](https://gavilanbe.github.io/#la-ballena-alegre) · [Plano del camping](https://gavilanbe.github.io/la-ballena-alegre/plano.html) · [Radio Ballena](https://gavilanbe.github.io/la-ballena-alegre/radio.html)

## Un verano con cosas que hacer

El **cuaderno** está en el menú (**Esc**, o el cartel de arriba en el móvil). Cada plan es un dibujo a lápiz que se colorea a ceras cuando lo cumples.

- **Trece planes** que piden los vecinos: tirar latas a piñazos, repartir el correo, colgar farolillos, la rayuela, el escondite, un castillo en la orilla, llevar hielo por la sombra, ganarse al gato Percebe, la petanca, la liga de ping-pong… El último es la despedida, con conga y foto de grupo.
- **Catorce ratos** que pasan solos si andas cerca: una pelota que llega a tus pies, una gaviota ladrona, una emboscada de globos de agua, la cometa que se vuela, la siesta en la hamaca o una tormenta con su arcoíris.
- **Cinco colecciones**: bichos en foto, conchas, perros, saludos en nueve idiomas y los buenos ratos. Y sobres de cromos.
- **Las chapas y los cinco tesoros** están puestos en su sitio y cada uno se coge a su manera. Las 28 chapas se clavan en la ballena de N5.

El ping-pong es de verdad: la pala va donde la llevas y pega como la mueves, con el ratón, el dedo o el teclado. Los botes, el efecto y la red los calcula `vivo/pong/`.

Todo son fichas sueltas en `vivo/`. Para añadir un plan, un rato, un bicho, un perro o un idioma, sigue [vivo/COMO-ANADIR.md](vivo/COMO-ANADIR.md): hay una plantilla y las pruebas la recorren sin escribir nada. Pruebas con `npm run vivo`.

## La gente

Al empezar llegas en coche y te haces el personaje: cara por partes, cuerpo, pelo, ropa, voz y seis caracteres con andares propios. También puedes jugar con Anahí.

Los 24 vecinos, Mar y el personal tienen el cuerpo, la cara y la ropa del mismo nivel que ella. Cargan el peso al andar, se entretienen a su manera y cambian de humor. Alrededor hay gente de vacaciones en la playa, el mar, la piscina, las parcelas y las hamacas, que saluda en su idioma. Solo existe cerca de quien juega; de lejos son siluetas (`vivo/gente/`).

Los seis perros viven en su parcela, salen a saludar, se dejan acariciar y pasean con correa (`vivo/perros/`).

Los vecinos, sus planes y sus perros son ficción de juego.

## El prado y la piscina, leídos del vuelo

Entre las piscinas y las casetas de levante había un prado seco con sus caravanas. `trazado/prado.mjs` y `trazado/arbolado.mjs` sacan de la fotografía de julio de 2005 dónde había hierba y el pie de cada árbol. `prado.js` la planta alrededor de la cámara: se aplasta al pisarla y deja senda.

La piscina sigue la misma foto: la solera curva, el césped regado con sus toallas, las tres islas con palmeras, el seto del sur y de levante, la caseta y el aparcamiento de fuera. El contorno está en `recinto.js`; el césped, en `cesped.js`; las plantas, en `jardines-piscina.js`. Las especies, las alturas y el uso de la caseta como puesto de socorro son una interpretación.

## Siete recuerdos del camping

[Self-service](https://gavilanbe.github.io/la-ballena-alegre/#self) · [Supermercado](https://gavilanbe.github.io/la-ballena-alegre/#super) · [La casa del loco](https://gavilanbe.github.io/la-ballena-alegre/#casadelloco) · [El bar de la plaza](https://gavilanbe.github.io/la-ballena-alegre/#barplaza) · [El tocón](https://gavilanbe.github.io/la-ballena-alegre/#tocon) · [El pizzero](https://gavilanbe.github.io/la-ballena-alegre/#pizzeria) · Escondite en [los lavabos](https://gavilanbe.github.io/la-ballena-alegre/#lugar=25) y en [el parque](https://gavilanbe.github.io/la-ballena-alegre/#lugar=23)

En todos se juega con **Espacio** o con un dedo: un toque hace lo que toca y mantener hace más. **Esc** o la flecha de arriba salen en cualquier momento.

- **El self-service**. De la pila de bandejas mojadas al carro de recoger: mantel, cubiertos, la bandeja por el raíl, raciones más o menos generosas, el grifo de los refrescos, la caja y una mesa donde comérselo.
- **El supermercado**. El género se coge del estante con la mano y pesa en la cesta. Hay báscula, un arcón con vaho donde se dibuja con el dedo, charcutería, una torre de latas que no conviene tocar y una ballenita de moneda en la puerta.
- **La casa del loco**. Es el edificio de mahones. Por detrás está hueca, con una verja, su cadena y su candado bajo una losa fina. Se puede llamar al timbre, sacudir la verja, tirar una piedrecita y asomarse. La pandilla tiene un reto.
- **El escondite**. Se cuenta con los ojos tapados, aunque se puede mirar entre los dedos, o se busca sitio y se aguanta la risa. Acaba en carrera hasta la pared.
- **El tocón** tiene su cuadrado de tierra sin baldosas. En cuclillas, con un palito, lo que dibujas se queda en la partida.
- **El bar de la plaza** está a la izquierda del tocón. Ayuda a subir la persiana y ya se queda abierto: barra con taburetes que giran, bebidas, bravas, dominó y terraza.
- **El pizzero**. Tito hace la pizza contigo y a veces te regala masa. Se amasa, se estira, se lanza, se pone en la cara, se le da forma y se hornea.

La verja con candado y el hueco de detrás, el cuadrado de tierra, el bar abierto y la masa del pizzero salen del recuerdo de un campista; el resto de lo que hay dentro es inventado. La [foto 96](https://www.flickr.com/photos/oele/387181581/) enseña la plaza y el frente del bar.

El código está en `self/`, `super/`, `pizza/`, `vivo/barplaza/`, `vivo/escondite/` y `vivo/loco/`. `tacto.js` reúne el vapor, los líquidos y los bocados que comparten todos. Se prueban con `npm test`, `npm run super`, `npm run loco`, `npm run escondite`, `npm run barplaza` y `npm run pizzeria`. `npm run descuidos` repite lo que pasa al irse a destiempo, insistir donde no toca o cambiar de verano.

## Las pistas del pinar · 6.40.0

[Petanca](https://gavilanbe.github.io/la-ballena-alegre/#petanca) · [Tenis](https://gavilanbe.github.io/la-ballena-alegre/#tenis) · [Plano de la zona](https://gavilanbe.github.io/la-ballena-alegre/plano.html#petanca)

Un campista recuerda varias pistas juntas a la derecha del tenis. El vuelo de julio de 2005 permite situar las dos pistas de tenis y el claro junto al acceso. Los árboles ocultan parte del terreno. Las tres calles de petanca, sus medidas, los marcadores y los retos son decisiones de la reconstrucción.

- **Petanca**. Acércate a uno de los aros. Tienes tres bolas para acercarte al boliche rojo. Regula la dirección con ← y → y la fuerza con ↑ y ↓. Mantén Mayús para afinar. La distancia se vuelve a medir después de cada choque.
- **Tenis**. Entrena en cualquiera de las dos pistas. Apunta al círculo grande con ← y →, recibe y pulsa de nuevo cuando la aguja entre en el verde. Tienes seis pelotas.
- Usa los controles de pantalla o E. Esc sale de la partida. Las mejores marcas se guardan en este navegador. Pruebas con `npm run pistas`.

## El paseo de la fuente · 6.39.0

Desde N5, pasa la fuente y sigue el asfalto. Encontrarás la ventanilla de **PIZZAS**, el tablón de **Animación** y la puerta de **Recepción** en ese orden. En el tablón puedes elegir una actividad para localizarla en el plano.

Hay cinco fuentes de hierro. Acércate a una y pulsa **E** o toca **Beber de la fuente**. Anahí aprieta el botón, junta las manos bajo el caño y bebe. Pulsa otra vez para tomar **Otro trago**. Si echas a andar, el grifo se cierra solo.

La columna, la bandeja y el dado de N5 siguen la [foto 190](https://www.flickr.com/photos/oele/387190498/). Las losas y el giro de las demás parten de las fotos [108](https://www.flickr.com/photos/oele/387182681/), [84](https://www.flickr.com/photos/oele/387180455/) y [157](https://www.flickr.com/photos/oele/387187647/). Las medidas son aproximadas y el sitio exacto de las de Poniente, Levante y los bungalós es una estimación. Pruebas con `npm run fuente`.

## El suelo y la pinaza

`suelo.js` dibuja los materiales (árido del asfalto, grava, acículas) y calcula un mapa de grosor de pinaza a medio metro: crece bajo las copas de `forest`, clarea en las calles y se amontona en sus orillas. El sombreado del terreno en `mundo.js` y los pies de Anahí leen ese mismo mapa.

`pinaza.js` lleva el grosor alrededor de Anahí en celdas de 10 cm. Mantener **X** (o el botón de la pierna) empuja lo que encuentra el pie, el montón se desmorona al pasar de su talud y la cantidad se conserva. Los surcos duran la visita.

`cabana.js` levanta hasta tres cabañas donde la capa es gruesa y caben los palos. Se cubren con la pinaza que se arrastra contra ellos, se puede entrar y quedan en la partida (`cabanas`). Prueba: `npm run pinaza`.

## Pitas, piñas y piñones

`crasas.js` modela las pitas de las fotos 77, 83, 163 y 164 (azuladas y de canto amarillo) y unas chumberas que son licencia nuestra; también las matas de los aseos, las piñas, los cantos y los piñones. Todas comparten un material que pinta cada pieza según el atributo `piel`.

`pinones.js` reparte las piñas y las piedras planas, deja caer una piña de vez en cuando y lleva las dos faenas: sacudir la piña y partir los piñones. El golpe depende de la altura del canto (`BUENO`): bajo no parte, alto chafa. Se guardan los que se llevan y los comidos (`pinones`). Prueba: `npm run pinones`.

## El arbolado

Los pinos piñoneros se han rehecho a partir de las fotos de 2005. Tienen el tronco torcido y abierto en ramas, muñones secos, corteza de placas y una copa en cúpula hecha de borlas de acículas. Hay seis modelos de pino, dos árboles de hoja ancha y un sauce.

- **Dónde están**. Cada pie sigue en su sitio de la ortofoto, con la altura y el vuelo que ya tenía. El parque de Levante usa los mismos pinos.
- **La sombra** repite el contorno de las agujas y deja pasar claros de sol. Las puntas se mueven con la brisa.
- **Las especies** de hoja ancha y la forma de cada copa son una interpretación.

Los setos y las matas usan el mismo follaje. Los setos van recortados, con el corte recto y las hojas tiernas arriba, como en las fotos de las calles. Su trazado y su altura no cambian.

Los modelos, sus texturas y sus materiales están en `arboles.js` y se generan al cargar. Lejos de la cámara cada árbol pasa a una versión más ligera.

## Los seis aseos

[Lavabo](https://gavilanbe.github.io/la-ballena-alegre/#aseos=lavabo) · [Pila](https://gavilanbe.github.io/la-ballena-alegre/#aseos=pila) · [Ducha](https://gavilanbe.github.io/la-ballena-alegre/#aseos=ducha) · [Váter](https://gavilanbe.github.io/la-ballena-alegre/#aseos=vater) · [Fachada](https://gavilanbe.github.io/la-ballena-alegre/#aseos)

Funcionan los 54 lavabos, las 154 pilas, las 84 duchas y los 51 váteres. Acércate a uno y pulsa **E** o toca el botón. Si echas a andar, el agua se cierra sola.

- **Lavabos y pilas**. Anahí se lava las manos con jabón. Mientras se las frota puedes pulsar otra vez para **Hacer una pompa**.
- **Duchas**. Se pone el bañador, prueba el agua y se enjabona el pelo. En ese momento puedes pedirle que se ponga a **Cantar**.
- **Váteres**. Dobla un barquito de papel, lo bota y tira de la cadena. Pulsa otra vez para hacer **Otro barquito**.

Los azulejos, las bandas marrones, los espejos y las pilas siguen las fotos [76](https://www.flickr.com/photos/oele/387179504/) y [77](https://www.flickr.com/photos/oele/387179588/). La ducha parte de la [121](https://www.flickr.com/photos/oele/387183919/) y el suelo naranja de Levante, de la [122](https://www.flickr.com/photos/oele/387184026/). El reparto de las cabinas, las jaboneras, los bancos y las cisternas altas con cadena son decisiones de la reconstrucción. Pruebas con `npm run lavabos`.

## Anahí, esculpida de nuevo

[Retrato junto a la torre](https://gavilanbe.github.io/la-ballena-alegre/#anahi)

Sigue siendo ella, con el flequillo, las rayas, la mochila y las zapatillas rojas. Ahora tiene un cuerpo de una sola pieza, manos con dedos, una cara con volumen y una melena de mechones que se mueve con ella.

- **Al moverse** dobla la espalda y ladea la cadera. El pelo, los tirantes y la mochila llegan un poco después que el cuerpo.
- **Si la dejas quieta** se entretiene sola. Vuelve a la postura normal en cuanto echas a andar.
- **La ropa** es la camiseta marinera, la blusa bordada, el sombrero de paja y el traje de baño con gafas y moño. Las miniaturas de **Ropa** son esas mismas prendas.

La figura se esculpe por código en `escultura/` y se guarda en `anahi.bin`. Para rehacerla ejecuta `node escultura/esculpir.mjs` y después `npm run dev`. Si cambia su aspecto, vuelve a generar las láminas con `node hornear-ui.cjs` y `node hornear-llegada.cjs`. Pruebas con `npm run ropa`, `npm run caras`, `npm run manos` y `npm run zancada`.

## Rumbo al camping · 6.38.0

Anahí recibe a los viajeros junto a la torre y la tablilla de N5. La furgoneta avanza a medida que se prepara el juego. La postal se cierra al dibujarse la primera escena y respeta la opción de reducir movimiento.

La isla es una miniatura ilustrativa de la llegada. Combina edificios y objetos del juego a escalas distintas. Para consultar la ubicación de cada lugar, abre el plano con **M**.

La prueba `npm run llegada` interrumpe la descarga, comprueba siete formatos, simula un fallo de WebGL y vuelve a entrar con controles táctiles. Las láminas ya van incluidas en el proyecto. Para regenerarlas instala `sharp` aparte, define `CHROME_BIN` y ejecuta `node hornear-llegada.cjs`.

En la web el vuelo de julio se descarga al consultarlo en el plano o en la ficha de Jonás. El juego sin conexión conserva la foto en el propio HTML.

## Los bolsillos de Anahí · 6.37.0

Pulsa **J** para abrir la cinta. En la columna de placas están también el plano, el álbum, las chapas, las rutas y la ropa. Funcionan **1–5** y **M**. En móvil, toca el cartel de arriba y elige una placa.

En **Ropa** gira a Anahí con el dedo, el ratón o las flechas. El probador combina la camiseta de rayas, la blusa y el sombrero. Las gafas cambian al bañador. **Deshacer** recupera el conjunto que llevabas al entrar. **T** sigue siendo el cambio rápido. En **Retrato** hay diez expresiones.

El plano muestra los 47 sitios de la reconstrucción. Filtra por actividad o guarda lugares con el corazón de cada foto. La distancia es en línea recta. La línea discontinua sigue la red de calles disponible y puede terminar antes de llegar al destino. Amplía con dos dedos o la rueda. La brújula vuelve a Anahí.

Para las pruebas usa `npm run interfaces`. Las cuatro láminas WebP van incluidas en el juego. Solo para regenerarlas hace falta instalar `sharp` aparte, definir `CHROME_BIN` y ejecutar `node hornear-ui.cjs`, `npm run dev` y `node postales-ui.cjs`.

[**Bar de Poniente**](https://gavilanbe.github.io/la-ballena-alegre/#bar) · Desde la terraza del parque entra por la cristalera y usa **E** o toca **Pedir en la barra**. La camarera sirve granizado de limón, zumo y polos. También puedes sentarte en la barra, en las mesas interiores y bajo los toldos.

La [barra de la foto 185](https://www.flickr.com/photos/oele/387190125/), la [vista desde el bar](https://www.flickr.com/photos/oele/387190213/) y el [detalle de las sillas](https://www.flickr.com/photos/oele/387189347/) orientan el mobiliario y el color. Las distancias son aproximadas. La carta y el servicio son recreaciones para el juego. El self-service conserva su entrada independiente en la calle de los contenedores.

[**Detrás del escenario**](https://gavilanbe.github.io/la-ballena-alegre/#trasera) · Rodea la tarima por el camino de tierra y baja junto al murete blanco. Usa **E** o toca la acción en pantalla para bajar, llamar a la puerta y volver a subir.

La [foto 96 de 2005](https://www.flickr.com/photos/oele/387181581/) orienta la forma de la caseta y el murete. La escalera blanca y la puerta parten de un recuerdo de campista. El número de peldaños, la profundidad y los materiales del rellano son aproximados. La puerta queda cerrada.

[**Caravana verde de N5**](https://gavilanbe.github.io/la-ballena-alegre/#caravana) · [**Avance y desayuno**](https://gavilanbe.github.io/la-ballena-alegre/#avance) · [**Tienda de campaña**](https://gavilanbe.github.io/la-ballena-alegre/#tienda)

Acércate a la puerta o a la cremallera. Puedes entrar andando, pulsar **E** o tocar la acción en pantalla. Una vez dentro, gira la vista para ver el interior. En el avance, acércate a una silla y usa **E** para sentarte y levantarte.

Al ampliar el [plano de N5](https://gavilanbe.github.io/la-ballena-alegre/plano.html#n5), pulsa sobre una caravana o una tienda para visitar su entrada. Las marcas naranjas señalan el frente. Las 254 caravanas y autocaravanas y las 32 tiendas corresponden al modelo jugable. La orientación de algunos avances y los interiores son interpretaciones de época.

`npm run acampada` comprueba los recorridos, el paso a pie, las sillas y el uso de los controles de escritorio y táctiles.

[**Bungalós de la piscina**](https://gavilanbe.github.io/la-ballena-alegre/#bungalos) · [**Fila del pinar**](https://gavilanbe.github.io/la-ballena-alegre/#bungalos-pinar) · [**Campitel**](https://gavilanbe.github.io/la-ballena-alegre/#campitel) · [**Sport**](https://gavilanbe.github.io/la-ballena-alegre/#sport)

Los porches de la primera fila miran a la calle de las piscinas. Los de detrás dan al camino de tierra del pinar. Puedes entrar a pie o pulsar **E** junto a la puerta. Acércate a un banco para descansar. En el [plano del vuelo de 2005](https://gavilanbe.github.io/la-ballena-alegre/plano.html#bungalos) toca un tejado y elige «Ir a esta puerta».

El sentido de las dos filas procede del recuerdo de un campista. La foto y el plano de cada tipo de alojamiento se consultan desde su ficha. La asignación de los modelos a cada parcela, sus medidas y el mobiliario son aproximados.

[**La casa del loco**](https://gavilanbe.github.io/la-ballena-alegre/#casadelloco) · [**Los almacenes**](https://gavilanbe.github.io/la-ballena-alegre/#almacenes)

Sigue la calle del súper hasta el lavacoches. Pasa las cinco bóvedas y adéntrate en el pinar. El edificio de mahones a medio hacer es la casa del loco. Pulsa **E** delante o toca su nombre para abrir la ficha y comparar las fotos; lo bueno está por detrás.

La [foto 152](https://www.flickr.com/photos/oele/387187145/) muestra los bajos blancos con celosías y la planta de ladrillo sin terminar. Su situación entre los pinos es aproximada y se desconoce su uso. El portón de madera junto al lavacoches se ve en [otra foto](https://www.flickr.com/photos/oele/387178883/). Las cinco bóvedas siguen las figuras 24 y 86 del [estudio de Ariana Luna Martich](https://dau.url.edu/bitstream/handle/20.500.14342/2714/Luna-Martich-MPIA.pdf?isAllowed=y&sequence=5#page=63).

[**Ir a la pizzería**](https://gavilanbe.github.io/la-ballena-alegre/#pizzeria) · [Ver el recorrido en el plano](https://gavilanbe.github.io/la-ballena-alegre/plano.html#pizzeria)

La parada 41 del plano te deja delante de **PIZZAS**, junto a Animación. Pulsa **E** o toca **Pedir una pizza**, señala una de las tres del mostrador y hazla con Tito: los puñados, la pala y el punto del horno los pones tú. Con **I** puedes consultar las fuentes.

El orden de los locales en el paseo procede del recuerdo de un campista. El plano de 2001 señala Animación con el 2. La foto de la web del camping muestra el puesto en servicio. Las dimensiones son aproximadas y la carta se ha inventado para el juego.

[**Ir al lavacoches**](https://gavilanbe.github.io/la-ballena-alegre/#lavacoches)

Desde N5, vuelve hacia recepción y gira por la calle del supermercado. Al fondo de la calle, a la derecha, verás los dos coches rojos. Pulsa **E** o toca el botón para lavar cada coche. Con **I** puedes consultar la ficha del lugar.

La guía de hacia 1990 y el panel de recepción de 2005 orientan la ubicación. Los rótulos y las mangueras siguen una fotografía de la web del camping. La orientación y las dimensiones son estimaciones, ya que las copas tapan el suelo en el vuelo de julio.

[**Ir a la discoteca Jonás**](https://gavilanbe.github.io/la-ballena-alegre/#jonas)

La guía de 2001 coloca la discoteca al fondo de la zona comercial, después de los juegos y billares. Desde el jardín, pasa entre los recreativos y el locutorio. Pulsa **I** junto a la puerta o **E** frente al mural para comparar el recorrido con la guía y el vuelo del 3 de julio de 2005. Las dos cubiertas plegadas, la franja verde, los jardines con setos y la explanada con mesas están calcados de ese vuelo. La puerta, los muros y el mobiliario son interpretaciones. En el interior de Jonás puedes bailar y descansar junto a la pista.

[**El patio detrás del súper**](https://gavilanbe.github.io/la-ballena-alegre/#patio) · [Recreativos](https://gavilanbe.github.io/la-ballena-alegre/#juegos) · [Billar](https://gavilanbe.github.io/la-ballena-alegre/#billar) · [Locutorio](https://gavilanbe.github.io/la-ballena-alegre/#locutorio) · [Teléfono](https://gavilanbe.github.io/la-ballena-alegre/#telefono)

Pulsa **I** en el patio para ver el plano de los porches. La figura 60 del estudio de Luna Martich orienta la planta histórica y la foto 147 reúne los futbolines con las motos y las máquinas. El plano de 2001 pone seguidos la discoteca, los juegos, los billares y la farmacia. No señala el locutorio: su sitio es una deducción. La llamada y el taller de dibujo son actividades ficticias sin conexión externa.

[**Hacer la compra con Anahí**](https://gavilanbe.github.io/la-ballena-alegre/#super) · [El supermercado antes y ahora](https://gavilanbe.github.io/la-ballena-alegre/supermercado.html)

Usa **E** o toca el botón para entrar y comprar. En cada sección ves el género de verdad: tócalo (o **1**, **2**, **3**) y cae en la cesta; **E** lleva a lo siguiente de la lista. En la caja pasas cada cosa por el lector con **Espacio** y pagas con monedas, o con un billete. **H** abre la lista. El género está en `genero.js`, el estante y la caja en `compra3d.js`, la tienda en `colmado.js`, los envases y sus etiquetas en `envases.js` y la esquina de fuera en `rincon.js`; se prueban con `node prueba-mercado.cjs`. Las fotos 148 y 149 orientan las cajas y el horario. Los precios, los recados y los pasillos sin documentar son una recreación.

![Anahí saluda junto a la torre del camping](portada.jpg)

Viladecans, julio de 2005. Anahí y Mar quieren guardar cinco sonidos del verano en una cinta. Busca la bici, cruza el pinar y llega al escenario para escuchar qué habéis grabado.

[**Conocer a Anahí junto a la torre**](https://gavilanbe.github.io/la-ballena-alegre/#anahi) · Abre **Ropa** para cambiar la camiseta de rayas por la blusa marfil o elegir el sombrero de paja. En **Retrato** tienes los diez gestos en una tira. Con **H** pasas de uno a otro.

[**Jugar en el parque**](https://gavilanbe.github.io/la-ballena-alegre/#parque) · En los columpios y los muelles, mantén **Espacio** cuando el balanceo va hacia delante: la altura se gana. Con **E** saltas del columpio y un banderín guarda tu mejor marca. Los toboganes se bajan sentada, con las manos arriba o de cabeza (**E**), y también se suben por la rampa. En la bola se trepa, se mira la plaza desde arriba, se baja por el palo o te cuelgas boca abajo. **Esc** para bajar. La física vive en `juegos-parque.js` y se prueba con `node prueba-actividades.cjs`.

[**Las piscinas**](https://gavilanbe.github.io/la-ballena-alegre/#piscina) · Los vasos tienen fondo y el agua es transparente. Desde el borde, mantén **Espacio** y suelta arriba para la bomba; en el aire, **Espacio** da volteretas (mal medidas, planchazo) y **E** es de cabeza. En la grande se bucea a por cinco aros antes de quedarse sin aire. El tobogán azul se baja sentada o de cabeza, la ballena hinchable se rema en la piscina de la isla y el jacuzzi burbujea. El agua está en `agua-piscina.js`, los juegos en `juegos-agua.js` y se prueban con `node prueba-piscina.cjs`.

[**La bici**](https://gavilanbe.github.io/la-ballena-alegre/#bici) · **Mayús** esprinta, **Espacio** salta y **X** derrapa; en el aire, **X** abre las piernas. Hay cuatro rampas ([Levante](https://gavilanbe.github.io/la-ballena-alegre/#bici), [playa](https://gavilanbe.github.io/la-ballena-alegre/#bici=playa), [pinar](https://gavilanbe.github.io/la-ballena-alegre/#bici=pinos) y [Poniente](https://gavilanbe.github.io/la-ballena-alegre/#bici=poniente)) que guardan tu mejor salto, tres carreras contra tu propia sombra y ocho adornos que se ganan montando y se cuelgan en **Ropa**. Al bajarte se queda donde la dejas; con **R**, viene. Se conduce en `conducir.js`, se dibuja en `bici.js` y se prueba con `node prueba-bici.cjs`.

[**Ping-pong en el patio**](https://gavilanbe.github.io/la-ballena-alegre/#pingpong) · Lleva la pala con el ratón o el dedo y golpea moviéndola. Con teclado, **A** y **D** la mueven y **Espacio** pega. Hay cinco rivales, de menos a más, y Núria apunta la liga. Está en `vivo/pong/` y se prueba con `node prueba-pingpong.cjs`.

[**Encontrar a Mar en el parque**](https://gavilanbe.github.io/la-ballena-alegre/#mar) · Habla con ella y elige una respuesta. Pulsa **P** para ir juntas a la plaza. Con **O** puedes parar o retomar el paso. Al volver, inicia vuestro saludo con **H**. Tras grabar el parque, podéis escuchar la toma juntas. En [la orilla](https://gavilanbe.github.io/la-ballena-alegre/#mar=orilla) podrás guardar una postal.

## Cómo jugar

Muévete con WASD o las flechas. Mantén X para pasear o Mayús para correr. Anahí adapta los pasos al asfalto, a la tierra de N5, a la arena y a la pendiente de Poniente. Arrastra para girar la cámara, pulsa E para interactuar y Z para cambiar de acción. Usa J para abrir la cinta y las demás secciones y R para subir a la bici cuando la encuentres; montando, Espacio salta y X derrapa. En móvil, usa la palanca y los botones de la pantalla.

En la [calle de los contenedores](https://gavilanbe.github.io/la-ballena-alegre/#self=calle) busca el letrero [SELF-SERVICE](https://gavilanbe.github.io/la-ballena-alegre/#self). Coge una bandeja, llévala por el raíl, sírvete lo que quieras, paga y busca mesa. El [bar de Poniente](https://gavilanbe.github.io/la-ballena-alegre/#self=bar) abre hacia la terraza. [Doce vistas del antes y el después](https://gavilanbe.github.io/la-ballena-alegre/self-service.html) permiten comparar las dos versiones.

## Cómo se reconstruyó

La planta combina recuerdos de campistas con fotografías históricas y un mosaico adaptado del vuelo 2005134 del 3 de julio de 2005 de la [Fototeca del ICGC](https://visors.icgc.cat/fototeca/). [Créditos cartográficos](https://www.icgc.cat/es/Ayuda/Aviso-legal). Las calles, pendientes, parcelas, interiores y fechas de los elementos son aproximaciones. El menú y la aventura forman parte del juego.

Las fichas del archivo enlazan las fotografías de sus autores, entre ellas la [fachada del self-service](https://www.flickr.com/photos/oele/387182356/) y la [barra del bar](https://www.flickr.com/photos/oele/387190125/) de oeleboele. Las imágenes de comparación incluidas en el repositorio son capturas del modelo 3D. Three.js y las fuentes Lilita One y Nunito conservan sus licencias en los HTML generados.

## Desarrollo

[**Escuchar a Jan en Levante**](https://gavilanbe.github.io/la-ballena-alegre/#vecino=jan) · Pulsa **E** o toca **Hablar**. Escucha cómo contesta con las cucharillas y vuelve a oír su ritmo en la verbena. Prueba también a correr descalza desde las duchas y a parar al final de la cuesta de Poniente.

Abre **Radio Ballena** con **N**. En **Efectos** puedes escuchar las voces de los amigos y los objetos por separado. El control **Voces** ajusta los gestos vocales y la respiración sin cambiar la música ni los pasos.

[**Hacer una postal con Mar**](https://gavilanbe.github.io/la-ballena-alegre/#postal) · En la orilla pulsa **P** o toca **Postal**. Anahí y Mar miran a cámara a la de tres. Espera un segundo más para ver cómo se ríen. Puedes elegir una de las fotos, guardar las dos en una tira o repetir. Desde el paseo, abre **Álbum → Primera fila → Postal con Mar**.

[**Seguir el pan hasta N5**](https://gavilanbe.github.io/la-ballena-alegre/#rutina=pan) · En un verano nuevo, sigue a Àlex desde el súper. Mira qué queda en [la mesa](https://gavilanbe.github.io/la-ballena-alegre/#rutina=mesa) después de grabar otro sonido. La partida recuerda el pan y la colada de Dani.

[En el parque](https://gavilanbe.github.io/la-ballena-alegre/#rutina=parque) se esperan Laia y Biel. En recepción dos visitantes levantan la vista del plano cuando suena la campanilla. [En el self-service](https://gavilanbe.github.io/la-ballena-alegre/#rutina=cola) coge tu bandeja y sigue a los demás. Las rutinas y los horarios son ficción de juego. Pruebas de estas escenas con `npm run rutinas`.

[Noa en recepción](https://gavilanbe.github.io/la-ballena-alegre/#vecino=noa) mira hacia la barrera cuando habla del autobús. En Levante, [Jan](https://gavilanbe.github.io/la-ballena-alegre/#vecino=jan) marca en silencio tu elección antes de hacer sonar las cucharillas. Para ver a Àlex con la bolsa de pan, cruza N5. Si pasas por delante de Roc, fíjate en cómo frena con los vasos.

El cartucho corresponde a la edición **Astra 6.3**. El juego es la versión **6.40.0**. Requiere WebGL 2.

Con Node.js 22, ejecuta `npm ci` y `npm run build`. Sirve `dist/` por HTTP para probar la versión web. Al arrancar, el juego deja la música y las capturas antiguas para cuando se necesiten. GitHub Actions publica esta carpeta en Pages al actualizar `main`.

Anahí elige el pie de apoyo al bajar de la bici, toma impulso en la pared de la piscina y se asoma por la ventana de la casita de Levante. Ejecuta `npm run actividades` para repetir los trayectos y comprobar los apoyos y las salidas.

En **Ajustes**, la cámara **Tranquila** mantiene el plano de las amigas durante el baile. Se activa al detectar la preferencia del sistema para reducir el movimiento y se puede cambiar a mano. **Textos grandes** también se aplica a los diálogos. Activa **Medidor** para leer el pico de tiempo desde que arrancaste el indicador.

`npm run recorrido` mide giros de cámara en N5, la plaza, la piscina, el prado y la playa, y un tramo en bici. Mantiene fija la resolución en cada recorrido y registra los FPS, las pausas de más de 50 ms, el tiempo de CPU y los triángulos enviados a la GPU. Repite la prueba con emulación táctil. Con el juego ya compilado en modo desarrollo, `node prueba-recorrido.cjs --bici` mide cuatro pasadas seguidas por el pinar para distinguir los tirones del primer recorrido de los que se repiten. Para comparar con una compilación anterior del juego hecha con `npm run dev`, usa `MOTOR=ruta/al/test.html node prueba-recorrido.cjs` en la misma máquina.

`npm run rendimiento` comprueba el recorte de geometría, todos los destinos del plano, los recorridos y la verbena en escritorio y con emulación táctil. Incluye automáticamente los destinos que se añadan al plano. Cada visita mide por separado la llegada desde el primer fotograma y los 31 cuadros siguientes, con un giro de cámara. Guarda los resultados por zona en `qa/referencia/camping.json` y `camping-tactil.json`. Para medir solo las visitas usa `node prueba-camping.cjs` después de `npm run dev`.

Ejecuta la prueba completa con la GPU libre. En movimiento exige un percentil 95 de hasta 22 ms en escritorio y 34 ms en táctil, sin pausas de más de 50 ms. En los saltos de mapa permite hasta 67 ms de CPU en el percentil 95 y marca cualquier llegada que supere los 100 ms en CPU o pantalla. El navegador, la GPU y la tasa de refresco afectan a estos tiempos.

Para comprobar los gráficos guarda una copia de `test.html` antes de editar el juego y ejecuta `MOTOR_ANTERIOR=ruta/a/la/copia.html npm run comparar` después del cambio. La prueba compara los píxeles de la escena y del minimapa al llegar y al girar en cada destino, con la misma semilla y resolución. Las lecturas de píxeles se hacen aparte de las mediciones de rendimiento.

`npm run referencia` comprueba los apoyos de cada pie a 30, 60 y 120 Hz, el regreso de una pausa y la lectura de las charlas en seis formatos. Deja 45 vistas de ropa y 27 fotogramas de la ruta en `qa/referencia`. También mide la plaza y la verbena con el reloj de pantalla. La prueba táctil usa el navegador de escritorio en emulación. Para exigir el presupuesto de fotogramas en la máquina de referencia usa `node prueba-presupuesto.cjs --exigir`.

`npm run pulso` comprueba los sonidos de los apoyos, la respiración, los accesorios, la posición de las voces, la mezcla y el ritmo de la verbena a 60 y 24 Hz de simulación.

Usa `npm run encuadre` para probar la cámara de conversación, los apoyos y las fotografías con teclado y pantalla táctil emulada.

Para comprobar los encuentros, el paseo y la despedida con teclado y pantalla táctil emulada, usa `npm run amistad`.

En el self-service, Anahí desliza la bandeja, paga en caja y lleva los platos hasta la mesa que elijas. Para comprobar los agarres, la grabadora, los pulsadores y las interrupciones del gesto, usa `npm run manos`.

Para jugar sin conexión ejecuta `npm run offline` y abre `out/La Ballena Alegre.html`. Para comprobar el movimiento del pelo, los cambios de ropa, las articulaciones y la mochila, usa `npm run ropa`. Para comprobar las conversaciones, el ritmo de Jan, los labios y los gestos del retrato, usa `npm run caras`. Para probar los giros, los toques cortos en N5, la frenada, los saltos y la salida de las acciones, usa `npm run transiciones`. Para comprobar la marcha y la flexión de las rodillas, usa `npm run zancada`. Para las pruebas de interacción ejecuta `npm test` con Chromium disponible para Playwright o con `CHROME_BIN` apuntando a su ejecutable. `node visita-self.cjs out` comprueba la copia sin conexión.
