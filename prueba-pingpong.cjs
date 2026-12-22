const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/pingpong-movil':'qa/pingpong'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>{test.stop();test.audio.activar(false)})
 const foto=async n=>{await p.waitForTimeout(320);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92})}
 await ev(()=>{
  window.E=()=>test.pong.estado
  // Juega sola con un error dado, en segundos, sobre el momento justo.
  window.juega=(n,err=0,para)=>{for(let i=0;i<n;i++){const s=E();if(s.fase==='fin'||para&&para(s))break
   if(s.fase==='saque'&&s.t>.5||s.fase==='lanzada'&&s.b.vy<0&&s.b.y<1.22||s.fase==='juego'&&s.tc&&s.b.lado<0&&s.tiempo>=s.tc+err-.01)test.pong.pulsar()
   test.sim(1,1/60)}test.step(1,.0001);return E()}
 })
 const mesas=await ev(()=>test.events.filter(e=>e.type==='ping').length);assert.equal(mesas,4)
 // Desde las cuatro mesas se llega andando al sitio y empieza el partido.
 for(let i=0;i<mesas;i++){
  const r=await ev(i=>{const e=test.events.filter(e=>e.type==='ping')[i];test.resetActions();test.resetPose(e.x-2,e.z+.4,0);test.step(4);test.act(e)
   let n=0;while(n++<1200&&test.accion()?.type!=='pong')test.sim(1,1/60);return [test.accion()?.type,n]},i)
  console.log('Mesa',i,r);assert.equal(r[0],'pong')
 }
 await sim(20);await foto('saque')
 await ev(()=>juega(900,0,s=>s.fase==='juego'&&s.rally>2&&s.b.lado<0));await foto('peloteo')
 // Con buen pulso se gana; sin tocar la pelota, no.
 let fin=await ev(()=>{const s=juega(20000);return {fase:s.fase,puntos:s.puntos,gana:s.gana,nivel:s.nivel,b:s.b}})
 console.log('Con pulso',fin.puntos);assert.equal(fin.fase,'fin');assert.equal(fin.gana,1)
 assert(Object.values(fin.b).filter(v=>typeof v==='number').every(Number.isFinite))
 assert(await ev(()=>test.prefs.pong.ganados===1&&test.prefs.toques>1));await foto('fin')
 if(movil)await p.tap('#golpePong');else await key('Space')
 assert.deepEqual(await ev(()=>[E().fase,E().puntos.join()]),['saque','0,0'])
 fin=await ev(()=>{const s=juega(20000,.5);return {gana:s.gana,puntos:s.puntos}})
 console.log('Sin pulso',fin.puntos);assert.equal(fin.gana,2)
 // Apuntar mueve la diana; salir devuelve el paseo.
 if(!movil){await ev(()=>test.pong.pulsar());await p.keyboard.down('KeyD');await sim(20);assert(await ev(()=>E().aim)>.5);await p.keyboard.up('KeyD')}
 if(movil)await p.tap('#dejarPong');else await key('Escape')
 await sim(4)
 assert.deepEqual(await ev(()=>[test.accion()??null,document.querySelector('#pong').hidden,document.body.classList.contains('enPistas')]),[null,true,false])
 console.log('OK · cuatro mesas, saque, peloteo, victoria, derrota, revancha y salida',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
