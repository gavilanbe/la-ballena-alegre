// La mesa del dominó: veintiocho fichas de hueso, dos señores que llevan todo el verano con la misma partida
// y las reglas justas para que lo que se ve encima del mármol sea una partida de verdad.
import * as T from 'three'
import {FICHA} from '../../barplaza-obra.js'
import {SUELO,mesas} from '../../barplaza-planta.js'
import {pon} from './cosas.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,random,exp,atan2,hypot}=Math,H=PI/2,suave=u=>(u=max(0,min(1,u)))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k,vuelta=a=>atan2(sin(a),cos(a))
const MARMOL={f:[-.35,-.10,.93],n:[0,-1,-.05],agarre:.14}
// Fichas gordas, de las de bar: se leen los puntos desde la barra.
const ESC=1.27
export const TABLA=SUELO+.758,[DU,DV]=mesas.domino,LARGO=.049*ESC,GORDO=.0095*ESC
const TODAS=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)TODAS.push([a,b])
// Por dónde crece la fila: del centro a los lados y, al llegar al borde, dobla y vuelve.
const RECTA=4
function hueco(lado,k,doble){ // k: 1.., devuelve [du,dv,giro] para que la mitad «a» mire hacia el centro
 const s=lado
 if(k<=RECTA)return [s*LARGO*k,0,doble?0:s*H]
 if(k===RECTA+1)return [s*(LARGO*RECTA+.013*ESC),s*.038*ESC,s>0?0:PI]
 const j=k-RECTA-2;return [s*(LARGO*RECTA-.013*ESC-LARGO*j),s*.076*ESC,doble?0:-s*H]}
export function crearMesa(X){
 const {K,M,cosas}=X,{paco,julian}=X.gente
 const malla=cosas.repite('Fichas de dominó',o=>{o.de(FICHA).caja('#ffffff',0,0,0,.0235,.0092,.0470,.0022)},28,[DU,TABLA,DV,1.2]);malla.instanceColor=new T.InstancedBufferAttribute(new Float32Array(84),3)
 const F=TODAS.map(([a,b],i)=>({i,a,b,u:DU,v:DV,y:TABLA+GORDO/2,ry:0,rx:0,rz:0,sy:0,vy:0,gi:0,mano:null,puesta:false,sucia:true,oculta:false}))
 for(const f of F){malla.instanceColor.setXYZ(f.i,f.a/6,f.b/6,0)}
 // El color va como dato (cuántos puntos lleva cada mitad), no como color.
 const S={bote:0,manos:[[],[]],monton:[],puntas:[-1,-1],cuenta:[0,0],turno:0,pasos:0,jugando:false,calma:false}
 const sucias=()=>{for(const f of F)f.sucia=true}
 // De canto, delante de cada uno, en abanico corto y con los puntos hacia su dueño.
 const enMano=(q,j,n)=>{const s=q?1:-1,x=(j-(n-1)/2)*.0275*ESC;return {u:DU-s*x,v:DV+s*(.292-.10*x*x*8),y:TABLA+.0238*ESC,ry:q?PI:0,rx:-H+.10,rz:0}}
 // Boca abajo, en un rincón.
 const enMonton=j=>({u:DU+.205+.0285*ESC*(j%4)+.003*sin(j*5),v:DV-.118-.054*ESC*((j>>2)%2),y:TABLA+GORDO/2+GORDO*(j>>3),ry:.12*sin(j*3.1),rx:PI,rz:0})
 function lleva(f,m,dur=.3,alto=.05,giros=0){f.va={de:{u:f.u,v:f.v,y:f.y,ry:f.ry,rx:f.rx,rz:f.rz},m:{...m,ry:f.ry+vuelta(m.ry-f.ry)+giros*2*PI,rx:f.rx+vuelta(m.rx-f.rx)},t:0,dur,alto};return f}
 function pinta(dt){
  let toca=false;S.bote*=exp(-dt*5)
  for(const f of F){
   if(f.va){const w=f.va;w.t=min(1,w.t+dt/w.dur);const u=suave(w.t);for(const k of ['u','v','y','ry','rx','rz'])f[k]=mez(w.de[k],w.m[k],u);f.y+=w.alto*4*u*(1-u);if(w.t>=1)f.va=null;f.sucia=true}
   // Al estampar una, las demás saltan y caen donde estaban.
   if(f.sy>0||f.vy){f.vy-=9.8*dt;f.sy+=f.vy*dt;f.gi*=exp(-3*dt);if(f.sy<=0){f.sy=0;if(f.vy<-.25){f.vy*=-.35;X.suena('bar:fichita',[DU,TABLA,DV],{fuerza:.25})}else{f.vy=0;f.gi=0}}f.sucia=true}
   if(!f.sucia)continue;f.sucia=!!f.sy;toca=true
   malla.setMatrixAt(f.i,f.oculta?cosas.nada:pon(f.u,f.y+f.sy,f.v,f.ry+f.gi,f.rx,f.rz+f.gi*.6,ESC))}
  if(toca)malla.instanceMatrix.needsUpdate=true}
 function golpe(k,yo){S.bote=k;for(const f of F)if(f!==yo&&!f.va){f.vy=(.25+.55*random())*k;f.sy=max(f.sy,.0005);f.gi=(random()-.5)*.5*k}}
 // ── Las reglas ──
 function reparte(ya){
  const L=F.slice().sort(()=>random()-.5);S.manos=[L.slice(0,6),L.slice(6,12)];S.monton=L.slice(12);S.puntas=[-1,-1];S.cuenta=[0,0];S.pasos=0;S.ultimas=[null,null];for(const f of F){f.puesta=false;f.oculta=false}
  S.manos.forEach((m,q)=>m.forEach((f,j)=>coloca(f,enMano(q,j,m.length),ya,.35+.05*j)));S.monton.forEach((f,j)=>coloca(f,enMonton(j),ya,.4));S.turno=S.manos[0].some(f=>f.a===f.b)?0:1}
 const coloca=(f,m,ya,dur)=>{if(ya){Object.assign(f,m);f.va=null;f.sucia=true}else lleva(f,m,dur,.03)}
 const arregla=q=>S.manos[q].forEach((f,j)=>lleva(f,enMano(q,j,S.manos[q].length),.35,.006))
 // Qué puede poner: [ficha, lado, del revés].
 function jugadas(q){const L=[];for(const f of S.manos[q]){if(S.puntas[0]<0){L.push([f,1,false]);continue}for(const l of [0,1]){if(S.cuenta[l]>=RECTA+6)continue;const n=S.puntas[l];if(f.a===n)L.push([f,l,false]);else if(f.b===n)L.push([f,l,true])}}return L}
 // Dónde cae: la mitad que casa mira hacia el centro.
 function destino([f,l,reves]){
  if(S.puntas[0]<0)return {u:DU,v:DV,y:TABLA+GORDO/2,ry:f.a===f.b?0:H,rx:0,rz:0}
  const [du,dv,g]=hueco(l?1:-1,S.cuenta[l]+1,f.a===f.b);return {u:DU+du,v:DV+dv,y:TABLA+GORDO/2,ry:g+(reves?PI:0)+.03*sin(f.i*9),rx:0,rz:0}}
 function apunta([f,l,reves],q){const i=S.manos[q]?.indexOf(f)??-1;if(i>=0)S.manos[q].splice(i,1);f.puesta=true;if(S.puntas[0]<0){S.puntas=[f.a,f.b];S.ultimas=[f,f]}else{S.puntas[l]=reves?f.a:f.b;S.cuenta[l]++;S.ultimas[l]=f}}
 // ── Los cuerpos ──
 const quien=q=>q?julian:paco,sobre=[0,0,0]
 function* echa(q,j,{fuerte=q===0,prisa=1}={}){
  const o=quien(q),[f]=j,m=destino(j);o.mirar=[f.u,f.y,f.v];o.coge(0,()=>{sobre[0]=f.u;sobre[1]=f.y+.030;sobre[2]=f.v;return sobre},'pinza',{dur:.34/prisa,alto:.03});yield .36/prisa
  apunta(j,q);X.suena('bar:fichita',[f.u,f.y,f.v],{fuerza:.5})
  // La sube por encima de la oreja y baja como si quisiera partir la mesa. Julián, no: la deja.
  const alto=fuerte?.30+.08*random():.07,ls=q?1:-1;lleva(f,fuerte?{...m,u:mez(o.u,m.u,.45),v:DV+ls*.34,y:TABLA+alto,rx:.5}:{...m,v:mez(m.v,DV+ls*.29,.35),y:TABLA+alto,rx:.25},.30/prisa,.02);o.mirar=[m.u,TABLA,m.v];o.q.tx=fuerte?-.10:.05;if(fuerte)o.cara.ceja=.8;try{yield (fuerte?.42:.30)/prisa
  o.q.tx=fuerte?.26:.16;lleva(f,m,fuerte?.075:.20,0);yield fuerte?.075:.20
  // Aunque se corte a media jugada, la ficha acaba en la mesa.
  }finally{f.va=null;Object.assign(f,m);f.sucia=true}if(fuerte){X.suena('bar:ficha',[m.u,TABLA,m.v],{fuerza:1,tono:.96+.08*random()});golpe(.8,f);if(X.lejos<4.5)M.golpe(.006)}else X.suena('bar:fichita',[m.u,TABLA,m.v],{fuerza:1.2,tono:.9})
  yield .16;reposa(q,0);o.q.tx=0;o.cara.ceja=0;arregla(q)}
 // Entre jugada y jugada, las manos descansan en el mármol, cada una a un lado de sus fichas.
 const reposa=(q,s,ya)=>{const o=quien(q),k=(s?1:-1)*(q?-1:1);o.lleva(s,[DU+k*.165,TABLA+.024,DV+(q?1:-1)*(s?.335:.350)],MARMOL,{dur:.34,alto:.02,ya})}
 const FRASES=[['¡Toma!','¡Ahí te va!','¡Esa no te la esperabas!','¡Tres pitos!','¡Y me quedan dos!'],['Mmm. Vale.','Tranquilo, Paco, que es de mármol.','Despacio y buena letra.','Yo voy sin prisa.']]
 // De fondo, solo cuando no hay nadie pidiendo ni jugando: entonces manda lo que pasa delante.
 const habla=(o,t,q)=>{if(!X.mudo&&X.lejos<9)o.di(t,q)}
 function* partida(){
  if(!S.jugando){reparte(true);S.jugando=true}
  for(const q of [0,1])for(const m of [0,1])reposa(q,m)
  for(;;){
   yield (S.calma?.5:1.4)+(S.turno?1.6:.7)*random();const q=S.turno,o=quien(q),L=jugadas(q)
   if(S.manos[q].length===0||S.pasos>1&&!S.monton.length||S.puntas[0]>=0&&S.cuenta[0]+S.cuenta[1]>11){yield* acaba(S.manos[0].length<=S.manos[1].length?0:1);continue}
   if(!L.length){
    if(S.monton.length){const f=S.monton.pop();o.coge(0,()=>[f.u,f.y+.03,f.v],'pinza',{dur:.4,alto:.05});yield .42;S.manos[q].push(f);arregla(q);reposa(q,0);S.pasos=0;if(random()<.4)habla(o,elige(['Robo.','Otra… ¡venga ya!','¡Si es que no me entra nada!']),{dur:1.4});yield .7}
    else{S.pasos++;X.suena('nudillos',[o.u,TABLA,o.v],{fuerza:.5});habla(o,'Paso.',{dur:1.1});S.turno=1-q;yield .5}
    continue}
   S.pasos=0;const dobles=L.filter(([f])=>f.a===f.b),j=dobles[0]||elige(L);yield* echa(q,j);if(random()<.28)habla(o,elige(FRASES[q]),{dur:1.5});S.turno=1-q}}
 function* acaba(q){
  const g=quien(q),p=quien(1-q);habla(g,q?'Dominó. Con permiso.':'¡Dominóóó!',{dur:1.8});g.gesto(q?'risa':'viva',2);X.suena('bar:ficha',[DU,TABLA,DV],{});golpe(1);p.cara.tuerce=.6;yield 1.6;habla(p,q?'¡Otra vez será!':'Llevas haciendo trampas desde el 87.',{dur:1.9});yield 1.7;p.cara.tuerce=0;yield* remueve();reparte();yield .8}
 // Remover: las cuatro manos en círculo. `gira` lo puede llevar también quien juega.
 const W={k:0,a:0}
 function revuelve(dt,k,empuja){W.k+=(k-W.k)*(1-exp(-6*dt));W.a+=dt*5.2*W.k;for(const f of F){f.va=null;f.rx=PI;f.y=TABLA+GORDO/2+.0006*(f.i%5);const x=f.u-DU,z=f.v-DV,r=hypot(x,z)||.01,w=dt*W.k*(2.4+1.5*sin(f.i*2.3)),c=cos(w),s=sin(w);const R=.065+.036*(f.i%7)*.72+.012*sin(W.a*1.7+f.i),n=r+(R-r)*(1-exp(-2.4*dt*W.k));f.u=DU+(x*c+z*s)*n/r;f.v=DV+(z*c-x*s)*n/r;f.ry+=dt*W.k*(3*sin(f.i*1.7+W.a*.6));f.sucia=true;if(empuja)for(const e of empuja)aparta(f,e)}}
 // Una mano que pasa se lleva por delante las fichas que pilla, y las que roza se quedan girando.
 function aparta(f,e){const x=f.u-e.u,z=f.v-e.v,d=hypot(x,z);if(d>.082||d<.001)return;const q=1-d/.082;f.u+=e.du*q+x/d*q*.010;f.v+=e.dv*q+z/d*q*.010;f.ry+=(x*e.dv-z*e.du)/d*q*9;const r=hypot(f.u-DU,f.v-DV);if(r>.345){f.u=DU+(f.u-DU)*.345/r;f.v=DV+(f.v-DV)*.345/r}}
 function vuelca(){for(const f of F){f.puesta=false;f.va=null;f.rx=PI;f.y=TABLA+GORDO/2;f.oculta=false;f.sucia=true}S.manos=[[],[]];S.monton=[]}
 // Las cuatro manos dentro, dando vueltas con las fichas.
 function dentro(){for(const o of [paco,julian]){const k=o===paco?-1:1;for(const m of [0,1])o.lleva(m,()=>{const a=-W.a*.9+m*PI+(k>0?H:0);return [DU+.13*sin(a),TABLA+.045,DV+k*.10+.09*cos(a)]},'mesa',{dur:.3});o.mirar=[DU,TABLA,DV];o.q.tx=.18}}
 // Dos fichas que se cambian el sitio sin que nadie lo vea.
 function permuta(f,g){for(const k of ['u','v','y','ry','rx','rz']){const x=f[k];f[k]=g[k];g[k]=x}f.va=g.va=null;f.sucia=g.sucia=true;const L=[S.manos[0],S.manos[1],S.monton],x=L.find(l=>l.includes(f)),y=L.find(l=>l.includes(g)),i=x?.indexOf(f)??-1,j=y?.indexOf(g)??-1;if(i>=0)x[i]=g;if(j>=0)y[j]=f}
 function* remueve(s=2.1){
  vuelca();let t=0,son=0;dentro()
  yield dt=>{t+=dt;son-=dt;if(son<0){son=.40;X.suena('bar:remueve',[DU,TABLA,DV],{tono:.95+.1*random(),fuerza:.8})}revuelve(dt,t<s-.35?1:0);return t>=s}
  for(const q of [0,1]){reposa(q,0);reposa(q,1);quien(q).q.tx=0}}
 return {F,S,malla,reposa,pinta,dentro,permuta,enMonton,get giro(){return W.a},partida,echa,golpe,lleva,reparte,vuelca,revuelve,remueve,destino,jugadas,apunta,enMano,hueco,arregla,
  para(){for(const o of [paco,julian]){o.baja(0);o.baja(1);o.q.tx=0;o.cara.ceja=0;o.cara.tuerce=0;o.mirar=null}},
  limpia(){S.jugando=false;S.calma=false;reparte(true);S.jugando=true;for(const f of F){f.sy=f.vy=f.gi=0}sucias()}}
}
