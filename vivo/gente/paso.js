// La gente que va de un sitio a otro: camina por las calles del plano, se cruza contigo y sigue.
// A qué va cada cual está en recados.js. Aquí, por dónde se va, quién sale y cómo se aparta.
import * as T from 'three'
import {rampas} from '../../rampas.js'
import {roads} from '../../model.js'
import {coast} from '../../fisica.js'
import {crearBici} from '../../bici.js'
import {FIGURANTES} from './figurantes.js'
import {HOLAS,PAREJAS,idioma} from './holas.js'
import {RECADOS} from './recados.js'
import {POSTURAS} from './posturas.js'
import {tejadillo,chapotea} from './chubasco.js'
const {hypot,atan2,sin,cos,min,max,abs,exp,PI,random}=Math
const vuelta=a=>atan2(sin(a),cos(a)),lim=(v,a=0,b=1)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
const PASARELAS=[153,220,387,457,547]

// ── Las calles, en nudos y tramos ──
function crearPlano(){
 const N=[],por=new Map(),nudo=(x,z)=>{const k=Math.round(x*4)+' '+Math.round(z*4);let i=por.get(k);if(i==null){i=N.push({x,z,s:[]})-1;por.set(k,i)}return i}
 const une=(a,b,w,playa=false)=>{if(a===b||N[a].s.some(e=>e.b===b))return;const l=hypot(N[a].x-N[b].x,N[a].z-N[b].z);if(l<.3)return;const e={a,b,w,l,playa},r={a:b,b:a,w,l,playa};e.r=r;r.r=e;N[a].s.push(e);N[b].s.push(r)}
 for(const r of roads){if(r.w<1.9)continue;for(let k=1;k<r.p.length;k++)une(nudo(...r.p[k-1]),nudo(...r.p[k]),r.w)}
 // La orilla, partida por el espigón, y las bajadas de madera.
 let antes=null;for(let x=64;x<=598;x+=8){if(abs(x-159.5)<9){antes=null;continue}const n=nudo(x,coast(x)-1.9);if(antes!=null)une(antes,n,2.6,true);antes=n}
 for(const x of PASARELAS){let c=null,d=9;for(const [i,n] of N.entries()){const q=hypot(n.x-x,n.z-455);if(n.z<460&&q<d){d=q;c=i}}if(c==null)continue
  const X=abs(x-159.5)<9?145:x,arriba=nudo(x,459),abajo=nudo(x,471.5),medio=nudo(X,500),k=64+8*Math.round((X-64)/8),orilla=nudo(k,coast(k)-1.9);une(c,arriba,2);une(arriba,abajo,1.6);une(abajo,medio,3,true);une(medio,orilla,3,true)}
 // Los callejones sin salida se evitan: nadie da media vuelta sin motivo.
 for(let otra=true;otra;){otra=false;for(const n of N){const v=n.s.filter(e=>!e.muerto);if(v.length===1){v[0].muerto=v[0].r.muerto=true;otra=true}}}
 return {N,T:N.flatMap(n=>n.s)}
}
const PALETA=['#16ad9d','#e5503c','#2f6fb8','#f0a72c','#7a5ab0']

export function crearPaso(K,M,gentio){
 const P=crearPlano(),{N}=P,G=gentio.G,vivos=[],cerca=[],bicis=[],v1=new T.Vector3(),v2=new T.Vector3(),q3=new T.Vector3()
 let espera=0,lista=0,px=0,pz=0,ultima=-99,habla=8,n=9000
 const tope=()=>K.oscuro>.5?(K.prefs.eco||K.tactil?1:2):K.prefs.eco?3:K.tactil?5:9
 const hora=()=>K.oscuro>.5?'noche':K.dia>.5?'tarde':'dia'
 // A cuántos metros de calle te queda cada nudo: quien sale, casi siempre viene hacia ti.
 const D=new Float32Array(N.length)
 function distancias(){D.fill(1e6);let i0=0,d0=1e9;N.forEach((n,i)=>{const d=hypot(n.x-K.p.x,n.z-K.p.z);if(d<d0){d0=d;i0=i}});D[i0]=d0;const F=[i0];for(let k=0;k<F.length;k++){const i=F[k];for(const e of N[i].s){const d=D[i]+e.l;if(d<D[e.b]-.01&&d<130){D[e.b]=d;F.push(e.b)}}}}
 // Qué tramo coge en el siguiente cruce: de frente mejor que doblando, y con querencia por donde estás tú.
 function sigue(e,o){
  if(o?.viene){if(D[e.b]<9)o.viene=false;else{let m=null;for(const q of N[e.b].s)if(q!==e.r&&(!m||D[q.b]<D[m.b]))m=q;if(m&&D[m.b]<D[e.b])return m;o.viene=false}}
  const n=N[e.b],L=n.s.filter(q=>q!==e.r&&q.playa===e.playa||q!==e.r&&random()<.16);if(!L.length)return n.s.find(q=>q!==e.r)||e.r
  const a=N[e.a],ux=(n.x-a.x)/e.l,uz=(n.z-a.z)/e.l,dx=K.p.x-n.x,dz=K.p.z-n.z,d=hypot(dx,dz)||1;let suma=0
  const W=L.map(q=>{const b=N[q.b],vx=(b.x-n.x)/q.l,vz=(b.z-n.z)/q.l,w=(.12+max(0,ux*vx+uz*vz))*min(1.4,q.w/4)*(q.muerto?.03:1)*(1+(d>16?.9:0)*(vx*dx+vz*dz)/d);suma+=max(.001,w);return max(.001,w)})
  let u=random()*suma;for(let k=0;k<L.length;k++)if((u-=W[k])<=0)return L[k];return L[0]}
 // Con la que cae nadie pasea: a la carrera quien lleva las manos libres, y quien va cargado, como puede.
 const prisa=o=>max(o.rec.v,o.rec.apura??(o.rec.bici?4.4:o.ficha.edad==='abuelo'?1.45:o.rec.ocupa?.[0]&&o.rec.ocupa[1]?1.95:o.ficha.nino?3.1:2.6))
 const carril=(o,e)=>(o.rec.carril??1)*lim(e.w/2-.62,.12,1.45)
 // El sitio que queda a `m` metros por delante, en su carril.
 function delante(o,m,q){
  const R=o.ruta;let e=R.e,s=R.s+m;if(s>e.l&&R.prox){s=min(s-e.l,R.prox.l);e=R.prox}
  const a=N[e.a],b=N[e.b],ux=(b.x-a.x)/e.l,uz=(b.z-a.z)/e.l,c=carril(o,e)+(o.desvio||0);q.set(a.x+ux*s-uz*c,0,a.z+uz*s+ux*c);return q}
 function mueve(o,dt){
  if(o.fuera)return
  const q=o.p,r=o.actor.root.rotation,x0=q.x,z0=q.z,w=o.pasmo?.ya&&!o.rec.bici&&o.pasmo.p;o.espera=max(0,(o.espera||0)-dt)
  // Algo que ver: se para y se vuelve hacia allí.
  if(w){const e=vuelta(atan2(w.x-q.x,w.z-q.z)-r.y);o.vel=hacia(o.vel,0,7,dt);o.giro=hacia(o.giro||0,abs(e)>.45||abs(o.giro)>.3?lim(e*3.2,-3,3):0,9,dt);r.y=vuelta(r.y+o.giro*dt);if(o.vel>.02){q3.set(q.x+sin(r.y)*o.vel*dt,q.y,q.z+cos(r.y)*o.vel*dt);pisa(o,q3,dt)}}
  else if(o.guia)acompana(o,dt)
  else{
   const R=o.ruta;let e=R.e,a=N[e.a],b=N[e.b],ux=(b.x-a.x)/e.l,uz=(b.z-a.z)/e.l;R.s=max(R.s,(q.x-a.x)*ux+(q.z-a.z)*uz)
   if(R.s>e.l-.35){const s=max(0,R.s-e.l);R.e=R.prox||sigue(e,o);R.s=s;R.prox=sigue(R.e,o);e=R.e}
   aparta(o,dt)
   delante(o,o.rec.bici?3.2:1.9,v1);const quiere=atan2(v1.x-q.x,v1.z-q.z),err=vuelta(quiere-r.y),tope=o.rec.bici?1.5:3.2
   o.giro=hacia(o.giro||0,lim(err*(o.rec.bici?2.4:3.4),-tope,tope),o.rec.bici?5:9,dt);r.y=vuelta(r.y+o.giro*dt*(o.rec.bici?min(1,o.vel):1))
   const meta=o.espera>0||o.cede>0?0:mez(o.rec.v,prisa(o),o.moja||0)*o.brio*(o.freno??1)*lim(.35+.65*cos(err),.25,1);o.vel=hacia(o.vel,meta,meta<o.vel?6:2.6,dt)
   q3.set(q.x+sin(r.y)*o.vel*dt,q.y,q.z+cos(r.y)*o.vel*dt);pisa(o,q3,dt)}
  const d=hypot(q.x-x0,q.z-z0);o.metros=(o.metros||0)+d;o.pose.walked+=o.rec.bici?0:d;const v=d/max(1e-4,dt),antes=o.pose.speed;o.pose.speed=o.rec.bici?0:hacia(antes,v,12,dt);o.pose.turn=o.giro||0;o.pose.accel=hacia(o.pose.accel||0,lim((o.pose.speed-antes)/max(1e-4,dt),-4,4),7,dt)
 }
 // Anda sin meterse en nada; si se atasca, rodea, y si no hay manera, pasa.
 function pisa(o,p,dt){
  const q=o.p,hx=p.x-q.x,hz=p.z-q.z;if(!(o.pasa>0)&&(o.d<30||o.seve))M.choca(p,q.y+.02,o.rec?.bici?.36:.25)
  const h=M.suelo(p.x,p.z),quiso=hypot(hx,hz),hizo=hypot(p.x-q.x,p.z-q.z)
  if(abs(h-q.y)<.5||o.pasa>0){q.x=p.x;q.z=p.z}else o.traba=(o.traba||0)+dt
  if(quiso>dt*.3&&hizo<quiso*.35)o.traba=(o.traba||0)+dt;else o.traba=max(0,(o.traba||0)-dt*.6)
  if(o.traba>1.1){o.traba=0;o.pasa=1.6;o.desvio=0}o.pasa=max(0,(o.pasa||0)-dt)
  q.y=hacia(q.y,M.suelo(q.x,q.z),16,dt)}
 // Quien va con alguien: a su lado hablando, o detrás siguiendo sus pasos.
 function acompana(o,dt){
  const j=o.guia,q=o.p,r=o.actor.root.rotation,g=j.actor.root.rotation.y,sep=o.rec.sep||.74
  if(o.rec.junto==='fila'){const T=j.rastro,k=T.length-1-Math.round(sep*o.k/.2);if(k>=0)v1.set(T[k][0],0,T[k][1]);else v1.set(q.x,0,q.z)}
  else{const s=o.ladoGuia;v1.set(j.p.x-s*cos(g)*sep-sin(g)*.04,0,j.p.z+s*sin(g)*sep-cos(g)*.04)}
  const dx=v1.x-q.x,dz=v1.z-q.z,d=hypot(dx,dz),v=min(j.vel*1.5+.9,d*3.6);o.vel=hacia(o.vel,d<.05?0:v,9,dt)
  const m=min(d,o.vel*dt);if(d>1e-3){q3.set(q.x+dx/d*m,q.y,q.z+dz/d*m);pisa(o,q3,dt)}
  const quiere=o.rec.junto==='fila'?d>.12?atan2(dx,dz):g:g;o.giro=hacia(o.giro||0,lim(vuelta(quiere-r.y)*5,-4,4),10,dt);r.y=vuelta(r.y+o.giro*dt)}
 // Dejar sitio: a ti lo primero, y a los demás también.
 function aparta(o,dt){
  const q=o.p,g=o.actor.root.rotation.y,fx=sin(g),fz=cos(g),largo=o.rec.bici?6.5:2.8;let quiere=0,freno=1
  const mira=(x,z,r,frena=true)=>{const dx=x-q.x,dz=z-q.z,f=dx*fx+dz*fz,l=-dx*fz+dz*fx;if(f>-.2&&f<largo&&abs(l)<r){const k=1-max(0,f)/largo;quiere+=(l>=0?-1:1)*(r-abs(l)+.25)*min(1,k*2.2);if(frena)freno=min(freno,lim(.45+f/largo,.3,1));return f}return null}
  if(K.modo==null||!K.modo){const f=mira(K.p.x,K.p.z,o.rec.bici?1.15:.95)
   if(f!=null){if(o.rec.bici&&!(o.avisa>0)&&f>1.5){o.avisa=6;o.rin=.55;G.suena(o,'riinriin',{hasta:22,fuerza:.8})}
    if(o.d<.95&&o.vel<.5&&!(o.cede>0)&&!(o.cedio>0)){o.cede=.7;o.cedio=4;if(o.rec.aparta&&random()<.8)G.dice(o,o.rec.aparta[random()*o.rec.aparta.length|0],{dur:1.7})}}}
  o.avisa=max(0,(o.avisa||0)-dt);o.cede=max(0,(o.cede||0)-dt);o.cedio=max(0,(o.cedio||0)-dt)
  for(const b of K.gente)if(abs(b.p.x-q.x)<largo&&abs(b.p.z-q.z)<largo)mira(b.p.x,b.p.z,.7)
  for(const b of gentio.vivos)if(b!==o&&b.guia!==o&&b!==o.guia&&!b.f.tumbado&&abs(b.p.x-q.x)<largo&&abs(b.p.z-q.z)<largo)mira(b.p.x,b.p.z,.66)
  // Una rampa en medio de la calle se rodea por el lado más corto.
  for(const r of rampas)if(abs(r.x-q.x)<largo+1&&abs(r.z-q.z)<largo+1)for(const k of [-.55,0,.55])mira(r.x+sin(r.giro)*k,r.z+cos(r.giro)*k,.98,false)
  o.desvio=hacia(o.desvio||0,lim(quiere,-1.5,1.5),quiere?3.6:1.1,dt);o.freno=hacia(o.freno??1,freno,5,dt)
  respeta(o)}
 // Si se le echa uno encima, da un paso atrás.
 function respeta(o){const q=o.p,dx=q.x-K.p.x,dz=q.z-K.p.z,d=hypot(dx,dz);if(d<.56&&d>1e-3&&!K.modo&&!K.enBici){q3.set(q.x+dx/d*(.56-d),q.y,q.z+dz/d*(.56-d));M.choca(q3,q.y+.02,.25);q.x=q3.x;q.z=q3.z}}

 // ── El oficio de quien pasa ──
 const pasea={siempre:true,silueta:null,mancha:[.9,.9,0],lejos:5.2,
  prepara(o,G){const r=o.rec;o.i=n++;o.brio=.93+.14*random();o.vel=r.v*.8;o.pose.ocupada=r.ocupa?[r.ocupa[0]?1:0,r.ocupa[1]?1:0]:null;if(r.bici)monta(o);else r.lleva(o,G,o.k)
   if(r.v>2)o.pose.speed=r.v;o.zapato=o.actor.cuerpo.look.pies?.tipo||'descalzo'},
  mueve,
  hace(c,t,dt,J,o,G){c.contenta+=.42;o.rec.hace?.(c,t,dt,J,o,G);const k=o.moja||0;if(k>.01&&!o.rec.bici&&!o.rec.cubierto){const q=o.rec.ocupa||[0,0];tejadillo(c,k,t,[q[0]?0:1,q[1]?0:1])}},
  tick(o,dt,G){
   o.moja=hacia(o.moja||0,M.tiempo.llueve>.2&&!o.rec.lluvia&&!M.tiempo.cubierto(o.p.x,o.p.z)?1:0,4,dt)
   if(o.rec.bici)return pedalea(o,dt)
   o.rec.tick?.(o,dt,G);if(!o.guia&&o.rec.junto==='fila'){const T=o.rastro,u=T[T.length-1];if(!u||hypot(u[0]-o.p.x,u[1]-o.p.z)>.2)T.push([o.p.x,o.p.z]);if(T.length>40)T.shift()}
   if(o.pose.pisada&&o.d<7)G.suena(o,o.zapato==='chanclas'?'chancla':'pasoSuelo',{hasta:7,fuerza:o.zapato==='chanclas'?.5:.28,tono:.92+.16*random()})
   if(o.pose.pisada&&o.d<12&&o.vel>1.6)chapotea(o,G)
   // Con quien se va, se habla: uno mira al otro a ratos.
   const p=o.pareja;if(p){o.turnoVoz=(o.turnoVoz??2*random())-dt;if(o.turnoVoz<0){o.turnoVoz=1.8+3*random();o.leMira=random()<(o.hablando?.8:.5)}
    const a=vuelta(atan2(p.p.x-o.p.x,p.p.z-o.p.z)-o.actor.root.rotation.y);o.vista=o.leMira?[lim(a,-1.15,1.15),-.02]:[.12*sin(o.t*.6),.03];o.pose.action=o.hablando?'talk':'idle'}
   else o.vista=o.mirada||[.35*sin(o.t*.37+o.i),.04]},
  quita(o,G){o.rec.quita?.(o,G)},
  replica(o){return o.rec.replica?.[0]}
 }
 // ── La bici ──
 function monta(o){
  let b=bicis.find(b=>!b.root.parent);if(!b){b={root:crearBici(PALETA[bicis.length%PALETA.length],{sencilla:true})};bicis.push(b)}
  o.bici=b.root;const e=o.escala=o.ficha.nino?.80:.98;b.root.scale.setScalar(e);G.cuelga(o,b.root,'raiz');b.root.userData.montar(1/60,{cadencia:2.4},true)
  const s=o.pose.postura={hace:POSTURAS.bici,clave:'bici',tarda:0,bici:b.root.userData,escala:e,v1:new T.Vector3(),v2:new T.Vector3(),pedaleo:1,angulo:0};o.post=s}
 function pedalea(o,dt){
  const u=o.bici.userData;o.rin=max(0,(o.rin||0)-dt);u.montar(dt,{cadencia:o.vel/o.escala,giroBici:lim((o.giro||0)*.8,-1,1),pulsacion:o.rin>0?abs(sin(o.rin*17)):0,freno:o.freno<.7,firmeBici:'grava'})
  o.post.angulo=u.pedal;o.post.pedaleo=u.empuje;o.actor.root.rotation.z=-lim((o.giro||0)*o.vel*.055,-.20,.20)
  if(o.d<9&&(o.cad=(o.cad||0)-dt)<0){o.cad=.5;G.suena(o,'cadena',{hasta:9,fuerza:.18})}
  o.vista=[lim((o.giro||0)*.5,-.6,.6),.05]}

 // ── Quién sale y cuándo ──
 function tramos(){cerca.length=0;for(const e of P.T){const a=N[e.a],b=N[e.b];if(hypot((a.x+b.x)/2-K.p.x,(a.z+b.z)/2-K.p.z)<62+e.l/2&&!(e.muerto&&e.l<14))cerca.push(e)}}
 const enUso=id=>gentio.vivos.some(o=>o.ficha.id===id)
 function reparto(rec){
  if(rec.junto==='lado'&&!rec.gente[0].includes('avi')){const L=PAREJAS.filter(p=>!p.some(enUso)&&!(p[0]==='avi'||p[0]==='opa'));return L.length?L[random()*L.length|0]:null}
  const ya=[];for(const quienes of rec.gente){const L=FIGURANTES.filter(f=>(quienes.includes(f.edad)||quienes.includes(f.id))&&!enUso(f.id)&&!ya.includes(f.id));if(!L.length)return null
   // Los abuelos van con quien vinieron.
   const par=ya[0]&&rec.id==='brazo'&&PAREJAS.find(p=>p[0]===ya[0])?.[1];ya.push(par||L[random()*L.length|0].id)}return ya}
 function sale(rec,e,s,sem,viene=false){
  const con=rec.quien?.(G,enUso),ids=rec.quien?con?.ids:reparto(rec);if(!ids)return null
  const a=N[e.a],b=N[e.b],g=atan2(b.x-a.x,b.z-a.z),lugar=e.playa||rec.lugar==='playa'?'playa':'calle',grupo=[]
  ids.forEach((id,k)=>{const o={rec,k,con:con?.d,ruta:{e,s,prox:null},rastro:[],desvio:0};if(k)o.guia=grupo[0];const c=(rec.carril??1)*lim(e.w/2-.62,.12,1.45),at=rec.junto==='fila'?(rec.sep||1)*k:0,l=rec.junto==='lado'&&k?-(rec.sep||.74):0,x=a.x+sin(g)*(s-at)-cos(g)*(c+l),z=a.z+cos(g)*(s-at)+sin(g)*(c+l);o.ladoGuia=-1
   const q={n:n+k,id,x,z,a:g,sem:sem??random()*4|0,lugar,oficio:'pasea',pasa:true},v=gentio.sube(q,{suelta:true,...o});grupo.push(v);vivos.push(v)})
  if(rec.charla){grupo[0].pareja=grupo[1];grupo[1].pareja=grupo[0]}
  grupo[0].viene=viene;grupo[0].ruta.prox=sigue(e,grupo[0]);return grupo}
 function elige(){
  const h=hora(),playa=K.p.z>462,cae=M.tiempo.llueve>.2,L=RECADOS.filter(r=>!!r.lluvia===cae&&r.hora.includes(h)&&!vivos.some(o=>o.rec===r));let suma=0;for(const r of L)suma+=r.peso;return {L,suma,playa}}
 function intenta(salto){
  tramos();distancias();if(!cerca.length)return false;const {L}=elige();if(!L.length)return false
  for(let k=0;k<30;k++){
   let e=cerca[random()*cerca.length|0];const s=e.l*random(),a=N[e.a],b=N[e.b],x=a.x+(b.x-a.x)*s/e.l,z=a.z+(b.z-a.z)*s/e.l,d=hypot(x-K.p.x,z-K.p.z)
   if(d<(salto?9:30)||d>(salto?48:60)||!salto&&d<54&&M.enPantalla(x,z,.9)||vivos.some(o=>hypot(o.p.x-x,o.p.z-z)<9))continue
   const Q=L.filter(r=>r.lugar==='ambos'||(r.lugar==='playa')===e.playa);if(!Q.length)continue
   let u=0;for(const r of Q)u+=r.peso;u*=random();const rec=Q.find(r=>(u-=r.peso)<=0)||Q[0]
   // Primero, por la calle en la que estás y por delante; las de detrás del seto, de vez en cuando.
   const calle=min(D[e.a],D[e.b]),frente=((x-K.p.x)*sin(K.guinada)+(z-K.p.z)*cos(K.guinada))/d;if(k<22&&(calle>d*1.25+8||frente<(k<12?.2:-.4)&&random()<.8))continue
   if(!M.claro(x,z,.55))continue
   // De cara hacia ti casi siempre: se les ve venir.
   let t=s;const viene=random()<.8;if(viene?D[e.b]>D[e.a]:random()<.5){e=e.r;t=e.l-s}
   return !!sale(rec,e,t,undefined,viene)}
  return false}
 function quita(o){const L=[o,...vivos.filter(q=>q.guia===o)];for(const q of L){const i=vivos.indexOf(q);if(i>=0)vivos.splice(i,1);gentio.baja(q)}}
 function tick(dt){
  const salto=hypot(K.p.x-px,K.p.z-pz)>12;px=K.p.x;pz=K.p.z
  if(salto)for(const o of [...vivos])if(!o.guia&&o.d>30)quita(o)
  for(const o of [...vivos]){if(o.fuera){const i=vivos.indexOf(o);if(i>=0)vivos.splice(i,1);continue}if(o.guia)continue;const d=hypot(o.p.x-K.p.x,o.p.z-K.p.z),L=[o,...vivos.filter(q=>q.guia===o)];o.solo=L.some(q=>q.seve)?0:(o.solo||0)+dt;if(d>76||d>40&&o.solo>5)quita(o)}
  if((espera-=dt)<0||salto){espera=.8;const N=M.tiempo.llueve>.2?min(3,tope()):tope();if(salto)for(let k=0;k<6&&vivos.length<N*.7;k++)intenta(true);else if(vivos.length<N&&!M.absorto)intenta(false)}
  // De qué van hablando.
  if((habla-=dt)<0){habla=2;const o=vivos.find(o=>!o.guia&&o.pareja&&o.d<8.5&&o.seve&&!M.absorto);if(o){habla=17+12*random();const l=HOLAS[idioma(o.ficha.id)].charla,c=l[random()*l.length|0],b=o.pareja,[x,y]=random()<.5?[o,b]:[b,o];x.hablando=true;G.dice(x,c[0],{dur:2.1});M.luego(2.2,()=>{x.hablando=false;if(y.fuera||x.fuera)return;y.hablando=true;y.leMira=x.leMira=true;G.dice(y,c[1],{dur:1.9});M.luego(1.9,()=>{y.hablando=false})})}}
 }
 return {tick,vivos,plano:P,pasarelas:PASARELAS,pisa,respeta,pasea,sale,limpiar(){for(const o of [...vivos])gentio.baja(o);vivos.length=0},
  // Para las pruebas: un recado concreto en un sitio y con un rumbo.
  recados:RECADOS.map(r=>r.id),
  prueba(id,x,z,a=0){const rec=RECADOS.find(r=>r.id===id);let mejor=null,d=1e9;for(const e of P.T){const p=N[e.a],q=N[e.b],u=lim(((x-p.x)*(q.x-p.x)+(z-p.z)*(q.z-p.z))/(e.l*e.l)),D=hypot(x-p.x-(q.x-p.x)*u,z-p.z-(q.z-p.z)*u)+(cos(atan2(q.x-p.x,q.z-p.z)-a)<0?50:0);if(D<d){d=D;mejor=[e,u*e.l]}}return sale(rec,...mejor,0)}}
}
