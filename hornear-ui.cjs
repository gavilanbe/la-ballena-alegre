// Rehacer solo al cambiar los modelos. El juego incluye los dos WebP ya listos.
// Además de los paquetes de desarrollo requiere sharp y el binario CHROME_BIN.
const {chromium}=require('playwright-core'),sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  // La figura de Anahí viaja en la página, como en el juego.
  await p.setContent('<script type="application/octet-stream" id="anahi-malla">'+require('fs').readFileSync('anahi.bin','base64')+'</script>')
  p.on('pageerror',e=>{throw e})
  const kit=require('esbuild').buildSync({entryPoints:['objetos-ui.js'],bundle:true,write:false})
  await p.addScriptTag({content:kit.outputFiles[0].text})
  const partes=[]
  for(let i=0;i<48;i++){
   const foto=Buffer.from((await p.evaluate(i=>window.hornear(i),i)).split(',')[1],'base64')
   partes.push({input:await sharp(foto).resize(240).png().toBuffer(),top:Math.floor(i/6)*240,left:(i%6)*240})
  }
  await sharp({create:{width:1440,height:1920,channels:4,background:'#0000'}}).composite(partes).webp({quality:90,alphaQuality:92}).toFile('objetos.webp')
  const caras=[]
  for(const [i,n] of ['sonrisa','saludo','guino','risa','calma','curiosa','atenta','asombro','orgullo','nostalgia'].entries()){
   const foto=Buffer.from((await p.evaluate(([n,i])=>window.gestoUI(n,i),[n,i])).split(',')[1],'base64')
   caras.push({input:await sharp(foto).resize(112).png().toBuffer(),top:i>=5?112:0,left:(i%5)*112})
  }
  await sharp({create:{width:560,height:224,channels:4,background:'#0000'}}).composite(caras).webp({quality:90}).toFile('gestos.webp')
 }finally{await b.close()}
})()
