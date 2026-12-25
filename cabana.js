// Cabañas de pinaza, como las que se hacían en julio: unos palos apoyados en
// una horquilla y todo lo que se pueda arrastrar con el pie echado por encima.
import * as T from 'three'
import {resolve,floorAt,add,quitar} from './fisica.js'
import {grosor,pinazaGLSL} from './suelo.js'
import {pajaGLSL,mezclaMascara} from './pinaza.js'
import {declaraciones} from './sombras.js'
const {sin,cos,abs,min,max,hypot,PI,round,floor,sqrt}=Math
const clip=x=>max(0,min(1,x)),suave=x=>(x=clip(x))*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t
export const MAXIMO=3
// Medidas en metros. La boca mira hacia +v y el palo largo baja hacia atrás.
const BOCA=1.12,FONDO=-1.42,ALTO=1.62,COLA=.62,ANCHO=1.02,ANCHO2=.5,LITROS=88
const base=k=>[mix(ANCHO,ANCHO2,k),mix(BOCA,FONDO,k)],cumbre=k=>[mix(BOCA,FONDO,k),mix(ALTO,COLA,k)]
const punto=(c,u,v)=>[c.x+cos(c.a)*u+sin(c.a)*v,c.z-sin(c.a)*u+cos(c.a)*v]
const local=(c,x,z)=>{const dx=x-c.x,dz=z-c.z;return [dx*cos(c.a)-dz*sin(c.a),dx*sin(c.a)+dz*cos(c.a)]}
export const lleno=c=>c.f.reduce((a,b)=>a+b,0)/6
export const acabada=c=>c.hecha

export function leerCabanas(v){
 if(!Array.isArray(v))return
 const r=v.filter(q=>Array.isArray(q)&&q.length===9&&q.every(Number.isFinite)&&q[0]>11&&q[0]<626&&q[1]>100&&q[1]<450&&abs(q[2])<1000&&q.slice(3).every(n=>n>=0&&n<=100)).slice(0,MAXIMO)
 return r.length?r:undefined
}

function forro(){
 // Dos faldones y el fondo redondeado, con las costuras compartidas.
 const pos=[],nor=[],uv=[],dato=[],idx=[]
 const K=16,S=9,pon=(p,n,u,v,seg,s)=>{pos.push(...p);nor.push(...n);uv.push(u,v);dato.push(seg,s);return pos.length/3-1}
 for(const lado of [-1,1]){
  const filas=[]
  for(let i=0;i<=K;i++){
   const k=i/K,[bu,bv]=base(k),[cv,cy]=cumbre(k),fila=[],l=hypot(bu,cy)
   for(let j=0;j<=S;j++){
    const s=j/S,n=[lado*cy/l,bu/l,0],b=.10*sin(PI*min(1,s*1.05))+.012*sin(i*2.1+j*1.7)
    const u=lado*bu*(1-s)*(1+.06*(1-s)),q=[u+n[0]*b,cy*s*(1-.02*s)+n[1]*b-.02,mix(bv,cv,s)]
    fila.push(pon(q,n,q[2]+lado*7,s*l,(lado<0?0:3)+min(2.999,k*3),s))
   }
   filas.push(fila)
  }
  for(let i=0;i<K;i++)for(let j=0;j<S;j++){const a=filas[i][j],b=filas[i+1][j],c=filas[i][j+1],d=filas[i+1][j+1];lado>0?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}
 }
 const filas=[]
 for(let i=0;i<=10;i++){
  const a=PI*i/10,fila=[]
  for(let j=0;j<=S;j++){
   const s=j/S,r=1-s,u=cos(a)*ANCHO2*1.06*r,v=FONDO-sin(a)*.42*r,n=[cos(a)*.7,.55,-sin(a)*.7],b=.10*sin(PI*min(1,s*1.05))
   fila.push(pon([u+n[0]*b,COLA*s+n[1]*b-.02,v+n[2]*b],n,a*.6+3,s*COLA*1.3,i<5?5.99:2.99,s))
  }
  filas.push(fila)
 }
 for(let i=0;i<10;i++)for(let j=0;j<S;j++){const a=filas[i][j],b=filas[i+1][j],c=filas[i][j+1],d=filas[i+1][j+1];idx.push(a,b,c,b,d,c)}
 return {pos,nor,uv,dato,idx}
}
const FORRO=forro()

export function crearCabanas({scene,renderer,pinaza,partida,save,events,sonar,avisar}){
 const pinar=scene.userData.pinar,casas=[],filtro=scene.userData.filtroSol
 const corteza=new T.MeshLambertMaterial({color:'#7a5b41'});corteza.onBeforeCompile=filtro
 const clara=new T.MeshLambertMaterial({color:'#9a7a56'});clara.onBeforeCompile=filtro
 const verde=new T.MeshLambertMaterial({color:'#5c7a3a',side:T.DoubleSide});verde.onBeforeCompile=filtro
 const visible=`
  float hueco=.10*granoP(vForro*2.6+3.)+.13*granoP(vForro*7.)+.05;
  float techo=vLleno*1.16+hueco*step(.001,vLleno);
  if(vS>techo)discard;`
 const paredes=new T.MeshLambertMaterial({side:T.DoubleSide,...mezclaMascara})
 const cabecera=`attribute float capa;attribute vec2 dato;attribute float cubre;varying vec2 vForro;varying float vS,vLleno,vCapa;varying vec3 vSitio;\n`
 const vertice=`vec3 transformed=position+normal*(.012+capa*.011+.06*cubre*(1.-dato.y*.5));transformed.y-=capa*.004;
  vForro=uv;vS=dato.y;vLleno=cubre;vCapa=capa;vSitio=(modelMatrix*vec4(transformed,1.)).xyz;`
 paredes.onBeforeCompile=s=>{
  filtro(s);Object.assign(s.uniforms,pinar,scene.userData.pasos)
  s.vertexShader=cabecera+s.vertexShader.replace('#include <begin_vertex>',vertice)
  s.fragmentShader=declaraciones+pinazaGLSL+pajaGLSL+`varying vec2 vForro;varying float vS,vLleno,vCapa;varying vec3 vSitio;\n`+s.fragmentShader.replace('#include <color_fragment>',`
   ${visible}
   // Peinada hacia abajo, como cae al echarla por encima.
   float a;vec3 tono=paja(vec2(vForro.x*1.25,vForro.y*.62),vSitio.xz,a);
   float corte=vCapa<.5?.02:.30+.17*vCapa;
   corte+=.55*smoothstep(-.16,0.,vS-techo);
   float borde=clamp((a-corte)/max(fwidth(a),.02)+.5,0.,1.);
   if(borde<.05)discard;
   diffuseColor.a=borde;
   diffuseColor.rgb=tono*(.62+.16*vCapa)*(.80+.24*vS)*(gl_FrontFacing?1.:.5)*(1.+.3*granoP(vForro*vec2(5.,1.6)));`)
 }
 paredes.customProgramCacheKey=()=>'cabana'
 const sombra=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
 sombra.onBeforeCompile=s=>{
  Object.assign(s.uniforms,pinar)
  s.vertexShader=cabecera+s.vertexShader.replace('#include <begin_vertex>',vertice)
  s.fragmentShader=pinazaGLSL+pajaGLSL+`varying vec2 vForro;varying float vS,vLleno,vCapa;varying vec3 vSitio;\n`+s.fragmentShader.replace('#include <map_fragment>',visible)
 }
 sombra.customProgramCacheKey=()=>'cabana-sombra'
 const palo=(a,b,r,mat=corteza)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length()
  const g=new T.CylinderGeometry(r*.68,r,L,7,4);g.translate(0,L/2,0)
  // Ninguna rama es recta.
  const p=g.attributes.position,f=a[0]*9+b[1]*5+b[2]*3
  for(let i=0;i<p.count;i++){const y=p.getY(i)/L;p.setX(i,p.getX(i)+.045*L*.5*sin(PI*y+f)*sin(y*PI)*sin(f*2));p.setZ(i,p.getZ(i)+.03*L*.5*sin(y*PI*2+f)*sin(y*PI))}
  g.computeVertexNormals()
  const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true
  m.position.copy(A);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
  m.userData={A,q:m.quaternion.clone()}
  return m
 }
 function montar(c){
  const g=c.grupo=new T.Group();g.name='Cabaña de pinaza'
  c.y=floorAt(c.x,c.z);g.position.set(c.x,c.y,c.z);g.rotation.y=c.a
  // Horquilla, palo largo y costillas.
  c.palos=[palo([-ANCHO*.98,-.05,BOCA+.05],[.13,ALTO+.18,BOCA+.02],.042),palo([ANCHO*.98,-.05,BOCA+.05],[-.13,ALTO+.18,BOCA-.02],.042),
   palo([0,COLA-.12,FONDO-.16],[0,ALTO+.10,BOCA+.24],.05)]
  c.palos.push(palo([-.02,-.05,FONDO-.05],[0,COLA+.02,FONDO],.04))
  // La boca queda despejada: la primera costilla va detrás de quien se sienta.
  for(let i=1;i<6;i++)for(const s of [-1,1]){
   const k=.27+(i-1)*.165,[u,v]=base(k),[w,y]=cumbre(k)
   c.palos.push(palo([s*u*1.0,-.04,v+.05*sin(i*3+s)],[-s*(.05+.02*i%3),y+.10+.05*sin(i*5+s),w],.021+.007*sin(i*7+s),i%2?corteza:clara))
  }
  for(const m of c.palos)g.add(m)
  const G=new T.InstancedBufferGeometry()
  G.setAttribute('position',new T.Float32BufferAttribute(FORRO.pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(FORRO.nor,3))
  G.setAttribute('uv',new T.Float32BufferAttribute(FORRO.uv,2));G.setAttribute('dato',new T.Float32BufferAttribute(FORRO.dato,2))
  c.cubre=new T.Float32BufferAttribute(new Float32Array(FORRO.pos.length/3),1).setUsage(T.DynamicDrawUsage);G.setAttribute('cubre',c.cubre)
  G.setAttribute('capa',new T.InstancedBufferAttribute(Float32Array.of(0,1,2,3),1));G.instanceCount=4;G.setIndex(FORRO.idx)
  c.paredes=new T.Mesh(G,paredes);c.paredes.customDepthMaterial=sombra;c.paredes.castShadow=c.paredes.receiveShadow=true;c.paredes.frustumCulled=false
  g.add(c.paredes)
  // El remate: una rama de pino y una piña en la horquilla.
  c.remate=new T.Group();c.remate.position.set(0,ALTO+.10,BOCA+.1)
  const aguja=[];for(let i=0;i<46;i++){const a=i*2.4,l=.16+.09*((i*7)%5)/5,y=(i%23)/23*.34-.12,w=.006,d=[cos(a),.55+.3*sin(i),sin(a)*.6];const p=[y*1.5,.02+.05*sin(i),0];aguja.push(...p,p[0]+d[0]*l+w,p[1]+d[1]*l,d[2]*l,p[0]+d[0]*l-w*2,p[1]+d[1]*l-.012,d[2]*l+w)}
  const ga=new T.BufferGeometry();ga.setAttribute('position',new T.Float32BufferAttribute(aguja,3));ga.computeVertexNormals()
  const rama=new T.Mesh(ga,verde);rama.castShadow=true;c.remate.add(rama)
  for(const s of [-1,1]){
   const pina=new T.Group();for(let i=0;i<7;i++){const e=new T.Mesh(new T.ConeGeometry(.052*sin(PI*(i+1.2)/8.6),.032,8),i%2?corteza:clara);e.position.y=-.05-i*.019;e.castShadow=true;pina.add(e)}
   pina.position.set(s*.085,.0,.05);pina.rotation.z=s*.25;c.remate.add(pina)
  }
  c.remate.visible=c.hecha;g.add(c.remate)
  scene.add(g)
  c.muros=[]
  for(const s of [-1,1]){
   const [x,z]=punto(c,s*ANCHO*.93,BOCA),[X,Z]=punto(c,s*ANCHO2*.95,FONDO)
   c.muros.push(add((x+X)/2,(z+Z)/2,hypot(X-x,Z-z),.16,Math.atan2(Z-z,X-x),1.05))
  }
  {const [x,z]=punto(c,0,FONDO-.2);c.muros.push(add(x,z,.98,.3,-c.a,.66))}
  // En la boca basta un tope bajo: se entra agachada, con el botón.
  {const [x,z]=punto(c,0,BOCA+.02);c.muros.push(add(x,z,1.7,.1,-c.a,.3))}
  pinaza.rehacer(c.x,c.z,2.1)
  pintar(c);eventos(c)
  casas.push(c);return c
 }
 function pintar(c){
  const d=FORRO.dato,a=c.cubre.array
  for(let i=0;i<a.length;i++){
   const t=d[i*2],lado=t>=3?3:0,k=t-lado-.5,j=max(0,min(1,floor(k))),f=clip(k-j)
   a[i]=mix(c.f[lado+j],c.f[lado+j+1],f)
  }
  c.cubre.needsUpdate=true;c.paredes.visible=c.f.some(v=>v>.004)
  renderer.shadowMap.needsUpdate=true
 }
 function eventos(c){
  const [sx,sz]=punto(c,0,.56),[ex,ez]=punto(c,0,BOCA+.62)
  const delante=p=>local(c,p.x,p.z)[1]>BOCA-.1
  c.eventos=[
   {x:c.x,z:c.z,r:3.1,label:'Entrar en la cabaña',type:'seat',cabana:c,altura:1.95,prio:-.3,
    seat:[sx,c.y+.19,sz,c.a],pasos:()=>[[ex,ez]],permite:()=>c.hecha},
   {x:c.x,z:c.z,r:2.7,label:'Deshacer la cabaña',type:'deshacer',deshacer:c,prio:1.4,permite:p=>!c.nace&&delante(p)&&(c.hecha||c.quieta>12)}]
  events.push(...c.eventos)
 }
 function retirar(c){
  scene.remove(c.grupo);c.grupo.traverse(m=>m.geometry?.dispose())
  for(const m of c.muros)quitar(m)
  for(const e of c.eventos){const i=events.indexOf(e);if(i>=0)events.splice(i,1)}
  casas.splice(casas.indexOf(c),1);pinaza.rehacer(c.x,c.z,2.1);renderer.shadowMap.needsUpdate=true
 }
 let guardada
 function guardar(){
  const v=casas.map(c=>[+c.x.toFixed(2),+c.z.toFixed(2),+c.a.toFixed(3),...c.f.map(n=>round(n*100))])
  if(v.length)partida.cabanas=v;else delete partida.cabanas
  guardada=partida.cabanas;save()
 }
 // Empezar otro verano o abrir una copia cambia la lista entera.
 function cotejar(){
  if(partida.cabanas===guardada)return
  while(casas.length)retirar(casas[0])
  for(const [x,z,a,...f] of partida.cabanas||[]){
   const c={x,z,a,f:f.map(n=>n/100),hecha:false,nace:0,polvo:0}
   c.hecha=lleno(c)>.97;montar(c);if(c.hecha)cama(c)
  }
  guardada=partida.cabanas
 }
 function cama(c){const [x,z]=punto(c,0,.02);if(pinaza.litros(x,z,.5)<60)pinaza.verter(x,z,.62,80)}

 // Un claro con mucha pinaza: capa gruesa, sitio para los palos y nada que tapar.
 const v={x:0,z:0};let ultimo=null,ux=1e9,uz=1e9,ur=0
 function sirve(x,z,a){
  const c={x,z,a};let gruesa=0,n=0,lo=9,hi=-9
  for(const u of [-1.25,-.6,0,.6,1.25])for(const w of [-1.9,-1.1,-.3,.5,1.3,2]){
   const [X,Z]=punto(c,u,w);v.x=X;v.z=Z
   if(resolve(v,0,.13))return 0
   const y=floorAt(X,Z);lo=min(lo,y);hi=max(hi,y);if(hi-lo>.07)return 0
   gruesa+=max(pinaza.alto(X,Z),0);n++
  }
  // Lo que va encima de quien juega (la masa de Tito, una porción) no ocupa el claro.
  for(const e of events)if(e.pin!=='pin'&&!e.nueva&&!e.encima&&hypot(e.x-x,e.z-z)<min(2.1,e.r))return 0
  for(const o of casas)if(hypot(o.x-x,o.z-z)<4.4)return 0
  return gruesa/n
 }
 function sitio(p,rumbo){
  if(casas.length>=MAXIMO)return null
  if(hypot(p.x-ux,p.z-uz)<.12&&abs(rumbo-ur)<.1)return ultimo
  ux=p.x;uz=p.z;ur=rumbo;ultimo=null
  if(pinaza.alto(p.x,p.z)<.022)return null
  let mejor=.053
  for(const g of [0,.45,-.45,.9,-.9]){
   const a=rumbo+g,x=p.x+sin(a)*2.05,z=p.z+cos(a)*2.05,q=sirve(x,z,a+PI)-abs(g)*.002
   if(q>mejor){mejor=q;ultimo={x,z,a:a+PI}}
  }
  return ultimo
 }
 function levantar(s){
  const c={...s,f:[0,0,0,0,0,0],hecha:false,nace:.0001,polvo:0}
  montar(c);for(const m of c.palos)m.visible=false
  guardar();return c
 }
 function deshacer(c){
  const l=lleno(c)*6*LITROS*.92
  retirar(c)
  for(const s of [-1,1])if(l>4){const [x,z]=punto(c,s*.75,-.1);pinaza.verter(x,z,.85,l/2)}
  sonar('skid',{surface:'pinaza'});guardar()
 }
 const q0=new T.Quaternion(),plano=new T.Quaternion()
 let reloj=0,pendiente=false
 function avanzar(dt,t){
  cotejar()
  for(const c of casas){
   if(c.nace>0){
    // Los palos se levantan uno a uno desde el suelo.
    c.nace+=dt;let quedan=false
    c.palos.forEach((m,i)=>{
     const u=(c.nace-.18-i*.125)/.34
     if(u<=0){quedan=true;return}
     if(!m.visible){m.visible=true;if(i%2===0||i<3)sonar('step',{surface:'madera'})}
     const k=min(1,u),r=k<1?1-(1-k)**3*cos(k*4.2):1
     plano.setFromAxisAngle(eje.set(i%2?1:-1,0,.4).normalize(),PI*.46).multiply(m.userData.q)
     m.quaternion.slerpQuaternions(plano,m.userData.q,r);m.position.copy(m.userData.A).y+=.05*(1-r)
     if(k<1)quedan=true
    })
    renderer.shadowMap.needsUpdate=true
    if(!quedan)c.nace=0
    continue
   }
   if(c.hecha)continue
   // A medio hacer solo se ofrece deshacerla si ya no se está trabajando en ella.
   c.quieta=(c.quieta||0)+dt
   // Lo que se arrima a los palos trepa por ellos hasta taparlos.
   let entra=0
   const R=2,i0=floor((c.x-R)/.1),i1=floor((c.x+R)/.1),j0=floor((c.z-R)/.1),j1=floor((c.z+R)/.1)
   const total=lleno(c)
   if(c.cerca&&!(c.cerca>2.9))for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const h=pinaza.lee(i,j);if(h<.085)continue
    const [u,w]=local(c,(i+.5)*.1,(j+.5)*.1),k=clip((w-BOCA)/(FONDO-BOCA)),d=abs(u)-mix(ANCHO,ANCHO2,k)
    if(w>BOCA+.12||w<FONDO-.75||(w>FONDO?d<-.05||d>.46:abs(u)>.95))continue
    const s=(u<0?0:3)+min(2,floor(k*3)),coge=min(h-.06,dt*.34*h/.1)
    if(coge<=0)continue
    pinaza.pon(i,j,h-coge);entra+=coge;c.f[s]+=coge*10/LITROS
   }
   if(entra){
    // Un lado colmado rebosa hacia el vecino que tenga menos.
    for(let n=0;n<6;n++)for(let s=0;s<6;s++)if(c.f[s]>1){
     const x=c.f[s]-1;c.f[s]=1
     const d=[...Array(6).keys()].filter(o=>c.f[o]<1).sort((a,b)=>abs(a%3-s%3)+(floor(a/3)!==floor(s/3)?1.5:0)-abs(b%3-s%3)-(floor(b/3)!==floor(s/3)?1.5:0))[0]
     if(d!=null)c.f[d]+=x
    }
    c.pinta=true;pendiente=true;c.quieta=0
    if((c.polvo-=dt)<0){c.polvo=.34;sonar('skid',{surface:'pinaza'})}
    if(total<.985&&lleno(c)>=.955){
     c.f.fill(1);c.hecha=true;c.remate.visible=true;c.fiesta=t;pintar(c);c.pinta=false
     cama(c);guardar();pendiente=false;avisar(c)
    }
   }
   if(c.pinta&&(c.tinta=(c.tinta||0)-dt)<0){c.tinta=.05;c.pinta=false;pintar(c)}
  }
  if(pendiente&&(reloj-=dt)<0){reloj=2.5;pendiente=false;guardar()}
 }
 const eje=new T.Vector3()
 return {avanzar(dt,t,p){for(const c of casas)c.cerca=hypot(p.x-c.x,p.z-c.z);avanzar(dt,t)},sitio,levantar,deshacer,casas,punto}
}
