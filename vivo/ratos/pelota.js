// Se escapa una pelota y va a parar a tus pies. Si la devuelves, vuelve: a ver cuántos pases seguidos.
import * as T from 'three'
import {patada,toque,parada,levanta,CONTACTO,PATADA,ALZA,ALZADA} from './patada.js'
import {sombraBlanda} from '../bichos/util.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,sqrt,PI,random,round}=Math,R=.125,G=9.8
const CUENTA=['','¡Buena!','¡Dos!','¡Tres!','¡Cuatro!','¡Cinco!','¡Seis!','¡Siete!','¡Ocho!','¡Nueve!','¡DIEZ!']
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
let cuero=null
// Un balón de los de siempre, pintado por caras: doce pentágonos y veinte hexágonos.
function balon(){
 if(!cuero){const F=(1+sqrt(5))/2,V=[],H=[];for(const a of [-1,1])for(const b of [-F,F])V.push([0,a,b],[a,b,0],[b,0,a]);const N=V.map(v=>v.map(c=>c/hypot(...v)))
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(d(N[i],N[j])>.4&&d(N[j],N[k])>.4&&d(N[i],N[k])>.4){const s=[0,1,2].map(c=>N[i][c]+N[j][c]+N[k][c]),l=hypot(...s);H.push(s.map(c=>c/l))}}
  const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h);let p=0
  for(let j=0;j<h;j++){const la=PI*(j+.5)/h,y=cos(la),r=sin(la);for(let i=0;i<w;i++){const lo=2*PI*(i+.5)/w,X=-cos(lo)*r,Z=sin(lo)*r;let a=0,b=0,q=0;N.forEach((n,k)=>{const v=(n[0]*X+n[1]*y+n[2]*Z)/2.3274;if(v>a){b=a;a=v;q=k%4?1:2}else if(v>b)b=v});H.forEach(n=>{const v=(n[0]*X+n[1]*y+n[2]*Z)/2.2673;if(v>a){b=a;a=v;q=0}else if(v>b)b=v})
    const s=min(1,max(0,((a-b)/a-.012)/.012)),C=q===1?[38,74,150]:q===2?[214,66,54]:[250,246,232],D=[126,128,132];for(let k=0;k<3;k++)I.data[p++]=D[k]+(C[k]-D[k])*s;I.data[p++]=255}}
  x.putImageData(I,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;cuero=new T.MeshStandardMaterial({map:t,roughness:.52})}
 const m=new T.Mesh(new T.SphereGeometry(R,28,20),cuero);m.castShadow=true;m.name='Pelota';return m}

const eje=new T.Vector3(),q1=new T.Quaternion(),v1=new T.Vector3(),JUEGAN=[0,3,4,7,9,13,20,22]
// Sitios llanos y despejados. El cuaderno lleva al que quede más a mano.
const CANCHAS=[[244,258.5],[231,218],[264,334],[218,346],[314,296],[354,354],[204,404],[412,438],[334,464],[294,502],[366,494]].map(([x,z])=>({x,z}))
// Campo libre alrededor de un sitio. `perdona`: cuántos lados de seis pueden tener algo.
function campo(M,o,y,perdona=0){let n=0;for(let a=0;a<6;a++){v1.set(o.x+sin(a)*1.3,0,o.z+cos(a)*1.3);if(M.choca(v1,y+.2,.2)||abs(M.suelo(v1.x,v1.z)-y)>.2)n++}return n<=perdona}
// Un sitio a unos metros de quien juega, llano y a la vista, empezando por el rumbo `g`. `b`: quien tiene que ir hasta allí.
function hueco(M,g,b){
 const {K}=M,y=K.p.y;for(const D of [7.2,6.2,5.2])for(const o of [0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3,PI]){
  const x=K.p.x+sin(g+o)*D,z=K.p.z+cos(g+o)*D;if(abs(M.suelo(x,z)-y)>.2||K.bajoTecho(x,z)||!campo(M,{x,z},y,1)||!M.seVe(x,z,.30,.34)||b&&!M.recto(b.p.x,b.p.z,x,z))continue
  return [x,z]}
 return null}
// Se ha pedido desde el cuaderno y no hay nadie a mano: llega alguien corriendo con la pelota.
function trae(M,gente){
 const {K}=M,b=gente({de:0,a:1e3,vale:b=>JUEGAN.includes(b.i)&&(!M.enPantalla(b.p.x,b.p.z,.8)||M.dist(b.p)>44)})[0]?.[0],q=b&&campo(M,K.p,K.p.y,1)&&hueco(M,K.guinada)
 if(q)for(const D of [7,9,5,11,3.5])for(let a=0;a<16;a++){const x=q[0]+sin(a*.393)*D,z=q[1]+cos(a*.393)*D;if(!M.enPantalla(x,z,.8)&&M.dist({x,z})>3&&!K.bajoTecho(x,z)&&M.recto(q[0],q[1],x,z))return {gente:[b.i],donde:{x:q[0],z:q[1]},sitio0:q,sale:[x,z]}}
 return null}

export default {
 id:'pelota',nombre:'Pásala',pista:'Donde hay sitio para jugar',peso:1.5,cada:140,lejos:36,
 icono(d,x=32,y=33,k=1){const p=(a,r)=>[x+cos(a)*r*k,y+sin(a)*r*k],P=r=>Array.from({length:5},(_,i)=>p(-PI/2+i*2*PI/5,r)),L=(a,b)=>`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`
  d.ovalo(x,y,25*k,25*k,'#fff6e2');const i=P(9.5),o=P(18);d.forma('M'+i.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z','#3f6fc4');i.forEach((q,n)=>{d.linea(L(q,o[n]));const a=-PI/2+n*2*PI/5,l=p(a-.36,24.4),r=p(a+.36,24.4);d.forma(`M${o[n].map(v=>v.toFixed(1)).join(' ')}L${l.map(v=>v.toFixed(1)).join(' ')}L${r.map(v=>v.toFixed(1)).join(' ')}Z`,'#3f6fc4')})},
 donde:M=>CANCHAS.reduce((a,b)=>M.dist(a)<=M.dist(b)?a:b),
 busca(M,{gente,pedido}){
  const {K}=M;if(K.bajoTecho(K.p.x,K.p.z)||K.motion.speed>4.5&&!pedido)return null
  for(const [b,d] of gente({de:6.5,a:17,vale:b=>![15,16,21].includes(b.i)})){
   if(abs(b.p.y-K.p.y)>.25||K.bajoTecho(b.p.x,b.p.z)||!M.enPantalla(b.p.x,b.p.z,.4)||!M.seVe(b.p.x,b.p.z,.30,.34))continue
   // Que haya campo libre alrededor de los dos. Si se ha pedido desde el cuaderno, con menos remilgos.
   const p=pedido?1:0;if(!campo(M,K.p,b.p.y,p)||!campo(M,b.p,b.p.y,p))continue
   let sitio=null;if(d<5.2){sitio=hueco(M,atan2(b.p.x-K.p.x,b.p.z-K.p.z),b);if(!sitio)continue}
   return {gente:[b.i],donde:{x:(K.p.x+b.p.x)/2,z:(K.p.z+b.p.z)/2},sitio0:sitio}}
  return pedido?trae(M,gente):null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]];s.e=b.eyes/1.105;s.p=new T.Vector3();s.v=new T.Vector3();s.n=0;s.fase='toques';s.tf=0;s.solo=0;s.toco=0;s.k=0
  s.bola=balon();K.scene.add(s.bola);s.sm=sombraBlanda(R*.95);K.scene.add(s.sm)
  s.mira={x:0,y:0,z:0};s.planta=()=>M.mandar(b.i,{ruta:null,mira:s.mira,rumbo:atan2(K.p.x-b.p.x,K.p.z-b.p.z),fijo:true,espera:true,manosLibres:true})
  if(s.sitio0){s.fase='aparta';if(s.sale)M.plantar(b.i,...s.sale,{rumbo:atan2(s.sitio0[0]-s.sale[0],s.sitio0[1]-s.sale[1])});M.dice(b,M.elige(s.sale?['¡Eh! ¿Echamos unos pases?','¡Eh, tú! ¿Jugamos?']:['¡Espera, que me pongo!','¡Quédate ahí!','¡Tú ahí, y yo aquí!']),{dur:1.7});M.ir(b.i,...s.sitio0,{v:3.1,mira:s.mira,manosLibres:true,al:()=>{s.fase='sube';s.tf=0;s.planta()}})}else s.planta()
  s.sitio=M.sitio({x:0,z:-999,r:1.55,prio:-3,altura:.5,texto:'Chutar',icono:'balon',permite:()=>!!s.bola&&!s.pat&&(s.fase==='libre'||s.fase==='viene')&&s.p.y-M.suelo(s.p.x,s.p.z)<.75&&M.dist(s.p)<1.7,usa:()=>chuta(M,s)});sigue(M,s,0)},
 tick(dt,M,s){
  const {K}=M,b=s.b,e=s.e;s.tf+=dt
  if(s.fase==='aparta'){
   // Se va a su sitio con la pelota en los pies: cada vez que adelanta la derecha le da, se le escapa un poco y la alcanza en la zancada.
   const w=((b.actor.estado.fase-.93)%1+1)%1,a=(.45+.44*min(1,b.speed/2.8)*sin(PI*w**.72))*e;s.gb=s.gb==null?b.yaw:s.gb+M.vuelta(b.yaw-s.gb)*(1-exp(-9*dt));lleva(M,s,dt,-.075*e,a)
   if(w<s.w&&b.speed>.8){s.k=.34;M.sonar('chutito',{x:s.p.x,z:s.p.z,fuerza:.45,tono:.95+.1*random()})}s.w=w
   if(s.tf>7){s.fase='sube';s.tf=0;s.planta()}
  }else if(s.fase==='sube'){
   // Se da la vuelta con la pelota bajo la suela, se la trae y la levanta.
   if(s.tf>.12&&abs(M.vuelta(b.orden.rumbo-b.yaw))>.35)s.tf=.12
   const t=s.tf,v=sv((t-.12)/.15);s.gb+=M.vuelta(b.yaw-s.gb)*(1-exp(-16*dt));M.pose(b.i,t<.76?levanta(t,e):toque(.165*(t-.76)/.10,0,e))
   if(t<ALZA)lleva(M,s,dt,-.075*e,(.45-.15*v)*e,14);else{const u=min(ALZADA,t)-ALZA,T1=ALZADA-ALZA,k=u/T1,y0=M.suelo(b.p.x,b.p.z)+R,vy=(.30*e-R)/T1+.5*G*T1;if(!s.alza){s.alza=true;s.k=.5;M.sonar('chutito',{x:s.p.x,z:s.p.z,fuerza:.6,tono:1.1})}lleva(M,s,dt,-(.075+.025*k)*e,(.30+.07*k)*e);s.p.y=y0+vy*u-.5*G*u*u}
   if(t>=ALZADA){s.fase='toques';s.tf-=ALZADA}
  }else if(s.fase==='toques'){
   // Tres toques y a la cuarta se le va.
   const D=.60,n=s.tf/D|0,u=s.tf%D/D,p=n%2,g=b.yaw,x=(p?1:-1)*.10*e,y0=M.suelo(b.p.x,b.p.z)
   const z=.37*e,h=.30*e+2.0*e*u*(1-u);s.p.set(b.p.x+cos(g)*x+sin(g)*z,y0+h,b.p.z-sin(g)*x+cos(g)*z);if(n!==s.nt){s.nt=n;if(n<3)M.sonar('chutito',{x:s.p.x,z:s.p.z,tono:1+.06*n})}
   M.pose(b.i,u<.52?toque(.165+u/.62,p,e):toque(.165*max(0,(u-.84)/.16),1-p,e))
   if(n>=3){s.fase='sale';s.tf=0;M.pose(b.i,patada(0,e))}
  }else if(s.fase==='sale'){
   M.pose(b.i,patada(s.tf+.06,e,1.1));const g=b.yaw;if(!s.ida){s.p.lerp(v1.set(b.p.x+sin(g)*.30*e-cos(g)*-.09*e,M.suelo(b.p.x,b.p.z)+R+.10,b.p.z+cos(g)*.30*e+sin(g)*-.09*e),1-exp(-22*dt))
    if(s.tf+.06>=CONTACTO){s.ida=true;golpe(M,s,.9);lanza(M,s,K.p,1.5);M.dice(b,M.elige(['¡Uy!','¡Ay, ay!','¡Se me va!']),{dur:1.1})}}
   else rueda(M,s,dt)
   if(s.tf>PATADA){M.pose(b.i,null);s.fase='viene';s.tf=0;M.luego(.5,()=>{if(M.ratos.va===s&&!s.n)M.dice(b,M.elige(['¡Pásala!','¡Aquí, aquí!','¿Me la pasas?']),{dur:1.8});M.gesto(b.i,'senala',1.4)})}
  }else if(s.fase==='viene'||s.fase==='libre'){
   rueda(M,s,dt);if(s.fase==='viene'&&s.v.lengthSq()<.02)s.fase='libre'
   s.solo+=dt;const cerca=M.dist(s.p)<3.4;if(cerca)s.solo=min(s.solo,9)
   if(s.solo>11&&!s.pidio){s.pidio=true;M.dice(b,'¿Hola? ¿La pelota?',{dur:1.8});M.gesto(b.i,'cuenta',1.6)}
   if(s.solo>19){s.fase='recoge';s.tf=0;M.ir(b.i,s.p.x,s.p.z,{v:2.6,mira:s.mira,al:()=>{s.fase='coge';s.tf=0}})}
  }else if(s.fase==='pase'){// la tuya, por el aire
   rueda(M,s,dt);const falta=s.llega-s.tf,q=sv(1-(falta-.06)/.34)
   if(falta<.42&&!b.orden?.ruta)M.pose(b.i,parada(s.como,q,-1,e))
   if(falta<=0||M.dist(s.p,b.p)<.34*e&&s.tf>.2){s.fase='para';s.tf=0;const v=s.v.length();s.v.multiplyScalar(.06);M.sonar('chutito',{x:s.p.x,z:s.p.z,tono:s.como==='pecho'?.78:.92,fuerza:min(1.3,.6+v*.05)});s.k=.7
    s.n++;s.solo=0;s.pidio=false;s.vive();M.dice(b,CUENTA[min(10,s.n)],{dur:s.n===10?2.2:.95});if(s.n===10)record(M,s)}
  }else if(s.fase==='para'){
   // La baja al suelo y se la acomoda.
   M.pose(b.i,parada(s.como,1-sv((s.tf-.30)/.25),s.tf,e));const g=b.yaw,y0=M.suelo(b.p.x,b.p.z);v1.set(b.p.x+sin(g)*.40*e,y0+R,b.p.z+cos(g)*.40*e);const y=s.p.y;s.p.lerp(v1,1-exp(-9*dt));s.v.y-=G*dt;s.p.y=max(y0+R,y+s.v.y*dt);if(s.p.y<=y0+R)s.v.y=abs(s.v.y)>.7?-.42*s.v.y:0
   b.orden.rumbo=atan2(K.p.x-b.p.x,K.p.z-b.p.z);b.orden.fijo=true;if(s.tf>.72&&s.n<10){M.pose(b.i,null);if(M.dist(b.p)>21)return adios(M,s);s.fase='vuelve';s.tf=0}
   if(s.n>=10&&s.tf>2.6)return adios(M,s,true)
  }else if(s.fase==='vuelve'){
   M.pose(b.i,patada(s.tf,e,.72));if(!s.dada&&s.tf>=CONTACTO){s.dada=true;golpe(M,s,.75);lanza(M,s,{x:K.p.x+K.motion.speed*sin(K.rumbo)*.8,z:K.p.z+K.motion.speed*cos(K.rumbo)*.8},.5+.09*min(6,s.n))}
   if(s.dada)rueda(M,s,dt);if(s.tf>PATADA){M.pose(b.i,null);s.dada=false;s.fase='viene';s.tf=0;s.solo=0}
  }else if(s.fase==='recoge'){rueda(M,s,dt);if(s.tf>14)return false;if(!b.orden?.ruta&&M.dist(s.p,b.p)>.9&&s.tf>1)M.ir(b.i,s.p.x,s.p.z,{v:2.6,mira:s.mira,al:()=>{s.fase='coge';s.tf=0}});if(M.dist(s.p,b.p)<.55){s.fase='coge';s.tf=0;b.orden.ruta=null}}
  else if(s.fase==='coge'||s.fase==='adios'){
   // Al suelo a por ella y bajo el brazo.
   const u=sv(s.tf/.35),v=sv((s.tf-.42)/.35),g=b.yaw,x=-.17*e*v,y=(.10+.62*v)*e,z=(.34-.26*v)*e;M.pose(b.i,{agacha:.8*u*(1-v),inclina:.62*u*(1-v),ladea:-.05*v,cara:{contenta:.7},mano:k=>k<0?{k:u,x:-.235*e*v-.10*e*(1-v),y:(.06+.62*v)*e,z:(.36-.24*v)*e,rx:1.2,rz:.4,forma:'cuenco',fuera:1.2}:null})
   s.p.lerp(v1.set(b.p.x+cos(g)*(x-.06*e)+sin(g)*z,b.p.y+y,b.p.z-sin(g)*(x-.06*e)+cos(g)*z),1-exp(-(s.tf<.35?6:26)*dt));if(s.tf>1.0&&s.fase==='coge'){if(!s.dicho){s.dicho=true;M.gesto(b.i,'risa',1.4);M.dice(b,s.n?M.elige(['¡Qué bien, gracias!','¡Luego más!']):M.elige(['Ya voy yo…','Bueno, ya la cojo yo.']),{dur:1.7})}if(s.tf>3.0)return false}}
  if(s.pat)patea(M,s,dt)
  sigue(M,s,dt)},
 acaba(M,s){if(s.pat){M.cuerpo(null);s.pat=null}s.sitio.quitar();M.quitar(s.bola);M.quitar(s.sm);s.bola=null;M.calla(s.b)}
}
// La pelota a tanto por delante de los pies, rodando por el suelo.
function lleva(M,s,dt,x,z,k=0){const g=s.gb,b=s.b,X=s.p.x,Z=s.p.z;v1.set(b.p.x+cos(g)*x+sin(g)*z,0,b.p.z-sin(g)*x+cos(g)*z);v1.y=M.suelo(v1.x,v1.z)+R;if(!s.lleva||!k)s.p.copy(v1);else s.p.lerp(v1,1-exp(-k*dt));if(s.lleva)s.v.set((s.p.x-X)/max(dt,.004),0,(s.p.z-Z)/max(dt,.004));s.lleva=true}
// Diez pases seguidos: fiesta corta y se la queda bajo el brazo.
function record(M,s){M.gesto('yo','viva');M.gesto(s.b.i,'viva',2.4);M.sonar('palote');M.luego(.2,()=>M.corro(s.b.p,9,'idle',2.2,[s.b.i]));M.premio(1);M.luego(1.2,()=>M.K.avisa('Un sobre de cromos para el cuaderno',2.6))}
function adios(M,s){s.fase='coge';s.tf=0;return true}
function golpe(M,s,f=1){M.sonar('chut',{x:s.p.x,z:s.p.z,fuerza:f,tono:1+.03*min(8,s.n)});s.k=1;M.motas({x:s.p.x,y:s.p.y-R,z:s.p.z},{n:8,color:'#d9c39a',vel:.8,sube:.5,dur:.45,tam:.03})}
// Rasa y botando hacia alguien, para que le llegue mansa a los pies.
function lanza(M,s,m,alto){const dx=m.x-s.p.x,dz=m.z-s.p.z,d=max(.5,hypot(dx,dz)),v=min(8.4,sqrt(2*1.15*max(.4,d-1.0))+.35);s.v.set(dx/d*v,1.5+1.7*alto,dz/d*v)}
// Tu patada: un par de pasitos para ponerse detrás, y va derecha a quien la espera.
function chuta(M,s){const {K}=M;s.pat={t:0,x:K.p.x,z:K.p.z,al:s.v.length()>.7};s.solo=0;K.frenar()}
function patea(M,s,dt){
 const {K}=M,o=s.pat,b=s.b;o.t+=dt;K.frenar();if(!o.dada){
  const g=atan2(b.p.x-s.p.x,b.p.z-s.p.z),u=sv(o.t/.17);s.v.multiplyScalar(exp(-14*dt));s.p.y+=(M.suelo(s.p.x,s.p.z)+R-s.p.y)*(1-exp(-14*dt))
  const X=s.p.x-sin(g)*.40+cos(g)*.085,Z=s.p.z-cos(g)*.40-sin(g)*.085;K.p.x=o.x+(X-o.x)*u;K.p.z=o.z+(Z-o.z)*u;K.rumbo+=M.vuelta(g-K.rumbo)*(1-exp(-18*dt));if(o.t<.17)K.anda(min(2,hypot(X-o.x,Z-o.z)/.17),dt)
  if(o.t>=CONTACTO){o.dada=true;golpe(M,s,1.1);M.golpe(.03);const d=M.dist(s.p,b.p),l=(random()-.5)*(o.al?1.1:.5),T0=min(1.25,.46+.052*d);s.como=random()<.45?'pecho':'pie'
   const mx=b.p.x+cos(g)*l,mz2=b.p.z-sin(g)*l,h=(s.como==='pecho'?.92:.26)*s.e,y0=M.suelo(b.p.x,b.p.z);s.v.set((mx-s.p.x)/T0,(y0+h-s.p.y+.5*G*T0*T0)/T0,(mz2-s.p.z)/T0);s.fase='pase';s.tf=0;s.llega=T0-.03
   // Quien la espera se mueve a donde va a caer, sin dejar de mirarla.
   const a=g+PI;Object.assign(b.orden,{fijo:true,rumbo:a});if(abs(l)>.16){const x=mx,z=mz2;M.anima(max(.12,T0-.16),(v,d2)=>{b.p.x+=(x-b.p.x)*(1-exp(-7*d2));b.p.z+=(z-b.p.z)*(1-exp(-7*d2));b.p.y=M.suelo(b.p.x,b.p.z)})}
   if(o.al&&s.n)M.luego(T0+.5,()=>M.gesto('yo','puno',1.1))}}
 M.cuerpo(patada(o.t,1,o.al?1.15:1));if(o.t>PATADA){M.cuerpo(null);s.pat=null}}
// La pelota: bota, rueda, rebota en lo que encuentra y se va con quien le da sin querer.
function rueda(M,s,dt){
 const {K}=M,p=s.p,v=s.v,n=max(1,Math.ceil(dt*120)),h=dt/n
 for(let i=0;i<n;i++){
  v.y-=G*h;p.addScaledVector(v,h);const y=M.suelo(p.x,p.z)+R
  if(p.y<y){p.y=y;if(v.y<-.55){const f=min(1.2,-v.y*.22);if(f>.12)M.sonar('chutito',{x:p.x,z:p.z,fuerza:f,tono:.86});s.k=max(s.k,min(.6,-v.y*.12));v.y*=-.60;v.x*=.86;v.z*=.86}else v.y=0}
  if(p.y<y+.02){const l=hypot(v.x,v.z),r=l?max(0,l-1.15*h)/l:0;v.x*=r;v.z*=r}
  v1.set(p.x,0,p.z);if(M.choca(v1,p.y-R*.6,R)){const nx=v1.x-p.x,nz=v1.z-p.z,l=hypot(nx,nz)||1,c=(v.x*nx+v.z*nz)/l;p.x=v1.x;p.z=v1.z;if(c<0){v.x-=1.55*c*nx/l;v.z-=1.55*c*nz/l;if(c<-.8)M.sonar('chutito',{x:p.x,z:p.z,fuerza:min(1.2,-c*.25),tono:1.1})}}}
 // Regatear: si le das andando, sale por delante de los pies.
 s.toco-=dt;if(!s.pat&&!K.ocupada&&(s.fase==='viene'||s.fase==='libre')){const dx=p.x-K.p.x,dz=p.z-K.p.z,d=hypot(dx,dz),vj=K.motion.speed;if(d<.34&&p.y-K.p.y<.6&&s.toco<0){s.toco=.22;const g=vj>.3?K.rumbo+M.vuelta(atan2(dx,dz)-K.rumbo)*.35:atan2(dx,dz),q=max(.7,vj*1.28+.35);v.set(sin(g)*q,vj>3?.9:.35,cos(g)*q);s.k=.4;s.solo=min(s.solo,6);M.sonar('chutito',{x:p.x,z:p.z,fuerza:.35+.12*vj})}}}
function sigue(M,s,dt){
 const p=s.p,m=s.bola,v=s.v,l=hypot(v.x,v.z);s.k*=exp(-9*dt);const a=s.k*.20;m.position.copy(p);m.position.y-=a*R*.6;m.scale.set(1+a*.55,1-a,1+a*.55)
 if(l>.05){eje.set(v.z/l,0,-v.x/l);m.quaternion.premultiply(q1.setFromAxisAngle(eje,l*dt/R))}
 const y=M.suelo(p.x,p.z),h=max(0,p.y-R-y);s.sm.position.set(p.x,y+.012,p.z);const q=2*R*.95*(1+h*.5)*max(.05,1-h/4);s.sm.scale.set(q,1,q)
 s.mira.x=p.x;s.mira.y=p.y;s.mira.z=p.z;s.sitio.x=p.x;s.sitio.z=p.z;s.donde={x:s.b.p.x,z:s.b.p.z};s.interes=s.b.p}
