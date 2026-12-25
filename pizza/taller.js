// El taller del puesto: junta cientos de piezas en una sola malla, cada una con su color, su brillo y su trozo de lienzo,
// y pone la luz de dentro (dos fluorescentes amarillos y la boca del horno) sin gastar ni una lámpara de verdad.
import * as T from 'three'
import {papeles,PAPEL} from './papeles.js'
import {deshace} from '../luz-personas.js'
import {mostradorPizza} from '../fachada.js'
const {PI,sin,cos,sqrt,hypot,max,min,abs}=Math
// Los ejes del puesto: x corre por la fachada (hacia la derecha si se mira desde el paseo), y sube y z sale al paseo.
export const EJE=new T.Matrix4().makeRotationY(-PI/2).setPosition(mostradorPizza.x,0,mostradorPizza.z)
export const aMundo=(x,y,z)=>[mostradorPizza.x-z,y,mostradorPizza.z+x]
export const aLocal=(x,y,z)=>[z-mostradorPizza.z,y,mostradorPizza.x-x]
export const BOCA=[.52,1.40,-1.80] // el centro de la boca del horno
export const LUZ={uFuego:{value:1},uNoche:{value:0},uRato:{value:0}}
const LAMPARA=`uniform float uFuego,uNoche;
void luzTienda(vec3 l,vec3 n,vec3 v,float aspero,out vec3 dif,out vec3 esp){
 float dentro=smoothstep(.62,-.05,l.z)*smoothstep(-1.32,-1.12,l.x)*smoothstep(3.3,3.05,l.x);
 vec3 q=vec3(clamp(l.x,-.80,2.7),2.76,-.85)-l;float d=dot(q,q);q*=inversesqrt(d);float a=max(0.,dot(n,q)*.68+.32)*1.75/(1.05+d);
 vec3 tubo=vec3(1.,.79,.42);dif=tubo*a;
 vec3 h=normalize(q+v);float ee=mix(150.,9.,aspero);esp=tubo*pow(max(0.,dot(n,h)),ee)*(1.-aspero)*(1.-aspero)*1.35;
 vec3 f=vec3(${BOCA[0]},${(BOCA[1]-.06).toFixed(3)},${(BOCA[2]-.10).toFixed(3)})-l;float e=dot(f,f);f*=inversesqrt(e);float b=max(0.,dot(n,f)*.8+.2)*.30/(.10+e)*uFuego;
 dif+=vec3(1.,.36,.075)*b;h=normalize(f+v);esp+=vec3(1.,.42,.10)*pow(max(0.,dot(n,h)),ee)*(1.-aspero)*uFuego*.5/(.3+e);
 dif*=dentro*mix(.78,1.12,uNoche);esp*=dentro;}
`
// Le pone la luz de dentro a cualquier material iluminado. La posición sale de la cámara: vale para mallas quietas, con huesos o en lote.
export function conLuz(m,aspero='roughnessFactor'){
 const antes=m.onBeforeCompile,clave=m.customProgramCacheKey?.bind(m);m.customProgramCacheKey=()=>(clave?.()||'')+'tienda'
 m.onBeforeCompile=(s,r)=>{antes?.call(m,s,r);Object.assign(s.uniforms,LUZ)
  s.fragmentShader=s.fragmentShader.replace('void main() {',LAMPARA+'void main() {').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {mat3 giroT=mat3(viewMatrix);vec3 pT=cameraPosition-vViewPosition*giroT,nT=normal*giroT,vT=normalize(vViewPosition)*giroT,dT,eT;
   luzTienda(vec3(pT.z-${mostradorPizza.z.toFixed(4)},pT.y,${mostradorPizza.x.toFixed(4)}-pT.x),vec3(nT.z,nT.y,-nT.x),vec3(vT.z,vT.y,-vT.x),${aspero},dT,eT);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*dT;reflectedLight.directSpecular+=eT;}`)}
 return m}
// ── Formas ──
// Caja con el canto matado: las caras son planas y el sombreado se dobla solo en la arista.
const cajas=new Map()
export function canto(w,h,d,b=.006){
 b=min(b,w*.45,h*.45,d*.45);const k=[w,h,d,b].map(v=>v.toFixed(4)).join();let g=cajas.get(k);if(g)return g
 const P=[],N=[],U=[],I=[],X=w/2,Y=h/2,Z=d/2,id={}
 const v=(sx,sy,sz,e)=>{const c=[sx,sy,sz,e].join();if(id[c]!=null)return id[c];const p=[sx*(e===0?X:X-b),sy*(e===1?Y:Y-b),sz*(e===2?Z:Z-b)],n=[0,0,0];n[e]=[sx,sy,sz][e];P.push(...p);N.push(...n)
  const q=e===0?[.5-sx*sz*.5*(Z-b)/Z,.5+sy*.5*(Y-b)/Y]:e===1?[.5+sx*.5*(X-b)/X,.5-sy*sz*.5*(Z-b)/Z]:[.5+sx*sz*.5*(X-b)/X,.5+sy*.5*(Y-b)/Y];U.push(...q);return id[c]=P.length/3-1}
 const tri=(a,b_,c)=>{const q=i=>[P[i*3],P[i*3+1],P[i*3+2]],A=q(a),B=q(b_),C=q(c),n=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])];n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2])<0?I.push(a,c,b_):I.push(a,b_,c)},cuatro=(a,b_,c,e)=>{tri(a,b_,c);tri(a,c,e)}
 for(const s of [-1,1]){cuatro(v(s,-1,-1,0),v(s,1,-1,0),v(s,1,1,0),v(s,-1,1,0));cuatro(v(-1,s,-1,1),v(1,s,-1,1),v(1,s,1,1),v(-1,s,1,1));cuatro(v(-1,-1,s,2),v(1,-1,s,2),v(1,1,s,2),v(-1,1,s,2))}
 for(const a of [-1,1])for(const c of [-1,1]){cuatro(v(a,c,-1,0),v(a,c,1,0),v(a,c,1,1),v(a,c,-1,1));cuatro(v(a,-1,c,0),v(a,1,c,0),v(a,1,c,2),v(a,-1,c,2));cuatro(v(-1,a,c,1),v(1,a,c,1),v(1,a,c,2),v(-1,a,c,2));for(const e of [-1,1])tri(v(a,c,e,0),v(a,c,e,1),v(a,c,e,2))}
 g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);cajas.set(k,g);return g}
const cils=new Map(),cilindro=(n,abierto)=>{const k=n+(abierto?'a':'');let g=cils.get(k);if(!g)cils.set(k,g=new T.CylinderGeometry(1,1,1,n,1,!!abierto));return g},esf=new Map(),esfera=(a,b)=>{const k=a+','+b;let g=esf.get(k);if(!g)esf.set(k,g=new T.SphereGeometry(1,a,b));return g}
const plano=new T.PlaneGeometry(1,1)
// ── El montón ──
export function taller(semilla=7,pila=[new T.Matrix4()]){
 const P=[],N=[],C=[],U=[],L=[],I=[],m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),c2=new T.Color(),a=new T.Vector3(),b=new T.Vector3(),s=new T.Vector3(),up=new T.Vector3(0,1,0)
 const [bx,by,bw,bh]=PAPEL.blanco,BU=(bx+bw/2)/2048,BV=1-(by+bh/2)/1024
 let sem=semilla;const az=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296)
 // o: {r,rx,rz} giro · liso 0–1 (y de 1 a 2, lo que alumbra solo) · foto: qué trozo del lienzo · corte: [x,y,w,h] dentro de él, de 0 a 1 · sombra: lo que se oscurece por abajo · varia: cuánto cambia de una a otra
 function poner(g,color,x,y,z,w=1,h=1,d=1,o={}){
  if(o.q)q.copy(o.q);else q.setFromEuler(e.set(o.rx||0,o.r||0,o.rz||0,'YXZ'));m.compose(a.set(x,y,z),q,s.set(w,h,d)).premultiply(pila[pila.length-1]);nm.getNormalMatrix(m);const al=1+(o.varia??.05)*(az()*2-1);c.set(color).multiplyScalar(al);c2.set(o.bajo??color).multiplyScalar(al*(1-(o.sombra??.14)))
  const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,j=P.length/3,R=o.foto&&PAPEL[o.foto],K=o.corte||[0,0,1,1];let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){const v=p.getY(i);if(v<y0)y0=v;if(v>y1)y1=v}const alto=y1-y0||1
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);const k=(a.y-y0)/alto;a.applyMatrix4(m);P.push(a.x,a.y,a.z);b.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(b.x,b.y,b.z);const f=o.color?o.color(p.getX(i),p.getY(i),p.getZ(i),c):null;if(f)C.push(f.r,f.g,f.b);else C.push(c2.r+(c.r-c2.r)*k,c2.g+(c.g-c2.g)*k,c2.b+(c.b-c2.b)*k)
   if(R&&uv){let u=uv.getX(i),v=uv.getY(i);if(o.gira){const t=u;u=v;v=1-t}u=K[0]+u*K[2];v=K[1]+v*K[3];U.push((R[0]+2+u*(R[2]-4))/2048,1-(R[1]+2+(1-v)*(R[3]-4))/1024)}else U.push(BU,BV);L.push(o.liso??.25)}
  if(g.index)for(let i=0;i<g.index.count;i++)I.push(j+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(j+i)}
 const caja=(color,x,y,z,w,h,d,o={})=>poner(canto(w,h,d,o.b??.006),color,x,y,z,1,1,1,o),cil=(color,x,y,z,r,h,o={})=>poner(cilindro(o.n||16,o.abierto),color,x,y,z,r,h,o.rz_??r,o),bola=(color,x,y,z,rx,ry=rx,rz=rx,o={})=>poner(esfera(o.n||12,o.m||8),color,x,y,z,rx,ry,rz,o),papel=(foto,x,y,z,w,h,o={})=>poner(plano,o.color_||'#ffffff',x,y,z,w,h,1,{foto,sombra:0,varia:0,...o})
 // Una vuelta de torno. perfil: [radio, altura] de abajo arriba.
 const torno=(color,perfil,x,y,z,o={})=>{const g=new T.LatheGeometry(perfil.map(([r,h])=>new T.Vector2(r,h)),o.n||16);poner(g,color,x,y,z,1,1,1,o);g.dispose()}
 const tubo=(color,A,B,r,o={})=>{a.fromArray(A);b.fromArray(B);const l=a.distanceTo(b);if(l<1e-5)return;const g=new T.CylinderGeometry(o.r1??r,r,l,o.n||8,1);poner(g,color,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,1,1,1,{...o,q:new T.Quaternion().setFromUnitVectors(up,b.sub(a).normalize())});g.dispose()}
 const curva=(color,PP,r,o={})=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(PP.map(p=>new T.Vector3(...p)),!!o.cierra),o.t||PP.length*4,r,o.n||6,!!o.cierra);poner(g,color,0,0,0,1,1,1,{sombra:0,...o});g.dispose()}
 // Todo lo que se ponga dentro de fn va movido y girado a la vez (también en los talleres que compartan la pila).
 const en=(x,y,z,o,fn)=>{const k=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.r||0,o.rz||0,'YXZ')),new T.Vector3(1,1,1).multiplyScalar(o.k||1)).premultiply(pila[pila.length-1]);pila.push(k);fn();pila.pop()}
 function geometria(){const g=new T.BufferGeometry();for(const [k,d,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2],['aLiso',L,1]])g.setAttribute(k,new T.Float32BufferAttribute(d,n));g.setIndex(I);g.computeBoundingSphere();return g}
 return {poner,caja,cil,bola,papel,torno,tubo,curva,en,az,geometria,get n(){return I.length/3},malla(nombre,material){const o=new T.Mesh(geometria(),material);o.name=nombre;return o}}}
// El material de todo lo quieto. `cerca`: se deshace si queda pegado a la lente.
export function materialTaller({cerca=false,dobles=true}={}){
 const m=new T.MeshStandardMaterial({vertexColors:true,map:papeles().tex,roughness:1,side:dobles?T.DoubleSide:T.FrontSide});m.name='Puesto de pizzas'
 m.customProgramCacheKey=()=>'puesto'+(cerca?1:0);m.onBeforeCompile=s=>{if(cerca)deshace(s);s.vertexShader='attribute float aLiso;varying float vLiso;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLiso=aLiso;');s.fragmentShader='varying float vLiso;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(1.,.10,min(1.,vLiso));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*max(0.,vLiso-1.);')
  // Un poco de mugre buena: ni un palmo del mismo color.
  .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 m0=cameraPosition-vViewPosition*mat3(viewMatrix);vec3 c0=floor(m0*170.);float r0=fract(sin(dot(c0,vec3(12.98,78.23,37.71)))*43758.55)-.5,w0=1.-smoothstep(.002,.010,length(fwidth(m0)));diffuseColor.rgb*=1.+r0*.07*w0+.035*sin(m0.x*9.+3.*sin(m0.y*7.))*sin(m0.z*8.+m0.y*5.);}`)}
 return conLuz(m)}
