// Mismo paseo, reloj fijo de simulación, resolución nativa del juego.
// El tiempo de pantalla incluye los saltos y esperas entre fotogramas.
const tactil=process.argv.includes('--tactil'),html=process.env.MOTOR||'test.html'
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const datos=await ev(async repetirBici=>{
  const t=test,r=t.renderer,gl=r.getContext(),paso=()=>new Promise(requestAnimationFrame)
  t.stop();t.prefs.adaptive=false;t.partida.bici=true;t.vivo.V.visto=true
  const ancho=gl.drawingBufferWidth,alto=gl.drawingBufferHeight
  const escenas=[['N5',227,239,0],['plaza',225.3,403.9,1.3],['piscina',281,413,0],['prado',360,430,-1.47],['playa',315,532,3.14],['bici',526,214,0]]
  const recorrido=repetirBici?Array(4).fill(escenas.at(-1)):escenas
  const n=x=>+x.toFixed(2),resumen=a=>{
   a.sort((a,b)=>a-b)
   return {p50:n(a[a.length>>1]),p95:n(a[Math.ceil(a.length*.95)-1]),pico:n(a.at(-1))}
  }
  const medidas=[]
  for(const [zona,x,z,a] of recorrido){
   if(t.pedalea){t.setKeys({});t.alternarBici();t.sim(55,1/60)}
   const bici=zona==='bici',total=bici?160:90
   t.setKeys({});t.resetPose(x,z,a);t.sun(.72);t.sim(37,1/60)
   if(bici){t.alternarBici();t.sim(50,1/60);if(!t.pedalea)throw Error('No ha montado')}
   for(let i=0;i<12;i++){await paso();t.step(1,1/60)}
   const inicio=t.get().p
   if(bici)t.setKeys({KeyW:true,ShiftLeft:true})
   const cpu=[],pantalla=[],triangulos=[]
   let antes=await paso(),t0=antes
   for(let i=0;i<total;i++){
    if(!bici)t.setYaw(a+Math.sin(i*Math.PI/total)*1.6)
    const b=performance.now();t.step(1,1/60)
    cpu.push(performance.now()-b)
    triangulos.push(r.info.render.triangles)
    const ahora=await paso();pantalla.push(ahora-antes);antes=ahora
   }
   if(gl.isContextLost()||gl.getError())throw Error('Fallo de WebGL en '+zona)
   if(gl.drawingBufferWidth!==ancho||gl.drawingBufferHeight!==alto)throw Error('Ha cambiado la resolución')
   const fin=t.get().p,metros=n(Math.hypot(fin[0]-inicio[0],fin[2]-inicio[2]))
   if(bici&&metros<15)throw Error('La bici no ha cruzado el sector')
   medidas.push({zona,total,metros,fps:n(total*1000/(antes-t0)),largos:pantalla.filter(x=>x>50).length,pantalla:resumen(pantalla),cpu:resumen(cpu),triangulos:resumen(triangulos)})
  }
  return {ancho,alto,medidas}
 },process.argv.includes('--bici'))
 console.log(JSON.stringify(datos))
 assert(datos.medidas.every(z=>z.triangulos.p50>0))
 if(process.argv.includes('--exigir'))for(const z of datos.medidas){
  assert(z.pantalla.p95<=(tactil?34:22)&&z.largos===0,'Se excede el presupuesto en '+z.zona)
 }
},{touch:tactil,width:tactil?390:1440,height:tactil?844:900,dpr:2,html,semilla:20050701})
