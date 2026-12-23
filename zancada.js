// Distancias en metros. Un ciclo va desde el contacto de un talón hasta
// que vuelve a tocar ese mismo pie. El mando sigue moviendo al personaje.
const {min,max,exp,cos,sin,PI}=Math
function rampa(x){
 const t=max(0,min(1,x))
 return t*t*(3-2*t)
}
export function crearZancada(){
 let blando=0,arena=0,rampaLocal=0,anterior=0
 const estado={}
 function reset(){blando=arena=rampaLocal=anterior=0}
 // talle y alza: la zancada de cada carácter, más corta o más larga y con el pie más o menos alto.
 function avanzar(dt,speed,firme,pendiente,descalza,run,talle=1,alza=1){
  // La inercia se conserva al cruzar el borde entre el asfalto y una calle de tierra.
  const k=1-exp(-dt*12)
  const suelto=firme==='arena'?1:firme==='tierra'?.42:firme==='mojado'?.22:0
  blando+=(suelto-blando)*k
  arena+=((firme==='arena'?1:0)-arena)*k
  rampaLocal+=(min(1,max(-1,pendiente/.046))-rampaLocal)*k
  const sube=max(0,rampaLocal),baja=max(0,-rampaLocal)
  const v=min(6.4,max(0,speed))
  const paso=rampa((v-.12)/1.92)
  // Una ley continua también para la palanca. No saltar de cadencia a mitad de una pisada.
  const largo=(.384+.325*v+.24*(1-exp(-v*3))+.235*run)*
    (1-.069*blando-.036*sube-.091*baja-(descalza?.039:0))*(1+(talle-1)*(1-run))
  const apoyo=min(largo*(.63-.108*paso+.018*blando),.683-.019*blando-.031*baja-.012*sube-.112*run-(descalza?.068+.008*run:0))
  const talon=(.144+.097*paso-.068*run-.05*blando-.036*sube+.033*baja)*(descalza?.74:1)
  const punta=(.369+.218*paso+.092*run-.061*blando+.096*sube-.091*baja)*(descalza?.89:1)
  estado.largo=largo
  estado.apoyo=apoyo
  estado.duracion=apoyo/largo
  estado.entrada=apoyo*(.441+.013*baja-.009*sube-.01*run)
  estado.talon=talon
  estado.punta=punta
  estado.altura=(.056+.029*paso+.128*run+.013*arena+.02*sube)*(descalza?.92:1)*(1+(alza-1)*(1-.6*run))
  estado.paso=paso
  estado.sube=sube
  estado.baja=baja
  estado.blando=blando
  // Al acelerar, la velocidad de cada paso parte de la velocidad media del intervalo.
  estado.distanciaMedia=anterior>0?(anterior+largo)*.5:largo
  anterior=largo
  return estado
 }
 return {avanzar,reset}
}

// Apoyo, carga, impulso y recobro. El centro de la suela queda anclado antes
// de transformar la altura y el avance del tobillo al rodar sobre sus extremos.
export function trayectoria(p,u,run,pie){
 const q=min(1,u/p.duracion)
 const v=max(0,(u-p.duracion)/(1-p.duracion))
 const salida=.605-.084*p.sube*(1-run)+.047*p.baja-.05*run
 const carga=.214+.058*p.baja-.062*run
 let giro=p.punta*rampa((q-salida)/(1-salida))-p.talon*(1-rampa(q/carga))
 let z=p.entrada-p.apoyo*q,h=0
 if(v>0){
  // El talón recoge primero. La rodilla adelanta al pie antes de extenderse.
  const arco=sin(PI*v),recoge=arco*(1+.296*cos(PI*v))
  const antepie=rampa((v-.1)/.75)
  // Corriendo, el talón sube hacia el culo, la pierna se queda atrás y luego lanza la rodilla.
  const lanza=.026+.052*run
  giro=p.punta*(1-antepie)-p.talon*antepie+(.169+.86*run)*arco*(1-v)
  z+=p.apoyo*rampa(v)-lanza*sin(2*PI*v)
  // Igualar la velocidad horizontal con la de la huella al rozar el suelo.
  // Al principio del recobro se conserva un instante el impulso de la punta.
  const borde=p.largo-p.apoyo-2*PI*lanza
  const inicio=max(0,1-v/.115),fin=max(0,1-(1-v)/.091)
  z+=borde*((1-v)*fin**3-v*inicio**3)
  h=p.altura*recoge*(1-.12*run*arco**4)
 }
 pie.giro=giro;pie.z=z;pie.h=h
}
