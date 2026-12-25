// Dónde cae cada cosa del autoservicio, en metros del local: x hacia la calle, z hacia el comedor.
import {self,localSelf,ang,mesasSelf} from '../mostrador.js'
export {self,localSelf,ang,mesasSelf}
export const SUELO=.126,RUMBO=-ang          // el giro que lleva un rumbo del local al mundo
export const RAIL={x:-1.045,y:.897,ini:-5.16,fin:5.12,tope:5.52,junta:.66}
export const BANDEJA={ancho:.735,fondo:.441,canto:.020}
export const PILA={x:-1.02,z:-6.02,y:.60,n:15,paso:.0275}
export const MANTELES={x:-1.60,z:-5.30,y:1.052}
export const CUBIERTOS={x:-1.60,y:1.052,z:[-4.98,-4.84,-4.70]}
// modo: 'coge' (lo que tienes delante), 'sirve' (Puri, y mantener es más), 'molde', 'maquina', 'grifo'.
export const PLATOS={
 0:{nombre:'Ensalada',tramo:0,z:-4.12,precio:2.40,modo:'coge',lee:'Ensalada'},
 1:{nombre:'Gazpacho',tramo:0,z:-3.34,precio:2.10,modo:'sirve',lee:'Gazpacho fresquito'},
 6:{nombre:'Macarrones',tramo:0,z:-2.58,precio:2.90,modo:'sirve',lee:'Macarrones'},
 2:{nombre:'Paella',tramo:1,z:-1.62,precio:4.80,modo:'sirve',lee:'Paella'},
 3:{nombre:'Tortilla',tramo:1,z:-.78,precio:3.20,modo:'sirve',lee:'Tortilla de patatas'},
 7:{nombre:'Croquetas',tramo:1,z:.02,precio:3.60,modo:'sirve',lee:'Croquetas'},
 8:{nombre:'Pollo',tramo:1,z:.78,precio:4.40,modo:'coge',lee:'Pollo a l\'ast'},
 5:{nombre:'Flan',tramo:2,z:1.54,precio:1.60,modo:'molde',lee:'Flan de la casa'},
 4:{nombre:'Sandía',tramo:2,z:2.22,precio:1.40,modo:'coge',lee:'Sandía'},
 9:{nombre:'Helado',tramo:2,z:2.86,precio:1.80,modo:'maquina',lee:'Helado'},
 10:{nombre:'Pan',tramo:3,z:3.46,precio:.30,modo:'coge',lee:'Pan'},
 11:{nombre:'Refresco',tramo:4,z:4.06,precio:1.20,modo:'grifo',lee:'Refrescos'}}
export const ORDEN=[0,1,6,2,3,7,8,5,4,9,10,11]
// `x`: dónde se pone Montse, y a qué tiene a mano: la máquina, el platillo del dinero y el tarro de caramelos.
export const CAJA={x:-2.24,z:4.92,maquina:[-1.70,4.90],platillo:[-1.485,5.215],tarro:[-1.54,4.62]}
// En la bandeja: a, hacia la izquierda de quien la lleva; b, hacia el fondo.
// La copa y el vaso de encima de sus pilas, a mano, al lado de cada máquina.
export const COPAS=[-1.56,1.081,3.135],VASOS=[-1.50,1.132,3.655]
export const HUECOS={primero:[.205,.035],segundo:[-.045,-.035],postre:[-.262,.085],mas:[.10,.145],pan:[.262,-.125],vaso:[-.135,.155],cubiertos:[-.262,-.105]}
export const HUECO_DE=[['primero','mas'],['segundo','mas'],['postre','mas'],['pan'],['vaso']]
// El carro de las bandejas, junto a la puerta: por dónde entra cada una.
export const CARRO={x:4.50,z:2.54,frente:4.14,alturas:[.47,.65,.83,1.01,1.19]}
// Las sillas: mesa, lado (-1 la que mira al este) y dónde queda quien se sienta.
export const SILLAS=mesasSelf.flatMap(([x,z],m)=>[-1,1].map(l=>({m,l,x:x+l*.90,z,cx:x,cz:z})))
export const MESA_Y=.948
