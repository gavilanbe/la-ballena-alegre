// La megafonía: bocinas en postes que tiemblan al hablar, y un bocadillo que sale de la más cercana.
// La usa el plan de la última noche y los avisos sueltos que se oyen por el camping.
import * as T from 'three'
import {add} from '../fisica.js'
const {sin,cos,PI,min,max,abs,random}=Math
export const POSTES=[{x:238.45,z:213.2,g:.45},{x:220.25,z:394.6,g:1.2},{x:246.6,z:258.4,g:-.6}]
// Una bocina de las de toda la vida: el embudo, el cono de dentro y el motor detrás. Mira hacia +Z.
export function bocina(M,nombre='Bocina'){
 return M.prop(nombre,({sumar})=>{
  const boca=[[.030,-.10],[.040,-.04],[.062,.03],[.105,.10],[.165,.155],[.205,.180],[.213,.186],[.207,.190],[.165,.166],[.105,.112],[.058,.04]].map(([r,z])=>new T.Vector2(r,z))
  sumar(new T.LatheGeometry(boca,26).rotateX(PI/2),'#d9dacd');sumar(new T.CylinderGeometry(.004,.052,.12,18).rotateX(-PI/2),'#8d9186',0,0,.075)
  sumar(new T.CylinderGeometry(.062,.056,.12,18).rotateX(PI/2),'#a3a89c',0,0,-.15);sumar(new T.CylinderGeometry(.040,.062,.03,18).rotateX(-PI/2),'#7d8279',0,0,-.222)
  sumar(new T.TorusGeometry(.205,.009,6,28),'#b9bcae',0,0,.186);sumar(new T.BoxGeometry(.018,.12,.05),'#6f746c',0,-.10,-.13)})}
export function crearMegafonia(K,M,bocas){
 const v1=new T.Vector3(),v2=new T.Vector3(),vivas=[],puestas=[];let voz=0,hasta=0,habla=null,suelta=null
 for(const q of POSTES){
  const g=new T.Group();g.name='Megafonía';M.poner(g,q.x,q.z,0,q.g)
  add(q.x,q.z,.16,.16,0,2.7,true)
  g.add(M.prop('Poste de megafonía',({sumar,tubo})=>{sumar(new T.CylinderGeometry(.036,.044,2.76,12),'#2f6b45',0,1.38,0);sumar(new T.CylinderGeometry(.075,.085,.08,14),'#7c7f78',0,.04,0);sumar(new T.SphereGeometry(.042,10,8),'#2f6b45',0,2.77,0);tubo('#5c625a',.012,[0,2.56,-.13],[0,2.56,.13],6);tubo('#33352f',.007,[.03,2.50,.05],[.046,1.9,.01],5);tubo('#33352f',.007,[.046,1.9,.01],[.050,.3,.012],5)}))
  for(const s of [1,-1]){const b=bocina(M);b.position.set(0,2.62,s*.30);b.rotation.set(.12*s,s>0?.2:PI+.2,0,'YXZ');b.quien=q;g.add(b);puestas.push(b)}
 }
 const cerca=()=>POSTES.reduce((a,b)=>M.dist(a)<=M.dist(b)?a:b)
 return {POSTES,puestas,
  // Una bocina suelta para un plano: se queda en primer término, a un lado de la cámara.
  enPlano(si,{x=-.62,y=.34,z=-1.25,g=.5}={}){if(!si){M.quitar(suelta);return}suelta||=(()=>{const q=new T.Group(),b=bocina(M,'Bocina del plano');q.add(b);q.b=b;q.add(M.prop('Palo de la bocina',({sumar})=>sumar(new T.CylinderGeometry(.03,.03,2.4,10),'#2f6b45',0,-1.3,-.16)));vivas.push(b);return q})();const C=K.camera;C.updateMatrixWorld();K.scene.add(suelta);suelta.position.set(x,y,z).applyMatrix4(C.matrixWorld);const d=C.getWorldDirection(v1);suelta.rotation.set(0,Math.atan2(d.x,d.z)+g,0)},
  // Por dónde sale la voz en el plano: la boca de esa bocina.
  get boca(){return suelta?.parent?suelta.b.localToWorld(v2.set(0,-.10,.20)):null},
  // Dice algo por todas las bocinas. `en`: de dónde sale el bocadillo, si no es de la más cercana.
  di(texto,{dur=2.2,al,en,suena=true,din=false}={}){
   if(habla)bocas.calla(habla);const q=en||cerca(),b=habla={i:'mega',p:{x:q.x,y:M.suelo(q.x,q.z)+(q.y??2.25),z:q.z},eyes:.18,sigue:!!en?.plano},d=M.dist(q)
   if(din)M.sonar('altavoz',{fuerza:max(.25,1-d/90)});const t0=din?1.15:0
   bocas.dice(b,texto,{dur,tarda:t0,voz:false,clase:'mega',al});hasta=K.t+t0+dur-.3
   if(suena)for(let t=t0;t<t0+dur-.5;t+=1.0)M.sonar('megavoz',{delay:t,fuerza:max(.22,1-d/80),tono:.96+.08*random()});return b},
  // Mientras alguien tiene el botón apretado
  aprieta(si){hasta=si?K.t+.2:0},calla(){if(habla)bocas.calla(habla);habla=null;hasta=0},
  avanzar(dt){if(habla?.sigue&&suelta?.parent){suelta.updateMatrixWorld();habla.p.x=(suelta.b.localToWorld(v2.set(0,.02,.30))).x;habla.p.y=v2.y-.48;habla.p.z=v2.z}voz=M.hacia(voz,K.t<hasta?1:0,14,dt);if(voz<.01)return;const k=voz*(.5+.5*abs(sin(K.t*17)*sin(K.t*6.3+1)));for(const b of [...puestas,...vivas]){const e=1+.10*k*sin(K.t*52+b.position.z*9);b.scale.set(e,e,1+.16*k)}}}
}
