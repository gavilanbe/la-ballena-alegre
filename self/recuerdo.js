// Lo que el self-service recuerda de una visita a otra: cuántas van, el plato de aquel día y lo que Puri te
// suele servir. Es lo que hace que la segunda vez haya otra gente, otro plato y un «¿lo de siempre?».
const ent=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
export const leerSelf=o=>{if(!o||typeof o!=='object'||!ent(o.n,0,9999))return null;const r={n:o.n};for(const k of ['visto','fav'])if(ent(o[k],0,11))r[k]=o[k];return r}
export const LA_DE={1:'la del gazpacho',2:'la de la paella',3:'la de la tortilla',6:'la de los macarrones',7:'la de las croquetas'}
