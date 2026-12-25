// La charcutería: se coge número del caracol rojo, el luminoso hace bip, Montse canta el tuyo, y mientras aprietas
// la cortadora va dejando caer lonchas en el papel. Lo envuelve, le pega la etiqueta, y te da una a probar.
import * as T from 'three'
import {mordible} from '../tacto.js'
import {articulos,dinero} from '../surtido.js'
import {fichas} from './genero.js'
import {color,junta} from './sitio.js'
import {num} from './caja.js'
import {PIDES,QUE,OTRO,BASTA,CIEN,PIEZA,CORTADO,PRUEBA,PROBADO} from './frases.js'
import {Muelle,V,PI,sin,cos,min,max,abs,exp,hypot,floor,sat,suave,mez,frena,pasa,lim,hacia,entre,elige,random,fijo,lienzo,texto} from './comun.js'
const TAPA=1.361,MAQ={x:-5.31,z:-5.00,a:-.60},BAL={x:-5.005,z:-4.885,y:TAPA+.062},PANT={x:-4.792,y:TAPA+.108,z:-4.835},TORNO={x:-4.60,y:1.245,z:-4.335},LUZ={x:-5.72,y:2.02,z:-4.98},TABLA={x:-4.44,z:-4.955},SUELO=.084,SUBE=.27,ATRAS=-5.35
const PIEZAS=[36,37,38],LARGO=.19
const CARA={// Cada pieza, por dentro: el dibujo vale para el corte y para la loncha.
 36:g=>{const q=g.createRadialGradient(128,128,20,128,128,126);q.addColorStop(0,'#f6bfb2');q.addColorStop(.86,'#efa899');q.addColorStop(.93,'#d98472');q.addColorStop(1,'#b8604e');g.fillStyle=q;g.fillRect(0,0,256,256);for(let i=0;i<70;i++){const a=fijo(i)*6.3,r=fijo(i,2)*104;g.strokeStyle=i%3?'#fbd9cf66':'#e48f8066';g.lineWidth=1+fijo(i,4)*3;g.beginPath();g.moveTo(128+r*cos(a),128+r*sin(a));g.quadraticCurveTo(128+r*cos(a+.2)+9,128+r*sin(a+.2),128+(r+16)*cos(a+.35),128+(r+16)*sin(a+.35));g.stroke()}g.fillStyle='#fff1e6aa';g.beginPath();g.ellipse(168,92,26,9,.7,0,7);g.fill()},
 37:g=>{g.fillStyle='#f8d782';g.fillRect(0,0,256,256);g.lineWidth=15;g.strokeStyle='#d9962e';g.strokeRect(3,3,250,250);for(let i=0;i<15;i++){const x=34+fijo(i)*188,y=34+fijo(i,3)*188,r=6+fijo(i,6)*17;g.fillStyle='#dfae4a';g.beginPath();g.ellipse(x,y,r,r*.82,.4,0,7);g.fill();g.fillStyle='#eec365';g.beginPath();g.ellipse(x+r*.16,y+r*.2,r*.78,r*.62,.4,0,7);g.fill()}},
 38:g=>{g.fillStyle='#eeae9f';g.fillRect(0,0,256,256);for(let i=0;i<420;i++){g.fillStyle=i%2?'#f6c5b9':'#e39c8c';g.globalAlpha=.5;g.fillRect(fijo(i)*256,fijo(i,2)*256,2,2)}g.globalAlpha=1;for(let i=0;i<44;i++){const a=i*2.4,r=17*Math.sqrt(i);g.fillStyle='#fff3ea';g.beginPath();g.ellipse(128+r*cos(a),128+r*sin(a),4+5*fijo(i,7),4+4*fijo(i,8),fijo(i)*3,0,7);g.fill()}for(const [x,y] of [[88,82],[172,104],[112,176],[186,180]]){g.fillStyle='#7f9440';g.beginPath();g.ellipse(x,y,15,14,0,0,7);g.fill();g.fillStyle='#a9bd5e';g.beginPath();g.ellipse(x,y,11,10,0,0,7);g.fill();g.fillStyle='#cf3a2a';g.beginPath();g.arc(x,y,5,0,7);g.fill()}g.lineWidth=6;g.strokeStyle='#c9543f';g.beginPath();g.arc(128,128,125,0,7);g.stroke()}}
const RADIO={36:.064,37:.058,38:.072},CORTEZA={36:'#b05f4c',37:'#cf8a2a',38:'#c24f3b'}
function hoja(id){// Una loncha: plana del todo no hay ninguna.
 const r=RADIO[id];if(id===37){const g=new T.PlaneGeometry(2*r,2*r,8,8).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,z=p.getZ(i)/r;p.setY(i,.0032*x*x+.0026*sin(z*2.2+x))}g.computeVertexNormals();return g}
 const g=new T.RingGeometry(.0004,r,30,5).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=hypot(x,z)/r;p.setY(i,.0085*k*k*sin(a*3+.6)+.003*k*sin(a*7))}g.computeVertexNormals();return g}
function colgada(id){// La de probar cuelga de los dedos por una esquina: hace pliegues desde el pellizco y se riza abajo.
 const r=RADIO[id],g=id===37?new T.PlaneGeometry(2*r,2*r,16,16):new T.RingGeometry(.0004,r,40,9),p=g.attributes.position,X=.50*r,Y=id===37?.94*r:.80*r;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),dx=x-X,dy=y-Y,d=hypot(dx,dy)/(2*r),a=Math.atan2(dx,-dy);p.setXYZ(i,X+dx*(.72+.28*sat(d*1.5)),y,.17*r*sin(a*5.2+.5)*sat(d*2.4)*(1-.35*d)+.26*r*sat((d-.62)/.38)**2+.10*r*dx/r)}g.computeVertexNormals();return g}
export function crearCorte(S){
 const {tienda,genero,memo,camera}=S,mate=S.sitio.mate,montse=S.gente.montse,g0=new T.Group();g0.name='Charcutería';tienda.add(g0)
 const P=V(),Q=V(),W=V(),X=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ')
 const viste=m=>S.viste(m),dib=Object.fromEntries(PIEZAS.map(id=>[id,lienzo(256,256,CARA[id])])),carne=Object.fromEntries(PIEZAS.map(id=>[id,viste(new T.MeshLambertMaterial({map:dib[id],side:T.DoubleSide}))]))
 // ── La cortadora, roja y con su filete dorado ──
 const maq=new T.Group();maq.position.set(MAQ.x,TAPA,MAQ.z);maq.rotation.y=MAQ.a;g0.add(maq)
 const rojo='#c4271c',oro='#e8b93a',cromo='#cfd6d9',L=[],m=(g,c,b,l)=>L.push(color(g,c,b,l)),caja=(w,h,d)=>new T.BoxGeometry(w,h,d),cil=(r,h,n=24,r2=r)=>new T.CylinderGeometry(r,r2,h,n)
 {const base=new T.Shape(),w=.17,d=.12,r=.035;base.moveTo(-w+r,-d);base.lineTo(w-r,-d);base.quadraticCurveTo(w,-d,w,-d+r);base.lineTo(w,d-r);base.quadraticCurveTo(w,d,w-r,d);base.lineTo(-w+r,d);base.quadraticCurveTo(-w,d,-w,d-r);base.lineTo(-w,-d+r);base.quadraticCurveTo(-w,-d,-w+r,-d);m(new T.ExtrudeGeometry(base,{depth:.040,bevelSize:.006,bevelThickness:.006,bevelSegments:3,curveSegments:6}).rotateX(-PI/2).translate(-.05,.012,0),rojo,.8)
  for(const x of [-1,1])for(const z of [-1,1])m(cil(.014,.014,12).translate(-.05+x*.13,.006,z*.085),'#23292d',.3)
  // Cuerpo del motor, detrás del disco, y el aro que lo guarda
  m(new T.CapsuleGeometry(.046,.09,6,18).rotateX(PI/2).translate(.005,.125,-.020),rojo,.8);m(cil(.030,.05,20).rotateZ(PI/2).translate(.030,.155,0),cromo,1);m(caja(.05,.11,.075).translate(.0,.085,-.01),rojo,.8)
  m(new T.TorusGeometry(.1115,.0075,8,40,PI*1.15).rotateZ(-PI*.10).rotateY(PI/2).translate(.047,.165,0),rojo,.8);m(new T.TorusGeometry(.1115,.0022,6,40,PI*1.15).rotateZ(-PI*.10).rotateY(PI/2).translate(.0545,.165,0),oro,1)
  for(const z of [-1,1])m(caja(.30,.0025,.004).translate(-.05,.036,z*.1265),oro,1);m(cil(.0105,.012,16).rotateX(PI/2).translate(-.175,.040,.128),'#2fae5a',.7,.35)
  // Guías del carro
  for(const x of [-.155,-.075])m(cil(.006,.27,10).rotateX(PI/2).translate(x,.070,0),cromo,1)}
 maq.add(new T.Mesh(junta(L.splice(0)),mate))
 const brillo=lienzo(256,256,g=>{const q=g.createConicGradient?g.createConicGradient(0,128,128):null;if(q){for(let i=0;i<=16;i++)q.addColorStop(i/16,['#eef3f5','#9fabb0','#dfe7ea','#7f8d93'][i%4]);g.fillStyle=q}else g.fillStyle='#cdd6da';g.fillRect(0,0,256,256);g.strokeStyle='#5f6d7355';for(let r=20;r<128;r+=5){g.lineWidth=.8;g.beginPath();g.arc(128,128,r,0,7);g.stroke()}g.fillStyle='#8e1d14';g.beginPath();g.arc(128,128,30,0,7);g.fill();g.fillStyle='#e8b93a';g.beginPath();g.arc(128,128,9,0,7);g.fill()})
 const disco=new T.Mesh(new T.CylinderGeometry(.106,.106,.003,44).rotateZ(PI/2),[mate2('#dfe6e9'),mate2('#ffffff',brillo),mate2('#ffffff',brillo)]);disco.position.set(.049,.165,0);maq.add(disco)
 function mate2(c,map){return new T.MeshPhongMaterial({color:c,map:map||null,shininess:120,specular:0x8fa0a8,emissive:0x5a666a,emissiveIntensity:.35})}
 // El carro con la pieza: va y viene, y a cada pasada una loncha.
 const carro=new T.Group();maq.add(carro);m(caja(.150,.008,.150).translate(-.115,.082,0),cromo,1);m(caja(.006,.07,.150).translate(-.045,.118,0).scale(1,.001,1),cromo,1);m(caja(.008,.075,.150).translate(-.193,.122,0),cromo,1);m(cil(.007,.075,12).translate(-.193,.195,.055),cromo,1);m(new T.SphereGeometry(.0165,16,12).translate(-.193,.238,.055),'#23292d',.8);carro.add(new T.Mesh(junta(L.splice(0)),mate))
 const fajas=lienzo(768,256,g=>{[['#f7f1e2','PERNIL DOLÇ','jamón cocido extra','#b0302a','#d9a531'],['#f2b632','FORMATGE','queso de la casa','#7a2f12','#fff3c4'],['#c8231c','MORTADEL·LA','con su aceituna','#fff3dc','#f2c230']].forEach(([f,a,b,c,o],i)=>{const x=i*256;g.fillStyle=f;g.fillRect(x,0,256,256);g.fillStyle=o;for(const q of [0,240])g.fillRect(x+q,0,16,256);g.save();g.translate(x+128,128);g.rotate(-PI/2);g.fillStyle=o;g.beginPath();g.ellipse(0,0,116,74,0,0,7);g.fill();g.fillStyle=f;g.beginPath();g.ellipse(0,0,109,67,0,0,7);g.fill();texto(g,a,0,-12,42,c,{ancho:200});texto(g,b,0,28,20,c,{tipo:'Letra,Arial',peso:700,ancho:170});g.restore()})}),fajaMat=viste(new T.MeshLambertMaterial({map:fajas}));fajas.wrapT=T.RepeatWrapping
 const pieza=(id,l=LARGO)=>{const r=RADIO[id],G=new T.Group(),cuerpo=new T.Mesh(id===37?color(new T.BoxGeometry(l,2*r,2*r),CORTEZA[id],.35):color(new T.CylinderGeometry(r,r,l,34,1,true).rotateZ(PI/2),CORTEZA[id],.5),mate),cara=new T.Mesh(id===37?new T.PlaneGeometry(2*r,2*r):new T.CircleGeometry(r,34),carne[id]);cuerpo.position.x=-l/2;cara.rotation.y=PI/2;cara.position.x=.0006;const c2=cara.clone();c2.name='Culo de la pieza';c2.position.x=-l-.0006;c2.rotation.y=-PI/2;{const i=PIEZAS.indexOf(id),f=new T.Mesh(id===37?new T.BoxGeometry(.112,2*r+.003,2*r+.003):new T.CylinderGeometry(r+.0016,r+.0016,.112,34,1,true).rotateX(0).rotateZ(PI/2),fajaMat),uv=f.geometry.attributes.uv;for(let q=0;q<uv.count;q++){const a=uv.getX(q),b=uv.getY(q);id===37?q<20?uv.setXY(q,(i+1-a)/3,1-b):uv.setXY(q,(i+a)/3,b):uv.setXY(q,(i+b)/3,-a*2)}f.position.x=-l*.56;G.add(cuerpo,cara,c2,f)}G.r=r;G.name='Pieza · '+articulos[id].nombre;return G}
 const piezas=Object.fromEntries(PIEZAS.map((id,i)=>[id,pieza(id)]));for(const G of Object.values(piezas))g0.add(G)
 // ── La tabla de las tres piezas, la báscula, el caracol de los números y el luminoso ──
 const quieto=[];{const a=(g,c,b,l)=>quieto.push(color(g,c,b,l));a(caja(.40,.018,.21).translate(TABLA.x,TAPA+.009,TABLA.z),'#c08a4c',.3);for(let i=0;i<3;i++)a(caja(.108,.004,.17).translate(TABLA.x+(i-1)*.128,TAPA+.020,TABLA.z),'#fbf7ea',.3)
  a(caja(.27,.040,.235).translate(BAL.x,TAPA+.022,BAL.z),'#eef1f0',.7);a(caja(.250,.010,.215).translate(BAL.x,TAPA+.052,BAL.z),cromo,1);a(caja(.06,.05,.05).translate(PANT.x-.055,TAPA+.030,PANT.z-.012),'#d5dbdb',.6);a(caja(.205,.105,.040).rotateX(-.30).translate(PANT.x,PANT.y,PANT.z-.020),'#eef1f0',.6)
  a(cil(.013,TORNO.y-.13,12).translate(TORNO.x,(TORNO.y)/2+.05,TORNO.z),cromo,1);a(cil(.05,.012,20).translate(TORNO.x,.86,TORNO.z),cromo,.8)
  // El caracol: un tambor rojo con su lengüeta de papel
  a(cil(.066,.040,30).rotateX(PI/2).translate(TORNO.x,TORNO.y+.035,TORNO.z),'#d8261b',.9);a(new T.TorusGeometry(.066,.005,8,30).translate(TORNO.x,TORNO.y+.035,TORNO.z+.020),'#a5170e',.9);a(caja(.048,.052,.040).translate(TORNO.x+.040,TORNO.y-.010,TORNO.z),'#d8261b',.9);a(caja(.040,.004,.030).translate(TORNO.x+.042,TORNO.y-.036,TORNO.z),'#4a0b06',.2)
  a(caja(.60,.235,.07).translate(LUZ.x,LUZ.y,LUZ.z),'#23292d',.5);for(const s of [-1,1])a(cil(.006,.80,8).translate(LUZ.x+s*.24,LUZ.y+.50,LUZ.z),'#d7a72c',.8)}
 g0.add(new T.Mesh(junta(quieto),mate))
 const sutorno=lienzo(200,200,g=>{g.clearRect(0,0,200,200);g.fillStyle='#fff';g.beginPath();g.arc(100,100,76,0,7);g.fill();texto(g,'SU',100,72,42,'#c0221a');texto(g,'TURNO',100,112,38,'#c0221a',{ancho:140});g.fillStyle='#c0221a';g.beginPath();g.moveTo(100,164);g.lineTo(78,138);g.lineTo(122,138);g.fill()}),pega1=new T.Mesh(new T.CircleGeometry(.060,30),viste(new T.MeshLambertMaterial({map:sutorno,transparent:true})));pega1.position.set(TORNO.x,TORNO.y+.035,TORNO.z+.0206);g0.add(pega1)
 // Los dígitos, de siete segmentos y a mano.
 const luz=lienzo(512,190),SEG=[0b1111110,0b0110000,0b1101101,0b1111001,0b0110011,0b1011011,0b1011111,0b1110000,0b1111111,0b1111011]
 let puesto=-1;function marca(n,flash=0){const k=n*4+flash;if(k===puesto)return;puesto=k;const g=luz.g;g.fillStyle='#150605';g.fillRect(0,0,512,190);texto(g,'SU TURNO',150,52,44,'#ffcf6b');texto(g,'su turno, por favor'.replace('su turno','torn'),150,98,23,'#b98a45',{tipo:'Letra,Arial',peso:700});texto(g,'CHARCUTERÍA',150,142,28,'#ff7a5c',{ancho:230});const dig=(d,x)=>{const L=[[x+10,20,56,13],[x+64,31,13,58],[x+64,101,13,58],[x+10,157,56,13],[x-1,101,13,58],[x-1,31,13,58],[x+10,88,56,13]];L.forEach(([a,b,w,h],i)=>{const si=SEG[d]>>(6-i)&1;g.fillStyle=si?flash===1?'#fff0d8':'#ff3b25':'#3a0f0b';g.beginPath();g.roundRect?.(a,b,w,h,5);g.fill()})};dig(floor(n/10)%10,302);dig(n%10,402);luz.needsUpdate=true}
 const panel=new T.Mesh(new T.PlaneGeometry(.565,.210),new T.MeshBasicMaterial({map:luz,toneMapped:false}));panel.position.set(LUZ.x,LUZ.y,LUZ.z+.0356);g0.add(panel)
 const peso=lienzo(256,110),visor=new T.Mesh(new T.PlaneGeometry(.186,.080),new T.MeshBasicMaterial({map:peso,toneMapped:false}));visor.position.set(PANT.x,PANT.y+.0062,PANT.z-.0001);visor.rotation.x=-.30;g0.add(visor)
 let pesoVisto=-1;function pesa(gr,pr){const n=round5(gr);if(n===pesoVisto)return;pesoVisto=n;const g=peso.g;g.fillStyle='#0e2b22';g.fillRect(0,0,256,110);texto(g,(n/1000).toFixed(3).replace('.',',')+' kg',240,40,46,'#8dff9d',{ali:'right',tipo:'monospace',peso:700});texto(g,gr>1?dinero(pr*n/100):'—',240,86,28,'#5fd47a',{ali:'right',tipo:'monospace',peso:700});peso.needsUpdate=true}
 // ── Papel, lonchas, bulto y numerito ──
 const cera=lienzo(256,256,g=>{g.fillStyle='#fbf8ee';g.fillRect(0,0,256,256);g.globalAlpha=.55;for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.save();g.translate(32+i*64+(j%2)*28,36+j*62);g.fillStyle='#d8342a';g.beginPath();g.moveTo(-15,0);g.bezierCurveTo(-15,-12,6,-11,8,0);g.quadraticCurveTo(12,-3,12,-8);g.quadraticCurveTo(17,-12,20,-11);g.quadraticCurveTo(18,-6,15,-5);g.bezierCurveTo(14,9,-15,10,-15,0);g.fill();g.restore()}g.globalAlpha=1})
 const papel=new T.Mesh(new T.PlaneGeometry(.27,.235,14,12).rotateX(-PI/2),viste(new T.MeshLambertMaterial({map:cera,side:T.DoubleSide}))),PB=papel.geometry.attributes.position.array.slice();papel.visible=false;g0.add(papel)
 // El papel se dobla en cuatro tiempos: un lado, el otro, y las dos puntas.
 function dobla(a,b){const p=papel.geometry.attributes.position;for(let i=0;i<p.count;i++){let x=PB[i*3],y=.0016*sin(x*40)*cos(PB[i*3+2]*37),z=PB[i*3+2];const pl=(v,l,k)=>{const s=Math.sign(v),e=max(0,abs(v)-l),an=k*PI*.94,R=e;return [s*(min(abs(v),l)+R*cos(an)),R*sin(an)]};const [x2,h]=pl(x,.078,a),[z2,h2]=pl(z,.058,b);p.setXYZ(i,x2,y+h+h2+(a>.9?.018:0)*0,z2)}p.needsUpdate=true;papel.geometry.computeVertexNormals()}
 dobla(0,0)
 const bulto=new T.Mesh((()=>{const o=new T.BoxGeometry(.17,.034,.125,8,2,6),q=o.attributes.position;for(let n=0;n<q.count;n++){const x=q.getX(n)/.085,z=q.getZ(n)/.0625,y=q.getY(n);q.setY(n,y*(1-.45*x**4)*(1-.35*z**4)+(y>0?.002*sin(x*7+z*5):0))}o.computeVertexNormals();return o.translate(0,.017,0)})(),papel.material);bulto.visible=false;bulto.scale.setScalar(1.15);g0.add(bulto)
 const formas=Object.fromEntries(PIEZAS.map(id=>[id,hoja(id)])),lonchas=Array.from({length:14},()=>{const o=new T.Mesh(formas[36],carne[36]);o.visible=false;g0.add(o);return o})
 const cuelgan=Object.fromEntries(PIEZAS.map(id=>[id,colgada(id)])),de0=V(),deProbar=new T.Mesh(cuelgan[36],new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.40,emissiveMap:dib[36]}));deProbar.visible=false;deProbar.name='Loncha a probar';S.scene.add(deProbar);const boca=mordible(deProbar.material,{miga:'#f7c9bd',max:6,diente:.16})
 const nl=lienzo(128,170),numerito=new T.Mesh(new T.PlaneGeometry(.052,.069,1,8).translate(0,-.0345,0),new T.MeshLambertMaterial({map:nl,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.42,emissiveMap:nl})),NB=numerito.geometry.attributes.position.array.slice();numerito.name='Numerito';g0.add(numerito)
 function escribe(n){const g=nl.g;g.fillStyle='#fffdf4';g.fillRect(0,0,128,170);g.fillStyle='#d8261b';g.fillRect(0,0,128,26);texto(g,'SU TURNO',64,14,18,'#fff');texto(g,String(n),64,94,84,'#23272d');texto(g,'La Ballena Alegre',64,150,13,'#1d4a86',{tipo:'Mano,cursive',peso:400});nl.needsUpdate=true}
 const riza=k=>{const p=numerito.geometry.attributes.position;for(let i=0;i<p.count;i++){const u=-NB[i*3+1]/.069;p.setZ(i,k*.016*u*u)}p.needsUpdate=true;numerito.geometry.computeVertexNormals()}
 let turno=47;const cuelga=()=>{turno=(47+13*(memo.corte||0))%100;escribe(turno);if(numerito.parent!==g0)g0.add(numerito);numerito.position.set(TORNO.x+.042,TORNO.y-.034,TORNO.z+.002);numerito.rotation.set(-.12,0,0);numerito.scale.setScalar(1);numerito.visible=true;riza(1);marca((turno+97)%100)}
 const enTabla=id=>{const i=PIEZAS.indexOf(id),G=piezas[id];if(G.parent!==g0)g0.add(G);G.position.set(TABLA.x+(i-1)*.128,TAPA+.022+LARGO*.86,TABLA.z);G.rotation.set(0,-PI/2+.5+(i-1)*.25,PI/2,'YXZ');G.scale.set(.86,1,1)}
 PIEZAS.forEach(enTabla);cuelga();pesa(0,0);maq.updateMatrixWorld(true)
 // Desde la otra punta de la tienda, todo esto cabe en una pieza: los bultos con su faja, el disco y los dos letreros.
 const finos=[...Object.values(piezas),disco,carro,pega1,visor,numerito],basto=new T.Mesh(junta([
  ...PIEZAS.flatMap((id,i)=>{const G=piezas[id],r=RADIO[id],q=id===37,f=(l,r,c)=>color(q?new T.BoxGeometry(l,2*r,2*r):new T.CylinderGeometry(r,r,l,14).rotateZ(PI/2),c,.5);G.updateMatrix();return [f(LARGO,r,CORTEZA[id]).translate(-LARGO/2,0,0),f(.112,r+.002,['#f7f1e2','#f2b632','#c8231c'][i]).translate(-LARGO*.56,0,0)].map(g=>g.applyMatrix4(G.matrix))}),
  color(new T.CylinderGeometry(.106,.106,.003,20).rotateZ(PI/2).translate(.049,.165,0),'#cdd6da',1).applyMatrix4(maq.matrix),color(new T.CircleGeometry(.046,16).translate(TORNO.x,TORNO.y+.035,TORNO.z+.0206),'#fbf3ee',.3),color(new T.PlaneGeometry(.186,.080).rotateX(-.30).translate(PANT.x,PANT.y+.0062,PANT.z),'#0e2b22',.6)]),mate);basto.name='Charcutería, de lejos';basto.visible=false;g0.add(basto)
 const culos=[];g0.traverse(o=>{if(o.name==='Culo de la pieza')culos.push(o)})
 function deLejos(d){const si=d>=6;for(const o of culos)o.visible=!d;if(basto.visible===si)return;basto.visible=si;for(const o of finos)o.traverse(k=>k.layers.set(si?31:0))}
 // ── El turno, por fases ──
 let fase='',t=0,f0=0,id=36,corta=false,ciclo=0,n=0,gr=0,vis=new Muelle(0,22,.3),girando=0,suelto=0,papelN=0,vuelo=null,motor=null,otro=0,bocados=0,tirando=null,listo=false,prisa=false,ticketEn=0,rep=0
 const pasaA=f=>{fase=f;f0=t;S.modoA('corte');pinta()},u=()=>t-f0,di=(s,o)=>S.dice(quien,s,o),quien={p:V(),eyes:1.60,i:41}
 const mD=V(-5.2,1.42,-5.1),mI=V(-4.8,1.38,-5.15),mD2=mD.clone(),mI2=mI.clone();let formaD='abierta',formaI='abierta',incl=.12,mx=-4.93,miraA=null
 function encargo(p){const y0=SUELO+SUBE,a=v=>({x:v.x-p.x,y:v.y-y0,z:v.z-p.z});return {inclina:incl,mano:s=>{const v=a(s<0?mD:mI);return {k:1,...v,rx:-PI/2+(s<0?formaD==='da'?.55:0:formaI==='da'?.55:0),ry:0,rz:s*.12,fuerza:.8,forma:(s<0?formaD:formaI)==='da'?'pinza':s<0?formaD:formaI}},cara:{contenta:.5}}}
 function empieza(){
  t=0;f0=0;n=0;gr=0;corta=false;ciclo=0;suelto=9;vuelo=null;bocados=0;tirando=null;listo=false;prisa=false;girando=0;vis.pon(0);papel.visible=bulto.visible=deProbar.visible=false;for(const o of lonchas)o.visible=false;PIEZAS.forEach(enTabla);cuelga();pesa(0,0)
  {const l=S.listaPendiente?.()?.faltan.find(i=>PIEZAS.includes(i)),d=S.datos();elegido=max(0,PIEZAS.indexOf(l??PIEZAS.find(i=>!d.cesta.includes(i))??36))}servido=false;montse.encargo=encargo;montse.callado=true;montse.libre=true;etq=null;pasaA('numero')
 }
 let etq=null,servido=false
 function pinta(){
  const {ui}=S,d=S.datos();ui.titulo.textContent='Charcutería';ui.sumaTienda.innerHTML=`<small>${d.cesta.length}/6</small>${dinero(d.cesta.reduce((s,i)=>s+articulos[i].precio,0))}`;S.nota(null)
  if(fase==='numero')S.boton('usar','Coger número');else if(fase==='turno')S.boton('avanzar','¡Voy!');else if(fase==='pide')S.boton(servido?'caminar':'usar',servido?'Seguir':'Ponme '+['jamón','queso','mortadela'][elegido]);else if(fase==='corta')S.boton('tijeras',n?'Mantén · Más':'Mantén para cortar');else if(fase==='prueba')S.boton('comer','Probar');else S.boton('','',false)
  if(fase==='pide'&&!etq){etq=S.etiquetas(PIEZAS.map(id=>({id})));etq.forEach((o,i)=>{const a=articulos[o.id];o.b.dataset.corte=o.id;o.b.setAttribute('aria-pressed',d.cesta.includes(o.id));o.b.onclick=()=>pide(o.id);o.b.onpointerenter=ev=>{if(ev.pointerType!=='touch'){apunta(i);pinta()}};o.b.innerHTML=`<span><kbd>${i+1}</kbd><b>${a.nombre}</b><em>${d.cesta.includes(o.id)?'En la cesta':dinero(a.precio)}</em></span>`});marcaEtq()}else if(fase!=='pide'&&etq){S.ui.etiquetas.replaceChildren();etq=null}
 }
  let elegido=0;const saltos=PIEZAS.map(()=>new Muelle(0,17,.36)),apunta=i=>{if(fase!=='pide'||i===elegido)return;elegido=i;saltos[i].v+=1.5;S.suena('s:gira',{tono:.94+.05*i});marcaEtq()},marcaEtq=()=>etq?.forEach((o,i)=>o.b.classList.toggle('sobre',i===elegido))
 function numeroMio(){if(fase!=='numero'||listo||S.desde<.3)return;listo=true;tirando={t:0};S.suena('s:numerito')}
 function pide(k){
  if(fase!=='pide'||u()<.15)return;id=k;n=0;gr=0;otro=0;S.suena('tap');memo.lonja=PIEZAS.indexOf(k);di(elige(PIDES[k]),{dur:1.4});for(const o of lonchas){o.geometry=formas[k];o.material=carne[k];o.visible=false}pasaA('pone')}
 function aprieta(si){
  if(fase==='corta'){if(si&&!corta){corta=true;S.suena('tap',{vol:.5})}else if(!si){corta=false;suelto=t}}
  else if(si)principal()
 }
 function principal(){
  if(fase==='numero')numeroMio();else if(fase==='turno'){prisa=true}else if(fase==='pide'){if(u()>.4)servido?S.salir():pide(PIEZAS[elegido])}else if(fase==='prueba')prueba()
 }
 function prueba(){if(fase!=='prueba')return;if(!deProbar.tuya){if(u()>.45)deProbar.tuya=t}else if(t-deProbar.tuya>.42&&!deProbar.va)deProbar.va=1e-6}
 function muerde(){
  deProbar.ultimo=t;const r=RADIO[id],[x,y,q]=[[-.42,-.92,.66],[.42,-.72,.70],[-.55,-.10,.74],[.35,.40,1.3]][bocados];boca.muerde(V(r*x,r*y,0),r*q);bocados++;S.suena(bocados%2?'s:blandito':'s:mordisco',{tono:entre(.95,1.1)});S.suena('s:mastica',{delay:.12,vol:.7});S.golpe(.35)
  if(bocados>=4){deProbar.visible=false;memo.corte=min(9999,(memo.corte||0)+1);S.save();S.grito('¡Mmm!','mio');di(elige(PROBADO),{dur:1.5});setTimeout(()=>fase&&S.grito(''),900);const d=S.datos();servido=true;elegido=max(0,PIEZAS.findIndex(i=>!d.cesta.includes(i)));pasaA('pide');cuelga();numerito.visible=false}
 }
 function cae1(){
  // Una loncha: se despega del disco, planea y se posa doblándose un poco.
  const o=lonchas[n%14],w=entre(15,22);o.visible=true;o.t=0;o.a=entre(-.5,.5)+(n%2?PI:0);o.dx=entre(-.020,.020);o.dz=entre(-.014,.014);o.n=n;n++;gr+=w;S.suena('s:corte',{tono:entre(.95,1.08),vol:.8});S.suena('s:loncha',{delay:.20,tono:entre(.92,1.12)});S.golpe(.10)
  if(gr>=94&&gr-w<94){S.suena('tap',{tono:1.6});di(elige(CIEN),{dur:1.3})}if(n>=14){corta=false;suelto=t-1;di(elige(PIEZA),{dur:1.4})}pinta()
 }
 function avanza(dt){
  t+=dt;const k=u()
  if(fase==='numero'){if(tirando&&(tirando.t+=dt)>.95)pasaA('turno'),rep=0}
  else if(fase==='turno'){
   const T0=prisa?.12:.75,q=[(turno+98)%100,(turno+99)%100,turno];if(rep<3&&k>(prisa?.1:.35)+rep*T0){marca(q[rep],1);S.suena('s:luminoso',{tono:rep===2?1.12:1});rep++;listo=k;if(rep===2&&!prisa)S.gente.di(S.gente.abuela,elige(['¿Ese era el mío? Ah, no.','El mío es el 64. Hay tiempo.']),S.dice);if(rep===3)setTimeout(()=>fase==='turno'&&(di('¡El '+num(turno)+'!',{dur:1.5}),S.manos.empuja(S.manos.D,0,1.4,0)),180)}
   if(k-listo>.14&&rep)marca(q[rep-1],k-listo<.9&&sin(k*26)>0?2:0)
   if(rep===3&&k-listo>(prisa?.7:1.25)){pasaA('pide');const l=memo.lonja;di(elige(l!=null&&(memo.corte||0)>0&&random()<.6?OTRO(['York','Queso','Mortadela'][l]):QUE),{dur:1.8})}
  }else if(fase==='pone'){if(k>.62&&!motor){motor={t:0};S.suena('s:motor',{vol:.7});S.suena('s:clic')}if(k>.85){pasaA('corta');suelto=t+2.5;di(elige(BASTA),{dur:1.3})}}
  else if(fase==='corta'){
   // Un toque, una loncha; si se mantiene, no para.
   if(corta||ciclo>0){const a=ciclo;ciclo+=dt/(S.prefs.quieto?.42:.52);if(a<=0)S.suena('s:carro',{vol:.7});if(a<.5&&ciclo>=.5)cae1();if(ciclo>=1){ciclo=corta&&n<14?.0001:0;if(ciclo)S.suena('s:carro',{vol:.55});else suelto=max(suelto,t)}}
   if(n>=2&&!corta&&!ciclo&&t-suelto>1.15){di(elige(CORTADO(gr)),{dur:1.6});pasaA('envuelve')}
  }else if(fase==='envuelve'){
   const una=(q,v,f)=>{if(k>=v&&!(otro>>q&1)){otro|=1<<q;f()}};una(0,.10,()=>{S.suena('s:envuelve');motor=null});una(1,.55,()=>S.suena('s:brrt'));una(2,1.02,()=>{S.suena('s:plaf');S.golpe(.45);bulto.visible=false;papel.visible=false;for(const o of lonchas)o.visible=false});if(k>1.30)pasaA('da')
  }else if(fase==='da'){
   if(k>.34&&!vuelo&&!(otro>>5&1)){otro|=32;const d=S.datos();if(d.cesta.includes(id)||d.cesta.length>=6){di(d.cesta.includes(id)?'Este te lo cambio por el de antes.':'En la cesta no te cabe. Te lo guardo.',{dur:1.7});genero[id].userData.guardado=1}else{d.cesta.push(id);S.save();S.refrescar();S.suena('s:loncha');vuelo={t:0};pinta()}}
   if(k>1.0&&!vuelo){boca.entero();bocados=0;deProbar.geometry=cuelgan[id];deProbar.material.map=deProbar.material.emissiveMap=dib[id];deProbar.va=0;deProbar.material.needsUpdate=true;deProbar.visible=true;deProbar.tuya=0;deProbar.ultimo=0;genero[id].userData.guardado=0;pasaA('prueba');di(elige(PRUEBA),{dur:1.6})}
  }else if(fase==='prueba'){if(!deProbar.tuya&&k>2.6)deProbar.tuya=t;if(deProbar.tuya&&!deProbar.va&&t-deProbar.tuya>1.7&&t-(deProbar.ultimo||0)>.62)deProbar.va=1e-6;if(deProbar.va){const a=deProbar.va;deProbar.va+=dt;if(a<.15&&deProbar.va>=.15)muerde();if(deProbar.va>.36)deProbar.va=0}}
  if(motor){motor.t+=dt;if(motor.t>2.25){motor.t=0;S.suena('s:motor',{vol:.7})}}
  girando=hacia(girando,motor?1:0,motor?5:1.8,dt)
 }
 const enMaq=(x,y,z,o)=>{o.set(x,y,z).applyAxisAngle(ARR,MAQ.a);o.x+=MAQ.x;o.y+=TAPA;o.z+=MAQ.z;return o}
 function coloca(dt){
  const {D,I}=S.manos,k=u(),cm=camera.matrixWorld.elements,an=S.ancho;if(!S.bolsa.visible)S.manos.ante(I,-.34,-.72,-.40,.3,-.3,0)
  disco.rotation.x+=girando*dt*23
  // El carro: adelante despacio, vuelta deprisa.
  const c=ciclo<=0?0:ciclo<.62?suave(ciclo/.62):1-suave((ciclo-.62)/.38),cz=.085-.170*c;carro.position.z=cz
  // La pieza: de la tabla al carro, y ahí se queda mientras se corta.
  const G=piezas[id],largo=1-.022*n;if(fase==='pone'||fase==='corta'||fase==='envuelve'&&k<.5){
   const e=fase==='pone'?suave((k-.18)/.44):1;enMaq(.040-.0,.086+G.r,cz,P);const i=PIEZAS.indexOf(id);Q.set(TABLA.x+(i-1)*.128,TAPA+.022+LARGO*.86,TABLA.z);G.position.lerpVectors(Q,P,e);G.position.y+=.13*sin(PI*e);q0.setFromEuler(eu.set(0,-PI/2+.5+(i-1)*.25,PI/2,'YXZ'));q1.setFromEuler(eu.set(0,MAQ.a,0,'YXZ'));G.quaternion.slerpQuaternions(q0,q1,e);G.scale.set(mez(.86,1,e)*largo,1,1)}
  else for(const q of PIEZAS)if(piezas[q].position.y<TAPA+.1||q===id)enTabla(q)
  if(fase==='pide')PIEZAS.forEach((q,i)=>{const m=saltos[i].va(0,dt),e=i===elegido?1:0,G=piezas[q];G.alza=hacia(G.alza||0,e,12,dt);G.position.y=TAPA+.022+LARGO*.86+.016*G.alza+max(0,m)*.12;G.position.z=TABLA.z+.02*G.alza;G.rotation.set(.05*G.alza,-PI/2+.5+(i-1)*.25+.35*G.alza*sin(t*1.5),PI/2+m*.25,'YXZ')})
  // Lonchas que caen.
  if(fase==='corta'||fase==='pone')if(!papel.visible&&k>.3){papel.visible=true;dobla(0,0);papelN=t;S.suena('papel',{vol:.6})}
  if(papel.visible&&fase!=='envuelve'){const e=suave((t-papelN)/.25);papel.position.set(BAL.x+.10*(1-e),BAL.y+.16*(1-e),BAL.z-.16*(1-e));papel.rotation.set(.3*(1-e),-.10,0)}
  for(const o of lonchas)if(o.visible&&fase==='corta'){o.t+=dt;const a=sat(o.t/.26),e=a*a;enMaq(.062,.150-.02*e,-.02,P);Q.set(BAL.x+o.dx,BAL.y+.004+.0036*o.n,BAL.z+o.dz);o.position.lerpVectors(P,Q,suave(a));o.position.y=mez(P.y,Q.y,e)+.02*sin(PI*a);q0.setFromEuler(eu.set(0,MAQ.a,-PI/2,'YXZ'));q1.setFromEuler(eu.set(.05*sin(o.n*3),o.a,.05*cos(o.n*2),'YXZ'));o.quaternion.slerpQuaternions(q0,q1,suave(a*1.15));const b=o.t-.26,s=b>0?1+.22*sin(b*30)*exp(-b*11):1;o.scale.set(s,a<1?1.6-.6*a:(1+1.6*sin(b*30)*exp(-b*10)),s)}
  vis.va(gr,dt);if(fase==='corta'||fase==='pide'||fase==='pone')pesa(max(0,vis.x),articulos[id].precio)
  // Envolver, a dos manos.
  if(fase==='envuelve'){papel.position.set(BAL.x,BAL.y+.002,BAL.z);dobla(suave((k-.12)/.20),suave((k-.36)/.20));papel.visible=k<.62;if(k>=.62&&k<1.02&&!bulto.visible){bulto.visible=true;for(const o of lonchas)o.visible=false}bulto.position.set(BAL.x,BAL.y+.002,BAL.z);if(bulto.visible){const s=1.15*pasa(sat((k-.62)/.16),2);bulto.scale.set(s,1.15*(2-pasa(sat((k-.62)/.16),2)),s)}}
  const M=genero[id];if(fase==='envuelve'&&k>=1.02||fase==='da'&&!vuelo&&(k<.36||M.userData.guardado)){// Ya con su etiqueta: te lo tiende.
   if(M.parent!==tienda)tienda.add(M);const e=fase==='da'?M.userData.guardado?1-suave((k-.4)/.5):suave(k/.30):0;M.position.set(mez(BAL.x,-4.94,e),mez(BAL.y,1.50,e),mez(BAL.z,-4.80,e));M.scale.setScalar(1.15*(fase==='envuelve'?1+.10*sin(sat((k-1.02)/.16)*PI):1));M.rotation.set(.62*e,0,0);M.visible=!(M.userData.guardado&&k>.92);P.copy(M.position)}
  if(vuelo){const v=vuelo,d=S.datos(),j=max(0,d.cesta.indexOf(id));if(!v.p0){M.updateWorldMatrix(true,false);S.scene.attach(M);v.p0=M.position.clone();v.q0=M.quaternion.clone();v.s0=M.scale.x}v.t+=dt*(S.prefs.quieto?1.6:1);S.cestaEn(j,P);Q.copy(P);Q.y+=.38*S.cestaK;const a=suave((v.t-.14)/.38),ca=sat((v.t-.54)/.15);W.lerpVectors(v.p0,Q,.5);W.x+=cm[8]*.16;W.y+=.10;W.z+=cm[10]*.16
   if(v.t<.54)M.position.set(0,0,0).addScaledVector(v.p0,(1-a)**2).addScaledVector(W,2*a*(1-a)).addScaledVector(Q,a*a);else M.position.lerpVectors(Q,P,ca*ca);const e=mez(v.s0,.92*M.userData.caben*S.cestaK,suave((v.t-.25)/.28));M.scale.setScalar(e);S.giroCesta(j,q0);M.quaternion.slerpQuaternions(v.q0,q0,a);M.visible=true;if(v.t<.54)S.manoEn(id,W.copy(M.position),sat(v.t/.12),v.t>.14,e/1.15);if(v.t>=.66&&!v.sono){v.sono=1;S.cae(id);S.pesa(j,.2)}if(v.t>.70)vuelo=null}
  // La que se prueba: de su mano a la tuya, y a la boca.
  if(fase==='prueba'){// Los dedos, en la esquina de arriba; la loncha, colgando; y a cada bocado baja a la boca y vuelve.
   const o=deProbar,w=o.tuya?t-o.tuya:0,r=RADIO[id],px=.50*r,py=.80*r,b=o.va?sin(sat(o.va/.30)*PI):0,an=S.ancho;tienda.localToWorld(P.copy(mD).add(X.set(.01,-.030,.045)));P.y-=py;/* Al cogerla tú, deja de seguir la mano de Montse. */if(w<.15)de0.copy(P);else P.copy(de0)
   if(!o.tuya){o.position.copy(P);o.quaternion.copy(camera.quaternion).multiply(q1.setFromEuler(eu.set(0,.25*sin(t*2.1),.08*sin(t*2.7),'YXZ')))}
   else{const e=suave((w-.16)/.34);Q.set(an?-.01:-.018,mez(.012,-.072,b),mez(-.30,-.215,b)).applyMatrix4(camera.matrixWorld);o.position.lerpVectors(P,Q,e);o.quaternion.copy(camera.quaternion).multiply(q1.setFromEuler(eu.set(.12-.75*b,-.18+.10*sin(t*2.1),.07*sin(t*2.7)+.10*b,'YXZ')))}
   o.scale.setScalar(o.tuya?mez(1.1,1,sat(w/.4)):1.1*suave(k/.2));W.set(px,py,0).applyQuaternion(o.quaternion).add(o.position);if(!o.tuya){W.x+=cm[0]*.07-cm[4]*.10;W.y+=cm[1]*.07-cm[5]*.10;W.z+=cm[2]*.07-cm[6]*.10}S.manos.toca(D,W,.55,.95,.10,'pinza',!o.tuya||w<.12?.25:1)}
  else if(deProbar.visible)deProbar.visible=false
  // ── Tus manos ──
  if(fase==='numero'){
   const q=tirando?.t;P.set(TORNO.x+.042,TORNO.y-.034-.064,TORNO.z+.006);if(q==null){tienda.localToWorld(P);P.x+=cm[0]*.02+cm[8]*.05;P.y+=cm[1]*.02+cm[9]*.05-.045;P.z+=cm[2]*.02+cm[10]*.05;S.manos.toca(D,P,.85,.45,0,'pinza',.2)}
   else{// Pinza, tirón, ras, y te lo miras.
    const a=sat(q/.14),b=arr(sat((q-.16)/.16)),c2=suave((q-.34)/.34);tienda.localToWorld(P);P.y-=.035*b;W.copy(P);if(q>.32){if(numerito.parent!==S.scene)S.scene.attach(numerito);Q.set(-.015,.022,-.30).applyMatrix4(camera.matrixWorld);P.copy(tirando.p0||(tirando.p0=numerito.position.clone()));numerito.position.lerpVectors(P,Q,c2);q0.copy(camera.quaternion).multiply(q1.setFromEuler(eu.set(-.15,.06*sin(t*5),.05,'YXZ')));numerito.quaternion.slerp(q0,1-exp(-14*dt));riza(1-.6*c2);W.set(.016,-.063,.001).applyQuaternion(numerito.quaternion).add(numerito.position)}else numerito.position.y=TORNO.y-.034-.035*b
    S.manos.toca(D,W,.85,.55,.05,'pinza',mez(.2,1,a));if(q>.32&&!tirando.ras){tirando.ras=1;S.golpe(.25);S.motas(numerito.position,{n:4,color:'#fffdf4',vel:.25,sube:.2,cae:1,tam:.005,suave:0,dur:.6,forma:'trozo'})}}
  }else if(fase==='turno'){Q.set(an?.035:.120,an?-.085:-.045,-.32).applyMatrix4(camera.matrixWorld);numerito.position.lerp(Q,1-exp(-9*dt));q0.copy(camera.quaternion).multiply(q1.setFromEuler(eu.set(-.15,-.12,.05+.05*sin(t*2),'YXZ')));numerito.quaternion.slerp(q0,1-exp(-10*dt));W.set(.016,-.063,.001).applyQuaternion(numerito.quaternion).add(numerito.position);S.manos.toca(D,W,.85,.55,.05)
  }else{if(numerito.visible&&numerito.parent===S.scene){numerito.position.addScaledVector(X.set(0,-1,0),dt*(.5+3*k));numerito.rotation.z+=dt*2;if(k>.6)numerito.visible=false}if(!vuelo&&fase!=='prueba')S.reposaMano();if(fase==='da'&&!vuelo&&k<.36&&!M.userData.guardado){M.updateWorldMatrix(true,false);W.setFromMatrixPosition(M.matrixWorld);S.manoEn(id,W,.3+k,false,1)}}
  // ── Las de Montse ──
  incl=.12;formaD=formaI='abierta';miraA=null;let x0=fase==='pide'&&S.ancho?-4.73:-4.93
  if(fase==='numero'||fase==='turno'||fase==='pide'){const s=sin(t*1.7);mD2.set(-5.12+.05*s,TAPA+.05,-5.05);mI2.set(-4.74,TAPA+.05,-5.05);if(fase==='turno'&&rep===3){mI2.set(-4.60,1.83+.05*sin(t*13),-5.08);formaI='saluda'}if(fase==='pide'&&k>.4){mI2.set(TABLA.x-.10+.06*sin(t*1.4),TAPA+.235,TABLA.z-.075);x0=-4.84;incl=.14}}
  else if(fase==='pone'){const e=suave((k-.30)/.40);mD2.copy(G.position).add(X.set(mez(-.075,-.10,e),mez(-.07,-.02,e),-.055));mI2.copy(G.position).add(X.set(mez(.070,.05,e),mez(-.10,-.05,e),-.055));formaD=formaI='vaso';miraA=G.position;x0=mez(-4.66,-5.08,e);incl=.17}
  else if(fase==='corta'){enMaq(-.193,.245,cz+.055,mD2);formaD='puño';enMaq(.075,.10+.02*sin(t*3),-.10,mI2);mI2.lerp(P.set(BAL.x+.11,BAL.y+.10,BAL.z-.10),.55);miraA=(corta||ciclo)&&n%4!==3?enMaq(.05,.10,0,P):null;x0=-5.09;incl=.13}
  else if(fase==='envuelve'){const a=k<.36?suave((k-.10)/.2):1;x0=-4.98;mD2.set(BAL.x-.13*(1-a)-.05,BAL.y+.050+.02*sin(k*17),BAL.z-.05);mI2.set(BAL.x+.13*(1-a)+.05,BAL.y+.050+.02*cos(k*17),BAL.z-.05);if(k>.66&&k<.92)mI2.set(PANT.x-.02,TAPA+.17,PANT.z-.08);else if(k>=.92)mI2.set(BAL.x+.01,BAL.y+.11-.075*suave((k-.92)/.10),BAL.z-.02);miraA=bulto.position;incl=.20}
  else if(fase==='da'){if(M.userData.guardado||k<.42){mD2.copy(M.position).add(X.set(-.075,-.012,-.055));mI2.copy(M.position).add(X.set(.075,-.012,-.055));incl=.24;formaD=formaI='cuenco'}else{enMaq(.08,.10,-.03,mI2);mD2.set(-5.14,TAPA+.06,-5.05)}}
  else if(fase==='prueba'){mI2.set(-4.74,TAPA+.05,-5.05);if(!deProbar.tuya||t-deProbar.tuya<.16){mD2.set(-5.01,1.585,-4.865);incl=.24;formaD='da'}else mD2.set(-5.12,TAPA+.06,-5.05)}
  mD.lerp(mD2,1-exp(-15*dt));mI.lerp(mI2,1-exp(-15*dt));mx=hacia(mx,x0,6,dt);montse.x=mx;montse.z=ATRAS+.02;montse.rumbo=0;montse.a.root.updateWorldMatrix(true,false);quien.p.setFromMatrixPosition(montse.a.root.matrixWorld)
  // Mira lo que hace y, cuando te habla, a ti.
  if(miraA)montse.mira=(montse.mira||V()).copy(miraA);else{tienda.worldToLocal(X.copy(camera.position));montse.mira=(montse.mira||V()).copy(X)}
 }
 const arr=x=>x*x
 function vista(v){
  const an=S.ancho
  if(fase==='numero'){v.ojo.set(an?-4.70:-4.80,1.49,an?-3.66:-3.74);v.mira.set(an?-4.61:-4.64,1.255,TORNO.z);v.fov=an?46:36;v.plano='numero';v.T=.55}
  else if(fase==='turno'){v.ojo.set(-4.98,1.60,-3.66);v.mira.set(an?-5.28:-5.16,1.72,-5.1);v.fov=an?62:50;v.plano='turno';v.T=.45}
  else if(fase==='pide'){v.ojo.set(an?-4.67:-4.88,1.68,an?-3.58:-3.70);v.mira.set(an?-4.63:-4.80+.5*S.huecos.lado/innerWidth,an?1.50:1.555,-5.1);v.fov=an?62:S.bajo?48:45;v.plano='pide';v.T=.5}
  else if(fase==='prueba'||fase==='da'){v.ojo.set(an?-4.95:-4.90,1.68,an?-3.64:-3.74);v.mira.set(an?-4.95:-4.90,an?1.52:1.555,-5.1);v.fov=an?56:44;v.plano='prueba';v.T=.45}
  else{v.ojo.set(an?-4.86:-4.72,1.83,an?-3.90:-3.88);v.mira.set(an?-5.08:-5.04,1.505,-5.0);v.fov=an?56:45;v.plano='corta';v.T=.55}}
 function rotula(){
  if(!etq)return;const L=innerWidth,H=innerHeight,an=S.ancho;etq.forEach((o,i)=>{// En vertical, las tres en fila a lo ancho, bajo las piezas y en su mismo orden.
   P.set(TABLA.x+(i-1)*.128,TAPA+(an?.03:.02),TABLA.z+.10);tienda.localToWorld(P);const e=S.px(P);P.project(camera);const w=an?lim(.20*e,104,128):lim(.21*e,150,190),x=(P.x+1)/2*L+(i-1)*(an?w*.62:w*.55),y=(1-P.y)/2*H+(an?0:8);if(S.bajo){const R=L-S.huecos.lado,a=min(150,(R-14)/3-6);o.b.style.width=a.toFixed(0)+'px';o.b.style.transform=`translate(${(R-(3-i)*(a+6)).toFixed(1)}px,${y.toFixed(1)}px)`;return}if(an){const a=(L-36)/3;o.b.style.width=a.toFixed(0)+'px';o.b.style.transform=`translate(${(12+i*(a+6)).toFixed(1)}px,${y.toFixed(1)}px)`;return}o.b.style.width=w.toFixed(0)+'px';o.b.style.transform=`translate(${lim(x-w/2,4,L-w-4).toFixed(1)}px,${y.toFixed(1)}px)`})}
 // La cesta, entre tú y el cristal: a más distancia se metería dentro de la vitrina. En vertical no asoma hasta que hay algo que echarle.
 return {deLejos,get conCesta(){return !S.ancho||!/numero|turno|pide/.test(fase)},cercaCesta:.62,get cestaFuera(){return S.ancho?1.5:.7},/* Lo que te tiende ella viene hacia ti: no te echas encima del mostrador, y se la ve entera. */get tope(){return fase==='da'||fase==='prueba'?.14:.68},empieza,avanza,coloca,vista,rotula,pinta,principal,get fase(){return fase},get lonchas(){return n},vuela:k=>k===id&&(!!vuelo||fase==='envuelve'||fase==='da'&&!S.datos().cesta.includes(k)),
  acaba(){if(!fase)return;if(vuelo){S.pesa(0,.1);vuelo=null}fase='';motor=null;girando=0;corta=false;ciclo=0;S.ui.etiquetas.replaceChildren();etq=null;papel.visible=bulto.visible=deProbar.visible=false;for(const o of lonchas)o.visible=false;const M=genero[id];M.userData.guardado=0;if(!S.datos().cesta.includes(id))M.visible=false;tienda.add(M);PIEZAS.forEach(enTabla);cuelga();pesa(0,0);carro.position.z=.085;montse.encargo=null;montse.callado=false;montse.libre=false;montse.mira=null;montse.x=montse.x0;montse.z=montse.z0;montse.rumbo=null},
  teclea(c,ev){const q=/^(Digit|Numpad)[1-3]$/.test(c)?+c.at(-1)-1:-1;if(q>=0){pide(PIEZAS[q]);return true}const mv={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[c];if(mv&&fase==='pide'){servido=false;apunta(lim(elegido+mv,0,2));pinta();return true}if(c==='Space'||c==='Enter'||c==='KeyE'){aprieta(true);return true}},
  levanta(c){if(c==='Space'||c==='Enter'||c==='KeyE')aprieta(false)},
  pulsa(r){if(fase==='pide'){let m=null,q=70;for(const k of PIEZAS){const d=S.dista(r,P.copy(piezas[k].position).setY(TAPA+.12));if(d<q){q=d;m=k}}if(m)pide(m);return}aprieta(true)},suelta(){aprieta(false)}}
}
const ARR=new T.Vector3(0,1,0),round5=v=>Math.round(v)
