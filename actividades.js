import {suave,pulso} from './contactos.js'
const {abs,cos,exp,max,min,PI,sin}=Math

// Comparar ambos lados antes de parar. La altura cuenta solo cuando hay
// sitio para el zapato, la rodilla y el pequeño desplazamiento de cadera.
export function elegirApoyo(p,a,actual,suelo,choca){
 const c=cos(a),d=sin(a),pie={x:0,z:0}
 function apoyo(s){
  pie.x=p.x+.265*s*c+.045*d;pie.z=p.z-.265*s*d+.045*c
  const h=suelo(pie.x,pie.z)-p.y
  if(h<-.08||h>.11||choca(pie,p.y,.141))return -2
  pie.x+=s*.171*c;pie.z-=s*.171*d
  return h-(choca(pie,p.y,.163)?.75:0)
 }
 const diferencia=apoyo(1)-apoyo(-1)
 return abs(diferencia)<.006?actual:Math.sign(diferencia)
}

// Entrada desde el agua y salida a la baldosa se animan con el mismo reloj
// que los peldaños. La recuperación no puede bloquear al jugador.
export function crearNatacion(){
 let dentro=false,tiempo=10,recuperacion=10,fase=0,velocidad=0
 const n={}
 function reset(){
  dentro=false;tiempo=recuperacion=10;fase=velocidad=0
 }
 function avanzar(dt,m){
  const e=m.activa,escalera=e?.type==='ladder',largo=e?.type==='largo'?e:null
  const f=escalera?e.t/e.duration:0
  if(m.swim&&!dentro)tiempo=0
  if(escalera&&e.sale&&f<.855)recuperacion=0
  else recuperacion+=dt
  tiempo+=dt;dentro=m.swim
  const salir=!dentro&&m.grounded&&(!e||escalera&&e.sale)
  n.frio=escalera&&!e.sale?pulso(f,.27,.54,.73,.996):dentro?pulso(tiempo,0,.112,.265,.577):0
  n.recuperar=salir?pulso(recuperacion,0,.205,.274,.682):0
  n.limpiar=salir&&!e&&m.banador&&m.speed<.29?pulso(max(0,recuperacion-.364),0,.278,.802,1.224):0
  n.pasada=suave((recuperacion-.647)/.496)
  if(dentro||!escalera&&(m.speed>.29||!m.grounded||e))recuperacion=10
  n.ovillo=largo?.ovillo||0
  n.flecha=largo?.flecha||0
  n.vuelta=largo?.vuelta||0
  n.impulso=largo?.impulso||0
  const libre=dentro?min(1,m.speed/1.49):0
  velocidad+=(libre-velocidad)*(1-exp(-dt*12))
  n.ritmo=velocidad*(1-n.flecha)*(1-n.ovillo)*(1-n.vuelta)
  const previa=fase
  fase=(fase+dt*(2.14+3.32*n.ritmo)*(1-n.flecha))%(PI*2)
  n.fase=fase
  n.aire=suave((-cos(fase-.65)-.12)/.88)*n.ritmo
  n.giro=min(1,max(-1,(m.turn||0)*.206))*velocidad
  const mano=sin(fase-.29)<0?-1:1
  n.brazo=dentro&&n.ritmo>.28&&mano*sin(previa-.29)<0?mano:0
  return n
 }
 return {avanzar,reset}
}

// El largo se compone de aproximación al borde, empuje, deslizamiento,
// brazadas y viraje abierto. El final coincide con la misma marca en el agua.
export function trayectoriaLargo(e){
 const t=e.t,u=t-e.preparacion,fin=e.duration-t
 e.ovillo=pulso(t,0,.74*e.preparacion,e.preparacion,e.preparacion+.207)
 e.impulso=pulso(u,0,.118,.181,.389)
 e.flecha=pulso(u,.026,.188,.579,1.051)
 e.vuelta=suave((.935-fin)/.819)
 if(u<=0)return -e.retroceso*suave(t/e.preparacion)
 const total=e.duration-e.preparacion-.486
 // Integrales continuas de velocidad. Al despegar se adquiere velocidad
 // antes de la primera brazada. Los últimos 48 cm se hacen a mano abierta.
 const v=min(total,max(0,u)),freno=max(0,v-total+.368)
 const metros=v-.152*(1-exp(-v/.152))+.32*(1-exp(-v*2.35))**2-freno*freno/.736
 const recorrido=total-.152+.32-.184
 return -e.retroceso+(e.d+e.retroceso)*min(1,metros/recorrido)
}
