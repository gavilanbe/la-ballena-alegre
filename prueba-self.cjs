const tactil=process.argv.includes('--tactil'),ancho=tactil?390:1440
require('./banco-prueba.cjs')(async({p,start,ev,assert,key,sim})=>{
 await start()
 const foto=async n=>{
  console.log(n,await ev(()=>[test.get().p.map(x=>+x.toFixed(2)),test.proxima()?.label,test.accion()?.type,test.accion()?.lista]))
  await p.screenshot({path:'qa/menu-'+ancho+'-'+n+'.jpg',quality:94})
 }
 const tick=async n=>{await ev(n=>{test.sim(n,1/30);test.proximity();test.step(2,1/30)},n)}
 const estado=()=>ev(()=>test.accion()?.type)
 const ir=async id=>{await ev(id=>test.start(id),id);await tick(8)}
 const pulsar=async()=>{if(tactil)await p.tap('#act');else await key('e')}
 await ir(33)
 await foto('entrada')
 await pulsar();await tick(100)
 await foto('dentro')
 assert.equal(await ev(()=>test.proxima()?.type),'self')
 await pulsar();await tick(106)
 await foto('bandeja')
 await tick(64)
 for(const [j,n] of ['primero','segundo','postre','mesa'].entries()){
  await foto(n)
  assert.equal(await estado(),'self')
  assert.equal(await ev(()=>test.accion().lista.length),j)
  assert.equal(await p.locator('#autoservicio [data-op]').count(),2)
  assert(await ev(()=>[...document.querySelectorAll('#autoservicio button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.01&&r.bottom<=innerHeight+.01&&r.top>=0})))
  if(tactil)await p.tap('[data-op="'+(j%2)+'"]');else await key(j%2?'1':'2')
  await tick(26);await foto(n+'-paso');await tick(46)
 }
 await foto('andar');await tick(92);await foto('comiendo')
 assert.equal(await ev(()=>test.accion().fase),'mesa')
 if(tactil)await p.tap('#finComida');else await key('e')
 await tick(13);assert.equal(await estado(),undefined)
 assert(await p.locator('#autoservicio').isHidden())
 const ver=await ev(()=>{
  const s=test, fallos=[],ubicar=(x,z)=>{s.resetPose(x,z,0);s.sim(2);s.proximity()}
  for(const [x,z] of [[288.83,375.18],[245.05,387.09],[245.05,390.06],[268.4,390],[292.44,375.44]]){
   ubicar(x,z);if(s.opciones().some(q=>q.type==='self'))fallos.push(['fuera',x,z])
  }
  for(const [x,z] of [[282.8,372.8],[282.9,376],[283,379.01],[281.3,380.4]]){
   ubicar(x,z)
   const e=s.opciones().find(q=>q.type==='self')
   if(!e){fallos.push(['dentro',x,z]);continue}
   s.act(e);s.sim(158,1/20)
   if(!s.accion()?.espera)fallos.push(['bandeja',x,z])
   s.resetActions();if(!document.querySelector('#autoservicio').hidden)fallos.push(['cancelación',x,z])
  }
  return fallos
 })
 assert.deepEqual(ver,[])
 await ir(36);await pulsar();await tick(77)
 await foto('bar')
 assert(await ev(()=>test.opciones().some(q=>q.type==='bar')&&!test.opciones().some(q=>q.type==='self')))
 await pulsar();await tick(79)
 assert.equal(await p.locator('[data-merienda]').count(),3)
 if(tactil)await p.tap('[data-merienda="1"]');else await key('2')
 await tick(64)
 assert.equal(await ev(()=>test.accion()?.type),'merienda')
 assert.equal(await ev(()=>test.motion.action),'drink')
 assert(await p.locator('#autoservicio').isHidden())
 console.log('OK · puerta de calle, bandeja, tres platos, caja, mesa, cancelación, bar independiente',ancho)
},{width:ancho,height:tactil?844:900,touch:tactil})
