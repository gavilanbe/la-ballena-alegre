require('./banco-prueba.cjs')(async({start,ev,key,click,assert})=>{
 await start()
 const datos=await ev(()=>{
  const t=test,h=t.player,p=h.root.position,sim=n=>t.sim(n,1/60)
  const g=t.scene.getObjectByName('Bandeja de Anahí'),v=p.clone()
  const salidas=[],errores={},pasos={}
  let cubierto=0,moneda=0,transacciones=0
  for(const [mesa,corte] of [[0,'guias'],[1,'andar'],[0,'mesa'],[0,''],[1,'']]){
   t.resetPose(280.1,369.96,-1.5298);sim(38)
   t.act(t.events.find(e=>e.type==='self'))
   for(let i=0;i<220&&t.accion()?.type==='route';i++)sim(1)
   const o=t.accion()
   for(let i=0;i<1200;i++){
    sim(1)
    if(!g.visible)throw Error('Falta bandeja '+o.fase)
    if(o.fase==='guias'&&Math.abs(g.position.y-.897)>.001)throw Error('Guías')
    if(o.fase==='mesa'&&Math.abs(g.position.y-.948)>.001)throw Error('Mesa')
    if(h.root.getObjectByName('Cuchara de Anahí').visible)cubierto++
    const mano=h.root.getObjectByName('Moneda del self-service'),platillo=t.scene.getObjectByName('Moneda en el platillo')
    if(mano.visible&&platillo.visible)throw Error('Moneda duplicada')
    if(mano.visible)moneda++
    if(o.fase==='guias'&&o.pagado&&!platillo.visible)throw Error('Falta el cambio')
    if(o.fase==='guias'&&o.pagado&&o.edad<2.04){
     if(mano.getWorldPosition(v).distanceTo(platillo.position)>.025)throw Error('Desfase en el pago '+v.distanceTo(platillo.position))
     transacciones++
    }
    if(g.getObjectByName('Cubierto').visible===h.root.getObjectByName('Cuchara de Anahí').visible)throw Error('Cubierto '+o.edad)
    h.root.updateMatrixWorld(true);g.updateMatrixWorld(true)
    if(o.agarre>.9999)for(const l of h.limbs){
     if(l.s>0&&o.pago>0)continue
     v.setFromMatrixPosition(l.wrist.matrixWorld);g.worldToLocal(v)
     const error=Math.hypot(v.x-l.s*.206,v.y-.033,v.z+.275),fase=o.fase+(o.fase==='guias'?o.lista.length:mesa)
     pasos[fase]=(pasos[fase]||0)+1
     if(!errores[fase]||errores[fase][0]<error)errores[fase]=[error,o.edad,l.s,...v.toArray()].map(x=>+x.toFixed(6))
    }
    if(corte===o.fase&&o.edad>({guias:1.04,andar:.75,mesa:5.48})[corte]||o.fase==='mesa'&&o.edad>7){
     document.querySelector(corte?'#dejarPedido':'#finComida').click()
     sim(23)
     salidas.push([o.fase,!t.accion(),!g.visible,h.limbs.every(l=>l.palma.geometry===l.punos.libre),!h.root.getObjectByName('Cuchara de Anahí').visible,!h.root.getObjectByName('Moneda del self-service').visible])
     break
    }
    if(o.espera)document.querySelector('[data-op="'+(o.lista.length===3?mesa:(o.lista.length+mesa)%2)+'"]').click()
   }
  }
  return {errores,pasos,cubierto,moneda,transacciones,salidas}
 })
 console.log(JSON.stringify(datos))
 assert.equal(datos.salidas.length,5)
 assert(datos.salidas.every(f=>f.every(Boolean)))
 assert(datos.moneda&&datos.cubierto&&datos.transacciones>=4)

 assert(Object.values(datos.errores).every(([d])=>d<.001))
 const toma=await ev(()=>{
  const t=test,p=t.player.root.position,h=t.player,l=h.limbs[1]
  const dt=1/60,sim=n=>t.sim(n,dt),fx=t.audio.fx,registro=[]
  t.audio.fx=function(id,...args){
   if(['bell','llave','pic','bicibell'].includes(id))registro.push([id,t.time(),t.accion()?.t])
   return fx.call(this,id,...args)
  }
  window.pruebaContacto={registro,sim}
  const contactos=[]
  for(const n of ['lavabo','pila','bell']){
   const camp=n==='bell',e=t.events.find(o=>camp?o.type==='bell':o.type==='wash'&&!!o.lavabo.pila===(n==='pila'))
   if(camp)t.resetPose(246.316,215.16,Math.PI/2)
   else t.resetPose(e.x,e.z,e.rumbo)
   sim(38);registro.length=0;t.act(e)
   for(let i=0;i<220&&t.accion()?.type==='route';i++)sim(1)
   for(let j=0;j<60&&!registro.length;j++)sim(1)
   // El timbre se pulsa con el índice izquierdo; el mando se gira con la pinza derecha.
   const o=e.lavabo,mano=camp?l:h.limbs[0],m=o&&o.agarre
   const punto=camp?p.clone().set(246.636,1.2105,215):p.clone().set(o.pared.x+m.x*Math.cos(o.a)-m.z*Math.sin(o.a),o.base+m.y,o.pared.z+m.z*Math.cos(o.a)+m.x*Math.sin(o.a))
   h.root.updateMatrixWorld(true)
   const v=p.clone().set(...camp?[-.025,-.015,.107]:[.012,-.010,.088]).applyMatrix4(mano.wrist.matrixWorld)
   contactos.push([n,registro[0]?.[0],registro[0]?.[2],v.distanceTo(punto),mano.palma.geometry===mano.punos[camp?'indice':'pinza']])
   sim(44)
   if(registro.length!==1)throw Error('Sonido duplicado '+n)
  }
  return contactos
 })
 console.log('Contacto y sonido',toma)
 for(const [id,fx,t,d,indice] of toma){
  const u=id==='bell'?.56:.44
  assert.equal(fx,id==='bell'?'bell':'llave')
  assert(t>=u&&t<=u+.017&&d<{bell:.002,lavabo:.024,pila:.036}[id]&&indice)
 }
 await ev(()=>{
  document.querySelector('#fueraToma')?.click()
  test.resetPose(314,532,Math.PI/2)
  test.partida.bici=true
  pruebaContacto.sim(44)
 })
 const espera=async(codigo,sonido)=>{
  await ev(()=>{pruebaContacto.registro.length=0;pruebaContacto.t=test.time()})
  await key(codigo)
  const r=await ev(()=>{
   const {registro,sim,t}=pruebaContacto
   for(let i=0;i<45&&!registro.length;i++)sim(1)
   const h=test.player,m=test.motion,root=h.root
   const visible=s=>!!root.getObjectByName(s)?.visible
   return [registro[0]?.[0],test.time()-t,m.pulsacion,m.botonCinta,visible('Grabadora de Anahí'),visible('Cámara de Anahí')]
  })
  console.log(sonido,r)
  assert.equal(r[0],sonido);return r
 }
 const postal=await espera('p','pic')
 assert(postal[1]>=.405&&postal[1]<.422&&postal[5])
 await ev(()=>{pruebaContacto.sim(40);test.alternarBici();pruebaContacto.sim(60)})
 const bici=await espera('h','bicibell')
 assert(bici[1]>=.122&&bici[1]<.139&&bici[2]>.99&&!bici[5])
 await ev(()=>pruebaContacto.sim(44))
 const eco=await espera('h','bicibell')
 assert(eco[1]>=.146&&eco[1]<.163&&eco[3]>.99&&eco[4])
 await key('Escape')
 await ev(()=>{pruebaContacto.sim(22);test.alternarBici();pruebaContacto.sim(45)})
 await key('p')
 await ev(()=>{pruebaContacto.sim(9);pruebaContacto.registro.length=0;test.alternarBici();pruebaContacto.sim(55)})
 await key('h')
 const fin=await ev(()=>{
  pruebaContacto.sim(3);test.alternarBici();pruebaContacto.sim(42)
  const h=test.player
  return [pruebaContacto.registro.length,!test.pedalea,h.limbs.every(l=>l.palma.geometry===l.punos.libre),...['Grabadora de Anahí','Cámara de Anahí','Pulgar del timbre'].map(n=>!h.root.getObjectByName(n).visible)]
 })
 console.log('Interrupción bici',fin)
 assert(!fin[0]&&fin.slice(1).every(Boolean))
 console.log('OK · manos y objetos')
})
