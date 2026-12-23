// Un perro que ya te conoce aparece con un palo y lo deja a tus pies. Lo lanzas y sale disparado: si llega a tiempo, lo coge al vuelo.
import * as T from 'three'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,G9=9.8
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
const TOPE=6,SUELTA=1.02,v1=new T.Vector3(),v2=new T.Vector3()
const palo=M=>M.prop('Palo',({tubo,bola})=>{
 const C='#8a5f3d',P='#f2deb0';tubo(C,.0205,[-.225,-.006,.010],[-.085,.008,-.008],9);tubo('#80573a',.0195,[-.087,.008,-.008],[.075,-.006,.008],9);tubo(C,.0180,[.073,-.006,.008],[.230,.010,-.006],9);tubo('#94694a',.0105,[.060,-.002,.005],[.112,.046,.022],7);tubo('#94694a',.0085,[.112,.046,.022],[.128,.080,.026],6)
 for(const [x,y,z,r] of [[-.086,.008,-.008,.0215],[.074,-.006,.008,.0198],[.112,.046,.022,.0105]])bola('#74502f',x,y,z,r);bola(P,-.226,-.006,.010,.0085,.0185,.0185);bola(P,.231,.010,-.006,.0080,.0165,.0165);bola(P,.129,.081,.026,.0082)})
// Encima de la pinaza, no debajo.
const suelo=(M,x,z)=>M.suelo(x,z)+.022+min(.05,(M.K.pinaza?.alto?.(x,z)||0)*.8)
// Metros libres en línea recta desde quien juega.
function libre(M,g,tope=9){const p=M.K.p,y=M.suelo(p.x,p.z);let d=.6;for(;d<tope;d+=.3){v1.set(p.x+sin(g)*d,0,p.z+cos(g)*d);if(M.choca(v1,y+.4,.3)||abs(M.suelo(v1.x,v1.z)-y)>.35)break}return d-.5}
export default {
 id:'palo',nombre:'¡Tráemelo!',pista:'Con un perro que ya te conozca',peso:2,cada:110,lejos:38,cerca:12,
 icono(d){d.en(32,33,1,d=>{d.forma('M-27 15L-23 21L22 -9L27 -21L19 -14Z','#a9744a').linea('M-17 14L-8 8M2 1L11 -5',{g:1.4}).forma('M4 -1L6 -15L11 -17L10 -5Z','#8f6340').ovalo(-25,18,4,4.4,'#f0d9ae').ovalo(23,-15,3.6,4.2,'#f0d9ae');d.linea('M-22 -6Q-14 -20 0 -24M-12 -3Q-8 -10 -1 -14',{g:2})})},
 puede:M=>M.perros.lista.some(M.perros.conoce),
 // Lo que tiene que haber pasado antes, para poder probarlo suelto.
 ensayo(M){(M.V.hallado.perros||={}).canela=1},
 // Mejor uno que esté suelto.
 donde(M){const {perros}=M,L=perros.lista.filter(perros.conoce).map(d=>({d,q:perros.donde(d.id)})).filter(o=>o.q).sort((a,b)=>M.dist(a.q)-M.dist(b.q)),s=L.find(o=>!o.d.amo)||L.find(o=>perros.recoge(o.d));return s?perros.donde(s.d.id):L[0]?.q||null},
 busca(M,{pedido}={}){
  const {K}=M;if(K.bajoTecho(K.p.x,K.p.z)||K.motion.speed>2.6)return null
  if(max(...[0,.6,-.6,1.3,-1.3,2.2,-2.2,PI].map(a=>libre(M,K.guinada+a)))<4)return null
  const d=M.perros.amigo(8)||pedido&&M.perros.presta();if(!d)return null
  for(let k=0;k<14;k++){const a=random()*2*PI,r=2.2+1.6*random(),x=d.G.p.x+sin(a)*r,z=d.G.p.z+cos(a)*r;if(M.claro(x,z,.45)&&hypot(x-K.p.x,z-K.p.z)>1.6&&(k>8||M.enPantalla(x,z,.2)))return {d,q:[x,z],gente:[],donde:{x:K.p.x,z:K.p.z}}}
  return null},
 empieza(M,s){
  const {G}=s.d;s.n=0;s.p=new T.Vector3();s.v=new T.Vector3();s.g=random()*6;s.gx=0;s.w=0;s.palo=palo(M);M.perros.pasa(s.d,'palo');s.p.set(s.q[0],suelo(M,...s.q),s.q[1]);M.K.scene.add(s.palo);fase(s,'busca');G.postura='pie';G.anda(...s.q,{v:2.6})
  // Con el palo a tus pies, lanzar; con él lejos, llamarlo.
  const N=M.perros.nombre(s.d);s.sitio=M.sitio({x:0,z:-999,r:1.9,prio:-3,altura:.45,texto:()=>s.fase==='espera'||s.tiro?'Lanzar el palo':'Llamar a '+N,icono:'palo',permite:()=>!!s.tiro||s.fase==='espera'||!s.prisa&&s.salio&&(s.fase==='corre'||s.fase==='trae'&&G.dist()>2.2),usa(){
   if(s.tiro)return;if(s.fase==='espera'){s.tiro={t:0,g:null};M.K.frenar();return}
   s.prisa=true;M.gesto('yo','aplaude',1.1);M.dice('yo',s.fase==='corre'?M.elige(['¡Corre, corre!','¡Vamos, vamos!']):M.elige(['¡Ven, ven!','¡Aquí!','¡Tráelo!']),{dur:1});M.luego(.35,()=>M.perros.ladra(s.d))}})},
 tick(dt,M,s){
  const {K}=M,{G}=s.d,{C}=G,yo=()=>K.player.head.getWorldPosition(v2);s.tf+=dt;if(s.d.e!=='palo')return false
  s.interes=s.donde=G.p
  if(s.fase==='busca'){// Lo huele, lo elige y lo levanta, muy digno.
   C.cola=.9;C.menea=.6;if(G.quieto){C.huele=s.h>.55?0:1;if((s.h=(s.h||0)+dt)>.62)coge(M,s)}else if(s.tf>7)coge(M,s)}
  else if(s.fase==='trae'){
   C.cola=1;C.menea=.8;C.orejas=.2;C.boca=.34;G.ojo=yo;const b=M.vuelta(atan2(G.p.x-K.p.x,G.p.z-K.p.z)-K.guinada),a=K.guinada+(abs(b)>.5&&abs(b)<1.7?b:b>=0?.75:-.75);if((s.re=(s.re||0)-dt)<0){s.re=.25;G.anda(K.p.x+sin(a)*1.02,K.p.z+cos(a)*1.02,{v:s.prisa&&G.dist()>1.8?5.7:G.dist()>4?4.2:2.7})}
   if(G.dist()<1.45&&(G.quieto||G.vel<.4)&&s.tf>.4||s.tf>14)deja(M,s)}
  else if(s.fase==='espera'){// El palo, tú, el palo, tú…
   const e=s.tf,mira=e%1.5<.7;C.menea=1;C.ritmo=15;C.cola=.95;C.orejas=.7;C.ceja=1;G.postura=e<.35?'pie':'juega';G.ojo=mira&&!s.tiro?s.p:yo;const g=atan2(K.p.x-G.p.x,K.p.z-G.p.z);if(G.quieto)G.g+=M.vuelta(g-G.g)*(1-exp(-6*dt))
   if(!s.tiro&&(s.la=(s.la??.5)-dt)<0){s.la=2.4+2*random();M.perros.ladra(s.d)}
   if(!s.tiro&&(G.dist()>5.5||e>16)){if(e>16&&s.pid){return fin(M,s)}s.pid=true;s.tf=0;coge(M,s)}}
  else if(s.fase==='corre'){
   // Al galope a donde va a caer.
   C.orejas=-.5;C.cola=.6;const d=hypot(s.a.x-G.p.x,s.a.z-G.p.z);G.ojo=s.p
   if(!s.cae&&!s.aire&&s.v.y<0&&s.p.y-G.p.y<.95&&hypot(s.p.x-G.p.x,s.p.z-G.p.z)<.95){s.aire=true;G.para();G.vel=min(G.vel,3);G.brinca(max(.12,min(.50,s.p.y-G.p.y-G.r.h*1.25)),.44);C.boca=.9;if(!M.quieto&&M.enPantalla(G.p.x,G.p.z,.5))M.camaraLenta(.38,.30)}
   if(s.aire){C.boca=.9;s.ta=(s.ta||0)+dt;s.v.multiplyScalar(exp(-9*dt));s.p.lerp(G.boca(v1),1-exp(-16*dt));if(s.ta>.20){s.enBoca=true;if(!s.zas){s.zas=true;M.sonar('mordida',{x:G.p.x,z:G.p.z});M.dice('yo',M.elige(['¡Al vuelo!','¡Toma ya!','¡Qué salto!']),{dur:1.3});M.gesto('yo','viva')}}if(s.ta>.55)vuelve(M,s)}
   else if(s.cae&&s.v.lengthSq()<.03){if(d<.34||G.quieto&&d<.7){s.de=(s.de||0)+dt;C.huele=1;if(s.de>.24){delete C.huele;coge(M,s);vuelve(M,s)}}else if(!G.ruta||(s.re=(s.re||0)-dt)<0){s.re=.3;G.anda(s.p.x,s.p.z,{v:3.2})}}
   else if((s.re=(s.re||0)-dt)<0){s.re=.16;G.anda(s.a.x,s.a.z,{v:s.prisa?6.7:5.9,ruta:[]})}
   // Frena derrapando.
   if(d<1.3&&G.vel>3&&!s.der){s.der=true;M.motas({x:G.p.x,y:G.p.y+.03,z:G.p.z},{n:12,color:['#cdb58c','#b89a6c'],vel:1,sube:.7,cae:2.4,roza:2,dur:.6,tam:.035,crece:1.8,alfa:.6});M.sonar('pinaSuelo',{x:G.p.x,z:G.p.z,tono:.7})}
   if(s.tf>9)vuelve(M,s,true)}
  else if(s.fase==='roe'){G.postura='tumba';C.boca=.25+.35*abs(sin(s.tf*7));C.ladea=.25*sin(s.tf*3.1);C.menea=.4;C.cola=.2;C.parpa=.35;if((s.ro=(s.ro||0)-dt)<0){s.ro=.42;M.sonar('roe',{x:G.p.x,z:G.p.z,fuerza:.6})}if(s.tf>5.5)return false}
  if(s.tiro)lanza(M,s,dt)
  mueve(M,s,dt);const aqui=s.fase==='espera'&&!s.tiro,mio=s.tiro||s.fase==='corre'||s.fase==='trae',S=s.sitio;S.icono=aqui||s.tiro?'palo':'perro';S.prio=aqui||s.tiro?-3:-.4;S.x=aqui?s.p.x:mio?K.p.x:0;S.z=aqui?s.p.z:mio?K.p.z:-999},
 acaba(M,s){if(s.tiro){M.cuerpo(null);s.tiro=null}s.sitio.quitar();const p=s.palo;if(s.enBoca&&s.d.e==='palo'){M.luego(.1,()=>M.quitar(p))}else M.quitar(p);if(s.d.e==='palo'){s.d.va=false;s.d.visto=M.K.t;M.perros.pasa(s.d,s.d.d<2.2?'pide':'vuelve')}}
}
const fase=(s,f)=>{s.fase=f;s.tf=0;s.re=0;if(f==='espera')s.prisa=false}
function coge(M,s){const {G}=s.d;s.enBoca=true;s.h=0;delete G.C.huele;M.sonar('mordida',{x:G.p.x,z:G.p.z,fuerza:.7});fase(s,'trae')}
// De vuelta con el botín; a la sexta, se lo queda.
function vuelve(M,s,suelo){s.aire=s.zas=s.der=s.cae=false;s.ta=s.de=0;s.d.G.C.boca=.34;if(suelo&&!s.enBoca)s.enBoca=true;fase(s,'trae')}
function deja(M,s){
 const {G}=s.d,{K}=M;s.enBoca=false;G.para();const a=atan2(K.p.x-G.p.x,K.p.z-G.p.z);G.boca(s.p);s.v.set(sin(a)*.42,.6,cos(a)*.42);s.w=3;delete G.C.boca;s.la=.55
 if(s.salio){s.n++;s.salio=false;s.vive();if(s.n===3)M.dice('yo',M.elige(['¿Otra vez?','¡No te cansas nunca!']),{dur:1.5})}
 if(s.n>=TOPE)return fin(M,s);G.brinca(.09*G.e,.28);fase(s,'espera')}
function fin(M,s){const {G}=s.d;s.enBoca=true;G.para();fase(s,'roe');if(s.n>=TOPE)M.dice('yo','Anda, quédatelo.',{dur:1.8});return true}
// Un paso hasta el palo, abajo a por él, el brazo atrás y a volar: hacia donde mira la cámara.
function lanza(M,s,dt){
 const {K}=M,o=s.tiro,{G}=s.d;o.t+=dt;const t=o.t;K.frenar()
 if(o.g==null){let g=K.guinada,m=libre(M,g);for(const a of [.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.3,-2.3,PI]){if(m>=5.5)break;const l=libre(M,K.guinada+a);if(l>m+.6){m=l;g=K.guinada+a}}o.g=g;o.m=min(8.6,m);o.r0=atan2(s.p.x-K.p.x,s.p.z-K.p.z);o.x=K.p.x;o.z=K.p.z;const d=max(0,hypot(s.p.x-K.p.x,s.p.z-K.p.z)-.40);o.dx=sin(o.r0)*d;o.dz=cos(o.r0)*d;o.d=d}
 if(t<.24){const u=sv(t/.22);v1.set(o.x+o.dx*u,0,o.z+o.dz*u);if(!M.choca(v1,K.p.y+.3,.2)){K.p.x=v1.x;K.p.z=v1.z}K.anda(min(2,o.d/.2),dt)}
 const baja=tramo(t,.10,.36,.44,.70),arma=sv((t-.56)/.28),lat=sv((t-.94)/.10),sigue=1-sv((t-1.10)/.28),at=arma*(1-lat),w=lat*sigue,vaiven=.06*sin((t-.70)*13)*at
 K.rumbo+=M.vuelta((t<.44?o.r0:o.g)-K.rumbo)*(1-exp(-(t<.44?18:13)*dt))
 M.cuerpo({agacha:.86*baja+.10*at+.18*w,inclina:.62*baja-.09*at+.30*w,giro:-.20*baja-.66*(at+vaiven)+.48*w,cadera:-.22*at+.18*w,ladea:-.06*at,fondo:.03*baja-.03*at+.06*w,nuca:-.20*baja-.02*at-.12*w,vuelve:.55*at-.30*w,cara:{ceja:.7*at,aprieta:.6*at,contenta:.6+.4*w,risa:.6*w},
  pies:[{z:-.05*at,punta:.25*w},{z:.14*at+.14*w,y:.04*sin(PI*min(1,arma*1.5))*(1-lat)*(arma<.66?1:0),punta:-.14*at}],
  mano:q=>q<0?(t<.94?{k:1,x:mez(mez(-.19,-.11,baja),-.325,arma),y:mez(mez(.74,.10,baja),1.16,arma),z:mez(mez(.24,.40,baja),-.20,arma),rx:mez(mez(-.5,.25,baja),-2.35,arma),ry:.1*arma,fuera:mez(.8,1,arma),alza:mez(-.4*(1-baja),.10,arma),frente:mez(-.3,-.6,arma),forma:'pinza'}
    :{k:sigue,x:mez(-.325,mez(-.10,.08,1-sigue),lat),y:mez(1.16,mez(1.20,.72,sv((t-1.04)/.2)),lat),z:mez(-.20,.36,lat),rx:mez(-2.35,-.4,lat),alza:mez(.10,-.5,lat),frente:-.5,forma:lat>.8?'abierta':'pinza'})
   :{k:max(.75*baja,at)*.95*(1-w),x:mez(.20,.12,at),y:mez(.46,1.06,at),z:mez(.22,.345,at),rx:-1.2,forma:'abierta',fuera:.7}})
 if(t>.38&&!o.ido){s.enMano=true;if(!o.co){o.co=true;M.sonar('pinaSuelo',{tono:1.5,fuerza:.5})}}
 // El otro ya sabe a dónde va: arranca antes de tiempo y se vuelve a mirar.
 if(t>.66&&!o.sale){o.sale=true;s.d.G.postura='pie';G.anda(K.p.x+sin(o.g)*min(o.m*.45,2.6),K.p.z+cos(o.g)*min(o.m*.45,2.6),{v:3.4,ruta:[]})}
 if(t>=SUELTA&&!o.ido){o.ido=true;s.enMano=false;M.mano('yo',0).getWorldPosition(s.p);const T0=.62+.075*o.m,d=max(1.5,o.m-.3+.3*random()),l=(random()-.5)*.8,X=K.p.x+sin(o.g)*d+cos(o.g)*l,Z=K.p.z+cos(o.g)*d-sin(o.g)*l,Y=suelo(M,X,Z);s.a={x:X,z:Z};s.v.set((X-s.p.x)/T0,(Y-s.p.y+.5*G9*T0*T0)/T0,(Z-s.p.z)/T0);s.w=17;s.salio=true;s.cae=false;M.sonar('zumbido',{fuerza:.9});fase(s,'corre');M.perros.ladra(s.d,{tono:G.r.voz*1.12})}
 if(t>1.40){M.cuerpo(null);s.tiro=null}}
function mueve(M,s,dt){
 const m=s.palo,{G}=s.d
 if(s.enBoca){G.boca(s.p);m.position.copy(s.p);m.rotation.set(0,G.g+G.s.mira*.9,G.s.ladea||0,'YXZ');return}
 if(s.enMano){const h=M.mano('yo',0);h.getWorldPosition(m.position);h.getWorldQuaternion(m.quaternion);m.translateY(-.072);m.translateZ(.012);m.rotateY(.35);return}
 // Por el aire, dando vueltas; en el suelo, un par de botes.
 s.v.y-=G9*dt;s.p.addScaledVector(s.v,dt);s.gx+=s.w*dt;const y=suelo(M,s.p.x,s.p.z)
 if(s.p.y<y){s.p.y=y;if(s.v.y<-1.1){M.sonar('paloSuelo',{x:s.p.x,z:s.p.z,fuerza:min(1.2,-s.v.y*.22),tono:M.entre(.9,1.1)});s.v.y*=-.34;s.v.x*=.45;s.v.z*=.45;s.w*=.5;if(s.fase==='corre'){s.cae=true;s.a={x:s.p.x+s.v.x*.25,z:s.p.z+s.v.z*.25}}}else{s.v.y=0;s.v.x*=exp(-9*dt);s.v.z*=exp(-9*dt);s.w*=exp(-10*dt);if(s.fase==='corre')s.cae=true}}
 v1.set(s.p.x,0,s.p.z);if(M.choca(v1,s.p.y,.05)){s.p.x=v1.x;s.p.z=v1.z;s.v.x*=-.3;s.v.z*=-.3}
 const enS=s.p.y<y+.02;m.position.copy(s.p);if(enS)s.gx=M.hacia(s.gx,Math.round(s.gx/PI)*PI,14,dt);m.rotation.set(0,s.g,s.gx,'YXZ')}
