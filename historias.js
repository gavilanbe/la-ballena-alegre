import {aspecto} from './aspecto.js'
// Las decisiones son de Anahí. Las tomas siguen siendo las de la cinta.
// El lugar de cada recuerdo queda fijado al cerrar esa conversación.
export const sitios={
 noa:{nombre:'Noa',indice:1,zona:2,lugar:'Recepción',tema:'El último autobús'},
 jan:{nombre:'Jan',indice:9,zona:11,lugar:'Bar de Levante',tema:'Las cucharillas'},
 plaza:{nombre:'Mar',zona:23,x:219.07,z:393.12,lugar:'Parque de la plaza',tema:'A la de tres'},
 levante:{nombre:'Mar',zona:29,x:582.08,z:344.21,lugar:'Parque de Levante',tema:'A la de tres'},
 orilla:{nombre:'Mar',zona:32,x:345.37,z:534.62,lugar:'La orilla',tema:'Antes de irnos'}
}
export const juegos={columpio:'el columpio',tobogan:'el tobogán',trepador:'el trepador',esfera:'la esfera',muelle:'el muelle',casita:'la casita'}
export const parque=(n)=>n===29?'Levante':n===23?'la plaza':'el parque'
export const sonidoParque=a=>(juegos[a.juegoParque]||'el juego')+(a.parque?' de '+parque(a.parque):'')
export const citaParque=a=>a.parque===29?'levante':'plaza'
export const deFila=i=>i===1?'noa':i===9?'jan':null
export const senal=f=>f.noa===1?'el timbre':'la campanilla'
export const ritmoJan=f=>f.jan===1?'dos y uno':'uno y dos'
export const senalId=f=>f.noa===1?0:2
export function paraContar(k,a){
 const f=a.fila||{},t=a.sonidos
 if(k==='noa')return !f.noa||!f.bus&&t.includes(senalId(f))||a.fin&&f.vino&&!f.ana
 if(k==='jan')return !f.jan||!f.duo&&t.includes(23)||a.fin&&f.toco&&!f.bis
 if(k==='orilla')return !f.ola
 return !f.salto||f.sitio!==sitios[k].zona&&!f.otro
}
// Las visitas de cortesía no avanzan la historia ni alteran la cinta.
export function contar(k,a){
 const f=a.fila||{},t=a.sonidos,grabado=n=>t.includes(n)
 const antes=(i,j)=>grabado(i)&&(!grabado(j)||t.indexOf(i)<t.indexOf(j))
 const fila=a.fin?'si volvéis a tocar':'en la verbena'
 const juego=sonidoParque(a)
 if(k==='noa'){
  const id=senalId(f),s=senal(f)
  if(!f.noa)return {
   saludo:'Cada vez que se levanta la barrera, me pongo de puntillas.',
   pregunta:'Mi hermana Ana sale tarde de la heladería. Si llega en el último bus, ¿cómo le decimos dónde estamos entre tanta gente?',
   opciones:['Con el timbre de mi bici.','Con la campanilla de aquí.'],
   final:n=>n===1?'¡Como cuando me llevaba de paquete en la bici! Si lo tienes en tu cinta, ¿me lo dejas oír?':'¡Esa la conoce! De pequeñas nos turnábamos para tocarla al llegar. ¿Me la dejas oír en tu cinta?',
   guardar:n=>({noa:n})
  }
  if(!f.bus&&!grabado(id))return {
   saludo:'El de las siete ha pasado de largo. Todavía queda uno.',
   pregunta:'¿Te acuerdas de nuestra señal? Cuando grabes '+s+', me gustaría escucharla contigo.'
  }
  if(!f.bus){
   const fondo=id===0?(a.tomas?.[0]?'¡Otra bici! Igualito que Ana y yo de camino a la playa.':'Una sola bici. Como la mía desde que Ana empezó a trabajar.'):(a.tomas?.[2]?'Y ese tintineo de llaves… Ana pedía siempre la del buzón.':'Qué bien se oye. Hasta con todo el mundo hablando la reconocería.')
   return {
    saludo:aspecto.nombre+', ¿has traído '+s+'? Quiero ver si se oye desde la parada.',
    pregunta:fondo,sonido:id,boton:'Darle al play',
    final:()=>'Voy a atarme este pañuelo a la muñeca. Con la música a tope igual me ve antes de oírme. Te guardo sitio delante, ¿vale?',
    guardar:()=>({bus:1+(a.tomas?.[id]||0)}),firma:true
   }
  }
  if(f.vino&&!f.ana)return {
   saludo:'¿Sabes quién me tapó los ojos justo cuando se acabó la canción?',
   pregunta:'¡Ana! Se bajó del bus y vino corriendo. Todavía llevaba el delantal y olía a vainilla.',
   final:()=>'Dice que oyó '+s+' desde la entrada. Yo creo que fue el pañuelo. Lo hemos partido por la mitad. Ahora llevamos uno cada una.',
   guardar:()=>({ana:1})
  }
  if(f.ana)return {saludo:'Ana y yo nos hemos comido los dos últimos cucuruchos. Uno de nata y uno de limón.',pregunta:'¿Me pones '+s+' otra vez? Ahora me recuerda a los dos.',sonido:id,boton:'Volver a oírlo'}
  return {saludo:'He probado a saludar así. ¿Se ve el pañuelo desde lejos?',pregunta:'Estaré en primera fila '+fila+'. Si oyes '+s+', ya sabes a quién estoy buscando.',sonido:id,boton:'Probar la señal'}
 }
 if(k==='jan'){
  const compas=ritmoJan(f)
  if(!f.jan)return {
   saludo:'¡Chis! Estoy ensayando. ¿A que no sabes con qué?',
   pregunta:'Dos cucharillas del bar. Aquí me sale bien. En cuanto me mira alguien, se me olvida cómo empezaba.',
   sonido:'prueba',boton:'Escuchar a Jan',
   opciones:['Dos golpes y luego uno.','Uno… y luego dos juntos.'],
   final:n=>'¡'+(n===1?'Clin, clin… clan':'Clan… clin, clin')+'! Tú me das la entrada. ¿Lo probamos con el sonido del parque que lleves en la cinta?',
   eco:n=>'ritmo'+n,guardar:n=>({jan:n})
  }
  if(!f.duo&&!grabado(23))return {
   saludo:'Voy por la cuarta cucharilla. Las otras tres ya están en el fregadero.',
   pregunta:'Me acuerdo. Era '+compas+'. Me gustaría oír cómo queda con una grabación de cualquiera de los dos parques.',
   sonido:'ritmo'+f.jan,boton:'Marcar la entrada'
  }
  if(!f.duo)return {
   saludo:'Eso que asoma por la mochila… ¿Me dejas oír el parque?',
   pregunta:'¡Es '+juego+'! '+(a.parque===29?'En cuanto oía ese ruido desde el bar, sabía que mi abuelo ya había terminado de trabajar.':'Mi abuelo me llevaba allí al cerrar el bar. Siempre traía dos cucharillas en el delantal.'),
   sonido:23,boton:'Poner el parque',
   final:()=>'¡Ha salido! Y me estabas mirando. '+(a.fin?'Si volvéis a tocar, voy':'Esta noche voy')+' a tocarlo desde la primera fila. Tú me das la entrada.',
   eco:()=>'ritmo'+f.jan,remate:'Dar el primer golpe',guardar:()=>({duo:1}),firma:true
  }
  if(f.toco&&!f.bis)return {
   saludo:'Se me cayó una cucharilla en mitad de la canción. ¿Te diste cuenta?',
   pregunta:'Mi abuelo se sacó otra del bolsillo. ¡Había venido preparado!',
   final:()=>'Nos ha salido tan bien lo de '+compas+' que nos han pedido otra. Esta va por él.',
   remate:'Tocar el bis',eco:()=>'ritmo'+f.jan,guardar:()=>({bis:1})
  }
  return {saludo:f.bis?'Mi abuelo ya marca el ritmo hasta cuando remueve el café.':'He practicado tanto que Roc ya me sirve el helado con tenedor.',pregunta:'Tú empiezas. '+(f.jan===1?'Dos y uno.':'Uno y dos.')+' Como con '+juego+'.',sonido:'ritmo'+f.jan,boton:'Tocar juntos'}
 }
 if(k==='orilla'){
  const vuelta=f.salto?(f.salto===1?'A la de tres. Como en el parque.':'Sin saltar. Como en el parque.'):'Shhh. Ahora viene una grande.'
  if(f.ola)return {
   saludo:f.ola===1?'Ahí va otra. Una… dos…':'¿Tú también le has dado la vuelta a la cinta para que no se grabe encima del silencio?',
   pregunta:'Podemos quedarnos aquí un ratito más.',boton:'Mirar el mar',mar:true
  }
  return {
   saludo:a.dedicatoria?'¿Guardaste mi dedicatoria? Lo del helado y el manillar lo dije en serio.':antes(32,23)?'Has venido a escuchar las olas antes que los columpios. Yo también.':f.salto?vuelta:grabado(31)?'¡Tienes el pelo igual que cuando saliste del tobogán de la piscina!':'Hay un rato del verano que nunca me sale en las fotos.',
   pregunta:grabado(32)?'¿Dejamos la grabadora boca abajo? Si oigo el clic, ya sé que se acaba.':'Mi padre ya ha doblado las sillas. Mientras estemos aquí, aún no tiene que cerrar el maletero.',
   opciones:['Contamos tres olas.','Nos quedamos en silencio.'],
   final:n=>n===1?'Una… dos… Esa tan pequeña no cuenta.':'Te voy a guardar este lado de la toalla.',
   guardar:n=>({ola:n}),mar:true
  }
 }
 const zona=sitios[k].zona,lev=zona===29
 if(f.salto&&f.sitio!==zona&&!f.otro)return {
  saludo:lev?'¿Ves el bar? Desde aquí mi madre podía verme sin levantarse del café.':'Aquí me sabía la prueba de sonido de memoria. El técnico siempre decía «un, dos, probando».',
  pregunta:'De los dos parques me quedo con Levante. Cuando se encendían las luces del bar, mi sombra llegaba hasta la valla.',
  final:()=>f.salto===1?'Tú cuenta hasta tres. Yo miro hasta dónde llega hoy.':'Si me guardas el columpio de al lado, me quedo.',
  guardar:()=>({otro:1})
 }
 if(f.salto)return {
  saludo:f.salto===1?'Una, dos, dos y medio… Te toca el tres.':'Te he dejado libre el de al lado. Los pies a ras de suelo, como dijimos.',
  pregunta:grabado(23)?'Ponme otra vez '+juego+'. Me acuerdo hasta del olor de la arena.':'Cuando paren los columpios, nos sentamos un rato en la arena.',
  sonido:grabado(23)?23:undefined,boton:'Escuchar a la vez'
 }
 const entrada=antes(32,23)?'Traes arena de la playa hasta en los cordones. Te pasa cada vez que vienes del mar.':
  antes(31,23)?'Tú te tiras por el tobogán de la piscina sin pensarlo. Yo hasta cierro los ojos en el columpio.':
  a.ensayoN5===0?'Has empezado con el timbre otra vez. Desde el columpio sabía que eras tú antes de verte.':
  a.ensayoN5===2?'En el ensayo has empezado por la campanilla. Aún me acuerdo de cuando tenías que subirte a una silla para tocarla.':
  lev?'Este es mi parque favorito. Con las luces del bar, mi sombra llegaba hasta la valla.':'¿Te acuerdas del verano en que nos pasábamos la tarde en los columpios?'
 return {
  saludo:entrada,pregunta:'Cuando gritábamos «¡a la de tres!», yo nunca saltaba. Frenaba con las sandalias. Mira, todavía tienen arena en las hebillas.',
  opciones:['Hoy cuento yo. Uno, dos…','Yo tampoco saltaba.'],
  final:n=>n===1?'¡Dos y medio! Si nos quedamos ahí, todavía estamos en el aire.':'¿Tampoco? ¡Y yo cerrando los ojos para no verte caer!',
  guardar:n=>({salto:n,sitio:zona})
 }
}
export function invitados(a){
 const f=a.fila||{}
 return [...(f.bus?[1]:[]),...(f.duo?[9]:[])]
}
export function posdata(a){
 const f=a.fila||{}
 const frase=f.ola===1?'Sigo esperando la tercera ola.':f.ola===2?'He dejado un trocito de cinta en blanco. Es el rato que estuvimos calladas junto al mar.':f.salto===1?'Una, dos, dos y medio.':f.salto===2?'Me alegro de que tú tampoco saltaras.':''
 return (frase?frase+' ':'')+(f.vino&&f.toco?'¿Has visto a Noa con el pañuelo y a Jan con las cucharillas?':f.vino?'He visto el pañuelo de Noa desde arriba.':f.toco?'Jan no se ha perdido ni una entrada.':'')
}
// Datos pequeños y acotados, sin diálogos procedentes del fichero importado.
export function leerFila(a,origen){
 if(a.sonidos.includes(23)&&[23,29].includes(origen.parque))a.parque=origen.parque
 const r=origen.fila
 if(!r)return
 const f={}
 if([1,2].includes(r.noa))f.noa=r.noa
 if([1,2].includes(r.jan))f.jan=r.jan
 if([1,2].includes(r.ola))f.ola=r.ola
 if([1,2].includes(r.salto)&&[23,29].includes(r.sitio)){
  f.salto=r.salto;f.sitio=r.sitio
  if(r.otro===1)f.otro=1
 }
 if(f.noa&&[1,2].includes(r.bus)&&a.sonidos.includes(senalId(f))&&a.amistad.includes(1)){
  f.bus=r.bus
  if(a.fin&&r.vino===1){f.vino=1;if(r.ana===1)f.ana=1}
 }
 if(f.jan&&r.duo===1&&a.sonidos.includes(23)&&a.amistad.includes(9)){
  f.duo=1
  if(a.fin&&r.toco===1){f.toco=1;if(r.bis===1)f.bis=1}
 }
 a.fila=f
}

