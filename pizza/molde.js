// La masa echada encima de algo redondo: una cabeza, un gorro, una cara. Por dentro sigue siendo la tortita de siempre; aquí se
// reparte por lo que tiene debajo, cuelga por donde puede y se va escurriendo. Es lo último que se le hace, como colgar de la mano.
import * as T from 'three'
const {sin,cos,sqrt,min,max,abs,exp,atan2,acos,PI,random,round}=Math,TAU=2*PI
const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const NT=34,NF=60,LOB=48
// Hasta dónde llega lo de debajo en cada dirección, visto desde dentro: pelo, gorro, nariz. `gordo`: por encima de los mechones, sin meterse entre ellos.
// Si no, solo cuenta la cara, y de la barbilla para abajo no hay nada: lo que pase de ahí cuelga a plomo.
function relieve({puntos:p,tri:I},cy,gordo){
 let A=new Float32Array((NT+1)*NF),B=new Float32Array(A.length)
 const echa=(x,y,z)=>{y-=cy;const r=sqrt(x*x+y*y+z*z);if(r<.02||r>.8||!gordo&&(z<.02||y<-.225))return;const k=round(acos(lim(y/r,-1,1))/PI*NT)*NF+(round(atan2(x,z)/TAU*NF)+NF)%NF;if(r>A[k])A[k]=r}
 for(let i=0;i<p.length;i+=3)echa(p[i],p[i+1],p[i+2]);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;echa((p[a]+p[b]+p[c])/3,(p[a+1]+p[b+1]+p[c+1])/3,(p[a+2]+p[b+2]+p[c+2])/3)}
 const pasa=f=>{for(let t=0;t<=NT;t++)for(let i=0;i<NF;i++)B[t*NF+i]=f(t,i);const q=A;A=B;B=q},en=(t,i)=>A[(t<0?0:t>NT?NT:t)*NF+(i+NF)%NF]
 const polos=()=>{for(const t of [0,NT]){let r=0;for(let i=0;i<NF;i++)r=max(r,A[t*NF+i]);for(let i=0;i<NF;i++)A[t*NF+i]=r}}
 // Los huecos los rellenan los vecinos.
 if(!gordo)for(let t=0;t<=NT;t++)for(let i=0;i<NF;i++){const s=sin(t/NT*PI),z=s*cos(i/NF*TAU);if(cos(t/NT*PI)<-.70&&z>.05&&!A[t*NF+i])A[t*NF+i]=min(.36,.205/max(.3,s))}
 for(let n=0;n<60&&A.includes(0);n++)pasa((t,i)=>{const v=en(t,i);if(v)return v;let s=0,c=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const w=en(t+a,i+b);if(w){s+=w;c++}}return c?s/c:0})
 polos();if(gordo)pasa((t,i)=>.55*en(t,i)+.45*max(en(t,i),en(t-1,i),en(t+1,i),en(t,i-1),en(t,i+1)));for(let n=0;n<(gordo?3:1);n++)pasa((t,i)=>.25*en(t,i)+.125*(en(t-1,i)+en(t+1,i)+en(t,i-1)+en(t,i+1))+.0625*(en(t-1,i-1)+en(t+1,i-1)+en(t-1,i+1)+en(t+1,i+1)));polos()
 return A}
export function crearMolde(m,g){
 const mapas=new WeakMap(),falta=new Float32Array(m.X.length),lob=new Float32Array(LOB+1),c0=new T.Vector3(),c1=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3(),Y=new T.Vector3(0,1,0),q0=new T.Quaternion(),q=new T.Quaternion(),va=[0,0,0],vb=[0,0,0],an=[0,0,0]
 const H={f:'',t:0,k:0,cy:0,A:.1,fino:1,cae:0,sag:0,ancho:0,peso:0,esc:1,ojos:0,mapa:null,ya:false}
 const largo=(x,y,z)=>{const a=H.mapa,u=acos(lim(y,-1,1))/PI*NT,w=(atan2(x,z)/TAU+1)%1*NF,t=min(NT-1,u|0),i=w|0,f=u-t,e=w-i,j=(i+1)%NF,I=i%NF;return (a[t*NF+I]*(1-e)+a[t*NF+j]*e)*(1-f)+(a[(t+1)*NF+I]*(1-e)+a[(t+1)*NF+j]*e)*f}
 // `cr`: la cabeza medida (craneo.js), con la masa ya colgada de ella. `tipo`: 'gorro' cae como una boina; 'careta', por toda la cara; 'pegote', donde se deje.
 // `punto`: por dónde ha dado, en los ejes de la cabeza. `lejos`: cuánto se escurre hacia delante. `entera`: es una figura, no se chafa.
 function echa(cr,{tipo='gorro',punto=null,lejos=.20,entera=false,lado=random()<.5?-1:1}={}){
  const G=tipo==='gorro',cy=G?cr.cima-.28:0;let par=mapas.get(cr);if(!par)mapas.set(cr,par={});H.mapa=par[tipo==='gorro']||(par[tipo==='gorro']=relieve(cr,cy,G))
  Object.assign(H,{f:tipo,t:0,k:0,cy,ya:false,fino:.8,entera,peso:tipo==='pegote'?.55:0,esc:tipo==='pegote'?.9:G&&!entera?1.02:.82,sag:G?(entera?.10:1):tipo==='careta'?.27:.13,ojos:tipo==='careta'?1:0});an.fill(0);va.fill(0);vb.fill(0);H.p=null
  if(punto)c0.set(punto[0],punto[1]-cy,punto[2]).normalize();else c0.copy(Y);if(G){const a=c0.angleTo(Y);if(a>.38)c0.lerp(Y,1-.38/a).normalize()}
  // Hacia dónde se va: la boina, a la frente y un poco de lado; en la cara, hacia abajo.
  c1.copy(c0);if(G)c1.set(c0.x+lado*.34*lejos,c0.y,c0.z+lejos).normalize();else c1.y-=tipo==='careta'?.12:.10;c1.normalize()
  const R=largo(c0.x,c0.y,c0.z);H.ancho=entera||tipo==='pegote'?0:G?lim(.80*R,.15,.225):lim(m.ancho||.18,.180,.200)
  if(G)q0.setFromUnitVectors(Y,c0);else q0.copy(g.quaternion)
  // Por dónde se descuelga más. De boina, tres o cuatro lenguas y casi siempre una en la frente; en la cara, lo de abajo: por arriba se queda pegada.
  const f1=random()*TAU,f2=random()*TAU;for(let i=0;i<=LOB;i++){const a=i/LOB*TAU;v.set(sin(a),0,cos(a)).applyQuaternion(q0);lob[i]=G?max(.58,.84+.28*cos(3*a+f1)+.10*cos(5*a+f2)+.16*max(0,v.z)):.42+1.1*max(0,-v.y)**2*(1+.35*cos(3*a+f1))}lob[LOB]=lob[0]
  H.A=0;for(let i=0;i<m.P.length;i+=3)H.A=max(H.A,sqrt(m.P[i]**2+m.P[i+2]**2));H.A=max(.03,H.A*(g.scale.x||1));m.suelo=0;m.monta=0;m.molde=H}
 // La despegan: lo que se había amoldado se va perdiendo camino de las manos.
 function suelta(){if(!m.molde||H.f==='suelta')return;for(let i=0;i<falta.length;i++)falta[i]=m.X[i]-m.P[i];H.f='suelta';H.t=0;H.k=1}
 H.tick=dt=>{
  H.t+=dt;const t=H.t;if(H.f==='suelta'){H.k*=exp(-13*dt);if(H.k<.012){H.f='';m.molde=null}return}
  const G=H.f==='gorro';if(H.ancho&&t<.55)m.extiende(1-exp(-(t<.25?16:9)*dt),H.ancho)
  H.k=1-exp(-24*t);H.cae=H.sag*(.40*lim(t/.12)+.60*suave((t-.06)/1.15))+(G?.30:.16)*exp(-3.3*t)*sin(13*t)
  c.copy(c0).lerp(c1,suave((t-.40)/(G?2.3:3.2))).normalize();const R=largo(c.x,c.y,c.z);v.set(c.x*R,H.cy+c.y*R,c.z*R);q.setFromUnitVectors(c0,c).multiply(q0);if(H.ya){g.position.lerp(v,1-exp(-30*dt));g.quaternion.slerp(q,1-exp(-26*dt))}else{H.ya=true;g.position.lerp(v,.6);g.quaternion.slerp(q,.6)}
  // Al andar, lo que cuelga va y viene: le llega el tirón de la cabeza.
  const W=g.parent?.matrixWorld.elements;if(!W||!(dt>0))return;if(H.p)for(let i=0;i<3;i++){const u=lim((W[12+i]-H.p[i])/max(dt,.004),-4,4),a=lim((u-va[i])/max(dt,.004),-9,9);va[i]=u;vb[i]+=((-a*.045-an[i])*170-9*vb[i])*min(dt,.03);an[i]=lim(an[i]+vb[i]*min(dt,.03),-.5,.5)}else H.p=[0,0,0];for(let i=0;i<3;i++)H.p[i]=W[12+i]}
 H.pon=(P,X)=>{
  if(H.f==='suelta'){for(let i=0;i<X.length;i++)X[i]=P[i]+falta[i]*H.k;return}
  const e=g.scale.x||1,{x:a,y:b,z:d,w}=g.quaternion,o=g.position,W=g.parent.matrixWorld.elements,k=H.k,cy=H.cy,cx=c.x,cY=c.y,cz=c.z,R=largo(cx,cY,cz)
  const x1=1-2*(b*b+d*d),x2=2*(a*b+w*d),x3=2*(a*d-w*b),y1=2*(a*b-w*d),y2=1-2*(a*a+d*d),y3=2*(b*d+w*a),z1=2*(a*d+w*b),z2=2*(b*d-w*a),z3=1-2*(a*a+b*b)
  // Para abajo, en los ejes de la cabeza: el peso y el meneo.
  let u1=an[0],u2=an[1]-1,u3=an[2],gx=W[0]*u1+W[1]*u2+W[2]*u3,gy=W[4]*u1+W[5]*u2+W[6]*u3,gz=W[8]*u1+W[9]*u2+W[10]*u3;{const l=sqrt(gx*gx+gy*gy+gz*gz)||1;gx/=l;gy/=l;gz/=l}
  let A=.02;const cae=H.cae,A0=H.A
  for(let i=0;i<X.length;i+=3){
   const x=P[i]*e,y=P[i+1]*e,z=P[i+2]*e,l=sqrt(x*x+z*z);if(l>A)A=l
   let tx=x1*x+z1*z,ty=x2*x+z2*z,tz=x3*x+z3*z;{const s=tx*cx+ty*cY+tz*cz;tx-=s*cx;ty-=s*cY;tz-=s*cz;const n=sqrt(tx*tx+ty*ty+tz*tz)||1;tx/=n;ty/=n;tz/=n}
   const th=l/R,s=sin(th),h=cos(th);let dx=cx*h+tx*s,dy=cY*h+ty*s,dz=cz*h+tz*s
   // Se descuelga más cuanto más al borde, y cada lengua a su aire. El canto baja entero, sin estirarse: así acaba gordo y redondo, no en punta.
   const f=(atan2(x,z)/TAU+1)%1*LOB,j=f|0,Lo=lob[j]+(lob[j+1]-lob[j])*(f-j),r_=min(1,l/A0/.84),u=cae*r_*sqrt(r_)*Lo,n1=gx*dx+gy*dy+gz*dz;let qx=gx-n1*dx,qy=gy-n1*dy,qz=gz-n1*dz;dx+=qx*u;dy+=qy*u;dz+=qz*u;{const n=sqrt(dx*dx+dy*dy+dz*dz);dx/=n;dy/=n;dz/=n}
   let alto=y*H.esc*H.fino*(1+.55*u*r_*r_);if(H.ojos&&dz>.3){// Donde pilla los ojos se abre, que por ahí se mira, y la boca se marca.
    const r=largo(dx,dy,dz),X_=(abs(dx*r)-.074)/.043,Y_=(dy*r-.002)/.036,e_=X_*X_+Y_*Y_;alto*=1-1.55*H.k*exp(-e_*sqrt(e_))-.62*exp(-((dx*r)**2/.0024+(dy*r+.108)**2/.0004))}
   const r=largo(dx,dy,dz)+.003+alto,p=H.peso*y,px=dx*r+qx*p-o.x,py=cy+dy*r+qy*p-o.y,pz=dz*r+qz*p-o.z
   X[i]=mez(P[i],(px*x1+py*x2+pz*x3)/e,k);X[i+1]=mez(P[i+1],(px*y1+py*y2+pz*y3)/e,k);X[i+2]=mez(P[i+2],(px*z1+py*z2+pz*z3)/e,k)}
  H.A=A}
 // Lo que se estira, adelgaza: por mucho que cuelgue, no hay más masa que la que había (se le perdona la mitad, que si no parece un trapo).
 H.pesa=v=>{if(H.f&&H.f!=='suelta')H.fino=lim(H.fino*sqrt(1.55*m.vol/max(1e-6,v)),.25,1)}
 return Object.assign(H,{echa,suelta,quita(){H.f='';m.molde=null}})}
