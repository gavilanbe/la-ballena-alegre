const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert')
module.exports=async(fn,{width=1280,height=750,dpr=1,touch=false,prod=false,html='test.html',semilla,reducir=false,busca='still',seguro=false}={})=>{
fs.mkdirSync('qa',{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader']:['--enable-unsafe-swiftshader']})
try{
let errs=[]
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:touch,isMobile:touch})
if(reducir)await p.emulateMedia({reducedMotion:'reduce'})
if(semilla!=null)await p.addInitScript(s=>{
 Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
},semilla)
p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(40000) // Cargar el mundo tarda lo que tarde la máquina; lo demás, no.
p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1100));errs.push(m.text().slice(-140))}})
p.on('pageerror',e=>{console.log('Error',e.message.slice(0,200),e.stack?.slice(0,270));errs.push(e.message)})
const click=k=>p.locator(k).click(),key=k=>p.keyboard.press(k),ev=(fn,arg)=>p.evaluate(fn,arg),sim=async(n=5)=>ev(n=>{if(n>1)test.sim(n-1,1/30);test.step(1,1/30)},n),wait=t=>p.waitForTimeout(t)
const shot=async n=>{await wait(300);await p.screenshot({path:'qa/'+n+'.jpg',quality:90});await log(n)}
const log=async n=>console.log(n,await ev(()=>{const s=window.test?.get();return [s?.p?.map(x=>+x.toFixed(2)),s?.near,s?.active,s?.yaw?.toFixed(2),window.test?.partida.sonidos.slice(),document.getElementById('goal').innerText,document.querySelector('#act span')?.innerText,document.getElementById('loading').innerText?.slice(-34)]}))
const go=async()=>{if(prod)await p.goto(require('url').pathToFileURL('out/La Ballena Alegre.html').href,{timeout:85000})
else {await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(html)}));await p.goto((seguro?'https':'http')+'://brisa.test/?'+busca,{timeout:85000})}}
const start=async()=>{await click('#start');if(prod){await p.locator('#creador').waitFor();await key('Enter');await click('#crListo')}await click('#vamos');if(!prod)await sim()}
await go();await fn({p,click,key,ev,sim,wait,shot,log,start,assert})
assert.deepEqual(errs,[])
}finally{await b.close()}
}
