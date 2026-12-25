// Un sitio en la mesa del dominó: remover las fichas, elegir la que casa y estamparla como manda la tradición.
// Las reglas son las de verdad; lo que no hay es forma de perder: los otros dos siempre dejan algo que te sirve.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {TABLA,DU,DV,GORDO} from './mesa.js'
import {SUELO} from '../../barplaza-planta.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,exp,random,hypot,atan2}=Math,H=PI/2,lim=(v,a,b)=>max(a,min(b,v)),suave=u=>(u=lim(u,0,1))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k,vuelta=a=>atan2(sin(a),cos(a))
// La silla que queda libre es la del lado de la plaza.
const SU=DU-.65,SV=DV+.10,ASI=SUELO+.478,ALZADA=H-.36,ALTA=1.20
export function crearDomino(X){
 const {K,M,guion,mesa}=X,{paco,julian,conchi,ramon}=X.gente,yo=X.yoCuerpo,{F,S}=mesa,son=(id,q,o)=>X.suena(id,q,o),quien=q=>q?julian:paco,CENTRO=[DU,TABLA,DV]
 let s=null,esc=null,saco=null
 const E={man:false,t:0,x:0,y:0,vel:0},p=new T.Vector3(),a=new T.Vector3(),de=new T.Vector3()
 const [sx,sz]=X.enBar(SU-.42,SV);M.sitio({x:sx,z:sz,r:1.15,prio:-1.5,altura:1.5,texto:'Echar una partida',icono:'sentarse',permite:()=>X.abierto&&!M.absorto&&K.enSuelo&&X.uv&&X.uv[0]<DU-.25&&abs(X.uv[1]-SV)<1.3,usa:entra})
 // Tus fichas, tumbadas delante de ti y boca arriba: así se ven bien. También desde las otras dos sillas.
 const mia=(j,n)=>({u:DU-.325,v:SV-.010+(j-(n-1)/2)*.046,y:TABLA+GORDO/2,ry:H,rx:0,rz:0}),mias=()=>S.manos[2]||[]
 const casan=f=>mesa.jugadas(2).filter(j=>j[0]===f).sort((x,y)=>x[1]-y[1])[0]
 const cara=()=>[SU+.05,1.34,SV]
 function entra(){
  if(s||!X.abierto)return;if(!esc)esc=crearEscena(K,{clase:'jBar',salir:()=>K.soltar()});const lado=X.uv[1]>SV?1:-1
  // Se la ve llegar por detrás de su silla, con los dos ya mirándola.
  s={t:0,fase:'va',sit:0,lado,modo:null,cam:CAM.llega(lado),j:0,k:0,pie:0,n:0,mov:0,mv:[0,0,0]};X.juegan=true;X.mudo=true;guion.corta('domino');guion.corta('tele');Object.assign(E,{man:false,t:0,vel:0})
  for(const o of [paco,julian]){o.calla();o.mirando=false;for(const k in o.q)o.q[k]=0;for(const k in o.cara)o.cara[k]=k==='contenta'?.45:0;o.mirar=()=>s?[K.p.x&&X.uv[0],1.3,X.uv[1]]:null}
  if(ramon.mirando){ramon.mirando=false;ramon.mirar=null;X.gente.R.fijo=0}
  K.motor(motor,'La mesa del dominó');esc.abrir({pulsa:r=>{E.man=true;E.t=0;E.x=r.x;E.y=r.y;pulsa(r)},mueve:r=>{if(r.abajo){E.vel=min(3,E.vel+hypot(r.x-E.x,r.y-E.y)*2.2);E.x=r.x;E.y=r.y}},suelta:()=>{E.man=false;suelta()},
   tecla:c=>{if(/^(Space|Enter|KeyE|ArrowUp|KeyW|ArrowDown|KeyS)$/.test(c)){E.man=true;E.tecla=true;E.t=0;pulsa()}else if(/^(ArrowLeft|KeyA)$/.test(c)){E.vel=2;cambia(-1)}else if(/^(ArrowRight|KeyD)$/.test(c)){E.vel=2;cambia(1)}},levanta:c=>{if(E.tecla&&/^(Space|Enter|KeyE|ArrowUp|KeyW|ArrowDown|KeyS)$/.test(c)){E.tecla=E.man=false;suelta()}}});M.desdeAqui();M.ojoNuevo=true
  paco.di(X.B.d?elige(['¡Hombre! Hoy me tomo la revancha.','Tú otra vez… Hoy no te dejo ganar.']):elige(['¿Tú juegas o miras?','¡Siéntate, que nos falta una mano!']),{dur:2.2,ya:true})}
 // Dos sitios para mirar: sus propios ojos (las fichas en la mano, la fila y las caras de los otros dos) y, para lo gordo,
 // desde el otro lado de la mesa, que es donde se la ve de pie en la silla. Con el quinto dato, la cabeza no está en medio.
 const alta=()=>K.camera.aspect<1,OJO=[SU+.05,1.44,SV],CAM={mezcla:[[SU+.13,1.45,SV],[DU-.09,.86,DV+.04],56,9,1],reparto:[OJO,[DU-.20,.90,DV+.04],54,6,1],elige:[OJO,[DU-.15,.92,DV+.05],54,9,1],paco:[OJO,[DU-.05,1.20,DV-.36],56,7,1],julian:[OJO,[DU-.05,1.20,DV+.40],56,7,1],
  alza:[[DU+.42,1.00,DV-.11],[SU+.05,1.49,SV+.04],65,9],golpe:[[DU+1.12,1.50,DV-.16],[DU-.34,1.10,DV+.05],54,7],llega:l=>[[SU-1.45,1.60,SV-1.02*l],[DU-.12,.98,DV+(alta()?.30:.12)*l],54,4],otros:[[DU+1.16,1.62,DV+.05],[DU-.20,1.02,DV+.02],50,4],gana:[[DU+.50,1.05,DV+.03],[SU+.04,1.50,SV-.02],66,2.6]}
 // Dónde toca el dedo en el mármol.
 const toca=()=>{a.set(E.x,E.y,.5).unproject(K.camera).sub(K.camera.position);const t=(TABLA-K.camera.position.y)/a.y;return t>0?X.desdeBar(K.camera.position.x+a.x*t,K.camera.position.z+a.z*t):null}
 const EMP=[{u:0,v:0,du:0,dv:0},{u:0,v:0,du:0,dv:0}]
 function cambia(d){if(s?.modo!=='elige')return;const n=mias().length;if(n<2)return;s.j=(s.j+d+n)%n;son('bar:fichita',CENTRO,{fuerza:.35,tono:1.5});s.toco=true}
 function pulsa(r){
  if(!s||s.modo!=='elige')return;const L=mias()
  if(r){// Con el dedo o el ratón se coge la que se toca.
   let d0=max(70,innerHeight*.12),m=-1;for(const [j,f] of L.entries()){X.W([f.u,f.y,f.v],a).project(K.camera);const d=hypot((a.x-r.x)/2*innerWidth,(a.y-r.y)/2*innerHeight);if(d<d0){d0=d;m=j}}if(m>=0)s.j=m}
  const f=L[s.j];if(!f)return;s.f=f;f.va=null;p.set(f.u,f.y+.012,f.v);de.copy(p);s.t=0;s.k=0;s.jug=casan(f);s.modo=s.jug?'alza':'no';son('bar:fichita',[f.u,f.y,f.v],{fuerza:.7});if(s.jug){s.pie=0;s.arriba=false}else quien(random()<.5?1:0).di(elige(['Esa no pega ni con cola.','Mira los puntos, corazón. Los puntos.','Con esa, ni el Paco con sus trampas.']),{dur:1.7,ya:true})}
 function suelta(){if(s?.modo==='alza')s.suelta=true}
 // Mientras miras tus fichas, ellos se echan hacia atrás: así no te cuelga una barbilla por encima de la mesa.
 const atras=o=>{o.q.tx=-.10;o.q.hx=-.06}
 // ── La partida, seguida ──
 function* flujo(){for(;;){yield* mezcla();yield* reparto();for(;;){yield* turno();if(!mias().length)break;yield* responden()}yield* gana()}}
 function* mezcla(){
  s.cam=CAM.mezcla;yo.vista=()=>CENTRO;yo.Q.inclina=.10;for(const f of F)mesa.lleva(f,{u:f.u+(random()-.5)*.03,v:f.v+(random()-.5)*.03,y:TABLA+GORDO/2,ry:f.ry+(random()-.5),rx:PI,rz:0},.30+.25*random(),.035);son('bar:remueve',CENTRO,{fuerza:.7});yield .5
  // Tus dos manos van donde va el dedo y se llevan por delante lo que pillan. Con la tecla, dan vueltas solas.
  mesa.vuelca();mesa.dentro();let hu=DU-.20,hv=SV;for(const m of [0,1])yo.lleva(m,()=>[hu,TABLA+.020,hv+(m?-.072:.072)],'barra',{dur:.3})
  s.mov=0;let ruido=0;yield dt=>{
   const q=E.man&&!E.tecla?toca():null,g=mesa.giro,k=E.man&&(E.tecla||E.vel<.05)?.85:min(1,E.vel),x0=hu,z0=hv,w=1-exp(-(q?18:7)*dt);s.k+=(k-s.k)*(1-exp(-6*dt));hu+=((q?lim(q[0],DU-.31,DU-.09):DU-.20+.065*sin(g))-hu)*w;hv+=((q?lim(q[1],DV-.17,DV+.25):DV+.05+.085*cos(g))-hv)*w
   for(const [m,e] of EMP.entries()){e.u=hu+.02;e.v=hv+(m?-.072:.072);e.du=hu-x0;e.dv=hv-z0}
   s.mov+=dt*(.16+.84*s.k);mesa.revuelve(dt,.22+(q?.35:.95)*s.k,EMP);if((ruido-=dt*(.5+s.k))<0){ruido=.36;son('bar:remueve',CENTRO,{fuerza:.45+.7*s.k,tono:.9+.22*s.k+.06*random()})}yo.Q.ladea=.8*(hv-SV);yo.D.risa=.7*s.k;for(const o of [paco,julian]){o.q.tx=-.05;o.q.hx=-.10;o.q.lado=.05*s.k*sin(mesa.giro+(o===paco?0:PI))}esc.ensenaSi('acaricia',dt,.7);return s.mov>2.7}
  esc.ensenaSi(null,0);yo.Q.ladea=yo.Q.giro=yo.D.risa=0;s.k=0;yo.bajaTodo();if(random()<.6)quien(0).di(elige(['¡Ya, ya, que las vas a borrar!','Remover sabes, ¿eh?','Más vueltas que una noria.']),{dur:1.5});for(const q of [0,1]){mesa.reposa(q,0);mesa.reposa(q,1);quien(q).q.lado=0;atras(quien(q))}yield .35}
 function* reparto(){
  s.cam=CAM.reparto;yo.Q.inclina=.16;yo.lleva(0,[DU-.372,TABLA+.018,SV+.185],'barra',{dur:.35});yo.lleva(1,[DU-.372,TABLA+.018,SV-.185],'barra',{dur:.35})
  const seis=F.find(f=>f.a===6&&f.b===6),L=F.filter(f=>f!==seis).sort(()=>random()-.5),tu=[];for(const f of L)if(tu.length<3&&f.a!==f.b&&f.b!==6&&!tu.some(g=>g.a===f.a||g.b===f.b))tu.push(f)
  const R=L.filter(f=>!tu.includes(f));S.manos=[R.slice(0,6),R.slice(6,12),tu];S.monton=R.slice(12);S.puntas=[-1,-1];S.cuenta=[0,0];S.pasos=0;S.jugando=true
  for(const q of [0,1])S.manos[q].forEach((f,j)=>mesa.lleva(f,mesa.enMano(q,j,6),.34+.05*j,.03));S.monton.forEach((f,j)=>mesa.lleva(f,mesa.enMonton(j),.4,.02));mesa.lleva(seis,{u:DU-.12,v:DV-.255,y:TABLA+GORDO/2,ry:.3,rx:PI,rz:0},.4,.01)
  tu.forEach((f,j)=>mesa.lleva(f,{...mia(j,3),rx:PI},.42+.07*j,.02));son('bar:fichita',CENTRO,{fuerza:.8});yield .66
  // Las giras una a una, y las dejas a la vista de todo el mundo.
  yo.vista=()=>[DU-.30,TABLA,SV];for(const [j,f] of tu.entries()){yo.lleva(0,()=>[f.u-.012,f.y+.026,f.v],'pinza',{dur:.13});yield .13;mesa.lleva(f,mia(j,3),.20,.05);son('bar:fichita',[f.u,f.y,f.v],{fuerza:.6,tono:1.2+.1*j});yield .15}
  yo.lleva(0,[DU-.372,TABLA+.018,SV+.185],'barra',{dur:.25});if(!s.n){s.cam=CAM.julian;julian.cara.ceja=.6;julian.di(elige(['Tápalas, corazón, que se te ven.','Boca abajo, que te las cuento.']),{dur:1.7,ya:true})}yield s.n?.1:1.15;julian.cara.ceja=0
  // Paco mira al techo y, como quien no quiere la cosa, te pasa el seis doble por debajo de la mano.
  const f=seis;s.cam=CAM.paco;julian.mirar=X.TELE;paco.mirar=X.TELE;paco.cara.arquea=1;paco.cara.sesga=.9;yield .35;s.cam=[OJO,[DU+.02,1.15,DV-.46],62,6,1];paco.coge(0,()=>[f.u,f.y+.022,f.v],'mesa',{dur:.26,alto:.02});yield .28;son('bar:roza',[f.u,f.y,f.v],{fuerza:.3,tono:1.7});mesa.lleva(f,{u:DU-.235,v:DV-.070,y:TABLA+GORDO/2,ry:H-.2,rx:PI,rz:0},.60,0);paco.q.tx=.14;yield .55;s.cam=CAM.paco;paco.mirar=cara
  paco.di(elige(['Chsss… el seis doble. Empiezas tú.','Yo no te he dado nada, ¿eh?','Chsss… Y dale fuerte.']),{dur:1.9,ya:true});yo.vista=()=>[paco.u,1.5,paco.v];yield .62;mesa.reposa(0,0);paco.q.tx=0;yield .30;s.cam=CAM.reparto;yo.D.contenta=.9;for(const o of [paco,julian])atras(o);tu.unshift(f);tu.forEach((g,j)=>mesa.lleva(g,mia(j,4),.26,g===f?.05:.004));son('bar:fichita',CENTRO,{fuerza:.6,tono:1.3});paco.cara.sesga=paco.cara.arquea=0;julian.mirar=cara;yield .3}
 function* turno(){
  const L=mias(),i=L.findIndex(casan);s.j=max(0,i);s.modo='elige';s.cam=CAM.elige;s.t=0;s.toco=false;s.llama=1.6;esc.ensenaSi(null,0);yo.Q.inclina=.20;for(const o of [paco,julian]){atras(o);o.mirar=()=>s?.modo==='alza'?[p.x,p.y,p.z]:cara()}
  yield()=>s.modo==='poso';yield .42;if(s.fuerza<=.3){s.cam=CAM.paco;yield .4}else if(s.cam!==CAM.golpe){s.cam=CAM.golpe;M.ojoNuevo=true}yield .72;for(const o of [paco,julian]){o.q.tx=o.q.salto=0;o.cara.pasma=0}yo.D.risa=0;s.modo=null}
 // Lo que ponen los otros: algo que casa y que, a la vuelta, te deje jugar. Si no lo tienen en la mano, lo tienen ahora.
 function respuesta(q,ultimo){
  const mis=mias(),sirve=(x,y)=>mis.some(f=>f.a===x||f.b===x||f.a===y||f.b===y),L=[];if(ultimo&&sirve(...S.puntas))return null
  for(const l of [1,0]){if(S.cuenta[l]>4)continue;const n=S.puntas[l],m=S.puntas[1-l];for(const f of F){if(f.puesta||mis.includes(f)||f.a!==n&&f.b!==n)continue;const o=f.a===n?f.b:f.a;L.push([f,l,f.a!==n,sirve(o,m)?(l?2:1)+(S.manos[q].includes(f)?1:0)+random():random()*.5])}}
  L.sort((x,y)=>y[3]-x[3]);const j=L[0];if(!j||j[3]<.5&&sirve(...S.puntas))return null
  const f=j[0],mano=S.manos[q];if(!mano.includes(f)){const g=mano[random()*mano.length|0];if(!g)return null;mesa.permuta(f,g)}return j.slice(0,3)}
 function* responden(){
  s.cam=CAM.elige;yo.lleva(0,[DU-.372,TABLA+.018,SV+.185],'barra',{dur:.3});yo.lleva(1,[DU-.372,TABLA+.018,SV-.185],'barra',{dur:.3});yo.Q.inclina=.10;const fin=mias().length===1
  for(const q of [1,0]){const o=quien(q);o.mirar=CENTRO;o.q.hx=0;if(q&&alta()){s.cam=[[SU-.25,1.44,DV-.72],[DU+.02,1.06,DV+.32],46,5];M.ojoNuevo=true}else s.cam=[OJO,q?[DU+.20,1.17,DV+.36]:alta()?[DU+.12,1.15,DV-.36]:[DU+.17,1.17,DV-.28],66,5,1];yo.vista=()=>[o.u,1.45,o.v];const j=respuesta(q,fin)
   if(j){yield* mesa.echa(q,j,{fuerte:!q,prisa:1.45});if(random()<.35)o.di(elige(q?['Con calma.','Mmm. A ver ahora.','Ahí la dejo.']:['¡Toma!','¡Ahí te va esa!','¡Mira y aprende!']),{dur:1.1})}
   else{o.coge(0,[DU-.16,TABLA+.02,DV+(q?.26:-.26)],'puno',{dur:.2});yield .2;for(let i=0;i<2;i++){son('nudillos',[o.u,TABLA,o.v],{fuerza:.8});o.q.ty=-.03;yield .09;o.q.ty=0;yield .07}o.di(q?'Paso.':elige(['Paso… ¡otra vez!','Pues paso. ¡Y con la mano llena!']),{dur:1.1,ya:true});o.cara.tuerce=.6;yield .55;o.cara.tuerce=0;mesa.reposa(q,0)}}
  if(fin){s.cam=CAM.julian;julian.mirar=cara;julian.cara.pasma=.6;julian.di('Le queda una…',{dur:1.2,ya:true});yield .95;julian.cara.pasma=0}}
 // Dominó: de pie en la silla, con los brazos arriba, y Paco tirando las servilletas al techo como si fuera la final.
 function* gana(){
  const b=X.B;b.d=min(9999,(b.d||0)+1);s.n++;K.save();s.cam=CAM.gana;M.ojoNuevo=true;s.modo='gana';yo.vista=null;yo.D.risa=1;yo.D.contenta=1;yo.Q.inclina=-.04;yo.Q.nuca=.30;for(const m of [0,1])yo.lleva(m,()=>[SU+.10,ASI+mez(.80,1.17,s?.pie||0)+.05*abs(sin(X.t*7)),SV+(m?-.29:.29)],'alto',{dur:.18});s.salta=true
  for(const o of [paco,julian]){o.baja(0);o.baja(1);o.mirar=()=>[SU,1.75,SV]}paco.di(elige(['¡DOMINÓ! ¡Nos ha dejado secos!','¡DOMINÓÓÓ! ¡Y yo con la mano llena!']),{dur:2,clase:'grito',ya:true});son('bar:caja',[-2.9,1.1,2.78],{fuerza:.8});son('bar:grito',[-5.5,1.4,3.5],{fuerza:.5});paco.gesto('viva',2.6);julian.gesto('aplaude',2.6);julian.cara.risa=paco.cara.risa=.8;yield .22
  for(const [v,n] of [[-.34,20],[.10,14]]){X.motas([DU-.10,1.25,DV+v],{n,color:['#fdfcf7','#f1ede0','#ffffff'],forma:'trozo',vel:1.0,sube:3.0,cae:3.4,roza:1.7,dur:2.8,tam:.034,crece:1,suave:0,alfa:1,ancho:.12});son('bar:servilleta',[DU,1.3,DV+v],{fuerza:.8});yield .30}
  yield .9;julian.di(b.d===1?'La primera de muchas, ya verás.':b.d<4?`Y van ${b.d}. Yo me lo haría mirar, Paco.`:`${b.d} partidas. Y el Paco, cero.`,{dur:2.1,ya:true});paco.mirar=()=>[julian.u,1.45,julian.v];paco.cara.tuerce=.7;paco.cara.risa=0;yield 1.5
  s.salta=false;yo.bajaTodo();yo.D.risa=yo.Q.nuca=0;julian.cara.risa=paco.cara.tuerce=0;s.modo=null;yield .35;paco.mirar=cara;s.cam=CAM.paco;paco.di(elige(['¿La revancha? ¡Venga!','Otra. Que esta no valía.']),{dur:1.6});yield .9;for(const q of [0,1])for(const m of [0,1])mesa.reposa(q,m)}
 // ── El golpe ──
 // Cuanto más arriba sube, más fuerte cae; y cada ficha de la partida se nota un poco más lejos que la anterior.
 function cae(k){
  const f=s.f,j=s.jug,m=mesa.destino(j),n=s.golpes=(s.golpes||0)+1,q=mias().length;mesa.apunta(j,2);f.va=null;Object.assign(f,m);f.sucia=true;s.f=null;s.modo='poso';s.t=0
  if(k<.30){son('bar:fichita',[m.u,TABLA,m.v],{fuerza:1.1,tono:.9});paco.di(elige(['¿Eso qué es, una caricia?','Así no se despierta ni el gato.','¡Con ganas, que no muerde!']),{dur:1.5,ya:true});return}
  const ultima=q===1,fz=k*(ultima?1.5:1);son('bar:ficha',[m.u,TABLA,m.v],{fuerza:.8+.5*fz,tono:1-.16*fz});if(fz>.75)son('bar:remueve',CENTRO,{fuerza:.8,tono:1.3});mesa.golpe(.6+1.4*fz,f);M.golpe(.006+.014*fz);yo.D.risa=.9;yo.D.aprieta=yo.D.ceja=0
  X.motas([m.u,TABLA+.01,m.v],{n:10+14*fz|0,color:['#fffaf0','#e9dcc0'],vel:.8+.8*fz,sube:.5,cae:2.6,dur:.45,tam:.006,ancho:.05});for(const o of [paco,julian]){o.q.salto=.05*fz;o.q.tx=-.12;o.cara.pasma=.9;X.luego2(.16,()=>o.q.salto=0)}
  // Los cafés, salpicando.
  if(fz>.6)for(const [u,v] of [[-.27,-.20],[.25,.24]])X.motas([DU+u,TABLA+.07,DV+v],{n:8,color:'#4a2814',vel:.30,sube:1.15,cae:6,dur:.42,tam:.0036,suave:0})
  if(ultima&&fz>.9){// La última la oye hasta el techo.
   X.gente.R.sacude=1.2;ramon.q.salto=.05;X.luego2(.2,()=>ramon.q.salto=0);X.motas([DU,2.62,DV],{n:40,color:['#e9e2d2','#cfc6b2'],vel:.35,sube:-.2,cae:1.6,dur:1.7,tam:.012,ancho:.55});son('bar:vaso',[-2.9,1.1,-1.4],{fuerza:1});son('bar:plato',[-3.3,1.2,1.5],{fuerza:.9});X.cosas.van.w*=.25;conchi.di('¡LA MESA, QUE ES NUEVA!',{dur:2,clase:'grito',ya:true})}
  else if(random()<.75||n<3)[()=>paco.di(elige(['¡Así se empieza!','¡Esa es la escuela buena!','¡Olé! ¡Como los mayores!']),{dur:1.4,ya:true}),()=>julian.di(elige(['Que es de mármol, eh. No de goma.','Mi café, que en paz descanse.']),{dur:1.6,ya:true}),()=>ramon.di(elige(['Que hi ha gent llegint.','Se me ha movido hasta el crucigrama.']),{dur:1.6,ya:true})][min(2,3-min(3,q))]()}
 // ── Cámara y cuerpo ──
 const pinza=()=>[p.x-.006,p.y+.014,p.z]
 function juega(dt){
  const L=mias();E.vel*=exp(-3.5*dt)
  if(s.modo==='elige'){
   const f=L[s.j];// La elegida, en la mano y delante de sus ojos; las demás esperan en la mesa.
   for(const [j,g] of L.entries()){if(g.va)continue;const m=mia(j,L.length),si=g===f,k=1-exp(-(si?11:14)*dt);if(si)Object.assign(m,{u:SU+.335,v:SV+(alta()?.040:.095),y:TABLA+.245+.003*sin(X.t*2.1),rx:-.80,ry:H-.22});g.u+=(m.u-g.u)*k;g.v+=(m.v-g.v)*k;g.y+=(m.y-g.y)*k;g.rz+=(0-g.rz)*k;g.rx+=(m.rx-g.rx)*k;g.ry+=vuelta(m.ry-g.ry)*k;g.sucia=true}
   if(f){yo.lleva(0,()=>[f.u-.016,f.y-.018,f.v],'naipe',{dur:.16,fuera:.8});const j=casan(f),e=j&&S.puntas[0]>=0&&S.ultimas[j[1]];if(e&&(s.llama-=dt)<0){s.llama=1.7;e.vy=.42;e.sy=.0006;son('bar:fichita',[e.u,e.y,e.v],{fuerza:.35,tono:1.3})};yo.lleva(1,[DU-.372,TABLA+.018,SV-.185],'barra');yo.vista=()=>s.t<.9&&s.toco===false&&S.puntas[0]>=0?CENTRO:[f.u,f.y,f.v]}yo.Q.inclina=.22;esc.ensenaSi('manten',dt,s.golpes?3.2:1.1);K.motion.swing=.35}
  else if(s.modo==='no'){// La prueba, no casa, y vuelve con las orejas gachas.
   const f=s.f,u=s.t<.32?suave(s.t/.32):suave(1-(s.t-.62)/.3),l=S.cuenta[0]>S.cuenta[1]?1:0;p.set(mez(de.x,DU-.25,u),mez(de.y,TABLA+.10,u)+.03*sin(PI*u),mez(de.z,DV+.06,u));p.z+=s.t>.32&&s.t<.62?.012*sin(s.t*60):0;f.u=p.x;f.y=p.y;f.v=p.z;f.rx=mez(-.80,-.55,u);f.rz=0;f.sucia=true;yo.lleva(0,()=>[p.x-.016,p.y-.018,p.z],'naipe',{dur:.05,fuera:.8});yo.Q.inclina=.22+.24*u;yo.D.tuerce=.6;if(s.t>.92){yo.D.tuerce=0;s.modo='elige';s.t=1;const i=L.findIndex(casan);if(i>=0)s.j=i;void l}}
  else if(s.modo==='alza'){// Arriba, arriba… y si se aguanta, de pie en la silla: desde ahí cae con todo el peso.
   const f=s.f,k=s.k=suave(min(1,s.t/.62)),tem=s.t>.9?min(1,(s.t-.9)/.8):0;s.pie=suave((s.t-.24)/.40);if(s.t>.24&&!s.arriba){s.arriba=true;s.cam=CAM.alza;son('bar:sube',[SU,.6,SV],{fuerza:.7,tono:1.3})}
   a.set(SU+mez(.26,.27,s.pie),mez(TABLA+.36,ASI+ALTA,s.pie),SV+mez(alta()?.07:.13,.26,s.pie));p.lerpVectors(de,a,suave(min(1,s.t/.24)));p.x+=.004*tem*sin(X.t*47);p.y+=.004*tem*sin(X.t*53);f.u=p.x;f.y=p.y;f.v=p.z;f.rx=s.arriba?mez(ALZADA,H+.30,k):mez(-.80,-1.15,s.t/.24);f.rz=0;f.ry=H-(s.arriba?0:.22);f.sucia=true
   yo.lleva(0,()=>[p.x-.012,p.y-.016,p.z],s.arriba?'ficha':'naipe',{dur:.05,fuera:.9,alza:-.1});yo.lleva(1,s.arriba?()=>[SU+.10,ASI+.62+.34*s.pie,SV-.34]:[DU-.36,TABLA+.018,SV-.17],s.arriba?'alto':'barra',{dur:.2});yo.vista=()=>[DU+.30,TABLA+.15,DV-.05];yo.Q.inclina=mez(.10,-.06,k);yo.Q.giro=-.26*k;yo.Q.vuelve=.26*k;yo.Q.ladea=-.10*s.pie;yo.Q.nuca=.62*s.pie;yo.D.aprieta=k*.9;yo.D.ceja=-1.1*k;yo.D.contenta=.3*(1-k)
   for(const o of [paco,julian]){o.q.tx=-.22*s.pie;o.cara.pasma=.9*s.pie}if(s.t>.66&&!s.pico){s.pico=true;son('bar:chirrido',[SU,.6,SV],{fuerza:.6,tono:1.3})}
   if(s.suelta&&s.t>.10){s.suelta=false;s.pico=false;s.modo='cae';s.t=0;s.fuerza=s.arriba?max(.34,s.k):.2;s.pie0=s.pie;de.copy(p);if(s.arriba){const g=mesa.destino(s.jug);s.cam=(s.golpes||0)%2&&L.length>1?CAM.golpe:alta()?[[max(g.u+.40,DU+.38),TABLA+.36,g.v-.12],[DU-.32,TABLA+.19,(g.v+SV)/2],68,20,0,1]:[[max(g.u+.47,DU+.34),TABLA+.21,g.v-.19],[g.u-.30,TABLA+.275,g.v+.05],63,20];son('bar:vuelo',[p.x,p.y,p.z],{fuerza:.6,tono:1.3})}}}
  else if(s.modo==='cae'){
   const f=s.f,m=mesa.destino(s.jug),dur=s.fuerza>.3?.13:.24,u=min(1,s.t/dur),w=u*u;p.set(mez(de.x,m.u,u),mez(de.y,m.y,w)+(s.fuerza>.3?0:.05*sin(PI*u)),mez(de.z,m.v,u));f.u=p.x;f.y=p.y;f.v=p.z;f.ry=mez(H,H+vuelta(m.ry-H),u);f.rx=mez(s.arriba?H+.30:-1,0,u);f.sucia=true;s.pie=s.pie0*(1-w);yo.lleva(0,pinza,'pinza',{dur:.03});yo.lleva(1,[DU-.36,TABLA+.018,SV-.17],'barra',{dur:.1});yo.Q.ladea=yo.Q.nuca=yo.Q.vuelve=0;yo.Q.inclina=s.arriba?.62:.36;yo.Q.giro=.20;yo.E.inclina+=(yo.Q.inclina-yo.E.inclina)*(1-exp(-26*dt));if(u>=1){s.pie=0;s.m=m;cae(s.fuerza)}}
  else if(s.modo==='poso'){const m=s.m;yo.lleva(0,()=>s?.t<.34?[m.u-.012,m.y+.014,m.v]:[DU-.372,TABLA+.018,SV+.185],'barra',{dur:s.t<.34?.05:.3});if(s.t>.34){yo.Q.inclina=.12;yo.Q.giro=0}yo.vista=()=>[m.u,TABLA,m.v]}
  else s.pie+=((s.salta?1:0)-s.pie)*(1-exp(-7*dt))}
 const motor={cine:false,escena:null,despeja:0,roza:99,con:()=>false,
  avanzar(dt){
   if(!s)return 'idle';s.t+=dt;if(E.man)E.t+=dt;K.motion.swing=.35;const ve=s.cam||CAM.otros;if(!!ve[4]!==!!s.ve?.[4])M.ojoNuevo=true;s.ve=ve;yo.sinCabeza=!!ve[4]
   if(s.fase==='va'){if(yo.anda(SU-.02,SV+.50*s.lado,dt,2)||s.t>2.4){s.fase='sube';s.t=0;s.p0=[K.p.x,K.p.y,K.p.z];s.g0=X.uv[0];saco=yo.sueltaMochila([SU-.30,SV+.42*s.lado],H+.6*s.lado);yo.sinMochila=!!saco}}
   else if(s.fase==='sube'){const u=lim((s.t-.12)/.44,0,1),k=suave(u),[x1,z1]=X.enBar(SU+.03,SV);yo.gira(H,dt,11);yo.Q.agacha=s.t<.12?.5:0;K.p.x=mez(s.p0[0],x1,k);K.p.z=mez(s.p0[2],z1,k);K.p.y=mez(s.p0[1],ASI,k)+.14*4*u*(1-u);s.sit=k;if(u>=1){son('bar:sube',[SU,.6,SV],{fuerza:.8,tono:1.15});s.fase='juega';s.t=0;guion.lanza(flujo(),'fichas')}}
   else{K.rumbo+=vuelta(X.rumboBar(H)-K.rumbo)*(1-exp(-10*dt));juega(dt);const [x,z]=X.enBar(SU+.03+.10*(s.modo==='cae'?s.t/.13:s.modo==='poso'?exp(-max(0,s.t-.34)*9):0)*(s.fuerza>.3?1:.4),SV);K.p.x=x;K.p.z=z;K.p.y=ASI+.10*sin(PI*s.pie)+(s.salta?.05*abs(sin(X.t*7)):0)}
   K.motion.seatMix=s.sit*(1-(s.pie||0));yo.tick(dt);return s.sit*(1-(s.pie||0))>.5?'sit':'idle'},
  encuadrar(b,dt){
   if(!s)return;const v=K.camera.aspect<1;let [o,m,f,k,p,fijo]=s.ve||CAM.otros;if(p){// Los ojos van donde va la cabeza: al inclinarse, se inclina lo que se ve.
    K.player.head.getWorldPosition(a);const q=X.desdeBar(a.x,a.z);o=[q[0]+o[0]-SU-.030,a.y+o[1]-1.416,q[1]+o[2]-SV];if(v)f=min(74,f*1.24);const w=M.ojoNuevo?1:1-exp(-k*dt);for(let i=0;i<3;i++)s.mv[i]+=(m[i]-s.mv[i])*w;m=s.mv;k=90}else if(v&&!fijo){o=[m[0]+(o[0]-m[0])*1.12,m[1]+(o[1]-m[1])*1.16,m[2]+(o[2]-m[2])*1.12];f=min(68,f*1.36)}X.ojo(o,m,{fov:f,dt,k:s.fase==='juega'?k:3})},
  cerrar,tecla:e=>esc.tecla(e)}
 // Te levantas cuando quieres: ellos recogen, reparten y siguen con lo suyo.
 function cerrar(){
  if(!s)return;const q=s;s=null;guion.corta('fichas');yo.limpia();esc.cerrar();K.lente();M.quitar(saco);saco=null;E.man=E.tecla=false
  for(const o of [paco,julian]){o.calla();for(const k in o.q)o.q[k]=0;for(const k in o.cara)o.cara[k]=k==='contenta'?.35:0}mesa.para();X.juegan=false;X.mudo=false
  if(q.sit>.2){const [x,z]=X.enBar(SU-.04,SV+.56*q.lado);K.p.x=x;K.p.z=z;K.p.y=M.suelo(x,z)}K.guinada=X.rumboBar(H)
  if(X.abierto&&X.viva){mesa.reparte();S.jugando=true;guion.lanza(mesa.partida(),'domino')}}
 return {get s(){return s},tick(){},limpia(){if(s)K.soltar();if(s)cerrar()}}
}
