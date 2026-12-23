// La caja de herramientas de los planes: lo que un plan puede pedirle al camping.
// Todo lo que hay aquí sirve para cualquier plan nuevo; ver COMO-ANADIR.md.
import * as T from 'three'
import {geometriaAccesorio} from '../bici.js'
import {floorAt,resolve} from '../fisica.js'
import {camino} from '../camino.js'
import {perspectiva} from '../ritmo-corporal.js'
import {mandar,soltar,ruta} from './mandados.js'
import {GESTOS} from '../gestos.js'
const {hypot,atan2,sin,cos,min,max,abs,exp,PI,random}=Math
export const suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,vuelta=a=>atan2(sin(a),cos(a))
export const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),entre=(a,b)=>a+(b-a)*random()
export const elige=l=>l[random()*l.length|0]
// Un muelle con masa: sobrepasa y se asienta.
export class Bote{constructor(x=0,w=14,z=.42){this.x=x;this.v=0;this.w=w;this.z=z;this.m=x}va(m,dt){this.m=m;const n=max(1,Math.ceil(dt*90)),h=dt/n;for(let i=0;i<n;i++){this.v+=((this.m-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}pon(x){this.x=this.m=x;this.v=0;return this}}
export const mate=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide}),lustre=new T.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.02})
export const cristal=new T.MeshStandardMaterial({color:0xd8f4f2,transparent:true,opacity:.30,roughness:.08,depthWrite:false})

export function crearMundo(K){
 // El objetivo se lleva aparte: la cámara de paseo vuelve a poner el suyo en cada fotograma.
 const lente=(c,fov,u)=>{if(!fov)return;M.zoom=mez(M.zoom||c.fov,fov,u);if(abs(c.fov-M.zoom)>.004){c.fov=M.zoom;c.updateProjectionMatrix()}}
 const punto=new T.Vector3(),M={
  K,T,get p(){return K.p},get t(){return K.t},get dia(){return K.dia},get quieto(){return !!K.prefs.quieto},get tactil(){return K.tactil},
  suelo:floorAt,choca:resolve,camino,suave,lim,mez,hacia,entre,elige,vuelta,
  dist:(o,q=K.p)=>hypot(o.x-q.x,o.z-q.z),
  cerca:(o,r,q=K.p)=>(o.x-q.x)**2+(o.z-q.z)**2<r*r,
  // ── Sonido: en un sitio del mundo o en la mano ──
  sonar(id,o={}){
   if(o.x!=null){punto.set(o.x,o.y??K.p.y,o.z);const s=perspectiva(K.p,punto,K.guinada);o={...o,pan:s.pan,ambiente:s.ambiente*(o.fuerza??1)};delete o.x;delete o.z}
   K.audio.fx(id,o)},
  // ── Cosas del mundo ──
  prop(nombre,dibujar,material=mate,sombra=true){const m=new T.Mesh(geometriaAccesorio(nombre,dibujar),material);m.name=nombre;m.castShadow=m.receiveShadow=sombra;return m},
  poner(o,x,z,y=0,giro=0,padre=K.scene){if(x!=null)o.position.set(x,floorAt(x,z)+y,z);if(giro)o.rotation.y=giro;padre.add(o);return o},
  quitar(o){o?.parent?.remove(o)},
  // ── Sitios donde se puede hacer algo ──
  // {x,z,r,texto,icono,permite,usa,pasos,prio,altura}. `x` y `z` pueden cambiar.
  sitio(o){const e={r:2.1,type:'vivo',prio:-1.2,altura:1.5,...o,get label(){return typeof o.texto==='function'?o.texto():o.texto}};K.events.push(e);e.quitar=()=>{const i=K.events.indexOf(e);if(i>=0)K.events.splice(i,1)};return e},
  // ── Gente ──
  vecino:i=>K.gente[i],
  cabeza(b,v=new T.Vector3()){return v.copy(b.p).setY(b.p.y+b.eyes+.10)},
  ir(i,x,z,o={}){const b=K.gente[i];return mandar(b,{ruta:ruta(b.p,[x,z]),...o})},
  mandar:(i,o)=>mandar(K.gente[i],o),
  plantar(i,x,z,o={}){const b=K.gente[i];b.p.set(x,floorAt(x,z),z);b.pending=0;if(o.rumbo!=null){b.yaw=o.rumbo;b.actor.root.rotation.y=o.rumbo}return mandar(b,{ruta:null,...o})},
  soltar:i=>soltar(K.gente[i],[K.p,K.camera.position]),
  visto:(b,r=46)=>hypot(b.p.x-K.p.x,b.p.z-K.p.z)<r||hypot(b.p.x-K.camera.position.x,b.p.z-K.camera.position.z)<r,
  gesto(i,n,dur){if(!GESTOS[n])return DEBUG&&console.warn('No existe el gesto '+n);const a=i==='yo'?K.player.atril:K.gente[i].actor;a.director.forzar(n,dur)},
  humor(i,o){const a=i==='yo'?K.player.atril:K.gente[i].actor;a.director.animo?.(o)},
  // Quien esté cerca se entera: mira, y si toca, celebra.
  corro({x,z},r=9,accion='wave',dur=2.4,menos=[]){let n=0;for(const b of K.gente){if(b.wet||b.orden||menos.includes(b.i)||hypot(b.p.x-x,b.p.z-z)>r)continue;n++;const T0=.12+.05*hypot(b.p.x-x,b.p.z-z)+.2*random();mandar(b,{ruta:null,mira:{x,z},espera:T0});M.luego(T0,()=>{if(b.orden){b.orden.accion=accion;b.actor.director.forzar?.(elige(['aplaude','viva','botes']),dur)}});M.luego(T0+dur,()=>soltar(b,[K.p,K.camera.position]))}return n},
  // Lo que hace el cuerpo de quien juega, encima de andar o estar de pie: {agacha,inclina,giro,mano(s)…}
  cuerpo(o){K.motion.encargo=o||null},
  // ── Tiempo ──
  luego(s,f){const e={s,f};M.cola.push(e);return e},cola:[],
  // ── La cámara y el cuerpo de quien juega ──
  mirar(x,z,k=1){K.rumbo=K.rumbo+vuelta(atan2(x-K.p.x,z-K.p.z)-K.rumbo)*k},
  encuadre({x,z,y=1.1,giro,alto=.12,dist=3.2,fov=0,dt=1/60,k=4.2}){const c=K.camera,Y=(K.p.y||0)+y,X=x-sin(giro)*cos(alto)*dist,Z=z-cos(giro)*cos(alto)*dist
   M.ojo.lerp(punto.set(X,Y+sin(alto)*dist,Z),M.ojoNuevo?1:1-exp(-k*dt));M.foco.lerp(punto.set(x,Y,z),M.ojoNuevo?1:1-exp(-k*1.25*dt));M.ojoNuevo=false
   c.position.copy(M.ojo);c.lookAt(M.foco);lente(c,fov,1-exp(-k*dt))},
  // La cámara puesta a mano: dónde está y a qué mira. Llega siempre con suavidad.
  camara([x,y,z],[a,b,c],{fov=0,dt=1/60,k=6}={}){const C=K.camera,u=M.ojoNuevo?1:1-exp(-k*dt),w=M.ojoNuevo?1:1-exp(-k*1.2*dt);M.ojoNuevo=false;M.ojo.lerp(punto.set(x,y,z),u);M.foco.lerp(punto.set(a,b,c),w);C.position.copy(M.ojo);C.lookAt(M.foco);lente(C,fov,u)},
  mate,lustre,cristal,Bote,
  ojo:new T.Vector3(),foco:new T.Vector3(),ojoNuevo:true,
  desdeAqui(){M.zoom=K.camera.fov;M.ojo.copy(K.camera.position);K.camera.getWorldDirection(M.foco).multiplyScalar(3).add(M.ojo);M.ojoNuevo=false},
  // Rumbo de cámara con el camino más despejado entre el ojo y la cara.
  despejado(x,z,quiere,dist,y=K.p.y){let mejor=quiere,n0=-1;for(const g of [0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,PI]){let n=0;for(let d=.5;d<=dist+.3;d+=.22){punto.set(x-sin(quiere+g)*d,0,z-cos(quiere+g)*d);if(resolve(punto,y+.9,.16)||floorAt(punto.x,punto.z)>y+.9)break;n++}if(n>n0+(g?1:0)){n0=n;mejor=quiere+g}}return mejor}
 }
 M.avanzar=dt=>{for(let i=0;i<M.cola.length;){const e=M.cola[i];if((e.s-=dt)<=0){M.cola.splice(i,1);e.f()}else i++}}
 return M
}
