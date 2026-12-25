// «¿A que no te atreves?»: la pandilla, amontonada en la esquina de la casa del loco, te pica. Hay que ir
// de puntillas hasta la verja, coger el candado y aguantar mientras cuentan a gritos y dentro pasan cosas.
// Se aguante lo que se aguante, acaba igual: todos corriendo, chillando y muertos de risa, y tú en medio.
// Lo que ha pasado de verdad cada uno lo cuenta a su manera.
import * as T from 'three'
import {crearEscena} from '../escena.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random,floor}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v))
const PEQUES=[0,4,22,13,7,9],NUM=['','UNO','DOS','TRES','CUATRO','CINCO','SEIS','SIETE','OCHO','NUEVE','DIEZ','ONCE','DOCE','TRECE','CATORCE','QUINCE','DIECISÉIS','DIECISIETE']
// En metros de la casa (ver casa-loco.js): la esquina, la fila de cabezas y el paseo hasta el candado.
const ESQ=[5.95,-3.85],AQUI=[4.35,-4.85],FILA=[[5.93,-3.34],[6.20,-3.31],[6.50,-3.27],[6.80,-3.22]],AGACHA=[1.30,.80,.30,0],ASOMA=[.80,.98,1.16,1.36],ALZA=[0,0,.02,.09]
const IDA=[AQUI,[3.1,-4.52],[1.2,-4.42],[-.02,-4.34],[-.36,-3.89]]
// Por dónde se huye, ya en metros del camping, y detrás de qué pino se para a respirar.
const HUIDA=[[-.36,-3.95],[1.1,-4.75],[4.6,-5.05],[7.6,-4.95]],LEJOS=[[121.2,178.7],[124.6,180.6],[127.7,182.4],[128.9,184.3]],CORRO={x:128.6,z:185.2,g:.92}
// ── Lo que se dice ──
// Quién habla: 0 el más pequeño, 3 quien manda. 'yo', quien juega.
const PICA=[
 [[3,'¡Psst! ¿A que no te atreves a tocar el candado?','senala'],[1,'Quien lo toca se queda calvo.'],[2,'¡Qué va! Te sale pelo en las manos.'],['yo','¡Pues claro que me atrevo!']],
 [[3,'Nadie ha pasado de diez.','cruza'],[2,'Mi primo llegó a veinte.'],[1,'Tu primo no sabe contar.'],['yo','Quitad, que voy yo.']],
 [[1,'Hoy está. Se le oye roncar.'],[2,'Eso eran mis tripas.'],[3,'¿Vas tú o voy yo?','jarras'],['yo','Voy yo. Aguántame esto.']],
 [[2,'Ayer se llevó una pelota.'],[0,'Y luego la devolvió.'],[3,'Pues peor me lo pones. ¿Te atreves?','jarras'],['yo','¡A que sí!']],
 [[3,'El candado muerde. Lo sabe todo el mundo.','senala'],[1,'¿Con qué?'],[3,'…Con los dientes del candado.'],['yo','Eso lo tengo que ver.']]]
// Cuando la chancla ya cuelga de la verja.
const CHANCLA=[[1,'¿Esa de la verja no es mi chancla?','senala'],[2,'Pues ve a por ella.'],[1,'…Casi mejor me compro otras.'],['yo','Quitad, miedicas.']]
const VERSIONES=[
 ['Mi primo dice que mide tres metros.','El mío, que cabe en una nevera.','…Será plegable.'],
 ['Solo come pinaza.','¡Qué va! Come pizza del bar.','¿Y quién se la lleva?'],
 ['Antes era capitán de barco.','¿Y el barco?','Es ese. Está del revés.'],
 ['Tiene un perro invisible.','¿Y tú cómo lo sabes?','Porque nunca lo he visto.'],
 ['Solo sale los martes.','¿Y hoy qué es?','…Ve más deprisa.'],
 ['Nadie le ha visto la cara.','Yo sí. De espaldas.','Eso no es la cara.'],
 ['Duerme de pie, como los caballos.','No duerme. Ronca despierto.','Pues como mi padre.'],
 ['Colecciona chanclas izquierdas.','¡La mía! ¡Era la izquierda!','…¿Veis?']]
const ANIMA=['¡Venga, sigue!','¡No mires atrás!','¡Más cerca!','¡Que no muerde!','¡Sin respirar!']
const CUENTOS={
 cuenta:n=>[[1,'¡Sabe contar!','manos'],[2,'Era el eco.','hombros'],[3,`¿Un eco que dice ${NUM[n+1]} si tú dices ${NUM[n]}?`],[2,'…Un eco muy listo.']],
 gato:()=>[[3,'¡Era una PANTERA!','susto'],[1,'¡Con los ojos verdes y seis patas!'],[0,'Era un gato.','hombros'],[3,'…¡Una pantera PEQUEÑA!']],
 pelota:()=>[[1,'¡Nos ha tirado una BOMBA!','susto'],[2,'¡De colores!'],[0,'Era una pelota.','hombros'],[3,'Ya. ¿Y quién la ha tirado?']],
 bu:()=>[[3,'¡Tenías que verte la cara!','risa'],['yo','¿Y el otro «bu»?'],[3,'¿Qué otro?'],[1,'…Yo no he sido.','hombros']],
 candado:()=>[[1,'¡Lo has abierto con la MENTE!','susto'],['yo','¡Si solo lo he mirado!'],[2,'¿Y quién vuelve a cerrarlo?'],['todos','¡YO NO!']],
 estornudo:()=>[[1,'¡Está constipado!','manos'],[2,'Es de dormir sin pijama.'],[0,'Mañana le traemos un caldo.'],[3,'…Con fideos.']],
 chubasquero:()=>[[3,'¡Andaba! ¡Y sin piernas!','susto'],[1,'¡Pero con sombrero!'],[2,'Sería el viento.','hombros'],[0,'¿Qué viento?']]}
const ORDEN=['gato','bu','pelota','candado','estornudo','chubasquero']
const linea=P=>{const c=new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),l=c.getLength(),o={l,p:new T.Vector3(),q:new T.Vector3(),en(d){const u=lim(d/l,0,1);c.getPointAt(u,o.p);c.getTangentAt(min(.999,u),o.q);if(d>l)o.p.addScaledVector(o.q,d-l);return o},cerca(x,z){let m=1e9,r=0;for(let i=0;i<=80;i++){c.getPointAt(i/80,o.p);const d=hypot(o.p.x-x,o.p.z-z);if(d<m){m=d;r=i/80*l}}return r}};return o}

export default {
 id:'atreves',nombre:'A que no te atreves',pista:'Detrás de la casa del loco',peso:2.8,cada:190,lejos:50,cerca:9,
 icono(d){d.forma('M8 10H56V57H8Z','#3a3330');for(let i=0;i<6;i++)d.linea(`M${12+i*8} 8V58`,{g:2.6,c:'#9a5a34'});d.linea('M8 20H56',{g:3,c:'#9a5a34'}).linea('M8 46H56',{g:3,c:'#9a5a34'});d.ovalo(25,31,3.4,4.2,'#e9ff8a').ovalo(39,31,3.4,4.2,'#e9ff8a').ovalo(25.6,31,1,3,'#22262c').ovalo(39.6,31,1,3,'#22262c');d.linea('M27 46Q27 38 32 38Q37 38 37 46',{g:3}).forma('M23 45H41V59H23Z','#ffd35a').ovalo(32,51,2.2,2.6,'#3a3330')},
 donde(M){const q=M.loco?.enMundo?.(4.6,0,-5.4);return q?{x:q.x,z:q.z}:null},
 busca(M,{pedido}){
  const {K}=M,L=M.loco;if(!L?.enMundo||L.ocupada||L.abierto)return null
  const q=L.enMundo(ESQ[0],0,ESQ[1]),d=M.dist(q);if(d>(pedido?17:32)||!pedido&&d<5)return null
  const ve=(x,z)=>M.enPantalla(x,z)&&M.seVe(x,z,.7,.05),gente=PEQUES.filter(i=>M.ratos.suelto(i)&&!ve(K.gente[i].p.x,K.gente[i].p.z)).slice(0,4);if(gente.length<3)return null
  gente.sort((a,b)=>K.gente[a].eyes-K.gente[b].eyes)
  // Salen de donde no se les ve: de detrás de la casa, de un pino o de la parcela de al lado.
  const W=(x,z)=>{const q=L.enMundo(x,0,z);return [q.x,q.z]},DE=[[W(6.45,-1.5),W(6.4,-.7),W(5.9,.1),W(5.4,.9)],[[127.6,184.9],[127.9,184.2],[128.4,185.0],[128.2,185.7]],[[123.2,195.6],[122.5,195.9],[121.9,195.6],[122.8,196.6]],[[117.2,197.5],[116.5,197.9],[117.6,198.3],[116.0,197.4]]]
  const de=DE.find(P=>gente.every((_,k)=>!ve(...P[k])&&M.dist({x:P[k][0],z:P[k][1]})>1.6));if(!de)return null
  return {gente,donde:{x:q.x,z:q.z},de}},
 empieza(M,s){
  const {K}=M,L=M.loco;s.fase='corro';s.tf=0;s.psst=1.6;s.L=L;s.esconde=0;s.vistos=0;s.rondas=0;s.interes=null
  s.q=s.gente.map((i,k)=>({i,k,b:K.gente[i],e:K.gente[i].eyes/1.105,est:'libre',w:{pila:0,panico:0,jadea:0,rie:0},quiere:{},c:{ceja:0,contenta:0,pasma:0,risa:0,bosteza:0,aprieta:0,cierra:0},mira:null,g:0,v:2.6,R:[],al:null,y:0,vel:0,f:random()*6,oculta:0}))
  s.q.forEach((q,k)=>M.plantar(q.i,...s.de[k],{rumbo:K.gente[q.i].yaw,mira:null,manosLibres:true,conduce:(b,dt)=>lleva(M,s,q,dt)}))
  apila(M,s,2.4)
  s.sitio=M.sitio({x:s.donde.x,z:s.donde.z,r:3.4,prio:-3.6,altura:1.55,texto:()=>s.rondas?'Otra vez al candado':'¿A que no te atreves?',icono:'candado',permite:()=>s.fase==='corro'&&!K.enBici&&!s.motor,usa:()=>juega(M,s)})
  s.repite=M.sitio({x:CORRO.x,z:CORRO.z,r:3.6,prio:-3.6,altura:1.55,texto:'¡Otra vez!',icono:'volver',permite:()=>s.fase==='queda'&&!s.motor,usa:()=>{const j=juega(M,s);j.corta()}})},
 tick(dt,M,s){
  s.tf+=dt;s.esconde=max(0,s.esconde-dt);if(s.motor)return
  if(s.fase==='corro'){const d=M.dist(s.donde);s.sitio.x=s.donde.x;s.sitio.z=s.donde.z
   for(const q of s.q)if(q.est==='pila')q.mira=d<13&&(q.k===3||s.tf%7<4.2)?{x:M.p.x,y:M.p.y+1.1,z:M.p.z}:null
   if((s.psst-=dt)<0&&d<17&&!s.L.abierto){s.psst=M.entre(4.2,7);const L=s.vistos++;M.dice(s.q.at(L?floor(random()*s.q.length):-1).b,L?M.elige(['¡No empujes!','¡Que me pisas!','¿Se oye algo?','¡Chsss! Que nos oye.','Yo ya fui ayer. Casi.','¡Eh! ¿Te atreves tú?']):'¡Psst! ¡Eh, tú!',{dur:1.8,clase:L?'susurro':''})}
   return s.tf<130}
  if(s.fase==='queda')return s.tf<15
  return s.tf<.6},
 acaba(M,s){if(s.motor)M.K.soltar();s.esc?.el.remove();s.sitio.quitar();s.repite.quitar();for(const q of s.q){q.b.orden&&(q.b.orden.conduce=null);M.pose(q.i,null);q.b.p.y=M.suelo(q.b.p.x,q.b.p.z)}s.L.ocupada=false;s.L.ojo=undefined}
}
// ── La pandilla ──
// Cada cual a su hueco de la fila, uno detrás de otro, con la cabeza asomando por la esquina.
function apila(M,s,v=2.6,ya){const L=s.L;s.q.forEach((q,k)=>{const n=FILA.length-s.q.length,f=FILA[k+(k?n:0)]||FILA[k],o=L.enMundo(f[0],0,f[1]),g=-PI/2+L.DENTRO;q.hueco=k+(k?n:0);const fin=()=>{q.est='pila';q.g=g;q.y=0};if(ya){q.R=[];q.b.p.set(o.x,M.suelo(o.x,o.z),o.z);q.b.yaw=g;q.vel=0;fin();q.w.pila=1}else M.luego(.22*(s.q.length-1-k),()=>{q.est='libre';q.v=v;q.R=[[o.x,o.z]];q.al=fin})})}
function lleva(M,s,q,dt){
 const {b,e}=q,p=b.p,P=b.pose;let v=0,dx=0,dz=0
 if(q.guia)v=q.guia(dt)
 else if(q.R.length){const [x,z]=q.R[0],fin=q.R.length<2;dx=x-p.x;dz=z-p.z;const d=hypot(dx,dz);if(d<(fin?.05:.3)){q.R.shift();if(fin){const al=q.al;q.al=null;al?.()}}else{v=min(q.v,fin?d*6+.3:9);v=q.vel+lim(v-q.vel,-14*dt,9*dt);p.x+=dx/d*min(d,v*dt);p.z+=dz/d*min(d,v*dt)}}
 q.vel=v;q.salto=max(0,(q.salto||0)-dt*2.6);const brinca=q.est==='panico'?abs(sin(M.t*8.4+q.f))*.13*q.w.panico:0
 p.y=M.suelo(p.x,p.z)+q.y+ALZA[q.hueco??q.k]*q.w.pila+brinca+.30*sin(PI*q.salto)*(q.salto>0?1:0)
 const g=q.guia?q.gg:v>.5?atan2(dx,dz):q.g;b.yaw+=M.vuelta(g-b.yaw)*(1-exp(-(q.est==='pila'?7:13)*dt))
 const act=b.orden.accion||'idle';P.actionTime=act===P.action?P.actionTime+dt:0;P.action=act;P.speed=v;P.walked=v*dt;P.accel=0
 const m=q.mira==='yo'?{x:M.p.x,y:M.p.y+1.1,z:M.p.z}:q.mira,l=m?hypot(m.x-p.x,m.z-p.z):9;P.lookYaw=M.hacia(P.lookYaw,m?q.cam==null?lim(M.vuelta(atan2(m.x-p.x,m.z-p.z)-b.yaw),-1.25,1.25):lim(M.vuelta(atan2(m.x-p.x,m.z-p.z)-q.cam),-.70,.70)+M.vuelta(q.cam-b.yaw):q.est==='pila'?.12:0,10,dt);P.lookPitch=M.hacia(P.lookPitch,m?lim(atan2(p.y+b.eyes-m.y,l),-.5,.45):.02,9,dt)
 // La postura: cada estado entra y sale con suavidad.
 const w=q.w,t=M.t+q.f;for(const k in w)w[k]=M.hacia(w[k],q.est===k?1:0,k==='panico'?16:8,dt)
 q.oculta=M.hacia(q.oculta,s.esconde>.05*q.k?1:0,s.esconde>0?20:7,dt);const h=q.hueco??q.k,as=w.pila*(1-q.oculta)*(ASOMA[h]+.05*sin(t*1.3)),c=q.c,z=q.cara||{};for(const k in c)c[k]=M.hacia(c[k],z[k]||0,12,dt)
 const pa=w.panico,ja=w.jadea,ri=w.rie,res=sin(t*7.5)
 if(max(w.pila,pa,ja,ri)<.02&&!q.cara){if(q.puesta){q.puesta=false;M.pose(q.i,null)}return}q.puesta=true
 M.pose(q.i,{agacha:AGACHA[h]*w.pila+.22*w.pila*q.oculta+.22*ja+.10*ri,inclina:(.10+.10*as)*w.pila+.74*ja+.04*ja*res+.20*ri*(1+.5*sin(t*13)),lado:-.15*as,ladea:.30*as+.06*pa*sin(t*9),nuca:-.10*w.pila-.55*ja,giro:.10*pa*sin(t*8),cara:c,firme:.8,
  mano:i=>{if(pa>.15)return {k:pa,x:i*(.20+.05*sin(t*15+i))*e,y:(1.16+.05*sin(t*17+i*2))*e,z:(.06+.05*sin(t*13+i))*e,rx:-2.9,rz:i*.3,forma:'abierta',fuera:1,alza:.2}
   if(ja>.15)return {k:ja,x:i*.105*e,y:.375*e,z:.22*e,rx:-.5,ry:i*-.3,forma:'abierta',fuera:.9}
   if(ri>.15)return i<0?{k:ri,x:-.02*e,y:.60*e,z:.235*e,rx:-.2,ry:.6,rz:1.3,forma:'abierta',fuera:.8}:{k:ri,x:.05*e,y:.63*e,z:.225*e,rx:-.2,ry:-.6,rz:-1.3,forma:'abierta',fuera:.8}
   if(w.pila<.15)return null
   return i<0?{k:w.pila*(1-.4*q.oculta),x:-.20*e,y:mez(.80,.62,min(1,AGACHA[h]))*e,z:.27*e,rx:-1.5,rz:.1,forma:'borde',fuera:.8}:{k:w.pila,x:.10*e,y:mez(.78,.60,min(1,AGACHA[h]))*e,z:.27*e,rx:-.7,forma:'abierta',fuera:.8}}})}
// ── El reto ──
function juega(M,s){
 const {K}=M,L=s.L,{D,S,C,A,mem}=L,X=(x,y,z)=>{const q=L.enMundo(x,y,z);return [q.x,q.y,q.z]},W=(x,z)=>{const q=L.enMundo(x,0,z);return [q.x,q.z]},hacia=(dx,dz)=>atan2(dx,dz)+L.DENTRO,Q=s.q,jefe=Q.at(-1),peque=Q[0],alto=()=>K.camera.aspect<.85
 const quien=k=>k==='yo'?'yo':k===3?jefe:k===0?peque:Q[min(k,Q.length-2)]||Q[1],dice=(k,t,o={})=>M.dice(k==='yo'?'yo':quien(k).b,t,o),ida=linea(IDA.map(p=>W(...p))),huye=linea([...HUIDA.map(p=>W(...p)),...LEJOS]),esquina=huye.cerca(...W(6.4,-3.4))
 const veces=mem.n||0,rec=mem.r||0,j=s.j={fase:'',t:0,tt:0,u:0,v:0,n:0,mano:0,golpe:0,late:.6,pulso:0,plano:'',tp:0,quieta:0,susto:0,x0:K.p.x,z0:K.p.z,paso:0,cara:{},c:{ceja:0,contenta:0,pasma:0,risa:0,bosteza:0,aprieta:0,cierra:0},ch:null,vers:floor(random()*VERSIONES.length),dv:0,marca:0,ruidos:null,suelto:0,corto:veces?0:1,brinco:0,vuelta:0}
 let esc=s.esc||=crearEscena(K,{clase:'jAtreves',salir:()=>K.soltar()}),fuera=false
 const PUL=['Space','KeyE','KeyW','ArrowUp','Enter'],aprieta=()=>esc.raton.abajo||PUL.some(k=>esc.teclas[k])
 const pasa=f=>{j.fase=f;j.t=0},plano=(p,k)=>{if(j.plano!==p){j.plano=p;j.tp=0;M.ojoNuevo=true}},late=(dt,periodo,f=1)=>{if((j.late-=dt)<0){j.late=periodo;j.pulso=1;M.sonar('corazon',{fuerza:f})}j.pulso=max(0,j.pulso-dt*3.2)}
 const todos=(o)=>{for(const q of Q)Object.assign(q,typeof o==='function'?o(q):o)},escondeos=(t=.9)=>{s.esconde=t}
 // Las frases van en fila; un toque pasa a la siguiente.
 const charla=(L,al)=>{j.ch={L,i:-1,t:9,d:0,al};sigue()},sigue=()=>{const c=j.ch;if(!c)return;c.i++;if(c.i>=c.L.length){j.ch=null;c.al?.();return}const [k,t,g]=c.L[c.i];c.t=0;c.d=max(1.25,.62+t.length*.050);if(k==='todos'){Q.forEach((q,i)=>M.dice(q.b,t,{dur:c.d,clase:'grito',tarda:.05*i}));M.sonar('gritoPanda',{fuerza:.5})}else{dice(k,t,{dur:c.d+.15});if(g)M.gesto(k==='yo'?'yo':quien(k).i,g,1.8)}const h=k==='yo'?{x:K.p.x,y:K.p.y+1.1,z:K.p.z}:k==='todos'?null:(o=>({x:o.p.x,y:o.p.y+o.eyes,z:o.p.z}))(quien(k).b);j.habla=k;for(const q of Q)if(h&&quien(k)!==q)q.mira=h;if(k!=='yo'&&k!=='todos')quien(k).mira={x:K.p.x,y:K.p.y+1.1,z:K.p.z}}
 const toca=()=>{if(j.ch){if(j.ch.t>.28){M.calla(j.habla==='yo'?'yo':j.habla==='todos'?undefined:quien(j.habla).b);sigue()}}else if(j.fase==='corre'&&j.brinco<=0&&j.t>.7){j.brinco=1;M.sonar('pasoSuelo',{fuerza:.8})}}
 // ── Lo que suena por el camino ──
 const RUIDOS={
  rama(){M.sonar('tocDentro',{tono:1.7,fuerza:.9});dice('yo','¡He sido yo! ¡He sido yo!',{dur:1.2,tarda:.45})},
  palomas(){L.P.vuela();dice('yo','¡AY! …Son palomas.',{dur:1.3,tarda:.3})},
  chapa(){S.vel[1]+=1.5;S.dormida=0;M.sonar('chapaBate',{...L.enMundo(.6,1.2,-3.5),fuerza:1.3});dice(1,'Es el viento.',{dur:.9,tarda:.3,clase:'susurro'});M.luego(1.0,()=>j.fase==='va'&&dice(2,'¿Qué viento?',{dur:1.0,clase:'susurro'}))},
  cadena(){S.vel[0]+=1.3;S.dormida=0;M.sonar('cadenaToca',{...L.enMundo(-.5,1,-3.5),fuerza:1.5});dice('yo','Se ha movido sola.',{dur:1.3,tarda:.3})},
  pasos(){M.sonar('pasosArriba',{...L.enMundo(1,3,-1),fuerza:1.6});M.motas(L.enMundo(2.2,2.6,-3.75),{n:7,color:['#8d8578','#a79c8a'],vel:.12,sube:0,cae:.9,roza:1.2,dur:1.8,tam:.03,crece:1.5,ancho:.5,alfa:.5,suave:true});dice(2,'¡Está arriba!',{dur:.9,tarda:.35,clase:'susurro'});M.luego(1.05,()=>j.fase==='va'&&dice(1,'¡Si arriba no hay suelo!',{dur:1.2,clase:'susurro'}))}}
 j.ruidos=(veces?Object.keys(RUIDOS).sort(()=>random()-.5):['rama','cadena','palomas'])
 // ── Lo que pasa dentro mientras se aguanta: cada cosa, un poco más cerca que la anterior ──
 const ACTOS={
  2(){M.sonar('cruje',{...L.enMundo(-2,1.6,2.6),fuerza:1.3})},
  3(){M.sonar('pasosArriba',{...L.enMundo(-.5,3,-1.5),fuerza:1.4});M.motas(L.enMundo(-.5,2.6,-3.9),{n:9,color:['#8d8578','#a79c8a'],vel:.12,sube:0,cae:.9,roza:1.2,dur:1.8,tam:.028,crece:1.5,ancho:.5,alfa:.55,suave:true})},
  4(){D.enciende();dice(1,'¡Se ha encendido una luz!',{dur:1.1,clase:'susurro'})},
  5(){D.ponSilla(1)},
  6(){D.sopla()},
  7(){D.ponSilla(2);M.sonar('corazon',{fuerza:1.6})},
  8(){M.sonar('soplido',{...L.enMundo(-.7,1.1,-3.3),fuerza:1.1,tono:.7});M.motas(L.enMundo(-.65,1.08,-3.36),{n:6,color:['#dfe6ea'],vel:.10,sube:.03,cae:0,roza:1.5,dur:1.3,tam:.09,crece:2.6,ancho:.05,alfa:.30,suave:true,dir:[-.1,0,-1]})},
  9(){S.vel[0]+=1.1;S.dormida=0;M.sonar('cadenaToca',{fuerza:1.3})},
  10(){D.ponSilla(3)},
  12(){M.sonar('chistDentro',{...L.enMundo(-1.4,1.2,-2.6),fuerza:1.5})}}
 // ── Cómo acaba ──
 const FINES={
  // Lo has soltado. Pero dentro alguien sigue contando.
  cuenta:{empieza(){j.mano=0;M.sonar('candadoToca',{fuerza:1});M.sonar('cadenaToca',{fuerza:.8});dice(3,`¡${NUM[j.n]}! ¡Ha aguantado ${NUM[j.n]}!`,{dur:1.3});j.cara={contenta:1.2,ceja:.4};todos({cara:{contenta:1,risa:.6}});M.gesto(jefe.i,'viva',1.3)},
   paso(t){if(t>1.45&&!j.a){j.a=1;j.cara={pasma:.5,ceja:.8};todos({cara:{pasma:.6,ceja:.8}});M.sonar('ecoRaro',{...L.enMundo(-1.6,1.4,-1),fuerza:1.7});M.dice({p:L.enMundo(-1.6,1.1,-1.4),eyes:0,i:21},`…${NUM[j.n+1].toLowerCase()}.`,{dur:1.3,clase:'eco raro grande',voz:false,en:[.70,alto()?.36:.40]})}if(t>1.9&&!j.b){j.b=1;j.susto=1;j.cara={pasma:1.2,ceja:1,bosteza:.25};M.sonar('corazon',{fuerza:1.8})}return t>2.75},
   plano:t=>t<1.25?'esquina':'dentro'},
  gato:{empieza(){D.cae();j.gata=0},paso(t){if(t>.34&&!j.a){j.a=1;j.mano=0;j.susto=1.2;D.escapa();S.vel[0]+=1.2;S.dormida=0;j.brinco=1;j.cara={pasma:1.2,ceja:1,bosteza:.9};dice('yo','¡AAAH!',{dur:.8,clase:'grito'})}if(t>.95&&!j.b){j.b=1;asusta();dice(3,'¡¡UNA PANTERA!!',{dur:1.1,clase:'grito'})}return t>1.75},plano:t=>t<.30?'mano':t<1.0?'patas':'esquina'},
  pelota:{empieza(){M.sonar('boteDentro',{...L.enMundo(-2.4,.2,2),fuerza:1.1});M.luego(.36,()=>M.sonar('boteDentro',{...L.enMundo(-2.4,.2,2),fuerza:1.3}))},paso(t){if(t>.62&&!j.a){j.a=1;D.pelotazo(()=>{if(fuera)return;j.mano=0;j.susto=1.3;j.brinco=1;j.cara={pasma:1.2,ceja:1,bosteza:.9};M.golpe(.05);dice('yo','¡AAAH!',{dur:.8,clase:'grito'});asusta();M.motas(L.enMundo(-.5,1.2,-3.5),{n:14,color:['#a4562a','#7c3d1f'],vel:.7,sube:.3,cae:5,roza:.6,dur:1.1,tam:.018,crece:1,ancho:.4,alfa:1,forma:'trozo'})})}return t>2.15},plano:t=>t<.30?'mano':t<1.5?'tiro':'esquina'},
  // Falta una cabeza en la fila.
  bu:{empieza(){j.mano=0;j.susto=1.3;j.brinco=1;M.golpe(.04);dice(3,'¡¡BU!!',{dur:.9,clase:'grito'});M.sonar('gritoPanda',{fuerza:.35,tono:1.2});jefe.est='panico';j.cara={pasma:1.3,ceja:1,bosteza:1};jefe.cara={contenta:1,bosteza:1};j.gira=atan2(jefe.b.p.x-K.p.x,jefe.b.p.z-K.p.z)},
   paso(t){if(t>.30&&!j.a){j.a=1;dice('yo','¡¡AAAAH!!',{dur:.7,clase:'grito'})}if(t>1.0&&!j.b){j.b=1;M.sonar('risasPanda',{fuerza:.9});todos({est:'rie',cara:{contenta:1,risa:1}});j.cara={contenta:1,risa:.9};j.rie=1}
    if(t>2.5&&!j.d){j.d=1;j.gira=null;jefe.g=hacia(-.35,1);jefe.est='libre';jefe.cara={ceja:.8,pasma:.5};j.cara={ceja:.8,pasma:.5};j.rie=0;M.sonar('ecoRaro',{...L.enMundo(-1.6,1.4,-1),fuerza:1.7});M.dice({p:L.enMundo(-1.6,1.1,-1.4),eyes:0,i:21},'…bu.',{dur:1.2,clase:'eco raro grande',voz:false,en:[.68,alto()?.36:.38]})}if(t>2.9&&!j.f){j.f=1;j.rie=0;j.cara={pasma:1.2,ceja:1};todos(q=>({est:q===jefe?'libre':'pila',cara:{pasma:1.1,ceja:1}}));M.sonar('corazon',{fuerza:1.8})}return t>3.6},plano:t=>t<1.15?'bu':t<2.4?'par':'dentro'},
  // Se abre solo, en la mano, sin que nadie haya hecho nada.
  candado:{empieza(){S.fuera=true;const c=S.candado;M.mano('yo',0).add(c);c.position.set(0,-.026,.062);c.rotation.set(0,PI,0);j.cara={ceja:.8,aprieta:.6}},
   paso(t){S.abre(sv((t-.42)/.07)*(1+.35*exp(-max(0,t-.49)*9)*cos((t-.49)*40)));if(t>.42&&!j.a){j.a=1;M.sonar('candadoAbre',{fuerza:1.6});j.cara={pasma:.9,ceja:1};dice('yo','…Uy.',{dur:.9,tarda:.28,en:[.5,alto()?.30:.26]})}if(t>1.35&&!j.d){j.d=1;S.tope=[.42,.05];M.sonar('chirria',{...L.enMundo(-1.2,1,-3.4),fuerza:1.6,tono:.7});todos({cara:{pasma:1,ceja:1}})}L.fuerza=j.d?[-7,0]:null;if(t>2.2&&!j.b){j.b=1;j.susto=1;dice(1,'¡¡ESTABA ABIERTO!!',{dur:1.1,clase:'grito'})}return t>3.2},plano:t=>t<1.35?'macro':t<2.45?'abre':'esquina'},
  estornudo:{empieza(){j.sil=1;D.estornuda();M.luego(.42,()=>{if(j.fase!=='final')return;j.susto=1.1;j.mano=0;j.brinco=1;S.vel[0]-=1.6;S.vel[1]-=1.4;S.dormida=0;j.cara={pasma:1.2,ceja:1}})},paso(t){if(t>1.25&&!j.a){j.a=1;j.cara={contenta:.4,bosteza:.4};dice('yo','…Jesús.',{dur:1.0})}if(t>2.35&&!j.b){j.b=1;D.contesta('…gracias.',[-1.6,1.1,-1.4],{dur:1.2,clase:'eco raro grande',en:[.68,alto()?.36:.38]});j.cara={pasma:1.2,ceja:1};todos({cara:{pasma:1.1,ceja:1}})}return t>3.1},plano:t=>t<.95?'mano':t<2.1?'cara':'dentro'},
  chubasquero:{empieza(){D.enciende();M.sonar('cruje',{...L.enMundo(-2.9,1.3,0),fuerza:1.5});j.cara={pasma:.5,ceja:.8}},paso(t){D.brinca((t-1.0)/1.7,t);const n=floor((t-1.0)/1.7*3+.02);if(n>(j.sal||0)&&n<4){j.sal=n;M.sonar('boteDentro',{...L.enMundo(-1.6,.2,-1.4),fuerza:1.2+.2*n,tono:.75});M.sonar('corazon',{fuerza:1.6});j.susto=.5+.25*n;j.cara={pasma:.8+.2*n,ceja:1}}if(t>1.05&&!j.a){j.a=1;dice('yo','El chubasquero…',{dur:1.1})}if(t>2.6&&!j.b){j.b=1;j.mano=0;j.brinco=1;j.cara={pasma:1.3,ceja:1,bosteza:1};dice('yo','¡¡ANDA!!',{dur:.8,clase:'grito'});asusta()}return t>3.45},plano:t=>t<2.85?'hueco':'esquina'}}
 const acaba=id=>{j.fin=id;j.a=j.b=j.d=j.f=j.sal=0;pasa('final');j.brinco=0;mem.n=veces+1;if(j.n>rec){mem.r=j.n;j.marca2=true}mem.guarda();todos({mira:'yo'});FINES[id].empieza()}
 // Todos fuera de la esquina, con los brazos en alto, saltando sin saber para dónde.
 const asusta=()=>Q.forEach(q=>{if(q.est==='panico')return;espanto(q);q.cara={pasma:1.1,ceja:1,bosteza:.9};q.mira='yo'})
 const cual=()=>{if(veces<ORDEN.length)return ORDEN[veces];const l=ORDEN.filter(k=>k!==s.ultimo);return M.elige(l)}
 // Cada vez se puede llegar un poco más lejos.
 j.tope=min(15,7+min(6,veces)+floor(random()*(veces?3:1)));j.id=cual();s.ultimo=j.id
 // ── Huir ──
 const FUERA=[[-1.0,.42],[1.02,.30],[-.52,-.95],[.55,-1.2]],CORRILLO=[[5.02,-3.98],[5.42,-4.50],[5.95,-4.05],[6.35,-4.62]],espanto=q=>{const h=q.hueco??q.k,[x,z]=W(...CORRILLO[h]);q.est='panico';q.v=3.4;q.R=[[x,z]];q.al=()=>{q.g=hacia(-1,-.35)};q.g=hacia(-1,-.2)}
 function corred(){pasa('corre');j.d=j.solo=0;j.vr=1;S.tope=[.05,.05];L.fuerza=null;K.p.y=M.suelo(K.p.x,K.p.z);j.queda=(veces>1&&random()<.42||veces===2)&&j.fin!=='bu'&&Q.length>3
  M.sonar('gritoPanda',{fuerza:1.3});M.golpe(.03);j.gritan=Q.filter(q=>!j.queda||q!==peque).slice(0,alto()?1:2);j.gritan.forEach((q,i)=>M.dice(q.b,i||alto()?'¡¡CORREEED!!':'¡¡AAAAAAH!!',{dur:1.1,clase:'grito',voz:false}));j.cara={pasma:1.2,ceja:1,bosteza:1};j.rie=0;j.susto=0
  for(const q of Q)if(j.queda&&q===peque)Object.assign(q,{est:'pila',cara:{contenta:.4,ceja:.5},mira:null});else{if(q.est!=='panico')espanto(q);q.cara={pasma:1.1,ceja:1,bosteza:1};q.mira=null}}
 function corre(dt){
  // Gritan los de delante, que son los que se ven (en vertical, uno: dos bocadillos no caben). Al cortar a quien se queda
  // atrás ya no salen: ahora grita ella.
  if(j.t>.62&&!j.solo){j.solo=1;for(const q of j.gritan)M.calla(q.b);M.calla('yo');M.dice('yo','¡¡ESPERADMEEE!!',{dur:1.3,clase:'grito',voz:false});M.sonar('grita',{fuerza:.8,tono:1.1})}
  j.vr=M.hacia(j.vr,aprieta()?5.9:4.9,3.2,dt);if(j.t>.62)j.d+=j.vr*dt
  if(j.d>11.5&&!j.risa){j.risa=1;M.sonar('risasPanda',{fuerza:1.1});j.cara={contenta:1.2,risa:1,ceja:.6};todos(q=>q.est==='pila'?{}:{cara:{contenta:1.2,risa:1,ceja:.5}});if(!M.quieto)M.camaraLenta(.36,.42)}
  if((j.trop=(j.trop||0)-dt)<0){j.trop=.62;M.sonar('tropel',{fuerza:.9})}
  Q.forEach((q,k)=>{if(q.est==='pila'&&j.queda)return;const [l0,a]=FUERA[k%4],l=l0*(alto()?.74:1);if(!q.guia&&j.d>esquina-3.4+.5*k){q.d=esquina-.25+.15*k;q.lat=null;q.t0=j.t;const x0=q.b.p.x,z0=q.b.p.z;q.guia=dt2=>{const v=lim(j.vr+(j.d+a-q.d)*1.7,0,7.4);q.d+=v*dt2;const o=huye.en(q.d),u=sv((j.t-q.t0)/.75),nx=o.q.z,nz=-o.q.x,tx=o.p.x+nx*l,tz=o.p.z+nz*l;q.gg=atan2(o.q.x,o.q.z)+.10*sin(M.t*7+k);q.b.p.x=mez(x0,tx,u);q.b.p.z=mez(z0,tz,u);return v*max(.5,u)}}})
  if(j.d>9.2&&!mem.c&&!j.chancla&&Q[1].guia){j.chancla=1;L.chancla.pierde(Q[1].b)}
  const o=huye.en(j.d),p=K.p;p.x=o.p.x;p.z=o.p.z;K.anda(j.t>.62?j.vr:0,dt);j.g=atan2(o.q.x,o.q.z);if(j.d>=huye.l)reune()}
 // Detrás del pino, sin aire.
 // Medio círculo muy abierto hacia la cámara, con quien se ha atrevido en medio: los de los cabos, apenas adelantados, y
 // nadie gira la cara más de cuarenta grados (`cam`). En vertical no caben en fila: van a tresbolillo.
 function reune(){pasa('cuentos');M.sonar('jadeo',{fuerza:1});const n=Q.length+1,v=alto(),e=CORRO.g,mio=n>>1;j.sitio=k=>{const u=1-2*k/(n-1),x=u*(v?.80:1.22),z=v?(k-mio)%2?-.82:-.16:-.66+.36*u*u;return [CORRO.x+cos(e)*x+sin(e)*z,CORRO.z-sin(e)*x+cos(e)*z,e]};let k=0;Q.forEach(q=>{if(k===mio)k++;q.guia=null;const [x,z,g]=j.sitio(k++);if(j.queda&&q===peque){q.n=k-1;return}q.R=[];q.vel=0;q.b.p.set(x,M.suelo(x,z),z);q.b.yaw=q.g=mira(x,z,g);q.est='jadea';q.mira=null;q.cam=e;q.cara={bosteza:.55,contenta:.6}});const [x,z,g]=j.sitio(mio);K.p.x=x;K.p.z=z;K.p.y=M.suelo(x,z);j.g=mira(x,z,g);K.rumbo=j.g;j.cara={bosteza:.5,contenta:.7};j.cansa=1}
 const mira=(x,z,g)=>atan2(CORRO.x+sin(CORRO.g)*2.1-x,CORRO.z+cos(CORRO.g)*2.1-z)
 function cuentan(dt){
  const t=j.t;if(t>1.25&&!j.r1){j.r1=1;M.sonar('risasPanda',{fuerza:1.1});j.rie=1;j.cansa=0;j.cara={contenta:1.2,risa:1};todos(q=>j.queda&&q===peque?{}:{est:'rie',cara:{contenta:1.2,risa:1}})}
  if(t>2.6&&!j.r2){j.r2=1;j.rie=0;j.cara={contenta:.8,ceja:.2};todos(q=>j.queda&&q===peque?{}:{est:'libre',cara:{contenta:.7,ceja:.2}});charla([...CUENTOS[j.fin](j.n),...(j.chancla?[[1,'¡Mis chanclas! ¡Me falta una!','manos'],['todos','¡YO NO VUELVO!']]:[])],()=>{if(j.queda)falta();else veredicto()})}}
 function veredicto(){j.acabado=true;const n=NUM[j.n].toLowerCase();s.vive();const L=j.marca2&&rec?[[3,`¡Has aguantado ${NUM[j.n]}! ¡RÉCORD!`,'viva']]:j.marca2?[[3,`¡Pero has aguantado ${NUM[j.n]}!`,'viva'],[1,'¡Yo no pasé de dos!']]:[[3,`Has aguantado ${n}. El récord es ${NUM[rec]}.`],[0,'¡Otra vez! ¡Otra vez!','botes']];if(j.marca2)M.luego(.2,()=>{if(fuera)return;for(const q of Q)M.gesto(q.i,M.elige(['viva','aplaude','botes']),1.6)});charla(L,()=>{if(!fuera)K.soltar()})}
 // ¿Y la pequeña? La pequeña sigue en la verja, tan tranquila, despidiéndose.
 function falta(){const nom=K.nombres[peque.i];charla([[1,'Uno, dos, tres…','cuenta'],[2,`¿Y ${nom}?`]],()=>{pasa('peque');const [x,z]=W(-.62,-4.02);peque.guia=null;peque.R=[];peque.est='libre';peque.cara={contenta:1};peque.b.p.set(x,M.suelo(x,z),z);peque.b.yaw=peque.g=L.DENTRO;peque.w.pila=0;peque.mira={x:W(-1.6,0)[0],y:1.1,z:W(-1.6,0)[1]};peque.b.orden.accion='wave';M.luego(2.2,()=>{if(peque.b.orden)peque.b.orden.accion='idle'});M.dice(peque.b,'¡Adiós! ¡Que descanses!',{dur:1.8,tarda:.5});M.luego(2.5,()=>{if(j.fase!=='peque')return;M.sonar('cadenaToca',{...L.enMundo(-.5,1,-3.5),fuerza:.9})})})}
 function vuelve(){pasa('cuentos2');const [x,z,g]=j.sitio(peque.n);peque.b.p.set(x,M.suelo(x,z),z);peque.b.yaw=peque.g=mira(x,z,g);peque.mira=null;peque.cam=CORRO.g;todos(q=>q===peque?{}:{cara:{pasma:1.1,ceja:1,bosteza:.4}});j.cara={pasma:1,ceja:1};charla([[0,'Dice el gato que gritáis mucho.','hombros'],['todos','¿¡QUÉ GATO!?']],()=>{todos({cara:{contenta:.8}});j.cara={contenta:.8};veredicto()})}
 // ── En cada fotograma ──
 function avanza(dt){
  const p=K.p,ap=aprieta();j.t+=dt;j.tt+=dt;j.tp+=dt;if(j.ch&&(j.ch.t+=dt)>j.ch.d)sigue();if(fuera)return 'idle';const t=j.t
  j.susto=max(0,j.susto-dt*1.1);j.brinco=max(0,j.brinco-dt*2.5);let y=0
  if(j.fase==='llega'){const q=sv(t/j.dl),[a,b]=j.X;p.x=mez(j.x0,a,q);p.z=mez(j.z0,b,q);if(t<j.dl)K.anda(j.L/j.dl*1.2*sin(PI*min(1,t/j.dl)),dt);j.g=t<j.dl*.8&&j.L>.7?atan2(a-j.x0,b-j.z0):hacia(1.7,.5);if(t>j.dl+.1){pasa('pica');const ya=mem.c===2;if(ya){mem.c=3;mem.guarda()}charla(ya?CHANCLA:veces<PICA.length?PICA[veces]:rec&&random()<.5?[[3,`¿A que no pasas de ${NUM[rec]}?`,'jarras'],[1,'Hoy está de mal humor.'],['yo','Mirad y aprended.']]:M.elige(PICA.slice(1)),()=>{pasa('empuja')})}}
  else if(j.fase==='pica')j.g=hacia(1.7,.5)
  // El empujón de los amigos.
  else if(j.fase==='empuja'){if(!j.e){j.e=1;const [x,z]=W(4.98,-4.80);jefe.est='libre';jefe.R=[[x,z]];jefe.v=3.4;jefe.al=()=>{jefe.g=hacia(-1,0);jefe.ya=true};jefe.mira=null;dice(3,'¡Hala, hala, ve!',{dur:1.2,tarda:.55})}
   j.g=t>.42?hacia(-1,.05):hacia(1.7,.5);if((jefe.ya||t>1.5)&&!j.e2){j.e2=t+.24;M.gesto(jefe.i,'empuja',.9)}
   if(j.e2&&t>j.e2){if(!j.e3){j.e3=1;M.sonar('palma',{tono:.7,fuerza:.7});j.cara={pasma:.8,ceja:.8}}j.u=M.hacia(j.u,.62,7,dt);K.anda(t<j.e2+.4?1.7:0,dt);const o=ida.en(j.u);p.x=o.p.x;p.z=o.p.z;if(t>j.e2+.62){jefe.ya=false;apila(M,s,3);pasa('va');j.cara={ceja:.7,aprieta:.4};todos({mira:'yo',cara:{contenta:.5,ceja:.5}})}}}
  else if(j.fase==='va')camina(dt,ap)
  else if(j.fase==='ante'){j.g=L.DENTRO;j.v=0;j.mano=M.hacia(j.mano,.62+.05*sin(t*9),5,dt);if((j.psst=(j.psst??1.4)-dt)<0){j.psst=2.6;dice(floor(random()*3)+1,M.elige(['¡Tócalo!','¡Tócalo ya!','¡Venga, que se enfría!']),{dur:1.1,clase:'susurro'})}
   late(dt,.62,.9);if(ap&&t>(j.pide?.05:.75)){pasa('candado');j.n=0;j.suelto=0;j.sig=1.15;M.sonar('candadoCoge',{fuerza:1.3});S.vel[0]+=.35;S.dormida=0;dice(1,'¡Lo ha tocado!',{dur:.9,clase:'susurro'})}}
  else if(j.fase==='candado')aguanta(dt,ap)
  else if(j.fase==='final'){const f=FINES[j.fin];j.g=j.gira??L.DENTRO;late(dt,.42,1.2);if(f.paso(t,dt))corred()}
  else if(j.fase==='corre'){corre(dt);y=.26*sin(PI*j.brinco)*(j.brinco>0?1:0)}
  else if(j.fase==='cuentos'||j.fase==='cuentos2')cuentan2(dt)
  else if(j.fase==='peque'&&t>3.6)vuelve()
  if(j.fase==='final')y=.22*sin(PI*j.brinco)*(j.brinco>0?1:0)
  p.y=M.suelo(p.x,p.z)+y
  K.rumbo+=M.vuelta(j.g-K.rumbo)*(1-exp(-(j.fase==='corre'?14:9)*dt));esc.ensenaSi((j.fase==='va'&&j.quieta<=0||j.fase==='ante')&&!ap?'manten':null,dt,j.fase==='ante'?1.0:.9,{tecla:'espacio'})
  if(j.mano<.02&&!j.fin||j.fase==='corre')L.ojo=.62;else L.ojo=j.plano==='hueco'?2.3:['tiro','abre','dentro','cara'].includes(j.plano)?1.5:j.fase==='candado'?mez(.95,1.45,min(1,j.n/5)):1.2
  cuerpo(dt);return 'idle'}
 const cuentan2=dt=>{if(j.fase==='cuentos')cuentan(dt)}
 function camina(dt,ap){
  j.quieta-=dt;const libre=j.quieta<=0,v=ap&&libre?1.42*(.58+.42*abs(sin(j.paso))):0;j.v=M.hacia(j.v,v,v?6:14,dt);j.paso+=max(.2,j.v)*dt*4.6;j.u+=j.v*dt;K.anda(j.v*1.05,dt)
  const o=ida.en(j.u),f=j.u/ida.l;K.p.x=o.p.x;K.p.z=o.p.z;j.g=atan2(o.q.x,o.q.z);if(f>.93)j.g+=M.vuelta(L.DENTRO-j.g)*sv((f-.93)/.07)
  late(dt,mez(1.0,.62,f),.45+.5*f)
  const R=[1.6,3.0,4.3];if(j.marca<3&&j.u>R[j.marca]){const r=j.ruidos[j.marca++];RUIDOS[r]();j.quieta=1.05;j.susto=.8;j.pov=j.marca===2?1.25:0;escondeos(.95);j.cara={pasma:1.1,ceja:1};M.luego(1.1,()=>{if(j.fase==='va')j.cara={ceja:.7,aprieta:.5}})}
  const U=[.75,2.2,3.55];if(j.dv<3&&j.u>U[j.dv]&&libre){dice(j.dv+1,VERSIONES[j.vers][j.dv],{dur:1.9,clase:'susurro'});j.dv++}
  if(!ap&&libre){j.parada=(j.parada||0)+dt;if(j.parada>2.6){j.parada=0;dice(1+floor(random()*3),M.elige(ANIMA),{dur:1.2,clase:'susurro'})}}else j.parada=0
  if(j.pov>0)j.pov-=dt
  if(j.u>=ida.l-.03){j.u=ida.l;pasa('ante');j.pide=!ap;j.cara={ceja:.9,aprieta:.8,pasma:.3}}}
 function aguanta(dt,ap){
  j.g=L.DENTRO;j.mano=M.hacia(j.mano,1,14,dt);const n=j.n,f=min(1,n/9);late(dt,mez(.60,.34,f),.9+.6*f);if((j.tin=(j.tin||0)-dt)<0){j.tin=M.entre(.35,.8)*(1.2-f*.7);S.vel[0]+=(.12+.30*f)*(random()-.4);S.dormida=0;if(f>.3)M.sonar('cadenaToca',{fuerza:.18+.35*f})}
  j.cara={ceja:.8,aprieta:.9-.5*f,pasma:.2+.8*f};if(!ap){j.suelto+=dt;if(j.suelto>.26){if(n<1){pasa('ante');j.pide=true;j.t=.6;dice(3,'¡Eso no vale! ¡Hay que aguantar!',{dur:1.3})}else acaba('cuenta')}return}j.suelto=0
  if((j.sig-=dt)<0){j.sig=.94;j.n++;const q=Q[(j.n+1)%Q.length]===jefe&&j.id==='bu'&&j.n>j.tope-5?Q[1]:Q[(j.n+1)%Q.length];M.dice(q.b,`¡${NUM[j.n]}!`,{dur:.80,clase:'cuentan'});ACTOS[j.n]?.();if(j.n===max(1,j.tope-4)&&j.id==='bu'){const R=[[5.2,-5.0],[2.6,-5.5],[.62,-4.78],[.24,-4.50]].map(p=>W(...p)),[a,b]=R.at(-1);jefe.est='libre';jefe.v=2.7;jefe.R=R;jefe.al=()=>{jefe.g=atan2(K.p.x-a,K.p.z-b)};jefe.mira='yo';jefe.cara={contenta:.9,aprieta:.4}}
   if(j.n>=j.tope){j.sig=9;M.luego(.55,()=>{if(!fuera&&j.fase==='candado')acaba(j.id)})}}}
 // ── El cuerpo de quien juega ──
 function cuerpo(dt){
  const c=j.c;for(const k in c)c[k]=M.hacia(c[k],j.cara[k]||0,14,dt);const F=j.fase,va=F==='va'?1:0,p=j.p=M.hacia(j.p||0,va,8,dt),m=j.mano,su=j.susto,co=j.co=M.hacia(j.co||0,F==='corre'?1:0,12,dt),ri=j.ri=M.hacia(j.ri||0,j.rie?1:0,9,dt),ja=j.ja=M.hacia(j.ja||0,j.cansa?1:0,9,dt),t=K.t,n=min(1,j.n/9),tem=(F==='candado'?.0035+.010*n:F==='ante'?.004:0)*(M.quieto?.4:1)
  const h=S.candado.position,cz=S.fuera?null:M.enMi(...(q=>[q.x,q.y,q.z])(L.enMundo(h.x,h.y,h.z)));if(cz)j.cz=cz;const z=j.cz||[-.14,.75,.42]
  if(max(p,m,co,ri,ja,su)<.01&&!['ante','candado','final'].includes(F)&&F!=='cuentos'){M.cuerpo(F==='pica'||F==='llega'||F==='empuja'?{cara:c}:null);return}
  const an=['ante','candado','final'].includes(F)?1:0,mie=j.mie=M.hacia(j.mie||0,F==='candado'?n:0,3,dt)
  M.cuerpo({agacha:.20*p+.10*an+.10*mie+.20*ja+.10*ri-.05*su,inclina:.13*p+.07*an-.10*su*an-.05*mie+.10*co+.72*ja+.18*ri*(1+.5*sin(t*13)),giro:-.14*m+.12*co*sin(t*8),ladea:.05*mie+.05*co*sin(t*9),nuca:-.05*p-.10*an-.52*ja,vuelve:F==='final'&&j.fin==='cuenta'&&j.t<1.4?1.0:F==='final'&&0,cara:c,firme:.85,
   mano:s=>{
    if(co>.2)return {k:co,x:s*(.20+.05*sin(t*15+s)),y:1.15+.06*sin(t*17+s*2),z:.05+.06*sin(t*13+s),rx:-2.9,rz:s*.3,forma:'abierta',fuera:1,alza:.2}
    if(ja>.2)return {k:ja,x:s*.105,y:.375,z:.22,rx:-.5,ry:s*-.3,forma:'abierta',fuera:.9}
    if(ri>.2)return s<0?{k:ri,x:-.02,y:.60,z:.235,rx:-.2,ry:.6,rz:1.3,forma:'abierta',fuera:.8}:{k:ri,x:.05,y:.63,z:.225,rx:-.2,ry:-.6,rz:-1.3,forma:'abierta',fuera:.8}
    if(su>.35&&!m)return {k:1,x:s*.17,y:1.02,z:.20,rx:-2.7,rz:s*.3,forma:'abierta',fuera:1}
    if(an&&s<0){const k=S.fuera?1:m;return {k:1,x:mez(-.13,z[0]-.004,k)+tem*sin(t*31),y:mez(.84,z[1]-.094,k)+tem*sin(t*37+1),z:mez(.20,z[2]-.068,k)*(S.fuera?.86:1),rx:mez(-.9,-1.25,k),rz:.1,forma:m>.93?'puño':'abierta',fuera:.55}}
    if(an)return mie>.35?{k:1,x:.062,y:mez(.86,1.13,sv((mie-.35)/.4)),z:mez(.17,.315,sv((mie-.35)/.4)),rx:-2.0,ry:-.5,rz:-.6,forma:'abierta',fuera:.9}:{k:1,x:.045,y:.80,z:.215,rx:-1.6,ry:-.6,rz:-.9,forma:'puño',fuera:.8}
    if(p>.1)return {k:p,x:s*.13,y:.80+.02*sin(j.paso+s),z:.235+.03*sin(j.paso*1+s*1.6),rx:-.55,rz:s*.2,forma:'abierta',fuera:.85}
    return null}})}
 // ── La cámara ──
 function encuadra(dt){
  const a=alto(),F=j.fase,p=K.p,cam=(e,m,fov,k=5)=>M.camara(e,m,{fov,dt,k}),PL={
   corro:()=>a?F==='empuja'?cam(X(4.5,1.25,-8.3),X(4.62,.92,-4.8),46):cam(X(3.60,1.50,-6.32),X(5.72,.90,-3.95),50):cam(X(4.35,1.16,-7.75),X(5.25,.86,-3.9),40),
   replica:()=>cam(X(a?6.2:6.05,1.12,-5.45),X(4.35,a?1.0:.99,-4.85),a?46:32),
   va:()=>{const o=ida.en(j.u),q=A.grupo.worldToLocal(new T.Vector3(p.x,0,p.z)),x=q.x;cam(X(x-(a?2.9:2.35),1.04+.03*sin(K.t*1.4),-3.98),X(x+.85,a?.92:.94,-4.14),a?56:45,7)},
   pov:()=>cam(X(-1.75+.05*sin(K.t*1.3),1.30+.02*sin(K.t*2.1),-2.45),X(1.5,.86,-4.5),a?66:52),
   ante:()=>cam(a?X(-2.35,1.30,-4.75):X(-2.35,1.17,-4.50),X(-.20,1.0,-3.80),a?52:40),
   mano:()=>{const w=j.w=M.hacia(j.w||0,F==='final'?1:sv((j.n-2)/3.5),1.6,dt),E=a?[mez(-2.35,-1.20,w),mez(1.30,1.50,w),mez(-4.75,-6.0,w)]:[mez(-2.35,-1.60,w),mez(1.17,1.36,w),mez(-4.50,-5.50,w)],Z=[mez(-.20,a?-.35:-.80,w),mez(1.0,.95,w),mez(-3.80,-2.6,w)];cam(X(...E),X(...Z),(a?52:mez(40,43,w))-(M.quieto?0:1.1*j.pulso)+3*j.susto,F==='final'?6:3.2)},
   esquina:()=>a?cam(X(3.0,1.12,-5.6),X(6.1,.86,-3.55),52):cam(X(3.45,1.02,-5.05),X(6.1,.80,-3.45),43),
   patas:()=>cam(a?X(-2.2,.34,-5.0):X(-1.95,.30,-4.72),X(-.62,a?.52:.40,-3.55),a?56:46),
   tiro:()=>cam(X(.62,1.10,-.95),X(-.42,1.0,-3.8),a?58:41),
   macro:()=>cam(X(-1.02,.98,-3.74),X(-.51,.775,-3.58),a?34:27),
   abre:()=>cam(X(.52,1.20,-1.85),X(-.62,.98,-3.8),a?62:50),
   hueco:()=>cam(a?X(-1.1,1.4,-6.4):X(-1.45,1.28,-5.95),X(a?-1.0:-1.35,1.0,-2.0),a?52:42),
   dentro:()=>cam(X(.46-.10*sv(j.tp/1.5),1.16,-1.60-.5*sv(j.tp/1.5)),X(-.40,1.05,-3.9),a?62:47),
   cara:()=>cam(X(.28,1.18,-2.62),X(-.36,1.08,-3.95),a?56:42),
   bu:()=>cam(a?X(-2.0,1.34,-5.5):X(-1.95,1.22,-5.15),X(.25,1.02,-4.15),a?58:47),
   par:()=>cam(a?X(-1.6,1.25,-6.9):X(-1.55,1.12,-6.15),X(-.03,.88,-4.2),a?48:38),
   corre:()=>{const d=min(huye.l+1.5,max(j.d,0)+mez(a?4.6:3.7,a?4.9:3.9,sv(j.d/6))),o=huye.en(d),nx=o.q.z,nz=-o.q.x,l=.62,E=[o.p.x+nx*l,1.18+.02*sin(K.t*21)*(M.quieto?0:1),o.p.z+nz*l],m=huye.en(j.d+.55);cam(E,[m.p.x,.86,m.p.z],a?60:52,j.tp<.05?9:9)},
   cuentos:()=>{const g=CORRO.g,d=a?4.25:3.05,l=.35;cam([CORRO.x+sin(g)*d+cos(g)*l,a?1.50:1.20,CORRO.z+cos(g)*d-sin(g)*l],[CORRO.x-sin(g)*.25,a?.90:.86,CORRO.z-cos(g)*.25],a?58:43)},
   peque:()=>cam(a?X(-2.0,1.0,-6.2):X(-2.15,.92,-5.55),X(-.45,.88,-3.75),a?54:44)}
  const q=F==='va'?(j.pov>0?'pov':'va'):F==='ante'?'ante':F==='candado'?'mano':F==='final'?FINES[j.fin].plano(j.t):F==='corre'?(j.t<.62?'esquina':'corre'):F==='peque'?'peque':F.startsWith('cuentos')?'cuentos':F==='pica'&&j.ch&&j.habla==='yo'?'replica':'corro'
  if(q==='mano'&&j.plano==='ante')j.plano='mano';plano(q);PL[q]()
  // Los bordes se cierran con cada latido.
  const f=F==='va'?.35*j.u/ida.l:F==='ante'?.42:F==='candado'?.40+.25*min(1,j.n/9):F==='final'?.5:0;C.k=C.quemado=0;C.vig=M.hacia(C.vig,(q==='pov'?.95:f+(M.quieto?0:.16*j.pulso*(f>0?1:0))),q==='pov'?40:9,dt);C.tapa=j.vuelta>0?sin(PI*min(1,j.vuelta)):0;C.pinta([[0,0,0],[0,0,0]])}
 const motor=s.motor={cine:true,despeja:1.6,s:j,con:b=>Q.some(q=>q.b===b),tecla:e=>esc.tecla(e),avanzar:avanza,encuadrar:(_,dt)=>encuadra(dt),
  cerrar(){fuera=true;esc.cerrar();s.motor=null;s.j=null;M.cuerpo(null);C.apaga();K.lente();K.anda(0,1/60);K.p.y=M.suelo(K.p.x,K.p.z);L.ocupada=false;L.ojo=undefined;L.fuerza=null;S.fuera=false;S.abre(0);S.tope=[.05,.05];S.ang[0]=lim(S.ang[0],-.05,.05);if(S.candado.parent!==A.grupo){A.grupo.add(S.candado)}S.dormida=0;D.cuelga();M.calla()
   for(const q of Q){q.guia=null;q.R=[];q.mira=q.cam=null;q.cara=null;q.y=0;q.est='libre'}s.rondas++;s.tf=0
   // A medias: siguen en su esquina, por si te lo piensas. Al acabar: un rato en el corro, por si quieres otra.
   if(j.acabado){s.fase='queda';dice(3,M.elige(['¿Otra vez?','¿Quién va ahora?']),{dur:1.6})}else if(['corre','cuentos','cuentos2','peque'].includes(j.fase)){s.fase='fin'}else{s.fase='corro';s.psst=1.2;apila(M,s,2.6);dice(3,M.elige(['¡Eh! ¡Vuelve!','¿Ya? ¡Si era fácil!']),{dur:1.5})}}}
 L.ocupada=true;s.fase='juega';s.esconde=0;M.desdeAqui()
 // De dónde se llega: rodeando a la pandilla si se viene por su lado.
 j.X=W(...AQUI);j.L=hypot(j.X[0]-j.x0,j.X[1]-j.z0);j.dl=lim(j.L/2.6,.35,1.6);j.g=K.rumbo
 todos({cara:{contenta:.5,ceja:.4}});jefe.mira={x:K.p.x,y:1.1,z:K.p.z};pasa('llega');D.prepara?.();D.vela.m=0;K.motor(motor,'');esc.abrir({pulsa:toca,tecla:k=>{if(PUL.includes(k))toca()}});M.calla()
 j.corta=()=>{// Otra vez, desde la esquina y sin preámbulos.
  apila(M,s,2.6,true);[j.x0,j.z0]=j.X;K.p.x=j.X[0];K.p.z=j.X[1];j.L=.01;j.dl=.05;M.ojoNuevo=true}
 return Object.assign(j,{acaba,corred,pasa,ida,huye})
}
