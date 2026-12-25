import {aspecto} from './aspecto.js'
import {articulos,dinero,recados} from './surtido.js'
import {pintarPicto} from './pictos.js'
import {figura} from './bolsillos.js'

// El recorte de cada producto sale de la misma lámina que usa la interfaz.
async function lamina(){
 const e=document.createElement('div');e.innerHTML=figura('barra')
 document.body.append(e)
 const url=getComputedStyle(e.firstChild).backgroundImage.slice(5,-2);e.remove()
 const im=new Image();im.src=url;await im.decode()
 const lado=im.width/6
 return (g,nombre,x,y,w)=>{
  e.innerHTML=figura(nombre)
  const [u,v]=e.firstChild.style.backgroundPosition.split(' ').map(parseFloat)
  g.drawImage(im,Math.round(u/20)*lado,Math.round(v*8/100)*lado,lado,lado,x-w/2,y-w/2,w,w)
 }
}
// Se dibuja al guardar, a resolución de impresión, sin capturar la pantalla.
export async function guardarTique({ultimo,sellos},retratos){
 const poner=await lamina(),papel=document.createElement('canvas'),fila=74,h=792+ultimo.length*fila
 papel.width=1440;papel.height=h*2
 const g=papel.getContext('2d')
 g.scale(2,2)
 const negro='#14171b',azul='#16357a',tinta='#23407e',rojo='#df3327',amarillo='#fbd21a',verde='#0f7d6f',hoja='#fffef8',gris='#565c66'
 const letras=(s,x,y,fuente,t=negro,a='center')=>{g.fillStyle=t;g.font=fuente;g.textAlign=a;g.fillText(s,x,y)}
 const signo=(n,x,y,w,colores)=>pintarPicto(g,n,x-w/2,y-w/2,w,colores)
 const raya=y=>{g.strokeStyle='#c6c2b2';g.lineWidth=3;g.setLineDash([9,7]);g.beginPath();g.moveTo(84,y);g.lineTo(636,y);g.stroke();g.setLineDash([])}
 // La cinta verde de la caja y el papel recién cortado
 g.fillStyle=verde;g.fillRect(0,0,720,h)
 g.save();g.strokeStyle='#ffffff10';g.lineWidth=17
 for(let x=-h;x<720;x+=48){g.beginPath();g.moveTo(x,h);g.lineTo(x+h,0);g.stroke()}
 g.restore()
 const borde=new Path2D(),pico=14,x0=48,x1=672,n=Math.round((x1-x0)/pico/2),paso=(x1-x0)/n
 borde.moveTo(x0,52)
 for(let i=0;i<n;i++){borde.lineTo(x0+paso*(i+.5),40);borde.lineTo(x0+paso*(i+1),52)}
 for(let i=n;i>=0;i--){borde.lineTo(x0+paso*i,h-52);if(i)borde.lineTo(x0+paso*(i-.5),h-40)}
 borde.closePath()
 g.save();g.shadowColor='#0a1a2b73';g.shadowBlur=44;g.shadowOffsetY=22;g.fillStyle=hoja;g.fill(borde);g.restore()
 signo('ballena',352,121,112,{tinta:azul,chapa:hoja})
 letras('La Ballena Alegre',360,219,'900 51px Rotulo',negro)
 letras('Supermercado · Caja 2 · Julio de 2005',360,253,'700 21px Letra',gris)
 raya(284)
 let y=333,total=0
 for(const i of ultimo){
  const a=articulos[i]
  a.forma?poner(g,a.forma,119,y-3,94):g.drawImage(retratos.lienzo(i),119-41,y-3-41,82,82)
  letras(a.nombre,176,y+9,'900 27px Rotulo',negro,'left')
  letras(dinero(a.precio),634,y+9,'900 27px Rotulo',negro,'right')
  y+=fila;total+=a.precio
 }
 raya(y-24)
 letras('Total',86,y+42,'900 47px Rotulo',negro,'left')
 letras(dinero(total),634,y+42,'900 47px Rotulo',negro,'right')
 // Los recados, con su estrella y la letra de Anahí
 recados.forEach(([s],i)=>{
  const listo=sellos&(1<<i)
  signo('estrella',106,y+111+49*i,41,{tinta:listo?'#f0a812':'#dcd7c4',chapa:hoja})
  letras(s,140,y+122+49*i,'400 32px Mano',listo?tinta:'#a29d8b','left')
 })
 const barras=[3,2,1,4,5,2,3,1,2,4]
 for(let x=86,i=0;x<634;i++){const w=barras[i%10]*1.6;g.fillStyle=negro;g.fillRect(x,y+262,Math.min(w,634-x),56);x+=w+barras[(i*7+3)%10]*1.35}
 letras('¡Hasta Navidad!',360,y+371,'400 40px Mano',tinta)
 // El sello de la caja
 g.save();g.translate(556,y+150);g.rotate(-.16);g.globalAlpha=.9
 g.strokeStyle=rojo;g.lineWidth=7;g.beginPath();g.arc(0,0,86,0,Math.PI*2);g.stroke()
 g.lineWidth=2.5;g.beginPath();g.arc(0,0,75,0,Math.PI*2);g.stroke()
 letras(sellos===7?'VECINA':'VERANO',0,-8,'900 30px Rotulo',rojo)
 letras(sellos===7?'DE N5':'2005',0,37,'900 45px Rotulo',rojo)
 signo('sol',0,-53,33,{tinta:rojo,chapa:hoja})
 g.restore()
 const link=document.createElement('a')
 link.download='La Ballena Alegre · Tique de '+aspecto.nombre+'.png'
 link.href=papel.toDataURL();link.click()
}
