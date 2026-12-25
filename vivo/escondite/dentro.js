// Escondida: la tripa hace cosquillas, los pasos se acercan y hay que aguantar la risa.
// Mantener tapa la boca (el aire se acaba), asomarse deja ver y te delata, y correr es jugársela.
import * as T from 'three'
import {sin,cos,PI,min,max,abs,exp,atan2,hypot,lim,sv,mez,vuelta,hacia,random,elige,pulso,viste} from './comun.js'
// La cara de quien aguanta: mofletes, ojos que se cierran y cejas arriba. `q.calla` la mano en la boca, `q.risa` lo que empuja.
export const caraDe=q=>{const e=q.risa*q.calla,r=q.rie;return {hincha:.95*sv(q.risa*1.5)*(1-r),contenta:.30+.6*q.risa,ceja:.35+.45*q.risa-.35*e+.3*q.cerca,cierra:.80*sv((e-.35)*2.2)+.75*r+(q.calla>.5&&q.cerca>.75?.12:0),aprieta:.55*e,pasma:.55*q.cerca*(1-q.risa)*(1-r),risa:r,tuerce:.25*sin(q.t*17)*q.risa}}
// Las dos manos en la boca, esté como esté la cabeza: `q.labio` da los labios en los ejes del cuerpo. `otra`, lo que hacen las manos sin taparla.
export const manoBoca=(q,otra=null)=>k=>{const w=q.calla;if(w<.01)return otra?.(k)||null;const r=.004*sin(q.t*31)*q.risa,l=q.labio(k*(k<0?.018:.034)+r,k<0?.012:-.010,k<0?.030:.012),o=w<.98&&otra?.(k)||null,m=(a,b)=>o?mez(a??b,b,w):b;return {k:o?mez(o.k,1,w):w,x:m(o?.x,l.x),y:m(o?.y,l.y),z:m(o?.z,l.z),rx:m(o?.rx,-2.1),ry:o?(1-w)*(o.ry||0):0,rz:m(o?.rz||0,k*-1.35),forma:'abierta',fuera:m(o?.fuera,.9),alza:-.6,frente:.1}}
let mosca=null
function crearMosca(M){if(mosca)return mosca;const m=M.prop('Mosca pesada',({sumar,bola})=>{bola('#1f242b',0,0,0,.0075,.0065,.0105);bola('#2f3a44',0,.002,.011,.0055);for(const s of [-1,1]){bola('#7a2f2a',s*.0035,.004,.0145,.0030);const a=new T.SphereGeometry(1,7,5).scale(.0055,.0012,.0125);a.rotateY(s*.55);sumar(a,'#dfeaf0',s*.0075,.0072,-.006);for(let i=0;i<3;i++)bola('#1f242b',s*.0075,-.0055,-.005+.006*i,.0022,.0010,.0010)}},M.lustre,false);m.visible=false;M.K.scene.add(m);return mosca=m}
export const preparaMosca=crearMosca
export function crearDentro(M,capa,S,{id,quien,companera=null,al,t:cosas}){
 const {K}=M,r=S.rincones[id],Y=r.yo,D=capa.dados,mo=crearMosca(M),suelo=Y.suelo??M.suelo(Y.x,Y.z)
 const s={t:0,f:'entra',risa:0,aire:1,calla:0,asoma:0,rie:0,ahogo:0,late:0,cam:-1,mosca:0,otra:9+5*random(),tripa:24+10*random(),aguantado:0,x0:K.p.x,z0:K.p.z,g0:K.rumbo,vio:false,quiereAsomar:false}
 const q={calla:0,risa:0,rie:0,asoma:0,cerca:0,t:0,entra:0,mate:0,pies:0},T0=Y.tarda||.85
 const lab=new T.Vector3();q.labio=(x,y,z)=>{const H=K.player.head,U=H.parent,C=U.parent;return lab.set(x,y-.106,z+.238).applyQuaternion(H.quaternion).add(H.position).applyQuaternion(U.quaternion).add(U.position).applyQuaternion(C.quaternion).add(C.position)}
 const corre=como=>{if(s.f==='sale'||typeof como!=='string'&&(s.f!=='dentro'||s.t<.5||quien.est==='cuenta'||quien.est==='grita'))return;s.f='sale';viste(M,null);al.corre(s,typeof como==='string'?como:null)}
 const revienta=()=>{s.risa=.16;s.rie=1.25;s.calla=0;M.sonar('esc:revienta',{fuerza:1.2});capa.ruido('¡PFFF… ja, ja!',{pan:0,alto:.32,cerca:1,color:'#ffd84a',dura:1.5});if(!M.quieto)M.golpe(.02);quien.oye(.95,true);al.ruido?.()}
 const boquea=()=>{s.aire=.02;s.ahogo=1.15;M.sonar('esc:boquea',{fuerza:1.3});capa.ruido('¡aaah!',{pan:0,alto:.36,cerca:.7,dura:1.1});quien.oye(.55);s.risa=max(s.risa-.25,0)}
 const sola={p:K.p}
 // Con `vecino`, el juego quita de en medio a quien pasee entre la cámara y ella, de lado a lado.
 return {s,q,get calla(){return s.calla>.5},get vecino(){return quien.d<2.6?quien.b:sola},escena:capa.esc,cine:true,roza:12,despeja:.35,con:b=>b===quien.b||b.i===companera?.i,get asomada(){return s.asoma>.45},corre,
  // Te ha visto: un instante cara a cara, y a correr los dos.
  pillada(){if(s.f==='sale'||s.f==='pillada')return;s.f='pillada';s.t=0;const P=Y.pillada;if(P?.en){const [x,z,g,y]=P.en;M.plantar(quien.i,x,z,{rumbo:g??atan2(Y.x-x,Y.z-z),fijo:true,y})}P?.abre?.(M,cosas,quien);capa.dentro(false);capa.tapa('');capa.esc.pista(null);capa.grita('¡TE HE VISTO!',true);M.sonar('esc:susto',{tono:1.2,delay:.12});if(!M.quieto)M.golpe(.04)},
  abrir(){capa.abrir({tecla:t=>{if(/^(KeyE|Enter|ArrowDown|KeyS)/.test(t))corre()}});capa.dentro(true,corre);M.ojoNuevo=true;Y.abre?.(cosas,1)},
  // Con ella delante ya no vale irse: lo que toca es correr.
  tecla:t=>capa.esc.tecla(t),salir(){if(s.f==='pillada')corre('pillada');else K.soltar()},
  avanzar(dt){
   const p=K.p,k=capa.esc.teclas,t=s.t+=dt;q.t=t
   if(s.f==='entra'){
    // Entra andando en su rincón, con la postura cogiéndose por el camino.
    const u=sv(t/T0),A=Y.desde||[s.x0,s.z0];q.entra=u;const [x,y,z]=Y.trayecto?Y.trayecto(u):[mez(A[0],Y.x,u),suelo+(Y.alto||0)*sv((u-.45)*2),mez(A[1],Y.z,u)];const v=hypot(x-p.x,z-p.z)/max(1e-3,dt);p.set(x,y,z);if(u<1&&v<6)K.anda(min(v,2.4),dt);K.rumbo+=vuelta((Y.giro?Y.giro(u):Y.g)-K.rumbo)*(1-exp(-(Y.giro?11:7)*dt))
    if(t>T0+.15){s.f='dentro';s.t=0;q.entra=1;M.sonar('esc:roza');Y.abre?.(cosas,0)}}
   else{p.set(Y.x,suelo+(Y.alto||0),Y.z);K.rumbo=Y.g}
   if(s.f==='pillada'){q.rie=hacia(q.rie,0,6,dt);q.calla=hacia(q.calla,0,14,dt);q.risa=hacia(q.risa,0,5,dt);const e=Y.cuerpo(q),P=Y.pillada;e.cara={pasma:1,ceja:.8};if(P?.yo)Object.assign(e,P.yo(t));viste(M,e);mo.visible=false;if(P?.vive)P.vive(M,cosas,t,dt,quien);else Y.vive?.(cosas,q,quien,dt);if(P?.pose)M.pose(quien.i,P.pose(t));if(t>(P?.dura||1.05))corre('pillada');return Y.accion?.(q)||'idle'}
   const listo=s.f==='dentro',quiere=listo&&s.ahogo<=0&&(k.Space||capa.esc.raton.abajo||D.calla),mira=listo&&!quiere&&(k.KeyW||k.ArrowUp||D.asoma)
   s.ahogo=max(0,s.ahogo-dt);s.rie=max(0,s.rie-dt);s.otra-=dt;s.tripa-=dt
   // La mosca se posa en la nariz cuando menos toca, y quien comparte rincón hace muecas.
   if(listo&&!Y.sinMosca&&s.otra<0&&s.mosca<=0&&quien.est!=='cuenta'&&quien.cerca<.75){s.mosca=3.4;s.otra=17+10*random();M.sonar('esc:mosca',{fuerza:1.8})}
   if(s.mosca>0){const a=s.mosca;s.mosca-=dt;if(a>1.9&&s.mosca<=1.9){M.sonar('esc:posa');capa.ruido('…',{pan:0,alto:.42,cerca:.3,dura:.7})}if(a>.5&&s.mosca<=.5)M.sonar('esc:mosca',{fuerza:1.6,tono:1.1})}
   const posa=s.mosca>.5&&s.mosca<1.9?1:0
   if(listo&&s.tripa<0&&quien.est!=='cuenta'&&quien.d>3.2&&quien.d<10){s.tripa=30+20*random();M.sonar('esc:tripa',{fuerza:1.5});capa.ruido('grrruuuuic',{pan:0,alto:.66,cerca:.6,dura:1.3});quien.oye(.34)}
   if(companera&&listo){q.mate=.5+.5*sin(t*1.3);if((s.mueca=(s.mueca??5)-dt)<0){s.mueca=7+6*random();s.guasa=1.5;M.sonar('risita',{x:p.x,z:p.z,tono:1.3,fuerza:.8});M.dice(companera.i,elige(['ji, ji, ji…','¡Que me pisas!','Me hago pis…','¡Shhh!']),{dur:1.1})}s.guasa=max(0,(s.guasa||0)-dt)}
   const c=lim(quien.cosquilla+.50*posa+(s.guasa>0?.42:0));s.cos=c
   if(quiere){s.calla=hacia(s.calla,1,16,dt);if(!s.tapo){s.tapo=true;M.sonar('esc:tapa')}s.risa=max(0,s.risa-dt*(1.05-.45*c));s.aire-=dt*(.185+.075*c);if(c>.4)s.aguantado+=dt;if(s.risa>.25&&(s.mm=(s.mm||0)-dt)<0){s.mm=.85+.4*random();M.sonar('esc:aguanta',{fuerza:.5+.6*c})}}
   else{s.calla=hacia(s.calla,0,11,dt);if(s.tapo){s.tapo=false;if(s.aire<.75)M.sonar('esc:uf',{fuerza:.7})}s.risa=lim(s.risa+dt*(c*.60-(c<.12?.55:.02)));s.aire=min(1,s.aire+dt*.62)}
   if(listo&&s.risa>=1)revienta();if(s.aire<=0)boquea()
   const as=s.asoma;s.asoma=hacia(s.asoma,mira?1:0,mira?11:16,dt);if(mira&&as<.05){M.sonar('esc:roza',{tono:1.3,fuerza:.6});s.vio=true}
   Object.assign(q,{calla:s.calla,risa:s.risa,rie:sv(s.rie/.35),asoma:s.asoma,cerca:quien.cerca});q.pies=hacia(q.pies,quiere?1:0,12,dt)
   // El corazón: más deprisa y más fuerte cuanto más cerca.
   if((s.late-=dt)<0){const u=quien.est==='cuenta'?.15:quien.cerca;s.late=mez(1.05,.42,u);M.sonar('esc:latido',{fuerza:mez(.25,1.5,u*u),tono:mez(.95,1.12,u)});s.bum=1}s.bum=max(0,(s.bum||0)-dt*4)
   capa.peligro(quien.est==='cuenta'?.12:.18+.55*quien.cerca+.10*s.bum*quien.cerca);capa.apuro(.75*sv((s.risa-.62)*2.6)+(s.aire<.25&&quiere?.5:0));capa.aire(s.aire)
   const libre=quien.est!=='cuenta'&&quien.est!=='grita',ventaja=al.ventaja();capa.boton.corre.classList.toggle('ahora',libre&&ventaja>.05);capa.boton.calla.classList.toggle('toca',!quiere&&s.risa>.35);capa.boton.asoma.classList.toggle('toca',!s.vio&&t>3&&!!libre)
   capa.boton.calla.classList.toggle('dada',!!quiere);capa.boton.asoma.classList.toggle('dada',!!mira);capa.boton.corre.hidden=!libre
   const e=Y.cuerpo(q);e.cara={...caraDe(q),...(e.cara||{})};
   // La barbilla baja a buscar las manos.
   e.nuca=(e.nuca||0)+.28*q.calla*(Y.baja??1);e.inclina=(e.inclina||0)+(q.risa*(.020*sin(t*27))+q.rie*.05*sin(t*21));if(posa&&!s.calla)e.cara.bizca=1;
   // Los ojos se le van hacia donde suenan los pasos, aunque no se vea nada.
   const mk=sv((quien.cerca-.12)/.3)*(1-posa);if(mk>.02&&!e.vista){const Q=quien.b,[vx,vy]=M.vista(Q.p.x,Q.p.y+Q.eyes,Q.p.z);s.vx=hacia(s.vx||0,vx*mk,7,dt);s.vy=hacia(s.vy||0,vy*mk*.6,7,dt);e.vista=[s.vx,s.vy]}viste(M,e);Y.vive?.(cosas,q,quien,dt)
   // La mosca da vueltas y aterriza justo entre los ojos.
   mo.visible=s.mosca>0&&s.asoma<.4;if(mo.visible){const H=K.player.head,u=posa?1:0;s.mu=hacia(s.mu||0,u,9,dt);const a=t*5.2,v=s.v3||=new T.Vector3();v.set(mez(.17*sin(a),.004,s.mu),mez(.06+.07*sin(a*1.7),.012,s.mu),mez(.30+.05*cos(a*1.3),.205,s.mu));H.updateWorldMatrix(true,false);H.localToWorld(v);mo.position.copy(v);mo.rotation.set(-.9*s.mu,K.rumbo+PI+(1-s.mu)*a,0);mo.scale.setScalar(1.5+.15*sin(K.t*90)*(1-s.mu))}
   return Y.accion?.(q)||'idle'},
  encuadrar(qq,dt){
   const alto=K.camera.aspect<1;if(s.f==='pillada'||s.f==='sale'&&s.cam===200){const b=quien.b,h=b.p.y+b.eyes,g=atan2(b.p.x-Y.x,b.p.z-Y.z),d=min(1.5,max(.55,hypot(b.p.x-Y.x,b.p.z-Y.z)-.5)),cara=M.cabezaDe(quien.i).localToWorld((s.v4||=new T.Vector3()).set(0,.12,.10)),P=Y.pillada?.camara?.(alto,s.t,b,cara);if(s.cam!==200){s.cam=200;M.ojoNuevo=true;capa.tapa('')}if(Y.pillada?.ojos)K.player.root.visible=false
    if(P){M.camara(P.ojo,P.mira,{fov:P.fov,dt,k:P.k||10});if(P.vuelco)K.camera.rotateZ(P.vuelco);return}const u=sv(s.t/.5);M.camara([b.p.x-sin(g+.22)*(d+.25*u),h+.02,b.p.z-cos(g+.22)*(d+.25*u)],[b.p.x,h-.05,b.p.z],{fov:(alto?58:46)-6*u,dt,k:10});return}
   const ve=s.asoma>.45&&s.f==='dentro',c=ve?Y.asoma(alto,q,quien,cosas):s.f==='entra'&&Y.entra?Y.entra(alto):Y.camara(alto,q,quien,s),n=(ve?100:0)+(s.f==='entra'&&Y.entra?7:c.n||(quien.est==='inspecciona'&&Y.corta?1:0));if(n!==s.cam){s.cam=n;M.ojoNuevo=true;capa.tapa(ve?c.tapa||'':'')}
   if(ve)K.player.root.visible=false;else if(Y.cabeza&&s.f==='dentro')K.player.head.scale.setScalar(Y.cabeza)
   const v=M.quieto?0:.006*sin(s.t*1.7),B=(M.quieto?0:.010)*s.bum*quien.cerca;M.camara([c.ojo[0],c.ojo[1]+v,c.ojo[2]],[c.mira[0],c.mira[1]+v*.5,c.mira[2]],{fov:c.fov-B*60,dt,k:c.k||9})
   if(c.vuelco){K.camera.rotateZ(c.vuelco)}
   K.guinada=atan2(c.mira[0]-c.ojo[0],c.mira[2]-c.ojo[2])},
  // Si se deja, se sale del rincón por donde se entró, con sitio detrás para la cámara de siempre.
  cerrar(){mo.visible=false;capa.cerrar();s.cam=-1;viste(M,null);K.lente();Y.abre?.(cosas,2);if(s.f==='sale')return;const e=Y.en||r.busca,g=(r.busca.g||0)+PI;K.p.set(e.x,M.suelo(e.x,e.z),e.z);K.rumbo=g;K.guinada=M.despejado(e.x,e.z,g,2.5);al.deja(s)}
 }
}
