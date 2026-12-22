import {escalonar} from './detalle.js'
import * as T from 'three'
import {columpio,muelle,tobogan as deslizar,bola,murcielago} from './juegos-parque.js'

// Plaza: huellas de los juegos en la ortofoto del 3 de julio de 2005,
// formas y colores en las imágenes 96, 98 y 99 de oeleboele.
// Levante: vista hacia las casetas en la 113 y foto de la web del camping.
// El arbolado no permite medir la posición de cada juego de este último.
const {sin,cos,PI,atan2,hypot,min,max,abs,exp,sqrt}=Math,tau=PI*2
const sat=x=>min(1,max(0,x))
function smooth(x){x=sat(x);return x*x*(3-2*x)}
const ink=0x202c38,grana=0xb6253f,amarillo=0xffc326,hierro=0x49635e,
 metal=0xadb9bd,claro=0xd4dce1,azul=0x225d91,verde=0x26724b,madera=0x97633e,
 marfil=0xfff4db,malva=0xaba7d3,naranja=0xf47e28,albero=0xe0b989
const V=T.Vector3, eY=new V(0,1,0)
const local=(x=0,y=0,z=0,yaw=0)=>({x,y,z,yaw})
function move(base,x,y,z,yaw=0){
 const a=base.yaw
 return local(base.x+x*cos(a)+z*sin(a),base.y+y,base.z+z*cos(a)-x*sin(a),a+yaw)
}
function pintura(){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.userData.paso={value:new T.Vector4(0,0,0,0)}
 m.onBeforeCompile=s=>{
  s.uniforms.pasoAnahi=m.userData.paso
  s.vertexShader='attribute float acabado; varying float tipo; varying vec3 sitio;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   sitio=position; tipo=acabado;`)
  s.fragmentShader=`
   uniform vec4 pasoAnahi;
   varying float tipo;
   varying vec3 sitio;
   float hashP(vec2 x){
    vec3 n=fract(vec3(x.xyx)*.1031);
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z)-.5;
   }
   float ruidoP(vec2 p){
    vec2 h=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hashP(h),hashP(h+vec2(1.,0.)),u.x),mix(hashP(h+vec2(0.,1.)),hashP(h+vec2(1.)),u.x),u.y);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Sólo las tablas entre la cámara y el pie. La apertura se calcula
   // en metros, en la propia malla, sin duplicar la escena ni la sombra.
   if(((tipo>5.5&&tipo<7.5&&pasoAnahi.w<.7)||tipo>9.5&&tipo<11.5&&pasoAnahi.w>.7) && pasoAnahi.w>0.){
    vec3 pie=pasoAnahi.xyz;
    vec2 eje=cameraPosition.xz-pie.xz;
    float t=dot(sitio.xz-pie.xz,eje)/max(.001,dot(eje,eje));
    if(t>(tipo>9.5?.163:.012) && t<1.){
     float d=distance(sitio.xz,pie.xz+eje*t);
     float altura=mix(pie.y,cameraPosition.y,t)-(tipo>9.5?.71:0.);
     float borde=1.-smoothstep(.48,.97,d/pasoAnahi.w);
     float k=borde*smoothstep(-.19,.08,sitio.y-altura);
     if(tipo>9.5)k*=1.-smoothstep(.76,1.14,sitio.y-altura);
     if(k>.001 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<(tipo>9.5?1.26:.92)*k)discard;
    }
   }
   vec2 p=sitio.xz+sitio.y*vec2(.34,.67);
   float vis=1.-smoothstep(8.,34.,length(vViewPosition));
   float grain=hashP(floor(p*106.));
   float light=1.;
   vec3 norm=normalize(cross(dFdx(sitio),dFdy(sitio)));
   if(abs(norm.y)<.675)p=abs(norm.x)>.59?sitio.zy:sitio.xy;
   if(tipo>11.5){
    // Corteza de pino: placas claras separadas por grietas oscuras.
    vec2 c=vec2((sitio.x+sitio.z*.8)*9.,sitio.y*3.6);
    c+=.35*vec2(ruidoP(c*.9),ruidoP(c*.9+11.));
    vec2 celda=floor(c);float d1=9.,d2=9.,tono=0.;
    for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
     vec2 o=celda+vec2(float(i),float(j)),z=fract(sin(vec2(dot(o,vec2(127.1,311.7)),dot(o,vec2(269.5,183.3))))*43758.5);
     float d=length(o+.15+.7*z-c);
     if(d<d1){d2=d1;d1=d;tono=z.x;}else if(d<d2)d2=d;
    }
    float placa=smoothstep(.03,.2,d2-d1);
    light*=mix(.54,.93+.24*tono+.2*ruidoP(c*4.),mix(1.,placa,.3+.7*vis))+.12*grain*vis;
   }else if(tipo>10.5){
    light+=.17*grain*vis;
   }else if(tipo>7.5){
    // Laca, metal y polietileno. La curvatura da un reflejo suave
    // en los bordes, sin texturas externas ni una segunda cámara.
    vec3 nP=normalize(vNormal);
    vec3 dirP=normalize(vViewPosition);
    float rimP=1.-abs(dot(nP,dirP));
    float glintP=abs(dot(nP,normalize(dirP+mat3(viewMatrix)*vec3(.39,.82,-.41))));
    float matP=tipo<8.5?1.:.53;
    float laca=(pow(glintP,27.)*.245+rimP*rimP*.155)*matP;
    diffuseColor.rgb+=laca*vec3(.92,.97,1.)*vis;
    light+=.066*grain*vis;
   }else if(tipo>4.5&&tipo<6.5){
    vec2 side=vec2(sitio.x+sitio.z,sitio.y);
    light+=.24*ruidoP(side*vec2(22.,1.33))+.2*grain*vis;
   }else if(tipo>6.5){
    light+=.17*grain*vis;
   }else if(tipo>3.5){
    light+=.4*ruidoP(p*6.)+.61*ruidoP(p*27.)+.29*grain*vis;
   }else if(tipo>2.5){
    light+=.195*ruidoP(p*1.6)+.161*ruidoP(p*4.9)+vis*(.23*ruidoP(p*35.)+.32*grain);
    float vetaP=sin(43.*p.y+13.*p.x+8.*ruidoP(p*2.7));
    light+=.044*vetaP*vis;
    if(sitio.x>575.&&sitio.x<600.&&sitio.z>336.&&sitio.z<358.){
     float luzP=smoothstep(-.153,.163,ruidoP(p*1.54)+.74*ruidoP(p*4.2));
     light*=.739+.28*luzP;
    }
   }else if(tipo>1.5){
    light+=.13*ruidoP(p*4.1)+.19*ruidoP(p*31.)+.17*grain*vis;
   }else if(tipo>.5){
    light+=.22*ruidoP(vec2(sitio.x+sitio.z,sitio.y)*vec2(2.4,49.))+.11*grain*vis;
   }else{
    light+=.035*grain*vis;
   }
   diffuseColor.rgb*=light;
  `)
 }
 return m
}

// Una malla por recinto. Cadenas y asientos llevan un pivote independiente.
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),leaf=new T.IcosahedronGeometry(1,0)
const poles=new Map()
function grupo(){
 const inicios=[],pos=[],rgb=[],ix=[],finish=[],norm=[],col=new T.Color()
 const r=new T.Quaternion(),m=new T.Matrix4(),n=new T.Matrix3(),v=new V(),u=new V()
 function add(g,color,xx,yy,zz,scale,rot,kind=0){
  inicios.push(ix.length)
  const count=pos.length/3, a=g.attributes.position,b=g.attributes.normal
  col.set(color)
  m.compose(new V(xx,yy,zz),rot,scale);n.getNormalMatrix(m)
  const tint=g.attributes.color
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(m)
   u.fromBufferAttribute(b,i).applyNormalMatrix(n)
   pos.push(v.x,v.y,v.z);norm.push(u.x,u.y,u.z)
   if(tint)rgb.push(col.r*tint.getX(i),col.g*tint.getY(i),col.b*tint.getZ(i))
   else rgb.push(col.r,col.g,col.b)
   finish.push(kind)
  }
  if(g.index)for(let k of g.index.array)ix.push(count+k)
  else for(let i=0;i<a.count;i++)ix.push(count+i)
 }
 function object(g,c,p,w,h,d,kind=0,a=0,b=0){
  r.setFromEuler(new T.Euler(a,p.yaw,b,'YXZ'))
  add(g,c,p.x,p.y,p.z,new V(w,h,d),r,kind)
 }
 function box(c,p,w,h,d,kind=0,a=0,b=0){object(cube,c,p,w,h,d,kind,a,b)}
 function orb(c,p,w,h=w,d=w,kind=0){object(ball,c,p,w,h,d,kind)}
 function pole(c,p,q,rad,kind=0,sides=8,tip=rad){
  const u=new V(q.x-p.x,q.y-p.y,q.z-p.z),L=u.length()
  if(L<.00001)return
  const key=sides+':'+(tip/rad).toFixed(2)
  if(!poles.has(key))poles.set(key,new T.CylinderGeometry(tip/rad,1,1,sides))
  r.setFromUnitVectors(eY,u.normalize())
  add(poles.get(key),c,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,new V(rad,L,rad),r,kind)
 }
 function rod(c,p,h,r,kind=0,sides=8,tip=r){pole(c,p,move(p,0,h,0),r,kind,sides,tip)}
 function pipe(c,points,rad,steps=14,sides=6,kind=0){
  const path=new T.CatmullRomCurve3(points.map(p=>new V(p.x,p.y,p.z)),false,'centripetal')
  const g=new T.TubeGeometry(path,steps,rad,sides,false)
  object(g,c,local(),1,1,1,kind)
  g.dispose()
 }
 function polygon(c,p,pts,depth,bevel=.012,kind=0){
  const outline=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  const shape=new T.ExtrudeGeometry(outline,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1})
  shape.translate(0,0,bevel-depth/2)
  object(shape,c,p,1,1,1,kind)
  shape.dispose()
 }
 function mesh(mat,name,shadow=true){
  const g=new T.BufferGeometry().setIndex(ix)
  for(const [id,a,size] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['acabado',finish,1]])g.setAttribute(id,new T.Float32BufferAttribute(a,size))
  escalonar(g,inicios)
  const out=new T.Mesh(g,mat)
  out.name=name;out.castShadow=shadow;out.receiveShadow=true
  return out
 }
 return {box,orb,rod,pole,pipe,object,polygon,mesh}
}
const lamina=new T.TorusGeometry(1,.26,4,8)
// Hoja doblada por el nervio, mirando a +x.
const hojita=new T.BufferGeometry().setIndex([0,1,2,0,2,3])
hojita.setAttribute('position',new T.Float32BufferAttribute([0,-.5,0,.1,0,.36,0,.5,0,.1,0,-.36],3));hojita.computeVertexNormals()
const plaza=local(213.83,.133,370.9,.082),levante=local(587,.082,347,.25)
// Dos bocas de albero desgastadas al pie del seto. La misma sección se
// utiliza para la malla, los pies y cada uno de los ejes de la bicicleta.
const salidas=[[7.505,1.35,1.5],[19.97,1.46,2.52]]
// La arena se hunde donde se frena con los pies y se amontona al lado. Lo usan
// la malla, las pisadas y cada caída, así nadie flota sobre un hoyo.
const hoyo=(u,v,a,b,h,giro=0)=>({u,v,a,b,h,c:cos(giro),s:sin(giro)})
const alPie=(u,v,yaw,z,...q)=>hoyo(u+z*sin(yaw),v+z*cos(yaw),...q,yaw)
const hoyos=[[
 hoyo(-1.005,3.93,.33,.82,.062),hoyo(.365,3.93,.33,.82,.062),
 alPie(-1.488,10.454,1.053,4.55,.42,.62,.058),alPie(-1.488,10.454,1.053,-1.05,.36,.3,.03),
 alPie(-.729,21.97,PI/2-.078,4.0,.42,.58,.055),alPie(-.729,21.97,PI/2-.078,-1.05,.36,.3,.026),
 alPie(-.837,28.281,2.325,3.5,.42,.58,.055),alPie(-.837,28.281,2.325,-1.05,.36,.3,.03),
 hoyo(-.42,19.93,.72,.31,.058),hoyo(.493,16.58,.5,.5,.034)
],[
 hoyo(-3.564,3.27,.33,.82,.062),hoyo(-2.194,3.27,.33,.82,.062),
 alPie(.839,-5.477,.284,4.1,.42,.6,.055),alPie(.839,-5.477,.284,-1.05,.36,.3,.028),
 alPie(4.723,.628,-1.336,3.5,.42,.58,.055),alPie(4.723,.628,-1.336,-1.05,.36,.3,.03)
]]
function relieve(k,u,v,fondo=.056){
 let h=.0075*sin(2.7*u+1.3*sin(1.1*v))*sin(1.9*v+.7*u)+.004*sin(6.3*u-4.1*v)
 for(const q of hoyos[k]){
  const du=u-q.u,dv=v-q.v
  if(abs(du)>2.6||abs(dv)>2.6)continue
  const x=(du*q.c-dv*q.s)/q.a,z=(du*q.s+dv*q.c)/q.b,d=x*x+z*z
  if(d<9)h+=q.h*(-1.32*exp(-d*1.5)+.47*exp(-((sqrt(d)-1.42)**2)*5.4))
 }
 // Nunca más hondo que la losa que hay debajo.
 return h<0?-fondo*Math.tanh(-h/fondo):h
}
const suaveHoyo=f=>(f=max(0,min(1,f)))*f*(3-2*f)
export const enArena=(x,z)=>sueloParques(x,z)!=null
export function sueloParques(x,z){
 if(z<337||z>402)return null
 const p=x<300?plaza:levante
 const dx=x-p.x,dz=z-p.z
 if(Math.abs(dx)>12||Math.abs(dz)>32)return null
 const u=dx*cos(p.yaw)-dz*sin(p.yaw),v=dx*sin(p.yaw)+dz*cos(p.yaw)
 if(p===plaza){
  if(u< -4.002&&u> -6.86)for(const [eje,ancho,largo] of salidas){
   if(Math.abs(v-eje)<ancho/2)return p.y-.073*sat((-4.002-u)/largo)
  }
  const m=min(4.118-abs(u-.116),15.142-abs(v-15.137))
  return m>0?p.y+relieve(0,u,v,.056-.046*suaveHoyo((x-215.4)/1.1))*sat(m*2.4):null
 }
 const m=min(7.008-abs(u-.12),7.748-abs(v-.115))
 return m>0?p.y+relieve(1,u,v)*sat(m*2.4):null
}
const mix=(a,b,f)=>a+(b-a)*f
// Entrada suave con velocidad casi constante en el centro: el perfil de la canal.
function progresion(u){
 const r=.108
 u=sat(u)
 return (u<r?.5*u*u/r:u>1-r?1-r-.5*(1-u)**2/r:u-r*.5)/(1-r)
}
const alturaArena=q=>{const y=sueloParques(q.x,q.z);return y==null?0:y-(q.x<300?plaza.y:levante.y)}
export function crearParques(scene){
 const mat=pintura(),walls=[],bancos=[],juegos=[],swings=[]
 const oeste=grupo(),east=grupo()
 // Las dos mallas detalladas dejan de dibujarse tras la distancia de niebla.
 function recinto(p){
  const root=new T.LOD(),children=new T.Group()
  root.position.set(p.x,0,p.z)
  children.position.copy(root.position).negate()
  root.addLevel(children,0)
  root.addLevel(new T.Group(),212)
  scene.add(root)
  return children
 }
 let parent=recinto(move(plaza,0,0,15))
 let g=oeste,seed=60523
 const rand=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function wall(p,w,d,h){walls.push([p.x,p.z,w,d,-p.yaw,h+p.y])}
 // Componentes estampados de los dos parques, integrados en sus mallas.
 const tablas=new Map()
 function tablaAnillo(int,ext){
  if(tablas.has(int))return tablas.get(int)
  const forma=new T.Shape()
  forma.moveTo(-.172*int,int);forma.lineTo(.172*int,int)
  forma.lineTo(.172*ext,ext);forma.lineTo(-.172*ext,ext);forma.closePath()
  const tabla=new T.ExtrudeGeometry(forma,{depth:.044,bevelEnabled:true,bevelSegments:1,bevelSize:.003,bevelThickness:.004}).rotateX(PI/2)
  tablas.set(int,tabla)
  return tabla
 }
 function pieMetal(p,r){
  g.rod(0x716757,move(p,0,-.006,0),.029,r*1.35,2,10,r*1.25)
  g.rod(ink,move(p,0,.023,0),.075,r,0,10,r*.79)
  g.rod(metal,move(p,0,.072,0),.019,r*.86,8,10)
  huella(p,r*2,r*2)
 }
 function huella(p,w,d){
  // La mancha se pinta en la rejilla del suelo. No se apilan planos
  // coplanares ni se regeneran las huellas en cada fotograma.
  const rec=g===east?tierras[1]:tierras[0]
  if(!rec)return
  const {malla,pivot,ancho,largo,nx,ny}=rec
  const dx=p.x-pivot.x,dz=p.z-pivot.z
  const u=(dx*cos(pivot.yaw)-dz*sin(pivot.yaw)),v=dx*sin(pivot.yaw)+dz*cos(pivot.yaw)
  const l=max(w,d),b=p.yaw-pivot.yaw
  const colores=malla.attributes.color
  for(let j=max(0,Math.floor((v-l+largo*.5)*ny/largo));j<=min(ny,Math.ceil((v+l+largo*.5)*ny/largo));j++){
   for(let i=max(0,Math.floor((u-l+ancho*.5)*nx/ancho));i<=min(nx,Math.ceil((u+l+ancho*.5)*nx/ancho));i++){
    const dx=(i/nx-.5)*ancho-u,dz=(j/ny-.5)*largo-v
    const x=(dx*cos(b)-dz*sin(b))/w,z=(dx*sin(b)+dz*cos(b))/d,t=j*(nx+1)+i
    const oscurecer=1-smooth(x*x+z*z)
    colores.setXYZ(t,colores.getX(t)*(1-.289*oscurecer),colores.getY(t)*(1-.369*oscurecer),colores.getZ(t)*(1-.412*oscurecer))
   }
  }
 }
 const tierras=[]
 function baseArena(p,w,d){
  const nx=Math.ceil(w*6.6),ny=Math.ceil(d*6.6),e=4.55/6.6
  const q=new T.PlaneGeometry(w,d,nx,ny).rotateX(-PI/2),color=new T.Color(albero)
  const valores=new Float32Array(3*(nx+1)*(ny+1))
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const k=j*(nx+1)+i,x=move(p,(i/nx-.5)*w,0,(j/ny-.5)*d),y=alturaArena(x)
   const f=.984+.028*sin(e*(.37*i+.48*j))+.032*sin(e*(.234*i-.296*j))+.021*cos(k*18.49)+(y<0?4.2:1.4)*y
   q.attributes.position.setY(k,y)
   valores.set([color.r*f,color.g*f,color.b*f],3*k)
  }
  q.computeVertexNormals()
  q.setAttribute('color',new T.BufferAttribute(valores,3))
  tierras.push({malla:q,pivot:p,ancho:w,largo:d,nx,ny})
  // Un marco enterrado cierra el borde; por dentro la arena puede hundirse.
  g.box(0xc39560,move(p,0,-.17,0),w,.142,d,3)
  for(const l of [-1,1]){g.box(0xc39560,move(p,l*(w/2-.06),-.08,0),.12,.142,d,3);g.box(0xc39560,move(p,0,-.08,l*(d/2-.06)),w,.142,.12,3)}
 }
 function cerrarArena(){
  const {malla,pivot}=tierras.at(-1)
  g.object(malla,0xffffff,pivot,1,1,1,3)
  malla.dispose()
 }
 function tuerca(p,s,radio=.021){
  for(const [color,x,y,r,n] of [[ink,0,.005,1.52,10],[claro,.005,.014,1.32,10],[0x738693,.014,.026,1,6]]){
   g.pole(color,move(p,x*s,0,0),move(p,y*s,0,0),radio*r,8,n)
  }
 }
 // Un solo grupo de granos reciclados para todos los aterrizajes.
 const polvoMesh=new T.InstancedMesh(leaf,new T.MeshLambertMaterial(),18)
 polvoMesh.name='Arena · pisada';polvoMesh.frustumCulled=false;polvoMesh.visible=false
 const muestra=new T.Object3D()
 let edad=2,origen
 for(let i=0;i<18;i++)polvoMesh.setColorAt(i,new T.Color([0xe5bd8c,0xf5d9a8,0xbd8b52][i%3]))
 scene.add(polvoMesh)
 function polvo(q){edad=0;origen={...q,y:0}}
 function granos(dt){
  if(edad>.52)return
  edad+=dt;polvoMesh.visible=edad<.52
  if(!polvoMesh.visible)return
  for(let i=0;i<18;i++){
   const t=edad/(.312+.205*(i%7)/6),u=sat(t),r=.064+(.21+.26*(i%5)/4)*u
   const c=move(origen,r*cos(i*2.39),.035+4*u*(1-u)*(.095+.084*(i%4)),r*sin(i*2.39)+.148*u)
   muestra.position.set(c.x,(sueloParques(c.x,c.z)??.1)+c.y,c.z)
   muestra.rotation.set(i,8*u,i*.84);muestra.scale.setScalar(.024*(1-u)*(i%2?1:.7))
   muestra.updateMatrix();polvoMesh.setMatrixAt(i,muestra.matrix)
  }
  polvoMesh.instanceMatrix.needsUpdate=true
 }

 function register(id,p,tipo,nombre,motor,op={}){
  const camara={columpio:-2.223,columpioB:2.233,columpio2:-2.396,levante:-2.265,levanteB:2.325,rojo:-1.838,verde:-1.925,lila:1.758}[id]??1.94
  const zoom={rojo:2.857,verde:2.73,lila:3.127}[id]??({muelle:2.264,columpio:3.425,tobogan:2.886,trepador:3.495}[tipo]||4.5)
  juegos.push({id,x:p.x,z:p.z,yaw:p.yaw,tipo,nombre,motor,camara,zoom,radio:.94,...op})
 }
 // Un palo de polo con su banderín: hasta ahí llegó el mejor salto.
 const marcas=new Map()
 function ponerMarca(id,cm){
  const m=marcas.get(id);if(!m)return
  m.raiz.visible=cm>0
  if(!cm)return
  const q=move(m.suelo,.46,0,cm/100);q.y=m.suelo.y+alturaArena(q)
  m.raiz.position.set(q.x,q.y,q.z);m.raiz.rotation.set(.07,q.yaw,-.09);m.nace=0
 }
 function update(t,dt){
  granos(dt)
  for(const m of marcas.values())if(m.raiz.visible){
   m.nace=min(1,(m.nace??1)+dt*2.6)
   const u=m.nace-1;m.raiz.scale.setScalar(max(.01,1+2.7*u*u*u+1.7*u*u))
   m.tela.rotation.y=.24*sin(3.1*t)+.1*sin(7.3*t)
  }
  for(const s of swings){
   // Sin nadie encima cuelga de verdad: sigue con el impulso que llevaba y se para sola.
   if(s.activo){s.a=s.muelle?-s.mesh.rotation.z:-s.mesh.rotation.x;s.v=0;s.ocupado=true;s.activo=false;continue}
   if(s.ocupado){s.ocupado=false;if(s.libre){s.a=-s.libre.a;s.v=s.libre.w;s.libre=null}}
   s.a??=0;s.v??=0
   const w2=s.muelle?s.freq*s.freq:5.35,roce=s.muelle?3.1:.62,n=max(1,Math.ceil(dt*120)),h=min(dt,.1)/n
   for(let i=0;i<n;i++){s.v+=h*(-w2*s.a-roce*s.v+(s.muelle?0:.1*sin(1.9*t+s.phase)*sin(.31*t+s.phase)));s.a+=h*s.v}
   if(s.muelle)s.mesh.rotation.z=-s.a;else s.mesh.rotation.x=-s.a
  }
 }
 function asiento(p,id,high=2.56){
  const len=high-.485
  const b=grupo(),seat=local(0,-len,0)
  b.polygon(0x1b2b35,seat,[[-.279,.028],[-.273,-.018],[-.23,-.034],[0,-.047],[.23,-.034],[.273,-.018],[.279,.028]],.269,.012,9)
  b.box(0x3c656b,move(seat,0,.026,0),.536,.014,.261,9)
  b.box(0x48585a,move(seat,0,.037,0),.534,.012,.232)
  for(let j=-5;j<=5;j++)b.box(ink,move(seat,j*.042,.044,0),.016,.005,.217,9)
  for(const s of [-1,1]){
   b.box(0x0d1d25,move(seat,0,.004,s*.133),.44,.023,.009)
   b.box(0xc39646,move(seat,0,.004,s*.139),.114,.012,.006)
  }
  for(const s of [-1,1]){
   const anchor=move(p,s*.278,0,0)
   g.pole(ink,move(anchor,-.041,0,0),move(anchor,.041,0,0),.082)
   g.rod(metal,move(anchor,0,-.116,0),.11,.023,8)
   for(let k of [-1,1]){
    g.pole(0x9cadbd,move(anchor,k*.036,0,0),move(anchor,k*.052,0,0),.085,8,10)
    b.pole(0x78838b,move(seat,s*.271,.099,0),move(seat,s*.259,.01,k*.098),.012,8)
    b.orb(metal,move(seat,s*.261,.043,k*.085),.02,.012,.02)
   }
   b.object(lamina,claro,move(seat,s*.273,len-.091,0),.026,.038,.026,8)
   b.rod(0x314550,move(seat,s*.273,.363,0),.251,.019,9,10)
   for(let y of [.356,.607])b.rod(amarillo,move(seat,s*.273,y,0),.016,.022,9)

   b.rod(0x53626b,move(seat,s*.273,0,0),len-.046,.007,0,5)
   const n=Math.floor(len/.059)
   for(let j=0;j<n;j++){
    const q=move(seat,s*.273,.018+(j+.1)*(len-.096)/n,0,j%2*PI/2)
    b.object(lamina,j>5&&j<13?(j%2?0xaac0c3:0xe8ecdf):j%2?0x687078:0x9ca6ad,q,.018,.034,.021)
   }
   b.rod(metal,move(seat,s*.27,-.031,0),.09,.025)
  }
  const pivot=new T.Group()
  pivot.position.set(p.x,p.y,p.z);pivot.rotation.y=p.yaw
  const mesh=b.mesh(mat,'Columpio · cadenas y asiento')
  pivot.add(mesh);parent.add(pivot)
  const s={mesh,phase:rand(0,tau),activo:false}
  swings.push(s)
  const suelo=move(p,0,-high,0)
  for(const k of [-1,1])huella(move(suelo,.124*k,0,.15*k),.187,.859)
  const nombre={columpio:'Columpio del seto',columpioB:'Columpio del murete',columpio2:'Columpio de la casita',
   levante:'Columpio de la valla',levanteB:'Columpio de los pinos'}[id]
  wall(suelo,.576,.245,.54)
  const motor=columpio({suelo,high,len,move,mesh,osc:s,id})
  register(id,move(suelo,0,0,.625),'columpio',nombre,motor,{radio:.91})
  const palo=grupo(),bandera=grupo(),raiz=new T.Group()
  palo.box(0xdcb684,local(0,.13,0),.028,.34,.007,1);palo.pole(0xdcb684,local(0,.3,-.0035),local(0,.3,.0035),.014,1,10)
  bandera.polygon([0xe8503a,0x2f86b4,0xf3b62c][swings.length%3],local(0,.235,0),[[0,-.05],[.15,0],[0,.05]],.006,.001)
  const tela=bandera.mesh(mat,'Marca de salto · banderín');raiz.add(palo.mesh(mat,'Marca de salto · palo'),tela);raiz.visible=false
  const medio=move(suelo,.46,0,3);raiz.position.set(medio.x,suelo.y,medio.z)
  // Cambia de sitio con cada récord: su caja de visibilidad abarca todo el recorrido.
  for(const m of raiz.children){m.geometry.boundingBox=new T.Box3(new V(-4,-1,-4),new V(4,1,4));m.userData.nivelFijo=true}
  parent.add(raiz);marcas.set(id,{raiz,tela,suelo})
 }
 function doble(p,id,timber=false){
  const top=2.615,c=timber?0x8d6743:0x675346
  for(const s of [-1,1]){
   for(const v of [-1,1]){
    let base=move(p,s*1.99,0,v*.915)
    const cap=move(p,s*1.634,top+.138,-v*.048)
    pieMetal(base,.096)
    g.pole(c,base,cap,.078,5,12,.069)
    g.orb(timber?azul:ink,cap,.074)
    for(const k of [.093,.313,.941]){
     const viga=local(mix(base.x,cap.x,k),mix(base.y,cap.y,k),mix(base.z,cap.z,k),base.yaw)
     tuerca(move(viga,s*.072,0,0),s,.019)
    }
    g.pole(ink,base,move(base,-s*.039,.301,-v*.104),.082)
    g.pole(timber?azul:ink,move(cap,s*.056,-.38,v*.132),cap,.079)
    wall(base,.149,.158,2.77)
   }
   g.pole(c,move(p,s*1.874,.888,-.627),move(p,s*1.874,.888,.627),.043,5,9)
   g.polygon(timber?azul:ink,move(p,s*1.692,top-.072,0,PI/2),[[-.212,-.169],[.212,-.169],[.105,.204],[-.105,.204]],.053,.009,9)
   for(const z of [-.145,.145])tuerca(move(p,s*1.72,top-.196,z),s,.019)
   g.pole(metal,move(p,s*1.56,top,0),move(p,s*1.756,top,0),.067)
   asiento(move(p,s*.685,top,0),s===-1?id:id+'B',top)
  }
  g.pole(timber?0x20556f:0x3c4651,move(p,-1.69,top,0),move(p,1.69,top,0),.053,0,12)
 }

 // Un mismo perfil describe la canal y el recorrido del personaje.
 function tobogan(p,id,nombre,c,h,d,style){
  const lev=style==='torre',roof=style==='caseta'||lev,plastico=lev||!roof,top=roof?.598:.271
  const narrow=id==='azul'?.39:roof?.316:.339
  const along=(x,y,z,yaw)=>move(p,x,y,z,yaw)
  const path=t=>{
   const q=sat((t-.05)/.815)
   const incline=progresion(q)
   return [top+t*d,h-(h-.319)*incline]
  }
  const n=39
  let vertices=[],indices=[]
  const bed=new T.Color(!plastico?0xa9aeb0:c).lerp(new T.Color(0xffffff),plastico?.045:0)
  for(let i=0;i<=n;i++){
   const t=i/n,[z,y]=path(t),r=narrow+.018*smooth((t-.72)*4)
   const lip=.145+.231*(1.-smooth(t/.165))+.042*smooth((t-.7)*4)
   const bottom=roof?.057:.077
   const section=[[-r-.065,-bottom],[-r-.065,lip-.021],[-r-.038,lip],[-r-.008,lip],
     [-r+.017,lip-.022],[-r+.017,.035],[-r+.05,0],[r-.05,0],[r-.017,.035],
     [r-.017,lip-.022],[r+.008,lip],[r+.038,lip],[r+.065,lip-.021],[r+.065,-bottom]]
   for(let j=0;j<section.length;j++){
    const [x,o]=section[j],idx=vertices.length/3
    vertices.push(x,y+o,z)
    if(i>0){
     const u=j===13?idx-13:idx+1
     indices.push(idx-14,idx,u,u,u-14,idx-14)
    }
   }
  }
  const channel=new T.BufferGeometry().setIndex(indices)
  channel.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  channel.computeVertexNormals()
  // El canal central se distingue de los dos bordes moldeados.
  g.object(channel,c,p,1,1,1,9)
  const bedPoints=[],bedIndex=[]
  for(let i=0;i<=n;i++){
   let [z,y]=path(i/n)
   bedPoints.push(-narrow+.057,y+.005,z,narrow-.057,y+.005,z)
   if(i){const a=i*2;bedIndex.push(a-2,a,a+1,a+1,a-1,a-2)}
  }
  const bedMesh=new T.BufferGeometry().setIndex(bedIndex)
  bedMesh.setAttribute('position',new T.Float32BufferAttribute(bedPoints,3));bedMesh.computeVertexNormals()
  g.object(bedMesh,bed,p,1,1,1,plastico?9:8)
  const brillo=bed.clone().lerp(new T.Color(0xffffff),.145)
  for(const s of [-1,1])g.pipe(brillo,Array.from({length:25},(_,i)=>{const [z,y]=path(i/24);return along(s*(narrow+.021),y+.145+.231*(1.-smooth(i/24/.165))+.042*smooth((i/24-.7)*4),z)}),.026,38,8,9)
  for(const s of [-1,1]){
   const bajo=Array.from({length:27},(_,j)=>{
    const u=j/26,[z,y]=path(u)
    return along(s*(narrow+.069+.018*smooth((u-.72)*4)),y+.003,z)
   })
   g.pipe(new T.Color(c).multiplyScalar(.73),bajo,.018,39,7,9)
   const perfil=Array.from({length:21},(_,j)=>{const [z,y]=path(.07+.042*j);return along(s*(narrow+.065),y+.053,z)})
   g.pipe(brillo,perfil,.011,31,6,9)
  }
  for(const [z,y] of [path(0),path(1)]){
   g.box(c,along(0,y-.037,z),narrow*2+.13,.075,.026)
   for(const s of [-1,1])g.box(c,along(s*(narrow+.024),y+(z===top?.168:.071),z),.079,z===top?.416:.207,.032)
  }
  const end=top+d
  for(const s of [-1,1]){
   g.box(c,along(s*(narrow+.022),.148,end-.159),.082,.302,.35)
   g.pole(metal,along(s*(narrow+.067),.167,end-.238),along(s*(narrow+.076),.167,end-.238),.023)
  }
  g.box(c,along(0,.141,end-.015),narrow*2+.122,.283,.074,9)
  g.pole(brillo,along(-narrow-.032,.283,end+.021),along(narrow+.032,.283,end+.021),.036,9,12)
  huella(along(0,0,end+.422),.61,.835)
  huella(along(0,0,-.96),.696,.694)
  for(const s of [-1,1]){
   g.box(c,along(s*(narrow+.034),.16,end-.137),.063,.269,.226,9)
   tuerca(along(s*(narrow+.069),.164,end-.143),s)
   g.rod(ink,along(s*(narrow+.02),0,end-.115),.044,.076,0,9)
  }
  wall(along(0,0,(top-.866)*.5),roof?1.14:.96,top+.866,h+.41)
  for(let i=0;i<5;i++){
   let [z,y]=path((i+.5)/5)
   wall(along(0,0,z),.733,d/5+.01,y+.18)
  }
  const ladder=roof?-.621:-.385
  const stepCount=id===`azul`?9:roof?8:7
  for(let j=1;j<=stepCount;j++){
   let t=j/stepCount
   const z=ladder-(1-t)*(roof?.132:.449)
   if(roof){
    g.pole(metal,along(-.468,h*t-.03,z),along(.468,h*t-.03,z),.026,0,10)
    for(const k of [-1,1])g.pole(0x72838a,along(k*.087,h*t-.03,z),along(k*.181,h*t-.03,z),.028,8)
   }else{
    g.box(j%2?0xb95729:0xbf5f32,along(0,h*t-.04,z),.792,.081,.167,1)
    g.pole(0xf0a262,along(-.383,h*t-.016,z-.068),along(.383,h*t-.016,z-.068),.017,1)
    for(let k=-1;k<=1;k++)g.box(0x743c29,along(0,h*t+.001,z+.038*k),.632,.003,.009,1)
    for(const k of [-1,1])tuerca(along(k*.482,h*t-.052,z+.022),k,.016)
   }
  }
  for(const s of [-1,1]){
   if(!roof){
    pieMetal(along(s*.411,0,-.83),.086);pieMetal(along(s*.411,0,.327),.086)
    g.pole(madera,along(s*.411,.016,-.83),along(s*.411,h+.425,-.245),.072,5,8)
    g.pole(madera,along(s*.411,.018,.327),along(s*.411,h+.224,.158),.072,5,8)
    const guard=style==='rojo'?0xc82f35:c
    g.polygon(guard,along(s*.387,h,.023,PI/2),[[-.366,-.018],[-.371,.277],[-.2,.423],[.279,.423],[.361,.359],[.395,.031],[.343,-.12],[-.233,-.093]],.094,.018)
    for(const z of [-.205,.149]){
     tuerca(along(.475*s,h+.19,z),s,.026)
     tuerca(along(.467*s,h-.05,z),s,.018)
    }
    g.pipe(new T.Color(guard).multiplyScalar(1.33),[along(s*.426,h+.16,-.374),along(s*.427,h+.387,-.274),along(s*.427,h+.413,-.153),along(s*.427,h+.412,.172),along(s*.427,h+.302,.347)],.024,18,8,9)
    g.pole(madera,along(s*.409,.46,-.71),along(s*.409,.46,.294),.046,1)
    g.pole(0x693e2a,along(s*.411,h-.279,-.459),along(s*.411,.54,.27),.043,5)
    for(const z of [-.704,.301])tuerca(along(s*.476,.46,z),s,.018)
    if(style==='rojo')g.pipe(metal,[along(s*.4,h+.199,-.278),along(s*.4,h+.572,-.247),along(s*.4,h+.57,.258),along(s*.4,h+.204,.259)],.026)
   }
  }
  // El último peldaño y la plataforma comparten un rellano continuo.
  const borde=ladder-.104,frente=top+.052
  g.box(roof?0x4b4449:madera,along(0,h-.065,(borde+frente)/2),roof?1.151:.784,.127,frente-borde,1)
  if(roof){
   for(const s of [-1,1]){
    g.pole(0x97344c,along(s*.468,0,-.753),along(s*.468,h+.01,-.621),.041)
    g.pole(ink,along(s*.468,h-.094,-.623),along(s*.53,h-.094,-.538),.054)
   }
   if(lev)torreLevante(p,h)
   else caseta(p,h)
  }
  for(let k=0;k<6;k++){
   const l=(frente-borde)/6
   g.box(k%2?0xb57946:0xb17243,along(0,h+.002,borde+l*(k+.5)),roof?1.069:.751,.013,l-.007,1)
  }
  const fondo=ladder-(roof?.132:.449)
  const acceso=along(0,0,-1.23),datos={id,along,path,h,d,top,ladder,fondo,n:stepCount,casa:lev}
  register(id,acceso,'tobogan',nombre,deslizar(datos),{radio:.99,casa:lev})
  if(!roof){
   const boca=along(0,0,end+.74,PI)
   register(id+'Rampa',boca,'tobogan','Subir por la rampa',deslizar({...datos,rampa:true}),{radio:.8,rampa:true,camara:-(({verde:-1.925})[id]??1.94),zoom:2.95})
  }
 }
 function torreLevante(p,h){
  // La foto del parque de la web la enseña cerrada: tablas rojas de pie, tres
  // ventanucos, tejado a dos aguas y una baranda oscura junto a la escalera.
  const a=(x,y,z,yaw=0)=>move(p,x,y,z,yaw)
  const rojos=[0xe55f38,0xda5430,0xeb6b42,0xcf4e2c],oscuro=0x3b2a24,teja=0x8b3b29,poste=0x8f4f30
  const tabla=(x,z,y0,y1,i,ancho=.166)=>{if(y1-y0>.02)g.box(rojos[i%4],a(x,(y0+y1)/2,z),.038,y1-y0,ancho,1)}
  for(const s of [-1,1]){
   for(const t of [-1,1]){
    const x=s*.581,z=t*.604,pie=a(x,0,z)
    g.rod(poste,pie,h+1.52,.074,5,10);pieMetal(pie,.101)
    for(const y of [h-.19,h+1.42])tuerca(a(x+.074*s,y,z),s,.014)
    g.pole(poste,a(x,h-.5,z),a(x,h-.12,z*.3),.05,5)
   }
   g.box(oscuro,a(s*.556,h-.102,0),.104,.156,1.411,1)
   for(let j=0;j<7;j++){
    const z=(j-3)*.171,x=s*.592,techo=h+1.47
    // Por debajo del piso solo baja el faldón, como en la foto.
    tabla(x,z,.52+.03*sin(j*4+s),h-.19,j+1)
    if(s<0){
     // Tres ventanucos cuadrados en la pared cerrada.
     if(j===1||j===3||j===5){tabla(x,z,h,h+.72,j);tabla(x,z,h+.93,techo,j)}
     else tabla(x,z,h,techo,j)
    }else if(j>0&&j<6){tabla(x,z,h,h+.47,j);tabla(x,z,h+1.24,techo,j)}
    else tabla(x,z,h,techo,j)
   }
   for(const y of [.6,h-.3])g.box(poste,a(s*.563,y,0),.03,.07,1.19,1)
   if(s<0)for(const j of [-1,0,1]){
    const z=j*.342
    for(const k of [-1,1]){g.box(0xf0b45a,a(-.614,h+.825,z+k*.1),.03,.25,.024,1);g.box(0xf0b45a,a(-.614,h+.825+k*.115,z),.03,.024,.224,1)}
   }else{
    // La ventana grande da a la terraza; el alféizar está gastado de apoyarse.
    for(const z of [-.44,.44])g.box(0xf0b45a,a(.6,h+.855,z),.066,.8,.05,1)
    g.box(0xf0b45a,a(.6,h+1.245,0),.066,.05,.92,1);g.box(0xe3a552,a(.602,h+.474,0),.15,.05,.95,1)
   }
   // Hastiales: tablas cortadas a dos aguas sobre la salida y sobre la escalera.
   for(let j=0;j<7;j++){
    const x=(j-3)*.166,alto=.64-.82*abs(x),bajo=.05-.34*abs(x)+.09
    g.box(rojos[(j+2)%4],a(x,h+1.36+(alto+bajo)/2,s*.664),.161,alto-bajo,.036,1)
   }
   g.box(0xf0b45a,a(0,h+1.395,s*.688),1.24,.045,.03,1)
   // Tejado de listones, con el alero volado.
   for(let j=0;j<7;j++)g.box(j%2?teja:0x7c3324,a(s*(.062+j*.127),h+2.075-j*.083,0),.146,.034,1.86,1,0,-s*.58)
   for(const z of [-.93,.93])g.box(0xd4502f,a(s*.43,h+1.79,z),1.02,.1,.036,1,0,-s*.58)
   // Baranda oscura de tubo a los lados de la escalera.
   g.pipe(0x22282b,[a(s*.52,.35,-1.12),a(s*.52,h*.62,-.98),a(s*.52,h+.5,-.8),a(s*.52,h+.72,-.7),a(s*.56,h+.7,-.6)],.026,20,8,8)
   for(const y of [.52,h*.55,h*.92])g.pole(0x22282b,a(s*.52,y,-1.1+.18*y/h),a(s*.468,y-.02,-.753+.13*y/h),.017,8)
  }
  g.pole(0x5d2519,a(0,h+2.11,-.95),a(0,h+2.11,.95),.05,1,8)
  // El suelo de debajo, a la sombra, es el escondite.
  g.box(0xb1874f,a(0,h-.21,0),1.05,.03,1.1,1)
 }

 function caseta(p,h){
  const a=(x,y,z,yaw)=>move(p,x,y,z,yaw)
  for(const s of [-1,1]){
   for(const v of [-1,1]){
    const x=s*.526,z=v*.533
    pieMetal(a(x,0,z),.091)
    g.rod(grana,a(x,0,z),h+1.569,.064,9,12)
    for(const y of [.107,h-.088,h+.149,h+.945,h+1.437]){
     g.rod(ink,a(x,y,z),.052,.075)
     g.pole(claro,a(x+s*.07,y+.027,z),a(x+s*.083,y+.027,z),.013)
    }
   }
   for(let j=-4;j<=4;j++){
    g.rod(amarillo,a(s*.511,h+.031,j*.106),.947,.017)
   }
   for(let y of [h+.049,h+.989])g.pole(amarillo,a(s*.511,y,-.485),a(s*.511,y,.485),.029)
   for(const z of [-.477,.477]){
    g.pole(0x743242,a(s*.512,h-.473,z),a(s*.512,h-.113,z*.18),.039,8)
    tuerca(a(s*.588,h-.112,z),s,.022)
   }
   // Dintel abierto para que quepan la cabeza y la visera al coronar la escala.
   g.pipe(amarillo,[a(-.495,h+1.324,s*.521),a(-.383,h+1.61,s*.521),a(0,h+1.777,s*.521),a(.383,h+1.61,s*.521),a(.495,h+1.324,s*.521)],.025)
   g.box(0x283e66,a(s*.345,h+1.819,0),.839,.069,1.591,0,0,-s*.587)
   g.box(0x24557a,a(s*.345,h+1.88,0),.847,.049,1.61,0,0,-s*.587)
   g.polygon(0x183048,a(0,h+1.56,s*.768),[[-.693,0],[-.4,.137],[-.18,.212],[.18,.212],[.4,.137],[.693,0],[0,.476]],.065)
   for(let i=-6;i<=6;i++)g.box(0x16304c,a(s*.345,h+1.905,i*.122),.854,.019,.016,0,0,-s*.587)
  }
  g.pole(0x174469,a(0,h+2.113,-.842),a(0,h+2.113,.842),.044)
  const hh=2.366
  pieMetal(a(3.349,0,0),.085)
  g.pole(grana,a(.53,hh,-.539),a(.53,hh,.539),.055)
  g.rod(ink,a(.53,hh-.089,0),.179,.083)
  g.pole(metal,a(.52,hh,0),a(3.38,hh,0),.063)
  g.rod(grana,a(3.349,0,0),hh+.37,.071)
  g.rod(claro,a(3.349,hh+.359,0),.067,.069)
  g.rod(ink,a(3.349,hh-.075,0),.163,.091)
  g.pole(metal,a(3.349,1.46,0),a(3.71,.013,.442),.033)
  wall(a(3.349,0,0),.186,.235,hh+.37)
  asiento(a(1.939,hh,0),'columpio2',hh)
 }
 function esfera(p){
  // La fotografía 99 enseña el eje rojo y los tirantes oblicuos.
  // El diámetro y la altura del aro se estiman a partir del recuerdo.
  const R=1.533,h=1.38,sill=2.76,paso=sill/10,ext=R*cos(PI/8)
  const eje=move(p,0,0,0,PI*3/8),a=(x,y,z,yaw=0)=>move(eje,x,y,z,yaw)
  const r=y=>Math.sqrt(max(.01,R**2-(y-h)**2))
  const radio=y=>r(max(h,y))*cos(PI/8)
  const guia=y=>max(.787,radio(y))
  const colores=[0xe63d36,0xf2bc19,0x297ea5,0x1d8d64,0x358b4d,0x2493bc,0x2d648a,0xe64631]
  const pt=(i,y)=>a(r(y)*sin((i-.5)*PI/4),y,r(y)*cos((i-.5)*PI/4))
  for(let i=0;i<8;i++){
   const c=colores[i]
   // Las secciones libres corresponden a la salida bajo el puente.
   const meridiano=Array.from({length:21},(_,j)=>pt(i,j*sill/20))
   g.pipe(c,meridiano,.032,32,8,10)
   pieMetal(meridiano[0],.068)
   if(i!==0&&i!==4){
    const borde=(u,v)=>a((sin(u)>0?1.039:.839)*sin(u),v,.839*cos(u)),ang=(i-.5)*PI/4
    const inicio=borde(ang,sill+.61),fin=borde(ang+PI/4,sill+.61)
    g.pipe(ink,[pt(i,sill-.067),borde(ang,sill+.097),borde(ang,sill+.552),inicio,fin],.025,15,7,10)
    g.pole(c,fin,borde(ang+PI/4,sill+.01),.026,10)
    g.pole(c,borde(ang,sill+.3),borde(ang+PI/4,sill+.3),.019,10)
    g.orb(amarillo,inicio,.043,.043,.043,10);g.orb(metal,fin,.033,.033,.033,10)
   }
   for(let j=1;j<=10;j++){
    if(i===2&&j<=7||i%2&&j!==5&&j!==10||i%4===0&&j<5)continue
    const y=paso*j,b=pt(i,y),d=pt(i+1,y)
    g.pole(i===6&&j===5?claro:c,b,d,.026,10,9)
    for(const k of [b,d]){
     g.orb(c,k,.044,.044,.044,10)
     g.rod(j===5||j===10?claro:c,move(k,0,-.035,0),.071,.039,10)
    }
   }
  }
  for(const s of [-1,1]){
   g.pole(claro,pt(s===1?7:5,0),pt(s===1?5:7,2.484),.027,10)
   g.pole(0x5faab7,pt(s===1?7:5,h),pt(s===1?0:4,h),.025,10)
  }
  // Anillo de paso con hueco practicable, nunca una tapa sobre el palo.
  for(let i=0;i<18;i++){
   const alpha=tau*i/18
   const c=i%2?0xa35a2b:0xc27b41
   const tabla=move(eje,0,0,0,alpha)
   const pos=move(tabla,0,sill,0)
   // Muesca para pasar con sombrero y mochila por la cara de salida.
   const corte=i===4||i===5,contiguo=i===3||i===6
   const hueco=corte?.68:contiguo?.53:.422,bordeTabla=corte?.901:contiguo?.857:.786
   g.object(tablaAnillo(hueco,bordeTabla),c,pos,1,1,1,11)
   g.rod(ink,move(tabla,0,sill+.002,bordeTabla-.055),.009,.013,10)
   const borde=(x,y,z)=>move(tabla,x,y,z)
   for(const rad of [hueco,bordeTabla])g.pole(ink,borde(-.177*rad,sill-.047,rad),borde(.177*rad,sill-.047,rad),.026,10)
  }
  g.rod(0xbe2433,a(0,.011,0),sill+1.045,.049,8,16)
  g.rod(0xd34c3b,a(0,.38,0),2.164,.0496,8,16)
  g.rod(metal,a(0,sill+.956,0),.079,.054,8,12)
  g.orb(grana,a(0,sill+1.039,0),.072,.061,.072)
  pieMetal(a(0,0,0),.141)
  huella(a(.68,0,0,PI/2),.55,1.473)
  for(const s of [-1,1]){
   const c=s===1?colores[0]:colores[4],m=R*sin(PI/8)
   for(const k of [-1,1]){
    const b=a(k*m,0,s*ext)
    g.rod(c,b,h,.034,10)
    pieMetal(b,.072)
    const asa=(x,y,z)=>a(k*x,y,s*z)
    g.pipe(c,[asa(.292,1.805,radio(1.805)),asa(.274,2.186,1.235),asa(.269,2.512,1.129),asa(.248,2.763,1.056),asa(.253,3.126,.95),asa(.304,3.338,.822),asa(.328,sill+.61,.765)],.024,22,8,10)
   }
   for(let j=1;j<=4;j++){
    const y=j*paso
    g.pole(c,a(-m,y,s*ext),a(m,y,s*ext),.027,10,9)
    for(let k of [-1,1])g.pole(c,a(k*m,y,s*ext),a(k*r(y)*sin(PI/8),y,s*r(y)*cos(PI/8)),.021,10)
   }
   for(let j=1;j<=10;j++){
    const y=j*paso
    for(const k of [-1,1]){
     g.pole(0xd3c79f,a(k*.087,y,s*radio(y)),a(k*.175,y,s*radio(y)),.0278,10,10)
    }
   }
   const abajo=ext+.485
   const pared=u=>guia(u*sill)+.238-.357*smooth((u-.861)/.139)+.247*(1-smooth(u/.102))
   const cara=s===1?PI:0
   huella(a(0,0,s*abajo),.625,.565)
   register(s===1?'bola':'bolaB',a(0,0,s*abajo,cara),'trepador',s===1?'Bola · lado rojo':'Bola · lado verde',
    bola({a,s,sill,pared,abajo,ext,cara}),{radio:1.04,camara:s===1?1.26:-1.816,giroPalo:s===1?2.234:2.17})
  }
  // La barra suelta entre dos meridianos, a la altura justa para colgarse.
  const beta=PI/4,Rb=R*cos(PI/8)
  const fuera=u=>a((Rb+u)*sin(beta),0,(Rb+u)*cos(beta),beta+PI)
  register('murcielago',fuera(1),'trepador','Colgarse boca abajo',murcielago({barra:h,fuera,alto:eje.y+h+.035}),{radio:.85,colgada:true,camara:.62,zoom:2.9,inclinacion:.06})
  wall(eje,2.92,2.95,sill+.61)
 }

 function bajo(p,l){
  // Hiladas a soga con las juntas horizontales visibles y remate de rasilla.
  wall(p,.316,l,.459)
  g.box(0xdfb286,move(p,0,.207,0),.316,.414,l,2)
  for(let j=0;j<5;j++){
   const n=Math.ceil(l/.438),dx=l/n
   for(let i=0;i<=n;i++){
    let a=max(-l/2,-l/2+dx*(i-(j%2)*.5)),b=min(l/2,-l/2+dx*(i+1-(j%2)*.5))
    if(b-a<.049)continue
    const color=[0xb36241,0xae5835,0xa35936,0xb0674a,0xb3683e][Math.floor(rand(0,5))]
    g.box(color,move(p,0,.045+j*.082,(a+b)/2),.337,.071,b-a-.009,2)
   }
  }
  const n=Math.ceil(l/.331)
  for(let i=0;i<n;i++)g.box(0xcd845a,move(p,0,.436,(i+.5-n*.5)*l/n),.376,.057,l/n-.006,2)
 }
 function seto(p,len){
  const base=0x51672d
  wall(p,.607,len,1.215)
  g.box(0xc4b49e,move(p,0,.066,0),.816,.132,len,2)
  g.box(base,move(p,0,.623,0),.671,1.095,len,4)
  for(let z=-len/2+.11;z<len/2;z+=.129){
   const c=[0x48642f,0x536e31,0x5f782d,0x637b34,0x5b6730][Math.floor(rand(0,5))]
   for(let side of [-1,1]){
    let yo=rand(.31,.98)
    g.object(leaf,c,move(p,side*.3,yo,z,rand(0,PI)),rand(.115,.171),.322,.162,4)
   }
   g.object(leaf,c,move(p,0,1.079,z,rand(-.17,.17)),.485,rand(.134,.229),.224,4)
  }
  // Hojas sueltas en las caras y en el canto: brillan las que miran al sol.
  const verdes=[0x4d6b2d,0x5f8036,0x7b9a42,0x91ab4e,0x6b8a3a,0xa3b45a]
  for(let i=0,n=Math.floor(len*112);i<n;i++){
   const cara=i%5,z=rand(-len/2,len/2),y=rand(.2,1.17),lado=cara%2?1:-1
   const q=cara===4?move(p,rand(-.34,.34),rand(1.15,1.3),z,rand(0,tau)):move(p,lado*rand(.335,.415),y,z,rand(-.6,.6)+(lado>0?0:PI))
   const t=rand(.042,.075),v=verdes[min(5,Math.floor(rand(0,2.4)+(cara===4?3:y*2.6)))]
   g.object(hojita,v,q,t,t*1.5,t,4,cara===4?rand(-1.7,-1.1):rand(-.5,.5),rand(-.7,.7))
  }
 }
 function farola(p){
  const c=0x8c9398,base=0x677175
  wall(p,.148,.148,4.52)
  g.rod(base,p,.212,.112)
  g.rod(c,move(p,0,.085,0),3.955,.058,0,10,.041)
  g.rod(0x414f51,move(p,0,3.966,0),.21,.059,0,12,.125)
  g.rod(0xffedc4,move(p,0,4.159,0),.146,.125,0,12,.177)
  g.rod(0x566267,move(p,0,4.303,0),.029,.224,0,16)
  g.rod(c,move(p,0,4.325,0),.052,.225,0,16,.059)
  g.rod(base,move(p,0,4.372,0),.023,.047)
  g.box(base,move(p,.078,3.855,0),.169,.049,.044)
  g.box(c,move(p,.161,3.864,0),.146,.124,.196,0,0,.245)
  g.box(0xfff0cc,move(p,.236,3.883,0),.013,.111,.166,0,0,.245)
  g.pipe(ink,[move(p,.068,3.834,0),move(p,.105,3.604,0),move(p,.039,3.622,0),move(p,.062,3.723,0)],.006,13,4)
 }
 function papelera(p){
  for(const s of [-1,1])g.rod(ink,move(p,0,0,s*.276),.759,.021)
  g.pole(ink,move(p,0,.065,-.29),move(p,0,.065,.29),.019)
  g.rod(0x23533d,move(p,0,.235,0),.55,.208,0,14,.262)
  g.rod(0x102e29,move(p,0,.771,0),.012,.257,0,18)
  for(const h of [.261,.754])g.rod(0x163c2f,move(p,0,h,0),.027,h>.6?.27:.22,9,16)
  for(const s of [-1,1]){
   g.orb(ink,move(p,0,.752,s*.276),.028)
   g.pole(metal,move(p,0,.67,s*.255),move(p,0,.67,s*.299),.031,8,8)
  }
  g.pole(marfil,move(p,.231,.5,0),move(p,.244,.5,0),.064,0,12)
  g.pole(verde,move(p,.243,.5,0),move(p,.25,.5,0),.044)
  wall(p,.451,.49,.79)
 }
 function banco(p){
  g.orb(0x228789,move(p,.861,.588,0),.159,.111,.134)
  g.orb(0x166587,move(p,.861,.514,.116),.141,.017,.127)
  g.orb(amarillo,move(p,.861,.692,0),.019)
  g.orb(0xf4c148,move(p,.861,.59,.131),.043,.038,.007)
  g.orb(0x165461,move(p,.861,.591,.138),.033,.028,.004)
  for(const s of [-1,1]){
   g.orb(0x15313b,move(p,.861+.069*s,.627,.111),.007,.007,.006)
   g.pole(0xb67844,move(p,s*1.082,.785,-.229),move(p,s*1.093,.785,-.229),.029,1)
  }
  for(let s of [-1,1]){
   const a=(y,z)=>move(p,.793*s,y,z)
   g.pipe(0x32473f,[a(0,.222),a(.362,.206),a(.42,.194),a(.411,-.157),a(.284,-.162),a(0,-.221)],.03)
   g.pole(0x32473f,a(.257,-.155),a(.871,-.292),.027)
   g.pole(0x32473f,a(.006,.261),a(.006,-.29),.035)
  }
  for(let i=0;i<4;i++){
   const c=[0xc17a42,0xba7844,0xa9653b,0xcc894e][i]
   g.box(c,move(p,0,.468,.165-i*.114),2.167,.052,.098,1)
   for(let s of [-1,1])g.rod(0x514b44,move(p,.793*s,.493,.165-i*.114),.005,.014,8,7)
  }
  for(let s of [-1,1]){
   huella(move(p,s*.793,0,0),.26,.57)
   g.pipe(marfil,[move(p,.861+.096*s,.545,.075),move(p,.861+.086*s,.638,.066),move(p,.861,.697,0)],.003,7,4)
  }
  for(let i=0;i<2;i++)g.box(0xa15a2d,move(p,0,.659+.133*i,-.202-.026*i),2.167,.113,.054,1,-.19)
  for(let s of [-1,1])for(let i=0;i<2;i++)g.pole(ink,move(p,s*.794,.659+.133*i,-.184-.026*i),move(p,s*.794,.659+.133*i,-.163-.026*i),.011)
  wall(p,2.1,.469,.868)
  const q=move(p,0,.508,.139)
  bancos.push([q.x,q.y,q.z,q.yaw])
 }
 function arena(p,w,d,n){
  for(let j=0;j<53;j++){
   let x=Math.sin(75*j)*w*.446,z=Math.cos(28*j)*d*.454
   if(g===east){for(let k=0;k<6;k++){const h=move(p,x+.28*sin(k*6.86),.005,z+.182*cos(k+j),j+k*.56);h.y+=alturaArena(h);g.box(k%2?0xb67c48:0x946546,h,.126,.005,.009)}}
  }
  baseArena(p,w,d)
  for(let i=0;i<n;i++){
   const c=i%3===0?0xc49456:i%3===1?0xf8d197:0xd9ab74
   const q=move(p,rand(-w/2,w/2),.003,rand(-d/2,d/2),rand(0,PI));q.y+=alturaArena(q)
   g.object(leaf,c,q,rand(.016,.046),rand(.006,.014),rand(.014,.034),3)
  }
 }
 const A=(x,z,yaw=0)=>move(plaza,x,0,z,yaw)
 arena(A(.116,15.137),8.235,30.284,493)
 for(const [eje,ancho,largo] of salidas){
  g.polygon(albero,A(-4.002,eje),[[-largo,-.08],[0,0],[0,-.116],[-largo,-.116]],ancho,0,3)
 }
 for(const [a,b] of [[.112,6.83],[8.18,19.24],[20.7,30.524]])seto(A(-3.696,(a+b)/2),b-a)
 seto(A(-.355,.162,PI/2),6.82)
 seto(A(-2.87,30.55,PI/2),2.12)
 for(const [a,b] of [[0,3.6],[5.16,12.61],[14.126,21.32],[23.614,26.695]])bajo(A(4.281,(a+b)/2),b-a)
 for(const v of [6.536,15.425,24.546])farola(A(4.612,v))
 papelera(A(4.336,21.598))
 doble(A(-.32,3.79),'columpio',true)
 tobogan(A(-1.488,10.454,1.053),'azul','Tobogán azul',0x198fca,2.066,3.813,'rojo')
 esfera(A(.493,16.58,.22))
 tobogan(A(-.729,21.97,PI/2-.078),'lila','Tobogán de la casita',malva,1.652,2.953,'caseta')
 tobogan(A(-.837,28.281,2.325),'naranja','Tobogán naranja',naranja,1.597,2.78,'naranja')
 cerrarArena()
 parent.add(oeste.mesh(mat,'Parque infantil de la plaza'))
 function empalizada(p,len){
  const n=Math.floor(len/.157)
  wall(p,len,.106,.875)
  for(const y of [.189,.695])g.box(0xb69b69,move(p,0,y,.034),len,.076,.048,7)
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*len/n,h=rand(.811,.847)
   const c=i%4?0xd4c090:0xc2ac7b
   const post=move(p,x,.021,-.016)
   g.box(c,move(post,0,h/2,0),.089,h,.046,6)
   g.pole(c,move(post,0,h,-.023),move(post,0,h,.023),.0445,6,8)
   for(let y of [.189,.695])g.box(0x5d5b52,move(post,0,y-.021,-.024),.014,.014,.006,7)
  }
  for(const s of [-1,1])g.box(0xcbb789,move(p,s*len/2,.424,.042),.1,.864,.095,6)
 }
 function brezo(p,len){
  wall(p,len,.114,.956)
  g.box(0x684d2e,move(p,0,.433,0),len,.855,.069,5)
  for(let i=0;i<len*29;i++){
   const x=i/29-len/2
   for(const s of [-1,1]){
    const c=[0x563a22,0x684a2c,0x856445,0x392d20][Math.floor(rand(0,4))]
    g.pole(c,move(p,x,-.01,.035*s),move(p,x+rand(-.071,.071),rand(.85,.968),s*rand(.046,.068)),.016,0,4)
   }
  }
  for(const s of [-1,1]){
   for(let y of [.145,.458,.765])g.box(0x352e22,move(p,0,y,.055*s),len,.012,.007)
   g.rod(madera,move(p,s*len/2,0,0),1.032,.065,5)
  }
 }
 function caballito(base,c,tipo='caballo'){
  let p=base
  const duck=tipo==='pato',elefante=tipo==='elefante'
  wall(p,.891,.353,.916)
  huella(p,.738,.538)
  g.rod(hierro,p,.076,.188,8,14)
  g.rod(ink,move(p,0,.065,0),.026,.144,0,12)
  for(let i=0;i<6;i++)g.rod(metal,move(p,.149*cos(i*PI/3),.076,.149*sin(i*PI/3)),.016,.016,8,6)
  const spring=[]
  for(let i=0;i<=74;i++){
   const a=tau*i/12
   spring.push(move(p,.09*sin(a),.068+.291*i/74,.09*cos(a)))
  }
  g.pipe(0x238365,spring,.023,103,8,8)
  g.rod(ink,move(p,0,.346,0),.042,.13)
  // Un único pivote para la figura, las empuñaduras y la tabla.
  // El muelle permanece anclado al suelo y termina justo en la bisagra.
  const estructura=g,altura=.354
  g=grupo();p=local(0,-altura,0)
  const trompa=[[-.35,.30],[-.41,.42],[-.42,.57],[-.36,.665],[-.27,.655],[-.225,.56],[-.18,.47],[.02,.47],[.075,.60],[.1,.76],[.155,.89],[.26,.955],[.385,.93],[.465,.85],[.5,.72],[.53,.59],[.575,.5],[.63,.485],[.66,.53],[.705,.5],[.68,.415],[.59,.37],[.485,.405],[.42,.51],[.365,.6],[.3,.585],[.27,.47],[.275,.30],[.13,.30],[.11,.385],[0,.42],[-.13,.395],[-.16,.30]]
  const facing=elefante?trompa:duck?[[.055,.43],[.128,.704],[.149,.876],[.227,.949],[.365,.954],[.437,.906],[.449,.754],[.371,.682],[.268,.658],[.285,.52],[.33,.422],[.19,.309],[-.256,.309],[-.39,.422],[-.418,.609],[-.305,.531],[-.196,.507],[-.146,.422]]:
   [[.03,.433],[.148,.774],[.091,.967],[.236,.883],[.323,.88],[.486,.734],[.461,.636],[.392,.615],[.267,.677],[.288,.388],[.168,.288],[-.269,.302],[-.36,.448],[-.481,.346],[-.438,.576],[-.284,.591],[-.183,.45]]
  g.polygon(c,move(p,0,0,0),facing,.089,.018,9)
  g.polygon(duck?0x3487a9:elefante?0x7d2f1d:0xefad43,move(p,0,0,0),[[-.266,.436],[.104,.436],[.094,.496],[.034,.509],[-.194,.509],[-.253,.494]],.291,.009,9)
  if(duck){
   g.orb(0xf29518,move(p,.239,.972,0),.053,.052,.044)
   g.orb(amarillo,move(p,.182,.959,0),.043,.038,.041)
  }else if(elefante){
   g.pipe(0xb33f1c,[move(p,-.41,.55,0),move(p,-.475,.5,0),move(p,-.49,.41,0)],.014,10,7,9)
   g.orb(0x7d2f1d,move(p,-.49,.395,0),.024,.034,.024,9)
  }else{
   g.polygon(0x183f3b,p,[[.027,.509],[.102,.776],[.085,.866],[.016,.813],[.043,.782],[-.012,.702],[.011,.686],[-.03,.593]],.107,.011,9)
   g.polygon(0x193e39,p,[[-.356,.485],[-.398,.388],[-.481,.342],[-.45,.52],[-.385,.574],[-.329,.571]],.102,.008,9)
  }
  for(const s of [-1,1]){
   const f=(x,y,z=.054)=>move(p,x,y,s*z)
   if(duck){
    g.polygon(0xf0941c,f(0,0),[[-.341,.477],[-.266,.398],[-.18,.346],[-.05,.362],[.015,.423],[-.03,.457],[-.226,.439]],.019,.005,9)
    g.pipe(0xe37928,[f(.409,.736,.06),f(.46,.742,.06),f(.558,.742,.06)],.005,6)
    g.polygon(0xf69526,f(0,0),[[.119,.594],[.273,.605],[.277,.644],[.136,.632]],.015,.003,9)
    g.polygon(0xe4c070,f(0,0),[[.113,.609],[.275,.619],[.274,.627],[.118,.62]],.021,.001,9)
    g.orb(0xff9a27,f(.263,.779),.034,.021,.009)
    g.orb(0xffbe38,f(.296,.752),.043,.022,.008)
    g.orb(0xb64920,f(.506,.774),.014,.008,.006)
   }else if(elefante){
    // Oreja grande, uñas y colmillo recortados aparte, como en los paneles de madera.
    g.polygon(0xc9481f,f(0,0,.062),[[.13,.875],[.225,.9],[.3,.84],[.315,.73],[.27,.63],[.19,.585],[.115,.63],[.085,.75]],.026,.007,9)
    g.polygon(0xf39a5e,f(0,0,.074),[[.15,.83],[.215,.85],[.265,.80],[.272,.73],[.24,.665],[.185,.64],[.135,.675],[.118,.755]],.012,.003,9)
    g.polygon(marfil,f(0,0,.056),[[.405,.61],[.455,.63],[.52,.6],[.57,.625],[.53,.565],[.46,.565]],.022,.005,9)
    for(const x of [-.31,-.255,-.2,.17,.215])g.orb(marfil,f(x,.318,.05),.017,.014,.008)
    for(const [x,y] of [[.545,.545],[.585,.487],[.5,.62]])g.pole(0xb33f1c,f(x-.025,y-.03,.046),f(x+.02,y+.012,.046),.005,9,5)
    g.pipe(0x7d2f1d,[f(.375,.668,.052),f(.4,.645,.053),f(.435,.65,.052)],.006,8,5)
   }else{
    g.polygon(0xfce6b2,f(0,0),[[.385,.771],[.488,.727],[.469,.644],[.417,.623],[.337,.683]],.017,.006)
    g.orb(ink,f(.45,.705,.068),.012,.01,.004)
    g.pipe(0xc95232,[f(.301,.876,.061),f(.193,.818,.061),f(.226,.719,.061),f(.367,.683,.061),f(.393,.766,.061)],.013,11)
    g.orb(amarillo,f(.228,.73,.079),.031,.031,.011)
    g.orb(0xf6d26a,f(-.308,.45),.039,.039,.009)
    g.orb(0x346549,f(-.308,.45,.065),.018,.018,.008)
    g.pipe(0x21533f,[f(.167,.869,.053),f(.13,.775,.057),f(.076,.618,.061)],.013,8)
    g.pipe(0xd7893c,[f(.136,.884,.05),f(.146,.837,.06),f(.142,.801,.054)],.01,6)
   }
   for(const x of [-.21,.048])g.orb(metal,f(x,.379,.071),.017,.017,.007)
   g.pole(ink,f(.205,.718,.097),f(.205,.718,.217),.031,9)
   for(let j=0;j<5;j++)g.pole(0x344442,f(.205,.718,.111+.02*j),f(.205,.718,.12+.02*j),.033)
   g.orb(0xffc442,f(.182,.309,.258),.032,.032,.014)
  }
  if(duck)g.polygon(0xff8024,p,[[.375,.823],[.546,.803],[.585,.746],[.559,.709],[.368,.712]],.097)

  g.pole(ink,move(p,.205,.718,-.217),move(p,.205,.718,.217),.026)
  g.pole(metal,move(p,.178,.309,-.257),move(p,.178,.309,.257),.024)
  for(let s of [-1,1]){
   const ox=elefante?.098:0
   g.orb(marfil,move(p,.299+ox,.813,s*.053),.046,.044,.013)
   g.orb(ink,move(p,.311+ox,.813,s*.068),.022,.025,.009)
   g.orb(marfil,move(p,.318+ox,.824,s*.077),.007,.008,.004)
   g.orb(amarillo,move(p,.205,.718,s*.214),.038)
   g.orb(ink,move(p,.205,.718,s*.249),.017,.017,.007)
   g.orb(claro,move(p,.205,.718,s*.257),.01,.01,.004)
   g.pole(ink,move(p,.18,.309,s*.127),move(p,.18,.309,s*.259),.032)
  }
  const pivote=new T.Group()
  pivote.position.set(base.x,base.y+altura,base.z);pivote.rotation.y=base.yaw
  const mesh=g.mesh(mat,{pato:'Patito',elefante:'Elefante',caballo:'Caballito'}[tipo]+' · asiento de muelle')
  pivote.add(mesh);parent.add(pivote);g=estructura
  const s={muelle:true,freq:duck?13:elefante?8.4:10,activo:false,mesh}
  swings.push(s)
  const a=(x,y,z)=>move(base,x,y,z,PI/2)
  register(tipo,a(.005,0,.647),'muelle','Montar en el '+{pato:'patito',elefante:'elefante',caballo:'caballo'}[tipo],
   muelle({a,mesh,osc:s,altura,w:duck?6.4:elefante?5.1:5.9,alto:elefante?.52:.6}),{radio:.961,camara:duck?-2.18:elefante?-2.45:-2.77})
 }
 // Fuste irregular: costillas que giran un poco, bultos y la corteza del sombreador.
 function tronco(puntos,radios,color,lados=13,anillos=17){
  const curva=new T.CatmullRomCurve3(puntos.map(q=>new V(q.x,q.y,q.z)),false,'centripetal')
  const q=new T.TubeGeometry(curva,anillos,1,lados,false),pos=q.attributes.position,n=q.attributes.normal,rgb=[],w=rand(0,9),c=new T.Color()
  for(let i=0;i<=anillos;i++){
   const t=i/anillos,k=t*(radios.length-1),j=min(radios.length-2,Math.floor(k)),r0=mix(radios[j],radios[j+1],k-j),o=curva.getPointAt(t)
   for(let l=0;l<=lados;l++){
    const m=i*(lados+1)+l,al=l/lados*tau,ruga=sin(5*al+w+2.3*t)*.055+sin(3*al-w+5.1*t)*.05+.035*sin(8*al+17*t+w)*sin(23*t+w)
    const r=r0*(1+ruga)
    pos.setXYZ(m,o.x+n.getX(m)*r,o.y+n.getY(m)*r,o.z+n.getZ(m)*r)
    c.setScalar(.93+1.5*ruga);rgb.push(c.r,c.g,c.b)
   }
  }
  q.setAttribute('color',new T.Float32BufferAttribute(rgb,3));q.computeVertexNormals()
  g.object(q,color,local(),1,1,1,12);q.dispose()
 }
 function pino(p,h,lean){
  const color=rand(0,1)<.45?0x9c7c62:0x8c6d56
  const crown=move(p,lean,h,rand(-.84,.84))
  const fork=move(p,lean*.43,h*.593,0)
  tronco([move(p,0,-.05,0),move(p,lean*.05,h*.17,0),move(p,lean*.3-.05*lean,h*.38,.06*lean),fork],[.262,.216,.186,.156],color)
  tronco([fork,local(mix(fork.x,crown.x,.5)+.12*cos(h*9),mix(fork.y,crown.y,.5),mix(fork.z,crown.z,.5)+.12*sin(h*9)),crown],[.156,.124,.088],color,9,9)
  wall(p,.36,.359,6.22)
  huella(p,.884,.905)
  for(let k=0;k<4;k++){
   let a=tau*k/4+rand(-.29,.29)
   const end=move(crown,2.14*cos(a),-.46,2.14*sin(a))
   const origen=move(fork,0,rand(-.34,.66),0)
   tronco([origen,local(mix(origen.x,end.x,.5),mix(origen.y,end.y,.5)-.16,mix(origen.z,end.z,.5)),end],[.116,.086,.054],color,7,7)
   const horquilla=local(mix(origen.x,end.x,.511),mix(origen.y,end.y,.511),mix(origen.z,end.z,.511))
   g.pole(0x604632,horquilla,move(end,-.89*sin(a),.44,1.012*cos(a)),.067,5,7,.027)
   g.object(leaf,0x354e30,move(end,-.94*sin(a),-.25,.93*cos(a),a),1.58,.699,1.531,4)
   tronco([move(p,0,.34,0),move(p,.23*cos(a),.09,.23*sin(a)),move(p,.62*cos(a),-.03,.62*sin(a))],[.13,.088,.03],color,7,6)
   for(let j=0;j<4;j++){
    const c=[0x24432e,0x375733,0x547038,0x627d41][j]
    g.object(leaf,c,move(end,rand(-1.07,1.077),.29*j+rand(-.168,.168),rand(-1.021,1.021),rand(0,PI)),
     rand(1.38,1.981),rand(.633,1.123),rand(1.39,1.91),4)
   }
  }
  g.object(leaf,0x526a34,crown,3.126,1.19,3.136,4)
  for(let i=0;i<62;i++){
   const a=rand(0,tau),r=rand(.239,2.71)
   const base=move(p,r*cos(a),.008,r*sin(a),a)
   g.box(i%2?0xa57443:0x996c49,base,.01,.004,rand(.05,.178),1)
  }
 }
 g=east;parent=recinto(levante)
 const B=(x,z,a=0)=>move(levante,x,0,z,a)
 arena(B(.12,.115),14.016,15.496,338)
 empalizada(B(-6.774,-3.22,PI/2),8.94)
 empalizada(B(-6.774,5.195,PI/2),4.97)
 empalizada(B(-4.901,-7.568),3.774)
 empalizada(B(2.915,-7.568),8.076)
 brezo(B(-2.486,6.824),4.53)
 banco(B(3.77,6.192,PI))
 banco(B(-5.814,-3.057,PI/2))
 doble(B(-2.879,3.405,PI),'levante')
 caballito(B(4.96,3.806,.11),0x35734b)
 caballito(B(-.337,-1.554,.412),amarillo,'pato')
 caballito(B(3.35,-2.35,-.5),0xf57a2e,'elefante')
 tobogan(B(.839,-5.477,.284),'rojo','Casita de Levante · tobogán rojo',0xec4b21,1.627,3.024,'torre')
 tobogan(B(4.723,.628,-1.336),'verde','Tobogán verde',0x269255,1.599,2.776,'rojo')
 for(const [x,z,h,lean] of [[-5.86,5.71,7.88,.59],[-.129,5.552,9.1,.14],[2.12,5.123,8.52,-.72],[6.162,5.372,8.939,.61],
  [-5.788,.191,8.876,.31],[-.914,-.273,8.018,-.647],[6.343,1.884,8.622,-.887],[-4.456,-5.788,9.787,-.37],
  [3.434,-6.534,8.166,.366],[6.117,-5.12,9.17,.411]])pino(B(x,z),h,lean)
 cerrarArena()
 parent.add(east.mesh(mat,'Parque infantil de levante'))
 function despejar(p,bici=false,palo=false){
  const q=mat.userData.paso.value
  if(palo)q.set(p.x,p.y+.74,p.z,.963)
  else if(p&&Math.abs(p.x-587)<18&&Math.abs(p.z-347)<19)q.set(p.x,p.y+.006,p.z,bici?.55:.39)
  else q.w=0
 }
 // El primer paso busca una boca del seto o una abertura de la valla.
 // Probar el ancho de Anahí evita salir mirando a un columpio o a un poste.
 const bocas=[salidas.map(([z])=>A(-4.002,z)),[B(-6.92,1.975),B(-2.093,-7.75)]]
 function haciaCamino(p,choca){
  let mejor=-Infinity,a=0
  for(const objetivo of bocas[p.x<300?0:1]){
   const x=objetivo.x-p.x,z=objetivo.z-p.z,distancia=hypot(x,z)
   for(const giro of [0,.449,-.449,.943,-.943,1.571,-1.571,PI]){
    const angulo=atan2(x,z)+giro,dx=sin(angulo),dz=cos(angulo)
    let d=.164
    for(;d<1.38;d+=.161)if(choca({x:p.x+d*dx,z:p.z+d*dz},p.y,.29))break
    const puntos=3*d-Math.abs(giro)-.081*distancia
    if(puntos>mejor){mejor=puntos;a=angulo}
   }
  }
  return a
 }
 return {walls,polvo,update,ponerMarca,juegos,bancos,despejar,haciaCamino}
}

export {grupo,pintura}
