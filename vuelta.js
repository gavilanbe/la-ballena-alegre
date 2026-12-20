// Referencias en metros de la reconstrucción. La dirección del carril de
// salida se prueba con la colisión real, también a paso de peatón.
export const rumboN5=-2.985
export const cita={x:242.28,z:251.25,nombre:'Ensaya con Mar',zona:20}
export const puerta={x:243,z:214.992}
export const enRecepcion=p=>p.x>243&&p.x<254&&p.z>=208.5&&p.z<218.23
export const cercaN5=p=>Math.hypot(p.x-242.1,p.z-251.2)<13.6
export const porElBarrio=p=>p.x>224&&p.x<262&&p.z>195&&p.z<272
export const juntos=a=>a.sonidos.includes(0)&&a.sonidos.includes(2)
export const planN5=a=>juntos(a)&&!a.fin&&a.sonidos.length<5
export const primeraVuelta=a=>planN5(a)&&a.sonidos.length===2&&a.ensayoN5==null&&!a.aplazarN5&&a.tomas!=null
export const indicios=[
 'La bici de la cesta está en la boca de tierra. Busca la flecha azul de madera junto al seto.',
 'Sigue el asfalto con la fuente a tu derecha. Pasa la pizzería y Animación. Después entra en Recepción para llegar al mostrador de las llaves.',
 'Busca el tobogán azul junto al escenario o los columpios entre los pinos del bar de Levante. Elige cuál quieres que recuerde Mar.',
 'Busca la piscina redonda junto a la torre de piedra. Sube las escaleras del tobogán y lánzate al agua.',
 'Cruza la valla por un paso hacia la playa. Baja hasta el borde del agua y busca una concha en la arena.',
 'Vuelve a la plaza y sube por uno de los dos laterales del escenario. Mar lleva su pandereta.'
]
export function aRecepcion(p){
 if(enRecepcion(p))return {x:246.82,z:214.89,nombre:'Toca la campanilla'}
 if(!porElBarrio(p))return {...puerta,nombre:'Busca recepción'}
 if(p.z>244&&p.z<262)return {x:241.8,z:241.7,nombre:'Pasa la fuente'}
 if(p.z>226)return {x:235.2,z:222,nombre:'Sigue el asfalto'}
 if(p.z>218.4)return {x:236.9,z:215.2,nombre:'Pasa Pizzas y Animación'}
 return {...puerta,nombre:'Entra en recepción'}
}
export function aMar(p,ayuda){
 if(enRecepcion(p))return {...puerta,nombre:'Sal de recepción'}
 if(!ayuda)return {...cita,memoria:true,nombre:p.z<238?'Vuelve por la fuente':'Busca la flecha de N5'}
 if(!porElBarrio(p))return {...cita,nombre:'Vuelve a N5'}
 if(p.z<221)return {x:234.6,z:225,nombre:'Vuelve al asfalto'}
 if(p.z<237)return {x:241.6,z:241,nombre:'Hacia la fuente'}
 if(p.z<245)return {x:244.6,z:248.4,nombre:'Rodea la fuente'}
 return cita
}
