// Las matas sueltas del pinar: briznas que nacen juntas, se vencen por la punta y se apartan
// al pasar. Y la cola de liebre, la gramínea de borla blanca de las dunas del Baix Llobregat.
import * as T from 'three'
import {asoma} from './arboles.js'
const {sin,cos}=Math
export const esHierba=g=>g==='hierba'||g==='liebre'
// Una unidad de ancho y de alto. El color de cada mata multiplica: pie en sombra y punta seca.
function mata(n,colas,s){
 const az=(a=0,b=1)=>(s=(Math.imul(s,1664525)+1013904223)>>>0,a+(b-a)*s/4294967296),pos=[],nor=[],rgb=[],ix=[]
 const punto=(x,y,z,N,c)=>{pos.push(x,y,z);nor.push(...N);rgb.push(...c);return pos.length/3-1}
 const tinte=(k,t)=>[(.40+.86*k*k)*t,(.46+.70*k)*t,(.42+.30*k)*t]
 // Una brizna de `cortes` tramos: nace a `r` del centro, se abre `cae` y gira un poco sobre sí.
 function brizna({a,r,l,cae,w,t,cortes,gira=0,tallo=false}){
  const c=cos(a),q=sin(a),N=[c*.42,.9,q*.42];let ant=null
  for(const k of cortes){
   const d=r+cae*k*k,y=l*(k-.13*k*k),h=w*(1-(tallo?.30:.80)*k*k),b=a+gira*k,u=-sin(b)*h,v=cos(b)*h
   if(k===1&&!tallo){ix.push(ant[0],ant[1],punto(c*d,y,q*d,N,tinte(1,t)));break}
   const p=[punto(c*d-u,y,q*d-v,N,tinte(k,t)),punto(c*d+u,y,q*d+v,N,tinte(k,t))]
   if(ant)ix.push(ant[0],ant[1],p[1],ant[0],p[1],p[0]);ant=p
  }
 }
 for(let i=0;i<n;i++){const l=az(.50,1);brizna({a:i*2.4+az(-.35,.35),r:az(.01,.10),l,cae:l*az(.16,.58),w:az(.026,.047),t:az(.84,1.14),cortes:[0,.42,.76,1],gira:az(-.7,.7)})}
 for(let i=0;i<colas;i++){
  const a=i*2.1+az(0,.9),r=az(.02,.11),l=az(1.12,1.46),cae=az(.10,.34),X=cos(a)*(r+cae),Z=sin(a)*(r+cae),Y=l*.87
  // El tallo llega con cuerpo hasta la borla: afilado como una brizna, a cuatro pasos no se veía y la borla flotaba.
  brizna({a,r,l:l*.98,cae,w:.021,t:1.3,cortes:[0,.5,1],tallo:true})
  // La borla: un huevo de pelusa crema, algo vencido hacia donde cae el tallo.
  const R=az(.062,.080),H=az(.17,.22),V=[],x=cos(a)*.05,z=sin(a)*.05
  for(const [k,f,c] of [[0,.62,[1.05,1.02,1.7]],[.42,1,[1.42,1.40,2.6]],[.80,.72,[1.62,1.60,3.1]]])V.push(Array.from({length:6},(_,j)=>{const b=j*1.0472+k;return punto(X+x*k+cos(b)*R*f,Y+H*k,Z+z*k+sin(b)*R*f,[cos(b)*.7,.35+k*.6,sin(b)*.7],c)}))
  const abajo=punto(X,Y-H*.16,Z,[0,.1,0],[.8,.78,1.2]),punta=punto(X+x*1.2,Y+H*1.12,Z+z*1.2,[0,1,0],[1.72,1.70,3.3])
  for(let j=0;j<6;j++){const k=(j+1)%6;ix.push(abajo,V[0][j],V[0][k],V[2][j],punta,V[2][k]);for(const n of [0,1])ix.push(V[n][j],V[n+1][j],V[n+1][k],V[n][j],V[n+1][k],V[n][k])}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix)
 return g
}
export function plantarHierba(geo){geo.hierba=mata(10,0,4127);geo.liebre=mata(8,3,9341)}
export function materialHierba(mat,viento,vientoGLSL){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  mat.userData.sol(s);Object.assign(s.uniforms,{viento,ventana:asoma.ventana})
  s.vertexShader=vientoGLSL+'uniform float viento;uniform vec4 ventana;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec3 mundo=(instanceMatrix*vec4(transformed,1.)).xyz;
   float alto=transformed.y*transformed.y*length(instanceMatrix[1].xyz);
   mundo.xz+=vec2(.26,-.44)*alto*(brisa(viento,mundo.xz,.62)-.34+.10*sin(viento*4.1+mundo.x*5.+mundo.z*3.));
   // Al pasar, se abren hacia fuera y se tumban un poco.
   vec2 lejos=mundo.xz-ventana.xz;float r=length(lejos),cede=ventana.w*smoothstep(.56,.13,r)*step(abs(ventana.y-.9-mundo.y),1.1);
   mundo.xz+=lejos/max(r,.02)*cede*min(.24,alto*1.1);mundo.y-=cede*alto*.42;
   mvPosition=modelViewMatrix*vec4(mundo,1.);
   gl_Position=projectionMatrix*mvPosition;`)
  // Las dos caras reciben la misma luz: la del suelo del que nacen.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
 }
 m.customProgramCacheKey=()=>'hierba'
 return m
}
