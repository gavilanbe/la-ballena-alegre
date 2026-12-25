// Cómo se ve la masa: cruda es mate, tibia y se deja pasar un poco de luz; con harina, tiza; y del horno sale dorada, con sus ampollas.
import * as T from 'three'
import {deshace} from '../luz-personas.js'
import {bola} from './masa.js'
const {min,max,sin,cos,sqrt,hypot,PI,random}=Math
export const TONO={masa:'#f0dcb4',honda:'#d2a56c',harina:'#fff5e2'}
const RUIDO=`float hM(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float nM(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hM(i),hM(i+vec3(1.,0.,0.)),f.x),mix(hM(i+vec3(0.,1.,0.)),hM(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hM(i+vec3(0.,0.,1.)),hM(i+vec3(1.,0.,1.)),f.x),mix(hM(i+vec3(0.,1.,1.)),hM(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
vec3 bultoM(vec3 p,vec3 n,float h){vec3 dx=dFdx(p),dy=dFdy(p),a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b));}`
// `aU`: el punto de la bola de fábrica, para que los poros viajen con la piel. `aDato`: harina, mugre, lo estirada y lo hundida.
export function materialMasa({seca=0,tueste=0,dato=true,varios=false}={}){
 const u={uSeca:{value:seca},uTueste:{value:tueste},uHondo:{value:new T.Color(TONO.honda)},uHarina:{value:new T.Color(TONO.harina)}},m=new T.MeshStandardMaterial({color:TONO.masa,roughness:.62});m.name='Masa'
 m.customProgramCacheKey=()=>'masa'+(dato?1:0)+(varios?'v':'');m.uni=u
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u)
  s.vertexShader=`attribute vec3 aU;${dato?'attribute vec4 aDato;':''}varying vec3 vU;varying vec4 vD;varying float vC;\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n vU=aU;vC=normal.y;vD=${dato?'aDato':'vec4(.12,0.,1.,0.)'};`)
  // `varios`: muchos panes en una malla, cada uno con su tueste.
  if(varios)s.vertexShader='attribute float aTueste;varying float vTu;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTu=aTueste;')
  s.fragmentShader=`varying vec3 vU;varying vec4 vD;varying float vC;${varios?'varying float vTu;\n#define uTueste vTu\nuniform float uSeca;':'uniform float uSeca,uTueste;'}uniform vec3 uHondo,uHarina;float gCru,gHar,gAlt;${RUIDO}\n`+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=vU*1.7;float a=nM(q*2.3),b=nM(q*9.+4.),c=nM(q*31.+9.),fina=smoothstep(1.25,2.7,vD.z);
    gHar=clamp(smoothstep(.24,1.02,vD.x*1.30+(b*.55+c*.45-.5)*.80*smoothstep(0.,.10,vD.x)),0.,1.)*(1.-.75*clamp(uTueste,0.,1.));
    float poro=smoothstep(.66,.90,b)*(1.-gHar);
    // Cruda: crema tibia, con vetas; en los pliegues, más tostada; donde se estira, casi se ve a través.
    vec3 k=diffuseColor.rgb*(.90+.16*a+.05*(b-.5));k=mix(k,uHondo,.10*poro+.62*smoothstep(.03,.42,vD.w));k=mix(k,k*vec3(1.05,1.0,.86)+vec3(.05,.035,.01),fina*.7);
    k=mix(k,k*vec3(.93,.90,.84)+.02,uSeca);
    float g=abs(nM(q*5.)-.5)+.4*abs(nM(q*13.+2.)-.5),grieta=smoothstep(.085*uSeca,0.,g)*smoothstep(.30,.75,uSeca);k=mix(k,uHondo*.62,grieta*.8);
    k=mix(k,uHarina,gHar*(.70+.16*a));k=mix(k,vec3(.18,.11,.055),smoothstep(.55,.82,vD.y*1.1+(c-.5)*.9*step(.01,vD.y))*.75);
    // Tostada: primero oro, luego canto moreno y ampollas; el lomo y las puntas, antes que los costados.
    float t=uTueste*(.66+.26*a+.07*(b-.5)+.17*smoothstep(-.1,.95,vC)-.10*smoothstep(-.1,-.8,vC))+uTueste*.16*clamp(vD.z-1.,-.4,.6)-uTueste*.40*smoothstep(.02,.35,vD.w);vec3 oro=vec3(.82,.385,.075),pan=vec3(.46,.158,.026),negro=vec3(.045,.022,.012);
    vec3 p=mix(k,vec3(.86,.59,.27),smoothstep(.06,.40,t));p=mix(p,oro,smoothstep(.34,.76,t));p=mix(p,pan,smoothstep(.82,1.18,t+.10*smoothstep(.62,.90,b)));p=mix(p,negro,smoothstep(1.14,1.5,t+.16*b));
    diffuseColor.rgb=p;gCru=1.-smoothstep(.05,.5,uTueste);gAlt=(a-.5)*.0016+(b-.5)*.00030+(c-.5)*.00005*(1.+2.*gHar)-poro*.00022-grieta*.0014+uTueste*(smoothstep(.55,.85,b)*.0012);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+.36*gHar+.30*uSeca*gCru-.15*(1.-gCru)-.12*gCru*(1.-uSeca)*smoothstep(1.2,2.4,vD.z),.30,1.);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=bultoM(-vViewPosition,normal,gAlt);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {float c=1.-clamp(dot(normal,geometryViewDir),0.,1.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.31,.225,.145)*gCru*(.46+.70*c*c)*(1.-.5*uSeca);}`)}
 return m}
export function crearVista(m,material=materialMasa()){
 const {N,U,cara}=bola(),g=new T.BufferGeometry(),dato=new Float32Array(N*4),P=new T.BufferAttribute(m.X,3).setUsage(T.DynamicDrawUsage),n=new T.BufferAttribute(m.nor,3).setUsage(T.DynamicDrawUsage),d=new T.BufferAttribute(dato,4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',P);g.setAttribute('normal',n);g.setAttribute('aU',new T.BufferAttribute(U,3));g.setAttribute('aDato',d);g.setIndex(new T.BufferAttribute(cara,1));g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),.46)
 const malla=new T.Mesh(g,material);malla.name='Masa';malla.castShadow=malla.receiveShadow=true
 function pinta(){m.cuelga();m.afina();for(let i=0;i<N;i++){const j=i*4;dato[j]=m.harina[i];dato[j+1]=m.mugre[i];dato[j+2]=m.fino[i];dato[j+3]=m.hondo[i]}
  P.needsUpdate=n.needsUpdate=d.needsUpdate=true;material.uni.uSeca.value=m.seca}
 return {malla,material,pinta,suelta(){g.dispose();material.dispose();malla.parent?.remove(malla)}}}
// ── Los hilos: lo que queda entre dos trozos de masa que se separan. Un solo lote para todos ──
export function crearHilos(cuantos=8,{color=TONO.masa,liso=.5}={}){
 const A=11,L=6,n=cuantos*A*L,p=new Float32Array(n*3),N=new Float32Array(n*3),I=[]
 for(let h=0;h<cuantos;h++)for(let a=0;a<A-1;a++)for(let l=0;l<L;l++){const o=h*A*L,i=o+a*L+l,j=o+a*L+(l+1)%L;I.push(i,j,i+L,j,j+L,i+L)}
 const g=new T.BufferGeometry(),bp=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),bn=new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage);g.setAttribute('position',bp);g.setAttribute('normal',bn);g.setIndex(I);g.setDrawRange(0,0)
 const mat=new T.MeshStandardMaterial({color,roughness:liso});mat.onBeforeCompile=deshace;const malla=new T.Mesh(g,mat);malla.name='Hilos';malla.frustumCulled=false;malla.visible=false;malla.castShadow=true
 let k=0
 return {malla,empieza(){k=0},
  // De a a b; r0 y r1, lo gordo en cada punta; cintura, lo que adelgaza en medio; cuelga, lo que cae por su peso.
  pon(a,b,r0,r1,cintura=.7,cuelga=0){if(k>=cuantos)return;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1e-6;let ux=-dz,uy=0,uz=dx,q=hypot(ux,uz);if(q<1e-5){ux=1;uz=0;q=1}ux/=q;uz/=q;const vx=(dy*uz-dz*uy)/l,vy=(dz*ux-dx*uz)/l,vz=(dx*uy-dy*ux)/l
   for(let i=0;i<A;i++){const t=i/(A-1),s=4*t*(1-t),r=(r0+(r1-r0)*t)*(1-cintura*(1-(1-s)**1.6))*(i===0||i===A-1?.55:1),x=a[0]+dx*t,y=a[1]+dy*t-cuelga*s,z=a[2]+dz*t
    for(let e=0;e<L;e++){const w=e/L*2*PI,c=cos(w),S=sin(w),nx=ux*c+vx*S,ny=uy*c+vy*S,nz=uz*c+vz*S,o=((k*A+i)*L+e)*3;p[o]=x+nx*r;p[o+1]=y+ny*r;p[o+2]=z+nz*r;N[o]=nx;N[o+1]=ny;N[o+2]=nz}}k++},
  acaba(){malla.visible=k>0;if(k){g.setDrawRange(0,k*(A-1)*L*6);bp.needsUpdate=bn.needsUpdate=true}},suelta(){g.dispose();mat.dispose();malla.parent?.remove(malla)}}}
// Una pieza de masa que ya no cambia: el pellizco de los dedos, las bolas bajo el trapo, el pan del estante.
export function pieza(nivel=2,{r=.02,bulto=.10,semilla=1}={}){
 const {U,cara,padres}=bola(),n=[12,42,162,642,2562][nivel],p=new Float32Array(n*3),I=[],u=U.slice(0,n*3);for(let i=0;i<n;i++){const x=U[i*3],y=U[i*3+1],z=U[i*3+2],k=r*(1+bulto*(sin(x*4+semilla)*sin(y*5+z*3+semilla*2)+.5*sin(z*7+semilla*3)));p[i*3]=x*k;p[i*3+1]=y*k;p[i*3+2]=z*k}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aU',new T.BufferAttribute(u,3));const c=new T.IcosahedronGeometry(1,0);c.dispose()
 // Las caras de cada nivel salen de los padres: se busca quién es vecino de quién.
 const cs=nivelCaras(nivel);g.setIndex(cs);g.computeVertexNormals();return g}
const guardadas=[]
export function nivelCaras(nivel){if(guardadas[nivel])return guardadas[nivel]
 const {padres}=bola(),m=new Map();padres.forEach((p,i)=>{if(p)m.set(min(...p)*70000+max(...p),i)})
 let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
 const medio=(a,b)=>m.get(min(a,b)*70000+max(a,b));for(let n=0;n<nivel;n++)F=F.flatMap(([a,b,c])=>{const x=medio(a,b),y=medio(b,c),z=medio(c,a);return [[a,x,z],[b,y,x],[c,z,y],[x,y,z]]})
 return guardadas[nivel]=F.flat()}
