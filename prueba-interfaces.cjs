// Las mismas acciones con puntero, teclado y gestos. También a movimiento reducido.
const touch=process.argv.includes('--tactil'),reducir=process.argv.includes('--quieto')
const width=touch?390:1440,height=touch?844:900
require('./banco-prueba.cjs')(async({p,ev,key,wait,assert,sim})=>{
 const tocar=s=>touch?p.tap(s):p.click(s)
 const panel=()=>ev(()=>document.body.dataset.panel||'')
 const comprobar=async n=>{
  await wait(reducir?140:460)
  const mal=await ev(()=>{
   const c=document.querySelector('#content'),fallos=[]
   if(!document.querySelector('#dialog').hidden){
    if(c.scrollWidth-c.clientWidth>4)fallos.push('ancho '+(c.scrollWidth-c.clientWidth))
    // La flecha, el título y las secciones se ven siempre enteros
    for(const e of document.querySelectorAll('#close,#content .cab h2,#secciones:not([hidden]) button')){
     const r=e.getBoundingClientRect()
     if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||e.scrollWidth-e.clientWidth>2)fallos.push(e.textContent.trim()||e.id)
    }
   }
   if(document.documentElement.scrollWidth>innerWidth)fallos.push('página')
   return fallos
  })
  assert.deepEqual(mal,[],n);await p.screenshot({path:'qa/ui-'+width+'-'+n+'.jpg',quality:92})
 }
 // En la portada, las flechas recorren el cartel
 if(!touch){
  await ev(()=>{for(let i=0;i<3;i++)test.cuadro(1/30,i<2)})
  await key('ArrowDown');assert.equal(await ev(()=>document.activeElement.id),'start')
  await key('ArrowDown');assert(await ev(()=>['introMap','tour'].includes(document.activeElement.id)),'flechas en la portada')
 }
 await tocar('#start');await comprobar('carta');await tocar('#vamos')
 await ev(()=>{test.stop();test.audio.activar(false);test.start(36);test.step(5)})
 // El cartel del menú. Cada placa lleva a un sitio y la flecha vuelve al cartel.
 const plantado=()=>ev(()=>test.cuadroMenu(1/30,60))
 await tocar('#more');assert.equal(await panel(),'menu');await plantado();await comprobar('menu')
 const placas=await ev(()=>[...document.querySelectorAll('#menu [data-ir]')].map(b=>{const r=b.getBoundingClientRect();return {id:b.dataset.ir,texto:b.textContent,ok:r.width>=44&&r.height>=40&&r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}}))
 assert(placas.length>=15&&placas.every(q=>q.ok&&q.texto),JSON.stringify(placas))
 for(const [id,destino] of [['ajustes','ajustes'],['ayuda','help'],['partida','partida'],['radio','radio'],['rutas','album'],['plano','map']]){
  await tocar('[data-ir="'+id+'"]');assert.equal(await panel(),destino);await comprobar('menu-'+id)
  await tocar('#close');assert.equal(await panel(),'menu',id+' vuelve al cartel');await plantado()
 }
 if(!touch){
  await key('ArrowRight');await key('ArrowDown');assert(await ev(()=>document.activeElement?.dataset.ir))
  // Con el teclado se vuelve a la placa por la que se salió
  for(const id of ['radio','album']){
   await p.locator('[data-ir="'+id+'"]').focus();await key('Enter');assert.notEqual(await panel(),'menu')
   await key('Escape');assert.equal(await panel(),'menu',id);assert.equal(await ev(()=>document.activeElement?.dataset.ir),id);await plantado()
  }
 }
 await tocar('[data-ir="cinta"]');await comprobar('cinta')
 await tocar('[data-tab="1"]')
 await comprobar('probador')
 await tocar('#estiloEquipo [data-look="blusa"]')
 await tocar('#estiloEquipo [data-look="sombrero"]')
 assert(await ev(()=>test.prefs.blusa&&test.prefs.sombrero))
 await comprobar('sombrero')
 const visor=await p.locator('#maniqui').boundingBox()
 const x=visor.x+visor.width/2,y=visor.y+visor.height/2
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+132,y,{steps:7});await p.mouse.up()
 await comprobar('giro')
 await p.locator('#maniqui').focus();await key('ArrowRight')
 await tocar('#estiloEquipo [data-look="gafas"]');await comprobar('agua')
 assert(await ev(()=>test.get().banador))
 await tocar('#deshacerLook')
 assert(await ev(()=>!test.get().banador&&!test.prefs.blusa&&!test.prefs.sombrero))
 // Una pulsación fuera del tablero devuelve al juego, sin pasar por el cartel
 if(!touch){await p.mouse.click(12,height-12);assert.equal(await panel(),'')}
 else await key('Escape').then(()=>key('Escape'))
 await sim();assert.equal(await panel(),'')
 await key('t');assert(await ev(()=>test.get().banador));await key('t')
 await key('j');await tocar('[data-tab="1"]');await tocar('#verAnahi');await sim()
 assert.equal(await ev(()=>test.get().mode),2);await comprobar('retrato')
 assert.equal(await ev(()=>[...document.querySelectorAll('#estiloFoto .recorte')].filter(o=>o.offsetWidth).length),2)
 await tocar('[data-gesto="asombro"]')
 await sim();await comprobar('gestos')
 await key('Escape');await sim()
 await key('j');await tocar('[data-tab="2"]')
 assert.equal(await p.locator('.chapas button').count(),28)
 await tocar('[data-obj="t03"]');await comprobar('tesoro')
 await tocar('[data-tab="3"]');await comprobar('rutas')
 await tocar('[data-tab="4"]');await comprobar('album')
 await tocar('#planoBolsa');await comprobar('plano')
 assert.equal(await p.locator('.listing button').count(),47)
 await tocar('[data-grupo="Comer"]')
 assert.equal(await p.locator('.listing button:visible').count(),6)
 await tocar('[data-spot="41"]');await tocar('#guardarSitio');await comprobar('comer')
 await tocar('#misSitios');assert.equal(await p.locator('.listing button:visible').count(),1)
 await tocar('#guardarSitio');assert.equal(await p.locator('.listing button:visible').count(),0)
 await tocar('#guardarSitio');assert.equal(await p.locator('.listing button:visible').count(),1)
 await tocar('[data-grupo="Todos"]')
 await p.fill('#buscarSitio','piscinas')
 assert(await p.locator('.listing button:visible').count()>=2)
 await tocar('[data-spot="8"]')
 await comprobar('piscinas')
 const caja=await p.locator('#chart').boundingBox()
 const X=caja.x+caja.width*.56,Y=caja.y+caja.height*.5
 const previo=await ev(()=>document.querySelector('#mapName strong').innerText)
 const grafico=()=>ev(()=>document.querySelector('#chart').toDataURL().slice(-1100))
 const a=await grafico()
 if(touch){
  const cdp=await p.context().newCDPSession(p)
  for(const [type,span] of [['touchStart',25],['touchMove',41],['touchMove',67],['touchEnd',0]]){
   const touchPoints=span?[{x:X-span,y:Y,id:1},{x:X+span,y:Y,id:2}]:[]
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  await cdp.detach()
 }else{
  await p.mouse.move(X,Y);await p.mouse.wheel(0,-510)
 }
 await wait(240)
 assert.notEqual(a,await grafico())
 assert.equal(await ev(()=>document.querySelector('#mapName strong').innerText),previo)
 await tocar('#centrarme');await tocar('#verPlano')
 await p.fill('#buscarSitio','n5');await tocar('[data-spot="20"]')
 await tocar('#parcelas');await tocar('[data-calle="N4"]');await comprobar('parcelas')
 assert.equal(await ev(()=>document.querySelector('#go').innerText.trim()),'Entrar en N4')
 await tocar('#toggle');await wait(290);await comprobar('vuelo')
 await tocar('#toggle');await tocar('#parcelas')
 await tocar('[data-spot="36"]');await tocar('#go');await sim()
 assert.equal(await ev(()=>test.get().closest),'Bar de Poniente')
 await ev(()=>{test.partida.bici=true})
 await key('j')
 if(touch)await p.setViewportSize({width:844,height:390})
 await key('2');await comprobar('equipo2')
 await tocar('[data-pintura="1"]')
 await p.locator('#vistaBici').scrollIntoViewIfNeeded()
 await comprobar('bici')
 await key('5');assert.equal(await p.locator('#vistaBici,#maniqui').count(),0)
 await comprobar('album2')
 await key('m');await comprobar('plano2')
 await key('Escape')
 assert(await ev(()=>document.getElementById('dialog').hidden))
 console.log(width,'OK · cartel, vuelta atrás, seis secciones, giro, ropa, deshacer, retrato, filtros, zoom, calles y viaje')
},{width,height,touch,semilla:2005,reducir}).catch(e=>{console.error(e);process.exitCode=1})
