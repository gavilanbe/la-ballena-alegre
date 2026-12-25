// La caja 2: la cinta que corre y se para, el lector que hace bip (y alguna vez no), la bolsa que se va llenando,
// los chupa-chups tentando al lado, las monedas que pesan, el cajón que salta y el tique, renglón a renglón, hasta tu mano.
import * as T from 'three'
import {articulos,dinero} from '../surtido.js'
import {fichas} from './genero.js'
import {color,junta} from './sitio.js'
import {ligera} from './ligera.js'
import {PEGADA} from './manos.js'
import {COMENTA,SANDIA,CUSCURRO,saludo,adios,ANTOJO,BOTE,BOTE_YA,RAPIDO,REPITE} from './frases.js'
import {Muelle,V,PI,sin,cos,min,max,abs,exp,hypot,floor,sat,suave,mez,frena,lim,hacia,entre,elige,random,fijo,lienzo,texto,pasa as pasaUn} from './comun.js'
const Y=1.0895,Z=-.36,FIN=8.08,LECTOR=8.42,SUELTA=8.72,PASO=.27,PLATO=[8.35,1.0915,-.265],GUARDA=[8.44,1.0915,-.70],RANURA=[8.646,1.338,-.665],REG=[8.756,1.111,-.727]
export const MONEDAS=[200,100,50,20,10,5]
const TEXTO=['2 €','1 €','50','20','10','5'],RADIO=[.052,.047,.049,.045,.040,.043],GORDO=[1,.78,.86,.62,.42,.5]
// Los importes, dichos como se dicen en una caja: «uno ochenta y cinco».
const UNI='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' '),DEC=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa']
export const num=n=>n<30?UNI[n]:DEC[floor(n/10)]+(n%10?' y '+UNI[n%10]:'')
export const enLetras=c=>{const e=floor(c/100),q=c%100,s=!e?num(q)+' céntimos':!q?(e===1?'un euro':num(e)+' euros')+' justos':num(e)+' '+(q<10?'con '+num(q):num(q));return s[0].toUpperCase()+s.slice(1)+'.'}
function caraMoneda(i){
 const [borde,centro]=i===0?['#d9dee0','#e2b23c']:i===1?['#e2b23c','#d9dee0']:i<5?['#e2b23c','#efc65a']:['#d0793f','#de8c52']
 const t=lienzo(160,160,g=>{g.fillStyle=borde;g.fillRect(0,0,160,160);const q=g.createRadialGradient(62,52,8,80,80,86);q.addColorStop(0,'#ffffff66');q.addColorStop(1,'#00000022');g.fillStyle=centro;g.beginPath();g.arc(80,80,i<2?56:67,0,7);g.fill();g.fillStyle=q;g.fillRect(0,0,160,160)
  g.strokeStyle='#0003';g.lineWidth=3;g.beginPath();g.arc(80,80,i<2?56:67,0,7);g.stroke();for(let k=0;k<12;k++){const a=k*PI/6;g.fillStyle='#fff8';g.beginPath();g.arc(80+72*cos(a),80+72*sin(a),2.6,0,7);g.fill()}
  texto(g,TEXTO[i],81.5,86.5,i<2?60:74,'#fffa');texto(g,TEXTO[i],80,84,i<2?60:74,'#4a3413')});return [t,borde]
}
export function crearCaja(S){
 const {tienda,genero,camera}=S,C={montones:[],tipos:[],plato:[]},mate=S.sitio.mate,cajera=S.cajera,P=V(),Q=V(),W=V(),X=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),eu=new T.Euler()
 let e=null,fase='',t=0,boton=null,pase=null,vc=0,vuelan=[],antojos=[],visto=null,miraC=V(),pide=0,tecleo=0
 const LUGAR={x:9.02,z:-.44}
 // ── Lo que hay sobre el mostrador ──
 const goma=lienzo(512,128,(g,w,h)=>{g.fillStyle='#23292c';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=i%2?'#2c3437':'#1d2326';g.fillRect(i*8,0,8,h)}for(let i=0;i<150;i++){g.fillStyle=['#39434788','#14181a88','#4a545744'][i%3];g.fillRect(fijo(i)*w,fijo(i,2)*h,2+fijo(i,5)*26,1.4)}g.fillStyle='#0d1012';g.fillRect(250,0,5,h);g.fillStyle='#454f52';g.fillRect(256,0,2,h);g.globalAlpha=.55;for(const x of [96,372]){g.save();g.translate(x,64);g.scale(-1,1);g.fillStyle='#a9cbd6';g.beginPath();g.moveTo(-38,4);g.bezierCurveTo(-38,-24,12,-24,18,2);g.quadraticCurveTo(24,-2,26,-14);g.quadraticCurveTo(34,-24,42,-22);g.quadraticCurveTo(40,-12,33,-9);g.bezierCurveTo(30,20,-38,24,-38,4);g.fill();g.fillStyle='#23292c';g.beginPath();g.arc(-24,0,2.6,0,7);g.fill();g.strokeStyle='#a9cbd6';g.lineWidth=2.4;g.beginPath();g.moveTo(-14,-22);g.quadraticCurveTo(-16,-34,-24,-34);g.moveTo(-13,-22);g.quadraticCurveTo(-10,-34,-3,-33);g.stroke();g.restore()}})
 goma.wrapS=T.RepeatWrapping;goma.repeat.set(2,1)
 const cinta=new T.Mesh(new T.PlaneGeometry(2.05,.72).rotateX(-PI/2),S.viste(new T.MeshLambertMaterial({map:goma})));cinta.position.set(7.309,1.0885,-.437);cinta.name='Cinta de la caja';tienda.add(cinta)
 // El platillo del dinero: vive junto a la registradora y ella lo empuja hacia ti cuando toca pagar.
 const platillo=new T.Group();platillo.name='Platillo del dinero';tienda.add(platillo);platillo.add(new T.Mesh(junta([color(new T.LatheGeometry([[0,-.004],[.074,-.004],[.093,.021],[.088,.022],[.070,.003],[0,.003]].map(a=>new T.Vector2(...a)),40),'#2f7fb5',1),...[0,1,2].map(i=>color(new T.TorusGeometry(.024+i*.016,.0012,4,34).rotateX(PI/2).translate(0,.0036,0),'#7fb9dc',.8))]),mate));platillo.position.set(...GUARDA)
 // El bote de las propinas, con su letrero a rotulador.
 const bote=new T.Group();bote.name='Bote';tienda.add(bote);{const M=new T.Matrix4(),n=new T.InstancedMesh(new T.CylinderGeometry(.013,.013,.0035,12),mate,15);n.geometry=color(n.geometry,'#ffffff',1);for(let i=0;i<15;i++)n.setMatrixAt(i,M.compose(V((fijo(i)-.5)*.056,.010+.0036*floor(i/2.4),(fijo(i,2)-.5)*.056),q0.setFromEuler(eu.set(.5*(fijo(i,3)-.5),0,.5*(fijo(i,4)-.5))),V(1,1,1))),n.setColorAt(i,new T.Color(['#e2b23c','#d0793f','#d9dee0'][i%3]));bote.add(n)
  const v=new T.Mesh(new T.LatheGeometry([[0,.002],[.043,.002],[.046,.012],[.046,.098],[.038,.112],[.038,.124],[.041,.126]].map(a=>new T.Vector2(...a)),24),new T.MeshPhongMaterial({color:'#e8f6f4',transparent:true,opacity:.26,shininess:140,specular:0xffffff,side:T.DoubleSide,depthWrite:false}));v.renderOrder=3;bote.add(v)
  const l=lienzo(256,128,(g,w,h)=>{g.fillStyle='#fffdf0';g.fillRect(0,0,w,h);g.fillStyle='#ffe27a';g.fillRect(0,0,w,14);texto(g,'BOTE',w/2,60,62,'#c02d23',{tipo:'Mano,cursive',peso:400});texto(g,'per a un gelat :)',w/2,104,24,'#1d4a86',{tipo:'Mano,cursive',peso:400})}),c=new T.Mesh(new T.CylinderGeometry(.0468,.0468,.046,18,1,true,-.95,1.9).translate(0,.058,0),new T.MeshLambertMaterial({map:l,emissive:0xffffff,emissiveIntensity:.12,emissiveMap:l}));bote.add(c)}
 // El árbol de los chupa-chups y la caja de chicles.
 const palos=new T.InstancedMesh(genero[39].geometry,genero[39].material,13),chicles=new T.InstancedMesh(genero[40].geometry,genero[40].material,8),stand=new T.Group();stand.name='Tentaciones';tienda.add(stand);palos.frustumCulled=chicles.frustumCulled=false
 stand.add(new T.Mesh(junta([color(new T.CylinderGeometry(.050,.062,.028,22).translate(0,.014,0),'#d8342a',.6),color(new T.CylinderGeometry(.012,.012,.13,10).translate(0,.09,0),'#c9d0d2',1),color(new T.SphereGeometry(.058,20,14).translate(0,.185,0),'#fbcb1f',.4),color(new T.BoxGeometry(.105,.012,.085).translate(-.135,.006,.012),'#ff5fa2',.5),color(new T.BoxGeometry(.105,.05,.006).translate(-.135,.028,.054),'#ff8fc0',.5)]),mate),palos,chicles)
 {const M=new T.Matrix4(),tinte=new T.Color();for(let i=0;i<13;i++){const a=i*2.399,y=.62-1.05*i/13,r=Math.sqrt(1-y*y),d=V(r*cos(a),y,r*sin(a));q0.setFromUnitVectors(V(0,1,0),d);palos.setMatrixAt(i,M.compose(d.clone().multiplyScalar(.045).add(V(0,.185,0)),q0,V(1.05,1.05,1.05)));palos.setColorAt(i,tinte.set(['#ffffff','#ffd9a0','#c9ffb0','#ffc4ea'][i%4]))}for(let i=0;i<8;i++)chicles.setMatrixAt(i,M.compose(V(-.135+.003*(i%2),.016+(i%4)*.014,-.012+(i>3?.036:-.004)),q0.setFromEuler(eu.set(-PI/2+.02*i,0,.04*(i%3-1))),V(1.1,1.1,1.1)))}
 // ── La bolsa: una lámina que se hincha con lo que le echan ──
 const NX=22,NY=9,bg=new T.BufferGeometry(),pos=new Float32Array((NX+1)*(NY+1)*3),uv=new Float32Array((NX+1)*(NY+1)*2),ix=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){uv.set([1-i/NX,j/NY],(j*(NX+1)+i)*2);if(i<NX&&j<NY){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}}
 bg.setAttribute('position',new T.BufferAttribute(pos,3));bg.setAttribute('uv',new T.BufferAttribute(uv,2));bg.setIndex(ix)
 const plas=lienzo(512,256,(g,w,h)=>{g.fillStyle='#f6f9f8';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=i%2?'#dfe8ea88':'#ffffffcc';g.lineWidth=1+fijo(i)*3;g.beginPath();const x=fijo(i,1)*w;g.moveTo(x,0);g.bezierCurveTo(x+18*fijo(i,2)-9,h*.3,x+30*fijo(i,3)-15,h*.7,x,h);g.stroke()}for(const x of [128,384]){g.fillStyle='#1d4a86';g.beginPath();g.moveTo(x-58,122);g.bezierCurveTo(x-58,74,x+30,78,x+38,122);g.quadraticCurveTo(x+46,116,x+50,95);g.quadraticCurveTo(x+62,78,x+76,80);g.quadraticCurveTo(x+72,98,x+60,100);g.bezierCurveTo(x+58,152,x-58,160,x-58,122);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-36,114,4,0,7);g.fill();texto(g,'La Ballena Alegre',x,182,25,'#1d4a86',{tipo:'Mano,cursive',peso:400});texto(g,'reutilízame',x,206,13,'#5a7fae',{tipo:'Letra,Arial',peso:700})}})
 const saco=new T.Group(),lona=new T.Mesh(bg,new T.MeshLambertMaterial({map:plas,side:T.DoubleSide,transparent:true,opacity:.80,emissive:0x8a9290,emissiveIntensity:.16})),asas=[-1,1].map(s=>{const a=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.05,0,0),V(-.045,.07,.006),V(0,.105,.012),V(.045,.07,.006),V(.05,0,0)]),14,.0075,5),new T.MeshLambertMaterial({color:'#f6f9f8',emissive:0x8a9290,emissiveIntensity:.14}));a.scale.z=2.2;a.userData.s=s;saco.add(a);return a});saco.add(lona);saco.name='Bolsa de la compra';lona.renderOrder=2;saco.visible=false;tienda.add(saco)
 const hincha=new Muelle(0,15,.34),mece=new Muelle(0,11,.25);let lleno=0
 function forma(k,z=0){
  // k: lo llena que está; z, la ondulación de los golpes.
  const H=.29;for(let j=0;j<=NY;j++){const v=j/NY,barriga=sin(min(1,v*1.25)*PI)*(.4+.6*k),a=.082+.020*k+.018*barriga-.012*v,b=.045+.022*k+.024*barriga*(.5+k*.5)-.010*v*(1-k);for(let i=0;i<=NX;i++){const u=i/NX*2*PI,c=cos(u),s=sin(u),ar=.0045*sin(u*5+v*9)+.0035*sin(u*11-v*13)+z*.006*sin(u*3+v*7),p=(j*(NX+1)+i)*3,e2=Math.pow(abs(c),.7)*Math.sign(c),f2=Math.pow(abs(s),.7)*Math.sign(s);pos[p]=e2*(a+ar);pos[p+1]=v*H*(1-.05*(1-k))+(j===NY?.012*cos(2*u)*(1-.4*k):0)+(v>.0?.004*sin(u*4+v*5)*v:0);pos[p+2]=f2*(b+ar)}}
  bg.attributes.position.needsUpdate=true;bg.computeVertexNormals();for(const a of asas)a.position.set(0,H*.955,a.userData.s*(.038+.022*k))}
 forma(0)
 S.saco={grupo:saco,forma}
 // ── Monedero, billete, tique y cajón ──
 C.g=new T.Group();C.g.visible=false;C.g.name='Monedero';S.scene.add(C.g)
 const cuero=lienzo(256,128,(g,w,h)=>{g.fillStyle='#a63a2b';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=['#8f2f22','#bf4c39','#9b3527'][i%3];g.globalAlpha=.35;g.beginPath();g.arc(fijo(i)*w,fijo(i,3)*h,1+2.2*fijo(i,5),0,7);g.fill()}g.globalAlpha=1;g.setLineDash([9,6]);g.lineWidth=3;g.strokeStyle='#f6d98a';g.strokeRect(9,9,w-18,h-18)}),piel=new T.MeshLambertMaterial({map:cuero}),marco=new T.MeshLambertMaterial({color:'#e8b93a'})
 C.cuero=new T.Mesh(new T.BoxGeometry(1,.024,1),piel);C.borde=new T.Mesh(new T.BoxGeometry(1,.014,1),marco);C.g.add(C.cuero,C.borde)
 for(let i=0;i<6;i++){const [map,c]=caraMoneda(i),lado=new T.MeshPhongMaterial({color:c,shininess:90,specular:0x999999}),tapa=new T.MeshPhongMaterial({map,shininess:80,specular:0x777777}),m=new T.Mesh(new T.CylinderGeometry(RADIO[i],RADIO[i],.0105,34).rotateY(PI/2),[lado,tapa,tapa]);C.tipos.push(m);for(let j=0;j<4;j++){const q=m.clone();q.rotation.y=(fijo(i,j)-.5)*.9;C.g.add(q);C.montones.push([i,j,q])}}
 const papelC=lienzo(256,136);C.imprimir=n=>{C.papel=n;const g=papelC.g,[a,b]=n===5?['#c3d0b4','#8da583']:n===10?['#ecc3b4','#c97b66']:['#b9cfe6','#6f94bd'];g.fillStyle=a;g.fillRect(0,0,256,136);g.fillStyle=b;g.fillRect(8,8,240,120);g.fillStyle='#eef2df';g.fillRect(16,16,224,104);g.strokeStyle=b;g.lineWidth=5;for(let i=0;i<5;i++){g.beginPath();g.arc(172,134,22+i*15,PI,0);g.stroke()}g.fillStyle=b;for(let i=0;i<7;i++)g.fillRect(120+i*16,24,4,14);texto(g,String(n),30,56,56,'#3d5b48',{ali:'left',tipo:'Rotulo,Arial'});texto(g,'EURO',32,98,22,'#3d5b48',{ali:'left'});papelC.needsUpdate=true};C.imprimir(5)
 C.billete=new T.Mesh(new T.PlaneGeometry(.21,.112,10,1),new T.MeshLambertMaterial({map:papelC,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.10,emissiveMap:papelC}));C.billete.visible=false;C.billete.name='Billete';tienda.add(C.billete)
 C.asoma=new T.Mesh(new T.PlaneGeometry(.19,.10).rotateX(-PI/2),C.billete.material);C.g.add(C.asoma);let coge=null,abre=0
 const TW=.105,TH=.30,tl=lienzo(256,731),tique=new T.Mesh(new T.PlaneGeometry(TW,TH,1,18).translate(0,TH/2,0),new T.MeshLambertMaterial({map:tl,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.14,emissiveMap:tl}));tique.visible=false;tique.name='Tique';tienda.add(tique)
 const TB=tique.geometry.attributes.position.array.slice();let largo=.2,alto0=0
 function dibujaTique(ids,total,dado){const g=tl.g,w=256;let y=40;g.fillStyle='#fffef8';g.fillRect(0,0,w,731);g.fillStyle='#fffef8';texto(g,'La Ballena Alegre',w/2,y,27,'#23272d');y+=26;texto(g,'SUPERMERCADO · CAJA 2',w/2,y,14,'#565c66',{tipo:'monospace',peso:700});y+=20;texto(g,'julio 2005 · Rosa',w/2,y,14,'#565c66',{tipo:'monospace',peso:400});y+=16;const raya=()=>{g.fillStyle='#9a9a92';for(let x=14;x<w-14;x+=9)g.fillRect(x,y,5,2)};raya();y+=24
  for(const i of ids){texto(g,articulos[i].nombre.toUpperCase().slice(0,17),14,y,15.5,'#23272d',{ali:'left',tipo:'monospace',peso:700,ancho:160});texto(g,(articulos[i].precio/100).toFixed(2).replace('.',','),w-14,y,16,'#23272d',{ali:'right',tipo:'monospace',peso:700});y+=26}
  raya();y+=28;texto(g,'TOTAL',14,y,25,'#23272d',{ali:'left'});texto(g,dinero(total),w-14,y,27,'#23272d',{ali:'right'});y+=28;texto(g,'Entregado '+dinero(dado),w-14,y,14,'#565c66',{ali:'right',tipo:'monospace',peso:400});y+=19;texto(g,'Cambio '+dinero(dado-total),w-14,y,14,'#565c66',{ali:'right',tipo:'monospace',peso:400});y+=30;for(let x=34,i=0;x<w-34;i++){const q=1+(i*7)%4;g.fillStyle='#23272d';g.fillRect(x,y,q,34);x+=q+2+(i*5)%4}y+=56;texto(g,'¡Gràcies! Torneu aviat',w/2,y,17,'#23272d',{tipo:'Mano,cursive',peso:400});y+=20;tl.needsUpdate=true;largo=min(TH,y/731*TH)}
 // El papel sale curvado y se vence hacia quien compra.
 function curva(k,vuelo=0){const A=tique.geometry.attributes.position;for(let i=0;i<A.count;i++){const y=TB[i*3+1]-(TH-largo),u=y/TH;A.setXYZ(i,TB[i*3],y,k*u*u*.16+vuelo*.02*sin(u*7+t*13)*u)}A.needsUpdate=true;tique.geometry.computeVertexNormals()}
 const cajon=new T.Mesh(junta([color(new T.BoxGeometry(.40,.070,.28),'#c6c1b2',.3),color(new T.BoxGeometry(.37,.006,.25).translate(0,.034,0),'#2b3338',.3),...[-.095,-.01,.075].map(x=>color(new T.BoxGeometry(.006,.02,.25).translate(x,.040,0),'#c6c1b2',.3)),color(new T.BoxGeometry(.37,.02,.006).translate(0,.040,.01),'#c6c1b2',.3),...[0,1,2,3].flatMap(i=>[0,1,2].map(j=>color(new T.CylinderGeometry(.019,.019,.007,14).rotateZ(.2*(j-1)).translate(-.14+i*.085+.012*(j-1),.040+j*.006,-.055+.018*(j%2)),['#e2b23c','#d9dee0','#e2b23c','#d0793f'][i],1))),color(new T.BoxGeometry(.075,.012,.105).translate(-.14,.044,.072),'#c3d0b4'),color(new T.BoxGeometry(.075,.012,.105).translate(-.053,.043,.072),'#ecc3b4'),color(new T.BoxGeometry(.075,.012,.105).translate(.032,.043,.072),'#b9cfe6')]),mate);cajon.position.set(...REG);cajon.name='Cajón de la registradora';cajon.visible=false;tienda.add(cajon);const salto=new Muelle(0,19,.42)
 // ── Colocar un producto de pie ──
 function posa(id,x,y,z,k=.92,giro=0,ladeo=0){const m=genero[id],p=m.userData.pose;if(m.parent!==tienda)tienda.add(m);m.position.set(x,y+p.y*k,z);m.scale.setScalar(p.e*k);m.rotation.set(p.rx,p.ry+giro,p.rz+ladeo);m.visible=true;return m}
 const mundo=(x,y,z,o)=>tienda.localToWorld((o||V()).set(x,y,z))
 function pinta(){
  const {ui}=S;ui.titulo.textContent='Caja 2';ui.nota.hidden=true
  ui.sumaTienda.innerHTML=fase==='cinta'?`<small>Total</small>${dinero(e.importe)}`:e.fin!=null?`<small>Cambio</small>${dinero(e.cambio)}`:`<small>Faltan</small>${dinero(max(0,e.total-e.dado))}`
  if(e.fin!=null){S.boton('','',false);return}
  if(fase==='cinta')S.boton('cesta','Pasar');else{const n=papelDe();if(C.papel!==n)C.imprimir(n);S.boton('euro',`Billete de ${n} €`)}
 }
 function empieza(ev){
  e=ev;t=0;propinaT=-9;fase='cinta';pase=null;pide=0;vuelan=[];visto=null;const ids=S.datos().cesta
  Object.assign(e,{importe:0,pasados:0,dado:0,total:ids.reduce((s,i)=>s+articulos[i].precio,0),mano:0,sale:[],fin:null,luz:0,billete:false,ultimo:null,cambio:null,cambioVisto:null,vuelta:null})
  // La cesta se vacía en la cinta: cada cosa cae en su sitio, una detrás de otra.
  P.set(-.42,-.30,-.86).applyMatrix4(camera.matrixWorld);tienda.worldToLocal(P)
  e.cola=ids.map((id,i)=>({id,x:FIN-.42-i*PASO,s:-1,cae:.06+i*.085,p0:P.clone().add(V(.05*(i%3),.04*(i%2),0))}))
  for(const m of C.plato)m.removeFromParent();C.plato=[];platillo.position.set(...GUARDA);empuja=null;coge=null;saco.userData.sube=0;C.billete.visible=tique.visible=cajon.visible=false;lleno=0;hincha.pon(0);saco.visible=true;saco.scale.setScalar(1);if(saco.parent!==tienda)tienda.add(saco);forma(0);S.suena('s:bolsaAbre',{delay:.25,vol:.7})
  e.falla=e.cola.length>1&&(S.memo.veces||0)>0&&random()<.45?1+floor(random()*(e.cola.length-1)):-1
  etiquetasCinta();S.ui.listaTienda.hidden=true;pinta()
  dichos=0;habla(saludo(ids,S.memo.veces),{dur:1.8})
 }
 const quien=S.quienCobra={p:V(),eyes:1.60,i:4}
 // Cuando te habla, te mira.
 // Y la cara va con lo que dice: pregunta con la ceja, se ríe de lo suyo, suelta la indirecta de lado y tuerce el morro si no ha pasado.
 const CARAS={calla:{contenta:.35},cobra:{contenta:.8},llana:{contenta:.85,arquea:.3},pregunta:{contenta:.5,arquea:1,hz:.09},risa:{contenta:1,risa:.7,arquea:.5,hz:-.06},picara:{contenta:.7,sesga:1,arquea:.35,aprieta:.3,hz:.14},pega:{contenta:0,tuerce:.9,ceja:.5,hz:.11}}
 const cariz=s=>/¿eh\?|^Yo |nadie|…$|caen\.|Yo no\./.test(s)?'picara':/\?/.test(s)?'pregunta':/!/.test(s)?'risa':'llana',gesto={contenta:.35,risa:0,arquea:0,sesga:0,tuerce:0,ceja:0,aprieta:0,hz:0};let tGesto=0
 const habla=(s,o)=>{if(e){e.hablo=t;e.cariz=o?.cariz||cariz(s)}S.dice(quien,s,o)}
 let dichos=0
 function etiquetasCinta(){
  const L=S.etiquetas([{lector:true},{antojo:39},{antojo:40}]);boton=L[0];antojos=L.slice(1);const b=boton.b;b.dataset.pasar='';b.setAttribute('aria-label','Pasar por el lector')
  let salto=-9;b.onclick=()=>{if(t-salto>.25)pasar()}
  const r=ev=>({x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2})
  b.onpointerdown=ev=>{if(ev.button>0||pase||fase!=='cinta')return;const q=e.cola[0];if(!q||q.x<FIN-.10)return;try{b.setPointerCapture(ev.pointerId)}catch{}const p=S.rayo(r(ev),'y',Y+.09,V());pase={q,s:0,arrastra:true,x0:p.x,px:q.x,v:0,movio:0,t:0,ok:false,ultimo:t}}
  b.onpointermove=ev=>{if(!pase?.arrastra)return;const p=S.rayo(r(ev),'y',Y+.09,V()),x=lim(FIN+(p.x-pase.x0),FIN-.12,SUELTA+.05),d=max(.004,t-pase.ultimo);pase.movio+=abs(x-pase.px);pase.v=(x-pase.px)/d;const antes=pase.px;pase.px=x;pase.ultimo=t;if(pase.movio>.035)cruza(pase,antes)}
  b.onpointerup=()=>{if(!pase?.arrastra)return;const p=pase;if(p.movio<=.035){pase=null;return}salto=t;p.arrastra=false;if(p.ok){p.s=.30;p.auto=true;e.cola.shift();e.sale.push(p.q);p.q.s=0;p.q.x=p.px;p.q.u=0;pase=null}else pase=null}
  b.onpointercancel=b.onpointerup
  for(const o of antojos){const a=articulos[o.antojo];o.b.dataset.antojo=o.antojo;o.b.className='antojo';o.b.innerHTML=`<span><kbd>${o.antojo-38}</kbd><b>${a.nombre}</b><em>${dinero(a.precio)}</em></span>`;o.b.onclick=()=>antojo(o.antojo)}
 }
 // Cruzar la línea roja: ni muy deprisa ni a medias.
 function cruza(p,antes){
  if(p.ok||p.px<LECTOR||antes>=LECTOR)return;p.q.lento=p.v<5.2||p.q.fallos>1
  if(!p.q.lento){p.q.fallos=(p.q.fallos||0)+1;noPasa(RAPIDO);return}
  if(e.falla===e.pasados&&!p.q.fallo1){p.q.fallo1=true;noPasa(REPITE);return}
  bip(p.q);p.ok=true
 }
 function noPasa(l){S.suena('s:nopasa');e.luz=.30;e.rojo=true;S.golpe(.25,.4);if(l&&random()<.8)habla(elige(l),{dur:1.5,cariz:'pega'})}
 function bip(q){e.importe+=articulos[q.id].precio;e.pasados++;e.luz=.18;e.rojo=false;e.ultimo=q.id;S.suena('s:bip');S.golpe(.18);tecleo=1;miraC.set(q.x??LECTOR,Y,Z);pinta()
  const di=s=>{dichos++;setTimeout(()=>e&&fase==='cinta'&&habla(s),160)},p=S.pesada?.(q.id)
  // De cada compra comenta una cosa; de las grandes, dos, y sin pisarse.
  if(p!=null&&p!==q.id&&!visto){visto=1;di(`¿Esto son ${articulos[p].nombre.toLowerCase()}? Bueno, bueno.`)}
  else if(q.id===0&&S.mordida)di(elige(CUSCURRO))
  else if(dichos<(S.datos().cesta.length>3?2:1)&&t-(e.hablo||-9)>(dichos?2.4:1)&&random()<.8)di(elige(q.id===3&&SANDIA[S.sandia()]||COMENTA[q.id]))
 }
 function pasar(){
  if(fase!=='cinta'||S.desde<.35)return
  if(pase){pide=min(e.cola.length-1,pide+1);return}
  const q=e.cola[0];if(!q)return;if(q.x<FIN-.10){pide=max(pide,1);return}
  pase={q,s:0,arrastra:false,px:q.x,t:0,ok:false,auto:true};e.mano=1
 }
 function antojo(id){
  if(fase!=='cinta'||S.desde<.4)return;const d=S.datos();if(d.cesta.includes(id))return;if(d.cesta.length>=6){S.grito('¡No cabe más!');setTimeout(()=>e&&S.grito(''),900);return}
  d.cesta.push(id);e.total+=articulos[id].precio;const i=e.cola.length;P.copy(stand.position).add(V(id===39?0:-.13,id===39?.26:.06,0));e.cola.push({id,x:min(FIN-.02,i?e.cola[i-1].x-PASO:FIN-.02),s:-1,cae:0,p0:P.clone(),de:'stand'});S.suena(fichas[id].suena);S.save();S.refrescar();antojos.find(o=>o.antojo===id).b.setAttribute('aria-pressed',true)
  if(random()<.7)habla(elige(ANTOJO),{dur:1.6})
 }
 // ── Pagar ──
 const papelDe=()=>[5,10,20,50].find(n=>n*100>=e.total-e.dado)||50
 function aPagar(){
  fase='pago';S.modoA('pago');e.t2=t;S.suena('s:monedero');const L=S.etiquetas(MONEDAS.map((_,i)=>({moneda:i})));antojos=[];C.filas=L
  for(const o of L){o.b.dataset.moneda=MONEDAS[o.moneda];o.b.setAttribute('aria-label',TEXTO[o.moneda]+(o.moneda>1?' céntimos':''));o.b.innerHTML=`<kbd>${o.moneda+1}</kbd>`;o.b.onclick=()=>moneda(o.moneda)}
  habla(enLetras(e.total),{dur:2.2});desliza(GUARDA,PLATO,.42);pinta()
 }
 // Las monedas viven en el platillo: si ella lo arrastra, van con él.
 let empuja=null
 const enPlato=n=>{const a=n*2.399,r=.010+.017*Math.sqrt(n%9);return V(r*cos(a),.009+.0095*floor(n/4)+.0012*(n%4),r*sin(a))}
 const desliza=(a,b,T=.24)=>{empuja={a:V(...a),b:V(...b),t:0,T};S.suena('s:avanza',{tono:.8,vol:.6})}
 const lanza=(i,p0,p1,o)=>{const m=C.tipos[i].clone();m.scale.setScalar(.70);m.position.copy(p0);tienda.add(m);C.plato.push(m);vuelan.push({m,i,t:0,T:.28+.05*random(),p0:p0.clone(),p1,giros:2+floor(random()*2),a:random()*6,...o});return m}
 function moneda(i){
  if(fase!=='pago'||e.fin!=null||t-e.t2<.15||C.plato.length>26)return
  C.montones.find(q=>q[0]===i&&q[1]===3)[2].getWorldPosition(P);tienda.worldToLocal(P);lanza(i,P,enPlato(C.plato.length),{t:-.05});coge={i,t:0};S.suena('tap',{tono:1.5-.1*i,vol:.35})
  e.dado+=MONEDAS[i];if(e.dado>=e.total)cobrado();pinta()
 }
 // Una moneda al bote, y la caja entera lo celebra. No hace falta para nada, y por eso hace gracia.
 function propina(){
  if(t-propinaT<.35||e.fin!=null)return;propinaT=t;propinas++;P.set(.16,-.34,-.5).applyMatrix4(camera.matrixWorld);tienda.worldToLocal(P);lanza(4,P,V(bote.position.x+.01*(random()-.5),bote.position.y+.07,bote.position.z),{T:.36,bote:true});S.suena('tap',{vol:.4})
  setTimeout(()=>{if(!e)return;habla(elige(propinas>3?BOTE_YA:BOTE),{dur:1.2});if(propinas<4)setTimeout(()=>{const L=S.gente;L.di(elige([L.montse,L.pili,L.leo]),'¡Gràcies!',S.dice)},620)},S.prefs.quieto?120:420)
 }
 let propinaT=-9,propinas=0
 function billete(){
  // Quien venga pasando cosas deprisa no paga sin querer.
  if(fase!=='pago'||e.fin!=null||t-e.t2<.42)return
  C.imprimir(papelDe());e.dado+=100*papelDe();e.billete=true;C.billete.visible=true;S.suena('s:billete');cobrado();pinta()
 }
 function cobrado(){e.fin=0;const v=e.dado-e.total;e.cambio=v;dibujaTique(S.datos().cesta,e.total,e.dado);e.renglones=0;e.hizo={}}
 const una=(k,cuando,f)=>{if(e.fin>=cuando&&!e.hizo[k]){e.hizo[k]=1;f()}}
 // ── El final, por tiempos: coge el dinero, salta el cajón, sale el tique, lo corta y te lo da ──
 const T1=.40,T2=.50,T3=1.42,T4=1.86,T5=2.40
 function acabaPago(dt){
  const v=e.cambio,L=S.datos().cesta.length+5
  if(!e.billete)una('cobra',.12,()=>desliza(PLATO,GUARDA,.22));else una('cobra',.24,()=>S.suena('s:billete',{tono:.9}))
  una('cajon',T1,()=>{S.suena('s:cajon');salto.v=6.5;cajon.visible=true;S.golpe(.45);if(!e.billete)C.plato.forEach((m,i)=>{m.userData.va=-.05-.028*i;m.userData.p0=null});e.cambioVisto=v;if(!v)S.grito('¡Justo!','mio');pinta()})
  const u=sat((e.fin-T2)/(T3-T2-.14)),r=floor(u*L);if(r>e.renglones){e.renglones=r;S.suena('s:imprime',{tono:entre(.94,1.06),vol:.8})}
  // El cambio, moneda a moneda, y el platillo de vuelta.
  if(v){if(!e.vuelta){e.vuelta=[];let q=v%500;for(let i=0;i<6;){if(q>=MONEDAS[i]){e.vuelta.push(i);q-=MONEDAS[i]}else i++}}
   if(v>=500)una('cinco',.80,()=>{C.imprimir(5);e.cinco=e.fin;S.suena('s:billete',{tono:1.12,vol:.7})})
   e.vuelta.forEach((k,i)=>una('c'+i,.80+i*.045,()=>{const p=enPlato(i);if(v>=500)p.y+=.020;lanza(k,V(REG[0]-.33+.03*i,1.17,REG[2]),p,{T:.17,giros:1})}));una('da',1.16,()=>desliza(GUARDA,PLATO,.26))}
  una('corta',T3,()=>{S.suena('s:rasgaTique');S.golpe(.2)})
  una('cierra',T3+.22,()=>{salto.meta=0;S.suena('s:cajonCierra')})
  una('dice',T3+.1,()=>habla(adios(S.datos().cesta,v),{dur:1.6}))
  una('toma',T4,()=>{S.suena('papel');S.golpe(.15)})
  una('bolsa',T4+.06,()=>S.suena('s:bolsaAbre',{vol:.7}));if(e.fin>T5){const f=S.pagado;S.memo.veces=min(9999,(S.memo.veces||0)+1);S.salir();f()}
 }
 function avanza(dt){
  t+=dt;tecleo=max(0,tecleo-dt*4);if(e.luz>0)e.luz-=dt
  if(fase==='cinta'){
   // La cinta corre hasta que lo primero llega a mano, y se para.
   const libre=e.cola.filter(q=>q!==pase?.q),pr=libre[0],base=pase&&e.cola[0]===pase.q?1:0,quiere=pr&&pr.x<FIN-base*PASO-.004&&t>.12?1.15:0;if(quiere&&!vc)S.suena('s:cinta',{vol:.8});if(!quiere&&vc>.6)S.suena('s:cintaPara',{vol:.7});vc=quiere?hacia(vc,quiere,14,dt):vc>.05?hacia(vc,0,20,dt):0
   goma.offset.x-=vc*dt/2.05*2
   e.cola.forEach((q,i)=>{if(q===pase?.q)return;const m=FIN-i*PASO;if(q.x<m)q.x=min(m,q.x+vc*dt)})
   if(pase&&!pase.arrastra){
    const p=pase,q=p.q;p.s+=dt*(S.prefs.quieto?1.6:1);const x=u=>u<.10?FIN:u<.34?mez(FIN,SUELTA,suave((u-.10)/.24)):SUELTA,antes=p.px;p.px=p.vuelve?mez(LECTOR+.03,LECTOR-.13,sin(PI*sat((p.s-p.vuelve)/.30))):x(p.s)
    if(!p.ok&&p.px>=LECTOR&&antes<LECTOR){if(e.falla===e.pasados&&!q.fallo1){q.fallo1=true;p.vuelve=p.s;noPasa(REPITE)}else{bip(q);p.ok=true;if(p.vuelve){p.s=.24;p.vuelve=0}}}
    if(p.vuelve&&p.s>p.vuelve+.30&&!p.ok){bip(q);p.ok=true;p.s=.24;p.vuelve=0}
    if(p.s>=.36&&p.ok){e.cola.shift();q.s=0;q.u=0;q.x=p.px;e.sale.push(q);pase=null}
   }else if(!pase&&pide>0&&e.cola[0]?.x>=FIN-.10){pide--;pasar()}
   for(const q of e.sale){const a=q.u;q.u+=dt;if(a<.44&&q.u>=.44){lleno++;const peso=fichas[q.id].peso;hincha.v+=1.6+3*peso;mece.v+=(1+2*peso)*(lleno%2?1:-1);S.suena('s:bolsaPlas',{tono:1.1-.25*peso,vol:.6+.4*peso});S.cae(q.id,.5,'pone')}}
   if(!e.cola.length&&!pase&&e.sale.every(q=>q.u>=.56))aPagar()
  }else if(fase==='pago'){
   if(e.fin!=null){e.fin+=dt*(S.prefs.quieto?1.35:1);acabaPago(dt);if(!e)return}
  }
  e.mano=pase?1:0
 }
 const boteV=new Muelle(0,16,.2)
 // ── Dónde está cada cosa en este fotograma ──
 function coloca(dt){
  if(!e)return
  const {D,I}=S.manos,an=S.ancho;stand.position.set(an?8.66:9.30,1.071,an?-.055:-.10);bote.position.set(an?8.92:8.765,an?1.071:1.093,an?-.035:-.125);LUGAR.x=an?8.92:9.02
  cinta.visible=true;hincha.va(0,dt);mece.va(0,dt);const lk=sat(lleno/5);forma(lk,hincha.x*2);saco.position.set(LUGAR.x,1.072,LUGAR.z);saco.rotation.set(0,-.35,mece.x*.05);saco.scale.set(1.18*(1+hincha.x*.05),1.18*(1-hincha.x*.05),1.18)
  const d=S.datos().cesta;for(const m of genero)if(!d.includes(m.userData.id))m.visible=m.parent===tienda&&m.visible
  // En la cinta.
  e.cola.forEach((q,i)=>{
   if(q===pase?.q)return;const u=t-q.cae,k=sat(u/.30)
   if(k<1){if(u<0&&q.de!=='stand'){genero[q.id].visible=false;return}const s=suave(k),m=posa(q.id,mez(q.p0.x,q.x,s),mez(q.p0.y,Y,s)+.16*sin(PI*k),mez(q.p0.z,Z,s),.92,(1-s)*2.2);m.visible=true;if(!q.toco&&k>.9){q.toco=1;S.cae(q.id,.75,'pone')}}
   else{const z=vc>.1?.01*sin(t*31+i):0;posa(q.id,q.x,Y,Z+.02*(fijo(q.id)-.5),.92,.35*(fijo(q.id,4)-.5),z)}
  })
  let ocupa=false
  if(pase){const q=pase.q,m=posa(q.id,pase.px,Y+.018*sat(pase.s*9)+(pase.arrastra?.018:0),Z,.92,-.12,-.06*sat(pase.v||1));m.updateWorldMatrix(true,false);X.setFromMatrixPosition(m.matrixWorld);S.manoEn(q.id,X,pase.arrastra||pase.s>.06?1:.5,(pase.arrastra?pase.movio>.02:pase.s>.10),.92);ocupa=true}
  // Del lector a la bolsa: rueda, la coge ella y la echa dentro.
  let suya=null
  for(const [n,q] of e.sale.entries()){
   const u=q.u;q.x=mez(q.x,SUELTA+.12,1-exp(-9*dt))
   if(u<.14)posa(q.id,q.x,Y-.012,Z,.92,-.1)
   else if(u<.46){const k=suave((u-.14)/.32),a=mez(SUELTA+.10,LUGAR.x,k),b=mez(Z,LUGAR.z,k);const m=posa(q.id,a,Y+.34*sin(min(1,k*1.15)*PI*.62)+(k>.8?-(k-.8)*.5:0),b,.92*mez(1,.80,k),-.1-.9*k,.2*sin(k*PI));if(u<.40)suya={x:a,y:m.position.y+.10,z:b}}
   else{// Ya dentro: lo primero va al fondo y lo último asoma. Lo largo, de pie.
    const l=genero[q.id].userData,b=l.caja,w=b.max.x-b.min.x,h=b.max.y-b.min.y,largo=w>h*1.35,esc=largo?min(.92,.34/w):min(.82,.21/h,.15/w),piso=1.085+min(.155,.052*n)+(largo?w*esc*.5:0),m=posa(q.id,LUGAR.x+((n%2)-.5)*.080,piso+hincha.x*.004,LUGAR.z+(n%3-1)*.034,esc,largo?0:n*1.3-.4,(largo?1.32:0)+(n%2-.5)*-.16+mece.x*.05);if(largo)m.position.y=piso}
  }
  // ── Ella: la mano izquierda embolsa; la derecha teclea, recoge, corta y da ──
  Q.set(8.91,1.325,-.80);if(suya)Q.set(suya.x+.02,suya.y,suya.z-.05);const f=e.fin,v=e.cambio;P.set(8.60+.03*sin(t*3),1.36-.035*tecleo,-.83)
  // Al decir el total empuja el platillo hacia ti y se queda esperando con la mano al lado.
  if(fase==='pago'&&f==null){if(t-e.t2<.55)P.copy(platillo.position).add(X.set(0,.045,-.075));else P.set(8.43,1.115,-.50)}
  if(f!=null){
   if(f<.36){if(e.billete)P.set(8.26,1.36,-.34);else P.copy(platillo.position).add(X.set(0,.045,-.070))}else if(f<T1+.34)P.set(8.52,1.24,-.84);else if(v&&f<1.14)P.set(8.47,1.20,-.74);else if(v&&f<1.60)P.copy(platillo.position).add(X.set(.01,.05,-.075));else P.set(8.36,1.14,-.60)
   // La izquierda se encarga del tique: espera, tira y te lo acerca.
   if(f>T2-.1)Q.set(8.74,1.36+.006*sin(t*30)*(f<T3-.1),-.62);if(f>T3-.14)Q.set(8.67,1.40,-.655);if(f>T3+.03)Q.set(8.40,1.46,-.26);if(f>T4+.10)Q.set(8.47,1.22,-.46)}
  mI.lerp(Q,1-exp(-(f!=null?16:22)*dt));mD.lerp(P,1-exp(-(f!=null?17:13)*dt))
  if(empuja){empuja.t+=dt;const k=suave(empuja.t/empuja.T);platillo.position.lerpVectors(empuja.a,empuja.b,k);if(k>=1)empuja=null}
  // Monedas al vuelo: suben, giran, rebotan en el plato y se quedan temblando.
  for(const o of vuelan){o.t+=dt*(S.prefs.quieto?1.6:1);const k=sat(o.t/o.T),m=o.m;if(k<1){W.copy(o.p1);if(!o.bote)W.add(platillo.position);m.position.lerpVectors(o.p0,W,k);m.position.y+=.16*sin(PI*k);m.rotation.set(k*PI*2*o.giros,o.a*(1-k),0);m.scale.setScalar(o.giros>1?mez(1,.70,k):.70)}
   else if(o.bote){m.removeFromParent();C.plato.splice(C.plato.indexOf(m),1);o.fin=1;S.suena('s:tilin');boteV.v+=5}
   else{const b=o.t-o.T;if(!o.sono){o.sono=1;platillo.add(m);S.suena(o.i<3?'s:monedaGorda':'s:moneda',{tono:1.28-.34*GORDO[o.i]+.05*random(),vol:.5+.5*GORDO[o.i]});S.golpe(.10*GORDO[o.i]);for(const c of C.plato)if(c!==m&&c.parent===platillo)c.userData.b=.16*GORDO[o.i]}
    m.position.copy(o.p1);m.position.y+=.022*GORDO[o.i]*abs(sin(b*19))*exp(-b*9);m.rotation.set(.32*sin(b*46)*exp(-b*7),o.a,.32*cos(b*41)*exp(-b*7));if(b>.8)o.fin=1}}
  vuelan=vuelan.filter(o=>!o.fin);boteV.va(0,dt);bote.rotation.z=boteV.x*.10;bote.scale.y=1+abs(boteV.x)*.05
  // Al saltar el cajón, lo del platillo va dentro.
  for(const m of C.plato)if(m.userData.va!=null){const a=m.userData.va;m.userData.va+=dt;const k=sat(m.userData.va/.17);if(m.userData.va>0&&!m.userData.p0){tienda.attach(m);m.userData.p0=m.position.clone();vuelan=vuelan.filter(o=>o.m!==m)}if(m.userData.p0){m.position.lerpVectors(m.userData.p0,W.set(REG[0]-.36+.09*(C.plato.indexOf(m)%3),1.165,REG[2]-.05),k);m.position.y+=.09*sin(PI*k);m.rotation.x+=dt*22;if(k>=1){m.visible=false;if(a<.17)S.suena('s:moneda',{tono:1.2+.2*random(),vol:.4})}}}
   else if(m.userData.b>0){m.userData.b-=dt;m.rotation.z=.10*sin(t*60)*m.userData.b/.16}
  if(e.hizo?.c0||e.hizo?.cierra)C.plato=C.plato.filter(m=>m.visible||(m.removeFromParent(),false))
  // El monedero, en la mano izquierda; la otra pone el dinero.
  if(fase==='pago'){
   const Dd=.66,h=Dd*Math.tan(camera.fov*PI/360),w=h*camera.aspect,col=an?3:6,dx=min(.135,w*2*(an?.255:.108)),dz=dx*.90,fz=an?2:1,cierra=f!=null?suave((f-.1)/.3):0
   C.g.visible=cierra<1;C.g.position.set(an?0:-w*.10,-h*(an?.50:.66)-(1-sat((t-e.t2)/.35))*.3-cierra*.4,-Dd).applyMatrix4(camera.matrixWorld);C.g.quaternion.copy(camera.quaternion).multiply(q0.setFromEuler(eu.set(.86,0,0)))
   C.cuero.scale.set(col*dx+.045,1,fz*dz+.05);C.cuero.position.y=-.018;C.borde.scale.set(col*dx+.066,1,fz*dz+.071);C.borde.position.y=-.027;for(const [i,j,q] of C.montones)q.position.set((i%col-(col-1)/2)*dx,j*.0112,(floor(i/col)-(fz-1)/2)*dz);C.g.updateMatrixWorld(true)
   const c=C.g.matrixWorld.elements,l=(col*dx+.05)/2;P.setFromMatrixPosition(C.g.matrixWorld);P.x+=-c[0]*(l+.040)+c[8]*.03;P.y+=-c[1]*(l+.040)+c[9]*.03;P.z+=-c[2]*(l+.040)+c[10]*.03;camera.getWorldDirection(W);P.addScaledVector(W,-.045);P.y-=.040;S.manos.lleva(I,P,.35,-.75,.45,PEGADA);I.agarra('borde',1);I.raiz.visible=C.g.visible
   C.asoma.position.set(col*dx*(an?.22:.30),-.012,-(fz*dz/2+.030));C.asoma.rotation.set(0,-.05,0);C.asoma.visible=!e.billete
   if(coge){coge.t+=dt;const k=coge.t;if(k>.30)coge=null;else{const m=C.montones.find(q=>q[0]===coge.i&&q[1]===3)[2];m.getWorldPosition(P);const c=camera.matrixWorld.elements,u=k<.09?0:sin(PI*sat((k-.09)/.21));P.x+=c[4]*(.035+.10*u)+c[8]*(.03-.12*u)+c[0]*.02;P.y+=c[5]*(.035+.10*u)+c[9]*(.03-.12*u)+c[1]*.02;P.z+=c[6]*(.035+.10*u)+c[10]*(.03-.12*u)+c[2]*.02;S.manos.lleva(D,P,.05,.30,.1,PEGADA);D.agarra('pinza',k<.15?1:.2)}}
   if(!coge&&f==null){S.manos.ante(D,an?w*.60:w*.70,-h*(an?.98:.86),-.56,.45,.5,0);D.agarra('pinza',.5)}
  }else{C.g.visible=false;I.raiz.visible=true;S.manos.ante(I,-.36,-.80,-.60,.3,-.2,.1);I.agarra('tranquila')}
  if(e.billete&&f<1.5){// De tu mano a la suya: el billete se comba al soltarlo.
   const b=C.billete;if(f<.26){const k=frena(f/.22);P.set(mez(.20,.10,k),mez(-.42,-.10,k),mez(-.42,-.72,k));S.manos.ante(D,P.x+.03,P.y-.045,P.z+.10,.35,.35,0);D.agarra('pinza',1);P.applyMatrix4(camera.matrixWorld);tienda.worldToLocal(b.position.copy(P));q0.copy(camera.quaternion).multiply(q1.setFromEuler(eu.set(-.55,0,.10)));b.quaternion.copy(tienda.getWorldQuaternion(q1).invert()).multiply(q0)}
   else{tienda.worldToLocal(manoSuya(-1,W));b.position.lerp(W,.5);b.rotation.set(-1.0,.2,.3);b.visible=f<T1+.12;{S.manos.ante(D,.30,-.44,-.52,.4,.3,0);D.agarra('tranquila')}}
  }else if(f!=null&&f<1.5){S.manos.ante(D,.30,-.44,-.52,.4,.3,0);D.agarra('tranquila')}
  // Si toca devolver un billete, va de su mano al platillo, debajo de las monedas.
  if(e.cinco){const b=C.billete,k=suave((f-e.cinco)/.22);tienda.worldToLocal(manoSuya(-1,W));P.copy(platillo.position);P.y+=.026;b.visible=true;b.scale.setScalar(.82);b.position.lerpVectors(W,P,k);b.rotation.set(-PI/2,0,.42-.5*(1-k))}else C.billete.scale.setScalar(1)
  // La bolsa: tu izquierda la coge por las asas y se la lleva.
  if(f!=null&&f>1.50){const u=suave((f-1.50)/.36),z=suave((f-T4)/.50);P.set(LUGAR.x,1.072+.29*1.18+.06+.16*z,LUGAR.z+.25*z);P.x-=.30*z;tienda.localToWorld(P);const c=camera.matrixWorld.elements;P.x+=c[8]*.05;P.y+=c[9]*.05;P.z+=c[10]*.05;S.manos.lleva(D,P,-.15,.1,-.2);D.agarra('barra',u);if(z>0){hincha.v-=dt*5*(1-z);saco.position.y+=.16*z;saco.position.z+=.25*z;saco.position.x-=.30*z;saco.rotation.z+=.10*sin(f*13)*z;for(const m of genero)if(m.visible&&m.parent===tienda&&m.position.x>8.75){m.position.y+=.16*z;m.position.z+=.25*z;m.position.x-=.30*z}}}
  // El tique.
  salto.va(f!=null&&f>T1&&f<T3+.22?1:0,dt);cajon.position.x=REG[0]-.25*max(0,salto.x);cajon.visible=salto.x>.02||f!=null&&f>T1
  if(f!=null&&f>T2){
   const u=sat((f-T2)/(T3-T2-.14)),L=S.datos().cesta.length+5,h=(floor(u*L)+suave((u*L)%1*3))/L*largo;tique.visible=true
   if(f<T3+.02){tique.position.set(RANURA[0],RANURA[1]-largo+h,RANURA[2]);tique.rotation.set(.10+.02*sin(t*40)*(u<1),0,0);curva(1)}
   else if(f<T4){const k=suave((f-T3)/.34);tienda.worldToLocal(manoSuya(1,W));P.set(RANURA[0],RANURA[1],RANURA[2]).lerp(W.add(V(-.02,.02,.05)),k);tique.position.copy(P);tique.rotation.set(.12-.35*k,-.1*k,.20*sin(k*PI));curva(1-.4*k,1)
    P.set(-.14,-.20,-.60).applyMatrix4(camera.matrixWorld);I.raiz.visible=true;S.manos.lleva(I,P,.30,-.45,0,PEGADA);I.agarra('pinza',.3)}
   else{const k=pasaUn(sat((f-T4)/.30),1.1);P.set(mez(-.08,-.05,k),mez(-.12,-.13,k),mez(-.70,-.42,k)).applyMatrix4(camera.matrixWorld);q0.copy(camera.quaternion).multiply(q1.setFromEuler(eu.set(-.12,0,.05)));tique.quaternion.slerp(q1.copy(tienda.quaternion).invert().multiply(q0),1-exp(-16*dt));tienda.worldToLocal(X.copy(P));tique.position.lerp(X,1-exp(-22*dt));curva(.55*(1-k)+.15,1-k)
    P.set(mez(-.14,-.088,k),mez(-.20,-.170,k),mez(-.60,-.36,k)).applyMatrix4(camera.matrixWorld);I.raiz.visible=true;S.manos.lleva(I,P,.25,-.55,-.1,PEGADA);I.agarra('pinza',1)}
  }else tique.visible=false
  if(!ocupa&&fase==='cinta'){S.reposaMano()}
 }
 // Las manos de la cajera, en metros de la tienda; se le pasan a extras.js en los suyos.
 const mD=V(8.60,1.34,-.83),mI=V(8.91,1.325,-.80),raiz=cajera.root,manoSuya=(s,o)=>cajera.manos[s<0?0:1].getWorldPosition(o)
 S.estadoCajera=()=>{
  if(!e)return null;raiz.updateWorldMatrix(true,false);quien.p.setFromMatrixPosition(raiz.matrixWorld)
  const aqui=v=>raiz.worldToLocal(tienda.localToWorld(X.copy(v))),f=e.fin,da=f!=null&&f>T3&&f<T4+.12
  // A quien mira: a lo que pasa por el lector, al dinero, y a tu cara cuando te habla.
  const habla=t-(e.hablo??-9)<1.4,mira=f!=null?f<.3?PLATO:f<.7?REG:f<T3-.1?RANURA:null:habla?null:fase==='pago'?(t-e.t2<1.6||(t-e.t2)%4.4>3?null:PLATO):pase?[pase.px,Y,Z]:e.sale.some(q=>q.u<.5)?[LUGAR.x,1.2,LUGAR.z]:null
  if(mira)W.set(...mira);else tienda.worldToLocal(W.copy(camera.position));const dx=W.x-raiz.position.x,dz=W.z-raiz.position.z,dy=W.y-1.60,G=CARAS[habla?e.cariz:f!=null&&f>.4?'cobra':'calla'],d=lim(t-tGesto,0,.1);tGesto=t;for(const k in gesto)gesto[k]=hacia(gesto[k],G[k]||0,9,d);const {hz,...cara}=gesto
  return {encargo:{inclina:.10+(e.sale.some(q=>q.u<.5)?.05:0),tuerce:hz,mano:s=>{const v=aqui(s<0?mD:mI);return {k:1,x:v.x,y:v.y,z:v.z,rx:-PI/2+(da&&s>0?.45:-.05),ry:0,rz:s>0?(da?.5:-.15):.12,fuerza:s>0&&da?1:.7,forma:s>0&&da||s<0&&f!=null&&f<1.5?'pinza':'abierta'}},cara},lookYaw:lim(Math.atan2(dx,dz)-raiz.rotation.y,-.95,.95),lookPitch:lim(-Math.atan2(dy,hypot(dx,dz)),-.35,.34),detalle:1,action:'idle'}
 }
 function vista(v){
  const an=S.ancho,pg=fase==='pago';if(an){v.ojo.set(pg?8.38:8.35,pg?1.84:1.89,pg?.90:1.00);v.mira.set(pg?8.44:8.44,pg?1.20:1.15,-.45);v.fov=pg?69:74}else{v.ojo.set(pg?8.16:8.08,pg?1.70:1.72,pg?.68:.56);v.mira.set((pg?8.34:8.44)+(pg&&S.bajo?.12:0),pg?1.27:1.21,-.52);v.fov=pg?56:65}v.plano='caja'+fase;v.T=pg?.45:.55
 }
 function rotula(){
  const L=innerWidth,H=innerHeight
  if(fase==='cinta'){const q=e.cola[0],x=q&&q!==pase?.q?min(FIN,q.x):FIN;mundo(x,Y+.34,Z,P).project(camera);mundo(x,Y-.02,Z,Q).project(camera);const h=abs(P.y-Q.y)*H/2,w=max(150,h*1.15),b=boton.b;/* Aunque lo siguiente aún venga de camino, donde se toca no se sale de la pantalla: se puede pasar todo sin mover el dedo. */b.style.transform=`translate(${lim((Q.x+1)/2*L-w/2,4,L-w-4).toFixed(1)}px,${((1-P.y)/2*H).toFixed(1)}px)`;b.style.width=w.toFixed(0)+'px';b.style.height=h.toFixed(0)+'px'
   antojos.forEach((o,i)=>{P.copy(stand.position).add(V(i?-.135:0,i?.09:.34,0));tienda.localToWorld(P).project(camera);const w=S.ancho?96:150,x=(P.x+1)/2*L,y=(1-P.y)/2*H;o.b.style.width=w+'px';if(o.turno!==S.huecos.turno){o.turno=S.huecos.turno;o.real=max(w,o.b.firstElementChild?.offsetWidth||0)}const m=o.real/2+6;o.b.hidden=S.datos().cesta.includes(o.antojo)||e.cola.length===0;o.b.style.transform=`translate(${(lim(x+(i?-w*.42:w*.10),m,L-m)-w/2).toFixed(1)}px,${(y-(i?-30:40)).toFixed(1)}px)`})}
  else if(C.filas)for(const [i,j,q] of C.montones)if(j===3){q.getWorldPosition(P);X.copy(P).add(Q.set(.060,0,0).applyQuaternion(camera.quaternion)).project(camera);P.project(camera);const r=(X.x-P.x)*L,b=C.filas[i].b;b.style.transform=`translate(${((P.x+1)/2*L-r/2).toFixed(1)}px,${((1-P.y)/2*H-r/2).toFixed(1)}px)`;b.style.width=b.style.height=r.toFixed(0)+'px';b.hidden=e.fin!=null}
 }
 stand.position.set(9.30,1.071,-.10);bote.position.set(8.765,1.093,-.125)
 // Los trastos menudos del mostrador no se distinguen desde lejos; los caramelos, sí, pero con menos vueltas.
 const cp=genero[39].geometry,cl=ligera(cp,9)
 return {deLejos(d){platillo.visible=bote.visible=chicles.visible=d<7;palos.geometry=d>1.8?cl:cp},conCesta:false,/* Con el móvil de pie se abarca más alto y menos ancho: te arrimas más, y vuelves un poco la cara hacia ella para no perderla de vista. */get vuelve(){return S.ancho&&fase==='cinta'?-.42:0},get tope(){return S.ancho&&fase==='cinta'?.70:.40},empieza,avanza,coloca,vista,rotula,pinta,vuela:()=>true,cinta,saco,
  acaba(){if(!e)return;for(const o of vuelan)o.m.removeFromParent();for(const m of C.plato)m.removeFromParent();C.plato=[];vuelan=[];coge=null;empuja=null;platillo.position.set(...GUARDA);C.g.visible=C.billete.visible=tique.visible=cajon.visible=saco.visible=false;salto.pon(0);S.manos.I.raiz.visible=true;boton=null;antojos=[];C.filas=null;pase=null;vc=0;e.mano=0;e=null;fase='';for(const m of genero)if(m.parent===tienda)m.visible=false},
  // Tocar el bote o el billete que asoma del monedero.
  pulsa(r){if(!e||S.desde<.4)return;if(S.dista(r,P.copy(bote.position).add(V(0,.06,0)))<max(34,S.px(tienda.localToWorld(X.copy(bote.position)))*.07))propina();else if(fase==='pago'&&e.fin==null){C.asoma.getWorldPosition(P);tienda.worldToLocal(P);if(S.dista(r,P)<S.px(tienda.localToWorld(X.copy(P)))*.085)billete()}},
  principal(){if(fase==='cinta')pasar();else if(e.fin==null)billete()},
  teclea(c){const n=/^(Digit|Numpad)[1-6]$/.test(c)?+c.at(-1)-1:-1;if(c==='Digit7'||c==='KeyB'){propina();return true}if(n>=0){if(fase==='pago')moneda(n);else if(n<2)antojo(39+n);return true}if(c==='Space'||c==='Enter'||c==='KeyE'){this.principal();return true}},
  reposo(){stand.position.set(9.30,1.071,-.10);bote.position.set(8.765,1.093,-.125)}}
}
