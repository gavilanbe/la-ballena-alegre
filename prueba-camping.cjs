// Saltar con el propio selector del plano. El coste de llegar incluye
// start y el primer dibujo, antes de que la zona haya calentado sus cachés.
const fs=require('node:fs'),path=require('node:path')
const tactil=process.argv.includes('--tactil'),html=process.env.MOTOR||'test.html'
const dir=process.env.MEDIDAS||'qa/referencia'
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const datos=await ev(async()=>{
  const t=test,r=t.renderer,gl=r.getContext(),paso=()=>new Promise(requestAnimationFrame)
  t.stop();t.prefs.adaptive=false;t.partida.bici=true;t.vivo.V.visto=true
  const ancho=gl.drawingBufferWidth,alto=gl.drawingBufferHeight
  const n=x=>+x.toFixed(2),serie=valores=>{
   const a=valores.slice().sort((x,y)=>x-y)
   return {media:n(a.reduce((s,x)=>s+x,0)/a.length),p95:n(a[Math.ceil(a.length*.95)-1]),pico:n(a.at(-1)),largos:a.filter(x=>x>50).length}
  }
  const resumen=filas=>({total:filas.length,cpu:serie(filas.map(f=>f.cpu)),pantalla:serie(filas.map(f=>f.pantalla))})
  const zonas=[],llegadas=[],giros=[]
  // Distinguir las tandas que anticipa el juego de un material nuevo
  // que se tiene que enlazar justo al dibujarlo por primera vez.
  const compilar=r.compile,enlazar=gl.linkProgram
  let preparando=false,anticipados=0,enDibujo=0
  r.compile=function(...args){
   preparando=true
   try{return compilar.apply(this,args)}finally{preparando=false}
  }
  gl.linkProgram=function(programa){
   if(preparando)anticipados++;else enDibujo++
   return enlazar.call(this,programa)
  }
  for(const {id,title} of t.places){
   let antes=await paso(),yaw
   const cuadros=[],previos=enDibujo
   for(let i=0;i<32;i++){
    const a=performance.now()
    if(!i){t.start(id);t.sun(.72);yaw=t.get().yaw}
    if(i>=8)t.setYaw(yaw+Math.sin((i-8)/24*Math.PI*2)*2.1)
    t.step(1,1/60)
    const cpu=performance.now()-a,triangulos=r.info.render.triangles
    if(!triangulos||gl.drawingBufferWidth!==ancho||gl.drawingBufferHeight!==alto)throw Error('Dibujo vacío o cambio de resolución en '+title)
    const ahora=await paso(),fila={i,cpu,pantalla:ahora-antes,triangulos}
    if(i){giros.push(fila);cuadros.push(fila)}else llegadas.push(fila)
    antes=ahora
   }
   if(gl.isContextLost()||gl.getError())throw Error('Fallo de WebGL en '+title)
   const redondea=f=>({...f,cpu:n(f.cpu),pantalla:n(f.pantalla)})
   zonas.push({id,title,enDibujo:enDibujo-previos,llegada:redondea(llegadas.at(-1)),giro:resumen(cuadros),
    picos:cuadros.filter(f=>f.cpu>16||f.pantalla>22).map(redondea)})
  }
  r.compile=compilar;gl.linkProgram=enlazar
  return {ancho,alto,anticipados,enDibujo,llegadas:resumen(llegadas),giros:resumen(giros),zonas}
 })
 const {zonas,...resumen}=datos
 const limite=tactil?34:22
 const lentas=zonas.filter(z=>z.llegada.cpu>100||z.llegada.pantalla>100||z.giro.pantalla.p95>limite||z.giro.pantalla.largos)
 const cumple=!lentas.length&&datos.llegadas.cpu.p95<=67
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(path.join(dir,tactil?'camping-tactil.json':'camping.json'),JSON.stringify({html,...datos,cumple},null,2))
 console.log(JSON.stringify({html,tactil,...resumen,lentas:lentas.map(z=>z.id),cumple}))
 assert(zonas.length>0&&new Set(zonas.map(z=>z.id)).size===zonas.length)
 if(process.argv.includes('--exigir'))assert(cumple,'Se excede el presupuesto. Consultar las zonas en '+dir)
},{touch:tactil,width:tactil?390:1440,height:tactil?844:900,dpr:2,html,semilla:20050701})
