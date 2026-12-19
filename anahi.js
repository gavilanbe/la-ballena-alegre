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
 // Flequillo de borde recto con mechones desiguales y pequeñas aberturas.
 add(superficieMalla(40,8,(u,v,c)=>{
  const a=(u-.5)*2.051,phi=.31+.76*v
  c.copy(base)
  return [.288*sin(a)*cos(phi),.019+.313*sin(phi),-.028+.303*cos(a)*cos(phi)]
 }),0,0,0,0)
 const cortes=[-1.066,-.893,-.715,-.586,-.399,-.251,-.06,.051,.157,.346,.534,.719,.883,1.067]
 const largos=[.016,.005,-.004,.003,.001,-.002,.007,.004,-.003,.003,0,.009,.021]
 for(let j=0;j<cortes.length-1;j++){
  add(superficieMalla(6,14,(u,v,c)=>{
   const w=u*2-1,f=1-v
   const a0=cortes[j]+(cortes[j+1]-cortes[j])*(u+.049*w*v+.019*w)
   const a=a0+(.151-a0)*v*v*.68+.013*sin(j*1.1)*f*f
   const y0=.082+largos[j]*.66-.009*a0*a0+.0037*pow(abs(w),4)-.009*a0+.002*sin(j)*w
   const arriba=v**1.21
   const phi=Math.asin((y0-.019)/.313)*(1-arriba)+arriba*1.48
   const d=(.004+.005*(1-w*w)+.003*cos(j*3.1))*(1-paso((v-.5)/.5))
   const r=.304+.016*campana((v-.16)/.3)+d-.022*campana(v/.043)+.006*f
   tinte(c,a0+.06*sin(j+v),v+.267,.047*(1-w*w)+.029*cos(j*2.35))
   c.multiplyScalar(.82+.18*paso((1-abs(w))/.37))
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

// La silueta continúa sin huecos de la coronilla a la nuca. La parte baja
// se abre al tocar la mochila. Las puntas rompen el borde a distintas alturas.
export function melena({add}){
 add(superficieMalla(104,25,(u,v,c)=>{
   const l=u*2-1,t=(1-v)*25/15-10/15,k=paso((t-.18)/.77),b=paso((t-.72)/.28)
   const lado=abs(l),centro=campana(l/.52)
   const a=PI+l*(1.69+.043*max(t,0))
   const mecha=sin(l*45+.47*t+.18*cos(l*5))
   const relieve=.0038*mecha+.0016*cos(l*107-t*.8)
   // Continuar la curva hasta el remolino evita un escalón en la nuca.
   if(t<0){
    const phi=-t*2.347
    const f=cos(phi)
    tinte(c,l*1.7,t+.13,.023*mecha)
    c.lerp(nuca,.11).multiplyScalar(.91+.14*mecha+.054*sin(108*l))
    return [.023*(1-f)+(.302+relieve)*sin(a)*f,.019+.317*sin(phi),-.029+(.314+relieve)*cos(a)*f]
   }
   const final=.485+.015*sin(l*12.3)+.008*cos(l*17.27)-.069*centro-.012*lado
   const y=.019-t*final-b*(.009*mecha+.008*pow(.5+.5*sin(l*85+.35),2)+.033)
   const r=.302+.003*t*sin(l*17+t*4)+relieve-.058*k-.014*b
   const x=sin(a)*r+.006*t*sin(l*11+t*4)+.007*t*t
   const z=-.029+(.314+relieve-.041*t*t)*cos(a)-.119*k-.006*sin(PI*t)+.021*b
   tinte(c,l*1.7,t+.13,.023*mecha)
   c.lerp(nuca,.11).lerp(punta,.27*k).multiplyScalar(.91+.14*mecha+.054*sin(108*l))
   return [x,y,z]
 }),0,0,0,0)
}


// Se conserva la raíz en el espacio de la cabeza y se lleva la parte baja
// al del torso. Cada fila amortigua el giro antes de transmitirlo a la siguiente.
export function movimientoPelo(mesh,cabeza){
 const g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position
 const base=p.array.slice(),m=new T.Matrix4(),q=new T.Quaternion()
 p.setUsage(T.DynamicDrawUsage)
 g.boundingSphere=new T.Sphere(new T.Vector3(0,-.22,-.19),.72)
 const capas=Array.from({length:13},()=>({x:0,v:0,z:0,w:0}))
 let fase=0
 function reset(){fase=0;for(const c of capas)c.x=c.v=c.z=c.w=0}
 function update(t,dt,state){
  if(!mesh.visible)return
  const avance=min(1,(state.speed||0)/5),brisa=state.bike?avance*.76:avance*.41
  const giro=max(-1,min(1,(state.turn||0)*.39)),salto=max(-1,min(1,(state.vy||0)*.145))
  fase=(fase+(state.walked||0)*5.03)%(PI*2)
  const cx=.007*sin(t*1.94)+.025*avance*sin(fase)-giro*.09
  const cz=.062*brisa+.019*abs(salto)+.0035*sin(t*2.52)
  const n=max(1,Math.ceil(dt*70))
  for(let i=0;i<13;i++){
   const k=i/12,c=capas[i],f=27-16*k,d=dt/n
   for(let j=0;j<n;j++){
    c.v+=d*(f*f*(cx-c.x)-1.51*f*c.v);c.x+=d*c.v
    c.w+=d*(f*f*(cz-c.z)-1.56*f*c.w);c.z+=d*c.w
   }
  }
  m.makeRotationFromQuaternion(q.copy(cabeza.quaternion).invert())
  const a=m.elements
  for(let i=0;i<p.count;i++){
   const j=i*3,x=base[j],y=base[j+1],z=base[j+2]
   const k=limitar((-y+.006)/.49),s=k*k,f=paso((k-.13)/.8)*.89,c=capas[Math.round(k*12)]
   p.array[j]=x+f*(x*a[0]+y*a[4]+z*a[8]-x)+s*c.x
   p.array[j+1]=y+f*(x*a[1]+y*a[5]+z*a[9]-y)+s*(abs(c.x)*.18+c.z*.46)
   p.array[j+2]=z+f*(x*a[2]+y*a[6]+z*a[10]-z)-s*c.z
  }
  p.needsUpdate=true
 }
 return {reset,update}
}
