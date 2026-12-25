const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const dir=process.argv[2]||'out'
const url=n=>pathToFileURL(path.resolve(dir,n+'.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{
  for(const [w,h] of [[1440,900],[390,844]]){
   const touch=w<600
   const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch})
   const fallos=[]
   p.on('pageerror',e=>fallos.push(e.message))
   p.on('console',m=>{if(m.type()==='error')fallos.push(m.text().slice(-125))})
   p.setDefaultTimeout(18000)
   await p.context().setOffline(true)
   const actuar=()=>touch?p.tap('#act'):p.keyboard.press('e')
   const esperar=texto=>p.waitForFunction(t=>document.querySelector('#act span')?.innerText.toLowerCase().includes(t),texto)
   const foto=n=>p.screenshot({path:'qa/en-self-'+n+'-'+w+'.jpg',quality:92})
   await p.goto(url('Plano de calles y parcelas')+'#self')
   await p.locator('#detail .go').waitFor()
   assert((await p.locator('#detail .go').getAttribute('href')).endsWith('#lugar=33'))
   await p.waitForTimeout(360);await foto('plano')
   await p.goto(url('El self-service de Poniente'))
   assert.equal(await p.locator('nav button').count(),12)
   for(let j=0;j<12;j++){
    await p.locator('nav button').nth(j).click()
    for(const k of ['antes','ahora']){
     await p.click('#'+k)
     assert.equal(await p.locator('#'+k).getAttribute('aria-pressed'),'true')
     assert.equal(await p.locator(k==='antes'?'#previa':'#foto').evaluate(async img=>{await img.decode();return img.naturalWidth}),1440)
    }
   }
   await p.locator('nav button').first().click()
   await foto('album')
   await p.goto(url('Ir al self-service'))
   await p.waitForURL(/#self$/)
   await esperar('autoservicio');await foto('puerta');await actuar()
   await esperar('coger una bandeja');await actuar()
   // La comida entera, tocando siempre lo mismo: la tecla, o el dedo en medio de la pantalla.
   const jugando=()=>p.evaluate(()=>document.body.classList.contains('enSelf'))
   await p.waitForFunction(()=>document.body.classList.contains('enSelf'))
   assert(await p.locator('.jugando.enSelf .volverAca').isVisible())
   const empieza=Date.now()
   for(let i=0;await jugando();i++){
    if(touch)await p.touchscreen.tap(w*.5,h*.6);else await p.keyboard.press('e')
    if([8,40,95,130].includes(i))await foto('comida-'+i)
    await p.waitForTimeout(450)
    assert(Date.now()-empieza<300000,'La comida no se acaba nunca')
   }
   console.log(w,'comida en '+Math.round((Date.now()-empieza)/1000)+' s')
   await p.locator('.jugando.enSelf').waitFor({state:'hidden'})
   await foto('despues')
   await p.goto(url('El self-service de Poniente'))
   await p.getByRole('button',{name:'El bar',exact:true}).click()
   await p.click('#ir')
   await p.waitForURL(/#self=bar$/)
   await esperar('bar de poniente');await actuar()
   await esperar('pedir en la barra');await foto('bar')
   await actuar();await p.waitForTimeout(740)
   assert(!await jugando())
   assert.deepEqual(fallos,[])
   console.log('OK · sin conexión · plano, 24 imágenes, comida y entrada del bar',w)
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
