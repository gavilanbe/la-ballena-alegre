// Simular los recorridos completos con el reloj de la partida. Se conservan
// las colisiones, el descarte de actores lejanos y los tiempos de las guías.
const touch=process.argv.includes('--tactil'),hz=touch?24:60
require('./banco-prueba.cjs')(async({start,ev,p,key,assert})=>{
 await start()
 await ev(hz=>{
  const t=test
  window.c=t.life.campers
  window.tic=()=>t.sim(1,1/hz)
  window.ir=(x,z,a)=>{t.resetPose(x,z,a);t.sim(Math.ceil(.31*hz),1/hz);t.proximity();t.step(1,1/hz)}
  ir(246,244.9,-1.62)
 },hz)
 const pan=await ev(hz=>{
  const t=test,b=c[3],d=c[2],a=t.partida
  const fases=[],telas=[],encuentros=[],mesa=t.scene.getObjectByName('La mesa de N5')
  let entrega=false,anterior=false,visible=false,origen=[b.p.x,b.p.z],destino,distancia=0
  for(let n=0;n<106*hz;n++){
   tic()
   const fase=a.picnic?.fase||0
   if(b.entrega>.54&&b.entrega<1){
    entrega=true;destino=[b.p.x,b.p.z]
    distancia=Math.max(distancia,Math.hypot(b.p.x-mesa.position.x,b.p.z-mesa.position.z))
   }
   if(fase!==fases.at(-1)?.[0]){
    const objetos=mesa.children.filter(m=>m.visible).map(m=>m.name)
    fases.push([fase,(n/hz).toFixed(1),objetos])
   }
   if(d.tendida!==visible){visible=d.tendida;telas.push([visible,n/hz])}
   if(c[6].encuentroParque&&!anterior)encuentros.push(n/hz)
   anterior=c[6].encuentroParque
  }
  const guardada=Object.values(localStorage).some(s=>{try{
   const a=JSON.parse(s)?.aventura
   return a?.picnic?.fase===3&&a.colada?.recogida
  }catch{return false}})
  return {origen,destino,entrega,distancia,fases,telas,encuentros,guardada,mano:b.obj.visible}
 },hz)
 console.log('Desde la fuente',JSON.stringify(pan))
 assert(pan.origen[1]<218&&pan.destino[1]>245&&pan.entrega&&pan.distancia<1.6&&!pan.mano)
 assert.deepEqual(pan.fases.map(f=>f[0]),[0,1,2,3])
 assert(pan.fases[1][2].includes('N5 · La compra')&&pan.fases[2][2].includes('N5 · Pan con tomate'))
 assert(pan.fases[3][2].includes('N5 · La sobremesa')&&pan.guardada)
 assert.deepEqual(pan.telas.map(f=>f[0]),[true,false])
 assert(pan.encuentros.length>=2)
 const accion=await ev(()=>{ir(279.65,369.97,-1.52);return test.proxima()?.type})
 assert.equal(accion,'self')
 if(touch)await p.tap('#act');else await key('e')
 const cola=await ev(hz=>{
  const t=test,S=()=>t.servicio.partida,gente=()=>t.servicio.cola.clientes,toca=()=>{t.servicio.tecla({code:'KeyE',preventDefault(){},repeat:false});delete S()?.esc.teclas.KeyE}
  const fases=[],pasos=gente().map(()=>[])
  let fila=10,jugadora=10,susto=0
  // Dos bañistas van por delante con su bandeja; quien juega va detrás, tocando siempre la misma tecla.
  for(let i=0;i<140*hz;i++){
   tic()
   const q=S(),L=gente(),enCola=L.filter(b=>b.fase==='cola'||b.fase==='paga')
   L.forEach((b,k)=>{if(pasos[k].at(-1)!==b.fase)pasos[k].push(b.fase)})
   if(enCola.length===2)fila=Math.min(fila,Math.abs(enCola[0].z-enCola[1].z))
   if(!q){if(fases.length)break;continue}
   if(q.fase!==fases.at(-1))fases.push(q.fase)
   if(i%Math.round(hz*.45)===0)toca()
   if(q.enRail&&q.z!=null)for(const b of enCola)jugadora=Math.min(jugadora,Math.abs(b.z-q.z))
  }
  const sentados=gente().map(b=>[b.fase,b.sentada])
  // Otro día, otra gente en la cola. Empujar a quien va delante: se para a un palmo, y quien se lleva el toque da un respingo.
  ir(279.65,369.97,-1.52);t.act(t.opciones().find(e=>e.type==='self'))
  for(let i=0;i<8*hz&&!S();i++)tic()
  const otra=gente().map(b=>b.fase)
  t.servicio.taller.desde('rail',gente()[1].z-1.3)
  let tope=10
  for(let i=0;i<2*hz;i++){S().esc.teclas.KeyA=true;tic();for(const b of gente())tope=Math.min(tope,Math.abs(b.z-S().z));susto=Math.max(susto,...gente().map(b=>b.susto||0))}
  t.resetActions()
  return {fases,pasos,fila,jugadora,sentados,otra,tope,susto}
 },hz)
 console.log('Self-service',JSON.stringify(cola))
 assert.deepEqual(cola.fases,['pila','mantel','cubiertos','rail','caja','andar','comer','recoger'])
 assert.deepEqual(cola.pasos,Array(2).fill(['cola','paga','va','sienta','come']));assert.deepEqual(cola.otra,['cola','cola'])
 assert(cola.fila>.95&&cola.jugadora>.77&&cola.sentados.every(([f,s])=>f==='come'&&s===1))
 assert(cola.tope>.77&&cola.susto>0)
 const vuelta=await ev(()=>{
  const t=test,a=t.partida
  ir(246.3,215.16,1.56)
  a.picnic={fase:1,sonidos:a.sonidos.length}
  t.act(t.opciones().find(e=>e.type==='bell'))
  const momentos=[]
  let inicio=0,pico=0,distinto=0
  for(let i=0;i<200;i++){
   t.sim(1,1/30)
   if(i===68)document.querySelector("#guardarToma")?.click()
   if(c.campana>=0){
    if(!inicio)inicio=i
    const [u,v]=c.grupo.map(b=>b.giro)
    pico=Math.max(pico,Math.min(u,v));distinto=Math.max(distinto,u-v)
   }
  }
  for(const luz of [0,.16,.4,.64]){
   t.sun(luz);t.sim(6,1/30)
   momentos.push([c.momento,c[8].equipo])
  }
  t.sun(0)
  return {inicio,pico,distinto,fin:c.grupo.map(b=>b.giro),momentos,fase:a.picnic.fase}
 })
 console.log('Recepción y momentos del día',vuelta)
 assert(vuelta.inicio>0&&vuelta.pico>.96&&vuelta.distinto>.15&&vuelta.fase===3)
 assert.deepEqual(vuelta.fin,[0,0])
 assert.deepEqual(vuelta.momentos,['playa','comida','sombra','verbena'].map(s=>[s,s]))
 const cruce=await ev(hz=>{
  const t=test,b=c[6],p=t.player.root.position
  t.partida.amistad.push(6);b.encounter=false;b.cooldown=b.saludoHace=0
  ir(b.p.x+1.79,b.p.z,-1.6)
  const asiente=b.asiente
  const direccion=Math.atan2(b.p.x-p.x,b.p.z-p.z)
  const id=c.aviso(p,direccion)
  const oyeron=c.filter(b=>b.oir>0).length
  const cede=c[id]?.alerta
  t.pose(231,400,0);t.sim(3*hz,1/hz)
  t.pose(b.p.x+1.81,b.p.z,-1.6);t.sim(hz/2,1/hz)
  return {asiente,id,oyeron,cede,segunda:b.asiente,saludo:b.greeting}
 },hz)
 console.log('Cruce',cruce)
 assert(cruce.asiente>0&&cruce.segunda===0&&cruce.saludo<0)
 assert(cruce.oyeron===1&&cruce.cede>0)
 console.log('OK · N5, parque, campanilla, hora, gesto, timbre y guías',hz,'Hz')
},{width:touch?390:1440,height:touch?844:900,touch})
