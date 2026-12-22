// Los tres locales del patio. El plano de 2001 pone en la misma hilera la
// discoteca, el salón de juegos (6), los billares (5) y la farmacia. El recinto
// del locutorio no aparece: su sitio, en el ala de poniente, es una deducción.
import {pcs,futbolines,billares,motos} from './patio.js'
export function construirLocales(k){
 const {frame,box,cyl,obj,beam,hit,block,quad,label,texture,floor,bricks,tiles,metalRoof,enTecho,mullion,windowRow,door,plant,bench,crt,ac,arcade,futbolin,poolTable,club,light,glass}=k
 const {PI,cos,sin}=Math,crema=0xf2e5ca,blanco=0xfff6df,azul=0x1b477d,rojo=0xc44131,limon=0xffc42c,ladrillo=0xb56f4c,madera=0x81482b,roble=0xb57d45,acero=0x9ca6a2,negro=0x243b40,verde=0x258579,pino=0xdcb274
 // Azulejo verde botella y forro de pino, los dos de las fotos de la web.
 const botella=texture(g=>{g.fillStyle='#0b1f1c';g.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=(i*7+j*13)%5;g.fillStyle=['#17423a','#1a4a41','#143b34','#1d5047','#164038'][v];g.fillRect(i*32+1,j*32+1,30,30);g.fillStyle='#ffffff1c';g.fillRect(i*32+3,j*32+3,24,3);g.fillStyle='#ffffff10';g.fillRect(i*32+3,j*32+6,4,18)}})
 const forro=texture(g=>{for(let i=0;i<8;i++){g.fillStyle=['#dfb45f','#d9ab54','#e4bc6a','#d6a64f'][(i*3)%4];g.fillRect(i*32,0,32,256);g.fillStyle='#7d531f66';g.fillRect(i*32,0,2,256);g.fillStyle='#fff3c42e';g.fillRect(i*32+3,0,2,256);g.strokeStyle='#a8732c44';for(let j=0;j<3;j++){g.beginPath();g.moveTo(i*32+8+j*7,0);g.bezierCurveTo(i*32+4+j*9,80,i*32+14+j*6,170,i*32+8+j*7,256);g.stroke()}}})
 const pared=(mat,x,z,w,h,a=0,y=.076,s=1.1)=>quad(mat,x,y+h/2,z,w,h,a,0,0,w/s,h/s)
 function campana(x,z,y=2.56){cyl(x,(y+3.3)/2+.05,z,.012,3.3-y,acero);obj('cup',x,y,z,.52,.23,.52,0xfffdf0,0,PI);beam(x,y-.12,z,.36,.03,.36,0xfff3cf)}
 function reloj(x,y,z,hora,ciudad,a=0){label(x,y,z,.42,.52,ciudad,blanco,negro,a,(g,w,h)=>{const r=w*.42,cx=w/2,cy=w*.47;g.fillStyle='#fffdf4';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.lineWidth=w*.05;g.strokeStyle='#1b477d';g.stroke();g.strokeStyle='#24282c';g.lineCap='round';for(const [an,l,b] of [[hora/12*2*PI,r*.5,w*.05],[(hora%1)*2*PI,r*.76,w*.03]]){g.lineWidth=b;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+sin(an)*l,cy-cos(an)*l);g.stroke()}g.fillStyle='#1b477d';g.textAlign='center';g.font='900 '+w*.15+'px Arial';g.fillText(ciudad,cx,h*.96)},110)}
 function lamas(w,d,h,color){for(let i=0;i<Math.floor(w/.24);i++)box(-w/2+.12+i*.24,h-.185,0,.2,.02,d-.1,i%3?color:color-0x0a0a08)}
 // Moto de carreras sobre su plataforma, con la pantalla delante.
 function moto(x,z,n){frame(x,z,0,()=>{
  block(0,-.62,.92,.5,1.92,0xf1efe6);box(0,1.36,-.36,.80,.62,.05,0x11171c);label(0,1.37,-.325,.70,.52,'moto'+n,negro,blanco,0,(g,w,h)=>{g.fillStyle='#6cc4ea';g.fillRect(0,0,w,h*.45);g.fillStyle='#3d9a4d';g.fillRect(0,h*.45,w,h);g.fillStyle='#565d66';g.beginPath();g.moveTo(w*.46,h*.45);g.lineTo(w*.54,h*.45);g.lineTo(w*.95,h);g.lineTo(w*.05,h);g.fill();g.fillStyle='#fff';for(let i=0;i<4;i++)g.fillRect(w*.49,h*(.5+i*i*.045),w*.02+i,h*.05);g.fillStyle=['#e8432e','#ffc42c','#2d6fd0'][n];g.fillRect(w*.4,h*.68,w*.2,h*.2);g.fillStyle='#ffef9c';g.font='bold '+h*.13+'px monospace';g.fillText('VUELTA '+(n+1),6,h*.15)},150)
  box(0,1.82,-.36,.90,.24,.12,[rojo,azul,0x2f8a4c][n]);label(0,1.82,-.295,.82,.18,'GRAN  PREMI',[rojo,azul,0x2f8a4c][n],limon)
  box(0,.16,.62,.78,.18,1.95,0x2f3438);box(0,.262,.62,.70,.02,1.85,0x4b5257)
  // Rueda, carenado, depósito y colín
  for(const v of [.02,1.32]){cyl(0,.50,v,.27,.13,0x1c1f21,0,PI/2);cyl(0,.50,v,.14,.145,0xd9dcd6,0,PI/2)}
  box(0,.74,.12,.36,.46,.44,0xf7f5ec,0,-.35);box(0,1.0,.10,.30,.20,.20,0x9fc6d6,0,-.6);box(0,.80,.56,.32,.26,.52,[rojo,azul,0x2f8a4c][n],0,.08);box(0,.56,.66,.24,.3,.7,0xf7f5ec);box(0,.80,1.02,.28,.10,.52,0x23282b,0,-.06);box(0,.90,1.36,.26,.14,.34,0xf7f5ec,0,-.3)
  for(const s of [-1,1]){cyl(s*.26,.99,.26,.018,.26,0x23282b,0,PI/2);box(s*.19,.70,.14,.012,.2,.34,[rojo,azul,0x2f8a4c][n],0,-.35);cyl(s*.2,.40,.86,.02,.16,acero,0,PI/2)}
  hit(0,.62,.82,1.95,1.05)
 })}
 function cascara(w,d,techo,ventana=true){
  const roof=metalRoof(0,0,w,d,3.519,techo);block(0,-d/2,w,.17,3.32,ladrillo);bricks(0,-d/2-.089,w,3.29,PI)
  for(const s of [-1,1]){block(s*w/2,0,.153,d,3.314,ladrillo);bricks(s*(w/2+.085),0,d,3.29,-s*PI/2)}
  if(ventana){box(0,2.86,-d/2+.12,w-.2,.60,.06,0xb8d6da);const n=Math.round(w/1.55);for(let i=0;i<=n;i++)box((i/n-.5)*(w-.2),2.86,-d/2+.16,.06,.66,.06,blanco);for(const y of [2.54,3.18])box(0,y,-d/2+.165,w-.18,.06,.08,blanco)}
  return roof
 }
 function recreativas(){
  const w=12.9,d=7.86;floor(0,0,w,d,0xc98a58,1.52);const roof=cascara(w,d,0xb3a99a);enTecho(roof,()=>lamas(w,d,3.519,0xe9c288))
  pared(botella,0,-d/2+.093,w-.16,2.44);pared(botella,-w/2+.083,0,d-.1,1.5,-PI/2);pared(botella,w/2-.083,0,d-.1,1.5,PI/2)
  for(const s of [-1,1]){quad(k.tile,s*(w/2-.083),2.05,0,d-.1,.95,s*PI/2,0,0,(d-.1)/.76,1.25);box(s*(w/2-.10),1.585,0,.04,.05,d-.1,blanco);windowRow(s*3.86,3.93,5.18,4,0,.61)}
  box(0,2.50,-d/2+.13,w-.2,.05,.06,blanco)
  door(0,3.93,2.44);box(0,2.893,4.034,4.24,.524,.116,rojo);label(0,2.889,4.102,4.132,.43,'RECREATIVOS',rojo,limon,0,null,343)
  for(let j=0;j<6;j++)arcade(-5.7+j,-3.2,j>2?1:0);for(let j=0;j<2;j++)arcade(-5.85,-1.5+1.1*j,j,-PI/2)
  motos.forEach(([x,z],i)=>moto(x,z,i))
  for(const [x,z] of futbolines)futbolin(x,z,0)
  // Pinball contra la pared
  frame(5.62,-.55,PI/2,()=>{for(const s of [-1,1])for(const q of [-1,1])box(s*.306,.48,q*.552,.086,.895,.087,acero);box(0,.964,0,.764,.322,1.483,limon,0,.12);box(0,1.126,0,.668,.058,1.364,verde,0,.12);box(0,1.521,-.721,.771,.739,.168,crema);label(0,1.531,-.63,.697,.572,'MAR\nAZUL',azul,limon);for(const [x,z] of [[-.147,-.131],[.171,-.28],[-.176,.252]])cyl(x,1.178-z*.118,z,.087,.048,rojo);hit(0,0,.769,1.495,1.659)})
  // Máquina de cambio, junto a la puerta
  block(-6.12,3.0,.5,.62,1.62,0x2b5f9e);label(-5.865,1.32,3.0,.5,.34,'CANVI',limon,azul,-PI/2);box(-5.86,.86,3.0,.02,.12,.26,negro)
  for(const x of [-4.3,0,4.3])for(const z of [-1.5,1.7])campana(x,z)
  plant(5.75,3.2,.86)
 }
 function billar(){
  const w=10.1,d=7.86;floor(0,0,w,d,0xc08a64,1.3);const roof=cascara(w,d,0xb3a99a);enTecho(roof,()=>lamas(w,d,3.519,0xe2b87c))
  pared(forro,0,-d/2+.093,w-.16,1.25);for(const s of [-1,1]){pared(forro,s*(w/2-.083),0,d-.1,1.25,s*PI/2);box(s*(w/2-.085),2.36,0,.02,1.96,d-.1,0xf0e2bd);windowRow(s*3.13,3.93,3.84,3,0,.61);box(s*(w/2-.1),1.345,0,.05,.05,d-.1,madera)}
  box(0,1.345,-d/2+.12,w-.18,.05,.06,madera);box(0,1.94,-d/2+.10,w-.18,1.16,.03,0x1f5a4a)
  door(0,3.93,2.36);box(0,2.893,4.034,3.4,.524,.116,0x1f5a4a);label(0,2.889,4.102,3.3,.43,'BILLARS',0x1f5a4a,blanco,0,null,343)
  for(const [x,z] of billares){poolTable(x,z);for(let j=-1;j<=1;j++){obj('cup',x+j*.62,2.14,z,.44,.24,.44,0x1f6a4c,0,PI);beam(x+j*.62,2.03,z,.32,.02,.32,0xfff3cf)}box(x,2.29,z,1.6,.05,.05,0xc9a24a);for(const s of [-1,1])cyl(x+s*.6,2.83,z,.012,1.04,acero)}
  // Taquera, marcador y tiza
  for(const x of [-1.35,1.35]){box(x,1.86,-3.79,1.05,.07,.12,madera);box(x,1.10,-3.76,1.05,.07,.18,madera);for(let i=0;i<7;i++){cyl(x-.42+i*.14,1.86,-3.74,.013,1.42,0xe0b878);cyl(x-.42+i*.14,1.26,-3.74,.019,.42,[madera,0x2a2624,azul][i%3])}}
  label(0,2.02,-3.80,1.0,.72,'marcador',0x15211d,blanco,0,(g,W,H)=>{g.fillStyle='#173028';g.fillRect(0,0,W,H);g.strokeStyle='#c9a24a';g.lineWidth=5;g.strokeRect(3,3,W-6,H-6);g.fillStyle='#f5efdc';g.textAlign='center';g.font='900 '+H*.16+'px Arial';g.fillText('ANAHÍ',W*.28,H*.26);g.fillText('DANI',W*.72,H*.26);g.font='900 '+H*.42+'px Arial';g.fillText('7',W*.28,H*.76);g.fillText('5',W*.72,H*.76);g.fillRect(W*.495,H*.14,2,H*.7)},170)
  bench(-4.45,1.2,2.6,-PI/2);bench(4.45,1.2,2.6,PI/2)
  // Repisa alta para los vasos
  for(const s of [-1,1]){box(s*3.7,1.12,-3.62,1.7,.05,.36,roble);hit(s*3.7,-3.62,1.7,.36,1.15);cyl(s*3.4,1.23,-3.6,.04,.17,[0xd9822b,0x9bd3e6][s>0?1:0]);box(s*3.95,1.18,-3.6,.08,.07,.08,0x3c7fc4)}
  plant(-4.4,3.25,.8)
 }
 // Silla de plástico de bar, azul o blanca, como en la foto del local de Internet.
 function silla(x,z,a,c){frame(x,z,a,()=>{box(0,.47,0,.46,.045,.44,c);for(let i=-2;i<=2;i++)box(i*.092,.72,.225,.062,.36,.026,c,0,.16);box(0,.93,.262,.47,.09,.045,c,0,.16);box(0,.555,.20,.46,.05,.04,c,0,.16);for(const s of [-1,1]){box(s*.235,.66,.02,.04,.04,.44,c);for(const t of [-1,1])box(s*.2,.27,t*.18,.045,.42,.045,c,0,-t*.1,s*.07);box(s*.232,.56,-.17,.035,.2,.04,c)}if(c!==blanco)label(0,.935,.295,.13,.075,'●',c,blanco,0,(g,w,h)=>{g.fillStyle='#1d4fa3';g.fillRect(0,0,w,h);g.beginPath();g.arc(w/2,h/2,w*.42,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(w/2,h/2,w*.36,PI,0);g.fillStyle='#d62f35';g.fill()},60);hit(0,.02,.46,.46,1.0)})}
 function locutorio(){
  const w=14.971,d=14.2;floor(0,0,w,d,0xdc9068,1.2);floor(0,8.48,14.972,2.756,0xdac6a6,1.148,.077)
  const roof=metalRoof(0,0,14.961,d,3.546,0xab9e8e);enTecho(roof,()=>lamas(w,d,3.546,0xecc78c))
  block(0,-7.062,14.958,.157,3.286,ladrillo);bricks(0,-7.147,14.958,3.281,PI);pared(forro,0,-6.979,14.8,3.1,0,.076,1.5)
  block(-7.48,0,.127,d,3.278,ladrillo);bricks(-7.551,0,d,3.26,PI/2);block(7.43,0,.153,d,3.278,crema);tiles(-7.407,0,14.18,3.1,-PI/2);tiles(7.337,0,14.155,3.1,PI/2)
  windowRow(-3.92,7.1,7.138,5);door(.921,7.1,2.458);windowRow(4.836,7.1,5.251,4);label(.912,2.921,7.159,3.6,.418,'LOCUTORIO   ·   INTERNET',azul,blanco,0,null,343)
  for(const z of [-2.856,2.857]){mullion(.333,z);hit(.333,z,.144,.144)}
  for(const x of [-4.6,-1.1,2.4,5.6])for(const z of [-3.9,.0,4.2])campana(x,z,2.6)
  // Mesa doble de pino, con el tablero alto en medio
  const M=-.95,L=8.1,U=-1.9
  box(U,.75,M,L,.05,1.76,pino);box(U,.80,M,L+.06,1.34,.10,pino);box(U,1.49,M,L+.10,.05,.36,0xe8c48a);hit(U,M,L,1.70,1.5)
  for(let i=0;i<=4;i++)for(const s of [-1,1])box(U-L/2+i*L/4,.39,M+s*.45,.05,.70,.82,0xcf9f5d)
  pcs.forEach(([u,v,a],i)=>frame(u,v,a,()=>{
   crt(-.16,-.10,.79);label(-.16,1.054,.133,.32,.222,'PC '+(i+1),azul,blanco,0,(g,W,H)=>{g.fillStyle=['#1573a0','#1b7769','#21407d'][i%3];g.fillRect(0,0,W,H);g.fillStyle='#bad6d3';g.fillRect(0,H-4,W,4);g.fillStyle='#f9cd58';for(let j=0;j<3;j++)g.fillRect(4,4+j*10,6,6);g.fillStyle='#fff9de';g.textAlign='center';g.font='bold 17px monospace';g.fillText('0'+(i+1),W*.58,H*.63)},86)
   box(.42,1.01,-.10,.20,.46,.44,0x24272b);box(.42,1.13,.125,.15,.03,.012,0x4a5056);cyl(.42,.98,.125,.015,.012,0x7ddc8c,PI/2)
   box(.2,.785,.27,.10,.02,.06,0xe9e3cf)
   silla(-.10,.98+.06*(i%3),.10*(i%2?1:-1),i%3===1?blanco:0x1d4fa3)
  }))
  label(U,1.18,M+.056,1.5,.24,'@   INTERNET',azul,limon);label(U,1.18,M-.056,1.5,.24,'@   INTERNET',azul,limon,PI)
  // Cabinas numeradas al fondo
  for(let i=0;i<4;i++)frame(-6.3+i*1.5,-6.25,0,()=>{
   for(const s of i?[1]:[-1,1])block(s*.75,0,.08,1.42,2.35,roble);box(0,2.36,0,1.56,.10,1.46,madera);box(0,2.55,.70,1.44,.28,.06,azul);label(0,2.55,.735,.34,.24,'0'+(i+1),limon,azul)
   box(.36,1.28,.70,.70,2.2,.03,0x9ccbd6,0,0,0,glass);box(.02,1.28,.70,.05,2.24,.05,blanco);box(.70,1.28,.70,.05,2.24,.05,blanco);hit(.36,.70,.72,.08,2.3)
   box(0,1.42,-.62,.44,.62,.12,0x2f8a86);box(-.12,1.46,-.52,.09,.44,.08,0x1b2226);box(.10,1.56,-.55,.18,.10,.02,0xb9d9a0);for(let a=0;a<3;a++)for(let b=0;b<4;b++)box(.04+a*.06,1.44-b*.055,-.55,.042,.036,.02,blanco);box(0,1.02,-.55,.7,.04,.3,roble);box(.2,1.055,-.52,.2,.03,.24,limon)
   cyl(0,.50,-.12,.17,.05,rojo);cyl(0,.28,-.12,.03,.42,acero);beam(0,2.28,0,.5,.02,.2,0xfff3cf)
  })
  // Los relojes de las llamadas y el mapa
  ;[[9.3,'LONDON'],[10.3,'BERLIN'],[10.3,'BCN'],[4.3,'NEW YORK']].forEach(([h,c],i)=>reloj(1.35+i*.62,2.45,-6.96,h,c))
  label(2.3,1.45,-6.95,2.3,1.2,'mapamundi',0x2d6fa8,blanco,0,(g,W,H)=>{g.fillStyle='#3c86bd';g.fillRect(0,0,W,H);g.strokeStyle='#ffffff40';for(let i=1;i<8;i++){g.beginPath();g.moveTo(W*i/8,0);g.lineTo(W*i/8,H);g.moveTo(0,H*i/8);g.lineTo(W,H*i/8);g.stroke()}g.fillStyle='#f0d99a';for(const p of ['4,18 24,10 32,20 24,34 18,46 8,30','22,50 32,54 30,74 25,90 21,66','44,14 56,10 58,24 47,32 42,26','44,38 58,38 62,54 54,80 48,64 42,48','58,10 90,10 94,28 82,46 74,56 66,40 58,26','80,66 92,64 93,80 82,80'])g.fill(new Path2D('M'+p.split(' ').map(q=>{const [x,y]=q.split(',');return W*x/100+' '+H*y/100}).join('L')+'Z'));g.fillStyle='#d62f35';g.beginPath();g.arc(W*.465,H*.29,5,0,7);g.fill()},260)
  // Mostrador, tarifas y tarjetas
  block(-4.6,4.6,3.0,.66,.98,pino);box(-4.6,1.075,4.6,3.12,.06,.78,0xe8c48a);crt(-5.4,4.55,1.10,PI);for(let j=0;j<7;j++)box(-4.6+j*.2,1.22,4.66,.16,.22,.02,[verde,limon,azul,rojo][j%4],0,-.2);label(-4.4,.60,4.94,1.9,.34,'TARGETES',azul,blanco)
  label(-7.38,1.95,4.6,1.5,1.0,'TARIFES',azul,blanco,-PI/2,(g,W,H)=>{g.fillStyle='#16357a';g.fillRect(0,0,W,H);g.fillStyle='#ffd21c';g.font='900 '+H*.17+'px Arial';g.textAlign='center';g.fillText('TARIFES',W/2,H*.2);g.fillStyle='#fff';g.font='700 '+H*.11+'px Arial';['Espanya   0,20','Europa   0,35','Món   0,60','Internet  1 h   2,00'].forEach((t,i)=>g.fillText(t,W/2,H*(.38+i*.16)))},230)
  // Expositor de postales, mesa de espera y fotocopiadora
  frame(4.3,3.1,.4,()=>{cyl(0,.86,0,.03,1.62,acero);cyl(0,.12,0,.27,.06,negro);for(let c=0;c<4;c++)frame(0,0,c*PI/2,()=>{for(let i=0;i<4;i++)for(const s of [-1,1]){box(s*.105,.72+i*.25,.17,.19,.20,.014,[0x3c9ad0,limon,rojo,0x2f8a4c,blanco,0xf08a24][(i*3+c+s+1)%6],0,-.12);box(s*.105,.63+i*.25,.185,.2,.03,.05,acero)}});hit(0,0,.62,.62,1.7)})
  cyl(4.7,.72,-4.6,.5,.04,pino);cyl(4.7,.40,-4.6,.05,.62,acero);cyl(4.7,.11,-4.6,.26,.05,negro);hit(4.7,-4.6,.9,.9,.75);for(const [a,c] of [[.3,0x1d4fa3],[2.5,blanco],[4.4,0x1d4fa3]])silla(4.7-sin(a)*.82,-4.6+cos(a)*.82,a,c);box(4.6,.755,-4.5,.26,.02,.34,rojo,.4);box(4.85,.755,-4.72,.24,.02,.32,azul,-.5)
  block(3.2,-6.45,1.0,.74,.92,0xd9d8cc);box(3.2,1.03,-6.45,1.04,.08,.78,0x4a5257);box(3.2,1.10,-6.5,.8,.05,.56,0xecebe0);box(3.55,1.11,-6.14,.3,.03,.14,0x2f8a86)
  // Espera, nevera de refrescos y plantas
  bench(6.7,1.4,2.8,PI/2);bench(6.7,-2.2,2.8,PI/2)
  block(6.85,4.9,.9,.98,1.95,0x1d4fa3);frame(6.39,4.9,PI/2,()=>{box(-.12,1.22,.01,.62,1.35,.02,0x0f2036);for(let a=0;a<4;a++)for(let b=0;b<4;b++)cyl(-.33+a*.14,.76+b*.32,.03,.045,.17,[rojo,azul,0x2f8a4c,0xf08a24][(a+b)%4]);label(0,1.9,.02,.8,.16,'FRESC',limon,azul)})
  for(const [x,z] of [[5.9,6.3],[-6.6,6.3],[6.6,-6.2]])plant(x,z,.92)
 }
 return {recreativas,billar,locutorio}
}
