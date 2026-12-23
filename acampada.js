// Una única planta local para el dibujo, las colisiones y las acciones.
// +v mira hacia la calle. El eje de la caravana y el avance se nivelan por separado.
import {equipo} from './model.js'
import {cota,pendiente} from './relieve.js'
import cotas from './cotas.json'
const {cos,sin,abs,PI,floor}=Math
const levante=[[533.8,223.9,'#315a58'],[554,225,'#507e65'],[538,206,'#246f74'],[546,206.5,'#47796b'],[554,206.7,'#36576a'],[536,186,'#496766'],[554,187.5,'#2c6365']]
const celdas=new Map(),clave=(x,z)=>floor(x/8)+floor(z/8)*1024
export function puntoParcela(q,u,v){
 return [q.x+q.c*u-q.s*v,q.z+q.s*u+q.c*v]
}
function plano(q,x,z){return q.y+q.gx*(x-q.x)+q.gz*(z-q.z)}
function planta(ref,i,tipo){
 const {x,z,a}=ref,y=cota(x,z),tienda=tipo==='tienda',peque=tipo==='peque'
 const q={ref,i,x,z,a,y,tienda,peque,c:cos(a),s:sin(a),gx:y?pendiente(x,z,1,0,2.1):0,gz:y?pendiente(x,z,0,1,2.1):0,
  u:tienda?0:peque?.661:.106,v:tienda?1.761:peque?1.05:-.2,asientos:[]}
 for(let k=floor((x-5)/8);k<=floor((x+5)/8);k++)for(let j=floor((z-5)/8);j<=floor((z+5)/8);j++){
  const n=k+j*1024
  if(!celdas.has(n))celdas.set(n,[])
  celdas.get(n).push(q)
 }
 if(tienda||peque)return q
 const motor=ref.claro&&i%8===7,lev=levante.find(([u,v])=>x===u&&z===v)?.[2]
 const modo=[1,17,45,63,66,131].includes(i)?1:[2,19,56,68,111,152].includes(i)?2:[4,20,61,69,153].includes(i)?3:0
 const h=(cotas.vans[i]||Array(9).fill(0)).map(n=>n*.001)
 const baseEje=Math.max(h[0],h[1],motor?h[7]:-.1,motor?h[8]:-.1)
 const suelo=modo!==3&&(ref.cerrado||lev||i%4===0||modo===1||modo===2)
 const lectura=ref.x===227.34||!ref.mesa&&i%6===4
 const mesa=!lectura&&modo!==3,dx=ref.termo&&modo!==2?-.079*ref.side:.18*cos(i*4.27),giro=.131*sin(i)
 const vz=modo===1?1.372:(ref.x===227.1?1.379:1.55)+.13*sin(2.41*i)
 // En C72 el coche cierra el otro lado: la cocinilla deja paso hasta las sillas.
 const termo=ref.side*(i===72?2.56:2.39)
 Object.assign(q,{termo,lev,modo,h,baseEje,motor,suelo,mesa,dx,giro,vz,base:suelo?0:-.053})
 if(modo!==3)for(const lado of [-1,1]){
  if(modo===2&&lado<0)continue
  const d=mesa&&ref.termo?1.157+.041*sin(i+2*lado):(mesa?1.219:1.324)+.102*sin(i+2*lado)
  const ang=(mesa?1.352:.45+.14*cos(i))+.18*sin(i+lado)
  q.asientos.push({lado,x:d*lado+dx,z:vz+lado*(modo===1?.061:.15)+.102*sin(i*lado*6.574),a:-lado*ang})
 }
 return q
}
export const caravanas=equipo.caravanas.map((v,i)=>planta(v,i,'caravana'))
export const tiendas=equipo.canadienses.map((v,i)=>planta(v,i,'tienda'))
export const pequenaWC=planta({x:146.87,z:336.56,a:-.1},0,'peque')
export const acampada=[...caravanas,...tiendas,pequenaWC]
export const claveParcela=q=>q.peque?'wc':(q.tienda?'t':'c')+q.i
export function accesoParcela(q){
 return puntoParcela(q,q.u,q.v+(q.tienda||q.peque?1.08:.687))
}
export function cierresParcelas(add){
 for(const q of acampada){
  const {tienda,peque,motor,modo,ref}=q
  function cuerpo(x,z,w,d,h,ang=0,redondo=false){add(...puntoParcela(q,x,z),w,d,q.a-ang,h,redondo)}
  function paño(l,r,z,h){cuerpo((l+r)/2,z,r-l,.072,h)}
  if(tienda){
   paño(-1.83,-.66,q.v,1.76);paño(.66,1.83,q.v,1.76)
   paño(-1.83,1.83,-1.76,1.96)
   for(let s of [-1,1])cuerpo(1.37*s,0,1.04,3.54,1.63)
   cuerpo(0,-1.47,1.83,.56,.58)
   continue
  }
  const izq=peque?-2.04:-2.79,der=peque?2.04:motor?1.17:2.79,fondo=peque?-1.03:-2.66
  paño(izq,q.u-.48,q.v,2.6);paño(q.u+.48,der,q.v,2.6);paño(izq,der,fondo,2.6)
  for(const u of [izq,der])cuerpo(u,(q.v+fondo)/2,.086,q.v-fondo,2.6)
  if(peque){
   cuerpo(-1.21,0,1.46,1.96,1.05);cuerpo(.78,-.77,2.46,.48,1.52)
   cuerpo(1.114,1.65,.105,1.09,2.34)
   continue
  }
  cuerpo(-1.99,-1.44,1.54,2.32,1.04)
  cuerpo(-.06,-2.36,2.28,.54,1.32)
  if(motor)cuerpo(1.97,-1.44,1.61,2.44,2.39)
  else cuerpo(1.97,-1.44,1.55,2.32,1.05)
  for(const s of [-1,1]){
   if(q.lev||modo===1||ref.cerrado&&s===ref.side){
    cuerpo(s*2.821,1.303,.079,2.98,2.164)
    cuerpo(s*2.544,2.85,.56,.062,2.12)
   }else cuerpo(s*2.821,2.834,.07,.07,2.1,0,true)
   if(modo===1)cuerpo(s*1.775,2.831,2.09,.092,2.147)
  }
  if(modo===2)cuerpo(-2.191,1.389,.847,2.46,1.978)
  if(modo===3){cuerpo(-1.14,1.537,1.127,.619,.701);cuerpo(1.379,1.261,.609,.584,.672);continue}
  if(q.mesa)cuerpo(q.dx,q.vz,1.445,.808,.871,q.giro)
  for(const b of q.asientos)cuerpo(b.x,b.z,.554,.554,.973,b.a,true)
  if(modo!==2){
   if(!ref.termo&&q.i%3!==1)cuerpo(-(ref.side||1)*2.238,1.119,.757,.42,.562)
   if(ref.termo)cuerpo(-q.termo,1.246,.546,1.293,1.074)
   if(ref.nevera)cuerpo(ref.side*2.36,.453,.603,.394,.549)
  }
 }
}
// Consultas frecuentes sin crear vectores ni recorrer todas las parcelas.
function nivel(x,z,consulta){
 const lista=celdas.get(clave(x,z))
 if(!lista)return
 for(let k=0;k<lista.length;k++){
  const q=lista[k],dx=x-q.x,dz=z-q.z,u=dx*q.c+dz*q.s,v=dz*q.c-dx*q.s
  if(abs(u)>2.86||abs(v)>2.94)continue
  let piso,alto,dentro=false
  if(q.tienda){
   if(abs(u)>1.86||v< -1.96||v>2.047)continue
   piso=.081;alto=1.913-abs(u)*(q.i%2?.28:.65);dentro=v<1.78
  }else if(q.peque){
   if(abs(u)<2.06&&abs(v)<1.056){piso=.58;alto=2.371;dentro=true}
   else if(abs(u-q.u)<.78&&v>=1.05&&v<1.57)piso=.351
   else if(abs(u-q.u)<.78&&v>=1.57&&v<1.93)piso=.178
   else continue
  }else if(v<q.v&&v> -2.685&&u<(q.motor?1.187:2.81)&&u> -2.82){
   piso=.418+q.baseEje;alto=2.514+q.baseEje;dentro=true
  }else if(v>=q.v){
   piso=abs(u-q.u)<.456&&v<.226?.267:q.suelo?.084:.031
   alto=2.312-v*.118
  }else continue
  if(consulta===2)return dentro?q:null
  if(consulta===1)return alto?plano(q,x,z)+alto:Infinity
  return plano(q,x,z)+piso-cota(x,z)
 }
}
export const sueloAcampada=(x,z)=>nivel(x,z,0)
export const techoAcampada=(x,z)=>nivel(x,z,1)??Infinity
export const dentroParcela=(x,z)=>nivel(x,z,2)
export function accionesParcela(spot){
 for(const q of acampada){
  const {tienda,peque,motor,u,v,a}=q
  const [px,pz]=puntoParcela(q,u,v),[x,z]=accesoParcela(q)
  const [dx,dz]=puntoParcela(q,u,tienda?.26:peque?.06:-1.33)
  const nombre=tienda?'Tienda de campaña':motor?'Autocaravana':'Caravana'
  const puerta={nombre,grupo:tienda?'lona':'caravana',x,z,dx,dz,puertaX:px,puertaZ:pz,parcela:q}
  for(const sale of [false,true]){
   spot(px,pz,sale?2.75:tienda||peque?2.12:2.94,(sale?'Salir · ':'Entrar · ')+nombre,'door',{
    puerta,sale,pin:sale?'leave':'enter',altura:1.54,parcela:q,
    permite:p=>sale?dentroParcela(p.x,p.z)===q:
     (p.z-pz)*q.c-(p.x-px)*q.s>=-.001&&abs((p.x-px)*q.c+(p.z-pz)*q.s)<(tienda?1.48:peque?.93:2.22),
    rumbo:sale?-a:PI-a,cam:sale?.14:tienda?.365:.228,pasos:()=>[[px,pz],sale?[x,z]:[dx,dz]],prio:sale?-.26:.045
   })
  }
  for(const b of q.asientos){
   const [sx,sz]=puntoParcela(q,b.x,b.z)
   spot(sx,sz,1.42,q.mesa?'Sentarse a la mesa':'Sentarse bajo el toldo','seat',{
    pin:'seat',parcela:q,porche:true,lado:b.lado,altura:1.04,
    seat:[sx,plano(q,sx,sz)+q.base+.441,sz,b.a-a],prio:-.435,
    permite:p=>{
     const x=p.x-q.x,z=p.z-q.z
     return abs(x*q.c+z*q.s)<2.78&&(x*q.c+z*q.s-q.dx)*b.lado>(q.mesa?.52:0)&&z*q.c-x*q.s>.09&&z*q.c-x*q.s<3.12
    }
   })
  }
 }
}
