import {pendiente} from './relieve.js'
import * as T from 'three'
import {crearBici,geometriaAccesorio} from './bici.js'
import {floorAt} from './fisica.js'

export const rutas=[
 {id:'brisa',nombre:'Brisa hacia el mar',descripcion:'Desde N5, sigue la avenida hacia el mar. Gira a la izquierda al llegar al paseo y busca el paso a la playa.',
  zona:20,x:246.5,z:265,yaw:Math.atan2(1.5,12),tiempo:69,oro:36,
  puntos:[[248,277],[253,287],[264.7,305],[274,322],[281,339],[285.86,355.4],[289.94,366.6],[290,382.4],[290,396.8],[293.8,401],[316,400.8],[338,400.5],[365,401],[391.65,401.5],[391,420],[387,443],[387,463],[387,484]]},
 {id:'poniente',nombre:'Curvas de Poniente',descripcion:'Cruza las parcelas, baja por el camino curvo y rodea los pinos de poniente. Frena antes de cada cruce.',
  zona:4,x:67,z:260.9,yaw:Math.atan2(32,.7),tiempo:144,oro:72,
  puntos:[[82.5,261.3],[99,261.6],[99.6,287.3],[100.5,311.83],[110.90,321.3],[119.3,332.7],[124.9,342.5],[126.9,357.7],[126.9,380.4],[127.9,403],[104,403],[78,403],[55,402.9],[31.8,402.5],[32.4,418.4],[35.8,427.4],[48,445],[56,450.9],[79,451.9],[105,451.4],[129,451.2],[153,451.1],[153.36,426.7],[154.2,403.5],[155.4,378],[154.7,358.3],[152.54,327],[152.15,307.4],[162,309],[179,306.2],[201,306]]},
 {id:'arena',nombre:'Eslalon en la arena',descripcion:'Serpentea entre las sombrillas hacia poniente. Da media vuelta y regresa junto a las olas.',
  zona:13,x:376,z:503,yaw:Math.atan2(-19,5),tiempo:122,oro:59,
  puntos:[[357,508],[335,498],[314,507],[293,486],[268,502],[244,490],[224,499],[203,490],[185,498],[167,506],[168,521],[182,532],[204,524],[226,535],[250,520],[275,535],[290,516],[317,524],[332,505],[365,534],[397,513]]}
]
// FIN de recorridos. Las zonas corresponden a los destinos del plano.
// Las curvas se ensayan con radio de giro 2,2 m y radio de bici 0,43 m.

const {PI,sin,cos,hypot,atan2,abs,min,max}=Math
const agua=0x04caba,oscuro=0x075667,tinta=0x15344a,sol=0xffce33,coral=0xff5947,crema=0xfff9df
const modulo=a=>atan2(sin(a),cos(a))

// Reunir los componentes por objeto animado. El color incluye un sombreado
// suave para mantener el contraste al pasar de la sombra del pinar al sol.
function dibujo(){
 const p=[],col=[],indices=[],rgb=new T.Color()
 function v(x,y,z,c,l=1){
  const n=p.length/3
  p.push(x,y,z);rgb.set(c);col.push(rgb.r*l,rgb.g*l,rgb.b*l)
  return n
 }
 function plano(a,b,c,d,h){
  const n=v(...a,h);v(...b,h);v(...c,h);v(...d,h)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function pieza(g,c,x,y,z,rot=0){
  if(rot)g.rotateZ(rot)
  const {position:a,normal:b}=g.attributes,n=p.length/3
  for(let i=0;i<a.count;i++){
   const k=.78+.21*b.getY(i)+.07*b.getX(i)
   v(x+a.getX(i),y+a.getY(i),z+a.getZ(i),c,k)
  }
  for(const i of g.index.array)indices.push(i+n)
  g.dispose()
 }
 function cubo(x,y,z,w,h,d,c,rot){pieza(new T.BoxGeometry(w,h,d),c,x,y,z,rot)}
 function arco(inicio,fin,r,grosor,c){
  const pasos=Math.ceil((fin-inicio)*19),lados=10
  for(let i=0;i<=pasos;i++){
   const a=inicio+(fin-inicio)*i/pasos
   for(let j=0;j<lados;j++){
    const b=j*2*PI/lados,rr=r+grosor*cos(b)
    const n=v(rr*cos(a),rr*sin(a),grosor*sin(b),c,.81+.18*sin(a)*cos(b)+.083*cos(b))
    const k=j===lados-1?n-j:n+1
    if(i>0)indices.push(n-lados,k-lados,n,k-lados,k,n)
   }
  }
 }
 function geometria(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(indices);g.computeBoundingSphere()
  return g
 }
 return {geometria,cubo,arco,plano,pieza}
}

function puerta(tipo){
 const g=dibujo(),meta=tipo===2,anuncio=tipo===0
 const r=1.844,a=-.68,b=PI-a
 if(anuncio){
  g.arco(a,b,r,.054,0x68e8de)
  g.arco(a,b,r+.071,.019,crema)
 }else{
  g.arco(a,b,r+.121,.032,oscuro)
  g.arco(a,b,r-.121,.038,crema)
  g.arco(a,b,r-.078,.048,agua)
  for(let j=0;j<36;j++){
   const i=min(j,35-j)
   const c=meta?(j%2?tinta:crema):i<2?coral:i<6?(i%2?crema:sol):i>14?sol:agua
   g.arco(a+(b-a)*j/36,a+(b-a)*(j+1)/36,r,.117,c)
  }
  for(let s of [-1,1]){
   g.cubo(s*1.52,-1.029,0,.341,.174,.391,oscuro)
   g.cubo(s*1.52,-.939,0,.333,.066,.379,sol)
  }
 }
 return g.geometria()
}
function estandartes(meta){
 const g=dibujo()
 for(let s of [-1,1]){
  const x=s*1.578
  g.cubo(x,.078,0,.363,.156,.38,oscuro)
  g.cubo(x,.171,0,.228,.057,.256,sol)
  g.cubo(x,1.31,0,.067,2.351,.067,crema)
  for(let j=0;j<5;j++)g.cubo(x,.33+j*.23,0,.071,.104,.071,j%2?coral:agua)
  g.pieza(new T.SphereGeometry(.078,8,6),sol,x,2.527,0)
  // Cuadros cosidos a una tela ondulada, con tira de color en el borde.
  for(let i=0;i<7;i++){
   const esquina=(j,k)=>[x+s*j*.129,2.393-.135*k-.067*j/7+.028*sin(j*.92),.107*sin(j*.93)]
   for(let k=0;k<4;k++){
    const c=i===6?(meta?sol:coral):(i+k)%2?tinta:crema
    g.plano(esquina(i,k),esquina(i+1,k),esquina(i+1,k+1),esquina(i,k+1),c)
   }
  }
 }
 for(let i=0;i<14;i++)for(let j=0;j<2;j++){
  const x=(i-7)*.223,z=(j-1)*.223,y=.032
  g.plano([x,y,z],[x+.223,y,z],[x+.223,y,z+.223],[x,y,z+.223],(i+j)%2?tinta:crema)
 }
 for(const s of [-1,1])g.cubo(0,.026,s*.267,3.124,.016,.076,meta?sol:coral)
 return g.geometria()
}
function cartel(marca){
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 const salida=typeof marca==='string'
 cv.width=salida?768:256;cv.height=256
 function pastilla(x,y,w,h,r,c){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 }
 if(salida){
  pastilla(7,48,754,196,67,'#104351')
  pastilla(7,38,754,196,67,'#fff9df')
  pastilla(17,48,734,176,57,'#086474')
  pastilla(239,4,290,80,40,'#ffcb36')
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#15344a';g.font='900 48px Arial';g.fillText('SALIDA',384,47)
  g.fillStyle='#fff9df';g.font='900 60px Arial';g.fillText(marca,384,146,667)
 }else{
  function disco(y,r,c){g.fillStyle=c;g.beginPath();g.arc(128,y,r,0,2*PI);g.fill()}
  disco(134,117,'#0b5867');disco(124,117,'#fff9df');disco(124,101,marca===3?'#ff6348':'#ffce32')
  g.translate(128,124);g.lineCap='round';g.lineJoin='round'
  if(marca===3){
   g.strokeStyle='#fff9df';g.lineWidth=12;g.beginPath();g.moveTo(-44,53);g.lineTo(-44,-57);g.stroke()
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    g.fillStyle=(j+k)%2?'#15344a':'#fff9df';g.fillRect(-39+20*j,-51+20*k,21,21)
   }
  }else{
   // La cámara mira hacia +Z. Un giro positivo lleva a la izquierda.
   g.rotate(-marca*PI/4);g.strokeStyle='#124354';g.lineWidth=29
   g.beginPath();g.moveTo(0,49);g.lineTo(0,-46);g.moveTo(-49,-6);g.lineTo(0,-56);g.lineTo(49,-6);g.stroke()
  }
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map:tex,depthWrite:false,alphaTest:.1})
}

function preparar(ruta){
 let x=ruta.x,z=ruta.z
 const res=[]
 for(let i=0;i<ruta.puntos.length;i++){
  const [u,v]=ruta.puntos[i],q=ruta.puntos[i+1],yaw=atan2(u-x,v-z)
  const cambio=q?modulo(atan2(q[0]-u,q[1]-v)-yaw):0
  const orientacion=yaw+cambio*.5
  const d=hypot(u-x,v-z),n=Math.max(1,Math.floor(d/4.86)),marcas=[]
  for(let j=0;j<n;j++){
   const a=(j+.5)/n,X=x+(u-x)*a,Z=z+(v-z)*a
   marcas.push([X,floorAt(X,Z)+.063,Z,yaw])
  }
  const giro=q?abs(cambio)<.32?0:Math.sign(cambio)*(abs(cambio)<1.07?1:2):3
  res.push({x:u,y:floorAt(u,v),z:v,yaw:orientacion,s:sin(orientacion),c:cos(orientacion),marcas,giro})
  x=u;z=v
 }
 return res
}
// Réplica muy ligera. Sólo se crea si hay una vuelta guardada para esa prueba.
function sombraVuelta(grupo){
 const bici=crearBici(undefined,{sencilla:true})
 const ciclista=geometriaAccesorio('Silueta en bici',({bola,tubo})=>{
  bola(sol,0,1.235,.06,.285,.277,.267);bola(sol,0,1.393,.063,.409,.058,.406)
  bola(sol,0,1.49,.045,.276,.127,.258);bola(sol,0,.762,-.06,.185,.268,.181)
  for(const s of [-1,1]){
   tubo(sol,.057,[s*.165,.894,-.034],[s*.222,.779,.272])
   tubo(sol,.072,[s*.094,.59,-.085],[s*.134,.455,.154])
   tubo(sol,.053,[s*.134,.455,.154],[s*.135,.297,.049])
  }
 })
 bici.add(new T.Mesh(ciclista))
 // De aire: teñida por dentro y clara en el contorno. Una pasada previa, solo de profundidad, evita que
 // unas piezas se vean a través de otras.
 const mate=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,color:0x12b5bd}),hondo=new T.MeshBasicMaterial({transparent:true,colorWrite:false})
 mate.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNf,vVf;').replace('#include <project_vertex>','#include <project_vertex>\nvVf=-mvPosition.xyz;vNf=normalMatrix*normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vNf,vVf;').replace('#include <opaque_fragment>','float borde=pow(1.-abs(dot(normalize(vNf),normalize(vVf))),1.7);outgoingLight=mix(outgoingLight,vec3(.93,1.,.98),smoothstep(.12,.72,borde));diffuseColor.a=min(1.,diffuseColor.a*(.62+2.1*borde));\n#include <opaque_fragment>')
 }
 const piezas=[];bici.traverse(m=>{if(m.isMesh)piezas.push(m)})
 for(const m of piezas){m.material=mate;m.castShadow=false;m.renderOrder=31;const q=new T.Mesh(m.geometry,hondo);q.renderOrder=30;q.castShadow=false;m.add(q)}
 grupo.add(bici)
 let anterior=null,j=0,lado=0,brilla=0
 return function correr(a,p,dt){
  const lista=a?.mejor?.huella
  if(!a?.fantasma||!lista?.length){bici.visible=false;return}
  if(anterior!==a){anterior=a;j=0;lado=brilla=0}
  const reloj=a.tiempo*100
  while(j+2<lista.length&&lista[j+1][0]<reloj)j++
  const u=lista[j],v=lista[j+1]
  if(!v||reloj>v[0]){bici.visible=false;return}
  const k=min(1,max(0,(reloj-u[0])/max(.001,v[0]-u[0])))
  const x=(u[1]+(v[1]-u[1])*k)*.01,z=(u[2]+(v[2]-u[2])*k)*.01
  const d=hypot(x-p.x,z-p.z)
  // Adelantar, o que te adelante, se nota: `cruza` lo recoge quien pone los ruidos.
  if(d<7){const r=u[3]*.01,va=(x-p.x)*sin(r)+(z-p.z)*cos(r),l=va>.4?1:va<-.4?-1:0;if(l&&lado&&l!==lado){a.cruza=-l;brilla=1}if(l)lado=l}else lado=0
  brilla=max(0,brilla-dt*2.4)
  bici.visible=d>.82&&d<60&&v[0]-u[0]<180
  if(!bici.visible)return
  mate.opacity=min(.40,.30*(d-.82))+.35*brilla
  bici.position.set(x,floorAt(x,z),z);bici.rotation.set(-Math.atan(pendiente(x,z,sin(u[3]*.01),cos(u[3]*.01))),u[3]*.01+k*modulo((v[3]-u[3])*.01),0,"YXZ")
  bici.userData.montar(dt,{cadencia:hypot(v[1]-u[1],v[2]-u[2])/max(1,v[0]-u[0])},j===0)
 }
}
export function crearRally(scene){
 let sombra=null
 const grupo=new T.Group();grupo.name='Carreras de bicicleta';scene.add(grupo)
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 function pieza(geometria,mat=material){
  const m=new T.Mesh(geometria,mat);grupo.add(m);return m
 }
 function icono(material,w,h){
  const s=new T.Sprite(material);s.scale.set(w,h,1);grupo.add(s);return s
 }
 const inicio=estandartes(false),meta=pieza(estandartes(true))
 const salidas=rutas.map(r=>{
  const banderas=pieza(inicio),titulo=icono(cartel(r.nombre),3.29,1.097),y=floorAt(r.x,r.z)
  banderas.position.set(r.x,y,r.z);banderas.rotation.y=r.yaw
  titulo.position.set(r.x,y+3,r.z)
  return {r,banderas,titulo,y,aros:preparar(r)}
 })
 const arco=puerta(1),final=puerta(2),proximo=puerta(0)
 const activo=pieza(arco)
 const traslucido=material.clone()
 traslucido.transparent=true;traslucido.opacity=.65;traslucido.depthWrite=false
 const anuncio=pieza(proximo,traslucido)
 const iconos=[-2,-1,0,1,2,3].map(cartel),aviso=icono(iconos[2],.924,.924)
 const resplandor=pieza(arco,traslucido.clone())
 const centelleo=dibujo()
 for(let j=0;j<4;j++){
  const a=j*PI*.5
  centelleo.plano([0,0,0],[.04*cos(a)-.04*sin(a),.04*sin(a)+.04*cos(a),0],[.19*cos(a),.19*sin(a),0],
    [.04*cos(a)+.04*sin(a),.04*sin(a)-.04*cos(a),0],crema)
 }
 const brillo=centelleo.geometria(),luces=[pieza(brillo),pieza(brillo),pieza(brillo)]
 const flecha=dibujo()
 for(let s of [-1,1]){
  flecha.plano([0,0,.351],[s*.414,0,-.074],[s*.345,0,-.311],[0,0,.025],oscuro)
  flecha.plano([0,.007,.28],[s*.35,.007,-.074],[s*.319,.007,-.217],[0,.007,.096],crema)
 }
 const relleno=new T.InstancedMesh(flecha.geometria(),material,24)
 const papel=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),108)
 for(const parte of [relleno,papel]){
  parte.instanceMatrix.setUsage(T.DynamicDrawUsage);parte.frustumCulled=false;parte.count=0;grupo.add(parte)
 }
 const tr=new T.Object3D(),rgb=new T.Color(),colores=[agua,sol,coral,crema,0x36b8ff]
 const trozos=Array.from({length:108},(_,i)=>{
  papel.setColorAt(i,rgb.set(colores[i%5]))
  return {x:0,z:0,y:0,vx:0,vy:0,vz:0,vida:0}
 })
 // Se conserva el último aro unos instantes, también al terminar la carrera.
 let estallido=-2,cuantos=0,tiempo=0
 function celebrar(a,ultimo){
  estallido=0;tiempo=ultimo?1.26:.73;cuantos=ultimo?108:39
  resplandor.position.set(a.x,a.y+1.12,a.z);resplandor.rotation.y=a.yaw
  for(let i=0;i<cuantos;i++){
   const f=trozos[i],lado=i%2?1:-1,k=(i*2.399)%6.283
   f.x=a.x+lado*a.c*1.145;f.z=a.z-lado*a.s*1.145;f.y=a.y+.46+1.535*(.5+.5*sin(i*7.26))
   const u=lado*(-1.63+2.55*cos(k)),v=3.12+2.159*sin(k)
   f.vx=a.c*u+v*a.s;f.vz=v*a.c-u*a.s
   f.vy=(ultimo?6.91:4.71)+2.57*cos(k*8.15)
   f.vida=tiempo*(.68+.32*abs(sin(i*3.86)))
  }
 }
 function fiesta(dt){
  if(tiempo<=0||estallido>=tiempo){resplandor.visible=papel.visible=false;return}
  estallido+=dt
  const t=estallido,u=t/.346
  resplandor.visible=t>=0&&u<1
  if(resplandor.visible){
   resplandor.scale.setScalar(1+u*.396)
   resplandor.material.opacity=(1-u)**1.72*.92
  }
  papel.visible=t>=0&&t<tiempo
  if(!papel.visible)return
  let n=0
  for(let i=0;i<cuantos;i++){
   const f=trozos[i]
   if(t>f.vida)continue
   const y=f.y+t*(f.vy-t*6.92)
   if(y<.09)continue
   const s=min(1,(f.vida-t)*8)
   tr.position.set(f.x+t*f.vx,y,f.z+t*f.vz)
   tr.rotation.set(i-t*11.83,i*1.93+t*7.08,i*.72+t*13.4)
   tr.scale.set(.086*s,.169*s,.017*s)
   tr.updateMatrix();papel.setMatrixAt(n++,tr.matrix)
  }
  papel.count=n;papel.instanceMatrix.needsUpdate=true
 }
 function guiar(t,lista,id){
  let n=0
  for(let i=id;i<=id+1&&i<lista.length;i++)for(const [x,y,z,a] of lista[i].marcas){
   if(n>=24)break
   const k=.5+.5*sin(t*5-n*1.671)
   tr.position.set(x,y,z);tr.rotation.set(0,a,0)
   tr.scale.setScalar(i===id?.988+.233*k:.825)
   tr.updateMatrix();relleno.setMatrixAt(n,tr.matrix)
   if(i===id)rgb.set(sol).lerp(blanco,k*.72)
   else rgb.set(agua)
   relleno.setColorAt(n++,rgb)
  }
  relleno.count=n;relleno.instanceMatrix.needsUpdate=true
  if(n)relleno.instanceColor.needsUpdate=true
 }
 const blanco=new T.Color(0xffffff)
 let previa=null,ultimoId=-1,avisado=false,px=0,pz=0,hayPosicion=false
 function ocultar(){
  grupo.visible=false;hayPosicion=false;estallido=-2;tiempo=0;cuantos=0
 }
 grupo.visible=false
 function update(t,dt,p,visible,carrera,pasar){
  if(!visible){
   ocultar()
   if(!carrera){previa=null;ultimoId=-1;avisado=false}
   return
  }
  if(carrera?.fantasma&&carrera.mejor&&!sombra)sombra=sombraVuelta(grupo)
  sombra?.(carrera,p,dt)
  const ruta=carrera?.ruta,indice=carrera?.indice??-1
  let lista=null,haySalida=false
  for(const s of salidas){
   const r=s.r,esRuta=ruta?.id===r.id
   if(esRuta)lista=s.aros
   const d=(r.x-p.x)**2+(r.z-p.z)**2
   s.banderas.visible=(!ruta||esRuta&&indice===0)&&d<48**2
   s.titulo.visible=!ruta&&d<38**2
   if(s.titulo.visible)s.titulo.position.y=s.y+2.988+.105*sin(t*2.79)
   if(s.banderas.visible)haySalida=true
  }
  const salto=hayPosicion&&(p.x-px)**2+(p.z-pz)**2>100
  if(lista!==previa||indice!==ultimoId){
   avisado=false;hayPosicion=false
   if(lista&&indice===0&&lista!==previa){estallido=-2;tiempo=0}
   previa=lista;ultimoId=indice
  }
  if(carrera?.retorno){hayPosicion=false;carrera.retorno=false}
  if(salto){estallido=-2;tiempo=0;hayPosicion=false}
  const a=lista?.[indice]
  grupo.visible=!!a||haySalida||tiempo>estallido&&estallido>=0
  if(!grupo.visible)return
  fiesta(dt)
  activo.visible=aviso.visible=relleno.visible=!!a
  for(const m of luces)m.visible=!!a
  anuncio.visible=!!lista?.[indice+1]
  meta.visible=!!a&&a.giro===3
  if(!a)return
  if(meta.visible){meta.position.set(a.x,a.y,a.z);meta.rotation.y=a.yaw}
  activo.geometry=meta.visible?final:arco
  activo.position.set(a.x,a.y+1.12,a.z);activo.rotation.y=a.yaw
  activo.scale.setScalar(1+.013*sin(4.5*t))
  aviso.position.set(a.x,a.y+3.462+.076*sin(t*3.8),a.z)
  aviso.material=iconos[a.giro+2]
  if(anuncio.visible){
   const b=lista[indice+1]
   anuncio.position.set(b.x,b.y+1.12,b.z);anuncio.rotation.y=b.yaw
  }
  for(let i=0;i<luces.length;i++){
   const m=luces[i],u=(t*.521+i/3)%1,v=(i===1?1:-1)*cos(u*3.838-.331),r=2.132
   m.position.set(a.x+a.c*v*r,a.y+1.12+r*sin(u*3.838-.331),a.z-a.s*v*r)
   m.rotation.set(0,a.yaw,t+i*.54)
   m.scale.setScalar((.81+.47*sin(t*8.98+i))*sin(PI*u))
  }
  guiar(t,lista,indice)
  // Cortar el plano transversal entre los dos últimos fotogramas evita
  // perder una puerta al pedalear rápido. Se puede recuperar en ambos sentidos.
  const dx=p.x-a.x,dz=p.z-a.z,u=dx*a.s+dz*a.c,l=dx*a.c-dz*a.s
  const dist=hypot(dx,dz)
  const prev=indice?ruta.puntos[indice-1]:[ruta.x,ruta.z]
  const orient=atan2(a.x-prev[0],a.z-prev[1])
  const tras=dx*sin(orient)+dz*cos(orient)
  if(tras>1.82&&dist>2.07)carrera.perdido=true
  if(tras<-.8&&abs(l)<2.79)carrera.perdido=false
  const avisoGiro=a.giro!==3&&abs(a.giro)>=1&&dist<min(21,hypot(a.x-prev[0],a.z-prev[1])+.31)
  carrera.aviso=carrera.perdido?'Vuelve al aro':avisoGiro?(a.giro>0?'Izquierda':'Derecha')+' en '+Math.ceil(dist)+' m':''
  aviso.scale.setScalar(avisoGiro?1.163:.924)
  let paso=abs(u)<.23&&abs(l)<1.821
  if(!paso&&hayPosicion){
   const u0=(px-a.x)*a.s+(pz-a.z)*a.c
   if(u0*u<0){
    const l0=(px-a.x)*a.c-(pz-a.z)*a.s
    paso=abs(l0+(l-l0)*u0/(u0-u))<=1.821
   }
  }
  px=p.x;pz=p.z;hayPosicion=true
  if(!avisado&&paso&&abs(p.y-a.y)<1.32){
   avisado=true;carrera.perdido=false;carrera.aviso=''
   celebrar(a,meta.visible)
   pasar()
  }
 }
 return {update,ocultar}
}
