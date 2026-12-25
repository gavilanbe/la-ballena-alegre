// Jugar con la masa: la cámara en tus ojos, la masa en la palma izquierda y la derecha en la punta del ratón o del dedo.
// Dentro de la masa, la tocas. Fuera, mueves la mano que la sostiene: arriba de golpe, al aire; hacia ti, puntería.
import * as T from 'three'
import {crearEscena} from '../vivo/escena.js'
import {NODOS} from './masa.js'
import {alAire,punteria,mirador} from './lanzar.js'
import {crearPonerse} from './ponerse.js'
import {crearPegado,rasgos,reconoce,remata,vive,FIGURA} from './figuras.js'
import {botones} from './estilo.js'
const {min,max,abs,sin,cos,exp,hypot,atan2,PI,sqrt,sign,random}=Math
const lim=(v,a,b)=>v<a?a:v>b?b:v,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),vuelta=a=>atan2(sin(a),cos(a))
// Dónde cae la yema (o el centro de la palma) en los ejes de la muñeca, según la forma de la mano. Medido en su esqueleto.
const YEMA={indice:[.040,-.006,.114],pinza:[.027,-.041,.078],agua:[.016,-.018,.070],cuenco:[-.016,.020,.056],puño:[.030,-.018,.055]}
export function muneca(forma,p,rx,ry,rz=0){
 let [x,y,z]=YEMA[forma]||YEMA.agua;let c=cos(rz),s=sin(rz);[x,y]=[x*c-y*s,x*s+y*c];c=cos(rx);s=sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=cos(ry);s=sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];return [p[0]-x,p[1]-y,p[2]-z]}
const LARGO=.44 // lo más largo que da de sí un churro
export function crearJuego(K,M,D){
 const {masa:m,vista,hilos}=D,T0=new T.Vector3(),T1=new T.Vector3(),T2=new T.Vector3(),M0=new T.Matrix4(),rayo=new T.Raycaster(),ndc=new T.Vector2()
 const esc=crearEscena(K,{clase:'jMasa',salir:()=>sale()}),barra=botones(esc.el,{harina:()=>orden('KeyF'),aire:()=>orden('KeyE'),lanza:()=>orden('KeyQ'),cara:()=>orden('KeyC')})
 const pega=D.pega=crearPegado(m);D.sitio.add(pega.O,pega.A)
 const j={fase:'manos',t:0,T:0,ocio:0,px:0,py:0,movido:0,
  // La palma: dónde está de más, en metros (izquierda, arriba, delante), y a qué va.
  o:[0,0,0],v:[0,0,0],meta:[0,0,0],vel:[0,0,0],
  ve:[.10,.10,.05],g:null,golpes:0,ultimo:-9,camina:[],trozo:null,tension:0,zoom:0,medio:0,rasgos:rasgos(),nuevo:false,hizo:{}}
 const PALMA=D.palma=[-.004,.860,.325] // en el cuerpo: izquierda, arriba, delante
 const cuerpo=(x,y,z)=>[PALMA[0]+j.o[0]-x,PALMA[1]+j.o[1]+y,PALMA[2]+j.o[2]-z]
 const mundo=(q,o=T0)=>{const r=K.rumbo,p=K.p;return o.set(p.x+q[0]*cos(r)+q[2]*sin(r),p.y+q[1],p.z-q[0]*sin(r)+q[2]*cos(r))}
 const R={o:[0,0,0],d:[0,0,-1]}
 // La recta del ratón, en los ejes de la masa.
 function apunta(){const C=K.camera;ndc.set(j.px,j.py);C.updateMatrixWorld();rayo.setFromCamera(ndc,C);D.sitio.updateMatrixWorld(true);M0.copy(D.sitio.matrixWorld).invert();T0.copy(rayo.ray.origin).applyMatrix4(M0);T1.copy(rayo.ray.direction).transformDirection(M0);R.o=[T0.x,T0.y,T0.z];R.d=[T1.x,T1.y,T1.z];return R}
 const toca=()=>{const {o,d}=apunta();return m.rayo(o[0],o[1],o[2],d[0],d[1],d[2])}
 // Un punto de la recta en el plano que pasa por q y mira a n: arrastrar va siempre por un plano de cara a la cámara.
 function enPlano(q,n){const {o,d}=apunta(),k=((q[0]-o[0])*n[0]+(q[1]-o[1])*n[1]+(q[2]-o[2])*n[2])/(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]||1e-6);return [o[0]+d[0]*k,o[1]+d[1]*k,o[2]+d[2]*k]}
 // El brazo da para lo que da. Si el dedo pide más, el cuerpo se echa y gira un poco y la palma tira hacia el otro lado;
 // y si aun así no llega, la punta se queda donde llegan los dedos: el hilo siempre acaba en la mano.
 const falta=[0,0,0],cede=[0,0,0],HOM=[-.179,.87,.04],HOI=[.179,.87,.04],BRAZO=.330
 // De pie y quieta cambia el peso de pierna y mira alrededor: con las manos ocupadas, no. Se mide dónde tiene los hombros y se endereza.
 const recto={lado:0,ladea:0,giro:0}
 function hombros(dt){
  for(let k=0;k<2;k++){const b=M.mano('yo',k)?.parent?.parent;if(!b)return;b.getWorldPosition(T1);const q=M.enMi(T1.x,T1.y,T1.z),H=k?HOI:HOM;for(let i=0;i<3;i++)H[i]=q[i]}
  const f=1-exp(-11*dt),w=.358;recto.lado=lim(recto.lado-(HOM[0]+HOI[0])/2*f,-.09,.09);recto.ladea=lim(recto.ladea-(HOI[1]-HOM[1])/w*f,-.25,.25);recto.giro=lim(recto.giro-((HOM[2]-HOI[2])/w-sin(j.giro||0))*f,-.4,.4)}
 function alcanza(p,forma,rx,ry){
  const e=muneca(forma,cuerpo(p[0],p[1],p[2]),rx,ry),x=e[0]-HOM[0],y=e[1]-HOM[1],z=e[2]-HOM[2],l=hypot(x,y,z),f=l>BRAZO?1-BRAZO/l:0;j.lejos=lim((l-.26)/.10,0,1);falta[0]=x*f;falta[1]=y*f;falta[2]=z*f
  return f?[p[0]+x*f,p[1]-y*f,p[2]+z*f]:p}
 // Lo que le falta al brazo lo pone la otra mano, acercando la masa: `cede` es lo que ya ha puesto.
 const tiran=(x,y,z,dt,k=.42)=>{const f=1-exp(-22*dt);for(let i=0;i<3;i++)cede[i]=lim(cede[i]+(falta[i]-cede[i])*f,-.09,.09);j.meta=[lim(x*k*.7,-.05,.05)-cede[0],lim(-y*k,-.085,.02)-cede[1],lim(z*k,-.07,.02)-cede[2]]}
 const suena=(id,o)=>M.sonar(id,o),aMundo=(x,y,z,o=T2)=>D.sitio.localToWorld(o.set(x,y,z))
 const polvo=(p,n,o={})=>M.motas({x:p.x,y:p.y,z:p.z},{n,color:['#fffaf0','#f4ead6'],vel:.28,sube:.30,cae:.35,roza:3,dur:1.0,tam:.022,crece:2.6,suave:1,ancho:.03,alfa:.5,...o})
 const C={K,M,D,j,m,esc,mundo,cuerpo,polvo,suena,sale,alSuelo:(p,v)=>D.alSuelo(p,v)}
 const ponerse=crearPonerse(C)
 const cambia=()=>{j.nuevo=true;j.unida=false;m.cerrado=m.firme=false;j.quieto=0;if(j.figura){j.figura=null;D.figura=null;pega.vacia(false);barra.dice('')}}
 const limpia=()=>{j.rasgos=rasgos();cambia()}
 // Con la cámara en sus ojos, el cuello estorba en cuanto se inclina.
 const cuello=si=>K.player.figura.H.cuello.scale.setScalar(si?.001:1)
 // Si se te posa un gorrión en el brazo, pesa; y si se lleva un pellizco, queda la marca.
 D.pisa=v=>{j.v[1]-=v};D.olvida=()=>{j.rasgos=rasgos();j.nuevo=j.unida=false;j.figura=null;j.quieto=0};D.alRobo=(h,b)=>{const x=b[0]-h.p[0],y=b[1]-h.p[1],z=b[2]-h.p[2],l=hypot(x,y,z)||1e-3;j.corte={t:0,a:parte(h.p,x/l,y/l,z/l,l),b};j.rasgos.tirones.push({i:h.i,L:.016});cambia();j.v[1]+=.25}
 // ── Cambiar de manos a aire, puntería o cara, y volver ──
 function pasa(otra,...a){barra.ve(false);cuello(false);arranca(true);j.g=null;j.pega=null;j.harina=null;m.deja();soltarTrozo();esc.pista(null);j.otra=otra;j.fase='otra';j.meta=[0,0,0];otra.entra?.(...a)}
 D.vuelve=()=>{j.otra?.sal?.();j.otra=null;j.fase='manos';j.g=null;D.donde='juego';K.scene.add(D.sitio);m.suelo=0;m.perfil=null;m.monta=.020;m.apoyo=.046;m.caida=0;j.recoge=.6;D.molde.suelta();M.calla?.('yo');j.o=[0,-.05,0];j.v=[0,-.4,0];M.ojoNuevo=true;j.w=null;j.quieto=0;D.sitio.scale.setScalar(1)}
 // Tirada contra algo: la cámara la acompaña. Si le cae a alguien en la cabeza, la devuelve.
 D.vuela=t=>{barra.ve(false);cuello(false);j.otra?.sal?.();j.fase='otra';D.vuelo.lanza(t);D.avisa?.(t);const v1=new T.Vector3(),v2=new T.Vector3(),L=t.L,a=L[max(0,L.length-1-(22+L.length*.12|0))],b=t.p,s={t:0,k:0};
  const l=hypot(b.x-K.p.x,b.z-K.p.z)||1,dx=(b.x-K.p.x)/l,dz=(b.z-K.p.z)/l,lejos=min(1.75,l*.62);
  // Desde dónde se ve el golpe: ni metida en un tronco ni con el tronco delante.
  const [ex,ez]=mirador(M,b,[lejos,l*.42,l*.82,l*1.05].flatMap(q=>[.62,-.40,.28,-.75,1.1,-1.2].map(w=>[b.x-dx*q-dz*w,b.z-dz*q+dx*w])))
  j.otra={mira:true,avanzar(dt){s.t+=dt;if(D.deTito||D.cazando){s.dev=D.cazando;s.tito||=D.deTito}else if(t.tipo==='cabeza'&&!t.c.tito&&D.vuelo.activo&&D.vuelo.o.f==='cabeza'){if(D.vuelo.o.t>1.9&&!s.dev){s.dev=true;D.devuelve(t.c)}}else if(!D.vuelo.activo&&s.t>t.t+.6||s.t>7){sale();return null}
    const g=D.sitio.getWorldPosition(v1),q=M.enMi(g.x,g.y,g.z),caza=s.dev&&D.cazando;return {inclina:.05,nuca:-.1,vista:[lim(q[0]*.4,-1,1),lim((q[1]-1.2)*.4,-1,1)],sinMochila:false,cara:t.tipo==='cabeza'&&D.vuelo.o?.f==='cabeza'?{pasma:.8,ceja:1,risa:.5}:{contenta:1,ceja:.5},mano:w=>caza?{k:1,x:w*.10,y:1.0,z:.30,rx:-.9,forma:'cuenco',fuera:1}:w<0?{k:lim(1-s.t*2.4,0,1),x:-.08,y:1.05,z:.33,rx:-.2,forma:'abierta',fuera:1}:{k:0}}},
   encuadrar(dt){const g=D.sitio.getWorldPosition(v1),u=suave((s.t-.02)/max(.25,t.t*.85));if(D.deTito&&D.diana.f&&(D.diana.f!=='espera'||s.t>t.t)&&D.diana.f!=='pega')return D.diana.encuadra(dt);if(s.tito&&s.dev&&D.cazando)return D.diana.recoges(dt);if(s.dev&&D.cazando){M.camara([K.p.x+sin(K.rumbo+.4)*1.9,K.p.y+1.15,K.p.z+cos(K.rumbo+.4)*1.9],[K.p.x,K.p.y+1,K.p.z],{fov:44,dt,k:12});return}
    const y=max(M.suelo(ex,ez)+.35,b.y+(t.tipo==='techo'?-.9:t.tipo==='suelo'?1.0:.28));s.ini||=M.ojo.toArray();M.camara([mez(s.ini[0],ex,u),mez(s.ini[1],y,u),mez(s.ini[2],ez,u)],[g.x,g.y,g.z],{fov:K.camera.aspect<1?52:42,dt,k:14})}}}
 // Lo que se puede hacer con una tecla o un botón, estés como estés.
 function orden(c){
  if(j.fase==='otra')return j.otra?.tecla?.(c)
  j.ocio=0;D.gorriones?.espanta()
  if(c==='KeyF')return enharina();if(c==='KeyE'){j.hizo.aire=1;return pasa(alAire(C,{fuerza:.45,giro:random()-.3}))}
  if(c==='KeyQ'){j.hizo.lanza=1;return pasa(punteria(C,{tira:.45}))}if(c==='KeyC'){j.hizo.cara=1;return pasa(ponerse)}
  if(c==='KeyR'&&!j.g){j.g={tipo:'rueda',solo:.95,k:.05,h:[0,.06,0],u:[0,0,0],p3:[0,0,0],t:0};limpia()}}
 // ── Los gestos ──
 // La aguja que hay bajo el dedo: se busca en la pantalla, de la raíz a la punta, y no valen las que tapa la masa.
 function agujaAhi(r){
  const h=toca(),C_=K.camera,A=C_.aspect,o=R.o,tapa=h?hypot(h.x-o[0],h.y-m.baja(h.x,h.z)-o[1],h.z-o[2])+.014:9;let b=-1,d0=r.tactil?.10:.06
  pega.agujas.forEach((q,i)=>{if(q.suya||!q.fin||q.saca)return;const p=pega.punta(q,T0),f=q.fin,a=D.sitio.localToWorld(T1.copy(p)).project(C_),ax=a.x*A,ay=a.y,e=D.sitio.localToWorld(T2.copy(f)).project(C_),dx=e.x*A-ax,dy=e.y-ay,t=lim(((r.x*A-ax)*dx+(r.y-ay)*dy)/(dx*dx+dy*dy||1),0,1),d=hypot(ax+dx*t-r.x*A,ay+dy*t-r.y);if(d<d0&&hypot(mez(p.x,f.x,t)-o[0],mez(p.y,f.y,t)-o[1],mez(p.z,f.z,t)-o[2])<tapa){d0=d;b=i}})
  return b}
 // La pinza va a la aguja, tira y la suelta al aire. Va por su cuenta: aunque el toque sea cortísimo, la mano llega.
 function arranca(ya){
  const s=j.saca;if(!s)return;j.saca=null;const i=pega.agujas.indexOf(s.q);if(i<0)return;const p=pega.punta(s.q),f=s.q.fin,w=aMundo(f.x,f.y,f.z);pega.quita(i);if(!ya)M.motas({x:w.x,y:w.y,z:w.z},{n:1,color:'#a9793f',vel:.6,sube:1.1,cae:3,roza:.6,dur:.8,tam:.05,crece:1,suave:.2,alfa:1,forma:'aguja',ancho:.01})
  for(let i=0;i<m.N;i++){const k=i*3,d=hypot(m.X[k]-p.x,m.X[k+1]-p.y,m.X[k+2]-p.z);if(d<.028)m.mugre[i]*=.35}
  if(!pega.agujas.some(q=>!q.suya)){for(let i=0;i<m.N;i++)m.mugre[i]*=.25;if(!ya)suena('masaMagia',{fuerza:.5})}}
 function sacando(dt){const s=j.saca;if(!s)return;s.t+=dt;if(s.t>.085&&!s.son){s.son=true;suena('aguja',{tono:.9+.4*random()})}s.q.saca=max(.001,suave((s.t-.085)/.13));if(s.t>.24)arranca()}
 function pulsa(r){
  j.ocio=0;j.movido+=.02;j.px=r.x;j.py=r.y;j.camina=[];if(j.fase!=='manos')return j.otra?.pulsa?.(r);D.gorriones?.espanta();if(j.harina||j.pega&&!j.pega.dado)return
  // ¿Una aguja? Se quita de un pellizco.
  if(pega.agujas.some(q=>!q.suya)){const b=agujaAhi(r);if(b>=0){arranca();j.saca={q:pega.agujas[b],t:0};pega.agujas[b].saca=.001;j.g={tipo:'quita',t:0};return}}
  const h=toca();if(h){j.g={h:[h.x,h.y,h.z],n:[h.nx,h.ny,h.nz],i:h.i,t:0,p:0,m:0,L:0};clava();return}
  // Cerca del borde también vale: se agarra la orilla.
  const {o,d}=R,c=m.orilla(o[0],o[1],o[2],d[0],d[1],d[2]);if(c.d<.013){j.g={h:[c.x,c.y+m.baja(c.x,c.z),c.z],n:[c.nx,c.ny,c.nz],i:c.i,t:0,p:0,m:0,L:0};clava();return}
  j.g={tipo:'mueve',x:r.x,y:r.y,t:0,vy:0,vx:0,ax:r.x,ay:r.y,sube:0}}
 // El dedo entra ya: lo que se ve no puede esperar a saber qué gesto va a ser.
 function clava(){const g=j.g,{d}=R,n=g.n,k=.62;let x=-n[0]*k+d[0]*(1-k),y=-n[1]*k+d[1]*(1-k),z=-n[2]*k+d[2]*(1-k);const l=hypot(x,y,z)||1;g.d=[x/l,y/l,z/l];g.s=m.hunde([{o:g.h,d:g.d}]);g.tipo='hunde';g.T=j.T;suena('masaHunde',{fuerza:.35,tono:1.1})}
 function mueve(r){j.ocio=0;j.movido+=abs(r.x-j.px)+abs(r.y-j.py);j.px=r.x;j.py=r.y;if(j.fase!=='manos')j.otra?.mueve?.(r)}
 const gasta=(h,r,k)=>{for(let i=0;i<m.N;i++){const q=i*3,l=hypot(m.R[q]-h[0],m.R[q+1]-h[1],m.R[q+2]-h[2]);if(l<r*2)m.harina[i]*=1-k*exp(-l*l/(r*r))}}
 function suelta(){
  const g=j.g;j.g=null;j.meta=[0,0,0];cede.fill(0);if(j.fase!=='manos')return j.otra?.suelta?.();if(!g)return
  if(g.tipo==='hunde'){m.deja();if(j.T-g.T<.20&&g.m<.012)return manotazo(g);suena('masaSale',{fuerza:.5+.8*min(1,g.p/.02)});gasta(g.h,.016,.5);if(D.harina<.35)j.pegado={h:g.h,t:0};if(!g.mano)j.rasgos.dedos.push({i:g.i});cambia();j.hizo.hunde=1;return}
  if(g.tipo==='tira'){m.deja();if(g.L>.014){const s=g.s;m.lima([g.h[0]+s.x,g.h[1]+s.y,g.h[2]+s.z],.016,4);suena('masaSale',{fuerza:.6});j.rasgos.tirones.push({i:g.i,L:g.L});cambia();j.hizo.tira=1}return}
  if(g.tipo==='dobla'){suena('masaBulto');cambia();j.asienta={t:0};j.unida=!!g.unida;return}
  if(g.tipo==='trozo'){const h=j.trozo&&toca();if(h){m.vol=min(m.vol/.985,D.vol);m.pega([h.x,h.y,h.z],.0115,.0125);suena('masaPega');j.rasgos.tirones.push({i:h.i,L:.016});j.trozo=null;D.trozo.visible=false;cambia()}else soltarTrozo();return}
  if(g.tipo==='mueve'){if(g.apunta)return;const v=g.vy;if(v>1.5&&g.sube>.10){j.hizo.aire=1;pasa(alAire(C,{fuerza:lim((v-1.5)/3.2,0,1),giro:g.vx}))}return}
  if(g.tipo==='restriega'||g.tipo==='rueda'||g.tipo==='enrosca'){j.contra=null;cambia()}}
 function soltarTrozo(){if(!j.trozo)return;j.trozo=null;D.trozo.visible=false;const p=aMundo(...j.ve);D.miga?.(p.x,p.y,p.z)}
 // Un manotazo: sube un poco, cae con la palma abierta y la deja más plana. Si ya es una torta, la dobla y la vuelve a chafar.
 function manotazo(g){j.golpes=j.T-j.ultimo<1.1?j.golpes+1:1;j.ultimo=j.T;const c=m.caja(),alto=c.y1;j.pega={t:0,h:g.h,dado:false,dobla:alto<.037,alto};j.hizo.plas=1}
 function pegar(dt){
  const q=j.pega;q.t+=dt;if(q.dado)return q.t>.30&&(j.pega=null)
  if(q.t<.085)return
  q.dado=true;const p=aMundo(0,.03,0);M.golpe(.010);j.v[1]-=.55;limpia()
  if(q.dobla){m.dobla(j.golpes%2?.5:-.6);suena('masaDobla',{fuerza:.9});M.luego(.27,()=>{if(j.fase==='manos'&&!j.g&&!m.doblando){m.aplasta(.72,.09);suena('masaPlof',{tono:.95+.12*random()});j.v[1]-=.6;M.golpe(.012);polvo(aMundo(0,.02,0),D.harina>.05?10:3)}})}
  else{m.aplasta(max(j.golpes>1?.66:.70,.0235/q.alto));if(m.forma!=='churro'&&q.alto*.7<.06)m.forma='torta';suena('masaPlas',{tono:.94+.14*random()});polvo(p,D.harina>.05?16:4,{vel:.5})}}
 // Harina: la mano va al saquito, vuelve y espolvorea.
 function enharina(){if(j.harina||j.g)return;j.harina={t:0};j.hizo.harina=1;suena('zas',{fuerza:.3})}
 function espolvorea(dt){
  const h=j.harina;h.t+=dt;if(h.t>.34&&h.t<1.05){h.n=(h.n||0)-dt;if(h.n<=0){h.n=.05;const p=aMundo(j.ve[0],j.ve[1]-.015,j.ve[2]);M.motas({x:p.x,y:p.y,z:p.z},{n:5,color:['#fffaf0','#ffffff'],vel:.16,sube:-.35,cae:.9,roza:2.4,dur:.75,tam:.015,crece:3.2,suave:1,ancho:.022,alfa:.55})}
   for(let i=0;i<m.N;i++){const k=i*3,up=m.nor[k+1];if(up>-.1)m.harina[i]=min(.86,m.harina[i]+dt*1.5*(.35+.65*up)*exp(-((m.R[k]-j.ve[0])**2+(m.R[k+2]-j.ve[2])**2)/.0052))}}
  if(!h.son&&h.t>.34){h.son=true;suena('masaHarina')}if(h.t>1.2){j.harina=null;polvo(aMundo(0,.08,0),8)}}
 // Por dónde va el dedo: cuánto ha ido y venido, y si está dando vueltas.
 function lee(p){
  const L=j.camina;L.push([p[0],p[1],p[2],j.T]);while(L.length&&j.T-L[0][3]>1.05)L.shift();if(L.length<4)return {vueltas:0,gira:0,largo:0}
  let xx=0,xz=0,zz=0,largo=0,mx=0,mz=0;for(const q of L){mx+=q[0];mz+=q[2]}mx/=L.length;mz/=L.length;for(const q of L){const a=q[0]-mx,b=q[2]-mz;xx+=a*a;xz+=a*b;zz+=b*b}
  const a=.5*atan2(2*xz,xx-zz),ux=cos(a),uz=sin(a);let v=0,d0=0,gira=0,ox=0,oz=0,hay=false,ac=0
  for(let i=1;i<L.length;i++){const x=L[i][0]-L[i-1][0],z=L[i][2]-L[i-1][2],l=hypot(x,z);largo+=l;const s=x*ux+z*uz;ac+=s;if(abs(ac)>.008){const q=sign(ac);if(d0&&q!==d0)v++;d0=q;ac=0}
   if(l>.0009){if(hay){const c=atan2(ox*z-oz*x,ox*x+oz*z);if(abs(c)<2.2)gira+=c}ox=x;oz=z;hay=true}}
  const e=sqrt(max(0,(xx+zz)/2-sqrt(((xx-zz)/2)**2+xz*xz))/(((xx+zz)/2+sqrt(((xx-zz)/2)**2+xz*xz))||1));return {vueltas:v,gira,largo,ux,uz,redondo:e}}
 const lado=n=>{let x=-n[2],z=n[0],l=hypot(x,z);return l<.2?[1,0,0]:[x/l,0,z/l]}
 function gesto(dt){
  const g=j.g;g.t+=dt
  if(g.tipo==='quita'||g.tipo==='trozo')return // El pellizco ya va en los dedos: de él se ocupa la mano.
  if(g.tipo==='mueve'){// La mano entera va con el ratón.
   const x=(j.px-g.x)*.16*max(.55,K.camera.aspect**.4),y=(j.py-g.y)*.15;g.vy=mez(g.vy,(j.py-g.ay)/max(dt,.004),.35);g.vx=mez(g.vx,(j.px-g.ax)/max(dt,.004),.35);g.ax=j.px;g.ay=j.py;g.sube=j.py-g.y;j.meta=[lim(-x,-.11,.11),lim(y,-.07,.15),lim(y*.35,-.05,.07)]
   if(g.sube<-.34&&g.t>.12){j.hizo.lanza=1;g.apunta=true;const o=punteria(C,{tira:.12});pasa(o);o.mueve({x:j.px,y:j.py})}
   // Despacio y arriba del todo: a la cara.
   if(g.sube>.62&&g.vy<.5&&(g.alto=(g.alto||0)+dt)>.35){j.hizo.cara=1;pasa(ponerse);ponerse.pulsa({x:j.px,y:j.py})}return}
  if(g.solo!=null){g.solo-=dt;const a=g.t*15;g.p3=[cos(a)*.036,.06,sin(a)*.036];rodar(g,g.p3,dt);if(g.solo<=0){j.g=null;j.contra=null}return}
  g.plano||=[-R.d[0],-R.d[1],-R.d[2]];const p=enPlano(g.h,g.plano),dx=p[0]-g.h[0],dy=p[1]-g.h[1],dz=p[2]-g.h[2],l=hypot(dx,dy,dz);g.m=max(g.m||0,l);g.p3=p
  if(g.tipo==='hunde'){
   if(l>.0105&&g.t<.55||l>.024){// Se ha ido: ahora pellizca. O, si es un churro, lo dobla.
    m.aprieta(g.s,0);m.deja();j.camina=[];g.L=0;if(m.forma==='churro'&&m.largo>.19){g.tipo='dobla';empiezaDoblar(g);return doblar(g,p,dt)}
    g.s=m.pellizca(g.h,.0125,g.n,lado(g.n));g.tipo='tira';suena('masaTira',{fuerza:.5});return tira(g,p,dt)}
   const e=g.t<.5?.021*(1-exp(-g.t*7)):.021+.016*(1-exp(-(g.t-.5)*3));g.p=e
   if(g.t>.62&&!g.mano){// Y si se aguanta, la mano entera: la masa sale entre los dedos.
    m.aprieta(g.s,0);m.deja();g.mano=true;const h=g.h,n=g.n,L=[];for(let i=0;i<4;i++){const a=(i-1.5)*.0215,q=m.rayo(h[0]+a*.62+n[0]*.06,h[1]+n[1]*.06-m.baja(h[0],h[2]),h[2]-a*.80+n[2]*.06,-n[0],-n[1],-n[2]);if(q)L.push({o:[q.x,q.y,q.z],d:g.d,e:[-.78,0,-.62]})}
    if(!L.length)L.push({o:h,d:g.d});g.s=m.hunde(L,.0092);g.e0=0;suena('masaEstruja',{fuerza:1})}
   if(g.mano){g.e0+=dt;const a=g.e0,q=.030*(1-exp(-a*4))+.0025*sin(a*9)*exp(-a*.6);m.aprieta(g.s,[q*.86,q,q*.97,q*.78]);g.p=q;g.ruido=(g.ruido||0)-dt;if(g.ruido<0&&a>.5&&l>.004){g.ruido=.5;suena('masaEstruja',{fuerza:.6})}}
   else m.aprieta(g.s,e);return}
  if(g.tipo==='tira')return tira(g,p,dt)
  if(g.tipo==='dobla')return doblar(g,p,dt)
  if(g.tipo==='restriega')return restriega(g,p,dt)
  if(g.tipo==='rueda')return rodar(g,p,dt)
  if(g.tipo==='enrosca')return enrosca(g,p,dt)}
 function tira(g,p,dt){
  const w=lee(p),pide=hypot(p[0]-g.h[0]+cede[0],p[1]-g.h[1]-cede[1],p[2]-g.h[2]+cede[2]);g.rx=mez(.85,-.30,suave(pide/.075));p=g.p3=alcanza(p,'pinza',g.rx,.62) // Pellizca desde arriba y, al estirar, la muñeca se tumba.
  // Una elipse gorda tanto vale para un churro como para una bola: manda si el dedo va girando o va y viene.
  if(w.vueltas>=2&&w.largo>.07&&(w.redondo<.28||w.redondo<.45&&abs(w.gira)<3.2)){j.meta=[0,0,0];m.estira(g.s,0,0,0);m.deja();return empiezaChurro(g,w)}
  if(abs(w.gira)>5.2&&w.largo>.09&&w.redondo>.30){j.meta=[0,0,0];m.estira(g.s,0,0,0);m.deja();return empiezaBola(g,w,p)}
  const x=p[0]-g.h[0],y=p[1]-g.h[1],z=p[2]-g.h[2],l=hypot(x,y,z);tiran(x,y,z,dt);const tope=m.radio*(m.forma==='torta'?1.6:1.8)*(1-.45*m.seca);g.L=l // Lo que cuenta es lo que pide el dedo, aunque el brazo no dé más.
  j.tension=lim((pide-.03)/(tope-.03),0,1);m.estira(g.s,x,y,z,j.tension);if(abs(l-(g.oido||0))>.022){g.oido=l;suena('masaTira',{fuerza:.35+.6*j.tension,tono:.9+.5*j.tension})}
  if(pide>tope){// Se queda un trozo entre los dedos, y el resto vuelve de golpe.
   m.deja();j.corte={t:0,a:parte(g.h,x/l,y/l,z/l,l)};j.trozo={t:0};m.vol*=.985;suena('masaRompe');M.golpe(.006);j.tension=0;j.rasgos.tirones.push({i:g.i,L:l*.4});cambia();j.hizo.rompe=1;j.meta=[0,0,0];cede.fill(0);j.g={tipo:'trozo',t:0}}}
 // Lo que se había estirado vuelve de golpe; queda un pico, y de ahí cuelga el hilo.
 function parte(h,ux,uy,uz,l){
  const ini=l*.14,top=l*.40;for(let i=0;i<m.N;i++){const q=i*3,x=m.R[q]-h[0],y=m.R[q+1]-h[1],z=m.R[q+2]-h[2],e=x*ux+y*uy+z*uz;if(e<ini)continue;const a=x-ux*e,b=y-uy*e,c=z-uz*e,w=1-suave((hypot(a,b,c)-.020)/.014);if(!w)continue // Solo el cuello: el resto de la masa, aunque quede hacia ese lado, no se corta.
   const k=w*.62*suave((e-ini)/(top-ini)),v=w*(e>top?(e-top)*.93:0);for(const A of [m.R,m.Q]){A[q]-=a*k+ux*v;A[q+1]=max(m.suelo,A[q+1]-b*k-uy*v);A[q+2]-=c*k+uz*v}}
  const p=[h[0]+ux*l*.42,h[1]+uy*l*.42,h[2]+uz*l*.42];m.lima(p,.020,5);return p}
 // Restregar: entre las dos palmas sale un churro, atravesado a como se frota.
 function empiezaChurro(g,w){g.tipo='restriega';g.ux=w.ux;g.uz=w.uz;g.ant=[...g.p3];j.rasgos=rasgos();cambia();j.hizo.churro=1;pega.vacia(false)
  const c=m.caja(),L=max(c.x1-c.x0,c.z1-c.z0);if(m.forma!=='churro'){m.churro(-w.uz,w.ux,min(L,.2));m.tiende();m.angulos();g.k=.02}else{m.recto=true;g.k=.05}m.espiral=0;suena('masaRueda')}
 function restriega(g,p,dt){
  const w=lee(p);if(m.largo>.2&&abs(w.gira)>5.2&&w.redondo>.30)return empiezaRosca(g,w,p)
  const s=(p[0]-g.ant[0])*g.ux+(p[2]-g.ant[2])*g.uz;g.ant=[...p];g.k=min(.16,g.k+abs(s)*.9);const L=min(LARGO,m.largo+abs(s)*.36*(1-m.largo/(LARGO+.06)));m.churro(m.ux,m.uz,L);const r=m.gordo;m.recto=true;m.tiende();m.vuelta+=s/r*(g.ux*-m.uz+g.uz*m.ux>0?1:-1)*.8
  m.envuelve(1-(1-g.k)**(dt*60));g.r=(g.r||0)+abs(s);if(g.r>.055){g.r=0;suena('masaRueda',{fuerza:.6+.4*random(),tono:.9+.25*random()});if(D.harina>.1)polvo(aMundo(0,.02,0),2)}}
 // Dar vueltas: entre las palmas se hace una bola.
 function empiezaBola(g,w,p){g.tipo='rueda';g.k=0;g.u=[...p];m.espiral=0;j.rasgos=rasgos();cambia();j.hizo.bola=1;pega.vacia(false);suena('masaRueda')}
 function rodar(g,p,dt){
  const x=p[0]-g.u[0],z=p[2]-g.u[2],l=hypot(x,z);g.u=[...p];g.k=min(.13,g.k+l*.45);if(l>.0004){m.rueda(z/l,0,-x/l,min(.6,l/m.radio*.9));m.redondea((1-(1-g.k)**(dt*60))*min(1,l*90))}
  g.r=(g.r||0)+l;if(g.r>.06){g.r=0;suena('masaRueda',{fuerza:.6+.4*random(),tono:.85+.2*random()})}}
 // Un churro y vueltas: se enrosca.
 function empiezaRosca(g,w,p){g.tipo='enrosca';g.s0=sign(w.gira);g.e=0;g.u=[...p];g.eje=m.eje.slice();m.recto=false;m.anota();j.camina=[];suena('masaDobla',{fuerza:.6})}
 function enrosca(g,p,dt){
  const w=lee(p),l=hypot(p[0]-g.u[0],p[2]-g.u[2]);g.u=[...p];g.e=min(1,g.e+l*2.9);m.espiral=g.e;espira(m,g.eje,g.e,g.s0);m.repon();g.r=(g.r||0)+l;if(g.r>.05){g.r=0;suena('masaRueda',{fuerza:.7,tono:.8+.4*g.e})}}
 // Doblar un churro: se tira de un nudo y los demás lo siguen sin estirarse.
 function empiezaDoblar(g){m.recto=false;m.anota();g.nudo=Math.round((m.tt[g.i]+1)/2*(NODOS-1));const e=m.eje,k=g.nudo*3;g.e0=[e[k],e[k+1],e[k+2]];g.l=[];for(let i=0;i<NODOS-1;i++)g.l.push(hypot(e[i*3+3]-e[i*3],e[i*3+4]-e[i*3+1],e[i*3+5]-e[i*3+2]));g.antes=e.slice();suena('masaTira',{fuerza:.4,tono:.8})}
 function doblar(g,p,dt){
  // El dedo va por el plano de la palma, no por el de la pantalla: así el churro se dobla tendido y las puntas se encuentran.
  p=enPlano(g.h,[0,1,0]);const w=lee(p);p=g.p3=alcanza(p,'pinza',.75,.62);tiran(p[0]-g.h[0],0,p[2]-g.h[2],dt,.3);if(w.vueltas>=2&&w.largo>.09&&w.redondo<.45){m.eje.set(g.antes);m.repon();return empiezaChurro(g,w)}
  if(abs(w.gira)>5.2&&w.largo>.12&&w.redondo>.30){m.eje.set(g.antes);m.repon();return empiezaRosca(g,w,p)}
  const e=m.eje,k=g.nudo*3,x=g.e0[0]+p[0]-g.h[0],y=max(m.gordo*.94,g.e0[1]),z=g.e0[2]+p[2]-g.h[2]
  const lejos=lim(hypot(x,z)/.19,1,9);e[k]=x/lejos;e[k+1]=y;e[k+2]=z/lejos
  // Si se lleva una punta hasta la otra, se pegan: rosquilla.
  if(g.t>.3&&(g.nudo<3||g.nudo>NODOS-4)){const u=(g.nudo<3?NODOS-1:0)*3,l=hypot(e[k]-e[u],e[k+1]-e[u+1],e[k+2]-e[u+2]);if(l<m.gordo*2.6&&m.largo>.2){if(!g.unida){g.unida=true;suena('masaPega');M.golpe(.005)}}else g.unida=false}
  // Los demás lo siguen como una cuerda tendida: cada nudo va hacia donde estaba, a su distancia, y nunca se dobla más cerrado que lo que da su grueso.
  const Y=e[k+1],tope=min(.62,m.largo/(NODOS-1)/(m.gordo*.95)),A=[1,-1].map(s=>{const i=(g.nudo+s)*3;return i<0||i>=NODOS*3?null:atan2(e[i+2]-e[k+2],e[i]-e[k])})
  if(A[0]!=null&&A[1]!=null){const q=vuelta(A[0]-A[1]-PI),x=abs(q)>tope?(q-sign(q)*tope)/2:0;A[0]-=x;A[1]+=x}
  [1,-1].forEach((s,c)=>{let a=A[c];if(a==null)return;for(let i=g.nudo;i+s>=0&&i+s<NODOS;i+=s){const u=i*3,v=(i+s)*3,l=g.l[min(i,i+s)];if(i!==g.nudo)a+=lim(vuelta(atan2(e[v+2]-e[u+2],e[v]-e[u])-a),-tope,tope);e[v]=e[u]+cos(a)*l;e[v+2]=e[u+2]+sin(a)*l;e[v+1]+=(Y-e[v+1])*.3}})
  if(!g.oye||hypot(p[0]-g.oye[0],p[2]-g.oye[2])>.03){g.oye=[...p];suena('masaRueda',{fuerza:.35,tono:1.2})}m.repon()}
 // Lo que se ha doblado en el aire baja a la palma: el nudo que pille más cerca, al centro, y los demás con él.
 function asienta(dt){
  const a=j.asienta;if(!a)return;if((a.t+=dt)>.9||m.forma!=='churro'||j.g){j.asienta=null;return}const e=m.eje;let b=0,d=1e9;for(let k=0;k<NODOS;k++){const l=hypot(e[k*3],e[k*3+2]);if(l<d){d=l;b=k*3}}const f=1-exp(-9*dt),s=max(0,d-.012)/(d||1),x=e[b]*s*f,z=e[b+2]*s*f;for(let k=0;k<NODOS*3;k+=3){e[k]-=x;e[k+2]-=z;e[k+1]+=(m.gordo*.94-e[k+1])*f}m.repon()}
 // Rodando sale apuntándote a la barriga. Al soltarlo, la palma lo pone de través, que se vea entero.
 function gira(dt){
  if(m.forma!=='churro'||!m.recto||j.g||j.saca||j.figura||m.doblando||m.machacando||m.sesion)return;const v=K.camera.aspect<1,a=atan2(m.uz,m.ux),d=atan2(v?.88:.40,v?.47:.92)-a,q=(d-PI*Math.round(d/PI))*(1-exp(-6*dt));if(abs(q)<.0004)return
  m.marcos();m.anota();const c=cos(q),s=sin(q),e=m.eje;for(let k=0;k<NODOS*3;k+=3){const x=e[k],z=e[k+2];e[k]=x*c-z*s;e[k+2]=x*s+z*c}m.ux=cos(a+q);m.uz=sin(a+q);m.repon()}
 // ── Las manos ──
 const der={rx:.6,ry:.75,rz:0},izq={rx:.30,ry:-1.12,rz:0}
 function manos(dt){
  const g=j.g;let forma='indice',p,rx=.62,ry=.72,rapido=30
  if(j.harina){const t=j.harina.t,u=suave(t/.16)*(1-suave((t-.18)/.16));p=t<.34?[mez(.10,.20,u),mez(.13,.02,u),mez(.0,.10,u)]:[.004+.030*sin(t*17),.155,.012*cos(t*13)];forma='pinza';rx=.95;rapido=22}
  else if(j.saca?.q.fin){const f=j.saca.q.fin;p=[f.x,f.y+m.baja(f.x,f.z)-.004,f.z];forma='pinza';rx=.70;ry=.62;rapido=52}
  else if(j.pega){const q=j.pega,u=q.t,c=m.caja(),alza=q.dado?.045*suave((q.t-.13)/.16):.050*suave(u/.045)*(1-suave((u-.045)/.04));forma='agua';p=[.004,c.y1+.004+alza,.004];rx=.10-.2*alza*10;ry=.95;rapido=60}
  else if(g?.tipo==='hunde'){const q=g.p;p=g.mano?[g.h[0]+g.d[0]*q*.7+.004,g.h[1]+g.d[1]*q*.7+.010,g.h[2]+g.d[2]*q*.7]:[g.h[0]+g.d[0]*(q-.007),g.h[1]+g.d[1]*(q-.007),g.h[2]+g.d[2]*(q-.007)];if(g.mano){forma='agua';rx=.35;ry=.85}rapido=60}
  else if(g?.tipo==='tira'){const s=g.s;p=[g.h[0]+s.x,g.h[1]+s.y,g.h[2]+s.z];forma='pinza';rx=g.rx??.85;ry=.62;rapido=70}
  else if(g?.tipo==='dobla'){const e=m.eje,k=g.nudo*3;p=[e[k],e[k+1]+m.gordo*.5,e[k+2]];forma='pinza';rx=.75;ry=.62;rapido=60}
  else if(g?.tipo==='trozo'){p=alcanza(enPlano([0,.09,.02],[-R.d[0],-R.d[1],-R.d[2]]),'pinza',.7,.62);forma='pinza';rx=.7;ry=.62;rapido=40}
  else if(g?.tipo==='restriega'||g?.tipo==='rueda'||g?.tipo==='enrosca'){const c=m.caja(),q=g.p3||[0,0,0],a=g.tipo==='restriega'?g.h:[0,0,0];p=[lim(q[0]-a[0],-.06,.06),c.y1+.002,lim(q[2]-a[2],-.055,.055)];forma='agua';rx=.04;ry=.95;rapido=60;j.contra=[p[0],p[2]]}
  else{// Suelta: ronda por encima de donde señalas, y si no haces nada se aparta para que la veas.
   const h=toca(),q0=suave((j.ocio-.35)/.7),n=.026+.004*sin(j.T*2.1);if(h){p=[h.x+h.nx*n*.6-R.d[0]*n*.5+.075*q0,h.y+h.ny*n*.6-R.d[1]*n*.5-.005*q0,h.z+h.nz*n*.6-R.d[2]*n*.5+.045*q0]}else{const q=enPlano([0,.06,.01],[-R.d[0],-R.d[1],-R.d[2]]);p=[lim(q[0],-.12,.16),lim(q[1]+.03,.03,.19),lim(q[2]+.02,-.10,.14)];if(g?.tipo==='mueve')p=[.115,.045,.045]}if(q0>0&&p[1]>.075){p[0]+=(max(p[0],m.caja().x1+.045)-p[0])*q0;p[1]+=(.075-p[1])*q0}rapido=16}
  const c=j.contra&&(g?.tipo==='restriega'||g?.tipo==='rueda'||g?.tipo==='enrosca')?j.contra:[0,0];j.cx=hacia(j.cx||0,-c[0]*.35,30,dt);j.cz=hacia(j.cz||0,-c[1]*.35,30,dt)
  const k=1-exp(-rapido*dt);for(let i=0;i<3;i++)j.ve[i]+=(p[i]-j.ve[i])*k
  const a=1-exp(-26*dt);der.rx+=(rx-der.rx)*a;der.ry+=(ry-der.ry)*a
  const P=cuerpo(j.ve[0],j.ve[1]-m.baja(j.ve[0],j.ve[2]),j.ve[2]),w=muneca(forma,P,der.rx,der.ry,der.rz);j.w=j.w?j.w.map((v,i)=>v+(w[i]-v)*(1-exp(-60*dt))):w
  const L=muneca('cuenco',[PALMA[0]+j.o[0],PALMA[1]+j.o[1]-.004,PALMA[2]+j.o[2]],izq.rx+.5*j.v[1]*.05,izq.ry,izq.rz)
  return s=>s<0?{k:1,x:j.w[0],y:j.w[1],z:j.w[2],rx:der.rx,ry:der.ry,rz:der.rz,forma,fuera:.9}:{k:1,x:L[0],y:L[1],z:L[2],rx:izq.rx,ry:izq.ry,rz:izq.rz,forma:'cuenco',fuera:.9}}
 // La palma va a su sitio como va un brazo: con un muelle. Y la masa lo nota.
 function palma(dt){
  const n=max(1,Math.ceil(dt/.008)),h=dt/n,resp=.0022*sin(j.T*1.7);for(let q=0;q<n;q++)for(let i=0;i<3;i++){const w=j.g?.tipo==='mueve'?24:17,meta=j.meta[i]+(i===1?resp:i===0?j.cx||0:-(j.cz||0));j.v[i]+=((meta-j.o[i])*w*w-2*.72*w*j.v[i])*h;j.o[i]+=j.v[i]*h}
  // La otra mano también tiene su tope: la masa no se le va nunca de la palma.
  {const e=muneca('cuenco',[PALMA[0]+j.o[0],PALMA[1]+j.o[1]-.004,PALMA[2]+j.o[2]],izq.rx,izq.ry,izq.rz),x=e[0]-HOI[0],y=e[1]-HOI[1],z=e[2]-HOI[2],l=hypot(x,y,z);j.alza=hacia(j.alza||0,j.g?.tipo==='mueve'?lim((l-.27)/.06,0,1):0,9,dt);if(l>BRAZO){const f=BRAZO/l-1;j.o[0]+=x*f;j.o[1]+=y*f;j.o[2]+=z*f}}
  // Lo que tira de la masa es la aceleración de la mano, al revés.
  const a=j.vel,d=max(dt,.004);m.ax=lim((j.v[0]-a[0])/d,-26,26)*.55;m.ay=lim(-(j.v[1]-a[1])/d,-30,30)*.55;m.az=lim((j.v[2]-a[2])/d,-26,26)*.55;j.vel=[...j.v]}
 // Quieta un rato: ¿a qué se parece?
 function parece(dt){
  if(j.figura){j.figura.t+=dt;if(j.figura.t<1.6)vive(j.figura.n,j.figura.t,m,j.figura);return}
  if(!j.nuevo||j.g||j.pega||m.doblando||m.machacando){j.quieto=0;return}if((j.quieto+=dt)<.85)return;j.nuevo=false
  const n=j.unida?'rosquilla':reconoce(m,j.rasgos);j.unida=false;if(!n)return;j.asienta=null;remata(n,m,pega,j.rasgos);j.figura={n,t:0,sopla(x,y,z){const p=aMundo(x,y,z);polvo(p,7,{vel:.12,sube:1.5,cae:1.6,roza:1,dur:.8,tam:.012,crece:2.2,ancho:.004,alfa:.8});suena('soplido',{fuerza:.4,tono:1.5})}};D.figura=n
  const f=FIGURA[n];suena('masaMagia');suena(f.son,{delay:.22,tono:f.tono||1,fuerza:.8});barra.dice(f.t);const p=aMundo(0,.08,0);M.motas(p,{n:14,color:['#ffe7a3','#fffaf0'],vel:.35,sube:.6,cae:.5,roza:2,dur:.9,tam:.012,crece:1,suave:.4,ancho:.07,alfa:.95});D.alHacer?.(n)}
 // Pegada a una pared no caben ni los brazos ni la masa: se da la vuelta hacia donde haya sitio.
 const cabe=g=>{let n=0;for(const d of [.26,.38,.50]){if(M.choca(T1.set(K.p.x+sin(g)*d,0,K.p.z+cos(g)*d),K.p.y+.74,.06))break;n++}return n}
 function haceSitio(){j.vira=null;let n0=cabe(K.rumbo);if(n0>2)return;for(const g of [.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,PI]){const n=cabe(K.rumbo+g);if(n>n0){n0=n;j.vira=K.rumbo+g;if(n>2)return}}}
 const motor={j,C,escena:esc,despeja:1,cine:true,
  abrir(){Object.assign(j,{fase:'manos',otra:null,t:0,T:0,g:null,pega:null,harina:null,ocio:0,movido:0,px:.55,py:-.35,w:null,trozo:null,figura:D.figura?{n:D.figura,t:9}:null,nuevo:false,o:[.02,-.26,-.06],v:[0,.4,0],meta:[0,0,0],zoom:0,medio:0,atras:0,solto:false,echa:0,alza:0,giro:0,lejos:0});recto.lado=recto.ladea=recto.giro=0;j.visto=0;j.saca=null;m.acerca(1);haceSitio();esc.abrir({pulsa,mueve,suelta,tecla,levanta(c){if(/^(Space|Enter)$/.test(c)){j.tecleo=false;suelta()}}});barra.pon();M.desdeAqui();m.suelo=0;m.perfil=null;m.monta=.020;m.apoyo=.046;j.recoge=.4;K.scene.add(D.sitio);D.sitio.visible=true;D.sitio.scale.setScalar(1);D.donde='juego';suena('masaBulto')},
  tecla:e=>esc.tecla(e),pasa,orden,
  avanzar(dt){
   j.t+=dt;j.T+=dt;j.ocio+=dt;const s=D.sitio,T_=esc.teclas
   if(j.fase==='otra'){const o=j.otra?.avanzar(dt);if(D.vuelo.activo){if(o)M.cuerpo({firme:1,...o});return 'idle'}if(j.fase==='otra'){m.paso(dt);vista.pinta();pega.pinta(dt)}if(o&&j.fase==='otra'){M.cuerpo({firme:1,...o});return 'idle'}if(!K.activo||K.activo.motor!==motor)return 'idle'}
   // Las flechas llevan el dedo.
   {const h=(T_.ArrowRight||T_.KeyD?1:0)-(T_.ArrowLeft||T_.KeyA?1:0),v=(T_.ArrowUp||T_.KeyW?1:0)-(T_.ArrowDown||T_.KeyS?1:0);if(h||v){if(abs(j.px)>.7||abs(j.py)>.7){j.px*=.6;j.py*=.6}mueve({x:lim(j.px+h*dt*.75/max(.6,K.camera.aspect**.5),-.8,.8),y:lim(j.py+v*dt*.95,-.8,.8)})}}
   if(j.vira!=null){const d=M.vuelta(j.vira-K.rumbo);K.rumbo+=d*(1-exp(-8*dt));if(abs(d)<.01)j.vira=null}
   // Las manos suben cuando la cámara ya está en los ojos: antes, la lente las pillaría a medio deshacer.
   if(j.visto<.12&&j.t<.7){if(j.pov)j.visto+=dt;j.o[1]=-.26;j.v[1]=.6}
   hombros(dt);palma(dt);const c=mundo(cuerpo(0,0,0),T2);s.position.copy(c);s.rotation.set(0,K.rumbo+PI,0);s.updateMatrixWorld(true)
   // Una torta más grande que las dos manos se recoge un poco sola.
   if(j.recoge>0){j.recoge-=dt;const c=m.caja();if(c.y1<.05&&c.x1-c.x0>.27&&m.forma!=='churro')m.extiende(1-exp(-7*dt),.118)}
   if(j.pega)pegar(dt);if(j.harina)espolvorea(dt);if(j.saca)sacando(dt);if(j.g)gesto(dt);asienta(dt);gira(dt);if(j.fase!=='manos')return 'idle';if(j.pegado&&(j.pegado.t+=dt)>.4)j.pegado=null;if(j.corte&&(j.corte.t+=dt)>.3)j.corte=null
   const a=j.g?.tipo,rueda=a==='restriega'||a==='rueda'||a==='enrosca',b=m.caja(),alto=max(.012,b.y1);m.caida=hacia(m.caida,lim(.050/alto,.35,1.35)*(1-.8*m.seca)*(rueda?.55:/^(estrella|caracol|rosquilla)$/.test(j.figura?.n)?.35:1),9,dt);j.atras=hacia(j.atras||0,suave((b.z1-b.z0-.17)/.13),4,dt);// De pie el móvil es estrecho: lo que mande el ancho.
   if(!j.g)j.medio=hacia(j.medio,(b.x0+b.x1)/2,4,dt) // Si crece hacia un lado, la cámara se centra al soltarla: la cola de la ballena se quedaba fuera.
   j.zoom=hacia(j.zoom,max(lim((max(b.x1-b.x0,(b.z1-b.z0)*1.25)-.17)*85,0,K.camera.aspect<1?17:11),K.camera.aspect<1?lim(114.6*Math.atan((b.x1-b.x0)*.60/((.36-.5*b.y1)*K.camera.aspect))-54,0,24):0)+(a==='tira'?70*max(0,j.g.L-.04):a==='trozo'?6:0),3.5,dt)
   D.gorriones?.tienta(dt,j.ocio)
   if(!j.g&&!m.sesion&&m.forma!=='churro')m.acerca(1-exp(-3*dt))
   parece(dt);const mano=manos(dt);m.paso(dt);vista.pinta();pega.pinta(dt);let H=0;for(let i=0;i<m.N;i+=7)H+=m.harina[i];D.harina=H/(m.N/7)
   j.echa=hacia(j.echa||0,/^(tira|trozo|dobla)$/.test(j.g?.tipo)?j.lejos||0:0,9,dt);j.giro=.30*j.echa-.26*j.alza;M.cuerpo({firme:1,sinCabeza:j.pov,sinMochila:j.pov,inclina:.24+.04*j.echa+.05*j.alza,giro:j.giro+recto.giro,lado:recto.lado,ladea:recto.ladea,vista:M.vista(s.position.x,s.position.y+.05,s.position.z),mano,cara:{contenta:.6}});cuello(j.pov);trozos(dt)
   barra.ve(j.fase==='manos',j.hizo);esc.ensenaSi(j.g||j.ocio<2.5?null:!j.hizo.hunde&&!j.hizo.plas?'toca':!j.hizo.tira?'desliza':!j.hizo.hunde?'manten':null,dt,2.2);return 'idle'},
  encuadrar(a,dt){
   if(j.fase==='otra'){j.otra?.encuadrar(dt);j.pov=false;return}
   const v=K.camera.aspect<1,A=j.atras||0,o=mundo([0,1.12+.07*A,.12+.05*A],T0),e=[o.x,o.y,o.z],q=mundo([PALMA[0]+j.o[0]*.35-j.medio,PALMA[1]+.050+j.o[1]*.35,PALMA[2]+.012+j.o[2]*.3],T1);{const b=D.gorriones?.ladron,si=b&&(b.est==='brazo'||b.te>b.dv*.45);j.vis=hacia(j.vis||0,si?1:0,si?3.2:4.5,dt);if(b)j.bicho=[b.x,b.y+.05,b.z];if(j.vis>.01&&j.bicho)q.lerp(T2.set(...j.bicho),.46*j.vis)}j.pov=(M.ojoNuevo?0:M.ojo.distanceTo(T2.set(K.p.x,K.p.y+1.27,K.p.z)))<.45;M.camara(e,[q.x,q.y,q.z],{fov:(v?54:46)+j.zoom+10*(j.vis||0),dt,k:j.t<.8?7:14})},
  cerrar(){arranca(true);j.otra?.sal?.();const o=j.otra;j.otra=null;j.fase='manos';esc.cerrar();cuello(false);M.cuerpo(null);K.lente?.();m.deja();soltarTrozo();hilos.empieza();hilos.acaba();D.trozo.visible=false;m.ax=m.ay=m.az=0;D.alCerrar?.(o)}}
 function tecla(c){
  if(/^(Space|Enter)$/.test(c)&&j.fase==='manos'){j.tecleo=true;return pulsa({x:abs(j.px)>.5&&j.movido<.05?0:j.px,y:abs(j.py)>.3&&j.movido<.05?0:j.py})}
  if(j.fase==='otra')return j.otra?.tecla?.(c);orden(c)}
 // El pellizco entre los dedos y los hilos que lo unen al resto.
 function trozos(dt){
  hilos.empieza()
  if(j.pegado){const q=j.pegado,h=q.h,u=q.t/.20;if(u<1){const a=j.ve,b=m.baja(h[0],h[2]);hilos.pon([h[0],h[1]-b,h[2]],[a[0],a[1]-m.baja(a[0],a[2]),a[2]],.0050*(1-u),.0030*(1-u),.5+.45*u,.002)}}
  if(j.corte&&(j.trozo||j.corte.b)){const u=j.corte.t/.30,a=j.corte.b||j.corte.a,b=j.corte.b?j.corte.a:j.ve,k=suave(u);if(u<1){const c=[mez(b[0],a[0],1-k*.0-.10),mez(b[1],a[1],.90*(1-k)),mez(b[2],a[2],.90*(1-k))];hilos.pon(b,c,.0045*(1-u*.6),.0006,.2,.008*u)}}
  hilos.acaba()
  const z=D.trozo;if(j.trozo){z.visible=true;z.position.set(j.ve[0],j.ve[1]-.007,j.ve[2])}else z.visible=false}
 function sale(){K.soltar()}
 return motor}
// La espiral: lo enrollado va creciendo desde una punta; lo que falta sigue recto, tangente.
export function espira(m,desde,e,s=1){
 const L=m.largo,r=m.gordo,paso=2*r*.90,r0=r*.62,Lw=e*L*.90,N=NODOS,P=[];let A=0;{let l=0;while(l<Lw){const d=.02;l+=(r0+paso*A/(2*PI))*d;A+=d}}
 const en=l=>{let a=0,q=0;while(q<l){const d=.03;q+=(r0+paso*a/(2*PI))*d;a+=d}const R=r0+paso*a/(2*PI);return [cos(a)*R,sin(a)*R*s,a]}
 let ex=0,ez=0;for(let k=0;k<N;k++){const l=k/(N-1)*L;let x,z;if(l<=Lw){[x,z]=en(l)}else{const [a,b,g]=en(Lw),d=l-Lw;x=a-sin(g)*d;z=b+cos(g)*s*d}P.push([x,z])}
 // Se gira para que la punta quede hacia la derecha y delante, y lo enrollado caiga en la palma.
 const [ax,az]=P[N-1],[bx,bz]=P[N-3],g=atan2(az-bz,ax-bx),q=.35*e-g*e,c=cos(q),S=sin(q);const w=suave(e*2.5)
 for(let k=0;k<N;k++){const [x,z]=P[k],X=x*c-z*S,Z=x*S+z*c,j=k*3;m.eje[j]=mez(desde[j],X,w);m.eje[j+1]=mez(desde[j+1],r*.94,w);m.eje[j+2]=mez(desde[j+2],Z,w)}}
