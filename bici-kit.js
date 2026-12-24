// Taller de la bici: tubos que cambian de grosor, piezas torneadas, chapas con canto y goma.
// Cada vértice sabe de qué está hecho (`tipo`, ver bici-tela.js), por dónde va en su pieza (u, v) y cuánto queda
// tapado por lo que tiene alrededor. Las medidas son metros; la bici mira hacia +Z y su izquierda es +X.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI,max,min,abs,hypot,ceil,floor,round}=Math,tau=2*PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// Los quince rayos de oclusión son iguales para todos los vértices.
const rayos=[]
for(const [f,L] of [[.92,.030],[.80,.052],[.72,.085]])for(let j=0;j<5;j++){
 const an=j*tau/5+f*3
 rayos.push({f,L,g:Math.sqrt(1-f*f)*(j?1:0),c:cos(an),s:sin(an)})
}
export function crearKit(q=1){
 const P=[],N=[],C=[],D=[],I=[],tinte=new T.Color(),extra=[],a=V(),b=V(),c=V()
 let tipo=0,rgb=[1,1,1],M=null,MN=null
 const caras=n=>max(3,round(n*q)),pasos=n=>max(2,round(n*(.45+.55*q)))
 function pon(p,n,u,v){
  if(M){a.set(p[0],p[1],p[2]).applyMatrix4(M);b.set(n[0],n[1],n[2]).applyMatrix3(MN).normalize();P.push(a.x,a.y,a.z);N.push(b.x,b.y,b.z)}else{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2])}
  C.push(...rgb);D.push(tipo,u,v,1)
 }
 // Todo lo que se dibuje dentro lleva este material y este color.
 function de(t,color,f){const x=tipo,y=rgb;tipo=t;tinte.set(color??0xffffff);rgb=[tinte.r,tinte.g,tinte.b];f();tipo=x;rgb=y}
 // …y dentro de esto, movido de sitio.
 function en(m,f){const x=M,y=MN;M=x?x.clone().multiply(m):m.clone();MN=new T.Matrix3().getNormalMatrix(M);f();M=x;MN=y}
 const puesto=(x,y,z,rx=0,ry=0,rz=0,e=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),typeof e==='number'?V(e,e,e):V(...e))
 // Rejilla de ni×nj tramos. Si una dirección se cierra, la última fila repite la primera, solo por las coordenadas.
 function rejilla(ni,nj,punto,{cierraI=false,cierraJ=false,uv=(i,j)=>[i/ni,j/nj],reves=false}={}){
  const F=[],off=P.length/3;for(let i=0;i<=ni;i++){F.push([]);for(let j=0;j<=nj;j++)F[i].push(punto(cierraI&&i===ni?0:i,cierraJ&&j===nj?0:j,i,j))}
  const sig=(k,n,cierra,d)=>cierra?((k+d)%n+n)%n:max(0,min(n,k+d)),s=reves?-1:1
  for(let i=0;i<=ni;i++)for(let j=0;j<=nj;j++){
   const p=F[i][j],i0=F[sig(i,ni,cierraI,-1)][j],i1=F[sig(i,ni,cierraI,1)][j],j0=F[i][sig(j,nj,cierraJ,-1)],j1=F[i][sig(j,nj,cierraJ,1)]
   a.set(i1[0]-i0[0],i1[1]-i0[1],i1[2]-i0[2]);b.set(j1[0]-j0[0],j1[1]-j0[1],j1[2]-j0[2]);c.crossVectors(a,b).multiplyScalar(s)
   if(c.lengthSq()<1e-16)c.set(0,1,0);c.normalize();const w=uv(i,j);pon(p,[c.x,c.y,c.z],w[0],w[1])
  }
  for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){const k=off+i*(nj+1)+j,l=k+nj+1;if(reves)I.push(k,k+1,l,k+1,l+1,l);else I.push(k,l,k+1,k+1,l,l+1)}
 }
 // Un tubo por los puntos [x,y,z,radio]. `ancho` aplasta la sección en el sentido de `ref`; `onda(u,v)` la modela.
 function tubo(ruta,{n=10,m,tapa=[1,1],ancho=1,ref=[1,0,0],suave=true,onda,uv,u0=0}={}){
  const pts=ruta.map(p=>V(p[0],p[1],p[2])),curva=pts.length>2&&suave?new T.CatmullRomCurve3(pts,false,'centripetal'):null,K=pts.length-1,S=[],ra=t=>{const x=min(K-1e-6,max(0,t*K)),i=floor(x),f=x-i,w=f*f*(3-2*f);return ruta[i][3]+(ruta[i+1][3]-ruta[i][3])*w}
  let largo=0;for(let i=0;i<K;i++)largo+=pts[i].distanceTo(pts[i+1])
  m=pasos(m??(curva?max(K*3,ceil(largo/.034)):1));n=caras(n);if(!curva&&K>1)m=K
  const pun=t=>{if(curva)return curva.getPoint(t);const x=min(K-1e-6,t*K),i=floor(x);return pts[i].clone().lerp(pts[i+1],x-i)}
  for(let i=0;i<=m;i++)S.push({p:pun(i/m),r:ra(i/m)})
  for(let i=0;i<=m;i++)S[i].t=S[min(m,i+1)].p.clone().sub(S[max(0,i-1)].p).normalize()
  const puntas=[],T0=S[0].t,T1=S[m].t,red=3
  if(tapa[0])for(let k=red;k>0;k--){const w=k/red*PI/2;puntas.push({p:S[0].p.clone().addScaledVector(T0,-S[0].r*tapa[0]*sin(w)),r:S[0].r*max(.02,cos(w)),t:T0})}
  puntas.push(...S)
  if(tapa[1])for(let k=1;k<=red;k++){const w=k/red*PI/2;puntas.push({p:S[m].p.clone().addScaledVector(T1,S[m].r*tapa[1]*sin(w)),r:S[m].r*max(.02,cos(w)),t:T1})}
  const lado=V(...ref);if(abs(lado.dot(puntas[0].t))>.96)lado.set(0,1,0)
  let u=u0;const marco=puntas.map((s,i)=>{lado.addScaledVector(s.t,-lado.dot(s.t)).normalize();if(i)u+=s.p.distanceTo(puntas[i-1].p);return {x:lado.clone(),y:V().crossVectors(s.t,lado),u}})
  rejilla(puntas.length-1,n,(i,j)=>{const s=puntas[i],w=marco[i],an=j/n*tau,r=s.r*(onda?1+onda(w.u,j/n):1),x=sin(an)*r*ancho,y=cos(an)*r;return [s.p.x+w.x.x*x+w.y.x*y,s.p.y+w.x.y*x+w.y.y*y,s.p.z+w.x.z*x+w.y.z*y]},{cierraJ:true,uv:uv?(i,j)=>uv(marco[i].u,j/n):(i,j)=>[marco[i].u,j/n]})
  return u
 }
 // Torneado: perfil [radio, altura] de abajo arriba, sobre el eje `eje` que pasa por `en`.
 function torno(perfil,{n=24,centro=[0,0,0],eje=[0,1,0],estria}={}){
  n=caras(n);const Q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(...eje).normalize()),o=V(...centro),w=V();let u=0;const U=perfil.map((p,i)=>i?u+=hypot(p[0]-perfil[i-1][0],p[1]-perfil[i-1][1]):0)
  rejilla(perfil.length-1,n,(i,j)=>{const an=j/n*tau,r=perfil[i][0]*(estria?1+estria(an,i):1);w.set(r*sin(an),perfil[i][1],r*cos(an)).applyQuaternion(Q).add(o);return [w.x,w.y,w.z]},{cierraJ:true,uv:(i,j)=>[U[i],j/n],reves:true})
 }
 // Cualquier geometría de three, tal cual.
 function sumar(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,uv){
  if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);const {position:p,normal:n,uv:t}=g.attributes,off=P.length/3
  for(let i=0;i<p.count;i++){const w=uv?uv(p.getX(i),p.getY(i),p.getZ(i)):[t?.getX(i)||0,t?.getY(i)||0];pon([p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],w[0],w[1])}
  const ix=g.index;for(let i=0;i<(ix?.count??p.count);i++)I.push(off+(ix?ix.getX(i):i));g.dispose()
 }
 const caja=(x,y,z,w,h,l,r=.004,rx=0,ry=0,rz=0,uv)=>sumar(new RoundedBoxGeometry(w,h,l,q>.7?2:1,min(r,w/2-1e-4,h/2-1e-4,l/2-1e-4)),x,y,z,rx,ry,rz,uv)
 const bola=(x,y,z,rx,ry=rx,rz=rx,n=14)=>sumar(new T.SphereGeometry(1,caras(n),max(5,caras(n*.6))).scale(rx,ry,rz),x,y,z)
 // Una chapa recortada: `borde` son puntos [a,b]; `lleva(a,b,h)` los pone en el espacio, con h el saliente.
 function placa(borde,{grosor=.008,bisel=.004,fuera=0,lleva,uv=(x,y)=>[x,y],curva=5,dorso=true}){
  let L=borde;if(curva){const k=new T.CatmullRomCurve3(borde.map(p=>V(p[0],p[1],0)),true,'centripetal'),n=pasos(borde.length*curva);L=Array.from({length:n},(_,i)=>{const p=k.getPoint(i/n);return [p.x,p.y]})}
  if(T.ShapeUtils.area(L.map(p=>new T.Vector2(...p)))<0)L=L.slice().reverse()
  const n=L.length,dentro=d=>L.map((p,i)=>{const s=L[(i+1)%n],e=L[(i+n-1)%n],x=s[0]-e[0],y=s[1]-e[1],l=hypot(x,y)||1;return [p[0]-y/l*d,p[1]+x/l*d]})
  if(fuera)L=dentro(-fuera)
  const filas=[[0,-grosor/2],[0,grosor/2-bisel],[bisel*.3,grosor/2-bisel*.3],[bisel,grosor/2]].map(([d,h])=>[dentro(d),h])
  const o=lleva(0,0,0),e=[lleva(1,0,0),lleva(0,1,0),lleva(0,0,1)].map(p=>V(p[0]-o[0],p[1]-o[1],p[2]-o[2])),diestra=V().crossVectors(e[0],e[1]).dot(e[2])>0
  rejilla(filas.length-1,n,(i,j)=>lleva(...filas[i][0][j],filas[i][1]),{cierraJ:true,uv:(i,j)=>uv(...filas[i][0][j%n]),reves:diestra})
  const cara=(pts,h,s)=>{const off=P.length/3,q0=lleva(0,0,0),q1=lleva(0,0,s),nn=V(q1[0]-q0[0],q1[1]-q0[1],q1[2]-q0[2]).normalize(),t=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]);for(const p of pts)pon(lleva(p[0],p[1],h),[nn.x,nn.y,nn.z],...uv(...p));for(const [x,y,z] of t){
   const A=lleva(...pts[x],h),B=lleva(...pts[y],h),Z=lleva(...pts[z],h);a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);b.set(Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]);if(c.crossVectors(a,b).dot(nn)>0)I.push(off+x,off+y,off+z);else I.push(off+x,off+z,off+y)}}
  cara(filas[3][0],grosor/2,1);if(dorso)cara(filas[0][0],-grosor/2,-1)
 }
 // Lo que hace sombra sin ser de la pieza (la rueda bajo el guardabarros, por ejemplo).
 const tapa=(x,y,z)=>extra.push(x,y,z)
 const tapaAro=(x,y,z,R,ancho)=>{for(let i=0;i<48;i++)for(const s of [-1,0,1])tapa(x+s*ancho,y+R*cos(i/48*tau),z+R*sin(i/48*tau))}
 // Cuánto cielo ve cada punto: se cuenta la materia que hay cerca, hacia donde mira.
 function sombrear(fuerza=1){
  // Solo importa si una celda está ocupada. Las piezas de la bici caben
  // en una tabla local. Las estacas repartidas por el camping usan el
  // índice disperso de siempre. Mantener el origen de la cuadrícula global.
  const h=.017
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(const puntos of [P,extra])for(let i=0;i<puntos.length;i+=3){
   const x=puntos[i],y=puntos[i+1],z=puntos[i+2]
   x0=min(x0,x);y0=min(y0,y);z0=min(z0,z)
   x1=max(x1,x);y1=max(y1,y);z1=max(z1,z)
  }
  if(!P.length)return
  x0=floor(x0/h);y0=floor(y0/h);z0=floor(z0/h)
  const nx=floor(x1/h)-x0+1,ny=floor(y1/h)-y0+1,nz=floor(z1/h)-z0+1
  const total=nx*ny*nz,tabla=total<=1048576?new Uint8Array(total):null,mapa=tabla?null:new Set()
  function k(x,y,z){
   const i=floor(x/h)-x0,j=floor(y/h)-y0,l=floor(z/h)-z0
   if(!tabla)return i+j*512+l*262144
   if(i<0||i>=nx||j<0||j>=ny||l<0||l>=nz)return -1
   return i+nx*(j+ny*l)
  }
  function mete(x,y,z){
   const c=k(x,y,z)
   if(tabla)tabla[c]=1
   else mapa.add(c)
  }
  for(let i=0;i<P.length;i+=3)mete(P[i],P[i+1],P[i+2]);for(let i=0;i<extra.length;i+=3)mete(extra[i],extra[i+1],extra[i+2])
  for(let i=0;i<I.length;i+=3){const A=I[i]*3,B=I[i+1]*3,Z=I[i+2]*3;mete((P[A]+P[B]+P[Z])/3,(P[A+1]+P[B+1]+P[Z+1])/3,(P[A+2]+P[B+2]+P[Z+2])/3)}
  const t1=V(),t2=V(),n=V();for(let i=0;i<P.length/3;i++){
   n.set(N[i*3],N[i*3+1],N[i*3+2]);t1.set(abs(n.y)<.9?0:1,abs(n.y)<.9?1:0,0).cross(n).normalize();t2.crossVectors(n,t1);let o=0
   for(let j=0;j<rayos.length;j++){
    const {f,L,g,c,s}=rayos[j],x=P[i*3]+L*(n.x*f+g*(t1.x*c+t2.x*s)),y=P[i*3+1]+L*(n.y*f+g*(t1.y*c+t2.y*s)),z=P[i*3+2]+L*(n.z*f+g*(t1.z*c+t2.z*s))
    const celda=k(x,y,z)
    if(tabla?celda>=0&&tabla[celda]:mapa.has(celda))o++
   }
   D[i*4+3]=max(.12,1-fuerza*1.25*o/rayos.length)*(.86+.14*n.y)
  }
 }
 function geometria({sombra=1}={}){
  if(sombra)sombrear(sombra);const g=new T.BufferGeometry();for(const [n,v,k] of [['position',P,3],['normal',N,3],['color',C,3],['aTela',D,4]])g.setAttribute(n,new T.Float32BufferAttribute(v,k));g.setIndex(I);return g
 }
 return {q,de,en,puesto,rejilla,tubo,torno,sumar,caja,bola,placa,tapa,tapaAro,geometria,caras,pasos,get triangulos(){return I.length/3}}
}
