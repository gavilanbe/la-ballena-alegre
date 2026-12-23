// npm run llegada. La respuesta se pausa antes del CSS general y de Three.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
;(async()=>{
 const html=fs.readFileSync(process.argv[2]||'test.html','utf8')
 const corte=html.indexOf('</script>',html.indexOf('<script>llegada.avanzar(9,'))+9
 assert(corte>9&&corte<html.indexOf('id="world"'))
 assert(Buffer.byteLength(html.slice(0,corte))<260000)
 let continuar
 const servidor=http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'})
  if(req.url!=='/pausa')return res.end(html)
  res.write(html.slice(0,corte))
  continuar=()=>res.end(html.slice(corte))
 })
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader']:['--enable-unsafe-swiftshader']})
 try{
  await new Promise(resolve=>servidor.listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+servidor.address().port
  const p=await b.newPage(),errores=[]
  p.on('pageerror',e=>errores.push(e.message))
  p.setDefaultTimeout(45000)
  fs.mkdirSync('qa/referencia',{recursive:true})
  await p.goto(url+'/pausa',{waitUntil:'commit'})
  await p.waitForFunction(()=>window.llegada&&document.querySelector('.l-isla')?.naturalWidth)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(await p.locator('#world').count(),0)
  assert(await p.locator('#loading').isVisible())
  assert(await p.evaluate(()=>document.getAnimations().length>0))
  for(const [width,height] of [[1440,900],[390,844],[844,390],[768,1024],[320,520],[1024,768],[640,320]]){
   await p.setViewportSize({width,height})
   const [logo,isla,onda,ruta,paso]=await p.evaluate(()=>['.l-logo','.l-isla','.l-onda','.l-ruta','#l-paso'].map(s=>document.querySelector(s).getBoundingClientRect().toJSON()))
   assert(logo.x>=0&&logo.right<=width&&logo.y>=0,'Logotipo '+width)
   assert(onda.top<isla.bottom&&onda.bottom>isla.bottom,'Sombra '+width)
   assert(isla.bottom<ruta.top&&ruta.bottom<paso.top&&paso.bottom<height,'Estado '+width)
   if([1440,390,844].includes(width))await p.screenshot({path:'qa/referencia/llegada-'+width+'.jpg',quality:90})
  }
  await p.setViewportSize({width:1152,height:720})
  await p.evaluate(()=>{
   const ruta=document.querySelector('.l-ruta')
   window.muestras=[9]
   new MutationObserver(()=>muestras.push(Number(ruta.getAttribute('aria-valuenow')))).observe(ruta,{attributes:true,attributeFilter:['aria-valuenow']})
  })
  continuar()
  await p.locator('#loading').waitFor({state:'hidden'})
  await p.locator('#start').waitFor()
  const pasos=await p.evaluate(()=>muestras)
  assert.equal(pasos.at(-1),100)
  assert(pasos.length>=10&&pasos.every((x,i)=>!i||x>pasos[i-1]))
  assert.equal(await p.locator('#loading *').count(),0)
  await p.click('#start')
  await p.locator('#creador').waitFor()
  await p.keyboard.press('Enter')
  await p.click('#crListo')
  await p.locator('#vamos').waitFor()
  await p.close()
  assert.deepEqual(errores,[])
  console.log('Bienvenida antes del juego, siete tamaños y entrada',pasos.join(' → '))
  const f=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:667},reducedMotion:'reduce'})
  f.setDefaultTimeout(45000)
  await f.addInitScript(()=>{
   if(sessionStorage.getItem('reintento'))return
   sessionStorage.setItem('reintento','1')
   const contexto=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(tipo,...args){
    return tipo.startsWith('webgl')?null:contexto.call(this,tipo,...args)
   }
  })
  await f.goto(url+'/fallo')
  await f.locator('#l-reintento').waitFor()
  assert.equal(await f.evaluate(()=>document.querySelector('#loading').getAnimations({subtree:true}).length),0)
  assert.equal(await f.locator('#l-mapa').getAttribute('href'),'plano.html')
  assert.equal(await f.locator('#l-radio').getAttribute('href'),'radio.html')
  assert(!await f.locator('#start').isVisible())
  await f.screenshot({path:'qa/referencia/llegada-sin-webgl.jpg'})
  await f.tap('#l-reintento')
  await f.locator('#start').waitFor()
  assert(!await f.locator('#loading').isVisible())
  console.log('Movimiento reducido, fallo de WebGL y reintento táctil correctos')
 }finally{
  servidor.close()
  await b.close()
 }
})().catch(err=>{console.error(err);process.exitCode=1})
