// Pequeñas escenas del verano. Las distancias siguen las curvas del mundo,
// incluso cuando el jugador está en otro barrio y no se dibujan las mallas.
import {cuerdaN5} from './lindes.js'
const {min,max,hypot,sin}=Math
const cerca=(b,x,z,r)=>hypot(b.p.x-x,b.p.z-z)<r
const libre=b=>!b.talk&&!b.alerta&&!b.focus
const franja=h=>h<.105?'playa':h<.32?'comida':h<.545?'sombra':'verbena'
const momentos={
 playa:[[220.92,387.13],[217.1,386.8],'¿Vais al parque? Espera, que Biel se ha quedado atrás.'],
 comida:[[231,394.45],[233.11,395.45],'Si nos damos prisa, aún quedarán mesas en la terraza.'],
 sombra:[[224.62,383.63],[222.17,384],'Aquí debajo de los pinos se está de maravilla.'],
 verbena:[[225.32,392.26],[221,405],'Ya prueban los altavoces. ¡Ven, que aún cabemos delante!']
}
const destinosNora={playa:[361,533.5],comida:[354,478],sombra:[368.8,481.1],verbena:[360,475.9]}
function esperar(b,x,z){
 b.parada=true;b.tx=x;b.tz=z;b.rest=0;b.watch=0
}
function falta(b,marca){return (marca-b.s+b.path.L)%b.path.L}
function llegar(b,marca){
 const d=falta(b,marca)
 return d<.087+b.speed*b.speed/4.76||d>b.path.L-.24
}
function iniciarPan(b){
 b.s=0;b.path.at(0,b.p);b.p.y=b.origenY
 b.actor.root.rotation.y=b.yaw=b.origenYaw
 b.speed=b.rest=b.talk=b.focus=b.turn=b.pending=0;b.greeting=-1
 b.pace=b.ritmo;b.breakIn=100;b.obj.visible=true
}
export function organizar(lista){
 const dani=lista[2],alex=lista[3],laia=lista[6],biel=lista[15],nora=lista[8]
 const pareja=[laia,biel]
 alex.origenY=alex.p.y;alex.origenYaw=alex.yaw
 const mesa=alex.path.marca(227.09,245.79)
 const tanda=dani.path.marca(cuerdaN5.x,cuerdaN5.parada)
 const paradas={}
 for(const [k,[destino]] of Object.entries(momentos)){
  paradas[k]=[...pareja.map(b=>b.path.marca(...destino)),nora.path.marca(...destinosNora[k])]
 }
 let recoger=0,comer=0,entrega=0,pausaPan=0,lavar=0,primera=true,anterior=''
 let pendiente='',juntos=0,demora=0,esperaNora=0,descanso=0
 function reiniciar(){
  primera=true;anterior='';pendiente=''
  recoger=comer=entrega=pausaPan=lavar=juntos=demora=esperaNora=descanso=0
  for(const b of lista){
   b.parada=b.conocido=b.encuentroParque=false;b.alerta=b.oir=b.asiente=b.saludoHace=0
   b.greeting=-1;b.focus=b.talk=0;b.cooldown=0;b.encounter=false;b.frase=''
  }
  iniciarPan(alex);dani.tender=0;dani.tendida=false
  lista.campana=-1;lista.ultimoAviso=-1
 }
 function picnic(a,dt){
  const n=a.sonidos.length
  const avanzar=fase=>{
   a.picnic={fase,sonidos:n};lista.guardar?.()
  }
  const fase=a.picnic?.fase||0
  alex.entrega=0;alex.parada=false
  // Con un recado a medias no se entretiene a nadie (vivo/ratos.js lo mira).
  alex.recado=!fase;dani.recado=!a.colada||!!a.colada.seca&&!a.colada.recogida
  if(!fase){
   // La entrega requiere llegar a la parcela. Un cambio de luz o de
   // grabación nunca mueve la bolsa si sigue en el supermercado.
   alex.breakIn=100
   if(!entrega&&llegar(alex,mesa))entrega=.001
   if(entrega){
    esperar(alex,227.12,245.05)
    if(libre(alex)&&alex.speed<.12&&cerca(alex,227.09,245.79,1.45))entrega+=dt
    alex.entrega=min(1,max(0,(entrega-.45)/1.07))
    if(entrega>=1.52){avanzar(1);pausaPan=4.5;entrega=0}
   }
  }else{
   if(pausaPan>0){esperar(alex,227.12,245.05);pausaPan-=dt}
   else if(alex.breakIn>90)alex.breakIn=6
   if(fase<3){
    comer+=dt
    if(n>a.picnic.sonidos||comer>=24)avanzar(3)
    else if(fase===1&&comer>=7)avanzar(2)
   }
  }
  alex.dejado=!!a.picnic
  alex.frase=alex.dejado?(a.picnic.fase===3?'¿Has visto la bolsa vacía en N5? Han quedado las migas y poco más.':'El pan está en la mesa de la caravana verde. ¡Coge una punta antes de que se acabe!'):''
  dani.parada=false;dani.tender=0
  if(!a.colada){
   if(!lavar&&llegar(dani,tanda))lavar=.001
   if(lavar){
    esperar(dani,cuerdaN5.x,cuerdaN5.z)
    if(libre(dani)&&dani.speed<.16)lavar+=dt
    dani.tender=min(1,max(0,(lavar-.27)/.78))
    if(lavar>1.16){a.colada={sonidos:n,recogida:false};lista.guardar?.();lavar=0}
   }
  }else if(!a.colada.recogida){
   recoger+=dt
   if(n>a.colada.sonidos||recoger>35)a.colada.seca=true
   if(a.colada.seca&&llegar(dani,tanda)){
    esperar(dani,cuerdaN5.x,cuerdaN5.z)
    if(libre(dani)&&dani.speed<.16)lavar+=dt
    dani.tender=min(1,lavar/.71)
    if(lavar>1.04){a.colada.recogida=true;lista.guardar?.();lavar=0}
   }
  }
  dani.tendida=!!a.colada&&!a.colada.recogida
  dani.recogida=!!a.colada?.recogida
  dani.frase=dani.recogida?'¡Ya está seca! La llevo doblada para que no vuelva a llenarse de arena.':dani.tendida?'La toalla de rayas es la mía. Si se suelta una pinza, avísame.':''
 }
 function destinos(dt,p){
  const ahora=lista.momento=franja(lista.tarde||0)
  const [,mira,frase]=momentos[ahora]
  if(ahora!==anterior){
   anterior=ahora;pendiente=ahora;juntos=demora=descanso=esperaNora=0
   for(const b of [...pareja,nora]){b.parada=false;b.rest=0;b.enSitio=false;b.frase=""}
  }
  const marcas=paradas[ahora]
  for(const [i,b] of pareja.entries()){
   b.encuentroParque=false;b.apartar=0;b.charla=0;b.recado=!!pendiente
   if(!pendiente)continue
   b.breakIn=40
   if(!b.enSitio&&llegar(b,marcas[i]))b.enSitio=true
   if(b.enSitio){
    const c=b.par
    esperar(b,c.p.x,c.p.z)
    if(!c.enSitio)b.frase=i?'¡Laia! Te espero junto al camino.':'Un momento, que estoy esperando a Biel.'
   }
  }
  if(pendiente&&laia.enSitio&&biel.enSitio){
   if(libre(laia)&&libre(biel))juntos+=dt
   for(const b of pareja){
    b.encuentroParque=true
    const dist=hypot(b.p.x-p.x,b.p.z-p.z)
    b.apartar=max(0,min(1,(3.4-dist)/1.65))
    b.frase=b===laia?frase:ahora==='verbena'?'Laia se sabe los pasos. Yo voy a seguirla y a disimular.':'¡Ya estoy aquí! Siempre se me olvida algo en la parcela.'
    b.charla=libre(b)?max(0,sin(juntos*2.85)*(b===laia?1:-1)):0
    if(juntos>4.1)esperar(b,...mira)
   }
   if(juntos>6.7){
    for(const b of pareja){b.parada=b.enSitio=false;b.breakIn=8;b.frase=''}
    pendiente='';demora=15
   }
  }else if(!pendiente&&(demora-=dt)<0){pendiente=ahora;juntos=0}
  if(!nora.equipo||!nora.actor.root.visible)nora.equipo=ahora
  if(descanso>0)descanso-=dt
  else if(nora.parada||llegar(nora,marcas[2])){
   esperar(nora,ahora==='playa'?360:352,ahora==='playa'?552:452)
   if(libre(nora))esperaNora+=dt
   if(esperaNora>.7)nora.equipo=ahora
   if(esperaNora>4.5){nora.parada=false;descanso=11;esperaNora=0}
  }
  nora.frase=({playa:'Me voy al agua. He traído hasta la esterilla de mi hermana.',comida:'¡A comer! Como llegue tarde solo quedará la fruta.',sombra:'Voy a leer a la sombra antes de volver a la arena.',verbena:'He guardado dos sitios para la verbena. ¿Nos vemos allí?'})[nora.equipo]
 }
 function avanzar(dt,p){
  if(!lista.enJuego||!lista.verano||lista.escena)return
  if(primera){primera=false;iniciarPan(alex)}
  picnic(lista.verano,dt);destinos(dt,p)
  if(lista.campana>=0){lista.campana+=dt;if(lista.campana>3.68)lista.campana=-1}
 }
 reiniciar()
 return {avanzar,reiniciar}
}
