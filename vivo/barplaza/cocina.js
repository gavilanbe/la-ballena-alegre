// Cómo prepara Conchi cada cosa: a la vista, con la herramienta que toca y sin parar de hablar. Cada pedido es un
// guion que se puede cortar en cualquier momento; donde pone `B.modo(…)` le toca a quien juega.
import * as T from 'three'
import {PASILLO} from './gente.js'
import {barra,BATE,PAJAS,GRIFO,PILA} from '../../barplaza-planta.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,exp,random}=Math,H=PI/2,A=barra.alto,W=barra.servicio,suave=u=>(u=max(0,min(1,u)))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k
export function crearCocina(X,B){
 const {conchi,ramon}=X.gente,{vj,v0,yo}=B,{vasos,chorros,humos}=vj,son=(id,q,o)=>X.suena(id,q,o),llega=()=>conchi.llego
 const de=new T.Vector3(),a=new T.Vector3(),suya=()=>X.yo&&[X.yo[0]+.05,X.yo[1]+.72,X.yo[2]]
 function* anda(v,g=-H){conchi.va(PASILLO,v,g);yield llega}
 // Algo que va llenándose con un chorro hasta que `f` diga basta.
 const cae=(c,f,desde,hasta)=>dt=>{const d=desde(),h=hasta(),fin=f(dt,c.avanza(dt,true,de.set(...d),a.set(...h)));return fin}
 const cierra=c=>dt=>{c.avanza(dt,false);return !c.malla.visible}
 // Con las dos manos libres y mirando a quien pide.
 const libre=()=>{conchi.baja(0);conchi.baja(1);for(const n in conchi.q)conchi.q[n]=0;conchi.mirar=suya}
 const MARCHANDO=[['¡Marchando!','¡Marchando, que es gerundio!','¡Oído barra!'],['¡Volando!','¡Eso está hecho!','¡Una de las buenas!']]
 const canta=q=>{conchi.di(q[random()*q.length|0],{dur:1.5});B.dicho=X.t}
 // Un vaso del escurridor, volteado al vuelo.
 function* cogeVaso(o,s=0){
  yield* anda(-1.34);conchi.mirar=[-2.9,1.02,-1.42];conchi.coge(s,[-2.90,W+.10,-1.42],'vaso',{dur:.26,alto:.05});yield .28;son('bar:vaso',[-2.9,1,-1.42]);o.muestra();const c=conchi.sostiene(s,o.g,{alto:o.h*.52,giro:[0,0,PI]})
  conchi.lleva(s,()=>[conchi.u-.40,1.42,conchi.v+.02],'vaso',{dur:.24});let u=0;yield dt=>{u+=dt/.30;c.giro[2]=PI*(1-suave(u));return u>=1};c.giro[2]=0}
 // ── Horchata: del grifo del depósito, con pajita, y a la otra punta de la barra ──
 function* horchata(){
  const o=vasos.horchata,[gu,gy,gv]=GRIFO,c=chorros.horchata,p=vj.suelta;let baja=0;B.plano([-4.62,1.72,-.30],[-2.90,1.18,-1.16],44);canta(['¡Horchata fresquita, marchando!','¡Una de xufa, marchando!']);yield* cogeVaso(o)
  // Bajo el grifo, el vaso en la mano; y mientras cae lo aleja, para que el chorro se estire. Ni mira.
  conchi.va(PASILLO,-.46,-H);conchi.mirar=[gu,gy-.05,gv];B.plano([-3.74,1.50,-.02],[-2.84,1.24,-.55],43,false,3.6);conchi.coge(0,()=>[gu,gy-.018-o.h*.48-baja,gv],'vaso',{dur:.42});conchi.coge(1,[gu,gy+.112,gv-.012],'palo',{dur:.40,alto:.05});yield llega;yield .20
  conchi.q.tx=.10;son('bar:grifo',GRIFO);o.liq.espuma=.03;let t=0
  yield cae(c,(dt,va)=>{t+=dt;baja=.150*suave(t/.42)*(1-suave((o.liq.nivel-.45)/.45));if(t>.35&&conchi.mirar!==suya){conchi.mirar=suya;conchi.cara.sesga=.5;conchi.cara.contenta=.8}if(va){o.liq.nivel+=dt*.74;o.liq.mece(.05,random()*6);o.liq.espuma=min(.09,o.liq.espuma+dt*.05)}o.cristal.material.vaho.value=o.liq.nivel;return o.liq.nivel>.95},()=>GRIFO,()=>[o.g.position.x,o.g.position.y+o.nivelY,o.g.position.z])
  guionSuelto(cierra(c));conchi.baja(1);conchi.cara.sesga=0;conchi.cara.contenta=.35;son('bar:palanca',GRIFO,{fuerza:.5});yield .10
  // La pajita, de camino: la primera que sale del bote, y adentro.
  conchi.q.tx=0;conchi.va(PASILLO,-1.54,-H);conchi.lleva(0,()=>[conchi.u-.34,1.27,conchi.v-.08],'vaso',{dur:.30});B.plano([-4.32,1.62,-1.50],[-2.80,1.29,-1.55],40,false,3.4);yield()=>conchi.v<-1.12||conchi.llego
  conchi.q.tx=.14;conchi.coge(1,[-3.17,A+.215,PAJAS],'pinza',{dur:.28,alto:.06});yield llega;yield .06;p.muestra(o);conchi.sostiene(1,p.g,{alto:.20});son('bar:papel',[-3.17,1.2,PAJAS],{fuerza:.5,tono:1.5});conchi.q.tx=0;const q=o.g.position
  conchi.mirar=()=>[q.x,q.y+.12,q.z];conchi.coge(1,()=>[q.x+.012,q.y+.33,q.z],'pinza',{dur:.26,alto:.05});yield .27;conchi.coge(1,()=>[q.x+.012,q.y+.215,q.z],'pinza',{dur:.11});yield .12;conchi.deja(1);p.esconde();o.pajita();o.liq.mece(.3,1);son('bar:vaso',q.toArray(),{fuerza:.35,tono:1.3});conchi.baja(1)
  yield* lanza(o);libre();yield* B.modo(B.toma.pajita(o))}
 // El vaso por la barra: de un golpe en el acero, apunta con un ojo… y zas.
 function* lanza(o){
  conchi.va(PASILLO,-1.76,-H);conchi.mirar=suya;conchi.cara.cierra=.25;conchi.cara.contenta=.9;conchi.di(elige(['¡Ahí te va!','¡Cógelo al vuelo!','¡Ojo, que resbala!','¡Va para allá!']),{dur:1.2,clase:'grito'});yo.mira(-3.0,.45);yo.vista=()=>[conchi.u,1.5,conchi.v]
  conchi.q.tx=.44;conchi.coge(0,[-3.20,A+o.h*.5,-1.78],'vaso',{dur:.26,alto:.05});yield .27;son('bar:clonc',[-3.2,1.12,-1.78],{fuerza:.8});yield .10;conchi.coge(0,[-3.17,A+o.h*.5,-2.06],'vaso',{dur:.28});yield .38
  conchi.cara.cierra=0;conchi.cara.aprieta=.5;conchi.coge(0,[-3.27,A+o.h*.5,-1.70],'vaso',{dur:.11});yield .08;conchi.deja(0);o.g.rotation.set(0,0,0);son('bar:roza',[-3.3,1.12,-1.7]);const g=B.modo(B.toma.vuelo(o));guionSuelto(function*(){yield .16;conchi.baja(0);conchi.q.tx=0;conchi.cara.aprieta=0;conchi.cara.contenta=.35}());yield* g}
 // ── Granizado: el vaso te lo da ella; la palanca es tuya ──
 function* granizado(){
  const o=vasos.granizado,g=o.g,h=o.h/2,C=[-2.88,1.34,.88];B.plano([-4.42,1.74,.22],[-2.92,1.26,.78],46);canta(['¡Granizado, marchando!','¡Con este calor, lo mejor!']);yield* anda(.98)
  // Un vaso de la pila, dos vueltas en el aire y plantado en la barra.
  const pone=(y,w)=>{g.rotation.set(0,0,w);g.position.set(C[0]+sin(w)*h,y-cos(w)*h,C[2])}
  conchi.mirar=[PILA[0],1.24,PILA[1]];conchi.q.tx=.22;conchi.coge(0,[PILA[0],A+.17,PILA[1]],'vaso',{dur:.26,alto:.05});yield .27;son('bar:vaso',[PILA[0],1.2,PILA[1]],{fuerza:.6,tono:.62});o.muestra();const c=conchi.sostiene(0,g,{alto:h,giro:[0,0,PI]});conchi.q.tx=0;conchi.coge(0,C,'vaso',{dur:.22,alto:.03});yield .23
  conchi.deja(0);conchi.coge(0,[C[0],C[1]+.09,C[2]],'abierta',{dur:.09});son('bar:vuelo',C);let u=0;conchi.mirar=()=>[g.position.x,g.position.y+.05,g.position.z];yield dt=>{u=min(1,u+dt/.56);pone(C[1]+.40*4*u*(1-u),PI+PI*5*u);if(u>.3&&u-dt/.56<=.3)conchi.coge(0,C,'vaso',{dur:.16});return u>=1};son('bar:agarra',C,{tono:.8});g.rotation.set(0,0,0);conchi.sostiene(0,g,{alto:h});c.giro[2]=0
  conchi.mirar=suya;conchi.cara.contenta=.9;conchi.q.tx=.36;conchi.coge(0,[-3.24,A+h,.95],'vaso',{dur:.24});yield .25;conchi.deja(0);g.rotation.set(0,0,0);son('bar:clonc',[-3.2,1.12,.95],{fuerza:.6,tono:.75});conchi.di(elige(['Sírvete tú, que ya llegas.','La palanca es tuya. Con cuidado…','Limón o fresa. O a medias.']),{dur:2});son('bar:roza',[-3.4,1.12,.95],{fuerza:.5});X.desliza(g,[-3.62,A,.92],.40);yield .30;conchi.baja(0);conchi.q.tx=0;conchi.cara.contenta=.35
  yield* B.modo(B.toma.palancas(o));yield* B.modo(B.toma.pajita(o))}
 // ── Batido: leche, cacao a ojo y tú al botón. Con la tapa puesta, a ser posible ──
 // Quien vierte pone el pico justo encima de donde cae: `pico` [delante, arriba] contado desde donde se coge la cosa.
 const sobre=(c,[pz,py],donde,alto)=>()=>{const t=c.giro[0],r=conchi.g+c.giro[1],f=py*sin(t)+pz*cos(t),q=donde();return [q[0]-sin(r)*f,q[1]+alto-py*cos(t)+pz*sin(t),q[2]-cos(r)*f]}
 // Algo que sale de debajo del mostrador y algo que vuelve allí.
 function* saca(s,m,alto,giro=[0,0,0]){conchi.q.baja=.30;conchi.q.tx=.30;const v=conchi.v+(s?.14:-.14);conchi.mirar=[-2.72,.6,v];conchi.lleva(s,[-2.72,.62,v],'vaso',{dur:.24});yield .30;m.visible=true;const c=conchi.sostiene(s,m,{alto,giro});conchi.q.baja=0;conchi.q.tx=.06;son('bar:vaso',[-2.7,.9,v],{fuerza:.5,tono:.8});return c}
 function* mete(s,m,alto){const p=m.position;conchi.mirar=()=>[p.x,p.y+alto,p.z];conchi.q.tx=.16;conchi.coge(s,[p.x,p.y+alto,p.z],'vaso',{dur:.24});yield .25;conchi.sostiene(s,m,{alto});conchi.q.tx=.24;conchi.q.baja=.26;conchi.lleva(s,[-2.72,.62,p.z],'vaso',{dur:.28,alto:.06});yield .30;conchi.deja(s);m.visible=false;conchi.q.baja=0;conchi.q.tx=0;son('bar:plato',[-2.7,.7,p.z],{fuerza:.3})}
 function* batido(){
  const {jarra,leche,cacao}=vj,o=vasos.batido,q=jarra.g.position,casa=jarra.casa,G=o.g.position,V=BATE-.04,TAPA=[-2.90,W+.012,V-.40],cima=()=>[q.x,q.y+.012+jarra.liq.nivel*.170,q.z],alGolpe=[q.x,1.4,q.z],tapon=()=>[q.x,q.y+.232,q.z],busca={si:false};let u=0
  B.plano([-3.52,1.70,.74],[-2.94,1.25,V+.02],44);canta(['¡Batido de cacao, marchando!','¡Un turbo de cacao, oído!']);jarra.liq.tinta('#f4ecdd','#efe6d4');B.boton(null);conchi.mirar=()=>[q.x,q.y+.15,q.z];yield* anda(V)
  // Fuera la tapa, y la jarra con ella: aquí se llena a gusto.
  conchi.q.tx=.42;conchi.coge(0,tapon,'pinza',{dur:.28,alto:.05});conchi.coge(1,[q.x,q.y+.10,q.z],'vaso',{dur:.30,alto:.03});yield .31;const j=conchi.sostiene(1,jarra.g,{alto:.10,giro:[0,.5+H,0]});conchi.sostiene(0,jarra.tapa,{alto:.034});son('bar:clonc',alGolpe,{fuerza:.35,tono:1.4})
  conchi.q.tx=.08;conchi.coge(1,[-2.88,1.20,V+.09],'vaso',{dur:.38,alto:.04});conchi.coge(0,[TAPA[0],TAPA[1]+.05,TAPA[2]],'pinza',{dur:.34,alto:.06});yield dt=>{u+=dt/.38;j.giro[1]=mez(.5+H,PI,suave(u));return u>=1};conchi.deja(0,TAPA,.4);son('bar:plato',TAPA,{fuerza:.3})
  // La leche, de debajo del mostrador, desde bien arriba.
  const l=yield* saca(0,leche,.095,[0,H,0]);conchi.mirar=()=>[q.x,q.y+.12,q.z];conchi.coge(0,sobre(l,[0,.120],()=>[q.x,q.y+.198,q.z-.010],.115),'vaso',{dur:.44,alto:.05});u=0;yield dt=>{u+=dt/.46;l.giro[0]=1.95*suave(u*1.05);return u>=1}
  const pico=()=>{leche.updateWorldMatrix(true,false);a.set(0,.215,0).applyMatrix4(leche.matrixWorld);cosasLocal(a);return [a.x,a.y,a.z]},c=chorros.leche;let s=0
  yield cae(c,(dt,va)=>{if((s-=dt)<0){s=.8;son('bar:leche',alGolpe)}if(va){jarra.liq.nivel+=dt*.42;jarra.liq.mece(.06,random()*6)}return jarra.liq.nivel>.52},pico,cima)
  guionSuelto(cierra(c));conchi.coge(0,[-2.78,W+.095,V-.24],'vaso',{dur:.32,alto:.05});u=0;yield dt=>{u+=dt/.32;l.giro[0]=1.95*(1-suave(u*1.4));return u>=1};conchi.deja(0,[-2.78,W,V-.24],0);son('bar:clonc',[-2.8,.95,V],{fuerza:.5})
  // El cacao, a ojo.
  const k=yield* saca(0,cacao,.07,[0,H,0]);conchi.mirar=()=>[q.x,q.y+.15,q.z];conchi.coge(0,()=>[q.x,q.y+.318,q.z-.050],'vaso',{dur:.34,alto:.03});yield .35
  for(const [i,f] of ['Una…','dos…','y otra, que no nos ve nadie.'].entries()){conchi.di(f,{dur:i>1?1.5:.7});u=0;yield dt=>{u+=dt/.26;k.giro[0]=2.15*sin(PI*min(1,u));return u>=.5};son('bar:polvo',alGolpe);X.motas([q.x,q.y+.255,q.z+.004],{n:14,color:['#6d3d22','#8a5434','#54301c'],vel:.06,sube:-.3,cae:2.6,dur:.34,tam:.011,suave:0,ancho:.022});jarra.liq.nivel+=.03;jarra.liq.mece(.25,i);const m=(i+1)/3;jarra.liq.tinta(new T.Color('#f4ecdd').lerp(new T.Color('#b98a63'),m*.55),new T.Color('#efe6d4').lerp(new T.Color('#8a5a3a'),m*.65));yield dt=>{u+=dt/.26;k.giro[0]=2.15*sin(PI*min(1,u));return u>=1};k.giro[0]=0}
  conchi.coge(0,[-2.78,W+.07,V-.10],'vaso',{dur:.26});yield .27;conchi.deja(0,[-2.78,W,V-.10],0);conchi.baja(0)
  // La jarra, a su motor. Y ahora, ¿dónde estaba la tapa? El botón, mientras, ahí sigue.
  conchi.q.tx=.42;conchi.coge(1,[casa.x,casa.y+.10,casa.z],'vaso',{dur:.36,alto:.05});u=0;yield dt=>{u+=dt/.38;j.giro[1]=mez(PI,.5+H,suave(u));return u>=1};conchi.deja(1,casa.toArray(),.5);son('bar:clonc',alGolpe,{fuerza:.7});conchi.baja(1);conchi.q.tx=0;busca.si=true;B.boton(busca)
  conchi.di(elige(['¿Y la tapa? ¿Dónde he puesto la tapa?','La tapa… ¿Y la tapa?','¿Alguien ha visto la tapa?']),{dur:1.7});u=0;const VE=[[-2.7,.8,V+.9],[-1.6,1.1,V+.2],[-2.7,.8,V-1.1]];yield dt=>{u+=dt;if(!B.salpicando){conchi.mirar=VE[min(2,u/.55|0)];conchi.q.hy=.12*sin(u*6)}return u>1.7&&!B.salpicando}
  // Donde siempre: delante de sus narices. La mano encima, por si acaso.
  busca.si=false;conchi.q.hy=0;conchi.mirar=TAPA;conchi.q.tx=.10;conchi.coge(0,[TAPA[0],TAPA[1]+.034,TAPA[2]],'pinza',{dur:.24});yield .26;conchi.sostiene(0,jarra.tapa,{alto:.034});conchi.mirar=()=>[q.x,q.y+.2,q.z];conchi.va(-2.57,V,-H);conchi.q.tx=.53;conchi.q.salto=.09;conchi.coge(0,tapon,'mesa',{dur:.32,alto:.06});yield .33;tapada();son('bar:clonc',alGolpe,{fuerza:.6,tono:1.2});conchi.coge(1,()=>[q.x+.028,q.y+.224,q.z+.010],'mesa',{dur:.26,alto:.03});conchi.coge(0,()=>[q.x+.070,A+.115,q.z-.060],'mesa',{dur:.24})
  conchi.mirar=suya;conchi.di(B.salpicado?elige(['Ahora sí. Con tapa. Dale.','Segunda parte: con la tapa puesta.']):elige(['¡Dale al botón, con ganas!','Yo aguanto la tapa. ¡Dale!','¡Tuyo es el botón, artista!']),{dur:1.7})
  yield* B.modo(B.toma.licua(o))
  // Del jarro al vaso, con su chorro gordo.
  conchi.va(PASILLO,V,-H);conchi.q.salto=0;conchi.q.tx=.44;B.boton(null);B.plano([-3.60,1.60,.84],[-3.04,1.28,V-.24],42);conchi.mirar=()=>[q.x,q.y+.1,q.z];conchi.coge(0,tapon,'pinza',{dur:.22});conchi.coge(1,[q.x,q.y+.10,q.z],'vaso',{dur:.24});yield .25;conchi.sostiene(0,jarra.tapa,{alto:.034});conchi.coge(0,[TAPA[0],TAPA[1]+.05,TAPA[2]],'pinza',{dur:.28,alto:.05});const w=conchi.sostiene(1,jarra.g,{alto:.10,giro:[0,.5+H,0]});conchi.q.tx=.20;conchi.coge(1,[-2.98,A+.24,V+.10],'vaso',{dur:.34});yield .30;conchi.deja(0,TAPA,.4)
  yield* saca(0,o.g,o.h*.55);o.muestra();const D=[-3.12,A,V-.30];conchi.q.tx=.38;conchi.mirar=D;conchi.coge(0,[D[0],D[1]+o.h*.55,D[2]],'vaso',{dur:.32,alto:.06});yield .33;conchi.deja(0,D,0);son('bar:clonc',D,{fuerza:.5});conchi.baja(0)
  w.giro[0]=.02;conchi.coge(1,sobre(w,[.066,.096],()=>[G.x,G.y+o.h,G.z+.004],.050),'vaso',{dur:.40,alto:.04});u=0;yield dt=>{u+=dt/.44;w.giro[1]=mez(.5+H,3*H,suave(u*1.3));w.giro[0]=1.12*suave(u*1.2-.2);inclina(jarra,w.giro[0]);return u>=1}
  const labio=()=>{jarra.g.updateWorldMatrix(true,false);a.set(0,.196,.066).applyMatrix4(jarra.g.matrixWorld);cosasLocal(a);return [a.x,a.y,a.z]},b=chorros.batido;son('bar:leche',alGolpe,{tono:.72});yield cae(b,(dt,va)=>{w.giro[0]=min(1.72,w.giro[0]+dt*.36);inclina(jarra,w.giro[0]);if(va){o.liq.nivel+=dt*.66;o.liq.mece(.05,random()*6);jarra.liq.nivel=max(.03,jarra.liq.nivel-dt*.42)}return o.liq.nivel>.93},labio,()=>[G.x,G.y+o.nivelY,G.z])
  o.liq.espuma=.16;o.liq.burbujas=.5;guionSuelto(cierra(b));conchi.coge(1,[casa.x,casa.y+.10,casa.z],'vaso',{dur:.40,alto:.04});u=0;yield dt=>{u+=dt/.42;const x=suave(u);w.giro[0]*=1-suave(u*1.4);w.giro[1]=mez(3*H,.5+H,x);inclina(jarra,w.giro[0]);return u>=1};conchi.deja(1,casa.toArray(),.5);jarra.ax=jarra.az=0;son('bar:clonc',alGolpe,{fuerza:.4});conchi.baja(1)
  conchi.mirar=()=>[G.x,G.y+.1,G.z];conchi.coge(0,[G.x,A+.09,G.z],'vaso',{dur:.22});yield .23;son('bar:roza',[-3.4,1.12,1.4],{fuerza:.5});conchi.di(elige(['Con su espumita.','Este es de los buenos.','A tu salud, cielo.']),{dur:1.5});conchi.mirar=suya;conchi.q.tx=.34;X.desliza(o.g,[-3.63,A,v0+.02],.46);conchi.coge(0,()=>[max(-3.24,G.x+.02),A+.09,G.z+.03],'vaso',{dur:.05});yield .26;libre();yield .1
  // Mientras se bebe, ella recoge: la tapa a su sitio y lo demás, debajo.
  B.guarda=true;guionSuelto(function*(){try{yield .5;yield* mete(0,leche,.095);yield* mete(0,cacao,.07);conchi.mirar=TAPA;conchi.coge(0,[TAPA[0],TAPA[1]+.034,TAPA[2]],'pinza',{dur:.24});yield .25;conchi.sostiene(0,jarra.tapa,{alto:.034});conchi.q.tx=.40;conchi.mirar=()=>[q.x,q.y+.2,q.z];conchi.coge(0,tapon,'pinza',{dur:.32,alto:.06});yield .33;tapada();jarra.liq.nivel=0;son('bar:clonc',alGolpe,{fuerza:.35,tono:1.3});libre()}finally{B.guarda=false}}())
  yield* B.modo(B.toma.trago(o))}
 const tapada=()=>{const {jarra}=vj;conchi.deja(0);jarra.g.add(jarra.tapa);jarra.tapa.position.set(0,.198,0);jarra.tapa.rotation.set(0,0,0)}
 const inclina=(j,g)=>{j.ax=0;j.az=-min(.95,Math.tan(min(1.25,g)))*9.8}
 const cosasLocal=v=>X.cosas.I.worldToLocal(v)
 // ── Bikini: pan, jamón, queso y plancha. Tú dices cuándo ──
 function* bikini(){
  const {bikini:b,espatula:e,cuchillo:k,plato:p,prensa:r}=vj,g=b.g,P=[-2.92,W+.206,1.12];B.plano([-3.78,1.84,.54],[-2.86,1.21,1.16],46);canta(['¡Bikini, marchando!','¡Un bikini bien planchado!']);b.junta();b.dora(0,0);yield* anda(1.12);conchi.mirar=[-2.7,.6,1.3]
  conchi.q.baja=.30;conchi.q.tx=.34;conchi.lleva(0,[-2.72,.62,1.20],'bajo',{dur:.26});yield .34;g.visible=true;const c=conchi.sostiene(0,g,{alto:-.012});conchi.q.baja=0;conchi.q.tx=.12;conchi.mirar=()=>[g.position.x,g.position.y,g.position.z];conchi.coge(0,[-2.86,1.36,1.14],'bajo',{dur:.36});yield .40
  // Una voltereta en el aire, que para eso es su bar.
  const vuelo=function*(n,al){conchi.deja(0);const y0=g.position.y,x0=g.position.x,z0=g.position.z;let u=0;son('bar:vuelo',[x0,y0,z0]);yield dt=>{u=min(1,u+dt/.52);g.position.set(mez(x0,P[0],u),mez(y0,P[1],u)+.34*4*u*(1-u),mez(z0,P[2],u));g.rotation.set(0,.3,n*PI*2*u);return u>=1};g.rotation.set(0,.3,0);g.position.set(...P);son('bar:plancha',P);X.motas([P[0],P[1]+.02,P[2]],{n:12,color:['#ffffff','#ffe9b8'],vel:.5,sube:.7,cae:3.4,dur:.35,tam:.009,suave:0,ancho:.10});al?.()}
  yield* vuelo(1);humos.plancha.malla.position.set(P[0],P[1]+.02,P[2]);B.humea=.45;conchi.baja(0)
  // La prensa: con todo el peso.
  conchi.coge(1,[-2.80,.994,1.52],'palo',{dur:.22});yield .23;conchi.sostiene(1,r,{alto:.064});conchi.coge(1,[P[0],P[1]+.20,P[2]],'palo',{dur:.28});yield .29;conchi.coge(1,[P[0],P[1]+.045+.064,P[2]],'palo',{dur:.10});yield .10;son('bar:aprieta',P);conchi.q.ty=0;conchi.q.tx=.36;conchi.cara.aprieta=.5;B.humea=1;let s=0,u=0
  yield dt=>{u+=dt;if((s-=dt)<0){s=.85;son('bar:aprieta',P,{fuerza:.7,tono:.95+.1*random()})}b.dora(b.medios[0].m.dora.value,min(1.0,u*.85));conchi.q.ty=.012*sin(u*9);g.scale.y=1-.16*min(1,u*3);return u>1.35};conchi.cara.aprieta=0;conchi.q.tx=.12;conchi.coge(1,[-2.80,.994,1.52],'palo',{dur:.30,alto:.12});yield .31;conchi.deja(1,[-2.80,.930,1.52],.3);conchi.baja(1)
  // La espátula, y a darle la vuelta.
  conchi.coge(0,[-2.94,.985,.66],'palo',{dur:.24});yield .25;const f=conchi.sostiene(0,e,{alto:.03,giro:[-.15,0,0]});conchi.coge(0,[P[0]+.23,P[1]+.045,P[2]],'palo',{dur:.26,alto:.04});yield .28;son('bar:espuma',P,{fuerza:.6});g.scale.y=.90;u=0;const x0=g.position.y;son('bar:vuelo',P);conchi.coge(0,[P[0]+.20,P[1]+.17,P[2]],'palo',{dur:.10});yield dt=>{u=min(1,u+dt/.44);g.position.y=P[1]+.045*sin(PI*u)+.26*4*u*(1-u);g.rotation.set(0,.3,-PI*u);return u>=1};g.rotation.set(0,.3,0);g.position.set(...P);b.dora(1.0,0);son('bar:plancha',P);conchi.lleva(0,()=>[conchi.u-.34,1.22,conchi.v+.22],'palo',{dur:.25});conchi.mirar=suya;conchi.di(elige(['Tú me dices cuándo.','Avisa cuando esté doradito.','Cuando huela a gloria, avisa.']),{dur:1.7})
  yield* B.modo(B.toma.punto(b))
  // Fuera, al plato, y de un tajo en diagonal.
  conchi.mirar=()=>[g.position.x,g.position.y,g.position.z];conchi.coge(0,[P[0]+.20,P[1]+.035,P[2]],'palo',{dur:.16});yield .17;B.humea=0;conchi.lleva(1,[-2.72,.66,1.34],'bajo',{dur:.2});yield .22;p.visible=true;conchi.sostiene(1,p,{alto:.004});conchi.q.tx=.34;conchi.coge(1,[-3.18,A+.012,v0+.06],'bajo',{dur:.30,alto:.06});yield .31;conchi.deja(1,[-3.24,A,v0],0);conchi.baja(1);son('bar:plato',[-3.24,1.12,v0],{fuerza:.6});u=0;conchi.coge(0,()=>[g.position.x+.20,g.position.y+.035,g.position.z],'palo',{dur:.05});yield dt=>{u=min(1,u+dt/.40);const w=suave(u);g.position.set(mez(P[0],-3.24,w),mez(P[1],A+.0085,w)+.15*4*w*(1-w),mez(P[2],v0,w));return u>=1};son('bar:plato',[-3.24,1.13,v0],{fuerza:.5,tono:.9});conchi.coge(0,[-2.94,.985,.66],'palo',{dur:.26});yield .27;conchi.deja(0,[-3.02,.932,.82],2.6)
  conchi.coge(0,[-2.78,.96,.72],'palo',{dur:.12});yield .13;const d=conchi.sostiene(0,k,{alto:0,giro:[0,PI/4+.3,0]});conchi.q.tx=.34;conchi.coge(0,[-3.16,A+.17,v0+.08],'palo',{dur:.26});yield .30;conchi.coge(0,[-3.19,A+.040,v0+.05],'palo',{dur:.08});yield .08;son('bar:corta',[-3.24,1.13,v0]);M_golpe(.007);X.motas([-3.24,A+.05,v0],{n:12,color:['#e0a24a','#fff0c8','#b9793a'],vel:.5,sube:.6,cae:3,dur:.4,tam:.006,suave:0,ancho:.07});b.medios.forEach(q=>X.M.anima(.22,w=>{const z=1-(1-w)**2;q.x.position.set(q.s*.010*z,0,q.s*.010*z)}));yield .22
  conchi.coge(0,[-2.80,.99,.76],'palo',{dur:.28,alto:.06});humos.plato.malla.position.set(0,.05,0);p.add(humos.plato.malla);B.humeaPlato=.9;g.position.set(0,.0085,0);p.add(g);son('bar:roza',[-3.4,1.12,v0],{fuerza:.45});X.desliza(p,[-3.58,A,v0],.46);yield .29;conchi.deja(0,[-2.78,.936,.72],1.9);k.rotation.set(0,1.9,H);libre();conchi.di(B.toque>1.25?'Con su punto… de carbón.':B.toque<.45?'Blanquito, como tú lo has pedido.':elige(['¡Dorado como tú en agosto!','Eso es un señor bikini.','Cuidado, que el queso quema.']),{dur:1.9});yield .2
  yield* B.modo(B.toma.bocados(b,p))}
 const M_golpe=k=>X.M.golpe(k)
 // ── De la vitrina: un par de cucharonazos y para ti ──
 // El hueco entre la plancha y la batidora: ahí se remata lo de la vitrina, sin pasar los brazos por encima de la plancha caliente.
 // De puntillas llega mejor y no se balancea, que echando la salsa se nota.
 const HUECO=1.55,remata=function*(){conchi.v=1.22;B.plano([-3.84,1.77,.82],[-3.00,1.21,1.52],44);conchi.mirar=[-3.24,1.16,HUECO];conchi.va(-2.55,1.60,-H);yield llega;conchi.q.tx=.44;conchi.q.talones=1}
 function* bravas(){
  const c=vj.cazuela,v=-3.92;B.plano([-3.46,1.82,-2.96],[-2.70,1.27,-3.86],43);canta(['¡Una de bravas, marchando!','¡Bravas! ¡Y que piquen!']);conchi.v=-3.5;yield* anda(v);yield* llenaDe(c,[-3.20,1.24,-3.98],vj.patatas,B.toma.sirveBravas)
  // La salsa, en zigzag.
  yield* remata();conchi.coge(1,[-3.22,A+.045,HUECO+.03],'bajo',{dur:.28});yield .30;conchi.deja(1,[-3.24,A,HUECO],0);son('bar:plato',[-3.24,1.13,HUECO]);humos.plato.malla.position.set(0,.05,0);c.add(humos.plato.malla);B.humeaPlato=1
  // El bote, con la izquierda y tumbado hacia su lado: así ni el brazo ni él le tapan la cara. La otra sujeta la cazuela.
  conchi.lleva(1,[-2.72,.62,1.78],'vaso',{dur:.22});conchi.coge(0,[-3.150,A+.030,HUECO-.055],'mesa',{dur:.30,alto:.04});conchi.q.baja=.10;yield .24;conchi.q.baja=0;const bote=vj.bote;bote.visible=true;const s=conchi.sostiene(1,bote,{alto:.08,giro:[0,-1.2,0]});conchi.q.tx=.50;conchi.coge(1,[-3.19,A+.24,HUECO+.10],'vaso',{dur:.30});yield .31;let u=0;yield dt=>{u+=dt/.18;s.giro[0]=2.4*suave(u);return u>=1};son('bar:chas',[-3.2,1.2,HUECO],{fuerza:.8,tono:.8});const salsa=chorros.salsa;u=0;conchi.lleva(1,()=>[-3.19+.034*cos(u*15),A+.24,HUECO+.10+.050*sin(u*7.5)],'vaso',{dur:.1})
  yield dt=>{u+=dt;bote.updateWorldMatrix(true,false);a.set(0,.172,0).applyMatrix4(bote.matrixWorld);cosasLocal(a);const x=.036*cos(u*15),z=.036*sin(u*7.5);salsa.avanza(dt,true,a,de.set(c.position.x+x,A+.045,c.position.z+z));B.toma.salsea(dt,x,z,u>.7);return u>1.02};B.toma.salsea(1,0,0,true);guionSuelto(cierra(salsa));son('bar:chas',[-3.2,1.2,HUECO],{fuerza:.6});u=0;yield dt=>{u+=dt/.16;s.giro[0]=2.4*(1-suave(u));return u>=1};conchi.lleva(1,[-2.72,.70,1.78],'vaso',{dur:.24});yield .25;conchi.deja(1);bote.visible=false
  conchi.coge(0,[-3.13,A+.03,HUECO+.03],'mesa',{dur:.18});yield .19;son('bar:roza',[-3.4,1.12,v0],{fuerza:.45});X.desliza(c,[-3.668,A,v0],.42);yield .2;libre();conchi.di(elige(['Sopla, que vienen ardiendo.','Pican lo justo. Lo justo para mí.','Y el palillo, que no se tira al suelo.']),{dur:1.9});yield .24;yield* B.modo(B.toma.bravas(c))}
 // ── El servilletero: te lo acerca de un empujón ──
 function* papel(){
  const S=vj.serv,p=S.position,g0=S.rotation.y;B.plano([-4.02,1.84,.16],[-2.86,1.27,.98],46);canta(['¿Una servilleta? Suerte con eso.','Toma, toma. Coge las que quieras.','Una, dices. Ya.']);yield* anda(.82);conchi.mirar=()=>[p.x,p.y+.06,p.z];conchi.q.tx=.52;conchi.coge(1,()=>[max(-3.24,p.x+.07),A+.06,p.z-.02],'mesa',{dur:.28,alto:.04});yield .29
  son('bar:roza',p.toArray(),{fuerza:.8,tono:.8});const x0=p.x,z0=p.z;X.M.anima(.46,k=>{const f=1-(1-k)**2;p.set(mez(x0,-3.665,f),A,mez(z0,1.40,f));S.rotation.y=mez(g0,-H-.15,f)});yield .34;libre();yield .06
  yield* B.modo(B.toma.papel());B.corta()}
 function* llenaDe(c,q,montones,sirve){
  yield* saca(1,c,-.012);conchi.mirar=[q[0],q[1]-.05,q[2]];conchi.lleva(1,()=>[conchi.u-.31,1.20,conchi.v+.17],'bajo',{dur:.2});const m=vj.cucharon;conchi.q.tx=.34
  for(let i=0;i<2;i++){conchi.lleva(0,[q[0]+.16,q[1]+.02,q[2]],'palo',{dur:.22});yield .24;if(!i){m.visible=true;conchi.sostiene(0,m,{alto:0,giro:[.25,0,0]})}son('bar:cucharon',q);conchi.lleva(0,()=>[conchi.u-.31,1.36,conchi.v+.11],'palo',{dur:.26,alto:.04});yield .28;sirve(i);son('bar:pincha',[conchi.u-.3,1.2,conchi.v],{fuerza:.6});yield .10}
  conchi.lleva(0,[q[0]+.16,q[1]+.02,q[2]],'palo',{dur:.2});yield .2;conchi.deja(0);m.visible=false;conchi.baja(0);conchi.q.tx=0;yield .08}
 function* aceitunas(){
  const c=vj.platillo;B.plano([-3.46,1.82,-2.59],[-2.70,1.27,-3.49],43);canta(['¡Aceitunas! De las que se escupen.','¡Marchando unas aceitunas!']);conchi.v=-3.24;yield* anda(-3.55);yield* llenaDe(c,[-3.20,1.24,-3.615],vj.olivas,B.toma.sirveOlivas)
  yield* remata();conchi.coge(1,[-3.22,A+.035,HUECO+.03],'bajo',{dur:.28});yield .30;conchi.deja(1,[-3.24,A,HUECO],0);son('bar:plato',[-3.24,1.13,HUECO]);conchi.coge(1,[-3.13,A+.03,HUECO+.03],'mesa',{dur:.16});yield .17;son('bar:roza',[-3.4,1.12,v0],{fuerza:.45});X.desliza(c,[-3.672,A,v0+.05],.42);yield .22
  // El vasito para los huesos. Cada vez, un poco más lejos.
  conchi.baja(1);conchi.lleva(0,[-2.72,.70,1.52],'vaso',{dur:.2});yield .22;const d=vj.diana;d.visible=true;conchi.sostiene(0,d,{alto:.045});conchi.coge(0,[-3.22,A+.045,1.46],'vaso',{dur:.28});yield .29;conchi.deja(0,[-3.24,A,1.46],0);son('bar:clonc',[-3.2,1.1,1.46],{fuerza:.5});conchi.di(elige(['Y los huesos, al vaso. Si llegan.','El récord de huesos lo tengo yo.','A ver esa puntería.']),{dur:1.9});yield* mueveDiana(0);libre();yield* B.modo(B.toma.olivas(c))}
 const SITIOS=[[-3.62,-.12],[-3.61,-.48],[-3.56,-.80],[-3.50,-1.20],[-3.56,-1.74]]
 // Mientras masticas, ella va y te lo aleja: cuando vuelves a mirar, ahí está con cara de no haber sido.
 function* mueveDiana(i){const [u,v]=SITIOS[min(i,4)];let ya=false;if(i){conchi.va(PASILLO,v+.10,-H);conchi.mirar=()=>[u,A+.05,v];Object.assign(conchi.cara,{contenta:.5,ceja:.4});yield .45}son('bar:roza',[u,1.12,v],{fuerza:.4});X.desliza(vj.diana,[u,A,v],.5,()=>ya=true);yield()=>ya;Object.assign(conchi.cara,{contenta:.35,ceja:0});if(i&&random()<.6)conchi.di(elige(['Un poquito más allá…','A ver ahora.','¿Y desde ahí?','Nada, un palmo de nada.']),{dur:1.3})}
 let n=0;const guionSuelto=g=>{if(typeof g==='function')g=(function*(f){yield f})(g);X.guion.lanza(g,'servir-s'+(n=(n+1)%97))}
 return {horchata,granizado,batido,bikini,bravas,aceitunas,papel,libre,anda,mueveDiana,SITIOS,elige,guionSuelto}
}
