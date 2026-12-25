// El edificio del bar de la plaza: lo de fuera, lo de dentro y sus cristales. Sustituye al bloque que lo tenía
// cerrado. Lo que se mueve (persianas, taburetes, ventiladores, gente) vive en vivo/barplaza.
import * as T from 'three'
import {obra,materia,luces,LISO,LADRILLO,PINO,MARMOL,ACERO,GRES,PLACA,TUBO,BOTELLA,TEJA,RASILLA,AZULEJO,CALIDA,CELOSIA,LONA,CANA,REJILLA,LETRERO,CRISTAL,VELADOR,BOMBILLA,ROTULO} from './barplaza-obra.js'
import {BP,enBar,desdeBar,vanos,ALTO,pilares,barra,mesas,toldo,paredes,SUELO,ACERA,BATE,PAJAS,GRIFO,PILA,corridas,FLOTADOR,CUBO} from './barplaza-planta.js'
import {carteles} from './barplaza-carteles.js'
const {PI,sin,cos,hypot,atan2,abs,floor,min,max}=Math,H=PI/2
const cal='#efe8d8',crema='#e4d9bf',ladrillo='#9a5a3e',teja='#c4704a',pino='#dc9f56',acero='#c9ced0',hierro='#24282a',blanco='#f4f3ee',rojo='#c62f27',negro='#1c1e1f'
let semilla=57
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296),entre=(a,b)=>a+(b-a)*azar(),de=l=>l[floor(azar()*l.length)]

// ── Piezas que se repiten, nunca iguales ──
const PERFILES={
 vino:[[.036,0],[.037,.16],[.034,.19],[.014,.225],[.0135,.285],[.0155,.287],[.0155,.30],[0,.301]],
 licor:[[.041,0],[.043,.13],[.038,.165],[.016,.185],[.0145,.225],[.019,.227],[.019,.255],[0,.256]],
 alta:[[.032,0],[.033,.20],[.020,.245],[.0125,.265],[.0125,.315],[.0145,.317],[.0145,.332],[0,.333]],
 frasca:[[.030,0],[.049,.045],[.050,.085],[.022,.14],[.0145,.175],[.0175,.178],[.0175,.205],[0,.206]],
 cuello:[[.038,0],[.039,.115],[.030,.15],[.0155,.20],[.0155,.255],[.0185,.257],[.0185,.275],[0,.276]]
}
const VIDRIOS=['#2f7a3a','#8a4414','#7fae9c','#2a5c9e','#b8481c','#d9a32e','#2f8a5e','#9a1f2e','#a99a56','#6b3512','#3c7f34','#7a3d14']
function botella(o,x,y,z,k=1){
 const n=de(Object.keys(PERFILES)),c=de(VIDRIOS),P=PERFILES[n];o.de(BOTELLA).torno(c,x,y,z,P,8,k)
 const a=P[1][0],h=P[1][1];o.de(LISO).cil(de(['#f3ead0','#fffdf4','#d9b45a','#c8352b','#1f3f6c','#efe2b4']),x,y+h*.30*k,z,(a+.0012)*k,(a+.0012)*k,h*.46*k,8,false)
 o.cil(de(['#d5ae45','#1c1c1c','#b3261f','#e8e2d0']),x,y+P[5][1]*k*.985,z,P[5][0]*1.12*k,P[5][0]*1.12*k,.016*k,7)
}
// Un vaso son dos cosas: lo que lleva dentro, que va con lo macizo, y el vidrio, que se apunta y se dibuja encima de todo.
export const VASO=[[0,0],[.0252,0],[.0270,.0045],[.0336,.0985],[.0330,.1006],[.0317,.0998],[.0258,.0135],[.0245,.0108],[0,.0108]],vidrios=[],AZUCAR=[[-3.27,-1.44],[-3.36,2.28]]
const BEBIDAS={horchata:['#eadcbb','#fbf4e2'],cafe:['#43210f','#7a4c2c'],naranjada:['#ee7f14','#ffa63c'],limon:['#dfe6c0','#f0f3d8'],poso:['#e6ecea','#eef4f3']}
export function vaso(o,x,y,z,que='',h=.06,hielos=0,g=0){
 vidrios.push([o.marco.multiply(new T.Matrix4().makeTranslation(x,y,z)),que?22:14]);if(!que)return
 const [c,t]=BEBIDAS[que],r=.0252+.0059*(h-.0135)/.0863;o.de(LISO).torno(c,x,y,z,[[0,.0115],[.0245,.0115],[r,h]],18).torno(t,x,y,z,[[r,h],[r*.86,h-.0008],[0,h-.0008]],18)
 for(let i=0;i<hielos;i++){const a=g+i*2.3;o.caja('#eef8fa',x+.0115*cos(a),y+h+.002+.006*(i%2),z+.0115*sin(a),.019,.018,.019,.004,a,.35,.25)}
 if(que==='limon'||que==='naranjada'){const a=g-1.1,q=que==='limon'?['#f2d21c','#f9efa0']:['#f08a1c','#ffc874'];o.en(x+.0305*cos(a),y+.0985,z+.0305*sin(a),-a,()=>{o.de(LISO).poner(new T.CylinderGeometry(.021,.021,.0045,16),q[0],0,0,0,1,1,1,0,H).poner(new T.CylinderGeometry(.0182,.0182,.0050,16),q[1],0,0,0,1,1,1,0,H)})}
 if(que==='naranjada')for(let i=0;i<7;i++){const f=i/7,e=(i+1)/7,p=k=>[x+(-.014+.048*k)*cos(g),y+.014+.148*k,z+(-.014+.048*k)*sin(g)];o.tubo(i%2?'#fbfaf4':'#d5322a',p(f),p(e),.0032,7)}}
function taza(o,x,y,z,g=0){o.de(LISO).torno('#f7f6f0',x,y,z,[[0,.004],[.058,.006],[.072,.016],[.070,.018],[.03,.009]],12);o.torno('#f7f6f0',x,y+.01,z,[[.020,0],[.034,.028],[.038,.055],[.0355,.055],[.030,.028],[0,.026]],12);o.cil('#4a2614',x,y+.052,z,.0355,.0355,.003,12);o.aro('#f7f6f0',x+.045*cos(g),y+.038,z+.045*sin(g),.014,.004,9,4,0)}
function cenicero(o,x,y,z,c='#a5342a'){o.de(LISO).torno(c,x,y,z,[[0,.006],[.044,.006],[.052,.026],[.060,.026],[.054,0],[0,0]],3)}
export function servilletero(o,x,y,z,g,r){o.en(x,y,z,g,()=>{o.de(ACERO).caja(acero,0,.052,0,.13,.104,.10,.014);o.de(LISO).caja('#fbfbf6',0,.060,.0502,.098,.074,.006);o.lamina(0,.060,.0542,.092,.066,0,r.gracias);o.de(ACERO).caja(acero,0,.112,0,.142,.012,.112,.005)})}
// Silla de dentro: hierro negro y respaldo de mimbre, como en la vista de 2006.
function silla(o,u,v,g,corrida=0){o.en(u,SUELO,v,g,()=>{
 o.de(LISO);for(const s of [-1,1]){o.curva(hierro,.0115,[[s*.19,0,.20],[s*.185,.24,.185],[s*.18,.45,.18]],5,5);o.curva(hierro,.0115,[[s*.20,0,-.23],[s*.185,.45,-.19],[s*.18,.70,-.215],[s*.165,.90,-.25]],8,5);o.tubo(hierro,[s*.188,.20,.19],[s*.193,.20,-.21],.007,5)}
 o.tubo(hierro,[-.165,.90,-.25],[.165,.90,-.25],.0115,6);o.tubo(hierro,[-.18,.58,-.20],[.18,.58,-.20],.008,5);o.de(REJILLA).caja('#c79a58',0,.745,-.226,.325,.27,.016,.004,0,-.13);o.de(REJILLA).caja('#c0904e',0,.462,-.005,.395,.032,.395,.012)
 },0,0)}
const letras=()=>{ // B A R en chapa: silueta que se lee desde la otra punta de la plaza
 const S=T.Shape,B=new S();B.moveTo(0,0);B.lineTo(.36,0);B.bezierCurveTo(.66,0,.66,.42,.44,.45);B.bezierCurveTo(.60,.50,.60,.84,.34,.84);B.lineTo(0,.84);B.lineTo(0,0)
 for(const [a,b] of [[.13,.34],[.52,.72]]){const h=new T.Path();h.moveTo(.16,a);h.lineTo(.16,b);h.lineTo(.30,b);h.bezierCurveTo(.40,b,.40,a,.30,a);h.lineTo(.16,a);B.holes.push(h)}
 const A=new S();A.moveTo(0,0);A.lineTo(.25,.84);A.lineTo(.43,.84);A.lineTo(.68,0);A.lineTo(.50,0);A.lineTo(.45,.18);A.lineTo(.23,.18);A.lineTo(.18,0);A.lineTo(0,0);const h=new T.Path();h.moveTo(.27,.32);h.lineTo(.34,.60);h.lineTo(.41,.32);h.lineTo(.27,.32);A.holes.push(h)
 const Q=new S();Q.moveTo(0,0);Q.lineTo(0,.84);Q.lineTo(.36,.84);Q.bezierCurveTo(.66,.84,.66,.40,.42,.36);Q.lineTo(.64,0);Q.lineTo(.44,0);Q.lineTo(.25,.34);Q.lineTo(.17,.34);Q.lineTo(.17,0);Q.lineTo(0,0);const k=new T.Path();k.moveTo(.17,.47);k.lineTo(.17,.71);k.lineTo(.31,.71);k.bezierCurveTo(.43,.71,.43,.47,.31,.47);k.lineTo(.17,.47);Q.holes.push(k)
 // Por dónde van las bombillas: por el centro del trazo, una cada diez centímetros.
 const L=[[[[.075,.065],[.075,.42],[.075,.775]],[[.175,.78],[.30,.785],[.415,.745],[.455,.64],[.40,.515],[.29,.435],[.175,.43]],[[.40,.40],[.50,.30],[.505,.19],[.42,.085],[.29,.063],[.175,.063]]],[[[.085,.045],[.21,.41],[.325,.755]],[[.595,.045],[.47,.41],[.355,.755]],[[.265,.25],[.415,.25]]],[[[.085,.055],[.085,.42],[.085,.775]],[[.185,.78],[.32,.78],[.44,.73],[.485,.61],[.43,.47],[.32,.405],[.185,.405]],[[.40,.30],[.545,.055]]]]
 return [B,A,Q].map((s,i)=>{const g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false,curveSegments:5});g.deleteAttribute('uv');return {g,luz:L[i].flatMap(p=>{const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q,0)));return c.getSpacedPoints(Math.max(1,Math.round(c.getLength()/.100)))})}})}

function porFuera(o,r){
 // Suelo: rasilla catalana con su bordillo. El hueco de la palmera y el del tocón no se tocan.
 const losa=(u0,v0,u1,v1)=>o.de(RASILLA).caja('#c88763',(u0+u1)/2,ACERA-.06,(v0+v1)/2,u1-u0,.12,v1-v0)
 losa(-13.9,-4.5,-9.3,3.5);losa(-12.9,3.5,-9.3,7);losa(-11.2,-7,-9.3,-4.5);losa(-9.3,7,9.9,10.6)
 o.de(LISO).moldura('#cfc3aa',[[-9.3,-7.03],[-11.23,-7.03],[-11.23,-4.53],[-13.93,-4.53],[-13.93,3.53],[-12.93,3.53],[-12.93,7.05],[-9.55,7.05],[-9.55,10.63],[9.93,10.63]],[[.0,.0],[.0,ACERA+.004],[-.085,ACERA+.004],[-.085,.0]])
 // Paredes de ladrillo fino y visto.
 o.de(LADRILLO).caja(ladrillo,0,1.51,-6.86,19,3.02,.28).caja(ladrillo,3.7,1.51,6.86,11.6,3.02,.28).caja(ladrillo,9.36,1.51,0,.28,3.02,13.5).caja(ladrillo,-5.55,.62,6.86,6.9,1.24,.28)
 for(const s of [-1,1])o.caja(ladrillo,-9.25,1.36,s*6.6,.5,2.72,.8)
 for(const s of [-1,1]){o.cara(ladrillo,[-9.5,3,s*7],[0,3,s*7],[0,4.66,s*7],[-9.5,3.40,s*7]);o.cara(ladrillo,[0,3,s*7],[9.5,3,s*7],[9.5,3.40,s*7],[0,4.66,s*7])}
 o.de(LISO).caja('#b8ad97',0,.09,-7.02,19.1,.18,.06).caja(cal,-5.55,2.83,6.86,6.9,.38,.30).caja(cal,-5.55,1.265,6.86,6.95,.05,.36,.01)
 // El frente: viga blanca, pilares gastados por abajo y, junto al ladrillo, la celosía.
 o.caja(cal,-9.35,2.865,0,.32,.31,14.02);for(const v of pilares)o.caja(crema,-9.35,1.42,v,.3,2.62,.3,.018).caja('#c9bda2',-9.35,.20,v,.32,.18,.32,.012)
 for(const [v,w] of vanos)o.caja('#a99c86',-9.37,.124,v,.34,.024,w,.006).de(ACERO).caja('#8f9698',-9.30,1.42,v-w/2+.02,.06,2.6,.04).caja('#8f9698',-9.30,1.42,v+w/2-.02,.06,2.6,.04)
 o.de(CELOSIA).cara(blanco,[-9.43,.16,-6.17],[-9.43,.16,-3.62],[-9.43,2.14,-3.62],[-9.43,2.14,-6.17]);o.de(LISO)
 for(const [y,h] of [[.14,.06],[2.17,.07]])o.caja('#f6f3ea',-9.42,y,-4.9,.07,h,2.6,.008);for(const v of [-6.16,-3.63])o.caja('#f6f3ea',-9.42,1.16,v,.07,2.1,.06,.008);o.tubo('#d6d2c6',[-9.42,2.2,-4.9],[-9.42,2.72,-4.9],.018,6)
 // Alero: tablas, viguetas, tapajuntas blanco y canalón con su bajante.
 o.caja('#ded3ba',-9.95,3.03,0,1.0,.026,15.15);for(let i=0;i<25;i++)o.caja('#cbbd9f',-9.97,2.985,-7.4+i*.617,.92,.07,.05)
 o.caja('#f2ecdf',-10.44,3.13,0,.045,.27,15.24,.006);o.moldura('#dcd8cd',[[-10.47,-7.62],[-10.47,7.62]],[[0,3.27],[-.01,3.19],[-.04,3.145],[-.085,3.145],[-.115,3.19],[-.125,3.27]])
 o.curva('#dcd8cd',.036,[[-10.53,3.15,-7.40],[-10.45,2.97,-7.36],[-9.75,2.72,-7.12],[-9.62,2.5,-7.08],[-9.60,1.2,-7.08],[-9.60,.22,-7.08],[-9.72,.16,-7.12]],26,7);for(const y of [.8,2.0])o.caja('#b8b4aa',-9.58,y,-7.05,.03,.03,.10)
 // Tejado a dos aguas de teja árabe: la onda es de verdad y las juntas las pone la pintura.
 {const N=64*7,x=[[-10.6,3.305],[0,4.73],[10.45,3.32]];o.de(TEJA)
  for(const [a,b] of [[0,1],[1,2]]){const g=new T.BufferGeometry(),P=[],Q=[],I=[],m=(x[b][1]-x[a][1])/(x[b][0]-x[a][0]);for(let i=0;i<=N;i++){const v=-7.62+15.24*i/N,f=v*26.737,y=.048*cos(f),n=[-m,1,.048*26.737*sin(f)],l=hypot(...n);for(const e of [a,b]){P.push(x[e][0],x[e][1]+y,v);Q.push(n[0]/l,n[1]/l,n[2]/l)}if(i<N)I.push(2*i,2*i+2,2*i+1,2*i+1,2*i+2,2*i+3)}
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I);o.poner(g,teja)}
  o.de(LISO);for(let i=-32;i<=32;i++){const v=i*.235;if(abs(v)>7.6)continue;const y=3.305,b=[-10.602,y+.040,v];o.cara('#4a261a',[-10.602,y-.055,v-.085],[-10.602,y-.055,v+.085],[-10.602,y+.005,v+.062],[-10.602,y+.005,v-.062]);o.cara('#5a3020',[-10.602,y+.005,v-.062],[-10.602,y+.005,v+.062],b);if(i%2)o.caja(de(['#d8895f','#b85f3b','#cf7a50']),-10.60+entre(-.02,.05),y+.030,v,.10,.016,.13,.007)}
  for(let i=0;i<38;i++)o.poner(new T.CylinderGeometry(.105,.115,.43,7,1,true,-H,PI),de(['#c4704a','#b9633f','#d08055','#a8583a']),0,4.72,-7.4+i*.40,1,1,1,0,H,0)
  for(const s of [-1,1]){o.caja('#efe8d8',-5.3,4.02-.10,s*7.63,10.72,.20,.05,0,0,0,atan2(1.425,10.6));o.caja('#efe8d8',5.22,4.02-.10,s*7.63,10.56,.20,.05,0,0,0,-atan2(1.41,10.45))}}
 // Antena de los partidos y chimenea de la plancha.
 o.tubo('#9aa0a1',[1.6,4.3,3.1],[1.6,6.7,3.1],.018,6).tubo('#9aa0a1',[1.0,6.45,3.1],[2.5,6.45,3.1],.011,5);for(let i=0;i<8;i++)o.tubo('#b3b9ba',[1.05+i*.2,6.46,3.1-.36+.022*i],[1.05+i*.2,6.46,3.1+.36-.022*i],.006,4)
 for(const [a,b] of [[-1.2,1.5],[1.9,.8]])o.tubo('#8b9092',[1.6,6.0,3.1],[1.6+a,4.55,3.1+b],.003,3)
 o.de(LADRILLO).caja('#8d543c',3.4,4.75,-3.4,.62,1.1,.62).de(LISO).caja('#cfc5b0',3.4,5.32,-3.4,.74,.07,.74,.015);o.cil('#a5abab',3.4,5.36,-3.4,.13,.13,.30,10);for(let i=0;i<3;i++)o.tubo('#8f9595',[3.4+.12*cos(i*2.1),5.64,-3.4+.12*sin(i*2.1)],[3.4+.12*cos(i*2.1),5.78,-3.4+.12*sin(i*2.1)],.008,4);o.cil('#b5bbbb',3.4,5.77,-3.4,.25,.02,.12,10)
 // BAR, en chapa roja sobre el alero, y el luminoso de la naranjada en la esquina.
 letras().forEach(({g,luz},i)=>{const v=-1.34+[0,.86,1.78][i];o.de(ROTULO).poner(g,'#d8322a',-10.36,3.50,v,1,1.06,1,-H);for(const q of luz)o.de(BOMBILLA).bola('#ffedb8',-10.470,3.50+1.06*q.y,v+q.x,.020,.0235,.0235,7,5);o.de(LISO);for(const s of [.12,.44])o.tubo('#6c7072',[-10.36,3.30,v+s],[-10.33,3.62,v+s],.014,5).tubo('#6c7072',[-10.33,3.62,v+s],[-9.75,3.42,v+s],.010,5)})
 o.tubo('#6c7072',[-9.5,2.78,-6.98],[-10.62,2.78,-6.98],.018,6).tubo('#6c7072',[-9.5,2.20,-6.98],[-10.0,2.78,-6.98],.012,5);o.caja('#d9d6cb',-10.27,2.30,-6.98,.68,.92,.15,.02);for(const s of [-1,1])o.de(LETRERO).lamina(-10.27,2.30,-6.98+s*.0765,.63,.87,s>0?0:PI,r.luminoso);o.de(LISO)
 // Toldo de rayas entre celosías de hierro, con la panza que hace la lona entre alambre y alambre.
 {const {de:u1,a:u0,norte:v0,sur:v1}=toldo,A=18,B=14,P=[],Q=[],I=[],yy=(i,j)=>{const t=i/A,q=(t*3)%1;return 2.67-.22*t-.085*sin(PI*q)*(1-.0*j)-.018*sin(PI*j/B)};for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){P.push(u1+(u0-u1)*i/A,yy(i,j),v0+(v1-v0)*j/B);const d=(yy(min(A,i+.5),j)-yy(max(0,i-.5),j))/((u0-u1)/A)/(i===0||i===A?.5:1),l=hypot(d,1);Q.push(-d/l,1/l,0);if(i<A&&j<B){const k=i*(B+1)+j;I.push(k,k+1,k+B+1,k+1,k+B+2,k+B+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I);o.de(LONA).poner(g,'#fff');const n=25;for(let i=0;i<n;i++){const a=v0+(v1-v0)*i/n,b=v0+(v1-v0)*(i+1)/n,m=(a+b)/2,x=u0-.012;o.cara('#fff',[x,2.45,a],[x,2.45,b],[x-.012,2.30,b],[x-.012,2.30,a]);o.cara('#fff',[x-.012,2.30,a],[x-.012,2.30,b],[x-.016,2.245,m])}
  o.de(LISO);const c='#8d9290';for(const y of [2.475,2.76])o.tubo(c,[u0,y,v0-.05],[u0,y,v1+.05],.017,6);for(let i=0;i<=12;i++){const a=v0+(v1-v0)*i/12;o.tubo(c,[u0,2.475,a],[u0,2.76,a],.009,4);if(i<12)o.tubo(c,[u0,i%2?2.76:2.475,a],[u0,i%2?2.475:2.76,a+(v1-v0)/12],.009,4)}
  for(const v of [v0,v1])o.tubo(c,[u0,2.475,v],[u1,2.70,v],.015,6).tubo(c,[u0,2.76,v],[u1,2.72,v],.012,5);for(const t of [1/3,2/3])o.tubo('#a9aeac',[u1+(u0-u1)*t,2.675-.22*t,v0],[u1+(u0-u1)*t,2.675-.22*t,v1],.005,4)
  for(const v of [-3.75,-.38,3]){o.cil(c,u0,ACERA,v,.044,.044,2.68,10);o.caja('#7b807e',u0,ACERA+.012,v,.17,.024,.17,.006);for(const s of [-1,1])o.cil('#5d6260',u0+s*.055,ACERA+.022,v,.010,.010,.014,6)}}
 // Mesas de plástico de la terraza y del porche, cada una como la dejó alguien.
 const mesa=(u,v,g,f)=>o.en(u,ACERA,v,g,()=>{o.de(LISO).caja(blanco,0,.715,0,.80,.030,.80,.010).caja('#e9e8e1',0,.685,0,.70,.045,.70,.012);for(const a of [-1,1])for(const b of [-1,1])o.poner(new T.CylinderGeometry(.034,.024,.70,7),'#ecebe5',a*.315,.345,b*.315,1,1,1,0,b*.05,-a*.05);o.en(0,.73,0,0,()=>f())})
 mesa(...mesas.terraza[0],.06,()=>{cenicero(o,.02,0,.05);servilletero(o,-.16,0,-.06,.6,r);vaso(o,.22,0,-.20,'naranjada',.064,3,.9);vaso(o,-.24,0,.21,'horchata',.034);o.de(LISO).torno('#f2efe6',.20,0,.20,[[0,.004],[.07,.006],[.092,.018],[.089,.02],[0,.009]],14);for(let i=0;i<9;i++)o.bola(de(['#d9a75a','#c98a3c','#e8c183']),.20+entre(-.05,.05),.012,.20+entre(-.05,.05),.005,.004,.006,5,3)})
 mesa(...mesas.terraza[1],-.04,()=>{servilletero(o,.03,0,.02,-.3,r);cenicero(o,-.20,0,.12,'#23507a');taza(o,.20,0,.22,1);o.de(LISO).caja('#fbfbf6',-.20,.004,-.2,.13,.003,.12,0,.5).caja('#fbfbf6',.12,.004,-.23,.12,.003,.12,0,-.3);for(let i=0;i<16;i++)o.bola(de(['#d9a75a','#c98a3c','#e8c183']),entre(-.30,.30),.004,entre(-.32,.32),.0045,.0035,.006,5,3)})
 mesa(...mesas.terraza[2],.02,()=>{servilletero(o,.15,0,.13,.2,r);cenicero(o,-.15,0,.14,'#d8a02a');o.de(LISO).cil('#ecebe5',0,-.72,0,.021,.021,2.18,8);o.cil('#d9d7cd',0,-.70,0,.21,.16,.10,14)
  const n=8,R=1.22;for(let i=0;i<n;i++){const a=i*PI/4,b=a+PI/4,c=i%2?'#f0801e':'#fbf6e8',m=(a+b)/2,y=1.32;o.cara(c,[0,y+.36,0],[R*cos(a),y,R*sin(a)],[R*.975*cos(m),y-.015,R*.975*sin(m)]);o.cara(c,[0,y+.36,0],[R*.975*cos(m),y-.015,R*.975*sin(m)],[R*cos(b),y,R*sin(b)]);o.cara(c,[R*cos(a),y,R*sin(a)],[R*.975*cos(m),y-.015,R*.975*sin(m)],[R*.985*cos(m),y-.19,R*.985*sin(m)],[R*1.01*cos(a),y-.15,R*1.01*sin(a)]);o.cara(c,[R*.975*cos(m),y-.015,R*.975*sin(m)],[R*cos(b),y,R*sin(b)],[R*1.01*cos(b),y-.15,R*1.01*sin(b)],[R*.985*cos(m),y-.19,R*.985*sin(m)]);o.tubo('#c9c6bb',[0,y+.335,0],[R*.97*cos(a),y-.012,R*.97*sin(a)],.006,4)}o.bola('#f0801e',0,1.70,0,.03,.045,.03,8,6)})
 mesa(...mesas.porche,.3,()=>{cenicero(o,.1,0,-.05);o.caja('#d5322a',-.12,.012,.10,.16,.022,.10,.004,.3)})
 // El caballete de la acera y la palmera chata de la foto, en su maceta de barro.
 o.en(-10.3,ACERA,3.36,-H-.25,()=>{o.de(PINO);for(const s of [-1,1]){o.caja('#a86a34',s*.27,.47,.10,.036,.96,.024,.006,0,-.20);o.caja('#8f5626',s*.24,.45,-.13,.030,.92,.022,.006,0,.24)}o.caja('#a86a34',0,.90,.012,.60,.045,.030,.006).caja('#a86a34',0,.20,.158,.56,.036,.022,.006);o.de(LISO).caja('#20302a',0,.55,.088,.505,.66,.010,0,0,-.20);o.lamina(0,.551,.0945,.49,.64,0,r.pizarraPie,-.20)})
 o.en(-10.35,ACERA,-5.35,.4,()=>{o.de(LISO).torno('#b9623f',0,0,0,[[.20,0],[.225,.02],[.29,.36],[.335,.37],[.335,.43],[.295,.43],[.28,.36]],20).cil('#4a3524',0,.37,0,.285,.285,.02,16);o.torno('#7a5a3a',0,.38,0,[[.10,0],[.125,.10],[.10,.24],[.055,.30],[0,.31]],10);for(let i=0;i<26;i++){const g=i*2.399,t=i/26,e=.95-1.15*t,L=.62+.16*((i*7)%5)/5,c=['#4f7d3a','#5f8f42','#45702f','#6f9a4a'][i%4];o.en(.045*cos(g),.62,.045*sin(g),-g,()=>{let x=0,y=0,a=e+.35;const P=[[0,0]];for(let k=0;k<5;k++){x+=L/5*cos(a);y+=L/5*sin(a);a-=.30+.10*t;P.push([x,y])}for(let k=0;k<5;k++){const [x0,y0]=P[k],[x1,y1]=P[k+1],w0=.012+.085*sin(PI*min(1,k/5+.06)),w1=.012+.085*sin(PI*min(1,(k+1)/5+.02))*(k===4?.1:1);for(const s of [-1,1])o.cara(c,[x0,y0,0],[x1,y1,0],[x1+.03,y1-.018-w1*.35,s*w1],[x0+.03,y0-.018-w0*.35,s*w0])}})}})
 // Porche de atrás: cañizo, cajas de cascos, el butano y los trastos de la foto 116.
 o.de(LISO);for(const v of [7.12,10.3])o.caja('#e9e4d6',.1,2.70,v,19.6,.13,.09,.01);for(let i=0;i<17;i++)o.caja('#ddd6c4',-9.5+i*1.2,2.78,8.72,.06,.09,3.5,.006);for(const u of [-9.2,-4.6,0,4.6,9.2])o.cil('#e4dfd0',u,ACERA,10.3,.05,.05,2.55,9).caja('#cfc9b8',u,ACERA+.05,10.3,.16,.10,.16,.01)
 o.de(CANA).caja('#c9a566',.1,2.845,8.75,19.7,.028,3.6)
 o.caja('#b8934f',2.7,1.05,10.52,14.4,1.95,.03).de(LISO);for(let i=0;i<13;i++)o.cil('#a98a58',-4.5+i*1.2,ACERA,10.48,.022,.02,2.1,6);for(const y of [.55,1.75])o.tubo('#a98a58',[-4.5,y,10.49],[9.9,y,10.49],.016,5)
 const cajas=(u,v,g,L)=>L.forEach((c,i)=>o.en(u+entre(-.02,.02),ACERA+i*.262,v+entre(-.02,.02),g+entre(-.05,.05),()=>{o.de(LISO).caja(c,0,.13,0,.40,.25,.30,.012);for(const s of [-1,1])o.caja('#1a1c1d',s*.2005,.18,0,.004,.05,.11);if(i===L.length-1)for(let k=0;k<12;k++)o.cil(de(['#2f5a34','#6a3a18','#2f5a34']),-.145+k%4*.097,.17,-.10+floor(k/4)*.10,.026,.026,.09,7).cil(de(['#2f5a34','#6a3a18']),-.145+k%4*.097,.25,-.10+floor(k/4)*.10,.012,.012,.07,6)}))
 cajas(1.0,7.32,0,['#d9a21f','#c6302a','#d9a21f','#2d63a8']);cajas(1.48,7.34,.04,['#c6302a','#2d63a8','#c6302a']);cajas(-2.0,-7.25,H,['#2d63a8','#d9a21f','#c6302a'])
 const butano=(u,v)=>o.en(u,ACERA,v,entre(0,3),()=>{o.de(LISO).torno('#e8731e',0,0,0,[[.12,0],[.15,.02],[.155,.06],[.155,.44],[.13,.52],[.05,.56],[.045,.60],[0,.60]],14);o.torno('#d1641a',0,.55,0,[[.085,0],[.09,.09],[.086,.09]],12);o.cil('#d9b34a',0,.60,0,.022,.018,.05,7)})
 butano(2.15,7.35);butano(2.52,7.38);butano(4.4,-7.28);butano(4.76,-7.26)
 o.de(LISO).caja('#8fc3e0',-1.62,ACERA+.13,7.45,.46,.26,.34,.03).torno('#1f2122',-1.0,ACERA,7.4,[[.11,0],[.145,.26],[.155,.26],[.155,.275],[.138,.275],[.105,.01],[0,.01]],14).tubo('#c79a5a',[-.62,ACERA,7.34],[-.50,1.62,7.06],.011,6);o.caja('#d2b064',-.63,ACERA+.09,7.35,.26,.18,.05,.01,.1,.1)
 o.caja('#5c6a66',3.6,1.10,7.02,.92,2.06,.05,.008).caja('#e6e0d0',3.6,1.12,7.005,1.04,2.18,.05);o.cil('#c9ced0',3.95,1.05,7.05,.02,.02,.03,8)
 // La trasera, hacia los lavabos: ventanucos con reja, la puerta de la cocina y el aire acondicionado goteando.
 for(const u of [-6.2,-3.9,1.4]){o.caja('#e9e4d6',u,2.22,-7.01,1.06,.58,.06,.008).caja('#2c3a40',u,2.22,-7.035,.94,.46,.03);for(let i=0;i<7;i++)o.tubo('#3b4042',[u-.42+i*.14,1.98,-7.075],[u-.42+i*.14,2.46,-7.075],.008,4)}
 o.caja('#e6e0d0',6.4,1.12,-7.0,1.04,2.2,.05).caja('#6d7a72',6.4,1.09,-7.02,.92,2.08,.05,.008);o.caja('#dedbd0',-1.1,2.35,-7.18,.86,.60,.32,.02);o.cil('#2e3335',-1.22,2.35,-7.345,.21,.21,.012,16);o.poner(new T.CylinderGeometry(.21,.21,.012,16),'#2e3335',-1.22,2.35,-7.343,1,1,1,0,H);o.curva('#d8d4c8',.012,[[-.75,2.08,-7.25],[-.74,1.2,-7.06],[-.74,.2,-7.06]],10,5)
 // Por dentro y de lejos: cuatro planos oscuros con la barra encendida al fondo. De cerca los tapa lo bueno.
 o.caja('#5b3f24',-1.0,1.5,0,.05,3.0,13.4).caja('#262c29',-5.2,.055,0,8.2,.10,13.4).caja('#a19a86',-5.2,3.085,0,8.4,.02,13.4).caja('#6b4a2c',-3.2,.56,-.8,.80,.88,8).caja('#9aa3a6',-3.2,1.03,-.8,.84,.08,8.1).caja('#8a7a62',-5.2,1.5,-6.71,8.2,3,.02).de(CALIDA).caja('#ffc46a',-1.035,2.0,-.8,.02,.9,8)
}

function porDentro(o,r){
 const {fuera:F,dentro:D,norte:N,sur:S,alto:A,servicio:W}=barra
 // Suelo oscuro y pulido, techo de placas con sus tubos, y el falso techo crema encima de la barra.
 o.de(GRES).caja('#36413b',-5.2,SUELO-.02,0,8.2,.04,13.44)
 o.de(PLACA).caja('#f1f0ea',-6.8,3.06,0,4.7,.02,13.4);for(const z of [-3,.3,3.7])o.de(TUBO).caja('#f3fbff',-6.3,3.044,z,.60,.02,1.24).de(LISO).caja('#dfe3e3',-6.3,3.052,z,.68,.02,1.32)
 o.de(LISO).caja('#efe4cc',-3.12,2.75,-.62,2.76,.62,8.9).caja('#e7d9ba',-3.12,2.445,-.62,2.80,.012,8.94).caja('#4a3120',-1.79,2.50,-.62,.09,.16,8.9,.012).caja('#f6efdf',-4.47,2.52,-.62,.08,.17,8.94,.02).caja('#f0e7d2',-2.7,3.0,5.25,3.4,.10,2.9).caja('#f0e7d2',-2.4,3.0,-5.8,3.2,.10,1.8)
 for(let i=0;i<5;i++)o.de(CALIDA).cil('#ffd9a0',-3.52,2.432,-4+i*1.6,.045,.045,.006,12).de(LISO).aro('#d9d4c6',-3.52,2.434,-4+i*1.6,.052,.007,14,4)
 o.de(CALIDA).caja('#ffd08a',-1.36,2.66,-.55,.10,.03,8.6)
 // Pared de pino con las repisas. La luz sale de detrás del falso techo y baña las botellas.
 o.de(PINO).caja(pino,-1.06,1.54,-.55,.06,2.96,8.8).caja(pino,-1.06,1.54,5.25,.06,2.96,2.95)
 const tramos=[[-4.45,-3.05],[-2.55,-1.35],[-.80,.80],[1.25,2.45]]
 for(const [a,b] of tramos)for(const [j,y] of [1.62,2.02].entries()){o.de(PINO).caja('#a86a2f',-1.175,y,(a+b)/2,.17,.026,b-a+.06,.006);for(const v of [a+.12,b-.12])o.caja('#8f5626',-1.12,y-.045,v,.07,.07,.022,.006)
  for(let v=a+.05;v<b-.02;){const k=entre(.90,1.06);botella(o,-1.185+entre(-.018,.018),y+.013,v,k);v+=entre(.083,.108);if(azar()<.08)v+=.07}}
 const marco=(u,y,v,w,h,ry,q,c='#4a2c18',luz=1)=>o.en(u,y,v,ry,()=>{o.de(LISO).caja(c,0,0,.010,w+.055,h+.055,.026,.007);o.caja('#d9b368',0,0,.0235,w+.014,h+.014,.004);o.lamina(0,0,.0268,w,h,0,q)},0,entre(-.012,.012))
 marco(-1.09,1.92,-2.80,.29,.375,-H,r.foto1);marco(-1.09,1.95,1.02,.27,.205,-H,r.foto2);o.en(-1.09,1.93,-1.08,-H,()=>{o.de(LISO).poner(new T.CylinderGeometry(1,1,.022,26),'#3a2114',0,0,.010,.165,1,.205,0,H);o.lamina(0,0,.024,.27,.345,0,r.oval)})
 marco(-1.09,2.20,3.02,.225,.168,-H,r.fiado,'#7a4a24')
 // La barra: canto gordo de acero, tablas de pino, paneles rosados y un escalón de chapa para los pies.
 const L=[[F,N],[F,S-.45],[F+.45,S],[-1.1,S]]
 o.de(ACERO).moldura(acero,L,[[.045,.955],[.004,.962],[-.016,.985],[-.022,1.02],[-.022,1.068],[-.014,1.098],[.006,1.115],[.036,A],[.62,A]])
 o.moldura(acero,L,[[-.185,SUELO],[-.185,.310],[-.170,.330],[.10,.330]]);o.de(PINO).moldura('#e0a45c',L,[[.060,.62],[.060,.958]]);o.de(LISO).moldura('#5a3a22',L,[[.060,.618],[.052,.612],[.052,.626],[.060,.632]]);o.de(MARMOL).moldura('#c08c78',L,[[.078,.325],[.078,.62]])
 o.de(ACERO);for(const v of [-4.2,-2.4,-.6,1.2,2.95])o.caja(acero,F+.066,.60,v,.020,.71,.045,.004);for(const s of [.10,.90])o.en(F+.45*s+.045,.60,S-.45+.45*s-.045,-PI/4,()=>o.caja(acero,0,0,0,.05,.71,.022,.004))
 // Por el lado de quien trabaja: repisa baja, neveras, fregadero y el escurridor de vasos.
 o.caja(acero,-2.905,W-.02,-.875,.45,.04,8.15,.006).caja('#8b9396',-3.115,1.025,-.875,.02,.19,8.15);o.caja('#7f878a',-2.72,.51,-.875,.04,.76,8.15);for(let i=0;i<9;i++)o.caja(acero,-2.695,.53,-4.5+i*.9,.02,.66,.84,.006).caja('#4d5457',-2.675,.80,-4.5+i*.9,.02,.022,.40,.006)
 o.caja(acero,-1.42,W-.02,-.7,.66,.04,8.5,.008).caja('#8b9396',-1.38,.50,-.7,.54,.76,8.5);for(let i=0;i<9;i++)o.caja(acero,-1.66,.52,-4.48+i*.94,.02,.66,.88,.006).caja('#4d5457',-1.68,.79,-4.48+i*.94,.02,.022,.42,.006)
 o.caja('#5d6568',-2.90,W-.001,-2.0,.32,.006,.46).curva('#dfe4e5',.011,[[-3.05,W,-2.0],[-3.05,W+.26,-2.0],[-2.97,W+.31,-2.0],[-2.88,W+.26,-2.0],[-2.88,W+.21,-2.0]],14,7);for(const s of [-1,1])o.cil(s>0?'#c62f27':'#2f63b0',-3.05,W,-2.0+s*.07,.013,.013,.05,7)
 o.caja('#39424a',-2.90,W+.012,-1.42,.34,.024,.50,.006);for(let i=0;i<15;i++)o.en(-3.02+floor(i/5)*.115,W+.026+.105,-1.62+i%5*.098,0,()=>vaso(o,0,0,0),PI)
 // Vitrina de tapas: cinco bandejas, y ninguna llena del todo.
 o.de(ACERO).caja(acero,-3.32,A+.035,-3.25,.38,.07,1.84,.010).caja('#9aa3a6',-3.12,A+.20,-3.25,.02,.30,1.84).caja(acero,-3.22,A+.335,-3.25,.24,.018,1.86,.005)
 for(let i=0;i<5;i++)o.en(-3.33,A+.072,-3.98+i*.365,0,()=>{
  o.de(ACERO).caja('#aeb6b8',0,.006,0,.28,.012,.33,.004);for(const s of [-1,1])o.caja(acero,s*.14,.020,0,.006,.036,.335).caja(acero,0,.020,s*.165,.285,.036,.006);o.de(LISO)
  if(i===0){for(let k=0;k<30;k++)o.caja(de(['#dba24a','#e8b85c','#c98a35','#f0c874']),entre(-.10,.10),.028+entre(0,.022),entre(-.12,.12),.036,.028,.034,.007,entre(0,3),entre(-.4,.4));for(let k=0;k<8;k++)o.bola('#c9401f',entre(-.09,.09),.058,entre(-.11,.11),entre(.014,.030),.007,entre(.012,.026),7,4)}
  else if(i===1)for(let k=0;k<44;k++)o.bola(de(['#7d8a35','#8d9a40','#6b7a2c','#59652a']),entre(-.115,.115),.024+entre(0,.016),entre(-.14,.14),.0135,.0125,.016,9,6)
  else if(i===2){o.bola('#f3e8c8',0,.018,0,.115,.050,.135,14,7);for(let k=0;k<26;k++){const a=entre(0,6.28),q=entre(.02,.095);o.bola(de(['#5f9a3a','#ef7f22','#e5c96a']),q*cos(a),.066-.030*(q/.1)**2,q*1.15*sin(a),.0065,.0055,.0065,5,3)}for(const a of [.6,-.6])o.caja('#c9281e',0,.069,0,.15,.004,.012,.001,a)}
  else if(i===3){o.poner(new T.CylinderGeometry(.118,.112,.048,22,1,false,0,5.1),'#d9992f',0,.038,0);for(const a of [0,5.1])o.caja('#f1d27c',.058*sin(a),.038,.058*cos(a),.004,.044,.112,0,a);for(let k=0;k<10;k++)o.bola('#a8651c',entre(-.06,.03),.0625,entre(-.07,.03),entre(.010,.022),.0022,entre(.008,.016),7,3)}
  else for(let k=0;k<16;k++)o.caja(de(['#dfe3df','#c9d2d2','#f1f0ea']),-.10+floor(k/8)*.10+entre(-.008,.008),.022,-.125+k%8*.035,.082,.009,.020,.004,entre(-.12,.12)).bola('#4f7a2e',-.10+floor(k/8)*.10,.030,-.125+k%8*.035,.005,.002,.004,4,3)
  o.lamina(-.152,.004,0,.11,.05,-H,r.tapas[i],0);o.de(ACERO).tubo(acero,[.05,.05,-.10],[.15,.085,-.05],.004,5)})
 // Granizadora de dos cubas (el hielo lo mueve vivo/barplaza), pajitas, azúcar y el bote de los caramelos.
 o.en(-3.29,A,.30,0,()=>{o.de(LISO).caja('#e9ecec',0,.09,0,.38,.17,.42,.018).caja('#2a2e30',-.215,.010,0,.075,.018,.38,.004).caja('#1f6fb4',-.192,.09,0,.006,.13,.40).caja('#e9ecec',.165,.31,0,.05,.30,.40,.012).caja('#f4f6f5',.0,.447,0,.39,.030,.41,.012);for(const s of [-1,1])o.caja('#f7f8f6',-.196,.212,s*.105,.040,.055,.060,.010).cil('#dfe3e3',-.215,.158,s*.105,.010,.012,.035,8);o.de(LISO).lamina(-.1965,.09,0,.36,.125,-H,r.granizado);o.de(REJILLA).caja('#8e9698',-.215,.021,0,.065,.003,.36)})
 o.de(LISO);for(let i=0;i<15;i++){const a=i*2.4,q=.024*Math.sqrt((i+.5)/15);o.tubo(de(['#e2372c','#f4c321','#2f7fd0','#3f9f4a','#f07fb0']),[-3.17+q*.5*cos(a),A+.006,PAJAS+q*.5*sin(a)],[-3.17+q*1.7*cos(a),A+.232,PAJAS+q*1.7*sin(a)],.0033,5)}
 for(const [u,v] of AZUCAR){o.de(LISO).cil('#fbfaf4',u,A+.005,v,.0285,.0305,.062,16);o.de(ACERO).cil(acero,u,A+.10,v,.035,.020,.03,9).cil(acero,u,A+.13,v,.006,.005,.03,6)}
 servilletero(o,-3.31,A,-1.63,-H-.2,r);servilletero(o,-3.0,A,3.52,PI-.2,r);cenicero(o,-3.40,A,2.46,'#23507a')
 // El bote de los caramelos: el de las propinas al revés.
 o.en(-3.27,A,2.74,0,()=>{o.de(LISO).cil('#c62f27',0,0,0,.062,.062,.012,16);for(let i=0;i<46;i++){const a=entre(0,6.28),q=.050*Math.sqrt(azar());o.bola(de(['#e2372c','#f4c321','#2f7fd0','#3f9f4a','#f07fb0','#ef7f22','#f3f1ea']),q*cos(a),.022+i*.0021,q*sin(a),.0125,.0095,.0095,6,4)}o.cil('#c62f27',0,.155,0,.052,.052,.022,16).bola('#c62f27',0,.182,0,.014,.012,.014,8,5)})
 // Repisa de trabajo: la cuba de la horchata, la plancha, la batidora y la caja.
 {const q=GRIFO[1]-.055;o.de(ACERO);for(let i=0;i<3;i++){const a=i*2.094+1.05;o.tubo(acero,[-2.92+.150*cos(a),W,-.72+.150*sin(a)],[-2.92+.128*cos(a),q,-.72+.128*sin(a)],.0105,8).cil('#2a2e30',-2.92+.150*cos(a),W,-.72+.150*sin(a),.016,.018,.012,9)}o.aro(acero,-2.92,W+.10,-.72,.143,.0065,22,6).cil('#b9c1c4',-2.92,W+.096,-.72,.138,.138,.006,20);for(let i=0;i<3;i++)vaso(o,-2.92+.062*cos(i*2.094),W+.102,-.72+.062*sin(i*2.094))
 o.en(-2.92,q,-.72,0,()=>{o.de(ACERO).cil(acero,0,0,0,.165,.165,.05,18).cil(acero,0,.05,0,.150,.150,.40,20).torno(acero,0,.45,0,[[.156,0],[.156,.018],[.10,.055],[.02,.065],[0,.065]],18).cil('#2a2e30',0,.51,0,.018,.024,.035,9);o.de(LISO).lamina(-.1535,.25,0,.25,.092,-H,r.horchata);o.de(ACERO).tubo(acero,[0,.10,.145],[0,.10,.205],.013,8).tubo(acero,[0,.10,.200],[0,.055,.206],.010,7);o.de(LISO).caja('#1f2224',0,.128,.195,.018,.05,.016,.004)})}
 o.en(-2.92,W,1.15,0,()=>{o.de(ACERO).caja(acero,0,.095,0,.37,.19,.47,.012).caja('#5a5f60',.005,.196,0,.33,.014,.43,.004);o.de(LISO).caja('#3a3632',.005,.2035,0,.30,.003,.40).caja('#1b1d1e',.19,.07,-.13,.012,.05,.05,.004).caja('#1b1d1e',.19,.07,.13,.012,.05,.05,.004).caja('#d5322a',.191,.07,0,.006,.02,.03);for(let i=0;i<10;i++)o.bola('#241e19',entre(-.12,.13),.205,entre(-.17,.17),entre(.012,.035),.0012,entre(.010,.028),7,3)})
 // La batidora, encima de la barra, con el botón gordo hacia quien pide.
 o.en(-3.20,A,BATE,0,()=>{o.de(LISO).caja('#efeadb',0,.055,0,.17,.11,.18,.02).caja('#d8d2c0',0,.115,0,.12,.014,.12,.004).caja('#23272a',-.0865,.056,0,.004,.056,.092,.002);o.curva('#23272a',.0045,[[.085,.03,.05],[.13,.008,.07],[.20,.004,.02],[.10,-.02,-.04]],10,5)})
 o.en(-2.92,W,2.78,0,()=>{o.de(LISO).caja('#c9c3b2',0,.06,0,.40,.12,.40,.012).caja('#b9b29f',.02,.19,0,.33,.15,.36,.018).caja('#34393b',.155,.215,0,.10,.012,.32,.004,0,0,-.5).caja('#c9c3b2',-.10,.33,.06,.07,.10,.20,.012).caja('#12281c',-.137,.335,.06,.004,.062,.165);o.de(CALIDA).caja('#7dff9a',-.1395,.335,.085,.002,.030,.012).caja('#7dff9a',-.1395,.335,.055,.002,.030,.012).caja('#7dff9a',-.1395,.335,.115,.002,.030,.012);o.de(LISO);for(let i=0;i<20;i++)o.caja(i%7===6?'#c62f27':de(['#f3f1ea','#dcd8cc']),.125+floor(i/5)*.022,.235-floor(i/5)*.012,-.12+i%5*.058,.016,.012,.042,.003,0,0,-.5)})
 // Contra la pared: la cafetera, su molinillo, el microondas, el jamón, la fruta y el expositor rojo.
 o.en(-1.40,W,-.10,0,()=>{o.de(ACERO).caja(acero,.03,.31,0,.42,.30,.94,.045).caja(acero,-.02,.035,0,.50,.07,.96,.012).caja('#8f989b',.12,.12,0,.26,.16,.86,.01);o.de(REJILLA).caja('#7e888b',-.10,.073,0,.30,.006,.84);o.de(LISO);for(const s of [-1,1])o.caja('#a5262b',.03,.31,s*.476,.40,.27,.022,.02);o.lamina(-.183,.40,0,.50,.082,-H,r.maquina)
  for(const s of [-.23,.23]){o.de(ACERO).cil(acero,-.10,.205,s,.040,.044,.05,14).cil('#8a9396',-.10,.180,s,.036,.036,.028,14);o.de(LISO).tubo('#1b1d1e',[-.13,.192,s],[-.27,.172,s+.02],.013,7);o.de(ACERO).tubo(acero,[-.10,.182,s-.014],[-.10,.158,s-.014],.005,5).tubo(acero,[-.10,.182,s+.014],[-.10,.158,s+.014],.005,5);for(let k=0;k<4;k++)o.de(LISO).cil(k?'#f3f1ea':'#5fd07a',-.184,.325,s-.05+k*.034,.0085,.0085,.006,8)}
  for(const s of [-1,1])o.de(ACERO).curva(acero,.0065,[[-.15,.30,s*.40],[-.24,.27,s*.41],[-.255,.18,s*.40],[-.235,.10,s*.39]],10,6).cil('#1b1d1e',-.186,.30,s*.40,.018,.018,.03,9)
  o.de(ACERO);for(const s of [-1,1])o.tubo(acero,[.03+s*.19,.50,-.45],[.03+s*.19,.50,.45],.006,5);for(const u of [-.45,-.15,.15,.45])for(const s of [-1,1])o.tubo(acero,[.03+s*.19,.45,u],[.03+s*.19,.50,u],.005,4)
  for(let i=0;i<27;i++)o.de(LISO).torno(i%9===4?'#e9d9b0':'#f7f6f0',-.09+floor(i/9)*.105,.462+(i%2?.034:0)*(i%3?1:0),-.40+i%9*.10,[[.018,0],[.030,.022],[.034,.046],[.031,.046],[.026,.022],[0,.012]],9)})
 o.en(-1.42,W,.64,0,()=>{o.de(LISO).caja('#23272a',0,.13,0,.20,.26,.17,.02).caja('#14171a',-.10,.075,0,.09,.012,.10,.004);o.de(ACERO).cil(acero,0,.26,0,.055,.065,.03,12);o.de(LISO).cil('#3f2212',0,.292,0,.048,.076,.085,12);o.cil('#23272a',0,.41,0,.092,.086,.016,12)})
 o.en(-1.38,W,-1.28,0,()=>{o.de(LISO).caja('#dcdcd6',0,.145,0,.36,.28,.50,.015).caja('#1d2224',-.182,.15,-.06,.006,.20,.32,.004).caja('#3a4144',-.183,.15,.18,.006,.21,.10,.003);o.de(CALIDA).caja('#7dff9a',-.1865,.225,.18,.002,.018,.06)})
 o.en(-1.40,W,1.95,.12,()=>{o.de(PINO).caja('#b57b42',0,.018,0,.18,.036,.62,.008);o.de(ACERO).tubo(acero,[0,.03,.26],[.0,.34,.24],.008,6);o.de(LISO).en(0,.20,-.02,0,()=>{o.bola('#6d2d1c',0,0,-.10,.075,.092,.165,14,9).bola('#8a4327',.01,-.012,-.12,.066,.082,.14,12,8).poner(new T.CylinderGeometry(.026,.066,.30,10),'#6d2d1c',0,.055,.13,1,1,1,0,1.22).bola('#3a2016',0,.115,.285,.024,.022,.034,8,5);o.bola('#a94a33',-.045,.045,-.12,.030,.036,.095,9,6).bola('#efd9b8',-.040,.072,-.10,.026,.014,.085,8,5)});o.de(ACERO).caja('#dfe5e6',-.13,.040,-.10,.022,.003,.24);o.de(LISO).caja('#1b1d1e',-.13,.042,.075,.020,.014,.11,.004)})
 o.en(-1.42,W,-1.92,0,()=>{o.de(LISO).torno('#2f63b0',0,0,0,[[.05,0],[.06,.012],[.13,.075],[.125,.078],[.055,.02],[0,.018]],16);for(const [x,y,z,c] of [[-.04,.075,-.03,'#f4d02c'],[.05,.075,-.02,'#f1c81f'],[0,.075,.055,'#f7d93c'],[.005,.135,0,'#f0c51c'],[-.06,.08,.045,'#ef8a1f']])o.bola(c,x,y,z,.040,.037,.046,10,7).bola(c,x,y,z+.044,.010,.010,.012,5,4)})
 o.en(-1.40,W,-3.92,0,()=>{o.de(LISO).caja(rojo,.12,.50,0,.05,1.0,.44,.012);o.de(LISO).caja(rojo,.0,1.02,0,.30,.10,.46,.03);for(let j=0;j<4;j++){const y=.06+j*.235;o.de(LISO).caja('#a4231d',-.02+.02*j,y,0,.32-.03*j,.022,.44,.006);for(let k=0;k<18;k++)o.caja(de(['#f4c321','#2f7fd0','#e2372c','#f0f0ea','#3f9f4a','#f07fb0','#7a3d8f','#ef7f22']),-.10+floor(k/6)*.085+.02*j,y+.050,-.18+k%6*.072,.055,entre(.05,.085),.052,.010,entre(-.4,.4),entre(-.15,.15))}
  for(let k=0;k<9;k++)o.tubo('#f4f4ee',[-.12,1.07,-.19+k*.048],[-.15,1.15,-.19+k*.048],.0024,4).bola(de(['#e2372c','#f4c321','#3f9f4a','#f07fb0']),-.152,1.165,-.19+k*.048,.019,.019,.019,8,6)})
 o.en(-1.38,W,-2.62,0,()=>{o.de(ACERO).caja(acero,0,.10,0,.19,.19,.30,.03);o.de(LISO).caja('#1b1d1e',0,.196,-.04,.035,.006,.22).caja('#1b1d1e',0,.196,.04,.035,.006,.22).caja('#c98f42',0,.215,.04,.022,.06,.11,.008)})
 o.en(-1.36,W,3.02,-.2,()=>{o.de(LISO).caja('#30363a',0,.085,0,.09,.17,.30,.012).caja('#c9ced0',-.047,.085,-.075,.004,.12,.12,.002).caja('#d9b34a',-.047,.12,.07,.004,.03,.12);o.tubo('#c9ced0',[0,.17,.13],[.02,.50,.24],.0025,4);for(const z of [.05,.10])o.cil('#c9ced0',-.05,.055,z,.012,.012,.012,8)})
 // Rincón de la tele: nevera de refrescos, puerta y el soporte en alto.
 o.en(-1.42,SUELO,4.95,0,()=>{o.de(LISO).caja('#d5322a',.27,.97,0,.10,1.94,.80,.012).caja('#d5322a',0,1.90,0,.62,.12,.80,.015).caja('#d5322a',0,.09,0,.62,.18,.80,.015);for(const s of [-1,1])o.caja('#e9ebe8',.02,.98,s*.385,.56,1.70,.03,.006);o.de(TUBO).caja('#f3fbff',-.24,1.80,0,.03,.03,.70);for(let j=0;j<4;j++){o.de(REJILLA).caja('#dfe3e3',.0,.20+j*.40,0,.50,.012,.74);for(let k=0;k<9;k++)j%2?botella(o,-.14+entre(-.01,.01),.207+j*.40,-.32+k*.080,.92):o.de(LISO).cil(de(['#f0801e','#f0801e','#e2372c','#f4d02c','#3f9f4a']),-.14,.207+j*.40,-.32+k*.080,.031,.031,.115,10).cil('#cfd4d4',-.14,.322+j*.40,-.32+k*.080,.030,.026,.006,10)}o.lamina(-.3115,1.90,0,.52,.105,-H,[r.luminoso[0],r.luminoso[1]+(r.luminoso[3]-r.luminoso[1])*.72,r.luminoso[2],r.luminoso[3]])})
 o.de(PINO).caja('#a86a34',-1.075,1.10,6.12,.05,1.98,.76,.006);o.de(LISO).caja('#8a5228',-1.085,1.14,6.12,.03,2.10,.92,.01).caja('#a86a34',-1.108,.62,6.12,.012,.72,.50,.01).caja('#a86a34',-1.108,1.56,6.12,.012,.72,.50,.01).bola('#c9a24a',-1.14,1.08,5.82,.022,.022,.022,9,6);o.lamina(-1.115,2.13,6.12,.50,.123,-H,r.aseos)
 o.en(-1.72,2.30,6.05,-2.30,()=>{o.de(LISO).caja('#b9bcbb',0,0,-.02,.62,.50,.10,.03).caja('#9ea2a2',0,0,-.17,.50,.40,.24,.05).caja('#23272a',0,.018,.033,.53,.385,.012,.006).caja('#8f9494',0,-.225,.034,.50,.03,.006);for(let i=0;i<5;i++)o.cil('#5a5f60',-.20+i*.03,-.232,.036,.005,.005,.008,6);o.de(CALIDA).caja('#ff5a3c',.21,-.225,.039,.012,.008,.003);o.de(LISO).caja('#3a3f42',0,-.285,-.10,.50,.02,.42,.005).tubo('#3a3f42',[0,-.28,-.14],[-.05,-.10,-.46],.018,6)})
 // Muros por dentro: azulejo y crema al norte, pino y ventanal al sur, ladrillo en la fachada.
 o.de(AZULEJO).caja('#f6f5ee',-6.4,.74,-6.70,5.4,1.24,.03).caja('#f6f5ee',-3.77,.74,-5.82,.03,1.24,1.76);o.de(LISO).caja('#2f63b0',-6.4,1.39,-6.695,5.4,.055,.035).caja('#2f63b0',-3.775,1.39,-5.82,.035,.055,1.76).caja('#f3e6c6',-6.4,2.24,-6.70,5.4,1.65,.03)
 o.caja('#f3e6c6',-3.76,2.38,-5.82,.03,1.35,1.76).caja('#f3e6c6',-2.42,1.55,-4.965,2.64,3.0,.03)
 o.en(-3.79,1.72,-5.80,-H,()=>{o.de(LISO).caja('#221a14',0,-.09,-.004,1.0,.50,.012);o.de(ACERO).caja(acero,0,-.36,.05,1.10,.03,.16,.006);o.de(LISO);for(const s of [-1,1])o.caja('#efe8d8',s*.54,-.08,.012,.07,.58,.03,.006);o.caja('#efe8d8',0,.19,.012,1.15,.07,.03,.006);for(let i=0;i<4;i++){o.tubo('#8f989b',[-.33+i*.21,.14,.004],[-.33+i*.21,.0,.004],.004,4);o.cil(['#7b4a2c','#8f989b','#33383a','#8f989b'][i],-.33+i*.21,-.065+.01*i,.0,.055+.007*i,.055+.007*i,.022,10)}o.torno('#f4f3ee',.30,-.345,.05,[[0,.004],[.07,.006],[.09,.018],[0,.010]],12).torno('#f4f3ee',.30,-.330,.05,[[0,.004],[.07,.006],[.09,.018],[0,.010]],12)})
 o.de(LISO).caja('#ded5bf',-2.2,1.15,-4.945,.92,2.12,.03,.008).caja('#7f9c8a',-2.2,1.13,-4.93,.80,2.02,.03,.008).caja('#c9ced0',-2.2,.38,-4.912,.74,.50,.006);o.poner(new T.CylinderGeometry(1,1,.02,22),'#c9ced0',-2.2,1.62,-4.915,.15,1,.15,0,H).poner(new T.CylinderGeometry(1,1,.024,20),'#ffe9ba',-2.2,1.62,-4.914,.118,1,.118,0,H);o.lamina(-2.2,1.36,-4.911,.21,.07,0,r.privado);o.lamina(-3.32,1.70,-4.942,.22,.324,0,r.calendario,0,.02).lamina(-1.42,1.72,-4.942,.20,.262,0,r.quiniela,0,-.03)
 o.de(PINO).caja(pino,-5.5,.69,6.69,6.9,1.12,.05);o.de(LISO).caja('#8a5228',-5.5,1.262,6.665,6.95,.035,.14,.008).caja('#f3e6c6',-1.6,1.55,6.70,1.05,3.0,.03);for(let i=0;i<7;i++)o.caja('#f7f5ee',-8.92+i*1.13,1.95,6.72,.07,1.36,.09,.008);o.caja('#f7f5ee',-5.53,2.62,6.72,6.85,.08,.09,.008).caja('#f7f5ee',-5.53,1.30,6.72,6.85,.05,.09,.008).caja('#f3e6c6',-5.6,2.85,6.70,7.0,.42,.03)
 o.de(LADRILLO);for(const s of [-1,1])o.caja(ladrillo,-8.99,1.42,s*6.46,.03,2.62,.52);o.de(LISO).caja('#e9dfc6',-9.18,2.88,0,.03,.34,13.4);for(const v of pilares)o.caja('#e4d9bf',-9.185,1.42,v,.02,2.62,.29)
 for(const [v,w] of vanos)o.caja('#bdb7a8',-9.02,2.875,v,.30,.31,w,.02).caja('#8d897c',-9.02,2.72,v,.10,.012,w-.05)
 marco(-7.9,1.98,-6.68,.36,.273,0,r.foto3);marco(-5.1,2.02,-6.68,.27,.205,0,r.foto2,'#2b2b2b');o.de(LISO).lamina(-6.5,2.52,-6.68,1.05,.185,0,r.pena)
 o.en(-6.5,1.80,-6.60,0,()=>{o.de(PINO).caja('#a86a34',0,0,0,.78,.024,.15,.006);for(const [x,k] of [[-.24,.8],[.02,1.15],[.26,.9]])o.de(LISO).cil('#2b1c12',x,.012,0,.035*k,.032*k,.04*k,8).de(ACERO).torno('#e0b84a',x,.012+.04*k,0,[[.012*k,0],[.010*k,.05*k],[.045*k,.10*k],[.050*k,.15*k],[.044*k,.15*k],[.03*k,.10*k],[0,.09*k]],10)})
 o.de(LISO).caja('#2c3032',-8.2,2.45,-6.62,.50,.20,.12,.01);for(let i=0;i<3;i++)o.de(TUBO).caja('#9a6bff',-8.2,2.395+i*.05,-6.555,.44,.014,.012);o.de(LISO);for(let i=0;i<13;i++)o.tubo('#8f9698',[-8.43+i*.0385,2.36,-6.545],[-8.43+i*.0385,2.54,-6.545],.0022,3)
 // Lo que ocupa el suelo: arcón de helados, bolas de chicle, patatas, mesas y lo que se cae.
 arcon(o,r)
 o.en(-8.92,SUELO,3.33,H,()=>{o.de(LISO).cil('#23272a',0,0,0,.17,.17,.03,16).cil('#c62f27',0,.03,0,.022,.022,.60,9).caja('#c62f27',0,.64,0,.46,.03,.16,.008);for(const s of [-1,1]){o.caja('#c62f27',s*.12,.72,0,.17,.13,.15,.02);o.de(ACERO).caja(acero,s*.12,.722,.077,.062,.062,.010,.005).caja(acero,s*.12,.664,.096,.044,.006,.044,.002);o.de(LISO).caja('#1b1d1e',s*.12,.679,.0755,.034,.024,.004).cil('#c62f27',s*.12,.782,0,.060,.052,.016,14).cil('#c62f27',s*.12,.955,0,.055,.025,.03,12).bola('#c62f27',s*.12,.990,0,.012,.010,.012,8,5).lamina(s*.12,.768,.0765,.075,.018,0,r.bola)}})
 o.en(-4.75,SUELO,-4.6,-H+.35,()=>{o.de(LISO);const c='#c9281e';for(const s of [-1,1])for(const q of [-1,1])o.tubo(c,[s*.21,0,q*.15],[s*.21,1.62,q*.06-.05],.007,5);for(let j=0;j<4;j++){const y=.16+j*.38,z=.02-.02*j;for(let k=0;k<6;k++)o.tubo(c,[-.21,y,-.14+k*.055+z],[.21,y,-.14+k*.055+z],.0032,4);o.tubo(c,[-.21,y+.07,.15+z],[.21,y+.07,.15+z],.0045,4);for(let k=0;k<4;k++){if(j===2&&k===1)continue;const q=r.patatas[(j*2+k)%5];o.en(-.155+k*.104,y+.135,.06+z+entre(-.02,.02),entre(-.12,.12),()=>{o.de(LISO).bola(['#f4c21f','#d5322a','#4a9a3c','#2f6fb8','#ef7f22'][(j*2+k)%5],0,0,0,.049,.108,.032,8,6).caja(['#f4c21f','#d5322a','#4a9a3c','#2f6fb8','#ef7f22'][(j*2+k)%5],0,0,0,.098,.235,.004);o.lamina(0,0,.0335,.092,.17,0,q)},entre(-.16,-.05))}}o.lamina(0,1.70,-.01,.40,.155,0,r.patatas[0])})
 const redonda=(u,v,q,h=.745)=>o.en(u,SUELO,v,0,()=>{o.de(VELADOR).poner(new T.CylinderGeometry(1,1,.026,48),'#f3f0ea',0,h,0,q,1,q);o.de(ACERO).aro(acero,0,h,0,q,.0145,48,7);o.de(LISO).cil(hierro,0,.05,0,.028,.024,h-.06,9);for(let i=0;i<3;i++){const a=i*2.094+.4;o.curva(hierro,.012,[[0,.34,0],[.10*cos(a),.16,.10*sin(a)],[.23*cos(a),.055,.23*sin(a)],[.29*cos(a),.012,.29*sin(a)]],9,5)}})
 redonda(...mesas.domino,.42);redonda(...mesas.rincon,.38);redonda(...mesas.medio,.36);{const [u,v]=mesas.domino;silla(o,u,v-.70,0);silla(o,u,v+.70,PI);silla(o,u-.65,v+.10,H);silla(o,u+.88,v-.25,-H+.5);const y=SUELO+.758;taza(o,u-.27,y,v-.20,2);taza(o,u+.25,y,v+.24,.5);cenicero(o,u+.31,y,v+.03,'#d8a02a')}{const [u,v]=mesas.rincon;silla(o,u,v-.68,.1);silla(o,u+.74,v+.05,-H+.12);silla(o,u-.70,v+.25,H+.2);const y=SUELO+.758;servilletero(o,u-.05,y,v+.08,.9,r);vaso(o,u+.16,y,v-.12,'limon',.052,3,2.2);vaso(o,u+.10,y,v+.20,'poso',.017);cenicero(o,u-.20,y,v-.12)}
 for(let i=0;i<20;i++){const u=-4.02-entre(0,.95),v=entre(-4.3,3.4);o.de(LISO);if(i%3)o.caja('#f6f5ef',u,SUELO+.004,v,entre(.07,.11),.003,entre(.06,.10),0,entre(0,3),entre(-.05,.05));else o.bola('#f3f1ea',u,SUELO+.014,v,.020,.015,.018,6,4)}for(let i=0;i<14;i++){const u=-4.0-entre(0,.6),v=entre(-4,3.3),a=entre(0,3);o.tubo('#d9b878',[u,SUELO+.003,v],[u+.06*cos(a),SUELO+.003,v+.06*sin(a)],.0011,3)}
 o.de(LISO).bola('#ef7d1a',-4.03,SUELO+.105,-2.36,.105,.105,.105,14,10).aro('#1b1d1e',-4.03,SUELO+.105,-2.36,.1045,.011,20,4,.5).aro('#1b1d1e',-4.03,SUELO+.105,-2.36,.1045,.011,20,4,1.9)
 o.en(-6.3,SUELO,-2.75,.5,()=>{o.de(LISO);for(const s of [-1,1])o.caja('#ffd21f',0,.27,s*.075,.26,.56,.012,.004,0,s*-.26).lamina(0,.29,s*.0835,.225,.31,s>0?0:PI,r.mojado,s>0?-.26:-.26)})
 medio(o,r)
 for(const v of [-1.35,2.0,5.2])o.de(LISO).cil('#6b4a2c',-6.3,2.83,v,.014,.014,.21,7).cil('#6b4a2c',-6.3,3.0,v,.03,.055,.045,10)
 o.en(-4.45,SUELO,4.28,0,()=>{o.de(REJILLA).torno('#8f989b',0,.012,0,[[.105,0],[.150,.36]],18);o.de(ACERO).aro(acero,0,.372,0,.151,.0085,24,6).aro(acero,0,.012,0,.106,.007,20,5).aro(acero,0,.20,0,.130,.004,22,4);o.de(LISO).cil('#2a2e30',0,.004,0,.104,.104,.010,16)})
 o.en(-4.525,2.755,1.65,-H,()=>{o.de(LISO).poner(new T.CylinderGeometry(1,1,.03,26),'#23272a',0,0,0,.155,1,.155,0,H);o.lamina(0,0,.017,.285,.285,0,r.reloj)})
}
// En medio del local, lo que se ha quedado alguien al levantarse: un velador corrido hacia la luz, la toalla en la silla,
// el flotador apoyado detrás, la quiniela a medias y el cubo de Conchi junto al cartel de «Suelo mojado».
function medio(o,r){
 const [u,v]=mesas.medio,y=SUELO+.758;for(const c of corridas)silla(o,...c)
 taza(o,u+.17,y,v-.13,.4);vaso(o,u-.02,y,v+.20,'horchata',.036);cenicero(o,u+.13,y,v+.14,'#23507a');o.en(u-.16,y,v-.05,-H-.35,()=>{o.de(LISO).caja('#f6f2e4',0,.0015,0,.155,.003,.205).lamina(0,.0036,0,.150,.198,0,r.quiniela,-H).tubo('#2f63b0',[.045,.0085,-.05],[.075,.0085,.075],.0046,7)})
 // La toalla, doblada por el respaldo: rayas, dos caídas y el fleco.
 {const [a,b,g]=corridas[0];o.en(a,SUELO,b,g,()=>{o.de(LISO);const n=9,A=.158;for(let i=0;i<n;i++){const x0=-A+2*A*i/n,x1=-A+2*A*(i+1)/n,c=i%3===1?'#f7f3e6':i%3?'#1f9fae':'#f4c03a',f=k=>.010*sin(k*2.3),P=[[.60,-.176],[.76,-.205],[.905,-.232],[.924,-.250],[.905,-.268],[.72,-.262],[.52,-.250],[.36,-.246]];for(let j=0;j<P.length-1;j++){const q=(k,x)=>[x,P[k][0]-(k===P.length-1?.012*(i%2):0),P[k][1]+(k>3?-1:1)*f(i+(x===x1)+k*.7)*(k===3?0:1)];o.cara(c,q(j,x0),q(j,x1),q(j+1,x1),q(j+1,x0))}
   for(let k=0;k<3;k++){const x=x0+(k+.5)*(x1-x0)/3;o.tubo('#f7f3e6',[x,.355,-.246+(-1)*f(i+7*.7)],[x+.004*sin(i*3+k),.322,-.244],.0022,3)}}})}
 // El flotador, apoyado de pie contra la otra silla.
 o.en(FLOTADOR[0],SUELO,FLOTADOR[1],corridas[1][2],()=>o.en(0,.332,0,0,()=>{for(let i=0;i<8;i++)o.de(LISO).poner(new T.TorusGeometry(.248,.084,14,8,PI/4),i%2?'#f8f5ea':'#e0392c',0,0,0,1,1,1,0,0,i*PI/4);o.tubo('#f8f5ea',[.0,.248,.080],[.004,.262,.100],.009,7).tubo('#d9d4c4',[.004,.262,.100],[.005,.266,.106],.0062,6)},.20))
 // El cubo con su escurridor y la fregona dentro, que no ha dado tiempo ni a guardarla.
 o.en(...[CUBO[0],SUELO,CUBO[1]],-.5,()=>{o.de(LISO).torno('#2f7fc4',0,0,0,[[0,.004],[.112,.004],[.118,.012],[.146,.262],[.158,.266],[.158,.280],[.146,.280],[.143,.272]],22).torno('#256aa6',0,0,0,[[.143,.272],[.116,.02],[0,.016]],22).cil('#8fa6a2',0,.150,0,.131,.131,.004,20);
  o.torno('#f4c321',.052,0,0,[[.090,.284],[.082,.276],[.052,.190]],14).torno('#e0ad16',.052,0,0,[[.052,.190],[.078,.276],[.090,.284]],14);o.curva('#c9ced0',.0042,[[0,.268,.150],[-.10,.235,.120],[-.165,.215,0],[-.10,.235,-.120],[0,.268,-.150]],16,5);for(const s of [-1,1])o.bola('#20578c',0,.268,s*.152,.014,.016,.010,7,5)
  for(let i=0;i<13;i++){const a=i*2.4,q=.018+.030*((i*7)%5)/5;o.tubo(i%3?'#efeadc':'#cfc9b8',[.052+.012*cos(a),.33,.012*sin(a)],[.052+q*cos(a),.225,q*sin(a)],.0085,5)}
  o.cil('#d5322a',.052,.320,0,.021,.016,.085,10).tubo('#dfe5e6',[.054,.39,0],[.170,1.36,.055],.0112,9).tubo('#d5322a',[.166,1.33,.053],[.176,1.415,.0578],.0142,9).bola('#d5322a',.1765,1.418,.058,.0142,.010,.0142,8,5)})
}
// El arcón de los helados, hueco de verdad: en agosto se mete la cabeza. Los polos, revueltos, y la escarcha de todo un verano.
function arcon(o,r){o.en(-8.77,SUELO,-4.22,0,()=>{
  const b='#f4f6f5',f='#dcebf1',g='#d9dede';o.de(LISO).caja(b,0,.08,0,.60,.16,.98).caja('#c4dde8',0,.335,0,.58,.02,.94)
  for(const s of [-1,1])o.caja(b,s*.315,.42,0,.05,.84,1.04,.012).caja(b,0,.42,s*.495,.60,.84,.05,.012).caja(g,s*.322,.852,0,.056,.05,1.06,.010).caja(g,0,.852,s*.505,.60,.05,.05,.010).caja(f,s*.288,.59,0,.006,.50,.94).caja(f,0,.59,s*.468,.57,.50,.006)
  o.caja(g,0,.862,0,.60,.012,.022).caja('#2f8fd0',.3415,.42,0,.004,.30,1.02).lamina(.3445,.42,.26,.20,.28,H,r.helados)
  const c=['#e8452f','#ffd23c','#7ac943','#ff9b2e','#e65aa0','#3568c8','#f3f1ea','#8a4a2a'];for(let i=0;i<54;i++){const x=entre(-.235,.235),z=entre(-.41,.41),y=.352+(i/54)*.085+.02*azar(),t=i%7,q=entre(0,3.1);if(t<4)o.en(x,y,z,q,()=>{o.caja(c[(i*5+t)%8],0,0,0,.064,.020,.130,.007).caja('#fdfdfa',0,.0035,.012,.0655,.015,.034,.003).caja('#e8c892',0,0,.082,.011,.005,.038)},entre(-.14,.14));else if(t<6)o.en(x,y+.006,z,q,()=>{o.poner(new T.ConeGeometry(.027,.120,9),'#d9a35a',0,0,.03,1,1,1,0,-H).bola(c[(i*3)%8],0,0,-.045,.030,.028,.030,9,6).bola('#5a321e',0,.018,-.060,.013,.010,.013,6,4)},entre(-.10,.10));else o.cil(c[i%8],x,y-.012,z,.038,.032,.044,12).cil('#fdfdfa',x,y+.032,z,.040,.040,.006,12)}
  // Una costra que cuelga del borde, a goterones, y no se ha quitado desde la inauguración.
  for(let i=0;i<64;i++){const L=3.0,t=i/64*L,q=.014+.014*azar(),h=.022+.070*azar()**3,y=.822-h*.7,l=.046+.022*azar(),c='#f6fcff';t<.92?o.bola(c,-.283,y,-.46+t,q,h,l,9,7):t<1.84?o.bola(c,.283,y,-.46+t-.92,q,h,l,9,7):t<2.42?o.bola(c,-.29+t-1.84,y,-.463,l,h,q,9,7):o.bola(c,-.29+t-2.42,y,.463,l,h,q,9,7)}for(let i=0;i<14;i++)o.bola('#f4fbff',(i%2?1:-1)*.284,entre(.44,.66),entre(-.42,.42),.006,entre(.03,.07),entre(.05,.10),8,6)})
 // En el cartel siempre están más guapas.
 o.lamina(-9.165,1.70,-3.45,.27,.40,H,r.foca);for(const [y,v] of [[1.888,-.115],[1.888,.115],[1.512,-.115],[1.512,.115]])o.caja('#d8cf9c',-9.163,y,-3.45+v,.002,.022,.05,0,0,(y>1.7?1:-1)*(v>0?-.6:.6))}
// Cristal: lo que se dibuja encima de todo, en una sola malla.
function cristales(o){
 const c='#dfeef0',{alto:A,servicio:W}=barra
 for(let i=0;i<6;i++)o.cara('#cfe4ea',[-8.88+i*1.13,1.33,6.78],[-7.82+i*1.13,1.33,6.78],[-7.82+i*1.13,2.58,6.78],[-8.88+i*1.13,2.58,6.78])
 o.cara(c,[-3.505,A+.07,-4.165],[-3.505,A+.07,-2.335],[-3.505,A+.235,-2.335],[-3.505,A+.235,-4.165]).cara(c,[-3.505,A+.235,-4.165],[-3.505,A+.235,-2.335],[-3.34,A+.33,-2.335],[-3.34,A+.33,-4.165]);for(const v of [-4.165,-2.335])o.cara(c,[-3.505,A+.07,v],[-3.12,A+.07,v],[-3.12,A+.33,v],[-3.34,A+.33,v]).cara(c,[-3.505,A+.07,v],[-3.34,A+.33,v],[-3.505,A+.235,v])
 for(const s of [-1,1])o.caja('#e8f4f6',-3.325,A+.312,.30+s*.105,.31,.235,.180,.03)
 // De aquí en adelante, lo redondo: de frente casi no se ve y de canto brilla.
 o.de(CRISTAL);for(const [m,n] of vidrios.splice(0))o.con(m,()=>o.torno('#e6f3f3',0,0,0,VASO,n))
 // El bote de las pajitas y los azucareros.
 o.torno('#e6f3f3',-3.17,A,PAJAS,[[0,0],[.036,0],[.0405,.113],[.0395,.115],[.0380,.113],[.0340,.006],[0,.006]],20);for(const [u,v] of AZUCAR)o.torno('#e6f3f3',u,A,v,[[0,0],[.031,0],[.0345,.102]],18)
 // La pila de vasos de plástico del granizado, uno dentro de otro, con su dibujo.
 for(let i=0;i<7;i++){const x=PILA[0]+.0012*sin(i*2),y=A+i*.0155,z=PILA[1]+.0012*cos(i*3);o.de(CRISTAL).torno('#eef7f8',x,y,z,i===6?[[0,.128],[.030,.128],[.0425,0]]:[[.030,.128],[.0425,0]],18);o.de(LETRERO).torno('#f7fbfb',x,y,z,[[.0428,.0015],[.0432,-.0008],[.0424,-.0008]],18);if(i>4)for(const [h,c] of [[.066,'#2f68b4'],[.055,'#d8392c']])o.torno(c,x,y,z,[[.0373,h],[.0368,h+.006]],18)}
 o.de(CRISTAL).torno('#eef6f5',-3.27,A+.012,2.74,[[.060,0],[.066,.03],[.066,.12],[.048,.145]],18)
 for(const s of [-1,1])o.bola('#e6f3f5',-8.92,SUELO+.875,3.33+s*.12,.088,.088,.088,16,12)
 o.de(LISO).cara(c,[-1.735,.32,4.60],[-1.735,.32,5.30],[-1.735,1.95,5.30],[-1.735,1.95,4.60]);o.caja('#dff1f6',-8.77,SUELO+.870,-4.47,.60,.008,.50)
}
// Un material de vidrio para todo el local, con el brillo de los tubos. Las lunas (LISO) son casi parejas; lo redondo
// (CRISTAL) es canto y destello; y lo que va pintado en el vidrio (LETRERO) sí se ve.
export const vidrio=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false,shininess:90,specular:'#cfe2e8'})
vidrio.customProgramCacheKey=()=>'vidrioDelBar'
vidrio.onBeforeCompile=s=>{s.vertexShader='attribute float tipo;varying float vTv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTv=tipo;')
 s.fragmentShader='varying float vTv;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float ca=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
  if(vTv>17.5){float br=smoothstep(.12,.03,abs(normal.x+.52))*smoothstep(-.4,.2,normal.z)+.5*smoothstep(.06,.01,abs(normal.x-.66));vec3 lu=vec3(dot(outgoingLight,vec3(.333)));diffuseColor.a=max(mix(.075,.60,ca),br*.55);outgoingLight=mix(outgoingLight,lu*vec3(.96,1.03,1.03),.6)*(1.-.28*ca*(1.-ca)*2.)+br*(lu+.08)*.75;}
  else if(vTv>16.5)diffuseColor.a=.80;else diffuseColor.a*=.72+1.7*ca;}
 #include <opaque_fragment>`)}
// Por dónde asoma lo de dentro: los vanos de delante y, de cerca, la cristalera del porche. Desde los lavabos o por detrás no hay por dónde verlo.
const asoma=(u,v)=>v>6.7&&v<21&&u<2||(u<=-9.4?-9.4-u>.2*(abs(v-1.45)-4.8):u<-.9&&abs(v)<6.9)
export function crearBarPlaza(scene){
 const r=carteles(),raiz=new T.Group();raiz.name='El bar de la plaza';raiz.position.set(BP.x,0,BP.z);raiz.rotation.y=-BP.a;scene.add(raiz)
 const pintura=materia({map:r.tex}),deDentro=materia({map:r.tex,dentro:true})
 const o=obra();porFuera(o,r);const nf=o.triangulos,fuera=o.unir('Bar de la plaza por fuera',pintura,{sombra:true})
 porDentro(o,r);const nd=o.triangulos,dentro=o.unir('Bar de la plaza por dentro',deDentro)
 cristales(o);const cristal=o.unir('Cristales del bar',vidrio,{recibe:false,niveles:false});cristal.renderOrder=6
 raiz.add(fuera,dentro,cristal);raiz.updateMatrixWorld(true)
 for(const m of [fuera,dentro,cristal])m.matrixAutoUpdate=false
 const centro=new T.Vector3(...[...enBar(-6,0)].flatMap((x,i)=>i?[1.5,x]:[x]))
 const bar=scene.userData.barplaza={raiz,fuera,dentro,cristal,carteles:r,pintura,deDentro,cerca:false,distancia:99,triangulos:[nf,nd]}
 return {walls:paredes,update(t,dt,camera,p){const d=bar.distancia=camera?.isPerspectiveCamera?camera.position.distanceTo(centro):0;bar.cerca=d<(bar.cerca?36:33);cristal.visible=bar.cerca;dentro.visible=bar.asoma=bar.cerca&&(!d||asoma(...desdeBar(camera.position.x,camera.position.z)))}}
}
export {luces}
