// El ping-pong de verdad: se elige rival, se juega con el puntero, con teclas o con el dedo,
// se sube por la escalera y todo el mundo vuelve a lo suyo al salir.
const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/pingpong-movil':'qa/pingpong'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>{test.stop?.();test.audio.activar(false);test.start(20);test.step(10,1/30)})
 const foto=async n=>{await p.waitForTimeout(380);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92})}
 // Una mano que juega por la pantalla, como el puntero: buena, o quieta en un rincón.
 await ev(()=>{const {hypot,min,max}=Math,P=()=>test.vivo.pong,CA=Math.cos(.62),SA=Math.sin(.62);let m={a:.05,v:.25},ve=0,plan=null,lado=0
  window.mano=(dt,quieta)=>{const pg=P(),s=pg.s,b=s.b;if(pg.modo!=='juego')return;if(s.lado<0&&lado>=0){ve=0;plan=null}lado=s.lado
   if(s.fase==='saque'){m={a:-.05,v:.2};plan=null;if(s.t>.6)s.lanza()}
   else if(s.fase==='lanzada'){const a=(b.u-s.u0)*SA+(b.y-1.12)*CA;if(b.vy<0&&a<.16)m.a+=3*dt;else{m.a=max(-.15,a-.3);m.v=b.v}}
   else if(quieta)m={a:-.2,v:-1.4}
   else if(s.lado<0&&s.yo.cruce){ve+=dt;const c=s.yo.cruce;if(ve>.1){plan||={sf:2.4+1.3*Math.random(),sv:(Math.random()<.5?-1:1)*(.3+.5*Math.random())};const f=c.t-s.reloj;if(f>.07){const da=c.a-.1-m.a,dv=c.v-m.v,d=hypot(da,dv),k=min(1,9*dt/(d||1));m.a+=da*k;m.v+=dv*k}else{m.a+=plan.sf*dt;m.v+=plan.sf*plan.sv*dt}}}
   else{m.a+=(.05-m.a)*.1;m.v+=(.25-m.v)*.06}
   const [x,y]=pg.enPantalla(m.a,m.v);Object.assign(pg.pun,{teclas:false,x,y})}
  window.juega=(n,para,quieta)=>{for(let i=0;i<n;i++){mano(1/60,quieta);test.sim(1,1/60);if(para(P().s,P()))return i}return -1}
 })
 // Desde las cuatro mesas se llega andando y se abre la escalera de rivales.
 const mesas=await ev(()=>test.events.filter(e=>e.type==='ping').length);assert.equal(mesas,4)
 for(let i=0;i<mesas;i++){
  const n=await ev(i=>{const e=test.events.filter(e=>e.type==='ping')[i];test.vivo.K.soltar();test.resetPose(e.x-2,e.z+.4,0);test.step(4);test.act(e);let n=0;while(n++<1200&&test.vivo.pong.modo!=='escalera')test.sim(1,1/60);return n},i)
  assert(n<1200,'mesa '+i)
 }
 assert(await ev(()=>test.vivo.por.pong.activa),'la liga empieza al sentarse a la mesa')
 await sim(60);await foto('escalera')
 // Contra Pol. La pala va donde se la lleva.
 if(movil)await p.tap('.jugarPong');else await key('Enter')
 await sim(24);await foto('presenta');assert.equal(await ev(()=>juega(200,(s,g)=>g.modo==='juego')>=0),true)
 const suelto=await ev(()=>{const g=test.vivo.pong,out=[];for(const [a,v] of [[0,-.5],[.4,.6],[.1,0]]){const [x,y]=g.enPantalla(a,v);Object.assign(g.pun,{x,y,teclas:false});test.sim(14,1/60);out.push(Math.hypot(g.s.yo.a-a,g.s.yo.v-v))}return out})
 assert(suelto.every(d=>d<.07),'pala bajo el puntero '+suelto)
 assert(await ev(()=>juega(3000,s=>s.lado>0&&s.toques>2&&s.yo.golpe<.06)>=0));await ev(()=>test.step(1,.0001));await foto('peloteo')
 // El brazo llega de verdad a la pelota: la goma está donde dice el partido.
 const lejos=await ev(()=>{const g=test.vivo.pong,T=test.vivo.M.T,w=new T.Vector3(0,-.265,0);test.vivo.K.scene.updateMatrixWorld(true);g.b.actor.root.updateMatrixWorld(true);const mia=test.player.limbs[0].wrist.children.find(o=>o.name==='Pala');mia.localToWorld(w);const y=g.s.yo,CA=Math.cos(.62),SA=Math.sin(.62),u=g.s.u0+y.a*SA;return Math.abs(w.y-(1.12+y.a*CA))})
 assert(lejos<.13,'la goma a '+lejos.toFixed(2))
 assert(await ev(()=>juega(20000,(s,g)=>g.modo==='fin'||!Number.isFinite(s.b.u+s.b.y+s.b.v))>=0))
 let r=await ev(()=>{const g=test.vivo.pong;return {p:g.s.puntos,n:g.s.gana,b:[g.s.b.u,g.s.b.y,g.s.b.v]}});console.log('Con buen pulso',r.p.join('-'));assert(r.b.every(Number.isFinite));assert.equal(r.n,1)
 await sim(40);await foto('gana')
 // Quien pierde da su cromo, y en la escalera se abre el siguiente.
 assert(await ev(()=>juega(400,()=>!!document.querySelector('.abreSobre.deMano'))>=0));await sim(40);await foto('cromo')
 assert(await ev(()=>{for(let i=0;i<8&&document.querySelector('.abreSobre');i++){document.querySelector('.abreSobre').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));test.sim(40,1/60)}return juega(300,(s,g)=>g.modo==='escalera'&&g.b?.i===5)>=0}))
 assert.deepEqual(await ev(()=>[test.vivo.V.pong.nivel,test.vivo.por.pong.e.n,!!test.vivo.V.cromos[8]]),[1,1,true])
 // Sin ir a por la pelota se pierde, y el rival siguiente sigue ahí.
 await ev(()=>test.vivo.pong.jugar());assert(await ev(()=>juega(20000,(s,g)=>g.modo==='fin',true)>=0))
 r=await ev(()=>[test.vivo.pong.s.gana,test.vivo.pong.s.puntos.join('-')]);console.log('Sin moverse',r[1]);assert.equal(r[0],2)
 assert(await ev(()=>juega(600,(s,g)=>g.modo==='escalera')>=0));assert.equal(await ev(()=>test.vivo.V.pong.nivel),1)
 // Teclas o dedo: se lanza, se da y se mueve.
 await ev(()=>{test.vivo.pong.elegir(0);test.sim(40,1/30);test.vivo.pong.jugar();juega(200,(s,g)=>g.modo==='juego');const s=test.vivo.pong.s;for(let i=0;i<4000&&s.fase!=='saque';i++){if(s.fase==='punto')s.saltar();mano(1/60);test.sim(1,1/60)}test.sim(25,1/60)})
 if(movil){
  const cdp=await p.context().newCDPSession(p),dedo=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]}),a=await ev(()=>test.vivo.pong.pun.x)
  await dedo('touchStart',200,600);await sim(1);assert.equal(await ev(()=>test.vivo.pong.s.fase),'lanzada')
  await dedo('touchMove',260,600);await sim(1);assert(await ev(()=>test.vivo.pong.pun.x)>a+.2,'el dedo arrastra la pala');await dedo('touchEnd')
 }else{
  await key('Space');await sim(1);assert.equal(await ev(()=>test.vivo.pong.s.fase),'lanzada')
  await p.keyboard.down('ArrowRight');const a=await ev(()=>test.vivo.pong.manda.v);await sim(6);assert(await ev(()=>test.vivo.pong.manda.v)>a+.2,'las flechas mueven');await p.keyboard.up('ArrowRight')
 }
 // Salir a media partida lo deja todo como estaba.
 if(movil)await p.tap('.jPong>button');else await key('Escape')
 await sim(30)
 assert.deepEqual(await ev(()=>[test.vivo.pong.modo,test.vivo.K.activo??null,document.body.classList.contains('enJuego'),test.player.atril.director.guion,test.life.campers.filter(b=>b.orden?.conduce||b.actor.director.guion).length,test.player.limbs[0].wrist.children.filter(o=>o.name==='Pala').length]),['',null,false,null,0,0])
 // Ganar a los cinco cumple el plan.
 await ev(()=>{const V=test.vivo;V.V.pong.nivel=4;V.jugarPong(test.events.find(e=>e.type==='ping').mesa);V.pong.elegir(4);test.sim(40,1/30);V.pong.jugar();juega(200,(s,g)=>g.modo==='juego');V.pong.s.puntos=[10,0]})
 for(let i=0;i<8;i++){const m=await ev(()=>{juega(9000,(s,g)=>g.modo==='fin'||s.fase==='punto'&&s.t>.5);const s=test.vivo.pong.s;if(test.vivo.pong.modo!=='fin'){s.puntos=[10,0];s.saltar();juega(60,()=>false)}return test.vivo.pong.modo});if(m==='fin')break}
 assert.equal(await ev(()=>test.vivo.pong.s.gana),1)
 await ev(()=>{juega(400,()=>!!document.querySelector('.abreSobre'));for(let i=0;i<8&&document.querySelector('.abreSobre');i++){document.querySelector('.abreSobre').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));test.sim(40,1/60)}test.sim(60,1/60)})
 assert.deepEqual(await ev(()=>[test.vivo.por.pong.e.estado,test.vivo.V.pong.nivel,test.vivo.fiesta.activa]),[2,5,true]);await sim(190);await foto('liga')
 console.log('OK · cuatro mesas, puntero, victoria, cromo, derrota, '+(movil?'dedo':'teclas')+', salida y liga',dir)
},{width:movil?390:1280,height:movil?844:800,touch:movil,semilla:2005})
