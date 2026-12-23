// La tabla de N5 en pequeño, para el cuaderno: como está ahora mismo, con sus chapas y lo que llevan pintado.
import {lienzos,HUECOS,ANCHO,ALTO,CUANTAS,TABLAS} from './dibujo.js'
import {lamina} from '../../../coleccion.js'
const {sin,min,PI}=Math
let hecho=null,P=null
// Se prepara a trozos la primera vez: llama a `al` cuando está lista.
function prepara(al){
 if(hecho)return al()
 P||=lienzos(1);const r=P.next()
 if(!r.done)return setTimeout(()=>prepara(al),0)
 const {liso,color,orden}=r.value,datos=c=>c.getContext('2d').getImageData(0,0,ANCHO,ALTO).data
 hecho={liso:datos(liso),color:datos(color),orden:datos(orden)};P=null;al()
}
const LARGO=[5,-7,3,-3,6],CORRE=[-1.5,3,1,-3,1.5]
function pinta(cv,capas){
 const n=min(CUANTAS,capas.length),{liso,color,orden}=hecho,hoja=document.createElement('canvas');hoja.width=ANCHO;hoja.height=ALTO
 const y=hoja.getContext('2d'),I=y.createImageData(ANCHO,ALTO),d=I.data
 for(let p=0;p<d.length;p+=4){const F=orden[p]<n*9?color:liso;d[p]=F[p];d[p+1]=F[p+1];d[p+2]=F[p+2];d[p+3]=255}
 y.putImageData(I,0,0)
 // Cada tablón, un poco más largo o más corto que el de al lado.
 cv.width=ANCHO+24;cv.height=ALTO+24;const x=cv.getContext('2d'),h=ALTO/TABLAS;x.translate(12,8);x.shadowColor='#0009';x.shadowBlur=7;x.shadowOffsetY=5
 for(let i=0;i<TABLAS;i++){const w=ANCHO+LARGO[i]-6;x.drawImage(hoja,0,h*i,ANCHO,h,3+CORRE[i]-LARGO[i]/2,h*i,w,h-1.5)}
 x.shadowBlur=3;x.shadowOffsetY=3
 for(let i=0;i<n;i++){const [a,b]=HUECOS[i],r=19.5;x.save();x.translate(a,b);x.rotate(-.5*sin(i*2.7));x.drawImage(lamina(capas[i]),-r,-r,2*r,2*r);x.restore()}
}
// Deja la tabla pintada en un <canvas>; aparece cuando está.
export function miniatura(cv,capas){if(cv)prepara(()=>{if(cv.isConnected){pinta(cv,capas);cv.classList.add('ya')}})}
