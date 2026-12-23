import * as T from 'three'
import {reducir} from './arboles.js'

// Las palmeras del camping, por especies y según las fotos de 2005:
// - washingtonia: abanicos sobre un fuste liso, con el faldón de hojas secas (torre y bar de levante).
// - datilera: plumas largas y tronco de tacones (detrás del restaurante y junto a la piscina).
// - palmito: la mata de varios pies del paseo entre la terraza y el agua.
// Cada pie son varias piezas (fuste, copa, seca, dátiles) que `palmera()` reparte.
// Los fustes nacen en lo alto y bajan: lo que sobra queda bajo tierra y la corteza no se estira.
const {sin,cos,PI,max,min,sqrt,pow,abs}=Math,tau=2*PI,oro=2.399963
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clip=x=>max(0,min(1,x)),mez=(a,b,t)=>a+(b-a)*t
function sorteo(s){return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}}
export const esPalma=g=>g.startsWith('copa.p_')

// ── El dibujo ── Arriba, media pluma (el raquis en el borde); abajo, dos abanicos con el pie en el centro.
const W=1024,H=512
const enPluma=(t,w)=>[t*.996+.002,1-(5+w*246)/H]
const enAbanico=(b,ro,a)=>[(256+512*b+ro*250*sin(a))/W,1-(507-ro*250*cos(a))/H]
export function laminaPalmera(){
 const cv=document.createElement('canvas'),c=cv.getContext('2d',{willReadFrequently:true}),rnd=sorteo(1979)
 cv.width=W;cv.height=H;c.fillStyle='#000';c.fillRect(0,0,W,H);c.lineCap='round'
 const tinta=v=>`rgb(255,${Math.round(255*clip(v))},0)`
 // Un folíolo: media cara clara y media en sombra, con la punta afilada.
 const foliolo=(x,y,a,l,w,v,comba)=>{
  c.save();c.translate(x,y);c.rotate(a)
  for(const s of [-1,1]){c.fillStyle=tinta(v+s*.10);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.30,s*w,l*.62,s*w*.62+comba*.5);c.quadraticCurveTo(l*.86,s*w*.2+comba*.85,l,comba);c.quadraticCurveTo(l*.5,comba*.18,0,0);c.fill()}
  c.restore()
 }
 c.save();c.beginPath();c.rect(0,0,W,254);c.clip()
 for(let capa=0;capa<2;capa++)for(let i=0,n=58;i<n;i++){
  const t=.10+.885*(i+(capa?.5:0))/n,perfil=pow(clip((t-.05)/.20),.75)*(1-.80*pow(clip((t-.42)/.58),1.7))
  const abre=mez(1.26,.42,pow(t,1.25))+rnd(-.07,.07),l=(capa?238:226)*perfil*rnd(.90,1.06)/max(.62,sin(abre)*.95)
  foliolo(t*W*.985,4,abre,min(l,250/max(.35,sin(abre))),mez(9.5,6.5,t),(capa?.62:.34)+.18*t+rnd(-.10,.12),rnd(-9,16))
 }
 // Espinas del pie y raquis.
 for(let i=0;i<13;i++)foliolo(12+i*8,4,1.05+rnd(-.2,.2),22+i*2.2,2.6,.5,0)
 c.fillStyle=tinta(.86);c.beginPath();c.moveTo(0,0);c.lineTo(0,17);c.lineTo(W*.6,9);c.lineTo(W,3);c.lineTo(W,0);c.fill()
 c.restore()
 // Abanicos: dedos plegados. El primero, tieso y partido hasta media hoja; el segundo, con las puntas rendidas e hilos.
 for(let b=0;b<2;b++){
  const X=256+512*b,Y=507,R=250,n=b?25:21;c.save();c.beginPath();c.rect(512*b+1,257,510,254);c.clip();c.translate(X,Y)
  for(let vuelta=0;vuelta<2;vuelta++)for(let i=0;i<n;i++){
   if(i%2!==vuelta)continue
   const a=(i+.5)/n*PI*.985-PI*.4925,m=PI/n*.56,borde=1-.13*pow(abs(a)/1.55,3),fin=R*rnd(.90,1)*borde,parte=(b?.60:.47)*R*borde,v=.56+rnd(-.13,.13)+(vuelta?.06:-.04)
   for(const s of [-1,1]){
    const P=(r,g)=>[sin(a+g)*r,-cos(a+g)*r];c.fillStyle=tinta(v+s*.15);c.beginPath();c.moveTo(0,0);c.lineTo(...P(parte,s*m));c.quadraticCurveTo(...P(mez(parte,fin,.55),s*m*.62),...P(fin,b?.02*sin(i*3):0));c.lineTo(...P(parte*.5,0));c.fill()
   }
   if(b&&i%2){c.strokeStyle=tinta(.95);c.lineWidth=2.2;c.beginPath();c.moveTo(sin(a+m)*parte,-cos(a+m)*parte);c.quadraticCurveTo(sin(a+m)*fin*.86+rnd(-9,9),-cos(a+m)*fin*.8,sin(a+m*1.3)*fin*.9,-cos(a+m*1.3)*fin*.78);c.stroke()}
  }
  // La lengüeta donde acaba el pecíolo.
  c.fillStyle=tinta(.30);c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(0,-46,9,0);c.fill();c.restore()
 }
 return {value:reducir(cv)}
}

// ── Las hojas ── Mismos datos por vértice que los penachos de los pinos: luz, tipo, tono y vuelo.
function lienzo(){
 const pos=[],nor=[],uv=[],dato=[],ix=[]
 const v=(p,n,[s,t],luz,tono,vuelo,tipo=2)=>{pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);uv.push(s,t);dato.push(clip(luz),tipo,tono,vuelo);return pos.length/3-1}
 function cerrar(){
  const g=new T.BufferGeometry()
  for(const [k,a,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['penacho',dato,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
  g.setIndex(ix);return g}
 return {v,ix,cerrar}
}
// Una pluma: el raquis arranca con `alza` y se va venciendo; las dos mitades hacen una uve que se rinde hacia la punta.
function pluma(L,{y=0,r=.12,a,alza,cae,largo,ancho,tono,luz,n=6,tuerce=0,uve=.66}){
 const c=cos(a),s=sin(a),lado=V(-s,0,c),p=V(c*r,y,s*r),filas=[];let e=alza
 for(let i=0;i<=n;i++){
  const t=i/n,ce=cos(e),se=sin(e),arr=V(-c*se,ce,-s*se),g=tuerce*t*t,l=lado.clone().multiplyScalar(cos(g)).addScaledVector(arr,sin(g)),u=arr.multiplyScalar(cos(g)).addScaledVector(lado,-sin(g)),q=mez(uve,-.22,sv(t*1.15))
  const fuera=V(c,.55,s),lz=luz(t),centro=u.clone().multiplyScalar(.7).addScaledVector(fuera,.45).normalize(),f=[]
  f.push(L.v(p,centro,enPluma(t,0),lz*.92,tono,1.7*t*t))
  for(const k of [-1,1])f.push(L.v(p.clone().addScaledVector(l,k*ancho*cos(q)).addScaledVector(u,ancho*sin(q)),centro.clone().addScaledVector(l,k*.42).normalize(),enPluma(t,1),lz*1.04,tono,.25+1.9*t*t))
  filas.push(f)
  p.addScaledVector(V(c*ce,se,s*ce),largo/n);e-=cae*(.35+1.3*(t+.5/n))/n
 }
 for(let i=0;i<n;i++){const A=filas[i],B=filas[i+1];L.ix.push(A[0],B[0],A[1],A[1],B[0],B[1],A[0],A[2],B[0],A[2],B[2],B[0])}
}
const sv=u=>(u=clip(u),u*u*(3-2*u))
// Un abanico: pecíolo y media rueda plegada por el nervio, con los dedos de fuera vencidos.
function abanico(L,{x=0,y=0,z=0,r=.08,a,alza,cae=.35,tallo,radio,cabecea=.35,pliega=.42,rinde=.30,abre=1.06,cara=0,tono,luz,n=6,gordo=.017}){
 const c=cos(a),s=sin(a),lado=V(-s,0,c),p=V(x+c*r,y,z+s*r);let e=alza;const m=n>4?3:1,puntos=[p.clone()],lt=luz(.1)
 for(let i=0;i<m;i++){p.addScaledVector(V(c*cos(e),sin(e),s*cos(e)),tallo/m);e-=cae/m;puntos.push(p.clone())}
 if(gordo)for(let i=0;i<m;i++)for(const w of [lado,V(-c*sin(e),cos(e),-s*sin(e))]){
  const A=puntos[i],B=puntos[i+1],g0=gordo*(1.25-.5*i/m),g1=gordo*(1.25-.5*(i+1)/m),nn=V(c*.3,.9,s*.3),k=[L.v(A.clone().addScaledVector(w,-g0),nn,[.1,1.5],lt,tono,.6*i/m,0),L.v(A.clone().addScaledVector(w,g0),nn,[.1,1.5],lt,tono,.6*i/m,0),L.v(B.clone().addScaledVector(w,g1),nn,[.1,1.5],lt+.1,tono,.6*(i+1)/m,0),L.v(B.clone().addScaledVector(w,-g1),nn,[.1,1.5],lt+.1,tono,.6*(i+1)/m,0)]
  L.ix.push(k[0],k[1],k[2],k[0],k[2],k[3]);if(n<=4)break}
 e-=cabecea;const d=V(c*cos(e),sin(e),s*cos(e)),N=V(-c*sin(e),cos(e),-s*sin(e)),fuera=V(c,.6,s)
 const punto=(ro,t)=>{const q=t*abre,sa=sin(q),ca=cos(q),h=ro*radio;return p.clone().addScaledVector(d,h*ca-.06*radio).addScaledVector(lado,h*sa).addScaledVector(N,h*(pliega*abs(sa)*(1-.45*ro)-rinde*ro*ro*(.35+.75*sa*sa)))}
 const nor=t=>N.clone().multiplyScalar(.75).addScaledVector(fuera,.42).addScaledVector(lado,.38*sin(t)).normalize()
 const pie=L.v(punto(0,0),nor(0),enAbanico(cara,0,0),luz(.2),tono,.8),A=[],B=[]
 for(let j=0;j<=n;j++){const t=(j/n-.5)*PI;if(n>4)A.push(L.v(punto(.55,t),nor(t),enAbanico(cara,.55,t),luz(.6),tono,1.05));B.push(L.v(punto(1,t),nor(t),enAbanico(cara,1,t),luz(1),tono,1.7))}
 for(let j=0;j<n;j++)if(n>4)L.ix.push(pie,A[j],A[j+1],A[j],B[j],B[j+1],A[j],B[j+1],A[j+1]);else L.ix.push(pie,B[j],B[j+1])
}

// ── Las copas ── Todas con el cogollo en el origen.
function copaDatilera(cerca,{semilla=1,R=3,n=46,baja=-.35,ancho=.155}={}){
 const L=lienzo(),r=sorteo(semilla);if(!cerca)n=n*.5|0
 for(let i=0;i<n;i++){
  const k=i/(n-1),alza=mez(1.40,baja,pow(k,.80))+r(-.09,.09),largo=R*(.80+.24*sin(PI*min(1,k*1.35)))*r(.92,1.08)
  pluma(L,{y:mez(.30,-.20,k),r:mez(.03,.17,k),a:i*oro+r(-.12,.12),alza,cae:mez(.62,1.28,k)+r(-.12,.16),largo,ancho:ancho*R*(cerca?1:1.25),tono:r(),n:cerca?6:3,tuerce:r(-.5,.5)*k,luz:t=>.20+.62*t*(1-.42*k)+.24*(1-k)})
 }
 return L.cerrar()
}
function secaDatilera(cerca,semilla,R=3){
 const L=lienzo(),r=sorteo(semilla),n=cerca?8:4
 for(let i=0;i<n;i++)pluma(L,{y:-.30,r:.17,a:i*oro*1.7+r(-.3,.3),alza:r(-.95,-.45),cae:r(.45,.85),largo:R*r(.62,.84),ancho:.095*R,tono:r(),n:cerca?4:2,uve:.95,tuerce:r(-.8,.8),luz:t=>.42+.3*t})
 return L.cerrar()
}
// Los racimos: unas varas arqueadas que acaban en un manojo de hilos con dátiles.
function racimos(cerca,semilla){
 const L=lienzo(),r=sorteo(semilla)
 for(let i=0;i<(cerca?5:3);i++){
  const a=i*tau/5+r(-.25,.25)
  for(let j=0;j<(cerca?4:2);j++)pluma(L,{y:-.05,r:.14,a:a+(j-1.5)*.16,alza:.62+.1*j,cae:2.35+r(-.1,.2),largo:1.15+.1*j,ancho:.085,tono:r(),n:cerca?5:3,uve:.3,tuerce:j,luz:t=>.45+.5*t})
 }
 return L.cerrar()
}
function copaWashingtonia(cerca,semilla){
 const L=lienzo(),r=sorteo(semilla),n=cerca?38:16
 for(let i=0;i<n;i++){
  const k=i/(n-1)
  abanico(L,{y:mez(.34,-.22,k),r:mez(.03,.15,k),a:i*oro+r(-.15,.15),alza:mez(1.42,-.70,pow(k,.86))+r(-.1,.1),cae:mez(.12,.50,k),tallo:mez(.60,1.00,sin(PI*min(1,k*1.4)))*r(.9,1.1),radio:mez(.54,.80,sin(PI*min(1,.15+k)))*r(.92,1.08)*(cerca?1:1.22),cabecea:mez(0,.72,k)+r(-.15,.15),rinde:mez(.34,.95,k)*r(.85,1.15),pliega:.52,cara:k>.24?1:0,tono:r(),n:cerca?6:3,luz:t=>.16+.46*t*(1-.40*k)+.30*(1-k)})
 }
 return L.cerrar()
}
// El faldón: las hojas muertas cuelgan pegadas al fuste, unas sobre otras.
function faldon(cerca,semilla,largo,n){
 const L=lienzo(),r=sorteo(semilla);if(!cerca)n=n*.45|0
 for(let i=0;i<n;i++){
  const k=i/(n-1),y=-.28-largo*.78*(1-k),vuela=mez(.10,.52,pow(k,1.6))
  abanico(L,{y:y+.30,r:.13,a:i*oro+r(-.3,.3),alza:mez(-1.05,-.30,k*k)+r(-.16,.16),cae:mez(.35,.95,k),tallo:mez(.22,.50,k)*r(.85,1.15),radio:r(.52,.72)*(cerca?1:1.3),cabecea:mez(.12,.30,k)+vuela*.1,pliega:.72,rinde:.25,abre:.86,cara:1,tono:r(),gordo:0,n:cerca?4:3,luz:t=>.24+.42*t*(.55+.45*k)+.22*k+r(-.08,.08)})
 }
 return L.cerrar()
}
// La palma corta de la piscina: pocos abanicos, grandes y tiesos, y un par ya vencidos.
function copaAbanico(cerca,semilla){
 const L=lienzo(),r=sorteo(semilla),n=cerca?21:10
 for(let i=0;i<n;i++){
  const k=i/(n-1),vencida=k>.86
  abanico(L,{y:mez(.24,-.12,k),r:mez(.03,.13,k),a:i*oro+r(-.16,.16),alza:(vencida?-.35:mez(1.44,.06,pow(k,1.05)))+r(-.1,.1),cae:vencida?.8:mez(.06,.34,k),tallo:mez(.46,.78,sin(PI*min(1,k*1.25)))*r(.9,1.1),radio:mez(.60,.74,sin(PI*min(1,.2+k)))*r(.92,1.08)*(cerca?1:1.2),cabecea:mez(-.12,.40,k)+r(-.14,.14),pliega:.56,rinde:mez(.05,.36,k),abre:1.12,cara:0,tono:r(),n:cerca?6:3,gordo:.013,luz:t=>.18+.50*t*(1-.30*k)+.28*(1-k)})
 }
 return L.cerrar()
}
// Palmito: varios pies de distinta altura, cada uno con su bola de abanicos tiesos.
const PIES=[[0,.02,.92,1.04],[.46,.30,.52,.86],[-.42,.34,.40,.84],[.10,-.50,.24,.78]]
function copaPalmito(cerca,semilla){
 const L=lienzo(),r=sorteo(semilla)
 for(const [x,z,y,s] of PIES){
  const n=cerca?21:9
  for(let i=0;i<n;i++){
   const k=i/(n-1),aqui=clip((y-.2)/.8)
   abanico(L,{x,y:y+mez(.16,-.06,k),z,r:mez(.02,.09,k),a:i*oro+x*5,alza:mez(1.40,mez(.10,-.42,aqui),pow(k,.9))+r(-.12,.12),cae:.22,tallo:mez(.40,.62,k)*s*r(.88,1.12),radio:.40*s*r(.90,1.12)*(cerca?1:1.25),cabecea:mez(-.10,.40,k)+r(-.18,.18),pliega:.50,rinde:mez(.02,.24,k),abre:1.10,cara:0,tono:r(),n:cerca?6:3,gordo:.011,luz:t=>.14+.50*t*(1-.35*k)+.22*(1-k)+.16*aqui})
  }
 }
 return L.cerrar()
}

// ── Los troncos ── uv.x por debajo de cero le dice a la corteza que es una palmera: [-2,-1] fuste, [-4,-3] tacón.
function lenaPalma(){
 const pos=[],nor=[],uv=[],ix=[],v=(p,n,s,t)=>{pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);uv.push(s,t);return pos.length/3-1}
 const cerrar=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
 return {v,ix,cerrar}
}
// Cuánto se aparta el fuste de la vertical a `d` metros por debajo del cogollo.
const curva=d=>[.16*sin(d*.42)+.020*d*sin(d*.21),.13*sin(d*.33+.5)-.13*sin(.5)]
function tubo(L,{largo,radio,lados,pasos,x=0,z=0,tuerce=true}){
 let antes=-1
 for(let i=0;i<=pasos;i++){
  const d=largo*i/pasos,[cx,cz]=tuerce?curva(d):[0,0],r=radio(d);let fila=-1
  for(let l=0;l<=lados;l++){const a=l/lados*tau,n=V(cos(a),.06,sin(a)).normalize(),k=L.v(V(x+cx+cos(a)*r,-d,z+cz+sin(a)*r),n,-1-l/lados,d);if(!l)fila=k}
  if(antes>=0)for(let l=0;l<lados;l++){const a=antes+l,b=fila+l;L.ix.push(a,a+1,b,a+1,b+1,b)}
  antes=fila
 }
}
// Los tacones: la base de cada hoja cortada, en espiral y montando sobre la de abajo.
function tacones(L,{desde=0,hasta,radio,paso,cuantos,vuelo,alto,x=0,z=0,tuerce=true,r}){
 for(let d=desde,f=0;d<hasta;d+=paso,f++)for(let j=0;j<cuantos;j++){
  const y=d+paso*(j/cuantos)+r(-.012,.012),a=(j+f*.5)/cuantos*tau+f*.11+r(-.05,.05),[cx,cz]=tuerce?curva(y):[0,0],R=radio(y),m=PI/cuantos*1.02,sale=vuelo*r(.8,1.25)*(1+.8*clip(1-y/.7)),h=alto*r(.9,1.15)
  const P=(g,q,dy)=>V(x+cx+cos(a+g)*q,-y+dy,z+cz+sin(a+g)*q),n=V(cos(a),.12,sin(a)).normalize(),na=V(cos(a)*.5,.85,sin(a)*.5).normalize(),lz=g=>V(cos(a+g*1.5),.05,sin(a+g*1.5)).normalize()
  const b0=L.v(P(-m,R*.985,-h*.55),lz(-m),-3,0),b1=L.v(P(0,R*1.0,-h*.95),n,-3.5,0),b2=L.v(P(m,R*.985,-h*.55),lz(m),-4,0)
  const c0=L.v(P(-m*.72,R+sale*.72,h*.42),lz(-m),-3,1),c1=L.v(P(0,R+sale,h*.36),n,-3.5,1),c2=L.v(P(m*.72,R+sale*.72,h*.42),lz(m),-4,1)
  L.ix.push(b0,c0,b1,b1,c0,c1,b1,c1,b2,b2,c1,c2)
  const t0=L.v(P(-m*.72,R+sale*.72,h*.42),na,-3,2),t1=L.v(P(0,R+sale,h*.36),na,-3.5,2),t2=L.v(P(m*.72,R+sale*.72,h*.42),na,-4,2),t3=L.v(P(0,R*.96,h*.62),na,-3.5,3)
  L.ix.push(t0,t3,t1,t1,t3,t2)
 }
}
const radioD=d=>mez(.235,.205,sv(d/1.2))+.010*d,radioW=d=>mez(.185,.150,sv(d/.8))+.0135*d
const LARGO={corta:3.4,datilera:9.5,washingtonia:15.6}
function fusteDatilera(cerca,largo){
 const L=lenaPalma(),r=sorteo(41);tubo(L,{largo,radio:d=>radioD(d)*.98,lados:cerca?10:7,pasos:cerca?14:5})
 if(cerca)tacones(L,{hasta:largo,radio:radioD,paso:.215,cuantos:7,vuelo:.052,alto:.17,r});return L.cerrar()
}
function fusteWashingtonia(cerca){
 const L=lenaPalma(),r=sorteo(43);tubo(L,{largo:LARGO.washingtonia,radio:d=>radioW(d)*(cerca?1+.030*sin(d*23)*clip(1-d/9):1),lados:cerca?11:7,pasos:cerca?64:8})
 if(cerca)tacones(L,{hasta:.95,radio:radioW,paso:.15,cuantos:6,vuelo:.045,alto:.15,r});return L.cerrar()
}
const radioG=d=>mez(.150,.300,sv((d+.05)/.85))
function fusteGordo(cerca){
 const L=lenaPalma(),r=sorteo(53);tubo(L,{largo:1.7,radio:d=>radioG(d)*.95,lados:cerca?11:7,pasos:cerca?8:3,tuerce:false})
 if(cerca)tacones(L,{hasta:1.68,radio:radioG,paso:.125,cuantos:8,vuelo:.066,alto:.155,tuerce:false,r});return L.cerrar()
}
function piesPalmito(cerca){
 const L=lenaPalma(),r=sorteo(47)
 for(const [x,z,y] of PIES)tuboEn(L,{x,z,y,h:y+.32,cerca,r})
 return L.cerrar()
}
function tuboEn(L,{x,z,y,h,cerca,r}){
 const M=lenaPalma(),R=d=>.085+.018*d;tubo(M,{largo:h,radio:R,lados:cerca?8:5,pasos:cerca?4:2,tuerce:false});if(cerca)tacones(M,{hasta:h-.12,radio:R,paso:.105,cuantos:5,vuelo:.030,alto:.105,tuerce:false,r})
 const g=M.cerrar(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,base=[];for(let i=0;i<p.count;i++)base.push(L.v(V(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z),V(n.getX(i),n.getY(i),n.getZ(i)),u.getX(i),u.getY(i)));for(const i of g.index.array)L.ix.push(base[i]);g.dispose()
}

export function plantarPalmeras(geo){
 const pon=(n,f)=>{geo[n]=f(true);geo[n].userData.lejos=f(false)}
 pon('madera.p_datilera',c=>fusteDatilera(c,LARGO.datilera));pon('madera.p_corta',c=>fusteDatilera(c,LARGO.corta));pon('madera.p_washingtonia',fusteWashingtonia);pon('madera.p_palmito',piesPalmito);pon('madera.p_gorda',fusteGordo)
 pon('copa.p_datilera',c=>copaDatilera(c,{semilla:211}));pon('copa.p_joven',c=>copaDatilera(c,{semilla:223,n:32,baja:.34,ancho:.17}));pon('copa.p_datileraSeca',c=>secaDatilera(c,227));pon('copa.p_datiles',c=>racimos(c,229))
 pon('copa.p_washingtonia',c=>copaWashingtonia(c,233));pon('copa.p_faldon',c=>faldon(c,239,2.3,64));pon('copa.p_faldonCorto',c=>faldon(c,241,.95,30));pon('copa.p_palmito',c=>copaPalmito(c,251));pon('copa.p_abanico',c=>copaAbanico(c,263))
}
// Las piezas de una palmera: `alto`, del suelo al cogollo; `s`, el tamaño de la copa; `inclina`: [dx,dz] del cogollo.
const TONOS={datilera:['#4f6d3c','#577542','#4a673a'],washingtonia:['#5f7c3f','#688441','#58743b'],palmito:['#5b7a41','#64834a','#547239'],abanico:['#6b8a40','#739244','#64823c']}
const PARDOS=['#a5865a','#9c7e55'],FUSTES={washingtonia:['#94836d','#8b7a66','#9b8a73'],datilera:['#80624a','#775a42'],corta:['#7d6650','#735d49']}
export function palmera({x,y=0,z,alto=0,clase='datilera',s=1,a=0,n=0,inclina,faldas=1,frutos,gordo=1}){
 const L=[],de=l=>l[n%l.length],verde=de(TONOS[clase]||TONOS.datilera)
 if(clase==='palmito')return [{g:'madera.p_palmito',x,y,z,w:s,h:s,a,c:'#6d5238'},{g:'copa.p_palmito',x,y,z,w:s,h:s,a,c:verde}]
 if(clase==='abanico'||clase==='joven')return [
  {g:'madera.p_gorda',x,y:y+alto,z,w:gordo,h:max(gordo,(alto+.14)/1.55),a,c:de(FUSTES.corta)},
  {g:clase==='joven'?'copa.p_joven':'copa.p_abanico',x,y:y+alto,z,w:s,h:s,a,c:verde}]
 // El pie del fuste cae justo donde se plantó, sea cual sea su curva.
 const w=clase==='washingtonia',k=w?mez(.86,1,clip(alto/6)):.9*s+.1,[dx,dz]=curva(alto/k),c=cos(a),q=sin(a)
 let cx=x-(dx*c+dz*q)*k,cz=z-(-dx*q+dz*c)*k,vuelco={}
 if(inclina){cx+=inclina[0];cz+=inclina[1];vuelco={px:x,py:y,pz:z}}
 const pon=(g,w,c,q)=>L.push({g,x:cx,y:y+alto,z:cz,w,h:w,a,c,...q})
 pon(w?'madera.p_washingtonia':alto/k<LARGO.corta-.2?'madera.p_corta':'madera.p_datilera',k,de(FUSTES[clase]),vuelco)
 pon(w?'copa.p_washingtonia':'copa.p_datilera',s,verde)
 if(!w)pon('copa.p_datileraSeca',s,'#a3865c');else if(faldas)pon(faldas>1?'copa.p_faldon':'copa.p_faldonCorto',s,de(PARDOS))
 if(frutos&&!w)pon('copa.p_datiles',s,'#d98a34')
 return L
}
