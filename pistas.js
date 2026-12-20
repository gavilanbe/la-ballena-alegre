// Coordenadas comunes del vuelo de julio. u crece hacia el claro a la derecha
// del tenis, v hacia la diagonal. El paso T111 queda entre las dos instalaciones.
export const pista=[360,148,34,32,-.44]
const [x,z,,,a]=pista,c=Math.cos(a),s=Math.sin(a)
export const campo=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
export const desdeCampo=(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
export const grava={u:26.58,v:8.63,w:3.24,d:15.2,aro:14.12}
export const calles=[grava.u-3.4,grava.u,grava.u+3.4]
export const redes=[-8,8]
export const alturaRed=u=>.914+.156*(u/6.39)**2
export const inicioTenis=campo(8,10.43)
export const inicioPetanca=campo(grava.u,17.92)
export function sueloDeporte(x,z){
 if(x<332||x>408||z<112||z>176)return null
 const [u,v]=desdeCampo(x,z)
 if(Math.abs(u)<=17&&Math.abs(v)<=16)return .096
 if(Math.abs(u-grava.u)<=grava.w/2+3.51&&Math.abs(v-grava.v)<=grava.d/2+.11)return .107
 return null
}
// Listones bajos que se pueden franquear y obstáculos sólidos del paseo.
export const bancos=[[20.99,6.32,Math.PI/2],[32.36,11.38,-Math.PI/2],[4.36,14.53,Math.PI],[-4.36,-14.53,0]]
export const rotulos=[[20.96,15.78,1.52,'PETANCA'],[17,0,2.55,'TENIS']]
export function colisionesPistas(add){
 for(const m of redes){
  add(...campo(m,0),12.8,.063,a,1.09)
  for(const k of [-1,1])add(...campo(m+k*6.39,0),.128,.128,a,1.245)
 }
 for(const [u,v,giro] of bancos)add(...campo(u,v),2.02,.58,a+giro,.956)
 for(const i of [-1,1]){
  add(...campo(17*i,3.308),3.12,.111,a+Math.PI/2,2.25)
  add(...campo(20.96+i*.641,15.78),.106,.108,a,1.58)
 }
 for(const u of calles)add(...campo(u,.52),1.01,.135,a,1.21)
 add(...campo(15.56,17.33),2.15,.42,a,1.16)
 add(...campo(32.47,4.52),.82,.57,a,1.02)
}
