// La foto de grupo: la cámara en el trípode, el disparador automático y a correr para salir.
// Quien la pide dice quién va en cada sitio; el hueco es el de quien juega.
import * as T from 'three'
import {crearEscena} from './escena.js'
import {estampa,dibujar} from './lapices.js'
import {SITIOS} from './dibujos.js'
import {busto} from './monigotes.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,mez=(a,b,f)=>a+(b-a)*f,sua=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const CLAVE='laBallena.grupo.1';let guardada
export const fotoGrupo=()=>{if(guardada===undefined)try{guardada=localStorage.getItem(CLAVE)}catch{guardada=null}return typeof guardada==='string'&&guardada.startsWith('data:image/jpeg')?guardada:null}
export function crearFotoGrupo(K,M){
 const esc=crearEscena(K,{clase:'jFoto',salir:()=>K.soltar()}),v1=new T.Vector3(),ray=new T.Raycaster(),pt=new T.Vector2(),plano=new T.Plane(new T.Vector3(0,1,0),0)
 const blanco=document.createElement('div');blanco.id='fogonazo';blanco.hidden=true;document.body.append(blanco)
 let s=null,tripode=null,papel=null
 const NUM=['¡Uno!','¡Dos!','¡Tres!','¡Cuatro!','¡Cinco!'],POSES=['viva','fuerza','puno','mofletes','aplaude','jarras','reverencia','grita']
 function trasto(){return tripode||=(()=>{const g=new T.Group();g.name='Trípode';g.add(M.prop('Patas del trípode',({tubo,sumar})=>{for(let i=0;i<3;i++){const a=i*2*PI/3+PI/6;tubo('#4b4f55',.014,[sin(a)*.03,1.02,cos(a)*.03],[sin(a)*.36,.012,cos(a)*.36],7);sumar(new T.SphereGeometry(.018,8,6),'#23262b',sin(a)*.36,.016,cos(a)*.36)}sumar(new T.CylinderGeometry(.020,.020,.22,10),'#6a7077',0,1.06,0);sumar(new T.CylinderGeometry(.05,.05,.022,14),'#33373d',0,1.17,0)}))
  g.add(M.prop('Cámara del verano',({sumar})=>{const c=(w,h,d,q,x,y,z)=>sumar(new T.BoxGeometry(w,h,d),q,x,y,z);c(.19,.115,.075,'#f0c43c',0,1.245,0);c(.194,.03,.079,'#2b3038',0,1.275,0);c(.07,.045,.06,'#2b3038',0,1.32,0);c(.045,.026,.004,'#fdfbea',0,1.322,-.031);sumar(new T.CylinderGeometry(.042,.046,.055,20).rotateX(PI/2),'#2b3038',0,1.236,-.060);sumar(new T.CylinderGeometry(.031,.031,.006,20).rotateX(PI/2),'#79b7d8',0,1.236,-.089);sumar(new T.CylinderGeometry(.012,.012,.014,10),'#e8483c',.066,1.297,0)},M.lustre))
  const luz=new T.Mesh(new T.SphereGeometry(.011,10,8),new T.MeshBasicMaterial({color:'#5a1410',toneMapped:false}));luz.position.set(-.066,1.262,-.040);g.add(luz);g.luz=luz;return g})()}
 // ── Cada cual a su sitio ── {i,x,z,y,g,pose(b) de pie o de rodillas,gesto}
 const pon=(o,ya)=>{if(ya)M.plantar(o.i,o.x,o.z,{rumbo:s.g});const b=M.vecino(o.i);M.mandar(o.i,{ruta:null,fijo:true,manosLibres:true,mira:s.ojo,rumbo:s.g,y:o.y?M.suelo(o.x,o.z)+o.y:undefined,espera:true});if(o.agacha)M.pose(o.i,{agacha:o.agacha,inclina:.06,cara:{contenta:.8},mano:q=>({k:1,x:q*.13*(b.eyes/1.105),y:.40*(b.eyes/1.105),z:.24*(b.eyes/1.105),rx:-.1,forma:'reposo',fuera:.7,alza:-.5})})}
 function coloca(){for(const o of s.gente){const a=o.x-s.x,lejos=1.3+.5*random();M.plantar(o.i,o.x+(a>0?lejos:-lejos),o.z+(o.y?-.25:.35),{rumbo:s.g});if(o.y||o.agacha)M.luego(.5+.4*random(),()=>s&&pon(o,true));M.ir(o.i,o.x,o.z,{v:1.7,mira:null,atraviesa:true,al:()=>s&&pon(o)})}}
 function lanzaGestos(t){s.gente.forEach((o,n)=>M.luego(t+.03*n,()=>{if(!s)return;if(!o.agacha)M.gesto(o.i,o.gesto,2.2);else M.pose(o.i,{agacha:o.agacha,inclina:.02,nuca:-.10,cara:{contenta:1.3,risa:.7,ceja:.5},mano:q=>({k:1,x:q*.24*(M.vecino(o.i).eyes/1.105),y:.86*(M.vecino(o.i).eyes/1.105),z:.10,rx:-2.7,forma:'abierta',fuera:1,alza:.2,frente:-.2})})}))}
 function rumbo(){const k=esc.teclas,ex=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),ey=(k.ArrowUp||k.KeyW||k.Space?1:0)-(k.ArrowDown||k.KeyS?1:0),r=esc.raton
  if(ex||ey){const c=K.camera.getWorldDirection(v1),g=atan2(c.x,c.z);return g+atan2(-ex,ey)}
  if(r.abajo&&s.t>.25){pt.set(r.x,r.y);ray.setFromCamera(pt,K.camera);plano.constant=-K.p.y;if(ray.ray.intersectPlane(plano,v1)&&M.dist(v1)>.2)return atan2(v1.x-K.p.x,v1.z-K.p.z);return atan2(s.hueco[0]-K.p.x,s.hueco[1]-K.p.z)}return null}
 // Retrata lo que ve el trípode: apaisado, con flash y con la fecha en naranja, como salían aquellas.
 const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'}
 function fecha(x,txt,X,Y,h){const w=h*.52,g=h*.13;x.save();x.transform(1,0,-.10,1,X,Y);x.strokeStyle='#ff9a3c';x.lineCap='round';x.lineWidth=g;x.shadowColor='#ff5a1e';x.shadowBlur=h*.35;let u=0;for(const c of txt){if(c===' '){u+=w*.75;continue}if(c==="'"){x.beginPath();x.moveTo(u+g,0);x.lineTo(u+g*.6,h*.2);x.stroke();u+=w*.5;continue}const m=h/2,k={a:[0,0,w,0],b:[w,0,w,m],c:[w,m,w,h],d:[0,h,w,h],e:[0,m,0,h],f:[0,0,0,m],g:[0,m,w,m]};for(const q of SEG[c]){const [a,b,e,f]=k[q],r=g*.55,l=Math.hypot(e-a,f-b),p=(e-a)/l*r,s=(f-b)/l*r;x.beginPath();x.moveTo(u+a+p,b+s);x.lineTo(u+e-p,f-s);x.stroke()}u+=w+g*1.9}x.restore();return u}
 function retrata(){const R=K.renderer,C=K.camera,a=C.clone(),t=R.getSize(new T.Vector2()),pr=R.getPixelRatio(),c=document.createElement('canvas'),x=c.getContext('2d'),[o,m,f]=s.foto;c.width=1200;c.height=800;tripode.visible=false
  try{C.clearViewOffset();C.position.set(...o);C.up.set(0,1,0);C.lookAt(...m);C.fov=f;C.aspect=1.5;C.updateProjectionMatrix();C.updateMatrixWorld()
   R.setDrawingBufferSize(1200,800,1);const pinta=()=>R.render(K.scene,C),q=K.scene.userData.flash;q?q(new T.Vector3(...o),new T.Vector3(...m),pinta):pinta();x.drawImage(R.domElement,0,0)}finally{C.copy(a);C.updateProjectionMatrix();R.setDrawingBufferSize(t.x,t.y,pr)}
  // El flash quema un poco el centro y las esquinas se quedan cortas.
  let g=x.createRadialGradient(600,430,120,600,430,560);g.addColorStop(0,'rgba(255,240,214,.16)');g.addColorStop(1,'rgba(255,240,214,0)');x.globalCompositeOperation='screen';x.fillStyle=g;x.fillRect(0,0,1200,800)
  g=x.createRadialGradient(600,420,380,600,420,790);g.addColorStop(0,'rgba(20,16,46,0)');g.addColorStop(1,'rgba(20,16,46,.62)');x.globalCompositeOperation='source-over';x.fillStyle=g;x.fillRect(0,0,1200,800);fecha(x,"31 8 '05",964,726,34)
  return c}
 // La copia: cae sobre la pantalla, se rotula y se va al cuaderno.
 function copia(c,bien,fin){
  papel?.remove();const el=papel=document.createElement('div');el.className='copiaGrupo'+(bien?'':' mal');el.innerHTML='<div></div><b></b><canvas></canvas>';el.firstChild.append(c);const [f,b,w]=el.children,q=estampa(dibujar(d=>SITIOS.ballena(d,32,36,.92),{w:64,h:64,semilla:9}),{escala:2,fondo:false});w.width=q.width;w.height=q.height;w.getContext('2d').drawImage(q,0,0);b.textContent=bien?'Verano de 2005':'';w.hidden=!bien;document.body.append(el)
  const an=(e,k,o)=>K.prefs.quieto?null:e.animate(k,{fill:'backwards',easing:'ease-out',...o});M.sonar('polaroid')
  an(el,[{translate:'-50% 80vh',rotate:'9deg'},{translate:'-50% -56%',rotate:'-4deg',offset:.7},{translate:'-50% -50%',rotate:bien?'-2.2deg':'4deg'}],{duration:620});an(f,[{filter:'brightness(2.4) saturate(.1) contrast(.3)'},{filter:'brightness(1.4) saturate(.6) contrast(.7)',offset:.55},{filter:'none'}],{duration:1500,easing:'linear'})
  if(bien){M.luego(1.0,()=>M.sonar('lapiz'));an(b,[{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],{duration:520,delay:1000,easing:'linear'});M.luego(1.55,()=>M.sonar('pegatina'));an(w,[{scale:2.6,opacity:0},{scale:.9,opacity:1,offset:.6},{scale:1}],{duration:260,delay:1550})}
  M.luego(bien?4.2:1.9,()=>{if(papel!==el)return;M.sonar('hojaVuela');const m=document.getElementById('more').getBoundingClientRect(),r=el.getBoundingClientRect(),X=m.left+m.width/2-r.left-r.width/2,Y=m.top+m.height/2-r.top-r.height/2,a=an(el,bien?[{translate:'-50% -50%',scale:1},{translate:`calc(-50% + ${X}px) calc(-50% + ${Y}px)`,rotate:'24deg',scale:.06}]:[{translate:'-50% -50%'},{translate:'-130vw 40vh',rotate:'-70deg'}],{duration:430,easing:'cubic-bezier(.5,-.2,.8,.5)',fill:'forwards'});const x=()=>{if(papel===el){el.remove();papel=null}};if(a)a.onfinish=x;else x();fin?.()})}
 function dispara(){
  M.sinGlobo('hueco');const bien=s.llego,c=retrata();M.sonar('flash');M.sonar('pic');blanco.hidden=false;blanco.getAnimations().forEach(a=>a.cancel());blanco.animate([{opacity:1},{opacity:.95,offset:.12},{opacity:0}],{duration:K.prefs.quieto?260:620,easing:'ease-out'}).onfinish=()=>{blanco.hidden=true}
  s.fase='papel';s.t=0;s.bien=bien;if(bien){const q=document.createElement('canvas');q.width=960;q.height=640;q.getContext('2d').drawImage(c,0,0,960,640);guardada=q.toDataURL('image/jpeg',.84);try{localStorage.setItem(CLAVE,guardada)}catch{}}
  M.luego(.45,()=>{if(!s)return;copia(c,bien,()=>{if(!s)return;if(bien){const f=s.alAcabar;K.soltar();f?.()}else otra()})})}
 function otra(){s.intento++;s.fase='mira';s.t=0;s.llego=false;K.p.set(s.yo[0],M.suelo(s.yo[0],s.yo[1]),s.yo[1]);K.rumbo=s.g+PI;for(const o of s.gente)pon(o,true);M.dice(s.quien,'¡Otra, otra!',{dur:1.3})}
 const motor={escena:esc,despeja:0,con:b=>!!s?.gente.some(o=>o.i===b.i),tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt,f=s.fase;trasto().luz.material.color.set('#5a1410');let quiere=null
   if(f==='coloca'){if(t>2.5){s.fase='mira';s.t=0}}
   else if(f==='mira'){esc.ensenaSi(t>.3?'toca':null,dt,.7)}
   else if(f==='cuenta'||f==='corre'){
    const queda=s.dur-t,n=Math.ceil(queda),luz=queda>1.6?(t%1)<.45:(t%.22)<.11;if(luz)tripode.luz.material.color.set('#ff4a34');if(luz&&!s.luz)M.sonar('pitido',{tono:queda<1.6?1.26:1,fuerza:.8});s.luz=luz
    if(n!==s.n&&n>0&&n<6){s.n=n;const o=s.gente[(n*5+s.intento)%s.gente.length];M.dice(o.i,NUM[n-1],{dur:.72,voz:n>1})}
    if(queda<1.15&&!s.gestos){s.gestos=true;lanzaGestos(0)}
    esc.ensenaSi(s.llego?null:'manten',dt,.9,{tecla:'↑'})
    if(!s.llego){quiere=rumbo();const d=hypot(s.hueco[0]-p.x,s.hueco[1]-p.z),ga=atan2(s.hueco[0]-p.x,s.hueco[1]-p.z);if(quiere!=null&&abs(M.vuelta(ga-quiere))<1)quiere=ga;s.v=M.hacia(s.v||0,quiere==null?0:3.5,8,dt);if(quiere!=null)K.rumbo+=M.vuelta(quiere-K.rumbo)*(1-exp(-12*dt));if(s.v>.05){p.x+=sin(K.rumbo)*s.v*dt;p.z+=cos(K.rumbo)*s.v*dt;K.anda(s.v,dt)}
     if(d<.95){M.sinGlobo('hueco');s.llego=true;s.tl=t;M.sonar('brinco');M.dice(s.gente[2].i,M.elige(['¡Aquí, aquí!','¡Justo!']),{dur:.9})}}
    else{const dx=s.hueco[0]-p.x,dz=s.hueco[1]-p.z,d=hypot(dx,dz),l=min(d,2.9*dt);if(d>.004){p.x+=dx/d*l;p.z+=dz/d*l}if(d>.12)K.anda(2.9,dt);K.rumbo+=M.vuelta((d>.35?atan2(dx,dz):s.g)-K.rumbo)*(1-exp(-13*dt));if(queda<.55&&!s.posado){s.posado=true;M.gesto('yo','viva',2)}}
    p.y=M.suelo(p.x,p.z);if(queda<=0){dispara();return 'idle'}}
   else if(f==='papel')esc.ensenaSi(null,dt)
   if(f==='papel'&&s.bien&&t>.8&&!s.fiesta){s.fiesta=true;s.gente.forEach((o,n)=>M.luego(.05*n,()=>{if(!s)return;M.pose(o.i,null);M.gesto(o.i,M.elige(['aplaude','viva','abraza','risa']),2.6)}));M.gesto('yo','viva',2.2)}
   M.cuerpo(f==='mira'?{inclina:.16,nuca:.02,agacha:.10,cara:{cierra:.25,aprieta:.2},mano:q=>({k:1,x:q*.115,y:1.02,z:.30,rx:-1.2,rz:q*.5,forma:'borde',fuera:.8,alza:-.4})}:f==='cuenta'?{inclina:.05}:null)
   return 'idle'},
  encuadrar(a,dt){const alto=K.camera.aspect<1,f=s.fase,[o,m]=s.foto
   if(f==='mira'||f==='coloca'){const e=s.lente(alto,'detras');M.camara(e[0],e[1],{fov:e[2],dt,k:4})}
   else{const e=s.lente(alto,f==='papel'?'foto':'corre');M.camara(e[0],e[1],{fov:e[2],dt,k:f==='papel'?1e4:3.4})}
   if(M.farolillos)M.transparenta(M.farolillos,{x:s.x,y:K.p.y+1.1,z:s.z},dt,f==='papel'?.01:1.15);if(tripode)tripode.visible=f!=='papel'},
  cerrar(){esc.cerrar();if(M.farolillos)for(const f of M.farolillos)f.cuerpo.material.opacity=f.humo=1;M.cuerpo(null);K.lente();M.quitar(tripode);const o=s;s=null;if(!o)return;M.sinGlobo('hueco');for(const q of o.gente)M.pose(q.i,null);if(o.fase!=='papel'||!o.bien){papel?.remove();papel=null;o.alDejar?.()}}}
 function pulsa(){if(!s)return;if(s.fase==='mira'&&s.t>.35){s.fase='cuenta';s.t=0;M.globo('hueco',d=>busto(d,'yo',{x:32,y:35,r:19,cara:'risa'}),()=>s&&{x:s.hueco[0],y:M.suelo(...s.hueco)+1.5,z:s.hueco[1]});s.n=9;s.gestos=s.posado=false;s.luz=false;M.sonar('micro',{tono:1.3});return}
  if((s.fase==='cuenta')&&s.llego&&s.t-s.tl>.35){s.posado=true;M.gesto('yo',POSES[s.p++%POSES.length],2.2);M.sonar('globito',{tono:1.2,fuerza:.6})}}
 return {motor,get s(){return s},pulsa,
  // {x,z,g (hacia dónde miran), gente, hueco:[x,z], yo:[x,z], tripode:[x,z], ojo:{x,y,z}, foto:[ojo,mira,fov], lente(alto,fase), quien, alAcabar, alDejar}
  empieza(o){s={fase:'coloca',t:0,n:9,p:0,intento:0,dur:6.2,...o};const g=trasto();M.poner(g,o.tripode[0],o.tripode[1],0,o.g+PI);K.p.set(o.yo[0],M.suelo(...o.yo),o.yo[1]);K.rumbo=o.g+PI;coloca();K.motor(motor,'');esc.abrir({pulsa,tecla:t=>{if(t==='Space'||t==='Enter'||t==='KeyE'||s?.llego)pulsa()}});M.ojoNuevo=true},
  limpiar(){papel?.remove();papel=null;blanco.hidden=true;if(tripode)M.quitar(tripode)}}
}
