// Cómo se juega en cada aparato. Nada va por tiempo: el columpio y los muelles son
// péndulos con energía, el tobogán tira según su pendiente y arriba se espera sin prisa.
// Cada motor recibe los mandos, avanza y devuelve la postura y lo que enseñan los botones.
const {sin,cos,abs,min,max,hypot,sqrt,exp,acos,atan2,ceil,sign,PI}=Math
const sat=u=>max(0,min(1,u)),mix=(a,b,f)=>a+(b-a)*f
export const suave=u=>(u=sat(u))*u*(3-2*u)
const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-dt*k))
const giro=(a,b,f)=>a+atan2(sin(b-a),cos(b-a))*f
const ENTRADA=.53,DESPEDIDA=2.4
function progresion(u){
 const r=.108
 u=sat(u)
 return (u<r?.5*u*u/r:u>1-r?1-r-.5*(1-u)**2/r:u-r*.5)/(1-r)
}
// Rodea primero la esquina del asiento o de la escalera y luego entra de frente.
function acercarse(p,frente){
 const nx=sin(frente),nz=cos(frente)
 return (t,desde)=>{
  const a=desde||p,k=t/ENTRADA,u=suave(k)
  const q={x:mix(a.x,p.x,u),y:mix(a.y??p.y,p.y,u),z:mix(a.z,p.z,u),yaw:p.yaw,pose:'idle'}
  const fondo=(a.x-p.x)*nx+(a.z-p.z)*nz,lado=(a.x-p.x)*nz-(a.z-p.z)*nx
  if(fondo<-.035&&abs(lado)>.11){
   const tramo=-fondo/(abs(lado)-fondo)
   const x=lado*(1-progresion((k-tramo)/(1-tramo))),z=fondo*(1-progresion(k/tramo))
   q.x=p.x+x*nz+z*nx;q.z=p.z-x*nx+z*nz
  }
  if(a.yaw!=null)q.yaw=giro(a.yaw,p.yaw,u)
  return q
 }
}
function maquina(p,frente,fases,inicio){
 const llegar=acercarse(p,frente)
 return desde=>{
  const s={fase:'llegar',t:0,desde,ir(f){this.fase=f;this.t=0}}
  return {s,avanzar(dt,m){
   s.t+=dt
   if(s.fase==='llegar'){
    if(m.salir)return {...llegar(s.t,desde),cancela:true}
    if(s.t<ENTRADA)return llegar(s.t,desde)
    s.ir(inicio)
   }
   return fases[s.fase](s,dt,m)
  }}
 }
}
// El rato de después: de pie donde ha caído, con la puerta abierta a repetir.
function despedida(s,m,q){
 q.pose='idle';q.reposo=true
 if(s.t>.28)q.mando='Otra vez'
 if(m.toca&&s.t>.28)q.repetir=q.fin=true
 if(s.t>DESPEDIDA||s.t>.3&&(m.anda||m.salir))q.fin=true
 return q
}

// ——— Péndulo ———
// Mantener a favor suma, mantener a la contra frena. Un toque vale por un empujón corto.
export function pendulo(s,dt,m,{w2,roce,fuerza,tope,minimo}){
 const n=max(1,ceil(dt*180)),h=dt/n
 if(m.toca)s.pulso=.4
 for(let i=0;i<n;i++){
  s.pulso=max(0,(s.pulso||0)-h)
  const A=s.amplitud,manda=m.mantiene||s.pulso>0
  let f=0
  if(s.frena)f=-2.1*s.w
  else if(manda&&s.w>0)f=fuerza*(1-.45*A/tope)
  else if(m.mantiene&&s.w<0)f=.18*fuerza
  else if(A<minimo)f=.10*fuerza*sign(s.w||1)
  if(A>tope)f-=(A-tope)*22*s.w
  s.w+=h*(-w2*sin(s.a)-roce*s.w+f)
  s.a+=h*s.w
  s.amplitud=acos(max(-1,min(1,cos(s.a)-s.w*s.w/(2*w2))))
 }
 const manda=m.mantiene||s.pulso>0
 s.empuje=hacia(s.empuje||0,manda&&s.w>0?1:0,manda?13:7,dt)
 const antes=s.sentido||0;s.sentido=sign(s.w)
 return antes&&s.sentido!==antes?-s.sentido:0 // 1 al llegar delante, -1 detrás
}

export function columpio({suelo,high,len,move,mesh,osc,id}){
 const L=len-.045,montar=.46,base=move(suelo,0,0,.625),centro=move(suelo,0,1.278,0)
 const sentada=(s,a,sit)=>{
  osc.activo=true;mesh.rotation.x=-a
  const q=move(suelo,0,(high-L*cos(a))*sit,L*sin(a)+mix(.625*(1-sit),.123,sit))
  const w=a/.665
  Object.assign(q,{centro,foco:.522,inclina:-a,seatMix:sit,pose:sit>0?'sit':'idle',swing:w,vaiven:max(-1.12,min(1.12,w)),empuje:s.empuje||0,
   bombeo:s.bombeo||0,amplitud:s.amplitud||0})
  return q
 }
 const M={
  montar(s,dt){
   const u=s.t/montar
   if(u>=1){s.a=-.31;s.w=0;s.amplitud=.31;s.ir('vuela')}
   return sentada(s,-.31*suave((u-.35)/.65),suave(min(1,u*1.25)))
  },
  vuela(s,dt,m){
   if(m.salir)s.frena=true
   const punta=pendulo(s,dt,m,{w2:5.35,roce:.055,fuerza:1.05,tope:1.23,minimo:.2})
   s.bombeo=hacia(s.bombeo||0,max(-1,min(1,1.5*s.empuje-.55+.3*sign(s.w)*s.amplitud)),9,dt)
   if(punta){
    if(s.amplitud>1.02)m.sonar('cadena',{ambiente:.6})
    if(punta>0&&s.amplitud>1.1&&!s.alto){s.alto=true;m.sonar('risa');m.avisar('¡Hasta arriba!')}
   }
   if(s.t>1.4)m.hecho()
   if(m.otra&&!s.frena){s.salta=true;s.pide=s.a>.12&&s.w>0}
   if(s.salta&&s.w>.3&&(s.pide&&s.a>.12||s.a>.44||s.a>.12&&s.a>s.amplitud*.72)){
    const v=L*s.w
    s.x=L*sin(s.a)+.05;s.y=high-L*cos(s.a);s.vx=v*cos(s.a)*1.02+.2;s.vy=v*sin(s.a)+1.05
    s.a0=s.a;m.sonar('jump');m.sonar('sail',{ambiente:.55});s.ir('aire')
    return M.aire(s,0,m)
   }
   if(s.frena&&s.amplitud<.15&&abs(s.a)<.05||s.frena&&s.t>30){s.a1=s.a;s.ir('bajar')}
   if(s.frena&&!s.pies){s.pies=true;m.sonar('skid',{ambiente:.7});m.polvo(move(suelo,0,0,.2))}
   const q=sentada(s,s.a,1)
   if(!s.frena){q.mando='Impulsar';q.otra=s.salta?'':'Saltar';q.nivel=sat(s.amplitud/1.23);q.ahora=s.w>.12;q.pista=s.salta?'¡A la de tres!':''}
   return q
  },
  aire(s,dt,m){
   osc.libre={a:-s.a0,w:-1.2}
   const n=max(1,ceil(dt*120)),h=dt/n
   for(let i=0;i<n;i++){
    s.vy-=8.35*h;s.y+=s.vy*h
    const x=s.x+s.vx*h,c=move(suelo,0,0,x)
    // El primer metro es su propio asiento, que ya no cuenta.
    if(x>1&&m.choca(c,max(0,s.y-.3)))s.vx=0;else s.x=x
   }
   const u=suave(s.t/.22),y=s.y-.37*u,q=move(suelo,0,0,s.x),piso=m.suelo(q.x,q.z)-suelo.y
   s.alzar=suave(s.t/.17)
   if(y<=piso&&s.vy<0){
    s.d=s.x;s.v=s.vx;s.vy0=s.vy;m.marcar(id,s.d);m.polvo(move(suelo,0,0,s.x));s.ir('posada')
    return Object.assign(M.posada(s,0,m),{golpe:sat(.55-.06*s.vy0)})
   }
   q.y=suelo.y+max(piso,y)
   return Object.assign(q,{pose:'idle',aire:true,vy:s.vy,avance:s.vx,seatMix:1-u,inclina:-s.a0*(1-u),foco:.7,centro,centroPeso:1-suave(s.t/.45),alzar:s.alzar*(1-suave((-s.vy-2.4)/1.7)),salto:true})
  },
  posada(s,dt,m){
   const n=move(suelo,0,0,s.d+.11*s.v*(1-exp(-s.t*9)))
   n.y=m.suelo(n.x,n.z);n.foco=.7;n.salto=true
   return despedida(s,m,n)
  },
  bajar(s){
   const u=suave(s.t/montar)
   if(u>=1)return {...base,pose:'idle',fin:true}
   return sentada(s,s.a1*(1-u),1-u)
  }
 }
 return maquina(base,suelo.yaw,M,'montar')
}

export function muelle({a,mesh,osc,altura,w=5.9,alto=.6}){
 const montar=.521,base=a(.005,0,.647)
 const puesta=(s,ang,sit)=>{
  osc.activo=true;mesh.rotation.z=-ang
  const dx=-.072,dy=.515-altura,g=-ang
  const q=a(mix(.005,.123+dx*cos(g)-dy*sin(g),sit),(altura+dx*sin(g)+dy*cos(g))*sit,.647*(1-sit))
  return Object.assign(q,{pose:sit>0?'rock':'idle',seatMix:sit,swing:ang/.27,vaiven:max(-1.15,min(1.15,ang/.27)),angulo:ang,foco:.423,empuje:s.empuje||0})
 }
 return maquina(base,base.yaw-PI/2,{
  montar(s){
   const u=s.t/montar
   if(u>=1){s.a=-.12;s.w=0;s.amplitud=.12;s.ir('bota')}
   return puesta(s,-.12*suave((u-.5)*2),suave(u))
  },
  bota(s,dt,m){
   if(m.salir)s.frena=true
   const punta=pendulo(s,dt,m,{w2:w*w,roce:.34,fuerza:5.4,tope:alto,minimo:.1})
   if(s.t>1.2)m.hecho()
   if(punta>0&&s.amplitud>alto*.9&&!s.alto){s.alto=true;m.sonar('risa');m.avisar('¡Al galope!')}
   if(s.frena&&(s.amplitud<.05||s.t>30)){s.a1=s.a;s.ir('bajar')}
   const q=puesta(s,s.a,1)
   if(!s.frena){q.mando='Impulsar';q.nivel=sat(s.amplitud/alto);q.ahora=s.w>.2}
   return q
  },
  bajar(s){
   const u=suave(s.t/montar)
   return u>=1?{...base,pose:'idle',fin:true}:puesta(s,s.a1*(1-u),1-u)
  }
 },'montar')
}

// Subir por una escalera al ritmo de quien juega, y poder arrepentirse.
function trepar(s,dt,m,n){
 if(m.toca){s.brio=1;m.sonar('tap',{ambiente:.5})}
 s.brio=max(0,(s.brio||0)-dt*2.1)
 if(m.salir)s.vuelve=true
 const v=s.vuelve?-1.5:min(1,.3+s.t*3)*(1+.8*s.brio+(m.mantiene?.35:0))
 s.u=sat((s.u||0)+dt*v/(.34*n))
}
const peldano=(q,n,paso)=>Object.assign(q,{pose:'climb',climbStep:paso,climbPhase:((n-.5)*.5+10)%1})

export function tobogan({id,along,path,h,d,top,ladder,fondo,n:pasos,casa,rampa}){
 const paso=h/pasos,end=top+d,PY=.55,B=[along(0,0,-1.23),along(0,0,end+.74)]
 B[1].yaw+=PI
 // Longitud de la canal, para que la velocidad sea la de la pendiente.
 const N=72,tabla=[0]
 for(let i=1;i<=N;i++){const [z,y]=path(i/N),[z0,y0]=path((i-1)/N);tabla.push(tabla[i-1]+hypot(z-z0,y-y0))}
 const largo=tabla[N]
 const sitio=s=>{
  let i=1;s=max(0,min(largo,s));while(i<N&&tabla[i]<s)i++
  const u=(i-1+(s-tabla[i-1])/(tabla[i]-tabla[i-1]))/N,[z,y]=path(u),[z1,y1]=path(max(0,u-.03)),[z2,y2]=path(min(1,u+.05))
  return {u,z,y,cae:atan2(y1-y2,z2-z1)}
 }
 function tira(s,dt,roce,arriba){
  const m=max(1,ceil(dt*120)),k=dt/m
  for(let i=0;i<m;i++){
   const {cae}=sitio(s.l)
   s.v=max(arriba?-9:.5,s.v+k*(8.9*(sin(cae)-roce*cos(cae))-.05*s.v*abs(s.v)))
   s.l+=k*s.v
  }
 }
 const cumbre=()=>along(0,h,top-.182)
 const mandos=q=>{q.mando='Lanzarse';q.otra=casa?'Asomarse':'De cabeza';return q}
 const M={
  trepar(s,dt,m){
   trepar(s,dt,m,pasos)
   if(s.vuelve&&s.u<=0)return {...along(0,0,-1.23),pose:'idle',fin:true}
   if(s.u>=1&&!s.vuelve)s.ir('cruzar')
   const z=mix(fondo,ladder,s.u)-.24-(fondo-.24+1.23)*(1-suave(s.u*pasos*.34/.37))
   const q=peldano(along(0,h*s.u,z),s.u*pasos,paso)
   q.mando='Trepar';q.nivel=s.u
   return q
  },
  cruzar(s){
   const u=s.t/(casa?.86:.62)
   if(u>=1)s.ir('arriba')
   const f=progresion(u),q=along(0,h,mix(ladder-.24,top-.182,f))
   q.pose='idle';if(casa)q.agacharse=suave(f/.289)*suave((1-f)/.242)
   return mandos(q)
  },
  arriba(s,dt,m){
   if(!s.cima){s.cima=true;m.sonar('cima')}
   if(m.toca)s.ir('sentar')
   else if(m.otra)s.ir(casa?'ventana':'zambullir')
   else if(m.salir){s.vuelve=true;s.u=1;s.ir('volver')}
   return mandos(Object.assign(cumbre(),{pose:'idle',mira:true}))
  },
  volver(s){
   const u=s.t/.62,f=progresion(u)
   if(u>=1){s.ir('trepar');s.u=1}
   return Object.assign(along(0,h,mix(top-.182,ladder-.24,f)),{pose:'idle'})
  },
  ventana(s,dt,m){
   // Desde la casita se saluda a la terraza. Dura lo que ella quiera.
   const u=suave(s.t/.55)*(s.cierra?1-suave((s.t-s.cierra)/.5):1)
   if(!s.hola&&u>.95){s.hola=true;m.sonar('wave');m.avisar('¡Hola desde Levante!');m.hecho()}
   if(!s.cierra&&s.t>.8&&(m.toca||m.otra||m.salir||s.t>6))s.cierra=s.t
   if(s.cierra&&s.t-s.cierra>.5){s.hola=s.cierra=0;s.ir('arriba')}
   const z=mix(top-.182,mix(ladder-.24,top-.182,.679),u)
   const q=along(.239*u,h,z,PI*.5*u)
   return Object.assign(q,{pose:u>.94?'wave':'idle',ventana:u,agacharse:u,foco:.74+.32*u,mando:s.cierra||s.t<.8?'':'Seguir'})
  },
  sentar(s){
   const f=suave(s.t/.32),q=along(0,h+.024*f,top-.182+.305*f)
   if(s.t>=.32){s.l=0;s.v=.75;s.ir('baja')}
   Object.assign(q,{pose:'sit',seatMix:f,palma:id==='azul'?suave((f-.142)/.751):0})
   return q
  },
  baja(s,dt,m){
   if(!s.ruido){s.ruido=true;m.sonar('slide')}
   m.hecho()
   tira(s,dt,.27)
   s.alza=hacia(s.alza||0,m.mantiene||(s.levanta=s.levanta||m.toca)?1:0,13,dt)
   if(m.toca&&!s.yuju){s.yuju=true;m.sonar('risa')}
   const p=sitio(s.l),q=along(0,p.y+.024,p.z+.123)
   Object.assign(q,{pose:'slide',seatMix:1,foco:.48,inclina:p.cae,velocidad:sat(s.v/4.4),alzar:s.alza,mando:s.levanta?'':'Manos arriba'})
   if(id==='azul'){
    q.palma=(1-suave((p.u-.048)/.136))*(1-s.alza)
    q.empujar=suave(s.t/.13)*(1-suave((s.t-.13)/.2))
   }
   if(s.l>=largo){s.vf=s.v;s.ir('sale')}
   return q
  },
  sale(s,dt,m){
   const f=suave(s.t/.5)
   s.lejos??=min(1.5,.3+.2*s.vf)
   const r=along(0,.343*(1-f)-.045*sin(f*PI)*h/d,end+.123+(1-(1-f)**1.6)*s.lejos)
   if(f>.6&&!s.polvo){s.polvo=true;m.polvo(r)}
   if(f>=1){s.fin=r;s.ir('posada')}
   return Object.assign(r,{pose:f<.997?'sit':'idle',seatMix:1-f,aterriza:f>.7,foco:.48+.26*f,alzar:(s.alza||0)*(1-f)})
  },
  posada(s,dt,m){
   const q={...s.fin,foco:.74};q.y=m.suelo(q.x,q.z)
   return despedida(s,m,q)
  },
  // De cabeza: el cuerpo gira por la cadera hasta quedar tumbado sobre la canal.
  zambullir(s,dt,m){
   const u=s.t/.46,f=suave(u),p=sitio(.12)
   if(!s.brinca){s.brinca=true;m.sonar('jump')}
   if(u>=1){s.l=.5;s.v=1.5;s.ir('cabeza')}
   const p2=sitio(.5),q=along(0,mix(h,p2.y+.155-PY,f)+.2*sin(PI*sat(u)),mix(top-.182,p2.z,f))
   return Object.assign(q,{pose:'plancha',plancha:f,vuelco:f*(PI/2+p2.cae),eje:PY,foco:.7-.5*f+PY*f})
  },
  cabeza(s,dt,m){
   if(!s.ruido){s.ruido=true;m.sonar('slide');m.sonar('risa')}
   m.hecho();tira(s,dt,.13)
   const p=sitio(s.l),q=along(0,p.y+.155-PY,p.z)
   if(s.l>=largo-.1){s.vf=s.v;s.cae=p.cae;s.y0=p.y+.155;s.ir('arena')}
   return Object.assign(q,{pose:'plancha',plancha:1,vuelco:PI/2+p.cae,eje:PY,foco:.2+PY,velocidad:sat(s.v/4.4)})
  },
  arena(s,dt,m){
   // Barriga por la arena hasta que se acaba el impulso.
   const T=.95,u=sat(s.t/T),lejos=min(2.1,.45+.33*s.vf),x=(1-(1-u)**2.2)*lejos,cae=suave(s.t/.2)
   if(!s.tierra&&cae>.9){s.tierra=true;m.sonar('skid');m.polvo(along(0,0,end+x+.4))}
   const q=along(0,mix(s.y0,.15,cae)-PY,end-.1+x)
   if(u>=1){s.zf=end-.1+x;s.ir('levanta')}
   return Object.assign(q,{pose:'plancha',plancha:1,vuelco:PI/2+s.cae*(1-cae),eje:PY,foco:.25+PY,golpe:!s.pum&&cae>.9?(s.pum=.4):0})
  },
  levanta(s,dt,m){
   const f=suave((s.t-.22)/.52),q=along(0,mix(.15-PY,0,f),s.zf+.1*f)
   if(f>=1){s.fin=q;m.sonar('sacudir');m.avisar('¡Arena hasta en las orejas!');s.ir('posada')}
   return Object.assign(q,{pose:f<1?'plancha':'idle',plancha:1-f,vuelco:(1-f)*PI/2,eje:PY,foco:.25+PY+(.49-PY)*f})
  },
  // Rampa arriba: cada toque es un paso y, si se para, resbala.
  rampa(s,dt,m){
   s.l??=largo-.12;s.v??=0
   s.auto=(s.auto||0)+dt
   if(m.toca||m.mantiene&&s.auto>.34){s.v=max(.4,min(2.1,s.v+.95));s.auto=0;m.sonar('climb',{ambiente:.8})}
   s.v-=dt*(s.v>0?3.1:1.5)
   if(s.v<-.35&&!s.patina){s.patina=true;m.sonar('resbala')}
   if(s.v>0)s.patina=false
   s.v=max(-1.6,s.v);s.l-=s.v*dt
   if(m.salir)s.v=-1.6
   if(s.l<=.22){m.hecho();m.sonar('risa');m.avisar('¡Del revés también se sube!');s.p0=s.ult;s.ir('corona')}
   if(s.l>=largo&&s.v<0){s.fin=B[1];if(!m.salir)m.avisar('¡Casi!');s.ir('posada')}
   const p=sitio(s.l),f=.24,incl=(PI/2-p.cae)*.86
   const q=along(0,p.y+f*cos(p.cae),p.z+f*sin(p.cae)+.1,PI)
   peldano(q,(largo-s.l)/.26,.26)
   s.ult={y:p.y+f*cos(p.cae),z:p.z+f*sin(p.cae)+.1,v:incl}
   return Object.assign(q,{vuelco:incl*suave(s.t/.3),eje:0,foco:.5,mando:'Subir',nivel:sat(1-s.l/largo),ahora:s.v<.7})
  },
  corona(s){
   const f=suave(s.t/.5),q=along(0,mix(s.p0.y,h,f)+.08*sin(PI*f),mix(s.p0.z,top-.182,f),PI*(1-suave((s.t-.15)/.45)))
   if(s.t>.62)s.ir('arriba')
   return Object.assign(q,{pose:f<.5?'climb':'idle',climbStep:.26,climbPhase:.25,vuelco:s.p0.v*(1-f),eje:0})
  }
 }
 return rampa?maquina(B[1],B[1].yaw+PI,M,'rampa'):maquina(B[0],B[0].yaw+PI,M,'trepar')
}

export function bola({a,s:lado,sill,pared,abajo,ext,cara,pasos=10}){
 const arriba=sill+.006,paso=sill/10,centro=pared(1),base=a(0,0,lado*abajo,cara)
 // En el mirador se camina por el anillo; el ángulo 0 es la escalera por la que se sube.
 const anillo=t=>{const x=.765*sin(t),z=lado*centro*cos(t);return {x,z,fuera:atan2(x,z)}}
 const ladera=(u,cual)=>{
  const s=cual?-lado:lado
  return peldano(a(0,u*arriba,s*pared(u),cual?cara+PI:cara),u*pasos,paso)
 }
 function llevar(s,dt,meta,v=1.5){
  let r=atan2(sin(meta-s.ang),cos(meta-s.ang))
  const da=max(-v*dt,min(v*dt,r));s.ang+=da
  return abs(r)<=v*dt+1e-6
 }
 const estar=(s,yaw,dt,k=7)=>{
  const {x,z}=anillo(s.ang);s.yaw=giro(s.yaw??cara,yaw,1-exp(-dt*k))
  return Object.assign(a(x,arriba,z,s.yaw),{pose:'balance',climbPhase:(s.ang/PI*1.5+10)%1,foco:.86})
 }
 const M={
  trepar(s,dt,m){
   trepar(s,dt,m,pasos)
   if(s.vuelve&&s.u<=0){s.cual=0;s.ir('baja2')}
   if(s.u>=1&&!s.vuelve){s.ang=0;s.yaw=cara;s.ir('mirador')}
   return Object.assign(ladera(progresion(s.u),0),{mando:'Trepar',nivel:s.u})
  },
  mirador(s,dt,m){
   if(!s.cima){s.cima=true;m.sonar('cima');m.avisar('¡Reina del parque!');m.hecho()}
   const g=m.lado||0
   s.vel=hacia(s.vel||0,g*1.15,9,dt);s.ang+=s.vel*dt*lado
   const {fuera,x,z}=anillo(s.ang),q2=anillo(s.ang+.02*sign(s.vel*lado||1))
   const q=estar(s,abs(s.vel)>.2?atan2(q2.x-x,q2.z-z):fuera,dt)
   q.pose=abs(s.vel)>.08?'balance':'idle';q.vista=suave(s.t/1.1)
   if(m.toca)s.ir('alPalo')
   else if(m.otra||m.salir){s.cual=cos(s.ang)<0?1:0;s.ir('aEscalera')}
   return Object.assign(q,{mando:'Bajar por el palo'})
  },
  alPalo(s,dt){
   const ya=llevar(s,dt,PI/2,2.1),q=estar(s,cara,dt,ya?14:5)
   if(ya&&abs(sin(s.yaw-cara))<.05&&cos(s.yaw-cara)>0)s.ir('palo')
   return q
  },
  palo(s,dt,m){
   const f=s.t,acercar=suave(f/.881),agarrar=suave((f-.32)/.584),bajada=sat((f-.947)/1.42)
   const caer=progresion(bajada**1.49),soltar=suave((f-2.36)/.538),girar=suave((f-2.52)/.614),andar=progresion((f-2.9)/1.55)
   const x=.765-.456*acercar+.107*soltar+(ext+.61-.416)*andar,y=arriba*(1-caer)+.032*sin(acercar*PI)
   const q=a(x,y,0,cara+lado*PI/2*acercar-PI*girar)
   q.pose=f>2.9?'idle':'firepole'
   q.derecha=suave((f-.219)/.467)*(1-suave((f-2.573)/.309))
   q.izquierda=suave((f-.473)/.399)*(1-suave((f-2.376)/.303))
   q.amortigua=suave((f-2.258)/.215)*(1-suave((f-2.473)/.396))
   q.palo=true;q.agarre=agarrar*(1-soltar);q.bajada=bajada;q.aterriza=bajada>=1;q.foco=.822
   if(f>.947&&!s.ruido){s.ruido=true;m.sonar('poste')}
   if(bajada>=1&&!s.polvo){s.polvo=true;m.polvo(q)}
   if(f>4.45||f>3&&m.toca)q.fin=true
   return q
  },
  aEscalera(s,dt){
   const ya=llevar(s,dt,s.cual?PI:0,1.8),y=s.cual?cara+PI:cara,q=estar(s,y,dt,ya?13:5)
   if(ya&&cos(s.yaw-y)>.995){s.u=1;s.ir('baja')}
   return q
  },
  baja(s,dt,m){
   if(m.toca)s.brio=1
   s.brio=max(0,(s.brio||0)-dt*2.1);s.u=sat(s.u-dt*(1+.9*s.brio+(m.mantiene?.4:0))/(.33*pasos))
   if(s.u<=0)s.ir('baja2')
   return Object.assign(ladera(progresion(s.u),s.cual),{mando:'Bajar',nivel:s.u})
  },
  baja2(s){
   const u=suave(s.t/.4),k=s.cual?-lado:lado,z=mix(pared(0),abajo+.12,u)
   return Object.assign(a(0,0,k*z,s.cual?cara+PI:cara),{pose:'idle',aterriza:true,fin:u>=1})
  }
 }
 return maquina(base,base.yaw+PI,M,'trepar')
}

// Boca abajo: las corvas en la barra y el pelo, los brazos y el camping colgando.
export function murcielago({barra,fuera,alto}){
 const K=.285,sube=.95,base=fuera(1),bz=fuera(0)
 const postura=(f,s)=>{
  const w=1-f,x=mix(base.x,bz.x,suave(f*1.35)),z=mix(base.z,bz.z,suave(f*1.35))
  const y=mix(base.y+K,alto,suave(f*1.15))+.1*sin(PI*f)
  return {x,y:y-K,z,yaw:base.yaw,pose:f>0?'murcielago':'idle',cuelga:f,vuelco:-PI*suave((f-.12)/.88)+(s.a||0),eje:K,foco:mix(.74,-.3+K,f),balanceo:s.a||0}
 }
 return maquina(base,base.yaw+PI,{
  subir(s,dt,m){
   if(!s.brinca){s.brinca=true;m.sonar('jump')}
   if(s.t>=sube){s.a=0;s.w=.9;s.amplitud=.3;m.sonar('climb');m.sonar('risa');m.avisar('¡El mundo al revés!');s.ir('cuelga')}
   return postura(sat(s.t/sube),s)
  },
  cuelga(s,dt,m){
   if(m.salir||m.otra)s.frena=true
   if(s.t>1)m.hecho()
   pendulo(s,dt,m,{w2:8.8,roce:.12,fuerza:1.5,tope:.62,minimo:.1})
   if(s.frena&&(s.amplitud<.09||s.t>40)){s.a1=s.a;s.ir('bajar')}
   const q=postura(1,s)
   if(!s.frena){q.mando='Balancearse';q.nivel=sat(s.amplitud/.62);q.ahora=s.w>.12}
   return q
  },
  bajar(s,dt,m){
   const f=1-sat(s.t/.8);s.a=s.a1*f
   if(f<=0){m.polvo(base);return {...base,pose:'idle',fin:true,golpe:.6}}
   return postura(f,s)
  }
 },'subir')
}
