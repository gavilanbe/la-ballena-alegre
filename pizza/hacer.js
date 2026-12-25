// Pedir una pizza y acabarla tú: se señala, Tito echa la base, tú pones lo de encima a puñados, al horno, y a ver si la
// sacas en su punto. Luego se corta y la primera porción sube con todos sus hilos. Quien tenga prisa se lleva una del cristal.
import * as T from 'three'
import {crearEscena} from '../vivo/escena.js'
import {aMundo,aLocal,taller,materialTaller,BOCA} from './taller.js'
import {MESA,TABLA,PIE,VITRINA} from './cocina.js'
import {RADIO_P,GAJOS,altura} from './pizzas.js'
import {RECETA,TINTA,cocido,cuelga} from './ingredientes.js'
import {crearHilos} from './vista-masa.js'
import {crearCarta} from './carta.js'
import {muneca} from './jugar.js'
import {HUECO,TOPE} from './panes.js'
const {PI,sin,cos,min,max,abs,hypot,exp,atan2,sqrt,floor,random}=Math,TAU=2*PI,lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,elige=L=>L[random()*L.length|0],hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
const PRESENTA=['Margarita. La de toda la vida.','Jamón y champiñón, la que más sale.','La de la huerta. ¡Verdura de aquí al lado!']
const PUNTO={cruda:['Un poco pálida… ¡como yo en invierno!','Blanquita. A quien le guste, le gusta.'],justa:['¡Perfecta! ¿Quieres trabajo?','¡Ni mi abuela! En su punto.','¡Eso es tener ojo!'],tostada:['Con su tueste. Así sabe a leña.','Crujiente, crujiente.'],negra:['¡Casi la perdemos! Le llaman «rústica».','Un poco morena. ¡Como en agosto!']}
// Lo que dice al ver la figura que le llevas, y al sacarla hecha pan.
const COMENTA={bola:'Un pan de toda la vida. ¡Al horno!',gato:'¡Un gato! Ojo, que no me arañe la pala.',conejo:'¿Un conejo? Este sale dando saltos.',ballena:'¡La Ballena! Esta va en primera fila.',caracol:'Un caracol. Sin prisa, entonces.',serpiente:'¡Ay, una serpiente! ¿Muerde?',rosquilla:'Una rosquilla. A mi abuela le encantaría.',cara:'¡Si se parece a mí! Pero sin bigote.',estrella:'Una estrella de mar. ¡Qué arte!',erizo:'Un erizo. Cuidado con los dedos.',tortuga:'Una tortuga. Paciencia, y al horno.',luna:'Una luna. ¿Y quién la pone en el cielo?'}
const PUNTO_PAN={cruda:['Blandito por dentro. Como a mí me gusta.','Ha salido con cara de sueño.'],justa:['¡Doradito! Esto es arte, señores.','¡Mira qué color! Ni en París.'],tostada:['Bien tostado. ¡Escucha cómo cruje!','Moreno de playa. Le queda bien.'],negra:['Uy. Lo llamaremos «pan de leña».','Se nos ha ido a la playa sin crema.']}
export function crearHacer(K,M,D,puesto,porcion){
 const {grupo,pizzas,mia,vitrina,tito,sueltos,horno}=puesto,esc=crearEscena(K,{clase:'jPizza',salir:()=>K.soltar()}),carta=crearCarta(esc.el,{elige:i=>escoge(i),senala:i=>senala(i),prisa:()=>prisa(),horno:()=>alHorno(),ya:()=>ya()})
 const hilos=crearHilos(30,{color:'#ffdc86',liso:.42});hilos.malla.name='Hilos de queso';hilos.malla.material.emissive.set('#8a5a1c');grupo.add(hilos.malla)
 // ── Los tres cuencos: loza blanca con la raya azul ──
 const cuencos=(()=>{const t=taller(12);t.torno('#f7f3e8',[[0,.002],[.030,.002],[.034,.008],[.052,.030],[.060,.050],[.063,.052],[.060,.054],[.055,.050],[.044,.024],[.026,.012],[0,.010]],0,0,0,{n:22,liso:.6,sombra:.1});t.torno('#2f6db0',[[.0565,.041],[.0595,.046],[.0600,.0475]],0,0,0,{n:22,liso:.6,sombra:0});const g=t.geometria(),o=new T.InstancedMesh(g,materialTaller({cerca:true}),3);o.name='Cuencos de ingredientes';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.visible=false;grupo.add(o);return o})()
 // La figura de masa pasa por las mismas manos que una pizza: la pala, el horno y el punto. `h.q` es lo que está en danza.
 const pan=puesto.pan={ve:false,x:0,y:0,z:0,giro:0,rx:0,rz:0,k:1,hecho:0,encima:null,gajos:[0,1,2,3,4,5].map(()=>({}))},masa=D.masa
 const h={q:mia,pan:false,fase:'',t:0,T:0,i:0,bol:0,px:0,py:0,man:[0,1.4,.1],vel:[0,0,0],carga:[],abajo:false,echados:0,bow:[0,1,2].map(()=>({x:0,z:-.7,y:MESA,k:0,bota:0,ve:false}))},v=new T.Vector3(),w=new T.Vector3(),m4=new T.Matrix4(),m5=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),rayo=new T.Raycaster(),ndc=new T.Vector2(),HAC=PI/2
 const enMia=(x,y,z)=>{const a=aMundo(x,y,z);return M.enMi(a[0],a[1],a[2])},vertical=()=>K.camera.aspect<1,suena=(id,x,y,z,o)=>{const a=aMundo(x,y,z);M.sonar(id,{x:a[0],y:a[1],z:a[2],...o})},motas=(x,y,z,o)=>{const a=aMundo(x,y,z);M.motas({x:a[0],y:a[1],z:a[2]},o)}
 const pon=(x,y,z)=>{const a=aMundo(x,y,z);K.p.x=a[0];K.p.z=a[2];if(y!=null)K.p.y=y},camara=(o,m,op)=>M.camara(aMundo(...o),aMundo(...m),op),lx=()=>K.p.z-grupo.position.z,lz=()=>grupo.position.x-K.p.x
 // Dónde van los cuencos: a los lados si la pantalla es ancha; en las esquinas que deja la tabla si es alta.
 const sitioBol=b=>vertical()?[[TABLA[0]-.205,.185,.86],[TABLA[0]+.205,.185,.86],[TABLA[0]+.205,-.285,.86]][b]:[[-.365,.015,1],[.285,-.115,1],[.290,.045,1]][b]
 // ── La recta del dedo contra una altura ──
 function apunta(y){const C=K.camera;ndc.set(h.px,h.py);C.updateMatrixWorld();rayo.setFromCamera(ndc,C);const o=rayo.ray.origin,d=rayo.ray.direction,k=(y-o.y)/(d.y<-.02?d.y:-.02);return [o.z+d.z*k-grupo.position.z,grupo.position.x-(o.x+d.x*k)]}
 function fase(f){h.fase=f;h.t=0;tito.rotulo=/^(llega|elige)$/.test(f)?vertical()?[.66,.135]:[.70,.30]:f==='masa'?vertical()?[.5,.872]:[.77,.17]:null;carta.fase(f);esc.pista(null);h.idea=0}
 // ── 1 · Se acerca y toca el timbre ──
 function abrir(){
  Object.assign(h,{T:0,i:K.partida.masa?.u??0,bol:0,abajo:false,abajo2:false,echados:0,carga:[],listo:false,px:0,py:-.1,salto:null,hizo:{},desde:[lx(),lz()],rum:K.rumbo,timbre:false,fin:null,L:0,Lv:0,cortes:0,dicho:0,man:[0,1.3,.2],vel:[0,0,0],lleno:0,sacada:null});for(const b of h.bow)Object.assign(b,{ve:false,k:0,x:0,z:-.72,bota:0})
  quitaMia();esc.abrir({pulsa,mueve,suelta,tecla,levanta(c){if(/^(Space|Enter)$/.test(c)&&h.tecleo){h.tecleo=false;suelta()}}});M.desdeAqui();porcion.limpiar();puesto.ocupado=true;fase('llega');carta.marca(h.i);tito.senala=h.i;tito.prisa=1
  tito.haz((function*(){yield* tito.aparta();tito.limpiaMano();tito.aparca();yield* tito.tareas.ensena()})())}
 function quitaMia(){mia.ve=false;tito.limpiaEncima(mia);sueltos.L.splice(0,sueltos.L.length,...sueltos.L.filter(o=>o.de===puesto.suya));cuencos.visible=false;hilos.empieza();hilos.acaba();for(const x of vitrina){x.sube=0;if(x.toma){x.toma=false;x.gajos[1].matriz=null;x.gajos[1].ve=false}}}
 const saludos=()=>{const n=(K.partida.masa.v||0);return n>2&&(n===3||random()<.55)?elige(['¡{n}! ¿Lo de siempre?','¡Mira quién viene! ¡{n}!','¡{n}, que te estaba esperando!']).replace('{n}',K.nombre()):elige(['¡Buenas! ¿Cuál te pongo?','¡Hombre, clientela! ¿Cuál quieres?','¡Hola, hola! Señala, señala.'])}
 function llega(dt){
  const u=suave(h.t/.62),a=K.motion;pon(mez(h.desde[0],.52,u),null,mez(h.desde[1],.74,u));if(u<1)K.anda(1.2,dt);K.rumbo+=M.vuelta(HAC-.12-K.rumbo)*(1-exp(-10*dt))
  const g=suave((h.t-.40)/.22)*(1-suave((h.t-.86)/.26));if(!h.timbre&&h.t>.66){h.timbre=true;suena('pizzaLista',.57,MESA+.05,.16);motas(.57,MESA+.07,.16,{n:6,color:['#ffe9a0','#fff7dd'],vel:.35,sube:.5,cae:.4,roza:2,dur:.6,tam:.02,crece:1,alfa:.9});const E=K.partida.masa||(K.partida.masa={v:0,r:0});E.v=(E.v||0)+1;tito.di(saludos(),{dur:2.3});K.save()}
  if(h.t>.95)fase('elige')
  const T_=enMia(.57,MESA+.075+.05*(1-suave((h.t-.56)/.1))+.03*suave((h.t-.70)/.1),.16+.05);return {inclina:.10*g,mano:x=>x<0?{k:g,x:T_[0],y:T_[1]+.03,z:T_[2]-.09,rx:.45,ry:0,rz:0,forma:'indice',fuera:.9}:null}}
 // ── 2 · Elegir ──
 function senala(i){if(h.fase!=='elige'||i===h.i&&h.hizo.sena)return;const c=i!==h.i;h.i=i;h.hizo.sena=1;tito.senala=i;carta.marca(i);h.idea=0;if(c){suena('masaBulto',vitrina[i].x,vitrina[i].y,vitrina[i].z,{fuerza:.5,tono:1.3});h.di=.35}}
 function cual(){const [x,z]=apunta(1.30);let b=-1,d=.30;vitrina.forEach((p,i)=>{const l=hypot(x-p.x,(z-p.z)*.8);if(l<d){d=l;b=i}});return b}
 function eligeF(dt){
  const p=vitrina[h.i];vitrina.forEach((q,i)=>{q.sube=i===h.i?1:0});if(h.di>0&&(h.di-=dt)<=0)tito.di(PRESENTA[h.i],{dur:2})
  if((h.idea+=dt)>7){h.idea=-4;tito.di(elige(['Tú señala, sin miedo.','¿Te decides? ¡Que se enfría!','La de la ventana es la buena. Todas están en la ventana.']),{dur:2.2})}
  const m=vertical()?p.x-.10:mez(.62,p.x-.12,.45);pon(hacia(lx(),m,5,dt),null,hacia(lz(),.43,5,dt));if(abs(lx()-m)>.05)K.anda(.8,dt);const a=atan2(p.x-lx(),lz()-p.z);K.rumbo+=M.vuelta(HAC-a*.6-K.rumbo)*(1-exp(-7*dt))
  const T_=enMia(mez(lx()+.10,p.x-.05,.66),1.355,-.01),o=M.enMi(...aMundo(p.x,p.y+.03,p.z)),rx=-atan2(o[1]-T_[1],hypot(o[0]-T_[0],o[2]-T_[2])),ry=atan2(o[0]-T_[0],o[2]-T_[2]);return {pov:true,agacha:vertical()?.42:0,inclina:vertical()?.30:.52,fondo:.05,giro:-.25*a,vista:M.vista(...aMundo(p.x,p.y,p.z)),mano:x=>x<0?{k:1,x:T_[0],y:T_[1],z:T_[2],rx:rx-.05*sin(h.T*4),ry,rz:0,forma:'indice',fuera:.8}:null}}
 function escoge(i){if(h.fase!=='elige'&&h.fase!=='llega')return;h.i=i;tito.senala=i;carta.marca(i);(K.partida.masa||={v:0,r:0}).u=i;sel(i);fase('masa');h.salto={t:0,x:lx(),z:lz()};tito.listo=false;tito.prisa=1
  const g=(tito.gorro||0)<1&&(K.partida.masa.v||0)>=2||random()<.16;tito.di(elige(['¡Marchando! Lo de encima lo pones tú.','¡Oído! Hoy cocinas tú.','¡Vamos allá! Lávate las manos… es broma.']),{dur:2.2});tito.haz((function*(){yield* tito.tareas.prepara(mia,{gorro:g});yield* tito.tareas.vigila(mia)})())}
 const sel=i=>{vitrina.forEach(q=>{q.sube=0});M.sonar('pizzaPunado',{fuerza:.5});for(const b of h.bow)b.ve=false}
 // ── Con prisa: una porción del cristal, y a correr ──
 function prisa(){if(h.fase!=='elige'&&h.fase!=='llega')return;const i=h.i,p=vitrina[i],g=p.gajos[1];(K.partida.masa||={v:0,r:0}).u=i;sel(i);if(!g.ve)pizzas.entera(p);fase('despacha');p.toma=true;h.V=p;h.k=0
  tito.di(elige(['¡Marchando una para la carrera!','¡Al vuelo! Cuidado, que quema.','Ten. ¡Y despacio, que el camping no se va!']),{dur:2});tito.haz((function*(){yield* tito.tareas.despacha(i,k=>{h.k=k;if(!k)M.sonar('pizzaHilo',{fuerza:.6})});yield* tito.tareas.saluda('',.9);if(motor.regalo?.tras())yield* motor.regalo.regala();puesto.ocupado=false;tito.libre()})())}
 function despachaF(dt){// El gajo sale del cristal, se le estiran los hilos y llega a la mano.
  const p=h.V,g=p.gajos[1],k=h.k,a=1.5*TAU/GAJOS;pon(hacia(lx(),p.x-.05,6,dt),null,hacia(lz(),.66,6,dt));K.rumbo+=M.vuelta(HAC-K.rumbo)*(1-exp(-8*dt))
  const X=p.x+.10*sin(PI*k*.8),Y=p.y+.02+.150*sin(PI*lim(k*.62))-.10*suave(k*2-1),Z=mez(p.z,.10,suave(k));p.gajos[1].dobla=.26*sin(PI*min(1,k*.8+.1));levanta(p,1,X-p.x,Y-p.y,Z-p.z,-.30*sin(PI*k));tiraHilos(p,1,dt);tito.sigue=[X,Y,Z+RADIO_P*.4]
  if(k>=1&&!h.dada){h.dada=true;coge(p,1,p.piezas.filter(o=>o.gajo===1));fase('fin');h.fin='llevar'}
  const T_=enMia(X,Y-.02,Z+RADIO_P*.95),b=suave((h.t-.35)/.4);return {pov:true,inclina:.12*b,mano:x=>x<0?{k:b,x:T_[0]+.03,y:T_[1]-.035,z:T_[2]-.10,rx:.1,ry:0,rz:PI*.96,forma:'agua',fuera:.8}:null}}
 // Un gajo fuera de su sitio: se mueve y se inclina por el borde. Lo de encima va con él.
 const eje=new T.Vector3(),q3=new T.Quaternion()
 function levanta(p,j,dx,dy,dz,inc){const a=(j+.5)*TAU/GAJOS;pizzas.pinta();m4.copy(p.m);v.set(cos(a)*.95,.1,sin(a)*.95).applyMatrix4(p.m);eje.set(-sin(a),0,cos(a)).transformDirection(p.m);q3.setFromAxisAngle(eje,inc);m5.makeTranslation(v.x+dx,v.y+dy,v.z+dz).multiply(m4.makeRotationFromQuaternion(q3)).multiply(m4.clone().makeTranslation(-v.x,-v.y,-v.z)).multiply(p.m);p.gajos[j].matriz=(p.gajos[j].matriz||new T.Matrix4()).copy(m5)}
 // ── Los hilos del queso: de cada canto a su vecino. Cada uno se rompe cuando le toca ──
 function siembraHilos(p,j){h.hilos=[];for(let i=0;i<14;i++){const lado=i<6?0:i<12?1:2,r=lado===2?.05:.14+.095*(i%6)+.05*(random()-.5);h.hilos.push({lado,r,L:.070+.17*random()+(lado===2?.05:0),roto:0,g:.0054+.0050*random(),x:.03*(random()-.5)})}h.hj=j}
 const punta=(p,j,lado,r,o)=>{const a=(j+(lado===2?.5:lado))*TAU/GAJOS,R=r;return o.set(cos(a)*R,.052-(p.gajos[j].dobla||0)*(1-R)*(1-R),sin(a)*R).applyMatrix4(p.gajos[j].matriz||p.m)}
 function tiraHilos(p,j,dt){
  if(!h.hilos||h.hj!==j)siembraHilos(p,j);hilos.empieza();const k=min(1,p.hecho/.8)*min(1,p.queso);let vivos=0
  for(const f of h.hilos){punta(p,j,f.lado,f.r,v);const n=f.lado===0?(j+GAJOS-1)%GAJOS:f.lado===1?(j+1)%GAJOS:(j+3)%GAJOS;if(!p.gajos[n].ve)continue;punta(p,n,f.lado===2?2:1-f.lado,f.lado===2?.05:f.r+f.x,w);const l=v.distanceTo(w);if(l<.004)continue
   if(!f.roto){vivos++;const u=l/(f.L*(.5+.8*k));if(u>=1){f.roto=.001;suena('masaRompe',v.x,v.y,v.z,{fuerza:.22,tono:1.7+.4*random()});continue}const g=f.g*(1-.45*u);hilos.pon([v.x,v.y,v.z],[w.x,w.y,w.z],g*1.1,g*1.5,.35+.50*u,.010+.05*l*(1-u*.6))}
   else if(f.roto<1){f.roto+=dt/.55;const b=(1-f.roto)*f.L*.42;hilos.pon([v.x,v.y,v.z],[v.x+.004,v.y-b,v.z-.004],f.g*.55*(1-f.roto*.6),.0016,.1,0);hilos.pon([w.x,w.y,w.z],[w.x,w.y-b*.25,w.z+.01],f.g*.6*(1-f.roto*.6),.0012,.1,0)}}
  hilos.acaba();return vivos}
 // Lo que queda colgando cuando ya no hay porción: se encoge y se va.
 function restos(p,dt){if(!h.hilos)return;hilos.empieza();let vivos=0;for(const f of h.hilos){f.roto=(f.roto||.001)+dt/.5;if(f.roto>=1)continue;const j=h.hj,n=f.lado===0?(j+GAJOS-1)%GAJOS:f.lado===1?(j+1)%GAJOS:(j+3)%GAJOS;if(!p.gajos[n].ve)continue;vivos++;punta(p,n,f.lado===2?2:1-f.lado,f.lado===2?.05:f.r+f.x,w);const b=(1-f.roto)*f.L*.42;hilos.pon([w.x,w.y,w.z],[w.x,w.y-b*.25,w.z+.012],f.g*.6*(1-f.roto*.6),.0012,.1,0)}hilos.acaba();if(!vivos)h.hilos=null}
 // Lo que lleva una porción, para la mano.
 function coge(p,j,L){const g=p.gajos[j];m4.multiplyMatrices(grupo.matrixWorld,g.matriz||p.m);porcion.da({p,j,sabor:h.i,m:m4,dobla:g.dobla||.05,piezas:L.map(o=>{const c=cocido(o.tipo,o.color?0:o.hecho,[]);return {tipo:o.tipo,x:o.x,y:o.y,z:o.z,rx:o.rx,ry:o.ry,rz:o.rz,k:o.k,ancho:c[3],alto:c[4],color:o.color||c.slice(0,3)}})});g.ve=false;g.matriz=null;g.dobla=0;p.toma=false;p.falta=0;K.partida.masa.n=(K.partida.masa.n||0)+1;K.save()}
 // ── 3 · Tito echa la base ──
 function sube(dt){// A la caja de los niños, de un salto.
  const s_=h.salto;if(!s_)return 0;s_.t+=dt;const u=suave((s_.t-.02)/.46),a=lim((s_.t-.46)/.34);pon(mez(s_.x,PIE[0],u),null,mez(s_.z,mez(.86,.47,suave(a)),u));if(a<=0){K.anda(1.6,dt);K.p.y=.076}else K.p.y=mez(.076,PIE[1],suave(a*1.4))+.15*sin(PI*a);if(a>=1){K.p.y=PIE[1];if(!s_.ya){s_.ya=true;suena('masaBulto',PIE[0],PIE[1],PIE[2],{tono:.7});M.golpe(.006)}}
  K.rumbo+=M.vuelta(HAC-K.rumbo)*(1-exp(-12*dt));return s_.ya?0:suave((s_.t-.34)/.1)*(1-suave((a-.05)/.3))*.6+(a>.75?.4*(1-(a-.75)/.25):0)}
 function llenar(){// Los tres cuencos llegan resbalando por el mostrador.
  h.lleno=.001;cuencos.visible=true;RECETA[h.i].forEach((tipo,b)=>{const B=h.bow[b];Object.assign(B,{ve:true,k:0,tipo,x:sitioBol(b)[0]*.5,z:-.74,quedan:20});for(let i=0;i<20;i++){const c=i<9?0:i<16?1:2,n=[9,7,4][c],r=(.044-.012*c)*sqrt(((i-[0,9,16][c])+.6)/n),a=i*2.4;sueltos.echa(tipo,0,0,0,0,0,0,{fijo:true,cuenco:b,bx:r*cos(a),by:.030+.011*c+.004*sin(i*3.1)+(tipo==='queso'?.002:0),bz:r*sin(a),rx:(random()-.5)*.9,rz:(random()-.5)*.9,quieto:true,k:.92+.2*random()})}})}
 function mueveCuencos(dt){if(!h.lleno)return;h.lleno+=dt;const Q=[];h.bow.forEach((B,b)=>{const [x,z,k]=sitioBol(b),u=suave((h.lleno-.13*b)/.42);if(u>0&&!B.sono){B.sono=true;suena('masaBulto',x,MESA,z,{fuerza:.6,tono:1.5+.1*b})}if(u<=0)B.sono=false;B.x=hacia(B.x,u>=1?x:mez(sitioBol(b)[0]*.5,x,u),u>=1?14:60,dt);B.z=hacia(B.z,u>=1?z:mez(-.74,z,u),u>=1?14:60,dt);B.k=hacia(B.k||k,k,14,dt);B.bota=max(0,B.bota-dt*3.4);const bo=.014*sin(PI*B.bota);B.y=MESA+bo;m4.compose(v.set(B.x,B.y,B.z),q.setFromEuler(e.set(0,b*1.3,.12*sin(B.bota*9)*B.bota)),s.setScalar(u>0?B.k:.001));cuencos.setMatrixAt(b,m4)})
  cuencos.instanceMatrix.needsUpdate=true;for(const o of sueltos.L)if(o.cuenco!=null){const B=h.bow[o.cuenco];o.oculto=h.lleno-.13*o.cuenco<=0;o.x=B.x+o.bx*B.k;o.y=B.y+o.by*B.k;o.z=B.z+o.bz*B.k;if(o.k0==null)o.k0=o.k;o.k=o.k0*B.k}
  for(const o of [...sueltos.L])if(o.cayendo){if(sueltos.cae(o,dt,base))posada(o)}else if(o.muere&&(o.muere-=dt)<0)sueltos.L.splice(sueltos.L.indexOf(o),1)}
 function masaF(dt){const d=sube(dt);if(!h.lleno&&tito.paso==='salsa')llenar();mueveCuencos(dt);if(tito.listo&&h.t>1.2){fase('monta');h.hizo.monta=0;h.man=[.18,MESA+.20,.05]}
  return {pov:true,agacha:d,inclina:.10,vista:M.vista(...aMundo(mia.ve?mia.x:-.04,mia.ve?mia.y:1.4,mia.ve?mia.z:-.8)),cara:{pasma:mia.ve&&mia.y>1.6?.5:0,contenta:.7},mano:x=>h.salto?.ya?{k:.9,...apoya(x)}:null}}
 // Las manos en el canto del mostrador, esperando.
 const apoya=x=>{const T_=enMia(PIE[0]-x*.23,MESA+.018,.205);return {x:T_[0],y:T_[1]+.012,z:T_[2]-.095,rx:.10,ry:-x*.35,rz:0,forma:'agua',fuera:1}}
 // ── 4 · A puñados ──
 const sobrePizza=(x,z)=>hypot(x-mia.x,z-mia.z)<RADIO_P*mia.k*1.25
 function enCuenco(x,z){let b=-1,d=.085;h.bow.forEach((B,i)=>{const l=hypot(x-B.x,z-B.z);if(l<d){d=l;b=i}});return b}
 function punado(b,n=5){const L=sueltos.L.filter(o=>o.cuenco===b).sort((a,c)=>c.by-a.by).slice(0,n);if(!L.length){h.bow[b].bota=1;if(h.vacio!==b){h.vacio=b;tito.di('¡Me has dejado el cuenco tiritando!',{dur:1.8})}return false}const B=h.bow[b];B.bota=1;B.quedan-=L.length;L.forEach((o,i)=>{o.cuenco=null;o.fijo=false;o.mano=[.012*cos(i*2.4)*(i?1:0),-.004-.004*(i%2),.012*sin(i*2.4)*(i?1:0)];o.k=o.k0??o.k;h.carga.push(o)});suena('pizzaPunado',B.x,B.y,B.z);motas(B.x,B.y+.06,B.z,{n:3,color:TINTA[B.tipo],vel:.25,sube:.4,cae:2.6,roza:1,dur:.45,tam:.008,crece:1,alfa:1,forma:'trozo'});h.bol=b;return true}
 function cae1(n=1,abre=.02){for(let i=0;i<n&&h.carga.length;i++){const o=h.carga.pop();o.mano=null;o.cayendo=true;o.bote=0;o.quieto=false;o.vx=h.vel[0]*.42+(random()-.5)*abre*6;o.vz=h.vel[2]*.42+(random()-.5)*abre*6;o.vy=-.25-.2*random();o.wx=(random()-.5)*12;o.wz=(random()-.5)*12}}
 function pulsa(r){
  if(r){h.px=r.x;h.py=r.y}h.abajo=true;h.idea=0;h.tP=h.T
  if(h.fase==='masa'){tito.prisa=3.4;return}if(h.fase==='elige'){const i=cual();if(i>=0){if(K.tactil||i===h.i)escoge(i);else{senala(i);escoge(i)}}return}
  if(h.fase==='horno')return ya();if(/corta|mira|estante/.test(h.fase)){tito.prisa=2.2;return}if(h.fase==='entrega'){h.salta=true;return}if(h.fase==='fin'){h.abajo2=true;return}
  if(h.fase==='porcion'){h.agarra=h.py;h.tira=true;return}
  if(h.fase!=='monta')return;const [x,z]=apunta(MESA+.05),b=enCuenco(x,z);h.pul=b>=0?'cuenco':'pizza'
  if(b>=0){soltarMano();h.viaje={b,t:0,vuelve:false}}else if(!h.carga.length)h.viaje={b:h.bol,t:0,vuelve:true};else h.ritmo=0}
 // Lo que quede en la mano vuelve a su cuenco.
 function soltarMano(){while(h.carga.length){const o=h.carga.pop();o.mano=null;o.cayendo=true;o.vx=o.vz=0;o.vy=-.2}}
 function mueve(r){h.px=r.x;h.py=r.y;h.idea=min(h.idea,2);if(h.fase==='elige'&&!r.tactil){const i=cual();if(i>=0)senala(i)}}
 function suelta(){
  h.abajo=false;h.tira=false;if(h.fase!=='monta')return;const [x,z]=apunta(MESA+.05)
  if(h.viaje){h.alLlegar=!h.viaje.vuelve?false:true;return}if(!h.carga.length)return
  if(enCuenco(x,z)>=0&&h.T-h.tP<.4)return // Un toque en el cuenco: el puñado se queda en la mano.
  cae1(9,.035)}
 function base(x,z){const r=hypot(x-mia.x,z-mia.z)/mia.k;if(r<RADIO_P*1.03){let n=0;for(const o of sueltos.L)if(o.de===mia&&!o.cayendo){const dx=o.wx0-x,dz=o.wz0-z;if(dx*dx+dz*dz<.00026)n++}return mia.y+altura(r,mia)*mia.k+min(.022,n*.0042)}if(r<.246)return TABLA[1]+.001;for(const B of h.bow)if(B.ve&&hypot(x-B.x,z-B.z)<.055*B.k)return B.y+.05*B.k;return z<.27&&z>-.8?MESA+.001:.078}
 function posada(o){o.cayendo=false;const r=hypot(o.x-mia.x,o.z-mia.z)/mia.k;suena('pizzaQueso',o.x,o.y,o.z,{fuerza:.34+.2*random(),tono:.7+.7*random()})
  if(r<RADIO_P*1.03){o.wx0=o.x;o.wz0=o.z;const c=cos(mia.giro),n=sin(mia.giro),dx=(o.x-mia.x)/mia.k,dz=(o.z-mia.z)/mia.k,X=dx*c-dz*n,Z=dx*n+dz*c,g=(atan2(Z,X)+TAU)%TAU;Object.assign(o,{de:mia,gajo:floor(g/(TAU/GAJOS)),x:X,y:(o.y-mia.y)/mia.k,z:Z,quieto:true});(mia.encima||=[]).push(o);h.echados++;h.idea=0;comenta()}
  else if(o.y<.2){motas(o.x,.09,o.z,{n:2,color:TINTA[o.tipo],vel:.2,sube:.3,cae:2,dur:.4,tam:.01,crece:1,alfa:1});o.muere=1.2}else{for(let b=0;b<3;b++){const B=h.bow[b];if(o.tipo===B.tipo&&hypot(o.x-B.x,o.z-B.z)<.055*B.k){Object.assign(o,{cuenco:b,bx:(o.x-B.x)/B.k,by:.05,bz:(o.z-B.z)/B.k,fijo:true,k0:o.k});B.quedan++}}}}
 function comenta(){
  if(h.fase!=='monta')return
  const n=h.echados,L=mia.encima;if(n===3)carta.listo(true);if(h.dicho<1&&n>=7){let x=0,z=0;for(const o of L){x+=o.x;z+=o.z}x/=n;z/=n;let d=0;for(const o of L)d+=hypot(o.x-x,o.z-z)/n;if(d<.035){h.dicho=1;tito.di('¡Eso ya no es pizza, es un volcán!',{dur:2})}else if(n>=11){h.dicho=1;tito.di(elige(['¡Qué mano tienes! Como quien siembra.','Bien repartido. Tú ya has hecho esto.']),{dur:2})}}
  else if(h.dicho<2&&n>=26){h.dicho=2;tito.di(elige(['¡Sin miedo, que invita la casa!','¡Eso va a pesar más que yo!']),{dur:2})}else if(h.dicho<3&&n>=44){h.dicho=3;tito.di('Madre mía. Voy a por la pala grande.',{dur:2})}}
 function montaF(dt){
  mueveCuencos(dt);const k=esc.teclas,H=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),V=(k.ArrowUp||k.KeyW?1:0)-(k.ArrowDown||k.KeyS?1:0);if(H||V){h.px=lim(h.px+H*dt*.9,-.95,.95);h.py=lim(h.py+V*dt*1.1,-.95,.95);h.idea=0}
  let [x,z]=apunta(MESA+.09),y=MESA+.135;x=lim(x,-.62,.58);z=lim(z,-.42,.30);let rap=26
  if(h.viaje){const j=h.viaje,B=h.bow[j.b];j.t+=dt;if(j.t<.17){x=B.x;z=B.z;y=B.y+.115-.045*suave((j.t-.08)/.08);rap=30}else if(!j.ya){j.ya=true;x=B.x;z=B.z;y=B.y+.07;if(!punado(j.b)){h.viaje=null}}else{y=B.y+.10+.05*suave((j.t-.17)/.08);if(j.t<.24){x=B.x;z=B.z}if(j.t>(j.vuelve?.34:.24)){h.viaje=null;h.ritmo=.02;if(!h.abajo&&h.alLlegar&&j.vuelve)M.luego(.05,()=>{if(h.fase==='monta'&&!h.abajo)cae1(9,.03)});h.alLlegar=false}}}
  else if(h.abajo&&h.carga.length&&sobrePizza(x,z)){// Como quien siembra: cae uno, y otro, y otro, mientras paseas la mano.
   y=mia.y+.118+.010*sin(h.T*30);h.ritmo-=dt*(1+3.2*min(1,hypot(h.vel[0],h.vel[2])*2));if(h.ritmo<=0){h.ritmo=.13;cae1(1,.016)}}
  else if(h.abajo&&!h.carga.length&&h.pul==='pizza'&&sobrePizza(x,z)&&h.bow[h.bol].quedan>0){h.viaje={b:h.bol,t:0,vuelve:true}}
  const a=h.man,x0=a[0],z0=a[2],f=1-exp(-rap*dt);a[0]+=(x-a[0])*f;a[1]+=(y-a[1])*f;a[2]+=(z-a[2])*f;h.vel[0]=mez(h.vel[0],(a[0]-x0)/max(dt,.004),.4);h.vel[2]=mez(h.vel[2],(a[2]-z0)/max(dt,.004),.4)
  for(const o of h.carga){o.x=a[0]+o.mano[0];o.y=a[1]+o.mano[1]-.012;o.z=a[2]+o.mano[2]}
  tito.ojea=[a[0],MESA,a[2]];if(!h.echados&&(h.idea+=dt)>6){h.idea=-3;tito.di(elige(['A puñados, sin vergüenza.','Coge de un cuenco y suéltalo encima.']),{dur:2})}
  esc.ensenaSi(h.echados||h.abajo?null:'desliza',dt,1.6)
  const T_=enMia(a[0],a[1],a[2]),lleno=h.carga.length>0,w_=muneca('pinza',T_,.98,.30,0);h.mu=h.mu?h.mu.map((c,i)=>c+(w_[i]-c)*(1-exp(-40*dt))):w_
  const lejos=lim((.20-a[2])/.45)+lim((abs(a[0]-PIE[0])-.12)/.4)*.6;return {pov:true,inclina:.14+.34*min(1.2,lejos),fondo:.05*lejos,giro:.35*lim((a[0]-PIE[0])/.4,-1,1),vista:M.vista(...aMundo(a[0],a[1],a[2])),cara:{contenta:.8},mano:g=>g<0?{k:1,x:h.mu[0],y:h.mu[1],z:h.mu[2],rx:.98,ry:.30,rz:0,forma:'pinza',fuera:.9}:{k:.9,...apoya(g)}}}
 // ── 5 · Al horno, y el punto justo ──
 function alHorno(){
  if(h.fase!=='monta')return;if(!h.echados&&!h.sosa){h.sosa=true;tito.di('¿Así, pelada? Échale algo, anda. O dale otra vez.',{dur:2.4});return}
  soltarMano();h.viaje=null;fase('alhorno');h.mu=null;tito.ojea=null;tito.prisa=1;h.dentro=false;h.sacada=null;tito.di(elige(['Avísame tú cuando esté, ¿eh?','Ojo al borde: cuando dore, ¡gritas!']),{dur:2.3})
  tito.haz((function*(){const A=tito.tareas;yield* A.aPala(mia);yield* A.alHorno(mia,.86);h.dentro=true;yield* espia()})())}
 // Se aparta para que lo veas, apoyado en la pala, mirando el horno y mirándote a ti.
 function* espia(){const mia=h.q;const {lleva,quieto,cara}=tito.ayuda,A=tito.tareas;tito.paso='espia';yield* A.ve(-.02,-1.22,.9);let t=0;while(true){t+=tito.dt;tito.pala.visible=true;tito.pala.position.set(-.34,1.56,-1.34);tito.pala.rotation.set(-PI/2+.08,0,-.04);lleva(tito.dcha,-.32,1.36,-1.24,-.5,0,1.2,1,{fuera:1});tito.ayuda.suelta(tito.izda);tito.mira=t%2.6<1.5?[BOCA[0],1.24,-2.0]:null;const pr=lim((mia.hecho-.9)/.35);quieto({ladea:.04*sin(t*3),inclina:.05+.10*pr});cara.ceja=.7*pr;cara.pasma=.5*lim((mia.hecho-1.12)/.2);yield}}
 function hornoF(dt){
  const mia=h.q;if(h.pan)ponPan(dt);else mueveCuencos(dt);if(h.fase==='alhorno'){if(h.dentro){fase('horno');M.ojoNuevo=false;if(h.pan)pan.giro=0}return {pov:true,inclina:.1,mano:g=>({k:.8,...apoya(g)})}}
  if(!h.sacada){const antes=mia.hecho;mia.hecho=min(1.5,h.t/7.2*1.5);for(const o of mia.encima||[])o.hecho=mia.hecho;horno.aviva(.12);const c=mia.hecho,ju=abs(c-1)<.125;carta.reloj(c,ju);if(h.pan&&(h.cru=(h.cru||0)-dt)<0&&c>.3){h.cru=.5+.4*random();suena('pizzaCras',BOCA[0],1.25,-2.1,{fuerza:.12,tono:1.9+.4*random()})}
   if((h.chup=(h.chup||0)-dt)<0){h.chup=mez(.55,.16,lim(c));if(c>.25)suena('pizzaChup',BOCA[0],1.25,-2.1,{fuerza:.35+.45*lim(c),tono:.8+.6*random()})}if(antes<.875&&c>=.875)M.sonar('pizzaChas',{fuerza:.7});if(c>1.14&&(h.hum=(h.hum||0)-dt)<0){h.hum=.09;motas(BOCA[0]+.1*(random()-.5),1.36,-1.86,{n:1,color:['#5a5148','#7b7065'],vel:.10,sube:.55,cae:-.15,roza:1.2,dur:1.2,tam:.10,crece:3,alfa:.35,suave:true})}
   if(c>=1.36)ya(true)}
  return {pov:true,inclina:.1,mano:g=>({k:.8,...apoya(g)})}}
 function ya(solo){
  if(h.fase!=='horno'||h.sacada!=null)return;const mia=h.q;h.sacada=mia.hecho;carta.fase('');if(!solo)M.dice('yo',elige(['¡Ya!','¡Ahora!','¡Sácala!']),{dur:.9,en:[.5,.88]});const c=h.sacada,p=c<.80?'cruda':c<.875?'cruda':c<=1.125?'justa':c<1.33?'tostada':'negra';h.punto=p
  if(p==='justa'){M.luego(.25,()=>M.sonar('pizzaLista'));const E=K.partida.masa;E.j=(E.j||0)+1}
  tito.haz((function*(){const A=tito.tareas;tito.ayuda.cara.pasma=0;tito.ayuda.cara.ceja=0;tito.prisa=solo?1.5:1.15;yield* A.saca(mia);tito.di(elige((h.pan?PUNTO_PAN:PUNTO)[p]),{dur:2.3});h.vuelve=true;yield* A.trae(mia,TABLA[0],TABLA[2],TABLA[1]+.002);if(h.pan){fase('mira');yield* A.espera(.25);if(p==='justa')yield* A.beso();else yield* A.espera(.7);tito.prisa=1;fase('estante');yield* alEstante();return}mia.giro=Math.round(mia.giro/(PI/3))*(PI/3);if(p==='justa')yield* A.beso();if(h.fase==='sale'){fase('corta')}tito.prisa=1;yield* A.corta(mia,.9);h.cortada=true;yield* A.aparte()})());h.vuelve=false;h.cortada=false;fase('sale');if(h.pan)pan.giro=PI}
 function saleF(dt){
  if(h.pan)ponPan(dt);else mueveCuencos(dt);if(h.cortada){fase('porcion');h.cuencosFuera=true;h.j=masCerca();siembraHilos(mia,h.j);h.L=h.Lv=h.do=h.dv=0;h.tira=false;h.man=[mia.x,MESA+.09,mia.z+.30];h.mu=null}
  return {pov:true,inclina:.12,vista:M.vista(...aMundo(h.q.x,h.q.y,h.q.z)),cara:{contenta:1},mano:g=>({k:.85,...apoya(g)})}}
 // El gajo que da a este lado.
 function masCerca(){let b=0,d=-9;for(let j=0;j<GAJOS;j++){const a=(j+.5)*TAU/GAJOS,z=-cos(a)*sin(mia.giro)+sin(a)*cos(mia.giro);if(z>d){d=z;b=j}}return b}
 // ── 6 · La porción ──
 function porcionF(dt){
  mueveCuencos(dt);const T=esc.teclas,sube=T.Space||T.Enter||T.ArrowUp||T.KeyW||T.KeyE;let m=h.L
  if(sube)m=h.L+.12;else if(h.tira)m=lim((h.py-h.agarra)*1.55+.06,0,1.15);else m=h.L>.55?1.2:h.t>5.5?h.L+.08:0;h.Lv+=((m-h.L)*160-20*h.Lv)*dt;h.L=lim(h.L+h.Lv*dt,0,1.15);const L=h.L,a=(h.j+.5)*TAU/GAJOS
  if(L>.02&&!h.sono){h.sono=true;M.sonar('pizzaHilo')}if(L<=.01)h.sono=false;if(L>.02&&(h.hi=(h.hi||0)-abs(h.Lv)*dt)<0){h.hi=.30;M.sonar('pizzaHilo',{fuerza:.5,tono:.9+.4*L})}
  levanta(mia,h.j,0,.24*L**1.05,.115*suave(L*1.2),-.34*sin(min(1,L*1.5)*PI*.5));h.dv=(h.dv||0)+((.30*suave(L*1.6)*(.6+.4*min(1,mia.hecho?1/mia.hecho:1))-(h.do||0))*150-7*(h.dv||0)-h.Lv*3)*dt;h.do=lim((h.do||0)+h.dv*dt,0,.42);mia.gajos[h.j].dobla=h.do;const n=tiraHilos(mia,h.j,dt);v.set(cos(a)*.90,.02,sin(a)*.90).applyMatrix4(mia.gajos[h.j].matriz)
  esc.ensenaSi(h.L>.1?null:'desliza',dt,.8);if(L>.985){coge(mia,h.j,(mia.encima||[]).filter(o=>o.gajo===h.j));if(mia.encima)mia.encima=mia.encima.filter(o=>o.gajo!==h.j||(sueltos.L.splice(sueltos.L.indexOf(o),1),false));fase('fin');h.fin='bocado';M.ojoNuevo=true;h.mu=null;porcion.manda=true;porcion.extra={sinMochila:false,mano:g=>null};tito.di('Cuidado, que quema.',{dur:1.8})}
  const T_=enMia(v.x,v.y-.012,v.z+.012),w_=muneca('agua',T_,.16+.3*L,0,PI),k=suave(h.t/.35);h.mu=h.mu?h.mu.map((c,i)=>c+(w_[i]-c)*(1-exp(-45*dt))):w_
  return {pov:true,inclina:.12,vista:M.vista(...aMundo(v.x,v.y,v.z)),cara:{contenta:1,risa:.75*suave((L-.12)*2.2),ceja:.5*L},mano:g=>g<0?{k,x:h.mu[0],y:h.mu[1],z:h.mu[2],rx:.16+.3*L,ry:0,rz:PI,forma:'agua',fuera:.7}:{k:.85,...apoya(g)}}}
 // El primer bocado, visto desde dentro del mostrador; el resto, por ahí.
 function finF(dt){
  if(h.fin==='pan'){if(h.t>1.9||h.t>.5&&h.abajo2)K.soltar();return {pov:false,vista:M.vista(...aMundo(...HUECO(h.hueco))),cara:{contenta:1.3,risa:.7},mano:g=>({k:.85,...apoya(g)})}}
  if(h.fin==='llevar'){restos(h.V,dt);if(h.t>.5)K.soltar();return null}
  restos(mia,dt);if(h.t>.52&&!h.mor){h.mor=true;porcion.muerde()}if(h.t>2.5&&h.mor||h.t>.6&&h.abajo2)K.soltar();return null}
 function encuadrar(a,dt){
  const V=vertical(),f=h.fase;h.pov=false
  if(f==='entrega'||f==='alhorno'&&h.pan&&tito.paso!=='alHorno'||f==='mira'){// Desde dentro del mostrador: tu figura delante y tu cara detrás.
   if(h.corteP!==2){h.corteP=2;M.ojoNuevo=true}const u=f==='mira'?suave(h.t/1.6):0,c=K.player.head.getWorldPosition(v),x=f==='mira'?.30:.44,m=aMundo(mez(h.q.x,-.04,.5),f==='mira'?1.235:1.26,.10);M.camara(aMundo(V?x*.55:x-.05*u,f==='mira'?1.47-.03*u:1.50,V?-.74:-.60),[mez(m[0],c.x,.35),mez(m[1],c.y,.35),mez(m[2],c.z,.35)],{fov:V?60:48-3*u,dt,k:7});return}
  if(f==='estante'||f==='fin'&&h.fin==='pan'){const [X,Y,Z]=HUECO(h.hueco),n=f==='fin'?suave(h.t/.8):0;if(h.corteP!==3){h.corteP=3;M.ojoNuevo=true}camara([mez(V?.88:.94,mez(X,.60,V?.10:.35),n),mez(1.64,Y+.10,n),mez(V?1.60:1.24,V?.62:.78,n)],[mez(V?.88:.86,mez(X,.60,V?.08:.34),n),mez(1.57,Y+.02,n),mez(-.5,Z-.1,n)],{fov:V?mez(60,46,n):mez(48,42,n),dt,k:7});return}
  // Su cara entera, gorro incluido, por encima de la barra del cristal, y delante las tres pizzas. En pantalla alta hace falta irse atrás: ahí se te ve de espaldas, señalando.
  if(f==='llega'||f==='elige'||f==='despacha'||f==='fin'&&h.fin==='llevar'){const p=vitrina[h.i],x=mez(.93,p.x,V?.16:.10),u=f==='llega'?suave((h.t-.05)/.6):1;if(V)camara([mez(x-.30,x-.06,u),mez(1.95,2.10,u),mez(2.05,1.56,u)],[x-.06,mez(1.50,1.45,u),-.62],{fov:70,dt,k:f==='llega'?5:6});else camara([mez(x-.60,x-.06,u),mez(1.86,1.78,u),mez(1.35,.76,u)],[x,1.55,-.90],{fov:61,dt,k:f==='llega'?5:7});h.pov=u>.9;return}
  if(f==='masa'){const u=suave((h.t-.1)/.6),b=suave(tito.listo||/salsa|queso/.test(tito.paso)?1:0);h.bj=hacia(h.bj??0,b,3.2,dt);camara([PIE[0]+.02,mez(1.60,1.80,h.bj),mez(.46,.40,h.bj)],[mez(-.03,TABLA[0],h.bj),mez(V?1.60:1.585,1.095,h.bj),mez(-.80,-.285,h.bj)],{fov:V?mez(72,76,h.bj):mez(64,65,h.bj),dt,k:u<1?6:9});h.pov=true;return} // Mientras la hace bailar, entero: del gorro a las manos.
  h.bj=0
  if(f==='monta'||f==='corta'||f==='alhorno'&&tito.paso!=='alHorno'||f==='sale'&&h.vuelve){if(f==='sale'&&h.corteA!=='v'){h.corteA='v';M.ojoNuevo=true}camara([PIE[0]+.02,1.80,.40],[TABLA[0],1.095,V?-.22:-.285],{fov:V?76:65,dt,k:f==='sale'?7:12});h.pov=true;return}
  if(f==='alhorno'||f==='sale'){// Desde dentro del horno: el arco enmarca su cara, la pizza viene hacia ti, o se va, y al fondo se te ve esperando.
   if(h.corteA!==f){h.corteA=f;M.ojoNuevo=true}camara([BOCA[0]+.10,1.315,-2.46],[BOCA[0]-(V?.02:.03),1.385,-1.2],{fov:V?74:60,dt,k:9});return}
  h.corteA=null;if(f!=='porcion'&&f!=='fin')h.corteP=0
  if(f==='horno'){const u=min(1,h.t/7);if(!h.corteH){h.corteH=true;M.ojoNuevo=true}camara([BOCA[0]+(V?.05:.12)-.02*u,1.50-.03*u,V?-1.14:-1.20-.08*u],[BOCA[0]+(V?.03:0),1.245,-2.08],{fov:V?50:41,dt,k:5});return}
  h.corteH=false
  // La porción, vista desde dentro del mostrador: la pizza delante, los hilos en medio y tu cara detrás. Y sin cortar, el primer bocado.
  if(f==='porcion'||f==='fin'){const L=f==='fin'?1:suave(h.L*.8),n=f==='fin'?suave(h.t/.7):0;if(h.corteP!==1){h.corteP=1;M.ojoNuevo=true}const r=aMundo(mez(V?.24:.36,V?.26:.36,n),mez(mez(1.53,1.55,L),1.545,n),mez(V?-.72:-.60,V?-.52:-.44,n)),c=K.player.head.getWorldPosition(v),m=aMundo(mez(-.05,-.04,L),mez(1.25,1.33,L),mez(.06,.18,L));M.camara(r,[mez(m[0],c.x,n),mez(m[1],c.y-.13,n),mez(m[2],c.z,n)],{fov:V?mez(62,48,n):mez(54,38,n),dt,k:7})}}
 // En sus ojos, ni cabeza ni cuello: al inclinarse asomaría.
 const cuello=si=>K.player.figura.H.cuello.scale.setScalar(si?.001:1)
 const MODOS={entrega,mira:miraF,estante:estanteF,llega,elige:eligeF,masa:masaF,monta:montaF,alhorno:hornoF,horno:hornoF,sale:saleF,corta:saleF,porcion:porcionF,despacha:despachaF,fin:finF}
 const motor={h,esc,carta,cine:true,conPorcion:true,despeja:1,abrir,tecla:x=>esc.tecla(x),encuadrar,
  avanzar(dt){h.t+=dt;h.T+=dt;const b=MODOS[h.fase]?.(dt);if(K.activo?.motor!==motor)return 'idle';if(b){const pov=b.pov&&h.pov&&M.ojo.distanceTo(w.set(K.p.x,K.p.y+1.3,K.p.z))<.68;delete b.pov;M.cuerpo({firme:1,...b,sinCabeza:pov,sinMochila:pov});cuello(pov)}return 'idle'},
  cerrar(){
   const f=h.fase;tito.rotulo=null;if(h.pan){acabaPan(f);return}const comio=f==='fin';esc.cerrar();cuello(false);carta.fase('');K.lente?.();hilos.empieza();hilos.acaba();h.hilos=null;h.dada=h.mor=h.sosa=false;h.lleno=0;porcion.manda=false;porcion.extra=null;tito.prisa=1;tito.ojea=null;tito.ayuda.cara.pasma=tito.ayuda.cara.ceja=0;cuencos.visible=false;for(const x of vitrina)x.sube=0
   if(!porcion.donde)M.cuerpo(null)
   // La pizza que se queda en la tabla la guarda Tito en su caja; si aún no era pizza, se la lleva a lo suyo.
   sueltos.L.splice(0,sueltos.L.length,...sueltos.L.filter(o=>o.de===puesto.suya||o.de===mia&&comio));if(comio&&h.fin==='bocado'){puesto.ocupado=true;const da=motor.regalo?.tras();tito.haz((function*(){const A=tito.tareas;yield* A.saluda(elige(['¡Que aproveche!','¡Vuelve cuando quieras!','¡A comer, que se enfría!']));if(da)yield* motor.regalo.regala();yield* A.alaCaja(mia);quitaMia();puesto.ocupado=false;tito.libre()})())}else if(!(comio&&h.fin==='llevar')){quitaMia();puesto.ocupado=false;tito.libre()}
   const x=lx();pon(lim(x,-.4,1.3),null,max(lz(),.98));K.p.y=M.suelo(K.p.x,K.p.z);h.fase='';M.ojoNuevo=true}}
 function tecla(c){
  if(/^Digit[123]$|^Numpad[123]$/.test(c)){const i=+c.slice(-1)-1;if(h.fase==='elige'||h.fase==='llega')return escoge(i);if(h.fase==='monta'){soltarMano();h.viaje={b:i,t:0,vuelve:false}}return}
  if(h.fase==='elige'||h.fase==='llega'){if(/^(ArrowRight|KeyD)$/.test(c))return senala(min(2,h.i+1));if(/^(ArrowLeft|KeyA)$/.test(c))return senala(max(0,h.i-1));if(c==='KeyX')return prisa();if(/^(Space|Enter|KeyE)$/.test(c))return escoge(h.i);return}
  if(h.fase==='monta'){if(c==='KeyE')return alHorno();if(/^(Space|Enter)$/.test(c)){h.tecleo=true;if(!h.hizo.tec){h.hizo.tec=1;const [x,z]=apunta(MESA+.05);if(!sobrePizza(x,z)&&enCuenco(x,z)<0){h.px=0;h.py=-.12}}pulsa()}return}
  if(h.fase==='horno'&&/^(Space|Enter|KeyE)$/.test(c))return ya()
  if(/^(Space|Enter|KeyE)$/.test(c)){if(h.fase==='masa')tito.prisa=3.4;if(/corta|sale|mira|estante/.test(h.fase))tito.prisa=2.2;if(h.fase==='entrega')h.salta=true;if(h.fase==='fin')h.abajo2=true}}
 // ── Tu figura, al horno ──
 // La masa de verdad, donde diga `pan`; con el calor se tuesta y se infla.
 function ponPan(dt){const g=D.sitio,a=aMundo(pan.x,pan.y,pan.z);g.position.set(a[0],a[1],a[2]);g.rotation.set(pan.rx,HAC+PI+pan.giro,pan.rz);g.scale.setScalar(pan.k);D.vista.material.uni.uTueste.value=pan.hecho;masa.vol+=(h.vol0*(1+.28*suave((pan.hecho-.12)/.7))-masa.vol)*min(1,dt*4);masa.ax=masa.ay=masa.az=0;masa.paso(dt);D.vista.pinta();D.pega.pinta(dt)}
 function abrePan(colada){
  Object.assign(h,{pan:true,q:pan,T:0,abajo:false,abajo2:false,salta:false,px:0,py:-.1,salto:{t:0,x:lx(),z:lz()},hizo:{},fin:null,sacada:null,posada:0,vuelve:false,cortada:false,dentro:false,lleno:0,corteA:null,corteH:false,corteP:0,mu:null,chup:0,hum:0,vol0:masa.vol,sec0:masa.seca,hueco:min(TOPE-1,K.partida.masa?.p?.length||0)});quitaMia()
  esc.abrir({pulsa,mueve,suelta,tecla,levanta(){}});M.desdeAqui();porcion.limpiar();puesto.ocupado=true;tito.prisa=1
  const g=D.sitio;K.scene.add(g);g.visible=true;D.vuelo.quita();D.molde.quita();D.donde='horno';Object.assign(masa,{suelo:0,monta:0,caida:0,perfil:null});h.forma=masa.empaqueta();Object.assign(pan,{ve:true,giro:0,rx:0,rz:0,k:1,hecho:0})
  // Colada por la boca del horno desde el paseo: ya está dentro, y tú de un salto en la caja, a vigilar.
  if(colada){tito.arrincona(pan)(1);Object.assign(pan,{x:BOCA[0]+.02,y:1.196,z:-2.12});h.dentro=true;masa.aplasta(.72,.05);h.salto={t:9,ya:true,x:PIE[0],z:PIE[2]};pon(PIE[0],PIE[1],PIE[2]);K.rumbo=HAC;fase('horno');tito.haz((function*(){yield* tito.aparta();tito.limpiaMano();tito.aparca();yield* espia()})());return}
  fase('entrega')
  tito.haz((function*(){yield* tito.aparta();tito.limpiaMano();tito.aparca();yield* tito.tareas.ve(-.04,-1.0,0);yield* tito.tareas.vigila()})())}
 // Subes a la caja con ella en las palmas y la dejas en la tabla.
 function entrega(dt){
  const d=sube(dt),u=suave((h.t-.92)/.42),a=K.rumbo,P_=aLocal(K.p.x+.37*sin(a),K.p.y+.93,K.p.z+.37*cos(a));pan.x=mez(P_[0],TABLA[0],u);pan.y=mez(P_[1],TABLA[1]+.002,u)+.05*sin(PI*u);pan.z=mez(P_[2],TABLA[2]+.02,u);pan.giro=PI*suave(u*1.2-.1)
  if(u>=1&&!h.posada){h.posada=h.t;suena('masaPlas',pan.x,pan.y,pan.z,{fuerza:.45,tono:1.1});motas(pan.x,pan.y+.02,pan.z,{n:7,color:['#fffaf0','#f4ead6'],vel:.4,sube:.2,cae:.9,roza:2.4,dur:.6,tam:.02,crece:2,alfa:.55,suave:true});masa.aplasta(.95,.06);tito.ayuda.cara.pasma=.6;tito.di(COMENTA[D.figura]||COMENTA.bola,{dur:2.3})}
  ponPan(dt);const l=h.posada?h.t-h.posada:0;if(l>1.95||l>.2&&h.salta){tito.ayuda.cara.pasma=0;fase('alhorno');h.dentro=false;tito.haz((function*(){const A=tito.tareas;yield* A.aPala(pan);yield* A.alHorno(pan,.86);h.dentro=true;yield* espia()})())}
  const T_=enMia(pan.x,pan.y,pan.z),s=suave((l-.05)/.35);return {agacha:d,inclina:.08+.22*u*(1-s),vista:M.vista(...aMundo(pan.x,pan.y+.05,pan.z)),cara:{contenta:1.1,ceja:.5,risa:.6*s},mano:x=>{const q=apoya(x);return {k:1,x:mez(T_[0]+x*.074,q.x,s),y:mez(T_[1]-.012,q.y,s),z:mez(T_[2]-.085,q.z,s),rx:mez(.12,q.rx,s),ry:mez(-x*.45,q.ry,s),rz:0,forma:s>.5?'agua':'cuenco',fuera:.95}}}}
 function miraF(dt){ponPan(dt);const k=suave(h.t/.25);return {inclina:.10+.03*sin(h.T*8),vista:M.vista(...aMundo(pan.x,pan.y+.03,pan.z)),salto:.03*abs(sin(h.t*9))*suave(1-h.t/.8),cara:{contenta:1.3,risa:.9*k,ceja:.6*k,pasma:.4*(1-k)},mano:g=>({k:1,x:g*mez(.20,.12,k),y:1.12+.03*sin(h.T*10),z:.26,rx:-.9,ry:-g*.3,rz:g*.3,forma:'abierta',fuera:1})}}
 function estanteF(dt){ponPan(dt);return {inclina:.05,vista:M.vista(...aMundo(pan.x,pan.y,pan.z)),cara:{contenta:1.1,pasma:h.aire?.5:0},mano:g=>({k:.85,...apoya(g)})}}
 // Al estante de los artistas, de un «¡hop!».
 function* alEstante(){
  const A=tito.tareas,{lleva,quieto,cara}=tito.ayuda,[X,Y,Z]=HUECO(h.hueco),c=puesto.panes.medida(masa),x1=min(X-.5,.60),coge=(b=0)=>{const R=.075+.02*b;lleva(tito.dcha,pan.x-R,pan.y+.045,pan.z-.115,-1.35,0,.35,.25);lleva(tito.izda,pan.x+R,pan.y+.045,pan.z-.115,-1.35,0,-.35,.25);tito.mira=[pan.x,pan.y,pan.z]};tito.paso='estante';yield* A.ve(-.04,-.965,0)
  yield* A.espera(.24,u=>{quieto({inclina:.46*suave(u),fondo:.05*suave(u)});coge(1-u)});tito.suena('masaBulto',pan.x,pan.z,{fuerza:.5,tono:.8});const z0=pan.z,y0=pan.y;yield* A.espera(.34,u=>{const s=suave(u);quieto({inclina:.46*(1-s)+.04,fondo:.05*(1-s)});pan.y=mez(y0,1.30,s);pan.z=mez(z0,-.60,s);coge()})
  const g=A.ve(x1,-1.0,.10),dx=pan.x-tito.root.position.x;while(!g.next().done){pan.x=tito.root.position.x+dx;pan.y=1.30+.012*sin(h.T*16);coge();yield}
  tito.di('¡Al estante de los artistas! ¡Hop!',{dur:1.8});yield* A.espera(.30,u=>{const s=suave(u);quieto({agacha:.14*s,inclina:.06*s});pan.y=1.30-.11*s;coge();tito.mira=[X,Y,Z]})
  const xa=pan.x,ya=pan.y,za=pan.z,xb=X+c.dx,yb=Y+c.dy,zb=Z+c.dz;h.aire=true;tito.suena('masaSube',pan.x,pan.z,{fuerza:.7});yield* A.espera(.56,u=>{pan.x=mez(xa,xb,u);pan.z=mez(za,zb,u);pan.y=mez(ya,yb,u)+.34*4*u*(1-u);pan.k=mez(1,c.k,u);pan.rx=(c.rx-2*PI)*suave(u);pan.giro=PI*(1-suave(u));quieto({nuca:-.12});cara.pasma=.5;const b=suave(u*3);lleva(tito.dcha,xa-.12-.05*b,1.35+.12*b,za-.10,-1.1,PI*.9,.3,.05,{fuera:.9});lleva(tito.izda,xa+.12+.05*b,1.35+.12*b,za-.10,-1.1,PI*1.1,-.3,.05,{fuera:.9});tito.mira=[pan.x,pan.y,pan.z]})
  h.aire=false;pan.rx=c.rx;pan.giro=0;pan.k=c.k;cara.pasma=0;tito.suena('masaCoco',X,Z,{fuerza:.8,tono:.7});const w_=aMundo(X,Y,Z+.03);M.motas({x:w_[0],y:w_[1]+.02,z:w_[2]},{n:12,color:['#ffe7a3','#fffaf0','#e8c58c'],vel:.5,sube:.45,cae:1.6,roza:1.8,dur:.7,tam:.014,crece:1.2,alfa:.9});yield* A.espera(.26,u=>{pan.y=yb+.035*sin(PI*u);tito.mira=[X,Y,Z]});pan.y=yb;yield* A.espera(.02);alFin()}
 function alFin(){M.sonar('pizzaLista');guardaPan();fase('fin');h.fin='pan';M.dice('yo',elige(['¡Mirad, es el mío!','¡Qué bien queda ahí!','Mañana vuelvo a verlo.']),{dur:1.7});tito.haz((function*(){yield* tito.tareas.ve(.56,-1.02,.46);yield* tito.tareas.beso();yield* tito.tareas.saluda('',.9);puesto.ocupado=false;tito.libre()})())}
 // Se queda en el estante, con el punto que le diste, y se guarda con la partida.
 function guardaPan(){const e=K.partida.masa||(K.partida.masa={v:0,r:0}),q={f:h.forma,n:D.figura||'bola',t:Math.round(100*lim(h.sacada??1,.35,1.5)),...D.pega.empaqueta()};D.vista.material.uni.uTueste.value=0;pan.ve=false;D.sitio.scale.setScalar(1);if(!D.cargando){e.p=[...(e.p||[]),q].slice(-TOPE);D.tira();puesto.panes.pinta(e.p,K.nombre())}else D.donde=null}
 // Irse a medias: si aún estaba cruda, vuelve a tus manos; si ya había entrado, Tito la acaba y la sube al estante.
 function acabaPan(f){
  h.pan=false;h.q=mia;esc.cerrar();cuello(false);carta.fase('');K.lente?.();tito.prisa=1;for(const k of ['pasma','ceja'])tito.ayuda.cara[k]=0
  if(D.donde==='horno'){if(f==='entrega'||f==='alhorno'&&!h.dentro){D.vista.material.uni.uTueste.value=0;pan.ve=false;masa.vol=h.vol0;D.sitio.scale.setScalar(1);D.donde='mano'}else{h.sacada??=1;guardaPan();if(!D.cargando)tito.di('Vete, vete, que te lo acabo yo. ¡Al estante!',{dur:2.2})}}
  M.cuerpo(null);if(f!=='fin'){puesto.ocupado=false;tito.libre()}const x=lx();pon(lim(x,-.4,1.3),null,max(lz(),.98));K.p.y=M.suelo(K.p.x,K.p.z);h.fase='';M.ojoNuevo=true}
 return Object.assign(motor,{pan,pide(){if(K.activo&&K.activo.motor)return false;if(D.deTito){D.diana.limpiar();D.alaBolsa()}h.pan=false;h.q=mia;K.motor(motor,'');abrir();return true},
  hornea(){if(K.activo?.motor||!/^(bolsa|mano)$/.test(D.donde||''))return false;if(porcion.donde)porcion.engulle();M.cuerpo(null);K.motor(motor,'');abrePan();return true},
  canasta(){if(K.activo?.motor||!D.donde)return false;if(porcion.donde)porcion.engulle();M.cuerpo(null);K.motor(motor,'');abrePan(true);return true}})}
