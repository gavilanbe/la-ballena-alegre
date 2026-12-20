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
 const carta=async()=>{
  assert.equal(await ev(()=>test.proxima()?.type),'pizzeria')
  await clic('#act')
  const pasos=await ev(()=>{
    let i=0
    while(test.accion()?.type==='route'&&i++<155)test.sim(1,1/30)
    test.step(1,1/30)
    return [i,test.get().p,test.accion()?.type]
  })
  console.log('Ventanilla',pasos)
  assert(Math.hypot(pasos[1][0]-241.89,pasos[1][2]-221.813)<.1)
  assert.equal(await p.locator('[data-pizza]').count(),3)
 }
 await carta();await foto('carta')
 await key('Escape');await sim(8)
 for(const i of [0,1,2]){
  await carta()
  if(movil)await clic('[data-pizza="'+i+'"]')
  else await key(String(i+1))
  await sim(33)
  assert.equal(await ev(()=>test.accion()?.sabor),i)
  if(i===0)await foto('horno')
  await sim(24)
  if(i===0)await foto('porcion')
  await sim(11)
  const porcion=await ev(()=>{
   let nombres=[]
   test.player.root.traverse(n=>{if(n.visible&&n.name.startsWith('Porción de pizza'))nombres.push(n.name)})
   return nombres
  })
  console.log('Porción',porcion)
  assert.deepEqual(porcion,['Porción de pizza '+i])
  if(i===1){await foto('bocado');await sim(8);await foto('caja')}
  if(i===2)await key('Space')
  await sim(65);assert(!await ev(()=>test.accion()))
 }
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
 assert.equal(await ev(()=>test.proxima()?.puerta?.nombre),'Recepción')
 await clic('#act');await sim(127)
 assert((await ev(()=>test.get().p[0]))>243,'Se cruza la puerta de Recepción')
 assert(rutas.flat().every(v=>v>0))
 console.log('OK · accesos, carta, tres sabores, interrupción y ficha',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
