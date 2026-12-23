// Recorridos completos y cancelaciones sobre la misma escena usada al jugar.
require('./banco-prueba.cjs')(async({start,ev,assert})=>{
 await start()
 const datos=await ev(()=>{
  const t=test,h=t.player,m=t.motion,p=h.root.position,v=p.clone(),meta=p.clone()
  const {min,max,sin,cos,hypot,PI,abs}=Math
  const errores=[],bici=[],agua=[],parque=[],paso=n=>t.sim(n,1/60)
  const comprobar=(ok,...args)=>{if(!ok)errores.push(args)}
  const libres=()=>h.limbs.every(l=>l.palma.geometry===l.punos.libre)
  const valida=()=>t.get().ground&&abs(p.y-t.floorAt(p.x,p.z))<.015
  const limpiar=(x,z,a)=>{t.setKeys({});t.resetPose(x,z,a);paso(32)}
  t.partida.bici=true
  t.audio.activar(false)
  const pedal=h.bici
  for(const a of [0,PI]){
   limpiar(180,378.84,a);t.alternarBici();paso(55)
   const lado=m.pieBici,l=h.limbs.find(l=>l.s===lado)
   const ladoAlto=Math.sign(t.floorAt(p.x+.27*cos(a),p.z)-t.floorAt(p.x-.27*cos(a),p.z))
   comprobar(lado===ladoAlto,'lado',a,lado,ladoAlto)
   t.alternarBici()
   let mano=0,apoyo=0,mirada=0,cruce=0
   for(let i=0;i<58;i++){
    paso(1);h.root.updateMatrixWorld(true)
    if(i<21){
     pedal.userData.contacto(l.s,v,meta)
     pedal.updateWorldMatrix(true,false);meta.add(v.set(0,.026,-.036).applyAxisAngle(new v.constructor(0,1,0),pedal.userData.giro)).applyMatrix4(pedal.matrixWorld)
     mano=max(mano,l.wrist.getWorldPosition(v).distanceTo(meta))
     apoyo=max(apoyo,abs(l.sole.y-t.floorAt(l.sole.x,l.sole.z)))
    }
    const giro=abs(h.head.rotation.y)
    if(i<10)mirada=max(mirada,giro)
    if(i>10&&i<32)cruce=max(cruce,h.limbs[+(lado<0)].sole.y-p.y)
   }
   comprobar(libres()&&valida()&&pedal.visible&&t.suelta.de_pie&&t.suelta.distancia(p)<.8&&mirada>.6&&cruce>.09,'desmontar',a,mirada,cruce)
   comprobar(mano<.005&&apoyo<.006,'apoyo bici',lado,mano,apoyo)
   bici.push({lado,mano,apoyo,mirada,cruce})
   t.alternarBici();paso(7);t.alternarBici();paso(8);t.alternarBici();paso(65)
   comprobar(t.pedalea&&pedal.visible&&h.limbs.every(l=>l.palma.geometry===l.punos.bici),'remontar',lado)
   t.alternarBici();paso(56)
  }
  for(const s of [-1,1]){
   limpiar(s===-1?195:170,378.84,PI*.5*s);t.alternarBici();paso(38)
   t.setKeys({KeyW:true})
   let esfuerzo=0,bajada=0,izq=0,der=0
   for(let i=0;i<180;i++){
    paso(1);esfuerzo=max(esfuerzo,m.esfuerzo);bajada=max(bajada,m.descenso)
    izq=min(izq,m.alternancia);der=max(der,m.alternancia)
   }
   comprobar(s===-1?esfuerzo>.5&&izq<-.4&&der>.4:bajada>.45,'pendiente',s)
   bici.push({s,esfuerzo,bajada,izq,der})
  }
  const iniciar=e=>{
   t.act(e)
   for(let j=0;j<230&&t.accion()?.type==='route';j++)paso(1)
   comprobar(t.accion()?.type===e.type,'inicio',e.label)
  }
  for(const salir of [false,true]){
   const e=t.events.find(o=>o.type==='ladder'&&!!o.sale===salir)
   const [x,z]=e.lado(salir?-.94:.94),[xx,zz]=e.lado(1)
   limpiar(x,z,Math.atan2(xx-x,zz-z))
   iniciar(e);paso(55);t.act();paso(36)
   comprobar(!t.accion()&&t.get().swim===salir&&valida(),'cancelar escalera',salir)
   iniciar(e)
   let frio=0,equilibrio=0,limpiarLente=0,contactos=0
   for(let j=0;j<249;j++){
    paso(1)
    const n=m.nado
    frio=max(frio,n.frio);equilibrio=max(equilibrio,n.recuperar);limpiarLente=max(limpiarLente,n.limpiar)
    if(n.limpiar>.99){
     const l=h.limbs[0]
     h.root.updateMatrixWorld(true)
     h.head.worldToLocal(v.set(0,.005,.093).applyMatrix4(l.wrist.matrixWorld))
     if(abs(v.y-.157)<.036&&abs(v.x+.108)<.092&&abs(v.z-.289)<.05)contactos++
    }
   }
   comprobar(!t.accion()&&t.get().swim!==salir&&valida(),'escalera',salir)
   comprobar(salir?equilibrio>.99&&contactos>13&&libres():frio>.99,'agua',salir)
   agua.push({salir,frio,equilibrio,limpiarLente,contactos})
  }
  for(const hz of [60,24]){
   limpiar(251.63,422.3,PI/2+.062)
   for(const lado of [-1,1]){
    const e=t.events.find(o=>o.type==='largo'&&o.lado===lado)
    iniciar(e);paso(36);t.act();paso(28)
    comprobar(!t.accion()&&t.get().swim&&m.nado.flecha===0,'cancelar largo',lado)
    iniciar(e)
    let flecha=0,brazadas=0,aire=0,anterior=0,impulso=0,viraje=0,vel=0
    for(let i=0;i<hz*16&&t.accion();i++){
     t.sim(1,1/hz)
     const n=m.nado
     if(n.brazo){
      comprobar(n.brazo!==anterior&&hypot(n.x-p.x,n.z-p.z)<1,'estela',i,hz)
      anterior=n.brazo;brazadas++
     }
     aire=max(aire,n.aire);flecha=max(flecha,n.flecha);impulso=max(impulso,n.impulso)
     viraje=max(viraje,n.vuelta);vel=max(vel,m.speed)
    }
    comprobar(!t.accion()&&t.get().swim&&sin(t.get().bearing)*lado>.98,'extremo',lado)
    comprobar(viraje>.99&&flecha>.99&&impulso>.99&&aire>.93&&brazadas>=10,'nado',hz,lado)
    agua.push({hz,lado,impulso,flecha,aire,brazadas,viraje,vel})
   }
  }
  for(const id of ['azul','bola','bolaB','rojo','levante','levanteB']){
   const e=t.events.find(o=>o.ride?.id===id),r=e.ride,columpio=r.tipo==='columpio'
   const entrada=()=>{limpiar(e.x,e.z,r.yaw);if(t.get().banador)t.ropa();paso(18);iniciar(e)}
   for(const cancelar of [true,false]){
    entrada()
    let tocado=false,primera=0,segunda=0,impulso=0,flexion=0,asomar=0,agachar=0,mano=0,inicio=0,final=0
    const manos=h.limbs
    for(let i=0;i<2400&&t.accion();i++){
     const a=t.accion()
     const pide=a.muestra||{}
     if(columpio){
      t.setKeys(pide.ahora?{Space:true}:{})
      if(!tocado&&a.reloj>9){t.setKeys({});t.runOtra();tocado=true}
     }else if(r.casa&&!asomar){if(pide.otra==='Asomarse'){t.runOtra();tocado=true}}
     else if(['Bajar por el palo','Lanzarse'].includes(pide.mando)||pide.mando==='Seguir'&&asomar>.999){t.jump();t.release();tocado=true}
     paso(1)
     const q=a.muestra
     if(!q)continue
     if(q.derecha>.75&&!primera)primera=i
     if(q.izquierda>.75&&!segunda)segunda=i
     impulso=max(impulso,q.empujar||0);flexion=max(flexion,q.amortigua||0)
     asomar=max(asomar,q.ventana||0);agachar=max(agachar,q.agacharse||0)
     if(columpio&&a.reloj>1.3){
      if(a.reloj<3)inicio=max(inicio,abs(q.inclina||0))
      else final=max(final,abs(q.inclina||0))
     }
     if(q.palma>.999||q.derecha>.999&&q.izquierda>.999&&q.bajada<.94||q.ventana>.999||columpio&&q.seatMix>.999&&!q.aire){
      h.root.updateMatrixWorld(true)
      for(const l of manos){
       h.root.children[0].worldToLocal(l.wrist.getWorldPosition(v))
       if(q.palma)meta.set(l.s*.236,.067+.056*(q.empujar||0),-.037-.098*(q.empujar||0))
       else if(q.palo)meta.set(l.s*.068,.757+.067*l.s-.031*sin(PI*q.bajada),.261)
       else if(columpio)meta.set(l.s*.273,.484+.033*l.s,-.151)
       else if(l.s>0)meta.set(.214,.536,.258)
       else continue
       mano=max(mano,v.distanceTo(meta))
      }
     }
     if(cancelar&&(q.palma>.999||q.agarre>.99||q.ventana>.99||columpio&&a.reloj>2.21)){t.act();break}
    }
    // Cancelar es bajarse: se frena o se desciende antes de devolver el mando.
    for(let i=0;i<1500&&t.accion();i++)paso(1)
    paso(38)
    const a=t.get().bearing
    const libre=!t.resolve({x:p.x+.27*sin(a),z:p.z+.27*cos(a)},p.y,.29)
    comprobar(!t.accion()&&valida()&&libres()&&libre,'salida',id,cancelar,libre)
    if(cancelar)continue
    comprobar(tocado,'acción',id)
    if(id==='azul')comprobar(impulso>.98,'impulso')
    if(r.tipo==='trepador')comprobar(primera>0&&primera<segunda&&flexion>.96,'poste',id)
    if(r.casa)comprobar(agachar>.98&&asomar>.98,'ventana')
    if(columpio)comprobar(final>1&&final>inicio&&t.partida.saltos?.[id]>200,'amplitud y salto',id,inicio,final,t.partida.saltos?.[id])
    comprobar(mano<.008,'agarre',id,mano)
    parque.push({id,primera,segunda,impulso,flexion,agachar,asomar,inicio,final,mano})
   }
  }
  return {errores,agua,bici,parque}
 })
 for(const [k,v] of Object.entries(datos))console.log(k,JSON.stringify(v,(_,n)=>typeof n==='number'?+n.toFixed(5):n))
 assert.deepEqual(datos.errores,[])
 console.log('OK · bici, escalerilla, largos, Poniente, Levante y salidas')
})
