// Las láminas ya vienen en el juego. Regeneración opcional con sharp y CHROME_BIN.
const {chromium}=require('playwright-core'),sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  // La figura de Anahí viaja en la página, como en el juego.
  await p.setContent('<script type="application/octet-stream" id="anahi-malla">'+require('fs').readFileSync('anahi.bin','base64')+'</script>')
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-440))})
  const kit=require('esbuild').buildSync({entryPoints:['postal-llegada.js'],bundle:true,write:false})
  await p.addScriptTag({content:kit.outputFiles[0].text})
  for(const [id,tam] of [['furgo',240],['bienvenida',1616]]){
   const recorte=await p.evaluate(n=>window.recortar(n),id)
   await sharp(Buffer.from(recorte.split(',')[1],'base64')).resize(tam).webp({quality:83,alphaQuality:78}).toFile(id+'.webp')
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
