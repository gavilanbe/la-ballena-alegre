// Recibe dos directorios producidos por ruta-anahi.cjs. El detector señala
// cambios de encuadre y píxeles para que se revisen antes de aceptar la toma.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const [origen,destino]=process.argv.slice(2)
assert(origen&&destino,'Indica dos directorios de mediciones')
const leer=(p,f)=>fs.readFileSync(path.join(p,'ruta',f))
const a=JSON.parse(leer(origen,'plan.json')),b=JSON.parse(leer(destino,'plan.json'))
assert.deepEqual(a.plan,b.plan)
const esperada=process.argv.includes('--camara-tranquila')
;(async()=>{
 const navegador=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
 try{
  const p=await navegador.newPage(),resultados=[]
  for(const k of Object.keys(a.plan))for(const [i,o] of a.datos[k].entries()){
   const q=b.datos[k][i],dist=(x,y)=>Math.hypot(...x.map((n,j)=>n-y[j]))
   assert(dist(o.p,q.p)<.005&&o.accion===q.accion&&o.bici===q.bici&&o.nada===q.nada,k+' cambió el control')
   const cam=dist(o.cam,q.cam)
   const f=k+'-'+i+'.jpg',una=leer(origen,f),otra=leer(destino,f)
   const cambio=una.equals(otra)?0:await p.evaluate(async fotos=>{
    const pixeles=await Promise.all(fotos.map(async src=>{
     const image=new Image()
     image.src='data:image/jpeg;base64,'+src
     await image.decode()
     const c=document.createElement('canvas'),ctx=c.getContext('2d')
     c.width=image.width;c.height=image.height
     ctx.drawImage(image,0,0)
     return ctx.getImageData(0,0,c.width,c.height).data
    }))
    const [a,b]=pixeles
    if(a.length!==b.length)throw Error('Resolución distinta')
    let diferente=0
    for(let i=0;i<a.length;i+=4){
     if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>20)diferente++
    }
    return diferente*400/a.length
   },[una.toString('base64'),otra.toString('base64')])
   const planeada=esperada&&k==='tranquila'&&i===1
   resultados.push({f,cam:+cam.toFixed(5),porcentaje:+cambio.toFixed(4),planeada,revisar:planeada?cam<1:cam>.015||cambio>1.5})
  }
  fs.writeFileSync(path.join(destino,'diferencias.json'),JSON.stringify(resultados,null,2))
  const cambios=resultados.filter(f=>f.porcentaje||f.cam)
  console.log(cambios)
  assert.deepEqual(resultados.filter(f=>f.revisar),[])
  console.log('OK · control y encuadre en',resultados.length,'puntos')
 }finally{await navegador.close()}
})()
