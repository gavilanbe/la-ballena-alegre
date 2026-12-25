// Un minuto con posiciones, semilla, cámaras y pulsaciones repetibles.
// Sin --grabar se conservan tres fotogramas de referencia de cada tramo.
const fs=require('node:fs'),path=require('node:path')
const plan={n5:180,fuente:150,cuesta:210,bici:180,escalera:180,bandeja:240,mar:210,verbena:225,tranquila:225}
const dir=path.join(process.env.MEDIDAS||'qa/referencia','ruta')
const pelicula=process.argv.includes('--grabar')
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 await ev(()=>{
  const t=test,h=t.player,p=h.root.position,sim=n=>t.sim(n,1/60),{PI,sin,cos}=Math
  t.stop();t.audio.activar(false)
  const ir=(x,z,a)=>{t.resetPose(x,z,a);t.sun(.11);sim(37)}
  const w={KeyW:true}
  let meta
  window.tramo=n=>{
   t.setKeys({})
   if(t.accion()?.historia)document.querySelector('#dejarCharla')?.click()
   if(t.accion()?.type==='self')document.querySelector('.jugando.enSelf .volverAca')?.click()
   t.resetActions()
   t.prefs.quieto=n==='tranquila'
   if(n==='n5'){ir(242.3,250.59,-PI/2);t.setKeys(w)}
   if(n==='fuente'){ir(244.77,246.6,PI);t.setKeys(w)}
   if(n==='cuesta'){ir(196.5,378.84,-PI/2);t.setKeys({KeyW:true,ShiftLeft:true})}
   if(n==='bici'){ir(191,378.84,-PI/2);t.partida.bici=true;t.alternarBici()}
   if(n==='escalera'){
    const e=t.events.find(o=>o.type==='ladder'&&!o.sale)
    const [x,z]=e.lado(.94),[xx,zz]=e.lado(1)
    ir(x,z,Math.atan2(xx-x,zz-z));if(!t.get().banador)t.ropa()
    sim(21);t.act(e)
    for(let i=0;i<230&&t.accion()?.type==='route';i++)sim(1)
    if(t.accion()?.type!=='ladder')throw Error('Escalerilla')
    meta={x,z,a:Math.atan2(xx-x,zz-z)}
   }
   if(n==='bandeja'){
    ir(280.1,369.96,-1.5298);if(t.get().banador)t.ropa();sim(44)
    t.act(t.events.find(e=>e.type==='self'))
    for(let i=0;i<220&&t.accion()?.type==='route';i++)sim(1)
    if(t.accion()?.type!=='self')throw Error('Bandeja')
   }
   if(n==='mar'){
    t.visitar('plaza');t.sun(.45);sim(41);t.proximity();t.act(t.proxima())
    if(t.accion()?.historia!=='plaza')throw Error('Mar')
   }
   if(n==='verbena'||n==='tranquila'){
    Object.assign(t.partida,{sonidos:[0,2,23,31,32],bici:true,amistad:[21,13,6,14,10,9,1],fila:{noa:1,jan:2,bus:2,duo:1}})
    t.start(22);t.sun(.72);sim(37);t.act(t.events.find(e=>e.type==='stageUp'&&t.opciones().includes(e)))
    sim(844);t.proximity();t.act(t.goals[22])
    if(t.accion()?.type!=='dance')throw Error('Verbena')
   }
  }
  window.cuadro=([n,i,u,guardar])=>{
   if(n==='n5'&&i===148)t.setKeys({})
   if(n==='fuente'&&i===62)t.setKeys({KeyS:true})
   if(n==='fuente'&&i===134)t.setKeys({})
   if(n==='cuesta'&&i===194)t.setKeys({})
   if(n==='bici'&&i===26)t.setKeys(w)
   if(n==='bici'&&i===132)t.setKeys({})
   if(n==='escalera'&&i===98){
    const salida=t.events.find(o=>o.type==='ladder'&&o.sale&&o.lado(.94).every((v,k)=>Math.abs(v-[meta.x,meta.z][k])<.001))
    if(!salida||!t.get().swim)throw Error('Salida de la piscina')
    t.act(salida)
   }
   if(n==='bandeja'&&i%13===0&&t.accion()?.type==='self'){const e=t.servicio;e.tecla({code:'KeyE',preventDefault(){},repeat:false});delete e.partida?.esc.teclas.KeyE}
   if(n==='mar'&&i===65)document.querySelector('#encuentro .pasar').click()
   if(n==='mar'&&i===128)document.querySelector('#encuentro [data-voz="0"]').click()
   sim(1)
   if(!guardar){sim(1);return}
   t.step(1,1/60)
   const mirar=(x,y,z,a,d,altura,f)=>t.shot([x+d*sin(a),y+altura,z+d*cos(a)],[x,y,z],f)
   if(n==='n5')mirar(p.x,p.y+.83,p.z,.8+.47*u,3.55,.65,36)
   if(n==='fuente')mirar(p.x,p.y+.83,p.z,-1.28+.32*u,3.38,.49,38)
   if(n==='cuesta')mirar(p.x,p.y+.86,p.z,1.26+.48*u,4.1,.78,40)
   if(n==='bici')mirar(p.x,p.y+.86,p.z,.65,3.7,.52,39)
   if(n==='escalera')mirar(p.x,Math.max(.34,p.y+.68),p.z,meta.a+1.09,3.53,1.04,39)
   return {jpg:t.raw(),p:p.toArray(),cam:t.camera.position.toArray(),accion:t.accion()?.type||'',bici:t.pedalea,nada:t.get().swim}
  }
 })
 let frame=0
 const datos={}
 for(const [n,count] of Object.entries(plan)){
  await ev(n=>tramo(n),n)
  datos[n]=[]
  const muestras=[0,Math.floor(count/2),count-1]
  for(let i=0;i<count;i++,frame++){
   const guardar=muestras.includes(i)
   const f=await ev(args=>cuadro(args),[n,i,i/(count-1),guardar||pelicula])
   if(!f)continue
   const {jpg,...modelo}=f
   const imagen=Buffer.from(jpg.split(',')[1],'base64')
   if(pelicula)fs.writeFileSync(path.join(dir,'f'+String(frame).padStart(4,'0')+'.jpg'),imagen)
   if(guardar){
    fs.writeFileSync(path.join(dir,n+'-'+muestras.indexOf(i)+'.jpg'),imagen)
    datos[n].push(modelo)
   }
  }
  const [a,b,c]=datos[n]
  console.log(n,datos[n].map(f=>f.p.map(x=>+x.toFixed(2)).join(',')+' '+f.accion).join(' → '))
  if(n==='n5'||n==='cuesta')assert(a.p[0]-c.p[0]>8)
  if(n==='fuente')assert(b.p[2]<a.p[2]-2&&b.p[2]<c.p[2]-2)
  if(n==='bici')assert(b.bici&&a.p[0]>c.p[0]+5)
  if(n==='escalera')assert(b.nada&&!c.nada)
  if(n==='bandeja')assert(b.accion==='self')
  if(n==='mar')assert(b.accion==='talk')
  if(n==='verbena'||n==='tranquila')assert(b.accion==='dance')
 }
 assert.equal(frame,30*60)
 fs.writeFileSync(path.join(dir,'plan.json'),JSON.stringify({plan,datos},null,2))
 console.log('OK · ruta de un minuto, 1800 fotogramas a 30 Hz')
},{width:1152,height:648,semilla:20050701,html:process.env.MOTOR||'test.html'})
