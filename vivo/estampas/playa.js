// La playa: quién ha puesto la toalla debajo de cada sombrilla.
import {toallas} from '../../ambiente.js'
import {PAREJAS,CRIOS} from '../gente/holas.js'
const {sin,cos,PI}=Math
const Y=-.026
export default {
 id:'playa',lugar:'playa',hora:'dia',
 sitios(M,azar){
  const L=[]
  toallas.forEach((t,n)=>{
   if(azar(n,51)<.26)return
   const [uno,dos]=PAREJAS[(n*7+(azar(n,52)*3|0))%PAREJAS.length],grupo='toalla'+n,pon=(q,id,k)=>{const [x,z]=q,u=azar(n,53+k);L.push({x,z,y:Y,a:-t.a,quien:id,oficio:u<.44?'sol':u<.72?'lee':'siesta'})}
   pon(t.sitios[0],uno,0);if(t.sitios[1]&&azar(n,60)<.72)pon(t.sitios[1],dos,1)
   // Los críos, un poco más abajo, con el cubo; de vez en cuando entierran a alguien.
   const u=azar(n,61),lado=azar(n,62)<.5?-1:1,x=t.x+lado*(2.1+.5*azar(n,63)),z=t.z+2.4+.8*azar(n,64),crio=CRIOS[(n*5)%CRIOS.length]
   if(M.dist({x,z},{x:379,z:535})<14||!M.claro(x,z,.9))return
   if(u<.30)L.push({x,z,a:azar(n,65)*2*PI,quien:crio,oficio:'cava'})
   else if(u<.42){const a=.4*(azar(n,66)-.5);L.push({x,z,a,grupo,quien:dos,oficio:'enterrado'},{x:x+lado*.86*cos(a)+.05*sin(a),z:z-lado*.86*sin(a)+.05*cos(a),a:a-lado*PI/2,grupo,quien:crio,oficio:'entierra'})}
   else if(u<.60)L.push({x,z:z+.6,a:.5*(azar(n,67)-.5),edad:['joven','mayor','nino'],oficio:'mira'})
  })
  // Vóley en la red, palas en la arena mojada y un corro de críos con una pelota hinchable.
  const red=[403,477],V=[['gael',-1,0],['sonia',-1,1],['kees',1,0],['awa',1,1]];V.forEach(([quien,lado,puesto],k)=>L.push({x:red[0]+(puesto?1.75:-1.75)*lado,z:red[1]+lado*3.5,a:lado>0?PI:0,quien,oficio:'voley',grupo:'voley',jefe:!k,lado,puesto,red,sem:k%3,pasa:true}))
  for(const [n,x,z,a,q] of [[0,311,535.5,.1,['marc','irene']],[1,433,534,-.15,['john','mari']],[2,206,537,.05,['toni','anke']]])for(const s of [-1,1])L.push({x:x+s*3.1*cos(a),z:z-s*3.1*sin(a),a:a+(s>0?-PI/2:PI/2),quien:q[s<0?0:1],oficio:'palas',grupo:'palas'+n,jefe:s<0,sem:n+1,pasa:true})
  for(const [n,x,z,q] of [[0,352,506,['lotte','sami','mila']],[1,247,509,['nico','carla','bruno','teo']]])q.forEach((quien,k)=>{const a=k/q.length*2*PI;L.push({x:x+1.7*sin(a),z:z+1.7*cos(a),a:a+PI,cx:x,cz:z,quien,oficio:'corro',grupo:'corro'+n,jefe:!k,sem:2,pasa:true})})
  return L}
}
