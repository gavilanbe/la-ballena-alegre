// La vida en la parcela: barrer la pinaza, tender, la tortilla, la colchoneta que no se deja, los cochecitos y la guitarra.
import * as T from 'three'
import {escoba,pinazaBarrida,tendedero,colada,cesto,sarten,espatula,hornillo,fuelle,colchoneta,cochecito,guitarra,vivo,seBorra} from '../ajuar.js'
import {VUELTA} from '../../sonidos.js'
import {ve,alMundo,palo,agarra,agacha,pulso,sv,mez,lim} from './util.js'
import {di} from '../chubasco.js'
const {sin,cos,PI,max,min,abs,random,exp}=Math
const jarras=(c,k)=>{for(const s of [-1,1])c.tronco(s,k,.055,1.42,[-.40,-.55,-.62],[1,-.05,-.55],{agarre:.22,esp:.012})}
const suspira=(c,k)=>{c.tx+=.13*k;c.hx+=.24*k;c.contenta-=1.1*k;c.sube-=.012*k}

// ── Barrer la pinaza: a pasitos, hasta hacer un buen montón. Y entonces, el viento ──
export const barre={
 mancha:[.95,.95,.06],lejos:4.6,manoLibre:1,
 prepara(o,G){o.esc=G.cuelga(o,escoba(o.n+(o.az(1)*6|0)),'raiz');o.mon=G.cuelga(o,pinazaBarrida(),'mundo');o.mon.scale.setScalar(.35);o.pas=o.az(2)*4|0;o.fa=o.az(3);o.golpes=0;o.que='barre';o.tq=0;o.a=[0,0,.6];o.b=[0,1,.2];o.av=o.pas*.36;const [x,z]=alMundo(o.q,0,o.av);o.p.x=x;o.p.z=z;o.k={barre:1}},
 mueve(o,dt,G){const [x,z]=alMundo(o.q,0,o.que==='vuelve'?0:o.av);o.falta=ve(o,x,z,o.que==='vuelve'?1.1:.8,dt,o.falta>.35&&o.que==='vuelve'?undefined:o.q.a,G)},
 hace(c,t,dt,J,o){const k=o.k,f=o.fa,b=k.barre||0,d=k.descansa||0,p=k.pena||0,B=sv(f/.52)*(1-sv((f-.60)/.40));c.ty+=(.24-.50*B)*b;c.tx+=(.15+.05*B)*b;c.lado+=(.018-.036*B)*b;c.baja+=.018*b;c.aprieta+=.35*pulso(f,.05,.2,.4,.55)*b
  const w=1-(o.hola||0)*(1-0);agarra(c,-1,1,o.a,o.b,mez(1.08,1.06,d),d>.5?[.2,-.2,1]:[0,0,1],[1,-.6,-.4]);agarra(c,1,1,o.a,o.b,mez(.80,1.13,d),[0,0,1],[1,-.5,-.5]);c.tx+=.10*d;c.lado+=.030*d;c.contenta+=.4+.35*d;suspira(c,p);c.ceja+=.8*(k.susto||0);c.boca=max(c.boca||0,.4*(k.susto||0))},
 tick(o,dt,G){
  o.tq+=dt;const H=o.actor.altura/1.35,q=o.que,lento=1-.65*(o.cerca||0),f0=o.fa
  if(q==='barre'){o.fa+=dt/1.45*lento;if(f0<.12&&o.fa>=.12)G.suena(o,'escobazo',{hasta:11,fuerza:.5,tono:1.1})
   if(f0<.5&&o.fa>=.5&&o.d<15){const [x,z]=alMundo(o.q,.10,o.av+.72);G.M.motas({x,y:o.p.y+.06,z},{n:5,color:['#a9743f','#8f5d30','#c08a4e'],vel:.5,sube:.55,cae:3.6,roza:1.6,dur:.6,tam:.034,crece:1,alfa:1,forma:'aguja',dir:[sin(o.q.a),cos(o.q.a)]})}
   if(o.fa>=1){o.fa=0;if(++o.golpes>=3){o.golpes=0;if(o.pas<4){o.pas++;o.av=o.pas*.36}else{o.que='descansa';o.tq=0}}}}
  else if(q==='descansa'){o.fa=G.hacia(o.fa,.30,5,dt);if(o.tq>4.5+3*o.az(o.cambios+30)&&o.cerca<.3){o.cambios++;o.que='viento';o.tq=0;G.suena(o,'racha',{hasta:14,fuerza:.6})}}
  else if(q==='viento'){if(o.tq>.55&&!o.volo){o.volo=1;const m=o.mon.position;if(o.d<24)G.M.motas({x:m.x,y:m.y+.10,z:m.z},{n:34,color:['#a9743f','#8f5d30','#c08a4e','#74492a'],vel:1.6,sube:1.3,cae:1.5,roza:.9,dur:1.5,tam:.042,crece:1,alfa:1,forma:'aguja',dir:[sin(o.q.a+.9),cos(o.q.a+.9)]})}
   if(o.tq>1.5&&!o.queja){o.queja=1;if(o.d<9&&random()<.8)G.dice(o,['¡Pero bueno!','Vuelta a empezar…','¡Hombre, no!'][o.saludos++%3],{dur:1.8})}
   if(o.tq>3.4){o.que='vuelve';o.tq=0;o.pas=0;o.volo=o.queja=0}}
  else if(o.falta<.12&&o.tq>.4){o.que='barre';o.tq=0;o.av=0;o.fa=0}
  const V=o.que==='viento',M={barre:o.que==='barre'?1:0,descansa:o.que==='descansa'?1:0,pena:V&&o.tq>1.3?1:0,susto:V&&o.tq>.3&&o.tq<1.6?1:0};for(const n in M)o.k[n]=G.hacia(o.k[n]||0,M[n],n==='susto'?14:7,dt)
  const B=sv(o.fa/.52)*(1-sv((o.fa-.60)/.40)),al=.10*sin(PI*lim((o.fa-.52)/.48)),b=o.k.barre,d=o.k.descansa,A=o.a,P=o.b
  A[0]=mez(-.05,mez(-.30,.20,B),b);A[1]=al*b*H;A[2]=mez(mez(.34,.24,d),mez(.50,.72,B),b);P[0]=mez(-.05,-.03+.05*B,b);P[1]=H*mez(1.02,.985,b);P[2]=mez(.24,.19+.05*B,b);palo(o.esc,A,P);o.esc.rotateY(.3*b*(B-.5));o.esc.scale.setScalar(H)
  const [mx,mz]=alMundo(o.q,.10,o.av+.80);if(q!=='viento'&&q!=='vuelve'){o.mon.position.x=G.hacia(o.mon.position.x,mx,5,dt);o.mon.position.z=G.hacia(o.mon.position.z,mz,5,dt)}else if(q==='vuelve'){o.mon.position.x=mx;o.mon.position.z=mz}
  const s=q==='viento'?(o.tq>.5?.0:1):q==='vuelve'?0:.35+.65*(o.pas+o.golpes/3)/5;o.mon.scale.setScalar(max(.001,G.hacia(o.mon.scale.x,s,q==='viento'?5:3,dt)));o.mon.position.y=G.M.suelo(o.mon.position.x,o.mon.position.z)-.004
  o.vista=q==='descansa'?[.6*sin(o.t*.5+o.n),-.05]:q==='viento'&&o.tq<1.3?[.35,-.25]:[-.05+.25*B,.50]}
}

// ── Tender: del cesto a la cuerda, una a una, y cuando está seco, otra vez al cesto ──
const ANCHO=[.40,.30,.26,.44],SITIO=[-.69,-.23,.23,.69]
export const tiende={
 mancha:[.95,.95,.03],lejos:4.4,manoLibre:1,
 prepara(o,G){o.lin=G.cuelga(o,tendedero(),'mundo',0,0,.50);o.ces=G.cuelga(o,cesto(),'mundo',-1.28,0,.20);o.ropa=[0,1,2,3].map(k=>{const m=colada(k+(o.az(k)<.4?1:0));o.lin.add(m);m.visible=false;m.k=k+(o.az(k)<.4?1:0);return m});o.ix=o.az(9)*3|0;o.modo='tiende';o.que='mira';o.tq=0;o.x=SITIO[o.ix];for(let k=0;k<=o.ix;k++){o.ropa[k].visible=true;cuelgaEn(o.ropa[k],k)}o.k={};o.H=o.actor.altura/1.35;const [x,z]=alMundo(o.q,o.x,0);o.p.x=x;o.p.z=z;o.pose.ocupada=null
  // De vuelta del chaparrón, la cuerda está vacía y el cesto lleno: a tender otra vez.
  if(o.funde){for(const m of o.ropa)m.visible=false;o.ix=0;o.que='va';o.x=-1.02;o.p.x=o.q.x;o.p.z=o.q.z}},
 // ¡La ropa! Primero se recoge lo que haya colgado, a toda prisa, y luego se corre.
 lluvia(o,G){if(o.enMano){o.enMano.visible=false;o.enMano=null}const k=o.ropa.findIndex(m=>m.visible);di(o,G,'ropa',1.7);if(k<0)return .5;o.apura=2.3;o.modo='recoge';o.ix=k;o.que='va2';o.tq=o.son=0;o.x=SITIO[k];return 60},
 mueve(o,dt,G){const [x,z]=alMundo(o.q,o.x,0),lleg=abs(o.falta||0)<.10,alC=o.x<-.95;o.falta=ve(o,x,z,o.apura?2.7:1.25,dt,lleg?o.q.a+(alC?-1.05:0):undefined,G)},
 hace(c,t,dt,J,o){const k=o.k,a=k.coge||0,l=k.lleva||0,s=k.sacude||0,u=k.cuelga||0,j=k.jarras||0,A=ANCHO[(o.ropa[o.ix]?.k||0)%4]/2;agacha(c,a);jarras(c,j);c.contenta+=.35+.5*j
  for(const q of [-1,1]){if(a>.01)c.enRaiz(q,a,[q*.10,.30,.40],[0,-.80,.55],[-q*.7,-.1,.5],[1,-.3,-.5],{agarre:.5,estira:.1})
   if(l>.01)c.frente(q,l,.13,.24,.17,[-.45,.35,.80],[-.3,.3,-.9],[1,-.7,-.4],{agarre:.6})
   if(s>.01){const f=sin(o.tq*17);c.libre(q,s,[-.30+A*.8,-.02+.16*f,.86],[-.25,.45+.4*f,.85],[-.4,-.7,.3],[1,-.6,-.1],{agarre:.85})}
   if(u>.01)c.enRaiz(q,u,[q*(A-.02),1.075*o.H-.005,.43],[0,.75,.62],[-q*.75,-.2,.55],[1,-.35,-.2],{agarre:.75,estira:.16})}
  c.tx-=.05*u;c.talones+=.025*u;c.salto+=.008*s*abs(sin(o.tq*17))},
 tick(o,dt,G){
  if(o.apura)dt*=o.apura;o.tq+=dt;const lleg=o.falta<.08,P=(n,x)=>{o.que=n;o.tq=0;o.son=0;if(x!=null)o.x=x},m=o.ropa[o.ix]
  if(o.modo==='tiende'){
   if(o.que==='va'){if(lleg)P('coge')}
   else if(o.que==='coge'){if(o.tq>.62&&!o.son){o.son=1;m.visible=true;o.enMano=m;G.suena(o,'deslizaArena',{hasta:8,tono:1.5,fuerza:.5})}if(o.tq>1.05)P('lleva',SITIO[o.ix])}
   else if(o.que==='lleva'){if(lleg)P('sacude')}
   else if(o.que==='sacude'){if((o.fl=(o.fl||0)-dt)<0){o.fl=.37;G.suena(o,'aleteo',{hasta:9,tono:.55,fuerza:.55})}if(o.tq>.95)P('cuelga')}
   else if(o.que==='cuelga'){if(o.tq>.42&&o.son<1||o.tq>.95&&o.son<2){o.son++;G.suena(o,'pincitas',{hasta:9,fuerza:.7})}if(o.tq>.42&&o.enMano){o.enMano=null;cuelgaEn(m,o.ix)}if(o.tq>1.4){if(o.ix<3){o.ix++;P('va',-1.02)}else P('mira',.0)}}
   else if(o.que==='mira'){if(o.ix<3&&o.tq>.3){o.ix++;P('va',-1.02)}else if(o.tq>13+8*o.az(o.cambios)){o.cambios++;o.modo='recoge';o.ix=0;P('va2',SITIO[0])}}}
  else{
   if(o.que==='va2'){if(lleg)P('baja')}
   else if(o.que==='baja'){if(o.tq>.40&&!o.son){o.son=1;G.suena(o,'pincitas',{hasta:9,tono:1.2,fuerza:.7});o.enMano=m}if(o.tq>.8)P('trae',-1.02)}
   else if(o.que==='trae'){if(lleg)P('deja')}
   else if(o.que==='deja'){if(o.tq>.6&&o.enMano){m.visible=false;o.enMano=null}if(o.tq>1){const k=o.apura?o.ropa.findIndex(w=>w.visible):o.ix<3?o.ix+1:-1
     if(k>=0){o.ix=k;P('va2',SITIO[k])}else if(o.apura&&G.M.tiempo.llueve>.04){o.seVa=.01;P('listo')}else{o.apura=0;o.ix=0;o.modo='tiende';P('coge')}}}}
  const Q=o.que,M={coge:Q==='coge'&&o.tq<.95||Q==='deja'&&o.tq<.8?1:0,lleva:Q==='lleva'||Q==='trae'?1:0,sacude:Q==='sacude'?1:0,cuelga:Q==='cuelga'&&o.tq<1.25||Q==='baja'&&o.tq<.6?1:0,jarras:Q==='mira'&&o.ix===3&&o.tq%9<3.6&&o.tq>.4?1:0};for(const n in M)o.k[n]=G.hacia(o.k[n]||0,M[n],n==='coge'?7:10,dt)
  // La prenda va con las manos: de las manos a la cuerda.
  if(o.enMano){const w=o.enMano,k=o.k,X=o.x0(o),al=sv(k.cuelga||0),sa=k.sacude||0;w.position.set(X,mez(mez(.86,1.02,sa),1.128,al)*o.H-(1-al)*.0+.05*sa*sin(o.tq*17),mez(mez(-.24,-.10,sa),0,al)-(k.coge>.3?.05*k.coge:0)-(k.coge||0)*.02);w.position.y-=.45*(k.coge||0);w.rotation.set(sa*.55*sin(o.tq*17-.8)-.12*(1-al),mez(o.actor.root.rotation.y-o.q.a,0,al),0);w.scale.set(mez(.62,1,max(al,sa)),mez(.72,1,max(al,sa)),1)}
  for(let k=0;k<4;k++){const w=o.ropa[k];if(w.visible&&w!==o.enMano)w.rotation.x=.07*sin(o.t*1.3+k*1.1)+.04*sin(o.t*2.9+k)}
  o.vista=Q==='coge'||Q==='deja'?[0,.6]:Q==='mira'?[.5*sin(o.t*.45),-.05]:[0,.05]},
}
function cuelgaEn(m,k){m.position.set(SITIO[k],1.128,.004);m.rotation.set(0,0,0);m.scale.set(1,1,1)}
{const p0=tiende.prepara;tiende.prepara=(o,G)=>{o.x0=o=>{const g=o.q.a;return (o.p.x-o.q.x)*cos(g)-(o.p.z-o.q.z)*sin(g)};p0(o,G)}}

// ── La tortilla: dorar por un lado, respirar hondo… y darle la vuelta en el aire ──
export const cocina={
 mancha:[.95,.95,.03],lejos:4.4,manoLibre:1,ojos:.95,
 prepara(o,G){const y=o.q.tabla??.72;o.y=y;o.hor=G.cuelga(o,hornillo(),'raiz',-.02,y,.50);o.sar=G.cuelga(o,sarten(),'raiz',-.02,y+.20,.50);o.sar.rotation.y=PI-.62;o.tor=G.cuelga(o,tortilla(),'raiz',-.02,y+.212,.50);o.esp=G.cuelga(o,espatula(),0,-.030,-.085,.0);o.esp.rotation.set(PI*.92,0,.1);o.u=-1;o.pr=3+6*o.az(1);o.fr=0;o.hu=0;o.lado=1},
 hace(c,t,dt,J,o){
  const u=o.u,H=o.y+.20,on=u>=0,baja=on?pulso(u,.0,.16,.22,.30):0,alza=on?pulso(u,.24,.32,.40,.58):0,caza=on?pulso(u,.74,.80,.86,1):0,S=o.sar.position
  // La izquierda no suelta el mango; la derecha remueve y, si hay vuelta, se aparta.
  const g=o.sar.rotation.y,mx=S.x+sin(g)*.235,mz=S.z+cos(g)*.235;c.enRaiz(1,1,[mx+.055,S.y+.026,mz-.050],[-.62,.0,.78],[-.35,-.93,.0],[1,-.6,-.4],{agarre:.95,estira:.1})
  const r=on?1-pulso(u,0,.12,.9,1):1,a=t*3.0;if(r>.01)c.enRaiz(-1,r,[S.x-.155+.030*cos(a),S.y+.200,S.z-.115+.030*sin(a)],[.62,-.45,.62],[.55,.35,-.72],[1,-.5,-.4],{agarre:.85,estira:.1});if(r<.99)c.libre(-1,1-r,[.16,-.42+.25*alza,.44],[.05,.35,.92],[-.7,-.5,.2],[1,-.7,-.4],{agarre:.7})
  c.tx+=.13+.10*baja-.10*alza+.06*caza;c.baja+=.05*baja-.0*alza+.045*caza;c.talones+=.05*alza;c.ceja+=.55*(baja+alza);c.aprieta+=.8*baja;c.contenta+=.35+.9*(on&&u>.82?1:0);if(on&&u>.86)c.risa=max(c.risa||0,.6);c.mira(0,o.mv,.9*(1-(o.cerca||0)*(1-(on?1:0))))},
 tick(o,dt,G){
  const S=o.sar,Tt=o.tor,y=o.y+.20,a=o.t*3;if((o.fr-=dt)<0){o.fr=1.42;G.suena(o,'fritanga',{hasta:9})}
  if((o.hu-=dt)<0&&o.d<22){o.hu=.42;G.M.motas({x:o.p.x+wx(o,-.02,.50),y:o.p.y+y+.05,z:o.p.z+wz(o,-.02,.50)},{n:1,color:'#ffffff',vel:.05,sube:.42,cae:-.12,roza:.4,dur:2.2,tam:.10,crece:2.6,suave:1,alfa:.20})}
  let py=0,pz=0,px=0,rx=0;o.mv=.62
  if(o.u<0){if((o.pr-=dt)<0&&o.cerca<.9){o.u=0;o.son=0;o.pr=8+7*random()}px=.010*cos(a);pz=.010*sin(a);Tt.position.set(S.position.x,S.position.y+.012,S.position.z);Tt.rotation.set(o.lado>0?0:PI,a*.12,0)}
  else{o.u+=dt/1.9;const u=o.u,ba=pulso(u,0,.16,.22,.30),al=pulso(u,.24,.32,.40,.58),ca=pulso(u,.74,.80,.84,.98),v=lim((u-.30)/.46);py=-.055*ba+.17*al-.045*ca;pz=.03*ba-.02*al;rx=.12*ba-.42*al+.06*ca
   if(u>.30&&!o.son){o.son=1;G.suena(o,'soplido',{hasta:9,tono:1.3,fuerza:.6})}
   if(v>0&&v<1){const h=.66*4*v*(1-v);Tt.position.set(-.02+0*v,y+.10+h,.50-.03*sin(PI*v));Tt.rotation.set((o.lado>0?0:PI)-3*PI*v,0,.15*sin(PI*v));Tt.scale.set(1,1+.5*sin(PI*v),1);o.mv=.62-1.35*sin(PI*min(1,v*1.05))}
   else{Tt.position.set(S.position.x,S.position.y+.012,S.position.z);Tt.scale.set(1+.12*ca,max(.4,1-.5*ca),1+.12*ca);if(u>.76&&o.son<2){o.son=2;o.lado=-o.lado;G.suena(o,'chof',{hasta:10,tono:1.2,fuerza:.6});G.suena(o,'fritanga',{hasta:10});if(o.d<7&&random()<.4)G.dice(o,['¡Y vuelta!','¡Perfecta!','¡Hop!'][o.saludos++%3],{dur:1.4});if(o.d<18)G.M.motas({x:o.p.x+wx(o,-.02,.50),y:o.p.y+y+.05,z:o.p.z+wz(o,-.02,.50)},{n:4,color:'#ffffff',vel:.25,sube:.5,cae:-.1,roza:.9,dur:1.2,tam:.08,crece:2.4,suave:1,alfa:.28})}if(v>=1)Tt.rotation.set(o.lado>0?0:PI,0,0)}
   if(o.u>=1){o.u=-1;Tt.scale.setScalar(1)}}
  S.position.set(-.02+px,y+py,.50+pz);S.rotation.set(0,PI-.62,0);S.rotateX(-rx);o.vista=[0,o.mv]},
 replica(o){return ['¡Hola! ¿Con cebolla o sin?','¡Buenas! Esto casi está.'][o.saludos%2]}
}
const wx=(o,x,z)=>{const g=o.actor.root.rotation.y;return x*cos(g)+z*sin(g)},wz=(o,x,z)=>{const g=o.actor.root.rotation.y;return -x*sin(g)+z*cos(g)}
let GT;const tortilla=()=>{if(!GT){const g=new T.CylinderGeometry(.074,.070,.022,22,1),p=g.attributes.position,C=[],n=new T.Color();for(let i=0;i<p.count;i++){const y=p.getY(i),r=Math.hypot(p.getX(i),p.getZ(i));n.set(y>0?(r<.05?'#f6cf57':'#e2a53a'):(r<.05?'#d08a2f':'#b9702a'));C.push(n.r,n.g,n.b)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));GT=new T.Mesh(g,seBorra(new T.MeshStandardMaterial({vertexColors:true,roughness:.7})));GT.name='Tortilla';GT.castShadow=true}return GT.clone()}

// ── La colchoneta: pisar, pisar, pisar… y cuando por fin está dura, pfffff ──
export const infla={
 mancha:[.95,.95,.03],lejos:4.6,manoLibre:1,
 prepara(o,G){const i=o.n+(o.az(1)*6|0);o.fue=G.cuelga(o,fuelle(i+2),'raiz',-.085,0,.27);o.col=G.cuelga(o,colchoneta(i),'raiz',.10,.004,1.02);o.col.rotation.y=PI/2;o.air=.2+.7*o.az(2);o.fa=0;o.que='pisa';o.tq=0;o.k={pisa:1}},
 hace(c,t,dt,J,o){const k=o.k,p=k.pisa||0,b=.5+.5*cos(o.fa*2*PI),v=1-b;c.pie(-1,p,{x:-.02,z:.185,y:.045+.095*b,punta:-.10+.20*v,gira:.04});c.lado+=.034*p;c.tx+=(.06+.07*v)*p;c.baja+=.020*v*p;c.tz+=-.035*v*p;c.aprieta+=(.3+.6*o.air)*v*p
  if(p>.01){c.tronco(1,p*(1-(k.pena||0)),.06,1.42,[-.40,-.55,-.62],[1,-.05,-.55],{agarre:.22,esp:.012});c.libre(-1,p*(1-(k.pena||0)),[.16+.05*v,-.62+.10*b,.30],[.05,-.35,.92],[-.9,-.2,.1],[1,-.6,-.5],{agarre:.25})}
  const g=k.fiesta||0;if(g>.01)for(const s of [-1,1])c.libre(s,g,[.66,.56+.10*sin(t*13+s),.14],[.10,.95,.10],[-.5,0,.8],[1,-.6,-.3],{agarre:.85});c.salto+=.05*g*abs(sin(o.tq*8));c.risa=max(c.risa||0,g*.8)
  const e=k.pena||0;if(e>.01)for(const s of [-1,1])c.cabeza(s,e,[.205,.10,.02],[-.55,.75,-.2],[-1,-.1,-.1],[1,.2,.25],{agarre:.2});c.ceja+=.9*(k.susto||0)+.3*e;c.contenta+=.3+.8*g-1.3*e;const z=k.resopla||0;suspira(c,z*.7);if(z>.3)c.hincha+=.5*z},
 tick(o,dt,G){
  o.tq+=dt;const f0=o.fa%1,lento=1-.55*(o.cerca||0),P=n=>{o.que=n;o.tq=0;o.son=0}
  if(o.que==='pisa'){o.fa+=dt*mez(1.55,1.05,o.air)*lento;const f=o.fa%1;if(f0<.42&&f>=.42){G.suena(o,'pss',{hasta:11,tono:mez(.9,1.25,o.air),fuerza:.8});o.air=min(1,o.air+.045);o.bote=1}if(o.air>=1)P('fiesta')}
  else if(o.que==='fiesta'){if(o.tq>1.7)P('fuga')}
  else if(o.que==='fuga'){if(!o.son){o.son=1;G.suena(o,'desinfla',{hasta:16})}o.air=max(.06,o.air-dt*.42);if(o.tq>1.2&&o.son<2){o.son=2;if(o.d<9)G.dice(o,['¡No, no, no!','¡El tapón!','¡Otra vez!'][o.saludos++%3],{dur:1.8})}if(o.tq>3.3)P('resopla')}
  else if(o.tq>1.9)P('pisa')
  o.bote=max(0,(o.bote||0)-dt*4);const Q=o.que,M={pisa:Q==='pisa'?1:0,fiesta:Q==='fiesta'?1:0,susto:Q==='fuga'&&o.tq<1.5?1:0,pena:Q==='fuga'&&o.tq>.35?1:0,resopla:Q==='resopla'?1:0};for(const n in M)o.k[n]=G.hacia(o.k[n]||0,M[n],8,dt)
  const v=.5-.5*cos(o.fa*2*PI),a=o.air,te=Q==='fuga'?.05*sin(o.t*47)*(1-a*.2)*min(1,a*4):0;o.fue.scale.set(1+.10*v*o.k.pisa,1-.52*v*o.k.pisa,1+.10*v*o.k.pisa);o.col.scale.set(mez(1.06,1,a)+.02*o.bote,max(.08,a)*(1+.09*o.bote)+te,mez(1.04,1,a)+te*.3);o.col.rotation.z=te*.4
  o.vista=Q==='pisa'&&o.t%7<4.6?[-.05,.62]:Q==='resopla'?[.2,.3]:[0,.42]}
}

// ── Los cochecitos: una carretera inventada en la tierra y un choque de vez en cuando ──
export const coches={
 silueta:'rodillas',adelanta:0,ojos:.50,mancha:[.80,.85,.05],bulto:[.5,.7,.6,0,.2],
 prepara(o,G){const i=o.n+(o.az(1)*6|0);G.postura(o,'rodillas',{baja:.62},0);o.uno=G.cuelga(o,cochecito(i),'raiz',-.1,0,.45);o.dos=G.cuelga(o,cochecito(i+2),'raiz',.22,0,.52);o.dos.rotation.y=-1.9;o.fa=o.az(2)*6;o.cho=6+5*o.az(3);o.golpe=9;const m=o.mano=[-.1,.09,.40];o.pose.postura.cosa=(J,s,w)=>{const k=1/J.tall;if(s<0){J.mano(s,w,-m[0]*k,m[1]*k,m[2]*k,[-.15,-.62,.75],[-.25,-.85,-.4],[1,-.1,-.5],{agarre:.62})}else if(o.golpe<1.1)J.mano(s,w*pulso(o.golpe,.05,.2,.7,1.1),.24,.62,.16,[-.1,.9,.2],[-.6,0,.6],[1,.1,-.4],{agarre:.7});return s<0||o.golpe<1.1}},
 tick(o,dt,G){const p=o.pose.postura,v=1-.75*(o.cerca||0);o.golpe+=dt;let x,z,r
  if((o.cho-=dt*v)<0){ // ¡A por el otro!
   const u=min(1,-o.cho/.55),k=u*u;x=mez(o.px,.165,k);z=mez(o.pz,.50,k);r=Math.atan2(.165-o.px,.50-o.pz);if(u>=1&&o.golpe>2){o.golpe=0;G.suena(o,'choquecito',{hasta:11});if(o.d<14)G.M.motas({x:o.p.x+wx(o,.2,.5),y:o.p.y+.05,z:o.p.z+wz(o,.2,.5)},{n:8,color:['#c79b63','#b58a56'],vel:.7,sube:.8,cae:4,roza:1.4,dur:.5,tam:.030,crece:1,alfa:1,forma:'aguja'});if(o.d<7&&random()<.5)G.dice(o,['¡Pum!','¡Ñiiiic… pum!','¡Cuidadoooo!'][random()*3|0],{dur:1.3})}if(o.cho<-1.9){o.cho=7+7*random();o.fa=Math.atan2(.165,.05)}}
  else{o.fa+=dt*1.15*v;x=-.05+.20*sin(o.fa);z=.43+.10*sin(o.fa*2);const dx=.20*cos(o.fa),dz=.20*cos(o.fa*2);r=Math.atan2(dx,dz);o.px=x;o.pz=z;if((o.br=(o.br||0)-dt)<0&&v>.6){o.br=1.7+1.5*random();G.suena(o,'brum',{hasta:8,tono:o.actor.altura<1?1.35:1})}}
  o.gr=(o.gr??r)+G.vuelta(r-(o.gr??r))*(1-exp(-12*dt));o.uno.position.set(x,.004*abs(sin(o.t*21)),z);o.uno.rotation.y=o.gr;o.mano[0]=x;o.mano[1]=.150;o.mano[2]=z-.055
  const g=o.golpe,h=g<.75?.17*sin(PI*g/.75):0;o.dos.position.set(.24+.07*sv(g/.7)*(g<4?1:max(0,1-(g-4))),h+(g<.75||g>4.2?0:.060*(o.vuel?1:1)*(g>=.75&&g<4?1:0)),.54+.05*sv(g/.7)*(g<4?1:0));o.dos.rotation.set(0,-1.9,g<.75?PI*g/.75:g<4?PI:PI*max(0,1-(g-4)*3))
  p.baja=G.hacia(p.baja??.6,.62-.25*o.cerca-(g<1?.35:0),6,dt);p.gira=G.hacia(p.gira||0,-.9*x,5,dt);p.alegre=g<1.6?1:0;o.vista=[Math.atan2(x,z)*.8,.55]},
 replica:()=>['¡Es una carrera!','¡Hola! ¿Quieres el azul?'][random()*2|0]
}

// ── De noche, la guitarra: uno toca y los demás se mecen y dan palmas ──
const PIEZAS=[1,2,1,3,4].map(n=>'musica-sobremesa'+n)
export const toca={
 silueta:'silla',adelanta:.12,ojos:.98,mancha:[.95,1.05,.10],lejos:4.4,atiende:true,manoLibre:-1,
 prepara(o,G){o.pose.silla=o.q.silla??.441;o.pose.manosFuera=true;o.pose.sereno=true;o.gui=G.cuelga(o,guitarra(o.n),'pecho',0,.02,.02);const H=o.actor.altura/1.35;o.gui.position.set(-.06,.175*H,.215);o.gui.rotation.set(-.20,.06,.34);o.gui.scale.setScalar(H*1.02);o.e={};o.sig=1.2;o.ix=o.az(1)*4|0;o.pul=0},
 hace(c,t,dt,J,o){const b=t*2*PI*(104/60)*.5,r=sin(b*2),ac=o.ac=mez(o.ac||0,[0,.5,1,.3][(t/1.73|0)%4],.12);c.frente(1,1,mez(.250,.190,ac),mez(.345,.310,ac),.205,[-.30,.72,-.10],[-.45,.10,-.9],[1,-.8,-.2],{agarre:.60+.1*r});c.frente(-1,1,.055,.215+.022*r,.258,[-.85,-.30-.25*r,.18],[-.15,-.1,-.95],[1,-.35,.0],{agarre:.35,indice:.2});c.tz+=.035*sin(b);c.hz+=.07*sin(b-.5);c.hx+=.06+.05*sin(b*2);c.contenta+=.7;c.cierra+=.55*(sin(t*.37)>.2?1:0)*(1-(o.cerca||0));c.tararea=max(c.tararea||0,.5)},
 tick(o,dt,G){if((o.sig-=dt)<0){const id=PIEZAS[o.ix++%5];o.sig=max(1,o.sig+VUELTA);if(o.d<26&&!G.K.panel&&!G.K.activo)G.suena(o,id,{hasta:26,fuerza:.85})}o.vista=[.25*sin(o.t*.3),.28]},
 replica:()=>['¡Hola! ¿Te sabes alguna?','¡Buenas noches!'][random()*2|0]
}
export const palmea={
 silueta:'silla',adelanta:.12,ojos:.98,mancha:[.95,1.05,.10],lejos:4.4,
 prepara(o,G){o.pose.silla=o.q.silla??.441;o.pose.manosFuera=true;o.pose.sereno=true},
 hace(c,t,dt,J,o){const b=t*2*PI*(104/60)*.5,k=sin(t*.29+o.n)>-.2?1:0;o.kp=mez(o.kp||0,k,.06);const z=max(0,cos(b*2))**3;for(const s of [-1,1]){c.libre(s,o.kp,[-.46+.16*(1-z),-.42,.62],[-.30,.62,.75],[-1,.05,-.1],[1,-.8,-.3],{agarre:.05});c.frente(s,1-o.kp,.115,.02,.13,[-.10,-.30,.95],[0,-1,-.1],[1,-.25,-.5],{agarre:.18})}c.tz+=.055*sin(b);c.hz+=.06*sin(b-.6);c.contenta+=.75;c.tararea=max(c.tararea||0,.6*(1-o.kp))},
 tick(o,dt,G){const b=(o.t*(104/60)*.5*2)%1;if(o.kp>.8&&b<(o.b0??1)-.5)G.suena(o,'palma',{hasta:9,fuerza:.32,tono:.9});o.b0=b;const p=o.par??=G.mates(o)[0];o.vista=p?[G.lim(G.vuelta(Math.atan2(p.p.x-o.p.x,p.p.z-o.p.z)-o.actor.root.rotation.y),-1.2,1.2),.05]:[0,.1]}
}
