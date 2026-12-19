// Acciones de Mar en la partida real, sin reloj ni voces simuladas por el DOM.
const tactil=process.argv.includes('--tactil'),hz=tactil?24:60
const boton=(n)=>'#encuentro [data-voz="'+n+'"]'
require('./banco-prueba.cjs')(async({start,ev,key,p,assert})=>{
 await start()
 await ev(hz=>{
  const t=test
  window.pasar=n=>t.sim(Math.round(n*hz),1/hz)
  window.ir=k=>{t.visitar(k);pasar(.46);t.step(1,1/hz);t.proximity()}
  window.medicion=n=>{
   let paso=0,distancia=10,suelo=0,contactos=0,pares=0,miradas=0,caja=0,pulgar=0
   let ma=-1,an=-1,primero='',palmas=0,pechos=0
   const grabadora=t.player.root.getObjectByName('Grabadora de Anahí')
   const m=t.mar.posicion
   const a=t.amigas.anahi,b=t.amigas.mar
   for(let i=0;i<Math.round(n*hz);i++){
    const x=m.x,z=m.z
    t.sim(1,1/hz)
    if(t.juntoAMar.activo){
     paso=Math.max(paso,Math.hypot(m.x-x,m.z-z)*hz)
     distancia=Math.min(distancia,m.distanceTo(t.player.root.position))
     suelo=Math.max(suelo,Math.abs(m.y-t.floorAt(m.x,m.z)))
     if(t.resolve({x:m.x,z:m.z},m.y,.304))contactos++
     if(t.juntoAMar.s>5.8&&t.motion.speed>1)pares++
     if(Math.abs(t.juntoAMar.pos.mirar)>.25&&Math.abs(t.motion.gaze)>.23)miradas++
    }
    if(a.ver>.48&&an<0)an=i
    if(b.ver>.48&&ma<0)ma=i
    if(a.palma>.8&&b.palma>.8)palmas++
    if(a.pecho>.86&&!primero)primero='Anahí'
    if(b.pecho>.86&&!primero)primero='Mar'
    if(a.pecho>.8||b.pecho>.8)pechos++
    if(a.ver>.73&&b.ver>.73&&grabadora.visible)caja++
    if(a.boton>.86)pulgar++
   }
   const red=x=>+x.toFixed(4)
   return {paso:red(paso),distancia:red(distancia),suelo:red(suelo),contactos,pares,miradas,caja,pulgar,ma,an,primero,palmas,pechos}
  }
 },hz)
 const avanzar=async n=>ev(n=>{pasar(n);test.step(1,1/60)},n)
 const tocar=async(s,k)=>{if(tactil)await p.tap(s);else await key(k)}
 const hablar=()=>tocar('#act','e')
 const ir=async k=>{await ev(k=>ir(k),k);assert.equal(await ev(()=>test.proxima()?.historia),k)}
 const seguir=()=>tocar('#encuentro .pasar','e')
 const cerrar=()=>tocar('#dejarCharla','Escape')
 const medir=n=>ev(n=>medicion(n),n)
 await ir('plaza')
 assert(await ev(()=>test.amigas.mar.llamada>.85))
 await ev(()=>{test.pose(229,391,0);pasar(.43);test.pose(220.78,393.11,-Math.PI/2);pasar(.134);test.step();test.proximity()})
 assert(await ev(()=>test.amigas.mar.llamada===0&&test.amigas.mar.ceja>.45))
 await ir('plaza');await hablar();await avanzar(.32);await seguir()
 await tocar(boton(0),'1')
 let saludo=await medir(1.95)
 assert(saludo.primero==='Mar'&&saludo.palmas&&saludo.pechos)
 assert(await ev(()=>test.partida.fila.salto===1))
 await tocar(boton(0),'p');await avanzar(.4)
 const inicio=await medir(3.08)
 assert(await ev(()=>test.juntoAMar.auto&&test.juntoAMar.s>4))
 await tocar('#ritmoMar','o');await avanzar(1.15)
 const espera=await ev(()=>{
  const p=test.mar.posicion.clone(),a=test.player.root.position.clone()
  pasar(1.72)
  return [p.distanceTo(test.mar.posicion),a.distanceTo(test.player.root.position)]
 })
 assert(espera.every(x=>x<.004))
 await tocar('#ritmoMar','o')
 const llegada=await medir(6.5)
 console.log('paseo',JSON.stringify({hz,inicio,espera,llegada}))
 assert(await ev(()=>test.juntoAMar.llegada))
 for(const m of [inicio,llegada])assert(m.paso<4.8&&m.distancia>.888&&!m.contactos&&m.suelo<.001)
 assert(llegada.pares>hz*2&&inicio.miradas+llegada.miradas>3)
 await tocar('#finMar','Escape');await avanzar(.12)
 assert(await ev(()=>!test.juntoAMar.activo))
 await ev(()=>{test.partida.sonidos=[23];test.partida.juegoParque='columpio';test.partida.parque=23})
 const turnos=[]
 for(let i=0;i<2;i++){
  await ir('plaza');await hablar();await avanzar(.28)
  if(i===0){
   await tocar(boton(1),'h')
   const gesto=await medir(2)
   assert(gesto.primero==='Anahí'&&gesto.palmas>0)
  }
  await seguir()
  const t=await medir(1.93)
  assert(t.caja>5&&t.pulgar>0&&t.ma>0&&t.an>0)
  assert(await ev(()=>!test.player.root.getObjectByName('Grabadora de Anahí').visible))
  turnos.push(t.ma-t.an)
  await cerrar();await avanzar(.2)
 }
 console.log('miradas en fotogramas',turnos)
 assert(turnos[0]*turnos[1]<0)
 await ir('plaza');await hablar();await seguir();await avanzar(.49);await cerrar();await avanzar(.32)
 assert(await ev(()=>!test.accion()&&!test.player.root.getObjectByName('Grabadora de Anahí').visible))
 await ir('plaza');await hablar();await seguir();await tocar(boton(0),'p')
 await avanzar(2.6)
 await ev(()=>{test.setKeys({KeyW:true});pasar(.22);test.setKeys({});pasar(.52)})
 assert(await ev(()=>test.juntoAMar.activo&&!test.juntoAMar.auto))
 await ir('orilla')
 assert(await ev(()=>!test.juntoAMar.activo))
 await hablar();await seguir();await tocar(boton(1),'2')
 const pausa=await ev(()=>{const v=test.accion().turno;return v.inicio-v.ella.total})
 assert(pausa>1.1)
 await avanzar(3.26);await seguir();await avanzar(.43)
 assert(await ev(()=>test.accion().juntas&&test.amigas.mar.baja&&test.amigas.mar.turno>.7))
 await avanzar(2.1)
 assert(await ev(()=>!test.amigas.anahi.turno&&!test.amigas.mar.palma))
 await tocar('#volverPaseo','e');await avanzar(.24)
 await ev(()=>{
  const t=test;t.partida.bici=true;t.partida.sonidos=[0,2,23]
  t.resetPose(243.83,252.37,-2.14);pasar(.76);t.act(t.events.find(e=>e.type==='marN5'));pasar(3.75);t.step()
 })
 await p.locator('[data-contesta="2"]').click()
 await avanzar(4.29)
 const ensayo=await medir(2.142)
 assert(ensayo.primero==='Anahí'&&ensayo.palmas>0)
 await avanzar(10);await p.locator('#seguirN5').click()
 await ev(()=>{
  const t=test;t.partida.sonidos=[0,2,23,31,32];t.start(22);pasar(.58);t.proximity()
  t.act(t.events.find(e=>e.type==='stageUp'&&t.opciones().includes(e)));pasar(7);t.step()
  t.act(t.goals[22])
 })
 const escenario=await medir(1.9)
 assert(escenario.primero==='Anahí'&&escenario.palmas>0)
 assert(await ev(()=>test.accion()?.type==='dance'&&test.motion.amiga===test.amigas.anahi))
 console.log('señal',JSON.stringify({saludo,ensayo,escenario,pausa}))
 console.log('OK · paseo, pausa, desvío, saludo, grabadora, orilla, N5 y estreno',hz)
},{width:tactil?390:1440,height:tactil?844:900,touch:tactil})
