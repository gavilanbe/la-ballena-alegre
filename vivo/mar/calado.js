// Que te den con agua en toda la cara: el golpe, taparse tarde y sacudirse como un perro. `a` va de 0 a 1 en
// poco más de un segundo y se suma a lo que ya haga el cuerpo (`o`, de M.cuerpo). Devuelve la cara que toca.
const {sin,exp,max}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
export const CALADO=1.05
export function calar(o,a,T,lado=1){
 const g=exp(-a*10)*sv(a/.03),q=tramo(a,.0,.06,.26,.40),sa=tramo(a,.36,.44,.66,.78),W=sin(T*44),m0=o.mano
 o.inclina=(o.inclina||0)-.26*g+.10*sa;o.nuca=(o.nuca||0)-.30*g+.10*sa;o.giro=(o.giro||0)-lado*.20*g+.14*sa*W;o.vuelve=(o.vuelve||0)+.42*sa*W;o.agacha=(o.agacha||0)+.10*q
 if(q>.02)o.mano=k=>{const m=m0?.(k)||{k:0,x:k*.2,y:.8,z:.2,rx:-1};return {k:1,x:mez(m.x,k*.12,q),y:mez(m.y,1.12,q),z:mez(m.z,.30,q),rx:mez(m.rx,-2.6,q),ry:k*-.3*q,forma:'abierta',fuera:.8,alza:.1}}
 return {sacude:sa,cara:{cierra:max(q,sa),aprieta:.9*q+.4*sa,contenta:.7,risa:a>.72?1:0}}}
