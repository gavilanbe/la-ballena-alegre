import {Vector2,Vector4} from 'three'
import {contact} from './mundo.js'
import {inclinar} from './relieve.js'
import {floorAt,clamp} from './fisica.js'
import {campana,guias} from './contactos.js'
const {exp,PI,max,min,abs,sin,cos}=Math
// Luz de relleno cálida, más intensa en los planos que miran a cámara.
// Usar la reflectancia local mantiene el dibujo oscuro de cejas y pupilas.
// Se evalúa en espacio lineal antes de la conversión a sRGB.
// Quien queda pegado a la lente se deshace en puntitos en vez de tapar la pantalla.
// x, a cuántos metros ya no se ve; y, a cuántos se ve entero. A cero, no hace nada.
export const lente={value:new Vector2()}
function deshacer(shader,distancia,cabecera){
 shader.uniforms.uLente=lente
 shader.fragmentShader='uniform vec2 uLente;'+cabecera+'\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  if(uLente.y>0.){float dLente=${distancia};
   if(dLente<uLente.y&&smoothstep(uLente.x,uLente.y,dLente)<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}`)
}
// Se borra por igual todo lo de una persona, según lo cerca que tenga la cabeza: así se ve el camping y no el interior
// del cuerpo. Piel, pelo, ropa y cara comparten `lejos`, que se mide al ir a dibujarla. Los objetos cuentan por sí mismos.
// Lo que se quede sin esto se verá flotando. (Funciones declaradas: hay módulos que las piden antes de que este acabe de cargar.)
export function deshace(shader){deshacer(shader,'length(modelViewMatrix[3].xyz)','uniform mat4 modelViewMatrix;')}
export function deshaceGente(shader,lejos){shader.uniforms.uLejos=lejos;deshacer(shader,'uLejos','uniform float uLejos;')}
export function rebote(shader){deshace(shader);rellena(shader)}
export function reboteGente(shader,lejos){deshaceGente(shader,lejos);rellena(shader)}
export function mideLente(malla,cabeza,lejos){const antes=malla.onBeforeRender;malla.onBeforeRender=function(r,s,camara,...mas){antes.call(this,r,s,camara,...mas);const a=cabeza.matrixWorld.elements,b=camara.matrixWorld.elements;lejos.value=Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])}}
// Dentro de las piscinas, lo que queda bajo el agua se va azulando y le corre por encima la red de luz del fondo.
// x: hay piscina cerca; y: reloj; z: tarde; w: nublado.
export const pila={value:new Vector4()}
function rellena(shader){
 shader.uniforms.uPila=pila
 shader.fragmentShader='uniform vec4 uPila;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float caraFrente=clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
  float luzBase=dot(diffuseColor.rgb,vec3(.30,.58,.12));
  float luzReal=dot(outgoingLight,vec3(.30,.58,.12));
  float sombraSuave=1.-smoothstep(.42,1.08,luzReal/max(.027,luzBase));
  float perfil=1.-caraFrente;
  float superficie=smoothstep(.011,.096,luzBase);
  vec3 rebotePiel=diffuseColor.rgb*vec3(.171,.155,.137)+sqrt(diffuseColor.rgb)*.122*superficie;
  outgoingLight+=rebotePiel*sombraSuave*(.73+.27*caraFrente);
  outgoingLight+=diffuseColor.rgb*vec3(.057,.048,.045)*(1.-smoothstep(.22,.85,luzReal));
  outgoingLight+=vec3(.079,.064,.051)*perfil*perfil*(.26+.74*sombraSuave);
  if(uPila.x>.5&&cameraPosition.y>.18){
   vec3 enMundo=cameraPosition-vViewPosition*mat3(viewMatrix);float honda=.135-enMundo.y;
   if(honda>0.&&enMundo.x>236.&&enMundo.x<335.&&enMundo.z>411.&&enMundo.z<444.){
    // Mirando al ras hay más agua por medio: la pierna se pierde en el azul en vez de blanquear con el reflejo.
    float rasa=1.-abs(normalize(enMundo-cameraPosition).y);rasa*=rasa;
    float agua=1.-exp(-honda*(4.6+6.*rasa));vec2 o=enMundo.xz*12.+enMundo.y*vec2(7.,-6.);
    float red=smoothstep(.20,.02,min(abs(sin(o.x+1.3*sin(o.y*.9+uPila.y*1.1))),abs(sin(o.y+1.3*sin(o.x*.8-uPila.y*1.3)))));
    outgoingLight*=mix(vec3(1.),vec3(.27,.95,1.16),agua)*(1.+.42*red*min(1.,honda*7.)*(1.-.75*uPila.z)*(1.-uPila.w));
    outgoingLight=mix(outgoingLight,mix(vec3(.010,.30,.52),vec3(.006,.05,.16),uPila.z),agua*(.34+.36*rasa));
   }
  }
  #include <opaque_fragment>`)
}

// Las sombras pequeñas usan el mismo disco difuso que el resto del camping.
// Sólo la mano que está a pocos centímetros del apoyo oscurece la superficie.
export function crearApoyos(scene,shadow,feet){
 const asiento=contact(scene,.546),manos=[contact(scene,.164),contact(scene,.164)]
 asiento.name='Contacto · asiento';asiento.visible=false
 manos.forEach((s,i)=>{s.name='Contacto · mano '+i;s.visible=false})
 function actualizar(p,player,rumbo,m,activo,ver){
  const nivel=floorAt(p.x,p.z),h=max(0,p.y-nivel)
  const suelo=ver&&player.root.visible&&!m.swim&&h<3.6
  shadow.visible=suelo
  if(suelo){
   shadow.position.set(p.x,nivel+.016,p.z)
   inclinar(shadow,p.x,p.z,0);shadow.rotateX(-PI*.5)
   shadow.material.opacity=(.48+.134*exp(-h*12))/(1+1.36*h)
   shadow.scale.setScalar(.78+.287*h)
  }
  for(let i=0;i<2;i++){
   const s=feet[i],v=player.limbs[i].sole
   s.visible=false
   if(!suelo||m.bike||h>.85)continue
   const y=floorAt(v.x,v.z),dy=max(0,v.y-y)
   if(dy>.168||v.y<y-.13)continue
   s.visible=true;s.position.set(v.x,y+.011,v.z)
   inclinar(s,v.x,v.z,rumbo);s.rotateX(-PI*.5)
   s.scale.set(.421+.84*dy,.886+1.04*dy,1)
   s.material.opacity=.88*exp(-22*dy)*(1-dy/.168)
  }
  const silla=activo?.seat
  const apoyo=silla?silla[1]:activo?.type==='self'?.598:0
  const peso=silla?clamp(1-abs(p.y-apoyo)*6,0,1):activo?.type==='self'?m.seatMix||0:0
  asiento.visible=suelo&&peso>.02&&!activo?.hamaca
  if(asiento.visible){
   const atras=activo.tocon?.201:.074
   asiento.position.set(p.x-sin(rumbo)*atras,apoyo+.012,p.z-cos(rumbo)*atras)
   asiento.scale.set(.78,.67,1);asiento.rotation.set(-PI*.5,rumbo,0,'YXZ')
   asiento.material.opacity=.76*peso
  }
  const timbre=activo?.type==='bell',guia=activo?.type==='self'&&activo.fase==='guias'
  for(let j=0;j<2;j++){
   const s=manos[j]
   s.visible=false
   if(!suelo||!(guia||timbre&&j===1))continue
   const mano=player.limbs[j].wrist
   mano.updateWorldMatrix(true,false)
   s.position.set(0,-.013,.061).applyMatrix4(mano.matrixWorld)
   const pos=s.position
   if(timbre&&(pos.x<campana.x-.146||abs(pos.z-campana.z)>.278))continue
   const y=timbre?campana.y-.123:guias.altura+.074
   const d=max(0,pos.y-y)
   if(d>.195)continue
   pos.y=y;s.visible=true;s.material.opacity=.55*exp(-14*d)*(1-d/.195)
   s.scale.setScalar(1+1.66*d)
  }
 }
 return {actualizar,asiento,manos}
}
