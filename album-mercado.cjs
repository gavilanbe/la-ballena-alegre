// Doce parejas del motor desde vistas-mercado.cjs. No se incluyen fotos personales.
const {album,imagen,original}=require('./album.cjs')
const vistas=[
 ['entrada','Por la puerta principal','El toldo de rayas, los rótulos del pan del día y la alfombrilla de la entrada.'],
 ['tienda','Una vuelta por la tienda','Desde la entrada se distinguen los arcones, la frutería y los carteles de las secciones.'],
 ['pan','Pan recién hecho','Las barras se apoyan de pie al fondo. Bajo las lámparas rojas, una vitrina guarda la bollería.'],
 ['fruta','Melocotones y sandías','Los cajones de listones tienen etiquetas de precio a ambos lados. Puedes acercarte desde cualquiera de los dos pasillos.'],
 ['frescos','Algo frío para la playa','Las neveras tienen tiradores, botellas y briks. Puedes llevarte agua o zumo de naranja.'],
 ['pasillo','Entre las estanterías','Se han separado las bebidas y la despensa. Cada familia de productos tiene envases y etiquetas distintos.'],
 ['polos','Un polo de naranja','El mostrador naranja se ve en la foto 148. Aquí puedes coger un polo directamente. Los arcones permiten añadirlo a la cesta.',148],
 ['cajas','Las tres cajas turquesa','La foto 148 sirvió de guía para las cajas en fila, las cestas verdes y los carritos.',148],
 ['pago','La caja de Mireia','En la partida puedes poner la compra en la cinta de la caja 2, ver cómo se suma y guardar el tique de julio de 2005.'],
 ['lateral','Al otro lado del cristal','La luz del lateral acristalado llega hasta los expositores de las cajas y el pasillo de los helados.'],
 ['calle','Desde el patio','La entrada trasera se ha orientado hacia el porche. A la derecha de la foto del juego anterior se ve el antiguo acceso, más próximo al control.'],
 ['horario','El horario de verano','La foto 149 guio el rótulo de la entrada secundaria. El montante deja ahora todo el horario a la vista.',149]
]
album({archivo:'El supermercado de La Ballena',titulo:'El supermercado',dibujo:'cesta',forma:'16/9',plano:'Plano de calles y parcelas.html#entrada',
 aviso:'Son dos ediciones del juego. En las dos vistas del acceso trasero la cámara sigue el desplazamiento de la puerta. Los pasillos sin documentar, los productos, los precios y los recados se han recreado para jugar.',
 vistas:vistas.map(([id,titulo,nota,n])=>({nombre:titulo,titulo,nota,foto:original(n),ir:'La Ballena Alegre.html#super',
  antes:imagen('qa/mercado-antes/'+id+'.jpg'),ahora:imagen('qa/mercado-ahora/'+id+'.jpg')}))})
