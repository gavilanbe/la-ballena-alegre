import {contact} from './mundo.js'
import {inclinar} from './relieve.js'
import {floorAt,clamp} from './fisica.js'
import {campana,guias} from './contactos.js'
const {exp,PI,max,min,abs,sin,cos}=Math
// Luz de relleno cálida, más intensa en los planos que miran a cámara.
// Usar la reflectancia local mantiene el dibujo oscuro de cejas y pupilas.
// Se evalúa en espacio lineal antes de la conversión a sRGB.
export function rebote(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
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
