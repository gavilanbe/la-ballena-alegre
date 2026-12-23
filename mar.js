import {vibracion} from './primera-fila.js'
import * as T from 'three'
import {local,alpha} from './escenario.js'
import {geometriaAccesorio} from './bici.js'
import {vestirPersona,proporciones,LARGO} from './persona.js'
import {MAR} from './vecinos.js'
import {MICRO} from './gestos.js'
const MUSLO=LARGO.muslo*MAR.medidas.pierna,PIERNA=LARGO.pierna*MAR.medidas.pierna,BRAZO=LARGO.brazo*MAR.medidas.brazo,ANTE=LARGO.antebrazo*MAR.medidas.brazo

// Mar, la amiga de la cinta amarilla. El eje +Z del personaje mira al público.
// El origen de los pasos está en las tablas, a 1,29 sobre el nivel de la plaza.
const {PI,sin,cos,min,max,sqrt,exp,abs,hypot,atan2,acos}=Math
const limitar=(x,a=-1,b=1)=>max(a,min(b,x))
const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const tau=2*PI,frente=PI-alpha,altura=1.29
const limon=0xffc634,avena=0xffedb5,coral=0xf5554c,fieltro=0x753331,oro=0xffbb33
import {rebote} from './luz-personas.js'
const tela=new T.MeshStandardMaterial({roughness:.845,vertexColors:true})
tela.onBeforeCompile=rebote;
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
 const p=proporciones(MAR.medidas),pelvis=hueso(root,0,p.cadera,0),torso=hueso(pelvis,0,0,0),cabeza=hueso(torso,0,p.cabezaY,0)
 const partes=[-1,1].map(s=>{
  const muslo=hueso(pelvis,s*.092,0,0),rodilla=hueso(muslo,0,-MUSLO,0),pie=hueso(rodilla,0,-PIERNA,0)
  const hombro=hueso(torso,s*p.hombroX,p.hombroY,0),codo=hueso(hombro,0,-BRAZO,0),puño=hueso(codo,0,-ANTE,0)
  return {s,muslo,rodilla,pie,hombro,codo,puño}
 })
 const cuerpo=vestirPersona(root,{hip:pelvis,body:torso,head:cabeza,limbs:partes.map(f=>({s:f.s,arm:f.hombro,elbow:f.codo,hand:f.puño,leg:f.muslo,knee:f.rodilla,foot:f.pie}))},MAR,MAR.medidas)
 cuerpo.malla.name='Mar · figura'
 const aro=hueso(partes[0].puño,0,-.038,0)
 const parche=hacer(aro,'Pandereta',pandereta)
 parche.position.x=-.131
 const discos=hacer(parche,'Sonajas',sonajas,laton)
 return {pelvis,torso,cabeza,gesto:cuerpo.gesto,partes,aro,discos,cuerpo}
}
function apoyo(f,y,x,z,bajo){
 const {muslo,rodilla,pie,s}=f
 const h=y-bajo,d=hypot(h,x)
 const k=acos(limitar((d*d+z*z-MUSLO**2-PIERNA**2)/(2*MUSLO*PIERNA)))
 const giro=atan2(x,h),a=-atan2(z,d)-atan2(PIERNA*sin(k),MUSLO+PIERNA*cos(k))
 muslo.rotation.set(a,0,giro,'ZXY');rodilla.rotation.x=k
 pie.rotation.set(-a-k,.092*s,-giro,'XZY')
}
export function crearMar(scene){
 const root=new T.Group();scene.add(root)
 root.name='Mar';root.visible=false
 const {pelvis,torso,cabeza,gesto,partes,aro,discos,cuerpo}=construir(root)
 const rev=new T.Quaternion(),mira=new T.Euler(0,0,0,'YXZ')
 // Trayectoria de la muñeca en el espacio del peto. La articulación
 // describe un arco hacia fuera sin estirar los segmentos ni soltar el aro.
 const eje=new T.Vector3(0,-1,0),meta=new T.Vector3(),doblez=new T.Vector3(),radio=new T.Vector3()
 const brazo=new T.Quaternion(),antebrazo=new T.Quaternion(),mano=new T.Quaternion()
 function saludarCon(f,pecho,palma,acento,baja){
  const peso=min(1,pecho+palma)
  if(peso<.001)return
  const w=palma/(pecho+palma)
  meta.set(.077+w*(.236+.034*acento),.244+w*((baja?.347:.482)-.244+.025*acento),.194+w*.036)
  meta.sub(f.hombro.position)
  const d=meta.length(),l=(d*d+BRAZO**2-ANTE**2)/(2*d)
  meta.normalize()
  doblez.set(.93,-.62,-.13)
  doblez.addScaledVector(meta,-doblez.dot(meta)).setLength(sqrt(max(0,BRAZO**2-l*l))).addScaledVector(meta,l)
  radio.copy(meta).multiplyScalar(min(BRAZO+ANTE,d)).sub(doblez)
  brazo.setFromUnitVectors(eje,doblez.normalize())
  antebrazo.copy(brazo).invert().multiply(rev.setFromUnitVectors(eje,radio.normalize()))
  mano.copy(rev).invert().multiply(rev.setFromEuler(mira.set(-1.61-w*1.217,-1.318,w*acento*.21,'YXZ')))
  f.hombro.quaternion.slerp(brazo,peso)
  f.codo.quaternion.slerp(antebrazo,peso)
  f.puño.quaternion.slerp(mano,peso)
 }
 const cara={reloj:0,t:0,bote:0,saludo:0,salto:0,ducha:0,tiro:0,muelle:0,tobogan:0,choque:0,subida:0,
  bajada:0,correr:0,baile:0,vuelo:0,nado:0,paso:0,accion:'idle',trepa:0,equilibrio:0,quieta:0,
  foto:0,bebe:0,come:0,gira:0,orienta:0,cabeceo:0,pose:'',mirando:true}
 const agarre=[0,0],abierta=[0,0]
 let u=0,v=-1.11,lado=1,yaw=0,inclinacion=0
 // Mientras espera: cambia el peso de pierna, juguetea con la pandereta y se le escapan gestos por la cara.
 let semilla=77123,peso=0,pesoV=0,pierna=1,muda=2.4,floreo=-1,floreoTipo=0,faltaFloreo=3.2,mini=null,miniT=0,miniS=1,faltaMini=1.1,suelta=0
 const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296),FACETAS=['cejas','media','arquea','sonrie','infla','ladea','relame'],f0={sube:0,hx:0,hz:0,ceja:0,contenta:0,arquea:0,sesga:0,tuerce:0,cierra:0,aprieta:0,hincha:0,saca:0}
 function espera(dt,libre){
  suelta+=((libre?1:0)-suelta)*(1-exp(-dt*(libre?2.4:12)))
  for(const k in f0)f0[k]=0
  if((muda-=dt)<0){muda=2.8+3.4*azar();pierna=-pierna}
  pesoV+=((pierna*suelta-peso)*22-pesoV*8.4)*dt;peso+=pesoV*dt
  if(floreo>=0){floreo+=dt;if(floreo>1.7||!libre)floreo=-1}else if(libre&&(faltaFloreo-=dt)<0){faltaFloreo=4.5+5*azar();floreo=0;floreoTipo=azar()*3|0}
  if(mini){miniT+=dt;const w=suave(miniT/.2)*suave((mini.dura-miniT)/.28)*suelta;mini.hace(f0,w,miniS,miniT);if(miniT>=mini.dura){mini=null;faltaMini=1.2+3*azar()}}
  else if(libre&&(faltaMini-=dt)<0){mini=MICRO[FACETAS[azar()*FACETAS.length|0]];miniT=0;miniS=azar()<.5?-1:1}
 }
 let aviso=0,ultimo=-Infinity,desplazamiento=0,camina=0,escuchar=0,frontal=1,lateral=0
 function colocar(){
  root.position.set(221.4+u*cos(alpha)-v*sin(alpha),altura,405.44+u*sin(alpha)+v*cos(alpha))
 }
 colocar();root.rotation.y=frente
 function actualizar(t,dt,p,visible,baile,cita=null,escena=null){
  const baila=typeof baile==='number'&&Number.isFinite(baile)
  const entrada=!root.visible
  root.visible=!!visible
  if(!visible)return
  const lejos=abs(p.x-221.4)>32||abs(p.z-405.44)>32
  if(lejos&&!baila&&!entrada&&!cita)return
  dt=limitar(dt,0,.09)
  const amiga=cita?.amiga||escena
  const [x,z]=cita?[0,cita.dialogo!=null?-Math.max(.5,hypot(cita.x-p.x,cita.z-p.z))-1.11:-2.5]:local(p.x,p.z)
  const distancia=hypot(x-u,z-v),cerca=distancia<6.9
  if(cerca&&t-ultimo>7.5&&!baila){ultimo=t;aviso=0}
  aviso+=dt
  const saludo=amiga?(amiga.llamada||0)*(1-amiga.sonrisa):cerca&&!cita?.quieta?suave(aviso/.38)*suave((2.02-aviso)/.55):0
  if(abs(x)>.39||entrada)lado=x>=0?1:-1
  const tarima=!cita&&Math.abs(p.y-altura)<.19&&abs(x)<=4.78&&abs(z)<=2.82
  let idealU=0,idealV=-1.11
  if(tarima){
   if(baila){
    idealU=limitar(x-lado*1.225,-3.96,3.96)
    idealV=limitar(z+.223,-2.16,-.08)
    if(z>.38&&x<-.65)idealV=limitar(z-.25,-.13,1.98)
   }else if(abs(x)<1.02&&z>-2.11&&z<-.112){
    // Abrir paso si Anahí cruza por el centro de la tarima.
    const desplazar=1-suave((abs(x)-.54)/.48)
    idealV+=desplazar*(z<-.95?.79:-.947)
    idealU=-lado*.893*desplazar
   }
  }
  if(entrada){u=idealU;v=idealV}
  const dx=idealU-u,dz=idealV-v,d=hypot(dx,dz)
  const paso=min(d*(1-exp(-dt*(baila?8:4.7))),dt*(baila?2.54:1.75))
  if(d>.00001){u+=dx*paso/d;v+=dz*paso/d}
  const mx=cita?cita.x-root.position.x:dx*paso/max(.00001,d)
  const mz=cita?cita.z-root.position.z:dz*paso/max(.00001,d)
  const recorrido=entrada?0:min(hypot(mx,mz),dt*4.3)
  if(entrada)camina=0
  // Cada apoyo recorre con respecto a la pelvis los mismos centímetros
  // que avanza Mar sobre el suelo. Al recuperar terreno se alarga el paso.
  desplazamiento+=min(recorrido*7.82,dt*15.25)
  camina+=(suave(recorrido/max(.0001,dt*1.13))-camina)*(1-exp(-dt*16))
  if(recorrido>.0001){
   const a=cita?.giro??root.rotation.y
   const f=1-exp(-dt*17)
   frontal+=(limitar((mx*sin(a)+mz*cos(a))/recorrido)-frontal)*f
   lateral+=(limitar((mx*cos(a)-mz*sin(a))/recorrido)-lateral)*f
  }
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
  const enSilencio=max(cita?.voz?.escucha||0,amiga?.ver||0,cita?.quieta?1:0)
  escuchar+=(enSilencio-escuchar)*(1-exp(-dt*8.9))
  const pecho=amiga?.pecho||0,palma=amiga?.palma||0,acento=amiga?.acento||0
  const pensar=amiga?.pensar||0,ver=amiga?.ver||0
  const tic=t*PI/.307
  const golpeDedo=(.5+.5*cos(tic))**4*pausa*(1-escuchar)*(1-saludar)*(1-camina)
  const andar=camina*pausa
  espera(dt,!baila&&!amiga&&!(cita&&(cita.voz||cita.quieta||cita.retrato||cita.dialogo!=null))&&saludo<.05&&camina<.2)
  const flor2=floreo>=0?suave(floreo/.3)*suave((1.7-floreo)/.42)*suelta:0,quietud=suelta*(1-camina)
  const saltoY=salto*.119
  const X=.017*andar*sin(desplazamiento)+.013*pausa*alerta*(1-escuchar)+.041*ritmo*pasoBaile+.021*coda+.034*peso*quietud
  const Y=.506-.016*ritmo*(1-pulso)-.053*carga+.003*respirar+.012*salto+saltoY-.019*camina-.021*andar*cos(desplazamiento*2)-.012*pecho-.007*golpeDedo-.008*abs(peso)*quietud-.010*flor2*sin(floreo*9)**2
  pelvis.position.set(X,Y,0)
  torso.rotation.set(.013*respirar+.031*ritmo*golpe+.134*carga-.066*coda,
    -.143*ritmo*flor+.041*pausa*alerta-.091*saludar,.095*ritmo*pasoBaile+.029*pausa*alerta+.072*coda)
  torso.rotation.z-=.105*peso*quietud+.03*flor2;torso.rotation.y+=.10*peso*quietud+.14*flor2
  torso.rotation.x+=.109*andar+.109*ver+.054*pecho
  torso.rotation.y+=.083*andar*cos(desplazamiento)-.103*palma
  torso.rotation.z+=.073*pecho-.098*palma+.057*acento
  const mirada=limitar(alegria*mirando*.72*suave((1.161-reloj)/.533)+(cerca?mirando-yaw:0)*pausa+alegria*(-.255*lado*respuesta+.156*balance)-.164*lado*coda,-.71,.71)
  cabeza.rotation.set(inclinacion+.023*respirar+.053*ritmo*sin(compas+.29)-.068*coda-.056*saludar,
    mirada-.57*torso.rotation.y,-torso.rotation.z*.59+.029*alerta+.067*saludar+.071*ritmo*balance)
  for(const f of partes){
   const {s,hombro,codo,puño}=f
   const eleva=max(0,pasoBaile*s)*ritmo
   const fase=(desplazamiento/tau+(s>0?0:.5))%1
   const vuelo=limitar((fase-.46)/.54,0,1),alzar=sin(PI*vuelo)*camina
   const zancada=.185*camina*(fase<.46?1-2*fase/.46:2*suave(vuelo)-1)
   const bajo=.1225+saltoY+.057*eleva+.087*alzar+.071*salto*max(0,-s)
   const libre=quietud*suave((-peso*s-.2)/.6)
   const pieZ=.055*libre+s*(.027*(1-camina)+.046*ritmo*flor)+.061*eleva+zancada*frontal-.095*salto
   apoyo(f,Y,.019*s+.018*s*libre-X+.013*eleva*s+.63*zancada*lateral,pieZ,bajo)
   f.pie.rotation.x+=.269*alzar*cos(PI*vuelo)

   if(s<0){
    // Mano derecha, alzar la pandereta en los estribillos.
    const gestoFoto=cita?.retrato?suave((cita.retrato.t-1.61)/.76)*(1-cita.retrato.inclinar):0
    const levanta=1.245*subida*ritmo+1.505*coda+.346*gestoFoto
    hombro.rotation.set(-.37-.27*ritmo-.163*ritmo*golpe,-.13,
      -.536-.057*respirar-.297*ritmo-.9*levanta-.207*ritmo*balance,'YZX')
    codo.rotation.set(-.49-.212*ritmo*latido,-.177,-.168-.199*levanta,'ZXY')
    puño.rotation.set(.177*ritmo*sin(2*compas),0,-.124*levanta)
    // Un redoble, un giro sobre el dedo o un golpe de cadera: nunca lo mismo dos veces seguidas.
    hombro.rotation.x-=flor2*[.62,.95,.18][floreoTipo];codo.rotation.x-=flor2*[.55,.70,.25][floreoTipo];hombro.rotation.z-=flor2*[.10,.0,.34][floreoTipo]
   }else{
    const saludo=saludar*(1+.18*sin((amiga?.tiempo??aviso)*11.7))
    hombro.rotation.set(-.096-.264*ritmo-.28*saludar-.446*respuesta,.025,
     .221+.035*respirar+.914*saludo+.531*ritmo+.267*ritmo*balance+1.303*coda,'YZX')
    codo.rotation.set(-.215-.39*ritmo*latido-.179*saludar,0,.136+.833*saludo+.227*coda,'ZXY')
    puño.rotation.set(.13*ritmo,0,.369*saludar*sin((amiga?.tiempo??aviso)*12.23-.61)+.103*coda)
    codo.rotation.x-=.33*golpeDedo
    puño.rotation.x+=.419*golpeDedo
    const llamada=saludar*(1-palma)*(1-pecho)
    saludarCon(f,pecho,max(palma,llamada),acento+llamada*sin((amiga?.tiempo??aviso)*11),amiga?.baja)
   }
   hombro.rotation.x-=.46*zancada*frontal*3.18*(1-saludar)
   codo.rotation.x-=.23*andar
  }
  const derecha=partes[0]
  rev.copy(derecha.hombro.quaternion).multiply(derecha.codo.quaternion).multiply(derecha.puño.quaternion).invert()
  aro.quaternion.setFromEuler(mira.set(-.176+.163*ritmo*golpe,-.29+.193*ritmo*sin(2*compas+.87),
    -.143-.587*subida-.246*ritmo*golpe-.821*coda,'YXZ')).premultiply(rev)
  const acentoAro=baila?vibracion(reloj):0
  aro.rotateZ(-.193*acentoAro+(flor2?(floreoTipo===0?.34*sin(floreo*34)*flor2:floreoTipo===1?tau*2*suave((floreo-.25)/1.05):.22*sin(floreo*19)*flor2):0))
  discos.position.z=.003*ritmo*sin(4*compas+.33)+.008*acentoAro
  cara.voz=cita?.voz
  if(cara.voz){
   cabeza.rotation.x+=cara.voz.asentir
   cabeza.rotation.z+=.084*cara.voz.escucha-.063*cara.voz.pensar
   torso.rotation.x-=.034*cara.voz.respirar
  }
  if(cita?.quieta)cabeza.rotation.y=.066*sin(t*1.72)
  cabeza.rotation.x+=.48*ver-.089*andar+.099*pecho+.14*pensar-.061*palma
  cabeza.rotation.y+=(cita?.mirar||0)+.137*ver
  cabeza.rotation.z+=.097*escuchar-.132*palma+.042*acento-.093*pensar
  cara.ceja=amiga?.ceja||0;cara.comparte=amiga?.sonrisa||0
  cara.t=t;cara.reloj=baila?reloj:aviso;cara.bote=.78*pulso*ritmo+.796*coda
  cara.saludo=saludar;cara.baile=alegria;cara.quieta=pausa;cara.orienta=mirada+(cita?.mirar||0)+.253*ver;cara.cabeceo=inclinacion+.6*ver
  cara.pose=coda>.66?'risa':'';cara.fotoTiempo=max(0,(q-21.61)*.307)
  if(cita?.retrato){
   const f=cita.retrato,r=f.inclinar
   const hacia=atan2(p.x-cita.x,p.z-cita.z)-cita.giro
   const rel=limitar(atan2(sin(hacia),cos(hacia)),-1,1)
   cabeza.rotation.y=rel*r*.381
   cabeza.rotation.z+=.119*r-.052
   cabeza.rotation.x+=.048-.122*r
   torso.rotation.z-=.09*r
   cara.pose=f.pose;cara.fotoTiempo=f.t;cara.orienta=rel*r*.545;cara.cabeceo=0
  }
  if(cara.voz||cara.pose)for(const k in f0)f0[k]=0
  cabeza.rotation.x+=f0.hx-.05*flor2;cabeza.rotation.z+=f0.hz+.075*peso*quietud+.05*flor2;cabeza.rotation.y-=.10*peso*quietud+.20*flor2
  cara.ceja+=f0.ceja+.3*flor2;cara.contenta=f0.contenta+.5*flor2;for(const k of ['arquea','sesga','tuerce','cierra','aprieta','hincha','saca'])cara[k]=f0[k]
  gesto.update(dt,cara)
  agarre[0]=.95;agarre[1]=.55*golpeDedo;abierta[1]=max(palma,saludar)
  cuerpo.repartir(agarre,abierta,entrada?1:1-exp(-dt*15))
 }
 actualizar.posicion=root.position
 actualizar.actor={root}
 return actualizar
}
