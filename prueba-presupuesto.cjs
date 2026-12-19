// Reloj de pantalla y tiempo de entrega al renderizador se miden por separado.
// La cámara apunta primero a la tarima y después monta la escena completa.
const fs=require('node:fs'),path=require('node:path')
const touch=process.argv.includes('--tactil'),dir=process.env.MEDIDAS||'qa/referencia'
const html=process.env.MOTOR||'test.html'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const datos=await ev(async()=>{
  const t=test,r=t.renderer,gl=r.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'WebGL 2'
  t.stop();t.prefs.quieto=false;t.setKeys({})
  const paso=()=>new Promise(requestAnimationFrame),sim=n=>t.sim(n,1/60)
  const n=x=>+x.toFixed(2),serie=a=>{
   const lista=[...a].sort((a,b)=>a-b)
   return {p95:n(lista[Math.ceil(lista.length*.95)-1]),pico:n(lista.at(-1)),largos:lista.filter(d=>d>50).length}
  }
  async function medir(escena,total){
   const intervalos=[],cpu=[],picos=[]
   let triangulos=0,antes=await paso(),inicio=antes
   for(let i=0;i<total;i++){
    const a=performance.now();t.step(1,1/60)
    const b=performance.now(),ahora=await paso()
    triangulos=Math.max(triangulos,r.info.render.triangles)
    intervalos.push(ahora-antes);cpu.push(b-a)
    if(ahora-antes>22||b-a>16)picos.push([i,n(ahora-antes),n(b-a)])
    antes=ahora
   }
   if(gl.isContextLost()||gl.getError())throw Error('Error WebGL')
   return {escena,total,fps:n(total*1000/(antes-inicio)),pantalla:serie(intervalos),envio:serie(cpu),triangulos,picos}
  }
  t.start(22);t.sun(.72);sim(37)
  for(let i=0;i<18;i++){await paso();t.step(1,1/60)}
  const plaza=await medir('plaza',150)
  Object.assign(t.partida,{sonidos:[0,2,23,31,32],bici:true,amistad:[21,13,6,14,10,9,1],fila:{noa:1,jan:2,bus:2,duo:1}})
  t.start(22);t.sun(.72);sim(37)
  t.act(t.events.find(e=>e.type==='stageUp'&&t.opciones().includes(e)))
  sim(844);t.proximity();t.act(t.goals[22])
  if(t.accion()?.publico?.length!==2)throw Error('Falta el público')
  const fiesta=await medir('verbena',423)
  if(t.accion()?.type!=='dance')throw Error('Baile interrumpido')
  return {gpu,ancho:gl.drawingBufferWidth,alto:gl.drawingBufferHeight,plaza,fiesta}
 })
 const total=touch?34:22
 const cumple=[datos.plaza,datos.fiesta].every(a=>a.pantalla.p95<=total&&a.pantalla.largos===0)
 console.log(JSON.stringify({html,...datos,cumple}))
 fs.writeFileSync(path.join(dir,touch?'tiempos-tactil.json':'tiempos.json'),JSON.stringify({html,...datos,cumple},null,2))
 if(process.argv.includes('--exigir'))assert(cumple,'Se excede el presupuesto. Repetir con la GPU sin otras cargas.')
 console.log('OK · tiempos de plaza y verbena',touch?'móvil emulado':'escritorio')
},{touch,width:touch?390:1440,height:touch?844:900,dpr:2,html,semilla:20050701})
