const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/almacenes-movil':'qa/almacenes'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>location.hash='mahones')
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
 await sim(30);await foto('mahones')
 const rutas=await ev(()=>{
  function medir([[x,z],...pasos]){return test.camino({x,z},pasos)?.length??0}
  const lavado=[144.44,212.10],curva=[148.13,212.29],bovedas=[151.59,193.76],obra=[119.42,194.44]
  const caminos=[
    [lavado,curva,[151.96,201.91],bovedas],
    [bovedas,[151.96,201.91],[144.03,200.57],[135.62,200.36],[129.69,199.63],[123.58,198.08],obra],
    [lavado,curva,[148,217.78],[149,222.91],[137.53,221.08],[119.54,218.42],[110.18,216.52],[108.91,206.13],[112,198.82],obra],
    [[157.91,223.16],[161.39,217.01],[161.44,214.47]]
  ]
  return caminos.map(p=>[medir(p),medir([...p].reverse())])
 })
 console.log('Lavado, bóvedas, mahones y portón',JSON.stringify(rutas))
 const leer=async(id,pista,boton)=>{
  assert.equal(await ev(()=>test.get().closest),id)
  await clic(boton)
  await p.locator('#content .apunte').waitFor()
  // Cómo se ha reconstruido va plegado
  await ev(()=>{for(const d of document.querySelectorAll('#content details'))d.open=true})
  assert((await p.locator('#content').innerText()).includes(pista))
  await foto('ficha-'+pista.split(' ')[0])
 }
 await leer('El edificio de mahones','foto 152','#act')
 await clic('#cotejar');await foto('foto152')
 assert.equal(await p.locator('#which').inputValue(),'152')
 // Escape vuelve primero a la ficha y después al paseo
 await key('Escape');await p.locator('#cotejar').waitFor();await key('Escape')
 await sim(4);await clic('#location')
 await clic('[data-patio="42"]');await sim(21);await foto('bovedas')
 await leer('Almacenes','figura 86','#act')
 await clic('[data-patio="40"]');await sim(21);await foto('lavado')
 assert.equal(await ev(()=>test.proxima()?.type),'lavacoches')
 await leer('Lavacoches','cuatro idiomas','#location')
 await clic('[data-patio="43"]');await sim(21)
 assert.equal(await ev(()=>test.get().closest),'El edificio de mahones')
 await ev(()=>{test.resetPose(160.13,216.41,-2.14,.033);test.sim(24);test.proximity()})
 await foto('porton')
 assert.equal(await ev(()=>test.proxima()?.num),70)
 await clic('#act');await foto('cotejo')
 assert.equal(await p.locator('#which').inputValue(),'70')
 await key('Escape')
 assert(rutas.flat().every(v=>v>0))
 console.log('OK · ambos sentidos, fuentes y tres destinos',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
