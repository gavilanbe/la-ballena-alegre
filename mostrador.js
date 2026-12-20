// Las coordenadas exactas del interior son estimadas. El acceso de la foto
// 105 y el recuerdo de las guías se distinguen de la barra de la foto 185.
const {cos,sin,PI}=Math
export const ang=-.041
const c=cos(ang),s=sin(ang)
export const self=(x,z)=>[280.4+x*c-z*s,375.6+x*s+z*c]
export const localSelf=(x,z)=>[(x-280.4)*c+(z-375.6)*s,(z-375.6)*c-(x-280.4)*s]
export function dentroSelf(x,z){
 if(x<274||x>287||z<367||z>397)return false
 const [u,v]=localSelf(x,z)
 return u>=-4.91&&u<4.96&&v>=-7.5&&v<20.12
}
export const dentroBar=(x,z)=>x>235.6&&x<254.5&&z>385.33&&z<392.73
export const puestos=[-5.67,-3.35,-.67,2.01,4.89]
export const mesasSelf=[[-2.8,9.27],[2.67,9.27],[-2.8,12.58],[2.67,12.58],[-2.8,15.86],[2.67,15.86],[-2.8,18.55],[2.67,18.55]]
export const mesasBar=[237.21,240.81,248.17,251.62]
export const taburetesBar=[238.76,242.36,249.75]
export const pedidoBar=[244.66,389.027]
export const paredesSelf=[]
function muro(x,z,w,d,h,a=0){paredesSelf.push([...self(x,z),w,d,a+ang,h])}
muro(-4.91,6.31,.16,27.7,3.98)
muro(0,-7.5,9.93,.16,4.04)
for(const [a,b] of [[-7.56,-1.47],[1.47,20.18]])muro(4.91,(a+b)/2,.144,b-a,3.28)
for(const t of [-1,1]){
 muro(t*3.13,20.12,3.59,.18,3.42)
 muro(5.53,t*1.52,1.31,.1,2.8)
 muro(t*2.99,6.93,3.63,.19,2.44)
}
muro(-2.87,-.33,3.96,12.39,1.84)
muro(-2.84,-6.94,3.97,.94,2.69)
muro(-2.96,6.12,3.62,.76,1.47)
muro(1.13,-7,3.48,.67,1.53)
muro(4.51,2.54,.59,1.65,1.33)
muro(4.3,-4.83,1.02,2.43,2.37)
muro(-4.51,13.4,.74,12.17,1.13)
for(const [x,z] of mesasSelf){
 muro(x,z,1.29,.94,.948)
 for(const i of [-1,1])muro(x+i*.91,z,.42,.49,1.03)
}
for(const z of [-5.8,5.34,10.72,16.57])muro(5.54,z,.74,1.33,1.04)
for(const z of [-11.56,-9.6,-7.65])muro(4.07,z,1.65,1.71,1.82)
function oeste(x,z,w,d,h){paredesSelf.push([x,z,w,d,0,h])}
oeste(245.05,385.41,19,.17,3.8)
for(const t of [-1,1]){
 oeste(245.05+9.4*t,389,.16,7.36,3.8)
 oeste(245.05+5.61*t,392.67,7.6,.15,3.02)
}
oeste(245.03,386.87,18.68,2.98,1.207)
oeste(253.94,389.78,.901,3.16,1.21)
oeste(246.37,389.07,.318,.316,3.61)
for(const x of taburetesBar)oeste(x,388.89,.44,.44,.955)
for(const x of mesasBar){
 oeste(x,390.74,1.36,.846,.95)
 for(const s of [-1,1])oeste(x,390.74+.737*s,1.055,.438,1.016)
}
export const orientacionSelf=-PI/2-ang
