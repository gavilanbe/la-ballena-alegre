// Percebe, el gato que cena con Alba: seguir las huellas de tiza, ganárselo con la mano y traerlo a cenar.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {crearPercebe,crearHuellas} from '../bichos/percebe.js'
import {monigote} from '../monigotes.js'
import {TRASTOS as O} from '../dibujos.js'
import {COLOR as C,cielo,suelo,sol,pino,seto} from '../fondos.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v)),entre=(a,b)=>a+(b-a)*random()
const ALBA=16,CASA={x:242.75,z:198.25,rumbo:-PI/2},PLATO={x:241.75,z:198.05}
// Sus dos sitios: dónde se tumba, por dónde baja y el camino de uno a otro.
const SITIOS=[
 {x:229.30,z:215.68,alto:1.076,g:PI,cuelga:1,baja:[229.75,217.05],nombre:'El armario verde'},
 {x:238.55,z:204.02,y:1.035,g:1.265,cuelga:0,baja:[240.15,204.5],nombre:'Las motos'}]
const DE_UNO_A_OTRO=[[232.6,217.0],[236.6,214.4],[240.6,212.6],[240.9,209.0],[240.5,206.2]]
const RASTRO=[[241.1,198.4],[239.2,198.7],[237.0,199.4],[235.7,202.6],[234.9,206.6],[234.0,210.6],[232.0,214.4],[230.3,216.6]]
let j=null
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3()
const lata=M=>{const lustre=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.25,side:T.DoubleSide}),g=M.prop('Lata de sardinas',({sumar,caja,tubo})=>{
  const f=new T.Shape(),w=.082,h=.054,r=.024;f.moveTo(-w+r,-h);f.lineTo(w-r,-h);f.quadraticCurveTo(w,-h,w,-h+r);f.lineTo(w,h-r);f.quadraticCurveTo(w,h,w-r,h);f.lineTo(-w+r,h);f.quadraticCurveTo(-w,h,-w,h-r);f.lineTo(-w,-h+r);f.quadraticCurveTo(-w,-h,-w+r,-h)
  sumar(new T.ExtrudeGeometry(f,{depth:.006,bevelEnabled:false}).rotateX(-PI/2),'#b9c2c8',0,.002);const P=f.getPoints(10),pos=[],ix=[];P.forEach(([x,y]=[0,0],i)=>{});for(const [i,p] of P.entries()){pos.push(p.x,.002,-p.y,p.x*1.03,.036,-p.y*1.03);if(i)ix.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)}
  const pared=new T.BufferGeometry();pared.setAttribute('position',new T.Float32BufferAttribute(pos,3));pared.setIndex(ix);pared.computeVertexNormals();sumar(pared,'#e4483a',0,0);sumar(new T.TorusGeometry(1,.035,6,40).rotateX(PI/2).scale(.084,.05,.056),'#d5dde2',0,.036)
  sumar(new T.CylinderGeometry(.0135,.0135,.112,14).rotateX(PI/2),'#dfe6ea',-.079,.048);tubo('#c9b26a',.0035,[-.079,.048,.056],[-.079,.082,.066],6)
  for(let i=0;i<3;i++){const z=-.031+i*.031;sumar(new T.SphereGeometry(1,14,8).scale(.056,.012,.0135),'#7f93a6',.004,.020,z);sumar(new T.SphereGeometry(1,12,6).scale(.050,.006,.006),'#c9d6df',.004,.0295,z);sumar(new T.ConeGeometry(.012,.022,6).rotateZ(PI/2).scale(1,.5,1),'#66788a',.064,.020,z)}
  sumar(new T.CircleGeometry(1,24).rotateX(-PI/2).scale(.078,1,.050),'#d99a35',0,.017)},lustre);return g}
// ── Ganárselo ──
// Se acerca la mano solo cuando mira a otro lado. Antes de volverse, para la oreja.
function crearMano(M,r){
 const {K}=M,{G}=j,esc=j.escena||=crearEscena(K,{clase:'jGato',salir:()=>K.soltar()}),{e}=r
 const s={fase:'baja',t:0,k:0,v:0,ve:'no',tv:1.5,que:'lame',susto:0,z:0,ap:false,mano:0,guino:0,caricia:0},x0=K.p.x,z0=K.p.z,d0=M.dist(G.p),g=atan2(G.p.x-x0,G.p.z-z0),lejos=min(1.42,max(1.05,d0)),cam=M.despejado(mez(x0,G.p.x,.6),mez(z0,G.p.z,.6),g+(PI/2+.22)*(sin(g+PI/2-K.guinada)>0?1:-1),2.4),lado=sin(cam-g)>0?1:-1,cara={ceja:0,contenta:0,aprieta:0,pasma:0,cierra:0,tuerce:0,risa:0}
 const pon=(o,dt,k=10)=>{for(const n in cara)cara[n]=M.hacia(cara[n],o[n]||0,k,dt)},QUE=['lame','otea','bosteza','otea','lame'],ojos=()=>M.K.player.head.getWorldPosition(v2)
 const pasa=f=>{s.fase=f;s.t=0},aprieta=()=>{s.ap=true},suelta=()=>{s.ap=false},{C}=G
 function mira(q){s.ve=q;s.tq=0;if(q==='no'){s.tv=entre(1.5,2.9)-.25*min(2,e.datos.v||0);s.que=M.elige(QUE);s.giro=entre(.25,.85)*lado;C.pupila=.15}else if(q==='aviso'){s.tv=.44;M.sonar('trino',{x:G.p.x,z:G.p.z,fuerza:.35,tono:1.1+.1*random()})}else{s.tv=entre(.95,1.75);C.pupila=.95}}
 return {s,escena:esc,despeja:1,
  abrir(){G.calma();G.ocio=false;G.postura='sienta';esc.abrir({pulsa:aprieta,suelta,tecla:t=>{if(/^(Space|Enter|KeyE|KeyW|ArrowUp)$/.test(t))aprieta()},levanta:suelta});esc.pista('manten');M.desdeAqui();mira('no')},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const t=s.t+=dt,p=K.p;s.tq=(s.tq||0)+dt
   // El cuerpo avanza a gatas mientras la mano se estira.
   const baja=s.fase==='baja'?suave(t/.45):1,cerca=mez(lejos,.63,suave(s.k)),X=G.p.x-sin(g)*cerca,Z=G.p.z-cos(g)*cerca,xa=p.x,za=p.z;p.x=mez(x0,X,baja);p.z=mez(z0,Z,baja);p.y=M.suelo(p.x,p.z);K.rumbo+=M.vuelta(g-K.rumbo)*(1-exp(-12*dt));{const v=hypot(p.x-xa,p.z-za)/dt;if(v>.02)K.anda(min(1.4,v*(s.fase==='baja'?1:1.7)),dt)}
   G.g+=M.vuelta(g+PI+.85*lado-G.g)*(1-exp(-6*dt))
   if(s.fase==='baja'){if(t>.5)pasa('mano');pon({ceja:.3},dt)}
   else if(s.fase==='mano'){
    // Lo que hace el gato mientras tanto
    for(const n of ['lame','boca'])delete C[n];const q=s.ve;
    if(q==='no'){const u=suave(s.tq/.3)*(1-suave((s.tq-s.tv+.25)/.2));C.orejas=.25;C.parpa=0;if(s.que==='lame'){C.lame=u;C.parpa=.5*u;G.ojo=null}else if(s.que==='bosteza'){const b=suave((s.tq-.25)/.35)*(1-suave((s.tq-1.1)/.35));C.boca=b;C.parpa=.95*b;C.orejas=.25-.5*b;G.cab=.3*b;G.ojo=null}else{const a=G.g+s.giro+.18*sin(s.tq*2.3);v1.set(G.p.x+sin(a)*3,G.p.y+.45+.25*sin(s.tq*1.7),G.p.z+cos(a)*3);G.ojo=v1.clone()}C.avanza=0}
    else if(q==='aviso'){C.orejas=s.tq<.12?-.2:1;C.parpa=0;G.cab=0;if(s.tq>.30)G.ojo=ojos}
    else{G.ojo=ojos;C.orejas=mez(.9,-1,s.susto);C.avanza=-.035*s.susto;C.barre=.6+.4*s.susto;
     // Aguantarle la mirada sin moverse tiene premio: un parpadeo lento.
     const b=!s.ap&&s.tq>.55?sin(lim((s.tq-.55)/.7,0,1)*PI):0;C.parpa=.95*b;if(b>.9&&!s.guino){s.guino=1;s.k=min(.97,s.k+.05)}}
    if(s.tq>s.tv){if(q==='no')mira('aviso');else if(q==='aviso'){mira('si');s.guino=0}else mira('no')}
    s.v=M.hacia(s.v,s.ap?.185:0,s.ap?7:16,dt);s.k=min(1,s.k+s.v*dt)
    const pillado=q==='si'&&s.tq>.16&&s.v>.05;s.susto=lim(s.susto+(pillado?2.6:-1.1)*dt,0,1.01)
    pon(q==='si'?{pasma:.35+.3*s.susto,ceja:.7,aprieta:.2}:s.ap?{aprieta:.5,ceja:.35,contenta:.2}:{ceja:.5,contenta:.35},dt)
    if(s.susto>=1){s.susto=0;s.z++;e.datos.z=(e.datos.z||0)+1;pasa('zarpa');G.di('bufido');M.sonar('zas',{tono:1.7,fuerza:.5,delay:.05});M.golpe(.03);M.dice('yo',M.elige(['¡Ay!','¡Uy, uy!','¡Vale, vale!']),{dur:.9})}
    else if(s.k>=1){pasa('nariz');G.ojo=null;C.pupila=.5;esc.pista(null)}}
   else if(s.fase==='zarpa'){const a=t<.95;G.postura=a?'arquea':'sienta';Object.assign(C,{eriza:a?1:0,orejas:-1,parpa:0,lame:0,boca:t<.55?.8:0,zarpa:t>.03&&t<.30?1:0,cola:a?.9:.25,pupila:1,avanza:0});G.ojo=ojos;s.k=max(0,s.k-(t<.25?1.9:0)*dt);s.v=0
    pon(t<.5?{pasma:.9,ceja:1,cierra:.2}:{ceja:.6,aprieta:.4,tuerce:.8},dt,16)
    if(t>1.35){for(const n of ['zarpa','eriza','boca','cola'])delete C[n];if(s.z>=3){K.soltar();huye(M,r);return 'idle'}pasa('mano');mira('no');s.que='lame'}}
   else if(s.fase==='nariz'){
    // Primero huele los dedos; luego empuja la mano con la frente.
    const h=suave((t-1.05)/.35);G.ojo=t<1.05?()=>M.mano('yo',0).getWorldPosition(v3):null;Object.assign(C,{olisquea:t<1.05?1:0,avanza:mez(.045,.060,h),orejas:mez(1,.1,h),parpa:h,ladea:-.42*lado*h+.10*sin(t*4)*h,ronca:h,pupila:.4,barre:.5,lame:0,boca:0,curva:.2*h*lado});G.cab=.30*h*(1+.25*sin(t*4))
    if(t<1.0&&(s.sn=(s.sn||0)-dt)<0){s.sn=.17;M.sonar('olisqueo',{x:G.p.x,z:G.p.z,tono:.95+.1*random()})}
    if(h>.3&&!s.ro){s.ro=true;G.di('ronroneo');M.sonar('musica-gato',{dura:2.4,fuerza:.8});M.dice('yo','Hola, Percebe.',{dur:1.5});M.motas({x:G.p.x-sin(g)*.2,y:G.p.y+.34,z:G.p.z-cos(g)*.2},{n:7,color:['#ff9ec4','#9ed8ff','#ffe07a'],vel:.18,sube:.25,cae:-.05,dur:1.1,tam:.016,crece:1.8,alfa:.8})}
    pon(h>.2?{contenta:1.5,ceja:.7,risa:.25,cierra:.12}:{pasma:.4,ceja:1,contenta:.4},dt)
    if(t>3.1){e.datos.v=0;K.soltar();r.suma();M.sonar('xilo',{tono:1.5});G.roza(()=>{j.f='sigue'});j.f='roza';return 'idle'}}
   // El brazo: del pecho al hocico. Tras el zarpazo se sacude la mano.
   const w=suave(baja*1.2-.2),b=s.fase==='zarpa'?t:9,sac=b<1.1?suave((b-.12)/.12)*(1-suave((b-.85)/.25)):0,nz=G.nariz(v1),o=M.enMi(nz.x,nz.y,nz.z),h=s.fase==='nariz'?suave((t-1.05)/.35):0,u=suave(s.k)
   M.cuerpo({agacha:.90*w,inclina:(.40+.20*u-.10*sac)*w,nuca:(-.18-.10*u)*w,giro:.16*u*w,cara,vista:M.vista(nz.x,nz.y+.02,nz.z),mano:q=>q<0?{k:w,x:mez(mez(-.10,o[0]-.004,u),-.09+.02*sin(t*44),sac),y:mez(mez(.40,o[1]-.028+.030*h+.010*h*sin(t*4),u),.62,sac),z:mez(mez(.30,o[2]-.070+.022*h,u),.24,sac),rx:mez(-1.25,-1.75,h),rz:.2*h,forma:sac>.5?'abierta':h>.4?'cuenco':'pinza',fuera:.55,alza:-.5}:{k:w,x:.16,y:.30,z:.21,rx:-1.0,forma:'reposo',fuera:.9,alza:-.3}})
   return 'idle'},
  encuadrar(q,dt){const al=K.camera.aspect<1,n=s.fase==='nariz'?1:0,u=n?1:suave(s.k),cx=mez(K.p.x,G.p.x,mez(.54,.66,u)),cz=mez(K.p.z,G.p.z,mez(.54,.66,u))
   // De perfil y a ras: se ven la mano, la oreja y las dos caras.
   M.encuadre({x:cx,z:cz,y:n?(al?.52:.43):al?.60:.46,giro:cam+(n?.16*lado:0)+.05*sin(K.t*.4),alto:n?.08:.14,dist:n?(al?2.05:1.42):al?mez(3.5,2.6,u):mez(2.0,1.7,u),fov:al?46:40,dt,k:n?3.2:5})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();G.calma();G.cab=0;G.ocio=true;G.postura='sienta'}
 }
}
// ── Cenar y mimos ──
// Cada caricia va de la cabeza a la cola, sin prisa. A contrapelo no le gusta.
function crearMimos(M,{r,tope=5,cena=false,al}){
 const {K}=M,{G}=j,{C}=G,esc=j.escena||=crearEscena(K,{clase:'jGato',salir:()=>K.soltar()})
 const s={fase:'va',t:0,al:0,n:0,c:0,ap:false,baja:0,gusto:0,vel:0,mal:0,ult:0,ro:0},cara={ceja:0,contenta:0,aprieta:0,pasma:0,cierra:0,risa:0},x0=K.p.x,z0=K.p.z
 const gc=G.g,gy=gc-PI/2,P=[G.p.x-sin(gy)*.385,G.p.z-cos(gy)*.385],pasa=f=>{s.fase=f;s.t=0},pon=(o,dt)=>{for(const n in cara)cara[n]=M.hacia(cara[n],o[n]||0,8,dt)}
 const pulsa=q=>{if(s.fase!=='mima')return;s.ap=true;s.solo=!q;s.c=0;s.rapido=false;s.de=K.t},mueve=q=>{s.raton=q}
 return {s,escena:esc,despeja:1,
  abrir(){G.calma();G.ocio=false;esc.abrir({pulsa,suelta(){s.ap=false},mueve,tecla:t=>{if(/^(Space|Enter|KeyE)$/.test(t))pulsa(null)},levanta(){s.ap=false}});M.desdeAqui()},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const t=s.t+=dt,p=K.p,u=suave(t/.5);
   if(s.fase==='va'){p.x=mez(x0,P[0],u);p.z=mez(z0,P[1],u);if(t<.5&&hypot(P[0]-x0,P[1]-z0)>.15)K.anda(1.2,dt);pon({contenta:.6},dt);if(t>.62){pasa(cena?'cena':'mima');if(!cena)esc.pista('acaricia')}}
   else if(s.fase==='cena'){pon({contenta:.9,ceja:.4},dt);G.postura='come';C.cola=.85;C.gancho=.6;if((s.la=(s.la||0)-dt)<0){s.la=.21;M.sonar('lametea',{x:G.p.x,z:G.p.z,tono:.95+.12*random()})}if(t>2.6){delete C.cola;delete C.gancho;G.postura='pie';C.lame=0;C.orejas=.6;pasa('mima');esc.pista('acaricia');G.di('miau',{tono:1.15,fuerza:.6})}}
   else if(s.fase==='mima'){
    // Con el dedo se lleva la mano, sin tener que llegar justo a la cola; con una tecla va sola, a buen paso.
    let quiere=s.c;if(s.ap){if(s.solo)quiere=min(1,s.c+dt*.92);else if(s.raton){const a=G.lomo(0,v1).clone().project(K.camera),b=G.lomo(1,v2).project(K.camera),dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1;quiere=lim((((s.raton.x-a.x)*dx+(s.raton.y-a.y)*dy)/l-.04)/.66,0,1);if(!s.toco){s.toco=true;s.c=min(.45,quiere)}}}else s.toco=false
    s.baja=M.hacia(s.baja,s.ap?1:0,s.ap?16:9,dt);const c0=s.c;s.c=s.c+lim(quiere-s.c,-2.0*dt,1.5*dt);s.vel=M.hacia(s.vel,(s.c-c0)/dt,14,dt)
    const contra=s.ap&&s.vel<-.35&&s.baja>.7;s.mal=lim(s.mal+(contra?3:-1.6)*dt,0,1);if(s.mal>.95&&!s.q){s.q=true;M.sonar('trino',{x:G.p.x,z:G.p.z,tono:.75,fuerza:.6});G.di('miau',{tono:.8,fuerza:.5})}if(s.mal<.2)s.q=false
    if(s.ap&&!s.hecha&&s.c>.90&&K.t-s.de>.42&&!(s.c0>.4)){s.hecha=true;s.n++;s.gusto=min(1,s.n/tope);M.sonar('xilo',{tono:2**([0,4,7,11,12,16][min(5,s.n-1)]/12)*.75,fuerza:.5});G.lomo(.95,v1);M.motas(v1,{n:6,color:['#d9d4cc','#ff9ec4','#9ed8ff','#ffe07a'],vel:.16,sube:.35,cae:.25,roza:1.6,dur:1.1,tam:.013,crece:1.5,alfa:.85});if(s.n===1)esc.pista(null)}
    if(!s.ap){s.hecha=false;s.c0=null}else if(s.c0==null)s.c0=s.c
    if(s.n>=tope&&(!s.ap||s.c>.985)){s.ap=false;pasa('feliz')}
    pon(s.mal>.4?{pasma:.4,ceja:.7}:{contenta:.7+.8*s.gusto,ceja:.3,cierra:.2*s.gusto,risa:.2*s.gusto},dt)}
   else if(s.fase==='feliz'){pon({contenta:1.5,ceja:.3,cierra:t>1.0&&t<1.9?1:.25},dt);s.baja=M.hacia(s.baja,0,6,dt);if(t>2.7){K.soltar();al?.();return 'idle'}}
   p.y=M.suelo(p.x,p.z);K.rumbo+=M.vuelta(gy-K.rumbo)*(1-exp(-11*dt))
   if(cena){s.al=M.hacia(s.al,1,3.4,dt);const a=s.al;M.pose(ALBA,{agacha:.80*a,inclina:.26*a,nuca:.06*a+.03*sin(K.t*1.3),ladea:.05*a*sin(K.t*.9),cara:{contenta:.9*a+.3*s.gusto,ceja:.3*a,cierra:.25*s.gusto},mano:q=>({k:a,x:q*(.075+.02*s.gusto),y:mez(.50,.60,s.gusto),z:.235,rx:-1.35,rz:q*.45,forma:'reposo',fuera:.7,alza:-.4})})}
   // El gato se entrega poco a poco: de pie, sentado, hecho un pan.
   if(s.fase==='mima'||s.fase==='feliz'){const f=s.fase==='feliz',q=s.gusto;G.postura=f||q>.75?'pan':q>.45?'sienta':'pie';const m=s.baja*(1-s.mal);G.ojo=s.mal>.5?()=>K.player.head.getWorldPosition(v2):null
    Object.assign(C,{mk:f?0:m*1.0,parpa:f?(t>.5&&t<1.4?1:.55):lim(q*.9+.35*m,0,1)*(1-s.mal),ronca:max(q,.3*m),cola:q>.45?.1:.8+.2*m,gancho:.8,orejas:mez(.35,-.8,s.mal),amasa:q>.3&&q<.8?1:0,eriza:.35*s.mal,rabia:s.mal,barre:.25+.6*s.mal,ladea:.16*m*exp(-((s.c/.25)**2)),avanza:.012*m*exp(-((s.c/.25)**2)),punta:1});G.s.mano=s.c;G.cab=.16*m*exp(-((s.c/.3)**2))+(f?.10:0)
    if(q>0&&(s.ro-=dt)<0){s.ro=1.42;M.sonar('ronroneo',{x:G.p.x,z:G.p.z,fuerza:.35+.65*q,tono:.96+.06*random()})}}
   // La mano por encima del lomo
   const w=suave(s.fase==='va'?t/.5:1),b=s.baja,q=G.lomo(s.c,v1),o=M.enMi(q.x,q.y,q.z),mima=s.fase==='mima'||s.fase==='feliz'?1:0
   M.cuerpo({agacha:.94*w,inclina:(.60+.10*b)*w,nuca:(.06+.05*b)*w,vuelve:.14*w,giro:(.10+.24*b-.14*(s.c-.5)*b)*w,ladea:.05*b*(.5-s.c),cara,vista:M.vista(G.p.x+sin(G.g)*.13,G.p.y+.20,G.p.z+cos(G.g)*.13),mano:a=>a<0?{k:w,x:mez(mez(-.13,.02,mima),o[0],b),y:mez(mez(.34,.46,mima),o[1]+.008,b),z:mez(mez(.26,.30,mima),o[2]-.055,b),rx:-1.62,rz:.10,forma:b>.5?'cuenco':'reposo',fuera:.55,alza:-.45}:{k:w,x:.20,y:.27,z:.22,rx:-1.0,forma:'reposo',fuera:.9,alza:-.3}})
   return 'idle'},
  encuadrar(q,dt){const al=K.camera.aspect<1,f=s.fase==='feliz';if(s.cam==null){s.cam=M.despejado(G.p.x,G.p.z,gy+PI-.42,2.3);}
   M.encuadre({x:mez(K.p.x,G.p.x,.72)+(cena&&!al?.10:0),z:mez(K.p.z,G.p.z,.72),y:al?.46:f?.41:.42,giro:s.cam,alto:al?.16:.12,dist:f?(al?2.3:1.80):(al?2.6:1.98),fov:al?46:40,dt,k:f?2.4:4.4})},
  cerrar(){esc.cerrar();M.cuerpo(null);if(cena)M.pose(ALBA,null);K.lente();G.calma();G.cab=0;G.ocio=true;if(G.postura==='come'||G.postura==='pie')G.postura='sienta'}
 }
}
// ── Su vida ──
const alto=(M,q)=>q.y??M.suelo(...q.baja)+q.alto
const sube=(n,al)=>{const {G,M}=j,q=SITIOS[n];G.salta(q.x,alto(M,q),q.z,{dur:.44,arco:.34,al(){descansa(n);al?.()}})}
function descansa(n){const {G}=j,q=SITIOS[n];G.calma();G.ocio=true;G.postura='pan';j.n=n;j.f='arriba';j.t=0;G.meta=q.g;Object.assign(G.C,{cuelga:q.cuelga,barre:q.cuelga?.8:.3,parpa:.5})}
function coloca(n){const {G,M}=j,q=SITIOS[n];G.ve(true);G.pon(q.x,alto(M,q),q.z,q.g,'pan');descansa(n)}
function baja(al){const {G}=j,q=SITIOS[j.n];j.f='baja';j.t=0;G.calma();G.ocio=false;G.postura='arquea';G.C.boca=.7;G.C.parpa=.8;j.M.luego(.85,()=>{if(j.f!=='baja')return;G.calma();G.salta(q.baja[0],j.M.suelo(...q.baja),q.baja[1],{dur:.40,arco:.16,al(){G.postura='sienta';G.ocio=true;j.f='espera';j.t=0;j.lejos=0;al?.()}})})}
// Al susto: se eriza, bufa y sale pitando al otro sitio. Con tiza en las patas, por si acaso.
function huye(M,r){
 const {G,K}=j,a=j.f==='arriba',o=1-j.n,ruta=j.n?[...DE_UNO_A_OTRO].reverse():DE_UNO_A_OTRO,q=SITIOS[o];j.f='huye';r.e.datos.f=(r.e.datos.f||0)+1;r.e.datos.s=o;G.calma();G.ocio=false;Object.assign(G.C,{eriza:1,orejas:-1,pupila:1,boca:.8,cola:.95});G.postura='arquea';G.ojo=()=>K.p;G.di('bufido');G.tiza=26
 const corre=()=>{G.ojo=null;Object.assign(G.C,{eriza:.6,boca:0});G.anda(...q.baja,{v:4.4,ruta,al(){sube(o,()=>{G.di('miau',{tono:1.2,fuerza:.8});r.guarda()})}})}
 M.luego(.48,()=>{if(j.f!=='huye')return;if(a){const b=SITIOS[1-o].baja;G.salta(b[0],M.suelo(...b),b[1],{dur:.36,arco:.24,al:corre})}else corre()})
 r.sus=(r.sus||0)+1;M.luego(.7,()=>M.dice('yo',M.elige(['¡Espera, Percebe!','¡No, no, no!','Vaya, qué susto le he dado.']),{dur:1.5}))}
function vigila(dt,M,e,r){
 const {G,K}=j,d=hypot(G.p.x-K.p.x,G.p.z-K.p.z),v=K.motion.speed,corre=(v>3.3||K.enBici&&v>2.4)&&d<4.3;j.t+=dt
 if(j.f==='arriba'){G.g+=M.vuelta(G.meta-G.g)*(1-exp(-7*dt));const ve=d<8;G.ojo=ve?()=>K.player.head.getWorldPosition(v2):null;if(ve){G.C.orejas=.9;G.C.parpa=0;G.C.pupila=lim(1-d/8,.1,1);G.ocio=false}else{G.C.orejas=.3;G.C.parpa=.6;G.ocio=true}
  if(corre){huye(M,r);return}
  if(d<3.4&&!K.activo&&v<3){j.ce=(j.ce||0)+dt;if(j.ce>.5){j.ce=0;baja(()=>G.di('miau',{fuerza:.7}))}}else j.ce=0}
 else if(j.f==='espera'){if(corre){huye(M,r);return}if(!G.ruta&&!G.salto&&!K.activo){const g=atan2(K.p.x-G.p.x,K.p.z-G.p.z);G.g+=M.vuelta(g-G.g)*(1-exp(-5*dt));G.ojo=()=>K.player.head.getWorldPosition(v2);if(d<.62){const a=g+PI+.5;v1.set(G.p.x+sin(a)*.8,G.p.y,G.p.z+cos(a)*.8);if(!M.choca(v1,G.p.y+.1,.16))G.anda(v1.x,v1.z,{v:.9})}}
  j.lejos=d>7?(j.lejos||0)+dt:0;if(j.lejos>3&&!G.ruta&&!G.salto){const q=SITIOS[j.n];j.f='sube';G.anda(...q.baja,{v:1,al:()=>sube(j.n)})}}
 // Detrás de ti. Si echas a correr, se planta y protesta.
 else if(j.f==='sigue'){if(v>3.4&&d>2.4){if(!j.para){j.para=true;G.di('miau',{tono:.9});G.va=false}G.postura='sienta';G.ojo=()=>K.p;G.vel=M.hacia(G.vel,0,9,dt)}else{if(j.para&&v<2.6)j.para=false;if(!j.para){G.sigue(dt);G.C.cola=1;G.C.gancho=1;if(!G.va){G.ojo=()=>K.player.head.getWorldPosition(v2);if((j.q=(j.q??2.5)-dt)<0){j.q=5+4*random();if(d<1.7){j.f='roza';G.roza(()=>{if(j.f==='roza')j.f='sigue'})}}}else{G.ojo=null;if((j.mi=(j.mi??4)-dt)<0){j.mi=5+5*random();G.di(random()<.5?'trino':'miau',{tono:1.05+.15*random(),fuerza:.6})}}}}}
}
// A la mesa: Alba se agacha con la lata y el gato echa a correr.
function crearLlegada(M,r){
 const {K}=M,{G}=j,b=M.vecino(ALBA),s={t:0},g=atan2(PLATO.x-CASA.x,PLATO.z-CASA.z),yo=[PLATO.x-1.15,PLATO.z+.30],x0=K.p.x,z0=K.p.z
 return {s,cine:true,despeja:1,tecla(){},
  avanzar(dt){const t=s.t+=dt,u=suave(t/.8);K.p.x=mez(x0,yo[0],u);K.p.z=mez(z0,yo[1],u);K.p.y=M.suelo(K.p.x,K.p.z);if(t<.8&&hypot(x0-yo[0],z0-yo[1])>.3)K.anda(1.6,dt);M.mirar(mez(b.p.x,PLATO.x,suave((t-1.2)/.4)),mez(b.p.z,PLATO.z,suave((t-1.2)/.4)),1-exp(-8*dt))
   if(!s.a){s.a=true;Object.assign(b.orden||M.mandar(ALBA,{}),{ruta:null,rumbo:g,fijo:true,espera:true,mira:{x:PLATO.x,z:PLATO.z}});M.dice(ALBA,'¡Percebe! ¡Te ha traído!',{dur:1.5});M.humor(ALBA,{alegria:1})}
   // Alba deja la lata en el suelo.
   const w=suave((t-.9)/.45)*(1-suave((t-2.2)/.5)),d=M.dist(PLATO,b.p);if(w>.001||t<1){j.lata.visible=t>.75;M.pose(ALBA,{agacha:.92*w,inclina:.60*w,nuca:.12*w,cara:{contenta:.9},mano:q=>q<0?{k:suave((t-.7)/.25)*(1-suave((t-1.85)/.3)),x:mez(-.12,-.02,w),y:mez(.80,.12,w),z:mez(.30,d-.02,w),rx:-1.5,forma:'plato',fuera:.6,alza:-.4}:null})}else if(!s.p){s.p=true;M.pose(ALBA,null)}
   if(t<1.62){const m=M.mano(ALBA,0);if(j.lata.parent!==m){m.add(j.lata);j.lata.position.set(0,-.085,.05);j.lata.rotation.set(1.5,0,0)}}else if(!s.d){s.d=true;pon_lata(M);M.sonar('lataSuelo',{x:PLATO.x,z:PLATO.z});M.motas({x:PLATO.x,y:M.suelo(PLATO.x,PLATO.z)+.04,z:PLATO.z},{n:6,color:'#d9c9a6',vel:.3,sube:.2,dur:.5,tam:.02,crece:2,alfa:.5})}
   if(t>1.35&&!s.g){s.g=true;G.calma();G.ocio=false;j.f='cena';G.di('miau',{tono:1.25});G.anda(PLATO.x+.240,PLATO.z-.01,{v:2.6,ruta:[[PLATO.x-.1,PLATO.z-.38]],al(){G.postura='come'}})}
   if(s.g&&G.quieto){G.g+=M.vuelta(-PI/2-G.g)*(1-exp(-10*dt));if(!s.q)s.q=t}
   if(s.q&&t>s.q+.45&&t>2.7){M.pose(ALBA,null);G.g=-PI/2;const m=crearMimos(M,{r,cena:true,al:()=>r.fin({oro:!e_(r).z&&!e_(r).f,marca:(e_(r).z||0)})});K.soltar();r.suma();j.f='cena';Object.assign(b.orden,{accion:'idle',fijo:true});K.motor(m,'');m.abrir()}
   return 'idle'},
  encuadrar(q,dt){const al=K.camera.aspect<1,y=M.suelo(PLATO.x,PLATO.z),t=s.t,c=suave((t-1.2)/1.2);M.camara(al?[PLATO.x-mez(3.1,2.7,c),y+mez(1.45,1.05,c),PLATO.z-mez(1.15,1.25,c)]:[PLATO.x-mez(1.1,.55,c),y+mez(1.25,.66,c),PLATO.z-mez(2.9,2.15,c)],[PLATO.x+(al?.25:mez(-.05,.12,c)),y+mez(al?.80:.85,al?.55:.46,c),PLATO.z],{fov:al?52:46,dt,k:4})},
  cerrar(){K.lente();if(r.e.n<2&&r.activa){M.pose(ALBA,null);j.f='sigue'}}}
}
const e_=r=>r.e.datos,pon_lata=M=>{M.K.scene.attach(j.lata);j.lata.position.set(PLATO.x,M.suelo(PLATO.x,PLATO.z)+.004,PLATO.z);j.lata.rotation.set(0,.12,0);j.lata.visible=true}
// ── Cuando ya es de casa ──
const TARDE={x:PLATO.x-.10,z:PLATO.z-.45}
function vive(dt,M){
 const {G,K}=j,d=hypot(G.p.x-K.p.x,G.p.z-K.p.z),tarde=K.dia>.5,q=SITIOS[0];j.t+=dt
 if(!G.root.visible||j.f==='nada'){G.ve(true);if(tarde){G.pon(TARDE.x,M.suelo(TARDE.x,TARDE.z),TARDE.z,-PI/2,'pan');j.f='casa'}else coloca(0);j.tarde=tarde;return}
 if(j.tarde!==tarde&&d>30){j.tarde=tarde;j.f='nada';return}
 if(j.f==='arriba'){G.g+=M.vuelta(G.meta-G.g)*(1-exp(-7*dt));const ve=d<6;G.ojo=ve?()=>K.player.head.getWorldPosition(v2):null;G.C.parpa=ve?.25:.7;G.C.orejas=.5}
 else if(j.f==='casa'){G.ojo=d<4?()=>K.player.head.getWorldPosition(v2):null}
 else if(j.f==='amigo'){G.sigue(dt);G.C.cola=1;G.C.gancho=1;j.am-=dt;if(j.am<0||d>9){j.f='vuelve';G.calma();const a=tarde?[TARDE.x,TARDE.z]:q.baja;if(hypot(a[0]-G.p.x,a[1]-G.p.z)<16)G.anda(...a,{v:1.1,al(){if(tarde){G.postura='pan';j.f='casa'}else sube(0)}});else j.lejos=true}}
 else if(j.f==='vuelve'&&!G.ruta&&!G.salto&&d>14)j.f='nada'}
function mimar(M,r){
 const {G,K}=j,ya=()=>{const a=atan2(G.p.x-K.p.x,G.p.z-K.p.z),b=M.dist(G.p)
  // Se pone de lado, justo delante de tus pies.
  const X=K.p.x+sin(a)*.62,Z=K.p.z+cos(a)*.62;j.f='mimo';G.calma();G.anda(X,Z,{v:.9,al(){G.g=a+PI/2;K.ocupada||entra()}});M.luego(2.2,()=>{if(j.f==='mimo'&&!K.activo&&M.dist(G.p)<1.8)entra()})},
  entra=()=>{if(j.dentro||K.activo)return;j.dentro=true;G.g=atan2(G.p.x-K.p.x,G.p.z-K.p.z)+PI/2;const m=crearMimos(M,{r,tope:3,al(){j.dentro=false;j.f='amigo';j.am=24;G.migas.length=0}});const c=m.cerrar;m.cerrar=()=>{c();j.dentro=false;if(j.f==='mimo'){j.f='amigo';j.am=8}};K.motor(m,'');m.abrir()}
 if(j.f==='arriba')baja(ya);else ya()}
const dibujaGato=(d,x,y,k,o={})=>d.en(x,y,k,d=>{
 // Gris, a rayas, con la pechera blanca. `come` baja la cabeza al plato.
 const G='#aeb0b4',R='#6b6a72';d.raya(o.cola||'M22 -10Q48 -16 42 -44Q40 -56 50 -56',G,{g:9}).linea(o.cola2||'M20 -6Q53 -12 47 -44Q45 -52 51 -52M25 -15Q42 -20 37 -44Q35 -61 51 -60')
 d.forma('M-20 0Q-24 -36 0 -38Q28 -36 28 0Z',G).forma('M-17 0Q-18 -26 -6 -28Q4 -24 4 0Z','#fffdf6',{linea:false}).raya('M12 -32Q16 -24 13 -16M21 -26Q24 -18 21 -10',R,{g:4.4})
 d.ovalo(-5,-50,21,17.5,G).forma('M-24 -56L-26 -76L-10 -65Z',G).forma('M2 -66L15 -76L15 -56Z',G).raya('M-10 -67L-9 -59M-3 -68L-3 -60M4 -66L3 -59',R,{g:3.6}).ovalo(-7,-42.5,10.5,8,'#fffdf6',{linea:false})
 if(o.duerme)d.linea('M-18 -51Q-14 -47 -10 -51M-1 -51Q3 -47 7 -51');else d.punto(-13,-51,2.7).punto(3,-51,2.7);d.forma('M-8.6 -45.4L-3.4 -45.4L-6 -42Z','#e58a86',{linea:false}).linea('M-6 -42Q-10 -37 -13 -40M-6 -42Q-2 -37 1 -40M-17 -43L-31 -46M-17 -40L-31 -39M5 -43L19 -46M5 -40L19 -39',{g:1.2}).linea('M-13 0L-13 -8M-2 0L-2 -8',{g:1.3})})
const sardinas=(d,x=32,y=34,k=1)=>d.en(x,y,k,d=>{d.forma('M-26 -4Q-26 -13 -16 -13L16 -13Q26 -13 26 -4L26 8Q26 17 16 17L-16 17Q-26 17 -26 8Z','#ef5a48').forma('M-22 -3Q-22 -9 -15 -9L15 -9Q22 -9 22 -3Q22 4 15 4L-15 4Q-22 4 -22 -3Z','#f3c04a');for(const a of [-6,1])d.forma(`M-15 ${a}Q0 ${a-6} 13 ${a}L18 ${a-3}L18 ${a+3}L13 ${a}Q0 ${a+5} -15 ${a}Z`,'#9db3c6');d.raya('M-28 -16L-28 8','#c6d0d8',{g:7}).linea('M-32 -17L-32 9M-24 -17L-24 9M-28 -19L-22 -27')})
export default {
 id:'gato',titulo:'A cenar, Percebe',de:ALBA,donde:'La entrada, junto a recepción',picto:'gato',semilla:83,meta:3,pasos:3,manual:true,espera:true,siempre:true,menos:true,
 puesto:{x:CASA.x,z:CASA.z,rumbo:CASA.rumbo},llama:'¡Percebeee! ¡La cena!',
 pide:[{t:'¿Has visto a Percebe? No es de nadie, pero cena conmigo.',g:'asoma'},{t:'Ha pisado las tizas. ¡Mira qué rastro!',g:'senala'},{t:'Acércale la mano cuando no te mire. Y no corras, que se va.',g:'acaricia'}],
 recuerda:(M,e)=>e.n?'¡Ya lo oigo maullar!':e.datos.f?'Si corres, se asusta. Despacito.':'Sigue las huellas de tiza.',gesto:'acaricia',alegria:'aplaude',
 escribe:m=>m?m+(m===1?' zarpazo':' zarpazos'):'Ni un zarpazo',dato:e=>e.marca===0?'Ni un zarpazo':'',
 icono:d=>dibujaGato(d,30,58,.74),
 paso:(d,i)=>i===0?O.huella(d,32,30,1.35):i===1?(dibujaGato(d,41,57,.70),d.forma('M-3 33Q12 20 21 24Q27 25 25 29L15 32Q10 40 -3 43Z','#f6c49a')):sardinas(d,32,34,1.0),
 dibujo:d=>{cielo(d,C.tarde,.44);sol(d,270,44);pino(d,44,196,1.45);suelo(d,'#efdcb6',.58);seto(d,250,150,120,34)
  monigote(d,'yo',{x:96,y:214,h:112,cara:'sonrisa',agacha:12,mi:[-24,-26],md:[40,-30],gira:.6});monigote(d,ALBA,{x:262,y:212,h:122,cara:'risa',mi:[-26,-42],md:[24,-30],gira:-.5});dibujaGato(d,172,214,1.12,{duerme:true});sardinas(d,216,212,.62);for(const [x,y,c] of [[18,226,'#ff9ec4'],[44,232,'#7fc4ea'],[66,226,'#ffd23a']])d.ovalo(x,y,4.6,3.6,c,{linea:false}).punto(x-4,y-5,1.6,c).punto(x,y-6.4,1.6,c).punto(x+4,y-5,1.6,c)},
 musica:{aire:'vals',ritmo:108,acordes:'F Dm Bb C',timbre:'acordeon',melodia:'C5 1, F5 .5, G5 .5, A5 1, G5 .5, F5 .5, D5 1, F5 1, E5 .5, D5 .5, C5 1, F5 2'},
 preparar(M,e,r){j={M,K:M.K,G:crearPercebe(M.K,M),H:crearHuellas(M.K,M),lata:lata(M),n:0,f:'nada',t:0};j.lata.visible=false;j.G.pisa=(a,b,g)=>j.H.echa(a,b,g)
  j.toca=M.sitio({x:0,z:-999,r:2.5,prio:-1.6,altura:.55,texto:'Acariciar a Percebe',icono:'gato',permite:()=>e2(r)===2&&['arriba','casa','amigo'].includes(j.f)&&!M.K.activo,usa:()=>mimar(M,r)})},
 restaurar(M){j.f='nada';j.G.ve(false);pon_lata(M)},
 empezar(M,e,r,vuelve){
  const {G,K}=j;r.sus=0;if(!vuelve)e.datos={s:0};if(e.n>=2)e.n=1;j.lata.visible=false
  if(e.n>=1){G.ve(true);const a=K.rumbo+PI;G.pon(K.p.x+sin(a)*1.4,M.suelo(K.p.x,K.p.z),K.p.z+cos(a)*1.4,K.rumbo,'sienta');G.migas.length=0;j.f='sigue'}
  else{coloca(e.datos.s|0);j.H.rastro(RASTRO);if(e.datos.s){const a=[SITIOS[0].baja,...DE_UNO_A_OTRO,SITIOS[1].baja];j.H.rastro(a)}}
  r.mano=M.sitio({x:0,z:-999,r:2.7,prio:-3,altura:.6,texto:'Acercar la mano',icono:'gato',permite:()=>r.activa&&e.n===0&&j.f==='espera'&&j.t>.35&&!G.salto&&!G.ruta,usa:()=>{const m=crearMano(M,r);K.motor(m,'');m.abrir()}})},
 tick(dt,M,e,r){
  const {G,K}=j;G.tick(dt);if(!K.activo)vigila(dt,M,e,r);r.mano.x=G.p.x;r.mano.z=j.f==='espera'?G.p.z:-999
  if(e.n===1&&(j.f==='sigue'||j.f==='roza')&&!K.activo&&K.enSuelo&&!K.enBici&&hypot(K.p.x-CASA.x,K.p.z-CASA.z)<3.4&&hypot(G.p.x-CASA.x,G.p.z-CASA.z)<6.5&&!M.hablaCon()){j.f='cena';M.desdeAqui();K.motor(crearLlegada(M,r),'')}},
 fondo(dt,M,e,r){if(!j||e.estado!==2)return;j.toca.x=j.G.p.x;j.toca.z=j.G.p.z;if(!j.K.activo||j.f!=='nada')vive(dt,M);if(j.G.root.visible&&M.dist(j.G.p)<70)j.G.tick(dt)},
 objetivo:(M,e)=>M.K.activo?null:e.n?{x:CASA.x,z:CASA.z,nombre:'Alba'}:j.f==='huye'?null:{x:SITIOS[j.n].baja[0],z:SITIOS[j.n].baja[1],nombre:SITIOS[j.n].nombre},
 acabar(M,e,r,bien){r.mano?.quitar();r.mano=null;M.pose(ALBA,null);M.cuerpo(null);if(bien){j.f='casa';j.tarde=M.K.dia>.5;j.G.ocio=true}else{j.G.ve(false);j.f='nada';M.quitar(j.lata)}},
 despues(M){j.f='amigo';j.am=14;j.G.migas.length=0},
 limpiar(M){if(!j)return;j.G.ve(false);j.f='nada';j.H.borra();M.quitar(j.lata)}
}
const e2=r=>r.e.estado
