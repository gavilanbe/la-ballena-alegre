// La gimnasia de las doce, en el agua. En el bordillo, quien la da, con su radiocasete; dentro, cada cual con su
// churro y a su aire: hay quien llega tarde, quien se pasa de entusiasmo y quien siempre va al revés.
import {churro,radiocasete} from '../ajuar.js'
import {idioma} from '../holas.js'
import {crearCompas} from '../../baile.js'
import {GIMNASIA} from '../../sonidos.js'
import {lim,sv,mez} from './util.js'
import {gotea} from './mar.js'
const {sin,cos,PI,max,min,abs,hypot,random,exp,floor}=Math
const DICHO={
 arriba:{ca:'Amunt els xurros!',es:'¡Arriba esos churros!',nl:'Noodles omhoog!',de:'Nudeln hoch!',fr:'Les frites en l’air !',en:'Noodles up!',it:'Su i tubi!',eu:'Gora txurroak!',da:'Op med pølserne!'},
 abajo:{ca:'I enfonsem!',es:'¡Y hundimos!',nl:'En duwen!',de:'Und runter!',fr:'Et on pousse !',en:'And push!',it:'E giù!',eu:'Eta behera!',da:'Og ned!'},
 bici:{ca:'Pedalem, pedalem!',es:'¡Pedaleamos!',nl:'En fietsen!',de:'Und Rad fahren!',fr:'On pédale !',en:'Pedal, pedal!',it:'Si pedala!',eu:'Pedalei eragin!',da:'Og cykle!'},
 vuelta:{ca:'I una volteta!',es:'¡Y una vueltecita!',nl:'En een rondje!',de:'Und eine Drehung!',fr:'Et un petit tour !',en:'And turn around!',it:'E una giravolta!',eu:'Eta buelta bat!',da:'Og en lille drejning!'}}
const PASOS=['arriba','abajo','bici','vuelta']
// El compás lo lleva quien da la clase; los pasos cambian cada ocho golpes. `fase`: lo que se retrasa cada cual.
const paso=(b,i)=>{const c=((b%32)+32)%32,k=floor(c/8),q=c-k*8;let w=0;if(k===i)w=sv(q/.9);else if((k+3)%4===i)w=1-sv(q/.9);return w}
const enPaso=b=>{const c=((b%32)+32)%32;return c-8*floor(c/8)}
// Lo que hace el cuerpo en cada paso. `seco`: en el bordillo, sin churro y con los pies en el suelo.
function baila(c,t,o,b,J,{seco=0,w0=0}){
 const s=o.s,A=PASOS.map((_,i)=>paso(b,i)),[lados,hunde,bici,gira]=A,q=enPaso(b),al=o.actor.altura,G=s.gana,bote=abs(sin(PI*b)),l=sin(PI*b/2)*s.signo,W=w0
 c.contenta+=.8+.3*G;c.ceja+=.4*lados+.3*gira;c.risa=max(c.risa||0,s.rie)
 // Un pequeño bote con cada golpe, dentro y fuera.
 c.salto+=(seco?.040:.024)*G*bote*(1-.5*hunde);if(seco){c.talones+=.5*bote;c.baja+=.05*(1-bote)}
 // Arriba y de lado a lado.
 c.tz+=.27*l*lados*G;c.lado+=(seco?.035:.02)*l*lados;c.cadera-=.10*l*lados;c.hz-=.10*l*lados;c.sube+=.03*lados
 // Hundirlo: el cuerpo sale cuando el churro baja.
 const e=.5-.5*cos(PI*2*min(1,(q%1)*1.0)),baja=hunde*G*sv(e*1.2);c.tx+=.16*hunde+.16*baja;c.salto+=(seco?0:.045)*baja;if(seco)c.baja+=.09*baja;c.aprieta+=.5*baja;c.hincha+=.4*hunde*(1-e)
 // En bici, echando el cuerpo atrás.
 c.tx-=.13*bici;c.hx+=.08*bici;c.tararea+=.6*bici
 const M=J.nada
 for(const k of [-1,1]){
  if(seco){// Las manos de quien enseña dicen lo que hay que hacer.
   const ped=PI*b+(k>0?PI:0)
   if(lados>.01)c.libre(k,lados,[.22+.42*l*k,.88,.10],[.25*k*l+.10,.96,.05],[-.2,0,1],[1,.1,-.3],{agarre:.10})
   if(hunde>.01)c.libre(k,hunde,[.16,mez(.20,-.52,sv(e*1.2)),mez(.55,.62,e)],[0,-.12,1],[0,-1,.1],[1,-.5,-.4],{agarre:.06})
   if(bici>.01)c.libre(k,bici,[.05,-.02+.26*sin(ped),.52+.22*cos(ped)],[-.55,.25+.4*cos(ped),.6],[-.2,-1,0],[1,-.5,-.4],{agarre:.7})
   if(gira>.01)c.libre(k,gira,[.62,.66+.10*sin(PI*b),.05],[.62,.75,.10],[0,.1,1],[.8,-.2,-.5],{agarre:.04,abre:.6})
   if(bici>.01)c.pie(k,bici*.96,{x:.01,y:.055+.10*max(0,sin(ped)),z:.02+.05*cos(ped),punta:.3*max(0,sin(ped)),gira:.1})
   if(lados>.01)c.pie(k,lados,{x:.075+.02*l*k,y:.05*max(0,-l*k),z:0,punta:0,gira:.25})
  }else{// Dentro: las piernas cuelgan y pedalean; las manos, en el churro.
   const ped=2*PI*b*.5+(k>0?PI:0),f=t*2.6+k*1.5+o.n;c.pie(k,1,{x:.03+.09*lados*abs(l),y:.05+.05*k*sin(f)*(1-bici)+bici*(.13+.13*sin(ped)),z:.06*k*sin(f)*(1-bici)+bici*(.13+.13*cos(ped)),punta:.75-.5*bici,gira:.12})
   const h=o.manos_;if(h)c.enRaiz(k,1,[h.x+k*h.a*h.cz,h.y+k*h.a*h.sz,h.z],h.dedos,h.palma,[1,mez(-.5,.1,lados),-.4],{agarre:.80,estira:.14})}}
}
// Lo común: el reloj de cada cual, el gusto que le pone y la vuelta entera del cuarto paso.
function marcha(o,dt,G,b){const s=o.s,c=((b%32)+32)%32,q=c-24;s.rie=G.hacia(s.rie,q>4.6||c<1.5?.8:o.ficha.edad==='abuelo'&&c%8<1.2?.5:0,5,dt)
 const u=q>.4&&q<6?sv((q-.7)/4.2):0,a=u*2*PI*s.vira,d=a-(s.a||0);s.a=u>=1||u<=0?0:a;return abs(d)>PI?0:d}
export const monitora={
 lluvia:'igual',silueta:'pie',prefiere:8,lejos:0,saluda:false,fino:true,atiende:false,
 prepara(o,G){
  const M=G.M;o.pose.ocupada=[1,1];o.s={gana:1.05,signo:1,vira:1,rie:0,a:0};o.vista=[0,.22];o.radio=G.cuelga(o,radiocasete(),'mundo',.62,0,.10);o.radio.rotation.y+=.25
  o.e={C:crearCompas(M,{capas:['gimnasiaA'],tiempo:GIMNASIA.tiempo,vuelta:GIMNASIA.vuelta,vez:(i,n)=>['gimnasiaA','gimnasiaB','gimnasiaA','gimnasiaC'][n%4]}),b:0};o.e.C.empieza(.1)},
 tick(o,dt,G){
  const e=o.e,C=e.C,K=G.K,r=o.actor.root.rotation;e.b=C.b;const callada=o.d>30||K.panel||K.activo?.motor?.musica
  C.avanza(1,callada?0:.85,{x:o.p.x+.6*cos(o.q.a),z:o.p.z-.6*sin(o.q.a),y:.3,agudos:4200})
  const k=floor((((e.b%32)+32)%32)/8);if(k!==o.k){o.k=k;o.toca=1}if(o.toca&&enPaso(e.b)>.2){o.toca=0;if(o.d<13&&(k!==o.dijo||random()<.4)){o.dijo=k;G.dice(o,DICHO[PASOS[k]][idioma(o.ficha.id)],{dur:1.6})}}
  r.y=G.vuelta(r.y+marcha(o,dt,G,e.b));if(!o.s.a)r.y=G.vuelta(r.y+lim(G.vuelta(o.q.a-r.y)*5,-3,3)*dt)
  const p=exp(-7*((e.b%1+1)%1));o.radio.scale.set(1+.035*p,1-.05*p,1+.035*p);o.vista[0]=.5*sin(o.t*.7)},
 hace(c,t,dt,J,o){baila(c,t,o,o.e.b,J,{seco:1})}
}
export const aquagym={
 lluvia:'igual',silueta:'pie',mancha:null,prefiere:8,lejos:3.4,saluda:false,fino:true,atiende:false,viste:'toalla',
 prepara(o,G){
  const Q=o.q;o.pose.ocupada=[1,1];o.s={gana:Q.gana??1,signo:1,vira:1,rie:0,a:0};o.vista=[0,-.02];o.palo=G.cuelga(o,churro(o.n),'raiz');o.base=[Q.x,Q.z];o.manos_={x:0,y:.9,z:.3,a:.2,cz:1,sz:0,dedos:[0,.2,1],palma:[0,-1,0]};G.M.mar.entra(o,{puntos:[[0,0,.27]],fuerza:.42})},
 quita(o,G){G.M.mar.sale(o);o.palo.geometry.dispose()},
 tick(o,dt,G){
  const M=G.M,mar=M.mar,q=o.p,s=o.s,j=G.mates(o).find(p=>p.q.jefe),al=o.actor.altura;if(!j)return
  const b=o.b=j.e.b-(o.q.fase||0),c=((b%32)+32)%32,Q=enPaso(b),A=PASOS.map((_,i)=>paso(b,i)),r=o.actor.root.rotation,w=mar.altura(q.x,q.z)
  // Quien va al revés tarda medio paso en darse cuenta, y mira de reojo a los demás.
  if(o.q.reves){const mal=c<4.2;s.signo=G.hacia(s.signo,mal?-1:1,7,dt);s.vira=-1;o.vista[0]=G.hacia(o.vista[0],c>2.4&&c<5?.8*(o.q.reves):0,6,dt)}else o.vista[0]=.12*sin(o.t*.8+o.n)
  q.x=o.base[0]+.05*sin(o.t*.6+o.n);q.z=o.base[1]+.05*cos(o.t*.5+o.n);q.y=w-al*(.655-.02*A[1])+.016*sin(o.t*2.1+o.n*2)
  r.y=G.vuelta(r.y+marcha(o,dt,G,b));if(!s.a)r.y=G.vuelta(r.y+lim(G.vuelta(o.q.a-r.y)*5,-3,3)*dt)
  // Dónde está el churro, y con él las manos.
  const W=w-q.y,l=sin(PI*b/2)*s.signo,g=s.gana,e=.5-.5*cos(PI*2*min(1,(Q%1))),h=o.manos_,baja=sv(e*1.2)
  const P=[[.15*l*g,al*1.03+.02*abs(sin(PI*b)),.045,-.30*l*g,-.45,0],[0,W+mez(.12,-.13,baja),.315,0,mez(.10,.75,baja),0],[0,W+.015,.265,.05*sin(PI*b),.25,1],[0,al*(1.01+.025*sin(PI*b)),.055,.10*sin(PI*b),-.5,0]]
  let x=0,y=0,z=0,rz=0,k=0,f=0;for(let i=0;i<4;i++){const v=A[i],p=P[i];x+=v*p[0];y+=v*p[1];z+=v*p[2];rz+=v*p[3];k+=v*p[4];f+=v*p[5]}
  const alto=A[0]+A[3];h.x=x;h.y=y;h.z=z;h.a=.205;h.cz=cos(rz);h.sz=sin(rz);h.dedos=[0,mez(.25,.85,alto),mez(.95,.45,alto)];h.palma=[0,mez(-1,.35,alto),mez(.1,-1,alto)]
  // Los dedos lo rodean: el eje del churro queda un poco por delante de la palma.
  o.palo.pon(x,y+mez(-.030,.055,alto),z+mez(.055,.030,alto),k,f,rz)
  // Al hundirlo salpica; en la vuelta, al acabar, agua para todos.
  const n=floor(Q);if(n!==o.golpe){o.golpe=n;if(A[1]>.6)o.moja=.36}if(o.moja>0&&(o.moja-=dt)<=0&&o.dc<34){const ry=r.y,fx=q.x+sin(ry)*.32,fz=q.z+cos(ry)*.32;mar.onda(fx,fz,.18,.9,.8,.7);mar.gotas(fx,fz,.26*g,5);if(random()<.5)G.suena(o,'charco',{hasta:12,tono:1.15+.3*random(),fuerza:.35})}
  const fin=c>29.4&&c<30;if(fin&&!o.fin&&o.dc<34){const ry=r.y;mar.gotas(q.x+sin(ry)*.3,q.z+cos(ry)*.3,.55,9,ry,.8);mar.onda(q.x,q.z,.2,1.1,.9,.8);G.suena(o,'charco',{hasta:15,tono:.95+.3*random(),fuerza:.6})}o.fin=fin},
 hace(c,t,dt,J,o){if(o.b===undefined)return;baila(c,t,o,o.b,J,{})}
}
