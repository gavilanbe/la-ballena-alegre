require('./banco-prueba.cjs')(async({start,ev,key,click,assert})=>{
 await start()
 // El autoservicio, cuadro a cuadro: las manos en los cantos de la bandeja, el cubierto en las yemas y en la boca,
 // cada cosa una sola vez, el dinero de una mano a otra y Puri con la mano en lo que lleva. Cuatro comidas distintas.
 const datos=await ev(()=>{
  const t=test,h=t.player,v=h.root.position.clone(),w=v.clone(),sim=()=>t.sim(1,1/60),S=()=>t.servicio.partida,{hypot,abs,min,max}=Math
  t.audio.activar(false);const errores={},pasos={},veces={},salidas=[],anota=(n,d)=>{pasos[n]=(pasos[n]||0)+1;if(!(errores[n]>=d))errores[n]=d}
  const orilla=(a,b)=>((a/.352)**6+(b/.206)**6)**(1/6),quieta=k=>k.k>.99999&&k.t<.01&&hypot(k.d.x,k.d.y,k.d.z)<.002
  const seVe=m=>{for(let o=m;o;o=o.parent)if(!o.visible)return false;return true},coge=()=>{const c=Math.cos(-.041),n=Math.sin(-.041),x=-.2,z=-5.2;t.resetPose(280.4+x*c-z*n,375.6+x*n+z*c,-1.53);t.sim(20,1/60);t.act(t.events.find(e=>e.type==='self'));for(let i=0;i<300&&!S();i++)sim()}
  // Las yemas, donde las tiene la mano en pinza (la izquierda, en espejo); la boca, en la cabeza.
  const yemas=(l,o)=>{l.wrist.updateWorldMatrix(true,false);return o.set(l.s<0?.032:-.032,-.036,.078).applyMatrix4(l.wrist.matrixWorld)},boca=o=>{h.head.updateWorldMatrix(true,false);return o.set(0,-.106,.240).applyMatrix4(h.head.matrixWorld)}
  const comidas=[[null,null],[1,{primero:1,segundo:7,postre:9,vaso:11}],[2,{primero:6,segundo:3,postre:4,pan:10}],[0,{segundo:8,vaso:11}]]
  for(const [silla,platos] of comidas){
   coge();if(platos)t.servicio.taller.desde('comer',silla,platos);const q=S(),B=q.B,m=q.mando,T=q.trastos,mordiscos=new Map(),era=[null,null];let i=0,lente=null,bocado=null
   for(;i<7000&&S();i++){
    if(i%26===0)q.pulsado={cosa:null,t:q.t};sim();if(!S())break;const g=B.grupo,f=q.fase;h.root.updateMatrixWorld(true);q.raiz.updateMatrixWorld(true)
    if(g.visible){if(q.enRail&&abs(g.position.y-.897)>.0045&&f!=='pila'&&f!=='andar')throw Error('Raíl '+f+' '+g.position.y);if(q.sentada&&abs(g.position.y-.948)>.001)throw Error('Mesa '+g.position.y)}
    // Los cantos: las dos muñecas, en el borde de la bandeja y cada una por su lado, aunque corra, se ladee o entre en el carro.
    for(const l of h.limbs){const k=m.manos[l.s<0?0:1];if(!k.quiere?.canto||!quieta(k))continue;l.wrist.getWorldPosition(v);g.worldToLocal(v);anota('canto '+f,hypot((orilla(v.x,v.z)-1)*.3,v.y-.018))}
    // Y ninguna mano salta de un sitio a otro: ni con la cámara quieta ni con ella en marcha.
    {const c=t.camera.position,corte=!lente||lente.distanceTo(c)>.25;h.limbs.forEach((l,j)=>{const p=l.wrist.getWorldPosition(v).clone().sub(c);if(era[j]&&!corte&&m.manos[l.s<0?0:1].k>.9){const a=v.copy(p).add(c).project(t.camera);if(abs(a.x)<1.1&&abs(a.y)<1.1&&a.z<1)anota('salto',era[j].distanceTo(p))}era[j]=p});lente=c.clone()}
    // Quien sirve lleva la mano en el mango, no la herramienta flotando a su lado.
    if(f==='rail'&&q.va){const u=q.G.puri;for(const k in T.utiles){const e=T.utiles[k];if(e.uso===true&&u.manos[0].k>.97){u.a.root.updateMatrixWorld(true);v.copy(e.mango);const M=q.mando.mundo(v.x,v.y,v.z,w);anota('puri',min(...u.a.manos.map(o=>o.getWorldPosition(v).distanceTo(M))));veces.puri=(veces.puri||0)+1}}}
    // Los cubiertos: uno de cada, y el que se usa, cogido por el mango.
    if(B.cub.visible&&f!=='cubiertos'){for(const n of ['cuchillo','tenedor','cuchara']){let c=0;q.raiz.traverse(m=>{if(m.name===n&&m.isMesh&&seVe(m))c++});if(c!==1)throw Error(c+' de '+n+' en '+f)}
     for(const n of ['tenedor','cuchara']){const o=B.piezas[n];if(o.parent!==q.raiz||m.manos[0].k<.99999||m.manos[0].t<.999)continue;veces[n]=(veces[n]||0)+1;anota('mango',yemas(h.limbs.find(l=>l.s<0),v).distanceTo(o.localToWorld(w.set(0,0,.0304))))}}
    // Cada bocado que se pincha llega a la boca antes de medio segundo largo.
    if(f==='comer')for(const p of B.platos){const n=p.bocados;if(mordiscos.get(p)!=null&&n>mordiscos.get(p)&&[0,2,3,5,6,7,9].includes(p.id))bocado={n:40,d:9,o:B.piezas[[5,9].includes(p.id)?'cuchara':'tenedor'],l:[5,9].includes(p.id)?-.040:-.060};mordiscos.set(p,n)}
    if(bocado){bocado.d=min(bocado.d,bocado.o.localToWorld(w.set(0,0,bocado.l)).distanceTo(boca(v)));if(!--bocado.n){anota('boca',bocado.d);veces.bocados=(veces.bocados||0)+1;bocado=null}}
    // El dinero: el billete, en las yemas hasta posarlo en el platillo; el cambio, del platillo a las yemas; y nunca los dos a la vez.
    if(T.billete.visible&&T.moneda.visible)throw Error('Billete y cambio a la vez');if(T.billete.visible){veces.billete=(veces.billete||0)+1;if(T.billete.position.y>1.042&&T.billete.position.x>-1.5&&m.manos[0].t>.99)anota('billete',yemas(h.limbs.find(l=>l.s<0),v).distanceTo(T.billete.getWorldPosition(w)))}
    if(T.moneda.visible){const c=T.moneda.position,d=hypot(c.x+1.485,c.z-5.215);if(d<.003)veces.cambio=(veces.cambio||0)+1;else if(c.x>-1.485&&m.manos[0].q.f==='pinza')anota('cambio',yemas(h.limbs.find(l=>l.s<0),v).distanceTo(T.moneda.getWorldPosition(w)))}
   }
   salidas.push([silla??'entera',i<7000,!S(),!B.grupo.visible,h.limbs.every(l=>l.palma.geometry===l.punos.libre),!T.billete.visible&&!T.moneda.visible&&!T.caramelo.visible,['cuchillo','tenedor','cuchara'].every(n=>B.piezas[n].parent===B.cub)])
  }
  return {errores:Object.fromEntries(Object.entries(errores).map(([k,d])=>[k,+d.toFixed(5)])),pasos,veces,salidas}
 })
 console.log(JSON.stringify(datos))
 assert.equal(datos.salidas.length,4);assert(datos.salidas.every(f=>f.slice(1).every(Boolean)))
 for(const f of ['rail','caja','andar','recoger'])assert(datos.pasos['canto '+f]>60&&datos.errores['canto '+f]<.004,'Manos en los cantos: '+f+' '+datos.errores['canto '+f])
 assert(datos.veces.tenedor>200&&datos.veces.cuchara>200&&datos.errores.mango<.004,'El cubierto, en las yemas '+datos.errores.mango)
 assert(datos.veces.bocados>=12&&datos.errores.boca<.02,'Cada bocado llega a la boca '+datos.errores.boca)
 assert(datos.errores.salto<.22,'Las manos no saltan '+datos.errores.salto);assert(datos.veces.puri>100&&datos.errores.puri<.13,'Puri, con la mano en el mango '+datos.errores.puri)
 assert(datos.veces.billete>30&&datos.errores.billete<.045&&datos.veces.cambio>10&&datos.errores.cambio<.045,'El dinero '+datos.errores.billete+' '+datos.errores.cambio)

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
  // En la pila larga el cuerpo respira mientras se estira: según el momento, la pinza llega a entre 2,4 y 5,2 cm del mando.
  assert(t>=u&&t<=u+.017&&d<{bell:.002,lavabo:.024,pila:.055}[id]&&indice)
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
  pruebaContacto.sim(3);test.alternarBici();pruebaContacto.sim(60)
  const h=test.player
  return [pruebaContacto.registro.length,!test.pedalea,h.limbs.every(l=>l.palma.geometry===l.punos.libre),...['Grabadora de Anahí','Cámara de Anahí','Pulgar del timbre'].map(n=>!h.root.getObjectByName(n).visible)]
 })
 console.log('Interrupción bici',fin)
 assert(!fin[0]&&fin.slice(1).every(Boolean))
 console.log('OK · manos y objetos')
})
