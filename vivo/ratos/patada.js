// El cuerpo de quien juega con una pelota: patada, toque con el pie, parada con el pie o con el pecho.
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
// Parar: el pie sale a buscarla y acompaña; con el pecho, se echa atrás y la deja caer. `q` 0..1 de preparado, `t` desde el contacto.
export function parada(como,q,t,e=1){
 const b=t<0?0:exp(-t*7)*sin(min(1,t/.09)*PI/2)
 if(como==='pecho')return {agacha:.10*q+.14*b,inclina:-.20*q+.26*b,fondo:-.05*b,nuca:.10*q+.25*b,cara:{ceja:.6*q,cierra:.7*b,contenta:.6},mano:brazos(e,[-.42,.98,-.04],[.42,.98,-.04],q)}
 return {agacha:.13*q+.05*b,inclina:.09*q,cadera:.12*q,lado:.02*q*e,nuca:.18*q,cara:{ceja:.5*q,contenta:.5},pies:[{z:(.27*q-.14*b)*e,y:(.10*q-.05*b)*e,punta:-.40*q+.25*b},{punta:.08*q}],mano:brazos(e,[-.36,.80,.12],[.38,.84,-.06],q)}}
