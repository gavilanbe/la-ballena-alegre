// Ruta reproducible a velocidad constante. Mide las suelas, no solo el origen del personaje.
const base=process.argv.includes('--base')
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const filas=await ev(()=>{
  const t=test,h=t.player,p=h.root.position,m=t.motion,v=p.clone(),n=x=>+x.toFixed(4)
  const datos=[]
  function tramo(sitio,x,z,a,ritmo,fps=60,duracion=3){
   t.setKeys({});t.resetPose(x,z,a);t.sim(18,1/fps)
   t.setKeys({KeyW:true,KeyX:ritmo==='paseo',ShiftLeft:ritmo==='carrera'})
   t.sim(fps,1/fps)
   const pasos=[],alturas=[],vel=[],rodillas=[],inclinacion=[],suelo=new Set()
   const origen=p.clone(),prev=[null,null]
   let hunde=0,flota=0,desliz=0,muestras=0,aire=0
   for(let j=0;j<duracion*fps;j++){
    t.sim(1,1/fps)
    h.root.updateMatrixWorld(true)
    if(m.step)pasos.push([j,m.step.side])
    alturas.push(h.head.matrixWorld.elements[13]-p.y)
    vel.push(m.speed);suelo.add(m.firmePie||'común')
    inclinacion.push(h.limbs[0].arm.parent.rotation.x)
    let altura=Infinity
    for(let i=0;i<2;i++){
     const l=h.limbs[i]
     let minimo=Infinity,maximo=-Infinity
     for(const dz of [-.08,.07,.15])for(const dx of [-.055,.055]){
      h.figura.suela(l,dx,dz,v)
      const dist=v.y-t.floorAt(v.x,v.z)
      minimo=Math.min(minimo,dist);maximo=Math.max(dist,maximo)
     }
     hunde=Math.max(hunde,-minimo);altura=Math.min(altura,minimo)
     if(l.pin)rodillas.push(l.knee.rotation.x)
     // El desplazamiento plano excluye el rodamiento intencionado sobre talón y punta.
     if(l.pin&&maximo-minimo<.009){
      h.figura.suela(l,0,.1,v)
      if(prev[i]){
       desliz+=Math.hypot(v.x-prev[i][0],v.z-prev[i][1]);muestras++
      }
      prev[i]=[v.x,v.z]
     }else prev[i]=null
    }
    if(altura>.012)aire++
    flota=Math.max(flota,altura)
   }
   const distancia=Math.hypot(p.x-origen.x,p.z-origen.z)
   datos.push({sitio,ritmo,fps,suelo:[...suelo],v:n(distancia/duracion),pasos:pasos.length,
    cadencia:n((pasos.length-1)*fps/(pasos.at(-1)[0]-pasos[0][0])),alternan:pasos.every((q,i)=>!i||q[1]!==pasos[i-1][1]),
    rebote:n(Math.max(...alturas)-Math.min(...alturas)),hunde:n(hunde),flota:n(flota),aire:n(aire/vel.length),
    deriva:n(desliz*fps/Math.max(1,muestras)),muestras,rodilla:n(Math.min(...rodillas)),tronco:n(inclinacion.reduce((a,b)=>a+b)/vel.length)})
  }
  for(const fps of [30,60,120])for(const ritmo of ['paseo','marcha','carrera'])tramo('Playa',314,532,Math.PI/2,ritmo,fps)
  tramo('N5',239,250.59,-Math.PI/2,'marcha')
  tramo('Fuente',244.65,246.8,0,'marcha')
  tramo('Subida',180,378.84,-Math.PI/2,'marcha')
  tramo('Bajada',172,378.84,Math.PI/2,'marcha')
  // Los seis caracteres andan distinto, pero ninguno patina.
  const look=c=>({talla:1,piel:0xf3a67a,ojos:0x4a2716,pelo:{estilo:'raya',color:0x3a2622},arriba:{tipo:'camiseta',colores:[0xfff6e4,0xe5503c],dibujo:1},abajo:{tipo:'corto',colores:[0x23a39a,0xfff6e4],dibujo:0},pies:{tipo:'bambas',colores:[0xe5503c,0xf6c23a]},cabeza:null,caracter:c})
  if(t.ponerAspecto)for(let c=0;c<6;c++){t.ponerAspecto(look(c),'Vera');for(const r of ['marcha','carrera'])tramo('Carácter '+c,244.65,246.8,0,r,30,2)}
  return datos
 })
 console.log(JSON.stringify(filas))
 if(base)return
 const aires=filas.splice(13)
 for(const f of aires){
  assert(f.alternan&&f.hunde<.022&&f.deriva<.010&&f.rodilla>.10,JSON.stringify(f));assert(f.rebote<(f.ritmo==='carrera'?.20:.13),JSON.stringify(f))
 }
 {const c=i=>aires[2*i].cadencia;assert(c(4)>c(0)*1.12&&c(2)<c(0)*.97&&c(3)>c(0),'cada carácter tiene su zancada '+aires.map(f=>f.cadencia))}
 for(const f of filas){
  assert(f.alternan&&f.pasos>=6&&f.hunde<.015,JSON.stringify(f))
  assert(f.rodilla>.15&&f.muestras>0&&f.deriva<.008,JSON.stringify(f))
  assert(f.rebote<(f.ritmo==='carrera'?.165:.085),JSON.stringify(f))
  // Andando siempre hay un pie en el suelo; corriendo, casi la mitad del tiempo ninguno.
  assert(f.ritmo==='carrera'?f.aire>.35&&f.aire<.55&&f.flota>.075:f.aire<.05,JSON.stringify(f))
 }
 const [lento,normal,rapido,n5,asfalto,sube,baja]=[...filas.slice(3,6),...filas.slice(9)]
 assert(lento.cadencia<normal.cadencia&&normal.cadencia<3.6&&rapido.cadencia>normal.cadencia)
 assert(asfalto.cadencia<n5.cadencia&&n5.cadencia<normal.cadencia)
 assert(sube.tronco>asfalto.tronco&&baja.tronco<asfalto.tronco)
 for(const r of [lento,normal,rapido]){
  assert(Math.abs(r.v-({paseo:1.12,marcha:2.13,carrera:5.75})[r.ritmo])<.001)
  const otras=filas.filter(f=>f.sitio==='Playa'&&f.ritmo===r.ritmo)
  assert(otras.every(f=>Math.abs(f.cadencia-r.cadencia)<.09&&Math.abs(f.v-r.v)<.005))
 }
 console.log('OK · paseo, marcha, carrera, cuesta y firme a pie')
},{width:800,height:500,html:base?'base6140.html':'test.html'})
