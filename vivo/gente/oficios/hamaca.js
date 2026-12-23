// En la hamaca: leyendo, durmiendo o con una pierna fuera, dándose impulso de vez en cuando.
import {libro,hoja,pajaSuelta} from '../ajuar.js'
import {idioma} from '../holas.js'
const {sin,cos,PI,max,min,random}=Math
const MAS={ca:'Més fort!',es:'¡Más fuerte!',nl:'Hoger!',de:'Höher!',fr:'Plus haut !',en:'Higher!',it:'Più in alto!',eu:'Gorago!',da:'Højere!'},BASTA={ca:'Que caic!',es:'¡Que me caigo!',nl:'Ik val!',de:'Ich falle raus!',fr:'Je vais tomber !',en:"I'll fall out!",it:'Così cado!',eu:'Erori egingo naiz!',da:'Jeg falder ud!'}
export const hamaca={
 tumbado:true,silueta:'hamaca',adelanta:-.30,ojos:.86,mancha:[.95,2.0,0],bulto:null,lejos:4.8,
 prepara(o,G){
  const h=o.ham=o.q.hamaca,i=o.n+(o.az(1)*6|0),que=o.q.que;h.o=o;h.peso=1;o.k=o.actor.root.scale.y||1;h.baja=.42;o.dado=3+4*o.az(2);o.pide=0
  const p=G.postura(o,'hamaca',{que,cuelga:que==='mece'?(o.az(3)<.5?-1:1):que==='lee'&&o.az(3)<.4?1:0,cruza:o.az(4)<.6,y:.4},0)
  if(que==='lee'){o.libro=G.cuelga(o,libro(i),'pecho',0,.335,.330);o.libro.rotation.x=-1.02;o.hoja=G.cuelga(o,hoja(),'pecho',0,.352,.322);o.hoja.rotation.x=-1.02;o.hoja.visible=false;o.gira=-1;o.pasa=5+6*o.az(5);o.vista=[0,.1]}
  if(que==='duerme'&&o.az(6)<.55){o.gorro=G.cuelga(o,pajaSuelta(i),'cabeza');o.gorro.scale.setScalar(1.60);o.gorro.rotation.x=PI/2-.02;o.ronca=o.az(7)}
  o.pose.postura=p;h.pata=p.cuelga||0},
 // El cuerpo va con la tela: cuelga del mismo eje.
 mueve(o,dt,G){const h=o.ham,r=o.actor.root,t=h.tejida;if(!t)return;const e=t.eje(),f=h.fi;r.rotation.set(0,h.g,f);r.position.set(h.x+cos(h.g)*e*sin(f),h.y+e*(1-cos(f)),h.z-sin(h.g)*e*sin(f));const p=o.pose.postura;if(p){p.y=(t.tela(.18)-.045*h.peso)/o.k;p.empuja=o.emp||0}},
 tick(o,dt,G){
  const h=o.ham,que=o.q.que,p=o.pose.postura
  // Un empujón con el pie cuando la hamaca se para.
  o.emp=max(0,(o.emp||0)-dt*2.4);if(que==='mece'&&(o.dado-=dt)<0&&Math.abs(h.fi)<.09){o.dado=4+5*random();o.emp=1;h.vf+=(p.cuelga<0?1:-1)*.40}
  if(o.libro){if(o.gira>=0){o.gira+=dt/1.05;const u=G.sv((o.gira-.18)/.62);o.hoja.visible=o.gira>.10&&o.gira<.95;o.hoja.rotation.z=PI*u;if(o.gira>=1){o.gira=-1;o.hoja.visible=false;o.pasa=7+9*random()}}else if((o.pasa-=dt)<0&&o.cerca<.1){o.gira=0;G.suena(o,'papelito',{hasta:6})}}
  if(o.gorro){o.ronca+=dt/3.4;if(o.ronca>=1){o.ronca-=1;if(!(o.despierta>0))G.suena(o,'ronquido',{hasta:7,tono:.9+.25*o.az(5)})}if(o.despierta>0)o.despierta-=dt;const a=o.asoma=G.hacia(o.asoma||0,o.despierta>0?1:0,7,dt),k=o.ronca<.45?G.sv(o.ronca/.45):1-G.sv((o.ronca-.45)/.40);o.gorro.position.set(0,-.062+.15*a,.172+.014*k+.035*a);o.gorro.rotation.x=PI/2-.02-.07*k-.62*a}},
 // Lo que dice cuando le meces: pide más hasta que ya son demasiados.
 mecida(o,n,h,G){const l=idioma(o.ficha.id);o.despierta=3;o.fija=1;o.harta=0;if(n===2||n===3)G.dice(o,MAS[l],{dur:1.3});else if(n>=5&&n%2){G.dice(o,BASTA[l],{dur:1.5});h.vp+=2}},
 replica(o){o.despierta=2.6;return null},
 quita(o){if(o.ham?.o===o){o.ham.o=null;o.ham.pata=0}o.actor.root.rotation.z=0}
}
