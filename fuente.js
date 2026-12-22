import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {declaraciones} from './sombras.js'
import {reflejos} from './acabados.js'
import {vientoGLSL} from './brisa.js'
import {cota} from './relieve.js'

// Las fuentes de hierro del camping. El perfil se midió sobre la foto 108,
// tomada de costado, y el ancho y el número de estrías sobre la 84, de frente.
// La 190 da el color, la rejilla, el grifo y el suelo de losas. La altura
// total sale de la 157, donde el remate queda a la altura de los ojos.
const {PI,sin,cos,sqrt,min,max,abs,hypot,atan2}=Math,tau=2*PI
const lim=(x,a=0,b=1)=>min(b,max(a,x))
const suave=x=>(x=lim(x))*x*(3-2*x)
const mezcla=(a,b,f)=>a+(b-a)*f

// El caño mira hacia (-sin a, cos a). El rumbo se obtuvo resolviendo la cámara
// de cada foto con las medidas de la propia fuente: en la 190 los tres
// contenedores caen en su sitio con 40 grados, en la 108 el caño queda de
// perfil sobre una losa girada y en la 84 casi de frente.
// `mira` es el costado desde el que se enseña el trago, si uno de los dos tapa.
export const fuentes=[
 {id:'N5',x:247.80,z:242.93,a:.70,base:.115,pintura:1,pinos:1,mira:1},
 {id:'plaza',x:300.4,z:397.2,a:2.264,base:.205,mira:-1,losa:{x:-.04,z:.53,w:2.46,d:1.9,giro:.52}},
 {id:'poniente',x:150.7,z:407.55,a:-.484,pinos:.5,mira:1,rayado:1,losa:{x:-.03,z:.42,w:3.1,d:1.8,giro:0}},
 {id:'levante',x:401.5,z:434.5,a:.05,base:.075,ruedo:true},
 {id:'bungalos',x:545.1,z:409.86,a:.05,base:.075,ruedo:true}
]
const bordillo={ancho:.11,canto:.031}
// Medidas en metros sobre el suelo, en los ejes de la fuente.
export const peana=.28
export const medidas={
 boca:{y:peana+.442,z:.207},      // borde inferior del caño
 boton:{y:peana+.583,z:.2545},    // cara del pulsador de latón
 rejilla:{y:peana+.052,z:.247,r:.15},
 sitio:.785                       // donde se paran los pies
}
export function enFuente(f,x,y,z,v=new T.Vector3()){
 const s=sin(f.a),c=cos(f.a)
 return v.set(f.x+x*c-z*s,f.base+y,f.z+x*s+z*c)
}
const enLosa=(q,u,v)=>[q.x+u*cos(q.giro)-v*sin(q.giro),q.z+u*sin(q.giro)+v*cos(q.giro)]
// En cuesta, la losa se nivela con la esquina más alta del terreno.
for(const f of fuentes)if(f.base==null){
 f.base=-1
 for(const i of [-.5,.5])for(const j of [-.5,.5]){
  const [x,z]=enLosa(f.losa,i*f.losa.w,j*f.losa.d)
  f.base=max(f.base,.052+cota(f.x+x*cos(f.a)-z*sin(f.a),f.z+x*sin(f.a)+z*cos(f.a)))
 }
}
export const fuenteEn=(x,z)=>fuentes.find(f=>f.x===x&&f.z===z)
// Altura del hormigón bajo los pies, o null fuera de las losas.
export function sueloFuente(x,z){
 for(const f of fuentes)if(f.losa&&abs(x-f.x)<2.6&&abs(z-f.z)<2.6){
  const q=f.losa,dx=x-f.x,dz=z-f.z,X=dx*cos(f.a)+dz*sin(f.a)-q.x,Z=dz*cos(f.a)-dx*sin(f.a)-q.z
  const u=q.w/2-abs(X*cos(q.giro)+Z*sin(q.giro)),v=q.d/2-abs(Z*cos(q.giro)-X*sin(q.giro))
  if(u>0&&v>0)return f.base+(min(u,v)<bordillo.ancho?bordillo.canto:0)
 }
 return null
}

// Acumulador de superficies. Cada vértice lleva su tinte, el acabado
// (0 hierro, 1 latón, 2 hueco) y la luz que recibe del cielo.
function taller(){
 const pos=[],nor=[],rgb=[],aca=[],ind=[],tono=new T.Color()
 function rejilla(us,vs,f,{color='#ffffff',ac=0,luz=1}={}){
  const base=pos.length/3,n=us.length,h=1.5e-4
  for(const v of vs)for(const u of us){
   const p=f(u,v),a=f(u-h,v),b=f(u+h,v),c=f(u,v-h),d=f(u,v+h)
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=d[0]-c[0],by=d[1]-c[1],bz=d[2]-c[2]
   let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
   const l=hypot(x,y,z)
   if(l<1e-13){x=0;y=by>=0&&hypot(bx,bz)<abs(by)?1:-1;z=0}else{x/=l;y/=l;z/=l}
   pos.push(p[0],p[1],p[2]);nor.push(x,y,z)
   tono.set(typeof color==='function'?color(u,v,p):color);rgb.push(tono.r,tono.g,tono.b)
   aca.push(ac,typeof luz==='function'?luz(u,v,p):luz)
  }
  for(let j=0;j<vs.length-1;j++)for(let i=0;i<n-1;i++){
   const k=base+j*n+i
   ind.push(k,k+1,k+n+1,k,k+n+1,k+n)
  }
 }
 function meter(g,color,ac=0,luz=1){
  const base=pos.length/3,{position:p,normal:n}=g.attributes
  tono.set(color)
  for(let i=0;i<p.count;i++){
   pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i))
   rgb.push(tono.r,tono.g,tono.b);aca.push(ac,typeof luz==='function'?luz(p.getX(i),p.getY(i),p.getZ(i)):luz)
  }
  const m=g.index?g.index.count:p.count
  for(let i=0;i<m;i++)ind.push(base+(g.index?g.index.getX(i):i))
  g.dispose()
 }
 function cerrar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('acab',new T.Float32BufferAttribute(aca,2))
  g.setIndex(ind);g.computeBoundingSphere();return g
 }
 return {rejilla,meter,cerrar}
}
const vueltas=n=>Array.from({length:n+1},(_,i)=>i/n*tau)
const pasos=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)

// Perfil de fundición: una línea quebrada con cada esquina redondeada.
// Los arcos son tangentes, así que la normal no salta en ningún punto.
function perfil(puntos,finura=1){
 const tramos=[]
 let [ax,ay]=puntos[0]
 for(let i=1;i<puntos.length;i++){
  const [bx,by,radio=0]=puntos[i],c=puntos[i+1]
  if(!radio||!c){tramos.push({l:hypot(bx-ax,by-ay),x:ax,y:ay,X:bx,Y:by});ax=bx;ay=by;continue}
  let ux=bx-ax,uy=by-ay,vx=c[0]-bx,vy=c[1]-by
  const lu=hypot(ux,uy),lv=hypot(vx,vy)
  ux/=lu;uy/=lu;vx/=lv;vy/=lv
  const giro=atan2(ux*vy-uy*vx,ux*vx+uy*vy),t=min(abs(radio*Math.tan(giro/2)),lu*.94,lv*.49)
  if(abs(giro)<1e-4||t<1e-6){tramos.push({l:lu,x:ax,y:ay,X:bx,Y:by});ax=bx;ay=by;continue}
  const r=t/abs(Math.tan(giro/2)),px=bx-ux*t,py=by-uy*t,s=Math.sign(giro)
  if(lu-t>1e-7)tramos.push({l:hypot(px-ax,py-ay),x:ax,y:ay,X:px,Y:py})
  tramos.push({l:r*abs(giro),cx:px-uy*r*s,cy:py+ux*r*s,r,a0:atan2(uy*s,ux*s),giro})
  ax=bx+vx*t;ay=by+vy*t
 }
 let total=0
 const filas=[0]
 for(const q of tramos){
  q.v=total
  if(q.r){const n=max(2,Math.round(abs(q.giro)*3.1*finura));for(let j=1;j<=n;j++)filas.push(total+q.l*j/n)}
  else filas.push(total+q.l)
  total+=q.l
 }
 function punto(v){
  let q=tramos[tramos.length-1]
  for(const o of tramos)if(v<o.v+o.l){q=o;break}
  const f=(v-q.v)/q.l
  if(!q.r)return [q.x+(q.X-q.x)*f,q.y+(q.Y-q.y)*f]
  const a=q.a0+q.giro*f
  return [q.cx+q.r*sin(a),q.cy-q.r*cos(a)]
 }
 return {filas,punto,total}
}
const torno=(p,mod)=>(a,v)=>{
 let [r,y]=p.punto(v)
 if(mod)r=mod(a,y,r)
 return [r*sin(a),y,r*cos(a)]
}

const hierro='#0d1216',canal='#080b0d',laton='#d8982c',latonOscuro='#8f5d18',vacio='#030506'
const altoFuste=[.170,.672],estrias=20,gallones=24
// Canal de sección semicircular con los dos extremos en cuarto de esfera.
function hondura(a,y,r){
 const paso=tau/estrias,b=(a/paso-Math.round(a/paso))*paso*r,w=paso*r*.395
 const fuera=max(altoFuste[0]+.026+w-y,y-altoFuste[1]+.020+w,0)
 return sqrt(max(0,1-(b*b+fuera*fuera)/(w*w)))
}
function columna(alto){
 const m=taller(),n=alto?64:22,fino=alto?1:.42
 const vuelta=vueltas(n)
 // Chapa cuadrada de asiento con sus cuatro pernos.
 m.meter(new RoundedBoxGeometry(.366,.014,.366,alto?2:1,.004).translate(0,.007,0),'#2a2520',0,.82)
 for(const s of [-1,1])for(const q of [-1,1]){
  m.meter(new T.CylinderGeometry(.0125,.0135,.009,6).translate(s*.157,.018,q*.157),'#33291f',0,.8)
 }
 const basa=perfil([[.169,.012],[.169,.079,.007],[.161,.087,.003],[.161,.097,.005],[.150,.100,.002],[.1505,.104,.003],
  [.158,.106,.007],[.158,.127,.009],[.1455,.130,.002],[.1405,.1345,.010],[.1285,.152,.018],[.127,.172]],fino)
 m.rejilla(vuelta,basa.filas,torno(basa),{color:hierro,luz:(a,v,p)=>mezcla(.55,1,suave((p[1]-.012)/.05))*(p[1]>.128&&p[1]<.15?.8:1)})
 const fuste=perfil([[.127,.170],[.109,.672]],1)
 const largo=fuste.total
 const filas=alto?[...pasos(0,.078,9),...pasos(.13,.38,3),...pasos(largo-.068,largo,9)].map(v=>min(v,largo)):[0,largo]
 const nf=alto?estrias*8:n
 const liso=(a,y,r)=>r-.0092*hondura(a,y,r)
 m.rejilla(vueltas(nf),filas,torno(fuste,alto?liso:null),
  {color:alto?(a,v,p)=>hondura(a,p[1],.118)>.25?canal:hierro:'#10171a',luz:(a,v,p)=>alto?1-.56*hondura(a,p[1],.118)**1.6:.84})
 const cabeza=perfil([[.109,.670],[.1165,.676,.003],[.1165,.686,.002],[.127,.690,.003],[.127,.751,.005],[.119,.758,.003],
  [.0985,.7625,.004],[.0955,.786,.026],[.102,.806,.026],[.1455,.842,.026],[.1500,.852,.004],[.1520,.856,.002],[.1520,.907,.002],
  [.1600,.911,.003],[.1600,.9195,.003],[.1495,.9225,.0015],[.1495,.930,.003],[.1385,.933,.0015],[.1385,.940,.003],[.123,.943]],fino)
 m.rejilla(vuelta,cabeza.filas,torno(cabeza),{color:hierro,
  luz:(a,v,p)=>p[1]>.757&&p[1]<.845?mezcla(.78,.42,suave((p[1]-.757)/.08)):p[1]>=.853&&p[1]<=.909?.46:p[1]<.688?.7:1})
 for(let i=0;i<12;i++){
  // Doce bolas apaisadas, metidas en la escocia de la corona.
  const b=i/12*tau+tau/24,q=alto?[12,9]:[7,5]
  const g=new T.SphereGeometry(1,q[0],q[1]);g.scale(.0325,.0222,.0195);g.translate(0,.8815,.1515);g.rotateY(b)
  m.meter(g,hierro,0,(x,y)=>mezcla(.55,1,suave((y-.862)/.03)))
 }
 const cupula=perfil([[.1262,.9415],[.1268,.957,.05],[.1232,.990,.075],[.107,1.022,.075],[.077,1.047,.075],[.040,1.0575]],alto?1.5:.8)
 const lobulo=(a,y,r)=>{
  const u=abs(sin(a*gallones/2)),h=lim((y-.9415)/.012)*(1-.62*suave((y-1.0)/.056))
  return r-.0098*(1-u**.62)*h
 }
 m.rejilla(alto?vueltas(gallones*6):vuelta,cupula.filas,torno(cupula,alto?lobulo:null),
  {color:hierro,luz:(a,v,p)=>alto?1-.52*(1-abs(sin(a*gallones/2))**.62)*(1-.5*suave((p[1]-1.0)/.056)):.94})
 const remate=perfil([[.043,1.055],[.043,1.0745,.003],[.027,1.0775,.004],[.0185,1.090,.008],[.0195,1.0955,.004],[.0345,1.098,.004],
  [.0372,1.106,.005],[.0345,1.114,.004],[.0178,1.1175,.005],[.0165,1.130,.016],[.0325,1.158,.022],[.0345,1.176,.010],[.0265,1.1895,.004],
  [.0292,1.194,.003],[.0225,1.211,.013],[.0115,1.2225,.004],[.0078,1.2262,.002],[.0118,1.2310,.005],[.0100,1.2395,.006],[0,1.2425]],alto?1:.5)
 m.rejilla(vueltas(alto?28:12),remate.filas,torno(remate),{color:hierro,luz:(a,v,p)=>p[1]>1.077&&p[1]<1.096||p[1]>1.115&&p[1]<1.135?.62:1})
 for(let i=0;i<4;i++){
  const b=i*PI/2+.42,q=alto?[11,8]:[6,4]
  const g=new T.SphereGeometry(1,q[0],q[1]);g.scale(.0142,.0142,.0150);g.translate(0,1.1655,.0385);g.rotateY(b);m.meter(g,hierro)
 }
 if(alto){
  // Tornillos de bola en los costados del collar y la florecilla del frente.
  for(const s of [-1,1]){
   m.meter(new T.CylinderGeometry(.0105,.0125,.010,14).rotateZ(PI/2).translate(s*.129,.724,0),hierro,0,.85)
   const g=new T.SphereGeometry(.0135,14,10);g.scale(.86,1,1);g.translate(s*.1405,.724,0);m.meter(g,hierro)
   m.meter(new T.BoxGeometry(.0035,.021,.0034).translate(s*.1512,.724,0),vacio,2,.3)
  }
  for(let i=0;i<5;i++){
   const b=i/5*tau,g=new T.SphereGeometry(1,8,6);g.scale(.0066,.0092,.0030);g.translate(0,.0095,0);g.rotateZ(b);g.translate(0,.7215,.1272);m.meter(g,hierro)
  }
  m.meter(new T.SphereGeometry(.0052,8,6).scale(1,1,.8).translate(0,.7215,.1288),hierro)
 }
 // El roseton negro del que sale el caño, con dieciséis pétalos.
 const Y=.577
 if(alto){
  const flor=perfil([[.0485,-.006],[.0485,.0045,.002],[.043,.0085,.004],[.0285,.0110,.003],[.0270,.0165,.002],[.0215,.0185,.002],[.0185,.0185]],1)
  const petalo=(a,y,r)=>r>.028?r-.0052*(1-abs(sin(a*8))**.55)*lim((r-.028)/.014):r
  m.rejilla(vueltas(96),flor.filas,(a,v)=>{
   let [r,z]=flor.punto(v);const h=r>.028?.0026*(1-abs(sin(a*8))**.5):0
   r=petalo(a,z,r);return [r*sin(a),Y-r*cos(a),.1115+z-h]
  },{color:hierro,luz:(a,v,p)=>.62+.38*abs(sin(a*8))**.6})
 }else m.meter(new T.CylinderGeometry(.047,.047,.018,14).rotateX(PI/2).translate(0,Y,.117),hierro)
 // Tubo horizontal y cuerpo del grifo, de latón gastado por las manos.
 const nt=alto?26:10
 const tubo=perfil([[.0215,.122],[.0215,.133,.002],[.0148,.1365,.003],[.0142,.200]],fino)
 m.rejilla(vueltas(nt),tubo.filas,(a,v)=>{const [r,z]=tubo.punto(v);return [r*sin(a),Y-r*cos(a),z]},{color:(a,v)=>v<.013?laton:latonOscuro,ac:1,luz:(a,v,p)=>.62+.3*suave((p[2]-.13)/.05)})
 // De la boca hacia arriba: hueco interior, anillo, cuerpo en gota y remate.
 const cano=perfil([[.0092,-.105],[.0098,-.1335,.0012],[.0143,-.1330,.0018],[.0150,-.1185,.0012],[.0186,-.1165,.002],[.0186,-.1060,.0015],[.0160,-.1045,.001],
  [.0172,-.101,.010],[.0218,-.073,.05],[.0292,-.031,.05],[.0332,0,.03],[.0318,.018,.018],[.0255,.0355,.013],[.0125,.0425,.006],[.0001,.0432]],fino)
 m.rejilla(vueltas(alto?34:12),cano.filas,(a,v)=>{const [r,y]=cano.punto(v);return [r*sin(a),Y+y,.207+.86*r*cos(a)]},
  {color:(a,v,p)=>p[1]<Y-.098||p[1]>Y+.036?latonOscuro:laton,ac:1,luz:(a,v,p)=>v<.026?.12:p[1]<Y-.1?.78:1})
 return m.cerrar()
}
// Pulsador del grifo, con un escudo en relieve en la cara. Es la única
// pieza que se mueve y por eso va en su propia malla.
function pulsador(){
 const m=taller()
 const p=perfil([[.0215,-.030],[.0215,.0065,.0035],[.0180,.0100,.003],[.0172,.0092,.001],[0,.0092]],1.3)
 const oval=(a,v)=>{const [r,z]=p.punto(v);return [r*sin(a),-1.16*r*cos(a),z]}
 m.rejilla(vueltas(36),p.filas,oval,{color:(a,v,q)=>q[2]>.0088&&hypot(q[0],q[1]/1.16)<.0175?latonOscuro:laton,ac:1,luz:(a,v,q)=>q[2]<.002?.5:1})
 const f=new T.Shape()
 f.moveTo(-.0098,.0108);f.lineTo(.0098,.0108);f.lineTo(.0098,-.0015);f.quadraticCurveTo(.0092,-.0105,0,-.0142);f.quadraticCurveTo(-.0092,-.0105,-.0098,-.0015);f.closePath()
 m.meter(new T.ExtrudeGeometry(f,{depth:.0016,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:2,curveSegments:7}).translate(0,0,.0088),laton,1)
 // Cuatro barras: el dibujo exacto del escudo no se distingue en la foto.
 for(let i=0;i<3;i++)m.meter(new T.BoxGeometry(.0013,.0150-.0026*abs(i-1),.0012).translate((i-1)*.0051,-.0004,.0116),latonOscuro,1,.75)
 return m.cerrar()
}
const Zr=medidas.rejilla.z
function cazoleta(alto){
 const m=taller()
 const borde=perfil([[.146,.003],[.157,.008,.005],[.1735,.066,.014],[.1862,.0785,.004],[.1872,.0925,.005],[.1785,.0950,.004],[.1735,.0890,.004],[.1605,.0545,.007],[.1500,.0505]],alto?1:.45)
 m.rejilla(vueltas(alto?72:24),borde.filas,(a,v)=>{const [r,y]=borde.punto(v);return [r*sin(a),y,Zr+r*cos(a)]},
  {color:'#161b1d',luz:(a,v,p)=>p[1]<.05?.42+.4*suave(p[1]/.05):hypot(p[0],p[2]-Zr)<.172?.62:1})
 if(!alto){m.meter(new T.CircleGeometry(.152,20).rotateX(-PI/2).translate(0,.051,Zr),'#0c1012',0,.55);return m.cerrar()}
 // Chapa calada: una ranura larga y agujeros cuadrados girados 45 grados.
 const plato=new T.Shape();plato.absarc(0,0,.1525,0,tau,false)
 const rara=new T.Path(),R=.0135,L=.043
 rara.absarc(0,L,R,0,PI,false);rara.absarc(0,-L,R,PI,tau,false);rara.closePath();plato.holes.push(rara)
 const paso=.0288,h=.0112
 for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){
  const x=(i+.5*(j&1))*paso,y=j*paso*.5
  if(hypot(x,y)>.131||abs(x)<R+h*.92&&abs(y)<L+R+h*.8)continue
  const q=new T.Path();q.moveTo(x+h,y);q.lineTo(x,y+h);q.lineTo(x-h,y);q.lineTo(x,y-h);q.closePath();plato.holes.push(q)
 }
 m.meter(new T.ExtrudeGeometry(plato,{depth:.0085,bevelEnabled:false,curveSegments:30}).rotateX(-PI/2).rotateY(.42).translate(0,.0430,Zr),'#1a2022',0,(x,y)=>y>.05?.84:.3)
 m.meter(new T.CircleGeometry(.151,28).rotateX(-PI/2).translate(0,.018,Zr),vacio,2,.12)
 return m.cerrar()
}
// Planta de la peana: bloque con las esquinas cortadas y tambor delantero.
function huella(n){
 const r=.305,c=.255,t=Math.acos((.12-c)/r),x=r*sin(t),p=[]
 const lado=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);p.push([...a,-dz/l,dx/l],[...b,-dz/l,dx/l])}
 const v=[[-x,.12],[-.33,.045],[-.33,-.25],[-.245,-.34],[.245,-.34],[.33,-.25],[.33,.045],[x,.12]]
 for(let i=0;i<v.length-1;i++)lado(v[i],v[i+1])
 for(let i=0;i<=n;i++){const a=t-2*t*i/n;p.push([r*sin(a),c+r*cos(a),sin(a),cos(a)])}
 // Orientar las normales hacia fuera sin depender del sentido de la vuelta.
 for(const q of p)if(q[2]*q[0]+q[3]*(q[1]-.1)<0){q[2]*=-1;q[3]*=-1}
 return p
}
function basamento(alto){
 const m=taller(),p=huella(alto?34:12),H=peana,ch=.030
 const pos=[],nor=[],ind=[]
 const anillos=[[0,0,0],[H*.34,0,0],[H*.68,0,0],[H-ch,0,0],[H-ch,0,.38],[H-ch*.30,ch*.30,.70],[H,ch,.95]]
 for(const [y,d,arriba] of anillos)for(const [x,z,nx,nz] of p){
  const s=sqrt(1-arriba*arriba)
  pos.push(x-nx*d,y,z-nz*d);nor.push(nx*s,arriba,nz*s)
 }
 const n=p.length
 for(let j=0;j<anillos.length-1;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n
  if(hypot(p[i][0]-p[(i+1)%n][0],p[i][1]-p[(i+1)%n][1])<1e-6)continue
  ind.push(a,a+n,b+n,a,b+n,b)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 // Un triángulo con la cara hacia dentro delata el sentido de todo el anillo.
 const [i0,i1,i2]=ind,A=new T.Vector3().fromArray(pos,i0*3),B=new T.Vector3().fromArray(pos,i1*3),C=new T.Vector3().fromArray(pos,i2*3)
 if(B.sub(A).cross(C.sub(A)).dot(new T.Vector3().fromArray(nor,i0*3))<0)for(let i=0;i<ind.length;i+=3)[ind[i+1],ind[i+2]]=[ind[i+2],ind[i+1]]
 g.setIndex(ind);m.meter(g,'#ffffff',0,(x,y)=>mezcla(.56,1,suave(y/.13)))
 const cara=new T.Shape(p.map(([x,z,nx,nz])=>new T.Vector2(x-nx*ch,-(z-nz*ch))))
 m.meter(new T.ShapeGeometry(cara).rotateX(-PI/2).translate(0,H,0),'#ffffff',0,1)
 return m.cerrar()
}
function solera({w,d}){
 const m=taller(),b=bordillo.ancho,largo=max(2,Math.round(w/1.02)),fondo=max(2,Math.round(d/.95))
 m.meter(new T.BoxGeometry(w-.02,.30,d-.02).translate(0,-.1535,0),'#d9cba8')
 const pieza=(x,z,l,f,giro)=>m.meter(new RoundedBoxGeometry(giro?b:l-.012,.32,giro?l-.012:b,2,.016).translate(x,-.16+bordillo.canto,z),f)
 for(const s of [-1,1]){
  for(let i=0;i<largo;i++)pieza((i+.5)*w/largo-w/2,s*(d-b)/2,w/largo,i%2?'#cdbd97':'#d3c49f')
  for(let i=0;i<fondo;i++)pieza(s*(w-b)/2,(i+.5)*(d-2*b)/fondo-(d-2*b)/2,(d-2*b)/fondo,i%2?'#d2c39d':'#cbbb95',true)
 }
 return m.cerrar()
}

const ruidos=`
 float azarF(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float nubeF(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(azarF(i),azarF(i+vec2(1.,0.)),f.x),mix(azarF(i+vec2(0.,1.)),azarF(i+vec2(1.,1.)),f.x),f.y);}
 float nubesF(vec2 p){return .53*nubeF(p)+.29*nubeF(p*2.13+7.1)+.18*nubeF(p*4.37+3.3);}
 // El agua que rebosa corre por delante y hacia el costado derecho, donde la
 // foto 190 enseña las losas oscuras. z crece hacia quien bebe.
 float charcoF(vec2 p,float m,float fijo){
  float o=.34*(nubesF(p*2.3+4.)-.5)+.12*(nubesF(p*8.+1.)-.5);
  float viejo=1.-smoothstep(.50,.78,length((p-vec2(.88,.34))*vec2(.80,.98))+o);
  float nuevo=1.-smoothstep(.02,.17,length((p-vec2(.20,.52))*vec2(.84,1.))+o*.8-.90*sqrt(max(m,0.)));
  return max(viejo*fijo,nuevo*step(.001,m));
 }
`
export const cielo=`
 vec3 cieloF(vec3 r,float pinos){
  vec3 c=entorno(r);
  // Bajo los pinos el cielo se ve a trozos, y así se rompe en la cúpula.
  float copa=texture2D(granoVidrio,r.xz*.83+.17).r;
  float hueco=smoothstep(.50,.66,copa);
  return mix(c,mix(vec3(.036,.072,.040),c*1.06,hueco),pinos*smoothstep(.10,.34,r.y));
 }
`
// Las tres variantes comparten este envoltorio: sin una clave propia, three
// reutilizaría para la piedra el programa ya compilado del hierro.
function vestir(mat,scene,uniformes,clave,cuerpo){
 mat.customProgramCacheKey=()=>'fuente-'+clave
 mat.onBeforeCompile=s=>{
  scene.userData.filtroSol(s);reflejos(s,scene)
  Object.assign(s.uniforms,scene.userData.pasos,uniformes)
  s.vertexShader='attribute vec2 acab; varying vec2 vAcab; varying vec3 vLocal,vMundo,vNormalLocal;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vNormalLocal=objectNormal; vAcab=acab;')
   .replace('#include <project_vertex>','#include <project_vertex>\n vLocal=transformed; vMundo=(modelMatrix*vec4(transformed,1.)).xyz;')
  // `reflejos` ya ha antepuesto entorno(). Lo demás va detrás de él.
  const corte=s.fragmentShader.indexOf('#define STANDARD')
  s.fragmentShader=s.fragmentShader.slice(0,corte)+declaraciones+ruidos+cielo+`varying vec2 vAcab; varying vec3 vLocal,vMundo,vNormalLocal;
   uniform float mojado,pintura,pinos,tiempo,caudal,rayado; uniform vec3 desague; uniform vec4 impacto; float brilloF,oclusionF,aguaF;\n`+s.fragmentShader.slice(corte)
  cuerpo(s)
 }
}
const uso=()=>({rayado:{value:0},desague:{value:new T.Vector3()},mojado:{value:0},caudal:{value:0},pintura:{value:0},pinos:{value:0},tiempo:{value:0},impacto:{value:new T.Vector4(0,0,Zr,0)}})
// Esmalte negro y latón. El polvo se posa en las cornisas y la cal del agua
// deja regueros grises en el fuste, justo debajo del caño.
function metal(scene,u){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:0})
 vestir(mat,scene,u,'hierro',s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   oclusionF=vAcab.y;aguaF=0.;
   float laton=step(.5,vAcab.x)*(1.-step(1.5,vAcab.x)),hueco=step(1.5,vAcab.x);
   vec3 nl=normalize(vNormalLocal);
   float ang=atan(vLocal.x,vLocal.z);
   float g1=nubesF(vec2(ang*5.3,vLocal.y*21.)),g2=nubesF(vec2(ang*19.,vLocal.y*47.)+9.);
   float fuste=smoothstep(.10,.17,vLocal.y)*(1.-smoothstep(.44,.60,vLocal.y));
   float baja=1.-smoothstep(.13,.20,vLocal.y);
   float lejos=smoothstep(1.35,.20,abs(ang));
   float reguero=nubesF(vec2(ang*11.+nubeF(vec2(ang*3.,vLocal.y*9.))*.7,vLocal.y*2.3));
   float cal=(1.-laton)*(1.-hueco)*lejos*(.92*fuste*smoothstep(.52,.24,vLocal.y)+.80*baja)*smoothstep(.36,.66,reguero+.30*(g2-.5))*(1.-smoothstep(.168,.176,length(vLocal.xz)));
   cal*=smoothstep(-.02,.05,vLocal.z);
   cal=max(cal,(1.-laton)*(1.-hueco)*smoothstep(1.7,.5,abs(ang))*smoothstep(.40,.10,vLocal.y)*smoothstep(.02,.10,vLocal.y)*(.35+.65*g2)*step(length(vLocal.xz),.172));
   float polvo=(1.-laton)*(1.-hueco)*smoothstep(.55,.95,nl.y)*(1.-smoothstep(1.,1.05,vLocal.y))*smoothstep(.32,.66,g2)*.42;
   polvo+=(1.-laton)*(1.-hueco)*(1.-smoothstep(.45,.80,oclusionF))*smoothstep(.36,.70,g1)*.10;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.268,.272,.255),cal*.62);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.262,.205,.140),polvo);
   float plancha=1.-smoothstep(.0135,.0165,vLocal.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.150,.082,.036),plancha*(1.-hueco)*(1.-laton)*smoothstep(.34,.62,g2)*step(.168,length(vLocal.xz)));
   float uso=laton*smoothstep(.52,.40,abs(vLocal.y-.560)*3.6+.45*(g2-.5));
   diffuseColor.rgb*=1.+laton*(.34*(g2-.5)+.18*uso);
   // Película de agua en la rejilla: rizos que salen de donde cae el chorro.
   float rejilla=step(.036,vLocal.y)*step(vLocal.y,.0975)*step(length(vLocal.xz-vec2(0.,${Zr})),.1880)*(1.-hueco)*(1.-laton)*step(.062,vLocal.z);
   aguaF=rejilla*clamp(.20*pintura*smoothstep(.40,.62,nubesF(vLocal.xz*31.))+mojado*1.25,0.,1.);
   diffuseColor.rgb*=mix(1.,.72,aguaF);
   brilloF=mix(1.,.34,clamp(cal*.9+polvo*1.7,0.,1.));
   diffuseColor.rgb*=.42+.58*oclusionF;
   diffuseColor.rgb*=sombraPasos(vMundo);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(mix(.27,.62,1.-brilloF),.30,laton);
   roughnessFactor=mix(roughnessFactor,.10,aguaF*.8);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {
    // La fundición nunca queda del todo lisa bajo la pintura.
    vec3 q=vLocal*vec3(61.,53.,61.);
    vec3 b=vec3(nubeF(q.yz+3.),nubeF(q.zx+8.),nubeF(q.xy+1.))-.5;
    float d=length(vLocal.xz-impacto.xz);
    float onda=caudal*step(.5,aguaF+.4)*step(.036,vLocal.y)*sin(d*290.-tiempo*47.)*exp(-d*21.);
    vec2 dir=(vLocal.xz-impacto.xz)/max(d,.002);
    vec3 empuje=b*.085*(1.-laton*.55)+vec3(dir.x,0.,dir.y)*onda*.62*aguaF;
    normal=normalize(normal+(viewMatrix*vec4(empuje,0.)).xyz);
   }`)
   .replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-ojo,normal),viewMatrix);
    float roce=pow(1.-clamp(dot(ojo,normal),0.,1.),4.);
    vec3 c=cieloF(r,pinos);
    float cierra=.18+.82*oclusionF;
    // El esmalte devuelve el cielo casi blanco y apenas la tierra.
    vec3 h=c*(.16+1.15*c)*mix(.30,1.,smoothstep(-.12,.22,r.y));
    vec3 enHierro=outgoingLight+h*(.058+.66*roce)*brilloF*cierra;
    enHierro+=c*aguaF*(.10+.5*roce)*cierra;
    // El latón tiñe lo que refleja: sin el verde del seto se recorta mejor.
    vec3 oro=vec3(1.10,.70,.215),claro=mix(vec3(dot(c,vec3(.34,.46,.20))),c,.22);
    vec3 enLaton=outgoingLight*.92+claro*oro*(.56+.46*roce)*cierra;
    outgoingLight=mix(mix(enHierro,enLaton,laton),vec3(.002,.003,.004)+c*.02*aguaF,hueco);
   }
   #include <opaque_fragment>`)
 })
 return mat
}
// Hormigón de la peana: crudo en las losas, con esmalte verde en N5.
function piedra(scene,u,suelo=false){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0})
 vestir(mat,scene,u,suelo?'solera':'peana',s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   oclusionF=vAcab.y;
   vec3 nl=normalize(vNormalLocal);
   vec2 pl=abs(nl.y)>.6?vLocal.xz:abs(nl.x)>abs(nl.z)?vLocal.zy:vLocal.xy;
   float n1=nubesF(pl*4.1+vMundo.x*.7),n2=nubesF(pl*17.+3.),n3=nubeF(pl*83.),poro=smoothstep(.70,.86,nubeF(pl*137.+2.));
   float alto=vLocal.y/${peana};
   vec3 crudo=vec3(.560,.470,.318)*(.80+.40*n1)*(.90+.20*n2);
   crudo=mix(crudo,vec3(.330,.283,.205),smoothstep(.52,.80,n2)*.30);
   crudo*=1.-.36*poro;
   ${suelo?`
   crudo=diffuseColor.rgb*(.80+.34*n1)*(.91+.18*n2)*(1.-.16*poro);
   float dentro=step(vLocal.y,.004)*step(.5,nl.y);
   // La de Poniente está pavimentada con baldosa rayada, como en la foto 84.
   vec2 pieza=fract(vLocal.xz/.205);
   float raya=smoothstep(.27,.46,abs(fract(vLocal.x*41.)-.5))*(1.-smoothstep(3.5,9.,length(vViewPosition)));
   float junta=1.-smoothstep(.012,.040,min(min(pieza.x,1.-pieza.x),min(pieza.y,1.-pieza.y)));
   crudo*=1.-dentro*rayado*(.16*raya+.20*junta);
   float roto=1.-smoothstep(.0,.0045,abs(vLocal.x+.72-.13*nubesF(vec2(vLocal.z*3.7,2.))-.21*vLocal.z));
   crudo*=1.-dentro*(1.-rayado)*.38*roto;
   float tierra=smoothstep(.44,.78,nubesF(vLocal.xz*2.6+vMundo.xz)+.34*smoothstep(.55,1.35,vLocal.x+.4*vLocal.z));
   crudo=mix(crudo,vec3(.50,.385,.215),.40*tierra*dentro);
   `:`
   // Junta horizontal del encofrado y una fisura que baja del canto.
   float junta=1.-smoothstep(.002,.007,abs(vLocal.y-.176-.004*(n2-.5)));
   float fisura=1.-smoothstep(.0008,.0032,abs(vLocal.x-.075-.024*nubesF(vec2(vLocal.y*21.,1.))));
   crudo*=1.-.34*junta*(1.-step(.6,nl.y))-.5*fisura*step(.2,nl.z)*step(.03,vLocal.y);
   `}
   // Esmalte verde a brocha, comido por los cantos y sucio cerca del suelo.
   vec3 verde=mix(vec3(.005,.058,.022),vec3(.016,.150,.062),clamp(.30+.62*nl.y+.36*(n1-.5),0.,1.));
   verde*=.88+.24*nubesF(vec2(pl.x*7.,pl.y*61.));
   float canto=smoothstep(.10,.28,nl.y)*(1.-smoothstep(.90,.985,nl.y));
   float salto=smoothstep(.655,.735,n2*.62+n3*.26+.15*canto);
   vec3 pintado=mix(verde,crudo*.82,salto*.86);
   pintado=mix(pintado,vec3(.150,.285,.190),.55*canto*smoothstep(.40,.72,n2*.6+n1*.5));
   diffuseColor.rgb=mix(crudo,pintado,pintura);
   brilloF=pintura*(1.-salto);
   ${suelo?`
   vec2 pf=vec2(vLocal.x*cos(desague.z)-vLocal.z*sin(desague.z),vLocal.x*sin(desague.z)+vLocal.z*cos(desague.z))+desague.xy;
   aguaF=charcoF(pf,mojado,.55);
   float pieF=length(max(abs(pf-vec2(0.,.11))-vec2(.27,.40),0.));
   oclusionF*=mix(.45,1.,smoothstep(-.02,.20,pieF));`:`
   // El agua cae por el tambor: siempre un poco, mucho mientras corre.
   float cae=smoothstep(.10,.34,vLocal.z)*smoothstep(.36,.60,nubesF(vec2(atan(vLocal.x,vLocal.z-.255)*3.4,vLocal.y*1.3)+2.)+.20*mojado);
   aguaF=clamp(cae*(.26+.74*mojado)*(.55+.45*smoothstep(1.02,.9,alto))+.62*mojado*step(.9,nl.y)*(1.-smoothstep(.19,.25,length(vLocal.xz-vec2(0.,${Zr})))),0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.052,.030),(1.-smoothstep(.0,.20,alto+.20*(n1-.5)))*.62);
   `}
   diffuseColor.rgb*=mix(1.,.50,aguaF);
   diffuseColor.rgb*=.40+.60*oclusionF;
   diffuseColor.rgb*=sombraPasos(vMundo);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.40,brilloF);
   roughnessFactor=mix(roughnessFactor,.12,aguaF*.85);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {
    vec3 q=vLocal*47.;
    vec3 b=vec3(nubeF(q.yz+3.),nubeF(q.zx+8.),nubeF(q.xy+1.))-.5;
    normal=normalize(normal+(viewMatrix*vec4(b*.20*(1.-.7*aguaF),0.)).xyz);
   }`)
   .replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-ojo,normal),viewMatrix);
    float roce=pow(1.-clamp(dot(ojo,normal),0.,1.),4.);
    outgoingLight+=cieloF(r,pinos)*(brilloF*(.030+.30*roce)+aguaF*(.055+.60*roce))*(.3+.7*oclusionF);
   }
   #include <opaque_fragment>`)
 })
 return mat
}
// Losas irregulares de N5. Celdas de Voronoi con la junta medida al borde,
// para que todas las llagas tengan el mismo ancho.
const isla=[[246.52,240.80],[249.89,243.63],[249.66,244.12],[249,244.24],[246.5,244.04],[244.04,243.22]]
function losas(scene,u,f){
 const forma=new T.Shape(isla.map(([x,z])=>new T.Vector2(x,-z)))
 const g=new T.ShapeGeometry(forma).rotateX(-PI/2).translate(0,.1125,0)
 g.setAttribute('acab',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2).fill(1),2))
 const mat=new T.MeshStandardMaterial({roughness:.9})
 vestir(mat,scene,{...u,sombraSuelo:{value:scene.userData.sombraSuelo||null}},'losas',s=>{
  s.fragmentShader=`uniform sampler2D sombraSuelo;\n`+s.fragmentShader.replace('void main() {',`
   vec4 losaF(vec2 p){
    vec2 q=p*3.35,n=floor(q),f=fract(q),mg,mr;float md=9.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     vec2 g=vec2(float(i),float(j)),o=.14+.72*vec2(azarF(n+g),azarF(n+g+41.)),r=g+o-f;float d=dot(r,r);
     if(d<md){md=d;mr=r;mg=g;}
    }
    float borde=9.;
    for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
     vec2 g=mg+vec2(float(i),float(j)),o=.14+.72*vec2(azarF(n+g),azarF(n+g+41.)),r=g+o-f;
     if(dot(mr-r,mr-r)>.00001)borde=min(borde,dot(.5*(mr+r),normalize(r-mr)));
    }
    // Las piezas grandes venían partidas: un corte recto las divide en dos.
    vec2 id=n+mg;float corte=azarF(id+53.),lado=0.;
    if(corte>.42){
     float an=azarF(id+61.)*6.283;vec2 dir=vec2(cos(an),sin(an));
     float d=dot(mr,dir)+.16*(azarF(id+67.)-.5);
     borde=min(borde,abs(d));lado=step(0.,d)*3.7;
    }
    return vec4(borde/3.35,azarF(id+7.+lado),azarF(id+19.+lado),azarF(id+29.+lado));
   }
   vec4 losa;float junta;
   void main() {`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=vMundo.xz;
   vec2 rel=p-vec2(${f.x},${f.z});
   vec2 loc=vec2(rel.x*${cos(f.a).toFixed(5)}+rel.y*${sin(f.a).toFixed(5)},rel.y*${cos(f.a).toFixed(5)}-rel.x*${sin(f.a).toFixed(5)});
   losa=losaF(p+.062*(vec2(nubesF(p*5.),nubesF(p*5.+9.))-.5)+.007*(vec2(nubeF(p*37.),nubeF(p*37.+5.))-.5));
   float n1=nubesF(p*3.3+losa.y*9.),n2=nubesF(p*13.+losa.z*7.),n3=nubeF(p*71.);
   junta=1.-smoothstep(.0035,.0095+.008*nubeF(p*6.+3.),losa.x);
   vec3 crema=vec3(.605,.520,.365),gris=vec3(.500,.482,.412),ocre=vec3(.470,.318,.142);
   vec3 c=mix(crema,gris,smoothstep(.45,.60,losa.y));
   c=mix(c,ocre,smoothstep(.70,.80,losa.z)*(.45+.55*n1));
   c*=.74+.40*losa.w;c*=.86+.28*n1;c*=.92+.16*n2;c*=.94+.12*n3;
   c=mix(c,vec3(.440,.268,.098),smoothstep(.60,.78,n2*.55+n1*.5)*.26);
   vec3 llaga=vec3(.300,.242,.160)*(.70+.60*n2);
   diffuseColor.rgb=mix(c,llaga,junta);
   float canto=1.-smoothstep(.007,.024,losa.x);
   diffuseColor.rgb*=1.-.20*canto;
   aguaF=charcoF(loc,mojado,.92);
   // Las llagas beben primero y son las últimas en secarse.
   aguaF=clamp(aguaF+junta*smoothstep(.02,.4,aguaF)*.5,0.,1.);
   diffuseColor.rgb*=mix(1.,mix(.30,.13,junta),aguaF);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,.98,.66),aguaF*.8);
   // El hierro del agua ha ido tiñendo de ocre las piedras del rebosadero.
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.148,.022),(1.-junta)*aguaF*smoothstep(.50,.62,nubesF(p*4.7+17.))*.70);
   // El propio pie de la fuente y las copas quitan luz al suelo.
   vec4 sombra=texture2D(sombraSuelo,p/640.);
   float pie=length(max(abs(loc-vec2(0.,.11))-vec2(.27,.40),0.));
   oclusionF=(.30+.70*sombra.r)*mix(.40,1.,smoothstep(-.02,.17,pie));
   diffuseColor.rgb*=oclusionF;
   diffuseColor.rgb*=sombraPasos(vMundo);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(.88,.09,aguaF*(.55+.45*smoothstep(.40,.62,n1+.35*junta)));`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {
    vec2 e=vec2(nubesF(p*21.+3.),nubesF(p*21.+31.))-.5;
    vec3 b=vec3(e.x,0.,e.y)*.34*(1.-.88*aguaF);
    vec3 hx=dFdx(vMundo),hy=dFdy(vMundo);
    // El canto redondeado de cada piedra, sólo en la franja que sube de la llaga.
    float a=smoothstep(.003,.009,losa.x)*(1.-smoothstep(.013,.028,losa.x));
    vec3 cuesta=hx*dFdx(losa.x)/max(dot(hx,hx),1e-9)+hy*dFdy(losa.x)/max(dot(hy,hy),1e-9);
    cuesta*=a*.62/max(length(cuesta),.25);
    float d=length(loc-impacto.xz);
    float onda=caudal*aguaF*sin(d*92.-tiempo*17.)*exp(-d*5.4)*.055;
    b-=cuesta*(1.-.5*aguaF);b.xz+=normalize(rel+.0001)*onda;
    normal=normalize(normal+(viewMatrix*vec4(b,0.)).xyz);
   }`)
   .replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-ojo,normal),viewMatrix);
    float roce=pow(1.-clamp(dot(ojo,normal),0.,1.),4.);
    float lamina=aguaF*(.45+.55*smoothstep(.40,.60,n1+.35*junta));
    outgoingLight+=cieloF(r,pinos)*lamina*(.018+.70*roce)*(.35+.65*oclusionF);
   }
   #include <opaque_fragment>`)
 })
 const m=new T.Mesh(g,mat);m.name='N5 · losas de la fuente';m.receiveShadow=true;return m
}
// Bordillo de detrás y matas de hierba que beben del rebosadero.
function borde(scene,u){
 const m=taller(),a=isla[0],b=isla[1],l=hypot(b[0]-a[0],b[1]-a[1]),r=-atan2(b[1]-a[1],b[0]-a[0]),n=7
 for(let i=0;i<n;i++){
  const k=(i+.5)/n,alto=.004*sin(i*4.1)
  m.meter(new RoundedBoxGeometry(l/n-.012,.12,.105,2,.013).rotateY(r+.006*sin(i*7)).translate(mezcla(a[0],b[0],k),.082+alto,mezcla(a[1],b[1],k)-.04),['#a9a698','#b4b0a0','#9f9c90'][i%3])
 }
 const mesh=new T.Mesh(m.cerrar(),piedra(scene,{...u,pintura:{value:0},mojado:{value:0}},true))
 mesh.name='N5 · bordillo de la fuente';mesh.receiveShadow=mesh.castShadow=true;return mesh
}
function hierba(scene,f){
 const pos=[],nor=[],rgb=[],c=new T.Color(),pie=new T.Color('#2f4a1c'),tallo=new T.Color('#5f8a2e'),punta=new T.Color('#b9b45c')
 let s=9127;const az=(a=0,b=1)=>(s=(Math.imul(s,1664525)+1013904223)>>>0,a+(b-a)*s/4294967296)
 // [x, z, briznas, alto] en los ejes de la fuente.
 for(const [x,z,num,h] of [[.44,-.56,74,.20],[.58,-.60,66,.17],[.74,-.58,52,.14],[.92,-.60,34,.12],[-.36,-.62,44,.13],[-.52,-.66,34,.10],[.30,-.60,40,.14],[1.16,-.56,24,.10],
  [-.36,-.31,14,.07],[.37,-.22,18,.09],[.355,.05,9,.06],[-.74,-.68,22,.10],[1.42,-.58,18,.11],[-1.2,-.70,16,.09]])for(let i=0;i<num;i++){
  const b=az(0,tau),d=az(0,.095),X=x+d*cos(b),Z=z+d*sin(b)*.55,al=h*az(.55,1.12),v=az(0,tau),caer=al*az(.18,.72),w=az(.0026,.0062)
  const q=enFuente(f,X,0,Z),dx=cos(v)*caer,dz=sin(v)*caer,nx=-sin(v)*w,nz=cos(v)*w,tono=az(.82,1.18)
  const P=(k,l)=>[q.x+dx*k*k+nx*l*(1-k*.8),q.y-.006+al*(k-.16*k*k),q.z+dz*k*k+nz*l*(1-k*.8)]
  const tinta=k=>{c.copy(pie).lerp(tallo,suave(k*1.7)).lerp(punta,suave((k-.55)/.5)*.7).multiplyScalar(tono);return c}
  const ks=[0,.42,.76,1]
  for(let j=0;j<3;j++){
   const A=P(ks[j],-1),B=P(ks[j],1),C=P(ks[j+1],-1),D=P(ks[j+1],1)
   for(const [t,k] of j<2?[[A,ks[j]],[B,ks[j]],[D,ks[j+1]],[A,ks[j]],[D,ks[j+1]],[C,ks[j+1]]]:[[A,ks[j]],[B,ks[j]],[C,1]]){
    pos.push(...t);nor.push(.35*cos(v),.9,.35*sin(v));tinta(k);rgb.push(c.r,c.g,c.b)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),y0=f.base.toFixed(4)
 mat.onBeforeCompile=q=>{
  scene.userData.filtroSol(q);Object.assign(q.uniforms,scene.userData.pasos,{tiempo:u0.tiempo})
  q.vertexShader='uniform float tiempo; varying vec3 vMundo;\n'+vientoGLSL+q.vertexShader.replace('#include <project_vertex>',`
   float vuelo=max(0.,transformed.y-${y0});
   transformed.xz+=vec2(.52,.30)*vuelo*(brisa(tiempo,transformed.xz*1.7,.7)-.45);
   vMundo=transformed;
   #include <project_vertex>`)
  q.fragmentShader=declaraciones+'varying vec3 vMundo;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=sombraPasos(vMundo);')
 }
 const m=new T.Mesh(g,mat);m.name='N5 · hierba de la fuente';m.receiveShadow=true;return m
}
const u0={tiempo:{value:0}}
// Sobre la hierba no hay losa. Queda el corro de tierra pisada, húmedo en el
// lado del desagüe, que se ve como una mancha clara en la foto 157.
function ruedo(){
 const g=new T.CircleGeometry(1.75,40).rotateX(-PI/2).translate(0,0,.25)
 g.setAttribute('acab',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2).fill(1),2))
 return g
}
function tierra(scene,u){
 const mat=new T.MeshStandardMaterial({roughness:.95,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 vestir(mat,scene,u,'tierra',s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=vLocal.xz;
   float n1=nubesF(vMundo.xz*2.7),n2=nubesF(vMundo.xz*11.),n3=nubeF(vMundo.xz*61.);
   float corro=length((p-vec2(.04,.34))*vec2(.92,.80));
   diffuseColor.rgb=mix(vec3(.420,.300,.160),vec3(.560,.440,.262),clamp(.25+.7*n1+.3*(n2-.5),0.,1.))*(.86+.28*n3);
   aguaF=charcoF(p,mojado,.72);
   diffuseColor.rgb*=mix(1.,.42,aguaF);
   float pieF=length(max(abs(p-vec2(0.,.11))-vec2(.27,.40),0.));
   oclusionF=mix(.42,1.,smoothstep(-.02,.20,pieF));
   diffuseColor.rgb*=oclusionF*sombraPasos(vMundo);
   // Las briznas entran por el borde a mordiscos.
   diffuseColor.a=1.-smoothstep(.62,1.12,corro+.62*(n1-.5)+.42*(n2-.5)+.16*(n3-.5));`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(.95,.14,aguaF*smoothstep(.36,.56,n1));`)
   .replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-ojo,normal),viewMatrix);
    float roce=pow(1.-clamp(dot(ojo,normal),0.,1.),4.);
    outgoingLight+=cieloF(r,pinos)*aguaF*smoothstep(.40,.60,n1)*(.045+.70*roce)*oclusionF;
   }
   #include <opaque_fragment>`)
 })
 return mat
}

export function crearFuentes(scene){
 const geo={alta:columna(true),baja:columna(false),taza:cazoleta(true),tazaBaja:cazoleta(false),peana:basamento(true),peanaBaja:basamento(false),boton:pulsador()}
 const lista=fuentes.map((f,i)=>{
  const u=uso();u.tiempo=u0.tiempo;u.pintura.value=f.pintura||0;u.pinos.value=f.pinos||0;u.rayado.value=f.rayado||0
  const raiz=new T.Group();raiz.name='Fuente · '+f.id;raiz.position.set(f.x,f.base,f.z);raiz.rotation.y=-f.a
  const h=metal(scene,u),p=piedra(scene,u)
  const pieza=(g,mat,y=0,sombra=true)=>{const m=new T.Mesh(g,mat);m.position.y=y;m.castShadow=sombra;m.receiveShadow=true;raiz.add(m);return m}
  const cerca=[pieza(geo.alta,h,peana),pieza(geo.taza,h,peana),pieza(geo.peana,p)]
  const lejos=[pieza(geo.baja,h,peana,false),pieza(geo.tazaBaja,h,peana,false),pieza(geo.peanaBaja,p,0,false)]
  for(const m of lejos)m.visible=false
  const boton=pieza(geo.boton,h,peana+.583,false);boton.position.z=.2445
  if(f.losa){
   u.desague.value.set(f.losa.x,f.losa.z,f.losa.giro)
   const l=pieza(solera(f.losa),piedra(scene,u,true));l.position.set(f.losa.x,0,f.losa.z);l.rotation.y=-f.losa.giro;l.name='Fuente · losa'
  }
  if(f.ruedo){const l=pieza(geo.ruedo||(geo.ruedo=ruedo()),tierra(scene,u),.004,false);l.renderOrder=1;l.name='Fuente · tierra pisada'}
  scene.add(raiz);raiz.updateMatrixWorld(true)
  return {f,u,raiz,cerca,lejos,boton,detalle:true}
 })
 const n5=lista[0]
 const suelo=[losas(scene,n5.u,n5.f),borde(scene,n5.u),hierba(scene,n5.f)]
 for(const m of suelo)scene.add(m)
 function ver(t,camera){
  u0.tiempo.value=t
  for(const o of lista){
   const d=(camera.position.x-o.f.x)**2+(camera.position.z-o.f.z)**2,k=d<(o.detalle?15*15:13*13)
   if(k!==o.detalle){o.detalle=k;for(const m of o.cerca)m.visible=k;for(const m of o.lejos)m.visible=!k}
   o.boton.visible=d<18*18
   if(o===n5)suelo[2].visible=d<26*26
  }
 }
 return {lista,ver}
}
