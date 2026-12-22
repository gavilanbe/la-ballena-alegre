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
