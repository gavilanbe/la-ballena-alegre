import * as T from 'three'
import {crearPaseantes} from './paseantes.js'
import {contact} from './mundo.js'
import {floorAt,clamp} from './fisica.js'
const {cos,sin,PI}=Math
// Una mota redonda y sin borde: de cerca, un punto a secas se ve cuadrado.
function polen(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ffffffd0');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,32,32);return new T.CanvasTexture(c)}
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
 const m=new T.Object3D()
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
 const motes=new Float32Array(276)
 for(let i=0;i<motes.length;i++)motes[i]=(Math.random()-.5)*(i%3===1?6:38)
 const speck=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(motes,3)),new T.PointsMaterial({color:'#fff2b0',size:.042,map:polen(),transparent:true,opacity:.8,depthWrite:false}))
 scene.add(speck)
 function update(t,dt,camera,p,yaw,action,swim,phase){
 const friend=paseantes(t,dt,camera,p,action)
 let kick=action?.type==='goal'?clamp((action.t-.32)/1.49,0,1):0
 ball.position.set(555-4.81*kick,.342+Math.sin(kick*PI)*4.16,43-30*kick)
 ball.rotation.x=-kick*63;ballShadow.position.set(ball.position.x,.126,ball.position.z)
 speck.position.set(p.x+cos(t*.29),3+sin(t*.4),p.z+sin(t*.2));speck.visible=p.z>146&&p.z<375
 return friend
 }
 update.campers=paseantes.campers
 update.tesoros=[]
 return update
}
