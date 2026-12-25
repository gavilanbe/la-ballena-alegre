// Quién hay siempre en el bar de la plaza: Conchi detrás de la barra, el señor Ramon en su taburete con su
// diario, y Paco y Julián, que siguen con la partida. Cada uno, con lo suyo entre manos.
import * as T from 'three'
import {crearPersona} from './persona.js'
import {PORTES,PUESTOS} from '../../porte.js'
import {LISO,ACERO,PINO} from '../../barplaza-obra.js'
import {SUELO,taburetes,RAMON,mesas,barra} from '../../barplaza-planta.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,random,exp}=Math,H=PI/2,suave=u=>(u=max(0,min(1,u)))*u*(3-2*u)
const PL={dorada:0xf0a06f,morena:0xcf8252,rosada:0xf0987c,clara:0xf3aa80},PE={negro:0x211a20,cobre:0xb0512a,cano:0xd8d2c8,gris:0x99928c},OJ={miel:0x7a4520,cafe:0x4a2716,mar:0x2f7391},B=0xfff6e4
const cuerpo=o=>({pierna:1.16,tronco:1.10,brazo:1.14,cabeza:.815,ancho:1.10,grueso:1.05,...o}),p=(tipo,a,b=B,dibujo=0)=>({tipo,colores:[a,b],dibujo})
const FICHAS={
 conchi:{alto:1.61,barriga:.030,edad:.45,porte:PUESTOS.barra,medidas:cuerpo({ancho:1.10,grueso:1.16,cabeza:.85}),piel:PL.dorada,ojos:OJ.miel,pelo:{estilo:'monyo',color:PE.cobre},goma:[0xf6c23a,B],arriba:p('blusa',0xf08fa8,B,4),abajo:p('largo',0x2a3350),pies:p('bambas',B,0xe5503c),mas:[{tipo:'delantal',colores:[0xc62f27,B]}],cara:{ceja:1.15,pestana:1.35,labio:1.6,alto:.95},forma:{moflete:.018,papada:.010,nariz:.2}},
 ramon:{alto:1.62,barriga:.024,edad:1,mayor:true,porte:PORTES[15],medidas:cuerpo({tronco:1.06,pierna:1.04,cabeza:.86,grueso:1.12}),piel:PL.rosada,ojos:OJ.mar,pelo:{estilo:'canas',color:PE.cano},bigote:1,gafas:'gafas',montura:0x2a2320,arrugas:1,arriba:p('camisa',0x5fb0c9,B,1),abajo:p('largo',0x7a705a),pies:p('sandalias',0x5b3a2c),cabeza:p('gorra',0x3f6288,B),cara:{ceja:1.6,alto:.84},forma:{nariz:.75,narizZ:.021,orejas:.8,papada:.012}},
 paco:{alto:1.66,barriga:.062,edad:.55,mayor:true,porte:PORTES[12],medidas:cuerpo({ancho:1.20,grueso:1.24}),piel:PL.morena,ojos:OJ.cafe,pelo:{estilo:'calvo',color:PE.negro},bigote:1,arriba:p('tirantes',B,0xd9d2c0),abajo:p('bermuda',0x2b62b0,B,7),pies:p('chanclas',0x2a3350),cara:{ceja:1.7,alto:.9,pestana:.2},forma:{nariz:.6,narizZ:.016,mandibula:.12,papada:.018,orejas:.35}},
 julian:{alto:1.72,barriga:.008,edad:.8,mayor:true,porte:PORTES[21],medidas:cuerpo({pierna:1.18,cabeza:.84,ancho:1.0,grueso:.98}),piel:PL.clara,ojos:OJ.cafe,pelo:{estilo:'raya',color:PE.gris},arrugas:1,arriba:p('camisa',0xf6d98a,B,7),abajo:p('largo',0x4a5a4a),pies:p('sandalias',0x5b3a2c),cabeza:p('paja',0xf0d08a,0x7a2a22),cara:{ceja:1.2,alto:.86},forma:{nariz:.9,narizZ:.024,mandibula:.05,orejas:.6}}
}
export const PASILLO=-2.42,ATRAS=-1.98
export function crearGente(X){
 const {K,M,cosas}=X,I=cosas.I,{pieza}=cosas,[ru,rv]=taburetes[RAMON],[du,dv]=mesas.domino
 const conchi=crearPersona(K,M,I,{i:304,ficha:FICHAS.conchi,nombre:'Conchi',u:PASILLO,v:-1.42,g:-H}),ramon=crearPersona(K,M,I,{i:305,ficha:FICHAS.ramon,nombre:'Señor Ramon',u:ru+.02,v:rv,g:H+.30})
 const paco=crearPersona(K,M,I,{i:306,ficha:FICHAS.paco,nombre:'Paco',u:du,v:dv-.66,g:0}),julian=crearPersona(K,M,I,{i:307,ficha:FICHAS.julian,nombre:'Julián',u:du,v:dv+.66,g:PI})
 const todos=[conchi,ramon,paco,julian]
 ramon.silla=.725;ramon.pie=.275;ramon.sentado=1;for(const o of [paco,julian]){o.silla=.480;o.sentado=1;o.pie=0}
 // La sisa del polo de Ramon: con los brazos en alto se abre por debajo y asoma la piel. Un cuchillo de la misma tela, raya con raya.
 pieza('La sisa del polo de Ramon',o=>{o.de(LISO);const h=.0247,c=[new T.Color('#fff3df').multiplyScalar(1.3),new T.Color('#7fcbe0').multiplyScalar(1.08)],r=i=>max(.02,(1-abs(i/5-1)**3.2)**.3125);for(const s of [-1,1])for(let i=0;i<10;i++)o.poner(new T.CylinderGeometry(r(i+1),r(i),h,14,1,true),c[i%2],s*.124,.068+h*(i+.5),.010,.061,1,.080)},{padre:ramon.a.manos[0].parent.parent.parent})
 // ── Lo que llevan encima ──
 const lapiz=pieza('El boli de Conchi',o=>{o.de(LISO).cil('#2f63b0',0,-.07,0,.0045,.0045,.12,6).cil('#f3f1ea',0,.05,0,.0052,.0052,.028,6).cil('#1b1d1e',0,-.078,0,.001,.0045,.010,6)},{padre:conchi.a.cabeza});lapiz.position.set(.035,.215,-.055);lapiz.rotation.set(.5,0,1.15)
 const trapo=pieza('Trapo de Conchi',o=>{o.de(LISO);const c=['#f2efe4','#f2efe4','#c62f27','#f2efe4','#f2efe4','#f2efe4','#c62f27','#f2efe4'];for(let i=0;i<8;i++){const y=-i*.030,z=.010*sin(i*1.7),z1=.010*sin((i+1)*1.7);o.cara(c[i],[-.060-.004*(i%3),y,z+.012],[.062+.003*(i%2),y,z-.010],[.060,y-.030,z1-.012],[-.064,y-.030,z1+.010])}for(let i=0;i<5;i++)o.cara(i%4?'#e9e5d8':'#c62f27',[-.05,-i*.030,-.022+.007*sin(i)],[.056,-i*.030,-.030],[.052,-i*.030-.030,-.028],[-.054,-i*.030-.030,-.020+.007*sin(i+1)])})
 const seca=pieza('El vaso que seca Conchi',o=>{o.de(18).torno('#a9bcbc',0,0,0,[[.026,.004],[.033,.10],[.0312,.10],[.0245,.010],[0,.010]],12)}),tacita=pieza('El cortado del señor Ramon',o=>{o.de(LISO).torno('#f7f6f0',0,0,0,[[0,.004],[.058,.006],[.072,.016],[.070,.018],[.03,.009]],14);o.torno('#f7f6f0',0,.01,0,[[.020,0],[.032,.028],[.035,.052],[.0325,.052],[.028,.028],[0,.026]],14);o.cil('#6b3d1e',0,.050,0,.0325,.0325,.003,14).aro('#f7f6f0',.046,.036,0,.013,.004,9,4,0);o.de(ACERO).tubo('#c9ced0',[-.03,.020,.05],[.055,.024,.045],.003,5)})
 seca.visible=false;trapo.visible=true;tacita.position.set(-3.60,barra.alto,3.10);tacita.rotation.y=.6
 // El diario, de verdad: portada por fuera, columnas por dentro, y se dobla por el lomo.
 const hoja=d=>pieza('El diario de Ramon '+(d>0?'·':''),o=>{const W=.235,Hh=.335;o.de(LISO);for(let i=0;i<4;i++){const x0=d*W*i/4,x1=d*W*(i+1)/4,z0=.016*sin(PI*i/4),z1=.016*sin(PI*(i+1)/4);o.cara('#efeadb',[x0,Hh/2,z0],[x1,Hh/2,z1],[x1,-Hh/2,z1],[x0,-Hh/2,z0])}
  // Letra de dentro: columnas de tinta con su foto.
  for(let c=0;c<3;c++)for(let l=0;l<20;l++){if(c===1&&l<7)continue;const x=d*(.030+c*.068);o.caja(l%7?'#8f8b80':'#5f5b52',x+d*.024,.140-l*.0142,.0165*sin(PI*min(1,(.03+c*.068+.024)/W))+.0022,.050*(l%5===4?.6:1),.0042,.0006)}
  o.caja('#a9a596',d*.122,.108,.0192,.056,.075,.0008).caja('#6f6b60',d*.122,.095,.0198,.040,.034,.0006)
  o.lamina(d*W/2,0,-.0015,W*.97,Hh*.97,PI,d>0?X.bar.carteles.diario:X.bar.carteles.quiniela)},{padre:null})
 const diario=new T.Group();diario.name='El diario del señor Ramon';const alas=[hoja(1),hoja(-1)];diario.add(...alas);I.add(diario)
 const R={abre:.42,baja:0,mira:0,hoja:0,sacude:0,alto:0,reves:0}
 // Ramon sujeta el diario por los lados: primero se coloca el papel, y las manos van a él.
 const e=new T.Euler(),q1=new T.Quaternion(),v1=new T.Vector3(),canto=[[0,0,0],[0,0,0]]
 function lee(dt){
  const g=ramon.g,b=suave(R.baja),x=.40-.02*b,y=ramon.y+1.215-.215*b+.004*sin(ramon.t*1.3)+.02*R.sacude*sin(ramon.t*46)+.30*R.alto;diario.position.set(ramon.u+x*sin(g),y,ramon.v+x*cos(g))
  diario.rotation.set(-.30-.62*b+.05*R.sacude*sin(ramon.t*39),g+PI,PI*R.reves,'YXZ');alas[0].rotation.y=R.abre;alas[1].rotation.y=-R.abre;diario.updateMatrix()
  for(const s of [0,1]){const w=R.reves>.5?-1:1,d=(s?1:-1)*w;v1.set(d*.205*cos(R.abre),-.075*w,.205*sin(R.abre)).applyMatrix4(diario.matrix);v1.toArray(canto[s])}}
 const agarra=()=>{for(const s of [0,1])ramon.lleva(s,()=>canto[s],{f:[-.12,.55,.82],n:[-.92,.10,.25],agarre:.80},{dur:.35,polo:[.8,-.75,-.2]})}
 // ── Rutinas de fondo: cada una es un guion y se puede cortar en cualquier momento ──
 const suelta=(m,q,ry=0)=>{I.add(m);m.position.set(...q);m.rotation.set(0,ry,0)}
 const espera=o=>()=>o.llego
 const alHombro=()=>{const P=conchi.a.manos[0];let c=P;for(let i=0;i<3;i++)c=c.parent;c.add(trapo);trapo.position.set(.128,.325,.055);trapo.rotation.set(-.28,.1,.12);trapo.scale.setScalar(1)}
 alHombro()
 const CASA=[PASILLO,.2,-H]
 function* secar(){
  conchi.va(PASILLO,-1.42,-H);yield espera(conchi);conchi.mirar=[-2.9,1.05,-1.45];conchi.coge(1,[-2.90,1.07,-1.42],'vaso',{dur:.4,alto:.05});yield .42
  X.suena('bar:vaso',[-2.9,1,-1.42],{fuerza:.5});seca.visible=true;conchi.enMano(1,seca,{lejos:.066,hondo:.036,alto:-.050});conchi.enMano(0,trapo,{lejos:.10,hondo:.030,pie:false});trapo.scale.setScalar(.8);conchi.va(PASILLO,-.95,-H+.15)
  const c=[0,0,0];let f=0;const centro=()=>{const g=conchi.g;c[0]=conchi.u+.33*sin(g);c[1]=conchi.y+1.10;c[2]=conchi.v+.33*cos(g);return c}
  conchi.lleva(1,()=>{const q=centro();return [q[0]-.04*cos(conchi.g),q[1],q[2]+.06*sin(conchi.g)*-1]},{f:[-.55,.05,.8],n:[-.6,0,-.75],agarre:.74},{dur:.3})
  conchi.lleva(0,dt=>{f+=(dt||0)*9;const q=centro(),r=.028;return [q[0]+r*cos(f)*.6,q[1]+.045+r*sin(f),q[2]-.075+r*.4*cos(f)]},{f:[-.80,.05,.55],n:[-.3,-.2,-.9],agarre:.62},{dur:.3})
  conchi.mirar=()=>c;for(let i=0;i<3+random()*3;i++){X.suena('bar:trapo',[-2.7,1.2,-.95],{fuerza:.7,tono:.95+.1*random()});yield .62}
  // Lo mira al trasluz: ni una huella.
  conchi.lleva(1,()=>{const g=conchi.g;return [conchi.u+.30*sin(g),conchi.y+1.52,conchi.v+.30*cos(g)+.05]},{f:[-.3,.55,.75],n:[-.7,0,-.6],agarre:.74},{dur:.35});conchi.baja(0);conchi.q.hx=-.10;conchi.cara.cierra=.5;yield 1.1;conchi.cara.cierra=0;conchi.q.hx=0
  conchi.va(PASILLO,-1.42,-H);yield espera(conchi);conchi.coge(1,[-2.90,1.07,-1.42],'vaso',{dur:.35,alto:.04});yield .36;X.suena('bar:vaso',[-2.9,1,-1.42],{fuerza:.6,tono:1.08});seca.visible=false;conchi.baja(1);alHombro();conchi.mirar=null;yield .3}
 function* pasarElTrapo(){
  const v=-1.1+3.4*random();conchi.va(PASILLO,v,-H);yield espera(conchi);conchi.enMano(0,trapo,{lejos:.075,hondo:.022,pie:false});trapo.scale.setScalar(.9);let f=0
  conchi.q.tx=.30;conchi.lleva(0,dt=>{f+=(dt||0)*5.2;return [-3.02+.07*sin(f*1.0),1.172,v-.08+.17*cos(f)]},'pano',{dur:.4,alto:.05});conchi.mirar=[-3.1,1.1,v];for(let i=0;i<3;i++){X.suena('bar:trapo',[-3,1.1,v],{fuerza:.55,tono:.82});yield .75}
  conchi.q.tx=0;conchi.baja(0);yield .25;alHombro();conchi.mirar=null}
 function* cafe(){
  conchi.va(ATRAS,-.33,H);yield espera(conchi);conchi.mirar=[-1.6,1.1,-.33];conchi.lleva(0,[-1.72,1.10,-.31],'palo',{dur:.35});yield .4;conchi.q.ty=.18;X.suena('bar:cafe',[-1.5,1.1,-.3]);yield .3;conchi.q.ty=-.12;yield .25;conchi.q.ty=0
  conchi.lleva(1,[-1.62,1.04,-.02],'pinza',{dur:.4});yield 1.0;X.humo=1;X.suena('bar:vaporiza',[-1.5,1.1,-.3],{fuerza:.8});yield 1.5;X.humo=0
  conchi.coge(1,[-1.60,1.02,-.32],'pinza',{dur:.3});yield .32;tacita.visible=true;conchi.enMano(1,tacita,{lejos:.085,hondo:.02,pie:false,giro:[-H,0,0]});conchi.baja(0)
  conchi.lleva(1,()=>{const g=conchi.g;return [conchi.u+.30*sin(g)+.10*cos(g),conchi.y+1.10,conchi.v+.30*cos(g)-.10*sin(g)]},'bajo',{dur:.35});conchi.mirar=null;conchi.va(PASILLO,3.02,-H);yield espera(conchi)
  conchi.q.tx=.42;conchi.mirar=[-3.4,1.2,3.0];conchi.lleva(1,[-3.02,1.19,3.02],'bajo',{dur:.4,alto:.06});yield .42;suelta(tacita,[-3.12,barra.alto,3.02],.6);X.suena('bar:plato',[-3.1,1.1,3],{fuerza:.7,tono:1.15});conchi.baja(1);X.desliza(tacita,[-3.60,barra.alto,3.08],.5)
  if(!X.mudo)conchi.di(elige(['Su cortado, jefe.','Y van tres, señor Ramon.','Cortadito, y sin azúcar.']),{dur:1.9});conchi.q.tx=0;yield .9;R.baja=1;if(!X.mudo)ramon.di(elige(['Gràcies, maca.','Déu n’hi do, qué bien huele.','Que sean cuatro.']),{dur:1.7});yield 1.5;R.baja=0;conchi.mirar=null}
 function* mirarTele(){
  conchi.va(PASILLO,2.2+.8*random(),.75);yield espera(conchi);for(const s of [0,1])conchi.lleva(s,()=>{const g=conchi.g,k=s?1:-1;return [conchi.u+k*.235*cos(g)-.02*sin(g),conchi.y+.98,conchi.v-k*.235*sin(g)-.02*cos(g)]},'cadera',{dur:.4,polo:[1,-.1,-.5]});conchi.mirar=X.TELE;yield 3+3*random();conchi.baja(0);conchi.baja(1);conchi.mirar=null}
 // Con quien juega cerca, lo atiende; si no, va encadenando faenas.
 function* turno(){let antes='';for(;;){yield .6+1.4*random();const L=['secar','trapo','cafe','tele'].filter(n=>n!==antes&&!(n==='cafe'&&X.t-(conchi.ultimoCafe||-99)<45)),n=elige(L);antes=n;if(n==='cafe')conchi.ultimoCafe=X.t;yield* {secar,trapo:pasarElTrapo,cafe,tele:mirarTele}[n]()}}
 function* lectura(){agarra();for(;;){yield 5+7*random();if(R.baja>.3)continue
  // Pasa página, o se moja los labios con el cortado.
  R.hoja=1;X.suena('papelito',[ramon.u,1.3,ramon.v],{tono:.8,fuerza:.7});for(let u=0;u<1;){yield dt=>{u+=dt/.8;R.abre=.42+.85*sin(PI*min(1,u));return true}}R.abre=.42;R.hoja=0}}
 // La mirada de reojo: quien se acerca lo encuentra ya mirando por encima del diario.
 function tick(dt,cam,prisa=1){
  const q=X.yo,cerca=q&&Math.hypot(q[0]-ramon.u,q[2]-ramon.v)<2.6&&!X.mudo;R.mira+=((cerca?1:0)-R.mira)*(1-exp(-3*dt));R.sacude*=exp(-5*dt)
  const b=max(R.fijo||0,R.bajando||0);R.baja+=((b?1:0)-R.baja)*(1-exp(-4*dt));lee(dt)
  if(!ramon.mirando)ramon.mirar=R.mira>.5&&sin(ramon.t*.55)>.35?q&&[q[0],q[1]+1.05,q[2]]:()=>[diario.position.x+.10*sin(ramon.t*.9),diario.position.y+.06,diario.position.z]
  for(const o of todos)if(o.r.visible)o.tick(o===conchi?dt*prisa:dt,cam)}
 // Deja lo que tuviera entre manos, esté donde esté, y se queda para servir.
 function libera(){seca.visible=false;alHombro();for(const s of [0,1]){conchi.baja(s);conchi.carga[s]=null}for(const k in conchi.q)conchi.q[k]=0;for(const k in conchi.cara)conchi.cara[k]=k==='contenta'?.35:0;let p=tacita.parent;if(p!==I)suelta(tacita,[-3.60,barra.alto,3.08],.6);X.humo=0;conchi.mirar=null;R.baja=R.fijo=0;return conchi}
 return {conchi,ramon,paco,julian,todos,tacita,trapo,seca,diario,R,agarra,alHombro,libera,suelta,espera,turno,lectura,tick,CASA,
  limpia(){for(const o of todos){o.limpia();for(const k in o.cara)o.cara[k]=k==='contenta'?.35:0}seca.visible=false;alHombro();suelta(tacita,[-3.60,barra.alto,3.08],.6);R.abre=.42;R.fijo=R.bajando=0;R.baja=R.alto=R.reves=0;conchi.u=PASILLO;conchi.v=-1.42;conchi.g=conchi.G=-H;conchi.ruta=null;conchi.cara.cierra=0;conchi.r.visible=ramon.r.visible=true;ramon.silla=.725;ramon.sentado=1;ramon.u=ru+.02;ramon.v=rv;ramon.g=ramon.G=H+.30;ramon.y=SUELO;ramon.mirando=false;diario.visible=true}}
}
