import {obra,nave,cocheras} from './almacenes.js'
import {lavado} from './lavacoches.js'
import {jonas} from './patio.js'
import {bordeAgua,cierreAgua,puertaAgua,pasoAgua,hamacasAgua} from './recinto.js'
import {rotularCalles,tablillaEn} from './n5.js'
import {pista,campo,grava,calles,inicioTenis,inicioPetanca} from './pistas.js'
import {animacion,mostradorPizza,vistaPizza,recepcion} from './fachada.js'
import {setosEnPlano,contiene} from './lindes.js'
import {cercado} from './perimetro.js'
import {forest,vans,cars,buildings,grounds,shoreline,poolOutline,cabins,lots,roads,places,curving,courts} from './model.js'
import {clamp} from './fisica.js'
function ap(id,title,x,z,eye,target,pics,info){
 places.push({id,title,x,z,eye,target,pics,info,level:2})
}
ap(29,'Parque de levante',587,347,[582.5,342],[585,351],[113,112,117],'La foto 113 muestra los columpios, el brezo y la valla. En la 112 asoma una plataforma junto al tobogán rojo. La vista antigua desde la valla orienta el tobogán verde y el banco. Un campista recuerda una casita. La he unido al rojo como hipótesis. Su cubierta, las ventanas y las distancias son aproximadas.')
ap(30,'WC 6 · Levante',581,313.23,[572.85,318.6],[581,313.23],[119,120,121,122,109,110],'Junto a la torre blanca se distinguen los cuerpos de ladrillo, lavaderos bajo una marquesina y cabinas con azulejos claros. La relación con el bar se deduce de la secuencia de fotos. La distribución interior es una interpretación.')
ap(31,'El tobogán',297.3,437,[298.1,439.8],[295,432],[179,178,97],'La curva del tobogán se reconoce en el vuelo de julio. Se han estimado la altura, la pendiente y los elementos de la escalera.')
ap(32,'La orilla',347,539,[347,534],[347,555],[159,160,91,92,181],'Detrás de los pasos de la valla quedaba un largo arenal hasta la orilla. La playa es móvil. La referencia de la costa se tomó del vuelo de 2004.')
ap(33,'Self-service',281.21,376,[288.82,375.19],[279,375.82],[105,107],'Entrada bajo el rótulo de la calle de los contenedores. Un campista recuerda la línea donde se deslizaba la bandeja. La distribución interior, las mesas y el menú son interpretaciones.')
ap(34,'El espigón',158,551,[158,551],[158,568],[89,90,91,92],'En poniente, las rocas se adentraban en el mar. Desde ellas se veía la línea completa de playa y el borde del camping.')
ap(35,'Bungalós de la piscina',312.85,390.6,[315.39,396.12],[312.85,390.6],[79,106,170],'Esta fila abre hacia el paseo y las piscinas. A espaldas de los chalés, los porches de la otra fila dan al camino de tierra. Un campista recuerda las dos orientaciones. Entra por la puerta verde o siéntate en uno de los bancos.')
ap(36,'Bar de Poniente',245.05,389,[245.05,394.45],[245.05,388.2],[185,186,176],'Desde el parque, sigue los toldos de rayas y entra por la cristalera. En la foto 185 se ven la barra en L, la cafetera y el rótulo TAKE AWAY. Las fotos 176 y 186 muestran las mesas azules frente a las piscinas. La posición es aproximada. El self-service tiene su propia entrada en la calle de los contenedores.')
ap(37,'Recreativos y billar',186.3,190.2,[195.83,189.279],[186.28,189.279],[147,139],'En la foto 147 aparecen juntos las máquinas, los futbolines rojos y el billar. La sala abre ahora hacia el patio. Su ubicación en el ala de poniente es una interpretación.')
ap(38,'Locutorio',191.8,174.77,[193.65,181.01],[190.05,176.27],[138,139],'El folleto de 2004 anuncia Internet. El teléfono figura junto a recepción en el plano mural. La ubicación del local, los puestos y la decoración se han recreado para jugar.')
ap(39,'Patio del supermercado',204.31,190.27,[212.869,194.932],[195.323,187.759],[139,147,148,149,191,1985],'Un porche rodea el jardín y comunica los locales con la puerta trasera del súper. La planta original orienta esta reconstrucción. No se conoce cada reforma hasta el verano de 2005.')
ap(40,'Lavacoches',lavado.x+3.34,lavado.z,[lavado.x+5.88,lavado.z+.14],[lavado.x,lavado.z-.15],[70,69,138],'Desde N5 pasa por delante del súper y del portón de madera. Al fondo de la calle, gira a la derecha junto a los contenedores. Entra entre los dos coches para usar las mangueras.')
ap(41,'Pizzería',mostradorPizza.x-.64,mostradorPizza.z,vistaPizza,[mostradorPizza.x,mostradorPizza.z],[138,1992,140],'Desde la fuente de N5, sigue por el paseo de entrada. Primero verás PIZZAS bajo la visera. Al lado está Animación y después viene la puerta de Recepción. Elige una pizza en la ventanilla.')
ap(42,'Almacenes',141,186,[151.59,193.76],[141.36,186.16],[70,69,151],'Al pasar las plazas del lavacoches, sigue por el ramal de la derecha. Los cinco tramos de cubierta curva marcan la hilera de almacenes. Al otro lado de la calle se llegaba a la zona comercial.')
ap(43,'El edificio de mahones',110.65,184.56,[119.42,194.44],[111.87,185.17],[152,153,151],'Entre las caravanas y la malla verde asoma el piso de ladrillo. Busca la celosía sobre el zócalo blanco y los huecos por los que se ven los pinos. Su uso sigue sin identificar.')
ap(44,'Bungalós del pinar',309,383.7,[306.28,377.91],[309,383.7],[106,128,170],'Al otro lado de la fila que mira a las piscinas, las puertas dan al pinar y a la calle de tierra T38. La dirección del porche procede de un recuerdo. Las posiciones se han estimado sobre el vuelo de julio de 2005.')
ap(45,'Campitel',538,373.5,[542.76,373.025],[538,373.5],[113,118],'En la zona de Levante se han recreado las casitas de tejado bajo con el porche a un lado, tal como aparece en la foto del Campitel. No se conoce el modelo exacto de cada alojamiento.')
import {alojamientos,mundo} from './bungalos.js'
ap(46,'Petanca',...campo(grava.u,grava.v),inicioPetanca,campo(grava.u,4.27),[131,132],'En el claro a la derecha del tenis, al otro lado del camino de la puerta, encontrarás varias pistas. Elige un círculo de lanzamiento. Ajusta la dirección y la fuerza para dejar tus bolas junto al boliche.')
const changes={
 28:{title:'Bungalós Sport',eye:[550.51,93.01],target:[545.74,93.82],info:'Dos hileras junto a las pistas, con el porche de madera elevado, las paredes amarillas y la cubierta de teja del modelo Sport. El número de casitas y la orientación son aproximados.'},
 24:{pics:[176,186,177]},
 7:{x:265.5,eye:[268.47,396.86],target:[268.1,388.37],pics:[183,184,188,177],info:'El restaurante de manteles blancos tenía salida hacia la terraza. Las fotografías del comedor orientan la disposición de sus mesas.'},
 1:{x:233.4,eye:[233.4,179.1],target:[233.4,195],z:191},10:{eye:[570.03,244.4],target:[581,245]},2:{x:recepcion.x+.8,z:recepcion.z+recepcion.puerta},4:{info:'En julio se distinguen caravanas con avances, setos y entradas de grava. Se han interpretado ' + lots.filter(l=>!l.pinar&&!l.lev).length+' contornos en poniente. Los límites bajo los pinos y los vehículos son aproximaciones sin numeración oficial.'},5:{title:'WC 1 · Poniente'},6:{info:'El eje de asfalto cruza el camino que atraviesa el pinar hacia levante. Las copas ocultan parcelas y parte de los cruces en los vuelos aéreos. Sus límites son aproximados.'},7:{eye:[268.7,398.72],target:[269,386]},11:{eye:[577.3,338],target:[578,328],x:578,z:330},12:{eye:[555,50],target:[552,13]},15:{eye:[293,268],target:[293,254],title:'WC 3 · El pinar'},16:{eye:[413,342.9],target:[413,328],title:'WC 4 · Centro'},17:{eye:[467.6,194],target:[468,177],title:'WC 5 · Norte'},18:{title:'Pistas de tenis',eye:inicioTenis,target:campo(8,-6.5),info:'Dos pistas verdes de fondo rojizo, cerradas con malla. Entra por las puertas laterales o acércate a la línea de fondo para entrenar. Al lado, hacia los pinos, está la petanca.'},19:{eye:[184.6,135],target:[188.5,158.3]},21:{info:'Dos hileras de duchas con paredes blancas curvadas quedaban entre setos cerca del mar. Las fotos y el vuelo del 3 de julio sitúan el conjunto. El número de cabinas y la curvatura son estimaciones.'},22:{eye:[225.3,403.9]},23:{eye:[220.95,393.3],target:[215,392.8]},24:{eye:[250,405.6],target:[246,395]},25:{title:'WC 2 · Lavandería'},26:{eye:[299.3,399.1],target:[301,396]},9:{title:'Alojamientos de playa',eye:[401,399],target:[406,390],info:'La calle de las piscinas y el camino del pinar rodean dos filas de bungalós que se dan la espalda. Los modelos y ajuares por posición son aproximados.'}
}
for(let p of places)Object.assign(p,changes[p.id]||{})
places.find(p=>p.id===23).info+=' En la foto 99 se ve el palo del centro de la bola. Un campista recuerda que se bajaba por él y que el tobogán azul era más alto. Las medidas y la pasarela superior son interpretaciones. Junto al tobogán azul, el camino de tierra subía hacia las caravanas según recuerda un campista. La pendiente se ha estimado.'
export const list=[19,1,2,41,20,6,3,40,42,43,39,37,38,27,4,5,25,15,16,17,30,21,23,29,11,7,33,24,36,22,26,8,31,9,35,44,45,10,13,32,34,18,46,12,28,14].map(id=>places[id-1])
export const here=id=>places[id-1]
export function atlas(){
const cv=document.createElement('canvas'),g=cv.getContext('2d')
cv.width=cv.height=2048;g.scale(3.2,3.2);g.translate(0,20);g.lineCap='round';g.lineJoin='round'
const poly=(points,color,w=0)=>{g.beginPath();for(let [x,z] of points)g.lineTo(x,z);if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}}
const dot=(x,z,r,c)=>{g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
const rect=([x,z,w,d,a],c)=>{g.save();g.translate(x,z);g.rotate(a||0);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore()}
rect([320,300,650,650],'#d9d9a6')
poly(grounds,'#e5d7a2')
poly([[0,448],[640,448],[640,610],[0,610]],'#fbe1aa')
for(let [n,color] of [[-2,'#fffada'],[1,'#93dcc6'],[10,'#55c4be'],[34,'#359fbc']])poly([...shoreline.map(([x,z])=>[x,z+n]),[645,533+n],[645,640],[0,640]],color)
for(let i=0;i<94;i++)poly([[i*7,566+Math.sin(i*12.23)*12],[i*7+6,566+Math.sin(i*12.23)*12]],'#9cdbcf',1)
poly([[2,160],[10,230],[2,382],[48,493]],'#63b5aa',10)
for(let [x,z,r] of forest)dot(x,z,r*1.52,x%2>1?'#99bb7d':'#7eaf76')
for(let {bounds:[x,z,X,Z],contorno} of lots){
 if(contorno)poly(contorno,'#cfc594')
 else rect([(x+X)/2,(z+Z)/2,X-x-1,Z-z-1],'#bfbc80')
}
for(let {a,b,w} of setosEnPlano)poly([a,b],'#7e9761',w)
for(let [x,z,a] of vans)rect([x,z,5.6,3.7,a],'#f4eed7')
for(let r of roads)poly(r.p,r.surface==='asfalto'?'#9c9284':r.surface==='dudoso'?'#ecdfba':'#fff4d5',r.w)
poly(curving,'#9c9284')
for(let f of cercado)poly(f,'#357363',.72)
for(let b of [...buildings,...cabins,[248.5,212.5,11,25],[259.1,210.4,10,21],[208.56,207,37.18,14.2,.04],[jonas[0],jonas[1],15.1,11.1,jonas[2]],nave,obra,cocheras,[186.3,190.2,14.2,14.97],[191.8,174.77,12.9,7.86],[215.624,177.655,11.938,7.55],[141,292,24,14,-.11],[241,363,18,7],[293,251,19,15,-.09],[413,324,14,24,.03],[468,174,19,29,-.03],[581,313.23,17,15,.991],[578,330,18,11,-.08],[265.47,388.54,19.1,12.58,-.04],[280.66,381.91,9.98,27.7,-.041],[245.05,389,18.86,7.48]])rect(b,'#ca704f')
for(const b of alojamientos)rect([...mundo(b,0,b.hasta-.49),b.ancho,.99,b.a],'#ffdf96')
rect([animacion.x-1.23,animacion.z,2.46,2.42],'#28575b')
rect([mostradorPizza.x-1.23,mostradorPizza.z+1,2.46,4.32],'#ffe5ae')
rect([lavado.x+3.54,lavado.z-2.74,7.23,15.08],'#91c7c9')
rect([lavado.x,lavado.z-2.74,.58,15.08],'#fffae7')
rect([204.1,190.37,21.34,18.3],'#e8cda2')
rect([204.31,190.27,10.68,9.52],'#739555')
rect([193.4,189.279,1,2.458],'#fff9e0');rect([191.8,178.7,2.44,1],'#fff9e0')
rect([217.92,200.28,2.43,1],'#fff9e0')
rect([285.68,375.38,1.22,2.96,-.041],'#fff9e0');rect([245.05,392.67,3.6,.96],'#fff9e0')
rect(courts[1],'#759971')
rect(pista,'#ae5641')
for(const u of [-8,8]){
 rect([...campo(u,0),11,23.77,pista[4]],'#387960')
 rect([...campo(u,0),12.78,.42,pista[4]],'#fff9e0')
}
for(const u of calles){
 rect([...campo(u,grava.v),grava.w+.33,grava.d+.33,pista[4]],'#804e31')
 rect([...campo(u,grava.v),grava.w-.48,grava.d-.48,pista[4]],'#ffdb87')
}
poly(bordeAgua,'#efcc91')
for(const q of cierreAgua)poly(q,'#357363',.67)
for(const [x,z,a] of hamacasAgua)rect([x,z,.88,2,a],'#fff9e0')
poly(pasoAgua,'#fff7dd',1.8)
dot(puertaAgua.x,puertaAgua.z,2.1,'#fbfff4')
dot(puertaAgua.x,puertaAgua.z,1.39,'#007f75')
for(let [x,z,r] of [[296,421.6,7.16],[309,440.34,2.16]])dot(x,z,r,'#26abbd')
rect([263.25,421.55,25,12.4,-.062],'#26abbd');poly(poolOutline,'#26abbd');rect([242,420.5,6.6,6.75,-.062],'#26abbd')
for(let [x,z] of [[215,387],[587,347]])rect([x,z,8,20],'#e9ac4b')
const photo=new Image()
photo.decoding='async'
function foto(draw,estado){
 if(photo.naturalWidth)return
 estado?.('cargando')
 photo.onload=()=>{estado?.('lista');draw?.()}
 photo.onerror=()=>{
  photo.removeAttribute('src')
  estado?.('fallo')
 }
 if(!photo.src)photo.src='%%AEREA%%'
}
function base(c,w,h,centerX,centerZ,ratio,photoMode){
 c.save();c.fillStyle='#ded9ad';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(ratio,ratio);c.translate(-centerX,-centerZ)
 if(photoMode&&photo.naturalWidth)c.drawImage(photo,-20,-80,680,650)
 else c.drawImage(cv,0,-20,640,640)
 c.restore()
}
function arrow(c,x,y,theta,size){
 c.save();c.translate(x,y);c.rotate(-theta);c.scale(size/18,size/18)
 c.beginPath();c.moveTo(0,17);c.lineTo(-12,-14);c.lineTo(0,-8);c.lineTo(12,-14);c.closePath()
 c.lineWidth=7;c.strokeStyle='#184956';c.stroke();c.lineWidth=4;c.strokeStyle='#fff9e2';c.stroke();c.fillStyle='#fb4023';c.fill();c.restore()
}
let radar=document.getElementById('radar').getContext('2d')
let px=Infinity,pz=Infinity,py=Infinity,mark
const guiar=giros(roads)
let orientacion=false
function mini(p,yaw,target,orientado=false){
 if(orientado!==orientacion){orientacion=orientado;px=Infinity}
 if(Math.abs(p.x-px)<.032&&Math.abs(p.z-pz)<.032&&Math.abs(yaw-py)<.005&&(!target&&!mark||target&&mark&&mark.x===target.x&&mark.z===target.z))return
 px=p.x;pz=p.z;py=yaw;mark=target
 radar.save()
 if(orientado){radar.translate(108,108);radar.rotate(yaw+Math.PI);radar.translate(-108,-108)}
 base(radar,216,216,p.x,p.z,1.58,false)
 for(let x of [153.4,220,289.5,387,457,547]){
   const X=108+(x-p.x)*1.58,Y=108+(455.8-p.z)*1.58
   if(Math.hypot(X-108,Y-108)>103)continue
   radar.fillStyle='#175355';radar.fillRect(X-9,Y-8,18,16)
   radar.fillStyle='#fff9d5';radar.fillRect(X-4,Y-6,8,12)
 }
 if(target){
 let dx=target.x-p.x,dz=target.z-p.z,scale=Math.min(1.58,90/Math.hypot(dx,dz))
 if(!target.siguientes)guiar(radar,p,target)
 if(target.siguientes){
  radar.save();radar.translate(108,108)
  radar.beginPath();radar.moveTo(0,0);radar.lineTo(dx*1.58,dz*1.58)
  for(const [x,z] of target.siguientes)radar.lineTo((x-p.x)*1.58,(z-p.z)*1.58)
  radar.lineJoin='round';radar.lineWidth=12;radar.strokeStyle='#184956';radar.stroke()
  radar.lineWidth=6;radar.strokeStyle='#ffdc59';radar.stroke();radar.restore()
 }
 radar.beginPath();radar.arc(108+dx*scale,108+dz*scale,10,0,6.29);radar.fillStyle='#ffc638';radar.fill();radar.lineWidth=4;radar.strokeStyle='#fff';radar.stroke()
 }
 arrow(radar,108,108,yaw,23);radar.restore()
}
function map(el,p,yaw,sel,select,freePoint){
 const c=el.getContext('2d')
 let filtro=null,activo=true
 let scale=1,center=[317,290],real=false,markers=[],carteles=[],ratio,w,h,down,pin,showPlots=false
 function draw(){
  if(!activo||!el.clientWidth||!el.clientHeight)return
  w=el.clientWidth;h=el.clientHeight
  if(el.width!==w*2||el.height!==h*2){el.width=w*2;el.height=h*2}
  c.setTransform(2,0,0,2,0,0)
  ratio=Math.min(w/630,h/585)*scale
  base(c,w,h,...center,ratio,real)
  const point=(x,z)=>[w/2+(x-center[0])*ratio,h/2+(z-center[1])*ratio]
  markers=[];carteles=[]
  if(!showPlots&&!real){
   const fondo=c.createLinearGradient(0,0,w,0)
   for(const x of [0,.333,.666]){
    fondo.addColorStop(x,'#fffada28');fondo.addColorStop(x+.18,'#fffada00')
    fondo.addColorStop(x+.332,'#53331d1f')
   }
   c.fillStyle=fondo;c.fillRect(0,0,w,h)
   const destino=pin?{x:pin[0],z:pin[1]}:sel&&here(sel)
   if(destino&&(!sel||!filtro||filtro.has(sel)))guiar(c,p,destino,{origen:point(p.x,p.z),escala:ratio})
  }
  if(showPlots){
   c.lineWidth=Math.max(1.2,ratio*.54)
   for(let q of lots){
    if(q.cruce)continue
    let [x,z,X,Z]=q.bounds, v=q.side==='S'?Z:z,b=q.side==='S'?z:Z
    let corners=[[x,z],[X,z],[X,Z],[x,Z]],k='NESW'.indexOf(q.side)
    c.beginPath();for(let j=1;j<=4;j++)c.lineTo(...point(...corners[(j+k)%4]))
    if(q.partial)c.setLineDash([4,3])
    c.strokeStyle=real?'#fff5b7':'#245442';c.stroke();c.setLineDash([])
   }
   if(ratio>1.3){
    c.save();c.lineCap='butt'
    c.lineWidth=Math.max(1.34,.57*ratio);c.strokeStyle=real?'#fff5b7':'#245442'
    c.setLineDash([Math.max(3,ratio*.66),Math.max(2,ratio*.38)])
    for(const {a,b} of setosEnPlano){
     c.beginPath();c.moveTo(...point(...a));c.lineTo(...point(...b));c.stroke()
    }
    c.restore()
   }
   for(let r of roads){
    c.globalAlpha=real?.79:.97;c.lineWidth=Math.max(.94,r.w*ratio*.62)
    if(r.surface==='dudoso')c.setLineDash([Math.max(4,1.21*ratio),Math.max(3,.63*ratio)])
    c.strokeStyle=({dudoso:'#866957',asfalto:'#1d4167',tierra:'#fcbe52',mixto:'#ad4540'})[r.surface]
    c.beginPath();for(let point2 of r.tierraDesde?r.p.slice(0,r.tierraDesde+1):r.p)c.lineTo(...point(...point2));c.stroke();c.setLineDash([]);c.globalAlpha=1
    if(r.tierraDesde){c.strokeStyle='#fcbe52';c.beginPath();c.moveTo(...point(...r.p[r.tierraDesde]));c.lineTo(...point(240.94,250.83));c.stroke()}
   }
  }
  if(showPlots&&ratio>1.3)carteles=rotularCalles(c,(x,z)=>point(x,z),w,h,'15px Lilita')
  // El marcador elegido tiene prioridad. Reservar la zona del jugador, las leyendas
  // y los botones antes de repartir los números alrededor de sus anclajes.
  const [px,pz]=point(p.x,p.z)
  const bloqueos=Array.from(el.parentElement.children).filter(o=>o!==el).map(o=>[o.offsetLeft,o.offsetTop,o.offsetLeft+o.offsetWidth,o.offsetTop+o.offsetHeight])
  const cabe=(x,y,r)=>x>=r+2&&y>=r+2&&x<w-r-2&&y<h-r-2&&
    Math.hypot(x-px,y-pz)>r+10&&
    !bloqueos.some(([a,b,d,e])=>x>a-r&&x<d+r&&y>b-r&&y<e+r)&&
    !markers.some(m=>(x-m[0])**2+(y-m[1])**2<(r+m[3]+2)**2)
  for(const q of [...list].sort((a,b)=>(b.id===sel)-(a.id===sel))){
   if(showPlots||filtro&&!filtro.has(q.id))continue
   const [u,v]=point(q.x,q.z),active=q.id===sel,r=active?16:w<400&&!filtro?8.5:filtro||scale>1.3?13:10.8
   if(u<0||u>w||v<0||v>h)continue
   let x=u,y=v
   for(let j=1;j<=380&&!cabe(x,y,r);j++){
    const a=j*2.39996,d=4*Math.sqrt(j)
    x=u+Math.cos(a)*d;y=v+Math.sin(a)*d
   }
   markers.push([x,y,q.id,r])
   if(Math.hypot(x-u,y-v)>r){
    c.beginPath();c.moveTo(u,v);c.lineTo(x,y);c.strokeStyle=active?'#c94b22':'#28464a99';c.lineWidth=active?2:1.2;c.stroke()
    c.beginPath();c.arc(u,v,2,0,6.29);c.fillStyle=c.strokeStyle;c.fill()
   }
  }
  for(const [x,y,id,r] of [...markers].reverse()){
   const active=id===sel
   if(active){
    c.fillStyle='#ffae3f8c'
    c.beginPath();c.arc(x,y,r+5,0,6.29);c.fill()
   }
   c.fillStyle='#12363259'
   c.beginPath();c.arc(x,y+2,r+1.6,0,6.29);c.fill()
   c.beginPath();c.arc(x,y,r,0,6.29);c.fillStyle=active?'#dc452c':[8,13,20,21,26,31,32,34].includes(id)?'#1661a2':[7,11,24,33,36,41].includes(id)?'#a84920':[12,18,22,23,27,29,37].includes(id)?'#704699':'#0f5557';c.fill();c.strokeStyle='#fff6d8';c.lineWidth=active?3:1.55;c.stroke()
   c.fillStyle='#fff9dd';c.font=(r*1.17)+'px Lilita';c.textAlign='center';c.textBaseline='middle';c.fillText(id,x,y+.8)
  }
  if(pin){let [x,y]=point(...pin);c.fillStyle='#ed4729';c.strokeStyle='#fff7e0';c.lineWidth=3
   c.beginPath();c.arc(x,y,8,0,6.29);c.fill();c.stroke()}
  c.beginPath();c.arc(px,pz,9,0,6.29);c.fillStyle='#ffdc59';c.fill()
  arrow(c,px,pz,yaw,9)
 }
 const zoom=f=>{scale=clamp(scale*f,1,18);if(scale<=1)center=[317,290];else if(pin)center=[...pin];else if(scale/f<1.01&&sel)center=[here(sel).x,here(sel).z];draw()}
 el.onwheel=e=>{
  e.preventDefault()
  const b=el.getBoundingClientRect(),dx=e.clientX-b.x-w/2,dz=e.clientY-b.y-h/2,prior=scale
  scale=clamp(scale*Math.exp(-e.deltaY*.002),1,18)
  let r=(1-prior/scale)/ratio
  center=scale===1?[317,290]:[clamp(center[0]+dx*r,20,604),clamp(center[1]+dz*r,-20,557)]
  draw()
 }
 // Dos dedos: anclar el punto del plano bajo el centro del gesto.
 const dedos=new Map()
 let dos=null
 function pareja(){
  const [[x,y],[a,b]]=[...dedos.values()],r=el.getBoundingClientRect()
  return [(x+a-w)/2-r.x,(y+b-h)/2-r.y,Math.max(1,Math.hypot(a-x,b-y))]
 }
 function soltar(e){
  dedos.delete(e.pointerId);down=null
  if(!dedos.size)dos=null
 }
 el.onpointercancel=el.onlostpointercapture=soltar
 el.onpointerdown=e=>{
  if(dedos.size>=2)return
  dedos.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId)
  if(dedos.size===2){
   const [x,y,d]=pareja()
   dos=[center[0]+x/ratio,center[1]+y/ratio,d,scale];down=null
  }else down=[e.clientX,e.clientY,...center]
 }
 el.onpointermove=e=>{
  if(!dedos.has(e.pointerId))return
  dedos.set(e.pointerId,[e.clientX,e.clientY])
  if(dos&&dedos.size===2){
   const [x,y,d]=pareja(),anterior=scale
   scale=clamp(dos[3]*d/dos[2],1,18)
   const r=ratio*scale/anterior
   center=scale===1?[317,290]:[clamp(dos[0]-x/r,20,604),clamp(dos[1]-y/r,-20,557)]
   draw()
  }else if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>=6){
   center=[clamp(down[2]-(e.clientX-down[0])/ratio,20,604),clamp(down[3]-(e.clientY-down[1])/ratio,-20,557)]
   draw()
  }
 }
 el.onpointerup=e=>{
 if(down&&!dos&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6){
 let r=el.getBoundingClientRect(),m=markers.find(([x,y,,d])=>Math.hypot(x-e.clientX+r.x,y-e.clientY+r.y)<d+3)
 const cerca=tablillaEn(carteles,e.clientX-r.x,e.clientY-r.y)
 if(cerca){pin=cerca.visita;sel=0;freePoint(...pin,cerca);draw()}
 else if(m)select(m[2])
 else{
 let x=clamp(center[0]+(e.clientX-r.x-w*.5)/ratio,16,617)
 let z=clamp(center[1]+(e.clientY-r.y-h*.5)/ratio,-20,577)
 pin=lots.find(l=>l.dentro&&contiene(l,x,z))?.dentro||[x,z];sel=0;freePoint(...pin);draw()
 }
 }
 soltar(e)
 }
 const cambios=new ResizeObserver(draw);cambios.observe(el)
 draw()
 return {draw,zoom,
  destroy(){activo=false;cambios.disconnect();dedos.clear()},
  filtrar(ids){filtro=ids;scale=1;center=[317,290];draw()},
  centrar(){scale=3.1;center=[p.x,p.z];draw()},
  entero(){scale=1;center=[317,290];draw()},
  enfocar(calle){
   const [x,z]=calle.visita
   center=[x-13,z];scale=10.6;pin=calle.visita;sel=0
   freePoint(x,z,calle);draw()
  },plots(){
   showPlots=!showPlots
   if(showPlots&&sel===20&&scale<=1.01){
    center=[238.4,253.4];scale=10.6
   }
   draw();return showPlots
  },set(id){sel=id;pin=null;if(scale>1.01)center=[here(id).x,here(id).z];draw()},switch(estado){
   real=!real
   if(real)foto(draw,s=>{
    if(!real)return
    if(s==='fallo')real=false
    estado?.(s)
   })
   draw()
   return real
  }}
}
return {mini,map,vuelo(){
 if(!photo.src)foto(null)
 return photo.src
}}
}
import {giros} from './giros.js'
