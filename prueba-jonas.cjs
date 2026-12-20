const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/jonas-movil':'qa/jonas'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>location.hash='jonas')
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
 const cruzar=async()=>{
  assert.equal(await ev(()=>test.proxima()?.type),'door')
  await clic('#act')
  const paso=await ev(()=>{
   let n=0
   while(test.accion()&&n++<200)test.sim(1,1/30)
   test.sim(5,1/30);test.step(1,1/30)
   return [n,test.accion()?.type,test.get().p,test.proxima()?.type]
  })
  console.log('Cruce',JSON.stringify(paso))
  assert(paso[0]>0&&paso[0]<200&&paso[3]==='door')
 }
 await sim(30);await foto('fachada')
 assert.equal(await ev(()=>test.get().closest),'Discoteca Jonás')
 await cruzar();await foto('dentro')
 await cruzar()
 const ruta=await ev(()=>{
  const camino=[[217.97,198.83],[211.88,197.96],[196.42,197.94],[196.42,189.279],[196.42,183.17],[195.36,180.54],[191.8,180.54],[181,180.54],[174.17,180.54],[170.15,180.94],[168,178.74],[164.24,174.98]]
  function medir([[x,z],...pasos]){return test.camino({x,z},pasos)?.length??0}
  return [medir(camino),medir(camino.reverse())]
 })
 console.log('Súper a pista y vuelta',ruta)
 assert(ruta.every(v=>v>0))
 await pose(195.52,180.45,-Math.PI/2);await foto('paso')
 await pose(186.22,180.13,-.252);await foto('mural')
 assert.equal(await ev(()=>test.proxima()?.label),'El mural de Jonás')
 await clic('#act');await foto('archivo')
 assert((await p.locator('#content h2').innerText()).includes('Jonás'))
 await clic('.archivoJonas button:nth-child(2)');await foto('guia')
 assert((await p.locator('.croquisPatio').textContent()).includes('Billares'))
 await clic('.archivoJonas button:last-child');await foto('vuelo')
 assert((await p.locator('.croquisPatio image').getAttribute('href')).startsWith('data:image/jpeg'))
 await key('Escape')
 await pose(178.1,181.16,-1.69);await foto('llegada')
 await viaje(39);await key('i');await foto('plano')
 await clic('[data-patio="27"]');await sim(32);await cruzar()
 await pose(164.24,174.98,-Math.PI*.75);await foto('pista')
 assert.equal(await ev(()=>test.proxima()?.type),'disco')
 await clic('#act');await sim(54);await foto('baile')
 assert.equal(await ev(()=>test.accion()?.type),'disco')
 await sim(210);assert(!await ev(()=>test.accion()))
 await pose(168.68,176.39,1.121);await foto('mesa')
 assert.equal(await ev(()=>test.proxima()?.type),'seat')
 await clic('#act');await sim(34);await foto('banco')
 assert.equal(await ev(()=>test.accion()?.type),'seat')
 await clic('#act');await sim(30);assert(!await ev(()=>test.accion()))
 await viaje(27);await key('i');await foto('ficha')
 assert.equal(await p.locator('.rutasPatio button').count(),4)
 await clic('[data-patio="39"]');await sim(22)
 assert.equal(await ev(()=>test.get().closest),'Patio del supermercado')
 console.log('OK · puerta, recorrido, pista, bancos y plano',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
