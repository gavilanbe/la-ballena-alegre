// Medidas en coordenadas del torso y de la mochila, en metros. Se muestrean
// las dos prendas con y sin sombrero en el mismo controlador de la aventura.
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const datos=await ev(()=>{
  const t=test,h=t.player,r=h.root,head=h.head,upper=head.parent
  const porNombre=n=>r.getObjectByName(n)
  const pelo=porNombre('Melena de Anahí'),p=pelo.geometry.attributes.position
  const pack=porNombre('Mochila'),toalla=porNombre('Toalla'),agua=porNombre('Cantimplora')
  const tiras=porNombre('Tirantes'),piel=porNombre('Codos y rodillas de Anahí').geometry
  const hat=head.children.find(o=>o.children.some(m=>m.material?.name==='paja'))
  const v=r.position.clone(),q=v.clone(),w=v.clone(),inversa=head.quaternion.clone()
  const red=x=>+x.toFixed(5),sim=n=>t.sim(n,1/60),s={}
  let muestras=0,poses=0
  function iniciar(ropa,gorro,silla=false){
   t.setKeys({});t.resetPose(...(silla?[223.51,373.43,Math.PI]:[314,532,Math.PI/2]))
   h.camiseta(ropa);h.sombrero(gorro);sim(37)
   if(!pelo.visible||hat.visible!==gorro||!pack.visible||!tiras.visible)throw Error('Conjunto')
   poses++
  }
  const miembros=h.limbs.map(({arm,fore})=>({arm,fore,a:v.clone(),b:v.clone(),c:v.clone()}))
  function medir(nombre){
   const f=s[nombre]??={brazo:1,solapa:1,botella:1,emblema:1,radio:1}
   inversa.copy(pack.quaternion).invert()
   for(const {arm,fore,a,b,c} of miembros){
    a.copy(fore.position).applyQuaternion(arm.quaternion)
    b.set(0,-.145,0).applyQuaternion(fore.quaternion).applyQuaternion(arm.quaternion)
    c.copy(arm.position).add(a)
   }
   for(let j=0;j<p.count;j+=3){
    v.fromBufferAttribute(p,j).applyQuaternion(head.quaternion).add(head.position)
    if(v.y>.544)continue
    muestras++
    const {arm,a,b,c}=miembros[v.x>0?1:0]
    for(let k=0;k<2;k++){
     const paso=k?b:a
     q.copy(v).sub(k?c:arm.position)
     const u=Math.max(0,Math.min(1,q.dot(paso)/paso.lengthSq()))
     const d=q.addScaledVector(paso,-u).length()-(k?.051:u<.55?.086:.056)
     f.brazo=Math.min(f.brazo,d)
    }
    q.copy(v).sub(pack.position).applyQuaternion(inversa)
    f.solapa=Math.min(f.solapa,Math.max(Math.abs(q.x)-.151,Math.abs(q.y+.012)-.048,-q.z-.174))
    f.botella=Math.min(f.botella,Math.max(Math.hypot(q.x-agua.position.x,q.z-agua.position.z)-.049,Math.abs(q.y-agua.position.y-.035)-.085))
    if(Math.abs(q.x)<.05)f.emblema=Math.min(f.emblema,q.y+.12)
   }
   for(let j=0;j<4;j++){
    const a=piel.attributes.position,centro=(17*j+7)*16
    let diametro=0
    for(let i=0;i<8;i++)diametro=Math.max(diametro,v.fromBufferAttribute(a,centro+i).distanceTo(w.fromBufferAttribute(a,centro+i+8)))
    f.radio=Math.min(f.radio,.5*diametro)
   }
  }
  const paseo=(k,n)=>{for(let i=0;i<n;i++){sim(2);medir(k)}}
  for(const blusa of [false,true])for(const gorro of [false,true]){
   iniciar(blusa,gorro)
   t.wave();paseo('saludo',55)
   t.setKeys({KeyW:true,ShiftLeft:true});paseo('carrera',27)
   t.setKeys({KeyS:true,ShiftLeft:true});paseo('giro',21)
   t.setKeys({});paseo('frenada',17)
   t.jump();sim(7);t.release();paseo('salto',39)
   iniciar(blusa,gorro,true);t.act(t.events.find(e=>e.tocon))
   for(let j=0;j<181&&t.accion()?.type==='route';j++)sim(1)
   paseo('asiento',39)
   if(!t.accion()?.tocon)throw Error('Tocón')
   iniciar(blusa,gorro);t.partida.bici=true;t.alternarBici();sim(27)
   if(!t.pedalea)throw Error('Bici')
   t.setKeys({KeyW:true});paseo('pedaleo',41)
  }
  for(const k of Object.keys(s))for(const j in s[k])s[k][j]=red(s[k][j])
  const picos={}
  for(const hz of [30,60,120]){
   iniciar(true,true)
   const dt=1/hz
   h.reset()
   const tirante=tiras.geometry.attributes.position
   let frente=0
   for(let i=0;i<tirante.count;i++)if(tirante.getZ(i)>tirante.getZ(frente))frente=i
   for(let i=0;i<hz;i++)h.update(i*dt,dt,{})
   const inicio=tirante.getY(frente)
   const minimos=[0,0,0],tiempos=[0,0,0]
   let cierre
   for(let i=0;i<hz;i++){
    h.update(1+i*dt,dt,{land:i===0?1:0})
    cierre=[agua.position.y+.146,toalla.position.y+.277,tirante.getY(frente)-inicio]
    cierre.forEach((v,j)=>{if(v<minimos[j]){minimos[j]=v;tiempos[j]=red((i+1)*dt)}})
   }
   picos[hz]={minimos:minimos.map(red),tiempos,cierre:cierre.map(red)}
  }
  // Una misma ráfaga lateral debe llegar antes al centro que a las puntas.
  // Restar el movimiento de la cabeza y medir el desplazamiento en el torso.
  const mechones=[60,19,101]
  const leer=i=>v.fromBufferAttribute(p,i).applyQuaternion(head.quaternion).add(head.position).x
  h.reset()
  for(let i=0;i<60;i++)h.update(i/60,1/60,{})
  const anteriores=mechones.map(leer),distancias=[0,0,0],mitad=[0,0,0],final=[0,0,0]
  for(let i=0;i<105;i++){
   h.update(1+i/60,1/60,{turn:i<18?2.9:0})
   mechones.forEach((v,j)=>{
    const d=Math.abs(leer(v)-anteriores[j])
    distancias[j]=Math.max(distancias[j],d)
    if(i>18&&!mitad[j]&&d<distancias[j]/2)mitad[j]=i-17
    final[j]=d
   })
  }
  const peloLibre={picos:distancias.map(red),mitad,final:final.map(red)}
  h.update(3,.016,{banador:true,swim:true})
  if(pelo.visible||pack.visible||tiras.visible||hat.visible)throw Error('Piscina')
  h.update(3.1,.016,{})
  if(!pelo.visible||!pack.visible||!tiras.visible||!hat.visible)throw Error('Salida de piscina')
  return {s,picos,muestras,poses,peloLibre}
 })
 console.log(JSON.stringify(datos))
 for(const [k,v] of Object.entries(datos.s)){
  assert(v.emblema>0&&v.radio>.047,k)
  assert(v.brazo>=0&&v.solapa>=0&&v.botella>=0,'Roce en '+k)
 }
 for(const v of Object.values(datos.picos)){
  assert(v.minimos.every(x=>x<-.003&&x>-.019))
  assert(v.cierre.every(x=>Math.abs(x)<.0002))
 }
 const {mitad,final}=datos.peloLibre
 assert(mitad[0]<mitad[1]&&mitad[0]<mitad[2])
 assert(final.every(n=>n<.013))
 const [a,b,c]=datos.picos[120].tiempos
 assert(c<a&&a<b)
 console.log('OK · Dos conjuntos, sombrero, pelo, mochila, articulaciones y cambio de ropa')
},{width:930,height:680})
