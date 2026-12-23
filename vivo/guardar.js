// Lo que se guarda del camping vivo, y cómo se comprueba al leerlo de una copia.
// Un plan nuevo no necesita tocar nada aquí: `datos` admite números, textos cortos y listas de números.
const ent=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const claves=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.entries(o).filter(([k])=>/^[a-zA-Z0-9]{1,24}$/.test(k)).slice(0,80):[]
const simple=v=>typeof v==='boolean'||typeof v==='string'&&v.length<=60||typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e7||Array.isArray(v)&&v.length<=160&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e7)
export const vacio=()=>({v:1,planes:{},hallado:{},cromos:{},sobres:0,pong:{},visto:false,mural:0})
export function leerVivo(o){
 if(!o||typeof o!=='object'||o.v!==1)return null
 const r=vacio()
 for(const [k,e] of claves(o.planes)){
  if(!e||![0,1,2].includes(e.estado))continue
  const q={estado:e.estado,n:ent(e.n,0,99)?e.n:0}
  if(typeof e.marca==='number'&&Number.isFinite(e.marca)&&Math.abs(e.marca)<1e7)q.marca=e.marca
  if(e.oro===true)q.oro=true
  const d=Object.fromEntries(claves(e.datos).filter(([,v])=>simple(v)));if(Object.keys(d).length)q.datos=d
  r.planes[k]=q
 }
 for(const [k,n] of claves(o.cromos))if(ent(n,1,9999))r.cromos[k]=n
 // Lo hallado, por familias (familias.js): {conchas:{vieira:2}}
 for(const [g,q] of claves(o.hallado)){const L=claves(q).filter(([,n])=>ent(n,1,9999));if(L.length)r.hallado[g]=Object.fromEntries(L)}
 r.sobres=ent(o.sobres,0,999)?o.sobres:0
 for(const [k,n] of claves(o.pong))if(ent(n,0,9999))r.pong[k]=n
 r.visto=o.visto===true
 // Cuántas chapas hay clavadas en la tabla de N5; 29 es que además ya echa agua.
 r.mural=ent(o.mural,0,29)?o.mural:0
 return r
}
