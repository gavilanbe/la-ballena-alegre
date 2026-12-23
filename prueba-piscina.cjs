// Todos los juegos del agua, de principio a fin y también a medias.
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const r=await ev(()=>{
  const t=test,p=t.player.root.position,m=t.motion,fallos=[],datos={}
  const ok=(v,...a)=>{if(!v)fallos.push(a)}
  const paso=(n,f)=>{for(let i=0;i<n;i++){f?.(i);t.sim(1,1/60);if(![p.x,p.y,p.z].every(Number.isFinite)){ok(false,'posición');return}}}
  const s=()=>t.accion()?.motor?.s,fase=()=>s()?.fase
  const hasta=(f,n=900,g)=>{for(let i=0;i<n;i++){if(fase()===f)return true;paso(1,g&&(()=>g(i)))}return fase()===f}
  const de=(tipo,n=0)=>t.events.filter(e=>e.ride?.tipo===tipo)[n]
  const va=(e,x=e.x,z=e.z)=>{t.setKeys({});t.resetActions();t.resetPose(x,z,0);paso(8);t.act(e);paso(2);ok(!!t.accion()?.motor,'empieza',e.label,x,z)}
  const quieta=n=>{ok(!t.accion(),n+' termina',fase());ok(Math.abs(p.y-t.floorAt(p.x,p.z))<.05,n+' apoyo',p.y,t.floorAt(p.x,p.z))}
  t.audio.activar(false)
  // Desde cada borde: de cabeza, y en el agua se queda nadando.
  const bordes=t.events.filter(e=>e.ride?.tipo==='zambullida');datos.bordes=bordes.length
  bordes.forEach((e,i)=>{
   va(e);paso(30);t.runOtra();ok(hasta('flota',400),'de cabeza',i,fase());ok(p.y<-.5,'en el agua',i,p.y);paso(240);quieta('borde '+i)
  })
  const bomba=(carga,giros)=>{
   va(bordes[1]);paso(30);t.setKeys({Space:true});t.jump();paso(carga);t.setKeys({});paso(2)
   for(let i=0;i<giros;i++){paso(5);t.jump()}
   let alto=0;hasta('hundida',300,()=>{alto=Math.max(alto,p.y)});const aviso=t.accion()?.aviso;hasta('flota',300)
   return {alto,aviso:typeof aviso==='string'?aviso:aviso?.texto??String(aviso)}
  }
  const floja=bomba(12,0),buena=bomba(50,0),vuelta=bomba(50,1),mal=bomba(12,3);datos.bombas=[floja,buena,vuelta,mal]
  ok(buena.alto>floja.alto+.6,'el impulso se nota',floja.alto,buena.alto)
  ok(t.partida.saltos?.bomba>0,'guarda la marca')
  paso(24);t.jump();paso(4);ok(fase()==='trepa','repite',fase());ok(hasta('listo',300),'sale a repetir')
  // Los cinco aros con una sola bocanada.
  va(de('buceo'),257,421)
  const caza=()=>{const q=s();if(!q)return;const a=t.agua.aros.filter(a=>!a.cogido).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];if(!a)return t.setKeys({});const d=Math.atan2(a.x-q.x,a.z-q.z)-q.yaw,e=Math.atan2(Math.sin(d),Math.cos(d));t.setKeys({[e>0?'KeyA':'KeyD']:Math.abs(e)>.12,Space:Math.abs(e)<.5})}
  let hondo=0;for(let i=0;i<2600&&t.agua.aros.some(a=>!a.cogido);i++){if(fase()==='flota'){t.setKeys({});t.jump()}caza();paso(1);hondo=Math.min(hondo,p.y);ok(t.vaso?t.vaso(p.x,p.z)===1:true,'sale del vaso')}
  datos.aros=t.agua.aros.filter(a=>a.cogido).length;datos.hondo=hondo;ok(datos.aros===5,'aros',datos.aros);ok(hondo<-1.8,'baja al fondo',hondo)
  t.setKeys({});if(fase()==='bucea')t.runOtra();ok(hasta('flota',200),'sube');paso(240);quieta('buceo')
  // Sin aire sube sola.
  va(de('buceo'),257,421);ok(hasta('sube',1200),'se queda sin aire',fase());paso(400);quieta('sin aire')
  // Tobogán: sentada, empujándose y de cabeza.
  const tob=t.events.find(e=>e.type==='slide'),baja=(emp,cab)=>{
   t.setKeys({});t.resetActions();t.resetPose(293.2,433.2,0);paso(6);t.act(tob);ok(hasta('sienta',300),'arriba');paso(180);ok(fase()==='sienta','espera arriba')
   cab?t.runOtra():t.jump();paso(2);let n=0;while(fase()==='baja'&&n<900){if(emp&&n%25===5)t.jump();paso(1);n++}
   const v=s()?.punta;ok(hasta('flota',400),'llega al agua');ok(p.y<-.5&&Math.hypot(p.x-296,p.z-421.6)<7,'cae dentro',p.x,p.z);paso(240);quieta('tobogán');return {n,v}
  }
  datos.tobogan=[baja(),baja(true),baja(false,true)];ok(datos.tobogan[1].v>datos.tobogan[0].v,'empujarse acelera')
  // La orca: remar, no salirse nunca, volcar girando y soltarla a medias.
  va(de('orca'),328,424);ok(hasta('monta',200),'monta')
  const o=t.agua.orca,x0=o.x,z0=o.z;let lejos=0
  for(let i=0;i<1800&&fase()==='monta';i++){t.setKeys({Space:true,KeyA:i%200<40});paso(1);lejos=Math.max(lejos,Math.hypot(o.x-x0,o.z-z0));ok(!t.vaso||t.vaso(o.x,o.z)===5,'orca fuera')}
  datos.orca=lejos;ok(lejos>3,'la orca navega',lejos);t.setKeys({})
  t.resetActions();paso(4);quieta('orca a medias')
  va(de('orca'),o.x,o.z-2.2);hasta('monta',200);let vuelca=false;for(let i=0;i<900&&!vuelca;i++){t.setKeys({Space:true,KeyA:true});paso(1);vuelca=fase()==='cae'}
  datos.vuelca=vuelca;ok(vuelca,'girar mucho la vuelca');t.setKeys({});paso(500);quieta('orca');ok(p.y<-.5,'cae al agua',p.y)
  // Burbujas y cancelación a medias.
  va(de('spa'),306.3,440.3);ok(hasta('dentro',200),'spa');ok(t.agua.spa>.9,'hierve');t.resetActions();paso(4);const mas=t.vivo?.gentio.vivos.some(o=>o.q.oficio==='burbujas');ok(mas?t.agua.spa>.5&&t.agua.spa<.9:t.agua.spa===0,'para, o la dejan a su ritmo quienes siguen dentro',t.agua.spa);quieta('spa')
  return {fallos:fallos.slice(0,14),datos}
 })
 console.log(JSON.stringify(r.datos))
 assert.deepEqual(r.fallos,[])
})
