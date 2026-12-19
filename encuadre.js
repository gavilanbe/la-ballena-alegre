import {Vector3} from 'three'
import {boom,clamp} from './fisica.js'
import {limiteDintel,techo} from './entradas.js'
const {abs,min,max,sin,cos,atan2,atan,tan,PI,hypot}=Math
const vuelta=a=>atan2(sin(a),cos(a))
const rad=PI/180
const centro=new Vector3(),lente=new Vector3(),desde=new Vector3()
function libre(p,q,r){
 return min(boom(p,q,r),limiteDintel(p,q))
}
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
