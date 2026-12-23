// Quién se está bañando. `d` son los metros desde la orilla: hasta 1 cubre las rodillas, a 1,7 la cintura y
// desde 2,8 el pecho. Por el espigón y donde hace su castillo Iris no se mete nadie.
import {coast} from '../../fisica.js'
const {PI,sin,cos}=Math
export default {
 id:'mar',lugar:'playa',hora:'dia',
 sitios(){
  const L=[],pon=(x,d,a,quien,oficio,o)=>L.push({x,z:coast(x)+d,y:null,a,quien,oficio,pasa:true,...o})
  // Al atardecer se quedan los de siempre: el agua está más caliente que el aire.
  const HASTA={hora:['dia','tarde']}
  // Saltando olas de la mano: `gente` de izquierda a derecha.
  const olas=(x,d,gente,o={})=>{const n=gente.length;gente.forEach((q,k)=>pon(x+(k-(n-1)/2)*.70,d,0,q,'olas',{grupo:'olas'+x,mano:true,...o}))}
  const guerra=(x,d,p,q)=>[p,q].forEach((id,k)=>pon(x+(k?.62:-.62),d,k?-PI/2:PI/2,id,'salpica',{grupo:'salpica'+x,jefe:!k}))
  const corro=(x,d,gente,o={})=>gente.forEach((id,k)=>{const a=k/gente.length*2*PI+.5;pon(x+.80*sin(a),d+.80*cos(a),a+PI,id,'remojo',{grupo:'remojo'+x,jefe:!k,...o})})
  olas(336,1.65,['carla','mari','nico'],{upa:true,...HASTA});olas(431,1.6,['lotte','bruno']);olas(268,1.65,['mila','toni','sami'],{upa:true});olas(520,1.6,['sami','carla','nico'],HASTA);olas(214,1.6,['bruno','teo'])
  guerra(357,1.15,'bruno','sami');guerra(289,1.2,'lotte','nico');guerra(455,1.15,'sami','lotte');guerra(545,1.2,'nico','bruno')
  corro(321,3.7,['rosa','oma','avia']);corro(413,3.8,['pepi','avi','helga'],HASTA);corro(243,3.7,['oma','opa','pepi'],HASTA);corro(500,3.8,['helga','rosa','manolo'])
  for(const [x,id] of [[346,'dieter'],[279,'manolo'],[443,'john'],[202,'opa'],[532,'avi']])pon(x,.35,0,id,'indeciso')
  for(const [x,d,a,id] of [[330,6.4,.5,'irene'],[425,7.2,-.6,'kees'],[256,6.8,2.2,'sonia'],[487,6.5,.9,'anke'],[191,6.6,-.3,'gael']])pon(x,d,a,id,'flotando',{y:-.06,...(x===425||x===256?HASTA:{})})
  for(const [x,d,a,id] of [[349,6.9,1.9,'manolo'],[399,5.8,.7,'toni'],[298,7.5,-1.1,'pepi'],[470,7.1,2.6,'john']])pon(x,d,a,id,'muerto',{y:-.16})
  for(const [x,d,a,id] of [[340,4.3,2.8,'teo'],[417,4.4,-.7,'mila'],[303,4.1,1.2,'carla'],[464,4.2,.4,'teo'],[227,4.3,2,'nico'],[513,4.3,3,'mila']])pon(x,d,a,id,'pato',{y:-.44})
  for(const [x,a,id] of [[365.5,.3,'sami'],[405,-.4,'bruno'],[262,.2,'lotte'],[478,2.9,'nico']])pon(x,2.35,a,id,'pino')
  for(const [x,d,id,largo] of [[340,12.5,'awa',34],[440,14,'marc',40],[245,13,'nadia',36]])pon(x,d,0,id,'largos',{d,largo,y:-.22,...(x===440?HASTA:{})})
  return L}
}
