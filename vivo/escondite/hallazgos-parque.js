// Los descubrimientos del parque: golpes en la chapa, cosquillas en un pie, una bola que se sacude, un ¡BU!, dos saltos a la vez y un hombre detrás de un palo.
// Como los de los lavabos (hallazgos.js), se juegan con una sola tecla o un dedo, y si no hay nadie también pasa algo.
import * as T from 'three'
import {sin,cos,PI,min,max,abs,exp,atan2,hypot,lim,sv,mez,vuelta,hacia,random,pulso,elige,viste,desmonta,testa} from './comun.js'
import {arrima,en,toque} from './hallazgos.js'
import {POSTURAS} from '../gente/posturas.js'
const POLVO=['#e2cda6','#cfb286','#f0e2c4']
export const plof=(M,x,z,n=22)=>{const q={x,y:M.suelo(x,z)+.05,z};M.motas(q,{n,color:['#fbf1da','#f0dfbd','#e6d0a6'],vel:1.35,sube:.75,cae:1.5,roza:2.6,dur:1.0,tam:.085,crece:2.6,suave:1,ancho:.16,alfa:.62});M.motas(q,{n:n>>1,color:['#b98f5c','#d8b98a'],vel:1.5,sube:1.9,cae:5.5,roza:.8,dur:.7,tam:.014,crece:1,suave:0,ancho:.18,alfa:1})}
// Las estrellas de quien se ha dado un culazo: una corona que da vueltas alrededor de la cabeza.
let corona=null
const estrellas=M=>corona||=(()=>{const m=M.prop('Estrellas del culazo',({sumar})=>{for(let i=0;i<5;i++){const e=new T.Shape();for(let k=0;k<10;k++){const a=k/10*2*PI,r=k%2?.017:.040;k?e.lineTo(sin(a)*r,cos(a)*r):e.moveTo(sin(a)*r,cos(a)*r)}const g=new T.ExtrudeGeometry(e,{depth:.010,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1});g.deleteAttribute('uv');g.translate(0,0,-.005);g.rotateY(PI/2+i/5*2*PI);sumar(g,i%2?'#ffe27a':'#ffc82e',.235*cos(i/5*2*PI),.018*sin(i*2.4),-.235*sin(i/5*2*PI))}},M.lustre,false);m.visible=false;M.K.scene.add(m);return m})()
export function marea(M,i,t,dura=1.5){const m=estrellas(M),u=sv(t/.18)*(1-sv((t-dura+.3)/.3));m.visible=u>.01;if(!m.visible)return;M.cabezaDe(i).localToWorld(m.position.set(0,.27,-.02));m.scale.setScalar(1.28*u);m.rotation.set(.16*sin(t*3.1),-t*4.6,.16*cos(t*3.1))}
export const calma=()=>{if(corona)corona.visible=false}
// Alguien canal abajo: acelera con la pendiente, sale por la boca y cae en la arena. `p` es el punto de apoyo.
export function bajada(C,z0,v0=1.2,suelo=.133){
 const q={z:z0,v:v0,aire:0,cae:C.cae(z0),fin:false,vuela:false,p:C.F(0,C.y(z0),z0)}
 q.avanza=dt=>{
  if(q.fin)return q
  if(!q.vuela){q.cae=C.cae(q.z);q.v=min(5.4,q.v+dt*9*(sin(q.cae)-.20*cos(q.cae)));q.z+=q.v*cos(q.cae)*dt;q.p=C.F(0,C.y(q.z),q.z);if(q.z>=C.fin){q.vuela=true;q.lejos=min(1.05,.30+.18*q.v)}}
  else{q.aire+=dt;const u=lim(q.aire/.34),y0=C.y(C.fin);q.p=C.F(0,mez(y0,0,u*u)+.10*sin(PI*u),C.fin+q.lejos*u);q.p[1]=mez(q.p[1],suelo,u*u);q.cae=mez(q.cae,0,u);if(u>=1)q.fin=true}
  return q}
 return q}
// Un trasto pequeño que rueda, cae o cuelga: se hace una vez y se guarda escondido.
const trastos={}
function trasto(M,k,hace){if(trastos[k])return trastos[k];const m=M.prop(k,hace);m.visible=false;M.K.scene.add(m);return trastos[k]=m}
export const pelotaTenis=M=>trasto(M,'Pelota de tenis del tobogán',({bola,aro,curva})=>{bola('#cfe04a',0,0,0,.036);const P=[];for(let i=0;i<=26;i++){const a=i/26*2*PI,w=.60*cos(2*a);P.push([.0368*cos(w)*cos(a),.0368*sin(w),.0368*cos(w)*sin(a)])}curva('#f7f5e6',.0024,P,4)})
export const calcetin=M=>trasto(M,'Calcetín perdido',({sumar})=>{const f=(P,c,h,z)=>{const e=new T.Shape();P.forEach(([x,y],i)=>i?e.lineTo(x,y):e.moveTo(x,y));const g=new T.ExtrudeGeometry(e,{depth:h,bevelEnabled:true,bevelSize:.007,bevelThickness:.006,bevelSegments:2});g.deleteAttribute('uv');sumar(g,c,0,0,-h/2)};f([[-.036,0],[.036,0],[.038,-.13],[.062,-.165],[.092,-.178],[.098,-.205],[.070,-.222],[.010,-.215],[-.030,-.185],[-.038,-.13]],'#f4efe2',.016);for(const y of [-.018,-.042])f([[-.040,y],[.040,y],[.040,y-.012],[-.040,y-.012]],'#d9483f',.022);f([[.064,-.172],[.092,-.180],[.097,-.204],[.072,-.219],[.056,-.216]],'#c9b896',.020)})
// Una pluma de gaviota, de las que hay por todo el camping: nace en la mano (el cero) y apunta hacia +y.
export const pluma=M=>trasto(M,'Pluma de gaviota',({sumar,curva})=>{
 const eje=u=>[.030*u*u,.36*u,0],P=[];for(let i=0;i<=12;i++)P.push(eje(i/12));curva('#efe8d8',.0030,P.slice(0,8),14);curva('#efe8d8',.0016,P.slice(7),8)
 // Las barbas, tira a tira: blancas abajo, grises por el filo y la punta casi negra.
 for(const s of [-1,1])for(let i=0;i<17;i++){const u=.16+.84*i/17,v=u+.075,w=(s>0?.030:.021)*Math.pow(sin(PI*lim((u-.10)/.95)),.55),[x0,y0]=eje(u),[x1,y1]=eje(min(1,v)),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x0,y0,0,x0+s*w,y0+.022,.004,x1+s*w*.9,y1+.018,.004,x1,y1,0],3));g.setIndex(s>0?[0,1,2,0,2,3,0,2,1,0,3,2]:[0,2,1,0,3,2,0,1,2,0,2,3]);g.computeVertexNormals();sumar(g,u>.80?'#4b5257':(s>0?i%4===3:0)?'#c3cacd':i%2?'#fbfaf5':'#eef0ee')}})
const ARRIBA=new T.Vector3(0,1,0),v1=new T.Vector3(),v2=new T.Vector3()
// De la mano a donde se diga: la pluma siempre sale de los dedos y la punta va a lo suyo.
function empluma(M,m,k,punta){m.visible=k>.02;if(!m.visible)return;const w=M.mano('yo',0);w.updateWorldMatrix(true,false);w.localToWorld(v1.set(0,-.045,.018));m.position.copy(v1);v2.set(...punta).sub(v1);const l=v2.length();m.quaternion.setFromUnitVectors(ARRIBA,v2.divideScalar(l||1));m.scale.setScalar(k*min(1.12,l/.36))}
export const lagartija=M=>trasto(M,'Lagartija del murete',({bola,curva,sumar})=>{const c='#7d8a4a';curva(c,.0095,[[0,.012,-.050],[.004,.013,-.015],[-.003,.013,.030]],6);bola(c,-.003,.014,.046,.0105,.0080,.017);curva(c,.0055,[[0,.011,-.050],[.012,.009,-.085],[-.004,.008,-.120],[.010,.006,-.155]],5);for(const s of [-1,1]){curva(c,.0034,[[s*.006,.011,.022],[s*.026,.010,.032],[s*.032,.003,.044]],4);curva(c,.0034,[[s*.006,.011,-.030],[s*.027,.010,-.034],[s*.034,.003,-.022]],4);bola('#20241a',s*.0085-.003,.0185,.050,.0026)}curva('#a9b46a',.0030,[[0,.0215,-.050],[.004,.0225,-.015],[-.003,.0215,.034]],4)})

// ── El tobogán: tres palmadas en la chapa y lo que hay arriba baja solo ──
export function tobogan(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),C=r.canal,g=r.busca.g,L=[r.z0,r.z0+.20,r.z0+.46],bola=pelotaTenis(M);let n=0,golpe=0,z=r.z0,ay=0,B=null,sent=0
 const pega=()=>{if(s.f!=='toca'||s.tf<.36&&n)return;n++;golpe=1;const [x,,q]=C.F(-.30,0,3.05);M.sonar('esc:chapa',{x,z:q,y:.9,tono:.96+.05*n,fuerza:.9+.1*n});capa.ruido(['¡BOM!','¡BOM, BOM!','¡BOOOOM!'][n-1],{pan:-.42+.12*n,alto:.60-.10*n,cerca:.6+.2*n,dura:.9});capa.esc.pista(null);if(!M.quieto)M.golpe(.010+.010*n)
  for(const q of [3.2,2.4,1.6]){const [a,y,c]=C.F(0,C.y(q)-.07,q);M.motas({x:a,y,z:c},{n:5,color:POLVO,vel:.18,sube:-.1,cae:1.6,roza:1.4,dur:.8,tam:.026,crece:1.6,suave:1,alfa:.5})}
  if(o){ay=1;M.sonar('esc:ay',{x:b.p.x,z:b.p.z,y:2.4,delay:.13,tono:1+.07*n});M.dice(o.i,['¡Ay!','¡Ay, ay!','¡Aaaaaah!'][n-1],{dur:.85,voz:false})}
  else if(n===2)M.sonar('esc:posa',{x,z:q,y:2,fuerza:9,tono:.5,delay:.25})
  pasa(n>2?'baja':'toca')}
 const pon=()=>{const c=B?B.cae:C.cae(z),p=B?B.p:C.F(0,C.y(z),z);b.p.x=p[0];b.p.z=p[2];if(b.orden)Object.assign(b.orden,{y:p[1],fijo:true,rumbo:C.F.g,mira:null});b.pose.postura=r.postura({cae:c,pie:B?0:.25+.75*ay,tapa:B?0:1-ay,vuela:B?1:0,rie:0,encoge:B?.35:1})}
 return {pulsa:pega,abre(){if(o){o.actua=true;b.yaw=C.F.g}},cierra(){bola.visible=false;calma()},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('toca')}
   golpe=max(0,golpe-dt*3.4);ay=max(0,ay-dt*1.5)
   if(s.f==='toca'){capa.esc.ensenaSi('toca',dt,n?.8:.6);z=hacia(z,L[n]??L[2],7,dt)}
   if(s.f==='baja'){
    if(!B&&s.tf>.30){B=bajada(C,o?z:.9,1.3,M.suelo(C.F(0,0,C.fin+.8)[0],C.F(0,0,C.fin+.8)[2]));M.sonar('slide',{x:C.F(0,0,2)[0],z:C.F(0,0,2)[2],y:1,fuerza:o?1.4:.6});if(!o)bola.visible=true}
    if(B){B.avanza(dt);if(!o){const p=B.p,h=B.fin?0:0;bola.position.set(p[0],p[1]+.040,p[2]);bola.rotation.x+=B.v*dt*14}
     if(B.fin){pasa('suelo');const p=B.p;if(o){plof(M,p[0],p[2],26);M.sonar('esc:pisa',{x:p[0],z:p[2],fuerza:2,tono:.7});M.sonar('esc:uf',{x:p[0],z:p[2],y:.6});capa.ruido('¡PLOF!',{pan:-.30,alto:.62,cerca:1});if(!M.quieto)M.golpe(.03);b.pose.tardaPostura=.10;if(b.orden)b.orden.y=undefined;b.pose.postura=null}else{s.v=1.2;M.sonar('esc:posa',{x:p[0],z:p[2],fuerza:8,tono:.6});M.dice('yo','Una pelota de tenis. ¡Ni rastro!',{dur:1.6})}}}}
   if(s.f==='suelo'){
    if(o){
     // Sentado en la arena, con los ojos dando vueltas; y luego se levanta sacudiéndose el culo.
     if(s.tf<1.0)b.pose.postura=s.po||={hace:(J,q)=>r.sentado(J,q),clave:'escPlof',ya:true};else if(!s.alza){s.alza=true;b.pose.tardaPostura=.35;b.pose.postura=null;if(b.orden)Object.assign(b.orden,{rumbo:atan2(K.p.x-b.p.x,K.p.z-b.p.z),mira:undefined});M.gesto(o.i,'risa',1.4);M.gesto('yo','risa',1.2)}
     marea(M,o.i,s.tf,1.25);if(s.tf>2.1)return true}
    else{const d=C.F.en(sin(1.3*s.tf)*.12,C.fin+B.lejos+.55*(1-exp(-2.2*s.tf)));bola.position.set(d[0],M.suelo(...d)+.036+.10*abs(sin(s.tf*9))*exp(-4*s.tf),d[1]);bola.rotation.x+=3*exp(-2.2*s.tf)*dt*6;if(s.tf>1.6)return true}}
   if(o&&s.f!=='suelo')pon()
   // Los ojos y el cuerpo siguen lo que baja.
   if(s.f==='baja'||s.f==='suelo'){const p=B?B.p:C.F(0,0,2);K.rumbo+=vuelta(atan2(p[0]-K.p.x,p[2]-K.p.z)-K.rumbo)*(1-exp(-8*dt))}
   const w=s.f==='toca'?sv(s.t/.4):s.f==='baja'?1-sv((s.tf-.2)/.3):0,a=1-golpe,k=golpe>0?pulso(1-golpe,0,.12,.2,.75):0
   viste(M,{agacha:.06*w+.10*k,inclina:.10*w+.24*k,nuca:-.12*w,giro:-.22*k,cara:{ceja:.6,contenta:.5+.4*(s.f==='suelo'),pasma:s.f==='baja'?.8:0,aprieta:.4*k},mano:h=>w<.01?null:h<0?{k:w,x:mez(-.17,-.10,k),y:mez(1.12,.672,k),z:mez(.14,.395,k),rx:mez(-2.1,-.35,k),forma:'abierta',fuera:.6}:{k:.75*w,x:.20,y:.62,z:.36,rx:-1.0,forma:'borde',fuera:.6}})
   return false},
  camara(dt,alto){
   const u=s.f==='baja'&&B?sv((B.z-1.2)/2.8):s.f==='suelo'?1:0;s.u=hacia(s.u||0,u,6,dt)
   // En vertical, desde el pie de la rampa: lo que baja, baja hacia la cámara.
   const e=alto?C.F(-.12,1.50-.20*s.u,C.fin+mez(1.30,3.55,s.u)):C.F(mez(3.6,2.85,s.u),1.58-.50*s.u,mez(2.0,4.1,s.u)),m=alto?C.F(-.34,mez(1.36,.50,s.u),mez(2.4,4.7,s.u)):C.F(-.1,mez(1.36,.60,s.u),mez(1.72,4.02,s.u));M.camara(e,m,{fov:(alto?64:45)+3*s.u,dt,k:s.f==='llega'?4.5:8})}}
}}

const tobillo=r=>{let m=null;r.traverse(o=>{if(o.name==='tobillo')m=o});return m}
// ── La torre: por el borde de la plataforma asoma un pie ──
export function torre(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g,F=r.marco,cal=calcetin(M),plu=pluma(M);let k=0,rie=0,son=0
 // La planta del pie de verdad, esté dando coces o no.
 const suela=new T.Vector3(),pie=()=>{const w=b.actor.piernas?.[1]?.tobillo||s.tob||(s.tob=tobillo(b.actor.root));w.getWorldPosition(suela);return [suela.x-.02,suela.y-.045,suela.z]}
 return {abre(){if(o){o.actua=true;pon(0)}else{cal.visible=true;const [x,y,z]=F(.12,1.668,-.80);cal.position.set(x,y,z);cal.rotation.set(0,F.g+PI/2,0)}},cierra(){cal.visible=plu.visible=false},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('cosq')}
   if(s.f==='cosq'){
    const a=k;k=lim(k+dt*(s.abajo?(o?.62:.9):-.45));capa.esc.ensenaSi(s.abajo||k>.3?null:'manten',dt,.7)
    if(o&&s.abajo&&(son-=dt)<0){son=.62-.2*k;M.sonar(k>.42?'esc:cosquillas':'esc:aguanta',{x:b.p.x,z:b.p.z,y:2,fuerza:.8+.7*k,tono:1+.12*k});if(k>.42)capa.ruido(elige(['¡ja, ja!','¡ji, ji, ji!','¡no, no!']),{pan:(s.lado=-(s.lado||1))>0?.60+.1*random():-.10-.1*random(),alto:.09+.10*random(),cerca:.4+.5*k,dura:.8})}
    if(!o&&s.abajo&&(son-=dt)<0){son=.4;M.sonar('esc:roza',{fuerza:.8,tono:1.2})}
    if(k>=1){if(o){pasa('rinde');M.dice(o.i,'¡Para, para, que me rindo!',{dur:1.5});M.sonar('esc:revienta',{x:b.p.x,z:b.p.z,y:2,tono:1.15})}else{pasa('calcetin');M.sonar('esc:roza')}}}
   if(s.f==='rinde'){if(o)k=max(0,1-s.tf*.4);if(s.tf>.85){pasa('borde');M.gesto('yo','risa',1.5);b.pose.tardaPostura=.30;b.pose.postura=s.po={hace:POSTURAS.bordillo,clave:'escBorde',ya:false,patea:0,paso:0,rie:1,mira:1};M.luego(.25,()=>M.sonar('risita',{x:b.p.x,z:b.p.z,y:2}))}}
   // Se sienta en el borde, colorado y con los pies colgando: mejor sitio para reírse no hay.
   if(s.f==='borde'){const u=sv(s.tf/.35),q=F(.06,1.662,mez(-.66,-.655,u));b.p.x=q[0];b.p.z=q[2];if(b.orden)Object.assign(b.orden,{y:q[1],rumbo:F.g+PI,fijo:true,mira:undefined});s.po.patea=.8*sv((s.tf-.3)/.4);s.po.paso+=dt*8;s.po.rie=1-.5*sv((s.tf-1.2)/.5);if(s.tf>1.9)return true}
   if(s.f==='calcetin'){const u=lim(s.tf/.42),[x,y,z]=F(.12,1.668,-.80),e=.10,[a,,c]=F(.02,0,-1.24);if(u<1)cal.position.set(mez(x,a,u),mez(y,1.52,u*u),mez(z,c,u));else{if(!s.c){s.c=1;M.sonar('esc:sabana',{tono:1.6,fuerza:.6});M.dice('yo','¡Puaj! ¡Un calcetín!',{dur:1.4});M.gesto('yo','susto',.9)}const H=K.player.head;if(cal.parent!==H){H.add(cal);cal.position.set(.02,.40,.10);cal.rotation.set(-.9,.4,1.5)}}
    if(s.tf>1.9){M.K.scene.add(cal);cal.visible=false;return true}}
   if(o&&(s.f==='llega'||s.f==='cosq'||s.f==='rinde'))pon(k)
   const w=s.f==='cosq'?sv(s.tf/.55):s.f==='rinde'?1:s.f==='borde'||s.f==='calcetin'?1-sv(s.tf/.45):0,q=s.abajo?1:0;s.q=hacia(s.q||0,q,9,dt)
   // Del bolsillo sale la pluma, y arriba, a la planta del pie.
   const saca=sv((w-.18)/.5),P=o?pie():F(.10,1.58,-.78),m=.030*s.q;empluma(M,plu,sv((w-.12)/.2),[P[0]+m*.5*sin(s.t*29),P[1]-.012-.05*(1-s.q)*saca-.9*(1-saca),P[2]+m*sin(s.t*23)-.06*(1-s.q)])
   // De puntillas y con el brazo estirado: los dedos corretean por la planta.
   viste(M,s.f==='borde'&&w<.01?null:{agacha:-.02*w,inclina:-.05*saca,nuca:-.40*max(saca,s.f==='borde'?.8:0),pies:w>.3?[{x:0,y:.045*saca,z:0,punta:.5*saca},{x:0,y:.045*saca,z:.02,punta:.5*saca}]:null,cara:{contenta:.6+.4*k,ceja:.5,saca:.4*s.q,risa:.4*k,pasma:s.f==='calcetin'?.6:0},mano:h=>w<.01?null:h<0?{k:min(1,w*3),x:mez(-.20,-.06,saca)+.012*s.q*sin(s.t*23),y:mez(.60,1.165,saca)+.010*s.q*sin(s.t*29),z:mez(-.03,.285,saca),rx:mez(0,-2.75,saca),forma:'pinza',fuera:.7}:{k:.8*w,x:.21,y:.92,z:.22,rx:-1.6,forma:'abierta',fuera:.6}})
   return false},
  camara(dt,alto){
   // De perfil, los dos pisos a la vez: ella de puntillas y, arriba, quien ya no puede más.
   const q=s.f==='borde'?1:0;s.e=hacia(s.e||0,q,6,dt);M.camara(alto?F(-3.2,1.50,-.95):F(-2.62,1.46,-1.22),F(0,mez(1.46,1.64,s.e),alto?-.80:mez(-.80,-.96,s.e)),{fov:(alto?60:40)-3*k+7*s.e,dt,k:s.f==='llega'?4.5:7})}}
 function pon(q){rie=hacia(rie,q>.42?1:0,6,.033);b.pose.postura=r.postura({cosq:q,rie,tapa:q>.55?0:1})}
}}

// ── La bola: se zarandea hasta que cae el murciélago ──
export function bola(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g;let k=0,son=0,nota=0,cae=0,fase=0
 return {abre(){if(o)o.actua=true},cierra:calma,
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt)){pasa('mueve');if(o)M.dice(o.i,'Soy un murciélago. No me ves.',{dur:1.8})}}
   if(s.f==='mueve'){
    k=lim(k+dt*(s.abajo?.58:-.35));if(o)capa.esc.ensenaSi(s.abajo||k>.3?null:'manten',dt,1.2);else capa.esc.ensenaSi(s.abajo||k>.3?null:'manten',dt,.7)
    if(s.abajo&&(son-=dt)<0){son=o?.40-.12*k:.20;if(o){M.sonar('esc:barras',{fuerza:.6+.7*k,tono:.95+.12*k});capa.ruido(elige(['¡clin, clan!','¡clan!','¡tilín!']),{pan:(s.lado=-(s.lado||1))*(.50+.16*random()),alto:.10+.12*random(),cerca:.3+.6*k,dura:.7});if(k>.35)M.sonar('risita',{x:r.x,z:r.z,y:.6,tono:1.2,fuerza:.9})}else{M.sonar('xilo',{tono:2**([0,4,7,12,7,4,0,5,9,12,16,12][nota++%12]/12),fuerza:.9})}if(!M.quieto)M.golpe(.004+.008*k)}
    if(k>=1){if(o){pasa('cae');M.sonar('esc:susto',{x:r.x,z:r.z,y:.7,tono:1.1});M.dice(o.i,'¡Uaaaah!',{dur:.8,voz:false})}else{pasa('nadie');M.dice('yo','¡Suena como un xilófono!',{dur:1.6})}}}
   if(s.f==='nadie'&&s.tf>1.5)return true
   if(s.f==='cae'){cae=sv(s.tf/.20);if(s.tf>.20){pasa('suelo');M.ojoNuevo=true;desmonta(b,true);const [x,z]=r.caido;M.plantar(o.i,x,z,{rumbo:r.caidoG,fijo:true});plof(M,x,z,34);M.sonar('esc:pisa',{x,z,fuerza:2.2,tono:.65});capa.ruido('¡PLOF!',{pan:.1,alto:.58,cerca:1});if(!M.quieto)M.golpe(.035);b.pose.postura=s.po={hace:(J,q)=>r.sentado(J,q),clave:'escPlof',ya:true}}}
   if(s.f==='suelo'){marea(M,o.i,s.tf,1.4);if(s.tf>.55&&!s.d){s.d=1;M.dice(o.i,'¡Los murciélagos no juegan!',{dur:1.6});M.gesto('yo','risa',1.6)}if(s.tf>1.5&&!s.alza){s.alza=1;b.pose.tardaPostura=.35;b.pose.postura=null;M.gesto(o.i,'risa',1)}if(s.tf>2.35)return true}
   if(o&&(s.f==='llega'||s.f==='mueve'||s.f==='cae')){if(b.orden)Object.assign(b.orden,{y:r.y-.34*cae,rumbo:r.g,fijo:true,mira:null});fase+=dt*(2.1+5*k);b.pose.postura=r.postura({fase,mece:.05+.42*k,rie:sv((k-.3)*2),tapa:s.f==='cae'||k>.45?0:1})}
   const w=s.f==='mueve'?sv(s.tf/.3):s.f==='cae'?1-sv(s.tf/.2):0,z=s.abajo?sin(s.t*21)*(.35+.65*k):0
   viste(M,{agacha:.10*w,inclina:w*(.10+.10*z),fondo:.035*z*w,nuca:-.04*w,cara:{aprieta:.6*w*(s.abajo?1:0),contenta:.6,ceja:.4,pasma:s.f==='cae'||s.f==='suelo'&&s.tf<.4?.9:0},mano:h=>{if(w<.01)return null;const P=M.enMi(...r.palo(h<0?1.10:.90));return {k:w,x:P[0],y:P[1],z:P[2]-.018,rx:-1.5,rz:h*-.35,forma:'barra',fuera:.7}}})
   return false},
  camara(dt,alto){const q=r.plano(alto,s.f==='suelo');M.camara(q.ojo,q.mira,{fov:q.fov-3*k*(s.f==='mueve'),dt,k:s.f==='llega'?4.5:8})}}
}}

// ── El murete: se asoma despacio, se coge aire… y al soltar, ¡BU! ──
export function murete(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g,F=r.marco,lag=lagartija(M);let u=0,bu=0,tarde=0
 const grita=()=>{pasa('bu');M.sonar('esc:bu',{fuerza:1.2});capa.grita('¡BU!');M.luego(.62,()=>capa.grita(''));capa.esc.pista(null);if(!M.quieto)M.golpe(.045);if(o){b.pose.tardaPostura=.09;b.pose.postura=null;M.sonar('esc:susto',{x:r.x,z:r.z,y:.8,delay:.10,tono:1.12})}else{lag.visible=true;M.sonar('esc:roza',{delay:.1,tono:1.6})}}
 return {abre(){if(o)o.actua=true},cierra(){lag.visible=false;capa.grita('')},
  suelta(){if(s.f==='asoma'){if(u>.80)grita();else if(u>.35&&o&&!s.eh){s.eh=1;M.dice(o.i,'¿Eh? ¿Quién anda?',{dur:.9})}}},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('asoma')}
   if(s.f==='asoma'){
    const a=u;u=lim(u+dt*(s.abajo?.92:-1.6));if(s.abajo&&a<.02)M.sonar('esc:roza',{fuerza:.5});if(u>.95&&s.abajo){if(!s.lleno){s.lleno=1;M.sonar('esc:boquea',{fuerza:.6,tono:1.3})}tarde+=dt}
    capa.esc.ensenaSi(u>.95?'suelta':s.abajo||u>.2?null:'manten',dt,u>.95?.1:.6)
    // Si te lo piensas demasiado, el susto te lo llevas tú.
    if(o&&tarde>1.15){pasa('alreves');M.sonar('esc:bu',{x:r.x,z:r.z,y:.5,tono:1.25});capa.grita('¡BU!',true);M.luego(.62,()=>capa.grita(''));b.pose.tardaPostura=.09;b.pose.postura=null;M.gesto('yo','susto',1.2);M.sonar('esc:susto',{delay:.12});if(!M.quieto)M.golpe(.045)}}
   const alr=s.f==='alreves'
   if(s.f==='bu'||alr){
    bu=s.tf;if(o){
     // Del suelo al cielo sin pasar por en medio: brazos, piernas y pelo cada uno por su lado.
     const T1=.62,q=lim(bu/T1),h=alr?.0:.62*4*q*(1-q),e=pulso(bu,0,.08,.46,.70),[x,z]=[r.x,r.z];if(b.orden)Object.assign(b.orden,{y:q<1?M.suelo(x,z)+h:undefined,rumbo:r.salto,fijo:true,mira:null})
     if(q>=1&&!s.cae){s.cae=1;plof(M,x,z,16);M.sonar('esc:pisa',{x,z,fuerza:1.8});M.dice(o.i,alr?'¡Te he asustado yo a ti!':elige(['¡Qué susto me has dado!','¡Casi se me sale el corazón!']),{dur:1.5});if(!alr)M.gesto('yo','risa',1.5)}
     M.pose(o.i,e>.01?{agacha:alr?0:-.03,mano:h=>({k:e,x:h*.36,y:1.12+.03*sin(bu*40),z:.10,rx:-2.4,rz:h*.6,forma:'abierta',fuera:1}),pies:alr?null:[{x:.16*e,y:.10*e,z:.10*e,punta:.4*e},{x:.16*e,y:.06*e,z:-.08*e,punta:.5*e}],cara:{pasma:alr?0:1,ceja:1,risa:alr?.8:0,contenta:alr?1:0}}:q>=1?{agacha:.30*pulso(bu,.60,.66,.72,.95),cara:{contenta:1,risa:.6*sv((bu-1)/.3)}}:null)}
    else{const q=lim((bu-.10)/.75),[x,y,z]=F(.02+.12*sin(q*16)*(1-q),.471,mez(.35,-1.6,q));lag.visible=bu>.10&&q<1;lag.position.set(x,y,z);lag.rotation.y=F.g+PI+.35*cos(q*16);if(bu>.6&&!s.d){s.d=1;M.dice('yo','Nadie. Bueno, una lagartija.',{dur:1.5})}}
    if(bu>2.0)return true}
   if(o&&s.f==='llega'||o&&s.f==='asoma')b.pose.postura=r.postura({tapa:1,gira:s.eh&&s.tf>.2?.2*sin(s.t*3):.1,cuca:0,rie:.4*sv(u*2-1)})
   const v=s.f==='asoma'||s.f==='llega'?sv(u):1-sv((bu-.55)/.3),gr=s.f==='bu'?pulso(bu,0,.06,.45,.62):0,as=alr?pulso(bu,.03,.12,.5,.8):0,q=s.abajo&&u>.9?1:0
   viste(M,{agacha:.16*v,inclina:.86*v*(1-.35*gr)+.10*gr-.95*as,fondo:-.04*v,nuca:-.30*v-.10*gr,cara:{hincha:.9*q,contenta:.6,ceja:.6*v,aprieta:.2*v,pasma:.8*gr+as,jadea:gr+.8*as,risa:s.f==='bu'&&bu>.7?.7:.6*gr+.3*as},
    // Una mano en el remate de ladrillo; y al gritar, dos garras.
    mano:h=>{if(as>.02)return {k:as,x:h*.24,y:1.0,z:.18,rx:-2.0,forma:'abierta',fuera:.9};if(gr>.02)return {k:gr,x:h*.30,y:1.02,z:.50,rx:-2.3,forma:'cuenco',fuera:1};if(v<.05)return null;const P=M.enMi(...F(.06,.475,h*.17+r.desvia));return {k:v,x:P[0],y:P[1]+.02,z:P[2],rx:-.25,forma:'abierta',fuera:.7}}})
   return false},
  camara(dt,alto){const e=s.f==='bu'||s.f==='alreves'?1:0;s.e=hacia(s.e||0,e,8,dt);const c=r.plano(alto,s.e);M.camara(c.ojo,c.mira,{fov:c.fov-4*sv(u)*(1-s.e),dt,k:s.f==='llega'?4.5:9})}}
}}

// ── El seto: saltas tú, salta alguien al otro lado, y a la tercera os encontráis en el aire ──
export function saltos(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g,y0=M.suelo(r.busca.x,r.busca.z),y1=M.suelo(r.x,r.z),D=.56,H=.70;let n=0,tu=-1,el=-1,junto=false,hielo=0
 const arco=t=>t<0||t>D?0:H*4*(t/D)*(1-t/D)
 const salta=()=>{if(s.f!=='salta'||tu>=0||el>=0&&el<D)return;n++;tu=0;M.sonar('salta',{fuerza:.8,tono:1+.05*n});capa.esc.pista(null);if(o&&n>=3){junto=true;el=0;M.sonar('salta',{x:r.x,z:r.z,fuerza:.7,tono:1.2})}}
 return {pulsa:salta,abre(){if(o)o.actua=true},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('salta')}
   if(s.f==='salta')capa.esc.ensenaSi(tu<0&&el<0?'toca':null,dt,n?.5:.6)
   // En lo más alto, cara a cara, el tiempo se queda parado un momento.
   const cima=junto&&tu>=D*.5&&!s.visto;if(cima){s.visto=1;hielo=M.quieto?.22:.62;M.sonar('esc:susto',{y:1.6});M.sonar('esc:susto',{x:r.x,z:r.z,y:1.6,tono:1.22,delay:.05});capa.ruido('¡AAAAH!',{pan:-.34,alto:.20,cerca:1,dura:1.1});capa.ruido('¡AAAAH!',{pan:.36,alto:.25,cerca:1,dura:1.1})}
   const d2=hielo>0?0:dt;hielo=max(0,hielo-dt)
   if(tu>=0){const a=tu;tu+=d2;if(tu>=D){tu=-1;M.sonar('esc:pisa',{fuerza:1.3});plof(M,K.p.x,K.p.z,8);if(o&&!junto)el=-.22;if(!o&&n>=3){pasa('nadie');M.dice('yo','Nadie. ¡Pero cómo se ve todo!',{dur:1.6})}if(junto)pasa('risa')}}
   if(o&&(el>=0||el>-1&&!junto&&n>0&&tu<0)){const a=el;el+=d2;if(a<0&&el>=0){M.sonar('salta',{x:r.x,z:r.z,fuerza:.6,tono:1.25});if(n===1)toque(M,{fuerza:.5})}if(el>=D){el=-1;s.listo=0;M.sonar('esc:pisa',{x:r.x,z:r.z,fuerza:1});if(junto)plof(M,r.x,r.z,16);if(!junto)el=-9}}
   if(s.f==='nadie'&&s.tf>1.5)return true
   if(s.f==='risa'){if(!s.r){s.r=1;M.gesto('yo','risa',1.6);M.dice(o.i,'¡Has saltado a la vez que yo!',{dur:1.6});M.sonar('esc:hojas',{x:r.x,z:r.z})}if(s.tf>1.7)return true}
   K.p.y=y0+(tu>=0?arco(tu):0)
   const e=junto?pulso(tu>=0?tu:9,D*.34,D*.46,D*.62,D*.95):0,ar=tu>=0?sv(tu/.12)*(1-sv((tu-D*.8)/(D*.2))):0,ap=tu<0&&s.f==='salta'?.16+.05*sin(s.t*5):0
   viste(M,{agacha:ap+.35*(tu>=0?pulso(tu,-.01,.0,.03,.10):0),inclina:-.05*ar,cara:{ceja:.5+.5*e,pasma:e,jadea:e,risa:.55*e,contenta:.5*(1-e)},pies:ar>.05?[{x:0,y:.09*ar,z:-.10*ar,punta:.6*ar},{x:0,y:.06*ar,z:.02,punta:.5*ar}]:null,mano:h=>ar<.02?null:{k:ar,x:h*(.27+.05*e),y:mez(.86,1.02,e),z:.14,rx:-2.0,forma:'abierta',fuera:1}})
   if(o){const h=el>=0?arco(el):0,ae=el>=0?sv(el/.12)*(1-sv((el-D*.8)/(D*.2))):0,ee=junto&&el>=0?pulso(el,D*.34,D*.46,D*.62,D*.95):0;if(b.orden)Object.assign(b.orden,{y:y1+h,rumbo:r.salto,fijo:true,mira:null});b.yaw+=vuelta(r.salto-b.yaw)*(1-exp(-10*dt))
    M.pose(o.i,{agacha:s.f==='risa'?.8*(1-sv((s.tf-.5)/.4)):.80*(1-ae),mano:h=>ae>.02?{k:ae,x:h*.28,y:.95+.08*ee,z:.14,rx:-2.0,forma:'abierta',fuera:1}:{k:.9,x:h*.12,y:.42,z:.26,rx:-1.6,forma:'abierta',fuera:.6},cara:{pasma:ee,ceja:.6+.4*ee,contenta:.5*(1-ee),risa:s.f==='risa'?.7:0}})}
   return false},
  camara(dt,alto){const c=r.plano(alto);M.camara(c.ojo,c.mira,{fov:c.fov-(hielo>0?5:0),dt,k:s.f==='llega'?4.5:9})}}
}}

// ── La farola: por más que te inclinas, el palo siempre está en medio. Lo demás sobresale por los dos lados ──
export function farola(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g;let n=0,meta=0,l=0,suyo=0,ojo=0,barriga=1
 const mueve=()=>{if(s.f!=='mira'||s.tf<.34&&n)return;n++;meta=n%2?1:-1;M.sonar('esc:roza',{tono:1.2,fuerza:.6});capa.esc.pista(null);if(o)M.luego(.12,()=>M.sonar('esc:roza',{x:r.x,z:r.z,y:1.3,tono:.7}));pasa(n>3?(o?'ojo':'nadie'):'mira')}
 return {pulsa:mueve,abre(){if(o)o.actua=true},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('mira')}
   if(s.f==='mira')capa.esc.ensenaSi('toca',dt,n?.8:.7);if(s.f==='ojo'||s.f==='nadie')meta=0
   l=hacia(l,meta,9,dt);suyo=hacia(suyo,-meta,6.5,dt)
   if(s.f==='nadie'){if(!s.d){s.d=1;M.dice('yo','Nadie. Normal: es una farola.',{dur:1.6})}if(s.tf>1.6)return true}
   if(s.f==='ojo'){
    if(s.tf>.35&&!s.a){s.a=1;M.dice(o.i,'¿Se me ve mucho?',{dur:1.2});toque(M,{fuerza:.5})}
    if(s.tf>1.55&&!s.b){s.b=1;M.dice('yo','Un poquito. Por los dos lados.',{dur:1.5});M.gesto('yo','risa',1.5)}
    // Suelta el aire que llevaba dentro desde que se escondió.
    if(s.tf>2.7&&!s.c){s.c=1;M.sonar('esc:uf',{x:b.p.x,z:b.p.z,y:1.4,tono:.62,fuerza:1.8});M.gesto(o.i,'risa',1.4)}
    ojo=sv((s.tf-.3)/.15);barriga=1-sv((s.tf-2.7)/.35);if(s.tf>3.7)return true}
   if(o){b.yaw+=vuelta(r.g-b.yaw)*(1-exp(-10*dt));M.pose(o.i,barriga>.02?{firme:1,ladea:-.26*suyo*barriga,inclina:-.10*barriga,cara:{cierra:.98*(1-ojo)*barriga,hincha:.95*barriga,ceja:.6*ojo,aprieta:.3*(1-ojo)},mano:h=>({k:.95*barriga,x:h*.17,y:.66,z:.02,rx:.1,forma:'abierta',fuera:.2})}:null)}
   const w=s.f==='mira'||s.f==='ojo'?1:0
   viste(M,{ladea:.38*l,lado:.05*l,inclina:.05*w,nuca:-.24*w,cara:{ceja:.6,contenta:.6,risa:s.f==='ojo'&&s.tf>1.6?.6:0},mano:h=>abs(l)>.05&&h===(l>0?1:-1)?{k:abs(l),x:h*.33,y:.86,z:.10,rx:-1.6,forma:'abierta',fuera:1}:null})
   return false},
  camara(dt,alto){const fin=s.f==='ojo'&&s.tf>1.45,c=r.plano(alto,l,fin);if(fin&&!s.corte){s.corte=1;M.ojoNuevo=true}M.camara(c.ojo,c.mira,{fov:c.fov-(s.f==='ojo'?5*sv(s.tf/.6):0),dt,k:s.f==='llega'?4.5:7})}}
}}
