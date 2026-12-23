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
 // La petanca: a solas, a ver quién se queda más cerca. La calle del medio está llena de pinaza.
 const petanca=()=>ev(()=>{const P=test.vivo.petanca,s=P.s;return {modo:P.modo,que:P.que,bolas:s?.bolas.length,quedan:s?.quedan[0],quietas:s?.quietas,r:s?.bolas.length?s.punto().r:null}})
 const hasta=async(modo,n=60)=>{for(let i=0;i<n;i++){if((await petanca()).modo===modo)return;await sim(6)}assert.fail('No llega a «'+modo+'»: '+JSON.stringify(await petanca()))}
 await ir(calles[1],17.4)
 assert(!(await ev(()=>{const e=test.proxima();return e?.type==='petanca'})),'Con pinaza no se juega en la calle del medio')
 for(const u of [calles[0],calles[2]]){
  await ir(u+(u>calles[1]?.8:0),14.6);assert.equal(await ev(()=>test.proxima()?.type),'petanca')
  await click('#act');await hasta('apunta');await foto('petanca-'+(1+calles.indexOf(u)))
  if(u===calles[2]){await (movil?click('.jPetanca .volverAca'):key('Escape'));await sim(4);assert.equal((await petanca()).modo,'');break}
  // Tres bolas: señalar un poco antes del boliche, mantener y soltar en su punto.
  const sitio=()=>ev(()=>{const P=test.vivo.petanca,[x,z]=P.s.resuelve(P.s.boliche.p.x,P.s.boliche.p.z+.1);P.apuntaA(x,z);return true})
  for(let i=0;i<3;i++){
   await hasta('apunta');await sitio();await sim(12)
   await p.keyboard.down('e');await sim(18);assert.equal((await petanca()).que,'carga');if(!i)await foto('carga')
   await p.keyboard.up('e');await sim(6);assert.equal((await petanca()).modo,'suelta');await hasta('corre');if(!i)await foto('bola')
   assert.equal((await petanca()).bolas,i+1)
  }
  await hasta('cuenta');await sim(60);await foto('medida')
  const {r}=await petanca();assert(r<.6,'Con buena puntería queda cerca: '+r)
  const cm=(await ev(()=>JSON.parse(localStorage.getItem('laBallena.verano.5')).deportes)).petanca
  assert(Number.isInteger(cm)&&Math.abs(cm-r*100)<=1,'Se guarda la mejor marca: '+cm)
  // Las bolas no se hunden ni se quedan flotando, y ninguna se mete dentro de otra.
  const mal=await ev(()=>{const {bolas,boliche}=test.vivo.petanca.s,L=[...bolas,boliche],R=o=>o.boliche?.050:.070;return L.filter(o=>Math.abs(o.p.y-.107-R(o))>.02).length+L.flatMap((a,i)=>L.slice(i+1).filter(b=>a.p.distanceTo(b.p)<R(a)+R(b)-.012)).length})
  assert.equal(mal,0,'Las bolas descansan en la arena sin pisarse')
  await hasta('apunta');await key('Escape');await sim(4);assert.equal((await petanca()).modo,'')
 }
 const records=()=>ev(()=>JSON.parse(localStorage.getItem('laBallena.verano.5')).deportes)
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
