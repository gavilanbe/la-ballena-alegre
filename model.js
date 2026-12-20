import {bordeAgua} from './recinto.js'
import {plantarCruce,acamparCruce} from './setos.js'
import {parcelasActuales} from './lindes.js'
import {vallasPlaya} from './perimetro.js'
import {registrarCoche} from './vehiculos.js'
import {jardines} from './jardines.js'
import {ponerFlecha} from './tablilla.js'
import extra from './extra.json'
import copas from './copas.json'
import {poniente,levante} from './zonas.js'
import * as T from 'three'
import data from './data.json'
export const {roads,places}=data
export const lots=parcelasActuales
export const shoreline=[[0,532],[50,537],[135,542],[240,546],[340,544],[448,542],[510,538],[625,533]]
export const grounds=[[24,157],[220,144],[246,122],[325,73],[359,26],[415,-9],[515,-82],[564,-84],[578,86],[593,218],[626,447],[608,455],[58,452],[22,394]]
export const poolOutline=[[307,435],[307.7,431],[311,424],[315,420],[321,417],[325,417],[329,419],[331,424],[333,433],[332,436],[329,438],[322,438],[321,431],[323,429],[322,427],[320,426],[318,427],[317,429],[319,431],[319,438],[313,438],[309,437]]
export const courts=[[360,148,34,32,-.44],[555,43,43,66,-.16]]
export const altos=[],buildings=[],cabins=[],vans=[],forest=[],signs=[]
const pi=Math.PI,sin=Math.sin,cos=Math.cos,atan=Math.atan2
import {cochesLavado} from './lavacoches.js'
import {pinosPatio} from './patio.js'
let seed=418
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rr=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
export function dist(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
const geo={ball:new T.SphereGeometry(.5,16,10),aro:new T.TorusGeometry(.44,.06,6,18),dome:new T.CylinderGeometry(.13,.5,1,24),box:new T.BoxGeometry(1,1,1),round:new T.CylinderGeometry(.5,.5,1,20),cyl:new T.CylinderGeometry(.5,.5,1,7),cap:new T.CylinderGeometry(.16,.5,1,9),stem:new T.CylinderGeometry(.31,.5,1,7),leaf:new T.DodecahedronGeometry(.5,0),rock:new T.IcosahedronGeometry(.5,0)}
let part='Base',root=new T.Matrix4(),serial=0
export const parts={},palette={},groups=new Set()
function area(s){part=s;groups.add(s)}
function frame(x,z,a,fn){
 const old=root;root=root.clone().multiply(new T.Matrix4().makeRotationY(-a).setPosition(x,0,z));fn();root=old
}
const pos=new T.Vector3(),euler=new T.Euler(),rot=new T.Quaternion(),sc=new T.Vector3()
function obj(g,x,y,z,w,h,d,col,a=0,tilt=0,lean=0){
 if(!parts[part])parts[part]={}
 let l=parts[part][g]??={shape:geo[g],m:[],c:[]}
 const mat=new T.Matrix4().compose(pos.set(x,y,z),rot.setFromEuler(euler.set(tilt,-a,lean,'YXZ')),sc.set(w,h,d)).premultiply(root)
 l.m.push(mat);l.c.push(palette[col]??=new T.Color(col))
}
const box=(x,y,z,w,h,d,c,a=0,tilt=0,lean=0)=>obj('box',x,y,z,w,h,d,c,a,tilt,lean)
const slab=(x,z,w,d,c,y=.03,a=0)=>box(x,y-.025,z,w,.05,d,c,a)
const post=(x,z,y,h,d,c)=>obj('cyl',x,y+h/2,z,d,h,d,c)
const disc=(x,z,d,c,y=.04)=>obj('round',x,y-.025,z,d,.05,d,c)
function poly(p,c,y=0){
 let shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
 let g='base'+serial++;geo[g]=new T.ShapeGeometry(shape).rotateX(-pi/2)
 obj(g,0,y,0,1,1,1,c)
}
function line(p,w,c,y=.06,dots=true){
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[x1,z1]=p[i];slab((x+x1)/2,(z+z1)/2,Math.hypot(x1-x,z1-z)+.04,w,c,y,atan(z1-z,x1-x))
  if(i>1&&dots)disc(x,z,w,c,y)
 }
}
function sign(x,z,y,w,h,t,a=0,color='#144f50',ink='#fff2d6'){signs.push({x,z,y,w,h,t,a,color,ink})}
const cream='#f9efd6',red='#b55333',roof='#c97854',chalk='#fffaf0',glass='#396465',wood='#754d34',light='#ead6af',iron='#425957',sand='#f3d9a8'
const {adelfa,follaje,orilla}=jardines({obj,geo,frame})
area('Terreno y playa')
poly([[-65,-120],[700,-120],[700,530],...shoreline.slice().reverse(),[-65,530]],'#b2b77b',-.09)
poly([[-65,418],[30,420],[63,449],[210,449],[344,445],[615,451],[700,421],[700,531],...shoreline.slice().reverse(),[-65,532]],sand,-.06)
poly(grounds,'#bdba84',-.04)
poly([[22,156],[212,146],[335,120],[402,119],[430,150],[533,149],[560,126],[601,336],[520,360],[186,369],[152,313],[122,304],[109,256],[24,244]],'#ac966b',-.026)
poly([[322,117],[409,8],[495,-36],[535,108],[432,141]],'#c8ba8e',-.023)
poly([[43,310],[96,312],[124,348],[124,368],[39,370]],'#c6b883',-.019)
poly([[335,406],[523,405],[545,423],[602,426],[606,450],[352,450]],'#ceb98c',-.018)
line([[-30,164],[1,158],[10,223],[9,259],[4,288],[2,365],[14,424],[37,466]],11,'#4e9188',.008)
area('Mediterráneo')
for(let [k,d,col] of [[0,2,'#fffae3'],[2,6,'#a4e0ce'],[6,15,'#74ccbe'],[15,32,'#55babe'],[32,68,'#36a7b5'],[68,118,'#2b98ab'],[118,544,'#218899']]){
 let edge=i=>[[-65,532],...shoreline,[700,530]].map(([x,z])=>[x,z+i])
 poly([...edge(k),...edge(d).reverse()],col,-.08)
}
for(let i=0;i<580;i++){
 let x=rr(-50,690),z=rr(542,743)
 if(z>547||x<55||x>530)slab(x,z,rr(1,10),rr(.09,.55),z<563?'#e4f6df':pick(['#7acaca','#90d2cd','#53b5c3']),-.028,rr(-.04,.04))
}
area('Autovía y explanada')
const hwy=[[-70,166],[3,147],[89,125],[158,105],[208,87],[270,61],[324,34],[393,-9],[459,-55],[542,-118]]
line(hwy,23,'#e1d6b3',-.003);line(hwy,19,'#7f8784',.011);line(hwy,1.3,'#e0d7b4',.02)
for(let i=1;i<hwy.length;i++){let [x,z]=hwy[i-1],[x2,z2]=hwy[i],L=Math.hypot(x2-x,z2-z)
 frame(x,z,atan(z2-z,x2-x),()=>{for(let v of [-1,1]){slab(L/2,8.7*v,L,.17,cream,.028);for(let q=3;q<L;q+=10)slab(q,4.7*v,4,.2,cream,.029)}})}
poly([[218,147],[229,108],[260,88],[313,58],[349,80],[349,114],[329,129],[271,142]],'#938f8c',.037)
poly([[211,150],[245,147],[245,184],[269,190],[272,230],[218,231],[219,215],[210,211]],'#d6c6a9',.026)
poly([[206,377],[287,364],[292,394],[339,399],[353,417],[348,444],[215,445]],'#e4cb9c',.024)
area('Contexto exterior · karting y campos')
// Bordes del arcén y manchas bajas entre la calzada y las superficies
// cultivadas. Ningún nuevo volumen edificado en la línea del horizonte.
for(let i=1;i<hwy.length;i++){
 const [x,z]=hwy[i-1],[u,v]=hwy[i],L=Math.hypot(u-x,v-z)
 frame(x,z,atan(v-z,u-x),()=>{
  for(const s of [-1,1]){
   slab(L*.5,9.875*s,L,.626,'#b9b8a3',.005)
   slab(L*.5,8.35*s,L,.137,'#a4a595',.017)
   slab(L*.5,1.082*s,L,.18,'#d3d0b1',.016)
   for(let k=5;k<L-2;k+=8.7){
    const y=.79+.08*sin(k*2.55)
    post(k,10.43*s,-.013,y,.086,'#d6d3bf')
    box(k,y-.132,10.43*s,.096,.109,.099,'#666e68')
    box(k+.053*s,y-.119,10.43*s,.014,.039,.061,'#e4a95c')
   }
  }
  if(i<2||i>7)return
  for(let j=2;j<L;j+=2.21){
   const z1=-14.212-1.42*sin(j*.64)
   const d=1.2+.22*sin(j*i)
   obj('leaf',j,d*.421,z1,3.414,d,2.826,j%2?'#92996f':'#a9a578',j)
   if(j%8.5<2.1){
    const h=3.842+2.557*cos(3*j)
    post(j,z1-1,-.101,h,.21,'#8e8067')
    obj('leaf',j,h+.651,z1-1,4.3,3.6,4.07,'#778769',j)
    obj('leaf',j+1.93,h+.14,z1-.53,3.56,2.433,3.21,'#899875',j*.835)
   }
  }
 })
}

poly([[-64,-119],[532,-119],[378,-12],[274,46],[133,102],[-64,144]],'#9aa86e',-.063)
for(let i=0;i<6;i++)frame(-36+27*i,-27,.33,()=>{
 for(let j=0;j<7;j++)slab(j*3.48,0,3.12,154-j*2,'#acac6a',-.051)
})
poly([[105,-114],[133,22],[214,66],[290,36],[337,7],[385,-33],[281,-117]],'#c5bd89',-.047)
poly([[165,-105],[140,-75],[162,-16],[223,-9],[250,-50]],'#8ea166',-.036)
function circuit(p,width){
 let path=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),true).getPoints(104).map(v=>[v.x,v.z])
 line(path,width+1.6,'#e5d6b1',-.025,false);line(path,width,'#898d82',-.012,false)
}
circuit([[158,-80],[179,-87],[211,-61],[222,-38],[210,-17],[186,-17],[175,-39],[186,-52],[198,-36],[208,-43],[192,-64],[166,-63]],6)
circuit([[224,22],[231,7],[269,-13],[282,-10],[283,3],[258,21],[239,30]],6)
for(let i=0;i<3;i++){slab(284+31*i,-78+i*10,28,63,'#aa6549',-.019,.35)}
line([[255,-51],[240,-12],[223,4]],7,'#e5d4a9',.001)
const asphalt='#908f8e',grit='#e6d2ab',pave='#d6ac97',unknown='#c1b292'
export const firme=[]
const seg=[]
function surfaceAt(r,i){if(i>r.tierraDesde)return 'tierra';return r.surface==='mixto'?(r.id==='T39'?(i<3?'asfalto':'tierra'):(i<=5?'tierra':'placa')):r.surface}
const pavements={asfalto:asphalt,tierra:grit,placa:'#d5c6ae',dudoso:unknown}
for(let kind of ['dudoso','tierra','placa','asfalto']){
 area('Caminos · '+kind)
 const h={dudoso:.043,tierra:.053,placa:.061,asfalto:.072}[kind]
 for(let r of roads){
  for(let i=1;i<r.p.length;i++){
   let f=surfaceAt(r,i);if(f!==kind)continue
   let a=r.p[i-1],b=r.p[i],w=r.w,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),alpha=atan(dz,dx),c=pavements[f]
   seg.push([a,b,w/2]);firme.push([a,b,w/2+.24,h])
   line([a,b],w+.53,f==='asfalto'?'#ad9e88':'#c6af87',h-.015)
   line([a,b],w,c,h)
   for(let q of [a,b])disc(...q,w,c,h)
   if(kind==='tierra'||kind==='asfalto'){
    frame(a[0],a[1],alpha,()=>{
    if(kind==='tierra'){
     if(i>1){
      const p=r.p[i-2],curva=sin(alpha-atan(a[1]-p[1],a[0]-p[0]))
      if(Math.abs(curva)>.147)for(let k=0;k<21;k++){
       const t=k/21,d=w*(.435+.111*sin(813*k)*sin(212*i+k*5))
       obj('rock',t*Math.min(6.7,L),h+.002,-Math.sign(curva)*d,.066+.04*cos(i+k),.012,.041+.018*sin(k*2),['#b29467','#ceba86','#fff1d2'][k%3],i+k*.535)
      }
     }
     for(let j=0;j<L*.66;j++)slab((j+.2)*1.51,sin(i*42+j*472.377)*w*.47,.11+(j%4)*.047,.063,j%3?'#ccb991':'#fcf2d4',h+.005,j)
    }else{
     for(let j=3;j<L;j+=8.7)slab(j,sin(j*6)*w*.36,.3+.15*Math.abs(sin(j)),.051,'#848484',h+.002,j*8)
    }
    })
   }
  }
 }
}
area('Ensanche de acceso · asfalto')
export const curving=[[238,236],[244,237],[246,242],[248,244],[251,244],[254,243],[257,244],[257,248],[256.6,251.2],[255.8,253.4],[254,255.7],[251,257.4],[249,259],[249,263],[242.6,263],[241.4,254],[240.2,246]]
poly(curving,asphalt,.079)
line(curving.slice(8,12),.21,'#c7bfad',.087)
poly([[240,234],[246,231],[255.95,238.22],[254,242.69],[252,244],[251,244],[249,244.3],[246.5,244.1],[244,243.2]],'#c4aa80',.084)
line([[241.2,236],[244,243.2],[246.5,244.1],[249,244.3],[251,244],[252,244],[254,242.69]],.17,'#e1d7bc',.105)
poly([[244.3,241.7],[247.2,241],[249.3,243.5],[249,244.2],[246.5,244],[244.1,243.2]],'#decda8',.11)

const blocks=[]
function reserve(x,z,w,d,a=0){blocks.push([x,z,w/2,d/2,cos(a),sin(a)])}
function clear(x,z,r){
 for(let [X,Z,w,d,c,s] of blocks)if(Math.abs((x-X)*c+(z-Z)*s)<w+r&&Math.abs((z-Z)*c-(x-X)*s)<d+r)return false
 for(let [p,q,k] of seg)if(x>=Math.min(p[0],q[0])-k-r&&x<=Math.max(p[0],q[0])+k+r&&z>=Math.min(p[1],q[1])-k-r&&z<=Math.max(p[1],q[1])+k+r&&dist(x,z,p,q)<r+k)return false
 return true
}
function structure(x,z,w,d,h,side=0,a=0,rc=roof,wall='#d18c6a'){
 reserve(x,z,w+1,d+1,a);buildings.push([x,z,w,d,a])
 frame(x,z,a,()=>{
 box(0,h*.5,0,w,h,d,wall);box(0,.27,0,w+.18,.48,d+.18,cream)
 box(0,h-.3,0,w+.24,.26,d+.24,cream);box(0,h+.04,0,w+1.1,.24,d+1.1,rc)
 for(let v of [-1,1]){
 let n=Math.max(1,Math.floor(w/3.2))
 for(let i=0;i<n;i++){let xx=(i+.5-n/2)*w/n
 box(xx,h*.49,v*(d/2+.025),w/n-.45,h*.56,.08,glass)
 box(xx,h*.51,v*(d/2+.08),.09,h*.6,.08,cream)}
 for(let i=1;i<d/3;i++)box(v*(w/2+.025),h*.51,-d/2+i*3-1, .08,h*.51,2.2,glass)
 }
 if(side) {
 let s=side>0?1:-1;box(0,h-.32,s*(d/2+1.53),w+1,.25,3.8,cream)
 for(let i=0;i<=Math.ceil(w/4);i++)box(i*w/Math.ceil(w/4)-w/2,(h-.44)/2,s*(d/2+2.9),.17,h-.44,.17,cream)
 slab(0,s*(d/2+1.2),w+1,4.7,'#dfc4a0',.095)
 }
 })
}
area('Torre de agua')
reserve(188.5,158.3,6,6);buildings.push([188.5,158.3,4.7,4.7,0])
frame(188.5,158.3,-.08,()=>{
 box(0,9.5,0,4.05,19,3.3,'#e9e2cb')
 for(let s of [-1,1]){
 box(0,9.5,1.8*s,3.64,19,.4,'#95917e')
 box(2.04*s,9.5,0,.15,18,1.35,iron)
 for(let i=0;i<4;i++)box(2.12*s,9.5,.37*i-.55,.16,19,.1,cream)
 }
})
sign(188.33,156.24,14.7,3.54,7.2,'TORRE',pi-.08,'#f9efd6','#183e47')
sign(188.67,160.36,14.7,3.54,7.2,'TORRE',-.08,'#f9efd6','#183e47')
reserve(251,212,29,30);reserve(204,200,53,43);reserve(141,186,5,27)
reserve(164,175.5,19,18);reserve(169,206.5,20,13);reserve(203.5,186,39,23)
reserve(218,178,13,8);reserve(164.1,186,5,9)
area('Estación de servicio')
structure(373,87,39,12,4,1,-.54)
for(let [x,z,w,d,a] of [[293,251,19,15,-.09],[413,324,14,24,.03],[468,174,19,29,-.03]])reserve(x,z,w+1,d+1,a)
area('Restaurante de playa')
structure(262,364,23,6,3.8,0,0,'#c59167')
structure(241,373.5,19,14,4.2,1,-.09,'#c5835a')
structure(250,379.5,12,11,3.7,0,0,'#bb8059')
reserve(269,388.4,27,13,-.04);reserve(280,378,9.5,20,-.12)
sign(265.29,397.01,3.55,10.6,.89,'RESTAURANTE',-.04)
area('Restaurante de levante')
reserve(581,313.23,19,17,.991)
reserve(578,330,21,14,-.08)
area('Piscinas y terraza')
reserve(281,420,135,47)
slab(285,425,126,37,'#a8b86b',.081)
slab(254,425,55,36,'#ecd6b6',.091)
disc(296,422,24,'#f1dfbf',.101);disc(320,428,32,'#f0d7b1',.103)
const water='#3fb9cf'
for(let [x,z,w,d,a] of [[263.25,421.55,25,12.4,-.062],[242,420.5,6.6,6.75,-.062]]){
 slab(x,z,w+1.5,d+1.5,chalk,.13,a);slab(x,z,w,d,water,.151,a)
}
disc(296,421.6,15.5,chalk,.13);disc(296,421.6,14.4,'#47bfd6',.16)
line([...poolOutline,poolOutline[0]],1.3,chalk,.13);poly(poolOutline,water,.156)
// El vaso rectangular y el recorrido del tobogán se reconocen en el vuelo.
frame(263.25,421.55,-.062,()=>{
 for(let z of [-4.6,-1.55,1.55,4.6]){slab(0,z,23,.145,'#185d92',.164);for(let x of [-11.4,11.4])slab(x,z,.16,1.6,'#185d92',.165)}
})
area('Tobogán y pasarela')
export const slide=[[292.3,3.8,433.2],[289,3.5,433.1],[288,3.3,432.4],[287.4,3.1,430],[286.5,2.95,428.4],[284.8,2.7,426.7],[284,2.45,425.2],[284.1,2.12,423.7],[285,1.74,422.7],[286.4,1.3,422.2],[288.6,.59,422],[290,.32,422]]
for(let i=1;i<slide.length;i++){
 const [x,y,z]=slide[i-1],[u,v,t]=slide[i]
 let len=Math.hypot(u-x,t-z,y-v),ang=atan(t-z,u-x)
 frame((x+u)/2,(z+t)/2,ang,()=>{
  for(let k of [-1,0,1])box(0,(y+v)/2+(k?.19:0),k*.65,len+.32,k?.48:.12,k?.15:1.26,k?'#b4e7e5':'#28c5cc',0,0,Math.asin((v-y)/len))
 })
 if(i%2)post(x,z,.08,y-.18,.18,iron)
}
box(294,3.53,433,3.38,.22,3.35,cream)
for(let x of [292.6,295.4])for(let z of [431.5,434.5])post(x,z,0,3.6,.15,iron)
for(let i=0;i<14;i++)box(297.35,.17+i*.245,437-i*.4,1.3,.19,.44,'#e1d6ae')
for(let z of [432,434]){post(294,z,3.6,2.35,.14,cream);obj('cap',294,6.1,z,2.3,.66,2.3,cream)}
box(319.6,.43,434.5,1.55,.29,10.2,'#d7c49f')
for(let i=0;i<11;i++){let a=i*2.39;obj('rock',319.6+Math.cos(a)*1.78,.74,429.5+Math.sin(a)*1.35,1.7,1.57,1.17,'#b09976');obj('leaf',319.6+Math.cos(a)*1.19,1.38,429.5+Math.sin(a)*.93,1.35,1.39,1.23,'#4e8d39')}
area('Terraza de las piscinas')
function parasol(x,z,c){
 post(x,z,.08,2.4,.085,wood);obj('cap',x,2.57,z,3.45,.84,3.45,c);post(x,z,2.8,.26,.12,cream)
 for(let j=0;j<4;j++)box(x,2.18,z,3.3,.06,.06,wood,j*pi*.25)
}
function palm(x,z,h){
 obj('stem',x,h/2,z,.49,h,.49,'#946d49')
 let before=seed
 for(let j=0;j<h-.51;j+=.26)obj('cyl',x,j+.14,z,.51-.15*j/h,.053,.51-.15*j/h,'#775234',j)
 obj('leaf',x,h-.24,z,.99,1.19,.99,'#826238')
 const alta=sin(x*21+z*13)>.05
  for(let j=0;j<23;j++){
   const a=j*2.399+x,b=j/23,k=b<(alta?.28:.19)?0:b<.63?1:2
   const R=(k===0?1.99:k===1?3.29:2.97)*(.97+.136*cos(j*321+z))*(alta?.87:1)
   const green=[['#8eaa43','#9fb947'],['#638547','#779540'],['#516f39','#777536']][k][j%2]
   obj('palma'+k,x,h-.18*b,z,R,.84+.172*sin(j*4.2+x),.92+.19*cos(j*17),green,a,.312*sin(j+z),.078*cos(j*9+x))
  }
  seed=before
}
for(let [x,z] of [[302,408],[339,424],[284,441],[235,440],[227.9,379],[269,373],[230.2,403.2],[547,301],[567.7,331.4],[223,186],[216.2,188.7]])palm(x,z,rr(4,8))
area('Instalaciones deportivas')
for(let [x,z,w,d,a] of courts){
 reserve(x,z,w+2,d+2,a)
 frame(x,z,a,()=>{
 const tennis=w<40
 slab(0,0,w,d,tennis?'#b96c51':'#7da175',.07)
 for(let j=0;j<(tennis?2:1);j++){
 let b=tennis?10:37,l=tennis?24:60,m=tennis?(j?8:-8):0
 if(tennis)slab(m,0,b+.3,l+.3,'#52846d',.079)
 line([[m-b/2,-l/2],[m+b/2,-l/2],[m+b/2,l/2],[m-b/2,l/2],[m-b/2,-l/2]],.14,chalk,.09)
 if(tennis){slab(m,0,b+2,.16,cream,.092);for(let side of [-1,1]){
 post(m+side*6,0,.082,1.172,.092,iron);disc(m+side*6,0,.45,'#586d62',.103)
 slab(m+side*4,0,.047,l,chalk,.094)
 }
 for(let k=-48;k<=48;k++){let u=k/48,alto=.886+.166*u*u
 box(m+u*6,.148+alto*.5,0,.014,alto,.014,'#374f49')
 if(k%4===0&&k<48){
 let v=u+.04166,ang=-.055*v
 box(m+v*6,1.037+.166*v*v,0,.51,.048,.045,cream,0,0,-ang)
 for(let f=1;f<=8;f++)box(m+v*6,.148+f/9*(.886+.166*v*v),0,.51,.011,.012,'#374f49',0,0,-ang*f/9)
 }}slab(m,-6,b,.13,chalk,.098);slab(m,6,b,.13,chalk,.098);slab(m,0,.14,12,chalk,.098)}
 else{
 slab(0,0,b,.19,cream,.09);let hoop=Array.from({length:33},(_,i)=>[cos(i*pi/16)*6,sin(i*pi/16)*6]);line(hoop,.16,cream,.095)
 for(let s of [-1,1]){for(let v of [-1,1])box(3.2*v,1.2,30*s,.14,2.4,.14,chalk);box(0,2.4,30*s,6.54,.12,.14,chalk);line([[-10,30*s],[-10,20*s],[10,20*s],[10,30*s]],.16,cream,.098)}
 }
 }
 })
}
import {alojamientos,huella,mundo as puntoCasa} from './bungalos.js'
// Las fachadas e interiores se montan en casita.js. Aquí solo se reserva
// el terreno para el pinar y se comparten huellas con el plano y las sombras.
for(const b of alojamientos){
 const planta=huella(b)
 planta.bungalo=true
 cabins.push(planta)
 reserve(planta[0],planta[1],b.ancho+.61,planta[3]+.82,b.a)
}
area('Setos de poniente · límites aproximados')
const edges=new Set()
export const franjas=[]
function hedge(a,b,c,d,partial){
 let id=[a,b,c,d].join('/')
 if(edges.has(id))return
 edges.add(id);franjas.push([a,b,c,d,partial])
 let length=Math.hypot(c-a,d-b)
 let h=partial?.63:.94
 box((a+c)/2,h/2,(b+d)/2,length-.33,h,.48,partial?'#6d8346':'#4c733c',atan(d-b,c-a))
}
for(let {bounds:[x,z,X,Z],side,partial} of lots.filter(l=>!l.lev&&!l.cruce)){
 let k=side==='S'?z:Z
 if(side!=='W')hedge(x,z,x,Z,partial);if(side!=='E')hedge(X,z,X,Z,partial)
 if(side!=='N')hedge(x,z,X,z,partial);if(side!=='S')hedge(x,Z,X,Z,partial)
}

const coal='#212e33',forestGreen='#30735a',postYellow='#f5c536',orange='#ec792c',gold='#c89638'
function fountain(x,z,a=0,base=false){
 frame(x,z,a,()=>{
 if(base){slab(0,0,2.4,2.45,'#dcd0b4',.115);post(0,0,.1,.18,1,'#a69b83')}
 const y=base?.27:.115
 box(0,y+.085,.14,.53,.17,.74,'#215d40');post(0,.43,y,.17,.54,'#215d40')
 post(0,.36,y+.17,.045,.36,coal);for(let n=-3;n<=3;n++)box(n*.034,y+.198,.36,.016,.01,.23,'#646662')
 for(let [b,h,d] of [[.17,.07,.45],[.24,.05,.38],[.29,.08,.32],[.37,.68,.263],[1.05,.059,.34],[1.109,.04,.27],[1.15,.095,.35],[1.245,.04,.4],[1.4,.15,.117],[1.52,.07,.052]])obj('round',0,y+b+h/2,0,d,h,d,coal)
 for(let i=0;i<14;i++)post(.134*cos(i*pi/7),.134*sin(i*pi/7),y+.38,.48,.015,'#435254')
 obj('ball',0,y+1.277,0,.371,.36,.371,coal)
 obj('ball',0,y+1.519,0,.141,.15,.141,'#283139')
 for(let j=0;j<20;j++){
 let a=j*pi*.1
 obj('ball',.184*cos(a),y+1.233,.184*sin(a),.046,.054,.045,'#26363a')
 obj('ball',.139*cos(a),y+1.353,.139*sin(a),.106,.198,.039,'#344042',a,0,.57)
 obj('ball',.071*cos(a),y+.92+.071*sin(a),.141,.03,.028,.029,iron)
 }
 for(let [b,d] of [[.22,.47],[.315,.338],[1.128,.29],[1.265,.408],[1.468,.12]])obj('round',0,y+b,0,d,.021,d,'#425055')
 for(let i of [-1,1])obj('ball',i*.071,y+1.516,0,.059,.069,.061,coal)
 obj('ball',0,y+.932,.393,.087,.089,.092,gold)
 obj('ball',0,y+.92,.155,.137,.129,.072,'#9b682b')
 obj('aro',0,y+.219,.353,.38,.38,.3,'#151c1c',0,pi/2)
 for(let j=0;j<13;j++){let a=j*.4833;post(.11*cos(a),.355+.11*sin(a),y+.213,.013,.024,'#0e181c')}
 obj('cyl',0,y+.92,.265,.068,.32,.068,gold,0,pi/2);post(0,.402,y+.795,.156,.06,gold);post(0,.332,y+.93,.09,.062,gold)
 })
}
function recycle(x,z,c,block=false){
 if(block){
 box(x,.8,z,1.6,1.51,1.49,c);box(x,1.585,z,1.67,.17,1.55,'#1d3e64');box(x,1.4,z+.759,.81,.11,.08,coal)
 for(let i of [-1,1]){
 box(x+.767*i,.812,z+.74,.083,1.474,.102,'#204278')
 box(x+.57*i,1.693,z,.17,.22,1.43,'#275293')
 }
 box(x,1.782,z,1.24,.103,1.37,'#1d3e64')
 }else{
 obj('round',x,.73,z,1.63,1.29,1.63,c)
 obj('dome',x,1.541,z,1.628,.368,1.628,c)
 for(let [y,r,h] of [[.06,1.77,.122],[.206,1.69,.048],[.292,1.704,.071],[.424,1.665,.042]])obj('round',x,y+.074,z,r,h,r,c)
 for(let j of [1,-1]){
 obj('round',x+j*.494,1.51,z,.354,.597,.354,c,pi/2,pi/2)
 obj('round',x+j*.791,1.511,z,.273,.023,.273,coal,pi/2,pi/2)
 for(let i=0;i<6;i++)box(x+j*.804,1.509,z,.021,.252,.017,'#303634',0,i*pi/6)
 }
 post(x,z,1.727,.084,.057,iron)
 obj('aro',x,1.827,z,.147,.147,.187,'#93a29d')
 obj('aro',x,1.827,z,.143,.143,.179,'#9baea6',pi/2)
 }
}
area('Fuentes de hierro y recogida selectiva')
reserve(249,242,22,18);reserve(244,251,26,13)
fountain(247.45,243.35,.28);recycle(250.2,242.38,'#f8cd32');recycle(249.5,240.82,'#45ac59');recycle(248.84,239.14,'#2a598e',true)
sign(248.677,240.81,1.019,.451,.19,'VIDRE',pi/2,'#44aa5b',cream)
sign(249.374,242.38,.995,.45,.166,'ENVASOS',pi/2,'#efca25','#795d25')
sign(248.028,239.14,1.1,.69,.205,'PAPER',pi/2,'#275493',cream)
for(let i=0;i<42;i++){
 let a=i*2.39,r=.03+.017*i
 let x=247.26+sin(a)*r,z=243.7+cos(a)*r*.58
 obj('rock',x,.115,z,.132,.007,.08,i%4?'#a89774':'#897750',a)
}
fountain(300.4,397.2,.25,true);reserve(300,397,3,3)
fountain(150.7,407.55,0,true);reserve(150.7,407.55,3,3)
for(let [x,z,a] of [[260,250,.39],[252.53,238.17,-.55],[252.5,234.8,-.81],[260.5,259.5,.075]])for(let q=0;q<7;q++){
 let xx=x+q*.69*cos(a),zz=z+q*.69*sin(a)
 obj('leaf',xx,.62,zz,1.27,1.31,1.25,['#506b30','#536f36','#648645'][q%3])
}
area('Postes y orientación')
for(let a of [-1,1])post(256.86+.97*a,250.15,0,2.16,.061,coal)
box(256.86,1.55,250.15,1.92,1.24,.092,postYellow)
sign(256.86,250.096,1.55,1.89,1.21,'GUIA',pi,postYellow,coal)
for(const k of [-1,1]){
 const x=256.86+k*.966
 obj('cap',x,2.185,250.15,.082,.056,.082,'#273b3d')
 for(const y of [1.035,2.062]){
  post(x,250.15,y-.041,.082,.083,'#9baba6')
  box(x-.046*k,y,250.15,.133,.068,.115,'#92866b')
  for(const s of [-1,1]){
   obj('round',x-.086*k,y,250.15+.062*s,.043,.017,.043,'#bbc3b6',0,pi/2)
   box(x-.086*k,y,250.15+.071*s,.021,.005,.002,'#52696b',0,0,.39)
  }
 }
}
sign(256.86,250.204,1.55,1.89,1.21,'GUIA_VUELTA',0,postYellow,coal)
area('N5 · posición referida por un campista')
ponerFlecha({geo,obj,frame,box})

area('Entrada y control')
poly([[235,172.5],[238.81,172.5],[239.94,177.8],[239.94,197.67],[238.51,204.13],[235,204.13]],asphalt,.067)
for(let x of [231.7,235.1,238.4]){
 let k=x<234?1:x>237?-1:0
 for(let lado of [-1,1]){
  box(x+lado*.232,.672,193,.018,1.167,.454,'#df6e28')
  box(x+lado*.243,.721,193,.005,.84,.378,orange)
  for(let i=0;i<5;i++)box(x+lado*.247,.451+i*.032,193,.008,.013,.202,'#a94e1f')
 }
 box(x,.133,193,.514,.116,.531,'#64665b')
 box(x,.202,193,.498,.037,.522,'#354442')
 if(k){
  obj('round',x+.13*k,1.158,192.738,.208,.178,.208,'#365153',0,pi/2)
  box(x,1.268,192.705,.227,.091,.114,'#354542')
 }
 box(x,.66,193,.47,1.26,.51,orange)
 box(x,1.09,192.738,.31,.16,.05,coal)
 box(x,1.28,193,.52,.09,.54,cream)
 box(x,.69,191.83,.38,1.22,.42,'#168762')
}
// Barreras móviles en el juego
for(let x of [230,239.8]){box(x,.55,192,.35,1.1,6,'#cec9b6');box(x,1.06,192,.37,.11,6.1,'#467d58')}
// El interior y las ventanas abiertas del puesto se modelan en porteria.js.
reserve(228.4,196.6,4.6,5.7);buildings.push([228.4,196.6,3.6,4.7,0])
reserve(235,195,14,16);reserve(234,209,14,23)

for(let x of [185.4,199.8,214.2,223.4]){box(x,.57,220.3,2.24,.13,.5,wood);for(let k of [-.85,.85])box(x+k,.32,220.3,.22,.52,.47,iron)}
area('Torre · celosía, palmeras y letras')
slab(187,162,28,12,'#759850',.085,-.055)
for(let [x,z,h] of [[181,159,9],[193.8,159,9],[191,164,3],[185,165,3.4],[196,165,2.3]])palm(x,z,h)
frame(188.5,158.3,-.08,()=>{
 for(let k of [-1,1]){
 for(let j=0;j<20;j++)box(j*.185-1.752,9.58,2.01*k,.046,18.75,.072,cream)
 for(let j=0;j<80;j++)box(0,.45+j*.23,2.023*k,3.67,.055,.064,cream)
 }
 box(0,20.01,0,5.44,1.75,.42,cream);post(2,0,19,3.51,.075,iron);box(2.94,21.98,0,1.9,.92,.035,cream)
})
for(let k of [-1,1])sign(188.5+.019*k,158.3+.24*k,20.01,5.37,1.7,'CAMPING',k<0?pi-.08:-.08,cream,'#aa2927')

reserve(172.6,421.4,6.1,7)
area('Plaza pavimentada de animación')
reserve(221.6,388,22.9,39.5);reserve(244,397,32,14)
poly([[217.2,370.6],[230,369.3],[230,386.2],[238,389],[239.8,401],[226,408],[218.9,400]],'#dbc1ac',.105)
for(let j=0;j<12;j++)for(let k=0;k<31;k++)slab(218.1+j,371.6+k,.973,.973,[pave,'#e1b5a4','#e7c1af','#dfb8a6'][(j*19+k*7+j*k)%4],.113)
area('Escenario y bastidor')
buildings.push([221.4,405.44,9,5.3,1.025])
frame(221.4,405.44,1.025,()=>{
 for(let j=0;j<20;j++)box(0,1.292,-2.698+j*.277,9.493,.004,.012,'#aa8b73')
 for(let j=0;j<26;j++)box(-4.38+(j*19%26)*.35,1.293,-2.57+(j*3%19)*.277,.014,.006,.262,'#b29d80')
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   box(4.43*s,1.31,2.56*k,.281,.039,.284,iron)
   for(let h of [1.341,3.54,4.76,5.02])post(4.43*s,2.56*k,h,.124,.127,'#788383')
  }
  for(let i=0;i<6;i++)box(s*(4.834+i*.29),1.203-.179*i,-1.61,.043,.009,1.767,i===5?'#b49976':'#dad6c5')
 }

 box(0,.63,0,9.24,1.12,5.38,'#f2e9db');box(0,1.22,0,9.56,.14,5.65,cream)
 for(let v of [-1,1]){
 for(let j=0;j<6;j++)box(v*(4.7+j*.29),1.1-.179*j,-1.61,.33,.2,1.83,'#d5d0c0')
 for(let j=0;j<6;j++)obj('round',v*(4.86+j*.29),1.184-.179*j,-1.61,.041,1.827,.041,'#e1d8be',0,pi/2)
 for(let u of [-1,1])post(v*4.43,u*2.56,1.19,3.98,.088,iron)
 for(let h of [4.76,5.06]){
 box(0,h,v*2.56,9.02,.049,.048,iron);box(v*4.43,h,0,.047,.05,5.19,iron)
 }
 for(let q=0;q<22;q++)box(-4.23+q*.4,4.91,v*2.56,.513,.032,.031,iron,0,0,(q%2?1:-1)*.65)
 }
 box(1,2.52,1.79,3.18,2.78,2.6,'#fcf8ef');box(1,3.99,1.79,3.32,.16,2.74,'#dfd9cf')
 box(1,2.37,.46,2.26,2.12,.071,'#abaea7')
 for(let j=0;j<11;j++)box(1,1.37+.18*j,.408,2.24,.027,.039,'#818580')
})
reserve(587,347,15,16,-.25);reserve(215,386,10,33,-.075)
reserve(241,363,21,11)
area('Terraza con toldos a rayas')
function table(x,z,c,y=.13){
 obj('round',x,y+.77,z,1.09,.076,1.09,c);post(x,z,y,.74,.1,iron);post(x,z,y,.07,.63,iron)
 for(let j=0;j<4;j++)frame(x,z,j*pi/2,()=>{
 box(0,y+.455,.89,.49,.077,.5,c)
 obj('round',0,y+.459,.649,.073,.48,.073,c,0,0,pi/2)
 obj('round',0,y+.982,1.089,.075,.49,.075,c,0,0,pi/2)
 for(let n=-1;n<=1;n++)box(n*.127,y+.864,1.041,.033,.116,.016,c===chalk?'#b2b7ae':'#18496d')
 box(0,y+.878,1.095,.496,.217,.089,c,0,.087)
 for(let j of [-1,1]){box(j*.207,y+.642,1.095,.074,.337,.06,c,0,.087);box(j*.228,y+.66,.91,.047,.049,.358,c);box(j*.228,y+.549,.752,.046,.202,.045,c)}
 for(let v of [-1,1])for(let u of [-1,1]){
  box(v*.205,y+.239,.89+u*.181,.059,.477,.066,c,0,u*.098)
  box(v*.205,y+.017,.89+u*.209,.063,.029,.067,'#263f4a')
 }
 })
}
for(let j=0;j<3;j++){
 let x=236.1+j*9.41
 for(let k=0;k<25;k++){
 let t=x+(k-12)*.377,c=k%2?cream:(j===2?'#255788':'#438d8b')
 for(let q=0;q<7;q++){
   let v=q/7,u=(q+1)/7
   let y=i=>4.04-.84*i-.254*sin(i*pi)
   box(t,(y(u)+y(v))/2,392.92+7.58*(v+u)/2,.38,.05,Math.hypot(7.58/7,y(u)-y(v))+.014,c,0,atan(y(v)-y(u),7.58/7))
  }
  box(t,3.097,400.5,.38,.23,.081,c)
  obj('round',t,3.011,400.5,.38,.056,.238,c,0,pi/2)
 }
 for(let k of [-1,1])post(x+4.54*k,400.5,.12,3,.091,cream)
 for(let k=-1;k<=1;k++)for(let z of [395.45,398.46])table(x+2.99*k,z,j===0?chalk:'#1e508e')
}
for(let x of [266.5,270,273.5,277])for(let z of [398.3,401.3])table(x,z,'#305a8a')
for(let x of [267,277])parasol(x,400,'#f6edd9')
for(let [x,z] of [[248.65,401.73],[259.78,398.07],[230.5,397],[287,366.1]])reserve(x,z,1.8,1.8)

function rail(a,b,h=1.05,mesh=false){
 let L=Math.hypot(b[0]-a[0],b[1]-a[1]);frame(a[0],a[1],atan(b[1]-a[1],b[0]-a[0]),()=>{
 for(let j=0;j<=Math.ceil(L/3.3);j++)post(j*L/Math.ceil(L/3.3),0,.06,h+.07,.067,'#305c49')
 for(let j=0;j<=4;j++)box(L/2,.22+(h-.16)*j/4,0,L,.026,.031,'#476458')
 if(mesh)for(let j=.1;j<L;j+=.32)box(j,.1+h/2,0,.017,h,.023,'#4d6c55')
 })
}
export const border=bordeAgua
area('Rocas y palmeras antiguas')
for(let x of [255,270])for(let v of [-.35,.35]){post(x+v,414,.09,.92,.055,iron);post(x+v,415.94,.09,.92,.055,iron);box(x+v,1.01,414.97,.057,.058,2,iron)}
for(let i=0;i<23;i++){
 let a=i*2.3,h=1.9+1.17*sin(i*7.62)
 obj('rock',294.7+cos(a)*2.41,.4+h/2,433.31+sin(a)*2.2,1.78,h,1.81,i%3?'#b49777':'#a1856e')
}
for(let q=0;q<3;q++){palm(316.9+q*2.83,428.6,2.81+q*.54)}

reserve(141,292,26,19,-.11)
area('Vallas y focos de las pistas')
for(let [x,z,w,d,a] of courts)frame(x,z,a,()=>{
 const edge=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2],[-w/2,-d/2]]
 for(let j=1;j<5;j++)if(j%2)rail(edge[j-1],edge[j],3.7,true)
 for(let side of [-1,1])for(let k of [-1,1])rail([side*w/2,k*d/2],[side*w/2,k*1.72],3.7,true)
 for(let s of [-1,1])for(let u of [-1,1]){post(s*w*.498,u*d*.28,0,8.4,.136,iron);box(s*w*.49,8.37,u*d*.28,.29,.43,2.1,iron);box(s*(w*.49-.155),8.37,u*d*.28,.08,.29,1.98,cream)}
})
area('Vehículos de la explanada y aparcamiento')
export const cars=[]
function car(x,z,a,c,truck=false){
 registrarCoche(cars,x,z,a,c,truck)
}
for(let [x,z,a,c] of [[242.1,109.8,-.645,coal],[258,98,-.575,'#e6bb2b'],[245.2,119.7,-.534,cream],[273,122.9,2.97,red],[275.6,126,2.94,red],[302,69.6,2.54,'#2f424b'],[297.59,75.6,-.52,cream],[329,126.4,-.314,orange],[341,115,-1.03,iron],[317,106,-.44,chalk]])car(x,z,a,c,true)
let carPaint=[chalk,'#a84335','#959f9f',coal,'#545d87','#d8cbb2']
for(let [x,z,a] of [[288,127,-1.9],[292,125,-1.9],[295.2,124.4,-1.9],[298.6,123.4,-1.9],[301.8,122.4,-1.9],[303.8,396.75,.98],[294.8,396.23,.98],[199,153.6,.04],[205,154.1,.04],[212,154.2,.04],[217,154.6,.075],[173,416,1.57],[222.3,151,1.25],[225,154.8,1.23],[222.3,139.5,1.29],[223.9,141.2,1.29],[530,75,-.24],[191.7,387.8,1.58],[161,216.8,1.54],[164.6,216.8,-1.54],[167.7,216.8,-1.57],[176.3,216.8,1.56],[268,232,-.76]]){
 if(x===173||x===268)continue
 // Mantener la secuencia de colores, reservas y matrículas fuera del lavado.
 const pintura=pick(carPaint)
 const lavado=z===216.8&&cochesLavado.find(q=>q.plaza===x)
 if(lavado){
   const {cx,cz,angulo,color,tipo}=lavado
   registrarCoche(cars,cx,cz,angulo,color,false,tipo)
 }else car(x===167.7&&z===216.8?171.39:x,z,a,pintura)
 reserve(x,z,4.31,1.93,a)
}
for(let j=0;j<15;j++)if(j<3||j>=8)slab(294+j*3.23,397.89,.088,4.32,'#e5e0d9',.092,-.54)
area('Explanada · plazas y polvo del arcén')
frame(295.1,124.47,-.317,()=>{
 for(let j=0;j<6;j++){
  const x=(j-2.5)*3.544
  for(let n=0;n<11;n++){
   const h=Math.sin(j*51.722+n*2.081)
   if(h<-.92)continue
   slab(x+.005*h,-2.36+n*.494,.086+h*.013,.468+.031*h,h>.3?'#e4dcbd':'#d7cdb5',.045)
   if(h>.3)for(let k=0;k<3;k++)slab(x+.038*Math.cos(k*10+n),-2.57+n*.494+.18*k,.027,.063,'#ada496',.05,.44*k)
  }
  slab(x,-2.559,.39,.082,'#d7d0bc',.047)
 }
 for(let i=0;i<12;i++){
  box(i*1.633-9.155,.094,-2.858,1.606,.167,.246,i%4?'#bdb7a1':'#c6c0b2')
  box(i*1.633-9.155,.069,-2.71,1.613,.067,.046,'#847768')
 }
 for(let i=0;i<97;i++){
  const x=i*.194-9.302
  obj('rock',x,.044,-2.506+.102*sin(i*8.15),.187+.173*sin(i*3.017),.011,.089+.069*cos(i*3.16),i%3?'#b4a893':'#a79c8c',sin(x))
 }
})
area('Estación de servicio · marquesina y surtidores')
reserve(287,100,30,26,-.55);buildings.push([287,100,30,21,-.55])
geo.flexible=new T.TubeGeometry(new T.CatmullRomCurve3([
 [0,1.669,.003],[0,1.651,.131],[.035,1.278,.301],[.055,.775,.337],
 [.066,.438,.23],[.086,.375,.017],[.099,.744,.021],[.079,1.067,.095]
].map(v=>new T.Vector3(...v))),16,.021,5,false)
frame(287,100,-.55,()=>{
 for(let [x,z,w,d,c] of [[-6.1,-5.7,11.4,10.9,'#cf583d'],[-6.1,5.56,11.4,11.4,cream],[5.49,4.19,11.53,10.96,'#edc149']]){
  box(x,4.74,z,w,.5,d,c);box(x,5,z,w-.95,.081,d-.91,'#bdb9ac')
  box(x,4.531,z,w+.023,.052,d+.023,'#efe3c9')
  box(x,4.453,z,w-.088,.084,d-.063,'#7c8079')
  box(x,4.412,z,w-.166,.056,d-.165,'#d8d1b3')
  for(let s of [-1,1]){
   const a=x+3.82*s
   box(a,2.36,z,.43,4.72,.47,cream)
   box(a,.194,z,1.39,.319,6.9,'#e3ddd2')
   box(a,.125,z,1.414,.058,6.928,'#928478')
   box(a,.583,z,.449,.478,.489,'#938c74')
   box(a,4.26,z,.729,.293,.777,'#aca58d')
   box(a,3.98,z,.457,.159,.497,c)
   for(let k of [-1,1]){
    const Z=z+k*2.17
    box(a,4.358,Z,.28,.044,1.41,'#fff3c9')
    box(a,.397,Z,1.087,.133,.845,iron)
    box(a,.835,Z,1.019,.791,.789,c)
    box(a,1.604,Z,1.068,.703,.811,'#f3ede1')
    box(a,1.953,Z,1.103,.089,.852,c)
    box(a,1.201,Z,1.03,.097,.792,'#887663')
    for(let j of [-1,1]){
     box(a+j*.536,1.58,Z,.029,.432,.608,iron)
     box(a+j*.555,1.633,Z,.011,.223,.48,'#a8b99a')
     for(let q=0;q<5;q++){
      box(a+j*.566,1.642,Z+(q-2)*.074,.009,.094,.038,'#3f5149')
      box(a+j*.571,1.666,Z+(q-2)*.074,.007,.021,.022,'#abaa85')
     }
     box(a+j*.548,1.292,Z,.103,.119,.44,'#c7c1af')
     for(let q=0;q<3;q++)box(a+j*.602,1.293,Z+.129*(q-1),.012,.059,.089,['#d55238','#e1b11c','#419a71'][q])
     box(a+j*.29,1.217,Z+k*.411,.233,.976,.049,'#52595b')
     box(a+j*.29,1.219,Z+k*.442,.177,.934,.023,'#293639')
     obj('flexible',a+j*.29,0,Z+k*.434,1,1,1,'#243036',k<0?pi:0)
     box(a+j*.29+k*.079,1.182,Z+k*.534,.08,.239,.149,j<0?'#22936d':'#d34336',0,-k*.235)
     box(a+j*.29+k*.079,1.337,Z+k*.473,.046,.16,.062,'#afb4ae',0,-k*.67)
    }
    for(let n=0;n<4;n++){
     const x1=a-s*(1.847+.067*n)
     slab(x1,Z+.364*sin(n),.071,1.452+.336*cos(n*4),'#807b75',.047,.031)
    }
   }
  }
 }
})
area('Litoral · cierres y espigón')
for(let [x,u] of vallasPlaya)rail([x,455.8],[u,455.8],1.08)
for(let x of [153,220,289,387,457,547]){
 for(let s of [-1,1])box(x+1.99*s,.77,455,.28,1.5,2.4,cream)
 post(x+2,456,0,4,.09,iron);obj('cap',x+2,4.13,456,.54,.42,.54,cream)
}
area('Parcelas y caravanas · ambientación')
const vanColors=['#498b93','#cf6a41','#629e83','#cca04b','#b4654b','#7792b0','#36595f']
// El orden de los sorteos mantiene las parcelas, el arbolado y los caminos del modelo.
export const equipo={caravanas:[],canadienses:[]}
const haciaPaso=[[191.5,257.3],[182,271.5],[24.7,242],[105.9,254.4],
 [137.2,384.3],[200.5,372.6],[86.8,388.1],[161.3,386],[146.4,410.5],[207.3,433.4],
 [533.8,223.9],[554,225]]
function van(x,z,a,claro=false){
 // La antigua parcela inferida sobre la solera queda libre. Se conserva el
 // consumo del generador y la reserva para no desplazar el resto del pinar.
 const c=pick(vanColors),body=pick([cream,'#f4f3e7','#f9f0cf','#e4dac3']),mesa=rand()>.44
 reserve(x,z,6.2,5.74,a)
 if(x>145&&x<151&&z>207&&z<216)return
 // Parcelas en las que el avance anterior daba contra el seto del fondo.
 // Se conserva el centro de la reserva y se orienta hacia el lado abierto.
 const i=equipo.caravanas.length
 if(haciaPaso.some(([u,v])=>x===u&&z===v)){
  const parcela=lots.find(({bounds:[l,b,r,d]})=>x>l&&z>b&&x<r&&z<d)
  if(parcela)a={N:pi,S:0,W:pi/2,E:-pi/2}[parcela.side]+.011*sin(i)
 }
 if(x===536&&z===186||x===562.7&&z===225.9)a=.018
 vans.push([x,z,a])
 equipo.caravanas.push({x,z,a,c,claro,body,mesa})
}
export const tents=[]
function tent(x,z,a){
 tents.push([x,z,3.8,4,a]);reserve(x,z,4.7,4.2,a)
 equipo.canadienses.push({x,z,a,c:pick(vanColors)})
}
// Ejemplos de emplazamientos reconocibles en el vuelo. Sin atribuir titulares ni números.
for(let sector of Object.values(extra))for(let v of sector.vans||[])van(...v)
for(let lot of lots)if(lot.pinar&&!lot.cruce){
 let [x,z,X,Z]=lot.bounds,xx=(x+X)/2,zz=(z+Z)/2
 if(lot.camp)van(xx,zz,{N:pi,S:0,W:pi/2,E:-pi/2}[lot.side]+sin(xx)*.048)
 reserve(xx,zz,X-x-.6,Z-z-.6)
}
for(let [x,z,a] of [[438,271,.09],[320,285,1.6],[486.8,293,.18],[277,263,1.58]]){
 if(clear(x,z,3.21))van(x,z,a)
}
export const barriers=[],detailedWalls=[]
// Las cubiertas, los pasos y el mobiliario medidos se reservan antes de poblar el pinar.
const pinos=[],bark=['#765e46','#73523b','#83654d','#674e3d','#917150']
const api={geo,box,post,obj,frame,slab,sign,agave,shrub,area,solid,rail,palm,cabins,reserve,van,pine,clear,fountain,recycle,car,plants}
for(let [x,z,h] of [[248.65,401.73,1.1],[259.78,398.07,1.06],[230.5,397,.92],[282.14,364.91,1.16]])pine(x,z,h)
for(let sector of Object.values(extra))for(let q of sector.green||[]){
 // Retranquear una esquina interpolada en Levante, fuera del eje de T37.
 // El extremo de las dos hileras de x=205 se dibuja ya completo en lindes.js.
 if(q[0]===205&&(q[1]===252||q[1]===268))continue
 if(q[0]===589.7&&q[1]===382.1)q=[589.08,382.1,q[2],q[3],q[4]]
 if(q[2]===589.7&&q[3]===382.1)q=[q[0],q[1],589.08,382.1,q[4]]
 if(q[0]===534&&q[1]===173.7)q=[540.41,173.76,q[2],q[3],q[4]]
 if(q[0]===202.65&&q[1]===424.4)q=[206,424.34,q[2],q[3],q[4]]
 if(q[0]===304.7&&q[1]===395.6){plants(304.7,395.6,314.05,396.44,1.46);plants(317.12,396.72,318,396.8,1.46)}
 else if(q[0]===569.1&&q[1]===309){plants(569.1,309,569.47,312.65,1);plants(569.82,316.2,570,318,1)}
 else plants(...q)
}
poniente(api);levante(api)
seed=1653
area('Acampada bajo las copas')
// Los avances miran al camino más próximo. No asignamos setos sistemáticos en los claros sin límites reconocibles.
for(let r of roads){
 if(![6,8,14,15,16,24,25,26,44,46,47,48,49,50,52,53,56,57,58,59,62].includes(+r.id.slice(1)))continue
 for(let side of [-1,1])for(let i=1;i<r.p.length;i++){
  let [x,z]=r.p[i-1],[u,v]=r.p[i],a=atan(v-z,u-x),sz=Math.hypot(u-x,v-z)
  for(let j=rr(4,9);j<sz;j+=rr(9.4,14.4)){
   let k=(r.w*.5+rr(4.7,7.6))*side,X=x+j*cos(a)-k*sin(a),Z=z+j*sin(a)+k*cos(a),b=a+(side===1?pi:0)+rr(-.079,.079)
   if(X>522||Z>342||Z<157||X<216&&Z>238||!clear(X,Z,4.14)||rand()>.63)continue
   if(rand()<.18)tent(X,Z,b);else van(X,Z,b,true)
  }
 }
}
area('Pinar · ambientación')
function rama(x,y,z,u,v,w,r,c){
 const d=Math.hypot(u-x,w-z)
 obj('horquilla',(x+u)*.5,(y+v)*.5,(z+w)*.5,r,Math.hypot(d,v-y)+.054,r,c,atan(w-z,u-x),0,-atan(d,v-y))
}
function pine(x,z,s=1){
 const h=rr(7.4,11.8)*s,w=rr(6.6,10.6)*s,c=pick(bark),a=rr(0,pi*2),lean=rr(-.138,.138)
 // Mantener la visual documentada de la torre y los pasos del bloque de levante.
 if(forest.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.9*s))return
 if(x>567&&x<575&&z>315&&z<323){x-=4;z+=2.4}
 // Cada familia modifica perfil y arranque sin desplazar el pie de la ortofoto.
 const fam=Math.floor((.5+.49999*sin(x*8.179+3.238*z))*4)
 const abierta=fam===1, ancha=fam===0, fina=fam===3
 const H=h*(ancha?.948:fina?1.049:1),W=w*(ancha?1.084:fina?.769:1)
 const l=lean*(fam===2?1.65:fina?.62:1),Y=abierta?.405:fina?.64:.52
 pinos.push([x,z,a,H,W,s,l,c,fam])
 forest.push([+x.toFixed(1),+z.toFixed(1),+(w/2).toFixed(2)])
 altos.push(H*(fina?.72:.754))
 frame(x,z,a,()=>{
 const X=-l*H,tr=abierta?.546:.862
 obj('stem',X*tr*.5,H*tr*.5-.041,0,(ancha?.579:.508)*s,Math.hypot(X,H)*tr+.1,.51*s,c,0,0,Math.atan(l))
 const C=pick([['#42643b','#5b803e','#91a64c'],['#3c6446','#5b8141','#89a64e'],['#41633f','#538052','#87a64d'],['#356143','#537b48','#93a545'],['#476739','#60833b','#9ea94f']])
 const giro=rr(-.3,.3)
 if(!abierta)obj('leaf',X,H*.95,0,W*(ancha?.86:.723),H*(fina?.321:.209),W*.703,C[0],giro)
 for(let v of [-1,1]){
  const R=W*(abierta?.32:.242)*v,K=Y+.049*v,xe=X+R
  rama(X*K,H*K,0,xe,H*.94,0,s*(abierta?.389:.316),c)
  obj('leaf',xe,H*.938,0,W*.499,H*(ancha?.226:.294),W*.56,C[0],giro*2)
 }
 for(let j=0;j<5;j++){
  const b=j*2.3999,span=.311+.096*sin(j*77+a)
  const dx=abierta?Math.sign(cos(b))*.287:cos(b)*span
  obj('leaf',X+dx*W,H*(.968+.064*sin(j*31+a)),sin(b)*W*span,W*.482,H*(ancha?.163:.231),W*.479,C[j%3],b,.121*sin(b),.12*cos(b))
 }
 for(let i=0;i<3;i++){
  const b=2.094*i,k=abierta?Math.sign(cos(b))*.292:.244*cos(b)
  obj('leaf',X+W*k,H*1.025+rr(-.5,.5),W*.24*sin(b),W*(abierta?.453:.662),rr(.207,.328)*H*(ancha?.66:fina?1.14:.79),W*.594,C[i===2?2:1],b,0,rr(-.21,.21))
 }
 })
}
// En el vuelo las copas se intercalan con los porches junto a la piscina.
// Se deja libre el centro del camino de tierra y la entrada del seto.
const alcorques=[]
for(const b of alojamientos){
 if(b.fila==='piscina'&&b.x>316&&b.x<390){
  const [x,z]=puntoCasa(b,b.tipo==='campitel'?-4.08:-4.24,2.4+.314*sin(b.x))
  pine(x,z,.746+.06*sin(b.n))
  alcorques.push([x,z])
 }
}
for(const [x,z] of [[552.2,90.88],[554.16,101.26],[556.91,111.18],[543.56,370.1],[551.76,386.44],[571.91,396.7],[582.7,411.2],[558.43,401.97]]){
 pine(x,z,.77)
 alcorques.push([x,z])
}
for(const [x,z,s] of pinosPatio)pine(x,z,s)
seed=5357
for(let [x,z,s] of copas){if(x===141.5&&z===217.5)x=137.16;
 if(x===145.5&&z===192.5)x=148.67
 if(x===145.5&&z===199.5)x=148.54
 if(x===107.5&&z===186.5)x=102.41
 if(x===107.5&&z===180.5)x=103.39
 if(x===113.5&&z===182.5)x=117.63
 if(x===113.5&&z===189.5)x=119.82
 if(!clear(x,z,.85)||x>440&&x<480&&z>155&&z<195||x>511&&z<141&&x>521||x>343&&x<405&&z<140)continue
 // El pino despeja el nuevo locutorio sin cambiar la secuencia del resto del bosque.
 // El paso desde el locutorio termina en la explanada de Jonás.
 if(x===174.5&&z===179.5){pine(175.18,177.64,s);continue}
 pine(x,x===194.5&&z===172.5?168.727:z,s)
}
for(let z of [354,374,402,425])for(let x=310;x<=520;x+=10)if(clear(x,z,1.3))pine(x,z,.38)
for(let [x,z] of [[256.1,232],[249,235],[242.6,234.7],[241.4,230.3],[225,191],[246,236],[221,186],[236.7,231.7],[225,197]])if(clearMark(x,z))pine(x,z,.93)
for(let [x,z] of [[242,232],[231,234],[255.8,238.32],[259,251],[239,246],[252,235],[238.94,218],[241,213],[229,211],[228,205],[224.64,199.03],[226,222],[198,221],[212,221],[211,217]])pine(x,z,.99)
// Vano bajo los pinos del lavacoches. Mantener la semilla del resto del recinto.
const semillaLavado=seed
// Pino al borde de la cola de la pizzería. Dejar libre la calle tras recepción.
pine(264.77,224.51,.965)
for(const [x,z,s] of [[167.58,221.17,.94],[157.11,213.33,.91],[160.69,218.92,.99],[169.28,213.67,.88]])pine(x,z,s)
seed=semillaLavado
area('Brotes y hojarasca de N5')
orilla()
area('Setos y pasos de la bifurcación')
function shrub(x,z,h,s){
 if(s>1&&h>=1.05)follaje(x,z,h,s)
 const pulso=.891+.115*cos(x*8.15+z*2.99)
 h*=pulso
 obj('leaf',x,h*.519,z,s*.833,h*.801,s*.862,'#425f32')
 if(s>.94)for(let k of [-1,1])obj('horquilla',x+k*.105,h*.229,z,.091,h*.59,.096,'#765535',.29+sin(x),0,-k*.436)
 for(let i=0;i<5;i++){
 let ang=i*1.257+cos(x*54+z),size=s*(.47+.12*cos(3*i+x))
 obj('leaf',x+cos(ang)*s*.337,h*(.494+.178*sin(47*i+z)),z+sin(ang)*s*.337,size,h*.72,size,i%3===0?'#687c38':i%3===1?'#567739':'#4a652d',ang)
 }
}
function plants(x,z,u,v,h=1.41){
 barriers.push([x,z,u,v,h])
 let d=Math.hypot(u-x,v-z)
 for(let t=0;t<1;t+=.76/d)shrub(x+(u-x)*t,z+(v-z)*t,h+.14*sin(t*53+x),1.18)
}
plants(229.3,174,229.3,187);plants(243,178,243,187)
plants(172.9,417.3,175.6,417.3,1.61);plants(177,416.1,176.8,423.3,1.42);plants(168,416,168,424.9,1.49)
plants(218.5,370,229.1,369.3)
plants(231.5,399.8,235,400,1.03)
plants(137.05,299.73,127.6,300.6,.89);plants(147.3,299.1,154.6,298,1.02)
for(let [x,z] of [[244.3,238.7],[242.6,231.2],[238.5,235],[253.3,238.2],[246,236.3],[258,253.29],[258.8,250.4],[267.5,230.1],[269,231.2],[265,229],[247.2,238.1],[240,252.2],[257.9,259.42],[250.7,236.1]]){
 if(clearMark(x,z))for(let i=0;i<11;i++){let a=i*2.39;box(x+.19*cos(a),.28,z+.19*sin(a),.027,.61,.038,'#82784b',a,0,-.8)}
}
function clearMark(x,z){return !seg.some(([a,b,w])=>dist(x,z,a,b)<w+.3)}
area('Pinar · entorno de recepción')
for(let [x,z,s] of [[246.7,240,1.16],[243.7,237,.96],[251,234.7,1.21],[255.2,238.8,1],[259,240.2,1.02],[256.1,252.2,1.15],[262.8,250.7,.98],[240.2,247.6,1.12],[252.08,261,1.22],[241.21,259.09,1.22],[244,232,1.07],[247.8,229.55,1.29],[250.77,230,1.27],[254.19,232.02,1],[254.6,259.5,1.29],[246.1,235,1.22]])if(clearMark(x,z))pine(x,z,s)
area('Suelo de las parcelas · grava y accesos')
for(let {bounds:[x,z,X,Z],partial} of lots.filter(l=>!l.lev&&!l.cruce)){
 let c=['#c2af8d','#beaf8e','#b9ac8c','#bbb398','#c8bc9e'][(Math.round(x+z))%5]
 slab((x+X)/2,(z+Z)/2,X-x-.62,Z-z-.27,c,-.001)
 
}
area('Pinar · hojarasca y arbustos')
for(let [x,z,r] of forest){
 if(x<26||z<141||z>365||x>592||!clearMark(x,z))continue
 if(x>221&&x<279&&z>220&&z<279){
  for(let i=0;i<66;i++){
   let l=rr(.21,3.8),a=i*2.389
   obj('aciculas',x+cos(a)*l,-.022,z+sin(a)*l,rr(.066,.19),.16,.169,i%4?'#986632':'#cf9e5e',rr(0,6))
  }
 }else if(rand()<.081&&clear(x,z,1.25))shrub(x+.71,z-.42,rr(.52,1.58),rr(1.19,2.52))
}

area('Entorno')
for(let i=0;i<115;i++){
 let x=rr(610,694),z=rr(105,400);if(x>570+.158*z)pine(x,z,rr(.6,1.15))
}
for(let i=0;i<60;i++)pine(rr(-55,-5),rr(180,422),rr(.66,1.1))
for(let i=0;i<7;i++){
 let x=rr(85,593),z=rr(476,521);parasol(x,z,pick(['#e4794d','#4eb3bf',cream,'#dfad44']))
}
for(let x of [153,220,289,387,457,547]){
 slab(x,461,2.1,22,'#b09876',.023)
 for(let z=451,i=0;z<=471;z+=.78,i++){
  const w=2+.057*sin(i*8+x),nivel=.028+(x>=387?.032:0)*Math.min(1,Math.max(0,458.2-z))
  slab(x+.027*sin(i+x),z,w,.707+.027*cos(x*9+i),['#dabe92','#d1ad79','#e1c294','#e2c99e'][(i*3+x)%4],nivel,.013*sin(x+i*7))
  for(let lado of [-1,1])slab(x+lado*(w*.5-.091),z,.039,.037,'#887255',nivel+.003)
 }
}
area('Vóley de playa · posición orientativa')
for(let x of [395,411])post(x,477,0,2.64,.12,cream)
for(let i=0;i<8;i++)box(403,1.55+i*.134,477,16,.036,.03,chalk)
for(let i=0;i<80;i++)box(395+i*.2,2,477,.026,1.08,.04,chalk)
area('Luminarias y detalles')
for(let id of [0,1,24,27,38,19]){
 const p=roads[id].p
 for(let j=1;j<p.length;j++){
  const [x,z]=p[j-1],[u,v]=p[j];let a=atan(v-z,u-x)
  for(let i=12;i<Math.hypot(u-x,v-z);i+=27){
   let X=x+i*cos(a)-4.5*sin(a),Z=z+i*sin(a)+4.5*cos(a)
   if(clear(X,Z,.25)){post(X,Z,0,3.8,.096,iron);obj('leaf',X,3.96,Z,.49,.59,.49,cream)}
  }
 }
}

// El detalle menudo se genera tras el inventario para no alterar su secuencia aleatoria.
area('Jardines · ambiente')
function flower(x,z,sz,pink=false){
 let a=rr(-2,2)
 for(let i=0;i<7;i++){
  a+=2.4
  let r=rr(.1,.45)*sz
  obj('rock',x+cos(a)*r,r*.53,z+sin(a)*r,r*1.67,r*.77,r*.67,pick(['#598e47','#a3b947','#639944','#8ea636']),a,0,.57)
 }
 if(pink||rand()<.16)for(let j=0;j<4;j++){
  const u=x+rr(-.21,.21)*sz,v=rr(.29,.55)*sz,w=z+rr(-.21,.21)*sz,color=pick(pink?['#ff7359','#ffe0d0','#fa6162']:['#fff1c6','#ffe557'])
  if(pink||x>217&&x<276&&z>168&&z<264)adelfa(u,v,w,color,true)
  else obj('rock',u,v,w,.16*sz,.136*sz,.163*sz,color)
 }
}
function bushes(x,z,w,d,n,pink=false){
 for(let i=0;i<n;i++){
 let X=x+rr(-w,w),Z=z+rr(-d,d),h=rr(.38,1.28)
 obj('leaf',X,h*.43,Z,h*1.63,h*1.12,h*1.71,pick(['#406b35','#649538','#528740','#7ea543']),rr(0,5))
 flower(X+.58,Z-.48,h*1.17,pink)
 if(pink){
  follaje(X,Z,h,h*1.32)
  for(let j=0;j<4;j++)adelfa(X+rr(-.44,.44)*h,h*rr(.8,.96)+.089,Z+rr(-.34,.34)*h,pick(['#ff8172','#f25267','#f695a1']),h<.66)
 }
 }
}
for(let [x,z,r] of forest)if(z>135&&x<603&&r>2&&clearMark(x,z)&&rand()<.49)flower(x+.25,z-.22,rr(.4,1.3))
for(let [x,z,w,d,n] of [[251.88,242.12,.8,.39,7],[246,242,.5,.5,4],[242.3,231.7,1.4,.48,6],[228.3,190.6,.6,1.05,9],[249,196,3,.44,11],[258,196.62,4,.32,9],[224,185,3,1,7],[222,198,.65,2.2,9],[153.5,300,2,.77,11],[134,300,3,.62,14],[178,429,1.39,1.27,8],[287,389,.35,3.3,8],[231,392,.31,3,10],[305,402,1,1,5],[233,439,1,.4,4],[312,439,.7,.5,4],[191,154.6,1,.55,7],[184,154.4,1,.41,7]])bushes(x,z,w,d,n,true)
// Las macetas están ahora sobre las tarimas. Conservar la secuencia
// de color de los avances y de la vegetación del resto del recinto.
for(let i=0;i<102;i++)rand()
for(const q of equipo.caravanas){
 q.franja=pick(vanColors)
 q.nevera=rand()<.52
}
area('Flores silvestres')
for(let j=0;j<4300;j++){
 let x=rr(34,610),z=rr(141,447)
 if(!clear(x,z,.25))continue
 for(let k=-1;k<=1;k++){let a=rr(0,6);obj('rock',x+.27*k,.099,z+rr(-.24,.24),.135,rr(.13,.5),.09,pick(['#bec564','#a5ac47','#729747','#d5ca77']),a,0,k*.46)}
}
area('Jardines · pies de los bungalós')
{
 const respaldo=seed
 for(const [x,z] of alcorques){
  flower(x-.217,z+.18,.93)
  flower(x+.101,z+.417,.69)
 }
 for(const b of alojamientos){
  if(b.fila==='pistas')continue
  const side=b.fila==='pinar'?1:-1
  const [x,z]=puntoCasa(b,side*(b.ancho*.5+.26),b.hasta-.19)
  flower(x,z,1.05,b.n%3===0)
  if(b.tipo==='campitel'){
   const [u,v]=puntoCasa(b,1.949,b.hasta+.51)
   for(let j=-1;j<=1;j++)shrub(u+j*b.c*.68,v+j*b.s*.68,.66+.05*j,.88)
   flower(u-.38,v+.25,1.23,b.n%2===1)
  }
  if(b.tipo==='finlandes'){
   const [u,v]=puntoCasa(b,-side*3.415,b.hasta-.357)
   for(const t of [-1,0,1])flower(u-b.s*t*.26,v+b.c*t*.26,t===0?1.38:.79,b.n%4===2)
  }
 }
 seed=respaldo
}
area('Corteza y copas')
for(let [x,z,a,h,w,s,l,c,fam] of pinos)if(s>.47&&x>12&&x<625)frame(x,z,a,()=>{
 const X=-l*h
 for(let j=0;j<6;j++){
  const b=2.4*j+a,k=rr(.52,.75),r=w*rr(.112,.211)*2
  const signo=Math.sign(cos(b)),f=fam===1?.32*w*signo:r*cos(b)
  const ux=X+f,uz=sin(b)*r,uy=h*rr(.869,1.047)
  const K=fam===1?k*.666:k
  rama(X*K,h*K,0,ux,uy,uz,s*.229,c)
  obj('leaf',ux,uy,uz,w*rr(.313,.504),h*rr(.166,.241),w*rr(.31,.52),pick(['#3f6639','#5a8140','#55793c','#375d43','#5d8247']),b,0,rr(-.21,.21))
 }
})
area('Raíces y piñas')
for(let [x,z,a,h,w,s,l,c] of pinos)if(s>.49&&x>10&&x<624)frame(x,z,a,()=>{
 let X=-l*h
 for(let i=0;i<5;i++){
 let b=i*1.256+rr(-.42,.42),r=rr(.27,.53)*s
 obj('raiz',0,0,0,r*2.29,s,s,c,b)
 }
 for(let i=0;i<4;i++){
 let y=h*rr(.22,.62),b=rr(0,6.28),k=y/h
 obj('stem',X*k+.254*cos(b)*s,y,.254*sin(b)*s,.132*s,.363*s,.153*s,c,b,0,rr(-1.25,-.65))
 }
 if(x>65&&z>149&&z<362)for(let i=0;i<3;i++){
 let b=rr(0,6.29),r=rr(.4,2.1)
 obj('rock',r*cos(b),.042,r*sin(b),.085,.102,.164,pick(['#7a502e','#674832','#946236']),b,.31)
 }
})
area('Lindes y entradas')
function agave(x,z,s){
 for(let j=0;j<15;j++){
 let a=j*2.39+x+z,b=.197+(j%8)*.149+.148*sin(x*3.1+z*7.12+j)
 const escala=s*(.875+.14*sin(x+z*j))
 if(j===0&&s>.74)for(let k=0;k<5;k++)obj('penca0',x+.37*s*cos(a),.031,z+.37*s*sin(a),s*.32,s*.34,s*.4,'#98b35e',k*2.4,0,-.291-k*.152)
 obj(j%4?'penca0':'penca1',x,.031,z,escala,escala,escala,pick(['#75a385','#4f8573','#457967','#99ac78','#bac58b']),a,0,-b)
 }
}
for(let [x,z,X,Z,partial] of franjas){
 let d=Math.hypot(X-x,Z-z),a=atan(Z-z,X-x)
 let ht=partial?.77:1.215
 for(let i=.28;i<d-.25;i+=.972){
 let u=x+i*cos(a),v=z+i*sin(a),h=ht*rr(.76,1.13)
 const hueco=sin(u*6.28+v*1.2)>.72
 if(hueco)obj('horquilla',u,.26*h,v,.097,h*.61,.099,'#78553a',a,0,.31)
 obj('leaf',u,.55*h,v,hueco?1.13:1.55,h*(hueco?.77:1.04),.893,pick(['#53763b','#5b8736','#779248','#678345']),a)
 for(let j of [-1,1])obj('rock',u-.3*j*sin(a),h*rr(.392,.717),v+.3*j*cos(a),1.113,h*(hueco?.57:.795),.58,pick(['#587439','#779b48','#829743']),a,0,rr(-.25,.25))
 }
 if(rand()<.21)agave(x,z,rr(.56,1.37))
}
for(let {bounds:[x,z,X,Z],side} of lots.filter(l=>!l.lev&&!l.cruce)){
 let k=side==='S'?Z:z,lat='EW'.includes(side),xx=lat?(side==='E'?X:x):x+.62,zz=lat?z+.62:k
 if(rand()<.55){post(xx,zz,.01,.58,.135,'#717a59');box(xx,.66,zz,.29,.26,.25,'#ede3b9')}
 if(rand()<.27){
 let f=lat?xx+(side==='E'?-1:1):X-.81,t=lat?Z-.81:k+(side==='S'?-1:1)
 if(!clear(f,t,.22))continue
 post(f,t,.02,3.8,.22,'#815b40')
 for(let j=0;j<6;j++){let a=j*2.39;obj('leaf',f+cos(a)*1.01,3.51+sin(a*5)*.51,t+sin(a)*1.1,2.66,2.73,2.74,pick(['#799743','#96ac4c','#507a46','#568340']),a)}
 }
}
for(let [x,z] of [[169,418],[174,416],[156,301],[156,298],[137,302],[134,283],[134,298],[121,295],[93,269],[344,405],[357,405],[505,400],[514,401],[540,218],[567,250],[266,249],[260,258],[242,257],[254.2,242],[258,240],[187,224],[217,222]])for(let q=0;q<3;q++)agave(x+rr(-.61,.61),z+rr(-.55,.55),rr(.64,1.58))
// Avances textiles, mesas, sujeciones y las separaciones ligeras de las calles bajo pinos.
area('Avances y cañizos')
for(const q of equipo.caravanas){
 const {x,z,a}=q
 q.side=pick([-1,1]);q.color=pick(['#e4d7b4','#72877d','#90a1a1','#397a7a','#516867'])
 q.cerrado=rand()<.67
 if(rand()<.63)q.termo=pick(vanColors)
 frame(x,z,a,()=>{
 if(x>124&&x<526&&z<361&&rand()<.72){
 for(let i of [-1,1])post(i*2.89,-3.01,.01,1.13,.098,wood)
 for(let i=0;i<26;i++)box(i*.22-2.79,.49,-3.02,.191,rr(.89,1.09),.082,pick(['#b88c57','#c99f67','#a67b46','#ab874f']))
 }
 })
}
function solid(x,y,z,w,h,d,c,a=0){
 box(x,y,z,w,h,d,c,a)
 const p=pos.set(x,y,z).applyMatrix4(root)
 detailedWalls.push([p.x,p.z,w,d,a+atan(root.elements[2],root.elements[0]),y+h/2])
}
function lightDome(x,z,height,low=2.26){
 post(x,z,low,height-low,.022,iron);obj('cap',x,low,z,.866,.361,.866,'#ffffe9')
 obj('leaf',x,low-.126,z,.309,.245,.31,'#fff6b8')
}
function diner(x,z,a){
 frame(x,z,a,()=>{
 solid(0,.927,0,1.63,.092,1.14,chalk)
 const estado=(Math.round(Math.abs(x)*2)+Math.round(z*1.6)+126)%3
 for(let k of [-1,1]){
   box(.823*k,.745,0,.052,.016,1.161,'#d7c4a0')
   for(let u of [-1,1]){
    for(let n=0;n<3;n++)box(k*(.808-.029*n),.82,.572*u,.048,.253-.042*n,.049,n%2?'#e1d7bc':cream,.47*k*u,.12*u,.102*k)
    box(.808*k,.788,u*.563,.061,.161,.064,cream,0,-.32*u,.26*k)
   }
 }
 for(let s of [-1,1]){
 box(.82*s,.832,0,.063,.17,1.152,cream)
 box(0,.832,s*.578,1.61,.176,.049,cream)
 for(let j of [-1,1]){
 let X=j*.42
 box(.744*s,.5,.456*j,.08,.92,.08,wood)
 const dz=j===-1&&s===1?.097*estado:0
 box(X,.519,(.843+dz)*s,.488,.083,.46,'#b58661')
 box(X,.722,(1.07+dz)*s,.48,.56,.05,wood)
 for(let k of [-1,1])box(X+.19*k,.296,(.854+dz)*s,.072,.46,.39,'#5b3324')
 if(estado===2||estado===1&&s*j===-1)continue
 if(estado===0){
   disc(X,.355*s,.236,'#e4a344',1.004)
   for(let k=0;k<4;k++)obj('leaf',X+.073*sin(k*1.9),1.021,s*.355+.081*cos(k*1.9),.064,.043,.059,k%2?'#a44128':'#739149')
   box(X-.217,.986,.33*s,.126,.019,.217,'#85bdaf',.095*s)
 }
 disc(X,.355*s,.371,light,.981);disc(X,.355*s,.325,'#fffdf3',.991)
 box(X+.229,.35*s*0+1,.336*s,.032,.017,.24,'#aeafb0')
 obj('round',X+.06,1.079,.106*s,.099,.156,.098,'#b8d7ce')
 }
 }
 if(estado===1){
 disc(.261,.033,.309,cream,1.046);disc(.267,.032,.31,light,1.071)
 box(-.413,1.004,.37,.277,.057,.168,'#5e998e',.23)
 }
 if(estado!==1)post(0,0,.971,.26,.108,'#59865b');if(estado!==1)obj('leaf',0,1.27,0,.24,.21,.23,'#f0865f')
 })
}
function stool(x,z,y=.802,ang=0){
 frame(x,z,ang,()=>{
   for(let j of [-1,1])box(0,y+.0351,j*.077,.392,.002,.006,'#633921')
   obj('round',0,y-.044,0,.395,.034,.395,'#452e25')
   obj('round',0,.388,.166,.026,.29,.026,'#bbc7be',0,0,pi/2)
 })
 obj('round',x,y,z,.437,.071,.437,'#7f482d')
 post(x,z,.13,y-.13,.083,iron);obj('round',x,.138,z,.41,.068,.41,iron)
 obj('round',x,.383,z,.35,.025,.35,iron)
}
area('El comedor y el autoservicio')
frame(269,388.4,-.04,()=>{
 slab(-3.54,0,18.95,12,'#b07952',.126)
 box(-3.54,4.145,0,19.01,.21,12.35,'#c37452')
 box(-3.54,3.972,0,19.06,.16,12.56,cream)
 for(let j=-13;j<=5;j+=2)box(j,3.827,0,.16,.239,12.42,cream)
 for(let j=0;j<=9;j++)box(-12.97+j*2,.128,0,.018,.006,11.8,'#926144')
 solid(-12.91,2,0,.16,4,12,light);solid(-3.54,2,-5.92,18.95,4,.17,'#e1ae68')
 solid(5.858,2,0,.16,4,11.91,cream)
 for(let v of [-1,1]){
 const w=v>0?4.186:11.31,u=v*(1.59+w/2)
 solid(u,.4,5.93,w,.61,.151,cream)
 for(let i=0;i<=(v>0?2:5);i++)solid(v*(1.68+(v>0?2.048:2.25)*i),1.98,5.93,.155,3.87,.188,cream)
 box(u,2.77,5.93,w,.116,.186,cream)
 solid(v*1.72,1.52,6.7,.079,2.77,1.67,'#b3d4c8')
 for(let z of [5.93,7.53])box(v*1.72,1.51,z,.142,2.83,.083,chalk)
 box(v*1.72,2.85,6.73,.14,.12,1.63,chalk)
 }
 for(let x of [-11.2,-7.76,-4.32,2.99]){
 for(let z of [-2.4,1.16,4.21])diner(x,z,0)
 lightDome(x,1.16,3.93);lightDome(x,-2.4,3.93)
 }
 for(let x of [-12.66,0,5.66])post(x,8.48,.13,3.29,.125,cream)
 for(let x=-13;x<6;x+=.5)box(x+.25,3.66,7.52,.514,.074,3.39,x%1?'#499695':cream,0,.108)
 obj('round',2.24,1.26,6.2,.247,.75,.247,red);post(2.24,6.2,1.62,.12,.128,coal)
})
// Conservar la secuencia del paisaje que venía después de los dos muebles.
for(let i=0;i<344;i++)rand()
area('Bar de levante · terraza y barra')
frame(578,330,-.08,()=>{
 slab(0,.82,18.64,12.1,'#da9d74',.093)
 box(0,3.62,0,18.44,.237,10.58,cream)
 for(let i=0;i<36;i++)box(i*.51-8.98,3.395,0,.49,.102,10.37,i%2?'#875337':'#925e39')
 solid(-8.88,1.69,-.61,.26,3.38,8.85,'#dcb85e');solid(0,1.68,-4.93,18,3.39,.16,'#f4cd76')
 solid(8.82,1.69,-.42,.26,3.38,8.89,'#dfba65')
 for(let x of [-8.85,-5.74,-2.74,2.74,5.74,8.85])post(x,4.97,.073,3.47,.174,cream)
 solid(2.16,.65,-1.85,10.62,1.132,1.01,'#2c8268')
 for(let i=0;i<8;i++)box(2.16,.14+i*.139,-1.321,10.6,.02,.039,'#255d50')
 box(2.16,1.26,-1.85,10.95,.15,1.19,'#cfbda5')
 obj('round',2.16,1.313,-1.249,.055,10.93,.055,'#e2cbaa',0,0,pi/2)
 for(let j=0;j<14;j++){
  const x=1.5+j*.33
  post(x,-4.337,1.895,.276,.119,['#456f52','#b45e32','#287672'][j%3])
  post(x,-4.337,2.17,.102,.056,'#335544');disc(x,-4.337,.121,cream,2.053)
 }
 for(let x of [-1.6,3.3,4.6]){
  post(x,-1.92,1.335,.372,.099,'#d3d5ca')
  box(x,1.679,-1.776,.073,.076,.336,'#e7e2c6')
  post(x,-1.628,1.594,.122,.057,iron)
  post(x,-1.767,1.696,.15,.043,iron);obj('ball',x,1.84,-1.767,.087,.11,.087,'#295347')
  for(let j of [-1,1]){post(x+.14*j,-1.699,1.341,.152,.108,'#91b9b8');disc(x+.14*j,-1.699,.116,cream,1.496)}
 }
 for(let i=0;i<9;i++){
 let x=-2.56+i*1.16;stool(x+(i===5?.134:0),-.78+(i===2?.18:i===7?.13:0),.802,i===1?.59:i===5?-.44:0);box(x,1.73,-4.77,1.12,2.67,.24,'#8e4c2b')
 for(let j of [-1,1])post(x+j*.15,-4.48,1.88,.41,.145,j===1?'#548963':'#a95b25')
 }
 box(2.09,1.85,-4.48,10.68,.09,.588,wood)
 for(let x of [-7,-4.89]){solid(x,1.28,-4.78,1.13,2.49,.228,wood);for(let n=0;n<18;n++)box(x,n*.113+.25,-4.62,.971,.063,.087,'#573633')}
 for(let x of [-7.36,-4.21,.07,3.46,6.87]){
 lightDome(x,1.46,3.46,2.64)
 frame(x,2.74,0,()=>{solid(0,.87,0,1.57,.087,1.11,'#edd5ab');post(0,0,.08,.79,.116,iron);for(let k of [-1,1]){stool(k*.84,0,.57);stool(0,k*.755,.57)}})
 }
 for(let i=0;i<13;i++)box(-8.87,.29+.237*i,-.37,.276,.022,8.61,'#f1d29e')
})
sign(579,335.412,3.28,3.57,.6,'BAR',-.08,'#275e51')
slab(575.1,324.15,11.41,1.43,'#c77d62',.062,-.106)
for(let i=0;i<12;i++){
 let x=565.5+sin(i*2.39)*2.37,z=328+cos(i*2.39)*3.24
 obj('leaf',x,.59,z,1.56,1.17,1.29,'#548044')
}
recycle(566.74,335.17,'#358257',true)
for(let i=0;i<8;i++)slab(570.44+i*1.97,337.39,.019,3.78,'#b47a52',.092)
import {enriquecer} from './detalles.js'
enriquecer(api)
plantarCruce({...api,barriers,geo})
acamparCruce({vans,tents,equipo})
// El utilitario de la foto 70 y el monovolumen de la 152. La posición del
// segundo se interpreta junto al edificio de la celosía.
registrarCoche(cars,157.15,216.14,2.971,'#be3e31',false,0)
cars.at(-1).base=.038
registrarCoche(cars,107.586,190.621,-.109,'#c7cecb',false,4)
cars.at(-1).base=-.023
// Variación de jardinería de verano. Las flores nacen sobre dos setos
// existentes, dentro de su huella y con los huecos originales libres.
area('Flores silvestres del cruce')
for(let [x,z,h,tono] of [[241.87,263.46,1.642,'#ed7971'],[242.21,264.15,1.661,'#ffb8ad'],[243.27,271.39,1.651,'#f5a298'],[251.74,273.62,1.54,'#fff8cd'],[251.99,274.41,1.59,'#fffadd']]){
 for(let i=0;i<7;i++){
  const t=i*2.4+x
  adelfa(x+.159*cos(t),h+.079*sin(t*4.5),z+.235*sin(t),tono,i%3!==0)
 }
}
