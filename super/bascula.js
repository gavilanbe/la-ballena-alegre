// La báscula de la fruta: al plato, el botón de su dibujo, brrt, y la pegatina la pegas tú con el dedo, donde quieras.
// Si no llevas fruta se puede pesar la mano, que es lo que ha hecho todo el mundo alguna vez.
import * as T from 'three'
import {articulos,dinero} from '../surtido.js'
import {fichas} from './genero.js'
import {color,junta,BASCULA} from './sitio.js'
import {PEGADA} from './manos.js'
import {Muelle,V,PI,sin,cos,min,max,abs,exp,floor,round,sat,suave,mez,lim,hacia,entre,elige,fijo,lienzo,texto} from './comun.js'
export const FRUTAS=[2,3,13,21,22,23]
const PESO={2:185,3:3900,13:870,21:420,22:1150,23:1680},CORTO={2:'MELOCOTÓN',3:'SANDÍA',13:'PLÁTANOS',21:'CEREZAS',22:'NARANJAS',23:'MELÓN'},CATALAN={2:'préssec',3:'síndria',13:'plàtans',21:'cireres',22:'taronges',23:'meló'}
const hojita=(g,x,y,r)=>{g.fillStyle='#4e9a38';g.beginPath();g.ellipse(x+r*.30,y-r*.98,r*.36,r*.16,-.5,0,7);g.fill();g.strokeStyle='#6b4a22';g.lineWidth=r*.12;g.beginPath();g.moveTo(x,y-r*.8);g.lineTo(x+r*.04,y-r*1.12);g.stroke()}
const PINTA={
 2(g,x,y,r){const q=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);q.addColorStop(0,'#ffcf7a');q.addColorStop(1,'#e9663c');g.fillStyle=q;g.beginPath();g.arc(x,y,r*.92,0,7);g.fill();g.strokeStyle='#c94a2c';g.lineWidth=r*.09;g.beginPath();g.arc(x+r*.62,y-r*.05,r*.86,2.3,3.9);g.stroke();hojita(g,x,y,r)},
 3(g,x,y,r){g.save();g.translate(x,y-r*.42);g.rotate(-.16);for(const [c,k] of [['#2f7d3a',1.16],['#dff0b8',1.03],['#e8443c',.92]]){g.fillStyle=c;g.beginPath();g.arc(0,0,r*k,0,PI);g.fill()}g.fillStyle='#2a1c1a';for(const [a,b] of [[-.5,.25],[-.12,.32],[.3,.24],[-.28,.60],[.12,.64]]){g.beginPath();g.ellipse(a*r,b*r,r*.055,r*.10,0,0,7);g.fill()}g.restore()},
 13(g,x,y,r){g.lineCap='round';for(const [d,c] of [[.0,'#e0a91c'],[-.10,'#ffd42e']]){g.strokeStyle=c;g.lineWidth=r*.42;g.beginPath();g.arc(x+r*(.62+d),y-r*(.66-d),r*1.18,1.35,2.95);g.stroke()}g.strokeStyle='#6b4a22';g.lineWidth=r*.16;g.beginPath();g.moveTo(x-r*.62,y-r*.52);g.lineTo(x-r*.58,y-r*.78);g.stroke();g.lineCap='butt'},
 21(g,x,y,r){g.strokeStyle='#4d8a34';g.lineWidth=r*.11;for(const [a,b] of [[-.45,.35],[.46,.48]]){g.beginPath();g.moveTo(x+r*a,y+r*b);g.quadraticCurveTo(x+r*a*.3,y-r*.3,x+r*.16,y-r*.9);g.stroke()}for(const [a,b] of [[-.45,.42],[.46,.54]]){g.fillStyle='#b3152e';g.beginPath();g.arc(x+r*a,y+r*b,r*.46,0,7);g.fill();g.fillStyle='#ffffffa0';g.beginPath();g.arc(x+r*(a-.14),y+r*(b-.16),r*.10,0,7);g.fill()}hojita(g,x-r*.05,y+r*.12,r)},
 22(g,x,y,r){const q=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);q.addColorStop(0,'#ffc04d');q.addColorStop(1,'#f07c12');g.fillStyle=q;g.beginPath();g.arc(x,y,r*.92,0,7);g.fill();g.fillStyle='#d9660a80';for(let i=0;i<16;i++){g.beginPath();g.arc(x+r*.75*(fijo(i)-.5)*1.7*.8,y+r*.75*(fijo(i,3)-.5)*1.7*.8,r*.035,0,7);g.fill()}hojita(g,x,y,r)},
 23(g,x,y,r){g.fillStyle='#b7bd55';g.beginPath();g.ellipse(x,y,r*1.14,r*.80,-.12,0,7);g.fill();g.strokeStyle='#5f7a2c';g.lineWidth=r*.07;for(const k of [-.62,-.3,0,.3,.62]){g.beginPath();g.ellipse(x,y,r*1.10,abs(k)*r*.80,-.12,k<0?PI:0,k<0?2*PI:PI);g.stroke()}}
}
export function crearBascula(S){
 const {tienda,genero,camera,scene,memo}=S,mate=S.sitio.mate,G=new T.Group();G.name='Báscula de la fruta';G.position.set(BASCULA.x,BASCULA.y,BASCULA.z);G.rotation.y=PI;tienda.add(G)
 const P=V(),Q=V(),W=V(),X=V(),N=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),ARR=V(0,1,0),FR=V(0,0,1),rayo=new T.Raycaster(),M4=new T.Matrix4()
 // ── El trasto: cuerpo blanco, patas de goma, cabeza con visor y botones, y la impresora a un lado ──
 const blanco='#f1f2ea',gris='#c4cbcb',negro='#23292d',L=[],m=(g,c,b,l)=>L.push(color(g,c,b,l)),caja=(w,h,d)=>new T.BoxGeometry(w,h,d),CAB=[0,.432,-.165],INC=-.25,enCab=(g,x,y,z)=>g.translate(x,y,z).rotateX(INC).translate(...CAB)
 for(const x of [-1,1])for(const z of [-1,1])m(new T.CylinderGeometry(.018,.018,.014,12).translate(x*.135,.007,z*.105+.02),negro,.3)
 m(new T.BoxGeometry(.34,.044,.285).translate(0,.037,.02),'#e4e6db',.6);m(caja(.350,.010,.295).translate(0,.018,.02),'#8f9a9b',.4);for(const x of [-1,1])for(const z of [-1,1])m(new T.CylinderGeometry(.006,.006,.004,10).rotateX(PI/2).translate(x*.155,.046,.02+z*.1430),'#aab2b3',1);m(new T.CylinderGeometry(.011,.011,.004,16).rotateX(PI/2).translate(.128,.048,.1635),'#23292d',.3);m(new T.SphereGeometry(.0075,12,8).scale(1,1,.5).translate(.128,.048,.1655),'#9fe05a',.9,.3);m(caja(.300,.018,.245).translate(0,.072,.02),gris,.5);m(caja(.062,.32,.036).translate(0,.22,-.160),blanco,.6);m(caja(.346,.012,.006).translate(0,.036,.1645),'#2f8a3c',.4)
 m(enCab(caja(.372,.272,.044),0,0,-.012),blanco,.6);m(enCab(caja(.350,.082,.006),0,.084,.0115),negro,.6);m(enCab(caja(.350,.150,.004),0,-.050,.0105),'#dfe5e0',.4)
 // Impresora, con su rollo asomando
 m(enCab(caja(.084,.082,.080),.232,-.070,-.010),blanco,.6);m(enCab(caja(.066,.006,.014),.232,-.113,.012),negro,.2);m(enCab(new T.CylinderGeometry(.034,.034,.060,20).rotateZ(PI/2),.232,-.022,-.012),'#fffdf4',.3);m(enCab(caja(.074,.010,.010),.232,-.105,.032),'#2f8a3c',.4)
 const cuerpo=new T.Mesh(junta(L.splice(0)),mate);cuerpo.name='Cuerpo de la báscula';G.add(cuerpo)
 const chapa=lienzo(512,416,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);[[0,'#a9b3b7'],[.3,'#d3dadd'],[.5,'#b3bdc1'],[.72,'#dde3e5'],[1,'#a4aeb3']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.strokeStyle=i%2?'#ffffff1c':'#5a666b1c';g.lineWidth=.6+fijo(i);const y=fijo(i,2)*h,x=fijo(i,3)*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+60+fijo(i,4)*190,y+2*(fijo(i,5)-.5));g.stroke()}g.strokeStyle='#7b878c';g.lineWidth=3;for(const r of [22,34]){g.beginPath();g.roundRect(r,r,w-2*r,h-2*r,26);g.stroke();g.strokeStyle='#f3f6f7'}g.strokeStyle='#8b979c66';g.lineWidth=2;for(let r=26;r<150;r+=24){g.beginPath();g.ellipse(w/2,h/2,r*1.3,r,0,0,7);g.stroke()}texto(g,'MÀX 15 kg · MÍN 40 g',w/2,h-56,17,'#5b676c',{tipo:'Letra,Arial',peso:800})})
 const plato=new T.Group(),bandeja=new T.Mesh(new T.PlaneGeometry(.327,.260).rotateX(-PI/2),S.viste(new T.MeshLambertMaterial({map:chapa})));bandeja.position.y=.0042;plato.add(bandeja);m(caja(.335,.007,.268),'#b7c0c3',1);for(const [x,z,w,d] of [[0,.134,.335,.006],[0,-.134,.335,.006],[.1675,0,.006,.268],[-.1675,0,.006,.268]])m(caja(w,.014,d).translate(x,.006,z),'#c9d1d4',1);plato.add(new T.Mesh(junta(L.splice(0)),mate));plato.position.set(0,.090,.02);G.add(plato)
 // Botones con dibujo: seis teclas de una sola lámina.
 const lam=lienzo(384,256,g=>{g.fillStyle='#fffdf4';g.fillRect(0,0,384,256);FRUTAS.forEach((id,i)=>{const x=(i%3)*128,y=floor(i/3)*128;g.fillStyle=['#fff3cf','#e3f3d8'][(i+floor(i/3))%2];g.fillRect(x+5,y+5,118,118);PINTA[id](g,x+64,y+56,34);texto(g,CATALAN[id],x+64,y+108,19,'#3b4a40',{tipo:'Letra,Arial',peso:800,ancho:108})})}),tinta=S.viste(new T.MeshLambertMaterial({map:lam}))
 const tecla=i=>{const g=caja(.103,.066,.016),uv=g.attributes.uv;for(let q=0;q<uv.count;q++){const f=q>=16&&q<20,a=f?uv.getX(q):.02,b=f?uv.getY(q):.02;uv.setXY(q,(i%3+a)/3,1-(floor(i/3)+1-b)/2)}return g}
 const cab=new T.Group();cab.position.set(...CAB);cab.rotation.x=INC;G.add(cab)
 const SIT=FRUTAS.map((_,i)=>V((i%3-1)*.113,-.014-floor(i/3)*.073,.0185)),teclas=FRUTAS.map((id,i)=>{const o=new T.Mesh(tecla(i),tinta);o.position.copy(SIT[i]);o.name='Botón · '+articulos[id].nombre;o.hunde=0;cab.add(o);return o})
 const todas=new T.Mesh(junta(teclas.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)})),tinta);todas.name='Botones de la báscula';cab.add(todas)
 const luz=lienzo(512,120),visor=new T.Mesh(new T.PlaneGeometry(.336,.0787),new T.MeshBasicMaterial({map:luz,toneMapped:false}));visor.position.set(0,.084,.0148);cab.add(visor)
 let visto='';function pantalla(gr,nom,pr){const n=max(0,round(gr/5)*5),k=n+nom+pr;if(k===visto)return;visto=k;const g=luz.g;g.fillStyle='#0c2a20';g.fillRect(0,0,512,120);texto(g,(n/1000).toFixed(3).replace('.',',')+' kg',494,38,62,'#8dff9d',{ali:'right',tipo:'monospace',peso:700});texto(g,nom||'POSI LA FRUITA',18,92,30,'#5fd47a',{ali:'left',tipo:'monospace',peso:700,ancho:300});if(pr)texto(g,dinero(pr),494,92,34,'#5fd47a',{ali:'right',tipo:'monospace',peso:700});luz.needsUpdate=true}
 // ── Pegatinas ──
 const AN=.074,AL=.052,PG=()=>new T.PlaneGeometry(AN,AL,8,6)
 function etiqueta(id,gr,mano){return lienzo(230,162,g=>{g.fillStyle='#fffef8';g.fillRect(0,0,230,162);g.fillStyle='#2f8a3c';g.fillRect(0,0,230,30);texto(g,'LA BALLENA ALEGRE',115,16,16,'#fff');texto(g,mano?'MANO':CORTO[id],115,58,36,'#23272d',{ancho:206});texto(g,(gr/1000).toFixed(3).replace('.',',')+' kg',14,94,22,'#23272d',{ali:'left',tipo:'monospace',peso:700});texto(g,mano?'gratis':dinero(articulos[id].precio),216,94,mano?20:27,'#c02d23',{ali:'right'});g.fillStyle='#23272d';for(let i=0,x=16;x<212;i++){const w=1+floor(3*fijo(i,(id||7)+gr));g.fillRect(x,112,w,36);x+=w+1+floor(3*fijo(i,3+gr))}g.strokeStyle='#cfd8cc';g.lineWidth=3;g.strokeRect(1.5,1.5,227,159)})}
 const nueva=(id,gr,mano)=>{const t=etiqueta(id,gr,mano),o=new T.Mesh(PG(),S.viste(new T.MeshLambertMaterial({map:t,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})));o.name='Pegatina';o.tex=t;o.dice=mano?-1:id;return o},tira=o=>{o.removeFromParent();o.geometry.dispose();o.material.dispose();o.tex.dispose()}
 // Se amolda a lo redondo que sea aquello donde se pega.
 function amolda(o,R,k=1){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=(i%9/8-.5)*AN,y=(.5-floor(i/9)/6)*AL,a=x/R*k,b=y/R*k;p.setXYZ(i,k<.01?x:R/k*sin(a),k<.01?y:R/k*sin(b),k<.01?0:-(R/k)*(1-cos(a)*cos(b)))}p.needsUpdate=true;o.geometry.computeVertexNormals()}
 const puestas=new Map(),fijas=[]
 // Las que fuiste dejando otros días en la propia báscula.
 function cargar(){while(fijas.length)tira(fijas.pop());for(const o of puestas.values())tira(o);puestas.clear();for(let i=0;i<min(6,memo.pegas||0);i++){const o=nueva(FRUTAS[i],PESO[FRUTAS[i]]);o.position.set(...[[-.13,-.128,.0125],[.165,.128,.0125],[-.165,.13,.0125],[.232,-.066,.0315],[.02,-.13,.0125],[-.178,-.05,.0125]][i]);o.rotation.z=(fijo(i,5)-.5)*1.1;o.scale.setScalar(.62);cab.add(o);fijas.push(o)}}
 cargar()
 // ── Turno ──
 let fase='',t=0,f0=0,id=-1,m1=null,foco=0,peg=null,gr=0,jugado=false,tuya=0,pone=null,viaje=null,hasta=-9,apr=false,dedo=null,ult=null,porTecla=false,fijada=false
 const vis=new Muelle(0,10,.27),hund=new Muelle(0,24,.22),apl=new Muelle(0,20,.26),mira={x:0,y:0},u=()=>t-f0,talla=k=>S.talla[k]
 const pasaA=f=>{fase=f;f0=t;pinta()},pendientes=()=>S.datos().cesta.filter(i=>FRUTAS.includes(i)&&!puestas.has(i))
 S.pesada=k=>puestas.get(k)?.dice
 function pinta(){
  const {ui}=S,d=S.datos();ui.titulo.textContent='La báscula';ui.sumaTienda.innerHTML=`<small>${d.cesta.length}/6</small>${dinero(d.cesta.reduce((s,i)=>s+articulos[i].precio,0))}`;S.nota(null)
  if(fase==='boton')S.boton('usar',articulos[FRUTAS[foco]].nombre);else if(fase==='saca')S.boton('usar','Coger pegatina');else if(fase==='pega')S.boton('usar','Pegar aquí');else if(fase==='libre')S.boton(jugado?'caminar':'usar',jugado?'Seguir':'Mantén · Pesar la mano');else S.boton('','',false)
 }
 function siguiente(){const l=pendientes();if(!l.length){id=-1;pasaA('libre');return}
  id=l[0];m1=genero[id];gr=PESO[id]+round(entre(-6,6))*5;foco=FRUTAS.indexOf(id);viaje={t:0,va:true};pasaA('plato')}
 function empieza(){t=0;f0=0;peg=null;jugado=false;pone=null;viaje=null;apr=false;hasta=-9;dedo=null;porTecla=fijada=false;vis.pon(0);hund.pon(0);mira.x=mira.y=0;jugado=S.datos().cesta.some(i=>FRUTAS.includes(i));S.modoA('bascula');id=-1;pasaA('libre');if(pendientes().length)f0=t-.0;espera=pendientes().length?.30:0}
 let espera=0
 function aprietaTecla(i){if(fase!=='boton')return;foco=i;const o=teclas[i];o.hunde=1;tuya=t;S.suena('s:pita',{tono:.92+.05*i});S.golpe(.12);pantallaDe=FRUTAS[i];pasaA('imprime')}
 let pantallaDe=-1
 function imprime(mano){peg=nueva(mano?0:FRUTAS[foco],mano?round(manoMax):gr,mano);amolda(peg,1,0);peg.visible=false;cab.add(peg);S.suena('s:brrt')}
 function coge(){if(fase!=='saca'||u()<.05)return;scene.attach(peg);peg.p0=peg.position.clone();peg.q0=peg.quaternion.clone();S.suena('s:despegaPega');pasaA('pega')}
 // Lo que hay bajo el dedo: la fruta o la propia báscula.
 function debajo(x,y){
  scene.updateMatrixWorld();rayo.setFromCamera({x,y},camera);const obj=[cuerpo,visor,...teclas];if(id>=0&&m1.visible)obj.push(m1);let h=null;for(const o of obj)for(const k of rayo.intersectObject(o,false)){if(!h||k.distance<h.distance)h=k;break}
  if(!h)return null;return {o:h.object,p:h.point.clone(),n:h.face.normal.clone().transformDirection(h.object.matrixWorld)}}
 function pega(){
  if(fase!=='pega'||pone||u()<.22)return;const h=debajo(mira.x,mira.y);if(!h){S.suena('s:gira');return}
  if(h.n.dot(camera.getWorldDirection(X))>-.12)h.n.addScaledVector(X,-.4).normalize()
  pone={t:0,h,p0:peg.position.clone(),q0:peg.quaternion.clone(),giro:entre(-.22,.22)}}
 function pegada(){
  const o=peg,h=pone.h;S.suena('s:plaf');S.golpe(.35);apl.v-=2.4;hund.v-=1.2;S.motas(h.p,{n:5,color:['#fffef8','#dff0b8'],vel:.3,sube:.25,cae:1.2,tam:.006,suave:0,dur:.5,forma:'trozo'})
  const cuelga=h.o===m1||h.o===cuerpo?h.o:cab;cuelga.updateWorldMatrix(true,false);cuelga.attach(o);pone=null
  if(h.o===m1){const vieja=puestas.get(id);if(vieja)tira(vieja);puestas.set(id,o);peg=null;if(o.dice!==id)S.alguien(elige([`Eso, de ${articulos[o.dice].nombre.toLowerCase()} tiene poco.`,'¿Y eso lo has pesado tú?','Con esa pegatina cuela, seguro.']));else if(Math.random()<.4)S.alguien(elige(['Mira, si sabe pesar y todo.','Bien pegadita. Así da gusto.','Yo siempre le doy al melón.']));pasaA('mira')}
  else{fijas.push(o);if(fijas.length>8)tira(fijas.shift());memo.pegas=min(6,(memo.pegas||0)+1);S.save();peg=null;S.alguien(elige(['Ahí no se pega, eh.','Otra pegatina en la báscula…','Esto parece un álbum de cromos.']));if(o.dice<0||id<0){jugado=true;pasaA('libre')}else pasaA('boton')}}
 // Con tecla o botón va a su sitio (la fruta del plato o, si has pesado la mano, el pie de la báscula), y ahí sigue aunque la vista se acerque.
 const sitio=V();function apuntaSola(){if(id>=0){enPlato(id,sitio);sitio.y+=talla(id).h*.45}else{G.updateWorldMatrix(true,false);sitio.set(0,.245,-.142).applyMatrix4(G.matrixWorld)}porTecla=fijada=true;alSitio()}
 const alSitio=()=>{P.copy(sitio).project(camera);mira.x=P.x;mira.y=P.y}
 let manoMax=0
 function aprieta(si){
  if(fase==='libre'&&!jugado&&!espera){apr=si;if(si){manoMax=0;S.suena('s:peso');hund.v-=1.4}else if(manoMax>200){pasaA('imprimeMano');id=-1}return}
  if(si)principal()}
 function principal(){
  if(fase==='boton')aprietaTecla(foco);else if(fase==='saca'){apuntaSola();coge()}else if(fase==='pega'){if(!debajo(mira.x,mira.y))apuntaSola();pega()}else if(fase==='libre'){if(jugado){if(u()>.2)S.salir()}else if(!espera&&!apr){hasta=t+.8;aprieta(true)}}}
 function avanza(dt){
  t+=dt;const k=u()
  if(espera&&(espera-=dt)<=0){espera=0;siguiente()}
  if(fase==='plato'){viaje.t+=dt*(S.prefs.quieto?1.6:1);if(viaje.t>=.62&&!viaje.sono){viaje.sono=1;const f=PESO[id]/3900;S.suena('s:peso',{tono:1.15-.3*f,vol:.7+.5*f});S.golpe(.2+.4*f);hund.v-=1+2*f;apl.v-=1.2}if(viaje.t>.72){viaje=null;pasaA('boton')}}
  else if(fase==='imprime'){if(k>.24&&!peg)imprime();if(k>.70){pasaA('saca')}}
  else if(fase==='imprimeMano'){if(k>.20&&!peg)imprime(true);if(k>.66){S.alguien(elige(['La mano no se vende, corazón.','Todos hacemos lo mismo, ¿eh?','Pues pesas poquito.']));pasaA('saca')}}
  else if(fase==='pega'&&pone){pone.t+=dt;if(pone.t>.11)pegada()}
  else if(fase==='mira'){if(k>.55){viaje={t:0,va:false};S.suena(fichas[id].suena,{vol:.8});pasaA('vuelve')}}
  else if(fase==='vuelve'){viaje.t+=dt*(S.prefs.quieto?1.6:1);if(viaje.t>=.52&&!viaje.sono){viaje.sono=1;const j=S.datos().cesta.indexOf(id),p=fichas[id].peso;S.cae(id);S.pesa(max(0,j),p)}if(viaje.t>.60){viaje=null;jugado=true;siguiente()}}
  if(apr){manoMax=min(4210,manoMax+dt*(4300-manoMax)*1.5);if(hasta>0&&t>hasta){hasta=-9;aprieta(false)}if(fase!=='libre')apr=false}
  const en=fase==='boton'||fase==='imprime'||fase==='saca'||fase==='pega'||fase==='mira',meta=en&&id>=0?gr:apr?manoMax*(1+.02*sin(t*31)):0;vis.va(meta,dt);hund.va(en&&id>=0?-.35-.5*PESO[id]/3900:apr?-.3-.7*manoMax/4210:0,dt);apl.va(0,dt)
  pantalla(max(0,vis.x),fase==='imprimeMano'||peg?.dice===-1&&fase!=='libre'?'MÀ DE TURISTA':fase==='imprime'||fase==='saca'||fase==='pega'||fase==='mira'?CORTO[pantallaDe]||'':en?'TRIÏ EL DIBUIX':'',fase==='boton'||id<0?0:en?articulos[FRUTAS[foco]].precio:0)
 }
 function enPlato(k,o){const s=genero[k].userData.pose;plato.updateWorldMatrix(true,false);return o.set(0,.008+s.y*.95,-.004).applyMatrix4(plato.matrixWorld)}
 const giroPlato=(k,q)=>{const s=genero[k].userData.pose;return q.setFromEuler(eu.set(s.rx,s.ry+PI,s.rz,'YXZ')).premultiply(tienda.quaternion)}
 function coloca(dt){
  const {D}=S.manos,cm=camera.matrixWorld.elements,k=u(),d=S.datos(),an=S.ancho
  plato.position.y=.090+.012*lim(hund.x,-1.3,.6);plato.rotation.set(.010*hund.v*.05,0,.02*hund.x*(id===3?0:.3))
  teclas.forEach((o,i)=>{o.hunde=hacia(o.hunde,0,7,dt);o.alza=hacia(o.alza||0,fase==='boton'&&foco===i&&(porTecla||S.esc.raton.visto&&!S.esc.raton.tactil||k<9)?1:0,14,dt);o.position.z=SIT[i].z-.011*min(1,o.hunde*1.4)+.007*o.alza;o.scale.setScalar(1+.10*o.alza)})
  let mano=false
  if(id>=0){
   const m=genero[id],s=m.userData.pose
   if(viaje){
    const v=viaje;if(!v.p0){m.updateWorldMatrix(true,false);if(m.parent!==scene)scene.attach(m);v.p0=m.position.clone();v.q0=m.quaternion.clone();v.s0=m.scale.x}
    if(v.va){// De la cesta al plato, por delante de los ojos.
     enPlato(id,P);const a=suave((v.t-.10)/.40),ca=sat((v.t-.52)/.11);Q.copy(P);Q.y+=.07;W.lerpVectors(v.p0,Q,.5);W.y+=.16;W.x+=cm[8]*.10;W.z+=cm[10]*.10
     if(v.t<.52)m.position.set(0,0,0).addScaledVector(v.p0,(1-a)**2).addScaledVector(W,2*a*(1-a)).addScaledVector(Q,a*a);else m.position.lerpVectors(Q,P,ca*ca);m.quaternion.slerpQuaternions(v.q0,giroPlato(id,q0),a);const e=mez(v.s0,s.e*.95,suave((v.t-.08)/.24));m.scale.setScalar(e)
     if(v.t<.54){S.manoEn(id,W.copy(m.position),sat(v.t/.10),v.t>.12,e/s.e);mano=true}
    }else{const j=max(0,d.cesta.indexOf(id));S.cestaEn(j,P);Q.copy(P);Q.y+=(.28+.25*talla(id).h)*S.cestaK;const a=suave((v.t-.12)/.34),ca=sat((v.t-.46)/.09);W.lerpVectors(v.p0,Q,.5);W.y+=.16
     if(v.t<.46)m.position.set(0,0,0).addScaledVector(v.p0,(1-a)**2).addScaledVector(W,2*a*(1-a)).addScaledVector(Q,a*a);else m.position.lerpVectors(Q,P,ca*ca);S.giroCesta(j,q0);m.quaternion.slerpQuaternions(v.q0,q0,a);const e=mez(v.s0,.92*m.userData.caben*S.cestaK,suave((v.t-.16)/.26));m.scale.setScalar(e)
     if(v.t<.46){S.manoEn(id,W.copy(m.position),sat(v.t/.10),v.t>.12,e/s.e);mano=true}}
   }else{if(m.parent!==scene)scene.attach(m);enPlato(id,m.position);giroPlato(id,m.quaternion);const e=s.e*.95;m.scale.set(e*(1-.35*apl.x*.1),e*(1+.8*apl.x*.1),e*(1-.35*apl.x*.1))}
   m.visible=true
  }
  // ── La pegatina ──
  const r=S.esc.raton;if(fase==='pega'&&!pone){if(fijada)alSitio();else if(!porTecla&&r.visto&&(!r.tactil||dedo)){mira.x=r.x;mira.y=r.y}}
  if(peg){
   if(fase==='imprime'||fase==='imprimeMano'||fase==='saca'){// Sale a tirones por debajo de la ranura, y se riza.
    const e=fase==='saca'?1:floor(sat((k-(fase==='imprime'?.26:.22))/.27)*13)/13;peg.visible=e>0;peg.position.set(.232,-.113-AL*.5*1+AL*(1-e)*.92,.018);peg.rotation.set(-.10,0,0);amolda(peg,.16,.55*e)}
   else if(fase==='pega'){
    const h=pone?.h||(ult=debajo(mira.x,mira.y)),e=suave(k/.24);if(!pone){
     if(h){/* Se apunta con la pegatina por delante, a lo que da el brazo y sin echarse encima: si no, al acercarte se te mueve el sitio. */Q.copy(h.p).addScaledVector(h.n,.020);const l=Q.distanceTo(camera.position);if(l>.74)Q.lerp(camera.position,1-.74/l);N.copy(h.n).lerp(camera.getWorldDirection(X).negate(),.45).normalize()}else{P.set(mira.x,mira.y,.5).unproject(camera).sub(camera.position).normalize();Q.copy(camera.position).addScaledVector(P,.72);N.copy(P).negate()}
     q0.setFromRotationMatrix(M4.lookAt(N,X.set(0,0,0),camera.up)).multiply(q1.setFromAxisAngle(FR,.10*sin(t*3)));const f=1-exp(-dt*26);if(e<1){peg.position.lerpVectors(peg.p0,Q,e);peg.quaternion.slerpQuaternions(peg.q0,q0,e)}else{peg.position.lerp(Q,f);peg.quaternion.slerp(q0,f)}amolda(peg,.2,.25+.1*sin(t*5))
    }else{const a=sat(pone.t/.09);Q.copy(h.p).addScaledVector(h.n,.0026);q0.setFromRotationMatrix(M4.lookAt(h.n,X.set(0,0,0),camera.up)).multiply(q1.setFromAxisAngle(FR,pone.giro));peg.position.lerpVectors(pone.p0,Q,a*a);peg.quaternion.slerpQuaternions(pone.q0,q0,a);if(h.o===m1)amolda(peg,max(.040,max(talla(id).w,talla(id).h)*.54),a);else amolda(peg,1,0)}
   }
  }
  // ── La mano derecha ──
  if(mano)return
  if(fase==='boton'){const o=teclas[foco];o.getWorldPosition(P);P.x+=cm[8]*.055+cm[0]*.012-cm[4]*.030;P.y+=cm[9]*.055+cm[1]*.012-cm[5]*.030;P.z+=cm[10]*.055+cm[2]*.012-cm[6]*.030;S.manos.toca(D,P,.42,.40,.10,'dedo')}
  else if(fase==='imprime'&&k<.30){const o=teclas[foco];o.getWorldPosition(P);const l=k<.10?.002:.002+.06*suave((k-.10)/.18);P.x+=cm[8]*l;P.y+=cm[9]*l;P.z+=cm[10]*l;S.manos.toca(D,P,.42,.40,.10,'dedo')}
  else if((fase==='saca'||fase==='pega')&&peg){// Pellizcada por la esquina de abajo; al pegarla, la alisa la palma.
   if(pone){P.copy(pone.h.p).addScaledVector(pone.h.n,.012);S.manos.toca(D,P,.30,.42,.05,'dedo')}
   else{peg.updateWorldMatrix(true,false);P.set(AN*.44,-AL*.42,0).applyMatrix4(peg.matrixWorld);if(fase==='saca'){P.x+=cm[0]*.03+cm[8]*.03;P.y+=cm[1]*.03+cm[9]*.03-.03;P.z+=cm[2]*.03+cm[10]*.03}S.manos.toca(D,P,.72,.55,.06,'pinza',fase==='saca'?.25:1,PEGADA)}}
  else if(fase==='mira'&&k<.16){P.copy(ultP).addScaledVector(X.set(cm[8],cm[9],cm[10]),.01+.3*k);S.manos.toca(D,P,.30,.42,.05,'dedo')}
  else if(fase==='libre'&&!jugado&&!espera){plato.updateWorldMatrix(true,false);P.set(.01,.012+(apr?.004:.075+.012*sin(t*2.2)),.0).applyMatrix4(plato.matrixWorld);S.manos.toca(D,P,-.55,.12,0,'palma');if(apr&&!S.prefs.quieto)D.tiembla=.0016*manoMax/4210}
  else S.reposaMano()
  if(!apr)D.tiembla=0
  if(pone)ultP.copy(pone.h.p)
 }
 const ultP=V()
 function vista(v){
  const an=S.ancho,z=BASCULA.z,x=BASCULA.x
  if(fase==='pega'||fase==='mira'){v.ojo.set(x+(an?.05:.02),1.50,z-.80);v.mira.set(x+(an?.02:-.02),1.13,z-.02);v.fov=an?62:43;v.plano='pega';v.T=.45}
  else{v.ojo.set(x+(an?.05:.03),1.58,z-.92);v.mira.set(x+(an?.02:-.045),an?1.10:1.125,z+.02);v.fov=an?62:43;v.plano='bascula';v.T=.6}}
 const cerca=(r,o,d)=>{o.getWorldPosition(P);tienda.worldToLocal(P);return S.dista(r,P)<d}
 return {deLejos(d){const abierta=!d;for(const o of teclas)o.visible=abierta;todas.visible=!abierta;cab.visible=bandeja.visible=d<8},conCesta:true,cercaCesta:.90,cestaFuera:.6,apoyo:{x:BASCULA.x+.350,y:BASCULA.y+.003,z:BASCULA.z-.155,a:PI-.10},empieza,avanza,coloca,vista,pinta,principal,get fase(){return fase},get puestas(){return puestas},get fijas(){return fijas},vuela:k=>k===id&&fase!=='libre',
  // La que se devuelve a su cajón o ya se ha pagado pierde la pegatina.
  cargar,limpia(){if(puestas.size)for(const [k,o] of puestas)if(!S.datos().cesta.includes(k)&&!S.enCaja?.(k)){tira(o);puestas.delete(k)}},
  acaba(){if(!fase)return;fase='';if(peg){tira(peg);peg=null}pone=null;viaje=null;apr=false;S.manos.D.tiembla=0;if(id>=0){tienda.add(genero[id])}id=-1;vis.pon(0);hund.pon(0);apl.pon(0);plato.position.y=.090;teclas.forEach((o,i)=>{o.position.copy(SIT[i]);o.scale.setScalar(1)});pantalla(0,'',0)},
  teclea(c){
   const n=/^(Digit|Numpad)[1-6]$/.test(c)?+c.at(-1)-1:-1;if(n>=0){porTecla=true;aprietaTecla(n);return true}
   const mv={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1]}[c]
   if(mv){porTecla=true;if(fase==='boton'){const c1=lim(foco%3+mv[0],0,2),f1=lim(floor(foco/3)-mv[1],0,1),q=f1*3+c1;if(q!==foco){foco=q;S.suena('s:gira',{tono:.94+.03*q});pinta()}}else if(fase==='pega'){fijada=false;mira.x=lim(mira.x+mv[0]*.045,-.9,.9);mira.y=lim(mira.y+mv[1]*.07,-.9,.9)}return true}
   if(c==='Space'||c==='Enter'||c==='KeyE'){aprieta(true);return true}},
  levanta(c){if((c==='Space'||c==='Enter'||c==='KeyE')&&apr)aprieta(false)},
  pulsa(r){porTecla=fijada=false
   if(fase==='boton'){let m=-1,q=S.ancho?46:62;teclas.forEach((o,i)=>{o.getWorldPosition(P);tienda.worldToLocal(P);const d=S.dista(r,P);if(d<q){q=d;m=i}});if(m>=0)aprietaTecla(m);else{apl.v-=1;S.suena('tap',{vol:.5})}}
   else if(fase==='saca'){dedo=1;mira.x=r.x;mira.y=r.y;coge()}else if(fase==='pega'){dedo=1;mira.x=r.x;mira.y=r.y;if(!r.tactil)pega()}
   else if(fase==='libre'&&!jugado)aprieta(true)},
  mueve(r){if(fase==='pega'&&!r.tactil)porTecla=fijada=false;if(dedo&&fase==='pega'){mira.x=r.x;mira.y=r.y}else if(fase==='boton'&&!r.tactil){porTecla=false;teclas.forEach((o,i)=>{o.getWorldPosition(P);tienda.worldToLocal(P);if(S.dista(r,P)<44&&foco!==i){foco=i;S.suena('s:gira',{tono:.94+.03*i});pinta()}})}},
  suelta(r){if(apr)aprieta(false);if(dedo&&fase==='pega'&&(r?.tactil||S.esc.raton.tactil))pega();dedo=null}}
}
