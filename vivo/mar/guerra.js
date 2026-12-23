// La guerra de agua. Se carga con las manos dentro del agua y se suelta: cuanto más cargado, más agua. A quien le
// das mientras carga se queda a medias, y a ti igual. Y cuando más animado está, viene la grande: o la saltas, o
// sales de ella sentada en la arena, echando agua por la boca y con sombrero.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {enPantalla} from '../ratos/agua.js'
import {HACER} from '../bichos/especies.js'
import {salpicar,di} from '../gente/oficios/mar.js'
import {calar,CALADO} from './calado.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a=0,b=1)=>max(a,min(b,v)),tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
// Cargar del todo, cuándo sale el agua de las manos, cuándo llega, cuánto dura el gesto y cuánto hay que mojar.
const LLENA=.55,SALE=.09,LLEGA=.27,TIRA=.48,BASTA=4.6,HONDO=.55,BOTE=.80
const BLANCA=['#ffffff','#eafcff','#c9f1ff']
let escena=null
// Tiras de alga mojada que caen por la cara, cada una con su largo y su onda.
const mojada=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,side:T.DoubleSide})
export function sombreroAlgas(M){return M.prop('Sombrero de algas',({sumar})=>{
 const V=['#2f6b3a','#4a8f3f','#28583a','#6aa648','#356f45']
 // La mata, revuelta, y las tiras: anchas, rizadas por los bordes y con la punta afilada.
 for(let i=0;i<15;i++){const a=i*2.4,r=.045*Math.sqrt(i);sumar(new T.SphereGeometry(.080,12,8).scale(1.25,.42,.95).rotateZ(.5*sin(i*3.1)).rotateY(a),V[i%5],sin(a)*r,.400-.09*r*r/.03+.016*(i%3),cos(a)*r-.02)}
 for(let i=0;i<11;i++){
  // Por delante, cortas: que se le vean los ojos.
  const a=i/11*2*PI+.28,frente=max(0,cos(a)),largo=(.24+.17*((i*7)%5)/4)*(1-.62*frente),w=.066+.030*((i*3)%4)/3,g=new T.PlaneGeometry(w,1,4,20),p=g.attributes.position
  for(let k=0;k<p.count;k++){const l=p.getX(k)/w*2,u=.5-p.getY(k),s=u*(.46+largo),o=min(1,s/.46)*1.40,cae=max(0,s-.46),R=.402*sin(o)+.022*sin(cae*19+i)+.014*l*l*sin(s*46+i*2),y=.050+.362*cos(o)-cae,af=a+.12*sin(s*8+i*1.7),afina=(1-.86*sv((u-.62)/.38))*(1+.14*sin(s*34+i));p.setXYZ(k,sin(af)*R+cos(af)*l*w*.5*afina,y,cos(af)*R*.95-sin(af)*l*w*.5*afina)}
  g.computeVertexNormals();sumar(g,V[(i*2)%5])}
},mojada)}

export function crearGuerra(K,M,dos,{al,ola}={}){
 // dos[0] es quien queda a la izquierda de la pantalla: mirando al mar, la x crece hacia allí.
 dos=[...dos].sort((a,b)=>b.q.x-a.q.x);const jefe=dos.find(o=>o.q.jefe)||dos[0],mar=M.mar,cx=(dos[0].q.x+dos[1].q.x)/2,Z=mar.orilla(cx),x0=K.p.x,z0=K.p.z,zP=Z+HONDO
 const esc=escena||=crearEscena(K,{clase:'jGuerra',salir:()=>K.soltar()}),alta=()=>K.camera.aspect<1
 const s={fase:'va',t:0,T:0,k:0,cargando:false,pide:false,meta:0,lado:-1,tira:-1,fz:0,cala:-1,da:0,rec:0,n:0,llenas:0,sig:1.6,turno:random()*2|0,salto:-1,alto:0,giro:0,mira:.0},cara={ceja:0,contenta:0,aprieta:0,pasma:0,cierra:0,risa:0,hincha:0,sesga:0,bizca:0}
 const pasa=f=>{s.fase=f;s.t=0},pon=(o,dt,k=12)=>{for(const n in cara)cara[n]=M.hacia(cara[n],o[n]||0,k,dt)},yoSoy={p:K.p,moja:o=>recibe(o)},v1=new T.Vector3()
 let alga=null,bicho=null
 const ocupado=o=>o.s.calado>=0||o.s.k>=0
 // A quién, si no se dice: a quien esté cargando; si no, a quien no acabe de recibir.
 const auto=()=>{for(const i of [0,1])if(dos[i].s.k>=0&&dos[i].s.k<.36)return i;const L=[0,1].filter(i=>dos[i].s.calado<0);return L.length===1?L[0]:1-s.meta}
 function carga(i){
  if(s.fase==='mira')return brinca();if(s.fase!=='juega'||s.cargando||s.tira>=0&&s.tira<.30||s.cala>=0&&s.cala<.42)return
  s.cargando=true;s.pide=s.lleno=false;s.k=.001;s.meta=i;s.lado=i?1:-1;M.sonar('olita',{fuerza:.7,tono:1.2})}
 const descarga=()=>{if(s.cargando)s.pide=true}
 function brinca(){if(s.salto>=0)return;s.salto=0;M.sonar('zas',{fuerza:.5,tono:.9});mar.gotas(K.p.x,K.p.z,.4,8)}
 // El agua sale de las manos y cruza.
 function lanza(){s.fz=.34+.66*sv((s.k-.28)/.72);s.k=0;s.cargando=s.pide=false;s.tira=0;s.n++;if(s.fz>.9)s.llenas++}
 function sale(){
  const f=s.fz,b=dos[s.meta],g=atan2(b.p.x-K.p.x,b.p.z-K.p.z),x=K.p.x+sin(g)*.40,z=K.p.z+cos(g)*.40,D=M.dist(b.p),y=mar.altura(x,z)
  mar.gotas(x,z,.62+.42*f,9+15*f|0,g,.5+.5*f);mar.onda(x,z,.14+.10*f,1.3,.8,.9,.10+.18*f)
  M.motas({x,y:y+.10,z},{n:14+30*f|0,color:BLANCA,vel:1.15,dir:[sin(g)*D*2.9,cos(g)*D*2.9],sube:2.3+.9*f,cae:7.6,roza:.9,dur:.62,tam:.014+.009*f,crece:1.2,suave:.12,ancho:.08+.18*f,alfa:.95})
  if(f>.5)M.motas({x,y:y+.12,z},{n:16*f|0,color:['#f4feff','#d9f6fb'],vel:.9,dir:[sin(g)*D*2.6,cos(g)*D*2.6],sube:1.9,cae:4.2,roza:1.6,dur:.46,tam:.085,crece:1.9,suave:1,ancho:.14,alfa:.55})
  M.sonar(f>.55?'chof':'charco',{fuerza:.6+.5*f,tono:1.12-.22*f});M.golpe(.012+.04*f);if(f>.9&&!M.quieto)M.camaraLenta(.35,.07)}
 function acierta(i,f){
  const o=dos[i],q=o.s;if(q.calado>=0&&q.calado<.3)return;const corta=q.k>=0&&q.k<.42,tapa=!corta&&f<.85&&random()<.34;q.k=-1
  if(tapa){q.tapa=.8;q.hy=random()<.5?-1:1;q.rie=1.1}else{q.calado=0;q.fuerte=.5+.6*f}
  const y=o.p.y+o.actor.altura*.82,g=o.actor.root.rotation.y;M.motas({x:o.p.x+sin(g)*.14,y,z:o.p.z+cos(g)*.14},{n:14+14*f|0,color:BLANCA,vel:1.7+.8*f,sube:1.5+.8*f,cae:7,roza:.8,dur:.5,tam:.015,crece:.9,suave:.1,ancho:.10,alfa:.95});mar.onda(o.p.x,o.p.z,.16,1.1,.8,.8,.12*f)
  M.sonar('charco',{x:o.p.x,z:o.p.z,fuerza:.8+.4*f,tono:1.1});s.da+=f*(corta?1.35:tapa?.5:1);if(!tapa){M.sonar('risita',{x:o.p.x,z:o.p.z,tono:1.05+.2*i,fuerza:.8});if(corta||f>.8)di(o,M.gentio.G,'fria',9)}}
 function recibe(o){
  if(s.fase!=='juega')return;if(s.cargando&&!s.pide){s.cargando=false;s.k=0}
  s.cala=0;s.rec++;s.ladoGolpe=o===dos[0]?1:-1;K.mojar(1);M.golpe(.06);M.sonar('chof',{fuerza:.8});enPantalla(M,alta()?9:13)
  M.motas({x:K.p.x,y:K.p.y+1.05,z:K.p.z+.12},{n:18,color:BLANCA,vel:1.6,sube:1.5,cae:7,roza:.8,dur:.5,tam:.014,crece:.9,suave:.1,ancho:.12,alfa:.95});if(s.rec===1||random()<.25)M.dice('yo',M.elige(['¡Ay!','¡Uy, qué fría!','¡Ahora verás!']),{dur:.9})}
 // Atacan por turnos; con la cosa animada, los dos a la vez.
 function piensa(dt){
  if((s.sig-=dt)>0)return;const lento=mez(.40,.58,lim(s.da/BASTA));let o=dos[s.turno];if(ocupado(o)){s.turno=1-s.turno;o=dos[s.turno];if(ocupado(o)){s.sig=.25;return}}
  salpicar(o,yoSoy,lento);s.turno=1-s.turno;s.sig=mez(2.3,1.45,lim(s.da/BASTA))*(.8+.4*random())
  if(s.da>1.8&&random()<.30){const b=dos[s.turno];M.luego(.16,()=>{if(K.activo?.motor===yo&&s.fase==='juega'&&!ocupado(b))salpicar(b,yoSoy,lento)});s.sig+=.5}}
 const puestos=(a,d)=>dos.forEach((o,i)=>{const x=cx+(i?-a:a);o.dest=[x,mar.orilla(x)+d]})
 function llama(){// Se quedan mirando atrás: viene la grande.
  pasa('mira');s.cargando=s.pide=false;s.k=0;const f=s.llega-K.t;for(const o of dos){o.s.k=-1;o.s.tapa=0;o.mira={x:o.p.x*.3+cx*.7,z:Z+14}}M.luego(.55,()=>{if(K.activo?.motor!==yo||s.fase!=='mira')return;di(dos[1-(s.turno&1)],M.gentio.G,'ola',2);M.sonar('risita',{x:dos[0].p.x,z:dos[0].p.z,tono:1.25})})}
 // De cabeza y de espaldas, entre la espuma, hasta la arena.
 function revuelca(){
  pasa('revuelca');esc.ensenaSi(null);s.salto=-1;K.mojar(1);M.golpe(.16);if(!M.quieto)M.camaraLenta(.35,.12);M.sonar('chof',{fuerza:1.3,tono:.7});M.sonar('charco',{fuerza:1.2,tono:.75});M.sonar('burbujas',{fuerza:1.4});enPantalla(M,alta()?14:22);mar.chapuzon(K.p.x,K.p.z,.9)
  alga=sombreroAlgas(M);alga.visible=false;K.player.head.add(alga);s.muelle=new M.Bote(0,11,.16);s.muelle2=new M.Bote(0,9,.16)
  bicho=HACER.cangrejo();bicho.root=bicho.carne.malla;bicho.root.name='Cangrejo del sombrero';bicho.root.visible=false;bicho.root.scale.setScalar(1.25);K.player.head.add(bicho.root)}
 const espuma=(x,z,n,k=1)=>M.motas({x,y:max(mar.altura(x,z),M.suelo(x,z))+.06,z},{n,color:['#ffffff','#f2fdff'],vel:.9*k,sube:1.1*k,cae:2.4,roza:2.2,dur:.62,tam:.095*k,crece:1.9,suave:1,ancho:.30*k,alfa:.62})
 const yo={s,dos,escena:esc,despeja:1,
  abrir(){jefe.e.manda=true;puestos(alta()?.74:1.02,1.42);for(const o of dos){o.s.k=-1;o.mira=K.p;o.s.rie=1}esc.abrir({pulsa:r=>carga(abs(r.x)<.12?auto():r.x<0?0:1),suelta:descarga,tecla:t=>{if(/^(KeyA|ArrowLeft)$/.test(t))carga(0);else if(/^(KeyD|ArrowRight)$/.test(t))carga(1);else if(/^(Space|Enter|KeyE)$/.test(t))carga(auto())},levanta:descarga});M.desdeAqui();s.g0=K.rumbo},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt,o={agacha:0,inclina:0,nuca:0,giro:0,cara};s.T+=dt;let quiere=0
   if(s.fase==='va'){const d=hypot(cx-x0,zP-z0),D=max(.35,min(1.5,d/2.6)),u=sv(t/D);p.x=mez(x0,cx,u);p.z=mez(z0,zP,u);K.anda(d>.1&&u<1?min(2.6,d/D):0,dt);quiere=d>.5&&u<.8?atan2(cx-x0,zP-z0):0;pon({contenta:1.2,ceja:.6,risa:.5},dt);if(t>=D){pasa('juega');M.sonar('risita',{fuerza:.8});s.g0=0}}
   else if(s.fase==='juega'||s.fase==='mira'){
    p.x=cx;p.z=zP;const b=dos[s.meta],g=atan2(b.p.x-cx,b.p.z-zP),al=s.cala,bo=sin(s.T*7.2);let k=0,w=0,fin=0
    if(s.fase==='juega'){piensa(dt);if((s.da>=BASTA||t>40)&&!s.llega)s.llega=K.t+mar.grande(cx,zP,{alto:2.3,tras:3});if(s.llega&&s.llega-K.t<2.9&&s.tira<0)llama();esc.ensenaSi(s.cargando||s.tira>=0?null:s.n<2?'toca':s.llenas<1?'manten':null,dt,s.n<2?.9:1.6)}
    if(s.cargando){s.k=min(1,s.k+dt/LLENA);if(s.k>=1&&!s.lleno){s.lleno=true;M.golpe(.008);M.sonar('gotita',{tono:1.2})}if(s.pide&&s.k>=.28)lanza()}
    if(s.tira>=0){const a=s.tira,b=s.tira+=dt;if(a<SALE&&b>=SALE)sale();if(a<LLEGA&&b>=LLEGA){acierta(s.meta,s.fz);if(s.fz>.92){const m=1-s.meta;M.luego(.06,()=>acierta(m,.5))}}w=sv((b-.02)/.13);fin=1-sv((b-.30)/(TIRA-.30));k=1-sv(b/.12);if(b>=TIRA)s.tira=-1}
    else k=sv(s.k*1.25)
    quiere=(s.cargando||s.tira>=0?g*.72:0);const L=s.lado,z=w*fin,lista=(1-max(k,z)),tiembla=s.lleno&&s.cargando?.012*sin(s.T*38):0
    // Las manos entran en el agua por un lado y salen por delante, hacia arriba.
    Object.assign(o,{agacha:.90*k+.16*lista+.10*z+.02*bo*lista,inclina:.56*k+.12*lista-.10*z,nuca:-.36*k-.05*lista,giro:L*.46*k-L*.46*z,cadera:L*.16*k-L*.12*z,ladea:-L*.08*k,fondo:.05*z,
     mano:q=>{const x=mez(L*.20+q*.085,-L*.05+q*.12,w),y=mez(.27+tiembla,1.02,w),zz=mez(.14,.44,w),m=max(k,z);return {k:1,x:mez(q*(.27+.03*sin(s.T*5+q)),x,m),y:mez(.60+.03*bo*q,y,m),z:mez(.24,zz,m),rx:mez(-.5,mez(.55,-1.9,w),m),forma:w>.5||m<.4?'abierta':'cuenco',fuera:.9,alza:mez(-.5,-.2,m)}}})
    let car=s.cargando?{sesga:.8,contenta:1.1,aprieta:.35*s.k}:s.tira>=0?{risa:.9,contenta:1.4,ceja:.6}:{contenta:1.1,ceja:.35,risa:.25+.25*sin(s.T*2)}
    if(al>=0){// Te han dado.
     s.cala+=dt/CALADO;const c=calar(o,al,s.T,s.ladoGolpe);car=c.cara;if(c.sacude>.4&&(s.go=(s.go||0)-dt)<0){s.go=.04;const a=s.T*44;M.motas({x:p.x+(random()-.5)*.3,y:p.y+1.15,z:p.z},{n:2,color:BLANCA,vel:1.5,sube:.7,cae:6,dur:.45,tam:.016,suave:0,ancho:.06,alfa:.9,dir:[sin(a),cos(a)*.4]})}if(s.cala>=1)s.cala=-1}
    p.y=M.suelo(cx,zP)
    if(s.fase==='mira'){
     const f=s.llega-K.t,ve=sv((t-.25)/.35);quiere=0;car=f>1.5?{ceja:1.1*ve,contenta:.6}:{pasma:.9*sv((1.5-f)/.4),ceja:1.2,contenta:.4};esc.ensenaSi(f<1.35&&s.salto<0?'toca':null,dt,.02)
     // Las rodillas se le van doblando según llega.
     const c=sv((1.3-f)/.9)*(s.salto<0?1:0);o.agacha=.12+.30*c+.02*bo;o.inclina=.06+.10*c;o.nuca=-.06;o.giro=0;o.mano=k=>({k:.9,x:k*mez(.26,.34,c),y:mez(.62,.74+.03*sin(s.T*19+k),c),z:mez(.22,.12,c),rx:-1.2,forma:'abierta',fuera:1})
     for(const [i,q] of dos.entries())if(!q.salto&&mar.falta(q.p.x,q.p.z)<.24&&f<1.6){q.salto=true;q.s.salta=0;q.s.rie=2;M.luego(.42,()=>{mar.chapuzon(q.p.x,q.p.z,.55);espuma(q.p.x,q.p.z,6)})}
     if(s.salto>=0){const a=s.salto,b=s.salto+=dt/BOTE,v=sin(PI*lim(b));s.alto=4*lim(b)*(1-lim(b))*.56;p.y+=s.alto;o.agacha=.30*(1-sv(b/.10))+.24*sv((b-.86)/.10);o.inclina=-.06*v;o.nuca=-.10*v;o.pies=[{y:.10*v,z:-.08*v,punta:.7*v},{y:.14*v,z:-.12*v,punta:.7*v}];o.mano=k=>({k:1,x:k*.34,y:mez(.70,1.42,v),z:.08,rx:-2.7,forma:'abierta',fuera:1,alza:.2});car={risa:1,contenta:1.6,ceja:.8}
      if(b>=1){s.salto=-1;s.alto=0;mar.chapuzon(cx,zP,.4);M.sonar('charco',{fuerza:.8});M.golpe(.02);if(s.libre){fin_(true)}}}
     else s.alto=0
     if(f<=0&&!s.libre){if(s.alto>.13){s.libre=true;espuma(cx,zP,10,1.1);mar.chapuzon(cx,zP,.8);M.sonar('chof',{fuerza:1,tono:.85});enPantalla(M,6);M.dice('yo','¡¡Yujuuu!!',{dur:1.3});if(!M.quieto)M.camaraLenta(.4,.16)}else revuelca()}}
    pon(car,dt,al>=0?22:13)}
   else if(s.fase==='revuelca')sombrerazo(t,dt,o,p)
   else{// fin: levantarse y a otra cosa
    const u=sv(t/.45);if(s.sienta){o.vuelco=0;o.eje=0;o.sube=-.34*(1-u);o.pies=[-1,1].map(q=>({x:q*.02,z:.36*(1-u),y:.34*(1-u)}));o.agacha=.35*sin(PI*min(1,t/.6))}pon({contenta:1.4,risa:.8},dt);p.y=M.suelo(p.x,p.z);if(t>.75&&!s.ya){s.ya=true;M.luego(0,()=>{if(K.activo?.motor===yo)K.soltar()});M.gesto('yo',s.libre?'viva':'risa',1.6)}quiere=s.sienta?s.gs:0}
   s.giro+=M.vuelta(quiere-s.giro)*(1-exp(-13*dt));K.rumbo=s.fase==='va'?K.rumbo+M.vuelta(quiere-K.rumbo)*(1-exp(-12*dt)):s.giro
   M.cuerpo(o);return 'idle'},
  encuadrar(q,dt){
   const v=alta(),r=s.fase==='revuelca'||s.sienta;s.vu=M.hacia(s.vu||0,r&&(s.sienta||s.t>.12)?1:0,3.4,dt);const m=s.fase==='mira'?1:0;s.le=M.hacia(s.le||0,m,2,dt)
   // De espaldas a la orilla mientras se juega; al salir de la ola, de frente: hay que ver ese sombrero.
   const w=sv(s.vu);s.al=M.hacia(s.al||0,s.sienta?1:0,4,dt);const z=mez(Z+(v?1.05:.95),K.p.z+.05,w);M.encuadre({x:mez(cx,K.p.x,w),z,y:mez(mez(v?.86:.80,.86,s.le),(v?.54:.74)+.24*s.al,w)-K.p.y+M.suelo(cx,zP),giro:mez(.05,PI-.06,w),alto:mez(mez(v?.34:.30,.20,s.le),.13,w),dist:mez(mez(v?4.4:3.25,v?4.8:3.8,s.le),(v?3.4:2.85)+.35*s.al,w),fov:mez(v?50:42,v?46:40,w),dt,k:3.6})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();jefe.e.manda=false;for(const o of dos){o.dest=o.mira=null;o.s.senala=0;o.salto=false}M.quitar(alga);M.quitar(bicho?.root);alga=bicho=null;s.sienta=false
   if(s.fase==='revuelca'&&K.p.z>Z-1.2)K.p.z=Z-.4;K.p.y=M.suelo(K.p.x,K.p.z)}
 }
 return yo
 function fin_(bien){pasa('fin');al?.(bien);if(bien){di(dos[1],M.gentio.G,'otra',2);for(const o of dos){o.s.rie=2;o.mira=K.p}}}
 function sombrerazo(t,dt,o,p){
  const z1=Z-.62,u=sv(t/.92),hu=tramo(t,.02,.14,.62,.92);s.z0??=p.z;p.x=cx+.10*sin(t*5)*(1-u);p.z=mez(s.z0,z1,u);p.y=M.suelo(p.x,p.z)
  // Una vuelta entera de espaldas, y sentada.
  s.gs=0;const si=sv((t-.66)/.26);o.vuelco=-2*PI*sv(t/.90);o.eje=.46*(1-si);o.sube=-.20*hu-.34*si+.05*tramo(t,.90,.98,1.0,1.16);o.pies=[-1,1].map(q=>({x:q*(.05*si+.10*hu),z:.36*si+.26*hu*sin(t*11+q),y:.34*si+.22*hu,punta:-.25*si}))
  const tos=tramo(t,1.22,1.34,1.80,1.96),mirar=tramo(t,2.35,2.55,3.35,3.5),sac=tramo(t,3.55,3.62,4.05,4.15),W=sin(t*46)
  o.inclina=.10*si-.05*tos+.10*sac;o.nuca=-.12*tos-.20*mirar+.10*sac;o.vuelve=.44*sac*W-.60*tos;o.tuerce=.16*mirar*sin(t*3)+.10*sac*W;o.giro=.16*sac*W
  o.mano=q=>{const h=hu,m=q<0?mirar:0;return m>.02?{k:1,x:-.17,y:mez(.42,1.00,m),z:mez(.10,.12,m),rx:-2.7,forma:'abierta',fuera:1}:{k:1,x:q*mez(.30,.42,h),y:mez(.44,.90+.2*sin(t*13+q),h),z:mez(-.04,.1,h),rx:mez(.4,-1.6,h),forma:'abierta',fuera:1}}
  pon(t<.95?{cierra:1,hincha:1}:t<1.9?{hincha:tos>.5?.5:1.2,ceja:.7,pasma:0}:t<2.35?{ceja:.9,pasma:.25,contenta:.2}:t<3.5?{ceja:1.1,bizca:0,contenta:.7,pasma:.12}:t<4.15?{cierra:1,aprieta:.4}:{risa:1,contenta:1.6},dt,18)
  if(t<.95&&(s.es=(s.es||0)-dt)<0){s.es=.07;espuma(p.x,p.z+.1,5,1.15);mar.gotas(p.x,p.z+.2,.7,5)}
  // La ballena.
  if(tos>.35){const c=K.player.head.localToWorld(v1.set(0,-.085,.30)),g=K.rumbo-.60*tos;s.ch=(s.ch||0)+dt*70;while(s.ch>1){s.ch--;M.motas({x:c.x,y:c.y,z:c.z},{n:1,color:BLANCA,vel:.12,dir:[sin(g)*11,cos(g)*11],sube:1.35,cae:6.8,roza:.2,dur:.7,tam:.017,crece:1.1,suave:0,ancho:.01,alfa:.95})}if(!s.pito){s.pito=true;M.sonar('chorrito',{fuerza:1.3})}}
  // El sombrero: cuelga con su peso, y arriba, quien vivía dentro.
  if(alga){alga.visible=t>.45;const a=M.vuelta(o.vuelve||0);s.muelle.va(-(o.nuca||0)*.5,dt);s.muelle2.va(-a*.55,dt);if(!s.gol&&t>.95){s.gol=true;s.muelle.v=2.6;s.muelle2.v=1.4;M.sonar('charco',{fuerza:.6,tono:.8})}
   if(!s.vuela){alga.rotation.set(s.muelle.x*.5,s.muelle2.x*.4,s.muelle2.x*.35)}
   const c=bicho.root,sa=sv((t-1.95)/.30);if(!s.vuela){c.visible=t>1.9;c.position.set(.03,.352+.075*sa,.02);c.rotation.set(-.10,.25+.35*sin(t*1.6),.06*sin(t*7));bicho.pose({t,v:0,paso:0,alerta:sa,pinza:t>2.2?1:0,entierra:0,lado:1})}
   if(!s.cl&&t>2.2){s.cl=true;M.sonar('pincitas',{fuerza:1});di(dos[0],M.gentio.G,'gorro',2)}if(!s.cl2&&t>2.8){s.cl2=true;M.sonar('pincitas',{fuerza:.8,tono:1.15})}
   if(!s.vuela&&t>3.78){// Sacudida, y cada uno por su lado.
    s.vuela=true;M.sonar('zas',{fuerza:.8});M.sonar('sacudida',{fuerza:.6});const A=alga,C=bicho;for(const m of [A,C.root])K.scene.attach(m);const pa=A.position.clone(),pc=C.root.position.clone(),va={x:.9,y:2.6,z:2.1},vc={x:-.9,y:2.9,z:.9};let pl=false,pt=false
    M.anima(3.2,(u,dt)=>{// El alga cae al agua; el cangrejo, de pie, y se va de lado.
     if(!pl){va.y-=8.2*dt;pa.x+=va.x*dt;pa.y+=va.y*dt;pa.z+=va.z*dt;A.rotation.x+=5*dt;A.rotation.z+=3*dt;const w=mar.altura(pa.x,pa.z);if(pa.y<w-.30){pl=true;mar.chapuzon(pa.x,pa.z,.25);M.sonar('charco',{x:pa.x,z:pa.z,fuerza:.7});A.rotation.set(0,1,0)}A.position.copy(pa)}else A.position.y-=dt*.22
     const y=max(M.suelo(pc.x,pc.z),-.2);if(!pt){vc.y-=8.2*dt;pc.x+=vc.x*dt;pc.y+=vc.y*dt;pc.z+=vc.z*dt;C.root.rotation.set(0,C.root.rotation.y+7*dt,0);if(pc.y<=y){pt=true;pc.y=y;M.sonar('patita',{x:pc.x,z:pc.z})}C.pose({t:u*3.2,v:0,paso:0,alerta:1,pinza:1,lado:1})}else{C.paso=(C.paso||0)+dt*5;pc.x-=dt*.75;pc.z+=dt*.55;pc.y=M.suelo(pc.x,pc.z);C.root.rotation.set(0,PI/2+.63+PI/2,0);C.pose({t:u*3.2,v:1,paso:C.paso,alerta:.4,pinza:0,lado:1});if(mar.altura(pc.x,pc.z)>pc.y+.05)C.root.visible=false}C.root.position.copy(pc)},()=>{M.quitar(A);M.quitar(C.root)});alga=bicho=null}}
  // Los dos vienen corriendo a reírse.
  if(!s.vienen&&t>.9){s.vienen=true;for(const [i,q] of dos.entries()){const l=i?-1:1,x=cx+l*1.15;q.dest=[x,Z-.35];q.mira=K.p;q.s.rie=4;q.s.k=-1;M.luego(.95+.12*i,()=>{if(K.activo?.motor===yo)q.dest=[cx+l*(alta()?.56:.86),Z-1.02+.10*i]});M.luego(1.45+.35*i,()=>{if(K.activo?.motor===yo)q.s.senala=1});M.sonar('risita',{x,z:Z,tono:1.05+.18*i})}}
  if(t>.9&&t<4.2)for(const q of dos)q.s.rie=max(q.s.rie,1.2)
  if(t>4.35){for(const q of dos)q.s.senala=0;s.sienta=true;fin_(false)}}
}
