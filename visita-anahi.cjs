// Recorrido real con ratón y con controles táctiles, también sin conexión.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const arg=process.argv[2]||'out'
const local=!arg.startsWith('https:')
const url=local?require('node:url').pathToFileURL(require('node:path').resolve(arg,'La Ballena Alegre.html')).href:arg
require('node:fs').mkdirSync('mini',{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{
  for(const [width,height] of [[1440,900],[390,844]]){
   const touch=width<600,errores=[]
   const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
   p.setDefaultTimeout(22000)
   p.on('pageerror',e=>{errores.push(e.message);console.error(e.message)})
   if(local)await p.context().setOffline(true)
   const foto=async n=>p.screenshot({path:'mini/anahi-'+n+'-'+width+'.jpg',quality:94})
   const clic=sel=>touch?p.tap(sel):p.click(sel)
   const prueba=async(panel,valor)=>{
    for(const prenda of ['sombrero','blusa'])
     assert.equal(await p.getAttribute('#estilo'+panel+' [data-look="'+prenda+'"]','aria-pressed'),String(valor))
   }
   try{
    await p.goto(url+'#anahi');await p.locator('#gestos').waitFor()
    await p.waitForTimeout(900);await foto('retrato');await prueba('Foto',false)
    for(const gesto of ['guino','risa','saludo']){
     const sel='[data-gesto="'+gesto+'"]'
     await clic(sel);await p.waitForTimeout(410);await foto(gesto)
     assert.equal(await p.getAttribute(sel,'aria-pressed'),'true')
    }
    await clic('#masGestos')
    for(const gesto of ['curiosa','atenta','asombro','orgullo','nostalgia']){
     const sel='[data-gesto="'+gesto+'"]'
     await clic(sel);await p.waitForTimeout(393);await foto(gesto)
     assert.equal(await p.getAttribute(sel,'aria-pressed'),'true')
    }
    await clic('#masGestos')
    await clic('[data-gesto="sonrisa"]')
    await clic('#estiloFoto [data-look="blusa"]');await clic('#estiloFoto [data-look="sombrero"]')
    await foto('ropa')
    await clic('#exitPhoto')
    if(touch)await p.tap('#album')
    else await p.keyboard.press('j')
    await clic('[data-tab="1"]')
    await p.locator('#estiloEquipo').waitFor()
    await prueba('Equipo',true)
    const texto=await p.locator('body').innerText()
    assert.match(texto,/Anahí/);assert.doesNotMatch(texto,/Bruna/)
    await p.waitForTimeout(450);await foto('equipo')
    await clic('#verAnahi');await p.locator('#gestos').waitFor();await prueba('Foto',true)
    await p.reload();await p.locator('#gestos').waitFor();await prueba('Foto',true)
    await clic('#estiloFoto [data-look="blusa"]');await clic('#estiloFoto [data-look="sombrero"]')
    await prueba('Foto',false)
    assert.deepEqual(errores,[])
    console.log(width,height,'OK · Retrato, dos páginas de gestos, prendas, mochila, recarga')
   }catch(e){await foto('error');throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
