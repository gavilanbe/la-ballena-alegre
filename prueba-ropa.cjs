// Medidas en coordenadas del torso y de la mochila, en metros. Se muestrean
// las dos prendas con y sin sombrero en el mismo controlador de la aventura.
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const datos=await ev(()=>{
  const t=test,h=t.player,r=h.root,head=h.head,upper=head.parent
  const porNombre=n=>r.getObjectByName(n)
  const pelo=porNombre('Melena de Anahí'),carne=porNombre('Piel de Anahí')
  const pack=porNombre('Mochila'),toalla=porNombre('Toalla'),agua=porNombre('Cantimplora')
  const tiras=porNombre('Tirantes'),bulto=porNombre('Equipaje'),hat=porNombre('Sombrero de paja')
  // Puntos de la melena suelta y aros de piel de cada codo y cada rodilla.
  const zona=(m,z)=>{const [o,n]=m.geometry.userData.zonas[z];return [...new Set(m.geometry.index.array.subarray(o,o+n))]}
  const puesta=(m,z)=>{const d=m.geometry.drawRange,[o,n]=m.geometry.userData.zonas[z];return m.visible&&d.start<=o&&d.start+d.count>=o+n}
  // La capa de dentro, la más oscura, queda tapada: solo cuenta la que se ve.
  const capa=pelo.geometry.attributes.color,melena=zona(pelo,'melena').filter(i=>capa.getX(i)>.2).filter((_,i)=>i%5===0),pesos=carne.geometry.attributes
  const aros=['codoD','codoI','rodillaD','rodillaI'].map(n=>{
   const hueso=carne.skeleton.bones.findIndex(b=>b.name==='H '+n),lista=[]
   for(const i of [...zona(carne,'cuerpo'),...zona(carne,'calzada')])for(let e=0;e<4;e++)if(pesos.skinIndex.getComponent(i,e)===hueso&&pesos.skinWeight.getComponent(i,e)>.8)lista.push(i)
   return {centro:carne.skeleton.bones[hueso],lista}
  })
  const v=r.position.clone(),q=v.clone(),w=v.clone(),inversa=head.quaternion.clone()
  const alTorso=upper.matrixWorld.clone()
  const red=x=>+x.toFixed(5),sim=n=>t.sim(n,1/60),s={}
  let muestras=0,poses=0
  // El mismo acomodo que hace la tarjeta gráfica con lo que cae dentro de un brazo, del saco o del bidón.
  const u=h.figura.telas.u.melena,reposo=pelo.geometry.attributes.position,e=v.clone(),n=v.clone(),CARA=1.234
  const sube=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},posa=d=>d<.02?.02*Math.exp(d*50-1)-d:0
  function asienta(p){
   q.copy(p).applyMatrix4(u.troncoV.value)
   if(q.y>-.04&&q.y<.40){const g=sube(.42,.33,q.y),rx=.166*g+.008,rz=.140*g+.008,x=q.x,z=q.z-.002,k=Math.hypot(x/rx,z/rz),l=Math.hypot(x,z),d=l*(1-1/Math.max(k,.05))
    if(d<.02&&l>.001){const f=1+posa(d)/l;q.x=x*f;q.z=z*f+.002;p.copy(q).applyMatrix4(u.tronco.value)}}
   u.bultoA.value.forEach((a,i)=>{if(a.w<=0)return
    e.copy(u.bultoB.value[i]);q.copy(p).sub(a);q.addScaledVector(e,-Math.max(0,Math.min(1,q.dot(e)/e.lengthSq())));const l=q.length();if(l>1e-4)p.addScaledVector(q,posa(l-a.w)/l)})
   if(u.conSaco.value>.5){
    q.copy(p).applyMatrix4(u.sacoV.value);q.y+=.098;q.z+=.052
    const w=[Math.abs(q.x)-.170+.040*sube(.10,.17,q.y)+.05,q.y-.13,-q.z-.104-.030*sube(0,-.05,q.y)+.05],f=Math.max(...w),l=Math.hypot(...w.map(k=>Math.max(k,0))),d=l+Math.min(f,0)-.05
    if(d<.02&&q.y>-.22&&q.z<.16){n.fromArray(f>0?w.map(k=>Math.max(k,0)/l):w.map(k=>k>=f?1:0));n.x*=Math.sign(q.x);n.z*=-1;p.addScaledVector(n.transformDirection(u.saco.value),posa(d))}
   }
  }
  function iniciar(ropa,gorro,silla=false){
   t.setKeys({});t.resetPose(...(silla?[223.51,373.43,Math.PI]:[314,532,Math.PI/2]))
   h.camiseta(ropa);h.sombrero(gorro);sim(37)
   if(!puesta(pelo,'melena')||hat.visible!==gorro||!pack.visible||!bulto.visible)throw Error('Conjunto')
   poses++;medir('quieta')
  }
  const miembros=h.limbs.map(({arm,fore})=>({arm,fore,a:v.clone(),b:v.clone(),c:v.clone()}))
  function medir(nombre){
   const f=s[nombre]??={brazo:1,solapa:1,botella:1,emblema:0,vistas:0,radio:1};let bajo=1
   inversa.copy(pack.quaternion).invert()
   for(const {arm,fore,a,b,c} of miembros){
    a.copy(fore.position).applyQuaternion(arm.quaternion)
    b.set(0,-.145,0).applyQuaternion(fore.quaternion).applyQuaternion(arm.quaternion)
    c.copy(arm.position).add(a)
   }
   r.updateMatrixWorld(true);alTorso.copy(upper.matrixWorld).invert()
   for(const j of melena){
    pelo.getVertexPosition(j,v)
    const suelto=sube(.02,-.12,reposo.getY(j)-CARA);if(suelto>0){w.copy(v);asienta(w);v.lerp(w,suelto)}
    v.applyMatrix4(pelo.matrixWorld).applyMatrix4(alTorso)
    if(v.y>.544)continue
    muestras++
    const {arm,a,b,c}=miembros[v.x>0?1:0]
    for(let k=0;k<2;k++){
     const paso=k?b:a
     q.copy(v).sub(k?c:arm.position)
     const u=Math.max(0,Math.min(1,q.dot(paso)/paso.lengthSq()))
     const d=q.addScaledVector(paso,-u).length()-(k?.046:u<.55?.080:.049)
     f.brazo=Math.min(f.brazo,d)
    }
    q.copy(v).sub(pack.position).applyQuaternion(inversa)
    f.solapa=Math.min(f.solapa,Math.max(Math.abs(q.x)-.151,Math.abs(q.y+.100)-.130,-q.z-.128))
    f.botella=Math.min(f.botella,Math.max(Math.hypot(q.x-agua.position.x,q.z-agua.position.z)-.041,Math.abs(q.y-agua.position.y-.035)-.075))
    if(Math.abs(q.x)<.035)bajo=Math.min(bajo,q.y+.188)
   }
   // La insignia del bolsillo se ve si ninguna punta llega a su centro.
   f.vistas++;if(bajo>0)f.emblema++
   for(const {centro,lista} of aros){
    w.setFromMatrixPosition(centro.matrixWorld)
    for(const i of lista)f.radio=Math.min(f.radio,carne.getVertexPosition(i,v).applyMatrix4(carne.matrixWorld).distanceTo(w))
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
  const picos={}
  for(const hz of [30,60,120]){
   iniciar(true,true)
   const dt=1/hz
   h.reset()
   for(let i=0;i<hz;i++)h.update(i*dt,dt,{})
   const inicio=tiras.position.y
   const minimos=[0,0,0],tiempos=[0,0,0]
   let cierre
   for(let i=0;i<hz;i++){
    h.update(1+i*dt,dt,{land:i===0?1:0})
    cierre=[agua.position.y+.146,toalla.position.y+.277,tiras.position.y-inicio]
    cierre.forEach((v,j)=>{if(v<minimos[j]){minimos[j]=v;tiempos[j]=red((i+1)*dt)}})
   }
   picos[hz]={minimos:minimos.map(red),tiempos,cierre:cierre.map(red)}
  }
  // Una misma ráfaga lateral debe llegar antes al centro que a las puntas.
  // Restar el movimiento de la cabeza y medir el desplazamiento en el torso.
  // Tres alturas de la guía central: media melena, casi la punta y la punta.
  const mechones=[2,4,5],guia=h.figura.peinado.cadenas[3]
  const leer=i=>{r.updateMatrixWorld(true);return v.fromArray(guia.p,i*3).applyMatrix4(r.matrixWorld).applyMatrix4(alTorso.copy(upper.matrixWorld).invert()).x}
  // La misma espera con y sin ráfaga: la resta deja solo lo que añade el tirón.
  const correr=fuerza=>{
   h.reset();for(let i=0;i<60;i++)h.update(i/60,1/60,{})
   return Array.from({length:105},(_,i)=>{if(i<18)r.rotation.y+=fuerza/60;h.update(1+i/60,1/60,{turn:i<18?fuerza:0});return mechones.map(leer)})
  }
  const calma=correr(0),resta=correr(2.9).map((x,i)=>x.map((v,j)=>Math.abs(v-calma[i][j])))
  const distancias=[0,1,2].map(j=>Math.max(...resta.map(x=>x[j]))),llega=distancias.map((d,j)=>resta.findIndex(x=>x[j]>d/2)),final=resta.at(-1)
  const peloLibre={picos:distancias.map(red),llega,final:final.map(red)}
  h.update(3,.016,{banador:true,swim:true})
  if(puesta(pelo,'melena')||!puesta(pelo,'recogido')||pack.visible||bulto.visible||hat.visible)throw Error('Piscina')
  h.update(3.1,.016,{})
  if(!puesta(pelo,'melena')||puesta(pelo,'recogido')||!pack.visible||!bulto.visible||!hat.visible)throw Error('Salida de piscina')
  for(const f of Object.values(s)){f.emblema/=f.vistas;delete f.vistas;for(const j in f)f[j]=red(f[j])}
  return {s,picos,muestras,poses,peloLibre}
 })
 console.log(JSON.stringify(datos))
 for(const [k,v] of Object.entries(datos.s)){
  // Al doblarse, codos y rodillas conservan el grosor que tienen estirados.
  assert(v.emblema>.7&&v.radio>.95*datos.s.quieta.radio,k)
  assert(v.brazo>=0&&v.solapa>=0&&v.botella>=0,'Roce en '+k)
 }
 for(const v of Object.values(datos.picos)){
  assert(v.minimos.every(x=>x<-.003&&x>-.019))
  assert(v.cierre.every(x=>Math.abs(x)<.0002))
 }
 const {llega,final}=datos.peloLibre
 assert(llega[0]<llega[1]&&llega[1]<llega[2])
 assert(final.every(n=>n<.013))
 const [a,b,c]=datos.picos[120].tiempos
 assert(c<a&&a<b)
 console.log('OK · Dos conjuntos, sombrero, pelo, mochila, articulaciones y cambio de ropa')
},{width:930,height:680})
