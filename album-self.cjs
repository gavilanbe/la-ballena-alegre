const fs=require('node:fs'),{album,imagen,original}=require('./album.cjs')
const vistas=[
 ['puerta','El rótulo','Por aquí se entraba','Busca las letras azules sobre fondo blanco. Desde la calle, pulsa E o toca Entrar. Dentro verás la fila de bandejas a mano derecha.',105,''],
 ['calle','La calle','Los tres contenedores','Papel, envases y vidrio. Desde la calle de los contenedores se ven el rótulo, los bloques grises y el armazón blanco. El recuerdo de un campista sitúa aquí el acceso.',105,'=calle'],
 ['entrada','Al entrar','De las bandejas a la caja','Elige «Coger una bandeja». Anahí se acerca a la pila y coloca una bandeja sobre las guías. El tamaño de la sala y la distribución de los puestos son una interpretación.',0,''],
 ['linea','La fila','Dos manos en la bandeja','Al elegir cada plato, Anahí empuja la bandeja hasta el puesto siguiente. Las guías se basan en el recuerdo del campista. El mobiliario y los acabados son aproximados.',0,'=fila'],
 ['vitrina','Los platos','¿Paella o tortilla?','Los platos de la vitrina se corresponden con lo que puedes pedir. El menú es una propuesta para el juego. Detrás del cristal se ven los hornos y las pilas de vajilla.',0,'=fila'],
 ['postre','La caja','Un postre y a la mesa','A la altura de los postres verás el pan y las botellas. El encargado te saluda al llegar a la caja. Puedes escoger entre sentarte junto a la ventana o en el interior.',0,'=fila'],
 ['paso','La celosía','Pasar con la bandeja','Un paso entre listones comunica la línea con las mesas del self-service. La separación permite ver la salida desde la caja.',0,'=fila'],
 ['sala','Las mesas','Un rato junto a la ventana','Anahí lleva la bandeja, se sienta y prueba el segundo plato que has elegido. Para explorar la sala por tu cuenta, usa «Levantarse».',0,'=mesa'],
 ['terraza','La salida','Hacia las piscinas','La sala tiene una salida al paseo en esta reconstrucción. Su posición es aproximada. El acceso principal sigue en la calle de los contenedores.',0,'=mesa'],
 ['comedor','El restaurante','Los manteles blancos','En el local de al lado están las mesas con mantel blanco de las fotos del restaurante. Tiene su propia entrada desde la terraza.',183,'#lugar=7'],
 ['playa','El bar','La barra de Poniente','Este es el bar, con taburetes, cafetera y el letrero TAKE AWAY de la foto 185. Se entra desde la terraza. Su posición exacta se ha estimado.',185,'=bar'],
 ['vuelo','Desde arriba','Tres puertas distintas','A la derecha se ve la cubierta alargada del self-service. En el centro está el restaurante y a la izquierda el bar. Puedes consultar la fotografía aérea en el plano.',0,'']
]
album({archivo:'El self-service de Poniente',titulo:'El self-service de Poniente',dibujo:'comer',forma:'1440/855',plano:'Plano de calles y parcelas.html#self',
 aviso:'Antes es la edición 6.12 del juego. Ahora, la 6.13.',
 vistas:vistas.map(([id,nombre,titulo,nota,n,destino])=>({nombre,titulo,nota,foto:original(n),
  ir:'La Ballena Alegre.html'+(destino.startsWith('#')?destino:'#self'+destino),
  antes:imagen('qa/self-6120-'+id+'.jpg'),ahora:imagen('qa/self-6130-'+id+'.jpg')}))})
fs.writeFileSync('out/Ir al self-service.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>La Ballena Alegre · Self-service</title><a href="La Ballena Alegre.html#self">Ir al self-service</a><script>location.replace(document.querySelector("a").href)</script></html>')
