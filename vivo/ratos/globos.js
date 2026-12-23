// Emboscada: alguien se ríe detrás de un pino y te cae un globo de agua. Hay un cubo para contestar.
// Quien ataca se esconde y se asoma con ritmo; hay que tirarle cuando está fuera. A la tercera se rinde.
import * as T from 'three'
import {tiro,SUELTA,TIRO} from './patada.js'
import {globoAgua,chof,enPantalla,COLORES} from './agua.js'
import {sombraBlanda} from '../bichos/util.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,G=9.8
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,m)=>max(-m,min(m,v))
const v1=new T.Vector3(),PEQUES=[13,7,0,9,4,22]
const D={espera:.9,asoma:.34,apunta:.42,tira:TIRO-.10,burla:1.5,mojado:1.5,esconde:.30},SIGUE={espera:'asoma',asoma:'apunta',apunta:'tira',tira:'burla',burla:'esconde',mojado:'esconde',esconde:'espera'}
// ¿Hay sitio para asomarse por los dos lados de un tronco, y se ve desde `p`?
function costados(M,o,p){const g=atan2(p.x-o.x,p.z-o.z);for(const l of [-1,1]){const x=o.x+cos(g)*l*.72+sin(g)*.10,z=o.z-sin(g)*l*.72+cos(g)*.10;v1.set(x,0,z);if(M.choca(v1,M.suelo(x,z)+.4,.22)||!M.seVe(x,z,.9,.08,p))return false}return true}
// El hueco para el cubo, entre el tronco y `p`.
function balde(M,o,p,vale=()=>true){const g=atan2(p.x-o.x,p.z-o.z);for(const [u,l] of [[2.3,.9],[2.3,-.9],[3,.6],[3,-.6]]){const x=o.x+sin(g)*u+cos(g)*l,z=o.z+cos(g)*u-sin(g)*l;v1.set(x,0,z);if(!M.choca(v1,M.suelo(x,z)+.2,.42)&&vale(x,z))return {x,z}}return null}
export default {
 id:'globos',nombre:'¡Emboscada!',pista:'Quien se ríe detrás de un pino',peso:1.4,cada:220,lejos:26,hora:'dia',
 icono(d){d.forma('M31 19Q53 22 54 41Q53 58 33 59Q12 58 11 41Q12 23 31 19Z','#3fb6d8').forma('M26 9L38 9L34 19L29 19Z','#3fb6d8').linea('M20 42Q20 33 27 29',{g:3});d.linea('M7 17L12 22M4 30L10 31M56 13L51 19M61 28L56 30',{g:2.4})},
 // Un claro con troncos buenos por delante y por detrás: mire hacia donde mire quien llega, alguno le queda a la espalda.
 donde(M){
  const {p}=M,todos=M.fauna.troncos(),L=todos.map(t=>[t,hypot(t.x-p.x,t.z-p.z)]).filter(q=>q[1]>14).sort((a,b)=>a[1]-b[1]).slice(0,60)
  for(const [t,d] of L){const x=t.x+(p.x-t.x)/d*1.6,z=t.z+(p.z-t.z)/d*1.6,o={x,y:M.suelo(x,z),z},A=[];if(M.K.bajoTecho(x,z)||!M.claro(x,z,.55))continue
   for(const q of todos){const l=hypot(q.x-x,q.z-z);if(l<6.2||l>9.8||abs(M.suelo(q.x+.6,q.z)-o.y)>.3)continue;const e=M.fauna.eje(q,.8,{});if(costados(M,e,o)&&balde(M,e,o))A.push(atan2(e.x-x,e.z-z))}
   if(A.some(a=>A.some(b=>abs(M.vuelta(a-b))>2)))return {x,z}}
  return L[0]&&{x:L[0][0].x,z:L[0][0].z}},
 busca(M){
  const {K}=M;if(K.bajoTecho(K.p.x,K.p.z))return null;const i=PEQUES.find(i=>M.ratos.suelto(i)&&!M.visto(K.gente[i],24));if(i==null)return null
  const L=M.fauna.troncos().map(t=>[t,hypot(t.x-K.p.x,t.z-K.p.z)]).filter(([t,d])=>d>5.6&&d<10.5&&!M.enPantalla(t.x,t.z)&&abs(M.suelo(t.x+.6,t.z)-K.p.y)<.30).sort((a,b)=>a[1]-b[1])
  for(const [t] of L){const o=M.fauna.eje(t,.8,{}),cubo=costados(M,o,K.p)&&balde(M,o,K.p,(x,z)=>!M.enPantalla(x,z,.2));if(cubo)return {gente:[i],tr:{x:o.x,z:o.z,r:o.r},cubo,donde:{x:o.x,z:o.z}}}
  return null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]];Object.assign(s,{e:b.eyes/1.105,est:'espera',te:-.7,lado:random()<.5?1:-1,k:0,vuelan:[],dado:0,recibe:0,tiros:0,ataques:0,fase:0,v0:0,agua:new M.Bote(0,17,.22),interes:b.p})
  const g=s.a=atan2(K.p.x-s.tr.x,K.p.z-s.tr.z);M.plantar(b.i,s.tr.x-sin(g)*(s.tr.r+.30),s.tr.z-cos(g)*(s.tr.r+.30),{rumbo:g,conduce:(q,dt)=>esconde(M,s,q,dt),manosLibres:true,espera:true})
  s.suyo=globoAgua(M,COLORES[b.i%5]);M.mano(b.i,0).add(s.suyo);s.suyo.position.set(0,-.085,.045);s.suyo.visible=false
  s.balde=M.prop('Cubo de globos',({sumar,curva})=>{sumar(new T.CylinderGeometry(.19,.145,.25,20,1,true),'#2f9bd0',0,.125,0);sumar(new T.CylinderGeometry(.182,.138,.24,20,1,true),'#1f7bab',0,.127,0);sumar(new T.CircleGeometry(.142,20).rotateX(-PI/2),'#1a6a94',0,.014,0);sumar(new T.TorusGeometry(.191,.010,6,24).rotateX(PI/2),'#56bde8',0,.25,0);curva('#f3efe2',.006,[[-.192,.235,0],[-.23,.10,.05],[-.12,.02,.19],[.12,.02,.19],[.23,.10,.05],[.192,.235,0]])})
  s.dentro=[];for(let i=0;i<7;i++){const m=globoAgua(M,COLORES[i%5]),a=i*2.4,r=i<6?.092:0;m.position.set(cos(a)*r,(i<6?.215:.285)+.012*sin(i*4),sin(a)*r);m.rotation.set(.5*sin(a),a,.5*cos(a));s.balde.add(m);s.dentro.push(m)}
  M.poner(s.balde,s.cubo.x,s.cubo.z,0,random()*6);s.marca=sombraBlanda(1);s.marca.visible=false;K.scene.add(s.marca)
  s.coge=M.sitio({x:s.cubo.x,z:s.cubo.z,r:1.75,prio:-3,altura:.75,texto:'Coger un globo',icono:'globoAgua',permite:()=>!s.mio&&!s.acto&&!s.fin,usa:()=>acercarse(M,s)})
  s.lanza=M.sitio({x:K.p.x,z:K.p.z,r:4,prio:-4,altura:1.75,texto:'¡Tirar!',icono:'globoAgua',permite:()=>!!s.mio&&!s.acto,usa:()=>{s.acto={que:'tira',t:0};K.frenar()}})
  M.luego(.5,()=>{if(M.ratos.va===s)M.sonar('risita',{x:s.tr.x,z:s.tr.z,tono:1.12})})},
 tick(dt,M,s){
  s.lanza.x=M.p.x;s.lanza.z=M.p.z;if(!M.K.activo)miCuerpo(dt,M,s);bambolea(dt,M,s);porElAire(dt,M,s)
  if(s.fin)return (s.fin+=dt)<6.4;if(s.t>95){termina(M,s);M.dice(s.b,'¡Me quedo sin globos!',{dur:1.8});s.vive()}},
 // A quien se tumba en una hamaca o se pone con otra cosa no se le tiran globos: el suyo se le cae de la mano y se acabó.
 aparte(M,s){
  if(s.mio){const m=s.mio,{K}=M;s.mio=null;K.scene.attach(m);s.vuelan.push({yo:true,m,t:0,T:.4,x:m.position.x,z:m.position.z,w:2,v:new T.Vector3()})}
  s.acto=null;s.debe='';if(!s.fin){termina(M,s);M.dice(s.b,M.elige(['¡Así no vale!','¡Eh, que no he acabado!']),{dur:1.8})}},
 acaba(M,s){s.coge.quitar();s.lanza.quitar();for(const o of [s.suyo,s.mio,s.marca,...s.vuelan.map(o=>o.m)])M.quitar(o);M.seQueda(s.balde,0);if(s.acto||s.mio||s.llevaba)M.cuerpo(null);M.calla(s.b)}
}

const termina=(M,s)=>{s.fin=.01;s.b.orden.conduce=null;M.pose(s.b.i,null);s.suyo.visible=false}

// ── Quien juega ──
// Un par de pasitos hasta el cubo, y luego la mano dentro.
function acercarse(M,s){const {K}=M,d=M.dist(s.cubo),u=max(0,1-.54/max(.01,d));s.acto={que:'va',t:0,x:K.p.x,z:K.p.z,ex:K.p.x+(s.cubo.x-K.p.x)*u,ez:K.p.z+(s.cubo.z-K.p.z)*u,dur:.05+.32*d*u};K.frenar()}
function miCuerpo(dt,M,s){
 const {K}=M,b=s.b,o=s.acto
 if(!o){if(s.mio){s.fase+=(K.motion.walked||0)*5.2;const y=.012*sin(s.fase*2)*min(1,K.motion.speed);M.cuerpo({cara:{contenta:.5,ceja:.2},mano:k=>k<0?{k:.95,x:-.21,y:.88+y,z:.25,rx:-.35,rz:-PI*.9,forma:'cuenco',fuera:.8}:null});s.llevaba=true}
  else if(s.llevaba){s.llevaba=false;M.cuerpo(null)}
  // El susto que quedó pendiente mientras tenía las manos ocupadas.
  if(s.debe&&!s.mio){const n=s.debe;s.debe='';M.gesto('yo',n,1.5)}return}
 o.t+=dt;K.frenar();const q=o.que==='tira'?b.p:s.cubo;K.rumbo+=M.vuelta(atan2(q.x-K.p.x,q.z-K.p.z)-K.rumbo)*(1-exp(-16*dt))
 if(o.que==='va'){const u=sv(o.t/o.dur);K.p.x=mez(o.x,o.ex,u);K.p.z=mez(o.z,o.ez,u);K.anda(min(2.3,hypot(o.ex-o.x,o.ez-o.z)/o.dur),dt);if(o.t>=o.dur)s.acto={que:'coge',t:0};return}
 if(o.que==='coge'){
  const c=sv(o.t/.20)*(1-sv((o.t-.36)/.22)),sube=sv((o.t-.36)/.22),L=M.enMi(s.cubo.x,K.p.y,s.cubo.z),z=min(.52,max(.30,L[2]))
  if(!o.ya&&o.t>.28){o.ya=true;const c=COLORES[s.tiros%5];s.mio=globoAgua(M,c,.080);M.mano('yo',0).add(s.mio);s.mio.position.set(0,-.088,.046);M.sonar('goma');s.agua.v=9;repone(M,s)}
  M.cuerpo({agacha:.58*c,inclina:.50*c,nuca:.10*c,giro:.18*c,cara:{ceja:.4,contenta:.7},mano:k=>k<0?{k:max(c,sube),x:mez(min(.02,L[0]-.06),-.21,sube),y:mez(.40,.88,sube),z:mez(z,.25,sube),rx:mez(.9,-.35,sube),rz:-PI*.9*sube,forma:'cuenco',fuera:.8}:{k:c,x:.20,y:.40,z:.20,rx:.3,forma:'reposo',fuera:.7}});if(o.t>.62)s.acto=null;return}
 M.cuerpo(tiro(o.t));if(!o.ya&&o.t>=SUELTA){o.ya=true;suelta(M,s,true)}if(o.t>TIRO){s.acto=null;M.cuerpo(null)}}
function repone(M,s){M.quitar(s.dentro.pop());if(s.dentro.length>1)return;for(let i=0;i<5;i++){const n=globoAgua(M,COLORES[(i+s.tiros)%5]),a=i*2.4;n.position.set(cos(a)*.092,.21,sin(a)*.092);n.rotation.set(.4*sin(a),a,0);s.balde.add(n);s.dentro.unshift(n)}}
// El agua va de un lado a otro dentro de la goma.
function bambolea(dt,M,s){if(!s.mio)return;const v=M.K.motion.speed,a=(v-s.v0)/max(.001,dt);s.v0=v;s.agua.v-=lim(a,20)*dt*2.2;const k=s.agua.va(0,dt)*.10+.03*sin(M.t*9);s.mio.scale.set(1+k,1-k,1+k)}

// ── Los globos por el aire ──
function suelta(M,s,yo){
 const {K}=M,b=s.b,m=yo?s.mio:globoAgua(M,COLORES[b.i%5]);(yo?m:s.suyo).getWorldPosition(v1);if(yo){s.mio=null;s.tiros++}else s.ataques++
 K.scene.attach(m);m.position.copy(v1);m.rotation.set(.4,0,0);let x=b.p.x,z=b.p.z,y=b.p.y+.74*s.e,T0
 if(yo)T0=.36+.044*M.dist(b.p)
 else{// El primero cae cerca; los siguientes apuntan un poco por delante de los pies.
  const f=(s.ataques>1?.8:1),V=K.motion.speed,R=s.ataques>1?.30:.55;T0=.62+.062*M.dist(b.p);x=K.p.x+sin(K.rumbo)*V*f*T0+(random()-.5)*R;z=K.p.z+cos(K.rumbo)*V*f*T0+(random()-.5)*R;y=K.p.y+.62}
 s.vuelan.push({yo,m,t:0,T:T0,x,z,w:6+4*random(),v:new T.Vector3((x-v1.x)/T0,(y-v1.y+.5*G*T0*T0)/T0,(z-v1.z)/T0)});M.sonar('zas',{x:v1.x,z:v1.z,tono:yo?1.1:.95,fuerza:yo?.9:.7})}
function porElAire(dt,M,s){
 const {K}=M,b=s.b;for(const o of [...s.vuelan]){
  o.t+=dt;o.v.y-=G*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=o.w*dt;const k=.10*sin(o.t*26),p=o.m.position;o.m.scale.set(1-k,1+k,1-k);let da=null
  if(o.yo){if(hypot(p.x-b.p.x,p.z-b.p.z)<.40&&p.y<b.p.y+1.32*s.e&&p.y>b.p.y)da='b'}else if(hypot(p.x-K.p.x,p.z-K.p.z)<.40&&p.y<K.p.y+1.30&&!K.modo&&!K.activo)da='yo'
  if(!da){v1.set(p.x,0,p.z);if(o.t>.10&&M.choca(v1,p.y,.05))da='pared';else if(p.y<M.suelo(p.x,p.z)+.05)da='suelo'}
  // La sombra se cierra donde va a caer: da tiempo a apartarse.
  if(!o.yo){const u=min(1,o.t/o.T),q=.62*(1.5-.5*u)*sv(o.t/.12);s.marca.visible=!da;s.marca.position.set(o.x,M.suelo(o.x,o.z)+.014,o.z);s.marca.scale.set(q*2*u,1,q*2*u)}
  if(!da)continue;s.vuelan.splice(s.vuelan.indexOf(o),1);M.quitar(o.m);if(!o.yo)s.marca.visible=false;const l=hypot(o.v.x,o.v.z)||1;chof(M,p,{dir:[o.v.x/l*.3,o.v.z/l*.3],mancha:da!=='pared'})
  if(da==='yo')empapa(M,s);else if(da==='b')acierta(M,s);else if(o.yo)M.luego(.15,()=>{if(M.ratos.va===s&&!s.fin&&random()<.7)M.dice(b,M.elige(['¡Fallaste!','¡Casi!','¡Ja, ja!']),{dur:1})})
  else if(!s.recibe&&!s.dado&&!s.acto&&!s.mio)M.gesto('yo','susto',1.1)}}
function empapa(M,s){
 const {K}=M;s.recibe++;K.mojar(1);M.golpe(.10);if(!M.quieto)M.camaraLenta(.25,.07);enPantalla(M);const g=s.recibe%2?'susto':'risa'
 if(s.acto||s.mio)s.debe=g;else M.gesto('yo',g,1.5)
 // Las gotas siguen cayendo un rato de los codos y del pelo.
 M.anima(1.7,(u,dt,t)=>{if((s.gotea=(s.gotea||0)-dt)<0){s.gotea=.10+.12*u;M.motas({x:K.p.x+(random()-.5)*.34,y:K.p.y+.45+.5*random(),z:K.p.z+(random()-.5)*.34},{n:1,color:'#c9f1ff',vel:.05,sube:0,cae:6,dur:.5,tam:.018,ancho:.02,alfa:.9})}})}
function acierta(M,s){
 const b=s.b,n=++s.dado;M.golpe(.05);if(!M.quieto)M.camaraLenta(.2,.09);M.sonar('chispita',{tono:.9+.14*n});b.pose.humedad=1;M.luego(.2,()=>{b.pose.humedad=undefined});s.vive()
 if(n<3){s.est='mojado';s.te=0;M.dice(b,['','¡¡Aaah!!','¡Está fríaaa!'][n],{dur:1.2});return}
 // A la tercera se rinde y sale con las manos en alto.
 termina(M,s);M.gesto('yo','viva');M.gesto(b.i,'susto',1.1);M.dice(b,'¡Vale, vale! ¡Me rindo!',{dur:2})
 const g=atan2(M.p.x-b.p.x,M.p.z-b.p.z),d=max(0,M.dist(b.p)-1.6);M.luego(.7,()=>{if(M.ratos.va!==s)return;M.ir(b.i,b.p.x+sin(g)*d,b.p.z+cos(g)*d,{v:1.7,manosLibres:true,espera:true,al:()=>{b.orden.mira=M.p;M.gesto(b.i,'risa',2.4);M.gesto('yo','risa',2);M.dice(b,M.elige(['¡La próxima gano yo!','¡Empate! Bueno, casi.']),{dur:1.9});if(!s.veces)M.premio(1)}})})}

// ── Quien ataca: siempre detrás del tronco visto desde ti ──
function esconde(M,s,b,dt){
 const {K}=M,e=s.e;s.te+=dt;if(s.fin)return
 // Con uno tuyo por el aire se queda mirando, a ver dónde cae.
 const viene=s.est==='burla'&&s.vuelan.some(o=>o.yo),dura=s.est==='espera'?D.espera+.7*(s.r||0):s.est==='burla'?D.burla+(s.tiros<1?.5:0):D[s.est]
 if(s.te>dura&&!viene){s.est=SIGUE[s.est];s.te=0;s.r=random()
  if(s.est==='asoma'){if(random()<.6)s.lado=-s.lado;if(random()<.5)M.sonar('risita',{x:b.p.x,z:b.p.z,tono:1.1,fuerza:.8})}if(s.est==='tira')s.ya=false
  if(s.est==='burla'){const n=s.dijo=(s.dijo||0)+1;if(n<3||random()<.4)M.dice(b,n===1?'¡Emboscadaaa!':n===2&&!s.dado&&!s.mio?'¡Coge del cubo, coge!':M.elige(['¡A que no me das!','¡Aquí, aquí!','¡Lento!']),{dur:1.5})}}
 const E=s.est,fuera=E==='espera'?0:E==='asoma'?sv(s.te/D.asoma):E==='esconde'?1-sv(s.te/D.esconde):1;s.k+=(fuera-s.k)*(1-exp(-20*dt))
 // Da la vuelta al tronco según te mueves.
 s.a+=M.vuelta(atan2(K.p.x-s.tr.x,K.p.z-s.tr.z)-s.a)*(1-exp(-5*dt));const g=s.a,at=mez(-(s.tr.r+.30),-.02,s.k),l=s.lado*(s.tr.r+.42)*s.k,x=s.tr.x+sin(g)*at+cos(g)*l,z=s.tr.z+cos(g)*at-sin(g)*l,v=hypot(x-b.p.x,z-b.p.z)/max(.001,dt);b.p.set(x,M.suelo(x,z),z);b.pose.speed=min(3,v);b.pose.walked=min(3,v)*dt
 b.yaw+=M.vuelta(atan2(K.p.x-x,K.p.z-z)-b.yaw)*(1-exp(-12*dt));b.pose.lookYaw=b.pose.lookPitch=0
 let o;const baja=1-s.k
 if(E==='apunta')o=tiro(.20*sv(s.te/.25),e);else if(E==='tira'){o=tiro(s.te+.20,e);if(!s.ya&&s.te+.20>=SUELTA){s.ya=true;suelta(M,s,false)}}
 else if(E==='mojado')o=mojado(M,s,b,e)
 else if(viene){const u=sv((s.te-.1)/.2);o={agacha:.10*u,inclina:-.10*u,nuca:-.16*u,cara:{ceja:1.1,pasma:.8*u,risa:.2},mano:k=>({k:.8,x:k*.26*e,y:.86*e,z:.20*e,rx:-1.4,forma:'abierta',fuera:.8})}}
 else if(E==='burla'){const q=s.te*9;o={salto:.07*max(0,sin(q))*e,ladea:.06*sin(q*.5),cara:{risa:.9,contenta:1.2,ceja:.6},mano:k=>({k:.9,x:k*.36*e,y:(1.02+.06*sin(q+k))*e,z:.12*e,rx:-2.4,forma:'abierta',fuera:1,alza:-.1})}}
 else o={agacha:.42*baja,inclina:.20*baja,ladea:-s.lado*.12*s.k,cara:{contenta:1.2,ceja:.6,risa:.35*baja},mano:k=>k<0?{k:1,x:-.14*e,y:.74*e,z:.24*e,rx:-.3,rz:-2.6,forma:'cuenco'}:{k:.8,x:.12*e,y:.84*e,z:.28*e,rx:-1.3,forma:'abierta'}}
 M.pose(b.i,o);s.suyo.visible=E==='espera'||E==='asoma'||E==='apunta'||E==='tira'&&!s.ya}
// El globazo: se encoge, se queda de piedra chorreando y se sacude como un perro.
function mojado(M,s,b,e){
 const t=s.te,p=sv(t/.06)*(1-sv((t-.14)/.16)),tieso=sv((t-.12)/.12)*(1-sv((t-.78)/.14)),sac=sv((t-.80)/.08)*(1-sv((t-1.24)/.16)),w=sin(t*46)
 if((s.chorro=(s.chorro||0)-1/60)<0){s.chorro=sac>.4?.016:.075;const a=b.yaw+(sac>.4?w*1.5+PI/2*Math.sign(w):0);M.motas({x:b.p.x+(random()-.5)*.36*e,y:b.p.y+(sac>.4?1.05:.42+.4*random())*e,z:b.p.z+(random()-.5)*.36*e},{n:sac>.4?2:1,color:['#ffffff','#c9f1ff'],vel:sac>.4?1.5:.05,sube:sac>.4?.7:0,cae:6,dur:.45,tam:.019,ancho:.05,alfa:.9,dir:sac>.4?[sin(a),cos(a)]:[0,0]})}
 return {agacha:.20*p+.03*tieso+.09*sac,inclina:.10*p-.05*tieso+.16*sac,ladea:.10*p*s.lado+.10*sac*w,giro:.26*sac*w,vuelve:.34*sac*sin(t*46-.7),nuca:-.10*tieso,cara:{cierra:max(p,sac),aprieta:max(p,.8*sac),ceja:1.2*tieso-.5*p,pasma:1.1*tieso,contenta:.8*sv((t-1.2)/.2),risa:.9*sv((t-1.2)/.2)},
  mano:k=>({k:max(p,tieso,sac),x:k*mez(.24,.40,tieso)*e,y:mez(.92,.66+.02*sin(t*9),tieso)*e,z:mez(.20,.08,tieso)*e,rx:mez(-1.6,.5,tieso),rz:k*.3*tieso,forma:'abierta',fuera:1,alza:mez(.1,.55,max(tieso,p))})}}
