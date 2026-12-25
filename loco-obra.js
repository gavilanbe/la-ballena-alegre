// Las herramientas de albañil de la casa del loco: caras, muros con sus huecos, cajas y tubos que se van
// juntando en una sola malla con su lámina, su color por vértice y, dentro de la casa, la luz que le llega a cada punto.
import * as T from 'three'
import {escalonar} from './detalle.js'
import {lamina} from './loco-pintura.js'
const {PI,sin,cos,min,max,abs,floor,ceil,hypot,sqrt,acos}=Math
export const azarDe=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
const ZURDO=[0,1,2,0,2,3]
export function acopio({luz=null,semilla=5}={}){
 const P=[],N=[],U=[],C=[],L=luz?[]:null,ix=[],piezas=[],az=azarDe(semilla),r=(a,b)=>a+(b-a)*az()
 let marco=null
 const color=c=>typeof c==='number'?[c,c,c]:c
 // Todo lo que se construye dentro de `en` va girado y movido a su sitio.
 function en(x,y,z,g,f,vuelca=0,ladea=0){const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(vuelca,g,ladea,'YXZ')).setPosition(x,y,z),antes=marco;marco=antes?antes.clone().multiply(m):m;f();marco=antes}
 const v3=new T.Vector3()
 function punto(p,n,uv,c){
  if(marco){v3.set(...p).applyMatrix4(marco);p=[v3.x,v3.y,v3.z];v3.set(...n).transformDirection(marco);n=[v3.x,v3.y,v3.z]}
  c=color(c);P.push(...p);N.push(...n);U.push(...uv);C.push(...c);if(L)L.push(...luz(p,n));return P.length/3-1}
 const pieza=()=>{piezas.push(ix.length)}
 // Cuatro esquinas en el sentido contrario a las agujas, vistas desde fuera.
 function cara(p,uv,c,n){
  if(!n){const [a,b,,d]=p,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n)||1;n=n.map(e=>e/l)}
  const base=P.length/3;for(let i=0;i<4;i++)punto(p[i],n,uv[i],Array.isArray(c)&&c.length===4?c[i]:c)
  for(const k of ZURDO)ix.push(base+k)
 }
 // Un trozo cualquiera de lámina para una cara de w por h metros, con su vuelta si no cabe.
 function trapo(q,w,h,gira=false){const W=gira?h:w,H=gira?w:h,kw=min(1,q.m/W),kh=min(1,q.mh/H),u=r(0,max(0,q.m-W*kw)),v=r(0,max(0,q.mh-H*kh)),e=az()<.5
  return (s,t)=>{let a=gira?t:s,b=gira?s:t;if(e)a=W-a;return lamina(q,u+a*kw,v+b*kh)}}
 // Una cara plana por dos vectores: p0 es la esquina de abajo a la izquierda, a lo ancho y a lo alto.
 function plano(p0,A,B,q,c,{nx=1,ny=1,gira=false,uv=null,alabea=null}={}){
  const w=hypot(...A),h=hypot(...B),t=uv||trapo(q,w,h,gira),n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=hypot(...n)||1;for(let i=0;i<3;i++)n[i]/=l
  const en=(i,j)=>{const s=i/nx,u=j/ny,p=[p0[0]+A[0]*s+B[0]*u,p0[1]+A[1]*s+B[1]*u,p0[2]+A[2]*s+B[2]*u];return alabea?alabea(p,s,u):p}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const E=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];cara(E.map(e=>en(...e)),E.map(([a,b])=>t(a/nx*w,(1-b/ny)*h)),typeof c==='function'?E.map(([a,b])=>color(c(en(a,b)))):c,alabea?null:n)}
 }
 // Caja centrada. `sin`: caras que no se ven (x X y Y z Z, minúscula la del lado negativo).
 function caja(x,y,z,w,h,d,q,c=1,{a=0,vuelca=0,ladea=0,sin:no='',gira=false,varia=.10}={}){
  en(x,y,z,-a,()=>{const X=w/2,Y=h/2,Z=d/2,k=color(c),t=()=>{const u=1+r(-varia,varia);return [k[0]*u,k[1]*u,k[2]*u]}
   if(!no.includes('Z'))plano([-X,-Y,Z],[w,0,0],[0,h,0],q,t(),{gira});if(!no.includes('z'))plano([X,-Y,-Z],[-w,0,0],[0,h,0],q,t(),{gira})
   if(!no.includes('X'))plano([X,-Y,Z],[0,0,-d],[0,h,0],q,t(),{gira});if(!no.includes('x'))plano([-X,-Y,-Z],[0,0,d],[0,h,0],q,t(),{gira})
   if(!no.includes('Y'))plano([-X,Y,Z],[w,0,0],[0,0,-d],q,t(),{gira});if(!no.includes('y'))plano([-X,-Y,-Z],[w,0,0],[0,0,d],q,t(),{gira})},vuelca,ladea)
 }
 // Un tubo por donde pasan los puntos, con el radio que toque en cada uno.
 function tubo(pts,rad,q,c=1,{lados=6,tapas=true,largo=null}={}){
  const n=pts.length,R=i=>Array.isArray(rad)?rad[i]:rad,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],uni=a=>{const l=hypot(...a)||1;return a.map(e=>e/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  let U0=null,s=0;const du=r(0,q.m*.5),dv=r(0,q.mh*.4),aros=[]
  for(let i=0;i<n;i++){
   const t=uni(sub(pts[min(n-1,i+1)],pts[max(0,i-1)]));if(!U0)U0=uni(cruz(abs(t[1])<.9?[0,1,0]:[1,0,0],t));else{const d=U0[0]*t[0]+U0[1]*t[1]+U0[2]*t[2];U0=uni([U0[0]-t[0]*d,U0[1]-t[1]*d,U0[2]-t[2]*d])}
   const V=cruz(t,U0);if(i)s+=hypot(...sub(pts[i],pts[i-1]));const aro=[];const cc=typeof c==='function'?c(i/(n-1),s):Array.isArray(c)&&Array.isArray(c[0])?c[i]:c
   for(let j=0;j<=lados;j++){const a=j/lados*2*PI,nn=[0,1,2].map(k=>U0[k]*cos(a)+V[k]*sin(a)),pp=pts[i].map((e,k)=>e+nn[k]*R(i));aro.push(punto(pp,nn,lamina(q,du+(j/lados)*min(.12,q.m*.4),(dv+s)%q.mh),cc))}
   aros.push([aro,t])}
  for(let i=1;i<n;i++)for(let j=0;j<lados;j++){const [a]=aros[i-1],[b]=aros[i];ix.push(a[j],a[j+1],b[j+1],a[j],b[j+1],b[j])}
  if(tapas)for(const [i,k] of [[0,-1],[n-1,1]]){if(R(i)<.004)continue;const [aro,t]=aros[i],cc=Array.isArray(c)&&!Array.isArray(c[0])?c:typeof c==='number'?c:1,m=punto(pts[i],t.map(e=>e*k),lamina(q,du,dv),cc),o=[];for(let j=0;j<=lados;j++){const a=j/lados*2*PI;const q3=aro[j]*3;let p=[P[q3],P[q3+1],P[q3+2]];const mm=marco;marco=null;const nw=mm?new T.Vector3(...t.map(e=>e*k)).transformDirection(mm).toArray():t.map(e=>e*k);o.push(punto(p,nw,lamina(q,du+.02*cos(a)+.02,dv+.02*sin(a)+.02),cc));marco=mm}for(let j=0;j<lados;j++)k>0?ix.push(m,o[j],o[j+1]):ix.push(m,o[j+1],o[j])}
 }
 // Pared de `a` a `b` (en planta), con su cara buena a la izquierda de la marcha. `alto`: escalones [x,h]; `huecos`: rectángulos.
 function muro({a,b,y0=0,y1,q,u0=0,v0=null,huecos=[],alto=null,grosor=0,tinte=()=>1,paso=1.2,filas=1.4,canto=q,cantoTinte=.72,testas=[false,false],frente=true,dorso=null,espejo=true}){
  const Lm=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/Lm,dz=(b[1]-a[1])/Lm,nx=-dz,nz=dx,alt=alto?x=>{let h=alto[0][1];for(const [u,t] of alto)if(x>=u-1e-6)h=t;return h}:()=>y1
  const tope=alto?max(...alto.map(e=>e[1])):y1,ref=v0??(y0+q.mh*ceil((tope-y0)/q.mh-1e-6)),en=(x,y,f=0)=>[a[0]+dx*x+nx*f,y,a[1]+dz*x+nz*f]
  const X=new Set([0,Lm]);for(const h of huecos){X.add(max(0,min(Lm,h.x0)));X.add(max(0,min(Lm,h.x1)))}if(alto)for(const [u] of alto)if(u>0&&u<Lm)X.add(u)
  if(q.m<Lm-1e-3||u0)for(let k=1;k*q.m-u0<Lm;k++)if(k*q.m-u0>1e-3)X.add(k*q.m-u0)
  let xs=[...X].sort((p,t)=>p-t).filter((e,i,l)=>!i||e-l[i-1]>1e-4);const fina=[];for(let i=0;i<xs.length;i++){fina.push(xs[i]);if(i<xs.length-1){const n=ceil((xs[i+1]-xs[i])/paso);for(let k=1;k<n;k++)fina.push(xs[i]+(xs[i+1]-xs[i])*k/n)}}xs=fina
  const T2=[];for(let i=0;i<xs.length-1;i++){const m=(xs[i]+xs[i+1])/2;let S=[[y0,alt(m)]];for(const h of huecos)if(m>h.x0&&m<h.x1){const n=[];for(const [s,t] of S){if(h.y1<=s||h.y0>=t){n.push([s,t]);continue}if(h.y0>s)n.push([s,h.y0]);if(h.y1<t)n.push([h.y1,t])}S=n}T2.push(S)}
  const tela=(x,y,xm,ym)=>{const k=floor((u0+xm)/q.m),kv=floor((ref-ym)/q.mh);let u=u0+x-k*q.m;if(espejo&&k%2)u=q.m-u;return lamina(q,u,ref-y-kv*q.mh)}
  for(let i=0;i<T2.length;i++){const x0=xs[i],x1=xs[i+1],xm=(x0+x1)/2
   for(const [s,t] of T2[i]){
    const Y=new Set([s,t]);for(let k=0;k<9;k++){const y=ref-k*q.mh;if(y>s+1e-3&&y<t-1e-3)Y.add(y)}let ys=[...Y].sort((p,e)=>p-e);const f=[];for(let k=0;k<ys.length;k++){f.push(ys[k]);if(k<ys.length-1){const n=ceil((ys[k+1]-ys[k])/filas);for(let m=1;m<n;m++)f.push(ys[k]+(ys[k+1]-ys[k])*m/n)}}ys=f
    for(let k=0;k<ys.length-1;k++){const p=ys[k],e=ys[k+1],ym=(p+e)/2,E=[[x0,p],[x1,p],[x1,e],[x0,e]]
     if(frente)cara(E.map(([x,y])=>en(x,y)),E.map(([x,y])=>tela(x,y,xm,ym)),E.map(([x,y])=>color(tinte(x,y))),[nx,0,nz])
     if(dorso){const D=[E[1],E[0],E[3],E[2]];cara(D.map(([x,y])=>en(x,y,-grosor)),D.map(([x,y])=>tela(x,y,xm,ym)),D.map(([x,y])=>color(dorso(x,y))),[-nx,0,-nz])}}
    if(grosor){const w=x1-x0,ct=color(cantoTinte)
     plano(en(x0,t),[dx*w,0,dz*w],[-nx*grosor,0,-nz*grosor],canto,ct);if(s>y0+1e-3)plano(en(x0,s,-grosor),[dx*w,0,dz*w],[nx*grosor,0,nz*grosor],canto,ct.map(e=>e*.6))}}
  }
  if(grosor){
   const juntas=(x,A,B)=>{const ys=[...new Set([...A,...B].flat())].sort((p,t)=>p-t),dentro=(S,y)=>S.some(([s,t])=>y>s&&y<t),ct=color(cantoTinte)
    for(let k=0;k<ys.length-1;k++){const m=(ys[k]+ys[k+1])/2,i=dentro(A,m),d=dentro(B,m),h=ys[k+1]-ys[k];if(i===d)continue
     if(i)plano(en(x,ys[k]),[-nx*grosor,0,-nz*grosor],[0,h,0],canto,ct);else plano(en(x,ys[k],-grosor),[nx*grosor,0,nz*grosor],[0,h,0],canto,ct)}}
   for(let i=1;i<T2.length;i++)juntas(xs[i],T2[i-1],T2[i]);if(testas[0])juntas(0,[],T2[0]);if(testas[1])juntas(Lm,T2.at(-1),[])}
 }
 function malla(mat,nombre,{escala=true,sombra=false,recibe=true}={}){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  if(L)geo.setAttribute('luz',new T.Float32BufferAttribute(L,3));geo.setIndex(ix);if(escala&&piezas.length){if(piezas[0]>0)piezas.unshift(0);escalonar(geo,piezas)}
  const m=new T.Mesh(geo,mat);m.name=nombre;m.castShadow=sombra;m.receiveShadow=recibe;m.matrixAutoUpdate=false;return m
 }
 return {P,N,U,C,L,ix,az,r,en,pieza,punto,cara,plano,trapo,caja,tubo,muro,malla,color,get triangulos(){return ix.length/3}}
}
// ── La luz que llega de una ventana a un punto: el factor de forma de un cuadrilátero que alumbra ──
export function crearLuces(){
 const V=[]
 const alumbra=(q,p,n)=>{
  const R=[];for(let i=0;i<4;i++){const x=q[i][0]-p[0],y=q[i][1]-p[1],z=q[i][2]-p[2],l=sqrt(x*x+y*y+z*z)||1e-6;R.push([x/l,y/l,z/l])}
  let s=0;for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4],cx=a[1]*b[2]-a[2]*b[1],cy=a[2]*b[0]-a[0]*b[2],cz=a[0]*b[1]-a[1]*b[0],l=sqrt(cx*cx+cy*cy+cz*cz);if(l<1e-7)continue;const d=max(-1,min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2]));s+=acos(d)*(cx*n[0]+cy*n[1]+cz*n[2])/l}
  return max(0,s/(2*PI))}
 // Da igual en qué sentido se escriban las esquinas: se orienta sola hacia quien la mira desde dentro.
 return {ventana(q,c,k=1,desde=[0,1.25,0]){const m=[0,1,2].map(i=>(q[0][i]+q[1][i]+q[2][i]+q[3][i])/4-desde[i]),l=hypot(...m);if(alumbra(q,desde,m.map(e=>e/l))<=0)q=[...q].reverse();V.push([q,c.map(e=>e*k)])},
  en(p,n,base=[0,0,0]){const s=[...base];for(const [q,c] of V){const e=alumbra(q,p,n);s[0]+=c[0]*e;s[1]+=c[1]*e;s[2]+=c[2]*e}return s}}
}
