import {Vector3} from 'three'
import {boom,taludVisual,clamp,mix} from './fisica.js'
const {cos,sin,atan,asin,hypot,min,max,exp,abs}=Math
// El encuadre tiene memoria propia. Nunca altera el rumbo del joystick.
export function crearSeguimiento(){
 const destino=new Vector3(),pivote=new Vector3()
 let angulo=null,orbita=0
 let elevacion=0,margen=0,retener=0,curva=0,adelanto=0,quietud=0
 function reiniciar(){angulo=null;orbita=0;elevacion=margen=retener=curva=adelanto=quietud=0}
 function girar(dt,turn,v,libre){
  // La bicicleta entra en la curva antes que el trípode. Se anticipa
  // el punto de fuga, sin inclinar el horizonte ni mover los controles.
  const k=libre?0:clamp(v/5,0,1)
  curva=mix(curva,clamp(turn,-2.1,2.1)*k,1-exp(-dt*9))
  adelanto=mix(adelanto,curva*.156,1-exp(-dt*11))
  return curva*.062
 }
 function despejar(dt,p,eye,rumbo,pitch,largo,radio,anular){
  if(anular){
   margen=retener=0;elevacion*=exp(-dt*8)
   return pitch+elevacion
  }
  const plano=largo*cos(pitch)
  const dx=eye.x-p.x-sin(rumbo)*plano,dz=eye.z-p.z-cos(rumbo)*plano
  const pendiente=taludVisual(p,dx,dz,radio)
  // Ángulo mínimo del brazo para ver el suelo por encima de la valla.
  const h=eye.y-p.y-.035,desfase=hypot(dx,dz)-plano
  const objetivo=clamp(atan(pendiente)-asin(clamp((h-pendiente*desfase)/(largo*hypot(1,pendiente)),-1,1))-pitch,0,min(.47,max(0,.68-pitch)))
  if(objetivo>=margen){margen=objetivo;retener=.105}
  else if((retener-=dt)<=0)margen=objetivo
  const sube=margen>elevacion
  elevacion+=clamp((margen-elevacion)*(1-exp(-dt*(sube?13:5.8))),-1.42*dt,2.12*dt)
  if(abs(elevacion)<.00025)elevacion=0
  return pitch+elevacion
 }
 // Anticipar en la curva, no sólo en el eje óptico. Se prueban
 // posiciones futuras de la lente y se conserva la colisión del rayo
 // real como límite infranqueable. No se asignan vectores por cuadro.
 function distancia(dt,actual,limite,libre,obstaculo,rumbo,eye,fin,v,seguir){
  const cambio=angulo==null?0:rumbo-angulo
  angulo=rumbo
  const w=Math.atan2(sin(cambio),cos(cambio))/max(.001,dt)
  orbita=seguir?mix(orbita,clamp(w,-3.9,3.9),1-exp(-dt*21)):0
  let meta=limite
  if(seguir&&abs(orbita)>.195&&limite>1.41){
   const dx=fin.x-eye.x,dz=fin.z-eye.z
   for(let i=1;i<=5;i++){
    const u=i*.052,a=orbita*u,c=cos(a),s=sin(a)
    pivote.copy(eye).addScaledVector(v,u);pivote.y=eye.y
    destino.set(pivote.x+dx*c+dz*s,fin.y,pivote.z+dz*c-dx*s)
    const maximo=boom(pivote,destino,.22)
    const mezcla=clamp((i-1)/5,0,1)
    meta=min(meta,mix(maximo,limite,mezcla*mezcla))
   }
  }
  if(obstaculo&&limite<actual-.025)quietud=.105
  else quietud=max(0,quietud-dt)
  if(limite<actual&&obstaculo)return limite
  if(meta<actual-.03&&meta<limite){
   quietud=.094
   return max(actual-dt*15,mix(actual,meta,1-exp(-dt*24)))
  }
  if(quietud>0&&limite>=actual)return actual
  return mix(actual,limite,1-exp(-dt*(libre?9:5.7)))
 }
 return {reiniciar,girar,despejar,distancia,get lateral(){return adelanto}}
}
