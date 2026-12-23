// Sentarse en la arena, cavar y enterrar a alguien.
import {cubo,palita,flan,monton,tumulo,chanclas} from '../ajuar.js'
import {di} from '../chubasco.js'
const {sin,cos,PI,max,min,abs}=Math
const ARENA={n:10,color:['#d9b274','#c99f60','#e6c68d'],vel:.75,sube:.8,cae:4.2,roza:1.2,dur:.5,tam:.016,crece:1,suave:0,alfa:1}
const POSES=['abraza','atras','indio']
export const mira={
 silueta:'arena', adelanta:0,ojos:.62,mancha:[.95,1.05,.12],bulto:[.5,.62,.6,0,.12],
 prepara(o,G){const como=o.q.op?.como||POSES[o.az(1)*3|0];o.op={como,rodilla:o.az(2)<.5?1:-1,cruza:o.az(3)<.5};G.postura(o,'arena',o.op,0);o.turno=10+14*o.az(4);o.vista=[0,0];if(!o.q.pelado)G.cuelga(o,chanclas(o.n),'mundo',(o.az(5)<.5?-1:1)*.52,.004,.1).rotation.y+=o.az(6)},
 tick(o,dt,G){o.vista[0]=.5*sin(o.t*.21+o.n)+.25*sin(o.t*.077);if((o.turno-=dt)<0&&o.cerca<.05){o.turno=14+16*Math.random();o.op={como:o.q.op?.como||POSES[Math.random()*3|0],rodilla:Math.random()<.5?1:-1,cruza:Math.random()<.5};G.postura(o,'arena',o.op,1.3)}}
}
// Hacer flanes: llenar el cubo a paladas, volcarlo, darle unos golpecitos, levantarlo… y aplastarlo.
const PASOS=[['llena',7.2],['vuelca',1.5],['golpea',1.5],['alza',1.2],['mira',1.8],['aplasta',1.3]]
export const cava={
 silueta:'rodillas', adelanta:0,ojos:.50,mancha:[.80,.85,.05],bulto:[.5,.7,.6,0,.2],
 prepara(o,G){const i=o.n+(o.az(1)*6|0);G.postura(o,'rodillas',{baja:.55},0);o.cubo=G.cuelga(o,cubo(i),'raiz',.20,0,.42);o.pala=G.cuelga(o,palita(i+1),'raiz',0,0,.4);o.flan=G.cuelga(o,flan(),'raiz',.20,-.004,.42);o.flan.visible=false;G.cuelga(o,monton(),'raiz',-.30,-.02,.46);o.paso=0;o.tp=7*o.az(2);o.golpes=0
  const e=o.e=1/o.actor.altura*1.02;o.mano=[[0,0,0],[0,0,0]]
  o.pose.postura.cosa=(J,s,w)=>{const m=o.mano[s<0?0:1],k=1/J.tall;J.mano(s,w,m[0]*s*k,m[1]*k,m[2]*k,s<0&&o.paso===0?[-.05,-.72,.55]:[-.10*1,-.55,.80],s<0&&o.paso===0?[-.9,-.2,.2]:[-.72,-.5,-.1],[1,-.2,-.5],{agarre:.65});return true}},
 tick(o,dt,G){
  const P=PASOS[o.paso],p=o.pose.postura,D=o.mano[0],I=o.mano[1],c=o.cubo,f=o.flan,lento=o.cerca>.3&&o.paso===4?.25:1;o.tp+=dt*lento;let u=min(1,o.tp/P[1]);const B=[.20,.42]
  // Por defecto, las manos sobre las rodillas y la pala clavada.
  let baja=.55,gira=0,agacha=.10;const clava=()=>{o.pala.position.set(-.16,-.015,.40);o.pala.rotation.set(.18,.3,.12)}
  if(P[0]==='llena'){ // cuatro paladas del montón al cubo
   const n=4,q=u*n%1,a=G.sv(q/.34)*(1-G.sv((q-.52)/.30)),h=q<.34?0:sin(PI*G.lim((q-.30)/.42)),x=G.M.mez(-.24,.17,a*0+(q>.34&&q<.86?G.sv((q-.34)/.24)*(1-G.sv((q-.72)/.14)):0)),z=.44
   D[0]=x-.03;D[1]=.215+.15*h-.05*(q<.34?G.sv(q/.20)*(1-G.sv((q-.24)/.10)):0);D[2]=z-.05;o.pala.position.set(x,D[1]-.215,z);const vierte=G.sv((q-.52)/.12)*(1-G.sv((q-.74)/.10));o.pala.rotation.set(.35-.9*h*(1-vierte),0,-1.5*vierte)
   if(vierte>.5&&o.ult!==(u*n|0)){o.ult=u*n|0;G.suena(o,'arenita',{hasta:9});if(o.d<16)G.M.motas({x:o.p.x+ox(o,...B),y:o.p.y+.20,z:o.p.z+oz(o,...B)},{...ARENA,n:4,sube:.1,vel:.12})}
   I[0]=B[0]+.055;I[1]=.12;I[2]=B[1]-.06;c.position.set(B[0],0,B[1]);c.rotation.set(0,0,0);f.visible=false;gira=.14*sin(u*n*2*PI)}
  else if(P[0]==='vuelca'){const k=G.sv(u/.75),h=sin(PI*k);c.position.set(B[0],.02+.16*h+.128*k,B[1]);c.rotation.set(0,0,PI*k);for(const [m,s] of [[D,-1],[I,1]]){m[0]=B[0]+s*.080;m[1]=.075+.15*h;m[2]=B[1]-.03}clava();if(u>.74&&o.ult!=='v'){o.ult='v';G.suena(o,'pasoSuelo',{hasta:9,tono:.8})}}
  else if(P[0]==='golpea'){c.position.set(B[0],.128,B[1]);c.rotation.set(0,0,PI);const q=u*4%1,h=sin(PI*q);I[0]=B[0]+.085;I[1]=.07;I[2]=B[1]-.02;D[0]=B[0]-.01;D[1]=.165+.07*h;D[2]=B[1]-.03;clava();if((u*4|0)!==o.golpes){o.golpes=u*4|0;G.suena(o,'cuenta',{hasta:9,tono:.55,fuerza:.6})}}
  else if(P[0]==='alza'){f.visible=true;f.scale.setScalar(1);const k=G.sv(u/.8);c.position.set(B[0]+.02*sin(u*40)*(1-k),.128+.20*k,B[1]);c.rotation.set(.0,0,PI);for(const [m,s] of [[D,-1],[I,1]]){m[0]=B[0]+s*.080;m[1]=.075+.20*k;m[2]=B[1]-.03}clava()}
  else if(P[0]==='mira'){f.visible=true;const k=G.sv(u/.3);c.position.set(B[0]+.24*k,.0+.328*(1-k)+.0,B[1]-.02);c.rotation.set(0,0,PI*(1-k));D[0]=-.10;D[1]=.24;D[2]=.20;I[0]=G.M.mez(B[0]+.08,.10,k);I[1]=.24;I[2]=.22;baja=.15;agacha=.22;clava();p.alegre=1}
  else{ // zas, con las dos manos
   const k=G.sv(u/.30),z=G.sv((u-.34)/.12);for(const [m,s] of [[D,-1],[I,1]]){m[0]=B[0]+s*.045;m[1]=G.M.mez(.24+.26*k,.05,z);m[2]=B[1]-.04}baja=.2+.55*z-.15*k;c.position.set(B[0]+.24,0,B[1]-.02);c.rotation.set(0,0,0);clava();f.visible=u<.96;f.scale.set(1+.55*z,max(.12,1-.86*z),1+.55*z)
   if(z>.5&&o.ult!=='z'){o.ult='z';G.suena(o,'bolaArena',{hasta:12,tono:1.3});if(o.d<16)G.M.motas({x:o.p.x+ox(o,...B),y:o.p.y+.05,z:o.p.z+oz(o,...B)},{...ARENA,n:14})}}
  p.baja=G.hacia(p.baja??.5,baja*(1-.45*o.cerca),6,dt);p.gira=G.hacia(p.gira||0,gira,6,dt);p.agacha=G.hacia(p.agacha||0,agacha,5,dt)
  if(u>=1){o.tp=0;o.paso=(o.paso+1)%PASOS.length;o.ult=null;o.golpes=-1}}
}
const ox=(o,x,z)=>{const g=o.actor.root.rotation.y;return x*cos(g)+z*sin(g)},oz=(o,x,z)=>{const g=o.actor.root.rotation.y;return -x*sin(g)+z*cos(g)}
// Quien está debajo de la arena, con la cabeza y los pies fuera, y quien lo tapa a palmadas.
export const enterrado={
 tumbado:true,silueta:'siesta',viste:'siesta',adelanta:-.62,ojos:.20,saluda:false,mancha:[1.2,2.0,0],bulto:[.75,1.55,.45],
 prepara(o,G){G.postura(o,'bocarriba',{brazos:'lados',alza:-.22},0);const m=o.monte=G.cuelga(o,tumulo(),'raiz',0,-.012,0),e=o.actor.altura/.98;m.scale.set(1,1,max(.85,min(1.15,e)));o.turno=5},
 // Rompe a llover, todos corren… y él sigue ahí.
 lluvia(o,G){G.M.luego(2.2+Math.random(),()=>{if(!o.fuera)di(o,G,'yo',2.4)})},
 // No se puede incorporar: solo mueve la cabeza y los pies.
 tick(o,dt,G){const p=o.pose.postura;p.mira=0;p.alza=-.22;p.ritmo=o.cerca>.3?1.6:.4;o.monte.scale.y=1+.022*sin(o.t*1.7)+.05*o.cerca*max(0,sin(o.t*7))},
 alLlegar(o,G){if((G.t||0)-(o.voz??-99)>18&&Math.random()<.7){o.voz=G.t;G.dice(o,['¡No me puedo rascar la nariz!','Yo solo quería dormir la siesta.','¿Me ves los pies?'][o.saludos++%3],{dur:2.3})}},
 replica(o){return ['Hola… te daría la mano.','¡Aquí abajo!'][o.saludos%2]}
}
export const entierra={
 silueta:'rodillas', adelanta:0,ojos:.50,mancha:[.8,.85,.05],
 prepara(o,G){G.postura(o,'rodillas',{baja:.6},0);o.pose.postura.cosa=(J,s,w)=>{const q=(o.t*1.35+(s>0?.5:0))%1,h=max(0,sin(2*PI*q));J.mano(s,w,.12+.05*sin(o.t*.6+s),.36+.17*h,.40,[-.15,-.35,.9],[0,-1,-.1],[1,-.3,-.5],{agarre:.05,abre:.3});return true}},
 tick(o,dt,G){const p=o.pose.postura;p.baja=.5+.12*sin(o.t*1.35*2*PI*2)*(1-o.cerca);p.gira=.10*sin(o.t*1.35*2*PI);if((o.golpe=(o.golpe||0)-dt)<0){o.golpe=.37;G.suena(o,'pasoSuelo',{hasta:8,tono:1.2,fuerza:.5})}}
}
