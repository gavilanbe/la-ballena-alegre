import {articulos,dinero,recados} from './surtido.js'

// Se dibuja solo al guardar, a resolución de impresión, sin capturar el HUD.
export function guardarTique({ultimo,sellos}){
 const papel=document.createElement('canvas'),h=817+ultimo.length*51
 papel.width=1440;papel.height=h*2
 const g=papel.getContext('2d')
 g.scale(2,2)
 const tinta='#173e49',rojo='#c3422b',sol='#ffbd45',crema='#fff5d9',mar='#0c7972'
 const rect=(x,y,w,h,t,r=0)=>{
  g.fillStyle=t;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 const bola=(x,y,r,t)=>{g.fillStyle=t;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const letras=(s,x,y,fuente,t=tinta,a='center')=>{
  g.fillStyle=t;g.font=fuente;g.textAlign=a;g.fillText(s,x,y)
 }
 const raya=y=>{
  for(let x=69;x<=643;x+=18)rect(x,y,10,2,tinta)
 }
 rect(0,0,720,h,mar)
 rect(23,32,674,h-59,'#154b49',8)
 rect(23,24,674,h-56,crema,6)
 for(let x=34;x<691;x+=20){
  bola(x,23,6,mar);bola(x,h-31,6,mar)
 }
 letras('C A M P I N G     •     V I L A D E C A N S',360,81,'bold 17px monospace',mar)
 letras('La Ballena Alegre',360,144,'65px Lilita',tinta)
 rect(66,166,588,192,'#91d5d4',17)
 bola(546,231,44,sol)
 for(const x of [126,592]){
  rect(x-6,237,12,105,'#965438')
  for(const [u,v,r] of [[-25,5,28],[23,7,30],[1,-10,39]])bola(x+u,232+v,r,'#2c7658')
  bola(x-7,211,27,'#70a454')
 }
 rect(66,319,588,39,'#e5a450',12)
 rect(142,213,436,118,'#fffbea')
 rect(158,257,404,74,mar)
 for(let i=0;i<8;i++){
  rect(163+i*50,265,44,58,i===3||i===4?tinta:'#64c3c0')
  if(i===3||i===4)continue
  for(let j=0;j<4;j++)rect(169+i*50+j*9,300+(j%2)*5,7,17-(j%2)*5,[rojo,sol,crema][(i+j)%3],2)
 }
 for(let i=0;i<16;i++)rect(136+i*28,241,28,30,i%2?crema:'#f55f39',[0,0,14,14])
 rect(228,196,264,44,'#174972',4)
 letras('SUPERMERCADO',360,229,'30px Lilita',crema)
 for(const x of [110,164,535,586]){bola(x,324,20,mar);bola(x+26,331,13,'#6b9956')}
 letras('JULIO 2005   /   CAJA 02   /   MIREIA',360,401,'bold 22px monospace',mar)
 raya(422)
 let y=469,total=0
 for(const i of ultimo){
  const a=articulos[i]
  letras('1',74,y,'bold 23px monospace',mar,'left')
  letras(a.nombre,122,y,'bold 25px monospace',tinta,'left')
  letras(dinero(a.precio),646,y,'bold 25px monospace',tinta,'right')
  y+=51;total+=a.precio
 }
 raya(y-18)
 letras('Total pagado',70,y+31,'36px Lilita',tinta,'left')
 letras(dinero(total),646,y+31,'36px Lilita',tinta,'right')
 letras('LOS RECADOS DE ANAHÍ',71,y+94,'bold 19px monospace',mar,'left')
 recados.forEach(([s],i)=>{
  const listo=sellos&(1<<i)
  bola(84,y+127+33*i,12,listo?mar:'#e7d6ae')
  if(listo)letras('✓',84,y+134+33*i,'bold 18px sans-serif',crema)
  letras(s,111,y+134+33*i,'22px Lilita',listo?tinta:'#896952','left')
 })
 g.save();g.translate(532,y+140);g.rotate(-.128)
 bola(0,0,85,rojo);bola(0,0,81,crema);bola(0,0,76,rojo);bola(0,0,74,crema)
 letras(sellos===7?'VECINA':'VERANO',0,-27,'26px Lilita',rojo)
 letras(sellos===7?'DE N5':'2005',0,17,'42px Lilita',rojo)
 letras([1,2,4].map(i=>sellos&i?'★':'☆').join(' '),0,49,'23px sans-serif',rojo)
 g.restore()
 raya(y+242)
 letras('H A S T A    N A V I D A D',360,y+285,'bold 20px monospace',mar)
 const link=document.createElement('a')
 link.download='La Ballena Alegre · Tique de Anahí.png'
 link.href=papel.toDataURL();link.click()
}
