// La correa: una cinta que cuelga cuando sobra y se tensa cuando el perro tira.
import * as T from 'three'
const {sqrt,max,min,hypot,sin,cos,PI}=Math,N=18,R=5
export function crearCorrea(color='#d6424f',largo=1.22,grueso=.0078){
 const pos=new Float32Array((N+1)*R*3),nor=new Float32Array((N+1)*R*3),ix=[];for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R;ix.push(a,a+R,b,b,a+R,b+R)}
 const g=new T.BufferGeometry(),pa=new T.BufferAttribute(pos,3),na=new T.BufferAttribute(nor,3);pa.setUsage(T.DynamicDrawUsage);na.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('normal',na);g.setIndex(ix)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.7}));m.frustumCulled=false;m.castShadow=true;m.name='Correa'
 let cae=0,vc=0
 // De la mano (a) al collar (b), sin meterse en el suelo. `libre`: cuánta queda suelta, si va enrollada.
 m.pon=(a,b,suelo,dt=1/60,libre=largo)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz)||.01,meta=.42*sqrt(max(0,libre*libre-d*d));vc+=((meta-cae)*140-vc*13)*min(dt,.03);cae+=vc*min(dt,.03)
  const lx=dz/(hypot(dx,dz)||1),lz=-dx/(hypot(dx,dz)||1);for(let i=0;i<=N;i++){const u=i/N,x=a.x+dx*u,z=a.z+dz*u,y=max(suelo+.012,a.y+dy*u-4*u*(1-u)*cae);for(let j=0;j<R;j++){const w=j/R*2*PI,c=cos(w),s=sin(w),k=(i*R+j)*3;pos[k]=x+lx*c*grueso;pos[k+1]=y+s*grueso;pos[k+2]=z+lz*c*grueso;nor[k]=lx*c;nor[k+1]=s;nor[k+2]=lz*c}}
  pa.needsUpdate=na.needsUpdate=true};m.tensa=(a,b)=>hypot(b.x-a.x,b.y-a.y,b.z-a.z)>largo*.94;m.largo=largo
 return m}
