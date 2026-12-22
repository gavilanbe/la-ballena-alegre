// Beber de la fuente: que se alcance, que las manos lleguen al caño y a la
// boca, que el agua las llene, y que se vea la cara desde cualquier pantalla.
const touch=process.argv.includes('--tactil'),hz=touch?30:60
require('./banco-prueba.cjs')(async({start,p,ev,key,assert})=>{
 await start()
 const fuentes=await ev(hz=>{
  const t=test,V=t.camera.position.constructor,l=t.player.limbs,head=t.player.head,dt=1/hz
  t.partida.gotasN5=true
  const mundo=(f,x,y,z)=>new V(f.x+x*Math.cos(f.a)-z*Math.sin(f.a),f.base+y,f.z+x*Math.sin(f.a)+z*Math.cos(f.a))
  const palma=()=>{t.player.root.updateMatrixWorld(true);return l.map(o=>new V(0,.004,.058).applyMatrix4(o.wrist.matrixWorld)).reduce((a,b)=>a.add(b)).multiplyScalar(.5)}
  const pantalla=v=>{const q=v.clone().project(t.camera);return [q.x,q.y].map(n=>+n.toFixed(3))}
  const hasta=s=>{for(let i=0;i<9*hz&&t.accion()?.trago?.t<s;i++)t.cuadro(dt,true);t.cuadro(1e-4)}
  return t.events.filter(e=>e.fuente).map(e=>{
   const f=e.fuente,lejos=mundo(f,.5,0,2.1)
   t.resetPose(lejos.x,lejos.z,Math.PI-f.a);t.sim(20,dt)
   const libre=t.opciones().includes(e);t.act(e)
   for(let i=0;i<4*hz&&!t.accion()?.trago;i++)t.cuadro(dt,true)
   const r={id:f.id,libre,llega:!!t.accion()?.trago}
   if(!r.llega)return r
   const boca=mundo(f,0,.722,.207)
   hasta(1.9);t.camera.updateMatrixWorld()
   const a=palma();r.cuenco=[Math.hypot(a.x-boca.x,a.z-boca.z),boca.y-a.y].map(n=>+n.toFixed(3))
   r.nivel=+t.accion().trago.nivel.toFixed(2);r.agua=t.caudal.estado.caudal
   const cabeza=()=>new V(0,0,0).applyMatrix4(head.matrixWorld),cara=()=>new V(0,-.03,.24).applyMatrix4(head.matrixWorld)
   r.llenando={cano:pantalla(boca),cara:pantalla(cara()),pelo:pantalla(cabeza().add(new V(0,.27,0)))}
   const c=cabeza();r.hueco=+(Math.hypot(c.x-f.x,c.z-f.z)-.17).toFixed(3)
   hasta(2.99);t.camera.updateMatrixWorld()
   const labios=new V(0,-.106,.238).applyMatrix4(head.matrixWorld);r.labios=+palma().distanceTo(labios).toFixed(3)
   r.bebiendo={cano:pantalla(boca),cara:pantalla(cara()),pelo:pantalla(cabeza().add(new V(0,.27,0)))}
   // De perfil: la mirada cruza la pantalla en vez de darle la espalda.
   const mira=new V(0,0,1).transformDirection(head.matrixWorld),vista=t.camera.getWorldDirection(new V())
   r.perfil=+mira.dot(vista).toFixed(3)
   for(let i=0;i<6*hz&&t.accion();i++)t.cuadro(dt,true)
   r.acaba=!t.accion();t.sim(hz*2,dt);r.cerrada=t.caudal.estado.caudal===0
   return r
  })
 },hz)
 for(const f of fuentes)console.log(JSON.stringify(f))
 assert.equal(fuentes.length,5)
 for(const f of fuentes){
  assert(f.libre&&f.llega&&f.acaba&&f.cerrada,f.id)
  assert(f.cuenco[0]<.035&&f.cuenco[1]>.03&&f.cuenco[1]<.12&&f.labios<.1,f.id+' manos')
  assert(f.nivel>.9&&f.agua===1&&f.hueco>.2,f.id+' agua')
  for(const q of [f.llenando,f.bebiendo])for(const [x,y] of Object.values(q))assert(Math.abs(x)<.97&&Math.abs(y)<1.04,f.id+' encuadre '+x+' '+y)
  assert(Math.abs(f.perfil)<.62,f.id+' cara')
 }
 // La misma tecla pide otro trago, lo retira y nunca corta el primero.
 const ir=()=>ev(hz=>{
  const t=test,e=t.events.find(e=>e.fuente?.id==='N5')
  t.resetPose(247.05,243.95,2.44);t.sim(20,1/hz);t.act(e)
  for(let i=0;i<3*hz&&!t.accion()?.trago;i++)t.cuadro(1/hz,true)
  t.cuadro(1/hz)
 },hz)
 const seguir=s=>ev(([s,hz])=>{for(let i=0;i<12*hz&&test.accion()?.trago&&(s==null||test.accion().trago.t<s);i++)test.cuadro(1/hz,true);test.cuadro(1/hz);return test.accion()?.trago?.tragos},[s,hz])
 const boton=()=>ev(()=>{const b=document.querySelector('#act');return [b.hidden,b.innerText.replace(/\s+/g,' ').trim(),b.getAttribute('aria-pressed')]})
 const pulsar=()=>touch?p.tap('#act'):key('e')
 await ir()
 assert.equal((await boton())[0],true)
 await seguir(1.4);let b=await boton();assert(!b[0]&&/Otro trago/.test(b[1])&&b[2]==='false',b.join())
 await pulsar();await ev(()=>test.cuadro(1/60));assert.equal((await boton())[2],'true')
 await pulsar();await ev(()=>test.cuadro(1/60));assert.equal((await boton())[2],'false')
 await pulsar()
 const cuenta=await ev(hz=>{let n=0,max=0;for(let i=0;i<14*hz&&test.accion()?.trago;i++){test.cuadro(1/hz,true);max=Math.max(max,test.accion()?.trago?.tragos||0);n++}return [max,+(n/hz).toFixed(2)]},hz)
 console.log('Otro trago',cuenta);assert.equal(cuenta[0],2);assert(cuenta[1]<8)
 // Marcharse a medias: se suelta al momento y el grifo se cierra solo.
 const fuga=[]
 for(const s of [1.3,2.95]){
  await ir();await seguir(s)
  fuga.push(await ev(hz=>{
   const t=test,l=t.player.limbs,V=t.camera.position.constructor,p=t.player.root.position
   const manos=()=>{t.player.root.updateMatrixWorld(true);return l.map(o=>new V().setFromMatrixPosition(o.wrist.matrixWorld).sub(p))}
   let a=manos(),tiron=0;t.setKeys({KeyS:true})
   for(let i=0;i<hz;i++){t.cuadro(1/hz,true);const b=manos();b.forEach((q,j)=>tiron=Math.max(tiron,q.distanceTo(a[j])*hz));a=b}
   t.setKeys({});const libre=!t.accion();t.sim(hz*1.5,1/hz)
   return {libre,tiron:+tiron.toFixed(2),agua:t.caudal.estado.caudal,fov:+t.camera.fov.toFixed(1)}
  },hz))
 }
 console.log('A medias',JSON.stringify(fuga))
 for(const f of fuga)assert(f.libre&&f.tiron<9&&f.agua===0&&f.fov>54)
 console.log('OK · Fuentes, manos, agua, encuadre, otro trago y salida')
},touch?{width:390,height:844,touch:true}:{})
