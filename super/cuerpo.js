// El cuerpo acompaña a la mano: a lo que cae más lejos de lo que da el brazo se llega inclinándose hacia ello, como en
// cualquier tienda, y al soltarlo se vuelve. Así el brazo mide siempre lo que mide. Va en los ejes de la mirada del puesto.
import * as T from 'three'
import {V,PI,tan,sqrt,exp,min,max,ceil} from './comun.js'
import {LARGO,MARGEN} from './manos.js'
// Hasta dónde llega la muñeca sin moverse del sitio, y lo que uno está dispuesto a inclinarse.
const ALCANCE=.70
export function crearCuerpo({D,I}){
 const va=V(),vel=V(),meta=V(),L=V(),inv=new T.Quaternion(),giro=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ');let cara=null
 return {va,
  suelta(){va.set(0,0,0);vel.set(0,0,0);cara=null},
  // `cam`: la mirada del puesto (p, q), sin inclinarse. Devuelve en `p` y `q` la de ahora. `vuelve`: cuánto se va la
  // cabeza detrás de la mano; `tope`: lo que uno está dispuesto a inclinarse, en metros. En la caja, donde enfrente hay
  // alguien, ni se agacha ni le vuelve la cara: solo se arrima (y con `vuelve` negativo, la sigue mirando a ella).
  avanza(dt,cam,p,q,quieto,vuelve=1,tope=.68){
   inv.copy(cam.q).invert();meta.set(0,0,0);let n=0
   for(const b of [D,I]){if(!b.cuerpo||!b.raiz.visible)continue;L.copy(b.donde).sub(cam.p).applyQuaternion(inv);const l=L.length(),m=tan(cam.f*PI/360),alto=L.y*.8-L.z*m,e=min(tope,max(0,l-ALCANCE,alto>0?l*(1-(LARGO*.97*sqrt(1+m*m)-MARGEN)/alto):0))*b.cuerpo;/* lo que falta para que el brazo, saliendo de abajo, no se estire */if(e>.004){meta.addScaledVector(L,e/l);n++}}
   if(n>1)meta.multiplyScalar(1/n)
   if(vuelve<=0){L.set(0,1,0).applyQuaternion(inv);meta.addScaledVector(L,-.75*meta.dot(L))}
   // Sale con ganas y vuelve sin prisa; nunca se pasa de largo.
   const w=quieto?9:meta.lengthSq()>va.lengthSq()?17:10,k=max(1,ceil(dt*120)),h=dt/k;for(let i=0;i<k;i++){L.copy(meta).sub(va).multiplyScalar(w*w).addScaledVector(vel,-2*w);vel.addScaledVector(L,h);va.addScaledVector(vel,h)}
   // Y la cabeza se vuelve un poco hacia lo que coge.
   cara=cara===null?vuelve:cara+(vuelve-cara)*(1-exp(-7*dt));p.copy(va).applyQuaternion(cam.q).add(cam.p);q.copy(cam.q).multiply(giro.setFromEuler(eu.set(va.y*.95*cara,-va.x*.62*cara,0,'YXZ')))
  }}
}
