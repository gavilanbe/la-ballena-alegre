// Comparar dos compilaciones de desarrollo en el mismo navegador y con
// la misma semilla. Leer píxeles aparte para no alterar la prueba de tiempos.
const assert=require('node:assert/strict'),fs=require('node:fs')
const banco=require('./banco-prueba.cjs'),touch=process.argv.includes('--tactil')
const anterior=process.env.MOTOR_ANTERIOR,actual=process.env.MOTOR||'test.html'
assert(anterior&&fs.existsSync(anterior),'MOTOR_ANTERIOR debe apuntar al test.html de referencia')

async function recorrer(html){
 let firmas
 await banco(async({start,ev})=>{
  await start()
  firmas=await ev(async()=>{
   const t=test,r=t.renderer,gl=r.getContext(),radar=document.getElementById('radar'),ctx=radar.getContext('2d')
   t.stop();t.prefs.adaptive=false;t.audio.activar(false);t.partida.bici=true;t.vivo.V.visto=true
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,pixeles=new Uint8Array(w*h*4)
   const firma=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)))
   const vistas=[]
   for(const {id} of t.places){
    t.start(id);t.sun(.72)
    const yaw=t.get().yaw
    for(let i=0;i<6;i++){
     if(i)t.setYaw(yaw+1.66*i/5)
     t.step(1,1/60)
     if(!i||i===5){
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixeles)
      const mini=ctx.getImageData(0,0,radar.width,radar.height)
      vistas.push({id,i,imagen:await firma(pixeles),radar:await firma(mini.data)})
     }
     await new Promise(requestAnimationFrame)
    }
    if(gl.isContextLost()||gl.getError())throw Error('Fallo de WebGL en '+id)
   }
   return {w,h,vistas}
  })
 },{touch,width:touch?390:1440,height:touch?844:900,dpr:2,html,semilla:20050701,seguro:true})
 return firmas
}
async function comparar(){
 const a=await recorrer(anterior),b=await recorrer(actual)
 assert.deepEqual([b.w,b.h],[a.w,a.h],'Ha cambiado la resolución')
 assert(a.vistas.length&&a.vistas.length===b.vistas.length,'Ha cambiado el número de vistas')
 for(const [j,v] of b.vistas.entries()){
  const lugar='destino '+v.id+', fotograma '+v.i
  assert.deepEqual([v.id,v.i],[a.vistas[j].id,a.vistas[j].i],lugar)
  for(const k of ['imagen','radar'])assert.deepEqual(v[k],a.vistas[j][k],k+' diferente en '+lugar)
 }
 console.log('OK ·',b.vistas.length,'vistas y minimapas idénticos',touch?'en táctil emulado':'en escritorio')
}
comparar().catch(e=>{console.error(e);process.exitCode=1})
