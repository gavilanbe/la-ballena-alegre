// Los bichos sueltos por el camping: dónde vive cada uno, qué hace a su aire y cómo reacciona
// cuando alguien se acerca. Solo existen los que quedan cerca. Un sitio nuevo es una línea en SITIOS.
import * as T from 'three'
import {sombraBlanda} from './util.js'
import {HACER,gorrion,sv,mz,lim} from './especies.js'
import {coast} from '../../fisica.js'
import {crearSaltos} from './saltamontes.js'
import {hierbaEn} from '../../prado.js'
const {sin,cos,min,max,abs,PI,exp,hypot,atan2,random,sqrt,pow}=Math,TAU=2*PI,vuelta=a=>atan2(sin(a),cos(a)),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),entre=(a,b)=>a+(b-a)*random()
const HAZ={...HACER,gorrion}
// [x, z, …]. En la orilla la z la pone el mar.
export const SITIOS={
 lagartija:[[223.4,373.4],[247.2,214.6],[385.6,470.2],[243.6,357.4],[190.6,163.4],[241.6,257.6]],
 ardilla:[[222,221],[262,262],[186,172],[352,384],[556,330],[231,398]],
 abubilla:[[262,274],[206,226],[352,503],[562,252],[300,300],[332,404]],
 cotorra:[[238,404],[302,407],[395,466],[574,322]],
 gaviota:[[372,0,7],[410,0,9],[330,0,6],[455,0,8],[181,0,6]],
 cangrejo:[[384,0,1.7],[352,0,1.6],[424,0,1.7],[300,0,1.6]],
 erizo:[[238.4,259.6],[249.6,300],[224.5,391],[332,398],[214,223]],
 mariposa:[[231,391.6],[171,181],[214,217.4],[300,404],[246,262],[590,322]],
 libelula:[[262,419],[242.4,254.4],[308,428]],
 caracol:[[245.6,366.4],[243.6,255.6],[240.6,405.6],[206.6,218.2]],
 rana:[[243.4,410.6],[242.8,256.4],[281,411.4]],
 murcielago:[[224,386],[242,219],[241.6,258],[300,406],[386,468],[566,322]],
 urraca:[[252.6,268.4]],
 gorrion:[[238,398],[226,383],[243,222],[580,322],[262,403],[228,374.3]],
 // Los demás van saliendo por toda la hierba (saltamontes.js).
 saltamontes:[[372,431],[470,430.5],[430,371.5],[560,433]]
}
export const TARDE={erizo:1,rana:1,murcielago:1},DIA={mariposa:1,libelula:1,gorrion:1,lagartija:1,saltamontes:1}
const GRUPO={saltamontes:2,cotorra:2,gorrion:5,mariposa:3,gaviota:2,murcielago:3,cangrejo:2}
export const NOCHE=TARDE
// Cómo vuela cada ave: velocidad, aleteos por segundo, a cuánto se asusta y si planea.
const AVES={gaviota:{v:5.4,f:2.7,susto:3.1,paso:.26,anda:.42,arco:3.4,planea:1,giro:9},abubilla:{v:4.6,f:5.2,susto:3.4,paso:.16,anda:.34,arco:1.9,ondula:1,giro:8},cotorra:{v:6.2,f:8.5,susto:3.3,paso:.12,anda:.20,arco:3.6,giro:7},urraca:{v:6.1,f:5.6,susto:2.9,paso:.17,anda:.66,arco:2.6,planea:1,giro:9},gorrion:{v:5.6,f:12.5,susto:2.7,paso:.11,anda:.55,arco:2.1,giro:6,salta:1}}
const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),m1=new T.Matrix4(),ex=new T.Vector3(),ey=new T.Vector3(),ez=new T.Vector3(),caja=new T.Vector3()

export function crearFauna(K,M){
 const vivos=[],zonas=[];let revisa=0,quieta=0,ejes=null
 for(const [tipo,L] of Object.entries(SITIOS))L.forEach((q,i)=>{const orilla=!q[1];zonas.push({tipo,i,x:q[0],z:orilla?coast(q[0])-(q[2]||4):q[1],orilla,hay:0,luego:0})})
 // ── Troncos: por dónde sube una ardilla ──
 // De cada modelo de pino se mide una vez por dónde va el tronco y cómo es de gordo.
 function troncos(){
  if(ejes)return ejes;ejes=[];const v=new T.Vector3(),medidas=new Map()
  const mide=forma=>{let E=medidas.get(forma);if(E)return E;E=[];const P=forma.attributes.position;for(let h=0;h<=12;h++){const y=.15+h*.34;let x=0,z=0,n=0;const L=[];for(let i=0;i<P.count;i++)if(abs(P.getY(i)-y)<.24){L.push(i);x+=P.getX(i);z+=P.getZ(i);n++}if(!n){E.push(E.at(-1)||[0,0,.2]);continue}x/=n;z/=n;let r=0;for(const i of L)r+=hypot(P.getX(i)-x,P.getZ(i)-z);E.push([x,z,r/n])}medidas.set(forma,E);return E}
  for(const {forma,matrices,n} of K.scene.userData.pinos||[])for(let i=0;i<n;i++){const m=new T.Matrix4().fromArray(matrices,i*16),e=m.elements;if(hypot(e[0],e[1],e[2])>.05)ejes.push({x:e[12],y:e[13],z:e[14],m,E:mide(forma),k:hypot(e[0],e[2]),ky:hypot(e[4],e[5],e[6])})}
  return ejes}
 // El punto del eje a una altura del suelo, y su radio.
 function eje(t,h,out){const s=lim((h/t.ky-.15)/.34,0,11.99),i=s|0,f=s-i,a=t.E[i],b=t.E[i+1];v1.set(mz(a[0],b[0],f),h/t.ky,mz(a[1],b[1],f)).applyMatrix4(t.m);out.x=v1.x;out.z=v1.z;out.y=v1.y;out.r=mz(a[2],b[2],f)*t.k;return out}
 const cercano=(x,z)=>{let q=null,d0=1e9;for(const t of troncos()){const d=hypot(t.x-x,t.z-z);if(d<d0){d0=d;q=t}}return q}

 // ── Uno nuevo ──
 const sombra=sombraBlanda
 const almacen={}
 function nace(zona,n){
  const {tipo}=zona,b=(almacen[tipo]||=[]).pop()||(()=>{const h=HAZ[tipo](tipo==='mariposa'?(zona.i+n)%4:n),root=new T.Group();root.add(h.carne.malla);root.name='Bicho '+tipo;return {tipo,h,root,sm:sombra(h.talla*(tipo==='gaviota'?.55:tipo==='ardilla'?.42:.72))}})()
  Object.assign(b,{zona,n,p:new T.Vector3(),g:random()*TAU,y:0,est:'nuevo',te:0,t0:random()*50,s:{t:0,paso:random(),v:0,vuela:0,parpa:0},pide:null,inc:0,lad:0,ciega:entre(1,4),sigue:entre(1,4),vida:0,trepa:0});b.root.rotation.set(0,b.g,0);b.root.quaternion.setFromAxisAngle(ey.set(0,1,0),b.g)
  let x=zona.x,z=zona.z;for(let i=0;i<14;i++){const r=(n||i)?entre(.4,1.2+i*.25)*(GRUPO[tipo]?1.7:1):0,a=random()*TAU,X=zona.x+sin(a)*r,Z=zona.z+cos(a)*r;v1.set(X,0,Z);if(!M.choca(v1,M.suelo(X,Z)+.12,.16)){x=X;z=Z;break}}
  b.p.set(x,M.suelo(x,z),z);NACE[tipo]?.(b);VIVE[tipo](b,1e-4,mide(b));coloca(b);K.scene.add(b.root,b.sm);vivos.push(b);zona.hay++;return b}
 function muere(b){K.scene.remove(b.root,b.sm);vivos.splice(vivos.indexOf(b),1);b.zona.hay--;almacen[b.tipo].push(b)}
 function coloca(b){b.root.position.set(b.p.x,b.p.y+b.y,b.p.z);if(!b.trepa){q1.setFromEuler(eu.set(b.inc,b.g,b.lad,'YXZ'));b.root.quaternion.copy(q1)}const h=b.y;b.sm.visible=b.root.visible&&h<4&&b.trepa<.5;b.sm.position.set(b.p.x,M.suelo(b.p.x,b.p.z)+.012,b.p.z);b.sm.rotation.y=b.g;const k=b.k0||=b.sm.scale.x,q=k*(1+h*.5)*max(.05,1-h/4.2);b.sm.scale.set(q*.8,1,q*1.25)}
 const eu=new T.Euler()
 function mide(b){const d=hypot(K.p.x-b.p.x,K.p.z-b.p.z),vp=K.modo?0:K.motion.speed||0;return {d,vp,dir:vuelta(atan2(K.p.x-b.p.x,K.p.z-b.p.z)-b.g),
  // Correr asusta desde más lejos; ir despacio deja acercarse; quien se queda quieto deja de contar.
  susto:r=>d<r*(vp>3?1.7:vp>.4?1:quieta>1.6?.42:.8)}}
 const cambia=(b,e)=>{b.est=e;b.te=0},son=(b,id,o={})=>{if(hypot(b.p.x-K.p.x,b.p.z-K.p.z)<(o.oye||26))M.sonar(id,{x:b.p.x,z:b.p.z,...o})}
 // Andar hacia un punto girando poco a poco. Devuelve lo que falta.
 function anda(b,x,z,vel,dt,{giro=7,largo=.08,tope=9}={}){const dx=x-b.p.x,dz=z-b.p.z,d=hypot(dx,dz);if(d<.02){b.s.v=hacia(b.s.v,0,12,dt);return d}const g=vuelta(atan2(dx,dz)-b.g);b.g+=g*(1-exp(-giro*dt));const v=min(vel,d/dt)*max(.15,cos(g)),l=v*dt;b.p.x+=sin(b.g)*l;b.p.z+=cos(b.g)*l;b.p.y=M.suelo(b.p.x,b.p.z);b.s.v=hacia(b.s.v,min(1,v/vel+.2),12,dt);b.s.paso+=min(tope*dt,l/largo);return d}
 const para=(b,dt)=>{b.s.v=hacia(b.s.v,0,12,dt)},mira=(b,e,dt,tope=1.1,k=9)=>{b.s.mira=hacia(b.s.mira||0,lim(e.dir,-tope,tope),k,dt)}
 const libre=(b,r0,r1,lejos=5,desde=b.zona)=>{for(let i=0;i<18;i++){const a=random()*TAU,r=entre(r0,r1),x=desde.x+sin(a)*r,z=desde.z+cos(a)*r;if(hypot(x-K.p.x,z-K.p.z)<lejos)continue;v2.set(x,0,z);const y=M.suelo(x,z);if(M.choca(v2,y+.15,.24)||abs(y-M.suelo(b.zona.x,b.zona.z))>.5||b.zona.orilla&&z>coast(x)-1.2)continue;return {x,z,y}}return null}
 const lejosDe=(b,r)=>{const a=atan2(b.p.x-K.p.x,b.p.z-K.p.z);for(const o of [0,.5,-.5,1,-1,1.6,-1.6]){const x=b.p.x+sin(a+o)*r,z=b.p.z+cos(a+o)*r;v2.set(x,0,z);if(!M.choca(v2,M.suelo(x,z)+.1,.14)&&!(b.zona.orilla&&z>coast(x)-.7))return {x,z}}return {x:b.zona.x,z:b.zona.z}}

 // ── Lo que hace cada uno ──
 const NACE={
  ardilla(b){b.tr=cercano(b.zona.x,b.zona.z);const a=random()*TAU,q=b.tr;for(let i=0;i<10;i++){const g=a+i*.63;b.p.set(q.x+sin(g)*1.25,0,q.z+cos(g)*1.25);if(!M.choca(v1.copy(b.p),q.y+.1,.12))break}b.p.y=M.suelo(b.p.x,b.p.z);b.g=random()*TAU;b.casa={x:b.p.x,z:b.p.z}},
  murcielago(b){b.y=3.6;b.fa=random()*TAU},libelula(b){b.y=.9},mariposa(b){b.y=.8;b.s.vuela=1},caracol(b){b.g=random()*TAU;b.va=0}
 }
 function aves(b,dt,e){
  const o=AVES[b.tipo],s=b.s
  s.abre=hacia(s.abre||0,0,5,dt)
  if(b.est==='nuevo')cambia(b,'mira')
  if(b.est!=='vuela'&&b.est!=='salta'){b.y=0;b.inc=hacia(b.inc,0,10,dt);b.lad=0;s.vuela=hacia(s.vuela,0,9,dt)
   if(e.susto(o.susto)||b.pide==='vuela'){b.pide=null;b.des=libre(b,2.5,o.giro,6.5)||{x:b.zona.x+entre(-9,9),z:b.zona.z-8,y:M.suelo(b.zona.x,b.zona.z)};cambia(b,'salta');son(b,'aleteo',{tono:b.tipo==='gaviota'?.72:b.tipo==='gorrion'?1.5:1.1});if(b.tipo!=='gorrion'&&random()<.7)M.luego(.15,()=>son(b,b.tipo));for(const q of vivos)if(q!==b&&q.zona===b.zona&&q.est!=='vuela'&&q.est!=='salta')M.luego(entre(.02,.22),()=>q.pide='vuela')}}
  const alerta=e.d<o.susto*2&&e.vp>.1||e.d<o.susto*1.3
  if(b.est==='mira'){para(b,dt);s.pica=hacia(s.pica||0,0,10,dt);if(alerta)mira(b,e,dt,1.2);else s.mira=hacia(s.mira||0,.9*sin(b.t0+s.t*.7)*(sin(s.t*.37+b.t0)>0?1:0),6,dt);s.alza=hacia(s.alza||0,alerta?-.12:0,6,dt);s.cresta=hacia(s.cresta||0,alerta?1:0,alerta?9:3,dt)
   if(!alerta&&b.te>b.sigue){b.sigue=entre(1,3.2);const r=random();if(r<.5){b.des=libre(b,.4,b.tipo==='gorrion'?2.2:3.2,2);cambia(b,b.des?'anda':'pica')}else if(r<.86)cambia(b,'pica');else cambia(b,'canta')}}
  else if(b.est==='anda'){s.mira=hacia(s.mira||0,0,6,dt);if(o.salta){// a saltitos
    b.bo=(b.bo||0)+dt*5.4;const u=b.bo%1;b.y=.035*max(0,sin(u*PI*1.0))*(b.des?1:0);anda(b,b.des.x,b.des.z,u<.7?o.anda:.06,dt,{largo:o.paso});s.v=0}
   else anda(b,b.des.x,b.des.z,o.anda,dt,{largo:o.paso,giro:4})
   if(hypot(b.des.x-b.p.x,b.des.z-b.p.z)<.12||b.te>7||alerta)cambia(b,alerta?'mira':'pica')}
  else if(b.est==='pica'){para(b,dt);const u=b.te*2.1%1,k=u<.35?sv(u/.12):1-sv((u-.35)/.3);s.pica=hacia(s.pica||0,k*(b.tipo==='gaviota'?.85:1),22,dt);s.mira=hacia(s.mira||0,0,6,dt);if(b.te>b.sigue*.8||alerta){cambia(b,'mira');b.sigue=entre(.6,2.4)}}
  else if(b.est==='canta'){para(b,dt);const k=sv(b.te/.2)*(1-sv((b.te-1.1)/.3));s.alza=-(b.tipo==='gaviota'?.95:.25)*k;s.canta=k*(.5+.5*abs(sin(b.te*(b.tipo==='abubilla'?14.3:21))));s.hincha=k;s.cresta=k;if(!b.dicho){b.dicho=true;if(b.tipo!=='gorrion')son(b,b.tipo);else son(b,'cotorra',{tono:2,fuerza:.35})}if(b.te>1.5||e.susto(o.susto)){b.dicho=false;s.canta=0;s.hincha=0;cambia(b,'mira')}}
  else if(b.est==='salta'){// se encoge, abre y al aire
   s.agacha=sv(b.te/.08);s.pica=0;s.canta=0;s.abre=1;s.cresta=1;if(b.te>.09){s.agacha=0;b.de={x:b.p.x,y:b.p.y+b.y,z:b.p.z};b.a0=b.g;b.L=max(3,hypot(b.des.x-b.p.x,b.des.z-b.p.z));b.dv=max(1.4,b.L/o.v+.5);b.cur=entre(-1,1)*b.L*.35;cambia(b,'vuela')}}
  else if(b.est==='vuela'){const u=min(1,b.te/b.dv),w=u<.15?u*u/.15*.5/.925:u,k=lim(w,0,1),q=a=>{const c=sin(a*PI)*b.cur,dx=(b.des.x-b.de.x)/b.L,dz=(b.des.z-b.de.z)/b.L;return v1.set(mz(b.de.x,b.des.x,a)+dz*c,mz(b.de.y,b.des.y,a)+(b.arco??o.arco)*pow(sin(PI*pow(a,.82)),.85)+(o.ondula?.22*sin(b.te*5.2)*sin(PI*a):0),mz(b.de.z,b.des.z,a)-dx*c)}
   const A=q(min(1,k+.02)),X=A.x,Y=A.y,Z=A.z,B=q(k);const gx=X-B.x,gz=Z-B.z,gy=Y-B.y;if(k<.985){const g=vuelta(atan2(gx,gz)-b.g);b.g+=g*(1-exp(-7*dt));b.lad=hacia(b.lad,lim(-g*1.1,-.7,.7),6,dt)}else b.lad=hacia(b.lad,0,9,dt)
   const freno=sv((k-.80)/.18);b.inc=hacia(b.inc,mz(-lim(atan2(gy,hypot(gx,gz)+1e-5),-.7,.8)*.7,-.75,freno),9,dt);b.p.x=B.x;b.p.z=B.z;b.y=max(0,B.y-M.suelo(B.x,B.z));b.p.y=M.suelo(B.x,B.z);s.vuela=hacia(s.vuela,k>.985?0:1,14,dt);s.v=0
   const plan=o.planea&&k>.3&&k<.82||o.ondula&&sin(b.te*5.2)<-.3&&k<.8?0:1;s.bate=hacia(s.bate??1,plan,6,dt);s.fase=(s.fase||0)+dt*TAU*o.f*(k<.2||freno>.2?1.25:1);s.mira=hacia(s.mira||0,0,6,dt);s.cresta=hacia(s.cresta||0,freno,6,dt)
   if(u>=1){if(!b.zona.percha)b.y=0;s.vuela*=.6;s.cresta=1;b.sigue=entre(.8,2);cambia(b,'mira')}}
 }
 // La urraca se pierde por lo que reluce. `zona.chapa` es lo que ha encontrado ({x,z,toca()}) y `zona.sigue`, lo siguiente:
 // llega volando, le da vueltas, la picotea, se mira en ella; y cuando la espantan se va hacia la próxima.
 // Con `zona.percha` ({a,b: [x,z], y, n: [x,z] hacia donde mira}) se posa en ese canto y va y viene por él.
 function urraca(b,dt,e){
  const o=AVES.urraca,s=b.s,q=b.zona.chapa,F=b.zona.percha,X=F?b.p.x+F.n[0]*.3:q?q.x:b.zona.x,Z=F?b.p.z+F.n[1]*.3:q?q.z:b.zona.z,junto=()=>{if(F){const u=random();return {x:mz(F.a[0],F.b[0],u),z:mz(F.a[1],F.b[1],u),y:F.y}}for(let i=0;i<9;i++){b.sen||=random()<.5?-1:1;const a=b.al=(b.al??random()*TAU)+(i?1.1:entre(.5,1.5))*b.sen,x=X+sin(a)*.235,z=Z+cos(a)*.235;v2.set(x,0,z);if(!M.choca(v2,M.suelo(x,z)+.12,.10))return {x,z,y:M.suelo(x,z)}}return {x:X,z:Z+.235,y:M.suelo(X,Z)}}
  s.cola=hacia(s.cola||0,(b.cl||0)>0?.62:.10,(b.cl||0)>0?26:9,dt);b.cl=(b.cl||0)-dt;if(b.cl<-entre(.5,4))b.cl=.10
  if(b.est==='nuevo'){const a=random()*TAU,g=atan2(X-K.p.x,Z-K.p.z)+(random()<.5?1:-1)*1.25;b.huye=false;b.arco=.25;b.des=junto();b.de={x:X+sin(g)*11,y:M.suelo(X,Z)+6.4,z:Z+cos(g)*11};b.p.set(b.de.x,M.suelo(b.de.x,b.de.z),b.de.z);b.y=b.de.y-b.p.y;b.g=atan2(X-b.de.x,Z-b.de.z);b.L=max(3,hypot(b.des.x-b.de.x,b.des.z-b.de.z));b.dv=b.L/o.v+.7;b.cur=entre(-1,1)*2;s.vuela=1;s.abre=1;cambia(b,'vuela');return}
  if(b.est==='salta'||b.est==='vuela'){aves(b,dt,e);if(b.huye&&b.est!=='salta'&&(b.est!=='vuela'||b.te>b.dv*.985)){b.zona.luego=K.t+5;b.zona.sigue=null;muere(b)}else if(b.est==='mira')b.arco=null;return}
  const piso=F?F.y-M.suelo(b.p.x,b.p.z):0
  b.y=piso;b.lad=0;b.inc=hacia(b.inc,0,10,dt);s.vuela=hacia(s.vuela,0,9,dt);s.abre=hacia(s.abre||0,0,5,dt)
  if(e.susto(o.susto)||b.pide==='vuela'||b.zona.vieja&&b.te>.4){// se va por los aires hacia la siguiente, regañando
   b.pide=null;b.zona.vieja=false;const n=b.zona.sigue,g0=atan2(b.p.x-K.p.x,b.p.z-K.p.z);let g=n?atan2(n.x-b.p.x,n.z-b.p.z):g0;if(abs(vuelta(g-g0))>1.9)g=g0+(vuelta(g-g0)>0?1.5:-1.5);const L=n?min(38,max(24,hypot(n.x-b.p.x,n.z-b.p.z))):30,x=b.p.x+sin(g)*L,z=b.p.z+cos(g)*L
   b.huye=true;b.arco=2.2;b.des={x,z,y:M.suelo(b.p.x,b.p.z)+5.6};cambia(b,'salta');son(b,'aleteo',{tono:1.05});M.luego(.12,()=>son(b,'urraca',{oye:40}));return}
  const alerta=e.d<o.susto*1.7&&e.vp>.1||e.d<o.susto*1.15,gira=(x,z,k=9)=>{b.g+=vuelta(atan2(x-b.p.x,z-b.p.z)-b.g)*(1-exp(-k*dt))}
  s.pica=hacia(s.pica||0,0,b.est==='picotea'?26:12,dt);s.ladea=hacia(s.ladea||0,0,8,dt)
  if(b.est==='mira'){para(b,dt);s.canta=0;if(alerta){mira(b,e,dt,1.25,13);s.alza=hacia(s.alza||0,-.16,8,dt);if(random()<dt*2)b.cl=.12}else{gira(X,Z,6);s.mira=hacia(s.mira||0,.55*sin(b.te*3.1+b.t0)*(b.te%1.6>.8?1:0),9,dt);s.alza=hacia(s.alza||0,.12,6,dt)}
   if(!alerta&&b.te>b.sigue){b.sigue=entre(.35,1.1);const r=random();if(r<.62)cambia(b,'picotea'),b.gol=2+(random()*3|0),b.dio=-1;else if(r<.90){b.des=junto();cambia(b,'rodea')}else cambia(b,'canta')}}
  else if(b.est==='rodea'){s.mira=hacia(s.mira||0,.5*b.sen,6,dt);s.alza=hacia(s.alza||0,0,6,dt);const d=anda(b,b.des.x,b.des.z,o.anda,dt,{largo:o.paso,giro:10});b.y=(F?F.y-M.suelo(b.p.x,b.p.z):0)+.022*abs(sin(b.te*13));if(d<.035||b.te>2.4||alerta){b.y=piso;cambia(b,'mira')}}
  else if(b.est==='picotea'){// golpecitos a la chapa, y entre uno y otro se mira en ella
   para(b,dt);gira(X,Z,14);const u=b.te*3.3,i=u|0,f=u-i,k=f<.30?sv(f/.16):1-sv((f-.30)/.30);s.mira=hacia(s.mira||0,0,14,dt);s.alza=hacia(s.alza||0,0,9,dt);if(i<b.gol){s.pica=hacia(s.pica||0,k,34,dt);if(f>.15&&b.dio<i){b.dio=i;q?.toca?.(b);if(q||F)son(b,'picochapa',{tono:entre(.92,1.12),oye:22});else son(b,'pincitas',{tono:1.6,fuerza:.4,oye:9})}}else s.ladea=hacia(s.ladea||0,.62*b.sen,16,dt)
   if(i>=b.gol+3||alerta){cambia(b,'mira');b.sigue=entre(.3,.9)}}
  else if(b.est==='canta'){para(b,dt);const k=sv(b.te/.12)*(1-sv((b.te-.7)/.2));s.alza=-.35*k;s.canta=k*(.5+.5*abs(sin(b.te*34)));s.hincha=k*.7;if(!b.dicho){b.dicho=true;b.cl=.5;son(b,'urraca',{fuerza:.8,oye:30})}if(b.te>1){b.dicho=false;s.canta=s.hincha=0;cambia(b,'mira')}}
 }
 const VIVE={urraca,abubilla:aves,cotorra:aves,gaviota:aves,gorrion:aves,
  lagartija(b,dt,e){const s=b.s;s.parpa=0
   if(b.est==='nuevo'){b.casa={x:b.p.x,z:b.p.z};cambia(b,'sol')}
   if(b.est==='sol'){para(b,dt);const c=e.d<4.5;s.flexion=hacia(s.flexion||0,!c&&sin(s.t*.5+b.t0)>.35?1:0,5,dt);mira(b,c?e:{dir:.6*sin(s.t*.4)},dt,.9,14);s.alza=hacia(s.alza||0,c?.5:.1,5,dt);if(e.susto(1.75)){b.des=lejosDe(b,entre(1.6,2.4));cambia(b,'corre');son(b,'pinaSuelo',{tono:2.4,fuerza:.4})}}
   else if(b.est==='corre'){const r=b.te%.62<.42;s.flexion=0;s.mira=hacia(s.mira||0,0,9,dt);if(r)anda(b,b.des.x,b.des.z,1.9,dt,{giro:16,largo:.077,tope:9});else para(b,dt);if(hypot(b.des.x-b.p.x,b.des.z-b.p.z)<.06||b.te>2.6){if(e.susto(1.5)){b.des=lejosDe(b,1.8);b.te=0}else cambia(b,'espera')}}
   else if(b.est==='espera'){para(b,dt);mira(b,e,dt,.9,12);s.alza=.5;if(e.susto(1.5)){b.des=lejosDe(b,1.8);cambia(b,'corre')}else if(b.te>5&&hypot(b.casa.x-K.p.x,b.casa.z-K.p.z)>2.6){b.des=b.casa;cambia(b,'vuelve')}}
   else if(b.est==='vuelve'){if(b.te%.9<.35)anda(b,b.des.x,b.des.z,1.0,dt,{giro:12,largo:.077});else para(b,dt);if(e.susto(1.7)){b.des=lejosDe(b,1.8);cambia(b,'corre')}else if(hypot(b.des.x-b.p.x,b.des.z-b.p.z)<.05||b.te>8)cambia(b,'sol')}},
  ardilla(b,dt,e){const s=b.s,t=b.tr;if(b.est==='nuevo'){s.erguida=1;cambia(b,'come')}
   if(b.est==='come'){const al=e.d<5.6;para(b,dt);s.erguida=hacia(s.erguida,1,7,dt);s.pina=1;s.come=hacia(s.come||0,al?0:1,9,dt);s.reza=1;if(al)mira(b,e,dt,1.2,16);else s.mira=hacia(s.mira||0,.25*sin(s.t*.5),5,dt);s.alza=hacia(s.alza||0,al?-.08:0,9,dt);s.sacude=hacia(s.sacude||0,al&&sin(s.t*2)>.2?1:0,8,dt);if(!al&&(b.cr=(b.cr||0)-dt)<0){b.cr=entre(.5,1.1);son(b,'chasquido',{fuerza:.30,tono:.55,oye:7})}
    if(e.susto(2.9)){cambia(b,'huye');son(b,'chasquido');b.th=atan2(b.p.x-t.x,b.p.z-t.z)}}
   else if(b.est==='huye'){// a brincos hasta el tronco
    s.erguida=hacia(s.erguida,0,14,dt);s.come=s.reza=0;s.sacude=0;s.mira=hacia(s.mira||0,0,9,dt);eje(t,.12,pie);const dx=b.p.x-pie.x,dz=b.p.z-pie.z,d=hypot(dx,dz);b.th=atan2(dx,dz);if(d>pie.r+.16){anda(b,pie.x,pie.z,3.0,dt,{giro:14,largo:.30,tope:5})}else{b.hh=.10;b.trepa=.001;b.lado=random()<.5?-1:1;b.meta=entre(2.2,3.1);cambia(b,'trepa');s.pina=0}}
   else if(b.est==='trepa'||b.est==='baja'){const sube=b.est==='trepa',m=sube?b.meta:.10,dh=m-b.hh,v=sube?2.3:1.3,r=(b.te%1.0<.72?1:0);b.trepa=hacia(b.trepa,1,16,dt);b.hh+=(dh>0?1:-1)*min(abs(dh),v*r*dt);b.th+=b.lado*1.5*r*dt*(abs(dh)>.2?1:0);s.v=hacia(s.v,r,12,dt);s.paso+=v*r*dt/.30;s.erguida=0;if(r&&(b.u=(b.u||0)-dt)<0){b.u=.11;son(b,'tiza',{tono:1.6,fuerza:.22,oye:9})}
    pega(b,sube?1:-1,b.lado*.45);if(abs(dh)<.02){if(sube)cambia(b,'asoma');else{b.trepa=0;b.p.set(pie.x+sin(b.th)*(pie.r+.18),0,pie.z+cos(b.th)*(pie.r+.18));b.p.y=M.suelo(b.p.x,b.p.z);b.y=0;b.g=b.th;b.des=b.casa;cambia(b,'vuelve')}}}
   else if(b.est==='asoma'){// desde arriba, a un lado del tronco, regaña
    s.v=hacia(s.v,0,12,dt);const q=atan2(K.p.x-pie.x,K.p.z-pie.z),d=vuelta(q+b.lado*1.25-b.th);b.th+=d*(1-exp(-2.2*dt));s.sacude=hacia(s.sacude||0,sin(s.t*1.7+b.t0)>0?1:.2,8,dt);s.mira=hacia(s.mira||0,.5*sin(s.t*.9),6,dt);pega(b,-1,0);if((b.cr=(b.cr||1)-dt)<0){b.cr=entre(1.6,3.4);son(b,'chasquido',{fuerza:.7})}if(b.te>5&&e.d>6.5){b.lado=-b.lado;cambia(b,'baja')}}
   else if(b.est==='vuelve'){s.erguida=hacia(s.erguida,0,8,dt);s.sacude=0;const d=anda(b,b.des.x,b.des.z,1.5,dt,{giro:9,largo:.26,tope:4.5});if(d<.08||b.te>5)cambia(b,'come');if(e.susto(2.9)){b.th=atan2(b.p.x-t.x,b.p.z-t.z);cambia(b,'huye')}}},
  cangrejo(b,dt,e){const s=b.s;if(b.est==='nuevo'){b.g=PI+entre(-.5,.5);cambia(b,'come')}
   const de=(v)=>{const l=v*dt,c=cos(b.g),n=-sin(b.g);const x=b.p.x+c*l*s.lado,z=b.p.z+n*l*s.lado;v2.set(x,0,z);if(M.choca(v2,.1,.12)||z>coast(x)-.6||z<coast(x)-6)s.lado*=-1;else{b.p.x=x;b.p.z=z}b.p.y=M.suelo(b.p.x,b.p.z);s.v=hacia(s.v,min(1,v/.6),12,dt);s.paso+=min(7*dt,l/.055)};s.lado||=1
   s.alerta=hacia(s.alerta||0,b.est==='planta'?1:0,9,dt);s.pinza=s.alerta;s.come=hacia(s.come||0,b.est==='come'?1:0,6,dt)
   if(b.est==='come'){para(b,dt);if(b.te>b.sigue){b.sigue=entre(1.5,4);s.lado=random()<.5?-1:1;cambia(b,'anda')}}
   else if(b.est==='anda'){de(.42);if(b.te>b.sigue*.4){b.sigue=entre(1.5,4);cambia(b,'come')}}
   else if(b.est==='planta'){para(b,dt);b.g+=vuelta(b.g+e.dir-b.g)*(1-exp(-5*dt));if((b.cr=(b.cr||0)-dt)<0){b.cr=.7;son(b,'pincitas',{oye:9})}if(e.d>3)cambia(b,'come');else if(e.d<1.15||e.vp>3&&e.d<2.2){s.lado=e.dir>0?-1:1;cambia(b,'corre')}}
   else if(b.est==='corre'){de(1.9);if(b.te>.9){if(e.d<2.0)cambia(b,'cava');else cambia(b,'come')}}
   else if(b.est==='cava'){s.v=1;s.paso+=dt*6;s.entierra=sv(b.te/.55);if(b.te<.5&&random()<.6)M.motas({x:b.p.x,y:b.p.y+.02,z:b.p.z},{n:3,color:['#e2c48a','#cfae74'],vel:.5,sube:.8,cae:5,roza:.6,dur:.4,tam:.014,crece:1,suave:.1,ancho:.06,alfa:1});if(b.te>.6){b.root.visible=false;s.v=0}if(b.te>5&&e.d>2.2){b.root.visible=true;cambia(b,'sale')}}
   else if(b.est==='sale'){s.v=.4;s.paso+=dt*2;s.entierra=1-sv(b.te/.9);if(b.te>.95){s.entierra=0;cambia(b,'come')}}
   if(!/planta|corre|cava|sale/.test(b.est)&&(e.d<2.3)){cambia(b,'planta')}},
  erizo(b,dt,e){const s=b.s;if(b.est==='nuevo')cambia(b,'husmea')
   s.bola=hacia(s.bola||0,b.est==='bola'?1:0,b.est==='bola'?11:2.4,dt);s.husmea=1
   if(b.est!=='bola'&&e.susto(e.vp>3?3.2:2.0)){cambia(b,'bola');son(b,'papel',{});son(b,'pinaSuelo',{tono:1.2})}
   if(b.est==='husmea'){para(b,dt);const c=e.d<4;if(c)mira(b,e,dt,1,5);else s.mira=.5*sin(s.t*1.3);s.alza=hacia(s.alza||0,c?.7:-.1,4,dt);if(b.te>b.sigue){b.sigue=entre(1.2,3);b.des=libre(b,.8,3.4,1.6);if(b.des)cambia(b,'anda')}}
   else if(b.est==='anda'){s.mira=.25*sin(s.t*3);s.alza=hacia(s.alza||0,-.1,5,dt);const d=anda(b,b.des.x,b.des.z,.34,dt,{giro:3.2,largo:.073});if(d<.08||b.te>9)cambia(b,'husmea')}
   else if(b.est==='bola'){para(b,dt);b.lad=.05*sin(b.te*7)*exp(-b.te*1.4);if(b.te>2.6&&(e.vp<.25||e.d>3.4)){b.sigue=3.5;cambia(b,'husmea')}else if(e.vp>.4&&e.d<2)b.te=min(b.te,1)}},
  mariposa(b,dt,e){const s=b.s;if(b.est==='nuevo'){b.q=new T.Vector3(b.p.x,b.p.y+.9,b.p.z);b.vv=new T.Vector3();b.ph=random()*9;cambia(b,'vuela')}
   if(b.est==='posada'){s.vuela=hacia(s.vuela,0,8,dt);b.inc=hacia(b.inc,-.35,5,dt);b.lad=0;if(e.susto(1.15)||b.te>b.sigue){b.sigue=entre(3,7);cambia(b,'vuela');b.des=null}return}
   s.vuela=hacia(s.vuela,1,14,dt);s.fase=(s.fase||0)+dt*TAU*(5.2+2.6*sin(s.t*3.1+b.ph))
   if(!b.des||b.te>b.dt1){b.fl=(b.fl||0)+1;const posa=b.fl%4===0;const o=posa&&libre(b,.3,2.4,1.6)||{x:b.zona.x+entre(-3,3),z:b.zona.z+entre(-3,3)};b.des=v1.set(o.x,M.suelo(o.x,o.z)+(posa?.0:entre(.5,1.7)),o.z).clone();b.posa=posa;b.dt1=b.te+(posa?6:entre(.9,2.1))}
   const D=v1.copy(b.des).sub(b.q),d=D.length(),hu=e.susto(1.2)?1:0;D.multiplyScalar(1/max(d,.01));b.vv.x=hacia(b.vv.x,D.x*1.1+.75*sin(s.t*4.3+b.ph)+hu*sin(b.g+e.dir+PI)*2,3.4,dt);b.vv.z=hacia(b.vv.z,D.z*1.1+.75*cos(s.t*3.7+b.ph*2)+hu*cos(b.g+e.dir+PI)*2,3.4,dt);b.vv.y=hacia(b.vv.y,D.y*1.2+.55*sin(s.fase*.5)+.3*sin(s.t*2.1)+hu,5,dt)
   if(b.posa&&d<.35){b.q.lerp(b.des,1-exp(-6*dt));if(d<.03){b.q.copy(b.des);b.sigue=entre(3,7);cambia(b,'posada')}}else b.q.addScaledVector(b.vv,dt);b.p.set(b.q.x,M.suelo(b.q.x,b.q.z),b.q.z);b.q.y=max(b.q.y,b.p.y+.004);b.y=b.q.y-b.p.y;if(!b.posa||d>.35){b.g+=vuelta(atan2(b.vv.x,b.vv.z)-b.g)*(1-exp(-6*dt));b.inc=hacia(b.inc,-.2,4,dt)}},
  libelula(b,dt,e){const s=b.s;s.vuela=1;s.fase=(s.fase||0)+dt*TAU*17;if(b.est==='nuevo'){b.q=new T.Vector3(b.p.x,b.p.y+.9,b.p.z);b.des=b.q.clone();cambia(b,'flota')}
   if(b.te>b.sigue*.42||e.susto(1.3)&&b.te>.3){b.sigue=entre(1.6,4.6);const a=random()*TAU,r=entre(.8,2.8);b.des.set(b.zona.x+sin(a)*r,M.suelo(b.zona.x,b.zona.z)+entre(.45,1.35),b.zona.z+cos(a)*r);b.gm=atan2(b.des.x-b.q.x,b.des.z-b.q.z);cambia(b,'flota');son(b,'aleteo',{tono:3.4,fuerza:.16,oye:7})}
   const d=b.des.distanceTo(b.q);if(b.gm!=null)b.g+=vuelta(b.gm-b.g)*(1-exp(-12*dt));b.q.lerp(b.des,1-exp(-6.5*dt));b.inc=hacia(b.inc,min(.35,d*.5),9,dt);s.dobla=hacia(s.dobla||0,d>.3?.6:0,8,dt);b.p.set(b.q.x,M.suelo(b.q.x,b.q.z),b.q.z);b.y=max(.05,b.q.y-b.p.y+.018*sin(s.t*6.1))},
  caracol(b,dt,e){const s=b.s;if(b.est==='nuevo'){cambia(b,'va');b.va=0}s.esconde=hacia(s.esconde||0,b.est==='dentro'?1:0,b.est==='dentro'?10:2,dt)
   if(b.est==='va'){s.v=1;const l=.020*dt;b.g+=.10*sin(s.t*.17+b.t0)*dt;b.p.x+=sin(b.g)*l;b.p.z+=cos(b.g)*l;b.p.y=M.suelo(b.p.x,b.p.z);b.va+=l;s.mira=.5*sin(s.t*.8);s.tocaD=max(0,sin(s.t*.61+1))**12;s.tocaI=max(0,sin(s.t*.47+3))**12;if(e.d<.85&&e.vp>.25||e.vp>3&&e.d<1.8)cambia(b,'dentro')}
   else{s.v=0;if(b.te>2.4&&(e.vp<.25||e.d>1.6))cambia(b,'va')}},
  rana(b,dt,e){const s=b.s;if(b.est==='nuevo')cambia(b,'canta');s.parpa=max(0,sin(s.t*.9+b.t0)*30-29)
   if(b.est==='canta'){const u=b.te%2.6;if(u<dt&&b.te>.5)son(b,'rana');s.canta=hacia(s.canta||0,u<.62?.5+.5*abs(sin(u*10)):0,18,dt);s.carga=hacia(s.carga||0,e.d<3?.5:0,8,dt);if(e.susto(1.7)){b.a0=lejosDe(b,1);b.gm=atan2(b.a0.x-b.p.x,b.a0.z-b.p.z);b.rest=1+(random()*3|0);cambia(b,'carga')}else if(b.te>14&&random()<.01){b.gm=b.g+entre(-1,1);b.rest=0;cambia(b,'carga')}}
   else if(b.est==='carga'){s.canta=0;s.carga=sv(b.te/.12);b.g+=vuelta(b.gm-b.g)*(1-exp(-16*dt));if(b.te>.17){b.de=b.p.clone();const l=entre(.55,.95);v2.set(b.p.x+sin(b.g)*l,0,b.p.z+cos(b.g)*l);if(M.choca(v2,M.suelo(v2.x,v2.z)+.1,.1)){b.gm+=1.2;b.te=0;return}b.des={x:v2.x,z:v2.z};cambia(b,'aire');son(b,'brinco',{tono:1.9,fuerza:.35})}}
   else if(b.est==='aire'){const u=min(1,b.te/.42);s.carga=0;s.salto=u<.25?sv(u/.25):1-sv((u-.55)/.45);b.p.x=mz(b.de.x,b.des.x,u);b.p.z=mz(b.de.z,b.des.z,u);b.p.y=M.suelo(b.p.x,b.p.z);b.y=.30*4*u*(1-u);b.inc=mz(-.6,.45,u)*sin(PI*u);if(u>=1){b.y=0;b.inc=0;s.salto=0;s.carga=.6;son(b,'chorrito',{tono:2,fuerza:.25});cambia(b,b.rest-->0?'carga':'canta')}}},
  // Quieto no se le ve. Al acercarse se encoge, sale disparado y enseña el azul; cada salto lo cansa, y al tercero ya se deja mirar.
  saltamontes(b,dt,e){const s=b.s,roza=(r,f)=>K.scene.userData.prado?.rastro.pisa(b.p.x,b.p.z,r,0,0,f)
   if(b.est==='nuevo'){b.g=random()*TAU;s.salto=s.carga=s.abre=s.canta=0;b.toca=-entre(0,3);b.sigue=entre(2,6);b.r0=entre(1.25,1.75);b.y=b.inc=b.lad=0;b.root.scale.setScalar(entre(1.35,1.65));cambia(b,'quieto')}
   if(b.est==='quieto'){para(b,dt);b.y=0;b.lad=0;b.inc=hacia(b.inc,0,14,dt);s.salto=hacia(s.salto,0,18,dt);s.abre=hacia(s.abre,0,16,dt);s.carga=hacia(s.carga,e.d<b.r0*1.5?.4:0,b.te<.3?9:5,dt);s.mira=hacia(s.mira||0,.8*sin(s.t*.7+b.t0),5,dt)
    if((b.toca-=dt)<-b.sigue&&e.d>1){b.toca=entre(.8,1.3);b.sigue=entre(3,9);son(b,'saltamontes',{oye:12,tono:entre(.92,1.12)})}s.canta=hacia(s.canta,b.toca>0?1:0,14,dt)
    if(e.susto(b.r0)&&b.te>.25||b.pide==='salta'){b.pide=null;b.toca=0;const a0=atan2(b.p.x-K.p.x,b.p.z-K.p.z);let q=null;for(let i=0;i<9&&!q;i++){const a=a0+entre(-.95,.95)*(1+i*.14),L=entre(1.8,3.7)*(b.r0/1.5),x=b.p.x+sin(a)*L,z=b.p.z+cos(a)*L;v2.set(x,0,z);if(!M.choca(v2,M.suelo(x,z)+.1,.1)&&(hierbaEn(x,z)>.12||i>5))q={x,z,a,L}}
     if(!q){b.te=0;return}b.des=q;cambia(b,'carga')}}
   else if(b.est==='carga'){s.canta=0;s.carga=sv(b.te/.07);b.g+=vuelta(b.des.a-b.g)*(1-exp(-30*dt));if(b.te>.11){b.g=b.des.a;b.de=b.p.clone();b.alto=.34+.24*b.des.L;b.dv=.42+.15*b.des.L;b.cur=entre(-.3,.3)*b.des.L;roza(.17,.8);cambia(b,'aire');son(b,'saltaAlas',{oye:15,tono:entre(.9,1.15)})}}
   else if(b.est==='aire'){const u=min(1,b.te/b.dv),c=sin(PI*u)*b.cur,dx=sin(b.des.a),dz=cos(b.des.a);s.carga=0;b.p.x=mz(b.de.x,b.des.x,u)+dz*c;b.p.z=mz(b.de.z,b.des.z,u)-dx*c;b.p.y=M.suelo(b.p.x,b.p.z);b.y=b.alto*pow(max(0,sin(PI*pow(u,.76))),.92)
    b.g=b.des.a+cos(PI*u)*b.cur/b.des.L*1.4;b.inc=mz(-.85,.42,sv(u*1.15))*sin(PI*min(1,.18+u*.82));b.lad=lim(-b.cur*1.1*sin(PI*u),-.5,.5);s.abre=sv((u-.03)/.10)*(1-sv((u-.90)/.10));s.fase=(s.fase||0)+dt*TAU*23;s.salto=u<.3?1:mz(1,0,sv((u-.62)/.3))
    if(u>=1){b.y=0;s.carga=1;s.salto=0;b.r0=max(.62,b.r0*.80);b.sigue=entre(2.5,7);b.toca=0;roza(.15,.7);son(b,'pinaSuelo',{tono:2.7,fuerza:.35,oye:9});if(hierbaEn(b.p.x,b.p.z)>.15)M.motas({x:b.p.x,y:b.p.y+.05,z:b.p.z},{n:3,color:['#e2c58a','#c9a565'],vel:.4,sube:.7,cae:3.4,roza:1.2,dur:.5,tam:.011,crece:1,suave:.1,ancho:.05,alfa:1});cambia(b,'quieto')}}},
  murcielago(b,dt){const s=b.s,t=s.t+b.t0*3,r=2.6+1.4*sin(t*.31+b.n);const x=b.zona.x+r*sin(t*.92+b.n*2)+1.1*sin(t*2.7),z=b.zona.z+r*cos(t*.81+b.n)+1.1*sin(t*2.1+1),y=3.4+.7*sin(t*1.3)+.4*sin(t*3.9);const dx=x-b.p.x,dz=z-b.p.z;if(b.est==='nuevo'){cambia(b,'vuela')}else{const g=vuelta(atan2(dx,dz)-b.g);b.g+=g*(1-exp(-9*dt));b.lad=hacia(b.lad,lim(-g*1.4,-.9,.9),7,dt)}b.p.x=x;b.p.z=z;b.p.y=M.suelo(x,z);b.y=y;s.fase=(s.fase||0)+dt*TAU*(7+2.5*sin(t*2.2));b.inc=-.1}
 }
 const pie={x:0,y:0,z:0,r:.2}
 // Pegada al tronco: los pies hacia el eje, la cabeza arriba (1) o abajo (-1).
 function pega(b,sube,tuerce){
  eje(b.tr,b.hh,pie);const cx=pie.x,cz=pie.z,cy=pie.y,r=pie.r;eje(b.tr,b.hh+.25,pie);ez.set(pie.x-cx,pie.y-cy,pie.z-cz).normalize().multiplyScalar(sube);ey.set(sin(b.th),0,cos(b.th));ex.crossVectors(ey,ez).normalize();ez.addScaledVector(ex,tuerce*sube).normalize();ey.crossVectors(ez,ex).normalize();ex.crossVectors(ey,ez).normalize()
  m1.makeBasis(ex,ey,ez);q1.setFromRotationMatrix(m1);b.root.quaternion.slerp(q1,min(1,b.trepa*.5+.12));b.p.set(cx+sin(b.th)*(r*.96),M.suelo(cx,cz),cz+cos(b.th)*(r*.96));b.y=cy-b.p.y;eje(b.tr,b.hh,pie)}

 const saltos=crearSaltos(K,{vivos,nace,entre})
 // ── En cada fotograma ──
 function tick(dt){
  saltos(dt)
  quieta=K.motion.speed>.25&&!K.modo?0:quieta+dt
  if((revisa-=dt)<0){revisa=.45;const no=K.oscuro>.5,tarde=K.dia>.5
   for(const o of zonas){const d=hypot(o.x-K.p.x,o.z-K.p.z),vale=TARDE[o.tipo]?tarde:DIA[o.tipo]?!tarde:!no;if(!o.hay&&vale&&d<34&&(d>13||!K.empezada||revisa===.45&&o.primera!==false)&&K.t>o.luego&&!K.activo?.motor?.cine){for(let n=0;n<(GRUPO[o.tipo]||1);n++)nace(o,n)}o.primera=false}
   for(const b of [...vivos]){const d=hypot(b.p.x-K.p.x,b.p.z-K.p.z),vale=TARDE[b.tipo]?tarde:DIA[b.tipo]?!tarde:true;if(d>44||!vale&&d>9){b.zona.luego=K.t+4;muere(b)}}}
  for(const b of vivos){
   const e=mide(b);b.s.t+=dt;b.te+=dt;if((b.ciega-=dt)<0)b.ciega=entre(1.6,5.5);if(b.tipo!=='rana'&&b.tipo!=='caracol')b.s.parpa=b.ciega<.13?sin(b.ciega/.13*PI):0
   if(e.d>26&&!K.modo){b.sal=(b.sal||0)+1;if(b.sal%3)continue;VIVE[b.tipo](b,dt*3,e)}else VIVE[b.tipo](b,dt,e)
   coloca(b);if(b.root.visible)b.h.pose(b.s,dt)}
 }
 // ── La cámara ──
 // Qué bicho sale en el encuadre {x,y,w,h} (en píxeles de pantalla) y cómo de grande.
 function encuadrado(cam,{x=0,y=0,w=innerWidth,h=innerHeight}={}){
  let mejor=null;cam.updateMatrixWorld()
  for(const b of vivos){if(b.tipo==='gorrion'||!b.root.visible||b.s.entierra>.7)continue;const T0=b.h.talla;caja.set(b.p.x,b.p.y+b.y+T0*.5,b.p.z);const d=caja.distanceTo(cam.position);if(d>30)continue;v1.copy(caja).project(cam);if(v1.z>1||v1.z<-1)continue
   const X=(v1.x+1)/2*innerWidth,Y=(1-v1.y)/2*innerHeight,px=T0/(2*d*Math.tan(cam.fov*PI/360))*innerHeight*(cam.view?.enabled?1:1)*1.25,m=px*.4;if(X<x+m||X>x+w-m||Y<y+m||Y>y+h-m)continue
   if(!veo(cam.position,caja,T0))continue
   const talla=px/min(w,h),centro=1-hypot((X-x-w/2)/w,(Y-y-h/2)/h),n=talla*1.4+centro*.25;if(!mejor||n>mejor.n)mejor={b,tipo:b.tipo,x:X,y:Y,px,talla,n,d}}
  return mejor}
 function veo(a,q,r){const d=a.distanceTo(q);for(let s=.35;s<d-r-.12;s+=.16){v2.lerpVectors(a,q,s/d);const y=v2.y;if(y<M.suelo(v2.x,v2.z)-.02)return false;if(M.choca(v2,y,.02))return false}return true}
 return {tick,vivos,zonas,encuadrado,troncos,nace,limpiar(){for(const b of [...vivos])muere(b);for(const o of zonas)o.luego=0},eje,cercano,
  // El sitio más cercano de los que aún faltan, para la flecha.
  // `aunque`: también si todavía no es su hora.
  sitio(tipos,aunque){let q=null,d0=1e9;const tarde=K.dia>.5;for(const o of zonas){if(!tipos.includes(o.tipo)||!aunque&&(TARDE[o.tipo]&&!tarde||DIA[o.tipo]&&tarde))continue;const S=o.busca||o,d=hypot(S.x-K.p.x,S.z-K.p.z);if(d<d0){d0=d;q=S}}return q}}
}
