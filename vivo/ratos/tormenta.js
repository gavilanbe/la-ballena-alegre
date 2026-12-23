// La tormenta de verano: se nubla de golpe, caen cuatro gotas y luego todas. Los mayores corren a
// cubierto, los pequeños se quedan a saltar en los charcos. Y cuando escampa, el arcoíris y los caracoles.
import * as T from 'three'
import {enPantalla} from './agua.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
const PEQUES=[0,4,7,9,13,22],PRECAVIDOS=[15,16,21,8,10]
// Cuándo pasa cada cosa, en segundos desde que se nubla.
const GOTAS=7,CAE=11,AFLOJA=42,ARCO=48,FIN=104

const paraguas=(M,a,b)=>{const g=new T.Group();g.name='Paraguas';const tela=M.prop('Tela de paraguas '+a,({sumar})=>{for(let i=0;i<8;i++){const p=[],n=[],q=[],A=j=>i/8*2*PI+j/3*PI/4;for(let k=0;k<=5;k++)for(let j=0;j<=3;j++){const u=k/5,r=.50*sin(u*1.42),y=.30*cos(u*1.42)-.012*sin(j/3*PI)*u*u*3;p.push(sin(A(j))*r*(1-.05*sin(j/3*PI)*u),y,cos(A(j))*r*(1-.05*sin(j/3*PI)*u));n.push(sin(A(j))*sin(u*1.2),cos(u*1.2),cos(A(j))*sin(u*1.2))}
   for(let k=0;k<5;k++)for(let j=0;j<3;j++){const o=k*4+j;q.push(o,o+4,o+1,o+1,o+4,o+5)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setIndex(q);sumar(G,i%2?a:b,0,0,0)}},M.mate)
  g.tela=tela;tela.position.y=.52;g.add(tela);g.add(M.prop('Palo de paraguas',({sumar,curva})=>{sumar(new T.CylinderGeometry(.0065,.0065,.80,8),'#c9ced2',0,.44,0);sumar(new T.ConeGeometry(.010,.05,8),'#c9ced2',0,.86,0);curva('#7a4526',.012,[[0,.09,0],[0,-.01,0],[0,-.05,.016],[0,-.058,.045],[0,-.030,.062]])},M.lustre));return g}

export default {
 id:'tormenta',nombre:'Tormenta de verano',pista:'Cuando el cielo se ponga negro',peso:.55,cada:1200,lejos:1e4,
 icono(d){for(const [r,c] of [[29,'#ef5a4a'],[24.500,'#ffc93c'],[20,'#6cc05a'],[15.500,'#3f8fd8']])d.raya(`M${34-r} 40Q${34-r} ${40-r*1.250} 34 ${40-r}Q${34+r} ${40-r*1.250+r*.250} ${34+r} 40`,c,{g:4.600});d.forma('M8 38Q3 30 11 27Q12 17 23 19Q31 12 38 21Q48 20 48 30Q54 34 48 40Q28 43 8 38Z','#9fb3c6',{ang:.3});d.linea('M15 45L11.500 53M25 45L20 58M35 45L31.500 53M44 44L39 57',{g:2.600,c:'#2f7fc4'})},
 donde:M=>({x:M.K.p.x,z:M.K.p.z}),
 busca(M,{gente}){
  const {K}=M;if(K.bajoTecho(K.p.x,K.p.z)||K.t<150&&!M.ratos.pedido)return null
  // Los de alrededor y, si son pocos, gente que venga de más lejos: que siempre haya a quién le pille.
  const cerca=gente({de:0,a:28}).map(q=>q[0].i),L=[[],[]],pon=i=>{const k=PEQUES.includes(i)?0:1;if(L[k].length<(k?4:3))L[k].push(i)};cerca.forEach(pon)
  const trae=[];for(const [b] of gente({de:34,a:1e3,vale:b=>!M.enPantalla(b.p.x,b.p.z)||M.dist(b.p)>66}).sort((p,q)=>p[1]-q[1])){const k=PEQUES.includes(b.i)?0:1;if(L[k].length<(k?3:2)&&trae.length<4){L[k].push(b.i);trae.push(b.i)}}
  return {gente:[...L[0],...L[1]],trae}},
 empieza(M,s){coge(M,s);s.saltos=0;s.quieta=0;s.hecho={};s.gota=2;M.tiempo.pon({nublo:.66},6.5);M.sonar('racha',{fuerza:1.2});
  M.tiempo.alPisar=(o,cae)=>pisa(M,s,o,cae)},
 tick(dt,M,s){
  const {K}=M,W=M.tiempo,t=s.t,una=(n,cuando,f)=>{if(t>=cuando&&!s.hecho[n]){s.hecho[n]=1;f()}}
  una('mira',1.9,()=>{for(const q of s.q)if(q.est==='nada')para(M,q);const q=M.elige(s.q.filter(q=>!q.nene)),a=q&&M.dist(q.b.p)<24&&q;if(a)M.dice(a.b,M.elige(['Uy… qué negro se pone.','Huele a lluvia.','Esto va a caer ya.']),{dur:2.2})})
  una('lejos',3.4,()=>W.relampago(2.6))
  una('racha2',5.0,()=>M.sonar('racha',{fuerza:1.4,tono:.86}))
  una('gotas',GOTAS,()=>{W.pon({lluvia:.07},.6);M.sonar('goterones');M.luego(1.3,()=>M.sonar('goterones',{tono:1.1}));M.luego(2.4,()=>M.sonar('goterones',{tono:.95,fuerza:1.2}));if(!W.cubierto())enPantalla(M,3);const q=s.q.find(q=>q.nene&&M.dist(q.b.p)<18);if(q)M.dice(q.b,M.elige(['¡Una gota!','¡Me ha caído una en la nariz!']),{dur:1.6})})
  una('cae',CAE,()=>{W.relampago(.30);W.pon({nublo:1},1.6);W.pon({lluvia:1},2.6);let g=0;for(const q of s.q){M.gesto(q.i,'susto',.8);M.luego(.75+.12*g++,()=>corre(M,s,q))}if(!W.cubierto())M.gesto('yo','susto',.8)})
  una('r2',21,()=>W.relampago(1.5));una('r3',32.5,()=>W.relampago(2.7))
  una('caracoles',26,()=>{let n=0;for(let i=0;i<60&&n<3;i++){const a=random()*6.283,d=5+8*random(),x=K.p.x+sin(a)*d,z=K.p.z+cos(a)*d;if(z<466&&!W.cubierto(x,z)&&!M.enPantalla(x,z,.1)&&M.claro(x,z,.3)){M.fauna.nace({tipo:'caracol',x,z,i:n,hay:0,luego:0},0);n++}}})
  una('afloja',AFLOJA,()=>{W.pon({lluvia:0},6);W.pon({nublo:.10},9)})
  una('arco',ARCO,()=>{W.pon({arco:1},5);const q=s.q.filter(q=>M.dist(q.b.p)<26);for(const o of q)asoma(M,s,o);const a=q.find(o=>o.nene)||q[0];M.luego(2.2,()=>{if(a)M.dice(a.b,'¡¡El arcoíris!!',{dur:2.4,clase:'grito'})})})
  // Se vive al verlo: basta con mirar hacia allí un momento, o dejar que salga.
  if(t>ARCO+2.5&&!s.vivido){const c=K.camera.getWorldDirection(v),g=atan2(c.x,c.z);if(abs(M.vuelta(g-W.haciaArco))<.75&&!W.cubierto(K.camera.position.x,K.camera.position.z))s.visto=(s.visto||0)+dt;if(s.visto>.7||t>ARCO+20)s.vive()}
  // Quien se queda quieto bajo la lluvia acaba con la lengua fuera.
  s.quieta=W.llueve>.6&&!K.modo&&!K.activo&&K.motion.speed<.1&&!W.cubierto()?s.quieta+dt:0;if(s.quieta>3.2){s.quieta=-6-5*random();M.gesto('yo','lluvia',3.8)}
  // Con la que cae, alguna gota llega a la cámara
  if(W.llueve>.5&&!W.cubierto(K.camera.position.x,K.camera.position.z)&&(s.gota-=dt)<0){s.gota=1.1+2.2*random();enPantalla(M,2+(random()*3|0))}
  for(const q of s.q)mueve(M,s,q,dt)
  if(t>FIN&&!s.recoge){s.recoge=true;W.pon({arco:0},9);W.pon({nublo:0},9)}
  if(t>FIN-34)for(const q of [...s.q])if(!q.adios&&t>FIN-34+q.n*2.2)suelta(M,s,q)
  if(t>FIN+9)return false},
 acaba(M,s){M.tiempo.pon({lluvia:0,arco:0,nublo:0},s.t>FIN?3:7);M.tiempo.alPisar=null;for(const q of [...s.q])suelta(M,s,q)}
}
const v=new T.Vector3()

// Quién anda por aquí y qué hará cuando caiga. Los que vienen de lejos salen de fuera de cámara y cruzan por delante.
function coge(M,s){
 const {K}=M;let p=0,n=0;const g=K.guinada
 s.q=s.gente.map((i,n)=>{const b=K.gente[i];return {b,i,n,e:b.eyes/1.105,nene:PEQUES.includes(i),precavido:PRECAVIDOS.includes(i)&&p++<1,est:'nada',k:0,g:b.yaw,f:random()}})
 for(const i of s.trae||[]){const q=s.q.find(q=>q.i===i),b=q.b;let de=null,a=null
  for(let t=0;t<40&&!de;t++){const h=random()*6.283,d=11+7*random(),x=K.p.x+sin(h)*d,z=K.p.z+cos(h)*d;if((!M.enPantalla(x,z,.8)||!M.seVe(x,z,.8))&&!K.bajoTecho(x,z)&&M.claro(x,z,.4))de={x,z}}
  for(let t=0;t<30&&!a;t++){const h=g+[-.55,.6,-.2,.95][n%4]+(random()-.5)*.5,d=3.6+4.2*random(),x=K.p.x+sin(h)*d,z=K.p.z+cos(h)*d;if(!K.bajoTecho(x,z)&&M.claro(x,z,.4)&&!s.q.some(o=>o.va&&hypot(o.va.x-x,o.va.z-z)<1.3))a={x,z}}
  n++;if(!de||!a){s.q=s.q.filter(o=>o!==q);s.gente=s.gente.filter(o=>o!==i);M.devolver(s,[i]);continue}
  b.p.set(de.x,M.suelo(de.x,de.z),de.z);q.va=a;q.est='viene';M.ir(i,a.x,a.z,{v:1.75+.5*random(),manosLibres:q.nene||q.precavido,al:()=>{if(q.est==='viene')para(M,q)}})}}
// Se para a mirar el cielo.
function para(M,q){q.est='mira';q.te=0;M.mandar(q.i,{ruta:null,mira:null,manosLibres:q.nene||q.precavido})}
function suelta(M,s,q){if(q.adios)return;q.adios=true;M.pose(q.i,null);if(q.par)M.quitar(q.par);if(s.gente.includes(q.i)){s.gente=s.gente.filter(i=>i!==q.i);M.devolver(s,[q.i])}s.q=s.q.filter(o=>o!==q)}
// Cae el chaparrón: cada cual a lo suyo.
function corre(M,s,q){
 if(q.adios)return;const W=M.tiempo,b=q.b
 if(q.nene){q.est='busca';M.dice(b,M.elige(['¡¡Síííí!!','¡¡LLUEVEEE!!','¡A los charcos!']),{dur:1.6});M.gesto(q.i,'viva',1.2);q.pausa=.9;return}
 if(q.precavido){q.est='abre';q.k=0;q.par=paraguas(M,...[['#e8483c','#fff6e2'],['#2f7fc4','#ffd84a']][q.n%2]);b.actor.root.add(q.par);M.dice(b,M.elige(['Yo siempre lo llevo.','¿Ves? Y luego soy yo quien exagera.']),{dur:2.2});M.sonar('racha',{tono:2.1,fuerza:.4});return}
 // El techo más cercano; si no hay, el pino más tupido.
 const y=M.suelo(b.p.x,b.p.z);let r=null;for(let d=1;d<17&&!r;d+=.8)for(let a=0;a<14&&!r;a++){const x=b.p.x+sin(a*.4488+d)*d,z=b.p.z+cos(a*.4488+d)*d;if(W.cubierto(x,z)&&W.cubierto(x+.4,z)&&W.cubierto(x-.4,z)&&W.cubierto(x,z+.4)&&W.cubierto(x,z-.4)&&abs(M.suelo(x,z)-y)<.5&&!s.q.some(o=>o.meta&&hypot(o.meta.x-x,o.meta.z-z)<.7)){v.set(x,0,z);if(!M.choca(v,y+.4,.26))r={x,z,techo:true}}}
 if(!r){let k0=.45;for(let i=0;i<26;i++){const a=random()*6.283,d=1.5+8*random(),x=b.p.x+sin(a)*d,z=b.p.z+cos(a)*d,k=M.sombra(x,z);if(k>k0&&!s.q.some(o=>o.meta&&hypot(o.meta.x-x,o.meta.z-z)<.7)){v.set(x,0,z);if(!M.choca(v,y+.4,.26)){k0=k;r={x,z}}}}}
 q.meta=r;q.est='corre';M.dice(b,M.elige(['¡A cubierto!','¡Corre, corre!','¡La ropa tendida!','¡Que me mojo!']),{dur:1.5});if(r)M.ir(q.i,r.x,r.z,{v:3.2,manosLibres:true,mira:null,al:()=>{q.est='techo';q.te=0;q.dir=null}});else{q.est='techo';q.te=0}}
// Escampa: a la calle a mirar, y quien lo ve lo señala.
function asoma(M,s,q){
 if(q.adios)return;if(q.par){M.quitar(q.par);q.par=null}M.pose(q.i,null);const h=M.tiempo.haciaArco,b=q.b;let x=b.p.x,z=b.p.z
 if(M.tiempo.cubierto(x,z)){for(let d=1;d<9;d+=.6){let ok=false;for(const o of [0,.5,-.5,1,-1,1.7,-1.7,2.6]){const X=b.p.x+sin(h+o)*d,Z=b.p.z+cos(h+o)*d;v.set(X,0,Z);if(!M.tiempo.cubierto(X,Z)&&!M.choca(v,b.p.y+.4,.28)){x=X;z=Z;ok=true;break}}if(ok)break}}
 q.est='asoma';M.ir(q.i,x,z,{v:1.7,rumbo:h,mira:{x:x+sin(h)*9,y:b.p.y+4.4,z:z+cos(h)*9},fijo:true,al:()=>{q.est='arco';q.te=0}})}

function mueve(M,s,q,dt){
 const {K}=M,b=q.b,e=q.e,o=b.orden;if(q.adios||!o)return;q.te=(q.te||0)+dt;const W=M.tiempo,llueve=W.llueve
 if(q.est==='mira'){const k=sv(q.te/.6)*(1-.15*sin(q.te*1.3+q.n));q.k=k;M.pose(q.i,{nuca:-.34*k,inclina:-.05*k,vuelve:.12*sin(q.te*.7+q.n)*k,cara:{ceja:.8*k,pasma:.25*k,sesga:q.nene?0:-.3*k},mano:z=>q.n%2&&z<0&&!q.b.lleva?{k:k,x:-.075*e,y:1.16*e,z:.185*e,rx:-2.0,rz:1.25,forma:'abierta',fuera:1,alza:.2}:null});return}
 if(q.est==='corre'){M.pose(q.i,{inclina:.16,nuca:.10,agacha:.05,cara:{aprieta:.6,cierra:.35,ceja:-.2},mano:z=>({k:1,x:z*.085*e,y:1.235*e,z:.055*e,rx:-2.75,rz:z*-.75,forma:'abierta',fuera:1,alza:.45})});return}
 if(q.est==='techo'){
  // De cara a la lluvia, escurriéndose.
  if(!q.dir){let g=atan2(K.p.x-b.p.x,K.p.z-b.p.z);for(let d=1;d<6&&!q.dir;d+=.7)for(let a=0;a<12;a++){const h=g+a*.5236;if(!W.cubierto(b.p.x+sin(h)*d,b.p.z+cos(h)*d)){q.dir={h};break}}q.dir||={h:g};o.rumbo=q.dir.h;o.fijo=true;o.mira={x:b.p.x+sin(q.dir.h)*5,y:b.p.y+1.6,z:b.p.z+cos(q.dir.h)*5};M.pose(q.i,null);M.gesto(q.i,M.elige(['pelo','sudor','manos','camiseta']),2);q.ges=5+4*random()}
  if((q.ges-=dt)<0){q.ges=6+5*random();if(M.dist(b.p)<9&&random()<.6)M.dice(b,M.elige(['Es una nube, pasa en nada.','¡Vaya tromba!','Pues menos mal que no he lavado el coche.','¿Alguien ha cerrado la tienda?']),{dur:2.3});else M.gesto(q.i,M.elige(['resopla','jarras','abanica','sudor']),2)}
  return}
 if(q.est==='abre'){q.k=min(1,q.k+dt/.45);const k=sv(q.k),abre=k<1?1.12*k:1,l=.02*sin(K.t*1.4+q.n);q.par.position.set(-.085*e,.80*e+.01*sin(K.t*2),.17*e);q.par.scale.setScalar(e*1.08);q.par.rotation.set(-.10+l,0,.10+l);q.par.tela.scale.set(.12+.88*abre,2.1-1.1*abre,.12+.88*abre)
  M.pose(q.i,{ladea:.02*sin(K.t*.9),cara:{contenta:.6,ceja:.3},mano:z=>z<0?{k:1,x:-.085*e,y:.815*e,z:.125*e,rx:-1.5,rz:0,forma:'palo',fuera:.6,alza:-.6}:null});o.rumbo=undefined;return}
 if(q.est==='busca'){if((q.pausa-=dt)>0)return;const L=W.charcos().filter(c=>!s.q.some(p=>p!==q&&p.ch===c)&&hypot(c.x-b.p.x,c.z-b.p.z)<20).sort((p,r)=>hypot(p.x-b.p.x,p.z-b.p.z)-hypot(r.x-b.p.x,r.z-b.p.z));
  if(L[0]&&!q.ch){q.ch=L[0];const a=random()*6.28;M.ir(q.i,L[0].x+sin(a)*.12,L[0].z+cos(a)*.12,{v:2.9,manosLibres:true,mira:null,al:()=>{q.est='salta';q.te=0;q.g=b.yaw;q.f=0;M.mandar(q.i,{ruta:null,mira:null,manosLibres:true,conduce:(b,dt)=>brinca(M,s,q,dt)})}})}
  else if(!q.ch)M.pose(q.i,{nuca:-.40,inclina:-.06,cara:{cierra:.9,contenta:1,saca:.7},mano:z=>({k:1,x:z*.36*e,y:.82*e,z:.10*e,rx:-.2,rz:z*2.0,forma:'abierta',fuera:1})})
  return}
 if(q.est==='arco'){const k=sv(q.te/.5),bota=q.nene?max(0,sin(q.te*7))*.05*(1-sv((q.te-5)/2)):0;M.pose(q.i,{nuca:-.16*k,ladea:.03*sin(q.te*1.1),salto:bota,cara:{pasma:.5*k*(1-sv((q.te-2)/1.5)),contenta:1.1*k,ceja:.8*k},mano:z=>z<0&&(q.nene||q.n%2)?{k:k*(1-sv((q.te-6)/.8)),x:-.20*e,y:.985*e,z:.375*e,rx:-2.12,ry:.1,forma:'indice',fuera:.5,alza:-.35}:null})}
}
// Saltar en un charco: coger impulso, arriba con todo, y ¡chof!
function brinca(M,s,q,dt){
 const b=q.b,e=q.e,W=M.tiempo,P=1.18;q.f+=dt/P;const u=q.f%1,n=q.f|0,baja=tramo(u,0,.24,.26,.36)*.55+tramo(u,.66,.71,.72,.95)*.62,w=lim((u-.30)/.38),alto=w>0&&w<1?4*w*(1-w):0
 if(n!==q.vez){q.vez=n;q.toca=false;q.giro=(random()-.5)*1.9}if(!q.toca&&u>.68){q.toca=true;if(q.ch&&q.ch.k>.2)W.salpica(q.ch,b.p.x,b.p.z,.8);if(M.dist(b.p)<1.5&&!W.cubierto()){enPantalla(M,5);M.gesto('yo','susto',.7)}if(random()<.22&&M.dist(b.p)<16)M.dice(b,M.elige(['¡BOMBA!','¡Otra!','¡Ven, ven!','¡¡Ja, ja!!']),{dur:1.1})}
 if(alto>0)q.g+=q.giro*dt/.45;b.yaw=q.g;b.p.y=M.suelo(b.p.x,b.p.z);b.pose.speed=b.pose.walked=0;const a=sv(alto*1.5)
 M.pose(q.i,{agacha:baja,salto:.27*alto,inclina:.10*baja-.10*a,nuca:-.16*a,cara:{contenta:1.2,risa:mez(.4,1,a),cierra:.25*a,ceja:.6*a},pies:alto>0?[{y:.05*a,z:-.05*a,punta:.5*a},{y:.09*a,z:.05*a,punta:.5*a}]:undefined,
  mano:z=>({k:1,x:z*mez(.20,.37,a)*e,y:mez(.52,1.08,a)*e,z:mez(-.10,.015,a)*e,rx:mez(.5,-2.9,a),rz:z*mez(-.2,-.62,a),forma:a>.5?'abierta':'barra',fuera:1,alza:mez(-.4,.15,a)})})
 if(M.tiempo.llueve<.02&&u<.1&&n>2&&s.t>AFLOJA+5&&!q.para){q.para=true;M.mandar(q.i,{ruta:null,mira:undefined,manosLibres:true});q.est='espera';M.pose(q.i,null);if(s.hecho.arco)asoma(M,s,q)}}
const lim=u=>max(0,min(1,u))
// Tú también puedes.
function pisa(M,s,o,cae){
 if(cae<.08)return;s.saltos++;const cerca=s.q.filter(q=>M.dist(q.b.p)<2.3);if(M.tiempo.llueve<.9||s.saltos%2)enPantalla(M,4)
 M.gesto('yo','risa',1.1);const q=M.elige(cerca);if(q&&M.t-(s.dicho||-9)>2.6){s.dicho=M.t;if(q.nene)M.dice(q.b,M.elige(['¡Más fuerte!','¡Hala, qué chof!','¡Otra, otra!']),{dur:1.3});else{M.gesto(q.i,'susto',.8);M.dice(q.b,M.elige(['¡Eh, que me empapas!','¡Serás…!']),{dur:1.5})}}}
