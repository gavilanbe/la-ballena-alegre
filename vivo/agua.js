// El mar para la gente (M.mar): a qué altura está el agua en cada punto, cuánto falta para la ola, y lo que
// deja quien se baña: el cerco, las ondas y las gotas. La superficie es la de oleaje.js y el dibujo, el de pisadas.js.
import {crearPisadas} from '../pisadas.js'
import {coast} from '../fisica.js'
import {altura,falta,cual,GRANDE,SERIE,PASO} from '../oleaje.js'
const {hypot,random,sin,cos,PI}=Math
export function crearAgua(K){
 let A=null,crece=null;const dentro=new Map(),agua=()=>A||(A=crearPisadas(K.scene,{corro:true}))
 const cerca=(x,z)=>{const C=K.camera.position;return hypot(C.x-x,C.z-z)<36}
 return {
  SERIE:SERIE/PASO,                      // segundos entre ola y ola
  orilla:coast,hondo:(x,z)=>z-coast(x),  // metros mar adentro
  altura:(x,z)=>altura(x,z-coast(x),K.t),falta:(x,z)=>falta(x,z-coast(x),K.t),
  // Una ola grande: la primera que tarde al menos `tras` segundos en llegar a este punto. Devuelve cuántos faltan.
  grande(x,z,{alto=1.9,tras=2.4}={}){const d=z-coast(x);let f=falta(x,d,K.t);while(f<tras)f+=SERIE/PASO;GRANDE.value[1]=cual(x,d,K.t+f);crece={alto,muere:K.t+f+2.6};return f},
  get crece(){return GRANDE.value[0]},
  onda(x,z,r=.12,v=.85,dura=.7,fuerza=.6,corona=0){if(cerca(x,z))agua().onda(x,z,r,v,dura,fuerza,corona)},
  gotas(x,z,k=.4,n=8,rumbo=0,abre=2*PI){if(cerca(x,z))agua().gotas(x,z,K.t,k,n,rumbo,abre)},
  chapuzon(x,z,k=.5){if(cerca(x,z))agua().chapuzon(x,z,K.t,k)},
  // Quien está en el agua lleva siempre su cerco. `o` tiene `p`, y `puntos` son [x, z, radio] en sus ejes.
  entra(o,{puntos=[[0,0,.25]],fuerza=.42,cada=1.35}={}){dentro.set(o,{puntos,fuerza,cada,q:cada*random()})},
  sale(o){dentro.delete(o)},
  tick(dt){
   if(crece){const v=GRANDE.value,m=K.t<crece.muere?crece.alto:0;v[0]+=Math.sign(m-v[0])*Math.min(Math.abs(m-v[0]),dt*1.15);if(!m&&!v[0])crece=null}
   for(const [o,e] of dentro){
    const p=o.p;if(o.seve===false||!cerca(p.x,p.z)||e.fuerza<=0)continue;const g=o.actor?.root.rotation.y||0;e.q-=dt;const toca=e.q<0;if(toca)e.q=e.cada*(.75+.5*random())
    for(const [x,z,r] of e.puntos){const X=p.x+x*cos(g)+z*sin(g),Z=p.z-x*sin(g)+z*cos(g),v=.06*sin(K.t*2.3+x*9+z*5+p.x);agua().cerco(X,Z,r*(1.5+v),e.fuerza);if(toca)agua().onda(X,Z,r*.85,.42,1.45,.40)}}
   A?.avanza(K.t,dt)},
  limpiar(){A?.limpia();crece=null;GRANDE.value[0]=0}
 }
}
