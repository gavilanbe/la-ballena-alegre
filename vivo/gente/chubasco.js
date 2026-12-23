// Cuando llueve, la gente de fondo hace lo que haría cualquiera: mirar arriba con la primera gota, levantarse,
// taparse con lo que tenga a mano y correr a la sombrilla o al techo más cercano. Allí se aprietan, y cuando
// escampa cada cual vuelve a su toalla y sigue con lo suyo. Quien no tiene dónde meterse se va por la calle.
//
// Vale para cualquier oficio sin que diga nada. Si a uno la lluvia le da igual (ya está en el agua), lo dice con
// `lluvia:'igual'`; si antes tiene algo que hacer, `lluvia(o,G)` lo empieza y contesta cuántos segundos le lleva
// (o nada, y entonces se queda). A los que pasan por la calle los apura paso.js; a los vecinos, aquí abajo.
import * as T from 'three'
import {camino} from '../../camino.js'
import {libroTecho,pajaSuelta,cubo,palaPlaya} from './ajuar.js'
import {idioma} from './holas.js'
const {hypot,atan2,sin,cos,min,max,abs,exp,PI,random}=Math
const vuelta=a=>atan2(sin(a),cos(a)),lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),elige=L=>L[random()*L.length|0]
export const DICHO={
 gota:{ca:'Ha caigut una gota?',es:'¿Eso ha sido una gota?',nl:'Voelde ik een druppel?',de:'War das ein Tropfen?',fr:'C’était une goutte ?',en:'Was that a drop?',it:'Era una goccia?',eu:'Tanta bat izan da?',da:'Var det en dråbe?'},
 corre:{ca:'Que ens mullem!',es:'¡¡Que nos mojamos!!',nl:'Rennen!',de:'Nichts wie weg!',fr:'Vite, vite !',en:'Leg it!',it:'Via, via!',eu:'Korrika!',da:'Løb!'},
 caben:{ca:'Hi cabem, hi cabem!',es:'¡Cabemos, cabemos!',nl:'Schuif eens op!',de:'Rutscht mal zusammen!',fr:'Serrez-vous un peu !',en:'Budge up!',it:'Stringetevi!',eu:'Estutu pixka bat!',da:'Ryk sammen!'},
 aqui:{ca:'Quatre gotes, home.',es:'Esto son cuatro gotas.',nl:'Net als thuis.',de:'Im Prospekt schien die Sonne.',fr:'Ça va passer.',en:'Proper British summer, this.',it:'E le mie scarpe?',eu:'Hau ez da euria, sirimiria da.',da:'Dejligt vejr!'},
 ropa:{ca:'La roba estesa!',es:'¡¡La ropa tendida!!',nl:'De was!',de:'Die Wäsche!',fr:'Mon linge !',en:'The washing!',it:'I panni stesi!',eu:'Arropa zintzilik!',da:'Vasketøjet!'},
 yo:{ca:'Ei! I jo què?',es:'¡Eh! ¿¡Y yo qué!?',nl:'Hé! En ik dan?',de:'Hey! Und ich?',fr:'Hé ! Et moi ?',en:'Oi! What about me?',it:'Ehi! E io?',eu:'Aizue! Eta ni?',da:'Hey! Hvad med mig?'}}
export const di=(o,G,que,dur=1.8)=>G.dice(o,DICHO[que][idioma(o.ficha.id)],{dur})

// Las manos en la cabeza, a modo de tejado; `manos`, cuánto pone cada una. Con `cosa`, sujetan lo que lleven encima.
export function tejadillo(c,w,t,manos=[1,1],cosa=0){
 for(const s of [-1,1]){const k=w*manos[s<0?0:1];if(k<.01)continue;const v=.010*sin(t*13+s);c.manos[s<0?0:1].w*=1-k;c.cabeza(s,k,cosa?[.175,.285+v,.05]:[.095,.300+v,.045+.03*s],cosa?[-.45,.55,.60]:[-.72,.10,.62],cosa?[-.55,-.80,0]:[0,-1,.05],[1,.15,-.10],{agarre:cosa?.42:.04,abre:cosa?0:.25})}
 c.hx+=.16*w;c.tx+=.13*w;c.sube+=.05*w;c.aprieta+=.55*w;c.cierra+=.28*w;c.ceja-=.15*w;c.contenta*=1-.8*w}

// ── Con qué se tapa cada cual: lo que tuviera entre manos, si sirve ──
// Se lo lleva a la cabeza (y, claro, en la toalla ya no está). `lleva` son las cosas de su oficio que dejan de verse.
function tapa(o){
 const i=o.n+(o.az(1)*6|0),sobre=(m,y,z,k,rx=0,ry=0,rz=0,...lleva)=>{m.position.set(0,y,z);m.scale.setScalar(k);m.rotation.set(rx,ry,rz);return {m,lleva}}
 if(o.libro)return sobre(libroTecho(i),.338,.01,1.55,0,0,0,o.libro,o.hoja)
 if(o.gorro)return o.gorro.name.startsWith('Libro')?sobre(libroTecho(i),.338,.01,1.55,0,0,0,o.gorro):sobre(pajaSuelta(i),.185,-.02,2.05,-.10,0,0,o.gorro)
 if(o.q.oficio==='cava')return sobre(cubo(i),.455,-.01,1.75,PI,.5,.06,o.cubo)
 if(o.q.oficio==='palas')return sobre(palaPlaya(o.n),.335,-.20,1.35,PI/2,0,0,o.pala)
 return null}
// Una pelota que se queda sin nadie: cae, bota y rueda un poco.
function botando(M,m){const r=/^Balón/.test(m.name)?.125:.03;let v=0,x=(random()-.5)*1.2,z=(random()-.5)*1.2;M.anima(2.4,(u,dt)=>{v-=9*dt;x*=1-1.4*dt;z*=1-1.4*dt;const p=m.position;p.x+=x*dt;p.z+=z*dt;p.y+=v*dt;m.rotation.x+=z*dt/r;m.rotation.z-=x*dt/r;const y=M.suelo(p.x,p.z)+r;if(p.y<y){p.y=y;v=abs(v)>.7?-v*.5:0}})}

// ── El oficio de quien corre a cubierto. Las fases: alza, corre, techo, vuelve, posa y marcha ──
const BAJO=.42 // De una silla o una tumbona no hay que levantarse desde el suelo.
export const huye={
 siempre:true,silueta:null,saluda:false,previo:0,lejos:4,mancha:[.9,.9,0],
 prepara(o,G){
  o.fase='alza';o.tf=o.vel=o.giro=o.i=0;o.pose.tardaPostura=.26;o.x0=o.p.x;o.y0=o.p.y;o.z0=o.p.z
  if(o.depie)o.pose.funde=.24;else G.postura(o,'levanta',{u:o.alto?BAJO:0},.30,.03)
  if(o.tapa)G.cuelga(o,o.tapa.m,'cabeza',...o.tapa.m.position.toArray())
  o.actor.director.animo?.({sorpresa:1})},
 mueve(o,dt,G){G.chubasco.mueve(o,dt)},
 hace(c,t,dt,J,o,G){
  const F=o.fase,cosa=o.tapa?1:0,tarda=o.depie?.05:.34
  o.kt=hacia(o.kt||0,F==='corre'||F==='alza'&&o.tf>tarda?1:F==='techo'&&(o.raso&&G.M.tiempo.llueve>.05||cosa&&o.tf<2.2)?.8:0,F==='alza'?11:6,dt);if(o.kt>.01&&!o.pose.postura)tejadillo(c,o.kt,t,cosa&&o.az(8)<.6?[1,0]:[1,1],cosa)
  // A cubierto, empapado y encogido un rato.
  const k=F==='techo'?sv(o.tf/.5)*(1-sv((o.tf-2.6-2*o.az(9))/.9)):0
  if(k>.01){const v=sin(t*41);c.sube+=.05*k;c.tx+=.12*k;c.tz+=.016*v*k;c.hx+=.08*k;c.aprieta+=.6*k;c.ceja+=.5*k;if(!cosa&&!o.raso)for(const s of [-1,1])c.frente(s,k,s<0?-.118:-.108,s<0?.330:.285,.050+(s<0?.026:0),[-.72,.68,.06],[0,0,-1],[1,-.75,.40],{agarre:.22})}
  if(F==='alza'){const s=1-sv((o.tf-.45)/.4);c.ceja+=.9*s;c.boca=max(c.boca||0,.5*s);c.contenta*=.2}else if(F==='corre')c.ceja+=.25;if(F==='vuelve'||F==='marcha')c.contenta+=.5},
 tick(o,dt,G){
  const p=o.pose.postura,b=o.alto?BAJO:0;if(p)p.u=o.fase==='alza'?b+(1-b)*lim((o.tf-.18)/.46):o.fase==='posa'?1-(1-b)*lim((o.tp-.10)/.42):p.u
  if(o.pose.pisada&&o.d<12){G.suena(o,'pasoSuelo',{hasta:9,fuerza:.4,tono:.95+.16*random()});if(o.vel>1.6)chapotea(o,G)}
  // Bajo techo, a escurrirse.
  if(o.fase==='techo'&&!o.tapa&&!o.raso&&!o.pasmo&&(o.escurre=(o.escurre??3.6+3*o.az(16))-dt)<0){o.escurre=7+6*random();if(o.d<18)G.gesto(o,elige(['pelo','sudor','camiseta','resopla','manos']),2)}},
 replica(o){return DICHO.aqui[idioma(o.ficha.id)]}
}
// Corriendo por lo mojado, cada pisada levanta agua; y si cae en un charco, más.
export function chapotea(o,G){
 const {M}=G,{x,y,z}=o.p;if(M.tiempo.llueve<.25||M.tiempo.cubierto(x,z))return
 const h=M.tiempo.enCharco(x,z,1);if(h)return M.tiempo.salpica(h,x,z,.24)
 M.motas({x,y:y+.03,z},{n:4,color:['#eafcff','#c4e4ee'],vel:.75,sube:.85,cae:7,roza:.6,dur:.32,tam:.012,crece:.8,suave:0,alfa:.8})}

export function crearChubasco(K,M,gentio){
 const G=gentio.G,q3=new T.Vector3(),huidos=[],olvidadas=[],cubre=(x,z,y)=>M.tiempo.techos.cubierto(x,z,y??M.suelo(x,z))
 let est='seco',t=0,px=0,pz=0,dijo=-99,mira=0
 // Que no hablen todos a la vez.
 const suelta=(o,que,cada=5,dur)=>{if(G.t-dijo<cada||o.d>13||!o.seve||M.hablan()>1)return;dijo=G.t;di(o,G,que,dur)}
 const alRaso=o=>!cubre(o.p.x,o.p.z,o.p.y)
 function gotas(){
  for(const o of gentio.vivos){if(o.f.lluvia==='igual'||o.f.ciego||!alRaso(o))continue;const g=o.actor.root.rotation.y;o.pasmo={p:{x:o.p.x+1.5*sin(g),y:o.p.y+6,z:o.p.z+1.5*cos(g)},en:2.6*random(),t:1.1+.7*random(),asombro:.35}}
  const o=gentio.vivos.filter(o=>o.pasmo&&o.d<11).sort((a,b)=>a.d-b.d)[0];if(o)M.luego(1.5,()=>{if(!o.fuera)suelta(o,'gota',0,2)})}
 // Rompe a llover: un respingo, y cada cual reacciona cuando puede. Los que juegan juntos, a la vez.
 const deJuego=o=>o.q.grupo&&!o.f.tumbado&&o.q.oficio!=='entierra'
 function cae(){
  const juegos={}
  for(const o of gentio.vivos){
   const l=o.f.lluvia;if(o.suelta)continue
   if(l==='igual'||!alRaso(o)){o.q.seco=true;continue}
   let en=.25+.9*random()+(o.f.ciego?1.1:0)+.02*o.d
   if(typeof l==='function'){const s=l(o,G);if(!s){o.q.seco=true;continue}en=s}
   o.seVa=deJuego(o)?(juegos[o.q.grupo]??=en):en}}

 // ── Dónde meterse ──
 const BUSCA=500
 // A cuánto queda un punto de alguien: de quien está tumbado, del cuerpo entero.
 function hueco(o,x,z){const q=o.p;if(!o.f?.tumbado)return hypot(q.x-x,q.z-z);const g=o.actor.root.rotation.y,dx=x-q.x,dz=z-q.z,l=lim(dx*sin(g)+dz*cos(g),-.75,.6);return hypot(dx-sin(g)*l,dz-cos(g)*l)}
 const pillado=(x,z,r=.5)=>huidos.some(h=>h.meta&&hypot(h.meta.x-x,h.meta.z-z)<r)||gentio.vivos.some(o=>!o.suelta&&hueco(o,x,z)<r)||K.gente.some(b=>{const m=b.orden?.ruta?.at(-1);return hypot((m?m[0]:b.p.x)-x,(m?m[1]:b.p.z)-z)<r})
 function refugio(p){
  const y=M.suelo(p.x,p.z);let prueba=0
  for(let d=.9;d<15;d+=.55)for(let n=max(8,d*3|0),a=0;a<n;a++){
   const g=a/n*2*PI+d,x=p.x+sin(g)*d,z=p.z+cos(g)*d
   if(!cubre(x,z)||!cubre(x+.3,z)||!cubre(x-.3,z)||!cubre(x,z+.3)||!cubre(x,z-.3)||abs(M.suelo(x,z)-y)>.45)continue
   if(pillado(x,z)||hypot(K.p.x-x,K.p.z-z)<.8||huidos.filter(h=>h.meta&&hypot(h.meta.x-x,h.meta.z-z)<1.7).length>4)continue
   q3.set(x,0,z);if(M.choca(q3,y+.4,.22))continue
   // Que se llegue andando, no atravesando una pared.
   const r=d<1.6?[[x,z]]:camino(p,[[x,z]],BUSCA);if(r?.length&&(r.length>1||M.recto(p.x,p.z,x,z)))return {x,z,ruta:r}
   if(++prueba>5)return null}
  return null}
 // Desde dónde se echa a andar: de una silla, una tumbona o una hamaca se baja por el lado que esté libre.
 function alPie(p,a){
  const y=p.y??M.suelo(p.x,p.z),libre=(x,z)=>{q3.set(x,0,z);const h=M.suelo(x,z);return abs(h-y)<.5&&!M.choca(q3,max(0,h),.2899)}
  if(libre(p.x,p.z))return {x:p.x,z:p.z}
  let r=null,n0=1e9;for(let d=.3;d<1.75;d+=.1)for(let k=0;k<20;k++){const g=a+k*PI/10,n=d+.4*abs(cos(g-a)),x=p.x+sin(g)*d,z=p.z+cos(g)*d;if(n<n0&&libre(x,z)){n0=n;r={x,z}}}
  return r||{x:p.x,z:p.z}}
 // Quien no tiene dónde, calle adelante hasta perderse de vista. Desde la arena, por la pasarela más cercana. Si no hay
 // manera de salir (null), se queda donde está, aguantando el chaparrón.
 function salida(p){
  const {N}=gentio.paso.plano,L=[],D=new Map(),por=new Map(),F=new Set(),arranca=(i,l)=>{if(l<(D.get(i)??1e9)){D.set(i,l);F.add(i)}}
  if(p.z>462){
   const X=gentio.paso.pasarelas.reduce((a,b)=>abs(a-p.x)<abs(b-p.x)?a:b);L.push([X+(random()-.5)*.8,470.5],[X,458.5])
   let i0=0,d0=1e9;N.forEach((n,i)=>{const d=hypot(n.x-X,n.z-457);if(n.z<461&&d<d0){d0=d;i0=i}});arranca(i0,0)
  }else{
   // De la parcela a la calle, por donde se pueda pasar.
   const C=[];N.forEach((n,i)=>{for(const e of n.s){const m=N[e.b];if(e.b<i||e.playa||n.z>461||m.z>461)continue;const u=lim(((p.x-n.x)*(m.x-n.x)+(p.z-n.z)*(m.z-n.z))/(e.l*e.l||1)),x=n.x+(m.x-n.x)*u,z=n.z+(m.z-n.z)*u,d=hypot(x-p.x,z-p.z);if(d<19)C.push({x,z,d,a:i,b:e.b})}})
   C.sort((a,b)=>a.d-b.d);const visto=[]
   for(const c of C){if(visto.some(v=>hypot(v.x-c.x,v.z-c.z)<2.5))continue;visto.push(c);const r=c.d<.3?[]:camino(p,[[c.x,c.z]],BUSCA);if(r){L.push(...r);for(const i of [c.a,c.b])arranca(i,hypot(N[i].x-c.x,N[i].z-c.z));break}if(visto.length>4)break}
   if(!F.size)return null}
  let fin=null
  while(F.size){let m=null;for(const i of F)if(m==null||D.get(i)<D.get(m))m=i;F.delete(m);const n=N[m],d=D.get(m);fin=m;if(d>95||d>12&&hypot(n.x-K.p.x,n.z-K.p.z)>44)break
   for(const e of n.s){if(e.playa||N[e.b].z>461)continue;const v=d+e.l+(hypot(N[e.b].x-K.p.x,N[e.b].z-K.p.z)<7?30:0);if(v<(D.get(e.b)??1e9)){D.set(e.b,v);por.set(e.b,m);F.add(e.b)}}}
  const R=[];for(let i=fin;i!=null;i=por.get(i))R.unshift([N[i].x,N[i].z]);return [...L,...R]}

 // ── De tomar el sol a salir corriendo ──
 // Es la misma persona con otro oficio: del guardarropa sale con el cuerpo tal y como estaba, y funde desde ahí.
 function levanta(o){
  const {q,p,n}=o,{x,y,z}=p,a=o.actor.root.rotation.y,depie=!o.pose.postura&&!o.pose.silla,alto=!!o.pose.silla||o.f.silueta==='tumbona'||o.f.silueta==='hamaca',cubierta=tapa(o),deja=[]
  // Lo que está en el suelo se queda ahí; lo que iba en las manos, no.
  for(const m of [...o.cosas]){
   const suya=m.parent===o.actor.root;if(m.name==='Sombra de pelota'||m.parent!==K.scene&&!suya||cubierta?.lleva.includes(m))continue
   if(suya)K.scene.attach(m);if(m===o.esc){m.rotation.set(PI/2-.02,o.az(3)*6,0);m.position.y=M.suelo(m.position.x,m.position.z)+.03}
   o.cosas.splice(o.cosas.indexOf(m),1);deja.push(m);if(/^(Balón|Bolita)/.test(m.name))botando(M,m)}
  const juego=deJuego(o),viste=q.viste||(q.lugar==='playa'?o.f.viste:0)||q.lugar;gentio.baja(o)
  const v=gentio.sube({n:q.n,id:q.id,sem:q.sem,lugar:q.lugar,viste,x,y,z,a,oficio:'huye',pasa:true},{suelta:true,antes:q,n,alto,depie,tapa:cubierta,deja,sinVuelta:juego})
  if(!juego)q.huido=v;q.mojado=true;huidos.push(v);const s=v.pie=alPie(p,a);if(hypot(s.x-x,s.z-z)>.02)v.lado=[s.x-x,s.z-z]
  v.meta=refugio(s);v.ruta=v.meta?v.meta.ruta:salida(s);if(!v.ruta){v.raso=true;v.ruta=[];v.meta={x:s.x,z:s.z}}
  return v}
 const pasa=(o,fase)=>{o.fase=fase;o.tf=o.i=0;o.traba=o.lento=0}
 function regresa(o){const q=o.pie;if(!o.antes.o)o.antes.huido??=o;pasa(o,'vuelve');o.meta=null;o.ruta=hypot(q.x-o.p.x,q.z-o.p.z)<17&&camino({x:o.p.x,z:o.p.z},[[q.x,q.z]],700)||[[q.x,q.z]]}
 // Otra vez en su sitio, con lo que tenía donde lo dejó.
 function posa(o){
  const q=o.antes,n=o.n,desde=o.actor.cadera.getWorldPosition(new T.Vector3()),t=o.t;for(const m of o.deja)m.parent?.remove(m);o.deja.length=0;quita(o);if(q.o)return
  const v=gentio.sube(q,{n,funde:{s:o.depie?.35:.62,desde}});v.t=t}
 function quita(o){const i=huidos.indexOf(o);if(i>=0)huidos.splice(i,1);if(o.antes.huido===o)o.antes.huido=null;olvidadas.push(...o.deja);o.deja.length=0;if(!o.fuera)gentio.baja(o)}

 function mueve(o,dt){
  if(o.fuera)return
  const q=o.p,r=o.actor.root.rotation,x0=q.x,z0=q.z,F=o.fase;o.tf+=dt
  const encara=(g,v=6)=>{const e=vuelta(g-r.y);o.giro=hacia(o.giro,lim(e*v,-5.5,5.5),11,dt);r.y=vuelta(r.y+o.giro*dt);return e},para=()=>{o.vel=hacia(o.vel,0,12,dt)}
  // Volviendo, se para a mirar lo que haya que mirar.
  const w=o.pasmo?.ya&&F!=='corre'&&F!=='alza'&&o.pasmo.p
  if(w&&F!=='posa'){para();if(abs(vuelta(atan2(w.x-q.x,w.z-q.z)-r.y))>.35||abs(o.giro)>.2)encara(atan2(w.x-q.x,w.z-q.z),3.4);if(o.vel>.03){q3.set(q.x+sin(r.y)*o.vel*dt,q.y,q.z+cos(r.y)*o.vel*dt);gentio.paso.pisa(o,q3,dt)}}
  else if(F==='alza'){
   const dura=o.depie?.34:.74
   if(o.lado){const k=sv(o.tf/.5);q.x=o.x0+o.lado[0]*k;q.z=o.z0+o.lado[1]*k;q.y=o.y0+(M.suelo(o.pie.x,o.pie.z)-o.y0)*k}
   const m=o.ruta[0];if(m&&o.tf>.25)encara(atan2(m[0]-q.x,m[1]-q.z),4);if(!o.lado)q.y=hacia(q.y,M.suelo(q.x,q.z),12,dt)
   if(o.tf>dura-.08&&o.pose.postura)o.pose.postura=null
   if(o.tf>dura){pasa(o,'corre');if(random()<.6)suelta(o,'corre',2.4,1.4)}
  }else if(F==='corre'||F==='vuelve'||F==='marcha'){
   let m=o.ruta[o.i];while(m&&hypot(m[0]-q.x,m[1]-q.z)<(o.i<o.ruta.length-1?.85:.10))m=o.ruta[++o.i]
   if(!m){
    para();if(F==='vuelve'){pasa(o,'posa');o.tp=0}else if(F==='corre'&&o.meta){pasa(o,'techo');o.gira=null;if(huidos.filter(h=>h.fase==='techo'&&hypot(h.p.x-q.x,h.p.z-q.z)<1.7).length>2)suelta(o,'caben',6)}else if(!o.seve||o.d>40)o.fin='quita'}
   else{
    const d=hypot(m[0]-q.x,m[1]-q.z),ult=o.i===o.ruta.length-1,g=atan2(m[0]-q.x,m[1]-q.z),e=encara(g,F==='corre'?6:4.5),prisa=F==='corre'?(o.ficha.nino?3.3:o.ficha.edad==='abuelo'?2.0:2.9):1.25,v=prisa*(.92+.16*o.az(12))*(ult&&F!=='marcha'?min(1,.18+d/.9):1)*lim(.2+.8*cos(e),.12,1)
    o.vel=hacia(o.vel,v,v<o.vel?8:3.6,dt);const cerca=ult&&d<.7,h=cerca?g:r.y,l=min(o.vel*dt,cerca?d:9);q3.set(q.x+sin(h)*l,q.y,q.z+cos(h)*l);gentio.paso.pisa(o,q3,dt)
    // Un sitio al que no hay manera de llegar se da por bueno desde cerca.
    if(ult&&(o.lento=hypot(q.x-x0,q.z-z0)<o.vel*dt*.3?(o.lento||0)+dt:0)>.8)o.i++
    // Al salir al raso, el arcoíris.
    if(F!=='corre'&&!o.arco&&M.tiempo.va.arco>.4&&o.tf>1&&!cubre(q.x,q.z)){o.arco=true;const h=M.tiempo.haciaArco;o.pasmo={p:{x:q.x+60*sin(h),y:q.y+26,z:q.z+60*cos(h)},en:.1,t:3+2.4*random(),asombro:.9,gesto:random()<.45?elige(['puntillas','manos']):null}}}
  }else if(F==='techo'){
   para()
   // De cara a la lluvia.
   if(o.raso)o.gira??=r.y;if(o.gira==null){for(let d=.6;d<5&&o.gira==null;d+=.6)for(let a=0;a<12;a++){const g=r.y+PI+a*.5236*(a%2?1:-1);if(!cubre(q.x+sin(g)*d,q.z+cos(g)*d)){o.gira=g;break}}o.gira??=r.y+PI}
   if(abs(vuelta(o.gira-r.y))>.06||abs(o.giro)>.05)encara(o.gira,3.6);else o.giro=hacia(o.giro,0,10,dt)
   o.vista=[.45*sin(o.t*.5+o.n),-.12+.10*sin(o.t*.31)]
   if(est==='cae'&&o.tf>5+5*o.az(14)&&!o.dijo&&o.d<9){o.dijo=true;suelta(o,'aqui',9,2.6)}
   // Escampa. Se espera un poco, por si acaso, y no salen todos a la vez.
   if(est!=='cae'&&M.tiempo.llueve<.02&&(o.sale=(o.sale??1.6+5*random())-dt)<0){const r=o.sinVuelta&&salida(q);if(r){pasa(o,'marcha');o.meta=null;o.ruta=r}else regresa(o)}
  }else if(F==='posa'){
   para();const e=encara(o.antes.a,4.4);o.lista||=abs(e)<.10&&o.tf>.25
   // Quien se tumba o se sienta en el suelo, primero se agacha.
   if(o.lista){if(!o.tp&&!o.depie)G.postura(o,'levanta',{u:1},.16);o.tp+=dt;if(o.depie||o.tp>.52)o.fin='posa'}}
  gentio.paso.respeta(o)
  const d=hypot(q.x-x0,q.z-z0),anda=F==='alza'?0:d,v=anda/max(1e-4,dt),antes=o.pose.speed;o.pose.walked+=anda;o.pose.speed=hacia(antes,v,12,dt);o.pose.turn=o.giro;o.pose.accel=hacia(o.pose.accel||0,lim((o.pose.speed-antes)/max(1e-4,dt),-4,4),7,dt)
  if(!o.fin&&(!o.meta&&(F==='corre'||F==='marcha')&&!o.seve&&o.d>16||o.d>66))o.fin='quita'}

 // ── Los vecinos: se cubren, y si van de paseo aprietan el paso. A quien tienen delante lo atienden igual ──
 function vecinos(dt,L){
  for(const b of K.gente){
   if(b.wet||!b.tapado&&L<.2)continue
   const contigo=b.talk>0||b.greeting>=0||(b.parada||b.focus>0)&&hypot(b.p.x-K.p.x,b.p.z-K.p.z)<3.2,quiere=L>.2&&!b.orden&&!contigo&&!cubre(b.p.x,b.p.z,b.p.y)?1:0,k=b.tapado=hacia(b.tapado||0,quiere,quiere?7:4,dt);b.prisa=1+.95*k
   const e=b.eyes/1.105,E=b.bajoLluvia||={inclina:0,nuca:0,cara:{aprieta:0,cierra:0,ceja:0,sube:0},mano:s=>b.obj||b.agarra?null:{k:E.k,x:s*.085*e,y:1.235*e,z:.055*e,rx:-2.75,rz:s*-.75,forma:'abierta',fuera:1,alza:.45}}
   E.k=k;E.inclina=.13*k;E.nuca=.10*k;E.cara.aprieta=.6*k;E.cara.cierra=.35*k;E.cara.ceja=-.2*k
   if(k<.004){if(b.pose.encargo===E)b.pose.encargo=null;b.tapado=0;b.prisa=1}else b.pose.encargo||=E}}

 function tick(dt){
  const L=M.tiempo.llueve,salto=hypot(K.p.x-px,K.p.z-pz)>12;px=K.p.x;pz=K.p.z;t+=dt
  if(est==='seco'&&L>.03){est='gotas';t=0;gotas()}
  if((est==='gotas'||est==='escampa')&&L>.30&&M.tiempo.techos.listo){est='cae';t=0;cae()}
  if(est==='gotas'&&L<=.001)est='seco'
  if(est==='cae'&&L<.04){est='escampa';t=0;for(const q of gentio.plazas)q.seco=q.mojado=false;for(const o of gentio.vivos)o.seVa=undefined}
  if(est==='escampa'&&t>58&&!huidos.length)est='seco'
  // Los de un mismo juego lo dejan todos de golpe; de los demás, uno por fotograma.
  if(est==='cae')for(const o of [...gentio.vivos]){if(!(o.seVa>-1)||o.suelta||o.fuera)continue;o.seVa-=dt;if(o.seVa>0)continue;if(deJuego(o))gentio.vivos.filter(h=>h.q.grupo===o.q.grupo&&!h.suelta).forEach(levanta);else levanta(o);break}
  for(const o of [...huidos]){if(o.fin==='posa')posa(o);else if(o.fin||o.fuera||salto&&hypot(o.p.x-K.p.x,o.p.z-K.p.z)>30)quita(o)}
  vecinos(dt,L)
  // Lo que se quedó en la arena desaparece cuando nadie lo ve.
  if((mira-=dt)<0){mira=.6;for(let i=olvidadas.length-1;i>=0;i--){const m=olvidadas[i];if(salto||M.dist(m.position)>40||!M.enPantalla(m.position.x,m.position.z,.1)){m.parent?.remove(m);olvidadas.splice(i,1)}}}}
 return G.chubasco={tick,mueve,huidos,olvidadas,pillado,refugio,salida,alPie,get est(){return est},
  // ¿Hay que dejar vacío este sitio? Mientras llueve, los que están al raso; después se van llenando poco a poco.
  vacia(q){
   if(q.huido)return true
   if(q.o?.seVa>-1&&M.dist(q)<26)return false
   if(est==='seco'||est==='gotas'||q.seco||q.asiento||gentio.oficios[q.oficio].lluvia==='igual')return false
   const k=gentio.azar(q.n??0,34);return est==='cae'?q.mojado||t>4.5*k&&!(M.dist(q)<21&&cubre(q.x,q.z,q.y)):!q.o&&t<9+46*k},
  // Al raso no se pone a nadie nuevo mientras cae.
  espera:q=>est==='cae'&&!q.seco&&!q.asiento&&gentio.oficios[q.oficio].lluvia!=='igual'&&!cubre(q.x,q.z,q.y),
  limpiar(){
   for(const m of [...olvidadas,...huidos.flatMap(o=>o.deja)])m.parent?.remove(m);for(const o of huidos)o.deja.length=0;huidos.length=olvidadas.length=0;est='seco';for(const q of gentio.plazas){q.huido=null;q.seco=q.mojado=false}
   for(const b of K.gente){if(b.pose.encargo&&b.pose.encargo===b.bajoLluvia)b.pose.encargo=null;b.tapado=0;b.prisa=1}}}
}
