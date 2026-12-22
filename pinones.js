// Piñas, piedras y piñones. Las piñas están donde ya las había repartido el
// pinar y de vez en cuando cae otra. Se sacuden para sacar los piñones, y los
// piñones se parten con un canto encima de una piedra plana.
import * as T from 'three'
import {forest,pinas as sembradas} from './model.js'
import {floorAt,resolve} from './fisica.js'
import {grosor} from './suelo.js'
import {pina,canto,pinon,media} from './crasas.js'
const {sin,cos,min,max,hypot,atan2,PI,floor,abs,exp}=Math
const clip=x=>max(0,min(1,x)),suave=x=>(x=clip(x))*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t
export const YUNQUE=.150,BUENO=[.42,.86],TANDA=8,BOLSA=60
const azarDe=(x,z)=>abs(sin(x*31.7+z*17.3)*917.3)%1
export function leerPinones(v){
 return Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0)&&v[0]<=BOLSA&&v[1]<1e5?v.slice():undefined
}
// Lo que pasa al dejar caer el canto desde esa altura. A la tercera floja cede.
export const golpeDe=(alza,flojos)=>alza>BUENO[1]?'chafa':alza>=BUENO[0]||flojos>=2?'parte':'toca'

export function crearPinones({scene,events,pinaza,partida,save,sonar,avisar,muneca}){
 const material=scene.userData.arboleda.crasa,capa=(g,n,nombre)=>{
  const m=new T.InstancedMesh(g,material,n);m.name=nombre;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;m.matrixAutoUpdate=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m
 }
 const gPina=pina(),mPinas=capa(gPina,64,'Piñas del suelo')
 const gYunque=canto(17,true),gCanto=canto(29),mYunques=capa(gYunque,24,'Piedras planas'),mCantos=capa(gCanto,24,'Cantos')
 const bits={cascara:capa(media(),60,'Cáscaras'),nuez:capa(pinon(false),40,'Piñones'),blanco:capa(pinon(true),40,'Piñones pelados')}
 const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3(),C=new T.Color('#fff')
 for(const m of [mPinas,mYunques,mCantos,...Object.values(bits)])for(let i=0;i<m.instanceMatrix.count;i++)m.setColorAt(i,C)
 const alMundo=(x,z,q)=>({x,z,...q})
 // Solo donde cabe Anahí agachada, por cuatro lados al menos.
 const cabe=(x,z)=>!resolve({x,z},0,.24)&&[0,1,2,3,4,5,6,7].filter(i=>!resolve({x:x+.4*sin(i*PI/4),z:z+.4*cos(i*PI/4)},0,.27)).length>3
 const pinas=sembradas.filter(([x,z])=>cabe(x,z)).map(([x,z,a])=>alMundo(x,z,{a,y:null,giro:1.42,talla:1.25+.35*azarDe(x,z)}))
 // Una piedra plana cada pocos pinos, siempre con su canto al lado.
 const piedras=[]
 for(const [x,z,r] of forest){
  const k=azarDe(z,x)
  if(k>.17||z<149||z>362||x<65||x>620||r<1.6)continue
  for(let i=0;i<6;i++){
   const a=k*60+i*1.05,X=x+cos(a)*1.55,Z=z+sin(a)*1.55
   if(resolve({x:X,z:Z},0,.5)||abs(floorAt(X+.3,Z)-floorAt(X-.3,Z))>.03||abs(floorAt(X,Z+.3)-floorAt(X,Z-.3))>.03||piedras.some(q=>hypot(q.x-X,q.z-Z)<15))continue
   piedras.push({x:X,z:Z,a:k*40,y:floorAt(X,Z),canto:a+2.2});break
  }
 }
 const piezas=[]
 let px=1e9,pz=1e9,sucio=true,vieja=null,cae=26,vivo=0
 const bolsa=()=>partida.pinones||=[0,0]
 const pieDe=(x,z,cerca)=>floorAt(x,z)+.035+.6*min(.12,cerca?pinaza.alto(x,z):grosor(x,z))
 function pintar(p){
  let n=0
  for(const q of pinas){
   if(n>=64)break
   if(q.mano||hypot(q.x-p.x,q.z-p.z)>44)continue
   if(q.y==null||q.quieta)q.y=pieDe(q.x,q.z,hypot(q.x-p.x,q.z-p.z)<8),q.quieta=false
   Q.setFromEuler(E.set(q.giro,q.a,0,'YXZ'));P.set(0,-.058*q.talla,0).applyQuaternion(Q);P.x+=q.x;P.y+=q.y+.02;P.z+=q.z
   mPinas.setMatrixAt(n++,M.compose(P,Q,S.setScalar(q.talla)))
  }
  mPinas.count=n;mPinas.instanceMatrix.needsUpdate=true
  let i=0,j=0
  for(const q of piedras){
   if(i>=24||hypot(q.x-p.x,q.z-p.z)>58)continue
   Q.setFromEuler(E.set(0,q.a,0));mYunques.setMatrixAt(i++,M.compose(P.set(q.x,q.y+.066,q.z),Q,S.set(.46,.28,.38)))
   if(!q.usa)mCantos.setMatrixAt(j++,M.compose(P.set(q.x+cos(q.canto)*.33,q.y+.085,q.z+sin(q.canto)*.33),Q,S.set(.15,.11,.125)))
  }
  mYunques.count=i;mCantos.count=j;mYunques.instanceMatrix.needsUpdate=mCantos.instanceMatrix.needsUpdate=true
  px=p.x;pz=p.z;sucio=false
 }
 // Trocitos con peso: cáscaras que saltan y piñones que caen a la palma.
 const suelta=(g,x,y,z,vx,vy,vz,o={})=>{
  if(piezas.length>70)piezas.shift()
  piezas.push({g,x,y,z,vx,vy,vz,r:Math.random()*6,s:Math.random()*6,w:(Math.random()-.5)*30,vida:14,suelo:floorAt(x,z)+.012,talla:1.75,...o})
 }
 function trocitos(dt){
  const n={cascara:0,nuez:0,blanco:0}
  for(let i=piezas.length-1;i>=0;i--){
   const q=piezas[i];q.vida-=dt
   if(q.vida<=0){piezas.splice(i,1);continue}
   if(!q.fija){
    q.vy-=9.8*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt
    if(q.y<q.suelo){q.y=q.suelo;if(q.vy<-.7){q.vy*=-.3;q.vx*=.5;q.vz*=.5;q.w*=.4}else q.fija=true}
   }
   const m=bits[q.g];if(n[q.g]>=m.instanceMatrix.count)continue
   Q.setFromEuler(E.set(q.r,q.s,q.r*.6));m.setMatrixAt(n[q.g]++,M.compose(P.set(q.x,q.y,q.z),Q,S.setScalar(q.talla*min(1,q.vida*3))))
  }
  for(const [k,m] of Object.entries(bits)){m.count=n[k];if(n[k])m.instanceMatrix.needsUpdate=true}
 }
 function rodar(dt){
  for(const q of pinas)if(q.v){
   const v=q.v;v.y-=9.8*dt;q.x+=v.x*dt;q.z+=v.z*dt;q.y+=v.y*dt;q.giro+=v.g*dt;sucio=true
   const s=pieDe(q.x,q.z,true),r={x:q.x,z:q.z}
   if(resolve(r,q.y,.06)){q.x=r.x;q.z=r.z;v.x*=-.3;v.z*=-.3}
   if(q.y<=s){
    q.y=s
    if(v.y<-.8){sonar('pinaCae',q,min(1,-v.y/5));v.y*=-.24;v.x*=.62;v.z*=.62;v.g*=.55}
    else{v.y=0;v.x*=exp(-4.5*dt);v.z*=exp(-4.5*dt);v.g=hypot(v.x,v.z)*9;if(v.g<.5){q.v=null;q.quieta=true}}
   }
  }
 }
 // De tarde en tarde se desprende una de los pinos que se ven desde aquí.
 function desprender(p,rumbo){
  const cerca=forest.filter(([x,z,r])=>{const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);return r>1.6&&z>149&&z<362&&d>2&&d<13&&(dx*sin(rumbo)+dz*cos(rumbo))/d>.25})
  if(!cerca.length)return
  const [x,z,r]=cerca[floor(Math.random()*cerca.length)]
  for(let i=0;i<8;i++){
   const a=Math.random()*2*PI,d=min(r*.7,1.1+Math.random()*1.6),q=alMundo(x+cos(a)*d,z+sin(a)*d,{a,giro:0,talla:1.25+.35*Math.random()})
   if(hypot(q.x-p.x,q.z-p.z)<.9||!cabe(q.x,q.z)||estorba(q))continue
   q.y=floorAt(q.x,q.z)+4.6;q.v={x:cos(a)*.35,y:0,z:sin(a)*.35,g:5}
   if(pinas.length>220)pinas.splice(pinas.findIndex(o=>o.vacia),1)
   pinas.push(q);return q
  }
 }
 const junto=(lista,p,r,vale)=>{let m=null,d=r;for(const q of lista){const k=hypot(q.x-p.x,q.z-p.z);if(k<d&&vale(q)){d=k;m=q}}return m}
 const cercaDe=q=>(p,d)=>{const a=atan2(p.x-q.x,p.z-q.z);for(let i=0;i<8;i++){const b=a+(i%2?1:-1)*Math.ceil(i/2)*.7,x=q.x+sin(b)*d,z=q.z+cos(b)*d;if(!resolve({x,z},0,.24))return [x,z]}return [p.x,p.z]}
 // Delante de una puerta no se deja nada: manda la puerta.
 let puertas=null
 const estorba=q=>(puertas||=events.filter(e=>e.puerta).flatMap(({puerta:d})=>[[d.x,d.z],[d.dx,d.dz]])).some(([x,z])=>hypot(q.x-x,q.z-z)<1.75)
 function despejarPuertas(){
  for(const l of [pinas,piedras])for(let i=l.length-1;i>=0;i--)if(estorba(l[i]))l.splice(i,1)
  sucio=true
 }
 let aqui={x:0,z:0}
 const coger={x:-99,z:-99,r:1.3,label:'Coger la piña',type:'pina',altura:.36,prio:-.15,permite:()=>!!coger.cual,pasos:()=>[cercaDe(coger.cual)(aqui,.36)]}
 const partir={x:-99,z:-99,r:1.55,label:'Partir los piñones',type:'partir',altura:.42,prio:-.1,permite:()=>!!partir.cual&&bolsa()[0]>0,pasos:()=>[cercaDe(partir.cual)(aqui,.44)]}
 function buscar(p){
  aqui=p;if(!puertas)despejarPuertas()
  coger.cual=junto(pinas,p,1.3,q=>!q.vacia&&!q.v&&!q.mano);partir.cual=junto(piedras,p,1.55,()=>true)
  for(const e of [coger,partir])if(e.cual){e.x=e.cual.x;e.z=e.cual.z}
 }
 // ——— Las dos faenas ———
 // Cada una dice dónde van las manos, vistas desde los pies de Anahí.
 function nueva(e,p){
  const q=e.cual,dist=clip2(hypot(q.x-p.x,q.z-p.z),.28,.5)
  return e.type==='pina'?{tipo:'pina',que:q,z:dist,t:0,agacha:0,inclina:0,nuca:0,sacude:0,n:5+floor(5.99*azarDe(q.x*3,q.z)),caidos:0}
   :{tipo:'partir',que:q,z:dist,t:0,f:0,fase:'baja',agacha:0,inclina:0,nuca:0,alza:.12,flojos:0,quedan:min(TANDA,bolsa()[0]),hechos:0,onda:0,fuerza:0,izq:0,boca:0}
 }
 const clip2=(x,a,b)=>max(a,min(b,x))
 function mano(q,s){
  if(q.tipo==='pina'){
   const baja=suave(q.t/.42)*(1-suave((q.t-.62)/.42)),alto=suave((q.t-.66)/.42)*(1-suave((q.t-2.42)/.4))
   if(s<0)return {k:max(baja,alto),x:mix(-.03,-.052,alto),y:mix(.155,.735+.045*q.sacude,alto),z:mix(q.z-.03,.262,alto),rx:mix(-.75,-1.2,alto),ry:mix(0,.35,alto),forma:q.t>.5?'vaso':'abierta',fuera:.8}
   return {k:max(.0,alto),x:.045,y:.585,z:.262,rx:-1.35,ry:-.35,rz:1.45,forma:'cuenco',fuera:.9}
  }
  const alto=suave(q.t/.4)*(q.fase==='sube'?1-suave(q.f/.3):1)
  if(s<0)return {k:alto*(1-.0*q.boca),x:-.03,y:YUNQUE+.085+.27*q.alza,z:q.z-.075-.07*q.alza,rx:-1.02+.42*q.alza,ry:.12,forma:'vaso',fuera:1}
  const lleva=q.izq
  return {k:alto,x:mix(.075,.19,lleva),y:mix(YUNQUE+.055,.30,lleva),z:mix(q.z-.085,.12,lleva),rx:-1.0,ry:-.55,forma:'pinza',fuera:1,boca:q.boca}
 }
 const canta=(k,q,v)=>sonar(k,{x:q.x,z:q.z},v)
 function deLocal(p,rumbo,x,y,z){const c=cos(rumbo),s=sin(rumbo);return [p.x+c*x+s*z,p.y+y,p.z+c*z-s*x]}
 function avanzarPina(q,dt,p,rumbo){
  const a=q.t;q.t+=dt
  q.agacha=.86*suave(q.t/.42)*(1-suave((q.t-.62)/.46));q.inclina=.75*q.agacha;q.nuca=.32*suave((q.t-.8)/.3)*(1-suave((q.t-2.4)/.3))
  if(a<.52&&q.t>=.52){q.que.mano=q.tiene=true;sucio=true;canta('pinaCoge',q.que)}
  const s=q.t-1.16
  q.sacude=s>0&&s<1.12?sin(s*PI*2*4.5)*suave(s/.12)*(1-suave((s-.98)/.14)):0
  if(s>0&&s<1.12&&floor(s*4.5)!==floor((s-dt)*4.5))canta('pinaSacude',q.que)
  while(q.caidos<q.n&&s>.12+q.caidos*.92/q.n){
   q.caidos++;const [x,y,z]=deLocal(p,rumbo,-.02+.05*Math.random(),.70,.30+.04*Math.random())
   suelta('nuez',x,y,z,0,-.2,0,{suelo:p.y+.585+.006*q.caidos*.6,vida:1.05-(s-.12),w:8})
  }
  if(!q.cuenta&&s>1.16){
   q.cuenta=true;const b=bolsa(),n=min(q.n,BOLSA-b[0]);b[0]+=n;save();avisar('saca',n,b)
  }
  if(q.tiene&&q.t>2.5){
   // La piña ya vacía vuelve al suelo.
   const [x,y,z]=deLocal(p,rumbo,-.08,.66,.34),o=q.que
   Object.assign(o,{x,y,z,mano:false,vacia:true,giro:.6,a:rumbo,v:{x:sin(rumbo)*.9-cos(rumbo)*.5,y:.7,z:cos(rumbo)*.9+sin(rumbo)*.5,g:9}});q.tiene=false;sucio=true
  }
  return q.t>2.95
 }
 function abrir(q,p,rumbo){
  const que=golpeDe(q.cae,q.flojos),[x,y,z]=deLocal(p,rumbo,.0,YUNQUE+.012,q.z)
  if(que==='toca'){q.flojos++;q.salto=.16;canta('pinonToc',q.que,.5+q.cae);return}
  const b=bolsa();b[0]--;q.quedan--;q.flojos=0;q.hay=false
  for(let i=0;i<(que==='chafa'?6:4);i++){const a=i*1.7+Math.random();suelta('cascara',x,y+.01,z,cos(a)*(.4+.5*q.cae),.9+Math.random()*.9,sin(a)*(.4+.5*q.cae),{talla:que==='chafa'?1.1:1.7,suelo:hypot(cos(a),sin(a))&&i%3===0?y:p.y+.03})}
  if(que==='parte'){q.hechos++;q.blanco={x,y,z,t:0};canta('pinonCrac',q.que)}
  else{for(let i=0;i<4;i++)suelta('blanco',x,y,z,cos(i*1.6)*.3,.5,sin(i*1.6)*.3,{talla:.8,suelo:y});q.susto=1;canta('pinonChafa',q.que)}
  avisar(que,q,b);save()
 }
 function pasa(q,f){q.fase=f;q.f=0}
 function avanzarPartir(q,dt,p,rumbo){
  q.t+=dt;q.f+=dt;q.susto=max(0,(q.susto||0)-dt*3);q.salto=max(0,(q.salto||0)-dt)
  const F=q.fase,quiere=F==='sube'?0:F==='come'?.55:1
  q.agacha+=(quiere-q.agacha)*(1-exp(-dt*9));q.inclina+=((F==='come'?.12:F==='sube'?0:.60)-q.inclina)*(1-exp(-dt*9));q.nuca+=((F==='come'||F==='sube'?0:.10)-q.nuca)*(1-exp(-dt*9))
  q.espera=F==='espera'
  if(F==='baja'){if(!q.que.usa&&q.t>.42){q.que.usa=true;sucio=true;canta('pinonToc',q.que,.3)}if(q.t>.75)pasa(q,'pone')}
  else if(F==='pone'){
   q.izq=q.f<.24?suave(q.f/.24):1-suave((q.f-.24)/.26);q.alza+=(.12-q.alza)*(1-exp(-dt*10))
   if(q.f>.46&&!q.hay){q.hay=true;canta('pinonToc',q.que,.18)}
   if(q.f>.56){q.izq=0;q.onda=0;pasa(q,'espera')}
  }else if(F==='espera'){
   // El canto sube y baja; cada piñón, un poco más deprisa.
   q.onda+=dt*(3.5+.17*q.hechos);q.alza=.12+.88*(.5-.5*cos(q.onda))
   q.fuerza=.5-.5*cos(q.onda)
  }else if(F==='golpe'){
   q.alza=max(0,q.alza-dt*(7+q.cae*5))
   if(q.alza<=.0){
    abrir(q,p,rumbo);pasa(q,q.hay?'rebota':'abre')
   }
  }else if(F==='rebota'){q.alza=.12*suave(q.f/.16);if(q.f>.2){q.onda=0;pasa(q,'espera')}}
  else if(F==='abre'){
   q.alza=.14*suave(q.f/.2)
   if(q.blanco&&q.f>.3)q.blanco.t=suave((q.f-.3)/.3)
   if(q.f>.66){if(q.blanco){q.monton=(q.monton||0)+1;q.blanco=null}pasa(q,q.quedan>0?'pone':q.hechos?'come':'sube')}
  }else if(F==='come'){
   // Un puñado, a la boca en dos veces.
   const u=q.f%.95,v=floor(q.f/.95)
   if(q.f<1.9){q.izq=0;q.boca=suave((u-.16)/.26)*(1-suave((u-.60)/.28));if(u>.44&&q.bocado!==v){q.bocado=v;q.monton=v?0:floor(q.monton/2);canta('pinonCome',q.que)}}
   else{q.boca=0;const b=bolsa();b[1]+=q.hechos;save();avisar('come',q,b);q.comido=true;pasa(q,'sube')}
  }else if(F==='sube'&&q.f>.42)return true
  return false
 }
 function golpear(q){
  if(!q||q.fase!=='espera'||q.f<.07)return false
  q.cae=q.fuerza;pasa(q,'golpe');canta('pinonAire',q.que);return true
 }
 const enMano={pina:new T.Mesh(gPina,material),canto:new T.Mesh(gCanto,material)}
 for(const m of Object.values(enMano)){m.visible=false;m.castShadow=true;m.frustumCulled=false;muneca.add(m)}
 enMano.pina.position.set(-.008,-.125,.052);enMano.pina.rotation.set(.5,0,.2)
 enMano.canto.position.set(-.002,-.088,.050);enMano.canto.scale.set(.145,.105,.12)
 // Devuelve cierto cuando la faena ha terminado.
 function avanzar(dt,q,p,rumbo,{pasea,quieto}){
  if(vieja&&vieja!==q){
   // Se ha ido a medias: la piña cae donde está y el canto vuelve a su sitio.
   const v=vieja
   if(v.tipo==='pina'&&v.tiene)Object.assign(v.que,{x:p.x+sin(rumbo)*.35,z:p.z+cos(rumbo)*.35,y:p.y+.55,mano:false,vacia:!!v.cuenta,giro:.4,v:{x:0,y:0,z:0,g:4}})
   if(v.tipo==='partir'){v.que.usa=false;if(v.hechos&&!v.comido){bolsa()[1]+=v.hechos;save()}}
   vieja=null;sucio=true
  }
  let fin=false
  if(q&&dt>0){
   vieja=q;fin=q.tipo==='pina'?avanzarPina(q,dt,p,rumbo):avanzarPartir(q,dt,p,rumbo)
  }
  enMano.pina.visible=!!q?.tiene;if(q?.tiene)enMano.pina.scale.setScalar(q.que.talla*.86)
  enMano.canto.visible=q?.tipo==='partir'&&!!q.que.usa&&q.fase!=='sube'
  if(q?.tipo==='partir'&&q.fase==='sube'&&q.que.usa){q.que.usa=false;sucio=true}
  if(pasea&&dt>0&&grosor(p.x,p.z)>.012){vivo+=dt;if(vivo>cae){vivo=0;cae=38+Math.random()*55;desprender(p,rumbo)}}
  rodar(dt)
  if(sucio||hypot(p.x-px,p.z-pz)>1.6)pintar(p)
  trocitos(dt)
  if(q?.tipo==='partir'){
   // El piñón sobre la piedra, el recién abierto y el montoncito de los buenos.
   const pon=(g,x,y,z,t,r=0)=>{const m=bits[g],i=m.count;if(i>=m.instanceMatrix.count)return;const [X,Y,Z]=deLocal(p,rumbo,x,y,z);Q.setFromEuler(E.set(r,rumbo+r*2,0));m.setMatrixAt(i,M.compose(P.set(X,Y,Z),Q,S.setScalar(t)));m.count=i+1;m.instanceMatrix.needsUpdate=true}
   const h=YUNQUE+.004
   if(q.hay)pon('nuez',.004,h+.07*sin(clip(q.salto/.16)*PI)*(q.salto>0?1:0),q.z,1.95,q.flojos*1.3)
   if(q.blanco)pon('blanco',mix(0,.125,q.blanco.t),h+.09*sin(PI*q.blanco.t),mix(q.z,q.z+.02,q.blanco.t),1.95,q.blanco.t*5)
   for(let i=0;i<(q.monton||0);i++)pon('blanco',.125+.022*cos(i*2.4)*(i?1:0),h+.012*floor(i/4),q.z+.02+.022*sin(i*2.4)*(i?1:0),1.95,i*1.9)
  }
  return fin
 }
 return {avanzar,buscar,nueva,mano,golpear,coger,partir,pinas,piedras,desprender,bolsa,get piezas(){return piezas.length}}
}
