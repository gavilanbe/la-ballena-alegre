import * as T from 'three'

// Ejes locales de la cabeza. Las facciones y la piel se apoyan en
// la misma superficie incluso al ladear la cabeza o cambiar de gesto.
const {sin,cos,PI,exp,sqrt,max,min,abs,pow}=Math
const limitar=t=>min(1,max(0,t))
const paso=t=>{t=limitar(t);return t*t*(3-2*t)}
const campana=x=>exp(-x*x)
export const piel=0xf3a67a
const colorPiel=new T.Color(piel),base=new T.Color(0x19151e),reflejo=new T.Color(0x61424a)
const nuca=new T.Color(0x1b141e),punta=new T.Color(0x38212a)
function radio(y){
 const j=paso((-y-.06)/.18)
 return .264*(1-.154*j)*sqrt(max(.00001,1-((y-.009)/.281)**2))
}
export function superficie(x,y){
 const h=x/radio(y),p=max(.00001,1-abs(h)**2.23)
 const mejilla=.007*campana((abs(x)-.139)/.064)*campana((y+.064)/.052)
 const nariz=(.012*campana((y+.021)/.054)+.021*campana((y+.056)/.02))*campana(x/.027)
 const menton=.016*paso((-y-.082)/.157)
 return menton+.251*sqrt(max(.0001,1-((y-.009)/.281)**2))*pow(p,.47)+mejilla+nariz
}

// Superficies con tintes por vértice, unidas al resto del personaje por build().
function superficieMalla(nx,ny,muestra){
 const pos=[],rgb=[],ix=[],tono=new T.Color()
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const k=pos.length/3,pt=muestra(i/nx,j/ny,tono)
  pos.push(...pt);rgb.push(tono.r,tono.g,tono.b)
  if(i<nx&&j<ny)ix.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)
 }
 const g=new T.BufferGeometry()
 g.setIndex(ix)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals()
 return g
}
function tinte(c,a,v,w=0){
 const hebra=.48+.31*cos(a*17+.52*sin(v*8))+.16*cos(a*39-.9*v)+.05*cos(a*75)
 const seda=campana((v-.52+.064*sin(a*4.3)+.038*sin(a*8))/.102)
 c.copy(base).lerp(reflejo,.038+.139*hebra+.33*seda*hebra+w)
}

export function caraAnahi({add,ball,wire}){
 const mejillas=new T.Color(0xf47662),labio=new T.Color(0xc15a4e)
 add(superficieMalla(80,48,(u,v,c)=>{
  const a=2*PI*(u-.5),y=.009+.281*sin(PI*(v-.5)),x=radio(y)*sin(a)
  const z=cos(a)>0?superficie(x,y):.241*cos(a)*cos(PI*(v-.5))+.016*paso((-y-.082)/.157)
  const rubor=campana((abs(x)-.148)/.058)*campana((y+.071)/.031)
  const puente=campana(x/.026)*campana((y+.056)/.021)
  const hoyuelo=campana((abs(x)-.083)/.011)*campana((y+.117)/.011)
  const frente=paso(cos(a)*2)
  c.copy(colorPiel).lerp(mejillas,frente*(rubor*.58+puente*.6)).lerp(labio,frente*.41*hoyuelo)
  c.multiplyScalar(1-.12*paso((y-.051)/.046)*frente-.057*paso((-y-.16)/.094))
  return [x,y,z]
 }),piel,0,0,0)
 for(const s of [-1,1]){
  ball(piel,.255*s,-.056,.054,.04,.055,.033,0,.24*s,-.09*s,16)
  ball(0xe38661,.268*s,-.055,.079,.016,.027,.009,0,.39*s,-.16*s)
  ball(0xf9bd94,.254*s,-.061,.079,.011,.021,.01,0,.24*s,.05)
  ball(0xffb042,.265*s,-.099,.078,.0115)
  ball(0xffedb5,.263*s,-.095,.087,.0051)
  ball(0xb65a47,.0162*s,-.066,.262,.0063,.0026,.0042,-.12,.29*s,-.24*s)
 }
 // Casquete continuo. Las sienes bajan hasta el nacimiento de las orejas.
 add(superficieMalla(76,19,(u,v,c)=>{
  const a=PI*(u*2-1),k=abs(a)
  const borde=.417-.45*paso((k-.76)/.584)-.69*paso((k-1.42)/.76)
  const phi=borde+v*(PI/2-borde)
  const onda=.0028*sin(17*a+.7*v)+.0017*cos(28*a-1.3*v)
  const x=(.294+onda)*sin(a)*cos(phi)+.023*v*v
  const y=.019+.313*sin(phi)-.006*v*v*campana((a-.16)/.112)
  const z=-.029+(.304+onda)*cos(a)*cos(phi)
  tinte(c,a,v)
  return [x,y,z]
 }),0,0,0,0)
 // Una línea interior da continuidad al flequillo aun a contraluz.
 // Los grupos grandes se solapan un poco. Entre ellos caen hebras finas.
 const corte=a=>.083-.008*a-.006*a*a+.004*sin(a*8+.4)
 add(superficieMalla(60,9,(u,v,c)=>{
  const a=(u-.5)*2.12,phi=Math.asin((corte(a)-.013)/.313)+.89*v
  c.copy(base).lerp(nuca,.38)
  return [.288*sin(a)*cos(phi),.019+.313*sin(phi),-.027+.304*cos(a)*cos(phi)]
 }),0,0,0,0)
 const grupos=[-1.09,-.865,-.787,-.542,-.33,-.267,-.012,.094,.343,.524,.595,.874,1.076]
 for(let j=0;j<grupos.length-1;j++){
  const ancho=grupos[j+1]-grupos[j],fino=ancho<.12
  add(superficieMalla(fino?5:10,18,(u,v,c)=>{
   const w=u*2-1,solape=.013+.022*v
   const a0=grupos[j]+ancho*u+w*solape
   const a=a0+(.131-a0)*v*v*.67+.019*sin(v*4.2+j*.25)
   const punta=.0032*w**4+.0017*w*cos(j*2.7)+(fino?-.0035:.002*cos(j*1.7))
   const phi0=Math.asin((corte(a0)+punta-.019)/.313)
   const phi=phi0+(1.49-phi0)*v**1.34
   const r=.303+(.022*campana((v-.14)/.32)+.006*(1-w*w)+.002*cos(j*1.78)
     +(fino?.005:0)-.018*campana(v/.056)+.0018*sin(56*a0+v))*(1-paso((v-.5)/.42))
   tinte(c,a0+.023*sin(j+v),v+.284,.028*(1-w*w)+.015*cos(j*2.35))
   c.lerp(reflejo,.122*campana((v-.217+.039*sin(a*4))/.061)*(.6+.4*cos(59*a)))
   c.multiplyScalar(.87+.13*paso((1-abs(w))/.32))
   return [sin(a)*cos(phi)*(r-.017)+.014*v*v,.019+.313*sin(phi)+.005*sin(v*PI),-.028+r*cos(a)*cos(phi)]
  }),0,0,0,0)
 }

 // Nacimiento de las sienes, por encima de las orejas.
 for(const s of [-1,1]){
  add(superficieMalla(12,13,(u,v,c)=>{
   const a=2*PI*u,y=-.016+.231*v
   const ancho=paso(v/.34)*paso((1-v)/.41)
   const x=s*(.247-.096*v**3)+.025*ancho*sin(a)
   const z=.139+.039*cos(a)*ancho-.044*v*v
   tinte(c,a*.11,v-.23,.036)
   return [x,y,z]
  }),0,0,0,0)
 }
}
export function sien({add},s){
 add(superficieMalla(11,14,(u,v,c)=>{
  const a=2*PI*u,t=1-v
  const ancho=paso((v+.04)/.5)*(.74+.26*v)*paso((t+.04)/.21)
  const x=s*(.006+.012*sin(t*4.4)-.016*v*v)+.023*ancho*sin(a)
  const z=-.028+.03*sin(t*3.1)+.012*t+.034*ancho*cos(a)
  tinte(c,a*.114,v-.25,.015)
  return [x,-.231*t+.09,z]
 }),0,0,0,0)
}

// El centro reposa sobre la solapa. Los laterales, más largos, rodean la
// cantimplora y los hombros. Las tres zonas comparten el nacimiento del pelo.
const ancho=120,alto=28
export function melena({add}){
 function punto(l,t,c){
  const k=paso((t-.18)/.77),puntaLibre=paso((t-.7)/.3)
  const lado=abs(l),lateral=paso((lado-.213)/.356)
  const a=PI+l*(1.69-.185*k)
  const hebra=sin(l*45+.47*t+.18*cos(l*5))
  const valle=campana((lado-.392-.026*sin(3*t))/.038)
  const relieve=.0031*hebra+.0016*cos(l*107-t*.8)-.01*valle*k+.006*cos(14*l+t)*k
  tinte(c,l*1.7,t+.13,.023*hebra)
  c.lerp(nuca,.11).lerp(punta,.36*k).multiplyScalar(.93+.122*hebra+.05*sin(108*l)-.26*valle*k)
  if(t<0){
   const phi=-t*2.347,f=cos(phi)
   return [.023*(1-f)+(.302+relieve)*sin(a)*f,.019+.317*sin(phi),-.029+(.314+relieve)*cos(a)*f]
  }
  const caida=.397+.086*paso((lado+.006)/.915)+.011*sin(l*12.3)+.007*cos(l*16.1)-.013*valle
  const y=.019-t*caida-puntaLibre*(.005*hebra+.008*pow(.5+.5*sin(l*72+.35),2)+.026)
  const r=.302+.003*t*sin(l*17+t*4)+relieve-.048*k-.017*puntaLibre
  const x=sin(a)*r+.006*t*sin(l*11+t*4)+.003*t*t
  const z=-.029+(.314+relieve-.054*t*t)*cos(a)-.082*k-.014*lateral*k-.005*sin(PI*t)+.014*puntaLibre
  return [x,y,z]
 }
 add(superficieMalla(ancho,alto,(u,v,c)=>punto(2*u-1,1-v*alto/18,c)),0,0,0,0)
 // Dos mechones en relieve a cada lado comparten la misma malla y material.
 for(const s of [-1,1])for(const fino of [false,true]){
  add(superficieMalla(10,18,(u,v,c)=>{
   const a=2*PI*u,t=1-v,onda=sin(PI*t)
   const f=paso(v/.31)*paso(t/.24)
   const l=s*((fino?.702:.46)+.085*onda+.029*sin(4*t+s))
   const [x,y,z]=punto(l,t*1.21-.21,c)
   const w=(fino?.017:.031)*f
   c.lerp(reflejo,.121+.051*sin(3*a+2*t)).multiplyScalar(.93+.17*cos(a))
   return [x+w*sin(a)+s*(.011*onda-.013*(1-f)),y-.025*t*t,z-w*.63*cos(a)-.009*f+.014*(1-f)]
  }),0,0,0,0)
 }
}

const signado=x=>min(1,max(-1,x))
// Muelles amortiguados en tres bandas. Cada nivel tiene su frecuencia propia
// y mezcla con su vecino, sin trocear la superficie ni girar la raíz.
export function movimientoPelo(mesh,cabeza,pack,bidon,brazos){
 const g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position
 const base=p.array.slice(),m=new T.Matrix4(),v=new T.Vector3(),punto=new T.Vector3()
 const normales=g.attributes.normal,n0=normales.array.slice()
 normales.setUsage(T.DynamicDrawUsage)
 p.setUsage(T.DynamicDrawUsage)
 g.boundingSphere=new T.Sphere(new T.Vector3(0,-.22,-.19),.8)
 const capas=Array.from({length:3},(_,b)=>Array.from({length:13},(_,i)=>({
   x:0,v:0,z:0,w:0,y:0,u:0,f:31-[16,21,19][b]*i/12
 })))
 const pesos=[]
 for(let i=0;i<p.count;i++){
  const j=i*3,x=base[j],y=base[j+1]
  if(y>=-.011)continue
  const extra=i>=(ancho+1)*(alto+1)
  const l=extra?1:abs(2*(i%(ancho+1))/ancho-1)
  const k=limitar((-y-.011)/(.363+.11*paso((l-.23)/.33)))
  const fila=Math.round(k*12),lado=x>0?1:-1
  pesos.push({j,k:k*k,f:paso((k-.053)/.85),s:lado,w:extra?1:paso((l-.23)/.389),
   a:capas[0][fila],b:capas[x>0?1:2][fila],extra})
 }
 const zonas=[]
 for(const {arm,fore} of brazos){
  zonas.push({arm,fore,a:new T.Vector3(),b:new T.Vector3()})
 }
 let fase=0,separacion=0,oculta=false
 function reset(){
  fase=separacion=0
  for(const grupo of capas)for(const c of grupo)c.x=c.v=c.z=c.w=c.y=c.u=0
 }
 function update(t,dt,state){
  if(!mesh.visible){
   if(!oculta)reset()
   oculta=true
   return
  }
  oculta=false
  const avance=min(1,(state.speed||0)/5),brisa=state.bike?avance*.93:avance*.64
  const giro=signado((state.turn||0)*.33),salto=signado((state.vy||0)*.145)
  const arranque=signado((state.accel||0)*.081),golpe=min(1,state.land||0)
  fase=(fase+(state.walked||0)*5.03)%(PI*2)
  separacion+=(.024*abs(giro)+.012*avance-separacion)*(1-exp(-13*dt))
  const n=max(1,Math.ceil(dt*120)),d=dt/n
  for(let b=0;b<3;b++){
   const s=b===2?-1:b
   const cx=.005*sin(t*1.94+s*.55)+.021*avance*sin(fase-.53*s)-giro*(b?.084:.057)
   const cz=.062*brisa+.026*abs(salto)+.004*sin(t*2.52+s)+arranque*.028
   const cy=.019*brisa+.008*avance*sin(2*fase-.7*s)-.027*salto+.013*abs(giro)
   for(const c of capas[b]){
    const f=c.f
    c.u-=(b?.48:.31)*golpe
    for(let j=0;j<n;j++){
     c.v+=d*(f*f*(cx-c.x)-1.44*f*c.v);c.x+=d*c.v
     c.w+=d*(f*f*(cz-c.z)-1.39*f*c.w);c.z+=d*c.w
     c.u+=d*(f*f*(cy-c.y)-1.25*f*c.u);c.y+=d*c.u
    }
   }
  }
  // Trabajar en coordenadas del torso. Las cápsulas siguen a los brazos
  // incluso al saludar y en el manillar. La solapa sigue el giro de la carga.
  for(const {arm,fore,a,b} of zonas){
   a.copy(fore.position).applyQuaternion(arm.quaternion)
   b.set(0,-.145,0).applyQuaternion(fore.quaternion).applyQuaternion(arm.quaternion)
  }
  const h=cabeza.position,o=pack.position
  const a=m.makeRotationFromQuaternion(cabeza.quaternion).elements
  punto.copy(bidon.position).applyQuaternion(pack.quaternion).add(o)
  const solapa=v.set(0,0,-.18).applyQuaternion(pack.quaternion).add(o)
  const torcer=sin(pack.rotation.y),inclinar=sin(pack.rotation.x)
  for(let i=0;i<pesos.length;i++){
   const meta=pesos[i],{j,k,f,s,w,a:c,b}=meta,x=base[j],y=base[j+1],z=base[j+2]
   const dx=c.x+w*(b.x-c.x),dy=c.y+w*(b.y-c.y),dz=c.z+w*(b.z-c.z)
   const abrir=s*w*(separacion+(meta.extra?.014*sin(t*2.3+s):0))
   let X=h.x+x+(1-f)*(x*a[0]+y*a[4]+z*a[8]-x)+k*(dx+abrir)
   let Y=h.y+y+(1-f)*(x*a[1]+y*a[5]+z*a[9]-y)+k*(dy+.16*abs(dx))
   let Z=h.z+z+(1-f)*(x*a[2]+y*a[6]+z*a[10]-z)-k*dz
   if(Y<.573){
    if(pack.visible){
     const u=paso((.222-abs(X))/.072)*paso((o.y+.134-Y)/.095)
     Z=min(Z,.16-.282*paso((.573-Y)/.134)+(solapa.z-.022+X*torcer+(Y-solapa.y)*inclinar+.122)*u)
     const botella=paso((.099-abs(X-punto.x))/.048)*paso((punto.y+.21-Y)/.075)
     Z=min(Z,.16-.282*paso((.573-Y)/.134)+(punto.z-.066+.122)*botella)
    }
    const zona=zonas[X>0?1:0],{arm,a:r,b:q}=zona
    let x0=arm.position.x,y0=arm.position.y,z0=arm.position.z
    for(let k=0;k<2;k++){
     const l=k?q:r
     const u=limitar(((X-x0)*l.x+(Y-y0)*l.y+(Z-z0)*l.z)/(k?.021025:.036864))
     const xx=X-x0-l.x*u,yy=Y-y0-l.y*u
     const radio=k?.064:.098-.032*paso((u-.5)/.37)
     const r2=radio*radio-xx*xx-yy*yy
     if(r2>0&&Z<z0+l.z*u)Z=min(Z,z0+l.z*u-sqrt(r2))
     x0+=l.x;y0+=l.y;z0+=l.z
    }
   }
   X-=h.x;Y-=h.y;Z-=h.z
   p.array[j]=a[0]*X+a[1]*Y+a[2]*Z
   p.array[j+1]=a[4]*X+a[5]*Y+a[6]*Z
   p.array[j+2]=a[8]*X+a[9]*Y+a[10]*Z
   // El reflejo de las puntas acompaña al torso al volver la cabeza.
   const nx=n0[j],ny=n0[j+1],nz=n0[j+2]
   normales.array[j]=nx+f*(a[0]*nx+a[1]*ny+a[2]*nz-nx)
   normales.array[j+1]=ny+f*(a[4]*nx+a[5]*ny+a[6]*nz-ny)
   normales.array[j+2]=nz+f*(a[8]*nx+a[9]*ny+a[10]*nz-nz)
  }
  p.needsUpdate=normales.needsUpdate=true
 }
 return {reset,update}
}
