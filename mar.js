import * as T from 'three'
import {local,alpha} from './escenario.js'
import {geometriaAccesorio} from './bici.js'
import {crearExpresion} from './expresion.js'

// Mar, la amiga de la cinta amarilla. El eje +Z del personaje mira al público.
// El origen de los pasos está en las tablas, a 1,29 sobre el nivel de la plaza.
const {PI,sin,cos,min,max,sqrt,exp,abs,hypot,atan2,acos}=Math
const limitar=(x,a=-1,b=1)=>max(a,min(b,x))
const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const tau=2*PI,frente=PI-alpha,altura=1.29
const piel=0xdd9264,tostado=0xc47552,pelo=0x30202a,luzPelo=0x482733,mecha=0x68383a
const limon=0xffc634,avena=0xffedb5,lila=0xaa70c7,ciruela=0x653a71,coral=0xf5554c,
 cielo=0x519abd,tejano=0x246889,azul=0x244764,menta=0x49d3be,marfil=0xfff6df,
 fieltro=0x753331,oro=0xffbb33
const tela=new T.MeshStandardMaterial({roughness:.845,vertexColors:true})
const laton=new T.MeshStandardMaterial({roughness:.34,vertexColors:true,metalness:.29})
function hueso(p,x,y,z){
 const g=new T.Group();g.rotation.order='YXZ';g.position.set(x,y,z);p.add(g);return g
}
function hacer(p,nombre,dibujo,material=tela){
 const g=geometriaAccesorio('Mar · '+nombre,kit=>{
  function ovalo(h,x,y,z,w,a,d,rx=0,ry=0,rz=0,k=14){
   kit.sumar(new T.SphereGeometry(1,k,Math.floor(k*.67)).scale(w,a,d),h,x,y,z,rx,ry,rz)
  }
  function aro(h,r,R,y,Y,f=.78){
   kit.sumar(new T.CylinderGeometry(R,r,Y-y,24,1,true).scale(1,1,f),h,0,(y+Y)/2,0)
  }
  dibujo({...kit,ovalo,aro})
 })
 const m=new T.Mesh(g,material);m.name='Mar · '+nombre;m.receiveShadow=true;p.add(m);return m
}
function cara({ovalo,bola,curva,tubo}){
 // La máscara de expresión descansa sobre el mismo elipsoide que en Bruna.
 ovalo(piel,0,0,0,.278,.268,.258,0,0,0,42)
 ovalo(pelo,0,.046,-.054,.302,.287,.269,0,0,0,24)
 ovalo(pelo,0,.184,.076,.257,.152,.156,-.13,0,0,19)
 ovalo(tostado,0,-.057,.248,.021,.014,.017)
 ovalo(0xf8ae74,-.004,-.053,.262,.011,.006,.003)
 for(let s of [-1,1]){
  ovalo(piel,s*.268,-.053,.043,.044,.061,.041)
  ovalo(tostado,s*.278,-.055,.07,.02,.034,.014)
  bola(oro,.282*s,-.098,.072,.014)
  bola(menta,.282*s,-.119,.072,.013)
  ovalo(pelo,.244*s,.041,.134,.057,.128,.052,-.026,0,.215*s)
  ovalo(pelo,.255*s,-.086,-.091,.056,.139,.129,.072,0,.21*s)
  ovalo(luzPelo,.234*s,.042,.163,.025,.104,.019,.14,0,.291*s)
  ovalo(pelo,.177*s,.129,.154,.086,.061,.054,.15,.247*s,-.35*s)
  ovalo(luzPelo,.121*s,.195,.117,.125,.11,.08,.08,.143*s,.34*s)
  curva(pelo,.016,[[.238*s,.066,.132],[.214*s,.012,.16],[.208*s,-.04,.164],[.219*s,-.071,.127]])
 }
 // Flequillo abierto, horquillas cruzadas y dos mechones sueltos.
 ovalo(pelo,-.072,.174,.198,.157,.075,.05,-.068,-.244,.238,22)
 ovalo(pelo,.111,.154,.192,.112,.061,.048,.076,.171,-.418,20)
 ovalo(luzPelo,-.049,.174,.232,.104,.021,.011,-.102,-.213,.333)
 ovalo(mecha,-.072,.194,.218,.048,.008,.01,-.072,-.272,.391)
 tubo(coral,.012,[-.218,.108,.202],[-.151,.159,.229])
 tubo(limon,.01,[-.209,.151,.208],[-.165,.104,.23])
}
function coleta({ovalo,bola},s){
 ovalo(coral,0,0,0,.071,.071,.059)
 ovalo(limon,0,.026,-.01,.082,.068,.071)
 ovalo(pelo,.057*s,.064,-.037,.122,.119,.122,.081,0,-.15*s,18)
 ovalo(pelo,.093*s,.109,-.041,.09,.078,.099)
 ovalo(luzPelo,.091*s,.1,.032,.066,.042,.027,.046,.16*s,.211*s)
 ovalo(mecha,.091*s,.128,.045,.027,.009,.014,0,0,.321*s)
 ovalo(pelo,.136*s,.02,-.067,.06,.062,.066)
 ovalo(pelo,.013*s,.121,-.073,.068,.059,.068)
 if(s>0)for(let k=0;k<6;k++){
  bola(marfil,.049+.031*cos(tau*k/6),.035+.031*sin(tau*k/6),.094,.019)
 }
 if(s>0)bola(limon,.049,.035,.108,.019)
}
function camiseta({ovalo,aro,tubo,caja,curva,bola}){
 // Peto corto azul con costuras, tirantes y un bolsillo de cinta.
 ovalo(tejano,0,.035,0,.185,.127,.137)
 aro(tejano,.181,.178,.035,.16)
 aro(azul,.183,.182,.086,.111)
 aro(limon,.175,.164,.149,.322)
 aro(limon,.164,.091,.322,.389)
 aro(avena,.106,.078,.38,.394,.91)
 tubo(piel,.07,[0,.389,0],[0,.464,0],16)
 caja(tejano,0,.208,.113,.242,.171,.058,.027)
 caja(cielo,0,.254,.142,.186,.011,.009)
 caja(cielo,0,.181,.146,.138,.093,.017,.007)
 caja(tejano,0,.218,.153,.139,.015,.013)
 caja(limon,0,.18,.157,.088,.05,.009,.003)
 caja(marfil,0,.183,.163,.069,.021,.006)
 for(let s of [-1,1]){
  bola(azul,.02*s,.182,.166,.007)
  curva(tejano,.026,[[s*.116,.113,-.094],[s*.128,.313,-.092],[s*.119,.369,-.043],[s*.114,.378,.038],[s*.103,.333,.093],[s*.099,.254,.127]])
  caja(oro,.098*s,.278,.137,.051,.041,.021,.006,-.144)
  caja(azul,.098*s,.28,.149,.03,.021,.003)
  bola(limon,.101*s,.25,.145,.012)
  for(let i=0;i<5;i++)caja(avena,s*.062,.152+i*.011,.156,.002,.006,.003)
 }
}
function canilla({tubo,bola}){
 tubo(piel,.052,[0,0,0],[0,-.187,0],14)
 bola(piel,0,-.184,0,.048)
 tubo(marfil,.054,[0,-.188,0],[0,-.126,0],14)
 tubo(lila,.055,[0,-.134,0],[0,-.116,0],14)
 tubo(limon,.055,[0,-.152,0],[0,-.142,0],14)
}
function zapato({caja,bola},s){
 caja(ciruela,0,-.093,.036,.148,.029,.234,.013)
 caja(marfil,0,-.073,.036,.151,.033,.237,.015)
 caja(lila,0,-.033,.026,.148,.093,.218,.039)
 caja(ciruela,0,.005,-.014,.133,.067,.135,.022)
 caja(marfil,0,-.044,.112,.144,.045,.082,.022)
 bola(limon,s*.071,-.011,-.014,.014)
 for(let i=0;i<3;i++)caja(avena,0,.009-.013*i,.046+.021*i,.084,.013,.017,.005,.41,0,s*.14)
}
function brazo({tubo,bola}){
 bola(limon,0,-.016,0,.077)
 tubo(limon,.077,[0,-.016,0],[0,-.091,0],14)
 tubo(avena,.078,[0,-.073,0],[0,-.087,0],14)
 tubo(piel,.051,[0,-.09,0],[0,-.187,0],14)
 bola(piel,0,-.184,0,.052)
}
function antebrazo({tubo,bola},s){
 tubo(piel,.047,[0,0,0],[0,-.147,0],14)
 bola(piel,0,-.148,0,.042)
 tubo(s<0?menta:lila,.05,[0,-.105,0],[0,-.131,0],14)
 tubo(oro,.051,[0,-.109,0],[0,-.117,0],14)
}
function mano({ovalo,bola},s){
 ovalo(piel,0,-.034,0,.05,.057,.05)
 bola(piel,-s*.034,-.025,.028,.026)
 for(let j=0;j<3;j++)ovalo(piel,.005,-.066,(j-1)*.025,.028,.024,.021)
}
function pandereta({sumar,tubo,bola}){
 for(let i=0;i<12;i++){
  const a=i*tau/12
  const p=(u,r,z)=>[r*cos(a+u),r*sin(a+u),z]
  tubo(i%2?coral:fieltro,.008,p(0,.134,-.026),p(tau/12,.134,-.026))
  tubo(coral,.009,p(0,.134,.026),p(tau/12,.134,.026))
  tubo(fieltro,.011,p(0,.133,-.025),p(0,.133,.025))
  bola(oro,...p(0,.134,.034),.006)
  tubo(oro,.003,p(PI/12,.129,-.025),p(PI/12,.129,.025))
 }
 sumar(new T.CylinderGeometry(.122,.122,.008,24).rotateX(PI/2),avena,0,0,.025)
 sumar(new T.TorusGeometry(.124,.005,6,24),limon,0,0,.032)
 // Estrella de mar pintada sobre el parche.
 for(let i=0;i<5;i++){
  const a=i*tau/5+.31
  sumar(new T.ConeGeometry(.026,.073,7).rotateZ(a),coral,-.038*sin(a),.038*cos(a),.029)
 }
 bola(oro,0,0,.032,.031)
}
function sonajas({sumar}){
 const g=new T.CylinderGeometry(.027,.025,.006,10).rotateX(PI/2)
 for(let i=0;i<12;i++){
  const a=(i+.5)*tau/12
  for(let s of [-1,1])sumar(g.clone(),s>0?0xffdda1:0xefac52,.129*cos(a),.129*sin(a),s*.007,.124*s,.218*s)
 }
}
function construir(root){
 const pelvis=hueso(root,0,.484,0),torso=hueso(pelvis,0,0,0),cabeza=hueso(torso,0,.68,0)
 hacer(cabeza,'Rostro',cara)
 const gesto=crearExpresion(cabeza)
 const rasgos=cabeza.getObjectByName('Expresión de Bruna')
 rasgos.name='Expresión de Mar'
 // Recalcular el tinte de las mejillas para su tono de piel sin alterar a Bruna.
 rasgos.material=rasgos.material.clone()
 const c=new T.Color(piel),base=new T.Color(0xffbb87)
 rasgos.material.color.setRGB(c.r/base.r,c.g/base.g,c.b/base.b)
 hacer(torso,'Peto',camiseta)
 const partes=[-1,1].map(s=>{
  const muslo=hueso(pelvis,s*.09,0,0),rodilla=hueso(muslo,0,-.208,0),pie=hueso(rodilla,0,-.185,0)
  const hombro=hueso(torso,s*.171,.311,0),codo=hueso(hombro,0,-.185,0),puño=hueso(codo,0,-.149,0)
  const moño=hueso(cabeza,s*.221,.207,-.038)
  hacer(moño,'Moño'+s,t=>coleta(t,s))
  hacer(muslo,'Muslo'+s,({tubo,bola,caja})=>{
   tubo(piel,.059,[0,-.057,0],[0,-.208,0],14)
   bola(piel,0,-.207,0,.059)
   tubo(tejano,.089,[0,.012,0],[0,-.116,0],14)
   tubo(cielo,.093,[0,-.102,0],[0,-.131,0],14)
   caja(0xf6c776,s*.09,-.056,0,.004,.083,.005)
  })
  hacer(rodilla,'Calcetín',canilla);hacer(pie,'Bamba'+s,t=>zapato(t,s))
  hacer(hombro,'Manga',brazo);hacer(codo,'Pulsera'+s,t=>antebrazo(t,s))
  hacer(puño,'Mano'+s,t=>mano(t,s))
  return {s,muslo,rodilla,pie,hombro,codo,puño,moño}
 })
 const aro=hueso(partes[0].puño,0,-.038,0)
 const parche=hacer(aro,'Pandereta',pandereta)
 parche.position.x=-.131
 const discos=hacer(parche,'Sonajas',sonajas,laton)
 return {pelvis,torso,cabeza,gesto,partes,aro,discos}
}
function apoyo(f,y,x,z,bajo){
 const {muslo,rodilla,pie,s}=f
 const h=y-bajo,d=hypot(h,x)
 const k=acos(limitar((d*d+z*z-.208**2-.185**2)/(.416*.185)))
 const giro=atan2(x,h),a=-atan2(z,d)-atan2(.185*sin(k),.208+.185*cos(k))
 muslo.rotation.set(a,0,giro,'ZXY');rodilla.rotation.x=k
 pie.rotation.set(-a-k,.092*s,-giro,'XZY')
}
export function crearMar(scene){
 const root=new T.Group();scene.add(root)
 root.name='Mar';root.visible=false
 const {pelvis,torso,cabeza,gesto,partes,aro,discos}=construir(root)
 const rev=new T.Quaternion(),mira=new T.Euler(0,0,0,'YXZ')
 const cara={reloj:0,t:0,bote:0,saludo:0,salto:0,ducha:0,tiro:0,muelle:0,tobogan:0,choque:0,subida:0,
  bajada:0,correr:0,baile:0,vuelo:0,nado:0,paso:0,accion:'idle',trepa:0,equilibrio:0,quieta:0,
  foto:0,bebe:0,come:0,gira:0,orienta:0,cabeceo:0,pose:'',dialogo:-1,mirando:true}
 let u=0,v=-1.11,lado=1,yaw=0,inclinacion=0
 let aviso=0,ultimo=-Infinity,desplazamiento=0,camina=0
 function colocar(){
  root.position.set(221.4+u*cos(alpha)-v*sin(alpha),altura,405.44+u*sin(alpha)+v*cos(alpha))
 }
 colocar();root.rotation.y=frente
 function actualizar(t,dt,p,visible,baile,cita=null){
  const baila=typeof baile==='number'&&Number.isFinite(baile)
  const entrada=!root.visible
  root.visible=!!visible
  if(!visible)return
  const lejos=abs(p.x-221.4)>32||abs(p.z-405.44)>32
  if(lejos&&!baila&&!entrada&&!cita)return
  dt=limitar(dt,0,.09)
  const [x,z]=cita?[0,cita.dialogo!=null?-Math.max(.5,hypot(cita.x-p.x,cita.z-p.z))-1.11:-2.5]:local(p.x,p.z)
  const distancia=hypot(x-u,z-v),cerca=distancia<6.9
  if(cerca&&t-ultimo>7.5&&!baila){ultimo=t;aviso=0}
  aviso+=dt
  const saludo=cerca&&!cita?.quieta?suave(aviso/.38)*suave((2.02-aviso)/.55):0
  if(abs(x)>.39||entrada)lado=x>=0?1:-1
  const tarima=!cita&&Math.abs(p.y-altura)<.19&&abs(x)<=4.78&&abs(z)<=2.82
  let idealU=0,idealV=-1.11
  if(tarima){
   if(baila){
    idealU=limitar(x-lado*1.225,-3.96,3.96)
    idealV=limitar(z+.223,-2.16,-.08)
    if(z>.38&&x<-.65)idealV=limitar(z-.25,-.13,1.98)
   }else if(abs(x)<1.02&&z>-2.11&&z<-.112){
    // Abrir paso si Bruna cruza por el centro de la tarima.
    const desplazar=1-suave((abs(x)-.54)/.48)
    idealV+=desplazar*(z<-.95?.79:-.947)
    idealU=-lado*.893*desplazar
   }
  }
  if(entrada){u=idealU;v=idealV}
  const dx=idealU-u,dz=idealV-v,d=hypot(dx,dz)
  const paso=min(d*(1-exp(-dt*(baila?8:4.7))),dt*(baila?2.54:1.75))
  if(d>.00001){u+=dx*paso/d;v+=dz*paso/d}
  desplazamiento+=paso*7.42
  camina+=(suave(paso/max(.0001,dt*1.04))-camina)*(1-exp(-dt*13))
  colocar()
  // Son 24 corcheas. Se alternan el saludo, la llamada de la pandereta,
  // dos pasos cruzados y un salto al final de la última vuelta.
  const reloj=baila?min(6.888,max(0,baile)):0,q=reloj/.307,compas=PI*q
  const alegria=baila?suave(reloj/.31):0
  const coda=suave((q-20.79)/1.521)
  const ritmo=alegria*(1-coda),flor=sin(compas*.5),golpe=cos(2*compas)
  const pasoBaile=sin(compas-.26),balance=sin(compas*.5-.38)
  const pulso=.5-.5*golpe,latido=.5+.5*cos(compas)
  const subida=suave((q-3.1)/1.14)-suave((q-7.15)/1.27)+suave((q-15.15)/1.5)-suave((q-19.51)/1.85)
  const respuesta=suave((q-8)/1.42)-suave((q-14.15)/1.6)
  const salto=sin(PI*limitar((q-20.69)/1.144,0,1))
  const carga=sin(PI*limitar((q-20.06)/.66,0,1))+sin(PI*limitar((q-21.85)/.521,0,1))
  const pausa=1-alegria,respirar=sin(t*2.39),saludar=saludo*pausa,alerta=sin(t*1.54)
  const mirarA=atan2(u-x,v-z)
  const mirando=limitar(mirarA,-1.13,1.13)
  const mismaAltura=cita?-.043:atan2(altura+.04-p.y,max(.2,distancia))
  const giro=pausa*(cerca?.59*mirando:0)+ritmo*(.188*balance-.193*lado*respuesta)-.187*coda*lado
  yaw+=(giro-yaw)*(entrada?1:1-exp(-dt*8.15))
  inclinacion+=((cerca?limitar(mismaAltura,-.27,.41):0)*pausa-inclinacion)*(1-exp(-dt*9))
  root.rotation.y=frente+yaw
  if(cita){
   root.position.set(cita.x,cita.y,cita.z)
   root.rotation.y=cita.giro+.16*yaw
  }
  const saltoY=salto*.119
  const X=.013*pausa*alerta+.041*ritmo*pasoBaile+.021*coda
  const Y=.478-.016*ritmo*(1-pulso)-.053*carga+.003*respirar+.012*salto+saltoY-.018*camina
  pelvis.position.set(X,Y,0)
  torso.rotation.set(.013*respirar+.031*ritmo*golpe+.134*carga-.066*coda,
    -.143*ritmo*flor+.041*pausa*alerta-.091*saludar,.095*ritmo*pasoBaile+.029*pausa*alerta+.072*coda)
  const mirada=limitar(alegria*mirando*.72*suave((1.161-reloj)/.533)+(cerca?mirando-yaw:0)*pausa+alegria*(-.255*lado*respuesta+.156*balance)-.164*lado*coda,-.71,.71)
  cabeza.rotation.set(inclinacion+.023*respirar+.053*ritmo*sin(compas+.29)-.068*coda-.056*saludar,
    mirada-.57*torso.rotation.y,-torso.rotation.z*.59+.029*alerta+.067*saludar+.071*ritmo*balance)
  for(const f of partes){
   const {s,hombro,codo,puño,moño}=f
   const eleva=max(0,pasoBaile*s)*ritmo,anda=sin(desplazamiento)*camina*s
   const bajo=.1075+saltoY+.057*eleva+.056*max(0,anda)+.071*salto*max(0,-s)
   const pieZ=s*(.027+.046*ritmo*flor)+.061*eleva+.119*anda-.095*salto
   apoyo(f,Y,.019*s-X+.013*eleva*s,pieZ,bajo)
   moño.rotation.set(.05*alerta+.16*ritmo*sin(2*compas-.61),.184*salto*s,
     s*(.052*respirar+.139*ritmo*sin(compas-.61)+.14*carga))
   if(s<0){
    // Mano derecha, alzar la pandereta en los estribillos.
    const levanta=1.245*subida*ritmo+1.505*coda
    hombro.rotation.set(-.37-.27*ritmo-.163*ritmo*golpe,-.13,
      -.536-.057*respirar-.297*ritmo-.9*levanta-.207*ritmo*balance,'YZX')
    codo.rotation.set(-.49-.212*ritmo*latido,-.177,-.168-.199*levanta,'ZXY')
    puño.rotation.set(.177*ritmo*sin(2*compas),0,-.124*levanta)
   }else{
    const saludo=saludar*(1+.18*sin(aviso*11.7))
    hombro.rotation.set(-.096-.264*ritmo-.28*saludar-.446*respuesta,.025,
     .221+.035*respirar+.914*saludo+.531*ritmo+.267*ritmo*balance+1.303*coda,'YZX')
    codo.rotation.set(-.215-.39*ritmo*latido-.179*saludar,0,.136+.833*saludo+.227*coda,'ZXY')
    puño.rotation.set(.13*ritmo,0,.369*saludar*sin(aviso*12.23-.61)+.103*coda)
   }
  }
  const derecha=partes[0]
  rev.copy(derecha.hombro.quaternion).multiply(derecha.codo.quaternion).multiply(derecha.puño.quaternion).invert()
  aro.quaternion.setFromEuler(mira.set(-.176+.163*ritmo*golpe,-.29+.193*ritmo*sin(2*compas+.87),
    -.143-.587*subida-.246*ritmo*golpe-.821*coda,'YXZ')).premultiply(rev)
  discos.position.z=.006*ritmo*sin(4*compas+.33)
  cara.dialogo=cita?.dialogo??-1
  if(cara.dialogo>=0){
   const f=cara.dialogo
   cabeza.rotation.x+=.089*sin(6.78*f)*exp(-1.78*f)
   cabeza.rotation.z+=.105*sin(4*f)*exp(-1.5*f)
  }
  if(cita?.quieta)cabeza.rotation.y=.066*sin(t*1.72)
  cara.t=t;cara.reloj=baila?reloj:aviso;cara.bote=.78*pulso*ritmo+.796*coda
  cara.saludo=saludar;cara.baile=alegria;cara.quieta=pausa;cara.orienta=mirada;cara.cabeceo=inclinacion
  cara.pose=coda>.66?'risa':'';cara.fotoTiempo=max(0,(q-21.61)*.307)
  gesto.update(dt,cara)
 }
 actualizar.posicion=root.position
 actualizar.actor={root}
 return actualizar
}
