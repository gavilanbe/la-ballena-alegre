import {crearSelf} from './autoservicio.js'
import {crearTocon,tocon} from './tocon.js'
import {crearPorteria} from './porteria.js'
import {visibilidad} from './detalle.js'
import {crearPiscina} from './piscina.js'
import {crearAseos} from './aseos.js'
import {crearParques} from './parques.js'
import {add} from './fisica.js'
import {crearCasita} from './casita.js';import {crearEdificios} from './edificios.js'
import {cierresParcelas} from './parcelas.js'
export function equipar(scene){
 cierresParcelas(add)
 const first=scene.children.length
 crearTocon(scene)
 add(tocon.x,tocon.z,2*tocon.r,2*tocon.r,0,tocon.y+.77,true)
 const wc=crearAseos(scene),parks=crearParques(scene)
 const agua=crearPiscina(scene)
 const self=crearSelf(scene)
 const blocks=[self,crearPorteria(scene),wc,parks,crearEdificios(scene),crearCasita(scene),agua]
 for(let b of blocks)for(let w of b.walls)add(...w)
 const filtrar=visibilidad(scene,scene.children.slice(first))
 return {wc,parks,agua,self,update(t,dt,camera,p){for(let b of blocks)b.update(t,dt,camera,p);filtrar(camera)}}
}
