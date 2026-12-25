// Cruces en coordenadas del juego. x,z es el lado de llegada desde la calle,
// dx,dz queda dentro del local. La perpendicular pasa por puertaX,puertaZ.
// En los bloques con escalinata el cruce empieza ya en el porche cubierto.
const {PI,cos,sin,abs}=Math
import {recepcion as fachada} from './fachada.js'
import {sala,recreativas,billar,salidaPatio,porches,jonas,puertaJonas} from './patio.js'
import {alojamientos,alojamientoEn,mundo,tarima} from './bungalos.js'
import {BP,suelosBar,techosBar} from './barplaza-planta.js'
export const entradas=[]
function lugar(X,Z,a,grupo){
 const c=cos(a),s=sin(a)
 return (nombre,u,v,ancho,fuera=1.28,dentro=1.35,giro=0)=>{
   const puertaX=X+u*c-v*s,puertaZ=Z+u*s+v*c
   const nx=-sin(a+giro),nz=cos(a+giro)
   entradas.push({nombre,grupo,ancho,puertaX,puertaZ,
     x:puertaX+nx*fuera,z:puertaZ+nz*fuera,
     dx:puertaX-nx*dentro,dz:puertaZ-nz*dentro})
 }
}
const recepcion=lugar(fachada.x,fachada.z,PI/2,'recepcion')
recepcion('Recepción',fachada.puerta,0,2.499,1.51,1.82)
const mercado=lugar(216,207.3,.04,'supermercado')
mercado('Supermercado',4.203,7.1,2.341,1.37,1.63)
mercado('Supermercado',salidaPatio,-7.1,2.427,1.38,1.56,PI)
lugar(...sala,'internet')('Locutorio',.921,7.1,2.458)
lugar(...recreativas,'juegos')('Recreativos',0,3.93,2.44)
lugar(...billar,'billares')('Billar',0,3.93,2.36)
lugar(197.393,206.557,.04,'oficina')('Oficina técnica',5.169,7.1,2.436)
lugar(215.624,177.655,0,'botiquin')('Botiquín',2.336,3.742,2.154)
lugar(...puertaJonas,'jonas')('Discoteca Jonás',0,0,2.531)
for(const b of alojamientos){
 lugar(b.x,b.z,b.a,'chale')(b.nombre,b.u,b.puerta,1.24,1.12,1.35)
 entradas[entradas.length-1].bungalo=b
}
lugar(269,388.4,-.04,'comedor')('Comedor',-.61,5.93,3.2,1.41,1.43)
lugar(280.4,375.6,-.041,'autoservicio')('Autoservicio',4.91,0,2.94,1.76,1.73,-PI/2)
lugar(280.4,375.6,-.041,'autoservicio')('Sala del self-service',0,20.12,2.6,1.34,1.53)
lugar(245.05,389,0,'bar')('Bar de Poniente',0,3.67,3.6,1.42,1.44)
lugar(BP.x,BP.z,BP.a,'bar')('El bar de la plaza',-9.35,1.65,3,1.32,1.55,PI/2)
lugar(578,330,-.08,'bar')('Bar de levante',-1.773,4.97,2.14,1.27,1.97)
for(const [id,X,Z,a,separacion,v] of [
 [1,141,292,-.11,3.245,4.88],
 [3,293,251,-.09,3.67,5.38],
 [4,413,324,.03,2.405,9.855],
 [5,468,174,PI-.03,3.62,12.18],
 [6,581,313.23,.991,5.188,5.986]
]){
 const puerta=lugar(X,Z,a,'wc'+id)
 for(const lado of [-1,1]){
  const nombre='Aseos '+id
  puerta(nombre,lado*separacion,v,id===6?2.16:1.75,1.33,1.24)
  if(id===4||id===5)puerta(nombre,lado*separacion,-v,1.75,1.33,1.24,PI)
 }
}
const plaza=lugar(241,361.69,PI-.077,'wc2')
plaza('Lavandería',3.146,3.603,2.01,1.188,1.47)
for(const s of [-1,1])plaza('Aseos 2',-4.52+s*2.236,3.163,1.23,1.13,1.218)

// Suelos finos de los interiores. Las escaleras se calculan en sueloAseos.
const comedores=[
 [265.47,388.54,-.04,9.475,6,.127],[280.66,381.91,-.041,4.985,13.88,.126],[245.05,389,0,9.46,3.7,.128],
 [578,330,-.08,9.32,6.05,.094,.82],...suelosBar
].map(([x,z,a,w,d,h,o=0])=>({x,z,c:cos(a),s:sin(a),w,d,h,o}))
export function sueloInterior(x,z){
 const piso=tarima(x,z)
 if(piso!=null)return piso
 if(z<320||z>397||x<226||x>590)return null
 for(const p of comedores){
  const dx=x-p.x,dz=z-p.z
  if(abs(dx*p.c+dz*p.s)<=p.w&&abs(dz*p.c-dx*p.s-p.o)<=p.d)return p.h
 }
 return null
}

// Se aparta la cubierta sólo si corta la vista del personaje en seguimiento
// o en retrato. El recorrido en primera persona y las aéreas conservan el techo.
export function tapaVista(eye,p,x,z,a,w,d,h){
 if(!eye||!p||eye.y<h-.3||p.y>=h-.27)return false
 const vx=eye.x-p.x,vz=eye.z-p.z,vy=eye.y-p.y
 if(vx*vx+vz*vz+vy*vy>225)return false
 const c=cos(a),s=sin(a)
 const px=p.x-x,pz=p.z-z
 const u=px*c+pz*s,v=pz*c-px*s
 if(abs(u)>w*.5+3.1||abs(v)>d*.5+3.1)return false
 // Altura de los ojos, o menor si se salta justo bajo el alero.
 const origen=Math.min(1.09,h-.38-p.y)
 const t=Math.max(0,Math.min(1,(h-.174-p.y-origen)/(vy-origen)))
 return abs(u+t*(vx*c+vz*s))<w*.5+.67&&abs(v+t*(vz*c-vx*s))<d*.5+.67
}

// Límites en altura absoluta. El techo de los restaurantes forma parte del
// modelo exterior común y es fijo. Los demás tejados admiten vista de sección.
const fijos=[
 [265.47,388.54,-.04,19.1,12.58,3.43],[280.66,381.91,-.041,10.36,27.98,3.09],
 [578,330,-.08,18.5,10.58,3.065],[265.78,396.06,-.04,19.2,3.48,3.31],[245.05,389,0,19.2,7.68,3.09],...techosBar
]
const bajos=[
 [248.5,212.5,PI/2,25.5,11.5,2.921],[216,207.3,.04,22.9,14.7,3.05],
 [...recreativas,13.4,8.35,3.03],[...billar,10.6,8.35,3.03],[...sala,15.46,14.7,3.03],
 [197.393,206.557,.04,15.46,14.7,3.035],
 [215.624,177.655,0,12.46,7.99,2.88],[...jonas,14.77,10.99,2.77],
 [141,292,-.11,25.75,15.02,2.89],[241,361.69,PI-.077,18.56,7.79,2.477],
 [293,251,-.09,20.05,15.97,2.942],[413,324,.03,15.7,24.96,2.86],
 [468,174,PI-.03,19.89,29.57,2.94],[581,313.23,.991,17,13.01,2.518],
 ...alojamientos.map(b=>[...mundo(b,0,(b.tras+b.alero)/2),b.a,b.ancho+.64,b.alero-b.tras,b.alto+b.h]),
 ...porches.map(p=>[...p,3.088]),[177.976,190.202,PI/2,15.1,2.45,2.94],[241.74,221.58,PI/2,6.94,2.52,3.07]
]
function planos(lista){
 return lista.map(([x,z,a,w,d,h])=>({x,z,c:cos(a),s:sin(a),w:w*.5,d:d*.5,h}))
}
const fijosCamara=planos(fijos),bajosCamara=planos(bajos)
function limite(x,z,lista){
 let h=Infinity
 for(const r of lista){
  const u=x-r.x,v=z-r.z
  if(abs(u)>16||abs(v)>16)continue
  if(abs(u*r.c+v*r.s)<r.w&&abs(v*r.c-u*r.s)<r.d)h=Math.min(h,r.h)
 }
 return h
}
import {techoAcampada,dentroParcela} from './acampada.js'
export function techo(x,z){
 const acampada=techoAcampada(x,z);if(acampada!==Infinity)return acampada
 if(z<322||z>399||x<226||x>592)return Infinity
 return limite(x,z,fijosCamara)
}
// Altura de la cubierta que hay sobre un punto, de cualquier edificio. Al aire libre, Infinity.
export function cubierta(x,z){return Math.min(techo(x,z),limite(x,z,bajosCamara))}
export function topeSalto(x,z){return cubierta(x,z)-1.435}

// El brazo de cámara también choca por debajo con dinteles y marquesinas.
// No son obstáculos para los pies, por eso van separados de resolve().
const dinteles=[]
function dintel(e,lo,hi,ancho=e.ancho,desde=-.13,hasta=.22){
 const l=Math.hypot(e.x-e.dx,e.z-e.dz),nx=(e.x-e.dx)/l,nz=(e.z-e.dz)/l
 const medio=(desde+hasta)*.5
 dinteles.push({nx,nz,x:e.puertaX+nx*medio,z:e.puertaZ+nz*medio,
   w:ancho*.5+.17,d:(hasta-desde)*.5+.138,lo:lo-.346,hi:hi+.07})
}
for(const e of entradas){
 if(e.grupo==='chale'){
   const b=e.bungalo
   dintel(e,2.125+b.h,2.812+b.h,1.48)
   if(b.tipo!=='sport')dintel(e,2.438+b.h,2.69+b.h,b.ancho,b.hasta-b.puerta-.33,b.hasta-b.puerta-.09)
 }else if(e.grupo==='wc2'){
   dintel(e,2.424,2.79)
 }else if(e.grupo.startsWith('wc')){
   const h={wc1:.396,wc3:.466,wc4:.372,wc5:.415,wc6:.139}[e.grupo]
   dintel(e,h+(e.grupo==='wc6'?2.004:2.292),h+2.599)
 }else if(e.grupo==='comedor'||e.grupo==='autoservicio'||e.grupo==='bar'){
   continue
 }else{
   dintel(e,2.436,3.291)
   if(e.grupo==='jonas')dintel(e,2.614,2.716,5.98,-.055,1.748)
 }
}
export function limiteDintel(eye,end){
 if(Math.max(eye.y,end.y)<1.76)return Infinity
 const vx=end.x-eye.x,vz=end.z-eye.z,vy=end.y-eye.y
 let t=Infinity
 for(let i=0;i<dinteles.length;i++){
  const r=dinteles[i],dx=eye.x-r.x,dz=eye.z-r.z
  if(abs(dx)>13||abs(dz)>13||eye.y>r.hi&&end.y>r.hi||eye.y<r.lo&&end.y<r.lo)continue
  const x=dx*r.nz-dz*r.nx,z=dx*r.nx+dz*r.nz
  const u=vx*r.nz-vz*r.nx||1e-8,v=vx*r.nx+vz*r.nz||1e-8,h=vy||1e-8
  const t0=Math.max(0,((u>0?-r.w:r.w)-x)/u,((v>0?-r.d:r.d)-z)/v,((h>0?r.lo:r.hi)-eye.y)/h)
  const t1=Math.min(1,((u>0?r.w:-r.w)-x)/u,((v>0?r.d:-r.d)-z)/v,((h>0?r.hi:r.lo)-eye.y)/h)
  if(t0<=t1&&t0<t)t=t0
 }
 return t===Infinity?t:Math.max(.22,t*Math.hypot(vx,vy,vz)-.02)
}

// El oyente comparte el volumen de los interiores con la cámara.
const recintosSonoros=[...bajosCamara.slice(0,14),...fijosCamara]
const nombreRecinto=['recepcion','supermercado','juegos','billares','internet','oficina','botiquin','jonas','wc1','wc2','wc3','wc4','wc5','wc6','comedor','autoservicio','bar','comedor','bar','bar',false,false]
export function recintoSonoro(x,y,z){
 const q=dentroParcela(x,z);if(q&&y<q.y+2.55)return q.tienda?'lona':'chale'
 const b=alojamientoEn(x,z)
 if(b&&y<b.alto+b.h)return 'chale'
 for(let i=0;i<recintosSonoros.length;i++){
  const r=recintosSonoros[i],u=x-r.x,v=z-r.z
  if(y<r.h&&abs(u)<17&&abs(v)<17&&abs(u*r.c+v*r.s)<r.w-.12&&abs(v*r.c-u*r.s)<r.d-.12)return nombreRecinto[i]
 }
 return false
}
