// La casa del loco y la tierra del tocón, jugadas de verdad: la verja, el timbre, el «¿a que no te atreves?» y dibujar con el
// palito, con teclas y ratón o con el dedo. Lo que se recuerda, se recuerda; e irse a medias, en la fase que sea,
// no deja nada colgando: ni la cámara, ni las manos, ni los críos, ni una capa por encima.
//   node prueba-loco.cjs [--tactil]
const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/loco-movil':'qa/loco'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert,wait})=>{
 const cdp=movil?await p.context().newCDPSession(p):null,dedo=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 const baja=async(x,y)=>{if(movil)return dedo('touchStart',x,y);await p.mouse.move(x,y);await p.mouse.down()},mueve=(x,y)=>movil?dedo('touchMove',x,y):p.mouse.move(x,y),sube=()=>movil?dedo('touchEnd'):p.mouse.up()
 const foto=async(n,k=1)=>{await ev(k=>test.step(k,1/60),k);await wait(150);await p.screenshot({path:dir+'/'+n+'.jpg',quality:90})}
 const anda=(n,d=1/30)=>ev(([n,d])=>test.sim(n,d),[n,d]),actua=()=>movil?p.tap('#act'):key('KeyE')
 const mando=async(k,s=0)=>{const q=await p.locator(`[data-k="${k}"]:visible`).boundingBox();await baja(q.x+q.width/2,q.y+q.height/2);if(s)await anda(s);await sube()}
 // Salir como sale cualquiera: con Escape o con la flecha de arriba.
 const fuera=async()=>{if(movil)await p.locator('.jLoco:visible button,.jAtreves:visible button').first().tap();else await key('Escape')}
 await ev(()=>{
  test.stop();test.audio.activar(false);test.start(43);test.sim(20,1/30)
  const V=window.V=test.vivo,M=window.M=V.M,K=window.K=M.K,L=window.L=M.loco,Q=window.Q=L.tierra,lente=K.camera.fov
  window.hasta=(n,f,d=1/30)=>{for(let i=0;i<n;i++){if(f())return i;test.sim(1,d)}return f()?n:-1}
  // Lo que no puede quedar cuando ya no se está jugando.
  window.restos=()=>{const q=K.p,y=M.suelo(q.x,q.z),n=[...document.querySelectorAll('.jLoco,.jAtreves')].filter(e=>e.getClientRects().length).length
   return [K.activo&&'motor',K.motion.encargo&&'cuerpo',n&&'capa',L.C.capa.visible&&'puños',!K.player.root.visible&&'nadie',Math.abs(q.y-y)>.03&&'en el aire',Math.abs(K.camera.fov-lente)>1&&'lente '+K.camera.fov,K.gente.some(b=>V.dueno.get(b.i)==='prestado')&&'prestado',Q.pal.s.modo!=='fuera'&&'palito',L.V.abierto&&'verja',L.B.abierto&&'timbre',L.B.s.larga&&'la nota',eco()&&'una voz'].filter(Boolean)}
  window.px=(x,z)=>{const c=K.camera;c.updateMatrixWorld();const v=c.position.clone().set(x,Q.S.alto(x,z),z).project(c);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}
  window.verja=()=>{const q=L.enMundo(L.PIE[0]+.2,0,L.PIE[1]-.9);test.resetPose(q.x,q.z,.118,0);test.sim(14,1/30);test.step(1,1/30);return test.proxima()?.label}
  window.timbre=()=>{const q=L.enMundo(-.75,0,5.3);test.resetPose(q.x,q.z,Math.PI+.118,0);test.sim(14,1/30);test.step(1,1/30);return test.proxima()?.label}
  // Las voces de dentro que siguen en el aire (las que se están borrando ya no cuentan).
  window.eco=()=>[...document.querySelectorAll('.dicho.eco')].filter(e=>!e.firstChild.getAnimations().some(a=>a.effect.getTiming().fill==='forwards')).map(e=>e.textContent).join(' ')
  window.tocon=()=>{test.resetPose(223.6,373.9,Math.PI,test.floorAt(223.6,373.9));test.sim(14,1/30);test.step(1,1/30);return test.proxima()?.label}
 })

 // ── 1 · La verja ──
 assert(/Asomarte/.test(await ev(()=>verja())),'no se ofrece asomarse')
 await actua();assert(await ev(()=>hasta(60,()=>L.V.s.modo==='verja'))>=0,'no llega a agarrarse')
 // Zarandearla: con el espacio, o con el dedo apretado. Se queda contando y la casa contesta.
 if(movil)await baja(150,420);else await p.keyboard.down('Space');await anda(26);await foto('zarandeo');await anda(14);if(movil)await sube();else await p.keyboard.up('Space')
 const golpes=await ev(()=>L.V.s.dio);assert(golpes>=3,'la verja no suena: '+golpes)
 await anda(20);assert((await ev(()=>L.mem.w||0))>0,'la casa no contesta al zarandeo')
 // Gritar: cuanto más aire, más largo. El eco repite y se aparta.
 const g0=await ev(()=>L.mem.g||0);if(movil)await mando('voz',24);else{await p.keyboard.down('KeyQ');await anda(24);await p.keyboard.up('KeyQ')}
 await anda(8);assert(await ev(()=>!!document.querySelector('.dicho.grito')),'no se oye el grito');await foto('grito')
 assert.equal(await ev(()=>L.mem.g),g0+1);assert(await ev(()=>hasta(90,()=>!!document.querySelector('.dicho.eco')))>=0,'no hay eco');await anda(150)
 // La piedrecita: se tira y vuelve.
 const p0=await ev(()=>L.mem.p||0);if(movil)await mando('piedra',20);else{await p.keyboard.down('KeyR');await anda(20);await p.keyboard.up('KeyR')}
 await anda(12);assert.equal(await ev(()=>L.mem.p),p0+1,'no sale la piedra')
 // Asomarse: los ojos se hacen a lo oscuro, se mira a los lados y dentro pasan cosas.
 if(movil)await mando('ojo');else await key('KeyE');assert(await ev(()=>hasta(60,()=>L.V.s.modo==='ojo'))>=0,'no se asoma')
 const a=await ev(()=>{const r=[K.player.root.visible,L.C.capa.visible,L.A.dentro.ojo.value];test.sim(100,1/30);r.push(L.A.dentro.ojo.value,L.V.s.f);return r});assert(!a[0]&&a[1],'ni barrotes ni puños delante de la cara');assert(a[3]>a[2]+.2,'los ojos no se hacen a lo oscuro '+a)
 if(movil){await baja(200,430);await anda(1);await mueve(90,430);await anda(8);await sube()}else{await p.keyboard.down('ArrowRight');await anda(16);await p.keyboard.up('ArrowRight')}
 assert(Math.abs(await ev(()=>L.V.s.f)-a[4])>.15,'no se mira a los lados');await foto('dentro')
 assert(await ev(()=>hasta(420,()=>!!L.D.va))>=0,'dentro no pasa nada')
 // Dentro se enteran de adónde se mira. La silla solo se acerca cuando no se la ve (o en un parpadeo) y, si la pillan, vuelve al principio.
 const si=await ev(()=>{const s=L.V.s,D=L.D,ve=f=>{s.libre=true;s.f=f;s.v=0;test.sim(12,1/30);return D.mirando(-2.92,1.1,.08,.3)};D.corta();const r=[ve(-.56),ve(.5)];ve(.2);D.empieza('silla');let q=D.silla(),visto=0;const L2=[];for(let i=0;i<900&&D.va?.id==='silla';i++){const p=q;test.sim(1,1/30);q=D.silla();if(q!==p){L2.push(q[1]);if(L.C.tapa<.9&&D.seVe(p[0],.55,p[1]))visto++}}return [r,L2,visto]})
 assert.deepEqual(si[0],[true,false],'no saben adónde se mira');assert.deepEqual([si[1].length,si[1][3],si[2]],[4,2.78,0],'la silla '+JSON.stringify(si))
 await fuera();await anda(6);assert.deepEqual(await ev(()=>restos()),[],'al irse de dentro')
 // Irse a medias.
 for(const [n,f] of [['llega',()=>test.sim(8,1/30)],['agarrado',()=>test.sim(40,1/30)],['a medio grito',()=>{test.sim(40,1/30);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));test.sim(8,1/30)}],['con la piedra',()=>{test.sim(40,1/30);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));test.sim(14,1/30)}],['asomándose',()=>{test.sim(40,1/30);L.V.asoma();test.sim(12,1/30)}],['apartándose',()=>{test.sim(40,1/30);L.V.asoma();test.sim(40,1/30);L.V.aparta();test.sim(4,1/30)}]]){
  await ev(()=>{verja();L.V.entrar()});await ev(f);await fuera();await anda(8);assert.deepEqual(await ev(()=>restos()),[],'la verja, '+n)}
 console.log('La verja: '+golpes+' golpes, grito, eco, piedra y asomarse; seis maneras de irse')

 // ── El timbre de delante ──
 // Se aprieta y no suena nada. Al rato, alguien lo hace con la boca.
 const aprieta=()=>movil?baja(200,500):p.keyboard.down('Space'),suelta=()=>movil?sube():p.keyboard.up('Space'),llama=async()=>{await aprieta();await anda(3,1/60);await suelta()}
 await ev(()=>{L.mem.b=0});assert.equal(await ev(()=>timbre()),'Llamar al timbre');await actua();assert(await ev(()=>hasta(40,()=>L.B.s.modo==='timbre'))>=0,'no llega al timbre');await anda(12)
 await llama();await anda(10);assert.deepEqual(await ev(()=>[L.B.s.golpes.length,L.B.s.aprieta,eco()]),[1,false,''],'un toque es un timbrazo, y no suena');await anda(6);await foto('timbre-oye',9)
 assert(await ev(()=>hasta(60,()=>/din, don/.test(eco())))>=0,'no contesta nadie');assert.equal(await ev(()=>L.mem.b),1);await anda(18);await foto('timbre-susto');assert(await ev(()=>hasta(220,()=>!L.B.s.ocupa))>=0,'se queda pasmada')
 // Con una nota larga aguanta lo que aguante el dedo, hasta quedarse sin aire.
 await aprieta();assert(await ev(()=>hasta(60,()=>!!L.B.s.larga))>=0,'no aguanta la nota');await anda(30);await foto('timbre-nota',14);await suelta();await anda(4);assert(/di{4,}n, don/.test(await ev(()=>eco())),'no acaba la nota: '+await ev(()=>eco()));await ev(()=>hasta(200,()=>!L.B.s.ocupa))
 await aprieta();assert(await ev(()=>hasta(200,()=>/cof/.test(eco())))>=0,'no se queda sin aire');await suelta();await ev(()=>hasta(240,()=>!L.B.s.ocupa))
 // Hay un ritmo que se sabe. Y a quien lo funde, que ya va.
 if(!movil){for(const n of [23,9,9,23,0]){await key('Space');await anda(n+5,1/60)}assert(await ev(()=>hasta(60,()=>/din, din/.test(eco())))>=0,'no se la sabe');await ev(()=>hasta(200,()=>!L.B.s.ocupa))}
 for(let i=0;i<8;i++){await llama();await anda(4,1/60)}assert(await ev(()=>hasta(60,()=>/YA VA/.test(eco())))>=0,'no se harta');await ev(()=>hasta(200,()=>!L.B.s.ocupa));await fuera();await anda(6);assert.deepEqual(await ev(()=>restos()),[],'al irse del timbre')
 // La segunda vez le cuenta que se entra por detrás, y la deja mirando hacia allí.
 await ev(()=>{L.mem.b=1;timbre();L.B.entrar();test.sim(24,1/30)});await llama();assert(await ev(()=>hasta(420,()=>/por detrás/.test(eco())))>=0,'no dice por dónde');await foto('timbre-detras',14)
 assert(await ev(()=>hasta(200,()=>!K.activo))>=0,'no la suelta');await anda(6);assert.deepEqual(await ev(()=>[restos(),L.mem.b,Math.sin(K.rumbo)>.8]),[[],2,true],'no se queda mirando a la esquina')
 for(const [n,b,f] of [['llega',0,()=>test.sim(6,1/30)],['apretando',0,()=>{test.sim(26,1/30);dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));test.sim(8,1/30)}],['con la nota puesta',0,()=>{test.sim(26,1/30);dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));test.sim(60,1/30)}],['del susto',0,()=>{test.sim(26,1/30);L.B.s.golpes.push(L.B.s.tt);test.sim(44,1/30)}],['con el cable',0,()=>{test.sim(26,1/30);L.B.s.golpes.push(L.B.s.tt);test.sim(90,1/30)}],['yéndose',1,()=>{test.sim(26,1/30);L.B.s.golpes.push(L.B.s.tt);test.sim(212,1/30)}],['mirando a la esquina',1,()=>{test.sim(26,1/30);L.B.s.golpes.push(L.B.s.tt);test.sim(384,1/30)}]]){
  await ev(b=>{L.mem.b=b;timbre();L.B.entrar()},b);await ev(f);assert(await ev(()=>L.B.abierto),'se cierra solo, '+n);await fuera();await ev(()=>{dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));test.sim(8,1/30)});assert.deepEqual(await ev(()=>restos()),[],'el timbre, '+n)}
 console.log('El timbre: contesta, aguanta la nota, se harta y dice por dónde se entra; siete maneras de irse')

 // ── 2 · «¿A que no te atreves?» ──
 const reta=()=>ev(()=>{V.ratos.acaba();for(const i of [0,4,22,13,7,9])M.soltar(i,true);test.sim(2,1/30);const q=L.enMundo(1.6,0,-7.6);test.resetPose(q.x,q.z,1.25,0);test.sim(6,1/30);const s=V.ratos.prueba('atreves');if(!s)return null;test.sim(110,1/30);const e=L.enMundo(3.9,0,-5.6);test.resetPose(e.x,e.z,1,0);test.sim(16,1/30);test.step(1,1/30);return [s.q.length,s.q.every(q=>q.est==='pila'),test.proxima()?.label]})
 const r=await reta();assert(r&&r[0]>=3&&r[1],'la pandilla no se amontona '+r);assert(/atreves/.test(r[2]),'no te pican: '+r[2]);await foto('pandilla')
 await actua();const pica=()=>ev(()=>hasta(70,()=>V.ratos.va?.j?.fase==='pica'));assert(await pica()>=0,'no arranca el reto')
 // Un toque pasa cada frase; manteniendo se va hasta el candado y no se suelta.
 for(let i=0;i<14&&await ev(()=>V.ratos.va.j.fase==='pica'||V.ratos.va.j.fase==='empuja');i++){if(movil){await baja(200,500);await sube()}else await key('Space');await anda(14)}
 if(movil)await baja(200,500);else await p.keyboard.down('KeyW')
 assert(await ev(()=>hasta(700,()=>V.ratos.va.j.fase==='candado'&&V.ratos.va.j.n>=3))>=0,'no se llega a tocar el candado: '+await ev(()=>V.ratos.va.j.fase));await foto('candado')
 assert(await ev(()=>hasta(900,()=>V.ratos.va.j.fase==='corre'))>=0,'no se echa a correr: '+await ev(()=>V.ratos.va.j.fase));await anda(40);await foto('corre')
 if(movil)await sube();else await p.keyboard.up('KeyW')
 assert(await ev(()=>hasta(500,()=>V.ratos.va.j.fase==='cuentos'))>=0,'no se para nadie');await anda(60);await foto('cuentos')
 const m=await ev(()=>[L.mem.n,L.mem.r]);assert(m[0]>=1&&m[1]>=3,'no se apunta lo aguantado '+m)
 await fuera();await anda(20);await ev(()=>{V.ratos.acaba();test.sim(20,1/30)});assert.deepEqual(await ev(()=>restos()),[],'al irse de los cuentos');assert.equal(await ev(()=>K.gente.filter(b=>b.orden?.conduce).length),0,'se queda gente en vilo')
 for(const f of ['pica','empuja','va','candado','final','corre']){
  assert(await reta(),'no se vuelven a juntar');await actua();assert(await pica()>=0,'no arranca, '+f)
  await ev(f=>{const j=V.ratos.va.j;if(f==='pica')return test.sim(30,1/30);j.ch=null;if(f==='empuja'){j.pasa('empuja');test.sim(14,1/30);return}
   if(f==='va'){j.u=1;j.pasa('va');test.sim(10,1/30);return}
   j.u=j.ida.l;const o=j.ida.en(j.u);K.p.x=o.p.x;K.p.z=o.p.z;test.sim(1,1/30);j.pasa('ante');dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));hasta(200,()=>j.fase==='candado'&&j.n>=2)
   if(f!=='candado'){dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));hasta(300,()=>j.fase===f);test.sim(14,1/30)}},f)
  assert.equal(await ev(()=>V.ratos.va.j.fase),f);await fuera();await ev(()=>{dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));test.sim(10,1/30);V.ratos.acaba();test.sim(10,1/30)})
  assert.deepEqual(await ev(()=>restos()),[],'el reto, en '+f);assert.equal(await ev(()=>K.gente.filter(b=>b.orden?.conduce).length),0,'gente en vilo en '+f)}
 console.log('El reto: hasta '+m[1]+' con la mano en el candado; seis maneras de irse')

 // ── 3 · La tierra del tocón ──
 const T=await ev(()=>{const h=(x,z)=>test.floorAt(x,z);test.start(42);test.resetPose(222.2,374.4,2.4,h(222.2,374.4));hasta(60,()=>Q.S.listo);Q.S.borra();Q.mem.t=null
  const cruza=(a,b)=>test.camino({x:a[0],z:a[1]},[b])?.length||0
  return {listo:Q.S.listo,hondo:[h(222.2,372.9)-h(223.0,372.95),h(223.6,373.4)-h(223.6,372.95)],cruza:[cruza([222.0,372.95],[225.2,372.95]),cruza([223.1,374.2],[223.1,370.6])]}})
 assert(T.listo&&T.hondo.every(h=>h>.035&&h<.12),'el alcorque no es un hueco '+T.hondo);assert(T.cruza.every(Boolean),'el hueco corta el paso')
 // Sentarse en el tocón sigue siendo sentarse en el tocón.
 const s=await ev(()=>{test.resetPose(222.3,371.6,1.57,test.floorAt(222.3,371.6));test.sim(20,1/30);const e=test.events.find(e=>e.tocon);test.act(e);test.sim(50,1/30);const y=K.p.y;test.act(e);test.sim(50,1/30);return [y,test.get().active,K.p.y]});assert(Math.abs(s[0]-.585)<.06,'no se sienta '+s)
 assert.equal(await ev(()=>tocon()),'Dibujar en la tierra');await actua();await anda(40)
 // Quien no quiera ver cómo la arranca, que pinte: un toque y ya está.
 if(movil){await baja(200,430);await sube()}else await key('ArrowLeft');assert(await ev(()=>hasta(40,()=>Q.pal.s.modo==='dibuja'))>=0,'no se pone a dibujar');await anda(40)
 const traza=async P=>{for(const [i,q] of P.entries()){const [x,y]=await ev(q=>px(...q),q);if(i)await mueve(x,y);else await baja(x,y);await anda(3,1/60)}await sube();await anda(3,1/60)}
 const ronda=(x,z,r)=>Array.from({length:13},(_,i)=>[x+r*Math.sin(i/12*6.283),z+r*Math.cos(i/12*6.283)])
 const n0=await ev(()=>Q.S.trazos.length);await traza(ronda(223.55,372.82,.13));await traza([[223.50,372.79],[223.505,372.80]]);await traza([[223.60,372.79],[223.605,372.80]]);await foto('dibujo')
 const d=await ev(()=>({n:Q.S.trazos.length,surco:Q.S.en(223.55,372.95),lado:Q.S.en(223.55,372.99),medio:Q.S.en(223.55,372.87),guarda:K.partida.alcorque?.s?.length||0}));assert.equal(d.n,n0+3,'trazos '+JSON.stringify(d));assert(d.surco<-.007&&d.lado>-.004&&d.medio>-.004,'el surco no se hunde '+JSON.stringify(d));assert(d.guarda>20,'no se guarda')
 // Con las flechas anda y con el espacio pincha.
 if(!movil){const x=await ev(()=>Q.pal.P.x);await p.keyboard.down('ArrowRight');await anda(30,1/60);await p.keyboard.up('ArrowRight');await anda(3);await key('Space');await anda(3);const f=await ev(()=>[Q.pal.P.x,Q.S.trazos.length,Q.S.en(Q.pal.P.x-.05,Q.pal.P.z)]);assert(f[0]>x+.08&&f[1]===d.n+2&&f[2]<-.006,'las flechas no pintan '+f)}
 // La canica sale en cuanto se la toca, y rueda.
 await traza([[223.78,372.70],[223.86,372.70],[223.93,372.71]]);await anda(20);assert(await ev(()=>Q.B.c.suelta),'la canica no sale')
 // Por el otro lado de la vara, se borra solo por donde se pasa.
 if(movil)await mando('escoba');else await key('KeyQ');await anda(14);assert.equal(await ev(()=>Q.pal.s.util),'escoba')
 await traza([[223.42,372.95],[223.50,372.96],[223.60,372.95],[223.68,372.93]]);await traza([[223.68,372.94],[223.55,372.95],[223.44,372.94]]);await foto('borrado');assert((await ev(()=>Q.S.en(223.55,372.95)))>-.005,'no se borra');assert((await ev(()=>Q.S.en(223.55,372.69)))<-.006,'se borra lo que no se ha tocado')
 // Quien se arrima a adivinar viene solo, y con un toque se sigue pintando.
 if(movil)await mando('escoba');else await key('KeyQ');for(const x of [223.2,223.3,223.4])await traza([[x,372.70],[x+.02,372.78]])
 assert(await ev(()=>{Q.pal.s.tt=20;return hasta(260,()=>Q.pal.s.vino&&Q.pal.s.charla&&Q.pal.s.mira)})>=0,'nadie viene a adivinar');await foto('adivina')
 {const c=await ev(()=>px(223.6,372.9));await baja(...c);await sube();await anda(70);assert.equal(await ev(()=>!!Q.pal.s.charla),false,'no se puede seguir pintando')}
 // A gatas, todo. Menos el gua.
 if(movil)await mando('palma');else await key('KeyE');await anda(30);assert.equal(await ev(()=>Q.pal.s.modo),'barre');await foto('a-gatas')
 assert(await ev(()=>hasta(260,()=>Q.pal.s.modo==='dibuja'))>=0,'no vuelve a sentarse');assert.deepEqual(await ev(()=>[Q.S.trazos.length,Q.S.en(223.55,372.69)>-.005,Q.S.en(224.34,372.80)<-.010]),[0,true,true],'no se alisa')
 // Un salto por encima de lo dibujado, y a mirarlo.
 await anda(40);await traza(ronda(223.6,372.85,.1));const u=await ev(()=>[Q.S.trazos.length,Q.S.en(223.6,372.95),K.partida.alcorque.s]);assert(u[0]===1&&u[1]<-.006,'tras barrer no se pinta '+u);await fuera();await anda(12);assert.equal(await ev(()=>Q.pal.s.modo),'sale');await foto('salto');assert(await ev(()=>hasta(150,()=>!K.activo))>=0,'no aterriza');await anda(4);assert.deepEqual(await ev(()=>restos()),[],'al irse del dibujo')
 const w=await ev(()=>{K.partida.alcorque=JSON.parse(JSON.stringify(K.partida.alcorque));L.cargar();test.sim(4,1/30);return [Q.S.trazos.length,Q.S.en(223.6,372.95),K.partida.alcorque.s]});assert(w[0]===1&&w[1]<-.006,'no estaba ahí al volver '+w+' · '+u)
 for(const [n,f] of [['arranca',()=>test.sim(12,1/30)],['en el aire',()=>test.sim(29,1/30)],['sin pintar',()=>test.sim(70,1/30)],['a gatas',()=>{test.sim(70,1/30);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));test.sim(30,1/30)}],['sacudiéndose',()=>{test.sim(70,1/30);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));test.sim(72,1/30)}]]){
  await ev(()=>{tocon();Q.pal.entrar()});await ev(f);await fuera();assert(await ev(()=>hasta(150,()=>!K.activo))>=0,n);await anda(6);assert.deepEqual(await ev(()=>restos()),[],'la tierra, '+n)}
 // Con el trazo sin levantar y con quien adivina delante.
 await ev(()=>{tocon();Q.pal.entrar();test.sim(80,1/30)});{const [x,y]=await ev(()=>px(223.4,372.8));await baja(x,y);await anda(2);await mueve(x+30,y+8);await anda(2);await ev(()=>K.soltar());await sube();await anda(6);assert.deepEqual(await ev(()=>restos()),[],'a medio trazo')}
 console.log('La tierra: '+d.n+' trazos hundidos, borrados y alisados; siete maneras de irse')

 // ── 4 · Alguien contesta ──
 const t=await ev(()=>{Q.S.borra();Q.mem.t=null;const lejos=()=>{test.resetPose(223.6,398,Math.PI,test.floorAt(223.6,398));test.sim(260,1/30);return Q.mem.t},r=[lejos()];tocon();Q.pal.entrar();test.sim(90,1/30);return r})
 assert.equal([...(t[0]||'')].filter(c=>c==='X').length,1,'nadie empieza la partida '+t)
 const i=[4,1,3,5].find(i=>t[0][i]==='.'),X=222.890+(i%3-1)*.12,Z=372.800+(Math.floor(i/3)-1)*.12;await traza(ronda(X,Z,.032));assert.equal(await ev(i=>Q.mem.t[i],i),'O','no vale la marca')
 await fuera();const c=await ev(()=>{hasta(150,()=>!K.activo);test.resetPose(223.6,398,Math.PI,test.floorAt(223.6,398));test.sim(300,1/30);const t=Q.mem.t;tocon();return [t,Q.S.trazos.length]});assert.equal([...c[0]].filter(c=>c==='X').length,2,'no contesta '+c);await foto('contesta')

 // ── 5 · Sin sacudidas, y partidas raras ──
 const q=await ev(()=>{test.prefs.quieto=true;tocon();Q.pal.entrar();test.sim(2,1/30);const m=Q.pal.s.modo;K.soltar();test.sim(4,1/30);const r=[m,restos()];verja();L.V.entrar();test.sim(60,1/30);K.soltar();test.sim(4,1/30);r.push(restos());L.mem.b=1;timbre();L.B.entrar();test.sim(26,1/30);L.B.s.golpes.push(L.B.s.tt);test.sim(270,1/30);K.soltar();test.sim(4,1/30);r.push(restos());test.prefs.quieto=false;return r});assert.deepEqual(q,['dibuja',[],[],[]])
 await ev(()=>{for(const [a,b] of [[undefined,undefined],[null,null],[7,'x'],[[],[]],[{v:'a',c:9e9,n:-1,r:{},g:NaN},{s:'%%%',t:'zz',c:[9,NaN],h:44,g:-3}],[{v:1,c:2},{s:'A'.repeat(3)+'.'.repeat(900),t:'XXXXXXXXX',c:[.5],r:7}]]){K.partida.loco=a;K.partida.alcorque=b;L.cargar();test.sim(5,1/30)}K.partida.loco=K.partida.alcorque=undefined;L.cargar();test.sim(5,1/30)})
 assert.deepEqual(await ev(()=>restos()),[]);assert.deepEqual(await ev(()=>V.repasa()),[])
 console.log('OK · verja, timbre, reto y tierra del tocón, con '+(movil?'el dedo':'teclas y ratón')+' ·',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
