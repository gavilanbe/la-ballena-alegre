// Centros aproximados según el vuelo 2005134. +v siempre apunta a la calle.
// La familia por posición, la altura de la tarima y el mobiliario son recreaciones.
import extra from './extra.json'
const {cos,sin,PI,abs,floor}=Math
export const alojamientos=[]
const plantas={
 finlandes:{nombre:'Chalé finlandés',ancho:5.99,puerta:2.709,u:0,desde:-3.12,hasta:4.08,alero:4.45,tras:-3.53,alto:2.42,bancos:[-1.962,1.962]},
 campitel:{nombre:'Campitel',ancho:6.14,puerta:1.324,u:-.32,desde:-3.02,hasta:3.34,alero:3.61,tras:-3.35,alto:2.39,bancos:[-2.23]},
 sport:{nombre:'Bungaló Sport',ancho:4.10,puerta:2.31,u:.59,desde:-2.42,hasta:3.29,alero:2.71,tras:-2.71,alto:2.3,bancos:[]}
}
const zonas=new Map(),clave=(x,z)=>floor(x/9)+floor(z/9)*100
function poner(tipo,fila,x,z,a,claro=false){
 const h=tipo==='sport'?.319:x<350?.199:.175
 const b={...plantas[tipo],n:alojamientos.length,tipo,fila,x,z,a,c:cos(a),s:sin(a),h,claro}
 alojamientos.push(b)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const k=clave(x,z)+i+j*100
  if(!zonas.has(k))zonas.set(k,[])
  zonas.get(k).push(b)
 }
}
for(const [x,z] of [[309,383.7],[321,383.7],[333,383.7],[345,383.7],[358,384],[370,384.3],[382.5,384.3],[402,385],[415,385],[428,385.6],[441,385.6],[454,386],[467,386],[480,386],[493,386],[507,386]]){
 const recta=x>350&&x<390
 // Los dos testeros ciegos se dan la espalda. La cubierta clara
 // del último par conserva su inclinación, también en la fila de mar.
 poner('finlandes','pinar',x,z,PI-.43,recta||x>505)
 if(!recta)poner('finlandes','piscina',x+3.85,z+6.9,-.43)
}
// El tramo entre el seto y el cruce T26 tiene cuatro cubiertas paralelas a la calle.
for(let i=0;i<4;i++)poner('campitel','piscina',362.04+i*8.15,392.22+i*.187,.023)
for(const [x,z,a] of extra.levante.chalets)poner('campitel','levante',x,z,a,z<370||x<540)
for(let [x,z,n,a] of [[545,89.7,4,-PI/2-.186],[557.9,93.8,6,PI/2-.164]]){
 for(let j=0;j<n;j++)poner('sport','pistas',x+.78*j,z+4.76*j,a)
}
export function mundo(b,u,v){return [b.x+u*b.c-v*b.s,b.z+u*b.s+v*b.c]}
export function huella(b){
 return [...mundo(b,0,(b.desde+b.hasta)*.5),b.ancho,b.hasta-b.desde,b.a]
}
export function alojamientoEn(x,z,margen=0){
 if(x<301||z<81||z>423||z>128&&z<354)return
 const cerca=zonas.get(clave(x,z))
 if(!cerca)return
 for(const b of cerca){
  const u=(x-b.x)*b.c+(z-b.z)*b.s,v=(z-b.z)*b.c-(x-b.x)*b.s
  if(abs(u)<b.ancho*.5+margen&&v>b.desde-margen&&v<b.hasta+margen)return b
 }
}
export function tarima(x,z){
 const b=alojamientoEn(x,z,.39)
 if(!b)return null
 const u=abs((x-b.x)*b.c+(z-b.z)*b.s),v=(z-b.z)*b.c-(x-b.x)*b.s
 if(u>b.ancho*.5||v<b.desde)return null
 if(v>b.hasta)return (b.tipo==='sport'||u<.95)&&v<b.hasta+.28?b.h-(b.tipo==='sport'?.15:.065):null
 return b.h+(b.tipo==='finlandes'&&u<.66&&v>2.88&&v<3.556?.025:.003)
}
export function bancosBungalo(spot){
 for(const b of alojamientos)for(const u of b.bancos){
  const v=b.tipo==='campitel'?2.17:3.15
  const [x,z]=mundo(b,u,v)
  spot(x,z,1.99,'Descansar en el porche','seat',{
   porche:true,lado:Math.sign(u),altura:1.05,seat:[x,b.h+.459,z,-b.a],prio:-.36,
   permite:p=>(p.z-b.z)*b.c-(p.x-b.x)*b.s>b.puerta+.1&&abs((p.x-b.x)*b.c+(p.z-b.z)*b.s)<b.ancho*.5
  })
 }
}
