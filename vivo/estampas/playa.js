// La playa: quién ha puesto la toalla debajo de cada sombrilla, quién la ha puesto al sol y quién juega.
import {recortarInstancias} from '../../recorte.js'
import {toallas} from '../../ambiente.js'
import {rutas} from '../../rally.js'
import {coast} from '../../fisica.js'
import {PAREJAS,CRIOS} from '../gente/holas.js'
import {toallasSueltas} from '../gente/ajuar.js'
const {sin,cos,PI,abs,min,max,hypot}=Math
const Y=-.026,RED=[403,477],PASARELAS=[153,220,289,387,457,547]
const deUna=u=>u<.44?'sol':u<.72?'lee':'siesta'
// A cuánto queda del eslalon en la arena: por ahí se pasa en bici.
function aLaRuta(x,z){let d=99;const P=rutas.find(r=>r.id==='arena').puntos;for(let k=1;k<P.length;k++){const [a,b]=P[k-1],[c,e]=P[k],u=max(0,min(1,((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2)));d=min(d,hypot(x-a-(c-a)*u,z-b-(e-b)*u))}return d}
let sueltas=[]
export default {
 id:'playa',lugar:'playa',hora:'dia',
 sitios(M,azar){
  const L=[]
  toallas.forEach((t,n)=>{
   if(azar(n,51)<.26)return
   const [uno,dos]=PAREJAS[(n*7+(azar(n,52)*3|0))%PAREJAS.length],grupo='toalla'+n,pon=(q,id,k)=>{const [x,z]=q;L.push({x,z,y:Y,a:-t.a,quien:id,oficio:deUna(azar(n,53+k))})}
   pon(t.sitios[0],uno,0);if(t.sitios[1]&&azar(n,60)<.72)pon(t.sitios[1],dos,1)
   // Los críos, un poco más abajo, con el cubo; de vez en cuando entierran a alguien.
   const u=azar(n,61),lado=azar(n,62)<.5?-1:1,x=t.x+lado*(2.1+.5*azar(n,63)),z=t.z+2.4+.8*azar(n,64),crio=CRIOS[(n*5)%CRIOS.length]
   if(M.dist({x,z},{x:379,z:535})<14||!M.claro(x,z,.9))return
   if(u<.30)L.push({x,z,a:azar(n,65)*2*PI,quien:crio,oficio:'cava'})
   else if(u<.42){const a=.4*(azar(n,66)-.5);L.push({x,z,a,grupo,quien:dos,oficio:'enterrado'},{x:x+lado*.86*cos(a)+.05*sin(a),z:z-lado*.86*sin(a)+.05*cos(a),a:a-lado*PI/2,grupo,quien:crio,oficio:'entierra'})}
   else if(u<.60)L.push({x,z:z+.6,a:.5*(azar(n,67)-.5),edad:['joven','mayor','nino'],oficio:'mira'})
  })
  // Toallas al sol, sin sombrilla, por el medio de la playa.
  sueltas=[];let n=1000
  for(let X=66;X<596;X+=9.5)for(let Z=477;Z<527;Z+=9){n++
   if(azar(n,1)>.46)continue
   const x=X+6.5*azar(n,2),z=Z+6*azar(n,3),a=.7*(azar(n,4)-.5)+(azar(n,5)<.25?PI:0)
   if(z>coast(x)-7||PASARELAS.some(p=>abs(p-x)<3.6)||abs(x-RED[0])<13&&abs(z-RED[1])<11||abs(x-159.5)<8||hypot(x-379,z-535)<16||aLaRuta(x,z)<3||toallas.some(t=>hypot(t.x-x,t.z-z)<5.2)||!M.claro(x,z,1.5))continue
   const dos=azar(n,6)<.42,[uno,otro]=PAREJAS[(azar(n,7)*97|0)%PAREJAS.length],g=dos?[[-.56,uno],[.56,otro]]:[[0,azar(n,8)<.5?uno:otro]]
   g.forEach(([dx,quien],k)=>{const u=x+dx*cos(a),v=z-dx*sin(a);sueltas.push({x:u,z:v,a,i:azar(n,9+k)*30|0});const w=azar(n,12+k);if(w<.80)L.push({x:u,z:v,y:Y,a,quien,oficio:deUna(w/.80),sem:azar(n,14+k)*4|0});else if(w<.93)L.push({x:u,z:v,y:Y,a,quien,oficio:'mira',sem:azar(n,14+k)*4|0})})
   if(azar(n,17)<.22)L.push({x:x+1.6*cos(a)+1.5*sin(a),z:z-1.6*sin(a)+1.5*cos(a),a:azar(n,18)*2*PI,quien:CRIOS[(azar(n,19)*7)|0],oficio:'cava'})}
  // Vóley en la red, palas en la arena mojada y un corro de críos con una pelota hinchable.
  const V=[['gael',-1,0],['sonia',-1,1],['kees',1,0],['awa',1,1]];V.forEach(([quien,lado,puesto],k)=>L.push({x:RED[0]+(puesto?1.75:-1.75)*lado,z:RED[1]+lado*3.5,a:lado>0?PI:0,quien,oficio:'voley',grupo:'voley',jefe:!k,lado,puesto,red:RED,sem:k%3,pasa:true}))
  for(const [n,x,z,a,q] of [[0,311,535.5,.1,['marc','irene']],[1,433,534,-.15,['john','mari']],[2,206,537,.05,['toni','anke']]])for(const s of [-1,1])L.push({x:x+s*3.1*cos(a),z:z-s*3.1*sin(a),a:a+(s>0?-PI/2:PI/2),quien:q[s<0?0:1],oficio:'palas',grupo:'palas'+n,jefe:s<0,sem:n+1,pasa:true})
  for(const [n,x,z,q] of [[0,352,506,['lotte','sami','mila']],[1,247,509,['nico','carla','bruno','teo']]])q.forEach((quien,k)=>{const a=k/q.length*2*PI;L.push({x:x+1.7*sin(a),z:z+1.7*cos(a),a:a+PI,cx:x,cz:z,quien,oficio:'corro',grupo:'corro'+n,jefe:!k,sem:2,pasa:true})})
  return L},
 decorado(K,M){
  if(!sueltas.length)return
  const m=toallasSueltas(sueltas,M.suelo(330,500)+.004)
  const {cPiel,cPelo,cRopa,cBajo}=m.geometry.attributes
  recortarInstancias(K.scene,m,{atributos:[cPiel,cPelo,cRopa,cBajo]})
  K.scene.add(m)
 }
}
