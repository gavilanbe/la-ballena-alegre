// El escondite en el parque infantil de la plaza: la farola es casa, y se esconde uno donde se jugaría.
// Los toboganes son de canal abierta: arriba del todo, tumbada, solo te delata una zapatilla.
import {tiza} from './atrezo.js'
import {crearHuellas} from './pistas.js'
import {rodeo} from './carrera.js'
import {panza,murcielago,encanalada,colgandero,aturdido} from './posturas.js'
import {manoBoca} from './dentro.js'
import {tobogan,torre,bola,murete,saltos,farola,bajada,plof,pelotaTenis,calcetin,lagartija} from './hallazgos-parque.js'
import {sin,cos,PI,min,max,abs,exp,atan2,hypot,mez,sv,lim,pulso,vuelta,random} from './comun.js'
// Un sitio con sus propios ejes: F(a,h,b) da el punto a `a` metros hacia +x, `h` de alto y `b` hacia delante.
const marco=(x,z,g,y=.133)=>{const c=cos(g),s=sin(g),F=(a,h,b)=>[x+a*c+b*s,y+h,z-a*s+b*c];F.g=g;F.en=(a,b)=>[x+a*c+b*s,z-a*s+b*c];return F}
const G=.082,P=marco(213.83,370.9,G);export const A=P.en
const O=-PI/2+G,E=PI/2+G,N=PI+G,S=G
const en=(u,v,g,o)=>{const [x,z]=A(u,v);return {x,z,g,...o}}
let quieto_=false;const M_quieto=()=>quieto_
// La canal de un tobogán, con las medidas de parques.js: altura y pendiente a cada distancia de la escalera.
const canal=(u,v,yaw,h,d,top)=>{const [x,z]=A(u,v),F=marco(x,z,yaw+G),y=q=>{const w=lim(((q-top)/d-.05)/.815),r=.108,p=(w<r?.5*w*w/r:w>1-r?1-r-.5*(1-w)**2/r:w-r*.5)/(1-r);return h-(h-.319)*p};return {F,h,top,fin:top+d,y,cae:q=>atan2(y(q-.07)-y(q+.07),.14)}}
export const AZUL=canal(-1.488,10.454,1.053,2.066,3.813,.271),LILA=canal(-.729,21.97,PI/2-.078,1.652,2.953,.598)
const az=AZUL.F,to=LILA.F
// La bola: la barra suelta de la que se cuelga la gente, mirando a la plaza.
const BO=marco(...(q=>[q[0],q[1]])(A(.493,16.58)),.22+G+PI*3/8),fuera=u=>BO.en((1.4163+u)*.70711,(1.4163+u)*.70711),[bax,baz]=fuera(0),HACIA=.22+G+PI*3/8+PI/4,FB=marco(bax,baz,HACIA),DENTRO=HACIA-PI
// Bajar por la canal de verdad, para salir corriendo: se empuja, resbala y cae de pie en la arena.
function porLaCanal(C,z0){
 return {dura:1.25,crear(){let B=null,t=0;return {avanza(dt,M){const {K}=M;t+=dt;if(!B){B=bajada(C,z0,1.7,M.suelo(...C.F.en(0,C.fin+.8)));M.sonar('slide',{fuerza:1.2});M.sonar('esc:chapa',{fuerza:.35,tono:1.3})}
   B.avanza(dt);const u=B.vuela?lim(B.aire/.34):0,c=B.cae*(1-u);K.p.set(B.p[0]+sin(C.F.g)*.123*(1-u),B.p[1]+.024*(1-u),B.p[2]+cos(C.F.g)*.123*(1-u));K.rumbo=C.F.g;K.anda(0,dt);this.accion=u<.55?'slide':'idle'
   if(B.fin){plof(M,B.p[0],B.p[2],14);M.sonar('esc:pisa',{fuerza:1.8});return true}
   return {vuelco:c+.001,eje:.001,sube:-.123*sin(c),inclina:-.10,mano:h=>({k:1,x:h*.33,y:1.10+.03*sin(t*17+h),z:.02,rx:-2.7,rz:h*.45,forma:'abierta',fuera:1}),cara:{contenta:1,risa:.7,ceja:.7}}},
  camara:(a)=>({ojo:C.F(a?3.6:3.0,1.35,a?3.3:3.0),mira:B?[mez(B.p[0],C.F(0,0,2.4)[0],.35),B.p[1]+.45,mez(B.p[2],C.F(0,0,2.4)[2],.35)]:C.F(0,1.5,1),fov:a?66:54}),accion:'slide'}}}}
// Soltarse de la barra: media voltereta y a la arena, de pie.
const deLaBarra={dura:.62,crear(){let t=0;return {accion:'murcielago',avanza(dt,M){const {K}=M,u=lim((t+=dt)/.55),y0=M.suelo(...fuera(.35));if(!this.s){this.s=1;M.sonar('esc:barras',{fuerza:.7})}const [a,c]=fuera(.45*u);K.p.set(a,mez(1.548-.285,y0,u*u)+.10*sin(PI*u),c);K.rumbo=DENTRO+PI*sv((u-.3)/.7);K.anda(0,dt);this.accion=u<.35?'murcielago':'idle'
  if(u>=1){plof(M,a,c,14);M.sonar('esc:pisa',{fuerza:1.7});return true}
  return {vuelco:-PI*(1-sv(u*1.15))-.001,eje:.285+.35*sin(PI*u),agacha:.5*sin(PI*u),cara:{pasma:.6,ceja:.8}}},
 camara:a=>({ojo:FB(1.6,1.15,2.3),mira:FB(0,.85,.1),fov:a?66:54})}}}
// Del suelo a la plaza por encima del murete.
const porElMurete={dura:.72,crear(){let t=0;return {accion:'idle',avanza(dt,M){const {K}=M,u=lim((t+=dt)/.68),w=sv((u-.25)/.75),[a,c]=A(mez(3.84,5.02,w),mez(9.0,9.35,u));K.p.set(a,mez(.133,M.suelo(...A(5.02,9.35)),w)+.72*sin(PI*w),c);K.rumbo=mez(N,E,sv(u*2.4));K.anda(0,dt);if(!this.s){this.s=1;M.sonar('salta',{fuerza:.9})}
  if(u>=1){M.sonar('esc:pisa',{fuerza:1.7});return true}
  return {vuelco:-1.45*(1-sv(u/.34))-.001,eje:.16,agacha:.75*pulso(u,.12,.34,.60,.95),inclina:.25*w*(1-w)*4,cara:{aprieta:.5,contenta:.7},mano:h=>({k:sv(u*3),x:h*.30,y:.98,z:.12,rx:-2.0,forma:'abierta',fuera:1})}},
 camara:a=>({ojo:P(6.75,1.15,7.45),mira:P(4.45,.66,9.3),fov:a?66:52})}}}
// La farola: un tubo en mitad del borde de la plaza. Se cuenta de cara a él y se llega por donde se venga.
const PALO=[4.612,15.425],mio=(u,v)=>{const [x,z]=A(u,v);return {x,z,g:atan2(PALO[0]-u,PALO[1]-v)+G}},NOR=mio(4.86,15.06),SUD=mio(4.86,15.79)
const B={...NOR,y:1.02,mano:-1,nombre:'La farola',cuenta:'Contar en la farola',icono:'escondite',ciega:0,reojo:-1.05,hacia:O,
 corro:n=>A(...[[5.75,13.75],[6.45,14.45],[6.75,15.4],[6.35,16.4],[5.5,16.95]][n]),
 // A quien ya has encontrado le toca murete: sentado, con los pies colgando y dando pistas.
 preso:n=>A(4.84,16.25+.64*n),asiento:n=>{const [x,z]=A(4.355,16.25+.64*n);return {x,z,g:E,silla:.42}},
 mochila:{...en(4.70,14.42,E+.15)},
 cam:a=>a?{ojo:P(7.6,1.55,16.6),mira:P(4.7,.84,14.9),fov:60}:{ojo:P(7.25,1.30,16.15),mira:P(4.55,.92,15.0),fov:47},
 grito:a=>a?{ojo:P(2.3,1.45,13.4),mira:P(4.85,.92,15.05),fov:60}:{ojo:P(2.5,1.12,13.9),mira:P(4.85,.98,15.05),fov:46},
 cambio:a=>a?{ojo:P(8.1,1.55,17.4),mira:P(4.6,.70,16.0),fov:64}:{ojo:P(8.0,1.30,17.5),mira:P(4.6,.72,15.95),fov:50},
 sale:en(5.45,12.35,O),
 // Cada cual a su lado del palo, según por dónde llegue; y la cámara al otro lado, para verles la cara.
 llegada(x,z,M){const alli=q=>(q[0]-213.83)*sin(G)+(q[1]-370.9)*cos(G);let v=alli([x,z]);if(M){const r=rodeo(M,{x,y:M.suelo(x,z),z},[NOR.x,NOR.z])||[],q=[...r].reverse().find(q=>hypot(q[0]-NOR.x,q[1]-NOR.z)>.9);if(q)v=alli(q)<15.4?0:99}const sur=v>16.2;return {...B,...(sur?SUD:NOR),junto:sur?-.46:.46,otro:[...A(5.14,sur?15.34:15.51),O],vuelve:sur,tras:(sur?2.72:.42)+G,golpe:(a,pierde)=>{const k=sur?-1:1;if(pierde)return a?{ojo:P(7.6,1.50,15.425-k*1.1),mira:P(4.9,.74,15.425-k*.25),fov:58,n:3}:{ojo:P(7.25,1.18,15.425-k*1.35),mira:P(4.85,.84,15.425-k*.20),fov:46,n:3};return a?{ojo:P(6.15,1.55,15.425+k*3.0),mira:P(4.86,.88,15.425-k*.45),fov:60}:{ojo:P(5.95,1.28,15.425+k*2.55),mira:P(4.84,.92,15.425-k*.45),fov:48}}}},
 golpe:(a,pierde)=>B.llegada(...A(4,13)).golpe(a,pierde),
 golpea(M,k,b){const [x,z]=A(...PALO);M.sonar('esc:farola',{x,z,y:1.1,fuerza:k*1.15});M.motas({x,y:1.15,z},{n:12,color:['#fff6d8','#dfe6ea'],vel:.8,sube:.3,cae:1.2,roza:1.9,dur:.55,tam:.026,crece:1,alfa:.9,forma:'aguja'})
  // Del farol, cuatro metros más arriba, sale volando quien estaba echando la siesta.
  M.sonar('aleteo',{x,z,y:4.4,fuerza:1.6,delay:.12});M.motas({x,y:4.35,z},{n:9,color:['#f4f1e8','#d9d4c6','#b9b2a2'],vel:.7,sube:.3,cae:.35,roza:2.6,dur:2.6,tam:.036,crece:1,ancho:.42,alfa:1,forma:'trozo'})},
 // El palo no se golpea: se agarra, y el impulso te da la vuelta entera.
 frena:1.05,gira:1.10,
 remata(M,s,dt){if(!s.gano||s.ya>1.10)return null;const {K}=M,sur=s.sur,u=lim((s.ya-.05)/.98),e=1-(1-u)**2.2,f0=sur?.598:2.544,f=f0+(sur?1:-1)*2.05*e,r=.44+.03*sin(PI*u),[x,z]=A(PALO[0]+sin(f)*r,PALO[1]+cos(f)*r),d=sur?1:-1;K.p.set(x,M.suelo(x,z),z);K.rumbo=atan2(d*cos(f),-d*sin(f))+G;const v=2.05*r*2.2*(1-u)**1.2/.98;K.anda(max(0,v),dt)
  const [px,pz]=A(...PALO),l=M.enMi(px,M.suelo(x,z)+1.12,pz),w=1-sv((u-.86)/.14),k=(1-u)*w,q=l[0]<0?-1:1;return {inclina:.05,ladea:-q*.42*k-q*.08*w,lado:-q*.05*k,cara:{contenta:1,pasma:.4,jadea:.8,ceja:.9,risa:.6},mano:h=>h===q?{k:w,x:l[0],y:l[1],z:l[2],rx:-1.5,forma:'barra',fuera:.5}:{k:.95*w,x:h*.36,y:1.16,z:.05,rx:-2.7,rz:h*.6,forma:'abierta',fuera:1}}},
 // Primero, de perfil: ella con la tiza en el suelo y la pandilla mirando desde el murete. Luego, todos de frente, dando botes.
 fiesta:a=>a?{ojo:P(6.3,1.62,13.5),mira:P(5.35,.62,17.0),fov:62}:{ojo:P(6.55,1.32,13.7),mira:P(5.20,.58,17.0),fov:47},
 // El retrato, delante del murete: los de la segunda fila, subidos a él; y detrás del todo, con la cabeza por encima, Ferran.
 retrato:{g:E,yo:A(5.20,17.0),sube:(l,f)=>f<-.6&&f>-1.1?.553:undefined,cam:a=>a?{ojo:P(9.5,1.80,17.0),mira:P(4.9,.94,17.0),fov:60}:{ojo:P(8.65,1.50,17.25),mira:P(4.9,.90,17.0),fov:45}}}
// La tiza va en el suelo de la plaza, al pie de la farola: se lee llegando de la plaza, con el parque delante.
const TI=[5.42,16.85,1.62,.986],px=TI[2]/460
const boca=C=>C.F.en(0,C.fin+.8)
// Los dos tubos que bajan a los lados de la barra: a cada altura, por dónde pasan.
const tubo=(s,y)=>{const r=Math.sqrt(1.533**2-(y-1.38)**2);return FB(s*.3827*r,y,.9239*r-1.4163)}
const FM=marco(...A(4.281,9.0),G),sentado=(z,C)=>C.F(0,C.y(z)+.024,z+.123)
export const PARQUE={
 id:'parque',nombre:'El parque',gente:[0,9,4,7,21],gorra:new Set([0]),fijos:{21:'farola'},suelo:.133,base:B,
 // Mientras se juega, los columpios y toboganes de alrededor no ofrecen lo suyo: puede haber alguien encima.
 juegos:26,zona:()=>'parque',techado:()=>false,
 // Arena de este lado del murete, losas del otro y tierra detrás del seto.
 piso(x,z){const dx=x-213.83,dz=z-370.9,u=dx*cos(G)-dz*sin(G);return u>4.15?'losa':u>-3.9?'arena':'tierra'},
 finge:{i:21,rincon:'farola'},
 frases:{empieza:'¡Me toca! ¡Que cuento muy deprisa!'},
 dicen:{0:'¡Pero si era invisible!',4:'¡Me ha entrado la risa!',7:'¡Halaaa! ¡Qué ojo tienes!',9:'¡Jo, qué buena vista!',21:'¡Es que estos palos son muy finos!'},
 raya(n){const i=n%20,X=172+((i%10)/5|0)*138+(i%5<4?i%5*21:34),Y=154+(i/10|0)*58,u=TI[0]+(Y-140)*px,v=TI[1]-(X-230)*px,[x,z]=A(u+.56,v+.13);return {x,z,g:O,tras:A(4.90,16.85),suyo:A(4.90,18.32),cara:E,agacha:1.08,inclina:.52,en(k,q){const [a,c]=A(u+.150*k,v+.012*k);q[0]=a;q[1]=.185;q[2]=c;return q}}},
 llegan:A(9,20),
 lejos:[[...A(1.6,27.6),O],[...A(2.2,2.2),N],[...A(9.6,5),E],[...A(9,26),S],[...A(-5.3,20.4),O]],
 monta(M){const t={};quieto_=!!M.quieto;t.tiza=tiza(M,{x:A(TI[0],TI[1])[0],y:M.suelo(...A(TI[0],TI[1]))+.006,z:A(TI[0],TI[1])[1],g:0,w:TI[2],h:TI[3],nombre:'Tiza de la farola',tinta:['#2b7cc0','#de4f38','#e8a02c','#2b7cc0','#3f97d8','#de4f38']});t.tiza.malla.rotation.set(-PI/2,G+PI/2,0,'YXZ');t.huellas=crearHuellas(M,{arena:true});pelotaTenis(M);calcetin(M);lagartija(M)
  // Los dos columpios del seto, para dejarlos meciéndose.
  t.columpios=[];M.K.scene.traverse(o=>{const v=o.userData.vaiven;if(v&&abs(o.parent.position.x-213.8)<2.5&&abs(o.parent.position.z-374.7)<2.5)t.columpios.push(v)});return t},
 // Al destaparte los ojos, un columpio todavía se mece y en la arena hay dos rastros. Uno es de verdad.
 pistas(M,t,gente){t.columpios.forEach((v,i)=>{if(!v.activo)v.v=[1.5,-.9][i]||1});t.huellas.borra();const p=en(4.1,13.4),R=PARQUE.rincones,L=gente.filter(o=>['tobogan','torre','bola','murete'].includes(o.rincon)),o=L[random()*L.length|0];if(o){const b=R[o.rincon].busca,r=M.camino(p,[[b.x,b.z]]);if(r?.length)t.huellas.anda(p,r,{tarda:-9})}
  const [x,z]=A(-.3,5.0),r=M.camino(p,[[x,z]]);if(r?.length)t.huellas.anda(p,r,{reves:random()<.5,tarda:-9,hasta:11})},
 tick(M,t,dt){t.huellas.tick(dt)},
 limpia(M,t){t.huellas.borra()},
 rincones:{
  // ── Arriba del tobogán azul, entre las dos chapas rojas ──
  tobogan:{pista:'arriba del tobogán azul',canal:AZUL,z0:.70,x:az.en(0,.70)[0],z:az.en(0,.70)[1],y:.133+AZUL.y(.70),g:az.g,sonido:'risita',nombre:'Lo alto del tobogán',onoma:'bom, bom',llega:'esc:zuecos',hallazgo:tobogan,sentado:aturdido,busca:{x:az.en(-.755,3.05)[0],z:az.en(-.755,3.05)[1],g:az.g+PI/2,r:1.5,texto:'Dar palmadas en el tobogán',icono:'tobogan'},
   entra:[az.en(0,-1.30)],trepa:[az(0,0,-1.0),az(0,2.05,-.46),az(0,2.07,.05)],salida:[boca(AZUL)],baja:AZUL,
   postura:o=>({hace:encanalada,clave:'escCanal',ya:true,cae:o.cae??AZUL.cae(.70),pie:o.pie??.35,tapa:o.tapa??1,encoge:o.encoge&&o.encoge<1?1-.5*o.encoge:o.encoge===0?1:o.encoge??1,rie:o.rie||0,vuela:o.vuela||0}),
   yo:{x:sentado(.60,AZUL)[0],z:sentado(.60,AZUL)[2],g:az.g,alto:AZUL.y(.60)+.024,suelo:.133,en:{...((q)=>({x:q[0],z:q[1]}))(az.en(0,-1.30)),r:1.5},desde:az.en(0,-1.0),tarda:1.9,entra:a=>a?{ojo:az(-3.4,1.9,-1.6),mira:az(0,1.35,.1),fov:62}:{ojo:az(-3.0,1.7,-1.5),mira:az(0,1.35,.1),fov:50},
    trayecto(u){const a=sv(u/.60),b=sv((u-.60)/.2),c=sv((u-.80)/.2),q=u<.6?az(0,2.05*a,mez(-1.0,-.46,a)):az(0,2.06,mez(-.46,.30,b)),e=sentado(.60,AZUL);return c>0?[mez(q[0],e[0],c),mez(q[1],e[1],c),mez(q[2],e[2],c)]:q},
    accion:q=>q.entra<.60?'climb':q.entra<.80?'idle':'slide',
    cuerpo:q=>{const u=sv((q.entra-.80)/.20),c=.50*u;return {firme:1,vuelco:c+.001,eje:.001,sube:-.123*sin(c),inclina:(-.78+.10*q.cerca+.35*q.asoma)*u,nuca:(.30-.2*q.asoma)*u,vuelve:.20*sin(q.t*.7)*(1-q.cerca)*(1-q.calla)*u,mano:manoBoca(q,k=>u>.1?{k:u,x:k*.10,y:.52,z:.12,rx:-1.6,forma:'abierta',fuera:.7}:null)}},
    // Sube por la canal a cuatro patas, le falta un palmo… y se va para abajo.
    mira:{dura:5.0,ronda:(u,t)=>{const z=t<.9?AZUL.fin+.45:t<2.55?mez(AZUL.fin+.25,2.05,sv((t-.9)/1.65)):t<3.25?mez(2.05,AZUL.fin+.1,((t-2.55)/.7)**1.6):AZUL.fin+.5,[x,zz]=az.en(0,z);return [x,zz,az.g+PI,z<AZUL.fin?AZUL.y(z)-.02:0]},pose(P,t,w){const e=pulso(t,.9,1.2,3.1,3.4),c=pulso(t,2.5,2.62,3.05,3.35),g=pulso(t,3.4,3.6,4.5,4.8);P.agacha=.40*e;P.inclina=.72*e+.05*g;P.nuca=-.45*e;P.ladea=.06*sin(t*7)*e*(1-c);P.cara={aprieta:.6*e*(1-c),pasma:c,ceja:.6,tuerce:.5*g};P.mano=k=>e>.05?{k:e,x:k*.27,y:mez(.62+.09*sin(t*8+k*1.6),.95,c),z:.34,rx:-1.4,forma:c>.4?'abierta':'borde',fuera:.7}:g>.05?{k:g,x:k*.10,y:.50,z:-.14,rx:-.4,forma:'abierta',fuera:.9}:null},
     guion:[[1.1,(M,q,voz)=>voz('Desde arriba se verá mejor…',{dur:1.3})],[2.55,(M,q,voz)=>{const [x,z]=az.en(0,2.6);M.sonar('slide',{x,z,y:1.2,tono:.9});voz('¡Uaaaaah!',{dur:.8})}],[3.2,(M,q)=>{const [x,z]=boca(AZUL);plof(M,x,z,18);M.sonar('esc:pisa',{x,z,fuerza:1.8,tono:.7})}],[3.65,(M,q,voz)=>{voz('¡Esto resbala un montón!',{dur:1.3});q.dijo=true}]]},
    camara:(a,q,b)=>a?{ojo:az(1.2,2.7,3.6),mira:az(.1,1.72,1.2),fov:62}:{ojo:az(2.35,3.0,2.25),mira:az(0,1.72,1.45),fov:52},
    asoma:a=>({ojo:az(0,2.62,.30),mira:az(.6,.4,6.2),fov:a?80:66}),
    // Llega arriba: primero los dedos en la chapa y luego la cara.
    pillada:{ojos:true,dura:1.25,en:[...az.en(0,1.72),az.g+PI,AZUL.y(1.72)],pose:t=>({agacha:.45-.15*sv(t/.25),inclina:.62,nuca:-.40,cara:{pasma:.6*pulso(t,.05,.2,.5,.8),contenta:sv((t-.45)/.3),ceja:.9},mano:k=>({k:1,x:k*.27,y:.62,z:.34,rx:-1.4,forma:'borde',fuera:.7})}),camara:(a,t,b,c)=>({ojo:az(0,2.60,.42),mira:[c.x,c.y+.02,c.z],fov:(a?66:50)-3*sv(t)})},
    previo:porLaCanal(AZUL,.75),rival:az.en(-1.15,AZUL.fin-.2),sale:boca(AZUL)}},
  // ── En la plataforma de la torre roja ──
  torre:{pista:'en la torre roja',canal:LILA,marco:to,x:to.en(0,-.66)[0],z:to.en(0,-.66)[1],y:.133+1.662,g:to.g+PI,sonido:'esc:aguanta',nombre:'La torre roja',onoma:'tac, tac, tac',llega:'esc:zuecos',hallazgo:torre,busca:{x:to.en(.06,-1.36)[0],z:to.en(.06,-1.36)[1],g:to.g,r:1.45,texto:'Mirar en la torre',icono:'torre'},
   entra:[to.en(0,-1.5)],trepa:[to(0,0,-1.05),to(0,1.64,-.78),to(0,1.66,-.45)],salida:[to.en(.95,-1.62)],baja:LILA,
   postura:o=>({hace:colgandero,clave:'escTorre',ya:true,cosq:o.cosq||0,rie:o.rie||0,tapa:o.tapa??1}),
   yo:{x:to.en(-.15,.03)[0],z:to.en(-.15,.03)[1],g:to.g-PI/2,giro:u=>u<.72?to.g:to.g-PI/2,alto:1.66,suelo:.133,en:{x:to.en(0,-1.45)[0],z:to.en(0,-1.45)[1],r:1.5},desde:to.en(0,-1.05),tarda:1.7,entra:a=>a?{ojo:to(-3.3,1.7,-2.5),mira:to(0,1.25,-.5),fov:62}:{ojo:to(-3.0,1.5,-2.4),mira:to(0,1.25,-.5),fov:50},
    trayecto(u){const a=sv(u/.68),b=sv((u-.68)/.32);return u<.68?to(0,1.65*a,mez(-1.05,-.76,a)):to(-.15*b,1.66,mez(-.76,.03,b))},
    accion:q=>q.entra<.68?'climb':'idle',
    cuerpo:q=>{const u=sv((q.entra-.70)/.3),b=q.bote||0;return {agacha:(1.12-.10*b)*u,inclina:(.10-.10*b)*u,nuca:(.05+.20*q.cerca*(1-b)-.2*b)*u,vuelve:.35*sin(q.t*.7)*(1-q.cerca)*(1-q.calla)*u,cara:b>.1?{pasma:.7*b,ceja:.9}:undefined,mano:manoBoca(q,k=>u>.05?{k:u,x:k*.150,y:.60,z:.265,rx:-1.5,forma:'barra',fuera:.7}:null)}},
    // Cada salto de quien busca es un puñetazo en las tablas, justo debajo de ti.
    vive(t,q,quien,dt){q.bote=max(0,(q.bote||0)-dt*4);if(quien.golpe){quien.golpe=0;q.bote=1}},
    mira:{dura:5.0,ronda:(u,t)=>{const h=[1.15,1.75,2.35].reduce((a,c)=>max(a,t>c-.26&&t<c+.26?.30*(1-((t-c)/.26)**2):0),0),[x,z]=to.en(-.05,.02);return [x,z,to.g-PI/2,h]},pose(P,t,w,q){const e=pulso(t,.7,.85,2.45,2.75),c=pulso(t,2.95,3.1,4.2,4.5),g=[1.15,1.75,2.35].reduce((a,c)=>max(a,1-abs(t-c)/.16),0);P.agacha=.10*e*(1-g);P.inclina=-.06*e+.22*c;P.nuca=-.42*e+.25*c;P.ladea=.15*c*sin(t*9);P.cara={aprieta:.4*e+.9*c,cierra:.95*c,tuerce:.7*c,ceja:.5};P.mano=k=>e>.05?k<0?{k:e,x:-.10,y:mez(.98,1.30,max(0,g)),z:.05,rx:-3.0,forma:'puno',fuera:.6,alza:.8}:{k:e*.7,x:.24,y:.72,z:.12,rx:-1.2,forma:'abierta',fuera:.8}:c>.05?{k:c,x:k*.085,y:.94+.02*sin(t*15),z:.27,rx:-2.0,forma:'puno',fuera:.8}:null},
     guion:[...[1.15,1.75,2.35].map((T,i)=>[T,(M,q,voz)=>{const [x,z]=to.en(0,0);q.golpe=1;M.sonar('esc:toctoc',{x,z,y:1.5,tono:.55,fuerza:.7});M.sonar('esc:muro',{x,z,y:1.5,tono:1.35,fuerza:.5});q.capa.ruido('¡POM!',{pan:-.10+.10*i,alto:.60,cerca:.8,dura:.7});if(!M.quieto)M.golpe(.014);for(let k=0;k<3;k++){const [a,y,c]=to(-.35+.35*k,1.55,.1*k-.05);M.motas({x:a,y:y,z:c},{n:7,color:['#e2cda6','#cfb286'],vel:.22,sube:-.2,cae:2.2,roza:1.2,dur:1.0,tam:.030,crece:1.6,suave:1,alfa:.6})}}]),[.55,(M,q,voz)=>voz('¿Hay alguien en el castillo?',{dur:1.3})],[2.95,(M,q,voz)=>{voz('¡Ay! ¡Arena en los ojos!',{dur:1.4});q.dijo=true}]].sort((a,b)=>a[0]-b[0])},
    // Los dos pisos a la vez: tú arriba, encogida, y abajo quien te busca.
    camara:a=>a?{ojo:to(-3.4,1.5,.65),mira:to(0,1.40,.02),fov:58}:{ojo:to(-3.60,1.82,.85),mira:to(0,1.62,.05),fov:50},
    asoma:a=>({ojo:to(-.36,2.13,.0),mira:to(-3.0,.75,1.2),fov:a?82:68}),
    pillada:{ojos:true,dura:1.25,en:[...to.en(0,-1.08),to.g,.84],pose:t=>({agacha:-.05,inclina:.20*sv(t/.25),nuca:-.10,cara:{pasma:.6*pulso(t,.05,.2,.5,.8),contenta:sv((t-.45)/.3),ceja:.9},mano:k=>({k:1,x:k*.24,y:.84,z:.36,rx:-1.0,forma:'borde',fuera:.6})}),camara:(a,t,b,c)=>({ojo:to(.03,2.12,-.02),mira:[c.x,c.y,c.z],fov:(a?66:50)-3*sv(t)})},
    previo:porLaCanal(LILA,.70),rival:to.en(-1.05,LILA.fin-.3),sale:boca(LILA)}},
  // ── Colgada de la bola, cabeza abajo ──
  bola:{pista:'dentro de la bola',x:bax,z:baz,y:.133,g:DENTRO,sinGorra:true,sonido:'risita',nombre:'La bola de barras',onoma:'clin, clan',llega:'esc:barras',hallazgo:bola,sentado:aturdido,caido:fuera(-.10),caidoG:HACIA+.55,palo:y=>tubo(1,y),busca:{x:FB.en(.93,-.06)[0],z:FB.en(.93,-.06)[1],g:HACIA-PI/2,r:1.5,texto:'Zarandear la bola',icono:'trepar'},
   entra:[fuera(1.05)],salida:[fuera(1.05)],plano:(a,k)=>a?{ojo:FB(.62,1.25,3.3),mira:FB(.40,k?.72:.92,0),fov:58}:{ojo:FB(.72,1.05,2.75),mira:FB(.36,k?.66:.90,0),fov:44},
   postura:o=>({hace:murcielago,clave:'escMurci',ya:true,barra:1.425,mece:o.mece??.06,fase:o.fase,rie:o.rie||0,tapa:o.tapa??1}),
   yo:{x:bax,z:baz,g:DENTRO,alto:1.13,suelo:.133,en:{x:fuera(1.05)[0],z:fuera(1.05)[1],r:1.4},tarda:.95,sinMosca:true,entra:a=>({ojo:FB(1.9,1.25,2.0),mira:FB(0,.95,.2),fov:a?66:54}),
    trayecto(u){const [a,b]=fuera(1-sv(u*1.35));return [a,mez(.133+.285,1.548,sv(u*1.15))+.1*sin(PI*u)-.285,b]},accion:()=>'murcielago',
    cuerpo:q=>({vuelco:-PI*sv((q.entra-.12)/.88)+(M_quieto()?0:.05*sin(q.t*1.7)*(1-.7*q.calla))-.001,eje:.285,nuca:.05,vuelve:.25*sin(q.t*.7)*(1-q.cerca)*(1-q.calla),mano:manoBoca(q)}),
    // Con la lógica de quien juega: colgada boca abajo no eres tú, eres un murciélago.
    mira:{dura:5.4,ronda:(u,t)=>{const a=sv((t-.2)/.9),b=sv((t-2.0)/.5),c=sv((t-2.75)/.35),d=sv((t-4.75)/.6),[x,z]=FB.en(-.98-.75*(b-c)-1.0*d,mez(1.7,.12,a));return [x,z,(b-c)>.3||d>.2?HACIA-PI/2:HACIA+PI/2,0]},pose(P,t,w){const e=pulso(t,2.9,3.2,4.2,4.5);P.agacha=.08*e;P.inclina=.10*w+.16*e;P.nuca=0;P.ladea=.75*e;P.cara={ceja:.7*e,tuerce:.4*e,contenta:.4};P.mano=k=>k<0?{k:pulso(t,1.0,1.2,1.9,2.1),x:-.20,y:1.12,z:.12,rx:-2.6,rz:-.4,forma:'abierta',fuera:1}:null},
     guion:[[1.0,(M,q,voz)=>voz('Buenas tardes, murciélago.',{dur:1.3})],[2.75,(M,q,voz)=>{voz('Un momento… ¿murciélago?',{dur:1.3});M.sonar('esc:ojo',{tono:.8,fuerza:.6})}],[4.2,(M,q,voz)=>{voz('Ah, ya. De día duermen.',{dur:1.4});q.dijo=true}]]},
    camara:a=>a?{ojo:FB(-.5,.92,2.8),mira:FB(-.40,.80,0),fov:62,vuelco:PI}:{ojo:FB(.30,.88,1.95),mira:FB(-.32,.80,0),fov:50,vuelco:PI},
    asoma:a=>({ojo:FB(0,.62,.25),mira:FB(.4,.70,4),fov:a?84:72,vuelco:PI}),
    // Su cara, del revés, a un palmo de la tuya.
    pillada:{ojos:true,dura:1.25,en:[...FB.en(0,.98),DENTRO],pose:t=>({agacha:.30,inclina:.18,ladea:.55*sv(t/.3)-.55*sv((t-.45)/.25),cara:{pasma:.7*pulso(t,.05,.2,.5,.8),contenta:sv((t-.5)/.3),ceja:.9},mano:k=>({k:.9,x:k*.20,y:.52,z:.20,rx:-1.2,forma:'abierta',fuera:.8})}),camara:(a,t,b,c)=>({ojo:FB(0,.84,.06),mira:[c.x,c.y-.03,c.z],fov:(a?66:50)-3*sv(t),vuelco:PI})},
    previo:deLaBarra,rival:FB.en(-1.0,.9),sale:fuera(1.05)}},
  // ── Tumbada detrás del murete ──
  murete:{pista:'detrás del murete',marco:FM,desvia:.30,x:A(3.86,8.72)[0],z:A(3.86,8.72)[1],g:N,salto:E,sonido:'estornudo',nombre:'Detrás del murete',onoma:'¡plof!',llega:'esc:pisa',hallazgo:murete,busca:en(4.80,9.30,O,{r:1.5,texto:'Asomarse al murete',icono:'ojo'}),
   entra:[A(3.1,8.9)],salida:[A(3.1,8.9)],plano:(a,k)=>a?{ojo:P(1.55,1.35,11.4),mira:P(4.10,.66,9.0),fov:58}:{ojo:P(1.95,1.02,10.95),mira:P(4.12,mez(.52,.80,k),9.05),fov:42+7*k},
   postura:o=>({hace:panza,clave:'escPanza',ya:true,tapa:o.tapa??1,cuca:o.cuca||0,gira:o.gira||0,rie:o.rie||0,alza:0,duele:0}),
   yo:{x:A(3.84,8.42)[0],z:A(3.84,8.42)[1],g:N,alto:0,suelo:.133,en:en(3.3,9.0,E,{r:1.5}),desde:A(3.3,8.6),tarda:1.0,entra:a=>a?{ojo:P(1.2,1.35,10.2),mira:P(3.9,.5,9.0),fov:60}:{ojo:P(1.4,1.05,10.4),mira:P(3.9,.45,9.0),fov:48},
    // Boca arriba y tiesa: ve el cielo, el canto de ladrillo y unas suelas.
    cuerpo:q=>{const u=sv(q.entra);return {firme:1,vuelco:-(PI/2-.03)*u-.001,eje:.001,sube:.135*u,nuca:.16*u,vuelve:(.35*sin(q.t*.6)*(1-q.cerca)-.30*q.cerca)*(1-q.calla)*u,mano:manoBoca(q,k=>({k:u,x:k*.13,y:.70,z:.20,rx:-1.6,forma:'abierta',fuera:.6}))}},
    // De equilibrista por el remate, con tu nariz debajo.
    mira:{dura:5.0,ronda:(u,t)=>{const v=mez(6.9,9.35,sv((t-.35)/1.6))+1.5*sv((t-3.0)/.7),f=sv((t-3.35)/.4),[x,z]=A(mez(4.281,5.0,f),v),y=.465*sv((t-.1)/.35);return [x,z,S,f>0?mez(y,0,f*f)+.22*sin(PI*f):y+.12*pulso(t,.05,.2,.25,.45)]},pose(P,t,w){const e=pulso(t,.35,.6,3.2,3.5),c=pulso(t,1.9,2.1,2.8,3.0),o=sin(t*13)*c;P.agacha=.10*e+.12*c;P.inclina=.05*e+.12*c*sin(t*9);P.nuca=.12*e;P.ladea=(.10*sin(t*3.4)+.34*o)*e;P.cara={saca:.6*e*(1-c),pasma:.8*c,ceja:.7*c,contenta:.4};const m=pulso(t,3.9,4.05,4.7,4.9);P.mano=k=>e>.05?{k:e,x:k*.42,y:.94+k*.12*sin(t*3.4)+k*.26*o,z:.02,rx:-1.6,rz:k*1.1,forma:'abierta',fuera:1}:m>.05?{k:m,x:k*.34,y:1.10,z:.10,rx:-2.7,rz:k*.5,forma:'abierta',fuera:1}:null},
     guion:[[.55,(M,q,voz)=>voz('Señoras y señores… ¡sin red!',{dur:1.3})],[1.95,(M,q,voz)=>{voz('¡Uy, uy, uy…!',{dur:1.0});const [x,y,z]=P(4.12,.44,9.3);M.sonar('esc:roza',{x,z,y});M.motas({x,y,z},{n:14,color:['#c9774f','#e2cda6'],vel:.25,sube:.1,cae:2.2,roza:1.1,dur:.9,tam:.022,crece:1.2,alfa:.9,dir:[-.5,0]})}],[3.7,(M,q)=>{const [x,z]=A(5,10.8);M.sonar('esc:pisa',{x,z,fuerza:1.8})}],[4.0,(M,q,voz)=>{voz('¡Tachán! Y nadie lo ha visto.',{dur:1.4});q.dijo=true}]]},
    camara:(a,q,b)=>b.est==='inspecciona'?a?{ojo:P(3.02,1.90,6.85),mira:P(4.10,.48,9.1),fov:61}:{ojo:P(1.35,.42,9.75),mira:P(4.0,.86,8.95),fov:50}:a?{ojo:P(2.98,1.62,7.3),mira:P(3.90,.30,9.12),fov:57}:{ojo:P(1.95,.46,10.05),mira:P(3.95,.40,9.02),fov:44},
    asoma:a=>({ojo:P(3.90,.66,9.3),mira:P(8.5,.95,10.8),fov:a?80:66}),
    pillada:{ojos:true,dura:1.25,en:[...A(4.30,9.42),O+.35,.465],pose:t=>{const u=sv(t/.25);return {agacha:.75*u,inclina:.85*u,nuca:.35*u,cara:{pasma:.6*pulso(t,.05,.2,.5,.8),contenta:sv((t-.45)/.3),ceja:.9},mano:k=>({k:u,x:k*.20,y:.36,z:.24,rx:-1.2,forma:'abierta',fuera:.7})}},camara:(a,t,b,c)=>({ojo:P(2.98,.34,9.26),mira:[c.x,c.y-.04,c.z],fov:(a?64:48)-3*sv(t)})},
    previo:porElMurete,rival:A(5.0,10.4),sale:A(5.02,9.35)}},
  // ── Al otro lado del seto ──
  seto:{pista:'detrás del seto',x:A(-4.47,8.42)[0],z:A(-4.47,8.42)[1],g:E,salto:E,sonido:'esc:hojas',nombre:'Detrás del seto',onoma:'cris, cras',llega:'esc:hojas',hallazgo:saltos,busca:en(-2.90,8.42,O,{r:1.4,texto:'Saltar para mirar',icono:'saltar'}),salida:[],brinca:A(-2.75,9.1),
   plano:a=>a?{ojo:P(-3.70,2.25,5.62),mira:P(-3.69,1.16,8.42),fov:79}:{ojo:P(-3.70,2.08,6.10),mira:P(-3.69,1.20,8.42),fov:52},
   pose:o=>({agacha:.80+.2*o.encoge,mano:k=>({k:.9,x:k*.12,y:.42,z:.26,rx:-1.6,forma:'abierta',fuera:.6}),cara:{contenta:.5,ceja:.4}}),
   yo:{x:A(-4.40,9.45)[0],z:A(-4.40,9.45)[1],g:O,alto:0,en:en(-4.6,8.9,O,{r:1.8}),entra:a=>a?{ojo:P(-7.4,1.5,8.4),mira:P(-4.4,.7,9.4),fov:60}:{ojo:P(-7.2,1.3,8.2),mira:P(-4.4,.7,9.4),fov:46},
    cuerpo:q=>({agacha:1.0+.12*q.cerca-.10*(q.pelo||0),inclina:.02,nuca:.05+.16*(q.pelo||0),fondo:-.02,vuelve:(.30*sin(q.t*.6)*(1-q.cerca))*(1-q.calla),cara:q.pelo>.3?{cierra:.5,aprieta:.5,ceja:.8}:undefined,mano:manoBoca(q,k=>({k:.9,x:k*.12,y:.45,z:.27,rx:-1.5,forma:'abierta',fuera:.8}))}),
    // Se aúpa por encima del seto, mira al horizonte y, tentando a ciegas, te soba el flequillo.
    vive(t,q,quien){const u=quien.t;q.pelo=quien.est==='inspecciona'?[1.9,2.35,2.8].reduce((a,c)=>max(a,1-abs(u-c)/.16),0):0},
    mira:{dura:5.0,en:[.5,.22],ronda:(u,t)=>{const a=sv((t-.75)/.42)-sv((t-4.35)/.4),[x,z]=A(mez(-3.05,-4.06,a),9.46);return [x,z,O,.66*a+.14*sin(PI*lim((t-.75)/.42))]},pose(P,t,w){const e=pulso(t,.95,1.2,4.3,4.6),g=[1.9,2.35,2.8].reduce((a,c)=>max(a,1-abs(t-c)/.16),0),m=pulso(t,1.35,1.7,3.75,4.1);P.agacha=.05;P.inclina=.33*e;P.nuca=-.20*e;P.ladea=.10*sin(t*1.9)*e;P.cara={ceja:.6,tuerce:.4,contenta:.5*m};P.mano=k=>k<0?{k:e,x:mez(-.22,-.04,m)+.012*sin(t*9)*m,y:mez(.90,.645,m)-.060*g,z:mez(.18,.415,m),rx:-1.20,forma:'abierta',fuera:.7}:{k:e,x:.24,y:.84,z:.20,rx:-1.35,forma:'abierta',fuera:.8}},
     guion:[[.7,(M,q,voz)=>{M.sonar('salta',{x:A(-3.4,9.4)[0],z:A(-3.4,9.4)[1],tono:.9});voz('¡Hop! A ver…',{dur:1.0})}],[1.05,(M,q)=>{const [x,y,z]=P(-4.10,1.20,9.44);M.motas({x,y,z},{n:18,color:['#4f8a38','#6aa448','#7db554'],vel:.6,sube:.4,cae:2,roza:1.8,dur:1.2,tam:.034,crece:1,ancho:.8,alfa:1,forma:'trozo'});M.sonar('esc:hojas',{x,z,y,tono:1.2})}],...[1.9,2.35,2.8].map((T,i)=>[T,(M,q)=>{q.capa.ruido('fris',{pan:i%2?.17:-.17,alto:.36,cerca:.25,dura:.6});M.sonar('esc:roza',{tono:1.5+.1*i,fuerza:.7})}]),[2.15,(M,q,voz)=>voz('¡Uy, qué musgo más suave!',{dur:1.4})],[3.9,(M,q,voz)=>{voz('Mañana vengo y lo riego.',{dur:1.3});q.dijo=true}]].sort((a,b)=>a[0]-b[0])},
    camara:(a,q,b)=>b?.est==='inspecciona'?a?{ojo:P(-6.75,1.22,9.75),mira:P(-4.25,1.08,9.45),fov:56,n:2}:{ojo:P(-6.45,1.12,10.10),mira:P(-4.25,1.09,9.45),fov:47,n:2}:a?{ojo:P(-6.55,1.15,9.75),mira:P(-4.35,.80,9.42),fov:52}:{ojo:P(-6.2,1.02,10.05),mira:P(-4.35,.78,9.42),fov:44},
    asoma:a=>({ojo:P(-3.98,1.66,9.45),mira:P(3,.62,12.5),fov:a?78:64}),
    // …hasta que el seto tiembla, revienta, y sale una cara entre las hojas que te tira de la oreja.
    pillada:{dura:2.05,en:[...A(-3.62,9.90),O-.12],pose:t=>{const o=sv((t-.36)/.17),m=sv((t-.52)/.16),j=pulso(t,.74,.86,1.06,1.26);return {agacha:.02,inclina:.43*o,nuca:-.14*o,vuelve:-.36*o,cara:{pasma:.7*pulso(t,.40,.5,.8,1.1),contenta:sv((t-1.1)/.3),risa:.7*sv((t-1.35)/.3),ceja:.9},mano:k=>k<0?{k:m,x:-.325-.030*j,y:.85+.045*j,z:.52,rx:-1.25,forma:'pinza',fuera:.5,alza:.5}:{k:o,x:.22,y:.74,z:.40,rx:-1.0,forma:'abierta',fuera:.8}}},
     abre(M,t,quien){M.dice(quien.i,'¿Un seto… con orejas?',{dur:1.35,tarda:.55,en:[.70,.34]});M.sonar('esc:hojas',{x:A(-3.9,9.9)[0],z:A(-3.9,9.9)[1],y:1,fuerza:1.4})},
     vive(M,t,u,dt,quien){const o=sv((u-.36)/.17),[X,Z]=A(mez(-3.62,-3.96,o),9.90+(o<.05&&!M.quieto?.03*sin(u*50):0)),b=quien.b,hojas=(n,v)=>{const [x,y,z]=P(-4.20,.95,9.88);M.motas({x,y,z},{n,color:['#4f8a38','#6aa448','#7db554','#3f7430'],vel:v,sube:.8,cae:2.2,roza:1.9,dur:1.4,tam:.021,crece:1,ancho:.7,alfa:1,forma:'trozo',dir:[-.15,.5]})};b.p.set(X,.137+.12*o,Z);if(b.orden)b.orden.y=b.p.y
      if(u<.1)t.cara_=0;if(!t.cara_){t.cara_=1;hojas(9,.5)}if(u>.36&&t.cara_<2){t.cara_=2;hojas(30,1.2);M.sonar('esc:estalla',{x:X,z:Z,y:1})}if(u>.76&&t.cara_<3){t.cara_=3;M.sonar('esc:posa',{tono:1.6,fuerza:1.6})}},
     yo:t=>{const j=pulso(t,.74,.86,1.06,1.26),o=sv((t-.38)/.14);return {agacha:1.0,nuca:-.03,ladea:.16*j,vuelve:.42*o,vista:[.95,.05],cara:{pasma:max(.35,o*(1-sv((t-1.3)/.3))),aprieta:.7*j,ceja:.8,contenta:.9*sv((t-1.3)/.3),risa:.6*sv((t-1.45)/.3)}}},camara:(a,t)=>a?{ojo:P(-6.15,.98,9.72),mira:P(-4.30,.90,9.62),fov:56}:{ojo:P(-6.05,.98,9.92),mira:P(-4.30,.90,9.66),fov:41}}}},
  // ── Detrás de la farola de arriba. Ferran está convencido ──
  farola:{pista:'detrás de la otra farola',x:A(4.281,6.536)[0],z:A(4.281,6.536)[1],y:.133+.465,g:E,solo:[21],sonido:'esc:aguanta',nombre:'La otra farola',onoma:'mmmpf…',llega:'esc:pisa',hallazgo:farola,busca:en(5.72,6.536,O,{r:1.5,texto:'Mirar detrás de la farola',icono:'farol'}),salida:[A(5.0,6.1)],entra:[A(5.0,6.1)],brinca:A(5.05,6.95),salto:{alto:.25,dura:.36},
   plano:(a,l,fin)=>fin?a?{ojo:P(5.0,1.32,10.65),mira:P(4.86,1.16,6.5),fov:62}:{ojo:P(5.0,1.12,9.75),mira:P(4.98,1.04,6.5),fov:42}:a?{ojo:P(8.05,1.92,6.536+.30*l),mira:P(4.4,1.36,6.536),fov:52}:{ojo:P(7.95,1.90,6.536+.30*l),mira:P(4.4,1.33,6.536),fov:41},
   pose:o=>({firme:1,inclina:-.08,mano:k=>({k:.95,x:k*.17,y:.66,z:.02,rx:.1,forma:'abierta',fuera:.2}),cara:{cierra:.98,hincha:.9*(1-(o.aparte?1:0)),aprieta:.3}}),
   yo:{x:A(4.80,6.94)[0],z:A(4.80,6.94)[1],g:S,alto:0,salida:[],en:en(4.95,7.25,N,{r:1.5}),aparta:[0,.62,0],entra:a=>a?{ojo:P(7.9,1.4,7.2),mira:P(4.7,.85,6.8),fov:58}:{ojo:P(7.7,1.2,7.1),mira:P(4.7,.85,6.8),fov:46},
    // Tiesa como un palo: si el palo es delgado, tú más.
    cuerpo:q=>({firme:1,inclina:-.05,nuca:-.02+.03*q.calla,ladea:.10*(q.vaiven||0)*(1-q.calla)+.16*q.asoma,vuelve:.55*(q.vaiven||0),mano:manoBoca(q,k=>({k:.95,x:k*.15,y:.56,z:.02,rx:.1,forma:'abierta',fuera:.2}))}),
    // Lo que él mira a un lado, tú lo miras al otro.
    vive(t,q,quien,dt){const b=quien.b,m=quien.est==='inspecciona'?sin((quien.t-1.5)*3.0)*pulso(quien.t,1.4,1.7,3.0,3.3):0;q.vaiven=(q.vaiven||0)+(m-(q.vaiven||0))*(1-exp(-9*dt))},
    mira:{dura:5.2,ronda:(u,t)=>{const [x,z]=A(4.80,mez(5.5,6.13,sv((t-.2)/.6)));return [x,z,t>.55?N:S,0]},pose(P,t,w,q){const m=sin((t-1.5)*3.0)*pulso(t,1.4,1.7,3.0,3.3),c=pulso(t,.7,.95,1.3,1.6),e=pulso(t,3.35,3.6,4.5,4.8);P.agacha=.06*w;P.inclina=-.08*w;P.nuca=-.10*c;P.ladea=.10*m;q.b.pose.lookYaw=.9*m;P.cara={ceja:.5*abs(m)+.7*e,cierra:.9*c,tuerce:.6*e,contenta:.4};P.mano=k=>k<0?c>.05?{k:c,x:-.10,y:1.02,z:.23,rx:-2.2,rz:.9,forma:'abierta',fuera:.9}:e>.05?{k:e,x:-.20,y:.98,z:-.08,rx:-2.4,forma:'puno',fuera:1}:null:null},
     guion:[[.8,(M,q,voz)=>{voz('¡Uf! Qué cansado es buscar.',{dur:1.3})}],[3.0,(M,q,voz)=>{const [x,z]=A(4.7,6.4);M.sonar('esc:farola',{x,z,y:1,fuerza:.25,tono:1.2});voz('Esta farola… ¿respira?',{dur:1.3})}],[4.25,(M,q,voz)=>{voz('Bah. Será la corriente.',{dur:1.4});q.dijo=true}]]},
    camara:a=>a?{ojo:P(8.0,1.15,6.536),mira:P(4.7,.92,6.536),fov:50}:{ojo:P(7.6,1.08,6.536),mira:P(4.7,.92,6.536),fov:42},
    asoma:a=>({ojo:P(4.92,1.02,6.98),mira:P(4.0,.95,2.4),fov:a?78:64}),
    pillada:{ojos:true,dura:1.25,en:[...A(5.30,6.78),O+.95],pose:t=>({agacha:.05,inclina:.12,ladea:.50*(1-sv((t-.35)/.25)),cara:{pasma:.7*pulso(t,.05,.2,.5,.8),contenta:sv((t-.45)/.3),ceja:.9}}),camara:(a,t,b,c)=>({ojo:P(4.42,1.12,7.34),mira:[c.x,c.y-.03,c.z],fov:(a?62:46)-3*sv(t)})},
    rival:A(5.55,5.7)}}
 }
}
