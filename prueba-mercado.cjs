const fs=require('node:fs'),movil=process.argv.includes('--tactil'),dir=movil?'qa/super-movil':'qa/super'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({p,ev,sim,key,assert})=>{
 await ev(()=>location.hash='super')
 await p.reload({timeout:60000})
 await ev(()=>{test.stop();test.audio.activar(false)})
 const click=s=>movil?p.tap(s):p.click(s)
 const foto=async nombre=>{
  await p.waitForTimeout(380)
  await p.screenshot({path:dir+'/'+nombre+'.jpg',quality:92})
  const d=await ev(()=>{const q=document.querySelector('#content')
   return [q.scrollWidth-q.clientWidth,test.get().active,test.get().near,test.get().p.map(v=>+v.toFixed(2)),document.getElementById('toast').textContent]})
  console.log(nombre,d);assert(d[3].every(Number.isFinite))
  assert(d[0]<3)
 }
 const paso=async n=>ev(n=>{for(let i=0;i<n;i++)test.step(1,1/30)},n)
 const andar=async()=>{const r=await ev(()=>{
  let n=0
  while(test.accion()?.type==='route'&&n++<640)test.sim(1,1/60)
  for(let i=0;i<50;i++)test.step(1,1/60)
  return [n,test.accion()?.type,test.get().p,document.querySelector('#toast').innerText]
 });console.log('Trayecto',r);assert(r[0]<640)}
 const lista=async()=>{await sim(4)
  if(await ev(()=>document.querySelector('#verCesta').hidden))console.log('Oculta',await ev(()=>[test.get(),test.pedalea,document.body.className,document.querySelector('#sheet').innerText.slice(0,90)]))
  await click('#verCesta')}
 const ir=async n=>{await click('.pasillos [data-ir="'+n+'"],.frente [data-ir="'+n+'"]');await andar()}
 const coger=async i=>{await click('[data-tomar="'+i+'"]');await paso(24)}
 const tomar=async i=>{await coger(i);await click('#dejarEstante');await paso(23)}
 // Cada artículo pasa por el lector y se paga con las monedas dichas, o con un billete.
 const cobrar=async (n,monedas=[])=>{
  assert.equal(await ev(()=>test.accion()?.type),'cobro')
  for(let i=0;i<n;i++){await click('[data-pasar]');await paso(16)}
  await paso(48);assert.equal(await ev(()=>test.mercado.mostrador.estado.modo),'pago')
  for(const m of monedas){await click('[data-moneda="'+m+'"]');await paso(5)}
  if(!monedas.length)await click('#sigueTienda')
 }
 const rutas=await ev(()=>{
  const g=([x,z])=>[216+x*Math.cos(.04)-z*Math.sin(.04),207.3+z*Math.cos(.04)+x*Math.sin(.04)]
  const puntos=[[4.203,5.47],[1.63,-5.54],...['pan','fruta','bebida','helado','desayuno','costa','caja'].map(test.mercado.destino)].map(g)
  let n=0
  for(const a of puntos)for(const b of puntos)if(a!==b&&test.rutaSuper({x:a[0],z:a[1]},b))n++
  return n
 })
 assert.equal(rutas,72)
 await sim(30);await foto('acceso')
 assert.equal(await ev(()=>test.proxima()?.type),'door')
 await click('#act');await andar();await sim(25);await foto('dentro')
 await lista();await foto('lista')
 await ir('pan');await foto('pan')
 await coger(1);assert.deepEqual(await ev(()=>test.mercado.datos().cesta),[1]);await coger(1)
 assert.deepEqual(await ev(()=>test.mercado.datos().cesta),[])
 await tomar(0);await foto('cesta')
 await lista();await ir('fruta');await tomar(2);await foto('fruta')
 await lista();await ir('bebida');await tomar(5);await foto('bebida')
 await lista();await foto('completa');await ir('caja')
 await foto('caja');await cobrar(3,[100,50,20,10,5]);await foto('pago')
 assert.deepEqual(await ev(()=>[test.accion().importe,test.accion().dado]),[185,185])
 await paso(80);await foto('tique')
 assert.deepEqual(await ev(()=>test.mercado.datos()),{cesta:[],ultimo:[0,2,5],sellos:1})
 await click('[data-salir]');await sim(12)
 await lista();await ir('costa');await tomar(8)
 await lista();await ir('helado');await tomar(10)
 await lista();await ir('bebida');await tomar(4)
 await lista();await ir('caja');await click('[data-pasar]');await paso(16)
 await key('Escape');await sim(5)
 assert.deepEqual(await ev(()=>test.mercado.datos().cesta),[8,10,4])
 await lista();await ir('caja');await cobrar(3);await paso(90)
 assert.equal(await ev(()=>test.mercado.datos().sellos),3)
 await click('[data-probar]');await sim(15);assert.equal(await ev(()=>test.accion()?.type),'ice')
 await sim(70)
 await lista();await ir('desayuno');await tomar(6)
 await lista();await ir('fruta');await tomar(3)
 await lista();await ir('pan');await tomar(1)
 await lista();await ir('caja');await cobrar(3);await paso(90)
 assert.equal(await ev(()=>test.mercado.datos().sellos),7)
 await foto('sello')
 const [descarga]=await Promise.all([p.waitForEvent('download'),click('[data-guardar-tique]')])
 await descarga.saveAs(dir+'/recuerdo.png')
 assert(fs.statSync(dir+'/recuerdo.png').size>35000)
 await p.reload({timeout:60000})
 assert.deepEqual(await ev(()=>test.mercado.datos()),{cesta:[],ultimo:[6,3,1],sellos:7})
 console.log('OK · 72 rutas, cesta y precios, tres recados, cobro, cancelación, polo y recarga',dir)
},{width:movil?390:1440,height:movil?844:900,touch:movil,semilla:2005})
