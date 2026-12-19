import * as T from 'three'
import {escalonar} from './detalle.js'

// Recuerdo de un campista. En la captura, los pies caen junto al cruce de
// juntas x=223,60 z=372,10, entre la palmera y el primer paso del murete.
// El diámetro, la especie de pino y el perfil de la rotura son interpretados.
export const tocon={x:223.51,z:372,y:.113,r:.372,asiento:.466,rumbo:-.72}
export function crearTocon(scene){
 const {sin,cos,PI,max,min,exp,floor}=Math, tau=2*PI
 const vertices=[],colores=[],indices=[],piezas=[]
 // Semilla local para no cambiar el pinar ni el reparto del resto del camping.
 let semilla=7131
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 const elige=a=>a[floor(azar()*a.length)]
 const tono=(c,b=1)=>new T.Color(c).multiplyScalar(b)
 const pieza=()=>piezas.push(indices.length)
 const punto=(p,c)=>{vertices.push(...p);colores.push(c.r,c.g,c.b);return vertices.length/3-1}
 function cara(a,b,c,d,color,luz=1,arriba=luz){
  const m=tono(color,luz),n=tono(color,arriba)
  const i=punto(a,m),j=punto(b,m),k=punto(c,n)
  indices.push(i,j,k)
  if(d)indices.push(i,k,punto(d,n))
 }
 const suma=(p,q,f=1)=>p.map((v,i)=>v+f*q[i])
 const interpolar=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f)
 const radial=(a,r,h)=>[r*sin(a),h,r*cos(a)]
 const angulo=(a,b)=>Math.atan2(sin(a-b),cos(a-b))
 const pico=(a,b,w)=>max(0,1-Math.abs(angulo(a,b))/w)
 const tallo=(a,r,y)=>[sin(a)*r+.032*y,y,cos(a)*r-.028*y]
 const N=48,da=tau/N
 const raices=[.16,1.14,2.38,3.16,4.27,5.24]
 function perfil(a,h){
  let fuerza=0
  for(const r of raices)fuerza+=pico(a,r,.49)
  return .337+.012*cos(3*a-.16)+.014*sin(5*a)+.007*cos(11*a)+.005*sin(21*a)
        +(.065+.128*fuerza)*exp(-h*8)-.024*h
 }
 // Cara rota por tracción en el lado del seto. La del paseo está gastada.
 const altura=a=>.455+.018*cos(a+.76)+.012*sin(3*a)+.008*cos(11*a)
     +pico(a,2.36,.74)*.222+pico(a,2.09,.21)*.108+pico(a,2.62,.26)*.133
     +pico(a,3.27,.39)*.131+pico(a,3.99,.27)*.064-pico(a,4.58,.22)*.072
 const puntos=Array.from({length:N},(_,i)=>{
  const a=i*da,H=altura(a)
  const fila=[-.003,.066,.173,.307,H-.036,H]
  return fila.map((h,k)=>{
   const u=a+(k>0&&k<4?.034*sin(i*.93+k*.86):0)
   return tallo(u,perfil(u,h)-(k===5?.016:0),h)
  })
 })
 const cortezas=[0x72422d,0x844a30,0x683e30,0x81533a,0x663827,0x8e5032]
 pieza()
 for(let i=0;i<N;i++){
  const p=puntos[i],q=puntos[(i+1)%N],base=elige(cortezas)
  for(let k=0;k<5;k++){
   const luz=[.36,.57,.72,.83,1.04,1.23]
   cara(p[k],q[k],q[k+1],p[k+1],k===4?0x945c37:base,luz[k],luz[k+1])
  }
 }
 // Albura y duramen con anillos descentrados que siguen el relieve de la fractura.
 const centro=[-.029,.462,.012]
 function veta(a,r){
  const borde=tallo(a,perfil(a,altura(a))-.016,altura(a))
  const f=r+.023*sin(r*PI)*sin(a*4+r*3)+.011*cos(8*a)*sin(PI*r)
  const v=interpolar(centro,borde,f)
  v[1]=.462+(borde[1]-.462)*(.11*r+.89*r**7)+.004*sin(3*a+r*7)*r
  return v
 }
 const anillos=[[.092,0xab6535],[.18,0xd18c4f],[.204,0xae6736],[.34,0xd89a5c],
  [.366,0xb9773e],[.464,0xe2a961],[.483,0xc3894b],[.589,0xe7b575],[.615,0xb87b45],
  [.7,0xe0aa66],[.723,0xc79055],[.795,0xe8b776],[.821,0xc79558],[.886,0xefc68a],
  [.908,0xc2955a],[.965,0xf1cf94],[1,0xc58a53]]
 const anillo=(a,r)=>r===0?centro:veta(a,r)
 for(let i=0;i<N;i++){
  let a=i*da,b=a+da,r=0
  for(let [s,c] of anillos){
   const f=.975+.043*sin(i*3+s*5)
   const u=anillo(a,s),v=anillo(b,s)
   cara(u,v,anillo(b,r),r?anillo(a,r):null,c,f,f+.042)
   r=s
  }
 }
 // Placas individuales de corteza, con dos biseles y surcos oscuros.
 for(let i=0;i<N;i++){
  const a=i*da,p=puntos[i],q=puntos[(i+1)%N]
  const secciones=2+floor(azar()*2),color=elige(cortezas)
  function piel(t,f,relieve){
   const u=t*4,j=min(3,floor(u)),r=u-j
   const m=interpolar(p[j],p[j+1],r),n=interpolar(q[j],q[j+1],r)
   return suma(interpolar(m,n,f),radial(a+.5*da,relieve,0))
  }
  let bajo=.05*azar()
  for(let k=0;k<secciones;k++){
   pieza()
   const alto=k===secciones-1?.94+.054*azar():(k+.69+.55*azar())/secciones
   const h=.012+.015*azar(),e=.015+.06*azar(),m=.009*azar()+.005
   const c=azar()<.68?color:elige(cortezas),f=.75+.38*azar()
   const forma=[[bajo,.2],[bajo+m*1.3,1-e],[alto-m*2,1-e],[alto,.74],[alto-m*.4,.11],[alto-m*2,e],[bajo+m,e]]
   const o=forma.map(([t,r])=>piel(t,r,.002))
   const y=forma.map(([t,r])=>piel(t*.87+.065*(alto+bajo),.13+.74*r,h))
   const nucleo=piel((alto+bajo)*.5,.51,h+.004)
   for(let j=0;j<y.length;j++){
    const l=(j+1)%y.length
    cara(o[j],o[l],y[l],y[j],c,j===2||j===3?1.36:.61,f)
    cara(y[j],y[l],nucleo,null,c,f,f+.11)
   }
   bajo=alto+m
  }
 }
 // Fisuras afinadas, que se bifurcan siguiendo la fibra.
 function grieta(a,r0,r1,ancho){
  pieza()
  let par
  for(let j=0;j<=12;j++){
   const t=j/12,r=r0+(r1-r0)*t,b=a+.046*sin(t*9)+.013*sin(t*27)
   const v=veta(b,r),w=ancho*(.065+.935*t)
   v[1]+=.004
   const borde=[suma(v,radial(b+PI/2,-w,0)),suma(v,radial(b+PI/2,w,0))]
   if(par)cara(par[0],par[1],borde[1],borde[0],0x623720)
   par=borde
  }
 }
 for(const v of [[.67,.41,.985,.005],[1.53,.61,.955,.003],[4.61,.15,.99,.009],[4.88,.43,.885,.003],[5.53,.4,.958,.005],[3.58,.52,.9,.004]])grieta(...v)
 // Astillas partidas, de distinta sección. Se integran en la cresta del tronco.
 for(const [a,w,h] of [[2.08,.105,.055],[2.25,.101,.114],[2.43,.17,.087],[2.68,.083,.061],[3.18,.108,.073],[3.32,.078,.038],[4.01,.07,.033]]){
  pieza()
  const b=veta(a-w,.76),c=veta(a+w,.76),d=veta(a+w,.982),e=veta(a-w,.982)
  const f=tallo(a-.032,.286,altura(a)+h),g=tallo(a+.025,.30,altura(a)+h*.73)
  cara(b,c,g,f,0xdeab66,.81,1.26);cara(c,d,g,null,0xbc7741)
  cara(d,e,f,g,0x9d613e);cara(e,b,f,null,0xe6b77a)
 }

 // Tierra entre las cuatro losas, sombreada bajo el arranque de las raíces.
 const borde=a=>.555+.036*sin(5*a)+.02*sin(11*a)+.027*cos(3*a)+.009*cos(19*a)
 pieza()
 for(let j=0;j<N;j++){
  const a=da*j,b=da*(j+1),r=borde(a),s=borde(b)
  const orilla=radial(a,r,.013),otra=radial(b,s,.013)
  cara(radial(a,r+.039,.002),radial(b,s+.039,.002),otra,orilla,0x966242,.54,1.08)
  cara(orilla,otra,radial(b,.35,.006),radial(a,.35,.006),0x92603e,1+.2*azar(),.32)
 }
 for(let i=0;i<raices.length;i++){
  const a=raices[i],l=.22+.09*azar()
  pieza()
  let anterior
  for(const [t,h,w] of [[0,.31,.069],[.29,.19,.113],[.58,.088,.085],[.89,.038,.045],[1,.003,.031]]){
   const b=a+sin(7*i+4*t)*.116*t
   const puntos=[]
   for(let j=0;j<=6;j++){
    const u=j/6*PI
    puntos.push(suma(radial(b,.298+t*l,-.003+sin(u)*h),radial(b+PI/2,cos(u)*w,0)))
    if(anterior&&j)cara(anterior[j-1],anterior[j],puntos[j],puntos[j-1],
     [0x563323,0x895035,0x9e6843,0x87553a,0x71412b,0x4c3124][j-1],.81,1)
   }
   anterior=puntos
  }
 }
 // Un viejo nudo lateral con el centro hundido y un labio de madera seca.
 pieza()
 const na=4.94
 const nudo=(a,r,h)=>suma(tallo(na,h,.253),radial(na+PI/2,r*cos(a),r*sin(a)*1.23))
 for(let i=0;i<12;i++){
  const a=i*tau/12,b=a+tau/12
  const bucles=[[.079,.298],[.06,.357],[.041,.371],[.024,.369],[.009,.357],[0,.354]]
  for(let k=1;k<bucles.length;k++){
   const p=bucles[k-1],q=bucles[k]
   cara(nudo(a,...p),nudo(b,...p),nudo(b,...q),k<5?nudo(a,...q):null,[0,0x6a3924,0x95623c,0xcf9259,0x91542e,0x47261d][k])
  }
 }
 // Briznas y pequeñas acículas arrastradas al hueco por el viento.
 for(let j=0;j<68;j++){
  pieza()
  const a=azar()*tau,v=radial(a,borde(a)-.02-.066*azar(),.015),b=a+.64+azar()*2
  const c=elige([0xc89352,0xc28342,0x6b4028,0x704526,0xe3ad63])
  cara(v,suma(v,radial(b,.046+.057*azar(),.003)),suma(v,radial(b+1.6,.005,.002)),null,c)
 }
 for(const a of [.77,1.81,3.54,4.67,5.75]){
  pieza()
  const base=radial(a,borde(a)-.074,.01)
  for(let k=0;k<8;k++){
   const b=a+azar()*tau,r=.038+.073*azar(),h=.049+.126*azar()
   const p=suma(base,radial(b,.043*azar(),0)),q=suma(p,radial(b+PI/2,.017+.009*azar(),0))
   const m=radial(b,.29*r,h*.71)
   const c=elige([0x738a38,0x899942,0x688034,0x859440])
   cara(p,q,suma(q,m),suma(p,m),c,.46,1.06)
   cara(suma(p,m),suma(q,m),suma(p,radial(b,r,h)),null,c,1.06,1.51)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 escalonar(geo,piezas)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Tocón partido · Plaza del parque'
 mesh.position.set(tocon.x,tocon.y,tocon.z)
 mesh.receiveShadow=mesh.castShadow=true
 mesh.updateMatrixWorld();mesh.matrixAutoUpdate=false
 scene.add(mesh)
}

