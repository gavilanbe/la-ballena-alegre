// La torre de latas: noventa y una, en pirámide, apoyadas de verdad unas en otras. Tiembla si pasas cerca, se cae si
// quitas una de abajo (o si te la llevas por delante corriendo), y entonces suena la megafonía y Pili la vuelve a montar.
import * as T from 'three'
import {crearCuerpos} from '../vivo/cuerpos.js'
import {aspecto} from '../aspecto.js'
import {articulos,dinero} from '../surtido.js'
import {TORRE,color,junta} from './sitio.js'
import {PEGADA} from './manos.js'
import {ligera} from './ligera.js'
import {Muelle,V,PI,sin,cos,min,max,abs,exp,hypot,floor,atan2,random,sat,suave,mez,frena,lim,hacia,entre,elige,fijo,lienzo,texto} from './comun.js'
const LATA=41,N=6,PASO=.1235,SUELO=.084,R=.0598,H=.0621,ESC=1.15
const {x:CX,z:CZ,y:BASE}=TORRE
export function crearTorre(S){
 const {tienda,genero,memo}=S,molde=genero[LATA],inst=new T.InstancedMesh(molde.geometry,molde.material,91);inst.name='Torre de latas';inst.frustumCulled=false;tienda.add(inst)
 const grupo=new T.Group();grupo.name='Aviso de la torre';tienda.add(grupo)
 // Los huecos de la pirámide y las latas van por separado: al rehacerla da igual cuál va dónde.
 const casa=[],latas=[],indice=(k,i,j)=>{let b=0;for(let q=0;q<k;q++)b+=(N-q)**2;return b+i*(N-k)+j}
 for(let k=0;k<N;k++)for(let i=0;i<N-k;i++)for(let j=0;j<N-k;j++){const n=N-k;casa.push({k,i,j,n,p:V(CX+(i-(n-1)/2)*PASO,BASE+H+2*H*k,CZ+(j-(n-1)/2)*PASO),lata:null,debajo:k?[indice(k-1,i,j),indice(k-1,i+1,j),indice(k-1,i,j+1),indice(k-1,i+1,j+1)]:[]})}
 casa.forEach((c,n)=>{const l={n,en:'pila',casa:c,p:c.p.clone(),q:new T.Quaternion(),giro:(fijo(n,3)-.5)*.42+(fijo(n,8)>.95?PI*.5:0),b:null};c.lata=l;l.q.setFromAxisAngle(Y1,l.giro);latas.push(l)})
 const M=new T.Matrix4(),K=V(ESC,ESC,ESC),P=V(),Q=V(),W=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),eu=new T.Euler(),claro=new T.Color(1,1,1),luce=new T.Color(1.34,1.28,1.12)
 for(let i=0;i<91;i++)inst.setColorAt(i,claro)
 const pinta=(l,p=l.p,q=l.q)=>{P.set(0,-H,0).applyQuaternion(q).add(p);inst.setMatrixAt(l.n,M.compose(P,q,l.en==='fuera'?NADA:K));inst.instanceMatrix.needsUpdate=true}
 latas.forEach(l=>pinta(l))
 // El suelo, el pie de la torre y el mueble de al lado son lo que para a las latas.
 let sonido=0,reloj=0;const cuerpos=crearCuerpos({suelo:()=>SUELO,cajas:[{x:CX,y:SUELO+(BASE-SUELO)/2,z:CZ,w:.41,h:(BASE-SUELO)/2,d:.41,a:0},{x:-.889,y:.8,z:-.732,w:3.56,h:.8,d:.49,a:0}],choque:(a,b,v,q)=>{if(v<.7||reloj-sonido<.045)return;sonido=reloj;S.suena('s:lataGolpe',{tono:entre(.78,1.3),vol:min(1,.14+v*.20),en:q})}})
 const cuerpo=(l,duerme)=>{if(!l.b){l.b=cuerpos.bote({m:.8,r:R,h:H,roza:.5,rebota:.24});l.b.l=l}l.b.p.copy(l.p);l.b.q.copy(l.q);l.b.v.set(0,0,0);l.b.w.set(0,0,0);l.b.duerme=!!duerme;l.b.calma=0;return l.b},sinCuerpo=l=>{if(l.b){cuerpos.quitar(l.b);l.b=null}}
 const enPie=c=>c.lata&&c.lata.en==='pila',faltan=()=>casa.filter(c=>!enPie(c)).length,sueltas=()=>latas.filter(l=>l.en==='suelo')
 // ── Temblar ──
 let tem=0,sway=new Muelle(0,11,.10),swayZ=new Muelle(0,9.5,.10),movia=false,tilin=0
 function tiembla(k,x=0,z=0){tem=min(1.3,max(tem,k));sway.v+=x;swayZ.v+=z}
 function meneo(t,dt){
  tem*=exp(-1.9*dt);sway.va(0,dt);swayZ.va(0,dt);const k0=S.prefs.quieto?.3:1,vivo=tem>.012||abs(sway.x)+abs(swayZ.x)>.0012||abs(sway.v)>.01;if(!vivo&&!movia)return
  movia=vivo;for(const c of casa){const l=c.lata;if(!l||l.en!=='pila'||l===saca?.l)continue;const h=(c.k+1)/N,a=vivo?tem*k0*.0055*h:0;Q.set(c.p.x+a*sin(t*43+c.k*1.7+fijo(l.n)*4)+sway.x*.05*h*h,c.p.y+a*.35*abs(sin(t*51+l.n)),c.p.z+a*cos(t*39+c.k*1.3+fijo(l.n,2)*4)+swayZ.x*.05*h*h);q0.setFromEuler(eu.set(swayZ.x*.05*h,l.giro,-sway.x*.05*h));pinta(l,Q,q0)}
  if(tem>.2&&reloj>tilin){tilin=reloj+entre(.07,.16)/tem;S.suena('s:aplaudeLata',{tono:entre(.8,1.5),vol:.10+.32*tem,en:P.set(CX,.9,CZ)})}
 }
 // ── Caerse ──
 let cae=null,rota=0,ultima=-99,grande=false
 function desploma(quien,hx,hz,fuerza=1){
  // Las que siguen en pie pasan a ser cuerpos dormidos: si les cae otra encima, despiertan y se van con ella.
  for(const c of casa)if(enPie(c)&&!quien.has(c.lata))cuerpo(c.lata,true)
  for(const l of quien){const c=l.casa,b=cuerpo(l),dx=l.p.x-CX+(l.p.x-hx)*.6,dz=l.p.z-CZ+(l.p.z-hz)*.6+.02,d=hypot(dx,dz)||1,f=(.30+.11*c.k)*fuerza;b.v.set(dx/d*f+entre(-.25,.25),entre(-.1,.35),dz/d*f+entre(-.25,.25));b.w.set(entre(-5,5),entre(-2,2),entre(-5,5));l.en='cae';c.lata=null;l.casa=null}
  cae={t:0,n:quien.size};ultima=reloj;const n=quien.size;S.suena(n>9?'s:derrumbe':'s:lataGolpe',{vol:min(1,.4+n*.03),tono:n>30?.92:1.05,en:P.set(CX,.7,CZ)});S.golpe(min(1.5,.2+n*.05),(hx-CX)*3);tem=.6
  S.motas(tienda.localToWorld(Q.set(CX,SUELO+.05,CZ+.3)),{n:min(22,6+n),color:['#d9ceb2','#cfc6ae','#eee7d6'],vel:.8,sube:.35,cae:.6,tam:.05,crece:1.4,alfa:.34,dur:.9,ancho:.5})
 }
 // Qué se queda sin apoyo al faltar una: lo decide cuántas de las cuatro de abajo le quedan.
 function sinApoyo(suerte,de){const s=new Set(),i0=de?indice(de.k,de.i,de.j):-1;for(const c of casa){if(!c.k||!enPie(c))continue;const n=c.debajo.filter(d=>enPie(casa[d])&&!s.has(casa[d].lata)).length;if(n<3||n===3&&(random()<suerte||de&&de.k<3&&c.debajo.includes(i0)))s.add(c.lata)}return s}
 function trasCaer(){
  // Ya está todo quieto: las que no se han movido siguen siendo torre; las demás, faena.
  for(const l of latas){if(!l.b)continue;if(l.en==='pila'){if(l.b.p.distanceTo(l.casa.p)<.022&&abs(Q.set(0,1,0).applyQuaternion(l.b.q).y)>.985){l.p.copy(l.casa.p);l.q.setFromAxisAngle(Y1,l.giro);sinCuerpo(l);pinta(l)}else{l.casa.lata=null;l.casa=null;l.en='suelo'}}else if(l.en==='cae')l.en='suelo'}
  cae=null;const n=sueltas().length;if(!n)return;rota=n;grande=n>12;if(grande)memo.torre=min(2,(memo.torre||0)+1);cartel();S.save?.()
 }
 // ── El cartel que ponen después, con tu nombre si hace falta ──
 const cl=lienzo(384,256),palo=new T.Mesh(junta([color(new T.CylinderGeometry(.006,.006,.62,8).translate(0,.31,-.006),'#c9a06a',.2),color(new T.BoxGeometry(.30,.20,.004).translate(0,.56,-.003),'#b98a52',.1)]),S.sitio.mate),carton=new T.Mesh(new T.PlaneGeometry(.30,.20).translate(0,.56,.0005),S.viste(new T.MeshLambertMaterial({map:cl})));grupo.add(palo,carton);grupo.position.set(CX-.372,BASE,CZ+.372);grupo.rotation.set(-.04,.10,.05)
 function cartel(){const n=memo.torre||0;grupo.visible=n>0;if(!n)return;const g=cl.g;g.save();g.fillStyle='#d8ab6e';g.fillRect(0,0,384,256);for(let i=0;i<60;i++){g.fillStyle=i%2?'#c9985a44':'#e6c08855';g.fillRect(0,fijo(i)*256,384,1+fijo(i,2)*3)}g.fillStyle='#fffdf2cc';g.fillRect(150,-6,84,26);const o={tipo:'Mano,cursive',peso:400,ancho:350};if(n>1){texto(g,(aspecto.nombre||'')+':',192,72,64,'#1d2a55',o);texto(g,'la de abajo',192,136,58,'#b3241c',o);texto(g,'¡¡NO!!',192,202,66,'#b3241c',{...o,giro:-.05})}else{texto(g,'Coged la de arriba.',192,92,50,'#1d2a55',o);texto(g,'La de abajo, NO.',192,166,54,'#b3241c',o)}g.restore();cl.needsUpdate=true}
 cartel();document.fonts?.ready.then(cartel)
 // ── Al vuelo hacia su hueco ──
 const aire=[],hueco=()=>casa.filter(c=>!c.lata&&!c.pedido&&c.debajo.every(d=>enPie(casa[d])||casa[d].pedido)).sort((a,b)=>a.k-b.k||a.p.z-b.p.z||a.p.x-b.p.x)[0]
 function devuelve(l,T=.42){const c=hueco();if(!c)return false;sinCuerpo(l);c.pedido=true;l.en='aire';aire.push({l,c,t:0,T,p0:l.p.clone(),q0:l.q.clone()});return true}
 function vuela(dt){
  for(const o of aire){o.t+=dt;const k=sat(o.t/o.T),{l,c}=o,a=suave(k);l.p.lerpVectors(o.p0,c.p,a);l.p.y+=(.16+.18*o.p0.distanceTo(c.p))*sin(PI*k);q1.setFromAxisAngle(Y1,l.giro+(1-a)*3);l.q.slerpQuaternions(o.q0,q1,suave(k*1.25));if(k>=1){l.en='pila';l.casa=c;c.lata=l;c.pedido=false;l.p.copy(c.p);l.q.setFromAxisAngle(Y1,l.giro);o.fin=1;tem=max(tem,.10);S.suena('s:apila',{tono:.84+.075*c.k,vol:.75,en:c.p})}pinta(l)}
  for(let i=aire.length;i--;)if(aire[i].fin)aire.splice(i,1)
  if(!aire.length&&rota&&!sueltas().length&&!cae&&!latas.some(l=>l.en==='brazos'||l.en==='aire'||l.en==='mano'))terminada()
 }
 let ayudado=0
 function terminada(){
  // Si alguna está en tu cesta, Pili saca otra de la caja.
  rota=0;for(const l of latas)if(l.en==='fuera'&&hueco()){l.p.set(CX+.5,.5,CZ+.5);devuelve(l,.5)}
  if(grande){grande=false;S.suena('ding',{vol:.6});if(ayudado>3){S.alguien(elige(['Contigo sí que da gusto.','Mira, mejor que antes.']),S.gente.pili);if(dentro)S.grito('¡Torre!','mio'),setTimeout(()=>dentro&&S.grito(''),1100)}}ayudado=0
 }
 // ── Pili: viene, suspira, y lata a lata la vuelve a montar ──
 const pili=S.gente.pili,PUESTO=[CX+.88,CZ+.16];let faena=null
 // Que no atraviese la torre: si el camino pasa por en medio, da un rodeo.
 function camino(x,z){const ax=pili.x,az=pili.z,dx=x-ax,dz=z-az,l=hypot(dx,dz)||1,u=lim(((CX-ax)*dx+(CZ-az)*dz)/(l*l),0,1),qx=ax+dx*u-CX,qz=az+dz*u-CZ,d=hypot(qx,qz);if(d<.66){const nx=d>.02?qx/d:-dz/l,nz=d>.02?qz/d:dx/l;return [[CX+nx*.88,CZ+nz*.88],[x,z]]}return [[x,z]]}
 // Hecha otra vez, y contigo delante, Pili no se fía: se queda a un lado, en jarras, vigilando.
 const VIGILA=()=>S.ancho?[CX+.30,CZ-1.05]:[CX+.82,CZ-.62],jarras=()=>({mano:s=>({k:1,x:s*.150,y:.60,z:.035,rx:-.35,ry:s*.5,rz:s*.95,fuera:.95,alza:-.10,frente:-.42,fuerza:.6,forma:'puño'})})
 function llama(){const ya=faena?.f==='vigila';if(faena&&!ya)return;faena={f:'oye',t:ya?1.7:0,carga:[],megafono:ya,ya};if(ya){pili.mira=null;S.gente.di(pili,elige(['¡Pero si te estaba MIRANDO!','¡Delante de mis narices!','No. No, no, no, no…']),S.dice)}}
 function aCasa(){pili.encargo=null;pili.mira=null;pili.ruta=[[2.30,.42],[pili.x0,pili.z0]];pili.rumbo=pili.ry0;pili.prisa=1.15;pili.llega=()=>{pili.libre=false};faena=null}
 const enBrazos=(i,o)=>{const a=pili.ry,s=(i%2?1:-1)*.062,y=1.0+floor(i/2)*2*H,z=.31;return o.set(pili.x+cos(a)*s+sin(a)*z,SUELO+y,pili.z-sin(a)*s+cos(a)*z)}
 const carga=f=>({inclina:-.05,mano:s=>({k:1,x:s*.085,y:.90,z:.31,rx:-PI/2,ry:0,rz:s*.2,fuerza:.8,forma:'cuenco'})})
 function trabaja(dt){
  const F=faena;if(!F)return;dt*=dentro?1.25:1.5;F.t+=dt
  const pasa=(f)=>{F.f=f;F.t=0}
  if(F.f==='oye'){
   if(cae){F.t=min(F.t,.8);return}
   if(!F.megafono&&F.t>1.0){F.megafono=true;S.suena('s:dindon');const n=memo.torre||0;mega(!grande?'Atención: latas sueltas en el pasillo dos.':n>1?elige(['¿Otra vez? Pili… ya sabes.','Señores clientes: la de abajo, no.']):'Pili, a la torre. A lo que queda de la torre.')}
   if(F.t>3.0){pili.libre=true;pili.prisa=2.3;pili.encargo=null;pili.ruta=F.ya?[[...PUESTO]]:[[2.30,.42],[...PUESTO]];pili.rumbo=PI;pasa('viene')}return}
  if(F.f==='viene'){if(!pili.ruta.length){pasa('mira');pili.mira=P0.set(CX,.5,CZ);S.gente.di(pili,grande?elige(['Ay, mi torre… Noventa y una latas.','Toda la mañana. TODA la mañana.','Yo no pregunto. Yo recojo.']):'Nada, mujer, si son cuatro.',S.dice);pili.encargo=jarras()}return}
  if(F.f==='mira'){if(F.t>1.7){pili.mira=null;pasa('busca')}return}
  if(F.f==='busca'){
   const l=sueltas().filter(l=>!l.b||l.b.duerme).sort((a,b)=>hypot(a.p.x-pili.x,a.p.z-pili.z)-hypot(b.p.x-pili.x,b.p.z-pili.z))[0],d=l?hypot(l.p.x-pili.x,l.p.z-pili.z):99
   if(!l||F.carga.length>=8||F.carga.length&&d>1.5){if(!F.carga.length){if(cae||aire.length||saca)return;pasa('acaba');return}pili.ruta=camino(...PUESTO);pili.rumbo=atan2(CX-PUESTO[0],CZ-PUESTO[1]);pasa('vuelve');return}
   F.l=l;l.reservada=true;if(d>.52){const a=atan2(pili.x-l.p.x,pili.z-l.p.z);let x=l.p.x+.40*sin(a),z=l.p.z+.40*cos(a);/* Sin ponerse delante de la cámara. */if(dentro&&l.p.z>CZ+.45){x=l.p.x+(l.p.x<CX?-.32:.32);z=l.p.z-.24}const h=hypot(x-CX,z-CZ);if(h<.80){x=CX+(x-CX)/h*.84;z=CZ+(z-CZ)/h*.84}if(x<2.95&&z<-.02)z=.02;pili.ruta=camino(x,z)}pili.rumbo=null;pasa('va');return}
  if(F.f==='va'){pili.encargo=F.carga.length?carga():null;if(F.l.en!=='suelo'){pasa('busca');return}if(!pili.ruta.length){pili.rumbo=atan2(F.l.p.x-pili.x,F.l.p.z-pili.z);pasa('coge')}return}
  if(F.f==='coge'){
   const l=F.l,k=suave(F.t/.20)*(1-suave((F.t-.30)/.20));if(l.en!=='suelo'&&l.en!=='brazos'){pasa('busca');return}
   const dx=l.p.x-pili.x,dz=l.p.z-pili.z,ca=cos(pili.ry),sa=sin(pili.ry),u=dx*ca-dz*sa,w=dx*sa+dz*ca;pili.encargo={agacha:.95*k,inclina:.62*k,mano:s=>s<0||!F.carga.length?{k:1,x:mez(s*.085,u*(s<0?1:.4),k),y:mez(.90,.10,k),z:mez(.31,w,k),rx:-PI/2+.3*k,ry:0,rz:0,fuerza:.9,forma:k>.5?'vaso':'cuenco'}:{k:1,x:.085,y:.90-.35*k,z:.31,rx:-PI/2,ry:0,rz:.2,fuerza:.8,forma:'cuenco'}}
   if(F.t>.24&&l.en==='suelo'){sinCuerpo(l);l.en='brazos';F.carga.push(l);S.suena('s:aplaudeLata',{tono:entre(.9,1.2),vol:.4,en:l.p})}if(F.t>.46){pili.encargo=carga();pasa('busca')}return}
  if(F.f==='vuelve'){if(!pili.ruta.length&&F.t>.15)pasa('pon');return}
  if(F.f==='pon'){const c=hueco();if(c){P.copy(c.p);const dx=P.x-pili.x,dz=P.z-pili.z,ca=cos(pili.ry),sa=sin(pili.ry),k=sin(PI*sat((F.t%.26)/.26));pili.encargo={inclina:.18,mano:s=>({k:1,x:mez(s*.085,(dx*ca-dz*sa)*.6+s*.05,k),y:mez(.90,P.y-SUELO,k*.8),z:mez(.31,min(.48,dx*sa+dz*ca),k),rx:-PI/2,ry:0,rz:s*.2,fuerza:.8,forma:'vaso'})}}
   if(F.t>.26||F.t<dt*1.5){if(F.t>.26)F.t-=.26;const l=F.carga.pop();if(l){enBrazos(F.carga.length,l.p);devuelve(l,.34)}else{pili.encargo=null;pasa('busca')}}return}
  if(F.f==='acaba'){if(F.t<dt*1.5&&!ayudado)S.gente.di(pili,elige(['Hala. Y la próxima, la de arriba.','Como nueva. Ni respiréis.','Noventa y una. Las he contado.']),S.dice);if(F.t>1.6){if(!dentro)return aCasa();{const [x,z]=VIGILA();pili.ruta=camino(x,z);pili.rumbo=atan2(CX+.12-x,CZ+1.4-z)}F.habla=entre(5,9);pasa('vigila')}return}
  if(F.f==='vigila'){if(!dentro)return aCasa();if(rota&&!cae&&!aire.length&&!saca&&sueltas().length){pili.encargo=null;pili.mira=null;pasa('busca');return}if(!pili.ruta.length){pili.encargo||=jarras();pili.mira=tienda.worldToLocal(P0.copy(S.camera.position));if((F.habla-=dt)<0&&!saca&&!espera){F.habla=entre(12,20);S.gente.di(pili,elige(['Te estoy viendo.','La de arriba, corazón. La de arriba.','Yo aquí. Tranquila. Mirando.','Ni la mires, que se cae.']),S.dice)}}}
 }
 const P0=V(),boca={p:V(),eyes:0,i:'megaSuper'}
 function mega(s){S.mundo(CX,2.02,CZ-.9,boca.p);S.dice(boca,s,{dur:2.4,voz:false,clase:'mega'});const m=S.vivo?.()?.M;for(let i=0;i<2;i++)m?.sonar?.('megavoz',{delay:1.15+i,fuerza:.55,tono:1.04+.06*i})}
 // Lo demás del súper se entera.
 function revuelo(n){const G=S.gente;setTimeout(()=>G.di(G.quim,elige(['¡Halaaa! ¡Otra, otra!','¡Cómo ha molado!','¡Yo quiero, yo quiero!']),S.dice),700);if(n>12)setTimeout(()=>{const p=elige([G.abuela,G.montse]);G.di(p,p===G.abuela?elige(['Yo no he sido.','En mis tiempos las clavaban.']):elige(['¡Ay, mis tomates!','¿Se ha hecho daño alguien? ¿No? Bien.']),S.dice)},1500)}
 // ── Todo lo que pasa con ella aunque no la estés tocando ──
 let vx=0,vz=0,ax=null,az=0,golpeT=-9,paso=0
 function vive(t,dt,u){
  reloj+=dt;const d=u?max(abs(u.x-CX),abs(u.z-CZ)):99
  if(!u&&d>40&&(rota||faena)&&reloj-ultima>4&&!dentro)return arregla()
  if(u){
   if(ax!=null&&dt>0){vx=(u.x-ax)/dt;vz=(u.z-az)/dt}ax=u.x;az=u.z;const v=min(9,hypot(vx,vz))
   if(v<9&&!dentro){
    // Al pasar pegado, tintinea; si vienes corriendo y te la comes, vuelan las de arriba.
    if(d<.95&&v>.5&&faltan()<60){tiembla(.10+.30*(1-sat((d-.55)/.40))*min(1,v/2.4),vx*dt*.5,vz*dt*.5)}
    const hacia0=-(vx*(u.x-CX)+vz*(u.z-CZ))/(hypot(u.x-CX,u.z-CZ)||1);if(d<.70&&hacia0>1.9&&reloj-golpeT>1.1){golpeT=reloj;tiembla(1.1,vx*.5,vz*.5);S.suena('s:lataGolpe',{tono:.7});choca(vx/v,vz/v)}
    // Y las del suelo, a patadas.
    if(v>.5)for(const l of latas)if(l.en==='suelo'&&l.b){const x=l.p.x-u.x,z=l.p.z-u.z,q=hypot(x,z);if(q<.27&&reloj-(l.pata||0)>.3){l.pata=reloj;const k=min(2.6,.7+v*.55);cuerpos.despierta(l.b);l.b.v.set(x/q*k+vx*.3,.35+.2*random(),z/q*k+vz*.3);l.b.w.set(entre(-9,9),0,entre(-9,9));S.suena('s:lataRueda',{tono:entre(.9,1.2),vol:.7,en:l.p})}}
   }
  }
  if(cuerpos.lista.length&&!cuerpos.quietos){cuerpos.paso(min(dt,1/30));for(const b of cuerpos.lista)if(!b.duerme||b.pintar){const l=b.l;b.pintar=!b.duerme;if(l.en==='suelo'||l.en==='cae'||l.en==='pila'){l.p.copy(b.p);l.q.copy(b.q);pinta(l)}}}
  // La que se queda en el aire, porque se le han ido las de abajo, también cae.
  if(cae&&(cae.mira=(cae.mira||0)-dt)<0){cae.mira=.07;for(const c of casa){const b=c.k&&enPie(c)&&c.lata.b;if(!b||!b.duerme)continue;let n=0;for(const d of c.debajo){const l=casa[d].lata;if(l&&l.en==='pila'&&(!l.b||l.b.p.distanceToSquared(casa[d].p)<.0012))n++}if(n<3){cuerpos.despierta(b);b.v.set(entre(-.12,.12),0,entre(-.12,.12));b.w.set(entre(-1,1),0,entre(-1,1))}}}
  if(cae){cae.t+=dt;/* A los tres segundos ya se sabe el destrozo; alguna sigue rodando por su cuenta. */if(cae.t>.5&&cuerpos.quietos||cae.t>3){trasCaer();const s=sinApoyo(0);if(s.size)desploma(s,CX,CZ,.3);else if(rota){revuelo(rota);llama()}}}
  meneo(t,dt);vuela(dt);trabaja(dt);for(const [i,l] of (faena?.carga||[]).entries())if(l.en==='brazos'){enBrazos(i,Q);l.p.lerp(Q,1-exp(-16*dt));q0.setFromAxisAngle(Y1,pili.ry+l.giro);l.q.slerp(q0,1-exp(-14*dt));pinta(l)}
 }
 function choca(x,z){const s=new Set(),n=random()<.35?3:4;for(const c of casa)if(c.k>=n&&enPie(c))s.add(c.lata);if(s.size){desploma(s,CX-x*.4,CZ-z*.4,1.2);for(const l of s){l.b.v.x+=x*1.1;l.b.v.z+=z*1.1}}}
 // Si te vas del súper, cuando vuelvas ya está hecha.
 function arregla(){for(const l of latas)sinCuerpo(l);aire.length=0;faena=null;cae=null;rota=0;grande=false;casa.forEach((c,i)=>{const l=latas[i];c.lata=l;c.pedido=false;l.casa=c;l.en='pila';l.reservada=false;l.p.copy(c.p);l.q.setFromAxisAngle(Y1,l.giro);pinta(l)});if(S.datos().cesta.includes(LATA)){const l=casa.at(-1).lata;l.en='fuera';casa.at(-1).lata=null;pinta(l)}pili.encargo=null;pili.libre=false;pili.ruta=[];pili.x=pili.x0;pili.z=pili.z0;pili.rumbo=null;pili.mira=null;cartel()}
 // ── De cerca: elegir una, y tirar ──
 let dentro=false,sel=null,saca=null,vuelo=null,t=0,pose='',mantiene=false,manoLibre=0,recoge=null
 const delante=()=>casa.filter(c=>enPie(c)&&(c.j===c.n-1||!enPie(casa[indice(c.k,c.i,c.j+1)])))
 function elegida(){if(sel&&enPie(sel))return sel;return casa.filter(enPie).at(-1)||null}
 let apuntado=-9;function apunta(c){if(c===sel)return;apuntado=t;if(sel?.lata)inst.setColorAt(sel.lata.n,claro);sel=c;if(c?.lata){inst.setColorAt(c.lata.n,luce);if(t>.4)S.suena('s:gira',{tono:1.1+.05*c.k,vol:.5})}inst.instanceColor.needsUpdate=true}
 function empezar(){
  dentro=true;t=0;teclaEn=null;saca=null;vuelo=null;recoge=null;mantiene=false;apunta(null);apunta(casa.filter(enPie).at(-1)||null);apuntado=-9
  const [o]=S.etiquetas([{id:LATA}]);o.b.dataset.lata='';o.b.innerHTML=`<span><b>${articulos[LATA].nombre}</b><em>${dinero(articulos[LATA].precio)}</em></span>`;o.b.onclick=()=>coger(casa.filter(enPie).at(-1));etiq=o.b;pone()
 }
 let etiq=null,teclaEn=null
 function pone(){const {ui}=S,d=S.datos(),en=d.cesta.includes(LATA);ui.titulo.textContent='La torre';ui.sumaTienda.innerHTML=`<small>${d.cesta.length}/6</small>${dinero(d.cesta.reduce((s,i)=>s+articulos[i].precio,0))}`;etiq?.setAttribute('aria-pressed',en);const q=sueltas().length>0;S.boton(q?'usar':'cesta',q?'Ayudar':'Coger');S.nota(null);pose=q?'q':''}
 function coger(c){
  if(!c||saca||S.desde<.25||cae&&cae.t<.6)return;apunta(c);const l=c.lata;saca={l,c,t:0,k:0,auto:!mantiene};S.suena('s:lata',{vol:.5,tono:1.1})
 }
 function fuera(){
  const {l,c}=saca;c.lata=null;l.casa=null;l.en='mano';S.suena('s:lata');S.golpe(.3);apunta(null)
  const d=S.datos();if(!d.cesta.includes(LATA)&&d.cesta.length<6){d.cesta.push(LATA);S.save();S.refrescar();vuelo={t:0,p0:null};pone();l.en='fuera';pinta(l)}else saca.suelta=true
  const s=sinApoyo(c.k<3?.82:.45,c);if(!s.size&&faena?.f==='vigila'){faena.habla=entre(9,15);S.gente.di(pili,elige(['Esa sí. ¿Ves qué fácil?','Así, así. Muy bien.']),S.dice)}if(s.size){tiembla(.85,(CX-c.p.x)*5,1.2);espera={t:0,s,c,T:S.prefs.quieto?.25:.62}}
 }
 let espera=null
 function ayudar(){
  if(recoge||S.desde<.25)return;const l=sueltas().filter(l=>!l.b||l.b.v.lengthSq()<2).sort((a,b)=>a.p.distanceToSquared(P1)-b.p.distanceToSquared(P1))[0];if(!l||!hueco())return;recoge={l,t:0,p0:l.p.clone()};l.reservada=true;if(l.b){l.b.duerme=true}ayudado++
 }
 const P1=V(CX,SUELO,CZ+1.0)
 function principal(){sueltas().length&&!cae?ayudar():coger(elegida())}
 const fina=molde.geometry,lejana=ligera(fina,5)
 return {
  deLejos(d){inst.geometry=d>2.4&&!cae&&!cuerpos.lista.length?lejana:fina},
  get pie(){return casa.filter(enPie).length},get sueltas(){return sueltas().length},get faena(){return faena?.f||''},latas,casa,vive,arregla,desploma,sinApoyo,conCesta:true,cercaCesta:.72,get cestaFuera(){return S.ancho?1.5:0},vuela:id=>id===LATA&&!!vuelo,
  empieza:empezar,
  acaba(){if(!dentro)return;dentro=false;apunta(null);if(saca){const l=saca.l;if(l.en==='pila'){l.p.copy(saca.c.p);pinta(l)}else if(l.en==='mano'){l.en='suelo';cuerpo(l).v.set(0,0,.5)}saca=null}if(recoge){const l=recoge.l;if(l.en==='mano'){l.en='suelo';cuerpo(l)}recoge=null}if(vuelo)vuelo=null;etiq=null
   // Lo que estaba a punto de caerse, se cae igual.
   if(espera){const q=espera;espera=null;desploma(q.s,q.c.p.x,q.c.p.z)}},
  // El botón coge siempre la de arriba, que no tiene peligro; con teclas, la que esté señalada.
  principal(){sueltas().length&&!cae?ayudar():coger(casa.filter(enPie).at(-1))},
  teclea(c){
   if(c==='Space'||c==='Enter'||c==='KeyE'){if(!saca)principal();return true}
   const mv={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1]}[c];if(!mv)return
   const a=elegida();if(!a)return true;let m=null,q=9;for(const o of delante()){if(o===a)continue;const x=o.p.x-a.p.x,y=(o.p.y-a.p.y),l=hypot(x,y);if((x*mv[0]+y*mv[1])/l<.70)continue;if(l<q){q=l;m=o}}if(m){apunta(m);const r=S.esc.raton;teclaEn=[r.x,r.y]}return true},
  // Con el dedo o el ratón: la que tocas, y se tira de ella hacia ti.
  pulsa(r){if(S.desde<.25)return;const c=masCerca(r);if(c){coger(c)}else if(sueltas().length)ayudar()},
  avanza(dt){t+=dt},
  vista(v){
   const an=S.ancho,f=faena?.f,roto=(cae||espera&&espera.t>espera.T-.1||sueltas().length>0||f==='acaba'||f==='pon'||f==='vigila'&&pili.ruta.length),con=roto&&f&&f!=='oye'?1:0;if(roto){v.ojo.set(CX+(an?0:.10),an?1.86:1.60,CZ+(an?2.35:2.05));v.mira.set(CX+.06*con,(an?.46:.52)+.15*con,CZ+.30);v.fov=(an?66:56)+4*con;v.T=con?.8:.45}else{v.ojo.set(CX+(an?0:.12),1.34,CZ+(an?1.42:1.16));/* Con Pili al lado se abre un poco: que se le vea la cara. */const pv=faena?.f==='vigila'&&!pili.ruta.length;v.mira.set(CX+(pv?an?.04:.10:an?0:-.04),pv?.97:.80,CZ+.1);v.fov=(an?63:57)+(pv?5:0);v.T=pv?.9:.5;if(pv){v.plano='torreVigila';return}}v.plano=roto?con?'torrePili':'torreCae':'torre'},
  coloca(dt){
   const {D}=S.manos,cam=S.camera.matrixWorld.elements,d=S.datos(),roto=sueltas().length>0?'q':'';if(roto!==pose&&!cae)pone()
   const r=S.esc.raton;if(teclaEn&&hypot(r.x-teclaEn[0],r.y-teclaEn[1])>.012)teclaEn=null;/* El ratón quieto no le quita la elección a las flechas. */if(!teclaEn&&r.visto&&!r.tactil&&!saca&&!cae&&t>.35){const c=masCerca(r);if(c)apunta(c)}
   if(espera){espera.t+=dt;tiembla(.7+.5*espera.t);if(espera.t>espera.T){const q=espera;espera=null;desploma(new Set([...q.s].filter(l=>l.en==='pila')),q.c.p.x,q.c.p.z)}}
   const lleva=(p,k=1,ya,cuerpo=1)=>{tienda.localToWorld(W.copy(p));W.y-=H;S.manoEn(LATA,W,k,ya,1,cuerpo)}
   if(saca){
    // Sale tirando: primero no quiere, luego viene de golpe. La torre entera lo nota.
    const o=saca,{l,c}=o;o.t+=dt
    if(l.en==='pila'){const k=sat((o.t-.10)/.36);Q.copy(c.p);Q.z+=.17*k**2.2;Q.x+=.004*sin(o.t*70)*k;l.p.copy(Q);q0.setFromAxisAngle(Y1,l.giro);pinta(l,Q,q0);tiembla(.12+.55*k*(1-c.k/N));lleva(Q,.4+.6*sat(o.t/.14),o.t>.12);if(k>=1)fuera()}
    else if(o.suelta){// No cabe en la cesta: la miras y se te cae.
     o.s=(o.s||0)+dt;P.set(.10,-.12,-.55).applyMatrix4(S.camera.matrixWorld);tienda.worldToLocal(P);const k=suave(o.s/.35);Q.copy(c.p);Q.z+=.17;Q.lerp(P,k);l.p.copy(Q);q0.setFromAxisAngle(Y1,l.giro);l.q.copy(q0);pinta(l);lleva(Q,1,true,1-k);if(o.s>.62){l.en='suelo';const b=cuerpo(l);b.v.set(entre(-.3,.3),.3,entre(.1,.5));b.w.set(entre(-6,6),0,entre(-6,6));D.agarra('ancha',.1);saca=null;if(!rota)rota=1;if(!cae&&!espera)llama()}}
    else saca=null
   }
   if(vuelo){// A la cesta, por delante de los ojos.
    const v=vuelo,m=genero[LATA],j=d.cesta.indexOf(LATA);if(!v.p0){v.p0=V();const l=latas.find(l=>l.en==='fuera')||latas[0];tienda.localToWorld(v.p0.copy(l.p));v.p0.y-=H;v.q0=tienda.getWorldQuaternion(new T.Quaternion()).multiply(l.q)}
    v.t+=dt*(S.prefs.quieto?1.6:1);if(m.parent!==S.scene)S.scene.add(m);m.visible=true;S.cestaEn(max(0,j),P);Q.copy(P).setY(P.y+.40*S.cestaK);const a=suave(v.t/.40),ca=sat((v.t-.42)/.16);W.lerpVectors(v.p0,Q,.5);W.y+=.12;W.x+=cam[8]*.14;W.z+=cam[10]*.14
    if(v.t<.42){m.position.set(0,0,0).addScaledVector(v.p0,(1-a)**2).addScaledVector(W,2*a*(1-a)).addScaledVector(Q,a*a)}else m.position.lerpVectors(Q,P,ca*ca)
    const e=mez(ESC,.92*m.userData.caben*S.cestaK,suave((v.t-.12)/.30));m.scale.setScalar(e);S.giroCesta(max(0,j),q0);m.quaternion.slerpQuaternions(v.q0,q0,a);if(v.t<.42)S.manoEn(LATA,W.copy(m.position),1,true,e/ESC,1-suave((v.t-.08)/.22));if(v.t>=.56&&!v.sono){v.sono=1;S.cae(LATA);S.pesa(j,.5)}if(v.t>.60)vuelo=null
   }
   if(recoge){// Del suelo a su hueco, pasando por tu mano.
    const o=recoge,{l}=o;o.t+=dt*(S.prefs.quieto?1.5:1);P.set(.09,-.17,-.62).applyMatrix4(S.camera.matrixWorld);tienda.worldToLocal(P)
    if(l.en==='pila'||l.en==='brazos'){recoge=null}
    else if(o.t<.13){lleva(l.p,.3+3*o.t,false)}else{if(l.en==='suelo'){sinCuerpo(l);l.en='mano';o.q0=l.q.clone();S.suena('s:lata',{vol:.6,tono:1.1})}const k=suave((o.t-.13)/.20);l.p.lerpVectors(o.p0,P,k);l.q.slerpQuaternions(o.q0,q0.setFromAxisAngle(Y1,l.giro),k);pinta(l);lleva(l.p,1,true,1-k);if(o.t>.33){devuelve(l,.30);S.manos.empuja(D,-.2,1.2,-1.6);recoge=null;pone()}}
   }
   if(!saca&&!vuelo&&!recoge){const c=sel;if(c&&enPie(c)&&!cae&&!sueltas().length&&t-apuntado<1.4){Q.copy(c.p);tienda.localToWorld(Q);S.manos.lleva(D,P.set(Q.x+cam[0]*.17+cam[8]*.15-cam[4]*.13,Q.y+cam[1]*.17+cam[9]*.15-cam[5]*.13,Q.z+cam[2]*.17+cam[10]*.15-cam[6]*.13),.34,.42,-.08,PEGADA);D.agarra('ancha',.4)}else S.reposaMano()}
  },
  rotula(){if(!etiq)return;const an=S.ancho;tienda.localToWorld(P.set(CX,BASE+2*H*N+(casa.at(-1).lata?(an?.225:.115):(an?.13:.02)),CZ));const p=S.px(P);P.project(S.camera);const w=min(230,max(150,.40*p));etiq.style.width=w.toFixed(0)+'px';const q=S.huecos.libra((P.x+1)/2*innerWidth-w/2,(1-P.y)/2*innerHeight,w,an?64:48);etiq.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;etiq.hidden=!!(cae||espera||sueltas().length)}
 }
 function masCerca(r){let m=null,q=1e9;for(const c of delante()){const d=S.dista(r,P2.copy(c.p));if(d<q){q=d;m=c}}return m&&q<S.px(tienda.localToWorld(P2.copy(m.p)))*.085?m:null}
}
const Y1=new T.Vector3(0,1,0),NADA=new T.Vector3(1e-5,1e-5,1e-5),P2=V()
