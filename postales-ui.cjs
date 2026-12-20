// Horneado opcional de las ventanas del plano. Ejecutar tras npm run dev.
const sharp=require('sharp'),vistas=require('./vistas.json')
require('./banco-prueba.cjs')(async({start,ev})=>{
 await start()
 await ev(()=>{test.stop();test.audio.activar(false)})
 const fotos=[]
 for(let id=1;id<=46;id++){
  const base={
   15:[,,[287,3.8,263],[294,2,252],54],
   18:[,,[376.36,2.1,155.28],[364.38,.96,140.41],51],
   46:[,,[392.38,2.72,157.85],[382.95,1.14,146.04],48],
   20:vistas.filter(v=>v[0]===20)[1],
   24:[,,[246,2.4,397.2],[256,1,406],54],
   26:[,,[302,1.3,396.6],[300,.8,398],54],
   41:[,,[236.05,1.53,220.33],[243,1.69,220.92],43],
   44:[,,[306,2,374],[309,1.6,384],50],
   45:[,,[545,2.1,373],[538,1.6,373],56]
  }[id]||vistas.find(v=>v[0]===id)
  const data=await ev(([id,base])=>{
   const t=test
   t.start(id);t.sim(8)
   const {eye:[x,z],target:[a,b]}=t.places.find(o=>o.id===id)
   const y=t.floorAt(x,z)
   const [e,l,f]=base?base.slice(2,5):[[x,y+1.58,z],[a,y+1.33,b],44]
   t.eye(e,l,f);return t.raw()
  },[id,base])
  fotos.push({input:await sharp(Buffer.from(data.split(',')[1],'base64')).resize(432,216).png().toBuffer(),top:Math.floor((id-1)/5)*216,left:(id-1)%5*432})
 }
 await sharp({create:{width:2160,height:2160,channels:3,background:'#eed2a9'}}).composite(fotos).webp({quality:82}).toFile('postales.webp')
},{width:864,height:432,semilla:2005})
