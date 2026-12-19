import {Frustum,Matrix4} from 'three'
import {tabla} from './escenario.js'
import {invitados,senalId} from './historias.js'

// La cara B dura 24 corcheas. Miramos a quienes contestan durante la
// segunda frase. El plano habitual y los controles permanecen disponibles.
export const corchea=.307
const aro=[2,4,6,9,11,16,18,19,21]
const aplausos=[3,7,10,17,19,21,22]
// Golpes compartidos por el audio y el esqueleto. El ensayo central queda
// libre para la señal de Noa y la respuesta elegida de las cucharillas.
function acento(t,lista,ancho){
 const q=t/corchea,n=Math.round(q)
 if(!lista.includes(n))return 0
 const d=(q-n)*corchea
 return Math.exp(-((Math.max(0,Math.abs(d-.014)-.024)/ancho)**2))
}
export const vibracion=t=>acento(t,aro,.046)
export function palmada(t,i){
 const grupo=i%2
 return acento(t-(grupo?.023:0),aplausos,.071)
}
export function choque(t,primero){
 return acento(t,primero?[12,13,15]:[12,14,15],.045)
}
export function prepararFila(a,accion){
 accion.publico=invitados(a)
 accion.pulsos=[]
 if(accion.publico.includes(1))accion.pulsos.push([8,senalId(a.fila)===0?'bicibell':'bell'])
 if(accion.publico.includes(9)){
  const notas=a.fila.jan===1?[12,13,15]:[12,14,15]
  for(const n of notas)accion.pulsos.push([n,'cucharas'])
 }
 for(const n of aro)accion.pulsos.push([n,'pandereta'])
 for(const n of aplausos)accion.pulsos.push([n,'palmas'])
 accion.pulsos.push([7.4,'vozVecino'],[21.44,'vozAnahi'])
 accion.pulsos.sort((a,b)=>a[0]-b[0])
}
export function escucharFila(e,audio){
 if(!e.pulsos?.length)return
 while(e.pulsos.length&&e.t>=corchea*e.pulsos[0][0]){
  const [pulso,id]=e.pulsos.shift()
  if(id==='pandereta')audio.fx(id,{pan:-.21,ambiente:pulso%4===0?.85:.57,tono:pulso%2?.938:1.04})
  else if(id==='palmas')audio.fx(id,{pan:pulso%2?.29:-.27,ambiente:pulso<16?.36:.68,tono:pulso%2?1.08:.95})
  else if(id.startsWith('voz'))audio.fx(id,{variante:2,pan:pulso<9?.36:-.18,ambiente:.56})
  else audio.fx(id,id==='cucharas'?{pan:.2,respuesta:true,tono:pulso===15?.86:1.08}:{pan:-.22,ambiente:.79})
 }
}
export function verFila(camera,e,quieto,fov){
 if(quieto||!e?.publico?.length||e.libre||e.t<8*corchea||e.t>=16*corchea)return
 const dos=e.publico.length===2,verticalEstrecha=dos&&camera.aspect<.82
 const u=verticalEstrecha?-2.31:dos?-2.25:camera.aspect>1.3?-2.42:-2.77,v=dos?-4.22:-4.07
 const altura=dos?1.042:e.publico[0]===9?.858:1.14
 const desplazamiento=(verticalEstrecha?.048:.19)*Math.cos(Math.PI*(e.t/(8*corchea)-1))
 const [x,z]=tabla(u+desplazamiento-.09,verticalEstrecha?-2.47:-2.62),[X,Z]=tabla(u,v)
 camera.position.set(x,verticalEstrecha?1.95:1.66,z)
 camera.lookAt(X,altura,Z)
 const alcance=(dos?2.43:1.37)/Math.max(.32,camera.aspect)
 const vertical=2*Math.atan(alcance/3.29)*180/Math.PI
 fov(Math.min(112,Math.max(dos?62:61,vertical)))
}

// Preparar el contraplano en los primeros compases. La otra cámara no se
// dibuja. Cada cuadro puede estrenar un material sin cortar la música.
const preparativos=new WeakMap()
export function anticiparFila(renderer,scene,camera,e){
 if(!e.publico.length||e.libre||e.t<.14||e.t>=8*corchea)return
 if(!preparativos.has(e)){
  const segunda=camera.clone(),seleccion=[],vistos=new Set()
  verFila(segunda,{publico:e.publico,t:8*corchea},false,f=>{
   segunda.fov=f+5;segunda.updateProjectionMatrix()
  })
  segunda.updateMatrixWorld()
  const cono=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(segunda.projectionMatrix,segunda.matrixWorldInverse))
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.userData.campo||Array.isArray(o.material))return
   if(vistos.has(o.material)||renderer.properties.get(o.material).currentProgram)return
   if(!cono.intersectsObject(o))return
   vistos.add(o.material)
   seleccion.push(o)
  })
  preparativos.set(e,{segunda,seleccion})
 }
 const {segunda,seleccion}=preparativos.get(e)
 while(seleccion.length){
  const m=seleccion.shift()
  if(renderer.properties.get(m.material).currentProgram)continue
  // Aislar el material de este objeto, sin preparar todos sus hijos a la vez.
  const muestra=Object.create(m)
  muestra.children=[]
  renderer.compile(muestra,segunda,scene)
  break
 }
}
