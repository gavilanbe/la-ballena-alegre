// La siesta: un salto a la tela, a balancearse empujando a tiempo y, si te dejas ir, se cierran los ojos.
// Dormir dura lo que dura: una piña, una mariposa en la nariz o el perro de siempre se encargan de despertarte.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {pina as piezaPina} from '../../crasas.js'
import {HACER} from '../bichos/especies.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,sign}=Math
const suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v)),tramo=(t,a,b,c,d)=>suave((t-a)/(b-a))*(1-suave((t-c)/(d-c)))
const CADERA=.20,ECHADA=-1.24
let escena=null,parpados=null
// `que`: con qué se despierta ('pina', 'mariposa' o 'perro'); si no se dice, lo que toque.
export function crearSiesta(K,M,h,{al,que}={}){
 const esc=escena||=crearEscena(K,{clase:'jSiesta',salir:()=>K.soltar()}),ojos=parpados||=(()=>{const e=document.createElement('div');e.className='parpados';e.innerHTML='<i></i><i></i>';esc.el.prepend(e);return e})()
 const lx=cos(h.g),lz=-sin(h.g),ax=sin(h.g),az=cos(h.g),lado=(K.p.x-h.x)*lx+(K.p.z-h.z)*lz>=0?1:-1,x0=K.p.x,z0=K.p.z,yo0=K.p.y
 const s={fase:'va',t:0,T:0,V:0,S:0,e:0,ocio:0,cierra:0,pov:0,x:lado*.66,y:0,cam:null,n:0,alto:false,brazo:0,susto:0,rie:0},cara={ceja:0,contenta:0,aprieta:0,pasma:0,cierra:0,risa:0,bosteza:0,bizca:0},v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),m1=new T.Matrix4(),q1=new T.Quaternion(),q2=new T.Quaternion()
 let bicho=null,pina=null,can=null,saco=null
 const pasa=f=>{s.fase=f;s.t=0},pon=(o,dt,k=8)=>{for(const n in cara)cara[n]=M.hacia(cara[n],o[n]||0,k,dt)}
 // De la tela (a un lado, alto, a lo largo) al mundo, con su balanceo.
 const tela3=(o,x,y,z)=>{const f=h.fi,D=h.tejida.eje()-y,X=x*cos(f)+D*sin(f);return o.set(h.x+lx*X+ax*z,h.y+h.tejida.eje()-D*cos(f)+x*sin(f),h.z+lz*X+az*z)}
 const mundo=(x,z)=>[h.x+lx*x+ax*z,h.z+lz*x+az*z],suena=(id,o={})=>M.sonar(id,{x:h.x,z:h.z,...o}),cabeza=out=>K.player.head.getWorldPosition(out)
 // Empujar con el pie: cuanto más cerca del final del vaivén, más sube.
 function empuja(){
  s.ocio=0;if(s.fase==='sueno'){if(s.t>1.4)despierta();return}if(s.fase!=='mece')return
  const a=hypot(h.fi,h.vf/2.57),justo=a<.06?1:exp(-((h.vf/2.57/a)**2)*2.2),d=abs(h.vf)>.05?sign(h.vf):h.fi?-sign(h.fi):lado;h.vf+=d*(.30+.62*justo)*(a<.60?1:.12);s.pie=1;suena('pinaSuelo',{fuerza:.5,tono:.9+.3*justo});s.n++
  if(justo>.7){M.golpe(.008);M.motas({x:mundo(lado*.45,.45)[0],y:h.y+.06,z:mundo(lado*.45,.45)[1]},{n:6,color:['#b98a55','#d9c39a'],vel:.7,sube:.7,cae:2.6,roza:1.4,dur:.6,tam:.032,crece:1,alfa:.9,forma:'aguja'})}
 }
 // Agujas de pino que se sueltan arriba con cada sacudida.
 const llueve=n=>M.motas({x:h.x,y:h.y+3.1,z:h.z},{n,color:['#b98a55','#8d6a3c','#d9b36c','#7f8f4a'],vel:.55,ancho:1.1,sube:-.1,cae:.55,roza:1.1,dur:3.4,tam:.044,crece:1,alfa:.95,forma:'aguja'})
 const yo={s,escena:esc,despeja:1,
  abrir(){saco=M.mochila();if(saco)saco.visible=false;esc.abrir({pulsa:empuja,tecla:t=>{if(/^(Space|Enter|KeyE)$/.test(t))empuja()}});M.desdeAqui();ojos.style.setProperty('--c',0);h.sg=0},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt,o={agacha:0,inclina:0,nuca:0,cara,sinMochila:!!saco?.visible,sinCabeza:s.pov>0};s.T+=dt;s.pie=max(0,(s.pie||0)-dt*2.6);s.susto=M.hacia(s.susto,0,2.2,dt)
   const D=max(.6,h.tejida.eje()-.5),tela=h.tejida.tela(CADERA)-.055*min(1,h.peso)-h.hoyo
   if(s.fase==='va'){// De lado, junto a la tela, y a coger impulso.
    if(saco&&!saco.visible&&t>.16){// La mochila, al pie del pino.
     const m=saco,[mx,mz]=mundo(lado*.42,-h.d/2+.24),my=M.suelo(mx,mz)+.015,g0=K.rumbo,X0=p.x-sin(g0)*.12,Z0=p.z-cos(g0)*.12,Y0=p.y+.50,g1=h.g+lado*.5;m.visible=true;m.position.set(X0,Y0,Z0);m.rotation.set(0,g0,0)
     M.anima(.52,u=>{const q=sin(PI*u);m.position.set(mez(X0,mx,u),mez(Y0,my,u*u)+.34*q,mez(Z0,mz,u));m.rotation.set(-.5*q-.13*u,g0+M.vuelta(g1-g0)*u,.5*q*lado);m.scale.set(1,1,1)},()=>{suena('saco',{fuerza:.8});M.motas({x:mx,y:my+.03,z:mz},{n:8,color:['#b98a55','#d9c39a'],vel:.8,sube:.6,cae:2.4,roza:1.6,dur:.55,tam:.032,crece:1,alfa:.9,forma:'aguja'});M.anima(.26,u=>{const w=1-.16*sin(PI*u)*(1-u*.5);m.scale.set(2-w,w,2-w)})});M.sonar('zas',{fuerza:.35,tono:1.2})}
    const u=suave(t/.42),[X,Z]=mundo(lado*.66,CADERA);p.x=mez(x0,X,u);p.z=mez(z0,Z,u);if(t<.42&&hypot(X-x0,Z-z0)>.12)K.anda(1.6,dt);const g=h.g;K.rumbo+=M.vuelta(g-K.rumbo)*(1-exp(-13*dt));p.y=M.suelo(p.x,p.z)
    const c=tramo(t,.38,.56,.60,.68);o.agacha=.62*c;o.inclina=.30*c;o.mano=q=>({k:c,x:q*.24,y:.62,z:-.26,rx:.5,forma:'reposo',fuera:1});pon({ceja:.8,contenta:1,aprieta:.4*c},dt);if(t>.62){pasa('salta');K.rumbo=h.g;M.sonar('zas',{fuerza:.6,tono:.8});M.sonar('risita',{fuerza:.7})}}
   else if(s.fase==='salta'||s.fase==='baja'){
    const T0=s.fase==='salta'?.56:.62,u=min(1,t/T0),v=s.fase==='salta'?u:1-u,q=suave(v),alto=(s.fase==='salta'?.56:.34)*4*u*(1-u);s.x=mez(lado*.70,h.tejida.eje()*sin(h.fi)*.62,q);s.V=ECHADA*suave((v-.12)/.80);s.S=alto+mez(0,tela+.10-.50,q);const [X,Z]=mundo(s.x,CADERA);p.x=X;p.z=Z;p.y=h.y
    const a=sin(PI*u);Object.assign(o,{vuelco:s.V,eje:.50,sube:s.S,inclina:.34*q+.5*a,nuca:.15*q,pies:[{z:.26*a+.27*q,y:.20*a+.05*q},{z:.32*a+.27*q,y:.24*a+.05*q}],mano:w=>({k:max(a,.2),x:w*(.30+.12*a),y:.78+.34*a,z:.10,rx:-2.2,rz:w*.7,forma:'abierta',fuera:1})})
    pon(s.fase==='salta'?{ceja:1,contenta:1.4,risa:1,pasma:.4*a}:{contenta:1.2,ceja:.3},dt,16)
    if(s.fase==='baja'&&saco?.visible&&!s.coge&&u>.30){s.coge=true;const m=saco,a=m.position.clone(),g0=m.rotation.y;M.anima(.42,u=>{const g=K.rumbo;m.position.set(mez(a.x,K.p.x-sin(g)*.12,u),mez(a.y,K.p.y+.50,u)+.42*sin(PI*u),mez(a.z,K.p.z-cos(g)*.12,u));m.rotation.set(-.13*(1-u),g0+M.vuelta(g-g0)*u,-.4*sin(PI*u)*lado)},()=>{M.quitar(m);if(saco===m)saco=null;M.sonar('saco',{fuerza:.5,tono:1.3})})}
    if(u>=1&&(s.fase!=='baja'||!s.coge||!saco)){
     if(s.fase==='baja'){s.fin=true;h.mia=false;p.y=M.suelo(p.x,p.z);M.luego(0,()=>{if(K.activo?.motor===yo)K.soltar()});suena('pinaSuelo',{fuerza:.7});M.gesto('yo','estira');M.luego(.5,()=>M.dice('yo',M.elige(['¡Qué bien se duerme aquí!','Cinco minutitos más…','¡Hala, a seguir!']),{dur:2}));return 'idle'}
     pasa('mece');h.vp+=6.5;h.vf+=-lado*1.35;suena('lona');suena('soga',{fuerza:1.2});M.golpe(.05);llueve(20)}}
   else{
    // Echada: el cuerpo va con la tela.
    h.mia=true;const f=h.fi,a=hypot(f,h.vf/2.57),ya=h.tejida.eje();s.ocio+=dt;s.x=ya*sin(f);const [X,Z]=mundo(s.x,CADERA);p.x=X;p.z=Z;p.y=h.y+ya*(1-cos(f));K.rumbo=h.g;s.V=M.hacia(s.V,ECHADA+(s.fase==='despierta'?.42*s.susto:0),9,dt);s.S=tela+.105-.50
    s.alta=M.hacia(s.alta||0,lim((a-.26)/.26,0,1),4,dt);s.brazo=M.hacia(s.brazo,s.fase==='mece'&&s.ocio<2.6?1:0,3,dt);const r=.5+.5*sin(s.T*1.5),dormida=s.fase==='sueno'||s.fase==='cae',w=s.susto
    // Los empujones, con el pie que cuelga por fuera.
    s.duer=M.hacia(s.duer||0,dormida?1:0,1.6,dt);const cu=s.fase==='mece'?1:.0,pe=sin(PI*min(1,s.pie)),d=lado;s.cu=M.hacia(s.cu||0,cu,5,dt);h.pata=d*s.cu*(1-w)
    Object.assign(o,{vuelco:s.V,eje:.50,sube:s.S,bascula:f,inclina:mez(.27,.17,s.duer)+.012*r+.42*w+.06*s.alta,nuca:mez(.15,-.05,s.duer)+.10*s.alta+.2*w,vuelve:.34*d*s.duer,tuerce:.10*d*s.duer,
     pies:[-1,1].map(q=>q===d?{x:q*.20*s.cu*(1-w),y:mez(.05,-.02,s.cu)+.30*w,z:mez(.27,.10-.16*pe,s.cu)+.24*w,punta:-.4*pe}:{y:.05+.26*w+.05*s.alta,z:.28+.20*w,punta:.12*sin(s.T*1.9)}),
     mano:q=>w>.05?{k:1,x:q*(.30+.10*w),y:.80+.30*w,z:.14+.10*w,rx:-2.1,rz:q*.6,forma:'abierta',fuera:1}:s.alta>.1&&!dormida?{k:1,x:q*mez(.13,.42,s.alta),y:mez(.96,1.12,s.alta),z:mez(-.12,.02,s.alta),rx:-2.5,rz:q*.7*s.alta,forma:'abierta',fuera:1}
      :s.abraza>.05?{k:1,x:q*mez(.05,can.R+.045,s.abraza),y:mez(.70,.73,s.abraza)+.012*sin(s.T*10+q),z:mez(.165,.29,s.abraza),rx:-1.45,rz:q*-.25,forma:'cuenco',fuera:.95,alza:-.2}
      :s.boca>.02&&q<0?{k:s.boca,x:-.03,y:1.02,z:.27,rx:-2.6,rz:.5,forma:'reposo',fuera:.9}:q<0?{k:.95,x:-.045,y:.70+.006*r,z:.165,rx:-1.35,rz:1.1,forma:'reposo',fuera:.9,alza:-.3}:{k:.95,x:.05,y:.66+.006*r,z:.165,rx:-1.35,rz:-1.1,forma:'reposo',fuera:.9,alza:-.3}})
    if(s.fase==='mece'){
     pon(s.alta>.3?{risa:1,contenta:1.6,ceja:.5,cierra:.0}:{contenta:.9+.3*r,cierra:.20*lim((s.ocio-1.5)/2,0,1)},dt)
     if(s.alta>.75&&!s.alto){s.alto=true;M.dice('yo',M.elige(['¡Yujuuu!','¡Hasta las copas!']),{dur:1.3});M.sonar('risita');llueve(12)}
     if(a>.30&&h.vf*(s.vb||0)<0)suena('soga',{fuerza:min(1.2,a*2),tono:.92+.14*random()});s.vb=h.vf
     esc.ensenaSi(s.n>2?null:'toca',dt,1.1);if(s.ocio>(s.n?3.6:6.2)&&a<.42){pasa('cae');esc.pista(null)}}
    else if(s.fase==='cae'){// Un bostezo, y los párpados que pesan.
     const b=tramo(t,.2,.7,1.35,1.8);s.boca=tramo(t,.45,.85,1.35,1.8);pon({bosteza:b,cierra:t<1.6?mez(.30,.95,b):t<2.0?.62:t<2.25?1:t<2.7?.50:mez(.50,1,suave((t-2.7)/.35)),contenta:.6,ceja:.5*b-.1},dt,9);h.roza=.55
     if(t>.3&&!s.bo){s.bo=true;M.sonar('bostezo')}if(t>3.1&&s.ocio>2)pasa('sueno');if(s.ocio<.1){delete h.roza;s.bo=false;s.boca=0;pasa('mece')}}
    else if(s.fase==='sueno'){
     // Desde dentro: las copas, el sol, y cada parpadeo más largo que el anterior.
     s.pov=1;s.boca=0;const k=t<.7?.30*(1-suave(t/.7)):t<1.6?.12:t<2.1?mez(.12,.95,suave((t-1.6)/.4)):t<2.8?mez(.95,.35,suave((t-2.1)/.5)):t<3.5?.35:t<4.1?mez(.35,1,suave((t-3.5)/.5)):t<4.7?mez(1,.62,suave((t-4.1)/.4)):t<5.1?.62:mez(.62,1,suave((t-5.1)/.6));s.cierra=k;pon({cierra:1,contenta:.5},dt)
     if((s.ag=(s.ag||0)-dt)<0){s.ag=1.1;llueve(4)}if(t>5.6&&(s.ro=(s.ro||0)-dt)<0){s.ro=2.4;M.sonar('ronquido',{tono:1.15,fuerza:.8})}
     if(t>8.6)despierta()}
    else if(s.fase==='despierta')despertar(t,dt,p)
   }
   M.cuerpo(o);ojos.style.setProperty('--c',s.cierra.toFixed(3));return 'idle'},
  encuadrar(q,dt){
   const alt=K.camera.aspect<1
   if(s.pov){// Tumbada boca arriba: se ve lo que ve.
    const f=h.fi,g=.16*sin(s.T*.42),C=cabeza(v1),e=mez(.44,1.24,suave((s.t-.3)/2.6)),c=cos(e),q=sin(f)*.5+g;M.camara([C.x,C.y+.17,C.z],[C.x+ax*c*4+lx*q,C.y+.17+sin(e)*4,C.z+az*c*4+lz*q],{fov:alt?76:64,dt,k:30});K.camera.rotateZ(-f*.5);return}
   if(s.cam==null)s.cam=M.despejado(h.x,h.z,h.g+PI+lado*.92,3)
   const ec=s.fase==='despierta',cara1=s.fr=M.hacia(s.fr||0,ec&&s.que!=='pina'&&s.t<s.sale?1:0,20,s.t<.05?1:dt*.2),l=M.vuelta(s.cam-h.g),va=s.va=M.hacia(s.va??1,s.fase==='va'||s.fase==='salta'||s.fase==='baja'||ec&&s.t>s.sale?1:0,s.fase==='baja'?7:3,dt);const az0=mez((ec?-.18:.02)-(alt?.12:0),.02,va);M.encuadre({x:h.x+ax*az0+lx*h.fi*.4,z:h.z+az*az0+lz*h.fi*.4,y:(alt?.66:.62)+.30*va+(s.que==='mariposa'?.16*cara1:0),giro:s.cam+.10*sin(s.T*.22)-(.10*(s.alta||0)-.42*cara1)*sign(l),alto:s.fase==='baja'?.22:mez(.52,.40,s.alta||0)+.10*cara1,dist:(alt?3.0:2.45)*(s.fase==='cae'?mez(1,alt?.92:.80,suave(s.t/2.4)):ec?mez(.88,s.que==='mariposa'?.64:.84,cara1)+.50*va:1+.12*(s.alta||0)+.50*va),fov:alt?46:42,dt,k:3.4})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();h.mia=false;h.pata=0;delete h.roza;ojos.style.setProperty('--c',0);M.quitar(bicho?.root);M.quitar(pina);M.quitar(saco);bicho=pina=saco=null;if(can){if(can.d.e==='palo')M.perros.pasa(can.d,'pide');can.d.G.calma()}
   if(!s.fin||s.fase!=='baja'){const [X,Z]=mundo(lado*.72,CADERA);K.p.x=X;K.p.z=Z}K.p.y=M.suelo(K.p.x,K.p.z)}
 }
 return yo
 // Alguien o algo pone fin a la siesta.
 function despierta(){
  if(s.fase!=='sueno')return;pasa('despierta');s.pov=0;s.cierra=0;M.ojoNuevo=true;h.vf*=.3;al?.()
  const d=M.perros.amigo(34);s.que=que&&(que!=='perro'||d)?que:d&&random()<.7?'perro':random()<.55?'pina':'mariposa';s.sale={perro:3.1,pina:2.4,mariposa:3.6}[s.que]
  if(s.que==='perro'){// Viene lanzado desde el otro lado.
   const {G}=d;can={d,lado:-lado,l:G.r.L*.5+G.r.cuello*.75+G.r.c*.9+G.r.hl+.085};d.e='palo';d.t=0;const [X,Z]=mundo(-lado*.92,.05),[X1,Z1]=mundo(-lado*3.0,.35);G.calma();G.pon(X1,Z1,atan2(X-X1,Z-Z1),'pie');G.anda(X,Z,{v:3.9,ruta:[]})}
  else if(s.que==='pina'){pina=new T.Mesh(piezaPina(true),K.scene.userData.arboleda.crasa);pina.name='Piña de la siesta';pina.castShadow=true;pina.position.set(0,-99,0);K.scene.add(pina);s.pv=0;s.py=3.6;s.pf=0}
  else{bicho=HACER.mariposa();bicho.root=bicho.carne.malla;bicho.root.name='Mariposa de la siesta';bicho.root.scale.setScalar(1.35);bicho.fase=0;K.scene.add(bicho.root)}}
 function despertar(t,dt,p){
  const C=cabeza(v1)
  if(s.que==='pina'){
   // Cae de lo alto, ¡poc!, en toda la barriga; rebota y se va rodando.
   const [bx,bz]=mundo(h.tejida.eje()*sin(h.fi),-.02),by=p.y+h.tejida.tela(CADERA)+.30;pon(s.pf?{pasma:s.susto,ceja:1,contenta:.4+(t>1.6?1:0),risa:t>1.7?.8:0}:{cierra:1,contenta:.5},dt,18)
   if(!s.pf){s.pv-=9.8*dt;s.py+=s.pv*dt;pina.position.set(bx,max(by,h.y+s.py),bz);pina.rotation.set(t*5,t*3,0);if(h.y+s.py<=by){s.pf=1;s.pv=2.9;s.py=by-h.y;s.susto=1;h.vp+=5;h.vf+=lado*.5;M.sonar('chutito',{tono:.8});M.sonar('lona',{fuerza:.6});M.golpe(.05);M.dice('yo','¡Ay!',{dur:.9});llueve(8)}}
   else{s.pv-=9.8*dt;s.py+=s.pv*dt;s.px=(s.px||0)+dt*1.25;const y=max(.05,s.py);if(s.py<=.05&&s.pv<0){s.py=.05;s.pv*=-.3;if(abs(s.pv)>.4)suena('pinaSuelo',{fuerza:.6})}const [X,Z]=mundo(h.tejida.eje()*sin(h.fi)+lado*min(1.15,s.px*(1.4-.2*s.px)),.05);pina.position.set(X,h.y+y,Z);pina.rotation.z-=dt*7*(s.py>.06?1:.15)}
   if(t>2.9)pasa('baja')}
  else if(s.que==='perro'){
   // Carrerilla, salto y a la barriga: la hamaca se hunde, y a lametones hasta que te levantas.
   const {d,lado:l}=can,{G}=d,{C:A,r}=G,F=K.player.head.localToWorld(v2.set(0,-.10,.26)),zf=(F.x-h.x)*ax+(F.z-h.z)*az,kg=r.h/.22
   if(!can.u&&t>.60){can.u=1;can.t=t;can.p=G.p.clone();G.para();G.vel=0;suena('zarpas',{tono:r.voz})}
   if(can.u===2&&t>3.05){can.u=3;can.t=t;can.p=G.p.clone();suena('zarpas',{tono:r.voz})}
   if(can.u){
    const sale=can.u===3,u=can.u===2?1:suave((t-can.t)/.42)*.45+lim((t-can.t)/.42,0,1)*.55,zd=sale?.25:zf+can.l,yd=h.tejida.tela(zd)-h.hoyo+mez(.20,.27,suave((.12-zd)/.34))+(sale?0:.008*abs(sin(t*11)));if(sale){const [X,Z]=mundo(l*1.15,.45);v3.set(X,M.suelo(X,Z),Z)}else tela3(v3,0,yd,zd)
    G.p.x=mez(can.p.x,v3.x,u);G.p.z=mez(can.p.z,v3.z,u);const y=mez(can.p.y,v3.y,u)+(can.u===2?0:(sale?.10:.20)*sin(PI*u));G.piso=()=>y;G.rodar=can.u===2?-h.fi:0;const g=sale?atan2(v3.x-can.p.x,v3.z-can.p.z):h.g+PI;G.g+=M.vuelta(g-G.g)*(1-exp(-(can.u===2?14:9)*dt));G.incMas=can.u===2?-.16:-.5*cos(PI*u)
    if(can.u===1&&u>=1){can.u=2;h.vp+=3.4+3.2*kg;h.vf-=l*.55*kg;s.susto=.62;suena('lona');suena('soga',{fuerza:1.2});M.golpe(.03+.02*kg);llueve(12);M.dice('yo','¡Uf!',{dur:.7})}
    if(sale&&u>=1&&!can.fin){can.fin=true;G.piso=null;G.incMas=0;G.p.y=v3.y;d.G.g=g}}
   G.ojo=()=>F;A.menea=1;A.cola=.95;A.ritmo=16;A.orejas=can.u===1?-.7:.2
   const n=(t-1.28)/.36,lame=can.u===2&&n>=0&&n<4.4;if(lame&&(n|0)!==s.lam){s.lam=n|0;suena('lametea',{fuerza:1.3,tono:mez(1,r.voz,.6)});h.vf+=l*(s.lam%2?-.10:.10);if(!s.lam)M.sonar('risita')}
   A.lengua=lame?1:.3;A.boca=lame?.5:.3;A.avanza=lame?.05*sin(PI*(n%1)):0;A.ladea=lame?.28*sin(t*8.7):0;A.parpa=lame?.5:0
   s.abraza=M.hacia(s.abraza||0,can.u===2&&t>1.5?1:0,7,dt);can.R=r.R
   pon(t<1.02?{cierra:t<.62?1:.2,contenta:.6,ceja:t<.62?0:.8}:lame?{risa:1,contenta:1.6,cierra:1,aprieta:.25}:{risa:.7,contenta:1.4,ceja:.5},dt,15);if(t>.12&&!s.gu){s.gu=true;M.perros.ladra(d,{tono:r.voz*1.1})}if(t>1.9&&!s.di){s.di=true;M.dice('yo','¡Ja, ja! ¡Vale, vale!',{dur:1.3})}if(t>3.55)pasa('baja')}
  else{
   // Baja revoloteando hasta la nariz. Se la mira bizca… y achís.
   const u=suave(t/1.5),na=K.player.head.localToWorld(v2.set(0,-.052,.292)),b=bicho,ido=t>2.75;if(!ido){const q=1-u;b.root.position.set(na.x+lx*q*1.1*cos(t*4)+ax*q*.5,na.y+q*(.9+.18*sin(t*11)),na.z+lz*q*1.1*cos(t*4)+az*q*.5)}else{b.root.position.x+=dt*(1.4*lx*lado);b.root.position.z+=dt*(1.4*lz*lado);b.root.position.y+=dt*1.6}
   // Posada en la punta de la nariz, cara a cara.
   K.player.head.getWorldQuaternion(q1);q2.setFromRotationMatrix(m1.makeBasis(v3.set(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0)));q2.premultiply(q1);q1.setFromAxisAngle(v3.set(0,1,0),h.g+PI+(ido?lado*1.4:.3*sin(t)));b.root.quaternion.copy(q1).slerp(q2,ido?max(0,1-(t-2.75)*5):suave((t-1.15)/.35));{const w=ido||u<.98?1:0;b.w=M.hacia(b.w??1,w,12,dt);b.fase+=dt*26*b.w;b.pose({t:s.T,vuela:b.w,fase:b.fase})}
   pon(t<1.5?{cierra:mez(1,.0,suave((t-1.0)/.4)),contenta:.5}:t<2.35?{pasma:.35,ceja:.9,contenta:.8,bizca:1}:t<2.75?{aprieta:1,cierra:1,ceja:1}:t<3.05?{cierra:1,aprieta:.6,pasma:.8}:{contenta:1.3,risa:.6},dt,16)
   if(t>2.72&&!s.ac){s.ac=true;s.susto=.9;h.vf+=lado*.8;h.vp+=3;M.sonar('estornudo');M.golpe(.04);M.dice('yo','¡¡Achís!!',{dur:1});llueve(8)}if(t>4.1)pasa('baja')}
  if(s.fase==='baja'){s.x=h.tejida.eje()*sin(h.fi);h.mia=false;M.sonar('zas',{fuerza:.4,tono:.9})}}
}
