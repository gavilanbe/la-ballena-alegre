import {suave as e,pulso} from './contactos.js'
import {enFuente,medidas} from './fuente.js'

// Beber de la fuente. Un solo reloj mueve el cuerpo, el agua, la cámara y el
// sonido. «Otro trago» devuelve ese reloj al momento de llenar, que es la
// misma postura en la que quedan las manos al bajar de la boca.
export const hitos={pulsa:.50,abre:.57,junta:1.16,llena:2.04,sorbos:[2.62,2.97,3.31],acaba:3.54,abajo:3.94,sacude:4.02,cierra:4.30,seca:4.62,fin:5.50}
const sonidos=[['pulsador',.44],['brota',hitos.abre],['junta',.96],['sorbo',hitos.sorbos[0]],['sorbo',hitos.sorbos[1]],['sorbo',hitos.sorbos[2]],
 ['alivio',3.66],['sacudir',4.00],['cierre',hitos.cierra],['secar',4.60]]
// El compás de N5: cuándo se suelta cada gota y con qué cuerpo. Tardan
// `caida` segundos en llegar a la rejilla, que es cuando Anahí asiente.
export const goteo=[[5.42,1],[6.04,.72],[6.35,.72],[6.66,1]]
const caida=.27

// Donde se paran los pies, y hacia dónde queda la fuente desde allí.
export function puesto(f){const v=enFuente(f,0,0,medidas.sitio);return [v.x,v.z]}
export const haciaFuente=f=>Math.atan2(Math.sin(f.a),-Math.cos(f.a))

// `escucha` alarga el final: con el grifo ya cerrado se queda oyendo gotear.
export function nuevoTrago(fuente,escucha=false){
 return medir({fuente,escucha,fin:escucha?7.55:hitos.fin,t:0,otro:false,repite:false,tragos:0,nivel:0,rebosa:0,abierta:false})
}
export const cabeOtro=q=>q.t>=hitos.junta&&q.t<hitos.acaba
export function pedirOtro(q){
 if(!cabeOtro(q))return false
 q.otro=!q.otro;return true
}
// Devuelve true cuando termina. `oir` recibe cada contacto una sola vez.
export function avanzarTrago(q,dt,oir=()=>{}){
 const antes=q.t
 q.t+=dt
 if(antes<hitos.acaba&&q.t>=hitos.acaba){q.repite=q.otro;q.otro=false;q.tragos++}
 for(const [id,t] of sonidos)if(antes<t&&q.t>=t&&!(q.repite&&t>hitos.acaba))oir(id)
 if(q.t>=hitos.abre)q.abierta=true
 if(q.t>=hitos.cierra&&!q.repite)q.abierta=false
 if(q.repite&&q.t>=hitos.abajo){q.t+=hitos.junta-hitos.abajo;q.repite=false}
 medir(q)
 // El hueco de las manos se llena, rebosa y baja con cada sorbo.
 const bajoElCaño=q.abierta&&q.atras<.2&&q.izq>.8&&q.sale<.01
 if(bajoElCaño)q.nivel=Math.min(1,q.nivel+dt*(.30+1.28*q.cuenco)*(q.nivel>.3&&q.cuenco<.6?0:1))
 q.rebosa=bajoElCaño?e((q.nivel-.86)/.14):0
 q.nivel=Math.max(0,q.nivel-dt*(1.22*q.sorbo+.07*q.atras+7*q.sale))
 return q.t>=q.fin
}
// Pesos de cada parte del gesto, todos entre 0 y 1.
export function medir(q){
 const t=q.t,r=q.repite,final=r?0:1
 q.dedo=pulso(t,.03,.46,.76,1.12)
 q.hundir=pulso(t,.45,.52,.76,1.02)
 q.cuenco=e((t-.78)/.40)
 q.izq=e((t-.14)/.50)*(1-e((t-4.44)/.44))
 q.der=e(t/.38)*(1-e((t-5.06)/.40))
 // Primero hacia atrás y luego hacia arriba, para librar el caño.
 q.atras=e((t-2.02)/.36)*(r?1-e((t-3.62)/.32):1)
 q.alto=e((t-2.13)/.42)*(r?1-e((t-3.54)/.32):1)
 q.sale=final*e((t-3.56)/.46)
 q.inclina=e((t-.02)/.48)*(1-.64*q.atras)*(1-final*e((t-3.60)/.62))
 q.echa=pulso(t,2.52,2.88,3.36,3.68)
 q.sorbo=0;for(const s of hitos.sorbos)q.sorbo+=pulso(t,s,s+.07,s+.13,s+.27)
 q.boca=pulso(t,2.42,2.60,3.40,3.56)
 q.ojos=pulso(t,2.54,2.72,3.38,3.54)
 q.alivio=pulso(t,3.58,3.78,4.26,4.58)*(r?.6:1)
 q.sacude=final*pulso(t,3.92,4.04,4.40,4.56)
 q.latigo=Math.sin((t-hitos.sacude)*33.6)
 q.seca=pulso(t,4.44,4.74,5.02,5.40)
 q.pasada=e((t-4.70)/.36)
 q.vista=Math.max(.62*pulso(t,.0,.22,.60,.86),pulso(t,.62,.94,2.10,2.46),r?e((t-3.6)/.3):0)
 q.oye=q.escucha?pulso(t,5.06,5.56,7.02,7.5):0
 q.compas=0;if(q.oye)for(const [s,k] of goteo)q.compas+=k*pulso(t,s+caida-.04,s+caida+.05,s+caida+.09,s+caida+.27)
 // El sombrero se va a la nuca para no topar con la corona de hierro.
 q.nuca=e((t-.02)/.44)*(1-e((t-q.fin+.62)/.46))
 q.foco=e(t/.86)*(1-e((t-q.fin+.94)/.94))
 return q
}
