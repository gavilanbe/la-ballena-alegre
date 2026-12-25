// El autoservicio de punta a punta, como se juega: con la tecla o el dedo de verdad, eligiendo, manteniendo
// y arrastrando, y saliendo a medias de cada sitio. Al irse no puede quedar nada puesto.
const tactil=process.argv.includes('--tactil'),ancho=tactil?390:1440,alto=tactil?844:900,path=require('node:path')
require('./banco-prueba.cjs')(async({p,start,ev,assert,key,sim})=>{
 // Lo que se guarda: lo de siempre vale, y lo raro no rompe nada.
 const {leerSelf}=await import(path.join(__dirname,'self/recuerdo.js'))
 assert.deepEqual(leerSelf({n:3,fav:2,visto:5,otra:1}),{n:3,visto:5,fav:2})
 assert.deepEqual(leerSelf({n:2,fav:99,visto:'x'}),{n:2})
 for(const raro of [undefined,null,7,'x',[],{},{n:-1},{n:1.5},{n:'3'},{n:1e9}])assert.equal(leerSelf(raro),null)
 await start()
 const foto=async n=>{await ev(()=>test.step(1,1/60));await p.screenshot({path:'qa/menu-'+ancho+'-'+n+'.jpg',quality:94})}
 const tick=async n=>{await ev(n=>{test.sim(n,1/30);test.proximity();test.step(2,1/30)},n)}
 const pulsar=async()=>{if(tactil)await p.tap('#act');else await key('e')}
 // El dedo, o el ratón: aprieta, arrastra y suelta en puntos de la pantalla.
 const cdp=tactil?await p.context().newCDPSession(p):null,dedo=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1}]})
 const baja=async(x,y)=>{if(tactil)await dedo('touchStart',x,y);else{await p.mouse.move(x,y);await p.mouse.down()}}
 const mueve=(x,y)=>tactil?dedo('touchMove',x,y):p.mouse.move(x,y),sube=()=>tactil?dedo('touchEnd'):p.mouse.up()
 await ev(()=>{
  const t=test,h=t.player,ang=-.041,c=Math.cos(ang),n=Math.sin(ang);t.audio.activar(false)
  const K=t.vivo.K||t.vivo.M.K,raiz=t.scene.getObjectByName('Self-service · en juego'),v=h.root.position.clone(),G=/^(Comensal|Cliente|Puri|Manel|Montse|Bandeja de )/
  window.S=()=>t.servicio.partida;window.K=K
  window.enSala=(x,z)=>[280.4+x*c-z*n,375.6+x*n+z*c]
  window.px=(x,y,z)=>{const s=S().mando.px(x,y,z);if(!(s&&isFinite(s.x+s.y)))throw Error('Fuera de la vista: '+[x,y,z,S().z,S().fase]);return [(s.x+1)/2*innerWidth,(1-s.y)/2*innerHeight]}
  // Todo lo que se ve del juego, menos la gente, que va y viene.
  const ver=()=>{const L=new Set();raiz.traverse(m=>{if(!m.name||G.test(m.name)||m.isInstancedMesh&&!m.count)return;for(let o=m;o!==raiz;o=o.parent)if(!o.visible||G.test(o.name))return;L.add(m.name)});return L}
  window.coge=()=>{t.resetActions();const [x,z]=enSala(-.2,-5.2);t.resetPose(x,z,-1.53);t.sim(4,1/30);t.act(t.events.find(e=>e.type==='self'));for(let i=0;i<200&&!S();i++)t.sim(1,1/30);if(!S())throw Error('No coge la bandeja')}
  t.resetActions();{const [x,z]=enSala(-.2,-5.2);t.resetPose(x,z,-1.53);t.sim(20,1/30)}
  // El gorrión se hace la primera vez que baja a por migas, y se queda escondido para la siguiente: uno, y nunca dos.
  const cuantos=()=>raiz.children.filter(m=>m.name!=='Gorrión').length,base=ver(),hijos=cuantos()
  // Lo que no debería quedar después de salir. Las gotas del suelo se secan solas: se miran aparte.
  window.restos=(aqui=true,n=10)=>{t.sim(n,1/30);const R=[],V=ver();if(t.accion())R.push('acción '+t.accion().type);if(S())R.push('partida');for(const k of ['enSelf','enJuego'])if(document.body.classList.contains(k))R.push('clase '+k)
   if([...document.querySelectorAll('.jugando')].some(e=>!e.hidden))R.push('capa');h.limbs.forEach((l,i)=>{if(l.palma.geometry!==l.punos.libre)R.push('mano '+i);if(l.fore.position.y!==-.192||l.wrist.position.y!==-.145)R.push('brazo estirado '+i)});for(const n of V)if(!base.has(n)&&n!=='Manchas')R.push('sobra '+n);if(aqui)for(const n of base)if(!V.has(n))R.push('falta '+n)
   if(cuantos()>hijos)R.push('mallas de más: '+(cuantos()-hijos));if(raiz.children.filter(m=>m.name==='Gorrión').length>1)R.push('una bandada de gorriones');h.root.traverse(m=>{if(/^(Bigote|Pipas|Migas|En la punta)/.test(m.name))R.push(m.name+' en el cuerpo')})
   const q=h.root.position;if(t.resolve({x:q.x,z:q.z},q.y,.18))R.push('dentro de algo '+q.toArray().map(x=>x.toFixed(2)));if(!h.root.visible||h.head.scale.x<.9)R.push('sin cuerpo');if(t.camera.position.distanceTo(q)>14)R.push('cámara lejos');return R}
  // Mientras se juega, cuadro a cuadro: las fases van en orden, la bandeja no pega saltos y la lente no sale de la sala.
  const orden=['pila','mantel','cubiertos','rail','caja','andar','comer','recoger'],era=v.clone();let B0=null
  window.diario={fases:[],salto:0,fuera:[],t:0}
  window.vigila=()=>{const q=S(),D=diario;if(!q){B0=null;return}D.t++;if(D.fases.at(-1)?.[0]!==q.fase){if(orden.indexOf(q.fase)!==D.fases.length%8)D.fuera.push('fase '+q.fase);D.fases.push([q.fase,0])}D.fases.at(-1)[1]++
   const g=q.B.grupo;if(g.visible){if(B0){const d=g.position.distanceTo(era);if(d>D.salto)D.salto=d,D.donde=q.fase}B0=1;era.copy(g.position)}else B0=null
   const o=q.mando.local(t.camera.position,v);if(Math.abs(o.x)>4.9||o.z<-7.6||o.z>20.1||o.y<.75||o.y>2.9)D.fuera.push(q.fase+' cámara '+o.toArray().map(x=>x.toFixed(2)))}
  window.corre=n=>{for(let i=0;i<n;i++){if(i<n-1)t.sim(1,1/30);else t.step(1,1/30);vigila()}return S()?.fase||null}
  // Dónde tocar con el dedo: comiendo, encima de lo que quede; en lo demás, por el medio.
  window.donde=()=>{const q=S();if(!q)return null;const c=q.fase==='comer'&&q.cosas.find(c=>c.plato?.queda>0);if(c)return px(...c.p());return [innerWidth*.5,innerHeight*.60]}
 })
 const uno=async()=>{if(!tactil){await key('e');return}const d=await ev(()=>donde());if(d)await p.touchscreen.tap(...d)}

 // ── De la calle a la bandeja ──
 await ev(()=>test.start(33));await tick(8);await foto('entrada')
 await pulsar();await tick(100);await foto('dentro')
 assert.equal(await ev(()=>test.proxima()?.type),'self')
 await ev(()=>{K.partida.self={n:0}});await pulsar();for(let i=0;i<20&&!await ev(()=>!!S());i++)await tick(8)
 assert.equal(await ev(()=>test.accion()?.type),'self');assert(await ev(()=>document.body.classList.contains('enSelf')&&!document.querySelector('.jugando.enSelf').hidden))

 // ── La comida entera sin soltar la misma tecla (o el mismo dedo) ──
 const vistas={},platos={}
 for(let i=0;i<270;i++){
  await uno();const f=await ev(()=>corre(13));if(!f)break
  if(!vistas[f]){vistas[f]=1;await ev(()=>corre(8));await foto(f)}
  if(f==='andar'&&!platos.lista)Object.assign(platos,await ev(()=>{const q=S(),L=q.B.platos;return {lista:L.map(p=>p.id),k:Object.fromEntries(L.map(p=>[p.id,p.k])),suma:q.suma,precios:L.reduce((s,p)=>s+p.precio,0)}}))
  if(f==='comer')platos.queda=await ev(()=>S().B.platos.reduce((s,p)=>s+p.queda,0))
 }
 const D=await ev(()=>diario);console.log('Una tecla',ancho,(D.t/30).toFixed(1)+' s',D.fases.map(([f,n])=>f+' '+(n/30).toFixed(1)).join(' · '),JSON.stringify(platos),'salto',D.salto.toFixed(3),D.donde)
 assert.deepEqual(D.fases.map(f=>f[0]),['pila','mantel','cubiertos','rail','caja','andar','comer','recoger']);assert.deepEqual(D.fuera,[])
 assert(D.t/30<120&&D.t/30>50,'Menos de dos minutos, y tampoco una carrera');assert(D.salto<.30,'La bandeja va siempre en las manos')
 // Con el dedo se señala: lo que pille debajo. Con la tecla, uno de cada.
 assert(tactil?platos.lista.length>=3:platos.lista.length===5&&platos.lista.includes(10)&&platos.lista.includes(11)&&platos.lista.some(i=>[0,1,6].includes(i))&&platos.lista.some(i=>[2,3,7,8].includes(i))&&platos.lista.some(i=>[4,5,9].includes(i)))
 assert(Math.abs(platos.suma-platos.precios)<.001,'Montse cobra lo que hay');assert(platos.queda<=2,'Se lo come')
 assert.deepEqual(await ev(()=>[restos(),K.partida.self.n]),[[],1]);await tick(30);await foto('despues')
 // Y se sigue andando como siempre.
 assert(await ev(()=>{const a=test.get().p.slice();test.setKeys({KeyS:true});test.sim(45,1/30);test.setKeys({});const b=test.get().p;return Math.hypot(a[0]-b[0],a[2]-b[2])>.5}),'Al soltar la bandeja se puede andar')

 // ── Elegir con la mano: arrastrar la bandeja, señalar un plato y mantener para que echen más ──
 await ev(()=>{coge();S().sabor=null;for(let i=0;S().fase!=='rail'&&i<900;i++){if(i%13===0)S().pulsado={cosa:null,t:S().t};corre(1)}corre(30)})
 const arrastra=async meta=>{for(let j=0;j<(tactil?32:12);j++){const z=await ev(()=>S().z);if(Math.abs(z-meta)<.10)break
  const [a,m]=await ev(()=>[px(-.95,.90,S().z),S().mando.ancho(.78)/innerWidth]),d=Math.max(-ancho*.40,Math.min(ancho*.40,(z-meta)/m));await baja(a[0],a[1]);await ev(()=>corre(2));for(let k=1;k<=8;k++){await mueve(a[0]+d*k/8,a[1]);await ev(()=>corre(3))}await ev(()=>corre(12));await sube();await ev(()=>corre(14))}return ev(()=>S().z)}
 const señala=async(id,s=0)=>{const a=await ev(id=>px(...S().cosas.find(c=>c.id===id).p()),id);await baja(...a);if(s)await ev(n=>corre(n),Math.round(s*30));else await ev(()=>corre(2));await sube();await ev(()=>corre(12));for(let i=0;i<120&&await ev(()=>!!S().va||!S().cosas.length);i++)await ev(()=>corre(6))}
 const z0=await ev(()=>S().z),z1=await arrastra(-3.34);assert(z1-z0>.3&&Math.abs(z1+3.34)<.45,'Arrastrar empuja la bandeja '+z0+' → '+z1);await foto('arrastra')
 await señala(1);assert.deepEqual(await ev(()=>S().B.platos.map(p=>p.id)),[1],'Se toca el gazpacho y es gazpacho')
 await arrastra(-1.62);await señala(2,4.6);const monte=await ev(()=>[S().B.platos.map(p=>p.id),S().B.de('segundo')?.k,!!S().trastos.bandera.visible]);await foto('monte')
 console.log('Elegido a dedo',JSON.stringify(monte));assert.deepEqual(monte[0],[1,2]);assert(monte[1]>1.4,'Mantener es más: '+monte[1])
 // Pasar de largo no sirve nada, y el vaso, si no se suelta, rebosa y moja el mantel.
 await arrastra(4.06);assert.equal(await ev(()=>S().B.platos.length),2,'Se puede pasar de largo')
 {const g=await ev(()=>{const [x,y,z]=S().S.grifos[1];return px(x+.02,y+.10,z)});await baja(...g);await ev(()=>corre(210));await foto('rebosa');await sube();for(let i=0;i<120&&await ev(()=>!!S().va||!S().cosas.length);i++)await ev(()=>corre(6))}
 assert.deepEqual(await ev(()=>[S().B.de('vaso')?.id,!!S().mojado,S().B.de('vaso').l.nivel>.9]),[11,true,true])
 // Se sale por el botón de verdad, y las gotas del suelo se secan solas.
 if(tactil)await p.tap('.jugando.enSelf .volverAca');else await p.click('.jugando.enSelf .volverAca')
 assert.deepEqual(await ev(()=>restos()),[]);assert(await ev(()=>{test.sim(800,.1);return !test.scene.getObjectByName('Manchas').visible}),'El suelo se seca')

 // Dos veces lo mismo: Puri saca otro a la primera fila. El tercero ya no cabe, y la bandeja sigue sola.
 await ev(()=>{window.salta=(f,z,o)=>{coge();test.servicio.taller.desde(f,z,o);corre(2)}})
 for(const [id,z] of [[0,-4.12],[5,1.54]]){await ev(z=>{salta('rail',z);corre(20)},z);await señala(id);await señala(id);if(id===5)await foto('flanes');assert.deepEqual(await ev(()=>S().B.platos.map(p=>[p.id,p.hueco])),[[id,id?'postre':'primero'],[id,'mas']]);await señala(id)
  const [n,va]=await ev(z=>{corre(70);return [S().B.platos.length,S().z-z]},z);assert(n===2&&va>.15,'No cabe otro, y se sigue: '+n+' '+va);assert(await ev(id=>!!S().vitrina[id],id),'Repuesto');await ev(()=>test.resetActions());assert.deepEqual(await ev(()=>restos()),[])}

 // ── El estropicio: correr dando bandazos ── Se cae algo, lo celebra la sala y la casa invita.
 await ev(()=>{coge();test.servicio.taller.desde('andar',4.92,{primero:1,segundo:2,vaso:11});corre(50)})
 if(tactil){await baja(195,150);await ev(()=>corre(8))}else{await p.keyboard.down('ShiftLeft');await p.keyboard.down('KeyW')}
 let cae=null;for(let i=0;i<26&&!cae;i++){if(tactil)await mueve(i%2?40:350,150);else{await p.keyboard.up(i%2?'KeyA':'KeyD');await p.keyboard.down(i%2?'KeyD':'KeyA')}cae=await ev(()=>{for(let i=0;i<9;i++){corre(1);if(S().B.platos.length<3)return S().paso.sustos}return null})}
 if(tactil)await sube();else for(const k of ['ShiftLeft','KeyW','KeyA','KeyD'])await p.keyboard.up(k)
 assert(cae,'Corriendo a bandazos algo se cae');const fiesta=await ev(()=>{const q=S(),L=new Set();let sin=0;for(let i=0;i<110;i++){corre(1);for(const p of q.G.sentados)if(p.fiesta!=null)L.add(p.nombre);if(q.mando.cuerpo.sinCabeza)sin++}return [L.size,q.G.sentados.length]});await foto('estropicio')
 console.log('Estropicio',cae,fiesta);assert(fiesta[0]===fiesta[1]&&fiesta[1]>=5,'¡Eeeeeh!, y lo aplaude toda la sala')
 assert.equal(await ev(()=>{const q=S();for(let i=0;i<240&&!q.debe;i++)corre(1);return q.debe?.id}),11)
 // En la mesa, Montse trae otro.
 assert.deepEqual(await ev(()=>{const q=S();for(let i=0;q.fase!=='comer'&&i<900;i++){if(i%13===0)q.pulsado={cosa:null,t:q.t};corre(1)}for(let i=0;i<260&&!q.B.de('vaso');i++)corre(1);return [q.fase,q.B.de('vaso')?.id,q.debe]}),['comer',11,null]);await foto('invita')
 await key('Escape');assert.deepEqual(await ev(()=>restos()),[])

 // ── Irse a medias de cada sitio ── Con la tecla de salir, por otra puerta o cambiando de partida: siempre queda igual.
 const TODO='{primero:1,segundo:2,postre:5,pan:10,vaso:11}',casos=[['pila','coge()','q.B.grupo.visible'],['mantel','coge()','q.B.papel.visible&&q.B.papel.position.y>.05'],['cubiertos','coge()','q.B.cub.visible&&!q.B.piezas.tenedor.visible'],
  ...[[0,-4.12],[1,-3.34],[6,-2.58],[2,-1.62],[3,-.78],[7,.02],[8,.78],[5,1.54],[4,2.22],[9,2.86],[10,3.46],[11,4.06]].map(([id,z])=>['plato '+id,`salta('rail',${z});S().sugiere[{0:0,1:0,6:0,2:1,3:1,7:1,8:1,5:2,4:2,9:2,10:3,11:4}[${id}]]=${id}`,`q.va?.id===${id}&&(q.tm=(q.tm||0)+1)>${id===11?70:id===8||id===4||id===0?14:36}`]),
  ['pagar',`salta('caja',4.6,${TODO})`,'q.trastos.billete.visible'],['cambio',`salta('caja',4.6,${TODO})`,'q.trastos.moneda.visible'],['caramelo',`salta('caja',4.6,${TODO})`,'q.trastos.caramelo.visible'],
  ['andar',`salta('andar',4.92,${TODO})`,'q.andando&&q.paso.v>.8'],['volando',`salta('andar',4.92,${TODO});corre(60);S().paso.sustos=1;S().paso.peligro=2;corre(3)`,'q.B.platos.length<5&&(q.tm=(q.tm||0)+1)>12'],['aplauso',`salta('andar',4.92,${TODO});corre(60);S().paso.sustos=1;S().paso.peligro=2;corre(3)`,'q.B.platos.length<5&&(q.tm=(q.tm||0)+1)>70'],
  ['sentarse',`salta('comer',0,${TODO})`,'q.sentada'],['tenedor',`salta('comer',0,{segundo:2})`,'q.B.platos[0].bocados>1'],['pollo',`salta('comer',1,{segundo:8})`,'q.B.platos[0].bocados>0'],['pan',`salta('comer',2,{pan:10})`,'q.B.platos[0].bocados>0'],['beber',`salta('comer',3,{vaso:11})`,'q.B.platos[0].bocados>0'],
  ['bigote',`salta('comer',0,{primero:1})`,'q.mesa.bigote.visible'],['pipa',`salta('comer',0,{postre:4})`,'q.mesa.pipas.count>0'],['levantarse',`salta('recoger',0,${TODO})`,'q.andando'],['carro',`salta('recoger',0,${TODO})`,'q.hecho']]
 const mal=[];for(const [i,[n,pon,llega]] of casos.entries()){
  const r=await ev(([pon,llega])=>{(0,eval)(pon);const si=(0,eval)('(q=>'+llega+')');let i=0;for(;i<1500;i++){if(!S())return 'acaba antes';if(si(S()))break;if(i%13===0)S().pulsado={cosa:null,t:S().t};corre(1)}return i<1500?null:'no llega'},[pon,llega])
  if(r){mal.push([n,r]);continue}
  if(i%4===1)await ev(()=>test.start(7));else if(i%4===3)await ev(()=>test.resetActions());else await key('Escape')
  const R=await ev(a=>restos(a),i%4!==1);if(R.length)mal.push([n,...R])
 }
 console.log('Salidas a medias',casos.length,JSON.stringify(mal));assert.deepEqual(mal,[])

 // ── Solo se ofrece dentro ──
 const ver=await ev(()=>{
  const s=test, fallos=[],ubicar=(x,z)=>{s.resetPose(x,z,0);s.sim(2);s.proximity()}
  for(const [x,z] of [[288.83,375.18],[245.05,387.09],[245.05,390.06],[268.4,390],[292.44,375.44]]){
   ubicar(x,z);if(s.opciones().some(q=>q.type==='self'))fallos.push(['fuera',x,z])
  }
  for(const [x,z] of [[282.8,372.8],[282.9,376],[283,379.01],[281.3,380.4]]){
   ubicar(x,z)
   const e=s.opciones().find(q=>q.type==='self')
   if(!e){fallos.push(['dentro',x,z]);continue}
   s.act(e);s.sim(158,1/20)
   if(S()?.fase!=='pila')fallos.push(['bandeja',x,z])
   s.resetActions();const R=restos();if(R.length)fallos.push(['cancelación',x,z,...R])
  }
  return fallos
 })
 assert.deepEqual(ver,[])
 // ── Y el bar de al lado sigue siendo otra cosa ──
 await ev(()=>test.start(36));await tick(8);await pulsar();await tick(77)
 await foto('bar')
 assert(await ev(()=>test.opciones().some(q=>q.type==='bar')&&!test.opciones().some(q=>q.type==='self')))
 await pulsar();await tick(79)
 assert.equal(await p.locator('[data-merienda]').count(),3)
 if(tactil)await p.tap('[data-merienda="1"]');else await key('2')
 await tick(64)
 assert.equal(await ev(()=>test.accion()?.type),'merienda')
 assert.equal(await ev(()=>test.motion.action),'drink')
 assert(!await ev(()=>document.body.classList.contains('enSelf')))
 console.log('OK · puerta de calle, una sola tecla, elegir a dedo, estropicio, '+casos.length+' salidas, bar independiente',ancho)
},{width:ancho,height:alto,touch:tactil})
