// ── El paraguas del abuelo ── En seco va de bastón, y con las primeras gotas se abre para los dos, sin prisa ninguna.
const VEUS={ca:'Veus? I tu te’n reies.',de:'Siehst du? Und du hast gelacht.',es:'¿Ves? Y tú riéndote.'},X1=new T.Vector3(),Y1=new T.Vector3(),Z1=new T.Vector3(),B1=new T.Matrix4()
function conBaston(o,G){o.par=G.cuelga(o,X.paraguas('#31506f','#f0e4c8'),'raiz');o.pt=1.36*o.actor.altura/1.35;o.abierto=o.quiere=o.aviso=0;o.cierra=0;o.pa=[0,0,0];o.eje=[0,-1,0];o.punta=[-.25,0,.18];o.clava=null;o.vuela=-1;o.medio=.5;o.tp=0;bastonea(o,0,G)}
function bastonea(o,dt,G){
 const H=o.actor.altura/1.35,k=o.abierto,P=o.punta,q=o.p,g=o.actor.root.rotation.y,cg=cos(g),sg=sin(g),v=o.vel||0,s=o.pose.pisada,Z=.06+.5*v*o.medio
 // La punta se queda clavada mientras el cuerpo pasa, y vuela a la vez que el pie contrario.
 const clava=()=>{o.clava=[q.x+P[0]*cg+P[2]*sg,q.z-P[0]*sg+P[2]*cg];o.vuela=-1;P[1]=0},vuela=()=>{o.vuela=0;o.de=[P[0],P[2]]}
 o.tp+=dt;if(s){o.medio=max(.34,min(.7,mez(o.medio,o.tp,.5)));o.tp=0}
 if(k>0){o.clava=null;o.vuela=-1;P[0]=-.25*H;P[1]=0;P[2]=.18}
 else{
  if(!o.clava&&o.vuela<0){clava();if(dt)G.suena(o,'paloSuelo',{hasta:7,fuerza:.35,tono:1.25})}
  if(o.vuela<0){const x=o.clava[0]-q.x,z=o.clava[1]-q.z;P[0]=x*cg-z*sg;P[2]=x*sg+z*cg;const lejos=Math.hypot(P[0]+.25*H,P[2]-.12);if(lejos>.8){P[0]=-.25*H;P[2]=.16;clava()}else if(v>.12?s===-1||P[2]<-.26:lejos>.17)vuela()}
  else{o.vuela+=dt/(o.medio*.94);const u=sv(o.vuela);P[0]=mez(o.de[0],-.25*H,u);P[2]=mez(o.de[1],v>.12?Z:.16,u);P[1]=.055*sin(PI*min(1,o.vuela));if(o.vuela>=1||s===1&&o.vuela>.5){clava();if(o.d<7)G.suena(o,'paloSuelo',{hasta:7,fuerza:.28,tono:1.2+.1*random()})}}}
 // Del suelo al cielo por delante, y arriba se abre.
 const e=sv(k),arriba=sv(k/.64),hx=-.215*H+.25*(P[0]+.25*H),hy=.585*H+.35*P[1],hz=.095+.36*P[2],dx=P[0]-hx,dy=P[1]-hy,dz=P[2]-hz,l=Math.hypot(dx,dy,dz),a=mez(atan2(dy,dz),1.52,arriba),f=o.pose.fase||0
 o.pa[0]=mez(hx,.13,e);o.pa[1]=mez(hy,.80*H+.010*sin(2*f),e);o.pa[2]=mez(hz,.18,e)+.10*sin(PI*e)
 Y1.set(mez(dx/l,.07+.03*sin(o.t*1.2),arriba),sin(a),cos(a)).normalize();X1.set(1,0,0).addScaledVector(Y1,-Y1.x).normalize();Z1.crossVectors(X1,Y1);o.par.quaternion.setFromRotationMatrix(B1.makeBasis(X1,Y1,Z1));o.eje[0]=Y1.x;o.eje[1]=Y1.y;o.eje[2]=Y1.z
 o.par.position.set(o.pa[0],o.pa[1],o.pa[2]);o.par.scale.setScalar(mez(l/.885,o.pt,sv((k-.30)/.70)));const t=sv((k-.52)/.48);o.par.abre(t*(1+.12*sin(PI*t)))}
// La mano: encima del puño en el bastón, y cerrada alrededor del palo cuando se levanta.
function llevaBaston(c,o){
 const e=sv(o.abierto),u=mez(-.045*o.par.scale.x,.07*o.pt,e);Z1.set(0,e,1-e).normalize();X1.set(e-1,0,e);X1.addScaledVector(Z1,-X1.dot(Z1)).normalize();Y1.crossVectors(Z1,X1)
 const [x,y,z]=o.pa,E=o.eje;c.enRaiz(-1,1,[x+E[0]*u-X1.x*.066-Y1.x*.030,y+E[1]*u-X1.y*.066-Y1.y*.030,z+E[2]*u-X1.z*.066-Y1.z*.030],[X1.x,X1.y,X1.z],[Y1.x,Y1.y,Y1.z],[1,mez(-.25,-.75,e),mez(-.85,-.35,e)],{agarre:mez(.62,.95,e),estira:.14})}
function cuidaBaston(o,dt,G){
 const L=G.M.tiempo.llueve,k=o.abierto;if(L>.05){o.aviso+=dt;o.cierra=2.4+2*o.az(5)}else if(L<.02)o.cierra-=dt
 const quiere=L>.05?(o.aviso>1.5||L>.3?1:o.quiere):o.cierra<0?0:o.quiere;if(quiere!==o.quiere){o.quiere=quiere;o.espera=1.1;o.aviso=0}
 o.abierto=max(0,min(1,k+(quiere?dt/.80:-dt/.95)))
 if(k<.55&&o.abierto>=.55)G.suena(o,'aleteo',{hasta:14,tono:.62,fuerza:.7})
 if(k<1&&o.abierto===1){const p=o.pareja,l=idioma(o.ficha.id);if(o.d<10&&o.seve&&p&&G.M.hablan()<2){G.dice(o,VEUS[l]||VEUS.es,{dur:2.2});G.M.luego(1.5,()=>{if(!p.fuera)G.gesto(p,'risa',1.5)})}}
 bastonea(o,dt,G)}

// Del cuello a lo más alto del pelo, o del gorro: se mide una vez, al salir de casa.
const v1=new T.Vector3()
function cima(o){const {geometry:g,scale}=o.actor.cuerpo.malla,P=g.attributes.position,I=g.index,{start:a,count:n}=g.drawRange;let y=0;for(let j=I?a:0,f=I?min(I.count,a+n):P.count;j<f;j++)y=max(y,P.getY(I?I.getX(j):j));return y*scale.y-o.actor.altura}

// A qué va la gente que pasa. Cada recado es una ficha; añadir uno es escribirla aquí:
//  id, peso          con qué frecuencia sale
//  lugar, hora       'calle' o 'playa'; dia, tarde o noche
//  gente             las edades de quienes van, una lista por persona (la primera manda)
//  junto             'lado' (hablando) o 'fila' (en procesión)
//  v                 metros por segundo; `carril`: 0 por el centro, 1 por su orilla
//  ocupa             [derecha, izquierda] manos ocupadas
//  lleva(o,G,k)      cuelga lo que lleva; k es el número de persona dentro del grupo
//  hace(c,t,dt,J,o)  el gesto continuo, encima del andar (canales de gestos.js)
//  tick(o,dt,G)      lo que pasa por el camino
//  quien(G,enUso)    en vez de `gente`, cuando no puede ir cualquiera: {ids, …} o null
//  quita(o,G)        al marcharse
//  lluvia            true: sale solo cuando llueve. A los demás, si les pilla fuera, se les hace apretar el paso con las
//                    manos en la cabeza (chubasco.js): `apura` dice a cuánto (m/s) y `cubierto:true`, que no se tapan;
//                    `o.moja` va de 0 a 1 mientras se están mojando.
import * as T from 'three'
import * as X from './ajuar.js'
import {palo,agarra} from './oficios/util.js'
import {idioma} from './holas.js'
const {sin,cos,PI,max,min,abs,random,atan2}=Math
const sv=u=>(u=max(0,min(1,u)),u*u*(3-2*u)),mez=(a,b,f)=>a+(b-a)*f,pulso=(u,a,b,c,d)=>sv((u-a)/(b-a))*(1-sv((u-c)/(d-c)))
const TODOS=['joven','mayor','abuelo'],CRIOS=['nino'],MAYORES=['joven','mayor']
// Lo que cuelga de una mano se balancea: un péndulo que nota los pasos y los cambios de paso.
function pendulo(o,m,dt,k=9){const v=o.pose.speed,ac=(v-(o.vAnt??v))/max(.004,dt);o.vAnt=v;o.pe=(o.pe||0);o.pv=(o.pv||0);const f=.10*sin((o.pose.fase||0))*min(1,v)-.02*max(-6,min(6,ac));o.pv+=(-k*k*(o.pe-f)-2.2*o.pv)*dt;o.pe+=o.pv*dt;if(m)m.rotation.x=(m.base||0)+o.pe}
// ── Ir con paraguas. `s`, la mano que lo lleva; `x`, a qué lado queda (metros); `k`, el tamaño ──
const TELAS=[['#e8483c','#fff6e2'],['#2f7fc4','#ffd84a'],['#33a79a','#fff6e2'],['#f0a72c','#e5603c'],['#7a5ab0','#f3c9dd']]
function conParaguas(o,G,s,x,k){o.par=G.cuelga(o,X.paraguas(...TELAS[o.i%TELAS.length]),'raiz');o.ps=s;o.px=x;o.pt=k*o.actor.altura/1.35;o.par.scale.setScalar(o.pt);o.pa=[0,0,0];o.pb=[0,1,0];o.abierto=1;o.cierra=1.6+3*random();o.racha=random()<.5?2.5+5*random():1e9;o.vira=-1;abrePar(o,0)}
function abrePar(o,dt){
 const H=o.actor.altura/1.35,s=o.ps,k=sv(o.abierto),v=o.vira,lucha=v<0?0:pulso(v,.05,.2,1.15,1.35),z=sin(o.t*17)*lucha,f=o.pose.fase||0,A=o.pa,B=o.pb
 A[0]=mez(s*.17,o.px,k)+.03*z;A[1]=mez(.70,.80,k)*H+.010*sin(2*f)-.06*lucha;A[2]=mez(.24,.17,k)+.10*lucha
 B[0]=A[0]+mez(s*.10,.05*sin(o.t*1.3+o.i)+.22*z,k);B[1]=A[1]+mez(.62,1,k);B[2]=A[2]+mez(-.78,.06+.42*lucha+.16*sin(o.t*23)*lucha,k);palo(o.par,A,B)
 // Del revés y vuelta: la tela pasa por plana en un visto y no visto.
 const r=v<0?1:v<.12?mez(1,-1,v/.12):v<1.25?-1+.10*sin(o.t*31):v<1.36?mez(-1,1.12,(v-1.25)/.11):mez(1.12,1,sv((v-1.36)/.25));if(v<0)o.par.abre(k);else o.par.vuelve(r)}
const G2=o=>sv(o.guia?.abierto??0)
function llevaParaguas(c,t,o){
 const k=sv(o.abierto),v=o.vira,l=v<0?0:pulso(v,.05,.2,1.15,1.35),mira=o.mira_||0;agarra(c,o.ps,1,o.pa,o.pb,.07*o.pt,[0,mez(.5,0,k),1],[1,-.75,-.35])
 // La otra mano: ayuda cuando el viento lo vuelve, y asoma a ver si todavía cae.
 if(l>.01)agarra(c,-o.ps,l,o.pa,o.pb,.26*o.pt,[0,0,1],[1,-.4,-.5]);if(mira>.01){c.libre(-o.ps,mira,[.42,-.30,.62],[.10,-.05,.98],[0,1,.1],[1,-.8,-.2],{agarre:.04,abre:.5});c.hx-=.26*mira;c.ceja+=.5*mira}
 c.ceja+=.9*l;c.aprieta+=.7*l;c.tx+=.12*l;c.fondo-=.02*l}
function cuidaParaguas(o,dt,G){
 const L=G.M.tiempo.llueve
 if(o.vira>=0){const a=o.vira;o.vira+=dt/1.35;if(a<1.25&&o.vira>=1.25)G.suena(o,'aleteo',{hasta:16,tono:.55,fuerza:.8});if(o.vira>1.65)o.vira=-1}
 else if(L>.4&&o.d<13&&o.seve&&(o.racha-=dt)<0){o.racha=1e9;o.vira=0;o.espera=2;G.suena(o,'racha',{hasta:20,fuerza:.9});G.suena(o,'aleteo',{hasta:16,tono:.45})}
 // Escampa: se asoma una mano, y al hombro.
 if(L<.02&&o.abierto>0){o.cierra-=dt;if(o.cierra<0)o.abierto=max(0,o.abierto-dt/.5)}
 o.mira_=G.hacia(o.mira_||0,L<.02&&o.cierra>0&&o.cierra<1.7?1:0,8,dt);o.mirada=o.mira_>.4?[0,-.5]:null;abrePar(o,dt)}
export const RECADOS=[
 // Dos barras debajo del brazo. El pico no llega nunca a la mesa.
 {id:'pan',peso:1.5,lugar:'calle',hora:['dia'],gente:[TODOS],v:1.32,carril:1,ocupa:[0,1],
  lleva(o,G){o.pan=G.cuelga(o,X.pan(),'pecho',.205,.055,.075);o.pan.rotation.set(1.02,.10,-.12);o.pan.scale.setScalar(1.12);o.pica=5+6*random();o.pk=-1},
  hace(c,t,dt,J,o){c.libre(1,1,[.33,-.60,.30],[-.30,-.16,.94],[-1,.05,.1],[1,-.25,-.7],{agarre:.55});c.tz-=.02
   const k=o.pk;if(k>=0){const coge=pulso(k,0,.16,.30,.40),come=pulso(k,.36,.52,.80,.96),tira=pulso(k,.20,.26,.28,.34);if(coge>.01)c.frente(-1,coge,-.12-.01*tira,.30+.01*tira,.30,[.75,.10,.62],[.2,-1,.1],[1,-.5,-.1],{agarre:.7});if(come>.01)c.cabeza(-1,come,[.030,-.150,.270],[-.35,.85,-.25],[-.1,.3,-1],[.6,-1,.3],{agarre:.8});c.ty+=.16*coge;c.hx+=.12*coge;if(k>.55)c.aprieta+=.5*(.5+.5*sin(t*15));c.contenta+=.3*come}},
  tick(o,dt,G){if(o.pk>=0){o.pk+=dt/3.4;if(o.pk>1.5)o.pk=-1;else if(o.pk>.27&&!o.crac){o.crac=1;G.suena(o,'papelito',{hasta:5})}}else if((o.pica-=dt)<0){o.pica=9+12*random();o.pk=0;o.crac=0}}},
 // El barreño de los platos: con las dos manos, despacio y sin perderlo de vista.
 {id:'fregar',peso:1.2,lugar:'calle',hora:['dia','tarde'],gente:[MAYORES],v:1.08,carril:1,ocupa:[1,1],
  lleva(o,G){o.bar=G.cuelga(o,X.barreno(o.i),'pecho',0,.03,.295);o.bar.base=0},
  hace(c,t,dt,J,o){for(const s of [-1,1])c.libre(s,1,[-.06,-.60,.66],[-.10,-.20,.98],[-.96,.25,0],[1,-.45,-.35],{agarre:.62});c.tx-=.075;c.hx+=.10+.10*sin(t*.7);c.ceja+=.1},
  tick(o,dt,G){o.bar.position.y=.03+.008*sin(2*(o.pose.fase||0));o.bar.rotation.z=.03*sin((o.pose.fase||0));if((o.tin=(o.tin||.4)-dt)<0){o.tin=.9+1.3*random();G.suena(o,'loza',{hasta:6,fuerza:.5+.4*random(),tono:.9+.25*random()})}}},
 // La garrafa llena: se camina torcido, y cada tantos pasos hay que dejarla y cambiar de mano.
 {id:'agua',peso:1.2,lugar:'calle',hora:['dia','tarde'],gente:[TODOS],v:1.04,carril:1,ocupa:[1,1],
  lleva(o,G){o.lado=o.az(31)<.5?0:1;o.gar=G.cuelga(o,X.garrafa(),o.lado,0,-.066,.0);o.gar.scale.setScalar(1.06);o.gar.base=0;o.cansa=6+4*random();o.gk=-1},
  hace(c,t,dt,J,o){const s=o.lado?1:-1,k=o.gk,b=k<0?0:pulso(k,.04,.24,.30,.44)+pulso(k,.62,.76,.80,.96),sac=k<0?0:pulso(k,.36,.42,.58,.66),carga=k<0?1:k<.27?1:k>.78?1:0
   const q=k>.5?-s:s;c.libre(s,k<0?1:1-sac,[.13,-.965+.10*b,.05+.16*b],[-.02,-1,.05],[-1,0,.1],[1,.1,-.6],{agarre:.96});c.libre(-s,.8*(carga),[.62,-.62,.0],[.42,-.85,.1],[-.8,-.5,0],[1,-.2,-.6],{agarre:.1})
   c.tz+=(k>.5?-1:1)*s*.17*carga*(1-b*.5);c.lado+=-(k>.5?-1:1)*s*.020*carga;c.hz-=(k>.5?-1:1)*s*.09*carga;c.aprieta+=.45*carga;c.baja+=.17*b;c.tx+=.42*b;c.fondo-=.04*b
   if(sac>.01){c.libre(s,sac,[.34,-.42+.05*sin(t*30),.42],[.1,-.5+.6*sin(t*30),.7],[-.3,-1,.1],[1,-.3,-.5],{agarre:.05,abre:.7});c.ceja+=.4*sac;c.cierra+=.25*sac}},
  tick(o,dt,G){const g=o.gar
   if(o.gk<0){pendulo(o,g,dt,7);if((o.cansa-=dt)<0&&o.d>1.6){o.gk=0;o.espera=2.9}}
   else{const a=o.gk;o.gk+=dt/2.9;const k=o.gk
    if(a<.27&&k>=.27){const P=o.actor.root,w=P.rotation.y,x=(o.lado?1:-1)*.30;G.descuelga(o,g);G.cuelga(o,g,'mundo',x,0,.16);g.rotation.set(0,w,0);g.position.y=G.M.suelo(g.position.x,g.position.z)+.362;G.suena(o,'garrafaSuelo',{hasta:9})}
    if(a<.50&&k>=.50)o.pasaA=1-o.lado
    if(a<.78&&k>=.78){G.descuelga(o,g);o.lado=o.pasaA;G.cuelga(o,g,o.lado,0,-.066,.0);g.rotation.set(0,0,0)}
    if(k>=1){o.gk=-1;o.cansa=9+6*random()}}}},
 // A la ducha: toalla al cuello, neceser y una canción.
 {id:'ducha',peso:1.3,lugar:'calle',hora:['dia','tarde'],gente:[TODOS],v:1.22,carril:1,ocupa:[1,0],
  lleva(o,G){G.cuelga(o,X.toallaCuello(o.i),'pecho',0,.415,-.005);o.nec=G.cuelga(o,X.neceser(o.i+2),0,0,-.075,.0)},
  hace(c,t,dt,J,o){c.libre(-1,.75,[.16,-.95,.06+.10*sin((o.pose.fase||0))],[0,-1,.08],[-1,0,.1],[1,0,-.6],{agarre:.92});const f=t*2*PI/.56;c.tararea+=.8;c.hx+=.04*(.5-.5*cos(f));c.hz+=.05*sin(f/2);c.contenta+=.5},
  tick(o,dt){pendulo(o,o.nec,dt,8)}},
 // A la playa con la toalla al hombro.
 {id:'toalla',peso:1.4,lugar:'calle',hora:['dia'],gente:[MAYORES,MAYORES],junto:'lado',v:1.30,carril:1,charla:true,
  lleva(o,G){G.cuelga(o,X.toallaHombro(o.i+o.k*3),'pecho',(o.k?-1:1)*.145,.385,0);if(o.k){o.cap=G.cuelga(o,X.capazo(o.i),1,0,-.07,0)}},
  hace(c,t,dt,J,o){if(o.k)c.libre(1,.9,[.20,-.95,.04+.06*sin((o.pose.fase||0))],[0,-1,.06],[-1,0,.1],[1,0,-.6],{agarre:.95});c.contenta+=.35},
  tick(o,dt){if(o.k)pendulo(o,o.cap,dt,7.4)}},
 // Los abuelos, del brazo y sin prisa. A quien se reía del paraguas en agosto, que llueva se le hace corto.
 {id:'brazo',peso:1,lugar:'ambos',hora:['dia','tarde'],gente:[['avi','opa'],['avia','oma']],junto:'lado',sep:.50,v:.74,carril:.6,charla:true,apura:.90,cubierto:true,
  lleva(o,G){if(!o.k)conBaston(o,G);o.pose.ocupada=o.k?[1,0]:[1,1]},
  hace(c,t,dt,J,o){
   if(o.k){const G=o.guia,k=sv(G?.abierto??0),m=o.asoma=o.asoma||0;c.libre(-1,1,[.40,-.52,.36],[.50,-.10,.85],[-.2,-1,.1],[1,-.5,-.6],{agarre:.35});c.sube+=.03*k;c.hz+=.07*k;if(m>.01){c.libre(1,m,[.42,-.30,.62],[.10,-.05,.98],[0,1,.1],[1,-.8,-.2],{agarre:.04,abre:.5});c.hx-=.24*m;c.ceja+=.5*m}}
   else{c.libre(1,1,[.12,-.56,.40],[-.75,.05,.62],[-.2,-.9,-.3],[1,-.4,-.7],{agarre:.5});llevaBaston(c,o)}
   c.tx+=.05;c.contenta+=.3},
  // Al escampar, una mano fuera a ver si todavía cae; y el paraguas, otra vez de bastón.
  tick(o,dt,G){if(!o.k)return cuidaBaston(o,dt,G);const g=o.guia;o.asoma=G.hacia(o.asoma||0,g&&!g.fuera&&g.quiere&&g.cierra>0&&g.cierra<1.9&&G.M.tiempo.llueve<.02?1:0,8,dt);o.mirada=o.asoma>.4?[0,-.5]:null}},
 // Una pareja que habla sin parar.
 {id:'paseo',peso:1.4,lugar:'ambos',hora:['dia','tarde','noche'],gente:[TODOS,TODOS],junto:'lado',v:1.12,carril:.8,charla:true,lleva(){},hace(c){c.contenta+=.3}},
 // El perro saca a pasear a su gente. Quién va con quién lo saben ellos (perros/).
 {id:'perro',peso:2.6,lugar:'ambos',hora:['dia','tarde'],quien:(G,enUso)=>G.M.perros?.saca(enUso),v:1.06,carril:.8,ocupa:[1,0],
  lleva(o,G){G.M.perros.ata(o,o.con)},quita(o,G){G.M.perros.suelta(o)},
  hace(c,t,dt,J,o){const d=o.can,l=d?.correa?.tensa_||0;c.libre(-1,1,[.20+.06*l,-.62+.10*l,.46+.16*l],[-.10,-.25,.96],[-.95,.1,.1],[1,-.5,-.5],{agarre:.95});c.tx+=.05*l;c.contenta+=.35},
  tick(o,dt){const d=o.can;if(d)o.mirada=d.nariz>0||d.quieta?[max(-1.1,min(1.1,atan2(sin(atan2(d.G.p.x-o.p.x,d.G.p.z-o.p.z)-o.actor.root.rotation.y),cos(atan2(d.G.p.x-o.p.x,d.G.p.z-o.p.z)-o.actor.root.rotation.y)))),-.5]:null}},
 // ── Con lluvia ──
 // Quien siempre lo lleva, tan tranquilo. Hasta que sopla.
 {id:'paraguas',lluvia:true,peso:1.4,lugar:'calle',hora:['dia','tarde','noche'],gente:[TODOS],v:1.18,carril:.9,ocupa:[1,0],
  lleva(o,G){conParaguas(o,G,-1,-.06,1.22)},hace(c,t,dt,J,o){llevaParaguas(c,t,o);c.tararea+=.5;c.contenta+=.35},tick:cuidaParaguas},
 // Dos debajo de uno, apretados: siempre hay un hombro que se moja.
 {id:'paraguas2',lluvia:true,peso:1.8,lugar:'calle',hora:['dia','tarde','noche'],gente:[TODOS,TODOS],junto:'lado',sep:.40,v:1.30,carril:.8,charla:true,ocupa:[0,1],
  lleva(o,G){if(!o.k)conParaguas(o,G,1,.19,1.38)},
  hace(c,t,dt,J,o){if(!o.k)llevaParaguas(c,t,o);else{const k=G2(o);c.libre(-1,k,[.36,-.50,.34],[.45,-.05,.88],[-.2,-1,.1],[1,-.5,-.6],{agarre:.45});c.sube+=.035*k;c.hz+=.06*k}c.contenta+=.35},
  tick(o,dt,G){if(!o.k)cuidaParaguas(o,dt,G)}},
 // Un helado por la calle, que se derrite más deprisa de lo que se come.
 {id:'helado',peso:1.3,lugar:'ambos',hora:['dia','tarde'],gente:[['nino','joven','mayor']],v:1.0,carril:.9,ocupa:[1,0],
  lleva(o,G){o.hel=G.cuelga(o,X.cucurucho(o.i),0,-.02,-.066,.012);o.hel.rotation.set(PI/2,0,0);o.lame=2;o.lk=-1},
  hace(c,t,dt,J,o){const k=o.lk<0?0:pulso(o.lk,0,.26,.66,1);c.frente(-1,1-k,.135,.34,.18,[-.10,.25,.95],[-1,.05,-.05],[1,-.9,-.3],{agarre:.85});if(k>.01){c.cabeza(-1,k,[.030,-.270+.045*sin(o.lk*PI*4),.285],[-.75,.25,.55],[-.55,.1,-.8],[.7,-1,.1],{agarre:.85});c.hx+=.10*k+.08*k*sin(o.lk*PI*4)}c.contenta+=.6;if(o.lk>1)c.aprieta+=.6},
  tick(o,dt){if(o.lk>=0){o.lk+=dt/1.7;if(o.lk>1.35)o.lk=-1}else if((o.lame-=dt)<0){o.lame=1.6+3*random();o.lk=0}}},
 // El balón, al aire y a las manos.
 {id:'balon',peso:1.2,lugar:'ambos',hora:['dia','tarde'],gente:[CRIOS],v:1.42,carril:.7,ocupa:[1,1],
  lleva(o,G){o.bal=G.cuelga(o,X.balon(o.i),'pecho',0,.13,.30);o.bal.scale.setScalar(.95);o.tira=2+2*random();o.bk=-1},
  hace(c,t,dt,J,o){const k=o.bk,h=k<0?0:pulso(k,0,.16,.20,.36),r=k<0?0:pulso(k,.74,.92,.94,1);for(const s of [-1,1])c.libre(s,1,[-.02+.10*h,-.40+.52*h-.10*r,.62+.02*h],[-.20,.25+.5*h,.90-.3*h],[-.96,.15,-.1],[1,-.55,-.35],{agarre:.05,abre:.4});c.hx-=k<0?-.06:.34*sin(PI*min(1,k));c.contenta+=.5;c.risa=max(c.risa||0,k>.9?.7:0)},
  tick(o,dt,G){if(o.bk>=0){o.bk+=dt/.98;const u=max(0,min(1,(o.bk-.18)/.76));o.bal.position.y=.13+.20*pulso(o.bk,0,.18,.18,.2)*0+3.1*u*(1-u)*.98-.07*pulso(o.bk,.88,.95,.97,1.06);o.bal.rotation.x+=dt*(u>0&&u<1?8:0);if(o.bk>=1.06){o.bk=-1;o.bal.position.y=.13}else if(u>=1&&!o.coge){o.coge=1;G.suena(o,'goma',{hasta:7,fuerza:.5})}}else if((o.tira-=dt)<0){o.tira=1.6+3.4*random();o.bk=0;o.coge=0}}},
 // A ver quién llega antes: uno mira atrás y el otro estira los brazos.
 {id:'pilla',peso:1.3,lugar:'ambos',hora:['dia','tarde'],gente:[CRIOS,CRIOS],junto:'fila',sep:1.5,v:3.5,carril:.5,ocupa:[0,0],cubierto:true,
  lleva(o){o.mira=1+random()},
  hace(c,t,dt,J,o){if(o.k){for(const s of [-1,1])c.libre(s,.75,[.16+.05*sin(t*13+s),-.06,.88],[-.1,.12,1],[-.3,-1,.1],[1,-.5,-.3],{agarre:.05,abre:.7})}else if(o.atras>0){const w=sv(o.atras*3);c.hy+=.9*w;c.ty+=.24*w}c.risa=max(c.risa||0,.8);c.contenta+=1},
  tick(o,dt,G){if(!o.k){if((o.mira-=dt)<0){o.mira=1.6+2*random();o.atras=.7}o.atras=max(0,(o.atras||0)-dt)}if((o.rie=(o.rie??2)-dt)<0){o.rie=3+4*random();G.suena(o,'risita',{hasta:13,tono:o.k?1.06:.92,fuerza:.7})}}},
 // La expedición a la playa: quien carga con todo y dos críos con lo suyo.
 {id:'expedicion',peso:1.1,lugar:'calle',hora:['dia'],gente:[['mayor'],CRIOS,['peque','nino']],junto:'fila',sep:1.05,v:1.14,carril:.9,
  lleva(o,G){if(!o.k){o.som=G.cuelga(o,X.sombrillaCerrada(o.i),'pecho',-.155,.42,-.08);o.som.rotation.set(-1.18,.10,.10);o.nev=G.cuelga(o,X.neveraMano(o.i),1,0,-.070,.0)}else if(o.k===1){o.cu=G.cuelga(o,X.cubo(o.i),0,0,-.225,0);o.pal=G.cuelga(o,X.palita(o.i+2),1,.0,-.30,.0)}else{o.flo=G.cuelga(o,X.flotador(o.i),'raiz',0,o.actor.altura*.385,0);o.flo.scale.setScalar(.80)}},
  hace(c,t,dt,J,o){
   if(!o.k){c.libre(-1,1,[.10,.10,.42],[-.25,.72,-.62],[-.6,-.2,.75],[1,-1,-.1],{agarre:.9});c.libre(1,1,[.15,-.96,.04],[0,-1,.05],[-1,0,.1],[1,0,-.6],{agarre:.96});c.tz-=.07;c.aprieta+=.2}
   else if(o.k===1){c.libre(-1,.9,[.18,-.95,.05+.14*sin((o.pose.fase||0))],[0,-1,.1],[-1,0,.1],[1,0,-.6],{agarre:.95});c.libre(1,.9,[.20,-.93,.05-.14*sin((o.pose.fase||0))],[0,-1,.1],[-1,0,.1],[1,0,-.6],{agarre:.95})}
   else for(const s of [-1,1])c.libre(s,1,[.52,-.62+.03*sin(t*6+s),.10],[.30,-.75,.45],[-.3,-1,.1],[1,-.1,-.7],{agarre:.15});c.contenta+=.5},
  tick(o,dt){if(!o.k)pendulo(o,o.nev,dt,7);else if(o.k===1)pendulo(o,o.cu,dt,9);else o.flo.rotation.set(.07*sin((o.pose.fase||0)),0,.09*cos((o.pose.fase||0)))}},
 // La colchoneta, abrazada por delante: una colchoneta con piernas que de vez en cuando asoma la cabeza. Si llueve, de techo.
 {id:'colchoneta',peso:1,lugar:'calle',hora:['dia'],gente:[MAYORES],v:1.02,carril:.4,ocupa:[1,1],apura:2.3,cubierto:true,
  lleva(o,G){o.col=G.cuelga(o,X.colchonetaBlanda(o.i),'raiz',0,.80,.33);o.col.rotation.x=PI/2;o.col.scale.setScalar(.90);o.mira=1.5;o.lado=1;o.as=0;o.alto=cima(o)},
  hace(c,t,dt,J,o){const m=sv(o.moja||0),k=o.as*(1-m),s0=o.lado;for(const s of [-1,1]){if(m<.99)c.libre(s,1-m,[.22-.10*k*s*s0,-.34+.03*sin(t*5+s),.62],[-.35,.30,.90],[-.95,.2,.1],[1,-.5,-.35],{agarre:.35});if(m>.01){const q=o.col.position;c.enRaiz(s,m,[q.x+s*.292,q.y-.150,q.z+.05],[-s*.10,.95,.18],[-s*.92,.10,.10],[1,.15,-.35],{agarre:.42,estira:.55})}}c.tz-=.34*k*s0;c.lado+=.075*k*s0;c.hz+=.10*k*s0;c.ceja+=.5*k;c.tx-=.10*(1-m);c.contenta+=.4*m},
  tick(o,dt,G){if((o.mira-=dt)<0){o.asoma=o.asoma?0:1;if(o.asoma)o.lado=-o.lado;o.mira=o.asoma?.9+.6*random():2+2.6*random()}const q=max(o.asoma||0,o.cerca>.4?1:0);o.as=G.hacia(o.as,q,q?9:6,dt);const f=o.pose.fase||0,m=sv(o.moja||0),as=o.as*(1-m);o.col.position.x=-.06*as*o.lado+.012*sin(f);o.col.dobla(m*(1+.10*sin(2*f)));if(m>.01){o.actor.cabeza.getWorldPosition(v1);o.actor.root.worldToLocal(v1)}o.col.position.y=mez(.80,v1.y+o.alto-.012,m)+.010*abs(sin(f))*(1-m);o.col.position.z=mez(.33,v1.z+.02,m);o.col.rotation.x=mez(PI/2,.05+.03*sin(2*f),m);o.col.rotation.z=.05*sin(f)-.06*as*o.lado},
  aparta:['¡Paso, que no veo!','¡Uy! ¿Quién anda ahí?']},
 // En bici, con el timbre siempre a punto.
 {id:'bici',peso:1.5,lugar:'calle',hora:['dia','tarde'],gente:[['nino','joven','mayor']],v:3.3,carril:.75,bici:true},
 // ── Por la orilla ──
 {id:'cangrejos',peso:1.3,lugar:'playa',hora:['dia','tarde'],gente:[CRIOS],v:.86,carril:.3,ocupa:[1,1],
  lleva(o,G){o.sal=G.cuelga(o,X.salabre(o.i),'pecho');o.cu=G.cuelga(o,X.cubo(o.i+1),1,0,-.225,0);o.busca=3},
  // El salabre va al hombro; cuando ve algo, lo echa al agua por delante.
  hace(c,t,dt,J,o){const k=o.k2||0;c.libre(-1,1,[mez(.02,.10,k),mez(-.22,-.46,k),mez(.44,.70,k)],[-.25,mez(.70,-.20,k),mez(.55,.95,k)],[-.9,-.1,.2],[1,-.7,-.3],{agarre:.95});c.libre(1,.95,[.17,-.95,.04],[0,-1,.08],[-1,0,.1],[1,0,-.6],{agarre:.95});c.hx+=.24+.10*k;c.baja+=.09*k;c.tx+=.10+.30*k},
  tick(o,dt,G){pendulo(o,o.cu,dt,9);if(o.bu>0){o.bu+=dt/2.1;if(o.bu>=1){o.bu=0;o.busca=4+5*random()}else if(o.bu>.30&&!o.ploc){o.ploc=1;G.suena(o,'chof',{hasta:9,fuerza:.45});G.M.motas({x:o.p.x+.75*sin(o.actor.root.rotation.y),y:o.p.y+.05,z:o.p.z+.75*cos(o.actor.root.rotation.y)},{n:9,color:['#dff6fb','#9fe0ee'],vel:.7,sube:1.3,cae:5,roza:1,dur:.55,tam:.016,crece:1,suave:0,alfa:.9})}}else if((o.busca-=dt)<0){o.bu=.01;o.ploc=0;o.espera=2.1}
   const k=o.k2=o.bu>0?pulso(o.bu,.02,.30,.66,.96):0,sa=o.sal;sa.position.set(mez(-.16,-.13,k),mez(.13,.02,k),mez(.20,.26,k));sa.rotation.set(mez(-.62,1.50,k)+.04*sin(o.t*5)*k,0,mez(.10,-.08,k))}},
 {id:'trote',peso:1,lugar:'playa',hora:['dia','tarde'],gente:[MAYORES],v:2.75,carril:.5,lleva(){},hace(c,t){c.aprieta+=.3;c.contenta+=.1}}
]
