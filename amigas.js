import {suave,pulso} from './contactos.js'
const {cos,sin,atan2,exp,hypot,min,max,abs}=Math
const limitar=(x,a,b)=>min(b,max(a,x))
const angulo=(a,b,f)=>a+atan2(sin(b-a),cos(b-a))*f

// Dos y medio. Primero nos tocamos el peto y luego abrimos la mano.
// En la orilla el segundo pulso queda a media altura, a modo de despedida.
export function senalMar(g,t,baja=false){
 g.pecho=pulso(t,0,.24,.373,.642)
 g.palma=pulso(t,.38,.698,.983,1.411)
 g.abierta=pulso(t,.31,.632,1.099,1.452)
 g.baja=baja
 g.acento=g.palma*sin((t-.665)*10.13)
 g.sonrisa=pulso(t,.095,.493,1.296,1.836)
 g.ceja=pulso(t,.299,.491,.555,.79)
 return g
}
export function crearAmistad(){
 let inicio=-20,ahora=0,primera=false,baja=false,vivo=false,anterior='',ultimo=-99
 const anahi={},mar={}
 function senal(ella=false,suave=false){
  inicio=ahora;primera=ella;baja=suave
 }
 function cortar(){inicio=-20;vivo=false}
 function paso(dt,lugar,distancia,activa,compas,aprendido){
  ahora+=dt
  const cerca=!!lugar&&distancia<(vivo?5.8:4.7)
  const entrada=cerca&&(!vivo||lugar!==anterior)
  if(entrada){
   mar.vuelta=aprendido||ahora-ultimo<10
   mar.llegada=ahora
  }
  vivo=cerca;anterior=lugar
  if(vivo)ultimo=ahora
  mar.tiempo=vivo?ahora-mar.llegada:20
  // El mismo reloj de las notas del ensayo y la entrada del escenario.
  let t=ahora-inicio
  if(compas!=null){t=compas;primera=false;baja=false}
  const demora=baja?.467:primera?.321:.205
  senalMar(anahi,t-(primera?demora:0),baja)
  senalMar(mar,t-(primera?0:demora),baja)
  mar.llamada=vivo&&!mar.vuelta?pulso(mar.tiempo,0,.374,1.07,1.633):0
  if(mar.vuelta)mar.ceja+=pulso(mar.tiempo,0,.115,.213,.453)
  mar.pensar=mar.vuelta?pulso(mar.tiempo,.057,.27,.325,.69):0
  anahi.cinta=mar.cinta=anahi.ver=mar.ver=anahi.boton=0
  const v=activa?.turno
  if(v?.toma&&v.t<2.36){
   const u=v.t,d=v.marPrimero?.145:0
   if(u<1.65){senalMar(anahi,-1);senalMar(mar,-1)}
   anahi.cinta=pulso(u,0,.315,1.341,1.697)
   anahi.boton=pulso(u,.311,.366,.438,.552)
   anahi.ver=pulso(u,.043+d,.341+d,.87+d,1.176+d)
   mar.ver=pulso(u,.188-d,.483-d,1.014-d,1.322-d)
   mar.cinta=anahi.cinta
   mar.ceja+=pulso(u,1.21-d,1.39-d,1.51-d,1.77-d)
   anahi.ceja+=pulso(u,1.08+d,1.26+d,1.38+d,1.64+d)
   anahi.sonrisa=max(anahi.sonrisa,pulso(u,.99+d,1.41+d,1.933,2.351))
   mar.sonrisa=max(mar.sonrisa,pulso(u,1.14-d,1.52-d,1.812,2.236))
  }
  anahi.turno=mar.turno=baja?pulso(t,-.14,.321,1.591,2.34):0
 }
 return {paso,senal,cortar,mar,anahi}
}

// Dos recorridos medidos desde el hueco del murete. Mar sale detrás de
// Anahí y abre su trayectoria cuando caben ambas en el paseo de baldosas.
const puntos=[
 [219.07,393.12,219.07,393.12],
 [220.38,393.13,220.38,393.13],
 [221.65,393.21,221.34,393.41],
 [222.95,393.73,221.86,394.02],
 [223.64,395.06,222.36,395.33],
 [224.27,397.72,222.96,398.01],
 [225.12,400.16,223.88,400.65],
 [226.11,402.93,224.85,403.28]
]
let total=0
for(const [i,p] of puntos.entries()){
 if(i)total+=hypot(p[0]-puntos[i-1][0],p[1]-puntos[i-1][1])
 p[4]=total
}
function proyectar(p){
 let minimo=Infinity,s=0
 for(let i=1;i<puntos.length;i++){
  const a=puntos[i-1],b=puntos[i],dx=b[0]-a[0],dz=b[1]-a[1],l=b[4]-a[4]
  const u=limitar(((p.x-a[0])*dx+(p.z-a[1])*dz)/(l*l),0,1)
  const d=hypot(a[0]+u*dx-p.x,a[1]+u*dz-p.z)
  if(d<minimo){minimo=d;s=a[4]+l*u}
 }
 return s
}
function punto(s,k,q){
 let i=1
 while(i<puntos.length-1&&puntos[i][4]<s)i++
 const a=puntos[i-1],b=puntos[i],u=limitar((s-a[4])/(b[4]-a[4]),0,1)
 q.x=a[k]+(b[k]-a[k])*u;q.z=a[k+1]+(b[k+1]-a[k+1])*u
 return q
}

export function paseoConMar(){
 let s=0,v=0,tiempo=0,espera=0,termina=0,bloqueo=0
 const q={},pos={},destino={},prueba={}
 const estado={activo:false,auto:false,llegada:false,pos,destino}
 function iniciar(m){
  pos.x=m.position.x;pos.z=m.position.z;pos.y=m.position.y;pos.giro=m.rotation.y
  s=proyectar(pos);v=tiempo=espera=termina=bloqueo=0
  estado.auto=estado.activo=true;estado.final=estado.llegada=false;estado.avance=s;estado.s=s
 }
 function fin(){estado.activo=estado.auto=estado.llegada=false}
 function seguir(){if(estado.activo&&!estado.llegada){estado.auto=!estado.auto;bloqueo=0}}
 function guiar(p,dt,manual){
  if(!estado.activo||estado.llegada)return
  if(manual)estado.auto=false
  if(!estado.auto)return
  const avance=proyectar(p)
  punto(avance+.63,0,destino)
  const d=hypot(destino.x-p.x,destino.z-p.z)
  if(d<.17&&avance>total-.35){estado.auto=false;return}
  if(d<.001)return
  destino.rumbo=atan2(destino.x-p.x,destino.z-p.z)
  destino.paso=min(.79,d*1.93,s<3?.69:.79)*suave((tiempo-.22)/.59)
  return destino
 }
 function avanzar(p,dt,suelo,choca,vel){
  if(!estado.activo)return
  tiempo+=dt
  const avance=proyectar(p),d=hypot(pos.x-p.x,pos.z-p.z)
  punto(avance,0,q)
  const fuera=hypot(p.x-q.x,p.z-q.z)
  if(fuera>7||d>10||p.y>.63||estado.llegada&&d>4.5){fin();return}
  if(estado.llegada)termina+=dt
  const objetivo=max(0,avance-1.42+1.49*suave((avance-3.11)/2.86))
  espera=vel<.14?espera+dt:0
  const parar=fuera>1.52||espera>.76&&avance<total-.54||estado.llegada
  const meta=parar?0:limitar((objetivo-s)*5.4+(avance>3.32?.72:0)*vel,0,3.54)
  v+=(meta-v)*(1-exp(-dt*(meta>v?6.2:10.46)))
  const nuevo=min(total,s+max(0,min(objetivo-s,v*dt)))
  punto(nuevo,2,q)
  const h=suelo(q.x,q.z)
  prueba.x=q.x;prueba.z=q.z
  const margen=hypot(q.x-p.x,q.z-p.z)
  if(nuevo>s+.00001&&(margen>.897||margen>d)&&!choca(prueba,h,.31)){
   s=nuevo;pos.x=q.x;pos.z=q.z;pos.y=h
  }else if(nuevo>s+.00001)v=0
  const resta=total-avance
  if(estado.auto&&tiempo>1&&vel<.13)bloqueo+=dt
  else bloqueo=0
  if(bloqueo>.41)estado.auto=false
  if(resta<.34&&s>total-.38&&fuera<1&&termina===0){estado.llegada=true;estado.auto=false;termina=dt}
  punto(s+.48,2,q)
  const mirar=atan2(p.x-pos.x,p.z-pos.z)
  const rumbo=espera>.42||parar||s>=total-.17?mirar:atan2(q.x-pos.x,q.z-pos.z)
  pos.giro=angulo(pos.giro,rumbo,1-exp(-dt*7))
  pos.mirar=limitar(angulo(pos.giro,mirar,1)-pos.giro,-.76,.76)*
    max(pulso(tiempo,2.572,3.02,3.61,4.173),pulso(tiempo,5.627,6,6.65,7.127),suave(espera/.51),+estado.llegada)
  estado.avance=avance;estado.s=s;estado.espera=espera
  estado.final=termina>0
  estado.distancia=d
  return pos
 }
 return Object.assign(estado,{iniciar,fin,seguir,guiar,avanzar})
}
