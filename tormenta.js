// La tormenta de verano: el cielo se encapota, la luz se vuelve gris y, al escampar, sale el arcoíris.
// Con todo a 0 no cambia ni un píxel. Quién manda cuánto: vivo/tiempo.js.
import * as T from 'three'
import {LADO,ALTO} from './vivo/techos.js'
const blanco=()=>{const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true;return t}
// Altura de lo que hay encima de un punto; -9 si es el cielo.
export const techoGLSL=`
uniform sampler2D techo;uniform vec2 centroTecho;
float alturaTecho(vec2 p){vec2 q=(p-centroTecho)/${LADO.toFixed(1)};q=vec2(q.x+.5,.5-q.y);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -9.;vec4 v=textureLod(techo,q,0.);float d=dot(v.abg,vec3(255./256.,255./65536.,255./16777216.));return d>.998?-9.:${ALTO.toFixed(1)}-d*${(ALTO+2).toFixed(1)};}
`
// Dónde se queda el agua: manchas de medio metro a tres, sin repetirse.
export const charcaGLSL=`
uniform float lluMoja;uniform vec3 lluBrillo,lluSol,lluDir;
float lluHondo(vec2 s){return .5+.5*sin(s.x*1.9+1.7*sin(s.y*1.3)+.6*sin(s.y*4.1))*sin(s.y*1.6+1.5*sin(s.x*1.1)+.5*sin(s.x*3.7));}
`
// Lo que mira hacia arriba y está al raso se oscurece, y en lo hondo se ve el cielo.
const mojarGLSL=`
if(lluMoja>0.){
 vec3 nM=inverseTransformDirection(normal,viewMatrix);
 if(nM.y>.5){
  vec3 vM=(vec4(vViewPosition,0.)*viewMatrix).xyz,pM=cameraPosition-vM;vM=normalize(vM);
  float h=lluHondo(pM.xz),seco=step(pM.y+.30,alturaTecho(pM.xz+.09*vec2(sin(pM.z*23.),sin(pM.x*19.))));
  float m=smoothstep(.62-.55*h,1.02-.55*h,lluMoja)*(1.-seco)*smoothstep(.5,.86,nM.y);
  if(m>0.){
   // En las hojas el agua no se queda: se ponen más verdes, no grises.
   float verde=step(diffuseColor.r*1.12,diffuseColor.g)*step(diffuseColor.b*1.06,diffuseColor.g);
   float lleno=(1.-verde)*smoothstep(.60,.80,h+.12*lluMoja)*smoothstep(.35,.8,lluMoja)*(pM.z>468.?.12:1.);
   vec3 n=normalize(mix(nM,vec3(0.,1.,0.),.85*lleno)),r=reflect(-vM,n);
   float F=pow(1.-max(0.,dot(vM,n)),3.2);
   outgoingLight*=mix(vec3(1.),mix(vec3(.70,.72,.76),vec3(.52,.54,.60),lleno),m);
   outgoingLight=mix(outgoingLight,lluBrillo*(.92+.18*r.y),m*F*mix(mix(.26,.07,verde),.92,lleno));
   outgoingLight+=lluSol*m*(.06*pow(max(0.,dot(r,lluDir)),9.)+lleno*.9*pow(max(0.,dot(r,lluDir)),70.));
  }
 }
}
`
const c=h=>new T.Color(h),plomo=c('#a9bccb'),plomoTarde=c('#c3a9b4'),velo=c('#97a5ad'),veloTarde=c('#b79a9f'),tierra=c('#7f7c74'),rayo=c('#dfe8ff'),q=new T.Color()
export function crearTormenta(scene){
 // nublo: cuánto tapan las nubes · cortina: cuánta lluvia hay en el aire · rayo: el fogonazo · arco: el arcoíris
 const v=scene.userData.tiempo={nublo:{value:0},cortina:{value:0},rayo:{value:0},arco:{value:0},nubeT:{value:0},eje:{value:new T.Vector3(.74,-.235,.63).normalize()},
  // Suelo mojado: cuánto, qué cielo refleja, por dónde le da el sol, y lo que hay a cubierto (vivo/techos.js).
  mojado:{value:0},brillo:{value:new T.Color()},solVivo:{value:new T.Color()},solDir:{value:new T.Vector3(0,1,0)},techo:{value:blanco()},centroTecho:{value:new T.Vector2(1e6,1e6)}}
 const moja=()=>({lluMoja:v.mojado,lluBrillo:v.brillo,lluSol:v.solVivo,lluDir:v.solDir,techo:v.techo,centroTecho:v.centroTecho})
 return {valor:v,mojar(s){Object.assign(s.uniforms,moja());s.fragmentShader=techoGLSL+charcaGLSL+s.fragmentShader.replace('#include <opaque_fragment>',mojarGLSL+'#include <opaque_fragment>')},luces({sun,hemi,rim},tarde,noche=0){
  const n=v.nublo.value,r=v.rayo.value
  if(v.mojado.value>0){v.brillo.value.copy(scene.fog.color).lerp(q.copy(velo).lerp(veloTarde,tarde),n*.94).multiplyScalar(1-.75*noche);v.solVivo.value.copy(sun.color).multiplyScalar((1-n)*(1-noche)*(.8+.7*tarde));v.solDir.value.set(-45,70-tarde*48,-38).normalize()}
  if(!n&&!r)return
  sun.color.lerp(q.copy(plomo).lerp(plomoTarde,tarde),n*.8);sun.intensity*=1-.84*n;hemi.color.lerp(q.copy(plomo).lerp(plomoTarde,tarde),n*.75);hemi.groundColor.lerp(tierra,n*.7);hemi.intensity*=1-.06*n
  if(r){hemi.color.lerp(rayo,r*.8);hemi.intensity+=1.5*r}rim.intensity*=1-.5*n
  scene.fog.color.lerp(q.copy(velo).lerp(veloTarde,tarde),n*.94);if(r)scene.fog.color.lerp(rayo,r*.35)
  const k=v.cortina.value;scene.fog.near*=1-.55*k;scene.fog.far*=1-.36*k}}
}
export const cieloDeTormenta=`
 uniform float nublo;uniform float rayo;uniform float arco;uniform float nubeT;uniform vec3 eje;
 // Panza de nubes: bultos redondos que se empujan, más apretados cuanto más lejos.
 float panza(vec2 q){
  q+=.42*vec2(sin(q.y*1.1+nubeT*.9),sin(q.x*.9-nubeT*.7))+.13*vec2(sin(q.y*3.3-nubeT),sin(q.x*2.9+nubeT*1.2));
  float a=1.-abs(sin(q.x*1.05+.8*sin(q.y*.7))),b=1.-abs(sin(q.y*1.45+.9*sin(q.x*.8)+1.7)),e=1.-abs(sin(q.x*2.7-q.y*2.1+1.5*a)),g=1.-abs(sin(q.x*4.6+q.y*5.3+2.*b));
  return .44*a+.30*b+.18*e*(.4+.6*a)+.08*g;
 }
 vec3 encapotado(vec3 d,float y){
  vec2 q=d.xz/(y+.21);
  float n=panza(q),w=clamp(1.18-1.25*n,0.,1.),l=clamp((panza(q+vec2(.10,.085))-n)*3.2,-1.,1.);
  vec3 alta=mix(vec3(.335,.392,.462),vec3(.372,.342,.430),dusk),baja=mix(vec3(.635,.688,.712),vec3(.760,.610,.590),dusk);
  vec3 c=mix(baja,alta,pow(y,.42));
  float k=smoothstep(.0,.16,y);c*=1.+k*(.46*(w-.46)+.17*l);c+=k*vec3(.050,.052,.050)*max(0.,l)*w;
  return srgb(c+vec3(.30,.33,.40)*rayo*(.35+.85*w));
 }
 vec3 iris(float u){return clamp(vec3(smoothstep(.46,.72,u)+.42*(1.-smoothstep(.02,.20,u)),smoothstep(.20,.46,u)*(1.-smoothstep(.66,.96,u)),1.-smoothstep(.34,.58,u)),0.,1.);}
 // De fuera adentro: rojo arriba, violeta abajo; dentro el cielo es más claro y hay un segundo arco flojito.
 vec3 conArco(vec3 c,vec3 d,float y){
  float a=acos(clamp(dot(d,eje),-1.,1.)),u=(a-.665)/.074,w=smoothstep(.0,.16,u)*(1.-smoothstep(.86,1.,u)),u2=1.-(a-.862)/.088,w2=smoothstep(.0,.2,u2)*(1.-smoothstep(.8,1.,u2));
  float k=arco*(1.-exp(-(y+.012)*16.));
  c+=vec3(.055,.060,.064)*k*(1.-smoothstep(.52,.68,a))*smoothstep(.30,.66,a);
  c=mix(c,c*.52+srgb(iris(clamp(u,0.,1.)))*.62,w*k*.80);
  return mix(c,c*.86+srgb(iris(clamp(u2,0.,1.)))*.20,w2*k*.34);
 }
`
