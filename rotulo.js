// «la ballena alegre» de un trazo, como si la escribiera el surtidor de la torre.
// Letra propia, enlazada por la línea de base, inspirada en la caligrafía
// del folleto de los sesenta. Unidades: altura de la x = 1, y hacia arriba.
const letras={
 // cada letra empieza y termina apoyada en la línea de base
 l:[.86,[[.06,.02],[.3,.3],[.56,1.02],[.66,1.74],[.52,2.22],[.33,2.06],[.24,1.42],[.23,.62],[.34,.1],[.58,-.02]]],
 // la «b» cierra su panza y levanta la pluma
 b:[1.16,[[.06,.02],[.3,.3],[.56,1.02],[.66,1.74],[.52,2.22],[.33,2.06],[.24,1.42],[.2,.62],[.3,.1],[.62,-.03],[.96,.16],[1.06,.54],[.92,.9],[.62,.99],[.35,.8]]],
 a:[1.12,[[.02,.0],[.3,.0],[.62,.1],[.84,.44],[.88,.9],[.74,1.03],[.42,1.0],[.14,.68],[.14,.24],[.38,-.02],[.66,.14],[.85,.5],[.88,.92],[.85,.4],[.98,.0]]],
 e:[.94,[[.02,.02],[.3,.16],[.62,.5],[.7,.86],[.48,1.05],[.22,.84],[.15,.42],[.3,.06],[.6,-.03]]],
 n:[1.24,[[.02,.02],[.14,.3],[.2,.78],[.28,1.0],[.36,.8],[.34,.02],[.38,.5],[.6,.96],[.84,.92],[.92,.6],[.92,.2],[1.06,-.02]]],
 g:[1.14,[[.02,.0],[.3,.0],[.62,.1],[.84,.44],[.88,.9],[.74,1.03],[.42,1.0],[.14,.68],[.14,.24],[.38,-.02],[.66,.14],[.85,.5],[.88,.92],[.87,.2],[.8,-.54],[.54,-.86],[.24,-.74],[.3,-.42],[.7,-.16],[1.02,.0]]],
 r:[.92,[[.02,.02],[.16,.4],[.26,.92],[.34,1.1],[.42,.92],[.56,.9],[.72,.9],[.7,.5],[.7,.16],[.84,-.02]]]
}
const E=1.1 // letra algo más abierta que el trazo original
function palabra(s,x0,cola){
 let x=x0
 const puntos=[]
 for(const k of s){
  const [ancho,p]=letras[k]
  for(const [u,v] of p)puntos.push([x+u*E,v])
  x+=ancho*E
 }
 if(cola)for(const [u,v] of cola)puntos.push([x+u,v])
 return [puntos,x]
}
// Devuelve cada golpe de pluma en orden; `partida` la compone en dos renglones.
export function trazos(partida=false){
 const lista=[]
 let x=0
 const pon=(s,y=0,cola,hueco=.62)=>{const [p,fin]=palabra(s,x,cola);lista.push(p.map(([u,v])=>[u,v+y]));x=fin+hueco}
 const y=partida?2.72:0,rabo=[[.1,.02],[.3,.16],[.42,.42]],lazo=[[.06,.0],[.34,.08],[.6,.4],[.66,.72]]
 pon('la',y);pon('b',y,null,0);pon('allena',y,rabo,partida?.62:1.2)
 const w=x;if(partida)x=0
 pon('alegre',0,lazo)
 if(partida){const d=(w-x)/2;for(const q of lista.at(-1))q[0]+=d+.55}
 // Inclinación y marea: la línea de base sube y baja como el agua
 for(const p of lista)for(const q of p){q[1]+=.085*Math.sin(q[0]*.62+.4);q[0]+=.17*q[1]}
 return lista
}
export function curva(puntos,pasos=9){
 const s=[],n=puntos.length,P=i=>puntos[Math.max(0,Math.min(n-1,i))]
 for(let i=0;i<n-1;i++){
  const a=P(i-1),b=P(i),c=P(i+1),d=P(i+2)
  const u=Math.hypot(b[0]-a[0],b[1]-a[1])**.5||1e-4,v=Math.hypot(c[0]-b[0],c[1]-b[1])**.5||1e-4,w=Math.hypot(d[0]-c[0],d[1]-c[1])**.5||1e-4
  const m1=[0,1].map(k=>(c[k]-b[k])+v*((b[k]-a[k])/u-(c[k]-a[k])/(u+v))),m2=[0,1].map(k=>(c[k]-b[k])+v*((d[k]-c[k])/w-(d[k]-b[k])/(v+w)))
  for(let j=0;j<pasos;j++){
   const t=j/pasos,t2=t*t,t3=t2*t
   s.push([0,1].map(k=>(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m1[k]+(-2*t3+3*t2)*c[k]+(t3-t2)*m2[k]))
  }
 }
 s.push(puntos[n-1]);return s
}
