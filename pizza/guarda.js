// Lo que se guarda del puesto: la masa que llevas, el pan del estante y las veces que has ido. Una ficha pequeña que aguanta cualquier cosa.
const FIGURAS=['bola','gato','conejo','caracol','ballena','serpiente','rosquilla','cara','estrella','erizo','tortuga','luna']
const entero=(v,a,b,d=0)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):d,forma=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{648}$/.test(s)?s:null
// Los ojos ([punto, tamaño, hondo]) y las agujas ([punto, largo, tumbada, girada, de la figura]).
const TOPES={o:[22,[[0,2561],[5,120],[-250,100],[0,18]]],a:[18,[[0,2561],[5,90],[-200,200],[-700,700],[0,1]]]}
function pegado(q,o){for(const k in TOPES){const [n,L]=TOPES[k];if(!Array.isArray(q[k]))continue;const r=q[k].filter(v=>Array.isArray(v)&&v.length===L.length&&v.every(Number.isFinite)).slice(0,n).map(v=>v.map((x,i)=>entero(x,...L[i])));if(r.length)o[k]=r}return o}
export function leerMasa(v){
 if(!v||typeof v!=='object'||Array.isArray(v))return null
 // v: veces que has pedido; r: masas que te ha regalado; u: la última que pediste; n: porciones comidas; j: las que sacaste en su punto.
 const o={v:entero(v.v,0,9999),r:entero(v.r,0,999)},b=v.b&&typeof v.b==='object'?v.b:null;if(v.u!=null)o.u=entero(v.u,0,2);for(const k of ['n','j'])if(v[k])o[k]=entero(v[k],0,9999)
 // d: 0 en la mochila, 1 en la mano, 2 en la cara. s: lo seca que está; h: harina; m: mugre (las tres, de 0 a 99).
 if(b){const f=forma(b.f);o.b=pegado(b,{d:entero(b.d,0,2),s:entero(b.s,0,99),h:entero(b.h,0,99),m:entero(b.m,0,99),g:entero(b.g,20,130,100)});if(f)o.b.f=f;if(FIGURAS.includes(b.n))o.b.n=b.n}
 if(Array.isArray(v.p)){const L=v.p.map(q=>q&&typeof q==='object'&&forma(q.f)?pegado(q,{f:q.f,n:FIGURAS.includes(q.n)?q.n:'bola',t:entero(q.t,10,150,90)}):null).filter(Boolean).slice(-6);if(L.length)o.p=L}
 // k: a quién le regalaste la última figura, y cuál era.
 if(Array.isArray(v.k)&&FIGURAS.includes(v.k[1]))o.k=[entero(v.k[0],0,60),v.k[1]]
 return o.b||o.p||o.v||o.r||o.k?o:null}
