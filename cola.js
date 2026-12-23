import {crearExtra} from './extras.js'
import {guias,suave} from './contactos.js'
import {orientacionSelf,self,localSelf,puestos,mesasSelf} from './mostrador.js'
import {contact} from './mundo.js'
const {min,max,sin,hypot,PI}=Math

// Los comensales ocupan los dos puestos siguientes. La pila de bandejas
// y las primeras mesas quedan siempre disponibles para la jugadora.
export function crearCola(scene,bandeja){
 const clientes=[]
 let dentro=false
 function comensal(k){
  const actor=crearExtra(k?16:6),m=actor.root.children[0]
  const buscar=n=>m.skeleton.bones.filter(h=>h.name===n)
  const sombra=contact(scene,.81)
  actor.root.name='Comensal '+(k+1)
  m.material.transparent=true
  m.castShadow=false;scene.add(actor.root)
  return {actor,m,sombra,bandeja:bandeja.duplicar(k),
   h:buscar('hombro'),c:buscar('codo'),muslos:buscar('muslo'),rod:buscar('rodilla')}
 }
 // Las dos manos en la bandeja; ya en la mesa, una se queda y la otra va y viene con la cuchara.
 function manos(b){
  const t=b.t||0,k=b.k||0
  for(let j=0;j<2;j++){
   const vaiven=.048*sin(t*3+k)+b.sentado*(j?.39*sin(t*3.6+k):.15)
   b.h[j].rotation.set(-.65+vaiven,0,j?.12:-.12)
   b.c[j].rotation.set(-1.24+vaiven,0,0)
  }
 }
 function iniciar(){
  for(let k=0;k<2;k++){
   const b=clientes[k]??=comensal(k)
   Object.assign(b,{puesto:2-k,v:puestos[2-k],u:-.522,espera:k?1.18:1.75,
    edad:1,lista:k?[]:[0],avance:0,salida:0,sentado:0,turno:false})
  }
 }
 function actualizar(t,dt,p,pedido){
  if(!pedido&&(Math.abs(p.x-280)>17||Math.abs(p.z-380)>23)){
   if(dentro)for(const b of clientes){
    b.actor.root.visible=b.sombra.visible=false;b.bandeja.ocultar()
   }
   dentro=false;return
  }
  if(!dentro){iniciar();dentro=true}
  const [pu,pv]=localSelf(p.x,p.z)
  const prisa=pedido?.fase==='guias'
  for(let k=0;k<clientes.length;k++){
   const b=clientes[k],primero=clientes[k-1],s=k?1:-1
   const x0=b.u,z0=b.v
   b.edad+=dt
   b.espera-=dt
   if(prisa)b.espera=min(b.espera,.115)
   let a=orientacionSelf,bu=guias.centro,bv=b.v,by=guias.altura,y=.126
   if(b.puesto<4){
    // No se reserva el siguiente tramo hasta que caben las dos bandejas.
    const hueco=primero?primero.v-b.v:Infinity
    if(b.espera<=0&&hueco>1.31)b.turno=true
    if(b.turno){
     const tramo=puestos[b.puesto+1]-puestos[b.puesto]
     const destino=puestos[b.puesto]+tramo*suave(b.avance+dt/(prisa?1.29:2.08))
     const v=min(destino,b.v+max(0,hueco-1.29))
     if(destino===v)b.avance+=dt/(prisa?1.29:2.08)
     b.v=v
     if(b.avance>=1){
      b.v=puestos[++b.puesto];b.turno=false;b.avance=0
      b.espera=1.27+.32*k+.15*b.puesto;b.edad=0
     }
    }
    if(b.lista.length<b.puesto&&b.puesto<4&&b.espera<.76){
     b.lista.push(2*b.lista.length+k);b.edad=0
    }
    bv=b.v
   }else if(b.espera<=0){
    // Cruzar el paso del comedor en fila y girar hacia las dos mesas
    // de la segunda hilera. Cada bandeja llega a la mesa de su dueño.
    b.salida+=dt*(prisa?1.33:1)
    const f=b.salida,[mx,mz]=mesasSelf[2+k]
    const giro=suave(f/.64),alza=suave(f/.32),lado=suave((f-4.24)/.78)
    const paso=suave((f-4.63)/1.21),sentar=b.sentado=suave((f-5.73)/.69)
    b.u=-.522*(1-giro)+(mx-s*1.52)*paso+s*.59*sentar
    b.v=puestos[4]+min(1,max(0,(f-.22)/4.21))*(mz-puestos[4])
    a+=PI/2*(giro+s*lado)
    const distancia=.523-.13*alza+.145*sentar
    bu=b.u-distancia*Math.cos(PI/2*(giro+s*lado))
    bv=b.v+distancia*sin(PI/2*(giro+s*lado))
    by+=(.088+.005*sin(f*9))*alza*(1-sentar)+(.948-by)*sentar
   }
   const [x,z]=self(b.u,b.v),[tx,tz]=self(bu,bv),{actor,m,sombra}=b
   const paso=hypot(b.u-x0,b.v-z0)
   actor.root.position.set(x,y,z);actor.root.rotation.y=a
   actor.update(t+k,dt,{speed:paso/max(.001,dt),walked:paso,lookYaw:b.turno?1.06:.11*sin(t*2+k),lookPitch:b.turno?.11:.32,
    ocupada:[1,1],agarre:[.6,.6],silla:b.sentado>0?.46:0,sentado:b.sentado,manosFuera:true,antes:b.antes??=()=>manos(b)})
   b.t=t;b.k=k
   // Si Anahí atraviesa la fila a pie, su modelo y la cámara tienen prioridad.
   const opacidad=m.material.opacity=suave((hypot(b.u-pu,b.v-pv)-.29)/.42)
   actor.root.visible=opacidad>.01
   sombra.visible=opacidad>.5
   sombra.position.set(x,y+.017,z)
   b.bandeja.dibujar(tx,by,tz,a,b.lista,b.edad,false)
  }
 }
 // Las dos sillas interiores de la segunda hilera se reservan al entrar.
 function reservada(x,z){
  return dentro&&mesasSelf.slice(2,4).some(([mx,mz],j)=>{
   const [sx,sz]=self(mx+(j?-.93:.93),mz)
   return Math.abs(x-sx)<.1&&Math.abs(z-sz)<.1
  })
 }
 return {clientes,actualizar,reservada}
}
