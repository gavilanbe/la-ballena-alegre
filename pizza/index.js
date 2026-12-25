// El puesto de pizzas y su masa: quién los mueve, cuándo y qué se guarda.
import * as T from 'three'
import './sonidos.js'
import {crearMasa} from './masa.js'
import {crearVista,crearHilos,materialMasa,pieza} from './vista-masa.js'
import {conLuz,aMundo} from './taller.js'
import {crearJuego} from './jugar.js'
import {crearVuelo,crearPuntos,mirador} from './lanzar.js'
import {crearMigas} from './migas.js'
import {craneo} from './craneo.js'
import {crearMolde} from './molde.js'
import {elPuesto} from './puesto.js'
import {crearPorcion} from './porcion.js'
import {crearHacer} from './hacer.js'
import {crearRegalo} from './regalo.js'
import {crearGorriones} from './gorriones.js'
import {crearObsequio} from './obsequio.js'
import {crearDiana} from './diana.js'
import {techo} from '../entradas.js'
const {min,max,abs,sin,cos,exp,hypot,PI,random}=Math,lim=(v,a,b)=>v<a?a:v>b?b:v,elige=L=>L[random()*L.length|0],suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const DONDE=['bolsa','mano','cara'],VIDA=780 // segundos de juego que aguanta blanda
export function crearPizza(K,M){
 const masa=crearMasa(),vista=crearVista(masa,conLuz(materialMasa())),hilos=crearHilos(8),sitio=new T.Group(),matTrozo=materialMasa({dato:false}),trozo=new T.Mesh(pieza(2,{r:.0105,bulto:.16}),matTrozo),{puntos,marca}=crearPuntos()
 sitio.name='Masa en la mano';sitio.rotation.order='YXZ';sitio.visible=false;sitio.add(vista.malla,hilos.malla,trozo);trozo.visible=false;K.scene.add(sitio,puntos,marca);sitio.traverse(o=>{o.userData.masa=true})
 // `donde`: null (no hay), 'bolsa', 'mano', 'juego', 'cara', 'vuela' o 'suelo'.
 const D={masa,vista,hilos,sitio,trozo,puntos,marca,donde:null,harina:0,vol:masa.vol,figura:null,yaCabeza:false,t:0},v1=new T.Vector3(),v2=new T.Vector3()
 const migas=D.migas=crearMigas(K,M,matTrozo),E=()=>K.partida.masa||(K.partida.masa={v:0,r:0})
 D.molde=crearMolde(masa,sitio);D.vuelo=crearVuelo(K,M,D);const juego=D.juego=crearJuego(K,M,D)
 // Hasta dónde llega el pelo (o el gorro) de alguien: ahí se le queda la masa.
 const cabezas=new WeakMap();D.craneo=(c,raiz,otra)=>{let q=cabezas.get(c);if(!q||otra){q=craneo(c,raiz);cabezas.set(c,q)}return q}
 // ── Tenerla, guardarla y que se seque ──
 function guarda(){
  if(D.cargando)return;const e=E();if(D.donde==='tito'&&regalo.vieja)e.b=regalo.vieja;else if(!D.donde||D.donde==='tito'||D.donde==='horno')delete e.b
  else{const m=masa;let h=0,u=0;for(let i=0;i<m.N;i+=5){h+=m.harina[i];u+=m.mugre[i]}h/=m.N/5;u/=m.N/5;const suya=m.suelo;m.suelo=0;e.b={d:max(0,DONDE.indexOf(D.donde)),s:Math.round(lim(m.seca,0,.99)*99),h:Math.round(h*99),m:Math.round(u*99),g:Math.round(m.vol/D.vol*100),f:m.empaqueta()};m.suelo=suya;if(D.figura)e.b.n=D.figura;Object.assign(e.b,D.pega.empaqueta())}
  D.sucio=false;K.save()}
 // Masa nueva entre las manos.
 function nueva({harina=.5}={}){D.olvida();masa.suelo=0;masa.nueva();masa.vol=D.vol;D.figura=null;D.vieja=D.yaCabeza=false;D.aviso=0;for(let i=0;i<masa.N;i++)masa.harina[i]=harina*(.4+.6*max(0,masa.U[i*3+1]));D.pega.vacia(true);D.harina=harina;D.vuelo.quita();D.t=0;D.cazando=false;vista.pinta()}
 D.tira=()=>tira()
 // Esté donde esté, a la mochila y sin dejar rastro.
 D.alaBolsa=()=>{D.vuelo.quita();D.molde.quita();deja?.quitar();deja=null;D.cazando=false;D.de=null;K.scene.add(sitio);sitio.visible=false;sitio.scale.setScalar(1);masa.suelo=0;D.donde='bolsa';llevando=false;D.zurda=null;guarda()}
 function dale(o={}){nueva(o);D.donde=o.donde||'mano';E().r++;guarda()}
 function tira(){D.donde=null;D.vuelo.quita();D.molde.quita();sitio.visible=false;D.pega.vacia(true);D.figura=null;K.scene.add(sitio);M.cuerpo(null);llevando=false;guarda()}
 function seca(dt){
  if(!D.donde||/^(vuela|tito|horno)$/.test(D.donde))return;const m=masa;m.seca=min(1,m.seca+dt/(VIDA*(D.donde==='juego'?1:D.donde==='suelo'?.5:2)))
  if(m.seca>.62&&!D.aviso&&D.donde!=='bolsa'){D.aviso=1;M.dice('yo',D.donde==='juego'?'Se está secando…':'La masa se está quedando dura.',{dur:2})}
  if(m.seca>=1&&D.donde!=='juego'&&!K.activo){// Se acabó: migas, y que se las lleven los gorriones.
   sitio.getWorldPosition(v1);if(D.donde!=='bolsa')migas.suelta(v1,14);else migas.suelta(v1.set(K.p.x,K.p.y+.6,K.p.z),10);M.sonar('masaBulto');M.dice('yo','Se ha hecho migas. ¡Para los pájaros!',{dur:2.2});tira()}}
 // ── Encima mientras se pasea ──
 let llevando=false,anda=0;const antes=new T.Vector3(),vel=new T.Vector3(),ace=new T.Vector3()
 function lleva(dt){
  const m=masa;if(D.donde!=='mano'||K.activo){
   // Con las manos en otra cosa (pedir, sentarse, beber) no se queda colgada en el aire: vuelve a la mano al acabar.
   if(D.donde==='mano'&&K.activo&&!K.activo.motor?.conMasa)sitio.visible=false
   if(llevando&&!K.activo&&!porcion.donde){M.cuerpo(null)}llevando=false;D.zurda=null;return}
  // Al rato, o si hace falta la mano, a la mochila.
  anda+=dt;if(K.enBici||K.enAgua||K.modo||anda>(K.motion.speed>2.2?5:16)){if(!porcion.donde)M.cuerpo(null);D.zurda=null;llevando=false;D.donde='bolsa';sitio.visible=false;M.sonar('masaBulto',{fuerza:.5});guarda();return}
  if(!llevando){llevando=true;K.scene.add(sitio);sitio.visible=true;sitio.scale.setScalar(1);m.monta=0;m.suelo=0;m.apoyo=.044;antes.set(0,0,0);vel.set(0,0,0)}
  const paso=K.motion.speed,b=.012*sin(K.t*8)*min(1,paso);D.zurda={k:1,x:.17,y:.80+b,z:.21,rx:.2,ry:-.5,forma:'cuenco',fuera:.8};if(!porcion.donde)M.cuerpo({mano:q=>q>0?D.zurda:null})
  const h=M.mano('yo',1);K.player.root.updateMatrixWorld?.(true);v2.set(0,-.052,.0);h.localToWorld(v2);v2.y+=.018;if(antes.lengthSq()>0&&dt>0){ace.copy(v2).sub(antes).divideScalar(dt);v1.copy(ace).sub(vel).divideScalar(max(dt,.004)).clampLength(0,16);vel.copy(ace)}else v1.set(0,0,0);antes.copy(v2)
  const r=K.rumbo+PI,c=cos(r),s=sin(r);m.ax=-(v1.x*c-v1.z*s)*.35;m.az=-(v1.x*s+v1.z*c)*.35;m.ay=-v1.y*.35;const alto=max(.012,m.caja().y1);m.caida=lim(.050/alto,.35,1.35)*(1-.8*m.seca)
  sitio.position.copy(v2);sitio.rotation.set(0,r,0);m.paso(dt);vista.pinta();D.pega.pinta(dt)}
 D.saca=()=>{};D.alCerrar=o=>{masa.suelo=0;if(D.vuelo.activo||D.deTito||D.cazando||D.donde==='cara'||!D.donde)return guarda();if(D.donde==='suelo')return;K.scene.add(sitio);D.donde='mano';anda=0;guarda()}
 // Al suelo: se le pega la pinaza por donde ha dado.
 D.alSuelo=(p,v)=>{
  M.sonar('masaPlof',{x:p.x,z:p.z});M.golpe(.008);if(D.mesa?.(p.x,p.y,p.z)>-9){// En la cocina de Tito no hay pinaza: harina.
   M.motas({x:p.x,y:p.y+.02,z:p.z},{n:10,color:['#fffaf0','#f4ead6'],vel:.6,sube:.3,cae:1.2,roza:2.2,dur:.7,tam:.024,crece:2,alfa:.6,suave:true});for(let i=0;i<masa.N;i++)masa.harina[i]=min(1,masa.harina[i]+.25*random());return}
  const fuera=techo(p.x,p.z)===Infinity,n=D.pega.agujas.filter(q=>!q.suya).length,L=[];M.motas({x:p.x,y:p.y+.02,z:p.z},{n:fuera?12:6,color:['#b98a55','#d9c39a','#8d6a3c'],vel:.9,sube:.7,cae:2.6,roza:1.6,dur:.6,tam:.034,crece:1,alfa:.9,forma:fuera?'aguja':undefined})
  const m=masa;for(let i=0;i<m.N;i++){const y=m.U[i*3+1];m.mugre[i]=min(1,m.mugre[i]+(fuera?.55:.35)*(.45+.55*random())*(y<.35?1:.25))}
  if(fuera)for(let k=n;k<9;k++){let i=random()*m.N|0;for(let q=0;q<9&&m.nor[i*3+1]<.15;q++)i=random()*m.N|0;D.pega.aguja(i,.035+.030*random(),1.15+.3*random())}}
 // ── En el suelo, por ahí: se recoge ──
 let deja=null
 D.quieta=()=>{if(D.enPuesto?.())return;K.scene.attach(sitio);D.donde='suelo';const p=sitio.position;p.y=M.suelo(p.x,p.z)+.002;pon();guarda()}
 function pon(){deja?.quitar();const p=sitio.position;deja=M.sitio({x:p.x,z:p.z,r:1.4,texto:'Recoger la masa',icono:'pizza',prio:-2.9,altura:.55,permite:q=>D.donde==='suelo'&&abs(q.y-p.y)<.8,usa(){recoge()}})}
 function recoge(){
  const s={t:0,cogida:false,x0:K.p.x,z0:K.p.z},p=sitio.position.clone(),a=Math.atan2(p.x-K.p.x,p.z-K.p.z),l=hypot(p.x-K.p.x,p.z-K.p.z);let x1=s.x0,z1=s.z0;deja?.quitar();deja=null
  // Se arrima hasta donde se pueda andando: si ha caído detrás de una valla, basta con estirar el brazo.
  for(let k=1;k<=10;k++){const x=mez(s.x0,p.x-sin(a)*.30,k/10),z=mez(s.z0,p.z-cos(a)*.30,k/10);if(M.choca({x,z},K.p.y+.2,.22)||abs(M.suelo(x,z)-K.p.y)>.3)break;x1=x;z1=z}
  // Agachada, la cámara de paseo se le mete en el pelo: se pone a su lado, donde nada tape.
  const [cx,cz]=mirador(M,{x:p.x,y:p.y+.4,z:p.z},[1.15,-1.15,.8,-.8,1.55,-1.55,.5,-.5,2.1,-2.1].flatMap(g=>[1.75,1.3].map(d=>[p.x+sin(a+PI+g)*d,p.z+cos(a+PI+g)*d])),p.y+.9,.4)
  const mo={cine:true,conMasa:true,conPorcion:true,despeja:1,abrir(){},cerrar(){M.cuerpo(null);if(D.donde==='suelo'){K.scene.add(sitio);D.donde='mano';anda=0}},tecla(e){if(e.code==='Escape')K.soltar()},
   avanzar(dt){s.t+=dt;const u=suave(s.t/.28);if(l>.34){K.p.x=mez(s.x0,x1,u);K.p.z=mez(s.z0,z1,u);if(u<1)K.anda(1.3,dt)}K.rumbo+=M.vuelta(a-K.rumbo)*(1-exp(-14*dt));const b=suave((s.t-.16)/.26)*(1-suave((s.t-.66)/.28));if(!s.cogida&&s.t>.50){s.cogida=true;M.sonar('masaSale');D.donde='mano'}
    if(s.cogida){const h=M.mano('yo',1);h.localToWorld(v2.set(0,-.052,0));v2.y+=.018;sitio.position.lerp(v2,1-exp(-24*dt));if(D.masa.forma!=='churro'){masa.redondea(1-exp(-7*dt),{aplana:.88});masa.acerca(1-exp(-9*dt))}masa.paso(dt);vista.pinta();D.pega.pinta(dt)} // La recoge haciéndola una pella: del resbalón sale larga como una lengua.
    M.cuerpo({agacha:.92*b,inclina:.42*b,nuca:.2*b,mano:q=>q>0?{k:max(b,.4),x:.06,y:mez(.80,.14,b),z:.30,rx:.5*b,ry:-.4,forma:'cuenco',fuera:.8}:{k:b*.8,x:-.10,y:mez(.7,.42,b),z:.12,forma:'libre',fuera:.9}});if(s.t>1.0){M.luego(0,()=>{if(K.activo?.motor===mo){K.soltar();anda=0;abre()}})}return 'idle'},encuadrar(_,dt){const v=K.camera.aspect<1;M.camara([cx,p.y+.95,cz],[p.x,p.y+.42+.25*suave((s.t-.6)/.4),p.z],{fov:v?60:46,dt,k:7})}}
  M.desdeAqui();K.motor(mo,'')}
 // Le ha caído a alguien en la cabeza: se la quita y la devuelve.
 D.cabezas=p=>{const L=[];for(const b of K.gente)if(!b.wet&&abs(b.p.x-p.x)<1&&abs(b.p.z-p.z)<1&&b.actor?.cabeza){b.actor.cabeza.getWorldPosition(v1);L.push({x:v1.x,y:v1.y+.12,z:v1.z,r:.24,b,c:b.actor.cabeza})}for(const o of M.gentio.vivos)if(!o.fuera&&abs(o.p.x-p.x)<1&&abs(o.p.z-p.z)<1&&o.actor?.cabeza){o.actor.cabeza.getWorldPosition(v1);L.push({x:v1.x,y:v1.y+.12,z:v1.z,r:.24,o,c:o.actor.cabeza})}return L}
 D.enCabeza=c=>{const di=elige(['¡Eh! ¿Quién ha sido?','¿Está lloviendo pizza?','¡Uy! ¿Qué me ha caído?','¡Mi peinado!']);if(c.b){M.humor?.(c.b.i,{sorpresa:1.2});M.dice(c.b.i,di,{dur:1.7})}else if(c.o){M.gentio.G?.gesto?.(c.o,'susto',1.6);M.gentio.boca?.(c.o);if(c.o.boca)M.dice(c.o.boca,di,{dur:1.7})}D.risas(false,c)}
 D.devuelve=c=>{K.scene.attach(sitio);D.vuelo.quita();D.donde='vuela';D.cazando=true;M.mirar?.(c.x,c.z,1);masa.redondea(1);masa.caida=0;M.sonar('masaZumba',{x:c.x,z:c.z});if(!c.tito)M.dice(c.b?c.b.i:c.o?.boca||'yo',elige(['¡Toma, que se te ha caído!','¡Ahí va, artista!']),{dur:1.5})
  M.anima(.85,(u,dt)=>{const r=K.rumbo;v2.set(K.p.x+sin(r)*.30,K.p.y+1.0,K.p.z+cos(r)*.30);const a=D.de||(D.de=sitio.position.clone());sitio.position.lerpVectors(a,v2,u);sitio.position.y+=1.1*4*u*(1-u)*.5;sitio.rotation.x+=dt*7;masa.paso(max(dt,.001));vista.pinta()},()=>{D.de=null;D.cazando=false;sitio.rotation.set(0,K.rumbo+PI,0);M.sonar('masaCaza');D.donde='mano';anda=0;if(K.activo?.motor===juego){D.vuelve();}else K.scene.add(sitio)})}
 // Quien pasa cerca y te ve con eso en la cara, se ríe.
 let rie=0
 D.risas=(yo,menos)=>{let n=0;const L=[...K.gente.filter(b=>!b.wet&&!b.orden&&hypot(b.p.x-K.p.x,b.p.z-K.p.z)<7&&b!==menos?.b)].slice(0,4);L.forEach((b,i)=>M.luego(.15+.14*i,()=>{M.gesto(b.i,'risa',1.8);M.humor?.(b.i,{contento:1})}));n+=L.length;n+=M.gentio.jalea?.({x:K.p.x,z:K.p.z},8,{gesto:['risa','barriga'],dur:1.8})||0;if(n)M.sonar('risita',{delay:.25,x:K.p.x+1.2,z:K.p.z+1.2,tono:.9+.3*random()});return n}
 function cara(dt){
  if(D.donde!=='cara')return;if(K.enAgua){D.alaBolsa();M.dice('yo','¡La masa! Menos mal, a la mochila.',{dur:1.8});return}
  if(!K.activo&&(rie-=dt)<0){rie=5+4*random();if(D.risas(true)&&random()<.3)M.dice('yo',elige(['¿De qué se ríe todo el mundo?','Buenas tardes. ¿Pasa algo?']),{dur:1.8})}
  if(masa.molde){masa.ax=masa.ay=masa.az=0;masa.paso(dt);vista.pinta()}D.pega.pinta(dt)}
 D.miga=(x,y,z)=>migas.suelta(v1.set(x,y,z),3)
 // ── Sacarla donde sea ──
 function puede(){return /^(bolsa|mano|cara)$/.test(D.donde||'')&&!M.absorto&&!K.activo&&!K.modo&&!K.panel&&!K.enBici&&!K.enAgua&&K.enSuelo}
 function abre(){if(!puede())return false;if(porcion.donde)porcion.engulle();if(D.donde==='cara'){D.molde.suelta();K.scene.attach(sitio);if(masa.forma==='churro')masa.recto=true}M.cuerpo(null);llevando=false;K.motor(juego,'');juego.abrir();return true}
 let quieto=0,perdida=0;const yo=M.sitio({x:0,z:0,r:3,encima:true,texto:()=>D.donde==='cara'?'Quitarse la masa':'Jugar con la masa',icono:'pizza',prio:.96,altura:1.2,delante:false,permite:()=>puede()&&(D.donde!=='bolsa'||quieto>1.1),usa(){abre()}})
 const puesto=elPuesto();puesto.tito.conecta(K,M);const porcion=crearPorcion(K,M,D),hacer=crearHacer(K,M,D,puesto,porcion),regalo=crearRegalo(K,M,D,puesto,porcion,{nueva,abre,guarda,carga:b=>o.carga(b)});hacer.regalo=regalo
 // El borde que se tira, las migas y la masa que nadie vigila: de todo eso se encargan ellos.
 const gorriones=D.gorriones=crearGorriones(K,M,D,matTrozo);gorriones.vale=()=>!K.activo||K.activo.motor===juego||K.activo.motor===porcion.cine;porcion.alTirar=(p,r)=>gorriones.tira(p,r)
 // Llevarle la figura para que la hornee: con algo hecho, es lo primero que se ofrece.
 const LA={gato:'el gato',conejo:'el conejo',ballena:'la ballena',caracol:'el caracol',serpiente:'la serpiente',rosquilla:'la rosquilla',cara:'la carita',estrella:'la estrella',erizo:'el erizo',tortuga:'la tortuga',luna:'la luna'},[hx,,hz]=aMundo(-.04,0,1.05)
 const hornea=M.sitio({x:hx,z:hz,r:2.2,texto:()=>D.figura?'Hornear '+LA[D.figura]:'Hornear la masa',icono:'pizza',prio:.1,altura:1.35,permite:p=>/^(bolsa|mano)$/.test(D.donde||'')&&p.x<242.62&&puede(),usa(){hacer.hornea()}})
 // Arrimada al mostrador, la cámara no cabe delante de ella: se pone por dentro del puesto, que es de donde mejor se le ve la cara. `quiere`: a cuántos metros iría.
 // Con la cámara dentro del puesto, lo que queda entre medias no se pinta: ni la albahaca, ni los vasos, ni Tito yendo y viniendo. Se pide en cada fotograma; en cuanto nadie lo pide, `tick` lo devuelve.
 const cerca0=K.camera.near;let corte=false;const ponCerca=n=>{const c=K.camera;if(c.near!==n){c.near=n;c.updateProjectionMatrix()}};D.corta=n=>{corte=true;ponCerca(n)}
 D.desdeDentro=quiere=>{const lx=K.p.z-puesto.grupo.position.z,lz=puesto.grupo.position.x-K.p.x;return lz>.3&&lz<1.9&&lx>-.95&&lx<1.5&&sin(K.rumbo)>.5?{g:PI/2+(lx>.9?-.18:.10),d:min(quiere,lz+.28)}:null}
 const obsequio=crearObsequio(K,M,D,{LA,guarda,puede});D.suelta_=()=>{llevando=false;D.zurda=null};
 // Tirársela a Tito: la caza, se le queda de gorro o entra en el horno.
 const diana=D.diana=crearDiana(K,M,D,puesto,hacer);D.reposa=()=>{anda=0}
 const o={D,juego,migas,puesto,porcion,hacer,regalo,gorriones,obsequio,diana,pide:()=>hacer.pide(),dale,tira,abre,hornea:()=>hacer.hornea(),puede,guarda,asoma:0,lado:1,get donde(){return D.donde},
  juega(){if(!D.donde)dale({donde:'mano'});return abre()},
  tick(dt){
   if(corte)corte=false;else ponCerca(cerca0)
   // Yendo hacia el mostrador, cuánto se asoma la cámara de paseo y por qué lado se ve mejor a Tito. Si llama desde lejos, basta con subir un poco.
   {const lx=K.p.z-puesto.grupo.position.z,lz=puesto.grupo.position.x-K.p.x,d=puesto.tito.root.position.x-lx;o.asoma=K.activo||K.enBici||K.modo||lz<.4||abs(lx-.3)>4?0:max(lim((9-lz)/2.5,0,1),regalo.fase==='ofrece'&&lz<18?.62:0)*lim((sin(K.guinada)-.5)/.25,0,1);o.lado+=((abs(d)<.15?1:Math.sign(d))-o.lado)*(1-exp(-1.4*dt))}
   D.t+=dt;quieto=K.motion.speed<.15?quieto+dt:0;yo.x=K.p.x;yo.z=K.p.z;hornea.prio=D.figura?-1.5:.1;seca(dt);lleva(dt);cara(dt);migas.tick(dt);gorriones.tick(dt);obsequio.tick(dt);diana.tick(dt);regalo.tick(dt);porcion.tick(dt)
   if(D.vuelo.activo&&K.activo?.motor!==juego)D.vuelo.tick(dt);else if(D.vuelo.activo)D.vuelo.tick(dt)
   // Por si acaso: si se queda por el aire sin nadie que la lleve, a la mochila.
   if(D.donde==='vuela'&&!D.vuelo.activo&&!D.cazando&&!(D.deTito&&(diana.cola||!puesto.ocupado))||D.donde==='juego'&&!K.activo?.motor){if((perdida+=dt)>1.5){diana.limpiar();D.alaBolsa()}}else perdida=0
   if((D.reloj=(D.reloj||0)+dt)>30){D.reloj=0;if(/^(bolsa|mano|cara)$/.test(D.donde||''))guarda()}},
  limpiar(){D.cazando=false;D.de=null;if(K.activo?.motor===juego||K.activo?.motor===hacer)K.soltar();regalo.limpiar();porcion.limpiar();migas.limpiar();gorriones.limpiar();obsequio.limpiar();diana.limpiar();if(D.vuelo.activo||/^(suelo|cara|vuela)$/.test(D.donde||'')){D.vuelo.quita();D.molde.quita();K.scene.add(sitio);D.donde=D.donde?'bolsa':null}deja?.quitar();deja=null;sitio.visible=false;if(llevando){M.cuerpo(null);llevando=false}},
  // Lo que estaba guardado, otra vez en la mochila o en la mano.
  carga(b){masa.suelo=0;masa.nueva();masa.vol=D.vol*b.g/100;if(b.f)masa.desempaqueta(b.f);masa.seca=b.s/99;for(let i=0;i<masa.N;i++){masa.harina[i]=b.h/99;masa.mugre[i]=b.m/99}D.donde=DONDE[b.d]==='cara'?'bolsa':DONDE[b.d];D.vieja=true;anda=0;D.figura=b.n&&b.n!=='bola'?b.n:null;D.pega.desempaqueta(b);vista.pinta();D.pega.pinta(0)},
  cargar(){D.cargando=true;this.limpiar();D.cargando=false;D.olvida();D.donde=null;D.pega.vacia(true);D.figura=null;const b=K.partida.masa?.b;puesto.panes.pinta(K.partida.masa?.p,K.nombre());if(b)this.carga(b)}}
 o.cargar();return o}
