import * as T from 'three'
import {crearPaseantes} from './paseantes.js'
import {contact} from './mundo.js'
import {floorAt,clamp} from './fisica.js'
const {cos,sin,PI}=Math
export function vida(scene){
 const say=[
 '¿Has visto la ballena del otro lado de la torre? Dale la vuelta. Desde aquí solo se ve una.',
 'Trae la bici hasta la barrera y luego seguimos a pie. El mapa está junto a las motos.',
 '¡Mira, la fuente! Al otro lado del asfalto verás la flecha azul de N5, junto al seto.',
 'Huele a pan. Voy a por la barra antes de que se haga cola en la tienda.',
 'A ver si encuentras la piña junto a la caravana del camino de poniente.',
 'Para quitar la arena me gustan las duchas blancas. ¡Parecen caracolas!',
 'En cuanto suene la música subimos al escenario. Hoy bailas tú también.',
 'He dado tres vueltas al tobogán. ¡No hay quien me saque del agua!',
 'Desde la punta del espigón puedes ver la playa entera.',
 'Detrás de los columpios se ven las casitas. Ahí dormimos nosotros.',
 '¿Una partida? La pelota del campo de fútbol está más al norte.',
 'Cuando el sol se ponga naranja, haz una foto desde la arena. Mañana nos vamos.',
 'Me he dejado las gafas de nadar en la tumbona. Son las de la cinta amarilla.',
 'Mi madre está en la lavandería y me ha dicho que la espere aquí.',
 'Esta tarde vamos a las máquinas, por el lado de Jonás.',
 'Hoy toca comer en la terraza. Si vas al autoservicio, guárdame una silla.',
 'La última vez que pasamos por aquí me dejaron levantar la barrera.',
 '¡Por aquí se dan unas vueltas estupendas! Ojo con el tobogán.',
 'Si llego al otro lado sin parar, me debes un helado.',
 '¡Está buenísima! Mira cuántos veleros hay hoy.',
 'La nuestra es la casita que tiene unas flores junto a la puerta.',
 'De vuelta de los lavabos siempre me despisto entre tantos pinos.',
 '¿Ves los tejados redondos? Mi hermano los cuenta cada vez que pasamos.',
 '¿Qué te pongo? Acabo de meter los refrescos en la nevera.'
 ]
 const paseantes=crearPaseantes(scene,say)
 // Pequeños objetos que se recogen.
 const picked=[],m=new T.Object3D(),color=new T.Color()
 const shell=new T.IcosahedronGeometry(1,0),shellMat=new T.MeshStandardMaterial({flatShading:true})
 // Una valva de vieira, esmaltada por dentro y con costillas al exterior.
 // El tesoro de la bolsa es en cambio una caracola espiral rosada.
 function vieira(){
  const p=[],tintes=[]
  const perfil=(j,k,signo)=>{
   let a=(j-22)*.0519,u=k/6,r=.537*u
   const cresta=.5-.5*cos(j*PI*.5)
   const cola=.92+.085*cos(a*1.969)+.038*cresta
   return [sin(a)*r*cola,cos(a)*r*cola-.201,signo*(.036+.113*sin(u*PI))*(1-.89*a*a*.56)*(.27+.77*u)+cresta*.046*u]
  }
  function cara(t,a,b,c){
   p.push(...a,...b,...c)
   color.setHex(t)
   for(let j=0;j<3;j++)tintes.push(color.r,color.g,color.b)
  }
  for(let j=0;j<44;j++){
   for(let signo of [-1,1])for(let k=0;k<6;k++){
    const a=perfil(j,k,signo),b=perfil(j+1,k,signo),c=perfil(j+1,k+1,signo),d=perfil(j,k+1,signo)
    const tintes=signo===1?[0xc46b40,0xffa456,0xffd498,0xffefcb]:[0xf9dfbf,0xffefdd,0xfff6e5,0xf5c1a8]
    const tinta=k===5?0xffe6c6:k===1?0xf9a05f:tintes[j%4]
    cara(tinta,a,b,c);cara(tinta,a,c,d)
   }
   const a=perfil(j,6,1),b=perfil(j+1,6,1),c=perfil(j+1,6,-1),d=perfil(j,6,-1)
   cara(0xd27553,a,b,c);cara(0xd27553,a,c,d)
  }
  for(let j of [0,44])for(let k=0;k<6;k++){
   const a=perfil(j,k,1),b=perfil(j,k,-1),c=perfil(j,k+1,-1),d=perfil(j,k+1,1)
   cara(0xe1825b,a,b,c);cara(0xffc48b,a,c,d)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(tintes,3));geo.computeVertexNormals()
  const concha=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.36,vertexColors:true,side:T.DoubleSide}))
  concha.name='El rumor de las olas · vieira'
  return concha
 }
 function prize(x,z,type){
 const obj=type?vieira():new T.InstancedMesh(shell,shellMat,27)
 scene.add(obj);obj.position.set(x,floorAt(x,z)+.22,z)
 if(!type){
  for(let j=0;j<obj.count;j++){
   obj.setColorAt(j,color.setHex([0x92502c,0xcc7633,0x743c26][j%3]))
   let a=j*2.4,r=Math.sin(.21+.106*j)*.14;m.position.set(cos(a)*r,j*.019-.24,sin(a)*r);m.rotation.set(.21,a,.48);m.scale.set(.109,.13,.115)
   m.updateMatrix();obj.setMatrixAt(j,m.matrix)
  }
  obj.computeBoundingSphere()
 }
 obj.userData.base=obj.position.y+.27;picked.push(obj)
 }
 prize(347,539,true);prize(78.1,262.47,false)
 const ball=new T.Mesh(new T.IcosahedronGeometry(.26,1),new T.MeshStandardMaterial({color:0xfff6cf,flatShading:true}))
 scene.add(ball)
 const black=new T.MeshLambertMaterial({color:0x1e4758})
 const panels=new T.InstancedMesh(new T.CircleGeometry(.076,5),black,12)
 m.scale.setScalar(1)
 for(let i=0;i<12;i++){
 const a=i*2.399,y=i/6-.93,r=Math.sqrt(1-y*y)
 m.position.set(cos(a)*r,y,sin(a)*r).multiplyScalar(.251)
 m.lookAt(m.position.x*2,m.position.y*2,m.position.z*2)
 m.updateMatrix();panels.setMatrixAt(i,m.matrix)
 }
 ball.add(panels)
 const ballShadow=contact(scene,.47)
 const stream=new T.Mesh(new T.CylinderGeometry(.02,.046,1,7),new T.MeshBasicMaterial({color:'#84e6f4',transparent:true,opacity:.77}));scene.add(stream)
 const motes=new Float32Array(276)
 for(let i=0;i<motes.length;i++)motes[i]=(Math.random()-.5)*(i%3===1?6:38)
 const speck=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(motes,3)),new T.PointsMaterial({color:'#fff2b0',size:.032,transparent:true,opacity:.73,depthWrite:false}))
 scene.add(speck)
 const gotas=new T.InstancedMesh(new T.IcosahedronGeometry(.012,0),stream.material,13)
 gotas.frustumCulled=false;scene.add(gotas)
 function update(t,dt,camera,p,yaw,action,swim,phase){
 const friend=paseantes(t,dt,camera,p,action)
 for(let i=0;i<picked.length;i++){
  const r=picked[i]
  r.rotation.y=t*1.1;r.position.y=r.userData.base+.081*sin(t*3)
  r.visible=!action?.historia&&p.distanceToSquared(r.position)<60*60&&action?.prize!==i
 }
 let kick=action?.type==='goal'?clamp((action.t-.32)/1.49,0,1):0
 ball.position.set(555-4.81*kick,.342+Math.sin(kick*PI)*4.16,43-30*kick)
 ball.rotation.x=-kick*63;ballShadow.position.set(ball.position.x,.126,ball.position.z)
 stream.visible=action?.type==='water'
 const mojado=scene.userData.humedad
 if(mojado){
  const bebe=stream.visible&&action.fountain[0]===247.45
  mojado.value+=((bebe?1:0)-mojado.value)*(1-Math.exp(-dt*(bebe?2.36:.213)))
 }
 gotas.visible=stream.visible
 if(stream.visible){let [x,z,a]=action.fountain;let y=x===247.45?.115:.27
 for(let j=0;j<13;j++){
  const u=(t*4.02+.713*j)%1,d=.027+u*(.043+.028*sin(j*.39))
  m.position.set(d*sin(j*2.4)+x-.403*sin(a),y+.229+.318*u*(1-u),z+.403*cos(a)+d*cos(j*2.4));m.scale.setScalar(1-.51*u);m.updateMatrix();gotas.setMatrixAt(j,m.matrix)
 }
 gotas.instanceMatrix.needsUpdate=true
 stream.position.set(x-.403*sin(a),y+.51,z+.403*cos(a));stream.scale.y=.571+sin(t*39)*.039}
 speck.position.set(p.x+cos(t*.29),3+sin(t*.4),p.z+sin(t*.2));speck.visible=p.z>146&&p.z<375
 return friend
 }
 update.campers=paseantes.campers
 update.tesoros=picked
 return update
}
