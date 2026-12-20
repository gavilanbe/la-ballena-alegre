// Rutas con la física del juego y las mismas acciones que usan los botones del HUD.
const fs=require('node:fs'),movil=process.argv.includes('--tactil')
const dir='qa/acampada'+(movil?'-tactil':'')
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,p,sim,assert})=>{
 await start()
 await ev(()=>{test.stop();test.audio.activar(false);test.start(20)})
 const datos=await ev(()=>{
  let alojamientos=0,sillas=0,accesos=0,fallos=[]
  for(const e of test.events.filter(q=>q.parcela)){
   const q=e.parcela,id=(q.peque?'P':q.tienda?'T':'C')+q.i
   const pt=(u,v)=>[q.x+q.c*u-q.s*v,q.z+q.s*u+q.c*v]
   const libre=([x,z])=>!test.resolve({x,z},test.floorAt(x,z))
   function falla(m){fallos.push([id,m])}
   if(e.type==='seat'){
    const b=q.asientos.find(b=>b.lado===e.lado)
    sillas++
    if(![0,.25,-.25].some(d=>{
     const [x,z]=pt(b.x+d,b.z+.71)
     return libre([x,z])&&e.permite({x,z})&&test.camino({x,z},[pt(q.u,.487)])
    }))falla('silla')
    continue
   }
   const {x,z,dx,dz}=e.puerta
   const a=e.sale?{x:dx,z:dz}:{x,z}
   if(!e.permite(a)||!test.camino(a,e.pasos(a)))falla(e.sale?'salida':'entrada')
   // Repetir el cruce a pie sin usar la ruta guiada.
   test.pose(a.x,a.z,e.rumbo,.13)
   test.proximity()
   if(test.proxima()?.puerta!==e.puerta)falla('acción en el umbral')
   test.setKeys({KeyW:true})
   let avance=0,objetivo=e.sale?.38:.56
   for(let j=0;j<85&&avance<objetivo;j++){
    test.walk(1/40)
    const [u,,v]=test.get().p
    avance=(u-e.x)*Math.sin(e.rumbo)+(v-e.z)*Math.cos(e.rumbo)
   }
   test.setKeys({})
   for(let i=0;i<18;i++)test.walk(.04)
   if(avance<objetivo)falla(e.sale?'salir a pie':'entrar a pie')
   if(e.sale)continue
   alojamientos++
   const calle=[0,1.52,-1.52,.8,-.8,2,-2,3.54,-3.54,4.08,-4.08].map(u=>pt(u,q.tienda?3.23:q.peque?2.45:3.52))
   const acceso=calle.find(([u,v])=>libre([u,v])&&test.camino({x:u,z:v},[[x,z]])&&test.camino({x,z},[[u,v]]))
   if(acceso)accesos++
   else falla('desde fuera')
  }
  return {alojamientos,accesos,sillas,fallos}
 })
 console.log(JSON.stringify(datos))
 async function foto(id){
  await sim(3)
  const estado=await ev(()=>[test.get().p.map(x=>+x.toFixed(2)),test.proxima()?.label,test.accion()?.type,document.getElementById('act').innerText])
  console.log(id,JSON.stringify(estado))
  await p.screenshot({path:dir+'/'+id+'.jpg',quality:94})
  return estado
 }
 async function accion(){
  if(movil)await p.tap('#act');else await p.keyboard.press('e')
  await ev(()=>{
   let j=0
   while(test.accion()?.type==='route'&&j++<210)test.sim(1,1/30)
   test.sim(35,1/30);test.step(5,.05)
  })
 }
 for(const k of ['verde','tienda','capuchina','pequena']){
  const fuera=await ev(k=>{
   const e=test.events.find(e=>e.parcela&&!e.sale&&e.puerta&&({verde:e.parcela.x===227.1,tienda:e.parcela.x===233.68,capuchina:e.parcela.motor,pequena:e.parcela.peque})[k])
   const {x,z,dx,dz}=e.puerta
   test.resetPose(x,z,e.rumbo,.124);test.sim(14);test.step(6,.05)
   return [[x,z],[dx,dz]]
  },k)
  await foto(k+'-fuera')
  await accion()
  const [a]=await foto(k+'-dentro')
  await accion()
  const [b]=await foto(k+'-salir')
  for(let [[x,,z],[u,v]] of [[a,fuera[1]],[b,fuera[0]]])assert(Math.hypot(x-u,z-v)<.11,k)
 }
 await ev(()=>{test.resetPose(228.312,246.353,Math.PI-.042);test.sim(16);test.step(8,.04)})
 await foto('sillas');await accion()
 const [a,,tipo]=await foto('mesa')
 assert.equal(tipo,'seat')
 await accion()
 const [b,,despues]=await foto('levantarse')
 assert(!despues&&Math.hypot(b[0]-228.312,b[2]-246.353)<.08)
 assert.equal(datos.alojamientos,286);assert.equal(datos.sillas,490)
 assert.deepEqual(datos.fallos,[])
},{...(movil?{width:390,height:844,touch:true}:{width:1280,height:720}),semilla:2005})
