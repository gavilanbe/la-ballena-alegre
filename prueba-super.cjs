// El súper por dentro: se juega cada puesto con teclas, ratón y dedo de verdad, se sale a medias y se mira que no quede nada.
// Uso: node prueba-super.cjs [--tactil]
const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/super-puestos-movil':'qa/super-puestos'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,key,assert})=>{
 const W=movil?390:1440,H=movil?844:900,cdp=movil?await p.context().newCDPSession(p):null
 const entra=async()=>{
  await p.reload({timeout:150000})
  await ev(()=>{test.stop();test.audio.activar(false)
   const M=test.mercado.mostrador,S=M.S,c=Math.cos(.04),s=Math.sin(.04),V=test.camera.position.constructor
   window.Z={M,S,q:S.puestos,mundo:([x,z])=>[216+x*c-z*s,207.3+z*c+x*s],pasos:(n,d=1/30)=>{for(let i=0;i<n;i++)test.step(1,d)},
    hasta:(f,n=300,d=1/30)=>{let i=0;while(!f()&&i<n){test.step(1,d);i++}return i<n},
    // De la tienda a la pantalla, y del mundo a la pantalla.
    px:v=>{const o=S.tienda.localToWorld(new V(...v)).project(test.camera);return [(o.x+1)/2*innerWidth,(1-o.y)/2*innerHeight]}}})}
 const paso=(n,d=1/30)=>ev(([n,d])=>Z.pasos(n,d),[n,d]),hasta=async(que,f,n=300,d=1/30)=>assert(await ev(([f,n,d])=>Z.hasta(new Function('S','q','return '+f).bind(null,Z.S,Z.q),n,d),[f,n,d]),que)
 const lee=f=>ev(f=>new Function('S','q','return '+f)(Z.S,Z.q),f),foto=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:88})
 // Dedo o ratón, a elegir por la pantalla.
 const dedo=async(tipo,x,y)=>movil?cdp.send('Input.dispatchTouchEvent',{type:tipo==='baja'?'touchStart':tipo==='mueve'?'touchMove':'touchEnd',touchPoints:tipo==='sube'?[]:[{x,y,id:1}]}):tipo==='baja'?(await p.mouse.move(x,y),p.mouse.down()):tipo==='mueve'?p.mouse.move(x,y):p.mouse.up()
 const arrastra=async(a,b,n=8,cada=1)=>{await dedo('baja',...a);await paso(1);for(let i=1;i<=n;i++){await dedo('mueve',a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);await paso(cada,1/60)}await dedo('sube',...b);await paso(1)}
 const toca=async(x,y)=>{await dedo('baja',x,y);await dedo('sube',x,y)},pulsa=async s=>movil?p.tap(s):p.click(s)
 // Hacer lo del sitio: con tecla en el teclado, con el botón grande en el móvil.
 const haz=()=>movil?p.tap('#sigueTienda'):key('Space')
 const sal=async()=>movil?p.tap('#dejarEstante'):key('Escape')
 const abre=async k=>{
  const cerca=await ev(k=>{const d=test.mercado.destino(k),[x,z]=Z.mundo(d);test.pose(x,z,d[2]-.04);Z.pasos(5);return [test.proxima()?.type,test.proxima()?.seccion]},k);assert.deepEqual(cerca,['super',k],'Se llega a '+k)
  movil?await p.tap('#act'):await key('e')
  await hasta('Se abre '+k,'S.e&&S.desde>.75',260)}
 let hijos=[]
 // Lo que tiene que quedar al irse: nada en las manos, nada en el aire, nada en la pantalla.
 const limpio=async(n,cesta)=>{
  await paso(3)
  const r=await ev(()=>{const {S}=Z,m=S.genero;return {accion:test.accion()?.type||'',abierto:Z.M.abierto,manos:S.manos.grupo.visible,cesta:S.bolsa.visible,clase:document.body.classList.contains('enPistas'),yo:test.player.root.visible,etiquetas:document.querySelectorAll('#etiquetas button').length,sueltos:m.filter((o,i)=>o.visible&&o.parent===test.scene).map(o=>m.indexOf(o)).join(),monedero:!!test.scene.getObjectByName('Monedero')?.visible,saco:!!test.scene.getObjectByName('Bolsa de la compra')?.visible}})
  assert.deepEqual(r,{accion:'',abierto:false,manos:false,cesta:false,clase:false,yo:true,etiquetas:0,sueltos:'',monedero:false,saco:false},'Limpio: '+n)
  if(cesta)assert.deepEqual(await lee('S.datos().cesta'),cesta,'Cesta: '+n)
  console.log('  sale limpio ·',n)}
 const llena=l=>ev(l=>{Z.S.datos().cesta.splice(0,9,...l);Z.pasos(2)},l)

 await ev(()=>location.hash='super');await entra()
 hijos=await ev(()=>{const {S}=Z;S.siguiente('pan');Z.hasta(()=>S.e&&S.desde>.4);S.salir();Z.pasos(4);return test.scene.children.map(c=>c.uuid)})

 // 1 · Las cestas: dos tirones (o tres) y es tuya. A medias, la pila se queda entera.
 await abre('cestas');await haz();await paso(9,1/60);await foto('cestas');await sal();await limpio('un tirón y me voy')
 assert.equal(await lee('S.memo.cesta??-1'),-1)
 await abre('cestas')
 for(let i=0;i<4&&await lee('S.memo.cesta==null');i++){if(movil)await arrastra([200,620],[200,250],6);else await haz();await paso(13)}
 assert(await lee('S.memo.cesta')>=0,'La cesta sale');await hasta('Y se va sola','!S.e',90);await limpio('ya tengo cesta')
 assert.equal(await ev(()=>test.scene.getObjectByName('Pila de cestas').children.length),8)

 // 2 · La fruta: la sandía se elige a golpecitos; lo demás se coge a la primera, y se devuelve igual de fácil.
 await abre('fruta');let golpes=0
 const sandia=async()=>toca(...await ev(()=>{const o=Z.q.estante.calles.get(3),v=new test.camera.position.constructor();Z.q.estante.enSitio(o,0,v);return Z.px([v.x,v.y+.12,v.z])}))
 while(!(await lee('S.datos().cesta.includes(3)'))&&golpes<9){await sandia();golpes++;await paso(22)}
 assert(golpes>1&&golpes<9,'Sandía en '+golpes+' golpecitos')
 await pulsa('[data-tomar="2"]');await paso(8,1/60);await foto('coger');await paso(24);assert.deepEqual(await lee('S.datos().cesta'),[3,2]);assert.equal(await lee('q.estante.vuelos.length'),0)
 await pulsa('[data-tomar="2"]');await paso(24);assert.deepEqual(await lee('S.datos().cesta'),[3])
 await pulsa('[data-tomar="2"]');await paso(4,1/60);await sal();await limpio('con el melocotón en el aire',[3,2])
 assert(await lee('[...q.estante.calles.values()].every(o=>o.q.every(q=>Number.isFinite(q.x)))'),'Los de detrás, en su sitio')

 // 3 · La báscula: plato, dibujito, pegatina. La primera, a propósito, con la que no es.
 await abre('bascula');await hasta('En el plato',"q.bascula.fase==='boton'",60)
 if(movil){const [x,y]=await ev(()=>{const o=test.scene.getObjectByName('Báscula de la fruta'),m=[];o.traverse(k=>{if(/^Tecla|^Botón/.test(k.name))m.push(k)});const v=new test.camera.position.constructor();m[4].getWorldPosition(v).project(test.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]});await toca(x,y)}else await key('5')
 await hasta('Sale la pegatina',"q.bascula.fase==='saca'",60);await foto('pegatina');await sal();await limpio('dejo la pegatina colgando',[3,2])
 assert.equal(await ev(()=>{let n=0;test.scene.traverse(o=>{if(/^Pegatina/.test(o.name)&&o.parent===test.scene)n++});return n}),0,'Ninguna pegatina suelta')
 await abre('bascula')
 for(let i=0;i<2;i++){await hasta('Al plato',"q.bascula.fase==='boton'",70);await key(i?'1':'2');await hasta('Pegatina '+i,"q.bascula.fase==='saca'",60);await paso(4)
  if(movil&&!i){const [x,y]=await ev(()=>{const m=Z.S.genero[3],v=new test.camera.position.constructor();m.getWorldPosition(v).project(test.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]});await dedo('baja',x+60,y+90);await paso(8);await dedo('mueve',x,y);await paso(8);await dedo('sube',x,y)}else{await key('Space');await paso(10);await key('Space')}
  await hasta('Pegada '+i,"q.bascula.fase!=='pega'&&q.bascula.fase!=='saca'",40)}
 await hasta('Las dos pesadas',"q.bascula.fase==='libre'",120);assert.equal(await lee('q.bascula.puestas.size'),2);await foto('pesado');await sal();await limpio('todo pesado',[3,2])
 // Sin nada que pesar, se pesa la mano; y esa pegatina acaba en la máquina.
 await llena([]);assert.equal(await lee('q.bascula.puestas.size'),0,'Lo devuelto pierde su pegatina')
 await abre('bascula');await hasta('Libre',"q.bascula.fase==='libre'",30)
 if(movil){await dedo('baja',200,470);await paso(22);await dedo('sube',200,470)}else{await p.keyboard.down('Space');await paso(22);await p.keyboard.up('Space')}
 await hasta('La mano también paga',"q.bascula.fase==='saca'",60);await paso(4);await key('Space');await paso(10);await key('Space');await paso(12)
 assert.equal(await lee('S.memo.pegas'),1);await sal();await limpio('una pegatina en la máquina')

 // 4 · El pan: el cuscurro se come antes de llegar, y lo mordido no se devuelve.
 const muerde=()=>movil?p.tap('#cuscurro'):key('m')
 await abre('pan');await pulsa('[data-tomar="0"]');await paso(26);await muerde();await paso(9);await foto('cuscurro');await sal();await limpio('con la boca llena',[0])
 await abre('pan');for(let i=0;i<4&&await lee('S.pan.n<3');i++){await muerde();await hasta('Traga','!S.pan.activo',90)}
 assert.equal(await lee('S.pan.n'),3);await pulsa('[data-tomar="0"]');await paso(26);assert.deepEqual(await lee('S.datos().cesta'),[0],'Lo mordido no vuelve al cesto');await sal();await limpio('tres bocados',[0])

 // 5 · El arcón: se dibuja en la escarcha, se empaña, se empuja la tapa; y quien tiene prisa, toca y coge.
 await abre('bebida');assert(await ev(()=>document.querySelector('#etiquetas').classList.contains('tapado')),'La tapa, cerrada')
 const vidrio=await ev(a=>{const h=Z.S.arcon.H.bebida;return [Z.px([h.x-a,.985,h.grupo.position.z]),Z.px([h.x+a,.985,h.grupo.position.z+.03])]},movil?.2:.4)
 await arrastra(vidrio[0],vidrio[1],14);assert(await lee('S.arcon.H.bebida.sucio'),'Queda el trazo');await foto('escarcha')
 await paso(150,1/10);assert(!(await lee('S.arcon.H.bebida.sucio')),'Y se vuelve a empañar')
 if(!movil){await p.keyboard.down('Space');await paso(80);await foto('ballena');await p.keyboard.up('Space');assert(await lee('S.arcon.H.bebida.sucio'),'La ballena, manteniendo')}
 await pulsa('[data-tomar="5"]');await paso(45);assert.deepEqual(await lee('S.datos().cesta'),[0,5]);assert(!(await lee('S.arcon.tapada')),'La tapa se aparta sola');await foto('arcon')
 const asa=await ev(a=>{const h=Z.S.arcon.H.bebida,z=h.grupo.position.z+.228;return [Z.px([h.x-a,.951,z]),Z.px([h.x-a,.951,z+.52])]},movil?.16:.33);await arrastra(asa[0],asa[1],14);await paso(20)
 assert(await lee('S.arcon.tapada'),'Y se cierra tirando del asa');await sal();await limpio('el arcón cerrado',[0,5])

 // 6 · La charcutería: número, turno, lonchas mientras aprietas, papel, y la de probar.
 const aprieta=()=>movil?dedo('baja',200,420):p.keyboard.down('Space'),suelta=()=>movil?dedo('sube',200,420):p.keyboard.up('Space')
 const pideCorte=async k=>{await abre('corte');await aprieta();await suelta();await hasta('El número',"q.corte.fase==='turno'",60);if(k==='turno')return;await aprieta();await suelta();await hasta('Me toca',"q.corte.fase==='pide'",220);await paso(8);await pulsa('[data-corte="36"]');await hasta('Corta',"q.corte.fase==='corta'",120);if(k==='corta')return;await aprieta();await hasta('Lonchas','q.corte.lonchas>=3',260);await suelta();await hasta('Envuelve',"q.corte.fase==='envuelve'",90);if(k==='envuelve')return;await hasta('Te da una',"q.corte.fase==='prueba'",300)}
 await pideCorte('turno');await sal();await limpio('con el número en la mano',[0,5])
 await pideCorte('corta');await aprieta();await paso(20);await foto('lonchas');await sal();await suelta();await limpio('a media loncha',[0,5])
 await pideCorte('');await foto('probar');for(let i=0;i<9&&await lee("q.corte.fase==='prueba'");i++){await aprieta();await suelta();await paso(15)}
 await paso(20);assert.deepEqual(await lee('S.datos().cesta'),[0,5,36]);assert.equal(await lee('S.memo.corte'),1);await sal();await limpio('con el paquete',[0,5,36])

 // 7 · La torre: noventa y una. La de abajo se lleva a las demás, viene Pili, y se puede ayudar.
 await abre('torre');assert.equal(await lee('q.torre.pie'),91);await pulsa('#sigueTienda');await paso(50);assert.equal(await lee('q.torre.pie'),90,'La de arriba sale sola');assert.deepEqual(await lee('S.datos().cesta'),[0,5,36,41])
 await toca(...await ev(()=>{const c=Z.q.torre.casa.find(c=>c.k===0&&c.j===c.n-1&&c.i===2);return Z.px([c.p.x,c.p.y,c.p.z+.05])}))
 await hasta('Se viene abajo','q.torre.sueltas>12',160);await foto('derrumbe');await sal();await limpio('con las latas por los aires',[0,5,36,41])
 assert.equal(await lee('S.memo.torre'),1);await hasta('Viene Pili',"/va|coge|vuelve|pon/.test(q.torre.faena)",300);await abre('torre')
 const antes=await lee('q.torre.pie');for(let i=0;i<5;i++){await haz();await paso(26)}assert(await lee('q.torre.pie')>antes+3,'Ayudar se nota');await foto('ayudar');await sal();await limpio('a medio recoger')
 assert(await lee('[...q.torre.latas].every(l=>l.p.toArray().every(Number.isFinite)&&l.p.y>-.1)'),'Ninguna lata se ha ido al infierno')
 // Lejos de aquí, y de vuelta: ya está hecha.
 await ev(()=>{test.pose(150,150,0);Z.pasos(60,1/10)});assert.equal(await lee('q.torre.pie+q.torre.sueltas'),90,'Rehecha, menos la tuya')

 // 8 · La caja: la tentación, el bote, y salir sin pagar deja la compra como estaba.
 await llena([0,5,36]);await abre('caja');await pulsa('[data-antojo="39"]');await paso(26);assert.deepEqual(await lee('S.datos().cesta'),[0,5,36,39]);await foto('antojo')
 await pulsa('[data-pasar]');await paso(6);await sal();await limpio('con la barra en el lector',[0,5,36,39])
 await abre('caja');for(let i=0;i<9&&await ev(()=>Z.M.estado.modo==='cinta');i++){await pulsa('[data-pasar]');await paso(16)}
 await hasta('A pagar',"S.modo==='pago'",90);await pulsa('[data-moneda="100"]');await paso(3);await sal();await limpio('con una moneda en el aire',[0,5,36,39])
 await abre('caja');for(let i=0;i<9&&await ev(()=>Z.M.estado.modo==='cinta');i++){await pulsa('[data-pasar]');await paso(16)}
 await hasta('A pagar otra vez',"S.modo==='pago'",90);await paso(12);const total=await ev(()=>test.accion().importe);await pulsa('#sigueTienda');await paso(38);await foto('tique')
 await hasta('El tique, en tu mano',"!S.e",150);const d=await lee('S.datos()');assert.deepEqual([d.cesta,d.ultimo],[[],[0,5,36,39]]);assert(total>0);await paso(4);await p.locator('[data-salir]').first().click();await limpio('pagado',[])
 assert.equal(await lee('S.pan.n'),0,'La barra siguiente viene entera')

 // 9 · La ballenita: moneda, empujar al compás, y bajarse en marcha.
 await ev(()=>{const [x,z]=Z.mundo([6.2,9.1]);test.pose(x,z,2.6);Z.pasos(6)});const donde=await ev(()=>test.player.root.position.toArray())
 const vivo=async f=>hasta('Ballenita '+f,`S.ballenita.fase==='${f}'`,220),empuja=()=>movil?p.touchscreen.tap(195,420):key('Space')
 movil?await p.tap('#act'):await key('e');await vivo('moneda');await paso(14);await empuja();await paso(4);await foto('moneda');await vivo('cabalga');assert.equal(await lee('S.memo.ballenita'),1)
 for(let i=0;i<7;i++){await hasta('Compás','Math.cos(S.ballenita.ph)>.9',90,1/60);await empuja();await paso(16,1/60)}
 assert(await lee('S.ballenita.brio')>.6,'Al compás se anima');await foto('cabalga');await key('Escape');await hasta('Baja','!S.ballenita.fase',60);await paso(6)
 const luego=await ev(()=>[test.accion()?.type||'',document.body.classList.contains('enPistas'),test.player.root.position.toArray()]);assert.deepEqual(luego.slice(0,2),['',false]);assert(luego[2].every((v,i)=>Math.abs(v-donde[i])<.35),'De pie donde estaba')
 // Y si el juego la corta de golpe, tampoco pasa nada.
 movil?await p.tap('#act'):await key('e');await vivo('moneda');await empuja();await paso(5);await ev(()=>{test.resetActions();Z.pasos(4)});assert.deepEqual(await ev(()=>[Z.S.ballenita.fase,test.accion()?.type||'',document.body.classList.contains('enPistas')]),['','',false])

 assert.deepEqual(await ev(antes=>test.scene.children.filter(c=>!antes.includes(c.uuid)).map(c=>c.name||c.type).filter(n=>!/^(Contacto|Figurante|Perro|Sombra de|Correa|Globo|Pinaza|Gorri|Paloma|Gato|Cubo de globos$)/.test(n)),hijos),[],'Nada del súper se queda suelto por el camping')

 // 10 · Lo que se recuerda aguanta la recarga, y una partida con cosas raras no rompe nada.
 const m=await lee('({...S.memo})');await entra();assert.deepEqual(await lee('({...S.memo})'),m);assert(m.torre===1&&m.ballenita>=1&&m.cuscurro>=3&&m.pegas===1&&m.corte===1&&m.veces>=1,JSON.stringify(m))
 await ev(()=>{const k=Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage[k]).aventura}catch{}}),o=JSON.parse(localStorage[k]);o.aventura.super={cesta:'roja',torre:99,veces:-4,pegas:1e9,ballenita:{},corte:null,cuscurro:2.5,lonja:[1],otra:'cosa'};localStorage[k]=JSON.stringify(o)})
 await entra();assert.deepEqual(await lee('({...S.memo})'),{});await abre('torre');await sal();await limpio('con la memoria revuelta')
 // Con el movimiento reducido también se compra.
 await ev(()=>{test.prefs.quieto=true});await abre('pan');await pulsa('[data-tomar="1"]');await paso(24);await sal();await limpio('en calma',[1])
 console.log('OK · diez puestos jugados, '+(movil?'con el dedo':'con teclas y ratón')+', salidas a medias limpias y memoria a prueba de rarezas',JSON.stringify(m))
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
