// Los envases del súper: cajas, latas, tarros, briks, botellas y bolsas, cada uno
// con su forma y su etiqueta. Marcas inventadas. Todo comparte lámina y material.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {PI,sin,cos,min,max,abs,floor}=Math
export const LADO=2048,ALTO=3840
const crema='#fff4d7',rojo='#d8342a',azul='#1d4f9c',marino='#16325f',verde='#1c7a4b',amarillo='#fbcb1f',naranja='#f58a1f',marron='#6b3a22',blanco='#fffdf6',negro='#23262b',rosa='#f0719a',celeste='#6fc3e8'

export function crearLamina(){
 const c=document.createElement('canvas');c.width=LADO;c.height=ALTO
 const g=c.getContext('2d'),mapa=new T.CanvasTexture(c),zonas=new Map()
 mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=8
 const baldas=[];let v=20
 const liso={x:2,y:2,w:12,h:12}
 function zona(id,w,h,dibujo){
  if(zonas.has(id))return zonas.get(id)
  // Cada zona va a la balda más justa en la que quepa.
  let b=baldas.filter(b=>b.h>=h&&b.h<h*1.5&&b.u+w+4<=LADO).sort((a,c)=>a.h-c.h)[0]
  if(!b){if(v+h+4>ALTO)throw Error('Lámina del súper llena: '+id);b={u:4,v,h};v+=h+6;baldas.push(b)}
  const z={x:b.u,y:b.v,w,h,dibujo};b.u+=w+6;zonas.set(id,z);return z
 }
 function pintar(){
  g.fillStyle='#fff';g.fillRect(0,0,16,16)
  for(const {x,y,w,h,dibujo} of zonas.values()){
   // El borde se repite dos puntos para que la etiqueta no sangre de lejos.
   for(const m of [2,0]){g.save();g.beginPath();g.rect(x-m,y-m,w+2*m,h+2*m);g.clip();g.translate(x-m,y-m);g.scale((w+2*m)/w,(h+2*m)/h);g.textAlign='center';g.textBaseline='middle';dibujo(w,h);g.restore()}
  }
  mapa.needsUpdate=true
 }
 return {g,mapa,zona,liso,pintar,get lleno(){return v/ALTO}}
}
// ——— Dibujos de etiqueta ———
export function pinceles(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const punto=(x,y,a,c,b=a,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
 const linea=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 const forma=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 function letra(s,x,y,t,c,{giro=0,borde='',ancho=1e3,tipo='Rotulo,Arial',peso=900}={}){
  g.save();g.translate(x,y);g.rotate(giro);g.font=`${peso} ${t}px ${tipo}`
  const w=g.measureText(s).width;if(w>ancho)g.scale(ancho/w,ancho/w)
  if(borde){g.lineJoin='round';g.lineWidth=t*.24;g.strokeStyle=borde;g.strokeText(s,0,0)}
  g.fillStyle=c;g.fillText(s,0,0);g.restore()
 }
 const hoja=(x,y,l,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.36,l,0);g.quadraticCurveTo(l*.5,l*.36,0,0);g.fill();g.restore()}
 const D={
  citrico:(x,y,r,c='#f07a10',k='#ffa22e')=>{punto(x,y,r,c);punto(x,y,r*.87,'#fff6da');g.fillStyle=k;for(let i=0;i<8;i++){g.beginPath();g.moveTo(x,y);g.arc(x,y,r*.77,i*PI/4+.08,(i+1)*PI/4-.08);g.fill()}},
  limon:(x,y,r)=>D.citrico(x,y,r,'#f0c419','#ffe56b'),
  tomate:(x,y,r)=>{punto(x-r*.45,y+r*.1,r*.72,'#c92419',r*.66);punto(x+r*.4,y+r*.05,r*.78,'#e8402c',r*.7);punto(x+r*.18,y-r*.25,r*.2,'#ff9e88',r*.12,-.5);for(let i=0;i<5;i++)hoja(x+r*.4,y-r*.5,r*.5,i*1.26-.2,'#3c8a34')},
  espiga:(x,y,r)=>{for(const s of [-1,0,1]){const a=s*.42;for(let i=0;i<5;i++)for(const k of [-1,1])hoja(x+sin(a)*r*(1.0-i*.32),y-cos(a)*r*(1.-i*.32)+r*.35,r*.42,-PI/2+a+k*.55,i%2?'#e0a32e':'#c98a1c');linea('#b67b18',r*.06,[x,y+r],[x+sin(a)*r,y-cos(a)*r+r*.35])}},
  pez:(x,y,r)=>{forma('#2b78b5',[x+r*.6,y],[x+r*1.25,y-r*.5],[x+r*1.1,y],[x+r*1.25,y+r*.5]);punto(x,y,r,'#2b78b5',r*.46);punto(x,y+r*.12,r*.86,'#bfe3f2',r*.28);punto(x-r*.62,y-r*.1,r*.09,negro)},
  aceituna:(x,y,r)=>{for(const [a,b] of [[-.55,.15],[.5,-.1],[0,.5]]){punto(x+a*r,y+b*r,r*.42,'#7f9a35',r*.52,.3);punto(x+a*r+r*.05,y+b*r-r*.32,r*.13,rojo)}hoja(x,y-r*.3,r,-.8,'#4f7a2d');hoja(x,y-r*.3,r*.9,-2.3,'#5f8b36')},
  maiz:(x,y,r)=>{punto(x,y,r*.5,'#f3b21b',r);for(let i=-4;i<5;i++)for(let j=-2;j<3;j++)if((j/2.6)**2+(i/5)**2<.8)punto(x+j*r*.19,y+i*r*.19,r*.085,'#ffdf6a');hoja(x-r*.1,y+r,r*1.5,-2.1,'#4e9440');hoja(x+r*.1,y+r,r*1.5,-1.05,'#3d8236')},
  leche:(x,y,r)=>{punto(x,y+r*.15,r,'#fff',r*.72);forma('#fff',[x-r*.2,y-r*.4],[x,y-r*1.1],[x+r*.2,y-r*.4]);for(const [a,b,k] of [[-.5,.1,.26],[.35,-.1,.34],[.1,.5,.2]])punto(x+a*r,y+b*r,r*k,negro,r*k*.7,a)},
  taza:(x,y,r)=>{linea('#fff',r*.18,[x+r*.6,y-r*.1],[x+r*1.05,y],[x+r*.6,y+r*.4]);forma('#fff',[x-r*.8,y-r*.35],[x+r*.8,y-r*.35],[x+r*.5,y+r*.7],[x-r*.5,y+r*.7]);punto(x,y-r*.35,r*.8,'#fff',r*.2);punto(x,y-r*.34,r*.66,'#5a2f1a',r*.13);for(const s of [-.3,.2])linea('#ffffffaa',r*.09,[x+s*r,y-r*.65],[x+s*r+r*.14,y-r*.85],[x+s*r,y-r*1.1])},
  fresa:(x,y,r)=>{forma('#e0263b',[x-r*.75,y-r*.3],[x,y+r],[x+r*.75,y-r*.3]);punto(x,y-r*.25,r*.78,'#e0263b',r*.5);for(let i=0;i<9;i++)punto(x+(i%3-1)*r*.36,y-r*.2+floor(i/3)*r*.32,r*.05,'#ffe08a',r*.08);for(let i=0;i<5;i++)hoja(x,y-r*.62,r*.62,i*.62+.32,'#3b8c36');for(let i=0;i<3;i++)hoja(x,y-r*.62,r*.45,-i*.8-.7,'#4da046')},
  miel:(x,y,r)=>{for(const [a,b] of [[0,0],[1,0],[-1,0],[.5,.87],[-.5,.87],[.5,-.87],[-.5,-.87]]){g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+a*r*.72+cos(i*PI/3+PI/6)*r*.39,y+b*r*.72+sin(i*PI/3+PI/6)*r*.39);g.fillStyle=a+b>.3?'#ffcf4a':'#f0a51c';g.fill()}punto(x,y,r*.3,negro,r*.2);punto(x+r*.06,y,r*.07,'#ffd640',r*.19);for(const s of [-1,1])punto(x+s*r*.12,y-r*.26,r*.2,'#ffffffd0',r*.13,s*.7)},
  sol:(x,y,r)=>{for(let i=0;i<12;i++){const a=i*PI/6;forma('#ffb81f',[x+cos(a-.14)*r*.6,y+sin(a-.14)*r*.6],[x+cos(a)*r,y+sin(a)*r],[x+cos(a+.14)*r*.6,y+sin(a+.14)*r*.6])}punto(x,y,r*.58,'#ffd23b')},
  bol:(x,y,r)=>{for(let i=0;i<9;i++)punto(x+(i%5-2)*r*.3,y-r*.12-(i>4?r*.16:0),r*.19,i%2?'#e8a43a':'#f7c25c');g.fillStyle='#fff';g.beginPath();g.arc(x,y,r*.95,0,PI);g.fill();rect(x-r*.95,y-r*.06,r*1.9,r*.13,'#d8ecf5')},
  aros:(x,y,r)=>{for(let i=0;i<9;i++){const a=i*2.4,q=r*.28*Math.sqrt(i);g.strokeStyle=['#e08a2a','#d8342a','#f3b83c','#7a4a24'][i%4];g.lineWidth=r*.17;g.beginPath();g.arc(x+cos(a)*q,y+sin(a)*q,r*.17,0,7);g.stroke()}},
  pasta:(x,y,r)=>{for(let i=0;i<9;i++){g.save();g.translate(x+(i%3-1)*r*.62,y+(floor(i/3)-1)*r*.5);g.rotate(i*1.7);rect(-r*.3,-r*.11,r*.6,r*.22,i%2?'#f2c45a':'#e5ae3c');g.fillStyle='#a8741c';g.beginPath();g.ellipse(r*.3,0,r*.05,r*.1,0,0,7);g.fill();g.restore()}},
  espagueti:(x,y,r)=>{for(let i=-9;i<10;i++)linea(i%2?'#f2c45a':'#dfa638',r*.08,[x+i*r*.075,y-r*1.3],[x+i*r*.075,y+r*1.3])},
  patata:(x,y,r)=>{for(const [a,b,k] of [[-.5,.2,.3],[.45,.1,-.4],[0,-.3,.1],[.05,.55,0]]){punto(x+a*r,y+b*r,r*.52,'#d99a24',r*.38,k);punto(x+a*r,y+b*r-r*.03,r*.47,'#ffd45c',r*.32,k);for(let i=0;i<3;i++)punto(x+a*r+(i-1)*r*.2,y+b*r+(i%2)*r*.1,r*.03,'#c98a1c')}},
  jamon:(x,y,r)=>{punto(x,y,r*.95,'#b5332c',r*.6,-.3);punto(x,y,r*.84,'#d9574a',r*.48,-.3);linea('#ffd9cc',r*.07,[x-r*.6,y+r*.1],[x,y-r*.05],[x+r*.55,y-r*.22]);punto(x-r*.2,y+r*.18,r*.16,'#ffe6dc',r*.07,-.3)},
  queso:(x,y,r)=>{forma('#f8c43a',[x-r,y+r*.1],[x+r,y-r*.5],[x+r,y+r*.55],[x-r,y+r*.55]);forma('#ffe07a',[x-r,y+r*.1],[x+r*.2,y-r*.62],[x+r,y-r*.5]);for(const [a,b,k] of [[-.3,.35,.15],[.35,.1,.2],[.7,.38,.1]])punto(x+a*r,y+b*r,r*k,'#dc9d1c')},
  uva:(x,y,r)=>{for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)punto(x+(j-(3-i)/2)*r*.44,y-r*.45+i*r*.4,r*.24,(i+j)%2?'#5b2a6b':'#7a3d8c');hoja(x,y-r*.6,r*.8,-.6,'#4f8f3a')},
  burbujas:(x,y,r,c='#ffffff88')=>{for(let i=0;i<14;i++)punto(x+sin(i*4.1)*r*.9,y+cos(i*2.7)*r*.9,r*(.05+.03*(i%4)),c)},
  estrella:(x,y,r,c=amarillo)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.45:r;g.lineTo(x+cos(a)*q,y+sin(a)*q)}g.fill()},
  ballena:(x,y,r,c=azul)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-r,y);g.bezierCurveTo(x-r,y-r*.8,x+r*.5,y-r*.75,x+r*.65,y);g.quadraticCurveTo(x+r*.8,y-r*.1,x+r*.85,y-r*.45);g.quadraticCurveTo(x+r*.55,y-r*.5,x+r*.6,y-r*.75);g.quadraticCurveTo(x+r*.85,y-r*.7,x+r*.92,y-r*.5);g.quadraticCurveTo(x+r*1.05,y-r*.75,x+r*1.3,y-r*.7);g.quadraticCurveTo(x+r*1.25,y-r*.4,x+r*1.02,y-r*.38);g.bezierCurveTo(x+r,y+r*.5,x-r,y+r*.6,x-r,y);g.fill();punto(x-r*.62,y-r*.12,r*.07,'#fff');linea('#fff',r*.05,[x-r*.9,y+r*.12],[x-r*.55,y+r*.2],[x-r*.35,y+r*.1]);for(const s of [-1,1])linea(c,r*.07,[x-r*.3,y-r*.62],[x-r*.3+s*r*.12,y-r*.9],[x-r*.3+s*r*.3,y-r*.82])},
 }
 // La composición de una etiqueta: fondo, faja o ventana, dibujo y nombre.
 function etiqueta(w,h,{f,b=blanco,n,s='',d,t=blanco,e='faja',o='',k=1,dc=[]}){
  rect(0,0,w,h,f)
  const m=min(w,h)
  if(e==='faja'){rect(0,h*.12,w,h*.30,b);rect(0,h*.12,w,h*.012,'#0002');rect(0,h*.41,w,h*.012,'#0002');D[d]?.(w/2,h*.68,m*.27*k,...dc);letra(n,w/2,h*.275,h*.2,t,{ancho:w*.86,borde:o});if(s)letra(s,w/2,h*.93,h*.075,b,{ancho:w*.8,tipo:'Letra,Arial',peso:700})}
  if(e==='ovalo'){punto(w/2,h*.62,w*.43,b,h*.29);D[d]?.(w/2,h*.63,m*.25*k,...dc);letra(n,w/2,h*.17,h*.19,t,{ancho:w*.88,borde:o});if(s)letra(s,w/2,h*.945,h*.07,b,{ancho:w*.8,tipo:'Letra,Arial',peso:700})}
  if(e==='diagonal'){forma(b,[0,h*.42],[w,h*.26],[w,h],[0,h]);D[d]?.(w*.54,h*.69,m*.29*k,...dc);letra(n,w/2,h*.2,h*.22,t,{ancho:w*.9,giro:-.09,borde:o});if(s)letra(s,w*.5,h*.94,h*.075,f,{ancho:w*.86,tipo:'Letra,Arial',peso:700})}
  if(e==='lado'){D[d]?.(w*.2,h*.5,min(h*.36,w*.16)*k,...dc);letra(n,w*.63,h*(s?.42:.52),h*.42,t,{ancho:w*.62,borde:o});if(s)letra(s,w*.63,h*.78,h*.19,b,{ancho:w*.6,tipo:'Letra,Arial',peso:700})}
 }
 return {rect,punto,linea,forma,letra,D,etiqueta}
}
// ——— Piezas ———
// Junta trozos de geometría con color por vértice, zona de lámina y brillo.
export class Pieza{
 constructor(liso){this.liso=liso;this.partes=[];this.M=new T.Matrix4()}
 pon(geo,color,{x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,zona=null,brillo=.1,sombra=0,luz=0}={}){
  const o=geo.index?geo.toNonIndexed():geo,z0=zona||this.liso,n=o.attributes.position.count,c=new T.Color(color)
  o.applyMatrix4(this.M.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz))))
  const col=new Float32Array(3*n),b=new Float32Array(2*n),uv=o.attributes.uv||new T.BufferAttribute(new Float32Array(2*n),2),N=o.attributes.normal
  for(let i=0;i<n;i++){
   // Sombra de rincón: las caras que miran abajo reciben menos.
   const k=1-sombra-.38*max(0,-N.getY(i));col.set([c.r*k,c.g*k,c.b*k],3*i);b[2*i]=brillo;b[2*i+1]=luz
   if(zona)uv.setXY(i,(z0.x+uv.getX(i)*z0.w)/LADO,1-(z0.y+(1-uv.getY(i))*z0.h)/ALTO)
   else uv.setXY(i,8/LADO,1-8/ALTO)
  }
  o.setAttribute('uv',uv);o.setAttribute('color',new T.BufferAttribute(col,3));o.setAttribute('acabado',new T.BufferAttribute(b,2))
  for(const k of Object.keys(o.attributes))if(!['position','normal','uv','color','acabado'].includes(k))o.deleteAttribute(k)
  this.partes.push(o);return o
 }
 caja(c,x,y,z,w,h,d,o={}){return this.pon(o.r?new RoundedBoxGeometry(w,h,d,1,min(o.r,w*.49,h*.49,d*.49)):new T.BoxGeometry(w,h,d),c,{...o,x,y,z})}
 cil(c,x,y,z,r,h,o={}){return this.pon(new T.CylinderGeometry(o.r2??r,r,h,o.n||16,1,!!o.hueco),c,{...o,x,y,z})}
 bola(c,x,y,z,a,b=a,d=a,o={}){return this.pon(new T.SphereGeometry(1,o.n||14,Math.ceil((o.n||14)*.6)),c,{...o,x,y,z,sx:a,sy:b,sz:d})}
 torno(c,p,o={}){return this.pon(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),o.n||16),c,o)}
 tubo(c,p,r,o={}){return this.pon(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),o.n||12,r,o.k||6),c,o)}
 plano(zona,x,y,z,w,h,o={}){return this.pon(new T.PlaneGeometry(w,h),o.c||'#fff',{brillo:.12,...o,x,y,z,zona})}
 en(x,y,z,ry,fn){const a=this.M.clone();this.M.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));fn();this.M=a}
 fin(){const g=mergeGeometries(this.partes);this.partes=[];g.computeBoundingSphere();return g}
}
// Cada artículo: hechura, medidas (ancho, alto, fondo) y etiqueta.
const E=(hechura,w,h,d,et,extra={})=>({hechura,w,h,d,et,...extra})
export const surtidas={
 maria:E('caja',.20,.15,.062,{f:rojo,b:amarillo,n:'MARÍA',t:rojo,d:'espiga',s:'galletas',e:'faja'}),
 aros:E('caja',.19,.285,.065,{f:amarillo,b:blanco,n:'AROS',t:rojo,o:'#fff',d:'aros',s:'de miel',e:'ovalo',k:1.25}),
 copos:E('caja',.19,.285,.065,{f:'#2b8fd0',b:'#ffe3a0',n:'COPOS',t:amarillo,o:marino,d:'bol',s:'de blat',e:'diagonal'}),
 chococopos:E('caja',.19,.285,.065,{f:marron,b:amarillo,n:'XOCO',t:amarillo,o:'#3a1c0e',d:'bol',s:'arrossat',e:'diagonal'}),
 arroz:E('ladrillo',.105,.165,.065,{f:blanco,b:rojo,n:'ARROZ',t:blanco,d:'espiga',s:'del Delta',e:'faja'}),
 harina:E('ladrillo',.115,.18,.075,{f:'#f3e7cb',b:azul,n:'HARINA',t:blanco,d:'espiga',e:'faja'}),
 azucar:E('ladrillo',.105,.165,.07,{f:'#e8f3fb',b:rosa,n:'AZÚCAR',t:blanco,d:'estrella',dc:[rosa],e:'faja',k:.8}),
 sal:E('lata',.075,.17,.075,{f:azul,b:blanco,n:'SAL',t:azul,d:'burbujas',s:'marina',e:'faja'},{tapa:blanco,mate:1}),
 cafe:E('ladrillo',.10,.15,.06,{f:'#8c1f1a',b:'#e9c46a',n:'CAFÈ',t:'#5a1a10',d:'taza',s:'molt',e:'faja'},{brillo:.5}),
 cacao:E('bote',.115,.165,.115,{f:amarillo,b:rojo,n:'CACAO',t:blanco,d:'taza',s:'soluble',e:'faja'},{tapa:rojo}),
 pasta:E('bolsa',.155,.22,.06,{f:'#1f5fae',b:'#ffe9b8',n:'MACARRÓ',t:blanco,d:'pasta',e:'ovalo',k:1.2}),
 espagueti:E('ladrillo',.075,.285,.045,{f:'#1f5fae',b:blanco,n:'FIDEUS',t:'#1f5fae',d:'espagueti',e:'faja'}),
 fritas:E('bolsa',.185,.25,.085,{f:amarillo,b:rojo,n:'FRITAS',t:rojo,o:'#fff',d:'patata',s:'a la sal',e:'diagonal'}),
 onduladas:E('bolsa',.185,.25,.085,{f:rojo,b:amarillo,n:'ONDA',t:amarillo,o:'#7a130d',d:'patata',s:'pernil',e:'diagonal'}),
 gusanitos:E('bolsa',.17,.225,.08,{f:'#ff8a1f',b:'#ffe37a',n:'CUCS',t:blanco,o:'#b04a00',d:'aros',s:'de blat de moro',e:'ovalo'}),
 palomitas:E('bolsa',.17,.225,.08,{f:azul,b:blanco,n:'CRISPETES',t:amarillo,o:marino,d:'maiz',e:'ovalo'}),
 tomate:E('lata',.082,.115,.082,{f:rojo,b:crema,n:'TOMATE',t:rojo,d:'tomate',e:'faja',k:1.1}),
 guisantes:E('lata',.082,.115,.082,{f:verde,b:'#eaf5cf',n:'PÈSOLS',t:verde,d:'aceituna',e:'faja'}),
 maiz:E('lata',.082,.09,.082,{f:'#2f8a3c',b:amarillo,n:'MAÍZ',t:'#2f6a1c',d:'maiz',e:'faja',k:.95}),
 atun:E('lata',.094,.052,.094,{f:'#1b4e8f',b:amarillo,n:'ATÚN',t:blanco,d:'pez',e:'lado',s:'en aceite'}),
 mejillones:E('lata',.105,.045,.075,{f:'#d9651f',b:blanco,n:'MUSCLOS',t:blanco,d:'pez',e:'lado'}),
 aceitunas:E('lata',.082,.115,.082,{f:'#f2ead0',b:verde,n:'OLIVES',t:blanco,d:'aceituna',s:'farcides',e:'faja'}),
 mermelada:E('tarro',.082,.105,.082,{f:blanco,b:'#fbe0e4',n:'MADUIXA',t:'#b81c34',d:'fresa',e:'ovalo'},{vidrio:'#a5162c',tapa:rojo}),
 melocoton:E('tarro',.082,.105,.082,{f:blanco,b:'#fdeccd',n:'PRÉSSEC',t:'#c9641a',d:'citrico',e:'ovalo'},{vidrio:'#ee8f22',tapa:amarillo}),
 miel:E('tarro',.08,.12,.08,{f:'#ffe9a8',b:blanco,n:'MEL',t:'#7a4210',d:'miel',e:'ovalo'},{vidrio:'#d98a16',tapa:'#7a4210'}),
 garbanzos:E('tarro',.095,.15,.095,{f:'#1f6d58',b:crema,n:'CIGRONS',t:blanco,d:'bol',e:'ovalo'},{vidrio:'#dcb878',tapa:'#d7a72c'}),
 mayonesa:E('tarro',.085,.13,.085,{f:'#1c5aa6',b:amarillo,n:'MAONESA',t:blanco,d:'limon',e:'ovalo'},{vidrio:'#fdf3cf',tapa:azul}),
 aceite:E('botella',.078,.30,.078,{f:'#f6e9b0',b:verde,n:'OLI',t:blanco,d:'aceituna',s:'d’oliva',e:'faja'},{vidrio:'#c9b02c',tapa:verde}),
 vinagre:E('botella',.07,.27,.07,{f:blanco,b:'#8a1f3a',n:'VINAGRE',t:blanco,d:'uva',e:'faja'},{vidrio:'#7c2438',tapa:'#8a1f3a'}),
 frito:E('brik',.075,.125,.055,{f:rojo,b:amarillo,n:'FREGIT',t:rojo,d:'tomate',e:'faja'}),
 leche:E('brik',.088,.215,.07,{f:'#3b9bd8',b:blanco,n:'LLET',t:'#1d5fa8',d:'leche',s:'sencera',e:'faja'},{tapa:azul}),
 lechedesnatada:E('brik',.088,.215,.07,{f:'#f7a8c0',b:blanco,n:'LECHE',t:'#c23a66',d:'leche',s:'desnatada',e:'faja'},{tapa:rosa}),
 zumo:E('brik',.088,.215,.07,{f:naranja,b:verde,n:'SUC',t:blanco,d:'citrico',s:'taronja',e:'faja',k:1.15},{tapa:verde}),
 pina:E('brik',.088,.215,.07,{f:'#ffd42e',b:'#2f8a3c',n:'PINYA',t:blanco,d:'sol',s:'suc',e:'faja'},{tapa:'#2f8a3c'}),
 horchata:E('botella',.082,.29,.082,{f:'#f4ead2',b:'#b98a4a',n:'ORXATA',t:blanco,d:'espiga',e:'faja'},{vidrio:'#f1e6cf',tapa:'#b98a4a'}),
 agua:E('botella',.092,.32,.092,{f:'#1f6fc4',b:blanco,n:'FONT',t:'#1f6fc4',d:'burbujas',s:'natural',e:'faja'},{vidrio:'#a9dcf0',tapa:'#1d55b5'}),
 cola:E('botella',.095,.32,.095,{f:rojo,b:blanco,n:'COLA',t:rojo,d:'estrella',dc:['#fff'],e:'faja'},{vidrio:'#3a1412',tapa:rojo}),
 naranjada:E('botella',.095,.32,.095,{f:'#1d55a8',b:naranja,n:'TARONJA',t:blanco,d:'citrico',e:'faja'},{vidrio:'#f79a22',tapa:'#1d55a8'}),
 lima:E('botella',.095,.32,.095,{f:'#1c8a4c',b:amarillo,n:'LLIMA',t:'#17693a',d:'limon',e:'faja'},{vidrio:'#7fcb8d',tapa:'#1c8a4c'}),
 gaseosa:E('botella',.092,.32,.092,{f:blanco,b:rojo,n:'GASOSA',t:blanco,d:'burbujas',dc:['#6fc3e8aa'],e:'faja'},{vidrio:'#d8eef2',tapa:rojo}),
 vino:E('botella',.074,.31,.074,{f:crema,b:'#7a1c33',n:'VI NEGRE',t:blanco,d:'uva',s:'Penedès',e:'faja'},{vidrio:'#243a28',tapa:'#7a1c33'}),
 lataCola:E('refresco',.064,.115,.064,{f:rojo,b:blanco,n:'COLA',t:blanco,d:'estrella',dc:['#fff'],e:'diagonal'}),
 lataNaranja:E('refresco',.064,.115,.064,{f:naranja,b:'#fff1c8',n:'TARONJA',t:blanco,d:'citrico',e:'diagonal'}),
 lataLimon:E('refresco',.064,.115,.064,{f:'#ffe14a',b:'#1c8a4c',n:'LIMÓN',t:'#17693a',d:'limon',e:'diagonal'}),
 cerveza:E('refresco',.064,.115,.064,{f:'#e9c24e',b:blanco,n:'CERVESA',t:rojo,d:'estrella',dc:[rojo],e:'ovalo'}),
 yogur:E('pack',.15,.075,.15,{f:blanco,b:'#fbd3de',n:'IOGURT',t:rosa,d:'fresa',e:'lado',s:'maduixa'}),
 yogurlimon:E('pack',.15,.075,.15,{f:blanco,b:'#7a6a10',n:'IOGURT',t:'#d8a90a',d:'limon',e:'lado',s:'llimona'}),
 natillas:E('pack',.15,.075,.15,{f:'#ffe9b0',b:marron,n:'NATILLAS',t:marron,d:'bol',e:'lado',s:'casolanes'}),
 mantequilla:E('caja',.125,.05,.07,{f:amarillo,b:blanco,n:'MANTEGA',t:azul,d:'leche',e:'lado'}),
 quesitos:E('lata',.125,.04,.125,{f:'#c7262b',b:amarillo,n:'FORMATGETS',t:blanco,d:'queso',e:'lado'},{tapa:'#e9c44a',mate:1}),
 detergente:E('caja',.21,.27,.09,{f:'#1769c0',b:blanco,n:'BLAU',t:blanco,o:rojo,d:'sol',s:'roba blanca',e:'diagonal'},{asa:1}),
 lavavajillas:E('frasco',.085,.235,.055,{f:blanco,b:verde,n:'PLATS',t:verde,d:'limon',e:'ovalo'},{vidrio:'#5fc04e',tapa:amarillo}),
 lejia:E('frasco',.105,.27,.08,{f:amarillo,b:azul,n:'LLEIXIU',t:blanco,d:'burbujas',e:'faja'},{vidrio:'#f7d534',tapa:azul}),
 bronceador:E('frasco',.075,.185,.04,{f:'#fff3cf',b:naranja,n:'SOL 15',t:blanco,d:'sol',e:'faja'},{vidrio:'#f07c1c',tapa:marron}),
 aftersun:E('frasco',.075,.185,.04,{f:blanco,b:celeste,n:'FRESC',t:blanco,d:'burbujas',dc:['#6fc3e8'],e:'faja'},{vidrio:'#7ccbea',tapa:azul}),
 rollos:E('rollos',.22,.21,.11,{f:'#f6c4d4',b:blanco,n:'SUAU',t:rosa,d:'',s:'4 rotllos',e:'faja'}),
 mosquitos:E('spray',.062,.215,.062,{f:'#1b7a45',b:amarillo,n:'FORA!',t:rojo,d:'estrella',dc:[rojo],s:'mosquits',e:'ovalo'},{tapa:rojo}),
 camping:E('gas',.115,.105,.115,{f:'#1b57b8',b:blanco,n:'GAS',t:'#1b57b8',d:'',s:'càmping',e:'faja'}),
}
const hechuras={
 caja(p,q,z){const {w,h,d}=q;p.caja(q.et.f,0,h/2,0,w,h,d,{brillo:.16});for(const [s,a] of [[1,0],[-1,PI]])p.plano(z,0,h/2,s*(d/2+.0006),w,h,{ry:a,brillo:.16});if(q.asa)p.tubo('#f4f4f0',[[-w*.24,h,0],[-w*.2,h+.03,0],[w*.2,h+.03,0],[w*.24,h,0]],.006,{n:8,k:5})},
 ladrillo(p,q,z){const {w,h,d}=q,b=q.brillo||.14;p.caja(q.et.f,0,h/2,0,w,h,d,{r:.009,brillo:b});for(const [s,a] of [[1,0],[-1,PI]])p.plano(z,0,h/2,s*(d/2+.0008),w*.95,h*.95,{ry:a,brillo:b});p.caja(q.et.f,0,h+.006,0,w*.9,.014,.012,{brillo:b,sombra:.08})},
 brik(p,q,z){const {w,h,d}=q;p.caja(q.et.f,0,h/2,0,w,h,d,{brillo:.2});for(const [s,a] of [[1,0],[-1,PI]])p.plano(z,0,h/2,s*(d/2+.0006),w,h,{ry:a,brillo:.2});p.caja(q.et.f,0,h+.003,0,w,.006,.012,{sombra:.1});if(q.tapa)p.cil(q.tapa,w*.2,h+.009,d*.12,.014,.018,{n:12,brillo:.4})},
 lata(p,q,z){const r=q.w/2,h=q.h,sz=q.d/q.w;p.cil('#fff',0,h/2,0,r,h*.94,{n:20,hueco:1,zona:z,sx:sz,ry:-PI/2,brillo:q.mate?.15:.45});for(const y of [.003,h-.003])p.pon(new T.TorusGeometry(r,.0028,5,20),'#d5d9da',{y,rx:PI/2,sy:sz,brillo:1});p.cil(q.tapa||'#cfd4d6',0,h-.004,0,r*.97,.004,{n:20,sz,brillo:q.mate?.2:1})},
 bote(p,q,z){const r=q.w/2,h=q.h;p.cil('#fff',0,h*.44,0,r,h*.88,{n:22,hueco:1,zona:z,ry:-PI/2,brillo:.4});p.cil(q.tapa,0,h*.93,0,r*1.05,h*.12,{n:22,brillo:.4});p.cil(q.tapa,0,h*.995,0,r*.9,.004,{n:22,sombra:.1})},
 refresco(p,q,z){const r=q.w/2,h=q.h;p.torno('#d3d8da',[[r*.78,0],[r,.009],[r,.011]],{n:16,brillo:1});p.cil('#fff',0,h*.5,0,r,h*.8,{n:18,hueco:1,zona:z,ry:-PI/2,brillo:.75});p.torno('#dfe3e4',[[r,h*.9],[r*.82,h*.985],[r*.8,h],[r*.74,h*.985],[0,h*.98]],{n:16,brillo:1});p.caja('#c2c8ca',0,h*.992,r*.2,.012,.003,.022,{brillo:1})},
 tarro(p,q,z){const r=q.w/2,h=q.h;p.torno(q.vidrio,[[0,.002],[r*.9,.002],[r,.012],[r,h*.68],[r*.84,h*.8],[r*.84,h*.84]],{n:18,brillo:.95});p.cil('#fff',0,h*.37,0,r+.0008,h*.52,{n:18,hueco:1,zona:z,ry:-PI/2,brillo:.2});p.cil(q.tapa,0,h*.915,0,r*.9,h*.16,{n:20,brillo:.7});p.cil(q.tapa,0,h*.997,0,r*.82,.003,{n:20,sombra:.12,brillo:.6})},
 botella(p,q,z){const r=q.w/2,h=q.h;p.torno(q.vidrio,[[0,.001],[r*.82,.001],[r,.014],[r,h*.30],[r*.955,h*.32],[r,h*.34],[r,h*.58],[r*.88,h*.68],[r*.42,h*.84],[r*.35,h*.88],[r*.35,h*.94]],{n:16,brillo:1});p.cil('#fff',0,h*.45,0,r+.0012,h*.25,{n:18,hueco:1,zona:z,ry:-PI/2,brillo:.35});p.cil(q.tapa,0,h*.965,0,r*.42,h*.07,{n:14,brillo:.6});p.pon(new T.TorusGeometry(r*.40,.003,4,14),q.tapa,{y:h*.915,rx:PI/2})},
 frasco(p,q,z){const {w,h,d}=q;p.caja(q.vidrio,0,h*.39,0,w,h*.78,d,{r:.018,brillo:.8});for(const [s,a] of [[1,0],[-1,PI]])p.plano(z,0,h*.37,s*(d/2+.001),w*.8,h*.58,{ry:a,brillo:.3});p.cil(q.vidrio,0,h*.81,0,min(w,d)*.36,h*.08,{n:12,r2:min(w,d)*.24,brillo:.8});p.cil(q.tapa,0,h*.92,0,min(w,d)*.29,h*.16,{n:12,brillo:.5})},
 spray(p,q,z){const r=q.w/2,h=q.h;p.cil('#fff',0,h*.4,0,r,h*.8,{n:18,hueco:1,zona:z,ry:-PI/2,brillo:.7});p.bola('#d8dcdd',0,h*.8,0,r,.012,r,{brillo:1});p.cil(q.tapa,0,h*.9,0,r*.8,h*.2,{n:16,r2:r*.74,brillo:.4});p.cil(q.tapa,0,h,0,r*.74,.004,{n:16,sombra:.1})},
 gas(p,q,z){const r=q.w/2,h=q.h;p.torno('#1b57b8',[[r*.8,0],[r,.016],[r,h*.6],[r*.8,h*.84],[r*.3,h*.95],[0,h*.95]],{n:20,brillo:.8});p.cil('#fff',0,h*.36,0,r+.001,h*.42,{n:20,hueco:1,zona:z,ry:-PI/2,brillo:.6});p.cil('#e4c84a',0,h,0,.012,.018,{n:10,brillo:1})},
 bolsa(p,q,z){
  const {w,h,d}=q
  for(const s of [1,-1]){const o=new T.PlaneGeometry(w,h,8,8),a=o.attributes.position
   for(let i=0;i<a.count;i++){const x=a.getX(i)/w*2,y=a.getY(i)/h*2,k=Math.pow(max(0,(1-x**4)*(1-y**4)),.6);a.setZ(i,d*.5*k+.003*sin(x*9+y*5)*(1-k)*(1-abs(y)));a.setX(i,a.getX(i)*(1-.05*k))}
   o.computeVertexNormals();p.pon(o,'#fff',{y:h/2,ry:s>0?0:PI,zona:z,brillo:.6})}
  for(const y of [.006,h-.006])p.caja(q.et.f,0,y,0,w*.98,.014,.004,{brillo:.5,sombra:.12})
 },
 pack(p,q,z){const s=q.w/4;for(const a of [-1,1])for(const b of [-1,1]){p.cil('#fffdf6',a*s,.034,b*s,s*.74,.066,{n:12,r2:s*.92,brillo:.35});p.cil(q.et.b==='#fbd3de'?rosa:q.et.f==='#ffe9b0'?'#e9b64a':'#ffe14a',a*s,.069,b*s,s*.98,.004,{n:14,brillo:.8})}for(const [k,a] of [[1,0],[-1,PI]])p.plano(z,0,.036,k*(q.d/2+.001),q.w*.98,.062,{ry:a})},
 rollos(p,q,z){const {w,h,d}=q;for(const x of [-1,1])for(const y of [0,1]){p.cil('#fdf6f2',x*w*.25,h*(.25+.5*y),0,d*.49,h*.48,{n:16});p.cil('#b9a184',x*w*.25,h*(.25+.5*y),0,d*.15,h*.482,{n:10})}for(const [s,a] of [[1,0],[-1,PI]])p.plano(z,0,h*.5,s*(d/2+.002),w*.9,h*.62,{ry:a,brillo:.5})},
}
// De lejos o detrás de la primera fila basta el bulto con sus colores.
function bulto(p,q,z){
 const {w,h,d}=q,redondo=['lata','bote','refresco','tarro','botella','spray','gas'].includes(q.hechura)
 if(!redondo){p.caja(q.et.f,0,h/2,0,w*.96,h,d*.9,{brillo:.1});p.plano(z,0,h/2,d*.46,w*.95,h*.97);p.plano(z,0,h/2,-d*.46,w*.95,h*.97,{ry:PI});return}
 const r=w/2,v=q.vidrio||'#fff'
 if(q.hechura==='botella'){p.torno(v,[[r,0],[r,h*.6],[r*.36,h*.88],[0,h*.9]],{n:8,brillo:.7});p.cil('#fff',0,h*.45,0,r+.001,h*.25,{n:8,hueco:1,zona:z,ry:-PI/2});p.cil(q.tapa,0,h*.95,0,r*.42,h*.09,{n:6});return}
 p.cil('#fff',0,h/2,0,r,h,{n:8,hueco:1,zona:z,ry:-PI/2});p.cil(q.tapa||'#cfd4d6',0,h-.002,0,r,.004,{n:8})
}
export function crearEnvases(lamina,pinta){
 const o={}
 for(const [id,q] of Object.entries(surtidas)){
  const redondo=['lata','bote','refresco','tarro','botella','spray','gas'].includes(q.hechura)
  // En los envases redondos la etiqueta da la vuelta: se repite dos veces.
  const alto=q.hechura==='botella'?q.h*.25:q.hechura==='tarro'?q.h*.52:q.hechura==='gas'?q.h*.42:q.hechura==='frasco'?q.h*.58:q.hechura==='rollos'?q.h*.62:q.hechura==='pack'?.062:q.h
  const ancho=q.hechura==='frasco'?q.w*.8:q.w
  const cara=redondo?PI*q.w/2:ancho,k=min(150/cara,185/alto),W=Math.round(cara*k),H=Math.round(alto*k)
  const z=lamina.zona('e_'+id,redondo?W*2:W,H,w=>{for(let i=0;i<(redondo?2:1);i++){lamina.g.save();lamina.g.translate(i*W,0);lamina.g.beginPath();lamina.g.rect(0,0,W,H);lamina.g.clip();pinta.etiqueta(W,H,q.et);lamina.g.restore()}})
  const p=new Pieza(lamina.liso);hechuras[q.hechura](p,q,z);const cerca=p.fin();bulto(p,q,z)
  o[id]={...q,cerca,lejos:p.fin()}
 }
 return o
}
