// Bañarse: saltar olas de la mano, salpicarse, estar en remojo charlando, no decidirse a entrar, flotar, hacer
// el pino. El agua es M.mar (vivo/agua.js): cuánto sube aquí y cuánto falta para la próxima ola.
import {colchoneta as hinchable,flotador} from '../ajuar.js'
import {idioma} from '../holas.js'
import {ve} from './util.js'
const {sin,cos,atan2,PI,max,min,abs,hypot,random,exp}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),pulso=(u,a,b,c,d)=>sv((u-a)/(b-a))*(1-sv((u-c)/(d-c))),mez=(a,b,f)=>a+(b-a)*f
const DICHO={ // lo que dice quien ya está dentro, y quien no piensa entrar
 dentro:{ca:'Un cop a dins, és boníssima!',es:'¡Una vez dentro está buenísima!',nl:'Als je erin bent is het heerlijk!',de:'Wenn man drin ist, ist es herrlich!',fr:'Une fois dedans, elle est bonne !',en:"It's lovely once you're in!",it:'Una volta dentro è bellissima!',eu:'Barruan goxo-goxo dago!',da:'Dejligt, når man først er i!'},
 helada:{ca:'És gelada!',es:'¡Está helada!',nl:'IJskoud!',de:'Eiskalt!',fr:'Elle est glacée !',en:"It's freezing!",it:'È gelata!',eu:'Izoztuta dago!',da:'Iskoldt!'},
 manana:{ca:'Demà, si de cas.',es:'Mañana, si eso.',nl:'Morgen misschien.',de:'Morgen vielleicht.',fr:'Demain, peut-être.',en:'Tomorrow, perhaps.',it:'Domani, magari.',eu:'Bihar, agian.',da:'I morgen, måske.'},
 reto:{ca:"A que no t'atreveixes?",es:'¿A que no te atreves?',nl:'Durf jij ook?',de:'Traust du dich?',fr:"T'es cap ?",en:"Bet you won't!",it:'Hai paura, eh?',eu:'Ausartzen zara?',da:'Tør du?'},
 ola:{ca:'¡¡Onadaaa!!',es:'¡¡Olaaa!!',nl:'Gooolf!!',de:'Weeelle!!',fr:'Vaaague !!',en:'Waaave!!',it:'Ondaaa!!',eu:'Olatuaaa!!',da:'Bøøølge!!'},
 otra:{ca:'Una altra, una altra!',es:'¡Otra, otra!',nl:'Nog een keer!',de:'Noch mal, noch mal!',fr:'Encore, encore !',en:'Again, again!',it:'Ancora, ancora!',eu:'Beste bat!',da:'En gang til!'},
 gorro:{ca:'Quin barret!',es:'¡Qué sombrero!',nl:'Mooie hoed!',de:'Schicker Hut!',fr:'Joli chapeau !',en:'Nice hat!',it:'Che cappello!',eu:'Hori da kapela!',da:'Flot hat!'},
 fria:{ca:'Aaah! És freda!',es:'¡Aaah! ¡Está fría!',nl:'Aaah! Koud!',de:'Aaah! Kalt!',fr:'Aaah ! Elle est froide !',en:"Aaah! It's cold!",it:'Aaah! È fredda!',eu:'Aaah! Hotza dago!',da:'Aaah! Koldt!'},
 oye:{ca:'Ep, ep, ep!',es:'¡Eh, eh, eh!',nl:'Hé, hé, hé!',de:'He, he, he!',fr:'Hé, hé, hé !',en:'Hey, hey, hey!',it:'Ehi, ehi, ehi!',eu:'Aizu, aizu!',da:'Hov, hov, hov!'},
 pagas:{ca:'Me la pagaràs!',es:'¡Me las pagarás!',nl:'Dat krijg je terug!',de:'Das kriegst du zurück!',fr:'Tu me le paieras !',en:"I'll get you for that!",it:'Me la pagherai!',eu:'Ordainduko didazu!',da:'Det får du igen!'},
 mira:{ca:"M'has vist?",es:'¿Me has visto?',nl:'Zag je dat?',de:'Hast du das gesehen?',fr:"T'as vu ?",en:'Did you see that?',it:'Hai visto?',eu:'Ikusi duzu?',da:'Så du det?'}}
export const di=(o,G,que,cada=26)=>{if(G.t-(o.voz??-99)<cada)return false;o.voz=G.t;G.dice(o,DICHO[que][idioma(o.ficha.id)],{dur:2});return true}
const gira=(o,a,dt,G,v=6)=>{const r=o.actor.root.rotation;r.y=G.vuelta(r.y+lim(G.vuelta(a-r.y)*9,-v,v)*dt)}
// Lo que se moja al salir del agua gotea.
export const gotea=(o,G,n=7,y=.95)=>{if(o.dc<20)G.M.motas({x:o.p.x,y:o.p.y+o.actor.altura*y,z:o.p.z},{n,color:['#eafcff','#bfe9f2','#ffffff'],vel:.55,sube:.5,cae:6.5,roza:.5,dur:.5,tam:.014,crece:1,suave:0,ancho:.16,alfa:.95})}
const agua=(o,G)=>G.M.mar.altura(o.p.x,o.p.z)-o.p.y // cuánto cubre, en metros desde los pies

// ── Saltar olas ──
// Se las ve venir, se agacha y salta justo a tiempo. Una de cada cinco le pilla. Con `mano`, van cogidos.
const AIRE=.54
export const olas={
 lluvia:'igual',silueta:'pie',mancha:null,lejos:4.2,saluda:false,
 prepara(o,G){
  o.s={viene:0,carga:0,aire:0,h:0,cae:9,rie:0,pilla:0};o.fase='espera';o.v=0;o.H=o.q.upa&&o.ficha.nino?.44:o.ficha.nino?.30+.08*o.az(3):.10;o.antes=.10+.07*o.az(4);o.base=[o.q.x,o.q.z];o.dan=[null,null];G.M.mar.entra(o);o.vista=[0,.1]},
 quita(o,G){G.M.mar.sale(o)},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,s=o.s,q=o.p,f=mar.falta(q.x,q.z);o.cubre=agua(o,G)
  s.cae+=dt
  if(o.fase==='espera'){
   s.viene=sv((1.55-f)/.75)*(f<2?1:0);s.carga=sv((o.antes+.30-f)/.24)*(f<2?1:0)
   if(f<o.antes){o.v=0;s.carga=0;if(random()<(o.q.upa||!o.ficha.nino?0:.2)){o.fase='pilla';s.pilla=0.001;mar.gotas(q.x,q.z+.2,.55,12,PI,2.4);G.suena(o,'charco',{hasta:15,tono:.95})}else o.fase='salta'}
  }else if(o.fase==='salta'){
   o.v+=dt/(AIRE*(o.q.upa?1.3:1));s.viene=G.hacia(s.viene,0,6,dt);s.h=4*o.v*(1-o.v)*o.H;s.aire=sin(PI*lim(o.v));s.rie=1
   if(o.v>=1){o.fase='cae';s.h=s.aire=0;s.cae=0;if(o.ficha.nino){mar.onda(q.x,q.z,.17,1.35,.95,.85,.10+.2*o.H);mar.onda(q.x,q.z,.10,.8,1.2,.6);mar.gotas(q.x,q.z,.34+.5*o.H,13);G.suena(o,'charco',{hasta:15,tono:.9+.3*o.az(5),fuerza:.8});gotea(o,G,6)}}
  }else if(o.fase==='pilla'){s.pilla+=dt/2.1;s.viene=G.hacia(s.viene,0,9,dt);if(s.pilla>=1){s.pilla=0;o.fase='cae';s.rie=.8}}
  else if(s.cae>.9&&f>1.7)o.fase='espera'
  if(o.fase!=='salta'){s.rie=max(0,s.rie-dt*.42);s.h=0;s.aire=0}
  // La ola empuja un poco hacia la arena y luego se recupera el sitio.
  o.z=G.hacia(o.z||0,o.fase==='pilla'?-.34:o.fase==='cae'&&s.cae<.8?-.13:0,2.2,dt);q.z=o.base[1]+o.z;q.y=M.suelo(q.x,q.z)
  const m=G.mates(o)[0];o.vista[0]=G.hacia(o.vista[0],s.rie>.35&&m&&o.fase!=='salta'?lim(atan2(m.p.x-q.x,m.p.z-q.z),-1.25,1.25):.25*sin(o.t*.5+o.n),5,dt)
  // El punto donde se dan la mano sale igual para los dos.
  o.dan[0]=o.dan[1]=null;if(o.q.mano)for(const p of G.mates(o)){const dx=p.p.x-q.x;if(abs(dx)>.95||!p.s)continue;const alto=u=>u.p.y+u.actor.altura*(.62+.10*u.s.viene-.13*u.s.carga+.18*u.s.aire)+u.s.h*.9
   o.dan[dx<0?0:1]=[dx/2,(alto(o)+alto(p))/2-q.y,(p.p.z-q.z)/2+.09+.05*(s.viene+p.s.viene)/2]}},
 hace(c,t,dt,J,o){
  const s=o.s,bota=abs(sin(t*7.5)),cae=exp(-s.cae*6.5),n=o.n,p=s.pilla,golpe=p>0?exp(-p*7):0,seca=pulso(p,.22,.34,.72,.92)
  c.salto+=s.h+.020*s.viene*(1-s.carga)*bota*(o.ficha.nino?1:.2);c.baja+=.115*s.carga+.075*cae*(s.cae<.9?1:0)+.05*golpe;c.talones+=.6*s.viene*bota+s.aire
  c.tx+=.20*s.carga-.10*s.aire+.13*cae-.34*golpe+.10*seca;c.fondo-=.03*s.carga+.06*golpe;c.hx+=-.16*s.viene+.10*s.carga-.30*golpe+.16*seca;c.tz+=.06*sin(t*9)*cae
  c.contenta+=.7;c.ceja+=.5*s.viene+.8*s.aire;c.risa=max(c.risa||0,lim(s.rie)*(.55+.45*abs(sin(t*4.2+n))));c.cierra+=.95*golpe+.9*seca;c.aprieta+=.7*golpe+.3*s.carga;c.hincha+=.5*pulso(p,.04,.10,.18,.24)
  for(const k of [-1,1]){
   const d=o.dan[k<0?0:1];if(d&&seca<.05){c.enRaiz(k,1,d,[k*.55,-.25+.8*s.aire,.55],[0,-.25,-1],[1,-.5,-.3],{agarre:.62,estira:.14});continue}
   const v=s.viene*(1-s.carga),q=s.carga,a=s.aire,b=cae*(s.cae<.9?1:0)
   if(v>.01)c.libre(k,v,[.34,-.10+.10*bota,.44],[-.30,.80,.35],[-.75,.0,-.4],[1,-.7,-.3],{agarre:.7})
   if(q>.01)c.libre(k,q,[.52,-.55,-.46],[.2,-.75,-.55],[-.9,0,.2],[.6,-.2,-1],{agarre:.4})
   if(a>.01)c.libre(k,a,[.44,.80,.12],[.15,.96,.05],[-.2,0,1],[1,.2,-.3],{agarre:.02,abre:.7})
   if(b>.01)c.libre(k,b,[.80,-.02+.16*sin(t*13+k),.25],[.92,.05,.30],[0,-1,.1],[.4,-.7,-.5],{agarre:.05,abre:.5})
   if(seca>.01)c.cabeza(k,seca,[.060,-.02+.018*sin(t*13),.258],[-.55,.78,-.10],[0,0,-1],[1,-.6,.2],{agarre:.30})}}
}

// ── Guerra de agua ──
// Dos, cara a cara, por turnos. El primero del grupo lleva la cuenta. Con quien juega, los lleva mar/guerra.js:
// `e.manda` para la cuenta, `dest` es a dónde ir, `mira` a quién dar la cara, y `s` lo que les pasa (calado, salta, senala).
const TIRA=.86
export function salpicar(o,meta,lento=1){const s=o.s;s.k=0;s.meta=meta;s.lado=-s.lado;s.lento=lento}
export const salpica={
 lluvia:'igual',silueta:'pie',mancha:null,prefiere:9,lejos:5.5,saluda:false,
 prepara(o,G){o.s={k:-1,tapa:0,W:0,lado:o.az(3)<.5?-1:1,rie:.3,meta:null,hy:1,lento:1,calado:-1,fuerte:0,salta:-1,senala:0,apunta:0};o.base=[o.q.x,o.q.z];o.dest=o.mira=null;if(o.q.jefe)o.e={quien:0,t:.6+o.az(4),n:0,harto:0,va:0};G.M.mar.entra(o,{fuerza:.5});o.vista=[0,.05]},
 quita(o,G){G.M.mar.sale(o)},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,s=o.s,q=o.p,rival=G.mates(o)[0],D=o.dest||o.base,dx=D[0]-q.x,dz=D[1]-q.z,dd=hypot(dx,dz)
  if(dd>.015){const v=min(dd,(o.dest?1.7:1)*sv(dd/.35+.15)*dt);q.x+=dx/dd*v;q.z+=dz/dd*v;q.y=M.suelo(q.x,q.z);o.pose.speed=v/dt;o.pose.walked+=v}else o.pose.speed=0
  o.cubre=agua(o,G)
  if(o.e&&rival&&!o.e.manda){const e=o.e;e.harto=max(0,e.harto-dt)
   if((e.t-=dt)<0){const L=[o,rival],a=L[e.quien],b=L[1-e.quien];if(a.s.k<0){salpicar(a,b);e.quien=1-e.quien;e.n++;const racha=e.n%9>5;e.t=racha?.42+.2*random():1.05+.6*random();if(e.n%9===0){e.t=3.4+2*random();o.s.rie=rival.s.rie=1.6}}}}
  if(s.k>=0){const a=s.k,b=s.k+=dt/TIRA*(s.k<.30?s.lento:1),m=s.meta,p=m?.p||q,g=atan2(p.x-q.x,p.z-q.z);gira(o,g,dt,G,9);const pasa=u=>a<u&&b>=u
   if(pasa(.26)&&m?.s){m.s.tapa=.75;m.s.hy=random()<.5?-1:1}
   if(pasa(.36))G.suena(o,'charco',{hasta:17,tono:1.05+.25*random(),fuerza:.9})
   for(const u of [.36,.43,.50,.57])if(pasa(u)){const l=(u-.46)*s.lado*-2.2,x=q.x+sin(g)*.40+cos(g)*l,z=q.z+cos(g)*.40-sin(g)*l;mar.gotas(x,z,.60+.5*abs(u-.46),10,g+l*.5,.80);M.motas({x:x+sin(g)*.1,y:q.y+o.cubre+.12,z:z+cos(g)*.1},{n:7,color:['#ffffff','#dff8fb'],vel:1.6,sube:2.1,cae:6.8,roza:.7,dur:.60,tam:.0115,crece:1.3,suave:.15,ancho:.18,alfa:.9,dir:[sin(g)*.95,cos(g)*.95]});if(u===.43)mar.onda(x,z,.12,1.1,.7,.8)}
   if(pasa(.74)){s.rie=1.2;if(m?.s){m.s.rie=1.3;gotea(m,G,8)}m?.moja?.(o)}
   if(b>=1)s.k=-1}
  else{const R=o.mira||rival?.p;if(R)gira(o,atan2(R.x-q.x,R.z-q.z),dt,G,o.mira?8:4)}
  if(s.calado>=0){const a=s.calado,b=s.calado+=dt/1.25;s.k=-1;s.tapa=0;if(b>.46&&b<.84&&(o.gt=(o.gt||0)-dt)<0){o.gt=.05;gotea(o,G,2)}if(a<.86&&b>=.86)s.rie=1.3;if(b>=1)s.calado=-1}
  if(s.salta>=0){const a=s.salta,b=s.salta+=dt/.82;if(b>=1){s.salta=-1;s.rie=1.6;mar.chapuzon(q.x,q.z,.3)}}
  s.apunta=G.hacia(s.apunta,s.senala,7,dt)
  s.tapa=max(0,s.tapa-dt);s.W=G.hacia(s.W,s.tapa>0?1:0,s.tapa>0?16:7,dt);s.rie=max(0,s.rie-dt*.7)
  o.vista[0]=0},
 hace(c,t,dt,J,o){
  const s=o.s,u=s.k,W=s.W,h=o.cubre||.4,L=s.lado,n=o.n
  if(u>=0){const pre=pulso(u,0,.24,.34,.48),b=sv((u-.32)/.26),w=sv(u/.14)*(1-sv((u-.72)/.28))*(1-W)
   c.ty+=(L*.62*pre-L*.40*b*w);c.cadera+=L*.18*pre-L*.12*b*w;c.tx+=.34*pre+.20*w*(1-b);c.baja+=.060*pre+.02*w;c.fondo-=.05*pre;c.hx-=.16*pre;c.hy-=L*.40*pre-L*.26*b*w;c.sesga+=.6*pre
   for(const k of [-1,1])c.enRaiz(k,w,[mez(L*.30+k*.085,-L*.13+k*.10,b),h+.02-.06*sin(PI*b)+.44*b*b,mez(-.02,.36,b)],[mez(L*.35,-L*.2,b),mez(-.65,.75,b),.65],[mez(-L*.2,0,b),mez(.1,.4,b),1],[1,-.4,-.5],{agarre:.10,abre:.15,estira:.10})}
  if(W>.004){c.hy+=s.hy*.52*W;c.hx+=.20*W;c.tx-=.08*W;c.ty+=s.hy*.20*W;c.sube+=.030*W;c.baja+=.045*W;c.cierra+=W;c.aprieta+=.55*W
   for(const k of [-1,1])c.cabeza(k,W,[.095,.015+.02*k,.300],[-.18,.94,-.05],[0,.05,1],[1,-.5,.25],{agarre:.06,abre:.5})}
  // Le has dado de lleno: el golpe, el pasmo y a sacudirse.
  const z=s.calado,sa=s.salta,ap=s.apunta;let libre=1
  if(z>=0){const g=exp(-z*11)*sv(z/.03),pa=pulso(z,.05,.14,.40,.50),q=pulso(z,.44,.52,.78,.90),w=sin(t*42);libre=1-max(pa,q)
   c.tx+=(-.34*g)*s.fuerte-.07*pa+.18*q;c.hx+=-.34*g-.05*pa+.12*q;c.hy+=.55*q*w;c.ty+=.16*q*w;c.sube+=.04*pa;c.baja+=.05*g+.05*q;c.cierra+=max(g>.06?1:0,q);c.aprieta+=.9*g+.4*q;c.ceja+=1.1*pa;c.hincha+=.4*g
   for(const k of [-1,1])c.libre(k,pa,[.72,.02+.05*sin(t*19+k),.22],[.62,-.42,.45],[0,-1,0],[1,.3,-.4],{agarre:.02,abre:.8})}
  if(sa>=0){const v=sin(PI*lim(sa));c.salto+=4*lim(sa)*(1-lim(sa))*.46;c.talones+=v;c.ceja+=.8*v;libre*=1-v;for(const k of [-1,1])c.libre(k,v,[.44,.80,.12],[.15,.96,.05],[-.2,0,1],[1,.2,-.3],{agarre:.02,abre:.7})}
  if(ap>.01){libre*=1-ap;c.tx+=.10*ap;c.libre(-1,ap,[-.05,.06+.03*sin(t*7),.93],[-.04,.04,1],[-.5,-.8,0],[1,-.5,-.2],{indice:1,agarre:.9});c.libre(1,ap,[.10,-.62,.34],[-.75,-.2,.5],[-.3,.2,-1],[1,-.1,-.5],{agarre:.2})}
  // En la espera, las manos en el agua, listas.
  const r=(1-W)*(u>=0?0:1)*libre*sv((h-.12)/.16);if(r>.01){c.baja+=.018*r;c.tx+=.07*r;for(const k of [-1,1])c.enRaiz(k,r,[k*(.215+.03*sin(t*2.1+k+n)),h+.045+.02*sin(t*3+k),.20],[k*.15,-.45,.85],[-k*.5,-.75,.1],[1,-.3,-.5],{agarre:.15,abre:.3})}
  c.contenta+=.9;c.ceja+=.35;c.risa=max(c.risa||0,lim(s.rie)*(1-W)*(.6+.4*abs(sin(t*4.4+n))))}
}

// ── En remojo: el corro que se mete hasta el pecho a charlar y ahí se queda ──
export const remojo={
 lluvia:'igual',silueta:'pie',mancha:null,lejos:6,manoLibre:-1,
 prepara(o,G){o.s={sube:0,rie:0};if(o.q.jefe)o.e={quien:0,t:2+3*o.az(3)};G.M.mar.entra(o,{puntos:[[0,0,.32]],fuerza:.46});o.vista=[0,0]},
 quita(o,G){G.M.mar.sale(o)},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,s=o.s,q=o.p,f=mar.falta(q.x,q.z),L=[o,...G.mates(o)],j=L.find(p=>p.q.jefe);o.cubre=agua(o,G)
  const sube=f<.42?sv((.42-f)/.36):f>mar.SERIE-.75?1-sv((mar.SERIE-f-.05)/.65):0;s.sube=G.hacia(s.sube,sube,14,dt)
  if(f>mar.SERIE-.3&&s.ola!==1){s.ola=1;s.rie=.8+.6*random();if(random()<.5)gotea(o,G,3,.8)}else if(f<2)s.ola=0
  s.rie=max(0,s.rie-dt*.75)
  if(o.e&&(o.e.t-=dt)<0){o.e.t=2.6+3.4*random();o.e.quien=(o.e.quien+1+(random()*max(1,L.length-1)|0))%L.length}
  const e=j?.e,todos=[j,...(j?G.mates(j):[])],quien=e?todos[e.quien%todos.length]:null,yo=quien===o;o.habla=G.hacia(o.habla||0,yo?1:0,4,dt);o.pose.action=yo&&!(o.cerca>.4)?'talk':'idle'
  const m=yo?todos[(e.quien+1+(o.t*.35|0))%todos.length]:quien;if(m&&m!==o)o.vista[0]=G.hacia(o.vista[0],lim(G.vuelta(atan2(m.p.x-q.x,m.p.z-q.z)-o.actor.root.rotation.y),-1.2,1.2),4,dt);o.vista[1]=0},
 replica(o){return DICHO.dentro[idioma(o.ficha.id)]},
 alLlegar(o,G){if(o.az(6)<.6)di(o,G,'dentro',40)},
 hace(c,t,dt,J,o){
  const s=o.s,h=o.cubre||.85,u=s.sube,g=o.habla||0,n=o.n
  c.salto+=.085*u;c.talones+=u;c.sube+=.035*u;c.hx-=.13*u;c.ceja+=.7*u;c.tx-=.05*u
  c.contenta+=.6+.3*u;c.risa=max(c.risa||0,lim(s.rie)*(.5+.5*abs(sin(t*4+n))));c.lado+=.012*sin(t*.9+n)
  for(const k of [-1,1]){const a=t*1.15+(k>0?0:.7)+n,cuenta=k<0?g*(1-u):0
   c.enRaiz(k,1-cuenta,[k*(.36+.07*sin(a)),h+.022+.19*u,.17+.10*cos(a)],[k*.55,.05+.3*u,.80],[0,-1,.05],[1,-.15,-.55],{agarre:.06,abre:.35,estira:.06})
   // Quien habla saca una mano y la mueve al compás.
   if(cuenta>.01)c.libre(k,cuenta,[.42+.06*sin(t*3.1),.10+.10*sin(t*4.3+n),.60],[-.05,.70+.25*sin(t*4.3),.55],[-.55,.45,.15],[1,-.7,-.2],{agarre:.12,abre:.35})}
  c.hx+=.05*g*sin(t*4.3+n)}
}

// ── Quien no se decide a entrar ──
// Un paso por ola, de puntillas y con los codos en alto. Cuando le llega a la cintura, sale corriendo y disimula.
export const indeciso={
 lluvia:'igual',silueta:'pie',mancha:null,lejos:4.4,
 prepara(o,G){o.fase='entra';o.meta=.45+.4*o.az(3);o.s={susto:0,nuca:-1,aire:0};o.tf=0;G.M.mar.entra(o,{puntos:[[0,0,.19]],fuerza:.42});o.vista=[0,.2];o.p.z=G.M.mar.orilla(o.p.x)+o.meta},
 quita(o,G){G.M.mar.sale(o)},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,s=o.s,q=o.p,f=mar.falta(q.x,q.z),d=mar.hondo(q.x,q.z),S=mar.SERIE;o.tf+=dt;let susto=0
  if(o.fase==='entra'){
   susto=d<-.3?0:f<.55?sv((.55-f)/.4):f>S-.95?1-sv((S-f-.45)/.5):0
   if(f>S-.25&&!o.ola){o.ola=1;if(o.meta>1.22){o.fase='huye';o.tf=0;di(o,G,'helada',12);mar.gotas(q.x,q.z,.5,10);G.suena(o,'charco',{hasta:14})}}
   else if(f<2.6&&f>1&&o.ola){o.ola=0;o.meta+=.13+.10*random();if(random()<.6)s.nuca=0}
   ve(o,o.q.x,mar.orilla(o.q.x)+o.meta,.34,dt,0,G);o.vista[1]=.22}
  else if(o.fase==='huye'){const x=o.q.x+.5,D=ve(o,x,mar.orilla(x)-2.3,2.25,dt,o.tf<.12?0:PI,G);susto=.8;if((o.pies=(o.pies||0)-dt)<0&&d>-1){o.pies=.17;mar.gotas(q.x,q.z,.34,5);mar.onda(q.x,q.z,.07,.8,.6,.7);G.suena(o,'charco',{hasta:12,tono:1.2,fuerza:.5})}if(D<.12){o.fase='disimula';o.tf=0;o.mira=0}}
  else{gira(o,o.tf<1?PI*.75:.12,dt,G,3.4);o.vista[1]=0;o.vista[0]=1.0*sin(o.tf*1.5);if(o.tf>1.7&&!o.dijo){o.dijo=1;di(o,G,'manana',12)}if(o.tf>5.2){o.fase='entra';o.dijo=0;o.meta=.35}}
  if(s.nuca>=0){s.nuca+=dt/1.9;if(s.nuca>=1)s.nuca=-1}
  s.susto=G.hacia(s.susto,susto,susto>s.susto?15:5,dt);if(o.fase==='entra')o.vista[0]=.3*sin(o.t*.4+o.n)},
 replica(o){return DICHO.helada[idioma(o.ficha.id)]},
 hace(c,t,dt,J,o){
  const s=o.s,u=s.susto,n=s.nuca*(u<.3?1:1),q=o.fase==='disimula'?pulso(o.tf,.8,1.3,4.6,5.2):0
  c.talones+=1.0*u*(o.pose.speed<.4?1:0);c.sube+=.050*u;c.tx-=.07*u;c.hx-=.05*u;c.ceja+=.85*u;c.aprieta+=.95*u;c.hincha+=.25*u;c.tz+=.035*sin(t*17)*u;c.fondo-=.02*u
  if(u>.004)for(const k of [-1,1])c.libre(k,u,[.60,.20+.05*sin(t*15+k),.26],[.10,-.55,.75],[-.1,-.9,-.3],[1,.55,-.35],{agarre:.10,abre:.6})
  // Mojarse la nuca, que se entra mejor.
  if(n>=0&&u<.6){const b=pulso(n,0,.18,.26,.42)*(1-u),m=pulso(n,.36,.52,.86,1)*(1-u);c.tx+=.42*b;c.baja+=.11*b;c.fondo-=.06*b;c.hx-=.10*b-.20*m;if(b>.01)c.libre(-1,b,[.06,-.90,.52],[-.05,-.90,.42],[-.4,.1,.9],[.8,-.3,-.7],{agarre:.35});if(m>.01)c.cabeza(-1,m,[.055,-.195+.02*sin(t*9),-.185],[-.78,.36,-.35],[-.15,.05,1],[1,.45,-.1],{agarre:.22});c.cierra+=.8*m}
  if(q>.01){for(const k of [-1,1])c.tronco(k,q,.052,1.42,[-.10,-.38,.92],[1,-.05,-.50],{agarre:.12});c.tx-=.05*q;c.tararea+=q}
  c.contenta+=.15+.2*q}
}

// ── Lo que flota va con la ola: sube, se inclina y deriva alrededor de su sitio ──
function flota(o,dt,G,{alto=0,largo=.62,ancho=.30,deriva=.8,gira=.35,sube=0}={}){
 const M=G.M.mar,r=o.actor.root,t=G.K.t+o.n*7.3,x=o.q.x+deriva*sin(t*.11)+(o.ex||0),z=o.q.z+deriva*.7*sin(t*.083+1)+(o.ez||0),g=o.g=o.q.a+gira*sin(t*.061)+(o.eg||0),sx=sin(g),cz=cos(g)
 const de=M.altura(x+sx*largo,z+cz*largo),at=M.altura(x-sx*largo,z-cz*largo),iz=M.altura(x+cz*ancho,z-sx*ancho),dr=M.altura(x-cz*ancho,z+sx*ancho)
 o.y=G.hacia(o.y??(de+at)/2,(de+at+iz+dr)/4,9,dt);r.rotation.order='YXZ';r.rotation.set(-atan2(de-at,2*largo)*.9,g,atan2(iz-dr,2*ancho)*.7+(o.vuelco||0));r.position.set(x,o.y+alto+sube,z)}
const acaba=(o,G)=>{G.M.mar.sale(o);const r=o.actor.root.rotation;r.set(0,r.y,0,'XYZ')}
// En la colchoneta, tomando el sol con una mano en el agua. Y si alguien se acerca con malas intenciones, al agua:
// se tambalea, vuelca, sale por el otro lado chorreando, contesta con un manotazo y vuelve a subirse.
// Los tiempos de `s.v`, que no arranca hasta que vuelca. Los usa también mar/colchoneta.js.
export const VUELCO={PASA:.80,VUELTA:1.18,SALE:2.0,DEVUELVE:3.5,LLEGA:3.86,ENDEREZA:4.35,SUBE:5.05,ECHA:5.62}
const {PASA,VUELTA,SALE,DEVUELVE,LLEGA,ENDEREZA,SUBE,ECHA}=VUELCO
// Un empujón por debajo, desde el lado de `quien`. Los que llegan cuando ya sube cuentan más. A la que pasa, no hay vuelta atrás.
export function empujar(o,G,quien,{al,moja,fuerza=1,abre=0}={}){
 const s=o.s;if(s.v>=0||s.harta>0)return false;const g=o.actor.root.rotation.y
 if(!(s.n>0)){s.l=(quien.x-o.p.x)*cos(g)-(quien.z-o.p.z)*sin(g)>0?1:-1;s.n=0;const p=o.pose.postura;p.brazos='cruz';p.duerme=false;p.cosa=null}
 s.n++;s.quien=quien;s.al=al;s.moja=moja;s.abre=abre;s.quieta=0;s.rv=max(s.rv,0)+(2.6+.75*s.n)*fuerza;G.suena(o,'goma',{hasta:20,tono:.95+.08*s.n,fuerza:.9});G.M.mar.gotas(o.p.x+cos(g)*s.l*.4,o.p.z-sin(g)*s.l*.4,.36,6)
 if(s.n===2)di(o,G,'oye',2);return true}
// Se mece como lo que es: un flotador con alguien encima.
function mecer(o,dt,G){
 const s=o.s;s.quieta+=dt;s.rv+=(-34*sin(s.ro)-1.0*s.rv)*dt;s.ro+=s.rv*dt;o.vuelco=s.l*s.ro;s.susto=G.hacia(s.susto,min(1,abs(s.ro)*2.2+abs(s.rv)*.12),9,dt)
 if(s.ro>PASA){s.v=PASA;s.rv=max(1.6,s.rv*.6);G.suena(o,'goma',{hasta:22,tono:.8});return}
 if(s.quieta>2.6&&abs(s.ro)<.05&&abs(s.rv)<.3){s.n=0;s.ro=s.rv=0;o.vuelco=0;tumba(o,G,1.1)}}
// La colchoneta suelta sigue flotando con las mismas cuentas que cuando lleva a alguien.
function vuelco(o,dt,G){
 const s=o.s,M=G.M,mar=M.mar,a=s.v,b=s.v+=dt,pasa=u=>a<u&&b>=u,l=s.l,r=o.actor.root,q=s.quien
 if(s.ro<PI){// Se queda un instante de canto y cae.
  const r0=s.ro;s.v=PASA;s.rv=min(15,s.rv+34*sin(min(s.ro-.55,PI/2))*dt);s.ro=min(PI,s.ro+s.rv*dt);o.vuelco=l*s.ro;flota(o,dt,G,{alto:.13*sin(s.ro),gira:.6})
  if(r0<2.2&&s.ro>=2.2){mar.chapuzon(o.p.x,o.p.z,.95);mar.gotas(o.p.x,o.p.z,.95,22);G.suena(o,'chof',{hasta:26,fuerza:1.2,tono:.85});if(o.d<5)M.golpe(.06)}
  if(s.ro>=PI){// Lo de encima ya está debajo: a partir de aquí van cada uno por su lado.
   s.v=VUELTA;G.descuelga(o,o.mat);const m=new G.T.Group();o.mat.position.set(0,-.045,-.06);m.add(o.mat);m.name='Colchoneta suelta';G.K.scene.add(m);o.cosas.push(m);o.tabla={q:o.q,n:o.n,actor:{root:m},ex:o.ex||0,ez:o.ez||0,eg:o.eg||0,vuelco:l*PI};o.vuelco=0;o.pose.postura=null;mar.sale(o);G.suena(o,'burbujas',{hasta:14,fuerza:1.2})}
   else return}
 const T=o.tabla,m=T.actor.root,suelta=()=>flota(T,dt,G,{alto:-.02*sin(PI*lim((s.v-SUBE)/.3)),gira:.6})
 T.vuelco=s.v<ENDEREZA?l*PI:l*PI*(1-sv((s.v-ENDEREZA)/.42));suelta()
 if(pasa(ENDEREZA+.32)){mar.chapuzon(m.position.x,m.position.z,.42);G.suena(o,'charco',{hasta:18,fuerza:1})}
 const g=T.g??m.rotation.y,cx=m.position.x,cz=m.position.z,D=.86,X=cx-cos(g)*l*D,Z=cz+sin(g)*l*D,mira=atan2(q.x-X,q.z-Z)+(s.abre||0),haciaTabla=atan2(cx-X,cz-Z),f=max(M.suelo(X,Z),mar.altura(X,Z)-o.actor.altura*.52)
 r.rotation.order='YXZ'
 if(s.v<SUBE){
  const u=lim((s.v-SALE)/.42),sale=s.v<SALE?0:1+1.9*(u-1)**3+.9*(u-1)**2
  s.g=s.g==null||s.v<SALE?mira:G.vuelta(s.g+lim(G.vuelta((s.v<ENDEREZA-.25?mira:haciaTabla)-s.g)*7,-6,6)*dt);r.rotation.set(0,s.g,0);r.position.set(X,f-1.05*(1-sale),Z);o.cubre=mar.altura(X,Z)-r.position.y
  if(s.v<SALE&&(s.bu=(s.bu||0)-dt)<0){s.bu=.16;mar.onda(X+(random()-.5)*.3,Z+(random()-.5)*.3,.05,.4,.7,.7)}
  if(pasa(SALE)){mar.chapuzon(X,Z,.62);mar.entra(o,{puntos:[[0,0,.30]],fuerza:.46});G.suena(o,'chof',{hasta:20,fuerza:.9,tono:1.1});gotea(o,G,14,1)}
  if(s.v>SALE&&s.v<3.6&&(s.go=(s.go||0)-dt)<0){s.go=s.v>2.75&&s.v<3.15?.04:.14;gotea(o,G,s.v>2.75&&s.v<3.15?3:1,1)}
  if(s.v>2.34&&s.v<2.72&&o.dc<26){const c=o.actor.cabeza.localToWorld((o.w||(o.w=new G.T.Vector3())).set(0,-.075,.27));if(pasa(2.36))G.suena(o,'chorrito',{hasta:14,fuerza:1});M.motas({x:c.x,y:c.y,z:c.z},{n:1,color:['#ffffff','#d9f6fb'],vel:.12,dir:[sin(s.g)*8,cos(s.g)*8],sube:1.5,cae:6.8,roza:.2,dur:.6,tam:.017,crece:1.1,suave:0,ancho:.012,alfa:.95})}
  if(pasa(3.02)){di(o,G,'pagas',2);s.rie=1}
  if(pasa(DEVUELVE+.16)){const x=X+sin(s.g)*.42,z=Z+cos(s.g)*.42;mar.gotas(x,z,.95,20,s.g,.8);M.motas({x,y:mar.altura(x,z)+.12,z},{n:22,color:['#ffffff','#dff8fb'],vel:1,dir:[sin(s.g)*4,cos(s.g)*4],sube:2.5,cae:7,roza:.9,dur:.6,tam:.017,crece:1.2,suave:.12,ancho:.14,alfa:.95});G.suena(o,'charco',{hasta:20,fuerza:1.2})}
  if(pasa(LLEGA)){s.al?.(o);if(s.moja)s.moja(o);else if(o.d<3.4&&G.K.p===q){G.K.mojar(1);M.golpe(.04)}}
  o.vista[0]=s.v<ENDEREZA-.2?0:0}
 else{// Un brinco, de barriga, y a darse la vuelta.
  const u=lim((s.v-SUBE)/(ECHA-SUBE)),v=sv(u),w=mar.altura(cx,cz)
  if(pasa(SUBE)){mar.sale(o);G.postura(o,'bocabajo',{y:.052/(r.scale.y||1)},.34);G.suena(o,'charco',{hasta:16,tono:1.1})}
  s.g=G.vuelta(s.g+G.vuelta(g-s.g)*(1-exp(-9*dt)));r.rotation.set(0,s.g,0);r.position.set(mez(X,cx,v),mez(f,w,v)+.52*sin(PI*u),mez(Z,cz,v));o.cubre=0
  if(pasa(ECHA)){// Vuelve a ser una sola cosa.
   mar.chapuzon(cx,cz,.6);G.suena(o,'chof',{hasta:20,fuerza:.8});G.suena(o,'goma',{hasta:20,tono:.8});G.descuelga(o,m);G.cuelga(o,o.mat,'raiz',0,-.045,-.06);o.ex=T.ex;o.ez=T.ez;o.eg=T.eg;o.y=null;o.tabla=null;o.vuelco=0;s.v=-1;s.g=null;s.n=s.ro=s.rv=s.susto=0;s.harta=11;s.pat=1;mar.entra(o,{puntos:[[0,.55,.30],[0,0,.36],[0,-.55,.30]],fuerza:.34,cada:2.1})
   M.luego(1.5,()=>{if(!o.fuera&&!(s.v>=0))tumba(o,G,1.3)})}}
}
// Echarse boca arriba, cada cual a su manera.
function tumba(o,G,tarda=0){const p=G.postura(o,'bocarriba',{brazos:o.az(2)<.5?'nuca':'barriga',rodilla:o.az(3)<.5?1:0,cruza:o.az(4)<.5,y:.052/(o.actor.root.scale.y||1),duerme:o.az(5)<.4&&!tarda},tarda)
 // La mano izquierda cuelga por el borde y va dejando un hilo en el agua.
 p.cosa=(J,s,w)=>{if(s<0)return false;J.mano(1,w,.42,-.035+.018*sin(J.t*1.3),-.16+.05*sin(J.t*.8),[.35,-.55,.70],[-.5,-.5,.5],[1,.3,-.4],{agarre:.2});return true}}
export const flotando={
 lluvia:'igual',tumbado:true,prefiere:7,silueta:'tumbado',viste:'toalla',mancha:null,adelanta:-.45,ojos:.24,lejos:4.6,fino:true,
 prepara(o,G){const i=o.n+(o.az(1)*6|0);o.s={v:-1,harta:0,rie:0,pat:0,n:0,ro:0,rv:0,l:1,susto:0,quieta:0};o.vista=[0,0]
  o.mat=G.cuelga(o,hinchable(i),'raiz',0,-.045,-.06);o.mat.scale.set(1.04,1,1.02)
  tumba(o,G)
  G.M.mar.entra(o,{puntos:[[0,.55,.30],[0,0,.36],[0,-.55,.30]],fuerza:.34,cada:2.1})},
 quita:acaba,mueve(o,dt,G){const s=o.s;if(s.v<0&&s.n>0)mecer(o,dt,G);if(s.v>=0)vuelco(o,dt,G);else flota(o,dt,G,{alto:0,gira:.6})},
 tick(o,dt){const s=o.s;s.harta=max(0,s.harta-dt);s.rie=max(0,s.rie-dt*.35);s.pat=max(0,s.pat-dt*.8)},
 hace(c,t,dt,J,o){
  const s=o.s,v=s.v,ji=s.rie*(.55+.45*abs(sin(t*4.3)));if(v<0&&!s.n){if(s.rie>0){c.risa=max(c.risa||0,ji);c.contenta+=s.rie}return}
  if(v<VUELTA){const u=v<0?s.susto:1;c.ceja+=1.3*u;c.contenta-=1.1*u;c.tararea+=1.0*u;c.aprieta+=(v<0?.1:.9)*u;c.hx+=.26*u;c.hy+=.3*u*s.l;return}
  // Fuera del agua: escupe, se sacude, y ya verás.
  const h=o.cubre||.85,tos=pulso(v,2.26,2.38,2.62,2.76),sac=pulso(v,2.74,2.82,3.02,3.12),W=sin(t*43),ca=pulso(v,DEVUELVE-.30,DEVUELVE,DEVUELVE+.10,DEVUELVE+.22),ti=sv((v-DEVUELVE-.06)/.14)*(1-sv((v-DEVUELVE-.36)/.24)),en=pulso(v,ENDEREZA-.30,ENDEREZA-.05,ENDEREZA+.30,ENDEREZA+.46),nada=max(0,1-max(ca,ti,en,sac*.8))
  c.hincha+=1.2*pulso(v,2.02,2.14,2.52,2.66);c.tararea+=1.1*tos;c.hx+=-.16*tos+.10*sac;c.hy+=.55*sac*W;c.ty+=.16*sac*W;c.cierra+=max(v<2.2?1:0,sac);c.ceja+=.6*pulso(v,2.2,2.3,2.7,2.8)+.5*ca;c.sesga+=.9*ca;c.risa=max(c.risa||0,ji);c.contenta+=v>2.9?1:0
  c.ty+=.42*ca-.30*ti;c.tx+=.16*ca+.05*ti
  for(const k of [-1,1]){
   if(ca>.01)c.enRaiz(k,ca,[.20+k*.10,h-.02,.10],[.3,-.5,.6],[-.2,.2,1],[1,-.4,-.5],{agarre:.1});if(ti>.01)c.enRaiz(k,ti,[-.10+k*.12,h+.42,.40],[-.2,.75,.6],[0,.4,1],[1,-.4,-.5],{agarre:.05,abre:.4})
   if(en>.01){const y=v>ENDEREZA?.30*sin(PI*lim((v-ENDEREZA)/.42)):0;c.enRaiz(k,en,[k*.20,h+.05+y,.36],[k*.1,.25,1],[0,-1,.2],[1,-.3,-.6],{agarre:.4})}
   if(nada>.01)c.enRaiz(k,nada,[k*(.36+.05*sin(t*2+k)),h+.03,.16+.05*cos(t*2.3)],[k*.55,0,.8],[0,-1,.05],[1,-.15,-.55],{agarre:.06,abre:.35})}}
}
// Hacer el muerto. Y cada tanto, la ballena.
export const muerto={
 lluvia:'igual',tumbado:true,silueta:'siesta',viste:'siesta',mancha:null,adelanta:-.45,ojos:.12,lejos:4.8,fino:true,
 prepara(o,G){G.postura(o,'bocarriba',{brazos:'cruz',rodilla:0,y:-.105/(o.actor.root.scale.y||1)},0);o.sopla=3+5*o.az(2);o.s={k:-1};G.M.mar.entra(o,{puntos:[[0,-.62,.24],[0,-.15,.34],[0,.42,.22]],fuerza:.40,cada:1.7})},
 quita:acaba,mueve(o,dt,G){flota(o,dt,G,{alto:0,gira:.8,deriva:1.1})},
 // Flotando no hay dónde apoyarse para incorporarse: solo gira la cabeza.
 tick(o,dt,G){const s=o.s,p=o.pose.postura;p.mira=0
  if(s.k<0){if((o.sopla-=dt)<0){s.k=0;o.sopla=7+6*random()}}else{const a=s.k;s.k+=dt/1.7;if(a<.36&&s.k>=.36)G.suena(o,'chorrito',{hasta:14,fuerza:1.2})
   if(s.k>.36&&s.k<.74&&o.dc<26){const c=o.actor.cabeza.localToWorld((o.w||(o.w=new G.T.Vector3())).set(0,-.075,.27));o.chorro=(o.chorro||0)+dt*46;while(o.chorro>1){o.chorro--;G.M.motas({x:c.x,y:c.y,z:c.z},{n:1,color:['#ffffff','#d9f6fb','#bfe9f2'],vel:.30,sube:2.5+.35*random(),cae:6.8,roza:.15,dur:.95,tam:.020,crece:1.1,suave:0,ancho:.012,alfa:.95})}}
   if(s.k>=1)s.k=-1}
  const h=s.k<0?0:pulso(s.k,.02,.22,.36,.72),e=s.k<0?0:pulso(s.k,.32,.38,.66,.78);p.hincha=h;p.pita=e;p.gusto=s.k>.7?1-(s.k-.7)/.3:0},
 hace(c,t,dt,J,o){const p=o.pose.postura;c.hincha+=1.1*(p.hincha||0);c.tararea+=1.2*(p.pita||0);c.contenta+=.5+.6*(p.gusto||0);c.ceja+=.5*(p.hincha||0)}
}
// Con el flotador puesto: patalea un rato, descansa dando vueltas, vuelve a patalear.
export const pato={
 lluvia:'igual',silueta:'pie',mancha:null,lejos:4.6,fino:true,ojos:.4,
 prepara(o,G){const i=o.n+(o.az(1)*6|0),e=o.actor.altura/.86;o.s={v:0,rema:0};o.rueda=G.cuelga(o,flotador(i),'raiz',0,.385*e,0);o.rueda.scale.setScalar(.98*e);o.hondo=.385*e-.008;o.t1=2*o.az(3);o.ex=o.ez=o.eg=0;G.M.mar.entra(o,{puntos:[[0,0,.38]],fuerza:.40,cada:1.6})},
 quita:acaba,mueve(o,dt,G){flota(o,dt,G,{alto:-o.hondo,largo:.26,ancho:.26,deriva:.5,gira:.9})},
 tick(o,dt,G){const s=o.s,q=o.p,g=o.actor.root.rotation.y;if((o.t1-=dt)<0){s.rema=s.rema?0:1;o.t1=s.rema?2.2+1.5*random():3+3*random();if(s.rema)o.giro=(random()-.5)*1.3}
  s.v=G.hacia(s.v,s.rema?.42:0,2.4,dt);o.ex=lim(o.ex+sin(g)*s.v*dt,-1.6,1.6);o.ez=lim(o.ez+cos(g)*s.v*dt,-.9,.9);o.eg+=((o.giro||0)*s.v*1.6+.10)*dt
  if(s.rema&&(o.pie=(o.pie||0)-dt)<0){o.pie=.19;o.p1=-(o.p1||1);const x=q.x-sin(g)*.50+cos(g)*.11*o.p1,z=q.z-cos(g)*.50-sin(g)*.11*o.p1;G.M.mar.gotas(x,z,.26,4,g+PI,2);G.M.mar.onda(x,z,.06,.6,.5,.5);if(random()<.5)G.suena(o,'charco',{hasta:9,tono:1.35,fuerza:.35})}},
 hace(c,t,dt,J,o){const s=o.s,v=lim(s.v*2.4),h=o.hondo;c.tx+=.16+.24*v;c.fondo-=.05*v;c.hx-=.12+.18*v;c.contenta+=.9;c.ceja+=.3*v;c.risa=max(c.risa||0,v*.7*(.5+.5*abs(sin(t*4+o.n))))
  const pat=sin(t*11)*v;for(const k of [-1,1]){c.enRaiz(k,1,[k*(.185-.02*v),h+.085,.215+.02*sin(t*2+k)],[-k*.25,-.25,.90],[-k*.1,-1,.1],[1,-.1,-.7],{agarre:.35,estira:.12});c.pie(k,v,{x:.02,y:.12+.06*k*pat,z:-.30,punta:1.1,gira:0})}}
}
// Hacer el pino en el agua: coge aire, se tapa la nariz, desaparece… y salen dos pies.
export const pino={
 lluvia:'igual',silueta:'pie',mancha:null,lejos:6,fino:true,saluda:false,
 prepara(o,G){o.k=.18*o.az(2);o.s={vuelco:0,fuera:0,bien:0};o.base=[o.q.x,o.q.z];o.dura=10.5+3*o.az(3);G.M.mar.entra(o,{fuerza:.44});o.marca=0},
 quita:acaba,
 mueve(o,dt,G){
  // Gira alrededor de la cadera, y la cadera baja hasta que solo asoman las piernas.
  const M=G.M.mar,r=o.actor.root,s=o.s,x=o.base[0],z=o.base[1],w=M.altura(x,z),y0=G.M.suelo(x,z),e=o.actor.altura/.86,H=.45*e,a=PI*s.vuelco+.10*sin(o.t*5.3)*s.pie+(s.tomba||0),hy=mez(y0+H,w-.06*e+.02*sin(o.t*3),s.hunde||0)
  r.rotation.order='YXZ';r.rotation.set(a,o.q.a,.07*sin(o.t*4.1)*(s.pie||0));r.position.set(x+sin(o.q.a)*(-H*sin(a)),hy-H*cos(a),z+cos(o.q.a)*(-H*sin(a)));o.alto=w-y0},
 tick(o,dt,G){
  const M=G.M.mar,s=o.s,a=o.k,b=o.k+=dt/o.dura,x=o.base[0],z=o.base[1],pasa=u=>a<u&&b>=u;o.cubre=o.alto||.7
  s.coge=pulso(b,.02,.07,.10,.13);s.tapa=pulso(b,.075,.10,.14,.17);s.vuelco=sv((b-.135)/.085)*(b<.50?1:0);s.hunde=sv((b-.12)/.07)*(b<.50?1:1-sv((b-.505)/.02));s.pie=pulso(b,.22,.26,.42,.46);s.tomba=b<.50?.0+1.25*sv((b-.43)/.06)**2:0
  // Cae hacia atrás y vuelve a salir de pie, chorreando.
  s.sale=b<.50?0:1;s.salto=b>=.50&&b<.60?sin(PI*(b-.50)/.10)*.20:0;s.bien=pulso(b,.51,.54,.66,.71);s.seca=pulso(b,.71,.74,.82,.86);s.rie=pulso(b,.55,.60,.80,.88)
  if(pasa(.15)){M.chapuzon(x,z,.42);G.suena(o,'charco',{hasta:16,tono:.8});G.suena(o,'burbujas',{hasta:8})}
  if(pasa(.485)){M.chapuzon(x-sin(o.q.a)*.2,z-cos(o.q.a)*.35,.5);M.gotas(x,z-.2,.8,14);G.suena(o,'chof',{hasta:20,fuerza:.9})}
  if(pasa(.51)){M.chapuzon(x,z,.5);gotea(o,G,12)}if(b>.52&&b<.66&&(o.gt=(o.gt||0)-dt)<0){o.gt=.12;gotea(o,G,2)}
  if(pasa(.60)&&o.d<9)di(o,G,'mira',18)
  if(b>=1){o.k=0;o.dura=9+4*random()}
  o.vista=[b>.55&&o.d<9?lim(G.vuelta(atan2(G.K.p.x-x,G.K.p.z-z)-o.q.a),-1.2,1.2):0,0]},
 hace(c,t,dt,J,o){
  const s=o.s,h=o.cubre;c.contenta+=.6;c.hincha+=1.0*max(s.coge,s.tapa,s.vuelco>.05&&s.vuelco<1?1:0);c.sube+=.03*s.coge;c.hx-=.16*s.coge;c.tx+=.12*s.tapa;c.cierra+=s.tapa*.9+.9*s.seca+(s.salto>0?.6:0);c.salto+=s.salto
  if(s.tapa>.01)c.cabeza(-1,s.tapa,[.012,-.075,.292],[-.30,.70,-.55],[-.5,.1,-.8],[1,-.8,.2],{agarre:.65,indice:.3})
  for(const k of [-1,1]){
   if(s.vuelco>.02){c.libre(k,s.vuelco,[.35,.90,.15],[.1,.95,.1],[0,0,1],[1,.1,-.3],{agarre:.1});c.pie(k,s.vuelco,{x:.035+.05*sin(t*2.3+k)*s.pie,y:.0,z:.05*k*sin(t*3.1)*s.pie,punta:.95,gira:.05})}
   if(s.bien>.01)c.libre(k,s.bien,[.52,.78+.05*sin(t*8+k),.10],[.25,.94,.05],[-.1,0,1],[1,.2,-.3],{agarre:.02,abre:.7})
   if(s.seca>.01)c.cabeza(k,s.seca,[.060,-.02+.018*sin(t*13),.258],[-.55,.78,-.10],[0,0,-1],[1,-.6,.2],{agarre:.30})
   const r=max(0,1-max(s.vuelco,s.bien,s.seca,s.coge*.5,k<0?s.tapa:0));if(r>.01)c.enRaiz(k,r,[k*(.24+.03*sin(t*1.4+k)),h+.03,.15],[k*.3,0,.9],[0,-1,0],[1,-.2,-.6],{agarre:.08,abre:.3})}
  c.ceja+=.8*s.bien+.5*s.coge;c.risa=max(c.risa||0,s.rie*(.6+.4*abs(sin(t*4.3))))}
}
// Ir y venir a brazadas: en el mar, paralelo a la orilla; en la piscina, por donde diga `rumbo`.
export const largos={
 lluvia:'igual',silueta:'boca',mancha:null,atiende:false,saluda:false,contesta:false,fino:true,ojos:.2,previo:0,
 prepara(o,G){o.pose.swim=true;o.pose.action='swim';o.pose.grounded=false;o.u=o.az(2)*2*(o.q.largo||24);o.brazo=0;G.M.mar.entra(o,{puntos:[[0,.05,.30]],fuerza:.40,cada:.9})},
 quita(o,G){o.pose.swim=false;acaba(o,G)},
 mueve(o,dt,G){const L=o.q.largo||24,r=o.actor.root,V=.92,u=(o.u=(o.u+V*dt)%(2*L)),ida=u<L,R=o.q.rumbo,s=(ida?u:2*L-u)-L/2,x=o.q.x+(R==null?s:s*sin(R)),g=(R??PI/2)+(ida?0:PI),z=R==null?G.M.mar.orilla(o.q.x)+o.q.d+.5*sin(x*.3):o.q.z+s*cos(R),w=G.M.mar.altura(x,z)
  o.rg=(o.rg??g);o.rg=G.vuelta(o.rg+lim(G.vuelta(g-o.rg)*2.2,-1.6,1.6)*dt);r.rotation.set(0,o.rg,0);r.position.set(x,w-.50,z);o.pose.speed=V;o.pose.walked=V*dt},
 tick(o,dt,G){if((o.brazo-=dt)<0){o.brazo=.62;o.lb=-(o.lb||1);const g=o.rg||0,x=o.p.x+sin(g)*.36+cos(g)*.26*o.lb,z=o.p.z+cos(g)*.36-sin(g)*.26*o.lb;G.M.mar.gotas(x,z,.22,4,g,1.6);G.M.mar.onda(x,z,.07,.7,.6,.6);G.suena(o,'charco',{hasta:12,tono:1.2,fuerza:.3})}}
}
