// Jugar a la pelota: vóley en la red de la playa, palas en la orilla y un corro que no la deja caer.
// La pelota la lleva el primero del grupo; los demás leen su vuelo y llegan (o no) a tiempo.
import {balon,palaPlaya,bolita} from '../ajuar.js'
const {sin,cos,sqrt,max,min,abs,hypot,atan2,PI,random}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),mez=(a,b,f)=>a+(b-a)*f,entre=(a,b)=>a+(b-a)*random()
const ARENA={n:12,color:['#d9b274','#c99f60','#e6c68d'],vel:.9,sube:.9,cae:4.2,roza:1.2,dur:.55,tam:.018,crece:1,suave:0,alfa:1}
// Un vuelo de a hasta b que pasa por la altura H. `g` pequeña: pelota de playa.
export function vuelo(a,b,H,g){H=max(H,a.y+.05,b.y+.05);const vy=sqrt(2*g*(H-a.y)),T=vy/g+sqrt(2*(H-b.y)/g);return {a:{...a},b:{...b},vy,g,T,t:0,vx:(b.x-a.x)/T,vz:(b.z-a.z)/T}}
export const enVuelo=(v,t,p)=>p.set(v.a.x+v.vx*t,v.a.y+v.vy*t-.5*v.g*t*t,v.a.z+v.vz*t)
// Andar o correr hasta un punto, mirando a donde haga falta: también de lado y hacia atrás.
function ve(o,x,z,v,dt,rumbo,G){
 const q=o.p,dx=x-q.x,dz=z-q.z,d=hypot(dx,dz),r=o.actor.root.rotation,quiere=d<.05?0:min(v,.35+d*4.5);o.vel=(o.vel||0)+lim(quiere-(o.vel||0),-14*dt,11*dt);const k=min(d,o.vel*dt)
 if(d>1e-4){q.x+=dx/d*k;q.z+=dz/d*k}o.pose.walked=k;o.pose.speed=G.hacia(o.pose.speed,k/max(1e-4,dt),12,dt)
 const w=lim(G.vuelta((rumbo??(d>.2?atan2(dx,dz):r.y))-r.y)*8,-7,7);r.y=G.vuelta(r.y+w*dt);o.pose.turn=w;q.y=G.M.suelo(q.x,q.z);return d}
const LIBRE_POLO=[1,-.6,-.2]
// Lo que hacen brazos y piernas. `o.g`: {lista, recibe, dedos, remata, fiesta, pena} de 0 a 1 y `o.toque`, el golpe.
function cuerpo(c,t,dt,J,o){
 const g=o.g||(o.g={}),z=o.toque||0,A=J.tall?1/J.tall:1,alto=(o.actor.altura)*A
 const lista=(g.lista||0)*(1-max(g.recibe||0,g.dedos||0,g.remata||0,g.fiesta||0,g.pena||0))
 c.baja+=.055*lista+.085*(g.recibe||0)*(1-z)+.03*(g.dedos||0)*(1-z);c.tx+=.20*lista+.16*(g.recibe||0)-.10*(g.dedos||0);c.fondo-=.02*lista;c.talones+=.03*(g.dedos||0)*z
 for(const s of [-1,1]){
  if(lista>.002)J.mano(s,lista*.92,.20,.40+.012*sin(t*5+s),.27,[-.25,-.15,.95],[-.8,-.4,.2],[1,-.5,-.6],{agarre:.12})
  if(g.recibe>.002)J.mano(s,g.recibe,.034,.40+.20*z,.40-.03*z,[-.12,-.30+.45*z,.92],[-.55,.80,.15],LIBRE_POLO,{agarre:.55})
  if(g.dedos>.002)J.mano(s,g.dedos,.105-.02*z,alto+.10+.17*z,.13,[-.30,.86,.18],[-.35,.25,.85],[1,-.1,.35],{agarre:.10,abre:.6})
  if(g.fiesta>.002)c.libre(s,g.fiesta,[.30+.10*sin(t*11+s),.88,.10],[-.1,.95,.1],[-.6,0,.6],[1,.1,-.4],{agarre:.75})
  if(g.pena>.002)c.cabeza(s,g.pena,[.205,.10,.02],[-.55,.75,-.2],[-1,-.1,-.1],[1,.2,.25],{agarre:.2})}
 if(g.remata>.002){const u=o.rem||0,d=sv(u);J.mano(-1,g.remata,.22-.06*d,alto+.12+.10*sin(PI*u),mez(-.20,.36,d),[-.05,mez(.75,.35,d),mez(-.55,.92,d)],[0,mez(.2,-.6,d),mez(.9,.6,d)],[1,.2,-.3],{agarre:.10,abre:.3});J.mano(1,g.remata*(1-d*.7),.24,alto-.02-.35*d,.30,[-.1,.8,.4],[-.4,-.1,.8],[1,-.4,-.2],{agarre:.1})}
 c.salto+=o.brinco||0;c.contenta+=.5+.7*(g.fiesta||0)-1.1*(g.pena||0);c.ceja+=.45*(g.fiesta||0)+.3*(g.pena||0);if(g.fiesta>.5)c.risa=max(c.risa||0,g.fiesta)
}
const llega=(o,n,meta,dt,G,k=9)=>{o.g[n]=G.hacia(o.g[n]||0,meta,k,dt);if(o.g[n]<.002)o.g[n]=0}

// ── Vóley: dos contra dos. La red está en `q.red` y se juega a los dos lados de z ──
const GV=5.4
function empiezaPunto(e,G){e.fase='saca';e.t=0;e.toques=0;e.pases=0;e.largo=3+(random()*5|0);const L=e.lado,s=e.jug[L][e.saque[L]=(e.saque[L]+1)%2];e.quien=s;e.bola.visible=true}
function lanza(e,G,desde,hasta,H,fin){e.v=vuelo(desde,hasta,H,GV);e.fin=fin;e.fase='vuela'}
export const voley={
 fino:true,siempre:false,adelanta:0,previo:0,lejos:3.4,
 hace:cuerpo,
 prepara(o,G){o.g={lista:1};const S=o.q.lado,k=o.q.puesto;o.base=[o.q.red[0]+(k?1.75:-1.75)*S,o.q.red[1]+S*3.5]
  if(o.q.jefe){o.e={jug:{'-1':[],'1':[]},lado:1,saque:{'-1':0,'1':0},bola:null,p:new G.T.Vector3(),tanto:{'-1':0,'1':0}};o.e.bola=G.cuelga(o,balon(0),'mundo');o.e.bola.scale.setScalar(1.05);o.e.fase='espera';o.e.t=0;o.e.sombra=G.sombra(o,.34)}},
 tick(o,dt,G){
  const j=o.q.jefe?o:G.mates(o).find(q=>q.q.jefe),e=j?.e;if(!e)return
  if(o.q.jefe)arbitra(o,e,dt,G)
  const S=o.q.lado,R=o.q.red,mio=e.quien===o,T=e.v?e.v.T-e.v.t:9,b=e.p,mira=atan2(b.x-o.p.x,b.z-o.p.z);let x=o.base[0],z=o.base[1],v=1.5,rol=''
  o.toque=max(0,(o.toque||0)-dt*3.2)
  if(e.fase==='saca'&&mio){x=R[0]+(o.q.puesto?1.2:-1.2)*S;z=R[1]+S*6.1;v=2;rol=e.t>1.3?'remata':'lista';if(e.t>1.05)o.rem=lim((e.t-1.45)/.35);else o.rem=0}
  else if(e.fase==='vuela'&&mio){const f=e.fin;x=e.v.b.x-sin(f.g)*f.hueco;z=e.v.b.z-cos(f.g)*f.hueco;v=f.como==='plancha'?3.6:3.3;rol=T<.55||f.como!=='recibe'&&T<.7?f.como:'lista'
   if(f.como==='remata'){o.brinco=T<.34?.24*sin(PI*lim((.34-T)/.62)):0;o.rem=lim((.16-T)/.22+.5)}}
  else if(e.fase==='vuela'&&S===e.zona){// cubre a su pareja
   x=mez(o.base[0],R[0]+(e.v.b.x>R[0]?-1.4:1.4),.6);z=R[1]+S*(e.toques===1?1.5:2.6);v=2.4;rol='lista'}
  else rol='lista'
  if(o.brinco&&!(e.fase==='vuela'&&mio&&e.fin.como==='remata')){o.brinco=max(0,o.brinco-dt*1.1)}
  if(e.fase==='fin'){const gana=e.gana===S;rol=e.t<.25?'lista':gana?'fiesta':e.falla===o?'':'pena';if(gana&&e.t>.3){const q=e.jug[S].find(p=>p!==o);x=mez(o.p.x,q.p.x,.5)+(o.q.puesto?.36:-.36)*S;z=mez(o.p.z,q.p.z,.5);v=2.6;o.brinco=.11*abs(sin(e.t*7+o.q.puesto*1.2))*(e.t<2.1?1:0)}}
  if(o.tumba>0){o.tumba-=dt;if(o.tumba<=0){o.pose.postura=null;o.pose.tardaPostura=.55}}
  else{const g=e.fase==='fin'&&e.gana===S&&e.t>.3?atan2(e.jug[S].find(p=>p!==o).p.x-o.p.x,e.jug[S].find(p=>p!==o).p.z-o.p.z):mio&&e.fase==='vuela'&&T<.5?e.fin.g:mira;ve(o,x,z,v,dt,g,G)}
  for(const n of ['lista','recibe','dedos','remata','fiesta','pena'])llega(o,n,rol===n?1:0,dt,G,n==='recibe'||n==='dedos'||n==='remata'?14:8)
  const h=o.p.y+o.actor.altura;o.vista=[G.vuelta(mira-o.actor.root.rotation.y),lim(-atan2(b.y-h,max(.4,hypot(b.x-o.p.x,b.z-o.p.z))),-1,.6)]
 },
 replica:()=>['¡Buenas! ¡Mía, mía!','¡Hola! ¡Uy, la pelota!'][random()*2|0]
}
function arbitra(o,e,dt,G){
 const R=o.q.red,M=G.M,b=e.bola,p=e.p;e.t+=dt
 if(!e.jug[1].length||!e.jug[-1].length){const L=[o,...G.mates(o)];for(const q of L)e.jug[q.q.lado][q.q.puesto]=q;if(L.length<4||!e.jug[1][1]||!e.jug[-1][1])return;p.copy(o.p);empiezaPunto(e,G)}
 if(e.fase==='saca'){
  const s=e.quien,g=s.actor.root.rotation.y,h=s.actor.altura;s.brinco=0
  // La bota, la lanza hacia arriba y le da.
  if(e.t<1.15){s.g.lleva=1;p.set(s.p.x+sin(g)*.32-cos(g)*.10,s.p.y+.62+.02*sin(e.t*9),s.p.z+cos(g)*.32+sin(g)*.10)}
  else{const u=(e.t-1.15)/.62;p.set(s.p.x+sin(g)*.26-cos(g)*.10,s.p.y+mez(.62,h+.26,u)+.75*4*u*(1-u)*.5,s.p.z+cos(g)*.26+sin(g)*.10);if(u>=1)golpea(e,G,s)}
 }else if(e.fase==='vuela'){
  const v=e.v;v.t+=dt;enVuelo(v,min(v.t,v.T),p);b.rotation.x+=dt*4.2;b.rotation.z+=dt*1.7
  if(v.t>=v.T){if(e.fin.como==='suelo')cae(e,G);else golpea(e,G,e.quien)}
 }else if(e.fase==='fin'){ // rueda y se queda; luego la recoge quien saca
  e.rueda.v*=Math.exp(-2.2*dt);e.rueda.y+=e.rueda.vy*dt;e.rueda.vy-=9*dt;if(e.rueda.y<.125){e.rueda.y=.125;e.rueda.vy=abs(e.rueda.vy)>.6?-e.rueda.vy*.42:0}p.x+=e.rueda.dx*e.rueda.v*dt;p.z+=e.rueda.dz*e.rueda.v*dt;p.y=M.suelo(p.x,p.z)+e.rueda.y;b.rotation.x+=dt*e.rueda.v*5
  if(e.t>2.9){const s=e.jug[e.lado][(e.saque[e.lado]+1)%2],q=s.p;s.base0??=0;const d=hypot(p.x-q.x,p.z-q.z);if(d<.6||e.t>6)empiezaPunto(e,G);else e.busca=s}
  if(e.busca&&e.t>2.9)ve(e.busca,p.x,p.z,3,dt*.6,null,G)
 }
 b.position.copy(p);const s=e.sombra,y=M.suelo(p.x,p.z);s.position.set(p.x,y+.014,p.z);const h=lim(1-(p.y-y)/4.5);s.scale.setScalar(.55+.75*(1-h));s.material.opacity=.75*h*h+.05
}
// Alguien toca la pelota: decide a dónde va y quién llega.
function golpea(e,G,s){
 const M=G.M,R=s.q.red,S=s.q.lado,p={x:e.p.x,y:e.p.y,z:e.p.z},Y=M.suelo(R[0],R[1]);s.toque=1;G.suena(s,e.fase==='saca'||e.fin?.como==='remata'?'chut':'chutito',{hasta:34,fuerza:.75,tono:1.25})
 const pasa=e.fase==='saca'||e.toques>=2;let q,x,z,como,H
 if(pasa){ // al otro campo
  e.zona=-S;e.toques=0;e.pases++;const otros=e.jug[-S];x=R[0]+entre(-2.6,2.6);z=R[1]-S*entre(2.4,5.2);q=otros.reduce((a,b)=>hypot(a.p.x-x,a.p.z-z)<hypot(b.p.x-x,b.p.z-z)?a:b);const falla=e.pases>e.largo;H=Y+entre(3.3,3.9)
  if(falla){const a=random()*2*PI;x=lim(q.p.x+cos(a)*2.5,R[0]-3.4,R[0]+3.4);z=R[1]-S*lim(abs(q.p.z+sin(a)*2.0-R[1]),1.4,6.4);H=Y+3.0;const v=vuelo(p,{x,y:Y+.125,z},H,GV);e.v=v;e.quien=q;e.fin={como:'suelo',g:atan2(x-q.p.x,z-q.p.z),hueco:1.05};e.fase='vuela';e.t=0;M.luego(max(.05,v.T-.42),()=>plancha(e,G,q));return}
  como='recibe'}
 else{e.toques++;const otro=e.jug[S].find(b=>b!==s);q=otro;x=R[0]+lim(otro.p.x-R[0]+entre(-.7,.7),-2.4,2.4);z=R[1]+S*entre(1.2,1.7);H=Y+entre(3.0,3.5);como=e.toques===1?'dedos':'remata'}
 const alto=como==='recibe'?.60:como==='dedos'?q.actor.altura+.34:q.actor.altura+.42,g=como==='remata'||como==='dedos'?atan2(R[0]-x,-S):atan2(R[0]-x,R[1]-z)
 e.quien=q;lanza(e,G,p,{x,y:Y+alto,z},H,{como,g:como==='recibe'?atan2(p.x-x,p.z-z):g,hueco:como==='recibe'?.46:como==='dedos'?.14:.24});e.t=0
}
// Se tira a por ella y no llega.
function plancha(e,G,q){if(q.fuera||e.fase!=='vuela')return;const g=e.fin.g;q.actor.root.rotation.y=g+PI;q.p.x+=sin(g)*.45;q.p.z+=cos(g)*.45;q.tumba=1.9;q.brinco=0;const p=G.postura(q,'bocabajo',{que:'plancha'},.30,.16);p.mira=0;G.suena(q,'deslizaArena',{hasta:24})}
function cae(e,G){const M=G.M,S=e.zona,v=e.v,l=hypot(v.vx,v.vz)||1;M.motas({x:e.p.x,y:e.p.y-.1,z:e.p.z},ARENA);G.suena(e.quien,'bolaArena',{hasta:30});e.fase='fin';e.t=0;e.gana=-S;e.falla=e.quien;e.lado=-S;e.busca=null;e.tanto[-S]++;e.rueda={dx:v.vx/l,dz:v.vz/l,v:min(2.4,l*.6),y:.125,vy:1.5};const o=e.jug[-S][random()*2|0];if(o.d<16&&random()<.6)G.dice(o,['¡Toma ya!','¡Punto!','¡Esa, esa!'][random()*3|0],{dur:1.4})}

// ── Palas: que no caiga. Van contando, y cuando se escapa se la va a buscar alguien ──
export const palas={
 fino:true,adelanta:0,previo:0,lejos:3.4,
 prepara(o,G){o.g={lista:1};const i=o.n;o.pala=G.cuelga(o,palaPlaya(i),0,.012,-.055,.030);o.pala.rotation.set(1.35,0,.10);if(o.q.jefe){o.e={bola:null,p:new G.T.Vector3().copy(o.p).setY(o.p.y+.7),fase:'coge',t:0,n:0,quien:null,sombra:G.sombra(o,.12)};o.e.bola=G.cuelga(o,bolita(),'mundo');o.e.bola.scale.setScalar(1.35)}},
 hace(c,t,dt,J,o){
  const e=(o.q.jefe?o:o.jefe)?.e,A=1/J.tall;c.baja+=.05;c.tx+=.12;const u=max(0,o.golpe??1),d=sv(u*2),lleva=1-(o.prep||0)
  // Mano derecha con la pala: atrás, golpe y acompaña.
  const x=mez(.24,mez(.40,.04,d)+.10*sin(PI*d),1-lleva),z=mez(.30,mez(-.24,.46,d),1-lleva),y=mez(.50,mez(.40,.70,d),1-lleva)+.012*sin(t*4.3)
  J.mano(-1,1,x,y,z,[mez(-.15,-.1,lleva),.22,.95],[mez(-.2,-.6,lleva),.1,mez(.9,.5,1-lleva)],[1,-.7,-.5],{agarre:.95});J.mano(1,.9,.27,.50+.02*sin(t*3.1),.16+.06*(1-lleva),[.25,-.1,.95],[-.5,-.7,.1],[1,-.5,-.5],{agarre:.1})
  c.ty+=(1-lleva)*mez(-.55,.38,d);c.contenta+=.5;if(o.pena>0){c.contenta-=.9;c.ceja+=.5}},
 tick(o,dt,G){
  const j=o.q.jefe?o:G.mates(o)[0];o.jefe=j;const e=j?.e;if(!e)return;const otro=o.q.jefe?G.mates(o)[0]:j;if(!otro)return
  if(o.q.jefe)peloteo(o,otro,e,dt,G)
  const b=e.p,g=atan2(otro.p.x-o.p.x,otro.p.z-o.p.z),mio=e.quien===o;let x=o.q.x,z=o.q.z,v=1.6,r=g
  if(o.golpe>=0&&o.golpe<1)o.golpe=min(1,o.golpe+dt/.42);o.pena=max(0,(o.pena||0)-dt)
  if(e.fase==='vuela'&&mio){const T=e.v.T-e.v.t;x=e.v.b.x-sin(g)*.42+cos(g)*.24;z=e.v.b.z-cos(g)*.42-sin(g)*.24;v=2.6;if(T>.25&&!(o.golpe<1))o.golpe=-1;o.prep=G.hacia(o.prep||0,1,T<.6?12:4,dt)}
  else if(e.fase==='suelta'&&mio){x=b.x;z=b.z;v=2.9;r=atan2(b.x-o.p.x,b.z-o.p.z)}
  else if(e.fase==='coge'&&mio)o.prep=G.hacia(o.prep||0,e.t>.8?1:0,8,dt)
  else if(o.golpe>=1)o.prep=G.hacia(o.prep||0,0,6,dt)
  if(e.fase==='suelta'&&mio&&e.t>.5||e.fase!=='suelta')ve(o,x,z,v,dt,r,G);else{o.pose.walked=0;o.pose.speed=0}
  o.vista=[G.vuelta(atan2(b.x-o.p.x,b.z-o.p.z)-o.actor.root.rotation.y),lim(-atan2(b.y-o.p.y-o.actor.altura,max(.5,hypot(b.x-o.p.x,b.z-o.p.z))),-.8,.6)]},
 replica:()=>'¡Hola! …¡Ay, la cuenta!'
}
function peloteo(o,otro,e,dt,G){
 const M=G.M,p=e.p;e.t+=dt;e.quien??=o
 if(e.fase==='coge'){const s=e.quien,g=s.actor.root.rotation.y,u=lim((e.t-.8)/.45);p.set(s.p.x+sin(g)*.36-cos(g)*.16,s.p.y+.72+.34*4*u*(1-u),s.p.z+cos(g)*.36+sin(g)*.16);if(u>=1){e.n=0;e.tope=4+(random()*13|0);pega(e,G,s,s===o?otro:o)}}
 else if(e.fase==='vuela'){e.v.t+=dt;enVuelo(e.v,min(e.v.t,e.v.T),p);if(e.v.T-e.v.t<.19&&!e.arma&&!e.escapa){e.arma=true;e.quien.golpe=0}if(e.v.t>=e.v.T){if(e.escapa){e.fase='suelta';e.t=0;e.quien.pena=1.6;const v=e.v,l=hypot(v.vx,v.vz)||1;e.rueda={dx:v.vx/l,dz:v.vz/l,v:2.2,y:.03,vy:1.7};M.motas({x:p.x,y:p.y,z:p.z},{...ARENA,n:5});G.suena(e.quien,'bolicheArena',{hasta:16});if(e.n>7&&e.quien.d<14)G.dice(e.quien,'¡'+e.n+'!',{dur:1.3})}else pega(e,G,e.quien,e.quien===o?otro:o)}}
 else{const r=e.rueda;r.v*=Math.exp(-2.6*dt);r.y+=r.vy*dt;r.vy-=9*dt;if(r.y<.03){r.y=.03;r.vy=abs(r.vy)>.6?-r.vy*.4:0}p.x+=r.dx*r.v*dt;p.z+=r.dz*r.v*dt;p.y=M.suelo(p.x,p.z)+r.y;if(e.t>.8&&hypot(p.x-e.quien.p.x,p.z-e.quien.p.z)<.42||e.t>5){e.fase='coge';e.t=-.3}}
 e.bola.position.copy(p);const y=M.suelo(p.x,p.z);e.sombra.position.set(p.x,y+.013,p.z);e.sombra.material.opacity=.6*lim(1-(p.y-y)/3)
}
function pega(e,G,s,q){
 const M=G.M,g=atan2(q.p.x-s.p.x,q.p.z-s.p.z);e.n++;e.arma=false;e.escapa=e.n>e.tope;G.suena(s,'pala',{hasta:26,tono:.86+.1*s.az(3),fuerza:.8});if(e.fase==='coge'){s.golpe=.35}
 const D=e.escapa?1.25:.34,x=q.q.x+entre(-D,D)*(e.escapa?1.5:1)-sin(g)*(e.escapa?-1.2:.40),z=q.q.z+entre(-D,D)-cos(g)*(e.escapa?-1.2:.40)
 e.v=vuelo({x:e.p.x,y:e.p.y,z:e.p.z},{x,y:M.suelo(x,z)+(e.escapa?.03:entre(.62,.86)),z},M.suelo(x,z)+entre(1.5,2.1),6.2);e.quien=q;e.fase='vuela'}

// ── El corro: que no toque el suelo ──
export const corro={
 silueta:'manos', fino:true,adelanta:0,previo:0,
 prepara(o,G){o.g={lista:1};if(o.q.jefe){o.e={bola:G.cuelga(o,balon(1),'mundo'),p:new G.T.Vector3().copy(o.p).setY(o.p.y+1.2),t:0,sombra:G.sombra(o,.30)};o.e.bola.scale.setScalar(1.3)}},
 hace:cuerpo,
 tick(o,dt,G){
  const j=o.q.jefe?o:G.mates(o).find(q=>q.q.jefe),e=j?.e;if(!e)return;const L=[j,...G.mates(j)]
  if(o===j)alAire(j,L,e,dt,G)
  const mio=e.quien===o,b=e.p,T=e.v?e.v.T-e.v.t:9,cx=j.q.cx,cz=j.q.cz,mira=atan2(b.x-o.p.x,b.z-o.p.z);let x=o.q.x,z=o.q.z,v=1.3
  o.toque=max(0,(o.toque||0)-dt*2.8);o.brinco=max(0,(o.brinco||0)-dt*.9)
  if(mio&&e.v){x=e.v.b.x-sin(e.g)*.12;z=e.v.b.z-cos(e.g)*.12;v=2.9;if(T<.16)o.brinco=.10}
  ve(o,x,z,v,dt,mio&&T<.6?e.g:mira,G);llega(o,'lista',mio?0:.8,dt,G);llega(o,'dedos',mio&&T<.9?1:0,dt,G,10)
  o.vista=[G.vuelta(mira-o.actor.root.rotation.y),lim(-atan2(b.y-o.p.y-o.actor.altura,max(.4,hypot(b.x-o.p.x,b.z-o.p.z))),-1,.5)]}
}
function alAire(o,L,e,dt,G){
 const M=G.M,p=e.p;if(!e.v||e.v.t>=e.v.T){
  const s=e.quien;if(s){s.toque=1;G.suena(s,'goma',{hasta:16,tono:1.2});if(s.d<11&&random()<.07)G.dice(s,['¡Mía!','¡Que no caiga!','¡Uy, uy!'][random()*3|0],{dur:1.2})}
  let q=L[random()*L.length|0];if(q===s)q=L[(L.indexOf(q)+1)%L.length];const x=mez(q.p.x,o.q.cx,.25)+entre(-.6,.6),z=mez(q.p.z,o.q.cz,.25)+entre(-.6,.6),y=M.suelo(x,z);e.g=atan2(o.q.cx-x,o.q.cz-z);e.quien=q;e.v=vuelo({x:p.x,y:p.y,z:p.z},{x,y:y+q.actor.altura+.33,z},y+entre(2.4,3.1),2.5)}
 e.v.t+=dt;enVuelo(e.v,min(e.v.t,e.v.T),p);e.bola.position.copy(p);e.bola.rotation.x+=dt*1.6;e.bola.rotation.z+=dt*.8;const y=M.suelo(p.x,p.z);e.sombra.position.set(p.x,y+.013,p.z);e.sombra.material.opacity=.6*lim(1-(p.y-y)/4)
}
