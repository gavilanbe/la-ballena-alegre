// El ping-pong del patio: la pala va donde la llevas y pega como la mueves.
// Aquí se junta todo: el partido (partido.js), los cuerpos (postura.js), las piezas y el marcador.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {crearPartido,delPlano,CA,SA,Y0,PLANO} from './partido.js'
import {RIVALES} from './rivales.js'
import {R,SUP,L,W} from './pelota.js'
import {puesto,DE_PIE} from './mesas.js'
import {crearPalista} from './postura.js'
import {hacerPala,hacerRed,hacerEstela,hacerChispas} from './piezas.js'
import {crearMarcador} from './marcador.js'
import {olvidaCaras} from '../tanteo.js'
const {min,max,abs,hypot,sin,cos,PI,atan2,exp}=Math
const lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
// Mientras se elige, quien va a jugar espera al lado de la mesa, de cuerpo entero.
const ESPERA=[2.40,1.06]
const SALUDOS=[
 [[0,.34,.92,.30,0],[.30,.34,1.02,.30,0],[.50,.34,.90,.30,0],[.70,.34,1.02,.30,0],[.90,.34,.90,.30,0],[1.6,.36,.92,.27,0]],
 [[0,.26,1.16,.26,0],[.34,.24,1.20,.24,0],[.52,.46,.74,.16,0],[.86,.30,1.14,-.06,1],[1.02,.46,.76,.02,1],[1.6,.38,.80,.24,0]],
 [[0,.22,1.05,.34,0],[.42,.06,1.40,.30,0],[.55,.06,1.42,.30,0],[.68,.52,.82,.10,0],[1.0,.46,.80,.12,0],[1.6,.38,.80,.26,0]],
 [[0,.30,.84,.42,0],[.22,.48,1.0,.02,0],[.44,.30,.86,-.16,1],[.64,.50,1.0,.12,1],[.86,.28,.84,.44,0],[1.06,.50,1.02,.02,0],[1.6,.38,.80,.26,0]],
 [[0,.36,.62,.18,1],[.40,.30,.98,.02,1],[.86,.30,.98,.02,1],[1.10,.34,.70,.22,1],[1.6,.38,.78,.25,0]]]
// Cómo arma y cómo sigue el brazo quien está enfrente, según lo que vaya a hacer: [atrás, arriba, hacia su derecha].
const ARMA={tiro:[[.30,-.16,.12],[-.28,.26,-.24]],cortada:[[.22,.23,.05],[-.30,-.12,-.05]],remate:[[.24,.36,.12],[-.44,-.36,-.28]],globo:[[.18,-.27,.04],[-.14,.36,-.06]],fallo:[[.30,-.16,.12],[-.28,.26,-.24]]}
export function crearPong(K,M,{V,guardar,cromos,alGanar}){
 const s=crearPartido(),pyo=crearPalista(),pel=crearPalista(),pun={x:.12,y:-.10,teclas:false,k:40,mueve:-1}
 let g=null,esc=null,ui=null,mesa=null,ys=0,modo='',t=0,cual=0,b=null,ganado=-1,publico=[],peso=[1,1],suelta=0,camV=0,foco=0,dicho=0,aprende=0,fin=null,planoAhora='',liga=false
 const blEl={u:0,y:1,v:0,sa:0,sv:0,rev:0},hit={u:0,y:1,v:0,tipo:'tiro',rev:0,t:9},pelotaEn={x:0,y:1,z:0},v3=new T.Vector3(),v4=new T.Vector3(),rayo=new T.Raycaster(),plano=new T.Plane()
 const nivel=()=>min(RIVALES.length,V.pong.nivel||0),mundo=(u,v)=>mesa.mundo(u,v),son=(id,o={})=>{const [x,z]=mundo(o.u??s.b.u,o.v??s.b.v);M.sonar(id,{fuerza:1,...o,x,z,y:1})}
 // ── Montar las cosas, una vez ──
 function montar(){
  const G=new T.Group();G.name='Ping-pong';K.scene.add(G)
  const pelota=new T.Mesh(new T.SphereGeometry(R*1.22,22,16),new T.MeshStandardMaterial({color:'#ff9a24',emissive:'#7a3200',emissiveIntensity:.55,roughness:.42})),borde=new T.Mesh(new T.SphereGeometry(R*1.48,18,12),new T.MeshBasicMaterial({color:'#3a1c08',side:T.BackSide,transparent:true,opacity:.62,depthWrite:false}));pelota.castShadow=true;pelota.add(borde)
  const liso=(geo,c,o)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}))
  const sombra=liso(new T.CircleGeometry(R*1.5,22).rotateX(-PI/2),'#0b1a2c',.5),aro=liso(new T.RingGeometry(.104,.122,46),'#fffbe6',.9);aro.renderOrder=7;aro.material.depthTest=false
  const red=hacerRed(),estela=hacerEstela(),chispas=hacerChispas(),sueltas=new T.InstancedMesh(new T.SphereGeometry(R*1.12,14,10),pelota.material,6);sueltas.count=0;sueltas.frustumCulled=false;sueltas.castShadow=true
  G.add(pelota,sombra,aro,red.grupo,estela.m,chispas.m,...chispas.aros,sueltas);const mia=hacerPala('#df3327');mia.scale.setScalar(1.04)
  g={G,pelota,sombra,aro,red,estela,chispas,sueltas,mia,palas:RIVALES.map(r=>hacerPala(r.color))}
  esc=crearEscena(K,{clase:'jPong',salir:()=>K.soltar()});ui=crearMarcador(K,M,esc.el,{elegir,jugar});ui.boton.onclick=e=>{e.stopPropagation();jugar()}
  for(const x of [ui.boton,ui.el.querySelector('.escalera')])x.onpointerdown=e=>e.stopPropagation()
 }
 // ── Abrir y cerrar ──
 function entrar(m){
  if(!g)montar();mesa=puesto(m);const [x,z]=mundo(-DE_PIE,0);ys=M.suelo(x,z)
  g.G.position.set(mesa.X,0,mesa.Z);g.G.rotation.y=-mesa.a;g.G.visible=true;s.sueltas.length=0;pyo.suelta();pel.suelta()
  K.montarse(false);K.motor(motor,'Ping-pong');esc.abrir({pulsa,mueve,tecla});K.p.set(x,ys,z);K.rumbo=mesa.rumbo;M.desdeAqui()
  K.player.limbs[0].wrist.add(g.mia);g.mia.visible=true;K.player.atril.director.guion=pyo.guion
  pun.x=.12;pun.y=-.10;aprende=V.pong.saques?9:0;olvidaCaras();ui.encarga('yo');aLaEscalera(min(nivel(),RIVALES.length-1))
 }
 function aLaEscalera(i,recien=-1){modo='escalera';t=0;s.fase='quieto';s.muerta=true;s.viva=false;ui.escalera(nivel(),i,recien);ui.ver('escalera');traer(i)}
 function elegir(i){if(modo!=='escalera'||i===cual&&b)return;ui.marca(i);M.sonar('cromo',{tono:1.1});traer(i)}
 function despide(){if(!b)return;const q=b;b=null;M.plan('pong').ocupa=false;g.palas[cual].removeFromParent();q.actor.director.guion=null;M.devolver(M.plan('pong'),[q.i]);if(M.plan('pong').plan.de===q.i)q.orden=null}
 // Quien toque viene andando hasta su lado de la mesa.
 function traer(i){
  if(b&&cual===i){b.actor.director.guion=null;return espera(i)}
  despide();cual=i;const r=RIVALES[i];b=K.gente[r.i];M.plan('pong').ocupa=M.plan('pong').plan.de===r.i;M.tomar(M.plan('pong'),[r.i]);g.palas[i].scale.setScalar(1.04);b.actor.manos[0].add(g.palas[i])
  const [x,z]=mundo(...ESPERA);ui.encarga(r.i);if(M.dist({x,z},b.p)>6){let de=[x,z];for(const [u,v] of [[2.9,3.3],[3.5,-.6],[3.3,-1.2],[2.4,-1.4]]){const q=mundo(u,v);v3.set(q[0],0,q[1]);if(!M.choca(v3,ys+.3,.26)&&abs(M.suelo(...q)-ys)<.25){de=q;break}}M.plantar(r.i,de[0],de[1],{rumbo:mesa.rumbo+PI})}
  espera(i)
 }
 function espera(i){
  const r=RIVALES[i],[x,z]=mundo(...ESPERA);M.mandar(r.i,{ruta:[[x,z]],v:2.7,manosLibres:true,atraviesa:true,al:q=>{Object.assign(q.orden,{ruta:null,rumbo:mesa.rumbo+PI-.10,espera:true,mira:undefined,manosLibres:true});if(modo==='escalera')M.gesto(q.i,['botes','reverencia','fuerza','jarras','puno'][i],2.2)}})
 }
 function jugar(){
  if(modo!=='escalera')return;const r=RIVALES[cual],[x,z]=mundo(DE_PIE,0);if(M.dist({x,z},b.p)>.7)M.plantar(r.i,x,z,{rumbo:mesa.rumbo+PI,manosLibres:true})
  M.mandar(r.i,{ruta:null,manosLibres:true,conduce:conducir});b.actor.director.guion=pel.guion;b.actor.director.deja();pel.suelta()
  s.empezar(r,V.pong['d'+r.i]||0);s.alcance*=K.tactil?1.10:1;s.iman=K.tactil?.36:.24;ui.rival(r.i);ui.ver('entra');ui.tantos([0,0],0);modo='entra';t=0;ganado=-1;fin=null;camV=0;g.estela.limpia();M.dice(r.i,r.entra);M.sonar('palote');if(!publico.length)animar()
 }
 // Los que andan cerca se acercan a mirar.
 function animar(){
  const sitios=[[.55,-1.80],[2.75,-1.80],[.10,2.15]],lista=K.gente.filter(q=>!q.wet&&!RIVALES.some(r=>r.i===q.i)&&M.libre(q.i)&&M.dist(q.p)<44).sort((a,c)=>M.dist(a.p)-M.dist(c.p)).slice(0,3)
  publico=lista.map((q,i)=>{const [u,v]=sitios[i],[x,z]=mundo(u,v);M.tomar(M.plan('pong'),[q.i]);M.ir(q.i,x,z,{v:2.0,mira:null,al:o=>Object.assign(o.orden,{ruta:null,rumbo:mesa.rumbo+(v<0?-PI/2:PI/2),mira:pelotaEn,fijo:true,espera:true})});return q.i})
 }
 function cerrar(){
  if(!g||!modo)return;modo=planoAhora='';esc.cerrar();ui.ver('');s.fase='quieto';s.viva=false;despide();const van=publico;publico=[];M.luego(liga?11:.2,()=>{if(!modo)M.devolver(M.plan('pong'),van)});liga=false;g.mia.removeFromParent();K.player.atril.director.guion=null;fin?.quita?.();fin=null
  g.pelota.visible=g.sombra.visible=g.aro.visible=false;g.estela.limpia();K.lente();guardar()
 }
 // ── Lo que hace quien juega ──
 function pulsa(p){pun.teclas=false;if(p.tactil){pun.x0=p.x;pun.y0=p.y}else apunta(p);accion()}
 function apunta(p){pun.x=p.x;pun.y=p.y}
 // Con el dedo se arrastra desde cualquier sitio, como en un panel: así la mano no tapa la pala.
 function mueve(p){pun.teclas=false;if(!p.tactil){apunta(p);return}if(!p.abajo)return;const k=K.camera.aspect<1?1.25:1.5;pun.x=lim(pun.x+(p.x-pun.x0)*k,-1,1);pun.y=lim(pun.y+(p.y-pun.y0)*k*1.1,-.95,.8);pun.x0=p.x;pun.y0=p.y}
 function accion(){
  if(fin)return fin.toca();if(modo==='juego'){if(s.fase==='saque'){if(s.lanza()){son('zas',{tono:1.5,fuerza:.4})}}else if(s.fase==='punto')s.saltar()}else if(modo==='entra'&&t>.4)t=max(t,1.6);else if(modo==='fin'&&t>.8)t=9}
 function tecla(c){
  const pega=['Space','Enter','KeyE'].includes(c)
  if(fin){if(pega)fin.toca();return}
  if(modo==='escalera'){if(pega)jugar();else if(c==='ArrowLeft'||c==='KeyA')elegir(max(0,cual-1));else if((c==='ArrowRight'||c==='KeyD')&&cual<min(nivel(),RIVALES.length-1))elegir(cual+1);return}
  if(/Arrow|Key[WASD]/.test(c)){pun.teclas=true;pun.mueve=s.reloj}
  if(pega){pun.teclas=true;if(s.fase==='juego'||s.fase==='lanzada'){const k=esc.teclas,x=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),corta=k.ArrowDown||k.KeyS;s.arma(corta?-2.2:3.1,x*(corta?1.4:2.7))}else accion()}
 }
 // Del ratón al plano de la pala: el rayo de la cámara dice dónde.
 const manda={a:0,v:.3,k:40}
 function mandar(dt){
  const k=esc.teclas
  if(pun.teclas){const x=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),c=s.yo.cruce,B=s.b;manda.v=lim(manda.v+x*2.7*dt,-1.3,1.3)
   let a=.04;if(s.fase==='lanzada'){const d=(B.u-s.u0)*SA+(B.y-Y0)*CA;a=d-.02;manda.v=hacia(manda.v,B.v,14,dt)}else if(c&&s.lado<0){a=c.a;if(!x&&pun.mueve>s.yo.cruce.desde)manda.v=hacia(manda.v,c.v,2.6,dt)}
   const A=s.yo.armado;if(A&&s.reloj-A.t<.16)a+=.16*Math.sign(A.sa);manda.a=hacia(manda.a,a,12,dt);manda.k=26;return}
  manda.k=40;const [x,z]=mundo(s.u0,0);plano.setFromNormalAndCoplanarPoint(v3.set(CA*mesa.c,-SA,CA*mesa.s),v4.set(x,Y0,z));rayo.setFromCamera({x:pun.x,y:pun.y},K.camera)
  if(rayo.ray.intersectPlane(plano,v3)){const [u,v]=mesa.mesa(v3.x,v3.z);manda.a=(u-s.u0)*SA+(v3.y-Y0)*CA;manda.v=v}}
 // ── Quien está enfrente, colocado en cada paso ──
 function conducir(q,dt){
  const e=s.el,p=e.pr,corta=p?.corta&&s.lado>0&&!s.muerta;e.u=hacia(e.u,corta?lim(p.u+.55,1.62,DE_PIE):DE_PIE,7,dt);const [x,z]=mundo(e.u,e.v);q.p.set(x,ys,z);q.yaw=mesa.rumbo+PI+lim(e.xv*-.06,-.2,.2);q.pose.action='idle';q.pose.lookYaw=q.pose.lookPitch=0;q.pose.sereno=true}
 function palaDeEnfrente(dt){
  const e=s.el,B=blEl,h=b.eyes||1.1,k={u:e.u-.38,y:ys+max(.92,h*.76)+.012*sin(K.t*5),v:e.v-.25};let r=16,rev=e.rev,sa=0
  const s1=e.rev?-1:1,mas=(o,[a,h,l],f)=>({u:o.u+a*f,y:o.y+h*f,v:o.v-l*s1*f})
  hit.t+=dt
  // Al presentarse, cada cual hace lo suyo con la pala: [segundo, delante, alto (de 0 a los ojos), a su derecha, revés].
  if(modo==='entra'){const l=SALUDOS[cual];let i=0;while(i<l.length-2&&l[i+1][0]<t)i++;const [t0,a,y,d,v]=l[i],[t1,A,Y,D,V]=l[i+1],w=suave((t-t0)/(t1-t0));Object.assign(k,{u:e.u-mez(a,A,w),y:ys+h*mez(y,Y,w),v:e.v-mez(d,D,w)});rev=mez(v,V,w);r=26;sa=(Y-y)/(t1-t0)*h*.8}
  if(s.fase==='saqueSuyo'){const q=s.t-.85,C={u:PLANO+.02,y:1.18,v:e.v-.10};rev=0;const at={u:C.u+.26,y:C.y-.06,v:C.v-.16},w=lim((q-.31)/.13,0,1)**2;Object.assign(k,{u:mez(at.u,C.u,w),y:mez(at.y,C.y,w),v:mez(at.v,C.v,w)});r=q>.30?90:14;sa=w*3}
  else if(s.lado>0&&!s.muerta&&e.plan&&e.pr){
   const d=e.cuando-s.reloj,C={u:e.pr.u+.02,y:e.pr.y,v:e.pr.v},A=mas(C,(ARMA[e.tipo]||ARMA.tiro)[0],1),w1=suave((.52-d)/.24),w2=lim((.11-d)/.11,0,1)**2;for(const n of ['u','y','v'])k[n]=mez(mez(k[n],A[n],w1),C[n],w2);r=d<.12?95:15;sa=w2*(e.tipo==='cortada'?-2.6:4)
   if(!e.llega){k.v=e.v+lim(C.v-e.v,-.75,.75)}
  }else if(hit.t<.52){const S=mas(hit,(ARMA[hit.tipo]||ARMA.tiro)[1],1-exp(-hit.t*20)),w=suave((hit.t-.17)/.30);for(const n of ['u','y','v'])k[n]=mez(S[n],k[n],w);r=mez(95,16,w);rev=hit.rev;sa=(hit.tipo==='cortada'?-2:3.4)*(1-w)}
  // Delante del pecho la pala no cabe más atrás.
  k.u=min(k.u,e.u-mez(.31,.12,lim((e.v-k.v-.10)/.18,0,1)))
  for(const n of ['u','y','v'])B[n]=hacia(B[n],k[n],r,dt);B.rev=hacia(B.rev,rev,18,dt);B.sa=hacia(B.sa,sa,26,dt)
 }
 // ── Lo que va pasando ──
 const NOTAS=[1,1.122,1.26,1.498,1.682,2,2.244,2.52,2.996,3.364,4]
 function pasa(e){
  const mio=e.quien===0
  if(e.tipo==='golpe'){
   const f=e.fuerza||0,remate=e.clase==='remate';son(e.clase==='cortada'?'palaCorta':e.clase==='canto'?'canto':'pala',{tono:(mio?1:.93)*(1+.13*f),fuerza:.55+.5*f})
   const lift=-s.b.wv*Math.sign(s.b.vu)/140;g.chispas.salta(e.u,e.y,e.v,.35+.75*f,lift<-.25?['#8fdcff','#fffdf0','#3fb4ff']:f>.8?['#ffd23a','#ff7a2a','#fffdf0']:['#fffdf0','#ffe08a'],mio?1:-1)
   if(mio){if(f>.55&&!M.quieto){M.golpe(.018+.035*f);if(f>1||remate)M.camaraLenta(.10,.05)}if(remate){ui.grita('¡Remate!','mio',.9);ui.gesto(0,'grito',1)}if(e.clase==='saque'){aprende=9;V.pong.saques=min(99,(V.pong.saques||0)+1);ui.pista('')}if(f>1.05)son('zas',{tono:1.25,fuerza:.5})}
   else{Object.assign(hit,{u:e.u+.02,y:e.y,v:e.v,tipo:e.clase==='saque'?s.el.tipo:e.clase,rev:e.clase==='saque'?0:s.el.rev,t:0});if(remate){M.golpe(.045);ui.gesto(1,'grito',.9)}}
   if(s.toques>1&&s.toques%10===0){ui.grita(s.toques+' toques','',.8);for(const i of publico)M.gesto(i,'aplaude',1.4)}
  }else if(e.tipo==='bote'){if(e.mesa){son(e.filo?'canto':'mesa',{tono:.95+.05*min(2,e.fuerza),fuerza:min(1,.3+.22*e.fuerza)});g.chispas.aro(e.u,e.v,e.fuerza*.3,SUP+.012,e.filo?'#ffd23a':'#ffffff')}else{son('boteTenis',{tono:1.5,fuerza:min(.7,.2*e.fuerza)});g.chispas.aro(e.u,e.v,e.fuerza*.2,ys+.012,'#fff2cf')}}
  else if(e.tipo==='red'){son('red',{fuerza:min(1,.35+.12*e.fuerza)});g.red.toca(e.v,.35+.12*e.fuerza)}
  else if(e.tipo==='cinta'){son('red',{tono:1.4,fuerza:.5});g.red.toca(e.v,.5);ui.gesto(0,'asombro',.8);ui.gesto(1,'asombro',.8)}
  else if(e.tipo==='pasa'||e.tipo==='pifia')son('zas',{tono:.9,fuerza:.35})
  else if(e.tipo==='repite')ui.grita('¡Red! Otra vez','',.8)
  else if(e.tipo==='punto')tanto(e)
 }
 function tanto(e){
  const r=RIVALES[cual];ui.tantos(s.puntos,s.saca);suelta=0
  if(e.toques>(V.pong.toques||0)){V.pong.toques=min(999,e.toques)}K.prefs.toques=max(K.prefs.toques||0,e.toques)
  M.sonar('palote',{tono:e.mio?NOTAS[min(10,s.puntos[0]-1)]*.75:.56,delay:.10})
  ui.gesto(0,e.mio?'risa':'pena',1.5);ui.gesto(1,e.mio?(cual===3?'enfado':'pena'):'risa',1.5)
  const buen=e.toques>=8;ui.grita(e.gana?'':e.bola?'¡Bola de partido!':buen?e.toques+' toques':e.mio?'¡Punto!':{fuera:'¡Fuera!',suyo:'¡A la red!',saque:'¡Saque fuera!'}[e.por]||'',e.mio?'mio':'',1.15)
  M.gesto('yo',e.mio?M.elige(buen?['viva','puno']:['puno','puno','fuerza','botes']):M.elige(['resopla','hombros','suspira','rasca']),1.25);M.gesto(r.i,e.mio?M.elige(['hombros','resopla','rasca','suspira']):M.elige(['puno','viva','fuerza','botes']),1.25)
  if(e.mio&&(buen||e.gana))for(const i of publico)M.gesto(i,M.elige(['aplaude','viva','botes']),2)
  if(buen&&e.mio&&dicho<K.t){dicho=K.t+14;M.dice(r.i,M.elige(['¡Vaya punto!','¡Madre mía!','¡Ese no me lo esperaba!']))}
  if(e.gana){modo='fin';t=0;ganado=e.gana===1?1:0;const p='d'+r.i
   if(ganado){V.pong.ganados=min(9999,(V.pong.ganados||0)+1);delete V.pong[p]}else V.pong[p]=min(6,(V.pong[p]||0)+1)
   guardar();if(!M.quieto)M.camaraLenta(.30,.35)}
 }
 // Se acabó: la fiesta de quien gana, lo que se dicen y, si es la primera vez, su cromo.
 function acabar(){
  const r=RIVALES[cual];if(t>.5&&!fin&&!suelta){suelta=1;ui.ver('fin');M.sonar(ganado?'musica-pong':'palote',ganado?{dura:3.4}:{tono:.42});M.gesto('yo',ganado?'viva':'suspira',2.4);M.gesto(r.i,ganado?'aplaude':'viva',2.4);if(ganado)for(const i of publico)M.gesto(i,'viva',2.6)}
  if(t>1.25&&suelta===1){suelta=2;M.dice(r.i,ganado?r.gana:r.pierde)}
  if(t>3.3&&suelta===2){suelta=3;const nueva=ganado&&cual===nivel()
   if(!nueva){aLaEscalera(ganado?min(cual+1,nivel(),RIVALES.length-1):cual);return}
   V.pong.nivel=cual+1;guardar();const era=cual;ui.ver('');fin=cromos.regala(r.i+1,esc.el,()=>{fin=null;liga=era+1>=RIVALES.length;alGanar(era+1,liga);if(modo)aLaEscalera(era,era)})}
 }
 // ── En cada fotograma ──
 function cuerpos(dt){
  const y=s.yo,B=delPlano(y.a,y.v,s.u0),o=s.b,ley=modo==='juego'||modo==='entra',yaJuega=ley&&(s.fase!=='punto'||s.t>1.0),pasea=modo==='juego'&&s.fase==='juego'
  peso[0]=hacia(peso[0],yaJuega?1:0,yaJuega?11:8,dt);peso[1]=hacia(peso[1],yaJuega?1:0,yaJuega?11:8,dt)
  const enMano=modo==='juego'&&s.fase==='saque'||modo==='entra'&&!s.saca,aire=s.fase==='lanzada',bx=-(o.v-y.x),by=o.y-ys,bz=o.u-y.u
  const [X,Z]=mundo(y.u,y.x);K.p.x=X;K.p.z=Z;K.p.y=ys;K.rumbo=mesa.rumbo-lim(y.xv*.05,-.18,.18);K.motion.speed=K.motion.walked=0
  pyo.pon(dt,{x:-(B.v-y.x),y:B.y-ys,z:B.u-y.u,cx:-y.x,cz:y.u,vx:-y.xv,sa:y.sa,sv:-y.sv,rev:y.rev,peso:peso[0],tenso:pasea&&s.lado<0?1:.4,izq:enMano?'sostiene':aire?'lanza':null,sube:aire?1-suave((s.t-.28)/.25):1,bola:[bx,by,bz],mira:ley?1:0,golpe:y.golpe,cara:c=>{if(modo==='fin'&&t>.4){c.contenta+=ganado?1.0:-.35;if(ganado)c.risa+=.35;else c.ceja+=.5}if(s.fase==='lanzada')c.saca+=.9;else if(pasea&&s.toques>6)c.saca+=.55}})
  if(!b||modo==='escalera')return
  palaDeEnfrente(dt);const e=s.el,P=blEl,al=b.actor.cuerpo.malla.scale.y,mano=s.fase==='saqueSuyo'
  pel.pon(dt,{x:P.v-e.v,y:P.y-ys,z:e.u-P.u,cx:e.v,cz:-e.u,vx:e.xv,sa:P.sa,sv:0,rev:P.rev,peso:peso[1],tenso:s.lado>0?1:.45,esc:al,izq:mano?(s.t<.85?'sostiene':'lanza'):null,sube:mano&&s.t>.85?1-suave((s.t-1.12)/.2):1,bola:[o.v-e.v,o.y-ys,e.u-o.u],mira:ley?1:0,golpe:e.golpe,cara:c=>{if(modo==='fin'&&t>.4)c.contenta+=ganado?.3:1.1;if(e.plan?.remate)c.ceja-=.7;if(cual===0&&pasea)c.saca+=.6}})
 }
 function pintar(dt){
  const o=s.b,{pelota,sombra,aro,estela,chispas,red,sueltas}=g,ve=modo==='juego'||modo==='entra'||modo==='fin'&&s.viva,V0=hypot(o.vu,o.vy,o.vv);pelota.visible=ve;sombra.visible=ve
  if(ve){pelota.position.set(o.u,o.y,o.v);const e=s.viva||s.fase==='lanzada'?min(.34,V0*.034):0;if(V0>.1){v3.set(o.vu,o.vy,o.vv).normalize();pelota.quaternion.setFromUnitVectors(v4.set(0,0,1),v3)}pelota.scale.set(1-e*.42,1-e*.42,1+e)
   const enc=abs(o.u)<L+.01&&abs(o.v)<W+.01&&o.y>SUP-.02,h=o.y-(enc?SUP:ys);sombra.position.set(o.u,(enc?SUP+.0125:ys+.010),o.v);sombra.scale.setScalar(1+.9*h);sombra.material.opacity=.58/(1+1.7*h);const [x,z]=mundo(o.u,o.v);pelotaEn.x=x;pelotaEn.y=o.y-.2;pelotaEn.z=z}
  g.G.worldToLocal(v4.copy(K.camera.position));estela.avanza(v4,o,s.viva&&!s.muerta&&s.fase==='juego',V0);chispas.avanza(dt);red.avanza(dt)
  // El aro dice por dónde va a llegar y se cierra cuando es el momento.
  const c=s.yo.cruce,f=c?c.t-s.reloj:9,ver=modo==='juego'&&s.fase==='juego'&&c&&s.lado<0&&!s.muerta&&f>-.06&&(cual<2||s.botes>0||f<.42);aro.visible=!!ver
  if(ver){const B=delPlano(c.a,c.v,c.corta?c.u0:s.u0);aro.position.set(B.u,B.y,B.v);aro.lookAt(K.camera.position);aro.scale.setScalar(.86+max(0,f)*1.9);const ya=f<.10;aro.material.color.set(ya?'#ffd21f':'#fffbe6');aro.material.opacity=(ya?1:.62)*min(1,(s.reloj-c.desde)/.10)}
  let i=0;const m=g.m4||=new T.Matrix4();for(const q of s.sueltas)sueltas.setMatrixAt(i++,m.makeTranslation(q.u,q.y,q.v));sueltas.count=i;sueltas.instanceMatrix.needsUpdate=true
  if(s.yo.golpe>.02)g.mia.rotation.z=0
  if(pyo.pies.paso)M.sonar('pasoSuelo',{fuerza:.3})
 }
 const motor={
  get estado(){return s},despeja:6.4,
  avanzar(dt){
   t+=dt;ui.avanza(dt);const ley=modo==='juego'
   if(modo==='entra'){s.t=0;mandar(dt);s.avanzar(1e-5,manda);if(t>1.55){modo='juego';ui.ver('juego');s.t=0;s.preparar()}}
   else if(ley||modo==='fin'){if(ley)mandar(dt);s.avanzar(dt,manda)}
   for(const e of s.sucesos.splice(0))pasa(e)
   if(modo==='fin')acabar();if(fin)fin.avanzar?.(dt)
   if(ley){if(aprende<9){const tx=K.tactil?'Toca y empuja hacia arriba':pun.teclas?'Espacio, y otra vez para darle':'Clic, y empuja hacia arriba';ui.pista(s.fase==='saque'&&s.t>.35||s.fase==='lanzada'?tx:'')}}
   cuerpos(dt);return 'idle'},
  encuadrar(a,dt){
   const alto=K.camera.aspect<.87,y=s.yo;camV=hacia(camV,modo==='juego'||modo==='entra'?y.x:0,4.5,dt);foco=hacia(foco,modo==='juego'&&s.fase==='juego'&&s.lado>0?1:0,3,dt)
   let ojo,mira,f,k=5,oy,my
   // De un plano a otro se corta; solo se vuela de la presentación al juego.
   const pl=modo==='fin'?(t>.55?'fin':'juego'):modo==='entra'?'juego':modo;if(pl!==planoAhora){if(planoAhora)M.ojoNuevo=true;planoAhora=pl}
   if(modo==='escalera'){const u=.06*sin(K.t*.4);const h=b?.eyes||1.1,D=(alto?2.05:2.10)*(.45+.50*h);[ojo,oy,mira,my,f]=[[ESPERA[0]-D,ESPERA[1]-.62*D*.5+u],ys+h+.16,[ESPERA[0],ESPERA[1]+(alto?0:.0)],ys+h*(alto?.60:.56),alto?50:36];k=3.6}
   else if(modo==='entra'&&t<1.0){const h=b.eyes||1.1;[ojo,oy,mira,my,f]=[[.13,-.55],ys+h+.15,[DE_PIE,.02],ys+h-.01,alto?46:36];k=t<.05?99:3.2}
   else if(modo==='fin'&&t>.55){const yo=!!ganado;[ojo,oy,mira,my,f]=yo?[[.05,alto?.35:.75],1.36,[-DE_PIE,y.x*.8],alto?.92:.95,alto?50:34]:[[-.1,-.6],1.40,[DE_PIE,s.el.v*.8],.98,alto?48:34];k=4.2}
   else{[ojo,oy,mira,my,f]=alto?[[-4.75,camV*.60+.16],3.95,[-.12,camV*.42+.04],.72,55]:[[-4.05,camV*.42+.36],3.28,[.12,camV*.24+.06],.80,42];f-=1.5*foco;k=5.5}
   const [x,z]=mundo(...ojo),[c,d]=mundo(...mira);M.camara([x,oy,z],[c,my,d],{fov:f,dt,k});K.camera.updateMatrixWorld();pintar(dt)},
  tecla:e=>esc.tecla(e),cerrar
 }
 return {entrar,motor,s,get modo(){return modo},get techo(){return ui&&!ui.el.firstElementChild.hidden?104:16},get abierto(){return !!modo},jugar,elegir,ui:()=>ui,pun,manda,get b(){return b},blEl,cuerpos:[pyo,pel],
  // Dónde cae en la pantalla un punto del plano de la pala: para probarlo como lo juega una mano.
  enPantalla(a,v){const B=delPlano(a,v,s.u0),[x,z]=mundo(B.u,B.v);v3.set(x,B.y,z).project(K.camera);return [v3.x,v3.y]},limpiar(){if(modo)K.soltar();if(g){g.G.visible=false;s.sueltas.length=0}}}
}
