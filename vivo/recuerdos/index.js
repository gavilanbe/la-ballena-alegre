// Los recuerdos: las chapas, los tesoros y las dos piezas del cuento. Nada flota: cada cosa está
// puesta en su sitio y se coge a su manera. Ver COMO-ANADIR.md, «Los recuerdos».
import {crearChapas} from './chapas.js'
import {crearEscenas} from './escenas.js'
import {crearTesoros} from './tesoros/index.js'
import {crearCuento} from './cuento/index.js'
import {crearMural} from './mural/index.js'
import {reflejar} from '../../coleccion.js'
const {hypot}=Math
export function crearRecuerdos(K,M){
 const chapas=crearChapas(K,M),escenas=crearEscenas(K,M),tesoros=crearTesoros(K,M,escenas),cuento=crearCuento(K,M,escenas),mural=crearMural(K,M,escenas),pica=M.fauna.zonas.find(z=>z.tipo==='urraca'),casa={x:pica.x,z:pica.z}
 let reloj=0
 // La urraca se entera antes que nadie: está donde la chapa que queda más a mano, y de allí se va a la siguiente.
 // Cuando no queda ninguna cerca, se posa en la tabla de N5 a mirar las que ya están clavadas.
 const ve=(q,x)=>{pica.x=q.x;pica.z=q.z;Object.assign(pica,{chapa:null,sigue:null,percha:null,vieja:false},x)}
 function urraca(){
  const q=pica.chapa,T=mural.percha,o=chapas.cercana(K.p.x,K.p.z,null,13.5),d=o?hypot(o.x-K.p.x,o.z-K.p.z):1e9;pica.busca=o||T||casa
  if(pica.hay){if(q&&(q.est!=='suelo'||K.tiene(q.h.id))||pica.percha&&!T)pica.vieja=true;else if(!q&&!pica.percha&&T&&d>34&&pica.z>-900){pica.vieja=true;pica.sigue=T}return}
  if(d<34){const s=chapas.cercana(o.x,o.z,o);ve(o,{chapa:o,sigue:s&&hypot(s.x-o.x,s.z-o.z)<90?{x:s.x,z:s.z}:null})}
  else if(T&&hypot(T.x-K.p.x,T.z-K.p.z)<40)ve(T,{percha:T})
  else ve(chapas.cercana(0,0)?{x:0,z:-999}:casa)}
 function tick(dt){if((reloj-=dt)<0){reloj=.5;urraca();reflejar((1-.55*K.dia)*(1-.75*K.oscuro))}chapas.tick(dt);tesoros.tick(dt);cuento.tick();mural.tick(dt)}
 return {tick,chapas,escenas,tesoros,cuento,mural,limpiar(){mural.limpiar();chapas.limpiar();escenas.limpiar();tesoros.limpiar();cuento.limpiar();ve({x:0,z:-999})}}
}
