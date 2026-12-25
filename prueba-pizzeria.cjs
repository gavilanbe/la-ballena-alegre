const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/pizzeria-movil':'qa/pizzeria'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>location.hash='pizzeria')
 await p.reload({timeout:60000})
 await ev(()=>{test.stop();test.audio.activar(false)})
 const clic=s=>movil?p.tap(s):p.click(s)
 const foto=async n=>{
  await ev(()=>{test.sim(3);test.step(2,1/30)})
  await p.waitForTimeout(330)
  const estado=await ev(()=>{
   const c=document.querySelector('#content')
   return [test.get().closest,test.get().p.map(x=>+x.toFixed(2)),test.proxima()?.label,test.accion()?.type,document.querySelector('#dialog').hidden?'':document.querySelector('#dialog').dataset.panel,c.scrollWidth-c.clientWidth]
  })
  console.log(n,JSON.stringify(estado))
  assert(estado[1].every(Number.isFinite))
  if(estado[4])assert(estado[5]<=2)
  await p.screenshot({path:dir+'/'+n+'.jpg',quality:92})
 }
 const pose=async(x,z,a)=>ev(([x,z,a])=>{test.resetPose(x,z,a,.113);test.sim(27);test.proximity()},[x,z,a])
 const viaje=id=>ev(id=>{test.start(id);test.sim(23);test.proximity()},id)
 await sim(31);await foto('calle')
 assert.equal(await ev(()=>test.get().closest),'Pizzería')
 const rutas=await ev(()=>{
  function medir([[x,z],...pasos]){return test.camino({x,z},pasos)?.length??0}
  const final=[[237.59,221.82],[239.62,222.05],[241.89,221.813]]
  return [
   [[244.69,250.58],[244,246],[241.7,241],[239.31,234],...final],
   [[245,214.99],[241.42,214.99],[238.12,215.28],[237.66,219.16],...final],
   [[220,214.58],[224,223.73],[234,224],...final],
   [[270,226],[249,228.5],[239,229.4],...final]
  ].map(p=>[medir(p),medir([...p].reverse())])
 })
 console.log('N5, recepción, supermercado y pinar. Ida y vuelta',JSON.stringify(rutas))
 // ── Pedir, de punta a punta: se señala, se acaba la pizza a puñados, sale en su punto y la porción sube con sus hilos ──
 const pz=()=>ev(()=>{const {h}=test.vivo.M.pizza.hacer;return {fase:h.fase,i:h.i,echados:h.echados,punto:h.punto||'',motor:!!test.vivo.K.activo?.motor}})
 const hasta=(f,n=500)=>ev(([f,n])=>{const {h}=test.vivo.M.pizza.hacer;let i=0;while(h.fase!==f&&i++<n)test.sim(1,1/30);test.step(1,1/30);return [h.fase,i]},[f,n])
 // Dónde cae en la pantalla un punto del puesto, y un arrastre de verdad: con el ratón o con el dedo.
 const punto=(x,y,z)=>ev(q=>{test.step(1,1/60);const v=test.camera.position.clone().set(243-q[2],q[1],221.813+q[0]).project(test.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},[x,y,z])
 const cdp=movil&&await p.context().newCDPSession(p),dedo=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
 const arrastra=async(L,cada=3)=>{
  const [a,...R]=L;if(movil)await dedo('touchStart',...a);else{await p.mouse.move(...a);await p.mouse.down()}await sim(cada)
  let q=a;for(const b of R){for(let i=1;i<=4;i++){const x=q[0]+(b[0]-q[0])*i/4,y=q[1]+(b[1]-q[1])*i/4;if(movil)await dedo('touchMove',x,y);else await p.mouse.move(x,y);await sim(cada)}q=b}
  if(movil)await dedo('touchEnd');else await p.mouse.up();await sim(2)}
 const carta=async()=>{
  assert.equal(await ev(()=>test.proxima()?.type),'pizzeria')
  await clic('#act')
  const [fase,pasos]=await hasta('elige',90),q=await ev(()=>test.get().p)
  console.log('Ventanilla',fase,pasos,q)
  assert.equal(fase,'elige','Llega al mostrador y le atienden')
  assert(Math.hypot(q[0]-242.4,q[2]-222.33)<.45,'Pide delante de la vitrina')
  assert.equal(await p.locator('[data-pizza]').count(),3)
 }
 const porciones=()=>ev(()=>{const L=[];test.player.root.traverse(n=>{if(n.visible&&n.name.startsWith('Porción de pizza'))L.push(n.name)});return L})
 const suelta=()=>ev(()=>{test.vivo.M.pizza.porcion.quita();test.sim(4,1/30)})
 await carta();await foto('carta')
 await key('Escape');await sim(8)
 assert.equal((await pz()).motor,false,'Escape deja el mostrador')
 for(const i of [0,1,2]){
  await carta()
  if(movil)await clic('[data-pizza="'+i+'"]')
  else await key(String(i+1))
  await sim(3)
  assert.deepEqual(await pz().then(q=>[q.fase,q.i]),['masa',i],'Tito echa la base de la que se ha pedido')
  if(i===0)await foto('masa')
  assert.equal((await hasta('monta',900))[0],'monta');await sim(30)
  // Del cuenco a la pizza, y paseando la mano por encima. La última, de un toque y por el centro.
  const bol=b=>ev(b=>{const B=test.vivo.M.pizza.hacer.h.bow[b];return [B.x,B.y+.03,B.z]},b).then(q=>punto(...q))
  for(let b=0;b<(i===2?1:3);b++){const s=b%2?1:-1;await arrastra([await bol(b),await punto(-.04+.10*s,1.12,-.10),await punto(-.04-.09*s,1.12,-.13),await punto(-.04,1.12,.02)],5)}
  await sim(30);const puesto=(await pz()).echados;console.log('Lo de encima',puesto);assert(puesto>=3,'Cae encima de la masa')
  if(i===0)await foto('monta')
  if(movil)await clic('[data-pide="horno"]');else await key('KeyE')
  assert.equal((await hasta('horno',500))[0],'horno')
  await ev(()=>{const {h}=test.vivo.M.pizza.hacer;let n=0;while(h.q.hecho<.99&&n++<400)test.sim(1,1/30);test.step(1,1/60)})
  if(i===0)await foto('horno')
  await ev(()=>{const {h}=test.vivo.M.pizza.hacer;let n=0;while(h.q.hecho<.90&&n++<400)test.sim(1,1/30)})
  if(movil)await clic('[data-pide="ya"]');else await key('Space')
  assert.equal((await pz()).punto,'justa','Sacada cuando dora')
  assert.equal((await hasta('porcion',900))[0],'porcion')
  if(i===2)await ev(()=>{for(let k=0;k<200&&test.vivo.M.pizza.hacer.h.fase==='porcion';k++)test.sim(1,1/30)})
  else{const a=await punto(-.04,1.10,.12);await arrastra([a,[a[0],a[1]*.72],[a[0],a[1]*.42],[a[0],a[1]*.16]],4);await sim(24)}
  assert.equal((await hasta('fin',200))[0],'fin');if(i===0){await sim(6);await foto('porcion')}
  assert.deepEqual(await porciones(),['Porción de pizza '+i])
  if(i===1)await foto('bocado')
  if(i===2)await key('Space')
  await sim(110);assert(!await ev(()=>test.accion()));assert.deepEqual(await porciones(),['Porción de pizza '+i],'Se la lleva puesta')
  if(i===1)await foto('por-ahi')
  await suelta();await ev(()=>{for(let k=0;k<400&&test.vivo.M.pizza.puesto.ocupado;k++)test.sim(1,1/30)})
  assert(!await ev(()=>test.vivo.M.pizza.puesto.ocupado),'Tito acaba con la caja y vuelve a lo suyo')
  await ev(()=>{if(test.vivo.K.activo)test.vivo.K.soltar();test.vivo.M.pizza.tira();test.sim(3,1/30)})
 }
 // Con prisa: una del cristal y a correr.
 await carta();if(movil)await clic('[data-pide="prisa"]');else await key('KeyX')
 const pr=await ev(()=>{let n=0;while(test.vivo.K.activo&&n++<200)test.sim(1,1/30);test.step(1,1/30);return n/30});console.log('Para llevar',+pr.toFixed(1)+' s')
 assert(pr<4,'La de la vitrina no hace esperar');assert.equal((await porciones()).length,1);await foto('para-llevar');await suelta()
 await ev(()=>{for(let k=0;k<200;k++)test.sim(1,1/30);if(test.vivo.K.activo)test.vivo.K.soltar();test.vivo.M.pizza.tira();test.sim(3,1/30)})
 await viaje(41);await clic('#location');await foto('ficha')
 assert((await p.locator('#content').innerText()).includes('Animación'))
 await key('Escape')
 await pose(241.69,219.43,Math.PI/2);await foto('animacion')
 assert.equal(await ev(()=>test.proxima()?.type),'tablon')
 assert.equal(await p.locator('#location').textContent(),'Animación')
 await clic('#act');await foto('programa')
 assert.equal(await p.locator('[data-actividad]').count(),3)
 await clic('[data-actividad="22"]')
 assert(await p.locator('#mapName').innerText().then(s=>s.includes('Escenario')))
 await p.fill('#buscarSitio','animacion')
 assert(await p.locator('[data-spot="41"]').isVisible())
 await clic('#close')
 for(const [x,z] of [[256.29,226.94],[262.63,222.01],[244.61,221.813]]){
  await pose(x,z,1.99)
  assert.notEqual(await ev(()=>test.proxima()?.type),'pizzeria')
  assert.notEqual(await ev(()=>test.get().closest),'Pizzería')
 }
 await viaje(2);assert.equal(await ev(()=>test.get().closest),'Recepción')
 // Un perro puede haberse parado justo en la puerta, y entonces lo primero es acariciarlo: se espera a que se vaya.
 const e=await ev(()=>{for(let i=0;i<60&&test.proxima()?.type==='vivo';i++){test.sim(20);test.proximity()}const e=test.proxima();return [e?.puerta?.nombre,e?.type,e?.label]})
 if(e[1]==='vivo')await ev(()=>test.act(test.events.find(e=>e.puerta?.nombre==='Recepción')));else{assert.equal(e[0],'Recepción',JSON.stringify(e));await clic('#act')}
 await sim(127)
 assert((await ev(()=>test.get().p[0]))>243,'Se cruza la puerta de Recepción')
 assert(rutas.flat().every(v=>v>0))
 console.log('OK · accesos, carta, tres pizzas de punta a punta, prisa, interrupción y ficha',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
