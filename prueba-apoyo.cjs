// Referencia física en milímetros. No muestrear solo el origen del hueso:
// durante el rodamiento la parte que toca el suelo cambia de extremo.
const fs=require('node:fs'),path=require('node:path')
const dir=process.env.MEDIDAS||'qa/referencia'
fs.mkdirSync(dir,{recursive:true})
require('./banco-prueba.cjs')(async({start,ev,assert,p,key})=>{
 await start()
 const datos=await ev(()=>{
  const t=test,h=t.player,r=h.root,pos=r.position,u=pos.clone(),m=t.motion
  t.stop();t.audio.activar(false)
  const {min,max,abs,hypot,PI}=Math,n=x=>+x.toFixed(3)
  const media=a=>a.reduce((s,v)=>s+v,0)/a.length
  function pie(l){
   const puntos=[]
   for(const z of [-.086,.03,.156]){
    h.figura.suela(l,0,z,u)
    puntos.push({x:u.x,y:u.y-t.floorAt(u.x,u.z),z:u.z})
   }
   const y=min(...puntos.map(v=>v.y))
   const extremo=puntos[2].y-puntos[0].y
   const indice=abs(extremo)<.009?1:extremo<0?2:0
   return {puntos,y,indice,gira:abs(l.lastFoot.giro)>.01}
  }
  const vuelta=(a,b)=>1000*hypot(a.x-b.x,a.z-b.z)
  const tramos=[],giros=[]
  for(const hz of [30,60,120]){
   const sim=k=>t.sim(k,1/hz)
   const inicio=(x,z,a)=>{t.setKeys({});t.resetPose(x,z,a);sim(hz)}
   for(const [sitio,x,z,a,teclas] of [
    ['N5',239,250.59,-PI/2,{}],['Cuesta',183,378.84,-PI/2,{}],
    ['Paseo',314,532,PI/2,{KeyX:true}],['Carrera',314,532,PI/2,{ShiftLeft:true}]
   ]){
    inicio(x,z,a);t.setKeys({KeyW:true,...teclas});sim(hz)
    const origen=pos.clone(),toques=[],lados=[[],[]],anterior=[],abiertos=[]
    let hondo=0
    for(let i=0;i<4*hz;i++){
     sim(1);r.updateMatrixWorld(true)
     if(m.step)toques.push(m.step.side)
     for(const [j,l] of h.limbs.entries()){
      const q=pie(l),b=anterior[j]
      hondo=max(hondo,-q.y)
      if(!l.pin||q.y>.014||q.gira){
       if(abiertos[j]&&abiertos[j].i>0)lados[j].push(abiertos[j])
       abiertos[j]=null
      }else{
       const f=abiertos[j]??={i,pasos:0,plano:0,pico:0,rodadura:0,altura:0}
       if(f.pasos){
        const d=vuelta(b.puntos[q.indice],q.puntos[q.indice])
        if(q.indice===1&&b.indice===1)f.plano+=d
        else f.rodadura+=d
       }
       f.pasos++;f.pico=max(f.pico,1000*abs(q.y));f.altura+=abs(q.y)*1000
      }
      anterior[j]=q
     }
    }
    const porPie=lados.map((a,j)=>({
     lado:h.limbs[j].s<0?'izq':'der',apoyos:a.length,
     duracionMs:n(media(a.map(f=>1000*f.pasos/hz))),derivaMm:n(max(...a.map(f=>f.plano))),
     rodaduraMm:n(max(...a.map(f=>f.rodadura))),alturaMm:n(media(a.map(f=>f.altura/f.pasos))),
     picoMm:n(max(...a.map(f=>f.pico)))
    }))
    tramos.push({hz,sitio,metros:n(hypot(pos.x-origen.x,pos.z-origen.z)),golpes:toques.length,
     alternan:toques.every((s,i)=>i===0||s!==toques[i-1]),hundimientoMm:n(hondo*1000),porPie})
   }
   // Los pivotes voluntarios no computan como deriva en una recta.
   inicio(314,532,PI/2);t.setKeys({KeyW:true});sim(hz)
   t.setKeys({KeyS:true})
   let pivotes=0,punta=0,prev=[]
   for(let i=0;i<hz*.48;i++){
    sim(1);r.updateMatrixWorld(true)
    h.limbs.forEach((l,j)=>{
     const q=pie(l),b=prev[j]
     if(q.gira&&q.y<.015&&b&&b.y<.015){
      pivotes++
      punta=max(punta,vuelta(q.puntos[2],b.puntos[2]))
     }
     prev[j]=q
    })
   }
   const antes=pos.clone();t.sim(1,2.4)
   const salto=pos.distanceTo(antes),retoma=pos.x
   sim(hz);t.setKeys({});sim(hz)
   giros.push({hz,pivotes,puntaMm:n(punta),salto:n(salto),vuelta:n(retoma-pos.x),velocidad:m.speed})
  }
  return {tramos,giros}
 })
 fs.writeFileSync(path.join(dir,'apoyos.json'),JSON.stringify(datos,null,2))
 console.log(JSON.stringify(datos))
 for(const sitio of new Set(datos.tramos.map(s=>s.sitio))){
  const lista=datos.tramos.filter(s=>s.sitio===sitio)
  for(const s of lista){
   const [a,b]=s.porPie
   assert(s.alternan&&s.golpes>=8&&s.hundimientoMm<16,JSON.stringify(s))
   assert(Math.abs(s.metros-lista[1].metros)<.025&&Math.abs(s.golpes-lista[1].golpes)<=1,JSON.stringify(s))
   assert(Math.abs(a.duracionMs-b.duracionMs)<40,JSON.stringify(s))
   for(const l of s.porPie)assert(l.apoyos>=3&&l.alturaMm<9&&l.derivaMm<6,JSON.stringify(s))
  }
 }
 for(const g of datos.giros)assert(g.pivotes>0&&g.salto<.19&&g.vuelta>2&&g.vuelta<2.6&&g.velocidad<.01,JSON.stringify(g))
 await key('Escape')
 const pausa=await ev(()=>{
  const t=test,p=t.player.root.position,origen=p.clone()
  t.setKeys({KeyW:true});t.sim(300,1/30)
  return [origen.distanceTo(p),document.body.dataset.panel]
 })
 assert.deepEqual(pausa,[0,'menu']);await key('Escape')
 await p.keyboard.down('w')
 const avance=await ev(()=>{const t=test,p=t.player.root.position,x=p.clone();t.sim(60,1/60);return p.distanceTo(x)})
 await p.keyboard.up('w');assert(avance>1.55)
 // En la piscina se pisa la piedra que la corona, no la solera de debajo: agua, piedra y solera.
 assert.deepEqual(await ev(()=>[427.5,428,428.8].map(z=>+test.floorAt(262,z).toFixed(3))),[-.675,.241,.155])
 // La sombra bajo los pies oscurece el suelo y deja el lienzo opaco: por un hueco asomaría la página.
 const sombra=await ev(()=>{
  const t=test,q=t.player.root.position,gl=t.renderer.getContext(),b=new Uint8Array(4)
  t.setKeys({});t.resetPose(314,532,Math.PI/2);t.sim(30,1/60)
  const lee=visible=>{
   t.shadow.visible=visible;t.shot([q.x-2.1,q.y+1.3,q.z],[q.x,q.y+.3,q.z],40)
   const v=q.clone();v.z+=.21;v.project(t.camera)
   gl.readPixels((v.x+1)/2*gl.drawingBufferWidth|0,(v.y+1)/2*gl.drawingBufferHeight|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b)
   return [b[0]+b[1]+b[2],b[3]]
  }
  return {con:lee(true),sin:lee(false)}
 })
 assert(sombra.con[1]===255&&sombra.con[0]<sombra.sin[0]-12,JSON.stringify(sombra))
 console.log('Sombra de contacto:',JSON.stringify(sombra))
 console.log('OK · por pie, 30/60/120 Hz, giro, pausa de diez segundos y vuelta al control')
},{width:960,height:540,html:process.env.MOTOR||'test.html'})
