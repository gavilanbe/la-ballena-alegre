// La piel de la casa del loco: yeso, mahón, hormigón, óxido y todo lo que se ha ido escribiendo en sus paredes.
// Va en una sola lámina para que la casa entera se dibuje de una vez.
import * as T from 'three'
import {rotulo} from './vivo/letras.js'
const {PI,sin,cos,min,max,abs,floor,round,hypot}=Math
export const LADO=2048
// Cada trozo de la lámina: x, y, ancho y alto en píxeles; metros de ancho y de alto que cubre.
const trozo=(x,y,w,h,m,mh=m*h/w)=>({x,y,w,h,m,mh})
export const HOJA={
 celo:trozo(0,0,656,586,2.98,2.66),flanco:trozo(656,0,431,586,1.96,2.66),grafiti:trozo(1087,0,906,586,4.12,2.66),
 corteza:trozo(1993,0,55,586,.55,3.2),
 cabo:trozo(0,586,306,586,1.39,2.66),puerta:trozo(306,586,257,586,1.17,2.66),cola:trozo(563,586,231,586,1.05,2.66),bloque:trozo(794,586,669,586,3.04,2.66),gero:trozo(1463,586,585,586,2.66),
 mahon:trozo(0,1172,512,512,2.56),mahon2:trozo(512,1172,512,512,2.56),horm:trozo(1024,1172,512,512,2.56),suelo:trozo(1536,1172,512,512,2.56),
 rotulo:trozo(0,1684,620,190,3.3),nadie:trozo(0,1874,470,174,1.7),hola:trozo(620,1684,250,190,1.25),cara:trozo(470,1874,174,174,.9),grieta:trozo(644,1874,90,174,.6),suma:trozo(734,1874,136,174,.62),mancha:trozo(870,1684,154,190,.9),garabato:trozo(870,1874,154,174,.85),
 oxido:trozo(1024,1684,256,256,.8),lona:trozo(1280,1684,160,256,.55),cartel:trozo(1440,1684,330,220,.6),tabla:trozo(1770,1684,278,220,1.2),
 manta:trozo(1440,1904,160,144,.8),barro:trozo(1024,1940,256,108,1.2),chapa:trozo(1280,1940,160,108,1),carton:trozo(1600,1904,200,144,.8),goma:trozo(1800,1904,120,144,.5),negro:trozo(1920,1904,64,144,.5,1),sombra:trozo(1984,1904,64,64,1)
}
export function pintarLoco(){
 const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=LADO
 const g=lienzo.getContext('2d');let s=90417
 const az=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),r=(a,b)=>a+(b-a)*az(),elige=a=>a[floor(az()*a.length)]
 g.lineCap=g.lineJoin='round'
 const en=(q,f)=>{g.save();g.beginPath();g.rect(q.x,q.y,q.w,q.h);g.clip();g.translate(q.x,q.y);f(q.w,q.h,q.w/q.m);g.restore()}
 const llena=(c,x,y,w,h,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,w,h);g.globalAlpha=1}
 // Un borrón redondo: la humedad, la mugre y el sol se reparten a base de esto.
 function borron(x,y,a,b,c,alfa){g.save();g.translate(x,y);g.scale(a,b);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c);q.addColorStop(.55,c+'90');q.addColorStop(1,c+'00');g.globalAlpha=alfa;g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()}
 const borrones=(w,h,n,colores,a,b,alfa)=>{for(let i=0;i<n;i++)borron(r(0,w),r(0,h),r(a,b),r(a,b)*r(.5,1.1),elige(colores),alfa*r(.4,1))}
 // Un corro irregular, para los desconchones y las manchas.
 function corro(x,y,a,b,n=17,k=.34){const f=[az()*9,az()*9,az()*9];g.beginPath();for(let i=0;i<=n;i++){const t=i%n/n*2*PI,u=1+k*(.5*sin(t*2+f[0])+.4*sin(t*3+f[1])+.35*sin(t*7+f[2]))+(((i%n)*37%11)/11-.5)*k*.5;g.lineTo(x+cos(t)*a*u,y+sin(t)*b*u)}g.closePath()}
 // Motas finas sobre todo lo que haya en el trozo.
 const polvo=(w,h,n,claro,oscuro,a=.3)=>{for(let i=0;i<n;i++){g.globalAlpha=a*r(.3,1);g.fillStyle=az()<.5?claro:oscuro;const t=r(.6,2.2);g.fillRect(r(0,w),r(0,h),t,t*r(.6,1.6))}g.globalAlpha=1}
 const dado=(a,b)=>{const v=sin(a*127.1+b*311.7+41.3)*43758.5453;return v-floor(v)}
 // Aparejo a soga con sus juntas: cada ladrillo con su tono, su canto comido y su sombra debajo.
 function ladrillos(x,y,w,h,{bw=51,bh=11.13,junta=1.7,mortero='#8d7a6a',colores,roto=.1,trama=0,hueco=0}){
  llena(mortero,x,y,w,h)
  for(let f=0,v=y;v<y+h;f++,v+=bh)for(let u=x-(f%2?bw*.5:0),n=0;u<x+w;u+=bw,n++){
   // El tono del borde derecho repite el del izquierdo: la lámina casa consigo misma.
   const col=n%max(1,round(w/bw)),k=dado(f,col),c=colores[floor(k*colores.length)],L=bw-junta,H=bh-junta
   g.globalAlpha=1;g.fillStyle=c;g.fillRect(u,v,L,H)
   g.globalAlpha=.08+.20*dado(col,f+7);g.fillStyle=dado(f+3,col+5)<.5?'#3a1409':'#ffcf9c';g.fillRect(u,v,L,H)
   g.globalAlpha=.34;g.fillStyle='#ffd9b0';g.fillRect(u+1,v,L-2,max(.8,bh*.09));g.fillStyle='#250d07';g.globalAlpha=.42;g.fillRect(u,v+H-max(.9,bh*.12),L,max(.9,bh*.12))
   if(trama){g.globalAlpha=.34;g.fillStyle='#2f1208';for(let j=1;j<trama;j++)g.fillRect(u+1,v+H*j/trama-.6,L-2,1.5);g.globalAlpha=.24;g.fillStyle='#f7c49c';for(let j=1;j<trama;j++)g.fillRect(u+1,v+H*j/trama+.9,L-2,1)}
   if(k<roto){g.globalAlpha=.75;g.fillStyle=mortero;const m=k*60%1;g.beginPath();g.moveTo(u+(m<.5?0:L),v);g.lineTo(u+(m<.5?L*.24:L*.77),v);g.lineTo(u+(m<.5?0:L),v+H);g.fill()}
   if(hueco&&k>1-hueco){g.globalAlpha=.9;g.fillStyle='#1d120d';g.fillRect(u+L*.16,v+H*.22,L*.6,H*.5)}
  }
  g.globalAlpha=1
 }
 const MAHON=['#b85f34','#c0683a','#ad5630','#c57344','#a8522f','#bb643a','#a04c2c','#cb7a4c'],GERO=['#b0714d','#a86845','#bb7c56','#9f603f','#b57550']
 const lagrimas=(w,n,y0,l0,l1,c,a,g0=2,g1=9)=>{for(let i=0;i<n;i++){const x=r(0,w),L=r(l0,l1),t=r(g0,g1),q=g.createLinearGradient(0,y0,0,y0+L);q.addColorStop(0,c);q.addColorStop(.3,c+'b0');q.addColorStop(1,c+'00');g.globalAlpha=a*r(.35,1);g.fillStyle=q;g.beginPath();g.moveTo(x-t*.5,y0);g.lineTo(x+t*.5,y0);g.lineTo(x+t*r(.1,.4),y0+L);g.lineTo(x-t*r(.05,.3),y0+L);g.fill()}g.globalAlpha=1}
 function raja(x,y,L,a,ancho=1.6,c='#3d352c'){const p=[[x,y]];for(let i=0;i<L;i+=9){a+=r(-.5,.5);a=a*.93+(PI/2)*.07;x+=cos(a)*9;y+=sin(a)*9;p.push([x,y])}
  for(const [dx,col,al,k] of [[1.4,'#fff6e4',.4,1],[0,c,.82,1]]){g.globalAlpha=al;g.strokeStyle=col;for(let i=1;i<p.length;i++){g.lineWidth=ancho*(1.15-i/p.length)*k;g.beginPath();g.moveTo(p[i-1][0]+dx,p[i-1][1]);g.lineTo(p[i][0]+dx,p[i][1]);g.stroke()}}g.globalAlpha=1;return p}
 // El yeso salta a capas: primero asoma el enfoscado gris y, en medio, el ladrillo.
 function desconchon(x,y,a,b,fondo=true){
  const t=s;g.globalAlpha=.55;corro(x+1.8,y+2.4,a*1.045,b*1.045);g.fillStyle='#fffaf0';g.fill();s=t
  g.globalAlpha=1;corro(x,y,a,b);g.save();g.clip();llena('#978b7b',x-a*2,y-b*2,a*4,b*4);for(let i=0;i<9;i++)borron(x+r(-a,a),y+r(-b,b),a*.5,b*.5,elige(['#6f6558','#b3a793','#857867']),.7)
  if(fondo){g.save();corro(x+a*.06,y+b*.04,a*.7,b*.68,15,.42);g.clip();ladrillos(x-a*1.6,y-b*1.6,a*3.2,b*3.2,{bw:52,bh:15,junta:2.4,mortero:'#7b6e60',colores:GERO,trama:0});g.restore();const u=s;g.globalAlpha=.5;g.lineWidth=2;g.strokeStyle='#3e342a';g.stroke();s=u}
  g.restore();const u=s;s=t;corro(x,y,a,b);s=u;g.save();g.clip();s=t;g.translate(1.6,2.6);corro(x,y,a,b);s=u;g.globalAlpha=.62;g.lineWidth=5;g.strokeStyle='#2c241b';g.stroke();g.restore();g.globalAlpha=1
 }
 function yeso(w,h,{base='#d8d2c2',mugre=1,bajo=1,chorros=16,rajas=2}={}){
  llena(base,0,0,w,h);borrones(w,h,34,['#f1ecdf','#c5bca8','#e6dfcf','#b9b09c'],w*.06,w*.24,.42)
  // Las pasadas de la llana, que se notan a contraluz.
  g.lineWidth=1.1;for(let i=0;i<w/9;i++){g.globalAlpha=r(.05,.17);g.strokeStyle=az()<.5?'#fffdf4':'#8f8672';const x=r(0,w),y=r(0,h),q=r(20,70);g.beginPath();g.arc(x,y,q,r(0,3),r(3,4.2));g.stroke()}
  const tapa=g.createLinearGradient(0,0,0,h*.2);tapa.addColorStop(0,'#4b443bb0');tapa.addColorStop(.35,'#6b63554a');tapa.addColorStop(1,'#6b635500');g.fillStyle=tapa;g.fillRect(0,0,w,h*.2)
  lagrimas(w,chorros,0,40,h*.62,'#4d463b',.42*mugre,3,13);lagrimas(w,chorros*.4,0,60,h*.8,'#8a5e39',.3*mugre,2,7)
  // La humedad del suelo sube a lengüetazos.
  for(let i=0;i<w/11;i++){const x=i*11+r(-6,6),k=r(20,95)*bajo*(1+.6*sin(x*.021+w));borron(x,h,r(18,34),k,elige(['#7c7159','#675f4c','#8f8265','#6a6f4c']),.55)}
  llena('#5b5140',0,h-7,w,7,.5);for(let i=0;i<rajas;i++)raja(r(w*.1,w*.9),r(0,h*.3),r(120,h*.8),r(1,2.1))
  polvo(w,h,w*2.6,'#fffaf0','#574f42',.34)
 }
 // ── Lo pintado a mano: sale de la letra de cuaderno, pero con un bote en la mano ──
 function letra(texto,x,y,k,{baila=1,inclina=0,capas,giro=0,centro=true}){
  const L=[];rotulo({linea(t){L.push(...t)}},texto,{x:0,y:0,k,baila,centro})
  g.save();g.translate(x,y);g.rotate(giro)
  for(const [c,ancho,dx=0,dy=0,a=1] of capas){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=ancho;for(const {z,p} of L){g.beginPath();p.forEach(([u,v],i)=>i?g.lineTo(u+dx+v*inclina,v+dy):g.moveTo(u+dx+v*inclina,v+dy));if(z)g.closePath();g.stroke()}}
  g.restore();g.globalAlpha=1;return L
 }
 const goteo=(x,y,L,c,a)=>{g.globalAlpha=.85;g.strokeStyle=c;g.lineWidth=a;g.beginPath();g.moveTo(x,y);g.lineTo(x+r(-1,1),y+L);g.stroke();g.beginPath();g.arc(x,y+L,a*.8,0,7);g.fillStyle=c;g.fill();g.globalAlpha=1}
 // El velo del aerosol alrededor de lo pintado.
 const velo=(x,y,a,b,c)=>borron(x,y,a,b,c,.22)

 // El paño de la celosía: casi limpio, con la firma en rojo hueca y el garabato que se escapa por arriba.
 en(HOJA.celo,(w,h)=>{yeso(w,h,{base:'#dfdacd',chorros:19,rajas:3})
  desconchon(74,h-66,46,54);desconchon(w-60,h*.63,26,37,false);desconchon(w*.36,h-24,58,19)
  velo(w*.46,h*.8,95,42,'#c93a2c');letra('uapo',w*.47,h*.84,4.9,{baila:3.2,inclina:-.28,giro:-.14,capas:[['#c4362a',10],['#e2ddd0',4.4]]})
  g.strokeStyle='#c4362a';g.lineWidth=5;g.beginPath();g.moveTo(w*.33,h*.875);g.quadraticCurveTo(w*.5,h*.90,w*.66,h*.80);g.lineTo(w*.60,h*.80);g.stroke()
  for(let i=0;i<7;i++){const a=-2.5+i*.33,q=r(20,37);g.lineWidth=5.5;g.beginPath();g.moveTo(w*.29,h*.70);g.quadraticCurveTo(w*.29+cos(a+.3)*q*.6,h*.70+sin(a+.3)*q*.6,w*.29+cos(a)*q,h*.70+sin(a)*q);g.stroke()}
  goteo(w*.40,h*.86,38,'#c4362a',2.4);goteo(w*.55,h*.83,24,'#c4362a',2)
 })
 // El quiebro: ahí ha firmado todo el camping, uno encima de otro.
 en(HOJA.flanco,(w,h)=>{yeso(w,h,{base:'#cfc9bd',mugre:1.3,chorros:15})
  desconchon(w*.82,h*.9,34,38);llena('#8b857d',0,h*.575,w,h*.36,.16)
  const T=['PAU','ONA y ROC','2004','LAIA','nil estuvo aqui','EDU','JAN','y yo','IRIS','BCN','¡ Leo !','04','tonto','Ada','KIKO','BRUNA'],C=['#b03036','#2e4f9e','#26252b','#5d3f8f','#1d1c22','#a63b2c','#2f6b57']
  for(let i=0;i<40;i++){const k=r(1,3.1);letra(T[i%T.length],r(.12,.88)*w,h*(.60+.35*az()),k,{baila:r(1,3),inclina:r(-.3,.1),giro:r(-.24,.2),capas:[[elige(C),r(1.6,2.1)+k*.95,0,0,r(.5,.95)]]})}
  for(let i=0;i<9;i++){g.globalAlpha=.6;g.strokeStyle=elige(C);g.lineWidth=r(2,5);g.beginPath();let x=r(10,w-10),y=h*r(.62,.93);g.moveTo(x,y);for(let j=0;j<5;j++)g.quadraticCurveTo(x+r(-30,30),y+r(-24,24),x=x+r(-20,26),y=y+r(-15,15));g.stroke()}g.globalAlpha=1
  llena('#d6d0c4',w*.05,h*.9,w*.5,h*.06,.35)
 })
 // El paño grande: la firmita roja y la pieza azul, blanca y negra que se ve desde el camino.
 en(HOJA.grafiti,(w,h)=>{yeso(w,h,{base:'#d5d0c4',mugre:1.1,chorros:24,rajas:3})
  desconchon(w*.93,h*.86,38,50);desconchon(w*.06,h*.95,50,26);desconchon(w*.72,h*.955,60,17,false)
  velo(w*.2,h*.70,58,26,'#b72f3a');letra('som',w*.2,h*.735,3,{baila:2.5,inclina:-.2,capas:[['#b72f3a',9.5],['#e8c6be',2.2]]})
  letra('ROCO',w*.13,h*.90,2.2,{baila:2,inclina:.2,giro:.05,capas:[['#25406e',5]]});letra('00',w*.25,h*.92,1.6,{capas:[['#25406e',4]]})
  const X=w*.60,Y=h*.86,capas=[['#17181f',58,13,10],['#17181f',52],['#e9edf0',40],['#3b74a8',29],['#6fa6cf',17,-3,-5],['#a9cfe4',5,-7,-9,.9]]
  velo(X,Y-60,235,100,'#4a83b4')
  // Las flechas y las púas, detrás de las letras.
  for(const [x0,y0,x1,y1,q] of [[-205,-40,-262,-98,1],[190,-30,262,-104,1],[205,-16,268,22,.8],[-190,-10,-256,6,.8],[-20,-130,18,-172,.8]]){for(const [c,a,dx,dy] of [['#17181f',34*q,8,6],['#17181f',31*q,0,0],['#e9edf0',19*q,0,0],['#3b74a8',9*q,0,0]]){g.strokeStyle=c;g.lineWidth=a;g.lineJoin='miter';g.beginPath();g.moveTo(X+x0+dx,Y+y0+dy);g.lineTo(X+x1+dx,Y+y1+dy);const n=Math.atan2(y1-y0,x1-x0);g.moveTo(X+x1+dx+cos(n+2.5)*38*q,Y+y1+dy+sin(n+2.5)*38*q);g.lineTo(X+x1+dx,Y+y1+dy);g.lineTo(X+x1+dx+cos(n-2.5)*38*q,Y+y1+dy+sin(n-2.5)*38*q);g.stroke()}}g.lineJoin='round'
  letra('SOL',X,Y,8.3,{baila:4,inclina:-.16,giro:-.035,capas})
  for(const [x,y,q] of [[-150,-92,8],[-56,-20,6],[62,-104,7],[148,-26,9],[176,-48,5]]){g.fillStyle='#f6fbff';g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,t=i%2?q*.3:q;g.lineTo(X+x+cos(a)*t,Y+y+sin(a)*t)}g.fill()}
  for(let i=0;i<9;i++)goteo(X+r(-190,190),Y+r(-6,8),r(8,44),elige(['#17181f','#3b74a8']),r(1.5,3))
  letra('pa ti, Berta',X+130,Y+38,1.15,{baila:1,capas:[['#17181f',2.6]]})
 })
 en(HOJA.cabo,(w,h)=>{yeso(w,h,{base:'#cdc7b8',mugre:1.4,chorros:12});desconchon(w*.3,h*.88,54,66);desconchon(w*.8,h*.68,24,30,false)
  const p='KRAS';for(let i=0;i<4;i++)letra(p[i],w*.66+r(-5,5),h*(.60+i*.105),3,{baila:0,inclina:-.12,giro:r(-.12,.12),capas:[['#1d1c21',8.5]]});goteo(w*.6,h*.9,30,'#1d1c21',2.4)})
 en(HOJA.cola,(w,h)=>{yeso(w,h,{base:'#c6bfae',mugre:1.5,chorros:11});desconchon(w*.55,h*.55,70,52);desconchon(w*.2,h*.9,40,44);letra('¿?',w*.35,h*.32,3,{capas:[['#33322f',5]]})})
 // La entrada: dintel de yeso, marco granate y, al lado, el paño de cemento con el que la dejaron ciega.
 en(HOJA.puerta,(w,h)=>{yeso(w,h,{base:'#cbc5b6',mugre:1.2,chorros:8});const y=h*.16
  llena('#8f897d',w*.45,y,w*.55,h);borronesEn(w*.45,y,w*.55,h-y,20,['#a9a395','#77715f','#9a9486'],20,60,.5);for(let i=0;i<20;i++){g.globalAlpha=.24;g.strokeStyle=az()<.5?'#c3bdae':'#5f594d';g.lineWidth=r(1,3);g.beginPath();g.arc(w*r(.5,.95),r(y,h),r(10,50),r(0,4),r(4,6));g.stroke()}g.globalAlpha=1
  // La hoja, blanca de esmalte viejo, con la marca de mil patadas.
  llena('#cdd0c8',w*.10,y+5,w*.33,h);borronesEn(w*.10,y,w*.33,h-y,12,['#e6e8df','#aab0a6','#d9dcd2'],12,40,.55);lagrimasEn(w*.1,y+5,w*.33,9,20,160,'#7d6a4a',.4);for(let i=0;i<8;i++)borron(w*r(.14,.4),h*r(.86,.99),r(6,15),r(8,24),'#3b352c',.5)
  llena('#aeb2aa',w*.13,y+22,w*.27,h*.34,.55);llena('#e9ebe4',w*.13,y+22,w*.27,2,.8);llena('#8d918a',w*.13,y+22+h*.34,w*.27,2.5,.8)
  llena('#4e1f1c',0,y-6,w*.45,11);llena('#5e2622',w*.03,y-4,w*.07,h);llena('#8a4038',w*.03,y-4,2,h,.8);llena('#3a1512',w*.43,y,4,h)
  letra('cerrado',w*.72,h*.295,1.5,{giro:-.06,capas:[['#e6e0d2',3.4,0,0,.85]]});letra('por algo',w*.72,h*.35,1.5,{giro:-.05,capas:[['#e6e0d2',3.2,0,0,.85]]})
  desconchon(w*.86,h*.95,34,28,false)})
 function borronesEn(x,y,w,h,...a){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);borrones(w,h,...a);g.restore()}
 function lagrimasEn(x,y,w,n,a,b,c,k){g.save();g.translate(x,0);lagrimas(w,n,y,a,b,c,k,2,6);g.restore()}
 // El rincón de la izquierda, que nunca llegó a enyesarse: bloque pardo, llagas anchas y el parche de mahón.
 en(HOJA.bloque,(w,h)=>{ladrillos(0,0,w,h,{bw:62,bh:26.6,junta:5.6,mortero:'#6d6459',colores:['#7b6450','#836a55','#735c49','#8a7059','#6e5846'],roto:.12,hueco:.05})
  borrones(w,h,30,['#4a4138','#8e7d69','#5c5146','#9b8a74'],30,110,.5);ladrillosEn(w*.27,h*.235,w*.155,h*.46);llena('#7a746a',0,0,w,h*.135);borronesEn(0,0,w,h*.135,14,['#98917f','#5a544b'],20,60,.6);llena('#2d2823',0,h*.135,w,4,.65)
  lagrimas(w,16,h*.135,40,h*.6,'#2f2a24',.5,4,14);for(let i=0;i<40;i++)borron(r(0,w),h,r(14,30),r(16,60),'#4f4a37',.5);polvo(w,h,1500,'#c3b39c','#2b251f',.36)})
 function ladrillosEn(x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();ladrillos(x,y,w,h,{bw:52,bh:12,junta:2,mortero:'#98806a',colores:['#b9704a','#c17a52','#ae6541']});g.restore();g.lineWidth=3;g.strokeStyle='#5f5447';g.globalAlpha=.6;g.strokeRect(x,y,w,h);g.globalAlpha=1}
 // Gero: el ladrillo grande de las paredes que nadie iba a ver, con la rebaba del mortero colgando.
 en(HOJA.gero,(w,h)=>{const bw=w/10,bh=h/26;ladrillos(0,0,w,h,{bw:bw,bh:bh,junta:4,mortero:'#9a8f81',colores:GERO,roto:.07,trama:4,hueco:.02})
  for(let f=0;f<26;f++)for(let i=0;i<13;i++){const x=r(0,w),y=(f+1)*bh-3;g.globalAlpha=.8;g.fillStyle=elige(['#a99e90','#8f8476','#b7ac9c']);g.beginPath();g.ellipse(x,y,r(5,20),r(1.6,4.6),0,0,7);g.fill()}g.globalAlpha=1
  borrones(w,h,22,['#5e4030','#d0a07e','#77543f'],30,100,.32);polvo(w,h,1500,'#e6cbb0','#3a2317',.3)})
 for(const [q,viejo] of [[HOJA.mahon,0],[HOJA.mahon2,1]])en(q,(w,h)=>{
  ladrillos(0,0,w,h,{bw:51.2,bh:w/46,junta:1.8,mortero:viejo?'#8d705c':'#a3826a',colores:viejo?['#a65432','#ae5c38','#9b4c2d','#b4653f','#93482b']:MAHON,roto:viejo?.13:.06})
  borrones(w,h,18,viejo?['#5c2817','#7a3a22','#d08358']:['#d97b47','#8f4125','#c86a3c'],30,120,.3)
  // El salitre que sale por las juntas y los churretes de arriba.
  if(viejo)for(let i=0;i<16;i++)borron(r(0,w),r(h*.1,h),r(12,44),r(6,26),'#e8d9c5',.34)
  lagrimas(w,viejo?18:9,0,30,h*.7,'#331811',viejo?.42:.26,3,12);polvo(w,h,1300,'#f3c59d','#3b170c',.28)})
 // Hormigón encofrado a tabla: vetas, burbujas y el óxido de los hierros que se quedaron cerca.
 en(HOJA.horm,(w,h)=>{llena('#9a9486',0,0,w,h);borrones(w,h,36,['#b3ad9d','#7e786b','#a59f90','#8b8577'],30,130,.5)
  for(let i=0;i<9;i++){const x=i*w/9;llena('#5f594e',x,0,1.6,h,.5);llena('#c6c0b0',x+2,0,1.4,h,.45);llena(az()<.5?'#aaa494':'#857f71',x,0,w/9,h,r(.05,.26));for(let j=0;j<9;j++){g.globalAlpha=.13;g.strokeStyle='#4f493f';g.lineWidth=1;const u=x+r(2,w/9);g.beginPath();g.moveTo(u,0);g.bezierCurveTo(u+r(-6,6),h*.3,u+r(-6,6),h*.6,u,h);g.stroke()}}g.globalAlpha=1
  for(let i=0;i<260;i++){g.globalAlpha=r(.2,.6);g.fillStyle='#4a453b';g.beginPath();g.arc(r(0,w),r(0,h),r(.6,2.2),0,7);g.fill()}g.globalAlpha=1
  lagrimas(w,17,0,60,h,'#474136',.32,3,16);for(let i=0;i<5;i++)borron(r(0,w),r(0,h),r(5,12),r(20,60),'#9a5a30',.5);for(let i=0;i<4;i++)raja(r(0,w),r(0,h*.5),r(60,220),r(.4,2.6),1.4);polvo(w,h,2200,'#d9d3c2','#3f3a31',.3)})
 // Tierra pisada con cascote, cristalitos y agujas de pino.
 en(HOJA.suelo,(w,h)=>{llena('#84705a',0,0,w,h);borrones(w,h,40,['#9b866c','#6b5946','#a6917a','#776450'],24,120,.5);polvo(w,h,4200,'#c9b496','#3d3126',.5)
  for(let i=0;i<150;i++){const x=r(0,w),y=r(0,h),t=r(2,8);g.save();g.translate(x,y);g.rotate(r(0,6));g.globalAlpha=.55;g.fillStyle='#2b2118';g.fillRect(-t*.5+1.4,-t*.35+1.8,t,t*.7);g.globalAlpha=1;g.fillStyle=elige(['#b0684a','#a89f8f','#8f877a','#bb7a58','#cfc6b4','#6e675c']);g.fillRect(-t*.5,-t*.35,t,t*.7);g.restore()}
  g.lineWidth=1.1;for(let i=0;i<150;i++){const x=r(0,w),y=r(0,h),a=r(0,6);g.globalAlpha=.7;g.strokeStyle=elige(['#a57340','#8b5a30','#c08c52']);g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*r(9,20),y+sin(a)*r(9,20));g.stroke()}g.globalAlpha=1})
 // ── Calcomanías: lo que va suelto encima de otra pared, con su transparencia ──
 g.clearRect(0,1684,1024,364)
 // Lo que escribieron los críos junto a la verja, con brocha gorda y sin escalera.
 en(HOJA.rotulo,(w,h)=>{const C=[['#efe9d9',15],['#fffdf4',5,-2,-3,.55]];letra('LA CASA',w*.33,h*.44,4,{baila:3.4,giro:-.03,capas:C});letra('DEL LOCO',w*.40,h*.90,4,{baila:3.6,giro:.015,capas:C})
  g.strokeStyle='#efe9d9';g.lineWidth=15;g.beginPath();g.moveTo(w*.76,h*.66);g.lineTo(w*.955,h*.63);g.moveTo(w*.88,h*.44);g.lineTo(w*.96,h*.63);g.lineTo(w*.90,h*.83);g.stroke()
  for(let i=0;i<10;i++)goteo(w*r(.08,.72),h*r(.42,.86),r(8,24),'#efe9d9',r(2,3.6));letra('mentira',w*.86,h*.28,1.25,{giro:-.12,capas:[['#b23a30',3.6]]})})
 en(HOJA.nadie,(w,h)=>{const C=[['#e9e6dc',4.4,0,0,.92],['#ffffff',1.6,1,-1,.6]];letra('aquí no vive',w*.5,h*.36,2.5,{baila:2.2,giro:-.03,capas:C});letra('NADIE',w*.44,h*.80,3.2,{baila:2,giro:.02,capas:C});letra('gracias',w*.83,h*.82,1.3,{giro:-.08,capas:C})})
 en(HOJA.hola,(w,h)=>{letra('HOLA',w*.5,h*.72,4,{baila:3,giro:-.05,capas:[['#d9d4c6',17],['#f7f3e8',6,-2,-3,.5]]});for(let i=0;i<6;i++)goteo(w*r(.14,.86),h*r(.62,.72),r(10,40),'#d9d4c6',r(2,4))})
 en(HOJA.cara,(w,h)=>{g.strokeStyle='#c9382d';g.lineWidth=9;g.beginPath();g.arc(w/2,h/2,w*.40,.3,6.35);g.stroke();for(const u of [-1,1]){g.fillStyle='#c9382d';g.beginPath();g.ellipse(w/2+u*25,h*.40,8,13,0,0,7);g.fill();goteo(w/2+u*25,h*.46,r(14,40),'#c9382d',3)}g.beginPath();g.arc(w/2,h*.52,w*.23,.35,2.8);g.stroke()})
 en(HOJA.suma,(w,h)=>{const C=[['#e3e0d6',3.6,0,0,.9]];letra('2  2',w*.5,h*.34,2,{capas:C});letra('5',w*.66,h*.68,2.2,{capas:C});letra('casi',w*.42,h*.93,1.05,{giro:-.1,capas:C});g.strokeStyle='#e3e0d6';g.lineWidth=3.6;g.beginPath();for(const [a,b,c,d] of [[.42,.25,.58,.25],[.5,.17,.5,.33],[.26,.54,.44,.54],[.26,.62,.44,.62]]){g.moveTo(w*a,h*b);g.lineTo(w*c,h*d)}g.stroke()})
 en(HOJA.grieta,(w,h)=>{let x=w*.5;const p=[[x,0]];for(let y=0;y<h;y+=6){x+=r(-5,5)+(az()<.14?r(-9,9):0);x=max(10,min(w-10,x));p.push([x,y])}for(const [c,k,d] of [['#f3d0b0',2.2,1.6],['#1b110c',4.4,0]]){g.strokeStyle=c;for(let i=1;i<p.length;i++){g.lineWidth=k*(.35+.9*sin(i/p.length*PI))*r(.6,1.2);g.beginPath();g.moveTo(p[i-1][0]+d,p[i-1][1]);g.lineTo(p[i][0]+d,p[i][1]);g.stroke()}}})
 en(HOJA.mancha,(w,h)=>{for(let i=0;i<60;i++){const u=.5+(az()-.5)*(az()+.12)*.8,x=w*u,t=r(5,26),L=h*r(.25,.98)*(1-abs(u-.5)*1.1),q=g.createLinearGradient(x-t/2,0,x+t/2,0);q.addColorStop(0,'#2a231b00');q.addColorStop(.5,'#2a231b');q.addColorStop(1,'#2a231b00');g.fillStyle=q;for(let k=0;k<7;k++){g.globalAlpha=.020*(1-k/7)+.006;g.fillRect(x-t/2,0,t,L*(k+1)/7)}}g.globalAlpha=1})
 // El garabato negro que se ve desde el camino por el hueco grande de arriba.
 en(HOJA.garabato,(w,h)=>{g.strokeStyle='#1a1512';for(const [a,...p] of [[13,.12,.16,.42,.52,.34,.92],[13,.60,.10,.40,.50,.62,.90],[10,.20,.62,.50,.40,.92,.30],[9,.66,.52,.95,.60,.84,.92],[7,.06,.90,.30,.76,.55,.96]]){g.lineWidth=a;g.beginPath();g.moveTo(w*p[0],h*p[1]);g.quadraticCurveTo(w*p[2],h*p[3],w*p[4],h*p[5]);g.stroke()}})
 // Corteza de pino: placas pardas entre grietas casi negras.
 en(HOJA.corteza,(w,h)=>{llena('#7d5842',0,0,w,h);borrones(w,h,70,['#8f684f','#6e4c39','#9a745a','#775340'],8,34,.6);for(let i=0;i<60;i++){let x=r(0,w),y=r(-20,h);g.globalAlpha=.85;g.strokeStyle='#3d281d';g.lineWidth=r(.8,2);g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=r(-7,7);y+=r(8,17);g.lineTo(x,y)}g.stroke();g.globalAlpha=.4;g.strokeStyle='#b98f72';g.lineWidth=.8;g.translate(1.6,.4);g.stroke();g.translate(-1.6,-.4)}g.globalAlpha=1;polvo(w,h,700,'#c9a080','#2a1a12',.35)})
 // ── Pellejos sueltos ──
 en(HOJA.oxido,(w,h)=>{llena('#7a4527',0,0,w,h);borrones(w,h,60,['#9d5a2c','#5a2f1c','#b0692f','#43231a','#8b4b26'],12,60,.6);polvo(w,h,1500,'#c98343','#2b150e',.6)
  // Lo que queda de la pintura verde, saltada a escamas.
  for(let i=0;i<22;i++){const x=r(0,w),y=r(0,h),a=r(10,38),b=r(8,30),t=s;g.globalAlpha=.8;corro(x+1.4,y+1.8,a,b,15,.5);g.fillStyle='#2a1610';g.fill();s=t;g.globalAlpha=1;corro(x,y,a,b,15,.5);g.fillStyle=elige(['#4c6458','#566f61','#445a50','#5f7768']);g.fill();g.globalAlpha=.4;g.lineWidth=1.2;g.strokeStyle='#a9bdaa';g.stroke()}g.globalAlpha=1;polvo(w,h,500,'#8fa695','#25160f',.5)})
 en(HOJA.lona,(w,h)=>{const C=['#d8c9a4','#4f7f86','#d8c9a4','#c0693f','#d8c9a4','#4f7f86','#d8c9a4','#c0693f'];C.forEach((c,i)=>llena(c,i*w/8,0,w/8+1,h));borrones(w,h,26,['#8b7a58','#efe5c8','#6b5e45'],14,50,.36);g.globalAlpha=.16;for(let y=0;y<h;y+=2.4){g.fillStyle='#3a3124';g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=2.4)g.fillRect(x,0,1,h);g.globalAlpha=1;borron(w*.4,h*.7,26,18,'#4a3d29',.7)})
 // La chapa de la verja. Lo de abajo no lo puso el dueño.
 en(HOJA.cartel,(w,h)=>{llena('#d9d3bf',0,0,w,h);borrones(w,h,20,['#efe9d6','#b9b096','#c9c0a6'],20,80,.5);g.strokeStyle='#a5281f';g.lineWidth=9;g.strokeRect(11,11,w-22,h-22);letra('PROHIBIDO',w/2,h*.37,2.42,{baila:.5,capas:[['#a5281f',7.4]]});letra('EL PASO',w/2,h*.66,2.3,{baila:.5,capas:[['#a5281f',7.4]]})
  letra('a los cobardes',w*.53,h*.86,1.35,{baila:2,giro:-.03,capas:[['#23242b',3.2]]});for(const [x,y] of [[22,22],[w-22,22],[22,h-22],[w-22,h-22]]){borron(x,y+14,9,26,'#8a4a22',.8);g.fillStyle='#2b1a12';g.beginPath();g.arc(x,y,4.6,0,7);g.fill()}
  for(let i=0;i<9;i++){corro(r(0,w),elige([r(0,14),r(h-14,h)]),r(5,20),r(4,11));g.fillStyle='#7b4526';g.fill()}lagrimas(w,10,0,30,h,'#7d4a26',.4,2,7);polvo(w,h,700,'#fffbe9','#5b3a22',.4)})
 en(HOJA.tabla,(w,h)=>{for(let i=0;i<5;i++){const y=i*h/5;llena(elige(['#96714b','#8a6643','#a37d55','#7e5c3c']),0,y,w,h/5);for(let j=0;j<16;j++){g.globalAlpha=.24;g.strokeStyle=az()<.6?'#4b321c':'#c9a06f';g.lineWidth=r(.8,2);const v=y+r(2,h/5);g.beginPath();g.moveTo(0,v);g.bezierCurveTo(w*.3,v+r(-5,5),w*.6,v+r(-5,5),w,v+r(-3,3));g.stroke()}g.globalAlpha=1;llena('#2c1c10',0,y,w,2.4,.8);if(az()<.8)borron(r(20,w-20),y+h/10,8,5,'#3d2614',.9)}borrones(w,h,12,['#5d4a35','#b59a77'],20,70,.3)})
 en(HOJA.manta,(w,h)=>{llena('#6f3b3a',0,0,w,h);for(let i=0;i<8;i++){llena('#2f3f4e',i*w/8,0,w/16,h,.6);llena('#2f3f4e',0,i*h/8,w,h/16,.6);llena('#d8c08e',i*w/8+w/22,0,2,h,.7);llena('#d8c08e',0,i*h/8+h/22,w,2,.7)}borrones(w,h,14,['#3b2a24','#a5786a'],14,44,.4);polvo(w,h,900,'#d9b9a4','#241512',.4)})
 en(HOJA.barro,(w,h)=>{llena('#a8674a',0,0,w,h);borrones(w,h,30,['#c08160','#7f4a33','#95573d','#cf9673'],10,44,.55);polvo(w,h,900,'#e2b492','#4a2718',.5)})
 en(HOJA.chapa,(w,h)=>{llena('#b9bcb6',0,0,w,h);borrones(w,h,18,['#d6d8d2','#8f938d','#a7753f'],10,40,.5);for(let i=0;i<70;i++){g.globalAlpha=.3;g.strokeStyle='#eef0ea';g.lineWidth=1;g.beginPath();const x=r(0,w),y=r(0,h);g.moveTo(x,y);g.lineTo(x+r(-20,20),y+r(-6,6));g.stroke()}g.globalAlpha=1;polvo(w,h,500,'#ffffff','#6b4a2c',.5)})
 en(HOJA.carton,(w,h)=>{llena('#a5845a',0,0,w,h);borrones(w,h,14,['#bb9a6d','#7f6340'],18,60,.5);g.globalAlpha=.2;for(let x=0;x<w;x+=4){g.fillStyle='#5b4226';g.fillRect(x,0,1.3,h)}g.globalAlpha=1;letra('FRÁGIL',w/2,h*.6,2,{baila:.2,capas:[['#6d3a2a',5]]})})
 en(HOJA.goma,(w,h)=>{llena('#2f2f30',0,0,w,h);borrones(w,h,12,['#4a4a49','#1b1b1c','#5c574e'],14,44,.5);polvo(w,h,400,'#8a8578','#0d0d0d',.5)})
 en(HOJA.negro,(w,h)=>{llena('#17130f',0,0,w,h);borrones(w,h,10,['#2b241c','#0d0b09'],14,50,.5)})
 g.clearRect(1984,1904,64,144)
 en(HOJA.sombra,(w,h)=>{const q=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2-2);for(const [a,k] of [[0,.86],[.45,.62],[.75,.22],[1,0]])q.addColorStop(a,`rgba(9,7,6,${k})`);g.fillStyle=q;g.fillRect(0,0,w,h)})
 const map=new T.CanvasTexture(lienzo);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.name='La casa del loco'
 return map
}
// De metros dentro de un trozo (desde su esquina de arriba a la izquierda) a la lámina. Medio píxel de margen contra los vecinos.
export function lamina(q,u,v){const x=q.x+min(q.w-1.2,max(1.2,u/q.m*q.w)),y=q.y+min(q.h-1.2,max(1.2,v/q.mh*q.h));return [x/LADO,1-y/LADO]}
