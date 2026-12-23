// Las hamacas entre pinos: quién se ha echado en cada una. Una de cada tres se queda siempre libre, para ti.
import {PAREJAS} from '../gente/holas.js'
const DIA=[['duerme',38],['lee',34],['mece',14]],TARDE=[['mece',34],['duerme',12]],NOCHE=[['duerme',14]]
const elige=(L,u)=>{u*=100;for(const [n,w] of L)if((u-=w)<=0)return n;return null}
const TODOS=PAREJAS.flat()
export default {
 id:'hamacas',lugar:'calle',
 sitios(M,azar){
  const L=[]
  for(const h of M.hamacas.lista){
   const n=h.n+5200;if(h.n%3===0)continue
   for(const [hora,T,k] of [['dia',DIA,1],['tarde',TARDE,4],['noche',NOCHE,7]]){const que=elige(T,azar(n,k));if(que)L.push({x:h.x,z:h.z,a:h.g,oficio:'hamaca',hamaca:h,que,hora,quien:TODOS[azar(n,k+1)*TODOS.length|0],permite:()=>!h.mia})}
  }
  return L}
}
