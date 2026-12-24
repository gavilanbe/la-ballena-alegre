import * as T from 'three'
import {matricesCompletas,recortarInstancias} from './recorte.js'

// El arbolado del camping. Cada modelo es un árbol completo: un tronco que se
// tuerce y se abre, ramas que llegan a cada borla y una copa de penachos.
// Se dibuja con dos instancias, madera y copa, y tiene una versión lejana.
// Los pinos piñoneros siguen las fotos 88, 106, 126 y 137; los de hoja ancha, la 78.
// Medidas de referencia, en metros. La instancia los estira a su altura y vuelo.
export const ALTO=9,VUELO=8.6
const {sin,cos,PI,hypot,max,min,sqrt,pow}=Math,tau=2*PI,oro=2.399963
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clip=x=>max(0,min(1,x)),suave=(a,b,x)=>{x=clip((x-a)/(b-a));return x*x*(3-2*x)}

function sorteo(s){return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}}

// Tubo de sección redonda con radio variable y normales continuas.
// uv: metros alrededor y a lo largo, para que la corteza no se estire.
function lena(){
 const pos=[],nor=[],uv=[],ix=[]
 function tubo(puntos,radios,pasos,lados,{raices=0,punta=false}={}){
  const c=new T.CatmullRomCurve3(puntos,false,'centripetal'),base=pos.length/3
  const u=V(),v=V(),t=V(),eje=V(1,0,0),largo=c.getLength()
  for(let i=0;i<=pasos;i++){
   const k=i/pasos,p=c.getPoint(k);c.getTangent(k,t)
   u.copy(eje).addScaledVector(t,-eje.dot(t))
   if(u.lengthSq()<1e-4)u.set(0,0,1).addScaledVector(t,-t.z)
   u.normalize();eje.copy(u);v.crossVectors(t,u)
   const f=k*(radios.length-1),j=min(radios.length-2,f|0),r=radios[j]+(radios[j+1]-radios[j])*(f-j)
   for(let l=0;l<=lados;l++){
    const a=l/lados*tau,x=cos(a),y=sin(a)
    const R=r*(1+raices*pow(1-k,9)*(.55+.45*cos(a*4+1.1)))
    const n=V().addScaledVector(u,x).addScaledVector(v,y)
    pos.push(p.x+n.x*R,p.y+n.y*R,p.z+n.z*R);nor.push(n.x,n.y,n.z)
    uv.push(l/lados*tau*radios[0],k*largo)
   }
  }
  const w=lados+1
  for(let i=0;i<pasos;i++)for(let l=0;l<lados;l++){
   const a=base+i*w+l;ix.push(a,a+1,a+w,a+1,a+w+1,a+w)
  }
  if(punta)for(let l=1;l<lados-1;l++){const a=base+pasos*w;ix.push(a,a+l,a+l+1)}
  return c
 }
 function cerrar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);return g
 }
 return {tubo,cerrar}
}

// penacho: x luz recibida, y tipo (0 masa, 1 dibujo), z tono propio, w vuelo.
// La normal nace en el centro de la borla y se inclina hacia la de la copa,
// de modo que muchas láminas planas se leen como un volumen blando.
function follaje(){
 const pos=[],nor=[],uv=[],dato=[],ix=[]
 function vertice(p,n,s,t,d){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);uv.push(s,t);dato.push(...d);return pos.length/3-1}
 // La masa guarda en uv qué dibujo lleva y su tamaño.
 function masa(c,r,ry,detalle,luz,normal,tono,rnd,celda=0,escala=.62){
  const g=new T.IcosahedronGeometry(1,detalle),a=g.attributes.position,q=V(),base=pos.length/3,fase=rnd(0,6)
  for(let i=0;i<a.count;i++){
   q.fromBufferAttribute(a,i).normalize()
   const b=1+.13*sin(q.x*4.1+fase)+.11*sin(q.z*4.7+q.y*3-fase)
   const p=V(c.x+q.x*r*b,c.y+q.y*ry*b,c.z+q.z*r*b)
   vertice(p,normal(q),celda/3,escala,[luz(q,p),0,tono,0]);ix.push(base+i)
  }
 }
 function lamina(p,u,v,normal,luz,tono,celda,q,tipo=1){
  const k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{
   const w=V().copy(p).addScaledVector(u,s).addScaledVector(v,t)
   return vertice(w,normal,(celda+.004+(s*.5+.5)*.992)/3,t*.5+.5,[luz(q,w),tipo,tono,.5+.5*t])
  })
  ix.push(k[0],k[1],k[2],k[0],k[2],k[3])
 }
 function cerrar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('penacho',new T.Float32BufferAttribute(dato,4))
  g.setIndex(ix);return g
 }
 return {vertice,ix,masa,lamina,cerrar}
}

// Una borla: masa oscura que tapa el cielo y penachos que rompen el contorno.
function borla(f,b,{celda,cerca,centro,altoCopa,bajoCopa,rnd,cae=0}){
 const {c,r,ry,tono}=b
 const fuera=V(c.x-centro.x,(c.y-centro.y)*1.5+.6,c.z-centro.z).normalize()
 const normal=q=>V(q.x/r,q.y/ry*.8+.12,q.z/r).normalize().multiplyScalar(.62).addScaledVector(fuera,.5).normalize()
 // Oscuro por debajo y hacia el tronco, claro en lo alto de cada borla.
 const luz=(q,p)=>clip((.46+.54*(p.y-c.y)/(ry*1.05))*.72+.28*clip((p.y-bajoCopa)/(altoCopa-bajoCopa)))
 f.masa(c,r*.7,ry*.66,cerca?1:0,luz,normal,tono,rnd,celda)
 const n=cerca?(cae?17:21):8,escala=cerca?1:1.42
 for(let i=0;i<n;i++){
  const h=1-(i+.5)/n*1.62,a=i*oro+tono*9,s=sqrt(max(0,1-h*h))
  const q=V(cos(a)*s,h,sin(a)*s),p=V(c.x+q.x*r*.8,c.y+q.y*ry*.8,c.z+q.z*r*.8)
  const lado=V(-sin(a),rnd(-.35,.35),cos(a)).normalize()
  const t=r*rnd(.56,.76)*escala
  let v
  if(cae&&i%3){ // Cortinas del sauce: cuelgan desde el borde de la copa.
   v=V(q.x*.12,-1,q.z*.12).normalize()
   p.set(c.x+q.x*r*.95,c.y-ry*.45,c.z+q.z*r*.95)
   const largo=t*cae*rnd(.55,1.25)
   p.y-=largo*.55
   f.lamina(p,lado.setY(0).normalize().multiplyScalar(t*.62),v.multiplyScalar(-largo),normal(q),luz,rnd(),2,q)
   continue
  }
  // La mitad se abre en abanico hacia fuera; la otra mitad mira al exterior.
  if(i%2)v=V(q.x,q.y*.8+.32,q.z).normalize()
  else v=V().crossVectors(q,lado).normalize().addScaledVector(q,.35).normalize()
  f.lamina(p,lado.multiplyScalar(t),v.multiplyScalar(t*.88),normal(q),luz,rnd(),celda,q)
 }
 // Láminas tumbadas bajo la borla: desde el suelo se ven agujas, no la masa.
 if(!cae)for(let i=0;i<(cerca?4:1);i++){
  const a=i*tau/4+tono*7,d=cerca?r*.46:0,q=V(cos(a)*.5,-.85,sin(a)*.5),t=r*(cerca?.66:1.05)
  const p=V(c.x+cos(a)*d,c.y-ry*rnd(.62,.8),c.z+sin(a)*d)
  f.lamina(p,V(-sin(a),rnd(-.2,.2),cos(a)).multiplyScalar(t),V(cos(a),rnd(.05,.3),sin(a)).multiplyScalar(t),V(q.x,-.35,q.z).normalize(),()=>.2+.22*tono,rnd(),celda,q)
 }
}

// pisos: cúpulas de la copa. El piñonero ancho tiene una; el abierto, varias
// a distinta altura con cielo entre ellas.
function modelo({semilla,cruz,codo,pisos,tallo=.235,celda=0,ramas=4,borlas,cae=0,muñones=0,recto=false}){
 const rnd=sorteo(semilla),grupos=[]
 for(const {x,z,y,R,cae:baja,n,r} of pisos){
  for(let i=0;i<n;i++){
   const d=sqrt((i+.35)/n)*R*.86,a=i*oro+semilla,k=d/R
   const cr=r*rnd(.84,1.18)
   grupos.push({c:V(x+cos(a)*d+rnd(-.15,.15),y-baja*pow(k,2.1)+rnd(-.16,.16),z+sin(a)*d+rnd(-.15,.15)),r:cr,ry:cr*rnd(.6,.72)*(borlas||1),tono:rnd()})
  }
 }
 const alto=max(...grupos.map(b=>b.c.y+b.ry)),bajo=min(...grupos.map(b=>b.c.y-b.ry))
 const centro=grupos.reduce((v,b)=>v.add(b.c),V()).divideScalar(grupos.length)
 const Y=cruz*ALTO,horca=V(codo[0],Y,codo[1])
 // Reparto de borlas por rumbo entre las ramas maestras.
 const maestras=Array.from({length:ramas},()=>[])
 const giro=rnd(0,tau)
 for(const b of grupos){
  const a=((Math.atan2(b.c.z-horca.z,b.c.x-horca.x)-giro)%tau+tau)%tau
  maestras[min(ramas-1,a/tau*ramas|0)].push(b)
 }
 const trazos=[]
 trazos.push({p:[V(0,-.12,0),V(codo[0]*.12-codo[1]*.16,Y*.3,codo[1]*.12+codo[0]*.16),V(codo[0]*.72,Y*.68,codo[1]*.72),horca],
  r:[tallo*1.16,tallo*.93,tallo*.86,tallo*.8],pasos:[9,4],lados:[9,5],raices:.62})
 maestras.forEach((lista,i)=>{
  if(!lista.length)return
  const m=lista.reduce((v,b)=>v.add(b.c),V()).divideScalar(lista.length)
  // Las ramas nacen a alturas distintas: ninguna horquilla queda en corona.
  const nace=horca.clone().lerp(V(codo[0]*.72,Y*.68,codo[1]*.72),recto?i*.21:(i%3)*.17)
  const fin=V(nace.x+(m.x-nace.x)*.82,m.y-(recto?.5:.85),nace.z+(m.z-nace.z)*.82)
  const medio=nace.clone().lerp(fin,.5);medio.y+=recto?.1:-.3+rnd(-.12,.2)
  medio.x+=rnd(-.3,.3);medio.z+=rnd(-.3,.3)
  const g=tallo*(.42+.045*min(6,lista.length))
  const puntos=[nace,medio,fin]
  trazos.push({p:puntos,r:[g,g*.76,g*.5],pasos:[6,3],lados:[6,4]})
  const curva=new T.CatmullRomCurve3(puntos,false,'centripetal')
  lista.forEach((b,j)=>{
   const d=curva.getPoint(.42+.55*((j*.618+.2)%1)),e=V(b.c.x,b.c.y-b.ry*.25,b.c.z)
   const q=d.clone().lerp(e,.55);q.y-=.22*d.distanceTo(e)*.4;q.x+=rnd(-.14,.14);q.z+=rnd(-.14,.14)
   trazos.push({p:[d,q,e],r:[g*.4,g*.27,g*.14],pasos:[3,1],lados:[4,3],menor:true})
  })
 })
 // Ramas bajas secas y podadas, muy visibles en los troncos de las fotos.
 for(let i=0;i<muñones;i++){
  const k=.42+.5*(i+rnd())/muñones,a=i*oro+rnd(),x=codo[0]*k*k,z=codo[1]*k*k,l=rnd(.28,.95)
  trazos.push({p:[V(x,Y*k,z),V(x+cos(a)*l*.6,Y*k+l*.1,z+sin(a)*l*.6),V(x+cos(a)*l,Y*k+l*.34,z+sin(a)*l)],
   r:[tallo*.27,tallo*.19,tallo*.11],pasos:[2,1],lados:[4,3],punta:true,solo:true})
 }
 const crear=cerca=>{
  const l=lena(),n=cerca?0:1
  for(const q of trazos)if(cerca||!q.solo)l.tubo(q.p,q.r,q.pasos[n],q.lados[n],{raices:q.raices,punta:q.punta})
  const f=follaje(),azar=sorteo(semilla*7+3)
  for(const b of grupos)borla(f,b,{celda,cerca,centro,altoCopa:alto,bajoCopa:bajo,rnd:azar,cae})
  return [l.cerrar(),f.cerrar()]
 }
 const alta=crear(true),baja=crear(false)
 alta.forEach((g,i)=>g.userData.lejos=baja[i])
 return alta
}

// Cada familia del pinar tiene dos pies distintos. Las proporciones son
// las que ya usaba la ortofoto: ancha, abierta, inclinada y fina.
const modelos={
 pino0:{semilla:11,cruz:.5,codo:[.5,.2],ramas:5,muñones:3,pisos:[{x:.15,z:0,y:8.1,R:4.35,cae:1.75,n:19,r:1.42}]},
 pino1:{semilla:23,cruz:.4,codo:[-.35,.3],ramas:4,muñones:2,pisos:[{x:-2.05,z:.5,y:8.15,R:2.5,cae:.95,n:8,r:1.28},{x:2.25,z:-.7,y:7.45,R:2.35,cae:.85,n:7,r:1.24},{x:.3,z:2.2,y:6.6,R:1.3,cae:.4,n:3,r:1.04}]},
 pino2:{semilla:37,cruz:.55,codo:[1.25,-.35],ramas:4,muñones:4,pisos:[{x:.95,z:-.25,y:8.2,R:3.75,cae:1.45,n:15,r:1.4},{x:-1.65,z:.9,y:6.55,R:1.35,cae:.4,n:3,r:1.02}]},
 pino3:{semilla:53,cruz:.62,codo:[-.4,-.45],ramas:4,muñones:6,tallo:.2,pisos:[{x:-.2,z:-.2,y:8.3,R:3.7,cae:2.15,n:14,r:1.45}]},
 pino4:{semilla:71,cruz:.46,codo:[-.85,.5],ramas:5,muñones:3,pisos:[{x:-.4,z:.2,y:8.05,R:4.2,cae:1.5,n:16,r:1.44},{x:2.75,z:1.1,y:6.75,R:1.25,cae:.35,n:3,r:1}]},
 pino5:{semilla:97,cruz:.58,codo:[.75,.75],ramas:4,muñones:5,pisos:[{x:.6,z:.6,y:8.25,R:3.95,cae:1.95,n:16,r:1.42}]},
 // Hoja ancha: copa redonda desde media altura, más clara.
 hoja0:{semilla:131,cruz:.36,codo:[.15,.1],ramas:5,tallo:.27,celda:1,borlas:1.28,recto:true,pisos:[{x:0,z:0,y:8,R:2.9,cae:1.7,n:8,r:1.55},{x:0,z:0,y:5.4,R:4.1,cae:.5,n:12,r:1.6}]},
 hoja1:{semilla:151,cruz:.33,codo:[-.2,.25],ramas:5,tallo:.26,celda:1,borlas:1.3,recto:true,pisos:[{x:.2,z:0,y:8.05,R:2.2,cae:1.2,n:5,r:1.45},{x:-.2,z:.2,y:6.5,R:3.6,cae:.8,n:9,r:1.5},{x:.1,z:0,y:4.6,R:3.7,cae:.2,n:8,r:1.45}]},
 llora:{semilla:173,cruz:.45,codo:[.3,-.2],ramas:5,tallo:.3,celda:1,cae:1.75,borlas:1.05,recto:true,pisos:[{x:0,z:0,y:7.9,R:4,cae:2,n:17,r:1.5}]}
}
export const esArbol=g=>/^(madera|copa)\./.test(g)
// Seto recortado: un tramo de 1,5 × 1,4 × 1 m con los cantos vivos algo
// comidos. Las hojas van pegadas a la cara y sobresalen en el borde alto.
export const SETO=[1.5,1.4,1],MATA=[1.3,1.2,1.3]
function tramoSeto(cerca){
 const f=follaje(),rnd=sorteo(cerca?613:617),[L,H,D]=SETO
 const luz=(q,p)=>clip(.1+.72*pow(clip(p.y/H),1.3)+.2*q.y)
 const g=new T.BoxGeometry(L,1,1,cerca?4:2,cerca?4:2,2),a=g.attributes.position,ap=[]
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),v=a.getY(i)+.5,w=a.getZ(i)*2,canto=1-.1*pow(Math.abs(w),4)*v
  const barriga=.8+.12*sin(v*PI)+.025*sin(x*7+v*5)*(Math.abs(x)<L*.49?1:0)
  ap.push(f.vertice(V(x,v*(H*.93)*canto,w*D*.5*barriga),V(0,.35+.6*v*v,w).normalize(),1/3,1.5,[clip(.04+.5*v),0,.5,0]))
 }
 for(const k of g.index.array)f.ix.push(ap[k])
 const poner=(n,sitio)=>{for(let i=0;i<n;i++){
  const {p,q,u,v,t}=sitio(i,(i+.5)/n)
  f.lamina(p,u.multiplyScalar(t),v.multiplyScalar(t),V(q.x*.2,q.y*.8+.35,q.z).normalize(),luz,rnd(),1,q,2)
 }}
 const t0=cerca?.27:.42
 for(const s of [-1,1])poner(cerca?17:6,(i,k)=>{
  const y=.12+.98*((i*.618)%1)*(H-.2),x=(k-.5)*L,q=V(rnd(-.3,.3),.12,s).normalize()
  const giro=rnd(-.5,.5),alza=rnd(.1,.42)
  return {p:V(x,y,s*D*(.43+.07*rnd())),q,u:V(cos(giro),sin(giro),s*rnd(-.25,.25)),v:V(-sin(giro),cos(giro),s*alza),t:t0*rnd(.85,1.2)}
 })
 // Lomo: hojas casi tumbadas y brotes tiernos que rompen la línea del corte.
 poner(cerca?12:4,(i,k)=>{
  const a=i*oro,b=rnd(.15,.5)
  return {p:V((k-.5)*L,H*rnd(.93,.99),D*.36*sin(i*2.1)),q:V(0,1,.2*sin(i)).normalize(),u:V(cos(a),rnd(-.15,.15),sin(a)),v:V(-sin(a),b,cos(a)),t:t0*rnd(.8,1.15)}
 })
 poner(cerca?9:3,(i,k)=>{
  const a=rnd(-.6,.6)
  return {p:V((k-.5)*L,H*rnd(.97,1.05),D*rnd(-.38,.38)),q:V(0,1,0),u:V(cos(a),0,sin(a)),v:V(rnd(-.25,.25),1,rnd(-.3,.3)).normalize(),t:t0*rnd(.45,.75)}
 })
 // Testeros: solo se ven donde el seto termina en un paso.
 for(const s of [-1,1])poner(cerca?7:2,i=>({p:V(s*L*.5,.16+i*(cerca?.18:.6),D*.27*sin(i*2.4+1)),q:V(s,.1,0).normalize(),u:V(0,rnd(-.3,.3),1),v:V(s*.25,1,0),t:t0*rnd(.85,1.05)}))
 return f.cerrar()
}
// Mata sin podar: varias matitas juntas que nacen a ras del suelo.
function mata(semilla,cerca){
 const f=follaje(),rnd=sorteo(semilla),alto=MATA[1]
 const bultos=[[0,.62,0,.44],...Array.from({length:4},(_,i)=>[cos(i*1.571+semilla)*.33,rnd(.34,.5),sin(i*1.571+semilla)*.33,rnd(.3,.37)])]
 for(const [x,y,z,r] of bultos){
  const luz=(q,p)=>clip(.08+.7*pow(clip(p.y/alto),1.15)+.24*q.y)
  const normal=q=>V(q.x+x*.9,q.y*.8+.45,q.z+z*.9).normalize()
  const c=V(x,y,z),tono=rnd()
  f.masa(c,r*.82,min(y,r*1.02),cerca?1:0,luz,normal,tono,rnd,1,1.5)
  const n=cerca?11:4
  for(let i=0;i<n;i++){
   const h=1-(i+.5)/n*1.45,a=i*oro+tono*7,s=sqrt(max(0,1-h*h)),q=V(cos(a)*s,h,sin(a)*s)
   const lado=V(-sin(a),rnd(-.4,.4),cos(a)).normalize(),t=r*rnd(.62,.85)*(cerca?1:1.45)
   const v=V().crossVectors(q,lado).normalize().addScaledVector(q,rnd(.25,.75)).normalize()
   const p=V(x+q.x*r*.88,max(.1,y+q.y*r*.95),z+q.z*r*.88)
   f.lamina(p,lado.multiplyScalar(t),v.multiplyScalar(t),normal(q),luz,rnd(),1,q,2)
  }
 }
 return f.cerrar()
}

const piezas={}
export function plantarModelos(geo){
 for(const [n,m] of Object.entries(modelos)){
  piezas[n]=modelo(m);[geo['madera.'+n],geo['copa.'+n]]=piezas[n]
 }
 for(const [n,crear] of [['seto',tramoSeto],['mata0',c=>mata(709,c)],['mata1',c=>mata(727,c)]]){
  geo['copa.'+n]=crear(true);geo['copa.'+n].userData.lejos=crear(false)
 }
}
// Unos pocos pies fuera del inventario general, como los del parque de Levante.
export function plantarAparte(scene,lista){
 const porModelo=lista.reduce((m,q)=>m.set(q.modelo,[...m.get(q.modelo)||[],q]),new Map())
 const {copa,madera,sombra}=scene.userData.arboleda,m=new T.Matrix4(),r=new T.Quaternion(),Y=V(0,1,0),c=new T.Color()
 for(const [n,filas] of porModelo)piezas[n].forEach((g,k)=>{
  const o=new T.InstancedMesh(g,k?copa:madera,filas.length)
  filas.forEach((q,i)=>{
   o.setMatrixAt(i,m.compose(V(q.x,q.y||0,q.z),r.setFromAxisAngle(Y,q.a),V(q.w/VUELO,q.h/ALTO,q.w/VUELO)))
   o.setColorAt(i,c.set(k?q.hoja:q.madera))
  })
  o.name='Pinos del parque';o.castShadow=o.receiveShadow=true;if(k)o.customDepthMaterial=sombra
  o.renderOrder=k?14:0;o.computeBoundingSphere();o.matrixAutoUpdate=false;scene.add(o)
  if(filas.length>1)recortarInstancias(scene,o,{margen:.6})
 })
}

// Dónde está cada copa: centro, semiejes y si es de árbol, en casillas de ocho metros.
// Los lotes solo dibujan lo que queda cerca, así que esto no se le puede preguntar a la escena.
function censo(scene){
 let C=scene.userData.censoCopas;if(C)return C
 C=scene.userData.censoCopas=new Map()
 const A=scene.userData.arboleda,m=new T.Matrix4(),v=new T.Vector3(),e=new T.Vector3()
 const suma=(forma,matrices,n,mundo)=>{
  forma.boundingBox||forma.computeBoundingBox()
  const {min:a,max:b}=forma.boundingBox
  for(let i=0;i<n;i++){
   m.fromArray(matrices,i*16);if(mundo)m.premultiply(mundo)
   e.setFromMatrixScale(m);if(e.x<.05)continue
   v.addVectors(a,b).multiplyScalar(.5).applyMatrix4(m)
   const c={x:v.x,y:v.y,z:v.z,r:(e.x*(b.x-a.x)+e.z*(b.z-a.z))/4,h:e.y*(b.y-a.y)/2,arbol:b.y>=4},k=(v.x>>3)+','+(v.z>>3)
   ;(C.get(k)||C.set(k,[]).get(k)).push(c)
  }
 }
 for(const q of scene.userData.copas||[])suma(q.forma,q.matrices,q.n)
 scene.traverse(o=>{
  if(o.isInstancedMesh&&!o.userData.campo&&(o.material===A.copa||o.material===A.palma)){
   o.updateMatrixWorld()
   const matrices=matricesCompletas(o)
   suma(o.geometry,matrices,matrices.length/16,o.matrixWorld)
  }
 })
 return C
}
export function copasEn(scene,x,z,casillas=1){
 const C=censo(scene),L=[],i0=x>>3,j0=z>>3
 for(let i=-casillas;i<=casillas;i++)for(let j=-casillas;j<=casillas;j++){const q=C.get((i0+i)+','+(j0+j));if(q)L.push(...q)}
 return L
}
// Cuánto hay de copa en un punto: 0 fuera, 1 bien adentro.
export function fronda(scene,x,y,z){
 let k=0
 for(const c of copasEn(scene,x,z)){
  if(c.h<.8)continue
  const d=Math.hypot((x-c.x)/c.r,(y-c.y)/c.h,(z-c.z)/c.r)
  if(d<1.12)k=max(k,min(1,(1.12-d)/.24))
 }
 return k
}

// Lámina con tres dibujos: acículas, hojas y ramas colgantes.
// Canal rojo: contorno. Canal verde: luz pintada en cada aguja.
export function laminas(){
 const n=256,cv=document.createElement('canvas'),c=cv.getContext('2d',{willReadFrequently:true})
 cv.width=n*3;cv.height=n;c.fillStyle='#000';c.fillRect(0,0,n*3,n);c.lineCap='round'
 const rnd=sorteo(905)
 const tinta=v=>`rgb(255,${Math.round(255*clip(v))},0)`
 // Haz de acículas: ramilletes que nacen de una rama y se abren hacia arriba.
 for(let capa=0;capa<3;capa++)for(let i=0;i<17;i++){
  const a=rnd(-PI*.98,PI*.98),d=rnd(6,[74,58,34][capa]),x=n/2+sin(a)*d,y=n*.55-cos(a)*d*.92
  for(let j=0;j<14;j++){
   const b=a*.72+(j-6.5)*.155+rnd(-.1,.1),l=rnd(32,52)*(1-.03*Math.abs(j-6.5))
   const X=x+sin(b)*l,Y=y-cos(b)*l
   c.strokeStyle=tinta(.3+.22*capa+rnd(-.1,.18));c.lineWidth=rnd(2.5,4)
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2+rnd(-3,3),(y+Y)/2+2,X,Y);c.stroke()
  }
 }
 // Hojas sueltas de chopo y morera, con nervio y media cara en sombra.
 const hoja=(x,y,l,a,v)=>{
  c.save();c.translate(x,y);c.rotate(a)
  for(const s of [-1,1]){c.fillStyle=tinta(v+s*.09);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*l*.62,-l*.12,s*l*.44,-l*.72,0,-l);c.fill()}
  c.restore()
 }
 c.save();c.beginPath();c.rect(n+2,0,n-4,n);c.clip()
 for(let capa=0;capa<3;capa++)for(let i=0;i<34;i++){
  const a=i*oro+capa,d=sqrt((i+.5)/34)*[92,84,66][capa]
  hoja(n*1.5+cos(a)*d,n/2+sin(a)*d+12,rnd(27,38),rnd(-1.3,1.3)+cos(a)*.7,.32+.2*capa+rnd(-.08,.13))
 }
 c.restore()
 c.save();c.beginPath();c.rect(2*n+2,0,n-4,n);c.clip()
 for(let i=0;i<9;i++){
  const x=2*n+24+i*26+rnd(-6,6),fin=n*rnd(.5,.98),v=.34+.4*rnd()
  c.strokeStyle=tinta(v*.7);c.lineWidth=3;c.beginPath();c.moveTo(x,0);c.lineTo(x+rnd(-6,6),fin-12);c.stroke()
  for(let y=2,j=0;y<fin;y+=8.5,j++)hoja(x,y,rnd(19,25),PI+(j%2?1:-1)*rnd(.35,.75),v+rnd(-.1,.14))
 }
 c.restore()
 return {value:reducir(cv)}
}

// Las reducciones se calculan aquí para conservar la superficie dibujada:
// con el promedio normal las agujas desaparecerían al alejarse.
export function reducir(cv){
 let w=cv.width,h=cv.height
 const src=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,niveles=[];let dato=new Uint8Array(w*h*4)
 // El lienzo empieza por arriba; la textura, por abajo.
 for(let y=0;y<h;y++)dato.set(src.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4)
 // El verde fuera del dibujo toma un tono medio para no ribetear de negro.
 for(let i=0;i<dato.length;i+=4){const r=dato[i];dato[i+1]=r>8?min(255,dato[i+1]*255/r):128;dato[i+3]=255}
 // Cuántos puntos hay de cada valor: con eso se sabe de una vez cuánto hay que subir cada reducción.
 const cuenta=d=>{const n=new Uint32Array(256);for(let i=0;i<d.length;i+=4)n[d[i]]++;return n}
 const n0=cuenta(dato);let lleno=0;for(let k=128;k<256;k++)lleno+=n0[k];const meta=lleno/(w*h)
 niveles.push({data:dato,width:w,height:h})
 while(w>1||h>1){
  const W=max(1,w>>1),H=max(1,h>>1),b=new Uint8Array(W*H*4),sx=w/W,sy=h/H
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let q=0;q<4;q++){
   const x0=x*sx|0,y0=y*sy|0,x1=min(w-1,x0+1),y1=min(h-1,y0+1)
   b[(y*W+x)*4+q]=(dato[(y0*w+x0)*4+q]+dato[(y0*w+x1)*4+q]+dato[(y1*w+x0)*4+q]+dato[(y1*w+x1)*4+q])/4
  }
  const n=cuenta(b);let suma=0,k=255;for(;k>31&&(suma+=n[k])<meta*W*H;k--);
  const alza=min(4,max(1,127.5/max(1,k))),s=b.slice();for(let i=0;i<s.length;i+=4)s[i]=min(255,s[i]*alza)
  niveles.push({data:s,width:W,height:H});dato=b;w=W;h=H
 }
 const t=new T.DataTexture(niveles[0].data,cv.width,cv.height);t.mipmaps=niveles;t.generateMipmaps=false
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true
 return t
}

// Que ninguna rama tape a quien juega: lo que se cruza entre la cámara y el personaje se abre en un hueco
// de borde suave, y lo que roza la lente se deshace. `ventana` es el pecho del personaje y cuánto se abre;
// solo la enciende la cámara de seguimiento, así que fotos, vistas y escenas salen enteras.
// Con la lente metida en una copa se abre más, y desde más lejos: `cerca` son los metros que se deshacen.
export const asoma={ventana:{value:new T.Vector4()},hueco:{value:.95},cerca:{value:.95}}
// `mas`: un tronco es grueso y se aparta desde algo más lejos que una hoja.
export const ASOMA=`uniform vec4 ventana;uniform float hueco,cerca;
void asomar(vec3 v,float mas){
 if(ventana.w<.01)return;
 vec3 q=-(viewMatrix*vec4(ventana.xyz,1.)).xyz;
 float falta=q.z-v.z,k=smoothstep(.30+mas*.5,cerca+mas,v.z);
 if(falta>.25){
  vec2 a=(v.xy/v.z-q.xy/q.z)*q.z;
  k*=mix(1.,smoothstep(hueco*.62,hueco*1.12,length(a*vec2(1.,.66))),smoothstep(.25,.85,falta));
 }
 k=mix(1.,k,ventana.w);
 if(k<.996&&k<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
}
void asomar(vec3 v){asomar(v,0.);}
`

const comunCopa='attribute vec4 penacho;varying vec4 vPenacho;varying vec2 vLamina;\n'
// La copa parte del material del camping, con su sol y su niebla.
export function materialCopa(mat,lamina,viento,vientoGLSL){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,alphaToCoverage:true})
 // Cobertura por muestras sin tocar la opacidad del lienzo: si se escribiera,
 // la página asomaría entre las agujas.
 Object.assign(m,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 m.onBeforeCompile=s=>{
  mat.userData.sol(s)
  Object.assign(s.uniforms,{lamina,viento},asoma)
  s.vertexShader=vientoGLSL+comunCopa+'uniform float viento;varying vec3 vMundo;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vPenacho=penacho;vLamina=uv;
   vec3 mundo=(instanceMatrix*vec4(transformed,1.)).xyz;
   float racha=brisa(viento,mundo.xz,.19)-.49;
   mundo+=vec3(.051,.012,-.112)*racha*smoothstep(1.6,9.,mundo.y);
   // Cada punta tiembla por su cuenta.
   mundo+=penacho.w*(.018+.045*max(0.,racha))*vec3(sin(viento*2.7+mundo.x*2.1+penacho.z*9.),.6*sin(viento*3.3+mundo.z*2.3),cos(viento*2.4+mundo.z*1.9+penacho.z*7.));
   vMundo=mundo;
   mvPosition=modelViewMatrix*vec4(mundo,1.);
   gl_Position=projectionMatrix*mvPosition;`)
   // La niebla y la distancia usan la misma posición movida.
   .replace('vViewPosition = - mvPosition.xyz;','vViewPosition=-mvPosition.xyz;')
  s.fragmentShader='varying vec4 vPenacho;varying vec2 vLamina;varying vec3 vMundo;uniform sampler2D lamina;\n'+ASOMA+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   asomar(vViewPosition);
   vec4 dibujo=vec4(1.,.3,0.,1.);
   if(vPenacho.y>.5){
    dibujo=texture2D(lamina,vLamina);
    float borde=clamp((dibujo.r-.5)/max(fwidth(dibujo.r),.0001)+.5,0.,1.);
    if(borde<.02)discard;
    diffuseColor.a=borde;
   }else{
    // La masa lleva el mismo dibujo de agujas, proyectado y en sombra.
    vec2 q=(vMundo.xz+vMundo.y*vec2(.66,.44))*vLamina.y;
    vec4 d=texture2D(lamina,vec2(vLamina.x+(.08+.84*fract(q.x))/3.,.08+.84*fract(q.y)));
    dibujo.g=mix(.24,.24+.5*d.g,smoothstep(.3,.6,d.r));
   }
   float luzCopa=vPenacho.x;
   vec3 sombraVerde=vec3(.4,.53,.56),solVerde=vec3(1.86,1.56,.96);
   diffuseColor.rgb*=mix(sombraVerde,solVerde,smoothstep(.12,.98,luzCopa));
   diffuseColor.rgb*=(.62+.62*dibujo.g)*(.9+.2*vPenacho.z);
   diffuseColor.rgb+=vec3(.05,.046,.002)*smoothstep(.55,1.,dibujo.g)*luzCopa*min(1.,vPenacho.y);`)
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <opaque_fragment>',`
   #if NUM_DIR_LIGHTS>0
   // A contraluz las puntas dejan pasar el sol.
   float contra=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)),4.);
   outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.34,.36,.1)*contra*min(1.,vPenacho.y)*(.25+.75*luzCopa);
   #endif
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'copa-penachos'
 return m
}
// La sombra repite el contorno de los penachos: motea el suelo de verdad.
export function sombraCopa(lamina,claros,sol){
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.uniforms.lamina=lamina;s.uniforms.claros=claros;s.uniforms.sol=sol
  s.vertexShader=comunCopa+'varying vec2 vClaro;uniform vec2 sol;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vPenacho=penacho;vLamina=uv;vec3 q=(instanceMatrix*vec4(transformed,1.)).xyz;vClaro=q.xz+sol*q.y;`)
  s.fragmentShader='varying vec4 vPenacho;varying vec2 vLamina,vClaro;uniform sampler2D lamina,claros;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   // Los claros siguen la dirección del sol: atraviesan todas las borlas a la
   // vez y llegan al suelo. Van anclados al camping, sin bailar con Anahí.
   if(vPenacho.y>.5&&texture2D(lamina,vLamina).r<.5)discard;
   float claro=texture2D(claros,vClaro*.052).r*.55+texture2D(claros,vClaro*.171).r*.45;
   // Los setos (tipo 2 y masa de dibujo menudo) son espesos y no los tienen.
   if(vPenacho.y<1.5&&!(vPenacho.y<.5&&vLamina.y>1.)&&claro>(vPenacho.y>.5?.545:.5))discard;`)
 }
 return m
}
// Corteza de piñonero: placas largas gris rosado y grietas oscuras.
export function materialMadera(mat,trama){
 const m=new T.MeshLambertMaterial()
 m.onBeforeCompile=s=>{
  mat.userData.sol(s);Object.assign(s.uniforms,{trama},mat.userData.pasos,asoma)
  s.vertexShader='varying vec2 vCorteza;varying vec3 vMundo;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vMundo=(instanceMatrix*vec4(transformed,1.)).xyz;vCorteza=uv;`)
  s.fragmentShader=mat.userData.declaraciones+ASOMA+`varying vec2 vCorteza;varying vec3 vMundo;uniform sampler2D trama;
  vec2 azarC(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
  // Palmeras: el fuste con sus anillos y grietas, y los tacones de las hojas cortadas.
  vec3 cortezaPalma(vec3 tinte,vec2 c,vec3 m,float lejos){
   if(c.x>-2.5){
    float a=-(c.x+1.),y=c.y;vec4 v=texture2D(trama,vec2(a*2.,y*.29)),w=texture2D(trama,vec2(a*6.,y*.12));
    float t=fract(y*6.4+(v.r-.5)*1.1),aro=smoothstep(0.,.20,t)*(1.-.30*smoothstep(.55,1.,t)),raja=smoothstep(.36,.56,w.g);
    return tinte*mix((.42+.62*aro)*(.66+.42*raja)*(.80+.42*v.b),.86,lejos);
   }
   float u=abs(-(c.x+3.)-.5)*2.,f=texture2D(trama,vec2(c.x*2.3,m.y*1.7+c.y*.2)).g;
   if(c.y>1.5)return mix(tinte*1.75,vec3(.50,.40,.27),.45)*(.72+.45*f)*(1.-.45*smoothstep(2.4,3.,c.y));
   return tinte*(.40+.85*c.y)*(.72+.52*f)*(1.-.25*u*u);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   asomar(vViewPosition,.6);
   float lejosC=smoothstep(9.,34.,length(vViewPosition));
   if(vCorteza.x<-.5){
    vec3 tallo=cortezaPalma(diffuseColor.rgb,vCorteza,vMundo,lejosC);
    diffuseColor.rgb=mix(tallo,vec3(.40,.31,.21),.30*(1.-smoothstep(0.,.40,vMundo.y)))*(.72+.28*smoothstep(0.,.55,vMundo.y))*sombraPasos(vMundo);
   }else{
   vec4 veta=texture2D(trama,vec2(vCorteza.x*.42,vCorteza.y*.13));
   float placa=1.,tonoC=.5;
   if(lejosC<.99){
    vec2 c=vec2(vCorteza.x*9.2,vCorteza.y*3.1)+(veta.rg-.5)*1.5,celda=floor(c);
    float d1=9.,d2=9.;
    for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
     vec2 o=celda+vec2(float(i),float(j)),z=azarC(o);float d=length(o+.15+.7*z-c);
     if(d<d1){d2=d1;d1=d;tonoC=z.x;}else if(d<d2)d2=d;
    }
    placa=smoothstep(.03,.24,d2-d1);
   }
   vec3 gris=vec3(.235,.185,.15),teja=vec3(.34,.185,.105);
   vec3 piel=mix(diffuseColor.rgb,mix(gris,teja,tonoC*.7+.3*veta.b),.62);
   float luzC=mix(mix(.52,1.02+.26*(tonoC-.5),placa),.86,lejosC)+.5*(veta.r-.5);
   // El pie recoge polvo claro y la copa le quita luz a las ramas altas.
   piel=mix(piel,vec3(.42,.32,.21),.38*(1.-smoothstep(.0,.55,vMundo.y+.2*veta.g)));
   luzC*=.7+.3*smoothstep(0.,.7,vMundo.y);
   diffuseColor.rgb=piel*max(.2,luzC)*sombraPasos(vMundo);
   }`)
 }
 m.customProgramCacheKey=()=>'madera-pinar'
 return m
}
