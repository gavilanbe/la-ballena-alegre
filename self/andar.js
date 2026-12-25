// Llevar la bandeja a la mesa. Pesa: arrancar, frenar y girar se notan en el vaso y en el flan. Con
// calma llega entera; corriendo, o si se topa con algo, algo acaba volando y lo celebra el comedor.
import * as T from 'three'
import {lim,suave,mez,hacia} from './formas.js'
import {espera,hasta,durante,mundo,local} from './mando.js'
import {agarra} from './linea.js'
import {SUELO,SILLAS,HUECOS} from './medidas.js'
const {min,max,abs,sin,cos,hypot,atan2,PI,random,floor}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),vuelta=a=>atan2(sin(a),cos(a)),elige=L=>L[random()*L.length|0],TAU=PI*2
export const PASO=1.45,PRISA=2.45,ALTO=1.0,LEJOS=.575
// Dónde se planta uno para sentarse: al lado de la silla, por donde se llega de la caja.
export const lado=s=>{const S=SILLAS[s];return [S.cx+S.l*.55,S.z-.80]}
// El camino de siempre: por el hueco de la mampara, el pasillo del medio y entre dos filas de mesas.
export function ruta(y,[x,z],{sur=z>6.9}={}){const R=[],esSur=y.z>6.95;if(sur!==esSur){if(sur?y.z<5.8:y.z>8)R.push([-.10,sur?5.9:7.9]);R.push([-.05,sur?7.7:5.7])}else if(!sur&&y.z<5&&abs(y.x-x)>1)R.push([.1,min(5.7,max(y.z,z))])
 if(sur){const p=x<0?-.55:.45;R.push([p,z])}else R.push([mez(R.length?-.05:y.x,x,.45),mez(R.length?5.7:y.z,z,.55)]);R.push([x,z]);return R}

// ── El paso ── Una masa que arranca despacio; la bandeja va por delante y también topa.
export function crearPaso(q){
 const {B,G,mando:m,M,K}=q,y=m.yo,g=B.grupo,w=V(),a=V(),b=V()
 const p={v:0,w:0,fase:0,pega:0,peligro:-.6,sustos:0,volado:false,gracia:.6,tx:0,tz:0,vx:0,vz:0,tin:0,topa:0,bache:0,prisa:false,sube:0,
  // Devuelve lo que ha pasado: null, 'gota' (salpica) o 'vuela' (algo sale despedido, y solo una vez por viaje).
  // `seguro`: 1, el camino de siempre con calma, que nunca pasa nada; 2, con prisas, que como mucho salpica.
  avanza(dt,quiereV,quiereW,seguro=0){
   const v0=p.v,ac=p.prisa?4.2:1.9;p.v+=lim(quiereV-p.v,-ac*1.5*dt,ac*dt);p.w=hacia(p.w,quiereW,p.prisa?9:6.5,dt);y.g=vuelta(y.g+p.w*dt)
   const fx=sin(y.g),fz=cos(y.g),x0=y.x,z0=y.z;y.x+=fx*p.v*dt;y.z+=fz*p.v*dt
   // El cuerpo contra lo que llega a la cintura; la bandeja, contra lo que la pasa de alto.
   mundo(y.x,SUELO,y.z,w);if(M.choca(w,SUELO+.02,.25)){local(w,a);y.x=a.x;y.z=a.z}
   mundo(y.x+fx*.56,SUELO,y.z+fz*.56,w);const u=w.x,t=w.z;if(M.choca(w,SUELO+.93,.23)){local(w,a);local(b.set(u,0,t),b);y.x+=a.x-b.x;y.z+=a.z-b.z}
   // La gente se aparta si se va con calma; con prisas, no le da tiempo.
   let quien=null;for(const c of G.clientes){if(c.fase==='come'||c.fase==='sienta')continue;const dx=y.x+fx*.4-c.x,dz=y.z+fz*.4-c.z,d=hypot(dx,dz);if(d<.58&&d>.01){y.x+=dx/d*(.58-d);y.z+=dz/d*(.58-d);quien=c}}
   const real=((y.x-x0)*fx+(y.z-z0)*fz)/max(dt,.004);let que=null
   if(!seguro&&p.topa<=0&&v0>.9&&v0-real>.62*v0&&quiereV>0){p.topa=1.1;p.v=-.25;B.golpe(.8+v0*.5);q.suena('topetazo',{fuerza:.6+v0*.3});q.tiembla(.9);if(quien)quien.dice(M,elige(['¡Uy, perdona!','¡Cuidao, que quema!','¡Ep! ¿Ibas a apagar un fuego?']),{dur:1.6});que=v0>1.7&&!p.volado?'vuela':'gota'}
   else if(real<v0*.6)p.v=max(0,real);p.topa=max(0,p.topa-dt)
   // Chanclas: una por paso.
   const paso=.60+.10*min(1,abs(p.v)/2),f0=floor(p.fase);p.fase+=abs(p.v)*dt/paso;if(floor(p.fase)!==f0&&abs(p.v)>.2)M.sonar('chancla',{fuerza:.35+.2*min(2,abs(p.v)),tono:.94+.12*random()})
   K.anda(max(abs(p.v),abs(p.w)*.22),dt);const bote=sin(p.fase*TAU/2)**2*min(1,abs(p.v)/1.2);m.cam.cabeceo=-.012*bote*(p.prisa?1.7:1)
   // La bandeja: se queda atrás al arrancar, se adelanta al frenar y se ladea en las curvas.
   const af=(p.v-v0)/max(dt,.004),al=p.v*p.w,n=Math.ceil(dt*120)||1,h=dt/n;for(let i=0;i<n;i++){p.vx+=((lim(-af*.016,-.07,.07)-p.tx)*150-p.vx*11)*h;p.tx+=p.vx*h;p.vz+=((lim(al*.026,-.09,.09)-p.tz)*150-p.vz*11)*h;p.tz+=p.vz*h}
   const alto=ALTO+p.sube+.007*bote+.003*sin(q.t*1.7);g.position.set(y.x+fx*LEJOS,alto,y.z+fz*LEJOS);g.rotation.set(p.tx+.006*sin(q.t*1.3),y.g,p.tz+.010*sin(q.t*.9)+.012*sin(p.fase*PI)*min(1,abs(p.v)),'YXZ')
   // El peligro crece mientras se zarandea y se va solo si se afloja.
   // Recién cogida, o después de un susto, da un respiro. Con calma perdona el doble que con prisas.
   const f=(p.gracia-=dt)>0?0:min(6,B.fuerza),F=p.ligera?3:2.3;p.peligro=f>F?p.peligro+(f-F)*dt*(p.prisa?1.05:.5):p.peligro>0?max(0,p.peligro-dt*.45):p.peligro;if(seguro===1||seguro&&p.sustos)p.peligro=min(.5,p.peligro);if((p.tin-=dt)<0&&f>1.5){p.tin=.22+.2*random();q.suena('tintineo',{fuerza:min(1.2,.25+f*.16)})}
   if(!que&&p.peligro>1){p.peligro=.3;que=p.sustos&&!p.volado&&!seguro?'vuela':'gota'}
   if(que){p.peligro=0;p.gracia=.9;p.sustos++}
   return que},
  // Por sus ojos: la bandeja abajo, el comedor delante, y la mirada un poco antes que el giro.
  mira(dt){p.pega=min(1,p.pega+dt/.8);const g=y.g,fx=sin(g),fz=cos(g),s=g+lim(p.w,-1.6,1.6)*.16,k=mez(4.2,34,p.pega**2);q.plano([y.x+fx*.17,SUELO+1.335,y.z+fz*.17],[y.x+fx*.17+sin(s)*1.5,SUELO+.835,y.z+fz*.17+cos(s)*1.5],{fov:66,k,vmax:99})}}
 return p}

// ── Andar hasta algún sitio ── W y S, A y D; el dedo o el ratón apretados marcan hacia dónde; un toque
// lleva solo por el camino de siempre, y si se mantiene, con prisas.
// `o.ruta(cosa)` da el camino; `o.llega(auto)`, a dónde se ha llegado (o nada); `o.pasa(paso,dt)`, lo que ocurra de camino.
export function*camina(q,o){
 const p=q.paso||=crearPaso(q),{esc,mando:m,M,G}=q,y=m.yo;let auto=null,tecla=0,ocio=0,dedo=0,cosa=null,atasco=0,toque=-9,mismo=false;q.cosas=o.cosas?.()||[];q.fresca();q.andando=true
 while(true){
  const dt=yield,T=esc.teclas,r=esc.raton,av=(T.KeyW||T.ArrowUp?1:0)-(T.KeyS||T.ArrowDown?1:0),gi=(T.KeyA||T.ArrowLeft?1:0)-(T.KeyD||T.ArrowRight?1:0)
  if(q.pulsado){const c=q.pulsado;q.pulsado=null;if(!c.raton){const e=!auto&&o.llega(false);if(e!=null&&e!==false){m.cam.cabeceo=0;return e}auto||=o.ruta(null)}else{dedo=.001;cosa=c.cosa;mismo=!!auto&&q.t-toque<1;toque=q.t}}
  // Toques seguidos son prisa, no cambiar de silla a cada paso.
  if(av||gi)auto=null
  let V0=av>0?PASO:av<0?-.6:gi?.0:0,W0=gi*2.1;tecla=q.aprieta?tecla+dt:0;const teclaSola=tecla>.38&&!r.abajo;if(teclaSola&&!av&&!gi)auto||=o.ruta(null);p.prisa=teclaSola||!!(T.ShiftLeft||T.ShiftRight)
  if(dedo){if(r.abajo){dedo+=dt;if(dedo>.16){auto=null;V0=r.y>-.72?PASO*lim(1.25+r.y*.6,.5,1):-.45;W0=-r.x*abs(r.x)**.3*2.1;if(r.y>.62)p.prisa=true}}else{if(dedo<.2&&!mismo)auto=o.ruta(cosa);dedo=0}}
  if(p.prisa&&V0>0)V0=PRISA;if(V0>0)V0*=p.ligera||1
  if(auto){const [x,z]=auto[0],dx=x-y.x,dz=z-y.z,d=hypot(dx,dz),ult=auto.length===1,e=vuelta(atan2(dx,dz)-y.g),tope=(p.prisa?PRISA:PASO)*(p.ligera||1);W0=lim(e*3.6,-2.5,2.5);V0=tope*max(.0,cos(lim(e,-1.5,1.5)))**1.5*(ult?min(1,d/(p.prisa?1:.62)+.10):1);if(d<(ult?.09:.42)){auto.shift();if(!auto.length){auto=null;const e=o.llega(true);if(e!=null&&e!==false){m.cam.cabeceo=0;return e}}}}
  const que=p.avanza(dt,V0,W0,auto?p.prisa?2:1:0);
  // Si algo no la deja llegar justo al sitio, vale con estar al lado.
  atasco=auto&&abs(p.v)<.15&&V0>.05?atasco+dt:0;if(atasco>.4){atasco=0;auto=null;const e=o.llega(false);if(e!=null&&e!==false){m.cam.cabeceo=0;return e}}
  p.mira(dt);if(que){auto=que==='vuela'?null:auto;yield*(que==='vuela'?vuela(q,p):salpica(q,p));q.cosas=o.cosas?.()||[];q.fresca()}
  if(o.pasa){const e=o.pasa(p,dt);if(e)yield*e}
  ocio=auto||V0||W0?0:ocio+dt;esc.ensenaSi(!auto&&!V0&&!W0?'toca':null,dt,1.5)
 }}

// ── Lo que se derrama ──
const DERRAMA=['¡Uy, uy, uy!','¡Que se me va!','¡Ay, el refresco!']
function*salpica(q,p){
 const {B,M}=q,v=[B.de('vaso')].find(o=>o?.l.nivel>.14),s=v||B.platos.find(o=>o.id===1&&o.l.nivel>.14);if(!s){q.suena('tintineo',{fuerza:1.3});B.golpe(.8);return}
 const [a,b]=HUECOS[s.hueco],w=B.punto(a,.10,b,V()),t=s.tono;q.suena('rebosa');q.tiembla(.35);M.motas(mundo(w.x,w.y,w.z),{n:16,color:[t,'#fff6e4'],vel:.8,sube:1.0,cae:8,roza:.7,dur:.6,tam:.008,crece:.8,suave:0,ancho:.05,alfa:.95})
 if(v){v.l.nivel=v.k=max(.1,v.l.nivel-.16);v.golpe(1.2)}else{s.k=max(.3,s.k-.18);s.l.nivel=.86*s.k;s.golpe(1.2)}
 q.cercos.pon(a+.04,.0078,b-.02,.036+.012*random(),t,1e3,.5);q.cercos.pon(a-.05,.0079,b+.03,.018,t,1e3,.8);q.manchas.pon(w.x+.1*random(),SUELO+.003,w.z+.1*random(),.05,t,40,.3);q.mojado=true;M.dice('yo',elige(DERRAMA),{en:[.5,.42],dur:1.3})}

// Desde dónde mirarla: de cara o de lado, que se vea lo que sale volando, y con gente detrás. Y la sala entera.
const w0=V(),tapado=(M,x0,z0,x1,z1,y)=>{const d=hypot(x1-x0,z1-z0);for(let s=0;s<d-.35;s+=.16){const u=s/d;mundo(mez(x0,x1,u),0,mez(z0,z1,u),w0);if(M.choca(w0,y,.09))return true}return false}
function lucido(q,fx,fz){const y=q.mando.yo,L=q.G.todos;let m=null,n=-1e9;for(let i=0;i<24;i++)for(const r of [1.95,1.6]){const a=i*PI/12,dx=-sin(a),dz=-cos(a),de=dx*fx+dz*fz,l=sin(atan2(fx,fz)-atan2(dx,dz))>0?-.42:.42,x=y.x-dx*r+dz*l,z=y.z-dz*r-dx*l;if(de>.45||x<-4.2||x>4.4||z<-6.8||z>19.7||tapado(q.M,x,z,y.x,y.z,1.4)||tapado(q.M,x,z,y.x+fx*LEJOS,y.z+fz*LEJOS,1.1))continue
  let s=1.1*(1-abs(de+.45))+r*.4;for(const p of L){const px=p.x-x,pz=p.z-z,f=px*dx+pz*dz,l=abs(px*dz-pz*dx);if(f<2.4||f>12||l>f*.68)continue;s+=.4+1.2/f}if(s>n){n=s;m=[dx,dz,x,z,l]}}
 const [dx,dz,x,z,l]=m||[0,1,y.x,y.z-1.9,.42],s=l<0?-1:1;return [[x,1.60,z],[y.x+dx*.8+dz*l*1.35,1.02,y.z+dz*.8-dx*l*1.35],dz*s,-dx*s]}
// Se prueban sitios del pasillo hasta dar con el que coge más caras, cerca y mirando hacia aquí.
function todos(q){const y=q.mando.yo,L=q.G.sentados;let n=-1,m=null;for(const x of [-1,-.1,.8])for(let z=7.4;z<18.6;z+=.8)for(let i=0;i<16;i++){const a=i*PI/8,dx=sin(a),dz=cos(a);let s=-.05*hypot(x-y.x,z-y.z);for(const p of L){const px=p.x-x,pz=p.z-z,f=px*dx+pz*dz;if(f<1.9||f>9||abs(px*dz-pz*dx)>f*.60)continue;const h=hypot(px,pz)*hypot(y.x-p.x,y.z-p.z)||1,v=-(px*(y.x-p.x)+pz*(y.z-p.z))/h;s+=min(1,2.9/f)*(.35+.65*max(0,v))}if(s>n){n=s;m=[x,z,dx,dz]}}const [x,z,dx,dz]=m||[-.1,13,0,-1];return [[x,1.66,z],[x+dx*3,1.05,z+dz*3]]}
// Sale volando: corte a la sala, el estropicio, un segundo de silencio y el «¡Eeeeeh!» de todos.
function*vuela(q,p){
 const {B,M,G,K,mando:m}=q,y=m.yo,o=B.de('vaso')||B.de('postre')||B.de('mas')||B.de('pan')||B.platos[B.platos.length-1];p.v=0;p.w=0
 if(!o){q.suena('estropicio',{fuerza:.5});B.golpe(1.5);q.tiembla(1);M.dice('yo','¡Uf! Menos mal que va vacía.',{en:[.5,.42],dur:1.5});yield*espera(.5);return}
 B.platos.splice(B.platos.indexOf(o),1);q.sueltos.add(o);q.raiz.attach(o.grupo);const g=o.grupo,fx=sin(y.g),fz=cos(y.g),[ojo,foco,nx,nz]=lucido(q,fx,fz),vv=V(nx*.65+fx*.95,2.6,nz*.65+fz*.95),eje=V(nz,0,-nx),lento=q.quieto?1:.42;for(const x of B.platos)x.golpe(1.3);q.suena('tintineo',{fuerza:1.4})
 M.calla();q.ambiente.calla(4.6)
 // En tercera persona: ella, helada, mirando cómo se va, y la sala detrás.
 const C=m.cuerpo,cara=C.cara;C.sinCabeza=false;q.andando=false;m.cam.cabeceo=0;q.plano(ojo,foco,{corte:true,fov:56});Object.assign(cara,{pasma:1,ceja:1,abre:.55});C.inclina=-.06
 const l=V();let t=0,rompe=false,bebe=o.id===11||o.id===1;while(!rompe&&t<3){const dt=yield,s=dt*(t<.42?lento:1);t+=dt;vv.y-=9.2*s;g.position.addScaledVector(vv,s);g.rotateOnWorldAxis(eje,7.5*s);mundo(g.position.x,g.position.y,g.position.z,l);C.vista=M.vista(l.x,l.y,l.z);if(bebe&&random()<.7)M.motas(l,{n:2,color:[o.tono],vel:.3,sube:.2,cae:8,roza:.7,dur:.6,tam:.010,crece:.8,suave:0,ancho:.03,alfa:.95});if(o.l)o.l.avanza(dt,3,2);if(g.position.y<SUELO+.03||M.choca(l,.35,.04)&&g.position.y<.9){rompe=true}}
 const P=g.position;P.y=max(SUELO+.02,P.y);g.visible=false;mundo(P.x,P.y,P.z,l);q.suena('estropicio',{x:P.x,y:P.y,z:P.z});if(bebe)q.suena('tumba',{x:P.x,y:P.y,z:P.z});q.tiembla(1.1);M.motas(l,{n:34,color:bebe?[o.tono,o.tono,'#eef8fa']:[o.tono,'#eeeadf','#eeeadf'],vel:1.9,sube:1.7,cae:8,roza:.8,dur:.9,tam:.020,crece:.9,suave:0,ancho:.05,alfa:1,forma:bebe?null:'trozo'});for(let i=0;i<9;i++)q.manchas.pon(P.x+(random()-.5)*(.2+i*.08),SUELO+.0032+i*.0001,P.z+(random()-.5)*(.2+i*.08),(i?.03:.15)+.05*random(),o.tono,70,.18)
 C.vista=null;yield*espera(.34);q.suena('eeeh');G.eeeh(M,[y.x,y.z]);const [o2,f2]=todos(q);q.plano(o2,f2,{corte:true,fov:50});yield;q.plano([mez(o2[0],f2[0],.10),o2[1]-.03,mez(o2[2],f2[2],.10)],f2,{fov:50,k:1.1});yield*espera(.52);q.suena('aplauso');const b=elige(G.sentados);if(b)b.dice(M,elige(['¡Olé, olé y olé!','¡Que no quede ni uno!','¡Eso trae suerte!','¡Otra, otra, otra!']),{tarda:.4,dur:1.7})
 // Se le pasa el susto: colorada, sonríe a la sala.
 const g0=y.g,g1=atan2(ojo[0]-y.x,ojo[2]-y.z),giro=vuelta(g1-g0),g2=giro-Math.sign(giro)*min(abs(giro),.38);yield*espera(1.15);q.plano(ojo,foco,{corte:true,fov:50});yield*durante(.5,u=>{const k=suave(u);y.g=g0+g2*k;cara.pasma=1-k;cara.abre=.55*(1-k);cara.ceja=.8-.2*k;cara.contenta=1.2*k;cara.aprieta=.35*k;cara.sesga=.5*k;C.inclina=-.06*(1-k)+.05*k;C.agacha=.10*k;const f=sin(y.g),c2=cos(y.g);B.grupo.position.set(y.x+f*LEJOS,ALTO,y.z+c2*LEJOS);B.grupo.rotation.set(0,y.g,0,'YXZ')})
 const vuelve=q.comido!=null,ya=()=>q.pulsado;q.pulsado=null;yield*hasta(ya,1.0);G.montse.dice(M,vuelve?elige(['¡No pasa nada! Eso lo barro yo.','¡Mientras no seas tú la que se cae!']):o.id===11?'¡No pasa nada! Ahora te llevo otro.':'¡No pasa nada! Ahora te llevo más.',{dur:2.1});yield*hasta(ya,.75)
 if(!vuelve)q.debe=o;y.g=g0;for(const k in cara)cara[k]=0;C.inclina=C.agacha=0;C.sinCabeza=true;p.pega=0;p.sustos=1;p.volado=true;p.gracia=.6;q.andando=true;B.saltar();p.avanza(.016,0,0);p.mira(.016);m.cam.corte=true;yield}

// ── De la caja a la mesa ──
export function*andar(q){
 const {B,G,M,mando:m,esc}=q,y=m.yo,g=B.grupo,a=g.position.clone(),p=q.paso=crearPaso(q);q.cosas=[];agarra(q)
 // Doblar un poco las rodillas, y arriba: el peso se nota en lo que tarda.
 yield*durante(.14,u=>{m.cuerpo.agacha=.18*suave(u)});q.suena('tintineo');q.suena('posa',{fuerza:.5,tono:.7});q.enRail=false;q.z=null
 // Un paso atrás y media vuelta: el comedor entero delante.
 const x0=y.x,g0=y.g,l0=hypot(a.x-y.x,a.z-y.z);yield*durante(.86,(u,dt)=>{const k=suave(u),L=mez(l0,LEJOS,k);m.cuerpo.agacha=.18*(1-suave(u*2));m.pon(mez(x0,.10,suave(u*1.5)),y.z,g0*(1-suave((u-.18)/.82)));g.position.set(y.x+sin(y.g)*L,mez(a.y,ALTO,suave(u*1.7))+.030*sin(PI*k),y.z+cos(y.g)*L);g.rotation.set(-.05*sin(PI*k),y.g,.02*sin(u*9)*(1-u),'YXZ');if(dt){q.K.anda(1.1*sin(PI*u),dt);p.mira(dt)}})
 // Alguien del comedor que tenga sitio cerca hace señas en cuanto se asoma.
 const s0=G.libre();let llamado=false,avisa=0;const libres=()=>SILLAS.map((S,s)=>({s,x:S.x,y:.86,z:S.z,r:.36})).filter(c=>!G.ocupa(c.s))
 const donde=(auto)=>{let e=-1,n=auto?.45:.95;for(let s=0;s<16;s++){if(G.ocupa(s))continue;const [x,z]=lado(s),d=min(hypot(y.x-x,y.z-z),hypot(y.x-SILLAS[s].x,y.z-SILLAS[s].z)+.1);if(d<n){n=d;e=s}}return e<0?null:e}
 const s=yield*camina(q,{cosas:libres,ruta:c=>ruta(y,lado(c?c.s:s0)),llega:donde,pasa(p,dt){
  if(!llamado&&y.z>5.05){llamado=true;const S=SILLAS[s0],b=[...G.comensales].sort((a,b)=>hypot(a.x-S.x,a.z-S.z)-hypot(b.x-S.x,b.z-S.z))[0];if(b){b.atiende=3;b.mira={x:y.x,y:1.2,z:y.z};b.accion='wave';b.dice(M,elige(['¡Aquí, aquí, que hay sitio!','¡Vente, que te hago un hueco!','¡Eh! ¡Aquí hay una silla!']),{dur:2.1});b.cara.contenta=1.4}}
  avisa-=dt;if(fuera(q)){if(avisa<0){avisa=3.5;G.montse.dice(M,elige(['¡Eh, guapa! ¡La bandeja se queda aquí!','¿A dónde vas con eso, criatura?']),{dur:2});q.suena('reconoce',{tono:.7})}return atras(q,p)}}})
 q.elegida=s}
// La bandeja no sale a la calle: en la puerta se da media vuelta.
export const fuera=q=>{const y=q.mando.yo;return y.x>4.35&&abs(y.z)<1.7||y.z>19.3}
export function*atras(q,p){const y=q.mando.yo,sur=y.z>19,x1=sur?y.x:3.6,z1=sur?18.6:y.z,x0=y.x,z0=y.z;p.v=0;yield*durante(.5,(u,dt)=>{const k=suave(u);y.x=mez(x0,x1,k);y.z=mez(z0,z1,k);p.avanza(dt||.016,0,0);p.mira(dt||.016)})}
