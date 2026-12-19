// Brisa de mar hacia el interior. El máximo pasa por la playa antes de
// alcanzar los pinos. Un desfase positivo retrasa la respuesta de la tela.
export function brisa(t,x=0,z=0,retraso=0){
 const f=(t-retraso)*1.23-x*.045+z*.098
 return .56+.237*Math.sin(f)+.123*Math.sin(f*1.93+2.03)+.079*Math.sin(f*4.11+.17)
}
export const vientoGLSL=`
 float brisa(float t,vec2 xz,float retraso){
  float f=(t-retraso)*1.23-dot(xz,vec2(.045,-.098));
  return .56+.237*sin(f)+.123*sin(f*1.93+2.03)+.079*sin(f*4.11+.17);
 }
`
export function frente(x,d,t){
 return d+1.24+.92*Math.sin(1.29*t+.36*Math.sin(x*1.1)+.52*Math.sin(x*.22)+.87*Math.sin(x*.074))
}
