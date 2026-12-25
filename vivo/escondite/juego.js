// El escondite, sea donde sea: primero paras tú y luego para la primera persona que encontraste.
// Cada sitio es una ficha (lavabos.js, parque.js) con su base, sus rincones y sus trampas; aquí está lo que pasa y en qué orden.
//   corro → cuenta → busca ⇄ hallazgo → carrera → cambio → corre → dentro → carrera → fin
import {crearCapa} from './capa.js'
import {crearCuenta} from './contar.js'
import {crearMomento,HALLAZGOS,preparaRamas} from './hallazgos.js'
import {crearCarrera} from './carrera.js'
import {crearQuien} from './quien.js'
import {crearDentro,preparaMosca} from './dentro.js'
import {crearEspera} from './espera.js'
import {crearPicardias} from './picardias.js'
import {bajada,plof} from './hallazgos-parque.js'
import {add,quitar} from '../../fisica.js'
import {sin,cos,PI,min,max,abs,atan2,hypot,random,round,lim,mez,sv,hacia,elige,baraja,sueltaMochila,viste,desmonta,testa,centra} from './comun.js'
import {busto,lookDe} from '../monigotes.js'
const TONO={0:1.15,4:1.3,7:1.05,9:1.0,13:1.0,21:.62,22:1.22}
// Se puede contar con alguien si está suelto o esperando; y también si está en un rato (oyendo la megafonía, dando de comer a los gorriones): al empezar un plan, los ratos se acaban.
export const puede=(M,i)=>{const q=M.dueno(i);return M.disponible(i)||q!=null&&q!=='prestado'&&!M.plan(q)}
// Quien lo propone, con las manos en los ojos y mirando por entre los dedos: a qué se juega, sin leer.
export const tapada=quien=>d=>{busto(quien,'risa')(d);for(const s of [-1,1]){d.en(32+s*8.6,36,s*.16,d=>{d.forma('M-7 1Q-7.6 -5 -5.6 -5.4L-5.2 -12Q-3.8 -14 -2.6 -12L-2.2 -6L-1.4 -13.6Q0 -15.4 1.4 -13.6L1.7 -6L2.8 -11.8Q4.4 -13.4 5.4 -11.4L6 -4Q8 2 5 7Q0 11 -5 7Z','#'+(lookDe(quien).piel>>>0).toString(16).padStart(6,'0'),{linea:{g:1.5}})})}}
export const asomada=d=>{d.forma('M10 44Q8 26 22 24Q26 12 40 16Q54 16 54 30Q60 40 52 48L12 48Z','#6fae4a');d.ovalo(32,35,12,11,'#ffd9a0');d.forma('M20 32Q20 22 32 22Q44 22 44 32Q38 27 32 28Q26 27 20 32Z','#8a4a2a',{linea:{g:1.4}});d.punto(28,35,1.9).punto(37,35,1.9);d.forma('M8 42Q20 36 32 43Q46 37 56 43L56 52L8 52Z','#5a9a3c')}
export function planEscondite(S,F){
 const RINCONES=Object.entries(S.rincones),GENTE=S.gente,espera=crearEspera(S,F,puede);let j=null,capa=null,B=S.base
 // La mochila apoyada en la pared estorba el paso como cualquier mochila.
 const recoge=M=>{if(j.bulto){quitar(j.bulto);j.bulto=null}if(j.saco){M.quitar(j.saco);j.saco=null}}
 // Los de la pandilla se ven enteros o no se ven: quien se mete entre la cámara y quien juega se quita del todo, y no vuelve
 // hasta que el plano corta o se ha apartado de verdad. Así nadie se queda a medio borrar pegado a la lente.
 const suyo=M=>x=>{const o=j?.gente?.find(o=>M.vecino(o.i)===x);if(!o)return false;const C=M.K.camera.position,p=M.K.p,ax=p.x-C.x,az=p.z-C.z,n=max(.05,ax*ax+az*az),dx=x.p.x-C.x,dz=x.p.z-C.z,d=hypot(dx,dz),u=(dx*ax+dz*az)/n,l=abs(dx*az-dz*ax)/Math.sqrt(n),f=!!o.quitado&&!M.cortando
  o.quitado=d<(f?1.9:1.05)||n>1.4&&u>0&&u<(f?.90:.78)&&l<(f?.72:.40);return !o.quitado}
 const nombre=(M,i)=>M.K.nombres[i],vive=r=>!!j?.gente&&r.activa
 // Si estabas a otra cosa (con la masa, por ejemplo), se cierra bien antes: si no, su pantalla se quedaría puesta.
 const abre=(M,m,pa)=>{const a=M.K.activo;if(a&&a.motor!==j.motor)M.K.soltar();j.pa=pa;j.motor=m;M.K.motor(m,'');m.abrir()}
 // Un globo en cada rincón mientras te buscas sitio.
 const senala=(M,si)=>{for(const [k,R] of RINCONES){const en=R.yo.en||R.busca,c='asoma|'+S.id+k;if(si)M.globo(c,asomada,()=>({x:en.x,y:M.suelo(en.x,en.z)+1.25,z:en.z}),true);else M.sinGlobo(c)}}
 // Lo que se deja para luego es de esta ronda: si se deja y se vuelve a empezar, los recados viejos no llegan.
 const luego=(M,t,f)=>{const g=j.gente;M.luego(t,()=>{if(j.gente===g&&!j.fuera)f()})}
 const calla=(M,si)=>{for(const e of j.mudos||[])delete e.permite;j.mudos=null;if(si&&S.juegos){j.mudos=M.K.events.filter(e=>e.type==='ride'&&!e.permite&&M.dist(e,B)<S.juegos);for(const e of j.mudos)e.permite=()=>j.pa==='corro'||j.pa==='nada'}}
 // ── La pandilla ──
 const limpiaPose=(M,o)=>{const b=M.vecino(o.i);if(o.sentada){o.sentada=false;delete b.pose.silla;delete b.pose.sentado}desmonta(b);b.pose.encargo=null;testa(M,o.i)}
 function trae(M){j.gente.forEach((o,n)=>{const [x,z]=B.corro(n),b=M.vecino(o.i),K=M.K;limpiaPose(M,o);if(M.dist(b.p)>16){const g=K.guinada+PI+(n-2)*.35;let a=null;for(const d of [9,7,11,14]){const q={x:K.p.x+sin(g)*d,z:K.p.z+cos(g)*d};if(!M.choca({...q},M.suelo(q.x,q.z)+.1,.4)&&!M.enPantalla(q.x,q.z)&&M.recto(q.x,q.z,x,z)){a=q;break}}a??={x:S.llegan[0]+n*.8,z:S.llegan[1]};M.plantar(o.i,a.x,a.z,{rumbo:g+PI})}M.ir(o.i,x,z,{v:3.8,al:b=>Object.assign(b.orden,{espera:true})})})}
 // Donde hay un murete se espera sentado; para levantarse, primero un paso adelante.
 const sienta=(M,o,ya=0)=>{const q=B.asiento?.(o.puesto),b=M.vecino(o.i);if(!q)return false;M.plantar(o.i,q.x,q.z,{rumbo:q.g,fijo:true,atraviesa:true});b.pose.silla=q.silla;b.pose.sentado=ya;o.sentada=true;return true}
 const levanta=(M,o,al)=>{if(!o.sentada)return al();const b=M.vecino(o.i),x0=b.p.x,z0=b.p.z,[x1,z1]=B.preso(o.puesto);let t=0;M.mandar(o.i,{ruta:null,mira:null,conduce:(b,dt)=>{const u=sv((t+=dt)/.34);b.p.set(mez(x0,x1,u),M.suelo(x1,z1),mez(z0,z1,u));b.pose.sentado=1-u;b.pose.speed=0;b.pose.walked=0;if(u>=1&&o.sentada){limpiaPose(M,o);if(b.orden)b.orden.conduce=null;al()}}})}
 const alBase=(M,o,v=2.7)=>{const r=S.rincones[o.rincon],b=M.vecino(o.i);if(r?.baja&&b.p.y>M.suelo(b.p.x,b.p.z)+.8)return cae(M,o);const [x,z]=B.preso(o.puesto??=j.presos++);o.preso=true;desmonta(b);testa(M,o.i);M.pose(o.i,null);M.ir(o.i,x,z,{v,mira:null,al:b=>{if(!o.preso||!sienta(M,o))Object.assign(b.orden,{espera:true,mira:undefined})}});o.sitio=false}
 // Cada cual a su rincón. Los estrechos no admiten gorra: la visera asomaría.
 function reparte(ids,evita={}){
  if(DEBUG&&j.fuerza)return j.fuerza
  const L=baraja(RINCONES.map(([k])=>k)),libre=new Set(L),out={},orden=[...ids].filter(i=>!S.fijos?.[i]||(out[i]=S.fijos[i],libre.delete(S.fijos[i]),false)).sort((a,b)=>S.gorra.has(b)-S.gorra.has(a)||random()-.5)
  for(const i of orden){const k=L.find(k=>libre.has(k)&&k!==evita[i]&&!(S.gorra.has(i)&&S.rincones[k].sinGorra)&&(!S.rincones[k].solo||S.rincones[k].solo.includes(i)))||L.find(k=>libre.has(k)&&!(S.gorra.has(i)&&S.rincones[k].sinGorra));if(k){libre.delete(k);out[i]=k}}
  return out}
 // Sin `espera`: quien propone el plan, si espera, deja de estar escondido y se vuelve a mirar a quien llega.
 const planta=(M,o)=>{const r=o.r;o.sitio=true;o.encoge=0;o.fresca=0;testa(M,o.i,r.testa,r.estrecho);M.vecino(o.i).pose.postura=null;M.plantar(o.i,r.x,r.z,{rumbo:r.g,fijo:true,mira:null,y:r.y??(r.hundida?M.suelo(r.x,r.z)-r.hundida:r.alza?M.suelo(r.x,r.z)+r.alza:undefined)});coloca(M,o)}
 function coloca(M,o){const b=M.vecino(o.i),r=o.r;if(r.postura)b.pose.postura=Object.assign(o.po||={},r.postura(o));else if(b.pose.postura)b.pose.postura=null;if(r.pose)M.pose(o.i,Object.assign(o.pe||={},r.pose(o)))}
 function esconde(M,o,k,v,al){
  if(o.sentada)return levanta(M,o,()=>vive({activa:true})&&esconde(M,o,k,v,al))
  o.rincon=k;o.r=S.rincones[k];o.visto=o.preso=o.sitio=o.actua=o.aparte=false;o.encoge=0;o.po=o.pe=null;const r=o.r,q=r.entra||r.salida||[],P=[...q].reverse(),b0=P[0]||[r.x,r.z];limpiaPose(M,o)
  // Hasta la entrada del rincón se busca el camino; desde ahí, dos pasos y adentro.
  M.ir(o.i,b0[0],b0[1],{v,mira:null,al:()=>{r.suena?.(M,j.t,1);const llega=()=>{planta(M,o);r.suena?.(M,j.t,0);al?.(o)};if(r.trepa)trepa(M,o,r.trepa,llega);else M.mandar(o.i,{ruta:[...P.slice(1),[r.x,r.z]],atraviesa:true,v:min(2.6,v),mira:null,al:llega})}})}
 const picardias=crearPicardias(S,RINCONES,{esconde})
 // Escala arriba, mano sobre mano, hasta la plataforma.
 function trepa(M,o,L,al){
  const b=M.vecino(o.i),Q=[[b.p.x,b.p.y,b.p.z],...L],l=[0];for(let i=1;i<Q.length;i++)l.push(l[i-1]+hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1],Q[i][2]-Q[i-1][2]));let d=0,fin=false,g=null
  M.mandar(o.i,{ruta:null,mira:null,atraviesa:true,conduce:(b,dt)=>{if(fin)return;d+=dt*2.1;let i=1;while(i<Q.length-1&&l[i]<d)i++;const u=lim((d-l[i-1])/max(.01,l[i]-l[i-1])),a=Q[i-1],c=Q[i],sube=(c[1]-a[1])/max(.01,l[i]-l[i-1]);b.p.set(mez(a[0],c[0],u),mez(a[1],c[1],u),mez(a[2],c[2],u));if(b.orden)b.orden.y=b.p.y;if(hypot(c[0]-a[0],c[2]-a[2])>.05)g=atan2(c[0]-a[0],c[2]-a[2]);if(g!=null)b.yaw+=atan2(sin(g-b.yaw),cos(g-b.yaw))*(1-Math.exp(-12*dt));b.pose.speed=sube<.4?1.6:0;b.pose.walked=sube<.4?dt*1.6:0;const f=d*5.2;M.pose(o.i,sube>.4?{inclina:.10,mano:k=>({k:.95,x:k*.17,y:.95+.17*sin(f)*k,z:.30,rx:-1.6,forma:'barra',fuera:.5}),pies:[{x:.02,y:.12*max(0,-sin(f)),z:.06,punta:.2},{x:.02,y:.12*max(0,sin(f)),z:.06,punta:.2}]}:null);if(d>=l[l.length-1]){fin=true;M.pose(o.i,null);luego(M,0,()=>al())}}})}
 // ── Primera ronda: paras tú ──
 function cuenta(M,e,r){
  const {K}=M;if(!j.saco){j.saco=M.mochila();sueltaMochila(true);if(j.saco){const q=B.mochila;j.saco.position.set(q.x,M.suelo(q.x,q.z),q.z);j.saco.rotation.y=q.g;j.bulto=add(q.x,q.z,.36,.28,q.g,M.suelo(q.x,q.z)+.45)}}
  abre(M,crearCuenta(M,capa,S,{gente:j.gente,al:{
   empieza(){picardias.sortea(j);capa.piel(K.partida.aspecto?.piel??0xf3a67a);const a=reparte(GENTE,j.antes);baraja(j.gente).forEach((o,n)=>luego(M,[.05,.15,.4,1.0,1.7][n],()=>{if(j.pa!=='cuenta'||!vive(r))return;esconde(M,o,a[o.i],4.3+.6*random(),o=>{if(j.pa==='cuenta'&&j.motor?.s.fase==='cuenta'){const q=o.r,s=M.oido({x:q.x,z:q.z,y:1});M.sonar(q.llega||'esc:roza',{x:q.x,z:q.z,y:1,fuerza:1.6});capa.ruido(q.onoma,{pan:s.pan*1.9,cerca:lim(1.15-M.dist(q)/14)})}})}))},
   oye(dt,s){
    // Carreritas en la oscuridad, cada una por su lado.
    if((j.trote=(j.trote||0)-dt)<0){j.trote=.13;const L=j.gente.filter(o=>!o.sitio&&(M.vecino(o.i).orden?.vel||0)>1);const o=L[(j.vez=(j.vez||0)+1)%max(1,L.length)];if(o){const p=M.vecino(o.i).p;M.sonar('esc:'+S.piso(p.x,p.z),{x:p.x,z:p.z,fuerza:.75,tono:1.2+.1*(o.i%3)})}}
    if((j.risa=(j.risa??1.8)-dt)<0){j.risa=1.6+1.6*random();const o=elige(j.gente),p=M.vecino(o.i).p,q=M.oido({x:p.x,z:p.z});M.sonar(random()<.5?'risita':'esc:ahogada',{x:p.x,z:p.z,y:1,fuerza:1.3,tono:TONO[o.i]||1});capa.ruido(elige(['ji, ji','¡pfff!','je, je']),{pan:q.pan*1.9,cerca:lim(1-M.dist(p)/14),dura:.9})}},
   acaba(){for(const o of j.gente)if(!o.sitio&&o.r)planta(M,o);S.pistas?.(M,j.t,j.gente)},
   fin(){j.pa='busca';j.t0=K.t;j.ayuda=0;j.mirado={};M.sonar('racha')}},
   deja(){if(!vive(r)||j.fuera)return;j.pa='corro';for(const o of j.gente){limpiaPose(M,o);o.sitio=false}trae(M)}}),'cuenta')}
 function mira(M,e,r,k){
  const R=S.rincones[k],o=j.gente.find(o=>o.rincon===k&&!o.visto&&o.sitio)||null;if(o)o.actua=true
  j.t.usa=true
  abre(M,crearMomento(M,capa,(typeof R.hallazgo==='function'?R.hallazgo:HALLAZGOS[R.hallazgo])(M,capa,{r:R,o,S,t:j.t}),{b:o&&M.vecino(o.i),
   al(){j.t.usa=false;if(!vive(r))return;j.pa='busca';if(!o){j.mirado[k]=K_(M);return}hallado(M,e,r,o)},
   deja(){j.t.usa=false;if(!vive(r)||j.fuera)return;j.pa='busca';if(o){o.actua=false;if(!o.visto)planta(M,o)}}}),'hallazgo')}
 const K_=M=>M.K.t
 function hallado(M,e,r,o){
  o.visto=true;o.actua=false;j.ayuda=0;const n=j.gente.filter(q=>q.visto).length,quedan=GENTE.length-n;(j.antes||={})[o.i]=o.rincon;if(n===1)j.primera=o
  M.sonar('xilo',{tono:2**([0,4,7,12,16][min(4,n-1)]/12)});M.sonar('xilo',{tono:2**([4,7,12,16,19][min(4,n-1)]/12),delay:.09});r.suma()
  if(quedan){M.dice(o.i,S.dicen[o.i],{dur:1.7});luego(M,.9,()=>{if(vive(r)&&o.visto&&!o.preso)alBase(M,o)});return}
  j.seg=round(M.K.t-j.t0);corre1(M,e,r,o)}
 function corre1(M,e,r,o){
  const quien=nombre(M,o.i);M.dice(o.i,'¡A que no me pillas!',{dur:1.1})
  const a=o.r.brinca,salto=a&&{a,alto:1.0,dura:.50,...o.r.salto?.dura?{...o.r.salto,suena(){M.sonar('salta',{x:o.r.x,z:o.r.z})}}:{suena(){M.sonar('esc:hojas',{x:o.r.x,z:o.r.z,y:1,fuerza:1.5});M.motas({x:(o.r.x+a[0])/2,y:M.suelo(a[0],a[1])+1.1,z:(o.r.z+a[1])/2},{n:26,color:['#4f8a38','#6aa448','#7db554'],vel:1.3,sube:1.0,cae:2.2,roza:1.8,dur:1.4,tam:.040,crece:1,ancho:.8,alfa:1,forma:'trozo'})}}}
  abre(M,crearCarrera(M,capa,S,{i:o.i,papel:'para',con:suyo(M),salto,ventaja:.13-.02*min(4,j.partidas),victoria:`¡Por ${quien}!`,derrota:'¡Por mí y por todos mis compañeros!',al:{
   llega(g){j.uno=g;for(const q of j.gente)if(q!==o)luego(M,.25+.3*random(),()=>vive(r)&&M.gesto(q.i,g?'aplaude':'viva',1.9))},
   fin(){if(vive(r))cambio(M,e,r)},deja(){luego(M,0,()=>{if(vive(r)&&!M.K.activo){j.uno=false;cambio(M,e,r)}})}}}),'carrera')}
 // ── Cambio: la señalas, resopla y se va para la pared mientras tú le dejas el sitio ──
 function cambio(M,e,r){
  const {K}=M,q=j.primera||j.gente[0],b=M.vecino(q.i),s={t:0,n:0},Z=B.sale,A=[B.x,B.z],otros=j.gente.filter(o=>o!==q);j.para=q;S.cambia?.(M,j.t)
  for(const o of j.gente){limpiaPose(M,o);if(!o.preso)alBase(M,o,3)}
  // Al ser un corte limpio, cada cual está ya en su sitio de la fila.
  for(const o of j.gente){if(B.asiento){limpiaPose(M,o);sienta(M,o,1);continue}const [x,z]=B.preso(o.puesto);if(M.dist(M.vecino(o.i).p,{x,z})>.5){M.plantar(o.i,x,z);Object.assign(M.vecino(o.i).orden,{mira:undefined,fijo:false})}}
  // Quien va a parar, cara a cara contigo: se la señala y se la ve entera.
  const [px,pz]=B.cara||B.preso(q.puesto);if(B.cara){limpiaPose(M,q);M.plantar(q.i,px,pz,{rumbo:atan2(B.x-px,B.z-pz),fijo:true})}
  const hitos=[[.12,()=>{M.gesto('yo','senala',1.25);M.sonar('esc:susto',{fuerza:.6,tono:1.3});M.dice('yo',`¡Ahora paras tú, ${nombre(M,q.i)}!`,{dur:1.5})}],[.95,()=>{M.gesto(q.i,'resopla',1.1);otros.forEach((o,n)=>M.gesto(o.i,n%2?'botes':'risa',1.6))}],[1.55,()=>M.dice(q.i,S.frases.empieza,{dur:1.7})],[1.95,()=>levanta(M,q,()=>M.ir(q.i,B.x,B.z,{v:2.1,mira:null}))]]
  abre(M,{s,escena:capa.esc,cine:true,roza:12,despeja:.3,vecino:b,con:suyo(M),
   abrir(){capa.abrir({pulsa:()=>{if(s.t>.8)s.t=max(s.t,3.3)}});M.ojoNuevo=true;K.p.set(A[0],M.suelo(...A),A[1]);if(!q.sentada)M.mandar(q.i,{ruta:null,mira:undefined,rumbo:atan2(A[0]-px,A[1]-pz),fijo:true})},
   tecla:t=>capa.esc.tecla(t),
   avanzar(dt){
    s.t+=dt;while(s.n<hitos.length&&s.t>=hitos[s.n][0])hitos[s.n++][1]()
    const u=sv((s.t-1.85)/1.20),x=mez(A[0],Z.x,u),z=mez(A[1],Z.z,u),v=hypot(x-K.p.x,z-K.p.z)/max(1e-3,dt);K.p.set(x,M.suelo(x,z),z);K.anda(min(2.4,v),dt)
    const g=v>.25?atan2(Z.x-A[0],Z.z-A[1]):u>.9?Z.g:atan2(b.p.x-K.p.x,b.p.z-K.p.z);K.rumbo+=Math.atan2(sin(g-K.rumbo),cos(g-K.rumbo))*(1-Math.exp(-8*dt))
    if(s.t>3.25){K.soltar();return 'idle'}
    return 'idle'},
   encuadrar(_,dt){const c=B.cambio(K.camera.aspect<1,s.t);if((c.n||0)!==(s.plano||0)){s.plano=c.n;M.ojoNuevo=true}M.camara(c.ojo,c.mira,{fov:c.fov-3*sv(s.t/3),dt,k:7})},
   cerrar(){capa.cerrar();K.lente();K.guinada=Z.g;if(vive(r)&&!j.fuera){K.p.set(Z.x,M.suelo(Z.x,Z.z),Z.z);K.rumbo=Z.g;for(const h of hitos.slice(s.n).filter((h,n)=>n>=2-s.n))h[1]();limpiaPose(M,q);M.plantar(q.i,B.x,B.z,{rumbo:B.g});para(M,e,r,q)}}},'cambio')}
 function para(M,e,r,q){
  const {K}=M;j.pa='corre';senala(M,true);j.presos=0;const otros=j.gente.filter(o=>o!==q);for(const o of otros){o.puesto=null;o.preso=false}
  const a=reparte(otros.map(o=>o.i),Object.fromEntries(otros.map(o=>[o.i,o.rincon])));otros.forEach((o,n)=>luego(M,.4+.35*n,()=>{if(vive(r)&&j.quien)esconde(M,o,a[o.i],3.6+.5*random())}))
  j.quien=crearQuien(M,capa,S,{i:q.i,otros,trampa:DEBUG&&j.fuerza?null:j.suya,nombre:K.nombre(),ultimo:e.datos.ultimo||null,
   yo:()=>{const d=j.dentro,Y=d&&S.rincones[j.mio].yo;return d?Object.assign(j.yo||={},{x:Y.x,z:Y.z,rincon:j.mio,dentro:true,asomada:d.asomada,alto:Y.ve??.8}):Object.assign(j.yo||={},{x:K.p.x,z:K.p.z,rincon:null,dentro:false,asomada:false,alto:.9})},
   dentro:()=>j.dentro,capa,cosas:j.t,
   al:{chivan(t){const o=elige(otros.filter(o=>!o.preso));if(o){M.dice(o.i,t,{dur:1.4});M.sonar('esc:ahogada',{x:M.vecino(o.i).p.x,z:M.vecino(o.i).p.z,y:1,delay:.3,fuerza:1.4})}},acaba(){for(const o of otros)if(!o.sitio&&o.r)planta(M,o);if(!j.dentro&&!j.gracia&&M.dist(B)<9){j.gracia=true;j.otra=true}},
    ronda(){if(j.otra&&!j.dentro){j.otra=false;M.dice(q.i,'¡Que te estoy viendo! Cuento otra vez.',{dur:1.8});j.quien.est='cuenta';j.quien.t=5.9;j.quien.n=4}},
    pisa(o,d,p){if(j.dentro&&!M.enPantalla(j.quien.b.p.x,j.quien.b.p.z,.5)&&(j.pasos=(j.pasos||0)+1)%2)capa.ruido({paso:'toc',losa:'tac',mojado:'chof',arena:'cris',tierra:'cras'}[p],{pan:o.pan*1.9,cerca:lim(1.1-d/9),alto:.72+.12*random(),dura:.65})},
    lejos(o){const s=M.oido({x:o.r.x,z:o.r.z,y:1});capa.ruido('¡ji, ji!',{pan:s.pan*1.9,cerca:.5,alto:.20})},
    pillado(o){if(!vive(r)||o.preso||!j.gente.includes(o))return;const p=o.r.salida||[],b=M.vecino(o.i);desmonta(b,true);M.pose(o.i,null);o.sitio=false;if(o.r.puerta)S.abrirCabina?.(1.3),j.t.puerta=1.3;if(o.r.baja)return cae(M,o);if(p.length)M.plantar(o.i,p[p.length-1][0],p[p.length-1][1],{rumbo:o.r.g});M.dice(o.i,elige(['¡Jo!','¡Halaaa!','¡No vale!','¡Casi!']),{dur:1.1});alBase(M,o,2.4);if(o.rincon===j.mio&&j.dentro)j.quien.descubre()},
    descubre(){if(j.dentro)j.dentro.pillada();else luego(M,.55,()=>vive(r)&&corre2(M,e,r,'pillada'))},
    rinde(){if(!vive(r)||!j.gente.includes(q))return;j.rendida=true;if(j.dentro)j.dentro.corre('rinde');else corre2(M,e,r,'rinde')}}})}
 // A quien pillan arriba de un tobogán no baja por la escalera.
 function cae(M,o){
  o.preso=true;o.sitio=false;const C=o.r.baja,z=C.F.en(0,C.fin+.8),q=bajada(C,.75,1.3,M.suelo(...z)),A=[...Object.values(M.vecino(o.i).p)].slice(0,3),a=C.F(0,C.y(.75),.75),T=hypot(a[0]-A[0],a[2]-A[2])/2.4;let fin=false,t=0;if(!o.visto)M.dice(o.i,'¡Jo! ¡Pues me tiro!',{dur:1.1});if(T>.1){M.vecino(o.i).pose.tardaPostura=.25;M.vecino(o.i).pose.postura=null;M.pose(o.i,null)}
  M.mandar(o.i,{ruta:null,mira:null,atraviesa:true,conduce:(b,dt)=>{if(fin)return;
   // Desde donde esté, dos pasos hasta la canal.
   if((t+=dt)<T){const u=t/T;b.p.set(mez(A[0],a[0],u),mez(A[1],a[1],u),mez(A[2],a[2],u));if(b.orden)b.orden.y=b.p.y;b.yaw+=atan2(sin(C.F.g-b.yaw),cos(C.F.g-b.yaw))*(1-Math.exp(-14*dt));b.pose.speed=2;b.pose.walked=dt*2;return}
   if(!q.suena){q.suena=true;M.sonar('slide',{x:z[0],z:z[1],y:1})}q.avanza(dt);b.p.set(...q.p);if(b.orden)b.orden.y=b.p.y;b.yaw=C.F.g;b.pose.speed=b.pose.walked=0;b.pose.postura=S.rincones.tobogan.postura({cae:q.cae,pie:0,tapa:0,vuela:1,encoge:.35});if(q.fin){fin=true;plof(M,q.p[0],q.p[2],16);M.sonar('esc:pisa',{x:q.p[0],z:q.p[2],fuerza:1.6});luego(M,0,()=>{if(!j?.gente||!o.r)return;desmonta(b);if(b.orden)b.orden.y=undefined;alBase(M,o,2.4)})}}})}
 function entra(M,e,r,k){
  const R=S.rincones[k],comp=j.gente.find(o=>o.rincon===k&&o!==j.para&&!o.preso)||null
  if(comp&&R.sola){M.sonar('esc:ocupado',{x:R.x,z:R.z,y:1,tono:TONO[comp.i]||1});M.dice(comp.i,'¡Ocupado!',{dur:1.2});return}
  if(comp){comp.aparte=true;if(!comp.sitio)planta(M,comp);const b=M.vecino(comp.i),[l,f,g=0]=R.yo.aparta||[.46,0];b.pose.postura=null;b.p.x=R.yo.x+cos(R.yo.g)*l+sin(R.yo.g)*f;b.p.z=R.yo.z-sin(R.yo.g)*l+cos(R.yo.g)*f;b.yaw=R.yo.g+g;if(b.orden)b.orden.rumbo=b.yaw;coloca(M,comp);luego(M,.9,()=>vive(r)&&M.dice(comp.i,'¡Shhh, que cabemos!',{dur:1.3}))}
  j.mio=k;const m=crearDentro(M,capa,S,{id:k,quien:j.quien,companera:comp,t:j.t,al:{
   corre(s,como){j.dentro=null;corre2(M,e,r,como||'sale')},ventaja:()=>ventaja(M,k),
   deja(){j.dentro=null;if(!vive(r)||j.fuera)return;j.pa='corre';senala(M,true)}}})
  j.dentro=m;e.datos.ultimo=k;senala(M,false);abre(M,m,'dentro')}
 // Cuánto margen habría si salieras ahora mismo, en segundos.
 const ventaja=(M,k)=>{const q=j.quien?.b.p,R=S.rincones[k].yo;return q?hypot(q.x-B.x,q.z-B.z)*1.12/4.7+.55-hypot(R.x-B.x,R.z-B.z)*1.15/5-.42:0}
 function corre2(M,e,r,como){
  // Si justo ahora se está haciendo una foto, la carrera espera; y corriendo no se va en bici.
  const {K}=M;if(K.modo||K.activo&&!K.activo.motor)return luego(M,.3,()=>vive(r)&&corre2(M,e,r,como));if(K.enBici)K.montarse(false)
  const Ro=j.mio&&S.rincones[j.mio],ahi=Ro&&M.dist({x:Ro.yo.x,z:Ro.yo.z})<1,R=ahi?Ro:null,q=j.para,Z=R?.yo.sale,desde=Z?null:R?.yo.salida||R?.salida,V=R?.yo.previo||null;if(Z&&!V)M.K.p.set(Z[0],M.suelo(...Z),Z[1])
  // Si te has ido lejísimos, vuelves con el corte: no se cruza medio camping en línea recta.
  if(!R&&M.dist(B)>16){const p=S.lejos.filter(p=>hypot(p[0]-B.x,p[1]-B.z)<16).sort((a,b)=>M.dist({x:a[0],z:a[1]})-M.dist({x:b[0],z:b[1]}))[0];if(p)K.p.set(p[0],M.suelo(p[0],p[1]),p[1])}
  if(R?.yo.rival){const b=M.vecino(q.i).p;if(hypot(b.x-R.yo.x,b.z-R.yo.z)<2.8)M.plantar(q.i,...R.yo.rival,{rumbo:R.yo.g})}
  j.quien.para();senala(M,false);limpiaPose(M,q);S.sale?.(M,j.t,j.mio)
  abre(M,crearCarrera(M,capa,S,{i:q.i,con:suyo(M),papel:como==='rinde'?'rinde':'salvo',castigo:como==='pillada'?.12:0,salida:desde,previo:V,sale:Z,victoria:'¡Por mí y por todos mis compañeros!',derrota:`¡Por ${M.K.nombre()}!`,al:{
   llega(g,base){j.dos=g;j.base=base;for(const o of j.gente)if(o!==q)luego(M,.2+.35*random(),()=>{if(!vive(r))return;if(!o.preso)alBase(M,o,3.6);else M.gesto(o.i,g?'viva':'resopla',2)})},
   fin(g){if(vive(r))fin(M,e,r,g)},deja(){luego(M,0,()=>vive(r)&&!M.K.activo&&fin(M,e,r,false))}}}),'carrera2')}
 // El retrato del final: cada cual en su hueco (a un lado, hacia la cámara), de cara y sin taparse. Quien paraba, a tu lado; quien es
 // más alto, detrás; y en vertical, que es estrecho, una segunda fila y alguien en cuclillas delante.
 const HUECOS=[[[-.70,0],[.70,0],[1.36,-.20],[-1.36,-.20],[.36,.62,1]],[[-.76,-.05],[.76,-.05],[-.49,-.80],[.49,-.80],[0,.70,1]]]
 function retrata(M,q,otros){
  const R=B.retrato,a=M.K.camera.aspect<1,c=R.cam(a),mira={x:c.ojo[0],y:c.ojo[1]-.25,z:c.ojo[2]},L=[q,...baraja(otros)],alta=L.find(o=>M.vecino(o.i).eyes>1.2),en=(l,f)=>[R.yo[0]+cos(R.g)*l+sin(R.g)*f,R.yo[1]-sin(R.g)*l+cos(R.g)*f]
  const pon=(o,[l,f,baja])=>{const [x,z]=en(l,f);limpiaPose(M,o);desmonta(M.vecino(o.i),true);o.preso=true;o.sitio=false;M.plantar(o.i,x,z,{rumbo:R.g-l*.10,fijo:true,mira,y:R.sube?.(l,f)});if(baja)M.pose(o.i,{agacha:1.0,inclina:.12,mano:k=>({k:.9,x:k*.17,y:.42,z:.24,rx:-1.0,forma:'abierta',fuera:.4}),cara:{contenta:1}});o.agachada=!!baja}
  // En vertical no hay ancho para que asome por detrás: a quien es más alto se le sube al murete, y alguien pequeño pasa delante.
  const H=a&&alta?HUECOS[1].filter((_,i)=>i!==3):HUECOS[+a];L.filter(o=>o!==alta).forEach((o,n)=>pon(o,H[n]));if(alta)pon(alta,a?HUECOS[1][3]:[-.66,-1.50]);M.K.p.set(R.yo[0],M.suelo(...R.yo),R.yo[1]);M.K.rumbo=R.g
 }
 // ── Al acabar: la pandilla dando botes y, si has salvado a todos, una raya más de tiza en la pared ──
 function fin(M,e,r,g){
  const {K}=M,q=j.para,n0=min(19,e.datos.palos||0),R=g&&S.raya?.(n0),s={t:0,n:0,x0:K.p.x,z0:K.p.z,g0:K.rumbo},otros=j.gente.filter(o=>o!==q),P=[0,0,0];let l=null
  
  j.pa='fin';j.quien=null;r.suma();j.partidas++;if(g)e.datos.palos=n0+1
  const pinta=()=>{if(s.pinta)return;s.pinta=true;j.t.tiza?.pinta(e.datos.palos||0)},salta=(L,a)=>baraja(L).forEach((o,n)=>luego(M,.11*n,()=>vive(r)&&!o.agachada&&M.gesto(o.i,a[n%a.length],2.3)))
  const TR=R?1.42:0,hitos=g?[...(R?[[.70,()=>M.sonar('tiza')],[.88,()=>{pinta();R.en(1,P);M.motas({x:P[0],y:P[1],z:P[2]},{n:12,color:['#fffdf4','#f3ead8'],vel:.3,sube:.1,cae:.7,roza:1.8,dur:.9,tam:.022,crece:2,suave:1,alfa:.7,dir:[0,-1]})}]]:[]),[TR+.06,()=>{M.gesto('yo','viva',2.2);salta(otros,['viva','botes','puno','aplaude']);M.sonar('palmasCorro',{fuerza:.8});M.dice(elige(otros).i,'¡Nos has salvado a todos!',{dur:1.5})}],[TR+.3,()=>M.gesto(q.i,'resopla',1.1)],[TR+1.55,()=>{M.gesto(q.i,'risa',1.2);M.dice(q.i,'¡Otra! ¡Quiero la revancha!',{dur:1.4})}]]
   :[[.05,()=>{M.dice(q.i,elige(['¡Te he pillado! ¿Otra?','¡Por los pelos!','¡Casi, casi!']),{dur:1.7});M.gesto(q.i,'viva',1.9)}],[.2,()=>M.gesto('yo','risa',2)],[.3,()=>{salta(otros,['risa','botes','aplaude','risa']);M.sonar('palmasCorro',{fuerza:.4})}]]
  const T1=TR+2.5
  abre(M,{s,escena:capa.esc,cine:true,roza:12,despeja:12,aparta:3.4,con:suyo(M),
   // Con el corte, la pandilla se sienta a mirar cómo pintas la raya: por delante no pasa nadie.
   abrir(){capa.abrir({pulsa:()=>{if(s.t>TR+.6)s.t=max(s.t,T1)}});if(R){otros.forEach((o,n)=>{o.puesto=n;o.preso=true;o.sitio=false;limpiaPose(M,o);desmonta(M.vecino(o.i),true);if(!sienta(M,o,1)){const [x,z]=B.preso(n);M.plantar(o.i,x,z,{rumbo:atan2(R.x-x,R.z-z),fijo:true})}});limpiaPose(M,q);M.plantar(q.i,...R.suyo,{rumbo:atan2(R.x-R.suyo[0],R.z-R.suyo[1]),fijo:true})}},tecla:t=>capa.esc.tecla(t),
   avanzar(dt){
    const t=s.t+=dt,p=K.p;while(s.n<hitos.length&&t>=hitos[s.n][0])hitos[s.n++][1]()
    if(t>TR){if(!s.tras){s.tras=true;retrata(M,q,otros)}}
    else if(R){const u=sv(t/.5),x=mez(s.x0,R.x,u),z=mez(s.z0,R.z,u),v=hypot(x-p.x,z-p.z)/max(1e-3,dt);p.set(x,M.suelo(x,z),z);K.anda(min(2.4,v),dt)}
    const w=R?sv((t-.42)/.22)*(1-sv((t-1.12)/.2)):0,g1=t<TR?R.g:B.retrato.g;K.rumbo+=atan2(sin(g1-K.rumbo),cos(g1-K.rumbo))*(1-Math.exp(-9*dt))
    if(w>.01){R.en(sv((t-.68)/.30),P);l=M.enMi(...P);viste(M,{agacha:(R.agacha||0)*w,inclina:(R.inclina??.12)*w,nuca:-.04*w,cara:{saca:.5*w,ceja:.2*w,contenta:.4},mano:k=>k<0?{k:w,x:l[0],y:l[1],z:l[2],rx:-1.7,forma:'pinza',fuera:.6}:null})}else viste(M,null)
    if(t>T1)K.soltar();return 'idle'},
   encuadrar(_,dt){const a=K.camera.aspect<1,f=s.t>TR,c=f?B.retrato.cam(a):B.fiesta(a);if(f!==s.plano){s.plano=f;M.ojoNuevo=true}M.camara(c.ojo,c.mira,{fov:c.fov-3*sv((s.t-(f?TR:0))/2.4),dt,k:4})},
   cerrar(){capa.cerrar();viste(M,null);K.lente();if(!vive(r)||j.fuera)return;pinta();K.guinada=M.despejado(K.p.x,K.p.z,B.retrato.g+PI,2.6);r.fin({oro:!!(j.uno&&g),marca:j.seg})}},'fiesta')}
 // ── La gente escondida: se asoma, se encoge al oírte y se le escapan cosas ──
 function escondidos(M,dt,buscas){
  const {K}=M
  for(const o of j.gente){if(o.sentada){const b=M.vecino(o.i);if(b.pose.sentado<1&&!b.orden?.conduce)b.pose.sentado=min(1,b.pose.sentado+dt*2.8)}if(!o.sitio||o.visto||o.preso||o.actua||o===j.para)continue
   const b=M.vecino(o.i),d=M.dist(b.p);o.encoge=hacia(o.encoge,buscas&&d<7?1:0,4,dt);if((o.fresca=(o.fresca||0)-dt)<0){o.fresca=.10;coloca(M,o)}
   if(o.r.hundida)centra(M,o.i,o.r.x,o.r.z)
   // A quien esta vez le ha entrado la risa se le oye el doble; a los demás, de tarde en tarde.
   const flojo=o.i===j.flojo;if(buscas&&(o.suelta=(o.suelta??(flojo?1.5:3)+5*random())-dt)<0){o.suelta=(flojo?2.6:d<8?5:8)+(flojo?2:5)*random();if(d<20){M.sonar(flojo?elige(['esc:ahogada','esc:aguanta','risita']):o.r.sonido||elige(['risita','esc:ahogada']),{x:b.p.x,z:b.p.z,y:.8,fuerza:flojo?2.1:1.7,tono:TONO[o.i]||1});if(K.t-j.t0>55||flojo&&d<11)M.dice(o.i,elige(['ji, ji','¡pfff!','je, je']),{dur:1})}}}}
 // Quien ya está en la base ayuda: frío, templado, caliente.
 function pistasDeVoz(M,dt){
  if((j.voz=(j.voz??7)-dt)>0)return;j.voz=7.5+4*random();const p=j.gente.filter(o=>o.preso),q=j.gente.filter(o=>!o.visto);if(!p.length||!q.length)return
  const d=min(...q.map(o=>M.dist(o.r))),L=d<3.4?['¡Que te quemas!','¡Caliente, caliente!']:d<7?['¡Templado!','¡Caliente!']:['¡Frío, frío!','¡Congelada!'];M.dice(elige(p).i,elige(L),{dur:1.2})}
 return {
  id:F.id,titulo:F.titulo,de:F.de,donde:F.donde,picto:'escondite',semilla:F.semilla||7,meta:GENTE.length+1,manual:true,sesion:true,menos:true,repite:true,
  puesto:espera.puesto,siempre:true,frente:()=>B.retrato.g,llama:F.llama,pide:F.pide,otra:F.otra,recuerda:F.recuerda,gesto:'viva',alegria:'viva',escribe:m=>m+' s',dato:e=>e.oro?'Por mí y por todos':'',
  si:M=>GENTE.every(i=>i===F.de||puede(M,i)||j?.gente&&M.dueno(i)===F.id),
  icono:F.icono,paso:F.paso,hecho:(e,i)=>e.estado===2||e.n>i,dibujo:F.dibujo,musica:F.musica,
  preparar(M,e,r){capa=crearCapa(M.K);j={t:S.monta(M),pa:'nada',gente:null,partidas:0};preparaRamas(M);preparaMosca(M);j.t.tiza?.pinta(e.datos?.palos||0);if(DEBUG)(globalThis.ESC||={})[S.id]={S,get j(){return j},plan:F.id,capa,espera}},
  restaurar(M,e){j.t.tiza?.pinta(e.datos.palos||0)},
  empezar(M,e,r){
   espera.olvida();r.suyo=false;M.tomar(r,GENTE);Object.assign(j,{pa:'corro',fuera:false,uno:false,dos:false,quien:null,dentro:null,mio:null,para:null,primera:null,presos:0,gracia:false,otra:false,rendida:false,seg:0,mirado:{},saco:j.saco||null,ayuda:0,voz:7});j.t.usa=false
   j.gente=GENTE.map(i=>({i,rincon:null,r:null,visto:false,preso:false,sitio:false,actua:false,encoge:0}));trae(M);calla(M,true)
   if(DEBUG)ESC[S.id].cambio=()=>{sueltaMochila(true);j.saco||=M.mochila();j.saco?.position.set(B.mochila.x,M.suelo(B.mochila.x,B.mochila.z),B.mochila.z);if(M.K.activo)M.K.soltar();for(const o of j.gente){o.visto=true;o.puesto??=j.presos++;o.preso=true}j.primera||=j.gente[0];j.seg=60;cambio(M,e,r)}
   r.sitios=[M.sitio({x:B.x,z:B.z,r:2.4,prio:-3,texto:B.cuenta,icono:'escondite',permite:()=>r.activa&&j.pa==='corro',usa:()=>cuenta(M,e,r)})]
   for(const [k,R] of RINCONES){const en=R.yo.en||R.busca
    r.sitios.push(M.sitio({x:R.busca.x,z:R.busca.z,r:R.busca.r,prio:-3,texto:R.busca.texto,icono:R.busca.icono,permite:()=>j.pa==='busca'&&!j.gente.some(o=>o.rincon===k&&o.visto)&&!(j.mirado[k]>M.K.t-9),usa:()=>mira(M,e,r,k)}))
    r.sitios.push(M.sitio({x:en.x,z:en.z,r:en.r||1.5,prio:-3,texto:()=>{const o=j.gente?.find(o=>o.rincon===k&&o!==j.para&&!o.preso);return !o?'Esconderse aquí':R.sola?'¿Está libre?':'Apretarse con '+nombre(M,o.i)},icono:'escondite',permite:()=>j.pa==='corre'&&!!j.quien&&['cuenta','grita','va','mira','oido','gira','pilla'].includes(j.quien.est),usa:()=>entra(M,e,r,k)}))}},
  // Antes y después de jugar: quien lo propone cuenta contra la pared, o te espera para otra.
  fondo(dt,M,e,r){espera.avanza(dt,M,r);if((j.ahorro=(j.ahorro||0)-dt)<0){j.ahorro=.5;S.ahorra?.(M,j.t)}},
  tick(dt,M,e,r){
   const {K}=M;if(!j.gente)return;S.tick?.(M,j.t,dt,j)
   if(j.saco&&!K.activo&&!K.ocupada)M.cuerpo({...K.motion.encargo,sinMochila:true})
   if(j.pa!=='corro'&&M.dist(B)>78)return r.deja()
   // Mientras se juega, a mano sale solo lo del juego: ni puertas, ni columpios, ni charlas.
   if(M.dist(B)<(j.pa==='corro'?3.4:26))M.absorto=true
   if(j.pa==='busca'){j.ayuda+=dt;pistasDeVoz(M,dt);picardias.tick(M,dt,j)}
   escondidos(M,dt,j.pa==='busca')
   if(j.quien&&(j.pa==='corre'||j.pa==='dentro'))j.quien.tick(dt)},
  objetivo(M){
   const {K}=M;if(!j?.gente||K.activo)return null
   if(j.pa==='corro')return M.dist(B)>2.4?{x:B.x,z:B.z,nombre:B.nombre}:null
   if(j.pa==='cambio'&&j.para)return {x:B.x,z:B.z,nombre:'Ahora para '+nombre(M,j.para.i)}
   if(j.pa==='busca'){
    // Cuando llevas un buen rato sin encontrar a nadie, la flecha echa una mano.
    const n=j.gente.filter(o=>o.visto).length;if(j.ayuda>42){let m=null,d=1e9;for(const o of j.gente)if(!o.visto&&o.r){const q=M.dist(o.r.busca);if(q<d){d=q;m=o.r}}if(m)return {x:m.busca.x,z:m.busca.z,nombre:'¿Y por aquí?'}}
    return {x:B.x,z:B.z,nombre:'Busca a la pandilla',cuenta:n+' / '+GENTE.length}}
   if(j.pa==='corre'&&j.quien){
    let m=null,d=1e9;for(const [k,R] of RINCONES){const en=R.yo.en||R.busca,q=M.dist(en);if(q<d&&!(R.sola&&j.gente.some(o=>o.rincon===k&&o!==j.para))){d=q;m=en}}
    const n=j.quien.est==='cuenta'?10-(j.quien.n||0):0;return m&&{x:m.x,z:m.z,nombre:'¡Escóndete!',cuenta:n>0?String(n):'¡ya!'}}
   return null},
  acabar(M,e,r,bien){
   const {K}=M;j.fuera=true;if(j.motor&&K.activo?.motor===j.motor)K.soltar();j.motor=null;r.sitios?.forEach(q=>q.quitar());r.sitios=null;senala(M,false);calla(M,false)
   recoge(M);sueltaMochila(false);M.cuerpo(null);for(const o of j.gente||[]){limpiaPose(M,o);const b=M.vecino(o.i);if(b.orden)Object.assign(b.orden,{y:undefined,conduce:null,fijo:false,al:null})}
   S.limpia(M,j.t);j.quien=j.dentro=null;j.pa='nada';if(!bien||r.otra)M.devolver(r,GENTE)},
  despues(M,e,r){M.devolver(r,GENTE)},
  limpiar(M){espera.olvida();if(j){j.fuera=true;calla(M,false);recoge(M);sueltaMochila(false);if(j.gente)for(const o of j.gente)limpiaPose(M,o);j.gente=null;j.quien=j.dentro=null;j.pa='nada';S.limpia(M,j.t);j.t.tiza?.pinta(0)}}
 }
}
