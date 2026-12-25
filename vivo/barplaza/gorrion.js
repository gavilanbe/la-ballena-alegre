// El gorrión de la casa: vive en el alero, desayuna de las migas de la terraza y, si alguien pide un bikini, entra
// andando por la barra a cobrar su parte. No paga nunca.
import * as T from 'three'
import {gorrion} from '../bichos/especies.js'
import {sombraBlanda} from '../bichos/util.js'
import {LISO} from '../../barplaza-obra.js'
import {barra,mesas,sillas} from '../../barplaza-planta.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,atan2,hypot,random,exp}=Math,suave=u=>(u=max(0,min(1,u)))*u*(3-2*u),entre=(a,b)=>a+(b-a)*random(),vuelta=a=>atan2(sin(a),cos(a))
const MESA=.854,ALERO=[[-10.35,3.02,-1.9],[-10.35,3.02,1.2],[-10.35,3.02,4.2]],A=barra.alto
export function crearGorrion(X){
 const {K,M,guion,cosas}=X,I=cosas.I,ave=gorrion(),r=new T.Group(),sombra=sombraBlanda(.055),p=new T.Vector3(),de=new T.Vector3(),s={t:0,v:0,vuela:0,paso:0,mira:0,pica:0,alza:0,fase:0,bate:1,cola:0,parpa:0}
 r.name='El gorrión del bar';r.add(ave.carne.malla);r.scale.setScalar(1.22);r.visible=sombra.visible=false;I.add(r,sombra)
 const miga=cosas.pieza('Miga del gorrión',o=>o.de(LISO).caja('#e6bd74',0,0,0,.012,.008,.010,.003,.4),{padre:r});miga.visible=false
 const S={g:0,inc:0,mira:0,otra:0,pica:0,puesto:false,suelo:null,ladron:false,fia:-1,harto:-1},son=(id,o)=>X.suena(id,p.toArray(),o)
 const pon=q=>{p.set(...q);S.puesto=true;r.visible=true}
 const rumbo=(q)=>atan2(q[0]-p.x,q[2]-p.z)
 // De un sitio a otro por el aire: se encoge, sale a golpe de ala y frena con todo al llegar.
 function* vuela(q,dur,{arco=.22,pasa}={}){
  son('aleteo',{tono:1.5,fuerza:.7});S.suelo=null;de.copy(p);let t=0;yield dt=>{t+=dt;const k=min(1,t/dur),f=k<.5?2*k*k*(1.15-.3*k):1-(1-k)**2*1.8,w=max(0,min(1,f)),x0=p.x,z0=p.z,y0=p.y;p.set(de.x+(q[0]-de.x)*w,de.y+(q[1]-de.y)*w+arco*4*w*(1-w),de.z+(q[2]-de.z)*w);if(hypot(p.x-x0,p.z-z0)>.002)S.g+=vuelta(atan2(p.x-x0,p.z-z0)-S.g)*(1-exp(-14*dt));s.vuela=min(suave(t/.10),pasa?1:suave((dur-t)/.13));s.fase+=dt*2*PI*12.5;s.bate=1;S.inc=-.55*suave(1-k*5)+(pasa?0:-.75*suave((k-.72)/.28));if(k>=1){S.inc=0;if(!pasa)s.vuela=0}return k>=1}
  if(!pasa)son('bar:fichita',{fuerza:.18,tono:2})}
 // A saltitos, con los dos pies a la vez, que es como andan los gorriones.
 function* salta(q,n=1){for(let i=0;i<n;i++){const k0=1/(n-i),g=rumbo(q),a=p.clone();S.g+=vuelta(g-S.g);let t=0;yield dt=>{t+=dt;const k=min(1,t/.13);p.set(a.x+(q[0]-a.x)*k0*k,a.y+(q[1]-a.y)*k0*k+.030*4*k*(1-k),a.z+(q[2]-a.z)*k0*k);return k>=1};son('bar:fichita',{fuerza:.10,tono:2.4});yield entre(.05,.16)}}
 function* pica(n=2){for(let i=0;i<n;i++){S.pica=1;yield .10;son('bar:fichita',{fuerza:.16,tono:2.2});X.motas([p.x+.07*sin(S.g),p.y+.012,p.z+.07*cos(S.g)],{n:3,color:['#e6bd74','#c98a3c'],vel:.22,sube:.35,cae:4,dur:.4,tam:.0045,suave:0,ancho:.01});S.pica=0;yield entre(.10,.24)}}
 // Quien está sentado en la terraza y no se mueve no asusta: al revés, es quien tiene las migas.
 const sentada=()=>K.activo?.terraza??-1,cerca=d=>S.fia>=0?sentada()!==S.fia:sentada()<0&&X.uv&&hypot(X.uv[0]-p.x,X.uv[1]-p.z)<d
 // Con quien juega a dos pasos, o con el bar lleno de risas, al alero.
 function* espera(t,d=1.9){let u=0,susto=false;yield dt=>{u+=dt;susto=cerca(d);return susto||u>t};return susto}
 function* vida(){
  const a=elige(ALERO);pon([a[0],a[1],a[2]]);miga.visible=false;S.g=-PI/2;
  for(;;){let e=0;const largo=entre(3,8);yield dt=>(e+=dt)>(sentada()>=0?2.4:largo)
   if(sentada()>=0&&sentada()!==S.harto){yield* confianza(sentada());continue}if(sentada()<0)S.harto=-1
   const L=[mesas.terraza[0],mesas.terraza[2]].filter(m=>!X.uv||hypot(X.uv[0]-m[0],X.uv[1]-m[1])>2.4);if(!L.length)continue
   const m=elige(L),q=[m[0]+entre(.05,.25),MESA,m[1]+entre(.05,.22)];yield* vuela(q,hypot(q[0]-p.x,q[2]-p.z)/4.2+.35);S.suelo=MESA;let susto=false
   for(let i=0;i<4&&!susto;i++){susto=yield* espera(entre(.3,.9));if(susto)break;yield* pica(1+random()*3|0);susto=yield* espera(.2);if(!susto)yield* salta([m[0]+entre(-.24,.26),MESA,m[1]+entre(-.24,.26)],2+random()*2|0)}
   if(!susto){miga.visible=true;son('cotorra',{tono:2,fuerza:.3});yield .3}const b=elige(ALERO);yield* vuela([b[0],b[1],b[2]],hypot(b[0]-p.x,b[2]-p.z)/4.4+.35,{arco:.5});S.g=-PI/2;miga.visible=false}}
 // A tu mesa: aterriza lejos, ladea la cabeza, se acerca a saltitos y acaba picando al lado de tu mano.
 function* confianza(i){
  S.fia=i;const m=mesas.terraza[i],[su,sv]=sillas[K.activo.silla],d=hypot(su-m[0],sv-m[1]),x=(su-m[0])/d,z=(sv-m[1])/d,en=(k,l=0)=>[m[0]+x*k-z*l,MESA,m[1]+z*k+x*l],ve=()=>{S.g=atan2(x,z)};let huye=false
  // Llega por fuera, por debajo del toldo, para que se le vea venir.
  pon([-14.1,2.05,m[1]-1.9]);
  yield* vuela(en(-.27,.10),hypot(m[0]-p.x,m[1]-p.z)/4.2+.35);S.suelo=MESA;ve();
  for(const [k,l,n,t] of [[-.12,-.10,1,1.2],[.02,-.13,2,.8],[.15,-.11,2,.9]]){huye=yield* espera(t*entre(.8,1.3));if(huye)break;yield* salta(en(k,l),n);ve()}
  if(!huye){yield* pica(3);ve();huye=yield* espera(.7);if(!huye){son('cotorra',{tono:2.1,fuerza:.4});s.cola=.6;huye=yield* espera(.8)}if(!huye){yield* salta(en(.21,.02),2);yield* pica(4);miga.visible=true;ve();huye=yield* espera(1.1)}}
  S.fia=-1;S.harto=huye?-1:i;const b=elige(ALERO);yield* vuela([b[0],b[1],b[2]],hypot(b[0]-p.x,b[2]-p.z)/4.4+.35,{arco:.5});S.g=-PI/2;miga.visible=false;yield huye?1:entre(5,9);S.harto=-1}
 // El golpe de la mañana: entra, se planta al lado del plato, mira a quien come, mira el plato, y se cobra.
 function* roba(q){
  S.ladron=true;const pl=[q[0]-.03,A,q[2]+.44];pon([-10.2,2.55,3.1]);miga.visible=false;S.g=PI/2;yield* vuela([-8.4,2.02,2.5],.42,{arco:0,pasa:true});yield* vuela(pl,.95,{arco:.05});S.suelo=A;X.distrae=()=>[p.x,p.y+.05,p.z];S.mira=0;S.g=-PI/2-.5
  yield .45;son('cotorra',{tono:2.1,fuerza:.4});S.g=-PI/2;yield .55;yield* salta([q[0]-.02,A,q[2]+.26],2);S.g=PI-.1;yield .30;S.g=-PI/2+.2;yield .35;yield* salta([q[0]-.01,A+.012,q[2]+.115],1);S.g=PI;yield* pica(2);miga.visible=true;X.robado=X.t;son('bar:muerde',{fuerza:.25,tono:1.9});X.motas([q[0],A+.04,q[2]+.05],{n:9,color:['#e0a24a','#fff0c8'],vel:.4,sube:.5,cae:4,dur:.5,tam:.006,suave:0,ancho:.02});S.g=-PI/2;yield .28
  elige([X.gente.conchi,X.gente.ramon]).di(elige(['¡Eh! ¡Que ese no paga nunca!','És de la casa. Déjalo.','Otro con la cuenta pendiente.','¡Ya va por el tercero de hoy!']),{dur:1.9,ya:true});yield* vuela([-8.6,2.15,1.9],.80,{arco:.12,pasa:true});X.distrae=null;yield* vuela([-10.35,3.02,1.2],.5,{arco:.2});S.g=-PI/2;miga.visible=false;S.ladron=false}
 // A quien se marea le dan vueltas los pajaritos. Aquí solo hay uno, así que da las vueltas él.
 function* corona(sigue){
  S.ladron=true;miga.visible=false;const c=new T.Vector3(),centro=()=>I.worldToLocal(K.player.head.getWorldPosition(c)),R=.43;let a=-1.9,t=0;centro();pon([-6.2,2.35,c.z+1.6]);yield* vuela([c.x+R*sin(a),c.y+.20,c.z+R*cos(a)],.42,{arco:0,pasa:true})
  yield dt=>{t+=dt;a+=5.6*dt;centro();p.set(c.x+R*sin(a),c.y+.19+.045*sin(a*1.7),c.z+R*cos(a));S.g=a+PI/2;S.inc=-.12;s.vuela=1;s.bate=1;s.fase+=dt*2*PI*11;if((S.pio=(S.pio||0)-dt)<0){S.pio=.42;son('cotorra',{tono:2+.3*random(),fuerza:.28})}return !sigue()}
  const b=elige(ALERO);yield* vuela([-8.6,2.15,1.9],.7,{arco:.1,pasa:true});yield* vuela([b[0],b[1],b[2]],.5,{arco:.2});S.g=-PI/2;S.ladron=false;yield* vida()}
 function* turno(){yield* vida()}
 function* cobra(q){yield* roba(q);yield* vida()}
 function tick(dt){
  if(!X.abierto){r.visible=sombra.visible=false;return}
  if(!guion.hay('gorrion'))guion.lanza(turno(),'gorrion')
  mira(dt);s.t+=dt;if((S.otra-=dt)<0){S.otra=entre(.25,.95);S.mira=entre(-1,1)*(s.vuela>.2?.2:1);if(random()<.18)s.cola=.5;if(random()<.2)s.parpa=1}s.mira+=(S.mira-s.mira)*(1-exp(-20*dt));s.pica+=(S.pica-s.pica)*(1-exp(-34*dt));s.cola*=exp(-6*dt);s.parpa*=exp(-14*dt)
  const cam=K.camera.position,d=X.W([p.x,p.y,p.z],v).distanceTo(cam);r.visible=S.puesto&&(d<26&&K.oscuro<.5||S.ladron);if(!r.visible){sombra.visible=false;return}
  r.position.copy(p);r.rotation.set(S.inc,S.g,0,'YXZ');if(d<14)ave.pose(s,dt);miga.position.set(.052*sin(s.mira),.066-.045*s.pica,.030+.050*cos(s.mira));sombra.visible=S.suelo!=null;if(S.suelo!=null)sombra.position.set(p.x,S.suelo+.004,p.z)}
 const v=new T.Vector3()
 // Con el gorrión en la mesa, a quien juega se le van los ojos detrás.
 let mirando=0
 function mira(dt){const si=S.fia>=0&&sentada()===S.fia&&S.suelo!=null;mirando+=((si?1:0)-mirando)*(1-exp(-5*dt));if(mirando>.01&&sentada()>=0){X.W([p.x,p.y+.05,p.z],v);S.ojos=true;M.cuerpo({nuca:.25*mirando,inclina:.08*mirando,cara:{contenta:.8*mirando},vista:M.vista(v.x,v.y,v.z).map(q=>q*mirando)})}else if(S.ojos){S.ojos=false;mirando=0;M.cuerpo(null)}}
 return {tick,S,p,roba(q){guion.lanza(cobra(q),'gorrion')},corona(sigue){guion.lanza(corona(sigue),'gorrion')},limpia(){guion.corta('gorrion');S.puesto=S.ladron=false;S.fia=S.harto=-1;s.vuela=0;S.inc=0;S.suelo=null;X.distrae=null;miga.visible=r.visible=sombra.visible=false;if(S.ojos){S.ojos=false;M.cuerpo(null)}}}
}
