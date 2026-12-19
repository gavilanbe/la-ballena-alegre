import * as T from 'three'

const {sin,cos,sqrt,PI,abs,max,min}=Math
const limitar=v=>max(0,min(1,v))
const firmar=v=>max(-1,min(1,v))
const paso=v=>{v=limitar(v);return v*v*(3-2*v)}

// Piel continua desde la manga hasta la pulsera y desde el pantalón hasta
// el calcetín. El arco exterior rueda sobre la articulación. Hacia el pliegue,
// limitar el radio impide que las secciones se inviertan al cerrar el codo.
export function crearArticulaciones(hip,upper,extremos,material,piel){
 const g=new T.BufferGeometry(),caras=[],colores=[],anillos=17,n=16
 const pos=new T.BufferAttribute(new Float32Array(4*n*anillos*3),3).setUsage(T.DynamicDrawUsage)
 const articulaciones=[]
 const tono=new T.Color(piel)
 for(const lado of extremos)for(const pierna of [false,true]){
  const base=articulaciones.length*n*anillos
  articulaciones.push({base,pierna,parte:pierna?lado.thigh:lado.arm,bisagra:pierna?lado.knee:lado.fore})
  for(let i=0;i<anillos;i++)for(let j=0;j<n;j++){
   const k=base+i*n+j,q=base+i*n+(j+1)%n
   if(i<anillos-1)caras.push(k,k+n,q,q,k+n,q+n)
   const f=1-.033*Math.exp(-((i-7)**2)*.34)
   colores.push(tono.r*f,tono.g*f*f,tono.b*f*f)
  }
 }
 g.setAttribute('position',pos)
 g.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 g.setIndex(caras)
 g.boundingSphere=new T.Sphere(new T.Vector3(),1.08)
 const mesh=new T.Mesh(g,material)
 mesh.name='Codos y rodillas de Anahí'
 mesh.castShadow=mesh.receiveShadow=true
 hip.add(mesh)
 const q=new T.Quaternion(),centro=new T.Vector3(),dir=new T.Vector3(),m=new T.Matrix4()
 const sen=Array.from({length:n},(_,i)=>sin(i*2*PI/n)),coseno=sen.map((_,i)=>cos(i*2*PI/n))
 return ()=>{
  for(const {parte,bisagra,pierna,base} of articulaciones){
   centro.copy(bisagra.position).applyQuaternion(parte.quaternion).add(parte.position)
   q.copy(parte.quaternion)
   if(!pierna){
    centro.applyQuaternion(upper.quaternion).add(upper.position)
    q.premultiply(upper.quaternion)
   }
   const a=m.makeRotationFromQuaternion(q).elements
   dir.set(0,-1,0).applyQuaternion(bisagra.quaternion)
   // Solo importa la dirección del hueso, incluso al rotar el puño con la bici.
   const c=firmar(-dir.y),s=Math.hypot(dir.x,dir.z)
   const bx=s>1e-6?dir.x/s:0,bz=s>1e-6?dir.z/s:1
   const medio=sqrt(max(.0001,.5+.5*c)),seno=sqrt(max(0,.5-.5*c))
   const R=pierna?.0568:.0495,L=(pierna?.033:.029)+.034*paso((1-c)*.84)
   for(let j=0;j<n;j++){
    const radial=sen[j]*bx+coseno[j]*bz,trans=sen[j]*bz-coseno[j]*bx
    const tope=min(radial*R,.945*L*medio/max(.001,seno))
    for(let i=0;i<anillos;i++){
     let x,y,z
     if(i<3||i>11){
      const r=pierna?radiosPierna[i]:radiosBrazo[i]
      const h=pierna?altosPierna[i]:altosBrazo[i]
      const u=r*radial
      z=trans*r
      if(i<3){x=u;y=h}
      else{x=u*c+h*s;y=u*s-h*c}
     }else{
      // Bézier racional entre las tangentes de ambos tramos.
      const t=(i-3)/8,u=1-t,d=1/(u*u+2*u*t*medio+t*t)
      x=(u*u*tope+2*u*t*medio*tope+t*t*(tope*c+L*s))*d
      y=(u*u*L+2*u*t*tope*seno+t*t*(tope*s-L*c))*d
      z=trans*(R+.0017*sin(PI*t)*(1-c)*.5)
     }
     const X=x*bx+z*bz,Z=x*bz-z*bx
     pos.setXYZ(base+i*n+j,centro.x+a[0]*X+a[4]*y+a[8]*Z,
       centro.y+a[1]*X+a[5]*y+a[9]*Z,centro.z+a[2]*X+a[6]*y+a[10]*Z)
    }
   }
  }
  pos.needsUpdate=true
  g.computeVertexNormals()
 }
}
// Los índices de 3 a 11 pertenecen al arco.
const altosBrazo=[.151,.113,.081,,,,,,,,,,.079,.106,.131,.15,.168]
const radiosBrazo=[.055,.055,.0515,,,,,,,,,,.049,.044,.0405,.039,.025]
const altosPierna=[.165,.123,.093,,,,,,,,,,.096,.126,.159,.18,.197]
const radiosPierna=[.067,.064,.06,,,,,,,,,,.052,.049,.045,.043,.028]


// Una sola variante de shader para las prendas. Los hilos desaparecen cuando
// su separación baja de un píxel. Las coordenadas pertenecen a la pieza.
export function acabados(base,rebote){
 const ropa={}
 for(const [id,nombre,rugosidad] of [[0,'algodón',.94],[1,'lona',.8],[2,'goma',.52],[3,'paja',.86]]){
  const mat=ropa[nombre]=base.clone()
  mat.name=nombre
  mat.roughness=rugosidad
  mat.onBeforeCompile=s=>{
   rebote(s)
   const variable='varying vec3 tejidoLocal;\n'
   s.vertexShader=variable+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    tejidoLocal=position;
   `)
   s.uniforms.trama={value:id}
   s.fragmentShader=variable+'uniform int trama;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 loc=tejidoLocal;
    float detalle=1.-smoothstep(.0012,.006,length(fwidth(loc)));
    float hilo=0.;
    if(trama==3){
     vec2 radial=vec2(loc.x,(loc.z+.025+.095*(loc.y-.194))/.976);
     float arriba=loc.y-.194-.095*radial.y;
     float radio=length(radial);
     float filete=(radio-1.11*arriba)*438.;
     float trenza=atan(radial.y,radial.x)*110.+1.2*sin(filete);
     float calado=1.-smoothstep(.95,3.8,fwidth(filete));
     float fibra=(1.-smoothstep(1.,3.8,fwidth(trenza)))*smoothstep(.08,.27,radio);
     hilo=smoothstep(.15,.43,diffuseColor.g)*(
         .135*calado*cos(filete)+.089*fibra*cos(trenza)-.073*calado*pow(abs(sin(.5*filete)),8.));
    }else if(trama==2){
     hilo=.079*detalle*sin(loc.z*368.)*(1.-smoothstep(-.289,-.271,loc.y));
    }else{
     float frecuencia=trama==1?892.:1260.;
     float u=(loc.x+.49*loc.z)*frecuencia;
     float v=(loc.y-.13*loc.x)*frecuencia;
     hilo=detalle*(trama==1?.115:.064)*(.76*cos(u)*sin(v)+.33*cos(.5*(u+v)));
    }
    diffuseColor.rgb*=1.+hilo;
   `)
  }
 }
 return ropa
}

// Patrón de una manga o pernera. Las filas tienen radio, altura y color
// hasta el siguiente aro. Se duplican solo los bordes que cambian de color.
export function patron(add,filas,frunce=0){
 const n=28,pts=[],tonos=[],caras=[],c=new T.Color()
 let previa=-1,ultimo
 for(let i=0;i<filas.length;i++){
  const [r,y,tinta]=filas[i],doble=i&&i<filas.length-1&&tinta!==ultimo
  const fin=i===filas.length-1
  for(let paso=0;paso<=(doble?1:0);paso++){
   const k=pts.length/3,conecta=i&&paso===0
   c.set(conecta?ultimo:tinta)
   for(let j=0;j<n;j++){
    const a=2*PI*j/n,plegado=frunce*sin(9*a+.6*y)*Math.exp(-((y+.065)**2)/.0026)
    const radio=r+plegado
    pts.push(radio*sin(a),y,radio*cos(a))
    const luz=1+11*plegado
    tonos.push(c.r*luz,c.g*luz,c.b*luz)
    if(conecta){
     const u=(j+1)%n
     caras.push(previa+j,k+j,previa+u,previa+u,k+j,k+u)
    }
   }
   previa=k
  }
  if(!fin)ultimo=tinta
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tonos,3))
 g.setIndex(caras)
 g.computeVertexNormals()
 add(g,0,0,0,0)
}

// El lado corto de una articulación comprime la tela. Dos relieves diagonales
// se atenúan en la costura y desaparecen al estirarse la prenda.
function formarPliegue(g,s,pierna){
 const geom=g.clone(),pos=geom.attributes.position,normal=geom.attributes.normal
 const p0=pos.array.slice(),n0=normal.array.slice(),datos=[]
 const altura=pierna?-.07:-.046
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=Math.hypot(x,z)
  if(r<.055||y<altura-.049||y>altura+.044)continue
  const u=x/r,v=z/r
  const interno=paso((.66-u*s)*.82)
  const d=y-altura+.015*s*u+.011*v
  const a=Math.exp(-((d/.009)**2)),b=Math.exp(-(((d+.018)/.011)**2))
  const f=paso((y-altura+.049)/.019)*paso((altura+.044-y)/.017)
  const h=f*(.0049*b-.0062*a),pend=f*(.0124*a*d/.009**2-.0098*b*(d+.018)/.011**2)
  datos.push({k:3*i,dx:u*h,dz:v*h,pend,interno,v})
 }
 pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 let ultimo=Infinity
 function doblar(a,b){
  if(abs(ultimo-a)<.002&&abs(anterior-b)<.002)return
  ultimo=a;anterior=b
  for(const {k,dx,dz,pend,interno,v} of datos){
   const f=limitar(abs(a)*max(0,Math.sign(a)*v)+interno*b)
   pos.array[k]=p0[k]+dx*f;pos.array[k+2]=p0[k+2]+dz*f
   normal.array[k+1]=n0[k+1]-pend*f
  }
  pos.needsUpdate=normal.needsUpdate=true
 }
 let anterior=0
 return {geom,doblar}
}
export function pliegues(ropa,extremos){
 const prendas=[]
 for(const l of extremos)for(const pierna of [false,true]){
  const hueso=pierna?l.thigh:l.arm
  const prenda=ropa.find(v=>v.mesh.parent===hueso)
  const versiones=new Map()
  for(const key of ['paseo','blusa']){
   if(!prenda[key])continue
   const {geom,doblar}=formarPliegue(prenda[key],l.s,pierna)
   if(prenda.mesh.geometry===prenda[key])prenda.mesh.geometry=geom
   prenda[key]=geom
   versiones.set(geom,doblar)
  }
  prendas.push({hueso,pierna,mesh:prenda.mesh,versiones,l})
 }
 const dir=new T.Vector3(),eje=new T.Vector3()
 return ()=>{
  for(const {hueso,pierna,mesh,versiones,l} of prendas){
   const formar=versiones.get(mesh.geometry)
   if(!formar)continue
   dir.set(0,-1,0).applyQuaternion(hueso.quaternion)
   eje.set(0,-1,0).applyQuaternion((pierna?l.knee:l.fore).quaternion)
   const cierre=paso((1+eje.y)*.86)
   formar(firmar(dir.z*1.1-.47*eje.z),limitar(.76*cierre+.67*max(0,-dir.x*l.s)))
  }
 }
}

// El bolsillo de la botella es más rígido que las presillas de la toalla.
// Las correas quedan ancladas detrás y solo ceden sobre el pecho.
export function crearCarga(pack,bidon,toalla,tirantes){
 const g=tirantes.geometry=tirantes.geometry.clone(),p=g.attributes.position
 const base=p.array.slice(),m=new T.Matrix4(),pesos=[]
 p.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),z=p.getZ(i)
  pesos.push({atras:paso((-z-.018)/.098),frente:paso((z+.024)/.107)*paso((.398-y)/.11),
   signo:Math.sign(p.getX(i))})
 }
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
 const agua=muelle(22,1.14),rollo=muelle(14.5,1.03),cinta=muelle(29,1.44)
 const vaiven=muelle(13,1.34),balance=muelle(19,1.23)
 function reset(){
  fase=0
  for(const z of [agua,rollo,cinta,vaiven,balance])z.reset()
 }
 function update(dt,state){
  tirantes.visible=pack.visible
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
  const tira=cinta.mover(dt,.004*ritmo*sin(2*t)+.002*salto,-.393*golpe)
  const frente=vaiven.mover(dt,-arranque-.22*ritmo*cos(t))
  const lado=balance.mover(dt,vuelta+.24*ritmo*sin(t))
  bidon.position.y=-.146+max(-.013,min(.012,alza))
  bidon.rotation.set(.128*frente+3.1*alza,0,.088*lado-.018)
  toalla.position.y=-.277+max(-.018,min(.014,cae))
  toalla.position.z=-.092+.01*frente
  toalla.rotation.set(4.4*cae-.055*frente,.045*lado,.067*lado-.72*cae)
  const a=m.makeRotationFromQuaternion(pack.quaternion).elements
  for(let i=0;i<p.count;i++){
   const j=i*3,x=base[j],y=base[j+1]-.32,z=base[j+2]+.14
   const {atras,frente,signo}=pesos[i]
   p.array[j]=x+atras*(a[0]*x+a[4]*y+a[8]*z-x)+frente*.004*lado
   p.array[j+1]=base[j+1]+atras*(pack.position.y-.32+a[1]*x+a[5]*y+a[9]*z-y)+frente*(tira+.003*lado*signo)
   p.array[j+2]=base[j+2]+atras*(a[2]*x+a[6]*y+a[10]*z-z)+frente*abs(tira)*.62
  }
  p.needsUpdate=true
 }
 return {reset,update}
}
