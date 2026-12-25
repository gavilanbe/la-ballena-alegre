import {palmada,choque} from './primera-fila.js'
import * as T from 'three'
import {contact} from './mundo.js'
import {prepararPicnic} from './sobremesa.js'
import {campana,pulso} from './contactos.js'
import {cuerdaN5} from './lindes.js'
import {geometriaAccesorio} from './bici.js'
import {crearExtra} from './extras.js'
import {tabla} from './escenario.js'
import {floorAt} from './fisica.js'
import {deshace} from './luz-personas.js'
const {abs,min,max,sin,cos,hypot,PI,atan2,exp}=Math
const lino=0xffefcf,rojo=0xf45045,azul=0x187bac,verde=0x17a894,oro=0xffc42a,cuero=0x885034
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
mat.onBeforeCompile=deshace
const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function prop(p,n,f){
 const m=new T.Mesh(geometriaAccesorio('Recado '+n,f),mat);p.add(m);m.receiveShadow=true;return m
}
function pan({caja,tubo,bola,curva}){
 caja(0xca844b,0,-.24,0,.209,.31,.149,.019)
 caja(0xebaf68,0,-.213,0,.195,.266,.156,.014)
 for(let s of [-1,1]){
  curva(cuero,.009,[[.063*s,-.106,-.055],[0,-.025,-.054],[0,-.026,.061],[.064*s,-.106,.054]])
  tubo(0xd67c27,.041,[s*.04,-.127,.009],[s*.084,.121+(s>0?.089:0),.014],10)
  bola(0xec9333,s*.084,.119+(s>0?.089:0),.013,.042,.062,.041)
  for(let i=0;i<4;i++)caja(0xffcc79,s*(.064+i*.007),-.043+i*.054,.048,.053,.013,.012,.005,0,0,.42)
 }
 caja(lino,0,-.231,.081,.116,.067,.006)
 caja(rojo,0,-.231,.086,.091,.012,.003)
}
function toalla({caja}){
 caja(verde,0,0,0,.631,.456,.033,.014)
 for(let j=0;j<5;j++)caja(j===2?oro:lino,0,-.153+j*.021,0,.633,.013,.035)
 for(let x of [-.238,.238])caja(rojo,x,.221,0,.034,.093,.055,.006)
}
function bandeja({tubo,caja,bola}){
 caja(0x637b80,0,0,0,.493,.029,.337,.014)
 caja(lino,0,.017,0,.463,.014,.309,.006)
 for(let s of [-1,1]){
  tubo(s<0?rojo:verde,.052,[s*.113,.023,-.043],[s*.113,.16,-.043],13)
  tubo(lino,.057,[s*.113,.16,-.043],[s*.113,.171,-.043],13)
  tubo(rojo,.006,[s*.113,.17,-.043],[s*.137,.232,-.009])
  bola(oro,s*.11,.054,.084,.085,.043,.039)
 }
}
function gafas({curva,bola}){
 curva(oro,.012,[[-.073,-.16,0],[-.046,-.034,0],[.008,0,0],[.076,-.155,0]])
 for(let s of [-1,1]){
  bola(azul,.045*s,-.146,0,.057,.043,.03)
  bola(0x62deff,.045*s,-.146,.017,.041,.028,.022)
 }
}
// Los mismos accesorios pasan del paseo al público de la verbena.
function detalleAmigo(b){
 if(b.i===1){
  b.lazo=prop(b.f.m[1],'pañuelo',({bola,tubo,caja})=>{
   tubo(rojo,.064,[0,.006,0],[0,.045,0],14)
   tubo(oro,.065,[0,.032,0],[0,.038,0],14)
   bola(rojo,.064,.029,0,.044,.036,.038)
   for(let s of [-1,1]){
    const x=s>0?.152:.115,y=s>0?-.061:.126
    const angulo=atan2(y-.026,x-.061)
    caja(0xf6382e,(x+.061)*.5,(y+.026)*.5,.018,.155,.066,.029,.009,.17,0,angulo)
    caja(0xffedb5,x,y,.018,.014,.068,.031,.003,.17,0,angulo)
   }
  })
 }else if(b.i===9){
  b.cucharas=[0,1].map(j=>{
   const d=prop(b.f.m[0],'cucharilla'+j,({tubo,bola})=>{
    tubo(0xa6c1cb,.012,[0,0,-.074],[0,0,.148],9)
    tubo(0xffdc7a,.017,[0,0,-.071],[0,0,.052],9)
    bola(0xacc5d4,0,0,.18,.042,.017,.065)
    bola(0xe4f6ff,0,.007,.18,.039,.013,.061)
    bola(0xffffff,.013,.016,.196,.007,.004,.021)
   })
   d.position.set(.004,-.043,.006)
   return d
  })
 }
}
function cucharillas(b,golpe,ritmo,ensayo=0){
 const peso=suave(ritmo)
 const {f}=b
 brazo(f,0,-.43-.18*peso+.12*golpe+.11*ensayo,-.216,-.83-.362*peso+.31*golpe+.21*ensayo)
 brazo(f,1,-.38-.26*peso,.202,-.642-.478*peso)
 for(let j=0;j<2;j++){
  const m=b.cucharas[j]
  aPlomo(m,f)
  m.rotateY(.54);m.rotateX((j?1:-1)*(.259-golpe*.165-ensayo*.062)-.187+.197*ensayo)
 }
}
function huesos(actor){
 const mesh=actor.root.children[0],h=mesh.skeleton.bones
 const buscar=n=>h.filter(m=>m.name===n)
 const [cuerpo]=buscar('tórax')
 const [pelvis]=buscar('pelvis')
 return {mesh,cuerpo,pelvis,asienta:actor.asienta,h:buscar('hombro'),c:buscar('codo'),m:buscar('muñeca'),muslos:buscar('muslo'),rod:buscar('rodilla')}
}
// Lo que cuelga de la mano se queda a plomo aunque el cuerpo gire y se incline.
const tronco=new T.Quaternion()
function aPlomo(o,f,j=0){
 o.quaternion.copy(f.m[j].quaternion).premultiply(f.c[j].quaternion).premultiply(f.h[j].quaternion)
 o.quaternion.premultiply(f.cuerpo.quaternion).premultiply(f.pelvis.quaternion).invert()
}
function brazo(b,j,x,z,flex){
 b.h[j].rotation.set(x,0,z,'YZX')
 b.c[j].rotation.set(flex,0,.04*(j?1:-1),'ZXY')
}
export function equiparVecino(b){
 const f=b.f=huesos(b.actor)
 f.mesh.material.transparent=f.mesh.material.forceSinglePass=true;f.mesh.material.alphaTest=.024
 detalleAmigo(b)
 b.original=b.say;b.factor=1;b.alerta=0
 if(b.i===3){b.say=b.original='¡Huele a pan! Me llevo dos barras a la tienda de N5.';b.obj=prop(f.m[0],'pan',pan)}
 if(b.i===2){b.say=b.original='Antes de ir a la fuente tengo que tender la toalla de rayas.';b.obj=prop(f.m[0],'toalla',toalla);b.obj.scale.set(.42,.79,.84);b.obj.position.y=-.192}
 if(b.i===8)b.equipaje=salidas(f.m[0])
 if(b.i===12){b.say=b.original='¡Encontré las gafas de la cinta amarilla! Estaban en la tumbona.';b.obj=prop(f.m[0],'gafas',gafas)}
 if(b.i===23)b.obj=prop(f.m[0],'bandeja',bandeja)
 // La mano se cierra sobre lo que lleva.
 b.pose.agarre=b.agarra=b.i===23?[.45,.45]:b.obj||b.equipaje||b.cucharas?[1,undefined]:undefined
}
// El centro de cada muñeca queda bajo un extremo de la bandeja.
// Resolver en el plano vertical del hombro deja la bandeja horizontal
// aunque el camarero frene o incline el tronco para mirar los vasos.
const q=new T.Quaternion(),palma=new T.Vector3(),eje=new T.Vector3(1,0,0)
const arriba=new T.Vector3(0,1,0),frente=new T.Vector3(),bandejaLocal=new T.Quaternion()
function sujetarBandeja(b,t,intensidad){
 const {f,obj,pose}=b,mirar=pose.vasos||0
 const avance=.261-.009*mirar,altura=-.157+.004*mirar+.006*intensidad*sin(t*5)
 // Seguir sólo el rumbo del pecho. El cabeceo y la caída de los
 // hombros se compensan de manera independiente en cada codo.
 tronco.copy(f.pelvis.quaternion).multiply(f.cuerpo.quaternion)
 frente.set(0,0,1).applyQuaternion(tronco)
 bandejaLocal.copy(tronco).invert().multiply(q.setFromAxisAngle(arriba,atan2(frente.x,frente.z)))
 for(let j=0;j<2;j++){
  const h=f.h[j],c=f.c[j],m=f.m[j]
  const a=-c.position.y,d=-m.position.y
  palma.set(j?.165:-.165,altura,avance).applyQuaternion(bandejaLocal)
  palma.y/=f.cuerpo.scale.y
  palma.x-=h.position.x;palma.z-=h.position.z
  const l=min(a+d-.0001,palma.length())
  const angulo=atan2(-hypot(palma.x,palma.z),-palma.y)
  const flex=-Math.acos((l*l-a*a-d*d)/(2*a*d))
  const hombro=angulo+Math.acos((a*a+l*l-d*d)/(2*a*l))
  h.rotation.set(hombro,atan2(palma.x,palma.z),0,'YZX')
  c.rotation.set(flex,0,0,'ZXY')
  m.quaternion.copy(c.quaternion).premultiply(h.quaternion).invert().multiply(bandejaLocal)
  m.quaternion.multiply(q.setFromAxisAngle(eje,-PI/2))
 }
 obj.position.set(.165,-.055,.061)
 obj.rotation.set(PI/2,0,0)
}
export function gesticular(b,t,escena,verano){
 const {f,pose,i}=b
 const intensidad=min(1,pose.speed/1.26),fase=pose.fase||0,vaiven=cos(fase)*intensidad
 // Las familias de paso se resuelven en el esqueleto, antes de colocar
 // los objetos. Evitar alterar la postura después de resolver los pies.
 if(b.lazo){
  const n=verano?.fila
  b.lazo.visible=!!(n?.bus&&b.factor>.62)
  b.lazo.scale.setScalar(n?.ana?.74:1)
  if(escena&&b.lazo.visible){
   const saludo=.5+.5*sin(escena.t*4)
   brazo(f,1,-.402,1.52+.19*saludo,-.941)
   f.c[1].rotation.z=.74
  }
 }
 // Para un plan suelta lo que lleve en las manos.
 if(b.orden?.manosLibres&&(b.cucharas||b.equipaje)){for(const m of b.cucharas||Object.values(b.equipaje))m.visible=false;return}
 if(b.cucharas){
  const golpe=escena&&escena.golpe>=0?exp(-9*escena.golpe):0
  // Levantar la mano durante la anticipación y bajarla al finalizar el compás.
  const muestra=escena?.turno?.yo.mano||0
  const v=escena?.turno
  let ensayo=0
  if(v?.ensayo)for(const u of v.ensayo){
   const d=v.t-u-.186
   if(d>-.128&&d<.147)ensayo=suave((d+.128)/.128)*suave((.147-d)/.147)
  }
  b.ensayo=ensayo
  cucharillas(b,golpe,.13+.87*muestra,ensayo)
  for(const m of b.cucharas)m.visible=b.factor>.62
 }
 if(b.equipaje){
  const cosa=b.equipaje[b.equipo||'playa']
  for(const item of Object.values(b.equipaje))item.visible=item===cosa&&b.factor>.57
  brazo(f,0,-.12+.13*vaiven,-.335,-.30-.05*intensidad)
  aPlomo(cosa,f)
  cosa.rotateX(.17*intensidad*cos(fase-.9)+.02*sin(t*1.3));cosa.rotateZ(.05*intensidad*sin(fase-.6))
 }
 if(!b.obj||b.orden?.manosLibres||b.dejado||b.tendida&&!b.tender)return
 const alza=b.tender||0
 if(i===23)return sujetarBandeja(b,t,intensidad)
 const cubrir=max(pose.proteger||0,b.entrega||0)
 if(i===3){
  // Adelantar la bolsa y recogerla contra el centro del pecho. La
  // segunda mano queda libre para saludar fuera del cruce.
  brazo(f,0,-.20-.22*cubrir+.11*vaiven*(1-cubrir),-.29+.51*cubrir,-.40-.90*cubrir)
  f.h[0].rotation.y=.34*cubrir
  f.cuerpo.rotation.y+=.21*cubrir
  if(b.entrega){
   f.cuerpo.rotation.x+=.177*b.entrega
   f.h[0].rotation.x-=1.46*b.entrega
   f.c[0].rotation.x+=.91*b.entrega
  }
 }
 else{
  brazo(f,0,-.09+.15*vaiven-1.54*alza,-.30,-.24-.05*intensidad-.563*alza)
 }
 aPlomo(b.obj,f)
 if(i!==3){b.obj.rotateX(.19*intensidad*cos(fase-.9)+.025*sin(t*1.7+i));b.obj.rotateZ(.06*intensidad*sin(fase-.6))}
 if(i===3){
  b.obj.position.set(0,-.016,0)
  b.obj.rotateX((.14*cos(fase-.9)*intensidad+.02*sin(t*1.6))*(1-cubrir)-.114*cubrir)
  b.obj.rotateZ(.185*cubrir)
 }
}
// Cada voz vuelve sobre lo que contó en el primer encuentro.
// La acción o la hora cambia el remate de la frase.
const otraVez=[
 ['Aquí debajo de la torre mi padre siempre hace la misma foto. Nos coloca por orden de altura.','¿Viste la segunda ballena? Yo he salido movido en las dos fotos.'],
 null,
 ['He sujetado la toalla con cuatro pinzas. El año pasado acabó en el tejado de la tienda.','Si oyes otra bici desde N5, no soy yo. Todavía estoy peleándome con la toalla.'],
 ['La punta del pan nunca llega a la tienda. Siempre se la come alguien por el camino.','Como te descuides, del pan solo van a quedar migas en la cesta de la bici.'],
 ['Mi hermana dice que las piñas cerradas son erizos dormidos.','¡Encontraste la piña! Ahora a ver cómo convences a mi hermana de que no pincha.'],
 ['A mí la arena se me queda siempre detrás de las orejas.','Te has duchado y ya tienes arena en los tobillos. Esto es un récord.'],
 ['Biel me ha prometido un baile. Lleva toda la tarde ensayando cómo pisarme.','Biel solo me ha pisado una vez. ¡Y justo al saludar!'],
 ['Un día voy a bajar por el tobogán con los ojos abiertos de principio a fin.','¡Menudo chapuzón! Desde aquí parecía que ibas a salir por el otro lado.'],
 ['En el espigón me sé una piedra donde cabe justo una persona sentada.','Acércate esa concha al oído. A ver si también oyes los golpes del agua en el espigón.'],
 null,
 ['En casa me dejan dormir con la pelota a los pies de la cama.','¡Ese gol cuenta! En vacaciones nadie sabe muy bien dónde está la línea.'],
 ['Cuando se haga de noche quiero guardar una foto de las sombrillas cerradas.','Una vez hice una foto de la puesta de sol. Al revelarla solo se veía mi dedo.'],
 ['Estas gafas aprietan tanto que veo el verano por dos ventanillas redondas.','¿Tú también tienes que sacudir las gafas después del tobogán?'],
 ['La lavadora de la esquina cojea un poco. Si le pongo la mano encima, deja de cantar.','Al final se han mezclado los calcetines. Voy a volver con uno de cada color.'],
 ['En los recreativos me estiro para ver por encima de los mayores.','¿Ocho estrellas? Mañana van a seguir hablando de tu partida.'],
 ['Le dije a Laia que ensayaba el baile. En realidad estaba contando baldosas.','¡Una sola vez! Laia dice que le he pisado una sola vez.'],
 ['¿Tú también saludas cuando sube la barrera aunque no conozcas a nadie?','Hay quien toca el claxon al salir. A mí me gusta más la campanilla de cuando llegas.'],
 ['Si cuento las vueltas en voz alta me canso antes. Prueba tú.','He oído el chapuzón hasta con los oídos debajo del agua.'],
 ['Cuando llegue a la otra punta me pido el de limón. ¿Tú de qué lo quieres?','He llegado hasta el borde. Me debes medio helado, he parado una vez.'],
 ['A ese velero le he puesto nombre. Se llama Calcetín.','Ponte la concha al oído. Si suena un motor, ese no es Calcetín.'],
 ['A mi abuela no le gustan las flores de plástico. Estas las riega hasta el último día.','A estas horas mi abuela ya ha regado las flores dos veces.'],
 ['Yo vuelvo por el pino torcido. El problema es que hay tres.','Cuando salgo de las duchas sigo el rastro de mis propias huellas mojadas.'],
 ['Mi hermano se ha saltado un tejado al contar. Vamos a tener que volver.','Al final nos salen más tejados que ayer. ¡Y mañana nos vamos!'],
 ['¿Tú también guardas los tapones para jugar a las chapas?','He guardado el tapón de tu refresco. Hoy hacemos la última carrera.']
]
export function saludo(b,a){
 if(!a?.amistad.includes(b.i)||!otraVez[b.i])return b.original
 const tiene=n=>a.sonidos.includes(n),sello=n=>b.sellos?.includes(n)
 let cambia=false
 switch(b.i){
  case 0:cambia=sello(19);break
  case 2:cambia=a.tomas?.[0]===1;break
  case 3:cambia=a.bici;break
  case 4:cambia=sello(4);break
  case 5:case 21:cambia=sello(21);break
  case 6:case 15:cambia=a.fin;break
  case 7:case 12:case 17:cambia=tiene(31);break
  case 8:case 19:cambia=tiene(32);break
  case 10:cambia=sello(12);break
  case 14:cambia=a.estrellas;break
  case 16:cambia=tiene(2);break
  case 23:cambia=sello(11);break
  default:cambia=b.tarde
 }
 return otraVez[b.i][cambia?1:0]
}
export function firmita(i,n){
 const color=['#df3327','#1a4fa3','#2c7d43','#7e4c91'][i%4]
 return '<button class="firmita" data-firma="'+i+'"><svg viewBox="0 0 74 40" aria-hidden="true" style="color:'+color+'"><g transform="rotate('+(-9+i%8*2)+' 37 20)"><text x="37" y="25" text-anchor="middle" font-size="'+(n.length>5?20:25)+'" font-family="Mano" fill="currentColor">'+n+'</text><path d="M'+(8+i%9)+' 33Q'+(28+i%17)+' '+(26+i%7)+' '+(64-i%6)+' 31" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></g></svg></button>'
}
function naipes({caja},n){
 for(let j=0;j<3;j++){
  const x=(j-1)*.073
  caja(lino,x,0,0,.068,.106,.007,.003,0,0,(1-j)*.135)
  caja((n+j)%2?rojo:azul,x,0,.005,.041,.051,.003,.001)
 }
}
function vecino(scene,i,x,z,a){
 const actor=crearExtra(i)
 scene.add(actor.root)
 actor.root.position.set(x,floorAt(x,z),z);actor.root.rotation.y=a
 const f=huesos(actor);f.mesh.castShadow=false
 return {actor,f,i}
}
export function costumbres(scene,lista){
 const tendedero=new T.Group();scene.add(tendedero)
 tendedero.position.set(cuerdaN5.x,floorAt(cuerdaN5.x,cuerdaN5.z),cuerdaN5.z)
 prop(tendedero,'cuerda',({tubo})=>{
  for(let s of [-1,1])tubo(cuero,.017,[.56*s,-.05,0],[.56*s,1.255,0])
  tubo(lino,.006,[-.56,1.166,0],[.56,1.166,0])
 })
 const tela=prop(tendedero,'toalla',toalla);tela.position.y=.945;tela.visible=false
 const mesa=[-1,1].map((s,k)=>{
  const b=vecino(scene,k?16:14,233.11+s*.889,394.57,atan2(-s,.9))
  b.p=b.actor.root.position
  b.vozMesa={habla:true,escucha:0,mano:0,pensar:0,respirar:0,redondear:.26,pausa:0}
  b.cartas=prop(b.f.m[0],'naipes'+k,h=>naipes(h,k));b.cartas.position.y=-.032
  return b
 })
 lista.naipes=mesa
 const baraja=prop(scene,'baraja',({caja})=>{
  caja(lino,0,0,0,.12,.038,.16,.005);caja(rojo,0,.022,0,.11,.008,.15)
 })
 baraja.position.set(233.11,.962,395.45)
 const servir=prepararPicnic(scene,lista[3])
 const escuchar=recepcion(scene,lista)
 let guardan=0,asistentes=[],aplauso=-1,activa=false
 return function escenas(t,dt,p,e){
  const tarde=lista.tarde||0,b=lista[2]
  const fuera=!!lista.escena&&lista.escena!==2
  tendedero.visible=!fuera&&p.distanceToSquared(tendedero.position)<41**2
  servir(p,lista.verano?.picnic?.fase||0,fuera)
  escuchar(t,dt,p,fuera)
  tela.visible=!!b.tendida
  if(tela.visible)tela.rotation.x=.076*sin(t*2.83)
  b.obj.scale.set(.42,b.recogida?.37:.79,b.recogida?1.67:.84);b.obj.position.y=b.recogida?-.098:-.192
  const cerca=!fuera&&hypot(p.x-233,p.z-395)<39
  baraja.visible=cerca
  guardan+=((tarde>.6?1:0)-guardan)*(1-exp(-dt*1.16))
  for(let k=0;k<mesa.length;k++){
   const {actor,f,cartas,vozMesa}=mesa[k]
   mesa[k].llamada=false
   actor.root.visible=cerca
   if(!cerca)continue
   const dejar=suave((guardan-.22*k)/.73),turno=sin(t*1.81+k*PI)
   // Un jugador se asoma por encima de las cartas y el otro contesta.
   const edad=(t+12-k*2.013)%12,gesto=edad<.38&&dejar<.06&&!e
   mesa[k].llamada=gesto&&edad<.09
   const abrir=gesto?sin(PI*edad/.38)**2:0
   vozMesa.abrir=abrir*(.72+.21*sin(edad*44))
   vozMesa.asentir=.11*abrir;vozMesa.reaccion=abrir
   actor.update(t+k,dt,{action:gesto?'talk':'idle',voz:gesto?vozMesa:null,lookPitch:.205-.143*turno-.18*abrir,lookYaw:.33*(1-2*k)})
   f.cuerpo.rotation.x+=.07+.376*sin(PI*dejar)
   brazo(f,0,-.719+.406*dejar,-.074,-1.37+.788*dejar)
   brazo(f,1,-.563-.392*turno,.159,-.783)
   cartas.scale.setScalar(1-suave((dejar-.58)/.19));cartas.rotation.x=1.86
   f.asienta()
  }
  const bailar=e?.type==='dance'&&(e.estreno||lista.verano?.sonidos?.length===5)
  if(bailar&&!activa){
   const ids=[...new Set([...(e.publico||[]),...(lista.verano?.amistad||[]).filter(i=>i!==1&&i!==9),0,7,3,14,4,10,8])].filter(i=>i<17||i>19).slice(0,5)
   for(let j=0;j<ids.length;j++){
    const i=ids[j],[x,z]=tabla([-2.77,-1.69,.36,1.66,2.96][j],[-4.12,-4.24,-4.58,-4.04,-4.36][j])
    let pub=asistentes[j]
    if(!pub||pub.i!==i){
     if(pub)scene.remove(pub.actor.root,pub.sombra)
     asistentes[j]=pub=vecino(scene,i,x,z,-1.025)
     detalleAmigo(pub)
     pub.sombra=contact(scene,.84)
     pub.sombra.position.copy(pub.actor.root.position);pub.sombra.position.y+=.018
    }
   }
  }
  activa=bailar
  aplauso=bailar?0:aplauso<0?-1:aplauso+dt
  for(const [j,{actor,f,i}] of asistentes.entries()){
   const ver=!fuera&&(bailar||aplauso>=0&&aplauso<2.19+.23*j)
   actor.root.visible=asistentes[j].sombra.visible=ver
   if(!ver)continue
   const reloj=bailar?e.t:aplauso,despedir=bailar?0:suave((reloj-j*.17)/1.44)
   actor.root.scale.setScalar(bailar?.3+.7*suave((reloj+.1)/.32):1-suave((reloj-1.74-.23*j)/.45))
   actor.root.rotation.y=-1.025+(i===1?.148:i===9?-.226:0)+.079*sin(j+reloj*2)+despedir*1.26
   actor.update(t+j,dt,{action:bailar?'idle':'wave',actionTime:reloj-.13*j,lookPitch:i===9?-.315:-.19})
   if(bailar){
    const palma=.17*(1+cos((reloj-.027*j)*PI*2/.614))+.66*palmada(reloj,j)
    const juntar=palmada(reloj,j)
    for(let k=0;k<2;k++)brazo(f,k,-.96-.08*palma,(1-2*k)*(.629*juntar+.1*palma-.082),-1.01)
    const pub=asistentes[j]
    if(pub.lazo){
     pub.lazo.visible=!!lista.verano?.fila?.bus
     brazo(f,1,-.193,1.66+.298*sin(reloj*6),-.423)
     f.c[1].rotation.z=.94
    }
    if(pub.cucharas){
     const golpe=choque(reloj,lista.verano?.fila?.jan===1)
     cucharillas(pub,golpe,1)
    }
    f.cuerpo.rotation.z=.065*sin(6.11*reloj+j)
    f.cuerpo.position.y=.024+.024*palma
    f.asienta()
   }
   if(lista[i])lista[i].actor.root.visible=lista[i].shadow.visible=false
  }
 }
}

// El contenido de la mano distingue las cuatro paradas de Nora.
function salidas(mano){
 return {
  playa:prop(mano,'esterilla',({tubo,curva})=>{
   tubo(verde,.085,[0,-.179,-.32],[0,-.179,.32],15)
   for(const s of [-1,1]){
    tubo(oro,.087,[0,-.179,s*.246],[0,-.179,s*.291],15)
    tubo(lino,.069,[0,-.179,s*.32],[0,-.179,s*.324],15)
    tubo(verde,.048,[0,-.179,s*.324],[0,-.179,s*.328],15)
    tubo(cuero,.088,[0,-.179,s*.122],[0,-.179,s*.146],15)
   }
   curva(cuero,.013,[[0,-.115,-.13],[0,-.021,-.088],[0,-.021,.088],[0,-.115,.13]])
  }),
  comida:prop(mano,'fiambrera',({caja,curva})=>{
   caja(rojo,0,-.193,0,.167,.172,.292,.034)
   caja(lino,0,-.118,0,.175,.057,.301,.021)
   curva(verde,.015,[[0,-.101,-.104],[0,-.025,-.068],[0,-.025,.068],[0,-.101,.104]])
   for(const s of [-1,1])caja(oro,s*.088,-.146,0,.019,.058,.068,.008)
  }),
  sombra:prop(mano,'novela',({caja,bola})=>{
   caja(azul,0,-.113,0,.049,.245,.178,.009)
   caja(lino,0,-.113,.009,.038,.232,.17)
   caja(rojo,0,-.241,.045,.009,.044,.019)
   bola(oro,-.025,-.089,-.018,.005,.046,.046)
   caja(lino,-.025,-.177,0,.006,.014,.101)
  }),
  verbena:prop(mano,'pandereta',({tubo,bola})=>{
   tubo(rojo,.139,[-.032,-.139,0],[.032,-.139,0],21)
   tubo(lino,.124,[-.033,-.139,0],[.033,-.139,0],21)
   for(let j=0;j<10;j++)bola(oro,0,-.139+.141*sin(j*PI/5),.141*cos(j*PI/5),.037,.018,.018)
  })
 }
}
// Entre la puerta y la campanilla queda libre la línea del mostrador.
function recepcion(scene,lista){
 const grupo=lista.grupo=[[244.86,216.61,1.28],[245.94,216.99,-1.89]].map(([x,z,a],k)=>{
  const b=vecino(scene,k?11:4,x,z,a)
  b.base=a;const hacia=atan2(campana.x-x,campana.z-z)-a
  b.destino=a+atan2(sin(hacia),cos(hacia));b.giro=0
  b.sombra=contact(scene,.81)
  b.sombra.position.copy(b.actor.root.position);b.sombra.position.y+=.018
  return b
 })
 const mapa=prop(grupo[0].f.m[0],'plano de recepción',({caja})=>{
  for(let i=0;i<3;i++){
   const x=.111*i-.036,z=i===1?.021:0
   caja(i===1?0xf9dfaa:lino,x,0,z,.113,.202,.006,.001,0,(i-1)*.233)
   caja(verde,x,.032,z+.006,.081,.09,.003,0,0,(i-1)*.233)
   caja(azul,x,-.062,z+.006,.111,.032,.003,0,0,(i-1)*.233)
  }
 })
 mapa.rotation.x=1.86
 return (t,dt,p,fuera)=>{
  const ver=!fuera&&hypot(p.x-245,p.z-217)<26
  for(let i=0;i<2;i++){
   const b=grupo[i],{actor,f,base,destino}=b
   actor.root.visible=b.sombra.visible=ver
   if(!ver)continue
   const tiempo=lista.campana-i*.185
   const atencion=pulso(tiempo,.045,.31,1.36,2.1)
   const giro=b.giro=pulso(tiempo,.186,.81,1.54,2.46)
   actor.root.rotation.y=base+(destino-base)*.79*giro
   const mirar=destino-actor.root.rotation.y
   actor.update(t+2*i,dt,{lookYaw:max(-.86,min(.86,mirar))*atencion,
    lookPitch:.281*(1-atencion)*(.7+.3*sin(t*2.7+i))})
   f.cuerpo.rotation.y+=.126*mirar*atencion
   if(!i)brazo(f,0,-.71+.28*giro,-.069,-1.29+.21*giro)
   else brazo(f,1,-.34-.18*sin(3*t)*(1-atencion),.23,-.83+.47*giro)
   f.asienta()
  }
 }
}
