// El retrato de cada producto para la cesta, la lista y el tique: su propia malla dibujada punto a punto en un lienzo,
// sin pedirle nada a la tarjeta gráfica. Cada uno se hace una vez y solo cuando hace falta.
const {sin,cos,sqrt,max,min,ceil,floor,pow,hypot}=Math
const LADO=160,LIN=Float32Array.from({length:256},(_,i)=>pow(i/255,2.2)),luz=v=>255*pow(v<0?0:v>1?1:v,1/2.2)
const nube=(x,y)=>{const e=document.createElement('canvas');e.width=x;e.height=y;return [e,e.getContext('2d',{willReadFrequently:true})]}
function pintar(malla){
 const {position:p,normal:n,color:c,uv,acabado:ac}=malla.geometry.attributes,ix=malla.geometry.index,N=p.count,im=malla.material.map.image,A=im.width,B=im.height
 // De tres cuartos y un poco desde arriba, como en un folleto de ofertas.
 const a=[cos(-.50),sin(-.50),cos(.36),sin(.36)],gira=(x,y,z,o,i)=>{const u=x*a[0]+z*a[1],w=z*a[0]-x*a[1];o[i]=u;o[i+1]=y*a[2]-w*a[3];o[i+2]=y*a[3]+w*a[2]}
 const P=new Float32Array(3*N),M=new Float32Array(3*N);let x0=9,x1=-9,y0=9,y1=-9,s0=9,s1=0,t0=9,t1=0
 for(let i=0;i<N;i++){
  gira(p.getX(i),p.getY(i),p.getZ(i),P,3*i);gira(n.getX(i),n.getY(i),n.getZ(i),M,3*i)
  x0=min(x0,P[3*i]);x1=max(x1,P[3*i]);y0=min(y0,P[3*i+1]);y1=max(y1,P[3*i+1])
  const s=uv.getX(i),t=1-uv.getY(i);if(s*A>9||t*B>9){s0=min(s0,s);s1=max(s1,s);t0=min(t0,t);t1=max(t1,t)}
 }
 // Solo se lee el trozo de lámina que le toca a este producto.
 const ex=floor(s0*A),ey=floor(t0*B),w=s1>s0?ceil(s1*A)-ex:0,h=s1>s0?ceil(t1*B)-ey:0;let D=null
 if(w&&h){const [,q]=nube(w,h);q.drawImage(im,-ex,-ey);D=q.getImageData(0,0,w,h).data}
 const L=LADO*2,e=L*.90/max(x1-x0,y1-y0),mx=L/2-(x0+x1)/2*e,my=L/2+(y0+y1)/2*e,[grande,g]=nube(L,L),F=g.createImageData(L,L),O=F.data,Z=new Float32Array(L*L).fill(-9)
 const hl=1/hypot(-.55,.95,1.75),H=[-.55*hl,.95*hl,1.75*hl]
 for(let k=0,K=ix?ix.count:N;k<K;k+=3){
  const i=ix?ix.getX(k):k,j=ix?ix.getX(k+1):k+1,l=ix?ix.getX(k+2):k+2,ax=P[3*i]*e+mx,ay=my-P[3*i+1]*e,bx=P[3*j]*e+mx,by=my-P[3*j+1]*e,cx=P[3*l]*e+mx,cy=my-P[3*l+1]*e,area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
  if(area>-.002&&area<.002)continue
  const r=c.getX(i),v=c.getY(i),z=c.getZ(i),brillo=ac?ac.getX(i):.3,con=D&&(uv.getX(i)*A>9||(1-uv.getY(i))*B>9)
  for(let y=max(0,floor(min(ay,by,cy))),Y=min(L-1,ceil(max(ay,by,cy)));y<=Y;y++)for(let x=max(0,floor(min(ax,bx,cx))),X=min(L-1,ceil(max(ax,bx,cx)));x<=X;x++){
   const q=x+.5,o=y+.5,u1=((cy-ay)*(q-ax)-(cx-ax)*(o-ay))/area,u2=((bx-ax)*(o-ay)-(by-ay)*(q-ax))/area,u0=1-u1-u2
   if(u0<-1e-4||u1<-1e-4||u2<-1e-4)continue
   const d=u0*P[3*i+2]+u1*P[3*j+2]+u2*P[3*l+2],f=y*L+x;if(d<=Z[f])continue
   let nx=u0*M[3*i]+u1*M[3*j]+u2*M[3*l],ny=u0*M[3*i+1]+u1*M[3*j+1]+u2*M[3*l+1],nz=u0*M[3*i+2]+u1*M[3*j+2]+u2*M[3*l+2];const m=(nz<0?-1:1)/(hypot(nx,ny,nz)||1);nx*=m;ny*=m;nz*=m
   let R=r,G=v,U=z
   if(con){const s=min(w-1,max(0,floor((u0*uv.getX(i)+u1*uv.getX(j)+u2*uv.getX(l))*A)-ex)),t=min(h-1,max(0,floor((1-(u0*uv.getY(i)+u1*uv.getY(j)+u2*uv.getY(l)))*B)-ey)),W=4*(t*w+s);R*=LIN[D[W]];G*=LIN[D[W+1]];U*=LIN[D[W+2]]}
   // Sol de arriba a la izquierda, cielo, rebote del suelo y el brillo de cada envase.
   const sol=max(0,nx*-.42+ny*.62+nz*.66),cie=.5+.5*ny,k2=.42+.74*sol+.16*cie,fino=pow(max(0,nx*H[0]+ny*H[1]+nz*H[2]),12+90*brillo)*(.05+.55*brillo),canto=pow(1-nz,3)*.10
   Z[f]=d;O[4*f]=luz(R*k2+fino+canto);O[4*f+1]=luz(G*k2+fino+canto);O[4*f+2]=luz(U*(k2+.03)+fino+canto*1.2);O[4*f+3]=255
  }
 }
 g.putImageData(F,0,0);const [fin,t]=nube(LADO,LADO);t.imageSmoothingQuality='high';t.drawImage(grande,0,0,LADO,LADO);return fin
}
export function crearRetratos(mallas){
 const hechos=new Map(),lienzo=id=>{if(!hechos.has(id))hechos.set(id,{e:pintar(mallas[id]),u:''});return hechos.get(id)}
 return {lienzo:id=>lienzo(id).e,url(id){const o=lienzo(id);return o.u||=o.e.toDataURL()}}
}
