// Lo que pasa en cada sitio de la línea. El plato lo sostienes tú con las dos manos y Puri lo va llenando:
// cada cucharada pesa y se nota. Los postres, el pan y la bebida te los haces.
import * as T from 'three'
import {suave,mez,hacia,salta} from './formas.js'
import {crearPlato} from './comida.js'
import {espera,durante,mundo} from './mando.js'
import {sigue,agarra} from './linea.js'
import {rueda,aBandeja,vista} from './rail.js'
import {PLATOS,HUECOS,COPAS,VASOS} from './medidas.js'
const {min,max,abs,sin,cos,PI,random}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),H=PI/2,elige=L=>L[random()*L.length|0]
const arco=(a,b,alto,u,o)=>o.set(mez(a.x,b.x,u),mez(a.y,b.y,u)+4*alto*u*(1-u),mez(a.z,b.z,u))
// Todo lo que cae a trocitos: arroz, queso, migas.
const cae=(q,x,y,z,color,n=10,o={})=>q.M.motas(mundo(x,y,z),{n,color,vel:.35,sube:.45,cae:7.5,roza:.8,dur:.6,tam:.0065,crece:1,suave:0,ancho:.05,alfa:1,forma:'trozo',...o})
export const puriDice=(q,L,o={})=>{if((q.puriHasta||0)>q.t)return;const x=elige(L);q.G.puri.dice(q.M,x,{dur:max(1.4,.6+x.length*.055),...o});q.puriHasta=q.t+1.9}
// Mientras dura una escena, el raíl sigue vivo: la bandeja se acaba de parar y tiembla.
const quieta=(q,dt)=>rueda(q,dt,0)
function*pausa(q,s){while(s>0){const dt=yield;quieta(q,dt);s-=dt}}
function*mueve(q,s,f){yield*durante(s,(u,dt)=>{if(dt)quieta(q,dt);f(u,dt)})}

// Solo la izquierda, a su canto de la bandeja.
const agarraIzq=q=>agarra(q,-.05,.018,[1])
// ── El plato en tus manos ── Cede con cada cucharada y vuelve.
function palma(q,p,z,{x=-1.19,y=1.150,r=.134,dy=-.012}={}){
 const g=p.grupo,o={r,p:V(x,y,z),s:0,v:0,ladea:0,peso(v){o.v-=v},vivo:true,
  *aguanta(){while(o.vivo){const dt=yield,n=Math.ceil(dt*120)||1,h=dt/n;if(!o.vivo)return;for(let i=0;i<n;i++){o.v+=(-o.s*420-o.v*17)*h;o.s+=o.v*h}g.position.set(o.p.x,o.p.y+o.s,o.p.z);g.rotation.set(0,-H,o.ladea+o.s*.8,'YXZ');p.avanza(dt,0,0)}},
  derecha(){q.mando.mano(0,sigue(g,.040,dy,-r,'pinza',-.35,{ry:.75,rz:.2}))},manos(){o.derecha();q.mando.mano(1,sigue(g,.040,dy,r,'pinza',-.35,{ry:-.75,rz:-.2}))},fin(){o.vivo=false}};return o}
// La mano de Puri, en el mango de lo que lleve, y vaya a donde vaya.
const empuña=(q,w,f='palo',rx=-.9)=>{const o={f,rx,fija:true,v:17,x:0,y:0,z:0};q.G.puri.mano(0,()=>{o.x=w.mango.x-.050;o.y=w.mango.y+.034;o.z=w.mango.z+.010;return o})}
// Con la izquierda te saca el plato de debajo del mostrador; la derecha ya se va a la herramienta. Un instante lo tenéis las dos.
function*pasaPlato(q,p,z,L,w,o){
 const {G,mando:m}=q,u=G.puri,g=p.grupo;q.turno=(q.turno||0)+1;u.manda=true;u.accion='idle';u.ve(-2.26,z,H,2.2);u.meta.lado=true;u.baja=.20;q.cerca=-.42
 puriDice(q,L);Object.assign(u.cara,{contenta:1.7,ceja:.5,arquea:.05});u.mira=()=>g.position;q.plano([-.48,1.58,z+.01],[-1.50,1.195,z],{k:3.4,fov:62})
 const pa=palma(q,p,z,o),a=V(-2.05,.92,z-.08),b=V(-1.78,1.165,z-.03),c=V(-1.455,1.185,z);g.position.copy(a);g.rotation.set(0,-H,0);u.pose.inclina=.30
 u.mano(1,sigue(g,-.160,-.004,-.085,'pinza',-.6,{ry:-.35}));// Esperan en el canto del mostrador, sin meterse en la fuente; suben cuando el plato ya viene.
 for(const i of [0,1])m.mano(i,{x:-1.215,y:1.060,z:z+(i?.205:-.205),f:'abierta',rx:-.28,ry:i?-.35:.35,v:9})
 for(let s=0;abs(u.z-z)>.26&&s<1.3;){const dt=yield;quieta(q,dt);s+=dt}w.uso=true;empuña(q,w,w.mallas[1]?'pinza':'palo');g.visible=true
 yield*mueve(q,.28,k=>arco(a,b,.03,suave(k),g.position));u.pose.inclina=.46;for(const i of [0,1])m.mano(i,{x:c.x+.075,y:c.y-.022,z:z+(i?.175:-.175),f:'pinza',rx:-.35,ry:i?-.75:.75,rz:i?-.2:.2,v:13});yield*mueve(q,.25,k=>arco(b,c,.02,suave(k),g.position))
 pa.manos();q.suena('coge',{fuerza:.7,tono:.94});yield*mueve(q,.09,k=>{g.position.y=c.y-.006*sin(PI*k)});u.mano(1,{x:-1.965,y:1.035,z:z-.27,f:'abierta',rx:-.2});u.pose.inclina=.16
 yield*mueve(q,.18,k=>arco(c,pa.p,0,suave(k),g.position));m.guion(pa.aguanta());pa.peso(.45);return pa}
// Lo que se lleva en la mano vuelve a su fuente, por donde haya sitio, y Puri a lo suyo.
function deja(q,w,por){const u=q.G.puri,mio=q.turno;q.mando.guion(function*(){try{for(const f of [por,w.T0])if(f){const a=w.T.clone(),b=w.H.clone(),g=w.giro,e=w.abre,ya=f===w.T0;yield*durante(ya?.26:.24,k=>{const s=suave(k);arco(a,f,ya?.03:.02,s,w.T);if(ya){w.H.lerpVectors(b,w.H0,s);w.giro=mez(g,w.giro0,s);w.abre=mez(e,w.abre0,s)}else w.giro=mez(g,0,s);w.pon()})}}finally{w.uso=false;if(q.turno===mio){u.suelta();u.manda=false;u.quieta=0;u.baja=.62;u.pose.inclina=.06}}}())}
function*recoge(q,p,h,pa,L){
 const u=q.G.puri;if(L)puriDice(q,L);u.pose.inclina=.08;u.mira=()=>({x:q.yo[0]-.1,y:1.42,z:q.yo[1]});yield*pausa(q,.14);pa.fin();q.cerca=null
 vista(q,3.6);q.mando.mano(1,sigue(p.grupo,.040,-.010,pa.r,'pinza',-.35,{ry:-.75}));yield*aBandeja(q,p,h,{dur:.42,alto:.03,dx:.040,dy:-.010,dz:-pa.r,rx:-.35,ry:.75})}

// Un viaje de la espumadera: hondo en la fuente, arriba, y volcarla encima del plato. `llega` pasa cuando cae.
function*cazada(q,w,carga,z,pa,llega,{dur=.5,y0=1.062}={}){
 const u=q.G.puri,hondo=V(-1.645+(random()-.5)*.12,y0,z+(random()-.5)*.16),sobre=V(pa.p.x-.045,pa.p.y+.112,z+.056),a=w.T.clone(),b=w.H.clone(),g=w.giro,HD=V(-2.05,1.245,z+.20),HS=V(-1.90,1.225,z+.30),va=()=>{carga.position.copy(w.T);carga.quaternion.copy(w.q)}
 carga.visible=false;u.pose.inclina=.12;yield*mueve(q,dur*.34,k=>{const s=suave(k);arco(a,hondo,.055,s,w.T);w.H.lerpVectors(b,HD,s);w.giro=g*(1-s);w.pon()});q.suena('cazo',{tono:.94+.12*random()});carga.visible=true;u.pose.inclina=.40
 yield*mueve(q,dur*.36,k=>{const s=suave(k);arco(hondo,sobre,.075,s,w.T);w.H.lerpVectors(HD,HS,s);w.pon();va()})
 yield*mueve(q,dur*.18,k=>{w.giro=1.45*suave(k);w.pon();va();carga.position.y-=.080*k*k;carga.position.z-=.040*k});carga.visible=false;llega()
 yield*mueve(q,dur*.12,k=>{w.giro=mez(1.45,.5,k);w.pon()})}

// Paella y macarrones: a cucharadas. La montaña crece, y a partir de cierto punto manda ella.
const MAS=['¡Así, así!','¿Más? ¡Pues más!','Come, que estás creciendo.'],MONTE=['¡Madre mía, qué hambre!','Esto ya es una montaña.','¡Ni los de la obra!'],FIN=['¡Que aproveche!','¡Hala, buen provecho!','Y si quieres más, vuelves.']
function*aCucharadas(q,id,p,h){
 const z=PLATOS[id].z,{trastos:t}=q,w=t.utiles[id],P=id===2,suya=q.V.n&&q.V.fav===id?4:3,carga=t.carga[P?0:1],granos=P?['#f6c33d','#ffd968','#eda41f']:['#f3c665','#e8b04a','#b5531c'];p.pon(.005);const pa=yield*pasaPlato(q,p,z,suya>3?['¡Lo de siempre! ¡Marchando!','Lo sabía. Ya lo tenía a punto.']:P?['¿Paella, reina? ¡Marchando!','Del fondo, que tiene socarrat.','¡La mejor paella de la costa!']:['¡Macarrones de los de verdad!','¿Con mucho queso?','Estos vuelan, ¿eh?'],w)
 let k=.005,meta=.005,n=0,sv=0,bandera=false,dejo=false;q.mando.guion(function*(){while(pa.vivo){const dt=yield;if(abs(meta-k)+abs(sv)>.002){const m=Math.ceil(dt*90)||1;for(let i=0;i<m;i++){sv+=((meta-k)*260-sv*20)*dt/m;k+=sv*dt/m}p.pon(max(.005,k))}}}())
 // Un toque son tres cucharadas; a quien siempre pide lo mismo, le cae otra. Si se mantiene, no para hasta que se suelta.
 while(n<suya||q.aprieta&&!dejo){if(n>=3)dejo=!q.aprieta
  yield*cazada(q,w,carga,z,pa,()=>{n++;meta=n===1?.42:n===2?.74:n===3?1:min(2.45,1+(n-3)*.24);pa.peso(.62+.05*n);q.suena('arroz',{tono:1.06-.03*min(n,6)});q.tiembla(.16+.03*n);p.golpe(.8);cae(q,pa.p.x,pa.p.y+.04,z,granos,5+n)},{dur:max(.34,.56-.035*n),y0:P?1.062:1.082})
  if(n===4)puriDice(q,suya>3&&!q.aprieta?['Y esta, por ser tú.']:MAS);if(n===6)puriDice(q,MONTE)
  if(meta>1.9&&!bandera){bandera=true;const f=t.bandera;f.visible=true;const c=p.R.cima();f.position.set(c.x,c.y-.012,c.z);p.R.malla.add(f);f.scale.set(1,.01,1);q.suena('toc',{tono:1.5,fuerza:.5});q.mando.guion(durante(.3,u=>f.scale.y=max(.01,salta(u))));puriDice(q,['¡Con bandera y todo!','¡Cumbre! ¡Ni el Puigmal!']);p.bandera=true}
  // Demasiada: se viene abajo y lo celebra media cocina.
  if(meta>=2.4){meta=1.95;pa.peso(1.6);q.tiembla(1);q.suena('arroz',{fuerza:1.5,tono:.8});cae(q,pa.p.x+.05,pa.p.y+.10,z,granos,42,{vel:.8,sube:.9,ancho:.09,dur:.9});for(let i=0;i<4;i++)q.manchas.pon(-.72+random()*.3,.129,z+(random()-.5)*.5,.012,P?'#d99a1c':'#d08a3a',18);q.G.puri.dice(q.M,'¡Para, para, que se nos cae el camping!',{dur:2.2});q.puriHasta=q.t+2.4;q.G.manel.dice(q.M,'¡Olé la niña!',{tarda:.9});q.colmo=true;break}}
 // El golpe en el borde, para que no quede ni un grano.
 {const y=w.T.y;yield*mueve(q,.12,u=>{w.T.y=y-.022*sin(u*PI);w.pon()})}q.suena('pinzas',{fuerza:.5,tono:.8});cae(q,pa.p.x-.03,pa.p.y+.08,z,granos,3,{vel:.1,sube:.05});if(id===6)yield*mueve(q,.26,u=>{w.giro=.5+.5*abs(sin(u*PI*3));w.pon();if(random()<.5)cae(q,pa.p.x,pa.p.y+.12,z,['#fff3c4','#ffe9a0'],2,{sube:.05,vel:.1,ancho:.05})})
 deja(q,w);yield*recoge(q,p,h,pa,n<4?FIN:null);meta=k}

// Gazpacho: el cazo se vuelca y cae un chorro que pesa. Los tropezones te los echas tú.
function*gazpacho(q,id,p,h){
 const z=PLATOS[id].z,{trastos:t,G,mando:m}=q,u=G.puri,zo=z-.06,w=t.utiles[1],c=t.chorro,caldo=t.caldo,R=p.R.piezas;p.pon(0);for(const o of R)o.si=false,o.p.e=0;p.avanza(0);const pa=yield*pasaPlato(q,p,z,['Gazpacho bien fresquito.','Este lo he hecho yo esta mañana.','¡Contra el calor, gazpacho!'],w,{r:.122,dy:.012});c.echa({color:'#d8472a',crema:'#ee8258',grueso:.0070,opaco:.97,hueco:.075})
 let k=0,n=0,aviso=false;const hondo=V(-1.685,1.105,zo),sobre=V(pa.p.x-.045,pa.p.y+.168,z+.074),HD=V(-1.95,1.340,zo+.34),HS=V(-1.90,1.275,z+.36),A=V(),Z=V(),llena=v=>{caldo.visible=v>.04;const f=.35+.65*v;caldo.scale.set(f,1,f);w.punto(0,.008+.020*v,0,caldo.position)}
 while(n<2||q.aprieta&&k<1.2){const a=w.T.clone(),b=w.H.clone(),g=w.giro;u.pose.inclina=.12;yield*mueve(q,n?.21:.24,s=>{s=suave(s);arco(a,hondo,n?.09:.03,s,w.T);w.H.lerpVectors(b,HD,s);w.giro=g*(1-s);w.pon()});q.suena('sopa',{fuerza:.6,tono:.8});u.pose.inclina=.40
  yield*mueve(q,.24,s=>{s=suave(s);arco(hondo,sobre,.10,s,w.T);w.H.lerpVectors(HD,HS,s);w.pon();llena(1)});n++;q.suena('sopa',{tono:1+.05*n});let s=0,dura=n>2?.36:.46
  while(s<dura||n>=2&&q.aprieta&&k<1.2&&s<.9){const dt=yield;quieta(q,dt);s+=dt;w.giro=hacia(w.giro,1.20,11,dt);w.pon();llena(max(0,1-s/dura));w.punto(0,.026,-.052,A);Z.set(pa.p.x+.004,pa.p.y+pa.s+.010+.05*min(1,k),z);if(c.avanza(dt,s>.05&&(s<dura-.06||q.aprieta),A,Z)){k+=dt*(n<=2?1.22:.66);p.pon(min(1.2,k));p.golpe(.05);pa.peso(dt*1.6);if(k>1.04){if(!aviso){aviso=true;q.suena('rebosa');puriDice(q,['¡Que nos bañamos!','¡Ay, que se sale!'])}if(random()<.35)cae(q,pa.p.x+.06,pa.p.y+.04,z+(random()-.5)*.14,['#d8472a','#e2613f'],2,{forma:null,tam:.007})}}}
  llena(0);for(let s=0;s<.10;){const dt=yield;quieta(q,dt);s+=dt;c.avanza(dt,false,A,Z);w.giro=hacia(w.giro,.2,14,dt);w.pon()}}
 q.mando.guion(function*(){for(let s=0;s<.6;){const dt=yield;s+=dt;c.avanza(dt,false,A,Z)}}());deja(q,w,V(-1.67,1.30,zo));u.mira=()=>p.grupo.position;puriDice(q,k>1.04?['¡Y tropezones, si te caben!']:['Y los tropezones, a tu gusto.','Échale, échale tropezones.'])
 // Un pellizco de cada cuenco, y desde arriba: plop, plop, plop.
 const o={f:'pinza',rx:-.95,toma:true,v:21,x:0,y:0,z:0},ve=(x,y,z)=>{o.x=x;o.y=y;o.z=z;return m.lleva(0,o,.035,.26)};for(let j=0;j<3;j++){const zc=z-.17+j*.155;yield*ve(-1.500,1.105,zc);o.y=1.058;q.suena('grano',{fuerza:.5,tono:1.1+.1*j});yield*pausa(q,.05);yield*ve(pa.p.x-.034,pa.p.y+.200,z-.030+.018*(j-1));const L=[0,3,6,9,12].map(i=>i+j).filter(i=>i<13).slice(0,q.aprieta?5:3);for(const i of L){const r=R[i];r.cae=.135;r.si=true;m.guion(function*(){let v=0;while(r.cae>0){const dt=yield;v+=9*dt;r.cae=max(0,r.cae-v*dt)}q.suena('plop',{fuerza:.55,tono:.9+.4*random()});p.golpe(.16);pa.peso(.05)}());yield*pausa(q,.035)}}
 if(k>1.04){u.cara.risa=.6;p.k=1.02}yield*pausa(q,.12);pa.derecha();yield*recoge(q,p,h,pa,k>1.04?null:FIN);u.cara.risa=0;p.pon(min(k,1.0))}

// Tortilla: dos cortes, la cuña que se despega y al plato.
function*tortilla(q,id,p,h){
 const z=PLATOS[id].z,u=q.G.puri,c0=V(-1.64,1.10,z+.17),w=q.trastos.utiles[3];p.R.malla.visible=false;for(const o of p.R.piezas)o.vive=0;const pa=yield*pasaPlato(q,p,z,['Tortilla, con cebolla. Como toca.','¿Un buen trozo?','Jugosita por dentro, ya verás.'],w,{x:-1.235});u.pose.inclina=.30
 // El corte: de la punta hacia ella, serrando. `a`: hacia qué lado del centro.
 let talla=1;const T1=V(),H1=V(),T2=V(),H2=V(),va=k=>{w.T.lerpVectors(T1,T2,k);w.H.lerpVectors(H1,H2,k)},pide=(x,y,dz,hy)=>{T1.copy(w.T);H1.copy(w.H);T2.set(c0.x+x,y,c0.z+dz);H2.set(c0.x-.36,hy,c0.z-dz*2.6)}
 const corte=function*(d,s0=.15){const g=w.giro;pide(.125,1.118,d,1.185);yield*mueve(q,s0,k=>{va(suave(k));w.giro=g*(1-k);w.pon()});q.suena('corta');pide(.125,1.082,d,1.125);yield*mueve(q,.08,k=>{va(k*k);w.pon()});q.tiembla(.12);pide(.125,1.044,d,1.090);yield*mueve(q,.20,k=>{va(k);w.T.x+=.030*sin(k*PI*3);w.H.x+=.030*sin(k*PI*3);w.pon()});pide(.125,1.115,d,1.18);yield*mueve(q,.07,k=>{va(k);w.pon()})}
 yield*corte(-.050,.20);yield*corte(.048,.10);while(q.aprieta&&talla<1.42){talla+=.14;puriDice(q,['¿Más grande? ¡Claro!','¡Pedazo de tortilla!']);yield*corte(.048+.09*(talla-1),.08)}
 // De plano y por debajo: sale, tiembla y se posa.
 pide(.118,1.050,0,1.085);yield*mueve(q,.12,k=>{va(suave(k));w.giro=1.45*k;w.pon()});p.R.malla.visible=true;for(const o of p.R.piezas)o.vive=1;p.talla=talla;p.R.malla.scale.set(talla,1+.4*(talla-1),talla);p.R.pon(1);const m=p.R.malla,fin=m.position.clone(),g=p.grupo,v=V(),HS=V(-1.90,1.215,z+.27);g.updateMatrixWorld(true);q.raiz.updateMatrixWorld(true);const de=mundo(c0.x+.04,1.062,c0.z+.02,V());g.worldToLocal(de);q.suena('tenedor');H1.copy(w.H);u.pose.inclina=.42
 yield*mueve(q,.40,s=>{const k=suave(s);arco(de,fin,.10,k,m.position);m.rotation.z=.10*sin(k*PI);g.localToWorld(v.copy(m.position));q.raiz.worldToLocal(v);w.T.set(v.x+.055,v.y-.004,v.z+.018);w.H.lerpVectors(H1,HS,k);w.pon()});m.position.copy(fin);m.rotation.z=0;pa.peso(.95*talla);q.suena('croqueta',{tono:.8});q.tiembla(.2);p.golpe(1.2);{const x=w.T.x;yield*mueve(q,.13,s=>{w.T.x=x-.11*s;w.T.y+=.003;w.pon()})}
 deja(q,w);yield*recoge(q,p,h,pa,talla>1.2?['¡Eso es un trozo y lo demás, tonterías!']:FIN)}

// Croquetas con patatas: las pinzas, clic-clac, y una a una hasta que haya torre.
function*croquetas(q,id,p,h){
 const z=PLATOS[id].z,{trastos:t,G}=q,u=G.puri,w=t.utiles[7];p.pon(.001);for(const o of p.R.piezas)o.vive=0;p.R.pon(.001);const pa=yield*pasaPlato(q,p,z,['¡Croquetas de la abuela!','Recién salidas, que queman.','¿Cuántas? Tú di basta.'],w,{x:-1.22});let n=0,cayo=false;const ini=p.R.piezas,HD=V(-2.05,1.25,z+.20),HS=V(-1.88,1.245,z+.29),b0=V(),d=V()
 // `ir`: la punta de donde esté a `b`, y el mango hacia `hh`.
 const ir=function*(b,hh,s,alto,f){const a=w.T.clone(),ha=w.H.clone();yield*mueve(q,s,k=>{const e=suave(k);arco(a,b,alto,e,w.T);w.H.lerpVectors(ha,hh,e);f?.(k);w.pon()})}
 yield*ir(V(-1.66,1.235,z-.04),HD,.20,.04);q.suena('pinzas');yield*mueve(q,.18,s=>{w.abre=.012+.075*abs(sin(s*PI*2));w.pon()})
 // Una cama de patatas primero.
 {const c=t.patatas,sigue=()=>{c.position.set(w.T.x,w.T.y-.004,w.T.z)};yield*ir(b0.set(-1.67,1.112,z+.185),HD,.17,.03,k=>w.abre=mez(w.abre,.10,k));w.abre=.060;q.suena('grano',{tono:1.2});sigue();c.visible=true;c.rotation.y=.4;u.pose.inclina=.44;yield*ir(d.set(pa.p.x-.01,pa.p.y+.085,z+.01),HS,.27,.08,sigue);w.abre=.11;w.pon();const y0=c.position.y;yield*mueve(q,.075,k=>{c.position.y=y0-.070*k*k});c.visible=false}
 ini.forEach((o,i)=>{if(i>=p.cro.length*2)o.vive=1});p.R.pon(.001);q.suena('grano');pa.peso(.4);cae(q,pa.p.x,pa.p.y+.05,z,['#f4c04a','#e8a835'],6)
 const lote=[.12,.29,.45,.62,.79,.95,1.12,1.29,1.45,1.62,1.79,1.95];for(const i of p.cro.keys())for(const x of p.cro[i])ini[x].vive=1
 while(n<4||n<12&&q.aprieta){const s=ini[p.cro[n][0]].p,dur=max(.11,.185-.008*n);u.pose.inclina=.14;yield*ir(b0.set(-1.67+(random()-.5)*.16,1.112,z-.08+(random()-.5)*.16),HD,dur,.03,k=>w.abre=mez(w.abre,.090,k));w.abre=.040;q.suena('pinzas',{tono:.95+.12*random()});const c=t.croqueta;c.visible=true;u.pose.inclina=.44
  g2(p.grupo,s.x,s.y+.080,s.z,d);yield*ir(d,HS,dur*1.25,.07,()=>{c.position.set(w.T.x,w.T.y-.002,w.T.z);c.rotation.y+=.12});w.abre=.095;w.pon();const y0=c.position.y;yield*mueve(q,.055,u=>{c.position.y=y0-.066*u*u});c.visible=false;p.pon(lote[n]);n++;pa.peso(.34);q.suena('croqueta',{tono:1.12-.03*n});q.tiembla(.07)
  if(n===6)puriDice(q,MAS);if(n===10)puriDice(q,['¡Esto es una falla!','¡Que no se te caiga!'])}
 // Doce son once: la última rueda y se va al suelo.
 if(n>=12){cayo=true;p.pon(1.79);const c=t.croqueta,d=V();c.visible=true;g2(p.grupo,.02,.10,0,d);c.position.copy(d);let vy=.4;q.mando.guion(function*(){while(c.position.y>.142){const dt=yield;vy-=9*dt;c.position.x+=.55*dt;c.position.y+=vy*dt;c.rotation.x+=9*dt;if(c.position.y<=.142&&vy<-1){c.position.y=.143;q.suena('croqueta',{tono:.8});vy*=-.35}}yield*espera(6);c.visible=false}());puriDice(q,['Esa, para el gato.','¡Esa ya era de la casa!']);q.puriHasta=q.t+2;yield*pausa(q,.4)}
 q.suena('pinzas',{fuerza:.6});deja(q,w);yield*recoge(q,p,h,pa,cayo?null:FIN)}
const g2=(g,x,y,z,o)=>{const c=cos(g.rotation.y),s=sin(g.rotation.y);return o.set(g.position.x+x*c+z*s,g.position.y+y,g.position.z-x*s+z*c)}

// ── Lo que se coge ── Resbala un poco sobre el hielo antes de levantarse.
function*coge(q,id,p,h){
 const g=p.grupo,{mando:m}=q,s=p.sitio;q.plano([-.44,1.53,s[2]+.02],[-1.50,1.02,s[2]],{k:3.4,fov:61});const hondo=id===0,A=hondo?[.052,.046,-.064]:[.070,.018,-.094];yield*m.lleva(0,{x:s[0]+A[0],y:s[1]+A[1],z:s[2]+A[2],f:'pinza',rx:-.55,ry:.45,toma:true,v:19},.012,.42)
 if(id!==8)q.suena('hielo',{fuerza:.7});m.mano(0,sigue(g,...A,'pinza',-.55,{ry:.45,toma:true}));const x=g.position.x;yield*mueve(q,.15,u=>{g.position.x=x+.045*suave(u);p.avanza(.016,3*sin(u*9),0)});q.suena('coge');yield*aBandeja(q,p,h,{dx:A[0],dy:A[1],dz:A[2],rx:-.55,ry:.45,toma:true})}
// El pan, con pinzas: clic-clac antes de coger, como hace todo el mundo.
const CESTA=[-1.560,1.112,PLATOS[10].z-.155]
function*pan(q,id,p,h){
 const z=PLATOS[id].z,{trastos:t,mando:m}=q,g=p.grupo,pz=V(...CESTA),mg={f:'pinza',rx:-.35,ry:.15,toma:true,v:18,x:0,y:0,z:0};let abre=.05,w=0;q.plano([-.44,1.53,z+.02],[-1.56,1.02,z],{k:3.4,fov:61});const pinta=()=>t.pinza(pz.x,pz.y,pz.z,PI+w,abre),mano=()=>{mg.x=pz.x+.205*cos(w);mg.y=pz.y+.195;mg.z=pz.z-.205*sin(w);mg.ry=.15+w;return mg}
 // Se arrancan de la cesta, clic-clac, y a por el de arriba.
 yield*m.lleva(0,mano,.025,.34);mg.fija=true;const r0=pz.clone(),a=V(-1.40,1.225,z-.10);q.suena('pan',{fuerza:.35});yield*mueve(q,.18,u=>{arco(r0,a,.03,suave(u),pz);abre=mez(.05,.17,u);pinta()});for(let i=0;i<2;i++){q.suena('pinzas',{tono:1+.1*i});yield*mueve(q,.13,u=>{abre=mez(.17,.02,sin(u*PI));pinta()})}
 const b=V(-1.62,1.135,z+.02);yield*mueve(q,.20,u=>{arco(a,b,.03,suave(u),pz);pinta()});abre=.075;pinta();q.suena('pan');g.visible=true;g.rotation.set(0,.5,0);const s=q.B.sitio(h),c=b.clone(),d=V(),pone=()=>g.position.set(pz.x-.004,pz.y-.030,pz.z);pone();cae(q,b.x,b.y,b.z,['#d9a759','#f0d8a0'],7,{tam:.004})
 // Las pinzas giran por el camino: llegan a la esquina de lado, sin que la mano tape la bandeja.
 yield*mueve(q,.44,u=>{q.B.punto(s.x,s.y+.05,s.z,d);arco(c,d,.12,suave(u),pz);pz.y+=.012;w=1.3*suave(min(1,u*1.2));pinta();pone();g.rotation.y=.5+w});abre=.17;pinta();const y0=g.position.y;yield*mueve(q,.07,u=>{q.B.punto(s.x,s.y,s.z,d);g.position.set(d.x,mez(y0,d.y,u*u),d.z)});q.B.toma(p,h);q.suena('pan',{fuerza:.6,tono:.8});q.posa(.3);m.aplasta(g,.5);cae(q,d.x,d.y+.02,d.z,['#d9a759'],5,{tam:.004})
 // Y las pinzas, de vuelta a la cesta para quien venga detrás.
 const e=pz.clone();yield*mueve(q,.34,u=>{arco(e,r0,.15,suave(u),pz);abre=mez(.17,.05,u);w=1.3*(1-suave(u));pinta()});q.suena('pinzas',{fuerza:.35,tono:.85})}

// ── El flan ── Un golpe seco en el culo del molde. No sale. Otro… ¡flop!
function*flan(q,id,p,h){
 const g=p.grupo,{mando:m,trastos:t}=q,s=p.sitio,k=t.molde,y=s[1]+.0048,mg=V(),px=s[0],pz=s[2];q.cerca=-.50;q.plano([-1.08,1.345,pz+.075],[-1.535,1.066,pz+.004],{k:4,fov:47,vmax:3,sube:.15});let alto=.10;m.mano(1,{x:px+.012,y:s[1]+.016,z:pz+.082,f:'pinza',rx:-.30,ry:-1.25,toma:true,v:14})
 m.mano(0,()=>{mg.x=px;mg.y=y+.090+alto;mg.z=pz-.004;mg.f='puño';mg.rx=-1.35;mg.ry=.75;mg.toma=true;mg.v=34;return mg});yield*pausa(q,.24)
 for(let i=0;i<2;i++){const f=i?1.25:.85;if(i&&q.aprieta)yield*mueve(q,.10,u=>alto=.10+.07*u);const a=alto;yield*mueve(q,.055,u=>alto=mez(a,0,u*u));q.suena('toc',{fuerza:f,tono:i?.94:1.06});q.tiembla(.3*f);p.golpe(.5*f);yield*mueve(q,.05,u=>{k.position.y=y+.004*sin(u*PI)*f});yield*mueve(q,i?.06:.16,u=>alto=mez(0,.09,suave(u)));k.position.y=y;if(!i&&!q.aprieta)yield*pausa(q,.12)}
 // Se agarra el molde, se gira medio dedo y fuera.
 m.mano(0,()=>{mg.x=k.position.x;mg.y=k.position.y+.030;mg.z=k.position.z;mg.f='vaso';mg.rx=.02;mg.ry=1.05;mg.toma=true;mg.fija=true;return mg});yield*pausa(q,.12);yield*mueve(q,.16,u=>{k.rotation.y=-.5*suave(u);k.position.y=y+.003*u});const C=p.charco;C.visible=true
 q.suena('flop');yield*mueve(q,.045,u=>{k.position.y=y+.003+.05*u});p.flan.scale.setScalar(1);p.golpe(2.6,.6);p.sucio=true;q.tiembla(.55);cae(q,px,s[1]+.02,pz,['#8a380c','#a8501a'],9,{forma:null,tam:.005,vel:.5})
 yield*mueve(q,.26,u=>{const w=suave(u);k.position.set(px-.02+.0*w,y+.053+.10*w,pz-.13*w);k.rotation.z=-.6*w;const c=.25+.85*salta(min(1,u*1.2));C.scale.set(c,1,c);p.avanza(.016,0,0)});q.G.puri.cara.contenta=1
 const a=k.position.clone(),b=V(-1.90,1.034,pz-.24);yield*mueve(q,.24,u=>{arco(a,b,.05,suave(u),k.position);k.rotation.z=-.6*(1-u);p.avanza(.016,0,0)});q.suena('posa',{fuerza:.3,tono:1.4});m.mano(0,sigue(g,.022,.016,-.080,'pinza',-.35,{ry:.95,toma:true}));m.mano(1,sigue(g,.022,.016,.080,'pinza',-.35,{ry:-.95,toma:true}));yield*pausa(q,.34);q.cerca=null;vista(q,3.6,3)
 if(!q.V.n)puriDice(q,['¡Ole ese flan, cómo baila!']);yield*aBandeja(q,p,h,{dur:.62,alto:.09,dx:.022,dy:.016,dz:-.080,rx:-.35,ry:.95,toma:true});p.golpe(1.1,2)}

// ── El helado ── La palanca, y la copa que gira. Si no se suelta, la torre se vence.
function*helado(q,id,p,h){
 const {S,trastos:t,mando:m}=q,g=p.grupo,[bx,by,bz]=S.boquillaHelado;p.pon(0);g.visible=true;g.rotation.set(0,-H,0);const top=()=>.040+.082*max(.02,p.ver)**.92,a=V(...COPAS),y=()=>by-.004-top(),coge=sigue(g,0,.016,0,'vaso',-.05,{ry:-1.15,toma:true});let ang=0,gira=0,alza=.030
 q.cerca=-.54;q.plano([-1.00,1.375,bz+.075],[-1.53,1.205,bz-.020],{k:3.6,fov:47,vmax:3});g.position.copy(a);yield*m.lleva(1,{x:a.x,y:a.y+.046,z:a.z,f:'vaso',rx:-.05,ry:-1.15,toma:true,v:17},.012,.42);q.suena('coge',{fuerza:.6,tono:1.25});m.mano(1,()=>{const o=coge();o.y+=alza;return o});const b=V(bx,y(),bz);yield*mueve(q,.36,u=>{alza=.030*(1-suave(u));arco(a,b,.06,suave(u),g.position)});q.suena('tintineo');m.mano(0,()=>{const [x,yy,z]=t.pomo(ang);mg.x=x;mg.y=yy;mg.z=z;mg.f='barra';mg.rx=-.15;mg.ry=.30;mg.toma=true;mg.fuera=1.3;mg.v=22;return mg});const mg=V();yield*pausa(q,.22)
 q.suena('palanca');let k=0,s=0,m1=0,m2=0,aviso=false,cayo=false;const auto=!q.aprieta;while(auto?k<.94:q.aprieta&&k<1.62||k<.28){const dt=yield;quieta(q,dt);s+=dt;ang=hacia(ang,-.75,14,dt);t.palanca(0,ang);if(s<.12)continue;k+=dt/(auto?1.35:1.75);gira+=dt*7.5;p.pon(min(1,k));p.k=k;if(k>1){p.vence=hacia(p.vence,(k-1)*1.7,5,dt);p.sucio=true}
  g.position.set(bx+.010*cos(gira)*(1-min(1,k)*.6),hacia(g.position.y,y(),16,dt),bz+.010*sin(gira)*(1-min(1,k)*.6));g.rotation.y=-H+gira*.25;p.avanza(dt,0,0);if((m1-=dt)<=0){m1=.27;q.suena('motor')}if((m2-=dt)<=0){m2=.24;q.suena('helado',{tono:.9+.35*k})}
  t.hilo.visible=true;t.hilo.position.set(bx,by-.006,bz);t.hilo.scale.set(1,max(.3,(by-g.position.y-top())/.02+.6),1)
  if(k>1.12&&!aviso){aviso=true;q.M.dice('yo',elige(['¡Uy, uy, uy…!','Un poquito más…']),{en:[.5,.36],dur:1.3})}
  if(k>1.55&&!cayo){cayo=true;break}}
 t.hilo.visible=false;q.suena('palanca',{tono:1.15});q.mando.guion(durante(.22,u=>{ang=-.75*(1-salta(u));t.palanca(0,ang)}));p.golpe(cayo?1.6:.7)
 if(cayo){q.suena('flop',{tono:1.3});yield*mueve(q,.16,u=>{p.vence=1+1.6*u;p.sucio=true;p.avanza(.016,0,0)});p.pon(.66);p.vence=0;p.k=.66;cae(q,bx,by-.05,bz,['#fff3d6','#f3a9bd'],16,{forma:null,tam:.012});q.manchas.pon(bx+.05,1.052,bz-.08,.045,'#fbe3cf',60);q.tiembla(.5);puriDice(q,['¡Se te ha ido la mano, artista!','Aquí huele a vainilla.'])}
 yield*pausa(q,.16);q.cerca=null;vista(q,3.6);yield*aBandeja(q,p,h,{dur:.56,alto:.03,i:1,dx:0,dy:.016,dz:0,f:'vaso',rx:-.05,ry:-1.0,toma:true});p.golpe(.8)}

// ── El refresco ── Tres hielos, y el vaso contra la palanca. El ojo, en la espuma.
const TINTA=['#7a2412','#f28a1c','#f1dc4a','#cfe8f0'],CHORRO=['#64200a','#ff9422','#f8e04e','#d8f0f8'],CREMA=['#f0d3a6','#ffe2a8','#fffbe0','#ffffff']
function*refresco(q,id,p,h){
 const {S,trastos:t,mando:m}=q,i=q.sabor??(q.V.n+1)%3,g=p.grupo,[bx,by,bz]=S.grifos[i],l=p.l,c=t.chorro,de=V(...VASOS),sitio=V(bx+.026,1.0525,bz),empuje=.024,coge=sigue(g,0,.044,0,'vaso',.02,{ry:1.05,toma:true,fuera:1.2});let alza=.052;q.sabor=null;p.sabor(i);p.pon(0);p.k=0;c.echa({color:CHORRO[i],crema:CREMA[i],grueso:.0041,opaco:i===3?.5:.88});g.visible=true;g.rotation.set(0,-H,0);g.position.copy(de)
 q.asoma={x:bx,y:1.13,z:bz};q.cerca=-.54;{const an=innerWidth>innerHeight*.85;q.plano([-.98,an?1.325:1.315,bz-.075],[-1.49,an?1.205:1.135,bz+.012],{k:3.6,fov:an?50:47,vmax:3})};yield*m.lleva(0,{x:de.x,y:de.y+.096,z:de.z,f:'vaso',rx:.02,ry:1.05,toma:true,fuera:1.2,v:17},.012,.42);q.suena('coge',{fuerza:.7,tono:1.2});m.mano(0,()=>{const o=coge();o.y+=alza;return o});yield*mueve(q,.40,u=>{alza=.052*(1-suave(u));arco(de,sitio,.07,suave(u),g.position)});q.suena('posa',{fuerza:.4,tono:1.5});m.aplasta(g,.12)
 // La izquierda, a la cubitera: tres hielos, y de uno en uno.
 const [cx,cy,cz]=S.cubitera,oi={f:'pinza',rx:-.95,ry:-.35,toma:true,v:17,x:cx,y:cy+.045,z:cz};yield*m.lleva(1,oi,.05,.40);oi.y=cy+.004;q.suena('hielo',{fuerza:.8,tono:.86});yield*pausa(q,.13);oi.x=sitio.x;oi.y=1.232;oi.z=bz+.006;yield*m.lleva(1,oi,.07,.42)
 for(let n=0;n<3;n++){p.R.piezas[p.hielos[n]].cae=.10;p.conHielo=n+1;oi.y=1.218;q.mando.guion(function*(){yield*espera(.13);q.suena('hielo',{tono:.94+.12*random()});m.aplasta(g,.12)}());yield*mueve(q,.105,(u,dt)=>{oi.y=1.218+.014*u;p.avanza(dt,0,0)})}agarraIzq(q);yield*mueve(q,.12,(u,dt)=>p.avanza(dt,0,0))
 q.suena('palanca');let k=0,s=0,gas=0,aviso=false,moja=0,e=0;const auto=!q.aprieta,A=V(bx,by+.006,bz),Z=V(bx+.002,0,bz);while(auto?k<.80:q.aprieta&&k<1.42||k<.22){const dt=yield;quieta(q,dt);s+=dt;e=hacia(e,1,16,dt);g.position.x=sitio.x-empuje*e+.0012*sin(s*31);t.palanca(i+1,-.115*e);if(e<.7)continue;Z.y=sitio.y+.007+.108*min(1,k);const llega=c.avanza(dt,true,A,Z);if(llega){k+=dt*(auto?.62:.50);l.nivel=min(1.05,k);p.k=min(1,k);l.espuma=min(.30*(p.gas?1:.12),l.espuma+dt*.22);l.burbujas=p.gas?1:.15;l.mece(dt*1.1,s*9);if((gas-=dt)<=0){gas=.36;q.suena('gas',{tono:.86+.4*min(1,k)})}}
  p.avanza(dt,0,0);if(k>.93&&!aviso){aviso=true;q.M.dice('yo','¡Ay, ay, ay!',{en:[.5,.30],dur:1})}
  if(k>1.02){if(!moja)q.suena('rebosa');moja+=dt;p.moja=moja;if(random()<.6)cae(q,bx+.03,sitio.y+.10,bz+(random()-.5)*.05,[TINTA[i],'#fff3e0'],2,{forma:null,tam:.006,vel:.25,sube:.1});if(random()<.10)q.manchas.pon(bx+.03+random()*.07,1.0545,bz+(random()-.5)*.12,.02+.02*random(),TINTA[i],50)}}
 q.suena('palanca',{tono:1.15});for(let s=0;s<.34;){const dt=yield;quieta(q,dt);s+=dt;e=hacia(e,0,15,dt);g.position.x=sitio.x-empuje*e;t.palanca(i+1,-.115*e-.05*sin(s*40)*max(0,1-s*4));c.avanza(dt,false,A,Z);if(c.cayo)q.suena('gota',{fuerza:.6,tono:1.25});if(p.gas&&k<1){l.nivel=k+.055*suave(s/.30);l.espuma=min(.36,l.espuma+dt*.20)}p.avanza(dt,0,0)}t.palanca(i+1,0);if(p.gas){q.suena('espuma');l.burbujas=.6}k=min(k,.97);p.k=k
 q.asoma=null;q.cerca=null;vista(q,3.6);m.mano(1,null);agarraIzq(q);yield*aBandeja(q,p,h,{dur:.60,alto:.02,dx:0,dy:.044,dz:0,f:'vaso',rx:.02,ry:1.0,toma:true})
 // Si se ha pasado, deja su cerco en el mantel.
 if(moja>.05){const [a,b]=HUECOS[h];q.cercos.pon(a,.0075,b,.050+.03*min(1,moja),TINTA[i],1e3,.6);q.cercos.pon(a+.03,.0076,b-.03,.02+.02*min(1,moja),TINTA[i],1e3,1.2);q.mojado=true}
 p.conPajita=1;q.suena('gota');q.suena('pinzas',{tono:1.8,fuerza:.25});q.mando.guion(function*(){while(p.l.espuma>.03&&q.B.platos.includes(p)){const dt=yield;if(!p.bocados)l.nivel=hacia(l.nivel,k,.9,dt);l.espuma=max(.02,l.espuma-dt*.026);l.burbujas=max(.35,l.burbujas-dt*.05)}}())}

export const MODO={sirve:(q,id,p,h)=>(id===1?gazpacho:id===3?tortilla:id===7?croquetas:aCucharadas)(q,id,p,h),coge:(q,id,p,h)=>(id===10?pan:coge)(q,id,p,h),molde:flan,maquina:helado,grifo:refresco}

// ── La primera fila ── Lo que se coge con la mano espera ahí; y cuando te llevas uno, Puri saca otro.
export const FRENTE={0:[-1.50,1.0365,PLATOS[0].z],8:[-1.485,1.0365,PLATOS[8].z],5:[-1.545,1.0365,PLATOS[5].z],4:[-1.52,1.0365,PLATOS[4].z]}
const nuevo=(q,id)=>{const p=crearPlato(+id),s=p.sitio=FRENTE[id];p.grupo.position.set(...s);p.grupo.rotation.set(0,-H,0,'YXZ');q.raiz.add(p.grupo);if(+id===5){p.charco.visible=false;p.flan.scale.setScalar(.90)}return p},moldea=(q,g)=>{const m=q.trastos.molde;m.visible=true;m.position.copy(g.position).y+=.0048;m.rotation.set(0,0,0)}
export function crearVitrina(q){const v={};for(const id in FRENTE)v[id]=nuevo(q,id);moldea(q,v[5].grupo);q.trastos.pinza(...CESTA,PI,.05);return v}
// `ya`: se está pidiendo el segundo y aún no ha dado tiempo a reponer. Si a Puri le piden otra cosa, manda lo otro.
export function*repone(q,id,ya=false){
 const u=q.G.puri,s=FRENTE[id],z=s[2],L=q.repone||={};if(L[id]){for(let t=0;L[id]&&!q.vitrina[id]&&t<4;){const dt=yield;t+=dt;if(ya)quieta(q,dt)}if(ya)q.vitrina[id]||=nuevo(q,id);return}L[id]=true
 try{if(!ya){yield*espera(.7);while(q.va||u.manda)yield}
  if(q.vitrina[id]||q.fase!=='rail')return;const p=nuevo(q,id),g=p.grupo,k=+id===5&&q.trastos.molde,k0=k&&k.position.clone();if(abs(q.z-z)>2.6&&!ya){if(k)moldea(q,g);q.vitrina[id]=p;return}
  q.sueltos.add(p);const mio=q.turno=(q.turno||0)+1,suyo=()=>q.turno===mio,a=V(-2.04,.90,z+.10),b=V(...s),ancho=+id===5?-.105:-.150;g.position.copy(a);u.manda=true;u.accion='idle';u.ve(-2.26,z,H,1.9);u.meta.lado=true;u.pose.inclina=.18;u.mira=()=>g.position;u.mano(1,{x:-1.965,y:1.035,z:z-.20,f:'abierta',rx:-.2});u.mano(0,sigue(g,ancho,.004,.06,'pinza',-.6,{ry:.3}))
  let t=0;while(suyo()&&(abs(u.z-z)>.22||t<.24)&&t<1.4){const dt=yield;t+=dt;if(ya)quieta(q,dt);if(k)k.position.lerpVectors(k0,a,suave(min(1,t/.22)))}
  t=0;u.pose.inclina=.42;const dura=ya?.42:.62;while(suyo()&&t<dura){const dt=yield;t+=dt;if(ya)quieta(q,dt);arco(a,b,.10,suave(min(1,t/dura)),g.position);if(k)moldea(q,g)}
  g.position.copy(b);if(k)moldea(q,g);q.suena('posa',{fuerza:.35,tono:1.15});p.golpe(.6);q.sueltos.delete(p);if(q.vitrina[id])p.suelta();else q.vitrina[id]=p;if(suyo()){u.suelta();u.mira=null;u.manda=false;u.quieta=0;u.pose.inclina=.06}
 }finally{L[id]=false}}
