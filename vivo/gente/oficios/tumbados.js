// En la toalla: tomar el sol, leer, dormir la siesta con el sombrero en la cara.
// `o` es quien lo hace (gentio.js); `o.az(k)`, un número de 0 a 1 que siempre le sale igual.
import {libro,libroTecho,hoja,chanclas,crema,pajaSuelta} from '../ajuar.js'
const {sin,cos,PI,max,min}=Math
// Lo que se deja al lado al tumbarse. La cabeza queda hacia -z y los pies hacia +z.
export const deja=(o,G,lado=.60)=>{const i=o.n+(o.az(40)*6|0),s=o.az(41)<.5?-1:1;G.cuelga(o,chanclas(i),'mundo',s*lado,.004,.52+.3*o.az(42)).rotation.y+=.5-o.az(43);if(o.az(44)<.55)G.cuelga(o,crema(i),'mundo',-s*(lado-.02),.0,-.35+.3*o.az(45))}
const BRAZOS=['nuca','barriga','lados','cara']
export const sol={
 tumbado:true,silueta:'tumbado',viste:'toalla',adelanta:-.62,ojos:.20,mancha:[.86,1.95,-.10],bulto:[.46,1.55,.34],
 prepara(o,G){o.op={brazos:BRAZOS[o.az(1)*4|0],rodilla:[-1,0,1,1][o.az(2)*4|0],cruza:o.az(3)<.35,ritmo:o.az(4)<.35?.55+.45*o.az(5):0};this.pon(o,G,0);o.turno=9+16*o.az(6);if(!o.q.pelado)deja(o,G)},
 pon(o,G,tarda=1.1){const p=o.op;if(o.vuelta)G.postura(o,'bocabajo',{que:'duerme'},tarda,tarda>1.5?.10:0);else G.postura(o,'bocarriba',{...p,duerme:p.brazos==='cara'},tarda,tarda>1.5?.10:0)},
 // De vez en cuando cambia de brazos, dobla la otra rodilla o se da la vuelta entera.
 tick(o,dt,G){if(o.cerca>.05)return;if((o.turno-=dt)>0)return;o.turno=12+15*Math.random();const u=Math.random();if(u<.30||o.vuelta){o.vuelta=!o.vuelta;this.pon(o,G,1.9);return}
  if(u<.65)o.op.brazos=BRAZOS[Math.random()*4|0];else o.op.rodilla=[-1,0,1][Math.random()*3|0];o.op.cruza=Math.random()<.4;this.pon(o,G)},
 // Boca abajo no se ve quién llega: se vuelve primero.
 alLlegar(o,G){if(o.vuelta){o.vuelta=false;this.pon(o,G,1.3)}}
}
export const lee={
 tumbado:true,silueta:'boca',viste:'toalla',adelanta:-.62,ojos:.42,mancha:[.86,1.95,-.06],bulto:[.46,1.55,.36],
 prepara(o,G){const i=o.n+(o.az(1)*6|0);G.postura(o,'bocabajo',{que:'lee'},0);o.libro=G.cuelga(o,libro(i),'raiz',0,.012,-.815);o.libro.rotation.y=PI;o.hoja=G.cuelga(o,hoja(),'raiz',0,.026,-.815);o.hoja.rotation.y=PI;o.hoja.visible=false;o.pasa=4+7*o.az(2);o.gira=-1;if(!o.q.pelado)deja(o,G)
  // La mano derecha pasa la hoja; la otra sujeta el libro.
  o.pose.postura.cosa=(J,s,w)=>{const k=o.gira;if(k<0||s>0)return false;const u=G.sv((k-.18)/.62),a=PI*u;J.mano(s,w,(.125*cos(a))*-1*-1,.075+.085*sin(a),-.625,[-.55*cos(a)-.2,-.10,-.80],[-.30*cos(a),-.92,.1],[.9,-.9,.35],{agarre:.45,indice:.3});return true}},
 tick(o,dt,G){
  if(o.gira>=0){o.gira+=dt/1.05;const u=G.sv((o.gira-.18)/.62);o.hoja.visible=o.gira>.10&&o.gira<.95;o.hoja.rotation.z=PI*u;if(o.gira>=1){o.gira=-1;o.hoja.visible=false;o.pasa=6+9*Math.random()}}
  else if((o.pasa-=dt)<0&&o.cerca<.1){o.gira=0;G.suena(o,'papelito',{hasta:6})}}
}
// La siesta: el sombrero o el libro, encima de la cara, sube y baja con cada ronquido.
export const siesta={
 tumbado:true,silueta:'siesta',viste:'siesta',ciego:true,atiende:false,saluda:false,adelanta:-.62,mancha:[.86,1.95,-.10],bulto:[.46,1.55,.34],
 prepara(o,G){const i=o.n+(o.az(1)*6|0),lleva=o.az(7)<.42,b=o.actor.cuerpo.look.nino?.03:0;G.postura(o,'bocarriba',{brazos:o.az(2)<.6?'barriga':'lados',rodilla:o.az(3)<.4?1:0,duerme:1},0)
  o.gorro=G.cuelga(o,lleva?libroTecho(i):pajaSuelta(i),'cabeza');o.gorro.scale.setScalar(lleva?1.42:1.60);o.gira=PI/2+(lleva?.06:-.02);o.lejos=(lleva?.292:.172)+b;o.sitioY=lleva?-.03:-.062;o.gorro.rotation.set(o.gira,0,0);o.ronca=o.az(4);o.asoma=0;if(!o.q.pelado)deja(o,G)
  o.pose.postura.cosa=(J,s,w)=>{const k=o.asoma;if(s>0||k<.01)return false;J.c.cabeza(s,k,[.17,.02+.05*k,.30],[-.55,.80,-.10],[-.5,.2,-1],[1,-.5,.3],{agarre:.4});return k>.98}},
 tick(o,dt,G){
  o.ronca+=dt/3.3;if(o.ronca>=1){o.ronca-=1;if(o.asoma<.1)G.suena(o,'ronquido',{hasta:7,tono:.9+.25*o.az(5)})}
  const u=o.ronca,k=u<.45?G.sv(u/.45):1-G.sv((u-.45)/.40);if(o.despierta>0)o.despierta-=dt;const a=o.asoma=G.hacia(o.asoma,o.despierta>0?1:0,7,dt)
  o.gorro.position.set(.010*sin(o.t*.7),o.sitioY+.150*a,o.lejos+.014*k+.035*a);o.gorro.rotation.x=o.gira-.07*k-.62*a},
 replica(o){o.despierta=2.4;return Math.random()<.5?'Mmm… hola.':'¿Eh? ¿Ya es la cena?'}
}
