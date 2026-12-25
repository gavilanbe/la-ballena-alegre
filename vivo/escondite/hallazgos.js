// Cada escondite se descubre a su manera: una mano, un gesto y un susto distintos.
// Todos se juegan con una sola tecla o un dedo: tocar o mantener. Si dentro no hay nadie, también pasa algo.
import * as T from 'three'
import {sin,cos,PI,min,max,abs,exp,atan2,hypot,lim,sv,mez,vuelta,hacia,random,pulso,elige,viste,desmonta,testa,centra,toma} from './comun.js'
const VALE=/^(Space|KeyE|Enter|ArrowDown|KeyS)/
// `roza`: en estos planos se está cerca a propósito, y nadie se deshace a puntitos porque la cámara dé un respingo.
export function crearMomento(M,capa,hace,{b,al,deja}){
 const {K}=M,s={t:0,f:'llega',tf:0,abajo:false,hecho:false},pasa=f=>{s.f=f;s.tf=0},g=hace(s,pasa)
 const pulsa=()=>{if(s.abajo)return;s.abajo=true;g.pulsa?.()},suelta=()=>{if(!s.abajo)return;s.abajo=false;g.suelta?.()}
 return {s,escena:capa.esc,cine:true,roza:12,despeja:.55,vecino:b,con:q=>q===b,
  abrir(){capa.abrir({pulsa,suelta,tecla:t=>{if(VALE.test(t))pulsa()},levanta:t=>{if(VALE.test(t))suelta()}});M.desdeAqui();s.x0=K.p.x;s.z0=K.p.z;g.abre?.()},
  tecla:t=>capa.esc.tecla(t),
  avanzar(dt){s.t+=dt;s.tf+=dt;if(g.paso(dt)){s.hecho=true;K.guinada=M.despejado(K.p.x,K.p.z,K.rumbo,2.5);K.soltar();al(s)}return 'idle'},
  encuadrar(q,dt){const c=()=>g.camara(dt,K.camera.aspect<1);if(s.toma)c();else{s.toma=1;if(g.corta){M.ojoNuevo=true;c()}else toma(M,c)}},
  cerrar(){capa.cerrar();viste(M,null);K.lente();g.cierra?.(s.hecho);if(!s.hecho){K.guinada=M.despejado(K.p.x,K.p.z,K.rumbo,2.5);deja(s)}}}
}
// Arrimarse a donde se hace: en un suspiro y andando de verdad.
export const arrima=(M,s,c,dt)=>{const {K}=M,p=K.p,d=hypot(s.x0-c.x,s.z0-c.z),T0=max(.22,d/2.6),u=sv(s.t/T0);p.x=mez(s.x0,c.x,u);p.z=mez(s.z0,c.z,u);if(s.t<T0&&d>.08)K.anda(d/T0,dt);K.rumbo+=vuelta(c.g-K.rumbo)*(1-exp(-12*dt));return s.t>T0+.10}
export const en=(x,z,g,lado,fondo)=>[x+cos(g)*lado+sin(g)*fondo,z-sin(g)*lado+cos(g)*fondo]
// Mientras se arrima, la cámara va por detrás de un hombro: el que tenga sitio.
export const hombro=(M,s,g,c,l,f)=>{const p=M.K.p;s.hom||=[[l,f],[-l,f],[.55*l,.7*f],[-.55*l,.7*f]].find(([a,b])=>[p,c].every(o=>{const [x,z]=en(o.x,o.z,g,a,b);return M.seVe(x,z,1.35,.2,{x:o.x,y:p.y,z:o.z})}))||[0,-.85];return en(p.x,p.z,g,...s.hom)}
export const toque=(M,o,i=0)=>M.sonar('esc:ojo',{tono:1+.06*i,...o})

// ── La rendija: el ojo salta de hueco en hueco hasta que otro ojo contesta ──
export function rendija(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),q=r.huecos,n=q.length,kid=2;let k=random()<.5?0:n-1,sentido=k?-1:1,x=q[k][0],z=q[k][1],asoma=0,atras=0,visto=0
 const sigue=()=>{if(s.f!=='mira'||s.tf<.16)return;k+=sentido;if(k<0||k>=n){sentido*=-1;k+=2*sentido}visto++;M.sonar('esc:roza',{tono:1.2,fuerza:.7});pasa('mira');capa.esc.pista(null)}
 const g=r.busca.g,y=1.0
 return {pulsa:sigue,abre(){if(o){o.actua=true;M.pose(o.i,o.p1={agacha:.55,inclina:.1,cara:{contenta:.5}})}},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt)){M.ojoNuevo=true;pasa('mira')}}
   const u=1-exp(-13*dt);x+=(q[k][0]-x)*u;z+=(q[k][1]-z)*u
   if(s.f!=='llega'){K.rumbo=g;K.guinada=g;capa.peligro(.75)}
   if(s.f==='mira'){
    capa.esc.ensenaSi(visto?null:'toca',dt,1.1)
    if(o&&k===kid&&s.tf>.40){pasa('ojo');toque(M,{fuerza:.7});M.sonar('risita',{x:r.x,z:r.z,y:1,fuerza:1.2,tono:1.2})}
    else if(!o&&k===kid&&s.tf>.75&&visto>1){pasa('nadie');M.sonar('esc:nada');M.dice('yo',elige(['Ropa tendida. Y un calcetín suelto.','Una lagartija. Me ha visto ella antes.']),{dur:1.5})}}
   if(o){
    // Espera detrás del listón al que todavía no ha llegado la mirada, y asoma de lado: primero la oreja y luego un ojo enorme que parpadea.
    if(!s.vuelta){const h=.50*(1-asoma)*sentido;b.p.x=r.x+(q[kid+1][0]-q[kid][0])/.479*h;b.p.z=r.z+(q[kid+1][1]-q[kid][1])/.479*h}
    asoma=hacia(asoma,s.f==='ojo'||s.f==='susto'?1:0,s.f==='ojo'?5.5:12,dt);const pa=s.f==='ojo'?pulso(s.tf,.62,.68,.72,.80)+pulso(s.tf,.92,.98,1.02,1.10):0
    M.pose(o.i,Object.assign(o.p1,{agacha:mez(.62,r.ojoAgacha??.02,asoma),inclina:.10+.10*asoma*(s.f==='ojo'?1:0),cara:{cierra:.98*pa,ceja:.6*asoma,contenta:s.f==='ojo'?.7:.2,pasma:s.f==='susto'?1:0},mano:h=>({k:.95,x:h*.17,y:.74,z:.27,rx:-1.5,forma:'abierta',fuera:.4})}))
    if(s.f==='ojo'&&s.tf>1.30){pasa('susto');M.sonar('esc:susto',{x:r.x,z:r.z,y:1});M.sonar('esc:susto',{tono:1.24,delay:.05});M.gesto(o.i,'susto',1.2);M.dice('yo','¡Aaaaaaah!',{dur:.95,tarda:.14,voz:false});if(!M.quieto)M.golpe(.03)}
    // Contraplano: ahora la que está al otro lado del hueco, con los ojos como platos, eres tú.
    if(s.f==='susto'){capa.peligro(s.tf<.16?.75:.55);if(s.tf>.16){if(!s.vuelta){s.vuelta=1;M.ojoNuevo=true;const [a,c]=en(r.x,r.z,g,0,.42);b.p.x=a;b.p.z=c}atras=hacia(atras,1,9,dt);const [a,c]=en(r.busca.x,r.busca.z,g,0,-.24*atras);K.p.x=a;K.p.z=c}if(s.tf>1.25)return true}}
   if(s.f==='nadie'&&s.tf>1.5)return true
   const as=s.f==='susto'?pulso(s.tf,.16,.24,.85,1.1):0;viste(M,{firme:s.vuelta?1:0,sinCabeza:s.f!=='llega'&&!s.vuelta,inclina:.12*(1-as)-.14*as,fondo:-.03*as,agacha:.06+.05*abs(sin(s.tf*26))*as,cara:{pasma:as,tararea:as,jadea:as,ceja:.95*as,contenta:s.f==='susto'?1-as:0,risa:s.f==='susto'?.25*as+.7*(1-as):0},mano:h=>as>.02?{k:as,x:h*.215,y:.92,z:.20,rx:-2.0,forma:'abierta',fuera:.9}:null})
   return false},
  camara(dt,alto){
   if(s.f==='llega'){const [a,c]=en(r.busca.x,r.busca.z,g,-1.1,-1.5);M.camara([a,1.35,c],[r.busca.x,1.0,r.busca.z],{fov:46,dt,k:6});return}
   if(s.vuelta){const [hx,hz]=q[kid],[a,c]=en(hx,hz,g,0,.20),[e,f]=en(hx,hz,g,0,-1);M.camara([a,1.04,c],[e,1.00,f],{fov:(alto?58:44)-3*sv(s.tf),dt,k:20});return}
   // Pegada a la pared: el hueco es casi toda la vista.
   const d=mez(.30,1.25,atras),[a,c]=en(x,z,g,.30*atras,-d),v=M.quieto?0:.004*sin(K.t*2.3);M.camara([a,y+v+.10*atras,c],[x+sin(g)*.6,y-.02,z+cos(g)*.6],{fov:alto?66:50,dt,k:18})}}
}}

// ── Bajo la pila: agacharse hasta el suelo. «Si no te veo, no me ves.» ──
export function pila(M,capa,{r,o,S,t}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g,c0=r.cara;let baja=0,cuca=0,tapa=1,bonk=0
 return {abre(){if(o)o.actua=true},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('baja')}
   if(s.f==='baja'){baja=lim(baja+dt*(s.abajo?1.25:-.9));capa.esc.ensenaSi(s.abajo||baja>.9?null:'manten',dt,.7)
    if(baja>=.995){pasa(o?'ve':'nadie');M.sonar('esc:roza',{fuerza:.6});if(!o){M.sonar('esc:nada',{delay:.3});M.dice('yo',elige(['Una chancla sola. De nadie.','Pelusas. Muchas pelusas.']),{dur:1.5})}}}
   if(o){
    if(s.f==='ve'){baja=1;if(s.tf>.45&&!s.dice){s.dice=1;M.dice(o.i,'Si no te veo, no me ves…',{dur:1.3})}
     tapa=1-sv((s.tf-1.55)/.35);cuca=sv((s.tf-1.62)/.4)
     if(s.tf>2.05&&!s.oh){s.oh=1;toque(M,{});M.sonar('esc:boquea',{x:b.p.x,z:b.p.z,y:.3,tono:1.2})}
     if(s.tf>2.55){pasa('bonk');M.sonar('esc:coscorron',{x:b.p.x,z:b.p.z,y:.5,delay:.05});M.sonar('esc:ay',{x:b.p.x,z:b.p.z,y:.5,delay:.16,tono:1.05});M.luego(.05,()=>{if(s.f!=='bonk')return;capa.ruido('¡CLONC!',{pan:.18,alto:.17,cerca:1});if(!M.quieto)M.golpe(.05);t.gotea?.();M.motas({x:c0[0],y:c0[1]+.30,z:c0[2]},{n:9,color:['#fff3c4','#ffd95a'],vel:.9,sube:.5,cae:1.2,roza:1.5,dur:.7,tam:.030,crece:1,alfa:1,forma:'estrella'})})}}
    if(s.f==='bonk'){bonk=pulso(s.tf,0,.055,.09,.30);cuca=1;tapa=0;if(s.tf>.80){pasa('sale');M.ojoNuevo=true;o.fuera=true;desmonta(b,true);const [x,z]=r.salida[0];M.plantar(o.i,x,z,{rumbo:atan2(K.p.x-x,K.p.z-z),fijo:true});M.sonar('esc:uf',{x,z});M.luego(.35,()=>s.f==='sale'&&M.gesto('yo','senala',1.1))}}
    if(s.f==='sale'){const u=s.tf,c=.95*(1-sv((u-.10)/.45)),q=1-sv((u-1.15)/.3);M.pose(o.i,{agacha:c,inclina:.3*c-.05,ladea:.10*q*sin(u*9)*.4,mano:h=>h>0?{k:q,x:.225,y:mez(1.06,.80,c)+.014*sin(u*17),z:.03+.016*cos(u*17),rx:-2.7,rz:-.55,forma:'abierta',fuera:1,alza:.4}:null,cara:{cierra:.6*(1-sv((u-.7)/.3)),contenta:.7*sv((u-.6)/.3),aprieta:.5*(1-sv((u-.6)/.3)),tuerce:.3*(1-sv((u-.6)/.3))}});if(u>1.55)return true}
    else M.vecino(o.i).pose.postura=r.postura({tapa,cuca,alza:bonk,gira:.18+.04*cuca,rie:0,duele:s.f==='bonk'?sv((s.tf-.06)/.05):0})}
   if(s.f==='nadie'){baja=1-sv((s.tf-1.2)/.5);if(s.tf>1.75)return true}
   const pov=s.f!=='llega'&&s.f!=='sale',u=s.f==='sale'?s.tf:0
   K.rumbo=s.f==='sale'?atan2(b.p.x-K.p.x,b.p.z-K.p.z):g;if(pov){K.guinada=g;capa.peligro(.30*sv(baja))}
   // De nuevo en pie, a ella le da la risa y se la tapa.
   viste(M,s.f==='sale'?{agacha:.5*(1-sv(u/.4)),inclina:-.06+.10*sv(u/.5),cara:{contenta:1,risa:.75*pulso(u,.35,.5,1.2,1.5)}}:{sinCabeza:pov&&baja>.05,sinMochila:pov,agacha:.95*sv(baja),inclina:.5*sv(baja)})
   return false},
  camara(dt,alto){
   const p=K.p,u=sv(baja),y=S.suelo
   if(s.f==='llega'){const [a,c]=hombro(M,s,g,r.busca,1.0,-1.3);M.camara([a,y+1.35,c],[p.x+sin(g)*.6,y+.6,p.z+cos(g)*.6],{fov:50,dt,k:6});return}
   if(s.f==='sale'){const q=r.plano(alto);M.camara(q.ojo,q.mira,{fov:q.fov-3*sv(s.tf),dt,k:6});return}
   // De la altura de los ojos a la del zócalo, y ahí está: cara a cara. Con un corte: a medio viaje se la vería sin cabeza.
   if(!s.pov){s.pov=true;M.ojoNuevo=true}
   const e=r.ras(alto),q=.02*cuca;M.camara([mez(p.x+sin(g)*.12,e.ojo[0],u),mez(y+1.10,e.ojo[1]+q,u),mez(p.z+cos(g)*.12,e.ojo[2],u)],[mez(p.x+sin(g)*.9,e.mira[0],u),mez(y+.62,e.mira[1]+.03*bonk,u),mez(p.z+cos(g)*.9,e.mira[2],u)],{fov:mez(alto?66:56,e.fov,u)-2*cuca,dt,k:14})}}
}}

// ── La sábana: se tira, saltan las pinzas de una en una y lo que hay debajo es un fantasma ──
export function sabana(M,capa,{r,o,S,t}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),Q=t.tendedero,C=Q.sabana,g=r.busca.g,kA=C.i(9,C.ny),kB=C.i(15,C.ny),v=new T.Vector3(),mA=new T.Vector3(),mB=new T.Vector3(),orden=[2,0,3,1,4];let tira=0,n=0,susto=0
 return {abre(){if(o){o.actua=true}t.tirando=true},corta:true,cierra(bien){if(o)testa(M,o.i);t.tirando=false;C.deja(C.i(C.nx>>1,C.ny>>1));C.deja(C.i(C.nx>>1,13));C.deja(kA);C.deja(kB);if(!bien){Q.tiende();if(o)b.pose.encargo=null}},
  paso(dt){
   const p=K.p,Y=S.suelo
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt)){pasa('tira');C.punto(kA,mA);C.punto(kB,mB);M.sonar('esc:roza')}}
   if(s.f==='tira'){
    // Con las dos manos en el dobladillo: cada tirón echa el cuerpo atrás y salta una pinza. A partir de la tercera, el peso se lleva las demás.
    s.suya=(s.suya||0)+dt;const vence=n>2&&s.suya>.20,antes=tira;tira=lim(tira+dt*(s.abajo?1.05:-.55),0,1);capa.esc.ensenaSi(s.abajo||n?null:'manten',dt,.7);if(s.abajo&&antes<=.02&&tira>.02)M.sonar('esc:tiron')
    if((tira>=1||vence)&&n<5){s.suya=0;const i=orden[n];Q.salta(i);capa.ruido('¡clic!',{pan:lim(.05+(i-2)*.22,-1,1),alto:.20+.05*(i%2),cerca:.5,dura:.7});n++;tira=n<5?.45:1;M.sonar('esc:tiron',{tono:1+.05*n,fuerza:.7});if(!M.quieto)M.golpe(.008);if(n>=5){pasa('cae');M.sonar('esc:sabana')}}
    const u=sv(tira),k=.34*u+.05*n;for(const [i,m,h] of [[kA,mA,-1],[kB,mB,1]]){const [x,z]=en(p.x,p.z,g,-h*.17,.42-k);C.coge(i,mez(m.x+Q.x,x,sv(s.tf/.25))-Q.x,mez(m.y+Q.Y,Y+.52+.10*u,sv(s.tf/.25))-Q.Y,mez(m.z+Q.z,z,sv(s.tf/.25))-Q.z)}}
   // El centro de la tela pasa por encima y se le queda en la coronilla: así los agujeros caen delante de los ojos.
   const kc=C.i(C.nx>>1,C.ny>>1),kn=C.i(C.nx>>1,13),a=o?b.p:K.p,ojos=o?b.eyes:1.0,G=o?b.yaw:K.rumbo,X=a.x-Q.x,Z=a.z-Q.z,Yb=S.suelo-Q.Y,R0=.300,corona=Yb+ojos+.030+R0+.008,cara=[X+sin(G)*(R0+.035),Yb+ojos+.02,Z+cos(G)*(R0+.035)]
   if(s.f==='cae'){
    const u=lim(s.tf/.44);if(!s.solto){s.solto=1;C.deja(kA);C.deja(kB);Q.solida(false);s.c0=C.punto(kc,new T.Vector3()).toArray();const ax=sin(g),az=cos(g);C.lanza((i,j)=>{const k=j<.5?1:.35;return [ax*3.3*k,j<.5?2.4+1.2*(1-j):1.6,az*3.3*k]})}
    if(!s.quita){const e=sv(u),[x0,y0,z0]=s.c0;C.coge(kc,mez(x0,X,e),mez(y0,corona,e)+.52*4*u*(1-u),mez(z0,Z,e))}
    // …y el entrecejo de la tela, en su sitio: sin eso giraría y los ojos quedarían en una oreja.
    if(s.tf>.42){const w=sv((s.tf-.42)/.3),[x1,y1,z1]=s.c1||=C.punto(kn,new T.Vector3()).toArray();C.coge(kn,mez(x1,cara[0],w),mez(y1,cara[1],w),mez(z1,cara[2],w))}
    if(s.tf>1.0){pasa(o?'boo':'yo');M.sonar('esc:fantasma',o?{x:b.p.x,z:b.p.z,y:1}:{});if(o){M.dice(o.i,'¡Uuuuuh!',{dur:1.3});M.gesto('yo','susto',1.1);if(!M.quieto)M.golpe(.02)}else M.dice('yo','¿Quién ha apagado la luz?',{dur:1.6})}}
   else if(s.f==='boo'||s.f==='yo'){const h=.05*(b?.pose.encargo?.agacha||0);C.coge(kc,X,corona-h,Z);C.coge(kn,cara[0],cara[1]-h,cara[2])}
   // Quien está debajo sostiene la tela: cabeza, hombros y las manos que levanta.
   const crece=s.f==='cae'?sv((s.tf-.20)/.28):1,f=s.f==='cae'&&s.tf>.20||s.f==='boo'||s.f==='yo'||s.f==='quita',bolas=s.bolas||=Array.from({length:6},()=>[0,0,0,0])
   const alza=s.f==='boo'?sv(s.tf/.35)*(1-sv((s.tf-1.25)/.3)):0,anda=s.f==='boo'?.45*sv(s.tf/1.1):0
   // Debajo de la tela nadie ve el tamaño de una cabeza: un poco menor, y ni el pelo ni la gorra asoman.
   if(o)testa(M,o.i,1-.17*(s.f==='cae'?sv((s.tf-.34)/.16):s.f==='boo'?1:s.f==='quita'?1-sv(s.tf/.14):0))
   if(o){const base=r;b.orden&&Object.assign(b.orden,{fijo:true,rumbo:g+PI,mira:null});if(s.f==='boo'||s.f==='quita'){const [x,z]=en(base.x,base.z,g+PI,.10*sin(s.t*9)*alza,anda);b.p.x=x;b.p.z=z}
    const quita=s.f==='quita'?sv((s.tf-.15)/.35):0;susto=hacia(susto,s.f==='quita'?1:0,6,dt)
    M.pose(o.i,{agacha:.04+.05*abs(sin(s.t*9))*alza,ladea:.10*sin(s.t*7)*alza,salto:0,mano:h=>alza>.02?{k:alza,x:h*.27,y:1.06+.05*sin(s.t*8+h),z:.18,rx:-1.9,forma:'abierta',fuera:.9}:quita>.02?{k:quita,x:h*.24,y:.95,z:.14,rx:-1.6,forma:'puno',fuera:.8}:{k:.9,x:h*.05,y:.66,z:.17,rx:-2.4,forma:'abierta',fuera:.9},cara:{contenta:1,ceja:.7,risa:s.f==='quita'?.7:0,hincha:s.f==='tira'?.7:0}})}
   if(f){
    const put=(i,l,y,z,R)=>{const c=bolas[i];c[0]=X+cos(G)*l+sin(G)*z;c[1]=Yb+y;c[2]=Z-sin(G)*l+cos(G)*z;c[3]=R*(s.f==='quita'?0:crece)+.001},H=ojos+.030
    put(0,0,H,.01,R0);put(1,0,.60,0,.20);put(2,-.27,1.02,.17,alza>.3?.10:0);put(3,.27,1.02,.17,alza>.3?.10:0);put(4,0,.34,0,.20);put(5,0,H+.09,.26,o&&S.gorra?.has(o.i)?.13:0)
    if(s.f==='quita'&&!s.fuera){s.fuera=1;C.deja(kc);C.deja(kn);M.sonar('esc:sabana',{tono:1.2});C.lanza((i,j)=>[-sin(G)*(2.6+j),2.9-.8*j,-cos(G)*(2.6+j)])}}
   C.avanza(dt,{bolas:f?bolas:[],suelo:S.suelo-Q.Y+.012,viento:.12,t:K.t});Q.tick(dt)
   if(s.f==='boo'&&s.tf>1.55)pasa('quita');if(s.f==='quita'&&s.tf>.95)return true
   if(s.f==='yo'){if(s.tf>1.4){pasa('quita')}}
   const tiro=s.f==='tira'?sv(tira):0,asus=s.f==='boo'?pulso(s.tf,.02,.12,.5,.9):0
   const [hx]=[0];viste(M,{agacha:.10+.20*tiro,inclina:s.f==='tira'?.16-.42*tiro:-.16*asus,fondo:-.05*tiro,nuca:s.f==='tira'?.10*tiro:-.1*asus,cara:{aprieta:.7*tiro,cierra:.15*tiro,pasma:asus,contenta:s.f==='quita'?.9:.2,risa:s.f==='quita'?.5:0},
    mano:h=>s.f==='tira'?{k:sv(s.tf/.25),x:h*.17,y:.52+.10*tiro,z:.42-.34*tiro-.05*n*0,rx:-1.2,forma:'puno',fuera:.5}:asus>.02?{k:asus,x:h*.20,y:.98,z:.26,rx:-1.9,forma:'abierta',fuera:.9}:null})
   return false},
  camara(dt,alto){
   // De lado: ella a la izquierda con la tela en las manos, y a la derecha lo que haya detrás.
   const k=s.f==='boo'||s.f==='quita'||s.f==='yo'?1:0;s.k=hacia(s.k||0,k,4,dt);const q=r.plano(alto,s.k);M.camara(q.ojo,q.mira,{fov:q.fov,dt,k:s.f==='llega'?5:7})}}
}}

// ── La cabina: se llama a la puerta, contesta una señora que no es una señora… ──
export function cabina(M,capa,{r,o,S,t}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),g=r.busca.g;let n=0,nudo=0,abre=0,vel=0,pie=[1,1],mira=0,salta=0
 const llama=()=>{if(s.f!=='llama'||s.tf<.45&&n)return;n++;nudo=1;M.sonar('esc:toctoc',{x:r.x,z:r.z,y:1,tono:1+.03*n});capa.ruido('toc, toc',{pan:-.05,alto:.34,cerca:.7,dura:.9});capa.esc.pista(null);pasa(o?['senora','pies','silencio'][n-1]:n>1?'sola':'llama')}
 return {pulsa:llama,abre(){if(o)o.actua=true},cierra(bien){S.abrirCabina(bien?1.35:0);t.puerta=bien?1.35:0},
  paso(dt){
   const p=K.p
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('llama')}
   nudo=max(0,nudo-dt*2.6);mira=hacia(mira,s.f==='silencio'?1:0,5,dt)
   if(s.f==='llama')capa.esc.ensenaSi('toca',dt,n?1.0:.6)
   if(s.f==='senora'){if(s.tf>.62&&!s.a){s.a=1;M.sonar('esc:ocupado',{x:r.x,z:r.z,y:1});M.dice({p:{x:242.62,y:S.suelo,z:r.z},eyes:1.20,pose:{}},'¡Ocupaaado!',{dur:1.3,voz:false})}if(s.tf>1.75)pasa('llama')}
   // Uno de los pies resbala, se ve por debajo de la puerta, y vuelve a subir a toda prisa.
   if(s.f==='pies'){const u=s.tf;pie[0]=1-pulso(u,.45,.55,1.0,1.14);pie[1]=1-pulso(u,.78,.88,1.28,1.42);if(u>.5&&!s.b){s.b=1;M.sonar('esc:zuecos',{x:r.x,z:r.z,y:.2})}if(u>1.05&&!s.c){s.c=1;M.sonar('esc:zuecos',{x:r.x,z:r.z,y:.2,tono:1.25});toque(M,{fuerza:.5})}if(u>1.8)pasa('llama')}
   if(s.f==='silencio'){if(s.tf>.6&&!s.d){s.d=1;M.sonar('esc:aguanta',{x:r.x,z:r.z,y:1,fuerza:1.6});capa.ruido('mmmpf…',{pan:.1,alto:.5,cerca:.4})}
    if(s.tf>1.35){pasa('fuera');M.sonar('esc:portazo',{x:r.x,z:r.z,y:1});M.sonar('esc:revienta',{x:r.x,z:r.z,y:1,delay:.12,tono:1.15});if(!M.quieto)M.golpe(.045);M.gesto('yo','susto',1);o.fuera=true;b.pose.tardaPostura=.16;b.pose.postura=null;M.plantar(o.i,r.x,r.z,{rumbo:r.g,fijo:true,mira:null,y:S.suelo+.42})}}
   if(s.f==='fuera'){
    // Del susto, dos pasos atrás: hay que dejarle sitio.
    const e=sv((s.tf-.04)/.30),[x1,z1]=r.atras;K.p.x=mez(r.busca.x,x1,e);K.p.z=mez(r.busca.z,z1,e);if(s.tf<.36)K.anda(1.7,dt);K.rumbo=atan2(b.p.x-K.p.x,b.p.z-K.p.z)
    // La hoja se abre de golpe hacia dentro, rebota, y quien había dentro salta al suelo delante de ti.
    vel+=((1.42-abre)*95-vel*7)*dt;abre+=vel*dt;S.abrirCabina(abre);const u=lim((s.tf-.10)/.46),q=r.salida[0];b.p.x=mez(r.x,q[0],sv(u));b.p.z=mez(r.z,q[1],sv(u));if(b.orden)b.orden.y=u<1?S.suelo+mez(.42,0,u)+.30*4*u*(1-u)*(1-.3*u):undefined
    if(u>=1&&!s.e){s.e=1;M.sonar('esc:paso',{x:b.p.x,z:b.p.z,fuerza:1.6});M.sonar('descarga',{x:r.x,z:r.z,y:1,fuerza:.8});M.sonar('cadena',{x:r.x,z:r.z,y:1});M.dice(o.i,'¡He tirado de la cadena sin querer!',{dur:1.7})}
    const j=1-sv((s.tf-.6)/.3);M.pose(o.i,{agacha:.9*(1-sv(u*2.2))+.45*pulso(s.tf,.5,.58,.60,.85),mano:h=>j>.02?{k:sv(u*3)*j,x:h*.26,y:1.12,z:.12,rx:-2.2,forma:'abierta',fuera:1}:null,cara:{contenta:1,risa:.7,ceja:.5}})
    if(s.tf>1.9)return true}
   else if(o){if(b.orden)b.orden.y=S.suelo-.15*(1-min(pie[0],pie[1]));b.pose.postura=r.postura({pies:h=>pie[h<0?0:1],tapa:n>1?1:.9,rie:s.f==='silencio'?1:0})}
   // Nadie: la puerta se abre sola, despacio, y la cisterna se vacía sin que nadie la toque.
   if(s.f==='sola'){if(s.tf>.5){if(!s.g){s.g=1;M.sonar('esc:bisagra',{x:r.x,z:r.z,y:1})}abre=hacia(abre,1.30,2.2,dt);S.abrirCabina(abre)}if(s.tf>1.7&&!s.h){s.h=1;M.sonar('cadena',{x:r.x,z:r.z,y:1});M.sonar('descarga',{x:r.x,z:r.z,y:1,fuerza:.9});M.gesto('yo','susto',1);M.dice('yo','¿Y quién ha tirado de la cadena?',{dur:1.7})}if(s.tf>3.5)return true}
   const w=s.f==='fuera'||s.f==='sola'?0:1,t2=nudo>0?sin(nudo*24)*sv(nudo*3):0
   // La oreja contra la puerta, cuando dentro se hace el silencio.
   viste(M,{inclina:.10*w+.12*mira*w,agacha:.10*mira*w,nuca:.06*mira*w,ladea:.24*mira*w,vuelve:.55*mira*w,cara:{ceja:.5,contenta:.4,pasma:s.f==='fuera'&&s.tf<.6?1:0},mano:h=>h<0&&w?{k:.92,x:-.10,y:1.0-.10*mira,z:.33+.045*t2,rx:-1.7,forma:'puno',fuera:.6}:null})
   return false},
  camara(dt,alto){
   const p=K.p,y=S.suelo
   if(s.f==='fuera'||s.f==='sola'){const f=s.f==='fuera'&&s.tf<1.0?0:1;M.camara(alto?[243.62,y+1.40,359.6]:[243.66,y+1.24,359.95],[242.55,y+.80,361.35],{fov:alto?70:62,dt,k:9});return}
   // De perfil, la mano y la puerta; y para los pies, un corte a ras de suelo.
   const bajo=s.f==='pies';if(bajo!==!!s.bajo){s.bajo=bajo;M.ojoNuevo=true}
   if(bajo){M.camara([243.74,y+.17,360.74],[242.50,y+.17,361.47],{fov:(alto?62:44)-4*sv(s.tf/1.6),dt,k:8});return}
   M.camara(alto?[243.66,y+1.34,359.42]:[243.72,y+1.20,359.70],[242.92,y+(alto?.80:.86),361.30],{fov:alto?62:50,dt,k:7})}}
}}

// ── El cubo: se levanta la tapa a pulso; primero dos ojos en lo oscuro y luego, como un muñeco de resorte ──
export function cubo(M,capa,{r,o,S,t}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),Q=t.cubo,g=r.busca.g,H=r.hundida;let u=0,v=0,sube=0,vs=0,moscas=0
 const sombrero=()=>{const h=M.cabezaDe(o.i),P=t.platano;h.add(P);P.visible=true;P.position.set(.02,.33,.0);P.rotation.set(-.10,.5,.12);P.scale.setScalar(1.25)}
 return {abre(){if(o)o.actua=true},cierra(bien){if(o)testa(M,o.i,1,bien?1:r.estrecho);if(!bien){Q.abre(0);t.platano.visible=false}else if(!o)Q.abre(0);else t.sinTapa=true},
  paso(dt){
   const p=K.p
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt))pasa('alza')}
   if(s.f==='alza'){
    const a=u;v=hacia(v,s.abajo?.66:-.40,s.abajo?6:2.6,dt);u=lim(u+v*dt);if(u<=0)v=0;capa.esc.ensenaSi(s.abajo||u>.4?null:'manten',dt,.7)
    if(a<.02&&u>=.02&&s.abajo&&!s.r){s.r=1;M.sonar('esc:cubo',{x:Q.x,z:Q.z});M.luego(.4,()=>s.r=0)}if(a>.12&&u<=0)M.sonar('esc:tapaCae',{x:Q.x,z:Q.z,fuerza:.7})
    if(o&&u>.30&&!s.ojos){s.ojos=1;toque(M,{fuerza:.6});M.sonar('esc:aguanta',{x:Q.x,z:Q.z,y:.8,fuerza:1.4})}
    Q.abre(u,.4,.02*sin(K.t*31)*(s.abajo?1:0))
    if(u>=.985){if(o){pasa('salta');M.sonar('salta',{x:Q.x,z:Q.z,fuerza:1.4});sombrero();M.sonar('esc:susto',{x:Q.x,z:Q.z,y:1,tono:1.1});if(!M.quieto)M.golpe(.04);M.gesto('yo','susto',1.1)}else{pasa('moscas');M.sonar('esc:mosca',{x:Q.x,z:Q.z,fuerza:4});M.sonar('esc:mosca',{x:Q.x,z:Q.z,fuerza:3,tono:1.2,delay:.2});M.dice('yo','¡Puaj! Aquí no hay nadie. Espero.',{dur:1.8});for(let i=0;i<2;i++)M.motas({x:Q.x,y:Q.y+.9,z:Q.z},{n:12,color:['#20242a','#343a40'],vel:1.0,sube:1.1,cae:-.2,roza:1.4,dur:1.7,tam:.016,crece:1,alfa:1})}}}
   if(s.f==='salta'){
    // La tapa sale volando, cae de canto y se queda dando vueltas en el suelo.
    const w=s.tf,T1=.72,cg=cos(Q.g),sg=sin(Q.g),TX=-.42*cg-1.0*sg,TZ=-.42*sg+1.0*cg;if(w<T1){const k=w/T1;Q.tapa.position.set(TX*k,Q.H+.34+1.9*4*k*(1-k)*.62-(Q.H+.31)*k*k,TZ*k);Q.tapa.rotation.set(-.55+6.1*k,0,.5+2*k)}else{if(!s.cayo){s.cayo=1;M.sonar('esc:tapaCae',{x:Q.x,z:Q.z})}const q=max(0,1-(w-T1)/1.0);Q.tapa.position.set(TX,.022+.055*q,TZ);Q.tapa.rotation.set(.22*q*sin(w*30),w*3*q,.22*q*cos(w*30))}
    vs+=((1-sube)*190-vs*9)*dt;sube+=vs*dt;const fuera=lim((w-1.25)/.42)
    if(fuera>0){const q=r.salida[0],k=sv(fuera);b.p.x=mez(r.x,q[0],k);b.p.z=mez(r.z,q[1],k)}
    testa(M,o.i,1,mez(r.estrecho,1,sv(sube*1.4)));const dentro=mez(-H,.26,min(1.15,sube));b.orden&&Object.assign(b.orden,{y:fuera<1?Q.y+mez(dentro,0,fuera)+.52*4*fuera*(1-fuera):undefined,rumbo:g+PI,fijo:true,mira:null})
    if(w>.15&&!s.t){s.t=1;M.dice(o.i,'¡Tachááán!',{dur:1.1})}if(fuera>=1&&!s.p){s.p=1;M.sonar('esc:pisa',{x:b.p.x,z:b.p.z,fuerza:1.7})}
    const al=pulso(w,.05,.18,1.05,1.3);M.pose(o.i,{firme:1,agacha:.6*pulso(fuera,.02,.2,.5,.9),mano:h=>al>.02?{k:al,x:h*.36,y:1.02+.03*sin(w*20),z:.12,rx:-2.6,rz:h*.5,forma:'abierta',fuera:1}:null,cara:{contenta:1,risa:.6,ceja:.8}})
    if(w>2.1)return true}
   else if(o){const y=lim((u-.22)/.3);M.pose(o.i,{firme:1,nuca:-.10*y,mano:h=>({k:1,x:h*.07,y:.62,z:.05,rx:-1.2,forma:'puno',fuera:.1}),cara:{hincha:.8,contenta:.7,ceja:.5,cierra:.98*pulso((s.t*.8)%1,.80,.84,.88,.93)}});if(b.orden)b.orden.y=Q.y-H+.055*y;centra(M,o.i,r.x,r.z)}
   if(s.f==='moscas'){u=s.tf<1.3?1:hacia(u,0,9,dt);Q.abre(u,.4);if(s.tf>1.9){M.sonar('esc:tapaCae',{x:Q.x,z:Q.z,fuerza:.7});return true}}
   const w=s.f==='alza'?sv(s.tf/.25):s.f==='moscas'?1-sv((s.tf-1.4)/.3):0,asco=s.f==='moscas'?pulso(s.tf,.1,.25,1.2,1.6):0
   // Las manos van al asa: sube y se vence con la tapa.
   viste(M,{agacha:.10*(1-u),inclina:.24*w-.22*u*w-.10*asco,nuca:.18*w,cara:{ceja:.4,aprieta:.5*w*(1-u),tuerce:.9*asco,cierra:.4*asco,pasma:s.f==='salta'&&s.tf<.6?1:0,contenta:.3},mano:h=>w>.01?{k:w,x:h*.095,y:Q.H+Q.y-p.y+.10+.30*u,z:.47-.10*u*0-.06*u,rx:-1.0,rz:-h*.2,forma:'puno',fuera:.6}:null})
   return false},
  camara(dt,alto){
   const y=Q.y,k=s.f==='salta'||s.f==='moscas'?1:0;s.k=hacia(s.k||0,k,5,dt);const [a,c]=en(Q.x,Q.z,g,(alto?-1.25:-1.85)-.35*s.k,alto?-2.1:-.90)
   M.camara([a,y+mez(1.12,1.25,s.k),c],[mez(Q.x,K.p.x,.28),y+mez(.84,.94,s.k),mez(Q.z,K.p.z,.28)],{fov:(alto?60:44)+10*s.k,dt,k:s.f==='llega'?5:7})}}
}}

// ── El seto: se apartan las ramas con las dos manos y alguien aguanta un estornudo ──
let ramas=null
function crearRamas(M){
 if(ramas)return ramas
 const g=new T.Group();g.name='Ramas del seto';g.visible=false;const hojas=[]
 for(let i=0;i<30;i++){const m=M.prop('Rama del seto '+(i%3),({sumar,tubo,curva})=>{const k=i%3;curva('#6b5236',.0045,[[0,0,0],[.03,.09,.01],[.01+.03*k,.19,.02]],5);for(let j=0;j<11;j++){const a=j*2.4+k,y=.03+j*.016,q=new T.SphereGeometry(1,5,4).scale(.021,.040,.006);q.rotateX(.6).rotateY(a);sumar(q,['#4f8a38','#6aa448','#3f7430','#7db554'][(j+k)%4],sin(a)*.030+.01*k,y,cos(a)*.030)}});m.castShadow=false;g.add(m);hojas.push(m)}
 M.K.scene.add(g);return ramas={g,hojas}}
export const preparaRamas=M=>crearRamas(M)
export function seto(M,capa,{r,o,S}){return (s,pasa)=>{
 const {K}=M,b=o&&M.vecino(o.i),R=crearRamas(M),g=r.busca.g,C=r.cara||{x:r.x,z:r.z,y:.62},y0=M.suelo(r.x,r.z);let u=0,ach=0,vuela=0;const F=new T.Vector3()
 // Donde está su cara ahora mismo, agachada como está.
 const cara=()=>{if(!o)return F.set(C.x,y0+C.y,C.z);const h=M.cabezaDe(o.i);h.updateWorldMatrix(true,false);return h.localToWorld(F.set(0,.13,0))}
 return {abre(){if(o)o.actua=true},cierra(){R.g.visible=false},
  paso(dt){
   if(s.f==='llega'){if(arrima(M,s,r.busca,dt)){pasa('aparta');M.ojoNuevo=true;R.g.visible=true;cara();R.g.position.copy(F);R.g.rotation.y=g+PI}}
   if(s.f==='aparta'){const a=u;u=lim(u+dt*(s.abajo?.95:-.7));if(s.abajo&&(s.son=(s.son||0)-dt)<0){s.son=.34;M.sonar('esc:hojas',{fuerza:.9,tono:1+.1*u})}capa.esc.ensenaSi(s.abajo||u>.5?null:'manten',dt,.7)
    if(u>=.99){pasa(o?'achis':'nadie');if(o)M.sonar('estornudo',{x:r.x,z:r.z,y:.6,fuerza:1.5,tono:1.25});else{M.sonar('aleteo',{x:r.x,z:r.z,fuerza:1.5});M.dice('yo',elige(['Un gorrión. Perdón, perdón.','Solo hay una pelota pinchada.']),{dur:1.6})}}}
   if(s.f==='achis'){ach=sv(s.tf/.36)*(1-sv((s.tf-.40)/.06));if(s.tf>.40&&!s.a){s.a=1;M.sonar('esc:estalla',{x:r.x,z:r.z,y:.6});capa.ruido('¡ACHÍS!',{pan:0,alto:.3,cerca:1});if(!M.quieto)M.golpe(.05);cara();M.motas({x:F.x,y:F.y,z:F.z},{n:54,color:['#4f8a38','#6aa448','#7db554','#3f7430'],vel:1.35,sube:1.0,cae:2.0,roza:1.9,dur:1.8,tam:.020,crece:1,ancho:.8,alfa:1,forma:'trozo',dir:[sin(g)*.5,cos(g)*.5]})}
    if(s.tf>.40)vuela=lim((s.tf-.40)/.8);if(s.tf>1.45)return true}
   if(s.f==='nadie'&&s.tf>1.5)return true
   if(o)M.pose(o.i,{agacha:.80,inclina:-.10*ach+.18*pulso(s.f==='achis'?s.tf:0,.38,.43,.50,.70),nuca:-.16*sv(u*2)-.30*ach+.20*pulso(s.f==='achis'?s.tf:0,.38,.43,.5,.72),mano:h=>({k:.9*(1-sv((ach-.2)*3)),x:h*.04,y:.40,z:.22,rx:-1.9,forma:'abierta',fuera:.7}),cara:{hincha:.9*sv(u*2)*(s.tf>.4&&s.f==='achis'?0:1),ceja:.7,cierra:s.f==='achis'?pulso(s.tf,.1,.3,.55,.8):0,pasma:.7*ach,contenta:vuela*.9,tuerce:.6*ach}})
   R.hojas.forEach((m,i)=>{
    // Un puñado de ramas a cada lado; al apartarlas se doblan y al estornudar salen por los aires.
    const lado=i%2?1:-1,j=i>>1,fila=j%5,col=(j/5|0),x=lado*(.035+col*.085+.02*sin(i*7)),y=-.22+fila*.085+.03*sin(i*3),z=.34-.035*col+.02*sin(i*5),q=sv(u)*(1-.18*col),w=.02*sin(K.t*2.4+i)
    m.position.set(x+lado*.17*q+lado*vuela*(.8+.3*sin(i)),y+vuela*(.5+.5*sin(i*2.1))-1.1*vuela*vuela,z+.08*q-vuela*(.18+.12*cos(i)));m.rotation.set(.2*sin(i*3)+vuela*6,sin(i*9)*.7,-lado*(.25+1.05*q)+w+vuela*5*lado);m.scale.setScalar(1.05*(1-.6*sv((vuela-.5)*2)))})
   const pov=s.f!=='llega';if(pov){K.rumbo=g;K.guinada=g;capa.peligro(.4*(1-u))}
   viste(M,pov?{sinCabeza:true,agacha:.4}:{agacha:.2*sv(s.t/.3),mano:h=>({k:sv(s.t/.3),x:h*.12,y:.70,z:.38,rx:-1.5,forma:'abierta',fuera:.8})})
   return false},
  camara(dt,alto){
   if(s.f==='llega'){const p=K.p,[a,c]=hombro(M,s,g,r.busca,1.2,-1.5);M.camara([a,y0+1.3,c],[p.x+sin(g)*.6,y0+.7,p.z+cos(g)*.6],{fov:48,dt,k:6});return}
   // La cámara no baila con ella: se queda donde la encontró, pasadas ya las hojas (más atrás se vería a través del seto, a rayas).
   const [X,Y,Z]=s.cara||=cara().toArray(),d=mez(.80,.73,sv(u));M.camara([X-sin(g)*d,Y+.10,Z-cos(g)*d],[X,Y-.01,Z],{fov:alto?66:51,dt,k:10})}}
}}
export const HALLAZGOS={rendija,pila,sabana,cabina,cubo,seto}
