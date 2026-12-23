// Un flotador de pato se escapa rodando con el viento y va dando brincos con la cabeza.
// Hay que correr y tirarse a por él. Quien lo coge se lo pone, claro; luego se devuelve.
import * as T from 'three'
import {crearManos,sv} from './manos.js'
import {sombraBlanda} from '../bichos/util.js'
import {brisa} from '../../brisa.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,TAU=2*PI,mez=(a,b,f)=>a+(b-a)*f
const R=.232,r=.086,RHO=R+r,v1=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
// Tumbado: el agujero mira arriba y la cabeza queda delante (+z).
export function pato(M){return M.prop('Flotador de pato',({sumar})=>{
 const a='#ffcf33',b='#ffdf6b',n='#f2832c';sumar(new T.TorusGeometry(R,r,18,40).rotateX(PI/2),a)
 sumar(new T.TorusGeometry(R,r*.985,18,6,.5).rotateZ(PI/2-.25).rotateX(PI/2),b,0,.003,.001)
 for(const s of [-1,1]){sumar(new T.SphereGeometry(.10,16,12).scale(.42,.72,1.05).rotateX(-.35).rotateZ(-s*.35),b,s*(R+.045),.050,.02);for(let i=0;i<3;i++)sumar(new T.CapsuleGeometry(.010,.05,4,8).rotateX(PI/2-.5),'#f4b62a',s*(R+.088),.050+.022*i-.02,-.02-.018*i)}
 // cuello y cabeza, echados hacia delante
 sumar(new T.CapsuleGeometry(.052,.09,8,18).rotateX(.42),a,0,.115,R+.050);sumar(new T.SphereGeometry(.083,22,18),a,0,.212,R+.100)
 sumar(new T.SphereGeometry(.036,14,10).scale(1.15,.36,1.25),n,0,.200,R+.190);sumar(new T.SphereGeometry(.030,14,10).scale(1.1,.30,1.1),'#d96a1c',0,.186,R+.180)
 for(const s of [-1,1]){sumar(new T.SphereGeometry(.0205,14,12),'#ffffff',s*.044,.238,R+.158);sumar(new T.SphereGeometry(.0125,12,10),'#20222b',s*.049,.240,R+.1725);sumar(new T.SphereGeometry(.0042,8,6),'#ffffff',s*.047,.246,R+.183)}
 for(let i=-1;i<2;i++)sumar(new T.CapsuleGeometry(.007,.030,3,8).rotateX(-.5).rotateZ(-i*.5),'#f4b62a',i*.016,.298,R+.092)
 for(const s of [-1,1])sumar(new T.CapsuleGeometry(.026,.03,4,10).rotateX(PI/2+.5).scale(.8,.7,1),b,s*.02,.045,-R-.095)
 sumar(new T.CylinderGeometry(.012,.014,.022,10).rotateZ(PI/2),'#ffffff',-R-.01,.085,-.10)},M.lustre)}
const chirria=(M,p,tono=1,fuerza=1)=>M.sonar('patito',{x:p.x,z:p.z,tono,fuerza})
export default {
 id:'flotador',nombre:'El pato fugitivo',pista:'Cuando sopla el viento',peso:1.5,cada:190,lejos:60,hora:'dia',
 icono(d){d.ovalo(31,45,25,12,'#ffcf33').ovalo(31,42,13,5,'#fffaf0').ovalo(42,20,12,11.5,'#ffcf33');d.forma('M36 30Q40 27 49 29L49 38Q42 41 35 38Z','#ffcf33').forma('M52 18Q62 17 61 22Q58 26 51 24Z','#f2832c').punto(45,17,2.2);d.linea('M4 26L15 26M2 33L11 33',{g:2.4})},
 donde:M=>{const L=M.K.gente.filter(b=>!b.wet&&M.libre(b.i)&&[0,4,7,9,13,22].includes(b.i)).sort((a,b)=>M.dist(a.p)-M.dist(b.p));return L[0]&&{x:L[0].p.x,z:L[0].p.z}},
 busca(M,{gente}){
  const {K}=M;if(K.bajoTecho(K.p.x,K.p.z))return null
  for(const [b,d] of gente({de:6,a:17,vale:b=>[0,4,7,9,13,22].includes(b.i)})){
   if(K.bajoTecho(b.p.x,b.p.z)||!M.enPantalla(b.p.x,b.p.z,.4)||!M.seVe(b.p.x,b.p.z,.4,.34)||abs(b.p.y-K.p.y)>.4)continue
   // Tiene que poder pasar por aquí y seguir un buen trecho.
   const g=atan2(K.p.x-b.p.x,K.p.z-b.p.z)+(random()<.5?.16:-.16);let n=0;for(let q=1;q<d+7;q+=.8){v1.set(b.p.x+sin(g)*q,0,b.p.z+cos(g)*q);if(M.choca(v1,M.suelo(v1.x,v1.z)+.2,.32)||K.bajoTecho(v1.x,v1.z))break;n=q}
   if(n>d+3)return {gente:[b.i],g,donde:{x:b.p.x,z:b.p.z}}}
  return null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]];s.e=b.eyes/1.105;s.H=crearManos(M);s.o=pato(M);K.scene.add(s.o);s.sm=sombraBlanda(.24);K.scene.add(s.sm)
  Object.assign(s,{p:new T.Vector3(b.p.x+sin(s.g)*.5,0,b.p.z+cos(s.g)*.5),y:0,vy:0,v:.6,giro:2.2,lad:0,viento:s.g,fase:'rueda',tf:0,piensa:0,persigue:0,falla:0,muelle:new M.Bote(0,9,.24),muellz:new M.Bote(0,9,.24),v0:0,g0:K.rumbo});s.interes=s.p
  M.mandar(b.i,{ruta:null,mira:s.p,espera:true,manosLibres:true});M.gesto(b.i,'susto',.9);M.dice(b,'¡¡Mi patooo!!',{dur:1.7});chirria(M,s.p,1.1)
  s.caza=M.sitio({x:0,z:-999,r:2.2,prio:-3,altura:.8,texto:'¡A por él!',icono:'flotador',permite:()=>s.fase==='rueda'&&!s.H.ocupadas&&M.dist(s.p)<2.2,usa:()=>tirate(M,s)})
  s.dale=M.sitio({x:0,z:-999,r:2.4,prio:-3,altura:1.6,texto:'Devolver el pato',icono:'flotador',permite:()=>s.fase==='puesto'&&!s.H.ocupadas,usa:()=>devuelve(M,s)})},
 tick(dt,M,s){
  const {K}=M,b=s.b;s.tf+=dt;s.H.tick(dt);if(s.fase==='rueda')rueda(M,s,dt);else if(s.fase==='puesto')lleva(M,s,dt)
  s.caza.x=s.p.x;s.caza.z=s.p.z;s.dale.x=b.p.x;s.dale.z=b.p.z
  if(s.fase==='rueda'){// su dueño, detrás
   if((s.persigue-=dt)<0){s.persigue=.45;const d=M.dist(b.p,s.p);if(d>1.4)M.mandar(b.i,{ruta:[[s.p.x-sin(s.g)*.9,s.p.z-cos(s.g)*.9]],v:s.t<1?.1:min(3.1,s.v*1.02),mira:s.p,espera:true,manosLibres:true})
    if(random()<.10)M.dice(b,M.elige(['¡Para, para!','¡Que se va!','¡Cogedlo!','¡Pato! ¡Aquí!']),{dur:1.4})}
   // Si nadie lo para, se acaba tumbando y lo recoge quien lo perdió.
   if(s.t>42){s.v*=exp(-1.2*dt);if(s.v<.35){s.fase='tumbado';s.tf=0}}}
  else if(s.fase==='tumbado'){const k=sv(s.tf/.5);pone(s,s.p.x,M.suelo(s.p.x,s.p.z)+mez(RHO,r,k),s.p.z,s.g,s.giro,PI/2*k);if(s.tf>.8&&!s.va){s.va=true;chirria(M,s.p,.8);M.ir(b.i,s.p.x-sin(s.g)*.7,s.p.z-cos(s.g)*.7,{v:2.4,mira:s.p,espera:true,manosLibres:true,al:()=>{M.dice(b,'Ay, qué susto me has dado.',{dur:2});s.fase='adios';s.tf=0;ceñir(M,s,b)}})}return s.tf<14}
  else if(s.fase==='puesto'){s.interes=b.p;b.orden.mira=undefined;if(M.dist(b.p)>4&&(s.persigue-=dt)<0){s.persigue=.7;const g=atan2(b.p.x-K.p.x,b.p.z-K.p.z);M.ir(b.i,K.p.x+sin(g)*2.2,K.p.z+cos(g)*2.2,{v:2.6,espera:true,manosLibres:true})}
   if(s.tf>7&&!s.pide){s.pide=true;M.dice(b,M.elige(['Te queda bien. ¿Me lo das?','Ejem. Mi pato.']),{dur:2})}}
  else if(s.fase==='adios')return s.tf<4.6
  const y=M.suelo(s.p.x,s.p.z);if(s.fase==='rueda'||s.fase==='tumbado'){s.sm.visible=true;s.sm.position.set(s.p.x,y+.013,s.p.z);const q=.46*(1+s.y*.8);s.sm.scale.set(q,1,q)}else s.sm.visible=false},
 acaba(M,s){s.H.limpia();s.caza.quitar();s.dale.quitar();M.quitar(s.sm);if(s.suyo)M.seLoLleva(s.b,s.o);else M.quitar(s.o);if(s.puesto)M.cuerpo(null);M.calla(s.b)}
}
// Rodando: `giro` es dónde va la cabeza; `tumba` 0 de canto, PI/2 tumbado.
function pone(s,x,y,z,g,giro,tumba){s.o.position.set(x,y,z);q1.setFromAxisAngle(Y,g);s.o.quaternion.copy(q1).multiply(q2.setFromAxisAngle(Z,PI/2-tumba)).multiply(q2.setFromAxisAngle(Y,giro))}
function rueda(M,s,dt){
 const {K}=M,p=s.p,t=s.t,racha=max(0,(brisa(t,p.x,p.z)-.42)*2.2),cansa=t<16?1:max(.35,1-(t-16)*.03);s.v+=((1.25+2.7*racha)*cansa*sv(t/1.1)-s.v)*(1-exp(-1.6*dt))
 // Busca por dónde seguir: recto si se puede.
 if((s.piensa-=dt)<0){s.piensa=.09;let q=null;const base=M.vuelta(s.viento-s.g);for(const o of [0,.3,-.3,.6,-.6,1,-1,1.5,-1.5,2.2,-2.2,PI]){const a=s.g+lim(base,.5)*.6+o;let ok=true;for(const l of [.45,.9,1.5,2.2]){v1.set(p.x+sin(a)*l,0,p.z+cos(a)*l);const y=M.suelo(p.x+sin(a)*l,p.z+cos(a)*l);if(M.choca(v1,y+.15,.26)||abs(y-M.suelo(p.x,p.z))>.26||K.bajoTecho(v1.x,v1.z)){ok=false;break}}if(ok){q=a;break}}s.meta=q??s.g+PI}
 const gi=M.vuelta(s.meta-s.g);s.g+=lim(gi,3.4*dt*(1+s.v*.4));s.lad=mez(s.lad,lim(gi*.5,.42),1-exp(-6*dt))
 v1.set(p.x+sin(s.g)*s.v*dt,0,p.z+cos(s.g)*s.v*dt);if(M.choca(v1,M.suelo(p.x,p.z)+.2,.22)){s.g+=PI*.7*(random()<.5?1:-1);s.meta=s.g;s.v*=.5;s.vy=max(s.vy,1.5);chirria(M,p,1.25);M.sonar('goma',{x:p.x,z:p.z})}else{p.x=v1.x;p.z=v1.z}
 const a0=s.giro;s.giro=(s.giro+s.v*dt/RHO)%TAU;
 // La cabeza del pato da contra el suelo una vez por vuelta: brinco y chirrido.
 const abajo=PI*1.5;if(a0<abajo&&s.giro>=abajo||s.giro<a0&&s.giro>=abajo){if(s.y<.05){s.vy=1.15+.34*s.v;chirria(M,p,.95+.12*random()+.04*s.v,.75);M.motas({x:p.x,y:M.suelo(p.x,p.z)+.02,z:p.z},{n:5,color:'#d9c39a',vel:.6,sube:.5,dur:.4,tam:.026})}}
 s.vy-=8.4*dt;s.y+=s.vy*dt;if(s.y<0){s.y=0;if(s.vy<-1.4)M.sonar('goma',{x:p.x,z:p.z,tono:.8,fuerza:.5});s.vy=s.vy<-1?-s.vy*.28:0}
 pone(s,p.x,M.suelo(p.x,p.z)+RHO+s.y,p.z,s.g+PI/2,s.giro,s.lad+.10*sin(t*5.1))}
const lim=(v,m)=>max(-m,min(m,v))
// Un salto a por él: si se está cerca, entra; si no, abrazo al aire.
function tirate(M,s){
 const {K}=M,d0=M.dist(s.p),llega=d0<1.75-.16*max(0,s.v-2.5);let coge=false,y0=0;K.frenar();const pasa=(t,dt)=>{};let ta=0
 s.H.haz(llega?.62:.95,t=>{
  const dt=t-ta;ta=t;const g=atan2(s.p.x-K.p.x,s.p.z-K.p.z),d=M.dist(s.p);if(t<.26&&(llega?d>.44:d>.1)){const v=llega?max(3.2,(d-.42)/max(.03,.24-t)):3.4;v1.set(K.p.x+sin(g)*min(d,v*dt),0,K.p.z+cos(g)*min(d,v*dt));M.choca(v1,K.p.y+.05,.24);K.p.x=v1.x;K.p.z=v1.z;K.p.y=M.suelo(K.p.x,K.p.z);K.rumbo+=M.vuelta(g-K.rumbo)*(1-exp(-20*dt));K.anda(3.6,dt)}
  if(llega&&!coge&&(t>.22||d<.5)){coge=true;s.fase='manos';s.tf=0;M.sonar('goma',{tono:.9});chirria(M,s.p,1.3);M.golpe(.03);s.sm.visible=false}
  if(!llega&&t>.24&&!s.fallo){s.fallo=true;s.v+=1.3;s.vy=1.6;chirria(M,s.p,1.2);M.sonar('zas',{fuerza:.7});M.dice('yo',M.elige(['¡Uy!','¡Casi!','¡Se escurre!']),{dur:1})}
  if(coge)centro(M,s,.62,.42,.9,0)
  const c=sv(t/.16)*(llega?1:1-sv((t-.55)/.35)),z=llega?1:sv((t-.22)/.1)
  return {agacha:.34*c*(llega?1-.6*sv((t-.34)/.2):1),inclina:(.34+.16*(llega?0:z))*c,cara:llega?{contenta:.9*z,aprieta:.6*(1-sv((t-.3)/.2)),ceja:.4}:{cierra:.8*z,aprieta:.9*z},mano:q=>({k:c,x:q*(llega?.27:mez(.30,.07,z)),y:.60,z:llega?.38:.40,rx:-.2,ry:-q*.5*(llega?0:z),forma:'abierta',fuera:1})}},{al(){if(llega)enfunda(M,s);else{s.fallo=false;s.falla++;M.gesto('yo','resopla',1.1);if(s.falla===2)M.dice(s.b,'¡Más cerca, más cerca!',{dur:1.6})}}})}
// El flotador delante de quien juega: alto, delante, vuelco y ladeo.
function centro(M,s,y,z,vuelca,lad){const K=M.K,g=K.rumbo;s.o.position.set(K.p.x+sin(g)*z,K.p.y+y,K.p.z+cos(g)*z);q1.setFromAxisAngle(Y,g);s.o.quaternion.copy(q1).multiply(q2.setFromAxisAngle(X,vuelca)).multiply(q2.setFromAxisAngle(Z,lad))}
function enfunda(M,s){// por la cabeza y hasta la cintura
 let ya=false;s.H.haz(1.0,t=>{const u=sv(t/.38),w=sv((t-.44)/.24),y=mez(mez(.62,1.52,u),.50,w),z=mez(.42,0,u);centro(M,s,y,z,.9*(1-u),0);if(w>.95&&!ya){ya=true;s.fase='puesto';s.tf=0;s.puesto=true;s.muelle.v=4;chirria(M,M.p,1.05);M.sonar('goma',{tono:.75})}
  return {agacha:.05-.10*u*(1-w)+.10*w*(1-sv((t-.70)/.2)),nuca:-.12*u*(1-w),cara:{contenta:1.2,ceja:.5,risa:.6*sv((t-.6)/.15)},mano:q=>({k:1,x:q*.315,y:min(1.14,y-.02),z:z+.03,rx:mez(-.3,-1.9,u*(1-w)),forma:'abierta',fuera:1,alza:mez(-.4,.3,u*(1-w))})}},{al:()=>M.gesto('yo','posa',1.3)})}
function lleva(M,s,dt){
 const {K}=M,v=K.motion.speed,a=lim((v-s.v0)/max(.001,dt),14),w=lim(M.vuelta(K.rumbo-s.g0)/max(.001,dt),9);s.v0=v;s.g0=K.rumbo;s.muelle.v-=a*dt*2.2;s.muellz.v+=w*dt*.9;s.muelle.va(0,dt);s.muellz.va(0,dt)
 s.paso=(s.paso||0)+(K.motion.walked||0)*4.9;const n=s.paso/PI|0;if(n!==s.np&&v>.4){s.np=n;if(n%2)chirria(M,K.p,1+.05*(n%4),.34)}
 centro(M,s,.505+.022*abs(sin(s.paso))*min(1,v),.012,-.06+s.muelle.x*.12,s.muellz.x*.12+.05*sin(s.paso)*min(1,v))
 if(!s.H.ocupadas){const y=.012*sin(s.paso*2);M.cuerpo({cara:{contenta:.8},mano:q=>({k:.9,x:q*.325,y:.60+y,z:.05,rx:-.1,rz:q*.35,forma:'reposo',fuera:1})})}}
// De una cintura a otra.
function ceñir(M,s,b){const g=b.actor.root;s.suyo=true;M.K.scene.attach(s.o);g.add(s.o);s.o.position.set(0,.50*s.e,.01);s.o.quaternion.setFromAxisAngle(X,-.05);s.o.scale.setScalar(mez(1,s.e,.6))}
function devuelve(M,s){
 const {K}=M,b=s.b,e=s.e;s.fase='da';let ya=false;Object.assign(b.orden,{ruta:null,mira:K.p,rumbo:undefined,fijo:false});M.dice(b,'¡Gracias! ¡Trae, trae!',{dur:1.4});const g0=atan2(b.p.x-K.p.x,b.p.z-K.p.z),D=.62
 const x0=b.p.x,z0=b.p.z,x1=K.p.x+sin(g0)*D,z1=K.p.z+cos(g0)*D
 s.H.haz(1.55,(t)=>{const u=sv(t/.34),v=sv((t-.40)/.30),w=sv((t-.78)/.28),g=K.rumbo,alto=1.42*mez(1,e,.6),y=mez(mez(.505,1.50,u),mez(alto+.12,.50*e,w),v),z=mez(0,D,v);K.rumbo+=M.vuelta(g0-g)*.2;b.p.x=mez(x0,x1,sv(t/.35));b.p.z=mez(z0,z1,sv(t/.35))
  if(!ya)centro(M,s,y,z,.20*sin(PI*v),0);M.pose(b.i,{cara:{contenta:1.2,ceja:.6,risa:.6},nuca:-.12*(1-w),mano:q=>({k:sv(t/.3),x:q*mez(.13,.34,w)*e,y:mez(1.16,.62,w)*e,z:mez(.10,.05,w)*e,rx:mez(-2.8,-.1,w),forma:'abierta',fuera:1,alza:mez(.3,-.4,w)})})
  if(w>.97&&!ya){ya=true;s.puesto=false;ceñir(M,s,b);chirria(M,b.p,1.15);M.sonar('goma')}
  const k=1-sv((t-1.10)/.3);return {agacha:-.06*u*(1-v),inclina:.20*v*k,cara:{contenta:1,ceja:.3},mano:q=>({k,x:q*.315,y:min(1.12,y),z:min(.50,z*.86+.03),rx:mez(-1.9,-.6,v),forma:'abierta',fuera:1,alza:.2})}},
 {al(){s.fase='adios';s.tf=0;s.vive();M.pose(b.i,null);M.gesto(b.i,'botes',2.2);M.gesto('yo','palmas',1.8);for(let i=0;i<4;i++)M.luego(.15+i*.42,()=>{if(M.ratos.va===s)chirria(M,b.p,1+.06*i,.7)});M.dice(b,M.elige(['Es que se cree que sabe volar.','La próxima lo ato a un árbol.','¡Pato malo! Pato bueno.']),{dur:2.4})}})}
