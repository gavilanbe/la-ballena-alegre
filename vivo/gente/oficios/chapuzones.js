// Tirarse al agua: en bomba desde el borde y por el tobogán. Cada crío va haciendo su vuelta entera (la cola, la
// carrera, el vuelo, debajo del agua, a nado, fuera a pulso y a la cola otra vez). El sitio lo pone la estampa.
import * as T from 'three'
import {slide} from '../../../model.js'
import {idioma} from '../holas.js'
import {ve,lim,sv,mez,pulso} from './util.js'
import {gotea} from './mar.js'
const {sin,cos,atan2,PI,max,min,abs,hypot,random,exp}=Math,NIVEL=.18
const DICHO={
 bomba:{ca:'Bombaaa!',es:'¡¡Bombaaa!!',nl:'Bommetjeee!',de:'Arschbombeee!',fr:'Booombe !',en:'Cannonbaaall!',it:'A bombaaa!',eu:'Bonbaaa!',da:'Bombeee!'},
 uaa:{ca:'Uaaaaa!',es:'¡Uaaaaa!',nl:'Joehoeee!',de:'Juhuuuu!',fr:'Ouaiiis !',en:'Wheeeee!',it:'Uaaaaa!',eu:'Iujuuu!',da:'Juhuuuu!'},
 plaf:{ca:'Ai, la panxa!',es:'¡Ay, mi barriga!',nl:'Au, mijn buik!',de:'Aua, mein Bauch!',fr:'Aïe, mon ventre !',en:'Ow, my belly!',it:'Ahi, la pancia!',eu:'Ai, nire tripa!',da:'Av, min mave!'},
 uy:{ca:'Uuuui!',es:'¡Uuuuy!',nl:'Oeeei!',de:'Uuuuh!',fr:'Ouuuille !',en:'Oooooh!',it:'Uuuuh!',eu:'Uuuui!',da:'Uuuuh!'},
 aparta:{ca:'Aparta, que hi vaig!',es:'¡Aparta, que voy!',nl:'Aan de kant!',de:'Achtung, ich komme!',fr:'Attention, j’arrive !',en:'Mind out!',it:'Occhio, arrivo!',eu:'Kontuz, banoa!',da:'Pas på, jeg kommer!'},
 cola:{ca:'Et tires o què?',es:'¿Te tiras o qué?',nl:'Ga je nou nog?',de:'Rutschst du jetzt?',fr:'Alors, tu y vas ?',en:'Are you going or what?',it:'Allora, ti butti?',eu:'Bazoaz ala ez?',da:'Skal du ned eller hvad?'},
 otra:{ca:'Una altra!',es:'¡Otra vez!',nl:'Nog een keer!',de:'Noch mal!',fr:'Encore !',en:'Again!',it:'Ancora!',eu:'Berriro!',da:'En gang til!'}}
const di=(o,G,que,cada=14,dur=1.4)=>{if(G.t-(o['v_'+que]??-99)<cada)return;o['v_'+que]=G.t;G.dice(o,DICHO[que][idioma(o.ficha.id)],{dur})}
const ir=(o,e)=>{o.est=e;o.te=0;o.hito=0}
const encara=(o,a,dt,G,v=7)=>{const r=o.actor.root.rotation;r.y=G.vuelta(r.y+lim(G.vuelta(a-r.y)*9,-v,v)*dt)}
const rumbo=(o,p)=>atan2((p.x??p[0])-o.p.x,(p.z??p[1])-o.p.z)
const mira=(o,x,z,dt,G,y=.05)=>{const v=o.vista||=[0,0];v[0]=G.hacia(v[0],lim(G.vuelta(atan2(x-o.p.x,z-o.p.z)-o.actor.root.rotation.y),-1.3,1.3),7,dt);v[1]=G.hacia(v[1],y,7,dt)}

// ── Lo común: desde que se toca el agua hasta que se está de pie en el borde ──
// `X` es por dónde se sale: {x,z} en el filo y `g`, hacia dónde queda el agua. Devuelve true cuando ha acabado.
const FUERA=.40,LLENAS=[1,1]
function entra(o,G,F,desde){
 const mar=G.M.mar,q=o.p;o.F=F;o.desde=desde;o.y0=q.y;ir(o,'hunde');o.pose.speed=0;G.postura(o,'bajo',{u:0,desde},.10)
 mar.golpe(q.x,q.z,F);mar.chapuzon(q.x,q.z,.45+.55*F);mar.gotas(q.x,q.z,.5+.6*F,8+16*F|0);G.suena(o,'chof',{hasta:34,fuerza:.6+.7*F,tono:1.15-.35*F})
 if(o.d<2.4*F+.9&&abs(G.K.p.y-.2)<.6&&!G.K.enAgua&&!G.K.panel){G.K.mojar(.5);G.M.golpe(.03*F);if(!G.K.activo)G.M.gesto('yo','susto',.8)}}
function remoja(o,dt,G,X){
 const M=G.M,mar=M.mar,q=o.p,r=o.actor.root,t=o.te,w=mar.altura(q.x,q.z),alt=o.actor.altura,dx=sin(X.g),dz=cos(X.g)
 if(o.est==='hunde'){
  const u=t/(.86+.22*o.F),hondo=max(mar.fondo(q.x,q.z)+.10,w-1.0-.55*o.F);q.y=u<.34?mez(o.y0,hondo,sin(PI/2*u/.34)):mez(hondo,w-alt*.62,sv((u-.34)/.66))
  o.vh=(o.vh||0)*exp(-3.2*dt);const x=q.x+sin(o.gv)*o.vh*dt,z=q.z+cos(o.gv)*o.vh*dt;if(mar.vaso(x+.3*sin(o.gv),z+.3*cos(o.gv))){q.x=x;q.z=z}
  r.rotation.x=G.hacia(r.rotation.x,0,8,dt);r.rotation.z=G.hacia(r.rotation.z,0,8,dt);o.pose.postura.u=lim(u);if(o.dc<26&&random()<dt*34*(1-.6*u))mar.piscina.burbujas(q.x+.2*(random()-.5),q.y+alt*(.3+.4*random()),q.z+.2*(random()-.5),1)
  if(u>=1){o.pose.postura=null;r.rotation.x=r.rotation.z=0;mar.entra(o,{puntos:[[0,0,.27]],fuerza:.46});mar.onda(q.x,q.z,.14,1.0,.9,.8);mar.gotas(q.x,q.z,.42,10);gotea(o,G,12,1);G.suena(o,'charco',{hasta:18,tono:1.1});ir(o,'sale')}
 }else if(o.est==='sale'){
  // Escupe, se sacude, se ríe… o se queja, si ha sido plancha.
  q.y=w-alt*.62+.02*sin(t*5);encara(o,rumbo(o,{x:X.x+dx*.5,z:X.z+dz*.5}),t<.5?0:dt,G,4);const pasa=u=>t-dt<u&&t>=u
  if(pasa(.62)||pasa(.74)||pasa(.86))gotea(o,G,5,1);if(o.duele&&pasa(.45))di(o,G,'plaf',3,1.7);else if(pasa(1.0)&&random()<.3)di(o,G,'otra',9)
  if(t>(o.duele?1.9:1.3)){ir(o,'nada');o.pose.swim=true;o.pose.action='swim';o.pose.grounded=false;o.brazo=0;mar.sale(o);mar.entra(o,{puntos:[[0,.05,.26]],fuerza:.38,cada:.8})}
 }else if(o.est==='nada'){
  const x=X.x+dx*.46,z=X.z+dz*.46,D=hypot(x-q.x,z-q.z),v=min(1.28,.25+D*2.2)*min(1,.25+t*1.6),k=min(D,v*dt);if(D>.02){q.x+=(x-q.x)/D*k;q.z+=(z-q.z)/D*k}q.y=G.hacia(q.y,w-.50,7,dt)
  encara(o,D>.45?rumbo(o,{x,z}):X.g+PI,dt,G,3.4);o.pose.speed=v;o.pose.walked=k
  if((o.brazo-=dt)<0&&D>.3){o.brazo=.5;o.lb=-(o.lb||1);const g=r.rotation.y,a=q.x+sin(g)*.30+cos(g)*.2*o.lb,b=q.z+cos(g)*.30-sin(g)*.2*o.lb;mar.gotas(a,b,.2,3,g,1.6);mar.onda(a,b,.06,.6,.6,.6);G.suena(o,'charco',{hasta:9,tono:1.35,fuerza:.25})}
  if(D<.06&&abs(G.vuelta(X.g+PI-r.rotation.y))<.12){o.pose.swim=false;o.pose.action='idle';o.pose.grounded=true;o.pose.speed=o.pose.walked=0;mar.sale(o);r.rotation.y=X.g+PI;q.set(X.x-dx*FUERA,M.suelo(X.x-dx*FUERA,X.z-dz*FUERA),X.z-dz*FUERA);G.postura(o,'trepa',{u:0,borde:FUERA,alto:.241-q.y,agua:NIVEL-q.y,ya:true},.01);o.pose.postura.ya=true;ir(o,'trepa')}
 }else if(o.est==='trepa'){
  const u=t/1.35,a=(t-dt)/1.35,pasa=v=>a<v&&u>=v;o.pose.postura.u=lim(u);const x=X.x+dx*.12,z=X.z+dz*.12
  if(pasa(.12)){G.suena(o,'charco',{hasta:14,tono:.95,fuerza:.7});mar.gotas(x,z,.35,6)}if(pasa(.30)){mar.onda(x,z,.16,.9,1,.8);mar.gotas(x,z,.45,8)}if(u>.3&&u<.95&&(o.gt=(o.gt||0)-dt)<0){o.gt=.09;gotea(o,G,2,.5)}
  if(u>=1){G.postura(o,'trepa',{},0);o.pose.postura=null;o.frio=1;o.gt=0;return true}
 }
 return false}
// Los brazos y la cara de quien acaba de salir a flote.
function aFlote(c,t,o){
 const u=o.te,h=o.actor.altura*.62,D=o.duele,tos=pulso(u,.10,.18,.34,.44),seca=pulso(u,.30,.42,.60,.72),sac=pulso(u,.58,.64,.86,.96),viva=D?0:pulso(u,.92,1.04,1.24,1.32),W=sin(t*44)
 c.cierra+=max(1-sv((u-.40)/.2),sac*.9);c.hincha+=1.5*(1-sv((u-.12)/.12));c.tararea+=1.2*tos;c.hx+=-.18*(1-sv(u/.3))+.10*sac;c.hy+=.6*sac*W;c.ty+=.18*sac*W;c.ceja+=.5
 if(D){c.contenta-=1.6;c.aprieta+=.9*sv((u-.3)/.2);c.tx+=.22*sv((u-.5)/.3)}else{c.contenta+=1.2*sv((u-.5)/.3);c.risa=max(c.risa||0,sv((u-.8)/.2)*(.6+.4*abs(sin(t*4.6))))}
 for(const k of [-1,1]){
  if(seca>.01)c.cabeza(k,seca,[.060,-.02+.018*sin(t*15),.258],[-.55,.78,-.10],[0,0,-1],[1,-.6,.2],{agarre:.30})
  if(viva>.01)c.libre(k,viva*(k<0?1:.0),[.36,.84,.10],[.12,.98,.05],[-.2,0,1],[1,.1,-.3],{agarre:.95})
  const ay=D?sv((u-.62)/.2):0;if(ay>.01)c.frente(k,ay,k<0?-.02:.02,k<0?.10:.05,.03,[-.96,.05,.05],[0,0,-1],[1,-.5,-.3],{agarre:.15})
  const r=max(0,1-max(seca,viva*(k<0?1:0),ay));if(r>.01)c.enRaiz(k,r,[k*(.26+.05*sin(t*6+k*1.4)),h+.03,.13+.05*cos(t*6+k)],[k*.5,0,.8],[0,-1,.05],[1,-.15,-.55],{agarre:.05,abre:.35})}
 const pat=sin(t*9);for(const k of [-1,1])c.pie(k,1,{x:.03,y:.05+.05*k*pat,z:.07*k*pat,punta:.8,gira:.1})}
// Recién salido: chorreando, abrazado a sí mismo y dando saltitos.
function tirita(c,t,o,k){if(k<.01)return;const v=sin(t*41);c.sube+=.055*k;c.tx+=.14*k;c.tz+=.018*v*k;c.hx+=.08*k;c.aprieta+=.7*k;c.ceja+=.5*k;c.hincha+=.2*k;c.baja+=.03*k
 for(const s of [-1,1])c.frente(s,k,s<0?-.118:-.108,s<0?.330:.285,.050+(s<0?.026:0),[-.72,.68,.06],[0,0,-1],[1,-.75,.40],{agarre:.22})}
// La mancha de sombra se queda abajo mientras van por el aire, y bajo el agua no hay.
const mancha=(o,G)=>{const E=o.est;if(E==='aire'){const M=G.M,y=M.mar.vaso(o.p.x,o.p.z)?NIVEL+.01:M.suelo(o.p.x,o.p.z);o.manchaY=y;o.tinta=.85*lim(1-(o.p.y-y)/1.7)}else{o.manchaY=undefined;o.tinta=E==='trepa'?sv(o.te/1.35*3-2):/hunde|sale|nada|baja|sienta/.test(E)?0:1}}
const alegre=(c,t,k,n)=>{if(k<.01)return;for(const s of [-1,1])c.libre(s,k,[.38,.80+.10*sin(t*12+s+n),.14],[.12,.97,.05],[-.2,0,1],[1,.1,-.3],{agarre:.02,abre:.7});c.risa=max(c.risa||0,k);c.contenta+=k;c.ceja+=.6*k;c.salto+=.035*k*abs(sin(t*8+n))}

// ── En bomba ──
// Esperan a los lados del pasillo; se tiran por turno. `estilo`: bomba, estrella, corre, nariz o cabeza.
export const bomba={
 lluvia:'igual',silueta:'pie',prefiere:10,adelanta:0,ojos:.80,lejos:3.6,saluda:false,fino:true,viste:'toalla',siempre:true,
 prepara(o,G){ir(o,'cola');o.vista=[0,0];o.anima=0;o.frio=0;o.nervio=0;if(o.q.jefe)o.e={turno:o.az(2)*o.q.n_|0,t:1+2*o.az(3)}},
 quita(o,G){G.M.mar.sale(o)},
 tick(o,dt,G){
  const M=G.M,K=G.K,j=o.q.jefe?o:G.mates(o).find(q=>q.q.jefe),e=j?.e;if(!e)return;o.te+=dt;if(o===j)e.t-=dt
  const q=o.p,Q=o.q,L=Q.lanza,dx=sin(L.g),dz=cos(L.g),quien=[j,...G.mates(j)].find(p=>p.q.k===e.turno),toca=quien===o,salta=quien&&/corre|aire|hunde|sale/.test(quien.est)
  o.frio=max(0,o.frio-dt*(o.est==='cola'?.30:.10));if(o.frio>.2&&/vuelve|cola/.test(o.est)&&(o.gt=(o.gt||0)-dt)<0){o.gt=.16+.3*(1-o.frio);gotea(o,G,1,.55)}
  const U=M.mar.piscina.ultimo;if(U.t!==o.vio){if(o.vio!==undefined&&o.est==='cola'){const d=hypot(U.x-q.x,U.z-q.z);if(d<7){o.susto_=d<3.4?.55:0;o.celebra=1.6;if(quien?.duele&&!o.q.jefe&&d<5)M.luego(.25,()=>{if(!o.fuera)di(o,G,'uy',6,1.2)})}}o.vio=U.t}
  o.celebra=max(0,(o.celebra||0)-dt);o.susto_=max(0,(o.susto_||0)-dt);o.anima=G.hacia(o.anima,o.est==='cola'&&!(o.susto_>0)&&(o.celebra>0||quien?.est==='corre'&&!toca)?1:0,9,dt);o.tapa=G.hacia(o.tapa||0,o.susto_>0?1:0,o.susto_>0?24:8,dt);o.pose.ocupada=o.est!=='cola'||o.frio>.05||o.anima>.02||o.tapa>.02?LLENAS:null
  if(o.est==='cola'){
   const d=ve(o,Q.x,Q.z,1.7,dt,null,G);if(d<.12){encara(o,salta?rumbo(o,quien.p):L.g+(Q.lado||0)*.5,dt,G,5);if(salta)mira(o,quien.p.x,quien.p.z,dt,G,.02);else mira(o,L.x+dx*1.5,L.z+dz*1.5,dt,G,.12)}
   if(toca&&e.t<0&&d<.3&&K.t){o.nervio=0;ir(o,'prepara')}
  }else if(o.est==='prepara'){
   const x=L.x-dx*3.1,z=L.z-dz*3.1,d=ve(o,x,z,1.6,dt,o.hito?L.g:null,G);if(d<.14&&!o.hito){o.hito=1;o.te=0}
   mira(o,L.x+dx*2,L.z+dz*2,dt,G,.10)
   if(o.hito){// Que no haya nadie delante ni debajo.
    const px=K.p.x-q.x,pz=K.p.z-q.z,a=px*dx+pz*dz,b=abs(px*dz-pz*dx),cae=[L.x+dx*1.9,L.z+dz*1.9],estorba=a>-.3&&a<3.4&&b<.72&&abs(K.p.y-q.y)<1,ocupa=hypot(K.p.x-cae[0],K.p.z-cae[1])<1.5||K.gente.some(b=>b.wet&&hypot(b.p.x-cae[0],b.p.z-cae[1])<1.5)
    if(estorba||ocupa){if(o.te>1.6&&estorba){di(o,G,'aparta',7);o.pide=1}o.te=min(o.te,1.9)}
    else if(o.te>1.25+.4*o.az(5)){ir(o,'corre');if(random()<.62&&Q.estilo!=='nariz')di(o,G,'bomba',9,1.1)}}
  }else if(o.est==='corre'){
   ve(o,L.x+dx*2.2,L.z+dz*2.2,Q.estilo==='nariz'?2.3:4.1,dt,L.g,G);mira(o,L.x+dx*3,L.z+dz*3,dt,G,.06)
   const a=(q.x-L.x)*dx+(q.z-L.z)*dz;q.y=max(q.y,.155);if(a>-.10||o.te>2.4){
    const s=Q.estilo;o.duele=s==='estrella'&&random()<.45;o.vy=s==='nariz'?2.5:s==='cabeza'?2.9:3.35;o.vh=s==='nariz'?1.35:s==='cabeza'?2.7:2.35;o.gv=L.g;q.y=M.suelo(L.x-dx*.12,L.z-dz*.12)
    o.T=(o.vy+Math.sqrt(o.vy**2+2*9.4*(q.y+.12)))/9.4;ir(o,'aire');o.pose.speed=o.pose.walked=0;o.giro_=s==='bomba'&&random()<.3?1:0;G.postura(o,'salto',{que:s,u:0,plancha:o.duele?1:0},.09);G.suena(o,'brinco',{hasta:14,tono:1.2})}
  }else if(o.est==='aire'){
   const u=o.te/o.T;q.x+=dx*o.vh*dt;q.z+=dz*o.vh*dt;o.vy-=9.4*dt;q.y+=o.vy*dt;const p=o.pose.postura;p.u=lim(u);p.giro=o.giro_*2*PI*sv((u-.05)/.85)
   if(u>=1)entra(o,G,o.duele?1.0:{bomba:.92,corre:.62,nariz:.42,cabeza:.30,estrella:.70}[Q.estilo]??.6,Q.estilo)
  }else if(o.est==='vuelve'){
   // Por detrás de la fila, que por el pasillo se tiran.
   const V=Q.vuelve,p=V[o.hito],d=ve(o,p[0],p[1],1.75,dt,null,G);if(d<.35)o.hito++;if(o.hito>=V.length)ir(o,'cola');o.vista[0]=.2*sin(o.t);o.vista[1]=.1
  }else{const antes=o.est;if(remoja(o,dt,G,Q.sale)){o.duele=0;ir(o,'vuelve')}else if(antes!==o.est&&o.est==='nada'){e.turno=(Q.k+1)%Q.n_;e.t=.5+1.1*random()}}
  mancha(o,G)},
 hace(c,t,dt,J,o){
  const E=o.est;if(E==='sale')return aFlote(c,t,o);if(o.pose.postura||E==='nada')return
  const f=sv(o.frio*1.6)*(1-o.anima)*(1-(o.tapa||0));if(E==='vuelve'||E==='cola')tirita(c,t,o,f*(E==='vuelve'?.9:1))
  alegre(c,t,o.anima,o.n)
  if(o.tapa>.01){c.cierra+=o.tapa;c.hy+=.4*o.tapa;for(const s of [-1,1])c.cabeza(s,o.tapa,[.105,.02+.02*s,.315],[-.22,.94,-.05],[0,.05,1],[1,-.5,.25],{agarre:.06,abre:.5})}
  if(E==='cola'){c.contenta+=.6;c.salto+=.016*(1-f)*abs(sin(t*5+o.n))}
  if(E==='prepara'&&o.hito){// Se frota las manos, mide, coge aire.
   const u=o.te,frota=pulso(u,.05,.20,.55,.70),aire=pulso(u,.62,1.05,1.30,1.6),v=sin(t*26)*.022;c.baja+=.05*frota+.09*pulso(u,1.0,1.25,9,9.1);c.tx+=.10*frota+.20*pulso(u,1.0,1.25,9,9.1);c.sube+=.03*aire;c.hincha+=.8*aire;c.contenta+=.9;c.sesga+=.7*frota
   for(const s of [-1,1])c.frente(s,frota,.010+s*v*.4,.235+s*v,.20,[-.30,.88,.30],[-1,0,.1],[1,-.6,-.2],{agarre:.08});c.salto+=.05*pulso(u,.62,.70,.72,.82)
   if(o.pide)c.libre(1,pulso(u%1.9,.2,.4,1.2,1.5),[.62,.25+.12*sin(t*9),.42],[.9,.25,.3],[0,-.2,1],[1,-.3,-.4],{agarre:.05})}
  if(E==='corre'){c.risa=1;c.contenta+=1;c.ceja+=.8;c.tx+=.10;if(o.q.estilo==='estrella'||o.q.estilo==='corre')for(const s of [-1,1])c.libre(s,sv(o.te*3),[.50,.72+.08*sin(t*15+s),.05],[.3,.93,.05],[-.2,0,1],[1,.1,-.3],{agarre:.02,abre:.8})}}
}

// ── Por el tobogán ──
// La escalera, la cola arriba, sentarse, la bajada con su peso en las curvas y el chapuzón.
const ruta=new T.CatmullRomCurve3(slide.map(p=>new T.Vector3(...p))),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3();let largo=0
const tramo=l=>{largo||=ruta.getLength();const u=lim(l/largo),p=ruta.getPointAt(u,v1),t=ruta.getTangentAt(u,v2),h=hypot(t.x,t.z)||1,g=atan2(t.x,t.z),cae=atan2(-t.y,h);const a=ruta.getTangentAt(max(0,u-.03),v3),ga=atan2(a.x,a.z),b=ruta.getTangentAt(min(1,u+.03),v3),gb=atan2(b.x,b.z);return {x:p.x,y:p.y,z:p.z,g,cae,nx:t.z/h,nz:-t.x/h,curva:atan2(sin(gb-ga),cos(gb-ga))/(largo*.06)}}
const SUBIDA=[[298.6,439.2],[297.36,438.3],[297.36,433.35],[296.3,433.2],[294.9,433.2]],PUESTOS=[[292.95,433.2],[293.85,433.25],[294.65,433.0]]
export const tobogan={
 lluvia:'igual',silueta:'pie',prefiere:8,adelanta:0,ojos:.80,lejos:3.2,saluda:false,fino:true,viste:'toalla',siempre:true,
 prepara(o,G){ir(o,'sube');o.vista=[0,0];o.frio=0;o.anima=0;o.hito=min(2,o.q.k);o.ys=o.p.y;if(o.q.jefe)o.e={arriba:[],t:0}},
 quita(o,G){G.M.mar.sale(o);const r=o.actor.root.rotation;r.set(0,r.y,0,'XYZ')},
 tick(o,dt,G){
  const M=G.M,K=G.K,j=o.q.jefe?o:G.mates(o).find(q=>q.q.jefe),e=j?.e;if(!e)return;o.te+=dt;if(o===j)e.t-=dt;const q=o.p,r=o.actor.root,mio=e.arriba.indexOf(o)
  // Quien juega también va a la cola: si está arriba, le toca antes.
  const yo=K.p.y>3.2&&hypot(K.p.x-293.4,K.p.z-433.2)<2.6,baja=K.p.y>.4&&K.p.x<292.4&&K.p.x>283&&K.p.z>421&&K.p.z<434.2,primero=yo&&hypot(K.p.x-292.9,K.p.z-433.2)<1.15
  o.frio=max(0,o.frio-dt*.07);if(o.frio>.2&&/vuelve|sube/.test(o.est)&&(o.gt=(o.gt||0)-dt)<0){o.gt=.18+.4*(1-o.frio);gotea(o,G,1,.55)}
  o.pose.ocupada=LLENAS;const anda=(x,z,v,g)=>{const d=ve(o,x,z,v,dt,g,G);o.ys=G.hacia(o.ys??q.y,q.y,15,dt);q.y=o.ys;return d}
  if(o.est==='sube'){
   const p=SUBIDA[o.hito],alto=o.hito>1&&o.hito<5,de=G.mates(o).some(m=>m.est==='sube'&&m.hito>=o.hito&&hypot(m.p.x-q.x,m.p.z-q.z)<.62&&hypot(m.p.x-p[0],m.p.z-p[1])<hypot(q.x-p[0],q.z-p[1])),tapa=hypot(K.p.x-q.x,K.p.z-q.z)<.75&&abs(K.p.y-q.y)<1&&hypot(K.p.x-p[0],K.p.z-p[1])<hypot(q.x-p[0],q.z-p[1])
   if(!de&&!tapa){if(anda(p[0],p[1],alto?1.15:1.9)<.28)o.hito++}else{o.pose.speed=o.pose.walked=0;o.vel=0}
   o.vista[0]=.15*sin(o.t*.9);o.vista[1]=alto?.16:.05;if(o.hito>=SUBIDA.length){e.arriba.push(o);ir(o,'arriba');o.moja_=9}
  }else if(o.est==='arriba'){
   const p=PUESTOS[min(2,mio+(yo&&!primero?1:primero?1:0))],d=anda(p[0],p[1],1.2,-PI/2+.10*sin(o.t*.7+o.n));mira(o,288,430,dt,G,.22);if(d>.2)o.te=min(o.te,.3)
   if(yo&&mio===0&&primero){if((o.harto=(o.harto||0)+dt)>2.8){o.harto=-7;di(o,G,'cola',7,1.7);o.senala=1.6}}
   o.senala=max(0,(o.senala||0)-dt)
   if(mio===0&&!yo&&!baja&&e.t<0&&d<.12&&o.te>.7){ir(o,'sienta');o.x0=[q.x,q.y,q.z];G.postura(o,'baja',{brazos:0,empuja:0},.42);G.suena(o,'charco',{hasta:9,tono:1.2,fuerza:.4})}
  }else if(o.est==='sienta'){
   const c=tramo(.30),u=sv(o.te/.45),b=pulso(o.te,.55,.85,1.0,1.12);q.set(mez(o.x0[0],c.x,u),mez(o.x0[1],c.y+.078,u),mez(o.x0[2],c.z,u));r.rotation.order='YXZ';encara(o,c.g,dt,G,6);o.pose.postura.empuja=b
   if(o.te>1.12){e.arriba.splice(mio,1);e.t=2.6;o.l=.30;o.v=2.3;o.w=o.wv=0;ir(o,'baja');if(random()<.7)di(o,G,'uaa',9,1.6);G.suena(o,'chorrito',{hasta:16,tono:.7,fuerza:1.1})}
  }else if(o.est==='baja'){
   const n=max(1,Math.ceil(dt*90)),h=dt/n;let c;for(let i=0;i<n;i++){c=tramo(o.l);o.v=max(2,o.v+h*(9.8*(sin(c.cae)*1.05-.024)-.040*o.v*o.v));o.l+=h*o.v;o.wv+=h*(-c.curva*o.v*o.v*1.15-19*o.w-3.2*o.wv);o.w=lim(o.w+h*o.wv,-.26,.26)}
   q.set(c.x+c.nx*o.w,c.y+.078+.55*o.w*o.w,c.z+c.nz*o.w);r.rotation.order='YXZ';r.rotation.set(c.cae*.92,c.g,o.w*1.6);const p=o.pose.postura;p.empuja=0;p.inclina=c.cae;p.ladeo=o.w*3;p.brazos=G.hacia(p.brazos,o.q.estilo==='agarra'?0:o.te>.35?1:0,6,dt);o.vista=[-o.wv*.3,0]
   if((o.gt=(o.gt||0)-dt)<0){o.gt=.055;if(o.dc<20)M.motas({x:q.x-sin(c.g)*.25,y:q.y+.05,z:q.z-cos(c.g)*.25},{n:2,color:['#eafcff','#cdeff6'],vel:.5,sube:.8,cae:6,roza:.6,dur:.4,tam:.013,crece:1,suave:0,ancho:.16,alfa:.85})}
   if(o.l>=largo-.05){o.vy=-o.v*sin(c.cae)+.9;o.vh=o.v*cos(c.cae);o.gv=c.g;ir(o,'aire');G.postura(o,'salto',{que:o.q.estilo==='agarra'?'nariz':'estrella',u:.25},.16)}
  }else if(o.est==='aire'){
   o.vy-=9.6*dt;q.x+=sin(o.gv)*o.vh*dt;q.z+=cos(o.gv)*o.vh*dt;q.y+=o.vy*dt;r.rotation.x=G.hacia(r.rotation.x,0,5,dt);r.rotation.z=G.hacia(r.rotation.z,0,5,dt);o.pose.postura.u=lim(.25+o.te*1.6);if(q.y<-.10||o.te>1)entra(o,G,.50,'estrella')
  }else if(o.est==='vuelve'){
   const V=o.q.vuelve,p=V[o.hito],lejos=o.hito<V.length-1,d=anda(p[0],p[1],lejos?2.5:1.9);if(d<.4)o.hito++;o.vista[0]=.2*sin(o.t);o.vista[1]=.08;if(o.hito>=V.length)ir(o,'sube')
  }else if(remoja(o,dt,G,o.q.sale)){o.ys=o.p.y;ir(o,'vuelve')}
  mancha(o,G)},
 hace(c,t,dt,J,o){
  const E=o.est;if(E==='sale')return aFlote(c,t,o);if(o.pose.postura||E==='nada')return
  if(E==='vuelve'||E==='sube')tirita(c,t,o,sv(o.frio*1.5-.5)*(o.pose.speed>2?.0:.8));if(E==='vuelve'&&o.frio>.5){c.risa=max(c.risa||0,.5);c.contenta+=.6}
  if(E==='arriba'){// Las manos en la cuerda y mirando abajo, con cosquillas en la barriga.
   const m=o.senala>0?1:0;c.contenta+=.8;c.ceja+=.5;c.salto+=.014*abs(sin(t*4.4+o.n));c.tx+=.08;for(const s of [-1,1]){if(m&&s<0)continue;c.frente(s,1,.045,.235+.012*sin(t*5+s),.150,[-.60,.55,.45],[-.4,-.2,-1],[1,-.6,-.3],{agarre:.5})}
   if(m)c.libre(-1,sv(o.senala*3)*sv((1.6-o.senala)*5),[-.05,-.02+.06*sin(t*8),.93],[-.04,-.04,1],[-.5,-.8,0],[1,-.5,-.2],{indice:1,agarre:.9})}}
}
