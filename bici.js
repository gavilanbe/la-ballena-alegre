import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {deshace} from './luz-personas.js'

// Bicicleta de paseo con cuadro abierto. Origen entre los dos apoyos,
// eje X de giro de las ruedas y avance en +Z, igual que Anahí.
const {sin,cos,PI}=Math,tau=2*PI,R=.23,dist=.43,biela=.104
const claro=0xffefcf,oscuro=0x20333b,metal=0xa2b4bb,cromo=0xdde8e5,goma=0x29333a,
 cacao=0x70372b,cuero=0xb8613c,oro=0xffb539,rojo=0xef4e39,verde=0x125862,luz=0xfff4a8,marco=-1
const perfiles=new Map()
const esmalte=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.18})
esmalte.onBeforeCompile=deshace
const grupo=(padre,x=0,y=0,z=0)=>{
 const g=new T.Group();padre.add(g);g.position.set(x,y,z);return g
}
// Una sola geometría por pieza que gira. Las dos bicicletas comparten
// plantillas, salvo la capa de color de cuadro y horquilla.
function fundir(nombre,dibujar){
 if(perfiles.has(nombre))return perfiles.get(nombre)
 const pos=[],nrm=[],rgb=[],ids=[],caras=[],c=new T.Color(),up=new T.Vector3(0,1,0)
 const sumar=(g,h,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
  if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  const {position:p,normal:n}=g.attributes,off=pos.length/3
  pos.push(...p.array);nrm.push(...n.array)
  c.set(h===marco?claro:h)
  if(h===marco)ids.push([off,off+p.count])
  for(let i=0;i<p.count;i++)rgb.push(c.r,c.g,c.b)
  const ix=g.index
  for(let i=0;i<(ix?.count??p.count);i++)caras.push(off+(ix?ix.getX(i):i))
 }
 const tubo=(h,r,a,b,k=8)=>{
  const d=new T.Vector3(...a),e=new T.Vector3(...b),v=e.clone().sub(d),u=d.lerp(e,.5)
  const g=new T.CylinderGeometry(r,r,v.length(),k)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  sumar(g,h,u.x,u.y,u.z)
 }
 const curva=(h,r,ps,k=7)=>{
  const path=new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p)))
  sumar(new T.TubeGeometry(path,ps.length*2,r,k),h)
 }
 const caja=(h,x,y,z,w,a,l,r=0,u=0,v=0,wz=0)=>sumar(r?new RoundedBoxGeometry(w,a,l,1,r):new T.BoxGeometry(w,a,l),h,x,y,z,u,v,wz)
 const bola=(h,x,y,z,rx,ry=rx,rz=rx)=>sumar(new T.SphereGeometry(1,12,7).scale(rx,ry,rz),h,x,y,z)
 const aro=(h,x,y,z,r,d,k=8,N=40)=>sumar(new T.TorusGeometry(r,d,k,N),h,x,y,z,0,PI/2)
 dibujar({sumar,tubo,curva,caja,bola,aro})
 const g=new T.BufferGeometry()
 for(const [key,value] of [['position',pos],['normal',nrm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(value,3))
 g.setIndex(caras)
 const pieza={g,ids};perfiles.set(nombre,pieza)
 return pieza
}
function rueda({aro,tubo,caja}){
 aro(goma,0,0,0,.209,.021,10,52)
 aro(cromo,0,0,0,.187,.009,6)
 tubo(metal,.019,[-.043,0,0],[.043,0,0],14)
 for(let s of [-1,1]){
  aro(claro,.019*s,0,0,.205,.0037,5)
  tubo(cromo,.027,[.021*s,0,0],[.026*s,0,0],14)
  for(let i=0;i<10;i++){
   const a=tau*(i+(s>0?.5:0))/10,b=a+(i%2?.54:-.54)
   tubo(metal,.0021,[s*.022,.022*cos(b),.022*sin(b)],[0,.186*cos(a),.186*sin(a)],4)
  }
  caja(oro,.004*s,.147,0,.006,.02,.053,.004)
 }
 tubo(oscuro,.0038,[0,-.183,0],[0,-.158,0])
 caja(claro,0,-.133,0,.011,.014,.042)
}
function guardabarros(kit,z,delante){
 const {curva,tubo}=kit
 const arco=(x,r)=>Array.from({length:13},(_,i)=>{
  const a=(delante?-1.42:-1.67)+i*(delante?2.16:2.81)/12
  return [x,R+r*cos(a),z+r*sin(a)]
 })
 curva(claro,.013,arco(0,.248))
 for(let s of [-1,1]){
  curva(claro,.009,arco(.018*s,.245))
  curva(marco,.0034,arco(.014*s,.256))
  tubo(metal,.0041,[.041*s,R,z],[.021*s,R+.081,z-.233])
 }
}
function cuadro(kit){
 const {tubo,curva,bola,caja}=kit
 guardabarros(kit,-dist,false)
 const pedal=[0,R,0]
 tubo(marco,.022,pedal,[0,.443,-.08],12)
 tubo(metal,.015,[0,.424,-.074],[0,.5,-.103],12)
 tubo(oscuro,.025,[0,.411,-.069],[0,.433,-.077])
 curva(marco,.024,[pedal,[0,.267,.083],[0,.327,.209],[0,.477,.316],[0,.548,.349]],12)
 curva(marco,.013,[[0,.373,-.052],[0,.363,.075],[0,.406,.215],[0,.576,.349]],10)
 tubo(marco,.028,[0,.507,.349],[0,.622,.349],14)
 tubo(claro,.03,[0,.584,.349],[0,.601,.349])
 tubo(oro,.029,[0,.568,.349],[0,.578,.349])
 tubo(claro,.0261,[0,.278,.113],[0,.303,.163])
 tubo(oro,.0261,[0,.303,.163],[0,.309,.175])
 tubo(metal,.033,[-.082,R,0],[.082,R,0])
 for(let s of [-1,1]){
  tubo(marco,.013,[.036*s,R,-dist],[.031*s,R,0])
  tubo(marco,.011,[.036*s,R,-dist],[.021*s,.418,-.072])
  tubo(cromo,.015,[.041*s,R,-dist],[.052*s,R,-dist])
  curva(metal,.006,[[.036*s,R,-dist],[.061*s,.395,-.484],[.081*s,.508,-.539]])
  tubo(metal,.005,[.036*s,R,-dist],[.074*s,.508,-.32])
  tubo(metal,.008,[.081*s,.514,-.581],[.081*s,.514,-.279])
  tubo(metal,.005,[.081*s,.514,-.279],[.016*s,.41,-.083])
  caja(cuero,.058*s,.521,-.432,.036,.014,.319,.005)
  caja(cromo,0,.513,-.434+.131*s,.171,.011,.012)
  caja(oscuro,.039*s,.536,-.397,.011,.012,.312)
  tubo(metal,.007,[.041*s,.46,-.135],[.016*s,.468,-.088])
 }
 // Sillín de piel con ribete, remaches y muelles.
 bola(cacao,0,.482,-.126,.116,.031,.087)
 bola(cuero,0,.495,-.126,.118,.027,.087)
 bola(cuero,0,.491,-.059,.063,.024,.087)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)bola(cromo,.059*s,.448+i*.009,-.143,.017,.007,.017)
  bola(oro,.071*s,.492,-.194,.007)
 }
 caja(oscuro,0,.488,-.584,.091,.052,.034,.011)
 caja(rojo,0,.489,-.6,.074,.036,.016,.006)
 caja(0xff9b68,0,.496,-.61,.045,.006,.003)
 caja(claro,0,.537,-.538,.099,.009,.056,.003)
 caja(rojo,0,.543,-.538,.076,.005,.033)
}
const horquillaZ=.349,puñoY=.782,puñoZ=.27,puñoX=.235
function direccion(kit){
 const {tubo,curva,caja,bola,sumar}=kit
 const eje=dist-horquillaZ
 guardabarros(kit,eje,true)
 tubo(cromo,.017,[0,.494,0],[0,.716,0],12)
 tubo(oscuro,.028,[0,.618,0],[0,.634,0],12)
 tubo(verde,.024,[0,.641,0],[0,.657,0],12)
 tubo(cromo,.022,[0,.715,0],[0,.724,.015])
 bola(oscuro,0,.721,.014,.035,.026,.023)
 for(const s of [-1,1]){
  curva(marco,.014,[[s*.041,R,eje],[s*.049,.28,eje-.032],[s*.049,.428,.003],[s*.031,.501,0],[0,.504,0]],10)
  tubo(cromo,.014,[.043*s,R,eje],[.058*s,R,eje])
  curva(cromo,.012,[[0,.724,.012],[.107*s,.729,.011],[.147*s,.761,-.028],[.191*s,puñoY,puñoZ-horquillaZ],[s*.289,puñoY,puñoZ-horquillaZ]],10)
  const punta=x=>[s*x,puñoY,puñoZ-horquillaZ]
  tubo(cuero,.021,punta(.18),punta(.293),14)
  for(let i=0;i<4;i++)tubo(cacao,.022,punta(.186+i*.031),punta(.191+i*.031),12)
  tubo(cromo,.022,punta(.293),punta(.302),14)
  tubo(oscuro,.025,punta(.174),punta(.184),12)
  curva(metal,.006,[punta(.177),[.176*s,.766,-.038],[s*.213,.758,-.021],[s*.274,.748,-.017]])
  curva(oscuro,.0036,[[s*.171,.769,-.038],[s*.134,.69,-.062],[s*.043,.607,.01],[s*.047,.424,.016]])
  caja(oscuro,.043*s,.422,.024,.023,.052,.019,.005,-.35)
 }
 // Timbre de latón y faro delantero bajo la cesta.
 tubo(oscuro,.009,[.135,.75,-.017],[.135,.776,-.017])
 bola(oro,.135,.787,-.017,.03,.021,.03)
 bola(0xffefa0,.142,.801,-.007,.014,.008,.009)
 bola(oscuro,.135,.807,-.017,.006)

 tubo(oscuro,.012,[0,.509,.014],[0,.534,.223])
 tubo(verde,.039,[0,.534,.185],[0,.534,.255],16)
 tubo(cromo,.042,[0,.534,.248],[0,.534,.258],16)
 bola(luz,0,.534,.26,.035,.035,.016)
}
function cesto({caja,tubo,curva,bola}){
 // Cesta abocinada con tiras de mimbre y margaritas bordadas.
 const paja=0xd18a46,beige=0xffcf7c
 caja(paja,0,.582,.15,.218,.019,.135,.006)
 for(let i=0;i<10;i++){
  const y=.59+.015*i,w=.107+i*.003,l=.069+i*.0022
  const p=[[w,y,.15],[w,y,.15+l-.018],[w-.018,y,.15+l],[-w+.018,y,.15+l],[-w,y,.15+l-.018],[-w,y,.15],[-w,y,.15-l+.018],[-w+.018,y,.15-l],[w-.018,y,.15-l],[w,y,.15-l+.018],[w,y,.15]]
  curva(i===9?cacao:i%2?beige:paja,i===9?.0095:.0075,p,6)
 }
 for(let s of [-1,1]){
  tubo(cuero,.008,[s*.066,.584,.083],[s*.066,.655,0])
  for(let i=-2;i<=2;i++)tubo(0xffbb60,.005,[i*.043,.583,.15+s*.069],[i*.054,.719,.15+s*.089])
  for(let i=-1;i<=1;i++)tubo(beige,.005,[s*.106,.583,.15+i*.046],[s*.134,.719,.15+i*.058])
  caja(cuero,s*.083,.693,.232,.021,.06,.012,.004,.155)
  bola(oro,s*.083,.678,.24,.005)
 }
 for(let k=0;k<6;k++)bola(claro,.024*cos(k*PI/3),.665+.024*sin(k*PI/3),.237,.014,.014,.009)
 bola(oro,0,.665,.246,.016,.016,.009)
 // Pañuelo de cuadros guardado en un extremo de la cesta.
 caja(0xef6542,-.051,.715,.147,.105,.07,.109,.019,.08,.134,-.156)
 for(let j=0;j<3;j++){
  const z=.113+.032*j
  tubo(claro,.004,[-.096,.759-.08*(z-.15),z],[-.007,.744-.08*(z-.15),z-.012])
 }
 for(let j=0;j<3;j++){
  const x=-.085+.035*j
  tubo(0xff9f64,.004,[x,.755-.155*(x+.05),.102],[x+.013,.747-.155*(x+.05),.184])
 }
}
const plato=.078,piñon=.026,Xcadena=-.06
function transmision({aro,tubo,caja}){
 aro(oscuro,Xcadena,0,0,.074,.006,6,40)
 aro(cromo,Xcadena-.006,0,0,.07,.004,6,40)
 for(let i=0;i<5;i++){
  const a=i*tau/5
  tubo(metal,.008,[Xcadena,0,0],[Xcadena,.073*cos(a),.073*sin(a)])
  tubo(oro,.0046,[Xcadena,.059*cos(a),.059*sin(a)],[Xcadena-.01,.059*cos(a),.059*sin(a)])
 }
 for(const s of [-1,1]){
  caja(metal,s*.081,s*biela*.5,0,.018,biela+.024,.025,.008)
  tubo(cromo,.011,[s*.088,s*biela,0],[s*.158,s*biela,0])
  tubo(oscuro,.011,[s*.08,0,0],[s*.093,0,0])
 }
}
function pedal({caja}){
 caja(oscuro,0,0,0,.115,.024,.079,.006)
 for(let s of [-1,1]){
  caja(oro,0,0,s*.039,.087,.013,.005)
  caja(goma,0,.013,s*.024,.106,.005,.014)
 }
}
// Tangentes comunes de los dos engranajes, en el plano yz. Cada eslabón
// sigue una guía cerrada, con la misma velocidad lineal que el plato.
const alfa=-Math.asin((plato-piñon)/dist),beta=PI-alfa
const lado=dist*cos(alfa),m1=plato*(beta-alfa),m2=m1+lado,m3=m2+piñon*(PI+2*alfa)
const nLinks=66,paso=(m3+lado)/nLinks
function cadena(root){
 const {g}=fundir('eslabón',({caja,tubo})=>{
  caja(oscuro,0,0,0,.01,.009,paso*.99)
  tubo(metal,.0037,[-.006,0,0],[.006,0,0],6)
 })
 const strip=new T.InstancedMesh(g,esmalte,nLinks),m=new T.Matrix4()
 strip.castShadow=true;strip.receiveShadow=true
 strip.boundingSphere=new T.Sphere(new T.Vector3(Xcadena,R,-dist/2),.34)
 strip.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(strip)
 return angulo=>{
  for(let i=0;i<nLinks;i++){
   const u=angulo*plato%paso+i*paso
   let y,z,a
   if(u<m1){a=alfa+u/plato;y=plato*cos(a);z=plato*sin(a)}
   else if(u<m2){a=beta;y=plato*cos(a)-(u-m1)*sin(a);z=plato*sin(a)+(u-m1)*cos(a)}
   else if(u<m3){a=beta+(u-m2)/piñon;y=piñon*cos(a);z=-dist+piñon*sin(a)}
   else{a=alfa;y=piñon*cos(a)-(u-m3)*sin(a);z=-dist+piñon*sin(a)+(u-m3)*cos(a)}
   m.makeRotationX(a).setPosition(Xcadena,R+y,z);strip.setMatrixAt(i,m)
  }
  strip.instanceMatrix.needsUpdate=true
 }
}
export function crearBici(color='#16ad9d'){
 const root=new T.Group(),pintura=[],tinte=new T.Color()
 root.name='Bicicleta de paseo'
 const pieza=(parent,nombre,dibujo,x=0,y=0,z=0)=>{
  const {g,ids}=fundir(nombre,dibujo)
  let geom=g
  if(ids.length){
   geom=new T.BufferGeometry();geom.setIndex(g.index)
   geom.setAttribute('position',g.attributes.position)
   geom.setAttribute('normal',g.attributes.normal)
   geom.setAttribute('color',g.attributes.color.clone())
   pintura.push([geom.attributes.color,ids])
  }
  const m=new T.Mesh(geom,esmalte)
  m.position.set(x,y,z);m.name=nombre;m.castShadow=m.receiveShadow=true;parent.add(m)
  return m
 }
 const manillar=grupo(root,0,0,horquillaZ)
 pieza(root,'Cuadro',cuadro)
 pieza(manillar,'Dirección',direccion)
 const palanca=pieza(manillar,'Palanca del timbre',({tubo,bola})=>{
  tubo(oscuro,.006,[0,0,0],[.018,-.003,-.043])
  bola(oscuro,.018,-.003,-.043,.011)
 },.131,.78,-.016)
 const cesta=pieza(manillar,'Cesta',cesto)
 const atras=pieza(root,'Rueda',rueda,0,R,-dist),delante=pieza(manillar,'Rueda',rueda,0,R,dist-horquillaZ)
 const centro=pieza(root,'Plato',transmision,0,R,0)
 const pin=pieza(root,'Piñón',({aro,tubo})=>{
  aro(metal,Xcadena,0,0,.023,.005,6,20)
  tubo(oscuro,.022,[-.065,0,0],[-.045,0,0],14)
 },0,R,-dist)
 const pedales=[-1,1].map(s=>pieza(centro,'Pedal',pedal,s*.147,s*biela,0))
 const links=cadena(root)
 const pata=pieza(root,'Pata de cabra',({tubo,caja})=>{
  tubo(metal,.009,[.04,.23,-.27],[.173,.011,-.304])
  caja(oscuro,.174,.009,-.304,.026,.018,.052,.006)
 })
 let vibracion=0,empuje=0,rampa=0
 let tono='',giro=0,angulo=5.164,direccionActual=0,vel=0,apoyo=1,pendiente=0
 const pintar=c=>{
  c=c||'#16ad9d'
  if(c===tono)return
  tono=c;tinte.set(c)
  for(const [atrib,areas] of pintura){
   for(const [a,b] of areas)for(let i=a;i<b;i++)atrib.setXYZ(i,tinte.r,tinte.g,tinte.b)
   atrib.needsUpdate=true
  }
 }
 const dibujar=()=>{
  manillar.rotation.y=direccionActual
  atras.rotation.x=delante.rotation.x=giro
  centro.rotation.x=angulo;pin.rotation.x=angulo*3
  for(let i=0;i<2;i++)pedales[i].rotation.x=-angulo+(.033+.093*(i?1:-1)*sin(angulo-.42))*(1-apoyo)
  links(angulo)
 }
 pintar(color);dibujar()
 const datos=root.userData
 datos.pintar=pintar
 datos.montar=(dt,state,inicio,atras)=>{
  pintar(state.colorBici)
  palanca.rotation.y=.337*(state.pulsacion||0)
  const v=Math.max(0,Math.min(13,state.cadencia??state.speed??0))
  vibracion+=dt*(27+v*3.1)
  const grava=state.firmeBici==='grava'?Math.min(v/5,1):0
  cesta.position.y=.0039*grava*(sin(vibracion)+.47*sin(2.31*vibracion))
  cesta.rotation.z=.013*grava*sin(vibracion*.87)
  const steer=Math.max(-1,Math.min(1,state.giroBici||0))
  const k=inicio?1:1-Math.exp(-11*dt),k2=inicio?1:1-Math.exp(-15*dt)
  if(inicio){vel=v;pendiente=0;apoyo=1;direccionActual=0;angulo=5.164+(state.pieBici<0?Math.PI:0);empuje=rampa=0}
  const esfuerzo=Math.max(-1,Math.min(1,(v-vel)*.75))
  pendiente+=(esfuerzo-pendiente)*k
  vel+=(v-vel)*(1-Math.exp(-6*dt))
  apoyo+=(Math.max(0,1-v/.86)-apoyo)*k2
  direccionActual+=(steer*(.309-.194*Math.min(1,v/9))-direccionActual)*k
  const sentido=atras?-1:1
  giro=(giro+sentido*v*dt/R)%tau
  // Las ruedas conservan su avance cuando se deja de dar pedales.
  // El piñón se desacopla y el plato queda en el último ángulo útil.
  const traccion=state.traccion??!state.freno
  empuje+=((traccion?1:0)-empuje)*(1-Math.exp(-(traccion?16:21)*dt))
  if(empuje<.001&&!traccion)empuje=0
  rampa+=(Math.max(-1,Math.min(1,(state.pendiente||0)*22*sentido))-rampa)*(1-Math.exp(-7*dt))
  const pedaleo=Math.min(10.68,v/(R*3.47))*(1+.208*rampa)*empuje
  datos.empuje=empuje;datos.cuesta=rampa;datos.ritmo=pedaleo
  angulo=(angulo+sentido*pedaleo*dt+tau*11)%(tau*11)
  // Al quedar detenida, la rueda libre permite colocar el pie de arranque
  // a las tres y media. La rodilla opuesta sale hacia fuera para hacer pie.
  if(v<.38){
   const objetivo=5.164+(state.pieBici<0?Math.PI:0)
   const cambio=Math.atan2(sin(objetivo-angulo),cos(objetivo-angulo))
   angulo+=cambio*(inicio?1:1-Math.exp(-7.3*dt*(1-v/.38)))
   if(angulo<0)angulo+=tau*11
  }
  const objetivo=-steer*Math.min(.333,v*.045)-.106*apoyo*(state.pieBici||1)
  datos.inclinacion=inicio?objetivo:datos.inclinacion+(objetivo-datos.inclinacion)*k
  datos.pedal=angulo;datos.fuerza=pendiente+.72*Math.max(0,rampa)*empuje;datos.apoyo=apoyo
  datos.avance=v;datos.giro=direccionActual;pata.visible=false
  dibujar()
 }
 datos.contacto=(s,pie,mano)=>{
  const p=pedales[s<0?0:1]
  pie.copy(p.position).applyQuaternion(centro.quaternion).add(centro.position)
  mano.set(s*puñoX,puñoY,puñoZ-horquillaZ).applyQuaternion(manillar.quaternion).add(manillar.position)
  return p.rotation.x+angulo
 }
 return root
}

// El hilo, la cometa y el pato usan la misma agrupación de piezas coloreadas.
export function geometriaAccesorio(nombre,dibujar){
 return fundir(nombre,dibujar).g
}

// El aparcabicis conserva el contorno del modelo de paseo a distancia.
// A esta escala se dejan de dibujar por separado radios, pedales y eslabones.
export function biciLejana(color){
 const {g}=fundir('Aparcabicis '+color,({tubo,aro,caja})=>{
  const t=(a,b,c=color,r=.019)=>tubo(c,r,a,b,5)
  for(const z of [-dist,dist]){
   aro(goma,0,R,z,.209,.023,5,16)
   aro(metal,0,R,z,.183,.01,4,16)
   for(let j=0;j<3;j++){
    const u=.18*cos(j*PI/3),v=.18*sin(j*PI/3)
    t([0,R-u,z-v],[0,R+u,z+v],cromo,.004)
   }
  }
  t([0,R,-dist],[0,R,0]);t([0,R,-dist],[0,.52,-.088])
  t([0,.66,-.13],[0,R,0]);t([0,R,0],[0,.51,.28])
  t([0,.47,-.078],[0,.428,.12]);t([0,.428,.12],[0,.59,.276])
  t([0,R,dist],[0,.637,.281]);t([0,.63,.281],[0,.84,.234],metal)
  t([-.25,.826,.21],[.25,.826,.21],oscuro,.024)
  caja(cacao,0,.68,-.125,.166,.063,.21)
  caja(cuero,0,.69,.474,.306,.19,.228)
  caja(oro,0,.791,.474,.324,.015,.243)
 })
 return new T.Mesh(g,esmalte)
}
