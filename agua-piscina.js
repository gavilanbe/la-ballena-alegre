// El agua de las piscinas. Los vasos están abiertos de verdad en la solera: tienen
// paredes y fondo de gresite, y encima una lámina transparente que refleja el cielo
// y recuerda los golpes. Por eso se ven las piernas al nadar y los aros hundidos.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {poolOutline} from './model.js'
const {PI,sin,cos,min,max,abs,hypot,sqrt,exp,random}=Math,TAU=PI*2
// La física ya necesita las sombrillas de ambiente.js: es ella quien nos da el contorno.
let vaso=()=>0
export const conVasos=f=>{vaso=f}
export const hayVaso=(x,z)=>vaso(x,z)>0
const sat=u=>max(0,min(1,u)),suave=u=>(u=sat(u))*u*(3-2*u),mix=(a,b,f)=>a+(b-a)*f
export const NIVEL=.18
const GIRO=.062
export const aGrande=(u,r)=>[263.25+u*cos(GIRO)+r*sin(GIRO),421.55+r*cos(GIRO)-u*sin(GIRO)]
export const deGrande=(x,z)=>[(x-263.25)*cos(GIRO)-(z-421.55)*sin(GIRO),(x-263.25)*sin(GIRO)+(z-421.55)*cos(GIRO)]
// La grande se hunde hacia el tobogán, como todas: donde se hace pie y donde no.
const honduraGrande=u=>-1.2-1.0*suave((u+5)/11)
export function fondo(x,z,k=vaso(x,z)){
 return k===1?honduraGrande(deGrande(x,z)[0]):k===2?-.76:k===3?-1.5:k===4?-.86:-1.25
}
const golpes=Array.from({length:8},()=>new T.Vector4(0,0,-99,0))
const propios={golpes:{value:golpes},cuerpo:{value:new T.Vector4(0,0,.4,0)},spa:{value:0},orca:{value:new T.Vector4()}}
let turno=0,reloj=0,gotas=null,orcaMalla=null,arosMalla=null
export const agua={
 aros:[],ultimo:{x:0,z:0,k:0,t:-99},
 orca:{x:327.4,z:427.2,yaw:2.4,balanceo:0,cabeceo:0,hunde:0,v:0},
 // Fuerza 0..1 y algo más: de un toque a la bomba de la tarde.
 impacto(x,z,fuerza){
  golpes[turno++%8].set(x,z,reloj,fuerza)
  if(fuerza>.3)agua.ultimo={x,z,k:fuerza,t:reloj}
  gotas?.corona(x,z,fuerza)
 },
 get reloj(){return reloj},
 burbujas(x,y,z,n=1){gotas?.burbujas(x,y,z,n)},
 sombra(p,dentro){propios.cuerpo.value.set(p.x,p.z,.42,dentro?1:0)},
 set spa(v){propios.spa.value=v},get spa(){return propios.spa.value},
 echarAros(){
  // Cinco, repartidos: dos donde se hace pie y tres en lo hondo.
  const sitios=[[-8.5,2],[-3.5,-3.2],[2.5,3],[6.5,-1.8],[10.2,2.4]]
  agua.aros=sitios.map(([u,r],i)=>{
   const [x,z]=aGrande(u+1.6*(random()-.5),r*(random()<.5?-1:1)+1.2*(random()-.5))
   return {i,x,z,y:NIVEL+.3,hasta:fondo(x,z,1)+.06,giro:random()*TAU,t:-.12*i,cogido:false}
  })
 }
}

const comun=`
 uniform sampler2D noiseMap;uniform float clockS;uniform vec4 golpes[8];uniform float spa;uniform vec4 orca;
 // Distancia a la línea de flotación de la hinchable.
 float casco(vec2 p){p=vec2(orca.w*(p.x-orca.x)-orca.z*(p.y-orca.y),orca.z*(p.x-orca.x)+orca.w*(p.y-orca.y));float a=max(0.,-p.y);return length(vec2(p.x/(.44*(1.-.55*a)),p.y/1.06))-1.;}
 varying vec3 vPos;varying vec3 vN;varying vec2 vUv2;
 vec2 noise2(vec2 p){return texture2D(noiseMap,p/256.).rg-.5;}
 float caustica(vec2 p,float t){
  vec2 w=noise2(p*1.1+vec2(.3,-.22)*t)*.5;
  float a=texture2D(noiseMap,p*.105+w*.05+vec2(.011,.007)*t).b,b=texture2D(noiseMap,p.yx*.089-w*.04+vec2(-.009,.012)*t+.37).b;
  return min(a,b)*1.5+.35*a*b;
 }
 // Cada golpe abre un frente que se aleja y se apaga. xy, pendiente. z, espuma.
 vec3 ondas(vec2 p,float t){
  vec3 o=vec3(0.);
  for(int i=0;i<8;i++){
   float edad=t-golpes[i].z,F=golpes[i].w;
   if(edad<0.||edad>5.)continue;
   vec2 d=p-golpes[i].xy;float r=length(d),f=r-(.25+1.9*edad);
   float env=F*exp(-abs(f)*1.7)*exp(-edad*.95);
   o.xy+=d/max(.05,r)*cos(f*8.5)*env*1.2;
   float roto=noise2(p*9.+t*.8).x+.5;
   o.z+=F*smoothstep(.25,.62,exp(-edad*.85)*(1.15-r/(.55+1.35*F+.5*edad))+.42*roto-.2)*exp(-edad*.7);
   o.z+=.5*F*smoothstep(.13,.0,abs(f+.1*roto))*exp(-edad*1.5);
  }
  return o;
 }`
const vertice=`
 attribute vec2 uv2;varying vec3 vPos;varying vec3 vN;varying vec2 vUv2;
 void main(){vPos=(modelMatrix*vec4(position,1.)).xyz;vN=normal;vUv2=uv2;gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);}`

function contornos(){
 const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*cos(GIRO)+j*d*sin(GIRO))/2,z+(j*d*cos(GIRO)-i*w*sin(GIRO))/2])
 const corro=(x,z,r,n)=>Array.from({length:n},(_,i)=>[x+r*cos(TAU*i/n),z+r*sin(TAU*i/n)])
 return [[1,rect(263.25,421.55,25,12.4)],[2,rect(242,420.5,6.6,6.75)],[3,corro(296,421.6,7.2,20)],[4,corro(309,440.34,2.163,36)],[5,poolOutline]]
}
export function crearVasos(scene,uniforms,{palette,output}){
 const todos={...uniforms,...propios}
 const B={p:[],n:[],u:[],i:[]},S={p:[],n:[],u:[],i:[]}
 const punto=(o,x,y,z,nx,ny,nz,u,v)=>{o.p.push(x,y,z);o.n.push(nx,ny,nz);o.u.push(u,v);return o.p.length/3-1}
 for(const [k,linea] of contornos()){
  const area=T.ShapeUtils.area(linea.map(([x,z])=>new T.Vector2(x,z)))
  // Paredes: el gresite sigue el desarrollo del borde y baja hasta donde toque.
  let largo=0
  linea.forEach(([x,z],j)=>{
   const [X,Z]=linea[(j+1)%linea.length],l=hypot(X-x,Z-z),s=area>0?1:-1,nx=-(Z-z)/l*s,nz=(X-x)/l*s,n=max(1,Math.ceil(l/1.2))
   let a0,b0
   for(let i=0;i<=n;i++){
    const f=i/n,px=mix(x,X,f),pz=mix(z,Z,f),y=fondo(px,pz,k)
    const a=punto(B,px,.21,pz,nx,0,nz,largo+l*f,.21),b=punto(B,px,y,pz,nx,0,nz,largo+l*f,y)
    if(i)B.i.push(a0,a,b,a0,b,b0)
    a0=a;b0=b
   }
   largo+=l
  })
  if(k===4){
   // El banco corrido del hidromasaje, donde se sienta una.
   const base=B.p.length/3,c=[309,440.34]
   linea.forEach(([x,z],j)=>{
    const f=1.32/2.163,X=mix(c[0],x,f),Z=mix(c[1],z,f),a=TAU*j/linea.length,nx=-cos(a),nz=-sin(a)
    punto(B,x,-.36,z,0,1,0,x,z);punto(B,X,-.36,Z,0,1,0,X,Z)
    punto(B,X,-.36,Z,nx,0,nz,a*1.32,-.36);punto(B,X,-.86,Z,nx,0,nz,a*1.32,-.86)
    const s=base+j*4,t=base+(j+1)%linea.length*4
    B.i.push(s,s+1,t,t,s+1,t+1,s+2,s+3,t+2,t+2,s+3,t+3)
   })
  }
  if(k===1){
   const nu=25,nr=4,base=B.p.length/3
   for(let i=0;i<=nu;i++)for(let j=0;j<=nr;j++){const u=-12.5+25*i/nu,r=-6.2+12.4*j/nr,[x,z]=aGrande(u,r);punto(B,x,honduraGrande(u),z,0,1,0,u,r)}
   for(let i=0;i<nu;i++)for(let j=0;j<nr;j++){const a=base+i*(nr+1)+j;B.i.push(a,a+1,a+nr+1,a+1,a+nr+2,a+nr+1)}
  }
  for(const [o,y] of [[B,null],[S,NIVEL]]){
   if(o===B&&k===1)continue
   const base=o.p.length/3
   for(const [x,z] of linea)punto(o,x,y??fondo(x,z,k),z,0,1,0,...(k<3?deGrande(x,z):[x,z]))
   for(const t of T.ShapeUtils.triangulateShape(linea.map(([x,z])=>new T.Vector2(x,z)),[]))o.i.push(base+t[2],base+t[1],base+t[0])
  }
 }
 const malla=(o,mat,nombre)=>{
  const g=new T.BufferGeometry().setIndex(o.i)
  for(const [id,a,n] of [['position',o.p,3],['normal',o.n,3],['uv2',o.u,2]])g.setAttribute(id,new T.Float32BufferAttribute(a,n))
  const m=new T.Mesh(g,mat);m.name=nombre;scene.add(m);return m
 }
 const cuenco=malla(B,new T.ShaderMaterial({uniforms:todos,side:T.DoubleSide,vertexShader:vertice,fragmentShader:palette+comun+`
  uniform vec4 cuerpo;
  void main(){
   float t=clockS;vec3 rayo=vPos-cameraPosition;float len=length(rayo);vec3 dir=rayo/len;
   bool bajo=cameraPosition.y<.18;
   float honda=max(0.,.18-vPos.y),suelo=step(.5,vN.y);
   // La refracción acerca el fondo y lo mece con la lámina que tiene encima.
   float baja=sqrt(1.-(1.-dir.y*dir.y)/1.77),camino=bajo?len:honda/baja;
   vec2 arriba=bajo?vPos.xz:vPos.xz-normalize(dir.xz+1e-5)*honda*.45;
   vec3 golpe=ondas(arriba,t);
   vec2 mece=noise2(arriba*2.3+vec2(.6,-.45)*t)*.13+noise2(arriba*6.+vec2(-.8,.9)*t)*.035+golpe.xy*.1;
   vec2 q=vUv2+(bajo?vec2(0.):mece*min(1.,honda)*vec2(1.,mix(.35,1.,suelo)));
   vec2 g=q*6.6,c=floor(g),e=abs(fract(g)-.5);
   float w=fwidth(g.x)+fwidth(g.y),cerca=1.-smoothstep(.35,1.1,w);
   float junta=smoothstep(.5-.05-.5*w,.5,max(e.x,e.y))*cerca;
   float suerte=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5);
   vec3 col=mix(vec3(.56,.92,.96),vec3(.70,.98,.99),mix(.5,suerte,cerca));
   if(suerte>.93)col=mix(col,vec3(.30,.74,.90),.6*cerca);
   // Cenefa marina bajo la coronación, en damero.
   float cenefa=(1.-suelo)*step(-.12,q.y);
   col=mix(col,mix(vec3(.05,.27,.55),vec3(.16,.47,.74),step(.5,fract((c.x+c.y)*.5))),cenefa*.92);
   col=mix(col,vec3(.80,.95,.96),junta*.55);
   float luz=mix(.70+.26*max(0.,dot(vN,normalize(sun))),1.,suelo);
   luz*=1.-.16*(1.-exp(-honda*.6));
   float red=caustica(vPos.xz+vec2(vPos.y*.6*(1.-suelo))+golpe.xy*.16,t)*(1.-dusk*.72)*(1.-.92*nublo);
   col*=luz*(.80+.09*red);
   col+=vec3(.42,.46,.36)*smoothstep(.34,1.05,red)*mix(.45,1.,suelo)*exp(-honda*.12);
   // Su sombra en el fondo, movida por el agua.
   float s=length(vPos.xz-cuerpo.xy-vec2(.36,.30)*honda+mece*.8);
   col*=1.-.42*cuerpo.w*suelo*(1.-smoothstep(cuerpo.z*.35,cuerpo.z*1.35,s));
   if(vPos.x>305.)col*=1.-.40*suelo*(1.-smoothstep(-.35,.35,casco(vPos.xz-vec2(.36,.30)*honda+mece*.7)));
   vec3 azul=mix(vec3(.03,.60,.84),vec3(.05,.22,.44),dusk);
   col=mix(col,azul,1.-exp(-camino*(bajo?.13:.235)));
   // Focos sumergidos: se encienden al caer la tarde, como en la foto de noche.
   if(dusk>.02){
    float foco=0.;
    for(int i=0;i<4;i++){vec2 d=vPos.xz-vec2(253.+7.*float(i),427.4-.43*float(i));foco+=exp(-dot(d,d)*.09)*1.1;}
    foco+=exp(-pow(length(vPos.xz-vec2(296.,421.6))-7.,2.)*.12)*.55+exp(-pow(length(vPos.xz-vec2(326.,428.))-6.,2.)*.05)*.45;
    col+=vec3(.36,.66,.60)*foco*dusk*(.5+.35*red);
   }
   if(nublo>0.)col=mix(col,mix(col,vec3(dot(col,vec3(.3,.45,.25))),.30)*vec3(.54,.62,.66),nublo);
   vec3 fin=mix(srgb(clamp(col,0.,1.)),haze,smoothstep(68.,185.,len));
   gl_FragColor=vec4(nocturno(fin),1.);
   ${output}
  }`}),'Vasos de las piscinas')
 const lamina=malla(S,new T.ShaderMaterial({uniforms:todos,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:vertice,fragmentShader:palette+comun+`
  uniform float cortina;
  float azar(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*43758.5453);}
  // Los aros de la lluvia.
  vec2 llueve(vec2 p,float k,float s,float t){vec2 g=floor(p*k),f=fract(p*k)-.5;float h=azar(g+s),q=t*(1.1+.5*h)+h*7.,a=fract(q),on=step(azar(g+s+floor(q)),.25+.6*cortina);vec2 d=f-.42*(vec2(azar(g+3.1+s),azar(g+7.7+s))-.5);float r=length(d);return on*d/max(r,.01)*sin(46.*(r-.42*a))*smoothstep(.09,0.,abs(r-.42*a))*(1.-a);}
  void main(){
   float t=clockS;vec2 p=vPos.xz;vec3 rayo=vPos-cameraPosition;float len=length(rayo);vec3 dir=rayo/len;
   vec3 golpe=ondas(p,t);
   float lejos=exp(-len*.035);
   vec2 mansa=noise2(p*vec2(1.7,2.1)+vec2(.42,.3)*t)*.55+noise2(p*vec2(4.6,5.3)+vec2(-.7,.85)*t)*.34*lejos+noise2(p*13.+vec2(1.2,-1.1)*t)*.16*lejos*lejos;
   float corro=length(p-vec2(309.,440.34));
   float hierve=corro<2.2?spa:0.;
   mansa+=hierve*(noise2(p*17.+vec2(3.,-4.)*t)*1.6+noise2(p*31.-5.*t));
   if(cortina>.01&&lejos>.3)mansa+=(llueve(p,3.4,0.,t)+llueve(p+.17,2.3,5.,t)+llueve(p+.4,4.9,9.,t))*min(1.,cortina*1.5)*lejos;
   vec3 n=normalize(vec3(mansa.x*.30+golpe.x*.55,1.,mansa.y*.30+golpe.y*.55));
   if(cameraPosition.y<.18){
    // Desde dentro: ventana de luz arriba y espejo azul alrededor.
    float c=dot(dir,n),v=smoothstep(.55,.75,c);
    vec3 a=mix(vec3(.05,.46,.74),mix(vec3(.80,.97,1.),vec3(.98,.72,.52),dusk),v);
    a+=vec3(.3)*smoothstep(.4,1.,caustica(p,t))*(1.-v);
    gl_FragColor=vec4(nocturno(srgb(clamp(a+golpe.z*.5,0.,1.))),mix(.94,.55,v));
   }else{
    vec3 r=reflect(dir,n);r.y=abs(r.y);
    float F=.025+.86*pow(1.-clamp(dot(-dir,n),0.,1.),4.2);
    F=min(F,.72);
    vec3 cielo=sky(normalize(r));
    vec3 tinte=srgb(mix(vec3(.10,.62,.86),vec3(.10,.26,.48),dusk))*(1.-.38*nublo);
    float alfa=F+.13*(1.-F);
    vec3 c=mix(tinte,cielo,F/alfa);
    // El sol se parte en chispas en la cara de cada onda.
    vec3 h=normalize(normalize(sun)-dir);
    float chispa=smoothstep(.9905,.9975,dot(normalize(vec3(n.x*1.7,n.y,n.z*1.7)),h));
    chispa*=(.35+.65*smoothstep(-.1,.3,noise2(p*21.+3.*t).x))*(1.-nublo);
    c=mix(c,mix(vec3(1.),vec3(1.,.78,.5),dusk),chispa);alfa=max(alfa,chispa*.95);
    float cresta=smoothstep(.17,.36,mansa.x+.5*mansa.y)*.16*lejos;
    c=mix(c,vec3(.75,.95,1.),cresta);alfa=max(alfa,cresta+.1);
    // La espuma es de burbujas: tupida donde rompe y a jirones según se deshace. Un velo liso blanquearía a quien se baña.
    float grano=noise2(p*15.+vec2(.5,-.4)*t).x+.75*noise2(p*37.+vec2(-.6,.9)*t).y;
    float rota=smoothstep(.02,.16,golpe.z)*smoothstep(0.,.30,golpe.z-.40+.95*grano);
    float espuma=clamp(rota+hierve*(.2+.7*smoothstep(-.12,.42,noise2(p*23.+vec2(3.,2.4)*t).x+.8*noise2(p*41.-4.*t).y+.18*sin(corro*6.-t*3.))),0.,1.);
    if(p.x>305.){float d=casco(p+mansa*.10);espuma=max(espuma,.85*smoothstep(.17,.03,abs(d-.05)));alfa=max(alfa,.5*(1.-smoothstep(-.1,.0,d)));}
    c=mix(c,mix(vec3(.93,.985,1.),vec3(1.,.86,.74),dusk),espuma);alfa=max(alfa,espuma*.9);
    c=mix(c,haze,smoothstep(68.,185.,len));
    gl_FragColor=vec4(nocturno(c),alfa);
   }
   ${output}
  }`}),'Reflejos en los vasos')
 lamina.renderOrder=-5
 gotas=crearGotas(scene)
 orcaMalla=crearOrca(scene);arosMalla=crearAros(scene)
 agua.echarAros()
 for(const a of agua.aros){a.y=a.hasta;a.t=9}
 cuenco.geometry.computeBoundingBox()
 const caja=cuenco.geometry.boundingBox
 return {
  ver(frustum){cuenco.visible=lamina.visible=frustum.intersectsBox(caja)},
  update(t,dt){
   // Con el reloj del agua parado no hay golpes futuros que esperar.
   if(t<reloj)for(const g of golpes)g.z=-99
   reloj=t;gotas.avanzar(dt)
   for(const a of agua.aros){
    a.t+=dt
    if(a.t<0||a.cogido)continue
    a.y=a.y>NIVEL?a.y-dt*2.4:mix(a.y,a.hasta,1-exp(-dt*1.9))
   }
   arosMalla();orcaMalla(t)
  }
 }
}

// Gotas y burbujas comparten instancias: unas caen y otras suben.
function crearGotas(scene){
 const N=420,m=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),new T.MeshLambertMaterial({emissive:0x4f98b0,emissiveIntensity:.45}),N)
 m.name='Salpicaduras de la piscina';m.frustumCulled=false;m.castShadow=false
 m.boundingBox=new T.Box3(new T.Vector3(236,-3,410),new T.Vector3(337,9,444));m.boundingSphere=new T.Sphere(new T.Vector3(286,0,427),70)
 const L=Array.from({length:N},()=>({v:0})),M=new T.Matrix4(),q=new T.Quaternion(),P=new T.Vector3(),E=new T.Vector3(),up=new T.Vector3(0,1,0),V=new T.Vector3()
 const blanca=new T.Color(0xffffff),azul=new T.Color(0xb9ecf8)
 for(let i=0;i<N;i++)m.setColorAt(i,blanca)
 let k=0,vivas=0;m.count=0;scene.add(m)
 const nace=(x,y,z,vx,vy,vz,s,vida,sube,c)=>{const g=L[k++%N];Object.assign(g,{x,y,z,vx,vy,vz,s,v:vida,m:vida,sube,c});vivas=1}
 return {
  corona(x,z,F){
   const n=Math.round(22+150*min(1.1,F))
   for(let i=0;i<n;i++){
    // La mitad abre corona; el resto sube recto por el hueco que deja el cuerpo.
    const a=random()*TAU,centro=i%2,r=centro?.12*random():.24+.2*F,vr=centro?.45*random():(.9+1.5*random())*(.45+.75*F)
    const vy=centro?(1.6+random()*5.9)*(.35+.75*F):(1.3+1.7*random())*(.45+.8*F)
    nace(x+r*cos(a),NIVEL+.03,z+r*sin(a),cos(a)*vr,vy,sin(a)*vr,(.03+.075*random()*random()+.02*random())*(.75+.6*F),2.4,false,random()<.6?blanca:azul)
   }
  },
  burbujas(x,y,z,n){for(let i=0;i<n;i++)nace(x+.24*(random()-.5),y+.2*(random()-.5),z+.24*(random()-.5),.3*(random()-.5),.5+.6*random(),.3*(random()-.5),.016+.03*random(),2.2,true,azul)},
  avanzar(dt){
   if(!vivas)return
   let n=0
   for(const g of L){
    if(g.v<=0)continue
    g.v-=dt
    if(g.sube){g.vx*=1-dt*1.5;g.vz*=1-dt*1.5;if(g.y>NIVEL-.03)g.v=0}
    else{g.vy-=9.8*dt;if(g.vy<0&&g.y<(vaso(g.x,g.z)?NIVEL:.17))g.v=0}
    if(g.v<=0)continue
    g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt
    // En el aire la gota se estira en el sentido en que vuela.
    V.set(g.vx,g.vy,g.vz);const l=V.length();q.setFromUnitVectors(up,l>.01?V.multiplyScalar(1/l):up)
    const s=g.s*min(1,(g.m-g.v)*14+.3)*min(1,g.v*4),e=g.sube?1:1+min(1.5,l*.2)
    m.setMatrixAt(n,M.compose(P.set(g.x,g.y,g.z),q,E.set(s/sqrt(e),s*e,s/sqrt(e))));m.setColorAt(n++,g.c)
   }
   m.count=n;vivas=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
}

function pinta(g,c){
 const col=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3)
 for(let i=0;i<n;i++)a.set([col.r,col.g,col.b],i*3)
 g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g
}
// La orca amarilla de la foto de la web: rechoncha, con la cola en alto y dos asas.
function crearOrca(scene){
 const amarillo='#ffc21c',blanco='#fff8e6',negro='#22262c'
 const cuerpo=new T.SphereGeometry(1,30,22),p=cuerpo.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const cola=max(0,-z),s=1-.76*cola**1.25,h=max(0,-z-.25)
  x*=.45*s*(z>.5?1-.18*(z-.5):1);y=y*.40*s*(y<0?.82:1)+.62*h**1.7
  p.setXYZ(i,x,y,z*1.16)
 }
 cuerpo.computeVertexNormals()
 const bola=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>pinta(new T.SphereGeometry(1,16,12).applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))),c)
 const piezas=[pinta(cuerpo,amarillo)]
 for(const s of [-1,1]){
  piezas.push(bola(amarillo,s*.25,.46,-1.26,.29,.055,.16,.35,s*.5,s*.22))
  piezas.push(bola(amarillo,s*.52,-.05,.22,.30,.06,.16,0,s*.45,-s*.5))
  piezas.push(bola(blanco,s*.315,.155,.70,.10,.075,.115,0,s*.42,0),bola(negro,s*.372,.158,.735,.046,.052,.064,0,s*.30,0),bola(blanco,s*.410,.182,.762,.013,.016,.018))
  // Asas a los lados del morro, donde llegan las manos.
  piezas.push(pinta(new T.TorusGeometry(.075,.021,7,14).rotateY(PI/2).translate(s*.17,.385,.31),blanco))
 }
 piezas.push(bola(amarillo,0,.47,-.34,.05,.26,.17,-.55))
 // La sonrisa va pintada sobre el morro: cada punto se apoya en la chapa del cuerpo.
 const boca=Array.from({length:17},(_,i)=>{const a=(i/8-1)*1.0,y=-.15+.13*(i/8-1)**2,r=sqrt(1-(y/.33)**2),z=cos(a)*r;return new T.Vector3(sin(a)*r*.45*(z>.5?1-.18*(z-.5):1)*1.015,y,z*1.175)})
 piezas.push(pinta(new T.TubeGeometry(new T.CatmullRomCurve3(boca),32,.012,5),negro))
 const g=mergeGeometries(piezas),m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:95,specular:0x6a6048,emissive:0x3a2600,emissiveIntensity:.35}))
 m.name='Orca hinchable';m.castShadow=m.receiveShadow=true;m.userData.nivelFijo=true;m.rotation.order='YXZ'
 g.boundingBox=new T.Box3(new T.Vector3(-22,-3,-22),new T.Vector3(22,3,22));scene.add(m)
 return t=>{
  const o=agua.orca
  propios.orca.value.set(o.x,o.z,sin(o.yaw),cos(o.yaw))
  m.position.set(o.x,NIVEL+.045+.022*sin(1.7*t)-o.hunde,o.z)
  m.rotation.set(.03*sin(1.3*t+.6)+o.cabeceo,o.yaw,.045*sin(1.05*t)+o.balanceo)
 }
}
function crearAros(scene){
 const m=new T.InstancedMesh(new T.TorusGeometry(.165,.034,9,22).rotateX(PI/2),new T.MeshLambertMaterial({emissive:0xffffff,emissiveIntensity:.08}),5)
 m.name='Aros de bucear';m.boundingBox=new T.Box3(new T.Vector3(249,-3,413),new T.Vector3(278,1,430));m.boundingSphere=new T.Sphere(new T.Vector3(263,0,421),18)
 const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),P=new T.Vector3(),uno=new T.Vector3(1,1,1)
 ;[0xf0392b,0xffd21f,0x23b45d,0xff7ab8,0xff8a1c].forEach((c,i)=>m.setColorAt(i,new T.Color(c)))
 scene.add(m)
 return ()=>{
  for(const a of agua.aros){
   const cae=min(1,max(0,a.y-a.hasta)*2)
   m.setMatrixAt(a.i,M.compose(P.set(a.x,a.cogido||a.t<0?-50:a.y,a.z),q.setFromEuler(e.set(.9*cae*sin(a.t*4),a.giro+a.t*cae,.7*cae)),uno))
  }
  m.instanceMatrix.needsUpdate=true
 }
}
