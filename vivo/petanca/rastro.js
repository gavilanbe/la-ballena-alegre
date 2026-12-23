// El rastro de Biel, que siempre está en algún sitio de verdad y pasa de mano en mano a la vista:
//   posado   apoyado en la esquina de la calle, cuando no hace falta
//   de       de pie, en la izquierda de quien lo presta, mientras espera
//   yo       en las manos de quien juega, empujando
//   clavado  de pie junto a quien juega, al terminar
//   caido    en el suelo, allí donde se suelta
import * as T from 'three'
import {hacerRastro,ALCANCE} from './pista.js'
const {sin,cos,min,max,abs,PI,hypot,asin,random}=Math
const mez=(a,b,f)=>a+(b-a)*f,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),vuelta=a=>Math.atan2(sin(a),cos(a))
// En el propio rastro: la punta del mango, el centro de la tabla y la línea que los une.
const PUNTA=new T.Vector3(0,.70,.14),TABLA=new T.Vector3(0,.088,ALCANCE),MANGO=PUNTA.clone().sub(TABLA),LARGO=MANGO.length();MANGO.normalize()
const CAIDA=asin(MANGO.y),ANCHA=new T.Vector3(1,0,0),PROPIA=new T.Matrix4().makeBasis(ANCHA,MANGO,new T.Vector3().crossVectors(ANCHA,MANGO)).transpose()
const S=new T.Vector3(),X=new T.Vector3(),Z=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),P=new T.Vector3(),A=new T.Vector3(),w=new T.Vector3(),m4=new T.Matrix4(),eu=new T.Euler()

// `de`: quién lo presta. `esquina`: dónde se apoya el mango, a qué altura y hacia qué rumbo queda la tabla.
// `madera(x,z)`: lo que levantan ahí los tablones de la calle. `salva(x,z)`: cuánto hay que alzarlo para pasar.
export function crearRastro(M,{de,esquina,madera,salva}){
 const {K}=M,o=hacerRastro(M),R={o,en:'',t:1,dur:1},ini={p:new T.Vector3(),q:new T.Quaternion()},meta={p:new T.Vector3(),q:new T.Quaternion()},sitio={x:0,z:-999}
 let arco=0,pies=null,replanta=null,kd=0,ky=0,cae=null,toque=5,baile=0,agarre=.33
 const quien=q=>q==='yo'?{p:K.p,g:K.rumbo,e:.86}:(b=>({p:b.p,g:b.yaw,e:b.eyes/1.105}))(M.vecino(q))
 // De los pies de alguien al mundo: [a su izquierda, delante].
 const alMundo=(q,x,z)=>[q.p.x+x*cos(q.g)+z*sin(q.g),q.p.z-x*sin(q.g)+z*cos(q.g)]
 // La tabla en el suelo de (x,z), a lo ancho de (ax,az) y con el mango hacia `s`.
 function pon(x,z,ax,az,s,alto=0,y=M.suelo(x,z)){
  S.copy(s).normalize();X.set(ax,0,az);X.addScaledVector(S,-X.dot(S)).normalize();Z.crossVectors(X,S)
  meta.q.setFromRotationMatrix(m4.makeBasis(X,S,Z).multiply(PROPIA));const a=asin(S.y)-CAIDA
  meta.p.copy(TABLA).applyQuaternion(meta.q).negate();meta.p.x+=x;meta.p.z+=z;meta.p.y+=y+.082*cos(a)+.018*abs(sin(a))+alto}
 // De pie en la mano izquierda. La tabla se queda donde pisa y se vuelve a plantar si quien lo lleva se ha girado.
 function dePie(q,dt,anda,media=0){
  const [x,z]=alMundo(q,(anda?.42:.35)*q.e,.15*q.e),g=q.g+(anda?PI/2:.62)+media
  if(!pies)pies={x,z,g};else if(anda){replanta=null;const u=1-Math.exp(-14*dt);pies.x=x;pies.z=z;pies.g+=vuelta(g-pies.g)*u}else if(!replanta&&(hypot(x-pies.x,z-pies.z)>.20||abs(vuelta(g-pies.g))>.55))replanta={t:0,a:{...pies}}
  let alto=anda?.05+.02*abs(sin(K.t*7)):0;if(replanta){const r=replanta,u=sv((r.t+=dt)/.28);pies.x=mez(r.a.x,x,u);pies.z=mez(r.a.z,z,u);pies.g=r.a.g+vuelta(g-r.a.g)*u;alto=.075*sin(PI*u);if(r.t>=.28){replanta=null;toca(.35)}}
  if(baile>0){baile=max(0,baile-dt);const u=1-baile/.62;alto+=.045*abs(sin(PI*2*u));if(baile<.31&&baile+dt>=.31||!baile)toca(.28)}
  const [hx,hz]=alMundo(q,.44*q.e,.19*q.e),y=M.suelo(pies.x,pies.z);w.set(hx-pies.x,q.p.y+(q.e<1?.70:.74*q.e)-y-.07-alto,hz-pies.z);agarre=LARGO-w.length();pon(pies.x,pies.z,cos(pies.g),-sin(pies.g),w,alto,y)}
 function toca(f){if(M.dist(o.position)<11)M.sonar('palote',{x:o.position.x,z:o.position.z,tono:.62,fuerza:f})}
 function empuja(){
  const g=K.rumbo,x=K.p.x+sin(g)*ALCANCE,z=K.p.z+cos(g)*ALCANCE,y=M.suelo(x,z),h=salva(x,z);w.set(-sin(g)*(ALCANCE-.14),K.p.y+.70-y-.088-h,-cos(g)*(ALCANCE-.14));pon(x,z,cos(g),-sin(g),w,h,y)}
 function posa(){const {x,z,alto,rumbo}=esquina,l=.90,d=sqrt0(l*l-(alto-.07)**2),bx=x+sin(rumbo)*d,bz=z+cos(rumbo)*d;w.set(-sin(rumbo)*d,alto-.07,-cos(rumbo)*d);pon(bx,bz,cos(rumbo),-sin(rumbo),w)}
 // Al soltarlo, el mango cae de lado, golpea y rebota un poco.
 function caete(dt){
  const c=cae;if(c.v!=null){c.v-=11*dt*cos(c.a);c.a+=c.v*dt;c.g+=c.dg*dt*min(1,abs(c.v));const y1=M.suelo(c.x,c.z)+c.alto;let fin=-1.2;for(let l=.12;l<=LARGO;l+=.043){const x=c.x-sin(c.g)*l,z=c.z-cos(c.g)*l;fin=max(fin,asin(max(-1,min(1,(M.suelo(x,z)+madera(x,z)+(l>.84?.021:.016)-.075-y1)/l))))}if(c.a<=fin){c.a=fin;if(c.v<-1.1){toca(min(.8,-.22*c.v));if(M.dist(o.position)<16)M.motas({x:c.x-sin(c.g)*LARGO*.9,y:M.suelo(c.x,c.z)+.04,z:c.z-cos(c.g)*LARGO*.9},{n:6,color:['#c9a676','#b98a4a'],vel:.5,sube:.35,cae:2.2,dur:.4,tam:.03,crece:1.6,alfa:.6});c.v*=-.30}else c.v=null}}
  w.set(-sin(c.g)*cos(c.a),sin(c.a),-cos(c.g)*cos(c.a));pon(c.x,c.z,cos(c.g0),-sin(c.g0),w,c.alto+c.y)
  if(c.y>0){c.vy=(c.vy||0)-9*dt;c.y=max(0,c.y+c.vy*dt)}}
 function apunta(dt){if(R.en==='yo')empuja();else if(R.en==='de'){const b=M.vecino(de);dePie(quien(de),dt,!!b.orden?.ruta&&b.speed>.3,PI)}else if(R.en==='clavado')dePie(quien('yo'),dt,K.motion.speed>.4);else if(R.en==='caido')caete(dt);else posa()}
 // La mano que lo agarra a `u` metros de la punta, vista desde los pies de quien lo lleva. `s`: -1 derecha, 1 izquierda.
 function mano(q,s,k,u,hacia,fuera,alza,hondo=.052){
  if(k<.01)return null;const c=quien(q),a=cos(c.g),b=sin(c.g),gira=v=>v.set(v.x*a-v.z*b,v.y,v.x*b+v.z*a)
  A.copy(PUNTA).addScaledVector(MANGO,-u).applyQuaternion(o.quaternion).add(o.position).sub(c.p);gira(A);gira(S.copy(MANGO).applyQuaternion(o.quaternion))
  F.set(hacia[0],hacia[1],hacia[2]);F.addScaledVector(S,-F.dot(S)).normalize();N.crossVectors(S,F).multiplyScalar(s<0?1:-1);A.addScaledVector(F,-hondo).addScaledVector(N,-.026)
  X.crossVectors(F,N);eu.setFromRotationMatrix(m4.makeBasis(X,P.copy(F).negate(),w.copy(N).negate()),q==='yo'?'YXZ':'XYZ')
  return {k,x:A.x,y:A.y,z:A.z,rx:eu.x,ry:eu.y,rz:eu.z,forma:'barra',fuera,alza}}
 return Object.defineProperties(R,Object.getOwnPropertyDescriptors({sitio,
  // Cómo lo llevan las manos de quien juega.
  mia:s=>R.en==='clavado'?s>0?mano('yo',1,ky,agarre,[-.15,-.1,1],1,-.35,.018):null:s<0?mano('yo',-1,ky,.075,[.86,-.42,-.30],.9,-.35):mano('yo',1,ky,.275,[-.86,-.42,-.30],.9,-.45),
  suya:s=>s>0?mano(de,1,kd,agarre,[-.15,-.1,1],1,-.35):null,
  get listo(){return R.t>=R.dur},get va(){return R.dur?min(1,R.t/R.dur):1},get suyas(){return kd},get mias(){return ky},
  // Pasarlo a otro sitio. `dur` 0: de golpe, para los cortes de cámara y al cargar.
  pasa(en,dur=.6,alto=.10){
   if(R.en===en)return;const yaEsta=!R.en;ini.p.copy(o.position);ini.q.copy(o.quaternion);R.era=R.en;R.en=en;R.t=0;R.dur=dur;arco=alto;pies=replanta=null;baile=0
   if(en==='caido'){const p=TABLA.clone().applyQuaternion(o.quaternion).add(o.position);S.copy(MANGO).applyQuaternion(o.quaternion);X.copy(ANCHA).applyQuaternion(o.quaternion);const h=Math.atan2(-S.x,-S.z);cae={x:p.x,z:p.z,a:asin(max(-1,min(1,S.y))),v:0,g:h,g0:Math.atan2(-X.z,X.x),dg:random()<.5?-.9:.9,alto:madera(p.x,p.z),y:0};cae.y=max(0,p.y-M.suelo(p.x,p.z)-cae.alto-.08);R.dur=dur=0}
   if(yaEsta||!dur)R.t=R.dur=0
   if(!o.parent)K.scene.add(o);o.visible=true;this.avanza(0)},
  golpecito(){if(R.en==='de'&&R.t>=R.dur&&!replanta&&!baile)baile=.62},
  avanza(dt){
   if(!R.en)return;R.t+=dt;apunta(dt);const u=R.dur?sv(R.t/R.dur):1
   if(u<1){o.position.lerpVectors(ini.p,meta.p,u);o.position.y+=arco*4*u*(1-u);o.quaternion.slerpQuaternions(ini.q,meta.q,u)}else{o.position.copy(meta.p);o.quaternion.copy(meta.q)}
   // La mano que lo da lo acompaña un momento; la que lo coge sale a buscarlo.
   const v=R.dur?R.t/R.dur:1;kd=R.en==='de'?max(M.hacia(kd,1,9,dt),R.dur?0:1):R.era==='de'&&v<1?1-sv((v-.40)/.35):M.hacia(kd,0,12,dt);const mio=R.en==='yo'||R.en==='clavado';ky=mio?(R.dur?sv((v-.12)/.34):1):M.hacia(ky,0,14,dt)
   if(R.en==='de'){toque-=dt;if(toque<0){toque=5+6*random();if(!M.hablaCon())R.golpecito()}}
   P.copy(TABLA).applyQuaternion(o.quaternion).add(o.position);R.x=P.x;R.z=P.z;A.copy(PUNTA).applyQuaternion(o.quaternion).add(o.position);sitio.x=(P.x+A.x)/2;sitio.z=(P.z+A.z)/2},
  esconde(){o.parent?.remove(o);o.visible=false}}))
}
const sqrt0=v=>Math.sqrt(max(0,v))
