// Una hamaca de rayas entre dos pinos: la tela se comba con lo que pesa quien está dentro, se cierra como
// una vaina cuando se queda vacía y se balancea entera colgada de sus cuerdas. Todo en una sola malla.
import * as T from 'three'
const {sin,cos,max,min,abs,sqrt,hypot,PI}=Math
const NU=28,NV=10,LARGO=1.84,ANCHO=.50,CABOS=9
const mez=(a,b,f)=>a+(b-a)*f,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const TELAS=[['#e4573d','#fff1d6','#f3b23c','#fff1d6','#2f8f9b'],['#2b7fa8','#fdf3de','#8cc7c4','#fdf3de','#f0c04a'],['#3f8a56','#fff2d4','#e9b44c','#fff2d4','#d2583f'],['#c5487a','#fff0da','#f2a65a','#fff0da','#5f7fc0']],CORDEL='#e3d2ad'
const mats=new Map()
// Rayas a lo largo, el hilo que se nota y los flecos de los lados, en un solo dibujo.
export function materialHamaca(i){
 i=((i%TELAS.length)+TELAS.length)%TELAS.length;if(mats.has(i))return mats.get(i)
 const W=128,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),R=TELAS[i],V=384
 const B=[[0,26,0],[26,8,1],[34,22,2],[56,8,1],[64,40,3],[104,10,4],[114,22,1],[136,46,0]];for(const [y,h,k] of B)for(const s of [0,1]){x.fillStyle=R[k];x.fillRect(0,s?V-y-h:y,W,h)}x.fillStyle=R[2];x.fillRect(0,V/2-10,W,20)
 for(let y=0;y<V;y+=3){x.fillStyle=y%2?'rgba(60,30,20,.10)':'rgba(255,255,255,.10)';x.fillRect(0,y,W,1)}for(let q=0;q<W;q+=4)for(let y=(q/4%2)*3;y<V;y+=6){x.fillStyle='rgba(60,30,20,.10)';x.fillRect(q,y,2,3)}
 // Los flecos: de V a V+96, atados de dos en dos.
 x.strokeStyle=R[1];x.lineCap='round';for(let q=0;q<8;q++){const a=q*16+8;x.lineWidth=5;x.beginPath();x.moveTo(a-7,V);x.lineTo(a,V+26);x.moveTo(a+7,V);x.lineTo(a,V+26);x.stroke();x.fillStyle=R[1];x.beginPath();x.arc(a,V+28,5.2,0,7);x.fill();for(const d of [-4,0,4]){x.lineWidth=3.4;x.beginPath();x.moveTo(a,V+30);x.quadraticCurveTo(a+d*.5,V+56,a+d,V+82+((q*5+d)%7));x.stroke()}}
 x.fillStyle=CORDEL;x.fillRect(0,V+104,W,24)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;t.flipY=false
 const m=new T.MeshStandardMaterial({map:t,side:T.DoubleSide,roughness:.92,alphaTest:.42});m.name='Hamaca '+i;mats.set(i,m);return m}
const VT=u=>u*384/512,VF=[384.5/512,470/512],VC=500/512
// `a` y `b`: {x,y,z,r} del eje de cada tronco a la altura del nudo. El origen de la malla es el suelo, en medio.
export function crearHamaca(a,b,suelo,i=0){
 const dx=b.x-a.x,dz=b.z-a.z,n=hypot(dx,dz),ux=dx/n,uz=dz/n,g=Math.atan2(ux,uz),O={x:a.x+ux*(a.r+(n-a.r-b.r)/2),y:suelo,z:a.z+uz*(a.r+(n-a.r-b.r)/2)},d=n-a.r-b.r,ya=a.y-suelo,yb=b.y-suelo,L=LARGO
 const I=[],UV=[];let V=0
 for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++)UV.push(i/NU*9,VT(j/NV));V+=(NU+1)*(NV+1);for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const p=j*(NU+1)+i,q=p+NU+1;I.push(p,q,p+1,p+1,q,q+1)}
 const fle=V;for(let s=0;s<2;s++)for(let k=0;k<2;k++)for(let i=0;i<=NU;i++)UV.push(i/NU*11,VF[k]);for(let s=0;s<2;s++)for(let i=0;i<NU;i++){const p=V+s*2*(NU+1)+i,q=p+NU+1;I.push(p,q,p+1,p+1,q,q+1)}V+=4*(NU+1)
 // Cabos: del borde de la tela a la argolla. Y la soga, de la argolla al pino.
 const cab=V;for(let e=0;e<2;e++)for(let c=0;c<CABOS;c++){for(let k=0;k<2;k++)for(let q=0;q<3;q++)UV.push(.5,VC);const p=V+(e*CABOS+c)*6;for(let q=0;q<3;q++){const w=(q+1)%3;I.push(p+q,p+w,p+3+q,p+w,p+3+w,p+3+q)}}V+=2*CABOS*6
 const sog=V;for(let e=0;e<2;e++){for(let k=0;k<2;k++)for(let q=0;q<5;q++)UV.push(.5,VC);const p=V+e*10;for(let q=0;q<5;q++){const w=(q+1)%5;I.push(p+q,p+w,p+5+q,p+w,p+5+w,p+5+q)}}V+=20
 // Dos vueltas alrededor de cada tronco, que no se mueven.
 const vue=V,VU=18;for(let e=0;e<2;e++)for(let k=0;k<2;k++)for(let i=0;i<=VU;i++)for(let q=0;q<4;q++){UV.push(.5,VC);if(i<VU){const p=V+((e*2+k)*(VU+1)+i)*4,w=(q+1)%4;I.push(p+q,p+w,p+4+q,p+w,p+4+w,p+4+q)}}V+=4*(VU+1)*4
 const P=new Float32Array(V*3),N=new Float32Array(V*3),G=new T.BufferGeometry(),at=(nom,A,k)=>{const q=new T.BufferAttribute(A,k);if(k===3)q.setUsage(T.DynamicDrawUsage);G.setAttribute(nom,q);return q},ap=at('position',P,3),an=at('normal',N,3);at('uv',new Float32Array(UV),2);G.setIndex(I);G.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),d/2+.6)
 const m=new T.Mesh(G,materialHamaca(i));m.name='Hamaca';m.position.set(O.x,O.y,O.z);m.rotation.y=g;m.castShadow=m.receiveShadow=true
 for(const [e,t,y0] of [[0,a,ya],[1,b,yb]])for(let k=0;k<2;k++)for(let i=0;i<=VU;i++){const w=i/VU*2*PI,R=t.r*1.07+.010,cx=0,cz=(e?1:-1)*(d/2+t.r),y=y0+(k-.5)*.030+.012*sin(w+e);for(let q=0;q<4;q++){const f=q*PI/2,p=(vue+((e*2+k)*(VU+1)+i)*4+q)*3,rr=R+.014*cos(f);P[p]=cx+rr*sin(w);P[p+1]=y+.014*sin(f);P[p+2]=cz+rr*cos(w);N[p]=cos(f)*sin(w);N[p+1]=sin(f);N[p+2]=cos(f)*cos(w)}}
 const h={malla:m,g,d,x:O.x,y:O.y,z:O.z,ya,yb,i,peso:0,fi:0,bajo:.66,alto:null}
 // Por dónde va la tela a z metros del centro: su altura colgando recta (sin balanceo).
 let k0=0,b0=0,ym=0
 const eje=z=>ym+(yb-ya)*z/d,curva=z=>{const q=min(abs(z),L/2);return b0+k0*q*q+(abs(z)>L/2?k0*L*(abs(z)-L/2):0)+(yb-ya)*z/d*.5}
 h.eje=()=>ym;h.tela=z=>curva(z)
 // `peso`: 0 vacía, 1 con alguien dentro; `fi`: balanceo en radianes; `hoyo`: cuánto se hunde donde está la cadera.
 // `pata`: por qué lado sale una pierna (-1 a 1; 0, por ninguno): ahí el borde cede.
 h.pon=(peso,fi,{hoyo=0,en=.1,baja=.40,pata=0}={})=>{
  h.peso=peso;h.fi=fi;ym=(ya+yb)/2;b0=mez(.70,baja,peso);k0=(ym-b0)/(L*L/4+L*(d-L)/2);const cf=cos(fi),sf=sin(fi),W=(NU+1)*(NV+1)
  const pon=(o,x,y,z)=>{const D=eje(z)-y;P[o]=x*cf+D*sf;P[o+1]=eje(z)-D*cf+x*sf;P[o+2]=z}
  for(let i=0;i<=NU;i++){
   const u=i/NU*2-1,z=u*L/2*(1-.03*(1-peso)),cede=.60*abs(pata)*Math.exp(-(((z-.36)/.15)**2)),bo=1-abs(u)**2.6,an_=ANCHO*mez(.20,1,sqrt(max(0,bo))),T0=mez(2.55,1.12,peso*sv(bo*1.6)),R=an_/T0,y0=curva(z)-hoyo*Math.exp(-(((z-en)/.26)**2))
   for(let j=0;j<=NV;j++){const q=(j/NV*2-1)*T0*((j-NV/2)*pata>0?1-cede:1),ar=.006*sin(q*9+u*7)*(1-peso);pon((j*(NU+1)+i)*3,(R+ar)*sin(q),y0+R*(1-cos(q)),z)}
   // Los flecos cuelgan del borde.
   for(let s=0;s<2;s++){const q=(s?1:-1)*T0*((s-.5)*pata>0?1-cede:1),x=R*sin(q),y=y0+R*(1-cos(q));pon((fle+s*2*(NU+1)+i)*3,x,y,z);const o=(fle+(s*2+1)*(NU+1)+i)*3;pon(o,x+(s?.020:-.020)*peso+.012*sin(u*17+fi*9),y-.125*sqrt(max(.12,bo)),z)}}
  // Las normales de la tela, de sus vecinas.
  for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const o=(j*(NU+1)+i)*3,l=(j*(NU+1)+max(0,i-1))*3,r=(j*(NU+1)+min(NU,i+1))*3,t=(max(0,j-1)*(NU+1)+i)*3,w=(min(NV,j+1)*(NU+1)+i)*3,ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=P[r+2]-P[l+2],bx=P[w]-P[t],by=P[w+1]-P[t+1],bz=P[w+2]-P[t+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const q=1/(hypot(nx,ny,nz)||1);N[o]=nx*q;N[o+1]=ny*q;N[o+2]=nz*q}
  for(let s=0;s<2;s++)for(let i=0;i<=NU;i++){const e=((s?NV:0)*(NU+1)+i)*3;for(let k=0;k<2;k++){const o=(fle+(s*2+k)*(NU+1)+i)*3;N[o]=(s?1:-1)*.8;N[o+1]=.6;N[o+2]=0}}
  for(let e=0;e<2;e++){
   const s=e?1:-1,zr=s*(L/2+min(.36,(d-L)/2*.55)),q=v0;q.set(0,curva(zr)+.02,zr);const ar=[...girado(q,cf,sf,eje)],i=e?NU:0
   for(let c=0;c<CABOS;c++){const j=Math.round(c/(CABOS-1)*NV),o=(j*(NU+1)+i)*3;cabo(P,N,cab+(e*CABOS+c)*6,[P[o],P[o+1],P[o+2]],ar,.0042,3)}
   cabo(P,N,sog+e*10,ar,[0,e?yb:ya,s*(d/2+.02)],.0135,5)}
  ap.needsUpdate=an.needsUpdate=true}
 return h}
const v0=new T.Vector3(),D=new T.Vector3(),E=new T.Vector3(),F=new T.Vector3()
const girado=(q,c,s,eje)=>{const d=eje(q.z)-q.y;return [q.x*c+d*s,eje(q.z)-d*c+q.x*s,q.z]}
// Un cordel de a a b, en `n` caras.
function cabo(P,N,o,a,b,r,n){D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();E.set(-D.y,D.x,0);if(E.lengthSq()<.01)E.set(1,0,0);E.addScaledVector(D,-E.dot(D)).normalize();F.crossVectors(D,E);for(let k=0;k<2;k++){const q=k?b:a;for(let i=0;i<n;i++){const w=i/n*2*PI,c=cos(w),s=sin(w),p=(o+k*n+i)*3,x=E.x*c+F.x*s,y=E.y*c+F.y*s,z=E.z*c+F.z*s;P[p]=q[0]+x*r;P[p+1]=q[1]+y*r;P[p+2]=q[2]+z*r;N[p]=x;N[p+1]=y;N[p+2]=z}}}
