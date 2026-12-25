// Lo que le faltaba a la nave para parecerse a la foto: la panera de dos alturas, los cajones de helados, el pie de la
// torre de latas, la mesa de la báscula, los carros, los ventiladores y los carteles. Todo lo quieto va en la malla de los muebles.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {PI,sin,cos,min,max,abs,floor,lienzo,texto,exp} from './comun.js'
const rojo='#d8342a',amarillo='#fbcb1f',azul='#1d4a86',acero='#c9d0d2',haya='#dfb679',blanco='#fbfaf3'
export const TORRE={x:3.30,z:-.73,y:.47,lado:.80},BASCULA={x:-7.72,z:1.56,y:.86},CESTAS={x:5.92,z:6.22},CARROS={x:10.52,z:3.62}
export const VENTILADORES=[[-4.7,-.35],[1.9,-2.35],[2.2,4.0]]
export function obra({f,v,en,pon,pinta,rotulo,cartelon,rect,punto,linea,letra,D,rnd,veta,mimbre,etiqueta}){
 // ── Panera: la fila de detrás va en alto ──
 en(-6.46,0,-4.945,0,()=>{f.caja('#fff',0,1.562,0,1.92,.022,.33,{zona:veta,brillo:.4,r:.006});f.caja('#fff',0,1.585,.158,1.92,.05,.014,{zona:veta,brillo:.4});for(const s of [-1,-.33,.33,1])f.caja('#fff',s*.94,1.462,0,.022,.18,.30,{zona:veta});f.caja('#fff',0,1.574,-.005,1.86,.004,.29,{zona:mimbre})})
 // ── Playa: un escalón a rayas para lo de detrás ──
 en(8.29,0,5.575,PI,()=>{f.caja('#1f8fd0',0,.866,0,1.88,.135,.20,{r:.006,brillo:.35});f.caja('#fffdf4',0,.937,0,1.90,.012,.215,{r:.004});for(let i=0;i<10;i++)f.caja('#fffdf4',-.85+i*.189,.866,.1012,.09,.125,.002)})
 // ── Arcón: a un lado hielo picado; al otro, los helados de pie en sus cajones ──
 en(-.917,0,2.325,0,()=>{
  for(const [x,w] of [[-1.803,1.66],[2.217,1.66]]){for(const z of [-.055,.44])f.caja(acero,x,.938,z,w+.06,.014,.016,{brillo:1});for(const s of [-1,1])f.caja('#eef4f6',x+s*(w/2+.02),.83,.19,.016,.20,.50,{luz:.06})}
  for(let i=0;i<74;i++)pon('hielo',-1.803+rnd(-.78,.78),.722+rnd(0,.016),.19+rnd(-.21,.24),{ry:rnd(0,6),k:rnd(.65,1.05)})
  const cajon=(x,z,w,d,c,c2)=>en(2.217+x,0,z,0,()=>{for(const s of [-1,1]){f.caja(c,0,.778,s*d/2,w,.085,.008,{brillo:.3});f.caja(c,s*w/2,.778,0,.008,.085,d,{brillo:.3});f.caja(c2,0,.812,s*(d/2+.0045),w,.014,.002)}f.caja(c,0,.735,0,w,.008,d)})
  for(const [i,a,b] of [[-1,'#ff8a1f','#fff'],[0,'#1f8fd0',amarillo],[1,'#7a4a24','#ffe7a8']])cajon(i*.5,.300,.40,.19,a,b)
  for(const [i,a,b] of [[-1,'#5a2f1a','#ffd9a0'],[0,'#e8415e','#fff'],[1,'#f4efe2','#e8415e']])cajon(i*.5,.075,.40,.19,a,b)
  // Escarcha pegada a las paredes, como en cualquier arcón que se abre cien veces al día.
  for(let i=0;i<46;i++){const x=rnd(-3.4,3.4);f.bola('#fafdff',x,.86+rnd(-.05,.03),.455-rnd(0,.012),rnd(.02,.07),rnd(.012,.03),.012,{n:6,luz:.12,brillo:.5})}
 })
 // ── Pie de la torre: un cajón con falda roja ──
 en(TORRE.x,0,TORRE.z,0,()=>{const L=TORRE.lado;f.caja(rojo,0,.27,0,L-.02,.37,L-.02,{r:.01,brillo:.2});f.caja('#fff',0,.457,0,L+.02,.024,L+.02,{zona:veta,brillo:.4,r:.005});for(let k=0;k<4;k++)f.en(0,0,0,k*PI/2,()=>{for(let i=0;i<9;i++)f.caja(i%2?'#b3241c':'#e8463a',(i-4)*.087,.27,L/2-.006,.08,.36,.012,{r:.006});f.plano(rotulo('dosporuno',300,84,'OFERTA · 0,45 €',amarillo,rojo),0,.33,L/2+.004,.62,.17,{luz:.05})})})
 // ── Mesa de la báscula, con su rollo de bolsas y los guantes ──
 en(BASCULA.x,0,BASCULA.z,PI,()=>{
  f.caja('#5b4632',0,.13,0,.60,.10,.48);f.caja('#fff',0,.50,0,.66,.66,.54,{zona:veta,brillo:.3,r:.006});f.caja('#fff',0,.845,0,.72,.03,.60,{zona:veta,brillo:.5,r:.006});f.plano(rotulo('peseaqui',300,74,'PESE AQUÍ SU FRUTA','#2f8a3c','#fff'),0,.60,.272,.56,.14)
  f.cil(acero,-.52,.62,-.05,.014,1.24,{brillo:1});f.cil(acero,-.52,.02,-.05,.13,.02,{n:18,brillo:1});f.cil('#eaf4f2',-.52,1.10,-.05,.062,.24,{n:16,brillo:.8});f.caja('#f3fbf9',-.52,.93,.012,.16,.24,.004,{brillo:.9});f.plano(rotulo('bosses',110,44,'BOSSES','#2f8a3c','#fff'),-.52,1.27,-.03,.17,.07)
 })
 // ── Pie de las cestas y el cartel ──
 en(CESTAS.x,0,CESTAS.z,0,()=>{f.caja('#3a4347',0,.115,0,.52,.03,.62,{r:.01,brillo:.6});for(const s of [-1,1])for(const q of [-1,1])f.cil('#23292d',s*.21,.093,q*.25,.026,.02,{n:10});f.cil(acero,.0,.75,.345,.012,1.32,{brillo:1});f.caja('#1f7d5a',0,1.47,.345,.50,.24,.02,{r:.008});for(const s of [1,-1])f.plano(rotulo('cistelles',200,92,'CISTELLES','#1f7d5a','#fff',{sub:'Cestas · Körbe'}),0,1.47,.345+s*.0112,.47,.215,{ry:s>0?0:PI,luz:.04})})
 // ── Ristras de chorizo y ajos entre los jamones, sobre el mostrador ──
 en(-5.389,0,-6.459,0,()=>{for(let i=0;i<6;i++){const x=-3.68+i*.66;if(i%2)for(let k=0;k<6;k++)f.bola(k%2?'#fbf3e6':'#efe2cf',x+.022*sin(k*2.4),1.94-k*.062,.27+.022*cos(k*2.4),.036,.034,.036,{n:8});else for(let k=0;k<4;k++)f.pon(new T.CapsuleGeometry(.021,.085,3,8),k%2?'#8e2017':'#a32a1c',{x:x+.016*(k%2?1:-1),y:1.93-k*.115,z:.27,rz:.22*(k%2?1:-1),brillo:.6})}})
 // ── Los altavoces del hilo musical, redondos y con rejilla, en las jácenas ──
 for(const [x,z] of [[-7.278,.55],[-.12,-1.0],[6.718,2.1]]){f.cil('#f4f1e6',x,2.905,z,.098,.05,{n:20,brillo:.4,r2:.115});f.cil('#33403f',x,2.878,z,.082,.008,{n:20,brillo:.2});for(let i=0;i<3;i++)f.pon(new T.TorusGeometry(.024+i*.022,.0035,5,20),'#8f978f',{x,y:2.873,z,rx:PI/2,brillo:.5})}
 // ── Pósteres de temporada colgados de las jácenas, con su hilo ──
 const poster=(id,t,s,c,d,a)=>pinta('pq_'+id,210,150,(w,h)=>{rect(0,0,w,h,c);rect(6,6,w-12,h-12,'#fffdf2');rect(6,6,w-12,40,c);letra(t,w/2,27,27,'#fff',{ancho:w*.86});D[d]?.(58,96,34);letra(s,142,92,46,a||c,{ancho:104,tipo:'Rotulo,sans-serif'});letra('aquesta setmana',142,126,14,'#5a5a52',{ancho:104,tipo:'Letra,Arial',peso:700})})
 const lista=[[-4.55,-2.12,PI/2,poster('sin','SÍNDRIA','0,29',  '#2f8a3c','fresa','#d8342a')],[-.2,.72,0,poster('gel','GELATS','2×1','#d8437a','estrella')],[6.72,4.75,PI/2,poster('pla','PLATJA','–20%','#f07c1c','pez')]]
 for(const [x,z,a,zn] of lista)en(x,2.60,z,a,()=>{for(const s of [-1,1]){f.caja('#9aa3a6',s*.34,.37,0,.005,.34,.005);f.plano(zn,0,0,s*.006,.80,.57,{ry:s>0?0:PI,luz:.10})}f.caja('#fff',0,.205,0,.82,.02,.02,{zona:veta})})
}
// ── Lo que se mueve solo: ventiladores, tapas de cristal aparte, y la fila de carros con su rejilla ──
export function crearSitio(tienda,scene,vestir){
 const grupo=new T.Group();grupo.name='Súper · sitio';tienda.add(grupo)
 // Aspas anchas y cortas, de las de 2005; las tres giran con un solo dibujo.
 const aspa=[];{const partes=[],c=new T.Color(),mete=(g,col)=>{const o=g.index?g.toNonIndexed():g,n=o.attributes.position.count,a=new Float32Array(3*n),b=new Float32Array(2*n);c.set(col);for(let i=0;i<n;i++){a.set([c.r,c.g,c.b],3*i);b[2*i]=.4}o.setAttribute('color',new T.BufferAttribute(a,3));o.setAttribute('acabado',new T.BufferAttribute(b,2));o.deleteAttribute('uv');partes.push(o)}
  for(let i=0;i<4;i++){const g=new T.BoxGeometry(.50,.012,.13);g.rotateX(.20);g.translate(.36,0,0);g.rotateY(i*PI/2);mete(g,'#b98245');const h=new T.BoxGeometry(.14,.01,.03);h.translate(.12,.006,0);h.rotateY(i*PI/2);mete(h,'#d7a72c')}
  mete(new T.CylinderGeometry(.085,.075,.10,20),'#f4f1e6');mete(new T.SphereGeometry(.062,16,8).translate(0,-.06,0),'#fff6d8')
  aspa.push(junta(partes))}
 const mate=vestir(new T.MeshLambertMaterial({vertexColors:true})),aspas=new T.InstancedMesh(aspa[0],mate,VENTILADORES.length);aspas.name='Ventiladores';aspas.frustumCulled=false;grupo.add(aspas)
 const varas=new T.InstancedMesh(junta([color(new T.CylinderGeometry(.012,.012,.40,8).translate(0,.24,0),'#d7a72c'),color(new T.CylinderGeometry(.06,.075,.05,16).translate(0,.43,0),'#f4f1e6')]),mate,VENTILADORES.length);VENTILADORES.forEach(([x,z],i)=>varas.setMatrixAt(i,new T.Matrix4().setPosition(x,2.70,z)));varas.name='Barras de ventilador';grupo.add(varas)
 // Tres carros encajados: la rejilla es un dibujo con agujeros, así que apenas pesan.
 const rej=lienzo(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#d5dbdd';for(let i=0;i<=8;i++){g.fillRect(i*16-2,0,4,h);if(i%2===0)g.fillRect(0,i*16-3,w,6)}g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7)});rej.wrapS=rej.wrapT=T.RepeatWrapping
 const reja=new T.MeshLambertMaterial({map:rej,alphaTest:.5,side:T.DoubleSide}),R=[],F=[]
 for(let k=0;k<3;k++){const z=k*.30,h=(x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3,u,w)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,u,0,u,w,0,w],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();R.push(g)}
  const a=.26,b=.20,y0=.52,y1=.92,z0=z-.36,z1=z+.36
  for(const s of [-1,1])h(s*b,y0,z0+.08,s*b,y0,z1,s*a,y1,z1,s*a,y1,z0,4,2);h(-b,y0,z0+.08,b,y0,z0+.08,a,y1,z0,-a,y1,z0,3,2);h(-b,y0,z1,b,y0,z1,b,y0,z0+.08,-b,y0,z0+.08,3,4)
  const barra=(c,x,y,zz,w,q,d,rx=0)=>F.push(color(new T.BoxGeometry(w,q,d).rotateX(rx).translate(x,y,zz),c))
  for(const s of [-1,1]){barra('#aeb6b9',s*.235,.42,z+.02,.018,.018,.78);barra('#aeb6b9',s*.235,.60,z+.40,.018,.78,.018,-.12);barra('#aeb6b9',s*.265,.925,z,.016,.016,.76);for(const q of [-1,1])F.push(color(new T.CylinderGeometry(.045,.045,.022,12).rotateZ(PI/2).translate(s*.215,.129,z+q*.34),'#23292d'));for(const q of [-1,1])barra('#aeb6b9',s*.225,.27,z+q*.34,.016,.30,.016)}
  barra('#1f7d5a',0,.985,z+.455,.52,.035,.035);barra('#aeb6b9',0,.925,z-.37,.53,.016,.016)}
 const uv0=g=>{if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}
 const rejas=new T.Mesh(juntaUV(R.map(g=>g.toNonIndexed())),reja),tubos=new T.Mesh(junta(F),mate);for(const m of [rejas,tubos]){m.position.set(CARROS.x,.0,CARROS.z);m.name='Carros';grupo.add(m)}
 const M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),P=new T.Vector3(),U=new T.Vector3(1,1,1)
 return {grupo,mate,avanza(t){VENTILADORES.forEach(([x,z],i)=>aspas.setMatrixAt(i,M.compose(P.set(x,2.70,z),Q.setFromEuler(E.set(.02*sin(t*2.1+i),t*(3.4+.7*i)+i,.02*cos(t*1.7+i))),U)));aspas.instanceMatrix.needsUpdate=true}}
}
export function color(g,c,brillo=.4,luz=0){const o=g.index?g.toNonIndexed():g,n=o.attributes.position.count,a=new Float32Array(3*n),b=new Float32Array(2*n),k=new T.Color(c);for(let i=0;i<n;i++){a.set([k.r,k.g,k.b],3*i);b[2*i]=brillo;b[2*i+1]=luz}o.setAttribute('color',new T.BufferAttribute(a,3));o.setAttribute('acabado',new T.BufferAttribute(b,2));o.deleteAttribute('uv');return o}
export const junta=l=>mergeGeometries(l)
const juntaUV=l=>mergeGeometries(l)
