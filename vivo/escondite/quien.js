// Quien para cuando te escondes tú: cuenta en alto, hace su ronda, mira, oye, duda, se da la vuelta de golpe…
// Lleva una sospecha de 0 a 1: sube con lo que oye y con lo que ve asomar; si llega arriba, te ha encontrado.
import {sin,cos,PI,min,max,abs,exp,atan2,hypot,lim,sv,mez,vuelta,hacia,random,elige,baraja,pulso} from './comun.js'
export const ESCALA=[0,2,4,5,7,9,11,12,14,16],NUM=['Uno…','dos…','tres…','cuatro…','cinco…','seis…','siete…','ocho…','nueve…','¡y diez!']
export const CADA=1.5
// De cara a la pared, con los ojos tapados. `k`, cuánto; `abre`, lo que separa los dedos quien hace trampa.
export const cuentaOjos=(P,k,t,abre=0)=>{P.agacha=.04*k;P.inclina=.17*k;P.nuca=.14*k;P.ladea=.03*k*sin(t*2.4);P.cara.cierra=.98*k*(1-abre);P.cara.contenta=.5*k;P.mano=h=>({k:.97*k,x:h*(.075+.075*abre),y:1.0-.05*abre,z:.26,rx:-2.5,rz:h*-1.05,forma:'abierta',fuera:1});return P}
// La ronda de quien busca: siempre empieza por otra persona o por lejos, y nunca va dos veces seguidas a lo mismo.
const ronda_=()=>{for(;;){const L=['otro',...baraja(['yo','lejos','otro','cerca','yo','lejos'])];if(L.every((k,i)=>k!==L[i+1])&&L.indexOf('yo')<4)return [...L,'rinde']}}
const DUDA=['A ver, a ver…','¿Dónde os habéis metido?','Os oigo respirar…','Que voy, que voy…','Frío, frío… ¿o no?'],HUELE=['Huele a pies…','Juraría que aquí había alguien.','Mmm… qué silencio más raro.','¿Hola? ¿Hay alguien ahí?'],NADA=['Bah, aquí no cabe nadie.','Pues no. Sería un gato.','Nada. Y mira que me extraña.']
export function crearQuien(M,capa,S,{i,otros,yo,ultimo,nombre,dentro,cosas,trampa,al}){
 const {K}=M,b=M.vecino(i),B=S.base,q={i,b,dentro,cosas,capa,suena:(id,o)=>M.sonar(id,o),est:'cuenta',t:0,n:0,sospecha:0,beat:0,paso:0,ve:false,cerca:0,cosquilla:0,gira:0,calla:3,obj:null,total:0,rato:0,ruge:22+10*random()}
 const pose={mano:null,cara:{}},va=e=>{q.est=e;q.t=0;if(e!=='inspecciona'&&b.orden?.conduce)b.orden.conduce=null},/* A media calle ya no se le oye contar. */voz=(t,o)=>M.dist(b.p)<34&&M.dice(i,t,q.est==='inspecciona'&&S.rincones[yo().rincon]?.yo.mira?.en?{en:S.rincones[yo().rincon].yo.mira.en,...o}:o)
 const planta=()=>{b.pose.postura=null;M.mandar(i,{ruta:null,fijo:true,rumbo:B.g,mira:null})}
 planta()
 const guion=ronda_()
 if(ultimo)guion.unshift('memoria')
 const quedan=()=>otros.filter(o=>!o.preso&&o.rincon!==yo().rincon)
 function ir(p,al,v=2.0){q.obj=p;const e={v,mira:null,al:()=>al()};M.ir(i,p.x,p.z,e);if(p.g!=null)b.orden.rumbo=p.g;b.orden.fijo=true}
 function sigue(){
  const Y=yo();let k=guion[q.beat++]||'rinde';if(q.sospecha>.62&&Y.rincon)k='yo'
  // Lo primero, donde te encontró o te escondiste la última vez. Si has cambiado de sitio, chasco… o le toca a quien esté ahí.
  if(k==='memoria'){const r=S.rincones[ultimo],o=otros.find(o=>o.rincon===ultimo&&!o.preso);if(r){voz('¡A mí no me engañas dos veces!',{dur:1.5});if(Y.rincon===ultimo)return visita(Y);va('va');if(o){q.caza=o;return ir(o.r.busca,()=>pilla(o),2.3)}return ir(r.busca,()=>{va('mira');q.dura=1.9;voz('Pues… sí que me engaña.',{dur:1.6})},2.3)}}
  if(k==='rinde')return rinde()
  if(k==='yo'&&Y.rincon){return visita(Y)}
  if(k==='otro'){const L=quedan();if(L.length){const o=L.sort((a,b)=>hypot(b.r.x-B.x,b.r.z-B.z)-hypot(a.r.x-B.x,a.r.z-B.z))[0];va('va');q.caza=o;return ir(o.r.busca,()=>pilla(o))}k='lejos'}
  if(k==='cerca'){const L=Object.entries(S.rincones).filter(([id])=>id!==Y.rincon&&!otros.some(o=>o.rincon===id&&!o.preso)).map(([,r])=>r).sort((a,b)=>hypot(a.x-Y.x,a.z-Y.z)-hypot(b.x-Y.x,b.z-Y.z));if(L[0]){va('va');return ir(L[0].busca,()=>{va('mira');q.dura=1.7})}}
  const L=S.lejos.filter(p=>hypot(p[0]-b.p.x,p[1]-b.p.z)>4),p=elige(L.length?L:S.lejos);va('va');ir({x:p[0],z:p[1],g:p[2]},()=>{va('mira');q.dura=2.1+random()})
 }
 function visita(Y){va('va');const r=S.rincones[Y.rincon],m=r.yo.mira||{};q.aTi=true;ir(r.busca,()=>{va('inspecciona');q.aTi=false;q.dura=m.dura||3.7;q.guion=m.guion||[[.8,()=>voz(elige(HUELE),{dur:1.6})]];q.paso1=0;q.callada=true;M.sonar('esc:roza',{x:b.p.x,z:b.p.z});if(m.ronda)ronda(m.ronda)},q.sospecha>.62?2.5:1.7)}
 // Mientras mira se pasea por delante: los pies, la sombra o el ojo van de un lado a otro.
 function ronda(f){const x0=b.p.x,z0=b.p.z;let v=0;M.mandar(i,{ruta:null,mira:null,conduce:(b,dt)=>{const [x,z,g,y=0]=f(lim(q.t/q.dura),q.t),k=sv(q.t/.7),X=mez(x0,x,k),Z=mez(z0,z,k),w=hypot(X-b.p.x,Z-b.p.z)/max(1e-3,dt);v=hacia(v,min(2.2,w),12,dt);b.p.set(X,M.suelo(X,Z)+y,Z);b.yaw+=vuelta((g??B.g)-b.yaw)*(1-exp(-7*dt));b.pose.speed=v;b.pose.walked=w*dt}})}
 function pilla(o){if(o.preso)return sigue();va('pilla');const c=M.vecino(o.i);b.orden.rumbo=atan2(o.r.x-b.p.x,o.r.z-b.p.z);M.gesto(i,'senala',1.4);voz(`¡Te he visto, ${K.nombres[o.i]}!`,{dur:1.6});M.sonar('esc:susto',{x:c.p.x,z:c.p.z,y:1,delay:.25,tono:1.1});M.luego(.7,()=>al.pillado(o))}
 function rinde(){va('rinde');b.orden.rumbo=undefined;voz('¡Me rindo! ¡Salid, que hay merienda!',{dur:2.2});M.gesto(i,'manos',2);M.luego(2.5,()=>{if(q.est==='rinde')al.rinde()})}
 function descubre(como){if(q.est==='descubre'||q.est==='fuera')return;va('descubre');const Y=yo();b.orden.ruta=null;Object.assign(b.orden,{fijo:true,rumbo:atan2(Y.x-b.p.x,Y.z-b.p.z),mira:undefined});M.sonar('esc:ojo',{x:b.p.x,z:b.p.z,tono:.8});M.gesto(i,'senala',1.3);voz(como||'¡Ajajá!',{dur:como?1.5:1,...(Y.dentro?{en:[.5,.29]}:{})});al.descubre()}
 // Un ruido tuyo: cuanto más cerca, más se nota.
 q.oye=(k,frase)=>{const Y=yo(),d=hypot(Y.x-b.p.x,Y.z-b.p.z);if(q.est==='cuenta'||q.est==='descubre'||q.est==='rinde')return;const n=k*lim(1.25-d/17);q.sospecha=lim(q.sospecha+n);if(q.est==='inspecciona'&&k>.4||d<2.8&&k>.7)return descubre(frase&&`¡Esa risa la conozco, ${nombre}!`);if(n>.35&&q.est!=='pilla'){va('oido');b.orden.ruta=null;b.orden.rumbo=atan2(Y.x-b.p.x,Y.z-b.p.z);b.orden.fijo=true;voz(elige(['¿Quién se ha reído?','¡Ajá! He oído algo…','¿Eh? ¿Qué ha sido eso?']),{dur:1.3})}}
 q.para=()=>{va('fuera')}
 q.descubre=descubre
 q.libre=()=>hypot(b.p.x-B.x,b.p.z-B.z)
 q.tick=dt=>{
  const Y=yo(),dx=Y.x-b.p.x,dz=Y.z-b.p.z,d=hypot(dx,dz),t=q.t+=dt;q.d=d;let P=null
  if(q.est==='cuenta'){
   // De cara a la pared, con los ojos tapados; por el número final se le escapa la risa.
   // Hay rondas en que hace trampa: se come números, o mira por entre los dedos. Y los demás no se callan.
   const tm=trampa==='mira'&&q.n>=4?t-(q.tm??=t):-1,abre=tm>=0?pulso(tm,.1,.35,1.7,2.0):0;P=cuentaOjos(pose,1,K.t,abre);b.orden.rumbo=B.g+1.05*abre*(q.lm??=sin(atan2(dx,dz)-B.g)<0?-1:1)
   if(abre>.9&&!q.mm){q.mm=true;M.sonar('esc:ojo',{x:b.p.x,z:b.p.z,tono:.9});al.chivan?.('¡Eh, que está mirando!');if(!Y.dentro&&d<16&&M.seVe(Y.x,Y.z,.9,.04,b.p)){q.sabe=true}}
   let n=min(10,(q.t/CADA|0)+1);if(trampa==='salta'&&n===5&&q.n===4){q.t+=CADA*3;n=8;al.chivan?.('¡Eh, te has comido tres!')}if(n>q.n){q.n=n;voz(NUM[n-1],{dur:1.0,clase:'cuenta'});M.sonar('xilo',{x:b.p.x,z:b.p.z,tono:2**([0,2,4,5,7,9,11,12,14,16][n-1]/12),fuerza:.5})}
   if(q.t>CADA*10+.5){if(q.sabe&&!Y.dentro)guion.unshift('cerca');va('grita');M.pose(i,null);b.orden.rumbo=B.hacia??B.g+PI;M.gesto(i,'grita',2);voz('¡Quien no se haya escondido, tiempo ha tenido!',{dur:2.0});M.sonar('palote',{x:b.p.x,z:b.p.z});al.acaba()}
   else M.pose(i,P);return}
  if(q.est==='fuera')return
  if(q.est==='grita'){if(t>2.1){al.ronda();if(q.est==='grita')sigue()}return}
  q.rato+=dt
  // ── Los pies: se oyen por el lado por el que vienen ──
  const v=b.orden?.vel||0;if(v>.3&&(q.paso+=v*dt)>.60){q.paso=0;const o=M.oido({x:b.p.x,z:b.p.z,y:b.p.y}),p=S.piso(b.p.x,b.p.z);M.sonar('esc:'+p,{x:b.p.x,z:b.p.z,y:b.p.y,fuerza:1.5,tono:.86});if(Y.dentro&&d<9&&al.pisa)al.pisa(o,d,p)}
  // ── Los ojos ──
  const g=atan2(dx,dz)-(b.yaw+(b.pose.lookYaw||0)),mira=cos(g);q.ve=d<9.5&&mira>.57&&(!Y.dentro||Y.asomada)&&M.seVe(Y.x,Y.z,Y.alto??.9,.04,b.p)
  if(q.ve&&q.est!=='descubre'&&q.est!=='rinde'){if(!Y.dentro){q.sospecha=lim(q.sospecha+dt*2.6);if(q.sospecha>=1)descubre()}else{q.sospecha=lim(q.sospecha+dt*max(.25,1.35-.10*d));if(q.sospecha>=1){if(d<4.2)descubre(`¡Te asoma un ojo, ${nombre}!`);else{q.sospecha=.8;q.oye(.6)}}}}
  else q.sospecha=max(0,q.sospecha-dt*.055)
  q.cerca=lim(1-(d-1.2)/8)
  if(q.est==='va'){
   // A medio camino, a veces, se para y se da la vuelta de golpe.
   if((q.gira-=dt)<0){q.gira=5+5*random();if(t>1.2&&v>.6&&!q.caza&&d>2.2&&random()<.62){const R=b.orden.ruta,al2=b.orden.al,i2=b.orden.i;q.sigue=()=>{Object.assign(b.orden,{ruta:R,al:al2,i:i2,rumbo:undefined})};b.orden.ruta=null;b.orden.rumbo=b.yaw+PI*(random()<.5?.9:-.9);b.orden.fijo=true;q.est='gira';q.t=0;voz(elige(['¡Ajá!','¡Quietos ahí!','¡Os pillé!… Pues no.']),{dur:1.1});M.sonar('esc:ojo',{x:b.p.x,z:b.p.z,tono:.75,fuerza:.6})}}
   if((q.calla-=dt)<0){q.calla=6+4*random();voz(elige(DUDA),{dur:1.5})}
   if(b.orden)b.orden.fijo=true;if(!b.orden?.ruta&&t>.4&&!b.orden?.al)sigue()}
  else if(q.est==='gira'){if(t>1.5){q.est='va';q.t=1.5;q.sigue?.()}}
  else if(q.est==='mira'){
   // Mano de visera y barrido de lado a lado.
   P=pose;const w=sv(t/.25)*(1-sv((t-q.dura+.25)/.25));b.pose.lookYaw=.95*sin(t*2.1);P.agacha=.05;P.inclina=.10*w;P.nuca=0;P.ladea=0;P.cara={ceja:-.4*w,aprieta:.4*w};P.mano=k=>k<0?{k:w,x:-.10,y:1.10,z:.18,rx:-2.0,rz:.9,forma:'abierta',fuera:1}:null;if(t>q.dura)sigue()}
  else if(q.est==='oido'){P=pose;const w=sv(t/.2);P.agacha=0;P.inclina=.14*w;P.nuca=0;P.ladea=.22*w;P.cara={ceja:.7*w};P.mano=k=>k<0?{k:w,x:-.24,y:1.02,z:.06,rx:-2.6,forma:'cuenco',fuera:1}:null;if(t>1.3){if(Y.rincon&&q.sospecha>.45)visita(Y);else sigue()}}
  else if(q.est==='inspecciona'){
   // Se agacha, huele, mira por todas partes… y a ti te entra la risa.
   P=pose;const w=sv(t/.4)*(1-sv((t-q.dura+.4)/.4)),o=sin(t*3.1),m0=S.rincones[Y.rincon]?.yo.mira;P.agacha=.30*w+.10*w*o;P.inclina=.34*w;P.nuca=-.10*w;P.ladea=.16*w*sin(t*1.7);P.cara={ceja:-.35*w,aprieta:.5*w,tuerce:.4*w*o};P.mano=k=>k<0?{k:w*pulso(t%2.4,.5,.8,1.5,1.9),x:-.05,y:.80,z:.24,rx:-2.0,forma:'indice',fuera:.8}:null
   while(q.paso1<q.guion.length&&t>=q.guion[q.paso1][0])q.guion[q.paso1++][1](M,q,voz)
   if(m0?.pose)m0.pose(P,t,w,q)
   if(t>q.dura){q.sospecha*=.3;const L=quedan();if(L.length&&random()<.65){
     // A otra persona se le escapa el ruido que tú has aguantado.
     const o=elige(L);M.sonar(o.r.sonido||'risita',{x:o.r.x,z:o.r.z,y:.7,fuerza:2});al.lejos?.(o);voz('¡Ajá! ¡Por ahí!',{dur:1.2});va('va');q.caza=o;ir(o.r.busca,()=>pilla(o),2.5)}
    else{if(!q.dijo)voz(elige(NADA),{dur:1.5});q.dijo=false;sigue()}}}
  else if(q.est==='pilla'){q.caza=null;if(t>2.2)sigue()}
  else if(q.est==='rinde'){P=null}
  // Cuántas cosquillas da ahora mismo: aprietan cuando está encima.
  const enc=q.est==='inspecciona'?mez(.75,1,.5+.5*sin(t*2.6)):q.est==='gira'?.35*q.cerca:.62*sv((q.cerca-.45)*2);q.cosquilla=hacia(q.cosquilla,Y.dentro?enc:0,2.6,dt)
  if(q.est!=='descubre')M.pose(i,P)
 }
 return q
}
