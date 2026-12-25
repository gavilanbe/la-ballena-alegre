// La ballenita de la puerta: una moneda, dos vueltas de vals, y a cabalgar entre olas de chapa.
// Se monta de un salto, la moneda se mete con la mano derecha, y quien le coge el compás la hace soplar.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {crearEscena} from '../vivo/escena.js'
import {deshace} from '../luz-personas.js'
import {junta} from './sitio.js'
import {TONADA} from './ruidos.js'
import {localSuper} from '../surtido.js'
import {V,PI,sin,cos,abs,min,max,sqrt,floor,hypot,atan2,exp,sat,suave,mez,lim,hacia,frena,elige,entre,fijo,lienzo,texto} from './comun.js'
export const BALLENITA={x:6.95,z:8.02,w:.80,l:1.42}
// Las medidas del asiento son las de los muelles del parque: así las piernas, los puños y la espalda ya saben qué hacer.
const ALTO=.30,EJE=.25,COMPAS=3*TONADA.pulso
// La caja de monedas queda delante a la derecha, vuelta hacia quien monta.
const CAJA={x:.40,z:.405,a:-.80}
const PERFIL=[[0,.690,.355,0,0],[.04,.678,.355,.104,.132],[.13,.606,.360,.176,.222],[.28,.440,.368,.208,.264],[.44,.225,.355,.204,.280],[.60,.0,.345,.172,.252],[.73,-.190,.362,.130,.182],[.85,-.390,.432,.082,.106],[.94,-.535,.522,.046,.056],[1,-.610,.600,.018,.026]]
const corta=(s,k)=>{let i=0;while(i<PERFIL.length-2&&PERFIL[i+1][0]<s)i++;const p=PERFIL,a=p[max(0,i-1)][k],b=p[i][k],c=p[i+1][k],d=p[min(p.length-1,i+2)][k],u=sat((s-p[i][0])/(p[i+1][0]-p[i][0]));return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))}
const lomo=(x,z)=>{let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;corta(m,1)>x?a=m:b=m}return corta(a,2)+corta(a,3)*sqrt(max(0,1-(z/max(.01,corta(a,4)))**2))}
// ── El dibujo: la piel, los paneles, la caja de monedas y el disco, en una sola lámina ──
const Z={piel:[0,0,640,320],frente:[0,330,310,120],lado:[320,330,620,120],caja:[652,4,176,250],uno:[834,4,184,184],disco:[834,194,132,132],liso:[1000,480,16,16]}
function lamina(cuenta){
 const L=lienzo(1024,512,(g,w,h)=>{
  const R=(k,f)=>{const [x,y,a,b]=Z[k];g.save();g.beginPath();g.rect(x,y,a,b);g.clip();g.translate(x,y);f(a,b);g.restore()},P=(x,y,r,c,b=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,b,0,0,2*PI);g.fill()},T0=(c,l,...p)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)p[i].length===4?g.quadraticCurveTo(...p[i]):g.lineTo(...p[i]);g.stroke()}
  g.fillStyle='#fff';g.fillRect(0,0,w,h)
  // Piel: u, del morro a la cola; v, del lomo a la barriga. Los dos lados llevan lo mismo.
  R('piel',(a,b)=>{const q=g.createLinearGradient(0,0,0,b);q.addColorStop(0,'#1a6fb8');q.addColorStop(.30,'#2f94da');q.addColorStop(.62,'#56b6ec');g.fillStyle=q;g.fillRect(0,0,a,b)
   // La barriga, con su onda y sus pliegues
   g.fillStyle='#fdf7e4';g.beginPath();g.moveTo(0,b*.50);g.bezierCurveTo(a*.09,b*.60,a*.19,b*.545,a*.29,b*.595);g.bezierCurveTo(a*.44,b*.68,a*.55,b*.60,a*.72,b*.70);g.lineTo(a,b*.90);g.lineTo(a,b);g.lineTo(0,b);g.fill()
   for(let i=0;i<6;i++){const y=b*(.645+i*.058);T0('#d9d6c4',2.4,[6,y+(i<2?4:0)],[a*(.60-.035*i),y+5])}
   // La boca, de oreja a oreja, con su moflete
   T0('#123c63',7.5,[0,b*.495],[a*.09,b*.600,a*.185,b*.548],[a*.240,b*.508,a*.246,b*.425]);T0('#123c63',5.5,[a*.226,b*.428],[a*.248,b*.405,a*.270,b*.434]);P(a*.268,b*.515,22,'#ff9fa6dd',15)
   // El ojo mira un poco hacia delante
   P(a*.146,b*.36,33,'#0f3860',40);P(a*.146,b*.36,29,'#fff',36);P(a*.134,b*.375,18,'#0b2238',24);P(a*.126,b*.34,7,'#fff');P(a*.141,b*.41,3.4,'#ffffffbb');T0('#0f3860',6,[a*.094,b*.215],[a*.146,b*.165,a*.200,b*.225]);for(const k of [0,1,2])T0('#0f3860',4,[a*(.190+.008*k),b*(.262+.034*k)],[a*(.214+.010*k),b*(.225+.040*k)])
   // Asiento pintado, estrellas y lo que dejan veinte veranos de zapatillas
   P(a*.647,0,82,'#ffd23a',b*.255);P(a*.647,0,70,'#123f6b',b*.215)
   for(const [x,y,r] of [[.44,.33,15],[.76,.30,11],[.86,.42,8]]){g.fillStyle='#ffe27a';g.beginPath();for(let i=0;i<10;i++){const s=i%2?r*.45:r,k=-PI/2+i*PI/5;g[i?'lineTo':'moveTo'](a*x+s*cos(k),b*y+s*sin(k))}g.fill()}
   for(let i=0;i<34;i++){const x=a*(.40+.52*fijo(i,1)),y=b*(.18+.50*fijo(i,2));g.globalAlpha=.25+.4*fijo(i,3);T0(i%3?'#d7ecf6':'#e9f3f0',1+1.6*fijo(i,4),[x,y],[x+12*(fijo(i,5)-.3),y+9*(fijo(i,6)-.5)])}g.globalAlpha=1})
  const sol=(a,b,x,y,c1,c2,n=22)=>{g.fillStyle=c1;g.fillRect(0,0,a,b);g.fillStyle=c2;for(let i=0;i<n;i+=2){const k=i/n*2*PI,k2=(i+1)/n*2*PI;g.beginPath();g.moveTo(x,y);g.lineTo(x+900*cos(k),y+900*sin(k));g.lineTo(x+900*cos(k2),y+900*sin(k2));g.fill()}}
  R('frente',(a,b)=>{sol(a,b,a/2,b*1.1,'#e63b2e','#f0574a');texto(g,'LA BALLENITA',a/2,b*.40,42,'#ffd93b',{borde:'#8f1710',ancho:a*.88});texto(g,'marineta, porta’m a passeig',a/2,b*.76,20,'#fff6dc',{tipo:'Mano,cursive',peso:400,ancho:a*.86});g.strokeStyle='#ffd93b';g.lineWidth=6;g.strokeRect(5,5,a-10,b-10)})
  R('lado',(a,b)=>{sol(a,b,a/2,b*1.5,'#e63b2e','#f0574a',34);for(let j=0;j<2;j++)for(let i=-1;i<11;i++){const x=i*64+j*32,y=b*(.70+.17*j);g.fillStyle=j?'#1a6fb8':'#56b6ec';g.beginPath();g.moveTo(x,b);g.quadraticCurveTo(x+6,y-6,x+38,y-12);g.quadraticCurveTo(x+24,y+8,x+46,y+16);g.quadraticCurveTo(x+60,y+20,x+70,b);g.fill()}texto(g,'1 VIAJE',a*.20,b*.36,46,'#ffd93b',{borde:'#8f1710'});texto(g,'1 MONEDA',a*.78,b*.36,46,'#fff6dc',{borde:'#8f1710',ancho:a*.38});for(const x of [.42,.56])P(a*x,b*.33,9,'#ffd93b');P(a*.49,b*.33,22,'#e9e4d4');P(a*.49,b*.33,16,'#e7b53a');texto(g,'1',a*.49,b*.345,24,'#8a5a10');g.strokeStyle='#ffd93b';g.lineWidth=6;g.strokeRect(5,5,a-10,b-10)})
  // La cara de la caja: ranura, flecha, piloto y la cuenta de viajes, que nunca vuelve atrás.
  R('caja',(a,b)=>{g.fillStyle='#ffcf2a';g.fillRect(0,0,a,b);g.fillStyle='#e63b2e';g.fillRect(0,0,a,46);texto(g,'MONEDES',a/2,25,27,'#fff6dc');g.fillStyle='#aeb7ba';g.beginPath();g.roundRect(a/2-22,58,44,88,8);g.fill();g.fillStyle='#e8eded';g.beginPath();g.roundRect(a/2-18,62,36,80,6);g.fill();g.fillStyle='#14181b';g.beginPath();g.roundRect(a/2-4.5,70,9,64,4);g.fill();for(const s of [-1,1])for(const y of [70,134])P(a/2+s*13,y,2.6,'#7e888c');for(const s of [-1,1]){g.fillStyle='#e63b2e';g.beginPath();g.moveTo(a/2+s*30,102);g.lineTo(a/2+s*56,86);g.lineTo(a/2+s*56,118);g.fill()}
   g.fillStyle='#20272b';g.beginPath();g.roundRect(18,164,a-36,44,5);g.fill();const n=String(cuenta()).padStart(6,'0');for(let i=0;i<6;i++){const x=24+i*(a-48)/6;g.fillStyle=i>4?'#e63b2e':'#f4f1e4';g.fillRect(x+1,169,(a-48)/6-2.5,34);texto(g,n[i],x+(a-48)/12,188,26,i>4?'#fff':'#20272b',{tipo:'Letra,monospace',peso:700})}texto(g,'viatges',a/2,227,20,'#8f1710',{tipo:'Mano,cursive',peso:400})})
  R('uno',(a,b)=>{sol(a,b,a/2,b/2,'#ffd93b','#ffe67a');P(a/2,b*.47,62,'#e9e4d4');P(a/2,b*.47,47,'#e7b53a');T0('#c08a1c',4,[a/2-30,b*.47+22],[a/2,b*.47+40,a/2+30,b*.47+22]);texto(g,'1',a/2,b*.46,66,'#8a5a10');texto(g,'una y a volar',a/2,b*.90,20,'#8f1710',{tipo:'Mano,cursive',peso:400})})
  R('disco',(a,b)=>{sol(a,b,a/2,b/2,'#1a6fb8','#2f94da',16);g.strokeStyle='#ffd93b';g.lineWidth=8;g.beginPath();g.arc(a/2,b/2,58,0,2*PI);g.stroke();texto(g,'PUJA!',a/2,b*.43,38,'#fff6dc',{borde:'#0f3860'});texto(g,'sube',a/2,b*.70,21,'#ffd93b',{tipo:'Mano,cursive',peso:400})})
 })
 return L
}
// Una pieza para la lámina: color por vértice y, si lleva dibujo, su zona. `gira`: 90° de más.
const U=new T.Color()
function pinta(g,c='#fff',zona){
 const o=g.index?g.toNonIndexed():g,n=o.attributes.position.count,a=new Float32Array(3*n),uv=o.attributes.uv?.array||new Float32Array(2*n);if(!o.attributes.uv)o.setAttribute('uv',new T.BufferAttribute(uv,2))
 U.set(c);for(let i=0;i<n;i++){a.set([U.r,U.g,U.b],3*i);const [x,y,w,h]=Z[zona||'liso'],u=zona?uv[2*i]:.5,v=zona?uv[2*i+1]:.5;uv[2*i]=(x+u*w)/1024;uv[2*i+1]=1-(y+(1-v)*h)/512}
 o.setAttribute('color',new T.BufferAttribute(a,3));for(const k of Object.keys(o.attributes))if(!['position','normal','uv','color'].includes(k))o.deleteAttribute(k);return o}
const caja=(w,h,l,r,x,y,z)=>new RoundedBoxGeometry(w,h,l,2,r).translate(x,y,z),vara=(a,b,r,n=10)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));return g.translate(...A.add(B).multiplyScalar(.5).toArray())}
function pez(){
 const NX=38,NT=30,p=[],uv=[],ix=[]
 for(let i=0;i<=NX;i++){const s=(i/NX)**1.12,x=corta(s,1),y=corta(s,2),a=max(.0005,corta(s,3)),b=max(.0005,corta(s,4));for(let j=0;j<=NT;j++){const t=j/NT*2*PI,c=cos(t),q=c<0?.90:1;p.push(x,y+a*c*q,b*sin(t));uv.push(s,1-(j<=NT/2?j/(NT/2):(NT-j)/(NT/2)))}}
 for(let i=0;i<NX;i++)for(let j=0;j<NT;j++){const a=i*(NT+1)+j,b=a+NT+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 {const N=g.attributes.normal;for(let i=0;i<=NX;i++){const a=i*(NT+1),b=a+NT,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}
 const L=[pinta(g,'#fff','piel')],bola=(c,x,y,z,a,b,d,rx=0,ry=0,rz=0)=>L.push(pinta(new T.SphereGeometry(1,18,12).scale(a,b,d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z),c))
 // Aletas, cola en alto, y el surtidor cromado
 for(const s of [-1,1]){bola('#2583cb',.27,.225,s*.300,.150,.020,.078,s*.55,s*.42,-.30);bola('#2583cb',-.655,.652,s*.115,.088,.017,.142,s*-.22,s*.42,.24)}
 L.push(pinta(new T.CylinderGeometry(.020,.030,.036,16).translate(.455,.583,0),'#cfd6d8'),pinta(new T.TorusGeometry(.022,.006,8,18).rotateX(PI/2).translate(.455,.603,0),'#ffd23a'))
 // Goma amarilla alrededor del asiento: va pegada a la curva del lomo.
 const aro=[];for(let i=0;i<22;i++){const k=i/22*2*PI,x=-.078+.185*cos(k),z=.118*sin(k);aro.push(V(x,lomo(x,z)+.004,z))}
 L.push(pinta(new T.TubeGeometry(new T.CatmullRomCurve3(aro,true),44,.0165,8,true),'#ffd23a'))
 // Manillar: dos barras cromadas, la cruceta y los puños
 for(const s of [-1,1]){L.push(pinta(vara([.215,.53,s*.080],[.205,.718,s*.080],.0105),'#d5dbdd'),pinta(vara([.205,.718,s*.105],[.205,.718,s*.215],.0205,14),'#ffd23a'),pinta(new T.SphereGeometry(.024,12,8).translate(.205,.718,s*.217),'#e63b2e'));for(let i=0;i<4;i++)L.push(pinta(new T.TorusGeometry(.0208,.0028,5,14).translate(.205,.718,s*(.120+.025*i)),'#d9a816'))}
 L.push(pinta(vara([.205,.718,-.11],[.205,.718,.11],.0125),'#d5dbdd'));for(const s of [-1,1])L.push(pinta(caja(.115,.022,.115,.008,.185,.262,s*.262),'#ffd23a'),pinta(caja(.095,.006,.095,.002,.185,.275,s*.262),'#3a4247'))
 return junta(L).translate(0,-EJE,0)
}
function ola(largo,n,c,c2){
 const s=new T.Shape(),p=largo/n;s.moveTo(-largo/2-.05,-.13);s.lineTo(-largo/2-.05,.02);for(let i=0;i<n;i++){const x=-largo/2+i*p;s.bezierCurveTo(x+p*.22,.03,x+p*.30,.115,x+p*.66,.105);s.bezierCurveTo(x+p*.50,.080,x+p*.58,.030,x+p,.02)}s.lineTo(largo/2+.05,.02);s.lineTo(largo/2+.05,-.13)
 const g=new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:1,curveSegments:9}).translate(0,0,-.007),o=pinta(g,c),q=o.attributes.position,a=o.attributes.color,k=new T.Color(c),b=new T.Color(c2);for(let i=0;i<q.count;i++){const u=suave((q.getY(i)-.040)/.045);a.setXYZ(i,mez(k.r,b.r,u),mez(k.g,b.g,u),mez(k.b,b.b,u))}return o}
function pie(){
 const L=[],plano=(w,h,z,m)=>{const g=new T.PlaneGeometry(w,h);m(g);L.push(pinta(g,'#fff',z))}
 L.push(pinta(caja(1.24,.27,.64,.03,0,.175,0),'#e63b2e'),pinta(caja(1.28,.030,.68,.012,0,.322,0),'#ffd23a'),pinta(caja(1.26,.030,.66,.010,0,.045,0),'#8f1710'),pinta(new T.BoxGeometry(1.18,.006,.58).translate(0,.339,0),'#2a9ba6'))
 for(const a of [-1,1])for(const b of [-1,1])L.push(pinta(new T.CylinderGeometry(.034,.040,.034,14).translate(a*.55,.017,b*.26),'#23292d'))
 for(const s of [-1,1])plano(1.15,.215,'lado',g=>g.rotateY(s>0?0:PI).translate(0,.183,s*.3215));plano(.555,.215,'frente',g=>g.rotateY(PI/2).translate(.6215,.183,0))
 // El mecanismo: fuelle de goma y el brazo que asoma
 for(let i=0;i<5;i++)L.push(pinta(new T.TorusGeometry(.088-.004*i,.017,7,20).rotateX(PI/2).translate(0,.356+i*.026,0),i%2?'#2a3034':'#3a4247'));L.push(pinta(new T.CylinderGeometry(.045,.055,.17,14).translate(0,.44,0),'#8e979a'))
 // Caja de monedas en su poste, a la derecha de quien monta
 L.push(pinta(vara([CAJA.x,.10,CAJA.z-.015],[CAJA.x,1.03,CAJA.z-.015],.019,12),'#d5dbdd'),pinta(caja(.05,.06,.10,.008,CAJA.x,.20,.350),'#8e979a'));const en=g=>g.rotateY(CAJA.a).translate(CAJA.x,0,CAJA.z)
 L.push(pinta(en(caja(.150,.250,.170,.018,0,1.150,0)),'#f0b91a'),pinta(en(caja(.164,.022,.184,.010,0,1.283,0)),'#e63b2e'))
 plano(.150,.214,'caja',g=>en(g.rotateY(-PI/2).translate(-.0765,1.150,0)));plano(.140,.140,'uno',g=>en(g.rotateY(PI/2).translate(.0765,1.165,0)));for(const s of [-1,1])plano(.120,.120,'uno',g=>en(g.rotateY(s>0?0:PI).translate(0,1.165,s*.0865)))
 // El disco de «sube», arriba y detrás, para verlo desde el camino
 L.push(pinta(vara([-.585,.30,-.31],[-.585,1.72,-.31],.016,12),'#d5dbdd'),pinta(new T.CylinderGeometry(.172,.172,.030,34).rotateZ(PI/2).translate(-.585,1.80,-.31),'#ffd23a'))
 for(const s of [-1,1]){const g=new T.CircleGeometry(.150,30);g.rotateY(s*PI/2).translate(-.585+s*.0165,1.80,-.31);L.push(pinta(g,'#fff','disco'))}
 return junta(L)
}
export function crearBallenita(S){
 const {memo,scene,camera}=S,cuenta=()=>4817+(memo.ballenita||0),dibujo=lamina(cuenta),piel=new T.MeshStandardMaterial({map:dibujo,vertexColors:true,roughness:.36,metalness:.02});piel.onBeforeCompile=deshace
 const raiz=new T.Group();raiz.name='Ballenita';raiz.visible=false;raiz.rotation.y=-PI/2-.04;S.mundo(BALLENITA.x,.07,BALLENITA.z,raiz.position);scene.add(raiz)
 const malla=(g,n,som)=>{const m=new T.Mesh(g,piel);m.name=n;m.castShadow=!!som;m.receiveShadow=true;raiz.add(m);return m}
 malla(pie(),'Ballenita · pie',true);const ella=malla(pez(),'Ballenita',true);ella.position.y=ALTO+EJE;ella.rotation.order='YXZ'
 const olas=[malla(ola(1.16,5,'#35b3b6','#fdfdf6'),'Ola',false),malla(ola(1.16,5,'#35b3b6','#fdfdf6'),'Ola',false),malla(ola(.52,2,'#5fd0cb','#fdfdf6'),'Ola',false)]
 olas[0].position.set(0,.385,.330);olas[1].position.set(0,.385,-.330);olas[1].rotation.y=PI;olas[2].position.set(.632,.375,0);olas[2].rotation.y=PI/2
 // Bombillas: por el canto del pie y alrededor del disco.
 const sitios=[];for(let i=0;i<8;i++)for(const s of [-1,1])sitios.push([-.56+i*.16,.322,s*.342]);for(let i=0;i<4;i++)sitios.push([.642,.322,-.24+i*.16]);for(let i=0;i<10;i++)sitios.push([-.566,1.80+.161*sin(i*PI/5),-.31+.161*cos(i*PI/5)]);sitios.push([CAJA.x,1.302,CAJA.z])
 const luces=new T.InstancedMesh(new T.SphereGeometry(.0125,8,6),new T.MeshBasicMaterial({toneMapped:false}),sitios.length);luces.name='Ballenita · bombillas';{const m=new T.Matrix4();sitios.forEach((p,i)=>{luces.setMatrixAt(i,m.makeTranslation(...p));luces.setColorAt(i,U.set('#ffe9a8'))})}raiz.add(luces)
 // El chorro: siete arcos de agua que suben de golpe, se abren y se quedan en gotas.
 const chorro=(()=>{const L=[];for(let i=0;i<8;i++){const a=i/8*2*PI,c=cos(a),s=sin(a),r=.105+.02*(i%2);L.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(.004*c,0,.004*s),V(.010*c,.17,.010*s),V(.030*c,.285,.030*s),V(.075*c,.325,.075*s),V(r*c,.27,r*s),V((r+.018)*c,.185,(r+.018)*s)]),16,i%2?.0100:.0125,7))}L.push(new T.CylinderGeometry(.015,.022,.27,10).translate(0,.135,0));return new T.Mesh(junta(L.map(g=>{const o=g.toNonIndexed();o.deleteAttribute('uv');return o})),new T.MeshStandardMaterial({color:'#dff5ff',emissive:'#7fc9ec',emissiveIntensity:.35,roughness:.12,transparent:true,opacity:.86}))})();chorro.name='Ballenita · chorro';chorro.position.set(.455,.60-EJE,0);chorro.visible=false;ella.add(chorro);let sopla=-1,alto=1
 const moneda=new T.Mesh(junta([pinta(new T.CylinderGeometry(.0185,.0185,.0036,26),'#d9dcd6'),pinta(new T.CylinderGeometry(.0128,.0128,.0044,22),'#e2b03c')]).rotateX(PI/2),piel);moneda.name='Moneda';moneda.visible=false;raiz.add(moneda)
 raiz.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false});ella.matrixAutoUpdate=chorro.matrixAutoUpdate=true;for(const o of olas)o.matrixAutoUpdate=true;moneda.matrixAutoUpdate=true
 // ── Cómo se mueve ──
 let t=0,fase='',tf=0,A=0,ph=0,ang=0,brio=0,tm=0,M=null,K=null,esc=null,sitio=null,son=null,llama=6,llamando=-1,golpe=0,vuelta=0,ultimo=-1,viva=0,pulsa=false,otra=0,contento=0,toca=-9,ojos=[0,0],dicho=0
 const base=V(),alSubir=V(),asiento=V(),P=V(),Q=V(),RANURA=[CAJA.x-.0765*cos(CAJA.a),1.182,CAJA.z+.0765*sin(CAJA.a)],HACIA=[cos(CAJA.a),-sin(CAJA.a)],cuerpo={inclina:0,nuca:0,vuelve:0,cara:{contenta:0},mano:null},m0={k:0,x:0,y:0,z:0,rx:0,ry:0,rz:0,forma:'pinza'}
 const local=(x,y,z,o=V())=>raiz.localToWorld(o.set(x,y,z))
 // Dónde queda quien monta: el asiento gira con ella (como en juegos-parque.js).
 function silla(o){const g=-ang,dx=-.072,dy=.515-EJE;return local(.123+dx*cos(g)-dy*sin(g),ALTO+EJE+dx*sin(g)+dy*cos(g)+ella.position.y-ALTO-EJE,0,o)}
 function mueve(dt){
  // A compás del vals: sube y cabecea una vez por compás, y las olas van al revés que ella.
  const f=fase==='cabalga'?1:0;ph+=2*PI*dt/COMPAS*(fase==='frena'?max(.25,1-tf/2.6):1);const meta=f?.115+.225*brio:0;A=hacia(A,meta,f?2.2:fase==='frena'?1.1:1.6,dt);golpe=hacia(golpe,0,7,dt)
  ang=-A*cos(ph)+golpe*.10*sin(t*17);ella.rotation.set(A*.34*sin(ph*.5),A*.22*sin(ph*.5+.8),-ang);ella.position.y=ALTO+EJE+.085*A*(1+sin(ph+.6))
  const d=.050*sat(A*6);olas[0].position.x=d*sin(ph);olas[1].position.x=-d*sin(ph);olas[0].position.y=.385+.3*d*cos(ph);olas[1].position.y=.385-.3*d*cos(ph);olas[2].position.z=d*.7*cos(ph);viva=A>.002||golpe>.003||sopla>=0
  if(sopla>=0){sopla+=dt;const u=sopla/.62,y=u<.22?frena(u/.22)*1.12:u<.40?mez(1.12,1,(u-.22)/.18):1-suave((u-.55)/.45),x=u<.55?.55+.45*suave(u/.35):1+.5*(u-.55);chorro.visible=u<1;if(u>=1)sopla=-1;else{chorro.scale.set(x*alto,max(.001,y)*alto,x*alto);chorro.rotation.set(0,sopla*2.2,ang*.9)}}}
 const calor=[new T.Color('#fff4c8'),new T.Color('#b98a4a'),new T.Color('#ff7a4a'),new T.Color('#ffe25a')]
 function alumbra(){
  const n=sitios.length,on=fase==='cabalga'||fase==='frena',paso=floor(t*9);if(paso===ultimo)return;ultimo=paso;const c=(ph/(2*PI)%1+1)%1
  for(let i=0;i<n;i++){let k=1;if(on)k=c<.16?0:(i+paso)%3?1:i%2?2:3;else if(llamando>=0)k=(i-paso)%4?1:3;else k=i===n-1?paso%14<7?3:1:(i+floor(t*.8))%5?1:0;if(fase==='frena'&&fijo(i)<tf/2.4)k=1;luces.setColorAt(i,calor[k])}luces.instanceColor.needsUpdate=true}
 const suena=(id,o)=>M.sonar(id,{x:raiz.position.x,z:raiz.position.z,...o}),aLa=f=>{fase=f;tf=0}
 // ── Montarse ──
 function monta(){
  if(fase||!K)return;esc??=crearEscena({get t(){return t}},{clase:'enBallenita',salir:()=>baja()});base.copy(K.p);alSubir.copy(K.p);aLa('sube');brio=0;pulsa=false;contento=0;M.desdeAqui();ojos[0]=ojos[1]=0
  esc.abrir({pulsa:()=>da(),suelta:()=>{pulsa=false},tecla:c=>{if(c==='Space'||c==='Enter'||c==='KeyE'||c==='KeyW'||c==='ArrowUp')da();else if(/^(Arrow|Key[SDAQX])/.test(c)&&fase==='moneda')baja()},levanta:()=>{pulsa=false}});document.body.classList.add('enPistas')
  K.motor(motor,'La ballenita');suena('brinco')}
 function da(){pulsa=true
  if(fase==='moneda'&&tf>.35){aLa('mete');return}
  if(fase!=='cabalga')return;toca=t
  // Empujar con el compás es lo que la anima; a destiempo también, pero menos.
  const c=cos(ph),bien=c>.45;brio=min(1,brio+(bien?.20:.07));golpe+=.25;suena('s:balancea',{fuerza:.8,tono:bien?1.12:.9});if(bien){contento=1;M.golpe?.(prefsQuieto()?0:.018)}}
 const prefsQuieto=()=>S.prefs.quieto
 function mete(){
  memo.ballenita=min(999,(memo.ballenita||0)+1);S.save();dibujo.pinta();suena('s:ranura');suena('ding',{delay:.34,fuerza:.6});golpe+=.5;moneda.visible=false;llamando=-1}
 function arranca(){aLa('cabalga');ph=0;tm=0;vuelta=0;brio=.12;otra=0;dicho=0;canta()}
 const mando=()=>({vol:1,pon(){},corta(){}})
 function canta(){son?.corta();const a=mando(),b=mando();son={corta(){a.corta();b.corta()}};K.audio.fx('s:tonada',{mando:a,aparta:TONADA.vuelta+.4});K.audio.fx('s:tonada2',{mando:b,delay:TONADA.vuelta/2});vuelta++}
 function baja(){if(!fase||fase==='baja')return;son?.corta(.35);son=null;aLa('baja');moneda.visible=false;suena('brinco',{tono:.9})}
 const motor={cine:false,despeja:1.6,tecla:ev=>esc.tecla(ev),
  avanzar(dt){
   tf+=dt;let sit=1;const m=K.motion;cuerpo.mano=null;cuerpo.inclina=0;cuerpo.vuelve=0;cuerpo.nuca=0
   if(fase==='sube'){const u=sat(tf/.52),k=suave(u);sit=suave((u-.25)/.75);silla(asiento);K.p.lerpVectors(alSubir,asiento,k);K.p.y+=.30*sin(PI*min(1,u*1.02))*(1-.4*u);if(u>=1){suena('s:balancea');golpe+=.9;aLa('moneda');moneda.visible=true}}
   else if(fase==='baja'){const u=sat(tf/.46),k=suave(u);sit=1-suave(u/.6);silla(asiento);K.p.lerpVectors(asiento,base,k);K.p.y=mez(asiento.y,base.y,k)+.22*sin(PI*u);if(u>=1){K.p.copy(base);K.soltar();return 'idle'}}
   else{silla(K.p)
    if(fase==='moneda'||fase==='mete')saca()
    if(fase==='moneda'){esc.ensenaSi(tf>.4?'toca':null,dt,.7,{tecla:'espacio'});if(tf>16)baja()}
    if(fase==='mete'&&tf>1.02)arranca()
    if(fase==='cabalga'){
     const antes=tm;tm+=dt;brio=max(.12,brio-dt*.045);if(pulsa&&t-toca>.4&&brio<.75)brio=min(.75,brio+dt*.19);contento=hacia(contento,brio>.5?.8:.35,1.4,dt)
     if(vuelta===1&&tm>=TONADA.vuelta)canta()
     const c0=floor(antes/COMPAS),c1=floor(tm/COMPAS);if(c1!==c0)compas(c1)
     esc.ensenaSi(brio<.3&&tm>2.4?'toca':null,dt,1.1,{tecla:'espacio'})
     // En lo alto del brío, un brazo al aire.
     if(brio>.80&&!prefsQuieto()){const k=suave((brio-.80)/.12);m0.k=k;m0.x=-.30;m0.y=.86+.03*sin(t*9);m0.z=.02;m0.rx=-3.0;m0.ry=0;m0.rz=-.25+.3*sin(t*7);m0.forma='abierta';cuerpo.mano=s=>s<0?m0:null}
     if(tm>=TONADA.vuelta*2){aLa('frena');suena('s:frena');son=null}}
    if(fase==='frena'&&tf>2.7){aLa('moneda');moneda.visible=true;if(!otra){otra=1;S.dice('yo',elige(memo.ballenita>3?['Otra. La última. De verdad.','¿Me queda alguna moneda?']:['¡Otra, otra!','¿Y si…? Solo una más.']),{dur:1.6})}}}
   cuerpo.cara.contenta=max(contento,fase==='cabalga'?.3:0);cuerpo.nuca-=.06;m.swing=ang/.26;m.seatMix=sit;m.speed=0;K.rumbo=fase==='sube'?K.rumbo+lim(atan2(sin(-.04-K.rumbo),cos(-.04-K.rumbo)),-9*dt,9*dt):-.04;M.cuerpo(cuerpo);return sit>.02?'rock':'idle'},
  encuadrar(a,dt){
   const an=camera.aspect<1,L=V;let o,f,fov,k=4
   if(fase==='moneda'||fase==='mete'){/* La cara, la moneda y la ranura, en el mismo cuadro; en vertical, más atrás. */o=an?[.72,1.74,-1.66]:[1.22,1.60,-1.25];f=an?[.19,1.33,.18]:[.12,1.26,.05];fov=an?50:39}
   else{const g=.40+.26*sin(t*.23)+(fase==='frena'?.12:0),d=(an?4.1:3.15)-.35*brio;o=[.30+d*cos(g),1.28+.25*sin(t*.31),-d*sin(g)*1.0];f=[.10,an?1.22:1.12,0];fov=(an?50:42)+4*brio;k=2.6}
   local(...o,P);local(...f,Q);M.camara([P.x,P.y,P.z],[Q.x,Q.y,Q.z],{fov,dt,k})},
  cerrar(){son?.corta(.2);son=null;esc.cerrar();document.body.classList.remove('enPistas');moneda.visible=false;if(moneda.parent!==raiz)raiz.add(moneda);M.cuerpo(null);K.motion.swing=0;K.motion.seatMix=undefined;K.lente();if(fase&&fase!=='baja')K.p.copy(base);fase='';pulsa=false}}
 // La moneda: se enseña, va a la ranura y se la traga.
 function saca(){
  const u=fase==='mete'?tf:0,va=suave(u/.34),mete1=sat((u-.36)/.16),sale=suave((u-.58)/.34);local(RANURA[0]+HACIA[0]*(.030*mete1-.030),RANURA[1],RANURA[2]+HACIA[1]*(.030*mete1-.030),P);const [l,y,z]=M.enMi(P.x,P.y,P.z)
  const s=.012*sin(t*2.3);m0.forma='pinza';m0.k=1-sale;m0.x=mez(-.225,l,va);m0.y=mez(.430+s,y+.036,va);m0.z=mez(.270,z-.080,va);m0.rx=mez(-1.95,-1.62,va);m0.ry=mez(.10,-.05,va);m0.rz=mez(.25,0,va);cuerpo.mano=q=>q<0?m0:null;cuerpo.inclina=.10*va*(1-sale)+.03;cuerpo.vuelve=-.34*(1-sale);cuerpo.nuca=.10
  const w=M.mano('yo',0);if(moneda.visible){if(u<.36){if(moneda.parent!==w){w.add(moneda);moneda.position.set(.006,-.083,.043);moneda.rotation.set(0,PI/2,0)}}else{if(moneda.parent!==raiz)raiz.add(moneda);const e=.036*mete1-.018;moneda.position.set(RANURA[0]+HACIA[0]*e,RANURA[1],RANURA[2]+HACIA[1]*e);moneda.rotation.set(0,CAJA.a,-mete1*2,'YXZ');if(mete1>=1)mete()}}}
 // Cada compás, un soplido; con brío, un chorro como es debido.
 function compas(n){
  if(brio<.30)return;const g=brio>.72;ella.updateMatrixWorld(true);ella.localToWorld(P.set(.455,.62-EJE,0));suena('s:chorrito',{fuerza:g?1:.55,tono:g?.92:1.15})
  sopla=0;alto=mez(.75,1.5,sat((brio-.3)/.6));P.y+=.24*alto;M.motas(P,{n:g?34:15,color:['#ffffff','#d6f1fc','#a9dcf4'],vel:.75*alto,sube:1.25*alto,cae:5.4,roza:.4,dur:.95,tam:.0062,crece:1,suave:0,ancho:.05,alfa:.95});M.motas(P,{n:g?7:3,color:'#e9f8ff',vel:.35,sube:.35,cae:.9,dur:.8,tam:.055,crece:2.2,suave:1,alfa:.22});if(g&&n%4===0){M.corro?.(raiz.position,6,'wave',1.8)}
  if(g&&!dicho){dicho=1;S.dice('yo',elige(['¡Yiiija!','¡Al abordaje!','¡Más, ballena, más!']),{dur:1.3});M.sonar('risa',{fuerza:.7})}}
 return {monta,cargar(){dibujo.pinta()},get fase(){return fase},get brio(){return brio},get angulo(){return ang},get ph(){return ph},raiz,ella,da:()=>da(),
  vive(dt){
   const l=hypot(camera.position.x-raiz.position.x,camera.position.z-raiz.position.z);raiz.visible=l<46;if(!raiz.visible)return
   if(!sitio){const v=S.vivo?.();if(!v)return;({M,K}=v);raiz.position.y=M.suelo(raiz.position.x,raiz.position.z);raiz.updateMatrix();sitio=M.sitio({x:raiz.position.x,z:raiz.position.z,r:1.75,prio:-.62,altura:1.35,texto:()=>memo.ballenita?'Otra vuelta en la ballenita':'Subir a la ballenita',icono:'ballena',permite:q=>!fase&&localSuper(q.x,q.z)[1]>7.1,usa:monta})}
   t+=dt;if(fase||viva)mueve(dt);if(l<20)alumbra()
   // Cuando no hay nadie, se anuncia: tres notas y las luces corriendo. Y si se tropieza con ella, cabecea.
   if(fase){llama=24;llamando=-1;return}const d=hypot(K.p.x-raiz.position.x,K.p.z-raiz.position.z)
   if(llamando>=0){llamando+=dt;if(llamando>1.75){llamando=-1;son?.corta(.35);son=null}}
   else if(d<9&&!K.activo&&!K.panel&&(llama-=dt)<0){llama=entre(26,44);llamando=0;ultimo=-1;son={vol:.34,agudos:3400,pon(){},corta(){}};const o=M.oido(raiz.position);son.vol*=o.vol;K.audio.fx('s:tonada',{mando:son,pan:o.pan})}
   if(d<1.05&&K.velocidad>.9&&golpe<.05&&!K.activo){golpe=.8;viva=1;suena('s:balancea',{fuerza:.55})}},
  recoge(){if(fase)K.soltar()}}
}
