// La pelota de ping-pong: aire, efecto, mesa y red. Coordenadas de la mesa:
// u hacia quien está enfrente, y hacia arriba, v a la derecha. Sin nada del juego.
const {hypot,min,max,abs,sign}=Math
export const L=1.37,W=.7625,SUP=.905,RED=1.10,R=.03,SUELO=.079
const G=9.8,AIRE=.095,MAGNUS=.0066,E=.87,ROCE=.26,H=1/240
export const nueva=()=>({u:0,y:1.2,v:0,vu:0,vy:0,vv:0,wu:0,wy:0,wv:0})
// Un paso de vuelo. El efecto liftado (wv contra el avance) la hunde; el cortado la sostiene.
export function vuela(b,h=H){
 const V=hypot(b.vu,b.vy,b.vv),k=AIRE*V
 const mu=MAGNUS*(b.wy*b.vv-b.wv*b.vy),my=MAGNUS*(b.wv*b.vu-b.wu*b.vv),mv=MAGNUS*(b.wu*b.vy-b.wy*b.vu)
 b.vu+=(mu-k*b.vu)*h;b.vy+=(my-k*b.vy-G)*h;b.vv+=(mv-k*b.vv)*h
 b.u+=b.vu*h;b.y+=b.vy*h;b.v+=b.vv*h
}
// El bote: rebota, y el roce cambia velocidad por giro. Liftada sale disparada; cortada se frena.
export function bota(b,viveza=1){
 const n=-b.vy;b.vy=n*E*viveza
 const cu=b.vu+R*b.wv,cv=b.vv-R*b.wu,c=hypot(cu,cv);if(c<1e-5)return
 const j=min(ROCE*(1+E)*n,c*.4),a=cu/c,d=cv/c
 b.vu-=j*a;b.vv-=j*d;b.wu+=1.5*j/R*d;b.wv-=1.5*j/R*a;b.wy*=.82
}
export const enMesa=(b,m=0)=>abs(b.u)<L+m&&abs(b.v)<W+m
// Velocidad de salida para caer en (u,v) de la mesa al cabo de T segundos con ese efecto.
export function lanzar(b,u,v,T,w={}){
 const q=nueva();let vu=(u-b.u)/T,vv=(v-b.v)/T,vy=(SUP+R-b.y+.5*G*T*T)/T,red=9
 const n=max(4,Math.round(T/H)),h=T/n
 for(let i=0;i<9;i++){
  Object.assign(q,{u:b.u,y:b.y,v:b.v,vu,vy,vv,wu:w.wu||0,wy:w.wy||0,wv:w.wv||0});red=9
  for(let k=0;k<n;k++){const a=q.u;vuela(q,h);if(a*q.u<=0&&a!==q.u&&abs(q.v)<W+.1)red=q.y-RED-R}
  vu+=(u-q.u)/T;vv+=(v-q.v)/T;vy+=(SUP+R-q.y)/T
  if(abs(u-q.u)+abs(v-q.v)+abs(SUP+R-q.y)<.002)break
 }
 return {vu,vy,vv,wu:w.wu||0,wy:w.wy||0,wv:w.wv||0,T,red}
}
// Como lanzar, pero abombando lo justo para pasar la red. `ayuda` es cuánto puede alargar el tiro.
export function conRed(b,u,v,T,w,{ayuda=.4,margen=.035}={}){
 let r=lanzar(b,u,v,T,w);for(let i=1;i<=12&&r.red<margen;i++)r=lanzar(b,u,v,T*(1+ayuda*i/12),w)
 return r
}
// Dónde y cuándo cruza el plano de quien la espera (lado -1 o 1), ya botada. null si no llega a botar dentro.
// Con `saque`, el primer bote le toca a quien saca.
export function prever(b,lado,plano,{botada=false,saque=false,max:tope=2.6}={}){
 const q={...b};let t=0,ya=botada,alta=null
 while(t<tope){
  const a=q.u;vuela(q);t+=H
  if(a*q.u<=0&&a!==q.u&&q.y<RED+R*.6&&q.y>SUP-.1&&abs(q.v)<W+.08)return null
  if(q.vy<0&&q.y<SUP+R&&q.y>SUP-.1&&enMesa(q,.01)){if(saque&&sign(q.u)===-lado){saque=false;q.y=SUP+R;bota(q);continue}if(ya||sign(q.u)!==lado)return alta&&ya?{...alta,corta:true}:null;ya=true;q.y=SUP+R;bota(q)}
  else if(q.y<SUP-.35)return alta&&ya?{...alta,corta:true}:null
  // La cima tras el bote, por si se queda corta y no llega al plano.
  if(ya&&(!alta||q.y>alta.y))alta={t,u:q.u,y:q.y,v:q.v,vu:q.vu,vy:q.vy,wv:q.wv}
  if(ya&&q.u*lado>=plano*1)return {t,u:q.u,y:q.y,v:q.v,vu:q.vu,vy:q.vy,wv:q.wv}
 }
 return alta?{...alta,corta:true}:null
}
export {H,sign}
