import {limiteDintel,cubierta} from './entradas.js'
import {Vector3} from 'three'
import {boom,taludVisual,clamp,mix} from './fisica.js'
const {cos,sin,atan,asin,hypot,min,max,exp,abs}=Math
// Hasta dónde llega el brazo sin cruzar un tejado o un toldo y sin que la lente se quede rozándolo
// por encima: desde ahí solo se vería chapa.
const RASO=2.6
export function tejado(eye,rumbo,alto,largo){
 const s=sin(alto),x=sin(rumbo)*cos(alto),z=cos(rumbo)*cos(alto)
 let bien=.3,debajo=false,roza=-9
 // 1: hay sitio · 0: rozando una cubierta · -1: la cruza
 const vale=t=>{
  const h=cubierta(eye.x-x*t,eye.z-z*t),y=eye.y+s*t
  return h===Infinity||y<h-.25?1:debajo?-1:y>h+RASO?1:0
 }
 for(let t=.3;;t=min(largo,t+.2)){
  const v=vale(t)
  // Al otro lado de una esquina de toldo tampoco, hasta dejarla medio metro atrás.
  if(v>0){const h=cubierta(eye.x-x*t,eye.z-z*t);debajo=h<Infinity&&eye.y+s*t<h;if(t-roza>.5)bien=t}else roza=t
  if(v<0||t>=largo)break
 }
 if(bien>=largo)return largo
 let a=bien,b=min(largo,bien+.2)
 for(let i=0;i<5;i++){const m=(a+b)*.5;if(vale(m)>0)a=m;else b=m}
 // Al aire libre, a un palmo largo del canto: si no, la tela asoma por arriba.
 return cubierta(eye.x-x*a,eye.z-z*a)===Infinity?max(.3,a-.35):a
}
// El encuadre tiene memoria propia. Nunca altera el rumbo del joystick.
export function crearSeguimiento(){
 const destino=new Vector3(),pivote=new Vector3()
 let angulo=null,orbita=0
 let desvio=0,giro=0,proximo=0,dentro=0,conservar=0,alturaSalto=0
 let elevacion=0,margen=0,retener=0,curva=0,adelanto=0,quietud=0
 function reiniciar(){angulo=null;orbita=desvio=giro=proximo=dentro=conservar=alturaSalto=0;elevacion=margen=retener=curva=adelanto=quietud=0}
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
  let objetivo=clamp(atan(pendiente)-asin(clamp((h-pendiente*desfase)/(largo*hypot(1,pendiente)),-1,1))-pitch,0,min(.47,max(0,.68-pitch)))
  // Con un tejado o un toldo detrás no se sube; y si ni así cabe, se mira por debajo de él.
  let cabe=tejado(eye,rumbo,pitch+objetivo,largo)
  if(objetivo>0&&cabe<largo-.05){objetivo=0;cabe=tejado(eye,rumbo,pitch,largo)}
  for(let q=pitch-.07;cabe<2.5&&q>.04;q-=.07){const c=tejado(eye,rumbo,q,largo);if(c>cabe+.2){cabe=c;objetivo=q-pitch}}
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
  const girando=abs(orbita)>.195
  if(seguir&&(girando||v.x*v.x+v.z*v.z>2.56)&&limite>1.41){
   const dx=fin.x-eye.x,dz=fin.z-eye.z,va=hypot(v.x,v.z)
   // Más allá de una pared no hay futuro que mirar: se anticipa solo hasta ella.
   let tope=1;if(va>1.6){destino.set(eye.x+v.x*.27,eye.y,eye.z+v.z*.27);tope=(boom(eye,destino,.2,2)-.12)/va}
   for(let i=girando?1:2;i<=5;i+=girando?1:2){
    const u=i*.052,a=orbita*u,c=cos(a),s=sin(a);if(u>tope)break
    pivote.copy(eye).addScaledVector(v,u);pivote.y=eye.y
    destino.set(pivote.x+dx*c+dz*s,fin.y,pivote.z+dz*c-dx*s)
    const maximo=min(boom(pivote,destino,.176,2),limiteDintel(pivote,destino))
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
 // Se amortigua la entrada en un recinto desde el porche. Al salir,
 // conservar brevemente la distancia interior para no oscilar en el umbral.
 function umbral(dt,tope,calle,puerta){
  const k=tope?1:(calle||puerta)?.81:0
  if(k)conservar=.16
  else conservar=max(0,conservar-dt)
  if(k||!conservar)dentro=mix(dentro,k,1-exp(-dt*(k>dentro?6.7:4.7)))
  return dentro
 }
 function salto(dt,altura){
  alturaSalto=mix(alturaSalto,altura,1-exp(-dt*(altura>alturaSalto?14:7)))
  return alturaSalto*.34
 }
 // No mover el eje de los controles al esquivar paredes. Se conserva
 // el lado ganador mientras siga siendo transitable para la lente.
 function hombro(dt,eye,rumbo,pitch,largo,anular){
  if(anular){giro=0;proximo=0}
  else if((proximo-=dt)<=0){
   const radio=min(largo,2.52)
   const plano=cos(pitch)*radio
   function espacio(a){
    destino.set(eye.x-plano*sin(rumbo+a),eye.y+radio*sin(pitch),eye.z-plano*cos(rumbo+a))
    return min(boom(eye,destino,.165),limiteDintel(eye,destino))
   }
   const actual=espacio(0)
   proximo=.079
   if(actual>=min(1.95,radio*.91))giro=0
   else{
    proximo=.057
    let mejor=actual+.16,candidato=0
    for(const n of [.31,.59,.88,1.22,1.66,2.08])for(const signo of [-1,1]){
     const a=signo*n
     const valor=espacio(a)-.317*n-(a*desvio<0?.36:0)+.152*max(0,1-abs(giro-a)*2)
     if(valor>mejor){mejor=valor;candidato=a}
    }
    giro=candidato
   }
  }
  desvio+=clamp((giro-desvio)*(1-exp(-dt*(giro?9.5:5.7))),-dt*3.23,dt*3.23)
  if(abs(desvio)<.0006)desvio=0
  return desvio
 }
 return {reiniciar,girar,despejar,distancia,umbral,salto,hombro,get lateral(){return adelanto}}
}
