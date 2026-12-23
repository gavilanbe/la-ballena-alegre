// La petanca de verdad: se señala dónde botar, se mantiene para llevar el brazo atrás y se suelta en su punto.
// Reglas en partida.js, cuerpos en postura.js y lo que se ve en pista.js.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {crearTanteo,olvidaCaras} from '../tanteo.js'
import {calles} from '../../pistas.js'
import {crearPartida,ARO,R,RB,Y,ANCHO} from './partida.js'
import {crearCosas,crearAbacos,crearManto,mundo,local,GIRO,TINTES} from './pista.js'
import {crearTirador,SUELTA,PALMA} from './postura.js'
const {min,max,abs,hypot,sin,cos,PI,atan2,exp,sqrt,random,round}=Math
const lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),vuelta=a=>atan2(sin(a),cos(a))
// Dónde espera quien no tira (al otro lado de la cámara) y el ritmo del péndulo.
const LADO=[-1.34,ARO-1.25],COMPAS=1.45
const SALTA=['saluda','cuenta','abaco','fin'],NOTAS=[1,1.122,1.26,1.498,1.682,2]
export function crearPetanca(K,M){
 const abacos=crearAbacos(K,M),manto=crearManto(K,M,calles[1]);K.pinaza.encima=manto.echar
 let g=null,s=null,esc=null,ui=null,modo='',t=0,u=0,calle=1,b=null,meta=5,opc={},abre=0,tira=0,ti=0,tq=0,que='pesa',lanzada=null,antes=null,hist=[],lado=1,fuera=null,reac=false,cuenta=null,hizo=0,callado=0,mejor=null,giroRueda=0
 const A=[0,1].map(q=>({q,x:0,z:0,g:PI,v:0,mx:0,mz:0,mg:PI,que:'libre',t:0,cuerpo:crearTirador(1),bote:0})),ap={x:0,z:10,px:0,py:0,teclas:false,tiro:null,r:.4,L:null,clave:''}
 const plano=new T.Plane(new T.Vector3(0,1,0),-Y),rayo=new T.Raycaster(),v3=new T.Vector3(),W=(x,y,z)=>{const [X,Z]=mundo(u,x,z);return [X,y,Z]}
 const son=(id,x,z,o={})=>{const [X,Z]=mundo(u,x,z);M.sonar(id,{x:X,z:Z,y:.2,...o})},solo=()=>!b
 function montar(){
  g=crearCosas(K,M);esc=crearEscena(K,{clase:'jPetanca',salir:()=>salir()});ui=crearTanteo(K,M)
  const el=document.createElement('div');el.className='pongUI petUI';el.append(ui.cartones,ui.grito);ui.quedan=[0,1].map(i=>{const e=document.createElement('i');e.className='bolitas';e.innerHTML='<u></u><u></u><u></u>';ui.cartones.children[i?3:1].append(e);return e})
  esc.el.append(el);A[0].mia=g.enMano[0];A[1].mia=g.enMano[1];for(const a of A)a.mia.position.set(...PALMA)
 }
 // ── Abrir y cerrar ──
 function entrar(o){
  if(!g)montar();opc=o;calle=o.pista??1;u=calles[calle];meta=o.meta??5;g.calle(u);g.G.visible=true;g.borra();s=crearPartida({choque});s.puntos=[...(o.puntos||[0,0])];abacos.pon(calle,0,s.puntos[0],true);abacos.pon(calle,1,s.puntos[1],true)
  K.montarse(false);const [x,z]=local(u,K.p.x,K.p.z);olvidaCaras();K.motor(motor,'Petanca');esc.abrir({pulsa,mueve,suelta,tecla,levanta});M.desdeAqui()
  Object.assign(A[0],{x,z,v:0,g:K.rumbo-GIRO,que:'libre',t:0});A[0].cuerpo.listo();K.player.limbs[0].wrist.add(A[0].mia);A[0].mia.visible=false;b=o.rival!=null?K.gente[o.rival]:null
  // La cámara va por el lado que esté libre: ni árboles ni bancos en medio.
  lado=1;for(const l of [1,-1]){const q=[[3.7,ARO+.9],[3.3,ARO-1],[2.6,11],[2.4,9.5]].filter(([a,c])=>{const [X,Z]=mundo(u,a*l,c);v3.set(X,0,Z);return M.choca(v3,1.4,.3)}).length;if(!q){lado=l;break}}
  if(b){const e=b.eyes/1.105,[bx,bz]=local(u,b.p.x,b.p.z);A[1].cuerpo=crearTirador(e);A[1].e=e;const lejos=hypot(bx-LADO[0],bz-LADO[1])>7;Object.assign(A[1],{x:lejos?-1.5:bx,z:lejos?ARO+1.6:bz,g:b.yaw-GIRO,v:0,que:'libre',t:0});M.mano(b.i,0).add(A[1].mia);A[1].mia.visible=false;M.mandar(b.i,{ruta:null,manosLibres:true,conduce:conducir});ui.encarga('yo');ui.encarga(b.i);ui.rival(b.i);ui.tantos(s.puntos,0)}
  abre=0;hist=[];if(b&&o.saluda){pon('saluda');corta=true;tq=0;for(const [q,x] of [[0,-.46],[1,.50]]){deja(q,x*1.3,ARO-2.1);encara(q,x,ARO-2.5,-x*.7,ARO-4.6)}return}
  pon('entra');A[0].mx=0;A[0].mz=ARO;va(1,...LADO)
 }
 function va(q,x,z,mg=PI){const a=A[q];a.mx=x*(q||x?lado:1)*(x?1:1);a.mz=z;a.mg=mg}
 function pon(m){modo=m;t=0;hizo=0}
 // En los cortes de cámara cada cual aparece ya cerca de donde tiene que estar.
 const deja=(q,x,z,g=PI)=>{Object.assign(A[q],{x,z,g,v:0,mx:x,mz:z,mg:g});A[q].cuerpo.listo()},encara=(q,x,z,X,Z)=>Object.assign(A[q],{mx:x,mz:z,mg:atan2(X-x,Z-z)})
 function salir(){if(!modo)return;const f=opc.alDejar;K.soltar();f?.()}
 function cerrar(){
  if(!modo)return;modo='';esc.cerrar();ui.ver(false);g.G.visible=false;g.puntea([]);g.mide();for(const a of A)a.mia.removeFromParent();M.cuerpo(null);K.lente();if(b){M.pose(b.i,null);b.orden={i:0,t:0,vel:0,v:1.4,ruta:null,rumbo:b.yaw,espera:true,accion:'idle'};b=null}
 }
 // ── Lo que hace quien juega ──
 const mia=()=>modo==='apunta'&&tira===0
 function pulsa(p){if(SALTA.includes(modo)){salta();return}apunta(p);carga()}
 function mueve(p){if(p.tactil&&!p.abajo)return;apunta(p)}
 function suelta(){tirar()}
 function tecla(c){if(['Space','Enter','KeyE'].includes(c)){if(SALTA.includes(modo))salta();else carga()}else if(/Arrow|Key[WASD]/.test(c))ap.teclas=true}
 function levanta(c){if(['Space','Enter','KeyE'].includes(c))tirar()}
 function salta(){if(t>.5)fuera=true}
 function apunta(p){ap.teclas=false;ap.px=p.x;ap.py=p.y+(p.tactil?.17:0)}
 function carga(){if(mia()&&que==='pesa'&&t>.12){que='carga';tq=0;A[0].que='carga';A[0].t=0;M.sonar('zas',{tono:.55,fuerza:.22})}}
 function tirar(){
  if(!mia()||que!=='carga')return;if(tq<.24){que='pesa';A[0].que='pesa';A[0].t=0;return}
  const a=random()*2*PI,d=ap.r*sqrt(random());arroja(0,ap.x+cos(a)*d,ap.z+sin(a)*d,!!ap.tiro)}
 function arroja(q,x,z,tiro){tira=q;que='suelta';tq=0;const a=A[q];a.cuerpo.empieza();a.que='suelta';a.t=0;lanzada={q,x,z,tiro,sale:false};pon('suelta');M.sonar('zas',{tono:tiro?1.25:.8,fuerza:tiro?.8:.5})}
 const f=()=>.5-.5*cos(tq/COMPAS*2*PI)
 // ── Del ratón a la arena ──
 function senalar(dt){
  const J=s.boliche.p,k=esc.teclas,z0=J.z-1.5,z1=ARO-1.5
  if(ap.teclas){const dx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),dz=(k.ArrowUp||k.KeyW?1:0)-(k.ArrowDown||k.KeyS?1:0),v=(que==='carga'?.75:1.7)*dt;ap.x+=dx*v;ap.z-=dz*v}
  else if(ap.visto!==false&&(esc.raton.visto)){K.camera.updateMatrixWorld();rayo.setFromCamera({x:ap.px,y:ap.py},K.camera);if(rayo.ray.intersectPlane(plano,v3)){const [x,z]=local(u,v3.x,v3.z),q=1-exp(-24*dt);ap.x+=(lim(x,-1.5,1.5)-ap.x)*q;ap.z+=(lim(z,z0,z1)-ap.z)*q}}
  ap.x=lim(ap.x,-1.45,1.45);ap.z=lim(ap.z,z0,z1)
  // Encima de una bola de la otra persona se tira a darle.
  let cual=null,n=.18;for(const o of s.bolas)if(o.de===1&&s.dentro(o)){const d=hypot(o.p.x-ap.x,o.p.z-ap.z);if(d<n){n=d;cual=o}}
  if(cual!==ap.tiro){ap.tiro=cual;if(cual)M.sonar('palote',{tono:1.6,fuerza:.35})}
  const cansa=max(0,tq-COMPAS*2.2)*.03;ap.r=que==='carga'?(mez(.40,.085,f())+cansa)*(cual?.5:1):.40*(cual?.6:1)
  const tx=cual?cual.p.x:ap.x,tz=cual?cual.p.z+.03:ap.z,clave=[tx.toFixed(2),tz.toFixed(2),!!cual].join();if(clave!==ap.clave){ap.clave=clave;ap.L=s.predice(tx,tz,{tiro:!!cual,quien:0})}
  ap.tx=tx;ap.tz=tz;pintaGuia()}
 function pintaGuia(){
  const {L,tx,tz,r,tiro}=ap,listo=que==='carga'&&f()>.86,z=K.t
  g.mira.visible=!tiro;g.nucleo.visible=true;g.cruz.visible=!!tiro
  if(tiro)g.cruz.radio(R*1.35+r*.5,tx,tz-.03,{trozo:.80,gira:z*1.6,grueso:listo?.024:.016});else{g.mira.radio(r,tx,tz,{grueso:listo?.024:.014});g.mira.material.color.set(listo?'#ffcf2e':'#fff6da')}
  g.nucleo.position.set(tx,Y+.007,tz);g.nucleo.scale.setScalar(tiro?R*1.3:r);g.nucleo.material.color.set(tiro?'#ff5a2c':listo?'#ffcf2e':'#fff6da');g.nucleo.material.opacity=listo?.34:.18
  const P=[],b0=max(1,L.bota<0?L.puntos.length-1:L.bota);if(que==='carga')for(let i=2;i<b0;i+=2){const q=L.puntos[i];P.push([q[0],q[1],q[2],(1-.35*i/b0)*(1+.22*sin(z*13-i*.8))])}
  if(!tiro)for(let i=b0+1,n=0;i<L.puntos.length&&n<9;i++){const q=L.puntos[i],a=P.at(-1);if(n&&hypot(q[0]-a[0],q[2]-a[2])<.085)continue;P.push([q[0],Y+.02,q[2],.95*(1-n/9)]);n++}
  g.puntea(P)}
 const sinGuia=()=>{g.mira.visible=g.nucleo.visible=g.cruz.visible=false;g.puntea([])}
 // ── Golpes, surcos y polvo ──
 function choque(a,c,v,q){
  const x=q.x,z=q.z;if(!c){if(q.y>Y+.05){if(K.t-(a.son||0)>.07){a.son=K.t;son('pinaMadera',x,z,{fuerza:min(1,v*.3),tono:a.boliche?1.7:1})}return}
   if(K.t-(a.son||0)>.06){a.son=K.t;son(a.boliche?'bolicheArena':'bolaArena',x,z,{fuerza:min(1.1,.15+v*.17),tono:a.boliche?1.5:1})}
   if(v>.8){const k=min(1,v/6);g.marca(x,z,(a.boliche?.03:.055)+.03*k,(a.boliche?.03:.05)+.02*k);if(!a.boliche){const [X,Z]=mundo(u,x,z);M.motas({x:X,y:Y+.02,z:Z},{n:round(4+9*k),color:['#e9cf9c','#d3ad72','#f3e2bd'],vel:.5+.9*k,sube:.9+1.3*k,cae:5,dur:.55,tam:.018+.014*k,ancho:.05});if(k>.5)M.golpe(.010+.012*k)}}return}
  const bol=a.boliche||c.boliche;if(K.t-(s.son||0)>.03){s.son=K.t;son(bol?'bolaMadera':'bolaAcero',x,z,{fuerza:min(1.3,.25+v*.24),tono:.94+.12*random()})}
  if(!bol&&v>1.6){const [X,Z]=mundo(u,x,z);M.motas({x:X,y:q.y,z:Z},{n:7,color:['#fff7d8','#ffe08a'],vel:1.5,sube:.8,cae:4,dur:.24,tam:.013});M.golpe(.022+.010*v);if(!M.quieto&&lanzada?.tiro)M.camaraLenta(.18,.10)}
 }
 const nb=[0,0];function pintaBolas(dt){
  nb[0]=nb[1]=0;let i=1;const deja=(m,o,r)=>{m.visible=true;m.position.copy(o.p);m.quaternion.copy(o.q);const w=g.sombras[r===RB?0:i++],h=o.p.y-Y-r;w.visible=h<1.2;w.position.set(o.p.x,Y+.004,o.p.z);w.material.opacity=1-lim(h/.9,0,.9);const e=1+h*.8;w.scale.set(r*2.7*e,1,r*2.7*e)
   const v=hypot(o.v.x,o.v.z);if(!o.duerme&&h<.012&&v>.05){o.rastro=(o.rastro||0)+v*dt;if(o.rastro>.030){o.rastro=0;g.marca(o.p.x,o.p.z,r*.42,.030,atan2(o.v.x,o.v.z))}if(r===R&&(giroRueda-=dt)<0){giroRueda=.055;son('ruedaArena',o.p.x,o.p.z,{fuerza:min(1,.12+v*.30),tono:.8+.25*min(2,v)})}}}
  for(const m of g.sombras)m.visible=false;for(const l of g.mallas)for(const m of l)m.visible=false;if(s.boliche)deja(g.boliche,s.boliche,RB);else g.boliche.visible=false
  for(const o of s.bolas)deja(g.mallas[o.de][nb[o.de]++],o,R)}
 // El cerco de tiza: hasta dónde llega la mejor bola. Todo lo que esté dentro puntúa.
 const cer={r:0,x:0,z:0,de:-1,b:new M.Bote(0,15,.45)}
 function cerco(dt){
  const p=s.bolas.length&&!['boliche','entra'].includes(modo)?s.punto():null,ver=p&&p.de>=0&&p.r<2.4;if(!ver){g.punto.visible=false;cer.de=-1;cer.b.pon(0);return}
  const r=p.r+RB+R*.6;if(cer.de!==p.de){cer.de=p.de;g.punto.material.color.set(TINTES[p.de]);if(!g.punto.visible)cer.b.pon(r*.4)}g.punto.visible=true;const q=cer.b.va(r,dt);g.punto.radio(max(.05,q),s.boliche.p.x,s.boliche.p.z)}
 // ── Quién se mueve y cómo ──
 function mueveA(a,dt){
  const dx=a.mx-a.x,dz=a.mz-a.z,d=hypot(dx,dz);if(d>.025){a.v+=lim(min(2.5,.45+d*3.4)-a.v,-10*dt,9*dt);const p=min(d,a.v*dt);a.x+=dx/d*p;a.z+=dz/d*p;a.g+=vuelta((d>.35?atan2(dx,dz):a.mg)-a.g)*(1-exp(-11*dt));a.anda=p}
  else{a.v*=exp(-14*dt);a.anda=0;a.g+=vuelta(a.mg-a.g)*(1-exp(-9*dt))}a.t+=dt;return d}
 const foco=new T.Vector3();let corta=false
 function cuerpo(a,dt){
  // Mirar: lo que se mueve; si no, el sitio adonde va a tirar.
  const o=lanzada?.bola&&modo!=='cuenta'?lanzada.bola.p:modo==='apunta'&&tira===0&&a.q===0?foco.set(ap.tx??0,Y,ap.tz??9):s.boliche?s.boliche.p:foco.set(0,Y,9),dx=o.x-a.x,dz=o.z-a.z,d=max(.3,hypot(dx,dz)),gira=lim(vuelta(atan2(dx,dz)-a.g),-1.1,1.1),alto=a.q?b.eyes:1.12,baja=lim(atan2(alto-o.y+Y,d),-.3,.62)
  const q={que:a.que,t:a.t,f:a.que==='carga'?a.q?a.f:f():0,gira,baja,ef:a.ef||0,tension:a.tension||0};if(a.que==='pesa'&&a.v>.4)q.que='mira',q.tension=0
  if(a.que==='libre'){q.que='mira';q.tension=0}
  const e=a.cuerpo.avanza(dt,q),c=a.que==='carga'?{saca:.75*min(1,a.t*3),aprieta:.25,ceja:-.22,cierra:.10}:a.que==='sigue'?{ceja:.35,pasma:.25*(a.tension||0),aprieta:.3*abs(a.ef||0)}:a.que==='mira'?{ceja:.18*(a.tension||0)}:null
  if(a.animo&&modo==='fin')e.cara=a.animo;else if(c)e.cara=c;const m=a.mia;if(m.visible){m.position.set(PALMA[0],PALMA[1]-a.cuerpo.S.sube,PALMA[2]);m.rotation.x+=dt*(a.cuerpo.S.sube>.004?7:0);if(a.cuerpo.S.sube<=0&&a.alza){a.alza=false;if(a.q===0||M.t%2<1)M.sonar('palma',{fuerza:a.q?.25:.45})}else if(a.cuerpo.S.sube>.05)a.alza=true}
  return e}
 function yo(dt){const a=A[0];mueveA(a,dt);const [X,Z]=mundo(u,a.x,a.z);K.p.set(X,M.suelo(X,Z),Z);K.rumbo=a.g+GIRO;K.anda(a.v,dt);const e=cuerpo(a,dt),o=lanzada?.bola?.p||(mia()?foco.set(ap.tx??0,Y,ap.tz??9):s.boliche?.p);if(o)e.vista=M.vista(...W(o.x,o.y,o.z));M.cuerpo(e)}
 function conducir(q,dt){if(!modo||!b)return;const a=A[1];mueveA(a,dt);const [X,Z]=mundo(u,a.x,a.z);q.p.set(X,M.suelo(X,Z),Z);q.yaw=a.g+GIRO;q.pose.speed=a.v;q.pose.walked=a.anda||0;q.pose.action='idle';q.pose.lookYaw=q.pose.lookPitch=0;M.pose(q.i,cuerpo(a,dt))}
 // ── Los turnos ──
 function turno(q){
  tira=q;que='pesa';tq=0;const otro=1-q;lanzada=null;pon('cambio');va(q,0,ARO);if(b)va(otro,...LADO);A[q].que='pesa';A[q].t=0;A[otro].que='mira';A[otro].tension=.35;A[q].mia.visible=true;A[otro].mia.visible=false;ui.cartones.classList.toggle('sacaEl',q===1)}
 function abrir(q){abre=tira=q;que='pesa';lanzada=null;pon('boliche');va(q,0,ARO);if(b)va(1-q,...LADO);A[q].que='pesa';A[q].t=0;A[1-q].que='mira';A[1-q].tension=.3;A[q].mia.visible=true;const m=A[q].mia;m.scale.setScalar(RB/R)}
 const quedan=()=>ui.quedan.forEach((e,i)=>[...e.children].forEach((c,j)=>c.classList.toggle('fuera',j>=s.quedan[i])))
 const di=(t,o)=>{if(b&&K.t>callado){callado=K.t+1.6;M.dice(b.i,t,{tarda:reac?.5:0,...o})}}
 function juzga(){
  const l=lanzada,q=l.q,p=s.punto(),o=l.bola,gana=p.de===q&&antes.de!==q,d=s.distancia(o),cm=round(d*100),dentro=s.dentro(o),A1=A[q],B1=A[1-q],dio=l.tiro&&l.a&&l.a.p.distanceTo(l.a0)>.12,carro=dio&&hypot(o.p.x-l.a0.x,o.p.z-l.a0.z)<.34
  A1.que=B1.que='mira';A1.tension=0;B1.tension=0;reac=!solo()&&(carro||!dentro||gana&&cm<9);const yo0=q===0,g0=(q,n,s)=>M.luego(reac?.42:0,()=>modo&&M.gesto(q?b?.i??'yo':'yo',n,s))
  if(solo()){if(!dentro){g0(0,'hombros',1.2)}else{ui.grita(cm+' cm',cm<20?'mio':'',.95);g0(0,cm<15?'puno':cm<40?'botes':'resopla',1.1)}return}
  if(carro){if(yo0)opc.carros=(opc.carros||0)+1;ui.grita('¡Carro!',(yo0?'mio':'')+' abajo',1.7);g0(q,'viva',1.5);g0(1-q,yo0?'asombro':'resopla',1.4);ui.gesto(q,'risa',1.6);ui.gesto(1-q,'asombro',1.6);di(yo0?M.elige(['¡Carro! ¡Qué barbaridad!','¡Pero bueno, qué carro!']):'¡Carro! Hacía años.')}
  else if(!dentro){g0(q,'rasca',1.2);ui.gesto(q,'pena',1.3);di(yo0?M.elige(['¡Esa ha llegado a Gavà!','¡Que te sales del camping!']):'Se me ha ido la mano.')}
  else if(gana){g0(q,cm<9?'viva':'puno',1.2);ui.gesto(q,'risa',1.4);ui.gesto(1-q,'asombro',1.3);if(cm<9)ui.grita('¡Pegadita!',(yo0?'mio':'')+' abajo',1.7);di(yo0?M.elige(cm<9?['¡Si le está dando un beso!']:['¡Uy, qué cerca!','Buena, buena.','Esa molesta.']):M.elige(['Esa es mía.','Ahí la llevas.','Ahí se queda a vivir.']))}
  else if(dio){g0(q,'puno',1);ui.gesto(1-q,'asombro',1.2);di(yo0?'¡Me la has quitado!':'¡Fuera!')}
  else{g0(q,M.elige(['resopla','hombros','suspira']),1.1);ui.gesto(q,'pena',1.1);if(yo0&&s.mano<2&&o.p.z<s.boliche.p.z-.35)di('Déjala corta, que rueda.')}}
 function lanza(q,x,z,tiro){antes=s.punto();const o=s.lanza(q,x,z,{tiro});lanzada.bola=o;lanzada.sale=true;A[q].mia.visible=false;quedan();if(tiro){let n=.3;for(const c of s.bolas)if(c!==o&&c.de!==q){const d=hypot(c.p.x-x,c.p.z-z);if(d<n){n=d;lanzada.a=c;lanzada.a0=c.p.clone()}}}}
 // ── El reloj ──
 const llega=q=>hypot(A[q].mx-A[q].x,A[q].mz-A[q].z)<.10
 function avanzar(dt){
  t+=dt;tq+=dt;ui.avanza(dt)
  if(modo==='saluda'){if(!hizo&&t>.4||hizo&&tq>0||fuera){fuera=null;const l=opc.saluda[hizo++];if(l){M.dice(b.i,l.t);if(l.g)M.gesto(b.i,l.g,1.8);if(l.yo)M.luego(.5,()=>modo&&M.gesto('yo',l.yo,1.4));tq=-max(1.6,.85+l.t.length*.06)}else{M.calla(b.i);corta=true;deja(0,.22*lado,ARO+.75);deja(1,LADO[0]*lado,LADO[1]);ui.ver(true);abrir(0)}}}
  else if(modo==='entra'){if(t>.5&&llega(0)&&(!b||llega(1)||t>3)){if(b)ui.ver(true);abrir(0)}}
  else if(modo==='boliche'){const a=A[abre];if(que==='pesa'&&t>.45&&(llega(abre)||t>1.6)){que='suelta';tq=0;a.que='suelta';a.t=0;a.cuerpo.empieza();M.sonar('zas',{tono:1.3,fuerza:.3})}
   if(que==='suelta'&&tq>SUELTA&&!hizo){hizo=1;g.borra();s.otraMano(abre);if(!b)s.quedan[1]=0;s.turno=abre;quedan();a.mia.visible=false;lanzada={q:abre,bola:s.boliche};g.cuentas.forEach(m=>m.visible=false)}
   if(que==='suelta'&&tq>.4&&a.que==='suelta'){a.que='mira';a.tension=.4;a.t=0}
   if(hizo&&tq>.6&&(s.quietas||tq>4)){a.mia.scale.setScalar(1);ap.x=s.boliche.p.x*.8;ap.z=min(ARO-1.6,s.boliche.p.z+.95);ap.clave='';turno(abre)}}
  else if(modo==='cambio'){if(t>.12&&(llega(tira)||t>1.5)){pon('apunta');que='pesa';tq=0;if(tira!==0)plan=null}}
  else if(modo==='apunta'){
   if(tira===0){senalar(dt);esc.ensenaSi('manten',dt,K.prefs.petanca?4:.9)}
   else{const a=A[1];if(!plan){plan=s.piensa(opc.pulso??.38);plan.t=.55+.5*random()}
    if(que==='pesa'&&t>plan.t){que='carga';tq=0;a.que='carga';a.t=0;a.f=0}else if(que==='carga'){a.f=suave(tq/.62);if(tq>.74)arroja(1,plan.x,plan.z,plan.tiro)}}}
  else if(modo==='suelta'){if(tq>SUELTA&&!lanzada.sale){sinGuia();if(tira===0&&!K.prefs.petanca){K.prefs.petanca=1;K.save()}lanza(tira,lanzada.x,lanzada.z,lanzada.tiro)}
   if(tq>.42){const a=A[tira];a.que='sigue';a.t=0;pon('corre')}}
  else if(modo==='corre'){const o=lanzada.bola,a=A[tira],v=hypot(o.v.x,o.v.z),J=s.boliche.p,busca=lanzada.a0||J,d=max(.2,o.p.z-busca.z);a.ef=M.hacia(a.ef||0,o.p.y<Y+R+.05?lim((busca.x-o.p.x)*2.6,-1,1)*(d>.1?1:.3):0,7,dt);a.tension=M.hacia(a.tension||0,o.p.y<Y+R+.05?lim(1.1-v*.35,.2,1):.3,6,dt);A[1-tira].tension=M.hacia(A[1-tira].tension||0,.8,3,dt);A[1-tira].ef=-(a.ef||0)*.6
   if(s.quietas&&t>.25||t>5){juzga();pon('juzga')}}
  else if(modo==='juzga'){if(t>(reac?1.9:.72)){if(reac)corta=true;reac=false;const q=s.sigue();if(q<0||solo()&&!s.quedan[0])contar();else turno(q)}}
  else if(modo==='cuenta')cuentaTick(dt)
  else if(modo==='abaco'){if(!hizo&&t>.42){hizo=1;abacos.pon(calle,cuenta.de,s.puntos[cuenta.de])}if(t>.55+.16*cuenta.n+.55||fuera){fuera=null;otraOFin()}}
  else if(modo==='fin')finTick(dt)
  if(modo!=='apunta'||tira)esc.ensenaSi(null,dt)
  if(s.mundo.lista.length){s.paso(dt)}pintaBolas(dt);cerco(dt);abacos.avanza(dt);yo(dt);return 'idle'}
 let plan=null
 // ── Contar la mano: la tiza marca las que valen, una a una ──
 function contar(){
  const p=s.punto();cuenta={...p,i:0,mide:!solo()&&p.de>=0&&abs(p.m[0]-p.m[1])<.075&&max(...p.m)<1.2,paso:0};fuera=null;pon('cuenta');lanzada=null;corta=true;const J=s.boliche.p
  // Se ve desde el otro lado de las bolas: llegan, se agachan y se les ve la cara. Nadie pisa una bola.
  for(const q of b?[0,1]:[0]){let x=J.x+(q?.56:b?-.50:-.10),z=J.z+(q?.66:.60);for(let i=0;i<3;i++)for(const o of s.bolas){const d=hypot(x-o.p.x,z-o.p.z);if(d<.32)z+=.34-d}
   deja(q,x*1.15,z+1.15);encara(q,x,z,J.x,J.z);A[q].que='mira';A[q].tension=0}}
 const marca=n=>M.dice(b.i,n,{dur:.7})
 function cuentaTick(dt){
  const c=cuenta,J=s.boliche.p;if(!hizo){if(t>.45&&(llega(0)&&(!b||llega(1))||t>1.4)){hizo=1;c.t=0;for(const q of [0,1]){A[q].que=q===c.de||solo()?'mide':'mira';A[q].tension=1;A[q].t=0}if(c.de<0){ui.grita('Nula','',.9)}}return}
  c.t+=dt
  if(solo()){const o=c.bolas?.[0];if(!o){if(c.t>.8)abrir(0);return}if(!c.dicho&&c.t>.25){c.dicho=true;const cm=round(c.r*100),P=K.prefs.deportes??={},rec=P.petanca==null||cm<P.petanca;if(rec){P.petanca=cm;K.save()}g.mide(J,o.p);M.sonar('metro');ui.grita(rec?'¡Récord! '+cm+' cm':'A '+cm+' cm',(rec?'mio':'')+' abajo',2);M.gesto('yo',rec?'viva':'botes',1.6);opc.alMedir?.(cm,rec)}if(c.t>2.2||fuera){fuera=null;g.mide();abrir(0)}return}
  // Muy igualada: sale el metro y se mide una y luego la otra.
  if(c.mide){const m=[0,1].map(q=>s.bolas.filter(o=>o.de===q&&s.dentro(o)).sort((a,b)=>s.distancia(a)-s.distancia(b))[0]),q0=1-c.de
   if(c.paso===0&&c.t>.15){c.paso=1;M.sonar('metro');g.mide(J,m[q0].p);di('A ver… a ver…')}
   else if(c.paso===1&&c.t>1.0){c.paso=2;callado=0;M.sonar('metro',{tono:1.12});g.mide(J,m[c.de].p);marca(round(c.m[q0]*100)+'…')}
   else if(c.paso===2&&c.t>1.95){c.mide=false;c.t=.2;g.mide();const [x,y]=[round(c.m[c.de]*100),round(c.m[q0]*100)];marca(x===y?'¡Por un pelo!':'¡'+x+'!')}
   return}
  if(c.i<c.n&&c.t>.30){c.t=0;const o=c.bolas[c.i];g.cuentas[c.i]?.radio(R*1.75,o.p.x,o.p.z);if(g.cuentas[c.i])g.cuentas[c.i].visible=true;c.i++;s.puntos[c.de]=min(meta,s.puntos[c.de]+1);ui.tantos(s.puntos,c.de);son('palote',o.p.x,o.p.z,{tono:(c.de?.56:.75)*NOTAS[min(5,c.i-1)]});o.v.y=.9;o.duerme=false;o.calma=0;ui.gesto(c.de,'risa',1.4);ui.gesto(1-c.de,'pena',1.4);opc.alPunto?.(s.puntos)}
  if(c.i>=c.n&&c.t>.30&&!c.fiesta){c.fiesta=true;for(const a of A){a.que='mira';a.tension=0}if(c.de>=0){M.gesto(c.de?b.i:'yo',c.n>1?'viva':'puno',1.3);M.gesto(c.de?'yo':b.i,M.elige(['hombros','suspira']),1.2);callado=0;di(c.de?['','Una para mí.','Dos para mí.','¡Tres para mí!'][c.n]:c.n===3?'¡Las tres! ¡Qué abuso!':c.n>1?'Dos para ti.':'Una para ti.')}}
  if(c.fiesta&&(c.t>1.75||fuera)){fuera=null;M.calla(b.i);if(c.de<0)otraOFin();else{pon('abaco');corta=true;ui.ver(false)}}}
 function otraOFin(){if(s.puntos.some(n=>n>=meta)){pon('fin');corta=true;deja(0,-.62,ARO-2.0);deja(1,.80,ARO-1.7);ui.ver(true);return}
  const q=cuenta.de<0?abre:cuenta.de;corta=true;deja(q,.22*lado,ARO+.75);if(b)deja(1-q,LADO[0]*lado,LADO[1]);if(b)ui.ver(true);abrir(q)}
 function finTick(dt){
  const gana=s.puntos[0]>=meta;if(!hizo){hizo=1;encara(0,-.44,ARO-2.5,.30,ARO-4.6);encara(1,.50,ARO-2.42,-.30,ARO-4.6);M.sonar(gana?'musica-petanca':'palote',gana?{dura:3.4}:{tono:.42});ui.grita(gana?'¡Has ganado!':'Gana '+K.nombres[b.i],(gana?'mio':'')+' abajo',2.1);A[0].animo=gana?{contenta:1,risa:.55,ceja:.35}:{contenta:-.55,ceja:.35,tuerce:.25,aprieta:.15};A[1].animo=gana?{contenta:.5,ceja:.4}:{contenta:.9,risa:.35,ceja:.2};ui.gesto(0,gana?'risa':'pena',3);ui.gesto(1,gana?'sonrisa':'risa',3)}
  if(hizo===1&&t>.75){hizo=2;M.gesto('yo',gana?'viva':'suspira',2);M.gesto(b.i,gana?'aplaude':'jarras',2.2)}
  if(hizo===2&&t>1.9){hizo=3;callado=0;ui.ver(false);di(opc.dice?.(gana)||(gana?'Me has ganado bien.':'¿La revancha?'),{dur:2})}
  if(t>3.7||fuera){fuera=null;const f=opc.alAcabar,p=[...s.puntos],o=opc;K.soltar();f?.(gana,p,o)}}
 // ── La cámara: de lado, para que se vean el brazo, el vuelo y la bola que queda ──
 function encuadrar(a,dt){
  const alto=K.camera.aspect<.86,J=s.boliche?s.boliche.p:foco.set(0,Y,9.3),l=lado,car=que==='carga'&&modo==='apunta'?suave(tq/.7):0,z1=J.z;let o,m,fov,k=4.2
  if(corta){corta=false;M.ojoNuevo=true}
  if(modo==='abaco'){o=[.13*l,1.0,2.35-.10*t];m=[0,.80,.52];fov=alto?46:28;k=9}
  else if(modo==='cuenta'){const f=suave(t/2.6);o=alto?[J.x*.6+.22*l,1.62,z1-3.3+.25*f]:[J.x*.6+.36*l,1.42,z1-2.95+.25*f];m=[J.x*.6,alto?.56:.77,z1+.20];fov=alto?50:39;k=5}
  else if(modo==='fin'||modo==='saluda'){const f=suave(t/3);o=alto?[.20*l,1.20,ARO-6.7+.3*f]:[.36*l,1.16,ARO-6.25+.35*f];m=[.03,alto?.86:1.0,ARO-2.45];fov=alto?50:35;k=5}
  else if(modo==='juzga'&&reac&&t>.42){if(hizo!==2){hizo=2;M.ojoNuevo=true}o=alto?[-.25*l,1.35,ARO-5.4+.12*t]:[1.95*l,1.22,ARO-3.75+.12*t];m=[-.50*l,.84,ARO-.55];fov=alto?50:35;k=4}
  else if(modo==='corre'||modo==='juzga'||modo==='suelta'&&tq>.24||modo==='boliche'&&hizo){const c=lanzada?.bola?.p||J,cerca=suave(1-abs(c.z-z1)/2.6)*(modo==='boliche'?0:1);o=alto?[mez(.55,.85,cerca)*l,mez(2.6,1.9,cerca),z1+mez(4.6,2.5,cerca)]:[mez(3.5,2.25,cerca)*l,mez(2.2,1.62,cerca),z1+mez(3.5,1.95,cerca)];m=[J.x*.7,.16,mez(z1+1.15,z1+.12,cerca)];fov=alto?47:35;k=modo==='boliche'?2.4:3.3}
  else{o=alto?[(.62-.05*car)*l,2.95-.15*car,ARO+2.5-.25*car]:[(4.75-.25*car)*l,2.35-.12*car,ARO+.75-.25*car];m=alto?[.10*l,.20,mez(ARO,z1,.74+.04*car)]:[.10,.50-.06*car,mez(ARO,z1,.40-.03*car)];fov=alto?50:37;k=5.2}
  if(!alto)fov*=max(1,1.55/K.camera.aspect);if(alto)fov=min(60,fov*lim(.60/K.camera.aspect,1,1.18));M.camara(W(...o),W(...m),{fov,dt,k})}
 const motor={escena:null,cine:false,avanzar,encuadrar,cerrar,tecla:e=>esc.tecla(e),despeja:4,con:q=>q===b}
 return {entrar,cerrar,manto,barriendo:false,
  // ¿Se puede jugar en esa calle?
  libre(q){return !this.barriendo&&!(manto.tapada&&abs(q-calles[1])<.2)},abacos,get abierto(){return !!modo},get s(){return s},get modo(){return modo},get que(){return que},get tiraYo(){return tira===0},get cuenta(){return cuenta},ap,A,carga,tirar,
  apuntaA(x,z){ap.teclas=true;ap.x=x;ap.z=z},
  avanza(dt){if(!modo)abacos.avanza(dt)},limpiar(){if(modo)K.soltar();for(const i of [0,1])abacos.pon(1,i,0,true)}}
}
