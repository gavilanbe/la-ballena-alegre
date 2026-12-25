// La masa. Un cuerpo blando de 2.562 puntos con memoria: aquí no hay dibujo, solo números, en metros y con la palma en y=0.
// Cada punto lleva tres sitios: P, donde se le ve; R, donde se quedaría quieto ahora; y Q, lo que aún recuerda de antes.
// P persigue a R como un flan. R y Q se van acercando: por eso una huella vuelve despacio, pero no del todo.
const {sqrt,abs,min,max,exp,hypot,sin,cos,PI,pow,atan2,ceil}=Math
const lim=(v,a,b)=>v<a?a:v>b?b:v,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
export const RADIO=.058,NODOS=19
let plantilla=null
// Una bola partida cuatro veces. Los puntos salen por orden de tanda: los 162 primeros son la bola gruesa que se guarda.
export function bola(){
 if(plantilla)return plantilla
 const f=(1+sqrt(5))/2,V=[],padres=[];let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
 for(const [x,y,z] of [[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]]){const l=hypot(x,y,z);V.push([x/l,y/l,z/l]);padres.push(null)}
 for(let n=0;n<4;n++){
  const m=new Map(),medio=(a,b)=>{const k=a<b?a*70000+b:b*70000+a;let i=m.get(k);if(i==null){const p=V[a],q=V[b],x=p[0]+q[0],y=p[1]+q[1],z=p[2]+q[2],l=hypot(x,y,z);i=V.length;V.push([x/l,y/l,z/l]);padres.push([a,b]);m.set(k,i)}return i},G=[]
  for(const [a,b,c] of F){const x=medio(a,b),y=medio(b,c),z=medio(c,a);G.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}
  F=G}
 const N=V.length,U=new Float32Array(N*3),cara=new Uint16Array(F.length*3),vec=new Uint16Array(N*6),L=V.map(()=>new Set())
 V.forEach((p,i)=>U.set(p,i*3));F.forEach((t,i)=>{cara.set(t,i*3);for(let k=0;k<3;k++){L[t[k]].add(t[(k+1)%3]);L[t[k]].add(t[(k+2)%3])}})
 L.forEach((s,i)=>{const a=[...s];for(let k=0;k<6;k++)vec[i*6+k]=a[k%a.length]})
 return plantilla={N,U,cara,vec,padres,gruesa:162}
}
export function crearMasa(){
 const {N,U,cara,vec,padres,gruesa}=bola(),n3=N*3
 const Q=new Float32Array(n3),R=new Float32Array(n3),P=new Float32Array(n3),V=new Float32Array(n3),nor=new Float32Array(n3),B=new Float32Array(n3),aux=new Float32Array(n3)
 const X=new Float32Array(n3),harina=new Float32Array(N),mugre=new Float32Array(N),fino=new Float32Array(N).fill(1),hondo=new Float32Array(N)
 // El churro: por dónde va su eje, y dónde cae cada punto a lo largo (t) y alrededor.
 const eje=new Float32Array(NODOS*3),tan=new Float32Array(NODOS*3),lat=new Float32Array(NODOS*3),tt=new Float32Array(N),des=new Float32Array(n3)
 const m={N,U,cara,vec,P,X,R,Q,V,nor,harina,mugre,fino,hondo,eje,radio:RADIO,vol:4/3*PI*RADIO**3,seca:0,largo:0,forma:'bola',giro:[0,0,0,1],cx:0,cy:RADIO,cz:0,suelo:0,palma:.062,ax:0,ay:0,az:0,quieta:0,temblor:0,sesion:null,caida:0,apoyo:.046,monta:.020,molde:null,perfil:null}
 // ── Medidas ──
 function centro(A=R){let x=0,y=0,z=0;for(let i=0;i<n3;i+=3){x+=A[i];y+=A[i+1];z+=A[i+2]}m.cx=x/N;m.cy=y/N;m.cz=z/N}
 // Al hueco de la mano: tras un resbalón o un tirón el centro se queda a trasmano. Se mueve entera, sin que la carne lo note.
 function acerca(k,x=0,z=0){centro();const dx=(x-m.cx)*k,dz=(z-m.cz)*k;if(abs(dx)+abs(dz)<1e-6)return;for(const A of [R,Q,P,X])for(let i=0;i<n3;i+=3){A[i]+=dx;A[i+2]+=dz}if(m.forma==='churro')for(let i=0;i<NODOS*3;i+=3){eje[i]+=dx;eje[i+2]+=dz}m.cx+=dx;m.cz+=dz}
 // Volumen y piel. De paso salen las normales, que hacen falta para inflar y para dibujar.
 function mide(A=P){
  nor.fill(0);let v=0,s=0
  for(let t=0;t<cara.length;t+=3){const a=cara[t]*3,b=cara[t+1]*3,c=cara[t+2]*3,ax=A[a],ay=A[a+1],az=A[a+2],bx=A[b]-ax,by=A[b+1]-ay,bz=A[b+2]-az,dx=A[c]-ax,dy=A[c+1]-ay,dz=A[c+2]-az
   const x=by*dz-bz*dy,y=bz*dx-bx*dz,z=bx*dy-by*dx;v+=ax*x+ay*y+az*z;s+=sqrt(x*x+y*y+z*z)
   nor[a]+=x;nor[a+1]+=y;nor[a+2]+=z;nor[b]+=x;nor[b+1]+=y;nor[b+2]+=z;nor[c]+=x;nor[c+1]+=y;nor[c+2]+=z}
  for(let i=0;i<n3;i+=3){const x=nor[i],y=nor[i+1],z=nor[i+2],l=sqrt(x*x+y*y+z*z);if(l>1e-12){nor[i]=x/l;nor[i+1]=y/l;nor[i+2]=z/l}else{nor[i]=0;nor[i+1]=1;nor[i+2]=0}}
  m.volumen=v/6;m.piel=s/2}
 // ── El giro que mejor casa la bola de fábrica con lo que hay ahora ──
 const q=m.giro,gira=(o,x,y,z)=>{const a=q[0],b=q[1],c=q[2],w=q[3],ix=w*x+b*z-c*y,iy=w*y+c*x-a*z,iz=w*z+a*y-b*x,iw=-a*x-b*y-c*z;o[0]=ix*w-iw*a-iy*c+iz*b;o[1]=iy*w-iw*b-iz*a+ix*c;o[2]=iz*w-iw*c-ix*b+iy*a;return o}
 const quat=(x,y,z,a)=>{const s=sin(a/2),[qx,qy,qz,qw]=q,ax=x*s,ay=y*s,az=z*s,aw=cos(a/2),nx=aw*qx+ax*qw+ay*qz-az*qy,ny=aw*qy-ax*qz+ay*qw+az*qx,nz=aw*qz+ax*qy-ay*qx+az*qw,nw=aw*qw-ax*qx-ay*qy-az*qz,l=hypot(nx,ny,nz,nw)||1;q[0]=nx/l;q[1]=ny/l;q[2]=nz/l;q[3]=nw/l}
 const v1=[0,0,0],v2=[0,0,0]
 function casa(vueltas=3){
  centro();const C=new Float64Array(9);for(let i=0;i<n3;i+=9){const x=R[i]-m.cx,y=R[i+1]-m.cy,z=R[i+2]-m.cz,u=U[i],v=U[i+1],w=U[i+2];C[0]+=x*u;C[1]+=y*u;C[2]+=z*u;C[3]+=x*v;C[4]+=y*v;C[5]+=z*v;C[6]+=x*w;C[7]+=y*w;C[8]+=z*w}
  for(let k=0;k<vueltas;k++){let ox=0,oy=0,oz=0,d=0
   for(let j=0;j<3;j++){gira(v1,j===0?1:0,j===1?1:0,j===2?1:0);const a=C[j*3],b=C[j*3+1],c=C[j*3+2];ox+=v1[1]*c-v1[2]*b;oy+=v1[2]*a-v1[0]*c;oz+=v1[0]*b-v1[1]*a;d+=v1[0]*a+v1[1]*b+v1[2]*c}
   const e=1/(abs(d)+1e-9);ox*=e;oy*=e;oz*=e;const l=hypot(ox,oy,oz);if(l<1e-6)break;quat(ox/l,oy/l,oz/l,min(l,1))}}
 // ── Formas a las que tiende según la muevan las manos ──
 const T=[0,0,0]
 // Bola. k: cuánto se acerca de una vez.
 function redondea(k,{aplana=1}={}){
  casa();const r=pow(m.vol*3/(4*PI),1/3),sx=1/sqrt(aplana),y0=max(m.cy,m.suelo+r*aplana*.98)
  for(let i=0;i<n3;i+=3){gira(T,U[i],U[i+1],U[i+2]);const x=m.cx+T[0]*r*sx,y=y0+T[1]*r*aplana,z=m.cz+T[2]*r*sx;R[i]+=(x-R[i])*k;R[i+1]+=(y-R[i+1])*k;R[i+2]+=(z-R[i+2])*k;Q[i]+=(x-Q[i])*k;Q[i+1]+=(y-Q[i+1])*k;Q[i+2]+=(z-Q[i+2])*k}
  if(k>.02){m.largo=max(0,m.largo-k*.4);if(m.largo<.12)m.forma='bola'}}
 // Torta: la da vueltas en el aire o la aplasta la mano. El borde se queda gordo.
 function extiende(k,ancho,{borde=.30,y=null}={}){
  casa();const h=m.vol/(PI*ancho*ancho)*1.10,Y=y??max(m.cy,m.suelo+h*.5)
  for(let i=0;i<n3;i+=3){gira(T,U[i],U[i+1],U[i+2]);const c=T[1],l=hypot(T[0],T[2])||1,e=sqrt(max(0,1-abs(c))),r=ancho*(e*1.0),o=r/ancho,al=sqrt(max(0,1-pow(o,7)))*(1+borde*exp(-(((o-.84)/.10)**2))-.10*borde),x=m.cx+T[0]/l*r,z=m.cz+T[2]/l*r,yy=Y+(c>0?1:-1)*h*.5*al
   R[i]+=(x-R[i])*k;R[i+1]+=(yy-R[i+1])*k;R[i+2]+=(z-R[i+2])*k;Q[i]+=(x-Q[i])*k;Q[i+1]+=(yy-Q[i+1])*k;Q[i+2]+=(z-Q[i+2])*k}
  m.forma='torta';m.ancho=ancho;m.largo=0}
 // ── El churro ──
 // Radio que le toca a un churro de ese largo para que no pierda masa.
 const gordo=L=>{let r=sqrt(m.vol/(PI*max(L,.02)));for(let i=0;i<4;i++)r=sqrt(m.vol/(PI*max(L-.62*r,.01)));return r}
 const tapa=(c,L,r)=>pow(max(0,1-pow(abs(c),max(2,1.55*L/r))),.5)
 function marcos(){// La tangente de cada nudo y un lado que no se retuerce de uno a otro.
  let lx=0,ly=1,lz=0
  for(let k=0;k<NODOS;k++){const a=max(0,k-1)*3,b=min(NODOS-1,k+1)*3,j=k*3;let x=eje[b]-eje[a],y=eje[b+1]-eje[a+1],z=eje[b+2]-eje[a+2];const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;tan[j]=x;tan[j+1]=y;tan[j+2]=z
   const d=lx*x+ly*y+lz*z;lx-=d*x;ly-=d*y;lz-=d*z;let n=hypot(lx,ly,lz);if(n<.05){lx=y;ly=z;lz=x;const e=lx*x+ly*y+lz*z;lx-=e*x;ly-=e*y;lz-=e*z;n=hypot(lx,ly,lz)||1}lx/=n;ly/=n;lz/=n;lat[j]=lx;lat[j+1]=ly;lat[j+2]=lz}}
 // Punto del eje en t (0 a 1) y sus tres direcciones.
 const E={x:0,y:0,z:0,tx:0,ty:0,tz:0,lx:0,ly:0,lz:0,bx:0,by:0,bz:0}
 function en(t){const u=lim(t,0,1)*(NODOS-1),k=min(NODOS-2,u|0),f=u-k,a=k*3,b=a+3,a0=max(0,k-1)*3,b1=min(NODOS-1,k+2)*3,f2=f*f,f3=f2*f
  const w0=-.5*f3+f2-.5*f,w1=1.5*f3-2.5*f2+1,w2=-1.5*f3+2*f2+.5*f,w3=.5*f3-.5*f2
  E.x=eje[a0]*w0+eje[a]*w1+eje[b]*w2+eje[b1]*w3;E.y=eje[a0+1]*w0+eje[a+1]*w1+eje[b+1]*w2+eje[b1+1]*w3;E.z=eje[a0+2]*w0+eje[a+2]*w1+eje[b+2]*w2+eje[b1+2]*w3
  let x=mez(tan[a],tan[b],f),y=mez(tan[a+1],tan[b+1],f),z=mez(tan[a+2],tan[b+2],f),l=hypot(x,y,z)||1;E.tx=x/=l;E.ty=y/=l;E.tz=z/=l
  x=mez(lat[a],lat[b],f);y=mez(lat[a+1],lat[b+1],f);z=mez(lat[a+2],lat[b+2],f);const d=x*E.tx+y*E.ty+z*E.tz;x-=d*E.tx;y-=d*E.ty;z-=d*E.tz;l=hypot(x,y,z)||1;E.lx=x/=l;E.ly=y/=l;E.lz=z/=l
  E.bx=E.ty*z-E.tz*y;E.by=E.tz*x-E.tx*z;E.bz=E.tx*y-E.ty*x;return E}
 // Empieza (o sigue) un churro a lo largo de (x,z). Los puntos se reparten por la bola de fábrica: así nunca se amontonan.
 function churro(x,z,L){
  casa();const l=hypot(x,z)||1;x/=l;z/=l
  if(m.forma!=='churro'){m.forma='churro';m.recto=true;m.ux=x;m.uz=z
   for(let i=0;i<N;i++){gira(T,U[i*3],U[i*3+1],U[i*3+2]);tt[i]=T[0]*x+T[2]*z}
   m.vuelta=0}
  m.largo=L;const r=gordo(L);m.gordo=r;return r}
 // El eje recto, tendido en la palma con la dirección de ahora.
 function tiende(){const r=m.gordo,H=max(0,m.largo-2*r*.0);for(let k=0;k<NODOS;k++){const s=(k/(NODOS-1)-.5)*H;eje[k*3]=m.cx+m.ux*s;eje[k*3+1]=m.suelo+r*.96;eje[k*3+2]=m.cz+m.uz*s}marcos()}
 // Lleva la piel hacia el churro que marca el eje. `ruge`: lo irregular que queda.
 function envuelve(k){
  const L=m.largo,r=m.gordo,w=m.vuelta||0
  for(let i=0;i<N;i++){const j=i*3,c=tt[i];gira(T,U[j],U[j+1],U[j+2]);const e=en((c+1)/2),g=r*(m.cerrado?1:tapa(c,L,r))*(m.perfil?m.perfil(c):1)*(1+.035*sin(c*6+1.3)+.030*sin(ang[i]*2+c*5)+.018*sin(ang[i]*3-c*11))
   // El ángulo alrededor sale de la bola de fábrica, contado desde la recta con que nació.
   const a=ang[i]+w,ca=cos(a)*g,sa=sin(a)*g,x=e.x+e.lx*ca+e.bx*sa,y=e.y+e.ly*ca+e.by*sa,z=e.z+e.lz*ca+e.bz*sa
   R[j]+=(x-R[j])*k;R[j+1]+=(y-R[j+1])*k;R[j+2]+=(z-R[j+2])*k;Q[j]+=(x-Q[j])*k;Q[j+1]+=(y-Q[j+1])*k;Q[j+2]+=(z-Q[j+2])*k}}
 const ang=new Float32Array(N)
 // Al nacer el churro: a qué ángulo del eje está cada punto.
 function angulos(){for(let i=0;i<N;i++){const j=i*3;gira(T,U[j],U[j+1],U[j+2]);const e=en((tt[i]+1)/2),lx=T[0]*e.lx+T[1]*e.ly+T[2]*e.lz,b=T[0]*e.bx+T[1]*e.by+T[2]*e.bz;ang[i]=atan2(b,lx)}m.vuelta=0}
 // Lo que cada punto se aparta del churro perfecto, guardado con el eje de ahora: al doblarlo, las huellas van con él.
 function anota(){for(let i=0;i<N;i++){const j=i*3,e=en((tt[i]+1)/2),x=R[j]-e.x,y=R[j+1]-e.y,z=R[j+2]-e.z;des[j]=x*e.lx+y*e.ly+z*e.lz;des[j+1]=x*e.bx+y*e.by+z*e.bz;des[j+2]=x*e.tx+y*e.ty+z*e.tz}}
 function repon(){marcos();for(let i=0;i<N;i++){const j=i*3,e=en((tt[i]+1)/2),a=des[j],b=des[j+1],c=des[j+2];Q[j]=R[j]=e.x+e.lx*a+e.bx*b+e.tx*c;Q[j+1]=R[j+1]=e.y+e.ly*a+e.by*b+e.ty*c;Q[j+2]=R[j+2]=e.z+e.lz*a+e.bz*b+e.tz*c}}
 // Da la vuelta sobre sí misma, como al rodarla entre las palmas.
 function rueda(x,y,z,a){
  centro();const c=cos(a),s=sin(a),k=1-c,X=m.cx,Y=m.cy,Z=m.cz
  const g=(A,ox,oy,oz)=>{for(let i=0;i<n3;i+=3){const px=A[i]-ox,py=A[i+1]-oy,pz=A[i+2]-oz,d=(px*x+py*y+pz*z)*k;A[i]=ox+px*c+(y*pz-z*py)*s+x*d;A[i+1]=oy+py*c+(z*px-x*pz)*s+y*d;A[i+2]=oz+pz*c+(x*py-y*px)*s+z*d}}
  g(R,X,Y,Z);g(Q,X,Y,Z);g(P,X,Y,Z);g(V,0,0,0);quat(x,y,z,a)}
 // ── Lo que hacen los dedos ──
 // Hundir: se fotografía la piel que hay debajo y, mientras dure, cada punto sale de esa foto. No hay forma de que se dé la vuelta.
 // o: por dónde entra la yema; d: hacia dónde aprieta; e: si es un dedo tumbado, hacia dónde va. Varios a la vez son varias huellas de la misma foto.
 const pesa=new Float32Array(N),cual=new Int8Array(N),lomo=new Float32Array(n3)
 function hunde(huellas,r=.0115){
  B.set(R);const L=[],toca=new Set()
  for(const {o,d,e:f} of huellas){const q={o,d,id:[],w:[],b:[],lx:[],ly:[],lz:[]};let hueco=1e9
   for(let i=0;i<N;i++){const j=i*3,x=B[j]-o[0],y=B[j+1]-o[1],z=B[j+2]-o[2],s=x*d[0]+y*d[1]+z*d[2];let lx=x-d[0]*s,ly=y-d[1]*s,lz=z-d[2]*s;if(f){const g=(lx*f[0]+ly*f[1]+lz*f[2]),k=g*(g>0?.25:.72);lx-=f[0]*k;ly-=f[1]*k;lz-=f[2]*k}
    const l=hypot(lx,ly,lz),cara=-(nor[j]*d[0]+nor[j+1]*d[1]+nor[j+2]*d[2]);if(l>r*4.4)continue
    if(cara<-.15&&l<r*1.4&&s>.002)hueco=min(hueco,s)
    if(cara<.02||abs(s)>r*4.5)continue
    const u=l/(r*1.02),w=suave(cara*2.4)/(1+u*u*u*u*(f?1.6:.9)+.25*u*u),b=suave(cara*2.4)*.26*u*u*exp(-u*u*.36);if(w<.012&&b<.012)continue
    q.id.push(i);q.w.push(w);q.b.push(b);const e=l>1e-5?1/l:0;q.lx.push(lx*e);q.ly.push(ly*e);q.lz.push(lz*e);toca.add(i)}
   q.hueco=hueco>1e8?.03:hueco;L.push(q)}
  return m.sesion={tipo:'hunde',L,r,toca:[...toca]}}
 // p: cuánto ha entrado cada dedo, en metros. Donde llegan dos manda el que más hunde, y los lomos de entre medias se suman.
 function aprieta(s,p){
  for(const i of s.toca){pesa[i]=0;cual[i]=-1;lomo[i*3]=lomo[i*3+1]=lomo[i*3+2]=0}
  for(let k=0;k<s.L.length;k++){const q=s.L[k],dp=min(typeof p==='number'?p:p[k],max(.002,q.hueco-.007))
   for(let n=0;n<q.id.length;n++){const i=q.id[n],j=i*3,w=q.w[n]*dp,b=q.b[n]*dp;if(w>pesa[i]){pesa[i]=w;cual[i]=k}const l=b*.55+1.2*q.w[n]*(1-q.w[n])*min(dp,s.r)*.5;lomo[j]+=q.lx[n]*l-q.d[0]*b;lomo[j+1]+=q.ly[n]*l-q.d[1]*b;lomo[j+2]+=q.lz[n]*l-q.d[2]*b}}
  for(const i of s.toca){const j=i*3,d=cual[i]<0?null:s.L[cual[i]].d,w=pesa[i],f=1/(1+w*45),x=B[j]+lomo[j]*f+(d?d[0]*w:0),y=max(m.suelo+.0006,B[j+1]+lomo[j+1]*f+(d?d[1]*w:0)),z=B[j+2]+lomo[j+2]*f+(d?d[2]*w:0);P[j]+=x-R[j];P[j+1]+=y-R[j+1];P[j+2]+=z-R[j+2];R[j]=x;R[j+1]=y;R[j+2]=z}}
 // Pellizcar: un trozo de piel se va con los dedos. Lo de alrededor le sigue cada vez menos.
 function pellizca(o,r,normal,chafa=[1,0,0]){
  B.set(R);const id=[],d=[]
  for(let i=0;i<N;i++){const j=i*3,x=B[j]-o[0],y=B[j+1]-o[1],z=B[j+2]-o[2],l=hypot(x,y,z);if(l>r*3.4)continue
   const c=nor[j]*normal[0]+nor[j+1]*normal[1]+nor[j+2]*normal[2];if(c<-.72&&l>r)continue
   id.push(j);d.push(l/r+(c<.1?(.1-c)*.9:0))}
  return m.sesion={tipo:'pellizca',id,d,o,r,chafa,n:normal,x:0,y:0,z:0}}
 function estira(s,x,y,z,tensa=0){
  const L=hypot(x,y,z),ag=1+min(1.5,L/(m.radio*1.1)),ap=min(1,L/s.r)*.42;s.x=x;s.y=y;s.z=z;s.L=L;const [cx,cy,cz]=s.chafa
  for(let n=0;n<s.id.length;n++){const j=s.id[n],u=s.d[n],w=u<.62?1:exp(-((u-.62)**2)*.95*ag),dx=B[j]-s.o[0],dy=B[j+1]-s.o[1],dz=B[j+2]-s.o[2],k=(dx*cx+dy*cy+dz*cz)*ap*w
   // Al alargarse, el cuello adelgaza.
   let X=B[j]+x*w-cx*k,Y=B[j+1]+y*w-cy*k,Z=B[j+2]+z*w-cz*k
   if(L>1e-4&&w<.98){const s1=(dx*x+dy*y+dz*z)/L,ex=dx-x/L*s1,ey=dy-y/L*s1,ez=dz-z/L*s1,a=min(.74,.34*L/m.radio+.46*tensa*tensa)*w*(1-w)*2.6;X-=ex*a;Y-=ey*a;Z-=ez*a}
   Y=max(m.suelo+.0006,Y);P[j]+=X-R[j];P[j+1]+=Y-R[j+1];P[j+2]+=Z-R[j+2];R[j]=X;R[j+1]=Y;R[j+2]=Z}}
 function deja(){const s=m.sesion;m.sesion=null;return s}
 // Aplastar contra la palma. k: a cuánto se queda de lo alto que era; se ensancha lo que baja.
 let plas=null
 function aplasta(k,dur=.075){
  centro();let alto=0;for(let i=1;i<n3;i+=3)alto=max(alto,R[i]);const y0=m.suelo,A=alto-y0;k=max(k,min(1,.0115/max(.001,A)));B.set(R);const f=random7();plas={k,t:0,dur,f,A,x:m.cx,z:m.cz}}
 let semilla=9;const random7=()=>(semilla=(semilla*16807)%2147483647)/2147483647*6.28
 function machaca(dt){
  const p=plas;p.t+=dt;const u=min(1,p.t/p.dur),e=1-(1-u)**2.2,s=mez(1,p.k,e),w=1/sqrt(s),y0=m.suelo
  for(let i=0;i<n3;i+=3){const x=B[i]-p.x,y=B[i+1]-y0,z=B[i+2]-p.z,h=y/p.A,a=atan2(z,x),o=1+(w-1)*(1+.10*sin(a*3+p.f)+.07*sin(a*5-p.f*2)),X=p.x+x*o,Z=p.z+z*o,techo=p.A*s
   // La mano deja plano lo de arriba: lo que sobresalía se queda a su altura.
   let Y=y0+min(y*mez(1,s,.35+.65*suave(h*1.6)),techo);P[i]+=X-R[i];P[i+1]+=Y-R[i+1];P[i+2]+=Z-R[i+2];Q[i]+=X-R[i];Q[i+1]+=Y-R[i+1];Q[i+2]+=Z-R[i+2];R[i]=X;R[i+1]=Y;R[i+2]=Z}
  if(u>=1){plas=null;casa(6)}}
 // Doblarla en dos: media torta se levanta y cae encima de la otra media.
 let pliegue=null
 function dobla(ang=0,dur=.30){centro();B.set(R);let alto=0;for(let i=1;i<n3;i+=3)alto=max(alto,R[i]-m.suelo);pliegue={t:0,dur,c:cos(ang),s:sin(ang),x:m.cx,z:m.cz,h:alto}}
 function plega(dt){
  const p=pliegue;p.t+=dt;const u=min(1,p.t/p.dur),e=suave(u),a=PI*e*.985
  for(let i=0;i<n3;i+=3){const dx=B[i]-p.x,dz=B[i+2]-p.z,l=dx*p.c+dz*p.s,g=-dx*p.s+dz*p.c,y=B[i+1]-m.suelo;let L=l,Y=y
   if(l>0){// Gira alrededor de su propio canto: la de fuera da la vuelta entera y la del doblez, un poco.
    const r=p.h*.75+.004,q=min(1,l/(r*1.6)),A=a*q,z0=l-r*q;L=max(0,z0)*cos(A)+ (r+ (p.h-y)*0)*sin(A)*.55;Y=y*cos(A)+max(0,z0)*sin(A)+(p.h*1.02)*(1-cos(A))*.5+p.h*.52*e*q}
   L+=.18*(m.ancho||m.radio)*e
   const X=p.x+L*p.c-g*p.s,Z=p.z+L*p.s+g*p.c;Y=max(m.suelo,m.suelo+Y);P[i]+=X-R[i];P[i+1]+=Y-R[i+1];P[i+2]+=Z-R[i+2];R[i]=X;R[i+1]=Y;R[i+2]=Z;Q[i]=X;Q[i+1]=Y;Q[i+2]=Z}
  if(u>=1){pliegue=null;casa(8);redondea(.55,{aplana:.62})}}
 // Un pegote que vuelve: la piel de ahí se hincha con lo que traía.
 function pega(o,cuanto,r=.014){for(let i=0;i<N;i++){const j=i*3,l=hypot(R[j]-o[0],R[j+1]-o[1],R[j+2]-o[2]);if(l>r*3)continue;const k=cuanto*exp(-l*l/(r*r));for(const A of [R,Q,P]){A[j]+=nor[j]*k;A[j+1]+=nor[j+1]*k;A[j+2]+=nor[j+2]*k}}}
 // ── El reloj ──
 function paso(dt){
  if(!(dt>0))return;dt=min(dt,.05)
  if(plas)machaca(dt);if(pliegue)plega(dt)
  const s=m.sesion,seca=m.seca
  // Lo que se ha movido de sitio la memoria lo va aceptando; lo hundido vuelve un poco.
  const fija=s||m.firme,vuelve=(1-exp(-dt*(.42-.30*seca)))*(fija?0:1),cede=1-exp(-dt*.30),alisa=fija?0:min(.25,dt*(1.15-.9*seca))
  if(alisa>0||vuelve>0){
   for(let i=0;i<N;i++){const j=i*3,k=i*6;let x=0,y=0,z=0;for(let e=0;e<6;e++){const v=vec[k+e]*3;x+=R[v];y+=R[v+1];z+=R[v+2]}aux[j]=x/6-R[j];aux[j+1]=y/6-R[j+1];aux[j+2]=z/6-R[j+2]}
   for(let i=0;i<n3;i++){const a=R[i],b=Q[i];R[i]=a+(b-a)*vuelve+aux[i]*alisa;Q[i]=b+(a-b)*cede+aux[i]*alisa*.8}}
  // El flan: muelle a su sitio, tirón de los vecinos y roce.
  const w=mez(30,64,seca),k=w*w,c=2*.36*w*(1+seca),ve=k*1.5,n=max(1,ceil(dt/.0085)),h=dt/n,ax=m.ax,ay=m.ay,az=m.az,suelo=m.suelo,alto=max(.03,m.cy*2-suelo);let T2=0
  for(let g=0;g<n;g++){
   for(let i=0;i<n3;i++)aux[i]=P[i]-R[i]
   for(let i=0,j=0,e=0;i<N;i++,j+=3,e+=6){
    const a=vec[e]*3,b=vec[e+1]*3,d=vec[e+2]*3,f=vec[e+3]*3,o=vec[e+4]*3,q=vec[e+5]*3,alt=.25+(R[j+1]-suelo)/alto,pesa=alt>1.3?1.3:alt
    let D=aux[j],vx=V[j],vy=V[j+1],vz=V[j+2]
    vx+=(-k*D+ve*((aux[a]+aux[b]+aux[d]+aux[f]+aux[o]+aux[q])/6-D)-c*vx+ax*pesa)*h;D=aux[j+1]
    vy+=(-k*D+ve*((aux[a+1]+aux[b+1]+aux[d+1]+aux[f+1]+aux[o+1]+aux[q+1])/6-D)-c*vy+ay*pesa)*h;D=aux[j+2]
    vz+=(-k*D+ve*((aux[a+2]+aux[b+2]+aux[d+2]+aux[f+2]+aux[o+2]+aux[q+2])/6-D)-c*vz+az*pesa)*h
    let l=vx*vx+vy*vy+vz*vz;if(l>9){l=3/sqrt(l);vx*=l;vy*=l;vz*=l}T2+=l
    let x=P[j]+vx*h,y=P[j+1]+vy*h,z=P[j+2]+vz*h
    // Ni se escapa de su sitio ni atraviesa la palma.
    const dx=x-R[j],dy=y-R[j+1],dz=z-R[j+2],t=dx*dx+dy*dy+dz*dz;if(t>.0009){const r=.03/sqrt(t);x=R[j]+dx*r;y=R[j+1]+dy*r;z=R[j+2]+dz*r}
    if(y<suelo){y=suelo;if(vy<0)vy*=-.1;vx*=.9;vz*=.9}
    P[j]=x;P[j+1]=y;P[j+2]=z;V[j]=vx;V[j+1]=vy;V[j+2]=vz}}
  m.temblor=sqrt(T2/N/n)
  infla(dt);m.molde?.tick(dt)}
 // Unas pasadas de palma: lima los picos sin cambiar la forma.
 function alisa(n=3,f=.5){while(n--){for(let i=0;i<N;i++){const j=i*3,k=i*6;let x=0,y=0,z=0;for(let e=0;e<6;e++){const v=vec[k+e]*3;x+=R[v];y+=R[v+1];z+=R[v+2]}aux[j]=x/6-R[j];aux[j+1]=y/6-R[j+1];aux[j+2]=z/6-R[j+2]}for(let i=0;i<n3;i++)R[i]+=aux[i]*f}}
 // Lo mismo con la yema, alrededor de un punto: lo que sueltan los dedos queda romo, no a trozos.
 const roma=new Float32Array(N)
 function lima(o,r,n=5,f=.5){for(let i=0,j=0;i<N;i++,j+=3){const l=hypot(R[j]-o[0],R[j+1]-o[1],R[j+2]-o[2])/r;roma[i]=l<1?1:l<2?2-l:0}
  while(n--){for(let i=0;i<N;i++){if(!roma[i])continue;const j=i*3,k=i*6;let x=0,y=0,z=0;for(let e=0;e<6;e++){const v=vec[k+e]*3;x+=R[v];y+=R[v+1];z+=R[v+2]}aux[j]=x/6-R[j];aux[j+1]=y/6-R[j+1];aux[j+2]=z/6-R[j+2]}for(let i=0;i<N;i++){const w=roma[i]*f;if(w)for(let j=i*3,e=j+3;j<e;j++){R[j]+=aux[j]*w;Q[j]+=aux[j]*w}}}}
 // Que no gane ni pierda: lo que falta se reparte por toda la piel.
 function infla(dt){
  mide(P);const falta=m.vol-m.volumen,d=lim(falta/max(.004,m.piel),-.0016,.0016)*(dt?min(1,dt*22):1)
  if(abs(d)>1e-7)for(let i=0;i<n3;i++){const a=nor[i]*d;P[i]+=a;R[i]+=a;Q[i]+=a}
  if(m.suelo>-9)for(let i=1;i<n3;i+=3){if(R[i]<m.suelo)R[i]=m.suelo;if(Q[i]<m.suelo)Q[i]=m.suelo;if(P[i]<m.suelo)P[i]=m.suelo}}
 // Lo que sobresale de la palma cuelga. Es lo último que se hace: por dentro la masa sigue tendida, y agarrarla no cambia.
 // La muñeca y el brazo salen hacia la izquierda: por ahí no cuelga, se echa encima.
 const baja=(x,z)=>{const s=lim(-x*.86+z*.51,0,.16),dx=x+s*.86,dz=z-s*.51,l=sqrt(dx*dx+dz*dz),e=l-m.apoyo,b=s>.03?m.monta*suave((s-.03)/.045)*max(0,1-l*l/.0032):0;return (e>0?m.caida*e*e/(e+.055):0)-b}
 function cuelga(){if(m.molde)m.molde.pon(P,X) // Encima de una cabeza manda lo que hay debajo: ver molde.js.
  else if(m.caida<.002&&m.caida>-.002&&m.monta<.001)X.set(P);else for(let i=0;i<n3;i+=3){X[i]=P[i];X[i+1]=P[i+1]-baja(P[i],P[i+2]);X[i+2]=P[i+2]}mide(X);m.molde?.pesa(m.volumen)}
 // Lo estirada que está la piel: donde es más fina clarea.
 function afina(){const l0=sqrt(m.piel0/N*1.1547);for(let i=0,j=0,k=0;i<N;i++,j+=3,k+=6){let s=0,a=0,b=0,c=0;for(let e=0;e<6;e++){const v=vec[k+e]*3,x=P[v]-P[j],y=P[v+1]-P[j+1],z=P[v+2]-P[j+2];s+=sqrt(x*x+y*y+z*z);a+=x;b+=y;c+=z}fino[i]=s/6/l0;aux[i]=(a*nor[j]+b*nor[j+1]+c*nor[j+2])/s*3.2}
  // Lo hondo se reparte con los vecinos para que la sombra de una huella sea blanda.
  for(let i=0,k=0;i<N;i++,k+=6){let s=0;for(let e=0;e<6;e++)s+=aux[vec[k+e]];hondo[i]=max(0,aux[i]*.4+s*.1)}}
 // ── Empezar, guardar y volver ──
 function nueva(r=RADIO){
  m.vol=4/3*PI*r**3;m.radio=r;m.forma='bola';m.molde=null;m.largo=0;m.seca=0;m.perfil=null;m.cerrado=m.firme=false;q[0]=q[1]=q[2]=0;q[3]=1;m.sesion=null;plas=pliegue=null
  for(let i=0;i<N;i++){const j=i*3,x=U[j],y=U[j+1],z=U[j+2],b=1+.030*sin(x*2.6+1)*sin(y*2.3+z*3.1)+.010*sin(z*5+x*4);R[j]=x*r*b*1.02;R[j+1]=m.suelo+r*.95+y*r*b*.95;R[j+2]=z*r*b*1.02}
  Q.set(R);P.set(R);X.set(R);V.fill(0);harina.fill(0);mugre.fill(0);infla(0);infla(0);mide(P);m.piel0=4*PI*r*r;centro();afina();return m}
 // 162 puntos, un byte por eje, dentro de una caja de ±17 cm: 648 letras.
 function empaqueta(){centro();const L=[];for(let i=0;i<gruesa*3;i++){const e=i%3,v=R[i]-(e===0?m.cx:e===2?m.cz:m.suelo+.10);L.push(lim(Math.round((v+.17)/.34*255),0,255))}let s='';for(let i=0;i<L.length;i+=3){const n=L[i]<<16|L[i+1]<<8|L[i+2];s+=LETRAS[n>>18]+LETRAS[n>>12&63]+LETRAS[n>>6&63]+LETRAS[n&63]}return s}
 function desempaqueta(s){
  if(typeof s!=='string'||s.length!==gruesa*4)return false
  for(let i=0;i<gruesa;i++){let n=0;for(let k=0;k<4;k++){const a=LETRAS.indexOf(s[i*4+k]);if(a<0)return false;n=n*64+a}for(let k=0;k<3;k++)R[i*3+k]=(n>>(16-8*k)&255)/255*.34-.17+(k===1?m.suelo+.10:0)}
  for(let i=gruesa;i<N;i++){const [a,b]=padres[i];for(let k=0;k<3;k++)R[i*3+k]=(R[a*3+k]+R[b*3+k])/2}
  // Los puntos nuevos nacen en medio de una recta: se hinchan hasta quedar redondos.
  for(let n=0;n<5;n++){for(let i=0;i<N;i++){const j=i*3,k=i*6;for(let c=0;c<3;c++){let x=0;for(let e=0;e<6;e++)x+=R[vec[k+e]*3+c];aux[j+c]=x/6}}for(let i=gruesa;i<N;i++){const j=i*3;for(let c=0;c<3;c++)R[j+c]+=(aux[j+c]-R[j+c])*.8}}
  Q.set(R);P.set(R);V.fill(0);m.sesion=null;plas=pliegue=null;m.forma='suya';m.largo=0;for(let i=0;i<12;i++)infla(0);casa(20);cuelga();afina();return true}
 // Dónde la toca una recta. Devuelve la distancia, y deja en `toque` el punto, la normal y el triángulo.
 const toque={x:0,y:0,z:0,nx:0,ny:1,nz:0,i:0,d:0}
 function rayo(ox,oy,oz,dx,dy,dz,A=X){
  let mejor=1e9,que=-1
  for(let t=0;t<cara.length;t+=3){const a=cara[t]*3,b=cara[t+1]*3,c=cara[t+2]*3,ax=A[a],ay=A[a+1],az=A[a+2],e1=A[b]-ax,e2=A[b+1]-ay,e3=A[b+2]-az,f1=A[c]-ax,f2=A[c+1]-ay,f3=A[c+2]-az,px=dy*f3-dz*f2,py=dz*f1-dx*f3,pz=dx*f2-dy*f1,det=e1*px+e2*py+e3*pz
   if(det<1e-14)continue;const tx=ox-ax,ty=oy-ay,tz=oz-az,u=tx*px+ty*py+tz*pz;if(u<0||u>det)continue;const qx=ty*e3-tz*e2,qy=tz*e1-tx*e3,qz=tx*e2-ty*e1,v=dx*qx+dy*qy+dz*qz;if(v<0||u+v>det)continue;const d=(f1*qx+f2*qy+f3*qz)/det;if(d>0&&d<mejor){mejor=d;que=t}}
  if(que<0)return null
  let n1=0,n2=0,n3_=0;for(let k=0;k<3;k++){const j=cara[que+k]*3;n1+=nor[j];n2+=nor[j+1];n3_+=nor[j+2]}const l=hypot(n1,n2,n3_)||1
  toque.d=mejor;toque.x=ox+dx*mejor;toque.z=oz+dz*mejor;toque.y=oy+dy*mejor+(A===X?baja(toque.x,toque.z):0);toque.nx=n1/l;toque.ny=n2/l;toque.nz=n3_/l;toque.i=cara[que];return toque}
 // El punto de la piel más cercano a una recta que no la toca: para agarrarla por el borde.
 function orilla(ox,oy,oz,dx,dy,dz){let mejor=1e9,k=0;for(let i=0;i<n3;i+=3){const x=X[i]-ox,y=X[i+1]-oy,z=X[i+2]-oz,s=x*dx+y*dy+z*dz,d=(x-dx*s)**2+(y-dy*s)**2+(z-dz*s)**2;if(d<mejor){mejor=d;k=i}}toque.d=sqrt(mejor);toque.x=P[k];toque.y=P[k+1];toque.z=P[k+2];toque.nx=nor[k];toque.ny=nor[k+1];toque.nz=nor[k+2];toque.i=k/3;return toque}
 function caja(){let x0=9,x1=-9,y1=-9,z0=9,z1=-9;for(let i=0;i<n3;i+=3){x0=min(x0,R[i]);x1=max(x1,R[i]);y1=max(y1,R[i+1]);z0=min(z0,R[i+2]);z1=max(z1,R[i+2])}return {x0,x1,y0:m.suelo,y1,z0,z1}}
 Object.assign(m,{paso,acerca,alisa,lima,nueva,redondea,extiende,churro,tiende,envuelve,angulos,anota,repon,en,marcos,rueda:rueda,hunde,aprieta,pellizca,estira,deja,aplasta,dobla,pega,infla,mide,cuelga,baja,centro,casa,afina,empaqueta,desempaqueta,rayo,orilla,toque,caja,gordo,tt,
  get machacando(){return !!plas},get doblando(){return !!pliegue},giraVec:gira})
 return m.nueva()
}
const LETRAS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
