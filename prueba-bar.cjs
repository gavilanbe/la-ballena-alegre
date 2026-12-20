// Visitar el bar desde la terraza con las acciones reales del HUD.
const tactil=process.argv.includes('--tactil'),ancho=tactil?390:1440
require('./banco-prueba.cjs')(async({start,ev,key,p,sim,assert})=>{
 await start()
 await ev(()=>{test.stop();test.audio.activar(false);test.start(36)})
 const foto=async nombre=>{
  await p.waitForTimeout(320)
  await p.screenshot({path:'qa/bar-'+ancho+'-'+nombre+'.jpg',quality:94})
 }
 const actuar=async()=>tactil?p.tap('#act'):key('e')
 async function usar(tipo,n){
  const estado=await ev(()=>test.get())
  assert.equal(estado.near,tipo);assert(!estado.active)
  await actuar();await sim(n)
 }
 const datos=await ev(()=>{
  const t=test,asientos=t.events.filter(o=>o.sillaBar),pedir=t.events.find(o=>o.poniente)
  const acceso={x:245.05,z:391.23,y:.128}
  const exterior={x:245.05,z:394.45,y:.143}
  const puertas=t.events.filter(o=>o.puerta?.nombre==='Bar de Poniente')
  const salir=puertas.find(o=>o.sale)
  const libres=[],bloqueados=[]
  for(const s of asientos){
   const [u,,v,a]=s.seat
   let sitio=false
   for(const rot of [0,.48,-.48,.93,-.93,1.42,-1.42]){
    const x=u-.63*Math.sin(a+rot),z=v-.63*Math.cos(a+rot),p={x,y:t.floorAt(x,z),z}
    if(!s.permite(p)||t.resolve({...p},p.y))continue
    sitio=true;break
   }
   if(sitio)libres.push(s.label);else bloqueados.push([u,v,s.label])
  }
  return {bloqueados,sillas:libres.length,puertas:puertas.length,acceso:!!t.camino(acceso,pedir.pasos()),
   salida:!!t.camino({x:pedir.x,z:pedir.z},salir.pasos()),desdeParque:!!t.camino({x:228,z:393.44},[[exterior.x,exterior.z]]),
   piscina:!!t.camino(exterior,[[246.3,396.6],[247.02,401.51],[246.37,407.28]])}
 })
 console.log(ancho,datos)
 assert.deepEqual(datos.bloqueados,[])
 assert(datos.sillas>=70&&datos.puertas===2&&datos.acceso&&datos.salida&&datos.desdeParque&&datos.piscina)
 for(let i=0;i<3;i++){
  await ev(()=>test.start(36));await sim(15)
  if(i===0)await foto('entrada')
  await usar('door',91)
  assert(!await ev(()=>test.opciones().some(o=>o.type==='self')))
  await usar('bar',75)
  const botones=p.locator('[data-merienda]')
  assert.equal(await botones.count(),3)
  if(!i)await foto('carta')
  if(tactil)await botones.nth(i).tap();else await key(String(i+1))
  await sim(27)
  assert.deepEqual(await ev(()=>[test.accion()?.type,test.accion()?.sabor]),['merienda',i])
  if(!i)await foto('entrega')
  await sim(46)
  const gesto=await ev(()=>[test.motion.action,test.get().vis])
  assert.deepEqual(gesto,[i===2?'ice':'drink',true])
  await foto('merienda'+i)
  await sim(53)
  await usar('door',123)
  assert(await ev(()=>test.get().p[2]>393.8&&!test.accion()))
 }
 for(const [x,z,a,n] of [[242.36,389.54,Math.PI,'taburete'],[240.79,392,Math.PI,'mesa'],[245.51,397.003,0,'terraza']]){
  await ev(q=>{test.resetPose(...q);test.step(5)},[x,z,a])
  await usar('seat',39)
  assert(await ev(()=>test.accion()?.sillaBar))
  await foto(n)
  await actuar();await sim(24)
  assert(await ev(([x,z])=>{const [u,,v]=test.get().p;return !test.accion()&&Math.hypot(u-x,v-z)<.038},[x,z]))
 }
 console.log('OK · carta completa, servicio, salida y tres tipos de asiento',ancho)
},{width:ancho,height:tactil?844:900,touch:tactil,semilla:2005})
