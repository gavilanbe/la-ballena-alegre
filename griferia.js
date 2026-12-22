import {forrar,geometria,unir,poner,torno,tubo} from './formas.js'
import {lavabo,pila} from './porcelana.js'
const {sin,cos,PI}=Math,tau=2*PI

// Dónde suelta el agua cada tipo de caño, sobre el suelo y desde el azulejo.
export const bocas={uve:{...lavabo.boca},mono:{y:.8400,z:.181},pared:{...pila.boca}}
// Y dónde lo coge la mano para abrirlo.
export const agarres={uve:{...lavabo.mando},mono:{x:.004,y:.902,z:.122},pared:{...pila.mando}}
// La ducha: de dónde sale el agua, hacia dónde mira la alcachofa y sus dos pomos.
export const ducha={salida:{x:0,y:1.9586,z:.1166},eje:{y:-.9131,z:.4078},vel:2.6,pomos:[-.078,.078],altura:1.14,jabon:{x:.285,y:1.0395,z:.052}}

// Los grifos. En el lavabo, un monobloque con los dos mandos en uve y el caño
// corto (foto 76); en Levante, un monomando (122); en las pilas, uno de pared
// con el mando redondo encima y otro florón al lado (77); en las duchas, la
// alcachofa y los dos pomos de la 121. Mismos ejes que la loza.

// Mando de facetas, apoyado en su eje. El punto de color va aparte.
function pomo(r=.0185,h=.040,caras=8){
 const lados=caras*3,anillo=(k,y,plano)=>Array.from({length:lados},(_,j)=>{const a=j/lados*tau,q=(j%3)?1:1-plano;return [r*k*q*cos(a),y,r*k*q*sin(a)]})
 return forrar([anillo(.50,0,0),anillo(.90,.001,0),anillo(1,.006,.09),anillo(1.04,h*.62,.10),anillo(1,h-.006,.10),anillo(.90,h-.001,.02),anillo(.60,h+.0008,0),anillo(.02,h+.0014,0)],[.55,.8,.95,1,1,1,1,1])
}
const tapon=(r,y)=>torno([[r,y],[r*.9,y+.0014],[0,y+.0018]],14)
// Inclinación de cada mando respecto a la vertical, hacia fuera y hacia delante.
export const uve={x:.80,z:.16,y:.834}
const k=1.12,Yb=.803,zg=.055
// El monobloque se agranda un pelo sobre el real para que se lea de lejos.
const grande=poner(0,Yb*(1-k),zg,0,0,0,k)
export function griferia(){
 const cuerpo=unir([unir(
  torno([[.0285,.803],[.0285,.8075],[.0255,.8100],[.0225,.8125],[.0215,.822],[.0205,.838],[.0175,.853],[.0135,.864],[.0095,.871],[0,.873]],18),
  // Caño: sube un poco, se adelanta y acaba en el rompechorros.
  tubo([[0,.842,.004],[0,.866,.022],[0,.888,.055],[0,.8905,.086],[0,.8825,.108],[0,.8765,.112]],[.0150,.0138,.0120,.0106,.0099,.0096],{tramos:14,lados:12}),
  [torno([[.0108,-.0115],[.0112,-.0105],[.0112,.002],[.0098,.0058],[.0050,.0072],[0,.0074]],14),poner(0,.8815,.1125)],
  // Tirador del tapón, la bolita que asoma arriba.
  torno([[.0032,.866],[.0032,.889],[.0052,.891],[.0066,.896],[.0052,.901],[0,.9025]],10),
  ...[-1,1].map(s=>[torno([[.0142,-.006],[.0136,.008],[.0100,.013],[.0100,.022]],12),poner(s*.010,uve.y,.004,uve.z,0,-s*uve.x)])
 ),grande])
 const enUve=s=>grande.clone().multiply(poner(s*(.010+.019*sin(uve.x)),uve.y+.019*cos(uve.x),.004+.003,uve.z,0,-s*uve.x))
 const mono=unir([unir(
  torno([[.0265,.803],[.0265,.808],[.0215,.811],[.0212,.862],[.0200,.866],[0,.867]],22),
  tubo([[0,.834,.010],[0,.846,.045],[0,.851,.085],[0,.848,.108]],[.0148,.0138,.0122,.0112],{tramos:14,lados:14}),
  [torno([[.0100,-.012],[.0104,-.011],[.0104,.002],[.007,.004]],14),poner(0,.8475,.1125)]
 ),grande])
 const palanca=unir(
  [torno([[.0205,0],[.0207,.004],[.0195,.018],[.0150,.0245],[0,.0262]],20),poner(0,.0,0)],
  [tubo([[0,.014,0],[0,.021,.026],[0,.027,.058],[0,.0285,.073]],[.0088,.0074,.0064,.0060],{tramos:10,lados:12}),poner()]
 )
 // De pared: florón, cuerpo horizontal, cuello y caño que cae hacia el seno.
 const floron=(r=.034)=>torno([[r,0],[r,.0032],[r*.93,.0062],[r*.62,.0125],[r*.45,.0158],[r*.42,.020]],24)
 const y=1.018
 const pared=unir(
  [floron(),poner(0,y,0,PI/2)],
  tubo([[0,y,.012],[0,y,.060],[0,y+.001,.098],[0,y-.006,.120],[0,y-.026,.142],[0,y-.037,.151]],[.0128,.0125,.0140,.0122,.0104,.0102],{tramos:14,lados:12}),
  [torno([[.0114,-.012],[.0119,-.011],[.0119,.005],[.0102,.008]],12),poner(0,y-.0335,.1505,-.50)],
  [torno([[.0135,-.004],[.0128,.010],[.0088,.013],[.0088,.028]],12),poner(0,y+.003,.098,.86)],
  [floron(.036),poner(.155,y,0,PI/2)]
 )
 // El mando de las pilas es una lenteja grande con el borde ondulado.
 const lenteja=(r=.037)=>{
  const lados=28,aro=(k,h,o)=>Array.from({length:lados},(_,j)=>{const a=j/lados*tau,q=r*k*(1-o*(.5-.5*cos(a*7)));return [q*cos(a),h,q*sin(a)]})
  return forrar([aro(.30,0,0),aro(.62,.002,0),aro(.94,.006,.05),aro(1,.0105,.07),aro(.95,.0155,.05),aro(.70,.0200,0),aro(.36,.0222,0),aro(.02,.0228,0)],[.6,.8,.95,1,1,1,1,1])
 }
 const alcachofa=unir(
  [floron(.031),poner(0,2.02,0,PI/2)],
  tubo([[0,2.02,.012],[0,2.024,.055],[0,2.008,.088],[0,1.985,.104]],[.0105,.0105,.0105,.011],{tramos:14,lados:12}),
  [torno([[.0125,.022],[.0165,.012],[.030,-.004],[.0385,-.014],[.0390,-.020],[.0365,-.0225],[0,-.0212]],24),poner(0,1.978,.108,-.42)]
 )
 return {cuerpo,mono,palanca,pared,lenteja:lenteja(),pomo:pomo(),punto:tapon(.0072,.0412),puntoPila:tapon(.0105,.0224),
  florones:unir(...[-1,1].map(s=>[floron(.035),poner(s*.078,1.14,0,PI/2)])),pomoDucha:pomo(.0245,.036,8),alcachofa,
  // El eje del mando frío de cada tipo, para poder girarlo cuando se abre.
  mandos:{uve:enUve(1),caliente:enUve(-1),mono:grande.clone().multiply(poner(0,.866,0)),pared:poner(0,y+.021,.1185,.86),floron:poner(.155,y,.018,PI/2)}}
}
// La cisterna alta: de dónde sale el brazo, dónde acaba y lo que cuelga la cadena.
// Medidas desde la cara del azulejo, como la loza.
export const cadena={pivote:{x:.100,y:2.022,z:.080},brazo:{x:.060,y:.004,z:.240},largo:.945,mango:.045,paso:.0262}
// Un eslabón es un aro ovalado de alambre; los pares van girados un cuarto.
export function eslabon(){
 const a=.0072,b=.0165,r=.0021,filas=Array.from({length:4},(_,k)=>Array.from({length:8},(_,j)=>{
  const g=j/8*2*Math.PI,u=k/4*2*Math.PI+Math.PI/4,R=r*Math.cos(u);return [(a+R)*Math.cos(g),(b+R)*Math.sin(g),r*Math.sin(u)]
 }))
 return forrar([...filas,filas[0]].reverse())
}
// Tirador de madera torneada con su casquillo; cuelga del cero.
export const tirador=()=>({madera:torno([[0,-.092],[.0125,-.089],[.0190,-.076],[.0195,-.062],[.0150,-.042],[.0118,-.026],[.0125,-.018],[.0095,-.012],[0,-.011]],18),
 metal:unir(torno([[.0105,-.014],[.0100,-.005],[.0045,-.002],[0,-.0018]],14),torno([[.0205,-.0705],[.0212,-.0690],[.0205,-.0675]],18))})
export const brazoCisterna=()=>unir(tubo([[0,0,-.052],[0,.007,0],[.014,.012,.090],[.045,.010,.190],[cadena.brazo.x,cadena.brazo.y,cadena.brazo.z]],[.0085,.0085,.0070,.0055,.0050],{tramos:16,lados:8}),
 [torno([[.016,-.014],[.018,-.010],[.018,.010],[.016,.014]],16),poner(0,.004,0,0,0,Math.PI/2)],[torno([[.0095,-.004],[.0115,0],[.0095,.004]],14),poner(cadena.brazo.x,cadena.brazo.y,cadena.brazo.z,0,0,Math.PI/2)])
