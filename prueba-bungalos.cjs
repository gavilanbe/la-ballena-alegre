const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/bungalos-movil':'qa/bungalos'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,p,key,sim,assert})=>{
 await start()
 await ev(()=>{test.stop();test.audio.activar(false)})
 const rutas=await ev(()=>{
  const filas={},fallos=[]
  for(const e of test.events.filter(q=>q.puerta?.bungalo&&!q.sale)){
   const {x,z,dx,dz,bungalo:b}=e.puerta
   const {fila,c,s,h}=b
   filas[fila]=(filas[fila]||0)+1
   const calle=fila==='pinar'?[x,376.5+(b.x-309)*.017]:fila==='piscina'?[x,400.5+(b.x-312.85)*.016]:[x-1.11*s,z+1.11*c]
   const entrada=[x,z],dentro=[dx,dz]
   const lados=[[calle,entrada,dentro],[dentro,entrada,calle]]
   for(const [[a,t],...via] of lados){
    if(!test.camino({x:a,z:t},via))fallos.push([b.n,fila,'paso',a,t])
   }
   if(Math.abs(test.floorAt(dx,dz)-h)>.03)fallos.push([b.n,'tarima'])
   if(fila==='pinar'&&c>-.8||fila==='piscina'&&c<.8)fallos.push([b.n,'sentido'])
   for(const u of b.bancos){
    const v=b.tipo==='campitel'?2.17:3.15
    const px=b.x+u*c-v*s,pz=b.z+u*s+v*c
    const banco=test.events.find(q=>q.porche&&Math.hypot(q.x-px,q.z-pz)<.05)
    if(!banco||Math.abs(banco.seat[3]+b.a)>.001)fallos.push([b.n,'banco'])
   }
  }
  return {filas,fallos}
 })
 console.log(JSON.stringify(rutas))
 const toca=sel=>movil?p.tap(sel):p.click(sel)
 async function foto(id){
  await sim(8);await p.waitForTimeout(140)
  const estado=await ev(()=>[test.get().closest,test.get().p.map(x=>+x.toFixed(2)),test.proxima()?.label,test.accion()?.type])
  console.log(id,JSON.stringify(estado))
  await p.screenshot({path:dir+'/'+id+'.jpg',quality:92})
 }
 const cruzar=async()=>{
  await toca('#act')
  const ok=await ev(()=>{
   let j=0
   while(test.accion()?.type==='route'&&j++<200)test.sim(1,1/30)
   test.sim(5);test.step(2,.032)
   return !test.accion()
  })
  assert(ok)
 }
 await ev(()=>test.start(35));await sim(21)
 for(const [i,n] of [[35,'piscina'],[44,'pinar'],[45,'campitel'],[28,'sport']]){
  if(i!==35){
   await toca('#location')
   await p.locator('#content .apunte').waitFor()
   assert(await ev(()=>document.querySelector('#content').scrollWidth<=document.querySelector('#content').clientWidth+1))
   await toca('[data-patio="'+i+'"]');await sim(21)
  }
  await foto(n)
  const a=await ev(()=>test.proxima()?.type)
  assert.equal(a,'door',n)
  await cruzar()
  await foto(n+'-dentro')
  assert(await ev(()=>test.proxima()?.sale))
  await cruzar()
  assert(await ev(()=>test.proxima()?.type==='door'&&!test.proxima()?.sale))
 }
 for(const [fila,n] of [['pinar','sombra'],['piscina','paseo']]){
  await ev(fila=>{
   const b=test.events.find(e=>e.puerta?.bungalo?.fila===fila).puerta.bungalo
   const x=b.x-1.52*b.c-3.85*b.s,z=b.z-1.52*b.s+3.85*b.c
   test.resetPose(x,z,Math.PI-b.a);test.sim(12);test.proximity()
  },fila)
  assert(await ev(()=>test.proxima()?.porche))
  await toca('#act');await sim(31);await foto(n)
  assert(await ev(()=>test.accion()?.type==='seat'))
  await toca('#act');await sim(20)
  assert(!await ev(()=>test.accion()))
 }
 assert.deepEqual(rutas.filas,{pinar:16,piscina:17,levante:20,pistas:10})
 assert.deepEqual(rutas.fallos,[])
 console.log('OK · hileras, recorridos, entradas y asientos',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
