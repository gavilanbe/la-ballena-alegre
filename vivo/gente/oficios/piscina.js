// La piscina: la tumbona, los pies en el agua y las burbujas. Quien se tira y quien baja por el tobogán están en
// chapuzones.js; las colchonetas, los flotadores y los largos son los mismos que en el mar (mar.js).
import {libro,hoja,pajaSuelta} from '../ajuar.js'
import {HOLAS,idioma} from '../holas.js'
import {deja} from './tumbados.js'
import {di} from './mar.js'
const {sin,cos,atan2,hypot,PI,max,min,abs,random}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v))
// ── De conversación ──
// Uno habla y el otro le mira; se cambian, se ríen y, si hay quien escuche, se oye lo que dicen. Quien lleva la cuenta es `jefe`.
export function charlan(o,dt,G,{voz=6}={}){
 const L=[o,...G.mates(o)],j=L.find(q=>q.q.jefe)||L[0];if(o===j){const e=o.e||={quien:0,t:1+2*o.az(31),frase:12*o.az(32)};e.frase-=dt
  if((e.t-=dt)<0){e.t=2.4+3.6*random();e.quien=(e.quien+1)%L.length;if(random()<.42)for(const q of L)q.risa=1+.6*random()
   const l=idioma(L[0].ficha.id);if(e.frase<0&&L.length>1&&L.every(q=>idioma(q.ficha.id)===l)&&o.d<voz&&!(o.cerca>.4)){const F=HOLAS[l].charla,[a,b]=F[random()*F.length|0];e.frase=24+20*random();e.quien=0;e.t=4.4;G.dice(L[0],a,{dur:1.9});G.M.luego(2.1,()=>{if(L[1].fuera)return;e.quien=1;G.dice(L[1],b,{dur:1.9});G.M.luego(1.3,()=>{for(const q of L)q.risa=1.5})})}}}
 const e=j.e,todos=[j,...G.mates(j)],h=e?todos[e.quien%todos.length]:null,yo=h===o,a=yo?todos[(e.quien+1)%todos.length]:h
 o.habla=G.hacia(o.habla||0,yo&&!(o.cerca>.5)?1:0,4,dt);o.risa=max(0,(o.risa||0)-dt*.7);o.pose.action=yo&&!(o.cerca>.5)?'talk':'idle'
 const g=a&&a!==o?lim(G.vuelta(atan2(a.p.x-o.p.x,a.p.z-o.p.z)-o.actor.root.rotation.y),-1.15,1.15)*(yo?.72+.28*sin(o.t*.9):1):0;o.gira=G.hacia(o.gira||0,g,3.6,dt);const p=o.pose.postura;if(p){p.habla=o.habla;p.gira=o.gira;p.rie=lim(o.risa)}
 o.vista=[o.gira||0,.02]}
// ── Que salpican ──
// Cada chapuzón de la piscina, de quien sea: a quien le llega se tapa, y luego se ríe o protesta.
const QUEJA={ca:'Ep, que estic llegint!',es:'¡Que me mojas el libro!',nl:'Hé! Mijn boek!',de:'He! Mein Buch!',fr:'Hé ! Mon livre !',en:'Oi! My book!',it:'Ehi! Il mio libro!',eu:'Aizu! Nire liburua!',da:'Hov! Min bog!'}
export function salpicado(o,dt,G,alcance=1){
 const U=G.M.mar.piscina.ultimo,p=o.pose.postura;if(o.oido===undefined)o.oido=U.t
 if(U.t!==o.oido){o.oido=U.t;const d=hypot(U.x-o.p.x,U.z-o.p.z);if(d<(.9+2.7*U.k)*alcance)o.moja=[.10+d*.09,0];else if(d<9)o.mirón=[U.x,U.z,1.6]}
 let s=0;if(o.moja){const m=o.moja;if(m[0]>0)m[0]-=dt;else{const a=m[1];m[1]+=dt;s=lim(m[1]/.10)*(1-lim((m[1]-.55)/.35));if(a===0){G.suena(o,'charco',{hasta:10,tono:1.35,fuerza:.35});if(o.dc<16)G.M.motas({x:o.p.x,y:o.p.y+.55,z:o.p.z},{n:8,color:['#eafcff','#cdeff6'],vel:.8,sube:1.1,cae:6.5,roza:.6,dur:.45,tam:.013,crece:1,suave:0,ancho:.3,alfa:.9})}
   if(m[1]>1){o.moja=null;if(o.ficha.nino)o.risa=1.8;else if(o.libro&&o.d<9&&G.t-(o.quejo??-99)>20){o.quejo=G.t;G.dice(o,QUEJA[idioma(o.ficha.id)],{dur:1.8})}else o.risa=1.1}}}
 o.susto=G.hacia(o.susto||0,s,s>(o.susto||0)?22:9,dt);if(p){p.susto=o.susto;if(!o.q.grupo){o.risa=max(0,(o.risa||0)-dt*.7);p.rie=lim(o.risa)}}}
// Leer y dormir con el sombrero en la cara, sentados.
const paginas=(o,dt,G)=>{if(o.gira_>=0){o.gira_+=dt/1.05;const u=G.sv((o.gira_-.18)/.62);o.hoja.visible=o.gira_>.10&&o.gira_<.95;o.hoja.rotation.z=PI*u;if(o.gira_>=1){o.gira_=-1;o.hoja.visible=false;o.pasa=7+9*random()}}else if((o.pasa-=dt)<0&&o.cerca<.1){o.gira_=0;G.suena(o,'papelito',{hasta:6})}}
const ronca=(o,dt,G)=>{o.ronca+=dt/3.4;if(o.ronca>=1){o.ronca-=1;if(!(o.despierta>0))G.suena(o,'ronquido',{hasta:7,tono:.9+.25*o.az(5)})}if(o.despierta>0)o.despierta-=dt;if(o.susto>.4)o.despierta=1.4
 const a=o.asoma=G.hacia(o.asoma||0,o.despierta>0?1:0,7,dt),k=o.ronca<.45?G.sv(o.ronca/.45):1-G.sv((o.ronca-.45)/.40);o.gorro.position.set(0,-.062+.15*a,.172+.014*k+.035*a);o.gorro.rotation.x=PI/2-.02-.07*k-.62*a}
const BRAZOS=['nuca','reposa','reposa','barriga']
export const tumbona={
 tumbado:true,silueta:'tumbona',viste:'toalla',adelanta:-.52,ojos:.86,mancha:null,lejos:4.6,
 prepara(o,G){
  const que=o.q.que||'sol',i=o.n+(o.az(1)*6|0);if(que==='duerme')o.libreta=0
  o.op={que,brazos:BRAZOS[o.az(2)*4|0],rodilla:que==='charla'?0:[-1,0,1,1][o.az(3)*4|0],cruza:o.az(4)<.5,manoS:o.q.mano||1};G.postura(o,'tumbona',o.op,0);o.turno=10+14*o.az(6)
  if(que==='lee'){o.libro=G.cuelga(o,libro(i),'pecho',0,.345,.340);o.libro.rotation.x=-1.02;o.hoja=G.cuelga(o,hoja(),'pecho',0,.362,.332);o.hoja.rotation.x=-1.02;o.hoja.visible=false;o.gira_=-1;o.pasa=5+6*o.az(5);o.vista=[0,.1]}
  if(que==='duerme'){o.gorro=G.cuelga(o,pajaSuelta(i),'cabeza');o.gorro.scale.setScalar(1.60);o.gorro.rotation.x=PI/2-.02;o.ronca=o.az(7)}
  if(!o.q.pelado)deja(o,G,.66)},
 tick(o,dt,G){
  if(o.q.que==='charla')charlan(o,dt,G);salpicado(o,dt,G);if(o.libro)paginas(o,dt,G);if(o.gorro)ronca(o,dt,G)
  // Cambia de brazos o dobla la otra rodilla cada tanto.
  if(o.cerca>.05||(o.turno-=dt)>0)return;o.turno=12+15*random();if(random()<.5)o.op.brazos=BRAZOS[random()*4|0];else o.op.rodilla=o.q.que==='charla'?0:[-1,0,1][random()*3|0];o.op.cruza=random()<.5;G.postura(o,'tumbona',o.op)},
 replica(o){if(o.gorro){o.despierta=2.4;return random()<.5?'Mmm… hola.':'¿Eh? ¿Ya es la hora de comer?'}return null}
}
// ── En el bordillo ──
// Los pies en el agua. Los críos chapotean a ratos; los mayores charlan, o miran cómo se tiran los demás.
export const bordillo={
 silueta:'bordillo',adelanta:0,ojos:.80,mancha:null,lejos:5,manoLibre:1,viste:'toalla',
 prepara(o,G){o.paso=6*o.az(2);o.patea=0;o.rato=2+4*o.az(3);o.op={brazos:o.az(4)<.35&&!o.ficha.nino?'regazo':'atras',manoS:o.q.mano||1};G.postura(o,'bordillo',o.op,0)},
 tick(o,dt,G){
  const p=o.pose.postura,mar=G.M.mar,g=o.actor.root.rotation.y,k=o.patea
  if(o.q.grupo)charlan(o,dt,G);else o.vista=[.5*sin(o.t*.23+o.n),.10]
  salpicado(o,dt,G,1.15)
  // Sigue con la mirada a quien se acaba de tirar.
  if(o.mirón&&(o.mirón[2]-=dt)>0&&!(o.cerca>.3)){const a=lim(G.vuelta(atan2(o.mirón[0]-o.p.x,o.mirón[1]-o.p.z)-g),-1.3,1.3);o.gira=G.hacia(o.gira||0,a,7,dt);p.gira=o.gira;o.vista=[a,.06]}else if(!o.q.grupo)p.gira=o.gira=G.hacia(o.gira||0,0,2,dt)
  if((o.rato-=dt)<0){o.brio=o.brio||o.susto>.1?0:o.ficha.nino?1:random()<.3?.55:0;o.rato=o.brio?1.8+2.2*random():3+5*random();if(o.brio>.8)o.risa=1.5}
  o.patea=G.hacia(k,o.brio||0,4,dt);const a=o.paso;o.paso+=dt*(1.1+7.6*o.patea);p.paso=o.paso;p.patea=o.patea;if(o.q.grupo&&o.risa)p.rie=lim(o.risa)
  // Cada pie que rompe el agua.
  if(o.patea>.25)for(const s of [0,PI]){const u=(a+s+PI)%(2*PI),v=(o.paso+s+PI)%(2*PI);if(u<PI*1.25&&v>=PI*1.25){const l=s?.10:-.10,e=o.actor.altura/1.3,x=o.p.x+sin(g)*.42*e+cos(g)*l,z=o.p.z+cos(g)*.42*e-sin(g)*l;mar.gotas(x,z,.24+.42*o.patea,3+5*o.patea|0,g,1.5);mar.onda(x,z,.07,.8,.7,.6);G.suena(o,'charco',{hasta:12,tono:1.25+.2*random(),fuerza:.4*o.patea})}}
  else if((o.onda=(o.onda||0)-dt)<0){o.onda=1.6+1.4*random();const l=.09*(random()<.5?-1:1),x=o.p.x+sin(g)*.27+cos(g)*l,z=o.p.z+cos(g)*.27-sin(g)*l;mar.onda(x,z,.05,.35,1.3,.5)}},
 alLlegar(o,G){if(o.ficha.nino&&o.az(6)<.5)di(o,G,'reto',40)}
}
// ── Las burbujas ──
// Con los brazos por el borde y los ojos cerrados. De vez en cuando asoman los dedos de los pies.
export const burbujas={
 lluvia:'igual',silueta:'burbujas',adelanta:0,ojos:.62,mancha:null,lejos:4.4,viste:'toalla',
 prepara(o,G){o.dedos=0;o.t1=2+5*o.az(2);o.op={borde:.241-(o.q.y??-.29),manoS:o.q.mano||1};G.postura(o,'burbujas',o.op,0);G.M.mar.entra(o,{puntos:[[0,.02,.34]],fuerza:.5,cada:.8})},
 quita(o,G){G.M.mar.sale(o);if(!G.mates(o).length)G.M.mar.piscina.spa=0},
 tick(o,dt,G){
  const p=o.pose.postura,mar=G.M.mar,g=o.actor.root.rotation.y;mar.piscina.spa=max(mar.piscina.spa,.85);if(o.q.grupo){charlan(o,dt,G);p.rie=lim(o.risa)}
  if((o.t1-=dt)<0){o.asoman=!o.asoman;o.t1=o.asoman?2.6+2*random():6+7*random()}
  const a=o.dedos;o.dedos=G.hacia(a,o.asoman?1:0,3,dt);p.pies=o.dedos;const d=.80*o.actor.altura/1.3,x=o.p.x+sin(g)*d,z=o.p.z+cos(g)*d;if(a<.6&&o.dedos>=.6||a>.4&&o.dedos<=.4){mar.gotas(x,z,.25,4);mar.onda(x,z,.10,.5,.9,.6)}
  if(o.q.jefe!==false&&(o.bu=(o.bu||0)-dt)<0){o.bu=1.0+.5*random();G.suena(o,'burbujas',{hasta:8,fuerza:.5,tono:.8+.3*random()})}}
}
