// En la silla de la parcela: café, periódico, punto, abanico, cabezada, cartas, charla y cena.
// La silla pone la altura (pose.silla); aquí se decide qué hacen las manos y la cabeza.
import {taza,periodico,punto,ovillo,abanico,naipes,carta,plato,tenedor} from '../ajuar.js'
const {sin,cos,PI,max,min,abs,random,floor}=Math
const sv=u=>(u=max(0,min(1,u)),u*u*(3-2*u)),mez=(a,b,f)=>a+(b-a)*f,pulso=(u,a,b,c,d)=>sv((u-a)/(b-a))*(1-sv((u-c)/(d-c)))
const ficha=o=>({silueta:'silla',adelanta:.12,ojos:.98,mancha:[.95,1.05,.10],lejos:5,...o,prepara(o2,G){o2.pose.silla=o2.q.silla??.441;o2.pose.manosFuera=true;o2.pose.sereno=true;o.prepara?.(o2,G)}})
// Una mano que descansa en el muslo.
const muslo=(c,s,w=1)=>c.frente(s,w,.115,.02,.13,[-.10,-.30,.95],[0,-1,-.1],[1,-.25,-.5],{agarre:.18})
// A quién se tiene enfrente.
const enfrente=(o,G)=>o.par??=G.mates(o)[0]||null
const hacia=(o,p,G)=>[G.lim(G.vuelta(Math.atan2(p.p.x-o.p.x,p.p.z-o.p.z)-o.actor.root.rotation.y),-1.2,1.2),.02]

export const cafe=ficha({
 prepara(o,G){o.taza=G.cuelga(o,taza(o.n+(o.az(1)*6|0)),0,.040,-.072,-.036);o.taza.rotation.x=PI/2;o.sorbo=2+5*o.az(2);o.k=-1},
 hace(c,t,dt,J,o){const k=o.k<0?0:pulso(o.k,0,.24,.62,.92);c.frente(-1,1-k,.085,.235,.170,[-.30,.05,.95],[-1,.05,-.1],[1,-.8,-.3],{agarre:.72});if(k>.01){c.cabeza(-1,k,[.045,-.255+.035*pulso(o.k,.26,.42,.5,.62),.285],[-.88,.18,.35],[-.40,.05,-.90],[.8,-1,.1],{agarre:.72});c.hx-=.16*pulso(o.k,.26,.42,.52,.66);c.cierra+=.75*pulso(o.k,.26,.36,.60,.70)}muslo(c,1);c.contenta+=.45+.5*pulso(o.k<0?0:o.k,.7,.8,1.1,1.3);c.tx-=.05},
 tick(o,dt,G){o.vista=[.45*sin(o.t*.19+o.n)+.2*sin(o.t*.5),.02];if(o.k>=0){o.k+=dt/2.6;if(o.k>1.3)o.k=-1}else if((o.sorbo-=dt)<0&&o.cerca<.4){o.sorbo=6+8*random();o.k=0}}
})
export const prensa=ficha({
 prepara(o,G){o.pap=G.cuelga(o,periodico(),'pecho',0,.10,.40);o.pap.rotation.set(.18,PI,0);o.pagina=5+8*o.az(1);o.k=-1;o.abre=.30},
 // Al llegar alguien baja el periódico, mira por encima y lo vuelve a subir.
 hace(c,t,dt,J,o){const b=o.cerca||0,a=o.abre;for(const s of [-1,1])c.libre(s,1,[-.02+.30*cos(a),-.52-.20*b,.72+.16*sin(a)],[-.30,.42,.85],[-.92,.05,.2],[1,-.75,-.3],{agarre:.78});c.hx+=.10*(1-b);c.ceja+=.35*b},
 tick(o,dt,G){const b=o.cerca||0,L=(o.t*.42)%1;o.vista=[mez(-.26,.26,L<.86?L/.86:1-(L-.86)/.14),.13+.05*floor(o.t*.42%5)/5]
  if(o.k>=0){o.k+=dt/1.5;if(o.k>.42&&!o.son){o.son=1;G.suena(o,'papelito',{hasta:8,tono:.8})}if(o.k>=1)o.k=-1}else if((o.pagina-=dt)<0&&b<.1){o.pagina=9+10*random();o.k=0;o.son=0}
  const q=o.k<0?0:pulso(o.k,0,.34,.44,1);o.abre=.30+.95*q;o.pap.alas[0].rotation.y=o.abre;o.pap.alas[1].rotation.y=-o.abre;o.pap.position.y=.10-.17*b+.006*sin(o.t*1.6);o.pap.rotation.x=.18+.50*b}
})
export const teje=ficha({
 prepara(o,G){const i=o.n+(o.az(1)*6|0);o.lab=G.cuelga(o,punto(i),'pecho',0,.185,.300);o.lab.rotation.x=-.34;const s=o.az(2)<.5?-1:1;o.ov=G.cuelga(o,ovillo(i),'raiz',s*.36,.045,.42);o.tira=2},
 hace(c,t,dt,J,o){const f=t*2*PI*1.9*(1-.65*(o.cerca||0));for(const s of [-1,1]){const a=f+(s>0?PI:0);c.frente(s,1,.088+.012*cos(a),.330+.012*sin(a),.185+.010*sin(a+.8),[-.62,.10,.76],[-.35,-.90,.05],[1,-.55,-.35],{agarre:.72,indice:.3+.2*sin(a)})}c.hx+=.20*(1-(o.cerca||0));c.contenta+=.35;c.mira(0,.36*(1-(o.cerca||0)),.8)},
 tick(o,dt){const f=o.t*2*PI*1.9*(1-.65*(o.cerca||0));o.lab.agujas?.forEach?.((m,k)=>{m.rotation.z=(k?-1:1)*(.55+.12*sin(f+(k?PI:0)))});o.lab.rotation.z=.04*sin(f);if((o.tira-=dt)<0){o.tira=1.6+2*random();o.vr=3}o.vr=(o.vr||0)*Math.exp(-3*dt);o.ov.rotation.x+=o.vr*dt;o.ov.position.x+=.012*o.vr*dt*sin(o.t)}
})
export const abanica=ficha({
 prepara(o,G){o.ab=G.cuelga(o,abanico(o.n+(o.az(1)*6|0)),0,0,-.055,.0);o.ab.rotation.set(PI/2,0,0)},
 hace(c,t,dt,J,o){const v=sin(t*2*PI*(2.3-.8*(o.cerca||0))),k=.5+.5*sin(t*.5);c.cabeza(-1,1,[.185+.02*v,-.285,.265+.02*v],[-.66,.30,.55+.40*v],[-.65,.25,-.62],[1,-1,.0],{agarre:.86});muslo(c,1);c.hx-=.08;c.cierra+=.5*k*(1-(o.cerca||0));c.tx-=.07;c.contenta+=.2;if(k<.2)c.hincha+=.4},
 tick(o,dt,G){o.vista=[.3*sin(o.t*.3+o.n),-.04];if((o.fa=(o.fa||0)-dt)<0){o.fa=.44;G.suena(o,'papelito',{hasta:3.5,fuerza:.25,tono:1.5})}}
})
// Se va cayendo la cabeza, despierta de golpe, disimula y otra vez.
export const cabezada=ficha({ciego:true,manoLibre:1,
 prepara(o){o.u=o.az(1)*.7;o.dura=8+4*o.az(2)},
 hace(c,t,dt,J,o){const u=o.u,cae=sv(u/.62),salta=pulso(u,.76,.785,.90,1),r=sin(t*1.9);c.hx+=mez(.02,.62,cae)*(1-salta)-.10*salta+.03*r*cae*(1-salta);c.hz+=.22*cae*(1-salta)*(o.az(3)<.5?1:-1);c.tx+=.10*cae*(1-salta)-.05*salta;c.cierra+=mez(.35,1,sv(u/.25))*(1-salta);c.ceja+=.9*salta;c.sube+=.015*salta;c.hy+=.45*salta*sin((u-.78)*34);c.contenta+=.15
  for(const s of [-1,1])c.frente(s,1,s<0?-.01:.02,s<0?.135:.100,.035+(s<0?.018:0),[-.96,.08,.10],[0,0,-1],[1,-.6,-.2],{agarre:.14})},
 tick(o,dt,G){const a=o.u;o.u+=dt/o.dura;if(a<.76&&o.u>=.76)G.suena(o,'bufido',{hasta:6,fuerza:.35,tono:.7});else if(o.u<.7&&(o.r=(o.r||0)-dt)<0){o.r=3.3;G.suena(o,'ronquido',{hasta:6})}if(o.u>=1){o.u=0;o.dura=8+5*random()}},
 alSaludar(o){o.u=.77},replica(o){return ['¡No dormía!','Solo descansaba los ojos.','¿Eh? ¡Hola!'][o.saludos%3]}
})
// ── De dos en dos: uno enfrente del otro; el primero del grupo lleva la partida ──
export const cartas=ficha({
 prepara(o,G){o.mazo=G.cuelga(o,naipes(o.q.jefe?0:1),1,-.018,-.080,.012);o.mazo.rotation.set(PI/2-.25,PI/2,0);o.una=G.cuelga(o,carta(),0,.012,-.085,0);o.una.visible=false;o.g={};if(o.q.jefe)o.e={toca:0,u:0,manos:0,mesa:null}},
 hace(c,t,dt,J,o){
  const u=o.u??-1,g=o.g,p=u<0?0:pulso(u,.04,.14,.30,.42),coge=u<0?0:pulso(u,.40,.50,.54,.62),alza=u<0?0:pulso(u,.56,.66,.68,.74),pega=u<0?0:pulso(u,.70,.755,.82,.98),f=g.fiesta||0,l=g.pena||0
  c.libre(1,1-l,[-.02,-.42-.05*f,.66],[-.34,.40,.85],[-.92,.1,-.36],[1,-.7,-.3],{agarre:.85});c.hx+=.13*(1-f)
  const libre=max(0,1-p-coge-alza-pega);muslo(c,-1,libre*(1-f)*(1-l))
  if(p>.01)c.cabeza(-1,p*(1-f),[.030,-.250,.245],[-.45,.85,-.20],[-.10,.30,-1],[.40,-1,.35],{agarre:.6,indice:.4});c.ceja+=.35*p;c.sesga+=.5*p
  if(coge>.01)c.libre(-1,coge,[-.42,-.34,.70],[-.55,.30,.80],[-.6,-.2,-.7],[1,-.5,-.2],{agarre:.8})
  if(alza>.01)c.libre(-1,alza,[.18,.42,.40],[-.10,.90,.10],[-.4,.0,.9],[1,.1,-.4],{agarre:.7})
  if(pega>.01)c.libre(-1,pega,[-.14,-.50,.92],[-.10,-.18,.97],[0,-1,-.1],[1,-.2,-.6],{agarre:.10});c.tx+=.34*pega-.06*alza
  if(f>.01)for(const s of [-1,1])c.libre(s,f*(s<0?1:.6),[.26,.92+.05*sin(t*12+s),.10],[-.1,1,0],[-.5,0,.8],[1,0,-.4],{agarre:.8});if(l>.01)for(const s of [-1,1])c.cabeza(s,l,[.20,.09,.05],[-.55,.75,-.2],[-1,-.1,-.1],[1,.2,.25],{agarre:.2})
  c.contenta+=.35+.7*f-1.0*l;c.risa=max(c.risa||0,f*.9);c.ceja+=.4*f+.3*l},
 tick(o,dt,G){
  const j=o.q.jefe?o:G.mates(o)[0],e=j?.e;if(!e)return;const rival=enfrente(o,G);if(!rival)return;const yo=o.q.jefe?0:1
  if(o.q.jefe){
   if(e.fin>0){e.fin-=dt;if(e.fin<=0){e.manos=0;e.u=0;for(const m of [o.una,rival.una])m.visible=false;if(e.mesa)e.mesa.visible=false}}
   else{const a=e.u;e.u+=dt/4.6;const q=e.toca?rival:o,k=e.u
    if(a<.52&&k>=.52)q.una.visible=true
    if(a<.755&&k>=.755){q.una.visible=false;e.mesa??=G.cuelga(o,carta(),'mundo');const g=o.actor.root.rotation.y,D=1.19;e.mesa.position.set(o.p.x+sin(g)*D+.10*(random()-.5),o.p.y+(o.q.tabla??.762)+.004,o.p.z+cos(g)*D+.10*(random()-.5));e.mesa.rotation.set(-PI/2,0,random()*6);e.mesa.visible=true;G.suena(q,'palma',{hasta:10,fuerza:.55,tono:.8});const r=e.toca?o:rival;r.susto=.8}
    if(k>=1){e.u=0;e.toca=1-e.toca;if(++e.manos>=6&&random()<.4){e.fin=3.4;e.gana=random()<.5?0:1;const w=e.gana?rival:o;if(w.d<9&&random()<.7)G.dice(w,['¡Toma!','¡Escoba!','¡Otra para mí!'][random()*3|0],{dur:1.5})}}}
  }
  o.u=!(e.fin>0)&&e.toca===yo?e.u:-1;o.susto=max(0,(o.susto||0)-dt);for(const [n,m] of [['fiesta',e.fin>0&&e.gana===yo],['pena',e.fin>0&&e.gana!==yo]])o.g[n]=G.hacia(o.g[n]||0,m?1:0,8,dt)
  o.vista=o.u>=0&&o.u<.5?[-.10,.30]:o.susto>0?[0,.32]:hacia(o,rival,G)}
})
export const charla=ficha({
 prepara(o,G){if(o.q.jefe)o.e={habla:0,t:2,rie:9}},
 hace(c,t,dt,J,o){const h=o.g1=mez(o.g1||0,o.hablando?1:0,1-Math.exp(-6*dt)),n=J.ruido;for(const s of [-1,1]){muslo(c,s,1-h*(s<0?1:.75));if(h>.01)c.libre(s,h*(s<0?1:.75),[.12+.14*n(31+s,1.3),-.44+.20*max(-.3,n(33+s,1.7)),.58+.10*n(35+s,1.1)],[-.10+.3*n(37+s),.32+.3*n(39+s,1.4),.90],[-.55,-.25+.6*n(41+s,.9),-.45],[1,-.7,-.4],{agarre:.12,abre:.3})}
  c.tx+=.07*h-.03;if(!o.hablando){const a=sin(t*2*PI*.55);c.hx+=.07*max(0,a)*(sin(t*.6)>.1?1:0)}c.risa=max(c.risa||0,o.rie?.9:0);c.contenta+=.45+(o.rie?.6:0);if(o.rie){c.tx-=.10;c.salto+=.006*abs(sin(t*17))}},
 tick(o,dt,G){const j=o.q.jefe?o:G.mates(o)[0],e=j?.e,p=enfrente(o,G);if(!e||!p)return;if(o.q.jefe){if((e.t-=dt)<0){e.t=2.2+3.4*random();e.habla=1-e.habla}e.rie-=dt;if(e.rie<-1.7)e.rie=9+12*random();else if(e.rie<0&&!e.ja){e.ja=1;G.suena(o,'risita',{hasta:8,tono:.7,fuerza:.6})}else if(e.rie>0)e.ja=0}
  o.rie=e.rie<0;o.hablando=!o.rie&&e.habla===(o.q.jefe?0:1);o.pose.action=o.hablando&&o.cerca<.5?'talk':'idle';o.vista=hacia(o,p,G)}
})
// Cenar fuera: del plato a la boca, y a ratos dejar el tenedor para contar algo.
export const cena=ficha({
 prepara(o,G){o.ten=G.cuelga(o,tenedor(),0,-.014,-.070,.03);o.ten.rotation.set(PI/2,0,0);o.pla=G.cuelga(o,plato(o.n),'raiz',0,(o.q.tabla??.762)+.002,.60);o.u=o.az(1)*4;if(o.q.jefe)o.e={}},
 hace(c,t,dt,J,o){const u=o.u%1,b=pulso(u,.36,.56,.66,.86),pin=pulso(u,.10,.20,.24,.32);c.libre(-1,1-b,[-.10,-.38-.05*pin,.86],[-.20,-.22-.2*pin,.92],[-.45,-.88,.1],[1,-.3,-.5],{agarre:.82});if(b>.01)c.cabeza(-1,b,[.035,-.175,.305],[-.70,.10,-.45],[-.25,-.30,-.9],[.8,-1,.1],{agarre:.82});c.libre(1,1,[.12,-.42,.80],[-.55,-.15,.80],[-.1,-1,0],[1,-.2,-.6],{agarre:.2});c.tx+=.30-.06*b;c.hx+=.10*(1-b)-.04*b;if(u>.70||u<.25)c.aprieta+=.5*(.5+.5*sin(t*13));c.contenta+=.5},
 tick(o,dt,G){const p=enfrente(o,G);o.u+=dt/3.3*(o.cerca>.4?.4:1);o.vista=p&&sin(o.t*.7+o.n)>0?hacia(o,p,G):[0,.32]}
})
