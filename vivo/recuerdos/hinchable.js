// El pato de goma, del trapo al flotador: la misma malla sin aire, a medias o a reventar. Los tres trozos
// (el aro, la cabeza y los ojos) se deforman a la vez, y la cabeza va suelta, con su propio peso.
import * as T from 'three'
import {geometriaAccesorio} from '../../bici.js'
import {patoCuerpo,patoCabeza,ojos} from '../../juguetes.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI}=Math,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mz=(a,b,f)=>a+(b-a)*f
export const VALVULA=new T.Vector3(.183,0,-.229),CUELLO=[0,.106,.181]
export function crearHinchable(){
 const g=new T.Group(),goma=new T.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.016,side:T.DoubleSide});g.name='Pato hinchable'
 const trozo=(nombre,dibujo)=>{const base=geometriaAccesorio(nombre,dibujo),q=new T.BufferGeometry(),P=base.attributes.position.array,N=base.attributes.normal.array;for(const k of ['color'])q.setAttribute(k,base.attributes[k]);q.setIndex(base.index);const p=new T.BufferAttribute(new Float32Array(P.length),3),n=new T.BufferAttribute(new Float32Array(N.length),3);p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);q.setAttribute('position',p);q.setAttribute('normal',n);const m=new T.Mesh(q,goma);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.name=nombre+' suelto';g.add(m);return {P,N,p,n,m}}
 const aro=trozo('Flotador de marinero',patoCuerpo),cab=trozo('Pato de goma',patoCabeza),oj=trozo('Ojitos',ojos),V0=atan2(VALVULA.x,VALVULA.z)
 // De cada punto del aro: su ángulo, a qué distancia del centro queda y cuánto tarda en llegarle el aire.
 const n=aro.P.length/3,A=new Float32Array(n),R=new Float32Array(n),D=new Float32Array(n);for(let i=0;i<n;i++){const x=aro.P[i*3],z=aro.P[i*3+2];A[i]=atan2(x,z);R[i]=hypot(x,z)||1e-4;let d=abs(A[i]-V0);if(d>PI)d=2*PI-d;D[i]=d/PI}
 const e={aire:0,// de 0 a 1, y algo más si está a reventar
  rueda:1.5,cae:0,// la cabeza: tumbada de lado y volcada hacia delante
  vr:0,vc:0,onda:0,fase:0,aprieta:0,sobre:0,parpa:1,mira:0}
 function pon(){
  const a=e.aire,bien=max(0,a-1),q=e.aprieta,sx=1-.26*q,sy=1+.34*q,sz=1+.10*q,p=aro.p.array,N=aro.n.array,P=aro.P,Q=aro.N
  for(let i=0;i<n;i++){const j=i*3,x=P[j],y=P[j+1],z=P[j+2],h=sv(a*1.6-D[i]*.62),w=1-h,k=mz(1.20,1,h)*(1+bien*.35),ky=mz(.10,1,h)*(1+bien),ang=A[i],r=R[i],rr=(.170+(r-.170)*k)/r
   const u=ang*7+1.3,v=ang*13+r*40,arruga=w*(.0085*sin(u)+.0055*sin(v)+.004*sin(x*61+z*37)),d1=w*(.0595*cos(u)+.0715*cos(v))/r,c=cos(ang),s=sin(ang)
   let X=x*rr*sx,Y=y*ky*sy+arruga+w*.010,Z=z*rr*sz;const lejos=max(0,.17-Z);Y+=e.onda*sin(e.fase+(Z+.2)*7)*(.2+Z+.2)-e.sobre*(X*X+Z*Z)*2.3
   p[j]=X;p[j+1]=Y;p[j+2]=Z;let nx=Q[j]/k,ny=Q[j+1]/ky,nz=Q[j+2]/k;const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const f=ny*d1*1.5;nx-=c*f;nz+=s*f;if(e.sobre){nx+=ny*4.6*X*e.sobre;nz+=ny*4.6*Z*e.sobre}const m=hypot(nx,ny,nz)||1;N[j]=nx/m;N[j+1]=ny/m;N[j+2]=nz/m}
  aro.p.needsUpdate=aro.n.needsUpdate=true
  // El cuello sale de delante; la cabeza rueda y se vuelca sobre él, y sin aire es una silueta plana.
  const hl=sv((a-.42)/.40),grueso=mz(.10,1,hl)*(1+bien*.8),gordo=(1+bien*.5)*(1+.12*q),cr=cos(e.rueda),sr=sin(e.rueda),cc=cos(e.cae),sc=sin(e.cae),cm=cos(e.mira),sm=sin(e.mira),hf=sv(a*1.6-.55),ny0=mz(.018,CUELLO[1],hf)*sy-e.sobre*.075,nz0=CUELLO[2]*mz(1.06,1,hf)
  const gira=(o,dy,ab)=>{const P=o.P,Q=o.N,p=o.p.array,N=o.n.array;for(let j=0;j<P.length;j+=3){
   let x=P[j],y=P[j+1]*ab,z=P[j+2];y+=dy;const w=(1-hl)*.007*sin(y*47+z*39);let X=x*grueso*gordo+w,Y=y*gordo,Z=z*gordo,nx=Q[j]/grueso,ny=Q[j+1],nz=Q[j+2]
   let t=X*cm+Z*sm;Z=Z*cm-X*sm;X=t;t=nx*cm+nz*sm;nz=nz*cm-nx*sm;nx=t
   t=X*cr+Y*sr;Y=Y*cr-X*sr;X=t;t=nx*cr+ny*sr;ny=ny*cr-nx*sr;nx=t
   t=Y*cc-Z*sc;Z=Z*cc+Y*sc;Y=t;t=ny*cc-nz*sc;nz=nz*cc+ny*sc;ny=t
   p[j]=X;p[j+1]=Y+ny0;p[j+2]=Z+nz0;const m=hypot(nx,ny,nz)||1;N[j]=nx/m;N[j+1]=ny/m;N[j+2]=nz/m}o.p.needsUpdate=o.n.needsUpdate=true}
  gira(cab,0,1);gira(oj,.096,max(.09,e.parpa)*(1+.35*q))}
 pon()
 return {g,e,pon,
  // La cabeza va a donde le toca con más o menos fuerza según el aire que tenga.
  cabeza(dt,rueda,cae,k=1){const h=min(dt,1/30),f=mz(26,190,sv((e.aire-.5)/.4))*k,r=mz(5.5,8.5,sv((e.aire-.5)/.4));e.vr+=(f*(rueda-e.rueda)-r*e.vr)*h;e.rueda+=e.vr*h;e.vc+=(f*(cae-e.cae)-r*e.vc)*h;e.cae+=e.vc*h},
  // Dónde queda un punto del pato sin deformar (la válvula, el pico…), en el mundo.
  punto(v,out){return g.localToWorld(out.copy(v))},
  quita(){g.parent?.remove(g);for(const o of [aro,cab,oj])o.m.geometry.dispose();goma.dispose()}}
}
