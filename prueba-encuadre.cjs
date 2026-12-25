// Coordenadas proyectadas reales, luz variable, apoyos y las dos fotos sin mover la cámara.
const touch=process.argv.includes('--tactil'),hz=touch?24:60
const fs=require('node:fs')
require('./banco-prueba.cjs')(async({start,ev,p,key,assert})=>{
 await start()
 const usar=(selector,k)=>touch?p.tap(selector):key(k)
 await ev(hz=>{
  const t=test,dt=1/hz
  window.avanza=s=>{t.sim(Math.max(0,Math.round(s*hz)-1),dt);t.step(1,dt)}
 },hz)
 for(const nombre of ['plaza','noa','jan','levante','orilla']){
  const vistas=await ev(nombre=>{
   const t=test,c=t.camera
   t.visitar(nombre);avanza(.61);t.proximity();t.act(t.proxima());avanza(1.42)
   const a=t.accion(),b=a.vecino
   const vistas=[0,.38,.77].map(l=>{
    t.sun(l);avanza(.45);c.updateMatrixWorld()
    const pos=(p,y)=>p.clone().add({x:0,y,z:0}).project(c).toArray()
    const puntos=[pos(t.player.root.position,1.215),pos(b.p,b.eyes)]
    if(nombre==='jan')for(const m of b.cucharas)puntos.push(pos(m.getWorldPosition(b.p.clone()),0))
    return {id:a.historia,vis:t.player.root.visible&&b.actor?.root.visible!==false,puntos,roll:c.matrixWorld.elements[1]}
   })
   document.querySelector('#dejarCharla').click();avanza(.18)
   return vistas
  },nombre)
  for(const {id,vis,puntos,roll} of vistas){
   assert.equal(id,nombre);assert(vis);assert(Math.abs(roll)<1e-5)
   for(const [x,y,z] of puntos)assert(Math.abs(x)<.87&&Math.abs(y)<.75&&z<1&&z>0,nombre+JSON.stringify(puntos))
   assert(puntos[0][0]*puntos[1][0]<-.08)
   assert(puntos[0][0]*vistas[0].puntos[0][0]>0)
  }
  console.log(nombre,vistas[0].puntos.map(([x,y])=>[+x.toFixed(2),+y.toFixed(2)]))
 }
 const contactos=await ev(()=>{
  const t=test
  t.resetPose(314,532,1.57);avanza(.7)
  const pies=()=>t.feet.filter(m=>m.visible).length
  const apoyo=pies(),op=t.shadow.material.opacity
  t.jump();avanza(.28);t.release()
  const aire=[pies(),t.shadow.visible&&t.shadow.material.opacity<op]
  avanza(1.1)
  const vuelta=pies()
  const e=t.events.find(o=>o.type==='seat'&&o.tocon)
  t.resetPose(e.x+1,e.z,0);avanza(.14);t.proximity();t.act(e);avanza(3.2)
  const silla=t.apoyos.asiento.visible
  // La mano que se apoya es la de la campanilla de recepción. En el self son las de primera persona: allí no queda ninguna huella.
  const c=t.events.find(o=>o.type==='bell');t.resetActions();t.resetPose(c.x,c.z,c.rumbo??0);avanza(.33);t.proximity();t.act(t.proxima())
  let manos=false;for(let i=0;i<30&&!manos;i++){avanza(.05);manos=t.apoyos.manos.some(m=>m.visible)}
  t.resetActions();t.resetPose(279.65,369.97,-1.52);avanza(.33);t.proximity();t.act(t.proxima());avanza(2.94)
  return {apoyo,aire,vuelta,silla,manos,self:[t.accion()?.type,t.apoyos.asiento.visible||t.apoyos.manos.some(m=>m.visible)]}
 })
 console.log(contactos)
 assert(contactos.apoyo&&contactos.vuelta&&contactos.silla&&contactos.manos)
 assert.deepEqual(contactos.self,['self',false])
 assert.deepEqual(contactos.aire,[0,true])
 await ev(()=>{
  const t=test;t.resetPose(314,532,1.57);t.postalOrilla();avanza(2)
  const fx=t.audio.fx;window.disparos=0
  t.audio.fx=function(k,...args){if(k==='pic')disparos++;return fx.call(this,k,...args)}
 })
 const escala=()=>ev(()=>{
  const r=test.renderer
  return [r.domElement.width,r.domElement.height,r.getPixelRatio()]
 })
 const resolucion=await escala()
 await usar('#juntasFoto','p')
 await ev(()=>avanza(1.24))
 await usar('#cancelarMar','Escape')
 await ev(()=>avanza(1.8))
 assert.equal(await ev(()=>disparos),0)
 await usar('#juntasFoto','p')
 await ev(()=>avanza(2.86));assert.equal(await ev(()=>disparos),0)
 await ev(()=>avanza(.28));assert.equal(await ev(()=>disparos),1)
 await ev(()=>avanza(1.58));assert.equal(await ev(()=>disparos),2)
 const revisar=()=>ev(async()=>{
  // La copia entra con una animación: se mira cuando ya está posada.
  await Promise.all(document.querySelector('.reveladas').getAnimations({subtree:true}).map(a=>a.finished))
  const c=document.querySelector('.copiaMar canvas')
  const botones=[...document.querySelectorAll('.reveladas button')].map(b=>b.getBoundingClientRect())
  return [c.width,c.height,[...c.toDataURL('image/jpeg',.4)].reduce((h,q)=>(h*31+q.charCodeAt())|0,7),botones.every(r=>r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight),test.renderer.getRenderTarget()===null]
 })
 await p.locator('#dosMar').waitFor()
 const primera=await revisar()
 assert.deepEqual(await escala(),resolucion)
 assert.deepEqual(primera.slice(0,2),[1620,1080]);assert(primera[3]&&primera[4])
 await usar('[data-tomamar="1"]','ArrowRight')
 assert.notEqual(primera[2],(await revisar())[2])
 for(const [id,nombre] of [['#unaMar','La risa'],['#dosMar','Las dos']]){
  const [desc]=await Promise.all([p.waitForEvent('download'),touch?p.tap(id):p.click(id)])
  assert(desc.suggestedFilename().endsWith(nombre+'.jpg'))
  const datos=fs.readFileSync(await desc.path())
  assert(datos.length>50000);assert.equal(datos.readUInt16BE(),0xffd8)
  const tam=await ev(async base64=>{
   const foto=new Image();foto.src='data:image/jpeg;base64,'+base64;await foto.decode()
   return [foto.naturalWidth,foto.naturalHeight]
  },datos.toString('base64'))
  assert.deepEqual(tam,[1720,id==='#dosMar'?2422:1268])
 }
 await usar('#repetirMar','r');await ev(()=>avanza(4.8))
 await p.locator('#dosMar').waitFor()
 assert.equal(await ev(()=>disparos),4)
 assert.deepEqual(await escala(),resolucion)
 await usar('#cerrarFotos','Escape')
 await usar('#volverPaseo','e');await ev(()=>avanza(.92))
 assert(await ev(()=>!test.accion()&&test.get().vis&&document.querySelector('#encuentro').hidden))
 console.log('OK · 5 encuentros con 3 luces, apoyos, cancelación, temporizador, 2 JPEG y vuelta al paseo',hz+' Hz')
},{width:touch?390:1440,height:touch?844:900,touch})
