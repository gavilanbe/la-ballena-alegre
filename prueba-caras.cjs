// Simular la conversación a 60 Hz. Leer la malla de Anahí y de Mar y los
// huesos de los demás campistas, además del reloj compartido por los turnos.
require('./banco-prueba.cjs')(async({p,ev,key,click,start,sim,assert})=>{
 await start()
 await ev(()=>{
  const t=test,h=t.player
  window.medidas={}
  const boca=(m,anahi)=>{
   const a=m.geometry.attributes.position
   if(anahi){
    // Sus labios son un aro de columnas; en cada una, de la piel hacia dentro.
    const {inicio,columnas,filas,labio}=m.userData.boca,en=(c,k)=>a.getY(inicio+c*filas+k)
    let inversion=0
    for(let c=0;c<columnas;c++){const s=Math.sin(2*Math.PI*c/columnas);if(Math.abs(s)<.05)continue
     for(let k=5;k<labio;k++)inversion=Math.max(inversion,s>0?en(c,k+1)-en(c,k):en(c,k)-en(c,k+1))
     inversion=Math.max(inversion,en(columnas-c,labio)-en(c,labio)>0&&s>0?en(columnas-c,labio)-en(c,labio):0)
    }
    return {alto:en(columnas/4,labio)-en(3*columnas/4,labio),inversion}
   }
   const f=9,n=24
   const y=f*n/2
   let inversion=0
   for(let j=0;j<=n;j++)for(let k=1;k<f;k++)
    inversion=Math.max(inversion,a.getY(j*f+k-1)-a.getY(j*f+k))
   return {alto:a.getY(y+8)-a.getY(y),inversion}
  }
  const piel=h.head.getObjectByName('Expresión de Anahí')
  let caras=0;h.head.traverse(o=>{if(o.name==='Expresión de Anahí')caras++})
  if(caras!==1)throw Error('Malla de expresión duplicada')
  const red=n=>+n.toFixed(5)
  window.muestra=(n=280)=>{
   const e=t.accion(),b=e.vecino,v=e.turno
   const labio=b.f?.mesh.skeleton.bones.find(o=>o.name==='labio inferior')
   const mar=labio?null:t.scene.getObjectByName('Expresión de Mar')
   let picoYo=0,picoOtro=0,yo=0,otro=0,doble=0,pausas=0,mirada=0,solape=0,mano=0,inversion=0,final=0
   let abre=false
   const gestos=new Set(),golpes=[]
   for(let i=0;i<n;i++){
    const antes=e.golpe;t.sim(1,1/60)
    if(antes!==e.golpe&&e.golpe===0)golpes.push(i)
    const a=boca(piel,true),c=labio?{alto:-labio.position.y,inversion:0}:boca(mar,false)
    if(!Number.isFinite(a.alto+c.alto+h.head.rotation.x))throw Error('Coordenadas de cara')
    if(v.yo.habla&&v.otro.habla)solape++
    if(v.yo.abrir>.18&&v.otro.abrir>.18)solape++
    inversion=Math.max(inversion,a.inversion,c.inversion)
    if(v.yo.habla){picoYo=Math.max(picoYo,a.alto);yo++}
    if(v.otro.habla){
     picoOtro=Math.max(picoOtro,c.alto);otro++
     if(abre&&v.otro.abrir<.08){pausas++;abre=false}
     if(v.otro.abrir>.32)abre=true
    }
    if(a.alto>.015&&c.alto>(labio?.0084:.016))doble++
    if(v.yo.intensidad>.33)gestos.add(v.yo.gesto)
    mirada=Math.max(mirada,t.motion.gazePitch)
    mano=Math.max(mano,v.yo.mano)
    final=t.motion.gazePitch
   }
   return {yo,otro,doble,solape,picoYo:red(picoYo),picoOtro:red(picoOtro),inversion:red(inversion),pausas,
    mano,mirada:red(mirada),final:red(final),golpes,gestos:[...gestos],texto:v.otra.notas.length}
  }
  window.retrato=()=>{
   const m=piel.geometry.attributes.position
   let min=Infinity,max=-Infinity
   for(const v of m.array){
    if(!Number.isFinite(v))throw Error('Vértice inválido')
    min=Math.min(min,v);max=Math.max(max,v)
   }
   return [red(boca(piel,true).alto),red(h.head.rotation.x),red(h.head.rotation.z),red(min),red(max)]
  }
 })
 const escena=async k=>{
  await key('j');await click('[data-tab="4"]');await click('#verFila')
  await click('[data-amigo="'+k+'"]');await sim(21)
  assert.equal(await ev(()=>test.proxima()?.historia),k)
  await key('e')
 }
 const dejar=async()=>{await key('Escape');await sim(8);assert(!await p.isVisible('#encuentro'))}
 const datos={}
 const estilo=await p.addStyleTag({content:'#encuentro p{visibility:hidden}'})
 for(const k of ['noa','jan','orilla']){
  if(k==='orilla'){
   await estilo.evaluate(el=>el.remove())
   if(await ev(()=>test.prefs.sound))await key('b')
   assert(!await ev(()=>test.prefs.sound))
  }
  await escena(k)
  datos[k]=await ev(()=>muestra(393))
  await key('e')
  datos[k+'2']=await ev(()=>muestra(465))
  await key('2')
  datos[k+'3']=await ev(()=>muestra(499))
  await dejar()
 }
 console.log(JSON.stringify(datos))
 for(const [k,d] of Object.entries(datos)){
  assert(d.otro>0&&d.picoOtro>.01,k)
  assert(d.solape===0&&d.doble===0,k+' · dos voces')
  assert(d.inversion<.00001,k+' · borde del labio')
  if(k.endsWith('3'))assert(d.yo>0&&d.picoYo>.016,k+' · respuesta')
 }
 for(const [k,n] of [['jan2',2],['jan3',3]]){
  const d=datos[k]
  assert.equal(d.golpes.length,n)
  assert(d.mano>.95&&d.mirada-d.final>.134)
 }
 assert(datos.noa.otro!==datos.jan.otro)
 assert(datos.noa2.pausas>datos.jan.pausas)
 // Una interrupción al empezar a tocar no debe dejar notas pendientes.
 await escena('jan')
 await ev(()=>{
  const fx=test.audio.fx
  window.golpesTarde=0
  test.audio.fx=(id,a)=>{if(id==='cucharas')window.golpesTarde++;fx(id,a)}
 })
 await key('e');await key('Escape')
 await ev(()=>test.sim(105,1/60))
 assert.equal(await ev(()=>window.golpesTarde),0)
 assert.equal(await ev(()=>test.motion.voz),null)
 const vecinos=await ev(()=>{
  const t=test,resultado=[]
  for(const [i,msg] of [[4,'¡Por aquí!'],[7,'¿Puedo pasar? Voy a ver a mi hermano.']]){
   const b=t.life.campers[i]
   t.resetPose(b.p.x+1.6,b.p.z,-Math.PI/2);b.focus=6;t.sim(10,1/60)
   t.act({type:'talk',vecino:b,x:b.p.x,z:b.p.z,msg,fx:'talk'})
   resultado.push(muestra(164))
   t.sim(28,1/60)
  }
  return resultado
 })
 console.log('Campistas',JSON.stringify(vecinos))
 assert(vecinos.every(d=>d.picoOtro>.01&&d.solape===0&&d.doble===0))
 assert.notEqual(vecinos[0].otro,vecinos[1].otro)
 await ev(()=>{test.resetPose(170.14,136.3,Math.PI);test.openCamera(2)})
 const gestos={}
 for(const width of [1280,390,320,844]){
  await p.setViewportSize({width,height:width===844?390:800})
  for(const nombre of ['calma','risa','curiosa','atenta','asombro','orgullo','nostalgia','sonrisa']){
   const sel='[data-gesto="'+nombre+'"]'
   await click(sel);await ev(()=>test.sim(31,1/60))
   assert.equal(await p.getAttribute(sel,'aria-pressed'),'true')
   // En pantallas estrechas la tira se desliza: la cara elegida queda a la vista
   const ok=await ev(()=>[...document.querySelectorAll('#gestos button:not([hidden])')].every(b=>{
    const r=b.getBoundingClientRect();return b.scrollWidth<=b.clientWidth+1&&(b.getAttribute('aria-pressed')!=='true'||r.left>=0&&r.right<=innerWidth+.5)
   }))
   assert(ok,width+' · '+nombre)
   gestos[nombre]=await ev(()=>retrato())
  }
 }
 for(const nombre of ['saludo','guino','risa','calma','curiosa','atenta','asombro','orgullo','nostalgia','sonrisa']){
  await key('h')
  assert.deepEqual(await ev(()=>[...document.querySelectorAll('#gestos button[aria-pressed=true]:not([hidden])')].map(b=>b.dataset.gesto)),[nombre])
 }
 console.log('Retratos',JSON.stringify(gestos))
 // Cerrada queda una línea que de lejos no baja de un píxel: como mucho, 7,6 mm.
 assert(gestos.calma[0]<.0076&&gestos.risa[0]>.04)
 assert(new Set(Object.values(gestos).map(String)).size===8)
 console.log('OK · Turnos, escucha, cucharillas, labios, cancelación y retratos')
},{width:1056,height:728})
