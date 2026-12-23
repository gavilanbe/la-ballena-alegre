// Quiénes son los perros del camping. Su cuerpo (medidas, manto, collar) está en bichos/perro.js; aquí, su vida.
// Añadir uno: su raza allí, su línea aquí y su retrato en familias/perros.js.
//  casa     la caravana donde vive y los rincones que prueba, en metros desde ella [a un lado, hacia la calle]
//  duenos   quiénes lo sacan a pasear (ids de gente/figurantes.js)
//  gusto    dónde le gusta que le rasquen: 0 la frente, 1 la grupa
//  radio    cuánto se aleja de casa por seguirte
//  siesta   cómo duerme: hecho un ovillo o panza arriba
export const PERROS=[
 {id:'canela',casa:[131,[[0,4.2],[1.2,4.6],[-1.2,4.6]]],duenos:['anke','kees'],gusto:.34,radio:17,ella:true,donde:'Cerca de la plaza'},
 {id:'copito',casa:[160,[[1.2,4.6],[0,4.2],[-1.2,4.6]]],duenos:['oma','opa'],gusto:.06,radio:12,donde:'Hacia Levante'},
 {id:'fuet',casa:[128,[[1.9,3.7],[1.2,4.6],[0,4.2]]],duenos:['helga','dieter'],gusto:.66,radio:12,siesta:'panza',donde:'Bajando a las piscinas'},
 {id:'bimba',casa:[130,[[1.9,3.7],[-1.9,3.7],[0,4.2]]],duenos:['rosa','john'],gusto:.86,radio:16,ella:true,donde:'En mitad del pinar'},
 {id:'pelut',casa:[36,[[1.9,3.7],[-1.9,3.7],[0,4.2]]],duenos:['avi','avia'],gusto:.10,radio:11,siesta:'panza',donde:'Donde empieza Poniente'},
 {id:'trasto',casa:[112,[[1.2,4.6],[0,4.2],[-1.9,3.7]]],duenos:['toni','marc'],gusto:.94,radio:20,donde:'Camino de la playa'}
]
