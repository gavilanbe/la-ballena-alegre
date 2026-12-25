// Lo que la casa del loco recuerda de ti. Aguanta partidas viejas y valores raros.
const {min}=Math
// v visitas · q cosas ya vistas dentro · g gritos · p piedras · w zarandeos · d si ya te han dibujado
// b timbrazos que te han contestado
// n veces que te has atrevido · r hasta cuánto has aguantado · c la chancla: 1 perdida, 2 colgada en la verja, 3 comentada
export function leerLoco(o){
 if(!o||typeof o!=='object'||Array.isArray(o))return null;const r={}
 for(const [k,m] of [['v',9999],['q',99],['g',9999],['p',9999],['w',9999],['d',1],['r',999],['n',9999],['c',3],['b',999]])if(Number.isInteger(o[k])&&o[k]>=0)r[k]=min(o[k],m);return r
}
// El alcorque: s lo dibujado · t el tres en raya · h dónde contestaron la última vez · g partidas ganadas · n veces
// k la canica ya está fuera · c dónde se quedó · r si hay premio · v veces que te has extrañado
export function leerAlcorque(o){
 if(!o||typeof o!=='object'||Array.isArray(o))return null;const r={}
 if(typeof o.s==='string'&&o.s.length<=4800&&/^[\w\-.]*$/.test(o.s))r.s=o.s
 if(typeof o.t==='string'&&/^[.XO]{9}$/.test(o.t))r.t=o.t
 for(const [k,m] of [['g',999],['n',9999],['k',1],['r',1],['v',9999],['h',8]])if(Number.isInteger(o[k])&&o[k]>=0&&(k!=='h'||o[k]<=8))r[k]=min(o[k],m)
 if(Array.isArray(o.c)&&o.c.length===2&&o.c.every(v=>Number.isFinite(v)&&v>=0&&v<=1))r.c=o.c.map(v=>Math.round(v*1e4)/1e4)
 return r
}
