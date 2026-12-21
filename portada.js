import * as T from 'three'
import {crearCartel,luzPino,placaVecina,estandar,tintas} from './cartel3d.js'
import {trazos,curva} from './rotulo.js'

// La portada es una escena montada a propósito: Anahí delante, la torre detrás
// y el surtidor de la ballena, que escribe el nombre en el cielo. El menú es el
// cartel de flechas, plantado entre los pitósporos como el que había en el paseo.
const V=T.Vector3,{PI,sin,cos,tan,exp,min,max,floor,abs,hypot,atan2}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),suave=x=>{x=clamp(x);return x*x*(3-2*x)},salida=x=>1-(1-clamp(x))**3
const mezcla=(a,b,k)=>a+(b-a)*k

// Línea recorrida por longitud de arco: así el agua avanza a velocidad constante.
class Linea extends T.Curve{
 constructor(puntos){
  super();this.p=puntos;this.s=[0]
  for(let i=1;i<puntos.length;i++)this.s.push(this.s[i-1]+puntos[i].distanceTo(puntos[i-1]))
  this.largo=this.s.at(-1)
 }
 getPoint(u,fin=new V()){
  const d=clamp(u)*this.largo;let a=0,b=this.s.length-1
  while(b-a>1){const m=(a+b)>>1;if(this.s[m]<=d)a=m;else b=m}
  return fin.lerpVectors(this.p[a],this.p[b],(d-this.s[a])/max(1e-6,this.s[b]-this.s[a]))
 }
 getPointAt(u,fin){return this.getPoint(u,fin)}
 getTangentAt(u,fin){return this.getTangent(u,fin)}
}
function tubo(linea,tramos,radio,lados){
 const g=new T.TubeGeometry(linea,tramos,1,lados),p=g.attributes.position,uv=g.attributes.uv,c=new V(),q=new V()
 for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*linea.largo)
 for(let i=0;i<=tramos;i++){
  const u=i/tramos,r=typeof radio==='function'?radio(u):radio
  linea.getPoint(u,c)
  for(let j=0;j<=lados;j++){const k=i*(lados+1)+j;q.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c);p.setXYZ(k,q.x,q.y,q.z)}
 }
 g.userData={tramos,indices:lados*6}
 return g
}
const reloj={value:0}
// Agua lechosa con brillos que corren por dentro de la letra
function materialAgua(){
 const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.22,emissive:'#8fd3f2',emissiveIntensity:.2})
 m.defines={USE_UV:''}
 m.onBeforeCompile=s=>{
  s.uniforms.uReloj=reloj;s.uniforms.uTardeAgua=luzPino.uTarde
  s.fragmentShader='uniform float uReloj,uTardeAgua;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float corre=sin(vUv.x*3.1-uReloj*3.4+sin(vUv.y*12.566+uReloj)*1.1)*.5+.5;
   float hilo=smoothstep(.5,1.,corre)*smoothstep(.0,.3,abs(vUv.y-.5));
   vec3 nA=normalize(vNormal);
   // Espuma arriba, agua clara por debajo
   vec3 base=mix(vec3(.30,.66,.93),vec3(1.,1.,.985),smoothstep(-.86,.1,nA.y+nA.z*.22));
   outgoingLight=mix(base,vec3(.62,.87,1.),.3*hilo)*mix(vec3(1.),vec3(1.05,.93,.82),uTardeAgua);
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'aguaRotulo'
 return m
}
const R=.15
function crearRotulo(enDos){
 const raiz=new T.Group(),agua=materialAgua(),filo=new T.MeshBasicMaterial({color:tintas.marino,side:T.DoubleSide}),partes=[]
 const caja=new T.Box2()
 let total=0
 for(const p of trazos(enDos)){
  const muestra=curva(p,8)
  for(const [x,y] of muestra)caja.expandByPoint(new T.Vector2(x,y))
  const linea=new Linea(muestra.map(([x,y],i)=>new V(x,y,.05*sin(i*.055)))),tramos=Math.round(linea.largo*11)
  const letra=new T.Mesh(tubo(linea,tramos,R,12),agua),borde=new T.Mesh(tubo(linea,tramos,R*1.66,9),filo)
  borde.scale.z=.12;borde.position.z=-R*.9
  const tapas=[0,1].map(u=>{
   const g=new T.Group(),q=linea.getPoint(u)
   g.add(new T.Mesh(new T.SphereGeometry(R,14,10),agua));const e=new T.Mesh(new T.SphereGeometry(R*1.66,14,10),filo);e.scale.z=.12;e.position.z=-R*.9;g.add(e);g.position.copy(q);return g
  })
  raiz.add(borde,letra,...tapas)
  partes.push({linea,letra,borde,tapas,desde:total,largo:linea.largo});total+=linea.largo+.6
 }
 const centro=caja.getCenter(new T.Vector2()),tam=caja.getSize(new T.Vector2())
 const pivote=new T.Group();pivote.add(raiz);raiz.position.set(-centro.x,-centro.y,0)
 const cabeza=new V()
 function escribir(s){
  let punta=null
  for(const q of partes){
   const f=clamp((s-q.desde)/q.largo)
   for(const m of [q.letra,q.borde]){const {tramos,indices}=m.geometry.userData;m.geometry.setDrawRange(0,floor(f*tramos)*indices);m.visible=f>0}
   q.tapas[0].visible=q.tapas[1].visible=f>0
   q.linea.getPoint(f,q.tapas[1].position)
   if(f>0&&f<1)punta=q.tapas[1]
  }
  return punta?cabeza.copy(punta.position).applyMatrix4(raiz.matrixWorld):null
 }
 escribir(0)
 return {raiz:pivote,interior:raiz,partes,total,ancho:tam.x+2*R,alto:tam.y+2*R,escribir,inicio:partes[0].linea.getPoint(0),
  quitar(){raiz.traverse(o=>o.geometry?.dispose())}}
}
// Pitósporo: rosetas de hojas carnosas. Una sola malla instanciada que se mece.
function crearMata(rosetas,semilla=7){
 let s=semilla;const azar=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const g=new T.BufferGeometry(),p=[],ix=[],filas=5
 for(let i=0;i<=filas;i++){
  const u=i/filas,w=.5*sin(PI*min(1,u*.9+.06))**.8*(1-.25*u),z=.34*u*u,y=u
  p.push(-w,y,z+.09*w,0,y,z,w,y,z+.09*w)
  if(i)for(const k of [0,1]){const a=(i-1)*3+k,b=i*3+k;ix.push(a,a+1,b,b,a+1,b+1)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
 const hojas=9,malla=new T.InstancedMesh(g,estandar('#fff',{side:T.DoubleSide,roughness:.36}),rosetas.length*hojas),o=new T.Object3D(),r=new T.Object3D(),color=new T.Color()
 let i=0
 for(const [x,y,z,k] of rosetas){
  r.position.set(x,y,z);r.rotation.set((azar()-.35)*1.1,azar()*6.3,(azar()-.5)*1.1);r.updateMatrix()
  const claro=azar()
  for(let j=0;j<hojas;j++,i++){
   const dentro=j>5,a=j*2.4+azar()*.4,abre=dentro?.45:1.02+azar()*.3
   o.position.set(0,0,0);o.rotation.set(0,0,0);o.rotateY(a);o.rotateX(abre);const l=k*(dentro?.66:1)*(.86+azar()*.3);o.scale.set(l*.62,l,l);o.updateMatrix()
   o.matrix.premultiply(r.matrix);malla.setMatrixAt(i,o.matrix)
   color.setHSL(.272-.03*claro+.012*azar(),.5+.08*azar(),(dentro?.42:.26)+.12*claro+.05*azar());malla.setColorAt(i,color)
  }
 }
 malla.frustumCulled=false
 return malla
}
const definiciones=vertical=>{const letra=vertical?.205:.18;return {columnas:5,cabecera:{texto:'Viladecans, julio de 2005',alto:vertical?.44:.4},altos:vertical?[1.06,.96,1.2]:[1.14,.9,1.02],filas:[
 [{id:'ir',tipo:'flecha',par:'start'},{id:'start',tipo:'ancha',picto:'caminar',texto:'Empezar el verano',ancho:4.2,lado:.86,pega:.9,cuerpo:.46}],
 [{id:'introMap',tipo:'ancha',picto:'plano',texto:['Paseo','libre'],cuerpo:.38},{id:'tour',tipo:'ancha',picto:'avioneta',texto:['Visita','guiada'],cuerpo:.38}],
 [{id:'archivoBtn',picto:'fotos',texto:'Fotos'},{id:'escuchar',picto:'radio',texto:'Radio'},{id:'how',picto:'ayuda',texto:'Ayuda'},{id:'luzTitulo',picto:'sol',texto:'Luz'},{id:'sonidoTitulo',picto:'sonido',texto:'Sonido'}].map(c=>({...c,cuerpo:letra}))
]}}
const ids=definiciones(false).filas.flat().filter(c=>!c.par).map(c=>c.id)

export function crearPortada({scene,camera,renderer,floorAt,sonar,quieto}){
 const $=id=>document.getElementById(id),grupo=new T.Group();grupo.visible=false;scene.add(grupo)
 let cartel,rotulo,mata,chorro,vertical=null,forma='',aspecto=0,edad=99,visible=false,listo=false,gotas
 const sitio=new V(182,0,130),origen=new V(188.7,20.45,156.2),desde=new V(),hacia=new V(),q=new T.Quaternion(),ojo={p:new V(),q:new T.Quaternion(),fov:50}
 const mirada={x:0,y:0,tx:0,ty:0},auxiliar=new T.PerspectiveCamera()
 let rumbo=0,parada=false,ultimoFoco=null,ultimaPlaca='start',sorbo=2.5,puntero=false
 const torre=scene.getObjectByName('Torre · La Ballena Alegre')
 if(torre){torre.updateWorldMatrix(true,false);torre.localToWorld(origen.set(.36,20.5,-2.12))}

 // Gotas: salen de la punta del chorro y caen con su peso
 const maxGotas=150,lista=Array.from({length:maxGotas},()=>({p:new V(),v:new V(),vida:0,r:0}))
 let sig=0
 gotas=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),materialAgua(),maxGotas);gotas.frustumCulled=false;grupo.add(gotas)
 const m4=new T.Matrix4(),cero=new T.Matrix4().makeScale(0,0,0)
 function gota(p,v,r,vida=.8){const g=lista[sig++%maxGotas];g.p.copy(p);g.v.copy(v);g.r=r;g.vida=vida;g.total=vida}
 function mojar(dt){
  lista.forEach((g,i)=>{
   if(g.vida<=0){gotas.setMatrixAt(i,cero);return}
   g.vida-=dt;g.v.y-=9.4*dt*(g.peso||1);g.p.addScaledVector(g.v,dt)
   const k=g.r*min(1,g.vida/g.total*2.4);m4.makeScale(k,k*(1+min(.9,abs(g.v.y)*.07)),k).setPosition(g.p);gotas.setMatrixAt(i,m4)
  })
  gotas.instanceMatrix.needsUpdate=true
 }
 const w1=new V(),w2=new V()
 function montar(v,larga){
  vertical=v;forma=(v?'pie':larga?'larga':'normal')
  cartel?.raiz.removeFromParent();cartel?.destruir();rotulo?.raiz.removeFromParent();rotulo?.quitar()
  cartel=crearCartel({...definiciones(v),u:.3,pie:1.5,anisotropia:renderer.capabilities.getMaxAnisotropy()})
  grupo.add(cartel.raiz)
  rotulo=crearRotulo(!larga);grupo.add(rotulo.raiz)
  mata?.removeFromParent()
 }
 // Encuadre: todo se coloca a partir de la pantalla, para que respire igual en
 // un móvil de pie y en un monitor ancho.
 function encuadrar(){
  aspecto=camera.aspect;const v=aspecto<.86,larga=aspecto>2
  if((v?'pie':larga?'larga':'normal')!==forma)montar(v,larga)
  const cam=auxiliar;cam.aspect=aspecto;cam.near=camera.near;cam.far=camera.far
  // La torre se coloca en pantalla: al centro en apaisado, a la izquierda de pie
  cam.fov=v?60:clamp(50-(aspecto-1.78)*7,41,57)
  cam.position.set(v?181.6:179.4,v?.2:.7,v?128.2:129.2)
  const meta=v?-.3:.06,azimut=atan2(188.5-cam.position.x,158.3-cam.position.z)+Math.atan(meta*tan(cam.fov*PI/360)*aspecto)
  const sube=(v?23.2:15.4)*PI/180
  cam.lookAt(cam.position.x+sin(azimut)*cos(sube),cam.position.y+sin(sube),cam.position.z+cos(azimut)*cos(sube))
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  ojo.p.copy(cam.position);ojo.q.copy(cam.quaternion);ojo.fov=cam.fov
  const t2=tan(cam.fov*PI/360),punto=(x,y,d,fin=new V())=>fin.set(x*d*t2*aspecto,y*d*t2,-d).applyMatrix4(cam.matrixWorld)
  const alto=d=>2*d*t2
  // Cartel: abajo a la izquierda, o a todo el ancho en vertical
  const dC=v?1.15:2.9,mC=cartel.marco
  const anchoC=v?min(.93*alto(dC)*aspecto,.42*alto(dC)*mC.ancho/mC.alto):min((larga?.46:.40)*alto(dC)*aspecto,(larga?.67:.54)*alto(dC)*mC.ancho/mC.alto),k=anchoC/mC.ancho
  const altoC=mC.alto*k/alto(dC)*2,anchoN=anchoC/(alto(dC)*aspecto)*2
  cartel.raiz.scale.setScalar(k)
  punto(v?0:-1+.075+anchoN/2,-1+(v?.075:.1)+altoC/2,dC,cartel.raiz.position)
  const techoC=-1+(v?.075:.1)+altoC
  luzPino.uPinoEscala.value=(v?.62:1)/k*.9
  cartel.raiz.quaternion.copy(cam.quaternion);cartel.raiz.rotateY(v?0:.07);cartel.raiz.rotateX(v?0:.015)
  cartel.base=cartel.raiz.position.clone()
  // Rótulo: en el cielo, por encima
  const dR=8.4,libre=(1-(v?.055:.06)-techoC-.045)/2,anchoR=v?.9*alto(dR)*aspecto:min((larga?.43:.42)*alto(dR)*aspecto,libre*alto(dR)*rotulo.ancho/rotulo.alto),kR=anchoR/rotulo.ancho
  const altoR=rotulo.alto*kR/alto(dR)*2,anchoRN=anchoR/(alto(dR)*aspecto)*2
  rotulo.raiz.scale.setScalar(kR);rotulo.k=kR
  punto(v?0:-1+.08+max(anchoRN,anchoN)/2,1-(v?.055:.06)-altoR/2,dR,rotulo.raiz.position)
  rotulo.raiz.quaternion.copy(cam.quaternion);rotulo.raiz.rotateZ(.035);rotulo.raiz.rotateY(v?0:.09)
  rotulo.raiz.updateWorldMatrix(true,true)
  // Anahí: de pie, a la derecha; en vertical asoma por detrás del cartel
  const dA=v?2.02:1.95;punto(v?.42:.5,-.6,dA,sitio);sitio.y=floorAt(sitio.x,sitio.z)
  rumbo=atan2(cam.position.x-sitio.x,cam.position.z-sitio.z)+(v?-.1:-.2)
  // Chorro: de la torre a la primera letra
  chorro?.removeFromParent();chorro?.geometry.dispose()
  const fin=rotulo.interior.localToWorld(rotulo.inicio.clone()),arr=new V(0,1,0).applyQuaternion(cam.quaternion),izq=new V(-1,0,0).applyQuaternion(cam.quaternion)
  const bez=new T.CubicBezierCurve3(origen.clone(),origen.clone().add(new V(-1.2,6.4,-3)),fin.clone().addScaledVector(arr,5.4*kR*(v?.8:1)).addScaledVector(izq,3.4*kR),fin)
  chorro=new T.Mesh(tubo(new Linea(bez.getPoints(70)),130,u=>mezcla(.17,R*kR,u**.7),8),rotulo.partes[0].letra.material);chorro.frustumCulled=false;grupo.add(chorro)
  // Hojas en primer término
  mata?.removeFromParent();mata?.geometry.dispose()
  const ros=[];let s=31;const azar=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  // Bajo el cartel y a su izquierda; nunca por delante de una placa
  const pieC=-1+(v?.075:.1)
  for(let i=0;i<(v?34:62);i++){
   const x=v?-1.1+2.2*azar():-1.1+1.35*azar(),d=v?.95+.3*azar():2.1+.9*azar(),fuera=!v&&x<-.985
   const h=v?-1.04+(pieC+.99)*azar():-1.12+(fuera?.42:pieC+1.02)*azar(),w=punto(x,h,d);ros.push([w.x,w.y,w.z,(v?.04:.1)+(v?.022:.05)*azar()])
  }
  mata=crearMata(ros);grupo.add(mata)
  listo=true
 }
 function botones(){
  if(!visible||!cartel)return
  for(const id of ids){
   const el=$(id)
   const [x,y,w,h]=cartel.caja(id,camera,innerWidth,innerHeight)
   el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.style.width=w.toFixed(1)+'px';el.style.height=h.toFixed(1)+'px'
  }
 }
 const T0={chorro:.3,camara:.52,letra:1.3,cartel:1.2,saludo:2.35,fin:3.85}
 function colocarCamara(){
  camera.fov=ojo.fov;camera.position.copy(ojo.p);camera.quaternion.copy(ojo.q)
  const e=edad
  if(e<T0.fin&&!quieto()){
   // Arranca en la ballena de la torre y baja hasta Anahí
   const k=suave(clamp((e-T0.camara)/1.62))**.92
   auxiliar.position.copy(ojo.p);auxiliar.up.set(0,1,0);auxiliar.lookAt(origen.x-.1,origen.y-1.7,origen.z)
   camera.quaternion.slerpQuaternions(auxiliar.quaternion,ojo.q,k);camera.fov=mezcla(vertical?17:13,ojo.fov,k)
  }
  // Un poco de vaivén y el puntero mandan sobre el encuadre
  const vive=quieto()?0:1
  mirada.x+=(mirada.tx-mirada.x)*.06;mirada.y+=(mirada.ty-mirada.y)*.06
  w1.set(1,0,0).applyQuaternion(ojo.q);w2.set(0,1,0).applyQuaternion(ojo.q)
  camera.position.addScaledVector(w1,vive*(.018*sin(reloj.value*.31)+mirada.x*.05)).addScaledVector(w2,vive*(.01*sin(reloj.value*.43)-mirada.y*.026))
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 }
 function escuchar(){
  const base=id=>{const el=$(id)
   el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')foco(id)})
   el.addEventListener('pointerleave',()=>foco(document.activeElement?.closest?.('#cover button')?.id||null))
   el.addEventListener('focus',()=>foco(id));el.addEventListener('blur',()=>{if(cartel.foco===id&&!el.matches(':hover'))foco(null)})
   el.addEventListener('pointerdown',()=>{foco(id);cartel.pulsar(id)})
  }
  ids.forEach(base)
  addEventListener('pointermove',e=>{
   if(!visible)return
   puntero=true;mirada.tx=e.clientX/innerWidth*2-1;mirada.ty=e.clientY/innerHeight*2-1
   const id=cartel?.foco;if(id){const [x,y,w,h]=cartel.caja(id,camera,innerWidth,innerHeight);cartel.apuntar(clamp((e.clientX-x)/w*2-1,-1,1),clamp(1-(e.clientY-y)/h*2,-1,1))}
  })
  for(const ev of ['pointerdown','keydown'])addEventListener(ev,()=>{if(visible&&edad>.05&&edad<T0.fin-.6)saltar()},{capture:true})
 }
 function foco(id){if(visible&&cartel?.enfocar(id)&&id&&id!==ultimoFoco)sonar('placa');ultimoFoco=id;if(id)ultimaPlaca=id}
 function saltar(){edad=T0.fin;rotulo.escribir(rotulo.total+9);chorro.visible=false;cartel.asentar();cartel.raiz.position.copy(cartel.base)}
 escuchar()
 return {
  get sitio(){return sitio},get rumbo(){return rumbo},get visible(){return visible},
  get viva(){return visible&&(edad<T0.fin+1||puntero)},
  get cartel(){return cartel},get edad(){return edad},
  poner(id,cambios){cartel?.poner(id,cambios)},
  tecla(k){
   if(!visible||!k.startsWith('Arrow'))return false
   const actual=cartel.foco&&$(cartel.foco)
   ;(actual?placaVecina(ids.map($),actual,k):$(ultimaPlaca)).focus({preventScroll:true});return true
  },
  mostrar(si,entrada=true){
   if(si===visible)return
   visible=grupo.visible=si;puntero=false
   if(!si){cartel?.enfocar(null);return}
   if(!listo||camera.aspect!==aspecto)encuadrar()
   edad=0;ultimoFoco=null
   parada=false
   if(!entrada||quieto())saltar()
   else{rotulo.escribir(0);cartel.nacer(T0.cartel*3.4+.5,.03);parada=entrada==='espera'}
  },
  // La llegada en furgoneta termina con un círculo que se cierra sobre la ballena
  arrancar(){if(parada){parada=false;edad=-.34}},
  gesto(motion){
   // Se vuelve hacia quien juega, saluda y sigue con la mirada la placa elegida
   const e=edad-T0.saludo
   motion.portrait=e<0?'asombro':e<1.9?'risa':'sonrisa';motion.portraitTime=max(.3,abs(e)+.4)
   motion.focus=true
   const fila=cartel?.foco
   const gx=e<-.2?-.62:fila?(vertical?.1:-.52):-mirada.x*.36,gy=e<-.2?-.42:fila?(vertical?.36:.12):mirada.y*.2
   motion.miraX=mezcla(motion.miraX??0,gx,.12);motion.miraY=mezcla(motion.miraY??0,gy,.12)
   motion.gaze=motion.miraX;motion.gazePitch=motion.miraY
   return !quieto()&&e>0&&e<1.7?['wave',e]:null
  },
  actualizar(t,dt,tarde){
   if(!visible)return
   if(camera.aspect!==aspecto)encuadrar()
   reloj.value=t;luzPino.uTarde.value=tarde;if(!parada)edad+=dt
   const e=edad
   if(e<T0.fin+.5){
    // Chorro que sale, viaja y se recoge dentro de la primera letra
    const a=salida((e-T0.chorro)/.72),b=salida((e-T0.chorro-.55)/.75),{tramos,indices}=chorro.geometry.userData
    const i0=floor(b*tramos),i1=floor(a*tramos);chorro.visible=i1>i0;chorro.geometry.setDrawRange(i0*indices,(i1-i0)*indices)
    if(e>T0.chorro&&e<T0.chorro+.8&&!quieto())for(const lado of [-1,0,1])gota(origen,w2.set(lado*2.1+(Math.random()-.5)*.8,6.4-abs(lado)*1.7+Math.random()*1.5,-1-Math.random()),.09+.1*Math.random(),1)
    if(chorro.visible&&a<1){const u=a;chorro.geometry.parameters.path.getPoint(u,w1);for(let i=0;i<2;i++)gota(w1,w2.set((Math.random()-.5)*2.2,Math.random()*2,(Math.random()-.5)*2),.05+.05*Math.random(),.7)}
    const s=(e-T0.letra)*rotulo.total/1.62,punta=rotulo.escribir(s)
    if(punta&&!quieto())for(let i=0;i<2;i++)gota(punta,w2.set((Math.random()-.5)*1.9*rotulo.k*3,(Math.random()*.9+.1)*2.2*rotulo.k*3,Math.random()*.6),rotulo.k*(.04+.07*Math.random()),.62)
    const c=e-T0.cartel,sube=c<=0?1:exp(-6.4*c)*cos(9.6*c)
    cartel.raiz.position.copy(cartel.base).addScaledVector(w2.set(0,1,0).applyQuaternion(ojo.q),-sube*1.5*cartel.raiz.scale.x)
    cartel.raiz.visible=c>0
   }else if(!quieto()){
    // De vez en cuando la ballena resopla
    sorbo-=dt
    if(sorbo<.55&&sorbo>0&&!(floor(sorbo*40)%2))for(const lado of [-1,0,1])gota(origen,w2.set(lado*1.3+(Math.random()-.5)*.4,5.2-abs(lado)*1.3+Math.random(),-.7),.085+.06*Math.random(),1.25)
    if(sorbo<0)sorbo=4.4+Math.random()*3
    rotulo.raiz.position.y+=.0006*cos(t*.9)
   }
   cartel.actualizar(dt,quieto(),()=>sonar('chapa'))
   mojar(dt)
  },
  camara(){colocarCamara();botones()},
  encuadrar
 }
}
