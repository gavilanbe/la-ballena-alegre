// Lo que el bar recuerda de quien juega: si ya abrió, lo último que tomó, cuántas cosas y su récord de vueltas.
// Va en `partida.barPlaza`. Sin esa clave (una partida vieja) o con valores raros, como si fuera el primer día.
export const CARTA=['horchata','granizado','batido','bikini','bravas','aceitunas']
const entero=(v,tope)=>Number.isFinite(v)&&v>0?Math.min(tope,Math.floor(v)):0
export function leerBar(o){
 const q=o&&typeof o==='object'?o:{},r={a:q.a===1?1:0,n:entero(q.n,9999),v:entero(q.v,99),d:entero(q.d,9999)}
 if(CARTA.includes(q.p))r.p=q.p
 return r
}
// Una de la lista, y nunca la misma dos veces seguidas: nadie repite el chiste con la broma aún caliente.
const dichas=new Map()
export const elige=l=>{const n=l.length,k=l[0];let i=Math.random()*n|0;if(n>1&&dichas.get(k)===i)i=(i+1+(Math.random()*(n-1)|0))%n;dichas.set(k,i);return l[i]}
