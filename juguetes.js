import {brisa} from './brisa.js'
import {altos,forest,vans} from './model.js'
import {topeSalto} from './entradas.js'
import * as T from 'three'
import {pool,coast} from './fisica.js'
import {geometriaAccesorio} from './bici.js'
import {deshace} from './luz-personas.js'

const {PI,sin,cos,hypot,min,max,exp,atan2}=Math
const TAU=2*PI,suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const coral=0xff6147,carmesi=0xcf3b3e,fresa=0xff8971,turquesa=0x0fbdb6,
  azul=0x14647b,miel=0xffc72b,vainilla=0xffefbf,blanco=0xfff9df,negro=0x292538
export const tela=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide})
export const plastico=new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.016})
tela.onBeforeCompile=plastico.onBeforeCompile=deshace
const col=new T.Color()
export function coser(padre,nombre,dibujo,material=tela){
 const mesh=new T.Mesh(geometriaAccesorio(nombre,dibujo),material)
 mesh.name=nombre;mesh.receiveShadow=true;padre.add(mesh)
 return mesh
}

// La vela está arqueada por el viento. La pieza central y los bordes
// comparten vértices para que las costuras se vean por delante y por detrás.
const fondo=-.55,alto=.365,lado=.435
export function rombo({sumar,tubo,bola}){
 const centro=[0,0,-.078],puntas=[[0,alto,0],[lado,0,0],[0,fondo,.026],[-lado,0,0]]
 const color=[coral,carmesi,coral,fresa]
 function p(i,k){const v=puntas[i%4];return [v[0]*k,v[1]*k,centro[2]*(1-k)+v[2]*k]}
 function tri(c,a,b,d){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d],3))
  g.computeVertexNormals();sumar(g,c)
 }
 for(let i=0;i<4;i++){
  let r=0
  for(const [R,c] of [[.58,color[i]],[.629,vainilla],[.669,miel],[.831,color[i]],[.924,turquesa],[.963,blanco],[1,azul]]){
   tri(c,p(i,r),p(i,R),p(i+1,R))
   if(r>0)tri(c,p(i,r),p(i+1,R),p(i+1,r))
   r=R
  }
  tubo(azul,.005,p(i,1),p(i+1,1))
  const a=p(i,1),b=centro.slice();a[2]+=.01;b[2]+=.01
  tubo(0xebbd76,.0057,a,b)
  bola(vainilla,...p(i,1),.012)
 }
 // El sol de la mochila, sobre olas bordadas.
 for(const s of [-1,1]){
  const z=centro[2]+s*.012
  bola(vainilla,0,.003,z,.097,.097,.017)
  bola(miel,0,.003,z+s*.009,.082,.082,.017)
  for(let i=-1;i<=1;i++)tubo(azul,.009,[-.096+.005*i,-.041+.03*i,z+s*.021],[.096-.005*i,-.041+.03*i,z+s*.021])
 }
 // Brida de tres puntos.
 for(const i of [1,2,3])tubo(vainilla,.0027,p(i,.427),[0,-.074,.146],5)
 bola(miel,0,-.074,.146,.014)
}
function carrete({tubo,bola}){
 tubo(coral,.023,[-.035,0,0],[.035,0,0],14)
 for(const s of [-1,1]){
  tubo(miel,.034,[s*.029,0,0],[s*.036,0,0],14)
  bola(azul,s*.036,0,0,.009)
 }
 for(let k=-2;k<3;k++)tubo(blanco,.025,[k*.009-.003,0,0],[k*.009+.003,0,0],14)
}
const lazo=(a,b)=>({bola,sumar})=>{
 for(let s of [-1,1]){
  const g=new T.CylinderGeometry(.038,.008,.075,6).rotateZ(-s*PI/2).scale(1,1,.46)
  sumar(g,s<0?a:b,s*.038,0,0)
 }
 bola(azul,0,0,0,.015)
}
export function patoCuerpo({sumar,bola,tubo}){
 // Cámara de aire con soldadura exterior, parche y válvula de inflado.
 const aro=(r,d,c,y,giro=0,arc=TAU)=>{
  const g=new T.TorusGeometry(r,d,12,max(3,Math.ceil(44*arc/TAU)),arc).rotateZ(giro).rotateX(PI/2).scale(1,.943,1.105)
  sumar(g,c,0,y,0)
 }
 aro(.167,.074,miel,0)
 aro(.239,.0045,0xff9716,0)
 aro(.094,.0044,0xe68c1c,0)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const a=s*-.53+(s<0?PI:0)+s*.085*i
   aro(.167,.0758,i===1?turquesa:blanco,0,a,.084)
  }
  bola(0xff9a28,.193*s,.042,-.011,.052,.044,.104)
  bola(0xffdf53,.196*s,.051,-.002,.053,.048,.095)
  for(let i=0;i<2;i++)bola(0xffbf23,s*.239,.059-.013*i,-.041+.019*i,.014,.013,.047)
 }
 bola(miel,0,.056,-.194,.075,.061,.079)
 bola(0xffdc4d,0,.098,-.237,.054,.054,.044)
 tubo(azul,.013,[.142,0,-.180],[.164,0,-.206])
 tubo(blanco,.0095,[.164,0,-.206],[.183,0,-.229])
 bola(miel,0,.074,.174,.104,.086,.091)
 // Pañuelo de marinero.
 bola(azul,0,.11,.182,.101,.031,.096)
 bola(turquesa,0,.117,.182,.101,.023,.097)
 bola(coral,-.068,.097,.12,.028,.03,.029)
 tubo(coral,.016,[-.066,.095,.113],[-.103,.061,.067])
 tubo(fresa,.014,[-.065,.095,.113],[-.07,.049,.048])
}
export function patoCabeza({sumar,bola,tubo}){
 const esfera=(c,x,y,z,w,h,d)=>sumar(new T.SphereGeometry(1,24,16).scale(w,h,d),c,x,y,z)
 esfera(0xffd134,0,.082,.006,.118,.112,.117)
 esfera(0xff9a19,0,.041,.116,.078,.026,.057)
 esfera(0xa5432a,0,.053,.119,.078,.016,.06)
 esfera(0xff7a19,0,.068,.121,.081,.026,.058)
 for(let s of [-1,1]){
  bola(0xbc5323,.025*s,.091,.149,.007,.004,.006)
  bola(0xff9748,.092*s,.062,.074,.018,.012,.014)
 }
 // Gorrito blanco de marinero con cinta y pompón.
 esfera(blanco,0,.176,-.019,.089,.036,.083)
 tubo(azul,.074,[0,.164,-.019],[0,.183,-.019],24)
 tubo(blanco,.078,[0,.179,-.019],[0,.197,-.019],24)
 bola(coral,0,.218,-.019,.024)
 bola(0xffaf14,0,.191,.061,.01,.01,.004)
}
export function ojos({bola}){
 for(let s of [-1,1]){
  bola(negro,.063*s,0,.096,.014,.021,.014)
  bola(blanco,.062*s,.008,.108,.005)
  bola(blanco,.057*s,-.006,.106,.0025)
 }
}

// Tiras de sección triangular. La cámara puede observarlas de perfil sin
// que desaparezcan. Se reutilizan las posiciones y colores cada fotograma.
function hilo(parent,n,r,tono){
 const geo=new T.BufferGeometry(),pts=new Float32Array((n+1)*9),ix=[],rgb=[]
 for(let i=0;i<=n;i++){
  col.set(Array.isArray(tono)?tono[Math.floor(i/4)%tono.length]:tono)
  for(let j=0;j<3;j++){
   const k=i*3+j,L=i*3+(j+1)%3
   rgb.push(col.r,col.g,col.b)
   if(i<n)ix.push(k,L,k+3,k+3,L,L+3)
  }
 }
 const pos=new T.BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage)
 geo.setIndex(ix);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 m.frustumCulled=false;parent.add(m)
 const puntos=Array.from({length:n+1},()=>new T.Vector3())
 const eje=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,0,1)
 function tensar(){
  for(let i=0;i<=n;i++){
   const p=puntos[i]
   eje.subVectors(puntos[min(n,i+1)],puntos[max(0,i-1)]).normalize()
   a.crossVectors(eje,up).normalize().multiplyScalar(r)
   b.crossVectors(eje,a).multiplyScalar(.866)
   pos.setXYZ(3*i,p.x+a.x,p.y+a.y,p.z+a.z)
   pos.setXYZ(3*i+1,p.x-.5*a.x+b.x,p.y-.5*a.y+b.y,p.z-.5*a.z+b.z)
   pos.setXYZ(3*i+2,p.x-.5*a.x-b.x,p.y-.5*a.y-b.y,p.z-.5*a.z-b.z)
  }
  pos.needsUpdate=true
 }
 return {puntos,tensar}
}
// Solo se consultan las copas y toldos que alcanzan la celda del hilo.
// El vuelo se repliega antes de llegar al borde y se suelta de forma progresiva.
function alturaLibre(){
 const celdas=new Map(),clave=(x,z)=>Math.floor(x/8)+Math.floor(z/8)*4096
 function sumar(o,r){
  for(let x=Math.floor((o.x-r)/8);x<=Math.floor((o.x+r)/8);x++){
   for(let z=Math.floor((o.z-r)/8);z<=Math.floor((o.z+r)/8);z++){
    const k=x+z*4096;let a=celdas.get(k)
    if(!a)celdas.set(k,a=[])
    a.push(o)
   }
  }
 }
 forest.forEach(([x,z,r],i)=>{if(altos[i]<4.6)sumar({x,z,r:r+.8,h:altos[i]},r+1.6)})
 for(const [x,z,a] of vans)sumar({x,z,c:cos(a),s:sin(a)},6.23)
 return (x,z)=>{
  let h=topeSalto(x,z)+1.435
  if(x>230.68&&x<259.4&&z>392.2&&z<401.1)h=min(h,2.52)
  const a=celdas.get(clave(x,z))
  if(a)for(const o of a){
   const dx=x-o.x,dz=z-o.z
   if(o.r){if(dx*dx+dz*dz<o.r*o.r)h=min(h,o.h-.11)}
   else{
    const u=dx*o.c+dz*o.s,v=dz*o.c-dx*o.s
    if(Math.abs(u)<3.63&&v>-.93&&v<3.79)h=min(h,2.33-.081*v)
   }
  }
  return h
 }
}
function montarCometa(scene){
 const libre=alturaLibre()
 let holgura=1,suelta=0
 const grupo=new T.Group();grupo.name='Cometa de Anahí';grupo.visible=false;scene.add(grupo)
 const vela=coser(grupo,'Vela de rombos',rombo),rollo=coser(grupo,'Carrete',carrete)
 const linea=hilo(grupo,18,.005,0xffefd1),cola=hilo(grupo,28,.012,[0xff6047,0xffdf71,0xfffaf3])
 const lazos=Array.from({length:5},(_,k)=>coser(grupo,'Lazo '+k,lazo(k%2?turquesa:coral,k%2?vainilla:miel)))
 const ancla=rollo.position,nudo=new T.Vector3(),viento=new T.Vector3(),objetivo=new T.Vector3()
 let hebilla=null,tirante=null,previo=null,rumbo=0,velocidad=0
 // Si la acaba de soltar, sigue desde donde está en vez de aparecer a su espalda.
 volar.desde=null
 function volar(t,dt,p,a,v,mostrar,raiz){
  const inicia=!grupo.visible||previo!==raiz||vela.position.distanceToSquared(p)>36
  grupo.visible=!!mostrar
  if(!mostrar)return
  if(previo!==raiz){
   previo=raiz
   hebilla=raiz?.getObjectByName('Hebilla de la cometa')
   tirante=raiz?.getObjectByName('Tirante de la cometa')
  }
  const apoyo=hebilla?.parent.visible?hebilla:tirante
  if(apoyo)apoyo.getWorldPosition(ancla)
  else ancla.set(p.x+.137*cos(a)-.214*sin(a),p.y+.784,p.z-.137*sin(a)-.214*cos(a))
  rollo.rotation.y=a
  const k=inicia?1:1-exp(-5.4*dt)
  const dw=atan2(sin(a-rumbo),cos(a-rumbo))
  rumbo=inicia?a:rumbo+dw*k
  velocidad+=(min(1,hypot(v.x,v.z)/6.7)-velocidad)*k
  const u=velocidad,rafaga=sin(t*1.53)+.43*sin(t*3.13)
  const x=1.053+.221*u+.122*rafaga,z=-1.071-.281*u+.109*cos(t*.807)
  const c=cos(rumbo),s=sin(rumbo)
  // Una racha tensa el hilo y levanta la cometa. La inclinación cambia antes
  // que la posición para conservar la inercia en las curvas.
  const vientoMar=brisa(t,p.x,p.z,.12),vx=x*c+z*s+.28*vientoMar,vz=z*c-x*s-.25*vientoMar
  const tope=min(libre(p.x,p.z),libre(p.x+vx,p.z+vz),libre(p.x+vx+v.x*.143,p.z+vz+v.z*.143))-p.y-.495
  const libreAhora=suave((tope-1.6)/1.44)
  holgura=inicia?libreAhora:holgura+(libreAhora-holgura)*(1-exp(-dt*(holgura>libreAhora?18:1.55+3*u)))
  const largo=.61+.39*holgura
  objetivo.set(vx*largo,max(1.412,min(tope,1.694+holgura*(.49+.58*u+.23*vientoMar)+.069*sin(t*2.7))),vz*largo)
  if(inicia){suelta=volar.desde?1:0;if(suelta)viento.copy(volar.desde).sub(p);else viento.copy(objetivo);volar.desde=null}else viento.lerp(objetivo,1-exp(-(9-6.6*suelta)*dt));suelta*=exp(-1.1*dt)
  viento.y=min(viento.y,max(1.412,tope+.053))
  vela.position.copy(viento).add(p)
  vela.rotation.set(-.178-.12*u+.079*sin(t*3.09),rumbo-.242+.162*rafaga,
     -.197+.141*sin(t*2.39)+.121*max(-1,min(1,dw)),'YXZ')
  nudo.set(0,-.074,.146).applyQuaternion(vela.quaternion).add(vela.position)
  const h=linea.puntos
  for(let i=0;i<h.length;i++){
   const k=i/(h.length-1)
   h[i].lerpVectors(ancla,nudo,k)
   h[i].y-=k*(1-k)*(.761-.557*u+.052*rafaga)*(.55+.45*holgura)
  }
  linea.tensar()
  const b=cola.puntos
  b[0].set(0,fondo,.026).applyQuaternion(vela.quaternion).add(vela.position)
  for(let i=1;i<b.length;i++){
   const k=i/(b.length-1),f=t*(5.2+u*2.76)-8.8*k
   const x=.157+.296*sin(f)+.155*cos(2*f),z=-.31-.783*u+.142*sin(f*.97)
   b[i].set(x*c+z*s,-1+.178*cos(f),z*c-x*s).setLength(.037).add(b[i-1])
  }
  cola.tensar()
  for(let i=0;i<5;i++){
   const j=4+6*i,q=lazos[i],dx=b[j].x-b[j-1].x,dz=b[j].z-b[j-1].z
   q.position.copy(b[j]);q.rotation.set(.16*sin(t*5-i*2),rumbo+.46*sin(t*4.22-i*1.97),atan2(dx*c-dz*s,b[j-1].y-b[j].y),'YXZ')
  }
 }
 return volar
}

// Mismas ondas que la superficie del mar de ambiente.js. El pato responde a
// la pendiente local y no a la altura de la pelvis de la nadadora.
function nivel(t,x,z){
 if(z<457)return x>305?.174:.18
 const d=z-coast(x),f=t*1.51
 const h=.056*sin(d*.97+f+.48*sin(x*.45))+.033*sin(x*.81+d*1.56+f*1.32)+.067*sin(d*.43+x*.21+f*.79)
 return -.07+.045*(1-suave(d/2.7))+suave((d-.35)/5.65)*h
}
function cabe(x,z){
 if(z>457)return z>coast(x)+.267
 return pool(x-.246,z)&&pool(x+.246,z)&&pool(x,z-.26)&&pool(x,z+.26)
}
// Dos arcos de espuma alrededor del flotador. La cresta se proyecta en la
// lámina del mar, incluso cuando la goma cabecea sobre otra ola.
function rizos(scene){
 const n=20,geo=new T.BufferGeometry(),ix=[]
 const puntos=new T.BufferAttribute(new Float32Array(2*(n+1)*6),3).setUsage(T.DynamicDrawUsage)
 const rgb=new T.BufferAttribute(new Float32Array(2*(n+1)*8),4)
 let k=0
 for(let lado=0;lado<2;lado++)for(let i=0;i<=n;i++,k+=2){
  if(i<n)ix.push(k,k+1,k+2,k+2,k+1,k+3)
  const a=sin(PI*i/n)
  rgb.setXYZW(k,.61,.963,.991,.77*a)
  rgb.setXYZW(k+1,.49,.791,.963,.094*a)
 }
 geo.setAttribute('position',puntos);geo.setAttribute('color',rgb);geo.setIndex(ix)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false})
 const m=new T.Mesh(geo,mat)
 m.visible=false;m.frustumCulled=false;scene.add(m)
 return function ondular(t,p,a,u,on){
  m.visible=on
  if(!on)return
  let k=0
  for(let lado=0;lado<2;lado++){
   const fase=sin(t*3.43+lado*3.1)
   for(let i=0;i<=n;i++){
    const f=i/n,onda=a+(lado===0?-1:1)*(.583+2.04*f+.25*u)
    const r=.286+.019*fase+.007*sin(15*f+t*4.13)+u*.054*f
    for(let j=0;j<2;j++,k++){
     const R=r+j*(.039+.008*fase)*sin(PI*f)
     const x=p.x+R*sin(onda),z=p.z+R*cos(onda)
     puntos.setXYZ(k,x,nivel(t,x,z)+.006,z)
    }
   }
  }
  puntos.needsUpdate=true
 }
}
function montarPato(scene){
 const ondular=rizos(scene)
 const pato=new T.Group();pato.name='Pato hinchable';scene.add(pato);pato.visible=false
 const cuerpo=coser(pato,'Flotador de marinero',patoCuerpo,plastico)
 const cabeza=coser(cuerpo,'Pato de goma',patoCabeza,plastico)
 cabeza.position.set(0,.106,.181)
 const mirada=coser(cabeza,'Ojitos',ojos,plastico);mirada.position.y=.096
 const d=pato.position
 let direccion=0,giro=0,velocidad=0
 const destino=new T.Vector3()
 function flotar(t,dt,p,a,v,mostrar){
  const inicia=!pato.visible||d.distanceToSquared(p)>12
  pato.visible=!!mostrar
  if(!mostrar){ondular(0,null,0,0,false);return}
  const k=inicia?1:1-exp(-5.7*dt)
  velocidad+=(min(1,hypot(v.x,v.z)/1.94)-velocidad)*k
  const u=velocidad
  const ang=a+1.355+.527*u+.119*sin(t*1.16)
  const dif=atan2(sin(ang-direccion),cos(ang-direccion))
  direccion=inicia?ang:direccion+dif*k
  // Cerca del bordillo, buscar sitio a ambos lados de la nadadora.
  let rumbo=direccion
  for(let i=0;i<17;i++){
   rumbo=direccion+((i%2===0?i:-i-1)*PI/16)
   const r=.893+.117*u+.055*sin(1.71*t)
   destino.set(p.x+r*sin(rumbo),0,p.z+r*cos(rumbo))
   if(cabe(destino.x,destino.z))break
  }
  const m=inicia?1:1-exp(-dt*(5.28+2.6*u))
  d.x+=(destino.x-d.x)*m;d.z+=(destino.z-d.z)*m
  let dx=d.x-p.x,dz=d.z-p.z,distancia=hypot(dx,dz)
  if(distancia<.65){
   if(distancia<.02){dx=sin(rumbo);dz=cos(rumbo);distancia=1}
   d.x=p.x+.65*dx/distancia;d.z=p.z+.65*dz/distancia
  }
  if(!cabe(d.x,d.z)&&cabe(destino.x,destino.z))d.copy(destino)
  const mira=atan2(p.x-d.x+.54*v.x,p.z-d.z+.54*v.z)
  const gira=atan2(sin(mira-giro),cos(mira-giro))
  giro=inicia?mira:giro+gira*k
  const c=cos(giro),s=sin(giro)
  const frente=nivel(t,d.x+.18*s,d.z+.18*c),lado=nivel(t,d.x+.18*c,d.z-.18*s)
  const h=nivel(t,d.x,d.z)
  d.y=h+.018+.008*sin(3.43*t)+.004*sin(6.03*t)
  pato.rotation.set(.052*sin(3.43*t-.52)-(frente-h)*4.7,giro,.065*sin(t*3.68)+(lado-h)*4.7,'YXZ')
  ondular(t,d,giro,u,true)
  cabeza.rotation.set(-.055+.067*sin(4.21*t),.142*sin(2.91*t)+.173*max(-1,min(1,gira)),.061*cos(2.23*t))
  const blink=(t+.31)%3.17
  mirada.scale.y=1-.91*Math.exp(-((blink-1.6)**2)/.0019)
 }
 return flotar
}
export function crearJuguetes(scene){
 const volar=montarCometa(scene),flotar=montarPato(scene)
 function actualizar(t,dt,p,bearing,vel,cometa,pato,raiz){
  volar(t,dt,p,bearing,vel,cometa,raiz)
  flotar(t,dt,p,bearing,vel,pato)
 }
 actualizar.cometaDesde=v=>{volar.desde=v.clone()}
 return actualizar
}
