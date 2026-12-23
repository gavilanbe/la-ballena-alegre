import {apoyar} from './relieve.js'
import cotas from './cotas.json'
import * as T from 'three'
import {declaraciones} from './sombras.js'

// Vehículos genéricos del cambio de siglo. En el modelo original el morro
// mira a +X y el ángulo positivo gira hacia +Z. Conservar también los centros
// de la explanada, las parcelas y los aparcamientos inventariados.
const {PI,sin,cos,min,max,sqrt,abs}=Math
const TAU=2*PI,mix=(a,b,t)=>a+(b-a)*t
const pintura=-1,grafito=0x29343c,goma=0x20272c,llanta=0xc6cdc8,acero=0x78858c,
 sombra=0x141d27,azul=0x325363,luna=0x46778a,luz=0xfff4c9,ambar=0xffa039,
 piloto=0xe74736,rojo=0xae2e31,blanco=0xecece1,crema=0xe8e5ce,oscuro=0x33404a
// Longitud, ancho, techo, radio de neumático, cintura, cuatro cotas
// longitudinales del habitáculo (umbral y techo) y centro del montante B.
const tipos=[
 ['Utilitario',3.65,1.64,1.425,.285,.87, -1.60,-1.272,.294,1.043,-.369],
 ['Compacto',4.13,1.73,1.478,.302,.90, -1.806,-1.352,.282,1.101,-.247],
 ['Berlina',4.48,1.75,1.436,.302,.898, -1.638,-.998,.279,1.083,-.214],
 ['Familiar',4.56,1.78,1.529,.317,.938,-2.047,-1.75,.287,1.091,-.264],
 ['Monovolumen',4.302,1.808,1.686,.32,.948,-1.957,-1.633,.489,1.492,-.027],
 ['Furgoneta',4.234,1.769,1.852,.322,.987,-2.024,-1.902,.657,1.436,.03],
 ['Camión de lona',14,2.422,3.737,.482],
 ['Frigorífico',14,2.422,3.806,.482]
]
const reparto=[6,7,6,6,7,6,7,6,7,6, 1,3,2,4,0,3,0,2,1,3,4,0,1,0,1,5,0,1,0,2,5,
  3,2,4,0,1,5,0,3,4,2,1,3,4,0,1,4,5,2,3,1,0,4,1,3,4]
const cargas={11:'maletas',15:'cofre',19:'tabla',31:'cofre',34:'maletas',38:'tabla',42:'cofre',49:'maletas',54:'cofre',55:'cofre'}
// Altura de la capa dibujada bajo cada estacionamiento. La altura de paso de
// Anahí, en cambio, toma el máximo del sector incluso fuera del pavimento.
const suelo=[.037,.037,.037,.037,.037,.037,.037,.021,.051,.037,
 .037,.037,.037,.037,.037,.027,.039,-.026,-.026,-.008,.026,.043,.028,.072,.062,
 -.04,.004,-.026,-.026,-.026,-.026,-.04,-.019,-.019,-.019,-.019,-.04,-.04,-.036,-.04,
 -.04,-.04,-.04,-.04,-.001,-.001,-.007,-.001,-.001,-.001,-.001,-.001,-.001,-.04,-.04,-.026]
export function registrarCoche(cars,x,z,a,color,camion,lavado){
 const i=cars.length,tipo=lavado??(camion?(i%3===1?7:6):reparto[i]??1)
 const carga=cargas[i]||'',d=tipos[tipo]
 // Los dos coches contiguos de la entrada se superponían. Conservar
 // el centro de la pareja y su rumbo, sin desplazar las reservas de pinos.
 if(i===23||i===24){
  const delta=i===23?-.45:.45
  x+=sin(a)*delta;z-=cos(a)*delta
 }
 // En los emplazamientos interpretados, conservar la plaza y variar la
 // distancia al bordillo unos centímetros. La colisión comparte el centro.
 if(i>=31&&i<54){
  const u=.068*cos(i*4.77),v=.046*sin(i*2.82)
  x+=u*cos(a)-v*sin(a);z+=u*sin(a)+v*cos(a)
 }
 const c=[x,z,d[1],d[2],a]
 c.ruedas=[11,17,28,33,42,49].includes(i)?.153:[12,18,31,34,40,44,55].includes(i)?-.184:0
 c.alto=d[3]+(carga==='cofre'?.486:carga==='maletas'?.434:carga==='tabla'?.244:0)
 c.modelo=tipo;c.color=color;c.baca=carga;c.base=suelo[i]??0
 // Se toma la mediana de la calzada y se compensa cada rueda, a ambos
 // lados de los cambios de pavimento. Las cotas del modelo están en mm.
 // Los dos utilitarios descansan sobre la nueva solera, sin el desnivel del aparcamiento.
 if(lavado!=null){c.base=.076;c.ruedas=0}
 // Los dos de la piscina se miden desde su asfalto.
 if(i===15||i===16)c.base=.079
 const medidas=lavado==null&&i!==15&&i!==16&&cotas.ruedas[i]
 if(medidas){
   const h=[...medidas].sort((a,b)=>a-b),k=h.length/2
   c.base=(h[k-1]+h[k])*.0005
   c.desniveles=medidas.map(v=>v-c.base*1000)
 }
 cars.push(c)
}

// Las piezas llevan colores y normales propias. Sólo las superficies
// lacadas reciben la pintura de cada ejemplar al instanciar la plantilla.
const tintas=new Map()
function tinte(c){
 if(!tintas.has(c))tintas.set(c,new T.Color(c))
 return tintas.get(c)
}
function taller(nivel,giro=0,interior=false,desniveles=[]){
 let turno=0
 const lunas=[]
 const xyz=[],rgb=[],uv=[],indices=[],repintar=[]
 const fino=!nivel,medio=nivel<2
 function cara(c,a,b,d,e,brillo=0,v=1,w=v){
  const k=xyz.length/3
  xyz.push(...a,...b,...d,...e)
  const col=c===pintura?null:tinte(c)
  if(col){
   const {r,g,b:B}=col
   rgb.push(r*v,g*v,B*v,r*v,g*v,B*v,r*w,g*w,B*w,r*w,g*w,B*w)
  }else{
   repintar.push(k*3);rgb.push(v,v,v,v,v,v,w,w,w,w,w,w)
  }
  brillo=brillo||(c===pintura?.34:0)
  for(let i=0;i<4;i++)uv.push(min(1,brillo),brillo>1?1:0)
  const buffer=interior&&brillo===2?lunas:indices
  buffer.push(k,k+1,k+2,k,k+2,k+3)
 }
 function caja(c,x,y,z,w,h,d,brillo=0){
  const a=x-w/2,b=x+w/2,i=y-h/2,j=y+h/2,u=z-d/2,v=z+d/2
  const p=[a,i,u],q=[b,i,u],r=[b,i,v],s=[a,i,v],P=[a,j,u],Q=[b,j,u],R=[b,j,v],S=[a,j,v]
  cara(c,s,r,R,S,brillo);cara(c,q,p,P,Q,brillo)
  cara(c,r,q,Q,R,brillo);cara(c,p,s,S,P,brillo)
  cara(c,S,R,Q,P,brillo);cara(c,p,q,r,s,brillo)
 }
 // Varilla entre dos puntos, con una sección cuadrada o aplanada.
 function barra(c,a,b,w,h=w,brillo=0){
  const dir=new T.Vector3().subVectors({x:b[0],y:b[1],z:b[2]},{x:a[0],y:a[1],z:a[2]}).normalize()
  const u=new T.Vector3(abs(dir.y)>.96?1:0,abs(dir.y)>.96?0:1,0).cross(dir).normalize().multiplyScalar(w*.5)
  const v=dir.clone().cross(u).normalize().multiplyScalar(h*.5)
  const P=(p,i,j)=>[p[0]+u.x*i+v.x*j,p[1]+u.y*i+v.y*j,p[2]+u.z*i+v.z*j]
  const p=P(a,-1,-1),q=P(a,1,-1),r=P(a,1,1),s=P(a,-1,1),U=P(b,-1,-1),V=P(b,1,-1),W=P(b,1,1),X=P(b,-1,1)
  cara(c,p,q,V,U,brillo);cara(c,q,r,W,V,brillo);cara(c,r,s,X,W,brillo);cara(c,s,p,U,X,brillo)
  cara(c,s,r,q,p,brillo);cara(c,U,V,W,X,brillo)
 }
 // Superficie torneada alrededor del eje de una rueda.
 function aro(c,x,y,z,r,R,d,lados,brillo=0){
  const punto=(t,radio,dz)=>[x+radio*cos(t),max(.002,y+radio*sin(t)),z+dz]
  for(let i=0;i<lados;i++){
   const a=TAU*i/lados,b=TAU*(i+1)/lados
   cara(c,punto(a,r,0),punto(b,r,0),punto(b,R,d),punto(a,R,d),brillo)
  }
 }
 function rueda(x,y,z,r,s,estilo){
  const ajuste=(desniveles[turno++]||0)*.001
  const desde=xyz.length,grande=r>.4,n=fino?(grande?20:24):medio?12:8
  const d=grande?.276:.203,u=grande?.033:.024
  aro(goma,x,y,z-s*(d-u),r,r,s*(d-2*u),n)
  aro(0x293035,x,y,z-s*u,r,r*.91,s*u,n)
  aro(grafito,x,y,z,r*.91,r*.624,0,n)
  aro(llanta,x,y,z,r*.624,r*.55,s*.013,n,.56)
  aro(medio?oscuro:llanta,x,y,z+s*.004,r*.551,0,0,n,.14)
  // Mantener el dibujo del buje libre de deformación. Los últimos
  // milímetros los absorbe la banda de rodadura, incluidos los LOD.
  const asentar=()=>{
    if(!ajuste)return
    const muelle=ajuste*.68
    for(let i=desde+1;i<xyz.length;i+=3){
      const blando=max(0,1-max(0,xyz[i]-.006)/(.47*r))
      xyz[i]+=muelle+(ajuste-muelle)*blando
    }
  }
  if(!medio){asentar();return}
  const m=estilo===0?8:estilo===5||grande?6:5
  const punto=(a,t,h)=>[x+cos(a)*r*t,y+sin(a)*r*t,z+h*s]
  for(let j=0;j<m;j++){
   const a=TAU*j/m+estilo*.151,b=PI/m
   cara(llanta,punto(a-b*.588,.197,.018),punto(a+b*.586,.197,.018),
     punto(a+b*.654,.579,.012),punto(a-b*.483,.579,.012),.56,.76,1)
   if(fino&&!grande)cara(0xe4e8e4,punto(a-b*.24,.233,.021),punto(a+b*.211,.233,.021),
     punto(a+b*.323,.552,.015),punto(a-b*.178,.55,.015),.71)
  }
  aro(acero,x,y,z+s*.011,r*.266,r*.204,.024*s,12,.51)
  aro(llanta,x,y,z+s*.035,r*.206,0,0,12,.44)
  if(fino){
   aro(goma,x,y,z+s*.002,r*.781,r*.751,s*.001,n)
   aro(grafito,x,y,z+s*.036,r*.096,0,0,8,.35)
   for(let j=0;j<5;j++){
    const a=TAU*j/5
    cara(grafito,punto(a-.159,.144,.038),punto(a+.159,.144,.038),punto(a+.159,.18,.038),punto(a-.159,.18,.038))
   }
  }
  // Sombra corta en la huella aplanada, sin el halo de una mancha redonda.
  const centro=z-s*d*.5,ancho=d*.52,L=r*.36
  cara(0x433e38,[x-L,.006,centro-ancho],[x+L,.006,centro-ancho],[x+L,.006,centro+ancho],[x-L,.006,centro+ancho])
  if(giro&&x>0&&!grande){
   for(let k=desde;k<xyz.length;k+=3){
    const u=xyz[k]-x,v=xyz[k+2]-centro
    xyz[k]=x+u*cos(giro)-v*sin(giro)
    xyz[k+2]=centro+u*sin(giro)+v*cos(giro)
   }
  }
  asentar()
 }
 // Placa blanca europea con franja azul y caracteres abstractos.
 function placa(x,y,s,extra=0){
  const h=extra?.161:.129,w=extra?.598:.518
  caja(grafito,x,y,0,.022,h+.035,w+.031)
  const plano=(c,u,d,v,l,offset)=>cara(c,[x+s*offset,y+v,u*s],[x+s*offset,y+v,d*s],[x+s*offset,y+l,d*s],[x+s*offset,y+l,u*s])
  plano(0xfaf6df,-w*.5,w*.5,-h*.5,h*.5,.014)
  plano(0x2a5592,w*.5-.05,w*.5,-h*.5,h*.5,.016)
  if(fino){
   for(let j=0;j<7;j++){
    const t=w*.5-.091-.054*j-(j>3?.017:0)
    plano(grafito,t-.017,t+.014,-.034,.034,.017)
    if((j+extra)%3!==1)plano(0xefeee0,t-.013,t+.007,-.019,.016,.018)
   }
  }
 }
 function terminar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  let vidrio=null
  if(lunas.length){
   // Solo hay acristalamiento transparente al acercarse. Un único pase
   // por coche, independiente de la pintura para conservar la profundidad.
   vidrio=new T.BufferGeometry()
   for(const [nombre,v] of [['position',xyz],['color',rgb],['uv',uv]]){
    const a=[],d=nombre==='uv'?2:3
    for(const n of lunas)for(let k=0;k<d;k++)a.push(v[n*d+k])
    vidrio.setAttribute(nombre,new T.Float32BufferAttribute(a,d))
   }
   vidrio.computeVertexNormals()
  }
  return {g,vidrio,rgb:new Float32Array(rgb),indices:new Uint32Array(repintar),colores:new Map()}
 }
 return {cara,caja,barra,aro,rueda,placa,terminar,fino,medio,interior}
}
function pintar(plantilla,color){
 const {g,rgb,indices,colores}=plantilla
 if(colores.has(color))return colores.get(color)
 const salida=new T.BufferGeometry()
 salida.setIndex(g.index)
 for(const nombre in g.attributes)salida.setAttribute(nombre,g.attributes[nombre])
 const c=tinte(color),p=rgb.slice()
 for(let n=0;n<indices.length;n++){
  const i=indices[n]
  for(let j=i;j<i+12;j+=3){p[j]*=c.r;p[j+1]*=c.g;p[j+2]*=c.b}
 }
 salida.setAttribute('color',new T.BufferAttribute(p,3))
 salida.boundingBox=g.boundingBox;salida.boundingSphere=g.boundingSphere
 colores.set(color,salida)
 return salida
}

function turismo(t,tipo,carga){
 const {cara,caja,barra,rueda,placa,fino,medio}=t
 const cabina=t.interior
 const [,l,w,H,r,B,tras,cola,frente,capo,montante]=tipos[tipo]
 const W=w/2,L=l/2,h=H-.069,furgon=tipo===5,alto=tipo>3,breaks=tipo===3
 const vieja=tipo===2,curvo=tipo===0||tipo===4||tipo===1
 const ejes=[-L+(tipo===2?.977:tipo===3?.94:tipo===0?.621:.74),L-(alto?.779:tipo===0?.711:.857)]
 const Y=r-.005,A=r+.047
 const y0=.214
 const ancho=x=>W*(1-.149*(1-min(1,(L-abs(x))/.259))**2)
 const altoX=x=>B-(x>capo?.123*(max(0,(x-capo)/(L-capo))**1.78):x<tras?.031*((tras-x)/(tras+L))**1.84:0)
 const xs=[-L,-L+.052,-L+.139,-L+.264,L-.267,L-.136,L-.052,L]
 const borde=(x)=>max(...ejes.map(k=>abs(x-k)<A?Y+sqrt(A*A-(x-k)**2):y0))
 for(const eje of ejes){
  const n=fino?14:medio?8:4
  xs.push(eje-A-.017,eje+A+.017)
  for(let i=0;i<=n;i++)xs.push(eje-A*cos(PI*i/n))
 }
 xs.push(tras,capo,0)
 xs.sort((a,b)=>a-b)
 const perfil=(x,s)=>{
  const y=altoX(x),a=s*ancho(x),b=borde(x)
  return [[x,b,a*.966],[x,mix(b,y,.205),a*.995],[x,y-.122,a],[x,y-.046,a*.989],[x,y,a*.944],
   [x,y+.023,a*.76],[x,y+.041,0]]
 }
 for(let s of [-1,1]){
  for(let i=1;i<xs.length;i++){
   let x=xs[i-1],X=xs[i]
   if(X-x<.00001)continue
   const a=perfil(x,s),b=perfil(X,s)
   if(medio){
    cara(pintura,a[0],b[0],b[1],a[1],.17,.54,.85)
    cara(pintura,a[1],b[1],b[2],a[2],.24,.86,.993)
    cara(pintura,a[2],b[2],b[3],a[3],.53,1.08,1.28)
    cara(pintura,a[3],b[3],b[4],a[4],.42)
    cara(pintura,a[4],b[4],b[5],a[5],.425)
    cara(pintura,a[5],b[5],b[6],a[6],.382)
    cara(grafito,a[0],b[0],[X,b[0][1],s*W*.55],[x,a[0][1],s*W*.55])
   }else{
    cara(pintura,a[0],b[0],b[3],a[3],.26,.69,1)
    cara(pintura,a[3],b[3],b[6],a[6],.43)
   }
  }
  for(const eje of ejes){
   rueda(eje,Y,s*(W+.008),r,s,tipo)
   if(!medio)continue
   const arc=(a,rad,z)=>[eje+rad*cos(a),Y+rad*sin(a),z*s]
   const n=fino?16:8
   for(let j=0;j<n;j++){
    const a=PI*j/n,b=PI*(j+1)/n
    cara(goma,arc(a,r*.92,W*.888),arc(b,r*.92,W*.888),arc(b,A+.006,W*.942),arc(a,A+.006,W*.942))
    cara(alto?grafito:pintura,arc(a,A-.009,W*.971),arc(b,A-.009,W*.971),arc(b,A+.028,W*1.005),arc(a,A+.028,W*1.005),.28,.73,1)
   }
  }
 }
 caja(sombra,0,.314,0,l-.236,.226,w*.711)
 // Célula acristalada. Los montantes se alinean con los huecos de las
 // puertas, independientemente de la pendiente de parabrisas y portón.
 const base=B-.012,techo=H-.064,cintura=W*.952,arriba=W*(furgon?.892:alto?.853:tipo===0?.788:.799)
 const dim=v=>mix(cintura,arriba,v)+(curvo?.043:.009)*sin(PI*v)
 const side=(s,x,v,d=0)=>[x,mix(base,techo,v),s*(dim(v)+d)]
 const arco=v=>(curvo?.081:.019)*sin(PI*v)
 const xF=(s,v)=>(s>0?mix(capo,frente,v):mix(tras,cola,v))+s*arco(v)
 const cristal=(s,u,v,d=0)=>[
  xF(s,v)+s*((1-u*u)*(.092-v*.041)+d),mix(base,techo,v),u*dim(v)]
 const marco=(s,u,U,v,V,d,c,k=0)=>{
  const N=medio&&V-v>.3?(fino?5:3):1
  for(let i=0;i<N;i++){
   const j=mix(v,V,i/N),J=mix(v,V,(i+1)/N)
   cara(c,cristal(s,u,j,d),cristal(s,U,j,d),cristal(s,U,J,d),cristal(s,u,J,d),k,.631+.72*j,.631+.72*J)
  }
 }
 if(cabina){
  // Habitáculo a escala. El tablero y la tapicería quedan por debajo de
  // la cintura, con los cabezales recortados por encima del respaldo.
  const tam=alto?.97:.84,bordo=0x424e51,fieltro=tipo===3?0x845d43:tipo===0?0x607375:0x56646c
  const eje=mix(frente,capo,.539)
  caja(grafito,eje,B+.034,0,.49,.103,cintura*1.781)
  caja(0x627073,eje+.21,B+.098,0,.031,.015,cintura*1.722)
  caja(0x253741,eje-.137,B+.081,-.346,.159,.124,.504)
  caja(0x758586,eje-.135,B+.146,-.346,.188,.021,.473)
  for(const s of [-1,1]){
   const z=s*.366
   for(const [x,a] of [[montante+.045,1],[cola+.298,.847]]){
    const y=B+(techo-B)*.473*tam*a
    barra(bordo,[x+.041,B-.177,z],[x-.025,y-.073,z],.41,.148)
    caja(fieltro,x-.025,y-.084,z,.134,.127,.401)
    for(const k of [-1,1])caja(acero,x-.043,y+.009,z+k*.058,.013,.162,.013,.388)
    caja(fieltro,x-.056,y+.081,z,.136,.129,.234)
    caja(0x869090,x-.065,y+.15,z,.121,.016,.208)
   }
  }
  const llantaVolante=a=>[eje-.353+.064*cos(a),B+.088+.158*cos(a),-.346+.171*sin(a)]
  for(let i=0;i<16;i++)barra(0x22343a,llantaVolante(i*PI/8),llantaVolante((i+1)*PI/8),.025,.023)
  const centro=[eje-.353,B+.088,-.346]
  for(let a of [1.32,-1.32,PI])barra(0x414f55,centro,llantaVolante(a),.024,.027)
  caja(0x243338,eje-.35,B+.088,-.346,.041,.086,.128)
  barra(0x314047,centro,[eje-.204,B,-.346],.046)
  caja(0x49535a,mix(tras,cola,.51),B+.046,0,.417,.078,cintura*1.69)
  if(carga==='maletas'){
   // Visera plegada en el lado del acompañante.
   for(let j=0;j<7;j++){
    const a=cristal(1,.163+j*.1,.118,-.029),b=cristal(1,.163+j*.1,.873,-.029)
    const c=cristal(1,.263+j*.1,.121,-.029),d=cristal(1,.263+j*.1,.871,-.029)
    cara(j%2===0?0xcad3cf:0x99aaa9,a,c,d,b,.331)
   }
  }
 }
 for(let s of [-1,1]){
  const n=medio?8:4
  for(let i=0;i<n;i++){
   const u=-1+2*i/n,U=u+2/n
   if(cabina){
    marco(s,u,U,0,.073,.004,pintura)
    marco(s,u,U,.935,1,0,pintura)
    marco(s,u,U,.053,.085,.011,goma)
    marco(s,u,U,.919,.947,.011,goma)
    if(i===0||i===n-1){
     const dir=i===0?-1:1
     marco(s,dir*.922,dir,0,1,0,pintura)
     marco(s,dir*.90,dir*.94,.048,.946,.01,goma)
    }
   }else marco(s,u,U,0,1,0,pintura)
   if(u>=-.815&&U<=.815||!medio){
    if(medio&&!cabina)marco(s,u,U,.046,.967,.009,goma)
    marco(s,u,U,.078,.933,.015,luna,2)
    if(fino&&!furgon&&s<0)for(let k=0;k<6;k++){
     const v=.181+.113*k
     marco(s,u,U,v,v+.009,.019,0x535f5b)
    }
   }else if(medio){
    const l=u<0?-.931:.75,r=u<0?-.75:.931
    if(!cabina)marco(s,l,r,.046,.967,.009,goma)
    marco(s,l+(u<0?.028:0),r-(u>0?.028:0),.078,.933,.015,luna,2)
   }
   const roof=(u,d)=>[xF(d,1)+d*(1-u*u)*.051,techo+.064*(1-u**6),u*arriba]
   if(s>0)cara(pintura,roof(u,-1),roof(u,1),roof(U,1),roof(U,-1),.43)
   {
    const p=(u,v)=>[xF(s,v)+s*(1-u*u)*(.092-v*.041),mix(base,techo,v)+.064*v*(1-u**6),u*dim(v)]
    cara(pintura,cristal(s,u,1),cristal(s,U,1),p(U,1),p(u,1),.436)
   }
  }
  if(fino){
   if(s>0){
    const reflejo=(u,v)=>cristal(s,u+.344*v,v,.022)
    for(let i=0;i<5;i++){
     const a=.138+i*.151,b=a+.151
     cara(0x7798a3,reflejo(-.73,a),reflejo(-.613,a),reflejo(-.613,b),reflejo(-.73,b),.973,.628+.29*a,.628+.29*b)
     cara(0x7798a3,reflejo(-.575,a),reflejo(-.55,a),reflejo(-.55,b),reflejo(-.575,b),.983,.628+.29*a,.628+.29*b)
    }
    marco(s,-.022,.022,.768,.939,.022,grafito,.025)
    marco(s,-.132,.132,.737,.817,.029,0x354752,.031)
   }
   const fondo=s>0?.105:.21
   for(let k=0;k<(s>0?2:1);k++){
    const u=s>0?-.748+.759*k:-.34,d=s>0?.61:.69
    const a=cristal(s,u,fondo,.037),b=cristal(s,u+d,fondo+.039,.037)
    barra(grafito,a,b,.023,.018)
    barra(grafito,cristal(s,u+.61*fondo,.017,.041),cristal(s,u+d*.55,fondo+.028,.035),.019,.015)
   }
  }
  const pared=(p,P,q,Q,v,V,d,c,g=0)=>{
   const N=medio?(fino?5:3):1
   const loc=(a,b,u,k)=>{
    const h=mix(v,V,u),x=mix(a,b,u),avance=(x-mix(tras,cola,h))/(mix(capo,frente,h)-mix(tras,cola,h))
    const corte=curvo&&d?(u===0?.022:u===1?.064:0):0
    return side(s,x+(2*avance-1)*arco(h)+corte*k,h,d)
   }
   for(let j=0;j<N;j++){
    const a=j/N,b=(j+1)/N
    cara(c,loc(p,q,a,1),loc(P,Q,a,-1),loc(P,Q,b,-1),loc(p,q,b,1),g,.722+.484*a,.722+.484*b)
   }
  }
  if(cabina){
   const t0=mix(tras,cola,.126),c0=mix(capo,frente,.126),t1=mix(tras,cola,.881),c1=mix(capo,frente,.881)
   pared(tras,capo,t0,c0,0,.126,0,pintura)
   pared(t1,c1,cola,frente,.879,1,0,pintura)
   pared(t0,t0+.139,t1,t1+.151,.124,.882,0,pintura)
   pared(c0-.127,c0,c1-.122,c1,.124,.882,0,pintura)
  }else pared(tras,capo,cola,frente,0,1,0,pintura)
  const l0=mix(tras,cola,.083)+.119,l1=mix(tras,cola,.928)+.129
  const r0=mix(capo,frente,.083)-.089,r1=mix(capo,frente,.928)-.089
  const ventana=(p,P,q,Q)=>{
   if(min(P-p,Q-q)<.055)return
   if(medio&&!cabina)pared(p,P,q,Q,.073,.928,.005,goma)
   const d=medio?.032:.009
   const o0=mix(p,q,.055)+d,o1=mix(p,q,.944)+d
   const u0=mix(P,Q,.055)-d,u1=mix(P,Q,.944)-d
   if(cabina){
    pared(p-.049,P+.04,o0,u0,.076,.129,.009,goma)
    pared(o1,u1,q-.051,Q+.065,.874,.918,.01,goma)
    pared(p-.052,o0+.009,q-.062,o1+.008,.12,.885,.006,goma)
    pared(u0-.008,P+.051,u1-.008,Q+.062,.12,.885,.006,goma)
   }
   pared(o0,u0,o1,u1,.12,.881,.011,azul,2)
   if(fino){
    const fr=(t,u)=>side(s,mix(mix(o0,u0,u),mix(o1,u1,u),t),.12+.761*t,.017)
    if(min(u0-o0,u1-o1)>.38){
     for(let j=0;j<4;j++){
      const a=.06+j*.218,b=a+.218
      cara(0x7997a5,fr(a,.131+.25*a),fr(a,.192+.25*a),fr(b,.192+.25*b),fr(b,.131+.25*b),.69,.496,.711)
     }
     cara(0x566e7c,fr(.449,.367),fr(.417,.389),fr(.968,.555),fr(.97,.531),.63)
    }
   }
  }
  if(breaks||alto){
   const x=tipo===3?-.995:tipo===5?-.887:-.92
   ventana(l0,x-.036,l1,x+.014);ventana(x+.033,montante-.023,x+.066,montante-.093)
  }else ventana(l0,montante-.026,l1,montante-.095)
  ventana(montante+.024,r0,montante-.038,r1)
  if(medio){
   const sup=side(s,r0-.142,.123,.009)
   barra(grafito,[sup[0],sup[1]-.027,sup[2]],[sup[0]-.035,sup[1]+.025,s*(W+.096)],.062,.037)
   // Retrovisor: junta, carcasa pintada, cristal y montura independientes.
   const borde=[[-.78,-1],[.75,-1],[1,-.60],[1,.46],[.68,.92],[-.54,1],[-.94,.76],[-1,-.37]]
   const espejo=(i,d,k)=>{const [u,v]=borde[i%8]
    return [sup[0]+d-.016*u,sup[1]+.045+.071*k*v,s*(W+.089+.105*k*u)]}
   const banda=(d,k,D,K,c,g=0)=>{
    for(let i=0;i<8;i++)cara(typeof c==='function'?c(i):c,espejo(i,d,k),espejo(i+1,d,k),espejo(i+1,D,K),espejo(i,D,K),g)
   }
   banda(-.096,1,-.036,1,grafito,.136)
   banda(-.036,1,.009,.833,i=>i===0?grafito:pintura,.416)
   banda(.009,.833,.03,0,pintura,.411)
   if(fino)banda(-.096,1,-.098,.804,goma)
   banda(-.098,fino?.805:1,-.098,0,0x8eabba,.698)
   barra(grafito,side(s,l0-.053,.057,.013),side(s,r0+.018,.057,.013),.023,.022)
   const lo=ejes[0]+A+.014,hi=ejes[1]-A-.021
   caja(vieja||furgon?grafito:pintura,(lo+hi)/2,.253,s*W*.989,hi-lo,.077,.037)
   caja(vieja||furgon?grafito:pintura,(lo+hi)/2,.517,s*W,hi-lo,.054,.024,.216)
   if(fino){
    const juntas=[montante,r0-.073]
    if(tipo!==0)juntas.push(max(l0+.109,lo+.059))
    for(const x of juntas){
     const u=min(hi-.018,max(lo+.018,x)),v=min(x,hi+.057)
     barra(grafito,[u,.25,s*W*.989],[u,.508,s*(W+.005)],.021,.014)
     barra(grafito,[u,.508,s*(W+.005)],[v,B-.136,s*(W+.006)],.022,.011)
     const quiebro=[mix(v,x,.714),B-.046,s*(W*.996)]
     barra(grafito,[v,B-.136,s*(W+.006)],quiebro,.023,.009)
     barra(grafito,quiebro,[x,B-.011,s*(W*.958)],.023,.009)
    }
    for(const x of tipo===0?[montante+.131]:[montante+.131,max(l0+.222,lo-.117)]){
     caja(grafito,x,B-.166,s*(W+.009),.188,.044,.017)
     caja(vieja?grafito:llanta,x-.008,B-.156,s*(W+.019),.153,.024,.021,.51)
    }
    caja(ambar,ejes[1]-.365,B-.185,s*W,.087,.033,.019,.4)
    if(s<0){
     caja(0x5d6973,ejes[0],B-.14,s*W,.131,.112,.009)
     caja(pintura,ejes[0],B-.14,s*(W+.003),.119,.10,.009,.326)
    }
   }
   if(breaks||alto){
    const m=arriba*.822
    barra(grafito,[cola+.078,H-.018,s*m],[frente-.059,H-.018,s*m],.068,.064)
    barra(acero,[cola+.183,H+.037,s*m],[frente-.152,H+.037,s*m],.044,.034,.53)
    for(const x of [cola+.132,frente-.129])caja(grafito,x,H+.008,s*m,.146,.069,.061)
   }
  }
 }
 // Frente y zaga con pilotos encastrados, rejilla y faldón independiente.
 for(const s of [-1,1]){
  const X=s*L,y=altoX(X),a=ancho(X),delante=s>0
  const plano=(c,centro,alto,ancho,grosor,D=.019,p=.014,bri=.14)=>caja(c,X+s*p,alto,centro,D,grosor,ancho,bri)
  const proteccion=vieja||furgon?grafito:pintura
  caja(pintura,X-.032*s,(y+y0)/2,0,.071,y-y0,a*1.93)
  caja(pintura,X-.052*s,y-.01,0,.119,.087,a*1.576)
  plano(proteccion,0,.396,a*2+.099,.18,.091,.005)
  plano(goma,0,.267,a*1.879,.081,.072,-.011)
  if(medio){
   plano(grafito,0,.444,a*2+.099,.042,.044,.052)
   for(let lado of [-1,1]){
    const curva=(u,y,v)=>[s*(L+.054-.286*u*u+v),y,lado*(a+.051+.102*u)]
    for(let j=0;j<5;j++){
     const u=j/5,U=(j+1)/5
     cara(proteccion,curva(u,.306,0),curva(U,.306,0),curva(U,.485,0),curva(u,.485,0),.28,.73,1)
     cara(grafito,curva(u,.423,.021),curva(U,.423,.021),curva(U,.466,.021),curva(u,.466,.021))
    }
   }
   plano(delante?grafito:acero,0,.346,a*.97,.072,.022,.054)
  }
  if(delante){
   // Los utilitarios tienen ópticas redondas y toma baja. La berlina
   // conserva dos piezas rectangulares y un frontal más vertical.
   const oval=tipo===0||tipo===4
   const altura=y-.128
   const parrilla=(z,Y,w,h,c,prof=.032,tr=.029,forma=0)=>{
    const u=w*.5,v=h*.5
    const p=(a,b)=>[L+prof+.006*(1-b*b),Y+b*v,z+a*(u+forma*b)]
    cara(c,p(-.865,-1),p(.865,-1),p(1,0),p(-1,0),tr,.68,.982)
    cara(c,p(-1,0),p(1,0),p(.866,1),p(-.866,1),tr,.982,1.08)
   }
   if(tipo===0){
    parrilla(0,.378,.872,.169,sombra,.082,.08,-.035)
    for(let i=0;i<2;i++)plano(grafito,0,.342+i*.057,.648,.017,.024,.087)
   }else{
    const w=tipo===1?.648:tipo===3?.566:tipo===4?.472:.708
    const h=tipo===2?.107:tipo===4?.152:.178
    parrilla(0,altura-.015,w+.053,h+.036,tipo===3||tipo===2?llanta:grafito,.038,.49,.032)
    parrilla(0,altura-.015,w,h,sombra,.047,.03,.032)
    if(medio){
     for(let k=0;k<(tipo===2?2:3);k++)plano(k===0?llanta:acero,0,altura+.021-k*.041,w-.078,.013,.01,.054,.354)
     parrilla(0,.344,.824,.127,goma,.073,.02,-.029)
     for(let k=-2;k<=2;k++)plano(grafito,.125*k,.341,.021,.114,.014,.083)
    }
   }
   const lente=(z,Y,rx,ry,c,prof,tinta=1)=>{
    const n=fino?14:medio?10:7
    const f=a=>[L+prof,Y+ry*sin(a),z+rx*cos(a)]
    for(let i=0;i<n;i++)cara(c,f(TAU*i/n),f(TAU*(i+1)/n),[L+prof+.008,Y,z],[L+prof+.008,Y,z],.581,.71*tinta,tinta)
   }
   for(const lado of [-1,1]){
    const z=lado*(oval?.517:tipo===3?.486:.534),Y=altura+(oval?.021:.005)
    if(oval){
     const u=tipo===4?.146:.137
     lente(z,Y,.155,u,grafito,.027)
     lente(z,Y,.139,u-.014,llanta,.04)
     lente(z,Y+.005,.123,u-.028,luz,.053)
     if(medio){
      lente(z+.062*lado,Y+.036,.049,.043,blanco,.064)
      lente(z+.121*lado,Y-.042,.044,.043,ambar,.068)
      lente(z-.056*lado,Y-.012,.048,.045,0xfffcde,.069)
     }
    }else{
     const a0=tipo===3?.282:.329
     const P=(u,v,d)=>[L+.046+d-.241*max(0,u-.517),Y+v,lado*u]
     const haz=(color,m,d)=>{
      const h=tipo===5?.134:tipo===2?.087:.11
      const lift=tipo===1?.084:tipo===3?.058:0
      const p=[P(a0+m,-h*.563+m,d),P(a-.012-m,-h*.617+m,d),P(a+.021-m,.055+lift-m,d),
       P(a-.081-m,h*.896+lift*.426-m,d),P(a0+.061+m,h*.705-m,d),P(a0+.004+m,.007,d)]
      cara(color,p[0],p[1],p[2],p[5],.532,.768,1)
      cara(color,p[5],p[2],p[3],p[4],.511)
     }
     haz(grafito,0,0);haz(llanta,.012,.008)
     if(medio){
      if(tipo===2||tipo===5)plano(luz,lado*.458,Y+.005,.203,.093,.017,.059,.636)
      else{
       lente(.41*lado,Y+.006,.057,.058,luz,.061)
       lente(.524*lado,Y+.015,.047,.048,0xe9f1f1,.061)
      }
      const A=a-.082
      cara(ambar,P(A,-.031,.017),P(a-.019,-.034,.017),P(a,.061,.017),P(A,.081,.017),.51)
      if(fino)plano(blanco,lado*.448,Y+.065,.141,.009,.012,.069,.711)
     }
    }
    if(medio){
     const foco=[L+.009,altura+.016,lado*(a+.013)],ext=[L-.077,altura+.033,lado*(a+.093)]
     barra(oval?luz:ambar,foco,ext,.024,.079)
     lente(.557*lado,.36,.078,.062,grafito,.07)
     lente(.557*lado,.36,.047,.038,0xffefbf,.078)
     if(fino){
      const U=.676
      const junta=(x)=>[x,altoX(x)+.0274,lado*ancho(x)*U]
      const k=max(.001,L-.111-capo)
      for(let j=0;j<6;j++)barra(acero,junta(capo+j*k/6),junta(capo+(j+1)*k/6),.007,.006,.42)
     }
    }
   }
   const marca=tipo===0?altura+.043:altura-.009
   lente(0,marca,.064,.043,llanta,.066)
   lente(0,marca,.046,.026,azul,.078)
   if(medio)placa(X+.087,tipo===0?.518:.457,1)
  }else{
   if(medio){
    plano(grafito,0,.635,.673,.208,.027,.014)
    placa(X-.047,.633,-1)
    plano(acero,0,.77,.226,.018,.019,.036,.41)
   }
   for(const lado of [-1,1]){
    const alt=alto||breaks,an=alt?.194:.301,v=lado*(a-an*.49-.016),h=alt?.315:.182
    plano(rojo,v,.711,an+.036,h+.034,.05,.021,.34)
    plano(piloto,v,.714,an,h,.032,.048,.41)
    plano(ambar,v,.715+h*.245,an,.047,.021,.069,.53)
    if(!medio)continue
    plano(0xffefd6,v,.701,an*.644,.034,.011,.077,.44)
    plano(rojo,lado*.531,.37,.11,.041,.028,.059,.18)
    barra(rojo,[-L-.004,.715,lado*a],[-L+.108,.723,lado*(a+.101)],.042,h*.761)
    if(alt){
     const u=lado*.925
     barra(piloto,cristal(-1,u,.085,.023),cristal(-1,u,.621,.024),.09,.076)
    }
   }
   if(medio){
    caja(rojo,xF(-1,.941)-.061,techo-.028,0,.03,.044,.36)
    caja(acero,-L+.006,.196,-.521,.151,.059,.102,.41)
    caja(sombra,-L-.072,.196,-.521,.009,.043,.083)
   }
  }
 }
 if(carga)equipaje(t,carga,H,(frente+cola)*.5)
}
function equipaje(t,modelo,H,x){
 const {cara,caja,barra,medio}=t,y=H+.119
 for(const u of [-.637,.637]){
  for(const s of [-1,1])caja(grafito,x+u,H+.031,s*.523,.129,.125,.129)
  caja(grafito,x+u,H+.088,0,.09,.062,1.411)
 }
 if(modelo==='maletas'){
  for(const s of [-1,1]){
   const z=s*.289
   caja(s===1?0x945834:0x376b70,x,y+.147,z,1.57,.289,.544)
   caja(0x573f34,x,y+.198,z,1.584,.027,.555)
   for(const d of [-.57,.57])caja(0xd69e64,x+d,y+.146,z,.075,.306,.561)
   if(medio){
    caja(grafito,x,y+.128,s*.58,.284,.037,.053)
    for(const d of [-.57,.57])caja(llanta,x+d,y+.136,s*.578,.091,.064,.029)
   }
  }
 }else{
  const tabla=modelo==='tabla',L=tabla?1.341:1.123,n=medio?16:8
  const r=tabla?.354:.502
  for(let i=0;i<n;i++){
   const a=-1+2*i/n,b=a+2/n
   const filas=(f,s)=>{
    const ancho=r*sqrt(max(0,1-f**4)),X=x+L*f
    if(tabla){
     const h=y+.133*f*f
     return [[X,h,0],[X,h+.011,s*ancho],[X,h+.071,s*ancho],[X,h+.093,s*ancho*.338],[X,h+.095,0]]
    }
    const h=y+.09+.222*sqrt(max(0,1-f*f))*(1-.218*f)
    return [[X,y+.057*f*f,0],[X,y+.043,s*ancho*.831],[X,y+.096,s*ancho],
      [X,h-.041,s*ancho*.858],[X,h,0]]
   }
   for(const s of [-1,1]){
    const p=filas(a,s),q=filas(b,s)
    for(let k=0;k<4;k++){
     const c=tabla?(k===2?0x1b9f9e:0xfcc847):(k<2?grafito:blanco)
     cara(c,p[k],q[k],q[k+1],p[k+1],.3)
    }
    if(!tabla&&medio)barra(oscuro,p[2],q[2],.013,.016)
   }
  }
  if(tabla)for(const d of [-.652,.652])caja(0xd74930,x+d,y+.068,0,.067,.129,.722)
 }
}
function camion(t,tipo){
 const {cara,caja,barra,rueda,placa,fino,medio}=t
 const frio=tipo===7,techo=tipos[tipo][3],panel=frio?0xe7eae0:0xe6d7b6
 // Conjunto tractor y semirremolque corto, ajustado a los 14 m del plano.
 caja(grafito,-.049,.768,0,13.43,.347,1.687)
 caja(oscuro,4.238,1.047,0,5.19,.212,2.079)
 caja(panel,-1.47,(techo+1.123)/2,0,10.96,techo-1.123,2.351)
 caja(blanco,-1.47,techo-.063,0,11.02,.123,2.387)
 caja(acero,-1.47,1.102,0,11.121,.141,2.389,.41)
 for(const s of [-1,1]){
  const z=s*1.193
  for(const x of [-5.499,-4.347,-3.195,2.499,5.793])rueda(x,.477,s*1.218,.482,s,7)
  caja(grafito,-4.341,.996,z*.871,3.57,.087,.433)
  caja(grafito,2.495,.989,z*.867,1.126,.097,.385)
  if(medio){
   for(const x of [-6.88,3.942])caja(acero,x,(techo+1.127)/2,z,.085,techo-1.127,.059)
   caja(0xb7bfbf,-.372,.643,s*1.083,4.128,.104,.129,.344)
   caja(0xb7bfbf,-.372,.388,s*1.083,4.128,.091,.119,.344)
   for(const x of [-2.119,1.36])caja(oscuro,x,.683,s*1.054,.111,.764,.097)
   caja(llanta,3.708,.584,s*.902,1.078,.564,.488,.54)
   for(const x of [3.36,4.017])caja(grafito,x,.584,s*.902,.087,.573,.497)
   for(const x of [-6.61,-2.433,1.829,3.693])caja(ambar,x,1.099,z+s*.019,.144,.069,.061)
   for(const x of [-6.066,-2.604,1.876,5.257])caja(goma,x,.427,s*.997,.052,.748,.336)
   if(fino){
    if(!frio)for(let i=0;i<18;i++){
     const x=-6.688+.608*i
     const p=(u,v)=>[x+.608*u+.036*sin(v*8),1.724+v*(techo-1.855),s*(1.181+.037*sin(u*PI)+.009*sin(i*2.68))]
     for(let j=0;j<3;j++){
      const a=j/3,b=(j+1)/3
      cara(panel,p(a,0),p(b,0),p(b,1),p(a,1),.026,j===1?.92:.79,j===0?.97:1.04)
     }
     barra(grafito,[x,1.208,s*1.225],[x+.048,1.484,s*1.218],.022,.021)
    }
    for(let i=0;i<18;i++){
     const x=-6.688+.608*i
     if(frio)caja(0xd0d8cf,x,2.423,s*1.181,.037,2.352,.027)
     else{
      caja(0x9b947e,x,1.311,s*1.187,.046,.319,.025)
      caja(acero,x,1.261,s*1.21,.084,.093,.027,.41)
     }
    }
   }
  }
  // Dos ondas en la lona de los repartidores.
  for(let i=0;i<9;i++){
   const x=-6.833+i*1.186,X=x+1.186,y=1.583+.071*sin(i*.93),Y=1.583+.071*sin((i+1)*.93)
   cara(pintura,[x,y,s*1.198],[X,Y,s*1.198],[X,Y+.164,s*1.198],[x,y+.164,s*1.198],.067)
  }
 }
 if(frio)caja(0xbac7c8,4.136,2.521,0,.261,1.686,1.592)
 // Cabina europea adelantada, con visera y deflector de techo.
 caja(pintura,5.694,1.582,0,2.446,1.113,2.367)
 caja(pintura,4.798,2.371,0,.724,1.423,2.357)
 caja(pintura,5.679,3.104,0,2.416,.171,2.413)
 caja(pintura,5.196,3.334,0,1.367,.431,2.194)
 cara(pintura,[6.734,3.162,-1.149],[6.734,3.162,1.149],[5.763,3.631,1.076],[5.763,3.631,-1.076],.407)
 caja(grafito,6.818,.799,0,.379,.585,2.419)
 caja(pintura,6.826,.433,0,.363,.19,2.403)
 caja(grafito,6.939,1.513,0,.117,.834,1.938)
 caja(grafito,6.838,3.046,0,.294,.078,2.471)
 const cristal=(u,v,d)=>[6.879-.135*v+.059*(1-u*u)+d,2.041+.963*v,u*1.155]
 for(let i=0;i<6;i++){
  const u=-1+i/3,U=u+1/3
  cara(goma,cristal(u,0,0),cristal(U,0,0),cristal(U,1,0),cristal(u,1,0))
  cara(azul,cristal(u,.042,.016),cristal(U,.042,.016),cristal(U,.947,.016),cristal(u,.947,.016),2,.77,1.37)
 }
 for(const s of [-1,1]){
  const z=1.185*s
  cara(pintura,[5.14,2.017,z],[6.895,2.017,z],[6.821,3.047,z],[5.14,3.047,z],.333)
  cara(goma,[5.302,1.942,z*1.006],[6.799,1.947,z*1.006],[6.723,2.99,z*1.006],[5.302,2.99,z*1.006])
  cara(luna,[5.372,2.004,z*1.014],[6.748,2.016,z*1.014],[6.686,2.947,z*1.014],[5.372,2.947,z*1.014],2,.83,1.29)
  cara(pintura,[5.866,3.173,z*.953],[6.744,3.163,z*.943],[5.772,3.633,z*.908],[4.518,3.531,z*.912])
  cara(pintura,[6.833,2.014,z],[6.905,2.013,z*.935],[6.785,3.038,z*.925],[6.738,3.031,z])
  caja(pintura,5.786,1.248,z*.946,1.227,.307,.234)
  caja(grafito,6.593,.718,z*.945,.387,.649,.178)
  caja(luz,7.014,.805,s*.869,.047,.239,.426,.51)
  caja(ambar,7.039,.836,s*1.122,.053,.204,.082,.413)
  if(medio){
   for(let j=0;j<3;j++)caja(acero,6.559,.456+.236*j,z*1.013,.435,.048,.077,.512)
   for(const y of [2.229,2.847])barra(grafito,[6.594,y,z],[6.723,y,s*1.397],.044,.045)
   caja(grafito,6.717,2.516,s*1.402,.157,.514,.237)
   caja(0xa6c0c5,6.634,2.521,s*1.403,.026,.434,.194,.77)
   caja(grafito,5.511,1.781,z*1.014,.238,.063,.029)
   caja(ambar,5.491,1.354,z*1.003,.144,.061,.041)
   caja(ambar,6.554,3.194,s*1.023,.21,.076,.13)
   barra(grafito,cristal(-.722+(s+1)*.445,.074,.044),cristal(-.149+(s+1)*.445,.138,.044),.037,.033)
   for(const x of [5.249,6.649])caja(grafito,x,1.553,z,.013,.789,.021)
  }
 }
 if(medio){
  for(let j=0;j<6;j++)caja(acero,7.012,1.237+.111*j,0,.026,.043,1.756,.333)
  caja(llanta,7.018,1.668,0,.038,.183,.209,.526)
  placa(7.033,.698,1,1)
  caja(acero,-6.873,.549,0,.194,.173,2.327,.467)
  for(const s of [-1,1]){
   caja(grafito,-6.861,.76,s*.735,.16,.662,.093)
   caja(rojo,-6.983,.973,s*.908,.099,.206,.385)
   caja(ambar,-7.037,.973,s*1.047,.017,.19,.099)
   caja(0xe3e6dc,-6.975,2.473,s*.572,.068,2.382,1.094)
   caja(acero,-7.026,2.463,s*.375,.058,2.396,.059,.513)
   caja(grafito,-7.039,1.611,s*.513,.056,.068,.302)
   if(fino){
    for(let y of [1.327,2.351,3.555]){
     caja(grafito,-7.056,y,s*.375,.057,.091,.143)
     caja(llanta,-7.081,y,s*.375,.029,.064,.108,.54)
    }
    caja(acero,-7.076,1.618,s*.541,.021,.129,.069,.51)
    caja(rojo,-7.028,3.526,s*.944,.039,.096,.195)
   }
   for(let j=0;j<3;j++)caja(acero,-7.023,1.485+j*.864,s*1.048,.052,.141,.231)
  }
  placa(-7.015,1.11,-1,1)
 }
}
function esmalte(pasos){
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:38,specular:0x9babb0})
 mat.name='Vehículos · esmalte, caucho y lunas'
 mat.customProgramCacheKey=()=>pasos?'vehiculos.conPasos':'vehiculos.sol'
 mat.onBeforeCompile=shader=>{
  if(pasos)Object.assign(shader.uniforms,pasos)
  const vars='varying vec2 vAcabado;varying vec3 vVehiculo;\n'
  shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n vAcabado=uv; vVehiculo=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader=(pasos?declaraciones:'')+vars+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   specularStrength*=vAcabado.x;
   if(vAcabado.x>.01){
    vec3 vista=normalize(vViewPosition);
    float v=inverseTransformDirection(reflect(-vista,normal),viewMatrix).y;
    float fr=1.-abs(dot(normal,vista));
    float horizonte=smoothstep(-.25,.62,v);
    vec3 cielo=mix(vec3(.129,.133,.119),vec3(.39,.662,.771),horizonte);
    float alto=1.-smoothstep(.007,.133,abs(v-.215));
    float luz=.021+.071*fr+.059*alto+(.127+.318*fr+.164*alto)*vAcabado.y;
    diffuseColor.rgb=mix(diffuseColor.rgb,cielo,min(.62,luz)*vAcabado.x);
   }
   ${pasos?'diffuseColor.rgb*=sombraPasos(vVehiculo);':''}
  `)
 }
 return mat
}
export function crearVehiculos(scene,cars,ligero=false){
 const inicial=ligero?2:0
 const mat=esmalte(scene.userData.pasos),cache=new Map()
 const cristal=esmalte(scene.userData.pasos)
 cristal.transparent=true;cristal.opacity=.38;cristal.depthWrite=false
 cristal.forceSinglePass=true;cristal.name='Vehículos · vidrio azul'
 function forma(c,nivel){
  const cabina=ligero&&!nivel&&c.modelo<6
  const giro=nivel<2?c.ruedas:0
  const key=c.modelo+'-'+c.baca+'-'+nivel+'-'+giro+'-'+(c.desniveles?.join(',')||'')
  if(!cache.has(key)){
   const t=taller(nivel,giro,cabina,c.desniveles)
   if(c.modelo>=6)camion(t,c.modelo);else turismo(t,c.modelo,c.baca)
   cache.set(key,t.terminar())
  }
  const plantilla=cache.get(key)
  c.vidrio=plantilla.vidrio
  return pintar(plantilla,c.color)
 }
 const lista=cars.map(c=>{
  const [x,z,,,a]=c
  const mesh=new T.Mesh(forma(c,inicial),mat)
  mesh.name='Vehículos · '+tipos[c.modelo][0]
  mesh.position.set(x,c.base,z);mesh.rotation.set(0,-a,0,'YXZ')
  mesh.castShadow=mesh.receiveShadow=true
  mesh.updateMatrixWorld(true);mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false
  apoyar(mesh.matrix,1.6);mesh.matrixWorld.copy(mesh.matrix);mesh.position.y=mesh.matrix.elements[13]
  scene.add(mesh)
  return {mesh,c,nivel:inicial,truck:c.modelo>5,luna:null}
 })
 return function visibles(camera,eco){
  const q=camera.position,zoom=max(1,camera.projectionMatrix.elements[5]/2.15),inv=1/(zoom*zoom)
  for(const a of lista){
   const {mesh,c,truck}=a
   const d2=q.distanceToSquared(mesh.position)
   mesh.visible=d2<(eco?126:191)**2
   if(!mesh.visible)continue
   const d=d2*inv*(truck?.59:1)
   const grado=d<(eco?16:29)**2?0:d<(eco?39:73)**2?1:2
   if(grado!==a.nivel){
    mesh.geometry=forma(c,grado);a.nivel=grado
    if(c.vidrio&&!a.luna){
     a.luna=new T.Mesh(c.vidrio,cristal)
     a.luna.name='Habitáculo · lunas'
     a.luna.matrixAutoUpdate=false;a.luna.matrixWorldAutoUpdate=false
     a.luna.matrixWorld.copy(mesh.matrixWorld)
     mesh.add(a.luna)
    }
    if(a.luna)a.luna.visible=!!c.vidrio
   }
  }
 }
}

// Un coche que rueda: carrocería, lunas y cuatro ruedas aparte, con la dirección delante.
export function cocheSuelto(scene,{modelo=3,carga='maletas',color=0x2b7f9e}={}){
 const mat=esmalte(scene.userData.pasos),cristal=esmalte(scene.userData.pasos),raiz=new T.Group(),caja=new T.Group(),huecos=[],ruedas=[]
 cristal.transparent=true;cristal.opacity=.38;cristal.depthWrite=false;cristal.forceSinglePass=true
 const t=taller(0,0,true);t.rueda=(...a)=>huecos.push(a);turismo(t,modelo,carga)
 const p=t.terminar(),cuerpo=new T.Mesh(pintar(p,color),mat);caja.add(cuerpo);if(p.vidrio)caja.add(new T.Mesh(p.vidrio,cristal))
 for(const [x,y,z,r,s,estilo] of huecos){
  // Se tornea lejos del suelo para que la goma no salga aplastada.
  const q=taller(0);q.rueda(0,10,0,r,s,estilo);const g=pintar(q.terminar(),color),P=g.attributes.position,I=[...g.index.array],N=[]
  for(let i=0;i<I.length;i+=3)if(P.getY(I[i])>5)N.push(I[i],I[i+1],I[i+2])
  g.setIndex(N);g.translate(0,-10,0);g.computeBoundingSphere()
  const eje=new T.Group(),m=new T.Mesh(g,mat);eje.position.set(x,y,z);eje.add(m);raiz.add(eje);ruedas.push({eje,m,r,delante:x>0})
 }
 raiz.add(caja);raiz.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false}})
 return {raiz,caja,cuerpo,rodar(d,giro){for(const w of ruedas){w.m.rotation.z-=d/w.r;if(w.delante)w.eje.rotation.y=giro}},asiento:[tipos[modelo][10]-.02,.62,-.366]}
}
