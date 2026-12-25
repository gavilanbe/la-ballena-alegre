// Los tableros de las cabeceras y los rótulos que dicen dónde está cada cosa: desde la puerta hay que poder orientarse.
import {PI,sin,cos} from './comun.js'
const rojo='#d8342a',amarillo='#fbcb1f',azul='#1d4a86',marino='#143258',tinta='#23262b'
// Tablero de haya melaminado: veta fina y a plomo, motitas cortas, canto pegado, tapones en los tornillos y zócalo de goma.
export const tablero=({pinta,g,rect,punto,linea,rnd})=>pinta('tablero',248,478,(w,h)=>{
 const d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,'#efd6ab');d.addColorStop(.55,'#e9cb9a');d.addColorStop(1,'#e4c28e');g.fillStyle=d;g.fillRect(0,0,w,h)
 for(let i=0;i<120;i++){const x=rnd(0,w),k=rnd(-1.6,1.6);g.globalAlpha=rnd(.04,.13);linea(i%3?'#b98a50':'#fff5dd',rnd(.6,2),[x,-4],[x+k,h*.35],[x-k*.6,h*.7],[x+k*.4,h+4])}
 for(let i=0;i<620;i++){const x=rnd(0,w),y=rnd(0,h),l=rnd(3,9);g.globalAlpha=rnd(.10,.26);linea('#a97b42',rnd(.6,1.1),[x,y],[x+rnd(-.3,.3),y+l])}
 g.globalAlpha=1;for(const [x,y,a,b] of [[0,0,5,h],[w-5,0,5,h],[0,0,w,4]])rect(x,y,a,b,'#cfa468');g.globalAlpha=.35;for(const x of [5,w-6])rect(x,0,1,h,'#7d5a2c');g.globalAlpha=1
 for(const x of [15,w-15])for(const y of [18,h*.5,h-44]){punto(x,y,3.6,'#b98f56');punto(x-.4,y-.5,2.9,'#f0d9b0')}
 rect(0,h-27,w,27,'#4a5052');rect(0,h-27,w,2,'#737b7d');g.globalAlpha=.22;for(let i=0;i<14;i++){const x=rnd(0,w);linea(i%2?'#8b9395':'#2c3133',rnd(1,2.4),[x,h-rnd(4,20)],[x+rnd(6,34),h-rnd(3,18)])}g.globalAlpha=1})
// Una flecha blanca en su cuadro de color; `a`, hacia dónde mira desde arriba, en vueltas de reloj.
const flecha=(g,forma,x,y,l,c,a)=>{g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.roundRect(-l/2,-l/2,l,l,l*.2);g.fill();g.rotate(a);const k=l*.34;forma('#fff',[0,-k],[k*.95,k*.08],[k*.34,k*.08],[k*.34,k],[-k*.34,k],[-k*.34,k*.08],[-k*.95,k*.08]);g.restore()}
export function senales({f,en,pinta,g,rect,punto,linea,forma,letra,D}){
 const cuelga=(x,y,z,w,h,c,frente,dorso)=>en(x,y,z,0,()=>{for(const k of [-.40,.40])f.caja('#9aa3a6',w*k,h/2+(3.12-y-h/2)/2,0,.008,3.12-y-h/2,.008);f.caja(c,0,0,0,w,h,.045,{r:.02,brillo:.35});f.plano(frente,0,0,.0235,w-.05,h-.05,{luz:.10,brillo:.3});f.plano(dorso,0,0,-.0235,w-.05,h-.05,{ry:PI,luz:.10,brillo:.3})})
 // ── El directorio, nada más entrar: cada sección, con su color y hacia dónde cae ──
 const filas=[[-1.35,'#2f8a3c','Fruta','Fruita'],[-.95,'#d8437a','Helados y bebidas','Gelats i begudes'],[-.62,rojo,'Despensa','Queviures'],[-.80,'#7a4526','Pan y charcutería','Fleca i xarcuteria'],[1.25,'#1f8fd0','Playa','Platja'],[.45,'#e0a100','Caja','Caixa']]
 const dir=pinta('directorio',460,330,(w,h)=>{rect(0,0,w,h,'#fffdf4');rect(0,0,w,56,azul);D.sol(34,28,23);letra('¿Qué buscas?',w/2+14,30,34,'#fff8df',{ancho:w*.74})
  filas.forEach(([a,c,t,s],i)=>{const y=80+i*43;if(i%2)rect(0,y-21,w,43,'#f3ecd8');flecha(g,forma,30,y,34,c,a);g.textAlign='left';letra(t,60,y+1,27,tinta,{ancho:252});g.textAlign='right';letra(s,w-12,y+2,16,'#7a7466',{ancho:130,tipo:'Letra,Arial',peso:700});g.textAlign='center'})})
 const adeu=pinta('adeu',300,215,(w,h)=>{rect(0,0,w,h,'#fffdf4');rect(0,0,w,52,'#1f7d5a');letra('SORTIDA',w/2,28,34,'#fff',{ancho:w*.8});D.ballena(w*.46,h*.50,54);letra('¡Fins aviat!',w/2,h*.86,30,azul,{ancho:w*.8,tipo:'Mano,cursive',peso:400})})
 cuelga(4.21,2.35,3.05,1.30,.93,azul,dir,adeu) // a la altura justa: ni lo tapa la barra de arriba ni las cabezas
 // ── La caja que cobra, a la vista desde cualquier pasillo: un cubo colgado a la entrada de la suya, con la flecha de cada lado ──
 const caja=(id,a)=>pinta('sencaja'+id,300,112,(w,h)=>{rect(0,0,w,h,amarillo);const x=a<0?.62:.38;letra('CAJA',w*x,h*.43,h*.60,marino,{ancho:w*.62});letra('Caixa · Kasse',w*x,h*.84,h*.20,marino,{ancho:w*.6,tipo:'Letra,Arial',peso:700});flecha(g,forma,w*(a<0?.15:.85),h*.5,h*.62,rojo,a)})
 en(6.02,2.56,.66,0,()=>{for(const x of [-.36,.36])for(const z of [-.36,.36])f.caja('#9aa3a6',x,.38,z,.007,.36,.007);f.caja(amarillo,0,0,0,1.0,.40,1.0,{r:.02,brillo:.35});for(const y of [-.196,.196])f.caja(marino,0,y,0,1.012,.022,1.012,{r:.006})
  const caras=[caja('d',PI/2),pinta('sengracias',300,112,(w,h)=>{rect(0,0,w,h,amarillo);letra('¡GRÀCIES!',w/2,h*.52,h*.52,marino,{ancho:w*.86})}),caja('i',-PI/2),caja('r',0)];caras.forEach((zona,k)=>f.en(0,0,0,k*PI/2,()=>f.plano(zona,0,0,.5025,.94,.351,{luz:.14,brillo:.3})))})
 // ── En la cabecera que da a la torre, el concurso del verano ──
 const premio=pinta('concurso',170,226,(w,h)=>{rect(0,0,w,h,'#fffdf2');rect(5,5,w-10,h-10,amarillo);rect(5,5,w-10,46,rojo);letra('CONCURSO',w/2,30,28,'#fff',{ancho:w*.84});letra('¿Cuántas latas',w/2,74,23,marino,{ancho:w*.86});letra('tiene la torre?',w/2,98,23,marino,{ancho:w*.86})
  for(const [x,y] of [[.5,.50],[.40,.585],[.60,.585],[.30,.67],[.5,.67],[.70,.67]]){rect(w*x-8,h*y-8,16,17,rojo);rect(w*x-8,h*y-2,16,6,'#fff4d7');punto(w*x,h*y-8,8,'#dfe5e6',2.6)}
  letra('Premio: un polo',w/2,h*.80,20,rojo,{ancho:w*.84});letra('Sin tocar, eh?',w/2,h*.90,16,marino,{ancho:w*.8,tipo:'Mano,cursive',peso:400});g.save();g.globalAlpha=.75;for(const x of [w*.2,w*.8]){g.translate(x,3);rect(-16,-5,32,13,'#f6efc9');g.translate(-x,-3)}g.restore()})
 en(2.70+.004,1.16,-.80,PI/2,()=>f.plano(premio,0,0,0,.40,.532,{brillo:.12,rz:-.025}))
}
