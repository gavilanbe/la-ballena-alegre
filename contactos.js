// Instantes medidos desde el comienzo del gesto, en segundos del juego.
// El modelo, los accesorios y los sonidos consultan el mismo recorrido.
export const tiempos={campana:.56,agua:.536,bici:.122,disparo:.405,cinta:.146,pago:2.023}
export const suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export function pulso(t,a,b,c,d){return suave((t-a)/(b-a))*suave((d-t)/(d-c))}
export const campana={x:246.636,y:1.2325,z:215}
export const hundir=t=>.022*pulso(t,.48,tiempos.campana,.619,.753)
export const teclaBici=t=>pulso(t,.012,tiempos.bici,.16,.29)
export const camaraLista=t=>pulso(t,.066,.298,.546,.788)
export const trago=t=>pulso(t,.797,.91,1.035,1.219)+.65*pulso(t,1.226,1.31,1.407,1.562)
export const guias={centro:-1.045,altura:.897,ancho:.735,fondo:.441}

export const teclaCinta=t=>pulso(t,.018,tiempos.cinta,.196,.29)
export const presionGrifo=t=>.016*pulso(t,.466,tiempos.agua,.616,.77)
export const alturaGrifo=o=>o.base+(o.pila?1.207:1.021)
