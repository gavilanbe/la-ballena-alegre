// La sábana del tendedero: una tela de verdad, con sus hilos, sus pinzas y su peso.
// Cuelga, se hincha cuando alguien la toca por detrás, se suelta pinza a pinza y se queda encima de quien haya debajo.
import * as T from 'three'
import {deshace} from '../../luz-personas.js'
import {min,max,abs,sin,cos,PI,sqrt,hypot,lim} from './comun.js'
export const SOMBRAS=7
// Rayas de sábana de camping, la ballena en la esquina y dos agujeros que alguien recortó para hacer de fantasma.
function estampado(w,h,ojos){
 const E=300,c=document.createElement('canvas');c.width=Math.round(w*E);c.height=Math.round(h*E);const x=c.getContext('2d'),W=c.width,H=c.height
 x.fillStyle='#fbf6ea';x.fillRect(0,0,W,H)
 for(let i=0;i<W;i+=54){x.fillStyle='#7fb2cf66';x.fillRect(i+10,0,13,H);x.fillStyle='#7fb2cf40';x.fillRect(i+28,0,4,H)}
 x.fillStyle='#e8765c';for(const y of [H-40,H-24])x.fillRect(0,y,W,y===H-40?9:4);x.fillStyle='#e8765ccc';x.fillRect(0,20,W,5)
 // El dobladillo cosido y las arrugas de haber estado doblada en cuatro.
 x.strokeStyle='#c9bfa8';x.setLineDash([7,6]);x.lineWidth=2;x.strokeRect(8,8,W-16,H-16);x.setLineDash([])
 for(const [a,b,d,e] of [[W/2,0,W/2,H],[W/4,0,W/4,H],[W*.75,0,W*.75,H],[0,H/2,W,H/2]]){x.strokeStyle='#cfc5b055';x.lineWidth=5;x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke()}
 // La ballena bordada
 x.save();x.translate(W*.86,H*.80);x.scale(1.25,1.25);x.fillStyle='#2f6d9c';x.beginPath();x.moveTo(-34,4);x.quadraticCurveTo(-30,-18,2,-17);x.quadraticCurveTo(24,-15,30,-3);x.quadraticCurveTo(34,-14,45,-18);x.quadraticCurveTo(43,-7,37,-1);x.quadraticCurveTo(44,3,47,12);x.quadraticCurveTo(36,10,30,3);x.quadraticCurveTo(18,18,-8,17);x.quadraticCurveTo(-32,17,-34,4);x.fill();x.fillStyle='#fbf6ea';x.beginPath();x.arc(-18,0,3,0,7);x.fill();x.strokeStyle='#2f6d9c';x.lineWidth=3;x.beginPath();x.moveTo(-8,-21);x.quadraticCurveTo(-10,-32,-19,-32);x.moveTo(-8,-21);x.quadraticCurveTo(-6,-32,3,-32);x.stroke();x.restore()
 x.globalCompositeOperation='destination-out'
 for(const [u,v,r] of ojos){const X=u*W,Y=v*H,R=r*E;x.beginPath();for(let i=0;i<=22;i++){const a=i/22*2*PI,q=R*(1+.10*sin(a*3+u*9)+.05*sin(a*7));x.lineTo(X+sin(a)*q*.92,Y+cos(a)*q*1.12)}x.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export class Sabana{
 constructor({ancho=1.9,alto=1.36,nx=24,ny=18}={}){
  this.ancho=ancho;this.alto=alto;this.nx=nx;this.ny=ny
  // Los agujeros caen delante de los ojos cuando el centro de la tela está encima de la cabeza.
  this.ojos=[[.5-.080/ancho,.5+.335/alto,.042],[.5+.080/ancho,.5+.335/alto,.042]]
  const N=this.N=(nx+1)*(ny+1);this.p=new Float32Array(N*3);this.q=new Float32Array(N*3);this.w=new Float32Array(N).fill(1)
  const L=[],a=ancho/nx,b=alto/ny,I=(i,j)=>j*(nx+1)+i
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   if(i<nx)L.push(I(i,j),I(i+1,j),a,1);if(j<ny)L.push(I(i,j),I(i,j+1),b,1)
   if(i<nx&&j<ny)L.push(I(i,j),I(i+1,j+1),hypot(a,b),.45,I(i+1,j),I(i,j+1),hypot(a,b),.45)
   if(i<nx-1)L.push(I(i,j),I(i+2,j),a*2,.16);if(j<ny-1)L.push(I(i,j),I(i,j+2),b*2,.16)}
  this.L=new Float32Array(L)
  const g=this.g=new T.BufferGeometry(),uv=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){uv.push(i/nx,1-j/ny);if(i<nx&&j<ny){const k=I(i,j);ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(),2.4)
  const u=this.u={capa:{value:Array.from({length:SOMBRAS},()=>new T.Vector4())},capaR:{value:new Float32Array(SOMBRAS)},capaK:{value:0},capaB:{value:.05},talla:{value:new T.Vector2(ancho,alto)}}
  const m=new T.MeshStandardMaterial({map:estampado(ancho,alto,this.ojos),alphaTest:.5,side:T.DoubleSide,roughness:.93});m.customProgramCacheKey=()=>'sabana'
  // La sombra de quien pasa por el otro lado, como en un teatrillo: unas cápsulas desenfocadas en los ejes de la tela.
  m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.fragmentShader=`uniform vec4 capa[${SOMBRAS}];uniform float capaR[${SOMBRAS}],capaK,capaB;uniform vec2 talla;\n`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(capaK>.003){vec2 q=vec2(vMapUv.x,1.-vMapUv.y)*talla;float d=9.;for(int i=0;i<${SOMBRAS};i++){vec2 a=capa[i].xy,b=capa[i].zw-a,p=q-a;float h=clamp(dot(p,b)/max(1e-5,dot(b,b)),0.,1.);d=min(d,length(p-b*h)-capaR[i]);}
    float k=1.-smoothstep(-capaB,capaB*1.4,d);diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.35,.46),k*capaK);}`)}
  this.malla=new T.Mesh(g,m);this.malla.name='Sábana del escondite';this.malla.castShadow=this.malla.receiveShadow=true
  this.pinzas=[];this.sueltas=0;this.despierta=0
 }
 i(i,j){return j*(this.nx+1)+i}
 // Tendida entre dos puntos (relativos a la malla), con `n` pinzas y unas ondas blandas.
 tiende(A,B,n=5){
  const {nx,ny,p,q,w}=this,[ax,ay,az]=A,[bx,by,bz]=B,l=hypot(bx-ax,bz-az),nX=-(bz-az)/l,nZ=(bx-ax)/l;w.fill(1);this.pinzas=[];this.n=[nX,nZ];this.A=A;this.B=B
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,k=this.i(i,j)*3,o=(.030*sin(u*17+v*1.3)+.022*sin(u*31+1))*(.25+.75*v),pan=.020*sin(PI*((u*(n-1))%1))*(1-v)
   p[k]=q[k]=ax+(bx-ax)*u+nX*o;p[k+1]=q[k+1]=ay+(by-ay)*u-v*this.alto-pan;p[k+2]=q[k+2]=az+(bz-az)*u+nZ*o}
  for(let c=0;c<n;c++){const i=Math.round(c/(n-1)*nx),k=this.i(i,0);w[k]=0;this.pinzas.push({k,i,x:p[k*3],y:p[k*3+1],z:p[k*3+2],puesta:true})}
  this.despierta=2;this.refresca()
 }
 suelta(n){const o=this.pinzas[n];if(!o?.puesta)return null;o.puesta=false;this.w[o.k]=1;this.despierta=6;return o}
 // Sujeta un punto de la tela (de quien tira de ella); null lo deja.
 coge(k,x,y,z){this.w[k]=0;const K=k*3;this.p[K]=this.q[K]=x;this.p[K+1]=this.q[K+1]=y;this.p[K+2]=this.q[K+2]=z;this.despierta=max(this.despierta,1)}
 deja(k){if(!this.pinzas.some(o=>o.puesta&&o.k===k))this.w[k]=1}
 empuja(x,y,z){const {q,N}=this;for(let i=0;i<N;i++){q[i*3]-=x;q[i*3+1]-=y;q[i*3+2]-=z}this.despierta=5}
 // Un impulso distinto para cada punto, en metros por segundo.
 lanza(f){const {q,nx,ny}=this,h=this.h||.0111;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=this.i(i,j)*3,[x,y,z]=f(i/nx,j/ny);q[k]-=x*h;q[k+1]-=y*h;q[k+2]-=z*h}this.despierta=5}
 // `bolas`: [x,y,z,r] de lo que hay debajo o detrás; `lado`: si solo empujan hacia un lado de la tela ([nx,nz]).
 avanza(dt,{bolas=[],suelo=0,viento=0,t=0,freno=.985}={}){
  if(this.despierta<=0)return;this.despierta-=dt
  const {p,q,w,L,N,nx}=this,pasos=dt>.02?3:2,h=this.h=min(.034,dt)/pasos,g=9.8*h*h,[nX,nZ]=this.n||[0,1],f=freno**(60*h)
  for(let s=0;s<pasos;s++){
   for(let i=0;i<N;i++){if(!w[i])continue;const k=i*3,x=p[k],y=p[k+1],z=p[k+2],a=viento*h*h*(sin(t*1.7+x*2.3+y*1.9)+.5*sin(t*3.1+z*3));p[k]+=(x-q[k])*f+a*nX;p[k+1]+=(y-q[k+1])*f-g;p[k+2]+=(z-q[k+2])*f+a*nZ;q[k]=x;q[k+1]=y;q[k+2]=z}
   for(let r=0;r<7;r++){
    for(let c=0;c<L.length;c+=4){const a=L[c]*3,b=L[c+1]*3,wa=w[L[c]],wb=w[L[c+1]],W=wa+wb;if(!W)continue;const X=p[b]-p[a],Y=p[b+1]-p[a+1],Z=p[b+2]-p[a+2],d=sqrt(X*X+Y*Y+Z*Z)||1e-6;let e=(d-L[c+2])/d/W*L[c+3];if(L[c+3]<.2&&e>0)continue;p[a]+=X*e*wa;p[a+1]+=Y*e*wa;p[a+2]+=Z*e*wa;p[b]-=X*e*wb;p[b+1]-=Y*e*wb;p[b+2]-=Z*e*wb}
    if(r%2===0)for(const o of bolas)for(let i=0;i<N;i++){if(!w[i])continue;const k=i*3,X=p[k]-o[0],Y=p[k+1]-o[1],Z=p[k+2]-o[2],d2=X*X+Y*Y+Z*Z,R=o[3];if(d2<R*R){const d=sqrt(d2)||1e-6,e=(R-d)/d;p[k]+=X*e;p[k+1]+=Y*e;p[k+2]+=Z*e;q[k]+=(p[k]-q[k])*.35;q[k+1]+=(p[k+1]-q[k+1])*.35;q[k+2]+=(p[k+2]-q[k+2])*.35}}}
   for(let i=0;i<N;i++){const k=i*3;if(p[k+1]<suelo){p[k+1]=suelo;q[k]+=(p[k]-q[k])*.6;q[k+2]+=(p[k+2]-q[k+2])*.6}}
  }
  this.refresca()
 }
 refresca(){
  const {p,nx,ny,g}=this,P=g.attributes.position,M=g.attributes.normal,n=M.array;P.array.set(p)
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=this.i(max(0,i-1),j)*3,b=this.i(min(nx,i+1),j)*3,c=this.i(i,max(0,j-1))*3,d=this.i(i,min(ny,j+1))*3,k=this.i(i,j)*3
   const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[c],vy=p[d+1]-p[c+1],vz=p[d+2]-p[c+2],X=vy*uz-vz*uy,Y=vz*ux-vx*uz,Z=vx*uy-vy*ux,l=sqrt(X*X+Y*Y+Z*Z)||1;n[k]=X/l;n[k+1]=Y/l;n[k+2]=Z/l}
  P.needsUpdate=M.needsUpdate=true
 }
 // Dónde está ahora un punto de la tela.
 punto(k,v){const K=k*3;return v.set(this.p[K],this.p[K+1],this.p[K+2])}
}
