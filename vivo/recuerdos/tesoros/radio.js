// La radio de bolsillo: olvidada encima de un cajón, medio pillando una rumba. Hay que buscarle la
// emisora moviendo la aguja, y cuando por fin entra limpia ya no hay quien se esté quieta.
import * as T from 'three'
import {modelo3D,DIAL} from '../../../coleccion.js'
import {add} from '../../../fisica.js'
import {RUMBA} from '../../sonidos.js'
import {crearDial} from '../dial.js'
import {sv,mz,tramo,pose,dos,crearCarga,alSaco} from '../escenas.js'
const {sin,cos,min,max,abs,exp,PI}=Math,E=.42,ALTO=.245,MIA=DIAL[3][0]
const crema=new T.Color('#f7e7bb'),v1=new T.Vector3()
export default {
 simbolo:'radio',texto:'Sintonizar la radio',icono:'radio',r:1.7,altura:.62,
 // El cajón es del camping: está siempre, con radio o sin ella.
 sitio(M,o){const {K}=o,y=o.y=M.suelo(o.x,o.z),c=M.prop('Cajón de naranjas boca abajo',({caja,bola})=>{const A='#c99a62',B='#b98750',C='#d8ad76'
   for(let i=0;i<4;i++)caja([A,C,B,A][i],0,ALTO-.007,-.108+i*.072,.42,.013,.064)
   for(const s of [-1,1]){for(const [h,q] of [[.052,B],[.128,A],[.196,C]])caja(q,0,h,s*.140,.42,.062,.011);for(const t of [-1,1])caja('#a77743',t*.196,.118,s*.122,.024,.232,.026);for(const [h,q] of [[.060,A],[.170,B]])caja(q,s*.207,h,0,.011,.070,.262)}
   caja('#fbf4df',.03,.160,.1475,.150,.082,.0022);bola('#f08a24',.03,.163,.1485,.026,.026,.0022);bola('#3f8f4d',.043,.190,.1488,.013,.006,.0018);caja('#2f78b8',.03,.128,.1488,.120,.008,.0016)})
  c.position.set(o.x,y,o.z);K.capa.add(c);add(o.x,o.z,.44,.31,0,.34);return {x:o.x,z:o.z}},
 monta(K,M,o){
  const g=o.g=new T.Group(),m=new T.Group(),caja=modelo3D(o.h,{suelta:true});g.name='Radio de bolsillo';m.scale.setScalar(E);caja.castShadow=caja.receiveShadow=true;m.add(caja);g.add(m);o.m=m
  // La luz del dial se enciende según lo limpia que entre la emisora.
  o.luz=new T.Mesh(new T.PlaneGeometry(.536,.092),new T.MeshStandardMaterial({color:crema,roughness:.6,emissive:'#ff9d2e',emissiveIntensity:0}));o.luz.position.set(0,.052,.1246);m.add(o.luz)
  o.aguja=M.prop('Aguja',({caja})=>caja('#e23c2c',0,0,0,.011,.094,.008),M.mate,false);o.aguja.position.set(0,.052,.134);m.add(o.aguja)
  o.cono=M.prop('Cono',({bola,aro})=>{bola('#3b3440',0,0,0,.071,.071,.012);bola('#5a5162',0,0,.008,.030,.030,.010)},M.mate,false);o.cono.position.set(-.112,-.149,.130);m.add(o.cono)
  o.ruleta=M.prop('Ruleta',({tubo})=>{tubo('#efe3c8',.060,[0,-.011,0],[0,.011,0],22);for(let i=0;i<14;i++){const a=i/14*2*PI;tubo('#b9a98c',.0045,[.060*sin(a),-.011,.060*cos(a)],[.060*sin(a),.011,.060*cos(a)],4)}});o.ruleta.position.set(.322,-.010,0);m.add(o.ruleta)
  o.antena=new T.Group();o.antena.position.set(.248,.150,-.060);o.antena.add(M.prop('Antena',({tubo,bola})=>{tubo('#c9d0d4',.0085,[0,0,0],[0,.16,0],8);tubo('#dde2e4',.0062,[0,.16,0],[0,.30,0],8);tubo('#eef1f2',.0042,[0,.30,0],[0,.43,0],8);bola('#2a2533',0,.435,0,.013,.013,.013)},M.lustre));m.add(o.antena)
  K.capa.add(g);o.p=MIA-.05;o.lat=0;o.vl=0;o.dial=crearDial(M);o.posa=()=>{g.position.set(o.x,o.y+ALTO+(.2025+.066)*E,o.z-.01);g.rotation.set(0,0,0)};o.posa();mueve(o,1/60)},
 quita(M,o){o.dial?.calla();M.quitar(o.g)},
 // De lejos se oye que hay algo, pero no se pilla bien.
 quieta(o,dt,d){const M=o.M;o.p=MIA-.030+.045*sin(M.t*.55)*sin(M.t*.23)+.012*sin(M.t*2.3)
  if(d<18){const q=M.oido({x:o.x,y:o.y+.3,z:o.z});o.dial.tick(dt,o.p,{vol:q.vol*sv((18-d)/5)*.95,pan:q.pan,agudos:2300});o.oia=true}else if(o.oia){o.oia=false;o.dial.calla()}
  if(d<30){mueve(o,dt);const b=o.bum*.010;o.g.position.y=o.y+ALTO+(.2025+.066)*E+b;o.g.rotation.z=.02*sin(M.t*9)*o.dial.claro}},
 escena(K,M,o){
  const g=o.g,D=o.dial,carga=crearCarga(K,M,g);let S=null,suya=false,mia=0,quieto=0,p0=null,gol=-9,giro=null,bis=0,zc=-.43,xc=0
  const enCajon=()=>{o.posa();g.position.y+=o.bum*.008}
  // Qué cara se le pone con cada cosa que pilla.
  function escucha(t,c,id){const G=sin(PI*D.golpe);if(!id||c<.25)return {cara:{aprieta:1.1*(1-c),ceja:-1.1,sesga:.9,tuerce:.9},ladea:.10*sin(t*2.1),nuca:-.02}
   if(id==='futbol'){const u=t-gol,k=tramo(u,.05,.18,1.7,2.0);return {cara:{pasma:1.2*(1-k),bosteza:(.30+.16*sin(t*7))*(1-k),ceja:1.5,risa:k,contenta:1.4*k},ladea:-.06,nuca:-.16*k,cadera:.05*sin(t*17)*k,gol:k}}
   if(id==='sardana')return {cara:{cierra:1,contenta:.9,arquea:.7,tararea:.8},ladea:.13*sin(t*2.6),nuca:-.10,sube:1}
   if(id==='parte')return {cara:{bosteza:tramo(t%4,.7,1.4,2.2,2.8),cierra:.55,ceja:-.6},ladea:.16,nuca:.10}
   return {cara:{contenta:1.35,ceja:1,risa:.35*c,arquea:.3},ladea:.09*G,nuca:-.06,cadera:.07*G*c,giro:.05*G*c}}
  const baila=(t,dt,s)=>{// Cuatro tiempos: abre, junta, abre, junta. La cadera va a su aire.
   const b=D.golpe+.06,q=((b%4)+4)%4,G=sin(PI*b/2),B=abs(sin(PI*b)),u=giro===null?-1:(t-giro)/.80,v=u>=0&&u<1?1:0;if(u>=1)giro=null
   s.mira=(E0.g)+(v?2*PI*sv(u):0);const d=q<1||q>=3?1:-1,al=q%1
   xc=mz(xc,.62+.085*G,1-exp(-9*dt));zc=mz(zc,-.40,1-exp(-5*dt));s.pon(xc,zc,v?.055*sin(PI*min(1,u*1.15)):0)
   const pie=n=>{const mio=(n?1:-1)===d,k=mio?sin(PI*min(1,al*1.25)):0;return {x:(n?1:-1)*.035*(q%2<1?1:.2),y:.065*k,z:.02*k,punta:.35*k}}
   return {agacha:.10+.10*(1-B),cadera:.13*G+.03*sin(PI*b*2),lado:0,giro:.10*sin(PI*b/2+.6),ladea:-.10*G,nuca:-.06-.05*B,inclina:.02,pies:v?undefined:[pie(0),pie(1)],
    cara:{contenta:1.3,risa:.55+.35*B,ceja:.5*B,cierra:q>2.2&&q<3.4&&!v?1:0,pasma:v*.4},
    mano:z=>z<0?pose(-.30-.10*v,.80+.03*B+.10*v,.13-.05*v,-.30,0,-.25-.5*v,'barra',1,.05):pose(mz(.27,.38,v)+.03*G,mz(1.02,1.10,v)+.075*B,.19,-2.55,0,-.30-.25*G,B>.5?'pinza':'abierta',1,.25)}}
  const cuelga=(dt,s)=>{const b=D.golpe,v=giro===null?0:1;carga.lleva({de:0,x:-.03-.06*v,y:-.198+.03*v,z:.012,rz:.12*sin(PI*b/2+1.1)-.75*v,rx:.10*sin(PI*b),k:22},dt)}
  const E0={empieza(s){S=s},x:o.x,z:o.z-.43,bx:o.x,bz:o.z,g:0,estorba:{x:o.x,z:o.z,r:.46},despeja:1.5,pasos:[
   // A ver qué dice.
   {dur:.80,v:11,toma:()=>({ojo:S.L(...(S.alta?[.06,.66,1.34]:[.16,.50,.90])),mira:S.L(S.alta?-.02:0,S.alta?.69:.60,-.12),fov:S.alta?61:54,k:4.5}),
    hace(t){const k=sv(t/.35);return {agacha:.95*k,inclina:.52*k,ladea:.20*k,nuca:-.10*k,cara:{ceja:.7,arquea:.8*k,sesga:.4},vista:M.vista(o.x,o.y+.40,o.z),mano:dos(.150,mz(.7,.375,k),mz(.3,.41,k),-1.15,0,0,'cuenco',.8,-.1)}}},
   // De una emisora a otra, hasta que entre la buena.
   {hasta:()=>mia>.42,pide:'desliza',con:{tecla:'← →'},tras:.5,calla:()=>quieto<0||bis>.7,v:12,entra(){D.calla();quieto=0;o.p=.47},
    hace(t,dt,s){const r=s.raton,k=s.teclas,izq=k.ArrowLeft||k.KeyA||k.KeyQ,der=k.ArrowRight||k.KeyD;let v=0
     if(r.abajo){if(p0===null)p0=o.p-r.x*(s.alta?.62:.80);v=p0+r.x*(s.alta?.62:.80)-o.p;quieto=0}else{p0=null;if(izq||der){v=(der?1:-1)*.30*dt;quieto=0}else quieto+=dt}
     // Cada emisora tira un poco de la aguja, y si nadie la toca acaba yendo sola a la buena.
     if(!r.abajo&&!izq&&!der){for(const [p] of DIAL)if(abs(p-o.p)<.055)v+=(p-o.p)*(1-exp(-5*dt));if(quieto>7&&abs(MIA-o.p)>.01)v+=Math.sign(MIA-o.p)*.13*dt*2}
     const a=o.p;o.p=min(.985,max(.015,o.p+v));o.vl+=(o.p-a)*26;bis+=abs(o.p-a);o.gira=(o.gira||0)+(o.p-a)*22
     const id=D.en?.id,c=D.claro;mia=id==='rumba'&&c>.80?mia+dt:0
     if(id==='futbol'&&D.n%3===1&&c>.45&&s.golN!==D.desde){s.golN=D.desde;gol=t;M.gentio.jalea(o,12,{gesto:['viva'],dur:1.7,dice:'¡Gooool!'})}
     const q=escucha(t,c,id),mov=sin(o.gira*2)*.012
     return {...q,agacha:.95-.10*(q.gol||0),inclina:.52-.16*(q.gol||0),ladea:.10+(q.ladea||0)*(s.alta?.55:1),cadera:(q.cadera||0)*(s.alta?.6:1),vista:c>.5&&id!=='sardana'?null:M.vista(o.x+.05,o.y+.42,o.z+.05),
      mano:z=>z>0?pose(.172,.385+mov,.405+mov,-1.35,0,.15,'pinza',.9,-.1):q.gol>.1?pose(-.30,1.02+.05*sin(t*18),.22,-2.9,0,.2,'barra',1,.5):q.sube?pose(-.33,.98+.03*sin(t*5.2),.22,-2.9,0,.15,'abierta',1,.4):pose(-.115,.475,.40,-1.45,0,-.2,'cuenco',.9,-.1)}},
    sigue(){enCajon()}},
   // Esa.
   {dur:.95,v:15,salta:.7,entra(s){o.p=MIA;s.solo=true;M.sonar('sintoniza');K.golpe(.006)},hace(t){const G=sin(PI*D.golpe),k=sv(t/.12);return {agacha:.95-.12*abs(G),inclina:.44,nuca:-.12*k,cadera:.10*G,giro:.08*G,ladea:.10*G,cara:{pasma:1.3*(1-sv((t-.25)/.2)),bosteza:.5*(1-sv((t-.22)/.15)),ceja:1.6,contenta:1.5*sv((t-.2)/.2),risa:.8*sv((t-.35)/.2)},mano:z=>z>0?pose(.172,.385,.405,-1.35,0,.15,'pinza',.9,-.1):pose(-.115,.475,.40,-1.45,0,-.2,'cuenco',.9,-.1)}},sigue(){enCajon()}},
   // Arriba, por el asa.
   {dur:.62,v:17,salta:9,entra(s){s.coge(o.h,g.position)},toma:()=>({ojo:S.L(...(S.alta?[.62,1.02,2.95]:[-.12,.92,2.35])),mira:S.L(.50,.74,-.35),fov:S.alta?40:43,k:4}),
    hace(t,dt,s){const k=sv((t-.14)/.38),a=sv(t/.13);xc=mz(0,.62,k);zc=mz(-.43,-.40,k);s.pon(xc,zc,.05*sin(PI*k));if(a>=1){if(!suya){suya=true;M.sonar('patita',{tono:1.3})}}
     return {agacha:.95*(1-k),inclina:.52*(1-k),cara:{contenta:1.4,risa:.7},mano:z=>z<0?pose(mz(-.02,-.30,k),mz(.52,.80,k),mz(.40,.13,k),mz(-1.2,-.3,k),0,-.25*k,'barra',1,0):pose(.27,mz(.6,1.02,k),.19,-2.4*k,0,-.3,'abierta',1,.2)}},
    sigue(t,dt,s){suya?cuelga(dt,s):enCajon()}},
   // Y a bailar: cada toque, una vuelta.
   {hasta:t=>t>3.4&&D.falta<.15&&giro===null,pide:'toca',tras:.8,calla:s=>s.vueltas>0,v:19,entra(s){s.vueltas=0;M.corro(o,13,'viva',2.4)},toca(s){if(giro===null){giro=s.t;s.vueltas++;M.sonar('racha',{fuerza:.7,tono:1.3});M.sonar('palmasCorro',{fuerza:.5});M.gentio.jalea(o,12,{gesto:['aplaude','viva'],dur:1.4})}},
    toma:t=>({ojo:S.L(...(S.alta?[.62+.35*sin(t*.5),1.0,2.9]:[.02+.55*sin(t*.5),.88,2.25])),mira:S.L(.60,.74,-.35),fov:S.alta?40:43,k:4}),hace:baila,sigue(t,dt,s){cuelga(dt,s)}},
   // El remate: tres pisotones y arriba.
   {dur:2.35,v:24,salta:1.4,entra(s){s.mira=0;s.t0=max(0,D.falta);s.solo=false;s.fin=true;M.sonar('rumbaFinB',{delay:s.t0,aparta:4})},
    hace(t,dt,s){const Q=RUMBA.tiempo*.5,u=t-s.t0,n=Math.floor(u/Q),f=u/Q-n,G=n<4&&u>0?exp(-f*4):0,k=sv((u-4*Q)/.09),m=exp(-max(0,u-4*Q)*5)*k;if(n>=0&&n<4&&s.una('p'+n))K.golpe(.006);if(k>0&&s.una('ole')){K.golpe(.022);M.gentio.jalea(o,13,{gesto:['viva','aplaude'],dur:1.9,dice:'¡Olé!'});M.motas({x:K.p.x,y:K.p.y+.02,z:K.p.z},{n:10,color:['#cbb27c','#d9c391'],vel:.9,sube:.35,cae:2.2,dur:.55,tam:.03,alfa:.5})}
     s.pon(xc,zc,0);return {agacha:.16*G+.10*m,inclina:-.16*k,nuca:-.10*G-.26*k,cadera:.12*(n%2?1:-1)*G+.16*k,giro:-.24*k,cara:{ceja:.9*k-.3*G,contenta:1.3,cierra:k>.5?1:0,risa:.25,aprieta:.4*G},pies:[{y:n%2&&n<4?.07*(1-f):0},{y:n%2||n<0||n>3?0:.07*(1-f),z:.09*k,x:.05*k,punta:.5*k}],mano:z=>z<0?pose(mz(-.30,-.34,k),mz(.80,.74,k),mz(.13,-.02,k),-.3,0,-.3-.3*k,'barra',1,0):pose(mz(.22,.24,k),mz(.92,1.31,k),mz(.24,.08,k),mz(-1.9,-3.1,k),0,mz(0,.45,k),k>.5?'abierta':'pinza',1,mz(.1,.7,k))}},
    sigue(t,dt,s){const k=sv((t-s.t0-4*RUMBA.tiempo*.5)/.12);carga.lleva({de:0,x:-.03-.05*k,y:-.198+.02*k,z:-.02*k,rz:-.5*k*exp(-max(0,t-1.4)*2)+.05*sin(t*5),k:22},dt)}},
   {...alSaco(K,M,g,carga,{al(s){s.dentro=M.suena('radioParte',{agudos:480,vol:.85})}}),salta:9},
   // Que se ha quedado encendida.
   {dur:1.25,v:18,salta:9,hace(t,dt,s){const k=sv(t/.16)*(1-sv((t-1.0)/.2)),z0=tramo(t,.52,.62,.66,.80);if(t>.60&&s.una('off')){s.dentro?.corta();M.sonar('patita');M.sonar('sintoniza',{delay:.03});K.golpe(.006)}return {giro:-.30*k,vuelve:-.75*k*(t<.85?1:0),nuca:.10*k,ladea:-.10*k,cara:{ceja:1.0*k,arquea:.8*k*(t<.6?1:0),contenta:t>.62?1.2:0,aprieta:.6*z0},mano:z=>z<0?pose(-.20,mz(.92,.84,z0),mz(-.02,-.15,z0),mz(-.4,.6,z0),0,.2,'abierta',1,.2):null}}}
  ],
  llegando:()=>({cara:{ceja:.8,arquea:.6},nuca:.12}),
  tick(dt,s){if(s.fin){o.luz.material.emissiveIntensity*=exp(-6*dt);return}const q=s.solo?{vol:1,agudos:suya?16000:6500,solo:true}:s.t&&S.E&&s.T<.9?{vol:.75,agudos:2600}:{vol:.95,agudos:3600};D.tick(dt,o.p,q)},
  sigue(dt){mueve(o,dt)},
  fin(s,entera){D.calla();s.dentro?.corta();giro=null}}
  return E0}
}
// La aguja, la ruleta, la luz del dial, el cono que empuja con cada golpe y la antena que cimbrea.
function mueve(o,dt){const D=o.dial,c=D?.claro||0,b=D?.golpe||0,r=D?.en?.id==='rumba'?exp(-((b%1+1)%1)*4.5):.5+.5*sin(o.M.t*31);o.bum=c*r
 o.aguja.position.x=-.234+.468*o.p;o.ruleta.rotation.y=o.gira||0;o.luz.material.emissiveIntensity=.06+.62*c*(.86+.14*r);o.cono.scale.z=1+1.3*o.bum;o.cono.position.z=.130+.008*o.bum
 o.vl+=(-190*o.lat-4.5*o.vl+(c*r-.3*c)*3)*min(dt,1/30);o.lat+=o.vl*min(dt,1/30);o.antena.rotation.set(-.16,0,-.52+max(-.5,min(.5,o.lat)))}
