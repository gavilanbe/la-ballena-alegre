// La clase de natación. Quien enseña anda hacia atrás llevando a la criatura de las manos: patalea, sopla burbujas,
// la suelta un momento… y llega nadando. Entonces, aúpa y una vuelta en el aire. El camino es una vuelta al vaso.
import {manguito} from '../ajuar.js'
import {idioma} from '../holas.js'
import {lim,sv,mez,pulso} from './util.js'
import {gotea} from './mar.js'
const {sin,cos,atan2,PI,max,min,abs,hypot,random}=Math
const DICHO={
 patalea:{ca:'Pica de peus!',es:'¡Patalea, patalea!',nl:'Trappelen, trappelen!',de:'Strampeln, strampeln!',fr:'Bats des pieds !',en:'Kick, kick, kick!',it:'Batti i piedi!',eu:'Mugitu hankak!',da:'Spark, spark!'},
 sopla:{ca:'I ara, bombolles!',es:'¡Y ahora, burbujas!',nl:'En nu bubbels!',de:'Und jetzt blubbern!',fr:'Et maintenant, des bulles !',en:'And now, bubbles!',it:'E adesso, le bolle!',eu:'Eta orain, burbuilak!',da:'Og nu bobler!'},
 ven:{ca:'Vine, vine, vine!',es:'¡Ven, ven, ven!',nl:'Kom maar, kom maar!',de:'Komm, komm, komm!',fr:'Viens, viens, viens !',en:'Come on, come on!',it:'Vieni, vieni, vieni!',eu:'Etorri, etorri!',da:'Kom, kom, kom!'},
 bien:{ca:'Has nedat!!',es:'¡¡Has nadado!!',nl:'Je zwemt!!',de:'Du kannst schwimmen!!',fr:'Tu as nagé !!',en:'You swam!!',it:'Hai nuotato!!',eu:'Igeri egin duzu!!',da:'Du svømmede!!'},
 otra:{ca:'Una altra!',es:'¡Otra vez!',nl:'Nog een keer!',de:'Noch mal!',fr:'Encore !',en:'Again!',it:'Ancora!',eu:'Berriro!',da:'En gang til!'}}
const di=(o,G,que,dur=1.7)=>G.dice(o,DICHO[que][idioma(o.ficha.id)],{dur})
// `q.vaso`: [x, z, rx, rz], la vuelta que dan. DE: a cuánto va de quien enseña.
// Al auparla, primero se endereza y luego se acerca: si no, las dos cabezas pasarían por el mismo sitio.
const brazos=(d,L)=>mez(d,.345,sv((L-.36)/.64))
const DE=1.08,punto=(V,a)=>[V[0]+V[2]*cos(a),V[1]+V[3]*sin(a)]
export const ensena={
 lluvia:'igual',silueta:'pie',mancha:null,lejos:4.4,fino:true,saluda:false,viste:'toalla',
 prepara(o,G){const V=o.q.vaso,a=o.az(3)*6;o.e={fase:'lleva',t:0,a,k:a-DE/V[2],v:0,dan:1,llama:0,alza:0,bien:0,gira:0,dura:5+3*o.az(4),n:0,d:DE};o.vista=[0,.3];o.pose.ocupada=[1,1];o.p.set(...punto(V,a).flatMap((v,i)=>i?[G.M.suelo(o.p.x,v),v]:[v]));G.M.mar.entra(o,{puntos:[[0,0,.25]],fuerza:.42})},
 quita(o,G){G.M.mar.sale(o)},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,e=o.e,V=o.q.vaso,R=(V[2]+V[3])/2,q=o.p,r=o.actor.root.rotation,cr=G.mates(o)[0];e.t+=dt;const antes=e.t-dt,pasa=u=>antes<u&&e.t>=u,ir=f=>{e.fase=f;e.t=0};let v=0
  if(e.fase==='lleva'){v=.40*sv(e.t/.8);if(pasa(1.1)&&e.n%2===0)di(o,G,'patalea');if(e.t>e.dura){e.n++;ir(e.n%3===1?'burbujas':'suelta')}}
  else if(e.fase==='burbujas'){if(pasa(.25))di(o,G,'sopla');if(e.t>3.6){e.dura=2.6+1.5*random();ir('lleva')}}
  else if(e.fase==='suelta'){v=e.t<1.25?1.02*pulso(e.t,.10,.45,.9,1.25):.0;if(pasa(.55))di(o,G,'ven');if(e.d<.98||e.t>7){ir('aupa');e.g0=r.y}}
  else if(e.fase==='aupa'){if(pasa(.50))di(o,G,'bien',1.9);if(e.t>3.7){e.dura=5+3*random();ir('lleva')}}
  e.v=G.hacia(e.v,v,6,dt);e.a+=e.v/R*dt
  // Quien aprende va detrás por la misma vuelta: de las manos, o a lo que le den los brazos.
  const F=e.fase,meta=e.a-DE/R;if(F==='suelta'&&e.t>.35)e.k+=min(.60*sv((e.t-.35)/.5)*(1+.25*sin(e.t*7.4)),9)/R*dt;else if(F!=='aupa'||e.t>2.9)e.k=G.hacia(e.k,meta,F==='lleva'?7:5,dt);else if(e.t<.6)e.k=G.hacia(e.k,e.a-.80/R,8,dt)
  e.d=(e.a-e.k)*R;const [x,z]=punto(V,e.a),dx=x-q.x,dz=z-q.z;o.pose.walked=hypot(dx,dz);o.pose.speed=e.v;q.x=x;q.z=z;q.y=M.suelo(x,z)
  const [kx,kz]=punto(V,e.k);if(F!=='aupa'){const g=atan2(kx-x,kz-z),w=lim(G.vuelta(g-r.y)*7,-3,3);r.y=G.vuelta(r.y+w*dt);o.pose.turn=w}
  else{const w=2*PI*(sv((e.t-.70)/1.75)-sv((e.t-dt-.70)/1.75));r.y=G.vuelta(r.y+w);o.pose.turn=w/max(dt,1e-3)}
  e.alza=F==='aupa'?pulso(e.t,.05,.55,2.65,3.25):0;e.dan=G.hacia(e.dan,F==='lleva'||F==='burbujas'||F==='aupa'&&e.t>2.70?1:0,F==='suelta'?14:7,dt);e.llama=G.hacia(e.llama,F==='suelta'&&e.t>.4||F==='aupa'&&e.t<.30?1:0,8,dt);e.bien=F==='aupa'?pulso(e.t,.3,.6,3.0,3.6):F==='burbujas'?.6*pulso(e.t,2.0,2.3,3.2,3.6):0
  o.vista[0]=0;o.vista[1]=mez(.30,-.05,e.alza)},
 hace(c,t,dt,J,o){
  const e=o.e,w=.86,al=o.actor.altura;c.contenta+=.8+.5*e.bien;c.ceja+=.35+.5*e.llama;c.risa=max(c.risa||0,e.bien*(.6+.4*abs(sin(t*4.4))));c.tx+=.30*(1-e.alza)-.08*e.alza;c.fondo-=.05*(1-e.alza);c.hx+=-.02*(1-e.alza)+.05*e.dan*sin(t*2.2)
  for(const s of [-1,1]){
   const f=.5+.5*sin(t*7.5)
   if(e.llama>.01)c.enRaiz(s,e.llama,[s*.17,w+.07+.03*f,.41-.05*f],[-s*.12,.10+.95*f,.85-.6*f],[-s*.2,.95-.9*f,-.1-.9*f],[1,-.5,-.4],{agarre:.10+.30*f})
   if(e.dan>.01)c.enRaiz(s,e.dan*(1-e.alza),[s*.135,w-.005,.455],[-s*.10,.02,1],[-s*.15,1,.05],[1,-.5,-.4],{agarre:.50,estira:.12})
   if(e.alza>.01)c.enRaiz(s,sv(e.alza*2),[s*.118,mez(w+.03,al*.90,e.alza),lim(brazos(e.d,e.alza)-.16*(1-e.alza)-.04,.30,.50)],[-s*.30,.55,.80],[-s,0,.1],[1,-.35,-.3],{agarre:.22,estira:.10})}}
}
export const aprende={
 lluvia:'igual',silueta:'boca',mancha:null,tumbado:true,atiende:false,lejos:4,fino:true,saluda:false,viste:'toalla',
 prepara(o,G){o.s={pat:.6,cara:0,rema:0};G.postura(o,'aprende',{pat:.6},.01);const i=o.n;for(const m of o.actor.manos){const b=m.parent.parent;G.cuelga(o,manguito(i),b,0,-.088,0)}G.M.mar.entra(o,{puntos:[[0,.10,.30]],fuerza:.36,cada:.9});o.y0=0},
 quita(o,G){G.M.mar.sale(o);const r=o.actor.root.rotation;r.set(0,r.y,0,'XYZ')},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,A=G.mates(o)[0],e=A?.e;if(!e)return;const V=A.q.vaso,q=o.p,r=o.actor.root.rotation,s=o.s,F=e.fase,[x,z]=punto(V,e.k),w=mar.altura(x,z),g=A.actor.root.rotation.y,p=o.pose.postura,al=o.actor.altura
  const L=e.alza,k=sv(L*1.6),D=brazos(e.d,L),cx=mez(x,A.p.x+sin(g)*D,k),cz=mez(z,A.p.z+cos(g)*D,k),y=mez(w-al*.505+.012*sin(o.t*3.1),w-.08+.02*sin(o.t*9)*L,L);const vy=(y-(o.y0||y))/max(dt,1e-3);o.y0=y
  q.set(cx,y-(s.rema*.030*(1+sin(o.t*3.7))),cz);const mira=F==='aupa'&&L>.02?g+PI:atan2(A.p.x-x,A.p.z-z);r.y=G.vuelta(r.y+lim(G.vuelta(mira-r.y)*(L>.02?16:8),-9,9)*dt)
  s.pat=G.hacia(s.pat,F==='burbujas'?.12:F==='suelta'?1.15:.62+.30*sv(sin(o.t*.9)*2),5,dt);s.rema=G.hacia(s.rema,F==='suelta'&&e.t>.3?1:0,9,dt);s.cara=F==='burbujas'?pulso(e.t,.75,1.05,1.85,2.10):0
  p.pat=s.pat;p.rema=s.rema;p.cara=s.cara;p.alza=L;const da=o.dan||={};da.k=e.dan;da.y=A.p.y+.875-q.y;da.z=hypot(A.p.x-q.x,A.p.z-q.z)-.455
  // Lo que levanta con los pies, las burbujas de la nariz y lo que chorrea en brazos.
  if(L<.1&&s.pat>.4&&(o.gp=(o.gp||0)-dt)<0){o.gp=.15;o.lp=-(o.lp||1);const a=x-sin(r.y)*.34+cos(r.y)*.07*o.lp,b=z-cos(r.y)*.34-sin(r.y)*.07*o.lp;if(o.dc<24)mar.gotas(a,b,.20+.16*s.pat,4,r.y+PI,1.7);mar.onda(a,b,.06,.55,.5,.5);if(random()<.45)G.suena(o,'charco',{hasta:9,tono:1.45,fuerza:.28*s.pat})}
  if(s.cara>.6&&o.dc<20&&(o.gb=(o.gb||0)-dt)<0){o.gb=.07;const a=x+sin(r.y)*.36,b=z+cos(r.y)*.36;mar.piscina.burbujas(a,w-.09,b,1);if(random()<.3)mar.onda(a,b,.05,.35,.5,.4)}
  if(F==='burbujas'){const u=e.t,a=u-dt;if(a<.95&&u>=.95)G.suena(o,'burbujas',{hasta:10,fuerza:.7});if(a<2.08&&u>=2.08){gotea(o,G,7,.62);mar.gotas(x+sin(r.y)*.3,z+cos(r.y)*.3,.25,5)}}
  if(L>.05&&(o.gt=(o.gt||0)-dt)<0){o.gt=.06+.10*lim(e.t/2.6);gotea(o,G,2,.35)}if(F==='aupa'&&e.t-dt<.12&&e.t>=.12){mar.gotas(x,z,.45,10);G.suena(o,'charco',{hasta:14,fuerza:.8});M.mar.sale(o)}
  if(F==='aupa'&&e.t-dt<3.15&&e.t>=3.15){mar.entra(o,{puntos:[[0,.10,.30]],fuerza:.36,cada:.9});mar.onda(x,z,.2,1,.9,.8);G.suena(o,'charco',{hasta:12,tono:1.1,fuerza:.6});if(random()<.6)di(o,G,'otra')}},
 hace(c,t,dt,J,o){
  const s=o.s,L=o.pose.postura?.alza||0;c.contenta+=.5+.8*L;c.risa=max(c.risa||0,L*(.7+.3*abs(sin(t*4.8))));c.cierra+=s.cara*.95+.25*L;c.hincha+=1.5*s.cara+.9*s.rema;c.ceja+=.35+1.2*s.rema;c.aprieta+=.45*s.pat*(1-L)*(1-s.rema)
  // De las manos: donde las tiene quien enseña, visto desde aquí.
  const d=o.dan;if(d&&d.k>.01&&L<.5)for(const q of [-1,1])c.enRaiz(q,d.k*(1-2*L),[q*.135,d.y,d.z],[-q*.05,.04,1],[0,-1,.1],[1,-.2,-.5],{agarre:.5,estira:.14})}
}
