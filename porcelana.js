import * as T from 'three'
import {forrar,geometria,unir,poner,torno,tubo,cajon,superelipse} from './formas.js'
const {sin,cos,PI,hypot,min,max,abs,pow,atan2}=Math,tau=2*PI
const paso=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}

// La loza de los aseos. El lavabo sale de las fotos 76 y 77 y la pila corrida de
// la 77 y la 72, contando azulejos de diez por veinte. Los urinarios son los de
// la 75 y la 173. Todo está a la escala del camping, un poco menor que la real
// para que Anahí llegue. El cero es la cara del azulejo y +z mira al que entra.
export const lavabo={ancho:.637,fondo:.426,borde:.803,centro:.252,a:.257,b:.146,desague:.672,
 // Dónde sale el agua y dónde se agarra el mando del agua fría.
 boca:{y:.8795,z:.181},mando:{x:.046,y:.886,z:.070},jabon:{x:.4145,y:.772,z:.054}}
export const pila={ancho:.92,x:-.205,borde:.775,centro:.258,a:.205,b:.160,desague:.604,
 boca:{y:.978,z:.156},mando:{x:0,y:1.052,z:.140},jabon:{x:.205,y:.772,z:.262}}

// Contorno del lavabo visto desde arriba. Recto contra la pared, dos hombros
// apenas marcados y el frente en arco. Media silueta; la otra se refleja.
const media=[[0,.002],[.17,.002],[.276,.002],[.296,.008],[.302,.028],[.303,.090],[.307,.140],[.3135,.178],[.3185,.206],[.316,.234],[.301,.270],[.256,.332],[.168,.393],[.078,.4208],[0,.426]]
const eje=.226
function contorno(){
 const v=media.map(([x,z])=>new T.Vector3(x,0,z)),todo=[...v,...v.slice(1,-1).reverse().map(q=>new T.Vector3(-q.x,0,q.z))]
 const c=new T.CatmullRomCurve3(todo,true,'centripetal'),n=todo.length
 return Array.from({length:n*2},(_,j)=>{const q=c.getPoint(j/(n*2));return [q.x,q.z]})
}
const silueta=contorno(),angulos=silueta.map(([x,z])=>atan2(z-eje,x))
// Perfil del seno: radio relativo y altura. Lo comparten la loza y el agua.
const seno=[[1.03,.8010],[1,.797],[.965,.783],[.90,.757],[.78,.724],[.60,.698],[.38,.684],[.18,.6765],[.09,.6735]]
const interp=(tabla,r)=>{
 if(r>=tabla[0][0])return tabla[0][1]
 for(let i=1;i<tabla.length;i++)if(r>=tabla[i][0]){const [a,x]=tabla[i-1],[b,y]=tabla[i];return y+(x-y)*(r-b)/(a-b)}
 return tabla.at(-1)[1]
}
// Altura del fondo en un punto y radio relativo: 0 en el desagüe, 1 en el borde.
export function fondoLavabo(x,z){const r=hypot(x/lavabo.a,(z-lavabo.centro)/lavabo.b);return [r>1.03?null:interp(seno,r),r]}
const cuba=[[1.02,.775],[1,.772],[.985,.761],[.955,.700],[.93,.650],[.90,.627],[.82,.615],[.50,.609],[.12,.604]]
const EXP=5
export function fondoPila(x,z){const r=pow(pow(abs(x-pila.x)/pila.a,EXP)+pow(abs(z-pila.centro)/pila.b,EXP),1/EXP);return [r>1.02?null:interp(cuba,r),r]}

function lavaboLoza(){
 const filas=[],luz=[]
 // Mezcla del contorno con una elipse, ambos medidos desde su propio centro.
 const anillo=(y,l,{k=1,zc=eje,a,b,m=0,p=2.2}={})=>{
  filas.push(angulos.map((g,j)=>{
   const [x,z]=silueta[j],[ex,ez]=a?superelipse(a,b,p,g):[0,0]
   const X=(x*k)*(1-m)+ex*m,Z=(eje+(z-eje)*k)*(1-m)+(zc+ez)*m
   return [X,y+(y>.79&&m<.9?.012*(1-paso(.055,.135,Z)):0),Z]
  }));luz.push(l)
 }
 anillo(.596,.50,{a:.031,b:.031,m:1,zc:.252})
 anillo(.615,.55,{a:.036,b:.035,m:1,zc:.252})
 anillo(.627,.60,{a:.112,b:.078,m:1,zc:.248})
 anillo(.657,.66,{a:.196,b:.126,m:1,zc:.242})
 anillo(.702,.74,{a:.254,b:.162,m:1,zc:.232})
 anillo(.735,.72,{a:.280,b:.180,m:.7,k:.94,zc:.228})
 anillo(.7385,.74,{k:.955});anillo(.7395,.84,{k:.985});anillo(.746,.93,{k:.998})
 anillo(.790,1);anillo(.7985,1.02,{k:.996});anillo(.8030,1.03,{k:.982})
 anillo(.8032,1.02,{a:lavabo.a*1.09,b:lavabo.b*1.11,m:.62,zc:lavabo.centro})
 for(const [r,y] of seno)anillo(y,r>.99?1:.84+.13*r,{a:lavabo.a*r,b:lavabo.b*r,m:1,zc:lavabo.centro,p:2+.2*r})
 return forrar(filas,luz)
}
// Rebosadero: la rendija oscura bajo el grifo. Sigue la caída de la loza.
const rendija=()=>{const z=lavabo.centro-lavabo.b*.955;return [cajon(.040,.0095,.006,.0028),poner(0,.780,z,-.42)]}

// Una placa de pila: seno a la izquierda y escurridor de costillas a la derecha
// que vierte en él. Entre placa y placa queda una junta.
function pilaLoza(){
 const N=44,Y=pila.borde,M=pila.ancho/2,ang=Array.from({length:N},(_,i)=>i/N*tau)
 const zc=pila.centro,b0=.149,x1=.418,xl=-.026
 const xj=pila.x+pila.a*1.02*pow(1-pow(b0/(pila.b*1.02),EXP),1/EXP)
 const vuelta=(a,b,y,z=zc,x0=pila.x,p=EXP)=>ang.map(g=>{const [x,q]=superelipse(a,b,p,g);return [x0+x,typeof y==='function'?y(x0+x,q):y,z+q]})
 const abierto=(x,q)=>x>xj-.004&&abs(q)<b0+.002
 // Encimera plana con un único hueco: el seno más el escurridor.
 const borde=vuelta(pila.a*1.02,pila.b*1.02,Y).filter(([x,,z])=>!abierto(x,z-zc)).map(([x,,z])=>[x,z])
 const corte=borde.findIndex(([x,z],i)=>{const [u,v]=borde[(i+1)%borde.length];return hypot(u-x,v-z)>.09})
 const orden=[...borde.slice(corte+1),...borde.slice(0,corte+1)]
 const s=orden.at(-1)[1]>zc?1:-1,r=.012
 for(const [x,z] of [[xj,s*b0],[x1-r,s*b0],[x1-r*.3,s*(b0-r*.3)],[x1,s*(b0-r)],[x1,-s*(b0-r)],[x1-r*.3,-s*(b0-r*.3)],[x1-r,-s*b0],[xj,-s*b0]])orden.push([x,zc+z])
 const f=new T.Shape([[-M,0],[M,0],[M,.462],[-M,.462]].map(q=>new T.Vector2(...q)));f.holes.push(new T.Path(orden.map(q=>new T.Vector2(...q))))
 const cara=new T.ShapeGeometry(f);cara.deleteAttribute('uv');cara.deleteAttribute('normal')
 {const q=cara.attributes.position;for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i),Y,q.getY(i));const ix=[...cara.index.array];for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];cara.setIndex(ix)}
 // Por la derecha la pared del seno arranca debajo del labio del escurridor.
 const hoyo=forrar(cuba.map(([k,y],i)=>vuelta(pila.a*k,pila.b*k,i<4?(x,q)=>abierto(x,q)?min(y,Y-.030-.004*i):y:y)),cuba.map(([k])=>.80+.2*pow(max(0,min(1,k)),3)))
 // Costillas paralelas a la pared, con caída hacia el seno.
 const cx=[xl-.001,xl-.0045,xl-.002,xl+.006,xl+.030,.18,x1-.028,x1-.004,x1],nz=14*4,pp=[],ll=[],ix=[]
 for(let i=-1;i<=nz+1;i++){
  const fuera=i<0||i>nz,v=max(0,min(1,i/nz)),z=zc-b0+.003+(2*b0-.006)*v+(i<0?-.003:i>nz?.003:0)
  cx.forEach((x,k)=>{
   const cae=.009+.013*(x1-x)/(x1-xl),onda=(k>3&&k<8?1:0)*(.5-.5*cos(i/4*tau))*.0052
   let y=Y-cae-onda
   if(k===0)y=Y-.036;if(k===1)y=Y-.029;if(k===2)y=Y-.0245
   if(k===8||fuera&&x>xj)y=Y
   pp.push(x,y,z);ll.push(k===0?.6:k===1?.8:fuera||k===8?1:1.0-(onda?.13:0))
   if(i>=0&&k){const n=cx.length,a=i*n+k-1;ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}
  })
 }
 // Faldón: un perfil corrido a todo lo ancho, con la junta marcada a los lados.
 const perfil=[[.462,Y],[.4695,Y-.0025],[.4735,Y-.0095],[.4735,Y-.052],[.470,Y-.059],[.444,Y-.061],[.444,Y-.030]]
 const faldon=forrar(perfil.map(([z,y])=>[[-M+.0015,y,z],[M-.0015,y,z]]),[1,1.02,1,.95,.8,.6,.45],{abierto:true})
 const junta=unir([cajon(.011,.0065,.462,.002,1),poner(M,Y,.233)])
 const arriba=unir(cara,hoyo,geometria(pp,ix,ll),faldon,junta)
 // Por debajo la loza va sin esmaltar: la cuba, la caja del desagüe y su arco.
 const cuerpo=forrar([[.985,.715],[1.09,.715],[1.075,.668],[1.045,.607],[.97,.584],[.6,.578],[.1,.577]].map(([k,y])=>vuelta(pila.a*k,pila.b*k,y)).map(a=>a.slice().reverse()),[.45,.52,.78,.80,.66,.55,.52])
 const caja=forrar([[.96,.700],[1,.660],[.98,.588],[.86,.565],[.1,.563]].map(([k,y])=>vuelta(.088*k,.094*k,y,.262,.058,4)).map(a=>a.slice().reverse()),[.45,.68,.68,.55,.5])
 return {arriba,debajo:unir(cuerpo,caja)}
}
// Taza con el cuello del tubo de bajada, asiento y tapa levantada. La cisterna va
// arriba, en la pared, y se tira de la cadena.
// El hueco de la taza a cada altura: medio ancho, medio fondo y centro. Lo usan
// el agua quieta, el remolino y la cortina que baja del borde.
export const huecoTaza=[[.380,.128,.172,.370],[.320,.112,.150,.362],[.250,.082,.108,.345],[.215,.060,.072,.330],[.205,.020,.024,.325]]
export function hueco(y,v=[0,0,0]){
 const q=huecoTaza;let i=1;while(i<q.length-1&&y<q[i][0])i++
 const [Y,...A]=q[i-1],[W,...B]=q[i],k=max(0,min(1,(Y-y)/(Y-W)));for(let j=0;j<3;j++)v[j]=A[j]+(B[j]-A[j])*k
 return v
}
function inodoroLoza(){
 const N=32,anillo=(a,b,y,zc,p=2.15,cola=0)=>Array.from({length:N},(_,j)=>{const g=j/N*tau,[x,z]=superelipse(a,b,p,g);return [x*(1-cola*max(0,z)/b),y,zc+z]})
 const taza=forrar([
  anillo(.108,.150,0,.300),anillo(.110,.152,.018,.300),anillo(.098,.132,.05,.296),anillo(.092,.122,.14,.290),
  anillo(.112,.150,.23,.310),anillo(.156,.203,.32,.345),anillo(.176,.232,.372,.362,2.15,.05),anillo(.180,.236,.386,.362,2.15,.05),anillo(.174,.229,.394,.362,2.15,.05),
  anillo(.138,.186,.394,.370),anillo(.128,.172,.380,.370),anillo(.112,.150,.32,.362),anillo(.082,.108,.25,.345),anillo(.060,.072,.215,.330),anillo(.020,.024,.205,.325)
 ],[.62,.7,.78,.82,.86,.92,.98,1,1.02,1,.9,.80,.7,.6,.5])
 const asiento=forrar([anillo(.183,.238,.398,.362),anillo(.187,.242,.406,.362),anillo(.180,.234,.417,.362),anillo(.146,.194,.419,.370),anillo(.128,.176,.411,.372),anillo(.126,.174,.400,.372)],[.7,.95,1.03,1.03,.95,.75])
 const tapa=unir([forrar([anillo(.01,.01,-.008,0),anillo(.178,.206,-.008,0),anillo(.183,.211,0,0),anillo(.176,.204,.008,0),anillo(.01,.01,.010,0)],[.8,.85,.95,1,1]),poner(0,.640,.196,-PI/2+.11)])
 const cuello=unir([cajon(.150,.105,.110,.022,2),poner(0,.338,.150),.86],[torno([[.041,0],[.044,.006],[.044,.030],[.036,.036],[.030,.037]],20),poner(0,.342,.098,-PI/2),.96])
 return {taza:unir(taza,cuello),asiento:unir(asiento,tapa)}
}
// Escudo de loza con el marco inclinado hacia delante y el hueco en forma de huevo.
function urinarioLoza(){
 const N=32,g=Array.from({length:N},(_,j)=>j/N*tau)
 const escudo=(k,z,sube=0)=>g.map(a=>{
  const s=sin(a),ancho=s>0?1:1-.33*pow(-s,2),[x,y]=superelipse(.165*k,s>0?.205*k:.258*k,s>0?4.2:2.7,a)
  return [x*ancho,.735+y+sube,z-(y/.24)*.034*(z>.05?1:0)]
 })
 const huevo=(k,z,b=0)=>g.map(a=>{const [x,y]=superelipse(.108*k,.172*k,2.1,a);return [x*(1-.16*y/.172),.728+y+b,z-(y/.24)*.034]})
 return forrar([escudo(.80,.002),escudo(.98,.05),escudo(1.02,.17),escudo(1.0,.232),escudo(.985,.243),escudo(.95,.246),huevo(1.10,.246),huevo(1.03,.241),huevo(.98,.21),huevo(.90,.15),huevo(.72,.09,-.01),huevo(.42,.062,-.03),huevo(.08,.055,-.06)].map(a=>a.slice().reverse()),
  [.6,.74,.9,.98,1.02,1.03,1.02,.96,.86,.78,.7,.62,.5])
}
export function loza(){
 return {
  lavabo:lavaboLoza(),rendija:unir(rendija()),pila:pilaLoza(),inodoro:inodoroLoza(),urinario:urinarioLoza(),
  cisterna:unir([cajon(.36,.205,.150,.022,2),poner(0,0,.078)],[cajon(.376,.030,.164,.012,1),poner(0,.112,.080),1.02]),
  // La bola blanca que hay junto a cada lavabo: jabonera de pared. El globo cuelga
  // de una horquilla y se vuelca hacia delante para que suelte el jabón.
  globo:unir(torno([[0,-.0405],[.012,-.0385],[.0245,-.032],[.034,-.021],[.0395,-.006],[.0395,.007],[.034,.0215],[.0245,.032],[.0150,.0375]],20)),
  boquilla:unir(torno([[.0165,.0345],[.0170,.0400],[.0150,.0425],[.0085,.0440],[.0062,.0500],[.0058,.0560],[.0030,.0566],[0,.0560]],16)),
  horquilla:unir([torno([[.0235,0],[.0232,.0035],[.0150,.0060],[.0090,.0075],[.0085,.0120],[0,.0125]],18),poner(0,0,0,PI/2)],
   ...[-1,1].map(s=>tubo([[0,-.001,.010],[s*.026,-.001,.0115],[s*.0425,-.0005,.024],[s*.0430,0,.054]],[.0042,.0040,.0036,.0034],{tramos:12,lados:8})),
   ...[-1,1].map(s=>[torno([[0,-.0035],[.0062,-.0030],[.0066,.0025],[.0045,.0045],[0,.0048]],10),poner(s*.0425,0,.054,0,0,-s*PI/2)])),
  balda:perfilBalda()
 }
}
// Repisa de loza con el labio levantado, de un metro de largo.
function perfilBalda(){
 const p=[[.0,-.030],[.006,-.030],[.112,-.024],[.121,-.022],[.1265,-.016],[.1265,.002],[.122,.006],[.1165,.004],[.113,-.004],[.0,-.006]]
 const l=[.55,.62,.70,.82,.96,1.02,1.03,1,.9,.93]
 return forrar(p.map(([z,y])=>[[-.5,y,z],[.5,y,z]]),l,{abierto:true})
}
