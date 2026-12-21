const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/lavacoches-movil':'qa/lavacoches'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>location.hash='lavacoches')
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
 // Renderizar el sonido en memoria no requiere activar los altavoces del dispositivo.
 const fuente=require('esbuild').buildSync({stdin:{contents:"export {sintetiza} from './efectos.js'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'lavadoQA',write:false}).outputFiles[0].text
 await p.addScriptTag({content:fuente})
 const pico=await ev(()=>{
  const b=lavadoQA.sintetiza(new OfflineAudioContext(2,96000,24000),'lavacoches',0,'',false)
  const datos=b.getChannelData(0)
  return [b.duration,datos.reduce((n,x)=>Math.max(n,Math.abs(x)),0)]
 })
 assert(pico[0]>3.6&&pico[1]>.01&&pico[1]<=1)
 console.log('Sonido de la manguera',pico)
 await sim(30);await foto('frente')
 assert.equal(await ev(()=>test.get().closest),'Lavacoches')
 assert.equal(await ev(()=>test.get().p[1]),.076)
 const rutas=await ev(()=>{
  const final=[[170.6,224.83],[158,223.42],[149,222.91],[148,217.78],[146.98,212.11],[144.44,212.1],[141.28,212.06]]
  const camino=[[221,223.67],[203,224.45],[186,225],...final]
  function medir([[x,z],...pasos]){return test.camino({x,z},pasos)?.length??0}
  const recorridos=[
   [[244.69,250.58],[244,246],[241.7,241],[238.5,235],[235,229],[234,224],...camino],
   [[171,245],[173.1,236],[176,225],...final],
   [[220,214.56],...camino]
  ]
  return recorridos.map(p=>[medir(p),medir([...p].reverse())])
 })
 console.log('N5, transversal y tienda. Ida y vuelta',JSON.stringify(rutas))
 for(const nombre of ['compacto','utilitario']){
  if(nombre==='utilitario')assert.equal(await ev(()=>test.proxima()?.coche?.lado),-1)
  assert.equal(await ev(()=>test.proxima()?.label),'Lavar el '+nombre)
  await clic('#act')
  const paso=await ev(()=>{
    let i=0
    while(test.accion()?.type==='route'&&i++<153)test.sim(1,1/30)
    test.sim(24,1/30)
    return [test.accion()?.coche?.nombre,test.accion()?.agarre,test.get().p]
  })
  console.log('Lavando',paso)
  assert.equal(paso[0],nombre);assert.equal(paso[1],1)
  await foto(nombre);await sim(42);await foto(nombre+'2')
  await sim(70);assert(!await ev(()=>test.accion()))
 }
 await viaje(40);await clic('#act');await sim(62);await key('Space');await sim(38)
 assert(!await ev(()=>test.accion()))
 await clic('#location');await ev(()=>{for(const d of document.querySelectorAll('#content details'))d.open=true});await foto('ficha')
 assert((await p.locator('#content').innerText()).includes('cuatro idiomas'))
 await key('Escape')
 await pose(162.5,224.58,-1.99);await foto('calle')
 assert(rutas.flat().every(v=>v>0))
 console.log('OK · accesos, dos coches, interrupción y ficha',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
