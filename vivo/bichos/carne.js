// Carne: cuerpos blandos hechos de tubos, bolas, láminas, púas y mechones en una sola malla.
// En cada fotograma se dice por dónde va la espina y cómo de gorda es, y la piel se amolda:
// nada de piezas rígidas girando. Los ejes: +z delante, +y arriba, +x a su izquierda.
import * as T from 'three'
import {deshace} from '../../luz-personas.js'
const {sin,cos,min,max,abs,PI,sqrt,hypot}=Math,TAU=2*PI,tinta=new T.Color(),tinta2=new T.Color(),ANCHO=[.62,1,.88,.52,0]
const pico=Array.from({length:3},(_,i)=>[cos(i*TAU/3),sin(i*TAU/3)])
const vuelo=Array.from({length:5},(_,i)=>sin(PI*min(1,i/4*.86)))
const nudo=()=>({x:0,y:0,z:0,a:.01,b:.01,c:.01,lx:1,ly:0,lz:0})
// tubos: {k nudos, n anillos, m lados, puntas:[cuánto se redondea cada extremo], pinta(u,ang,x,y)}
//   ang: 0 su izquierda · PI/2 el lomo · PI su derecha · 3PI/2 la barriga
// bolas: {n, pinta(x,y,z)} · laminas: {nu, nv, forma(u,v)→[fuera,delante], pinta(u,v)} · puas: {tubo, lista:[[u,ang,largo,ancho,color,punta,tumba,desde]]}
// mechones: {tubo, lista:[[u,ang,largo,medio ancho,raíz,punta,rumbo (1 delante, -1 atrás),vuelo]]} · pelo largo que cae por su peso
export function crearCarne(nombre,{tubos=[],bolas=[],laminas=[],puas=[],mechones=[]},{roza=.8,radio=.6}={}){
 const I=[],C=[];let V=0;const tono=c=>{tinta.set(c);C.push(tinta.r,tinta.g,tinta.b)}
 const caps=(u,[p,q])=>{let k=1,d=0;if(p&&u<p){const e=1-u/p;k=sqrt(max(0,1-e*e));d=-e}if(q&&u>1-q){const e=1-(1-u)/q;k=sqrt(max(0,1-e*e));d=e}return [k,d]}
 for(const t of tubos){
  const {k,n,m}=t;t.puntas||=[.1,.1];t.q=Array.from({length:k},nudo);t.ini=V;t.ix=new Uint8Array(n*4);t.W=new Float32Array(n*4);t.D=new Float32Array(n*4);t.cap=new Float32Array(n);t.cd=new Float32Array(n);t.P=new Float32Array(n*3);t.S=new Float32Array(n*3);t.N=new Float32Array(n*3);t.R=new Float32Array(n*4)
  // La espina gira y se dobla, pero la mayoría de sus secciones conserva
  // los tres radios. Guardar la longitud de cada normal antes de inclinarla.
  t.longitudes=new Float64Array(n*m)
  for(let i=0;i<n;i++){const u=t.reparte?t.reparte(i/(n-1)):i/(n-1),s=u*(k-1),j=min(k-2,s|0),f=s-j,f2=f*f,f3=f2*f
   const w=[-.5*f+f2-.5*f3,1-2.5*f2+1.5*f3,.5*f+2*f2-1.5*f3,-.5*f2+.5*f3],d=[-.5+2*f-1.5*f2,-5*f+4.5*f2,.5+4*f-4.5*f2,-f+1.5*f2]
   for(let e=0;e<4;e++){t.ix[i*4+e]=max(0,min(k-1,j+e-1));t.W[i*4+e]=w[e];t.D[i*4+e]=d[e]}
   const [c,e]=caps(u,t.puntas);t.cap[i]=max(.0015,c);t.cd[i]=e
   for(let l=0;l<m;l++)tono(t.pinta?t.pinta(u,l/m*TAU,l,i):'#ffffff')}
  for(let i=0;i<n-1;i++)for(let l=0;l<m;l++){const a=V+i*m+l,b=V+i*m+(l+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
  V+=n*m}
 for(const b of bolas){const n=b.n||10,m=(n*.7|0)+2;b.ini=V;b.q={x:0,y:0,z:0,r:.01,ry:1,g:0};b.dir=[]
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const f=i/m*PI,a=j/n*TAU,x=sin(f)*sin(a),y=cos(f),z=sin(f)*cos(a);b.dir.push(x,y,z);tono(b.pinta?b.pinta(x,y,z):'#ffffff')}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=V+i*(n+1)+j,c=a+n+1;I.push(a,c,a+1,a+1,c,c+1)}V+=(m+1)*(n+1)}
 for(const l of laminas){const {nu,nv}=l;l.ini=V;l.q={x:0,y:0,z:0,s:l.s||1,k:1,alza:0,barre:0,curva:0,cabecea:0,codo:0};l.pl=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [a,b]=l.forma(i/nu,j/nv);l.pl.push(a,b);tono(l.pinta(i/nu,j/nv,a,b))}
  // Hacia arriba queda siempre el haz, se dibuje la lámina en el sentido que se dibuje.
  const P=(i,j)=>l.pl.slice((j*(nu+1)+i)*2,(j*(nu+1)+i)*2+2);let area=0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=P(i,j),p=P(i+1,j),q=P(i,j+1);area+=(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0])}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=V+j*(nu+1)+i,c=a+nu+1;if(area*(l.s||1)<0)I.push(a,a+1,c,a+1,c+1,c);else I.push(a,c,a+1,a+1,c,c+1)}V+=(nu+1)*(nv+1)}
 for(const p of puas){p.ini=V;p.q={k:1,tumba:0};for(const [, , , ,c,c2] of p.lista){tono(c);tono(c);tono(c);tono(c2||c);I.push(V,V+1,V+3,V+1,V+2,V+3,V+2,V,V+3);V+=4}}
 for(const p of mechones){p.ini=V;p.q={k:1,gx:0,gy:-1,atras:0,mece:0,abre:0};for(const [, , , ,c,c2] of p.lista){for(let r=0;r<5;r++){tinta.set(c).lerp(tinta2.set(c2||c),r/4);for(let e=0;e<(r<4?2:1);e++)C.push(tinta.r,tinta.g,tinta.b)}for(let r=0;r<3;r++){const a=V+r*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}I.push(V+6,V+7,V+8);V+=9}}
 const pos=new Float32Array(V*3),nor=new Float32Array(V*3),g=new T.BufferGeometry(),A=(n,a)=>{const b=new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b},ap=A('position',pos),an=A('normal',nor)
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(0,.1,0),radio)
 const malla=new T.Mesh(g,piel(roza));malla.name=nombre;malla.castShadow=malla.receiveShadow=true
 const por={};for(const o of [...tubos,...bolas,...laminas,...puas,...mechones])if(o.id)por[o.id]=o
 function amoldaTubo(t){
  const {n,m,q,W,D,ix,P,S,N,R,cap,cd,longitudes}=t,co=lados(m)
  for(let i=0;i<n;i++){let x=0,y=0,z=0,a=0,b=0,c=0,sx=0,sy=0,sz=0,tx=0,ty=0,tz=0
   for(let e=0;e<4;e++){const o=q[ix[i*4+e]],w=W[i*4+e],d=D[i*4+e];x+=o.x*w;y+=o.y*w;z+=o.z*w;a+=o.a*w;b+=o.b*w;c+=o.c*w;sx+=o.lx*w;sy+=o.ly*w;sz+=o.lz*w;tx+=o.x*d;ty+=o.y*d;tz+=o.z*d}
   let h=hypot(tx,ty,tz)||1;tx/=h;ty/=h;tz/=h;const e=sx*tx+sy*ty+sz*tz;sx-=e*tx;sy-=e*ty;sz-=e*tz;h=hypot(sx,sy,sz)||1;sx/=h;sy/=h;sz/=h
   P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;S[i*3]=sx;S[i*3+1]=sy;S[i*3+2]=sz;N[i*3]=ty*sz-tz*sy;N[i*3+1]=tz*sx-tx*sz;N[i*3+2]=tx*sy-ty*sx;const k=cap[i]
   const j=i*4,ancho=R[j],alto=R[j+1],bajo=R[j+2]
   R[j]=max(.0002,a*k);R[j+1]=max(.0002,b*k);R[j+2]=max(.0002,c*k)
   if(R[j]!==ancho||R[j+1]!==alto||R[j+2]!==bajo){
    for(let l=0;l<m;l++){
     const sn=co[l*2+1]
     longitudes[i*m+l]=hypot(co[l*2]*(sn>0?R[j+1]:R[j+2]),sn*R[j])||1
    }
   }
  }
  let v=t.ini*3
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],sx=S[i*3],sy=S[i*3+1],sz=S[i*3+2],nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],a=R[i*4],b=R[i*4+1],c=R[i*4+2],tx=sy*nz-sz*ny,ty=sz*nx-sx*nz,tz=sx*ny-sy*nx
   const i0=i?i-1:0,i1=i<n-1?i+1:i,ds=hypot(P[i1*3]-P[i0*3],P[i1*3+1]-P[i0*3+1],P[i1*3+2]-P[i0*3+2])||1,pend=-(R[i1*4]+R[i1*4+1]-R[i0*4]-R[i0*4+1])/(2*ds),e=cd[i]||pend/sqrt(1+pend*pend),f=sqrt(max(0,1-e*e))
   for(let l=0;l<m;l++){const cs=co[l*2],sn=co[l*2+1],h=sn>0?b:c;pos[v]=x+sx*a*cs+nx*h*sn;pos[v+1]=y+sy*a*cs+ny*h*sn;pos[v+2]=z+sz*a*cs+nz*h*sn
    let ax=cs*h,ay=sn*a;const w=f/longitudes[i*m+l];ax*=w;ay*=w;nor[v]=sx*ax+nx*ay+tx*e;nor[v+1]=sy*ax+ny*ay+ty*e;nor[v+2]=sz*ax+nz*ay+tz*e;v+=3}}
 }
 // Un punto de la piel de un tubo, por si hay que apoyar algo encima.
 function piel_(t,u,ang,v,nv){const s=u*(t.n-1),i=min(t.n-2,s|0),f=s-i,j=i+1,L=(A,k)=>A[i*3+k]*(1-f)+A[j*3+k]*f,r=k=>t.R[i*4+k]*(1-f)+t.R[j*4+k]*f,cs=cos(ang),sn=sin(ang),a=r(0),h=sn>0?r(1):r(2)
  for(let k=0;k<3;k++){v[k]=L(t.P,k)+L(t.S,k)*a*cs+L(t.N,k)*h*sn;nv[k]=L(t.S,k)*cs*h+L(t.N,k)*sn*a}const w=1/(hypot(nv[0],nv[1],nv[2])||1);nv[0]*=w;nv[1]*=w;nv[2]*=w}
 const pp=[0,0,0],pn=[0,0,0] // `suave`: el pelo toma la luz de la piel de la que sale, y se lee como manto y no como púas
 function amolda(){
  for(const t of tubos)amoldaTubo(t)
  for(const b of bolas){const {x,y,z,r,ry,g}=b.q,d=b.dir,cg=cos(g),sg=sin(g);let v=b.ini*3;for(let i=0;i<d.length;i+=3){const X=d[i]*cg+d[i+2]*sg,Z=d[i+2]*cg-d[i]*sg;pos[v]=x+X*r;pos[v+1]=y+d[i+1]*r*ry;pos[v+2]=z+Z*r;nor[v]=X;nor[v+1]=d[i+1];nor[v+2]=Z;v+=3}}
  for(const l of laminas){const {x,y,z,s,k,alza,barre,curva,cabecea,codo}=l.q,cb=cos(barre),sb=sin(barre),pl=l.pl,ch=sin(cabecea);let v=l.ini*3
   for(let i=0;i<pl.length;i+=2){const a=pl[i]*k,b=pl[i+1]*k,A=a*cb+b*sb,B=b*cb-a*sb,w=codo&&a>codo*k?alza+curva*(1.9):alza+curva*(codo?0:a/(k||1));let X,Y;if(codo&&a>codo*k){const c0=codo*k;X=cos(alza)*c0+cos(w)*(A-c0);Y=sin(alza)*c0+sin(w)*(A-c0)}else{X=cos(w)*A;Y=sin(w)*A}
    pos[v]=x+s*X;pos[v+1]=y+Y+B*ch;pos[v+2]=z+B;nor[v]=-s*sin(w);nor[v+1]=cos(w);nor[v+2]=-ch;v+=3}}
  for(const p of puas){const t=por[p.tubo];let v=p.ini*3;const K=p.q.k,B=p.q.tumba
   for(const [u,ang,L,an_,,,tb=0,de=0] of p.lista){piel_(t,u,ang,pp,pn);const i=min(t.n-1,u*(t.n-1)|0),tx=t.S[i*3+1]*t.N[i*3+2]-t.S[i*3+2]*t.N[i*3+1],ty=t.S[i*3+2]*t.N[i*3]-t.S[i*3]*t.N[i*3+2],tz=t.S[i*3]*t.N[i*3+1]-t.S[i*3+1]*t.N[i*3],q=tb+B
    let dx=pn[0]*cos(q)-tx*sin(q),dy=pn[1]*cos(q)-ty*sin(q),dz=pn[2]*cos(q)-tz*sin(q);const ax=pn[1]*tz-pn[2]*ty,ay=pn[2]*tx-pn[0]*tz,az=pn[0]*ty-pn[1]*tx,w=an_*K;if(de){pp[0]+=dx*L*K*de;pp[1]+=dy*L*K*de;pp[2]+=dz*L*K*de}const Lq=L*(1-de)
    const S=p.suave;for(let e=0;e<3;e++){const c=pico[e][0]*w,s=pico[e][1]*w;pos[v]=pp[0]+ax*c+tx*s;pos[v+1]=pp[1]+ay*c+ty*s;pos[v+2]=pp[2]+az*c+tz*s;if(S){nor[v]=pn[0];nor[v+1]=pn[1];nor[v+2]=pn[2]}else{nor[v]=dx*.5+ax*c/w*.8;nor[v+1]=dy*.5+ay*c/w*.8;nor[v+2]=dz*.5+az*c/w*.8}v+=3}
    pos[v]=pp[0]+dx*Lq*K;pos[v+1]=pp[1]+dy*Lq*K;pos[v+2]=pp[2]+dz*Lq*K;if(S){nor[v]=pn[0];nor[v+1]=pn[1]+.25;nor[v+2]=pn[2]}else{nor[v]=dx;nor[v+1]=dy;nor[v+2]=dz}v+=3}}
  for(const p of mechones){const t=por[p.tubo],{k:K,gx,gy,atras,mece,abre}=p.q;let v=p.ini*3,n=0
   for(const [u,ang,l0,an_,,,ru=-1,vu=.3] of p.lista){
    piel_(t,u,ang,pp,pn);n++;const i=min(t.n-1,u*(t.n-1)|0),tx=t.S[i*3+1]*t.N[i*3+2]-t.S[i*3+2]*t.N[i*3+1],ty=t.S[i*3+2]*t.N[i*3]-t.S[i*3]*t.N[i*3+2],tz=t.S[i*3]*t.N[i*3+1]-t.S[i*3+1]*t.N[i*3]
    // Hacia dónde se peina: a lo largo del cuerpo, y lo que el peso tire de él sin salirse de la piel.
    const gn=gx*pn[0]+gy*pn[1],a=ru*.8-atras,Gx=gx-gn*pn[0],Gy=gy-gn*pn[1],Gz=-gn*pn[2];let fx=tx*a+Gx*1.2,fy=ty*a+Gy*1.2,fz=tz*a+Gz*1.2;let h=hypot(fx,fy,fz)||1;fx/=h;fy/=h;fz/=h
    const wx=pn[1]*fz-pn[2]*fy,wy=pn[2]*fx-pn[0]*fz,wz=pn[0]*fy-pn[1]*fx,L=l0*K,V0=an_*(.10+.07*(n%4)),onda=sin(n*1.7)
    for(let r=0;r<5;r++){const s=r/4,al=V0+(vu+abre)*L*vuelo[r]*.5,w=an_*ANCHO[r],m=mece*L*s*s*onda,q=L*s
     const x=pp[0]+fx*q+pn[0]*al+wx*m+gx*L*.16*s*s,y=pp[1]+fy*q+pn[1]*al+wy*m+gy*L*.16*s*s,z=pp[2]+fz*q+pn[2]*al+wz*m
     for(let e=0;e<(r<4?2:1);e++){const c=r<4?(e?-1:1):0;pos[v]=x+wx*w*c;pos[v+1]=y+wy*w*c;pos[v+2]=z+wz*w*c;nor[v]=pn[0]+wx*.42*c+fx*(s-.35)*.5;nor[v+1]=pn[1]+wy*.42*c+fy*(s-.35)*.5;nor[v+2]=pn[2]+wz*.42*c+fz*(s-.35)*.5;v+=3}}}}
  ap.needsUpdate=an.needsUpdate=true}
 return {malla,por,amolda,piel:(id,u,ang,v,n)=>piel_(por[id],u,ang,v,n),
  // Poner los nudos de un tubo: [x,y,z, ancho, alto, (vientre)] por nudo, y hacia dónde queda su lado.
  tubo(id,L,lado){const q=por[id].q;for(let i=0;i<q.length;i++){const o=q[i],l=L[i];o.x=l[0];o.y=l[1];o.z=l[2];o.a=l[3];o.b=l[4]??l[3];o.c=l[5]??o.b;if(lado){o.lx=lado[0];o.ly=lado[1];o.lz=lado[2]}}},
  bola(id,x,y,z,r,ry=1,g=0){const q=por[id].q;q.x=x;q.y=y;q.z=z;q.r=r;q.ry=ry;q.g=g},
  lamina(id,o){Object.assign(por[id].q,o)},pua(id,o){Object.assign(por[id].q,o)},mechon(id,o){Object.assign(por[id].q,o)}}
}
const mats=new Map(),piel=r=>{if(!mats.has(r)){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:r,side:T.DoubleSide});m.onBeforeCompile=deshace;mats.set(r,m)}return mats.get(r)}
const tabla=new Map(),lados=m=>{if(!tabla.has(m)){const a=new Float32Array(m*2);for(let i=0;i<m;i++){a[i*2]=cos(i/m*TAU);a[i*2+1]=sin(i/m*TAU)}tabla.set(m,a)}return tabla.get(m)}
// El color de un ojo: negro brillante con su destello, del lado de la luz.
export const ojo=(iris='#17141c',aro)=>(x,y,z)=>x*.35+y*.72+z*.58>.93?'#ffffff':aro&&max(abs(x))<.55&&abs(y)>.72?aro:iris
// Una cadena de muelles: colas, orejas y todo lo que llega tarde.
export class Cadena{constructor(n,w=11,z=.34){this.x=new Float32Array(n);this.v=new Float32Array(n);this.w=w;this.z=z}
 va(meta,dt){const n=max(1,Math.ceil(dt*90)),h=dt/n;for(let s=0;s<n;s++){let m=meta;for(let i=0;i<this.x.length;i++){const w=this.w*(1-.07*i);this.v[i]+=((m-this.x[i])*w*w-2*this.z*w*this.v[i])*h;this.x[i]+=this.v[i]*h;m=this.x[i]}}return this.x}}
