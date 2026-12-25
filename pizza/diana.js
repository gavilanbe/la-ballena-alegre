// Jugar a pasársela con Tito. Al pecho, la caza y te la devuelve; en el gorro, se le queda de sombrero; en la mesa, en el
// cristal o en el horno, ahí se pega. Y quien la cuele por la boca del horno se lleva su pan. Vaya donde vaya, vuelve.
import * as T from 'three'
import {BOCA,aLocal,aMundo} from './taller.js'
import {MESA} from './cocina.js'
import {SUELO,FRENTE} from './pizzero.js'
import {topes} from './lanzar.js'
const {PI,sin,cos,min,max,abs,hypot,exp,sqrt,atan2,random}=Math,lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,elige=L=>L[random()*L.length|0],hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
const GORRO=['¡Eh! ¿Quién ha apagado la luz?','¿Pero qué…? ¡Si llueve masa!','¡Mi gorro! ¡Que es de los domingos!'],CAZA=['¡Uy! ¡La tengo!','¡Paradón! ¿Has visto eso?','¡Quieta ahí! ¡Mía!'],MESA_=['¡Eh, que ahí se come!','¡Aterrizaje de emergencia!','Esto no lo he pedido yo.'],PARED=['¡La pared no tiene hambre!','¡Casi, casi! Un poco más abajo.','Luego limpio yo, claro…']
const TOMA=['¡Ahí te va!','¡Ahora tú! ¡Cógela!','¡Toma, artista!'],CANASTA=['¡¡CANASTA!! ¡Directa al horno!','¡Triple desde el paseo!']
// ── El puesto por dentro, para lo que entra volando: el mármol, el cristal, el horno, las paredes y el propio Tito ──
const X0=-1.09,X1=3.03,V0=.36,V1=1.71,HB=-1.70
const enArco=(x,y)=>{const d=abs(x-BOCA[0]);return d<.275&&y>1.175&&y<1.30+sqrt(max(0,.0756-d*d))}
export function crearDiana(K,M,D,puesto,hacer){
 const {tito,grupo}=puesto,g=D.sitio,m=D.masa,V=new T.Vector3(),W=new T.Vector3(),A=new T.Vector3(),q=new T.Quaternion(),s={f:'',t:0,k:0,e:null,cam:null,veces:0,cana:0}
 const lejos=()=>hypot(K.p.x-grupo.position.x,K.p.z-grupo.position.z-.4)
 const choque=(tipo,x,y,z,n=[0,0,1],o)=>{const p=aMundo(x,y,z);return {tipo,p:{x:p[0],y:p[1],z:p[2]},n:{x:-n[2],y:n[1],z:n[0]},puesto:true,...o}}
 // Devuelve null si no es cosa del puesto, 1 si va por dentro sin tocar nada, y si toca, con qué.
 const tope=(q,p)=>{
  const b=aLocal(p.x,p.y,p.z);if(b[2]>.30||b[2]<-3.4||b[0]<X0-.4||b[0]>X1+.4)return null;const a=aLocal(q.x,q.y,q.z),[x,y,z]=b,cruza=c=>a[2]>c&&z<=c,cae=h=>a[1]>=h&&y<h
  if(z>.16&&y<MESA&&a[1]<MESA||z>.02&&(x<X0||x>X1))return null
  if(cruza(.15)&&y>2.42&&y<3.10)return choque('pared',x,y,.15);if(cruza(.04)&&x>1.80&&y>1.05)return choque('pared',x,y,.045)
  if(x>1.0&&x<1.70&&y>1.72&&y<2.16&&cruza(-.03))return choque('pared',x,y,-.03)
  // Tito, del delantal a la barbilla: esa la caza.
  const r=tito.root.position,d=hypot(x-r.x,z-r.z);if(d<.27&&y>.98&&y<1.62&&a[2]>z){const l=max(.01,hypot(x-r.x,z-r.z));return choque('tito',x,y,z,[(x-r.x)/l,0,(z-r.z)/l])}
  if(x>V0&&x<V1){const zp=h=>-.238-.258*(h-1.157),yt=c=>1.335-.350*(c+.284);if(y<1.335&&y>MESA&&a[2]>zp(a[1])&&z<=zp(y))return choque('pared',x,max(1.19,y),zp(y)+.004,[0,0,1],{vidrio:true});if(z<-.284&&z>-.76&&a[1]>=yt(a[2])&&y<yt(z))return choque('suelo',x,yt(z)+.008,z,[0,1,0],{vidrio:true})}
  if(z>-.82&&x<1.8&&cae(MESA+.006))return choque('suelo',x,MESA+.008,z,[0,1,0],{mesa:true})
  if(cruza(HB)&&abs(x-BOCA[0])<.66&&y>1.05&&y<2.14)return enArco(x,y)?choque('horno',x,y,HB,[0,0,1]):choque('pared',x,y,HB+.012);if(z<-1.9&&x<-.09&&cae(.984))return choque('suelo',x,.988,z,[0,1,0],{mesa:true})
  if(cruza(-2.98))return choque('pared',x,y,-2.975);if(z<0&&(x<X0||x>X1))return choque('pared',x<X0?X0+.01:X1-.01,y,z,[x<X0?1:-1,0,0]);if(y<=SUELO+.012)return choque('suelo',x,SUELO+.006,z,[0,1,0]);return 1}
 topes.push(tope)
 // Lo que se escurre de una pared acaba en el mármol si lo pilla debajo.
 D.mesa=(X,Y,Z)=>{const [x,,z]=aLocal(X,0,Z);if(x<X0||x>X1||z>.29||z<-3)return -9;return z>-.82&&x<1.8&&Y>MESA-.05?MESA+.004:z<-1.9&&x<-.09&&Y>.95?.986:SUELO}
 const dentro=(x,y,z)=>{const l=aLocal(x,y,z);return l[0]>X0-.1&&l[0]<X1+.1&&l[2]<.29&&l[2]>-3.2}
 D.mas=()=>{if(lejos()>14)return [];tito.fig.cabeza.getWorldPosition(V);return [{x:V.x,y:V.y+.17,z:V.z,r:.225,c:tito.fig.cabeza,raiz:tito.root,tito:true}]}
 const giro=x=>lim(atan2(K.p.z-grupo.position.z-x,max(.3,grupo.position.x-K.p.x+.97)),-.75,.75)
 // Entre sus manos: el punto medio, un poco por encima.
 const enManos=o=>{o.set(0,0,0);for(const h of tito.actor.manos){h.getWorldQuaternion(q);o.add(h.getWorldPosition(W)).add(W.set(0,-.030,.062).applyQuaternion(q))}o.multiplyScalar(.5);o.y-=.036;return o}
 function* recibe(e){
  const Ta=tito.tareas,{suelta,quieto,cara,enSi}=tito.ayuda,cuna=(x,y,z,ab=.072,r=.12)=>{enSi(tito.dcha,-ab,y,z,[.35,.15,1],[.55,1,-.1],r);enSi(tito.izda,ab,y,z,[-.35,.15,1],[-.55,1,-.1],r)};s.f='espera';s.t=0
  // Viene por el aire: la ve venir.
  const al=e.tipo==='tito';const apartar=tito.aparta();let libre=false;while(s.f==='espera'&&s.t<2.4){s.t+=tito.dt;if(!libre){libre=!!apartar.next().done;if(libre)tito.limpiaMano()}cara.pasma=.8;cara.ceja=.8;tito.mira=aLocal(g.position.x,g.position.y,g.position.z);if(libre&&al)cuna(0,1.24,.30);yield}
  while(s.f==='pega'&&D.vuelo.activo){quieto({ladea:.06*sin(K.t*3),nuca:-.05});cara.pasma=.3;cara.sesga=.4;tito.mira=aLocal(g.position.x,g.position.y,g.position.z);yield}
  if(!s.f||s.f==='pega'){yield* fin();return}while(!libre){libre=!!apartar.next().done;yield}tito.limpiaMano();tito.paso='diana'
  if(s.f==='gorro'){// Se queda tieso, mira hacia arriba, y la despega del gorro con las dos manos.
   tito.globo=.36;tito.di(elige(GORRO),{dur:2});yield* Ta.espera(.95,(u,t)=>{const b=exp(-t*5);quieto({agacha:.20*b,nuca:.10*b,ladea:.03*sin(t*9)});cara.pasma=1-.4*u;cara.ceja=1;tito.mira=[tito.root.position.x+.1*sin(t*5),2.05,tito.root.position.z+1.1];enSi(tito.dcha,-.30,1.16,.18,[-.6,.3,1],[0,1,.2],.02,{fuera:1.2});enSi(tito.izda,.30,1.16,.18,[.6,.3,1],[0,1,.2],.02,{fuera:1.2})})
   yield* Ta.espera(.40,u=>{const k=suave(u);quieto({nuca:-.06*k});enSi(tito.dcha,mez(-.30,-.115,k),mez(1.16,1.93,k),mez(.18,.10,k),[.2,1,.1],[1,0,.1],.10,{fuera:1.3,alza:.2});enSi(tito.izda,mez(.30,.115,k),mez(1.16,1.93,k),mez(.18,.10,k),[-.2,1,.1],[-1,0,.1],.10,{fuera:1.3,alza:.2})});coge('masaSale');tito.globo=0
   yield* Ta.espera(.55,u=>{const k=suave(u);quieto({nuca:mez(-.06,.10,k)});cara.pasma=0;cara.contenta=k;tito.mira=null;const y=mez(1.93,1.26,k),z=mez(.10,.33,k)+.10*sin(PI*k);enSi(tito.dcha,-.095,y,z,[mez(.2,.35,k),mez(1,.15,k),mez(.1,1,k)],[mez(1,.55,k),k,0],.12,{fuera:1});enSi(tito.izda,.095,y,z,[-mez(.2,.35,k),mez(1,.15,k),mez(.1,1,k)],[-mez(1,.55,k),k,0],.12,{fuera:1})})}
  else if(s.f==='manos'){// Al pecho: se la traga el delantal, le da un paso atrás y se queda mirándola.
   coge('masaCaza');tito.di(elige(CAZA),{dur:1.7});yield* Ta.espera(.62,(u,t)=>{const b=exp(-t*6);quieto({inclina:-.10*b,fondo:-.05*b,agacha:.10*b});cara.pasma=.8*b;cara.contenta=1;cara.risa=.5*suave(u*2);cuna(0,1.20-.05*b,.29-.05*b);tito.mira=t<.35?aLocal(g.position.x,g.position.y,g.position.z):null})}
  else{// Se ha quedado por ahí: va a por ella, la despega y se la enseña.
   g.getWorldPosition(A);const l=aLocal(A.x,A.y,A.z),bajo=l[1]<.8,atras=l[2]<-1.3,x=lim(l[0],-.92,bajo||l[2]<-1.6?1.7:1.45);if(l[1]>1.0||bajo)tito.di(elige(s.f==='pared'?PARED:MESA_),{dur:1.9});cara.ceja=.7
   yield* Ta.ve(x,atras?-1.25:-1.0,atras?PI:0);const dx=l[0]-tito.root.position.x,dz=l[2]-tito.root.position.z,al_=hypot(dx,dz),k_=min(1,.60/max(.01,al_)),lz=max(.22,al_*k_);yield* Ta.espera(.34,u=>{const k=suave(u);quieto({agacha:(bajo?.62:0)*k,inclina:(bajo?.55:.42)*k,fondo:.05*k});tito.mira=l;enSi(tito.dcha,-.07,mez(1.2,max(bajo?.45:1.1,l[1]+.02),k),mez(.25,lz,k),[.2,-.4,1],[.4,-1,0],.3);enSi(tito.izda,.07,mez(1.2,max(bajo?.45:1.1,l[1]+.02),k),mez(.25,lz,k),[-.2,-.4,1],[-.4,-1,0],.3)});coge('masaSale')
   yield* Ta.espera(.38,u=>{const k=suave(u);quieto({agacha:(bajo?.62:0)*(1-k),inclina:(bajo?.55:.42)*(1-k)});cuna(0,mez(max(bajo?.45:1.1,l[1]+.02),1.24,k),mez(lz,.31,k));cara.contenta=k;tito.mira=k>.5?null:l})}
  // Y de vuelta: te busca, coge impulso y ¡ahí va!
  cara.pasma=cara.ceja=0;const x1=lim(tito.root.position.x,-.80,.05);yield* llevando(Ta.ve(x1,FRENTE[1]+.02,giro(x1)),cuna);yield* Ta.espera(.30,u=>{const k=suave(u);quieto({agacha:.10*k,inclina:.08*k,tuerce:-.12*k});tito.mira=null;cuna(0,1.24-.17*k,.31-.13*k);cara.contenta=1})
  tito.di(elige(TOMA),{dur:1.4});yield* Ta.espera(.12,u=>{const k=u*u;quieto({agacha:.10*(1-k),inclina:-.04});cuna(0,1.07+.36*k,.18+.24*k)});s.f='';D.deTito=false;s.veces++;K.scene.attach(g);s.toma=false;D.devuelve({tito:true,x:g.position.x,z:g.position.z})
  yield* Ta.espera(.55,()=>{enSi(tito.dcha,-.15,1.46,.40,[.1,1,.55],[0,-.4,1],.03);enSi(tito.izda,.15,1.46,.40,[-.1,1,.55],[0,-.4,1],.03);quieto({inclina:-.03})});cara.risa=.7;yield* Ta.espera(.7,(u,t)=>{suelta(tito.dcha);suelta(tito.izda);quieto({ladea:.05*sin(t*7)})});cara.risa=cara.contenta=0;tito.libre()}
 function* llevando(paso,cuna){while(!paso.next().done){cuna(0,1.24,.31);yield}}
 function* fin(){const {cara}=tito.ayuda;cara.pasma=cara.ceja=0;if(random()<.6)tito.di('¡Otra vez será!',{dur:1.6});cara.risa=.7;yield* tito.tareas.espera(.8,()=>tito.ayuda.quieto());cara.risa=0;tito.libre()}
 // De donde esté a sus manos: un tirón corto y ya va con él.
 function coge(son){D.vuelo.quita();K.scene.attach(g);s.f='lleva';s.k=0;A.copy(g.position);D.donde='vuela';m.redondea(.6);m.suelo=0;m.caida=.3;m.apoyo=.05;tito.suena(son,tito.root.position.x,tito.root.position.z,{fuerza:.9})}
 function empieza(e){if(puesto.ocupado){s.cola=e;return}s.cola=null;tito.haz(recibe(e))}
 // ── Lo que avisa el vuelo ──
 D.avisa=e=>{if(!e.puesto&&!e.c?.tito)return;D.deTito=true;s.e=e;s.cam=null;s.f='espera';s.t=0;if(e.tipo!=='horno')empieza(e)}
 D.dado=e=>{// Ya ha dado: según dónde, se la encuentra de una manera u otra.
  if(!D.deTito)return;if(e.tipo==='horno'){s.f='';D.deTito=false;canasta(e);return}
  if(e.tipo==='tito'){g.position.set(e.p.x,e.p.y,e.p.z);s.f='manos';return}if(e.c?.tito){s.f='gorro';return}s.f=e.tipo==='pared'?'pega':'mesa'}
 D.enPuesto=()=>{g.getWorldPosition(V);if(!dentro(V.x,V.y,V.z)){if(D.deTito){D.deTito=false;s.f=''}return false}if(!D.deTito){D.deTito=true;s.cam=null;s.e={tipo:'suelo'};s.f='mesa';empieza(s.e)}else if(s.f==='pega')s.f='pared';return true}
 // ¡Dentro! El fuego se levanta, la gente aplaude, y Tito la hornea tal cual ha caído.
 function canasta(e){
  s.cana++;const p=e.p;puesto.horno.aviva(1.6);M.sonar('pizzaHorno',{x:p.x,z:p.z,fuerza:1.1});M.sonar('pizzaLista',{delay:.2});M.golpe(.012);M.motas({x:p.x+.1,y:p.y-.05,z:p.z},{n:26,color:['#ffd27a','#ff9a3c','#fff1c4'],vel:1.5,sube:.9,cae:1.6,roza:1.6,dur:.8,tam:.022,crece:.8,alfa:1});M.gentio.jalea?.({x:K.p.x,z:K.p.z},12,{gesto:['palmas','botes'],dur:2.2});tito.di(elige(CANASTA),{dur:2.4});M.luego(0,()=>{if(K.activo?.motor===D.juego)K.soltar();if(!K.activo)hacer.canasta();else if(D.donde==='vuela')D.alaBolsa()})}
 return Object.assign(s,{
  // Mientras Tito la tiene, la cámara se asoma al mostrador.
  encuadra(dt){
   const V_=K.camera.aspect<1,r=tito.root.position,h=tito.fig.cabeza.getWorldPosition(V);g.getWorldPosition(A);if(!s.cam){s.cam=true;M.ojoNuevo=true}const x=lim(r.x+(V_?.12:.62),-.7,.86),u=s.f==='gorro'||s.f==='espera'&&s.e?.c?.tito?1:0,o=aMundo(x,1.66+.50*u,V_?.86:.62);if(u)D.corta(V_?1.15:.95) // El cartel que cuelga delante, fuera.
   M.camara(o,[mez(h.x,A.x,.35),mez(h.y-.06,A.y,.35)+.10*u,mez(h.z,A.z,.35)],{fov:V_?52:44,dt,k:5})},
  // Y cuando te la tira, desde el mostrador: se te ve venir a buscarla.
  recoges(dt){const V_=K.camera.aspect<1,x=K.p.z-grupo.position.z,z=grupo.position.x-K.p.x,l=min(.42,z-(V_?1.35:1.0)),lado=x>.6?-1:1;g.getWorldPosition(A);if(!s.toma){s.toma=true;M.ojoNuevo=true}M.camara(aMundo(lim(x+lado*(V_?.18:.50),-.95,2.7),1.50,max(l,-.1)),[mez(K.p.x,A.x,.25),mez(K.p.y+1.06,A.y,.25),mez(K.p.z,A.z,.25)],{fov:V_?58:50,dt,k:7})},
  tick(dt){
   if(s.cola&&!puesto.ocupado)empieza(s.cola)
   if(s.f==='lleva'){s.k=min(1,s.k+dt/.16);g.visible=true;g.position.lerpVectors(A,enManos(V),suave(s.k));g.rotation.set(0,PI/2+PI,0);m.paso(dt);D.vista.pinta();D.pega.pinta(dt)}},
  limpiar(){s.cola=null;tito.globo=0;if(D.deTito){D.deTito=false;if(s.f&&!puesto.ocupado){s.f='';tito.limpiaMano();tito.libre()}K.scene.add(g)}s.f=''}})}
