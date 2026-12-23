// Lo que se va encontrando: apuntarlo, la tarjeta que se colorea, la foto que se revela y la hoja
// que se celebra cuando ya no falta ninguna. Aquí no hay nada de ninguna familia en concreto.
import {FAMILIAS} from './familias.js'
import {musica} from './sonidos.js'
import {crearTarjeta} from './tarjeta.js'
import {crearCamara} from './camara.js'
import {crearSueltas} from './sueltas.js'
for(const f of FAMILIAS)musica(f.id,f.musica)
export function crearHallazgos(K,M,{V,guardar,suceso,celebra}){
 const por={},tarjeta=crearTarjeta(K,M)
 // Cada familia es también una hoja del cuaderno: se colorea al completarla.
 const lista=FAMILIAS.map(f=>por[f.id]={f,plan:{...f,icono:f.insignia,meta:f.piezas.length,de:null,dato:()=>f.piezas.length+' de '+f.piezas.length},e:null,activa:false,veces:k=>V.hallado[f.id]?.[k]||0,tengo:()=>f.piezas.filter(k=>V.hallado[f.id]?.[k]).length})
 function cargar(){for(const r of lista){r.e=V.planes[r.f.id]??={estado:0,n:0};r.e.n=r.tengo()}sueltas.limpiar()}
 // Una pieza más. Dice si es nueva, cuántas van y si con ella se completa.
 function halla(id,k,{callada=false,arte}={}){
  const r=por[id],H=V.hallado[id]??={},nueva=!H[k];H[k]=(H[k]||0)+1;r.e.estado||=1;r.e.n=r.tengo()
  const o={familia:id,k,nueva,n:r.e.n,de:r.f.piezas.length,veces:H[k],nombre:r.f.nombre(k)};guardar();suceso('halla',o)
  if(!callada)tarjeta.saca(r,o)
  if(r.e.n>=o.de&&r.e.estado!==2){r.e.estado=2;V.sobres+=r.f.sobres||2;guardar();celebra(r);o.completa=true}
  return o}
 const sueltas=crearSueltas(K,M,{lista,halla,tarjeta}),camara=crearCamara(K,M,{por,halla})
 cargar()
 return {lista,por,halla,tarjeta,camara,sueltas,cargar,tick(dt){camara.tick(dt);sueltas.tick(dt);tarjeta.avanzar(dt)}}
}
