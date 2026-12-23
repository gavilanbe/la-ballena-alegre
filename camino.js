import {floorAt,resolve} from './fisica.js'
const {hypot,ceil,abs}=Math
// El mismo radio, sólidos y peldaños que usa Anahí al caminar a mano.
// Sólo se ejecuta al pedir una acción cercana. Nunca cambia de lado del agua.
const v={x:0,z:0}
function libre(x,z,y){
 v.x=x;v.z=z
 return !resolve(v,Math.max(0,y),.2899)||hypot(v.x-x,v.z-z)<.001
}
function recto([x,z],[X,Z]){
 const n=Math.max(1,ceil(hypot(X-x,Z-z)/.08))
 let h=floorAt(x,z)
 for(let i=1;i<=n;i++){
  const u=x+(X-x)*i/n,w=z+(Z-z)*i/n,y=floorAt(u,w)
  if(abs(h-y)>.284||!libre(u,w,y))return false
  h=y
 }
 return true
}
function tramo(a,b,tope){
 if(recto(a,b))return [b]
 const inc=.213,h=(x,z)=>hypot(x-b[0],z-b[1])
 const queue=[{a,g:0,f:h(...a),i:0,j:0}],cost=new Map([[0,0]])
 // Búsqueda acotada para esquivar troncos, jambas, bancos y setos.
 for(let k=0;k<tope&&queue.length;k++){
  let m=0
  for(let i=1;i<queue.length;i++)if(queue[i].f<queue[m].f)m=i
  const p=queue[m];queue[m]=queue[queue.length-1];queue.pop()
  if(cost.get(p.i*512+p.j)<p.g)continue
  if(h(...p.a)<.39&&recto(p.a,b)){
   const ruta=[b];let end=b
   for(let q=p;q.prev;q=q.prev){
    if(!recto(q.prev.a,end)){ruta.unshift(q.a);end=q.a}
   }
   return ruta
  }
  for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++){
   if(!u&&!w)continue
   let i=p.i+u,j=p.j+w,key=i*512+j,g=p.g+(u*w?1.414214:1)*inc
   if((cost.get(key)??99)<=g+.0001)continue
   let next=[a[0]+i*inc,a[1]+j*inc],f=g+1.16*h(...next)
   if(f>21||!recto(p.a,next))continue
   cost.set(key,g);queue.push({a:next,i,j,g,f,prev:p})
  }
 }
 return null
}
// `tope`: cuánto se busca antes de darlo por imposible.
export function camino(p,puntos,tope=2000){
 let ruta=[],a=[p.x,p.z]
 for(let b of puntos){
  if(hypot(a[0]-b[0],a[1]-b[1])<.009)continue
  const part=tramo(a,b,tope)
  if(!part)return null
  ruta.push(...part);a=b
 }
 return ruta
}
