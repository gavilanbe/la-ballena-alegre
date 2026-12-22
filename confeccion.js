const {sin,cos,PI,max,min}=Math
const firmar=v=>max(-1,min(1,v))
// El peso del equipaje: el bolsillo de la botella es más rígido que las presillas
// de la toalla, y los tirantes quedan anclados detrás y solo ceden sobre el pecho.
export function crearCarga(pack,bidon,toalla,arnes){
 let fase=0,oculta=false
 function muelle(f,roce){
  let x=0,v=0
  return {
   reset(){x=v=0},
   mover(dt,objetivo,impulso=0){
    const n=max(1,Math.ceil(dt*120)),h=dt/n
    v+=impulso
    for(let i=0;i<n;i++){
     v+=h*(f*f*(objetivo-x)-roce*f*v)
     x+=h*v
    }
    return x
   }
  }
 }
 const agua=muelle(22,1.14),rollo=muelle(14.5,1.03),tiro=muelle(30,1.10)
 const vaiven=muelle(13,1.34),balance=muelle(19,1.23)
 function reset(){
  fase=0
  for(const z of [agua,rollo,tiro,vaiven,balance])z.reset()
  arnes.position.set(0,0,0)
 }
 function update(dt,state){
  if(!pack.visible){
   if(!oculta)reset()
   oculta=true
   return
  }
  oculta=false
  const avance=min(1,(state.speed||0)/5),arranque=firmar((state.accel||0)*.083)
  const vuelta=firmar((state.turn||0)*.345),golpe=min(1,state.land||0)
  fase=(fase+min(.42,state.walked||0)*5.14)%(2*PI)
  const t=state.bike?state.fasePedal||0:fase
  const ritmo=avance*(state.bike?.31:1),salto=firmar((state.vy||0)*.144)
  const alza=agua.mover(dt,.006*ritmo*sin(2*t-.43)+.004*salto,-.514*golpe)
  const cae=rollo.mover(dt,.009*ritmo*sin(2*t+.27)+.007*salto,-.452*golpe)
  // Los tirantes son los primeros en notar el golpe: ceden y vuelven antes que el bidón.
  arnes.position.y=max(-.012,min(.008,tiro.mover(dt,.0035*ritmo*sin(2*t-1.1)+.003*salto,-.560*golpe)))
  arnes.position.z=.62*Math.abs(arnes.position.y)
  const frente=vaiven.mover(dt,-arranque-.22*ritmo*cos(t))
  const lado=balance.mover(dt,vuelta+.24*ritmo*sin(t))
  bidon.position.y=-.146+max(-.013,min(.012,alza))
  bidon.rotation.set(.128*frente+3.1*alza,0,.088*lado-.018)
  toalla.position.y=-.277+max(-.018,min(.014,cae))
  toalla.position.z=-.092+.01*frente
  toalla.rotation.set(4.4*cae-.055*frente,.045*lado,.067*lado-.72*cae)
 }
 return {reset,update}
}
