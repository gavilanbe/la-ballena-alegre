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
  const final=[[244.2,229.32],[252,228],[262.33,226.41],[262.63,222.01]]
  return [
   [[244.69,250.58],[244,246],[241.7,241],[239.31,234],...final],
   [[241.42,214.99],[238.12,216],[238,228.2],...final],
   [[220,214.58],[224,223.73],[234,224],[238,228.2],...final],
   [[270,226],[262.33,226.41],[262.63,222.01]]
  ].map(p=>[medir(p),medir([...p].reverse())])
 })
 console.log('N5, recepción, tienda y pinar. Ida y vuelta',JSON.stringify(rutas))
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
 await pose(256.29,226.94,1.99);await foto('animacion')
 await pose(263,218.9,0)
 assert.notEqual(await ev(()=>test.proxima()?.type),'pizzeria')
 await viaje(2);assert.equal(await ev(()=>test.get().closest),'Recepción')
 assert(rutas.flat().every(v=>v>0))
 console.log('OK · accesos, carta, tres sabores, interrupción y ficha',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
