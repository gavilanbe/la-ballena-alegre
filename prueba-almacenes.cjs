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
 await ev(()=>location.hash='casadelloco');await p.reload({timeout:60000});await ev(()=>{test.stop();test.audio.activar(false)});await sim(30)
 assert.equal(await ev(()=>test.get().closest),'La casa del loco')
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
 // La casa del loco, por detrás: se llega andando por los dos lados y por ninguno se entra, tampoco por la verja.
 const detras=await ev(()=>{
  const L=test.vivo.M.loco,en=(x,z)=>{const q=L.enMundo(x,0,z);return [q.x,q.z]},obra=[119.42,194.44],pie=en(L.PIE[0],L.PIE[1]-.3)
  const mide=(a,...r)=>test.camino({x:a[0],z:a[1]},r)?.length??0,este=[en(8.6,2),en(8.6,-4.5),en(3,-5.5)],oeste=[en(2,7.5),en(-7,7.5),en(-6.6,0),en(-6.2,-4)]
  const rutas=[este,oeste].map(q=>[mide(obra,...q,pie),mide(pie,...[...q].reverse(),obra)]),colados=[]
  // Seis metros y medio empujando contra cada palmo de pared.
  const empuja=(lx,lz,dx,dz)=>{const [x,z]=en(lx,lz),a=en(lx+dx,lz+dz),q={x,y:0,z};for(let k=0;k<130;k++){q.x+=(a[0]-x)*.05;q.z+=(a[1]-z)*.05;q.y=test.floorAt(q.x,q.z);test.resolve(q,q.y)}
   const o=en(0,0),u=en(1,0),X=(q.x-o[0])*(u[0]-o[0])+(q.z-o[1])*(u[1]-o[1]),Z=(q.z-o[1])*(u[0]-o[0])-(q.x-o[0])*(u[1]-o[1]);if(X>-5.4&&X<2.2&&Z>-3.4&&Z<3.6)colados.push([lx,lz,+X.toFixed(2),+Z.toFixed(2)])}
  for(let i=0;i<22;i++)empuja(-5.2+i*.5,-5,0,1);for(let i=0;i<14;i++)empuja(-7,-3.2+i*.5,1,0);for(let i=0;i<10;i++){empuja(8,-3.2+i*.5,-1,0);empuja(-5+i*.5,8,0,-1)}
  return {rutas,colados,pie}
 })
 console.log('La verja de la casa del loco',JSON.stringify(detras.rutas),'colados',detras.colados.length)
 assert(detras.rutas.flat().every(v=>v>0));assert.deepEqual(detras.colados,[])
 const leer=async(id,pista,boton)=>{
  assert.equal(await ev(()=>test.get().closest),id)
  await clic(boton)
  await p.locator('#content .apunte').waitFor()
  // Cómo se ha reconstruido va plegado
  await ev(()=>{for(const d of document.querySelectorAll('#content details'))d.open=true})
  assert((await p.locator('#content').innerText()).includes(pista))
  await foto('ficha-'+pista.split(' ')[0])
 }
 await leer('La casa del loco','foto 152','#act')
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
 assert.equal(await ev(()=>test.get().closest),'La casa del loco')
 // Por detrás hay otra cosa que hacer, y Escape devuelve al paseo
 await ev(([x,z])=>{test.resetPose(x,z,.118,test.floorAt(x,z));test.sim(24);test.proximity()},detras.pie)
 await foto('verja')
 assert(/Asomarte/.test(await ev(()=>test.proxima()?.label)))
 await clic('#act');await sim(40);assert(await ev(()=>!!test.vivo.K.activo));await foto('agarrado')
 await key('Escape');await sim(4);assert.equal(await ev(()=>!!test.vivo.K.activo),false)
 await ev(()=>{test.resetPose(160.13,216.41,-2.14,.033);test.sim(24);test.proximity()})
 await foto('porton')
 assert.equal(await ev(()=>test.proxima()?.num),70)
 await clic('#act');await foto('cotejo')
 assert.equal(await p.locator('#which').inputValue(),'70')
 await key('Escape')
 assert(rutas.flat().every(v=>v>0))
 console.log('OK · ambos sentidos, fuentes, tres destinos y la verja de la casa del loco',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
