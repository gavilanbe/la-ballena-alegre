// La gente de fondo: quién ocupa cada sitio, cuándo se monta y cómo atiende a quien pasa.
// Dónde hay gente lo dicen las estampas (estampas.js); qué hace cada cual, los oficios (oficios.js);
// quién es cada cual, el reparto (figurantes.js). Aquí no hay nada de ningún sitio en concreto.
import * as T from 'three'
import {crearExtra} from '../../extras.js'
import {contact} from '../../mundo.js'
import {GESTOS} from '../../gestos.js'
import {add,quitar} from '../../fisica.js'
import {FIGURANTES,figurante,deEdad} from './figurantes.js'
import {OFICIOS} from './oficios.js'
import {POSTURAS} from './posturas.js'
import {ESTAMPAS} from '../estampas.js'
import {HOLAS,holaDe,idioma} from './holas.js'
import {crearLejanos} from './lejanos.js'
import {crearPaso} from './paso.js'
import {crearChubasco,huye} from './chubasco.js'
const {hypot,atan2,sin,cos,min,max,abs,exp,PI,random,floor}=Math
const vuelta=a=>atan2(sin(a),cos(a)),lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
// Un número de 0 a 1 que sale siempre igual para la misma cosa: cada sitio tiene siempre a la misma gente.
export const azar=(k,n=0)=>{const x=sin(k*127.1+n*311.7+.5)*43758.5453;return x-floor(x)}
const ENTRA=60,SALE=72

export function crearGentio(K,M){
 const plazas=[],vivos=[],armario=[],cola=[],porId=Object.fromEntries(FIGURANTES.map(f=>[f.id,f]))
 const sombra=contact(K.scene,.91);sombra.visible=false;sombra.name='Contacto · gente'
 const marco=new T.Frustum(),mp=new T.Matrix4(),bola=new T.Sphere(new T.Vector3(),1.7),v1=new T.Vector3()
 let lejanos=null,censado=false,mira=0,px=0,pz=0,ultimoHola=-99,ultimaVoz=-99,saludaba=9,cerca=null,apagado=false,tocan=0
 const tope=()=>K.prefs.eco?9:K.tactil?13:20
 // Lo que un oficio puede pedir.
 const G={K,M,T,azar,POSTURAS,lim,sv,hacia,vuelta,
  // Una cosa colgada de alguien: 0 o 1 es una mano, y si no, 'raiz', 'pecho', 'cabeza', 'mundo' o la articulación que sea.
  cuelga(o,m,de='raiz',x=0,y=0,z=0){const r=o.actor.root;m.position.set(x,y,z)
   if(de==='mundo'){const g=r.rotation.y;m.position.set(r.position.x+x*cos(g)+z*sin(g),r.position.y+y,r.position.z-x*sin(g)+z*cos(g));m.rotation.y+=g;K.scene.add(m)}
   else(de.isObject3D?de:de==='raiz'?r:de==='cabeza'?o.actor.cabeza:de==='pecho'?M.pecho(o):o.actor.manos[de]).add(m)
   o.cosas.push(m);return m},
  // Una mancha de sombra para lo que va por el aire.
  sombra(o,r){const m=new T.Mesh(sombra.geometry,sombra.material.clone());m.rotation.x=-PI/2;m.name='Sombra de pelota';const g=new T.Group();m.scale.setScalar(r/.45);g.add(m);g.material=m.material;K.scene.add(g);o.cosas.push(g);return g},
  descuelga(o,m){const i=o.cosas.indexOf(m);if(i>=0)o.cosas.splice(i,1);m.parent?.remove(m)},
  suena(o,id,op={}){if(o.d<(op.hasta||15)&&!K.panel)M.sonar(id,{x:o.p.x,z:o.p.z,y:o.p.y,...op})},
  // Con un juego entre manos, el resto habla bajito.
  dice(o,texto,op){const m=K.activo?.motor;if(m&&!m.dos?.includes(o))return null;boca(o);return M.dice(o.boca,texto,op)},
  gesto(o,n,dur){if(!GESTOS[n])return DEBUG&&console.error('No existe el gesto '+n);o.actor.director.forzar(n,dur)},
  // Cambia de postura fundiendo una en otra.
  postura(o,clave,op={},tarda=.9,bote=0){const p=o.pose.postura={...op,hace:POSTURAS[clave],clave:clave+(++o.cambios),tarda,bote};p.mira=o.cerca;return p},
  mates:o=>vivos.filter(q=>q!==o&&o.q.grupo&&q.q.grupo===o.q.grupo),
  // ¿Le da la espalda a quien juega?
  saluda
 }
 // Quién va a cada sitio: el mismo tipo nunca dos veces a la vista.
 function censo(){
  censado=true;plazas.length=0
  for(const e of ESTAMPAS)for(const s of e.sitios(M,azar)){if(DEBUG&&!OFICIOS[s.oficio])console.error('No existe el oficio '+s.oficio);plazas.push({n:plazas.length,e,lugar:e.lugar||'calle',hora:e.hora,...s})}
  for(const q of plazas){
   const L=q.quien?[].concat(q.quien):deEdad(...(q.edad||['joven','mayor','abuelo'])).map(f=>f.id),k0=azar(q.n,3)*L.length|0;let nota=-1
   for(let k=0;k<L.length;k++){const id=L[(k+k0)%L.length];let d=60;for(const o of plazas)if(o.id===id&&o!==q)d=min(d,hypot(o.x-q.x,o.z-q.z));if(d>nota){nota=d;q.id=id}if(d>=60)break}
   q.sem??=azar(q.n,7)*4|0;q.a??=0}
  for(const e of ESTAMPAS)e.decorado?.(K,M)
  lejanos=crearLejanos(K,plazas,OFICIOS)
 }
 // A quien no ha llegado a tiempo, o está lejos, lo hace su silueta.
 function siluetas(){const C=K.camera.position;for(const q of plazas)lejanos.pon(q,!q.o&&q.toca&&hypot(q.x-C.x,q.z-C.z)>21,q.y??(q.suelo??=M.suelo(q.x,q.z)))}
 const toca=q=>{const h=q.hora||'dia',t=K.oscuro>.5?'noche':K.dia>.5?'tarde':'dia';return h==='siempre'||(Array.isArray(h)?h.includes(t):h===t)}
 function elige(salto){
  const C=K.camera.position,N=tope(),L=[]
  for(const q of plazas){q.d=min(hypot(q.x-K.p.x,q.z-K.p.z),hypot(q.x-C.x,q.z-C.z));q.quiere=false;q.toca=toca(q)&&!(q.permite&&!q.permite(M,K))&&!chubasco.vacia(q);if(q.toca&&q.d<(q.o?SALE:ENTRA))L.push(q)}
  // Lo más cercano primero; con quien se puede jugar tiene ventaja (`prefiere`, en metros), y más si se le está buscando.
  const buscado=M.ratos?.pedido&&M.ratos.por[M.ratos.pedido]?.oficio;for(const q of L)q.peso=q.d-(q.o?5:0)-(OFICIOS[q.oficio].prefiere||0)-(q.oficio===buscado?30:0)
  L.sort((a,b)=>a.peso-b.peso);let n=0
  // Un grupo va entero o no va.
  for(const q of L){if(q.quiere||n>=N)continue;const g=q.grupo?L.filter(o=>o.grupo===q.grupo):[q];if(q.grupo&&g.length<plazas.filter(o=>o.grupo===q.grupo).length)continue;for(const o of g){o.quiere=true;n++}}
  for(const o of [...vivos]){if(o.fuera||o.q.quiere||o.suelta)continue;const g=o.q.grupo?vivos.filter(q=>q.q.grupo===o.q.grupo):[o];if(salto||g.every(q=>!q.seve||q.dc>58))g.forEach(baja)}
  cola.length=0;for(const q of L)if(q.quiere&&!q.o&&!chubasco.espera(q)&&hypot(q.x-K.p.x,q.z-K.p.z)>1.5&&(salto||!K.empezada||q.d>(q.lejana?.ve?22:40)||!M.enPantalla(q.x,q.z,.6)))cola.push(q)
  if(salto)while(cola.length){const q=cola.shift();if(!q.o)sube(q)}
 }
 // ── El guardarropa: quien se va queda colgado por si vuelve ──
 function viste(id,sem,lugar){
  const clave=id+sem+lugar;for(let i=armario.length-1;i>=0;i--)if(armario[i].clave===clave)return armario.splice(i,1)[0] // El último en irse: si vuelve enseguida, está como estaba.
  const a=crearExtra(200+(++tocan),figurante(id,sem,lugar));a.clave=clave;a.root.name='Figurante · '+id
  const m=a.cuerpo.malla.material;m.transparent=m.forceSinglePass=true;m.alphaTest=.024
  a.sombra=sombra.clone();a.sombra.material=sombra.material.clone();a.sombra.visible=false;K.scene.add(a.sombra);K.sombrea?.(a.root,true);return a}
 function cuelgaRopa(a){a.root.visible=a.sombra.visible=false;K.scene.remove(a.root);armario.push(a);if(armario.length>(K.tactil?10:18)){const v=armario.shift();K.sombrea?.(v.root,false);K.scene.remove(v.sombra);v.sombra.material.dispose();v.cuerpo.retirar()}}
 // Pone a alguien en escena. `q` es su sitio; `mas`, lo que quiera añadir quien llama. Si ya estaba a la vista haciendo
 // otra cosa, `funde:{s,desde}`: los segundos que tarda en pasar de una a otra y dónde tenía la cadera.
 function sube(q,mas){
  const f=OFICIOS[q.oficio],a=viste(q.id,q.sem,q.viste||(q.lugar==='playa'?f.viste:0)||q.lugar),r=a.root,ficha=porId[q.id]
  const o={q,f,actor:a,ficha,p:r.position,i:q.n??tocan,n:tocan,az:k=>azar((q.n??tocan)+.37,k),cosas:[],t:20*azar(q.n??tocan,11),acum:0,cerca:0,fija:0,harta:0,mirando:false,holaT:-1,saludos:0,cambios:0,turno:0,d:99,dc:99,seve:false,boca:{p:new T.Vector3(),eyes:.05,i:tocan},
   pose:{speed:0,walked:0,grounded:true,action:'idle',lookYaw:0,lookPitch:0,detalle:0},op:{...q.op},adelanta:0,...mas}
  if(DEBUG)for(const k of ['f','p','q','n','actor','ficha','cosas','pose','az','boca'])Object.defineProperty(o,k,{writable:false}) // Lo que un oficio no puede pisar.
  o.hombro=a.altura;r.position.set(q.x,q.y??M.suelo(q.x,q.z),q.z);r.rotation.set(0,q.a,0);r.visible=false;K.scene.add(r)
  if(a.cuerpo.malla.material.opacity!==1){a.cuerpo.malla.material.opacity=1;a.cuerpo.opacidad()}
  o.pose.hace=(c,t,dt,J)=>{f.hace?.(c,t,dt,J,o,G);manoAlta(o,c)}
  f.prepara?.(o,G);o.adelanta=f.adelanta??0;sombrea(o)
  const b=f.bulto;if(b&&!q.pasa){const g=q.a,[w,l,h,x=0,z=0]=b;o.muro=add(q.x+x*cos(g)+z*sin(g),q.z-x*sin(g)+z*cos(g),w,l,-g,h)}
  if(o.funde){o.pose.funde=o.funde.s;o.pose.desde=o.funde.desde}else for(let k=0;k<(f.previo??24);k++)f.tick?.(o,1/24,G)
  a.update(o.t,0,o.pose)
  q.o=o;vivos.push(o);return o
 }
 function baja(o){
  const i=vivos.indexOf(o);if(i<0)return;vivos.splice(i,1);o.fuera=true;if(o.q.o===o)o.q.o=null;o.f.quita?.(o,G);for(const m of o.cosas)m.parent?.remove(m);o.cosas.length=0;if(o.muro)quitar(o.muro);M.calla(o.boca);if(cerca===o)cerca=null;cuelgaRopa(o.actor)}
 // La mancha de contacto: redonda de pie, larga tumbado.
 function sombrea(o){const s=o.actor.sombra,[w,l,z]=o.f.mancha||[.9,.9,0];s.rotation.set(-PI/2,0,-o.p.y*0);s.rotation.set(-PI/2,0,o.actor.root.rotation.y);s.scale.set(w,l,1);s.material.opacity=1;o.manchaZ=z}
 function boca(o){o.actor.cabeza.getWorldPosition(o.boca.p);o.boca.p.y+=.10;return o.boca}
 // De pie o en una silla, la mano se levanta por encima de lo que esté haciendo.
 const POLO=[1,-.4,-.3],OJOS=[-.1,.05,1],MANO={agarre:.02,abre:.7},donde=[0,0,0],dedos=[0,.95,.10]
 function manoAlta(o,c){const k=o.hola;if(!(k>.002)||o.pose.postura)return;const s=o.f.manoLibre??1,v=sin(o.t*9.5),m=c.manos[s<0?0:1];m.w*=1-k;donde[0]=.42+.10*v;donde[1]=.55;donde[2]=.42;dedos[0]=.10+.30*v;c.libre(s,k,donde,dedos,OJOS,POLO,MANO)}
 function saluda(o,voz){if(o.f.saluda===false&&!voz)return;if(o.holaT<0||o.holaT>1.2)o.holaT=0;o.saludos++;o.f.alSaludar?.(o,G);if(voz)G.dice(o,voz,{dur:1.7})}

 // Lo que le ha llamado la atención (M.mirad). Se tarda un poco en verlo, y luego no se mira otra cosa.
 function pasma(o,dt){
  const w=o.pasmo;if(!w||(w.en-=dt)>0)return null
  if((w.t-=dt)<=0){o.pasmo=null;return null}
  if(!w.ya){w.ya=true;o.actor.director.animo?.({sorpresa:w.asombro});if(w.gesto&&!o.pose.postura&&!o.pose.silla)G.gesto(o,w.gesto,min(2.4,w.t))}
  return w}

 // ── En cada fotograma ──
 function avanza(o,dt){
  const {f,pose,actor}=o,r=actor.root,C=K.camera.position,g=r.rotation.y,q=r.position
  const hx=q.x+sin(g)*o.adelanta,hz=q.z+cos(g)*o.adelanta;o.d=hypot(K.p.x-hx,K.p.z-hz);o.dc=hypot(C.x-q.x,C.y-q.y,C.z-q.z)
  const w=pasma(o,dt);f.mueve?.(o,dt,G);bola.center.set(q.x,q.y+.6,q.z);o.seve=G.todos||o.dc<(K.prefs.eco?46:66)&&marco.intersectsSphere(bola)
  r.visible=o.seve;actor.sombra.visible=o.seve&&f.mancha!==null&&o.dc<44;o.acum+=dt
  if(!o.seve){if(f.siempre)f.tick?.(o,dt,G),o.acum=0;else o.acum=min(o.acum,.25);return}
  // ── Atender: se tarda un poco en ver a quien llega, y nadie se queda mirando para siempre ──
  const ty=vuelta(atan2(K.p.x-hx,K.p.z-hz)-g),ve=f.tumbado||abs(ty)<(o.mirando?2.1:1.75),quiere=!w&&f.atiende!==false&&K.empezada&&!K.modo&&o.d<(o.mirando?5.6:f.lejos||4.4)&&abs(K.p.y-q.y)<1.4&&(ve||o.d<1.5||o.hola>0)
  if(quiere){o.fija+=dt;if(o.fija>7+4*o.az(21)&&K.motion.speed<.3){o.harta=9;o.fija=0}}else o.fija=max(0,o.fija-2*dt)
  if(o.harta>0)o.harta-=dt
  o.mirando=quiere&&!(o.harta>0&&!(o.holaT>=0))&&(o.fija>.18+.4*o.az(22)||o.holaT>=0);const antes=o.cerca;o.cerca=hacia(o.cerca,o.mirando?1:0,o.mirando?5:2.4,dt);if(o.cerca<.003)o.cerca=0
  if(o.mirando&&antes<.5&&o.cerca>=.5)f.alLlegar?.(o,G)
  // Una de cada tantas veces, saluda sin que nadie se lo pida.
  if(o.mirando&&!o.saludos&&o.fija>.7&&f.saluda!==false&&o.t-0>0&&o.reloj()-ultimoHola>9&&o.az(23)<.62&&!M.absorto&&!K.activo){ultimoHola=o.reloj();saluda(o,o.az(24)<.5&&o.reloj()-ultimaVoz>24?(ultimaVoz=o.reloj(),holaDe(idioma(o.ficha.id),0,K.dia>.5)):null)}
  if(o.holaT>=0){o.holaT+=dt;if(o.holaT>2.1){o.holaT=-1;o.hola=0}else o.hola=sv(o.holaT/.30)*sv((2.1-o.holaT)/.38)}else o.hola=0
  const post=pose.postura;if(post){post.mira=o.cerca;post.saluda=o.hola*(f.saludoTumbado??1)}
  // ── Los ojos ──
  const hy=q.y+(f.ojos??(pose.silla?pose.silla+.52:.92))*1,[ly,lp]=w?[vuelta(atan2(w.p.x-q.x,w.p.z-q.z)-g),lim(atan2(hy-(w.p.y??hy),max(.6,hypot(w.p.x-q.x,w.p.z-q.z))),-.85,.5)]:o.vista||QUIETA,k=o.cerca>.04&&!f.ciego&&!w?1:0,yy=k?ty:ly,pp=k?lim(atan2(hy-K.p.y-1.05,max(.6,o.d)),-.9,.5):lp
  pose.lookYaw=vuelta(pose.lookYaw+vuelta((f.tumbado||!k?yy:lim(yy,-1.35,1.35))-pose.lookYaw)*(1-exp(-(k?9:4)*dt)));pose.lookPitch=hacia(pose.lookPitch,pp,k?8:4,dt)
  // ── De lejos se mueve a menos pasos ──
  const cada=o.dc<17?0:o.dc<30?1/42:o.dc<44?1/24:1/13;if(o.acum<cada-.002&&!f.fino)return
  const h=min(.2,o.acum);o.acum=0;o.t+=h;f.tick?.(o,h,G)
  const u=lim((196-o.dc*o.dc)/180);pose.detalle=G.todos?1:u*u*(3-2*u)
  // Quien se cruza con la cámara se vuelve de humo.
  const mat=actor.cuerpo.malla.material,op=(hypot(C.x-q.x,C.y-q.y-.85,C.z-q.z)<1.0||M.estorba?.(q))&&!K.modo?0:1;if(mat.opacity!==op){mat.opacity=M.cortando||abs(mat.opacity-op)<.03?op:hacia(mat.opacity,op,op?7:20,h);actor.cuerpo.opacidad();const si=mat.opacity>.5;if(si===!!o.humo){o.humo=!si;for(const m of o.cosas)m.traverse(n=>n.layers.mask=si?1:0)}}
  actor.update(o.t,h,pose);pose.walked=0;if(f.tras){r.updateMatrixWorld(true);f.tras(o,h,G)}
  const s=actor.sombra,z=o.manchaZ;s.position.set(q.x+sin(g)*z,(o.manchaY??q.y+(o.f.alto||0))+.014,q.z+cos(g)*z);s.rotation.z=g;s.material.opacity=o.tinta??1
 }
 const QUIETA=[0,0]
 // Quien juega ha saludado: contesta quien esté cerca, y el primero, en su idioma. Lo que se aprende se
 // usa: la próxima vez se le saluda en el suyo, y eso siempre hace ilusión.
 function contesta(){
  const L=vivos.filter(o=>o.d<7.5&&o.f.contesta!==false&&abs(o.p.y-K.p.y)<1.6).sort((a,b)=>a.d-b.d).slice(0,4),H=()=>M.V.hallado.holas||{}
  // Si a mano hay alguien de un idioma que aún no se sabe, contesta primero.
  const i=L.findIndex(o=>o.d<4.6&&!H()[idioma(o.ficha.id)]);if(i>0)L.unshift(...L.splice(i,1))
  const uno=L[0],l=uno?idioma(uno.ficha.id):'es',sabe=!!H()[l],vecino=!uno&&K.gente.find(b=>b.p&&hypot(b.p.x-K.p.x,b.p.z-K.p.z)<4.2&&!b.orden?.espera)
  if(!uno&&!vecino)return
  M.dice('yo',sabe?HOLAS[l].di:'¡Hola!',{dur:1.15})
  L.forEach((o,n)=>M.luego(.86+.24*n+.12*random(),()=>{if(o.fuera)return;o.harta=0;o.fija=max(o.fija,1)
   saluda(o,n?null:o.f.replica?.(o,G)||holaDe(l,o.saludos,K.dia>.5));if(!n&&sabe&&l!=='es'&&!o.pose.ocupada&&o.saludos<3)M.luego(.7,()=>{if(!o.fuera)G.gesto(o,M.elige(['risa','aplaude','viva']),1.3)})}))
  if(!sabe)M.luego(uno?1.7:1.2,()=>{if(!H()[l])M.halla('holas',l)})
 }
 const sitio=M.sitio({x:0,z:-999,r:2.9,prio:.95,altura:1.05,texto:'Saludar',icono:'saludar',pin:null,permite:()=>!!cerca&&!K.activo&&!M.absorto&&K.motion.speed<3,usa:()=>K.saluda()})
 function tick(dt){
  if(apagado)return;if(!censado)censo()
  const salto=hypot(K.p.x-px,K.p.z-pz)>12;px=K.p.x;pz=K.p.z
  mp.multiplyMatrices(K.camera.projectionMatrix,K.camera.matrixWorldInverse);marco.setFromProjectionMatrix(mp)
  if((mira-=dt)<0||salto){mira=.25;elige(salto);siluetas()}
  if(cola.length){const q=cola.shift();if(!q.o){sube(q);lejanos.pon(q,false)}}
  G.t=(G.t||0)+dt;paso.tick(dt);chubasco.tick(dt);let mejor=null
  for(const o of [...vivos]){o.reloj??=()=>G.t;avanza(o,dt);if(o.seve&&o.d<2.9&&o.f.contesta!==false&&!(o.f===huye&&o.fase!=='techo')&&!(G.t-(o.dicho??-99)<26)&&(!mejor||o.d<mejor.d))mejor=o}
  cerca=mejor;if(cerca){sitio.x=cerca.p.x+sin(cerca.actor.root.rotation.y)*cerca.adelanta;sitio.z=cerca.p.z+cos(cerca.actor.root.rotation.y)*cerca.adelanta;sitio.altura=cerca.f.tumbado?.62:1.35}else{sitio.x=0;sitio.z=-999}
  const s=K.saludo;if(s<.3&&saludaba>=.3){for(const o of vivos)if(o.d<7.5)o.dicho=G.t;contesta()}saludaba=s
 }
 function limpiar(){chubasco.limpiar();paso.vivos.length=0;for(const o of [...vivos])baja(o);cola.length=0;cerca=null}
 const yo={tick,limpiar,vivos,plazas,G,sube,baja,avanza,viste,censo,elige,get sitio(){return sitio},
  sombrea,
  // Todos miran hacia `p` {x,y,z} durante `s` segundos (puede ir moviéndose). Quien va andando, se para.
  mirad(p,{s=4,r=26,asombro=.8,gesto=['puntillas','manos'],desde=p}={}){let n=0;for(const o of vivos){const d=hypot(o.p.x-desde.x,o.p.z-desde.z);if(d>r||o.f.ciego||o.fuera)continue;n++;o.pasmo={p,en:.15+.035*d+.6*random(),t:s*(.85+.3*random()),asombro,gesto:random()<.4?M.elige(gesto):null}}return n},
  // Un asiento que ya tiene a alguien.
  // Los de fondo que andan cerca lo celebran, cada uno sin moverse de donde está. Si se da `dice`, lo suelta el más cercano.
  jalea({x,z},r=9,{gesto=['viva','aplaude'],dur=1.6,dice}={}){const L=vivos.filter(o=>!o.fuera&&o.f.contesta!==false&&hypot(o.p.x-x,o.p.z-z)<r).sort((a,b)=>hypot(a.p.x-x,a.p.z-z)-hypot(b.p.x-x,b.p.z-z));L.forEach((o,i)=>M.luego(.06+.11*i,()=>{if(!o.fuera)G.gesto(o,M.elige(gesto),dur)}));if(dice&&L[0]){boca(L[0]);M.dice(L[0].boca,dice,{dur})}return L.length},
  ocupado:(x,z,r=.55)=>vivos.some(o=>hypot(o.p.x-x,o.p.z-z)<r),
  apaga(si){apagado=si;if(si)limpiar();lejanos?.ve(!si)}}
 const paso=yo.paso=crearPaso(K,M,yo);OFICIOS.pasea=paso.pasea;OFICIOS.huye=huye;yo.azar=azar;yo.oficios=OFICIOS
 const chubasco=yo.chubasco=crearChubasco(K,M,yo)
 return yo
}
