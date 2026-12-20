const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/pistas-movil':'qa/pistas'
const {campo,grava,calles}=require('./pistas.js')
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,key,sim,assert})=>{
 await ev(()=>location.hash='petanca')
 await p.reload({timeout:60000})
 await ev(()=>{test.stop();test.audio.activar(false)})
 const click=s=>movil?p.tap(s):p.click(s)
 const foto=async nombre=>{
  await p.waitForTimeout(120)
  const estado=await ev(()=>[test.get().closest,test.accion()?.type,document.getElementById('partido')?.dataset.fase,document.getElementById('tanteo')?.textContent])
  console.log(nombre,...estado)
  await p.screenshot({path:dir+'/'+nombre+'.jpg',quality:92})
 }
 const fase=()=>p.getAttribute('#partido','data-fase')
 const tiro=()=>movil?click('#lanzar'):key('e')
 const salir=async()=>{
  if(movil)await click('#dejarPista')
  else await key('Escape')
  await sim(7);assert(!(await p.isVisible('#partido')))
 }
 const entrar=async(tipo,n=90)=>{
  assert.equal(await ev(()=>test.proxima()?.type),tipo)
  await click('#act');await sim(n)
  assert.equal(await ev(()=>test.accion()?.type),tipo)
  assert.equal(await fase(),'listo')
  const solapa=await ev(()=>[...document.querySelectorAll('#partido button,#partido input')].some(b=>{
   const r=b.getBoundingClientRect()
   return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight
  }))
  assert(!solapa,'Todos los mandos caben en la ventana')
 }
 const ir=async(u,v)=>ev(([x,z])=>{test.resetPose(x,z,Math.PI+.44,.185);test.sim(20);test.proximity()},campo(u,v))
 const mover=async(selector,x)=>{
  const r=await p.locator(selector).boundingBox()
  if(movil)await p.touchscreen.tap(r.x+r.width*x,r.y+r.height*.5)
  else await p.mouse.click(r.x+r.width*x,r.y+r.height*.5)
 }
 await sim(35);await foto('acceso')
 assert.equal(await ev(()=>test.get().closest),'Petanca')
 await entrar('petanca')
 await foto('petanca')
 await mover('#direccionPista',.39);await mover('#fuerzaPista',.63)
 assert(await p.inputValue('#direccionPista')<0)
 assert(await p.inputValue('#fuerzaPista')>50)
 for(let i=0;i<3;i++){
  await tiro();await sim(42)
  assert.equal(await fase(),'vuelo')
  if(!i)await foto('bola')
  await sim(97)
 }
 assert.equal(await fase(),'fin')
 await foto('medida')
 const records=()=>ev(()=>JSON.parse(localStorage.getItem('laBallena.verano.5')).deportes)
 assert(Number.isInteger((await records()).petanca))
 await tiro();await sim(2);assert.equal(await fase(),'listo')
 await tiro();await sim(31);await salir()
 for(const u of [calles[0],calles[2]]){
  await ir(u,17.4);await entrar('petanca')
  assert.equal(await p.textContent('#pistaNumero'),'Pista '+(1+calles.indexOf(u)))
  await salir()
 }
 const rutas=[[[19.46,20],[19.4,8],[19.67,0],[16,.73],[15.27,3],[8,10.43]],
  ...calles.map(u=>[[19.42,20],[u,18],[u,grava.aro],[u,1.44]])].map(r=>r.map(a=>campo(...a)))
 const pasos=await ev(datos=>{
  const medir=([[x,z],...r])=>test.camino({x,z},r)?.length||0
  return datos.map(r=>[medir(r),medir([...r].reverse())])
 },rutas)
 console.log('Acceso en ambos sentidos',pasos)
 assert(pasos.flat().every(Boolean))
 await ir(-8,10.43);await entrar('tenis');await salir()
 await ir(18.88,.8);await entrar('tenis',232);await salir()
 await ev(()=>{test.start(18);test.sim(25);test.proximity()})
 await sim(3)
 await foto('tenis');await entrar('tenis')
 await foto('entrenamiento')
 for(const d of [0,-1,1,-1,0,1]){
  if(d&&movil)await mover('#direccionPista',d<0?.08:.92)
  else if(d)await key(d<0?'ArrowLeft':'ArrowRight')
  assert.equal(Number(await p.inputValue('#direccionPista')),d)
  await tiro();await sim(53)
  assert.equal(await fase(),'saque')
  if(!d)await foto('pelota')
  await tiro();await sim(9);assert.equal(await fase(),'resto')
  await sim(82)
 }
 assert.equal(await fase(),'fin')
 await foto('marca')
 assert.equal((await records()).tenis,6)
 await tiro();await tiro();await sim(74)
 assert.equal(await fase(),'pausa')
 await salir()
 assert.equal((await records()).tenis,6)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005}).catch(e=>{console.error(e);process.exitCode=1})
