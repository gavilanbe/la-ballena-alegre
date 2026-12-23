// Lo que un plan le pide a un vecino: ir a un sitio, esperar, mirar, hacer algo.
// Mientras tenga una orden no sigue su paseo de siempre; al soltarla, vuelve a él andando.
import * as T from 'three'
import {floorAt,resolve} from '../fisica.js'
import {camino} from '../camino.js'
const {hypot,atan2,sin,cos,min,max,abs,exp,PI,sign}=Math
const vuelta=a=>atan2(sin(a),cos(a)),lim=(v,a,b)=>max(a,min(b,v)),q3=new T.Vector3(),base=new T.Vector3()
const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
// orden: {ruta:[[x,z]…], v:metros por segundo, al(b):al llegar, mira:{x,z}, rumbo, accion, salta, y, charla,
//         conduce(b,dt): lo lleva todo el plan, manosLibres: sin lo que suele cargar}
export function mandar(b,orden){b.orden={i:0,t:0,vel:b.speed||0,v:1.5,...orden};b.rest=b.focus=0;b.greeting=-1;return b.orden}
export function obedecer(b,dt,p){
 const o=b.orden,q=b.p,pose=b.pose,x0=q.x,z0=q.z;o.t+=dt
 // Conducido: el plan pone el sitio, el rumbo y la mirada en cada paso.
 if(o.conduce){pose.speed=pose.walked=pose.turn=pose.accel=0;pose.brinco=false;o.conduce(b,dt);b.actor.root.rotation.y=b.yaw;b.speed=0;b.att=1;return false}
 let meta=o.ruta?.[o.i],quiere=null
 if(meta){
  const ultimo=o.i===o.ruta.length-1,d=hypot(meta[0]-q.x,meta[1]-q.z)
  // Lo que de lejos era una línea recta, de cerca se busca bien.
  if(ultimo&&d<14&&d>1.2&&!o.buscado&&!o.atraviesa){o.buscado=true;const r=camino({x:q.x,z:q.z},[meta]);if(r?.length>1){o.ruta=r;o.i=0;meta=r[0]}}
  if(d<(ultimo?.09+o.vel*dt:.42)){o.i++;if(ultimo){o.ruta=null;const al=o.al;o.al=null;o.llega=o.t;al?.(b);if(b.orden!==o)return false}}
  else{
   quiere=atan2(meta[0]-q.x,meta[1]-q.z)
   if(o.rodea>0){o.rodea-=dt;quiere+=o.lado*1.15}
   const recto=cos(vuelta(quiere-b.yaw)),v=o.v*(ultimo?min(1,.16+d/.8):1)*lim(.25+.75*recto,.12,1)
   o.vel+=lim(v-o.vel,-7*dt,5.5*dt)
   q3.set(q.x+sin(quiere)*o.vel*dt,q.y,q.z+cos(quiere)*o.vel*dt)
   if(!o.atraviesa)resolve(q3,q.y+.02,.27)
   const h=floorAt(q3.x,q3.z)
   if(o.atraviesa||abs(h-q.y)<.55){q.x=q3.x;q.z=q3.z}
   // Si no avanza, rodea; si aun así no puede, pasa.
   const gana=d-hypot(meta[0]-q.x,meta[1]-q.z);o.atasco=gana<o.vel*dt*.25?(o.atasco||0)+dt:0
   if(o.atasco>.5){o.atasco=0;o.lado=-(o.lado||(b.i%2?1:-1));o.rodea=.75;o.veces=(o.veces||0)+1;if(o.veces>5){o.atraviesa=true;o.rodea=0}}
  }
 }else o.vel=hacia(o.vel,0,9,dt)
 q.y=o.y??floorAt(q.x,q.z)
 const dx=q.x-x0,dz=q.z-z0,anda=hypot(dx,dz),previa=pose.speed
 pose.speed=hacia(previa,anda/max(1e-4,dt),12,dt);pose.accel=hacia(pose.accel,lim((pose.speed-previa)/max(1e-4,dt),-4,4),7,dt);pose.walked=anda
 const m=o.mira===undefined?p:o.mira,aqui=m?atan2(m.x-q.x,m.z-q.z):b.yaw,meta2=quiere!=null&&anda>.0005?atan2(dx,dz):o.rumbo??(m&&!o.fijo?aqui:b.yaw)
 const giro=lim(vuelta(meta2-b.yaw)*8,-7,7);b.turn=hacia(b.turn,giro,12,dt);b.yaw=vuelta(b.yaw+b.turn*dt);b.actor.root.rotation.y=b.yaw;pose.turn=b.turn
 const ojo=m?lim(vuelta(aqui-b.yaw),-1.2,1.2)*(quiere!=null?.35:1):0,dist=m?max(.5,hypot(m.x-q.x,m.z-q.z)):9
 pose.lookYaw=hacia(pose.lookYaw,ojo,11,dt);pose.lookPitch=hacia(pose.lookPitch,m&&quiere==null?lim(atan2(q.y+b.eyes-(m.y??q.y)-(m===p?1.15:.9),dist),-.5,.45):.02,9,dt)
 const act=o.accion||'idle';pose.actionTime=act===pose.action?pose.actionTime+dt:0;pose.action=act;pose.brinco=!!o.salta&&anda>.001
 b.speed=o.vel;b.att=1
 return false
}
// Vuelve a su paseo: andando si se le ve, de golpe si no hay nadie mirando.
export function soltar(b,ojos,v=1.35){
 b.pose.encargo=null
 if(!b.orden)return
 b.s=b.path.marca(b.p.x,b.p.z);b.path.at(b.s,base);const d=hypot(base.x-b.p.x,base.z-b.p.z),lejos=ojos.every(o=>hypot(o.x-b.p.x,o.z-b.p.z)>46)
 const fin=()=>{b.s=b.path.marca(b.p.x,b.p.z);b.speed=b.orden?.vel||0;b.orden=null;b.pose.brinco=false;b.breakIn=6;b.cooldown=8}
 if(lejos||d<.5){if(lejos){b.p.set(base.x,floorAt(base.x,base.z),base.z)}return fin()}
 mandar(b,{ruta:ruta(b.p,[base.x,base.z]),v,al:fin,mira:null})
}
// Camino a pie. De cerca esquiva de verdad; de lejos va recto y rodea sobre la marcha.
export function ruta(p,fin){
 const d=hypot(fin[0]-p.x,fin[1]-p.z)
 if(d<17){const r=camino(p,[fin]);if(r?.length)return r}
 return [fin]
}
