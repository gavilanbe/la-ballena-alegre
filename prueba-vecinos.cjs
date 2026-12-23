// Reloj fijo del propio juego. Las lecturas de los huesos se toman después de
// aplicar las tareas y los cambios de distancia, incluida la pose del diálogo.
const tactil=process.argv.includes('--tactil'),hz=tactil?24:60
require('./banco-prueba.cjs')(async({start,ev,key,p,assert})=>{
 await start()
 await ev(hz=>{
  const t=test
  window.tic=()=>t.sim(1,1/hz)
  window.ir=k=>{t.visitar(k);t.sim(hz,1/hz);t.step(1,1/hz);t.proximity()}
  window.vecinos=t.life.campers
  window.hueso=(b,n)=>b.f.mesh.skeleton.bones.find(o=>o.name===n)
  window.fxJan=0
  const fx=t.audio.fx
  t.audio.fx=(k,o)=>{if(k==='cucharas')window.fxJan++;fx(k,o)}
 },hz)
 const pulsa=async(s,k)=>tactil?p.tap(s):key(k)
 const ir=async k=>{
  await ev(k=>ir(k),k)
  assert.equal(await ev(()=>test.proxima()?.historia),k)
  await pulsa('#act','e')
  assert(await p.isVisible('#encuentro'))
 }
 const salir=async()=>{await pulsa('#dejarCharla','Escape');await ev(()=>tic());assert(!await p.isVisible('#encuentro'))}
 await ir('noa')
 const noa=await ev(hz=>{
  const b=vecinos[1],v=test.accion().turno,cabeza=hueso(b,'cabeza'),d=b.p.clone()
  let max=0,antes=0,durante=4,final=0
  for(let i=0;i<5*hz;i++){
   tic()
   cabeza.getWorldDirection(d)
   const z=Math.atan2(d.x,d.z)-Math.atan2(233.36-b.p.x,192.622-b.p.z)
   const error=Math.abs(Math.atan2(Math.sin(z),Math.cos(z)))
   if(v.t<.44)antes=error
   if(b.pose.bus>.95)durante=Math.min(durante,error)
   max=Math.max(max,b.pose.bus)
   final=error
  }
  return {antes,durante,final,max}
 },hz)
 console.log('Noa · desviación angular respecto a la entrada',noa)
 assert(noa.max>.97&&noa.durante<noa.antes-.71&&noa.final>noa.durante+.7)
 await salir()
 for(const n of [1,2,0]){
  await ev(()=>{test.partida.fila={}})
  await ir('jan')
  await pulsa('#encuentro .pasar','e')
  await ev(hz=>{test.sim(hz,1/hz);window.fxJan=0},hz)
  await pulsa('[data-voz="'+(n===2?1:0)+'"]',n===2?'2':'1')
  if(!n){
   await ev(hz=>test.sim(Math.round(.77*hz),1/hz),hz)
   await salir()
   await ev(hz=>test.sim(3*hz,1/hz),hz)
   assert.equal(await ev(()=>window.fxJan),0)
   continue
  }
  const jan=await ev(hz=>{
   const a=test.accion(),b=vecinos[9],ensayo=[],golpes=[]
   let ultimo=0,previo=0,ov=0
   for(let i=0;i<3*hz;i++){
    tic()
    if(b.ensayo>.81&&ultimo<=.81)ensayo.push(a.turno.t)
    if(a.golpe===0)golpes.push(a.turno.t)
    if(a.turno.t<1.228)previo=window.fxJan
    if(a.turno.otro.habla&&b.ensayo>.1)ov++
    ultimo=b.ensayo
   }
   return {ensayo,golpes,previo,ov,total:window.fxJan}
  },hz)
  console.log('Jan',n,jan)
  assert.equal(jan.previo+jan.ov,0);assert.equal(jan.total,3)
  for(const a of [jan.ensayo,jan.golpes]){
   assert.equal(a.length,3)
   assert(Math.abs(a[1]-a[0]-.307*n)<1.1/hz)
   assert(Math.abs(a[2]-a[0]-.921)<1.1/hz)
  }
  assert(jan.golpes[0]>jan.ensayo[2])
  await salir()
 }
 const cruces=await ev(hz=>{
  const t=test,salida=[]
  for(const id of [3,23]){
   const b=vecinos[id],q=b.p
   b.breakIn=9;b.focus=b.talk=b.rest=0;b.greeting=-1;b.cooldown=0
   const situar=(a,x,z,d)=>t.pose(x+d*Math.sin(a)+.21*Math.cos(a),z+d*Math.cos(a)-.21*Math.sin(a),a+Math.PI)
   t.resetPose(q.x+5.51*Math.sin(b.yaw),q.z+5.51*Math.cos(b.yaw),b.yaw+Math.PI)
   t.sim(Math.round(.6*hz),1/hz)
   const a=b.yaw,x=q.x,z=q.z,u=q.clone(),v=q.clone()
   let max=0,fin=0,inclinacion=0,angulo=0,carga=0,apoyo=0,margen=1
   for(let i=0;i<4*hz;i++){
    situar(a,x,z,4.7-i/hz*(id===3?2.67:1.38))
    tic()
    fin=id===3?b.pose.proteger:b.pose.vasos
    max=Math.max(max,fin)
    if(!b.actor.root.visible)continue
    b.obj.updateWorldMatrix(true,false)
    if(id===23){
     u.set(0,1,0).transformDirection(b.obj.matrixWorld)
     inclinacion=Math.max(inclinacion,Math.acos(Math.min(1,u.y)))
     b.obj.worldToLocal(b.f.m[1].getWorldPosition(v))
     apoyo=Math.max(apoyo,v.distanceTo(u.set(.165,-.061,-.055)))
     for(const s of [-1,1]){
      b.obj.localToWorld(v.set(s*.137,.232,-.009))
      hueso(b,'cabeza').worldToLocal(v)
      margen=Math.min(margen,v.length()-.263)
     }
     hueso(b,'cabeza').getWorldDirection(v)
     angulo=Math.max(angulo,-v.y)
    }else if(fin>.84)carga=Math.max(carga,b.obj.getWorldPosition(v).y-q.y)
   }
   salida.push({id,max,fin,inclinacion,angulo,carga,apoyo,margen})
  }
  return salida
 },hz)
 console.log('N5 y Levante',cruces)
 assert(cruces[0].max>.79&&cruces[0].fin<.25&&cruces[0].carga>.57)
 assert(cruces[1].max>.47&&cruces[1].inclinacion<.021&&cruces[1].angulo>.24)
 assert(cruces[1].apoyo<.015&&cruces[1].margen>.025)
 const medidas=await ev(()=>{
  const perfiles=new Set(),muestras=[]
  for(const b of vecinos){
   const {actor,f}=b,g=f.mesh,esqueleto=g.skeleton
   perfiles.add(actor.tipo)
   const mano=hueso(b,'H dedos1D').parent,tobillo=hueso(b,'H puntaD').parent
   let anterior,variacion=0,previa=0,lejos=0,cerca=0,min=3,max=0,cambios=0
   const estado={speed:1.08,walked:.018,grounded:true,detalle:0}
   for(let j=0;j<260;j++){
    estado.detalle=j<42||j>209?0:Math.min(1,(j-42)/60,(209-j)/60)
    actor.update(j/60,1/60,estado)
    if(j===41)lejos=g.geometry.index.count
    if(j===140)cerca=g.geometry.index.count
    if(j>41)variacion=Math.max(variacion,Math.abs(mano.scale.x-previa))
    previa=mano.scale.x
    if(j>41&&j<210){
     min=Math.min(min,tobillo.rotation.x);max=Math.max(max,tobillo.rotation.x)
    }
    if(!Number.isFinite(tobillo.rotation.x)||g.skeleton!==esqueleto)throw Error('Cambio de esqueleto '+b.i)
    if(j>41&&g.geometry!==anterior)cambios++
    anterior=g.geometry
   }
   if(cerca<=lejos||variacion>.03||max-min<.1||cambios!==2)throw Error(JSON.stringify({i:b.i,cerca,lejos,variacion,min,max,cambios}))
   muestras.push({tr:Math.round((cerca-lejos)/3),variacion})
  }
  return {perfiles:[...perfiles],n:muestras.length,ahorro:muestras[0].tr,max:Math.max(...muestras.map(q=>q.variacion))}
 })
 console.log('Detalle',medidas)
 assert.equal(medidas.n,24);assert.equal(medidas.perfiles.length,5)
 console.log('OK · entrada, dos compases, interrupción, recados, articulaciones y distancia',hz,'Hz')
},{width:tactil?390:1440,height:tactil?844:900,touch:tactil})
