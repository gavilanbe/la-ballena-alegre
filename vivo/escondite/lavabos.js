// El escondite en los lavabos: el bloque de los aseos y la lavandería que da a la plaza (WC 2).
// Aquí está todo lo que es de este sitio: la base, los rincones, por dónde se mira y por dónde va quien busca.
import {tiza,cuboNegro,tendedero,pielDePlatano} from './atrezo.js'
import {WC2,abrirCabina} from './aseo.js'
import {crearGrifo,crearHuellas} from './pistas.js'
import {panza,encaramada} from './posturas.js'
import {manoBoca} from './dentro.js'
import {sin,cos,PI,min,max,abs,atan2,hypot,mez,sv,lim,pulso} from './comun.js'
// Los ejes del edificio: u hacia la plaza, v hacia la calle del norte.
export const W=(u,v)=>[241-.99704*u-.07692*v,361.69+.07692*u-.99704*v]
const W3=(u,y,v)=>{const [x,z]=W(u,v);return [x,.14+y,z]}
const O=-1.494,E=1.648,N=-3.065,S=.077,SUELO=.14
// La piel de plátano del fondo acaba, claro, de sombrero.
const sombrero=t=>{const P=t.platano;t.cabeza()?.add(P);P.visible=true;P.position.set(.02,.33,.0);P.rotation.set(-.10,.5,.12);P.scale.setScalar(1.25)}
let quieto_=false;const M_quieto=()=>quieto_
const manos=(x,y,z,o)=>s=>({k:.95,x:s*x,y,z,rx:-1.6,forma:'abierta',fuera:.6,...o})
const [RX,RZ]=W(8.45,.5965),[PX,PZ]=W(.60,.45),[SX,SZ]=W(8.02,-2.78),[CX,CZ]=W(9.74,2.96),cab={get x(){const p=WC2.puerta;return p.fondo.x+(p.fuera.x-p.fondo.x)*.24},get z(){const p=WC2.puerta;return p.fondo.z+(p.fuera.z-p.fondo.z)*.24}}
const punto=(u,v,g,o)=>{const [x,z]=W(u,v);return {x,z,g,...o}}
// Un hueco alargado por el que se mira: lo demás, a oscuras.
const RAJA='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="fR"><feGaussianBlur stdDeviation="1.6 .4"/></filter></defs><path fill-rule="evenodd" fill="#3b4048" filter="url(#fR)" d="M-9 -9H109V109H-9ZM27 -9V109H73V-9Z"/></svg>'
const BUZON='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="fB"><feGaussianBlur stdDeviation=".3 1.3"/></filter></defs><path fill-rule="evenodd" fill="#0d1113" filter="url(#fB)" d="M-9 -9H109V109H-9ZM-9 31Q50 23 109 31V70Q50 79 -9 70Z"/></svg>'
const OJALES='<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><defs><pattern id="ry" width="13" height="10" patternUnits="userSpaceOnUse"><rect width="13" height="10" fill="#cfc8bb"/><rect x="3" width="3.4" height="10" fill="#8fa9b9"/><rect x="8.4" width="1" height="10" fill="#a9bac4"/></pattern><filter id="fO"><feGaussianBlur stdDeviation=".7"/></filter></defs><path fill-rule="evenodd" fill="url(#ry)" filter="url(#fO)" d="M-9 -9H169V109H-9ZM47 24C66 21 76 34 74 51C72 70 60 79 45 77C28 74 21 62 23 47C25 34 33 26 47 24ZM114 23C131 24 139 35 138 50C137 67 127 78 112 77C96 76 86 65 87 48C88 33 98 22 114 23Z"/></svg>'
const B={x:241.52,z:357.96,g:S,mx:241.50,mz:358.40,y:.98,junto:-.52,mano:1,nombre:'La pared',cuenta:'Contar contra la pared',icono:'escondite',
 // Al otro lado de por donde mira la cámara: detrás de ella, a la vista, y ninguna gorra por delante.
 corro:n=>[[240.20,357.50],[239.45,357.05],[239.75,356.20],[240.60,356.50],[238.75,357.55]][n],
 // En fila, pero dejando libre el paso pegado a la pared: por ahí se llega corriendo.
 preso:n=>[238.55-.58*n,356.75-.04*n],cara:[240.18,357.28],
 mochila:{x:242.80,z:358.12,g:PI+S+.25},reojo:-1.75,
 // La tapia de listones pasa a metro y medio: de pie, la cámara va siempre de esta parte.
 cam:a=>a?{ojo:[243.50,1.46,356.55],mira:[241.20,.98,358.1],fov:66}:{ojo:[243.75,1.50,356.75],mira:[241.05,1.00,357.95],fov:50},
 grito:a=>a?{ojo:[240.66,1.16,356.30],mira:[241.44,1.00,357.95],fov:66}:{ojo:[240.35,1.12,356.10],mira:[241.40,1.02,357.95],fov:50},
 // Si se pierde, de frente a la pared: quien ha ganado, a un lado, y tú al otro.
 golpe:(a,pierde)=>pierde?a?{ojo:[240.22,1.36,356.12],mira:[241.24,.84,357.95],fov:74,n:3}:{ojo:[240.26,1.14,356.14],mira:[241.26,.88,357.95],fov:55,n:3}:a?{ojo:[243.45,1.56,356.50],mira:[241.22,.93,357.9],fov:66}:{ojo:[243.28,1.52,356.18],mira:[241.28,.99,357.88],fov:47},trasP:3.62,rivalP:3.40,
 // La raya de tiza, de cerca y con la mano a la vista; y luego, todos.
 fiesta:a=>a?{ojo:[241.16,1.34,356.44],mira:[242.02,1.04,358.2],fov:68}:{ojo:[241.12,1.30,356.32],mira:[242.05,1.04,358.2],fov:50},
 // El retrato, delante de la pared: la cámara, desde el pinar, por donde no llega la tapia.
 retrato:{g:-2.94,yo:[239.20,357.00],cam:a=>a?{ojo:[238.35,1.72,352.55],mira:[239.22,.84,357.1],fov:60}:{ojo:[238.55,1.40,353.50],mira:[239.20,.82,357.1],fov:44}},
 // El cambio, en dos planos: cara a cara; y, desde el otro lado, quien para se va a la pared y tú sales pitando.
 sale:{x:240.35,z:356.55,g:-1.85},cambio:(a,t)=>t>1.95?a?{ojo:[243.55,1.42,356.75],mira:[240.75,.78,357.10],fov:62}:{ojo:[243.40,1.12,356.80],mira:[240.80,.80,357.25],fov:46}:a?{ojo:[243.30,1.40,356.62],mira:[240.60,.72,357.62],fov:70}:{ojo:[242.95,1.18,356.60],mira:[240.46,.84,357.52],fov:46},
 golpea(M,k,b){const p=b?b.p:M.K.p,x=p.x-.05,z=358.34;M.sonar('esc:muro',{x:p.x,z:p.z,y:1.1,fuerza:k*1.25});M.motas({x,y:B.y+.14,z},{n:20,color:['#e8c9a0','#cfa26c','#f6ead4'],vel:.9,sube:.35,cae:1.7,roza:2.2,dur:.95,tam:.034,crece:2.2,alfa:.85,dir:[0,-1]});M.motas({x,y:B.y+.14,z},{n:7,color:['#fff8ea'],vel:.35,sube:.12,cae:-.02,roza:1.4,dur:1.3,tam:.11,crece:2.6,suave:1,alfa:.35})}}
export const LAVABOS={
 id:'lavabos',nombre:'Los lavabos',gente:[4,7,13,22,0],gorra:new Set([0,13]),suelo:SUELO,base:B,
 // Por dónde se está: cambia lo que se oye y desde dónde se mira.
 zona(x,z){const u=-(x-241)*.99704+(z-361.69)*.07692,v=-(x-241)*.07692-(z-361.69)*.99704;return u>.2&&u<8.95&&v>-3.75&&v<3.3?'lavanderia':u>-9&&u<.05&&v>-3.75&&v<3.2?'aseo':'fuera'},
 techado:z=>z!=='fuera',
 // Las pinzas de la sábana, solo cuando se ven.
 ahorra(M,t){const si=M.dist({x:SX,z:SZ})<25;for(const m of t.tendedero.pinzas)m.visible=si},
 // A qué suena el suelo: los aseos y el pie de las pilas, siempre mojados; el escalón, a losa.
 piso(x,z){const q=LAVABOS.zona(x,z);return q==='aseo'||q==='lavanderia'&&WC2.pilas.some(p=>hypot(p.grifo.x-x,p.grifo.z-z)<1.25)?'mojado':q==='lavanderia'?'paso':z>357.15&&z<359?'losa':'tierra'},
 frases:{empieza:'¡Vale, paro yo! ¡Cuento hasta diez!'},
 dicen:{0:'¡Jo! ¿Se me veía la gorra?',4:'¡No vale, me estaba riendo!',7:'¡Halaaa! ¡Qué susto!',13:'¡Si no he hecho ni un ruido!',22:'¡Casi, casi no me ves!'},
 // Dónde va la raya número n+1 en la tiza de la pared, y desde dónde se pinta.
 raya(n){const i=n%20,x=241.98+.46-(174+((i%10)/5|0)*138+(i%5<4?i%5*21:34))/500,y=1.58-(154+(i/10|0)*58)/500;return {x:x+.25,z:357.985,g:S,tras:[241.50,357.62],suyo:[241.02,356.66],en(u,P){P[0]=x-.006*u;P[1]=y-.088*u;P[2]=358.30;return P}}},
 llegan:[232.0,355.6],
 // Hasta dónde se aleja quien busca: a esto se espera para salir corriendo.
 lejos:[[229.2,357.4,E],[251.2,357.2,O],[246.6,353.5,PI],[231.6,352.3,-2.7],[237.2,363.9,N]],
 monta(M){
  const t={};quieto_=!!M.quieto;t.cubo=cuboNegro(M,{x:CX,z:CZ,g:-1.9});t.tendedero=tendedero(M,{A:W(6.5,-3.55),B:W(8.80,-1.10),alto:1.66,suelo:SUELO});t.tiza=tiza(M,{x:241.98,y:1.30,z:358.329,g:PI+S})
  t.platano=pielDePlatano(M);t.cabeza=()=>M.K.player.head;t.grifo=crearGrifo(M);t.huellas=crearHuellas(M);t.puerta=0
  t.gotea=()=>{const o=WC2.pilas[4+(Math.random()*3|0)];M.motas({x:o.grifo.x,y:1.1,z:o.grifo.z},{n:9,color:['#d8f4ff','#a9dcf0'],vel:.5,sube:.3,cae:6,dur:.6,tam:.016,crece:1,alfa:.9})}
  return t},
 abrirCabina,
 // Pistas al acabar de contar: del grifo que se ha quedado abierto salen dos rastros mojados. Uno lleva a alguien; el otro, no.
 pistas(M,t,gente){
  t.grifo.abre(3+(Math.random()*3|0));t.huellas.borra()
  // Del agua se sale por delante: la pila es maciza, y desde su centro no hay camino a ninguna parte.
  const G=t.grifo.pila,dx=G.x-G.grifo.x,dz=G.z-G.grifo.z,l=Math.hypot(dx,dz)||1,p={x:G.x+dx/l*.35,z:G.z+dz/l*.35},R=LAVABOS.rincones,L=gente.filter(o=>['sabana','rendija','cabina','cubo'].includes(o.rincon)),o=L[Math.random()*L.length|0]
  if(o){const b=R[o.rincon].busca,r=M.camino(p,[[b.x,b.z]]);if(r?.length)t.huellas.anda(p,r,{tarda:-9})}
  const vacio=Object.keys(R).find(k=>!gente.some(q=>q.rincon===k))||'seto',b=R[vacio].busca,r=M.camino(p,[[b.x,b.z]]);if(r?.length)t.huellas.anda(p,r,{reves:true,tarda:-9,hasta:7})},
 // Lo que el sitio hace por su cuenta mientras se juega.
 tick(M,t,dt){t.grifo.tick(dt);t.huellas.tick(dt)
  if(!t.tendedero.limpio&&!t.tirando&&(t.seca=(t.seca||0)+dt)>6&&M.dist({x:SX,z:SZ})>7&&!M.enPantalla(t.tendedero.x,t.tendedero.z,1.2)){t.seca=0;t.tendedero.tiende()}
  // La tapa del cubo y la cáscara vuelven a su sitio cuando nadie mira.
  if(t.sinTapa&&M.dist({x:CX,z:CZ})>6&&!M.enPantalla(CX,CZ,1.2)){t.sinTapa=false;t.cubo.abre(0)}
  if(t.puerta>0&&!t.usa&&!M.cerca(WC2.puerta.fuera,2.3)){t.puerta=max(0,t.puerta-dt*1.5);abrirCabina(t.puerta);if(!t.puerta)M.sonar('esc:bisagra',{x:cab.x,z:cab.z,y:1,fuerza:.7})}},
 limpia(M,t){t.grifo.borra();t.huellas.borra();if(!t.tendedero.limpio)t.tendedero.tiende();t.tendedero.sabana.u.capaK.value=0;t.puerta=0;abrirCabina(0);t.cubo.parte();t.cubo.abre(0);t.sinTapa=false;t.platano.visible=false;M.K.scene.add(t.platano)},
 rincones:{
  // ── Pegada a la pared de rendijas ──
  rendija:{pista:'por las rendijas',x:RX,z:RZ,g:O,sinGorra:true,sonido:'risita',nombre:'Las rendijas',onoma:'ris, ras',llega:'esc:roza',busca:punto(9.42,.60,E,{r:1.35,texto:'Mirar por la rendija',icono:'ojo'}),hallazgo:'rendija',salida:[],
   huecos:[-2,-1,0,1,2].map(k=>W(8.834,.5965+.479*k)),
   pose:o=>o.aparte?{agacha:.08+.12*o.encoge,mano:s=>({k:.95,x:s*.05,y:.68,z:.17,rx:-2.4,forma:'abierta',fuera:.9}),cara:{hincha:.8,ceja:.5,contenta:.7}}:{agacha:.10+.22*o.encoge,inclina:.10,mano:manos(.17,.74,.27,{rx:-1.5,forma:'abierta',fuera:.4}),cara:{contenta:.6,ceja:.5}},
   yo:punto(8.60,.5965,E,{en:punto(7.75,.60,E,{r:1.5}),alto:0,desde:W(7.7,.6),
    cuerpo:q=>({agacha:.10+.10*q.cerca,inclina:-.05,fondo:-.02,nuca:.02,vuelve:.45*sin(q.t*.7)*(1-q.cerca)*(1-q.calla)+.55*q.asoma,mano:manoBoca(q,k=>({k:.9,x:k*.22,y:.66,z:-.13,rx:-.5,ry:k*.3,forma:'abierta',fuera:1}))}),
    // Va mirando de rendija en rendija, y en la de en medio le tapa el agujero tu cogote.
    mira:{dura:4.4,en:[.78,.16],ronda:u=>{const e=min(4,u*4.6),i=e|0,[x,z]=W(9.24,.5965+.479*(2-i-sv((e-i-.52)/.48)));return [x,z,E]},pose(P,t,w){P.agacha=.06*w;P.inclina=.20*w;P.nuca=.02;P.ladea=0;P.mano=k=>({k:w,x:k*.18,y:.84,z:.23,rx:-1.5,forma:'abierta',fuera:.4})},guion:[[.7,(M,q,voz)=>voz('¿Hola? ¿Hay alguien ahí?',{dur:1.3})],[2.35,(M,q,voz)=>{voz('Qué oscuro está esto…',{dur:1.4});q.dijo=true}]]},
    camara:(a,q,b)=>a?{ojo:W3(6.95,1.18,.44),mira:W3(8.7,.93,.62),fov:58}:{ojo:W3(7.05,1.12,.16),mira:W3(8.75,.97,.66),fov:48},
    asoma:a=>({ojo:W3(8.80,.98,.5965),mira:W3(10.6,.90,.62),fov:a?78:66,tapa:RAJA}),
    // Te vuelves… y en el hueco hay un ojo enorme.
    pillada:{ojos:true,dura:1.2,en:[...W(9.235,.675),E],pose:t=>({inclina:.06+.05*sv(t/.3),cara:{pasma:.8*pulso(t,.0,.1,.5,.8),ceja:.9,contenta:sv((t-.5)/.3)},mano:k=>({k:.9,x:k*.17,y:.80,z:.24,rx:-1.5,forma:'abierta',fuera:.4})}),camara:(a,t)=>({ojo:W3(8.62-.06*sv(t/.5),1.00,.60),mira:W3(9.3,.955,.61),fov:a?66:50})}})},
  // ── Debajo de la pila larga ──
  pila:{pista:'debajo de las pilas',x:PX,z:PZ,g:S,sinGorra:true,sonido:'esc:aguanta',nombre:'Debajo de la pila',onoma:'¡plof!',llega:'esc:roza',busca:punto(1.45,1.75,.94,{r:1.5,texto:'Agacharse a mirar',icono:'ojo'}),hallazgo:'pila',salida:[W(1.52,.62)],
   // La cara de quien está tumbado; a ras de suelo se la mira de frente, y ya en pie, de perfil los dos.
   cara:W3(.62,.20,1.03),ras:a=>({ojo:W3(.98,.115,1.88),mira:W3(.62,.235,1.02),fov:a?64:43}),plano:a=>a?{ojo:W3(2.35,1.30,2.55),mira:W3(1.46,.80,.85),fov:58}:{ojo:W3(3.20,.98,1.30),mira:W3(1.40,.74,1.18),fov:49},
   postura:o=>({hace:panza,clave:'escPanza',ya:true,tapa:o.tapa??1,cuca:o.cuca||0,gira:o.gira||0,rie:o.rie||0,alza:o.alza||0,duele:o.duele||0}),
   // De lado, encogida, con la oreja en el suelo: primero al suelo y luego rodando hasta la pared.
   yo:punto(.60,1.05,O,{sale:W(1.46,.78),aparta:[1.78,0,PI/2],alto:.125,suelo:SUELO,tarda:1.15,baja:.35,
    trayecto(u){const a=sv((u-.50)/.50),[x,z]=W(mez(1.42,.60,a),mez(1.20,1.05,a));return [x,SUELO+.125*sv(u/.55),z]},
    cuerpo:q=>{const u=sv(q.entra/.58),r=q.risa;return {bascula:-1.40*u,ladea:.10*u+.02*r*sin(q.t*23),tuerce:(.52+.10*q.asoma)*u,agacha:1.05*u,firme:1,sinMochila:true,nuca:.02,vuelve:.10*sin(q.t*.6)*(1-q.calla)*(1-q.cerca),mano:manoBoca(q,k=>k<0?{k:u,x:-.06,y:.72,z:.22,rx:-1.9,rz:.6,forma:'abierta',fuera:.7}:{k:u,x:.10,y:.62,z:.24,rx:-1.6,forma:'abierta',fuera:.6})}},
    // Sus pies van y vienen a un palmo de tu nariz.
    corta:true,mira:{dura:4.2,ronda:u=>{const [x,z]=W(1.36,1.85-1.95*sv((u-.08)/.40)+.75*sv((u-.62)/.3));return [x,z,E]},guion:[[1.1,(M,q,voz)=>voz('Mmm… ¿A qué huele aquí?',{dur:1.3})],[2.7,(M,q,voz)=>{voz('¡A pies! ¡Puaj!',{dur:1.2});q.dijo=true}]]},
    camara:(a,q,b,s)=>b.est==='inspecciona'?a?{ojo:W3(3.05,.50,.35),mira:W3(.72,.40,.45),fov:58}:{ojo:W3(2.95,.36,.95),mira:W3(.70,.36,.45),fov:46}:s.f==='entra'?{ojo:W3(3.10,.95,.40),mira:W3(1.0,.48,.75),fov:a?64:52}:a?{ojo:W3(2.55,.52,.55),mira:W3(.70,.32,.42),fov:56,k:5}:{ojo:W3(2.18,.31,.62),mira:W3(.62,.27,.34),fov:50,k:5},
    asoma:a=>({ojo:W3(1.02,.17,.02),mira:W3(4.4,.42,.55),fov:a?82:70,vuelco:M_quieto()?0:.16}),
    // Tumbada, el mundo entero está de lado: la cara que baja a mirarte, también.
    pillada:{ojos:true,dura:1.25,en:[...W(1.62,.62),E],pose:t=>{const u=sv(t/.28);return {agacha:1.05*u,inclina:.55*u,nuca:.16*u,ladea:.12*u,cara:{pasma:.7*pulso(t,.05,.2,.55,.8),ceja:.9,contenta:sv((t-.45)/.3)},mano:k=>({k:u,x:k*.20,y:.34,z:.20,rx:-1.2,forma:'abierta',fuera:.7})}},camara:(a,t,b,c)=>({ojo:W3(.60,.27,.42),mira:[c.x,c.y-.03,c.z],fov:(a?70:54)-3*sv(t),vuelco:a?.5:.80})}})},
  // ── Detrás de la sábana tendida ──
  sabana:{pista:'detrás de la sábana',x:SX,z:SZ,g:2.36,sonido:'risita',nombre:'Detrás de la sábana',onoma:'fru, fru',llega:'esc:sabana',busca:punto(6.98,-1.98,-.78,{r:1.35,texto:'Tirar de la sábana',icono:'cometa'}),hallazgo:'sabana',salida:[W(8.45,-1.72),W(8.05,-.92)],
   plano:(a,k)=>a?{ojo:[234.30+.02*k,1.62-.10*k,362.72],mira:[233.62,.88+.04*k,364.9],fov:66-6*k}:{ojo:[232.95,1.27-.10*k,362.62],mira:[mez(233.80,233.72,k),.84+.04*k,364.55],fov:53-6*k},
   pose:o=>({agacha:.05+.2*o.encoge,mano:s=>({k:.95,x:s*.05,y:.66,z:.17,rx:-2.4,forma:'abierta',fuera:.9}),cara:{hincha:.6,ceja:.4}}),
   // De espaldas a la tela: la sombra crece detrás de ella y solo lo ve con el rabillo del ojo.
   yo:punto(8.30,-2.36,-.70,{alto:0,desde:W(8.45,-1.72),entra:a=>a?{ojo:W3(5.9,1.45,-.40),mira:W3(8.0,.85,-1.95),fov:60}:{ojo:W3(5.7,1.18,-.75),mira:W3(7.95,.82,-1.95),fov:46},
    cuerpo:q=>({agacha:.05+.14*q.cerca,inclina:.04,nuca:.03,vuelve:(.55*pulso(q.t%3.6,.5,.9,1.7,2.2)*sv(q.cerca*1.6)-.12)*(1-q.calla),mano:manoBoca(q,k=>({k:.9,x:k*.09,y:.66,z:.19,rx:-2.2,forma:'puno',fuera:.8}))}),
    mira:{dura:4.2,guion:[[.9,(M,q,voz)=>voz('Esta sábana se mueve…',{dur:1.4})],[2.9,(M,q,voz)=>{voz('Será el viento.',{dur:1.2});q.dijo=true}]]},
    camara:(a,q,b)=>a?{ojo:W3(8.72,1.50,-3.40),mira:W3(7.95,.92,-2.05),fov:74}:{ojo:W3(8.74,1.36,-3.46),mira:W3(7.72,.95,-2.16),fov:66},
    asoma:a=>({ojo:W3(7.90,.86,-1.90),mira:W3(5.2,.80,.75),fov:a?82:70,tapa:OJALES}),
    // ¡Zas! Saltan las cinco pinzas y ahí está, con la tela en las manos.
    pillada:{ojos:true,dura:1.55,en:[...W(7.02,-1.98),-.78],abre(M,t){t.salta=0;M.sonar('esc:tiron')},
     pose:t=>({agacha:.12*pulso(t,.0,.15,.35,.6),inclina:.10-.22*pulso(t,.1,.3,.4,.7),cara:{contenta:sv((t-.5)/.2),risa:.6*sv((t-.7)/.2),ceja:.8},mano:k=>{const u=1-sv((t-.62)/.2);return u>.01?{k:u,x:k*.20,y:mez(.98,.55,sv((t-.12)/.35)),z:.30,rx:-1.6,forma:'puno',fuera:.5}:null}}),
     vive(M,t,u,dt){const Q=t.tendedero,C=Q.sabana,L=[2,1,3,0,4];while(t.salta<5&&u>.10+.06*t.salta)Q.salta(L[t.salta++]);if(u>.36&&!t.suelta){t.suelta=true;Q.solida(false);M.sonar('esc:sabana');const [ax,az]=[-Q.nx,-Q.nz],h=Math.sign(Q.local(SX,0,SZ)[2])||1;C.lanza((i,j)=>[ax*h*(1.5+.6*j),.5,az*h*(1.5+.6*j)])}if(u<.05)t.suelta=false;C.u.capaK.value*=1-min(1,6*dt);C.avanza(dt,{suelo:SUELO-Q.Y+.012,viento:.12,t:u});Q.tick(dt)},
     camara:(a,t)=>({ojo:W3(8.32,1.03,-2.40),mira:W3(7.05,mez(.98,.90,sv(t/1.2)),-1.96),fov:a?74:58})},
    // El teatro de sombras: quien busca, entre la luz y la tela.
    vive(t,q,quien,dt){const Q=t.tendedero,C=Q.sabana,p=quien.b.p,[s,,f]=Q.local(p.x,SUELO,p.z),lado=Math.sign(Q.local(SX,0,SZ)[2])||1,d=-f*lado,u=C.u,k=d>0?lim(1.35-d/4.2)*lim((s+1.6)*1.5)*lim((3.5-s)*1.5):0;u.capaK.value+=(.92*k-u.capaK.value)*(1-Math.exp(-9*dt))
     const e=1+.10*max(0,d),h=Q.Y-SUELO,X=.95+(s-.95)*(1-.06*min(5,d)),P=(x,y)=>[X+x*e,h-y*e],b=quien.b,g=b.eyes,paso=sin((b.pose.walked>0?1:0)*p.x*9+p.z*9)*.12*min(1,(b.orden?.vel||0)/1.2),toca=quien.est==='inspecciona'?sv((quien.t-.9)/.5)*(1-sv((quien.t-2.7)/.5)):0,cap=u.capa.value,R=u.capaR.value,pon=(i,a,c,r)=>{const A=P(...a),D=P(...c);cap[i].set(A[0],A[1],D[0],D[1]);R[i]=r*e}
     u.capaB.value=mez(.022,.11,lim(d/3.5));const ag=(b.pose.encargo?.agacha||0)*.26,y=v=>v-ag
     pon(0,[0,y(g+.02)],[0,y(g+.05)],.155);pon(1,[0,y(.42)],[0,y(.70)],.105);pon(2,[-.05,y(.40)],[-.06-paso,.04],.045);pon(3,[.05,y(.40)],[.06+paso,.04],.045);pon(4,[-.09,y(.72)],[mez(-.17,-.30,toca),y(mez(.45,1.02,toca))],.034);pon(5,[.09,y(.72)],[mez(.17,.12,toca),y(mez(.45,.95,toca))],.034);pon(6,[0,y(g+.12)],[lado*.14,y(g+.11)],.05)
     // La mano aprieta la tela, que se hincha hacia ti.
     if(toca>.02){const X2=s+.05*sin(quien.t*5),y2=SUELO+.86+.05*sin(quien.t*3.3);C.despierta=max(C.despierta,.3);const nx=Q.nx*lado,nz=Q.nz*lado,z0=.20*toca-.15;t.bola||=[[0,0,0,.17]];t.bola[0][0]=Q.dx*(X2-.95)+nx*z0;t.bola[0][1]=y2-Q.Y;t.bola[0][2]=Q.dz*(X2-.95)+nz*z0;C.avanza(dt,{bolas:t.bola,suelo:-9,viento:.10,t:quien.t})}else if(C.despierta>0)C.avanza(dt,{suelo:-9,viento:.10,t:quien.t})}})},
  // ── En la cabina de en medio, encima del váter ──
  cabina:{pista:'en el váter de en medio',get x(){return cab.x},get z(){return cab.z},g:E,sonido:'esc:zuecos',nombre:'La cabina de en medio',onoma:'¡clac!',llega:'esc:bisagra',puerta:true,suena:(M,t,n)=>{t.puerta=n?1.2:0;abrirCabina(n?1.2:0);t.usa=!!n},busca:{x:243.20,z:361.31,g:O,r:1.2,texto:'Llamar a la puerta',icono:'puerta'},hallazgo:'cabina',atras:[243.62,361.80],salida:[[243.02,361.22]],sola:true,
   postura:o=>({hace:encaramada,clave:'escVater',ya:true,alto:.42,patas:o.patas??1,pies:o.pies,tapa:o.tapa??1,rie:o.rie||0}),
   yo:{sale:[242.98,361.30],get x(){return cab.x},get z(){return cab.z},g:E,alto:.42,suelo:SUELO,desde:[243.0,361.32],tarda:1.15,abre(t,n){t.usa=n===1;t.puerta=n===2?1.3:0;abrirCabina(n===1?1.1:t.puerta)},entra:a=>a?{ojo:[243.66,1.62,359.55],mira:[242.55,.98,361.40],fov:66}:{ojo:[243.60,1.42,359.80],mira:[242.55,.98,361.40],fov:54},
    trayecto(u){const a=lim(u/.62),b=sv((u-.62)/.38);return [mez(243.0,cab.x+.42,a)-.42*b,SUELO+.42*b+.16*sin(PI*b),mez(361.32,cab.z,a)]},
    // Aguantar es subir los pies al asiento; al aflojar, las puntas buscan el suelo.
    cuerpo:q=>{const u=q.entra>.7?1:0,r=.05*(1-q.pies);return {agacha:1.0*u,inclina:.10,nuca:-.04,vuelve:.25*sin(q.t*.8)*(1-q.cerca)*(1-q.calla)+.4*q.asoma,pies:u?[{x:-.055,y:0,z:-.03},{x:.055,y:0,z:.03}]:null,mano:manoBoca(q,k=>({k:u*.95,x:k*.12,y:.48,z:.27,rx:-1.4,forma:'abierta',fuera:.8}))}},
    // Llaman. Y si no te estás tapando la boca, contesta la señora.
    mira:{dura:4.9,pose(P,t,w){P.inclina=.16*w;P.agacha=0;P.nuca=.02;const g=pulso(t,.45,.62,1.05,1.25);P.mano=k=>k<0?{k:max(g,pulso(t,1.6,1.8,4.3,4.6)*.8),x:-.07,y:.96,z:.25+.045*abs(sin((t-.62)*19))*g,rx:-1.5,forma:g>.3?'puno':'abierta',fuera:.5}:null},
     guion:[[.62,(M,q,voz)=>{M.sonar('esc:toctoc',{x:cab.x,z:cab.z,y:1.1});q.capa.ruido('toc, toc',{pan:-.62,alto:.40,cerca:.8});voz('¿Hay alguien?',{dur:1.1,tarda:.45})}],[2.35,(M,q)=>{q.senora=!q.dentro()?.calla;if(q.senora){M.sonar('esc:ocupado',{x:cab.x,z:cab.z,y:1.2,fuerza:1.2});M.dice('yo','¡Ocupaaado!',{dur:1.2,voz:false})}}],[3.55,(M,q,voz)=>{voz(q.senora?'¡Uy! ¡Perdone, señora!':'Nada. Estará estropeado.',{dur:1.4});q.dijo=true;if(q.senora)q.sospecha=0}]]},
    camara:(a,q,b)=>b.est==='inspecciona'&&b.t<1.7?{ojo:[241.34,.40,361.02],mira:[242.72,.26,361.44],fov:a?84:66,n:2}:a?{ojo:[242.50,2.12,361.24],mira:[241.62,1.18,361.46],fov:72}:{ojo:[242.47,1.98,361.12],mira:[241.58,1.20,361.47],fov:62},
    asoma:a=>({ojo:[242.10,2.24,361.33],mira:[243.55,.95,360.30],fov:a?84:72}),
    pillada:{ojos:true,dura:1.25,en:[242.96,361.33,O],abre(M,t){M.sonar('esc:portazo',{x:cab.x,z:cab.z,y:1});t.puerta=0},vive(M,t,u){abrirCabina(1.38*sv(u/.13)-.16*pulso(u,.13,.2,.22,.34))},pose:t=>({inclina:.10,cara:{contenta:1,ceja:.8,risa:.5*sv((t-.5)/.2)}}),camara:(a,t)=>({ojo:[241.70,1.40,361.45],mira:[242.98,1.00,361.35],fov:(a?76:60)-4*sv(t)})}}},
  // ── Dentro del cubo negro ──
  cubo:{pista:'dentro del cubo',x:CX-sin(N)*.012,z:CZ-cos(N)*.012,g:N,testa:1,estrecho:.79,sinGorra:true,sola:true,sonido:'esc:aguanta',nombre:'El cubo negro',onoma:'¡clonc!',llega:'esc:tapaCae',suena:(M,t,n)=>t.cubo.abre(n?1:0,.6),busca:punto(9.74,3.74,S,{r:1.3,texto:'Levantar la tapa',icono:'subir'}),hallazgo:'cubo',hundida:.52,salida:[W(10.45,3.35)],
   pose:o=>({firme:1,mano:s=>({k:1,x:s*.07,y:.62,z:.05,rx:-1.2,forma:'puno',fuera:.1})}),
   yo:{sale:W(10.35,3.45),x:CX,z:CZ,g:N+.26,alto:-.17,tarda:1.1,cabeza:.88,desde:W(10.35,3.35),entra:a=>a?{ojo:W3(11.4,1.35,5.4),mira:W3(9.95,1.05,3.05),fov:64}:{ojo:W3(12.1,1.15,5.0),mira:W3(9.95,1.06,3.05),fov:50},
    abre(t,n){if(n===1){t.cubo.abre(1,.5);t.tapaU=1}if(n===0){t.cubo.parte(N+.39);sombrero(t)}if(n===2){t.cubo.parte();t.cubo.abre(0)}},
    trayecto(u){const [x,z]=W(10.35,3.35),a=sv(u/.7),y=.0;return [mez(x,CX,a),y-.17*sv((u-.8)/.2)+.80*sin(PI*lim((u-.08)/.86))*(u<.94?1:0),mez(z,CZ,a)]},
    // Hecha un ovillo en el fondo; la tapa le hace de gorra.
    cuerpo:q=>{const u=q.entra<1?0:1;return {firme:1,agacha:u?1.30+.16*max(q.calla,sv((q.cerca-.7)*4))-.12*q.rie:.8*sin(PI*q.entra),inclina:.10*u,nuca:-.04+.10*q.calla,vuelve:.16*sin(q.t*.8)*(1-q.cerca)*u,pies:u?[{x:.012,y:0,z:-.02},{x:-.012,y:0,z:-.02}]:null,mano:u?manoBoca(q,k=>({k:1,x:k*.115,y:.36,z:.215,rx:-1.5,forma:'abierta',fuera:.4})):k=>({k:1,x:k*.2,y:.9,z:.2,rx:-1.6,forma:'abierta',fuera:.8})}},
    // Dos ojos en la ranura: aguantar baja la tapa.
    vive(t,q,quien,dt){t.tapaU=(t.tapaU??1)+(((q.entra<1?1:mez(.36,.14,max(q.calla,q.cerca>.8?.8:0))+.10*q.rie))-(t.tapaU??1))*(1-Math.exp(-(q.entra<1?20:9)*dt));t.cubo.abre(t.tapaU,q.entra<1?.8:.12,.03*sin(q.t*29)*(q.risa+q.rie))},
    // Tamborilea en la tapa con la punta de los dedos, justo encima de tu coronilla.
    mira:{dura:4.3,ronda:u=>{const [x,z]=W(10.40,2.84);return [x,z,E-.12]},pose(P,t,w,q){const g=pulso(t,.7,1.0,2.9,3.2);P.agacha=.05*w;P.inclina=.10*w+.10*g;P.nuca=.10*w;P.ladea=0;P.mano=k=>k>0?{k:g,x:.08,y:.95+.022*abs(sin(t*13)),z:.36,rx:-1.0,forma:'abierta',fuera:.6}:null;P.cara={ceja:.3*w,tuerce:.5*w,aprieta:.7*w*pulso(t,2.0,2.3,3.4,3.7)};if(g>.9&&(q.toc=(q.toc??0)-1/30)<0){q.toc=.24;q.suena?.('esc:posa',{x:CX,z:CZ,y:.9,fuerza:4,tono:.35})}},
     guion:[[.95,(M,q,voz)=>{q.capa.ruido('toc, toc, toc',{pan:0,alto:.34,cerca:.6});M.sonar('esc:tapaCae',{x:CX,z:CZ,y:.9,fuerza:.35,tono:1.3})}],[1.9,(M,q,voz)=>voz('¡Puaj! ¡Huele a plátano!',{dur:1.4})],[3.3,(M,q,voz)=>{voz('Yo ahí no meto la mano.',{dur:1.4});q.dijo=true}]]},
    camara:(a,q,b)=>a?{ojo:W3(10.9,1.02,5.0),mira:W3(9.98,.60,2.96),fov:60}:{ojo:W3(10.42,.84,4.66),mira:W3(9.96,.60,2.96),fov:40},
    asoma:a=>({ojo:[CX-.02,.985,CZ-.10],mira:[CX-.9,1.06,CZ-2.6],fov:a?86:72,tapa:BUZON}),
    // Desde el fondo: la tapa se va, entra el cielo y, con el cielo, una cara.
    pillada:{ojos:true,dura:1.3,en:[...W(9.74,3.42),S],abre(M,t){M.sonar('esc:cubo',{x:CX,z:CZ,y:.9})},vive(M,t,u){const k=sv(u/.22);t.cubo.parte();t.cubo.abre(k,1.9*k);t.tapaU=k;t.sinTapa=true},pose:t=>({inclina:.62*sv((t-.05)/.22),nuca:.30*sv((t-.05)/.22),agacha:-.05,cara:{pasma:.6*pulso(t,.15,.3,.55,.8),contenta:sv((t-.5)/.3),ceja:.9},mano:k=>({k:.95,x:k*.21,y:.86,z:.26,rx:-1.2,forma:'abierta',fuera:.6})}),camara:(a,t)=>{const [x,z]=W(9.74,2.86),[mx,mz]=W(9.74,3.16);return {ojo:[x,.52,z],mira:[mx,1.10,mz],fov:a?84:72}}}}},
  // ── Al otro lado de la calle, detrás del seto ──
  seto:{pista:'detrás del seto',x:238.75,z:349.45,g:0,sonido:'esc:hojas',nombre:'Detrás del seto',onoma:'cris, cras',llega:'esc:hojas',busca:{x:238.95,z:351.35,g:PI,r:1.5,texto:'Apartar las ramas',icono:'pino'},hallazgo:'seto',salida:[],brinca:[238.28,351.55],
   pose:o=>({agacha:.75+.25*o.encoge,mano:manos(.12,.42,.26),cara:{contenta:.5,ceja:.4}}),
   // Sentada contra las hojas, de espaldas: lo que viene por el otro lado solo lo ve la cámara.
   yo:{en:{x:239.55,z:349.35,r:1.8},x:238.62,z:349.72,g:PI-.10,alto:0,entra:a=>a?{ojo:[238.9,1.62,346.6],mira:[238.8,.80,350.0],fov:62}:{ojo:[239.4,1.46,346.6],mira:[238.9,.78,350.0],fov:48},
    cuerpo:q=>({agacha:1.0+.14*q.cerca,inclina:-.06,nuca:.05,fondo:-.02,vuelve:(.30*sin(q.t*.6)*(1-q.cerca)+.50*pulso(q.t%3.4,.5,.9,1.6,2.1)*q.cerca)*(1-q.calla),mano:manoBoca(q,k=>({k:.9,x:k*.12,y:.45,z:.27,rx:-1.5,forma:'abierta',fuera:.8}))}),
    // A saltitos, para ver por encima: la cara sube, mira y desaparece. Lo de siempre: hacer el gato.
    mira:{dura:4.7,ronda:u=>[238.50+.40*sin(u*5.2),351.20,PI,.60*abs(sin(PI*6*u))*sv(u*8)*sv((1-u)*8)],pose(P,t,w){P.agacha=.10*w;P.inclina=.08*w;P.nuca=.20*w;P.ladea=0;P.cara={ceja:.8*w,contenta:.3*w};P.mano=k=>({k:.9*w,x:k*.26,y:.80,z:.10,rx:-1.2,forma:'puno',fuera:.9})},
     guion:[[.6,(M,q,voz)=>{M.sonar('esc:hojas',{x:238.9,z:350.4,y:1});voz('¿Quién anda ahí?',{dur:1.2})}],[2.1,(M,q)=>{q.gato=!q.dentro()?.calla;if(q.gato){M.sonar('esc:miau',{x:238.55,z:349.4,y:.7,fuerza:1.3});M.dice('yo','¡Miaaau!',{dur:1.2,voz:false})}}],[3.3,(M,q,voz)=>{voz(q.gato?'¡Ah, vale! Era un gato.':'Nada, el viento.',{dur:1.4});q.dijo=true;if(q.gato)q.sospecha=0}]]},
    camara:(a,q,b)=>a?{ojo:[238.75,1.52,347.35],mira:[238.62,.86,350.1],fov:54}:{ojo:[238.92,1.46,347.70],mira:[238.60,.86,350.1],fov:46},
    asoma:a=>({ojo:[238.75,1.32,349.85],mira:[239.6,.95,357],fov:a?78:62}),
    // La cara sale del seto como una flor.
    pillada:{ojos:true,dura:1.25,en:[238.60,350.42,PI],abre(M){M.sonar('esc:estalla',{x:238.6,z:350.2,y:.9});M.luego(.10,()=>M.motas({x:238.6,y:.95,z:350.1},{n:46,color:['#4f8a38','#6aa448','#7db554','#3f7430'],vel:1.3,sube:.7,cae:2.0,roza:1.9,dur:1.6,tam:.040,crece:1,ancho:.8,alfa:1,forma:'trozo',dir:[0,-.6]}))},pose:t=>({inclina:.34*sv(t/.16)-.05*pulso(t,.16,.24,.26,.4),nuca:-.16*sv(t/.16),cara:{pasma:.7*pulso(t,.05,.2,.5,.8),ceja:.9,contenta:sv((t-.45)/.3),cierra:.98*pulso(t,.62,.68,.72,.80)}}),camara:(a,t)=>({ojo:[238.50,.98,349.12],mira:[238.60,.98,350.2],fov:(a?66:50)-3*sv(t)})}}}
 }
}
