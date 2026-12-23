// El álbum de cromos: 48 dibujos a ceras. Vienen de tres en tres en sobres que se ganan jugando.
// Un cromo nuevo es una línea más en CROMOS.
import {dibujar,estampa} from './lapices.js'
import {monigote} from './monigotes.js'
import {BICHOS,NOMBRES_BICHOS,TRASTOS as O,SITIOS as S} from './dibujos.js'
import {COLOR as C,cielo,suelo,sol,luna,mar,pino,luciernaga,farol,sobre,lata,gato} from './fondos.js'
const {PI,sin,cos,min,max,random}=Math,W=120,H=132
export const NOMBRES=['Pau','Noa','Dani','Àlex','Iris','Martí','Laia','Pol','Nora','Jan','Núria','Mireia','Leo','Cesc','Ada','Biel','Alba','Teo','Nil','Elsa','Aina','Ferran','Ona','Roc']
const P=(d,i,o={})=>monigote(d,i,{x:60,y:128,h:118,cara:'sonrisa',...o})
// Cada vecino, con lo suyo en la mano y su fondo.
const gente=[
 ['#ffd1dc',d=>{P(d,0,{cara:'risa',md:[30,-54]});O.tiza(d,97,66,.72)}],
 ['#cfe8ff',d=>{P(d,1,{cara:'guino',mi:[-30,-58]});O.corazon(d,24,60,.55)}],
 ['#d9f2c4',d=>{P(d,2,{cara:'risa',md:[34,-62]});O.pala(d,98,52,.72)}],
 ['#ffe2b0',d=>{P(d,3,{mi:[-20,-50],md:[24,-52]});d.raya('M36 66L88 58','#d99a50',{g:11}).linea('M36 60Q62 50 88 52L90 63Q62 72 38 72Z')}],
 ['#bfe9f2',d=>{P(d,4,{cara:'risa',md:[28,-34]});O.cubo(d,96,94,.72)}],
 ['#e2efb8',d=>{P(d,5,{cara:'asombro',mi:[-16,-74],md:[18,-74]});O.prismaticos(d,60,50,.62)}],
 ['#f2d2f0',d=>{P(d,6,{cara:'cerrada',mi:[-22,-44],md:[26,-56]});d.forma('M30 82Q36 66 50 72Q58 62 70 70Q82 74 76 88Q66 98 54 92Q36 98 30 82Z','#d98a4a').ovalo(53,81,5,5,'#5a3a28').raya('M70 74L104 48','#8a5a38',{g:5}).linea('M54 80L104 47')}],
 ['#ffd6b0',d=>{P(d,7,{cara:'guino',md:[32,-66]});lata(d,96,60,20,25,C.rojo,.2)}],
 ['#fbe0c8',d=>{P(d,8,{cara:'risa',mi:[-28,-30]});d.forma('M8 92L40 92L40 122L8 122Z','#c9764a').linea('M18 92L18 86L30 86L30 92M8 104L40 104')}],
 ['#d4d8f6',d=>{P(d,9,{md:[24,-46]});d.forma('M72 66L110 62L112 88L74 90Z','#3a3f56').ovalo(83,77,6,6,'#aeb9c6').ovalo(101,75,6,6,'#aeb9c6').linea('M104 62L112 44')}],
 ['#c9efe0',d=>{P(d,10,{cara:'enfado',mi:[-32,-60]});O.pala(d,20,54,.72,'#3f8a52')}],
 ['#fff0b8',d=>{P(d,11,{cara:'risa',md:[32,-52]});sobre(d,97,66,34,-.15)}],
 ['#c4e4ff',d=>{P(d,12,{cara:'risa',mi:[-26,-56]});O.polo(d,26,56,.72)}],
 ['#e4d4f6',d=>{P(d,13,{cara:'risa',mi:[-9,-84],md:[10,-84]})}],
 ['#5a63a4',d=>{for(const [x,y] of [[20,24],[98,34],[14,70],[106,84]])luciernaga(d,x,y,5);P(d,14,{cara:'asombro',mi:[-18,-46],md:[20,-46]});O.tarro(d,61,76,.62)}],
 ['#e9dcc0',d=>{P(d,15,{md:[28,-36]});O.petanca(d,96,96,.72)}],
 ['#ffd9c2',d=>{P(d,16,{cara:'cerrada',x:70});gato(d,30,128,.62)}],
 ['#a9def2',d=>{P(d,17,{cara:'risa',mi:[-32,-70],md:[32,-70]});d.ovalo(60,100,31,12,'#ffcf3a').raya('M34 98L40 104M52 109L60 111M80 105L88 99','#ef5a48',{g:6})}],
 ['#9fd8ee',d=>{P(d,18,{cara:'asombro'});BICHOS.gaviota(d,96,28,.56)}],
 ['#b4e6ea',d=>{P(d,19,{cara:'guino',md:[30,-40]});d.forma('M92 82Q110 86 106 118Q96 124 86 116Q82 96 92 82Z','#ffcf3a').linea('M92 92L92 114M99 92L99 114')}],
 ['#d2ecff',d=>{P(d,20,{cara:'pena',mi:[-20,-42],md:[22,-42]});O.hielo(d,61,82,.66)}],
 ['#cdeaf8',d=>{P(d,21,{cara:'risa',md:[24,-70]});d.linea('M86 62L100 34');O.cometa(d,100,26,.60)}],
 ['#4f5a9c',d=>{O.guirnalda(d,60,20,1.7);P(d,22,{cara:'risa',mi:[-28,-84],md:[28,-84],h:104})}],
 ['#ffe0b8',d=>{P(d,23,{cara:'guino',md:[30,-58]});S.pizzeria(d,96,58,.62)}]
]
const FB={lagartija:'#f0dcc0',ardilla:'#dcefc0',abubilla:'#cfe8ff',cotorra:'#ffe6b8',gaviota:'#a9dcf4',cangrejo:'#ffe2b0',erizo:'#5a63a4',mariposa:'#cdeeb8',libelula:'#c8ecf4',caracol:'#d4eebc',rana:'#6a78b8',murcielago:'#46518f'}
const sitio=(f,h)=>[f,d=>{h(d)}]
const lugares=[
 ['La torre','#bfe4fa',d=>{suelo(d,C.tierra,.82);pino(d,18,118,60);pino(d,104,120,54);S.torre(d,60,74,1.42)}],
 ['El tobogán','#c6f0f4',d=>{sol(d,96,24,11);S.tobogan(d,58,74,1.5)}],
 ['La verbena','#46518f',d=>{luna(d,98,20,10);S.escenario(d,60,80,1.5)}],
 ['Jonás','#e6cdf2',d=>{S.disco(d,60,80,1.55)}],
 ['El súper','#fff0bf',d=>{S.super(d,60,76,1.5)}],
 ['La Murtra','#bfe9f8',d=>{sol(d,20,20,10);S.playa(d,60,76,1.55)}],
 ['La pizzería','#ffd9c2',d=>{S.pizzeria(d,60,72,1.6)}],
 ['El pinar','#cfeec4',d=>{suelo(d,C.tierra,.78);pino(d,34,118,96);pino(d,92,122,82);O.piedra(d,64,118,.42)}]
]
const brillo=[
 ['El gato','#ffd35a',d=>gato(d,60,112,1.25)],
 ['Mar','#ffc2d4',d=>{mar(d,.50,.86);d.forma('M44 126Q34 74 60 70Q86 74 76 126Z','#ef5a6a').ovalo(60,48,20,21,'#f0b98a').forma('M40 52Q32 20 60 22Q90 20 80 52Q78 34 60 34Q42 34 40 52Z','#4a3040').punto(53,50,2).punto(67,50,2).linea('M54 58Q60 63 66 58').raya('M44 26Q60 20 76 26','#4aa9d8',{g:5})}],
 ['La Ballena','#a9e0ff',d=>{mar(d,.62,1);S.ballena(d,56,70,1.45)}],
 [null,'#ffe08a',d=>{P(d,'yo',{cara:'risa',mi:[-30,-72],md:[30,-72]})}]
]
export const CROMOS=[
 ...gente.map(([f,h],i)=>({nombre:NOMBRES[i],grupo:'gente',f,h})),
 ...Object.entries(BICHOS).map(([k,h])=>({nombre:NOMBRES_BICHOS[k],grupo:'bichos',f:FB[k],h:d=>h(d,60,72,1.42)})),
 ...lugares.map(([nombre,f,h])=>({nombre,grupo:'sitios',f,h})),
 ...brillo.map(([nombre,f,h])=>({nombre,grupo:'brillo',f,h}))
].map((c,i)=>({n:i+1,...c}))
let yo='Anahí'
export const ponerYo=n=>{if(n!==yo){yo=n;for(const k of hechos.keys())if(k.startsWith('48|'))hechos.delete(k)}}
export const nombreCromo=c=>c.nombre||yo

const hechos=new Map()
// El cromo entero, con su marco, su número y su nombre.
export function cartaCromo(n,E=2){
 const k=n+'|'+E;if(hechos.has(k))return hechos.get(k)
 const q=CROMOS[n-1],c=document.createElement('canvas'),L=132,A=176;c.width=L*E;c.height=A*E;const x=c.getContext('2d');x.scale(E,E)
 const caja=(X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,r)}
 caja(0,0,L,A,7);x.fillStyle='#fffdf6';x.fill()
 x.save();caja(6,6,W,H+10,4);x.clip()
 if(q.grupo==='brillo'){const g=x.createLinearGradient(0,0,L,A);for(let i=0;i<=8;i++)g.addColorStop(i/8,['#ffe9a8','#ffd1e4','#c9ecff','#d4ffd9'][i%4]);x.fillStyle=g;x.fillRect(0,0,L,A);x.globalAlpha=.5;x.fillStyle='#fff';for(let i=-9;i<18;i++){x.beginPath();x.moveTo(i*15,0);x.lineTo(i*15+6,0);x.lineTo(i*15+66,A);x.lineTo(i*15+60,A);x.fill()}x.globalAlpha=1}
 else{x.fillStyle=q.f;x.fillRect(0,0,L,A)}
 const d=dibujar(q.h,{w:W,h:H,semilla:n*17+3});x.drawImage(estampa(d,{escala:E,fondo:false}),6,10,W,H);x.restore()
 x.strokeStyle='#34365a';x.lineWidth=2;caja(6,6,W,H+10,4);x.stroke()
 const nombre=nombreCromo(q);x.fillStyle='#22254a';x.textAlign='center';x.textBaseline='middle';let t=17;do x.font=`900 ${t}px Rotulo,Arial`;while(x.measureText(nombre).width>84&&t-->9);x.fillText(nombre,L/2+13,161.5)
 x.fillStyle=q.grupo==='brillo'?'#e8a92c':{gente:'#ef5a48',bichos:'#3f8a52',sitios:'#1f55a8'}[q.grupo];x.beginPath();x.arc(17,160,10.5,0,2*PI);x.fill();x.fillStyle='#fff';x.font='900 12px Rotulo,Arial';x.fillText(String(n),17,160.7)
 hechos.set(k,c);return c
}
// El sobre: papel brillante con los bordes dentados. `tapa` es la tira que se rasga.
export const arteSobre=(()=>{const h={};return parte=>{if(h[parte])return h[parte];const L=150,A=206,E=2.4,c=document.createElement('canvas'),y0=parte==='tapa'?0:parte==='cuerpo'?30:0,y1=parte==='tapa'?34:A;c.width=L*E;c.height=(y1-y0)*E;const x=c.getContext('2d');x.scale(E,E);x.translate(0,-y0)
 const diente=8,borde=()=>{x.beginPath();x.moveTo(0,5);for(let i=0;i<L;i+=diente){x.lineTo(i+diente/2,0);x.lineTo(i+diente,5)}x.lineTo(L,A-5);for(let i=L;i>0;i-=diente){x.lineTo(i-diente/2,A);x.lineTo(i-diente,A-5)}x.closePath()}
 if(parte==='tapa'){x.beginPath();x.moveTo(-2,-2);x.lineTo(L+2,-2);for(let i=L;i>=0;i-=7)x.lineTo(i,31+((i*7)%5)-2);x.closePath();x.clip()}else if(parte==='cuerpo'){x.beginPath();x.moveTo(-2,A+2);x.lineTo(-2,33);for(let i=0;i<=L;i+=7)x.lineTo(i,31+((i*7)%5)-2);x.lineTo(L+2,A+2);x.closePath();x.clip()}
 borde();const g=x.createLinearGradient(0,0,L,A);for(const [u,k] of [[0,'#ffd33f'],[.28,'#ff8f3a'],[.5,'#f2574a'],[.72,'#e0467c'],[1,'#7a4fc4']])g.addColorStop(u,k);x.fillStyle=g;x.fill();x.save();x.clip()
 x.globalAlpha=.17;x.fillStyle='#fff';for(let i=0;i<9;i++){x.beginPath();x.moveTo(75,112);x.arc(75,112,190,i/9*2*PI,(i+.5)/9*2*PI);x.fill()}x.globalAlpha=1
 for(const y of [9,A-24]){x.fillStyle='#0002';for(let i=3;i<L;i+=6)x.fillRect(i,y,1.6,15);x.fillStyle='#fff5';for(let i=5;i<L;i+=6)x.fillRect(i,y,1.2,15)}
 x.fillStyle='#fffdf6';x.beginPath();x.ellipse(75,106,57,46,0,0,2*PI);x.fill();x.drawImage(estampa(dibujar(d=>S.ballena(d,60,52,1.34),{w:120,h:96,semilla:8}),{escala:E,fondo:false}),15,58,120,96)
 x.textAlign='center';x.font='900 25px Rotulo,Arial';x.lineJoin='round';x.lineWidth=6;x.strokeStyle='#22254a';x.strokeText('CROMOS',75,170);x.fillStyle='#ffe25a';x.fillText('CROMOS',75,170)
 const b=x.createLinearGradient(0,0,L,60);b.addColorStop(.2,'#fff0');b.addColorStop(.42,'#ffffff66');b.addColorStop(.5,'#fff0');x.fillStyle=b;x.fillRect(0,0,L,A);x.restore();return h[parte]=c}})()
export const dorso=(()=>{let c;return ()=>{if(c)return c;c=document.createElement('canvas');c.width=264;c.height=352;const x=c.getContext('2d');x.scale(2,2);x.beginPath();x.roundRect(0,0,132,176,7);x.fillStyle='#fffdf6';x.fill();x.beginPath();x.roundRect(6,6,120,164,4);x.fillStyle='#1f55a8';x.fill();x.save();x.clip();x.strokeStyle='#ffffff2e';x.lineWidth=7;for(let i=-12;i<14;i++){x.beginPath();for(let j=0;j<=12;j++){const X=i*22+j*14,Y=j*16+5*sin(j*1.6);j?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}x.restore();x.drawImage(estampa(dibujar(d=>S.ballena(d,46,46,1.2),{w:100,h:92,semilla:3}),{escala:2,fondo:false}),16,42,100,92);return c}})()

export const copia=c=>{const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);return k}
export function crearCromos(K,M,V,guardar){
 const tengo=()=>Object.keys(V.cromos).length,repes=()=>Object.values(V.cromos).reduce((a,n)=>a+n-1,0),faltan=()=>CROMOS.filter(c=>!V.cromos[c.n])
 function saca(){
  // Los que faltan salen más; los brillantes, menos.
  const pesos=CROMOS.map(c=>(V.cromos[c.n]?1:2.6)*(c.grupo==='brillo'?.4:1)),suma=pesos.reduce((a,b)=>a+b,0);let r=random()*suma
  for(let i=0;i<pesos.length;i++)if((r-=pesos[i])<=0)return CROMOS[i];return CROMOS[0]
 }
 function abre(){const l=[];while(l.length<3){const c=saca();if(!l.some(o=>o.c===c))l.push({c})}
  for(const o of l){o.nuevo=!V.cromos[o.c.n];V.cromos[o.c.n]=(V.cromos[o.c.n]||0)+1}V.sobres=max(0,V.sobres-1);guardar();return l}
 // El sobre en pantalla: un toque lo rasga y salen los tres; otro los guarda.
 function abrirSobre(capa,alFin){
  const el=document.createElement('div');el.className='abreSobre';el.innerHTML='<div class="sobrecito"><i class="sobreAlto"></i><i class="sobreBajo"></i></div><div class="abanico"></div>';capa.append(el);el.querySelector('.sobreAlto').append(copia(arteSobre('tapa')));el.querySelector('.sobreBajo').append(copia(arteSobre('cuerpo')))
  const [sobre,mano]=el.children,quieto=!!K.prefs.quieto;let fase='cerrado',t=0,cartas=[],fin=false
  const anima=(e,k,o)=>quieto?null:e.animate(k,{easing:'ease-out',fill:'backwards',...o})
  anima(sobre,[{translate:'26vw 30vh',rotate:'-7deg',scale:.7},{translate:'0 -8px',rotate:'3deg',scale:1.06,offset:.66},{translate:'0 0',rotate:'0deg',scale:1}],{duration:420})
  function rasga(){fase='sale';t=0;M.sonar('rasgaSobre');el.classList.add('roto')
   anima(sobre.firstChild,[{translate:'0 0',rotate:'0deg',opacity:1},{translate:'70px -90px',rotate:'70deg',opacity:1,offset:.6},{translate:'110px 60px',rotate:'150deg',opacity:0}],{duration:620,fill:'forwards'});if(quieto)sobre.firstChild.style.opacity=0
   cartas=abre().map((o,i)=>{const b=document.createElement('div');b.className='cromoVuelto'+(o.nuevo?' nuevo':'');b.append(copia(dorso()),copia(cartaCromo(o.c.n,3)));b.style.setProperty('--i',i-1);mano.append(b);o.b=b;o.sale=.24+i*.15;o.gira=.95+i*.30;return o})
  }
  function avanzar(dt){t+=dt
   if(fase!=='sale')return
   for(const [i,o] of cartas.entries()){
    if(!o.fuera&&t>=o.sale){o.fuera=true;o.b.classList.add('fuera');M.sonar('cromo',{tono:1+.05*i});anima(o.b,[{translate:'0 20vh',scale:.55,rotate:'0deg'},{translate:`calc(var(--i)*(var(--w) + 16px)) -26px`,scale:1.05,offset:.72},{translate:`calc(var(--i)*(var(--w) + 16px)) 0`,scale:1}],{duration:380})}
    if(!o.vuelta&&t>=o.gira){o.vuelta=true;M.sonar('cromo',{tono:1.25+.07*i});if(o.nuevo)M.sonar('chispita',{delay:.12,tono:.9+.09*i})
     const da=()=>{o.b.classList.add('vuelta');if(o.nuevo)anima(o.b,[{scale:'.05 1'},{scale:'1.12 1.12',offset:.55},{scale:'1 1'}],{duration:300});else anima(o.b,[{scale:'.05 1'},{scale:'1 1'}],{duration:190})}
     const a=anima(o.b,[{scale:'1 1'},{scale:'.05 1.05'}],{duration:120,easing:'ease-in'});a?a.onfinish=da:da()}
   }
   if(t>2.0)fase='mira'
  }
  function toca(){if(fin)return;if(fase==='cerrado'){if(t>.30||quieto)rasga();return}
   if(fase==='sale'){for(const o of cartas){o.fuera=o.vuelta=true;o.b.classList.add('fuera','vuelta')}fase='mira';return}
   guarda()}
  function guarda(){if(fin)return;fin=true;M.sonar('hojaVuela');const m=document.getElementById('more').getBoundingClientRect()
   cartas.forEach((o,i)=>{const b=o.b.getBoundingClientRect(),X=m.left+m.width/2-b.left-b.width/2,Y=m.top+m.height/2-b.top-b.height/2;anima(o.b,[{translate:`calc(var(--i)*(var(--w) + 16px)) 0`,scale:1},{translate:`calc(var(--i)*(var(--w) + 16px) + ${X}px) ${Y}px`,scale:.05,rotate:'60deg'}],{duration:330,delay:i*60,easing:'cubic-bezier(.5,0,.9,.6)',fill:'both'})})
   K.despues(quieto?0:.46,()=>{quita();alFin()})}
  function quita(){el.remove()}
  return {toca,avanzar,quita,centro:true,deja(){if(fase==='cerrado'){quita();alFin()}else guarda()},get fase(){return fase},get cartas(){return cartas.map(o=>o.c.n)}}
 }
 // Un cromo que alguien da en mano, sin sobre: cae boca abajo, se gira y se guarda.
 function regala(n,capa,alFin){
  const nuevo=!V.cromos[n],el=document.createElement('div'),b=document.createElement('div'),quieto=!!K.prefs.quieto;V.cromos[n]=(V.cromos[n]||0)+1;guardar()
  el.className='abreSobre deMano';b.className='cromoVuelto fuera'+(nuevo?' nuevo':'');b.style.setProperty('--i',0);b.append(copia(dorso()),copia(cartaCromo(n,3)));el.append(b);capa.append(el);el.onpointerdown=e=>{e.stopPropagation();toca()}
  const anima=(e,k,o)=>quieto?null:e.animate(k,{easing:'ease-out',fill:'backwards',...o});let t=0,vuelto=false,fin=false
  M.sonar('cromo');anima(b,[{translate:'18vw -34vh',rotate:'50deg',scale:.5},{translate:'0 10px',rotate:'-5deg',scale:1.12,offset:.7},{translate:'0 0',rotate:'0deg',scale:1.06}],{duration:460})
  function gira(){if(vuelto)return;vuelto=true;M.sonar('cromo',{tono:1.3});M.sonar('chispita',{delay:.1});const da=()=>{b.classList.add('vuelta');anima(b,[{scale:'.05 1.1'},{scale:'1.2 1.2',offset:.5},{scale:'1.06 1.06'}],{duration:320})},a=anima(b,[{scale:'1.06 1.06'},{scale:'.05 1.1'}],{duration:120,easing:'ease-in'});a?a.onfinish=da:da()}
  function guarda(){if(fin)return;fin=true;M.sonar('hojaVuela');anima(b,[{translate:'0 0',scale:1.06,opacity:1},{translate:'0 -46vh',scale:.4,rotate:'30deg',opacity:0}],{duration:300,easing:'cubic-bezier(.5,0,.9,.6)',fill:'both'});K.despues(quieto?0:.32,()=>{el.remove();alFin()})}
  function toca(){if(!vuelto){if(t>.35)gira()}else if(t>1.3)guarda()}
  return {toca,avanzar(dt){t+=dt;if(!vuelto&&t>.85)gira()},quita(){el.remove()},deja:guarda}
 }
 // Un cambio: das dos repes y te dan uno que no tenías.
 const cambiable=()=>repes()>=2&&faltan().length>0
 function cambiar(){if(!cambiable())return null
  const da=[];for(const c of [...CROMOS].sort((a,b)=>(V.cromos[b.n]||0)-(V.cromos[a.n]||0)))while(da.length<2&&V.cromos[c.n]>1){V.cromos[c.n]--;da.push(c)}
  const f=faltan(),c=f[random()*f.length|0];V.cromos[c.n]=1;guardar();return {da,c}}
 return {tengo,repes,faltan,abrirSobre,regala,cambiable,cambiar,total:CROMOS.length}
}
