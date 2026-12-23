// El puesto de socorrismo. Vigila con el torpedo al lado, da vueltas al silbato hasta que el cordón se le enrolla en
// el dedo, pita a quien corre por el borde… y con los de la bomba ya no puede.
import {silbato,torpedo} from '../ajuar.js'
import {crearCorrea} from '../../perros/correa.js'
import {idioma} from '../holas.js'
import {ve,lim,sv,mez,pulso} from './util.js'
const {sin,cos,atan2,PI,max,min,abs,hypot,random,log,exp}=Math
const DICHO={
 corre:{ca:'Sense córrer!',es:'¡Sin correr!',nl:'Niet rennen!',de:'Nicht rennen!',fr:'On ne court pas !',en:'No running!',it:'Non si corre!',eu:'Korrika ez!',da:'Ikke løbe!'},
 veo:{ca:"Que t'estic veient!",es:'¡Que te estoy viendo!',nl:'Ik zie je wel!',de:'Ich seh dich!',fr:'Je te vois !',en:'I can see you!',it:'Guarda che ti vedo!',eu:'Ikusten zaitut!',da:'Jeg kan se dig!'},
 asi:{ca:'Així, sí.',es:'Así, sí.',nl:'Kijk, zo wel.',de:'So ist es gut.',fr:"Voilà, c'est mieux.",en:'That’s better.',it:'Così va bene.',eu:'Horrela, bai.',da:'Sådan, ja.'},
 nada:{ca:'Ni cas…',es:'Ni caso…',nl:'Ze luisteren niet…',de:'Hört ja keiner…',fr:"Personne n'écoute…",en:'Nobody listens…',it:'Nessuno ascolta…',eu:'Jaramonik ez…',da:'Ingen hører efter…'}}
const di=(o,G,que,dur=1.8)=>G.dice(o,DICHO[que][idioma(o.ficha.id)],{dur})
const HILO=.205,VUELTAS=4
export const socorrista={
 // `siempre`: vigila aunque no se le vea, que a quien corre por detrás también le pita.
 lluvia:'igual',silueta:'pie',adelanta:.2,prefiere:12,lejos:4.6,fino:true,siempre:true,
 prepara(o,G){
  o.pose.ocupada=[1,1];o.pito=G.cuelga(o,silbato(),'mundo');o.hilo=G.cuelga(o,crearCorrea('#2d6fa8',HILO,.0026),'mundo');o.hilo.position.set(0,0,0);o.hilo.rotation.set(0,0,0);o.torpedo=G.cuelga(o,torpedo(),'mundo',.315,0,.02)
  o.s={da:0,dir:1,espera:0,pita:-1,harto:-1,visera:0,apoya:1,dedo:0};o.t1=4+4*o.az(3);o.puesto=0;o.corre=0;o.quieto=9;o.aviso=0;o.v1=new G.T.Vector3();o.v2=new G.T.Vector3();o.vista=[0,.08]},
 tick(o,dt,G){
  const M=G.M,K=G.K,s=o.s,q=o.p,r=o.actor.root.rotation,Q=o.q,mia=(a,b,u)=>a<u&&b>=u
  // ── A quién hay que pitar ──
  const fuera=!K.enAgua&&!K.activo&&!K.enBici&&K.p.y<.6&&K.p.z>411&&K.p.z<437&&K.p.x>244&&K.p.x<314&&hypot(K.p.x-q.x,K.p.z-q.z)<19
  o.aviso=max(0,o.aviso-dt);if(fuera&&K.motion.speed>3.7){o.corre+=dt;o.quieto=0}else{o.corre=max(0,o.corre-dt*2);o.quieto+=dt}
  if(o.corre>.55&&s.pita<0&&o.aviso<=0){s.pita=0;s.harto=-1;o.a={p:K.p,que:o.pitadas>0&&G.t-(o.ultima||-99)<26?'veo':'corre',tu:1};o.pitadas=(o.pitadas||0)+1;o.ultima=G.t;o.aviso=9}
  if(o.a?.tu&&s.pita<0&&fuera&&o.quieto>.9&&G.t-o.ultima<7){o.a=null;if(o.d<9){di(o,G,'asi',1.5);s.asi=1.7}}
  const cria=M.gentio.vivos.find(p=>p.q.oficio==='bomba'&&p.est==='corre');if(cria&&!o.cria&&s.pita<0&&s.harto<0&&o.aviso<4){s.harto=0;o.a={p:cria.p};o.pasa=random()<.35}o.cria=cria
  // ── El pitido: a la boca, pita, y el dedo ──
  if(s.pita>=0){const a=s.pita,b=s.pita+=dt;if(mia(a,b,.34)){M.sonar('silbato',{x:q.x,z:q.z,y:1.4});M.motas(boca(o,G),{n:3,color:['#fffaf0','#eaf6fb'],vel:.5,sube:.5,cae:0,roza:2,dur:.4,tam:.012,crece:1.4,suave:.2,ancho:.03,alfa:.7})}if(mia(a,b,1.02))di(o,G,o.a?.que||'corre');if(b>2.7)s.pita=-1}
  // ── Con los de la bomba: se lo lleva a la boca, llega el chapuzón, y para qué ──
  if(s.harto>=0){const a=s.harto,b=s.harto+=dt;if(o.pasa&&mia(a,b,.5)){s.harto=-1;s.pita=.2;o.a.que='corre'}else{if(mia(a,b,1.9)){G.gesto(o,'resopla',2.2);if(random()<.5&&o.d<14)di(o,G,'nada')}if(b>4.4)s.harto=-1}}
  s.asi=max(0,(s.asi||0)-dt)
  const manda=s.pita>=0||s.harto>=0&&s.harto<1.8,P=manda?o.a?.p:null
  // ── La ronda ──
  if(!manda&&(o.t1-=dt)<0){o.puesto=(o.puesto+1)%Q.ronda.length;o.t1=o.puesto?7+5*random():14+8*random();s.visera=0;o.mira=0}
  const D=Q.ronda[o.puesto],d=manda?9:ve(o,D[0],D[1],.95,dt,null,G),aqui=d<.14;if(manda){o.vel=0;o.pose.speed=G.hacia(o.pose.speed,0,12,dt);o.pose.walked=0}
  if(aqui||manda){const g=P?atan2(P.x-q.x,P.z-q.z):D[2];r.y=G.vuelta(r.y+lim(G.vuelta(g-r.y)*(P?6:4),-5,5)*dt)}
  // Barre el agua con la vista, y a ratos con la mano de visera.
  o.mira=(o.mira||0)+dt;const va=sin(o.mira*.42+o.n)*.95;if(P){o.vista[0]=lim(G.vuelta(atan2(P.x-q.x,P.z-q.z)-r.y),-1.2,1.2);o.vista[1]=.10}else{o.vista[0]=G.hacia(o.vista[0],aqui?va:0,3,dt);o.vista[1]=G.hacia(o.vista[1],aqui?.16:.05,4,dt)}
  s.visera=G.hacia(s.visera,!manda&&aqui&&o.puesto>0&&sin(o.mira*.55)>.1?1:0,6,dt);s.apoya=G.hacia(s.apoya,aqui&&!o.puesto&&s.pita<0?1:0,7,dt)
  // ── El silbato ── Cuanto más corto queda el cordón, más corre.
  const libre=s.pita<0&&s.harto<0&&s.visera<.1&&o.cerca<.5;if(libre){if(s.espera>0)s.espera-=dt;else{s.da=lim(s.da+dt/1.25*s.dir);if(s.da>=1||s.da<=0){s.dir=-s.dir;s.espera=s.da<=0?.06:.32}}}
  s.dedo=G.hacia(s.dedo,libre?1:0,8,dt)},
 // Con el cuerpo ya puesto: el cordón sale del dedo donde está ahora, y el silbato da vueltas, cuelga o está en la boca.
 tras(o,dt,G){
  const s=o.s,a=o.actor.cuerpo.H.indice2D.localToWorld(o.v1.set(0,-.010,.037)),P=s.pita,H=s.harto,B=max(P<0?0:pulso(P,.12,.27,.74,.90),H<0?0:pulso(H,.18,.40,1.1,1.5)),g=o.actor.root.rotation.y,w=o.pito
  const u=s.da,l=mez(HILO,HILO*(1-.84*u),s.dedo),f=-log(1-.84*u)/1.8326*VUELTAS*2*PI*s.dedo,cae=.10*sin(o.t*3.3)*(1-s.dedo),px=-cos(g),pz=sin(g)
  // Gira en el plano que tiene delante; parado, cuelga con un poco de retraso.
  let x=a.x+(px*sin(f)*.55+sin(g)*sin(f)*.83)*l+px*cae*l,y=a.y-cos(f)*l,z=a.z+(pz*sin(f)*.55+cos(g)*sin(f)*.83)*l+pz*cae*l
  if(o.sx!=null&&s.dedo<.98){const k=1-exp(-14*dt)*(1-s.dedo);x=mez(o.sx,x,k);y=mez(o.sy,y,k);z=mez(o.sz,z,k);const L=hypot(x-a.x,y-a.y,z-a.z)||1e-3,q=min(1,l/L);x=a.x+(x-a.x)*q;y=a.y+(y-a.y)*q;z=a.z+(z-a.z)*q}
  if(B>.001){const b=o.actor.cabeza.localToWorld(o.v2.set(LABIO[0],LABIO[1],LABIO[2]));x=mez(x,b.x,B);y=mez(y,b.y,B);z=mez(z,b.z,B)}
  o.sx=x;o.sy=y;o.sz=z;w.position.set(x,y,z)
  // Colgado, la boquilla mira hacia fuera; en la boca, hacia dentro.
  const L=hypot(a.x-x,a.y-y,a.z-z)||1e-3;w.quaternion.setFromUnitVectors(FRENTE||=new G.T.Vector3(0,0,-1),o.v2.set((a.x-x)/L,(a.y-y)/L,(a.z-z)/L))
  if(B>.001)w.quaternion.slerp((o.q1||=new G.T.Quaternion()).setFromRotationMatrix(o.actor.cabeza.matrixWorld).multiply(VUELTA||=new G.T.Quaternion(0,1,0,0)),B)
  // El cordón se ata a la argolla, por detrás.
  const c=w.localToWorld(o.v2.set(0,.002,-.030));o.hilo.pon(a,c,-9,dt,max(l,.02))},
 hace(c,t,dt,J,o){
  const s=o.s,al=o.actor.altura,P=s.pita,H=s.harto
  const boca=max(P<0?0:pulso(P,.02,.24,.76,1.02),H<0?0:pulso(H,.05,.40,1.1,1.75)),rine=P<0?0:pulso(P,.74,.98,2.2,2.6),pita=P<0?0:pulso(P,.30,.35,.70,.78),toma=P<0?0:pulso(P,.08,.26,.28,.36),v=pita*sin(t*76)
  c.hincha+=(1.7+.35*sin(t*49))*pita+.35*boca+.5*toma;c.sube+=.016*toma+.004*v;c.hx+=.02*v-.07*toma;c.ceja+=rine*.2-1.0*(pita+rine)*.6;c.aprieta+=.35*pita;c.tx+=.07*pita-.03*boca;c.hx-=.05*pita;c.contenta+=.15*(1-boca);c.tararea+=1.5*max(pita,toma,H<0?0:pulso(H,.30,.44,1.1,1.3));c.cierra+=.35*pita
  if(H>1.0){const k=pulso(H,1.05,1.4,3.3,4.2);c.hy+=.30*k*sin(H*6.2);c.hx+=.12*k;c.contenta-=.5*k;c.cierra+=.4*k*pulso(H,1.3,1.6,2.0,2.3)}
  // Así, sí: dos cabezadas y una sonrisa.
  if(s.asi>0){const u=1.7-s.asi,k=pulso(u,0,.2,1.2,1.7);c.contenta+=1.1*k;c.cierra+=.22*k;c.hx+=.13*k*max(0,sin(u*7.4))}
  // La derecha: vueltas al silbato, la boca o el dedo que riñe.
  const gira=s.dedo*(1-boca)*(1-rine);if(gira>.01)c.enRaiz(-1,gira,[-.215,al*.60+.008*sin(t*7),.215],[.18,.10,.95],[.95,-.1,-.1],[1,-.8,-.5],{agarre:.85,indice:.92})
  if(boca>.01)c.cabeza(-1,boca,[.058,-.146,.292],[-.66,.62,-.10],[-.40,-.25,-.85],[1,-.8,.2],{agarre:.62,indice:.35})
  if(rine>.01){const w=.16*sin(t*13);c.libre(-1,rine,[.10+w,.42,.74],[w*1.6,.95,.18],[0,.1,1],[1,-.6,-.4],{agarre:.95,indice:1})}
  // La izquierda: en el torpedo, de visera o en jarras.
  if(s.visera>.01)c.cabeza(1,s.visera,[.055,.105,.285],[-.96,.10,.16],[0,-1,.15],[1,-.3,-.1],{agarre:.06})
  const ap=s.apoya*(1-s.visera);if(ap>.01){c.enRaiz(1,ap,[.300,.640,.020],[.25,-.25,.90],[0,-1,-.1],[1,.1,-.6],{agarre:.30});c.tz-=.035*ap;c.cadera+=.05*ap}
  if(P>=0||H>=0&&H<1.8)c.frente(1,.85*pulso(max(P,H),.1,.4,2.2,2.6)*(1-ap),.075,.045,.060,[-.55,-.55,.35],[-.3,0,-1],[1,-.15,-.75],{agarre:.35})}
}
// Los labios, y dónde se aprieta el silbato con ellos.
const boca=(o,G)=>o.actor.cabeza.localToWorld(o.v2.set(0,-.100,.31)),LABIO=[0,-.102,.262]
let FRENTE=null,VUELTA=null
