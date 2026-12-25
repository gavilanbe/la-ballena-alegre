import {campo} from './pistas.js'
import {organizar} from './rutinas.js'
import {cuerdaN5} from './lindes.js'
import {equiparVecino,gesticular,saludo,costumbres} from './costumbres.js'
import * as T from 'three'
import {floorAt,resolve,clamp} from './fisica.js'
import {crearExtra} from './extras.js'
import {controlEntrada} from './barreras.js'
import {contact} from './mundo.js'
import {obedecer} from './vivo/mandados.js'

const {abs,min,max,cos,sin,atan2,exp,PI}=Math
const hypot=(x,z)=>Math.sqrt(x*x+z*z)
// Ritmo habitual (m/s), punto de interés y recorrido cerrado de cada campista.
// En los giros estrechos hay dos o tres puntos próximos para describir la curva.
const itinerarios=[
 [1.32,188,157,[[195,150.6],[202,149.5],[210,145.5],[214.4,144.1],[216,145.3],[213.9,147.4],[204.1,151.1],[197.1,150.96],[193.8,151.9]]],
 [1.11,242.6,208,[[233.5,209.1],[233.3,211.4],[234.8,216.2],[236.6,215.3],[235.8,209.6],[234.86,208.22]]],
 [1.01,cuerdaN5.x,cuerdaN5.z,[[cuerdaN5.x,cuerdaN5.parada],[239.37,249.85],[241,250.02],[244.1,251.2],[245.4,254.4],[246.2,257.6],[247,256.2],[246.9,251.1],[244,248.84],[240.37,249.48],[238.71,249.96]]],
 [1.17,227.12,245.05,[
  [219.51,215.88],[220.05,217.76],[222.17,218.55],[227.06,219.69],[233.32,224.55],
  [236.54,230.46],[240.41,236.39],[244.02,242.29],[244.68,245.12],[243.47,248.63],
  [241.4,250.1],[237.74,250.95],[232.14,250.42],[228.87,249.85],[227.42,248.9],
  [227.31,247.09],[227.09,245.79],[226.93,247.41],[227.29,249.14],[229.35,250.89],
  [236.92,251.81],[241.49,251.05],[244.85,248.52],[245.13,245.08],[243.83,241.55],
  [240.86,235.68],[237.14,230.13],[233.79,224.14],[227.03,218.86],[220.7,218.01],
  [219.23,217.41]]],
 [1.41,77,265,[[85.2,261.3],[77,260.3],[71,260.6],[67.6,261],[68,262.55],[75,262.2],[82.1,262.8],[86.6,262.4]]],
 [1.02,172,425,[[168.2,426.72],[162.2,427.2],[153.5,426.71],[147.3,426.4],[145.3,427.5],[147.8,428.6],[153.7,428.09],[164.6,428.21],[167.9,427.85]]],
 [1.21,219,388,[[231,394.45],[229,394.2],[225.32,392.26],[222.16,390.21],[221.6,387.13],[222.7,384],[224.62,383.63],[228,385.26],[229.89,389.38],[231.39,392.16]]],
 [1.21,289,429,[[284.1,412.9],[283.7,414.9],[284.1,418.7],[286.4,420.2],[288.3,417.8],[290.7,413.9],[288.9,412.1],[286.6,412.3]]],
 [1.27,159.55,552,[[354,478],[358,488.4],[357.6,501],[360,514.5],[358.3,528.2],[361,533.5],[365.2,529.4],[367.2,505.1],[370,491.8],[368.8,481.1],[360,475.9]]],
 [1.18,585,347,[[574.1,337],[579,337.15],[583.5,336.6],[585.3,336.9],[584.6,337.72],[580.1,338.96],[575.3,339.4],[572.7,338.6]]],
 [2.42,...campo(17.81,1.08),[[19,20.31],[19.1,15],[19.18,7],[19.57,.14],[18.48,.01],[19.46,-.27],[19.81,2.4],[19.61,8.35],[19.37,16.91],[19.19,20.18],[17.31,21.28],[12.68,22.26],[7.03,22.04],[3.32,21.81],[6.26,21.6],[13.2,21.73],[16.19,21.28]].map(([u,v])=>campo(u,v))],
 [.98,318,555,[[342.3,534],[337,535.2],[327.8,533],[323.4,533.6],[322.3,535.4],[325.5,537.3],[333.2,538.7],[343.8,537.4],[345.6,535.1]]],
 [1.33,258,436,[[268,430.5],[262,429.2],[251,429.7],[246,431.3],[248.2,432.8],[254.7,432.4],[266,432.6],[270.6,431.9],[271,430.8]]],
 [.97,243,360,[[246.3,353.8],[240.7,353.5],[234.8,354],[232.6,355.4],[235.2,356.3],[244.1,355.3],[249.8,354.1],[250.3,352.9]]],
 [1.01,215.4,191,[[221.8,192.3],[222.16,189.38],[221.53,188.46],[219.63,188.54],[218.21,188.74],[219.64,189.09],[221.27,189.22],[221.5,190.45],[221.22,193.3],[221.56,194.21]]],
 [1.22,226,386,[[230.47,395.33],[228.48,395.23],[224.85,393.07],[221.02,391.03],[220.31,387.21],[220.49,384.3],[221.95,382.32],[225.68,382.69],[229.3,384.82],[230.77,389],[231.68,392.18]]],
 [1.19,239.8,193,[[244.7,195.1],[244.3,194.8],[244.1,189.2],[246.1,185.7],[249.2,186.8],[247.9,190.9],[246.61,193.1],[245.18,194.65]]],
 [.76,291,426,[[295,417.1],[299.3,418.3],[300.7,421.2],[298.1,425.2],[294.6,425.8],[292.2,423.7],[292.4,419.5]]],
 [.97,263,412,[[268.4,419.4],[260.2,419.8],[255.2,420.2],[253.8,422.1],[255.6,423.7],[267.7,422.9],[272.8,422.4],[273.1,420.2]]],
 [.81,368,538,[[375.5,551.7],[387,550],[391,553],[390,557.7],[384.2,560.8],[379.5,560],[371,555.7],[371.5,553.7]]],
 [1.24,312,391,[[330.6,399.6],[323,399.8],[315.3,400.1],[312,400.5],[311,402.4],[315.1,403.2],[326,402.3],[332.4,402.1],[333,400.6]]],
 [1.06,145,305,[[151.2,310.5],[151.03,316.7],[151.94,324.3],[152.1,330.1],[153.09,331.7],[153.42,330.1],[152.76,321.3],[152.7,315],[153.4,309.7],[152.4,308.7]]],
 [1.25,581,243,[[551.2,241.5],[562.7,242.6],[569.2,242],[571.3,240],[571.4,236],[573.1,235.6],[573.7,240.6],[571.6,244.2],[564,244.7],[556.8,243.4],[550.7,242.9]]],
 [.81,580,331,[[576.1,326.55],[579.9,326.24],[582.3,326.03],[583.2,326.33],[582.6,326.38],[579,326.74],[575.9,327.01],[575.31,326.82]]]
]

// Precalcular la longitud real permite recorrer una curva en metros, sin acelerar en las rectas largas.
function camino(points){
 const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true)
 spline.arcLengthDivisions=points.length*32
 const L=spline.getLength(),n=Math.ceil(L/.1)
 // Mismos puntos cada diez centímetros, sin retener miles de objetos Vector3.
 const pts=new Float64Array(2*(n+1)),sample=new T.Vector3()
 for(let j=0;j<=n;j++){
  spline.getPointAt(j/n,sample)
  pts[2*j]=sample.x;pts[2*j+1]=sample.z
 }
 return {L,marca(x,z){
  let d=Infinity,m=0
  for(let i=0;i<n;i++){
   const k=i*2,r=(pts[k]-x)**2+(pts[k+1]-z)**2
   if(r<d){d=r;m=i}
  }
  return m*L/n
 },at(s,p){
  const a=s/L,u=(a-Math.floor(a))*n,i=Math.min(n-1,Math.floor(u)),k=i*2,f=u-i
  return p.set(pts[k]+(pts[k+2]-pts[k])*f,0,pts[k+1]+(pts[k+3]-pts[k+1])*f)
 }}
}
export function recorridos(){
 return itinerarios.map(([ritmo,tx,tz,points],i)=>({ritmo,tx,tz,path:camino(points),wet:i>=17&&i<=19}))
}

const wrap=a=>a>Math.PI?a-2*Math.PI:a< -Math.PI?a+2*Math.PI:a,towards=(a,b,k)=>a+clamp(b-a,-k,k)
const ease=(v,goal,k,dt)=>v+(goal-v)*(1-exp(-k*dt))
const ahead=new T.Vector3(),far=new T.Vector3(),trial=new T.Vector3(),base=new T.Vector3()
function rng(id){
 let s=(id+7)*229731
 return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}
function suelo(b,x,z){return b.wet?(b.i===19?-.57:-.32):floorAt(x,z)}
function libre(b,x,z){
 trial.set(x,0,z)
 if(resolve(trial,0,.32))return false
 let h=floorAt(x,z)
 b.level=h
 return (h<-.3)===b.wet&&(b.wet||abs(h-b.p.y)<.22)
}
function visible(p,q,d){
 for(let f=.21;f<d-.15;f+=.225){
  trial.lerpVectors(q,p,f/d)
  if(resolve(trial,trial.y+.86,.052))return false
 }
 return true
}
function iniciar(b,scene,say,i,shadow){
 const actor=crearExtra(i),p=actor.root.position,rand=rng(i)
 const s=i===6||i===15?0:i===2?b.path.L*.722:i===3?0:((i*.381966+.051)%1)*b.path.L
 const eyes=b.wet?.74:actor.altura
 b.path.at(s,p)
 b.i=i;p.y=suelo(b,p.x,p.z)
 b.path.at(s+.35,ahead)
 const yaw=atan2(ahead.x-p.x,ahead.z-p.z)
 actor.root.rotation.y=yaw
 actor.root.traverse(m=>m.castShadow=false)
 scene.add(actor.root)
 const pose={speed:0,walked:0,turn:0,accel:0,lookYaw:0,lookPitch:0,swim:b.wet,grounded:!b.wet,action:b.wet?'swim':'idle',actionTime:0}
 return Object.assign(b,{p,actor,shadow,eyes,s,say,pose,rand,yaw,att:0,turn:0,speed:b.ritmo*.82,
  pending:0,interval:(1+i%6)/60,
  breakIn:i%5===3?.24:3+rand()*12,rest:0,quiet:0,encounter:false,cooldown:0,
  bypass:0,watch:0,watchYaw:0,pauseType:'idle',focus:0,greeting:-1,talk:0,
  pace:b.ritmo,paceIn:3+rand()*2,side:0,occlusion:0,preferredSide:rand()<.5?1:-1})
}

// El cuerpo reduce el paso antes de las curvas. La mirada ya puede atender al
// siguiente tramo mientras los pies terminan el anterior.
function avanzar(b,dt,p,camera,playerVX,playerVZ){
 const {path,p:q,pose,rand,wet}=b
 const dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz),sameHeight=abs(p.y-q.y)<1.55
 const eyeToEye=sameHeight&&d<5.4&&visible(p,q,d)
 const pace=hypot(playerVX,playerVZ)
 b.quiet=max(0,b.quiet-dt)
 b.cooldown=max(0,b.cooldown-dt)
 b.saludoHace=max(0,(b.saludoHace||0)-dt)
 b.asiente=max(0,(b.asiente||0)-dt)
 b.oir=max(0,(b.oir||0)-dt)
 b.talk=max(0,b.talk-dt)
 if(d>5.3)b.encounter=false
 if(!eyeToEye||d>3.64){
  b.focus=0
  b.greeting=-1
  if(d>4.1)b.talk=0
 }else if(!b.encounter&&d<2.78&&b.cooldown<=0&&pace<2.6&&b.saludoHace<=0&&!b.entrega&&!b.tender){
  b.saludoHace=b.conocido?45:28
  if(b.conocido){b.asiente=1.27;b.quiet=1.3}
  b.encounter=true
  b.cooldown=18+12*rand()
  b.rest=0
  if(!b.conocido){
   b.focus=3.64+rand()*1.08
   b.quiet=.24+rand()*.19
  }
 }
 b.focus=max(0,b.focus-dt)
 if(pace>3.1&&b.greeting<0&&b.focus>0)b.focus=0
 const chat=b.talk>0,meeting=b.focus>0||chat
 if(chat){b.greeting=-1;b.rest=0;b.focus=0}
 else if(b.greeting>=0){
  b.greeting+=dt
  if(b.greeting>=2)b.greeting=-1
 }else if(!wet&&b.focus>2.05&&b.quiet===0&&abs(wrap(atan2(dx,dz)-b.yaw))<.87){
  b.greeting=0
  b.focus=min(b.focus,2.52)
 }
 if(!meeting&&!b.parada){
  if(b.rest>0)b.rest=max(0,b.rest-dt)
  else if((b.breakIn-=dt)<=0){
   b.pauseType=wet?'swim':rand()<.18?'stretch':rand()<.53?'look':'idle'
   if(b.actor.tipo==='curioso')b.pauseType='look'
   if(b.actor.tipo==='cuidado'||b.actor.tipo==='ligero')b.pauseType='idle'
   // Pararse da tiempo a hacer algo: colocarse, mirar, rascarse, esperar a quien viene detrás.
   b.rest=wet?1.52+rand()*1.73:b.pauseType==='stretch'?5.2:b.pauseType==='look'?4.6+rand()*1.4:4.2+rand()*4.4
   b.breakIn=(wet?16:9)+rand()*(wet?14:10)
   if(b.actor.tipo==='ligero'){b.rest*=.72;b.breakIn*=1.25}
   if(b.actor.tipo==='curioso')b.breakIn*=.79
  }
 }
 if((b.paceIn-=dt)<=0){
  b.pace=b.ritmo*(.84+.31*rand())
  // A los críos les da por ir a saltitos.
  b.salta=!wet&&!b.obj&&rand()<(b.actor.porte?.brinca||0)*.55;if(b.salta)b.pace=max(1.18,b.pace*1.22)
  b.paceIn=2.91+rand()*4.25
  b.watch=rand()<.68?1.1+rand()*1.25:0
  b.watchYaw=(rand()-.5)*1.13
 }
 b.watch=max(0,b.watch-dt)
 b.alerta=max(0,(b.alerta||0)-dt)
 const notice=b.oir>.05||b.asiente>.14?.99:eyeToEye?(meeting?1:clamp((4.8-d)*.37,0,b.encounter?.26:.87)):0
 b.att=ease(b.att,notice,notice>b.att?4.6:2.55,dt)
 // `prisa`: lo que se aprieta el paso cuando llueve (vivo/gente/chubasco.js). Con la que cae no se para nadie a estirarse.
 const prisa=b.prisa||1,still=meeting||b.parada||b.rest>0&&prisa<1.4||b.alerta>1.13
 path.at(b.s,base)
 path.at(b.s+.27,ahead)
 path.at(b.s+1.35,far)
 const theta=atan2(ahead.x-base.x,ahead.z-base.z),future=atan2(far.x-ahead.x,far.z-ahead.z)
 const bend=wrap(future-theta)
 const orient=clamp(1.33-abs(wrap(theta-b.yaw))*.693,0,1)
 let wanted=still?0:b.pace*prisa*orient*clamp(1.08-.49*abs(bend),.36,1)
 if(b.par&&!b.parada&&!b.par.parada&&!meeting){
  const dif=b.par.s/b.par.path.L-b.s/path.L
  wanted*=clamp(1+(dif-Math.round(dif))*5,.79,1.3)
 }
 const gap=hypot(base.x-q.x,base.z-q.z)
 if(gap>1.72)wanted*=clamp((2.3-gap)*1.7,0,1)
 b.speed=towards(b.speed,wanted,dt*(wanted>b.speed?(wet?.64:1.77):(wet?.92:2.38)))
 const ds=b.speed*dt
 path.at(b.s+ds,ahead)
 // Ceder el lado de paso con antelación, sin cambiarlo cada vez que se
 // cruzan los dos ejes. Se suelta el desplazamiento al dejar atrás al jugador.
 let ox=0,oz=0
 if(b.alerta>.05&&sameHeight&&!wet&&d<8.4){
  const gx=pace>.42?playerVX/pace:sin(b.bearing||0),gz=pace>.42?playerVZ/pace:cos(b.bearing||0)
  const lateral=gx*dz-gz*dx
  const side=abs(lateral)>.106?Math.sign(lateral):b.preferredSide
  const paso=clamp(1.34-abs(lateral),0,1.19)*min(1,b.alerta*2.7)*side
  if(!chat&&libre(b,base.x+paso*gz,base.z-paso*gx)){ox=paso*gz;oz=-paso*gx}
 }
 if(sameHeight&&pace>1.92&&d<7.4){
  // Ante alguien que corre, anticipar el cruce en su dirección de avance:
  // elegir a tiempo el lado libre y conservarlo hasta que haya pasado.
  const fx=playerVX/pace,fz=playerVZ/pace
  const side=(base.x-p.x)*fz-(base.z-p.z)*fx
  const along=(base.x-p.x)*fx+(base.z-p.z)*fz
  const eta=along/pace
  if(eta>-.26&&eta<.95&&abs(side)<1.42){
   if(!b.bypass)b.bypass=abs(side)>.1?Math.sign(side):b.preferredSide
   const gap=clamp(.967-eta,0,.49)/.49
   const pass=clamp(1.09-b.bypass*side,0,1.18)*gap
   if(!libre(b,base.x+b.bypass*pass*fz,base.z-b.bypass*pass*fx)&&libre(b,base.x-b.bypass*pass*fz,base.z+b.bypass*pass*fx))b.bypass*=-1
   ox=fz*b.bypass*pass;oz=-fx*b.bypass*pass
  }else if(d>2)b.bypass=0
 }else if(sameHeight&&d<5){
  b.bypass=0
  const nx=cos(theta),nz=-sin(theta)
  const rx=p.x+playerVX*.22-base.x,rz=p.z+playerVZ*.22-base.z
  const lateral=rx*nx+rz*nz,along=rz*nx-rx*nz
  if(abs(lateral)<1.19&&along>-.91&&along<2.42){
   if(!b.side)b.side=abs(lateral)>.1?(lateral>0?-1:1):b.preferredSide
   let reach=(1.12+b.side*lateral)*clamp((2.42-along)*.83,0,1)*clamp(1.19+along,0,1)
   reach=clamp(reach,0,1.22)
   if(!libre(b,base.x+b.side*nx*reach,base.z+b.side*nz*reach)&&libre(b,base.x-b.side*nx*reach,base.z-b.side*nz*reach))b.side=-b.side
   ox=nx*b.side*reach;oz=nz*b.side*reach
  }else if(d>2.15)b.side=0
 }else b.side=0
 // Si el jugador gira la cámara, dejar libre la línea entre su nuca y el objetivo.
 const cx=camera.x-p.x,cz=camera.z-p.z,l2=cx*cx+cz*cz
 const w=l2>.32?((base.x-p.x)*cx+(base.z-p.z)*cz)/l2:-1
 if(w>.09&&w<1.26&&p.y+1.09+(camera.y-p.y-1.09)*w<q.y+1.89){
  const m=Math.sqrt(l2),lateral=((base.x-p.x)*cz-(base.z-p.z)*cx)/m
  if(abs(lateral)<.86){
   if(!b.occlusion){
    const current=((q.x-p.x)*cz-(q.z-p.z)*cx)/m
    b.occlusion=abs(current)>.09?Math.sign(current):b.preferredSide
   }
   let need=clamp(.92-lateral*b.occlusion,0,1.23)*b.occlusion
   if(!libre(b,base.x+cz/m*need,base.z-cx/m*need)){
    const alt=clamp(.92+lateral*b.occlusion,0,1.26)*-b.occlusion
    if(libre(b,base.x+cz/m*alt,base.z-cx/m*alt)){
     need=alt;b.occlusion*=-1
    }
   }
   if(abs(need)>hypot(ox,oz)){ox=cz/m*need;oz=-cx/m*need}
  }
 }else b.occlusion=0
 if(b.encuentroParque&&!chat){
  // Los dos salen por el lado libre de su tramo y conservan la acera.
  const signo=b.i===6?1:-1
  const desplazamiento=signo*(.06+(signo>0?.77:.22)*b.apartar)
  if(libre(b,base.x+desplazamiento,base.z)&&abs(ox)<abs(desplazamiento))ox=desplazamiento
 }
 if(chat){ox=q.x-base.x;oz=q.z-base.z}
 const ux=base.x+ox-q.x,uz=base.z+oz-q.z
 const urgency=pace>3&&(b.bypass||b.occlusion)||hypot(q.x-camera.x,q.z-camera.z)<.87
 const f=min(1-exp(-(ox||oz?6:3.34)*dt),dt*(urgency?2.16:wet?.77:1.49)/max(.001,hypot(ux,uz)))
 let X=q.x+(ahead.x-base.x)+ux*f,Z=q.z+(ahead.z-base.z)+uz*f
 if(sameHeight&&d<1.91){
  let x=X-p.x,z=Z-p.z,r=hypot(x,z)
  const minD=wet?.93:.78
  if(r<minD){
   if(r<.001){x=cos(theta)*b.preferredSide;z=-sin(theta)*b.preferredSide;r=1}
   const target=min(minD,max(.657,d+dt*3.91))
   X=p.x+x/r*target;Z=p.z+z/r*target
   if(!libre(b,X,Z)){
    // Junto a una pared se puede deslizar en dirección tangencial.
    const a=atan2(x,z)
    for(let n=1;n<9;n++){
     const az=a+Math.ceil(n/2)*(n%2===0?-.47:.47)*b.preferredSide
     const xx=p.x+sin(az)*target,zz=p.z+cos(az)*target
     const fac=min(1,4.6*dt/max(.001,hypot(xx-q.x,zz-q.z)))
     const sx=q.x+fac*(xx-q.x),sz=q.z+fac*(zz-q.z)
     if(libre(b,sx,sz)){X=sx;Z=sz;break}
    }
   }
  }
 }
 const oldX=q.x,oldZ=q.z
 let ground
 if(libre(b,X,Z)){
  q.x=X;q.z=Z;ground=b.level
 }else{
  // Cualquier desvío debe conservar el tipo de suelo. El borde del vaso también cuenta.
  if(libre(b,X,q.z))q.x=X
  if(libre(b,q.x,Z))q.z=Z
  if(q.x===oldX&&q.z===oldZ&&gap>.001){
   const f=min(1,dt*1.45/gap)
   const x=q.x+(base.x-q.x)*f,z=q.z+(base.z-q.z)*f
   if(libre(b,x,z)){q.x=x;q.z=z}
  }
 }
 // Un giro rápido en un pasillo puede empujar a alguien contra la pared.
 // Buscar un punto cercano de separación que tenga libre también el paso intermedio.
 if(sameHeight&&d<1.89&&hypot(q.x-p.x,q.z-p.z)<.616){
  const a=atan2(q.x-p.x,q.z-p.z)
  let best=Infinity,bx=q.x,bz=q.z
  for(let n=0;n<16;n++){
   const h=a+n*.3926990817
   const x=p.x+.661*sin(h),z=p.z+.661*cos(h)
   const dist=hypot(oldX-x,oldZ-z)
   if(dist>=best||!libre(b,x,z)||!libre(b,(oldX+x)/2,(oldZ+z)/2))continue
   best=dist;bx=x;bz=z
  }
  if(best<Infinity){
   const f=min(1,(dt*4.85+.053)/max(.001,best))
   if(libre(b,oldX+(bx-oldX)*f,oldZ+(bz-oldZ)*f)){
    q.x=oldX+(bx-oldX)*f;q.z=oldZ+(bz-oldZ)*f;ground=b.level
   }
  }
 }
 b.s=(b.s+ds)%path.L
 q.y=wet||ground==null?suelo(b,q.x,q.z):ground
 const mx=q.x-oldX,mz=q.z-oldZ,walked=hypot(mx,mz)
 const v=walked/max(.0001,dt)
 const prior=pose.speed
 pose.speed=ease(prior,min(2.84,v),11.2,dt)
 pose.accel=ease(pose.accel,clamp((pose.speed-prior)/max(.0001,dt),-3.85,3.85),7,dt)
 pose.walked=walked
 let target=theta+bend*.36
 if(walked>.001&&v>.25)target+=clamp(wrap(atan2(mx,mz)-target),-1.02,1.02)*.61
 const interest=atan2(b.tx-q.x,b.tz-q.z)
 const who=atan2(p.x-q.x,p.z-q.z)
 if(meeting&&b.speed<.56)target=who
 else if((b.parada||b.rest>0)&&b.speed<.25)target=interest
 const turn=clamp(wrap(target-b.yaw)*(wet?3.5:5.7),wet?-1.98:-3.35,wet?1.98:3.35)
 b.turn=ease(b.turn,turn,11.1,dt)
 b.yaw=wrap(b.yaw+b.turn*dt)
 b.actor.root.rotation.y=b.yaw
 pose.turn=b.turn
 let glance=wrap((b.parada||b.rest>0?interest:future)-b.yaw)*.6+(b.watch>0?b.watchYaw:0)
 glance=glance*(1-b.att)+clamp(wrap(who-b.yaw),-1.41,1.41)*b.att
 const pitch=atan2(q.y+b.eyes-p.y-(p.y<-.3?.86:1.34),max(.51,d))
 if(b.oir>0&&!meeting){
  const direccion=atan2(b.focoX-q.x,b.focoZ-q.z)
  const peso=min(1,b.oir*3,(1.72-b.oir)*6)
  glance+=peso*(wrap(direccion-b.yaw)-glance)
 }
 pose.lookYaw=ease(pose.lookYaw,clamp(glance,-1.15,1.15),15,dt)
 const asentir=b.asiente>0&&!chat?.192*sin((1.27-b.asiente)*6.52)*sin(PI*b.asiente/1.27):0
 pose.lookPitch=ease(pose.lookPitch,clamp(pitch*b.att+asentir+(b.rest>0?.033:0),-.43,.39),asentir?18:11,dt)
 // Los avisos y el cruce predicho preceden al movimiento lateral.
 if(b.i===3){
  const cruce=sameHeight&&!chat&&(b.alerta>.1||b.bypass||eyeToEye&&pace>.45&&d<2.8)
  const cubrir=cruce?clamp((3.1-d)*.75,0,1):0
  pose.proteger=ease(pose.proteger||0,cubrir,cubrir>.1?11:3.3,dt)
 }
 if(b.i===23){
  // Conservar la mirada en los vasos durante el asentamiento del líquido.
  const frena=clamp((-pose.accel-.39)/1.44,0,1)
  pose.vasos=ease(pose.vasos||0,frena,frena>(pose.vasos||0)?11:2.55,dt)
 }
 const act=wet?'swim':chat||b.charla>.05&&b.speed<.4?'talk':b.greeting>=0?'wave':b.rest>0&&b.speed<.28?b.pauseType:'idle'
 pose.brinco=!!b.salta&&!meeting&&b.speed>.85
 pose.actionTime=act===pose.action?pose.actionTime+dt:0
 pose.action=act
 return eyeToEye
}

export function crearPaseantes(scene,textos){
 // Todas las sombras de contacto tienen el mismo dibujo, geometría y material.
 const shadow=contact(scene,.91)
 const campers=recorridos().map((b,i)=>{
  const copy=i?shadow.clone():shadow
  if(i)scene.add(copy)
  const actor=iniciar(b,scene,textos[i],i,copy)
  equiparVecino(actor);return actor
 })
 const escenas=costumbres(scene,campers)
 campers[6].par=campers[15];campers[15].par=campers[6]
 const rutinas=organizar(campers)
 function aviso(origen,rumbo){
  let elegido=null,mejor=9
  for(const b of campers){
   if(b.wet||b.talk>0||abs(b.p.y-origen.y)>1.3)continue
   const d=hypot(b.p.x-origen.x,b.p.z-origen.z)
   if(d<mejor&&visible(origen,b.p,d)){elegido=b;mejor=d}
  }
  if(!elegido)return -1
  const b=elegido
  if(b.oir>.41)return b.i
  const dx=b.p.x-origen.x,dz=b.p.z-origen.z
  const delante=dx*sin(rumbo)+dz*cos(rumbo)
  const lado=abs(dx*cos(rumbo)-dz*sin(rumbo))
  b.focoX=origen.x;b.focoZ=origen.z;b.bearing=rumbo;b.oir=1.72
  b.alerta=delante>-.22&&lado<1.53&&!b.entrega&&!b.tender?1.65:0
  campers.ultimoAviso=b.i
  return b.i
 }
 const frente=new T.Vector3()
 let prevX=0,prevZ=0,vx=0,vz=0,lastAction=null
 function update(t,dt,camera,p,action){
  let nearest=null,best=2.8*2.8
  camera.getWorldDirection(frente)
  const elapsed=max(.00001,dt)
  if(hypot(p.x-prevX,p.z-prevZ)<elapsed*12.7){
   vx=ease(vx,(p.x-prevX)/elapsed,11,dt)
   vz=ease(vz,(p.z-prevZ)/elapsed,11,dt)
  }else vx=vz=0
  prevX=p.x;prevZ=p.z
  if(lastAction?.type==='talk'&&lastAction!==action){
   const b=lastAction.vecino||campers.find(o=>o.say===lastAction.msg)
   if(b)b.talk=0
  }
  if(action?.type==='talk'&&lastAction!==action){
   const speaker=action.vecino||campers.find(b=>b.say===action.msg)
   if(speaker)speaker.talk=3
  }
  lastAction=action
  rutinas.avanzar(dt,p)
  for(const b of campers){
   const {p:q,actor,shadow,pose}=b,eye=camera.position
   pose.pisada=0
   // El corte visual sigue en 64 m. Fuera de ambas zonas (jugador y cámara)
   // se acumula tiempo real hasta 1/10 s, escalonado para repartir el trabajo.
   // Al volver se procesa inmediatamente el resto antes de probar la cercanía.
   const lejos=q.distanceToSquared(p)>80*80&&q.distanceToSquared(eye)>80*80
   if(lejos&&dt>0&&b.pending+dt+1e-8<b.interval){
    b.pending+=dt;pose.walked=0
    actor.root.visible=shadow.visible=false
    b.esperaPose=b.pasoPendiente=0
    continue
   }
   let elapsed=b.pending+dt
   b.pending=0;b.interval=.1
   b.conocido=!!campers.verano?.amistad?.includes(b.i)
   // Con un encargo de un plan, manda el encargo y no el paseo. Puede acabarse, o empezar, a media puesta al día: se mira en cada paso.
   while(elapsed>.100001){(b.orden?obedecer:avanzar)(b,.1,p,eye,vx,vz);elapsed-=.1}
   const conAnahi=action?.type==='talk'&&action.vecino===b
   if(conAnahi){b.talk=1;b.speed=0;b.saludoHace=48;b.asiente=0}
   const sight=(b.orden?obedecer:avanzar)(b,elapsed,p,eye,vx,vz)
   pose.voz=conAnahi?action.turno?.otro:null
   if(conAnahi){
    pose.action=pose.voz?.habla?'talk':'idle'
    pose.actionTime=pose.voz?.habla?action.dice:action.t
   }
   const distance=q.distanceToSquared(p)
   if(distance<64&&campers.verano){
    b.sellos=campers.sellos;b.tarde=campers.tarde>.55
    b.say=b.frase||saludo(b,campers.verano)
   }
   if(sight&&distance<best){nearest=b;best=distance}
   const atLens=eye.y-q.y<b.eyes+.349&&eye.y>q.y-.2&&(q.x-eye.x)**2+(q.z-eye.z)**2<.535*.535
   // Evita que la cabeza de un transeúnte tape el centro de la cámara.
   const ax=p.x-eye.x,az=p.z-eye.z
   const u=((q.x-eye.x)*ax+(q.z-eye.z)*az)/(ax*ax+az*az+.001)
   const cruza=u>.02&&u<.95&&eye.y+u*(p.y+.86-eye.y)<q.y+b.eyes+.28&&
    (q.x-eye.x-ax*u)**2+(q.z-eye.z-az*u)**2<.24
   const entraEnDuo=campers.duo&&(distance<8||(q.x-242.28)**2+(q.z-251.25)**2<6.4||q.distanceToSquared(eye)<8)
   const enMedio=action?.historia&&!conAnahi&&(distance<7||q.distanceToSquared(action.vecino.p)<6.25||q.distanceToSquared(eye)<3.65)
   // Durante el partido nadie cruza entre la cámara y la mesa.
   const enPartido=(!b.orden||action?.motor?.con&&!action.motor.con(b))&&(action?.motor?.despeja&&(distance<action.motor.despeja||q.distanceToSquared(eye)<9)||(action?.type==='lineal'||action?.type==='cobro')&&distance<3.4)
   const opaco=conAnahi||action?.motor?.con?.(b)||!enPartido&&!enMedio&&!entraEnDuo&&!atLens&&!cruza&&!campers.estorba?.(q,b)&&distance>.36*.36
   const cam2=q.distanceToSquared(eye),vista=cam2<64*64
   b.factor=campers.corte?+opaco:ease(b.factor,opaco?1:0,opaco?6.7:23,dt)
   b.f.mesh.material.opacity=b.factor
   if(b.obj)b.obj.visible=b.factor>.57&&!b.dejado&&!b.tendida&&!b.orden?.manosLibres
   if(b.agarra)b.pose.agarre=b.orden?.manosLibres?undefined:b.agarra
   const show=vista&&b.factor>.027
   actor.root.visible=show
   shadow.visible=show&&!b.wet&&b.factor>.34
   if(!show){b.esperaPose=b.pasoPendiente=0;continue}
   // Las rutas ya avanzaron. Reducir solo la animación de huesos a espaldas
   // de la cámara y lejos del jugador. Conservar espejos, saludos y pisadas
   // de cerca y recuperar el tiempo acumulado al volver a mirar.
   const detras=cam2>24*24&&distance>24*24&&!conAnahi&&
    (q.x-eye.x)*frente.x+(q.y-eye.y)*frente.y+(q.z-eye.z)*frente.z< -3
   const lapso=dt+(b.esperaPose||0)
   if(detras&&dt>0&&lapso<.065){
    b.esperaPose=lapso
    b.pasoPendiente=(b.pasoPendiente||0)+(pose.walked||0)
    continue
   }
   if(b.esperaPose){
    pose.walked=(pose.walked||0)+b.pasoPendiente
    b.esperaPose=b.pasoPendiente=0
   }
   const k=clamp((14*14-cam2)/(14*14-4*4),0,1)
   pose.detalle=conAnahi?1:k*k*(3-2*k)
   const v=conAnahi?action.turno:null
   if(b.i===1){
    const u=v?.barrera==null?-2:v.t-v.barrera
    const a=clamp((u+.42)/.42,0,1)*clamp((.81-u)/.48,0,1)
    pose.bus=a*a*(3-2*a)
    pose.hacia=wrap(atan2(controlEntrada.x-q.x,controlEntrada.z-q.z)-b.yaw)
   }
   // Lo que llevan en las manos se resuelve antes de repartir las articulaciones.
   b.ahora=t;b.escena=conAnahi?action:null;pose.antes=b.antes??=()=>gesticular(b,b.ahora,b.escena,campers.verano)
   actor.update(t+3.173*b.i,lapso,pose)
   shadow.position.copy(q);shadow.position.y+=.018
  }
  escenas(t,dt,p,action)
  return nearest
 }
 campers.aviso=aviso;campers.reiniciar=rutinas.reiniciar
 update.campers=campers
 return update
}
