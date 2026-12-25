// El camping vivo: quién tiene un plan que proponer, cómo se cumple y qué deja al cumplirse.
// Los planes son fichas sueltas (planes.js). Aquí no hay nada de ninguno en concreto.
import * as T from 'three'
import './gestos-vivos.js'
import {crearMundo} from './mundo.js'
import {PLANES} from './planes.js'
import {crearBocadillos} from './bocadillos.js'
import {crearGlobos} from './globos.js'
import {crearNota} from './nota.js'
import {crearCelebracion} from './celebrar.js'
import {crearCromos,ponerYo} from './cromos.js'
import {crearPaginas} from './paginas.js'
import {musica} from './sonidos.js'
import {leerVivo,vacio} from './guardar.js'
import {repasar} from './repaso.js'
import {crearPong} from './pong/index.js'
import {crearPetanca} from './petanca/index.js'
import {crearConga} from './conga.js'
import {crearMegafonia} from './megafonia.js'
import {crearFotoGrupo} from './fotogrupo.js'
import {crearPasar} from './pasar.js'
import {crearFauna} from './bichos/fauna.js'
import {crearHallazgos} from './hallazgos.js'
import {crearRatos} from './ratos.js'
import {crearTiempo} from './tiempo.js'
import {crearEstreno} from './estreno.js'
import {crearGentio} from './gente/gentio.js'
import {crearPerros} from './perros/index.js'
import {crearHamacas} from './hamacas/index.js'
import {crearAgua} from './agua.js'
import {crearBanos} from './mar/index.js'
import {crearFerry} from './mar/ferry.js'
import {crearRecuerdos} from './recuerdos/index.js'
import {crearRetos} from './bici.js'
import {crearLoco} from './loco/index.js'
import {crearLocal} from './barplaza/index.js'
import {crearPizza} from '../pizza/index.js'
const {hypot,exp,sin,cos,atan2,min,max}=Math
const mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
for(const p of PLANES)if(p.musica)musica(p.id,p.musica)
// Un fallo en una ficha no puede parar el juego: se avisa por consola y esa cosa se retira.
// En pruebas sí se deja pasar, para enterarse.
function aSalvo(f,retira){if(DEBUG)return f();try{return f()}catch(e){console.error(e);try{retira?.()}catch(e){console.error(e)}}}

export function crearVivo(K){
 const M=crearMundo(K),V=K.partida.vivo=leerVivo(K.partida.vivo)||vacio()
 const guardar=()=>K.save(),dueno=new Map(),por={}
 K.despues=(s,f)=>M.luego(s,f)
 const lista=PLANES.map(plan=>{const r=por[plan.id]={plan,e:V.planes[plan.id]??={estado:0,n:0},activa:false};r.e.datos??={}
  r.suma=(n=1)=>{r.e.n=min(plan.meta,r.e.n+n);if(seguido===r)nota.poner();guardar();if(r.e.n>=plan.meta&&!plan.manual)M.luego(.35,()=>{if(r.activa&&r.e.n>=plan.meta)r.fin()});return r.e.n}
  r.pon=n=>{r.e.n=max(0,min(plan.meta,n));if(seguido===r)nota.poner()}
  r.fin=o=>cumplir(r,o);r.deja=()=>dejar(r);r.guarda=guardar;return r})
 const bocas=crearBocadillos(K),globos=crearGlobos(K,M),nota=crearNota(K,M,r=>K.abrirPagina(5,r?.plan.id))
 const cromos=M.cromos=crearCromos(K,M,V,guardar)
 const fiesta=crearCelebracion(K,M,{abrirSobre:(capa,fin)=>V.sobres>0?cromos.abrirSobre(capa,fin):null,cerrar:r=>{r.plan.despues?.(M,r.e,r);if(r.plan.de!=null)r.despide=true}})
 // El ping-pong tiene motor propio; la liga es el plan que lo lleva al cuaderno.
 const pong=M.pong=crearPong(K,M,{V,guardar,cromos,alGanar(n,todos){const r=por.pong;if(!r.activa)return;r.e.n=n;nota.poner();guardar();if(todos)M.luego(.5,()=>{K.soltar();r.fin({oro:(V.pong.toques||0)>=20,marca:V.pong.toques||0})})}})
 const petanca=M.petanca=crearPetanca(K,M),conga=M.conga=crearConga(K,M),megafono=M.megafono=crearMegafonia(K,M,bocas)
 M.retratoGrupo=crearFotoGrupo(K,M);M.pasar=crearPasar(K,M)
 const fauna=M.fauna=crearFauna(K,M),hallazgos=crearHallazgos(K,M,{V,guardar,suceso,celebra:r=>cola.push(()=>fiesta.empezar(r))})
 const tiempo=M.tiempo=crearTiempo(K,M)
 // Lo que pasa solo. Con un plan entre manos, únicamente si es de los que se hacen paseando.
 const ratos=M.ratos=crearRatos(K,M,{V,ocupado:()=>lista.some(r=>r.activa&&!r.plan.paseo),reserva:()=>lista.flatMap(r=>r.activa&&r.plan.reserva?.(M,r.e)||[])})
 // La gente de fondo: la playa, las parcelas, la calle.
 const mar=M.mar=crearAgua(K),hamacas=M.hamacas=crearHamacas(K,M),gentio=M.gentio=crearGentio(K,M),perros=M.perros=crearPerros(K,M),banos=M.banos=crearBanos(K,M),recuerdos=M.recuerdos=crearRecuerdos(K,M),ferry=M.ferry=crearFerry(K,M)
 const loco=M.loco=crearLoco(K,M)   // la casa del loco
 // El bar de la plaza: su gente y todo lo que se hace en la barra.
 const local=M.local=crearLocal(K,M)
 // El pizzero, su puesto y la masa que a veces regala.
 const pizza=M.pizza=crearPizza(K,M)
 const estreno=crearEstreno(K,M,{V,guardar,lista})
 Object.defineProperty(M,'celebrando',{get:()=>!!fiesta.activa})
 M.halla=hallazgos.halla;M.familia=id=>hallazgos.por[id]
 // La bici: retos, rampas y récords.
 const bici=M.bici=crearRetos(K,M,{V,guardar})
 let seguido=null,dialogo=null,revisa=0,flecha=null,visita=null,espera=null,golpe=0,golpeT=0,lento=0,factor=1,empezado=false
 const cola=[],antes={x:0,z:0};let tope=null,cine=false

 // ── Lo que un plan puede pedir, además de lo que hay en mundo.js ──
 Object.assign(M,{V,
  dice:(b,texto,o)=>bocas.dice(typeof b==='number'?K.gente[b]:b,texto,o),calla:b=>bocas.calla(typeof b==='number'?K.gente[b]:b),hablan:()=>bocas.textos.length,
  conversa,empieza(r){if(!r.activa&&!dialogo&&ofrece(r))empezar(r,r.e.estado===2)},tomar(r,ids){for(const i of ids)dueno.set(i,r.plan.id)},libre:i=>!dueno.has(i)&&!K.gente[i].orden,
  // Pedirlo prestado un momento, aunque esté en su puesto esperando con un plan. `prestar` da cómo soltarlo (luego vuelve solo), o null si no puede.
  prestable(i){const b=K.gente[i],r=lista.find(r=>r.plan.id===dueno.get(i));return !b.wet&&(M.libre(i)||!!r&&!r.activa&&!r.ocupa&&!!b.orden?.espera)},
  prestar(i){if(!M.prestable(i))return null;const r=lista.find(r=>r.plan.id===dueno.get(i));if(r){r.ocupa=true;return()=>{r.ocupa=false}}dueno.set(i,'prestado');return()=>{if(dueno.get(i)==='prestado'){dueno.delete(i);if(K.gente[i].orden)M.soltar(i)}}},
  // Se le puede pedir que venga: está de paseo, o esperando en su puesto sin nada entre manos.
  disponible(i){const p=dueno.get(i);return p==null||!!por[p]&&!por[p].activa&&dialogo?.b!==K.gente[i]},
  devolver(r,ids){for(const i of ids)if(dueno.get(i)===r.plan.id&&r.plan.de!==i){dueno.delete(i);M.soltar(i)}},   // quien lo propone vuelve solo a su puesto
  // Lo más deprisa que se puede ir ahora (metros por segundo); sin nada, como siempre.
  paso(v){tope=v??null},
  golpe(k){golpe=max(golpe,k);golpeT=0},camaraLenta(f,s){factor=f;lento=s},
  globo:(clave,icono,sitio,siempre)=>globos.poner(clave,icono,sitio,siempre),sinGlobo:clave=>globos.quitar(clave),
  plan:id=>por[id],dueno:i=>dueno.get(i),mide:()=>nota.avanzar(0),sacudeNota:()=>nota.sacude(),
  premio(n=1){V.sobres+=n;guardar()},hablaCon:i=>dialogo&&(i==null||dialogo.b.i===i),estorba,refresca:()=>nota.poner(),suceso
 })
 K.golpe=M.golpe

 // Algo ha pasado en el camping: se entera quien lo tenga en su ficha (`oir:{tipo(M,e,r,dato){}}`).
 function suceso(tipo,dato){for(const r of lista)if(r.activa||r.plan.siempre)r.plan.oir?.[tipo]?.(M,r.e,r,dato)}
 // ── Conversaciones cortas, en bocadillos ──
 function conversa(b,frases,fin,r,corta){
  if(typeof b==='number')b=K.gente[b];if(dialogo)cortar()
  dialogo={b,frases:[].concat(frases),i:-1,fin,r,corta};K.atiende=b;if(!b.orden)M.mandar(b.i,{ruta:null,prestada:true});else if(b!=='yo')Object.assign(b.orden,{rumbo:undefined,fijo:false,mira:undefined});sigue()}
 function sigue(){
  const d=dialogo;if(!d)return;d.i++
  if(d.i>=d.frases.length){dialogo=null;K.atiende=null;K.refrescar();if(d.b.orden?.prestada)M.soltar(d.b.i);d.fin?.();return}
  let f=d.frases[d.i];if(typeof f==='function')f=f();if(!f)return sigue();if(typeof f==='string')f={t:f}
  const q=f.yo?'yo':f.i!=null?K.gente[f.i]:d.b;d.habla=q
  if(f.g)M.gesto(q==='yo'?'yo':q.i,f.g,f.dur);bocas.dice(q,f.t,{al:()=>{if(dialogo===d)sigue()},dur:f.dura,clase:f.clase,voz:f.voz})}
 function cortar(){if(!dialogo)return;const d=dialogo;dialogo=null;K.atiende=null;bocas.calla(d.habla);if(d.b.orden?.prestada)M.soltar(d.b.i);d.corta?.()}

 // ¿Tapa a quien juega, o a cualquiera de las dos personas que hablan? `q`: dónde está; `b`: quién es, si es del reparto.
 function estorba(q,b){
  const tras=plano.fin>0?plano.b:null,otro=dialogo?dialogo.b:tras||K.activo?.vecino||K.activo?.motor?.vecino;if(!dialogo&&!tras&&!K.activo||b&&(b===otro||b===dialogo?.habla))return false
  if(!b&&K.activo?.motor?.aparta&&Math.hypot(q.x-K.p.x,q.z-K.p.z)<K.activo.motor.aparta)return true   // un retrato: la gente de fondo que pase, fuera
  const C=K.camera.position,o=otro?.p||K.p,X=(K.p.x+o.x)/2-C.x,Z=(K.p.z+o.z)/2-C.z,n=X*X+Z*Z;if(n>24||n<.1)return false
  const l=Math.sqrt(n),u=((q.x-C.x)*X+(q.z-C.z)*Z)/n,lado=p=>((p.x-C.x)*Z-(p.z-C.z)*X)/l,s=lado(q),a=lado(K.p),c=lado(o)
  // En una charla, el primer plano queda libre de lado a lado: medio cuerpo cortado en el borde distrae.
  if(otro&&u>0&&u<.70&&Math.abs(s)<Math.tan(K.camera.fov*Math.PI/360)*K.camera.aspect*l*u+.30)return true
  return u>0&&u<.86&&s>(min(a,c)-.36)*u-.32&&s<(max(a,c)+.36)*u+.32}
 // La cámara se aparta a un lado para que se vean las dos caras.
 const plano={k:0,b:null,g:0,ojo:new T.Vector3(),mira:new T.Vector3(),q:new T.Quaternion(),m:new T.Matrix4(),fov:0,fin:0}
 // Lo que se dan al acabar de hablar se ve en el mismo plano. Si quien juega echa a andar, se acabó.
 M.aguanta=s=>{if(plano.b&&plano.k>.3)plano.fin=s}
 function encuadrarCharla(dt){
  if(plano.fin>0&&(dialogo||(plano.fin-=dt)<=0||K.motion.speed>.25))plano.fin=0
  const b=dialogo?.b||(plano.fin>0?plano.b:null),quiere=b&&b!=='yo'&&K.motion.speed<.5&&!K.activo&&!K.modo&&!K.prefs.first&&!K.enBici?1:0
  document.body.classList.toggle('hablando',!!quiere);plano.k=hacia(plano.k,quiere,quiere?4.2:7,dt);if(plano.k<.004){plano.k=0;plano.b=null;return}
  const C=K.camera,alto=C.aspect<.85
  if(b&&quiere){
   const x=mez(K.p.x,b.p.x,alto?.62:.52),z=mez(K.p.z,b.p.z,alto?.62:.52),y=K.p.y,l=Math.atan2(b.p.x-K.p.x,b.p.z-K.p.z),D=alto?3.2:3.15+.35*max(0,M.dist(b.p)-1.4)
   if(plano.b!==b){plano.b=b;let n0=-9;for(const g of alto?[.5,-.5,.25,-.25,.8,-.8]:[1.22,-1.22,1.0,-1.0,1.42,-1.42,.72,-.72]){let d=.4;for(;d<D+.2;d+=.2){plano.ojo.set(x-sin(l+g)*d,0,z-Math.cos(l+g)*d);if(M.enMata(plano.ojo.x,y+.55+.2*d,plano.ojo.z)||M.choca(plano.ojo,y+1.1,.14)||M.suelo(plano.ojo.x,plano.ojo.z)>y+.8)break}let tapa=0;const ex=x-sin(l+g)*D,ez=z-Math.cos(l+g)*D;for(const o of K.gente)if(o!==b){const u=max(0,min(1,((o.p.x-ex)*(x-ex)+(o.p.z-ez)*(z-ez))/(D*D)));if(hypot(o.p.x-ex-(x-ex)*u,o.p.z-ez-(z-ez)*u)<.75)tapa+=1.6}
    // A quien está sentado o tumbado por delante también se le rodea, si se puede.
    for(const o of gentio.vivos)if(!o.rec){const q=o.actor.root.position,u=((q.x-ex)*(x-ex)+(q.z-ez)*(z-ez))/(D*D);if(u>-.1&&u<.8&&hypot(q.x-ex-(x-ex)*u,q.z-ez-(z-ez)*u)<.8)tapa+=.9}
    const n=min(D,d)*1.4-Math.abs(M.vuelta(l+g-K.guinada))*.30-tapa;if(n>n0){n0=n;plano.g=g;plano.d=min(D,d-.2)}}}
   const h=l+plano.g;plano.ojo.set(x-sin(h)*plano.d,y+1.20,z-Math.cos(h)*plano.d);plano.mira.set(x,y+(alto?1.02:.93),z)
   if(K.motion.speed<.06)M.mirar(b.p.x,b.p.z,1-exp(-8*dt))}
  const k=plano.k*plano.k*(3-2*plano.k);plano.q.copy(C.quaternion);plano.m.lookAt(plano.ojo,plano.mira,C.up);const q=plano.q2||=new T.Quaternion();q.setFromRotationMatrix(plano.m)
  C.position.lerp(plano.ojo,k);C.quaternion.slerp(q,k);C.fov=mez(C.fov,alto?50:38,k);C.updateProjectionMatrix()
 }

 // ── La vida de un plan ──
 const cumplido=id=>por[id]?.e.estado===2
 function ofrece(r){
  const {plan,e}=r;if(plan.de==null)return false
  if(e.estado===2&&!plan.repite||r.activa&&!plan.espera)return false
  if(plan.tras&&![].concat(plan.tras).every(cumplido))return false
  if(plan.hora==='tarde'&&K.dia<.5||plan.hora==='dia'&&K.dia>.85)return false
  return plan.si?plan.si(M,V):true
 }
 function pedir(r){
  if(dialogo){bocas.salta(dialogo.habla);return}
  const {plan,e}=r,b=K.gente[plan.de],de=v=>typeof v==='function'?v(M,e,r):v
  if(r.activa)return conversa(b,de(plan.recuerda)||'¡Venga, que ya falta menos!',()=>plan.alRecordar?.(M,e,r),r)
  const otra=e.estado===2;conversa(b,de(otra?plan.otra||plan.pide:plan.pide),()=>empezar(r,otra),r)
 }
 function empezar(r,otra=false){
  const {plan,e}=r;if(r.activa)return
  if(!otra){e.estado=1;e.n=0;e.datos={}}else r.antes=e.n,e.n=0
  if(!plan.paseo)ratos.acaba();r.otra=otra;r.activa=true;r.sinFlecha=false;seguir(r);plan.empezar?.(M,e,r,false);nota.abrir(r);M.sonar('lapiz');M.sonar('lapiz',{delay:.16,tono:1.08});guardar();K.refrescar()}
 function reanudar(r){const {plan,e}=r;if(plan.sesion){e.estado=0;e.n=0;return}r.activa=true;r.otra=false;plan.empezar?.(M,e,r,true);if(!seguido){seguir(r);nota.abrir(r)}}
 function seguir(r){seguido=r;if(r)r.sinFlecha=false}
 function recoge(r){r.activa=false;if(flecha&&K.foco===flecha)K.foco=null;if(seguido===r){seguido=lista.find(o=>o.activa)||null;nota.abrir(seguido)}}
 // Lo deja a medias: vuelve a estar pendiente, o como estaba si ya lo había cumplido.
 function dejar(r){if(!r.activa)return;const {plan,e}=r;recoge(r);plan.acabar?.(M,e,r,false);if(r.otra){e.n=plan.meta}else{e.estado=plan.sesion?0:1;if(plan.sesion)e.n=0}guardar();K.refrescar()}
 function cumplir(r,{oro=false,marca}={}){
  if(!r.activa)return;const {plan,e}=r,primera=!r.otra
  r.record=false;if(marca!=null&&(e.marca==null||(plan.menos?marca<e.marca:marca>e.marca))){r.record=e.marca!=null;e.marca=marca}
  const nuevoOro=oro&&!e.oro;if(oro)e.oro=true
  e.n=plan.meta;recoge(r);plan.acabar?.(M,e,r,true)
  if(primera){e.estado=2;V.sobres+=e.oro?2:1;guardar();K.montarse(false);cola.push(()=>fiesta.empezar(r))}
  else{if(nuevoOro)V.sobres++;guardar();M.gesto('yo',plan.gesto||'viva');M.sonar(r.record||nuevoOro?'musica-'+plan.id:'palote',{dura:4});K.anuncio({plan,e,record:r.record,oro:nuevoOro})}
  K.refrescar()
 }

 // ── Cada cual en su puesto ──
 const posa=(r,b)=>{const q=r.plan.puesto;Object.assign(b.orden||(b.orden={i:0,t:0,vel:0,v:1.4}),{ruta:null,rumbo:q.rumbo,espera:true,accion:q.accion||'idle',salta:false})}
 // Por dónde asoma quien viene de lejos cuando su puesto está a la vista: a unos pasos, fuera de la pantalla y con el camino libre.
 function asoma(q,b){
  const a0=atan2(b.p.x-q.x,b.p.z-q.z)
  for(const d of [12,15,19,24,30])for(const s of [0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3,3.1]){
   const x=q.x+d*sin(a0+s),z=q.z+d*cos(a0+s)
   if(M.dist({x,z})>9&&M.claro(x,z,.35)&&M.recto(x,z,q.x,q.z)&&(!M.enPantalla(x,z)||!M.seVe(x,z,1.2)))return [x,z,a0+s+Math.PI]
  }
  return null
 }
 function puestos(yaMismo){
  for(const r of lista){
   const {plan}=r,i=plan.de;if(i==null||!plan.puesto)continue
   // De lejos cada cual sigue con su vida; en el puesto está cuando andas cerca.
   // Si alguien tiene dos planes, antes el que está por hacer.
   const cerca=r.activa||dialogo?.b===K.gente[i]||M.dist(plan.puesto)<(dueno.get(i)===plan.id?108:92)
   const quiere=cerca&&ofrece(r)&&!(r.e.estado===2&&lista.some(q=>q!==r&&q.plan.de===i&&(q.activa||q.e.estado!==2&&ofrece(q)))),b=K.gente[i],mio=dueno.get(i)===plan.id
   if(quiere&&!mio&&!dueno.has(i)&&!b.orden)dueno.set(i,plan.id)
   else if(!quiere&&mio&&!r.activa&&dialogo?.b!==b&&!fiesta.activa&&!cola.length){if(r.despide&&M.dist(b.p)<9){r.despide=false;continue}dueno.delete(i);M.soltar(i);continue}
   if(dueno.get(i)!==plan.id||r.activa&&!plan.espera||r.ocupa||!quiere)continue
   const q=plan.puesto,d=hypot(b.p.x-q.x,b.p.z-q.z)
   if(d>.6){if(b.orden?.vuelve&&b.orden.ruta)continue
    // Aparece en su puesto si no se le ve ni a él ni al puesto; si no, va andando.
    const lejos=M.dist(q)>34&&hypot(q.x-K.camera.position.x,q.z-K.camera.position.z)>34
    if(yaMismo||!K.empezada||!M.visto(b)&&(lejos||M.dist(q)>5&&!M.enPantalla(q.x,q.z))){M.plantar(i,q.x,q.z,{rumbo:q.rumbo});posa(r,b)}
    else{const c=!M.visto(b)&&asoma(q,b);if(c)M.plantar(i,c[0],c[1],{rumbo:c[2]});M.ir(i,q.x,q.z,{v:1.7,vuelve:true,mira:null,al:b=>posa(r,b)})}}
   else if(!b.orden?.espera&&!b.orden?.ruta)posa(r,b)
  }
 }
 function llamar(r,dt){
  // De lejos hacen señas; de cerca miran a quien se acerca.
  const b=K.gente[r.plan.de],o=b.orden,d=M.dist(b.p);if(!o?.espera||r.suyo)return   // `suyo`: su plan ya lo tiene entretenido
  o.mira=d<8?undefined:null;o.fijo=d>7.5;if(d>7.5)o.rumbo=r.plan.puesto.rumbo;else if(d<5.5)o.rumbo=undefined
  if(r.e.estado||dialogo){if(o.accion==='wave')o.accion=r.plan.puesto.accion||'idle';return}
  r.seña=(r.seña??1.5)-dt;if(o.accion==='wave'){if(r.seña<-2)Object.assign(o,{accion:r.plan.puesto.accion||'idle'}),r.seña=5+4*Math.random()}
  else if(r.seña<0&&d<17&&d>2.6){o.accion='wave';o.mira=undefined;o.fijo=false;r.seña=0;if(d<11&&!r.llamado&&r.plan.llama){r.llamado=true;bocas.dice(b,r.plan.llama)}}
 }
 const turno=M.sitio({x:0,z:-999,r:5,prio:-9,altura:1.9,texto:'Seguir',icono:'hablar',permite:()=>!!dialogo&&dialogo.b!=='yo',usa:()=>bocas.salta(dialogo?.habla)})
 for(const r of lista)if(r.plan.de!=null)r.sitio=M.sitio({x:0,z:-999,r:2.8,prio:-2.6,delante:true,altura:1.9,
  texto:()=>dialogo?'Seguir':r.activa?'Hablar con '+K.nombres[r.plan.de]:r.e.estado===2?'Otra vez: '+r.plan.titulo:r.plan.titulo,icono:()=>dialogo||r.activa?'hablar':r.plan.picto||'libreta',
  permite:()=>!r.ocupa&&dueno.get(r.plan.de)===r.plan.id&&!!K.gente[r.plan.de].orden?.espera&&ofrece(r),usa:()=>pedir(r)})

 // ── En cada fotograma ──
 function tick(dt){
  // De un salto a otro sitio: allí ya está todo el mundo donde toca.
  const salto=hypot(K.p.x-antes.x,K.p.z-antes.z)>12;antes.x=K.p.x;antes.z=K.p.z
  M.avanzar(dt);if(!K.empezada){if((revisa-=dt)<0){revisa=.5;puestos()}bocas.avanzar(0);globos.avanzar(0);return}
  if(!empezado){empezado=true;ponerYo(K.nombre());for(const r of lista){if(!r.lista){r.lista=true;r.plan.preparar?.(M,r.e,r)}if(r.e.estado===2)r.plan.restaurar?.(M,r.e,r);else if(r.e.estado===1)reanudar(r)}puestos(true)}
  // El plano de una charla o de un encuentro se coloca lo primero: con él se decide quién se ve y quién estorba.
  if(!fiesta.activa){encuadrarCharla(dt);if(!dialogo)ratos.encuadra(dt)}
  // La cámara ya está en su sitio, pero sus matrices no: `lookAt` las deja con el giro de antes.
  K.camera.updateMatrixWorld()
  aSalvo(()=>fauna.tick(dt),fauna.limpiar);aSalvo(()=>ferry.tick(dt));aSalvo(()=>hamacas.tick(dt),hamacas.limpiar);aSalvo(()=>gentio.tick(dt),()=>gentio.apaga(true));aSalvo(()=>perros.tick(dt),perros.limpiar);hallazgos.tick(dt);aSalvo(()=>bici.tick(dt),bici.limpiar);aSalvo(()=>ratos.tick(dt),ratos.limpiar);tiempo.tick(dt);petanca.avanza(dt);megafono.avanzar(dt);aSalvo(()=>banos.tick(dt),banos.limpiar);aSalvo(()=>mar.tick(dt),mar.limpiar);aSalvo(()=>recuerdos.tick(dt),recuerdos.limpiar);aSalvo(()=>pizza.tick(dt),pizza.limpiar)
  aSalvo(()=>loco.tick(dt),loco.limpiar)
  aSalvo(()=>local.tick(dt),local.limpiar)
  estreno.tick(dt,!dialogo&&!K.activo&&!K.panel&&!K.modo&&!K.enBici&&K.enSuelo&&!fiesta.activa&&!ratos.va)
  if(M.nocheEn&&!lista.some(r=>r.activa)&&!fiesta.activa&&M.dist(M.nocheEn)>62)M.cierraNoche(null)
  if(cine!==!!K.activo?.motor?.cine)document.body.classList.toggle('cine',cine=!cine)
  if((revisa-=dt)<0||salto){revisa=.5;if(!fiesta.activa)puestos(salto&&!K.activo)}   // en plena celebración nadie se va a su puesto
  M.absorto=false   // lo pone cada plan mientras tiene las manos ocupadas
  for(const r of lista){
   aSalvo(()=>{if(r.activa)r.plan.tick?.(dt,M,r.e,r);else if(r.e.estado===2||r.plan.siempre)r.plan.fondo?.(dt,M,r.e,r)},()=>dejar(r))
   if(r.sitio){const b=K.gente[r.plan.de],aqui=dueno.get(b.i)===r.plan.id&&!!b.orden?.espera;r.sitio.x=aqui?b.p.x:0;r.sitio.z=aqui?b.p.z:-999
    const ve=aqui&&!r.activa&&r.e.estado===0&&!dialogo&&ofrece(r);if(ve!==r.conGlobo){r.conGlobo=ve;if(ve)globos.poner(r.plan.id,r.plan.icono,()=>({x:b.p.x,y:b.p.y+b.eyes+.34,z:b.p.z}));else globos.quitar(r.plan.id)}
    if(aqui&&!K.activo&&!M.absorto)llamar(r,dt)}
  }
  if(dialogo&&dialogo.b!=='yo'){if(M.dist(dialogo.b.p)>7)cortar();else{turno.x=dialogo.b.p.x;turno.z=dialogo.b.p.z}}
  // La flecha: al plan que se sigue, salvo que la hayan apagado.
  const o=seguido?.activa&&!seguido.sinFlecha?seguido.plan.objetivo?.(M,seguido.e,seguido):null
  if(flecha&&K.foco!==flecha&&flecha.puesta&&!K.foco&&seguido)seguido.sinFlecha=true
  if(o&&!seguido.sinFlecha){flecha??={vivo:true};flecha.x=o.x;flecha.z=o.z;flecha.nombre=o.nombre;flecha.zona=o.zona;flecha.cuenta=o.cuenta;if(K.foco!==flecha&&(!K.foco||!flecha.puesta)){K.foco=flecha;flecha.puesta=true}}
  else if(flecha){if(K.foco===flecha)K.foco=null;flecha=null}
  // Algo que se ha pedido y aún no estaba (tenía que hacerse de día, o no había nadie libre): en cuanto se puede, la flecha.
  if(espera&&(espera.mira-=dt)<0){const e=espera;if(K.foco||(e.t+=.5)>30){espera=null;if(e.f.id==='ratos'&&ratos.pedido===e.k)ratos.pide(null)}else{e.mira=.5;buscar(e.f,e.k,e.nombre,e.t)}}
  if(visita){if(K.foco!==visita){if(visita.rato&&ratos.pedido===visita.rato)ratos.pide(null);visita=null}else{const b=visita.b
   // Se busca hasta que empieza: si su vecino se ha metido en otra cosa, o se ha llegado y no arranca, la flecha va a otro sitio.
   if(visita.rato){const v=visita;v.mira=(v.mira||0)+dt;v.aqui=M.dist(v)<3.4?(v.aqui||0)+dt:0
    if(ratos.pedido!==v.rato){K.foco=null;visita=null}
    else{if(b&&v.mira>1&&!ratos.suelto(b.i)||v.aqui>3||v.mira>4&&(ratos.por[v.rato].agua||b&&K.bajoTecho(b.p.x,b.p.z))){if(b&&v.aqui>3)ratos.descarta(b.i);v.mira=v.aqui=0;const q=ratos.por[v.rato].donde?.(M);if(q){v.b=q.b;v.x=q.x;v.z=q.z}}
     if(v.b){v.x=v.b.p.x;v.z=v.b.p.z}}}
   else if(M.dist(visita)<3.4){K.foco=null;visita=null}else if(b?.orden?.espera){visita.x=b.p.x;visita.z=b.p.z}}}
  K.camera.updateMatrixWorld();bocas.avanzar(dt);globos.avanzar(dt);nota.avanzar(dt)
  if(cola.length&&!K.activo&&K.enSuelo&&!K.panel&&!K.modo&&!dialogo)cola.shift()()
  if(golpe>.001){golpeT+=dt;const k=golpe*exp(-golpeT*11);if(k<.002)golpe=0;else if(!K.prefs.quieto){K.camera.position.y+=.55*k*sin(golpeT*58);K.camera.position.x+=.30*k*sin(golpeT*47+1);K.camera.rotation.z+=.10*k*sin(golpeT*51)}}
 }
 // Otra partida: todo lo de los planes vuelve a su sitio.
 function cargar(){
  ratos.limpiar();tiempo.limpiar();estreno.limpiar();pong.limpiar();petanca.limpiar();M.pasar.quita();M.retratoGrupo.limpiar();cortar();nota.abrir(null);seguido=flecha=visita=espera=null;tope=null;cola.length=M.cola.length=M.vivos.length=0;M.cuerpo(null)
  for(const r of lista){if(r.activa){r.activa=false;r.plan.acabar?.(M,r.e,r,false)}r.plan.limpiar?.(M,r.e,r);r.conGlobo=false;globos.quitar(r.plan.id)}
  dueno.clear();for(const b of K.gente)if(b.orden||b.pose.encargo)M.soltar(b.i,true)
  const n=leerVivo(K.partida.vivo)||vacio();for(const k of Object.keys(V))delete V[k];Object.assign(V,n);K.partida.vivo=V
  for(const r of lista){r.e=V.planes[r.plan.id]??={estado:0,n:0};r.e.datos??={}}
  fauna.limpiar();gentio.limpiar();perros.limpiar();hamacas.limpiar();banos.limpiar();mar.limpiar();recuerdos.limpiar();hallazgos.cargar();bici.limpiar();pizza.cargar();empezado=false
  loco.cargar()
  local.limpiar()
 }
 function buscar(f,k,nombre,t=0){const q=f.busca(M,k);if(q){espera=null;K.foco=visita={x:q.x,z:q.z,b:q.b,rato:q.rato,nombre}}else espera={f,k,nombre,t,mira:.5}}
 const paginas=crearPaginas(K,M,{V,lista,por,hallazgos,cromos,ofrece,cumplido,buscar,ir(r){close();const q=r.plan.puesto;if(r.activa){seguir(r);nota.abrir(r);r.sinFlecha=false;flecha=null;K.foco=null;return}visita={x:q.x,z:q.z,nombre:K.nombres[r.plan.de]||r.plan.titulo,b:K.gente[r.plan.de]};K.foco=visita}})
 function close(){K.cerrar()}
 // Desde la mesa: si la liga no había empezado, empieza ahora.
 function jugarPong(m){const r=por.pong;if(!r.activa&&r.e.estado!==2){pong.entrar(m);empezar(r)}else pong.entrar(m)}
 // En la calle de petanca: con Biel si anda por allí; si no, a ver quién se acerca más.
 function jugarPetanca(u){const pista=[23.18,26.58,29.98].findIndex(q=>Math.abs(q-u)<.2),b=K.gente[15];petanca.entrar({pista:max(0,pista),rival:null})}
 return {M,V,K,repasa:DEBUG?()=>repasar({K,M,lista,hallazgos,ratos}):null,tick,estreno,ratos,tiempo,fauna,gentio,perros,hamacas,mar,banos,recuerdos,petanca,conga,megafono,jugarPetanca,hallazgos,bici,
  // La foto recién hecha: dice si se la ha quedado el cuaderno.
  foto:(cuadro,marco)=>hallazgos.camara.dispara(cuadro,marco),get tope(){return tope},cargar,pong,jugarPong,recoloca(){flecha=null},por,lista,fiesta,cromos,bocas,globos,nota,dueno,paginas,empezar,cumplir,dejar,pedir,sigue,
  get dialogo(){return dialogo},get seguido(){return seguido},get cola(){return cola.length},
  // El tiempo se frena un instante en los golpes que importan.
  ritmo(dt){if(lento<=0)return 1;lento-=dt;return lento>0?factor:1},
  suceso,
  cuaderno(){K.abrirPagina(5,nota.plan?.plan.id)},
  cortar,resumen:()=>{const L=[...lista,...hallazgos.lista];return {hechos:L.filter(r=>r.e.estado===2).length,de:L.length,sobres:V.sobres}}}
}
