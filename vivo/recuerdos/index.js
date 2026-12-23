// Los recuerdos: las chapas, los tesoros y las dos piezas del cuento. Nada flota: cada cosa está
// puesta en su sitio y se coge a su manera. Ver COMO-ANADIR.md, «Los recuerdos».
import {crearChapas} from './chapas.js'
import {crearEscenas} from './escenas.js'
import {crearTesoros} from './tesoros/index.js'
import {crearCuento} from './cuento/index.js'
import {reflejar} from '../../coleccion.js'
const {hypot}=Math
export function crearRecuerdos(K,M){
 const chapas=crearChapas(K,M),escenas=crearEscenas(K,M),tesoros=crearTesoros(K,M,escenas),cuento=crearCuento(K,M,escenas),pica=M.fauna.zonas.find(z=>z.tipo==='urraca'),casa={x:pica.x,z:pica.z}
 let reloj=0
 // La urraca se entera antes que nadie: está donde la chapa que queda más a mano, y de allí se va a la siguiente.
 function urraca(){
  const q=pica.chapa;if(pica.hay){if(q&&(q.est!=='suelo'||K.tiene(q.h.id)))pica.vieja=true;return}
  const o=chapas.cercana(K.p.x,K.p.z,null,13.5),d=o?hypot(o.x-K.p.x,o.z-K.p.z):1e9
  if(o&&d<34){pica.x=o.x;pica.z=o.z;pica.chapa=o;const s=chapas.cercana(o.x,o.z,o);pica.sigue=s&&hypot(s.x-o.x,s.z-o.z)<90?{x:s.x,z:s.z}:null;pica.vieja=false}
  else if(!chapas.cercana(0,0)){pica.x=casa.x;pica.z=casa.z;pica.chapa=pica.sigue=null}
  else{pica.x=0;pica.z=-999;pica.chapa=null}}
 function tick(dt){if((reloj-=dt)<0){reloj=.5;urraca();reflejar((1-.55*K.dia)*(1-.75*K.oscuro))}chapas.tick(dt);tesoros.tick(dt);cuento.tick()}
 return {tick,chapas,escenas,tesoros,cuento,limpiar(){chapas.limpiar();escenas.limpiar();tesoros.limpiar();cuento.limpiar();pica.chapa=pica.sigue=null;pica.vieja=false;pica.x=0;pica.z=-999}}
}
