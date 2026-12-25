// A veces, Tito pellizca un trozo de masa, te llama desde el mostrador y te lo lanza. No siempre, para que haga ilusión: la
// primera vez que pasas cada día, seguro; luego, cuando le da. De lejos silba, agita el brazo y la bota bien alto. Se coge al vuelo; y si no, cae en la frente y de ahí a las manos: nunca se pierde.
import * as T from 'three'
import {crearEscena} from '../vivo/escena.js'
import {PUESTO,FRENTE,postura} from './pizzero.js'
const {PI,sin,cos,min,max,abs,hypot,exp,atan2,random}=Math
const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),elige=L=>L[random()*L.length|0]
const LLAMA=['¡Eh, {n}! ¿La quieres? ¡Al vuelo!','Psst, {n}… ¡Cógela!','Esta ha sobrado, {n}. ¡Ahí va!'],LLAMA0='¡Eh, {n}! Esta es para ti. ¡Cógela al vuelo!'
const VEN=['¡Eh, {n}! ¡Ven, corre!','¡{n}! ¡Tengo una cosa para ti!','¡Ven, ven, que se me seca!'],OTRA=['¡{n}! La tuya ya estará seca. ¡Toma otra!','¿Aún llevas la del otro día? ¡Ahí va una fresca!']
const BIEN=['¡Toma reflejos!','¡Ole! Ni mi portero.','¡Esa es mi pinche!'],COCO=['¡Con las manos, {n}, con las manos!','¡Je! Eso también vale.','¡Diana! Perdona, perdona…']
const VUELO=1.12,MARGEN=.25
let hoja=null
function estilo(){if(hoja)return;hoja=document.createElement('style');hoja.textContent=`
.aroMasa{position:absolute;left:0;top:0;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;border:7px solid #ffd21f;box-shadow:0 0 0 3px #111318,inset 0 0 0 3px #111318;pointer-events:none;opacity:0;will-change:transform}
.aroMasa.si{opacity:1}.aroMasa.ya{border-color:#35d06a}
@media(prefers-reduced-motion:reduce){.aroMasa{transition:none}}`;document.head.append(hoja)}
export function crearRegalo(K,M,D,puesto,porcion,{nueva,abre,guarda,carga}){
 estilo();const {tito,grupo}=puesto,g=D.sitio,m=D.masa,esc=crearEscena(K,{clase:'jRegalo',salir:()=>K.soltar()}),aro=document.createElement('div');aro.className='aroMasa';esc.el.append(aro)
 const V=new T.Vector3(),W=new T.Vector3(),de=new T.Vector3(),r={mirando:0,tirada:false,toca:0,ultimo:-999,debe:false,listo:false,late:-9,alto:0,mano:0,fase:'',t:0,quieta:0,lejos:0,vieja:null,k:0}
 const E=()=>K.partida.masa||{v:0,r:0},lx=()=>K.p.z-grupo.position.z,lz=()=>grupo.position.x-K.p.x,di=(t,o)=>tito.di(t.replace('{n}',K.nombre()),o)
 const cerca=(a=5)=>lz()>.55&&lz()<a&&lx()>-1.7&&lx()<3.2,libre=()=>!K.activo&&!K.modo&&!K.panel&&!K.enBici&&!K.enAgua&&K.enSuelo
 const enMundo=(q,o=V)=>{const a=K.rumbo,p=K.p;return o.set(p.x+q[0]*cos(a)+q[2]*sin(a),p.y+q[1],p.z-q[0]*sin(a)+q[2]*cos(a))}
 // Desde dónde se le puede ver: el paseo y media plaza, a este lado del mostrador. `vale`: no llevas masa, o la que llevas es una pella de otro día.
 const vista=()=>lz()>.55&&lz()<17&&abs(lx()-.4)<4+.55*lz(),aMano=()=>lz()<4.4&&abs(lx()+.3)<3.2,vale=()=>!D.donde||D.donde==='bolsa'&&!D.figura&&(D.vieja||m.seca>.55)
 // Si al final no la coges, te quedas con la que tenías.
 function recupera(){const b=r.vieja;r.vieja=null;D.donde=null;g.visible=false;if(b){E().b=b;carga(b)}}
 // ── Lo de Tito: pellizca, la redondea, te busca con la mirada y se la bota en la palma hasta que estés ──
 function* regala(){const g_=guion_();while(true){r.late=K.t;if(g_.next().done)return;yield}}
 function* guion_(){
  const A=tito.tareas,{lleva,suelta,quieto,cara,enSi}=tito.ayuda;r.listo=false;r.alto=0;r.mano=0;r.fase='prepara'
  yield* tito.aparta();tito.limpiaMano();tito.aparca();tito.paso='regalo';yield* A.ve(PUESTO[0]-.10,PUESTO[1],-.35);tito.mira=[-.955,1.1,-.70]
  yield* A.espera(.34,u=>{quieto({inclina:.30*suave(u),giro:-.12*u});lleva(tito.dcha,-.90,1.20-.06*suave(u),-.74,-1.3,0,.2,.8)});tito.bolas.quita();tito.suena('masaTira',-.9,-.7,{fuerza:.7})
  yield* A.espera(.30,u=>{quieto({inclina:.30-.12*suave(u),giro:-.12});lleva(tito.dcha,-.90,1.14+.17*suave(u),-.74,-1.2,0,.2,.8)});tito.suena('masaRompe',-.9,-.7,{fuerza:.8});if(!vale()||K.activo){// Mientras tanto te has puesto con la tuya: nada, para otro rato.
   r.fase='';r.tirada=false;r.mirando=-8;return}
  r.vieja=D.donde==='bolsa'?(guarda(),E().b):null;nueva({harina:.35});D.donde='tito'
  const X=lim(lx(),-.55,-.05),giro=()=>lim(atan2(lx()-X,lz()+.955),-.75,.75);yield* A.ve(X,FRENTE[1]+.02,giro())
  // Entre las palmas, mirándote de reojo. Y el guiño.
  yield* A.espera(.85,(u,t)=>{tito.mira=u<.35?[X,1.2,-.6]:null;const a=t*13;r.alto=-.012;r.mano=0;quieto({ladea:.03*sin(t*6)});enSi(tito.dcha,-.045,1.175,.315,...[[.85,.1,.6],[0,1,0]],.18);enSi(tito.izda,.045+.022*cos(a),1.262,.315+.022*sin(a),[-.85,0,.6],[0,-1,0],.12);cara.ceja=.8*suave(u*2-.6);cara.contenta=1})
  tito.guinyo();suelta(tito.izda);r.listo=true;r.fase='ofrece';r.k=aMano()?0:1;let t=0,grito=0,dicho=false,cansa=0
  while(r.fase==='ofrece'||r.fase==='mira'){t+=tito.dt;tito.mira=null;tito.root.rotation.y+=(giro()-tito.root.rotation.y)*(1-exp(-6*tito.dt));const cerca_=aMano();r.k+=((cerca_?0:1)-r.k)*(1-exp(-4*tito.dt));const k=r.k,b=abs(sin(t*4.6)),w=sin(t*8.5)
   // Al lado, la bota en la palma. Desde lejos, por encima del gorro, y el otro brazo te hace señas.
   r.alto=mez(.13,.52,k)*b;quieto({ladea:mez(.04*sin(t*2.3),.05*w,k),nuca:-.03-.05*k,agacha:.05*k*(1-b)});cara.contenta=1;cara.ceja=.5;cara.risa=.35*k;enSi(tito.dcha,-.165-.15*k,1.20-.030*(1-b)*(1-b),.335,[.15,.05,1],[0,1,0],.10);if(k>.25)enSi(tito.izda,.42+.12*w,1.60,.12,[.12+.55*w,1,.05],[-.05,0,1],.03,{fuera:1.25,alza:.1});else suelta(tito.izda)
   if(!cerca_&&(grito-=tito.dt)<0){grito=5.4;cansa++;tito.grita(elige(VEN).replace('{n}',K.nombre()),{dur:2.4});tito.guinyo()}
   else if(cerca_&&!dicho){dicho=true;t=0;tito.guinyo();r.dicho=di(r.vieja?elige(OTRA):E().r?elige(LLAMA):LLAMA0,{dur:2.3})}
   else if(cerca_&&t>5&&t%6<tito.dt){tito.guinyo();if(t<8)di(elige(['¿Qué, la quieres o no?','Mira que se me seca…']),{dur:1.8})}
   if(cansa>8||D.donde!=='tito')r.fase='nada';yield}
  if(r.fase==='lanza'){// Por debajo, como se le tira algo a un crío: atrás, y arriba.
   const y0=tito.root.rotation.y;yield* A.espera(.34,u=>{const s=suave(u);r.alto=0;quieto({inclina:.10*s,agacha:.10*s,tuerce:-.18*s});enSi(tito.dcha,-.20-.03*s,1.20-.24*s,.335-.30*s,[.1,-.4*s,1],[0,1,.2*s],.35)})
   yield* A.espera(.13,u=>{const s=u*u;quieto({inclina:.12*(1-s),agacha:.10*(1-s),tuerce:-.18+.34*s});enSi(tito.dcha,-.20+.05*s,.96+.40*s,.035+.42*s,[.1,-.4+.9*s,1],[0,1,-.1],.25)});if(K.activo?.motor===mo)vuela()
   yield* A.espera(.5,u=>{enSi(tito.dcha,-.15,1.40+.04*u,.46-.05*u,[.1,1,.55],[0,-.5,1],.05);quieto({inclina:-.02,tuerce:.10})});let q=0;while(r.fase==='vuela'&&q<4){q+=tito.dt;enSi(tito.dcha,-.24,1.36,.30,[.1,1,.3],[0,-.3,1],.05);cara.pasma=.4;yield}cara.pasma=0
   const en=K.camera.aspect<1?[.5,.80]:undefined;if(r.coco){di(elige(COCO),{dur:2,en});yield* A.espera(1.5,(u,t)=>{suelta(tito.dcha);cara.risa=1;cara.cierra=.5;quieto({nuca:-.10+.05*sin(t*22),ladea:.04*sin(t*11)})});cara.risa=cara.cierra=0}else{di(elige(BIEN),{dur:1.8,en});yield* A.beso()}
   yield* A.saluda('',1.0)}
  else{// Otra vez será: se encoge de hombros y la devuelve a su sitio.
   di('Bueno, pues otro día.',{dur:1.7});yield* A.espera(.7,u=>{const s=sin(PI*u);cara.ceja=.8*s;enSi(tito.dcha,-.26,1.20+.06*s,.26,[-.4,.2,1],[0,1,0],.1);enSi(tito.izda,.26,1.20+.06*s,.26,[.4,.2,1],[0,1,0],.1)});yield* A.ve(PUESTO[0]-.10,PUESTO[1],-.35);yield* A.espera(.3,u=>lleva(tito.dcha,-.90,1.24-.08*suave(u),-.74,-1.3,0,.2,.6))
   if(D.donde==='tito')recupera();if(!E().r){r.tirada=false;r.mirando=-22}}
  cara.ceja=cara.contenta=0;r.fase='';r.listo=false}
 // ── Lo tuyo: girarte, abrir las manos y cerrarlas a tiempo ──
 function empieza(){if(!r.listo||!libre())return false;K.motor(mo,'');mo.abrir();return true}
 function vuela(){tito.actor.manos[0].getWorldPosition(de);de.y+=.05;r.fase='vuela';mo.f='vuela';mo.t=0;D.donde='vuela';D.cazando=true;tito.suena('masaSube');M.sonar('masaZumba',{x:de.x,z:de.z,delay:.06});m.redondea(1);m.caida=0}
 const una=()=>!!porcion.donde,C=new T.Vector3()
 // Gira por su centro, no por donde se apoya: `C` es dónde está de verdad.
 const centra=()=>{C.copy(g.position);g.position.sub(V.set(0,.046,0).applyQuaternion(g.quaternion))}
 function caza(como){mo.f=como;mo.t=0;aro.className='aroMasa';esc.pista(null);if(como==='coge'){const f=abs(mo.u-1)*VUELO<.09;M.sonar('masaCaza',{tono:f?1.12:1});M.golpe(f?.012:.007);const p=g.position;M.motas({x:p.x,y:p.y,z:p.z},{n:f?14:8,color:['#fffaf0','#f4ead6'],vel:.75,sube:.25,cae:1.4,roza:2.2,dur:.65,tam:.020,crece:1.8,alfa:.55,suave:1});m.aplasta(.72,.06);if(f)M.dice('yo','¡La tengo!',{dur:1.1});r.fase='cogida';r.coco=false}
  else{r.coco=true;M.sonar('masaCoco');M.golpe(.014);m.aplasta(.5,.05);const p=g.position;M.motas({x:p.x,y:p.y,z:p.z},{n:16,color:['#fffaf0','#f4ead6'],vel:1.0,sube:.5,cae:1.8,roza:2.2,dur:.8,tam:.022,crece:1.8,alfa:.6,suave:1});M.dice('yo',elige(['¡Au!','¡Plof!','¡Mmmf!']),{dur:.9})}}
 const pulsa=()=>{if(mo.f!=='vuela')return;if((mo.u-1)*VUELO>-MARGEN){caza('coge');return}mo.palma=.24;M.sonar('masaPlas',{fuerza:.35,tono:1.6})}
 const mo={cine:true,conPorcion:true,despeja:1,f:'',t:0,u:0,r,
  abrir(){Object.assign(mo,{f:'mira',t:0,u:0,palma:0,corte:false,ru:K.rumbo});r.fase='mira';M.desdeAqui();esc.abrir({pulsa,tecla:c=>{if(/^(Space|Enter|KeyE)$/.test(c))pulsa()}})},
  tecla:x=>esc.tecla(x),
  cerrar(){// Se vaya como se vaya, la masa acaba con ella.
   esc.cerrar();aro.className='aroMasa';K.lente?.();M.cuerpo(null);D.cazando=false;const bien=mo.f==='fin';M.ojoNuevo=true;if(D.donde!=='tito'&&D.donde!=='vuela'){r.fase='';return}K.scene.add(g);D.donde='mano';r.fase='cogida';r.debe=false;r.vieja=null;r.ultimo=K.t;m.caida=0;const e=K.partida.masa||(K.partida.masa={v:0,r:0});e.r++;guarda()
   if(bien&&!una())M.luego(0,()=>{if(!K.activo&&D.donde==='mano')abre()});else if(una())M.dice('yo','¡Masa! Luego juego con ella.',{dur:1.8})},
  avanzar(dt){
   const q0=K.prefs?.quieto?1:mo.f==='vuela'&&mo.u>.55&&mo.u<1.02?mez(1,.42,suave((mo.u-.55)/.12)):1;mo.t+=dt;mo.palma=max(0,mo.palma-dt)
   tito.root.getWorldPosition(W);const a=atan2(W.x-K.p.x,W.z-K.p.z);K.rumbo+=M.vuelta(a-K.rumbo)*(1-exp(-9*dt))
   if(mo.f==='mira'&&mo.t>.42&&r.fase==='mira')r.fase='lanza';if(mo.f==='mira'&&(mo.t>3||D.donde!=='tito')){K.soltar();return 'idle'}
   const meta=enMundo([una()?.13:0,1.17,.345],W);let abierta=1
   if(mo.f==='vuela'){mo.u+=dt*q0/VUELO;const u=mo.u,k=min(1,u),d=hypot(meta.x-de.x,meta.z-de.z);g.position.lerpVectors(de,meta,k);g.position.y+=(.20+.04*d)*4*k*(1-k);g.rotation.x+=dt*q0*6;g.rotation.z+=dt*q0*3;m.caida=0;m.redondea(.2,{aplana:1+.12*sin(u*26)*exp(-u*3)});centra();if(u>1+.10/VUELO){enMundo([.0,1.40,.24],W);caza('coco')}}
   else if(mo.f==='coco'){const u=mo.t/.72,f=enMundo([0,1.41,.235],de),c=enMundo([una()?.13:0,1.05,.33],W);if(mo.t<.10)g.position.copy(f);else{const k=lim((mo.t-.10)/.62);g.position.lerpVectors(f,c,k);g.position.y+=.42*4*k*(1-k);g.rotation.y+=dt*8}centra();if(u>=1){mo.f='tarde';mo.t=0;r.fase='cogida';M.sonar('masaCaza',{tono:.95});M.golpe(.006);m.aplasta(.76,.06)}}
   else if(mo.f==='coge'||mo.f==='tarde'||mo.f==='fin'){const b=.05*exp(-mo.t*7)*cos(mo.t*20),p=enMundo([una()?.13:0,1.05-b+.05*suave((mo.t-.2)/.4),.33],W);g.position.lerp(p,1-exp(-22*dt));g.rotation.x*=exp(-12*dt);g.rotation.z*=exp(-12*dt);g.rotation.y=K.rumbo+PI;m.caida=hacia(m.caida,.8,8,dt);m.apoyo=.044;C.copy(g.position);if(mo.t>.95){mo.f='fin';K.soltar();return 'idle'}}
   if(D.donde==='vuela'){m.paso(dt);D.vista.pinta();D.pega.pinta(dt)}
   const f=mo.f,cerca_=f==='vuela'?suave((mo.u-.5)/.4):0,junta=f==='coge'||f==='tarde'||f==='fin'||mo.palma>0?1:0,susto=f==='coco',L=una();mo.j=hacia(mo.j||0,junta,30,dt);const o=M.enMi(C.x,C.y,C.z)
   M.cuerpo({firme:1,agacha:.05*cerca_+(junta?.06*exp(-mo.t*5):0),inclina:susto?-.16*exp(-mo.t*4):.05*cerca_,nuca:susto?-.35*exp(-mo.t*5):-.08,vista:[lim(o[0]*2.2,-1,1),lim((o[1]-1.27)*1.6,-1,1)],salto:0,cara:susto?{pasma:1,cierra:.9*exp(-mo.t*4),bizca:mo.t>.12?1:0}:junta&&!mo.palma?{contenta:1.2,risa:.8}:{contenta:.9,ceja:.8,saca:.5*cerca_},
    mano:q=>L&&q<0?porcion.brazo():susto?{k:1,x:q*.20,y:1.16+.03*sin(mo.t*30+q),z:.20,rx:-1.6,rz:q*.4,forma:'abierta',fuera:1}:L?{k:1,x:.13,y:1.09-.03*mo.j,z:.29,rx:-.35,ry:-.5,forma:mo.j>.5?'cuenco':'abierta',fuera:.9}:{k:1,x:q*mez(.165,.062,mo.j),y:mez(1.05,1.0,mo.j)+(junta?-.05*exp(-mo.t*7)*cos(mo.t*20):0),z:.29,rx:mez(-.75,-.35,mo.j),ry:-q*mez(.2,.45,mo.j),rz:q*mez(.15,.55,mo.j),forma:mo.j>.5?'cuenco':'abierta',fuera:1}})
   // El aro se cierra sobre la masa: cuando la toca, es el momento.
   if(f==='vuela'&&mo.corte&&mo.u<1.05){const p=V.copy(C).project(K.camera),s=1+2.3*max(0,1-mo.u),ya=(mo.u-1)*VUELO>-MARGEN;aro.className='aroMasa si'+(ya?' ya':'');aro.style.transform=`translate(${((p.x+1)/2*innerWidth).toFixed(1)}px,${((1-p.y)/2*innerHeight).toFixed(1)}px) scale(${s.toFixed(3)})`}else aro.className='aroMasa'
   esc.pista(f==='vuela'&&mo.corte&&!mo.palma?'toca':null);return 'idle'},
  encuadrar(a,dt){
   const v=K.camera.aspect<1,p=K.p,s=sin(K.rumbo),c=cos(K.rumbo);const de_=(ad,al,la)=>[p.x+s*ad+c*la,p.y+al,p.z+c*ad-s*la]
   if(mo.f==='mira'||mo.f==='vuela'&&mo.u<.47){tito.fig.cabeza.getWorldPosition(V);const k=mo.f==='vuela'?.45:0,b=g.position;M.camara(de_(v?-1.15:-.95,1.52,v?-.34:-.58),[mez(V.x,b.x,k),mez(V.y-.06,b.y,k),mez(V.z,b.z,k)],{fov:v?52:38,dt,k:7});return}
   // En el corte, lo que dice Tito se va arriba: donde estaba le taparía la cara a ella.
   if(!mo.corte){mo.corte=true;M.ojoNuevo=true;if(r.dicho)r.dicho.en=[.5,v?.17:.15]}const n=suave(mo.f==='vuela'?0:mo.t/.5),l=lim(lz()+.1,1.05,1.75);M.camara(de_(mez(l,1.10,n),mez(1.20,1.26,n),v?.20:.42),de_(.05,mez(1.24,1.16,n),0),{fov:v?mez(60,54,n):mez(46,42,n),dt,k:7})}}
 // ── Cuándo toca ──
 const sitio=M.sitio({x:0,z:0,r:3,encima:true,texto:'¡Aquí, Tito!',icono:'pizza',prio:-.9,altura:1.2,delante:false,permite:()=>r.listo&&r.fase==='ofrece'&&cerca()&&libre(),usa(){empieza()}})
 function tick(dt){
  sitio.x=K.p.x;sitio.z=K.p.z;r.quieta=K.motion.speed<.25?r.quieta+dt:0
  if(D.donde==='tito'){// En la mano de Tito.
   if(K.t-r.late>.4||K.enBici){recupera();r.fase='';r.listo=false;return}
   g.visible=true;if(g.parent!==K.scene)K.scene.add(g);g.scale.setScalar(1);tito.actor.manos[r.mano].getWorldPosition(V);tito.actor.manos[r.mano].getWorldQuaternion(q);W.set(0,-.035,.070).applyQuaternion(q);g.position.set(V.x+W.x,V.y+W.y+.030+r.alto,V.z+W.z);g.rotation.set(0,PI/2+PI,0);m.suelo=0;m.monta=0;m.apoyo=.03;m.caida=r.alto>.02?.05:.5;m.paso(dt);D.vista.pinta();D.pega.pinta(dt)
   if(r.fase==='ofrece'){if(aMano()&&r.k<.4&&r.quieta>.30&&libre())empieza();r.lejos=vista()?0:r.lejos+dt;if(r.lejos>3)r.fase='nada'}}
  else if(r.fase&&K.t-r.late>.6&&!K.activo){r.fase='';r.listo=false}
  if(lz()>20||lz()<-5||abs(lx())>18){r.mirando=0;r.tirada=false;return}
  const e=E(),hoy=!e.r||r.ultimo<0;if(!vale()||r.fase||!libre()||puesto.ocupado||!(hoy?vista():cerca()&&K.motion.speed<.9))return;r.mirando+=dt
  if(!r.tirada){r.tirada=true;r.toca=hoy?e.r?2.4:.9:random()<.4&&K.t-r.ultimo>120?4+5*random():0}
  if((r.debe&&r.mirando>.6||r.toca&&r.mirando>r.toca)&&!K.enAgua){r.toca=0;r.debe=false;tito.haz((function*(){yield* regala();tito.libre()})())}}
 const q=new T.Quaternion()
 return Object.assign(r,{tick,regala,empieza,motor:mo,
  // Al acabar un pedido: la primera vez, siempre; luego, a veces.
  tras(){return !D.donde&&(!E().r||r.ultimo<0||random()<.25&&K.t-r.ultimo>120)},
  limpiar(){if(K.activo?.motor===mo)K.soltar();if(D.donde==='tito'){D.donde=null;g.visible=false;if(r.vieja&&!D.cargando)recupera()}r.vieja=null;r.fase='';r.listo=false;r.mirando=0;r.tirada=false}})}
