// Horneado opcional de las ventanas del plano. Ejecutar tras npm run dev.
const sharp=require('sharp')
require('./banco-prueba.cjs')(async({start,ev})=>{
 await start()
 await ev(()=>{test.stop();test.audio.activar(false)})
 const fotos=[]
 for(let id=1;id<=47;id++){
  const data=await ev(id=>{
   const t=test
   t.start(id);t.sim(8);t.eye(...t.encuadre(id));return t.raw()
  },id)
  fotos.push({input:await sharp(Buffer.from(data.split(',')[1],'base64')).resize(432,216).png().toBuffer(),top:Math.floor((id-1)/5)*216,left:(id-1)%5*432})
 }
 await sharp({create:{width:2160,height:2160,channels:3,background:'#eed2a9'}}).composite(fotos).webp({quality:82}).toFile('postales.webp')
},{width:864,height:432,semilla:2005})
