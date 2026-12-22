import {Vector2,Vector3} from 'three'
import {boom,clamp} from './fisica.js'
import {limiteDintel,techo} from './entradas.js'
import {enFuente} from './fuente.js'
const {abs,min,max,sin,cos,atan2,atan,tan,PI,hypot}=Math
const vuelta=a=>atan2(sin(a),cos(a))
const rad=PI/180
const centro=new Vector3(),lente=new Vector3(),desde=new Vector3()
function libre(p,q,r){
 return min(boom(p,q,r),limiteDintel(p,q))
}
// Recorte de la foto en píxeles de pantalla: 0 libre, 1 vertical, 2 horizontal.
// Con el móvil de pie se centra en el hueco que dejan la fila de arriba y los
// mandos, y la imagen sube lo mismo para que el sujeto siga en medio.
export function marcoFoto(formato,w=innerWidth,h=innerHeight){
 const r=[0,.75,1.5][formato||0]
 if(!r)return {x:0,y:0,w,h,sube:0}
 const W=min(w,h*r),H=min(h,w/r),y=w<h?clamp((h-158-H)/2,0,h-H):(h-H)/2
 return {x:(w-W)/2,y,w:W,h:H,sube:(h-H)/2-y}
}
// Revela solo ese recorte, a tamaño de copia y con la misma cámara.
export function revelarCuadro(renderer,scene,camera,{w,h}){
 const copia=document.createElement('canvas'),antes=renderer.getSize(new Vector2()),escala=renderer.getPixelRatio(),vista=camera.view?.enabled&&camera.view.offsetY||0
 const k=min(2100/max(w,h),1500/min(w,h));copia.width=Math.round(w*k);copia.height=Math.round(h*k)
 try{
  renderer.setDrawingBufferSize(copia.width,copia.height,1)
  camera.setViewOffset(innerWidth,innerHeight,(innerWidth-w)/2,(innerHeight-h)/2,w,h);renderer.render(scene,camera)
  copia.getContext('2d').drawImage(renderer.domElement,0,0)
 }finally{
  renderer.setDrawingBufferSize(antes.x,antes.y,escala)
  if(vista)camera.setViewOffset(innerWidth,innerHeight,0,vista,innerWidth,innerHeight);else camera.clearViewOffset()
  renderer.render(scene,camera)
 }
 return copia
}
// Beber se ve de costado y un poco por detrás de la columna: caben a la vez
// la cara, las manos y el caño. Al llenar baja a las manos y al beber sube.
const puntoFuente=new Vector3(),plano={}
const mezcla=(a,b,f)=>a+(b-a)*f
export function costadoFuente(f,yaw){
 if(f.mira)return f.mira
 let mejor=Infinity,lado=1
 for(const l of [-1,1]){
  const {rumbo,x,y,z,alto,largo}=planoFuente({fuente:f,atras:0,alto:0,sale:0,junta:1,oye:0},1.6,l)
  centro.set(x,y,z);lente.set(x-sin(rumbo)*cos(alto)*largo,y+sin(alto)*largo,z-cos(rumbo)*cos(alto)*largo)
  const nota=abs(vuelta(rumbo-yaw))+4*max(0,1-libre(centro,lente,.15)/largo)
  if(nota<mejor){mejor=nota;lado=l}
 }
 return lado
}
export function planoFuente(q,aspecto,lado){
 const f=q.fuente,sube=q.alto*(1-.45*q.sale),oye=q.oye
 enFuente(f,0,mezcla(mezcla(.87,.975,sube),.87,oye),mezcla(mezcla(.42,.54,sube),.44,oye),puntoFuente)
 const angulo=mezcla(mezcla(101,116,sube),106,oye)*rad
 plano.x=puntoFuente.x;plano.y=puntoFuente.y;plano.z=puntoFuente.z
 plano.rumbo=PI-f.a+lado*angulo;plano.alto=mezcla(.31,.07,sube);plano.largo=2.36
 // Lo que tiene que caber: de la rodilla a la coronilla, y del fuste a la mochila.
 const marco=max(mezcla(mezcla(1.28,1.17,sube),1.14,oye),mezcla(1.22,1.10,sube)/aspecto)
 plano.fov=2*atan(marco/2/plano.largo)/rad
 return plano
}
// Lavarse las manos se ve de costado y a la altura del grifo: la cara, las manos,
// el agua y el espejo. Mientras frota se acerca; al final se echa atrás para verla
// mirarse. Cada toma es [ojo, foco, alto del marco, ancho del marco] en los ejes
// del lavabo: a lo largo de la pared, altura y distancia al azulejo.
const tramo=(t,a,b)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
const tomas={
 abre:[1.52,1.13,.40, 0,.965,.255, 1.06,1.02],
 jabon:[1.40,1.45,.50, .13,.925,.240, 1.00,.98],
 frota:[1.36,1.20,.27, 0,.925,.240, .90,.90],
 pompa:[1.52,1.10,.34, 0,1.020,.265, 1.04,1.00],
 mira:[1.30,1.27,1.16, 0,1.115,.150, 1.16,1.06]
},toma=Array(8)
export function planoLavado(q,aspecto,quieto){
 const {o,h,t}=q,l=o.lado||1,s=sin(o.a),c=cos(o.a)
 const cerca=quieto?.7:tramo(t,h.va,h.frota+.3),sube=quieto?+(q.p>0):q.sube
 const espejo=q.pila?0:quieto?+(t>h.sacude+.2):tramo(t,h.sacude-.04,h.mira+.40)
 const jabona=o.pila||quieto?0:tramo(t,h.va-.10,h.vuelca+.10)*(1-tramo(t,h.vuelve-.04,h.frota+.22))
 for(let i=0;i<8;i++)toma[i]=mezcla(mezcla(mezcla(mezcla(tomas.abre[i],tomas.frota[i],cerca),tomas.jabon[i],jabona),tomas.pompa[i],sube),tomas.mira[i],espejo)
 // En vertical el reflejo se queda dentro; en un móvil apaisado, un poco más de
 // aire para que el botón no toque las manos. El punto de mira nunca baja de la
 // loza: la cámara retrocede desde él y daría con el lavabo.
 const estrecho=min(1,max(0,(.8-aspecto)/.34)),chato=min(1,max(0,(aspecto-1.75)/.35))
 toma[5]-=.12*espejo*estrecho;toma[7]+=.10*espejo*estrecho;toma[6]+=.14*chato*(1-espejo)
 const alza=o.pila?.055:0,x=l*(toma[0]-toma[3]),y=toma[1]-toma[4],z=toma[2]-toma[5]
 plano.x=o.pared.x+l*toma[3]*c-toma[5]*s;plano.y=o.base+toma[4]+alza;plano.z=o.pared.z+l*toma[3]*s+toma[5]*c
 plano.rumbo=Math.atan2(-(x*c-z*s),-(x*s+z*c));plano.alto=Math.atan2(y,hypot(x,z));plano.largo=hypot(x,y,z)
 plano.fov=2*atan(max(toma[6],toma[7]/aspecto)/2/plano.largo)/rad
 return plano
}
// Ducharse: primero por encima del hombro, a la mano que prueba el agua; luego de
// frente desde la puerta, un paso más cerca cuando canta y otra vez atrás.
const duchas={
 prueba:[.43,1.48,1.30, -.05,1.09,.27, 1.24,.96],
 frente:[.38,1.17,1.52, .055,1.115,.42, 1.56,.96],
 canta:[.36,1.02,1.45, .07,1.18,.46, 1.36,.92],
 cierra:[.42,1.45,1.40, -.01,1.07,.28, 1.38,.96]
}
export function planoRemojo(q,aspecto,quieto){
 const {o,h,t}=q,s=sin(o.a),c=cos(o.a)
 const entra=quieto?+(t>h.entra):tramo(t,h.entra-.10,h.gozo+.15),vuelve=quieto?+(t>h.vuelve):tramo(t,h.vuelve-.05,h.deja)
 const posa=quieto?+(t>h.corta+.3):tramo(t,h.corta+.04,h.sacude+.26),canta=quieto?+(q.canta>.5):q.canta
 for(let i=0;i<8;i++)toma[i]=mezcla(mezcla(mezcla(mezcla(duchas.prueba[i],duchas.frente[i],entra),duchas.canta[i],canta),duchas.cierra[i],vuelve),duchas.frente[i],posa)
 // En las cabinas estrechas la lente no pasa del azulejo.
 const x=min(toma[0],o.ancho/2-.135)-toma[3],y=toma[1]-toma[4],z=toma[2]-toma[5]
 plano.x=o.pared.x+toma[3]*c-toma[5]*s;plano.y=o.base+toma[4];plano.z=o.pared.z+toma[3]*s+toma[5]*c
 plano.rumbo=Math.atan2(-(x*c-z*s),-(x*s+z*c));plano.alto=Math.atan2(y,hypot(x,z));plano.largo=hypot(x,y,z)
 plano.fov=2*atan(max(toma[6],toma[7]/aspecto)/2/plano.largo)/rad
 return plano
}
// Tirar de la cadena se ve desde encima de la cisterna, mirando hacia ella: caben
// la cara, las manos y el agua. Se acerca a los pliegues, baja al remolino y
// termina a la altura de la tapa, un poco desde abajo, para el saludo.
const cisternas={
 papel:[-.40,1.36,.13, .13,.82,.60, 1.10,1.04],
 dobla:[-.38,1.20,.13, 0,.97,.66, .88,.82],
 ta:[-.36,1.16,.13, .03,1.04,.70, .96,.86],
 bota:[-.40,1.42,.12, 0,.68,.54, 1.24,1.02],
 tira:[-.42,.98,.11, .03,1.10,.62, 1.46,1.16],
 remolino:[-.35,1.30,.11, 0,.68,.50, 1.28,.94],
 glup:[-.42,1.26,.10, 0,.95,.60, 1.78,1.26],
 saluda:[-.36,.93,.14, 0,1.02,.72, 1.08,.88]
}
export function planoBarco(q,aspecto,quieto){
 const {o,h,t}=q,s=sin(o.a),c=cos(o.a)
 const paso=(a,b)=>quieto?+(t>(a+b)/2):tramo(t,a,b)
 const rumbo=[['dobla',h.corta-.06,h.dobla],['ta',h.dobla3-.04,h.ta+.14],['bota',h.ta+.44,h.bota-.12],['tira',h.sube-.06,h.agarra],['remolino',h.suelta-.12,h.mira+.50],['glup',h.traga-.34,h.traga+.06],['saluda',h.traga+.26,h.saluda+.14],...(q.otro&&!quieto?[['papel',h.rompe-.30,h.rompe+.12]]:[])]
 for(let i=0;i<8;i++)toma[i]=cisternas.papel[i]
 for(const [id,a,b] of rumbo){const k=paso(a,b);if(k)for(let i=0;i<8;i++)toma[i]=mezcla(toma[i],cisternas[id][i],k)}
 // En vertical el plano de la esquina no le tapa la frente ni se queda fuera la mano
 // del saludo; en un móvil apaisado el agua queda por encima del botón.
 const estrecho=min(1,max(0,(.8-aspecto)/.34)),chato=min(1,max(0,(aspecto-1.75)/.35)),abajo=max(0,toma[1]-1.1)
 toma[3]+=.05*estrecho*(1-min(1,abajo/.2));toma[4]+=.085*estrecho-.16*chato*abajo;toma[7]*=1+.13*estrecho;toma[6]*=1+.10*chato
 const x=max(toma[0],.135-o.ancho/2)-toma[3],y=toma[1]-toma[4],z=toma[2]-toma[5]
 plano.x=o.pared.x+toma[3]*c-toma[5]*s;plano.y=o.base+toma[4];plano.z=o.pared.z+toma[3]*s+toma[5]*c
 plano.rumbo=Math.atan2(-(x*c-z*s),-(x*s+z*c));plano.alto=Math.atan2(y,hypot(x,z));plano.largo=hypot(x,y,z)
 plano.fov=2*atan(max(toma[6],toma[7]/aspecto)/2/plano.largo)/rad
 return plano
}
// Si una puerta deja la cámara más cerca de lo previsto, la lente se abre lo justo
// para que quepa lo mismo.
export const abrirLente=(v,largo)=>largo>v.largo-.02?v.fov:min(86,2*atan(Math.tan(v.fov*rad/2)*v.largo/max(.5,largo))/rad)
// Se decide el lado una vez al abrir la conversación. Mantener el eje
// entre turnos evita que los personajes se intercambien al contestar.
export function planoDos(p,b,yaw,aspecto,historia,ladoAnterior){
 const q=b.p,base=atan2(q.x-p.x,q.z-p.z),d=hypot(q.x-p.x,q.z-p.z)
 const vertical=clamp((1.1-aspecto)/.66,0,1)
 const ocular=(p.y+1.215+q.y+b.eyes)*.5
 const medioAncho=.5*d+.59
 const medioAlto=max(historia?1.013:1.101,medioAncho/aspecto,abs(b.eyes-1.215)*.53+.95)
 const foco=ocular-medioAlto*(historia?.32-.098*vertical:.244)
 centro.set((p.x+q.x)/2,foco,(p.z+q.z)/2)
 const normal=medioAlto/tan(28*rad)
 const ideal=min(normal,3.83)
 let mejor=-Infinity,plano
 for(const lado of [-1,1]){
  if(ladoAnterior&&lado!==ladoAnterior)continue
  for(const delta of [.012,-.123,.193,-.299,.367,-.54,.56]){
   const angulo=base+lado*(PI/2+delta)
   for(const alto of [.146,.306]){
    const radio=ideal*cos(alto)
    lente.set(centro.x-sin(angulo)*radio,foco+sin(alto)*ideal,centro.z-cos(angulo)*radio)
    lente.y=min(lente.y,techo(lente.x,lente.z))
    const espacio=libre(centro,lente,.183)
    const largo=min(ideal,espacio)
    lente.lerpVectors(centro,lente,min(1,largo/ideal))
    const fov=2*atan((medioAlto+.26*abs(delta))/max(.35,largo))/rad
    let penalizacion=0
    // Se comprueban cuatro rayos aparte del central, a los ojos y a las
    // manos. Un poste fino puede quedar entre el centro y un solo perfil.
    for(const i of [0,1]){
     const v=i?q:p
     for(const nivel of [i?b.eyes:1.215,.836]){
      desde.set(v.x,v.y+nivel,v.z)
      const falta=desde.distanceTo(lente)-libre(desde,lente,.107)
      if(falta>.064)penalizacion+=nivel>.91?8:3
     }
    }
    const giro=abs(vuelta(angulo-yaw))
    const fondo=historia==='plaza'&&q.z<394&&cos(angulo)<-.5?.91:0
    const valor=fondo-penalizacion-abs(delta)*2.65-.15*giro-1.43*(alto-.146)
        -max(0,fov-70)*.065-1.47*(1-largo/ideal)
    if(valor>mejor){
     mejor=valor
     plano={angulo,alto,largo,medioAlto:medioAlto+.26*abs(delta),foco,lado,aspecto}
    }
   }
  }
 }
 return plano
}
// Mismo lado de la orilla para las dos fotografías. A partir de la
// separación real se calcula el campo útil, antes de añadir el papel.
export function planoPostal(p,q,aspecto){
 const ancho=hypot(q.x-p.x,q.z-p.z)*.5+.541
 const radio=max(1.039,ancho/aspecto)
 const rumbo=atan2(q.x-p.x,q.z-p.z)
 const a=rumbo+(sin(rumbo)>0?-PI/2:PI/2)
 const largo=min(5.42,radio/tan(22*rad))
 const centroX=(p.x+q.x)*.5,centroZ=(p.z+q.z)*.5
 const altura=(p.y+q.y)*.5+.812
 return {angulo:a,largo,fov:2*atan(radio/largo)/rad,x:centroX,z:centroZ,y:altura,
  cx:centroX-sin(a)*largo,cz:centroZ-cos(a)*largo}
}
