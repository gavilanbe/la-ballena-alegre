import {recortarInstancias} from './recorte.js'
// Pitas y chumberas. Las pitas siguen las fotos 77, 83, 163 y 164: rosetas de
// más de un metro, unas azuladas y otras con el canto amarillo, con las hojas
// de fuera dobladas por la punta. Las chumberas son una licencia.
import {esHierba} from './hierba.js'
import * as T from 'three'
import {esPalma} from './palmeras.js'
import {asoma,ASOMA} from './arboles.js'
const {sin,cos,abs,min,max,PI,sqrt,pow,floor}=Math,tau=2*PI,oro=2.39996
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clip=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
function sorteo(s){return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}}
export const esCrasa=g=>g.startsWith('crasa.')
export const AZUL=0,JASPE=1,SECA=2,PENCA=3,HIGO=4,FLOR=5,ESCAMA=6,PIEDRA=7,CASCARA=8,PINON=9,ESPADA=10

// piel: dos medidas propias de cada pieza, el dibujo que lleva y su sombra.
function lienzo(){
 const pos=[],piel=[],ix=[]
 const v=(p,a,b,tipo,luz)=>{pos.push(p.x,p.y,p.z);piel.push(a,b,tipo,luz);return pos.length/3-1}
 function cerrar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('piel',new T.Float32BufferAttribute(piel,4))
  g.setIndex(ix);g.computeVertexNormals();return g
 }
 return {v,ix,cerrar,tri:(a,b,c)=>ix.push(a,b,c)}
}
// Una hoja en canal: cara de dentro cóncava, dorso grueso, dientes y espina.
function hoja(L,{giro,alza,dobla,quiebra=0,largo,ancho,tipo,cerca,tuerce=0,luz=1}){
 const n=cerca?11:5,c=cos(giro),s=sin(giro),lado=V(-s,0,c),p=V(c*.05*largo,.02,s*.05*largo),filas=[]
 let e=alza
 for(let i=0;i<=n;i++){
  const t=i/n,dir=V(c*cos(e),sin(e),s*cos(e)),arriba=V(-c*sin(e),cos(e),-s*sin(e))
  const w=ancho*(t<.42?.62+.38*sin(t/.42*PI/2):pow(max(0,1-(t-.42)/.58),.72))*(1-.0*t)
  const giroHoja=tuerce*t*t,l=lado.clone().multiplyScalar(cos(giroHoja)).addScaledVector(arriba,sin(giroHoja))
  const canal=.36*(1-t*.55),grosor=ancho*.24*(1-t)+.004
  const k=clip(.24+.92*pow(clip((p.y+.02)/.52),.8)+.25*t)*luz,f={arr:[],aba:[],t,p:p.clone(),l,arriba,w}
  for(const u of [-1,-.5,0,.5,1])f.arr.push(L.v(p.clone().addScaledVector(l,u*w).addScaledVector(arriba,canal*w*u*u),u,t,tipo,k))
  for(const u of [-1,-.52,0,.52,1])f.aba.push(L.v(p.clone().addScaledVector(l,u*w).addScaledVector(arriba,canal*w*u*u-grosor*(1-pow(abs(u),3))),u,t,tipo,k*.66))
  filas.push(f)
  p.addScaledVector(dir,largo/n)
  e-=dobla*(t+.5/n)*2/n;if(quiebra&&t>.5)e-=quiebra/n*2.2
 }
 for(let i=0;i<n;i++){
  const a=filas[i],b=filas[i+1]
  for(let j=0;j<4;j++){
   L.tri(a.arr[j],a.arr[j+1],b.arr[j]);L.tri(b.arr[j],a.arr[j+1],b.arr[j+1])
   L.tri(a.aba[j],b.aba[j],a.aba[j+1]);L.tri(b.aba[j],b.aba[j+1],a.aba[j+1])
  }
  if(cerca&&tipo!==SECA&&i>1&&i<n-1)for(const q of [-1,1])for(let m=0;m<2;m++){
   // Los dientes miran un poco hacia la punta.
   const t=(m+.3)/2,P=a.p.clone().lerp(b.p,t),w=mix(a.w,b.w,t),h=.36*(1-a.t*.55)*w,x=ancho*.13
   const borde=d=>P.clone().addScaledVector(b.p.clone().sub(a.p).normalize(),d).addScaledVector(a.l,q*w*.985).addScaledVector(a.arriba,h)
   const A=L.v(borde(-x*.55),q*1.1,.5,tipo,.8),B=L.v(borde(x*.55),q*1.1,.5,tipo,.8),C=L.v(borde(x*.7).addScaledVector(a.l,q*x*.95),q*1.4,.5,tipo,.8)
   L.tri(A,B,C);L.tri(C,B,A)
  }
 }
 // Remate del limbo y púa.
 const f=filas[n],a=L.v(f.p.clone().addScaledVector(f.p.clone().sub(filas[n-1].p).normalize(),.055*largo),0,1.1,tipo,.8)
 const g=filas[n-1]
 for(const [i,j] of [[0,2],[2,4]]){L.tri(g.arr[i],g.arr[j],a);L.tri(a,g.arr[j],g.arr[i])}
}
function pita(semilla,tipo,cerca){
 const L=lienzo(),r=sorteo(semilla),n=27
 for(let i=0;i<n;i++){
  const k=(i+.5)/n // 0 en el cogollo, 1 en el suelo
  const fuera=k>.42&&r()<.62
  hoja(L,{cerca,tipo:tipo+.8*r(),giro:i*oro+r(-.14,.14),alza:mix(1.53,.42,pow(k,1.12))+r(-.07,.07),
   dobla:mix(.02,.5,k)*r(.5,1.5),quiebra:fuera?r(.7,2.1)*(1.15-.4*k):0,largo:mix(1.06,1.2,sin(k*PI))*r(.86,1.1),
   ancho:mix(.052,.118,clip(k*2.4))*r(.88,1.12)*(tipo===JASPE?.84:1.16),tuerce:r(-.5,.5),luz:mix(1.04,.92,k)})
 }
 // Hojas viejas, tumbadas alrededor del pie.
 for(let i=0;i<5;i++)hoja(L,{cerca:false,tipo:SECA+.8*r(),giro:i*1.31+r(),alza:r(.02,.16),dobla:r(.1,.35),largo:r(.5,.82),ancho:r(.035,.06),tuerce:r(-1.5,1.5),luz:.9})
 return L.cerrar()
}
// Pala de chumbera: un óvalo grueso. Sus medidas propias sirven para las areolas.
function pala(L,m,a,b,g,tipo,luz,cerca){
 const n=cerca?16:9,anillos=cerca?[0,.45,.8,1]:[0,.8,1],filas=[]
 const punto=(R,i,cara)=>{
  const t=i/n*tau,x=sin(t)*R,y=-cos(t)*R,aova=1+.2*y
  return L.v(V(x*a*aova,(y+1)*b,cara*g*pow(max(0,1-R*R),.42)).applyMatrix4(m),x*a*12,y*b*12,tipo,luz*(.74+.26*(y*.5+.5)))
 }
 for(const cara of [1,-1]){
  const f=anillos.map((R,j)=>R===0?[punto(0,0,cara)]:cara<0&&R===1?filas[0].at(-1):Array.from({length:n},(_,i)=>punto(R,i,cara)))
  filas.push(f)
  for(let j=0;j<f.length-1;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,A=f[j],B=f[j+1]
   const t=j===0?[[A[0],B[i],B[k]]]:[[A[i],B[i],A[k]],[A[k],B[i],B[k]]]
   for(const [p,q,s] of t)cara>0?L.tri(p,q,s):L.tri(p,s,q)
  }
 }
 if(cerca)for(let i=0;i<13;i++){
  // Púas en pareja que asoman de cada areola.
  const t=i*oro,R=sqrt((i+.5)/13)*.98,x=sin(t)*R,y=-cos(t)*R,cara=i%2?1:-1,o=V(x*a*(1+.2*y),(y+1)*b,cara*g*pow(max(0,1-R*R),.42))
  for(let j=0;j<2;j++){
   const d=V(x*.8+(j-.5)*.8,y*.5+.3,cara*(1.15-R)).normalize().multiplyScalar(.055),w=V(d.y,-d.x,.2*d.z).multiplyScalar(.055)
   const A=L.v(o.clone().add(w).applyMatrix4(m),0,0,SECA+.4,1.5),B=L.v(o.clone().sub(w).applyMatrix4(m),0,0,SECA+.4,1.5),C=L.v(o.clone().add(d).applyMatrix4(m),0,0,SECA+.4,1.7)
   L.tri(A,B,C);L.tri(C,B,A)
  }
 }
}
function bola(L,m,rx,ry,tipo,luz,n=7,k=5){
 const f=[]
 for(let j=0;j<=k;j++)f.push(Array.from({length:n},(_,i)=>{const a=j/k*PI,b=i/n*tau;return L.v(V(sin(a)*cos(b)*rx,-cos(a)*ry,sin(a)*sin(b)*rx).applyMatrix4(m),i/n,j/k,tipo,luz*(.72+.34*j/k))}))
 for(let j=0;j<k;j++)for(let i=0;i<n;i++){const q=(i+1)%n;L.tri(f[j][i],f[j+1][i],f[j][q]);L.tri(f[j][q],f[j+1][i],f[j+1][q])}
}
const giro=(x,y,z,o='YZX')=>new T.Matrix4().makeRotationFromEuler(new T.Euler(x,y,z,o)),lleva=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)
function chumbera(semilla,cerca){
 const L=lienzo(),r=sorteo(semilla)
 let frutos=0
 function crece(m,nivel,a,b){
  const tono=clip(.25+nivel*.17+r(-.12,.12)),y=V().setFromMatrixPosition(m).y
  pala(L,m,a,b,.035+.022*(3-nivel)/3,PENCA+.8*tono,clip(.52+.5*y/.8),cerca)
  const hijos=nivel>=3?0:nivel===0?3:r()<.3?1:2
  for(let i=0;i<hijos;i++){
   const t=hijos===1?r(-.5,.5):(i/(hijos-1)-.5)*2*r(.62,.92),q=b*r(.76,.9)
   const s=lleva(sin(t)*a*1.02,b+cos(t)*b*.93,0).multiply(giro(r(-.34,.34),r(-1.1,1.1),-t*r(.72,1.02)))
   crece(m.clone().multiply(s),nivel+1,a*q/b*r(.95,1.06),q)
  }
  if(nivel>1)for(let i=0;i<(nivel===3?4:1);i++){
   const t=(i-1.5)*.36+r(-.09,.09)
   if(r()<.3)continue
   const w=m.clone().multiply(lleva(sin(t)*a*1.09,b+cos(t)*b*.98,0)).multiply(giro(0,0,-t*.9)).multiply(lleva(0,.034,0)),h=.034*r(.9,1.15)
   bola(L,w,h*.72,h*1.25,HIGO+.8*r(),.95,cerca?7:5,cerca?5:3)
   if(cerca&&frutos++%3===0)for(let j=0;j<6;j++){
    const c=j/6*tau,P=(R,y,d)=>V(cos(c+d)*R,y,sin(c+d)*R).applyMatrix4(w)
    const A=L.v(P(.004,.04,0),0,0,FLOR,.8),B=L.v(P(.036,.064,-.5),0,1,FLOR,1),C=L.v(P(.045,.077,0),0,1,FLOR,1.1),D=L.v(P(.036,.064,.5),0,1,FLOR,1)
    L.tri(A,B,C);L.tri(A,C,D);L.tri(C,B,A);L.tri(D,C,A)
   }
  }
 }
 for(let i=0;i<3;i++){
  const a=i*2.1+semilla,d=i?.24:0
  crece(lleva(cos(a)*d,-.12,sin(a)*d).multiply(giro(r(-.16,.16),a+r(-.4,.4),r(-.2,.2))),i?1:0,.135,.195)
 }
 return L.cerrar()
}
// El tallo de la flor: un mástil con ramas en bandeja, como los del fondo de la 163.
function quiote(cerca){
 const L=lienzo(),n=cerca?7:4,r=sorteo(41)
 const vara=(a,b,ra,rb,tipo)=>{
  const d=b.clone().sub(a),u=V(d.y,-d.x,0).lengthSq()>1e-6?V(d.y,-d.x,0).normalize():V(1,0,0),w=u.clone().cross(d).normalize(),A=[],B=[]
  for(let i=0;i<n;i++){const t=i/n*tau,q=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t));A.push(L.v(a.clone().addScaledVector(q,ra),0,.3,tipo,.9));B.push(L.v(b.clone().addScaledVector(q,rb),0,.6,tipo,1))}
  for(let i=0;i<n;i++){const k=(i+1)%n;L.tri(A[i],A[k],B[i]);L.tri(B[i],A[k],B[k])}
 }
 const eje=t=>V(.16*t*t,5.4*t,.05*sin(t*5))
 for(let i=0;i<6;i++)vara(eje(i/6),eje((i+1)/6),.062*(1-i*.12),.062*(1-(i+1)*.12),SECA+.25)
 for(let i=0;i<13;i++){
  const t=.52+.46*i/12,p=eje(t),a=i*oro,l=.72*(1-(t-.52)*1.35)*r(.85,1.1),q=p.clone().add(V(cos(a)*l*.7,.02,sin(a)*l*.7)),f=p.clone().add(V(cos(a)*l,.17,sin(a)*l))
  vara(p,q,.017,.013,SECA+.3);vara(q,f,.013,.009,SECA+.3)
  for(let j=0;j<4;j++)bola(L,lleva(f.x+cos(j*1.6)*.085,f.y+.03+.02*(j%2),f.z+sin(j*1.6)*.085),.075,.052,HIGO+.02,1.05,cerca?6:4,3)
 }
 return L.cerrar()
}
// Piña de piñonero: ovalada, cerrada a medias, con el ombligo claro en cada escama.
export function pina(cerca=true){
 const L=lienzo(),n=cerca?78:34
 bola(L,lleva(0,.058,0),.034,.05,ESCAMA+.05,.35,7,5)
 for(let i=0;i<n;i++){
  const k=(i+.6)/n,a=i*oro,f=k*PI*.93+.13,R=.0445*pow(sin(f),.8),y=.058-.058*cos(f),abre=.45+.55*k
  const o=V(cos(a)*R*.66,y-.004,sin(a)*R*.66),fuera=V(cos(a)*sin(f),-cos(f)*.8+.18*abre,sin(a)*sin(f)).normalize(),l=V(-sin(a),0,cos(a)),alto=V().crossVectors(l,fuera).normalize().multiplyScalar(-1)
  const w=(cerca?.0150:.021)*(.55+.62*sin(f)),h=w*.72,c=o.clone().addScaledVector(fuera,.017*(.6+.6*sin(f))),tono=ESCAMA+.8*((i*.618)%1)
  const P=(x,y2,z)=>c.clone().addScaledVector(l,x*w).addScaledVector(alto,y2*h).addScaledVector(fuera,z*w)
  const m=L.v(P(0,0,.42),0,0,tono,1.1),e=[P(-1,0,0),P(0,.95,.06),P(1,0,0),P(0,-.95,-.1)].map(q=>L.v(q,1,0,tono,.92)),b=L.v(o,1,1,tono,.3)
  for(let j=0;j<4;j++){const q=(j+1)%4;L.tri(m,e[q],e[j]);L.tri(b,e[j],e[q])}
 }
 return L.cerrar()
}
// Canto rodado. El yunque es la misma piedra aplastada, con una cara casi llana.
export function canto(semilla,plana=false,detalle=2){
 const g=new T.IcosahedronGeometry(1,detalle),a=g.attributes.position,L=lienzo(),mapa=new Map(),r=sorteo(semilla),f=[r(0,6),r(0,6),r(0,6)]
 for(let i=0;i<a.count;i++){
  const q=V().fromBufferAttribute(a,i).normalize(),k=q.toArray().map(x=>Math.round(x*1e4)).join()
  if(!mapa.has(k)){
   const b=1+.1*sin(q.x*3.1+f[0])+.08*sin(q.z*3.7+q.y*2+f[1])+.05*sin(q.x*6+q.z*5+f[2]),p=q.clone().multiplyScalar(.5*b)
   if(plana)p.y=min(p.y,.30+.02*sin(q.x*4+f[0]))
   mapa.set(k,L.v(p,p.x*4,p.z*4+p.y*3,PIEDRA+.8*r(),.62+.4*clip(q.y*.8+.5)))
  }
  L.ix.push(mapa.get(k))
 }
 return L.cerrar()
}
// Bolo del roquedo: un bloque cortado por planos al azar, con las aristas ya romas.
function bolo(semilla,cerca){
 const g=new T.IcosahedronGeometry(1,cerca?4:1),a=g.attributes.position,L=lienzo(),mapa=new Map(),r=sorteo(semilla),f=[r(0,6),r(0,6)]
 const cortes=Array.from({length:12},(_,i)=>{const h=1-2*(i+.5)/12,t=i*oro+r(-.5,.5),s=sqrt(1-h*h);return [V(cos(t)*s,h+r(-.22,.22),sin(t)*s).normalize(),r(.40,.56)]})
 for(let i=0;i<a.count;i++){
  const q=V().fromBufferAttribute(a,i).normalize(),k=q.toArray().map(x=>Math.round(x*1e4)).join()
  if(!mapa.has(k)){
   let s=0;for(const [n,d] of cortes){const c=q.dot(n);if(c>0)s+=pow(c/d,13)}
   const p=q.clone().multiplyScalar(min(.66,pow(s,-1/13))*(1+.018*sin(q.x*9+f[0])*sin(q.z*8+q.y*6+f[1])))
   mapa.set(k,L.v(p,p.x*2.2+p.y,p.z*2.2+p.y*3.4,PIEDRA+.8*r(),.50+.56*clip(q.y*.62+.52)))
  }
  L.ix.push(mapa.get(k))
 }
 return L.cerrar()
}
// Hoja de espada: tiesa, en canal y con la punta seca. Dos caras, porque se ve por detrás.
function espada(L,{giro,alza,dobla,largo,ancho,y=0,r=.03,tono,cerca}){
 const n=cerca?4:2,c=cos(giro),s=sin(giro),lado=V(-s,0,c),p=V(c*r,y,s*r),A=[[],[]];let e=alza
 for(let i=0;i<=n;i++){
  const t=i/n,arr=V(-c*sin(e),cos(e),-s*sin(e)),w=ancho*(t<.3?.72+.28*t/.3:pow(max(0,1-(t-.3)/.7),.8))+.0015,k=clip(.34+.55*t+.35*clip(p.y*1.4))
  for(const m of [0,1])A[m].push([-1,0,1].map(u=>L.v(p.clone().addScaledVector(lado,u*w).addScaledVector(arr,(abs(u)*.42-.12)*w-m*.003),u,t,ESPADA+.8*tono,m?k*.72:k)))
  p.addScaledVector(V(c*cos(e),sin(e),s*cos(e)),largo/n);e-=dobla*(.4+1.2*t)/n
 }
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
  const [a,b]=[A[0][i],A[0][i+1]],[d,f]=[A[1][i],A[1][i+1]]
  L.tri(a[j],a[j+1],b[j]);L.tri(b[j],a[j+1],b[j+1]);L.tri(d[j],f[j],d[j+1]);L.tri(f[j],f[j+1],d[j+1])
 }
}
// Yuca: un erizo de espadas. Mide medio metro de radio; la tumbada sirve de lirio al pie de los setos.
function yuca(semilla,cerca,n=40,baja=-.42){
 const L=lienzo(),r=sorteo(semilla);if(!cerca)n=n*.55|0
 for(let i=0;i<n;i++){const k=i/(n-1);espada(L,{cerca,giro:i*oro+r(-.2,.2),alza:mix(1.50,baja,pow(k,.92))+r(-.1,.1),dobla:mix(.02,.42,k)*r(.3,1.5),largo:mix(.44,.56,sin(k*PI))*r(.88,1.12),ancho:r(.017,.024)*(cerca?1:1.5),y:mix(.10,-.04,k),r:mix(.008,.045,k),tono:r()})}
 return L.cerrar()
}
// Piñón con su cáscara y el blanco de dentro.
export function pinon(dentro){
 const L=lienzo(),m=giro(0,0,PI/2)
 bola(L,m,dentro?.0052:.0068,dentro?.0098:.0112,dentro?PINON+.3:CASCARA+.4,1,8,6);return L.cerrar()
}
export function media(){
 const L=lienzo(),n=6,f=[]
 for(let j=0;j<=4;j++)f.push(Array.from({length:n},(_,i)=>{const a=j/4*PI,b=i/(n-1)*PI;return L.v(V(-cos(a)*.011,-sin(a)*sin(b)*.0066,sin(a)*cos(b)*.0066),0,0,CASCARA+.4,.9)}))
 for(let j=0;j<4;j++)for(let i=0;i<n-1;i++){const p=[f[j][i],f[j+1][i],f[j][i+1],f[j+1][i+1]];L.tri(p[0],p[1],p[2]);L.tri(p[2],p[1],p[3]);L.tri(p[2],p[1],p[0]);L.tri(p[3],p[1],p[2])}
 return L.cerrar()
}
export function plantarCrasas(geo){
 const pon=(n,crear)=>{geo['crasa.'+n]=crear(true);geo['crasa.'+n].userData.lejos=crear(false)}
 for(let i=0;i<3;i++){pon('azul'+i,c=>pita(311+i*17,AZUL,c));pon('jaspe'+i,c=>pita(521+i*23,JASPE,c))}
 for(let i=0;i<2;i++)pon('chumbera'+i,c=>chumbera(77+i*36,c))
 pon('quiote',quiote)
 for(let i=0;i<3;i++)pon('bolo'+i,c=>bolo(131+i*47,c))
 pon('yuca',c=>yuca(61,c));pon('lirio',c=>yuca(83,c,17,.72))
}
const color=h=>{const c=new T.Color(h);return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`}
export function materialCrasa(mat){
 const m=new T.MeshLambertMaterial()
 m.onBeforeCompile=s=>{
  mat.userData.sol(s);Object.assign(s.uniforms,asoma)
  s.vertexShader='attribute vec4 piel;varying vec4 vPiel;varying vec3 vGrano;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPiel=piel;vGrano=position;')
  s.fragmentShader=ASOMA+`varying vec4 vPiel;varying vec3 vGrano;
  float azarR(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
  float nube(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(1.,0.);
   return mix(mix(mix(azarR(i),azarR(i+e.xyy),f.x),mix(azarR(i+e.yxy),azarR(i+e.xxy),f.x),f.y),mix(mix(azarR(i+e.yyx),azarR(i+e.xyx),f.x),mix(azarR(i+e.yxx),azarR(i+e.xxx),f.x),f.y),f.z);}
  float azarP(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float granoQ(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azarP(i),azarP(i+vec2(1,0)),f.x),mix(azarP(i+vec2(0,1)),azarP(i+vec2(1,1)),f.x),f.y);}
  vec3 pintarCrasa(vec4 q){
   float tipo=floor(q.z),tono=fract(q.z)/.8,u=q.x,t=q.y;
   if(tipo<1.5){
    float borde=abs(u),veta=granoQ(vec2(u*9.+tono*31.,t*2.3)),fina=granoQ(vec2(u*26.+tono*17.,t*5.));
    vec3 c=mix(${color('#5f8a80')},${color('#a9c3ae')},.24+.4*veta+.26*tono);
    // Al abrirse el cogollo, cada hoja queda marcada con el filo de la vecina.
    float marca=1.-smoothstep(.0,.05,abs(borde-.30-.5*abs(fract(t*1.15+tono)-.5)));
    c=mix(c,${color('#c9dcc4')},marca*.42);
    if(tipo>.5){
     c=mix(${color('#3f6638')},${color('#6f9550')},.2+.55*veta+.2*tono);
     float franja=smoothstep(.50,.60,borde+.09*(veta-.5)+.05*(fina-.5));
     franja=max(franja,.55*smoothstep(.80,.90,fina)*smoothstep(.2,.5,borde));
     c=mix(c,mix(${color('#d6c65c')},${color('#efe6a2')},fina),franja);
    }
    c*=.88+.22*fina;
    float diente=smoothstep(.93,.985,borde)*step(.5,fract(t*19.));
    c=mix(c,${color('#5a3324')},max(diente*.7,step(1.05,borde)));
    return mix(c,${color('#3b231b')},smoothstep(.985,1.03,t));
   }
   if(tipo<2.5)return mix(${color('#8d6b43')},${color('#d3b983')},clamp(tono+.5*granoQ(vec2(u*12.,t*7.))-.2,0.,1.));
   if(tipo<3.5){
    vec3 c=mix(${color('#4c7a49')},${color('#9dbb62')},tono)*(.86+.28*granoQ(vec2(u,t)*1.4+tono*9.));
    // Areolas al tresbolillo.
    vec2 p=vec2(u,t)*1.75;p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p)-.5;float d=length(f);
    c=mix(c,c*.72,1.-smoothstep(.12,.30,d));
    return mix(c,${color('#efe3bd')},1.-smoothstep(.055,.11,d));
   }
   if(tipo<4.5){
    if(tono<.1)return ${color('#d9b13f')};
    vec3 c=mix(${color('#cf4a35')},${color('#e8923c')},smoothstep(.35,.75,tono));c=mix(c,${color('#8fa548')},smoothstep(.82,.9,tono));
    c=mix(c,${color('#7d2f38')},smoothstep(.9,1.,t));
    return mix(c,${color('#f1d9a0')},.7*step(.78,granoQ(vec2(u*21.,t*13.))));
   }
   if(tipo<5.5)return mix(${color('#e58a22')},${color('#ffe04d')},t);
   if(tipo<6.5){
    vec3 c=mix(${color('#7a3f1f')},${color('#a9632f')},tono);
    c=mix(${color('#d2a673')},c,smoothstep(.10,.34,u));
    c=mix(c,${color('#c98a4e')},.6*smoothstep(.80,.97,u)*(1.-t));
    return mix(c,${color('#2f1a10')},t);
   }
   if(tipo<7.5){
    // En el volumen, no en la superficie: así ninguna cara sale estirada.
    vec3 p=vGrano;float g=nube(p*3.1),h=nube(p*8.3),f=nube(p*vec3(25.,31.,25.)),r=abs(nube(p*3.7+9.)-.5);
    vec3 c=mix(${color('#a0968a')},${color('#dccbab')},smoothstep(.22,.74,g*.7+h*.3));
    c=mix(c,${color('#c79e80')},.34*smoothstep(.52,.8,h)*(1.-g))*(.84+.30*f);
    return mix(c,${color('#6b5f52')},.42*(1.-smoothstep(.0,.034,r))*smoothstep(.35,.6,h));
   }
   if(tipo<8.5)return mix(${color('#5b3526')},${color('#8a5638')},granoQ(vec2(u*9.,t*6.)));
   if(tipo>9.5){
    vec3 c=mix(${color('#3c6334')},${color('#7d9c4b')},clamp(.55*tono+.5*granoQ(vec2(u*3.+tono*20.,t*1.6)),0.,1.));
    c=mix(c,${color('#b9c67c')},.45*smoothstep(.72,1.,abs(u))+.25*(1.-smoothstep(.0,.18,abs(u))));
    return mix(c,${color('#8a6a3f')},smoothstep(.86,1.,t+.10*(tono-.5)));
   }
   return mix(${color('#f7e9c4')},${color('#fff8e2')},t);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   asomar(vViewPosition);
   diffuseColor.rgb*=pintarCrasa(vPiel)*vPiel.w;`)
 }
 m.customProgramCacheKey=()=>'crasas'
 return m
}
// Matas y pitas de los aseos: se levantan con el edificio y van aparte del inventario.
// Racimos rosas sobre las hojas de fuera de la adelfa.
const ROSAS=['#f29ab4','#f8bccb','#e87c9e','#fbd9e0']
// Cada mata puede traer su tono de flor (`petalos`) y su tamaño (`flor`).
function florecer(scene,geo,matas){
 const pet=[];for(let i=0;i<5;i++){const a=i*Math.PI*.4,p=(r,b,y)=>[Math.cos(a+b)*r,Math.sin(a+b)*r,y];const o=[0,0,0],l=p(.75,-.42,.2),t=p(1,0,.3),r=p(.75,.42,.2);pet.push(...o,...l,...t,...o,...t,...r)}
 const flor=new T.BufferGeometry();flor.setAttribute('position',new T.Float32BufferAttribute(pet,3));flor.computeVertexNormals()
 const n=matas.reduce((s,e)=>s+e.flores,0),petalo=new T.MeshLambertMaterial({color:'#fff',emissive:'#75392f',emissiveIntensity:.55,side:T.DoubleSide}),o=new T.InstancedMesh(flor,petalo,n),d=new T.Object3D(),c=new T.Color();let k=0
 petalo.onBeforeCompile=s=>{Object.assign(s.uniforms,asoma);s.fragmentShader=ASOMA+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n asomar(vViewPosition);')}
 for(const e of matas){const p=geo[e.g].attributes.position,cand=[];let alto=0;for(let i=0;i<p.count;i++)alto=Math.max(alto,p.getY(i))
  // El punto más salido de cada sector: la cáscara de la mata.
  const cel={};for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z,y-alto*.4);if(y<alto*.3)continue;const id=Math.round(Math.atan2(z,x)*6)+','+Math.round(y/alto*11);if(!cel[id]||cel[id][3]<r)cel[id]=[x,y,z,r]}
  // En las matas pequeñas la flor se mete más: el pico de la lámina ya es aire.
  cand.push(...Object.values(cel));const co=Math.cos(e.a||0),se=Math.sin(e.a||0),g=Math.max(0,Math.min(1,(e.w-.35)/.5)),ancho=.79+.11*g,arriba=.89+.04*g,junto=.45+.55*g
  for(let i=0;i<e.flores;i++){const q=cand[e.w<.85?Math.floor((Math.floor(i/3)*.618+.13)%1*cand.length):Math.floor(i/3)*7%cand.length],j=i%3,X=q[0]*e.w*ancho,Y=q[1]*e.h*arriba,Z=q[2]*e.w*ancho,l=Math.hypot(X,Y-alto*e.h*.4,Z)||1,nx=X/l,ny=(Y-alto*e.h*.4)/l,nz=Z/l,u=[0,.09,-.08][j]*junto,v=[.02,-.06,.08][j]*junto
   const wx=X+nx*.03-nz*u,wy=Y+ny*.03+v,wz=Z+nz*.03+nx*u
   d.position.set(e.x+wx*co+wz*se,e.y+wy,e.z-wx*se+wz*co);d.lookAt(d.position.x+nx*co+nz*se,d.position.y+ny+.3,d.position.z-nx*se+nz*co);d.rotateZ(i*2.4);d.scale.setScalar((e.flor||1)*(.075+.025*(i%4)/3));d.updateMatrix();o.setMatrixAt(k,d.matrix);const pt=e.petalos||ROSAS;o.setColorAt(k++,c.set(pt[(i+j)%pt.length]))}
 }
 o.name='Flores';o.receiveShadow=true;o.computeBoundingSphere();o.matrixAutoUpdate=false;scene.add(o)
}
// Lo que se planta fuera del inventario general: macizos, setos, pitas y palmeras. Cada fila: {g,x,y,z,w,h,d?,a,c}.
export function plantarJardin(scene,geo,lista,nombre='Jardín de los aseos'){
 const conFlor=lista.filter(e=>e.flores);if(conFlor.length)florecer(scene,geo,conFlor)
 const A=scene.userData.arboleda,m=new T.Matrix4(),q=new T.Quaternion(),t=new T.Quaternion(),Y=V(0,1,0),eje=V(),c=new T.Color(),grupos={}
 for(const e of lista)(grupos[e.g]??=[]).push(e)
 for(const [g,filas] of Object.entries(grupos)){
  const palma=esPalma(g),planta=esCrasa(g),leno=g[0]!=='c',o=new T.InstancedMesh(geo[g],planta?A.crasa:g.startsWith('madera.')?A.madera:palma?A.palma:g[0]==='c'?A.copa:esHierba(g)?A.hierba:A.base,filas.length)
  filas.forEach((e,i)=>{
   q.setFromAxisAngle(Y,e.a||0)
   // Un fuste vencido gira alrededor de su cogollo hasta que el pie cae en su sitio.
   if(e.px!=null){eje.set(e.x-e.px,e.y-(e.py||0),e.z-e.pz).normalize();q.premultiply(t.setFromUnitVectors(Y,eje))}
   o.setMatrixAt(i,m.compose(V(e.x,e.y,e.z),q,V(e.w,e.h,e.d??e.w)));o.setColorAt(i,c.set(e.c||'#fff'))})
  o.name=nombre;o.castShadow=o.receiveShadow=true;if(!planta&&!leno)o.customDepthMaterial=palma?A.sombraPalma:A.sombra
  o.renderOrder=planta||leno?0:14;o.computeBoundingSphere();o.matrixAutoUpdate=false;scene.add(o)
  if(filas.length>1)recortarInstancias(scene,o,{otra:geo[g].userData.lejos,margen:.6})
  if(geo[g].userData.lejos)(scene.userData.jardines??=[]).push({o,cerca:geo[g],lejos:geo[g].userData.lejos})
 }
}
// De lejos, cada jardín pasa entero a sus piezas sencillas.
export function alejarJardines(scene,camera){
 for(const {o,cerca,lejos} of scene.userData.jardines||[]){
  const s=o.boundingSphere,d=s.center.distanceTo(camera.position)-s.radius,g=d>(o.geometry===lejos?44:50)?lejos:cerca
  if(o.geometry!==g)o.geometry=g
 }
}
