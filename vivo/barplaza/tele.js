// La tele del rincón (partido de verano, anuncios y el documental de las tres) y la pizarra de la pared.
import * as T from 'three'
const {sin,cos,PI,min,max,abs,floor,random}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v)),suave=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k,azar=n=>{const s=sin(n*127.1)*43758.5453;return s-floor(s)}
const W=320,A=228
// Una jugada, de punta a punta: por dónde va el balón [segundo, x, y, bote]. El campo mide 0–1 en las dos.
const JUGADAS={
 gol:[[0,.22,.55,0],[1.3,.38,.32,.1],[2.4,.50,.62,.05],[3.5,.66,.30,.18],[4.5,.78,.58,.1],[5.4,.86,.46,0],[5.85,.985,.50,.5],[6.2,1.0,.50,.2],[9,1.0,.51,0]],
 uy:[[0,.30,.40,0],[1.2,.44,.66,.1],[2.5,.62,.44,.15],[3.6,.80,.62,.05],[4.5,.87,.50,0],[4.95,.975,.405,.9],[5.5,.88,.12,1.1],[6.4,.74,.05,.1],[9,.60,.20,0]]
}
const en=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],k=suave((t-a[0])/(b[0]-a[0]));return [mez(a[1],b[1],k),mez(a[2],b[2],k),a[3]*0+b[3]*4*k*(1-k)]}
export function crearTele(bar,cosas){
 const cv=document.createElement('canvas');cv.width=W;cv.height=A;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(.492,.348),new T.MeshBasicMaterial({map:tx,toneMapped:false,color:'#dfe6ea'}));m.name='Tele del bar';m.position.set(0,.018,.0415);const soporte=new T.Group();soporte.position.set(-1.72,2.30,6.05);soporte.rotation.y=-2.30;soporte.add(m);cosas.I.add(soporte)
 const punto=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},letras=(t,x,y,n,c='#fff',al='center')=>{g.font='800 '+n+'px Arial,sans-serif';g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
 let marca=[0,0],minuto=63
 // El campo en perspectiva: x a lo largo, y hacia el fondo.
 const P=(x,y,h=0,cx=.5)=>{const f=1-.42*y;return [W/2+(x-cx)*W*1.55*f,A*.96-A*.62*y**.86-h*36*f,f]}
 function jugador(x,y,cx,c,c2,t,corre,brazos=0){const [X,Y,f]=P(x,y,0,cx),h=30*f,p=sin(t*13+x*40)*corre;g.lineCap='round';g.strokeStyle='#1c3a18';g.globalAlpha=.35;g.lineWidth=5*f;g.beginPath();g.moveTo(X-5*f,Y+1);g.lineTo(X+8*f,Y+1);g.stroke();g.globalAlpha=1
  g.strokeStyle='#e0a070';g.lineWidth=3.4*f;g.beginPath();g.moveTo(X,Y-h*.45);g.lineTo(X+p*7*f,Y);g.moveTo(X,Y-h*.45);g.lineTo(X-p*7*f,Y);g.stroke();g.strokeStyle=c2;g.lineWidth=6.5*f;g.beginPath();g.moveTo(X,Y-h*.42);g.lineTo(X,Y-h*.50);g.stroke();g.strokeStyle=c;g.lineWidth=8*f;g.beginPath();g.moveTo(X,Y-h*.56);g.lineTo(X,Y-h*.80);g.stroke()
  g.strokeStyle='#e0a070';g.lineWidth=2.6*f;g.beginPath();for(const s of [-1,1]){g.moveTo(X+s*4*f,Y-h*.80);g.lineTo(X+s*9*f,Y-h*(brazos?1.18:.55)+p*3*s)}g.stroke();punto(X,Y-h*1.02,4*f,'#e0a070');punto(X-.6*f,Y-h*1.08,3.9*f,azar(x*9+y)>.5?'#2a1a12':'#6b4020')}
 const PROG={
  apagada(){g.fillStyle='#101416';g.fillRect(0,0,W,A);const q=g.createLinearGradient(0,0,W,A);q.addColorStop(0,'#3c474c');q.addColorStop(.45,'#161b1d');g.globalAlpha=.55;g.fillStyle=q;g.fillRect(0,0,W,A);g.globalAlpha=1},
  nieve(t){for(let y=0;y<A;y+=4)for(let x=0;x<W;x+=6){const v=60+random()*170|0;g.fillStyle=`rgb(${v},${v},${v+8})`;g.fillRect(x,y,6,4)}g.fillStyle='#ffffff44';g.fillRect(0,(t*170)%A,W,18)},
  futbol(t,o){
   const L=JUGADAS[o.fin],b=en(L,t),cx=mez(.5,b[0],.72)*.9+.02,gol=o.fin==='gol'&&t>5.85,k=gol?suave((t-6.1)/.7):0
   // Grada con gente, vallas y césped a franjas.
   g.fillStyle='#4a5a78';g.fillRect(0,0,W,A*.34);for(let i=0;i<170;i++){const x=(i*37.7+(1-cx)*90)%W,y=6+i%7*9,s=gol?-5*abs(sin(t*9+i)):0;punto(x,y+s,3.3,['#f0a070','#d5322a','#f4d02c','#f7f5ee','#2f63b0','#c98a5a'][i%6])}
   g.fillStyle='#f0801e';g.fillRect(0,A*.30,W,A*.055);for(let i=0;i<6;i++)letras('TRITÓN',((i*78-cx*190)%470+470)%470-70,A*.328,10,'#fffbe8')
   for(let i=0;i<12;i++){g.fillStyle=i%2?'#4f9a3c':'#5bab46';g.beginPath();for(const [x,y] of [[i/12,0],[(i+1)/12,0],[(i+1)/12,1],[i/12,1]])g.lineTo(...P(x,y,0,cx).slice(0,2));g.fill()}g.fillStyle='#4f9a3c';g.fillRect(0,A*.955,W,20)
   g.strokeStyle='#f3fbef';g.lineWidth=1.8;const raya=(...L)=>{g.beginPath();for(const q of L)g.lineTo(...P(...q,0,cx).slice(0,2));g.stroke()};raya([0,0],[1,0],[1,1],[0,1],[0,0]);raya([.5,0],[.5,1]);raya([1,.2],[.84,.2],[.84,.8],[1,.8]);g.beginPath();{const [X,Y,f]=P(.5,.5,0,cx);g.ellipse(X,Y,34*f,13*f,0,0,7)}g.stroke()
   // Portería: la red se hincha cuando entra.
   {const p=[P(1,.40,0,cx),P(1,.40,1.05,cx),P(1,.62,1.05,cx),P(1,.62,0,cx)],d=15+(gol?14*Math.exp(-(t-5.9)*2)*abs(cos((t-5.9)*9)):0);g.strokeStyle='#ffffff88';g.lineWidth=.8;for(let i=0;i<=8;i++){const u=i/8;g.beginPath();g.moveTo(mez(p[0][0],p[3][0],u),mez(p[0][1],p[3][1],u));g.quadraticCurveTo(mez(p[1][0],p[2][0],u)+d*1.4,mez(p[1][1],p[2][1],u)+22,mez(p[1][0],p[2][0],u),mez(p[1][1],p[2][1],u));g.stroke()}g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();for(const q of p)g.lineTo(q[0],q[1]);g.stroke()}
   const yo=[];for(let i=0;i<5;i++){let x=lim(b[0]-.05-.13*i+.05*sin(t*.8+i*2.1),.04,.93),y=lim(.18+.17*i+.06*sin(t*1.1+i*1.7)+(i?0:(b[1]-.18)*.9));if(!i){x=lim(b[0]-.022,0,.95);y=b[1]+.012}if(k){x=mez(x,.80+.018*(i-2),k);y=mez(y,.22+.02*i,k)}yo.push([x,y,i,0])}
   const L2=[...yo];for(let i=0;i<4;i++)L2.push([lim(b[0]+.045+.09*i+.03*sin(t+i*3),.1,.95),lim(b[1]+(i%2?.16:-.14)*(1+.4*i)+.04*cos(t*1.3+i)),i+5,1]);L2.push([.965,mez(.50,b[1]<.45?.42:.58,suave((t-(o.fin==='gol'?5.3:4.6))/.4)),10,2]);L2.sort((p,q)=>q[1]-p[1])
   for(const [x,y,i,e] of L2)jugador(x,y,cx,['#f0801e','#2f63b0','#d8d02c'][e],['#fff','#1c2c50','#222'][e],t+i,k&&!e?0:.9,k&&!e?1:0)
   const [X,Y,f]=P(b[0],b[1],b[2],cx);punto(X,Y-3*f,4.2*f,'#fff');punto(X+1,Y-2*f,1.5*f,'#222')
   g.fillStyle='#0c1b33dd';g.fillRect(12,10,116,20);letras('BAL',34,20,12,'#ffb060');letras(marca[0]+(gol?1:0)+' - '+marca[1],70,20,13);letras('TOR',104,20,12,'#8fc0ff');g.fillStyle='#f0801e';g.fillRect(130,10,34,20);letras(minuto+"'",147,20,12)
   if(gol){const z=min(1,(t-5.95)*4),q=1+.08*sin(t*14);g.save();g.translate(W/2,A*.55);g.rotate(-.07);g.scale(z*q,z*q);g.lineWidth=12;g.strokeStyle='#c62f27';g.lineJoin='round';g.font='900 78px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('¡GOOOL!',0,0);g.fillStyle='#ffe23c';g.fillText('¡GOOOL!',0,0);g.restore()}
  },
  anuncio(t){const q=g.createLinearGradient(0,0,0,A);q.addColorStop(0,'#ffb52e');q.addColorStop(1,'#f0641e');g.fillStyle=q;g.fillRect(0,0,W,A);g.save();g.translate(W/2,A/2);for(let i=0;i<14;i++){g.rotate(PI/7);g.fillStyle='#ffd36a55';g.beginPath();g.moveTo(0,0);g.lineTo(300,-22);g.lineTo(300,22);g.fill()}g.restore();for(let i=0;i<26;i++)punto((i*61+20*sin(t*2+i))%W,A-((t*60+i*47)%(A+30)),2+i%5,'#ffffff66')
   g.save();g.translate(92,A/2+6*sin(t*3));g.rotate(.12*sin(t*2));g.fillStyle='#f7f5ee';g.fillRect(-32,-62,64,124);g.fillStyle='#f0801e';g.fillRect(-32,-46,64,92);punto(0,-4,22,'#ffe23c');punto(-5,-9,17,'#ffb52e');g.fillStyle='#c9ced0';g.fillRect(-28,-68,56,8);g.restore();letras('TRITÓN',214,92,38,'#fff');letras('la que pica',214,128,21,'#7a2408')},
  ballena(t){const q=g.createLinearGradient(0,0,0,A);q.addColorStop(0,'#9fd3ea');q.addColorStop(.5,'#e9f3ea');q.addColorStop(.52,'#1f6f94');q.addColorStop(1,'#0d3f60');g.fillStyle=q;g.fillRect(0,0,W,A);const u=(t%6.4)/6.4,s=lim((u-.18)/.55),h=4*s*(1-s)
   if(s>0&&s<1){g.save();g.translate(mez(96,226,s),A*.60-108*h);g.rotate(mez(-1.15,1.35,suave(s)));g.fillStyle='#24465c';g.beginPath();g.ellipse(0,0,74,27,0,0,7);g.fill();g.fillStyle='#cfe0e4';g.beginPath();g.ellipse(14,11,56,15,.06,0,7);g.fill();g.strokeStyle='#8fa9b2';g.lineWidth=1.4;for(let i=0;i<6;i++){g.beginPath();g.moveTo(66-i*2,8+i*3);g.lineTo(6,9+i*3.2);g.stroke()}g.fillStyle='#1b384a';g.beginPath();g.moveTo(-64,0);g.lineTo(-108,-26);g.lineTo(-90,0);g.lineTo(-108,26);g.fill();g.beginPath();g.moveTo(16,14);g.lineTo(-14,50);g.lineTo(38,20);g.fill();punto(50,-2,3,'#0d1a22');g.strokeStyle='#0d1a22';g.lineWidth=2.4;g.beginPath();g.arc(58,-2,13,.5,1.7);g.stroke();g.restore()}
   g.fillStyle='#1f6f94';g.beginPath();g.moveTo(0,A);for(let x=0;x<=W;x+=8)g.lineTo(x,A*.58+5*sin(x*.05+t*2)+3*sin(x*.11-t*3));g.lineTo(W,A);g.fill();for(const [x,w] of [[96,lim((u-.14)/.14)],[226,lim((u-.70)/.16)]])if(w>0&&w<1)for(let i=0;i<26;i++){const a=-PI*azar(i+x),v=(.4+.6*azar(i*3.1))*70*w;punto(x+cos(a)*v,A*.58+sin(a)*v*1.5+90*w*w,3.4*(1-w)+1,'#eefaff')}
   for(let i=0;i<9;i++){g.fillStyle='#ffffff30';g.fillRect((i*71-t*22)%W,A*.68+i*8,34,2)}g.fillStyle='#0c1b33cc';g.fillRect(14,A-32,176,20);letras('EL GRAN AZUL · cap. 7',102,A-22,12,'#d6efff')}
 }
 let cual='apagada',t=0,espera=0,op={},hecho=''
 const pinta=()=>{PROG[cual](t,op);g.fillStyle='#00000012';for(let y=0;y<A;y+=3)g.fillRect(0,y,W,1);const q=g.createRadialGradient(W/2,A/2,A*.4,W/2,A/2,W*.62);q.addColorStop(0,'#0000');q.addColorStop(1,'#00000066');g.fillStyle=q;g.fillRect(0,0,W,A);tx.needsUpdate=true}
 pinta()
 return {malla:m,soporte,get programa(){return cual},get t(){return t},
  pon(p,o={}){if(p==='futbol'&&cual==='futbol'&&op.fin==='gol')marca[0]++;cual=p;op=o;t=0;if(p==='futbol')minuto=min(90,minuto+2);espera=0},
  // `mira`: si alguien puede verla ahora mismo; si no, no se pinta.
  tick(dt,mira){t+=dt;if((espera-=dt)>0||!mira)return;if(cual==='apagada'&&hecho===cual)return;hecho=cual;espera=cual==='nieve'?.05:.085;pinta()},
  limpia(){marca=[0,0];minuto=63;cual='apagada';t=0;hecho='';pinta()}}
}
// ── La pizarra: la carta y, debajo, lo que de verdad importa ──
const CARTA=[['Horchata','1,20'],['Granizado','1,20'],['Batido de cacao','1,30'],['Bikini','2,50'],['Patatas bravas','2,80'],['Aceitunas','1,00']]
export function crearPizarra(bar,cosas){
 const cv=document.createElement('canvas');cv.width=512;cv.height=400;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 const m=new T.Mesh(new T.PlaneGeometry(.83,.648),new T.MeshLambertMaterial({map:tx,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.42}));m.name='Pizarra del bar';m.position.set(-1.104,1.735,3.04);m.rotation.y=-PI/2;cosas.I.add(m)
 cosas.pieza('Marco de la pizarra',o=>{o.de(2);for(const s of [-1,1])o.caja('#a86a34',-1.110,1.735,3.04+s*.432,.038,.72,.036,.006).caja('#a86a34',-1.110,1.735+s*.342,3.04,.038,.036,.90,.006);o.de(0).caja('#e9e4d6',-1.134,1.368,3.04,.07,.012,.34,.003).cil('#f7f5ee',-1.142,1.378,2.96,.006,.006,.05,6,0,PI/2,0)})
 // Tiza: cada letra con su temblor y su grano.
 const tiza=(t,x,y,n,c='#f3f1e6',al='left',peso=700)=>{g.font=`${peso} ${n}px "Comic Sans MS","Chalkboard SE","Bradley Hand",cursive`;g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=c;g.globalAlpha=.93;g.fillText(t,x,y);g.globalAlpha=.30;g.fillText(t,x+1.3,y-.9);g.globalAlpha=1}
 let antes=''
 function pinta(rec,quien,borra=0){
  const clave=rec+quien+borra.toFixed(2);if(clave===antes)return;antes=clave
  g.fillStyle='#24352e';g.fillRect(0,0,512,400);g.globalAlpha=.06;g.fillStyle='#fff';for(let i=0;i<34;i++){g.save();g.translate(azar(i)*512,azar(i+40)*400);g.rotate(azar(i+80)*3);g.fillRect(-90,-9,180,18);g.restore()}g.globalAlpha=1
  tiza('Hoy, como ayer:',256,44,33,'#ffe08a','center');g.strokeStyle='#ffe08a99';g.lineWidth=3;g.beginPath();g.moveTo(116,56);g.quadraticCurveTo(256,63,398,54);g.stroke()
  CARTA.forEach(([n,p],i)=>{const y=93+i*33;tiza(n,34,y,26);tiza(p,478,y,26,'#bfe6c4','right');g.fillStyle='#f3f1e655';g.font='700 26px "Comic Sans MS",cursive';for(let x=44+g.measureText(n).width;x<400;x+=13)g.fillRect(x,y-5,3,3)})
  g.strokeStyle='#ff9c8a';g.lineWidth=3.5;g.beginPath();g.moveTo(26,300);for(let i=0;i<=20;i++)g.lineTo(26+i*23,300+2*sin(i*2));g.stroke()
  tiza('RÉCORD DE VUELTAS',256,336,27,'#ff9c8a','center');g.save();if(borra){g.beginPath();g.rect(0,340,512*(1-borra),60);g.clip()}tiza(rec+' · '+quien,256,382,37,'#fff6c8','center');g.restore();if(borra){g.globalAlpha=.20*sin(PI*borra);g.fillStyle='#fff';g.fillRect(90,344,340,46);g.globalAlpha=1}
  tx.needsUpdate=true}
 return {malla:m,pinta}
}
