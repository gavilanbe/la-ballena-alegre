// Lo que hace Anahí cuando nadie le pide nada: recolocarse la mochila, ponerse de
// puntillas, dar toques con la puntera o estirarse. Cada gesto se prepara, se apoya y
// vuelve; aquí están los tiempos y personaje.js los suma a la postura de espera.
const {sin,cos,min,max,exp,PI}=Math
const sube=(t,a,b)=>{const q=max(0,min(1,(t-a)/(b-a)));return q*q*(3-2*q)}
const tramo=(t,a,b,c,d)=>sube(t,a,b)*(1-sube(t,c,d))
const DURA={tirantes:5.2,puntillas:3.0,flequillo:1.93,puntera:2.7,estirar:3.9}
const ORDEN=['tirantes','puntillas','flequillo','puntera','tirantes','estirar','puntillas','puntera','flequillo']
export function crearEsperas(){
 let t=-2.3,turno=0,cual='',peso=0
 const c={asaD:0,asaI:0,hunde:0,talones:0,vaiven:0,flequillo:0,atras:0,toque:0,estira:0,suspira:0,cabX:0,cabY:0,cabZ:0,ladea:0,contenta:0}
 const cero=()=>{for(const k in c)c[k]=0}
 function avanzar(dt,{quieta,libre,mochila,retoca}){
  if(!quieta){
   // Si echa a andar suelta el gesto donde esté, sin terminarlo.
   peso*=exp(-dt*11);if(peso<.004){peso=0;cual=''}
   t=min(t,-2.3);const k=exp(-dt*11);for(const n in c)c[n]*=k;return c
  }
  t+=dt
  if(t>=0&&!cual){
   if(!libre){t=-.8;cero();return c}
   for(let i=0;i<ORDEN.length;i++){cual=ORDEN[turno++%ORDEN.length];if((cual!=='tirantes'||mochila)&&(cual!=='flequillo'||retoca))break}
   peso=1
  }
  cero();if(!cual)return c
  if(t>DURA[cual]){cual='';t=-(2.7+1.5*sin(turno*2.3)**2);return c}
  if(cual==='tirantes'){
   c.asaD=tramo(t,.02,.42,4.44,4.92);c.asaI=tramo(t,.10,.52,4.54,5.06)
   // Un botecito para subir la carga, y se queda agarrada mirando alrededor.
   c.hunde=-.040*tramo(t,.50,.68,.70,.83)+.036*tramo(t,.72,.86,.90,1.02)-.024*tramo(t,.96,1.06,1.10,1.36)
   c.talones=.62*tramo(t,.72,.85,.92,1.03)
   const s=sube(t,1.3,1.8)*(1-sube(t,3.9,4.4));c.ladea=s*sin((t-1.3)*2.5);c.cabY=.36*s*sin((t-1.3)*1.26);c.cabX=-.09*s;c.contenta=tramo(t,.55,.95,3.6,4.6);c.cabZ=.05*s*sin((t-1.3)*2.5-.5)
  }else if(cual==='puntillas'){
   const a=tramo(t,.16,.50,.98,1.22),b=tramo(t,1.34,1.66,2.24,2.50)
   c.talones=.92*a+b;c.hunde=-.020*tramo(t,0,.14,.20,.34)-.020*tramo(t,1.16,1.27,1.32,1.46)-.018*tramo(t,2.44,2.54,2.60,2.86)
   c.vaiven=a+b-.62*tramo(t,.98,1.26,1.38,1.58)-.45*tramo(t,2.26,2.54,2.62,2.96);c.cabX=-.12*(a+b);c.contenta=tramo(t,.2,.5,2.4,3.0)
  }else if(cual==='flequillo'){c.flequillo=tramo(t,0,.61,1.32,1.93)}
  else if(cual==='puntera'){
   c.atras=tramo(t,.10,.44,2.14,2.52)
   for(const g of [.74,1.08,1.42])c.toque=max(c.toque,tramo(t,g-.16,g-.03,g,g+.06))
   c.cabX=.13*tramo(t,.30,.62,1.5,1.9);c.cabY=.42*tramo(t,.30,.66,1.5,1.95);c.hunde=-.008*c.atras
  }else{
   c.estira=tramo(t,.04,.80,2.10,2.76);c.talones=.40*tramo(t,.66,1.1,1.8,2.2)
   c.hunde=-.022*tramo(t,0,.2,.3,.6)-.030*tramo(t,2.5,2.78,2.86,3.4);c.ladea=.75*tramo(t,.8,1.2,1.7,2.2)*sin((t-.8)*3.2)
   c.cabX=-.20*tramo(t,.3,.9,2.0,2.6)+.10*tramo(t,2.6,2.9,3.0,3.6);c.suspira=tramo(t,.42,.86,1.9,2.3);c.contenta=tramo(t,2.2,2.6,3.2,3.9)
  }
  return c
 }
 return {avanzar,c,reset(){t=-2.3;cual='';peso=0;cero()},get cual(){return cual}}
}
