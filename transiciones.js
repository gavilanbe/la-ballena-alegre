// Intención del mando y postura visible. Este módulo lee posiciones ya resueltas.
// Nunca escribe la posición, la velocidad, el rumbo de control ni la cámara.
const {sin,cos,atan2,PI,min,max,abs,exp,hypot}=Math
const limitar=(v,m)=>max(-m,min(v,m))
const arco=a=>atan2(sin(a),cos(a))
const suave=v=>{const x=min(1,max(v,0));return x*x*(3-2*x)}
const mezclar=(a,b,f)=>a+(b-a)*f

export function crearTransiciones(piernas){
 const izq=piernas[0],der=piernas[1]
 for(const l of piernas)l.origenPaso={}
 const salida={}
 let giro,anterior,pulso,distancia,ritmo,tiempo,modo,apoyo,ancho,signo,siguiente
 let torso,cadera,carga,freno,perfil,libre,ultimaX,ultimaZ
 function reset(){
  giro=NaN;anterior=false;pulso=distancia=ritmo=0
  tiempo=1;modo='';apoyo=signo=siguiente=1
  ancho=torso=cadera=carga=freno=perfil=libre=0
  for(const l of piernas)l.lastFoot.valido=false
 }
 reset()
 function elegirApoyo(velocidad){
  const a=izq.lastFoot,b=der.lastFoot
  if((velocidad>3.7&&max(a.z,b.z)>.1)||min(a.lift,b.lift)>.018)
   return a.z>b.z?izq:der
  if(abs(a.lift-b.lift)>.012)return a.lift<b.lift?izq:der
  if(!!izq.pin!==!!der.pin)return izq.pin?izq:der
  return a.z>b.z?izq:der
 }
 function ladoGiro(){
  const pie=elegirApoyo(ritmo)
  return pie.lastFoot.z>ritmo*.064?-pie.s:pie.s
 }
 function iniciar(tipo,velocidad,sentido){
  modo=tipo;tiempo=0;ancho=suave((velocidad-1.6)/3.8)
  signo=sentido
  // Preferir el contacto real. En el breve vuelo de la carrera, recibir
  // el peso con el pie que ya está delante, no con el que acaba de salir.
  apoyo=tipo==='salida'||velocidad<.09?siguiente:elegirApoyo(velocidad).s
  siguiente=-apoyo
  for(const l of piernas){
   Object.assign(l.origenPaso,l.lastFoot)
   l.origenPaso.plantado=false
   l.pin=null
  }
 }
 function actualizar(dt,estado,raiz,suelo){
  const pos=raiz.position,rumbo=raiz.rotation.y
  const control=suelo&&estado.avanza!=null&&!estado.activa&&!estado.portrait
  const avanza=control&&estado.avanza,vel=estado.speed||0
  const mover=avanza&&!anterior
  if(!Number.isFinite(giro)||hypot(ultimaX-pos.x,ultimaZ-pos.z)>.68)giro=rumbo
  const desvio=arco(rumbo-giro)
  const objetivo=avanza?arco(estado.destino-giro):desvio
  // Para una media vuelta exacta importa qué camino eligió ya el mando.
  const lado=Math.sign(abs(objetivo)>3.01?desvio:objetivo)||signo
  const invertir=avanza&&abs(objetivo)>1.21&&(mover||abs(estado.turn)>4.4)&&
   (modo!=='giro'||(lado!==signo&&abs(objetivo)<3.05)||tiempo>.37)
  if(!control||estado.impulso){
   modo='';tiempo=1
  }else if(izq.lastFoot.valido){
   if(invertir)iniciar('giro',ritmo,lado)
   else if(mover&&ritmo<.21)iniciar('salida',ritmo,lado)
   else if(!avanza&&anterior&&ritmo>.012){
    iniciar(pulso<.133&&distancia<.176?'toque':'freno',ritmo,lado)
   }else if(avanza&&(modo==='freno'||modo==='toque'))modo=''
  }
  if(mover)distancia=pulso=0
  if(avanza){pulso+=dt;distancia+=estado.walked||0}
  tiempo+=dt
  const vuelta=modo==='giro',corto=modo==='toque',inicio=modo==='salida'
  const duracion=vuelta?.338:inicio?.152:corto?.181:.231+.101*ancho
  const peso=modo?1-suave((tiempo/duracion-.69)/.31):0
  if(!peso)modo=''
  // El paso de giro llega antes en los ojos, después en los hombros y por
  // último en la pelvis. No se integra la orientación del fotograma anterior
  // en el movimiento físico. Una pulsación breve termina en su rumbo real.
  if(control){
   giro+=limitar(desvio*(1-exp(-dt*23)),dt*(vuelta?9.8:12.9))
   if(abs(arco(rumbo-giro))<.00015)giro=rumbo
  }else giro=rumbo
  const dirigir=control?limitar((avanza?lado*abs(objetivo):desvio)*.78,1):0
  const presion=modo?sin(PI*min(1,tiempo/duracion)):0
  const detener=modo==='freno'
  const recibir=detener?(.23+.77*ancho)*suave(tiempo/.095)*suave((duracion-tiempo)/.184):0
  torso=mezclar(torso,.271*dirigir,1-exp(-dt*19))
  cadera=mezclar(cadera,.113*dirigir,1-exp(-dt*13))
  carga=mezclar(carga,apoyo*presion*(detener?-.021:.025),1-exp(-dt*25))
  freno=mezclar(freno,recibir,1-exp(-dt*34))
  perfil=mezclar(perfil,(vuelta?.036:inicio?.015:corto?.009:0)*presion,1-exp(-dt*28))
  libre=mezclar(libre,vuelta?signo*presion:0,1-exp(-dt*23))
  anterior=avanza;ritmo=vel;ultimaX=pos.x;ultimaZ=pos.z
  salida.rumbo=giro;salida.ojos=dirigir;salida.torso=torso;salida.cadera=cadera
  salida.carga=carga;salida.freno=freno;salida.flexion=perfil;salida.giro=libre
  salida.peso=peso;salida.modo=modo;salida.apoyo=apoyo
  // Recuperar la fase que corresponde al pie que termina el giro.
  // El balanceo de los brazos también se ajusta durante el cambio de apoyo.
  salida.enlace=vuelta?1-exp(-dt*17*suave(tiempo/.11)*(1-suave((tiempo-.196)/.063))):0
  salida.fase=(apoyo>0?.5:0)+.07+(tiempo-.228)*1.31
  salida.recoger=corto||detener?suave(tiempo/(corto?.102:duracion*.62)):0
  return salida
 }

 // Coordenadas del tobillo sin el rodamiento del talón. Se guarda la huella
 // en el mundo y se transforma al nuevo marco de la pelvis antes de la IK.
 function pie(l,x,z,h,angulo,pos,c,d){
  const f=l.lastFoot,b=l.origenPaso,s=l.s,p=salida.peso
  let rotar=0,asentar=1
  f.contacto=false
  if(p&&b.valido){
   const dx=b.mx-pos.x,dz=b.mz-pos.z,apoya=s===apoyo
   const sx=c*dx-d*dz,sz=c*dz+d*dx
   let q,alto,finZ,finX=.098*s,finA=0
   if(modo==='giro'){
    // El pie libre describe un arco. Al descargar el primero, éste toma
    // el relevo y termina de orientar el talón al nuevo rumbo.
    q=suave((tiempo-(apoya?.116-.027*ancho:0))/(apoya?.123:.124))
    if(apoya)asentar=1-suave(tiempo/.046)
    alto=apoya?.062:.087
    finX=s*(.11+.046*sin(PI*q))
    finZ=apoya?.084:.076
    finA=-.085*(1-suave((q-.73)/.27))
    rotar=limitar(arco(b.a-giro),.83)*(1-q)+signo*.28*sin(q*PI)
   }else if(modo==='salida'){
    q=apoya?suave((tiempo-.079)/.08):suave(tiempo/.143)
    alto=apoya?.011:.049
    finX=x;finZ=apoya?z:max(.089,z)
    finA=angulo
   }else{
    if(apoya)asentar=1-suave(tiempo/.043)
    const toque=modo==='toque'
    q=suave((tiempo-(apoya?(toque?.045:.072+.017*ancho):0))/
      (apoya?(toque?.122:.123+.026*ancho):toque?.117:.116-.017*ancho))
    alto=apoya?(toque?.009:.029+.041*ancho):toque?.034:.041+.029*ancho
    finZ=.024*s+(apoya?-.023:.039)*(1-q)
    if(!toque&&!apoya){
     const calzar=suave(tiempo/.091)*(1-suave((tiempo-.112)/.161))
     finZ+=(.038+.142*ancho)*calzar
     finA=-.128*calzar
    }
   }
   const arcoPie=sin(PI*q)
   // Si el mando cambia otra vez o se llega a un muro, acotar el alcance.
   if(q>=1&&!b.plantado){
    b.plantado=true
    b.fijoX=pos.x+c*finX+d*finZ
    b.fijoZ=pos.z+c*finZ-d*finX
    b.angulo=giro
    f.contacto=!apoya&&(modo==='giro'||modo==='freno'&&ancho>.35)
   }
   if(modo==='giro'&&b.plantado){
    const dx=b.fijoX-pos.x,dz=b.fijoZ-pos.z
    finX=c*dx-d*dz;finZ=c*dz+d*dx
    rotar=limitar(arco(b.angulo-giro),.73)
   }
   const fx=s*max(.050,min(.229,s*mezclar(sx,finX,q)))
   const fz=limitar(mezclar(sz,finZ,q),.292)
   x=mezclar(x,fx,p);z=mezclar(z,fz,p)
   h=mezclar(h,b.lift*asentar*(1-q)+alto*arcoPie,p)
   angulo=mezclar(angulo,mezclar(b.pitch*asentar,finA,q)+.105*arcoPie,p)
   rotar*=p
  }
  f.x=x;f.z=z;f.lift=h;f.pitch=angulo;f.giro=rotar
  f.mx=pos.x+c*x+d*z;f.mz=pos.z+c*z-d*x;f.a=giro;f.valido=true
  return f
 }
 return {reset,actualizar,pie,ladoGiro}
}
