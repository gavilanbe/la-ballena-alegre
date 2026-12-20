// Las acciones contextuales y el movimiento libre deben usar el mismo desnivel.
const tactil=process.argv.includes('--tactil')
require('./banco-prueba.cjs')(async({start,ev,p,key,sim,assert})=>{
 await start()
 const datos=await ev(()=>{
  test.stop();test.audio.activar(false)
  const a=1.025,c=Math.cos(a),s=Math.sin(a)
  const pt=(u,v=3.566)=>[221.4+u*c-v*s,405.44+u*s+v*c]
  const local=()=>{const [x,y,z]=test.get().p;return [(x-221.4)*c+(z-405.44)*s,y,(z-405.44)*c-(x-221.4)*s]}
  let secos=true
  function caminar(rumbo,pasos){
   test.setYaw(rumbo)
   test.setKeys({KeyW:true})
   for(let j=0;j<pasos;j++){
    test.walk(.025)
    if(test.get().swim||!test.get().ground)secos=false
   }
   test.setKeys({});for(let j=0;j<20;j++)test.walk(.025)
   return local()
  }
  const alturas=new Set()
  for(let u=4.7;u>.5;u-=.01)alturas.add(+test.floorAt(...pt(u)).toFixed(3))
  const ruta=(u,v,tipo)=>{const [x,z]=pt(u,v),p={x,y:test.floorAt(x,z),z},e=test.events.find(q=>q.type===tipo&&q.permite(p))
   return e&&!!test.camino(p,e.pasos(p))}
  const vuelta=[-1,1].every(lado=>{
   const [x,z]=pt(7*lado,-1.61),p={x,y:test.floorAt(x,z),z}
   const [u,v]=pt(1.15*lado,-1.34),r={x:u,y:test.floorAt(u,v),z:v}
   const subir=test.events.find(e=>e.type==='stageUp'&&e.permite(p)&&Math.hypot(e.x-x,e.z-z)<1)
   const bajar=test.events.find(e=>e.type==='stageDown'&&e.permite(r))
   return !!(subir&&bajar&&test.camino(p,subir.pasos(p))&&test.camino(r,bajar.pasos(r))&&test.events.find(e=>e.type==='dance').permite(r))
  })
  test.resetPose(...pt(4.71),-a-Math.PI/2,.48)
  const fondo=caminar(-a-Math.PI/2,103)
  const puerta=caminar(Math.PI-a,46)
  const muro=caminar(-a,52)
  const arriba=caminar(Math.PI/2-a,71)
  test.resetPose(...pt(4.71),-a-Math.PI/2-.566,.55)
  test.step(4)
  return {alturas:[...alturas],fondo,puerta,muro,arriba,secos,vuelta,
    desdeCamino:ruta(5.36,5.01,'bajarTrasera'),desdeDentro:ruta(.83,3.54,'subirTrasera')}
 })
 console.log(tactil?'Táctil':'Teclado',datos)
 assert.equal(datos.alturas.length,8)
 datos.alturas.slice(1).forEach((h,i)=>assert(Math.abs(datos.alturas[i]-h-.164)<1e-4))
 assert(datos.fondo[0]>.25&&datos.fondo[0]<.5&&datos.fondo[1]<-.96)
 assert(datos.puerta[2]>3&&datos.puerta[2]<3.25)
 assert(datos.muro[2]>4&&datos.muro[2]<4.25)
 assert(datos.arriba[0]>3.84&&datos.arriba[1]>=0)
 assert(datos.secos&&datos.vuelta&&datos.desdeCamino&&datos.desdeDentro)
 async function accion(tipo){
  const estado=await ev(()=>test.get())
  assert(!estado.swim&&estado.ground&&estado.vis&&!estado.active)
  assert.equal(estado.near,tipo)
  if(tactil)await p.tap('#act');else await key('e')
 }
 await accion('bajarTrasera')
 await sim(39)
 const pendiente=await ev(()=>test.get())
 assert(!pendiente.swim&&pendiente.p[1]<-.26&&pendiente.vis)
 await sim(74)
 await accion('nudillos')
 await sim(25)
 assert.equal(await ev(()=>test.accion()?.type),'nudillos')
 await sim(50)
 await accion('subirTrasera')
 await sim(112)
 assert.equal(await ev(()=>test.get().near),'bajarTrasera')
 assert(await ev(()=>test.get().p[1]>.14&&!test.get().swim))
 console.log('Escalera, puerta, regreso y accesos de la verbena correctos')
},{width:tactil?390:1440,height:tactil?844:900,touch:tactil,semilla:2005})
