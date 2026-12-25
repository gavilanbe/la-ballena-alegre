// Sentada en el tocón, con una vara larga: se arrastra y la tierra se abre bajo la punta. Por el otro lado tiene un
// penacho de agujas que hace de goma de borrar. Con la mano se alisa todo: hay que bajarse y pasarla a gatas.
// Y para irse se salta por encima de lo dibujado, que no se pisa.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {picto} from '../../pictos.js'
import {tocon} from '../../tocon.js'
import {TIERRA,tierra} from '../../alcorque.js'
const {sin,cos,atan2,hypot,min,max,abs,exp,floor,PI,random,sqrt}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v))
const X0=TIERRA.x,X1=TIERRA.x+TIERRA.l,Z1=TIERRA.z+TIERRA.l,ZN=372.21,SX=223.535,SY=tocon.y+tocon.asiento+.006,SZ=372.235,FUERA=373.66
const TECLAS={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}
// Una rama de pino: torcida, con dos muñones, y la punta gastada de rascar.
function rama(){
 const V=[],C=[],I=[],col=new T.Color();let sem=77;const az=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296)
 const tallo=(P,R,color,n=7)=>{const c=new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q)),false,'centripetal'),m=P.length*5,F=c.computeFrenetFrames(m),b=V.length/3;for(let i=0;i<=m;i++){const u=i/m,q=c.getPointAt(u),r=R(u)*(1+.10*sin(i*2.3)+.05*az());for(let j=0;j<n;j++){const a=j/n*2*PI;V.push(q.x+r*(cos(a)*F.normals[i].x+sin(a)*F.binormals[i].x),q.y+r*(cos(a)*F.normals[i].y+sin(a)*F.binormals[i].y),q.z+r*(cos(a)*F.normals[i].z+sin(a)*F.binormals[i].z));col.set(color(u,j)).multiplyScalar(.84+.30*az());C.push(col.r,col.g,col.b)}}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=b+i*n+j,d=b+i*n+(j+1)%n;I.push(a,a+n,d,d,a+n,d+n)}for(const [o,s] of [[0,1],[m*n,-1]])for(let j=1;j<n-1;j++)s>0?I.push(b+o,b+o+j,b+o+j+1):I.push(b+o,b+o+j+1,b+o+j)}
 tallo([[0,0,0],[.004,.14,.003],[-.007,.34,-.003],[.006,.58,.005],[-.004,.80,-.004],[.007,1.02,.005],[-.004,1.24,.012]],u=>u<.05?.0020+.052*u:u>.985?.0052:.0052+.0024*sin(u*2.6),(u,j)=>u<.055?'#e4c79a':u>.985?'#dcb884':['#7a5638','#8c6644','#6b4a30','#96704c','#735034'][floor(u*31+j*1.7)%5])
 tallo([[0,.44,0],[.018,.468,.008],[.030,.502,.012]],()=>.0032,u=>u>.9?'#dcb884':'#7d5839',5);tallo([[0,.905,0],[-.018,.936,-.010],[-.030,.975,-.012]],u=>.0034*(1-.35*u),u=>u>.9?'#dcb884':'#866040',5)
 for(let i=0;i<34;i++){const u=i/34,a=i*2.4,o=[-.004-.002*u,1.150+.088*u,.010],l=.075+.030*az(),b=.34+.42*(1-u)+.12*az();for(const q of [0,.10])tallo([o,[o[0]+cos(a+q)*l*b*.55,o[1]+l*.50,o[2]+sin(a+q)*l*b*.55],[o[0]+cos(a+q)*l*b*.86,o[1]+l*(1.02-.10*b),o[2]+sin(a+q)*l*b*.86]],w=>.0012*(1-.55*w),()=>['#6f8a3c','#7f9844','#5f7a34','#8f9a4a'][i%4],3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
// Quita los puntos que no cuentan: un trazo recto son dos, una curva, los que hagan falta.
function resume(t,e=.00075){const n=t.length/2;if(n<3)return t;const q=new Uint8Array(n);q[0]=q[n-1]=1;const pila=[[0,n-1]];while(pila.length){const [a,b]=pila.pop(),ax=t[a*2],az=t[a*2+1],dx=t[b*2]-ax,dz=t[b*2+1]-az,l=dx*dx+dz*dz;let m=0,k=-1;for(let i=a+1;i<b;i++){const X=t[i*2]-ax,Z=t[i*2+1]-az,f=l?lim((X*dx+Z*dz)/l,0,1):0,d=hypot(X-dx*f,Z-dz*f);if(d>m){m=d;k=i}}if(m>e){q[k]=1;pila.push([a,k],[k,b])}}const r=[];for(let i=0;i<n;i++)if(q[i])r.push(t[i*2],t[i*2+1]);return r}

export function crearPalito(K,M,A,S,B,al){
 const s={modo:'fuera',t:0},P={x:223.20,z:372.84,h:.05,vx:0,vz:0,v:0},cola=[];let esc=null,botones=null,motor=null,roza=null,frota=null
 const vara=new T.Mesh(rama(),B.mat);vara.name='La vara de dibujar';vara.castShadow=false;vara.receiveShadow=true;B.g.add(vara)
 const v=new T.Vector3(),w=new T.Vector3(),e1=new T.Vector3(),q0=new T.Quaternion(),ARR=new T.Vector3(0,1,0),alto=()=>K.camera.aspect<1
 // Cuando nadie la usa está clavada en una esquina de la tierra, como una bandera sin bandera. Recién clavada, tiembla.
 const CLAVO=[224.478,372.972],CIMA=[224.385,1.24,372.885];let tiembla=0
 const pon=(a,b,giro=0)=>{vara.position.set(...a);vara.quaternion.setFromUnitVectors(ARR,v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize());if(giro)vara.quaternion.multiply(q0.setFromAxisAngle(ARR,giro))}
 const planta=()=>{const k=.055*tiembla*sin(K.t*34);pon([CLAVO[0],tierra(...CLAVO)-.035,CLAVO[1]],[CIMA[0]+k,CIMA[1],CIMA[2]+k*.6],.9)};planta()
 const hinca=(ruido=true)=>{tiembla=1;if(ruido){M.sonar('palitoClava',{x:CLAVO[0],z:CLAVO[1],y:.1,fuerza:1.3,tono:.8});M.motas({x:CLAVO[0],y:.08,z:CLAVO[1]},{n:5,color:['#6d4e33','#8f6b46'],vel:.22,sube:.35,cae:5,roza:.5,dur:.5,tam:.006,crece:1,ancho:.012,alfa:1,forma:'trozo'})}}
 const limita=(x,z,m=.013)=>{x=lim(x,X0+m,X1-m);z=lim(z,ZN,Z1-m);const dx=x-tocon.x,dz=z-tocon.z,d=hypot(dx,dz)||1,r=A.falda(atan2(dx,dz))+.012;if(d<r){x=tocon.x+dx/d*r;z=max(ZN,tocon.z+dz/d*r)}return [x,z]}
 // Del dedo a la tierra: el rayo de la cámara contra el suelo, que no es plano.
 const apunta=(cx,cy)=>{const c=K.camera;v.set(cx,cy,.5).unproject(c).sub(c.position);let h=.06,x=0,z=0;for(let i=0;i<3;i++){const t=(h-c.position.y)/min(-.02,v.y);x=c.position.x+v.x*t;z=c.position.z+v.z*t;h=x>X0&&x<X1&&z>TIERRA.z&&z<Z1?tierra(x,z):.062}return [x,z]}
 const yo=(t,o={})=>M.dice('yo',t,{dur:1.5,...o})
 // ── Dibujar ──
 let trazo=null,pinchado=0
 const clava=()=>{S.hunde(P.x,P.z,.0066,.0125);M.sonar('palitoClava',{x:P.x,z:P.z,y:.1,fuerza:.8,tono:M.entre(.92,1.1)});P.pica=1}
 function empieza(x,z){P.x=x;P.z=z;P.h=0;trazo=[S.enX(x),S.enZ(z)];s.trazos++;clava();s.lx=x;s.lz=z}
 function sigue(x,z,dt){
  const dx=x-P.x,dz=z-P.z,l=hypot(dx,dz);if(l<.0011)return;const n=Math.ceil(l/.011),dt1=max(dt,.002),vx=dx/dt1,vz=dz/dt1
  for(let i=1;i<=n;i++){const a=P.x,b=P.z,X=P.x+dx/n,Z=P.z+dz/n;S.surca(a,b,X,Z,.90+.16*sin(s.metros*37));s.metros+=l/n;P.x=X;P.z=Z;B.empuja(X,Z,lim(vx,-2.4,2.4),lim(vz,-2.4,2.4),.0105,dt)}
  P.vx=vx;P.vz=vz;if(hypot(x-s.lx,z-s.lz)>.007){trazo.push(S.enX(x),S.enZ(z));s.lx=x;s.lz=z}}
 function acaba(){if(!trazo)return;if(hypot(P.x-s.lx,P.z-s.lz)>.002)trazo.push(S.enX(P.x),S.enZ(P.z));const t=resume(trazo);S.trazos.push(t);trazo=null;s.hecho=true;al.trazo(t)}
 // ── Borrar: con el penacho un poco, con las manos todo ──
 function soba(x,z,dt,k=.55,e=.62,fino=.0068){const dx=x-P.x,dz=z-P.z,l=hypot(dx,dz),n=max(1,Math.ceil(l/.012)),dt1=max(dt,.002),vx=dx/dt1,vz=dz/dt1;for(let i=1;i<=n;i++){P.x+=dx/n;P.z+=dz/n;S.alisa(P.x,P.z,l>.002?dx:P.vx,l>.002?dz:P.vz,l>.002?k:.2,e,fino)}
  if(l>.0015){P.vx=vx;P.vz=vz;B.empuja(P.x,P.z,vx*.8,vz*.8,.050*e,dt);s.polvo=(s.polvo||0)+l;if(s.polvo>.05){s.polvo=0;M.motas({x:P.x,y:.085,z:P.z},{n:2,color:['#b99468','#cfae83'],vel:.12,sube:.10,cae:-.02,roza:2.2,dur:.9,tam:.030,crece:2.4,suave:true,ancho:.04,alfa:.24})}}}
 const alisado=()=>{S.poda();s.hecho=true;al.poda()}
 // Darle la vuelta a la vara en la mano: por aquí pinta, por allí borra.
 function util(q){if(s.util===q||s.modo!=='dibuja')return;if(trazo)acaba();cola.length=0;s.util=q;s.abajo=false;pinta();M.sonar('soplido',{fuerza:.35,tono:1.7});M.luego(.20,()=>s.modo==='dibuja'&&M.sonar('palitoCoge',{x:P.x,z:P.z,y:.5,fuerza:.6}))}
 const pinta=()=>{for(const b of botones.children){const q=b.dataset.k===s.util||b.dataset.k==='palma'&&s.modo==='barre';b.setAttribute('aria-pressed',String(q));b.classList.toggle('va',q)}}
 // Todo a la vez: se baja, y a gatas de punta a punta. Un toque la acaba.
 function barre(){if(s.modo!=='dibuja')return;if(trazo)acaba();cola.length=0;s.abajo=false;s.util='palo';s.modo='barre';s.t=0;s.limpio=s.palmas=false;pinta();hinca();M.ojoNuevo=true;esc.ensenaSi(null,0);yo(M.elige(['¡Fuera todo!','¡Borrón y cuenta nueva!','A la porra todo.']),{dur:1.3})}
 function monta(){
  if(esc)return;esc=crearEscena(K,{clase:'jLoco tierra',salir:()=>vete()});botones=document.createElement('div');botones.className='mandos'
  botones.innerHTML=[['escoba','rastro','Q','Darle la vuelta al palito y borrar'],['palma','palma','E','Alisarlo todo con la mano']].map(([k,p,t,n])=>`<button data-k="${k}" aria-label="${n}" title="${n}">${picto(p)}<kbd>${t}</kbd></button>`).join('');esc.el.append(botones)
  for(const b of botones.children){b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('va');boton(b.dataset.k)};b.onpointerup=b.onpointercancel=e=>{e.stopPropagation();pinta()};b.onclick=e=>e.stopPropagation();b.oncontextmenu=e=>e.preventDefault()}}
 const boton=k=>{if(s.modo==='barre')s.prisa=true;else if(k==='escoba')util(s.util==='palo'?'escoba':'palo');else barre()}
 // ── Irse: de un salto, por encima ──
 function vete(){s.modo0=s.modo;if(s.modo==='sale'||s.modo==='fuera'){K.soltar();return}if(trazo)acaba();cola.length=0;s.abajo=false;if(s.modo==='barre'&&!s.limpio)alisado();if(!s.hecho||M.quieto){K.soltar();return}
  hinca();s.modo='sale';s.t=0;s.sx=K.p.x;s.sy=K.p.y;s.sz=K.p.z;centra();s.ex=lim(mez(SX,s.cx,.35),223.0,224.1);s.lado=s.cx>s.ex+.12?-1:1;s.sb=s.modo0==='barre'?1:0;botones.classList.remove('va');esc.ensenaSi(null,0);M.ojoNuevo=true;M.sonar('soplido',{fuerza:.5,tono:1.2})}
 // El centro de lo que se acaba de dibujar: ahí se mira al irse.
 const centra=()=>{let a=1,b=0;if(s.nuevos)for(const t of S.trazos.slice(-s.nuevos))for(let i=0;i<t.length;i+=2){a=min(a,t[i]);b=max(b,t[i])}s.cx=b>a?X0+(a+b)/2*TIERRA.l:P.x}
 const enReposo=()=>{const p=K.p;if(p.y>.3||p.z<FUERA-.3||s.modo!=='sale'){p.x=lim(p.x,222.9,224.3);p.z=FUERA}p.y=M.suelo(p.x,p.z)}
 function nuevo(){
  return motor={cine:true,s,despeja:1.3,con:b=>al.con?.(b),
   abrir(){
    monta();S.prepara();M.desdeAqui();const mesa=al.mesa?.()||0;al.abre?.()
    Object.assign(s,{modo:M.quieto?'dibuja':'coge',t:0,tt:0,x0:K.p.x,z0:K.p.z,g0:K.rumbo,util:'palo',baja:0,abajo:false,tiene:M.quieto,trazos:0,metros:0,hecho:false,mesa,px:mesa?X0+.44:223.6,ocio:0,saca:0,g:0,vuelta:0,prisa:false,toco:false,dijo:false,cayo:false,mira:null,charla:null,risa:0})
    Object.assign(P,{h:.05,vx:0,vz:0,v:0,pica:0});cola.length=0;if(P.x>224.4||P.z<372.5){P.x=223.2;P.z=372.84}
    M.ojoNuevo=true;pinta()
    esc.abrir({
     pulsa(r){if(s.modo==='coge'||s.modo==='salta'){/* Solo salta la llegada: la cámara aún no está arriba y no se sabría dónde pinta. */arranca();return}if(s.modo==='barre')s.prisa=true;if(s.modo!=='dibuja')return;if(s.charla){al.corta?.();return}const [x,z]=apunta(r.x,r.y),[a,b]=limita(x,z);if(hypot(a-x,b-z)>.34)return;s.abajo=true;cola.push([a,b,1])},
     mueve(r,e){const L=e?.getCoalescedEvents?.()||[],Q=L.length?L.map(o=>[o.clientX/innerWidth*2-1,1-o.clientY/innerHeight*2]):[[r.x,r.y]];if(s.modo!=='dibuja')return;if(s.abajo)for(const [cx,cy] of Q)cola.push([...limita(...apunta(cx,cy)),0]);else if(!r.tactil){const [x,z]=apunta(r.x,r.y);s.sobre=limita(x,z);s.raton=K.t}},
     suelta(){if(s.abajo){s.abajo=false;cola.push(null)}},
     tecla(k){if(s.modo==='coge'||s.modo==='salta'){if(k in TECLAS||k==='Space')arranca()}if(k==='KeyE'||k==='Enter')boton('palma');else if(k==='KeyQ')boton('escoba')},
     levanta(k){if(k==='Space'&&s.modo==='dibuja'&&s.util==='palo'&&!trazo&&!s.abajo&&!s.porTecla){empieza(P.x,P.z);acaba()}}})
    if(M.quieto)botones.classList.add('va')},
   tecla:e=>esc.tecla(e),
   avanzar(dt){return paso(dt)},encuadrar(_,dt){encuadra(dt)},
   cerrar(){if(trazo)acaba();cola.length=0;esc.cerrar();botones.classList.remove('va');roza?.corta();frota?.corta();roza=frota=null;enReposo();if(s.tiene)hinca(s.modo!=='sale'&&s.modo!=='barre');s.tiene=false;s.modo='fuera';s.manos=s.m0=s.m1=null;M.cuerpo(null);K.lente();K.anda(0,1/60);K.motion.seatMix=undefined;motor=null;al.cierra?.(s)}}}
 const arranca=()=>{s.modo='dibuja';s.t=0;s.tiene=true;M.ojoNuevo=true;botones.classList.add('va')}
 // ── En cada fotograma ──
 function paso(dt){
  const p=K.p,t=s.t+=dt,r=esc.raton,k=esc.teclas;s.tt+=dt;P.pica=max(0,(P.pica||0)-dt*7)
  if(s.modo!=='dibuja'){roza?.pon(0,1500,.04);if(s.modo!=='barre')frota?.pon(0,900,.04)}
  if(s.modo==='coge'){
   const X=224.43,Z=373.36,u=sv(t/.24);p.x=mez(s.x0,X,u);p.z=mez(s.z0,Z,u);p.y=M.suelo(p.x,p.z);if(t<.24)K.anda(min(3,hypot(X-s.x0,Z-s.z0)/.24),dt);K.rumbo+=M.vuelta(PI-K.rumbo)*(1-exp(-20*dt))
   if(t>.50&&!s.tiene){s.tiene=true;M.sonar('palitoSale',{x:CLAVO[0],z:CLAVO[1],y:.15});M.motas({x:CLAVO[0],y:.10,z:CLAVO[1]},{n:12,color:['#6d4e33','#a58158','#4d3624'],vel:.40,sube:.75,cae:5,roza:.6,dur:.8,tam:.008,crece:1,ancho:.018,alfa:1,forma:'trozo'})}
   if(t>.84){s.modo='salta';s.t=0;M.ojoNuevo=true;return paso(0)}cuerpo(dt);return 'idle'}
  if(s.modo==='salta'){
   const u=min(1,t/.24);p.x=SX;p.z=SZ-.02*(1-u);p.y=SY+.30*(1-u*u);K.rumbo+=M.vuelta(-.22-K.rumbo)*(t<.05?1:1-exp(-8*dt));K.motion.seatMix=sv(u*1.3)
   if(u>=1&&!s.cayo){s.cayo=true;M.sonar('culoTocon',{x:SX,z:SZ,y:.5});if(!M.quieto)M.golpe(.012)}
   if(t>.62){arranca();s.cayo=false;M.ojoNuevo=false}cuerpo(dt);return 'sit'}
  if(s.modo==='sale')return salta(dt)
  if(s.modo==='barre')return barriendo(dt)
  {s.vuelta=lim(s.vuelta+(s.util==='escoba'?1:-1)*dt/.30,0,1)
   // Las flechas: el palito anda solo y con espacio se levanta.
   let ax=0,az=0;for(const c in TECLAS)if(k[c]){ax+=TECLAS[c][0];az+=TECLAS[c][1]}const l=hypot(ax,az);s.kv=M.hacia(s.kv||0,l?1:0,l?6:16,dt)
   if(l&&!s.abajo){const V=(s.util==='palo'?.44:.62)*(.35+.65*s.kv),[x,z]=limita(P.x+ax/l*V*dt,P.z+az/l*V*dt),bajo=!k.Space;s.porTecla=true;s.raton=-9
    if(s.util==='palo'){if(bajo){if(!trazo)empieza(P.x,P.z);sigue(x,z,dt)}else{if(trazo)acaba();P.vx=(x-P.x)/dt;P.vz=(z-P.z)/dt;P.x=x;P.z=z;P.h=M.hacia(P.h,.05,16,dt)}}
    else{P.h=M.hacia(P.h,bajo?0:.05,16,dt);if(bajo){soba(x,z,dt);s.sobo=true}else{P.x=x;P.z=z}}}
   else if(s.porTecla){s.porTecla=false;if(trazo)acaba();if(s.sobo){s.sobo=false;alisado()}}
   // El ratón y el dedo: punto a punto, para que el principio del trazo no se pierda.
   const ox=P.x,oz=P.z,n=cola.filter(Boolean).length||1
   for(const q of cola){
    if(!q){if(s.util==='palo')acaba();else alisado();continue}
    if(s.util==='palo'){if(q[2]){if(trazo)acaba();empieza(q[0],q[1])}else if(trazo)sigue(q[0],q[1],dt/n)}
    else if(q[2]){P.x=q[0];P.z=q[1];P.h=0;P.vx=P.vz=0;soba(P.x,P.z,dt);M.sonar('alisa',{x:P.x,z:P.z,y:.1,fuerza:.5,tono:1.3})}else soba(q[0],q[1],dt/n)}
   cola.length=0;if(s.abajo&&s.util==='escoba'&&P.x===ox&&P.z===oz)soba(P.x,P.z,dt)
   if(!s.abajo&&!trazo&&!l){if(s.sobre&&K.t-(s.raton??-9)<9&&!r.tactil){const f=1-exp(-24*dt);P.x+=(s.sobre[0]-P.x)*f;P.z+=(s.sobre[1]-P.z)*f}P.h=M.hacia(P.h,s.util==='palo'?.040:.055,13,dt)}
   const V=hypot(P.x-ox,P.z-oz)/max(dt,.004);P.v=M.hacia(P.v,V,V>P.v?26:12,dt);const toca=P.h<.012
   // Lo que suena: roza mientras corre, y más agudo cuanto más deprisa.
   if(toca&&s.util==='palo'&&P.v>.02&&!roza||roza&&(s.tr-=dt)<0&&P.v>.02){roza?.corta();roza=M.suena('surcoRoce',{x:P.x,z:P.z,y:.1,vol:0});s.tr=5.2}
   if(toca&&s.util==='escoba'&&P.v>.02&&!frota||frota&&(s.tf-=dt)<0&&P.v>.02){frota?.corta();frota=M.suena('alisaRoce',{x:P.x,z:P.z,y:.1,vol:0});s.tf=5.2}
   const f=toca?min(1.25,.15+P.v*1.5)*sv(P.v/.05):0;roza?.pon(s.util==='palo'?f:0,1500+2600*min(1,P.v),.035);frota?.pon(s.util==='escoba'?f*.8:0,1400+2400*min(1,P.v),.05)
   if(toca&&s.util==='palo'&&P.v>.12&&(s.mota=(s.mota||0)-dt)<0){s.mota=.05+.05*random();M.motas({x:P.x,y:tierra(P.x,P.z)+.01,z:P.z},{n:2,color:['#6d4e33','#8f6b46','#4d3624'],vel:.10+.25*min(1,P.v),sube:.35,cae:5,roza:.5,dur:.45,tam:.0042,crece:1,ancho:.010,alfa:1,forma:'trozo'})}
   s.ocio=l||s.abajo?0:s.ocio+dt;esc.ensenaSi(!s.trazos&&s.util==='palo'?'desliza':null,dt,1.5,{tecla:'←→'})}
  p.x=SX;p.y=SY;p.z=SZ;K.motion.seatMix=1;s.g=M.hacia(s.g,lim(atan2(P.x-SX,P.z-SZ)*.78,-.66,.86),7,dt);K.rumbo+=M.vuelta(s.g-K.rumbo)*(1-exp(-18*dt))
  al.pinta?.(dt,s,P);cuerpo(dt);return 'sit'}
 // A gatas, de oeste a este, con las dos manos por delante. Luego se las sacude y vuelta a su sitio.
 const BZ=372.83,DUR=1.65
 function barriendo(dt){
  const p=K.p,t=s.t,u=lim((t-.30)/DUR,0,1),f=u*2*PI*3.5;if(s.prisa&&!s.limpio&&t>.12){s.t=.30+DUR;s.prisa=false}
  p.x=mez(222.36,223.98,u);p.z=BZ+.02*sin(f);p.y=M.suelo(p.x,p.z);K.rumbo=PI/2+.12*sin(f);K.motion.seatMix=0;s.f=f
  P.h=0;if(t>.22&&u<1)for(const l of [-1,1]){const q=s.manos?.[l<0?0:1];if(!q)continue;const [a,b]=[lim(q[0],X0+.03,X1-.03),lim(q[2],ZN,Z1-.03)],k=l<0?'m0':'m1',o=s[k]||[a,b],dx=a-o[0],dz=b-o[1],n=max(1,Math.ceil(hypot(dx,dz)/.03));for(let i=1;i<=n;i++)S.alisa(o[0]+dx*i/n,o[1]+dz*i/n,dx||.01,dz,.8,1.5);B.empuja(a,b,dx/dt*.6,dz/dt*.6,.07,dt);s[k]=[a,b];P.x=a;P.z=b}
  if(u>0&&u<1){K.anda(DUR?1.0:0,dt);if(!frota){frota=M.suena('alisaRoce',{x:p.x,z:BZ,y:.1,vol:0});s.tf=5.2}frota.pon(.75+.45*abs(cos(f)),900+700*abs(cos(f)),.05);if((s.mota=(s.mota||0)-dt)<0){s.mota=.055;M.motas({x:p.x+.42,y:.10,z:BZ+(random()-.5)*.4},{n:3,color:['#b99468','#cfae83','#a58158'],vel:.35,sube:.32,cae:.1,roza:1.6,dur:1.6,tam:.07,crece:2.6,suave:true,ancho:.12,alfa:.30})}}
  if(u>=1&&!s.limpio){s.limpio=true;s.m0=s.m1=null;s.t=.30+DUR;S.borra();s.hecho=true;al.poda(true);B.ensucia();frota?.pon(0,900,.1);M.sonar('palmaSuelo',{x:p.x,z:BZ,y:.1,fuerza:1})}
  const q=s.t-.30-DUR;if(q>.20&&!s.palmas){s.palmas=true;for(const [e,k] of [[.05,1],[.24,.8],[.42,.7]])M.luego(e,()=>{if(s.modo!=='barre')return;M.sonar('palma',{fuerza:.6*k,tono:M.entre(.9,1.05)});const g=M.enMi(0,0,0)&&K.p;M.motas({x:g.x+.24,y:.72,z:g.z},{n:4,color:['#cfae83','#e2c69d'],vel:.28,sube:.1,cae:.05,roza:1.5,dur:1.1,tam:.06,crece:2.4,suave:true,ancho:.06,alfa:.34})})}
  if(q>.92||s.prisa&&q>.1){M.calla('yo');s.modo='salta';s.t=0;s.prisa=false;s.cayo=false;s.tiene=true;P.x=223.3;P.z=372.84;P.h=.05;M.ojoNuevo=true;M.sonar('palitoSale',{x:CLAVO[0],z:CLAVO[1],y:.15,fuerza:.6});pinta();return paso(0)}cuerpo(dt);return 'idle'}
 // Un salto por encima de lo dibujado, media vuelta y a mirarlo.
 function salta(dt){const p=K.p,t=s.t,a=.16,D=.50,u=lim((t-a)/D,0,1);p.x=mez(s.sx,s.ex,u);p.z=mez(s.sz,FUERA,u);p.y=mez(s.sy,M.suelo(s.ex,FUERA),u)+.34*4*u*(1-u);K.motion.seatMix=(1-s.sb)*(1-sv(t/.18))
  const gira=sv((t-a-D-.12)/.30);K.rumbo=t<a+D+.12?K.rumbo+M.vuelta(atan2(s.ex-s.sx,1.4)-K.rumbo)*(1-exp(-12*dt)):s.gc+(PI-s.gc)*gira;if(t<a+D+.12)s.gc=K.rumbo
  if(u>=1&&!s.toco){s.toco=true;M.sonar('pasoSuelo',{x:p.x,z:p.z,y:.1,fuerza:1.1});M.golpe(.010);M.motas({x:p.x,y:.15,z:p.z},{n:6,color:['#d8c8a8','#c9b792'],vel:.5,sube:.12,cae:.1,roza:2.4,dur:.7,tam:.05,crece:2.2,suave:true,ancho:.14,alfa:.4})}
  if(t>a+D+.44&&!s.dijo){s.dijo=true;const q=al.frase?.(s);if(q)yo(q,{dur:1.9})}
  cuerpo(dt);if(t>a+D+1.75){s.toco=s.dijo=false;K.soltar()}return u<.04?'sit':'idle'}
 // ── El cuerpo ──
 const cara={ceja:0,contenta:0,aprieta:0,pasma:0,risa:0,saca:0,sesga:0}
 function cuerpo(dt){
  const p=K.p,pinta=trazo||s.abajo||s.porTecla?1:0;s.saca=M.hacia(s.saca,pinta&&s.util==='palo'&&P.v<.9?1:0,pinta?2.2:5,dt)
  if(s.modo==='coge'){const c=sv((s.t-.12)/.22),tira=sv((s.t-.44)/.12),ya=sv((s.t-.52)/.16),f=.52;cara.ceja=.3;cara.contenta=.5+.4*ya;cara.aprieta=.9*tira*(1-ya);cara.saca=cara.risa=cara.pasma=cara.sesga=0
   // Agarrar, hacer fuerza y que salga de golpe.
   M.cuerpo({agacha:.16*c+.20*tira*(1-ya),inclina:.30*c*(1-ya)-.10*ya,nuca:.12*c*(1-ya),giro:.10*c,firme:1,cara,vista:M.vista(CLAVO[0],mez(.1,.7,ya),CLAVO[1]),mano:l=>l<0?{k:c,...en3([mez(CLAVO[0],CIMA[0],f)-.02*ya,mez(.02,CIMA[1],f)+.02*tira*(1-ya)+.26*ya,mez(CLAVO[1],CIMA[2],f)+.14*ya]),rx:-.45,forma:'palo',fuera:.7}:{k:.6*c,x:.20,y:.52,z:.10,forma:'libre',fuera:.9}});return}
  if(s.modo==='barre')return gatea()
  if(s.modo==='sale'){const t=s.t-.16,v=lim(t/.50,0,1),vuela=sin(PI*v),cae=sv((t-.46)/.08)*(1-sv((t-.60)/.22)),mira=sv((t-.95)/.25),carga=s.t<.16?sv(s.t/.16):1-sv(t/.1);cara.ceja=.5;cara.contenta=.9;cara.risa=.5*vuela;cara.pasma=.35*vuela;cara.aprieta=cara.saca=0
   M.cuerpo({agacha:.30*carga+.55*cae-.10*vuela,inclina:.35*carga-.12*vuela+.30*cae+.20*mira,nuca:.18*mira,firme:.8,cara,pies:vuela>.02&&s.t<.75?[{y:.17*vuela,z:.19*vuela,punta:-.25*vuela},{y:.13*vuela,z:-.20*vuela,punta:.75*vuela}]:undefined,vista:mira>.1?M.vista(s.cx,.06,372.8):undefined,mano:l=>{const o=l<0?1:-1,k=max(vuela,.0);return mira>.05?{k:mira,x:l*.17,y:.50,z:.06,ry:0,forma:'puño',fuera:1.2,frente:.1}:{k:min(1,k*1.6),x:l*(.34+.05*o),y:1.12+.10*o,z:.10,rx:-2.4,forma:'abierta',fuera:1.2,alza:.5}}});return}
  cara.ceja=.15+.35*s.saca;cara.saca=.78*s.saca;cara.aprieta=.16*s.saca;cara.contenta=.45*(1-s.saca);cara.sesga=.2*s.saca*sin(K.t*.7);cara.pasma=0;cara.risa=s.risa=max(0,(s.risa||0)-dt*.5);if(s.mira){cara.contenta=.35+.5*s.risa;cara.ceja=.45}
  // Sentada: cuanto más lejos la punta, más se echa hacia delante, y la vara corre por la mano.
  const hx=SX-.13*cos(s.g),hz=SZ+.05+.13*sin(s.g),dx=P.x-hx,dz=P.z-hz,d=hypot(dx,dz)||1,L=lim(hypot(max(.04,d-.36),.52),.56,1.02),Y=mez(.62,.47,sv((d-.45)/.5)),H=sqrt(max(.01,L*L-Y*Y)),G=[P.x-dx/d*H,tierra(P.x,P.z)+P.h*.8+Y,P.z-dz/d*H],le=sv((d-.40)/.55),a=M.vuelta(atan2(dx,dz)-K.rumbo),mece=.012*sin(K.t*1.7)
  const gira=sin(PI*s.vuelta);G[1]+=.10*gira
  M.cuerpo({inclina:.10+.60*le+mece-.10*gira,giro:.5*a+.16*sv(a/.5),ladea:-.10*a,nuca:.10-.16*le-(s.mira?.10:0),firme:.9,cara,vista:gira>.2?undefined:s.mira?M.vista(...s.mira):M.vista(P.x,.06,P.z),
   mano:l=>l<0?{k:1,...en3(G),rx:-.75,ry:.25,rz:.9*gira,forma:'palo',fuera:.75,alza:.1}:{k:1,x:.13,y:.205,z:.23+.02*le,rx:-.3,forma:'abierta',fuera:.8}})}
 // A gatas: las manos abren y cierran, una detrás de otra. Después, en pie y a sacudírselas.
 function gatea(){const t=s.t,b=1-sv((t-.30-DUR-.02)/.24),ya=1-b,q=t-.30-DUR-.20,pal=ya*(.5+.5*cos(min(3,max(0,q)/.19)*2*PI)),f=s.f||0;cara.aprieta=.35*b;cara.contenta=.3+.6*ya;cara.ceja=.3;cara.saca=.5*b;cara.risa=.3*ya;cara.pasma=cara.sesga=0
  M.cuerpo({agacha:1.36*b,inclina:.98*b+.06*ya,nuca:-.42*b+.10*ya,giro:.22*sin(f)*b,ladea:.06*sin(f)*b,firme:1,cara,mano:l=>{const c=sin(f+(l<0?0:PI*.75));return ya>.35?{k:1,x:l*(.030+.085*pal),y:.80,z:.27,rx:-1.25,ry:-l*.2,rz:l*.35,forma:'abierta',fuera:.9}:{k:1,x:l*(.13+.13*(.5+.5*c)),y:.03,z:.36+.07*cos(f+(l<0?0:PI*.75)),rx:-1.4,ry:-l*.35*c,forma:'abierta',fuera:.8}}})}
 const en3=([x,y,z])=>{const [a,b,c]=M.enMi(x,y,z);return {x:a,y:b,z:c}}
 // ── La cámara y la vara, que va de la mano a la punta ──
 function encuadra(dt){
  const c=K.camera,v0=alto();c.updateMatrixWorld()
  if(s.modo==='coge')v0?M.camara([222.80,1.05,374.75],[224.28,.68,373.12],{fov:56,dt,k:5}):M.camara([222.86,.86,374.34],[224.18,.70,373.08],{fov:47,dt,k:5})
  else if(s.modo==='salta')v0?M.camara([223.0,1.25,374.85],[223.52,.72,372.3],{fov:50,dt,k:3}):M.camara([222.75,1.05,374.25],[223.55,.74,372.3],{fov:44,dt,k:3})
  else if(s.modo==='sale'){// El salto, de lado. Luego, por encima de su hombro, lo que se queda dibujado.
   const q=s.t>1.02,x=lim(s.cx,222.95,224.2),l=s.lado
   q?v0?M.camara([s.ex-1.15*l,1.75,374.75],[mez(x,s.ex,.6)+.02*l,.42,373.25],{fov:55,dt,k:3.4}):M.camara([s.ex-.98*l,1.62,374.55],[mez(x,s.ex,.36),.30,372.95],{fov:44,dt,k:3.4})
    :v0?M.camara([223.5-2.25*l,1.45,375.2],[223.5+.08*l,.76,373.05],{fov:62,dt,k:3}):M.camara([223.5-2.15*l,1.06,374.5],[mez(223.45,s.ex,.4),1.0,373.0],{fov:59,dt,k:3})}
  else if(s.modo==='barre'){const x=mez(222.75,224.25,lim((s.t-.30)/DUR,0,1)),e=s.t>.30+DUR?1:0;v0?M.camara([mez(223.5,x,.75)+.10,1.35,375.75],[x+.14*(1-e),.36+.20*e,372.8],{fov:50,dt,k:8}):M.camara([mez(223.5,x,.55),1.02+.08*e,375.1+.75*e],[mez(223.5,x,.80),.36+.30*e,372.78],{fov:36,dt,k:5+3*e})}
  else if(s.charla=al.vista?.(v0))M.camara(...s.charla.slice(0,2),{fov:s.charla[2],dt,k:3.6})
  else{
   // De frente y desde arriba: toda la tierra a la vista. En vertical solo cabe la mitad, y la cámara acompaña.
   // Si hay partida y le toca a quien juega, empieza por ahí.
   const a=c.aspect,W=v0?1.06:max(2.22,1.56*a);if(v0){const q=lim(s.mesa&&!s.trazos?s.mesa:P.x,X0+.44,X1-.44);if(!(s.abajo||trazo)){if(abs(q-s.px)>.14||s.va){s.va=abs(q-s.px)>.02;s.px=M.hacia(s.px,q,3.2,dt)}}else{const x=esc.raton.x;if(s.abajo&&abs(x)>.80)s.px=lim(s.px+(x>0?1:-1)*.55*(abs(x)-.80)/.2*dt,X0+.44,X1-.44);else if(s.porTecla)s.px=M.hacia(s.px,q,2.4,dt)}}
   else s.px=223.60
   const D=v0?3.0:2.75,f=2*Math.atan(W/2/D/a)*180/PI,x=v0?s.px:223.6;M.camara(v0?[x,2.62,374.42]:[x-.03,2.66,373.86],[x,.27,372.48],{fov:f,dt,k:s.t<.9&&!s.trazos?4:7})
   // La cámara se ha movido con el dedo quieto: la punta sigue debajo del dedo.
   if(v0&&s.abajo&&trazo){c.updateMatrixWorld();cola.push([...limita(...apunta(esc.raton.x,esc.raton.y)),0])}}
  if(s.modo==='barre'){K.player.root.updateMatrixWorld(true);s.manos=[0,1].map(i=>{M.mano('yo',i).localToWorld(w.set(0,-.07,0));return [w.x,w.y,w.z]})}
  // La vara. Después de mover la cámara, que las sombras y la mano ya están en su sitio.
  const mano=s.tiene&&s.modo!=='sale'&&s.modo!=='barre'
  if(mano){K.player.root.updateMatrixWorld(true);M.mano('yo',0).localToWorld(w.set(.004,-.052,.020))
   if(s.modo==='coge'){const dx=CIMA[0]-CLAVO[0],dy=CIMA[1],dz=CIMA[2]-CLAVO[1],l=hypot(dx,dy,dz);pon([w.x-dx/l*.64,w.y-dy/l*.64,w.z-dz/l*.64],[w.x,w.y,w.z],.9)}
   else if(s.modo==='salta')pon([w.x-.62,w.y-.36,w.z+.24],[w.x,w.y,w.z],.6)
   // De la punta a la mano. Con la vuelta dada, lo mismo por el otro extremo.
   else{const y=S.alto(P.x,P.z)+P.h-.006*(1-min(1,P.h/.02))-.010*(P.pica||0),d=e1.set(P.x-w.x,y-w.y,P.z-w.z),l=d.length();d.divideScalar(l);if(s.vuelta<=0)pon([P.x,y,P.z],[w.x,w.y,w.z],.6)
    else{const g=PI*sv(s.vuelta),c=cos(g),n=sin(g),k=hypot(d.x,d.z)||1,ux=-d.x/k*d.y,uy=k,uz=-d.z/k*d.y,ax=d.x*c+ux*n,ay=d.y*c+uy*n,az=d.z*c+uz*n,L=mez(l,1.262-l,sv(s.vuelta));pon([w.x+ax*L,w.y+ay*L,w.z+az*L],[w.x-ax,w.y-ay,w.z-az],.6)}}}
  s.hinca=mano;sombrea(mano&&s.modo!=='coge'&&s.modo!=='salta')}
 // Su sombra en la tierra: de la punta a donde cae la sombra de la mano, o de lo alto si está clavada.
 function sombrea(mano){const o=A.u.uSol.value,q=A.u.uPalo.value,y=max(.15,o.y);A.u.uSombra.value=sv((o.y-.12)/.25)*(s.modo==='coge'&&s.tiene||s.modo==='salta'?0:.62)
  if(mano){const h=P.h;q.set(P.x-o.x/y*h,P.z-o.z/y*h,w.x-o.x/y*(w.y-.06),w.z-o.z/y*(w.y-.06))}else q.set(CLAVO[0],CLAVO[1],CIMA[0]-o.x/y*(CIMA[1]-.06),CIMA[2]-o.z/y*(CIMA[1]-.06))}
 // Clavada, sin nadie: el temblor y su sombra. Se mira solo de cerca.
 const quieta=dt=>{if(motor&&s.tiene&&s.modo!=='sale'&&s.modo!=='barre')return;if(tiembla>0)tiembla=max(0,tiembla-dt*1.5);planta();sombrea(false)}
 return {s,P,vara,limita,apunta,quieta,entrar(){const m=nuevo();K.motor(m,'');m.abrir()},get abierto(){return !!motor}}
}
