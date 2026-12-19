// Coordenadas en el plano de la tarima. V negativo mira a la plaza.
const {sin,cos,abs}=Math
export const alpha=1.025
const c=cos(alpha),s=sin(alpha)
export function tabla(u,v){return [221.4+u*c-v*s,405.44+u*s+v*c]}
export function local(x,z){return [(x-221.4)*c+(z-405.44)*s,(z-405.44)*c-(x-221.4)*s]}
export function sueloEscenario(x,z){
 if(x<215||x>228||z<398||z>413)return null
 const [u,v]=local(x,z),d=abs(u)
 if(d<=4.78&&abs(v)<=2.825)return 1.29
 if(abs(v+1.61)<=.915&&d<6.315)return 1.2-.179*Math.min(5,Math.round((d-4.7)/.29))
 return null
}
export function montar(add){
 const body=(u,v,w,d,h)=>add(...tabla(u,v),w,d,alpha,h)
 body(1,1.77,3.18,2.7,4.07)
 for(const i of [-1,1]){
  body(0,2.79*i,9.52,.07,1.26)
  body(i*4.74,1.073,.07,3.509,1.25)
  body(i*4.74,-2.678,.07,.29,1.25)
  for(const k of [-1,1]){
   body(i*4.43,k*2.56,.116,.116,5.1)
   for(let j=0;j<6;j++)body(i*(4.7+j*.29),-1.61+k*.897,.293,.052,1.17-.179*j)
  }
 }
}
