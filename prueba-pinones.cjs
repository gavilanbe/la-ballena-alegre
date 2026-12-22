// Piñas, piedras y piñones: coger, sacudir, partir, comer, irse a medias y guardar.
const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/pinones-movil':'qa/pinones'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,start,assert})=>{
 await start();await ev(()=>{test.stop();test.sun(.15);test.audio.activar(false)})
 const foto=async n=>{await p.waitForTimeout(150);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92})}
 const usar=()=>movil?p.tap('#act'):p.keyboard.press('KeyE')
 // Hay piñas repartidas, ninguna metida en un obstáculo y con una piedra a mano.
 const reparto=await ev(()=>{const N=test.pinones,d=N.pinas.map(q=>Math.min(...N.piedras.map(s=>Math.hypot(s.x-q.x,s.z-q.z)))).sort((a,b)=>a-b)
  return {pinas:N.pinas.length,piedras:N.piedras.length,media:d[d.length>>1],peor:d.at(-1),dentro:N.pinas.filter(q=>test.resolve({x:q.x,z:q.z},0,.05)).length}})
 console.log('Reparto',JSON.stringify(reparto));assert(reparto.pinas>60&&reparto.pinas<260&&reparto.dentro===0&&reparto.media<20&&reparto.peor<60)
 const junto=q=>ev(([x,z])=>{
  for(let i=0;i<12;i++){const a=i*.524,X=x+Math.sin(a)*1,Z=z+Math.cos(a)*1;if(test.resolve({x:X,z:Z},0,.3))continue;test.resetPose(X,Z,a+Math.PI,.24);test.sim(12,1/30);test.step(1,1/30);test.proximity();return true}
 },q)
 // Una piña despejada, sin otra acción que se le adelante.
 const pina=async()=>{for(const q of await ev(()=>test.pinones.pinas.filter(q=>!q.vacia&&!q.v).slice(0,40).map(q=>[q.x,q.z])))if(await junto(q)&&await ev(()=>test.proxima()?.type==='pina'))return q}
 assert(await pina());await foto('pina')
 const antes=await ev(()=>test.pinones.pinas.filter(q=>!q.vacia).length)
 await usar()
 const coge=await ev(()=>{let i=0;while(!test.accion()?.faena&&i++<240)test.sim(1,1/60);const f=test.accion().faena;while(f.t<1.8)test.sim(1,1/60);test.step(1,1/60);return [f.tipo,f.tiene,test.pinones.piezas]})
 await foto('sacude');assert(coge[0]==='pina'&&coge[1]&&coge[2]>0)
 const saca=await ev(()=>{test.sim(110,1/60);test.step(1,1/60);return {tipo:test.accion()?.type??null,b:test.partida.pinones.slice(),enteras:test.pinones.pinas.filter(q=>!q.vacia).length,toast:document.querySelector('#toast').textContent}})
 console.log('Piña',JSON.stringify(saca));await foto('lleva')
 assert(saca.tipo===null&&saca.b[0]>=5&&saca.b[0]<=10&&saca.enteras===antes-1)
 // Soltarla a medio coger no regala piñones y la deja en el suelo.
 assert(await pina());await usar()
 const deja=await ev(()=>{let i=0;while(!test.accion()?.faena&&i++<240)test.sim(1,1/60);const q=test.accion().faena.que;while(test.accion().faena.t<.8)test.sim(1,1/60);test.setKeys({KeyS:true});test.sim(6,1/60);test.setKeys({});test.sim(150,1/60);return [test.accion()?.type??null,test.partida.pinones[0],q.mano,!!q.vacia,!!q.v]})
 assert.deepEqual(deja,[null,saca.b[0],false,false,false])
 // Partir: flojo no abre, a su altura abre, demasiado alto lo chafa.
 const piedra=async()=>{for(const q of await ev(()=>test.pinones.piedras.map(q=>[q.x,q.z])))if(await junto(q)&&await ev(()=>test.proxima()?.type==='partir'))return q}
 assert(await piedra());await foto('piedra');await usar()
 const espera=(a,b)=>ev(([a,b])=>{let i=0,f;while(i++<1500){f=test.accion()?.faena;if(f?.fase==='espera'&&f.fuerza>=a&&f.fuerza<=b)break;test.sim(1,1/120)}test.step(1,1/500);return f?.fase},[a,b])
 const cuenta=()=>ev(()=>{const f=test.accion().faena;for(let i=0;i<30;i++)test.sim(1,1/60);return [f.hechos,f.quedan,f.flojos,test.partida.pinones[0]]})
 const n=saca.b[0],tanda=Math.min(8,n)
 assert.equal(await espera(.1,.25),'espera');assert(!await ev(()=>document.querySelector('#fuerza').hidden));await usar();assert.deepEqual(await cuenta(),[0,tanda,1,n])
 await espera(.6,.75);await foto('alza');await usar();assert.deepEqual(await cuenta(),[1,tanda-1,0,n-1]);await foto('parte')
 await espera(.94,1);await usar();assert.deepEqual(await cuenta(),[1,tanda-2,0,n-2])
 const hecho=await ev(()=>{let i=0,f=test.accion().faena;while(f.fase!=='come'&&i++<9000){if(f.fase==='espera'&&f.fuerza>.55&&f.fuerza<.8)test.act();test.sim(1,1/60)}while(f.f<.5)test.sim(1,1/60);test.step(1,1/60);return f.hechos})
 await foto('come')
 const fin=await ev(()=>{test.sim(170,1/60);test.step(1,1/60);return [test.accion()?.type??null,test.partida.pinones,test.pinones.piedras.some(q=>q.usa),document.querySelector('#fuerza').hidden]})
 console.log('Piñones',hecho,JSON.stringify(fin));assert.deepEqual(fin,[null,[n-tanda,tanda-1],false,true]);assert.equal(hecho,tanda-1)
 // En ninguna piedra se mete la cámara dentro de un seto.
 const tapadas=await ev(()=>{let mal=0,vistas=0;const N=test.pinones;test.partida.pinones[0]=9
  for(const q of N.piedras){
   let puesta=false;for(let i=0;i<12&&!puesta;i++){const a=i*.524,X=q.x+Math.sin(a),Z=q.z+Math.cos(a);if(test.resolve({x:X,z:Z},0,.3))continue;test.resetPose(X,Z,a+Math.PI,.24);test.sim(2,1/30);puesta=true}
   test.proximity();const e=N.partir;if(!puesta||e.cual!==q)continue
   test.act(e);let i=0;while(!test.accion()?.faena&&i++<200)test.sim(1,1/60)
   const r=test.accion()?.rumbo,z=test.accion()?.zoom;if(r==null)continue
   vistas++;const g=test.get().p;let libre=true;for(let d=.45;d<=z;d+=.2)if(test.resolve({x:g[0]-Math.sin(r)*d,z:g[2]-Math.cos(r)*d},0,.12))libre=false
   if(!libre)mal++;test.setKeys({KeyS:true});test.sim(6,1/60);test.setKeys({});test.sim(4,1/60)
  }return [vistas,mal]})
 console.log('Cámara',JSON.stringify(tapadas));assert(tapadas[0]>80&&tapadas[1]<=3)
 assert(await piedra())
 // Sin piñones la piedra no ofrece nada. Irse a medias devuelve el canto.
 await ev(()=>{test.partida.pinones[0]=0;test.proximity()});assert(!await ev(()=>test.opciones().some(e=>e.type==='partir')))
 await ev(()=>{test.partida.pinones[0]=12;test.proximity()});await usar();await espera(.3,.9)
 assert.deepEqual(await ev(()=>{test.setKeys({KeyS:true});test.sim(8,1/60);test.setKeys({});test.sim(30,1/60);test.step(1,1/60);return [test.accion()?.type??null,test.pinones.piedras.some(q=>q.usa),test.partida.pinones[0],document.querySelector('#fuerza').hidden]}),[null,false,12,true])
 // De vez en cuando cae otra y se queda en el suelo, lista para cogerse.
 const cae=await ev(()=>{const g=test.get(),q=test.pinones.desprender({x:g.p[0],z:g.p[2],y:g.p[1]},g.bearing)||test.pinones.desprender({x:g.p[0],z:g.p[2],y:g.p[1]},g.bearing+2.4);if(!q)return null;const y=q.y;test.sim(420,1/60);return [y-q.y>3,!!q.v,q.y<.6]})
 console.log('Cae',JSON.stringify(cae));if(cae)assert.deepEqual(cae,[true,false,true])
 // La bolsa se guarda.
 const b=await ev(()=>{test.save?.();return test.partida.pinones.slice()})
 assert(await junto(await piedra()));await usar();await espera(.55,.8);await usar();await cuenta()
 await p.reload();await (movil?p.tap('#start'):p.click('#start'));await ev(()=>{test.stop();test.sim(3,1/30)})
 assert.equal(await ev(()=>test.partida.pinones[0]),b[0]-1)
},movil?{width:390,height:844,touch:true,dpr:2}:{}).catch(e=>{console.error(e);process.exitCode=1})
