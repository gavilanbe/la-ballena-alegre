import {suave as e,pulso} from './contactos.js'
import {escala,frase,ritmo} from './melodia.js'

// Ducharse en una cabina. Un solo reloj mueve el cuerpo, los pomos, el agua, la
// espuma, la cámara y el sonido: abre, prueba el agua con la mano, la templa,
// entra, se baja las gafas, se enjabona, se aclara, cierra y se sacude.
const {sin,cos,PI,max,min}=Math,tau=2*PI
const h={abre:.44,agua:.72,prueba:1.02,fria:1.17,calienta:1.94,otra:2.36,gusta:2.52,entra:2.78,gozo:3.30,coge:4.18,trae:4.50,
 ajusta:4.78,baja:4.98,plas:5.14,frota:5.50,aclara:7.70,sube:8.82,vuelve:9.22,deja:9.70,cierra:9.96,corta:10.28,sacude:10.64,posa:11.56,fin:12.45}
const compas=2.35

// La canción es la llamada de la torre: primero tal cual y después su respuesta,
// que sube y acaba en una nota larga. Con ella se le escurre la pastilla.
const corchea=.25,entrada=.44
const versos=[
 {grados:frase,largos:[.9,1.75,.9,.9,.9,2.3]},
 {grados:[0,4,5,4,6,7],largos:[.9,1.75,.9,.9,.9,3.7]}
].map((v,n)=>{
 const notas=v.grados.map((g,i)=>({t:entrada+ritmo[i]*corchea,d:v.largos[i]*corchea,g,alto:escala[g]-escala[0]})),ultima=notas.at(-1),calla=ultima.t+ultima.d
 return {n,notas,ultima,calla,escurre:n?calla-.06:Infinity,toca:n?calla+.34:Infinity,caza:n?calla+.76:Infinity,fin:n?calla+1.22:calla+.34}
})
export const cancion=q=>versos[(q.verso-1)&1]

// Cada vuelta de cuerpo y sus pasos: de la pared (0) a la puerta (π).
const DE_LADO=.42
const vueltas=[[h.entra-.02,DE_LADO,PI,.54],[h.vuelve,PI,.10,.48],[h.corta+.06,.10,PI,.44]]

export function nuevoRemojo(o){
 const sonidos=[['llave',h.abre],['tuberia',h.abre+.10],['rocia',h.agua],['fria',h.fria+.03],['llave',h.calienta],['gusto',h.gusta+.12],['chapotea',h.entra+.22],['pastilla',h.coge],['estira',h.baja],['plas',h.plas],
  ...[.05,.45,.86,1.28,1.70].map((s,i)=>['frota'+i%4,h.frota+s]),['aclara',h.aclara+.14],['aclara',h.aclara+.70],['estira',h.sube+.10],['posa',h.deja],['llaveCierra',h.cierra-.08],['llaveCierra',h.cierra+.10],['escurre',h.corta+.10],['sacudon',h.sacude],['guapa',h.posa+.10]]
 return medir({o,h,sonidos,t:0,p:0,verso:0,otra:false,cantadas:0,espuma:0,agua:0,nota:-1})
}
export const cabeCantar=q=>q.p?q.p>cancion(q).calla-.9:q.t>=q.h.frota&&q.t<q.h.aclara-.04
export function pedirCancion(q){
 if(!cabeCantar(q))return false
 q.otra=!q.otra;return true
}
// Devuelve true cuando termina. `oir` recibe cada contacto una sola vez.
export function avanzarRemojo(q,dt,oir=()=>{}){
 // Con la cabeza llena de espuma empieza a cantar sin esperar al aclarado.
 if(!q.p&&q.otra&&q.t>=h.frota+1.05){q.p=1e-5;q.verso++;q.otra=false}
 if(q.p){
  const c=cancion(q),antes=q.p;q.p+=dt
  if(antes<entrada-.04&&q.p>=entrada-.04)oir('canta'+c.n)
  for(const [id,s] of [['resbala',c.escurre],['toque',c.toca],['caza',c.caza]])if(antes<s&&q.p>=s)oir(id)
  // Mientras canta, el reloj de enjabonarse se adelanta casi hasta el aclarado.
  if(q.p>entrada)q.t=max(q.t,h.aclara-.26)
  if(q.p>=c.fin){
   q.cantadas++
   if(q.otra){q.verso++;q.p=1e-5;q.otra=false}else q.p=0
  }
 }else{
  const antes=q.t;q.t+=dt
  for(const [id,s] of q.sonidos)if(antes<s&&q.t>=s)oir(id)
 }
 medir(q)
 const espuma=q.t<h.frota?0:q.limpio>0?1-q.limpio:e((q.t-h.frota+.05)/1.75)
 q.espuma+=(max(espuma,q.p?1:0)-q.espuma)*min(1,dt*(q.p?2.2:8))
 return q.t>=h.fin
}
// Pesos de cada parte del gesto, casi todos entre 0 y 1.
export function medir(q){
 const {t,p}=q
 q.der=e(t/.32)*(1-e((t-h.posa+.10)/.42))
 q.izq=e((t-.10)/.44)*(1-e((t-h.posa+.10)/.42))
 // Los pomos: el azul primero y el rojo cuando ya ha probado el agua.
 q.azul=e((t-h.abre)/.34)*(1-e((t-h.cierra-.10)/.28))
 q.rojo=e((t-h.calienta)/.36)*(1-e((t-h.cierra+.08)/.28))
 q.caudal=e((t-h.agua)/.16)*(1-e((t-h.corta+.06)/.16))
 q.tibia=e((t-h.gusta+.25)/.7)*(1-e((t-h.corta)/.5))
 // Probar: la mano entra, sale escaldada de frío y vuelve a entrar.
 q.prueba=pulso(t,h.prueba-.26,h.prueba,h.fria+.03,h.fria+.17)+pulso(t,h.otra-.26,h.otra,h.entra+.02,h.entra+.26)
 q.aparta=pulso(t,h.agua-.06,h.agua+.16,h.gusta-.10,h.gusta+.22)
 q.susto=pulso(t,h.fria,h.fria+.09,h.fria+.34,h.calienta-.16)
 q.brinco=t>h.fria+.02&&t<h.fria+.34?sin(PI*(t-h.fria-.02)/.32):0
 q.tirita=pulso(t,h.fria+.10,h.fria+.24,h.calienta+.02,h.gusta+.05)
 q.temblor=sin(t*47)
 q.alivio=pulso(t,h.gusta,h.gusta+.22,h.entra+.30,h.gozo+.10)
 q.gozo=pulso(t,h.gozo-.16,h.gozo+.20,h.coge-.46,h.coge-.16)
 q.coge=pulso(t,h.coge-.34,h.coge-.02,h.coge+.04,h.trae)
 q.juntas=pulso(t,h.trae-.20,h.trae,h.ajusta-.18,h.ajusta-.02)
 // Las gafas: un tirón, el chasquido de la goma y al final otra vez arriba.
 q.ajusta=pulso(t,h.ajusta-.22,h.ajusta-.02,h.plas-.01,h.plas+.16)
 q.alza=pulso(t,h.sube-.18,h.sube+.04,h.sube+.36,h.sube+.50)
 q.gafas=e((t-h.baja)/.15)*(1-e((t-h.sube-.10)/.22))
 q.rebote=t>h.plas?sin((t-h.plas)*38)*Math.exp(-(t-h.plas)*9):0
 // La canción.
 q.canta=0;q.boca=0;q.sosten=0;q.nota=-1;q.compas=0;q.final=0;q.vuelo=0;q.apuro=0;q.cazada=0
 if(p){
  const c=cancion(q),u=c.ultima
  q.canta=e(p/.34)*(1-e((p-c.fin+.30)/.30))
  q.compas=(p-entrada)/corchea
  for(let i=0;i<c.notas.length;i++){
   const n=c.notas[i],x=p-n.t
   if(x>=-.05&&x<n.d){q.nota=i;q.boca=max(q.boca,(i===5?1:.80)*e((x+.05)/.10)*(1-.75*e((x-n.d+.09)/.09)))}
  }
  q.final=pulso(p,u.t-.08,u.t+.26,c.calla-.10,c.calla+.16)
  q.sosten=c.n?q.final:q.final*.35
  if(c.n){
   // La pastilla sale disparada, la toca con una mano y la caza con las dos.
   q.vuelo=p<c.escurre?0:p<c.toca?1+(p-c.escurre)/(c.toca-c.escurre):p<c.caza?2+(p-c.toca)/(c.caza-c.toca):3
   q.apuro=pulso(p,c.escurre,c.escurre+.10,c.caza-.06,c.caza+.14)
   q.cazada=pulso(p,c.caza-.03,c.caza+.10,c.fin-.30,c.fin-.02)
  }
 }
 q.frota=pulso(t,h.frota-.10,h.frota+.14,h.aclara-.12,h.aclara+.08)*(1-q.canta)
 q.fase=(t-h.frota)*compas*tau
 q.aclara=pulso(t,h.aclara-.04,h.aclara+.26,h.sube-.34,h.sube-.06)
 q.limpio=e((t-h.aclara-.14)/.98)
 // Dos pasadas hacia atrás; las manos vuelven a la frente por el aire.
 {const u=t<h.aclara?0:((t-h.aclara)/.56)%1;q.barre=u<.64?e(u/.64):1-e((u-.64)/.36);q.regresa=u<.64?0:sin(PI*(u-.64)/.36)}
 // Recoger: la pastilla a su rejilla, los dos pomos y a sacudirse.
 q.deja=pulso(t,h.deja-.30,h.deja-.02,h.deja+.03,h.deja+.20)
 q.cierra=e((t-h.deja-.02)/.22)*(1-e((t-h.corta-.02)/.18))
 q.cierraI=pulso(t,h.cierra-.42,h.cierra-.16,h.corta-.10,h.corta+.10)
 q.sacude=pulso(t,h.sacude-.10,h.sacude+.05,h.posa-.30,h.posa)
 q.latigo=(t-h.sacude)*tau*7.6
 q.posa=pulso(t,h.posa-.12,h.posa+.16,h.fin-.26,h.fin)
 // Quién lleva la pastilla: 0 la rejilla, 1 la izquierda, 2 la derecha.
 q.pastilla=t<h.coge||t>=h.deja?0:t<h.trae+.12?1:2
 // Dónde está y hacia dónde mira, en los ejes de la cabina.
 const entra=e((t-h.entra)/.50)
 q.x=-.205*(1-entra)+.045*q.canta
 q.z=.405-.035*entra+.095*e((t-h.trae)/.40)*(1-e((t-h.aclara+.06)/.34))+.02*e((t-h.sacude)/.5)
 q.delta=DE_LADO;q.rueda=0
 for(const [t0,a,b,d] of vueltas)if(t>t0){const u=(t-t0)/d;q.delta=a+(b-a)*e(u);if(u<1)q.rueda=(b-a)*6*u*(1-u)/d}
 q.delta-=.92*q.coge
 q.foco=e(t/.80)
 return q
}
// La huella de cada pie al girar en el sitio: uno abre, el otro cierra y el
// primero remata. Devuelve cuánto va por detrás del cuerpo y cuánto se alza.
const huella={giro:0,alza:0}
export function pie(q,s){
 huella.giro=huella.alza=0
 for(const [t0,a,b] of vueltas){
  const u=q.t-t0;if(u<-.02||u>.62)continue
  // Al girar hacia su derecha abre el pie derecho.
  const abre=(b>a)===(s<0),k=abre?.55*e((u+.02)/.20)+.45*e((u-.34)/.20):e((u-.15)/.22)
  huella.giro=q.delta-(a+(b-a)*k)
  huella.alza=.034*(abre?arco((u+.02)/.20)+.8*arco((u-.34)/.20):arco((u-.15)/.22))
 }
 // De un pie al otro mientras está fría.
 if(q.tirita>0)huella.alza+=.026*q.tirita*max(0,sin(q.t*19+(s>0?PI:0)))
 return huella
}
const arco=u=>u>0&&u<1?sin(PI*u):0
const lerp=(a,b,k)=>a+(b-a)*k
const O={x:0,y:0,z:0,rx:0,ry:0,rz:0,fuera:1,alza:0,frente:0,forma:'agua'}
function ve(k,x,y,z,rx=0,ry=0,rz=0,arriba=0){
 if(k<=0)return
 O.x=lerp(O.x,x,k);O.y=lerp(O.y,y,k)+arriba*4*k*(1-k);O.z=lerp(O.z,z,k)
 O.rx=lerp(O.rx,rx,k);O.ry=lerp(O.ry,ry,k);O.rz=lerp(O.rz,rz,k)
}
// Pastilla al vuelo, en los ejes de Anahí: de la derecha a la izquierda y al pecho.
const A={x:-.075,y:1.02,z:.345},B={x:.165,y:.93,z:.300},C={x:.0,y:.845,z:.285}
export function vuelo(q,v){
 const c=cancion(q),[de,a,dura,sube]=q.vuelo<2?[A,B,c.toca-c.escurre,.10]:[B,C,c.caza-c.toca,.13]
 const u=q.vuelo>=3?1:q.vuelo%1,alto=9.8*dura*dura/8+sube
 v.x=lerp(de.x,a.x,u);v.y=lerp(de.y,a.y,u)+4*alto*u*(1-u);v.z=lerp(de.z,a.z,u)+.05*sin(PI*u)
 return v
}
// La muñeca de cada mano en los ejes de Anahí. `c` trae los pomos, la pastilla y
// el chorro medidos desde sus pies, y `c.cabeza` pasa un punto de la cabeza ahí;
// s vale 1 para la izquierda y -1 para la derecha.
export function mano(q,s,c){
 const {t}=q,der=s<0,f=sin(q.fase),g=cos(q.fase),temblor=.006*q.temblor*q.tirita
 let P
 // Coger algo de la pared: los dedos entran de frente al azulejo.
 const alPomo=(k,p,rz,arco=0,lejos=0)=>{const ry=min(q.delta,1.5)-s*.05,d=.092+lejos;ve(k,p.x-d*sin(ry)+s*.014*cos(ry),p.y+.006,p.z-d*cos(ry)-s*.014*sin(ry),.06,ry,rz,arco)}
 const bajoAgua=(k,arco)=>ve(k,c.chorro.x-.012,c.chorro.y+.008*sin(t*9),c.chorro.z-.070,-.08,.10,PI*.74+.42*sin(t*5.6),arco)
 // 1. La derecha abre, prueba, se retira, templa y vuelve a probar.
 if(der){
  alPomo(1,c.azul,.95*q.azul,0,.05*(1-e((t-.10)/.28)))
  bajoAgua(e((t-h.prueba+.28)/.26),.03)
  // El tirón: la mano mojada al pecho, sacudiendo los dedos.
  const lat=sin((t-h.fria)*39)*pulso(t,h.fria+.12,h.fria+.22,h.fria+.42,h.fria+.62)
  ve(e((t-h.fria-.02)/.12),-.118+temblor,.850+.024*lat,.215,-.55+.62*lat,.30,.5,.05)
  alPomo(e((t-h.calienta+.26)/.24),c.rojo,.95*q.rojo,.02)
  bajoAgua(e((t-h.otra+.26)/.26),.03)
 }else{
  // La izquierda se encoge al pecho mientras el agua sale fría.
  O.x=.205;O.y=.655;O.z=.120;O.rx=.45;O.ry=-.35;O.rz=-.35
  ve(max(q.susto,.75*q.tirita),.092+temblor,.845,.205,-.70,-.45,-.55)
 }
 // 2. Bajo el agua templada: las manos por la cara y el pelo hacia atrás.
 const pasa=e((t-h.gozo+.16)/.66)
 P=c.cabeza(s*lerp(.120,.285,pasa),lerp(-.120,.020,pasa),lerp(.262,.060,pasa))
 ve(e((t-h.entra-.12)/.34),P.x,P.y-.075,P.z-.020,-1.36,0,-s*lerp(2.7,1.45,pasa),.02)
 // 3. La izquierda alcanza la pastilla por detrás; la derecha la espera.
 if(!der){const ry=1.32,d=.066;ve(e((t-h.coge+.40)/.34),c.jabon.x-d*sin(ry),c.jabon.y+.044,c.jabon.z-d*cos(ry),.30,ry,0,.05)}
 else ve(e((t-h.coge+.42)/.36),-.085,.800,.215,.05,.35,1.5)
 const gira=sin((t-h.trae)*17)
 ve(e((t-h.trae+.24)/.24),s*(.066+.008*gira),.815+s*.016*gira,.212+.016*gira*s,-.05,-s*.72,-s*(1.42+.30*gira),.02)
 // 4. Las gafas: los dedos en las hebillas y abajo.
 const lente=(k,baja)=>{P=c.cabeza(s*.238,lerp(.120,-.020,baja),lerp(.170,.215,baja));ve(k,P.x+s*.012,P.y-.088,P.z-.020,-1.30,-s*.10,-s*1.35,.02)}
 lente(e((t-h.ajusta+.24)/.22),q.gafas)
 // 5. Enjabonarse: círculos a los lados, al ritmo de la cabeza que se ladea.
 P=c.cabeza(s*(.292+.006*g),.110+.034*f*s,.050+.040*g)
 ve(e((t-h.frota+.16)/.26),P.x,P.y-.080,P.z-.016,-1.40,0,-s*(1.40+.18*g))
 // 6. Aclararse: de la frente hacia atrás, dos pasadas.
 if(t>h.aclara-.10){
  const b=q.barre,k=e((t-h.aclara+.10)/.26),r=q.regresa
  P=c.cabeza(s*lerp(.140,.300,b),lerp(.105,.050,b),lerp(.290,-.020,b))
  ve(k,P.x+s*(.03*sin(PI*b)+.035*r),P.y-.080+.030*r,P.z-.012+.050*r,-1.36,0,-s*lerp(2.6,1.35,b))
 }
 lente(e((t-h.sube+.20)/.22),q.gafas)
 // 7. La pastilla a la rejilla y los dos pomos a la vez.
 if(der){
  ve(e((t-h.vuelve-.10)/.30),-.130,.830,.235,-.05,.10,.3)
  {const ry=-.18,d=.070;ve(e((t-h.deja+.30)/.28),c.jabon.x-d*sin(ry),c.jabon.y+.044,c.jabon.z-d*cos(ry),.30,ry,0,.03)}
  alPomo(e((t-h.deja-.06)/.20),c.azul,.95*q.azul,.03)
 }else alPomo(e((t-h.cierra+.42)/.28),c.rojo,-.95*q.rojo,.02)
 // 8. Sacudirse: los brazos sueltos, un poco por detrás del cuerpo.
 const w=sin(q.latigo-1.5)
 ve(e((t-h.corta-.06)/.20),s*(.275+.020*w*s),.60+.045*w*s,.085+.030*w,.55+.45*w*s,-s*.10,-s*.5,.02)
 // Cantar: la derecha es el micrófono y la izquierda lleva el compás.
 if(q.canta>0){
  const golpe=.5-.5*cos(q.compas*PI),alto=q.sosten
  if(der){
   // El puño queda por debajo de la barbilla: a la boca llega la pastilla.
   const a=-.32-.22*alto,b=.50,y=.108*cos(a)-.048*sin(a),z=.108*sin(a)+.048*cos(a)
   P=c.cabeza(-.006,-.172+.012*alto,.312)
   ve(q.canta,P.x-.058*cos(b)-z*sin(b),P.y-y-.008*golpe,P.z+.058*sin(b)-z*cos(b),a,b,0,.03)
   ve(q.apuro*(q.vuelo<2?1:0),A.x-.070-.05*e((q.vuelo-1)*2),A.y-.03,A.z-.03,-.45,.35,2.2)
  }else{
   const abre=.5+.5*sin(q.compas*PI*.5-.6)
   ve(q.canta,.300+.050*abre,.720+.110*abre+.015*golpe,.190+.05*abre,-.35,.45,-2.4)
   ve(alto,.345,1.040+.012*sin(t*31),.120,-1.30,.35,-2.2)
   if(q.vuelo)ve(e((q.vuelo-1)*2.2),B.x+.020,B.y-.050-.05*(q.vuelo<2?1-e((q.vuelo-1.7)/.3):0),B.z-.066,-.10,-.10,-2.9)
  }
  // Las dos palmas la esperan abajo y se cierran contra el pecho.
  if(q.vuelo>=2){const k=e((q.vuelo-2)*1.7),cierra=q.cazada;ve(k,s*(.090-.020*cierra),C.y-.030-.03*(1-cierra)*(q.vuelo<3?1:0),C.z-.056-.030*cierra,-.12,-s*.62,-s*lerp(2.8,1.6,cierra))}
 }
 O.forma=der?(t<h.prueba-.18||t>h.calienta-.12&&t<h.otra-.16||t>h.deja-.06&&t<h.corta+.06?'pinza':q.pastilla===2&&q.vuelo<1&&(q.canta>.4||t>h.vuelve)?'poste':'agua')
  :t>h.coge-.12&&t<h.trae||t>h.cierra-.30&&t<h.corta+.02?'pinza':'agua'
 // Los codos: abiertos con las manos en la cabeza, bajos en lo demás.
 const arriba=max(e((t-h.entra-.12)/.34)*(1-e((t-h.coge+.40)/.34)),e((t-h.ajusta+.24)/.22)*(1-e((t-h.vuelve-.10)/.30)))*(1-q.canta)
 O.fuera=lerp(.80,1,arriba);O.alza=lerp(-.60,-.25,arriba);O.frente=lerp(-.35,.15,arriba)
 if(q.canta>0){O.fuera=lerp(O.fuera,1,q.canta);O.alza=lerp(O.alza,der?-.55:lerp(-.50,-.10,q.sosten),q.canta);O.frente=lerp(O.frente,-.10,q.canta)}
 return O
}
