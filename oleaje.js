// La superficie del mar. La usan el dibujo del agua, las salpicaduras y todo lo que flota, así que
// un cambio aquí los mueve a la vez. `d` son los metros desde la orilla (z - coast(x)) y `t`, el reloj.
const {sin,exp,floor}=Math
const corta=v=>v<0?0:v>1?1:v,blando=v=>(v=corta(v),v*v*(3-2*v))
export const NIVEL=-.07,SERIE=7.1,PASO=1.65,ROMPE=3.55
// La ola grande: cuánto crece y cuál de la serie es. Es a la vez el dato y el uniforme de los sombreadores.
export const GRANDE={value:[0,0]}
// En qué momento de la serie está este punto: la ola pasa por él cuando vale ROMPE y viene de mar adentro.
const corre=(x,d,t)=>d+.44*sin(x*.56)+.85*sin(x*.20)+PASO*t
export const serie=(x,d,t)=>{const r=corre(x,d,t);return r-SERIE*floor(r/SERIE)}
// Qué ola de la serie es la que pasa por aquí en ese momento.
export const cual=(x,d,t)=>floor(corre(x,d,t)/SERIE)
const crece=(x,d,t)=>GRANDE.value[0]&&cual(x,d,t)===GRANDE.value[1]?GRANDE.value[0]:0
// Segundos que faltan para que llegue la ola, de 0 a algo más de cuatro.
export const falta=(x,d,t)=>{const u=(ROMPE-serie(x,d,t))/PASO;return u<0?u+SERIE/PASO:u}
// El lomo de la ola: empinado por delante y tendido por detrás. Nace a unos quince metros y muere en la arena.
export const lomo=(x,d,t)=>{const u=serie(x,d,t)-ROMPE,g=crece(x,d,t),a=1+.55*g;return .175*(1+g)*exp(-(u<0?u*u/(.16*a):u*u/(.95*a)))*blando((d-.45)/2.1)*(1-blando((d-8)/9))}
export function altura(x,d,t){
 const f=t*1.51,h=.056*sin(d*.97+f+.48*sin(x*.45))+.033*sin(x*.81+d*1.56+f*1.32)+.067*sin(d*.43+x*.21+f*.79)
 return NIVEL+.045*(1-blando(d/2.7))+blando((d-.35)/5.65)*h+lomo(x,d,t)}
// Lo mismo, para los sombreadores: cuánto sube el agua sobre NIVEL.
export const OLA=`
 uniform vec2 olaGrande;
 float correMar(float x,float d,float t){return d+.44*sin(x*.56)+.85*sin(x*.20)+${PASO}*t;}
 float serieMar(float x,float d,float t){return mod(correMar(x,d,t),${SERIE});}
 float creceMar(float x,float d,float t){return olaGrande.x*(1.-step(.5,abs(floor(correMar(x,d,t)/${SERIE})-olaGrande.y)));}
 float cercaMar(float d){return smoothstep(.45,2.55,d)*(1.-smoothstep(8.,17.,d));}
 float olaMar(float x,float d,float t){
  float f=t*1.51,u=serieMar(x,d,t)-${ROMPE},g=creceMar(x,d,t),a=1.+.55*g;
  float h=.056*sin(d*.97+f+.48*sin(x*.45))+.033*sin(x*.81+d*1.56+f*1.32)+.067*sin(d*.43+x*.21+f*.79);
  return .045*(1.-smoothstep(0.,2.7,d))+smoothstep(.35,6.,d)*h+.175*(1.+g)*exp(-(u<0.?u*u/(.16*a):u*u/(.95*a)))*cercaMar(d);
 }`
