// Congelar las posturas de la partida. Se aparta el decorado solo al
// fotografiar, para inspeccionar también la espalda dentro de la casita.
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(process.env.MEDIDAS||'qa/referencia','vestuario')
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 await ev(()=>{
  const t=test,h=t.player,r=h.root,p=r.position,s=t.scene,c=t.camera
  const tick=n=>t.sim(n,1/60)
  t.stop();t.audio.activar(false)
  const malla=n=>r.getObjectByName(n),pelo=malla('Melena de Anahí'),ropa=malla('Ropa de Anahí'),bolsa=malla('Equipaje')
  const gorro=malla('Sombrero de paja'),lentes=malla('Gafas de bucear')
  // Cada prenda es un tramo de su malla: está puesta si se dibuja entera.
  const puesta=(m,zona)=>{const d=m.geometry.drawRange,[o,n]=m.geometry.userData.zonas[zona];return m.visible&&d.start<=o&&d.start+d.count>=o+n}
  window.probar=([i,k])=>{
   const prenda=i>=2&&i<4,sombrero=i%2===1,agua=i===4
   const e=t.events.find(o=>k==='asiento'?o.tocon:o.ride?.id==='rojo')
   const pos=k==='asiento'?[223.51,373.43,Math.PI]:k==='casita'?[e.x,e.z,e.ride.yaw]:[314,532,1.57]
   t.resetPose(...pos);h.sombrero(sombrero);h.camiseta(prenda);tick(38)
   if(t.get().banador!==agua)t.ropa()
   tick(44)
   if(k==='saludo'){t.wave();tick(39)}
   else{
    t.act(e)
    for(let i=0;i<241&&t.accion()?.type==='route';i++)tick(1)
    if(k==='asiento')tick(49)
    else for(let j=0;j<800&&!(t.accion()?.muestra?.agacharse>.97);j++){
     if(t.accion()?.mando==='Asomarse'){t.jump();t.release()}
     tick(1)
    }
   }
   const a=t.accion()
   const estado={ok:k==='asiento'?!!a?.tocon:k==='casita'?a?.muestra?.agacharse>.97:a?.type==='wave',
    lentes:lentes.visible,melena:puesta(pelo,'melena'),recogido:puesta(pelo,'recogido'),
     prendas:['banador','munecas','camiseta','bajo','blusa'].filter(z=>puesta(ropa,z)||z==='munecas'&&puesta(ropa,'munecas2')).join(),sombrero:gorro.visible,mochila:bolsa.visible,banador:t.get().banador}
   const mostrar=s.children.filter(o=>o!==r&&!o.isLight&&o.visible),color=s.background.clone()
   const fotos=[]
   try{
    for(const o of mostrar)o.visible=false
    s.background.setHex(0xf6e9cc);r.visible=true
    const centro=p.clone();centro.y+=k==='asiento'?.704:k==='saludo'?.856:.735
    c.fov=35;c.updateProjectionMatrix()
    for(const ang of [-Math.PI/2,Math.PI,Math.PI/2]){
     const a=r.rotation.y+ang
     c.position.copy(centro).add({x:3.34*Math.sin(a),z:3.34*Math.cos(a),y:.16})
     c.lookAt(centro);t.renderer.render(s,c);fotos.push(t.raw())
    }
   }finally{
    s.background.copy(color)
    for(const o of mostrar)o.visible=true
   }
   return {estado,fotos}
  }
 })
 for(let i=0;i<5;i++)for(const k of ['saludo','asiento','casita']){
  const {estado,fotos}=await ev(a=>probar(a),[i,k])
  console.log(i,k,JSON.stringify(estado))
  fotos.forEach((foto,j)=>fs.writeFileSync(path.join(dir,i+'-'+k+'-'+j+'.jpg'),Buffer.from(foto.split(',')[1],'base64')))
  const agua=i===4
  assert.deepEqual(estado,{ok:true,lentes:agua,melena:!agua,recogido:agua,prendas:agua?'banador,munecas':i>=2?'munecas,bajo,blusa':'munecas,camiseta,bajo',sombrero:i%2===1,mochila:!agua,banador:agua})
 }
 console.log('OK · 45 vistas de Anahí, cinco conjuntos y tres posturas')
},{width:370,height:480,html:process.env.MOTOR||'test.html'})
