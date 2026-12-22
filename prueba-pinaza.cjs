// La pinaza y las cabañas: arrastrar, amontonar, tapar, entrar, guardar y deshacer.
const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/pinaza-movil':'qa/pinaza'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,start,assert})=>{
 await start();await ev(()=>{test.stop();test.sun(.12);test.audio.activar(false)})
 const foto=async n=>{await p.waitForTimeout(180);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92})}
 const lugar=await ev(()=>{
  let mejor=null,q=0,pinar=0,sitios=0
  for(let x=60;x<560;x+=6)for(let z=155;z<360;z+=6){
   const h=test.pinaza.alto(x,z);if(h<.015||test.resolve({x,z},0,.3))continue
   pinar++;const s=test.cabanas.sitio({x,z},1);if(!s)continue
   sitios++;const l=test.pinaza.litros(x,z,2);if(l>q){q=l;mejor=[x,z]}
  }
  return {mejor,pinar,sitios}
 })
 console.log('Claros',JSON.stringify(lugar))
 assert(lugar.sitios>10&&lugar.sitios<lugar.pinar*.5,'Solo donde hay mucha')
 // En la avenida no hay nada que arrastrar ni botón que lo ofrezca.
 await ev(()=>{test.resetPose(300,364,1.4);test.sim(12,1/30);test.step(1,1/30)})
 assert(await ev(()=>document.querySelector('#pierna').hidden&&!test.opciones().some(e=>e.type==='cabana')))
 // Arrastrar abre un surco, deja un montón y conserva la cantidad.
 await ev(([x,z])=>{test.resetPose(x,z,1,.24);test.sim(12,1/30);test.step(1,1/30)},lugar.mejor)
 assert(!await ev(()=>document.querySelector('#pierna').hidden));await foto('antes')
 const boton=await p.locator('#pierna').boundingBox()
 await ev(()=>{window.O=test.get().p.slice();window.L=test.pinaza.litros(O[0],O[2],4)})
 const dedo=movil?await p.context().newCDPSession(p):null
 if(movil){
  await dedo.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:boton.x+boton.width/2,y:boton.y+boton.height/2,id:1}]})
  await ev(()=>test.setKeys({KeyW:true}))
 }else{await p.keyboard.down('KeyX');await p.keyboard.down('KeyW')}
 const surco=await ev(()=>{
  for(let i=0;i<100;i++)test.sim(1,1/60);test.step(1,1/60)
  const g=test.get(),s=Math.sin(g.bearing),c=Math.cos(g.bearing),x=g.p[0],z=g.p[2],R=-.11
  let monton=0;for(let k=.2;k<.8;k+=.05)monton=Math.max(monton,test.pinaza.alto(x+c*R+s*k,z-s*R+c*k))
  return {anda:Math.hypot(x-O[0],z-O[2]),detras:test.pinaza.alto(x+c*R-s*.6,z-s*R-c*.6),monton,total:test.pinaza.litros(O[0],O[2],4)/L,activa:test.pierna.estado.activa}
 })
 console.log('Surco',JSON.stringify(surco));await foto('surco')
 assert(surco.activa&&surco.anda>1&&surco.anda<2.8)
 assert(surco.detras<.012&&surco.monton>.12,'El pie se la lleva por delante')
 assert(Math.abs(surco.total-1)<.004,'No aparece ni desaparece')
 if(!movil){await p.keyboard.up('KeyX');await p.keyboard.up('KeyW')}else await dedo.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert(!await ev(()=>{test.setKeys({});test.sim(20,1/30);return test.pierna.estado.activa}))
 assert(boton.width>=54)
 // Levantar los palos y taparlos solo a base de pie.
 await ev(([x,z])=>{test.resetPose(x,z,1,.24);test.sim(12,1/30);test.step(1,1/30)},lugar.mejor)
 assert.equal(await ev(()=>test.proxima()?.type),'cabana')
 await (movil?p.tap('#act'):p.click('#act'))
 await ev(()=>{for(let i=0;i<110;i++)test.sim(1,1/30);test.step(1,1/30)});await foto('palos')
 assert.equal(await ev(()=>test.cabanas.casas.length),1)
 const obra=await ev(()=>{
  const c=test.cabanas.casas[0],P=test.player.root.position;let pasadas=0,seg=0
  const angulos=[];for(let v=0;v<7;v++)for(const s of [-1,1])for(const w of [.65,-.15,-.95])angulos.push([s,w,v])
  for(const [s,w,v] of angulos){
   if(c.hecha)break
   // Camina hacia la pared desde fuera, cada vez por una franja algo distinta.
   const giro=(v%3-1)*.42,ax=w+Math.sin(v*2.1)*.22,[mx,mz]=test.cabanas.punto(c,s*.75,ax),[x,z]=test.cabanas.punto(c,s*(2.7+.35*(v%2)),ax+giro*1.6)
   if(test.resolve({x,z},0,.3))continue
   const a=Math.atan2(mx-x,mz-z);test.pose(x,z,a);P.y=test.floorAt(x,z);test.setKeys({KeyX:true,KeyW:true})
   for(let i=0;i<115;i++)test.sim(1,1/60)
   pasadas++;seg+=115/60
   if(pasadas===5)window.media=c.f.slice()
  }
  test.setKeys({});test.step(1,1/60)
  return {hecha:c.hecha,pasadas,seg,f:c.f,media:window.media}
 })
 console.log('Obra',JSON.stringify(obra));assert(obra.hecha&&obra.pasadas>=6&&obra.pasadas<=30)
 await ev(()=>{const c=test.cabanas.casas[0],[x,z]=test.cabanas.punto(c,.5,2.6);test.pose(x,z,c.a+Math.PI+.2,.2);for(let i=0;i<20;i++)test.sim(1,1/30);test.step(1,1/30)});await foto('hecha')
 assert.deepEqual(await ev(()=>test.opciones().filter(e=>e.cabana||e.deshacer).map(e=>e.type)),['seat','deshacer'])
 assert.equal(await ev(()=>test.proxima().type),'seat')
 await (movil?p.tap('#act'):p.click('#act'))
 const dentro=await ev(()=>{for(let i=0;i<190;i++)test.sim(1,1/30);test.step(1,1/30);const c=test.cabanas.casas[0],g=test.get();return [test.accion()?.type,Math.hypot(g.p[0]-c.x,g.p[2]-c.z)]})
 await foto('dentro');assert(dentro[0]==='seat'&&dentro[1]<.75)
 await (movil?p.tap('#act'):p.click('#act'))
 const fuera=await ev(()=>{for(let i=0;i<40;i++)test.sim(1,1/30);test.step(1,1/30);const c=test.cabanas.casas[0],g=test.get();return [test.accion()?.type??null,Math.hypot(g.p[0]-c.x,g.p[2]-c.z)]})
 assert(fuera[0]===null&&fuera[1]>1.2)
 // La partida la recuerda y una copia dudosa no entra.
 const copia=await ev(()=>test.partida.cabanas);assert(copia.length===1&&copia[0].length===9)
 await ev(()=>test.save?.());await p.reload();await (movil?p.tap('#start'):p.click('#start'));await ev(()=>{test.stop();test.sim(3,1/30)})
 assert.deepEqual(await ev(()=>[test.partida.cabanas,test.cabanas.casas.map(c=>c.hecha)]),[copia,[true]])
 await ev(()=>{const c=test.cabanas.casas[0],[x,z]=test.cabanas.punto(c,0,2.2);test.pose(x,z,c.a+Math.PI);test.sim(8,1/30);test.step(1,1/30);test.act(test.opciones().find(e=>e.type==='deshacer'))})
 await foto('deshacer');await (movil?p.tap('#noDeshacer'):p.click('#noDeshacer'));assert.equal(await ev(()=>test.cabanas.casas.length),1)
 await ev(()=>test.act(test.opciones().find(e=>e.type==='deshacer')))
 await (movil?p.tap('#siDeshacer'):p.click('#siDeshacer'));await ev(()=>{test.sim(6,1/30);test.step(1,1/30)});await foto('deshecha')
 assert.deepEqual(await ev(()=>[test.cabanas.casas.length,test.partida.cabanas??null,test.events.filter(e=>e.cabana||e.deshacer).length]),[0,null,0])
},movil?{width:390,height:844,touch:true,dpr:2}:{}).catch(e=>{console.error(e);process.exitCode=1})
