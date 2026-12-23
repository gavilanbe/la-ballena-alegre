// Clavar las chapas: la izquierda la pone, la derecha da el mazazo. Cada golpe, una nota y otro trozo pintado.
// Con la última, que es el ojo, la ballena se despierta. Y luego está el grifo.
import * as T from 'three'
import {chapa3D} from '../../../coleccion.js'
import {TONADA} from '../chapas.js'
import {sv,mz,tramo,pose,dos} from '../escenas.js'
import {hueco,RADIO,CENTRO,H} from './tabla.js'
import {BOCA,GRIFO} from './chorro.js'
import {CUANTAS} from './dibujo.js'
const {sin,cos,min,max,abs,exp,PI,sqrt,atan2,hypot}=Math
// Se pone a la izquierda del agujero y se gira hacia él: así el brazo de la maza queda del lado de la cámara y el golpe se lee entero.
const ATRAS=1.02,GOLPE=.085,SIGUE=.165,GIRO=-.80,AL_LADO=-.33
const UP=new T.Vector3(0,1,0)
let molde=null
const maza=M=>molde?molde.clone():(molde=M.prop('Maza de clavar piquetas',({tubo,bola,sumar})=>{tubo('#c99b5d',.0115,[0,0,-.050],[0,0,.205],10);bola('#b98a4d',0,0,-.052,.0135,.0135,.009);tubo('#2c2f36',.036,[0,-.048,.215],[0,.048,.215],18);tubo('#3b3f48',.030,[0,-.054,.215],[0,.054,.215],18);sumar(new T.TorusGeometry(.0125,.004,8,18),'#e6c83f',0,0,.176)}),molde.clone())
const nota=(M,i,o={})=>M.sonar('kalimba',{tono:2**((TONADA[i]-76)/12),...o})

export function escenaClavar(K,M,L){
 const {A,tabla:t,chorro}=L,capas=L.capas(),de=min(CUANTAS,M.V.mural),n=min(CUANTAS,capas.length),cuantas=n-de,ultima=n===CUANTAS
 const rx=cos(A.g),rz=-sin(A.g),fx=sin(A.g),fz=cos(A.g),F=new T.Vector3(fx,0,fz),D=new T.Vector3(rx,0,rz)
 // De la tabla al mundo: a la derecha de quien la mira, desde el suelo, hacia fuera.
 const P=(x,y,o)=>[A.x+x*rx+o*fx,A.y+y,A.z+x*rz+o*fz],pisa=(x,o)=>{const [X,,Z]=P(x,0,o);K.p.set(X,M.suelo(X,Z),Z)}
 const alto=i=>CENTRO+hueco(i)[1],lejos=y=>.33+.05*sv((.80-y)/.4)
 const mz0=maza(M),G=new T.Group();G.add(mz0);G.visible=false;K.capa.add(G)
 const c=new T.Vector3(),d0=new T.Vector3(),d=new T.Vector3(),s1=new T.Vector3(),gr=new T.Vector3(),x1=new T.Vector3(),m1=new T.Matrix4(),q1=new T.Quaternion(),w=new T.Vector3()
 let S=null,X=hueco(de)[0]+AL_LADO,Y=alto(de),th=ATRAS*.6,ph=0,j=0,tj=0,golpe=-1,dado=false,cola=0,imp=9,cap=null,izq=[.20,.70,.10],acabado=false,capH=null,hombro=0
 const i=()=>de+j
 const suelta=()=>{if(cap){K.capa.remove(cap);cap=null}}
 function contacto(){dado=true;imp=0;const k=i(),h=capas[k];t.clava(k,h);t.golpe(1);t.onda(k,.55);for(const o of [k-1,k+1])t.onda(o,.22);suelta();M.V.mural=k+1
  M.sonar('mazo',{tono:.96+.05*((k*5)%3)});nota(M,k,{delay:.012});if((k+1)%7===0||k===CUANTAS-1){nota(M,k,{tono:2**((TONADA[k]-83)/12),delay:.02,fuerza:.5});M.sonar('palma',{delay:.16,fuerza:.5})}
  K.golpe(.006);const [x,y]=hueco(k);t.punto(x,y,.05,w);M.motas(w,{n:9,color:['#e6d2a4','#c9a36a','#f7ecd0'],vel:.55,sube:.35,cae:2.4,roza:2.2,dur:.45,tam:.013,crece:1.2,suave:.5,ancho:.05,alfa:.9})}
 // La maza, en su sitio exacto al dar y en la mano el resto del tiempo.
 function llevaMaza(){
  const k=min(i(),CUANTAS-1),[hx,hy]=hueco(min(k,n-1)),yh=alto(min(k,n-1)),b=th/ATRAS,el=mz(mz(-.30,.84,sv((yh-.34)/.75)),.95,b);t.punto(hx,hy,.030,c)
  d0.copy(D).multiplyScalar(sqrt(1-el*el)).addScaledVector(UP,el);d.copy(d0).multiplyScalar(cos(th)).addScaledVector(F,sin(th));s1.copy(F).multiplyScalar(-cos(th)).addScaledVector(d0,sin(th))
  gr.copy(c).addScaledVector(F,.060).addScaledVector(d0,-.215).addScaledVector(F,.25*b).addScaledVector(UP,(.36-.20*sv((yh-.6)/.5))*b).addScaledVector(D,(.13+.08*sv((yh-.6)/.4))*b);return gr}
 const cuerpoDe=y=>({agacha:sv((1.02-y)/.52),inclina:.05+.50*sv((.86-y)/.52)})
 const vistaDe=()=>{const [hx,hy]=hueco(min(i(),n-1));t.punto(hx,hy,.03,w);return M.vista(w.x,w.y,w.z)}
 const lado=S0=>S0.alta?[1.72,1.50]:[1.50,.92]
 const cam=(s)=>{const [a,o]=lado(s),y=mz(.42,1.02,sv((Y-.3)/.85));return {ojo:P(X+.24+a,y+.30,o),mira:P(X+.12,mz(Y,.92,.55),.18),fov:s.alta?54:48,k:3.2}}
 const frente=(s,l=1)=>s.alta?{ojo:P(.24*l,1.46,6.3),mira:P(.18*l,1.0,0),fov:60,k:2.6}:{ojo:P(-.35*l,1.32,3.45),mira:P(.16*l,.86,0),fov:46,k:2.6}
 const saca={dur:.62,salta:9,v:22,toma:(t0,s)=>cam(s),hace(t0){const k=tramo(t0,0,.20,.30,.46);if(t0>.20&&!G.visible){G.visible=true;M.sonar('saco',{fuerza:.5,tono:1.1})}hombro=1-sv((t0-.24)/.30);return {...mezcla(cuerpoDe(Y),{agacha:0,inclina:.05},1-sv((t0-.1)/.4)),giro:-.22*k,vista:vistaDe(),cara:{ceja:.5,contenta:.7},mano:z=>z<0?derecha(max(k,hombro)):null}}}
 const mezcla=(a,b,f)=>({agacha:mz(a.agacha,b.agacha,f),inclina:mz(a.inclina,b.inclina,f)})
 // La derecha: hacia el mango de la maza o, con `h`, por encima del hombro.
 function derecha(h=0){const g=llevaMaza(),b=th/ATRAS,[a,y,z]=M.enMi(g.x,g.y,g.z);return pose(mz(a-.012,-.15,h),mz(y-.020-.03*b,1.20,h),mz(z-.052+.03*b,-.09,h),mz(-1.42-.95*b,-3.5,h),0,mz(.10,0,h),'barra',.95+.25*b,.55*b+.2*h)}
 function izquierda(dt){const k=min(i(),n-1),[hx,hy]=hueco(k);t.punto(hx,hy,.045,w);const [a,y,z]=M.enMi(w.x,w.y,w.z),va=dado||acabado||tj<.07;const m=va?[.21,mz(.70,.60,cuerpoDe(Y).agacha),.12]:[a+.040,y-.012,z-.088];const f=1-exp(-(va?20:24)*dt);for(let q=0;q<3;q++)izq[q]+=(m[q]-izq[q])*f;return pose(izq[0],izq[1],izq[2],-1.45,-.30,0,'pinza',.9,-.1)}
 const clava={pide:'toca',tras:.75,calla:()=>tj<.8,hasta:()=>acabado&&tj>.16,v:44,toma:(t0,s)=>cam(s),con:{},
  toca(){cola=min(1,cola+1)},
  hace(t0,dt,s){
   tj+=dt;imp+=dt
   if(acabado){th+=(ATRAS*.8-th)*(1-exp(-9*dt))}
   else if(golpe<0){th+=(ATRAS-th)*(1-exp(-17*dt));if(tj>.20&&(cola>0||s.pulsado&&tj>.36)){cola=0;golpe=0;clava.de=th}}
   else{golpe+=dt;if(golpe<GOLPE)th=clava.de*(1-(golpe/GOLPE)**2.4);else{if(!dado){th=0;contacto()}th=.62*sv((golpe-GOLPE)/(SIGUE-GOLPE))}
    if(golpe>=SIGUE){j++;tj=0;golpe=-1;dado=false;if(j>=cuantas)acabado=true}}
   // La siguiente chapa sale del bolsillo.
   if(!cap&&!acabado&&!dado&&tj>.05){capH=capas[i()];cap=chapa3D(capH);cap.scale.setScalar(RADIO/.194);K.capa.add(cap)}
   const k=min(i(),n-1),mX=hueco(k)[0]+AL_LADO,mY=alto(k),dx=(mX-X)*(1-exp(-10*dt));X+=dx;Y+=(mY-Y)*(1-exp(-11*dt));ph+=abs(dx)/.15*PI;pisa(X,lejos(Y));if(abs(mX-X)>.03)K.anda(min(1.2,abs(dx)/dt*.5),dt)
   const B=cuerpoDe(Y),e=exp(-imp*15),q=min(1,abs(mX-X)/.05),punta=sv((Y-1.06)/.16),carga=golpe<0?sv(tj/.25):1
   return {agacha:B.agacha+.05*e,inclina:B.inclina+.07*e-.03*carga*(golpe<0?1:0),giro:.05*carga-.16*e,nuca:.05*e,vuelve:-.20,vista:vistaDe(),cara:{saca:golpe<0?1.5:.3,cierra:.9*exp(-imp*imp*420),aprieta:.5*e,ceja:golpe<0?-.25:.5,contenta:.55+.5*exp(-imp*3)},
    pies:[{y:.05*q*max(0,sin(ph)),punta:.55*punta},{y:.05*q*max(0,-sin(ph)),punta:.55*punta}],mano:z=>z<0?derecha():izquierda(dt)}},
  sigue(t0,dt){
   if(cap){const k=i(),[hx,hy]=hueco(k);t.punto(hx,hy,.040,c);M.mano('yo',1).getWorldPosition(w);w.addScaledVector(F,-.080).addScaledVector(D,-.02);const f=sv((tj-.11)/.09);cap.position.lerpVectors(w,c,f);cap.rotation.set(0,A.g,t.gira(k),'YXZ');cap.visible=tj>.05}
   ponMaza()}}
 // Agarrada a la muñeca de verdad; al dar, el sitio exacto.
 function ponMaza(h=hombro,z=0){
  const g=llevaMaza().clone(),b=th/ATRAS;M.mano('yo',0).getWorldPosition(w);if(h>.01||z){const r=K.rumbo,a=new T.Vector3(sin(r),0,cos(r));w.addScaledVector(UP,.03);d.copy(a).multiplyScalar(-.55).addScaledVector(UP,.80).normalize();s1.copy(a).multiplyScalar(-.8).addScaledVector(UP,-.55).normalize();G.position.copy(w)}
  else{w.addScaledVector(F,-.052);G.position.lerpVectors(w,g,.9*(1-b)**1.5)}
  x1.crossVectors(s1,d).normalize();s1.crossVectors(d,x1);m1.makeBasis(x1,s1,d);G.quaternion.setFromRotationMatrix(m1);G.updateMatrixWorld(true)}
 // Dos pasos atrás, a ver cómo va quedando.
 const mira={dur:3.0,salta:.8,v:12,toma:(t0,s)=>frente(s,mira.l),entra(s){mira.x=X;const l=mira.l=ultima||X>-.15?1:-1;mira.a=1.02*l;mira.u=max(.55,abs(mira.a-X)/1.35);hombro=0;L.guarda();if(!ultima)K.avisa('La ballena · '+n+' de '+CUANTAS,2.6)},
  hace(t0,dt,s){const k=sv(t0/mira.u),l=mira.l,x=mz(mira.x,mira.a,k),o=mz(lejos(Y),1.22,k);if(k<1){pisa(x,o);K.anda(-.9*sin(PI*k),dt)}s.mira=A.g+PI+mz(GIRO,1.02*l,k)+1.35*l*sv((t0-1.55)/.40);const h=sv((t0-.15)/.35),g=tramo(t0,1.0,1.12,1.22,1.40)
   if(t0>1.12&&s.una('guarda')){M.sonar('saco',{fuerza:.6})}if(t0>1.16)G.visible=false
   return {inclina:-.03*k,nuca:.09*tramo(t0,2.1,2.2,2.24,2.38)+.07*tramo(t0,2.42,2.5,2.54,2.7),cadera:.10*k,lado:.018*k,vista:t0<1.5?M.vista(...P(-.1,.85,0)):null,cara:{contenta:1.4*k,ceja:.8*k,tararea:t0<1.5?.6:0},mano:z=>z<0&&t0<1.45?derecha(max(h,g)):pose(z*.215,.745,.02,-.5,z*-1.2,z*.5,'reposo',1.3,0)}},
  sigue(){if(G.visible)ponMaza(1,1)}}
 const E={empieza(s){S=s},x:P(X,0,lejos(Y))[0],z:P(X,0,lejos(Y))[2],bx:A.x,bz:A.z,g:A.g+PI+GIRO,despeja:2.2,pasos:[saca,clava,mira,...(ultima?final(K,M,L,{P,pisa,A,G}):[])],
  llegando:()=>({vista:vistaDe(),cara:{ceja:.6,contenta:.7}}),
  fin(){suelta();K.capa.remove(G);t.pon(L.puestas());L.cierra()}}
 return E
}

// La ballena entera: la tonada le corre por las chapas, algo hace gluglú, y alguien tiene que abrir el grifo.
export function final(K,M,L,{P,pisa,A}={}){
 const {tabla:t,chorro}=L,w=new T.Vector3(),F=new T.Vector3(sin(A.g),0,cos(A.g));P||=(x,y,o)=>[A.x+x*cos(A.g)+o*sin(A.g),A.y+y,A.z-x*sin(A.g)+o*cos(A.g)]
 const va=(a,b,k)=>pisa(mz(a[0],b[0],k),mz(a[1],b[1],k)),hacia=(a,b)=>{const p=P(a[0],0,a[1]),q=P(b[0],0,b[1]);return atan2(q[0]-p[0],q[2]-p[2])},NORTE=A.g+PI
 // De dónde sale, en los ejes de la tabla.
 const aqui=()=>{const x=K.p.x-A.x,z=K.p.z-A.z;return [x*cos(A.g)-z*sin(A.g),x*sin(A.g)+z*cos(A.g)]}
 const LLAVE=[1.90,.58],BAJO=[BOCA[0],.345],CULO=[BOCA[0]+.03,1.12],FIESTA=[1.00,1.24],CANTO=CENTRO+H/2+.012,EN=P(BOCA[0],0,1)
 const cara=(o=w,y=-.03,z=.24)=>{K.player.head.updateWorldMatrix(true,false);return K.player.head.localToWorld(o.set(0,y,z))}
 const suena=(id,o)=>M.sonar(id,{x:EN[0],z:EN[2],y:1.2,...o})
 let en=[1.02,1.22],u=0,vuelta=0,glu=0,corre=0
 // Que la cara quede siempre delante de la boquilla, se eche como se eche.
 const centra=dt=>{K.player.head.getWorldPosition(w);corre=max(-.18,min(.18,corre+(BOCA[0]-((w.x-A.x)*cos(A.g)-(w.z-A.z)*sin(A.g)))*(1-exp(-9*dt))));return pisa(BAJO[0]+corre,BAJO[1])}
 // Los críos que anden cerca vienen corriendo: primero se ríen y luego se meten debajo.
 const SITIOS=[[-.24,1.06],[1.78,1.10]]
 const lejos=i=>hypot(K.gente[i].p.x-A.x,K.gente[i].p.z-A.z)
 function vienen(){for(const i of [0,4,7,9,13,17,22].filter(i=>lejos(i)<22).sort((a,b)=>lejos(a)-lejos(b))){if(L.crios.length>1)break;const suelta=M.prestar(i);if(suelta)L.crios.push({i,suelta})}
  L.crios.forEach((o,n)=>{const [x,,z]=P(SITIOS[n][0],0,SITIOS[n][1]);M.luego(.5+.3*n,()=>L.crios.includes(o)&&M.ir(o.i,x,z,{v:3.7,mira:{x:EN[0],z:EN[2],y:1.9},al:()=>chapotean(o)}))})}
 const chapotean=o=>{if(!L.crios.includes(o))return;M.gesto(o.i,M.elige(['viva','lluvia','viva','risa']),2.2);M.luego(2.3+.5*Math.random(),()=>chapotean(o))}
 // Sentada de culo en la pinaza, con las piernas por delante. k: cuánto.
 const culada=(k,o={})=>({agacha:1.62*k,inclina:-.30*k,nuca:.12*k,...o,pies:[{z:.52*k,punta:-1.35*k,x:-.05*k},{z:.27*k,punta:-.40*k,x:.05*k}]})
 return [
  {dur:4.1,salta:1.2,v:12,toma:(t0,s)=>s.alta?{ojo:P(.24,1.46,6.3-.07*t0),mira:P(.18,1.0,0),fov:60,k:2}:{ojo:P(-.30+.03*t0,1.28,3.45-.05*t0),mira:P(.20,.86,0),fov:46,k:2},
   entra(){for(let i=0;i<CUANTAS;i++)M.luego(.30+i*.115,()=>{t.onda(i,.9);M.sonar('kalimba',{tono:2**((TONADA[i]-76)/12),fuerza:.9});if(i%7===6)M.sonar('kalimba',{tono:2**((TONADA[i]-88)/12),fuerza:.5})});M.luego(3.72,()=>{suena('burbujas',{tono:.72,fuerza:1.1});t.onda(CUANTAS-1,1.6);t.golpe(.22)})},
   hace(t0,dt,s){s.mira=NORTE+2.35;const f=t0*8.7,b=1-sv((t0-3.3)/.3),g=sv((t0-3.78)/.18);return {cadera:.16*sin(f)*b,lado:.030*sin(f)*b,ladea:-.06*sin(f)*b,nuca:-.04,giro:-.20*g,vuelve:-.55*g,vista:g>.1?M.vista(...P(BOCA[0],1.3,0)):null,cara:{contenta:1.4*(1-g),ceja:.8+.9*g,tararea:b,pasma:.7*g},mano:dos(.20,.98+.03*abs(sin(f))*b,.24,-2.0,-.5,-.2,'abierta',1.1,.1)}}},
  // ¿Y ese grifo?
  {dur:1.95,salta:.6,v:13,entra(){en=aqui()},toma:(t0,s)=>s.alta?{ojo:P(.80,1.22,3.8),mira:P(1.34,.86,.2),fov:58,k:3}:{ojo:P(.72,1.10,2.95),mira:P(1.28,.82,.2),fov:48,k:3},
   hace(t0,dt,s){const k=sv((t0-.72)/1.05);if(k>0){va(en,LLAVE,k);K.anda(1.35*sin(PI*k),dt)}s.mira=k>.86?hacia(LLAVE,[GRIFO[0],GRIFO[2]]):k>0?hacia(en,LLAVE):NORTE-.55;return {nuca:-.05*(1-k)+.12*k,vista:M.vista(...P(...(t0<.35?[BOCA[0],1.5]:[GRIFO[0],.6]),.2)),ladea:.08*tramo(t0,.1,.3,.5,.7),cara:{arquea:1.2*(1-k),ceja:.9,contenta:.5,tuerce:.5*(1-k)}}}},
  // Está durísimo
  {pide:'manten',tras:.25,calla:s=>s.pulsado,v:16,toma:(t0,s)=>s.alta?{ojo:P(.80,1.02,2.0),mira:P(1.70,.66,.42),fov:52,k:4}:{ojo:P(.74,.92,1.66),mira:P(1.70,.68,.42),fov:46,k:4},hasta:()=>u>=1,entra(s){s.mira=hacia(LLAVE,[GRIFO[0],GRIFO[2]])},
   hace(t0,dt,s){const v=s.pulsado&&t0>.3?1:0,f=(u*3)%1,tira=v*(.35+1.2*sin(PI*f)**2);if(v)u=min(1,u+dt*tira/1.55);if((u*3|0)!==vuelta&&u>0){vuelta=u*3|0;M.sonar('chirria',{x:K.p.x,z:K.p.z,y:.6,tono:1+.10*vuelta})}chorro.gira(u)
    raizA(w,GRIFO,.062);const [a,y,z]=M.enMi(w.x,w.y,w.z),g=u*PI*3,q=sv(t0/.3);return {agacha:.66*q,inclina:.32*q+.07*tira,ladea:.09*sin(g)*v,giro:.10*sin(g)*v,nuca:-.10,vista:M.vista(w.x,w.y,w.z),cara:{aprieta:1.1*v,ceja:v?-.7:.3,saca:v?0:1.2,hincha:1.3*v,contenta:.4},mano:q=>q<0?pose(a+.012*cos(g)-.004,y+.090,z-.030+.012*sin(g),-.30,.75*sin(g),.12*sin(g),'pinza',1.0,.15):pose(.20,.50+.06*(1-sv(t0/.3)),.18,-.8,0,0,'reposo',1.1,0)}}},
  // Nada. Ni gota. Bueno, una.
  {dur:1.55,salta:.5,v:12,toma:(t0,s)=>s.alta?{ojo:P(1.20,1.22,4.6),mira:P(1.36,1.04,.1),fov:58,k:3}:{ojo:P(.62,1.12,2.75),mira:P(1.18,1.0,.1),fov:50,k:3},entra(s){chorro.gira(1);s.mira=hacia(LLAVE,[BOCA[0]+.2,.5]);M.luego(.62,()=>{raizA(w,BOCA);M.motas(w,{n:1,color:'#cfeefb',vel:.02,sube:.55,cae:5,roza:0,dur:.62,tam:.017,crece:1,suave:.1,ancho:0,alfa:1});suena('gotita',{tono:.8,fuerza:1.4});suena('gotita',{tono:.62,delay:.5,fuerza:.8})})},
   hace(t0){const r=sv(t0/.32);return {agacha:.66*(1-r),inclina:.32*(1-r),nuca:-.08*r,vista:M.vista(...P(BOCA[0],1.5,0)),ladea:-.10*r,cara:{arquea:1.3,ceja:.5,tuerce:1.1,sesga:.6},mano:q=>q>0?pose(mz(.20,.235,r),mz(.50,1.36,r)+.012*sin(t0*26)*r,mz(.18,.02,r),mz(-.8,-3.0,r),0,-.2,'abierta',1.1,.4):null}}},
  // Hasta allí…
  {dur:.95,salta:.3,v:14,entra(){en=aqui()},hace(t0,dt,s){const k=sv(t0/.90);va(en,BAJO,k);K.anda(1.55*sin(PI*k),dt);s.mira=k<.80?hacia(en,BAJO):NORTE;return {vista:M.vista(...P(BOCA[0],1.5,0)),nuca:-.10,cara:{arquea:1.1,ceja:.6}}}},
  // …y a pulso, a ver si está atascada. Se la ve por detrás de la tabla: primero solo los ojos.
  {dur:3.05,salta:9,v:20,corta:true,toma:(t0,s)=>{const k=sv((t0-1.25)/.45);return s.alta?{ojo:P(BOCA[0]-.012,mz(1.62,1.76,k),-1.06),mira:P(BOCA[0]-.004,mz(1.46,1.60,k),.15),fov:58,k:6}:{ojo:P(BOCA[0]-.012,mz(1.60,1.74,k),-.94),mira:P(BOCA[0]-.004,mz(1.50,1.62,k),.15),fov:46,k:6}},
   entra(s){s.mira=NORTE;M.luego(.24,()=>{suena('soga',{fuerza:1});t.peso(1)});M.luego(1.28,()=>suena('soga',{fuerza:.7,tono:1.1}))},
   hace(t0,dt,s){s.mira=NORTE;const a=sv((t0-.24)/.20),b=sv((t0-1.28)/.30),z=t0>2.45?.004*sin(t0*70):0,alto=.215*a+.02*tramo(t0,.36,.46,.46,.62)+.175*b;centra(dt);K.p.y+=alto
    chorro.bulto(.02+.965*min(1,t0/2.95)**1.25);if((t0*4.4|0)!==glu){glu=t0*4.4|0;suena('burbujas',{tono:.66+.40*t0/3,fuerza:.35+.8*t0/3})}if(t0>2.3)t.golpe(.05)
    const mira=t0<.62?[0,-.05]:t0<.92?[.55,0]:t0<1.22?[-.55,0]:[0,.55],p=sin(t0*9)*a
    return {firme:1,agacha:.34*tramo(t0,0,.12,.16,.26),inclina:.04+.30*b,nuca:.02+.40*b,vuelve:t0<1.22?mira[0]*.35:0,vista:mira,cara:{ceja:.9-.5*b+1.0*sv((t0-2.62)/.2),arquea:.9*b,pasma:.5+.9*sv((t0-2.62)/.2),bizca:3*sv((t0-1.75)/.3),bosteza:.25*sv((t0-2.6)/.2)},pies:[{punta:1.0*a,z:-.05*a+.05*p,y:.03*max(0,p)},{punta:1.0*a,z:-.02*a-.05*p,y:.03*max(0,-p)}],
     mano:q=>{const [X,Y,Z]=M.enMi(...P(BOCA[0]-q*mz(.262,.295,b),CANTO+mz(-.070,-.012,b),mz(.074,.058,b)+z));return pose(X,Y,Z,mz(-2.72,-1.95,b),0,q*-.10,'borde',1.15,.25)}}}},
  // Pues no.
  {dur:.34,salta:9,v:40,entra(){chorro.bulto(-1);chorro.abre();t.peso(0);suena('revienta',{fuerza:1.3});M.camaraLenta(.38,.34);K.golpe(.03);K.mojar(1)},
   hace(t0,dt){centra(dt);const k=sv((t0-.12)/.22);K.p.y+=.39+.05*k;chorro.tapa(cara());return {firme:1,inclina:.30-.55*k,nuca:.30-.95*sv(t0/.12),cara:{cierra:1,aprieta:1.2,hincha:2.6,pasma:.6,ceja:1.4},mano:q=>pose(q*mz(.18,.36,k),mz(1.05,1.30,k),mz(.30,.10,k),mz(-1.6,-2.8,k),0,q*-.4,'abierta',1.3,.6),pies:[{punta:.8,z:.10*k},{punta:.8,z:.04*k}]}},
   sigue(){M.motas(cara(),{n:7,color:['#f6fcff','#d6f0fb'],vel:1.7,sube:1.5,cae:6,roza:.6,dur:.40,tam:.0062,crece:1,suave:.25,ancho:.12,alfa:.9})}},
  // De culo en la pinaza, y a escupir como quien ella sabe.
  {dur:3.35,salta:2.4,v:26,corta:true,toma:(t0,s)=>{const k=sv((t0-1.0)/.8);return s.alta?{ojo:P(mz(-.35,-.15,k),mz(1.0,.72,k),mz(4.3,3.5,k)),mira:P(BOCA[0]-.02,mz(1.30,.86,k),.6),fov:60,k:4}:{ojo:P(mz(-.95,-.55,k),mz(.95,.62,k),mz(3.4,2.75,k)),mira:P(BOCA[0]-.12,mz(1.22,.80,k),.65),fov:mz(54,48,k),k:4}},
   entra(s){chorro.tapa(null);s.mira=NORTE;en=aqui();vienen()},
   hace(t0,dt,s){const k=min(1,t0/.40),y=(1-k)*.44+.42*k*(1-k),c=sv((k-.45)/.55),r=t0-.40,bote=r>0?.05*abs(sin(r*13))*exp(-r*6):0;va(en,CULO,k);K.p.y+=y+bote;s.mira=NORTE+mz(0,2.05,sv((t0-.02)/.55))
    if(r>0&&s.una('culo')){M.sonar('pinaCae',{fuerza:1.2});suena('chof',{fuerza:1.1});K.golpe(.022);const [x,,z]=P(CULO[0],0,CULO[1]);M.motas({x,y:K.p.y+.05,z},{n:18,color:['#dff3fb','#b58d5a','#8f6c42'],vel:1.5,sube:1.3,cae:6,roza:.8,dur:.5,tam:.014,crece:1,suave:.2,ancho:.2,alfa:.9})}
    const sa=tramo(r,.34,.44,.78,.92),W=sin(t0*44),ho=tramo(r,1.02,1.22,1.42,1.50),es=tramo(r,1.40,1.48,1.98,2.12),ri=sv((r-2.12)/.2);if(sa>.1&&s.una('sacude'))M.sonar('sacudida',{fuerza:.9})
    if(es>.4){if(s.una('escupe'))M.sonar('chorrito');s.pf=(s.pf||0)+dt*95;while(s.pf>1){s.pf--;M.motas(cara(w,-.118,.275),{n:1,color:['#eefaff','#c9ebf8','#ffffff'],vel:.20,sube:2.75,cae:7.4,roza:.05,dur:1.0,tam:.0115,crece:1,suave:.1,ancho:.010,alfa:.95})}}
    if(ri>.2&&s.una('ja'))M.sonar('risita',{fuerza:1.1})
    const q=culada(c,{ladea:.05*sin(t0*3)*ri});q.inclina=(q.inclina||0)+.10*sa+.03*sin(t0*17)*ri;q.nuca=(q.nuca||0)-.34*ho-.62*es-.10*ri+.03*sin(t0*17)*ri;q.vuelve=.42*sa*W;q.giro=.12*sa*W;q.vista=ho+es>.2?[0,-.35]:null
    q.cara={cierra:r<.86?1:r<1.02?.0:ho*.0+es*.55+ri*.8,aprieta:r<.3?1:.4*sa,pasma:r>.86&&r<1.02?.6:0,hincha:2.8*ho+1.2*es,ceja:.7,bosteza:.10*es,contenta:.4+1.1*ri,risa:ri,bizca:0}
    q.mano=h=>pose(h*mz(.42,.27,c),mz(1.28,.07,c),mz(.05,-.23,c),mz(-2.8,-.35,c),h*-.5*c,h*-.25,'abierta',1.2,.2);return q}},
  // Y ya que está…
  {dur:6.2,salta:2.0,v:14,entra(s){L.estrena();s.mio=true;en=aqui();M.sonar('musica-chapas1',{delay:.25,aparta:9});M.sonar('musica-chapas2',{delay:.25+32*60/216,aparta:5});const [x,,z]=P(.4,0,1);M.luego(.4,()=>M.gentio.jalea({x,z},13,{gesto:['viva','aplaude','lluvia'],dur:3.2,dice:M.elige(['¡Ole la ballena!','¡Agua!','¡Que llueve!'])}));M.corro({x,z},11,'viva',3)},
   toma:(t0,s)=>s.alta?{ojo:P(.62,1.02,5.9-.10*t0),mira:P(.76,1.50,.2),fov:62,k:2.2}:{ojo:P(-.70+.09*t0,.90,3.95-.10*t0),mira:P(.52,1.30,.25),fov:55,k:2.2},
   hace(t0,dt,s){const c=1-sv(t0/.42),k=sv((t0-.25)/.5),f=(t0-.5)*7.07,a=t0>.5?1:0,b=max(0,sin(f))*a;va(en,FIESTA,k);K.p.y+=.13*b;s.mira=mz(NORTE+2.05,NORTE+2*PI-PI-.35,sv(t0/.7))+(t0>3.0&&t0<3.9?2*PI*sv((t0-3.0)/.9):0);K.mojar(1)
    const o=c>.01?culada(c):{};return {...o,agacha:(o.agacha||0)+.10*max(0,-sin(f))*a,nuca:mz(-.30-.08*b,0,c),ladea:.07*sin(f*.5)*a,cadera:.12*sin(f*.5)*a,cara:{risa:1,contenta:1.5,ceja:.9,cierra:.45+.4*sin(t0*2),saca:t0>4.2?1.5:0},mano:q=>pose(q*mz(.34+.03*sin(f+q),.27,c),mz(1.24+.05*b,.07,c),mz(.06,-.23,c),mz(-2.9,-.35,c),0,q*-.45,'abierta',1.3,.7)}}}]
 function raizA(o,[x,y,z],sube=0){return t.raiz.localToWorld(o.set(x,y+sube,z))}
}
