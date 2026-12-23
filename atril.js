// La biblioteca de gestos de los vecinos (gestos.js), tocada por quien juega. Aquí se decide
// cuándo le apetece cada uno y se llevan los brazos a su sitio; la postura la suma personaje.js.
// Para un gesto nuevo basta con su ficha en gestos.js y su nombre en PORTE.
import * as T from 'three'
import {crearPartitura} from './gestos.js'
import {crearDirector} from './director.js'
import {crearMariposa} from './mariposa.js'
import {Muelle,alcanzar,palma,muneca} from './miembros.js'
const {min,max,sin,exp,PI}=Math
const suave=v=>{v=max(0,min(1,v));return v*v*(3-2*v)}
const BRAZO=.192,ANTE=.145
export const PORTE={reposo:null,energia:1.1,charla:'nina',saludo:'hola',pausa:[1.7,4.8],tarda:1.5,camina:7,
 gestos:['tirantes','mochila','puntillas','puntera','flequillo','estira','palmas','coja','pica','cordon','tararea','mariposa','botes','gira','visera','rasca','atras','jarras','mosquito','bostezo','suspira','piedra','manos','abanica','sudor','cuello','reloj','pelo','gafas','barba']}
export function crearAtril({limbs,hip,upper,head,root,mallas}){
 const neck=new T.Object3D(),c=crearPartitura({limbs,hip,body:upper,neck,head,medidas:{ancho:1,tronco:1,cabeza:1},grueso:1,caraX:1,L:BRAZO+ANTE,goma:.34,bulto:.038,mallas})
 const yo={i:41,nino:true,ala:'',mochila:true,barba:false,gafas:false,melena:true,cordones:true,sandalia:false,bolsillos:false,bicho:true},director=crearDirector(PORTE,yo)
 const baja=new Muelle(0,13,.62),qa=new T.Quaternion(),qb=new T.Quaternion(),qh=new T.Quaternion(),qR=new T.Quaternion(),v=new T.Vector3(),nariz=new T.Vector3(),ojos=new T.Vector3(),mira={x:0,y:0,w:0}
 const bicho=crearMariposa(root),o={c,baja:0,wave:0,fatiga:0,alivio:1,nombre:''}
 let parada=0,correr=0,descanso=0,sentada=0
 for(const l of limbs){l.cede=1;l.mando={w:0,agarre:0,abre:0,indice:0,pulgar:0}}
 // Ganas de cada cosa según la hora, el sol y lo que lleve puesto. Lo que no sale aquí vale uno.
 const G={}
 function apetece(e){
  const noche=e.tarde>.68,sol=!noche&&!e.cubierto
  Object.assign(G,{tirantes:1.5,mochila:1.1,puntera:1.1,puntillas:1.2,flequillo:e.retoca?1.3:0,estira:noche?1.5:.7,palmas:noche?.4:1.1,coja:noche?.3:.9,cordon:.8,tararea:1.2,mariposa:sol?.9:0,botes:.6,gira:.35,visera:sol?1:0,rasca:.35,jarras:.6,atras:.8,
   mosquito:noche?1.4:.22,bostezo:noche?1.5:0,suspira:noche?1:.3,manos:noche?.7:0,abanica:sol?.35:0,sudor:o.fatiga>.35?4:0,piedra:.6,cuello:.3,reloj:.3,pelo:.7,gafas:.9,barba:1})
  if(e.anda){const camina={tararea:3,visera:sol?1:0,sudor:o.fatiga>.35?4:0,reloj:.4,gafas:.6,pelo:.5};for(const n in G)G[n]=camina[n]||0}
  return gana
 }
 const gana=n=>G[n]??1
 function avanza(dt,e){
  correr=e.correr;o.fatiga+=(correr-o.fatiga)*(1-exp(-dt*(correr>.5?.13:.075)));parada=e.quieto?parada+dt:0;descanso=max(0,descanso-dt)
  // Dos cosas que no se echan a suertes: resoplar al parar tras una carrera larga y sentarse si no hay prisa.
  let pide=null
  if(e.quieto&&e.libre&&!e.voz&&e.accion==='idle'){if(o.fatiga>.50&&parada>.22&&parada<1&&!descanso){pide='resopla';descanso=26}else if(parada>46+sentada*30&&!director.actual){pide='sienta';sentada++;parada=1}}
  if(!e.quieto&&!e.anda)sentada=0
  const d=director.avanza(dt,c,{...e,pide,gana:apetece(e),ladoMira:-1})
  o.nombre=d.nombre;o.wave=d.wave;o.baja=baja.va(c.baja,dt);o.d=d
  o.alivio=(1-.9*max(c.pies[0].w,c.pies[1].w))*(1-.85*min(1,c.talones+c.salto*12+c.baja*4))
  if(c.bicho>0){
   nariz.set(0,-.066,.306).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(upper.quaternion).add(upper.position).applyQuaternion(hip.quaternion).add(hip.position)
   ojos.set(0,-.01,.10).add(head.position).applyQuaternion(upper.quaternion).add(upper.position).applyQuaternion(hip.quaternion).add(hip.position)
   bicho.actualizar(dt,director.reloj,8.2,1,nariz,ojos,mira);c.mira(max(-.95,min(.95,mira.x)),mira.y,mira.w)
  }else bicho.quita()
  return o
 }
 function estirar(f,k){if(f.cede===k)return;f.cede=k;f.fore.position.y=-BRAZO*k;f.wrist.position.y=-ANTE*k}
 // La mano va a su sitio: el hombro llega antes que el codo y el codo antes que la muñeca.
 function brazo(f,k=1){
  const M=c.manos[f.s<0?0:1],w=suave(M.w)*k,m=f.mando;m.w=w;if(w<.0005){estirar(f,1);return}
  if(M.k)M.P.addScaledVector(v.set(f.s,0,.6),M.k*sin(PI*w))
  const cede=1+(M.estira?w*min(M.estira,max(0,f.arm.position.distanceTo(M.P)/(BRAZO+ANTE)-.985)):0);estirar(f,cede)
  alcanzar(qa,qb,f.arm.position,M.P,M.polo,BRAZO*cede,ANTE*cede,1);palma(qh,f.s,M.F,M.N);qh.premultiply(qR.copy(qa).multiply(qb).invert());muneca(qh)
  f.arm.quaternion.slerp(qa,suave(w*1.10));f.fore.quaternion.slerp(qb,suave(w*1.03));f.wrist.quaternion.slerp(qh,suave(w*w))
  m.agarre=M.agarre;m.abre=M.abre;m.indice=M.indice;m.pulgar=M.pulgar
 }
 return {avanza,brazo,c,director,estado:o,viste(n){director.viste(n);c.desviste()},reset(externo=true){director.reset(externo);baja.pon(0);c.limpia();parada=o.fatiga=descanso=sentada=0;bicho.quita();for(const l of limbs){estirar(l,1);l.mando.w=0}}}
}
