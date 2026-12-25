// La barra: te subes al taburete, señalas lo que te apetece y te lo hacen delante. El taburete, además, da vueltas.
// Aquí está quien juega: mandos, cámara y cuerpo. Lo que prepara Conchi va en cocina.js y lo que haces tú, en toma.js.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {crearVajilla} from './vajilla.js'
import {crearCocina} from './cocina.js'
import {crearToma,RIEL} from './toma.js'
import {PASILLO} from './gente.js'
import {barra,taburetes,TUYO,SUELO,enBar,BATE} from '../../barplaza-planta.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,exp,random,hypot,atan2,floor,sign}=Math,H=PI/2,A=barra.alto,W=barra.servicio,lim=(v,a,b)=>max(a,min(b,v)),suave=u=>(u=lim(u,0,1))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k,vuelta=a=>atan2(sin(a),cos(a))
// Lo que hay a la vista, de izquierda a derecha. Se pide señalándolo.
const COSAS=[
 {id:'bravas',t:'Bravas',p:'2,50 €',una:'unas bravas',q:[-3.36,1.24,-3.98],dice:['Pican lo justo. Receta de mi suegra.','Las bravas, con dos salsas. Como Dios manda.']},
 {id:'aceitunas',t:'Aceitunas',p:'1,20 €',una:'unas aceitunas',q:[-3.36,1.22,-3.60],dice:['Con hueso, que es lo divertido.','Aceitunas… y concurso de huesos.']},
 {id:'horchata',t:'Horchata',p:'1,60 €',una:'una horchata',q:[-2.92,1.50,-.72],dice:['De chufa, y fresquita, fresquita.','La horchata va volando. Literalmente.']},
 {id:'granizado',t:'Granizado',p:'1,50 €',una:'un granizado',q:[-3.42,1.56,.30],dice:['Limón o fresa. La palanca es tuya.','¿Granizado? Te lo sirves tú.']},
 {id:'papel',t:'Servilletas',p:'¡gratis!',una:'una servilleta',q:[-3.50,1.25,.74],dice:['¿Una? Suerte con eso.','A la papelera, ¿eh? Si llegas.']},
 {id:'bikini',t:'Bikini',p:'2,20 €',una:'un bikini',q:[-2.92,1.22,1.15],dice:['Jamón, queso y plancha. Nada más.','Un bikini, hecho aquí mismo.']},
 {id:'batido',t:'Batido de cacao',p:'1,90 €',una:'un batido',q:[-3.20,1.46,BATE],dice:['El botón rojo lo aprietas tú.','De cacao. Y con bigote incluido.']}]
const PIZARRA=[-1.10,1.72,3.0],ORDEN=['horchata','granizado','bikini','batido','aceitunas','bravas','papel']
const GLOBOS='<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.6"><circle cx="19" cy="31" r="9.5"/><circle cx="34" cy="22" r="6.5"/><circle cx="22" cy="12" r="4.5"/></g></svg>',GOTA='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24z" fill="currentColor"/></svg>'
export function crearBarra(X){
 const {K,M,cosas,guion}=X,{conchi,ramon,paco}=X.gente,yo=X.yoCuerpo,vj=crearVajilla(X),[tu,v0]=taburetes[TUYO],silla=cosas.tab[TUYO],ASIENTO=X.ASIENTO,son=(id,q,o)=>X.suena(id,q,o)
 X.gol=()=>{if(s?.fase==='elige'&&!s.giro&&!(s.mareo>.04)&&!(s.pizarra>0))s.gol=2.2}
 // Lo que se está apretando ahora mismo, venga de la tecla, del ratón o del dedo.
 const E={man:false,sopla:false,izq:false,der:false,dedo:false,x:0,t:0}
 const B={vj,v0,yo,E,sigue:z=>[[-3.80,1.47,z-1.02],[-3.69,1.19,z+1.3],50,10],OJO:[[-3.24,1.62,BATE+1.10],[-3.22,1.36,BATE-.08],45,5],dicho:-9,toque:0,tinte:'#f7df45',humea:0,humeaPlato:0,hunde:0,asomada:false,cogidos:0,canastas:0,salpicado:false,get sentada(){return !!s},get modoDe(){return s?.modo||null},get s(){return s}}
 let esc=null,s=null,ui=null,saco=null,nBola=0,bigoteT=0
 const v1=new T.Vector3(),pantalla=(q,o={})=>{X.W(q,v1).project(K.camera);o.x=(v1.x+1)/2*innerWidth;o.y=(1-v1.y)/2*innerHeight;o.ve=v1.z<1;return o}
 // ── Lo que usan la cocina y la toma ──
 Object.assign(B,{
  plano(ojo,mira,fov=46,corta=true,k=5){if(!s)return;s.cam=[ojo,mira,fov,k];if(corta)M.ojoNuevo=true},
  // Le toca a quien juega: se queda aquí hasta que el modo se da por hecho.
  *modo(m){if(!s)return;s.modo=m;s.boton=null;esc.pista(null);E.t=0;const r=m.entra?.();if(r?.next)yield* r;yield dt=>{m.tick?.(dt);return !!m.hecho};const f=m.sale?.();if(f?.next)yield* f;esc.ensenaSi(null,0);if(s?.modo===m)s.modo=null;if(s)s.mira=null},
  corta(){if(s){s.cam=null;s.corte=true;M.ojoNuevo=true}},
  suelto:g=>B.cocina.guionSuelto(typeof g==='function'?(function*(){yield g})():g),
  pista(q,dt,tras=.8){if(s)esc.ensenaSi(q,dt,tras)},
  explica(L){if(!ui)return;ui.sopla.hidden=!L?.includes('soplar');const p=!!L?.includes('limon');ui.limon.hidden=ui.fresa.hidden=!p},
  escarcha(k){if(!ui)return;ui.frio.style.opacity=lim(k,0,1).toFixed(2);ui.frio.hidden=k<.01},
  color:o=>o.tipo==='granizado'?B.tinte:o.tipo==='batido'?'#8a5434':'#f3e6cd',
  boton(o){if(s)s.boton=o},
  // Un salto corto a otro sitio: del asiento al reposapiés, o de vuelta.
  *salta([u,y,v,sit=0],dur=.5,alto=.15){if(!s)return;const x0=K.p.x,y0=K.p.y,z0=K.p.z,[x1,z1]=enBar(u,v),m0=s.sit;let t=0;son('bar:sube',[tu,.8,v0],{fuerza:.6,tono:sit?.9:1.2});if(!sit)silla.w=2.2;yield dt=>{if(!s)return true;t=min(1,t+dt/dur);const k=suave(t);K.p.x=mez(x0,x1,k);K.p.z=mez(z0,z1,k);K.p.y=mez(y0,y,k)+alto*4*t*(1-t);s.sit=mez(m0,sit,k);yo.Q.agacha=.35*sin(PI*min(1,t*2))*(t<.5?1:0);return t>=1};yo.Q.agacha=0;son(sit?'bar:sube':'palmada',[u,y,v],{fuerza:sit?1:.35,tono:sit?1:.6});if(s)s.pisa=!sit},
  // De barriga encima de la barra, con el dedo en el botón rojo.
  *asoma(){if(!s||B.asomada)return;B.sube_=true;yo.lleva(1,[-3.60,A+.012,BATE-.34],'barra',{dur:.3});yield* B.salta([-3.87,RIEL+.045,BATE-.13,0],.46,.17);yo.Q.inclina=.56;yo.Q.nuca=.02;yo.vista=()=>[-3.2,1.34,BATE];yo.lleva(0,()=>[-3.312+.007*B.hunde,A+.058,BATE],'indice',{dur:.26});yield .24;B.asomada=true},
  *vuelve(){if(!s||!B.sube_)return;B.asomada=false;B.sube_=false;yo.bajaTodo();yo.Q.inclina=.05;yo.Q.nuca=0;yo.vista=null;yield* B.salta([-4.04,ASIENTO,v0,1],.50,.20)},
  bigote(k){const b=vj.bigote,c=K.player.head;if(b.parent!==c)c.add(b);b.visible=true;b.position.set(0,-.108,.262);b.rotation.set(.10,0,0);b.scale.setScalar(.72+.34*k);bigoteT=K.t},
  // Una bola de papel que se queda donde ha caído: dentro de la papelera o por el suelo, como en todos los bares.
  deja(q){const i=nBola++%cosas.bolas.count;cosas.bolas.setMatrixAt(i,cosas.pon(q[0],q[1],q[2],random()*6,random()*6));cosas.bolas.instanceMatrix.needsUpdate=true},
  // La bayeta: Conchi, un par de pasadas y como nuevo.
  bayeta(v){guion.lanza((function*(){yield .35;if(vj.charco.k<=.03)return;const q=vj.charco.x.position,tr=X.gente.trapo,v2=q.z;conchi.va(PASILLO,lim(v2-.02,-4.4,3),-H);yield()=>conchi.llego;conchi.enMano(0,tr,{lejos:.075,hondo:.022,pie:false});tr.scale.setScalar(.9);let f=0;conchi.q.tx=.44;conchi.mirar=[q.x,q.y,q.z];conchi.lleva(0,dt=>{f+=(dt||0)*7;return [q.x+.13+.05*sin(f*1.3),1.172,v2-.06+.10*cos(f)]},'pano',{dur:.3,alto:.05});yield .3;son('bar:trapo',[q.x,1.1,v2]);const k0=vj.charco.k;let u=0;yield dt=>{u+=dt/.75;vj.charco.k=k0*(1-suave(u));return u>=1};son('bar:trapo',[q.x,1.1,v2],{tono:1.1});vj.charco.k=0;yield .2;conchi.baja(0);yield .16;X.gente.alHombro();conchi.q.tx=0;conchi.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]]})(),'servir-b')},
  limpia,tick,entra,COSAS
 })
 B.toma=crearToma(X,B);B.cocina=crearCocina(X,B)
 // `mira` gira el taburete poco a poco; `planta`, de golpe, para los cortes de cámara.
 yo.mira=(u,v)=>{if(s)s.mira=atan2(u-X.uv[0],v-X.uv[1])};yo.planta=(u,v)=>{if(s){yo.mira(u,v);s.g+=vuelta(s.mira-s.g)}}
 // ── El taburete, tu taburete ──
 const [sx,sz]=enBar(-4.72,v0);M.sitio({x:sx,z:sz,r:1.35,prio:-1.6,altura:1.7,texto:'Subirte al taburete',icono:'sentarse',permite:()=>X.abierto&&!M.absorto&&K.enSuelo&&X.uv&&X.uv[0]>-6.2&&X.uv[0]<-3.4&&abs(X.uv[1]-v0)<1.5,usa:entra})
 function monta(){
  esc=crearEscena(K,{clase:'jBar',salir:()=>K.soltar()});const caja=document.createElement('div');caja.className='barUI'
  caja.innerHTML=`<div class="escarcha" hidden></div><button class="lado izq" aria-label="Lo de la izquierda" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 9 15 24l15 15"/></svg></button><button class="lado der" aria-label="Lo de la derecha" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 9l15 15-15 15"/></svg></button><div class="precio" hidden><b></b><span></span></div><button class="mando limon" aria-label="Limón" hidden>${GOTA}<kbd>←</kbd></button><button class="mando fresa" aria-label="Fresa" hidden>${GOTA}<kbd>→</kbd></button><button class="mando sopla" aria-label="Soplar" hidden>${GLOBOS}<kbd>↓</kbd></button><div class="girosBar" hidden><b>0</b><span>vueltas</span></div>`
  esc.el.insertBefore(caja,esc.el.firstChild);const $=q=>caja.querySelector(q);ui={caja,frio:$('.escarcha'),izq:$('.izq'),der:$('.der'),precio:$('.precio'),limon:$('.limon'),fresa:$('.fresa'),sopla:$('.sopla'),giros:$('.girosBar'),en:{}}
  // Botones que se aprietan: lo mismo que su tecla.
  const boton=(b,si,no)=>{b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('hundido');si()};b.onpointerup=b.onpointercancel=e=>{e.stopPropagation();b.classList.remove('hundido');no?.()}}
  boton(ui.sopla,()=>{E.sopla=true;E.man=false},()=>{E.sopla=false});boton(ui.limon,()=>lado(-1,true),()=>lado(-1,false));boton(ui.fresa,()=>lado(1,true),()=>lado(1,false));boton(ui.izq,()=>elegir(-1));boton(ui.der,()=>elegir(1))}
 const lado=(d,si)=>{E[d<0?'izq':'der']=si;if(si)s?.modo?.lado?.(d)}
 // ── Subir ──
 function entra(){
  if(s||!X.abierto)return;if(!esc)monta();vj.esconder();guion.corta('conchi');const c=X.gente.libera(),p=X.B.p,i=COSAS.findIndex(o=>o.id===(p||'horchata'));Object.assign(E,{man:false,sopla:false,izq:false,der:false,dedo:false,t:0})
  s={t:0,fase:'va',sit:0,w:0,i,modo:null,cam:null,mira:null,boton:null,mareo:0,vueltas:0,hechas:new Set(),dice:0,ocio:0,quieto:0,g:H,giro:false,arrastra:0,pisa:false,n:0,u:0};X.ocupa=true;X.mudo=true;B.asomada=false;B.sube_=false;B.salpicado=false;B.dicho=X.t;silla.w=0
  K.motor(motor,'La barra del bar');esc.abrir({pulsa:raton=>{E.dedo=true;E.x=raton.x;if(s.modo||s.fase==='sirve')aprieta();else{s.arrastra=0;s.x=raton.x;s.dt=K.t}},mueve,suelta:raton=>{E.dedo=false;if(s?.toma)suelta();else if(s?.fase==='elige')levanta(raton)},tecla:c=>{if(/^(Space|Enter|KeyE|ArrowUp|KeyW)$/.test(c)){if(s.modo||s.fase==='sirve')aprieta();else if(s.fase==='elige')pide()}else if(/^(ArrowDown|KeyS)$/.test(c))E.sopla=true;else if(/^(ArrowLeft|KeyA)$/.test(c)){lado(-1,true);s.lt=K.t}else if(/^(ArrowRight|KeyD)$/.test(c)){lado(1,true);s.lt=K.t}},
   levanta:c=>{if(!s)return;if(/^(Space|Enter|KeyE|ArrowUp|KeyW)$/.test(c)){if(s.toma)suelta()}else if(/^(ArrowDown|KeyS)$/.test(c))E.sopla=false;else if(/^(ArrowLeft|KeyA|ArrowRight|KeyD)$/.test(c)){const d=/Left|KeyA/.test(c)?-1:1;lado(d,false);if(s.fase==='elige'&&K.t-s.lt<.26&&!s.giro)elegir(d)}}})
  M.desdeAqui();c.va(PASILLO,v0-.10,-H);c.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]]
 }
 function aprieta(){if(!s)return;E.man=true;E.t=0;s.toma=true;if(s.modo)s.modo.pulsa?.();else if(s.boton?.si&&vj.jarra.liq.nivel>.22&&!B.salpicado)salpica()}
 function suelta(){if(!s)return;s.toma=false;const t=E.t;E.man=false;if(!E.tecla)E.sopla=false;s.modo?.suelta?.(t)}
 function mueve(raton){
  if(!s)return;E.x=raton.x;if(!raton.abajo)return
  // Arrastrar hacia abajo es soplar; de lado, con el taburete libre, es darse impulso.
  if(s.modo){const d=raton.y0-raton.y;if(d>.20&&!E.sopla&&!ui.sopla.hidden){E.sopla=true;E.man=false}}
  else if(s.fase==='elige'){const d=raton.x-s.x,a=max(.008,K.t-s.dt);s.x=raton.x;s.dt=K.t;s.arrastra+=abs(d);if(s.arrastra>.09){s.giro=true;const w=lim(-d/a*2.6,-13,13);s.w+=(w-s.w)*.35;s.quieto=0;esc.ensenaSi(null,0)}}}
 function levanta(raton){
  if(s.arrastra>.09){s.arrastra=0;return}
  // Un toque: lo que haya debajo del dedo; si no hay nada, lo que ya estaba señalado.
  let mejor=-1,d0=max(64,innerWidth*.055);const q={};for(const [i,o] of COSAS.entries()){pantalla(o.q,q);const d=q.ve?hypot(q.x-(raton.x+1)/2*innerWidth,q.y-(1-raton.y)/2*innerHeight):9e9;if(d<d0){d0=d;mejor=i}}
  if(mejor>=0&&mejor!==s.i){s.i=mejor;cambia()}else pide()}
 function elegir(d){if(!s||s.fase!=='elige'||abs(s.w)>1.2)return;s.i=(s.i+d+COSAS.length)%COSAS.length;cambia()}
 function cambia(){s.dice=.45;s.ocio=0;son('bar:chirrido',[tu,.8,v0],{fuerza:.7});M.sonar('tap',{fuerza:.5})}
 // ── Pedir ──
 const NO=['¡Para quieto el taburete, que no te oigo!','¡Que me mareas a la clientela!']
 function pide(){
  if(!s||s.fase!=='elige'||s.t<.2)return;if(abs(s.w)>1.6||s.mareo>.5){B.toma.dice(conchi,NO);return}
  const o=COSAS[s.i];
  // Lo que estuviera haciendo ella (la tiza, la bayeta) se deja: hacer dos cosas a la vez es servir al aire.
  if(guion.hay('servir-tiza')){guion.corta('servir-tiza');conchi.cara.risa=0;X.pinta(0)}if(guion.hay('servir-b')){guion.corta('servir-b');X.gente.alHombro();vj.charco.k=0}
  s.pizarra=0;s.fase='sirve';s.id=o.id;s.w=s.gol=yo.D.risa=yo.Q.salto=yo.Q.nuca=0;s.giro=s.v0=false;s.mareo=0;esc.ensenaSi(null,0);ui.precio.hidden=ui.izq.hidden=ui.der.hidden=ui.giros.hidden=true;conchi.calla();B.salpicado=false;yo.bajaTodo();yo.Q.inclina=.06;yo.vista=()=>[conchi.u,1.42,conchi.v];M.sonar('tap');guion.lanza(servicio(o),'servir')}
 function* servicio(o){
  const c=B.cocina;c.libre();if(o.id==='papel')yield* c.papel();else{
   yield* c[o.id]();const b=X.B;b.n=min(9999,(b.n||0)+1);b.p=o.id;K.save();yield* recoge(o.id)
   if(B.sube_)yield* B.vuelve()
   if(random()<.75||b.n===1)B.toma.dice(conchi,b.n===1?'Invita la casa, que hoy abrimos.':elige(['Invita la casa. Hoy también.','¿Otra cosita, cielo?','Apuntado. En el hielo, pero apuntado.','Da gusto servirte.']),{ya:true,dur:2})}
  s.hechas.add(o.id);s.n++;const q=ORDEN.find(k=>!s.hechas.has(k))||ORDEN[random()*ORDEN.length|0];s.i=COSAS.findIndex(x=>x.id===q);vuelveAElegir()}
 function vuelveAElegir(){if(!s)return;s.fase='elige';s.t=0;s.ocio=0;s.dice=1.9;s.mira=null;yo.bajaTodo();yo.vista=null;for(const n in yo.Q)yo.Q[n]=0;for(const n in yo.D)yo.D[n]=0;yo.D.contenta=.7;conchi.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]];B.explica(null);M.ojoNuevo=!!s.corte;s.corte=false}
 // Lo vacío, fuera. Y la barra, limpia.
 function* recoge(id){
  yield()=>!B.guarda&&!guion.hay('servir-b');const V=vj.vasos,L={horchata:[V.horchata.g],granizado:[V.granizado.g],batido:[V.batido.g],bikini:[vj.plato],bravas:[vj.cazuela],aceitunas:[vj.platillo,vj.diana]}[id]
  for(const [i,m] of L.entries()){if(!m.visible)continue;const p=m.position,alto=id==='bikini'||id==='bravas'||m===vj.platillo?.018:.07;conchi.va(PASILLO,lim(p.z-.05,-4,2.4),-H);yield()=>conchi.llego;conchi.mirar=()=>[p.x,p.y,p.z];conchi.q.tx=.46;conchi.coge(0,[p.x,p.y+alto,p.z],alto>.05?'vaso':'bajo',{dur:.26,alto:.05});yield .27;conchi.sostiene(0,m,{alto});son('bar:vaso',[p.x,p.y,p.z],{fuerza:.5});conchi.q.tx=.1;conchi.q.baja=.22;conchi.lleva(0,[-2.74,.60,p.z-.12],alto>.05?'vaso':'bajo',{dur:.38,alto:.10});yield .40;conchi.deja(0);m.visible=false;son('bar:plato',[-2.7,.7,p.z],{fuerza:.35});conchi.q.baja=0;conchi.baja(0);yield .06}
  vj.hueso.visible=false;for(let i=0;i<12;i++)vj.hueso.setMatrixAt(i,vj.nada);vj.hueso.instanceMatrix.needsUpdate=true;B.humea=B.humeaPlato=0;conchi.q.tx=0;conchi.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]];if(vj.charco.k>.03&&!guion.hay('servir-b'))B.bayeta(v0)}
 // El dedo donde no toca y antes de tiempo: con la jarra sin tapar.
 function salpica(){B.salpicado=B.salpicando=true;s.boton=null;B.suelto(function*(){try{s.cam=[[-3.30,1.66,BATE+1.24],[-3.06,1.39,BATE-.06],50,5];M.ojoNuevo=true;yield* B.asoma();B.hunde=1;const q=vj.jarra.g.position;son('bar:zas',[q.x,1.4,q.z]);son('bar:batidora',[q.x,1.4,q.z],{fuerza:.6});M.golpe(.022);vj.jarra.liq.burbujas=1;X.motas([q.x,q.y+.20,q.z],{n:54,color:['#f4ecdd','#d8c0a2','#ffffff'],vel:1.5,sube:3.1,cae:6.5,dur:.9,tam:.020,suave:0,ancho:.05});vj.jarra.liq.nivel=max(.36,vj.jarra.liq.nivel-.14);vj.charco.pon(q.x-.12,q.z-.05,'#efe3cf');vj.charco.k=.8;conchi.cara.pasma=1;conchi.cara.cierra=.9;yo.D.pasma=1;yo.D.cierra=.3;conchi.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]];conchi.di('¡LA TAPAAA!',{dur:1.5,clase:'grito'});yield .14;vj.pringue[0].pon(K.player.head);vj.pringue[1].pon(conchi.a.cabeza);yield .16;B.hunde=0;vj.jarra.liq.burbujas=.3;yield .55;conchi.cara.cierra=conchi.cara.pasma=yo.D.pasma=yo.D.cierra=0;const ojo=()=>[-3.30,1.42,BATE+1.24];conchi.mirar=ojo;conchi.gira(-H+.75);yo.vista=ojo;yo.Q.vuelve=-.35;yo.Q.inclina=.30;yield 1.25;conchi.gira(-H);yo.Q.vuelve=0;yo.Q.inclina=.56;yo.vista=()=>[-3.2,1.34,BATE];yo.D.risa=.9;conchi.cara.risa=.8;conchi.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]];yield .5;ramon.di(elige(['Cada verano, igual.','Ja hi som.']),{dur:1.5});yield .8;yo.D.risa=0;conchi.cara.risa=0;B.salpicando=false;yield .4;s&&B.plano([-3.52,1.70,.74],[-2.94,1.25,BATE-.02],44)}finally{B.salpicando=false}}())}
 // ── Cámara y cuerpo mientras se elige ──
 // Siempre desde encima de la barra: tú de perfil a la izquierda, Conchi a la derecha y lo que se pide, en medio.
 // `k`, lo lejos que está; `n`, lo cerca: la batidora la tienes casi en las narices.
 const camElige=o=>{const k=lim((.95-o.q[2])/4.9,0,1),n=lim((o.q[2]-1.2)/.7,0,1),v=K.camera.aspect<1;return v?[[mez(-2.96,-3.0,k),mez(2.30,2.10,k),mez(4.75,4.2,k)],[mez(-3.42,-3.52,k),mez(1.06,1.16,k),mez(.70,-1.7,k)],mez(66,46,k),3.4]:[[mez(mez(-3.40,-3.44,k),-3.26,n),mez(1.98,1.90,k),mez(3.0,2.85,k)+.12*n],[mez(-3.50,-3.36,n),mez(1.10,1.22,k)+.10*n,mez(mez(.55,-2.3,k),1.62,n)],mez(47,36,k),3.4]}
 function eligiendo(dt){
  const o=COSAS[s.i],q=s.pizarra>0?PIZARRA:o.q;s.ocio+=dt
  // Mantener de lado es empujarse con las manos; se frena solo.
  const d=(E.izq&&K.t-s.lt>.26?1:0)-(E.der&&K.t-s.lt>.26?1:0);if(d){s.giro=true;s.quieto=0;s.w+=(d*10.5-s.w)*(1-exp(-1.15*dt))}
  if(s.giro){giros(dt);return}
  if(s.gol>0){// Gol en la tele: los brazos se levantan solos, que para eso se está en un bar.
   s.gol-=dt;s.ocio=0;const b=abs(sin(X.t*8.5));for(const m of [0,1])yo.lleva(m,()=>[-4.02,ASIENTO+1.0+.06*b,v0+(m?-.29:.29)],'alto',{dur:.14});yo.D.risa=1;yo.D.contenta=1;yo.vista=()=>X.TELE;yo.Q.salto=.05*b;yo.Q.nuca=-.10;yo.Q.inclina=0;s.g+=vuelta(atan2(X.TELE[0]+4.04,X.TELE[2]-v0)-s.g)*(1-exp(-8*dt));if(s.gol<=0){s.gol=0;yo.D.risa=yo.Q.salto=yo.Q.nuca=0;s.g=H+vuelta(s.g-H)}return}
  if(s.mareo>.04){// Agarrada a la barra, con el mundo dando vueltas. Y los pajaritos, de verdad.
   const m=s.mareo;s.mareo=max(0,m-dt*.30);s.g+=(H-s.g)*(1-exp(-7*dt));yo.lleva(0,[-3.70,A+.012,v0+.19],'barra',{dur:.16});yo.lleva(1,[-3.70,A+.012,v0-.19],'barra',{dur:.16});{const a=X.t*6.4;yo.vista=()=>{const h=K.player.head.getWorldPosition(v1);cosas.I.worldToLocal(h);return [h.x+.55,h.y-.03+.26*m*sin(a),h.z+.40*m*cos(a)]}}yo.Q.inclina=.17;yo.Q.nuca=-.05;yo.D.saca=lim(m*1.6-.5,0,.9);yo.D.contenta=.2;yo.D.ceja=.9;yo.D.pasma=.4*m;s.ocio=0;
   if(s.mareo<=.04){for(const n of ['saca','pasma','ceja','bizca'])yo.D[n]=0;yo.Q.bascula=yo.Q.tuerce=yo.Q.nuca=0;s.mareo=0}return}
  const du=q[0]-(-4.04),dv=q[2]-v0,g=lim(vuelta(atan2(du,dv)-H),-1.15,1.15)*.80;s.g+=(H+g-s.g)*(1-exp(-7*dt));s.mareo=max(0,s.mareo-dt*.34)
  // El dedo por delante, señalando.
  const y1=ASIENTO+.47,l=hypot(du,q[1]-y1,dv)||1,L=.50+.02*sin(X.t*5);yo.lleva(0,[-4.0+du/l*L,y1+(q[1]-y1)/l*L+.03,v0-.02+dv/l*L],'indice',{dur:.18,frente:-.5});yo.lleva(1,[-3.70,A+.012,v0-.16*sign(dv||1)],'barra',{dur:.22});yo.vista=()=>q;yo.Q.inclina=.14;yo.Q.agacha=0;yo.D.contenta=.8;yo.D.ceja=.3;yo.D.saca=0
  // Conchi va hasta allí y lo enseña.
  const cv=lim(q[2]<v0?q[2]+.34:.86,-3.6,2.2);if(s.pizarra>0){s.ocio=0;B.pista(null,dt);return}if(abs(conchi.v-cv)>.06&&!conchi.ruta&&s.t>.25&&!guion.hay('servir-b'))conchi.va(PASILLO,cv,-H);if(s.dice>0&&(s.dice-=dt)<=0&&X.t-B.dicho>1.4&&!s.callada){B.dicho=X.t;conchi.di(elige(o.dice),{dur:2.1})}
  if(s.ocio>2.2)B.pista(s.n>1&&!s.sabe?'desliza':'toca',dt,.2)}
 // ── Vueltas y más vueltas ──
 function giros(dt){
  const w=s.w,a=abs(w);if(!s.v0){s.v0=true;s.gol=yo.Q.salto=0;s.vueltas=0;s.max=0;s.sg=0;ui.precio.hidden=ui.izq.hidden=ui.der.hidden=true}
  s.g+=w*dt;s.vueltas+=a*dt/(2*PI);s.max=max(s.max,a);const empuja=E.dedo||E.izq||E.der;if(!empuja)s.w-=sign(w)*min(a,(.55+.30*a)*dt);s.sabe=true
  if((s.sg-=a*dt)<0){s.sg=PI*(a>4?1:.75);son(a>4?'bar:gira':'bar:chirrido',[tu,.8,v0],{tono:.75+.055*a,fuerza:lim(.25+.09*a,0,1.1)})}
  // Encogida se gira más; los brazos salen solos.
  const k=lim((a-2)/5,0,1),c=K.rumbo;yo.Q.inclina=.10*(1-k)-.06*k;yo.Q.nuca=-.10*k;yo.D.risa=lim((a-2.2)/3,0,1);yo.D.contenta=1;yo.D.ceja=.6*k;yo.D.pasma=lim((a-8)/4,0,.7);yo.vista=null
  if(a>2.2){for(const m of [0,1]){const l=m?1:-1;yo.lleva(m,()=>{const g=s?s.g:H,x=l*(.30+.10*k),z=.10-.10*k;return [-4.04+x*cos(g)+z*sin(g),ASIENTO+.52+.22*k,v0-x*sin(g)+z*cos(g)]},'alto',{dur:.18})}}else yo.bajaTodo()
  const n=floor(s.vueltas+.02);if(n!==s.nv){s.nv=n;ui.giros.hidden=n<2;ui.giros.firstChild.textContent=n;if(n>=2&&!K.prefs.quieto)ui.giros.firstChild.animate?.([{scale:1.4},{scale:1}],{duration:180});if(n===5)B.toma.dice(ramon,['Que vols enlairar-te?','¿A dónde vas, a la luna?'],{ya:true});if(n===10)B.toma.dice(conchi,['¡Que me mareas a la clientela!','¡El taburete, que es del año 78!'],{ya:true});if(n===(X.B.v||0)+1&&n>7)B.toma.dice(paco,['¡Récord! ¡Va a por el récord!'],{ya:true,clase:'grito'})}
  if(a<.9&&!empuja){s.quieto+=dt;if(s.quieto>.05)frena()}}
 function frena(){
  const n=floor(s.vueltas),r=X.B;s.giro=false;s.v0=false;s.w=0;s.nv=0;s.g=H+vuelta(s.g-H);ui.giros.hidden=true;yo.bajaTodo();for(const k of ['risa','ceja','pasma'])yo.D[k]=0;son('bar:frena',[tu,.8,v0],{fuerza:.8});s.mareo=lim((n-1)/6,0,1);s.t=0;s.dice=0;s.ocio=0;if(s.mareo>.3)X.gorrion.corona(()=>s?s.mareo>.16:false)
  if(s.mareo>.25){son('bar:mareo',[-4,1.5,v0],{fuerza:.6+.4*s.mareo});B.toma.dice(ramon,['¿Cuántos Ramones ves?','A mí de verte ya me da vueltas.','Ahora no mires el ventilador.'],{ya:true})}
  if(n>max(6,r.v||0)){const era=r.v||0;r.v=min(99,n);K.save();guion.lanza(tiza(n,era)(),'servir-tiza')}}
 // El récord, a la pizarra: se borra el de antes y se escribe el nuevo.
 // Conchi va mientras se pasa el mareo, y se pone a un lado para que se lea.
 const tiza=(n,era)=>function*(){
  yield .7;conchi.va(-1.60,2.46,H);yield()=>!s||s.mareo<=.04;if(!s){X.pinta(0);return}
  s.pizarra=9;yield()=>conchi.llego;conchi.mirar=[-1.08,1.46,2.98];conchi.di(`¡${n} vueltas! ¡A la pizarra!`,{dur:2.2,clase:'grito',ya:true});let u=0;const mano=(x,y)=>[-1.30,y,x];
  conchi.lleva(0,()=>mano(2.93+.14*sin(X.t*15),1.47+.02*sin(X.t*21)),'pano',{dur:.22});yield .2;son('bar:trapo',[-1.1,1.5,3]);yield dt=>{u+=dt/.55;X.pinta(min(1,u),era);return u>=1}
  son('bar:tiza',[-1.1,1.5,3]);u=0;conchi.lleva(0,()=>mano(2.76+.30*min(1,u)+.012*sin(X.t*31),1.47+.022*sin(X.t*23)),'pinza',{dur:.12});yield dt=>{u+=dt/1.0;X.pinta(max(0,1-u));if((X.polvo=(X.polvo||0)-dt)<0){X.polvo=.09;X.motas([-1.16,1.45,2.78+.30*min(1,u)],{n:2,color:'#fff6c8',vel:.06,sube:.02,cae:1.2,dur:.5,tam:.004,suave:0,ancho:.01})}return u>=1}
  X.pinta(0);son('bar:tiza',[-1.1,1.5,3],{fuerza:.6,tono:1.4});if(s)s.pizarra=min(s.pizarra||0,1.7);conchi.baja(0);conchi.gira(-H+.5);conchi.cara.risa=.7;conchi.mirar=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]];yield 1.1;conchi.cara.risa=0;yield()=>!s||!(s.pizarra>0);conchi.va(PASILLO,v0-.2,-H)}
 // `roza`: aquí la cámara va por donde quiere y nadie se deshace por acercarse a la lente.
 const motor={cine:false,escena:null,despeja:0,roza:99,con:()=>false,
  avanzar(dt){
   if(!s)return 'idle';s.t+=dt;if(E.man)E.t+=dt;X.ritmo=s.fase==='sirve'&&!s.modo&&!s.boton&&E.man&&E.t>.15?2.1:1;K.motion.swing=0
   if(s.fase==='va'){if(yo.anda(-4.66,v0,dt,2)||s.t>2.2){s.fase='sube';s.t=0;s.p0=[K.p.x,K.p.y,K.p.z];yo.Q.agacha=.5}}
   else if(s.fase==='sube'){// Dos tiempos: coger impulso de puntillas y, hala, arriba, con media vuelta para acomodarse.
    const u=lim((s.t-.16)/.46,0,1),k=suave(u),[x1,z1]=enBar(-4.04,v0);yo.gira(H,dt,12);yo.Q.agacha=s.t<.16?.6:0;K.p.x=mez(s.p0[0],x1,k);K.p.z=mez(s.p0[2],z1,k);K.p.y=mez(s.p0[1],ASIENTO,k)+.16*4*u*(1-u);s.sit=k;s.g=K.rumbo-X.rumboBar(0);yo.lleva(0,[-3.70,A+.012,v0+.17],'barra');yo.lleva(1,[-3.70,A+.012,v0-.17],'barra')
    if(s.t>.17&&!s.salto){s.salto=true;M.sonar('zas',{fuerza:.35,tono:1.25})}
    if(u>=1){son('bar:sube',[tu,.8,v0]);yo.sinMochila=dejaSaco();s.fase='elige';s.t=0;s.g=H+vuelta(s.g-H);const p=X.B.p,o=COSAS[s.i];B.dicho=X.t;s.dice=0;conchi.di(p?`¿Lo de siempre? ¿${o.una[0].toUpperCase()+o.una.slice(1)}?`:X.B.n?'¿Qué te pongo, cielo?':'¿Qué te pongo? Tú señala.',{dur:2.2})}}
   else if(s.fase==='elige')eligiendo(dt)
   else{const g=s.mira??H;s.g+=vuelta(g-s.g)*(1-exp(-8*dt));if(!s.modo)yo.D.contenta=.7}
   if(s.fase==='elige'||s.fase==='sirve'){K.rumbo=X.rumboBar(s.g);silla.g=s.g;silla.sucio=true;if(s.sit>.9){const [x,z]=enBar(-4.04,v0);K.p.x=x;K.p.z=z;K.p.y=ASIENTO;K.motion.swing=s.giro?0:s.fase==='sirve'&&!s.modo?1:.35}}
   // El mareo: los ojos cada uno por su lado y el taburete que no se está quieto.
   if(s.mareo>0){const m=s.mareo;yo.D.bizca=2*m;yo.Q.bascula=.15*m*sin(X.t*2.3);yo.Q.tuerce=.23*m*sin(X.t*1.9+1);if(s.mareo<.02){yo.D.bizca=yo.Q.bascula=yo.Q.tuerce=0}}
   K.motion.seatMix=s.sit;yo.tick(dt);return s.sit>.5?'sit':'idle'},
  encuadrar(a,dt){
   if(!s)return;const v=K.camera.aspect<1;let c=s.modo?.cam?.()||s.cam,q=!!c
   if(s.fase==='elige'||!c){
    // A partir de cierta velocidad, la cámara gira contigo: tú quieta y el bar entero dando vueltas.
    const a=abs(s.w);if(s.giro&&!K.prefs.quieto&&(s.gira?a>1.7:a>3.6)){if(!s.gira){s.gira=true;M.ojoNuevo=true}const g=s.g+.10*sin(X.t*1.7),D=v?1.35:1.12,salva=exp(-((vuelta(g-2.51)/.62)**2)),o=[-4.04+sin(g)*D,ASIENTO+.72+.60*salva,v0+cos(g)*D];// por encima de la granizadora, como en una noria
     X.ojo(o,[-4.04,ASIENTO+.60,v0],{fov:v?62:50,dt,k:60});K.camera.rotateZ(.05*sin(X.t*2.6));return}
    if(s.gira){s.gira=false;M.ojoNuevo=true}
    const cl=s.fase!=='elige'?'':s.giro?'giro':s.gol>0?'gol':s.mareo>.04?'mareo':s.pizarra>0?'pizarra':'elige';if(cl!==s.cl){if(s.cl&&cl)M.ojoNuevo=true;s.cl=cl}
    if(cl==='mareo')c=v?[[-2.84,1.72,v0-.50],[-4.02,1.58,v0+.02],54,6]:[[-2.98,1.72,v0-.55],[-4.0,1.61,v0+.03],47,6];
    else if(cl==='gol')c=v?[[-2.78,1.95,.50],[-5.2,1.10,2.9],64,5]:[[-2.80,1.90,.55],[-5.4,1.12,3.0],50,5];
    else if(cl==='pizarra'){s.pizarra-=dt;c=v?[[-3.55,1.80,3.14],[-1.1,1.58,2.84],54,4]:[[-3.35,1.80,3.12],[-1.1,1.60,2.80],40,4]}else c=s.fase==='elige'?s.giro?(v?[[-6.0,1.95,v0+1.2],[-4.0,1.25,v0],58,4]:[[-5.7,1.75,v0+1.5],[-4.0,1.22,v0],46,4]):camElige(COSAS[s.i]):camElige(COSAS[5]);q=false}
   let [o,m,f,k]=c;if(q&&v){// De pie, el móvil: un paso atrás y el ángulo más abierto.
    o=[m[0]+(o[0]-m[0])*1.20,m[1]+(o[1]-m[1])*1.18,m[2]+(o[2]-m[2])*1.20];f=min(70,f*1.34)}
   X.ojo(o,m,{fov:f,dt,k:k||5});if(s.mareo>0&&!K.prefs.quieto){const m=s.mareo;K.camera.rotateZ(.085*m*sin(X.t*1.9));K.camera.position.x+=.05*m*sin(X.t*1.4);K.camera.position.y+=.035*m*sin(X.t*2.2)}},
  cerrar,tecla:e=>esc.tecla(e)}
 // La mochila, apoyada en la barra: a un taburete no se sube nadie con ella puesta.
 const dejaSaco=()=>!!(saco=yo.sueltaMochila([-4.02,v0+.62],-H+.5))
 function precio(dt){
  const si=s?.fase==='elige'&&!s.giro&&!(s.gol>0)&&!(s.pizarra>0)&&!(s.mareo>.04)&&s.t>.35;if(!ui)return;ui.izq.hidden=ui.der.hidden=!si;ui.precio.hidden=!si;if(!si)return
  const o=COSAS[s.i],e=ui.en;if(e.i!==s.i){e.i=s.i;ui.precio.firstChild.textContent=o.t;ui.precio.lastChild.textContent=o.p;ui.precio.dataset.c=s.i%4;if(!K.prefs.quieto)ui.precio.animate?.([{scale:.3,rotate:'-16deg'},{scale:1.14,rotate:'3deg',offset:.6},{scale:1,rotate:'0deg'}],{duration:260,easing:'ease-out'})}
  pantalla([o.q[0],o.q[1]+.10,o.q[2]],e);const w=ui.precio.offsetWidth||150,h=ui.precio.offsetHeight||90,x=lim(e.x,w/2+78,innerWidth-w/2-78),y=lim(e.y,h+70,innerHeight*.72);ui.precio.style.left=x.toFixed(1)+'px';ui.precio.style.top=y.toFixed(1)+'px'}
 // Se salga como se salga, no queda nada por medio.
 function cerrar(){
  if(!s)return;const q=s;s=null;if(guion.hay('servir-tiza'))X.pinta(0);guion.corta('servir');const bi=vj.bigote.visible;vj.esconder();if(bi){K.player.head.add(vj.bigote);vj.bigote.visible=true}vj.espuma.limpia();B.explica(null);B.escarcha(0);ui.precio.hidden=ui.izq.hidden=ui.der.hidden=ui.giros.hidden=true;B.humea=B.humeaPlato=B.hunde=0;B.asomada=B.sube_=false;for(const c of Object.values(vj.chorros))c.avanza(9,false);cosas.gran.tira[0]=cosas.gran.tira[1]=0;cosas.ponPalancas();vj.hueso.visible=false
  yo.limpia();esc.cerrar();K.lente();M.quitar(saco);saco=null;const c=X.gente.libera();c.calla();ramon.baja(0);ramon.baja(1);X.gente.agarra();X.gente.R.fijo=0;X.ocupa=false;X.mudo=false;X.ritmo=1;Object.assign(E,{man:false,sopla:false,izq:false,der:false,dedo:false,t:0})
  if(q.sit>.4||q.pisa||q.fase!=='va'){const [x,z]=enBar(-4.74,v0+.02);K.p.x=x;K.p.z=z;K.p.y=max(M.suelo(x,z),q.sit>.4?ASIENTO-.32:SUELO+.1);silla.w=(q.w||0)*.8+(q.sit>.4?2.6:0)}
  K.guinada=X.rumboBar(H);if(X.abierto&&X.viva)guion.lanza(X.gente.turno(),'conchi')}
 function limpia(){if(s)K.soltar();if(s)cerrar();vj.bigote.visible=false;bigoteT=0;B.cogidos=B.canastas=nBola=0;for(let i=0;i<cosas.bolas.count;i++)cosas.bolas.setMatrixAt(i,cosas.nada);cosas.bolas.instanceMatrix.needsUpdate=true}
 function tick(dt){
  vj.tick(dt);vj.boton.position.x=-3.296+.007*(B.hundeK=(B.hundeK||0)+((B.hunde-(B.hundeK||0))*(1-exp(-30*dt))));vj.humos.plancha.avanza(dt,B.humea);vj.humos.plato.avanza(dt,B.humeaPlato);if(B.humeaPlato>0)B.humeaPlato=max(0,B.humeaPlato-dt*.05)
  // El bigote aguanta un buen rato, también andando por la plaza.
  if(vj.bigote.visible&&!s&&(K.t-bigoteT>26||X.lejos>30))vj.bigote.visible=false
  precio(dt)}
 return B
}
