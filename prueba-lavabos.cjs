// Los aseos: que se llegue a cada lavabo, ducha y váter y se pueda salir, que las
// manos toquen lo que dicen tocar, que nada pegue saltos y que el agua se cierre.
const touch=process.argv.includes('--tactil'),hz=touch?30:60
require('./banco-prueba.cjs')(async({start,p,ev,key,assert})=>{
 await start()
 await ev(hz=>{
  const t=test,V=t.camera.position.constructor,l=t.player.limbs,head=t.player.head,dt=1/hz
  const W=window.aseo={
   dt,tipos:{lavado:e=>e.lavabo&&!e.lavabo.pila,pila:e=>e.lavabo?.pila,remojo:e=>e.cabina,barco:e=>e.inodoro},
   sitio:e=>e.lavabo||e.cabina||e.inodoro,
   todos:k=>t.events.filter(W.tipos[k]),
   // Uno de cada edificio.
   muestra:k=>{const v=new Map();for(const e of W.todos(k)){const z=W.sitio(e).id;if(!v.has(z))v.set(z,e)}return [...v.values()]},
   mundo:(o,x,y,z)=>new V(o.pared.x+x*Math.cos(o.a)-z*Math.sin(o.a),o.base+y,o.pared.z+x*Math.sin(o.a)+z*Math.cos(o.a)),
   palma:i=>new V(0,.004,.058).applyMatrix4(l[i].wrist.matrixWorld),
   cara:()=>new V(0,-.03,.24).applyMatrix4(head.matrixWorld),
   pantalla:v=>{const q=v.clone().project(t.camera);return [q.x,q.y].map(n=>+n.toFixed(2))},
   gesto:()=>{const a=t.accion();return a?.lavado||a?.remojo||a?.barco},
   mira:()=>{t.player.root.updateMatrixWorld(true);t.camera.updateMatrixWorld()},
   ir:e=>{const q=e.pasos?e.pasos()[0]:[e.x,e.z];t.resetActions();t.setKeys({});t.resetPose(q[0],q[1],e.rumbo??Math.PI-W.sitio(e).a);t.sim(12,1/30)
    const libre=t.opciones().includes(e);t.act(e);for(let i=0;i<4*hz&&!W.gesto();i++)t.cuadro(dt,true);return libre&&!!W.gesto()},
   // Avanza hasta un instante y apunta la mayor velocidad de manos y cabeza.
   prisa:{manos:0,cabeza:0},
   hasta:(s,fin=20)=>{const m=()=>[...l.map(o=>new V().setFromMatrixPosition(o.wrist.matrixWorld)),new V().setFromMatrixPosition(head.matrixWorld)];t.player.root.updateMatrixWorld(true);let a=m()
    for(let i=0;i<fin*hz&&W.gesto()&&(typeof s==='function'?!s(W.gesto()):W.gesto().t<s);i++){t.cuadro(dt,true);t.player.root.updateMatrixWorld(true);const b=m(),v=b.map((q,j)=>q.distanceTo(a[j])*hz);W.prisa.manos=Math.max(W.prisa.manos,v[0],v[1]);W.prisa.cabeza=Math.max(W.prisa.cabeza,v[2]);a=b}
    t.cuadro(1e-4);W.mira();return W.gesto()},
   agua:()=>({lavado:t.grifo,pila:t.grifo,remojo:t.ducha,barco:t.remolino})
  }
 },hz)
 // ---- Sitio: cada pieza tiene su acción y de cada cabina se sale con holgura.
 const plano=await ev(()=>{
  const t=test,W=aseo,cuenta=Object.fromEntries(Object.keys(W.tipos).map(k=>[k,W.todos(k).length])),estrechas=[]
  for(const k of ['remojo','barco'])W.todos(k).forEach((e,n)=>{
   const o=W.sitio(e),d=.04,cabe=(i,j)=>{const q=W.mundo(o,i*d,0,j*d);return !t.resolve({x:q.x,z:q.z},o.base,.31)}
   const z0=k==='barco'?20:14,cola=[[0,z0]],vistos=new Set(['0,'+z0]);let sale=false
   while(cola.length&&!sale){const [i,j]=cola.shift();if(j*d>o.fondo+.5){sale=true;break}
    for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){const x=i+a,y=j+b,c=x+','+y;if(vistos.has(c)||Math.abs(x)>40||y<3)continue;vistos.add(c);if(cabe(x,y))cola.push([x,y])}}
   if(!sale)estrechas.push(k+n)
  })
  return {cuenta,inodoros:t.extras.wc.inodoros.length,cabinas:t.extras.wc.cabinas.length,estrechas}
 })
 console.log('Sitio',JSON.stringify(plano))
 assert.equal(plano.cuenta.barco,plano.inodoros);assert.equal(plano.cuenta.remojo,plano.cabinas)
 assert(plano.cuenta.lavado>20&&plano.cuenta.pila>10);assert.deepEqual(plano.estrechas,[])
 // ---- Un gesto entero de cada clase en cada edificio.
 for(const tipo of ['lavado','pila','remojo','barco']){
  const v=await ev(([tipo,hz])=>{
   const t=test,W=aseo,l=t.player.limbs
   return W.muestra(tipo).map(e=>{
    const o=W.sitio(e),r={id:o.id,llega:W.ir(e)};if(!r.llega)return r
    W.prisa.manos=W.prisa.cabeza=0;const q=W.gesto(),h=q.h
    if(tipo==='lavado'||tipo==='pila'){
     const u=(o.cano&&W.mundo(o,o.cano.x??0,o.cano.y,o.cano.z))
     W.hasta(h.junta+.42);const a=W.palma(0).add(W.palma(1)).multiplyScalar(.5);r.agua=t.grifo.estado.caudal
     r.juntas=+W.palma(0).distanceTo(W.palma(1)).toFixed(3);if(u)r.cano=+Math.hypot(a.x-u.x,a.z-u.z).toFixed(3)
     W.hasta(h.aclara-.4);r.espuma=+W.gesto().espuma.toFixed(2);r.pantalla=[W.pantalla(W.cara()),W.pantalla(W.palma(0))]
    }else if(tipo==='remojo'){
     W.hasta(h.gozo+.3);r.agua=t.ducha.estado.caudal;r.pantalla=[W.pantalla(W.cara())]
     W.hasta(h.aclara-.2);r.espuma=+W.gesto().espuma.toFixed(2);r.pantalla.push(W.pantalla(W.cara()))
     W.hasta(h.posa+.3);r.pantalla.push(W.pantalla(W.cara()))
    }else{
     W.hasta(h.ta+.3);r.barco=+t.remolino.hoja.position.distanceTo(W.palma(0)).toFixed(3);r.pantalla=[W.pantalla(W.cara())]
     W.hasta(h.clonc+.04);const m=t.remolino.raiz.getObjectByName('tirador');m.updateWorldMatrix(true,false);const c=new m.position.constructor().setFromMatrixPosition(m.matrixWorld)
     r.tirador=[0,1].map(i=>+W.palma(i).distanceTo(c).toFixed(3));r.pantalla.push(W.pantalla(W.cara()))
     W.hasta(h.mira+.9);r.agua=t.remolino.estado.caudal;r.pantalla.push(W.pantalla(W.mundo(o,0,.26,.35)));r.flota=t.remolino.hoja.visible
     W.hasta(h.saluda+.4);r.traga=!t.remolino.hoja.visible;r.pantalla.push(W.pantalla(W.cara()))
    }
    W.hasta(99);r.acaba=!t.accion();r.prisa=[+W.prisa.manos.toFixed(1),+W.prisa.cabeza.toFixed(1)]
    t.sim(4*hz,1/hz);r.cierra=(tipo==='remojo'?t.ducha:tipo==='barco'?t.remolino:t.grifo).estado.caudal;r.seve=t.player.root.visible
    return r
   })
  },[tipo,hz])
  for(const f of v)console.log(tipo,JSON.stringify(f))
  assert(v.length>=(tipo==='pila'?2:5),tipo)
  for(const f of v){
   const n=tipo+' '+f.id
   assert(f.llega&&f.acaba&&f.seve,n);assert(f.agua>.9&&f.cierra===0,n+' agua')
   assert(f.prisa[0]<10&&f.prisa[1]<6.5,n+' salto '+f.prisa)
   for(const [x,y] of f.pantalla)assert(Math.abs(x)<1&&Math.abs(y)<1,n+' encuadre '+x+' '+y)
   if(f.juntas!=null)assert(f.juntas<.16&&(f.cano==null||f.cano<.06),n+' manos')
   if(f.espuma!=null)assert(f.espuma>.7,n+' espuma')
   if(tipo==='barco')assert(f.barco<.11&&Math.max(...f.tirador)<.10&&f.flota&&f.traga,n+' barquito')
  }
 }
 // ---- La misma tecla encadena pompas, estrofas y barcos sin que el cuerpo salte.
 const boton=()=>ev(()=>{const b=document.querySelector('#act');return [b.hidden,b.innerText.replace(/\s+/g,' ').trim(),b.getAttribute('aria-pressed')]})
 const pulsar=async()=>{await(touch?p.tap('#act'):key('e'));await ev(hz=>test.cuadro(1/hz),hz)}
 for(const [tipo,cuando,rotulo,cuantos] of [['lavado',q=>q.t>q.h.frota+.2,/Hacer una pompa/,'pompas'],['pila',q=>q.t>q.h.frota+.2,/Hacer una pompa/,'pompas'],['remojo',q=>q.t>q.h.frota+.3,/Cantar/,'cantadas'],['barco',q=>q.t>q.h.mira+.5,/Otro barquito/,'barcos']]){
  const antes=await ev(([tipo,s])=>{const W=aseo;W.ir(W.muestra(tipo)[0]);W.prisa.manos=W.prisa.cabeza=0;W.hasta(eval(s));test.cuadro(1e-4);return !!W.gesto()},[tipo,'('+cuando+')'])
  assert(antes,tipo);let b=await boton();assert(!b[0]&&rotulo.test(b[1])&&b[2]==='false',tipo+' '+b.join())
  await pulsar();assert.equal((await boton())[2],'true');await pulsar();assert.equal((await boton())[2],'false');await pulsar()
  const v=await ev(([c,hz])=>{const W=aseo;let max=0,n=0,q=W.gesto(),pide=0
   while(W.gesto()&&n++<60*hz){W.hasta(Infinity,1/hz);q=W.gesto()||q;max=Math.max(max,q[c]||0)
    // La canción y la pompa se piden otra vez desde dentro, en cuanto se puede.
    if(q.p>.5&&!pide){test.act();pide=q.otra}}
   return {veces:max,manos:+W.prisa.manos.toFixed(1),cabeza:+W.prisa.cabeza.toFixed(1),seg:+(n/hz).toFixed(1)}},[cuantos,hz])
  console.log('Repetir',tipo,JSON.stringify(v))
  assert.equal(v.veces,2,tipo+' veces');assert(v.manos<10&&v.cabeza<6.5,tipo+' salto al repetir')
 }
 // ---- Marcharse a medias: libre al momento, el agua se cierra y Anahí se ve.
 for(const [tipo,s] of [['lavado',3.6],['pila',3.0],['remojo',1.3],['remojo',6.4],['barco',.9],['barco',2.3],['barco',3.6],['barco',4.9]]){
  const f=await ev(([tipo,s,hz])=>{
   const t=test,W=aseo,o=()=>tipo==='remojo'?t.ducha:tipo==='barco'?t.remolino:t.grifo;W.ir(W.muestra(tipo)[0]);W.hasta(s)
   t.setKeys({KeyS:true});for(let i=0;i<.6*hz;i++)t.cuadro(1/hz,true);const libre=!t.accion();for(let i=0;i<.9*hz;i++)t.cuadro(1/hz,true);t.setKeys({})
   for(let i=0;i<4*hz;i++)t.cuadro(1/hz,true)
   const e=W.sitio(W.muestra(tipo)[0]),q=t.player.root.position
   return {tipo,s,libre,agua:o().estado.caudal,seve:t.player.root.visible,fov:+t.camera.fov.toFixed(1),lejos:+Math.hypot(q.x-e.pared.x,q.z-e.pared.z).toFixed(2),flota:tipo==='barco'?t.remolino.hoja.visible:undefined}
  },[tipo,s,hz])
  console.log('A medias',JSON.stringify(f))
  assert(f.libre&&f.agua===0&&f.seve&&f.fov>50,tipo+s);if(tipo!=='lavado'&&tipo!=='pila')assert(f.lejos>1.6,tipo+' no sale '+f.lejos)
  if(tipo==='barco')assert.equal(f.flota,s>1.2&&s<4,'papel '+s)
 }
 console.log('OK · Lavabos, pilas, duchas y váteres de los seis aseos')
},touch?{width:390,height:844,touch:true}:{})
