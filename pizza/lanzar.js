// La masa por los aires: arriba girando, como la lanza él, o contra lo que se te ponga delante.
import * as T from 'three'
import {techo} from '../entradas.js'
const {min,max,abs,sin,cos,exp,hypot,atan2,PI,sqrt,sign,random}=Math
const lim=(v,a,b)=>v<a?a:v>b?b:v,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),elige=L=>L[random()*L.length|0]
const G=6.4 // Cae un poco más despacio que de verdad: da tiempo a verla girar.
// ── Al aire ──
export function alAire(C,{fuerza=.5,giro=0}={}){
 const {K,M,D,j,m}=C,g=D.sitio,P=[0,0,0],s={t:0,f:'coge',y:0,v:0,w:0,ang:0,x:0,z:0,x0:0,tx:0,man:0,manZ:0,n:0,ancho:.062,puls:-9,cam:null,abre:0,ladeo:0,T0:1,bota:0,gusto:0,lento:0}
 const PUNO=1.015,Z=.285,V1=new T.Vector3(),V2=new T.Vector3()
 let dedo=false,px=0
 const alto=()=>K.camera.aspect<1,listo=()=>s.f==='vuelo'
 function sube(f,extra){
  s.f='vuelo';s.t=0;s.n++;s.y=max(s.y,.02);s.v=mez(2.75,3.5,f);s.w=(8.5+1.7*s.n+extra*3.5)*(s.sent||=giro<0?-1:1);s.x0=s.x;s.T0=2*s.v/G;const r=s.n<2?.035:lim(.05+.022*s.n,.05,.165);s.tx=lim((random()<.5?-1:1)*r*(.6+.4*random()),-.17,.17);if(s.n>1&&abs(s.tx-s.x0)<.06)s.tx=-sign(s.x0||1)*r
  s.meta=min(.190,.074+.024*s.n+.008*extra);M.sonar('masaSube',{fuerza:.9});M.sonar('masaZumba',{fuerza:.8,tono:1+.05*s.n,delay:.05});if(D.harina>.05)C.polvo(g.position,6,{vel:.4,sube:.5})}
 function coge(){
  s.f='caza';s.t=0;s.vmano=-1.5;m.vuelta=0;M.sonar('masaCaza',{tono:1.05-.02*s.n});M.golpe(.010);s.cara='gusto';if(D.harina>.05)C.polvo(g.position,9)
  if(s.n===3)M.jalea?.({x:K.p.x,z:K.p.z},9,{});if(s.n===5){M.dice('yo','¡Mirad qué grande!',{dur:1.6});M.gentio?.jalea?.({x:K.p.x,z:K.p.z},10)}}
 // A destiempo no pasa nada; al cazarla, otra vez arriba y con más vuelo.
 function pide(){s.puls=j.T;if(s.f==='caza'&&s.t<.42)s.otra=true}
 function falla(){
  s.f='falla';s.t=0;s.cabeza=!D.yaCabeza||random()<.4;D.yaCabeza=true;s.cara='susto'
  if(s.cabeza){// La primera vez, siempre de boina; luego, a veces.
   M.sonar('masaCoco');M.golpe(.014);C.polvo(g.position,9);K.player.head.attach(g);m.caida=0;D.molde.echa(s.craneo,{tipo:'gorro',punto:[.03*(random()<.5?-1:1),s.craneo.cima,.10],lejos:.34});M.gentio?.jalea?.({x:K.p.x,z:K.p.z},9)}
  else M.sonar('masaZumba',{tono:.7})}
 const manos=()=>{const y=PUNO+s.bota;return q=>{const L=s.f==='falla'&&s.cabeza;if(L)return {k:1,x:q*.22,y:1.18+.03*sin(j.T*9+q),z:.14,rx:-2.3,rz:q*.5,forma:'abierta',fuera:1};if(s.f==='recoge'){const u=suave(s.t/.35);return {k:1,x:q*.06,y:mez(.95,.30,u),z:.30,rx:.7,ry:-q*.3,forma:q<0?'agua':'cuenco',fuera:.8}}
  const F=s.f==='vuelo'?lim((s.y-.05)*3,0,1):0;return {k:1,x:s.man+q*(.055+.05*F),y:y-.03-.10*F*(s.v<0?.4:1),z:Z-.05,rx:-.95+.5*F,ry:-q*.25,rz:0,forma:F>.5?'abierta':'puño',fuera:1}}}
 return {s,sal(){D.molde.suelta()},
  entra(){m.monta=0;s.craneo=D.craneo(K.player.head,K.player.root,true);s.x=s.man=0;s.y=0;s.f='sube';s.t=0;s.cam=null;M.ojoNuevo=true;K.scene.attach(g);j.zoom=0},
  pulsa(r){dedo=true;px=r.x;pide()},suelta(){dedo=false},tecla(c){if(/^(Space|Enter|KeyE)$/.test(c))pide()},
  avanzar(dt){
   s.t+=dt;const p=K.p,r=K.rumbo,T_=C.esc.teclas,mando=(T_.ArrowRight||T_.KeyD?1:0)-(T_.ArrowLeft||T_.KeyA?1:0)
   if(s.f==='sube'){// Se baja un poco para coger impulso y arriba.
    s.bota=-.10*sin(PI*min(1,s.t/.20))+.10*suave((s.t-.13)/.09);if(s.t>.22){s.bota=.05;sube(fuerza,abs(giro))}}
   if(s.f==='vuelo'){
    s.v-=G*dt;s.y+=s.v*dt;s.ang+=s.w*dt;const u=min(1,s.t/s.T0);s.x=mez(s.x0,s.tx,suave(u*.9+.05));s.z=.02*sin(s.ang*.5);s.ancho=hacia(s.ancho,s.meta,5.5,dt);m.extiende(1-exp(-9*dt),s.ancho);m.caida=lim(s.v*.24,-.45,.7);m.apoyo=.02;s.bota=hacia(s.bota,-.03,8,dt);s.ladeo=hacia(s.ladeo,.24*(1-u*.7),6,dt)
    const pide=px;if(s.silba!==(s.ang/(2*PI)|0)){s.silba=s.ang/(2*PI)|0;M.sonar('masaZumba',{fuerza:.35+.3*u,tono:1.1+.05*s.n})}
    if(s.v<0&&s.y<.0){const cae=abs(s.x-s.man);if(cae<.105){s.y=0;s.x0=s.x;coge();if(j.T-s.puls<.20)s.otra=true}else falla()}}
   // Las manos buscan debajo: con el ratón, el dedo o las flechas, y un poco solas. Con el dedo levantado no hay a quién seguir: van solas.
   if(s.f==='vuelo'){const v1=C.esc.raton;let meta=s.man;if(mando)meta=s.man+(s.signo||1)*mando*dt*1.1*60*dt*0+mando*(s.signo||1)*.012*60*dt;else if(v1.visto&&j.movido>.02&&(!v1.tactil||v1.abajo)){C.mundo([0,PUNO,Z],V1).project(K.camera);meta=lim((v1.x-V1.x)*(s.escala||.5)*(s.signo||1),-.20,.20)}else meta=mez(s.man,s.x,.05*60*dt);s.man+=lim(meta-s.man,-1.7*dt,1.7*dt);if(!mando&&s.n<3)s.man+=lim(s.x-s.man,-.10*dt,.10*dt);s.man=lim(s.man,-.20,.20)}
   if(s.f==='caza'){// Cae en los puños, que ceden, y la masa se echa por los lados.
    s.vmano=(s.vmano||0);const n=3;for(let i=0;i<n;i++){s.vmano+=((0-s.bota)*330-13*s.vmano)*dt/n;s.bota+=s.vmano*dt/n}s.man=hacia(s.man,s.x*.8,6,dt);s.x=hacia(s.x,s.man,10,dt);s.w*=exp(-7*dt);s.ang+=s.w*dt;m.apoyo=.062;m.caida=hacia(m.caida,1.5,14,dt)
    if(s.otra&&s.t>.10){s.otra=false;sube(lim(.55+.08*s.n,0,1),1);return this.pose()}
    if(s.t>.62){m.monta=.020;D.vuelve();return null}}
   if(s.f==='falla'){
    if(s.cabeza){if(s.t>.5&&!s.dice){s.dice=true;M.dice('yo',elige(['¡Mmmf! ¿Quién ha apagado la luz?','¡Me queda bien de sombrero!','¡Plof! ¡En toda la cabeza!']),{dur:1.7})}
     if(s.t>2.9){m.monta=.02;D.molde.suelta();K.scene.attach(g);D.vuelve();return null}}
    else{s.v-=9.8*dt;s.y+=s.v*dt;const y=PUNO+s.y,f=M.suelo(p.x,p.z)-p.y;m.caida=lim(s.v*.2,-.5,.5);s.ang+=s.w*dt*.6;if(y<=f+.004){s.y=f-PUNO+.004;s.f='suelo';s.t=0;C.alSuelo(g.position,-s.v)}}}
   else if(s.f==='suelo'){m.caida=0;if(s.t>.55){s.f='recoge';s.t=0}}
   else if(s.f==='recoge'){const u=suave((s.t-.38)/.45);if(s.t>.38)s.y=mez(M.suelo(p.x,p.z)-p.y-PUNO,-.12,u);if(s.t>.86){m.monta=.02;D.vuelve();return null}}
   if(!s.cabeza||s.f!=='falla'){C.mundo([s.x,PUNO+s.y+s.bota*(s.f==='caza'||s.f==='sube'?1:0),Z+s.z],V1);g.position.copy(V1);g.rotation.set(s.ladeo,r+PI+s.ang,0,'YXZ')}
   return this.pose()},
  pose(){
   const arr=s.f==='vuelo'?lim(s.y*1.3,0,1):0,baja=s.f==='recoge'?suave(s.t/.3)*(1-suave((s.t-.45)/.35)):s.f==='sube'?.22*sin(PI*min(1,s.t/.22)):s.f==='caza'?-s.bota*1.6:0,susto=s.f==='falla'||s.f==='suelo'
   return {agacha:lim(baja,0,1)*.8,inclina:s.f==='recoge'?.5*baja:-.05-.08*arr,nuca:s.f==='recoge'||s.f==='suelo'?.35:-.10-.50*arr,lado:s.man*.35,sinMochila:false,vista:[lim(s.x*4,-1,1),susto?-.6:mez(.1,.9,arr)],mano:manos(),cara:susto&&!s.cabeza?{pasma:.9,ceja:1}:s.cabeza&&s.f==='falla'?{cierra:1,risa:.6,aprieta:.4}:{contenta:1,ceja:.5+.4*arr,saca:s.f==='vuelo'?.7:0,risa:s.f==='caza'?.8:0}}},
  encuadrar(dt){
   const p=K.p,v=alto();if(!s.cam){const de=D.desdeDentro?.(1.95),g0=de?de.g:M.despejado(p.x,p.z,K.rumbo+PI+(v?.12:.34),1.9)-PI;s.cam={g:g0,tope:de?.d||9};s.signo=cos(g0-K.rumbo)>0?1:-1;s.escala=v?.24:.62;M.ojoNuevo=true}
   const cab=s.f==='falla'&&s.cabeza,d=cab?(v?2.15:1.62):v?2.25:1.95,gg=s.cam.g,y=cab?(v?1.40:1.36):s.f==='suelo'||s.f==='recoge'?.62:mez(1.12,1.42,lim(s.y*1.1,0,1)),D_=min(d,s.cam.tope),lente=2*Math.atan(Math.tan((v?50:42)*PI/360)*(d/D_)**.85)*180/PI,dentro=s.cam.tope<9;if(dentro)D.corta(max(.1,D_-.60));M.camara([p.x+sin(gg)*D_,p.y+(dentro?1.48:1.02),p.z+cos(gg)*D_],[p.x+sin(K.rumbo)*.14,p.y+y+(dentro?.06:0),p.z+cos(K.rumbo)*.14],{fov:lente,dt,k:M.ojoNuevo?60:7})}}
}
// ── Contra una pared ──
// Por dónde va a ir y dónde va a dar. Vale para la raya de puntos y para el tiro de verdad.
const pr=new T.Vector3(),pr2=new T.Vector3()
// Sitios con sus propias paredes (el puesto de Tito): cada función dice null si no es cosa suya, 1 si pasa de largo, o con qué da.
export const topes=[]
// El choque de un pino es un cilindro a plomo y el tronco de verdad se tuerce. Su eje se lee de la propia malla: anillos con centro y radio.
const EJES=new WeakMap(),MADERAS=new WeakMap(),vt=new T.Vector3(),mt=new T.Matrix4()
function ejeDe(g){
 let e=EJES.get(g);if(e)return e;e=[];const ix=g.index?.array,P=g.attributes.position
 if(ix&&P){const w=ix[2]-ix[0],n=w-1;for(let i=0;n>2&&i<24;i++){const t=i*n*6;if(ix[t]!==i*w||ix[t+2]!==(i+1)*w)break;let x=0,y=0,z=0;for(let l=0;l<n;l++){x+=P.getX(i*w+l)/n;y+=P.getY(i*w+l)/n;z+=P.getZ(i*w+l)/n}e.push([x,y,z,hypot(P.getX(i*w)-x,P.getZ(i*w)-z)])}}
 EJES.set(g,e);return e}
export function troncos(K,R=14){
 const S=K.scene,A=S.userData.arboleda?.madera,L=[];if(!A)return L;let W=MADERAS.get(S);if(!W){W=[];S.traverse(o=>{if(o.isInstancedMesh&&o.material===A)W.push(o)});MADERAS.set(S,W)}
 for(const o of W){if(!o.count)continue;const q=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const k=i*16,x=q[k+12],z=q[k+14];if(abs(x-K.p.x)>R||abs(z-K.p.z)>R)continue;const e=ejeDe(o.geometry);if(e.length<2)continue;mt.fromArray(q,k);const s=hypot(q[k],q[k+1],q[k+2]);L.push({x,z,e:e.map(a=>{vt.set(a[0],a[1],a[2]).applyMatrix4(mt);return [vt.x,vt.y,vt.z,a[3]*s]}).sort((a,b)=>a[1]-b[1])})}}
 return L}
// Centro y radio del tronco a una altura.
export function anillo(c,y){const e=c.e;let i=0;while(i<e.length-2&&e[i+1][1]<y)i++;const a=e[i],b=e[i+1],k=lim((y-a[1])/max(1e-4,b[1]-a[1]),0,1);return [mez(a[0],b[0],k),mez(a[2],b[2],k),mez(a[3],b[3],k)]}
// Desde dónde se ve bien un punto: hasta dónde llega la vista sin tropezar (9: hasta el final), y el primer sitio de la lista que lo ve entero.
const vq=new T.Vector3()
export function seVe(M,x,y,z,b,corto=.28){const X=b.x-x,Z=b.z-z,L=hypot(X,Z)||1;let d=0;for(;d<L-corto;d+=.16)if(M.choca(vq.set(x+X/L*d,0,z+Z/L*d),mez(y,b.y,d/L),d?.07:.2))return d;return 9}
export function mirador(M,b,sitios,y=b.y+.28,corto){let n0=-1,q=sitios[0];for(const s of sitios){const n=seVe(M,s[0],y,s[1],b,corto);if(n>n0){n0=n;q=s;if(n>8)break}}return q}
export function traza(M,K,p0,v0,cabezas,{paso=1/45,dura=2.6,arboles=[]}={}){
 const L=[],p={x:p0.x,y:p0.y,z:p0.z},v={...v0};let t=0
 while(t<dura){
  const q={...p};v.y-=9.8*paso;p.x+=v.x*paso;p.y+=v.y*paso;p.z+=v.z*paso;t+=paso;L.push([p.x,p.y,p.z,t])
  if(t>.10)for(const c of cabezas){const dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;if(dx*dx+dy*dy+dz*dz<c.r*c.r)return {L,t,tipo:'cabeza',c,p:{...p},v,n:{x:0,y:1,z:0}}}
  let h=null;for(const f of topes)if(h=f(q,p))break;if(h===1)continue;if(h&&t>.05)return {L,t,v,...h}
  let bosque=false;for(const c of arboles){if(abs(p.x-c.x)>2.2||abs(p.z-c.z)>2.2)continue;if(hypot(p.x-c.x,p.z-c.z)<.8)bosque=true;const [x,z,r]=anillo(c,p.y),dx=p.x-x,dz=p.z-z,l=hypot(dx,dz)||1;if(t>.05&&l<r+.02&&p.y<c.e[c.e.length-1][1]){const nx=dx/l,nz=dz/l;return {L,t,tipo:'pared',arbol:c,p:{x:x+nx*(r+.004),y:p.y,z:z+nz*(r+.004)},v,n:{x:nx,y:0,z:nz}}}}
  pr.set(p.x,0,p.z);if(t>.05&&!bosque&&M.choca(pr,p.y,.035)){let nx=pr.x-p.x,nz=pr.z-p.z;const l=hypot(nx,nz);if(l>1e-5&&(nx*v.x+nz*v.z)/l<.2){nx/=l;nz/=l;// Una moto, un banco, una jardinera: lo que choca es una caja y por encima no hay nada. Ahí no se pega: da y se cae.
   const bajo=p.y<M.suelo(p.x,p.z)+1.7&&!M.choca(pr2.set(p.x,0,p.z),p.y+.42,.035);return {L,t,tipo:bajo?'bajo':'pared',p:{x:pr.x-nx*.030,y:p.y,z:pr.z-nz*.030},v,n:{x:nx,y:0,z:nz}}}}
  const H=techo(p.x,p.z);if(H<Infinity&&q.y<H&&p.y>=H-.03)return {L,t,tipo:'techo',p:{x:p.x,y:H-.035,z:p.z},v,n:{x:0,y:-1,z:0}}
  const f=M.suelo(p.x,p.z);if(p.y<=f+.01)return {L,t,tipo:'suelo',p:{x:p.x,y:f+.004,z:p.z},v,n:{x:0,y:1,z:0}}}
 return {L,t,tipo:'suelo',p:{...p},v,n:{x:0,y:1,z:0}}}
const BOLA=new T.SphereGeometry(1,8,6),PUNTOS=16
export function punteria(C,{x=0,tira=.4}={}){
 const {K,M,D,j,m}=C,g=D.sitio,V1=new T.Vector3(),V2=new T.Vector3(),s={t:0,f:'apunta',k:tira,ale:0,cam:0,r0:K.rumbo,quien:[],marca:null,suelta:0,vaiven:0}
 let puntos=D.puntos,marca=D.marca;const u=new T.Object3D()
 const cabezas=()=>{const L=[];for(const b of K.gente)if(!b.wet&&hypot(b.p.x-K.p.x,b.p.z-K.p.z)<14&&b.actor?.cabeza&&b.actor.root.visible){b.actor.cabeza.getWorldPosition(V1);L.push({x:V1.x,y:V1.y+.12,z:V1.z,r:.21,b,c:b.actor.cabeza})}for(const o of M.gentio?.vivos||[])if(!o.fuera&&hypot(o.p.x-K.p.x,o.p.z-K.p.z)<14&&o.actor?.cabeza){o.actor.cabeza.getWorldPosition(V1);L.push({x:V1.x,y:V1.y+.12,z:V1.z,r:.21,o,c:o.actor.cabeza})}for(const e of D.mas?.()||[])L.push(e);return L}
 const boca=()=>C.mundo([-.17,1.26,.02],V1),sale=()=>{const f=mez(4.2,9.2,s.k),a=mez(.30,.42,s.k)+s.ale;return {x:sin(K.rumbo)*cos(a)*f,y:sin(a)*f,z:cos(K.rumbo)*cos(a)*f}}
 let r0=null,ini=null
 return {s,entra(){m.monta=0;K.scene.attach(g);s.cab=cabezas();s.arb=troncos(K);j.zoom=0},
  // El dedo sigue abajo desde antes: cuánto se tira, y hacia dónde.
  mueve(r){if(!ini){ini={x:r.x,y:r.y,k:s.k,ru:K.rumbo,ale:s.ale};return}s.k=lim(ini.k+(ini.y-r.y)*.75,0,1);K.rumbo=ini.ru-(ini.x-r.x)*-.9*-1;s.ale=lim(ini.ale,-.3,.5)},
  pulsa(r){ini={x:r.x,y:r.y,k:s.k,ru:K.rumbo,ale:s.ale}},
  suelta(){if(s.f==='apunta'&&s.t>.12)this.tira()},
  tecla(c){if(/^(Space|Enter|KeyE|KeyQ)$/.test(c)&&s.f==='apunta'&&s.t>.12)this.tira();},
  tira(){s.f='tira';s.t=0;M.sonar('masaSube',{fuerza:1,tono:.85})},
  deja(){D.vuelve()},
  avanzar(dt){
   s.t+=dt;const T_=C.esc.teclas,q=dt*1.0;if(s.f==='apunta'){const h=(T_.ArrowRight||T_.KeyD?1:0)-(T_.ArrowLeft||T_.KeyA?1:0),v=(T_.ArrowUp||T_.KeyW?1:0)-(T_.ArrowDown||T_.KeyS?1:0);K.rumbo-=h*q*1.1;s.ale=lim(s.ale+v*q*.7,-.32,.75)}
   const b=boca();if(s.f==='apunta'){
    m.redondea(1-exp(-6*dt),{aplana:.86});g.position.lerp(V2.copy(b),1-exp(-(s.t<.2?16:40)*dt));g.rotation.set(0,K.rumbo+PI,0);m.caida=0
    s.traza=traza(M,K,b,sale(),s.cab||[],{arboles:s.arb||[]});s.miro=(s.miro||0)+dt;if(s.miro>.5){s.miro=0;s.cab=cabezas();s.arb=troncos(K)}
    const L=s.traza.L,n=L.length;puntos.visible=marca.visible=true;for(let i=0;i<PUNTOS;i++){const w=((i+(s.t*2.2)%1)/PUNTOS)*(n-1),a=L[min(n-1,w|0)];u.position.set(a[0],a[1],a[2]);u.scale.setScalar(.013+.010*(i/PUNTOS));if(i/PUNTOS<.06)u.scale.setScalar(.0001);u.updateMatrix();puntos.setMatrixAt(i,u.matrix)}puntos.instanceMatrix.needsUpdate=true
    const e=s.traza;marca.position.set(e.p.x+e.n.x*.012,e.p.y+e.n.y*.012,e.p.z+e.n.z*.012);marca.quaternion.setFromUnitVectors(V2.set(0,0,1),V1.set(e.n.x,e.n.y,e.n.z));marca.scale.setScalar(1+.10*sin(s.t*6))}
   else if(s.f==='tira'){puntos.visible=marca.visible=false;const w=min(1,s.t/.13);C.mundo([mez(-.17,-.10,w),1.26+.12*sin(PI*w*.6),mez(.02,.34,w)],V2);g.position.copy(V2);if(w>=1){D.vuela({...traza(M,K,b,sale(),s.cab||[],{arboles:s.arb||[]}),t0:.035});return null}}
   return this.pose()},
  pose(){const w=s.f==='tira'?min(1,s.t/.13):0,k=s.k;return {inclina:-.10-.08*k+.34*w,tuerce:-.30*(1-w)+.25*w,nuca:.05-.3*s.ale,sinMochila:false,cara:{aprieta:.5,ceja:-.2,contenta:.5},vista:[0,.2],
   mano:q=>q<0?{k:1,x:mez(-.20,-.10,w),y:mez(1.20,1.24,w),z:mez(-.03-.05*k,.32,w),rx:mez(-2.5,-.3,w),ry:0,forma:w>.6?'abierta':'vaso',fuera:1}:{k:.9,x:.10,y:mez(1.08,.80,w),z:mez(.30,.10,w),rx:-.4,forma:'libre',fuera:1}}},
  encuadrar(dt){
   const p=K.p,r=K.rumbo,v=K.camera.aspect<1,d=v?1.80:1.35,l=v?.30:.68,e=s.traza,ex=p.x-sin(r)*d-cos(r)*l,ez=p.z-cos(r)*d+sin(r)*l,q=e?lim(hypot(e.p.x-p.x,e.p.z-p.z),2.5,9):5;C.despega?.();M.camara([ex,p.y+(v?2.12:1.60),ez],[p.x+sin(r)*q,p.y+1.0+s.ale*q*.55,p.z+cos(r)*q],{fov:v?62:50,dt,k:7})},
  sal(){puntos.visible=marca.visible=false}}
}
// ── Volando, pegada, resbalando ──
// Esto va por su cuenta aunque ya no haya escena: `tick` hasta que alguien la coge.
export function crearVuelo(K,M,D){
 const {masa:m}=D,g=D.sitio,V=new T.Vector3(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),n3=new T.Vector3(),q0=new T.Quaternion()
 let o=null
 const deQuien=c=>D.craneo(c.c,c.raiz||(c.b||c.o).actor.root)
 const piso=()=>{const p=g.position;return max(M.suelo(p.x,p.z),D.mesa?.(p.x,p.y,p.z)??-9)}
 const polvo=(n,o_={})=>M.motas({x:g.position.x,y:g.position.y,z:g.position.z},{n,color:['#fffaf0','#f0dcb4'],vel:.9,sube:.8,cae:2.2,roza:2,dur:.6,tam:.02,crece:1.4,suave:.6,ancho:.05,alfa:.8,...o_})
 function choca(){
  const e=o.e;o.f=e.tipo;o.t=0;D.choque=e;if(e.tipo==='horno'||e.tipo==='tito'){o=null;D.dado?.(e);return}M.sonar(e.tipo==='cabeza'?'masaCoco':/suelo|bajo/.test(e.tipo)?'masaPlof':'masaPared',{x:e.p.x,z:e.p.z,fuerza:1.1});polvo(e.tipo==='suelo'?6:14)
  g.position.set(e.p.x,e.p.y,e.p.z);n3.set(e.n.x,e.n.y,e.n.z);m.suelo=0;m.monta=0;m.casa(4);m.redondea(1);if(e.tipo!=='cabeza')m.aplasta(.34,.05);m.caida=0;m.apoyo=.05
  if(e.tipo==='pared'||e.tipo==='techo'){o.gira=random()*6.28;Q.setFromUnitVectors(Y,n3);g.quaternion.copy(Q);o.resb=1.1+random()*1.2;o.vy=0;o.y0=e.p.y;M.golpe(.006)}
  else if(e.tipo==='cabeza'){// De boina. A Tito, del gorro se le va escurriendo hacia los ojos.
   const c=e.c;c.c.attach(g);D.molde.echa(deQuien(c),{tipo:'gorro',lejos:c.tito?1.5:.3,lado:c.tito?0:undefined});D.enCabeza?.(c)}
  else if(e.tipo==='bajo'){o.f='despega';o.v=-1.2-.5*random();o.gira=random()*6.28;M.golpe(.005)}
  else{D.alSuelo?.(g.position,4);g.rotation.set(0,K.rumbo+PI,0)}
  D.dado?.(e)}
 return {get activo(){return !!o},get o(){return o},
  // Va por la misma raya de puntos que se veía al apuntar. `t0`: por dónde de esa raya sale ya de la mano.
  lanza(e){o={f:'vuela',t:e.t0||0,e,i:0,w:6+random()*5};D.donde='vuela';g.visible=true;m.suelo=0},
  // Dónde ha quedado, cuando ya no se mueve.
  tick(dt){
   if(!o)return;o.t+=dt
   if(o.f==='vuela'){const L=o.e.L,T_=o.e.t;let i=o.i;while(i<L.length-1&&L[i][3]<o.t)i++;o.i=i;const a=L[max(0,i-1)],b=L[i],k=lim((o.t-a[3])/max(1e-4,b[3]-a[3]),0,1);g.position.set(mez(a[0],b[0],k),mez(a[1],b[1],k)-.05,mez(a[2],b[2],k));g.rotation.x+=o.w*dt;g.rotation.y+=o.w*.6*dt;m.redondea(.2,{aplana:1+.18*sin(o.t*22)*exp(-o.t*3)});if(o.t>=T_)choca()}
   else if(o.f==='pared'){// Aguanta un poco, resbala a tirones y se despega por arriba.
    const u=o.t;if(u>o.resb){const e=o.e,c=D.tiron=(sin(u*7.3)+sin(u*3.1))*.5;o.vy=hacia(o.vy,.05+.22*max(0,c)+(u-o.resb)*.10,6,dt);g.position.y-=o.vy*dt;if(e.arbol){const [x,z,r]=anillo(e.arbol,g.position.y);g.position.x=x+e.n.x*(r+.004);g.position.z=z+e.n.z*(r+.004)}m.az=-6;const n=(o.son||0)-dt;o.son=n;if(n<0&&o.vy>.06){o.son=.7;M.sonar('masaResbala',{x:g.position.x,z:g.position.z,fuerza:.8})}
     // Se escurre: la parte de abajo va por delante.
     for(let i=0;i<m.R.length;i+=3){const z=m.R[i+2],d=o.vy*dt*(.55*lim(z*9+.3,-.4,1));m.R[i+2]+=d;m.Q[i+2]+=d}
     const f=piso();if(o.y0-g.position.y>.55+.35*sin(o.y0*9)**2||g.position.y<f+.16){o.f='despega';o.t=0;o.v=0;M.sonar('masaSale',{x:g.position.x,z:g.position.z,tono:.8})}}}
   else if(o.f==='techo'){if(o.t>o.resb*1.3){m.ay=0;const k=lim((o.t-o.resb*1.3)/.5,0,1);for(let i=0;i<m.R.length;i+=3){const l=hypot(m.R[i],m.R[i+2]),d=dt*.10*k*exp(-l*l*500);m.R[i+1]+=d;m.Q[i+1]+=d}if(k>=1){o.f='despega';o.t=0;o.v=0;M.sonar('masaSale',{x:g.position.x,z:g.position.z,tono:.7})}}}
   else if(o.f==='despega'){
    const e=o.e,f=piso();o.v+=9.8*dt;g.position.y-=o.v*dt;{const w=e.tipo==='bajo'?1.1*exp(-1.6*o.t):e.tipo==='pared'?.35:0;g.position.x+=e.n.x*dt*w;g.position.z+=e.n.z*dt*w}Q.setFromAxisAngle(Y,o.gira||0);g.quaternion.slerp(Q,1-exp(-6*dt));m.redondea(.05,{aplana:.6})
    // Lo que cae del techo puede caerle a alguien.
    for(const c of D.cabezas?.(g.position)||[])if(hypot(c.x-g.position.x,c.y-g.position.y,c.z-g.position.z)<c.r){o.e={...o.e,tipo:'cabeza',c,p:{x:c.x,y:c.y+.08,z:c.z},n:{x:0,y:1,z:0}};choca();return}
    if(g.position.y<=f+.004){g.position.y=f+.004;o.f='suelo';o.t=0;M.sonar('masaPlof',{x:g.position.x,z:g.position.z});m.aplasta(.6);D.alSuelo?.(g.position,o.v);g.rotation.set(0,o.gira||0,0)}}
    if(!o)return;if(o.f==='cabeza'&&!o.e.c?.tito&&o.t>1.9){D.devuelve(o.e.c);return}if(o.f==='suelo'&&o.t>.3){o=null;D.quieta?.();return}
   m.paso(dt);D.vista.pinta()},
  quita(){if(o?.f==='cabeza')D.molde.suelta();o=null}}
}
export function crearPuntos(){
 const mat=new T.MeshBasicMaterial({color:'#fff6df',transparent:true,opacity:.9,depthWrite:false}),p=new T.InstancedMesh(BOLA,mat,PUNTOS);p.frustumCulled=false;p.visible=false;p.name='Por dónde irá la masa';p.renderOrder=5
 const r=new T.Mesh(new T.RingGeometry(.075,.098,28),new T.MeshBasicMaterial({color:'#ffd23e',transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide}));r.visible=false;r.name='Dónde dará la masa';r.renderOrder=5;return {puntos:p,marca:r}}
