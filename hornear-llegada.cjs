// Las láminas ya vienen en el juego. Para rehacerlas basta con CHROME_BIN: node hornear-llegada.cjs [furgo|bienvenida]
const {chromium}=require('playwright-core'),fs=require('fs')
const TODAS=[['furgo',240,.86],['bienvenida',1560,.76]],pide=process.argv[2]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  // La figura de Anahí viaja en la página, como en el juego.
  await p.setContent('<script type="application/octet-stream" id="anahi-malla">'+fs.readFileSync('anahi.bin','base64')+'</script>')
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-440))})
  const kit=require('esbuild').buildSync({entryPoints:['postal-llegada.js'],bundle:true,write:false})
  await p.addScriptTag({content:kit.outputFiles[0].text})
  for(const [id,ancho,calidad] of TODAS.filter(q=>!pide||q[0]===pide)){
   const url=await p.evaluate(async([n,w,q])=>{
    let im=new Image;im.src=window.recortar(n);await im.decode();let a=im.width,h=im.height
    // Por mitades, para que las agujas finas no se rompan al reducir.
    for(;;){const fin=a/2<w*1.05,x=fin?w:Math.round(a/2),y=Math.round(h*x/a),c=document.createElement('canvas');c.width=x;c.height=y;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,x,y);im=c;a=x;h=y;if(fin)return c.toDataURL('image/webp',q)}
   },[id,ancho,calidad])
   fs.writeFileSync(id+'.webp',Buffer.from(url.split(',')[1],'base64'))
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
