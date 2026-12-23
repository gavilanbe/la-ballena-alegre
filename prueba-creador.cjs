// La llegada en coche, la ficha del personaje, que se guarde y que se pueda cambiar jugando.
const movil=process.argv.includes('--tactil')
require('./banco-prueba.cjs')(async({p,click,ev,sim,shot,assert})=>{
 const pasos=(n,d=1/30)=>ev(([n,d])=>test.step(n,d),[n,d]),estado=()=>ev(()=>({fase:test.creador.fase,look:test.creador.look,nombre:document.querySelector('#crNombre')?.value,pend:test.creador.pendientes}))
 await ev(()=>test.hacerse(()=>test.comenzar(true)))
 assert.equal((await estado()).fase,'llega')
 // El coche llega, para delante de la verja, no atraviesa a nadie y se va.
 const viaje=await ev(()=>{const o=[];for(let i=0;i<87*3;i++){test.step(1,1/30);const c=test.creador.coche.raiz.position,q=test.player.root;o.push([+(i/30).toFixed(2),c.x,c.z,q.visible,Math.hypot(c.x-q.position.x,c.z-q.position.z)])}return o})
 const parado=viaje.filter(v=>v[0]>4.6&&v[0]<6)
 assert(parado.every(v=>Math.abs(v[1]-parado[0][1])<.05&&Math.abs(v[2]-parado[0][2])<.05),'el coche espera')
 assert(viaje[10][2]<160&&parado[0][2]>176,'entra desde la carretera');assert(!viaje[60][3]&&viaje.at(-1)[3],'la persona aparece al parar')
 assert(viaje.filter(v=>v[3]).every(v=>v[4]>1.5),'el coche no pisa a nadie')
 let e=await estado();assert.equal(e.fase,'hace')
 for(let i=0;i<8;i++)await pasos(5)
 assert.equal((await estado()).pend,0);await shot('creador-anahi'+(movil?'-movil':''))
 // Cada pestaña dibuja todas sus opciones y ninguna sale en blanco.
 for(const t of ['cuerpo','cara','ojos','pelo','arriba','abajo','pies','cabeza']){
  await click(`[data-tapa=${t}]`);for(let i=0;i<8;i++)await pasos(5)
  const r=await ev(()=>[...document.querySelectorAll('.crFotos canvas')].map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=404)s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4);return s.size}))
  assert(r.length>=3&&r.every(n=>n>3),t+' '+r)
  const fuera=await ev(()=>{const f=document.querySelector('.crFicha').getBoundingClientRect();return f.left<-1||f.right>innerWidth+1||f.bottom>innerHeight+1||[...document.querySelectorAll('.crFicha button')].some(b=>{const q=b.getBoundingClientRect();return q.left<f.left||q.right>f.right||q.width<(b.closest('.crColores')?28:38)})});assert(!fuera,t+' cabe')
 }
 await click('[data-tapa=pelo]');await click('[data-op="0.5"]');await click('[title=Afro]')
 await click('[data-tapa=arriba]');await click('[data-op="0.5"]');await pasos(30)
 e=await estado();assert.equal(e.look.pelo.estilo,'afro');assert.equal(e.look.arriba.tipo,'peto')
 // El dado cambia el aspecto y el nombre; escribirlo lo fija y se limpia.
 await click('#crDado');const azar=await estado();assert.notDeepEqual(azar.look,e.look)
 await p.fill('#crNombre','<b>Vera 7');const limpio=(await estado()).nombre;assert(!/[<>]/.test(limpio)&&limpio.includes('Vera'));await p.fill('#crNombre','Vera');await p.press('#crNombre','Enter')
 await click('#crDado');assert.equal((await estado()).nombre,'Vera')
 for(let i=0;i<8;i++)await pasos(5)
 await shot('creador-propio'+(movil?'-movil':''));const mio=(await estado()).look
 await click('#crListo');await pasos(60);await p.locator('#vamos').waitFor()
 assert(await ev(()=>document.querySelector('#creador').hidden));assert(await ev(()=>{const [x,,z]=test.get().p;return Math.abs(x-233.5)<1&&z>197&&z<201}),'dentro de la verja');await click('#vamos');await sim(30);await shot('creador-camping'+(movil?'-movil':''))
 // Dentro sigue siendo quien era, y volver a cambiar no mueve del sitio.
 const antes=await ev(()=>test.get().p);await ev(()=>test.cambiarAspecto());await pasos(20);assert.deepEqual((await estado()).look,mio)
 assert.equal((await estado()).fase,'hace');await click('#crAnahi');await pasos(20);await click('#crListo');await pasos(60)
 const luego=await ev(()=>test.get().p);assert(Math.hypot(luego[0]-antes[0],luego[2]-antes[2])<.2,'mismo sitio')
 const g=await ev(()=>Object.values(localStorage).find(v=>v.includes('"nombre"')));assert(g&&JSON.parse(g),'se guarda')
},movil?{width:390,height:844,touch:true}:{})
