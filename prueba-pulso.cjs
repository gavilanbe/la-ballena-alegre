// Desde el fotograma de apoyo hasta el nodo de audio. Sin depender de altavoces.
const touch=process.argv.includes('--tactil'),hz=touch?24:60
const fuente=require('esbuild').buildSync({stdin:{contents:"export {perspectiva} from './ritmo-corporal.js';export {sintetiza} from './efectos.js'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'medir',write:false}).outputFiles[0].text
require('./banco-prueba.cjs')(async({start,p,ev,key,assert})=>{
 await start()
 await p.addScriptTag({content:fuente})
 const prueba=await ev(hz=>{
  const t=test,m=t.motion,dt=1/hz,raiz=t.player.root.position
  const avanzar=n=>t.sim(Math.round(n*hz),dt)
  let eventos=[]
  const fx=t.audio.fx
  t.vivo.M.sonar=()=>{} // Los perros, las bicis y los pasos de quien pasa por la calle, aparte: aquí cuenta lo de quien juega.
  const ir=(x,z,a=Math.PI/2)=>{
   t.setKeys({});t.resetPose(x,z,a);avanzar(.58);eventos=[]
  }
  t.audio.fx=(id,s={})=>{
   const pie=t.player.limbs.find(l=>l.s===s.side)?.sole
   eventos.push({id,lado:s.side,suelo:s.surface,x:raiz.x,accion:t.accion()?.t,trago:t.accion()?.trago?.t,tiempo:t.time(),
    error:pie?pie.y-t.floorAt(pie.x,pie.z):0,variante:s.variante,voz:t.accion()?.turno?.t})
   fx(id,s)
  }
  const con=k=>eventos.filter(o=>o.id===k)
  const correr=s=>{t.setKeys({KeyW:true,ShiftLeft:true});avanzar(s);t.setKeys({});avanzar(1.05)}
  ir(213.44,378.84,-Math.PI/2);correr(12)
  const pasos=con('step'),cima=con('cima')
  const subida={n:pasos.length,pares:pasos.filter((o,i)=>i&&o.lado===pasos[i-1].lado).length,
    cimas:cima.map(a=>a.x),suelo:[...new Set(pasos.map(o=>o.suelo))],error:Math.max(...pasos.map(a=>Math.abs(a.error)))}
  ir(315,532);correr(3.43)
  const playa=[con('aliento').length,con('step')[3]?.suelo]
  ir(314,532);t.jump();avanzar(.31);t.release();avanzar(1.15)
  const salto=eventos.map(o=>o.id)
  ir(299.4,396.4)
  t.act(t.events.find(e=>e.fuente?.id==='plaza'))
  for(let i=0;i<3*hz&&!t.accion()?.trago;i++)t.sim(1,dt)
  eventos=[];avanzar(5.4)
  // Lo que diga la gente de alrededor mientras bebe no es del trago.
  const agua=eventos.filter(o=>o.trago!=null&&o.id!=='goteo'&&!o.id.startsWith('voz')).map(o=>[o.id,o.trago])
  ir(246.38,238.4,0);correr(.86);const via=con('step')[1]?.suelo
  const b=t.life.campers.find(o=>o.actor.tipo==='chanclas'&&!o.wet)
  ir(b.p.x+2,b.p.z,0);avanzar(5.2)
  const chanclas=con('chancla').length
  const ducha=t.events.find(o=>o.ducha)
  ir(ducha.x,ducha.z);t.act(ducha);avanzar(4.7);correr(1.44)
  const mojado=con('mojado').length
  const voces={}
  for(const k of ['jan','noa','plaza']){
   t.visitar(k);avanzar(.77);t.proximity();eventos=[];t.act(t.proxima());avanzar(6.13)
   const a=t.accion(),v=a.turno
   const llamadas=eventos.filter(o=>o.id.startsWith('voz'))
   voces[k]=[llamadas.map(o=>o.id),llamadas.every(o=>v.otra.notas.some(n=>o.voz>=v.inicio+n.t&&o.voz<v.inicio+n.t+n.duracion))]
   document.querySelector('#dejarCharla').click();avanzar(.14)
  }
  Object.assign(t.partida,{sonidos:[0,2,23,31,32],bici:true,amistad:[21,13,6,14,10,9,1],fila:{noa:1,jan:2,bus:2,duo:1}})
  t.start(22);t.sun(1);avanzar(.36);t.act(t.events.find(e=>e.type==='stageUp'&&t.opciones().includes(e)))
  avanzar(15);t.proximity();eventos=[];t.act(t.goals[22]);avanzar(7.23)
  const verbena={}
  for(const id of ['pandereta','palmas','cucharas'])verbena[id]=con(id).map(o=>o.accion)
  t.audio.fx=fx
  const q=(x,z)=>({x,y:.1,z}),a=q(244.2,215),bajo=q(245.4,215),fuera=q(242,215)
  const espacio=[medir.perspectiva(a,bajo,0),medir.perspectiva(a,fuera,0),medir.perspectiva(q(232,395),q(233,395),0)]
  return {subida,playa,salto,agua,via,chanclas,mojado,voces,verbena,espacio}
 },hz)
 console.log(JSON.stringify(prueba))
 const {subida,playa,salto,agua,via,chanclas,mojado,voces,verbena,espacio}=prueba
 assert(subida.n>30&&subida.error<.046&&subida.pares<=1&&subida.suelo.includes('tierra'))
 assert(subida.cimas.length===1&&Math.abs(subida.cimas[0]-157)<3)
 assert.deepEqual(playa,[1,'arena']);assert.equal(via,'asfalto')
 assert(salto.includes('land')&&salto.filter(v=>v==='mochila').length===1)
 // Pulsador, agua, tres sorbos y sacudida: cada contacto suena una vez y a tiempo.
 const compasAgua=[['pulsador',.44],['brota',.57],['junta',.96],['sorbo',2.62],['sorbo',2.97],['sorbo',3.31],['alivio',3.66],['sacudir',4],['cierre',4.3],['secar',4.6]]
 assert.deepEqual(agua.map(a=>a[0]),compasAgua.map(a=>a[0]))
 agua.forEach(([id,t],i)=>assert(t>=compasAgua[i][1]&&t-compasAgua[i][1]<1/hz+.001,id))
 assert(chanclas>1&&mojado>0)
 for(const [k,id] of [['jan','vozJan'],['noa','vozNoa'],['plaza','vozMar']]){
  assert(voces[k][0].includes(id)&&voces[k][1],k)
 }
 for(const [id,pulsos] of Object.entries({cucharas:[12,14,15],pandereta:[2,4,6,9,11,16,18,19,21],palmas:[3,7,10,17,19,21,22]})){
  assert.equal(verbena[id].length,pulsos.length,id)
  assert(verbena[id].every((t,i)=>Math.abs(t-.307*pulsos[i])<=1/hz+.001))
 }
 assert(espacio[1].corte<espacio[0].corte&&espacio[1].ambiente<.4&&espacio[2].reflejo<espacio[0].reflejo)
 const medidas=await ev(()=>{
  const ctx=test.audio.diagnostico().ctx
  return ['step','mojado','chancla','vozMar','vozNoa','vozAnahi','vozJan','palmas','pandereta','mochila','carrete','pulsador','brota','junta','sorbo','alivio','sacudir','cierre','secar','goteo','aliento','cima'].map(k=>{
   const a=medir.sintetiza(ctx,k,0,'placa',k==='mojado'||k==='chancla'),d=a.getChannelData(0)
   let pico=0,suma=0
   for(const v of d){pico=Math.max(pico,Math.abs(v));suma+=v*v}
   return [k,+pico.toFixed(3),+suma.toFixed(2),d.findIndex(x=>Math.abs(x)>.04)/a.sampleRate]
  })
 })
 console.log(medidas)
 assert(medidas.every(([,p,s])=>p>.5&&p<1.001&&s>1))
 assert(new Set(medidas.map(([k,p,s])=>s)).size===medidas.length)
 assert(medidas.slice(0,3).every(m=>m[3]<.013))
 await ev(()=>test.resetActions());await key('n')
 if(touch)await p.tap('button[data-tab="mezcla"]')
 const f=p.locator('[data-canal="voces"]')
 // Un nodo sin fuentes puede quedar en reposo. Medir con una voz activa
 // en ambos extremos del control, incluido el silencio.
 await f.press('Home')
 await ev(()=>test.audio.escuchar('vozNoa'))
 await p.waitForFunction(()=>test.audio.diagnostico().voces.gain.value<.002)
 const estado=await ev(()=>[test.prefs.mezcla.voces,test.audio.diagnostico().voces.gain.value,test.audio.estado().efectos])
 assert.equal(estado[0],0);assert(estado[1]<.002&&estado[2]>.5)
 await f.press('End')
 await ev(()=>test.audio.escuchar('vozAnahi'))
 await p.waitForFunction(()=>test.audio.diagnostico().voces.gain.value>.96)
 console.log('Mezcla',await ev(()=>[test.prefs.mezcla,test.audio.estado(),test.audio.diagnostico().ctx.state,test.audio.diagnostico().voces.gain.value]))
 assert((await ev(()=>test.audio.diagnostico().voces.gain.value))>.96)
 console.log('OK · apoyos, esfuerzo, accesorios, vocales, pared, verbena y volumen',hz+' Hz')
},{touch,width:touch?390:1440,height:touch?844:900})
