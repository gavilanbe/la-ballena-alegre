// Maqueta de la portada. Solo se usa al hornear los dos recortes de bienvenida.
// La cámara y el sol son comunes a las figuras, el depósito y la arena.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {crearPersonaje} from './personaje.js'
import {crearTorre} from './torre.js'
const {cos,sin,PI}=Math
let semilla=5674
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
const color=lista=>lista[Math.floor(azar()*lista.length)]
const motor=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
const escena=new T.Scene(),sol=new T.DirectionalLight('#fff0ce',2.22),filo=new T.DirectionalLight('#ffe3af',2.15)
sol.position.set(-5,9,5);filo.position.set(6,5,-4)
escena.add(sol,filo,new T.HemisphereLight('#fffaff','#e9d2c8',1.72))
motor.shadowMap.enabled=sol.castShadow=true;motor.shadowMap.type=T.PCFSoftShadowMap
sol.shadow.mapSize.set(4096,4096);sol.shadow.bias=-.00015;sol.shadow.normalBias=.016
Object.assign(sol.shadow.camera,{top:9,bottom:-7,left:-10,right:10,near:.2,far:32})
const crema=0xfff0cc,rojo=0xef4325,oro=0xffb514,verde=0x099683,mar=0x2a97ce,marino=0x103748,blanco=0xfffbed,tronco=0x864127
let padre=escena
function grupo(x,y,z,angulo,fn){
 const previo=padre
 padre=new T.Group();previo.add(padre);padre.position.set(x,y,z);padre.rotation.y=angulo
 fn();padre=previo
}
function malla(c,g,x,y,z){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.8,flatShading:g.type==='IcosahedronGeometry'}))
 m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);padre.add(m);return m
}
const caja=(c,x,y,z,a,b,h,r=.025)=>malla(c,new RoundedBoxGeometry(a,b,h,3,r),x,y,z)
const bola=(c,x,y,z,a,b=a,h=a)=>{
 const m=malla(c,new T.SphereGeometry(1,28,18),x,y,z);m.scale.set(a,b,h);return m
}
const hoja=(c,x,y,z,a,b,h)=>{
 const m=malla(c,new T.IcosahedronGeometry(1,1),x,y,z);m.scale.set(a,b,h);return m
}
const palo=(c,r,s,a,b)=>{
 const u=new T.Vector3(...a),v=new T.Vector3(...b),p=u.clone().lerp(v,.5)
 const m=malla(c,new T.CylinderGeometry(s,r,u.distanceTo(v),10),p.x,p.y,p.z)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
 return m
}
function cuerda(c,r,...p){return malla(c,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),42,r,8),0,0,0)}
function forma(c,x,y,z,puntos,r=.018,h=.041){
 const shape=new T.Shape(puntos.map(a=>new T.Vector2(...a)))
 return malla(c,new T.ExtrudeGeometry(shape,{depth:h,bevelSegments:3,bevelThickness:r,bevelSize:r}),x,y,z)
}
function sombra(x,z,w,h,alpha=.52,alto=.015){
 const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=128
 const ctx=lienzo.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#51221d');g.addColorStop(1,'#51221d00');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(lienzo);t.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,opacity:alpha,depthWrite:false}))
 m.position.set(x,alto,z);m.rotation.x=-PI/2;padre.add(m)
}
function playa(){
 const puntos=Array.from({length:112},(_,i)=>{
  const a=i/112*2*PI,r=1+.016*sin(a*12)+.013*sin(a*5)
  return [r*cos(a)*7.42,r*sin(a)*3.56]
 })
 const arena=forma(0xffcd76,0,-.441,0,puntos,.16,.28)
 arena.rotation.x=-PI/2
 for(let i=0;i<295;i++){
  const a=azar()*PI*2,r=Math.sqrt(azar())*.989,s=.012+azar()*.058
  hoja(color([0xd88138,0xffebb2,0xf6ae45]),7.28*r*cos(a),.002,3.54*r*sin(a),s,.012,s*.64)
 }
}
function pino(x,z,h){
 const colorHoja=[0x287250,0x4c8839,0x8cad36,0x5ca83f,0x659731]
 palo(tronco,.157,.088,[x,0,z],[x+.117,h*.82,z])
 sombra(x,z,1.9,.85)
 for(let i=0;i<7;i++){
  const ang=i*PI/3,u=x+cos(ang)*h*.21,v=z+sin(ang)*h*.144,b=h*(.68+azar()*.118)
  palo(tronco,.082,.043,[x+.06,h*.43,z],[u,b,v])
  const copa=hoja(color(colorHoja),u,b,v,h*.215,h*.16,h*.23)
  copa.rotation.z=azar()*.5-.25
 }
 hoja(0x86b436,x+.11,h*.872,z,h*.32,h*.185,h*.23)
}
function palmera(x,z,h,s){
 for(let j=0;j<20;j++){
  const a=j/20,b=(j+1)/20
  palo(j%2?0xa05d34:0xb77341,.123,.155,[x+s*a*a,a*h,z],[x+s*b*b,b*h+.002,z])
 }
 sombra(x,z,1.15,.88)
 for(let i=0;i<12;i++){
  const a=i*2.4
  grupo(x+s,h,z,a,()=>{
   const r=(.94+.54*azar())*(i%2?.83:1)
   const subir=i%2?.97:.47
   const c=color([0x30873e,0x84b722,0x3da449,0x588e23])
   const y=f=>subir*f*2-f*f*1.65
   for(let j=0;j<8;j++){
    const u=j/8,v=(j+1)/8
    palo(0x477522,.033,.026,[r*u,y(u),0],[r*v,y(v),0])
    for(const lado of [-1,1]){
     const m=hoja(c,r*u+.11,y(u)-.095,lado*.11,.23,.05,.23*(1-u*.77))
     m.rotation.z=Math.atan2(y(v)-y(u),.14)
     m.rotation.x=lado*.62
    }
   }
  })
 }
}
function arbustos(x,z,a,h=.58){
 sombra(x,z,a*2.6,.93)
 for(let i=0;i<15;i++){
  const u=x+(azar()-.5)*a*1.68,v=z+(azar()-.5)*.8
  const p=hoja(color([0x58842e,0x91af2d,0x21856a,0x47882c]),u,h*.31,v,.325,h*(.31+azar()*.48),.316)
  p.rotation.z=(azar()-.5)*1.6
 }
 for(let i=0;i<7;i++){
  const u=x+(azar()-.5)*a*1.61,y=h*(.41+azar()*.37),v=z+.322+azar()*.074
  bola(color([0xff653b,0xffd323,0xff4a58,blanco]),u,y,v,.095,.089,.092)
  bola(oro,u,y+.019,v+.084,.038)
 }
}
function ruedas(x,y,z,r){
 for(let [i,c] of [0x232332,0xffe6bc,0x466064,rojo].entries()){
  const m=malla(c,new T.CylinderGeometry(r*(1-i*.246),r*(1-i*.246),i===0?.194:.033,40),x,y,z+(i===0?0:.092+i*.019))
  m.rotation.x=PI/2
 }
}
function ventanilla(x,y,z,w,h){
 caja(0x99582c,x,y,z,w+.117,h+.116,.064,.03)
 caja(crema,x,y,z+.03,w+.084,h+.08,.042)
 caja(marino,x,y,z+.064,w,h,.066,.032)
 caja(0x227489,x,y+.057,z+.084,w-.065,h-.153,.038)
 caja(0xa6eae9,x,y+.092,z+.102,.035,h-.251,.024)
 for(const s of [-1,1])caja(0xffcc75,x+s*(w*.5-.089),y,z+.123,.117,h*.9,.02).rotation.z=s*.094
}
function remolque(){
 caja(0x1c554d,0,.313,0,3.455,.171,1.681)
 caja(crema,0,1.394,0,3.664,2.079,1.844,.34)
 caja(0x219c93,0,.682,0,3.665,.639,1.871,.194)
 caja(0xf69526,0,1.026,0,3.648,.099,1.865)
 caja(verde,0,1.159,0,3.642,.052,1.859)
 caja(0xf2e5bf,.324,2.471,-.052,.756,.143,.93,.068)
 sombra(.04,0,4.59,2.48,.88)
 ruedas(.44,.337,.859,.334)
 ventanilla(-.755,1.628,.926,1.053,.643)
 caja(marino,.71,1.245,.936,.847,1.749,.054,.072)
 caja(verde,.71,1.245,.986,.749,1.665,.054,.057)
 ventanilla(.71,1.624,1.029,.481,.473)
 bola(oro,.498,1.053,1.08,.061)
 caja(tronco,.73,.208,1.204,.908,.146,.414)
 caja(crema,.73,.298,1.204,.899,.058,.437)
 for(let s of [-1,1]){
  caja(rojo,s*1.56,.669,.926,.137,.171,.09)
  palo(crema,.025,.025,[1.567*s,.008,1.829],[1.545*s,1.97,1.797])
 }
 for(let j=0;j<13;j++){
  const x=(j-6)*.253,c=j%2?blanco:rojo
  caja(c,x,2.108,1.316,.257,.069,1.113).rotation.x=.304
  caja(c,x,1.887,1.829,.257,.17,.057)
  bola(c,x,1.81,1.832,.128,.085,.034)
 }
}
function guirnalda(){
 const p=f=>[1.373+f*4.917,4.044-.717*f-.816*sin(f*PI),.849]
 for(let k of [0,1])palo(tronco,.043,.039,[p(k)[0],0,.849],p(k))
 cuerda(marino,.014,...[0,.25,.5,.75,1].map(p))
 for(let i=0;i<12;i++){
  const f=(i+.5)/12
  const m=forma([rojo,oro,verde,blanco,mar][i%5],...p(f),[[-.15,0],[.15,0],[.014,-.33]],.006,.01)
  m.rotation.z=-.131-.41*cos(f*PI)
 }
}
function cartel(){
 caja(tronco,0,.682,0,.128,1.34,.113)
 forma(0x16568a,0,.995,0,[[-.725,0],[-.44,.247],[.545,.247],[.545,-.247],[-.44,-.247]])
 const cv=document.createElement('canvas');cv.width=248;cv.height=132
 const g=cv.getContext('2d');g.fillStyle='white';g.font='900 114px Arial';g.fillText('N5',42,105)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(.962,.532),new T.MeshBasicMaterial({map:t,transparent:true}))
 m.position.set(.008,.994,.066);padre.add(m)
 bola(crema,.422,.992,.075,.027)
 sombra(0,0,.95,.481)
}
function sombrilla(){
 palo(crema,.044,.032,[0,0,0],[-.12,2.142,0])
 for(let i=0;i<10;i++){
  const mat=i%2?blanco:0xf94d34
  const m=malla(mat,new T.SphereGeometry(1.421,7,10,i*PI/5,PI/5,0,1.398),-.12,1.604,0)
  m.scale.y=.39;m.material.side=T.DoubleSide
  const a=(i+.5)*PI/5
  grupo(-.12-1.339*cos(a),1.656,1.339*sin(a),a,()=>bola(mat,0,0,0,.063,.149,.445))
 }
 bola(oro,-.12,2.201,0,.083);sombra(0,0,3.401,1.758)
}
function pelota(){
 for(let i=0;i<6;i++){
  const g=new T.SphereGeometry(.406,13,22,i*PI/3,PI/3)
  g.rotateX(.963);g.rotateZ(.511)
  malla([rojo,blanco,mar,blanco,oro,blanco][i],g,0,.42,0)
 }
 bola(blanco,-.162,.625,.295,.088)
 sombra(0,0,1.18,.645,.7)
}
function camping(){
 playa()
 const deposito=new T.Group();padre.add(deposito)
 crearTorre(deposito).update(.628,.02,null)
 const torre=deposito.children[0]
 torre.position.set(-4.42,.001,-.76);torre.scale.set(.247,.208,.247);torre.rotation.y=PI-.314
 torre.traverse(m=>{if(m.isMesh){m.material.onBeforeCompile=()=>{};m.castShadow=m.receiveShadow=true}})
 sombra(-4.4,-.66,2.96,2)
 pino(-2.87,-1.31,3.316);pino(5.18,-1.33,4.606);pino(2.94,-1.75,3.571)
 palmera(-5.96,.28,3.719,-.533)
 for(let v of [[-5.67,.483,1.55],[-6.43,.93,.66],[-4.174,1.091,1.048],[5.3,.871,1.071],[6.36,.63,.79],[1.683,-.067,1.101]])arbustos(...v)
 grupo(3.616,0,-.258,-.238,remolque)
 guirnalda()
 grupo(-2.386,0,1.036,0,sombrilla)
 grupo(-1.719,0,2.364,0,pelota)
 grupo(1.85,0,2.147,-.088,cartel)
 grupo(3.49,0,2.126,-.33,()=>{
  malla(verde,new T.CylinderGeometry(.297,.215,.487,30),0,.25,0)
  malla(oro,new T.CylinderGeometry(.325,.319,.081,30),0,.47,0)
  bola(0x146866,0,.512,0,.262,.011,.259)
  palo(rojo,.036,.035,[0,.51,0],[.191,.894,0])
  bola(rojo,.19,.936,0,.115,.134,.061)
  bola(oro,.01,.25,.255,.073)
  sombra(.083,0,.919,.531)
 })
 for(const [x,z,r] of [[-.8,2.72,.18],[2.779,2.406,.156],[-4.7,2.082,.124]]){
  const estrella=forma(rojo,x,.037,z,Array.from({length:10},(_,i)=>[cos(i*PI/5)*(i%2?.42:1)*r,sin(i*PI/5)*(i%2?.42:1)*r]),.016,.005)
  estrella.rotation.x=-1.342
 }
 grupo(-4.02,0,2.084,.071,()=>{caja(0xe8732a,0,.22,0,.635,.454,.489,.074);caja(blanco,0,.451,0,.669,.104,.518);caja(verde,0,.367,.258,.148,.148,.066)})
 const anahi=crearPersonaje();padre.add(anahi.root)
 anahi.sombrero(true)
 for(let i=0;i<27;i++)anahi.update(i*.04,.04,{action:'wave',actionTime:i*.04,speed:0,walked:0,grounded:true,portrait:'saludo',portraitTime:i*.04,focus:true})
 anahi.root.scale.setScalar(2.211);anahi.root.rotation.y=-.23;anahi.root.position.set(.013,.014,1.62)
 anahi.root.traverse(m=>{if(m.isMesh)m.castShadow=true})
 sombra(.01,1.62,2.56,1.06,.901)
}

function furgo(){
 caja(0x09656b,0,.371,0,3.54,.236,1.228,.114)
 caja(crema,0,1.107,0,3.701,1.826,1.318,.302)
 caja(0xf45525,0,.706,0,3.724,.969,1.373,.219)
 caja(oro,0,1.086,0,3.698,.091,1.369)
 caja(0xf5ebca,0,1.962,0,3.68,.176,1.31,.071)
 for(let s of [-1,1]){
  ruedas(s*1.161,.404,.636,.392)
  caja(blanco,s*1.706,.398,0,.456,.177,1.39)
  caja(s<0?rojo:0xffff8c,s*1.806,.77,.671,.146,.204,.097)
  caja(marino,s*1.177,2.104,0,.106,.236,1.021)
 }
 for(let i=0;i<4;i++){
  const x=-1.24+i*.82
  caja(marino,x,1.518,.623,.715,.601,.123,.072)
  caja(0x2698b5,x,1.58,.669,.601,.384,.072)
  caja(0xa6eae9,x-.082,1.556,.713,.097,.439,.018).rotation.z=-.49
 }
 caja(marino,-.056,2.184,0,2.751,.108,1)
 caja(verde,-.472,2.396,0,1.429,.416,.876,.099)
 caja(oro,.694,2.37,0,.774,.356,.784,.074)
 for(const x of [-.836,-.076,.705])caja(tronco,x,2.396,0,.084,.44,.903)
 bola(blanco,.006,.669,.681,.312,.312,.046)
 bola(verde,.006,.669,.723,.219,.219,.047)
}
window.recortar=(nombre)=>{
 const bus=nombre==='furgo'
 escena.clear();escena.add(sol,filo,new T.HemisphereLight('#fffaff','#e9d2c8',1.72))
 if(bus)furgo();else camping()
 const w=bus?4.252:16.247,h=bus?w*.65:w*.4375,y=bus?1.339:2.101
 const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,100)
 cam.position.set(0,y+(bus?.1:4.15),24);cam.lookAt(0,y,0)
 const ancho=bus?640:3840
 motor.setSize(ancho,Math.round(ancho*h/w));motor.render(escena,cam)
 return motor.domElement.toDataURL()
}
