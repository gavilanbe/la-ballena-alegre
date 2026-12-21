// Con controles reales del navegador, incluido el cambio de orientación.
const fs=require('node:fs'),path=require('node:path')
const touch=process.argv.includes('--tactil'),dir=process.env.MEDIDAS||'qa/referencia'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,p,key,assert})=>{
 await start()
 const boton=(s,k)=>touch?p.tap(s):k?key(k):p.click(s)
 assert(await ev(()=>test.prefs.quieto))
 await boton('#more','Escape');await ev(()=>test.cuadroMenu(1/30,60));await boton('[data-ir=ajustes]')
 assert(await p.locator('[data-pref=quieto]').isChecked())
 await boton('[data-pref=grande]');await boton('#close');await ev(()=>test.cuadroMenu(1/30,60));await boton('[data-ir=volver]')
 const marca=await ev(()=>JSON.parse(localStorage.getItem('laBallena.verano.5')))
 assert(marca.grande&&marca.quieto)
 const errores=[]
 const medir=()=>ev(()=>{
  const rect=o=>o.getBoundingClientRect(),m=document.querySelector('#encuentro .bocadillo p')
  const peligro=[]
  for(const el of document.querySelectorAll('#encuentro .bocadillo :is(button,p,strong)')){
   const r=rect(el);if(!r.width)continue
   if(r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||
    el.scrollWidth-el.clientWidth>2||el.scrollHeight-el.clientHeight>2)peligro.push(el.textContent.slice(0,30))
   if(el.tagName==='BUTTON'){
    if(r.height<40||r.width<40||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))peligro.push('toque '+el.id)
   }
  }
  const c=test.camera,a=test.accion(),b=a.vecino
  c.updateMatrixWorld()
  const ojos=[test.player.root.position.clone().add({y:1.215,x:0,z:0}),b.p.clone().add({y:b.eyes,x:0,z:0})]
  const libre=Math.round(rect(document.querySelector('.bocadillo')).top-Math.max(...ojos.map(q=>(1-q.project(c).y)*innerHeight/2)))
  return {px:parseFloat(getComputedStyle(m).fontSize),libre,peligro}
 })
 for(const [width,height] of touch?[[390,844],[320,568],[844,390],[667,375]]:[[1440,900],[1024,640]]){
  await p.setViewportSize({width,height})
  for(const id of ['plaza','jan','noa']){
   await ev(id=>{const t=test;t.visitar(id);t.sim(33,1/60);t.proximity();t.step(1,1/60)},id)
   await boton('#act','e')
   for(const pagina of [0,1]){
    if(pagina)await boton('.respuestas .pasar','e')
    await ev(()=>{test.sim(84,1/60);test.step(1,1/60)})
    const r=await medir()
    console.log(width,id,pagina,JSON.stringify(r))
    if(r.peligro.length||r.px<17||r.libre<8)errores.push({width,id,pagina,...r})
    if(id==='plaza'||r.peligro.length||r.libre<8)await p.screenshot({path:path.join(dir,'dialogo-'+width+'-'+id+'-'+pagina+'.jpg')})
   }
   await boton('#dejarCharla','Escape')
   assert(await ev(()=>!test.accion()?.historia))
  }
 }
 const giro=await ev(()=>{
  const t=test,sim=n=>t.sim(n,1/60)
  Object.assign(t.partida,{sonidos:[0,2,23,31,32],bici:true,amistad:[21,13,6,14,10,9,1],fila:{noa:1,jan:2,bus:2,duo:1}})
  t.start(22);t.sun(.72);sim(37);t.act(t.events.find(e=>e.type==='stageUp'&&t.opciones().includes(e)))
  sim(844);t.proximity();t.act(t.goals[22]);sim(90)
  const c=t.camera,q=c.quaternion.clone(),pos=c.position.clone()
  let max=0,distancia=0
  for(let i=0;i<300;i++){
   sim(1);max=Math.max(max,c.quaternion.angleTo(q));distancia=Math.max(distancia,pos.distanceTo(c.position))
   q.copy(c.quaternion);pos.copy(c.position)
  }
  return {max,distancia,escena:t.accion()?.type,amigos:t.accion()?.publico?.length}
 })
 console.log('Cámara tranquila',giro)
 assert(giro.max<.025&&giro.distancia<.07&&giro.escena==='dance'&&giro.amigos===2)
 assert.deepEqual(errores,[])
 console.log('OK · lectura, botones y cámara',touch?'táctil':'teclado')
},{touch,reducir:true,width:touch?390:1440,height:touch?844:900,html:process.env.MOTOR||'test.html'})
