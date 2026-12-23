// Los saltamontes del prado no viven en un sitio: están por toda la hierba seca y se ven cuando saltan. Según se
// anda van apareciendo unos pasos más allá, escondidos entre las matas; el salto es cosa suya (VIVE en fauna.js).
import {hierbaEn} from '../../prado.js'
const {hypot,atan2,sin,cos,min,random}=Math,TOPE=7,entre=(a,b)=>a+(b-a)*random()
export function crearSaltos(K,F){
 let x0=null,z0=0,falta=.6
 return dt=>{
  const {x,z}=K.p,dx=x-x0,dz=z-z0,d=hypot(dx,dz)
  if(x0===null||d>3){x0=x;z0=z;return}
  if(d<.05)return
  x0=x;z0=z;const aqui=hierbaEn(x,z);if(aqui<.12||K.dia>.5||K.oscuro>.5||K.modo||K.activo)return
  if((falta-=d*(.35+aqui))>0)return
  // Corriendo salen más de golpe, como pasa de verdad.
  const corre=d/dt>3.4;falta=entre(.9,2.6)*(corre?.8:1)
  let hay=0;for(const b of F.vivos)if(b.tipo==='saltamontes')hay++
  const a0=atan2(dx,dz)
  for(let n=corre&&random()<.5?2:1;n--&&hay<TOPE;hay++){
   for(let i=0;i<6;i++){const a=a0+entre(-1.1,1.1),r=entre(corre?3:2,corre?4.6:3.2),X=x+sin(a)*r,Z=z+cos(a)*r;if(hierbaEn(X,Z)<.3)continue
    F.nace({tipo:'saltamontes',i:0,x:X,z:Z,hay:0,luego:0},0);break}}
 }
}
