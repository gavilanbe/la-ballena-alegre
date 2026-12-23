import {plantarJardin} from './crasas.js'
import {palmera} from './palmeras.js'
import {SETO,MATA} from './arboles.js'

// Los jardines que van fuera del inventario general: el paseo y la piscina, la torre, recepción y las
// jardineras de las tiendas. Cada zona junta sus filas en un macizo y lo planta de una vez, con el mismo
// follaje y el mismo viento del pinar. Medidas en metros; las alturas, desde `y`.
const {sin,cos,atan2,hypot,PI,max,round,floor,abs}=Math
export const LANTANA=['#f0812a','#ffae35','#ffd65a','#ec5c34'],ADELFA=['#f29ab4','#f8bccb','#e87c9e','#fbd9e0'],GERANIO=['#e4483f','#f2f0e6','#f0a0ac','#d8433c']
export const VERDES={claro:['#6a8a3e','#72933f','#617f39'],hondo:['#4a6b31','#507236','#446430'],pardo:['#5f7a3a','#6b8440','#577236']}
export function macizo({x:X=0,z:Z=0,a:A=0}={}){
 const filas=[],ca=cos(A),sa=sin(A),fx=(x,z)=>X+x*ca+z*sa,fz=(x,z)=>Z-x*sa+z*ca
 const pon=e=>{const q={...e,x:fx(e.x,e.z),z:fz(e.x,e.z),a:(e.a||0)+A};if(e.px!=null){q.px=fx(e.px,e.pz);q.pz=fz(e.px,e.pz)}filas.push(q);return q}
 const M={filas,pon,
  // Mata suelta de `w` metros de ancho y `h` de alto. `flores`, cuántas; `petalos`, sus tonos.
  mata(x,z,w,h,c=VERDES.hondo[abs(round(x*3+z))%3],q={}){return pon({g:'copa.mata'+(sin(x*9+z*5)>0?1:0),x,y:q.y||0,z,w:w/MATA[0],h:h/MATA[1],d:(q.d||w)/MATA[2],a:q.a??x*7+z,c,flores:q.flores,petalos:q.petalos,flor:q.flor})},
  // Arbusto grande y redondo: una mata alta en medio y otras más bajas alrededor.
  arbusto(x,z,w,h,y=0,tonos=['#4d6f33','#577a3a','#45662f','#5f8040']){
   const n=max(4,round(w*1.9)),m=c=>tonos[c%tonos.length];M.mata(x,z,w*.66,h,m(n),{y});M.mata(x+w*.07,z-w*.05,w*.5,h*.94,m(n+1),{y})
   for(let i=0;i<n;i++){const a=i*PI*2/n+x,d=w*(.27+.05*sin(i*2.6));M.mata(x+cos(a)*d,z+sin(a)*d*.92,w*(.44+.05*sin(i*1.9+z)),h*(.66+.14*sin(i*2.3+x)),m(i),{y,a:a*3})}
  },
  // Tramo de seto recortado entre dos puntos.
  seto(x,z,u,v,h,w,{y=0,tonos=VERDES.hondo}={}){
   const L=hypot(u-x,v-z),n=max(1,round(L/1.35)),a=-atan2(v-z,u-x)
   for(let i=0;i<n;i++){const t=(i+.5)/n;pon({g:'copa.seto',x:x+(u-x)*t,y,z:z+(v-z)*t,w:(L/n+.05)/SETO[0],h:h*(1+.04*sin(i*2.7+x))/SETO[1],d:w*(1+.05*cos(i*1.9+z))/SETO[2],a:a+(i%2?PI:0),c:tonos[(i*2+abs(round(x)))%tonos.length]})}
  },
  palma(q){for(const e of palmera(q))pon(e)},
  bolo(x,y,z,w,h,d,a,c){pon({g:'crasa.bolo'+abs(floor(x*7+z*3))%3,x,y,z,w,h,d,a,c})},
  yuca(x,y,z,r,q={}){pon({g:'crasa.'+(q.lirio?'lirio':'yuca'),x,y,z,w:r/.5,h:(q.h||r)/.5,a:q.a??x*5+z*3,c:q.c||'#fff'})},
  hierba(x,z,l,q={}){pon({g:'hierba',x,y:q.y||0,z,w:l*1.15,h:l,a:q.a??x*9+z*4,c:q.c||['#7d9448','#8ba24e','#6f8a45'][abs(round(x*5+z*7))%3]})},
  plantar(scene,geo,nombre){if(scene.userData.arboleda&&filas.length)plantarJardin(scene,geo,filas,nombre)}
 }
 return M
}
