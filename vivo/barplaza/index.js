// El bar de la plaza por dentro: quién lo lleva, qué suena, qué se mueve y qué se puede hacer.
// El edificio está en barplaza.js; aquí solo hay vida. Todo se enciende al acercarse y se recoge al irse.
import * as T from 'three'
import {crearCosas,ASIENTO} from './cosas.js'
import {crearTele,crearPizarra} from './tele.js'
import {crearGuiones} from './guiones.js'
import {crearGente} from './gente.js'
import {crearMesa} from './mesa.js'
import {crearAbrir} from './abrir.js'
import {crearBarra} from './barra.js'
import {crearDomino} from './domino.js'
import {crearRincon} from './rincon.js'
import {crearGorrion} from './gorrion.js'
import {crearPelota} from './pelota.js'
import {elige,leerBar} from './memoria.js'
import {musica} from '../sonidos.js'
import {luces} from '../../barplaza-obra.js'
import {BP,enBar,desdeBar,rumboBar,SUELO,barra} from '../../barplaza-planta.js'
const {min,max,abs,exp,hypot,random,sin,PI}=Math
// Lo que se oye en un bar aunque nadie haga nada delante: qué, dónde y con cuánta fuerza.
const TRAJIN=[['bar:vaso',[-2.9,1.0,-1.4],.8],['bar:plato',[-3.1,1.1,.6],.8],['bar:hielos',[-3.2,1.2,.3],.7],['bar:cafe',[-1.5,1.1,-.3],.7],['bar:ficha',[-6.75,.9,4.9],.9],['bar:cucharilla',[-3.6,1.15,2.7],1],['bar:fondito',[-5,1.2,0],.9],['bar:cucharilla',[-6.8,.9,4.7],.8],['bar:remueve',[-6.75,.9,4.9],.6],['bar:vaporiza',[-1.5,1.1,-.3],.6]]
// La radio de la cocina: cuatro frases que se van turnando, siempre bajitas.
const DISCO=[
 {aire:'rumba',ritmo:104,timbre:'guitarra',acordes:'Am G F E',melodia:'E5 .5, E5 .5, D5 .5, C5 .5, D5 1, B4 1, C5 .5, C5 .5, B4 .5, A4 .5, G#4 1, E4 1, A4 .5, B4 .5, C5 .5, D5 .5, C5 1, A4 1, B4 .5, A4 .5, G#4 .5, B4 .5, E4 2'},
 {aire:'rumba',ritmo:104,timbre:'acordeon',acordes:'Am Dm E7 Am',melodia:'A4 .5, C5 .5, E5 1, E5 .5, D5 .5, C5 1, D5 .5, F5 .5, A5 1, G5 .5, F5 .5, D5 1, E5 .5, D5 .5, B4 1, G#4 .5, B4 .5, D5 1, C5 .5, B4 .5, A4 3'},
 {aire:'swing',ritmo:112,timbre:'trompetilla',acordes:'C Am Dm G7',melodia:'- .5, G4 .5, C5 1, E5 .5, D5 .5, C5 1, - .5, A4 .5, C5 1, B4 .5, A4 .5, G4 1, - .5, A4 .5, D5 1, F5 .5, E5 .5, D5 1, B4 1.5, G4 .5, C5 2'},
 {aire:'habanera',ritmo:92,timbre:'marimba',acordes:'F C G7 C',melodia:'A4 1.5, C5 .5, F5 1, E5 1, G5 1.5, E5 .5, C5 2, B4 1.5, D5 .5, F5 1, D5 1, E5 1, D5 1, C5 2'}]
DISCO.forEach((q,i)=>musica('barplaza'+i,q))
export function crearLocal(K,M){
 let nl=0
 const bar=K.scene.userData.barplaza,cosas=crearCosas(bar),tele=crearTele(bar,cosas),pizarra=crearPizarra(bar,cosas),guion=crearGuiones()
 const X={K,M,T,bar,cosas,tele,pizarra,guion,luces,t:0,yo:null,lejos:99,mudo:false,ritmo:1,humo:0,abierto:false,TELE:[-1.95,2.28,5.86],enBar,desdeBar,rumboBar,ASIENTO,
  // Lo que el bar recuerda. Siempre la misma ficha, aunque la partida sea vieja.
  get B(){const p=K.partida;if(!p.barPlaza||typeof p.barPlaza!=='object')p.barPlaza=leerBar(p.barPlaza);return p.barPlaza},
  suena(id,q,o={}){if(q){const [x,z]=enBar(q[0],q[2]);return M.sonar(id,{x,z,y:q[1],...o})}M.sonar(id,o)},
  dura(id,q,o={}){const [x,z]=enBar(q[0],q[2]);return M.suena(id,{x,z,y:q[1],...o})},
  W:(q,v=new T.Vector3())=>{const [x,z]=enBar(q[0],q[2]);return v.set(x,q[1],z)},
  motas(q,o){const [x,z]=enBar(q[0],q[2]);M.motas({x,y:q[1],z},o)},
  // Dentro de un rato, si para entonces se sigue en la barra.
  luego(s,f){guion.lanza((function*(){yield s;f()})(),'servir-l'+(nl=(nl+1)%60))},
  // Lo mismo, pero de la mesa del dominó.
  luego2(s,f){guion.lanza((function*(){yield s;f()})(),'fichas-l'+(nl=(nl+1)%60))},
  // Algo que se desliza por la barra o por la mesa hasta su sitio.
  desliza(m,[u,y,v],dur=.4,al){const a=m.position.clone();return M.anima(dur,k=>{const f=1-(1-k)**2;m.position.set(a.x+(u-a.x)*f,a.y+(y-a.y)*f,a.z+(v-a.z)*f)},al)},
  ojo(o,m,q){M.camara(X.W(o).toArray(),X.W(m).toArray(),q)}}
 X.gente=crearGente(X);X.mesa=crearMesa(X);X.abrir=crearAbrir(X);X.barra=crearBarra(X);X.domino=crearDomino(X);X.rincon=crearRincon(X);X.gorrion=crearGorrion(X);X.pelota=crearPelota(X)
 const {conchi,ramon,paco,julian,todos}=X.gente,O={luz:0,tubos:0,son:null,cancion:0,sig:2,fondo:1,tele:6,partidos:0,guino:0,letras:1,humo:0,mur:null,mu:0,murT:0}
 let viva=false,puesto=false
 // Cómo está todo cuando ya está abierto (o cuando aún no). De golpe: al cargar y al saltarse la escena.
 function coloca(si){
  X.abierto=si;for(const p of cosas.P){p.ab=si?1:0;p.tiembla=p.golpe=0}if(!si)cosas.P[1].ab=X.abrir.RENDIJA;X.abrir.muros(!si);cosas.sucia();O.tubos=O.luz=si?1:0;luces.uTubos.value=si?1:0;luces.uCalor.value=si?1:0
  if(si)tele.programa==='apagada'&&tele.pon('anuncio');else tele.limpia();X.abrir.coloca(si);cosas.van.w=si?4.6:0;cosas.gran.w=si?1:0;pinta()}
 const pinta=(b=0,v=X.B.v)=>{pizarra.pinta(v>=7?v:7,v>=7?K.nombre():'el Rubén',b)}
 function rutinas(si){guion.corta();X.humo=0;X.gente.limpia();X.mesa.para();if(!X.abierto)X.abrir.fuera();else if(si){guion.lanza(X.gente.turno(),'conchi');guion.lanza(X.gente.lectura(),'ramon');guion.lanza(X.mesa.partida(),'domino')}}
 // ── La luz del local: la plaza que entra por los huecos, los tubos y la barra encendida ──
 function luz(dt){
  const d=K.dia,n=K.oscuro,quiere=X.abierto?1:X.abrir.luz;O.luz+=(quiere-O.luz)*(1-exp(-4*dt));luces.uDia.value=max(.05,(1-.58*d)*(1-.90*n));luces.uNoche.value=max(.55*d,n);luces.uSolB.value.set(1.05+.12*d-.55*n,.98-.12*d-.42*n,.86-.34*d-.12*n)
  // Sin abrir, los tubos apagados; pero la barra está encendida, que por debajo de la persiana se ve luz.
  if(!X.abrir.manda){luces.uTubos.value=O.luz;luces.uCalor.value=max(O.luz,X.abierto?0:.85)}letrero(dt)}
 // Las bombillas del letrero: abierto, la luz corre de la B a la R; sin abrir, chispea, que lo están probando.
 function letrero(dt){
  const q=luces.uLetras.value,si=X.abierto||X.abrir.letrero||K.prefs.quieto;if(!K.prefs.quieto)q.y=(q.y+dt*.50)%1
  if((O.guino-=dt)<0){const da=random()<.5;O.guino=si?.3:da?.5+1.4*random():.05+.13*random();O.letras=si||da?1:.10}q.x+=((si?1:O.letras)-q.x)*(1-exp(-(si?7:26)*dt))}
 // La chimenea de la plancha: un hilo de humo que asoma por encima del tejado.
 function humo(dt){if(!X.abierto||(O.humo-=dt)>0)return;O.humo=.42;X.motas([3.4,6.0,-3.4],{n:2,color:['#f1eee6','#dcd8ce'],vel:.10,sube:.62,cae:-.04,roza:.5,dur:3.4,tam:.17,crece:3.4,alfa:.34,ancho:.06})}
 // ── Lo que se oye: la radio, los platos y la tele ──
 // Desde la plaza y desde el parque llega el rumor, sin agudos; con la persiana echada, sordo. `k` es lo cerca que está el bar.
 const llegada=()=>exp(-X.lejos/11)*max(0,min(1,(36-X.lejos)/6))*(X.abierto?1:.7)
 X.llega=(id,q,o={})=>{const [x,z]=enBar(q[0],q[2]),s=M.oido({x,z,y:q[1]}),k=llegada();return M.suena(id,{pan:s.pan,agudos:X.abierto?1500+12000*k*k:950,...o,fuerza:(o.fuerza??1)*max(s.vol,.5*k)})}
 // Voces bajas que no se acaban nunca: cada tramo entra mientras se va el anterior, y se acercan o se alejan contigo.
 function murmullo(dt){
  const k=K.panel?0:llegada()*(X.mudo?.45:1)*(X.barra.s?.75:1);if((O.mu-=dt)<0&&k>.02){O.mu=2.55;const [x,z]=enBar(max(-9.4,min(-5,X.uv[0]+3)),max(-4,min(4,X.uv[1])));O.antes=O.mur;O.mur=M.suena('bar:murmullo',{pan:M.oido({x,z,y:1.2}).pan*.6,tono:.92+.16*random(),vol:k,agudos:X.abierto?900+7000*k:620,fuerza:1})}
  if((O.murT-=dt)<0){O.murT=.2;for(const m of [O.mur,O.antes])m?.pon(k,X.abierto?900+7000*k:620,.18)}}
 function trajin(dt){
  if((O.fondo-=dt)>0)return;const k=llegada();O.fondo=(X.abierto?1.5:2.6)+2.2*random();if(k<.03||K.panel||X.mudo&&X.abierto)return
  // Quien está dentro ya oye lo que hace Conchi: para dentro, solo lo pequeño.
  const [id,q,f]=TRAJIN[X.lejos<2?[0,5,6,7,1][random()*5|0]:random()*TRAJIN.length|0];if(id==='bar:cafe'&&X.humo)return;X.llega(id,q,{fuerza:f*(X.lejos<2?.45:.8),tono:.92+.2*random()})}
 function sonido(dt){
  const oye=X.abierto&&X.lejos<13&&!K.panel;if((O.sig-=dt)<0&&oye){O.sig=60/DISCO[O.cancion].ritmo*16+.05;O.son=X.dura('musica-barplaza'+O.cancion,[-1.6,1.3,3.0],{fuerza:X.mudo?.10:.22});O.cancion=(O.cancion+(random()<.25?2:1))%DISCO.length}
  else if(!oye&&O.son){O.son.corta?.();O.son=null;O.sig=.6}
  murmullo(dt);trajin(dt)}
 // La tele va sola: anuncio, partido… y a los pocos segundos, todo el bar de pie.
 function television(dt){
  if(!X.abierto||X.tv?.manda||X.juegan)return;if((O.tele-=dt)>0)return
  if(tele.programa==='futbol'){if(tele.t<9.2)return;O.partidos++;if(O.partidos%3===0){tele.pon('ballena');O.tele=13}else{tele.pon('anuncio');O.tele=X.lejos<9?9+7*random():22+16*random()}}
  // También se canta para la plaza: el gol se oye desde los columpios.
  else if(viva&&X.lejos<26){tele.pon('futbol',{fin:O.partidos%3===1?'uy':'gol'});O.tele=0;guion.lanza(partidazo(tele),'tele')}else O.tele=3}
 function* partidazo(){
  const gol=O.partidos%3!==1,q=X.TELE,van=()=>todos.filter(o=>o!==conchi||!X.ocupa);X.llega('radioFutbol',q,{fuerza:.55});yield 2.4;X.llega('radioFutbol',q,{fuerza:.7,tono:1.05});for(const o of van()){o.antesMira=o.mirar;o.mirando=true;o.mirar=q}X.gente.R.fijo=1;yield gol?2.6:2.0
  // Los que miran se van levantando sin darse cuenta.
  for(const o of [paco,julian])o.q.tx=.18;yield .82
  if(gol){X.llega('radioGol',q,{fuerza:.6});X.llega('bar:grito',[-5.5,1.4,3.5]);X.gol?.();X.mesa.golpe(1.3);X.suena('bar:remueve',[-6.75,.9,4.9],{fuerza:1});for(const o of [paco,julian]){o.q.tx=0;o.q.salto=.05;o.cara.risa=.9;o.cara.contenta=1;o.gesto('viva',2.4)}ramon.q.ty=.1;ramon.cara.risa=.7;if(!X.mudo)elige([paco,julian,conchi]).di(elige(['¡GOOOOL!','¡Toma, toma y toma!','¡Golazo!']),{dur:2,clase:'grito'});if(!guion.hay('servir')&&!X.ocupa){conchi.gesto('viva',2.2)}if(X.lejos<7)M.golpe(.010);yield 2.6}
  else{X.llega('bar:oy',[-5.5,1.4,3.5]);for(const o of [paco,julian,ramon]){o.q.tx=-.06;o.cara.aprieta=.8;o.cara.tuerce=.6}if(!X.mudo)elige([paco,julian,ramon]).di(elige(['¡Uyyyyy!','¡Al palo! ¡Al palo!','Això ho marca la meva néta.']),{dur:1.9});yield 1.9}
  for(const o of van()){o.q.tx=0;o.q.ty=0;o.q.salto=0;o.cara.risa=0;o.cara.contenta=.35;o.cara.aprieta=o.cara.tuerce=0;if(o.mirando)o.mirar=o===ramon?null:o.antesMira;o.mirando=false}X.gente.R.fijo=0;yield 1.2}
 // Quien se sienta fuera acaba oyendo lo de siempre.
 let fuera=false,avisos=0
 function terraza(){const si=K.activo?.terraza!=null;if(si!==fuera){fuera=si;if(si&&X.abierto&&(!avisos++||random()<.4))guion.lanza((function*(){yield 1.5;if(fuera&&!X.mudo){conchi.mirar=()=>[X.uv[0],1.2,X.uv[1]];conchi.di(elige(['¡En terraza se pide en la barra, corazón!','¡Que estoy yo sola para todo!','¡Ahora salgo! …O no. Mejor entra tú.']),{dur:2.6,ya:true});yield 2.4;conchi.mirar=null}})(),'terraza')}}
 function tick(dt){
  X.t+=dt;const [u,v]=desdeBar(K.p.x,K.p.z);X.uv=[u,v];X.lejos=hypot(max(0,abs(u+5.3)-4.2),max(0,abs(v)-6.8));X.yo=X.lejos<9?[u,K.p.y,v]:null
  if(!puesto){puesto=true;coloca(X.B.a===1)}
  // Quien aparece dentro (una partida guardada, un salto) se lo encuentra abierto.
  if(!X.abierto&&!X.abrir.activa&&u>-9.4&&u<-1&&abs(v)<6.8){X.B.a=1;coloca(true)}
  const cerca=bar.cerca&&bar.distancia<34;cosas.I.visible=cerca&&bar.asoma
  if(cerca!==viva){viva=cerca;if(!cerca)X.barra.vj.bigote.visible=false;rutinas(cerca&&X.abierto)}
  luz(dt);cosas.persianas(dt);X.abrir.tick(dt);if(!cerca){if(O.son||O.mur){sonido(dt);if(O.mur&&X.lejos>36){O.mur.corta();O.antes?.corta();O.mur=O.antes=null}}return}
  guion.tick(dt,X.ritmo);cosas.gira(dt,X.abrir.manda?X.abrir.gira:O.luz);cosas.ponTaburetes(dt);X.gente.tick(dt,K.camera,X.ritmo);X.mesa.pinta(dt);X.barra.tick(dt);X.domino.tick(dt);X.rincon.tick(dt);X.gorrion.tick(dt);X.pelota.tick(dt);terraza();television(dt);sonido(dt);humo(dt)
  tele.tick(dt,K.camera.position.distanceTo(tele.malla.getWorldPosition(v0))<14)}
 const v0=new T.Vector3()
 // La puerta no existe mientras no la haya: el letrero «Entrar» espera a que suban las persianas.
 for(const e of K.events)if(e.puerta?.nombre==='El bar de la plaza'){const antes=e.permite;e.permite=(...q)=>X.abierto&&(!antes||antes(...q))}
 // Otra partida: cada cosa a su sitio, y abierto o cerrado según lo que recuerde.
 function limpiar(){X.barra.limpia();X.domino.limpia();X.abrir.limpia();X.rincon.limpia();X.gorrion.limpia();X.pelota.limpia();guion.corta();X.gente.limpia();X.mesa.limpia();for(const n of ['son','mur','antes']){O[n]?.corta?.();O[n]=null}O.sig=2;O.mu=0;O.tele=6;O.partidos=0;X.humo=0;X.mudo=false;X.ocupa=X.juegan=false;X.ritmo=1;puesto=false;viva=false;for(const t of cosas.tab){t.w=0;t.du=0}}
 Object.assign(X,{tick,limpiar,coloca,rutinas,pinta,O});Object.defineProperty(X,'viva',{get:()=>viva})
 return X
}
