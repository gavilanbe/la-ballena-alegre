// Barrido del esqueleto en recta con reloj de 120 Hz, con y sin zapatillas.
// Se incluye el rango de velocidades intermedias de la palanca táctil.
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const tabla=await ev(()=>{
  const t=test,h=t.player,p=h.root.position,dt=1/120
  const altos=[]
  for(const [material,pendiente] of [['arena',0],['duro',0],['tierra',.048],['tierra',-.048]])for(const descalza of [false,true])for(const speed of [.25,.65,1.12,1.6,2.13,2.45,2.85,3.3,3.65,4.2,4.6,4.95,5.75]){
   h.reset();h.root.rotation.y=0;p.set(0,0,0)
   let minK=10,maxK=0,maxDK=0,maxDP=0
   const ant=[-1,-1],antP=[0,0]
   const s={speed,pendiente,firmePie:material,banador:descalza,grounded:true,walked:speed*dt,action:'idle',floor:(x,z)=>z*pendiente}
   for(let i=0;i<282;i++){
    p.z+=speed*dt;p.y=p.z*pendiente;h.update(i*dt,dt,s)
    if(i<70)continue
    for(let lado=0;lado<2;lado++){
     const l=h.limbs[lado],k=l.knee.rotation.x,t=l.thigh.rotation.x
     if(ant[lado]>=0){
      maxDK=Math.max(maxDK,Math.abs(k-ant[lado]))
      maxDP=Math.max(maxDP,Math.abs(t-antP[lado]))
     }
     minK=Math.min(minK,k);maxK=Math.max(maxK,k)
     ant[lado]=k;antP[lado]=t
    }
   }
   altos.push({speed,material,pendiente,descalza,minK,maxK,maxDK,maxDP})
  }
  return altos
 })
 for(const t of tabla){
  assert(t.minK>.14&&t.maxK<2.6,JSON.stringify(t))
  assert(t.maxDK<.34&&t.maxDP<.25,JSON.stringify(t))
 }
 console.log('OK ·',tabla.length,'combinaciones · flexión mínima en radianes',Math.min(...tabla.map(t=>t.minK)).toFixed(3))
},{width:500,height:400})
