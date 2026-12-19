import {recintoSonoro} from './entradas.js'
import {material} from './efectos.js'

const {max,min,sin,atan2,hypot,exp}=Math
const limitar=x=>max(0,min(1,x))
const terraza=(x,z)=>x>222&&x<257&&z>372&&z<403||x>563&&x<594&&z>321&&z<341

// Solo calcular el recinto cuando hay algo que oír. El oyente se sitúa
// en Anahí, incluso si la cámara ha retrocedido hasta el otro lado del muro.
export function perspectiva(p,q,yaw){
 const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz,q.y-p.y)
 const oyente=recintoSonoro(p.x,p.y,p.z),fuente=recintoSonoro(q.x,q.y,q.z)
 const pared=oyente!==fuente,patio=terraza(q.x,q.z)
 const volumen=1/(1+.092*max(0,d-1.6)**2)
 return {pan:-.49*sin(atan2(dx,dz)-yaw)*min(1,d/2.5),ambiente:volumen*(pared?.29:1),
  corte:pared?1180:oyente?4630:patio?6620:9460,reflejo:pared?.073:oyente?.209:patio?.094:.016}
}

// Un gesto breve abre la frase. Hay una segunda entrada solo después de
// una pausa escrita. Los límites son los mismos que mueven los labios.
function entradas(f,origen,voz,soyYo,plan){
 let anterior=-5,cantidad=0,comienzo=true
 for(const n of f.notas){
  if(comienzo&&cantidad<3&&n.t-anterior>.68){
   const variante=n.pregunta?1:n.fuerza>.9?2:cantidad||soyYo?3:0
   const tiempo=n.t+n.duracion*(n.cierre?.153:.044)
   plan.push({t:origen+tiempo,voz,variante,soyYo})
   cantidad++;anterior=n.t
  }
  comienzo=n.respiro
 }
}
export function partitura(v,k,i){
 const plan=[]
 entradas(v.ella,0,'vozAnahi',true,plan)
 entradas(v.otra,v.inicio,k==='jan'||i===9?'vozJan':k==='noa'||i===1?'vozNoa':k?'vozMar':'vozVecino',false,plan)
 return plan
}

export function crearPulso(){
 let turno,plan=[],siguiente=0,ultimaVoz=-10,ultimaCharla=-10,vecino=-1
 let carga=0,subida=0,tiempo=0,enfriar=0,soplo=2,accionAgua=null
 let x=0,z=0,anterior=0
 function reiniciar(){
  carga=subida=enfriar=anterior=0;soplo=2
  ultimaVoz=ultimaCharla=-10;vecino=-1;turno=accionAgua=null;plan=[]
 }
 function respirar(m,p,dt,fx){
  const viaje=hypot(p.x-x,p.z-z)>2.6
  if(viaje)reiniciar()
  x=p.x;z=p.z
  tiempo+=dt;enfriar-=dt;soplo+=dt
  const libre=!m.activa&&!m.swim&&m.grounded&&m.action==='idle'
  const v=m.speed,pendiente=m.pendiente||0
  if(libre){
   if(pendiente>.012&&v>.79)subida+=pendiente*v*dt
   else if(v<.62||pendiente<-.008)subida=max(0,subida-.47*dt)
   const cima=subida>.39&&pendiente<.009&&v>1
   const frena=carga>2.31&&v<.55&&anterior>=.55
   if((cima||frena)&&enfriar<=0){
    fx(cima?'cima':'aliento',{tono:m.bike?.94:1})
    soplo=0;enfriar=8.5
   }
   if(cima||frena)subida=carga=0
   carga=max(0,min(6,carga+dt*(v>(m.bike?7:4.15)?1:v<.7?-2.5:-.47)))
  }else if(m.activa||m.swim)subida=carga=0
  anterior=v
  m.soplo=libre&&soplo<.72?sin(Math.PI*soplo/.72)**2:0
 }
 function contactos(m,p,fx){
  const pisar=m.grounded&&!m.swim&&!m.bike&&m.action!=='glide'&&m.action!=='climb'
  if(pisar&&(m.land>.1||m.step)){
   const pie=m.step||p,caida=m.land>.1
   const dentro=recintoSonoro(pie.x,pie.y,pie.z)
   const surface=material({x:pie.x,y:pie.y,z:pie.z,inside:dentro,floor:m.floor,action:m.action,juego:m.activa?.ride?.tipo})
   const mojado=m.banador&&m.humedad>.12&&surface!=='agua'
   const id=caida?'land':mojado?'mojado':'step'
   fx(id,{surface,side:pie.side||0,speed:m.speed,land:m.land,banador:m.banador,
    ambiente:mojado&&!caida?.71+.29*m.humedad:1,x:pie.x,z:pie.z})
   if(caida&&!m.banador&&m.land>.36)fx('mochila',{delay:.047,ambiente:.44+.5*m.land})
  }
  const botella=m.activa?.type==='water'&&m.action==='water'?m.activa:null
  if(botella&&botella!==accionAgua&&m.actionTime>=1.927){
   fx('tapon',{pan:-.11});accionAgua=botella
  }
  if(!botella)accionAgua=null
 }
 function voces(p,yaw,e,fx){
  const v=e?.type==='talk'?e.turno:null
  if(turno!==v){
   turno=v;siguiente=0;plan=v?partitura(v,e.historia,e.vecino?.i):[]
  }
  if(!v)return
  ultimaCharla=tiempo
  while(siguiente<plan.length&&v.t>=plan[siguiente].t){
   const n=plan[siguiente++]
   if(v.t-n.t>.126)continue
   const q=n.soyYo?p:e.vecino?.p||p
   const sonido=perspectiva(p,q,yaw)
   sonido.variante=n.variante
   if(n.voz==='vozVecino')sonido.tono=.95+.043*((e.vecino?.i||0)%7)
   fx(n.voz,sonido)
   ultimaVoz=tiempo
  }
 }
 function paseo(p,yaw,lista,e,fx){
  if(e?.type==='talk'||e?.type==='dance'||e?.type==='self')return
  let cerca=7.6,habla=null
  for(const b of lista){
   const q=b.p,dx=q.x-p.x,dz=q.z-p.z
   if(dx*dx+dz*dz>64||b.wet)continue
   const d=hypot(dx,dz,q.y-p.y)
   if(b.pose.pisada&&d<5.55&&b.actor.tipo==='chanclas'){
    const a=perspectiva(p,q,yaw)
    fx('chancla',{surface:material(q),vecinal:true,banador:true,side:b.pose.pisada,
     pan:a.pan,ambiente:.54*a.ambiente*limitar((5.55-d)/2.31)})
   }
   const saluda=b.greeting>=0&&b.greeting<.126
   if((saluda||b.charla>.41)&&d<cerca){
    cerca=d;habla=b
   }
  }
  if(tiempo-ultimaVoz<1.46||tiempo-ultimaCharla<.94)return
  for(const b of lista.naipes||[]){
   if(!b.llamada)continue
   const d=b.p.distanceTo(p)
   if(d<9&&(!habla||d<cerca)){cerca=d;habla=b}
  }
  if(!habla)return
  if(vecino===habla.i&&tiempo-ultimaVoz<5.8)return
  vecino=habla.i;ultimaVoz=tiempo
  const a=perspectiva(p,habla.p,yaw)
  a.ambiente*=habla.greeting>=0?.58:.34
  a.tono=habla.vozMesa?(vecino===14?.87:1.19):.98+.052*(vecino%6)
  a.variante=habla.greeting>=0?0:habla.vozMesa?(vecino===14?1:3):vecino%2?3:1
  fx(vecino===1?'vozNoa':vecino===9?'vozJan':'vozVecino',a)
 }
 function sonar(m,p,yaw,lista,fx){
  contactos(m,p,fx);voces(p,yaw,m.activa,fx);paseo(p,yaw,lista,m.activa,fx)
 }
 return {respirar,sonar,reiniciar}
}
