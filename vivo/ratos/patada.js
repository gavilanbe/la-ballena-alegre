// El cuerpo de quien juega: patada, toque con el pie, parada con el pie o con el pecho, y tiro por encima del hombro.
// Devuelve lo que se le pide al cuerpo (M.cuerpo o M.pose). `e` es la talla; pies[0] es el derecho.
const {sin,cos,min,max,PI,exp}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
export const CONTACTO=.24,PATADA=.74
const brazos=(e,D,I,k=1)=>s=>{const q=s<0?D:I;return {k,x:q[0]*e,y:q[1]*e,z:q[2]*e,rx:q[3]||0,rz:q[4]||0,forma:'reposo',fuera:.9,alza:-.25}}
// Se carga hacia atrás, latigazo desde la cadera y la pierna se va arriba con el cuerpo detrás.
export function patada(t,e=1,brio=1){
 const at=tramo(t,0,.17,.17,.25),pega=sv((t-.17)/.10),sig=tramo(t,.20,.34,.44,PATADA),fin=1-sv((t-.48)/(PATADA-.48)),z=mez(-.36*at,.10,pega)+.40*brio*sig,y=.17*at*(1-pega)+.045*pega*fin+.40*brio*sig
 return {agacha:.13*at+.06*tramo(t,.17,.22,.24,.36),inclina:.12*at-.20*sig*brio+.05*pega*fin,giro:.42*at-.50*sig,cadera:-.34*at+.40*sig,ladea:-.07*at+.08*sig,fondo:-.03*at+.05*sig,nuca:.16*at*(1-sig)-.04*sig,vuelve:-.10*at+.10*sig,
  cara:{aprieta:.8*tramo(t,.08,.2,.27,.4),ceja:-.25*at+.7*sig,contenta:.9*sig,cierra:.25*tramo(t,.2,.24,.26,.32)},
  pies:[{z:z*e,y:max(0,y)*e,x:-.02*at*e,punta:mez(.75*at,-.10,pega)+.28*sig},{z:-.04*at*e+.02*sig*e,punta:.55*sig*brio,y:.030*sig*brio*e}],
  mano:brazos(e,[mez(-.30,-.40,sig)-.04*at,mez(.72,.86,at)-.02*sig,mez(.05,.30,at)*(1-sig)-.30*sig],[mez(.30,.24,sig)+.12*at,mez(.72,.98,max(at,sig)),mez(.05,-.20,at)*(1-sig)+.32*sig],max(at,pega*fin))}}
// Un toque hacia arriba, con la rodilla levantada. `p` 0 derecho, 1 izquierdo; u de 0 a 1.
export function toque(u,p,e=1){
 const k=sin(PI*min(1,max(0,u))),g=p?-1:1,pie={z:.24*k*e,y:.26*k*e,x:-g*.02*k*e,punta:-.30*k},otro={punta:.10*k}
 return {agacha:.05+.05*(1-k),inclina:.10-.04*k,cadera:g*.18*k,giro:-g*.16*k,ladea:g*.06*k,lado:g*.018*k*e,nuca:.24,cara:{ceja:.4,aprieta:.3*k,contenta:.5},pies:p?[otro,pie]:[pie,otro],mano:brazos(e,[-.36,.80+.05*k,.06+.08*k*g],[.36,.80+.05*k,.06-.08*k*g],.95)}}
// La pisa, se la trae con la suela, mete la punta por debajo y la levanta. Sale del suelo en ALZA y llega al pie en ALZADA.
export const ALZA=.43,ALZADA=.86
const claves=(t,K)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i],u=sv((t-a[0])/(b[0]-a[0]));return a.map((v,k)=>mez(v,b[k],u))}
export function levanta(t,e=1){
 const [,z,y,punta]=claves(t,[[0,0,0,0],[.12,.33,.23,-.30],[.27,.13,.22,-.12],[.35,.06,.02,.28],[.41,.17,0,.08],[.49,.30,.21,-.38],[.60,.20,.13,-.20],[.74,0,0,0]]),w=tramo(t,0,.12,.56,.74),da=tramo(t,.40,.49,.52,.72)
 return {agacha:.13*w-.05*da,inclina:.11*w-.06*da,lado:.030*w*e,cadera:.12*w,giro:-.10*da,ladea:.05*w,nuca:.26,cara:{aprieta:.5*w*(1-da),ceja:.5*da,contenta:.4+.5*da},pies:[{z:z*e,y:y*e,punta},{punta:.10*da}],mano:brazos(e,[-.37,.80+.08*da,.10],[.38,.84+.08*da,-.06],.4+.6*w)}}
// Parar: el pie sale a buscarla y acompaña; con el pecho, se echa atrás y la deja caer. `q` 0..1 de preparado, `t` desde el contacto.
export function parada(como,q,t,e=1){
 const b=t<0?0:exp(-t*7)*sin(min(1,t/.09)*PI/2)
 if(como==='pecho')return {agacha:.10*q+.14*b,inclina:-.20*q+.26*b,fondo:-.05*b,nuca:.10*q+.25*b,cara:{ceja:.6*q,cierra:.7*b,contenta:.6},mano:brazos(e,[-.42,.98,-.04],[.42,.98,-.04],q)}
 return {agacha:.13*q+.05*b,inclina:.09*q,cadera:.12*q,lado:.02*q*e,nuca:.18*q,cara:{ceja:.5*q,contenta:.5},pies:[{z:(.27*q-.14*b)*e,y:(.10*q-.05*b)*e,punta:-.40*q+.25*b},{punta:.08*q}],mano:brazos(e,[-.36,.80,.12],[.38,.84,-.06],q)}}
// Un tiro por encima del hombro. Suelta en SUELTA; hasta `carga` (0..1) se puede aguantar atrás.
export const SUELTA=.30,TIRO=.66
export function tiro(t,e=1,carga=1){
 const at=sv(t/.20)*carga,w=sv((t-.21)/.12),fin=1-sv((t-.44)/(TIRO-.44)),a=at*(1-w),z=w*fin
 return {agacha:.10*a+.05*z,inclina:-.10*a+.24*z,giro:-.46*a+.40*z,cadera:-.20*a+.18*z,ladea:-.07*a+.05*z,fondo:-.02*a+.04*z,nuca:.02*a-.12*z,vuelve:.34*a-.26*z,cara:{ceja:.3*a,aprieta:.5*a,risa:.5*z,contenta:.5*a+.8*z},
  pies:[{z:-.06*a*e,punta:.55*z,y:.03*z*e},{z:(.13*a+.10*z)*e,y:.05*sin(PI*min(1,t/.2))*(t<.2?1:0)*e,punta:-.15*a}],
  mano:s=>s<0?{k:max(at,z),x:mez(-.33,-.07,w)*e,y:mez(1.08,mez(1.14,.62,sv((t-.32)/.16)),w)*e,z:mez(-.13,.42,w)*e,rx:mez(-1.9,.2,w),forma:w>.6?'abierta':'cuenco',fuera:.9,alza:.35}:{k:max(at,z),x:mez(.18,.30,w)*e,y:mez(1.0,.74,w)*e,z:mez(.42,.02,w)*e,rx:-.5,forma:'reposo',fuera:.8,alza:-.1}}}
