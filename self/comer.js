// Sentarse y comer de verdad. Cada toque es un bocado: el cubierto baja, pincha donde queda, sube cargado
// y entra en la boca. Lo que se come, falta; lo que mancha, se rebaña; y el gusto se ve en la cara.
import * as T from 'three'
import {rica,obrador,esfera,lim,suave,mez,hacia,salta} from './formas.js'
import {enTenedor,suelta as S0} from './comida.js'
import {espera,durante,mundo,local} from './mando.js'
import {SUELO,SILLAS,MESA_Y,HUECOS} from './medidas.js'
const {min,max,abs,sin,cos,hypot,atan2,PI,random,exp}=Math,SITIO=.82,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),vuelta=a=>atan2(sin(a),cos(a)),elige=L=>L[random()*L.length|0],UP=V(0,1,0)
const CON={0:'tenedor',1:'cuchara',2:'tenedor',3:'tenedor',5:'cuchara',6:'tenedor',7:'tenedor',9:'cuchara'},PUNTA={tenedor:.060,cuchara:.040,cuchillo:.07}
const SUENA={0:'cruje',1:'cucharada',2:'mastica',3:'suave',4:'jugosa',5:'suave',6:'mastica',7:'cruje',8:'jugosa',9:'suave',10:'cruje'}
// Lo que se le escapa con el primer bocado de cada cosa.
const RICO={0:['¡Está fresquísima!','Hasta el tomate está bueno.'],1:['¡Qué fresquito!','Mmm… con sus tropezones.'],2:['Mmm… sabe a verano.','¡Buah, qué arroz!'],3:['¡Con cebolla! Como toca.','Mmm… jugosita.'],4:['¡Dulcísima!','¡Chorrea y todo!'],5:['¡Cómo baila! Mmm…','El mejor flan del mundo.'],6:['¡Qué buenos, con quesito!','Mmm… macarrones.'],7:['¡Uf, uf! ¡Quema, quema!'],8:['¡Con las manos, que es legal!','¡Qué piel más crujiente!'],9:['¡De nata y fresa!','Mmm… ¡qué frío!'],10:['Pan con todo.'],11:['¡Aaah! ¡Qué sed traía!']}

// ── Lo que hace falta para comer y no estaba en la bandeja: bigote, pipas y lo que va en la punta ──
export function crearMesa(raiz){
 const o=obrador();for(let i=0;i<9;i++){const u=i/8*2-1;o.bola('#e2502a',.043*u,.0075*(1-u*u)-.0070*abs(u)**3,-.0066*u*u,.0088,.0074*(1.12-.55*u*u),.0052,.9,0,null,8,6)}
 const bigote=o.malla('Bigote de gazpacho',rica),pipas=new T.InstancedMesh(esfera(6,5),new T.MeshPhongMaterial({color:'#1d110e',shininess:120,specular:'#8a8a8a'}),18);bigote.visible=false;raiz.add(bigote);const mg=new T.InstancedMesh(esfera(5,4),rica,16),M0=[],cero=new T.Matrix4().makeScale(0,0,0);mg.geometry=mg.geometry.clone();mg.geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:mg.geometry.attributes.position.count*4},(_,i)=>[.72,.44,.17,.1][i%4]),4));mg.name='Migas';mg.frustumCulled=false;mg.visible=false;raiz.add(mg);let nm=0;pipas.name='Pipas';pipas.frustumCulled=false;pipas.count=0;raiz.add(pipas)
 const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),s3=V(.0026,.0018,.0046);return {bigote,pipas,
  // Las migas que caen fuera de la bandeja: el gorrión sabe dónde están.
  migas:{pon(x,z,y=MESA_Y+.0022){const i=nm++%16;M0[i]=[x,z];mg.visible=true;for(let k=0;k<16;k++)if(!M0[k])mg.setMatrixAt(k,cero);mg.setMatrixAt(i,m4.compose(V(x,y,z),q4.setFromEuler(e3.set(random(),random()*6,0)),V(.0052+.002*random(),.0034,.0044)));mg.instanceMatrix.needsUpdate=true},
   vuela(x,y,z){mg.visible=true;for(let k=0;k<15;k++)if(!M0[k])mg.setMatrixAt(k,cero);mg.setMatrixAt(15,m4.compose(V(x,y,z),q4.identity(),V(.006,.004,.005)));mg.instanceMatrix.needsUpdate=true},
   cerca(x,z){let c=null,n=.5;for(const o of M0)if(o){const d=hypot(o[0]-x,o[1]-z);if(d<n){n=d;c=o}}return c},
   quita(x,z){let j=-1,n=.03;M0.forEach((o,i)=>{if(!o)return;const d=hypot(o[0]-x,o[1]-z);if(d<n){n=d;j=i}});if(j>=0){M0[j]=null;mg.setMatrixAt(j,cero);mg.instanceMatrix.needsUpdate=true}}},
  pinta(i,x,y,z,g,rx=0,e=1){pipas.count=max(pipas.count,i+1);pipas.setMatrixAt(i,m4.compose(V(x,y,z),q4.setFromEuler(e3.set(rx,g,0)),V(s3.x*e,s3.y*e,s3.z*e)));pipas.instanceMatrix.needsUpdate=true},
  esconde(){bigote.visible=false;raiz.add(bigote);pipas.count=0;raiz.add(pipas);M0.length=0;nm=0;for(let k=0;k<16;k++)mg.setMatrixAt(k,cero);mg.visible=false}}}

export function*comer(q){
 const {B,G,mando:m,M,K,esc,mesa}=q,s=q.elegida??G.libre(),S=SILLAS[s],l=S.l,g=-l*PI/2,y=m.yo,C=m.cuerpo,cara=C.cara,R=B.grupo,cx=S.cx,cz=S.z,v=V(),w=V(),e3=new T.Euler(),qg=new T.Quaternion().setFromAxisAngle(UP,g)
 q.cosas=[];q.andando=false;m.cam.cabeceo=0
 // De los ejes de quien come (izquierda, arriba, delante) a los del local.
 const eje=(a,b,c,o=V())=>o.set(-l*c,b,l*a),sitio=(a,b,c,o)=>{eje(a,0,c,o);o.x+=cx+l*SITIO;o.y=b;o.z+=cz;return o}
 // ── Dejar la bandeja y sentarse ──
 {const a=R.position.clone(),g0=y.g,b=V(cx+l*.40,MESA_Y,cz),gT=g0+vuelta(atan2(b.x-y.x,b.z-y.z)-g0),r0=R.rotation.y,r1=r0+vuelta(g-r0);q.suena('tintineo',{fuerza:.6})
  yield*durante(.46+.20*min(1,abs(r1-r0)/PI),(u,dt)=>{const k=suave(u);y.g=mez(g0,gT,k);R.position.lerpVectors(a,b,k);R.position.y=mez(a.y,b.y,k*k)+.05*sin(PI*k);R.rotation.set(-.05*sin(PI*k),mez(r0,r1,k),0,'YXZ');C.inclina=.14*k;q.plano([y.x+sin(y.g)*.17,SUELO+1.335-.06*k,y.z+cos(y.g)*.17],[mez(y.x+sin(y.g)*1.5,b.x,.6*k),SUELO+.835,mez(y.z+cos(y.g)*1.5,b.z,.6*k)],{fov:64,k:14,vmax:99})})
  R.rotation.set(0,g,0,'YXZ');q.posa(1);m.suelta();yield*espera(.13)}
 const otro=G.ocupa(l>0?s-1:s+1),lado=cz<18&&cz>12?-1:1
 // El postre queda detrás del vaso: con él, la cámara se pone de frente.
 let frente=false
 // La cámara, enfrente y a su izquierda: la cuchara no tapa la cara y detrás se ve comer a los demás. Si la
 // silla de enfrente ya tiene dueño, más de lado.
 const enfoca=(o={})=>{o={atras:.30,...o};const p=o.foco||V(cx+l*.63,1.165,cz-l*.03),c=o.cerca||0;frente&&!o.foco?q.plano([cx-l*(.36-.13*c),1.44-.03*c,cz-l*.05],[cx+l*.65,1.165+.02*c,cz-l*.05],{fov:50,k:2.6,...o}):otro?q.plano([cx+l*.16-c*l*.05,1.50-.12*c,cz+lado*(1.02-.16*c)],[p.x,p.y,p.z-.04*lado],{fov:50,k:2.6,...o}):q.plano([cx-l*(.17-.15*c),1.49-.07*c,cz+l*(.86-.17*c)],[p.x,p.y+.02*c,p.z],{fov:51,k:2.6,...o})}
 C.sinCabeza=false;q.sentada=true;C.inclina=0;const x0=cx+l*1.04,z0=cz-.44;y.y=SUELO;m.pon(x0,z0,g);enfoca({corte:true});q.suena('silla');const F={sienta:0};q.siente=F
 yield*durante(.44,(u,dt)=>{const k=suave(u);K.motion.seatMix=F.sienta=k;m.pon(mez(x0,cx+l*SITIO,k),mez(z0,cz,k),g);y.y=SUELO+.472*suave(u*1.15);C.inclina=.16*sin(PI*k);if(dt)K.anda(.5*(1-k),dt)});F.sienta=1;C.inclina=0;q.suena('silla',{fuerza:.5,tono:1.2})

 // ── Estado ── Lo lleno de la boca, el gusto, y lo que hay en cada mano.
 const e={tipo:null,P:V(),w:0,lleno:0,gusto:0,abre:0,lean:0,nuca:0,sed:0,tempo:1,actual:null,cosa:null,pan:null,pipa:0,mira:null,saca:0,pasma:0,cierra:0,aprieta:0,risa:0,rosa:0,sorbe:0,frio:0,ladea:0,quieta:0,toma:1},cargas={},plato=id=>B.platos.find(p=>p.id===id)
 // Cada plato que llega a la mesa, venga en la bandeja o lo traiga Montse, con sus bocados contados y el suyo listo en la punta.
 const enPunta=(k,g,t)=>{if(cargas[k])return;const c=cargas[k]=new T.Mesh(g,rica);c.name='En la punta';c.visible=false;B.piezas[t].add(c);return c}
 const prepara=p=>{p.k0=p.k;if(p.id===2||p.id===6||p.id===0)p.de=lim(Math.round(p.de*max(.6,p.k)),3,9);if(CON[p.id])enPunta(p.id,enTenedor(p.id),CON[p.id]);if(p.id===2){const c=enPunta('gamba',S0.gamba(),'tenedor');if(c){c.scale.setScalar(.9);c.position.set(0,.008,-.056);c.rotation.y=.6}}}
 B.platos.forEach(prepara)
 // La boca, donde la tenga en este momento.
 const boca=(o,dy=0)=>{const h=K.player.head;h.updateWorldMatrix(true,false);o.set(0,-.106+dy,.240).applyMatrix4(h.matrixWorld);return local(o,o)}
 const en=(p,c,dy=0)=>o=>{p.grupo.updateWorldMatrix(true,false);o.copy(c);o.y+=dy;p.grupo.localToWorld(o);return local(o,o)}
 const centro=(p,dy=0,o=V())=>{p.grupo.updateWorldMatrix(true,false);o.set(0,dy,0);p.grupo.localToWorld(o);return local(o,o)}
 const MIRA=[0,0];C.vista=MIRA
 // ── La cara y el cuerpo ── Un hilo aparte: masticar no para porque llegue el siguiente bocado.
 const rostro=m.guion(function*(){let t=0;while(true){const dt=yield;t+=dt;e.lleno=max(0,e.lleno-dt*(.42+.38*e.lleno));e.gusto=max(0,e.gusto-dt);const mas=e.lleno>.05,h=(k,x,v=14)=>cara[k]=hacia(cara[k]||0,x,v,dt)
  h('hincha',e.sorbe?-.2:min(1.45,e.lleno*1.05)*(.80+.20*sin(t*8.5))+e.rosa*.2,16);h('abre',max(e.abre,mas&&!e.sorbe?.13*max(0,sin(t*8.5)):0),26);h('tuerce',mas?.16*sin(t*4.2):0,12);h('sesga',mas?.5*sin(t*4.2):0,12);h('cierra',max(e.cierra,e.gusto>.1&&!e.abre?1:0),15);h('contenta',e.pasma||e.aprieta?0:e.gusto>0?1.7:.9,9);h('ceja',e.pasma?.9:e.gusto>0?.55:.22,10);h('saca',e.saca,20);h('pasma',e.pasma,20);h('aprieta',e.aprieta+e.sorbe*.35,16);h('risa',e.risa,14);h('tararea',e.sorbe?1.2:0,16)
  C.inclina=hacia(C.inclina,.05+e.lean,11,dt);C.nuca=hacia(C.nuca,e.nuca+(e.gusto>.1?-.10:0),10,dt);C.ladea=hacia(C.ladea,e.ladea+(e.gusto>.1?.045*sin(t*5):0),10,dt);C.tuerce=hacia(C.tuerce||0,e.gusto>.1?.07*sin(t*5+.6):0,9,dt)
  const o=typeof e.mira==='function'?e.mira(v):e.mira;if(o){mundo(o.x,o.y,o.z,w);const a=M.vista(w.x,w.y,w.z);MIRA[0]=hacia(MIRA[0],a[0],12,dt);MIRA[1]=hacia(MIRA[1],a[1],12,dt)}else{MIRA[0]=hacia(MIRA[0],.35*sin(t*.7),4,dt);MIRA[1]=hacia(MIRA[1],0,4,dt)}
  K.motion.seatMix=F.sienta}}())

 // ── El cubierto ── `P`, la punta; `w`, el giro de la muñeca: 0 pinchando, 1 en la boca. `toma`, de tumbado en la bandeja (0) a empuñado (1).
 const D0={tenedor:V(.30,-.74,.60),cuchara:V(.52,-.44,.62)},D1={tenedor:V(.86,.06,-.50),cuchara:V(.88,.02,-.46)},H0=[.42,.30,.10],H1=[-.10,1.75,-.20],D=V(),M4=new T.Matrix4(),O=V(),ECHADO=new T.Quaternion(),qA=new T.Quaternion(),qB=new T.Quaternion(),MANGO=.0304,mano={f:'pinza',toma:true,fija:true,v:26,goma:1.9,fuera:.75,alza:-.62,x:0,y:0,z:0,rx:0,ry:0,rz:0}
 const coloca=()=>{const t=B.piezas[e.tipo],a=D0[e.tipo],b=D1[e.tipo],s=1+.12*e.toma;D.lerpVectors(a,b,e.w).normalize();eje(D.x,D.y,D.z,D);M4.lookAt(O.set(0,0,0),D,UP);t.quaternion.setFromRotationMatrix(M4);if(e.toma<1){t.quaternion.slerp(ECHADO,1-e.toma);D.set(0,0,-1).applyQuaternion(t.quaternion)}t.position.copy(e.P).addScaledVector(D,-PUNTA[e.tipo]*s);t.scale.setScalar(s)
  for(let i=0;i<3;i++)mano[['rx','ry','rz'][i]]=mez(H0[i],H1[i],e.w);pinza(mano,O.copy(t.position).addScaledVector(D,-MANGO*s))}
 // Las yemas, en `p`.
 const pinza=(h,p)=>{h.toma=true;h.x=p.x;h.y=p.y;h.z=p.z;return h}
 const libre=p=>o=>{sitio(-.14,MESA_Y+.118,.30,o);if(p?.grupo)o.lerp(centro(p,.13,w),.34);o.y+=.006*sin(q.t*2.1);return o}
 const suya=[()=>{coloca();return mano},null];let coge0=null,alza=null
 // Cómo está echado en la bandeja, visto desde el local; devuelve dónde le queda la punta.
 const echado=o=>{const P=coge0.padre;P.updateWorldMatrix(true,false);ECHADO.setFromEuler(coge0.r).premultiply(P.getWorldQuaternion(qA)).premultiply(q.raiz.getWorldQuaternion(qB).invert());local(P.localToWorld(o.copy(coge0.p)),o);return o.addScaledVector(O.set(0,0,-1).applyQuaternion(ECHADO),PUNTA[e.tipo])}
 function*coge(tipo){if(e.tipo===tipo)return;if(e.tipo)yield*deja();if(e.cosa)yield*sueltaCosa();const t=B.piezas[tipo];t.updateWorldMatrix(true,false);local(t.localToWorld(v.set(0,0,MANGO)),v);const h=pinza({f:'pinza',rx:-1.05,ry:.2,rz:.2,v:30,goma:1.7,x:0,y:0,z:0},v);yield*m.lleva(0,h,.004,.24);q.suena('tintineo',{fuerza:.35,tono:1.3})
  coge0={padre:t.parent,p:t.position.clone(),r:t.rotation.clone()};e.tipo=tipo;echado(e.P);q.raiz.attach(t);e.toma=0;e.w=.2;m.mano(0,suya[0]);alza=m.guion(durante(.17/e.tempo,u=>{e.toma=suave(u)}))}
 function*deja(){const t=B.piezas[e.tipo],a=e.P.clone(),b=echado(V()),w0=e.w,k0=e.toma;alza?.mata();yield*durante(.19/e.tempo,u=>{const k=suave(u);e.P.lerpVectors(a,b,k);e.P.y+=.05*sin(PI*u);e.w=mez(w0,.2,k);e.toma=k0*(1-k)});coge0.padre.attach(t);t.position.copy(coge0.p);t.rotation.copy(coge0.r);t.scale.setScalar(1);e.tipo=null;e.toma=1;m.mano(0,null);q.suena('tintineo',{fuerza:.3})}
 function*va(destino,w1,dur,{alto=0,ease=suave,al}={}){const p0=e.P.clone(),w0=e.w,b=V();yield*durante(dur/e.tempo,(u,dt)=>{const k=ease(u);destino(b);e.P.lerpVectors(p0,b,k);e.P.y+=4*alto*u*(1-u);e.w=mez(w0,w1,k);al?.(u,dt)})}

 // ── Lo que pasa al morder ──
 const comidos={};function mastica(p,cuanto=.55){const n=comidos[p.id]=(comidos[p.id]||0)+1;e.lleno=min(1.6,e.lleno+cuanto);q.suena(SUENA[p.id],{tono:.94+.12*random()});e.nada=0
  if(n===1){e.gusto=1.05;enfoca({cerca:.55,k:3});q.dicho=q.t+1.7;M.dice('yo',elige(RICO[p.id]),{tarda:.25,dur:1.6})}else if(e.lleno>1.25&&!(q.dicho>q.t)){q.dicho=q.t+4;M.dice('yo',elige(['¡Mmmpf!','Mmmf… ¡mmpf!','¡Mm-mm!']),{dur:1.1})}else if(random()<.35)e.gusto=.7
  if(p.queda<=0)acabado(p)}
 const migas=(p,o,n,op={})=>M.motas(mundo(o.x,o.y,o.z),{n,color:Array.isArray(p)?p:[p.tono],vel:.28,sube:.42,cae:7,roza:.8,dur:.5,tam:.0058,crece:1,suave:0,ancho:.02,alfa:1,forma:'trozo',...op})
 // Se acaba un plato: el rasgueo del tenedor y el cerco de salsa, que pide pan.
 function acabado(p){if(CON[p.id]&&p.id!==5&&p.id!==9)q.suena('rasca',{delay:.12});if(!(q.dicho>q.t)){q.dicho=q.t+2.2;M.dice('yo',elige(p.id===11?['¡Ni una gota!']:['¡Ni el dibujo del plato!','¡Uno menos!','Limpio, limpio.','De este no queda ni rastro.']),{tarda:.35,dur:1.5})}}
 const cerco=p=>{if(p.cerco||![2,6,1,8].includes(p.id))return;p.cerco=true;const [a,b]=HUECOS[p.hueco],r=p.id===1?.036:.062,h=.0056+.0008+(p.id===1?.0085:.0062);q.cercos.pon(a,h,b,r,p.tono,1e3,.2);for(let i=0;i<4;i++){const t=i*1.7+p.id;q.cercos.pon(a+r*.8*cos(t),h+.0002*(i+1),b+r*.8*sin(t),r*(.18+.10*(i%3)),p.tono,1e3,.2)}}

 // ── Con cubierto ──
 function*pincha(p){
  const t=CON[p.id];yield*coge(t);const sopa=t==='cuchara',c=p.muerde(true);if(!c){p.muerde();return}
  if(p.id===2&&q.trastos.bandera.visible&&p.bandera){p.bandera=false;yield*banderita(p)}
  const carga=p.mejor&&cargas.gamba&&p.mejor.g===S0.gamba()?cargas.gamba:cargas[p.id];e.mira=o=>centro(p,.04,o);cerco(p);const lejos=p.hueco==='postre'?.24:p.hueco==='primero'||p.hueco==='mas'?.15:.05;e.lean=lejos
  yield*va(en(p,c,.034),0,.14,{alto:e.toma<1?.016:.010});yield*va(en(p,c,sopa?-.004:-.005),0,.065)
  q.suena(p.id===1?'sopa':t==='tenedor'?'tenedor':'lame',{fuerza:p.id===1?.35:.8,tono:.95+.1*random()});q.tiembla(.05);p.muerde();p.golpe(p.id===5?.8:.5);centro(p,c.y+.01,v);if(!sopa)migas(p,v,p.id===2||p.id===6?5:3);carga.visible=true
  if(sopa){const h=V(c.x+.014,c.y+.004,c.z-.012);yield*va(en(p,h),.10,.08)}
  // Arriba: la cabeza sale a buscarlo y la boca se abre a tiempo, ni antes ni después.
  e.lean=.13;e.mira=o=>o.copy(e.P);yield*va(o=>boca(o,p.id===1?-.004:0),1,p.id===1?.32:.24,{alto:.018,al:u=>{e.abre=.95*suave((u-.40)/.38)}})
  carga.visible=false;e.abre=0;e.lean=.02;e.mira=null
  if(p.id===7&&!comidos[7]){comidos[7]=1;yield*quema(p);return}
  mastica(p,p.id===1?.22:p.id===5||p.id===9?.42:.60);if(p.id===9)yield*helada();yield*espera(.05/e.tempo)}
 // La croqueta, que siempre quema.
 function*quema(p){e.lleno=.9;e.pasma=.9;e.rosa=1;q.suena('cruje');M.dice('yo','¡Uf, uf! ¡Quema, quema!',{dur:1.5});q.dicho=q.t+1.8;const o={f:'abierta',toma:true,rx:-.7,ry:1.57,rz:-3.14,v:30,goma:1.3,x:0,y:0,z:0};m.mano(1,()=>{boca(v);o.ry=1.57+.55*sin(q.t*22);eje(.05,.01,.115+.035*sin(q.t*22),w);o.x=v.x+w.x;o.y=v.y+w.y;o.z=v.z+w.z;return o});let t=0,h=0;while(t<.95){const dt=yield;t+=dt;e.abre=.45+.25*sin(t*22);if((h-=dt)<0){h=.17;q.suena('soplido',{tono:1.1+.2*random()});boca(v);M.motas(mundo(v.x,v.y,v.z),{n:3,color:['#ffffff'],vel:.2,sube:.35,cae:-.4,roza:1.5,dur:.6,tam:.03,crece:2,suave:1,ancho:.02,alfa:.35})}}e.abre=0;e.pasma=0;e.rosa=0;e.gusto=1;m.mano(1,null);if(p.queda<=0)acabado(p)}
 // El helado, deprisa: se sube a la cabeza.
 function*helada(){e.frio=(e.frioT&&q.t-e.frioT<1.05?e.frio:0)+1;e.frioT=q.t;if(e.frio<4||q.congelada)return;q.congelada=true;e.gusto=0;e.aprieta=1;e.cierra=1;e.nuca=.16;e.lean=.10;M.dice('yo','¡Ay, ay, ay! ¡La cabeza!',{dur:1.5});q.dicho=q.t+2;if(e.tipo)m.guion(va(o=>sitio(-.25,MESA_Y+.14,.28,o),.15,.22));const o={f:'abierta',toma:true,rx:-.55,ry:1.57,rz:-3.14,v:20,goma:1.4,x:0,y:0,z:0};m.mano(1,()=>{boca(v);eje(.03,.205,.030,w);o.x=v.x+w.x;o.y=v.y+w.y;o.z=v.z+w.z;return o});yield*durante(1.15,u=>{e.ladea=.05*sin(u*44)*(1-u)});e.aprieta=e.cierra=e.nuca=e.lean=0;e.ladea=0;e.gusto=.6;m.mano(1,null)}
 // La bandera de la montaña se queda plantada en el pan, o en el mantel si no hay.
 function*banderita(p){const f=q.trastos.bandera;q.raiz.attach(f);const a=f.position.clone(),n=B.platos.find(o=>o.id===10&&o.bocados===0),b=n?centro(n,.030):B.punto(.02,.006,.19,V()),r=f.rotation.clone();e.mira=()=>f.position;q.suena('toc',{tono:1.6,fuerza:.4});yield*durante(.30,u=>{f.position.lerpVectors(a,b,suave(u));f.position.y+=.14*sin(PI*u);f.rotation.set(r.x*(1-u),r.y+u*5,.2*sin(PI*u))});B.grupo.attach(f);m.aplasta(f,.8)}
 // Lo último del gazpacho se bebe del cuenco, como en casa. Y deja bigote.
 function*bebeCuenco(p){
  if(e.tipo)yield*deja();if(e.cosa)yield*sueltaCosa();const gr=p.grupo,padre=gr.parent,p0=gr.position.clone(),r0=gr.rotation.clone(),lv=p.l.nivel;cerco(p);const ag=i=>{const o={f:'cuenco',rx:-.25,ry:i?-.55:.55,rz:i?-1.0:1.0,fija:true,toma:true,v:24,goma:2,x:0,y:0,z:0};return ()=>{gr.updateWorldMatrix(true,false);v.set((i?1:-1)*.074,.026,-.010);gr.localToWorld(v);local(v,v);return pinza(o,v)}};m.mano(0,ag(0));m.mano(1,ag(1));e.mira=o=>centro(p,.05,o);e.lean=.18;yield*espera(.17);q.raiz.attach(gr);const a=gr.position.clone(),b=V(),aj=o=>{boca(o,-.012);eje(0,-.050,.080,w);return o.add(w)};let gi=0;const gira=t=>{gi=t;gr.quaternion.copy(qg).multiply(new T.Quaternion().setFromEuler(new T.Euler(-t,0,0)));p.vz0=-9.8*sin(t)*.9}
  yield*durante(.30/e.tempo,u=>{const k=suave(u);aj(b);gr.position.lerpVectors(a,b,k);gira(.10*k);e.abre=.4*suave((u-.6)/.4)});e.cierra=1;e.lean=.02;e.mira=null
  yield*durante(.80/e.tempo,(u,dt)=>{e.nuca=-.24*suave(u*1.4);aj(b);v.set(0,.056,-.080);gira(.10+.88*suave(u));eje(0,-.050*cos(gi)-.0,.080*cos(gi),w);boca(b,-.012);gr.position.copy(b).add(w);gr.position.y-=.004;p.l.nivel=lv*(1-u);if(dt&&(u*4|0)!==((u-dt/.8)*4|0)){q.suena('traga',{tono:.95+.12*random()});e.lleno=.35}});p.bocados=p.de;for(const o of p.R.piezas)o.vive=0;p.l.nivel=0
  yield*durante(.24/e.tempo,u=>{const k=suave(u);e.nuca=-.24*(1-k);padre.updateWorldMatrix(true,false);v.copy(p0);padre.localToWorld(v);local(v,v);gr.position.lerpVectors(gr.position,v,k*k);gira(gi*(1-k))});padre.attach(gr);gr.position.copy(p0);gr.rotation.copy(r0);p.vz0=0;q.posa(.4);m.suelta();e.cierra=0;e.abre=0;e.lleno=.1
  const h=K.player.head,b4=mesa.bigote;h.add(b4);b4.position.set(0,-.0895,.2562);b4.rotation.set(-.10,0,0);b4.scale.setScalar(1);b4.visible=true;e.bigote=true;e.gusto=0;m.guion(durante(.25,u=>b4.scale.set(salta(u),1,1)));enfoca({cerca:1.5,k:4,foco:V(cx+l*.70,1.17,cz)});M.dice('yo','¡Aaaah!',{dur:1});q.dicho=q.t+1.2;q.suena('reconoce',{fuerza:.5});const o=cercano();if(o){o.mira={x:y.x,y:1.2,z:y.z};o.atiende=2.2;habla(o,['¡Bonito bigote, guapa!','¡Mira, le ha salido bigote!'],{tarda:.8,dur:1.7});o.a.director.forzar('risa',1.6)}yield*espera(.55)}
 // Con la servilleta, y de paso se queda arrugada.
 function*limpiaBoca(){const sv=B.cub.getObjectByName('Servilleta'),o={f:'pinza',rx:-2.3,ry:-.5,rz:-.5,v:18,goma:2,x:0,y:0,z:0};e.bigote=false;sv.getWorldPosition(v);local(v,v);yield*m.lleva(1,pinza({f:'pinza',rx:-1.0,v:24,goma:1.3},v),.03,.18);const padre=sv.parent,p0=sv.position.clone();q.raiz.attach(sv);q.suena('servilleta');const a=sv.position.clone(),r0=sv.rotation.clone();m.mano(1,()=>{eje(.02,-.03,.02,w);o.x=sv.position.x+w.x;o.y=sv.position.y+w.y;o.z=sv.position.z+w.z;return o});const b4=mesa.bigote;e.cierra=1
  yield*durante(.24,u=>{const k=suave(u);boca(v);eje(.0,-.010,.022,w);v.add(w);sv.position.lerpVectors(a,v,k);sv.rotation.set(-1.35*k,g+PI,0,'YXZ');sv.scale.setScalar(1-.42*k)});q.suena('limpia');yield*durante(.42,u=>{boca(v);eje(.030*sin(u*PI*4),-.010,.022,w);sv.position.copy(v).add(w);b4.scale.x=max(.01,1-u*1.2)});b4.visible=false;e.cierra=0
  yield*durante(.22,u=>{padre.updateWorldMatrix(true,false);v.copy(p0);padre.localToWorld(v);local(v,v);sv.position.lerp(v,suave(u));sv.rotation.x=-1.35*(1-suave(u))});padre.attach(sv);sv.position.copy(p0);sv.rotation.set(.05,.5,0);sv.scale.set(.72,2.2,.72);m.mano(1,null);enfoca()}

 // ── Con las manos ── Pollo y sandía: se cogen, y se quedan en alto entre mordisco y mordisco.
 const POSE={8:{r:[.15,.15,-.35],m:[[.062,.021,0]],h:[[-1.5,.5,.9]],baja:.10,una:true},4:{r:[-.42,0,0],m:[[-.058,.028,.0],[.058,.028,.0]],h:[[-1.9,.6,.55],[-1.9,-.6,-.55]],baja:.13}}
 const qb=new T.Quaternion(),q1=new T.Quaternion();function*cogeCosa(p){if(e.cosa===p)return;if(e.tipo)yield*deja();if(e.cosa)yield*sueltaCosa();const P=POSE[p.id],o=p.mano,manos=P.m.map((r,i)=>{const h={f:'pinza',rx:P.h[i][0],ry:P.h[i][1],rz:P.h[i][2],v:26,fija:true,goma:2,x:0,y:0,z:0},c=V(...r);return ()=>{o.updateWorldMatrix(true,false);v.copy(c);o.localToWorld(v);local(v,v);return pinza(h,v)}});e.mira=()=>centro(p,.05,v);manos.forEach((h,i)=>m.mano(i,h));e.lean=p.hueco==='postre'?.24:.16;yield*espera(.17);p.casa={padre:o.parent,p:o.position.clone(),r:o.rotation.clone()};q.raiz.attach(o);q.suena(p.id===4?'lame':'tenedor',{fuerza:.4});e.cosa=p;qb.copy(qg).multiply(q1.setFromEuler(e3.set(...P.r,'XYZ')))
  const a=o.position.clone(),r=o.quaternion.clone();yield*durante(.24/e.tempo,u=>{const k=suave(u);reposo(p,w);o.position.lerpVectors(a,w,k);o.quaternion.slerpQuaternions(r,qb,k)})}
 const reposo=(p,o)=>{const P=POSE[p.id];boca(o,-P.baja);const a=eje(0,0,p.id===8?.10:.085,V());o.add(a);if(p.id===8)o.add(eje(-.05,0,0,V()));o.y-=.03;return o}
 function*sueltaCosa(){const p=e.cosa,o=p.mano;e.cosa=null;const {padre,p:p0,r}=p.casa,a=o.position.clone(),q0=o.quaternion.clone(),q9=new T.Quaternion();yield*durante(.22/e.tempo,u=>{const k=suave(u);padre.updateWorldMatrix(true,false);v.copy(p0);padre.localToWorld(v);local(v,v);o.position.lerpVectors(a,v,k);o.position.y+=.04*sin(PI*k);q9.setFromEuler(new T.Euler(r.x,g+r.y,r.z));o.quaternion.slerpQuaternions(q0,q9,k)});padre.attach(o);o.position.copy(p0);o.rotation.copy(r);m.suelta();q.posa(.25)}
 function*conLasManos(p){
  if(p.id===4&&e.pipa){yield*escupe();return}
  yield*cogeCosa(p);cerco(p);const c=p.muerde(true),o=p.mano,a=o.position.clone(),b=V();if(!c)return;e.lean=.14
  yield*durante(.17/e.tempo,u=>{const k=suave(u);w.copy(c).applyQuaternion(o.quaternion);boca(b);b.sub(w);o.position.lerpVectors(a,b,k);e.abre=1.0*suave((u-.1)/.5)});p.muerde();e.abre=0;q.tiembla(.08);boca(v);migas(p.id===4?['#e8454a','#f27a70']:['#b8601d','#e79a3c'],v,p.id===4?9:5,p.id===4?{forma:null,suave:0,tam:.0065,vel:.45}:{});mastica(p,.72);if(p.id===4){e.pipa=1;const [A,Z]=HUECOS[p.hueco];q.cercos.pon(A+(random()-.5)*.09,.0190,Z+(random()-.5)*.09,.007+.006*random(),'#e8555a',1e3,.2)}
  const d=o.position.clone();e.lean=.02;e.mira=null;yield*durante(.16/e.tempo,u=>{reposo(p,w);o.position.lerpVectors(d,w,suave(u))});if(p.queda<=0){e.pipa=0;yield*sueltaCosa();if(p.id===8){e.saca=1;q.suena('lame');yield*espera(.32);e.saca=0}}}
 // La pipa: donde se apunte. En el plato hace tic; en el vaso, canasta; al vecino, ni se te ocurra.
 let nPipa=0;function*escupe(){e.pipa=0;const i=nPipa++%18,r=esc.raton,pt=V(),vaso=B.de('vaso'),pl=plato(4)||B.platos[0];let gente=null
  if(q.conRaton&&r.visto){const c=K.camera,o=V(r.x,r.y,.5).unproject(c),d0=c.position;local(o,o);const p0=local(d0,V()),d=o.sub(p0);for(const p of G.sentados){const a=m.px(p.x,1.12,p.z,.16);if(a&&p!==pl&&hypot((a.x-r.x)*innerWidth/innerHeight,a.y-r.y)<a.r)gente=p}if(gente)pt.set(gente.x-sin(gente.g)*-.10,1.20,gente.z);else{const k=(MESA_Y+.012-p0.y)/d.y;if(k>0&&k<6)pt.copy(p0).addScaledVector(d,k);else centro(pl,.02,pt)}if(!gente&&hypot(pt.x-cx-l*.2,pt.z-cz)>.95)centro(pl,.02,pt)}
  else{centro(pl,.012,pt);pt.x+=(random()-.5)*.14;pt.z+=(random()-.5)*.16;if(vaso&&random()<.22)centro(vaso,.10,pt)}
  const enVaso=vaso&&!gente&&hypot(pt.x-centro(vaso,0,v).x,pt.z-v.z)<.045;if(enVaso)centro(vaso,.09,pt)
  e.mira=()=>pt;e.lleno=max(e.lleno,.7);e.aprieta=.6;yield*espera(.10/e.tempo);e.aprieta=0;e.lleno=.05;e.abre=.30;q.suena('pipa');const a=boca(V());m.guion(function*(){yield*durante(gente?.42:.26,u=>{v.lerpVectors(a,pt,u);v.y+=.13*4*u*(1-u)*(gente?1.5:1);mesa.pinta(i,v.x,v.y,v.z,u*9,u*14,1+1.1*sin(PI*u))});if(gente){mesa.pinta(i,0,-9,0,0);gente.a.director.animo?.({sorpresa:1});gente.mira={x:y.x,y:1.2,z:y.z};gente.atiende=2.6;gente.dice(M,elige(['¡Ep! ¿Quién ha sido?','¡Oye! ¡Que me has dado!','¿Llueven pipas o qué?']),{dur:1.8});e.risa=1;yield*espera(1.1);e.risa=0;return}
   if(enVaso){mesa.pinta(i,0,-9,0,0);vaso.golpe(1);q.suena('plop',{tono:1.5});M.dice('yo','¡Canasta!',{dur:1.2});q.dicho=q.t+1.4;q.suena('reconoce');return}const y1=pt.y;yield*durante(.16,u=>mesa.pinta(i,pt.x+.018*u,y1+.016*sin(PI*u),pt.z+.010*u,1+u*4,0))}());yield*espera(.12/e.tempo);e.abre=0;e.mira=null}

 // ── Pan ── Con la izquierda, sin soltar el tenedor. Si hay salsa en un plato, primero se moja.
 function*pan(p){const o=p.mano,h={f:'pinza',rx:-1.5,ry:-.6,rz:-.9,fija:true,v:26,goma:2,x:0,y:0,z:0};if(e.cosa)yield*sueltaCosa();if(e.pan!==p){e.lean=.15;yield*m.lleva(1,()=>pinza(h,centro(p,.030,v)),.03,.17);p.casa={padre:o.parent,p:o.position.clone(),r:o.rotation.clone()};q.raiz.attach(o);e.pan=p;q.suena('pan',{fuerza:.4});m.mano(1,()=>{v.set(0,.018,-.030).applyQuaternion(o.quaternion).add(o.position);return pinza(h,v)})}
  const A=new T.Quaternion().copy(qg).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.25,PI-.75,0,'YXZ'))),a=o.position.clone(),r=o.quaternion.clone(),b=V(),c=p.muerde(true),salsa=B.platos.find(s=>s.cerco&&s.queda<=0&&!s.limpio),lleva=(f,dur,qq=A)=>{a.copy(o.position);r.copy(o.quaternion);return durante(dur/e.tempo,u=>{const k=suave(u);f(b);o.position.lerpVectors(a,b,k);o.quaternion.slerpQuaternions(r,qq,k)})}
  if(salsa){const Z=new T.Quaternion().copy(qg).multiply(new T.Quaternion().setFromEuler(new T.Euler(.85,-.5,0,'YXZ'))),plano=t=>f=>{centro(salsa,.030,f);w.copy(c).applyQuaternion(Z);f.sub(w);eje(.045*cos(t),0,.045*sin(t),w);return f.add(w)};e.mira=n=>centro(salsa,.02,n);yield*lleva(plano(0),.17,Z);q.suena('rasca',{tono:.7});q.suena('limpia');yield*durante(.42/e.tempo,u=>{plano(u*PI*2.4)(b);o.position.copy(b)});const [x,z]=HUECOS[salsa.hueco];q.cercos.borra(x,z,.10);salsa.limpio=true;migas(p,centro(salsa,.02,v),4)}
  e.mira=()=>o.position;e.lean=.11;yield*lleva(f=>{w.copy(c).applyQuaternion(A);return boca(f).sub(w)},.21);e.abre=0;p.muerde();q.tiembla(.06);boca(v);migas(['#f6dfae','#d48a3a'],v,8);for(let i=0;i<2;i++)mesa.migas.pon(cx+l*(.05+.10*random()),cz-l*(.18*random()-.02));mastica(p,.66);e.lean=.02;e.mira=null
  yield*lleva(f=>{sitio(.21,MESA_Y+.20,.35,f);return f},.16);if(p.queda<=0){e.pan=null;m.mano(1,null);p.casa.padre.attach(o)}}
 function*sueltaPan(){const p=e.pan;if(!p)return;const o=p.mano;e.pan=null;const a=o.position.clone(),{padre,p:p0,r}=p.casa;yield*durante(.16/e.tempo,u=>{padre.updateWorldMatrix(true,false);v.copy(p0);padre.localToWorld(v);local(v,v);o.position.lerpVectors(a,v,suave(u))});padre.attach(o);o.position.copy(p0);o.rotation.copy(r);m.mano(1,null)}

 // ── Beber ── El vaso viene a la boca y la pajita la encuentra. Si se mantiene sobre él: pompas.
 function*bebe(p,aposta){
  if(e.cosa)yield*sueltaCosa();if(e.pan)yield*sueltaPan();const gr=p.grupo,padre=gr.parent,p0=gr.position.clone(),h={f:'vaso',toma:true,rx:.05,ry:-1.0,rz:0,fija:true,v:26,goma:2,x:0,y:0,z:0},pj=V(.066,.181,.006),qv=new T.Quaternion(),b=V();e.mira=n=>centro(p,.10,n);const pega=()=>pinza(h,centro(p,.046,v));if(e.tipo)m.guion(va(o=>sitio(-.25,MESA_Y+.15,.27,o),.1,.24))
  m.mano(1,pega);e.lean=.18;yield*espera(.17/e.tempo);q.raiz.attach(gr);const a=gr.position.clone(),r=gr.quaternion.clone();qv.copy(qg).multiply(new T.Quaternion().setFromEuler(new T.Euler(.10,PI/2+.35,0,'YXZ')));e.sorbe=1;const pon=f=>{w.copy(pj);if(!p.conPajita)w.set(-.036,.118,0);w.applyQuaternion(gr.quaternion);boca(f,.004);return f.sub(w)}
  yield*durante(.24/e.tempo,u=>{const k=suave(u);gr.quaternion.slerpQuaternions(r,qv,k);pon(b);gr.position.lerpVectors(a,b,k);e.lean=.10*k});e.mira=null
  let t=0,ult=0;const n0=p.l.nivel;if(aposta&&q.aprieta&&n0>.25&&p.gas!==0){let f=0;while(q.aprieta&&t<2.6){const dt=yield;t+=dt;if(t<.34)continue;pon(gr.position);e.lleno=1.1+.3*sin(t*17);if((ult-=dt)<0){ult=.30;q.suena('pompas',{tono:.9+.3*random()});p.golpe(.9);centro(p,.12,v);M.motas(mundo(v.x,v.y,v.z),{n:5,color:[p.tono,'#fff6e4'],vel:.35,sube:.7,cae:5,roza:.8,dur:.6,tam:.010,crece:1.2,suave:0,ancho:.03,alfa:.9})}f=min(1,f+dt*.7);p.l.espuma=max(p.l.espuma,f*.35);p.l.nivel=min(1.02,n0+f*.16)}
   if(t>.8){e.sorbe=0;e.risa=1;e.lleno=0;const o=cercano();if(o)habla(o,['¡Niña, que eso no es una piscina!','¡Ja, ja! Eso hacía yo de pequeña.','¿Te ayudo a soplar?'],{dur:1.9});for(let i=0;i<4;i++)q.cercos.pon(HUECOS.vaso[0]+(random()-.5)*.14,.0078+.0001*i,HUECOS.vaso[1]-.03+(random()-.5)*.08,.012+.014*random(),p.tono,1e3,.3);yield*espera(1.0);e.risa=0;p.l.nivel=n0;yield*bajar();return}}
  const j=p.bocados+1,n1=max(0,p.k0*(1-j/p.de)),ultimo=j>=p.de;p.bocados=j;q.suena(ultimo?'apura':'sorbe');yield*durante((ultimo?1.0:.46)/min(1.2,e.tempo),u=>{pon(gr.position);p.l.nivel=mez(n0,n1,u);p.l.espuma*=.97;if(ultimo)e.lleno=.12*sin(u*50)});p.l.mece(.35,q.t);q.suena('traga',{delay:.05});comidos[11]=(comidos[11]||0)+1;e.sorbe=0;e.sed=0;e.gusto=comidos[11]===1?1.0:.5;if(comidos[11]===1&&!(q.dicho>q.t)){q.dicho=q.t+1.6;M.dice('yo',elige(RICO[11]),{dur:1.4})}
  if(ultimo){p.muerde=()=>null;acabado(p);const o=cercano();if(o&&random()<.6){o.atiende=1.8;o.mira={x:y.x,y:1.2,z:y.z}}}yield*bajar()
  function*bajar(){const a=gr.position.clone(),r=gr.quaternion.clone(),q0=new T.Quaternion();e.lean=.02;yield*durante(.20/e.tempo,u=>{const k=suave(u);padre.updateWorldMatrix(true,false);v.copy(p0);padre.localToWorld(v);local(v,v);gr.position.lerpVectors(a,v,k);gr.quaternion.slerpQuaternions(r,qg,k)});padre.attach(gr);gr.position.copy(p0);gr.rotation.set(0,0,0);q.posa(.3);m.mano(1,null)}}

 // Quien está fuera de cuadro habla desde su lado de la pantalla, sin tapar el botón de salir.
 const habla=(o,L,op={})=>{const a=m.px(o.x,1.5,o.z),f=!a||abs(a.x)>.9||abs(a.y)>.95,d=m.cam.foco.clone().sub(m.cam.ojo),lado=(o.x-m.cam.ojo.x)*-d.z+(o.z-m.cam.ojo.z)*d.x;o.dice(M,elige(L),{...op,...f&&{en:[lado<0?.85:.15,.36]}})}
 const cercano=()=>{let o=null,n=6;for(const p of G.sentados){const d=hypot(p.x-cx,p.z-cz);if(d<n){n=d;o=p}}return o}
 // Qué toca ahora: seguir con lo mismo, un trago de vez en cuando, y el postre al final.
 const queda=p=>p&&p.queda>0,ORDEN=['primero','segundo','mas','pan','postre'],pend=()=>B.platos.filter(queda)
 const toca=()=>{const V0=B.de('vaso');if(queda(V0)&&e.sed>=4)return V0;const pn=B.de('pan');if(queda(pn)&&pn!==e.actual&&B.platos.some(s=>s.cerco&&s.queda<=0&&!s.limpio))return pn;if(queda(e.actual)&&e.actual!==V0&&!(e.actual.id===10&&B.platos.some(p=>p!==e.actual&&queda(p)&&CON[p.id]&&p.hueco!=='postre')))return e.actual;for(const h of ORDEN){const p=B.de(h);if(queda(p))return p}return queda(V0)?V0:null}
 function*bocado(p,aposta){e.actual=p.id===11||p.id===10&&e.actual&&queda(e.actual)?e.actual:p;e.nada=0
  if(e.bigote&&!(p.id===1))yield*limpiaBoca();if(e.pipa&&p.id!==4)yield*escupe()
  if(p.id===11){yield*bebe(p,aposta);return}e.sed++;if(p.id===10){yield*pan(p);return}const f=p.id===5||p.id===9;if(f!==frente){frente=f;enfoca()}
  if(e.pan&&(p.id===9||p.id===7&&!comidos[7]||p.id===1&&p.bocados>=p.de-2))yield*sueltaPan()
  if(p.id===1&&p.bocados>=p.de-2){yield*bebeCuenco(p);e.sed+=1;return}if(CON[p.id])yield*pincha(p);else{if(e.pan)yield*sueltaPan();yield*conLasManos(p)}}

 // ── El gorrión ── Llega a media comida, y si hay migas, mejor. Tocarlo es darle otra.
 let ave=null,visto=false,fueraAve=false;const t0=q.t
 const gorrion=()=>{ave=q.ambiente.gorrion(q,{cx,cz,l},mesa.migas);M.luego(1.25,()=>{if(!ave?.vivo)return;visto=true;if(!(q.dicho>q.t)){q.dicho=q.t+1.9;M.dice('yo',elige(['¡Hola, pajarito!','¡Eh, que esa miga es mía!','Mira quién viene a comer.']),{dur:1.7})}})}
 function*tiraMiga(){if(e.pan)yield*sueltaPan();const x=cx+l*(.03+.11*random()),z=cz-l*(.02+.20*random()),h={f:'pinza',rx:-1.0,v:22,goma:2,x:0,y:0,z:0};sitio(.08,MESA_Y+.13,.44,v);yield*m.lleva(1,pinza(h,v),.03,.16);const a=V(h.x,h.y,h.z);h.rx=-1.7;q.suena('grano',{fuerza:.7});yield*durante(.20,u=>mesa.migas.vuela(mez(a.x,x,u),mez(a.y,MESA_Y+.002,u*u)+.05*sin(PI*u),mez(a.z,z,u)));mesa.migas.vuela(0,-9,0);mesa.migas.pon(x,z);ave?.cebo(x,z);if(!(q.dicho>q.t)){q.dicho=q.t+1.6;M.dice('yo',ave?.comidas>=3?'¡Este ya no levanta el vuelo!':elige(['¡Toma, guapo!','¡Para ti!','Venga, una más.']),{dur:1.4})}m.mano(1,null)}

 // ── A comer ──
 q.dicho=q.t+1.4;const buen=cercano();if(buen)habla(buen,['¡Que aproveche!','¡Buen provecho, guapa!','¡Hala, a comer!'],{dur:1.5,tarda:.1});M.dice('yo',elige(['¡Gracias, igualmente!','¡Igualmente!']),{tarda:1.35,dur:1.2})
 if(q.debe){const p=q.debe;q.debe=null;yield*invita(p)}
 // Las manos se frotan antes de empezar; quien tenga prisa, las interrumpe.
 {const o=[0,1].map(i=>({f:'abierta',rx:-1.5,ry:i?-1.2:1.2,rz:0,v:14,goma:1.3,x:0,y:0,z:0}));for(const i of [0,1])m.mano(i,()=>{const p=sitio((i?1:-1)*.030,MESA_Y+.26,.27+.028*sin(q.t*17+i*PI),v);Object.assign(o[i],{x:p.x,y:p.y,z:p.z});return o[i]});q.suena('servilleta',{fuerza:.6});let t=0;q.fresca();while(t<.62&&!q.pulsado&&!q.aprieta)t+=yield;m.suelta()}
 const cosas=()=>[{ave:true,si:()=>!!ave?.vivo&&ave.p.y<MESA_Y+.1,p:()=>[ave.p.x,ave.p.y+.04,ave.p.z],r:.085,prio:-.12},...B.platos.map(p=>({plato:p,p:()=>{const c=centro(p.id===8||p.id===4||p.id===10?{grupo:p.mano}:p,.03,V());return [c.x,c.y,c.z]},r:p.id===11?.075:p.id===10?.07:.11,prio:p.queda<=0?.2:0})),{tripa:true,p:()=>[cx+l*.86,.98,cz],r:.13,prio:.3}]
 // Quien llega andando aún tiene apretada la tecla: para levantarse hay que volver a pulsarla.
 for(const k of ['KeyW','KeyS','ArrowUp','ArrowDown'])delete esc.teclas[k]
 enfoca();q.cosas=cosas();let tecla=0,ocio=0,llena=0,mano0=false
 while(pend().length){
  const dt=yield;tecla=q.aprieta?tecla+dt:0;let p=null,aposta=false
  if(q.pulsado){const c=q.pulsado;q.pulsado=null;q.conRaton=!!c.raton;p=c.cosa?.plato;if(c.cosa?.ave){yield*tiraMiga();ocio=0;continue}if(c.cosa?.tripa){if(q.t-llena<5)break;llena=q.t;M.dice('yo','¿Y me lo voy a dejar?',{dur:1.6});q.dicho=q.t+1.8;yield*tripa(.5);continue}if(c.raton&&!p&&!e.pipa){p=toca()}else if(!c.raton)p=toca();else if(!p)p=e.actual;aposta=!!c.cosa?.plato;if(p&&!queda(p)){vacio(p);continue}}
  else if(tecla>.30)p=e.pipa&&e.actual?.id===4?e.actual:toca()
  const T0=esc.teclas;if(T0.KeyW||T0.KeyS||T0.ArrowUp||T0.ArrowDown)break
  if(!ave&&!fueraAve&&!frente&&q.t-t0>(mesa.migas.cerca(cx,cz)?5.5:9))gorrion();if(ave&&!ave.vivo){ave=null;fueraAve=true}
  if(p){e.tempo=tecla>.30?1.28:1;ocio=0;yield*bocado(p,aposta);q.cosas=cosas();if(e.nada===0&&!e.gusto)enfoca();q.fresca();continue}
  // Entre bocado y bocado: el cubierto en el aire, la vista por la sala.
  ocio+=dt;esc.ensenaSi('toca',dt,B.platos.some(p=>p.bocados)?7:2.4);e.mira=ave?.vivo&&visto?ave.p:null;if(e.tipo){const d=libre(e.actual)(V());e.P.lerp(d,1-exp(-9*dt));e.w=hacia(e.w,.22,8,dt)}else if(e.cosa){reposo(e.cosa,w);e.cosa.mano.position.lerp(w,1-exp(-9*dt))}
  if(ocio>3.2&&e.bigote){yield*limpiaBoca()}if(ocio>1.2&&!mano0){mano0=true;enfoca()}if(ocio<.1)mano0=false}
 function vacio(p){q.suena('tenedor',{fuerza:.6});M.dice('yo',p.id===11?'Ya no queda…':'¡Si ya no queda nada!',{dur:1.2});q.dicho=q.t+1.4;p.golpe?.(.4)}
 // La casa invita: Montse trae otro de lo que salió volando, por el lado del pasillo que deja ver a las dos.
 function*invita(p){const u=G.montse,L=otro?-lado:-l,gm=L<0?0:PI;u.manda=true;u.y=SUELO;u.pon(cx+l*.10,cz+L*1.05,gm);u.ve(cx+l*.24,cz+L*.74,gm,1.2);const n=p;n.pon?.(n.id===11?.8:1);n.bocados=0;prepara(n);n.grupo.visible=true;q.raiz.add(n.grupo);n.grupo.rotation.set(0,g,0);const o=()=>{const h=u.manos[0].p;n.grupo.position.set(h.x+.02,h.y-.03,h.z-L*.05)};const d={f:'pinza',rx:-1.0,v:11,x:0,y:1.12,z:0};u.mano(0,()=>{const a=u.delante(-.10,1.0,.32);d.x=a.x;d.z=a.z;return d});otro?q.plano([cx+l*.06,1.55,cz+lado*1.16],[cx+l*.40,1.19,cz-lado*.30],{fov:57,k:3.2,vmax:4}):enfoca({foco:V(cx+l*.52,1.16,cz-l*.10),fov:56,k:3});u.mira={x:y.x,y:1.2,z:y.z};u.cara.contenta=1.7;e.mira=()=>({x:u.x,y:1.45,z:u.z});const h=m.guion(function*(){while(true){o();yield}}());yield*espera(.55);u.dice(M,'Toma, reina. Invita la casa.',{dur:1.9});yield*espera(.35);h.mata();const [a,b]=HUECOS[p.hueco],c=B.punto(a,.0064,b,V()),s0=n.grupo.position.clone();yield*durante(.34,u2=>{const k=suave(u2);n.grupo.position.lerpVectors(s0,c,k);n.grupo.position.y+=.05*sin(PI*k)});q.sueltos.delete(n);B.toma(n,p.hueco);n.grupo.position.set(a,.0064,b);n.grupo.rotation.set(0,0,0);q.posa(.6);e.gusto=.8;u.suelta();yield*espera(.35);e.mira=null;enfoca();G.vuelveMontse()}
 // Las dos manos en la barriga.
 function*tripa(s0){if(e.tipo)yield*deja();if(e.cosa)yield*sueltaCosa();if(e.pan)yield*sueltaPan();const o=[0,1].map(()=>({f:'abierta',rx:-.55,rz:0,v:13,goma:1.2,x:0,y:0,z:0}));for(const i of [0,1])m.mano(i,()=>{const a=q.t*5+i*PI;sitio((i?.055:-.055)+.022*cos(a),y.y+.40+.022*sin(a),.155,v);o[i].x=v.x;o[i].y=v.y;o[i].z=v.z;o[i].ry=i?-1.1:1.1;return o[i]});e.nuca=-.08;yield*espera(s0);e.nuca=0;m.suelta()}

 // ── Y a quedarse a gusto ──
 ave?.echa();q.cosas=[];esc.ensenaSi(null,0);const dejo=pend().length>0;if(e.bigote)yield*limpiaBoca();if(e.tipo)yield*deja();if(e.cosa)yield*sueltaCosa();if(e.pan)yield*sueltaPan()
 if(!dejo&&B.platos.length){enfoca({cerca:.5,k:2.6});e.gusto=1.3;M.dice('yo',elige(['¡Estoy que reviento!','¡No me cabe ni un guisante!','¡Qué bien se come aquí!']),{dur:1.7});yield*tripa(1.25)
  const V0=B.platos.find(p=>p.id===11);if(V0?.gas){q.suena('eructo');q.tiembla(.3);e.gusto=0;e.abre=.75;e.pasma=.5;yield*espera(.42);e.abre=0;e.pasma=1;const o={f:'abierta',toma:true,rx:-.80,ry:-1.57,rz:3.14,v:26,goma:1.35,x:0,y:0,z:0};m.mano(0,()=>{boca(v);eje(-.006,.000,.030,w);o.x=v.x+w.x;o.y=v.y+w.y;o.z=v.z+w.z;return o});M.dice('yo','¡Uy! ¡Perdón!',{dur:1.3,tarda:.15});const c=cercano();if(c){c.atiende=2.5;c.mira={x:y.x,y:1.2,z:y.z};M.luego(.5,()=>{c.a.director.forzar('risa',1.8);habla(c,['¡Salud!','¡Jesús! ¡Qué susto!','Eso es que estaba bueno.'],{dur:1.5})})}yield*espera(.75);e.pasma=0;e.risa=1;yield*espera(.55);e.risa=0;m.suelta()}}
 for(const k in cargas)cargas[k].removeFromParent();q.comido=!dejo;e.mira=null;K.motion.seatMix=1
 // En pie, con la bandeja otra vez en las manos.
 rostro.mata();q.sentada=false;q.suena('silla',{fuerza:.8});C.vista=null;for(const k in cara)cara[k]=0;Object.assign(C,{inclina:0,nuca:0,ladea:0,tuerce:0,sinCabeza:true});F.sienta=0;K.motion.seatMix=undefined;q.siente=null;y.y=SUELO;mesa.bigote.visible=false}
