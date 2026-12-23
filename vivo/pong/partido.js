// Un partido de ping-pong: la pelota, las reglas y quien está enfrente. No sabe nada de pantallas:
// recibe dónde está la pala y va dejando en `sucesos` lo que pasa, para que otro lo pinte y lo haga sonar.
import {nueva,vuela,bota,enMesa,prever,L,W,SUP,RED,R,SUELO,H} from './pelota.js'
import {golpeMio,golpeSuyo,saque} from './golpes.js'
import {RIVALES,decide} from './rivales.js'
const {min,max,abs,hypot,sign,exp,cos,sin,ceil}=Math
const lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
// La pala se mueve por un plano inclinado: subir es también ir hacia delante. `a` es cuánto ha subido por él.
export const Y0=1.12,PLANO=1.50,ANG=.62,CA=cos(ANG),SA=sin(ANG),DE_PIE=1.93
export const enPlano=(o,u0)=>({d:(o.u-u0)*CA-(o.y-Y0)*SA,a:(o.u-u0)*SA+(o.y-Y0)*CA,v:o.v})
export const delPlano=(a,v,u0)=>({u:u0+a*SA,y:Y0+a*CA,v})
export function crearPartido({azar=Math.random,alcance=.19}={}){
 const s={fase:'quieto',t:0,reloj:0,puntos:[0,0],saca:0,hasta:11,r:RIVALES[0],toques:0,mejor:0,gana:0,sucesos:[],alcance,iman:.22,
  b:nueva(),viva:false,muerta:true,lado:0,botes:0,propio:false,saque:false,cinta:false,u0:-PLANO,sueltas:[],
  yo:{a:0,v:.3,ma:0,mv:.3,sa:0,sv:0,x:0,xv:0,u:-DE_PIE,rev:0,golpe:9,tipo:'',fuerza:0,rastro:[],cruce:null,paso:0,armado:null},
  el:{v:0,xv:0,u:DE_PIE,meta:0,lee:0,leido:true,plan:null,pr:null,cuando:-9,golpe:9,rev:0,tipo:'',lejos:0,deja:false,llega:true,saca:9}}
 const {b,yo,el}=s,suceso=(tipo,o={})=>s.sucesos.push({tipo,u:b.u,y:b.y,v:b.v,...o}),ir=f=>{s.fase=f;s.t=0}
 const bola=o=>Object.assign(b,o)
 // ── Quién saca y cómo va ──
 // Cada derrota seguida ablanda un poco a quien está enfrente.
 function empezar(r,perdon=0){r={...r,falla:r.falla+.032*perdon,lee:r.lee*(1+.05*perdon)};Object.assign(s,{r,alcance:alcance+.010*perdon,hasta:r.a,puntos:[0,0],saca:0,gana:0,toques:0,mejor:0,sueltas:[]});el.v=el.xv=0;preparar()}
 function preparar(){
  Object.assign(s,{viva:false,muerta:true,lado:0,botes:0,saque:false,cinta:false,toques:0});bola({vu:0,vy:0,vv:0,wu:0,wy:0,wv:0});yo.cruce=null;yo.armado=null
  Object.assign(el,{plan:null,pr:null,leido:true,meta:0,cuando:-9,deja:false,lejos:0});ir(s.saca?'saqueSuyo':'saque')}
 // Lanzar la pelota al aire para sacar.
 function lanza(){if(s.fase!=='saque'||s.t<.25)return false;bola({u:-PLANO+.05,y:1.06,v:lim(yo.v,-.9,.9),vu:0,vv:0,vy:3.05,wu:0,wy:0,wv:0});ir('lanzada');suceso('alAire');return true}
 function sale(quien,q){bola({vu:q.vu,vy:q.vy,vv:q.vv,wu:q.wu||0,wy:q.wy||0,wv:q.wv||0});s.lado=quien?-1:1;s.botes=0;s.propio=false;s.cinta=false;s.viva=true;s.muerta=false;s.toques++;s.mejor=max(s.mejor,s.toques)}
 // ── Lo que hace quien juega ──
 function mejorPaso(q){let m=9,fu=0,fy=0;for(const p of yo.rastro){if(s.reloj-p.t>.09)break;const dv=q.v-p.v,da=q.a-p.a,d=hypot(dv,da*.86);if(d<m){m=d;fu=dv;fy=da}}return [m,fu,fy]}
 function impulso(){let k=null,n=-1;for(const p of yo.rastro){if(s.reloj-p.t>.09)break;const w=hypot(p.sa,p.sv);if(w>n){n=w;k=p}}return k||{sa:0,sv:0}}
 function golpeo(fu,fy){
  let {sa,sv}=impulso();const A=yo.armado;if(A&&s.reloj-A.t<.30){sa=A.sa;sv=A.sv;yo.armado=null}
  const esSaque=s.fase==='lanzada',al=s.alcance
  if(esSaque){const f=lim(sa/3.4,-1,1.5),v=lim(b.v*.2+sv/(abs(sa)+1.25)*.78,-1,1),pasada=max(0,f-1.28)*2.2,q=saque(b,1,{u:mez(.70,1.14,lim(f,0,1))+pasada,v,V:mez(3.0,4.9,lim(f,0,1.2)),wv:f<-.12?-95:mez(10,95,max(0,f)),wy:lim(sv*22,-90,90)})
   sale(0,q);s.saque=true;s.toques=1;yo.tipo='saque';yo.fuerza=max(0,f);ir('juego');suceso('golpe',{quien:0,clase:'saque',fuerza:yo.fuerza})}
  else{const q=golpeMio(b,{sf:sa,sv,fu:lim(fu/al,-1,1),fy:lim(fy/al,-1,1),azar});sale(0,q);yo.tipo=q.tipo;yo.fuerza=q.fuerza;suceso('golpe',{quien:0,clase:q.tipo,fuerza:q.fuerza})}
  yo.golpe=0;yo.cruce=null;Object.assign(el,{leido:false,lee:s.r.lee*(.75+.5*azar()),plan:null,pr:null,deja:false,cuando:-9})
 }
 function contacto(){
  const q=enPlano(b,s.u0),sube=yo.vel>yo.velo+.02,A=yo.armado&&s.reloj-yo.armado.t<.30
  if(s.fase==='lanzada'){if(s.t<.16)return;const [m,fu,fy]=mejorPaso(q);if(abs(q.d)<.30&&m<s.alcance*1.35&&(yo.sa>.75||yo.sa<-1.1||A)&&(!sube||yo.sa>3))golpeo(fu,fy);return}
  if(q.d>.24)return
  if(q.d>0){s.cruza=0;if((yo.sa>1.35||A)&&hypot(q.v-yo.v,(q.a-yo.a)*.86)<s.alcance*(A?1.25:.95))golpeo(q.v-yo.v,q.a-yo.a);return}
  if(!s.cruza)s.cruza=s.reloj;const [m,fu,fy]=mejorPaso(q)
  if(m<s.alcance*(A?1.4:1)){if(sube&&s.reloj-s.cruza<.045&&!A)return;golpeo(fu,fy)}
  else if(q.d<-.17&&s.cruza>0){s.cruza=-1;suceso('pasa',{cerca:m})}
 }
 function mover(h,m){
  // El imán: solo cuando la pelota ya está encima, y poco.
  let ta=m.a,tv=m.v;const c=yo.cruce
  if(c&&s.lado<0){const f=c.t-s.reloj;if(f<.34&&f>-.05){const d=hypot(c.v-tv,c.a-ta),k=s.iman*lim(1-d/.42,0,1)*(1-lim(f/.34,0,1)*.5);ta=mez(ta,c.a,k);tv=mez(tv,c.v,k)}}
  ta=lim(ta,-.24,.92);tv=lim(tv,-1.45,1.45)
  const a0=yo.a,v0=yo.v;yo.a=hacia(yo.a,ta,m.k||40,h);yo.v=hacia(yo.v,tv,m.k||40,h);yo.sa=hacia(yo.sa,(yo.a-a0)/h,60,h);yo.sv=hacia(yo.sv,(yo.v-v0)/h,60,h)
  yo.velo=hacia(yo.velo||0,yo.vel||0,90,h);yo.vel=hypot(yo.sa,yo.sv)
  yo.rastro.unshift({t:s.reloj,a:yo.a,v:yo.v,sa:yo.sa,sv:yo.sv});while(yo.rastro.length&&s.reloj-yo.rastro.at(-1).t>.16)yo.rastro.pop()
 }
 // El cuerpo va detrás de la pala y solo mueve los pies si no llega.
 function cuerpo(dt){
  const rel=yo.v-yo.x,A=-.17,B=.47;let meta=yo.x;if(rel>B)meta=yo.v-B;else if(rel<A)meta=yo.v-A;else if(s.lado>=0||s.fase!=='juego')meta=yo.x+(rel-.27)*.6
  yo.xv=hacia(yo.xv,lim((meta-yo.x)*15,-4.6,4.6),24,dt);yo.x=lim(yo.x+yo.xv*dt,-1.35,1.35)
  yo.alReves=yo.alReves?rel<.17:rel<.06;yo.rev=hacia(yo.rev,yo.alReves?1:0,20,dt)
  // Las cortas: el plano se adelanta hasta donde la pelota tiene su cima.
  const c=yo.cruce;if(c?.corta&&s.lado<0){const k=lim((s.reloj-c.desde)/max(.05,(c.t-c.desde)*.90),0,1);s.u0=mez(c.de,c.u0,k*k*(3-2*k))}else s.u0=hacia(s.u0,-PLANO,5,dt)
  yo.u=-DE_PIE+(s.u0+PLANO)*.62
 }
 // ── Quien está enfrente ──
 function lee(){
  el.leido=true;const r=s.r,q=prever(b,1,PLANO,{botada:s.botes>0,saque:s.saque&&!s.propio});if(!q){el.deja=true;el.meta=el.v;return}
  // Su derecha queda en la v negativa. Busca el golpe que le pilla más a mano.
  const d=q.v+.31,rv=q.v-.17;el.rev=abs(rv-el.v)+.16<abs(d-el.v)?1:0;el.meta=lim(el.rev?rv:d,-1.5,1.5);el.pr=q;el.cuando=s.reloj+q.t
  const puede=r.piernas*max(0,q.t-.10),falta=max(0,abs(el.meta-el.v)-puede);el.lejos=min(1,falta/r.alcance);el.llega=falta<=r.alcance
  el.plan=decide(r,{y:q.y,dist:falta,rapida:lim((abs(q.vu)-3.4)/2.4,0,1),corta:q.corta?1:0,cortada:lim((q.wv||0)/110,0,1),yo:yo.x},s.toques,azar);el.tipo=el.plan.remate?'remate':el.plan.corta>.4?'cortada':el.plan.T>.75?'globo':'tiro'
 }
 function rival(dt){
  const r=s.r;if(s.lado>0&&!s.muerta&&!el.leido&&(el.lee-=dt)<=0)lee()
  if(s.lado<0||s.muerta&&s.fase!=='punto')el.meta=s.fase==='saqueSuyo'?.12:.10*sign(el.v||1)
  if(s.fase==='punto')el.meta=el.v
  const V=r.piernas*(s.lado>0?1:.8);el.xv=hacia(el.xv,lim((el.meta-el.v)*9,-V,V),20,dt);el.v+=el.xv*dt
  if(s.lado>0&&!s.muerta&&el.plan&&s.reloj>=el.cuando&&el.golpe>.2){
   el.golpe=0;if(!el.llega||s.botes<1){el.plan=null;suceso('pifia',{quien:1});return}
   const p=el.plan,q=golpeSuyo(b,p,p.fallo);sale(1,q);el.plan=null;suceso('golpe',{quien:1,clase:p.fallo?'fallo':el.tipo,fuerza:p.remate?1.2:lim(1.25-p.T*1.3,0,1)});prevision()
  }
 }
 function prevision(){const q=prever(b,-1,PLANO,{botada:s.botes>0,saque:s.saque&&!s.propio});if(!q){yo.cruce=null;return}
  const u0=q.corta?min(-.55,q.u-(q.y-Y0)*SA/CA-.03):-PLANO,p=enPlano(q,u0);yo.cruce={t:s.reloj+q.t,a:p.a,v:q.v,u0,corta:!!q.corta,y:q.y,desde:s.reloj,de:s.u0}}
 // ── Las reglas ──
 function punto(mio,por){
  if(s.muerta)return;s.muerta=true;const i=mio?0:1;s.puntos[i]++;const [a,c]=s.puntos,n=a+c,H0=s.hasta
  yo.cruce=null;s.saca=a>=H0-1&&c>=H0-1?n%2:(n>>1)%2;const lider=max(a,c)>=H0&&abs(a-c)>=2;s.gana=lider?(a>c?1:2):0
  ir('punto');suceso('punto',{mio,por,toques:s.toques,gana:s.gana,bola:!s.gana&&(max(a,c)>=H0-1&&a!==c)?(a>c?1:2):0})
 }
 function repetir(){s.muerta=true;yo.cruce=null;ir('repite');suceso('repite')}
 function vuelo(h){
  const ua=b.u;vuela(b,h)
  if(ua*b.u<=0&&ua!==b.u&&abs(b.v)<W+.09){
   if(b.y<RED-R*.35&&b.y>SUP-.14){const f=abs(b.vu);b.u=.036*sign(ua||-b.vu);b.vu*=-.10;b.vv*=.35;b.vy*=.35;b.wv*=.2;b.wy*=.2;suceso('red',{fuerza:f})}
   else if(b.y<RED+R*.85&&b.y>SUP){b.vu*=.52;b.vv*=.7;b.vy=abs(b.vy)*.25+.55;b.wv*=.3;s.cinta=true;suceso('cinta');if(s.lado<0)prevision();else if(!s.muerta){el.leido=false;el.lee=.12;el.plan=null}}
  }
  if(b.vy<0&&b.y<SUP+R&&b.y>SUP-.12&&enMesa(b,.020)){
   const filo=!enMesa(b,-.004);b.y=SUP+R;bota(b,filo?.8:1);if(filo){const p=abs(b.u)/L>abs(b.v)/W;if(p)b.vu+=sign(b.u)*1.1;else b.vv+=sign(b.v)*1.2}
   suceso('bote',{fuerza:abs(b.vy),mesa:true,filo});if(s.muerta){b.vu*=.86;b.vv*=.86;return}
   const mio=sign(b.u)<0?0:1,manda=s.lado>0?0:1   // de quién es el campo y quién ha pegado
   if(mio===manda){if(s.saque&&!s.propio){s.propio=true;return}punto(manda===1,s.saque?'saque':'suyo');return}
   if(s.saque){if(!s.propio){punto(manda===1,'saque');return}if(s.cinta){repetir();return}s.saque=false}
   if(++s.botes>1){punto(manda===0,'doble');return}
   if(s.lado<0)prevision();return
  }
  if(b.y<SUELO+R&&b.vy<0){
   b.y=SUELO+R;const n=-b.vy;b.vy=n*.70;b.vu*=.80;b.vv*=.80;if(n>.35)suceso('bote',{fuerza:n,mesa:false});if(b.vy<.35)b.vy=0
   if(!s.muerta){const manda=s.lado>0?0:1;punto(s.botes>0?manda===0:manda===1,s.botes>0?'':'fuera')}
  }
 }
 // `m`: la pala que se quiere, {a,v}, o lo que mandan las teclas ya convertido.
 let resto=0
 function avanzar(dt,m){
  s.t+=dt;yo.golpe+=dt;el.golpe+=dt;resto=min(resto+dt,.12);let n=ceil(resto/H-1e-6);const h=n?resto/n:0;resto=0
  while(n-->0){
   s.reloj+=h;mover(h,m)
   if(s.fase==='lanzada'){vuela(b,h);contacto();if(s.fase==='lanzada'&&b.vy<0&&b.y<.94){ir('saque');suceso('otra')}}
   else if(s.viva&&(s.fase==='juego'||s.fase==='punto'||s.fase==='repite'||s.fase==='final')){vuelo(h);if(s.fase==='juego'&&s.lado<0&&s.botes===1&&!s.muerta)contacto()}
   if(s.fase==='juego')rival(h)
  }
  if(s.fase!=='juego')rival(dt);cuerpo(dt)
  if(s.fase==='saque')bola({u:-PLANO+.05,y:1.04,v:yo.x+.02,vu:0,vy:0,vv:0})
  if(s.fase==='saqueSuyo'){
   const T0=.85,k=s.t-T0;bola({u:PLANO-.05,v:el.v-.10,y:k<0?1.05:1.05+3.05*k-4.9*k*k,vu:0,vv:0,vy:0});if(k>=0&&k-dt<0)suceso('alAire',{quien:1})
   if(k>=.44){const r=s.r,c=azar()<r.corta,q=saque(b,-1,{u:c?.62:mez(.70,1.12,azar()),v:(azar()*2-1)*r.abre*.95,V:c?3.1:mez(3.1,4.5,lim(.8-r.ritmo[0],0,.45)/.45),wv:c?-90:60,wy:(azar()*2-1)*60})
    sale(1,q);s.saque=true;s.toques=1;el.golpe=0;el.tipo=c?'cortada':'tiro';ir('juego');suceso('golpe',{quien:1,clase:'saque',fuerza:.4});prevision()}
  }
  if(s.fase==='repite'&&s.t>.9)preparar()
  if(s.fase==='punto'&&s.t>(s.gana?1.1:1.35)){if(s.viva)s.sueltas.push({u:b.u,y:b.y,v:b.v,vu:b.vu,vy:b.vy,vv:b.vv});if(s.sueltas.length>5)s.sueltas.shift();s.viva=false;if(s.gana)ir('final');else preparar()}
  for(const o of s.sueltas){if(!o.vu&&!o.vv&&!o.vy)continue;o.vy-=9.8*dt;o.u+=o.vu*dt;o.v+=o.vv*dt;o.y+=o.vy*dt;if(o.y<SUELO+R){o.y=SUELO+R;o.vy=o.vy<-.5?-o.vy*.6:0;const f=exp(-1.6*dt);o.vu*=f;o.vv*=f;if(hypot(o.vu,o.vv)<.05)o.vu=o.vv=0}}
 }
 return Object.assign(s,{empezar,preparar,lanza,avanzar,saltar(){if(s.fase==='punto'&&s.t>.45)s.t=9},
  // Con teclas: el golpe se arma y sale en cuanto la pelota llega.
  arma(sa,sv){yo.armado={t:s.reloj,sa,sv}}})
}
