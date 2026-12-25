// El día que abre el bar. Lo tenían cerrado con un «Vuelvo en 5 minutos» amarillo de sol: llegas tú y suben las persianas.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {crearYo} from './yo.js'
import {add,quitar} from '../../fisica.js'
import {BP,enBar,vanos,ALTO,SUELO,ACERA} from '../../barplaza-planta.js'
const {sin,cos,PI,min,max,abs,exp,random}=Math,H=PI/2,suave=u=>(u=max(0,min(1,u)))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k
// Donde acaba el cartel cuando ya es historia: enmarcado con celo en la pared, al lado de la pizarra.
// Y RENDIJA: antes de abrir, la persiana de en medio ya está subida un palmo, que Conchi está fregando.
const RECUERDO=[-1.103,1.37,2.30],RENDIJA=.10,CARTEL=1.62+ALTO*RENDIJA
const LLAMA=['¡Nena, corre! ¡Que abren el bar!','¡Que sí, que hay luz! ¡Vine, vine!','¡Eh! ¿Le echas una mano a Conchi?']
// El globo de papel que lo cuenta desde lejos: una naranjada con su pajita.
const vaso=m=>{m.raya('M37 21 L45 4 L54 6','#d5322a',{g:4.2});m.forma('M14 18 L50 18 L45 58 L19 58 Z','#e8f4f4');m.forma('M15.6 28 L48.4 28 L44.6 57 L19.4 57 Z','#f28a1c',{linea:false,tapa:false});m.forma('M21 23 L31 21 L33 31 L23 33 Z','#f4fbfb');m.forma('M34 29 L43 27 L45 36 L36 38 Z','#f4fbfb');m.linea('M14 18 L50 18 L45 58 L19 58 Z',{g:2.4})}
export function crearAbrir(X){
 const {K,M,cosas,luces,guion}=X,{P,tab,vuelvo}=cosas,{conchi,ramon,paco,julian}=X.gente,yo=X.yoCuerpo=crearYo(X)
 let esc=null,s=null,cerca=0,muros=[],vt=0,globo=false
 const o={activa:false,manda:false,luz:0,gira:0,RENDIJA,get s(){return s},
  muros(si){for(const m of muros)quitar(m);muros=si?vanos.map(([v,w])=>{const [x,z]=enBar(-9.3,v);return add(x,z,.12,w,BP.a,3)}):[]},
  // De golpe: taburetes en su sitio (o del revés encima de la barra) y el cartel donde toque.
  coloca(si){
   for(const t of tab){t.w=0;t.lado=0;if(si){t.du=0;t.y=SUELO;t.vuelco=0;t.az=0;t.g=H+(t.i%3-1)*.35}else{t.du=.54;t.y=1.124;t.vuelco=PI;t.az=H;t.g=PI+(t.i%2?.05:-.04)}t.sucio=true}
   if(!si){vuelvo.suelto=false;vuelvo.visible=true;vuelvo.position.set(-9.322,CARTEL,1.65);vuelvo.rotation.set(0,0,.035)}else if(!vuelvo.suelto)guarda()},
  fuera,tick,limpia(){if(o.activa)K.soltar();cerca=0;guion.corta('abrir');vuelvo.suelto=false;globo=false;M.sinGlobo('barplaza')}}
 // Con la persiana subida un palmo, la luz de dentro se sale hasta la acera; y en la luz, la sombra de quien friega.
 const palmo=(()=>{const g=new T.BufferGeometry(),y=ACERA+.018,A=1.50;g.setAttribute('position',new T.Float32BufferAttribute([-9.44,y,1.65-A,-9.44,y,1.65+A,-11.6,y,1.65-A-.35,-11.6,y,1.65+A+.35, -9.21,SUELO,1.65-A,-9.21,SUELO,1.65+A,-9.21,SUELO+.40,1.65-A,-9.21,SUELO+.40,1.65+A],3));g.setAttribute('q',new T.Float32BufferAttribute([-1,0,0, 1,0,0, -1.23,2.16,0, 1.23,2.16,0, -1,0,1, 1,0,1, -1,1,1, 1,1,1],3));g.setIndex([0,2,1,1,2,3,4,5,6,5,7,6])
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},f:{value:0}},vertexShader:'attribute vec3 q;varying vec3 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float k,f;varying vec3 v;
void main(){float x=v.x*1.5,d=v.z>.5?0.:v.y,b=.03+.20*d,a=smoothstep(1.5+b,1.5-b,abs(x));
 float s=max(max(smoothstep(.085+b*.5,.03,abs(x-.12)),smoothstep(.085+b*.5,.03,abs(x+.10))),smoothstep(.17+b*.5,.07,abs(x-f)));a*=1.-.80*s*exp(-d*.7);
 a*=v.z>.5?.95*(1.-.45*v.y):.62*exp(-d*1.75);gl_FragColor=vec4(vec3(1.,.66,.30)*a*k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.name='Luz por debajo de la persiana';m.visible=false;m.renderOrder=5;m.frustumCulled=false;cosas.I.add(m);return m})()
 // Antes de abrir no se está de brazos cruzados: hay que enterarse desde la plaza.
 function senales(dt){
  const si=!X.abierto&&!s?.abre,u=palmo.material.uniforms;u.k.value+=((si?1:0)-u.k.value)*(1-exp(-6*dt));palmo.visible=u.k.value>.01&&X.viva;if(palmo.visible)u.f.value=.38*sin(X.t*2.5)+.12*sin(X.t*1.3)
  const g=!X.abierto&&!o.activa;if(g!==globo){globo=g;if(g){const [x,z]=enBar(-13.7,2.75),q={x,y:2.86,z};M.globo('barplaza',vaso,()=>q)}else M.sinGlobo('barplaza')}}
 // El chorro de sol que entra al subir la persiana: láminas de luz una detrás de otra, con el polvo flotando.
 const haz=(()=>{const n=16,p=[],q=[],ix=[];for(let i=0;i<n;i++){const d=.12+i*.30,b=p.length/3;for(const [z,y] of [[-1.55,0],[1.55,0],[1.55,1],[-1.55,1]]){p.push(-9.3+d,SUELO+y*ALTO,1.65+z);q.push(z/1.55,y,d)}ix.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));g.setIndex(ix)
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},ab:{value:0}},vertexShader:'attribute vec3 q;varying vec3 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float k,ab;varying vec3 v;void main(){float h=ab-v.z*.23,b=.05+.10*v.z,a=smoothstep(1.,1.-b,abs(v.x))*smoothstep(h+.02,h-b*1.4,v.y)*exp(-v.z*.55);gl_FragColor=vec4(vec3(1.,.90,.70)*a*k*.019,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.name='Sol que entra en el bar';m.visible=false;m.renderOrder=5;m.frustumCulled=false;cosas.I.add(m);return m})()
 const guarda=()=>{vuelvo.suelto=false;vuelvo.visible=true;vuelvo.position.set(...RECUERDO);vuelvo.rotation.set(0,0,-.05)}
 // El señor Ramon, delante de la persiana desde a saber cuándo; Conchi, dentro, a punto de levantarla.
 function fuera(){Object.assign(ramon,{silla:null,sentado:0,y:ACERA,suelo:ACERA,u:-10.35,v:.55,g:H-.25,G:H-.25,mirando:true,mirar:[-9.4,1.55,1.65]});ramon.baja(0,true);ramon.baja(1,true);X.gente.diario.visible=X.gente.tacita.visible=false;conchi.u=-8.86;conchi.v=1.65;conchi.g=conchi.G=-H;conchi.ruta=null
  guion.lanza(X.mesa.partida(),'domino');guion.lanza(espera(),'abrir')}
 function dentro(){Object.assign(ramon,{silla:.725,sentado:1,y:SUELO,suelo:undefined,mirando:false,mirar:null});X.gente.limpia();X.gente.tacita.visible=true}
 const libre=()=>X.lejos<27&&K.juega&&!K.activo&&!K.panel&&!M.celebrando&&!M.hablaCon?.()
 // Un tirón desde dentro: sube otro palmo, se atasca y se vuelve a caer.
 function* amaga(){const p=P[1];let t=0;X.llega('bar:tiron',[-9.3,.6,1.65],{fuerza:.8});polvo([-9.45,.20,1.65],9);p.tiembla=1;yield dt=>{t+=dt;const u=min(1,t/.55);p.ab=RENDIJA+.085*sin(PI*min(1,u*1.15))**.7*(u<.87?1:0);p.tiembla=max(p.tiembla,.55*(1-u));if(!vuelvo.suelto)vuelvo.position.y=1.62+ALTO*p.ab;return u>=1};p.ab=RENDIJA;p.tiembla=.9;if(!vuelvo.suelto)vuelvo.position.y=CARTEL;X.llega('bar:atasco',[-9.3,.4,1.65],{fuerza:.9});polvo([-9.45,.16,1.65],12)}
 function* espera(){let n=0;yield 1;for(;;){
  if(!libre()){ramon.gesto('reloj',2.2);yield 3+2*random();continue}
  yield* amaga();yield .35
  // Se gira, te ve y te llama. Una de cada tres, que tampoco es cuestión de gritar.
  if(n%3===0&&libre()){const mira=()=>[X.uv[0],1.25,X.uv[1]];ramon.mirar=mira;ramon.G=Math.atan2(X.uv[0]-ramon.u,X.uv[1]-ramon.v);yield .4;ramon.gesto('viva',1.7);ramon.di(LLAMA[(n/3|0)%LLAMA.length],{dur:2.6});yield 2.9;ramon.G=H-.25;ramon.mirar=[-9.4,1.2,1.65]}
  else{ramon.gesto(n%3===1?'puntillas':'reloj',2.1);if(X.lejos<12)X.suena('nudillos',[-9.3,1.3,1],{fuerza:.35})}
  n++;yield 3.4+2.4*random()}}
 // Cuando se está delante, en el suelo y sin nada entre manos, sube el telón.
 function tick(dt){
  if(s?.fin)K.soltar();cae(dt);senales(dt);const h=haz.material.uniforms,q=s?.sol||0;h.k.value+=(q-h.k.value)*(1-exp(-(q?9:.8)*dt));h.ab.value=P[1].ab;haz.visible=h.k.value>.01
  if(o.activa||X.abierto)return
  const [u,v]=X.uv,aqui=X.viva&&u>-15.8&&u<-9.3&&abs(v)<6.6&&K.juega&&!M.absorto&&K.enSuelo&&!K.enBici&&!K.panel&&!M.celebrando&&!M.hablaCon?.();cerca=aqui?cerca+dt:0;if(cerca>.45)empieza()}
 // El cartel, ya suelto, baja planeando hasta la acera. Al irse, alguien lo recoge y lo cuelga de recuerdo.
 function cae(dt){
  if(!vuelvo.suelto)return;vt+=dt;const q=vuelvo.position,y=ACERA+.012
  if(q.y>y){q.y=max(y,q.y-dt*(.55+.25*sin(vt*5)));q.x+=dt*(-.28+.55*cos(vt*3.1));q.z+=dt*.35*sin(vt*2.3);vuelvo.rotation.set(.5*sin(vt*3.1),.4*sin(vt*1.7),mez(.1,H,min(1,vt*.9))+.6*cos(vt*3.1)*(q.y-y));if(q.y<=y){vuelvo.rotation.set(0,.5,H);X.suena('bar:papel',[q.x,q.y,q.z],{fuerza:.6})}}
  else if(vt>9&&X.lejos>9)guarda()}
 const son=(id,q,op)=>X.suena(id,q,op),polvo=(q,n=16,op)=>X.motas(q,{n,color:['#d9d2c0','#c2b69c','#efe8d6'],vel:.6,sube:.35,cae:.7,roza:2,dur:1.5,tam:.05,crece:2.4,alfa:.5,ancho:.8,...op})
 const tira=()=>{if(!s)return;if(s.pide&&!s.dado){s.dado=true;esc.pista(null)}else if(!s.pide)s.corre=true}
 function empieza(){
  if(!esc)esc=crearEscena(K,{clase:'jBar jAbrir',salir:()=>K.soltar()})
  s={t:0,cam:null,pide:false,dado:false,corre:false,mano:0};o.activa=true;o.manda=true;cerca=0;M.calla();K.motor(motor,'El bar de la plaza');esc.abrir({pulsa:tira,tecla:c=>{if(['Space','Enter','KeyE','ArrowUp','KeyW'].includes(c))tira()}});M.desdeAqui();guion.lanza(escena(),'abrir')}
 const cam=(ojo,mira,fov=48,corte=true,k=5)=>{s.cam=[ojo,mira,fov,k];if(corte)M.ojoNuevo=true}
 const alto=()=>K.camera.aspect<1
 // Lo que dura una frase. Con prisa, un toque la da por oída.
 const pausa=n=>{let t=0;if(s)s.corre=false;return dt=>{t+=dt;return t>=n||t>.3&&!!s?.corre}}
 const habla=(q,texto,op)=>M.dice({p:X.W(q),eyes:.05,i:conchi.i},texto,op)
 // La persiana i sube de un tirón hasta `a`, con el golpe en el cajón si llega arriba.
 function* sube(i,a,dur,tope){const p=P[i],de=p.ab;let t=0;son(tope?'bar:persiana':'bar:tiron',[-9.3,1.6,vanos[i][0]]);p.tiembla=1;yield dt=>{t+=dt;const u=min(1,t/dur);p.ab=mez(de,a,tope?u*u*(1.6-.6*u):1-(1-u)**3);p.tiembla=max(p.tiembla,.8);if(i===1&&!vuelvo.suelto){vuelvo.position.y=1.62+ALTO*max(0,p.ab);if(vuelvo.position.y>2.62)suelta()}return u>=1}
  if(tope){p.ab=1;p.golpe=1;p.tiembla=1;son('bar:arriba',[-9.3,2.6,vanos[i][0]]);M.golpe(.030);polvo([-9.3,2.62,vanos[i][0]],30,{ancho:1.3,cae:.9,dur:2.2,sube:-.1})}}
 function* escena(){
  // Uno: la fachada cerrada, el señor Ramon y su reloj.
  // En vertical se mira desde el pasillo que queda entre las sillas y la fachada: la persiana a un lado, la gente al otro.
  X.mudo=true;const v=alto();cam(v?[-10.98,1.50,-1.45]:[-13.0,1.66,3.2],v?[-10.14,1.20,1.74]:[-9.6,1.32,.75],v?67:50);s.ya=v?[-11.5,1.45]:[-11.9,2.95];s.va=v?[-10.70,1.42]:[-10.55,2.55];if(v){ramon.u=-9.98;ramon.v=2.35;ramon.g=ramon.G=2.35}ramon.mirar=[-9.4,1.5,1.65];yield .45;ramon.gesto('reloj',1.9);yield .35
  ramon.di('¿Pero esto quién lo ha cerrado?',{dur:2.1});yield pausa(1.5);ramon.mirar=()=>X.yo&&[X.yo[0],X.yo[1]+1.05,X.yo[2]];yield pausa(.8)
  son('bar:llaves',[-9.2,1,1.65]);P[1].tiembla=.7;ramon.mirar=[-9.4,1.4,1.65];yield pausa(.5)
  habla([-9.35,1.22,1.65],'¡Cerrado no! ¡Fregando!',{dur:1.4,clase:'grito'});P[1].tiembla=1;yield pausa(1.6)
  if(v)cam([-10.94,1.46,-1.12],[-10.12,1.27,1.74],63,false,1.2);else cam([-11.62,1.52,2.42],[-9.6,1.47,.99],40);ramon.mirar=[-9.33,1.62,1.65];ramon.di('«En cinco minutos», ponía. ¡Fa un any!',{dur:2.3});yield pausa(2.1)
  // Dos: por debajo asoman los dedos. Se levanta entre las dos.
  cam(v?[-11.28,.66,.38]:[-11.55,.60,.72],v?[-9.35,.94,1.97]:[-9.35,.74,1.90],v?69:47);ramon.v=.05;ramon.va(-10.15,.12,H+.5);ramon.mirar=[-9.3,.3,1.6];if(v)s.ya=[-10.05,2.05];s.va=[-9.69,2.22];conchi.u=-8.74;conchi.cara.aprieta=.4
  const borde=q=>()=>[-9.27,max(SUELO,ALTO*P[1].ab)+.02,q];s.agarra=true
  conchi.q.baja=.27;conchi.q.tx=.34;conchi.q.fondo=.02;for(const m of [0,1])conchi.lleva(m,borde(1.40+(m?.30:-.30)),'bajo',{dur:.2});s.abre=true;yield* sube(1,.135,.26);M.golpe(.010);son('bar:atasco',[-9.3,.4,1.65]);polvo([-9.45,.16,1.65],12)
  habla([-9.3,.62,1.35],'¡Se atasca! ¡Ayúdame, corazón!',{dur:1.7});yield pausa(.85)
  const NUM=['¡Una…!','¡Dos…!','¡Y TRES!'],HASTA=[.25,.42,1]
  for(let i=0;i<3;i++){
   s.pide=true;s.dado=false;let t=0;yield dt=>{t+=dt;if(t>.25)esc.ensenaSi('toca',dt,.35);return s.dado||t>1.9};s.pide=false;esc.pista(null)
   // Se agachan, cogen aire… y arriba.
   s.baja=1;conchi.q.baja=max(.06,.30-.13*i);conchi.cara.aprieta=1;yield .16;s.baja=0;s.fuerza=1;habla([-9.3,.55+.45*i,1.35],NUM[i],{dur:.9,clase:i>1?'grito':''});conchi.q.baja=max(0,.20-.13*i);conchi.q.tx=.30-.13*i
   if(i<2){yield* sube(1,HASTA[i],.24);son('bar:atasco',[-9.3,.6,1.65],{tono:1.05+.1*i});M.golpe(.012+.006*i);polvo([-9.4,.2,1.65],14);P[1].ab-=.018;if(!vuelvo.suelto)vuelvo.position.y=1.62+ALTO*P[1].ab;yield .28;s.fuerza=0}}
  // Tres: desde dentro, a oscuras. Entra la plaza de golpe… y no estaba vacío.
  const dentroA=v?[[-3.6,1.75,5.2],[-8.0,1.0,3.35],72]:[[-3.55,1.62,4.75],[-8.2,1.12,3.62],50];cam(...dentroA);conchi.q.baja=0;conchi.q.tx=0;conchi.q.fondo=0;s.agarra=false;s.va=[-9.75,2.45];s.sol=1;luces.uCalor.value=.12;yield* sube(1,1,.62,true)
  s.fuerza=0;o.luz=0;suelta();conchi.cara.aprieta=0;for(const m of [0,1])conchi.lleva(m,[-9.10,2.02,1.40+(m?.30:-.30)],'alza',{dur:.25});M.camaraLenta(.45,.5);X.motas([-8.2,1.2,1.65],{n:34,color:['#fff3d2','#ffe9b8'],vel:.22,sube:.12,cae:.02,roza:1,dur:4.5,tam:.012,crece:1,alfa:.7,ancho:1.5})
  yield .75;guion.corta('domino');cam(v?[-8.9,1.55,2.9]:[-8.35,1.42,3.15],v?[-6.75,1.12,4.95]:[-6.72,1.10,4.92],v?62:46);for(const q of [paco,julian]){q.mirar=[-9.3,1.7,1.65];q.cara.cierra=.75;q.cara.aprieta=.5}
  paco.lleva(1,()=>[paco.u-.24,SUELO+1.30,paco.v+.02],'abierta',{dur:.3,polo:[1,-.3,.1]});julian.lleva(1,()=>[julian.u-.23,SUELO+1.33,julian.v-.16],'abierta',{dur:.4,polo:[1,-.3,.1]});yield .3;paco.di('¡Eh, esa luz, que voy ganando!',{dur:1.9});yield pausa(1.75)
  s.sol=.38;cam(...dentroA);X.mesa.reposa(0,1);ramon.u=-10.0;ramon.v=.5;ramon.va(-9.75,.75,H);ramon.mirar=[-6.75,1.3,4.9];julian.di('¿Ya es de día?',{dur:1.4});yield pausa(1.3);X.mesa.reposa(1,1);ramon.di('Esos no se fueron ayer.',{dur:1.7});yield pausa(1.65);for(const q of [paco,julian]){q.mirar=null;q.cara.cierra=q.cara.aprieta=0}
  // Cuatro: desde la plaza. Un caderazo por persiana, que tiene su truco.
  o.letrero=true;s.sol=0;haz.material.uniforms.k.value=0;cam(v?[-11.42,1.45,2.30]:[-15.0,1.55,1.6],v?[-9.64,1.24,.35]:[-9.3,1.50,.95],v?71:58);guion.lanza(X.mesa.partida(),'domino');conchi.baja(0);conchi.baja(1);if(v){s.ya=[-10.4,.10];ramon.u=-10.9;ramon.v=-1.1}s.va=v?[-10.02,-.10]:[-10.85,2.72];ramon.va(...v?[-10.9,-1.1]:[-10.55,-.25],H+.35);ramon.mirar=()=>[conchi.u,1.4,conchi.v];conchi.u=-8.98;conchi.v=.60;conchi.G=conchi.g=-H;yield .35
  conchi.q.lado=-.05;yield .14;conchi.q.lado=.20;conchi.q.cadera=.3;yield .10;son('bar:atasco',[-9.2,1,0],{fuerza:.8});M.golpe(.012);conchi.q.lado=0;conchi.q.cadera=0;yield* sube(0,1,.50,true);yield .15
  // Y la última, desde la plaza: el letrero entero, el bar abierto y las dos delante.
  if(v){cam([-20.0,1.70,.95],[-9.3,2.16,.95],61);ramon.u=-10.55;ramon.v=-.25;s.va=[-10.75,1.95]}
  conchi.va(-8.98,2.72,-H);yield()=>conchi.llego;conchi.q.lado=.05;yield .12;conchi.q.lado=-.20;yield .10;son('bar:atasco',[-9.2,1,3.3],{fuerza:.8});M.golpe(.012);conchi.q.lado=0;yield* sube(2,1,.46,true)
  // Cinco: con tanto golpe, los taburetes saltan de la barra. Toc, toc, toc…
  cam(v?[-5.7,1.55,4.5]:[-5.55,1.22,3.95],v?[-4.1,.85,.2]:[-4.12,.74,-.3],v?64:50);ramon.r.visible=false;let n=0;for(const t of tab){guion.lanza(salta(t,n===6),'abrir-'+t.i);n++;yield n<6?.15:.02}
  // …y al último, que se quedaba bailando, lo calma un dedo.
  yield .50;cam(v?[-6.0,1.48,1.45]:[-5.75,1.35,1.45],v?[-4.35,1.12,3.0]:[-4.35,1.12,3.0],v?62:48);dentro();ramon.silla=null;ramon.sentado=0;X.gente.diario.visible=false;ramon.u=-4.60;ramon.v=3.30;ramon.g=ramon.G=2.45;ramon.mirando=true;ramon.mirar=()=>[-4.14,.9,2.75];yield .30
  ramon.lleva(0,[-4.24,.885,2.86],'dedo',{dur:.22});yield .55;ramon.mirar=()=>[-5.35,1.3,1.85];ramon.di('Quiet.',{dur:1});yield pausa(.95)
  // Seis: los tubos, la cafetera, la tele… y ella con los brazos abiertos.
  cam(v?[-8.35,1.56,.22]:[-9.1,1.55,2.85],v?[-3.0,1.30,1.50]:[-3.0,1.12,1.2],v?62:46);X.gente.agarra();dentro();guion.lanza(X.mesa.partida(),'domino');X.gente.R.baja=1;s.va=v?[-6.05,1.30]:[-7.4,1.62];s.ya=v?[-9.0,1.55]:[-10.1,1.65];conchi.u=X.gente.CASA[0];conchi.v=1.15;conchi.g=conchi.G=-H;yield .35
  son('bar:tubo',[-6.3,3,.3]);guion.lanza(tubos(),'abrir-tubos');yield .75;o.gira=1;son('bar:cafe',[-1.5,1.2,-.1],{fuerza:.8});X.humo=1;X.tele.pon('nieve');son('sintoniza',X.TELE,{});yield .55;X.tele.pon('anuncio')
  conchi.mirar=()=>X.yo&&[X.yo[0],X.yo[1]+1.1,X.yo[2]];conchi.gesto('viva',2.4);conchi.cara.risa=.6;conchi.di('¡YA ABRIMOS!',{dur:2.1,clase:'grito'});son('bar:grito',[-5,1.4,2],{fuerza:.8,tono:1.1});X.gente.R.baja=1;for(const q of [paco,julian])q.gesto('aplaude',1.8);X.motas([-2.9,1.5,.62],{n:26,color:['#ffffff','#ffe08a','#f0801e','#c62f27'],vel:1.3,sube:2.6,cae:3.2,dur:1.4,tam:.022,suave:0,forma:'trozo'});M.golpe(.012);yield pausa(2.2);X.humo=0;conchi.cara.risa=0;conchi.di(`Pasa, ${K.nombre()}. ¿Qué te pongo, cielo?`,{dur:2.2});yield pausa(2.1);if(s)s.fin=true}
 const suelta=()=>{if(vuelvo.suelto)return;vuelvo.suelto=true;vt=0;vuelvo.position.set(-9.45,2.5,1.75);X.suena('bar:papel',[-9.45,2.5,1.75],{fuerza:.7})}
 // Un taburete que cae: resbala, da la voltereta, aterriza y se queda girando.
 function* salta(t,ultimo){let a=0;yield dt=>{a+=dt/.40;const u=min(1,a);t.vuelco=PI*(1-suave(u));t.du=.54*(1-u);t.y=mez(1.124,SUELO,u*u)+.17*4*u*(1-u);t.sucio=true;return u>=1}
  t.vuelco=0;t.y=SUELO;t.w=(t.i%2?1:-1)*(7+4*random());son('bar:cae',[t.u,.2,t.v],{tono:.92+.03*t.i,fuerza:.9});M.golpe(.007);polvo([t.u,SUELO+.03,t.v],7,{ancho:.25,dur:.7,tam:.03});a=0
  yield dt=>{a+=dt;const f=exp(-(ultimo?.9:5)*a);t.y=SUELO+(a<.2?.045*4*(a/.2)*(1-a/.2):0);t.lado=(ultimo?.20:.10)*f*sin(a*(ultimo?8.5:19));t.sucio=true;return a>(ultimo?.72:.7)};if(ultimo){let k=t.lado;yield dt=>{k*=exp(-16*dt);t.lado=k;t.sucio=true;return abs(k)<.004}}t.lado=0;t.y=SUELO;t.sucio=true}
 function* tubos(){for(const k of [.5,0,.7,.1,.0,.9,.2,1]){luces.uTubos.value=k;yield .05+.07*random()}let a=0;yield dt=>{a+=dt/.9;luces.uCalor.value=min(1,a);return a>=1};luces.uTubos.value=luces.uCalor.value=1}
 const motor={cine:true,escena:null,despeja:0,roza:99,con:()=>false,
  avanzar(dt){const q=s;if(!q)return 'idle';q.t+=dt;let quieto=true
   if(q.ya){const [x,z]=enBar(...q.ya);K.p.x=x;K.p.z=z;K.p.y=M.suelo(x,z);q.ya=null}
   if(q.va)quieto=yo.anda(q.va[0],q.va[1],dt,1.9);if(quieto){yo.gira(H,dt);K.p.y+=(M.suelo(K.p.x,K.p.z)-K.p.y)*(1-exp(-14*dt))}
   // Las manos, bajo el canto de la persiana; el cuerpo sube con ella.
   const y=max(SUELO,ALTO*P[1].ab)+.02;if(q.agarra&&quieto){for(const m of [0,1])if(!yo.H[m].K)yo.lleva(m,()=>[-9.31,max(SUELO,ALTO*P[1].ab)+.02,2.22+(m?-.17:.17)],'bajo',{dur:.25});const g=max(0,min(1,(1.02-y)/.75));yo.Q.agacha=min(1,g+.25*(q.baja||0));yo.Q.inclina=.42*g+.10*(q.baja||0);yo.D.aprieta=q.fuerza?1:.15;yo.D.ceja=q.fuerza?-.4:.3;yo.vista=[-9.3,y+.3,1.8]}
   else{yo.bajaTodo();yo.Q.agacha=yo.Q.inclina=0;yo.D.aprieta=0;yo.D.contenta=.5;yo.vista=quieto?[-9.2,1.5,1.4]:null}
   yo.tick(dt);return 'idle'},
  encuadrar(a,dt){if(s?.cam)X.ojo(s.cam[0],s.cam[1],{fov:s.cam[2],dt,k:s.cam[3]})},
  cerrar(){
   if(!o.activa)return;o.activa=false;o.manda=false;o.letrero=false;s=null;guion.corta();yo.limpia();esc.cerrar();K.lente();X.humo=0
   // Se salga como se salga, queda abierto: ya no se vuelve a cerrar nunca.
   X.B.a=1;for(const p of P){p.ab=1;p.golpe=0}dentro();suelta();X.mudo=false;X.coloca(true);X.rutinas(true);K.save();const [u,v]=X.desdeBar(K.p.x,K.p.z);if(abs(u+9.3)<.45){const [x,z]=enBar(-9.95,v);K.p.x=x;K.p.z=z}K.p.y=M.suelo(K.p.x,K.p.z);K.rumbo=X.rumboBar(H);K.guinada=X.rumboBar(H)},
  tecla:e=>esc.tecla(e)}
 return o
}
