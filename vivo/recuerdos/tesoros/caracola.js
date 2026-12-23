// La caracola rosada: medio enterrada donde llega el agua, y con inquilino. Sale a tirones, hay que
// vaciarla, a la primera hace una pedorreta y a la segunda contesta hasta el ferri.
import * as T from 'three'
import {modelo3D} from '../../../coleccion.js'
import {HACER} from '../../bichos/especies.js'
import {sv,mz,tramo,pose,dos,crearCarga,alSaco} from '../escenas.js'
import {bulto} from '../bulto.js'
import {coast} from '../../../fisica.js'
const {sin,cos,min,max,abs,exp,hypot,PI,random}=Math,E=.46,MOJADA=['#b98d5a','#a87d4d','#c39862'],AGUA=['#dff4ee','#bfe6e2'],HACIA=-PI/2,FERRI=101,FI=.50,GIRO=-.72
const v1=new T.Vector3(),v2=new T.Vector3()
// En la caracola: dónde está el centro de la boca y dónde se sopla.
const BOCA=[0,.115,.037],SOPLA=[0,.007,.170]
export default {
 simbolo:'caracola',texto:'Sacar la caracola',icono:'caracola',r:2.1,altura:.55,
 monta(K,M,o){
  const g=o.g=new T.Group(),m=modelo3D(o.h);m.rotation.y=-PI/2;m.scale.setScalar(E);m.castShadow=m.receiveShadow=true;g.add(m);g.name='Caracola rosada';g.scale.setScalar(1)
  o.y=M.suelo(o.x,o.z)+.030;g.position.set(o.x,o.y,o.z);g.rotation.set(FI,GIRO,.10,'YXZ');K.capa.add(g)
  const q=HACER.cangrejo(),root=new T.Group();root.add(q.carne.malla);root.rotation.y=PI;g.add(root)
  o.cr={q,root,s:{t:random()*9,v:0,paso:0,lado:1,parpa:0},asoma:0,luego:2,sale:1};inquilino(o,1/60,0)
  o.bulto=bulto(K,o.x,o.z,(u,a)=>.058*(1-sv((u-.30)/.70))*(1+.20*sin(a*3+1)+.10*sin(a*7))-.050*(1-sv(u/.34)),{r:.36,N:34,A:10,tinte:HUMEDA});if(o.bulto)K.capa.add(o.bulto)},
 quita(M,o){M.quitar(o.g);M.quitar(o.cr.root);o.bulto?.quita();o.bulto=null},
 // Asoma los ojos, mira a un lado y a otro, y se mete en cuanto hay alguien.
 quieta(o,dt,d){const c=o.cr;if(d>22)return;if((c.luego-=dt)<0){c.sale=c.sale?0:1;c.luego=c.sale?3+random()*4:.6+random()*.9}
  const hay=d>3.0&&c.sale;if(!hay&&c.asoma>.6&&!c.metido&&d<3.2){c.metido=true;o.M?.sonar('pincitas',{x:o.x,z:o.z,fuerza:.6});c.tiembla=.5}if(hay&&c.asoma<.1)c.metido=false
  c.tiembla=max(0,(c.tiembla||0)-dt);o.g.rotation.z=.10+.05*sin(c.s.t*46)*sv(c.tiembla/.4)
  inquilino(o,dt,hay?1:0)},
 sitio(M,o){o.M=M;return null},
 escena(K,M,o){
  const g=o.g,cr=o.cr,carga=crearCarga(K,M,g);let S=null,z0=-.40,zc=z0
  const motas=(p,n,c,q)=>M.motas({x:p.x,y:p.y,z:p.z},{n,color:c,vel:.9,sube:1.2,cae:5.4,roza:.7,dur:.55,tam:.015,crece:1,suave:.2,ancho:.07,alfa:1,...q})
  const suelo=(n,q)=>motas({x:o.x,y:o.y+.05,z:o.z},n,MOJADA,q),boca=(v=v1)=>g.localToWorld(v.set(...BOCA))
  const lado=(x,y,z,[a,b,c],fov,k)=>({ojo:S.L(...(S.alta?[x*1.42,y*1.06,z]:[x,y,z])),mira:S.L(a,b+(S.alta?.10:0),c),fov:S.alta?fov+5:fov,k})
  const tiron=s=>{if(s.n>=3)return;s.n++;s.u=0;M.sonar('tirona',{tono:.88+.10*s.n,fuerza:.8+.12*s.n});if(s.n<3)M.sonar('jadeo',{delay:.10,fuerza:.8});suelo(12+6*s.n);K.golpe(.004*s.n)}
  // Los labios, en el mundo, y la caracola puesta en ellos.
  const labios=(v,sep=0)=>K.player.head.localToWorld(v.set(0,-.118,.262+sep)),enLabios=(rx,sep,dt,k=16)=>{labios(v1,sep);v2.set(...SOPLA).applyAxisAngle(EX,rx);const G=K.rumbo;v1.x-=v2.z*sin(G);v1.y-=v2.y;v1.z-=v2.z*cos(G);carga.lleva({en:v1,rx,k,kg:13},dt)}
  const cerca=(dy=.05,dz=-.02)=>{const c=M.enMi(g.position.x,g.position.y,g.position.z);return dos(.098,c[1]+dy,c[2]+dz,-1.75,0,0,'cuenco',.9,-.1)}
  // La caracola en la izquierda, contra la tripa; y la derecha haciendo de oreja.
  const izq=()=>pose(.115,.84,.24,-1.2,0,-.15,'cuenco',.9,-.2),oreja=k=>pose(mz(-.13,-.255,k),mz(.86,1.235,k),mz(.27,.085,k),mz(-1.3,-2.75,k),-.35*k,-.45*k,k>.4?'abierta':'cuenco',1,.25*k),mz_=(a,b,k)=>{const q={...b};for(const n in a)if(typeof a[n]==='number')q[n]=mz(a[n],b[n]??0,k);return q},enLaIzquierda=(t,dt)=>carga.lleva({de:1,x:-.055,y:.045,z:.055,rx:.45,ry:-.35,k:10},dt)
  const pasos=[
   // A tirones: cada toque, uno.
   {hasta:(t,s)=>s.n>=3&&s.u>.13,pide:'toca',tras:.45,v:24,entra(s){s.n=0;s.u=9},toca(s){if(s.u>.26&&s.t>.25)tiron(s)},
    toma:()=>lado(-1.95,.52,.42,[0,.46,-.10],46,4.5),
    hace(t,dt,s){s.u+=dt;if(s.u>(s.n?1.05:.8)&&t>.55)tiron(s)
     const j=tramo(s.u,0,.06,.17,.40),c=M.enMi(g.position.x,g.position.y,g.position.z);g.position.y=mz(g.position.y,o.y+s.n*.020+.034*j,1-exp(-24*dt));g.rotation.x=FI+.09*sin(t*33)*j-.07*s.n;g.rotation.z=.10+.11*sin(t*27)*j
     return {agacha:1.0-.18*j,inclina:.82-.34*j,nuca:-.34-.22*j,cadera:.10*sin(t*26)*j,ladea:.05*sin(t*21)*j,cara:{aprieta:.3+.7*j,ceja:-.6,saca:.7*j,hincha:.5*j},pies:[{z:.07,punta:-.2*j},{z:-.05,punta:-.2*j}],mano:dos(.105,c[1]+.10,c[2]-.05,-.85,0,0,'cuenco',.95,0)}}},
   // ¡Pop! Y ella, detrás.
   {dur:1.15,v:26,salta:.75,entra(s){M.sonar('descorcha');M.sonar('zas',{tono:1.1,delay:.04});suelo(38,{vel:1.7,sube:2.3});motas({x:o.x,y:o.y+.06,z:o.z},9,AGUA,{vel:1.2,sube:2.1,tam:.016});K.golpe(.02);if(o.bulto)o.bulto.visible=false;o.hoyo=hoyo(K,o)},
    toma:()=>lado(-2.9,.80,S.alta?-.55:-.10,[0,.86,S.alta?-.88:-.62],46,7),
    hace(t,dt,s){const u=min(1,t/.36),y=.17*4*u*(1-u);zc=mz(z0,-1.05,sv(u));s.pon(0,zc,y);if(u>=1&&s.una('cae')){M.sonar('brinco');const [x,,z]=s.L(0,0,zc);motas({x,y:o.y+.03,z},12,MOJADA,{ancho:.16});K.golpe(.012)}
     const q=max(0,t-.36),l=u<1?0:exp(-q*4.2)*cos(q*10.5),w=u<1?0:sin(q*10)*exp(-q*2.6);return {agacha:mz(.5,.05,u)+.62*max(0,l),inclina:mz(.1,-.12,u)-.14*w,ladea:.24*w,cadera:-.10*w,nuca:-.20,cara:{pasma:1-sv((t-.52)/.2),ceja:1.1,contenta:1.3*sv((t-.5)/.25),risa:.8*sv((t-.6)/.2)},
      pies:u<1?[{z:.20,y:.04,punta:-.3,x:-.05},{z:.12,y:.07,punta:-.2,x:.05}]:[{x:-.06-.03*w,z:.05},{x:.06-.03*w,z:-.04}],mano:dos(.105,mz(.30,1.27,sv(t/.20)),mz(.44,.17,sv(t/.20)),mz(-1.2,-2.85,sv(t/.2)),0,0,'cuenco',1,.25)}},
    sigue(t,dt){carga.lleva({x:.042,y:.13,z:.03,rx:.35+.2*sin(t*13)*exp(-t*3),k:26},dt)}},
   // ¿Hay alguien? Hay alguien.
   {dur:2.45,v:12,salta:1.35,toma:()=>lado(-1.30,1.20,zc+.50,[0,1.12,zc+.33],42,5.5),entra(){cr.fuera=.0},
    hace(t,dt,s){const a=tramo(t,.40,.70,1.55,1.62),su=sv((t-1.66)/.07)*(1-sv((t-2.25)/.2)),biz=tramo(t,1.12,1.2,1.60,1.66);if(t>1.02&&s.una('hola')){M.sonar('globito',{tono:1.5,fuerza:.7});M.sonar('pincitas',{delay:.12})}if(t>1.66&&s.una('uy')){M.sonar('pincitas',{tono:1.2});M.sonar('hipido')}
     cr.fuera=sv((t-1.0)/.10)*(1+.12*sin(t*20)*exp(-(t-1)*4));cr.s.alerta=mz(cr.s.alerta||0,t>1.66?1:.15,1-exp(-14*dt));cr.s.parpa=tramo(t,1.36,1.40,1.44,1.49)
     return {inclina:.13+.10*a-.24*su,nuca:.17+.09*a-.42*su,ladea:.13*tramo(t,.35,.55,.85,1.0),agacha:.05*a+.07*su,cara:{arquea:.8*tramo(t,.4,.6,.95,1.05),bizca:biz,ceja:.35+.7*su+.3*biz,pasma:.25*biz+1.1*su},vista:t<1.6?M.vista(...boca().toArray()):null,mano:dos(.098,1.00-.02*su,.31+.03*su,-1.25,0,0,'cuenco',.9,-.1)}},
    sigue(t,dt){carga.lleva({x:.042,y:.01,z:.062,rx:.60+.12*sv((t-1.66)/.07),k:20},dt)}},
   // Boca abajo, y a sacudir: arena, agua y el dueño de la casa.
   {dur:1.65,v:15,salta:1.25,toma:()=>lado(-1.85,.86,zc+1.0,[0,.70,zc+.26],46,5),
    hace(t,dt,s){const sh=tramo(t,.32,.40,1.0,1.08),j=sin(t*33)*sh,cae=t>.86,p=boca();if(t>.30&&t<1.15&&(s.ar=(s.ar||0)-dt)<0){s.ar=.028;motas(p,3,MOJADA,{vel:.16,sube:.05,cae:6.5,dur:.62,tam:.017,ancho:.05});if(random()<.4)motas(p,1,AGUA,{vel:.2,sube:.05,cae:6.5,tam:.012});if((s.so=(s.so||0)+1)%7===1)M.sonar('arenita',{tono:1.05,fuerza:.8})}
     if(cae&&s.una('va')){boca(v1);cr.p=v1.clone();cr.vy=-.3;cr.va=.42;cr.est='cae';K.capa.attach(cr.root);cr.g=HACIA+PI;cr.t=0;cr.mar=coast(o.x)+.25;M.sonar('globito',{tono:1.2})}
     return {inclina:.12+.20*sv((t-1.0)/.2),nuca:.24+.34*sv((t-.90)/.12),agacha:.06+.05*abs(j),giro:.05*j,cara:{aprieta:.5*sh*(1-cae),ceja:cae?1:-.2,pasma:cae?.8:0,saca:cae?0:.4*sh},mano:dos(.098,1.04+.030*j,.33,-1.25,0,0,'cuenco',.9,0)}},
    sigue(t,dt){carga.lleva({x:.042,y:.01,z:.07,rx:mz(.60,-1.72,sv(t/.26)),k:18,kg:20},dt)}},
   // Le canta las cuarenta y se marcha de lado, sin darle la espalda.
   {dur:2.25,v:12,salta:1.0,toma:()=>lado(-1.28,.24,zc+1.12,[.02,.58,zc+.18],50,6),entra(s){cr.est='planta';cr.t=0;M.sonar('pincitas');M.sonar('pincitas',{delay:.36,tono:1.1});M.luego(.30,()=>{if(S&&o.va)M.dice('yo','¡Uy! Perdona.',{dur:1.4})})},
    hace(t){const p=cr.root.position,k=sv((t-1.0)/.3);return {inclina:.44-.20*k,agacha:.94-.30*k,nuca:.02-.12*k,ladea:.08,vista:M.vista(p.x,p.y+.05,p.z),vuelve:.45*k,cara:{ceja:1.1,sesga:.5*(1-k),pasma:.18*(1-k),contenta:.9*k,risa:0},mano:dos(.098,.60,.25,-1.2,0,.1,'cuenco',.9,-.2)}},
    sigue(t,dt){carga.lleva({x:.042,y:.01,z:.06,rx:.35,k:12},dt)}},
   // A ver cómo suena.
   {hasta:(t,s)=>s.pp>0&&t-s.pp>1.30,pide:'toca',calla:s=>s.pp>0,tras:.5,v:14,entra(s){s.pp=0},toca(s){if(!s.pp&&s.t>.45)s.pp=s.t},
    toma:()=>lado(-1.62,1.12,zc+1.30,[0,1.06,zc+.28],42,5),
    hace(t,dt,s){if(!s.pp&&t>2.8)s.pp=t;const q=s.pp?t-s.pp:-1,b=q<0?0:tramo(q,0,.03,.52,.62),mira=q<0?0:sv((q-.66)/.16);if(q>=0&&s.una('prrr'))M.sonar('pedorreta')
     if(b>.2&&(s.es=(s.es||0)-dt)<0){s.es=.035;const p=boca(),G=K.rumbo;motas(p,3,random()<.6?MOJADA:AGUA,{vel:1.3,sube:.35,cae:5,roza:.5,dur:.6,tam:.014,ancho:.03,dir:[sin(G)*1.3,cos(G)*1.3]})}
     s.b=b;s.mr=mira;const inh=q<0?sv((t-.35)/.5):0;return {inclina:-.07*inh+.13*b+.06*mira,nuca:.02+.10*mira,giro:.02*sin(t*120)*b,ladea:-.14*mira,cara:{hincha:.75*inh+.95*b,aprieta:.9*b,ceja:.3*inh-.5*b+.55*mira,arquea:.95*mira,tuerce:.8*mira},vista:mira>.3?M.vista(...boca().toArray()):null,mano:mira>.1?dos(.105,1.03,.31,-1.7,0,0,'cuenco',1,-.1):cerca()}},
    sigue(t,dt,s){if((s.mr||0)>.1)carga.lleva({x:.042,y:0,z:.09,rx:-1.0,k:10},dt);else enLabios(-PI+.24+.03*sin(t*150)*(s.b||0),.012*sin(t*130)*(s.b||0),dt)}},
   // Todo el aire del mundo. Mantener lo coge; soltar, lo suelta.
   {hasta:(t,s)=>s.so2>0&&t-s.so2>2.25,pide:'manten',calla:s=>s.pulsado||s.so2>0,tras:.35,v:13,entra(s){s.aire=0;s.so2=0;s.cogio=false},
    toma:(t,s)=>{const b=s.so2?sv((t-s.so2)/.5):0;return {ojo:s.L(...(s.alta?[-1.75,.82,zc+2.35]:[-1.32,.74,zc+2.0])),mira:s.L(0,1.04+.05*b,zc+.22),fov:(s.alta?46:43)+7*b,k:3.6}},
    hace(t,dt,s){
     if(!s.so2){const p=s.pulsado;if(p)s.cogio=true;if(t>.25)s.aire=max(0,min(1,s.aire+dt*(p||!s.cogio&&t>2.2?1.05:-.7)));if(p&&s.una('ahh'))M.sonar('inspira');if(s.aire>=1||!p&&s.cogio&&s.aire>.42){s.so2=t;s.fz=.55+.45*s.aire;M.sonar('bocina',{fuerza:s.fz,tono:mz(1.10,1,s.aire)});K.golpe(.03);espanta(K,M,o)}}
     const q=s.so2?t-s.so2:-1,b=q<0?0:tramo(q,0,.05,1.80,2.1),a=q<0?s.aire:max(0,1-q/1.9);if(b>.1&&(s.gol=(s.gol||0)-dt)<0&&!K.prefs.quieto){s.gol=.12;K.golpe(.006*b)}s.b=b
     return {inclina:-.30*a*(q<0?1:.55)+.05*sv((q-1.2)/.8),nuca:-.10*b,agacha:-.0+.10*(1-a)*b,giro:.012*sin(t*96)*b,cara:{hincha:q<0?1.15*sv(a*1.3):.95*b*(.6+.4*a),aprieta:.8*b,cierra:b,ceja:.7*a*(1-b)+.3*b},pies:[{punta:.34*a,z:.02},{punta:.34*a,z:-.03}],mano:cerca()}},
    sigue(t,dt,s){enLabios(-PI+.10-.30*(s.b||0)+.02*sin(t*110)*(s.b||0),.006*sin(t*120)*(s.b||0),dt,20)}},
   // Contesta el espigón…
   {dur:1.72,v:11,salta:1.1,entra(){M.ferry?.acerca(o.x+FERRI)},
    toma:()=>({ojo:S.L(...(S.alta?[-1.5,1.22,zc+1.75]:[-1.28,1.20,zc+1.42])),mira:S.L(.05,1.14,zc+.10),fov:S.alta?46:41,k:4}),
    hace(t,dt,s){if(t>.42&&s.una('eco1'))M.sonar('bocina',{fuerza:.42,tono:.985,pan:.35});if(t>.62)s.coge(o.h,g.position);if(t>1.12&&s.una('eco2'))M.sonar('bocina',{fuerza:.16,tono:.975,pan:.5})
     const oye=sv((t-.10)/.24);return {ladea:.17*oye,giro:.12*oye,nuca:-.05*oye,cara:{ceja:.4+.6*sv((t-.5)/.15),arquea:.7*(1-sv((t-.48)/.1)),contenta:1.2*sv((t-.6)/.25),risa:.5*sv((t-1.12)/.15)},mano:z=>z<0?oreja(oye):izq()}},
    sigue:enLaIzquierda},
   // …y desde el horizonte, alguien más.
   {dur:1.55,v:16,salta:.9,corta:true,entra(s){s.mira=HACIA;M.ferry?.bocina()},
    toma:()=>({ojo:S.L(...(S.alta?[-2.55,1.36,zc+1.42]:[-2.05,1.30,zc+1.36])),mira:S.L(...(S.alta?[1.9,1.52,zc-1.06]:[1.9,1.36,zc-1.02])),fov:S.alta?44:34,k:3}),
    hace(t,dt,s){if(t>.16)s.mira=.44;const b=tramo(t,.10,.16,.22,.36);if(t>.12&&s.una('bote'))M.sonar('hipido',{tono:.9});return {agacha:-.0+.10*tramo(t,.30,.38,.44,.6),nuca:-.06,cara:{pasma:1,ceja:1.2},mano:z=>z<0?mz_(oreja(1),pose(-.17,mz(1.22,.98,sv((t-.14)/.18)),.20,-1.9,0,0,'abierta',1,.2),sv((t-.14)/.18)):izq(),...(b>.02?{pies:[{punta:.5*b},{punta:.5*b}]}:{})}},
    sigue:enLaIzquierda},
   {dur:1.75,v:14,salta:.8,corta:true,
    toma:t=>({ojo:S.L(...(S.alta?[1.95,1.10,zc-1.15]:[1.55,1.06,zc-1.02])),mira:S.L(0,1.12,zc),fov:(S.alta?56:46)-2*sv(t/1.6),k:3}),
    hace(t,dt,s){const a=sv(t/.22),sa=a*sin(t*10.5);if(s.una('ja')){M.sonar('risita')}return {ladea:-.06*sa,giro:.06*sa,nuca:-.10*a,agacha:.07*abs(sa),cara:{contenta:1.5,risa:1,ceja:.8},pies:[{punta:.18*max(0,sa)},{punta:.18*max(0,-sa)}],mano:z=>z<0?pose(-.37-.05*sa,mz(1.0,1.225-.03*abs(sa),a),.12,-2.9,0,-.30-.45*sa,'abierta',1,.4):izq()}},
    sigue:enLaIzquierda},
   {...alSaco(K,M,g,carga)}
  ]
  return {empieza(s){S=s},x:o.x+.40,z:o.z,bx:o.x,bz:o.z,g:HACIA,estorba:{x:o.x,z:o.z,r:.42},despeja:1.4,pasos,
   llegando(){o.f.quieta(o,S.dt||1/60,1);return {cara:{arquea:.6,ceja:.3},nuca:.12}},
   tick(dt){sale(K,M,o,cr,dt)},
   fin(){K.guinada=K.rumbo;M.quitar(cr.root);o.hoyo?.quita();o.hoyo=null}}
 }
}
const EX=new T.Vector3(1,0,0)
// La arena mojada es más oscura y más roja que la seca.
function HUMEDA(){return [.64,.49,.41]}
// El hoyo que queda, que la siguiente ola va cerrando.
function hoyo(K,o){const h=bulto(K,o.x,o.z,(u,a)=>u<.42?-.004-.0*a:.030*(1-abs((u-.62)/.38))*(1+.3*sin(a*4)),{r:.34,N:30,A:9,tinte:u=>HUMEDA(u).map(v=>v*(.66+.34*sv((u-.18)/.42)))});if(h)K.capa.add(h);return h}
// Las gaviotas que haya cerca se van.
function espanta(K,M,o){for(const b of M.fauna.vivos)if(b.tipo==='gaviota'&&hypot(b.p.x-o.x,b.p.z-o.z)<60)M.luego(.1+random()*.5,()=>{b.pide='vuela'});M.sonar('gaviota',{delay:.5,fuerza:.5,pan:-.3});M.sonar('aleteo',{delay:.35,fuerza:.6,pan:.3})}
// Dentro de la caracola: cuánto asoma (0 nada, 1 los ojos fuera).
function inquilino(o,dt,meta){const c=o.cr,s=c.s;s.t+=dt;c.asoma+=(meta-c.asoma)*(1-exp(-(meta?5:22)*dt));s.v=0;s.mira=sin(s.t*.9)*.9;s.parpa=(s.t%3.3)<.12?1:0;s.entierra=.0;pon(c,c.asoma);c.q.pose(s)}
const pon=(c,k)=>{c.root.position.set(.004,BOCA[1]-.066,mz(.105,.012,k));c.root.rotation.set(-.35,PI,0,'YXZ')}
// El cangrejo fuera de casa: cae dando la voltereta, se planta con las pinzas en alto y se va de lado al agua.
function sale(K,M,o,c,dt){
 const s=c.s,r=c.root;s.t+=dt;c.t=(c.t||0)+dt
 if(!c.est){pon(c,o.va&&c.fuera?1.05*c.fuera:0);s.v=0;s.mira=0;c.q.pose(s);return}
 if(c.est==='cae'){c.vy-=6.6*dt;c.p.y+=c.vy*dt;c.p.x+=sin(HACIA)*c.va*dt;c.p.z+=cos(HACIA)*c.va*dt;const y=M.suelo(c.p.x,c.p.z)+.002;s.alerta=.7;s.v=.6;s.paso+=dt*5;if(c.p.y<=y){c.p.y=y;if(c.vy<-1.2){c.vy*=-.26;c.va*=.3;if(!c.bote){c.bote=true;M.sonar('palma',{tono:1.6,fuerza:.6});M.motas({x:c.p.x,y:y+.02,z:c.p.z},{n:9,color:MOJADA,vel:.6,sube:.8,cae:5,dur:.4,tam:.016,suave:.2,alfa:1})}}else{c.vy=0;c.va=0}}
  r.position.copy(c.p);r.rotation.set(-min(1,c.t/.44)*2*PI,c.g,0,'YXZ')}
 else if(c.est==='planta'){const h=c.t<.9?abs(sin(c.t*11))*.028*(1-c.t/.9):0;c.p.y=M.suelo(c.p.x,c.p.z)+.002;s.v=0;s.alerta=1;s.pinza=1;r.position.set(c.p.x,c.p.y+h,c.p.z);r.rotation.set(0,c.g+.10*sin(c.t*13)*(c.t<.9),0,'YXZ');if(c.t>1.02){c.est='corre';c.t=0;M.sonar('patita',{tono:1.7,fuerza:.5})}}
 else if(c.est==='corre'){// el mar queda a su derecha
  const v=1.75*min(1,c.t/.16);s.lado=-1;s.v=1;s.alerta=.8;s.paso+=min(7*dt,v*dt/.055)*1.0;c.p.z+=v*dt;c.p.x+=.18*dt*sin(c.t*5);c.p.y=max(-.10,M.suelo(c.p.x,c.p.z))+.002;r.position.copy(c.p);r.position.y+=abs(sin(c.t*24))*.008;r.rotation.set(0,c.g,.06*sin(c.t*24),'YXZ');if((c.pa=(c.pa||0)-dt)<0){c.pa=.10;M.sonar('patita',{x:c.p.x,z:c.p.z,tono:1.8,fuerza:.45})}
  if(c.p.z>c.mar){M.sonar('gotita',{x:c.p.x,z:c.p.z});M.motas({x:c.p.x,y:c.p.y+.04,z:c.p.z},{n:10,color:AGUA,vel:.6,sube:1.1,cae:5,dur:.45,tam:.016,suave:.2,alfa:.95});c.est='fuera';r.visible=false}}
 if(c.est!=='fuera')c.q.pose(s)
}
