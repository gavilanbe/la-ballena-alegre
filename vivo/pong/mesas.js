// Las dos mesas donde se juega, y cómo se pasa de sus medidas al camping: u hacia quien está enfrente, v a la derecha.
const {PI,sin,cos,atan2}=Math
export const DE_PIE=1.93
// En las otras dos, un pino y el pilar del porche se comerían la vista.
export const mesasPong=[[218.774,194.851,.011],[219.132,190.772,-.036]]
// Quien juega se pone de espaldas a la calle, con el porche y el patio enfrente.
export const puesto=([X,Z,a])=>{a+=PI;const c=cos(a),s=sin(a);return {X,Z,a,c,s,mundo:(u,v)=>[X+u*c-v*s,Z+u*s+v*c],mesa:(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s],rumbo:atan2(c,s)}}
export const sitioPong=m=>puesto(m).mundo(-DE_PIE,0)
