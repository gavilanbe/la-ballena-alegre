// Figuras que salen de las manos: nadie las elige. Se mira cómo ha quedado la masa y, si se parece a algo, se le ponen los ojos.
import * as T from 'three'
import {deshace} from '../luz-personas.js'
import {NODOS} from './masa.js'
const {min,max,abs,sin,cos,exp,hypot,atan2,PI,sqrt,random}=Math
const lim=(v,a,b)=>v<a?a:v>b?b:v,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
export const FIGURA={gato:{t:'¡Un gato!',son:'miau',tono:1.35},conejo:{t:'¡Un conejo!',son:'pompa'},ballena:{t:'¡La Ballena Alegre!',son:'chorrito'},caracol:{t:'¡Un caracol!',son:'pompa',tono:.8},serpiente:{t:'¡Ssss… una serpiente!',son:'desinfla',tono:1.5},
 rosquilla:{t:'¡Una rosquilla!',son:'pompa'},cara:{t:'¡Se está riendo!',son:'risita'},estrella:{t:'¡Una estrella de mar!',son:'chispita'},erizo:{t:'¡Un erizo!',son:'olisqueo'},tortuga:{t:'¡Una tortuga!',son:'pompa',tono:.7},luna:{t:'¡Una luna!',son:'chispita',tono:.8}}
// ── Lo que se le pega encima: ojos de aceituna y agujas de pino. Cada cosa va atada a un punto de la piel ──
export function crearPegado(m){
 const NO=22,NA=18,ojo=new T.MeshStandardMaterial({color:'#1d1712',roughness:.22}),ag=new T.MeshStandardMaterial({color:'#ffffff',roughness:.8});ojo.onBeforeCompile=ag.onBeforeCompile=deshace
 const O=new T.InstancedMesh(new T.SphereGeometry(1,12,9),ojo,NO),A=new T.InstancedMesh(new T.CylinderGeometry(.0011,.0016,1,5).translate(0,.5,0),ag,NA),u=new T.Object3D(),V=new T.Vector3(),Y=new T.Vector3(0,1,0),Q=new T.Quaternion(),q2=new T.Quaternion(),c=new T.Color()
 for(const q of [O,A]){q.frustumCulled=false;q.count=0;q.castShadow=true}O.name='Ojos de aceituna';A.name='Agujas pegadas';for(let i=0;i<NA;i++)A.setColorAt(i,c.set(['#a9793f','#8a5f30','#c79a58','#7c6a35'][i%4]))
 const ojos=[],agujas=[]
 const o={O,A,ojos,agujas,
  // El punto de la piel que hay ahí.
  cerca(x,y,z){let b=0,d0=1e9;for(let i=0;i<m.N;i++){const j=i*3,d=(m.X[j]-x)**2+(m.X[j+1]-y)**2+(m.X[j+2]-z)**2;if(d<d0){d0=d;b=i}}return b},
  ojo(i,r=.0048,hondo=.25,tallo=0){if(ojos.length<NO)ojos.push({i,r,hondo,t:0,tallo})},
  // Una aguja: por dónde entra, cuánto sale, cuánto se tumba y hacia dónde.
  aguja(i,l=.05,tumba=.9,gira=random()*6.28,suya=false){if(agujas.length<NA)agujas.push({i,l,tumba,gira,t:0,suya})},
  quita(k){return agujas.splice(k,1)[0]},vacia(todo){ojos.length=0;for(let k=agujas.length-1;k>=0;k--)if(todo||agujas[k].suya)agujas.splice(k,1)},
  punta(q,out=V){const j=q.i*3;return out.set(m.X[j],m.X[j+1],m.X[j+2])},
  // Para la partida: números enteros y pequeños. Los ojos en `o`, las agujas en `a`.
  empaqueta(){const r={},R=Math.round;if(ojos.length)r.o=ojos.map(q=>[q.i,R(q.r*1e4),R(q.hondo*100),q.tallo||0]);if(agujas.length)r.a=agujas.map(q=>[q.i,R(q.l*1e3),R(q.tumba*100),R(q.gira%(2*PI)*100),q.suya?1:0]);return r},
  desempaqueta(q){o.vacia(true);for(const [i,r,h,t] of q.o||[])o.ojo(i,r/1e4,h/100,t||0);for(const [i,l,t,g,s] of q.a||[])o.aguja(i,l/1e3,t/100,g/100,!!s);for(const w of [...ojos,...agujas])w.t=9},
  pinta(dt){
   let n=0;for(const q of agujas){q.t+=dt;const j=q.i*3;V.set(m.nor[j],m.nor[j+1],m.nor[j+2]);Q.setFromUnitVectors(Y,V);q2.setFromAxisAngle(V,q.gira);Q.premultiply(q2);q2.setFromAxisAngle(V.set(1,0,0),q.tumba);Q.multiply(q2);const k=min(1,q.t*7);u.position.set(m.X[j]-m.nor[j]*.004,m.X[j+1]-m.nor[j+1]*.004,m.X[j+2]-m.nor[j+2]*.004);if(q.saca)u.position.addScaledVector(V.set(0,1,0).applyQuaternion(Q),q.saca*.055);u.quaternion.copy(Q);u.scale.set(1,q.l*k,1);u.updateMatrix();A.setMatrixAt(n++,u.matrix);(q.fin||=new T.Vector3()).set(0,q.l*k,0).applyQuaternion(Q).add(u.position)}A.count=n;A.instanceMatrix.needsUpdate=true
   n=0;for(const q of ojos){q.t+=dt;const j=q.i*3,p=1-exp(-q.t*16)*cos(q.t*26),r=q.r*max(.01,p);u.position.set(m.X[j]+m.nor[j]*r*(1-q.hondo*2.2),m.X[j+1]+m.nor[j+1]*r*(1-q.hondo*2.2),m.X[j+2]+m.nor[j+2]*r*(1-q.hondo*2.2));// Los del caracol van en la punta de su aguja.
    const w=q.tallo&&agujas[q.tallo-1];if(w?.fin)u.position.copy(w.fin);u.quaternion.identity();u.scale.setScalar(r);u.updateMatrix();O.setMatrixAt(n++,u.matrix)}O.count=n;O.instanceMatrix.needsUpdate=true}}
 return o}
// ── Lo que se ha hecho desde la última vez que fue una bola ──
export const rasgos=()=>({tirones:[],dedos:[],vueltas:0})
// ¿Qué parece? Se mira solo cuando se deja quieta un momento.
export function reconoce(m,r){
 const c=m.caja(),alto=c.y1-c.y0,ancho=max(c.x1-c.x0,c.z1-c.z0)
 if(m.forma==='churro'&&m.largo>.17){
  if(m.espiral>.72)return 'caracol';const e=m.eje,n=(NODOS-1)*3,d=hypot(e[0]-e[n],e[1]-e[n+1],e[2]-e[n+2]);if(m.recto)return null
  if(d<m.gordo*2.9)return 'rosquilla';let g=0,G=0,cambios=0,s0=0;for(let k=2;k<NODOS-2;k++){const a=k*3,x1=e[a]-e[a-6],z1=e[a+2]-e[a-4],x2=e[a+6]-e[a],z2=e[a+8]-e[a+2],w=atan2(x1*z2-z1*x2,x1*x2+z1*z2);g+=w;G+=abs(w);if(abs(w)>.13){const s=w>0?1:-1;if(s0&&s!==s0)cambios++;s0=s}}
  if(cambios>=1&&G>1.5)return 'serpiente';if(abs(g)>2.0)return 'luna';return null}
 // Los pellizcos que siguen ahí: a cada uno se le busca la punta y cuánto sobresale.
 const L=r.tirones.map(q=>{const j=q.i*3,x=m.R[j]-m.cx,y=m.R[j+1],z=m.R[j+2]-m.cz;return {x,y,z,l:hypot(x,y-alto*.0-m.cy,z),i:q.i,L:q.L}}).filter(q=>q.L>.014)
 if(alto<.042&&ancho>.13){if(L.length>=5)return 'estrella';if(r.dedos.length>=2&&L.length<2)return 'cara';return null}
 if(L.length>=6)return 'erizo'
 const arriba=L.filter(q=>q.y>m.cy+.012),lado=L.filter(q=>q.y<=m.cy+.012)
 if(L.length>=4&&lado.length>=3)return 'tortuga'
 if(arriba.length===2&&L.length===2){const [a,b]=arriba;if(hypot(a.x-b.x,a.z-b.z)>.028)return max(a.L,b.L)>.050?'conejo':'gato'}
 if(L.length===1&&hypot(L[0].x,L[0].z)>.045)return 'ballena'
 if(!L.length&&r.dedos.length>=2)return 'cara'
 return null}
// La cara mira a quien juega: x a la derecha e y hacia arriba, vistas desde sus ojos.
// El remate: los ojos, los bigotes, la cola de ballena… sin tocar lo que han hecho los dedos.
export function remata(que,m,pega,r){adorna(que,m,pega,r);m.Q.set(m.R);m.firme=true}
function adorna(que,m,pega,r){
 pega.vacia(false);m.cuelga();const c=m.caja(),alto=c.y1;let cx=m.cx,cz=m.cz;const cara_=(x,y)=>{const q=m.rayo(cx+x,m.cy+y*.80+.20,cz-y*.60+.264,0,-.60,-.80);return q?pega.cerca(q.x,q.y-m.baja(q.x,q.z),q.z):null},pon=(x,y,rr,h)=>{const i=cara_(x,y);if(i!=null)pega.ojo(i,rr,h);return i}
 const punta=q=>{const j=q.i*3;return [m.X[j],m.X[j+1],m.X[j+2]]}
 // Unas huellas pequeñas de una vez: una boca, las placas de un caparazón.
 const marca=(L,rr,p)=>{for(const i of new Set(L)){if(i==null)continue;const j=i*3;m.aprieta(m.hunde([{o:[m.R[j],m.R[j+1],m.R[j+2]],d:[-m.nor[j],-m.nor[j+1],-m.nor[j+2]]}],rr),p);m.deja()}}
 // Mueve la forma (y su recuerdo) sin que se note el salto: el muelle la lleva.
 const mueve=(j,x,y,z)=>{for(const A of [m.R,m.Q]){A[j]+=x;A[j+1]+=y;A[j+2]+=z}}
 if(que==='gato'||que==='conejo'){const t=r.tirones.slice(-2).map(punta),mx=((t[0][0]+t[1][0])/2-cx)*.6,y=.006;pon(mx-.021,y,.0062);pon(mx+.021,y,.0062);pon(mx,y-.017,.0042,.1);if(que==='conejo'){for(const q of r.tirones.slice(-2)){const j0=q.i*3,X=m.R[j0],Y=m.R[j0+1],Z=m.R[j0+2];for(let j=0;j<m.N*3;j+=3){const l=(m.R[j]-X)**2+(m.R[j+1]-Y)**2+(m.R[j+2]-Z)**2,w=exp(-l/.0011);if(w>.02)mueve(j,(m.R[j]-X)*.35*w,.026*w,0)}}}
  if(que==='gato')for(const s of [-1,1])for(const k of [0,1]){const i=cara_(mx+s*.030,y-.015-k*.009);if(i!=null)pega.aguja(i,.042,1.05,s*(1.62-.20*k),true)}}
 else if(que==='ballena'){const q=r.tirones.at(-1),t=punta(q),d=atan2(t[2]-cz,t[0]-cx),fx=-cos(d),fz=-sin(d);
  // La cola se abre en dos y se levanta. La punta es lo que más sobresale hacia ese lado, que el dedo pudo cogerla por un canto y saldría coja.
  const C=cos(d),S=sin(d),V=[];let U=-9,n=0,a0=0,y0=0;const A0=[.003,.003];for(let j=0;j<m.N*3;j+=3){const x=m.R[j]-cx,z=m.R[j+2]-cz,u=x*C+z*S;V.push([j,z*C-x*S,m.R[j+1],u]);U=max(U,u)}
  for(const [,a,y,u] of V)if(u>U-.020){n++;a0+=a;y0+=y}a0/=n;y0/=n;for(const [,a,,u] of V)if(u>U-.016){const b=a-a0,l=+(b>0);A0[l]=max(A0[l],abs(b))}
  for(const [j,a_,y_,u] of V){const a=a_-a0,y=y_-y0,s=U-u,w=exp(-(max(0,s-.013)**2+max(0,hypot(a,y)-.016)**2)/.00034);if(w<.01)continue
   const k=a*(.034/A0[+(a>0)]-1)*w*w,o=(hypot(a+k,.005)-.005)*.70*w+s*.75*w*w;for(const A of [m.R,m.Q]){A[j]+=C*o-S*k;A[j+2]+=S*o+C*k;A[j+1]+=(.020-.6*y)*w}}
  m.lima([cx+C*U-S*a0,y0+.016,cz+S*U+C*a0],.034,1,.45)
  for(const s of [-1,1]){const q=m.rayo(cx+fx*.022-S*s*.3,m.cy+.004,cz+fz*.022+C*s*.3,S*s,0,-C*s);if(q)pega.ojo(pega.cerca(q.x,q.y-m.baja(q.x,q.z),q.z),.0056)}}
 else if(que==='cara'){const L=r.dedos.slice(-3);for(const q of L)pega.ojo(q.i,.0062,.1)
  // Los dos dedos eran los ojos: debajo, una sonrisa de oreja a oreja.
  if(L.length<3){let x=0,y=0;for(const q of L){const [a,b,c]=punta(q);x+=(a-cx)/2;y+=((b-m.cy)*.80-(c-cz)*.60)/2}const b=[-3,-2,-1,0,1,2,3].map(k=>cara_(x+k*.0072,y-.029+.00105*k*k)).filter(i=>i!=null);marca(b,.0056,.0060);for(const i of b)pega.ojo(i,.0025,.15)}}
 else if(que==='caracol'){// Cuerpo bajo, casa redonda y la cabeza en alto; en la casa, la espiral marcada con el dedo.
  const e=m.eje,n=(NODOS-1)*3;{const L=.215,p=c=>.58+1.0*exp(-(((c+.16)/.42)**2)),d=e[n]<e[0]?-1:1,r=m.churro(d,0,L);for(let k=0;k<NODOS;k++){const c=k/(NODOS-1)*2-1;e[k*3]=d*c*L/2;e[k*3+1]=r*p(c)*1.0+.026*suave((c-.45)/.5);e[k*3+2]=0}
   m.cerrado=false;m.perfil=p;m.marcos();m.envuelve(1);m.perfil=null;m.alisa(5);m.anota();m.P.set(m.R);m.mide(m.P);m.cuelga();m.centro();cx=m.cx;cz=m.cz;const x0=-d*.16*L/2-cx;const E=[];for(let k=0;k<19;k++){const a=sqrt(k/18)*9.6,l=.0030+.0034*a,i=cara_(x0+d*cos(a-2.2)*l,.012+sin(a-2.2)*l);if(i!=null)E.push([i,.0016+.0010*k/18])}marca(E.map(q=>q[0]),.0052,.0042);for(const [i,r] of E)pega.ojo(i,r,.1);m.anota()}
  const x=e[n],y=e[n+1],z=e[n+2],dx=e[n]-e[n-6],dz=e[n+2]-e[n-4],l=hypot(dx,dz)||1;for(const s of [-1,1]){const i=pega.cerca(x-dx/l*.004-dz/l*s*.012,y+m.gordo*.9-m.baja(x,z),z-dz/l*.004+dx/l*s*.012);pega.aguja(i,.024,.30,s*1.5+(e[n]<e[0]?PI:0),true);pega.ojo(i,.0048,.2,pega.agujas.length)}}
 else if(que==='serpiente'||que==='luna'){if(que==='luna')arco(m,3.7,false,c=>1.42-1.12*c*c);const e=m.eje,n=(NODOS-1)*3,x=e[n],y=e[n+1],z=e[n+2],dx=e[n]-e[n-6],dz=e[n+2]-e[n-4],l=hypot(dx,dz)||1;if(que==='serpiente'){for(const s of [-1,1])pega.ojo(pega.cerca(x-dx/l*.006-dz/l*s*.014,y+m.gordo*.8-m.baja(x,z),z-dz/l*.006+dx/l*s*.014),.0050);const i=pega.cerca(x+dx/l*m.gordo,y-m.baja(x,z),z+dz/l*m.gordo);pega.aguja(i,.026,.10,0,true)}
  else{const q=(NODOS-1)/2*3,o=[e[q],e[q+1],e[q+2]],i=pega.cerca(o[0],o[1]+m.gordo*1.2-m.baja(o[0],o[2]),o[2]);pega.ojo(i,.0055)}}
 else if(que==='rosquilla'){// Se cierra del todo, redonda, y por encima lleva sus pepitas.
  arco(m,2*PI*.985,true);for(let k=0,n=0;k<300&&n<13;k++){const i=(k*197+31)%m.N,j=i*3;m.nor[j+1]=0;if(m.R[j+1]>m.gordo*1.72){pega.ojo(i,.0025,.2);n++}}}
 else if(que==='estrella'){// Entre punta y punta se recoge; en cada brazo, una semilla, y en medio dos ojos.
  const B=r.tirones.map(q=>atan2(m.R[q.i*3+2]-cz,m.R[q.i*3]-cx)).sort((a,b)=>a-b),n=B.length;for(let j=0;j<m.N*3;j+=3){const x=m.R[j]-cx,z=m.R[j+2]-cz,l=hypot(x,z),a=atan2(z,x);let k=0;while(k<n&&B[k]<a)k++;const u=B[(k+n-1)%n]-(k?0:2*PI),v=B[k%n]+(k<n?0:2*PI),f=sin(PI*(a-u)/max(.05,v-u)),w=f*f*suave(l/.035)*.34;mueve(j,-x*w,0,-z*w)}
  const sobre=(x,z,rr)=>{const q=m.rayo(cx+x,.3,cz+z,0,-1,0);if(q)pega.ojo(pega.cerca(q.x,q.y-m.baja(q.x,q.z),q.z),rr,.2)};sobre(-.012,.004,.0050);sobre(.012,.004,.0050);for(const a of B)sobre(cos(a)*.046,sin(a)*.046,.0026)}
 else if(que==='erizo'||que==='tortuga'){const t=r.tirones.map(punta).sort((a,b)=>b[2]-a[2])[0];if(que==='erizo'){pon(-.015,.002,.0050);pon(.015,.002,.0050);pon(0,-.014,.0062,0);// Y las púas, de pinaza.
   for(let k=0,n=0;k<400&&n<14;k++){const i=(k*911+57)%m.N,j=i*3;if(m.nor[j+1]>.12&&m.R[j+2]-cz<.012&&m.R[j+1]>m.cy-.01){pega.aguja(i,.030,.30*sin(k*3.1),k*1.7,true);n++}}}else{marca([0,1,2,3,4,5,6].map(k=>{const a=k*PI/3,l=k===6?0:.027,q=m.rayo(cx+cos(a)*l,.3,cz+sin(a)*l,0,-1,0);return q?pega.cerca(q.x,q.y-m.baja(q.x,q.z),q.z):null}).filter(i=>i!=null&&(pega.ojo(i,.0030,.2),true)),.0085,.0045);const i=pega.cerca(t[0]-.006,t[1]+.006,t[2]),k=pega.cerca(t[0]+.006,t[1]+.006,t[2]);pega.ojo(i,.0036);pega.ojo(k,.0036)}}}
// El churro, en arco perfecto de `a` radianes alrededor de su centro. Conserva el lado hacia el que ya se curvaba.
function arco(m,a,cierra,perfil=null){
 const e=m.eje,n=NODOS-1;let x=0,z=0;for(let k=0;k<=n;k++){x+=e[k*3]/(n+1);z+=e[k*3+2]/(n+1)}let g=0;for(let k=1;k<n;k++){const i=k*3,x1=e[i]-e[i-3],z1=e[i+2]-e[i-1],x2=e[i+3]-e[i],z2=e[i+5]-e[i+2];g+=atan2(x1*z2-z1*x2,x1*x2+z1*z2)}
 const s=g<0?-1:1,R=m.largo/a,m0=n/2*3,b=atan2(e[m0+2]-z,e[m0]-x),l=hypot(x,z),q=min(1,.02/(l||1));x*=q;z*=q;for(let k=0;k<=n;k++){const w=b+s*(k/n-.5)*a;e[k*3]=x+cos(w)*R;e[k*3+1]=m.gordo*.94;e[k*3+2]=z+sin(w)*R}
 m.cerrado=cierra;m.perfil=perfil;m.marcos();m.envuelve(1);m.perfil=null;m.anota()}
// Un momento de vida: se mueve sola lo justo para que se note que es alguien. Mueve la forma en reposo; el muelle hace el resto.
export function vive(que,t,m,C){
 const w=sin(PI*lim(t/1.5,0,1)),s=sin(t*11)*w
 if(que==='gato'||que==='conejo'||que==='erizo'){m.ax+=s*7;m.ay+=abs(sin(t*9))*w*9}
 else if(que==='serpiente'){m.ax+=sin(t*8)*w*12}
 else if(que==='caracol'){m.az+=sin(t*4)*w*8}
 else if(que==='ballena'){m.ay+=sin(t*7)*w*12;if(t<1.1&&!(C.chorro&&(C.chorro-=1)>0)){C.chorro=3;const c=m.caja();C.sopla(0,c.y1,m.cz)}}
 else m.ay+=abs(sin(t*8))*w*8}
