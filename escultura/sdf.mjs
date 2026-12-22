// Volúmenes por campo de distancia y su paso a malla. Todo se esculpe en
// metros, con las uniones fundidas, así que no hay piezas encajadas a la vista.
export const {sin,cos,min,max,abs,sqrt,hypot,PI,exp,floor,sign,atan2,acos}=Math
export const TAU=2*PI
export const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v
export const mez=(a,b,t)=>a+(b-a)*t
export const paso=(a,b,v)=>{const t=lim((v-a)/(b-a));return t*t*(3-2*t)}
export const camp=(x,w)=>exp(-(x*x)/(w*w))
const H=(x,y,z)=>sqrt(x*x+y*y+z*z)

// Uniones, restas e intersecciones suaves.
export const smin=(a,b,k)=>{if(k<=0)return min(a,b);const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
export const smax=(a,b,k)=>-smin(-a,-b,k)
export const une=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++)d=smin(d,f[i](x,y,z),k);return d}
export const quita=(k,a,...f)=>(x,y,z)=>{let d=a(x,y,z);for(const g of f)d=smax(d,-g(x,y,z),k);return d}
export const corta=(k,a,...f)=>(x,y,z)=>{let d=a(x,y,z);for(const g of f)d=smax(d,g(x,y,z),k);return d}
export const infla=(a,r)=>(x,y,z)=>a(x,y,z)-r
export const cascara=(a,t)=>(x,y,z)=>abs(a(x,y,z)+t*.5)-t*.5

// Primitivas.
export const bola=(cx,cy,cz,r)=>(x,y,z)=>H(x-cx,y-cy,z-cz)-r
export const huevo=(cx,cy,cz,a,b,c)=>(x,y,z)=>{
 x-=cx;y-=cy;z-=cz
 const k0=H(x/a,y/b,z/c),k1=H(x/(a*a),y/(b*b),z/(c*c))
 return k1<1e-9?-min(a,b,c):k0*(k0-1)/k1
}
export const caja=(cx,cy,cz,a,b,c,r=0)=>(x,y,z)=>{
 const u=abs(x-cx)-a+r,v=abs(y-cy)-b+r,w=abs(z-cz)-c+r
 return H(max(u,0),max(v,0),max(w,0))+min(max(u,v,w),0)-r
}
// Cono redondeado entre dos puntos.
export function hueso(a,b,ra,rb=ra){
 const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l2=bx*bx+by*by+bz*bz,rr=ra-rb,a2=l2-rr*rr,il2=1/l2
 return (x,y,z)=>{
  const px=x-a[0],py=y-a[1],pz=z-a[2],yy=px*bx+py*by+pz*bz,zz=yy-l2
  const ux=px*l2-bx*yy,uy=py*l2-by*yy,uz=pz*l2-bz*yy
  const x2=ux*ux+uy*uy+uz*uz,y2=yy*yy*l2,z2=zz*zz*l2,k=sign(rr)*rr*rr*x2
  if(sign(zz)*a2*z2>k)return sqrt(x2+z2)*il2-rb
  if(sign(yy)*a2*y2<k)return sqrt(x2+y2)*il2-ra
  return (sqrt(x2*a2*il2)+yy*rr)*il2-ra
 }
}
// Tubo por una curva suave con radio variable. El aplanado va en el eje «plano».
export function tubo(puntos,radios,{n=26,cerrado=false}={}){
 const c=curva(puntos,cerrado),r=typeof radios==='number'?()=>radios:tabla(radios.map((v,i)=>[i/(radios.length-1),v]))
 const P=[];for(let i=0;i<=n;i++)P.push([...c(i/n),r(i/n)])
 let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of P)for(let k=0;k<3;k++){lo[k]=min(lo[k],p[k]-p[3]);hi[k]=max(hi[k],p[k]+p[3])}
 return (x,y,z)=>{
  // Lejos de su caja basta la distancia a la caja.
  const ex=max(lo[0]-x,0,x-hi[0]),ey=max(lo[1]-y,0,y-hi[1]),ez=max(lo[2]-z,0,z-hi[2]),e=H(ex,ey,ez)
  if(e>.05)return e
  let d=1e9
  for(let i=0;i<n;i++){
   const a=P[i],b=P[i+1],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
   const t=lim(((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/(ux*ux+uy*uy+uz*uz+1e-12))
   const q=H(x-a[0]-ux*t,y-a[1]-uy*t,z-a[2]-uz*t)-mez(a[3],b[3],t)
   if(q<d)d=q
  }
  return d
 }
}
// Catmull-Rom centrípeta sencilla, de 0 a 1.
export function curva(p,cerrado=false){
 const n=p.length,m=cerrado?n:n-1,g=i=>cerrado?p[((i%n)+n)%n]:p[lim(i,0,n-1)]
 return t=>{
  const u=lim(t,0,1)*m,i=min(m-1,floor(u)),f=u-i,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),o=[]
  for(let k=0;k<b.length;k++)o.push(.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))
  return o
 }
}
// Interpolación cúbica monótona de una lista [x, v…], en tabla.
export function tabla(filas,n=256){
 const X=filas.map(f=>f[0]),m=X.length,dim=filas[0].length-1,T=[]
 for(let k=0;k<dim;k++){
  const Y=filas.map(f=>f[k+1]),d=[],s=[]
  for(let i=0;i<m-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]))
  for(let i=0;i<m;i++)s.push(i===0?d[0]:i===m-1?d[m-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]))
  const o=new Float64Array(n+1)
  for(let j=0,i=0;j<=n;j++){
   const x=mez(X[0],X[m-1],j/n);while(i<m-2&&x>X[i+1])i++
   const h=X[i+1]-X[i],t=(x-X[i])/h,t2=t*t,t3=t2*t
   o[j]=(2*t3-3*t2+1)*Y[i]+(t3-2*t2+t)*h*s[i]+(3*t2-2*t3)*Y[i+1]+(t3-t2)*h*s[i+1]
  }
  T.push(o)
 }
 const x0=X[0],k=n/(X[m-1]-X[0])
 const lee=(o,x)=>{const u=lim((x-x0)*k,0,n),i=min(n-1,floor(u));return o[i]+(o[i+1]-o[i])*(u-i)}
 return dim===1?x=>lee(T[0],x):(x,i)=>lee(T[i],x)
}
// Cuerpo de secciones elípticas a lo largo de Y: [y, rx, rz, cx, cz].
// «cuadra» acerca la elipse a un rectángulo redondeado.
export function torneado(filas,{tapa=.01,cuadra=2}={}){
 const t=tabla(filas.map(f=>[f[0],f[1],f[2],f[3]||0,f[4]||0])),y0=filas[0][0],y1=filas.at(-1)[0]
 return (x,y,z)=>{
  const a=t(y,0),b=t(y,1),u=(x-t(y,2))/a,v=(z-t(y,3))/b
  let d
  if(cuadra===2){const k=sqrt(u*u+v*v),g=sqrt(u*u/(a*a)+v*v/(b*b));d=g<1e-9?-min(a,b):k*(k-1)/g}
  else{const A=abs(u),B=abs(v),q=cuadra,k=(A**q+B**q)**(1/q);if(k<1e-6)d=-min(a,b);else{const e=k**(1-q),g=hypot(e*A**(q-1)/a,e*B**(q-1)/b);d=(k-1)/g}}
  return smax(d,max(y0-y,y-y1),tapa)
 }
}
// Cambios de sistema: llevar una pieza modelada en local a su sitio.
export const mueve=(f,X,Y,Z)=>(x,y,z)=>f(x-X,y-Y,z-Z)
export const espejo=f=>(x,y,z)=>f(-x,y,z)
export function gira(f,[rx,ry,rz],[X,Y,Z]=[0,0,0]){
 const m=matriz(rx,ry,rz)
 return (x,y,z)=>{x-=X;y-=Y;z-=Z;return f(m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z)}
}
// Filas de la matriz de giro en orden XYZ, como en three.
export function matriz(rx,ry,rz){
 const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz)
 return [c*e,-c*f,d, a*f+b*e*d,a*e-b*f*d,-b*c, b*f-a*e*d,b*e+a*f*d,a*c]
}
export const aplica=(m,[x,y,z],[X,Y,Z]=[0,0,0])=>[m[0]*x+m[1]*y+m[2]*z+X,m[3]*x+m[4]*y+m[5]*z+Y,m[6]*x+m[7]*y+m[8]*z+Z]

export function gradiente(f,x,y,z,e=.0012){
 const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=H(a,b,c)||1
 return [a/l,b/l,c/l,l/(2*e)]
}

// Redes de superficie. Primero por bloques, para no evaluar el aire; después se
// relaja la malla sobre la propia superficie y queda pareja y sin escalones.
export function malla(f,[x0,y0,z0,x1,y1,z1],h,{relaja=7,aire=1.35}={}){
 const nx=Math.ceil((x1-x0)/h)+2,ny=Math.ceil((y1-y0)/h)+2,nz=Math.ceil((z1-z0)/h)+2
 const B=6,ix=(i,j,k)=>i+nx*(j+ny*k),D=new Float32Array(nx*ny*nz).fill(NaN),bloques=[]
 const radio=h*B*.5*1.7321*aire
 for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B){
  if(abs(f(x0+(i+B/2)*h,y0+(j+B/2)*h,z0+(k+B/2)*h))>radio)continue
  bloques.push([i,j,k])
  for(let c=k;c<=min(k+B,nz-1);c++)for(let b=j;b<=min(j+B,ny-1);b++)for(let a=i;a<=min(i+B,nx-1);a++){
   const q=ix(a,b,c);if(D[q]!==D[q])D[q]=f(x0+a*h,y0+b*h,z0+c*h)
  }
 }
 const celda=new Int32Array(nx*ny*nz).fill(-1),P=[],esq=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]]
 const ar=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],v=new Float64Array(8)
 for(const [bi,bj,bk] of bloques)for(let k=bk;k<min(bk+B,nz-1);k++)for(let j=bj;j<min(bj+B,ny-1);j++)for(let i=bi;i<min(bi+B,nx-1);i++){
  let m=0,ok=true
  for(let e=0;e<8;e++){v[e]=D[ix(i+esq[e][0],j+esq[e][1],k+esq[e][2])];if(v[e]!==v[e])ok=false;if(v[e]<0)m|=1<<e}
  if(!ok||m===0||m===255)continue
  let sx=0,sy=0,sz=0,n=0
  for(const [a,b] of ar)if((v[a]<0)!==(v[b]<0)){
   const t=v[a]/(v[a]-v[b]),p=esq[a],q=esq[b]
   sx+=p[0]+(q[0]-p[0])*t;sy+=p[1]+(q[1]-p[1])*t;sz+=p[2]+(q[2]-p[2])*t;n++
  }
  celda[ix(i,j,k)]=P.length/3;P.push(x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h)
 }
 const Q=[],cara=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?Q.push(a,b,c,d):Q.push(d,c,b,a)}
 for(const [bi,bj,bk] of bloques)for(let k=max(1,bk);k<min(bk+B,nz-1);k++)for(let j=max(1,bj);j<min(bj+B,ny-1);j++)for(let i=max(1,bi);i<min(bi+B,nx-1);i++){
  const d=D[ix(i,j,k)];if(d!==d)continue
  const a=D[ix(i+1,j,k)],b=D[ix(i,j+1,k)],c=D[ix(i,j,k+1)],C=(u,w,q)=>celda[ix(u,w,q)]
  if(a===a&&(d<0)!==(a<0))cara(C(i,j-1,k-1),C(i,j,k-1),C(i,j,k),C(i,j-1,k),d<0)
  if(b===b&&(d<0)!==(b<0))cara(C(i-1,j,k-1),C(i-1,j,k),C(i,j,k),C(i,j,k-1),d<0)
  if(c===c&&(d<0)!==(c<0))cara(C(i-1,j-1,k),C(i,j-1,k),C(i,j,k),C(i-1,j,k),d<0)
 }
 const n=P.length/3,S=new Float64Array(P.length),K=new Uint16Array(n)
 let p=Float64Array.from(P)
 const pega=()=>{for(let i=0;i<n;i++){const o=i*3;for(let r=0;r<2;r++){const d=f(p[o],p[o+1],p[o+2]);if(abs(d)<2e-5)break
   const g=gradiente(f,p[o],p[o+1],p[o+2],h*.2),s=lim(d/max(.35,g[3]),-h*.7,h*.7);p[o]-=g[0]*s;p[o+1]-=g[1]*s;p[o+2]-=g[2]*s}}}
 for(let r=0;r<relaja;r++){
  S.fill(0);K.fill(0)
  for(let q=0;q<Q.length;q+=4)for(let e=0;e<4;e++){const a=Q[q+e]*3,b=Q[q+(e+1)%4]*3;S[a]+=p[b];S[a+1]+=p[b+1];S[a+2]+=p[b+2];S[b]+=p[a];S[b+1]+=p[a+1];S[b+2]+=p[a+2];K[a/3]++;K[b/3]++}
  for(let i=0;i<n;i++)if(K[i]){const o=i*3;for(let e=0;e<3;e++)p[o+e]+=.62*(S[o+e]/K[i]-p[o+e])}
  pega()
 }
 const I=[]
 for(let q=0;q<Q.length;q+=4){
  const [a,b,c,d]=[Q[q],Q[q+1],Q[q+2],Q[q+3]],l=(u,w)=>(p[u*3]-p[w*3])**2+(p[u*3+1]-p[w*3+1])**2+(p[u*3+2]-p[w*3+2])**2
  l(a,c)<l(b,d)?I.push(a,b,c,a,c,d):I.push(a,b,d,b,c,d)
 }
 const N=new Float64Array(p.length)
 for(let i=0;i<n;i++){const g=gradiente(f,p[i*3],p[i*3+1],p[i*3+2]);N[i*3]=g[0];N[i*3+1]=g[1];N[i*3+2]=g[2]}
 return {p:Array.from(p),n:Array.from(N),i:I}
}

// Quitar lo que queda enterrado en otras piezas.
export function poda(m,dentro,margen=.004){
 const v=[];for(let i=0;i<m.p.length;i+=3)v.push(dentro(m.p[i],m.p[i+1],m.p[i+2])<-margen)
 const I=[];for(let i=0;i<m.i.length;i+=3)if(!(v[m.i[i]]&&v[m.i[i+1]]&&v[m.i[i+2]]))I.push(m.i[i],m.i[i+1],m.i[i+2])
 return compacta({...m,i:I})
}
export function compacta(m){
 const r=new Map(),o={i:[]},campos=Object.keys(m).filter(k=>k!=='i'),n=m.p.length/3
 for(const k of campos)o[k]=[]
 for(const a of m.i){
  if(!r.has(a)){r.set(a,r.size);for(const k of campos){const w=m[k].length/n;for(let e=0;e<w;e++)o[k].push(m[k][a*w+e])}}
  o.i.push(r.get(a))
 }
 return o
}

// Luz que llega a cada punto: conos cortos sobre el propio campo.
const conos=(()=>{const o=[],N=26;for(let i=0;i<N;i++){const y=(i+.5)/N,a=i*2.399963,r=sqrt(1-y*y);o.push([r*cos(a),y,r*sin(a),y])}return o})()
export function sombra(m,escena,{largo=.17,fuerza=1}={}){
 const o=[]
 for(let i=0;i<m.p.length;i+=3){
  const n=[m.n[i],m.n[i+1],m.n[i+2]],t=abs(n[1])<.9?[0,1,0]:[1,0,0]
  let u=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]];const l=H(...u);u=u.map(v=>v/l)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
  let suma=0,peso=0
  for(const [a,b,c,k] of conos){
   const dx=u[0]*a+n[0]*b+w[0]*c,dy=u[1]*a+n[1]*b+w[1]*c,dz=u[2]*a+n[2]*b+w[2]*c
   let v=1,s=.006
   for(let r=0;r<9&&s<largo;r++){
    const d=escena(m.p[i]+n[0]*.002+dx*s,m.p[i+1]+n[1]*.002+dy*s,m.p[i+2]+n[2]*.002+dz*s)
    v=min(v,lim(.5+d/(s*.55),0,1));if(v<=0)break
    s+=max(.007,d*.9)
   }
   suma+=v*k;peso+=k
  }
  o.push(lim(1-(1-suma/peso)*fuerza))
 }
 return o
}
