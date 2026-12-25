import {obra,nave,cocheras} from './almacenes.js'
import {lavado} from './lavacoches.js'
import {jonas} from './patio.js'
import {bordeAgua,cierreAgua,puertaAgua,pasoAgua,hamacasAgua,soleraAgua,setoAgua,jardinerasAgua,hojaAgua} from './recinto.js'
import {rotularCalles,tablillaEn} from './n5.js'
import {pista,campo,grava,calles,inicioTenis,inicioPetanca} from './pistas.js'
import {animacion,mostradorPizza,vistaPizza,recepcion} from './fachada.js'
import {setosEnPlano,contiene} from './lindes.js'
import {cercado} from './perimetro.js'
import {pintarPicto} from './pictos.js'
import {rampas} from './rampas.js'
import {pictoSitio} from './sitios.js'
import {autovia,caminoNorte,caminoOeste} from './alrededores.js'
import {BP,enBar} from './barplaza-planta.js'
import {forest,vans,cars,buildings,grounds,shoreline,poolOutline,cabins,lots,roads,places,curving,courts,explanadaAgua} from './model.js'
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
ap(37,'Recreativos y billar',191.8,174.77,[193.65,181.01],[191.8,176.27],[147,139],'El plano de 2001 numera el salón de juegos (6) y los billares (5) como dos locales seguidos, entre la discoteca y la farmacia. Un campista lo recuerda igual. La foto 147 muestra las motos, las máquinas y los futbolines rojos.')
ap(38,'Locutorio',186.3,190.2,[195.83,189.279],[186.28,189.279],[138,139],'El folleto de 2004 anuncia Internet. El teléfono figura junto a recepción en el plano mural. La ubicación del local, los puestos y la decoración se han recreado para jugar.')
ap(39,'Patio del supermercado',204.31,190.27,[212.869,194.932],[195.323,187.759],[139,147,148,149,191,1985],'Un porche rodea el jardín y comunica los locales con la puerta trasera del súper. La planta original orienta esta reconstrucción. No se conoce cada reforma hasta el verano de 2005.')
ap(40,'Lavacoches',lavado.x+3.34,lavado.z,[lavado.x+5.88,lavado.z+.14],[lavado.x,lavado.z-.15],[70,69,138],'Desde N5 pasa por delante del súper y del portón de madera. Al fondo de la calle, gira a la derecha junto a los contenedores. Entra entre los dos coches para usar las mangueras.')
ap(41,'Pizzería',mostradorPizza.x-.64,mostradorPizza.z,vistaPizza,[mostradorPizza.x,mostradorPizza.z],[138,1992,140],'Desde la fuente de N5, sigue por el paseo de entrada. Primero verás PIZZAS bajo la visera. Al lado está Animación y después viene la puerta de Recepción. Elige una pizza en la ventanilla.')
ap(42,'Almacenes',141,186,[151.59,193.76],[141.36,186.16],[70,69,151],'Al pasar las plazas del lavacoches, sigue por el ramal de la derecha. Los cinco tramos de cubierta curva marcan la hilera de almacenes. Al otro lado de la calle se llegaba a la zona comercial.')
ap(43,'La casa del loco',110.65,184.56,[119.42,194.44],[111.87,185.17],[152,153,151],'El edificio de mahones a medio hacer, entre las caravanas y la malla verde. Todos los críos del camping la llamaban así y nadie vio nunca al loco. Por delante, yeso, celosía y grafiti; dale la vuelta y verás la verja con su candado y lo hueca que está por dentro.')
ap(44,'Bungalós del pinar',309,383.7,[306.28,377.91],[309,383.7],[106,128,170],'Al otro lado de la fila que mira a las piscinas, las puertas dan al pinar y a la calle de tierra T38. La dirección del porche procede de un recuerdo. Las posiciones se han estimado sobre el vuelo de julio de 2005.')
ap(45,'Campitel',538,373.5,[542.76,373.025],[538,373.5],[113,118],'En la zona de Levante se han recreado las casitas de tejado bajo con el porche a un lado, tal como aparece en la foto del Campitel. No se conoce el modelo exacto de cada alojamiento.')
import {alojamientos,mundo} from './bungalos.js'
ap(46,'Petanca',...campo(grava.u,grava.v),inicioPetanca,campo(grava.u,4.27),[131,132],'En el claro a la derecha del tenis, al otro lado del camino de la puerta, encontrarás varias pistas. Elige un círculo de lanzamiento. Ajusta la dirección y la fuerza para dejar tus bolas junto al boliche.')
ap(47,'El bar de la plaza',...enBar(-9.4,0),enBar(-15.1,.9),enBar(-6,1.2),[96,114,115,116],'A la izquierda del tocón, mirando desde la plaza. En la foto 96 se ven el pilar de ladrillo, el alero de tejas y el frente abierto. En la 114 y la 116, los taburetes esperan del revés encima de la barra. La barra en L de pino y acero sigue una vista del interior que publicó el camping en 2006. La carta, la decoración y la gente son inventadas.')
const changes={
 28:{title:'Bungalós Sport',eye:[550.51,93.01],target:[545.74,93.82],info:'Dos hileras junto a las pistas, con el porche de madera elevado, las paredes amarillas y la cubierta de teja del modelo Sport. El número de casitas y la orientación son aproximados.'},
 24:{pics:[176,186,177]},
 7:{x:265.5,eye:[268.47,396.86],target:[268.1,388.37],pics:[183,184,188,177],info:'El restaurante de manteles blancos tenía salida hacia la terraza. Las fotografías del comedor orientan la disposición de sus mesas.'},
 1:{x:233.4,eye:[233.4,179.1],target:[233.4,195],z:191},10:{eye:[570.03,244.4],target:[581,245]},2:{x:recepcion.x+.8,z:recepcion.z+recepcion.puerta},4:{info:'En julio se distinguen caravanas con avances, setos y entradas de grava. Se han interpretado ' + lots.filter(l=>!l.pinar&&!l.lev).length+' contornos en poniente. Los límites bajo los pinos y los vehículos son aproximaciones sin numeración oficial.'},5:{title:'WC 1 · Poniente'},6:{info:'El eje de asfalto cruza el camino que atraviesa el pinar hacia levante. Las copas ocultan parcelas y parte de los cruces en los vuelos aéreos. Sus límites son aproximados.'},7:{eye:[268.7,398.72],target:[269,386]},11:{eye:[577.3,338],target:[578,328],x:578,z:330},12:{eye:[555,50],target:[552,13]},15:{eye:[293,268],target:[293,254],title:'WC 3 · El pinar'},16:{eye:[413,342.9],target:[413,328],title:'WC 4 · Centro'},17:{eye:[467.6,194],target:[468,177],title:'WC 5 · Norte'},18:{title:'Pistas de tenis',eye:inicioTenis,target:campo(8,-6.5),info:'Dos pistas verdes de fondo rojizo, cerradas con malla. Entra por las puertas laterales o acércate a la línea de fondo para entrenar. Al lado, hacia los pinos, está la petanca.'},19:{eye:[184.6,135],target:[188.5,158.3]},21:{info:'Dos hileras de duchas con paredes blancas curvadas quedaban entre setos cerca del mar. Las fotos y el vuelo del 3 de julio sitúan el conjunto. El número de cabinas y la curvatura son estimaciones.'},22:{eye:[225.3,403.9]},23:{eye:[220.95,393.3],target:[217.7,386.0]},24:{eye:[250,405.6],target:[246,395]},25:{eye:[233.6,354.9],target:[239.5,358.7],title:'WC 2 · Lavandería'},26:{eye:[299.3,399.1],target:[301,396]},9:{title:'Alojamientos de playa',eye:[401,399],target:[406,390],info:'La calle de las piscinas y el camino del pinar rodean dos filas de bungalós que se dan la espalda. Los modelos y ajuares por posición son aproximados.'}
}
for(let p of places)Object.assign(p,changes[p.id]||{})
places.find(p=>p.id===23).info+=' En la foto 99 se ve el palo del centro de la bola. Un campista recuerda que se bajaba por él y que el tobogán azul era más alto. Las medidas y la pasarela superior son interpretaciones. Junto al tobogán azul, el camino de tierra subía hacia las caravanas según recuerda un campista. La pendiente se ha estimado.'
export const list=[19,1,2,41,20,6,3,40,42,43,39,37,38,27,4,5,25,15,16,17,30,21,23,47,29,11,7,33,24,36,22,26,8,31,9,35,44,45,10,13,32,34,18,46,12,28,14].map(id=>places[id-1])
export const here=id=>places[id-1]
export function atlas(){
// El plano y el radar comparten las mismas figuras vectoriales, en el
// mismo orden. Guardar sus límites para no enviar todo el camping al
// canvas cada vez que gira la cámara o se mueve la bicicleta.
const trazos=[]
const anota=(x0,z0,x1,z1,dibuja)=>trazos.push({x0,z0,x1,z1,dibuja})
const poly=(points,color,w=0)=>{
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
 for(const [x,z] of points){x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)}
 anota(x0-w,z0-w,x1+w,z1+w,g=>{
  g.beginPath();for(const [x,z] of points)g.lineTo(x,z)
  if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
 })
}
const dot=(x,z,r,c)=>anota(x-r,z-r,x+r,z+r,g=>{g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fillStyle=c;g.fill()})
const rect=([x,z,w,d,a],c)=>{
 const r=(Math.abs(w)+Math.abs(d))/2
 anota(x-r,z-r,x+r,z+r,g=>{g.save();g.translate(x,z);g.rotate(a||0);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore()})
}
// Los colores del panel de recepción: parcelas en verde casi negro sobre tierra
// crema, pinos como bolas de oliva, tejados de teja y el mar en azul.
const tinte={tierra:'#e6dbac',recinto:'#efe6bf',via:'#dccfa8',borde:'#c9ba8e',asfalto:'#c3bfba',parcela:'#1f4b36',luz:'#2b5c44',cesped:'#2c7d43',teja:'#c4492b',alero:'#fdf8e4',agua:'#3a9ce0',arena:'#f7ecbd'}
const ondas=(z,color,ancho,paso=9)=>anota(-Infinity,z-4,Infinity,z+4,g=>{g.beginPath();for(let x=-460;x<1100;x+=paso)g.quadraticCurveTo(x+paso*.25,z-2.6,x+paso*.5,z),g.quadraticCurveTo(x+paso*.75,z+2.6,x+paso,z);g.lineWidth=ancho;g.strokeStyle=color;g.stroke()})
function trazar(){
rect([320,300,3200,2400],tinte.tierra)
poly([[-1200,448],[1900,448],[1900,1400],[-1200,1400]],tinte.arena)
for(const [n,color] of [[-2,'#fffbe9'],[1,'#8fd0f2'],[8,'#4aa3e0'],[30,'#2470ba']])poly([[-1200,shoreline[0][1]+n],...shoreline.map(([x,z])=>[x,z+n]),[645,533+n],[1900,533+n],[1900,1400],[-1200,1400]],color)
for(const [z,o] of [[588,.5],[599,.34],[611,.24]])ondas(z,'rgba(255,255,255,'+o+')',1.1)
for(const c of [caminoOeste,caminoNorte])poly(c,tinte.recinto,6.4)
poly(autovia,'#c9cbc6',24);poly(autovia,'#fff',2)
poly([[-19,488],[17,486],[38,492],[52,502],[60,513],[44,509],[24,496],[2,494],[-19,498]],'#4aa3e0')
// Las manzanas son lo que queda entre calles: primero el recinto entero en
// verde y encima cada vial con su bordillo claro.
poly(grounds,tinte.luz)
anota(-Infinity,-Infinity,Infinity,Infinity,g=>{g.save();g.beginPath();for(const [x,z] of grounds)g.lineTo(x,z);g.closePath();g.clip()})
for(let k=-10;k<650;k+=10.4){poly([[k,60],[k,470]],'#24523c',.5);poly([[-5,k],[645,k]],'#24523c',.5)}
anota(-Infinity,-Infinity,Infinity,Infinity,g=>g.restore())
for(const r of roads)poly(r.p,tinte.recinto,r.w+(r.surface==='asfalto'?3.4:2.2))
poly(curving,tinte.recinto,2.4);poly(explanadaAgua,tinte.recinto,2.4)
for(let {bounds:[x,z,X,Z],contorno} of lots){
 if(contorno)poly(contorno,tinte.parcela)
 else{rect([(x+X)/2,(z+Z)/2,X-x-.5,Z-z-.5],'#17402c');rect([(x+X)/2,(z+Z)/2,X-x-1.3,Z-z-1.3],tinte.parcela)}
}
for(let {a,b,w} of setosEnPlano)poly([a,b],'#17402c',w)
for(let r of roads)poly(r.p,r.surface==='asfalto'?tinte.asfalto:tinte.recinto,r.w)
poly(curving,tinte.asfalto);poly(explanadaAgua,tinte.asfalto)
for(let [x,z,a] of vans){rect([x+.5,z+.7,5.4,3.3,a],'#0d2a1c66');rect([x,z,5.4,3.3,a],'#f6f1df');rect([x,z,3.1,1.1,a],'#9db6c6')}
for(let [i,[x,z,r]] of forest.entries()){
 if(i%6)continue
 const k=r*1.6
 dot(x+.6,z+.9,k,'#0d2a1c66');dot(x,z,k,'#93a94c');dot(x-k*.26,z-k*.3,k*.56,'#b9c96c')
}
for(let f of cercado)poly(f,'#4d5a49',.8)
for(let b of [...buildings,...cabins,[248.5,212.5,11,25],[259.1,210.4,10,21],[208.56,207,37.18,14.2,.04],[jonas[0],jonas[1],15.1,11.1,jonas[2]],nave,obra,cocheras,[186.3,190.2,14.2,14.97],[191.8,174.77,12.9,7.86],[203.55,174.77,10.1,7.86],[215.624,177.655,11.938,7.55],[141,292,24,14,-.11],[241,363,18,7],[293,251,19,15,-.09],[413,324,14,24,.03],[468,174,19,29,-.03],[581,313.23,17,15,.991],[578,330,18,11,-.08],[265.47,388.54,19.1,12.58,-.04],[280.66,381.91,9.98,27.7,-.041],[245.05,389,18.86,7.48]]){
 rect([b[0]+.9,b[1]+1.2,b[2]+.6,b[3]+.6,b[4]],'#3a24153d');rect([b[0],b[1],b[2]+1,b[3]+1,b[4]],tinte.alero);rect(b,tinte.teja)
 const largo=b[2]>=b[3];rect([b[0],b[1],largo?b[2]:.5,largo?.5:b[3],b[4]],'#e07450')
}
for(const b of alojamientos)rect([...mundo(b,0,b.hasta-.49),b.ancho,.99,b.a],'#f4c86d')
rect([animacion.x-1.23,animacion.z,2.46,2.42],'#16357a')
rect([mostradorPizza.x-1.23,mostradorPizza.z+1,2.46,4.32],'#fdf8e4')
rect([...enBar(-9.1,0),1.5,9.4,BP.a],'#f4c86d')
rect([lavado.x+3.54,lavado.z-2.74,7.23,15.08],'#9fc4dc')
rect([lavado.x,lavado.z-2.74,.58,15.08],'#fdf8e4')
rect([204.1,190.37,21.34,18.3],tinte.alero)
rect([204.31,190.27,10.68,9.52],tinte.cesped)
rect([193.4,189.279,1,2.458],'#fdf8e4');rect([191.8,178.7,2.44,1],'#fdf8e4');rect([203.55,178.7,2.36,1],'#fdf8e4')
rect([217.92,200.28,2.43,1],'#fdf8e4')
rect([285.68,375.38,1.22,2.96,-.041],'#fdf8e4');rect([245.05,392.67,3.6,.96],'#fdf8e4')
const campoVerde=courts[1];rect([campoVerde[0],campoVerde[1],campoVerde[2]+2,campoVerde[3]+2,campoVerde[4]],'#1f5c31');rect(campoVerde,tinte.cesped)
rect([campoVerde[0],campoVerde[1],.7,campoVerde[3]-3,campoVerde[4]],'#ffffffa8')
rect(pista,'#a63d25')
for(const u of [-8,8]){
 rect([...campo(u,0),11,23.77,pista[4]],'#fdf8e4');rect([...campo(u,0),9.8,22.6,pista[4]],'#c65a3c')
 rect([...campo(u,0),12.78,.6,pista[4]],'#fdf8e4')
}
for(const u of calles){
 rect([...campo(u,grava.v),grava.w+.33,grava.d+.33,pista[4]],'#8a6236')
 rect([...campo(u,grava.v),grava.w-.48,grava.d-.48,pista[4]],'#f2d99a')
}
poly(bordeAgua,tinte.cesped);poly(soleraAgua,'#f3ddae')
for(const q of cierreAgua)poly(q,'#4d5a49',.8)
poly(setoAgua,'#17402c',2);for(const j of jardinerasAgua)poly(hojaAgua(j),tinte.cesped)
for(const [x,z,a] of hamacasAgua)rect([x,z,.88,2,a],'#fdf8e4')
poly(pasoAgua,'#fdf8e4',1.8)
dot(puertaAgua.x,puertaAgua.z,2.1,'#fdf8e4')
dot(puertaAgua.x,puertaAgua.z,1.39,'#1a4fa3')
for(const m of [1.5,0]){
 const c=m?'#fdf8e4':tinte.agua
 for(let [x,z,r] of [[296,421.6,7.16],[309,440.34,2.16]])dot(x,z,r+m,c)
 rect([263.25,421.55,25+2*m,12.4+2*m,-.062],c)
 if(m)poly([...poolOutline,poolOutline[0]],c,2*m)
 poly(poolOutline,c)
 rect([242,420.5,6.6+2*m,6.75+2*m,-.062],c)
}
for(let [x,z] of [[215,387],[587,347]])rect([x,z,8,20],'#e8b04a')
}
trazar()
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
 c.save();c.fillStyle='#e6dbac';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(ratio,ratio);c.translate(-centerX,-centerZ)
 if(photoMode&&photo.naturalWidth)c.drawImage(photo,-20,-80,680,650)
 else{
  // La semidiagonal cubre cualquier giro del radar. Margen para el suavizado.
  const r=(Math.hypot(w,h)*.5+2)/ratio,x0=centerX-r,z0=centerZ-r,x1=centerX+r,z1=centerZ+r
  c.lineCap='round';c.lineJoin='round'
  for(const t of trazos)if(t.x0<=x1&&t.x1>=x0&&t.z0<=z1&&t.z1>=z0)t.dibuja(c)
 }
 c.restore()
}
// «Usted se encuentra aquí»: el punto rojo del panel, con un pico hacia donde mira.
function aqui(c,x,y,theta,r){
 c.save();c.translate(x,y);c.rotate(-theta);c.lineJoin='round'
 c.beginPath();c.arc(0,0,r,-.35,Math.PI+.35,true);c.lineTo(0,r*1.86);c.closePath()
 c.lineWidth=r*.62;c.strokeStyle='#fff';c.stroke();c.fillStyle='#df3327';c.fill();c.restore()
}
// Los cuadros azules del panel. Los aseos van en amarillo, como allí.
function cuadro(c,x,y,lado,id,elegido){
 const wc=pictoSitio[id]==='wc',fondo=elegido?'#fdfcf5':wc?'#fbd21a':'#1a4fa3',r=lado*.14,l=x-lado/2,a=y-lado/2
 c.beginPath();c.roundRect(l,a,lado,lado,r);c.fillStyle=fondo;c.fill()
 c.lineWidth=elegido?lado*.11:Math.max(1,lado*.055);c.strokeStyle=elegido?'#fbd21a':'#fff';c.stroke()
 pintarPicto(c,pictoSitio[id]||'info',l+lado*.11,a+lado*.11,lado*.78,{tinta:elegido||wc?'#14171b':'#fff',chapa:fondo})
}
let radar=document.getElementById('radar').getContext('2d')
const RW=radar.canvas.width,RH=radar.canvas.height,RX=RW/2,RZ=RH/2,ESC=1.86
let px=Infinity,pz=Infinity,py=Infinity,mark,dondeBici=''
const guiar=giros(roads)
let orientacion=false
// Lo que cabe en el panel pequeño: los sitios de paso, no los 47.
const visibles=[1,2,3,7,8,11,12,13,14,18,19,20,21,22,23,24,29,31,33,36,40,41,46,5,25,15,16,17,30,27,37,38,47].map(here)
function mini(p,yaw,target,orientado=false,bici=null){
 if(orientado!==orientacion){orientacion=orientado;px=Infinity}
 const queda=bici?Math.round(bici.x*8)+','+Math.round(bici.z*8):'';if(queda!==dondeBici){dondeBici=queda;px=Infinity}
 if(Math.abs(p.x-px)<.032&&Math.abs(p.z-pz)<.032&&Math.abs(yaw-py)<.005&&(!target&&!mark||target&&mark&&mark.x===target.x&&mark.z===target.z))return
 px=p.x;pz=p.z;py=yaw;mark=target
 const giro=orientado?yaw+Math.PI:0,cos=Math.cos(giro),sen=Math.sin(giro)
 // Con el plano girado, los cuadros siguen derechos.
 const punto=(x,z)=>{const u=(x-p.x)*ESC,v=(z-p.z)*ESC;return [RX+u*cos-v*sen,RZ+u*sen+v*cos]}
 radar.save()
 if(orientado){radar.translate(RX,RZ);radar.rotate(giro);radar.translate(-RX,-RZ)}
 base(radar,RW,RH,p.x,p.z,ESC,false)
 if(target?.siguientes){
  radar.beginPath();radar.moveTo(RX,RZ)
  for(const [x,z] of [[target.x,target.z],...target.siguientes])radar.lineTo(RX+(x-p.x)*ESC,RZ+(z-p.z)*ESC)
  radar.lineJoin=radar.lineCap='round';radar.lineWidth=13;radar.strokeStyle='#fff';radar.stroke()
  radar.lineWidth=7;radar.strokeStyle='#1a4fa3';radar.stroke()
 }else if(target)guiar(radar,p,target,{origen:[RX,RZ],escala:ESC,corto:true})
 radar.restore()
 const puestos=[]
 for(const q of visibles){
  const [x,y]=punto(q.x,q.z)
  if(x<-14||x>RW+14||y<-14||y>RH+14||Math.hypot(x-RX,y-RZ)<34||puestos.some(([a,b])=>Math.abs(a-x)<28&&Math.abs(b-y)<28))continue
  puestos.push([x,y]);cuadro(radar,x,y,29,q.id)
 }
 if(target){
  let [x,y]=punto(target.x,target.z)
  // Fuera del panel, la meta se queda asomada en el borde.
  const k=Math.min(1,(RX-20)/Math.abs(x-RX||1e-6),(RZ-20)/Math.abs(y-RZ||1e-6))
  x=RX+(x-RX)*k;y=RZ+(y-RZ)*k
  radar.beginPath();radar.arc(x,y,13,0,7);radar.fillStyle='#fff';radar.fill()
  radar.beginPath();radar.arc(x,y,9.4,0,7);radar.fillStyle='#1a4fa3';radar.fill()
  radar.beginPath();radar.arc(x,y,4,0,7);radar.fillStyle='#fbd21a';radar.fill()
 }
 // Tu bici, donde se quedó.
 if(bici){const [x,y]=punto(bici.x,bici.z);if(x>-12&&x<RW+12&&y>-12&&y<RH+12&&Math.hypot(x-RX,y-RZ)>17){radar.beginPath();radar.arc(x,y,15.5,0,7);radar.fillStyle='#fff';radar.fill();radar.beginPath();radar.arc(x,y,13,0,7);radar.fillStyle='#17a392';radar.fill();pintarPicto(radar,'bici',x-10.5,y-10.5,21,{tinta:'#fff',chapa:'#17a392'})}}
 aqui(radar,RX,RZ,yaw-giro,11)
}
// Una rampa, vista de lado: la tabla que sube y el salto que se da.
function cuna(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r/10,r/10);c.lineJoin=c.lineCap='round'
 c.beginPath();c.arc(0,0,10,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(0,0,8.5,0,7);c.fillStyle=color;c.fill()
 c.fillStyle='#fff';c.beginPath();c.moveTo(-6,4.6);c.quadraticCurveTo(-.6,3.6,1.6,-1.4);c.lineTo(1.6,4.6);c.closePath();c.fill()
 c.strokeStyle='#fff';c.lineWidth=1.5;c.setLineDash([.1,2.7]);c.beginPath();c.moveTo(2.4,-4.2);c.quadraticCurveTo(5.4,-5,6.2,1.2);c.stroke();c.restore()
}
function map(el,p,yaw,sel,select,freePoint,bici=null){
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
    c.strokeStyle=real?'#fff5b7':'#8fc0a0';c.stroke();c.setLineDash([])
   }
   if(ratio>1.3){
    c.save();c.lineCap='butt'
    c.lineWidth=Math.max(1.34,.57*ratio);c.strokeStyle=real?'#fff5b7':'#8fc0a0'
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
  if(showPlots&&ratio>1.3)carteles=rotularCalles(c,(x,z)=>point(x,z),w,h,'900 15px Rotulo')
  // El marcador elegido tiene prioridad. Reservar la zona del jugador, las leyendas
  // y los botones antes de repartir los números alrededor de sus anclajes.
  const [px,pz]=point(p.x,p.z)
  const bloqueos=Array.from(el.parentElement.children).filter(o=>o!==el).map(o=>[o.offsetLeft,o.offsetTop,o.offsetLeft+o.offsetWidth,o.offsetTop+o.offsetHeight])
  // La bici y las rampas van donde están; los sitios les dejan hueco.
  const chico=w<400,mios=showPlots||real&&!bici?[]:[...(real||filtro?[]:rampas.map(r=>[...point(r.x,r.z),chico?7.5:11,r.color])),...(bici?[[...point(bici.x,bici.z),chico?8.5:12]]:[])].filter(([x,y])=>x>0&&y>0&&x<w&&y<h)
  const cabe=(x,y,r)=>x>=r+2&&y>=r+2&&x<w-r-2&&y<h-r-2&&
    !mios.some(m=>(x-m[0])**2+(y-m[1])**2<(r+m[2]+1)**2)&&
    Math.hypot(x-px,y-pz)>r+10&&
    !bloqueos.some(([a,b,d,e])=>x>a-r&&x<d+r&&y>b-r&&y<e+r)&&
    !markers.some(m=>(x-m[0])**2+(y-m[1])**2<(r+m[3]+2)**2)
  for(const q of [...list].sort((a,b)=>(b.id===sel)-(a.id===sel))){
   if(showPlots||filtro&&!filtro.has(q.id))continue
   const [u,v]=point(q.x,q.z),active=q.id===sel,r=active?21:w<400&&!filtro?9.5:filtro||scale>1.3?16:12.5
   if(u<0||u>w||v<0||v>h)continue
   let x=u,y=v
   for(let j=1;j<=380&&!cabe(x,y,r);j++){
    const a=j*2.39996,d=4*Math.sqrt(j)
    x=u+Math.cos(a)*d;y=v+Math.sin(a)*d
   }
   markers.push([x,y,q.id,r])
   if(Math.hypot(x-u,y-v)>r){
    c.beginPath();c.moveTo(u,v);c.lineTo(x,y);c.strokeStyle=active?'#26342f':'#1a4fa3b3';c.lineWidth=active?3:1.4;c.stroke()
    c.beginPath();c.arc(u,v,2,0,6.29);c.fillStyle=c.strokeStyle;c.fill()
   }
  }
  for(const [x,y,id,r] of [...markers].reverse()){
   const active=id===sel
   c.fillStyle='#0a1a2b42';c.beginPath();c.roundRect(x-r-1,y-r+1.5,r*2+2,r*2+2,r*.3);c.fill()
   cuadro(c,x,y,r*2,id,active)
  }
  for(const [x,y,r,color] of mios)if(color)cuna(c,x,y,r,color);else{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(x,y,r*.84,0,7);c.fillStyle='#17a392';c.fill();pintarPicto(c,'bici',x-r*.68,y-r*.68,r*1.36,{tinta:'#fff',chapa:'#17a392'})}
  if(pin){let [x,y]=point(...pin);c.beginPath();c.arc(x,y,12,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(x,y,9,0,7);c.fillStyle='#1a4fa3';c.fill();c.beginPath();c.arc(x,y,3.6,0,7);c.fillStyle='#fbd21a';c.fill()}
  aqui(c,px,pz,yaw,8)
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
// Las rutas en bici sobre el mismo plano, con la elegida por delante
function recorrido(cv,rutas,elegida){
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return
 cv.width=w*2;cv.height=h*2
 const c=cv.getContext('2d'),todos=rutas.flatMap(r=>r.puntos),xs=todos.map(q=>q[0]),zs=todos.map(q=>q[1])
 const [a,b,d,e]=[Math.min(...xs)-34,Math.max(...xs)+34,Math.min(...zs)-34,Math.max(...zs)+30],pie=Math.min(96,h*.2)
 const ratio=Math.min(w/(b-a),(h-pie)/(e-d)),cx=(a+b)/2,cz=(d+e)/2+pie/2/ratio
 c.setTransform(2,0,0,2,0,0);base(c,w,h,cx,cz,ratio,false)
 const punto=([x,z])=>[w/2+(x-cx)*ratio,h/2+(z-cz)*ratio]
 for(const i of [0,1,2].sort((q,r)=>(q===elegida)-(r===elegida))){
  const si=i===elegida,pts=rutas[i].puntos.map(punto)
  c.beginPath();c.moveTo(...pts[0])
  for(let k=1;k<pts.length-1;k++){const [x,y]=pts[k],[u,v]=pts[k+1];c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)}
  c.lineTo(...pts.at(-1));c.lineJoin=c.lineCap='round'
  c.lineWidth=si?13:7;c.strokeStyle=si?'#fff':'#ffffffa6';c.stroke();c.lineWidth=si?7.5:3.4;c.strokeStyle=si?'#1a4fa3':'#1a4fa399';c.stroke()
  if(si)for(const [x,y] of pts.slice(1,-1)){c.beginPath();c.arc(x,y,2.6,0,7);c.fillStyle='#fbd21a';c.fill()}
 }
 for(const i of [0,1,2].sort((q,r)=>(q===elegida)-(r===elegida))){
  const [x,y]=punto(rutas[i].puntos[0]),[u,v]=punto(rutas[i].puntos.at(-1)),si=i===elegida
  if(si){c.fillStyle='#0a1a2b42';c.fillRect(u-14,v-12,30,30);c.fillStyle='#fdfcf5';c.beginPath();c.roundRect(u-16,v-16,32,32,6);c.fill();pintarPicto(c,'bandera',u-13,v-13,26,{tinta:'#14171b',chapa:'#fdfcf5'})}
  const r=si?17:13;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(x,y,r-3,0,7);c.fillStyle=si?'#1a4fa3':'#5c7db5';c.fill()
  c.fillStyle='#fff';c.font='900 '+(si?18:14)+'px Rotulo';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(i+1,x,y+(si?6.4:5))
 }
}
return {mini,map,recorrido,vuelo(){
 if(!photo.src)foto(null)
 return photo.src
}}
}
import {giros} from './giros.js'
