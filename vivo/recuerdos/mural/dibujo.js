// Lo que hay pintado en la tabla de N5. Para poner otro dibujo basta con cambiar este archivo: el
// CONTORNO por donde van las chapas, el OJO (la última) y pinta(), con los lápices del cuaderno.
// Todo en unidades de lápiz: ANCHO x ALTO, con la y hacia abajo.
import {puntos,dibujar,pintado,contornear,azarDe} from '../../lapices.js'
const {hypot,sin,cos,floor,min,max,abs,PI,sqrt}=Math
export const ANCHO=590,ALTO=320,METRO=250          // unidades por metro: la tabla mide 2,36 x 1,28
export const CUANTAS=28,OJO=[466,142]
// Mira a la derecha. Empieza en la cola, sigue por la barriga, sube por el morro y vuelve por el lomo.
const CONTORNO='M 74 128 C 78 186 112 236 172 262 C 236 288 326 296 404 284 C 474 272 530 238 540 180 C 546 124 508 84 444 74 C 374 64 306 82 250 114 C 206 140 150 154 124 118 C 122 96 166 80 174 32 C 140 22 110 36 98 66 C 82 34 52 20 20 32 C 22 80 62 96 74 128 Z'
export const FORMA=puntos(CONTORNO,2)
// Dónde va cada chapa: repartidas por igual, y la última es el ojo.
export const HUECOS=(()=>{const p=[...FORMA[0].p,FORMA[0].p[0]],L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 // Se empieza donde menos se pisen unas a otras.
 const n=CUANTAS-1,T=L[L.length-1],pon=a=>{const r=[];let j=1;for(let k=0;k<n;k++){const d=(k+a)/n*T;while(L[j]<d&&j<L.length-1)j++;const f=(d-L[j-1])/(L[j]-L[j-1]||1);r.push([p[j-1][0]+(p[j][0]-p[j-1][0])*f,p[j-1][1]+(p[j][1]-p[j-1][1])*f])}return r}
 let r=null,m=0;for(let a=0;a<1;a+=.05){const q=pon(a);let d=1e9;for(let i=0;i<n;i++)for(let k=0;k<i;k++)d=min(d,hypot(q[i][0]-q[k][0],q[i][1]-q[k][1]));if(d>m){m=d;r=q}}
 r.push(OJO);return r})()

function pinta(m){
 // Cielo, sol y nubes
 m.cera('M 0 0 L 590 0 L 590 226 L 0 226 Z','#8fd0ea',{ang:-.5,junta:7,g:9,a:.62,base:.42})
 m.ovalo(292,38,21,21,'#ffc62e',{linea:{g:2}});for(let i=0;i<11;i++){const a=i/11*2*PI+.2;m.raya(`M ${292+30*cos(a)} ${38+30*sin(a)} L ${292+(i%2?43:39)*cos(a)} ${38+(i%2?43:39)*sin(a)}`,'#ffb51f',{g:4.6})}
 for(const [x,y,k] of [[214,46,1],[548,44,.92]])m.forma(`M ${x-30*k} ${y+12*k} Q ${x-42*k} ${y-4*k} ${x-22*k} ${y-6*k} Q ${x-14*k} ${y-24*k} ${x+4*k} ${y-14*k} Q ${x+22*k} ${y-20*k} ${x+24*k} ${y-3*k} Q ${x+42*k} ${y} ${x+30*k} ${y+12*k} Z`,'#ffffff',{linea:{g:1.6}})
 // El mar, en tres azules
 for(const [y,c] of [[214,'#5cc3d6'],[250,'#34a6c6'],[286,'#1f83ad']]){let d=`M 0 ${y+6}`;for(let x=0;x<590;x+=59)d+=` Q ${x+14} ${y-9} ${x+30} ${y+3} Q ${x+44} ${y+12} ${x+59} ${y+6}`;m.forma(d+' L 590 320 L 0 320 Z',c,{ang:.12,junta:6,g:8,a:.8,linea:{g:1.7,c:'#24648a'}})}
 // Un barquito
 m.en(35,206,.80,b=>{b.forma('M -30 14 Q 0 22 32 12 Q 26 34 2 34 Q -22 34 -30 14 Z','#e4573d',{linea:{g:2}});b.linea('M 0 14 L 0 -44',{g:2.4});b.forma('M 4 -42 Q 28 -20 30 6 L 4 8 Z','#fff4d8',{linea:{g:1.8}});b.forma('M -4 -34 Q -20 -14 -22 6 L -4 8 Z','#ffd23f',{linea:{g:1.8}});b.linea('M 9 -2 L 9 -16 L 16 -2 L 16 -16 M 26 -13 L 20 -13 L 20 -8 Q 27 -9 26 -4 Q 24 0 19 -2',{g:2,c:'#1d5f94'})})
 // Dos peces
 for(const [x,y,k,c,e] of [[44,284,1,'#ffb02e',1],[556,276,.9,'#ff7a5c',-1]])m.en(x,y,k,b=>{b.forma('M -15 0 Q 0 -14 17 0 Q 0 14 -15 0 Z M -14 0 L -26 -9 L -24 9 Z',c,{linea:{g:1.7}});b.punto(9,-3,1.8)},e)
 // El chorro, que sale por arriba
 for(const [a,b,c] of [['M 446 70 Q 444 36 446 -4','#eafaff',9],['M 438 66 Q 428 30 404 16 Q 392 12 388 24','#bfe9f7',7],['M 454 66 Q 466 30 488 16 Q 500 12 504 24','#bfe9f7',7]])m.raya(a,b,{g:c}),m.linea(a,{g:1.3,c:'#3f94bd',a:.6})
 // La ballena
 m.forma(CONTORNO,'#2b7fc4',{ang:-.7,junta:6,g:8.5,a:.86,base:.72,linea:{g:3}})
 m.cera('M 534 206 Q 470 226 396 222 Q 300 218 214 222 Q 168 222 128 218 Q 150 250 186 266 Q 262 292 392 286 Q 508 270 534 206 Z','#f4fbff',{ang:.1,junta:5,g:7,a:.92,base:.85,tapa:true})
 m.linea('M 534 206 Q 470 226 396 222 Q 300 218 214 222 Q 168 222 128 218',{g:1.8})
 for(const x of [250,292,334,376,418])m.linea(`M ${x} ${232} Q ${x+5} 256 ${x-6} ${278}`,{g:1.4,a:.55})
 m.forma('M 330 206 Q 300 214 262 250 Q 250 266 270 266 Q 318 262 362 218 Z','#1f69ab',{ang:-.7,junta:5,g:7,linea:{g:2.3}})
 m.linea('M 538 196 Q 512 214 474 204',{g:2.8});m.linea('M 474 204 Q 467 199 468 192',{g:2.2})
 m.cera('M 440 176 Q 454 164 470 176 Q 470 192 455 193 Q 441 191 440 176 Z','#ff8f8a',{junta:4,g:5,a:.75,base:.35})
 m.ovalo(OJO[0],OJO[1],29,29,'#ffffff',{linea:{g:2.4},junta:4,g:6,a:.95,base:.9});m.linea('M 430 112 Q 462 90 498 110',{g:3.4})
 for(const [x,y] of [[210,176],[250,152],[300,136],[352,122],[286,176],[340,160],[404,112]])m.ovalo(x,y,5,4,'#8cc8ee',{linea:false,tapa:false})
}
let hoja=null,orden=null
export const dibujo=()=>hoja||=dibujar(pinta,{w:ANCHO,h:ALTO,semilla:28,tiembla:.8})

const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export const TABLAS=5
// Cinco tablas de palé: veta, nudos, clavos y restos de otra pintura.
function madera(E){
 const c=lienzo(ANCHO*E,ALTO*E),x=c.getContext('2d'),az=azarDe(5),h=ALTO/TABLAS;x.scale(E,E)
 for(let i=0;i<TABLAS;i++){const y=i*h,t=['#b98f5f','#a97f52','#c39a69','#b0875a','#bb9365'][i];x.save();x.globalAlpha=1;x.beginPath();x.rect(0,y,ANCHO,h);x.clip();x.fillStyle=t;x.fillRect(0,y,ANCHO,h)
  for(let k=0;k<46;k++){const v=y+az()*h,a=3*az(),f=az()*9,l=az()*ANCHO*.7,u=min(ANCHO,l+90+az()*420);x.strokeStyle=az()<.55?'#6f4d2c':'#e2c08e';x.globalAlpha=.06+.16*az();x.lineWidth=.5+1.5*az();x.beginPath();for(let q=l;q<=u;q+=14)x.lineTo(q,v+a*sin(q*.012+f)+.8*sin(q*.05+f));x.stroke()}
  for(let k=0;k<2;k++){const X=30+az()*(ANCHO-60),Y=y+12+az()*(h-24);for(let r=11;r>1;r-=1.7){x.globalAlpha=.20+.03*(11-r);x.strokeStyle='#5b3b20';x.lineWidth=.9;x.beginPath();x.ellipse(X,Y,r*1.7,r*.72,.1,0,2*PI);x.stroke()}x.globalAlpha=.75;x.fillStyle='#4a2f19';x.beginPath();x.ellipse(X,Y,2.6,1.5,0,0,2*PI);x.fill()}
  // Un resto de pintura vieja, que se pela.
  for(let k=0;k<9;k++){const X=az()*ANCHO,w=20+az()*90,Y=y+(az()<.5?0:h)+(az()-.5)*10;x.globalAlpha=.16+.16*az();x.fillStyle=i%2?'#dfe9e2':'#7fb2a6';x.beginPath();for(let q=0;q<=12;q++){const a=q/12*2*PI,r=.7+.5*az();x.lineTo(X+cos(a)*w*r*.5,Y+sin(a)*6*r)}x.fill()}
  x.globalAlpha=.5;const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#fff2d466');g.addColorStop(.06,'#fff2d400');g.addColorStop(.90,'#3b210c00');g.addColorStop(1,'#3b210ccc');x.fillStyle=g;x.fillRect(0,y,ANCHO,h);x.restore()
  for(const X of [52,ANCHO-52])for(const k of [.30,.70]){x.globalAlpha=1;x.fillStyle='#3d2a1a';x.beginPath();x.arc(X+(az()-.5)*5,y+h*k,2.3,0,2*PI);x.fill();x.globalAlpha=.25;x.fillStyle='#7a3f1c';x.fillRect(X-1,y+h*k,2,9+az()*7)}}
 return c
}
// Se prepara a trozos, para que no se note: madera con el dibujo a tiza, el mismo ya pintado, y el orden en que se pinta.
export function* lienzos(E=2.2){
 const d=dibujo(),liso=madera(E);yield
 const x=liso.getContext('2d'),color=lienzo(liso.width,liso.height),y=color.getContext('2d');y.drawImage(liso,0,0)
 // A tiza: los contornos, y un redondel por cada chapa que falta.
 x.setTransform(1,0,0,1,0,0);for(let i=0;i<2;i++)contornear(x,d,{c:'#fffbee',k:1.45,escala:E});yield
 x.setTransform(E,0,0,E,0,0);const az=azarDe(9);HUECOS.forEach(([a,b],i)=>{x.globalAlpha=1;x.fillStyle='#5b3d23';x.beginPath();x.arc(a,b,17.5,0,2*PI);x.fill();x.globalAlpha=.55;x.fillStyle='#2e1c0e';x.beginPath();x.arc(a-.9,b-1.3,17,PI*.9,PI*1.9);x.arc(a+1.2,b+1.4,16,PI*1.9,PI*.9,true);x.fill();x.globalAlpha=.9;x.strokeStyle='#fbf6e6';x.lineWidth=1.5;x.beginPath();for(let q=0;q<=64;q++){const t=q/60*2*PI+i,r=20+.55*sin(t*3+i)+.35*sin(t*7);x.lineTo(a+cos(t)*r,b+sin(t)*r)}x.stroke();x.globalAlpha=.85;x.fillStyle='#22130a';x.beginPath();x.arc(a,b,2,0,2*PI);x.fill()});yield
 // Ya pintado: una mano de blanco, las ceras y la tinta.
 y.globalAlpha=.80;y.fillStyle='#fbf3df';y.fillRect(0,0,color.width,color.height);y.globalAlpha=1;y.drawImage(pintado(d,E),0,0);yield
 contornear(y,d,{escala:E});y.globalAlpha=.34;y.globalCompositeOperation='multiply';y.drawImage(madera(E),0,0);y.globalCompositeOperation='source-over';y.globalAlpha=1;yield
 // El orden: cada trozo es de la chapa que le cae más cerca, y se pinta en zigzag. R, de quién es; G, cuándo.
 if(orden)return {liso,color,orden}
 const W=ANCHO,H=ALTO,o=lienzo(W,H),z=o.getContext('2d'),I=z.createImageData(W,H),A=.62,ca=cos(A),sa=sin(A),PASO=9
 for(let j=0;j<H;j++){for(let i=0;i<W;i++){const n1=5*sin(i*.21+j*.13)+3*sin(j*.37-i*.05);let m=1e9,k=0;for(let q=0;q<HUECOS.length;q++){const dx=HUECOS[q][0]-i-n1,dy=HUECOS[q][1]-j+n1*.6,v=dx*dx+dy*dy-(q===HUECOS.length-1?-900:0);if(v<m){m=v;k=q}}
   const dx=i-HUECOS[k][0],dy=j-HUECOS[k][1],u=dx*ca+dy*sa,v=dy*ca-dx*sa+3*sin(u*.09),f=floor((v+78)/PASO),t=min(1,max(0,(u+70)/140)),g=min(.96,max(0,(f+(f%2?1-t:t))/17)),p=(j*W+i)*4;I.data[p]=k*9;I.data[p+1]=g*255;I.data[p+2]=0;I.data[p+3]=255}
  if(j%54===53)yield}
 z.putImageData(I,0,0);orden=o
 return {liso,color,orden:o}
}
