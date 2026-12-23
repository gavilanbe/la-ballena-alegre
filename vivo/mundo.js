// La caja de herramientas de los planes: lo que un plan puede pedirle al camping.
// Todo lo que hay aquí sirve para cualquier plan nuevo; ver COMO-ANADIR.md.
import * as T from 'three'
import {geometriaAccesorio} from '../bici.js'
import {floorAt,resolve} from '../fisica.js'
import {copasEn} from '../arboles.js'
import {matas} from '../model.js'
import {haySonido} from '../efectos.js'
import {camino} from '../camino.js'
import {perspectiva} from '../ritmo-corporal.js'
import {deshace} from '../luz-personas.js'
import {mandar,soltar,ruta} from './mandados.js'
import {GESTOS} from '../gestos.js'
import {dibujar,estampa} from './lapices.js'
import {crearMotas} from './motas.js'
const {hypot,atan2,sin,cos,min,max,abs,exp,PI,random,round}=Math
export const suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,vuelta=a=>atan2(sin(a),cos(a))
export const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),entre=(a,b)=>a+(b-a)*random()
export const elige=l=>l[random()*l.length|0]
const TAU_=2*PI
// Las matas no chocan, pero tapan. Van por cuadros de 4 m para no mirarlas todas.
let verdes=null
const cuadro=(i,j)=>i*8192+j,de4=v=>Math.floor(v/4)
export function enMata(x,y,z){
 if(!verdes){verdes=new Map();for(const m of matas)for(let i=de4(m[0]-m[3]);i<=de4(m[0]+m[3]);i++)for(let j=de4(m[1]-m[3]);j<=de4(m[1]+m[3]);j++){const k=cuadro(i,j);verdes.has(k)?verdes.get(k).push(m):verdes.set(k,[m])}}
 const L=verdes.get(cuadro(de4(x),de4(z)));return !!L&&L.some(m=>y<m[2]+m[4]*.92&&hypot(x-m[0],z-m[1])<m[3])
}
// Un muelle con masa: sobrepasa y se asienta.
export class Bote{constructor(x=0,w=14,z=.42){this.x=x;this.v=0;this.w=w;this.z=z;this.m=x}va(m,dt){this.m=m;const n=max(1,Math.ceil(dt*90)),h=dt/n;for(let i=0;i<n;i++){this.v+=((this.m-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}pon(x){this.x=this.m=x;this.v=0;return this}}
export const mate=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide}),lustre=new T.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.02})
mate.onBeforeCompile=lustre.onBeforeCompile=deshace
export const cristal=new T.MeshStandardMaterial({color:0xd8f4f2,transparent:true,opacity:.30,roughness:.08,depthWrite:false})
cristal.onBeforeCompile=deshace

export function crearMundo(K){
 const motas=crearMotas(K,floorAt)
 // El objetivo se lleva aparte: la cámara de paseo vuelve a poner el suyo en cada fotograma.
 const lente=(c,fov,u)=>{if(!fov)return;M.zoom=mez(M.zoom||c.fov,fov,u);if(abs(c.fov-M.zoom)>.004){c.fov=M.zoom;c.updateProjectionMatrix()}}
 // En un corte de cámara, quien tapa el plano nuevo no se desvanece: ya no está.
 const corta=()=>{if(M.ojoNuevo)M.corte=K.t;M.ojoNuevo=false}
 let brillo=null,sol=null;const punto4=new T.Quaternion(),punto=new T.Vector3(),ma=new T.Vector3(),mb=new T.Vector3(),M={
  K,T,get p(){return K.p},get t(){return K.t},get dia(){return K.dia},get quieto(){return !!K.prefs.quieto},get tactil(){return K.tactil},
  suelo:floorAt,choca:resolve,camino,suave,lim,mez,hacia,entre,elige,vuelta,
  dist:(o,q=K.p)=>hypot(o.x-q.x,o.z-q.z),
  cerca:(o,r,q=K.p)=>(o.x-q.x)**2+(o.z-q.z)**2<r*r,
  // ── Sonido: en un sitio del mundo o en la mano ──
  sonar(id,o={}){
   if(DEBUG&&!haySonido(id))console.error('No existe el sonido '+id)
   if(o.x!=null){punto.set(o.x,o.y??K.p.y,o.z);const s=perspectiva(K.p,punto,K.guinada);o={...o,pan:s.pan,ambiente:s.ambiente*(o.fuerza??1)};delete o.x;delete o.z}
   else if(o.fuerza!=null)o={...o,ambiente:(o.ambiente??1)*o.fuerza}
   K.audio.fx(id,o)},
  // Lo mismo, con mando para lo que dura: pon(volumen, agudos en hercios, segundos) y corta().
  suena(id,o={}){const m={vol:o.vol??1,agudos:o.agudos,pon(){},corta(){}};M.sonar(id,{...o,mando:m});return m},
  // De qué lado y con cuánta fuerza llega lo que suena en un sitio.
  oido:o=>{punto.set(o.x,o.y??K.p.y,o.z);const s=perspectiva(K.p,punto,K.guinada);return {pan:s.pan,vol:s.ambiente}},
  // ── Cosas del mundo ──
  prop(nombre,dibujar,material=mate,sombra=true){const m=new T.Mesh(geometriaAccesorio(nombre,dibujar),material);m.name=nombre;m.castShadow=m.receiveShadow=sombra;return m},
  // Una lámina de papel dibujada a ceras por delante y en blanco (o con otro dibujo) por detrás.
  lamina(nombre,hacer,{w=.16,h=.11,alto=96,escala=2,dorso,semilla=3,luz=0}={}){
   const g=new T.Group(),cara=(f,s)=>{const t=new T.CanvasTexture(estampa(dibujar(f,{w:round(alto*w/h),h:alto,semilla:s}),{escala,cuadro:0}));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.8,emissive:0xffffff,emissiveMap:t,emissiveIntensity:luz})}
   const p=new T.PlaneGeometry(w,h),a=new T.Mesh(p,cara(hacer,semilla)),b=new T.Mesh(p,dorso?cara(dorso,semilla+1):new T.MeshStandardMaterial({color:0xfffaf0,roughness:.85}));a.material.onBeforeCompile=b.material.onBeforeCompile=deshace;b.rotation.y=PI;b.position.z=-.001;a.castShadow=true;g.add(a,b);g.name=nombre;return g},
  poner(o,x,z,y=0,giro=0,padre=K.scene){if(x!=null)o.position.set(x,floorAt(x,z)+y,z);if(giro)o.rotation.y=giro;padre.add(o);return o},
  quitar(o){o?.parent?.remove(o)},
  // Un puñado de motas (polvo, arena, gotas): ver motas.js.
  motas:motas.echar,sinMotas:motas.limpiar,
  // ── Sitios donde se puede hacer algo ──
  // {x,z,r,texto,icono,permite,usa,pasos,prio,altura}. `x` y `z` pueden cambiar.
  sitio(o){const e={r:2.1,type:'vivo',prio:-1.2,altura:1.5,...o,get label(){return typeof o.texto==='function'?o.texto():o.texto}};K.events.push(e);e.quitar=()=>{const i=K.events.indexOf(e);if(i>=0)K.events.splice(i,1)};return e},
  // ── Gente ──
  vecino:i=>K.gente[i],
  cabeza(b,v=new T.Vector3()){return v.copy(b.p).setY(b.p.y+b.eyes+.10)},
  ir(i,x,z,o={}){const b=K.gente[i];return mandar(b,{ruta:ruta(b.p,[x,z]),...o})},
  mandar:(i,o)=>mandar(K.gente[i],o),
  plantar(i,x,z,o={}){const b=K.gente[i];b.p.set(x,floorAt(x,z),z);b.pending=0;if(o.rumbo!=null){b.yaw=o.rumbo;b.actor.root.rotation.y=o.rumbo}return mandar(b,{ruta:null,...o})},
  // Vuelve a su paseo; con `ya`, de golpe (al cargar otra partida).
  soltar:(i,ya)=>soltar(K.gente[i],ya?[]:[K.p,K.camera.position]),
  // ¿Cae dentro de lo que se ve en pantalla? (aunque algo lo tape)
  enPantalla(x,z,alto=.9){punto.set(x,floorAt(x,z)+alto,z).project(K.camera);return punto.z<1&&abs(punto.x)<1.12&&abs(punto.y)<1.2},
  visto:(b,r=46)=>hypot(b.p.x-K.p.x,b.p.z-K.p.z)<r||hypot(b.p.x-K.camera.position.x,b.p.z-K.camera.position.z)<r,
  gesto(i,n,dur){if(!GESTOS[n])return DEBUG&&console.error('No existe el gesto '+n);const a=i==='yo'?K.player.atril:K.gente[i].actor;a.director.forzar(n,dur)},
  humor(i,o){const a=i==='yo'?K.player.atril:K.gente[i].actor;a.director.animo?.(o)},
  // Quien esté cerca se entera: mira, y si toca, celebra.
  corro({x,z},r=9,accion='wave',dur=2.4,menos=[]){let n=0;for(const b of K.gente){if(b.wet||b.orden||menos.includes(b.i)||hypot(b.p.x-x,b.p.z-z)>r)continue;n++;const T0=.12+.05*hypot(b.p.x-x,b.p.z-z)+.2*random();mandar(b,{ruta:null,mira:{x,z},espera:T0});M.luego(T0,()=>{if(b.orden){b.orden.accion=accion;b.actor.director.forzar?.(elige(['aplaude','viva','botes']),dur)}});M.luego(T0+dur,()=>soltar(b,[K.p,K.camera.position]))}return n},
  // Pasa algo digno de verse: quien ande por allí se para, se vuelve y lo mira. `p` {x,y,z} puede ir moviéndose;
  // `desde`, dónde está el corro si lo que se mira queda lejos (un arcoíris); `menos`, los que ya tienen su papel.
  mirad(p,{s=4,r=26,asombro=.8,gesto=['puntillas','manos'],desde=p,menos=[]}={}){
   let n=M.gentio.mirad(p,{s,r,asombro,gesto,desde})
   for(const b of K.gente){const d=hypot(b.p.x-desde.x,b.p.z-desde.z),en=.15+.035*d+.6*random();if(b.wet||b.orden||menos.includes(b.i)||d>r)continue;n++
    M.luego(en,()=>{if(b.orden)return;mandar(b,{ruta:null,mira:p,pasmo:true});M.humor(b.i,{sorpresa:asombro});if(random()<.4)M.gesto(b.i,elige(gesto),min(2.4,s))});M.luego(en+s*(.85+.3*random()),()=>{if(b.orden?.pasmo)soltar(b,[K.p,K.camera.position])})}
   return n},
  // De dónde colgar cosas: la mano (0 derecha, 1 izquierda) y el pecho de un vecino o de quien juega.
  mano:(q,s=0)=>q==='yo'?K.player.limbs[s].wrist:(typeof q==='number'?K.gente[q]:q).actor.manos[s],
  pecho(q){let o=M.mano(q);for(let i=0;i<3;i++)o=o.parent;return o},
  // La cabeza de un vecino: gorros, gafas, prismáticos…
  cabezaDe:q=>(typeof q==='number'?K.gente[q]:q).actor.cabeza,
  // Algo sujeto con las dos manos: se pone entre ellas en cada fotograma.
  entreManos(q,o,{alto=0,lejos=0,tumba=0,gira=0}={}){
   const P=M.pecho(q),a=M.mano(q,0),b=M.mano(q,1);if(o.parent!==P)P.add(o);P.updateWorldMatrix(true,true)
   P.worldToLocal(a.getWorldPosition(ma));P.worldToLocal(b.getWorldPosition(mb));o.position.lerpVectors(ma,mb,.5);o.position.y+=alto;o.position.z+=lejos;o.rotation.set(-tumba,atan2(ma.z-mb.z,mb.x-ma.x),gira);return o},
  // Lo que hace el cuerpo de quien juega, encima de andar o estar de pie: {agacha,inclina,giro,mano(s)…}
  cuerpo(o){K.motion.encargo=o||null},
  // Su mochila, dejada en el suelo (`M.cuerpo({sinMochila:true})` se la quita de la espalda). null si no la lleva.
  mochila(){const e=K.player.figura.mallas.equipaje;if(!e.visible)return null;const g=new T.Group(),o=new T.Mesh(e.geometry,e.material);o.position.set(0,-.505,.10);o.castShadow=o.receiveShadow=true;g.add(o);g.name='Mochila en el suelo';K.scene.add(g);return g},
  // Lo mismo para un vecino. Se le quita al soltarlo.
  pose(i,o){K.gente[i].pose.encargo=o||null},
  // Un punto del mundo visto desde los pies de quien juega: [a su izquierda, arriba, delante].
  enMi(x,y,z){const g=K.rumbo,dx=x-K.p.x,dz=z-K.p.z;return [dx*cos(g)-dz*sin(g),y-K.p.y,dx*sin(g)+dz*cos(g)]},
  // Hacia dónde tienen que ir los ojos de quien juega para mirar un punto: `vista` de cuerpo().
  vista(x,y,z){const q=K.player.head;q.worldToLocal(punto.set(x,y,z));const l=max(.05,punto.z);return [lim(atan2(punto.x,l)/.62,-1,1),lim(atan2(punto.y+.02,l)/.55,-1,1)]},
  // Cuánta sombra de árbol cae en un punto: de 0, a pleno sol, a 1.
  sombra(x,z){
   const s=(sol||=K.scene.children.find(o=>o.isDirectionalLight&&o.castShadow)),d=s?punto.copy(s.target.position).sub(s.position):punto.set(.6,-1,.5),ux=d.x/-d.y,uz=d.z/-d.y;let k=0
   for(const c of copasEn(K.scene,x-ux*6,z-uz*6,3)){if(!c.arbol)continue;const h=c.y+c.h*.3,q=hypot(x-c.x-ux*h,z-c.z-uz*h);k=max(k,suave((c.r*.88-q)/1.1+.3))}
   return k},
  // ¿Se ve desde los ojos de quien juega un punto que está a `alto` del suelo?
  // `o`: desde otro sitio, para mirar cómo se vería al llegar.
  seVe(x,z,alto=.9,r=.05,o=K.p){const y0=o.y+1.12,d=hypot(x-o.x,z-o.z),y1=floorAt(x,z)+alto;for(let s=.3;s<d-.18;s+=.17){const u=s/d;punto.set(o.x+(x-o.x)*u,0,o.z+(z-o.z)*u);if(resolve(punto,y0+(y1-y0)*u,r))return false}return true},
  // ¿Se llega andando de un sitio a otro en línea recta, por llano?
  recto(x0,z0,x,z,r=.24){const y=floorAt(x0,z0),l=hypot(x-x0,z-z0);for(let q=.45;q<l;q+=.45){punto.set(x0+(x-x0)*q/l,0,z0+(z-z0)*q/l);if(resolve(punto,y+.2,r)||abs(floorAt(punto.x,punto.z)-y)>.25)return false}return true},
  // ¿Hay sitio llano y sin nada en un corro de radio r?
  claro(x,z,r=2,y=floorAt(x,z)){for(let q=0;q<=r+.01;q+=.55)for(let n=max(1,round(q*TAU_/.6)),i=0;i<n;i++){const a=i/n*TAU_;punto.set(x+sin(a)*q,0,z+cos(a)*q);if(abs(floorAt(punto.x,punto.z)-y)>.2||resolve(punto,y+.45,.24))return false}return true},
  // ── Tiempo ──
  luego(s,f){const e={s,f};M.cola.push(e);return e},cola:[],
  // Algo que dura: f(u de 0 a 1, dt, segundos) en cada fotograma y `al` cuando acaba. Se para con .fin=true.
  anima(dur,f,al){const o={t:0,dur,f,al};M.vivos.push(o);f(0,0,0);return o},vivos:[],
  // Un objeto que va por el aire hasta donde esté `meta()` en ese momento.
  vuela(o,meta,{dur=.4,alto=.35,giro=0,al}={}){K.scene.attach(o);const a=o.position.clone(),q=o.quaternion.clone(),b=new T.Vector3();return M.anima(dur,u=>{meta(b);o.position.lerpVectors(a,b,u);o.position.y+=alto*4*u*(1-u);o.quaternion.copy(q).slerp(punto4,u);if(giro)o.rotateY(giro*u)},al)},
  // Papel con luz dentro: material.luz.value va de 0 a 1.
  papelLuz(){const luz={value:0},m=new T.MeshStandardMaterial({transparent:true,vertexColors:true,roughness:.92,side:T.DoubleSide});m.luz=luz;m.customProgramCacheKey=()=>'papelLuz'
   m.onBeforeCompile=s=>{s.uniforms.luzPapel=luz;s.fragmentShader='uniform float luzPapel;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float borde=abs(dot(normalize(vViewPosition),normalize(vNormal)));totalEmissiveRadiance+=(vColor.rgb*(.62+.75*borde)+vec3(.34,.20,.06)*borde*borde)*luzPapel;}')};return m},
  // Resplandor redondo que solo suma luz: para halos (sprite) y charcos en el suelo.
  halo(color,r=1){const s=new T.Sprite(new T.SpriteMaterial({map:M.brillo,color,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));s.scale.setScalar(2*r);return s},
  charco(color,r=1){const m=new T.Mesh(new T.PlaneGeometry(2*r,2*r).rotateX(-PI/2),new T.MeshBasicMaterial({map:M.brillo,color,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));m.renderOrder=2;return m},
  get brillo(){if(!brillo){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++){const u=i/8,v=(1-u)**2.2;g.addColorStop(u,`rgba(255,255,255,${v.toFixed(3)})`)}x.fillStyle=g;x.fillRect(0,0,128,128);brillo=new T.CanvasTexture(c);brillo.colorSpace=T.SRGBColorSpace}return brillo},
  // ── La cámara y el cuerpo de quien juega ──
  mirar(x,z,k=1){K.rumbo=K.rumbo+vuelta(atan2(x-K.p.x,z-K.p.z)-K.rumbo)*k},
  encuadre({x,z,y=1.1,giro,alto=.12,dist=3.2,fov=0,dt=1/60,k=4.2}){const c=K.camera,Y=(K.p.y||0)+y,X=x-sin(giro)*cos(alto)*dist,Z=z-cos(giro)*cos(alto)*dist
   M.ojo.lerp(punto.set(X,Y+sin(alto)*dist,Z),M.ojoNuevo?1:1-exp(-k*dt));M.foco.lerp(punto.set(x,Y,z),M.ojoNuevo?1:1-exp(-k*1.25*dt));corta()
   c.position.copy(M.ojo);c.lookAt(M.foco);lente(c,fov,1-exp(-k*dt))},
  // La cámara puesta a mano: dónde está y a qué mira. Llega siempre con suavidad.
  camara([x,y,z],[a,b,c],{fov=0,dt=1/60,k=6}={}){const C=K.camera,u=M.ojoNuevo?1:1-exp(-k*dt),w=M.ojoNuevo?1:1-exp(-k*1.2*dt);corta();M.ojo.lerp(punto.set(x,y,z),u);M.foco.lerp(punto.set(a,b,c),w);C.position.copy(M.ojo);C.lookAt(M.foco);lente(C,fov,u)},
  // Lo mismo, pero dando la vuelta alrededor de alguien: nunca le atraviesa. `s` guarda por dónde va.
  orbita(s,{foco:[a,b,c],ang,dist=2.6,alto=1.1,fov=0,dt=1/60,k=5}){const C=K.camera
   if(!s.orb){s.orb={a:atan2(C.position.x-a,C.position.z-c),d:hypot(C.position.x-a,C.position.z-c),y:C.position.y,f:M.foco.clone()};M.zoom=C.fov;C.getWorldDirection(s.orb.f).multiplyScalar(s.orb.d).add(C.position)}
   const o=s.orb,u=1-exp(-k*dt);o.a+=vuelta(ang-o.a)*u;{let d=.9;for(;d<dist+.2;d+=.2){punto.set(a+sin(o.a)*d,0,c+cos(o.a)*d);if(resolve(punto,K.p.y+.5,.36)||floorAt(punto.x,punto.z)>K.p.y+1)break}if(d<dist+.2){dist=max(1,d-.25);alto+=.95*max(0,1.7-dist);if(o.d>dist)o.d+=(dist-o.d)*min(1,dt*14)}}
   o.d+=(dist-o.d)*u;o.y+=(b+alto-o.y)*u;o.f.lerp(punto.set(a,b,c),1-exp(-k*1.5*dt));C.position.set(a+sin(o.a)*o.d,o.y,c+cos(o.a)*o.d);C.lookAt(o.f);M.ojo.copy(C.position);M.foco.copy(o.f);lente(C,fov,u)},
  // Luz de ambiente de lo que brilla cerca: M.alumbra(k de 0 a 1, color, [dirección de la que viene]). Hay que pedirla en cada fotograma.
  alumbra(k,color,de,fuerza=2.1){const l=K.scene.userData.luzCerca;if(!l)return;M.brilla=max(M.brilla||0,k);if(k>=M.brilla){l.f=fuerza;if(color)l.color.set(color);if(de)l.de.set(...de)}},brilla:0,
  // De noche cerrada alrededor de {x,z}: vuelve la tarde cuando se marcha de allí.
  cierraNoche(q){M.nocheEn=q?{x:q.x,z:q.z}:null;K.noche(!!q)},nocheEn:null,
  mate,lustre,cristal,Bote,enMata,
  // Lo que se cruza entre la cámara y quien juega se vuelve de humo. `L`: objetos con un `cuerpo` de material propio.
  transparenta(L,{x,y,z},dt,r=.62){const C=K.camera.position,dx=x-C.x,dy=y-C.y,dz=z-C.z,n=dx*dx+dy*dy+dz*dz;for(const o of L){const q=(o.cuerpo||o).getWorldPosition(punto);q.y-=.35;const u=((q.x-C.x)*dx+(q.y-C.y)*dy+(q.z-C.z)*dz)/n,a=u>.04&&u<.97&&hypot(C.x+dx*u-q.x,C.y+dy*u-q.y,C.z+dz*u-q.z)<r*(.55+.45*u)?.20:1,m=(o.cuerpo||o).material;m.opacity=o.humo=abs(m.opacity-a)<.01?a:hacia(m.opacity,a,11,dt)}},
  ojo:new T.Vector3(),foco:new T.Vector3(),ojoNuevo:true,corte:-9,get cortando(){return abs(K.t-M.corte)<.034},
  desdeAqui(){M.zoom=K.camera.fov;M.ojo.copy(K.camera.position);K.camera.getWorldDirection(M.foco).multiplyScalar(3).add(M.ojo);M.ojoNuevo=false},
  // Metros libres desde alguien hacia la cámara cuando esta mira con ese rumbo: ni paredes, ni troncos, ni matas por delante de las rodillas.
  alcance(x,z,g,dist,y=K.p.y){let d=.5;for(;d<=dist+.3;d+=.22){punto.set(x-sin(g)*d,0,z-cos(g)*d);if(enMata(punto.x,y+.34+.27*d,punto.z)||resolve(punto,y+.5,.42)||floorAt(punto.x,punto.z)>y+.9)break}return d},
  // El rumbo con más sitio, empezando por el que se quiere.
  despejado(x,z,quiere,dist,y=K.p.y){let mejor=quiere,n0=-1;for(const g of [0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,PI]){const n=M.alcance(x,z,quiere+g,dist,y);if(n>n0+(g?.23:0)){n0=n;mejor=quiere+g}}return mejor}
 }
 M.avanzar=dt=>{motas.avanzar(dt);const L=K.scene.userData.luzCerca;if(L){L.k=hacia(L.k,M.brilla,6,dt);if(L.k<.003&&!M.brilla)L.k=0;M.brilla=0}for(const o of [...M.vivos]){if(!o.fin){o.t+=dt;const u=min(1,o.t/o.dur);o.f(u,dt,o.t);if(u>=1){o.fin=true;o.al?.()}}if(o.fin){const i=M.vivos.indexOf(o);if(i>=0)M.vivos.splice(i,1)}}for(let i=0;i<M.cola.length;){const e=M.cola[i];if((e.s-=dt)<=0){M.cola.splice(i,1);e.f()}else i++}}
 return M
}
