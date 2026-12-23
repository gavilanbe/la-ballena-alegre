// Geometría efectiva de los apoyos y recorrido físico en el juego completo.
const base=process.argv.includes('--base')
require('./banco-prueba.cjs')(async({start,ev,p,assert})=>{
 await start()
 const datos=await ev(()=>{
  const t=test,m=t.motion,h=t.player,r=h.root,pos=r.position,l=h.limbs
  const w={KeyW:true},run={...w,ShiftLeft:true},a=Math.PI/2
  const red=v=>+v.toFixed(5),grados=v=>red(180*Math.abs(Math.atan2(Math.sin(v),Math.cos(v)))/Math.PI)
  const sim=(n=1,f=60)=>t.sim(n,1/f)
  function iniciar(x=314,z=532,angle=a){
   t.release();t.setKeys({});t.resetPose(x,z,angle);sim(32)
  }
  const huellas=()=>l.map(o=>o.sole.clone())
  const distancia=(x,y)=>Math.hypot(x.x-y.x,x.z-y.z)
  const giros=[],frenos=[]
  for(const fps of [30,60,120])for(const carrera of [false,true]){
   iniciar();t.setKeys(carrera?run:w);sim(fps,fps)
   const antes=huellas(),x=pos.x
   t.setKeys({KeyS:true,ShiftLeft:carrera})
   const g={fps,carrera},desvios=[0,0]
   let altura=0,ancho=1,debajo=0,torso=0
   for(let i=1;i<=fps*.55;i++){
    sim(1,fps)
    if(i===1){
     g.inicio=red(m.walked)
     torso=grados(h.head.rotation.y+l[0].arm.parent.rotation.y)
    }
    if(i<=Math.round(.083*fps)){
     for(let j=0;j<2;j++)desvios[j]=Math.max(desvios[j],distancia(antes[j],l[j].sole))
    }
    if(i===Math.round(.117*fps)){g.control=grados(t.get().bearing-a);g.cuerpo=grados(r.rotation.y-a)}
    altura=Math.max(altura,...l.map(o=>o.sole.y-pos.y))
    ancho=Math.min(ancho,distancia(l[0].sole,l[1].sole))
    r.updateMatrixWorld(true)
    const v=pos.clone()
    for(const o of l)for(const dz of [-.08,.07,.15])for(const dx of [-.055,.055]){
     h.figura.suela(o,dx,dz,v)
     debajo=Math.max(debajo,pos.y-v.y)
    }
   }
   giros.push({...g,torso,fin:grados(r.rotation.y-a),avance:red(pos.x-x),apoyo:red(Math.min(...desvios)),altura:red(altura),ancho:red(ancho),debajo:red(debajo)})
   iniciar();t.setKeys(carrera?run:w);sim(fps,fps)
   const origen=pos.x
   let baja=1,adelante=0
   t.setKeys({})
   for(let i=0;i<fps*.6;i++){
    sim(1,fps)
    baja=Math.min(baja,l[0].thigh.parent.position.y)
    adelante=Math.max(adelante,...l.map(o=>o.sole.x-pos.x))
   }
   frenos.push({fps,carrera,metros:red(pos.x-origen),pelvis:red(baja),adelante:red(adelante),reposo:red(Math.max(...l.map(o=>Math.abs(o.sole.y-pos.y))))})
  }
  // Entrar en la media vuelta en veinte instantes distintos del ciclo.
  // Durante la carrera ambas suelas pueden estar en el aire al dar la orden.
  const fases=[]
  for(const carrera of [false,true]){
   const muestras=[]
   for(let i=0;i<20;i++){
    iniciar();t.setKeys(carrera?run:w);sim(55+i)
    const pies=huellas(),alcance=[0,0]
    t.setKeys({KeyS:true,ShiftLeft:carrera})
    for(let j=0;j<5;j++){
     sim()
     for(let k=0;k<2;k++)alcance[k]=Math.max(alcance[k],distancia(pies[k],l[k].sole))
    }
    muestras.push(Math.min(...alcance))
   }
   muestras.sort((a,b)=>a-b)
   fases.push({carrera,mediana:red((muestras[9]+muestras[10])*.5),maxima:red(muestras[19])})
  }
  const saltos=[]
  for(const modo of ['salto','carrera','planeo','doble']){
   iniciar()
   t.setKeys(modo==='carrera'?run:w);sim(35)
   t.jump();if(modo!=='planeo')t.release()
   const tocan=[],salen=[],pisos=[]
   let suelo=t.get().ground
   for(let i=0;i<116;i++){
    if(i===38&&modo==='doble'){t.jump();t.release()}
    sim()
    const aqui=t.get().ground
    if(aqui&&!suelo){tocan.push(i);pisos.push(m.llegada)}
    if(!aqui&&suelo)salen.push(i)
    suelo=aqui
   }
   saltos.push({modo,tocan,salen,pisos})
  }
  const gestos=[]
  for(const nombre of ['saludo','agua','asiento']){
   if(nombre==='saludo'){iniciar();t.wave()}
   if(nombre==='agua'){iniciar(247.05,243.95,2.44);t.act(t.events.find(e=>e.fuente?.id==='N5'))}
   if(nombre==='asiento'){iniciar(223.51,373.43,Math.PI);t.act(t.events.find(e=>e.tocon))}
   for(let i=0;i<181&&t.get().active==='route';i++)sim()
   sim(61)
   const previo=t.get().active
   if(nombre==='asiento')t.setYaw(t.get().bearing)
   r.updateMatrixWorld(true)
   const centro=()=>pos.clone().setFromMatrixPosition(h.head.matrixWorld)
   const inicio=centro()
   // Las manos sueltan la postura sin saltos y acaban en el braceo de andar.
   const mano=()=>{r.updateMatrixWorld(true);return pos.clone().setFromMatrixPosition(l[0].wrist.matrixWorld).sub(pos)}
   let antes=mano(),tiron=0
   const paso=()=>{sim();const q=mano();tiron=Math.max(tiron,q.distanceTo(antes));antes=q}
   const alta=red(antes.y)
   t.setKeys(w);paso()
   const avance=red(m.walked),desplazamiento=red(inicio.distanceTo(centro()))
   for(let i=0;i<31;i++)paso()
   gestos.push({nombre,previo,avance,desplazamiento,alta,baja:red(antes.y),tiron:red(tiron),final:red(l[0].fuerza),libre:!t.accion()})
  }
  iniciar(219,444.42,0);t.setKeys(w)
  const bordes=[]
  for(let i=0;i<36;i++){sim();if(m.bordillo)bordes.push(red(m.bordillo))}
  return {giros,fases,frenos,saltos,gestos,bordes}
 })
 console.log(JSON.stringify(datos))
 // Mismas órdenes de entrada con la palanca HTML y con el teclado.
 await p.setViewportSize({width:390,height:844})
 const rutas=[]
 for(const tactil of [false,true]){
  await ev(()=>{
   document.body.classList.add('mobile')
   test.setKeys({});test.resetPose(237.5,250.52,-Math.PI/2);test.sim(30,1/60)
  })
  const b=await p.locator('#pad').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
  const serie=[]
  for(const [sentido,n] of [[1,2],[0,20],[1,2],[0,20],[1,2],[0,20],[1,27],[-1,27],[1,28],[0,40]]){
   if(tactil){
    if(sentido){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-sentido*b.width*.36)}
    else await p.mouse.up()
   }else await ev(s=>test.setKeys(s===0?{}:{KeyW:s>0,KeyS:s<0,ShiftLeft:true}),sentido)
   serie.push(await ev(n=>{
    test.sim(n,1/60)
    const p=test.get().p
    return [p[0],p[2],test.motion.speed,Math.max(...test.player.limbs.map(l=>Math.abs(l.sole.y-p[1])))].map(v=>+v.toFixed(5))
   },n))
   if(tactil&&sentido)await p.mouse.up()
  }
  rutas.push(serie)
 }
 console.log('N5',JSON.stringify(rutas))
 if(base)return
 assert(datos.fases.every(f=>f.mediana<.025))
 assert(datos.bordes.some(d=>d>.066&&d<.2))
 for(const g of datos.giros){
  assert(g.inicio>0&&g.cuerpo>35&&g.cuerpo<90&&g.fin>178.9)
  // Corriendo, la orden puede llegar con los dos pies en el aire: el apoyo tarda algo más en clavarse.
  assert(g.apoyo<(g.carrera?.030:.015)&&g.ancho>.07&&g.debajo<.015,JSON.stringify(g))
 }
 for(const f of datos.frenos)assert(f.metros<.7&&f.reposo<.005)
 for(const s of datos.saltos){
  assert.equal(s.tocan.length,s.modo==='doble'?2:1)
  if(s.modo==='doble')assert.equal(s.salen[1]-s.tocan[0],1)
  else assert.equal(s.pisos[0],s.modo)
 }
 for(const a of datos.gestos){
  assert(a.previo&&a.avance>0&&a.libre&&a.final===0&&a.desplazamiento<.12)
  if(a.nombre==='agua')assert(a.previo==='water'&&a.alta>.6&&a.baja<.62&&a.tiron<.13)
 }
 // El reloj de la respiración en reposo continúa entre recorridos.
 const camino=fila=>fila.map(p=>p.slice(0,3))
 assert.deepEqual(camino(rutas[0]),camino(rutas[1]))
 for(const i of [1,3,5,9])assert(rutas[0][i][2]===0&&rutas[0][i][3]<.006)
 console.log('OK · Toques, apoyos, frenada, salto, planeo, manos, asientos y control de N5')
},{width:786,height:542,html:base?'base6150.html':'test.html'})
