// ¡Al ladrón! Una gaviota baja en picado y se lleva un bocata. Si corres, se va más lejos:
// hay que acercarse despacio y darle un buen susto. Luego se devuelve… con algo de arena.
import * as T from 'three'
import {HACER,mz,lim} from '../bichos/especies.js'
import {sombraBlanda} from '../bichos/util.js'
import {crearManos,sv} from './manos.js'
const {sin,cos,min,max,abs,hypot,atan2,asin,exp,PI,random}=Math,TAU=2*PI
const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),eu=new T.Euler()
// Un bocata envuelto en papel de plata. `trozo`: lo que queda al partirlo.
export function bocata(M,trozo=0){
 const L=trozo?.105:.20
 return M.prop('Bocata '+trozo,({sumar})=>{
  const pan=(h,r=.037)=>new T.CapsuleGeometry(r,L-.07,6,18).rotateZ(PI/2).scale(1,h,1)
  sumar(pan(.60),'#d08d40',0,-.014,0);sumar(pan(.80,.0385),'#e0a251',0,.016,0)
  for(let i=0;i<(trozo?2:4);i++)sumar(new T.CapsuleGeometry(.0052,.036,3,8).rotateX(PI/2).rotateY(.55),'#f4d59c',-L*.24+i*L*.16+(trozo?.02:.012),.0435,0)
  for(let i=0;i<15;i++){const x=-L*.36+i*L*.72/14;for(const s of [-1,1])sumar(new T.SphereGeometry(.0105,7,5).scale(1,.55,.9).rotateX(s*(.4+.5*sin(i*2.3))),i%3?'#74bb4a':'#93cf5c',x,.001+.003*sin(i*1.9),s*.0355)}
  for(const s of [-1,1])sumar(new T.CapsuleGeometry(.007,L*.44,3,8).rotateZ(PI/2),'#e2483a',.004,-.0045,s*.0345)
  if(trozo<2){const g=new T.CapsuleGeometry(.0435,L*(trozo?.10:.26),7,20).rotateZ(PI/2).scale(1,.92,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const k=1+.055*sin(P.getX(i)*310+P.getY(i)*270)*cos(P.getZ(i)*330);P.setXYZ(i,P.getX(i),P.getY(i)*k,P.getZ(i)*k)}g.computeVertexNormals();sumar(g,'#dfe6ec',-L*.31,.001,0)}},M.lustre)}
const FILAS={x:-.10,y:.80,z:.29}
export default {
 id:'gaviota',nombre:'¡Al ladrón!',pista:'Donde alguien se come un bocata',peso:1.5,cada:200,lejos:40,hora:'dia',
 icono(d){d.forma('M12 40Q12 27 26 27Q38 28 47 36L58 33L51 42Q46 53 29 53Q13 52 12 40Z','#fdfaf0').forma('M22 34Q35 30 43 41Q34 48 24 44Z','#a9b6c4').ovalo(20,21,10,9.5,'#fdfaf0').punto(17,19,2);d.forma('M4 25Q3 18 14 20Q24 22 26 27Q24 32 13 30Q5 29 4 25Z','#dfa04e').linea('M7 25Q15 24 24 27',{g:2.4});d.linea('M27 53L25 60M35 53L35 60M21 60L28 60M31 60L38 60',{g:2.6})},
 donde:M=>{const L=M.K.gente.filter(b=>!b.wet&&M.libre(b.i)&&b.p.z>300).sort((a,b)=>M.dist(a.p)-M.dist(b.p));return L[0]&&{x:L[0].p.x,z:L[0].p.z}},
 busca(M,{gente}){
  const {K}=M;if(K.p.z<300||K.bajoTecho(K.p.x,K.p.z))return null
  for(const [b,d] of gente({de:5,a:15})){
   if(K.bajoTecho(b.p.x,b.p.z)||!M.enPantalla(b.p.x,b.p.z)||!M.seVe(b.p.x,b.p.z,.8,.1))continue
   const s={gente:[b.i],donde:{x:b.p.x,z:b.p.z}},q=posadero(M,b.p,b.p,K.p);if(q)return {...s,primero:q}}
  return null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]];s.e=b.eyes/1.105;s.H=crearManos(M);s.fase='come';s.tf=0;s.veces_=0;s.interes={x:b.p.x,z:b.p.z}
  s.bo=bocata(M);s.mira={x:0,y:0,z:0};M.mandar(b.i,{ruta:null,mira:null,fijo:true,rumbo:atan2(K.p.x-b.p.x,K.p.z-b.p.z)+(random()<.5?.45:-.45),espera:true,manosLibres:true})
  // La ladrona
  const h=HACER.gaviota(0),root=new T.Group();root.add(h.carne.malla);root.visible=false;K.scene.add(root);s.g={h,root,p:root.position,g:0,inc:0,lad:0,sm:sombraBlanda(.19),s:{t:0,paso:0,v:0,vuela:0,parpa:0,bate:1,fase:0},est:'fuera',te:0,cie:2};K.scene.add(s.g.sm);s.g.sm.visible=false
  s.asusta=M.sitio({x:0,z:-999,r:3.7,prio:-3,altura:.6,texto:'Darle un susto',icono:'altavoz',permite:()=>s.g.est==='posada'&&!s.H.ocupadas&&M.dist(s.g.p)<3.7,usa:()=>susto(M,s)})
  s.coge=M.sitio({x:0,z:-999,r:1.7,prio:-3,altura:.4,texto:'Recuperar el bocata',icono:'bocata',permite:()=>s.fase==='suelo'&&!s.H.ocupadas&&!s.cae,usa:()=>{s.fase='llevo';s.H.coge(s.bo,{suena:'papel',agarre:{pos:[0,-.075,.055],rot:[.1,.2,.05]},al:()=>{M.gesto('yo','posa',1);M.dice(b,M.elige(['¡Mi bocata!','¡Lo tienes! ¡Lo tienes!']),{dur:1.6})}})}})
  s.dale=M.sitio({x:0,z:-999,r:2.3,prio:-3,altura:1.6,texto:'Devolver el bocata',icono:'bocata',permite:()=>s.fase==='llevo'&&!!s.H.o&&!s.H.ocupadas,usa:()=>devuelve(M,s)})},
 tick(dt,M,s){
  const {K}=M,b=s.b,g=s.g;s.tf+=dt;s.H.tick(dt);ave(M,s,dt);s.asusta.x=g.p.x;s.asusta.z=g.p.z;s.dale.x=b.p.x;s.dale.z=b.p.z;if(s.fase==='suelo'){s.coge.x=s.bo.position.x;s.coge.z=s.bo.position.z}
  if(s.cae)cae(M,s,dt)
  if(s.fase==='come'){
   // Mastica tan a gusto; a los dos segundos se le viene encima.
   const u=s.tf%1.7,m=sv(u/.22)*(1-sv((u-.42)/.2)),ma=u>.5?.5+.5*sin(u*19):0;M.pose(b.i,{nuca:-.10*m,inclina:.05*m,cara:{contenta:1.1,ceja:.3*m,risa:.5*m*(1-sv((u-.30)/.1)),hincha:.55*sv((u-.45)/.1),tuerce:.35*ma*sin(u*9)},mano:q=>({k:1,x:q*.098*s.e,y:(FILAS.y+.050*m)*s.e,z:(FILAS.z+.015*m)*s.e,rx:-.75,ry:-q*.75,rz:q*.55,forma:'barra',fuera:.75})})
   if(!g.lleva)M.entreManos(b.i,s.bo,{alto:.052,lejos:.052});if(u>.34&&s.mo!==(s.tf/1.7|0)){s.mo=s.tf/1.7|0;M.sonar('bocata',{x:b.p.x,z:b.p.z,fuerza:.7})}
   if(s.tf>1.1&&g.est==='fuera')pica(M,s)
   if(g.est==='roba'){s.fase='robo';s.tf=0;M.pose(b.i,null);M.gesto(b.i,'susto',1.3);M.dice(b,M.elige(['¡EH! ¡Mi bocata!','¡Pero bueno! ¡Ladrona!']),{dur:1.7});b.orden.mira=s.mira;b.orden.fijo=false;b.orden.rumbo=undefined;M.luego(1.5,()=>{if(M.ratos.va===s&&s.fase==='robo')M.gesto(b.i,'puno',1.8)})}}
  else if(s.fase==='robo'){s.interes=g.p;s.mira.x=g.p.x;s.mira.z=g.p.z
   if(s.tf>9&&!s.pista&&g.est==='posada'){s.pista=true;M.dice(b,s.veces_?'¡Despacito, que se asusta!':'¡Ve tú, que a mí me tiene manía!',{dur:2.2})}
   if(s.tf>70&&g.est==='posada'&&M.dist(g.p)>6){M.quitar(s.bo);s.fase='nada';s.tf=0;alCielo(M,s);M.dice(b,'Pues nada. Que le aproveche.',{dur:2.4});M.gesto(b.i,'resopla')}}
  else if(s.fase==='suelo'||s.fase==='llevo'){s.interes=s.fase==='llevo'?b.p:s.bo.position;b.orden.mira=undefined}
  else if(s.fase==='nada'||s.fase==='fin')return s.tf<(s.fase==='fin'?5.2:3.2)},
 acaba(M,s){s.H.limpia();for(const e of [s.asusta,s.coge,s.dale])e.quitar();for(const o of [s.bo,s.b1,s.b2,s.g.root,s.g.sm])M.quitar(o);M.calla(s.b)}
}
// ── Dónde se posa: a la vista, con sitio y lejos de quien juega ──
function posadero(M,c,b,p){
 let mejor=null,n0=-1;for(let i=0;i<46;i++){const a=random()*TAU,r=3.6+random()*4.8,x=c.x+sin(a)*r,z=c.z+cos(a)*r,d=hypot(x-p.x,z-p.z);if(d<4.6||d>13||hypot(x-b.x,z-b.z)<2.4)continue
  v1.set(x,0,z);const y=M.suelo(x,z);if(abs(y-b.y)>.35||M.choca(v1,y+.12,.34)||M.K.bajoTecho(x,z)||!M.seVe(x,z,.3,.06))continue
  const n=(M.enPantalla(x,z,.2)?2:0)+(d>5.5&&d<9?1:0)+random()*.6;if(n>n0){n0=n;mejor={x,y,z}}}
 return mejor}
// ── El vuelo: una curva por el aire, con aleteo al subir y planeo al bajar ──
function vuela(g,puntos,dur,al,o={}){g.c=new T.CatmullRomCurve3(puntos.map(p=>new T.Vector3(...p)),false,'centripetal');g.est='vuela';g.te=0;g.dur=dur;g.al=al;g.o=o;g.root.visible=g.sm.visible=true}
function pica(M,s){
 const {b,g}=s;M.mano(b.i,0).getWorldPosition(v1);const a=b.yaw+PI+(random()-.5)*.9,X=sin(a),Z=cos(a),h=[v1.x,v1.y-.20,v1.z],q=s.primero
 g.p.set(b.p.x+X*17,b.p.y+8.5,b.p.z+Z*17);g.g=atan2(-X,-Z);M.sonar('gaviota',{x:b.p.x,z:b.p.z,fuerza:.8,tono:1.05})
 vuela(g,[[g.p.x,g.p.y,g.p.z],[b.p.x+X*9.5,b.p.y+5.4,b.p.z+Z*9.5],[b.p.x+X*3.6,b.p.y+2.0,b.p.z+Z*3.6],h],1.35,()=>{
  g.est='roba';g.lleva=true;K_(M).scene.attach(s.bo);g.root.add(s.bo);M.sonar('aleteo',{x:h[0],z:h[2],tono:.75});M.sonar('zas',{x:h[0],z:h[2]});M.golpe(.03);plumas(M,{x:h[0],y:h[1]+.3,z:h[2]},7)
  M.luego(0,()=>vuela(g,[h,[h[0]-X*1.9,h[1]+.85,h[2]-Z*1.9],[mz(h[0]-X*3,q.x,.55),q.y+2.0,mz(h[2]-Z*3,q.z,.55)],[q.x,q.y,q.z]],1.75,()=>posa(g)))},{pica:true})}
const K_=M=>M.K
function posa(g){g.est='posada';g.te=0;g.s.pica=0;g.luego=1.5+random()}
function escapa(M,s){const g=s.g,q=posadero(M,g.p,s.b.p,M.p)||s.primero,y=M.suelo(g.p.x,g.p.z);s.veces_++;M.sonar('aleteo',{x:g.p.x,z:g.p.z,tono:.75});if(random()<.7)M.sonar('gaviota',{x:g.p.x,z:g.p.z,tono:1.1,fuerza:.8});const d=hypot(q.x-g.p.x,q.z-g.p.z);agarra(s)
 vuela(g,[[g.p.x,y,g.p.z],[mz(g.p.x,q.x,.25),y+1.0+.10*d,mz(g.p.z,q.z,.25)],[mz(g.p.x,q.x,.7),q.y+1.1+.10*d,mz(g.p.z,q.z,.7)],[q.x,q.y,q.z]],.75+.15*d,()=>posa(g))
 if(s.veces_===2)M.luego(.5,()=>{if(M.ratos.va===s&&s.fase==='robo')M.dice(s.b,'¡Sin correr, sin correr!',{dur:1.9})})}
const agarra=s=>{const g=s.g;if(!g.lleva){g.lleva=true;g.root.attach(s.bo)}}
function alCielo(M,s){const g=s.g,a=g.g+(random()-.5),X=sin(a),Z=cos(a),{x,y,z}=g.p;vuela(g,[[x,y,z],[x+X*1.6,y+1.5,z+Z*1.6],[x+X*8,y+5.5,z+Z*8],[x+X*24,y+12,z+Z*24]],3.4,()=>{g.est='fuera';g.root.visible=g.sm.visible=false},{fuera:true})}
const plumas=(M,q,n)=>M.motas(q,{n,color:['#ffffff','#e3e9ef','#a9b6c4'],vel:.75,sube:1.0,cae:.75,roza:1.9,dur:1.5,tam:.026,crece:1,suave:.1,ancho:.12,alfa:.95})
// ── En cada fotograma, el pájaro ──
function ave(M,s,dt){
 const {K}=M,g=s.g,o=g.s;if(!g.root.visible)return;o.t+=dt;g.te+=dt;if((g.cie-=dt)<0)g.cie=1.5+3*random();o.parpa=g.cie<.13?1:0
 const d=M.dist(g.p),vp=K.motion.speed
 if(g.est==='vuela'){
  const F=g.o,u=min(1,g.te/g.dur),k=F.pica?u*u*(1.6-.6*u):F.fuera?u*(.55+.45*u):u<.2?u*u/.2*.5/.9:(u-.1)/.9,p=g.c.getPointAt(min(1,k),v1),t=g.c.getTangentAt(min(.999,k),v2);g.p.copy(p)
  const gy=M.vuelta(atan2(t.x,t.z)-g.g);g.g+=gy*(1-exp(-10*dt));g.lad=mz(g.lad,lim(-gy*1.2,-.8,.8),1-exp(-7*dt));const frena=F.pica||F.fuera?0:sv((u-.80)/.16);g.inc=mz(g.inc,mz(-asin(lim(t.y,-1,1))*.75,-.80,frena),1-exp(-11*dt))
  o.vuela=mz(o.vuela,1,1-exp(-18*dt));o.v=0;const plan=F.pica?1:t.y<-.10&&!frena?1:0;o.bate=mz(o.bate,plan?0:1,1-exp(-9*dt));o.fase+=dt*TAU*(frena?4.6:3.5);o.pica=0;o.alza=0;o.mira=0;o.abre=0;if(u>=1){g.est='llega';g.al?.()}
 }else{
  g.inc=mz(g.inc,0,1-exp(-12*dt));g.lad=mz(g.lad,0,1-exp(-12*dt));o.vuela=mz(o.vuela,g.est==='bota'?1:0,1-exp(-9*dt))
  if(g.est==='bota'){// el susto
   g.p.y=g.y0+.55*max(0,sin(min(1,g.te/.42)*PI*.62));o.fase+=dt*TAU*6;o.bate=1;o.canta=1;if(g.te>.40)alCielo(M,s)}
  else if(g.est==='posada'){
   const dir=M.vuelta(atan2(K.p.x-g.p.x,K.p.z-g.p.z)-g.g),alerta=d<6.2
   // Corriendo, se va de lejos; andando deja acercarse bastante.
   if(!s.H.ocupadas&&d<(vp>3?5.0:vp>.4?1.45:1.0)&&g.te>.5&&s.veces_<5)return escapa(M,s)
   if(alerta){agarra(s);if(abs(dir)>1.1){g.g+=lim(dir,-1,1)*3.2*dt;o.v=mz(o.v,.6,1-exp(-9*dt));o.paso+=dt*2.2}else o.v=mz(o.v,0,1-exp(-9*dt));o.mira=mz(o.mira||0,lim(dir,-1.1,1.1)*(sin(o.t*1.4)>-.2?1:.3),1-exp(-12*dt));o.ladea=.30*sin(o.t*2.3)*sv(sin(o.t*.9)*2);o.alza=mz(o.alza||0,-.16,1-exp(-8*dt));o.pica=mz(o.pica||0,0,1-exp(-14*dt));g.come=0}
   else{// lo deja en el suelo y le va dando picotazos
    o.v=mz(o.v,0,1-exp(-9*dt));o.mira=mz(o.mira||0,0,1-exp(-6*dt));g.come=(g.come||0)+dt;const u=g.come%1.35,k=g.come<g.luego?0:u<.55?sv((u%.275)/.10)*(1-sv((u%.275-.13)/.10)):0;if(g.come>g.luego&&g.lleva){g.lleva=false;K.scene.attach(s.bo);const x=g.p.x+sin(g.g)*.235,z=g.p.z+cos(g.g)*.235;s.bo.position.set(x,M.suelo(x,z)+.034,z);s.bo.rotation.set(0,g.g+.3,0)}
    o.pica=mz(o.pica||0,k*.86,1-exp(-26*dt));if(k>.9&&g.pi!==(g.come/.275|0)){g.pi=g.come/.275|0;M.sonar('chasquido',{x:g.p.x,z:g.p.z,tono:.7,fuerza:.4});M.motas({x:s.bo.position.x,y:s.bo.position.y+.03,z:s.bo.position.z},{n:3,color:['#e0a355','#f4d59c'],vel:.5,sube:.7,cae:5,roza:.7,dur:.4,tam:.012,suave:.1})}}
  }}
 g.root.quaternion.setFromEuler(eu.set(g.inc,g.g,g.lad,'YXZ'));const y=M.suelo(g.p.x,g.p.z),h=max(0,g.p.y-y);g.sm.position.set(g.p.x,y+.013,g.p.z);const q=.38*(1+h*.35);g.sm.scale.set(q,1,q);g.sm.visible=h<9;g.h.pose(o,dt)
 // El bocata, atravesado en el pico.
 if(g.lleva&&s.bo.parent===g.root){const n=g.h.carne.por.pico.q[2];s.bo.position.set(n.x,n.y-.012,n.z+.006);s.bo.rotation.set(.1,o.mira||0,.06*sin(o.t*5))}}
// ── El susto ──
function susto(M,s){
 const g=s.g;M.dice('yo',M.elige(['¡¡UUUH!!','¡¡BUUU!!']),{dur:1});let ya=false
 s.H.haz(1.15,t=>{const a=sv(t/.18)*(1-sv((t-.20)/.07)),z=sv((t-.20)/.08)*(1-sv((t-.80)/.28)),w=sin(t*34)*.02
  if(!ya&&t>.24){ya=true;M.sonar('tronco',{fuerza:.8});M.golpe(.045);M.motas({x:M.p.x,y:M.p.y+.03,z:M.p.z},{n:10,color:'#d9c39a',vel:.9,sube:.5,dur:.5,tam:.032});g.est='bota';g.te=0;g.y0=g.p.y;M.sonar('gaviota',{x:g.p.x,z:g.p.z,tono:1.22});M.sonar('aleteo',{x:g.p.x,z:g.p.z,tono:.8});plumas(M,{x:g.p.x,y:g.p.y+.25,z:g.p.z},11);sueltaBocata(M,s)}
  return {agacha:.42*a-.12*z,inclina:.20*a+.12*z,nuca:-.16*z,cara:{ceja:-.4*a+1.1*z,hincha:.8*a,pasma:1.0*z,risa:.5*z,aprieta:.5*a},pies:[{x:.05*z,z:.10*z},{x:.05*z,z:-.05*z}],mano:q=>({k:max(a,z),x:q*mz(.16,.44+w,z),y:mz(.62,1.13+w,z),z:mz(.24,.24,z),rx:mz(-.6,-2.0,z),rz:-q*.35*z,forma:'abierta',fuera:1,alza:mz(-.4,.25,z)})}},{mira:g.p,al:()=>M.gesto('yo','risa',1.4)})}
function sueltaBocata(M,s){const g=s.g,o=s.bo;M.K.scene.attach(o);g.lleva=false;const a=atan2(M.p.x-g.p.x,M.p.z-g.p.z)+(random()-.5)*.9;s.cae={v:new T.Vector3(sin(a)*.9,o.position.y>g.y0+.12?1.7:2.2,cos(a)*.9),w:7+4*random(),n:0};s.fase='suelo';s.tf=0}
function cae(M,s,dt){const c=s.cae,o=s.bo;c.v.y-=9.8*dt;o.position.addScaledVector(c.v,dt);o.rotation.x+=c.w*dt;o.rotation.y+=c.w*.4*dt;v1.copy(o.position);if(M.choca(v1,o.position.y,.06)){o.position.x=v1.x;o.position.z=v1.z;c.v.x*=-.3;c.v.z*=-.3}const y=M.suelo(o.position.x,o.position.z)+.034
 if(o.position.y<y){o.position.y=y;M.sonar('pinaSuelo',{x:o.position.x,z:o.position.z,tono:1.1,fuerza:c.n?.4:.9});M.motas({x:o.position.x,y:y-.02,z:o.position.z},{n:6,color:'#d9c39a',vel:.6,sube:.4,dur:.4,tam:.024});if(++c.n>2){o.rotation.x=round2(o.rotation.x);s.cae=null}else{c.v.y=abs(c.v.y)*.38;c.v.x*=.5;c.v.z*=.5;c.w*=.5}}}
const round2=a=>Math.round(a/PI)*PI
// ── De vuelta: tiene un picotazo y arena, y se reparte ──
function devuelve(M,s){
 const {b,H}=s,e=s.e;s.fase='da';M.dice(b,'¡Trae, trae!',{dur:1});H.da(b,{suena:'papel',al(){
  s.fase='fin';s.tf=-3.2;s.vive();M.dice(b,'Uy. Tiene arena.',{dur:1.5});let partido=false
  M.anima(3.3,(u,dt,t)=>{// lo mira, le sopla y lo parte
   if(M.ratos.va!==s)return;const m=sv(t/.25),so=sv((t-.75)/.12)*(1-sv((t-1.25)/.15)),pa=sv((t-1.55)/.18),se=sv((t-1.80)/.14);M.pose(b.i,{inclina:.10*m,nuca:.16*m*(1-se),cara:{ceja:.5*m,hincha:.8*so,aprieta:.7*so,contenta:.9*se+.2,saca:0},mano:q=>({k:1,x:q*(.090+.10*se)*e,y:(.84+.02*se)*e,z:.32*e,rx:-.75,ry:-q*.7,rz:q*.5,forma:'barra',fuera:.75})})
   if(!partido){if(s.bo.parent!==M.pecho(b.i))M.K.scene.attach(s.bo);M.entreManos(b.i,s.bo,{alto:.05,lejos:.05})}
   if(so>.5&&!s.sopla){s.sopla=true;M.sonar('soplido',{x:b.p.x,z:b.p.z,tono:1.7});M.mano(b.i,0).getWorldPosition(v1);M.motas({x:v1.x,y:v1.y+.05,z:v1.z},{n:12,color:['#e2c48a','#cfae74'],vel:.5,sube:.3,cae:1.5,dur:.6,tam:.014,suave:.1,ancho:.08,dir:[sin(b.yaw)*1.6,cos(b.yaw)*1.6]})}
   if(se>.05&&!partido){partido=true;M.quitar(s.bo);M.sonar('bocata');s.b1=bocata(M,1);s.b2=bocata(M,2);H.enMano(s.b1,b.i,{pos:[0,-.075,.055],rot:[.1,.2,.05]});M.mano(b.i,1).add(s.b2);s.b2.position.set(0,-.075,.055);s.b2.rotation.set(.1,-.2,.05);M.dice(b,'¿A medias?',{dur:1.3})}
  },()=>{if(M.ratos.va!==s)return;M.pose(b.i,{cara:{contenta:1},inclina:.10,giro:-.2,mano:q=>q>0?{k:1,x:.06*e,y:.90*e,z:.44*e,rx:-.2,rz:PI*.9,forma:'cuenco'}:{k:1,x:-.18*e,y:.82*e,z:.28*e,rx:-.35,rz:-PI*.9,forma:'cuenco'}})
   H.haz(.5,t=>{const c=sv(t/.24);return {inclina:.12*c,cara:{contenta:1,ceja:.4},mano:q=>q<0?{k:c,x:-.05,y:.92,z:.46*c,rx:-.2,rz:-PI*.9,forma:'abierta',fuera:.6}:null}},{mira:b.p,al(){
    M.sonar('papel');H.toma(s.b2,{agarre:{pos:[0,-.075,.055],rot:[.1,.2,.05]},porte:{x:-.06,y:.90,z:.31,rx:-.7,rz:-PI*.9,forma:'cuenco',fuera:.8}});M.pose(b.i,null);s.tf=0
    // Y a comer los dos.
    for(const [q,T0] of [['yo',.15],[b.i,.4]])M.luego(T0,()=>{if(M.ratos.va!==s)return;M.gesto(q,'mordisco',2.4);M.sonar('bocata')});M.luego(1.5,()=>{if(M.ratos.va===s)M.dice(b,M.elige(['Pues está crujiente.','Con arena sabe a verano.','Mmm. Tortilla y playa.']),{dur:2.3})});M.luego(2.7,()=>{if(M.ratos.va===s){M.quitar(H.suelta());M.quitar(s.b1);M.gesto(b.i,'risa',1.8);M.gesto('yo','risa',1.6)}})}})})}})}
