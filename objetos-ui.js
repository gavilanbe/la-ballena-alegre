// Miniaturas de los bolsillos, en relieve. Solo se carga en el taller de horneado.
import * as T from 'three'
import {crearPersonaje} from './personaje.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const lienzo=document.createElement('canvas'),motor=new T.WebGLRenderer({canvas:lienzo,alpha:true,antialias:true,preserveDrawingBuffer:true})
const escena=new T.Scene(),luz=new T.DirectionalLight(0xffefd7,2.1),borde=new T.DirectionalLight(0xfff9df,3.8)
luz.position.set(-5,8,7);borde.position.set(1,5,-4)
escena.add(luz,borde,new T.HemisphereLight(0xfff9fa,0xffdbcd,1.76))
const tinta=0x143348,oro=0xffb52a,crema=0xffefc6,rojo=0xf34229,verde=0x079386,menta=0x43e1bf,mar=0x2483db,lila=0x9357cd,rosa=0xff5170,cuero=0x983722,sol=0xffcf3c,blanco=0xfffdfa
const {PI,sin,cos}=Math
let grupo
function pieza(color,g,x,y,z,rz=0){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.48}))
 m.position.set(x,y,z);m.rotation.z=rz;grupo.add(m);return m
}
const caja=(c,x,y,z,a,b,h,r=.05,g=0)=>pieza(c,new RoundedBoxGeometry(a,b,h,4,r),x,y,z,g)
const bola=(c,x,y,z,a,b=a,h=a,g=0)=>{
 const o=pieza(c,new T.SphereGeometry(1,40,28),x,y,z,g);o.scale.set(a,b,h);return o
}
const disco=(c,x,y,z,r,h=.08)=>{const a=pieza(c,new T.CylinderGeometry(r,r,h,56),x,y,z);a.rotation.x=PI/2;return a}
const aro=(c,x,y,z,r,d)=>pieza(c,new T.TorusGeometry(r,d,14,56),x,y,z)
function forma(c,x,y,z,pares,r=.038,h=.12,g=0){
 const s=new T.Shape(pares.map(([a,b])=>new T.Vector2(a,b)))
 return pieza(c,new T.ExtrudeGeometry(s,{depth:h,bevelSize:r,bevelThickness:r,bevelSegments:4}),x,y,z,g)
}
function estrella(c,x,y,z,r){
 forma(c,x,y,z,Array.from({length:10},(_,i)=>[sin(i*PI/5)*r*(i%2?.54:1),cos(i*PI/5)*r*(i%2?.54:1)]),r*.12,r*.14)
}
function tubo(c,r,...p){return pieza(c,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),40,r,10),0,0,0)}
function bolsa(grande=false){
 // Lona naranja, asa, costuras dobles, base de piel y esterilla.
 const f=grande?1.18:.93
 aro(cuero,0,f,0,.32,.073)
 caja(cuero,0,-.08,0,1.98,2*f,.94,.39)
 caja(0xfa5325,0,0,.04,1.94,2*f,.98,.39)
 caja(0xb22e13,0,.02,.28,1.79,1.91*f,.69,.32)
 caja(0xff641b,0,.01,.32,1.73,1.84*f,.7,.32)
 caja(0xf03d1e,0,-.46*f,.55,1.76,.94*f,.54,.22)
 caja(0xff7231,0,-.51*f,.66,1.69,.75*f,.45,.18)
 caja(cuero,0,-.25*f,.874,1.59,.061,.042)
 caja(oro,0,-.25*f,.89,1.57,.026,.034)
 caja(oro,.55,-.318*f,.92,.07,.18,.05,.024,-.3)
 for(let s of [-1,1]){
  caja(verde,s*.982,-.24,.05,.27,1.28,.45,.1)
  caja(menta,s*.982,.39,.05,.28,.13,.47)
  caja(tinta,s*.982,.522,.05,.18,.14,.23)
  caja(cuero,s*.97,-.492,.22,.35,.88,.48,.12)
  caja(rojo,s*.97,-.46,.25,.35,.76,.49,.11)
  caja(oro,s*.97,-.154,.27,.36,.069,.5)
 }
 caja(0x9a2c14,0,.48*f,.58,1.85,.94*f,.413,.18)
 caja(0xff6a24,0,.55*f,.589,1.85,.93*f,.43,.18)
 for(let s of [-1,1]){
  const x=s*.631
  caja(0xbc3916,x,.574*f,.8,.21,1.03*f,.08)
  caja(0x813321,x,.511*f,.855,.166,1.13*f,.064)
  caja(0xb44b1f,x,.534*f,.877,.135,1.055*f,.046)
  caja(oro,x,.364*f,.934,.266,.246,.084)
  caja(cuero,x,.364*f,.986,.165,.138,.04)
  bola(oro,x,.389*f,1,.024,.094,.042)
  bola(oro,x,.105*f,.92,.04)
 }
 for(let i=0;i<27;i++)for(let y of [.14,-.802])caja(0xffba70,(i-13)*.053,y*f,y>0?.804:.88,.034,.01,.012)
 if(!grande){disco(crema,0,.55,.845,.28);disco(verde,0,.55,.871,.233);estrella(sol,0,.55,.925,.143)}
 const y=-f-.18
 caja(0x006a67,0,y,.27,2.27,.45,.512,.21)
 caja(0x22bdb0,0,y+.021,.324,2.225,.4,.515,.181)
 for(let s of [-1,1]){
  caja(0x994523,s*.691,y,.32,.18,.493,.58,.067)
  caja(oro,s*.691,y-.014,.62,.186,.158,.039)
  caja(cuero,s*.691,y-.014,.648,.117,.081,.017)
  for(let i=0;i<2;i++)caja(menta,s*(.847+i*.072),y+.026,.55,.04,.281,.03)
 }
}
function casete(){
 caja(oro,0,0,0,1.94,1.28,.31,.098)
 caja(rojo,0,.076,.148,1.81,.928,.054)
 caja(crema,0,.308,.181,1.8,.43,.045)
 caja(verde,0,.096,.2,1.79,.154,.04)
 caja(tinta,0,-.016,.226,1.35,.392,.076,.18)
 caja(crema,0,-.52,.184,1.24,.162,.065)
 for(let s of [-1,1]){
  disco(blanco,s*.457,-.01,.26,.151);disco(tinta,s*.457,-.01,.29,.082)
  disco(cuero,s*.435,-.52,.234,.041)
  caja(rojo,0,.37+.046*s,.216,1.26,.031,.013)
 }
 caja(verde,0,0,.281,.37,.143,.05)
}
function camiseta(blusa=false){
 forma(blanco,0,0,0,[[-.5,-.79],[-.5,.1],[-.748,-.018],[-.956,.439],[-.309,.809],[0,.66],[.309,.809],[.956,.439],[.748,-.018],[.5,.1],[.5,-.79]],.056,.22)
 tubo(blusa?oro:rojo,.054,[-.3,.815,.26],[0,.606,.275],[.3,.815,.26])
 if(blusa)estrella(oro,.245,.313,.29,.132)
 else for(let i=0;i<4;i++)caja(rojo,0,.292-i*.3,.281,1.078,.139,.04)
}
function sombrero(){
 bola(oro,0,-.232,0,1.14,.135,1.054)
 bola(sol,0,.012,0,.732,.644,.736)
 for(let i=0;i<5;i++)pieza(rojo,new T.CylinderGeometry(.743,.746,.055,54),0,-.101+i*.038,0)
 for(let j=0;j<5;j++)bola(blanco,.487+.13*cos(j*1.257),.01+.13*sin(j*1.257),.607,.102)
 bola(oro,.487,.01,.718,.088)
}
function chapa(){
 disco(rojo,0,0,0,.86,.27);aro(oro,0,0,.123,.766,.112)
 disco(verde,0,0,.16,.661);estrella(sol,0,0,.258,.495)
 for(let j=0;j<20;j++)bola(crema,.76*cos(j*PI/10),.76*sin(j*PI/10),.226,.036)
}
function album(){
 caja(rojo,0,0,-.07,1.56,1.69,.335)
 caja(crema,0,0,.076,1.48,1.59,.221)
 caja(verde,0,0,.184,1.598,1.71,.123)
 for(let i=0;i<5;i++)caja(oro,-.74,.61-i*.31,.22,.277,.118,.145)
 caja(crema,.082,.062,.27,1.08,1.21,.085)
 caja(mar,.08,.14,.33,.939,.863,.053)
 disco(sol,.276,.281,.367,.216)
 caja(menta,.083,-.152,.386,.933,.335,.04)
 forma(verde,-.341,-.222,.436,[[0,0],[.23,.464],[.584,0]])
}
function mapa(){
 for(let i=-1;i<=1;i++){
  const g=new T.Group();grupo.add(g);let a=grupo;grupo=g
  caja(crema,0,0,0,.696,1.372,.09)
  caja(i?0x9ec237:0x69bb70,0,.022,.049,.646,1.207,.042)
  caja(mar,0,-.431,.069,.656,.335,.049)
  caja(sol,0,-.232,.101,.657,.087,.05)
  caja(blanco,0,.201,.1,.79,.112,.049,.031,i?-.523:.523)
  g.rotation.y=i?.48:-.48;g.position.set(.584*i,.01,0);grupo=a
 }
 bola(rojo,.269,.525,.34,.373,.368,.227);disco(blanco,.269,.525,.554,.14)
 forma(rojo,.269,.338,.317,[[-.255,0],[0,-.413],[.255,0]],.04,.04)
}
function camara(){
 caja(tinta,0,0,0,1.89,1.23,.679,.152);caja(oro,0,.243,.015,1.91,.735,.692,.142)
 caja(tinta,-.254,.663,0,.71,.362,.595);caja(rojo,.57,.67,0,.321,.194,.41)
 caja(crema,-.609,.38,.38,.307,.236,.07)
 for(const [i,c] of [tinta,crema,tinta,mar].entries())disco(c,.128,-.04,.43+i*.108,.526-i*.087,.146)
 bola(blanco,.02,.065,.818,.081)
}
function gafas(){
 aro(rosa,0,0,-.16,.656,.092).scale.set(1.33,.79,.65)
 caja(oro,0,0,.014,.587,.192,.157)
 for(let s of [-1,1]){
  disco(mar,s*.473,0,.07,.388,.36)
  aro(menta,s*.473,0,.249,.372,.083)
  bola(blanco,s*.473-.093,.075,.255,.087,.175,.038,-.62)
 }
}
function bandera(){
 caja(cuero,-.632,.016,0,.124,1.863,.136);bola(oro,-.632,.957,0,.136)
 caja(rojo,.077,.395,-.03,1.437,1.02,.087)
 for(let j=0;j<5;j++)for(let k=0;k<3;k++)caja((j+k)%2?tinta:blanco,-.46+j*.27,.133+.263*k,.054,.27,.265,.058,.01)
}
function brujula(){
 aro(oro,0,.787,0,.19,.074);disco(cuero,0,0,0,.812,.268);disco(crema,0,0,.154,.699)
 aro(oro,0,0,.132,.702,.1)
 for(let i=0;i<12;i++)caja(verde,.564*sin(i*PI/6),.564*cos(i*PI/6),.211,.042,.116,.033,.016,-i*PI/6)
 for(let s of [-1,1])forma(s>0?rojo:tinta,0,0,.248,[[-.19,0],[0,.577*s],[.19,0]],.02,.078,-.54)
 bola(oro,0,0,.364,.105)
}

function radio(){
 caja(tinta,0,.632,-.085,1.31,.514,.116)
 caja(crema,0,.563,-.004,1.131,.36,.19)
 caja(rojo,0,-.106,0,1.97,1.402,.651,.214)
 caja(oro,0,.279,.333,1.741,.215,.081)
 for(let i=0;i<2;i++){
  const x=i?.458:-.458
  disco(tinta,x,-.217,.343,.369)
  aro(menta,x,-.217,.4,.289,.034);bola(verde,x,-.217,.41,.178,.178,.095)
 }
}
function pato(){
 bola(oro,0,-.29,0,.879,.498,.504)
 bola(sol,.289,.269,0,.577,.561,.511)
 bola(rojo,.761,.161,.184,.324,.113,.351)
 bola(tinta,.419,.371,.507,.064)
 bola(blanco,.43,.392,.558,.026)
 bola(sol,-.33,-.286,.367,.484,.237,.174,-.32)
}
function cometa(){
 forma(rosa,0,.161,0,[[0,-.842],[-.642,.189],[0,.733],[.642,.189]])
 forma(oro,0,.161,.138,[[0,-.842],[0,.733],[.642,.189]],.029,.025)
 caja(menta,0,.336,.212,1.38,.094,.069)
 tubo(verde,.04,[0,-.68,0],[-.136,-.875,0],[-.47,-.781,0],[-.642,-.845,0])
 bola(rojo,-.447,-.783,.04,.074,.148,.05,-.36)
}
function concha(){
 for(let i=-3;i<4;i++)bola(i%2?rosa:0xff967e,.6*sin(i*.434),.6*cos(i*.434)-.457,-Math.abs(i)*.08,.219,.708,.195,-i*.434)
 bola(rojo,0,-.49,0,.389,.15,.23)
}
function timbre(){
 bola(tinta,0,-.418,0,.936,.224,.71);bola(rojo,0,-.348,0,.857,.194,.68)
 bola(oro,0,-.096,0,.757,.668,.679)
 bola(tinta,0,.628,0,.24,.122,.151)
}
function discoSolar(){
 for(let i=0;i<10;i++)caja(oro,.82*sin(i*.628),.82*cos(i*.628),0,.132,.276,.162,.083,-i*.628)
 bola(sol,0,0,0,.603,.603,.437)
}
function sombrilla(){
 caja(cuero,0,-.373,0,.102,1.212,.134)
 for(let i=-2;i<3;i++)bola(i%2?blanco:rojo,i*.364,.518-.085*i*i,.1-Math.abs(i)*.061,.292,.367,.256,-i*.465)
}
function bicicleta(){
 for(const s of [-1,1]){
  const x=s*.651
  aro(tinta,x,-.273,0,.389,.066);aro(oro,x,-.273,0,.3,.03)
  disco(rojo,x,-.273,.034,.105)
 }
 for(let a of [[-.65,-.27,-.32,.299],[-.32,.299,0,-.33],[-.65,-.27,0,-.33],[0,-.33,.46,.39],[-.32,.299,.46,.39],[.65,-.27,.39,.61]]){
  const [x,y,a2,b]=a
  caja(verde,(x+a2)/2,(y+b)/2,.087,Math.hypot(a2-x,b-y)+.096,.113,.103,.057,Math.atan2(b-y,a2-x))
 }
 disco(menta,0,-.33,.151,.163);caja(cuero,-.34,.42,.121,.416,.157,.16)
 caja(rojo,.548,.652,.128,.336,.136,.174)
}
function pino(){
 caja(cuero,0,-.57,0,.261,.81,.234)
 for(let i=0;i<3;i++)pieza([0x006a53,verde,0x71c942][i],new T.ConeGeometry(.842-.13*i,.96,12),0,-.139+i*.33,0)
}
function helado(){
 pieza(oro,new T.ConeGeometry(.46,1.21,21),0,-.381,0).rotation.x=PI
 bola(rosa,0,.415,0,.591);bola(rojo,.195,.934,0,.164)
}
function barra(){
 bola(0xd0782a,0,0,0,.343,1.086,.352,-.54)
 for(let i=-1;i<=1;i++)bola(0xffcf6c,i*.208,i*.352,.32-Math.abs(i)*.047,.236,.065,.037,.142)
}
function croissant(){
 for(let i=3;i>=0;i--)for(const s of i?[1,-1]:[1]){
  const x=i*s
  bola(i%2?0xce6726:0xe78d31,x*.22,.19-i*i*.051,.18-i*.055,.394-i*.049,.482-i*.08,.492-i*.065,-x*.225)
 }
}
function fruta(){
 for(let s of [-1,1])bola(s>0?0xfd7923:0xffae3e,s*.197,-.107,0,.575,.731,.695,-s*.2)
 caja(cuero,.03,.644,0,.074,.54,.076,.025,-.36)
 bola(0x74aa2b,-.235,.741,0,.373,.128,.145,-.31)
}
function sandia(){
 for(let [i,c] of [0x43ab5f,crema,0xf33a45].entries()){
  const r=.958-i*.117
  forma(c,0,.524,.071*i,Array.from({length:36},(_,k)=>[r*cos(k*PI/35),-r*sin(k*PI/35)]),.034,.32)
 }
 for(let i=-2;i<=2;i++)bola(tinta,.49*sin(.63*i),.52-.49*cos(.63*i),.494,.035,.074,.04,.63*i)
}
function botella(){
 caja(0x64d9fc,0,-.116,0,.907,1.604,.911,.37)
 caja(0x64d9fc,0,.642,0,.42,.392,.423)
 caja(mar,0,.88,0,.478,.217,.472)
 caja(mar,0,-.167,0,.921,.592,.929,.165)
 estrella(blanco,0,-.149,.487,.18)
}
function zumo(){
 caja(verde,0,-.091,0,1.189,1.451,.726,.082)
 forma(crema,-.005,.63,-.31,[[-.538,0],[.538,0],[.419,.242],[-.419,.242]],.041,.603)
 caja(oro,0,.926,0,.942,.084,.173)
 disco(crema,0,-.086,.37,.467);disco(0xff7c12,0,-.139,.431,.334)
 bola(0x799900,.146,.169,.476,.164,.073,.06,.37)
}
function galletas(){
 caja(rojo,0,0,0,1.713,1.344,.496,.14)
 caja(crema,0,0,0,1.749,.823,.518)
 disco(0xd87024,0,0,.29,.573,.147);disco(0xf7b74a,0,0,.374,.529)
 for(let i=0;i<7;i++)bola(cuero,.362*cos(i*.898),.362*sin(i*.898),.427,.069)
 bola(cuero,.013,.052,.428,.079)
}
function bote(){
 pieza(cuero,new T.CylinderGeometry(.627,.6,1.342,42),0,-.064,0)
 pieza(oro,new T.CylinderGeometry(.671,.674,.293,42),0,.682,0)
 pieza(crema,new T.CylinderGeometry(.641,.63,.727,42),0,-.06,0)
 estrella(cuero,0,-.042,.627,.286)
}
function cubo(){
 aro(oro,0,.232,0,.68,.069)
 pieza(verde,new T.CylinderGeometry(.755,.515,1.274,42),0,-.186,0)
 pieza(oro,new T.CylinderGeometry(.815,.818,.154,42),0,.412,0)
 estrella(sol,0,-.161,.636,.314)
}
function pelota(){
 for(let i=0;i<6;i++){
  const g=new T.SphereGeometry(.883,15,28,i*PI/3,PI/3)
  g.rotateX(1.03);g.rotateZ(.44)
  pieza([rojo,crema,verde,crema,oro,crema][i],g,0,0,0)
 }
 bola(crema,-.19,.401,.694,.205)
}
function polo(){
 caja(0xe4a669,0,-.52,0,.236,1.057,.147,.072)
 caja(0xff7822,0,.234,0,1.056,1.37,.615,.255)
 for(let s of [-1,1])caja(0xe75a1b,.212*s,.234,.307,.152,.902,.074,.08)
}
function cesta(){
 for(let s of [-1,1])caja(tinta,s*.406,.436,0,.113,.973,.128,.064,.412*s)
 caja(verde,0,-.248,0,1.63,.992,1.164,.164)
 caja(oro,0,.142,0,1.809,.253,1.246,.073)
 for(let i=-2;i<=2;i++)caja(tinta,i*.25,-.32,.585,.136,.504,.077,.063)
}
function limon(){
 pieza(0xffb620,new T.CylinderGeometry(.609,.446,1.241,36),0,-.298,0)
 pieza(verde,new T.CylinderGeometry(.563,.495,.474,36),0,-.317,0)
 aro(crema,0,.321,0,.63,.062).rotation.x=PI/2
 bola(0xffec6a,0,.33,0,.633,.273,.57)
 caja(rojo,.298,.69,0,.088,.715,.073,.034,-.321)
 disco(crema,0,-.292,.547,.21);disco(sol,0,-.292,.571,.162)
}
function pizza(n){
 disco(0xb24b14,0,0,0,.974,.201);aro(0xe79430,0,0,.056,.861,.117)
 disco(0xcb3018,0,0,.119,.813);disco(0xffce65,0,0,.16,.761)
 for(let i=0;i<9;i++){
  const a=i*2.4,r=i%3?.597:.282,x=r*cos(a),y=r*sin(a)
  if(n===0){
   disco(i%2?crema:rojo,x,y,.205,.152)
   bola(0x399a49,x+.038,y,.27,.112,.057,.027,a)
  }else if(n===1){
   caja(0xf57b68,x,y,.202,.24,.192,.086,.037,a)
   bola(0xdcb071,x+.129,y-.073,.25,.123,.082,.036)
   caja(crema,x+.126,y-.146,.24,.074,.092,.055)
  }else{
   aro(tinta,x,y,.211,.073,.034)
   bola(i%2?0x569b36:rojo,x-.127,y+.019,.259,.175,.064,.047,a)
  }
 }
}

// Platos del autoservicio: los mismos de la bandeja, vistos desde arriba
function servido(platear,talla=1){
 const fuera=grupo,g=new T.Group();fuera.add(g);g.rotation.x=.71;g.scale.setScalar(talla);grupo=g
 platear();grupo=fuera
}
function torno(c,perfil,y=0,n=56){
 const m=pieza(c,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),n),0,y,0)
 m.material.side=T.DoubleSide;return m
}
function llano(){
 torno(blanco,[[0,-.05],[.54,-.05],[.62,-.03],[.94,.1],[1.01,.13],[1.02,.16],[.98,.17],[.64,.05],[.56,.03],[0,.03]])
 const o=aro(mar,0,.139,0,.9,.021);o.rotation.x=PI/2
}
function hondo(c,raya){
 torno(c,[[0,-.5],[.4,-.5],[.46,-.44],[.78,-.08],[.96,.27],[.99,.33],[.94,.35],[.89,.29],[.7,-.05],[0,-.2]])
 const o=aro(raya,0,.325,0,.955,.044);o.rotation.x=PI/2
}
const azarFijo=semilla=>()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
function ensalada(){servido(()=>{
 hondo(mar,crema);const r=azarFijo(9)
 for(let i=0;i<34;i++){
  const a=i*2.399,d=.8*Math.sqrt(i/34),h=.2+.19*(1-d)+r()*.09
  const m=bola([0x6fae35,0x8cc63f,0x4d8f2f,0xb4dc5b][i%4],d*cos(a),h,d*sin(a),.2+r()*.05,.062,.15);m.rotation.set(r()*.9-.45,a,r()*.9-.45)
 }
 for(let i=0;i<6;i++){const a=i*1.047+.4,d=i%2?.6:.38;bola(rojo,d*cos(a),.41-d*.1,d*sin(a),.145,.12,.145);bola(0xff8a6b,d*cos(a)-.03,.5-d*.1,d*sin(a)-.03,.045,.02,.045)}
 for(let i=0;i<13;i++){const a=i*2.1+.9,d=.15+.047*i;bola(sol,d*cos(a),.45-d*.17,d*sin(a),.052)}
 for(let i=0;i<4;i++){const a=i*1.65,o=aro(0xf6f0ff,.43*cos(a),.47,.43*sin(a),.13,.026);o.rotation.x=PI/2+.3*cos(a)}
})}
function gazpacho(){servido(()=>{
 hondo(blanco,mar);torno(0xe2492a,[[0,.19],[.6,.19],[.83,.2]])
 for(let i=0;i<6;i++){const a=i*1.13+.3,d=.17+.075*i;caja([0xf3c877,0x7dbb42,0xf3c877,rojo][i%4],d*cos(a),.24,d*sin(a),.17,.11,.17,.035,0).rotation.y=a}
 for(let i=0;i<7;i++){const a=i*2.4+1,d=.24+.06*i;caja(i%2?0x7dbb42:0xf7e9bd,d*cos(a),.225,d*sin(a),.085,.06,.085,.02).rotation.y=a*2}
 const h=tubo(0xffa07f,.022,[-.52,.205,-.24],[-.2,.205,-.52],[.24,.205,-.5]);h.material.transparent=true;h.material.opacity=.75
 bola(0x3f8f36,-.06,.3,.02,.13,.03,.075,.2);bola(0x54a845,.08,.31,.05,.13,.03,.07,-.3)
})}
function paella(){servido(()=>{
 torno(0x2d3a40,[[0,-.12],[.86,-.12],[.98,.13],[1.02,.15],[.97,.17],[.86,-.02],[0,-.02]])
 for(const s of [-1,1]){const o=aro(rojo,s*1.02,.11,0,.17,.05);o.rotation.x=PI/2}
 const r=azarFijo(5);torno(0xf2a61c,[[0,.16],[.4,.155],[.74,.12],[.91,.04]])
 for(let i=0;i<96;i++){const a=i*2.399,d=.87*Math.sqrt(i/96);bola([0xffc53a,0xf7ae24,0xffd566][i%3],d*cos(a),.17-.07*d*d+r()*.02,d*sin(a),.062,.034,.036,0).rotation.y=r()*6}
 for(let i=0;i<4;i++){
  const a=i*PI/2+.55,g=new T.Group(),v=grupo;v.add(g);grupo=g
  g.position.set(.5*cos(a),.24,.5*sin(a));g.rotation.y=-a+.6
  const c=pieza(0xf2662e,new T.TorusGeometry(.185,.072,12,26,3.7),0,0,0);c.rotation.x=PI/2
  for(let j=0;j<4;j++){const q=.5+j*.75,o=pieza(0xffa56f,new T.TorusGeometry(.073,.013,8,18),.185*cos(q),0,.185*sin(q));o.rotation.y=-q+PI/2}
  bola(0xd84a1f,.19,0,-.045,.085,.07,.12);grupo=v
 }
 for(let i=0;i<11;i++){const a=i*2.1,d=.2+.055*i;bola(0x4fa03c,d*cos(a),.225-.07*d,d*sin(a),.058)}
 for(let i=0;i<4;i++){const a=i*1.57+1.35;caja(rojo,.42*cos(a),.225,.42*sin(a),.4,.04,.09,.018).rotation.y=-a+.5}
 for(const [c,r,h] of [[sol,.235,.12],[0xfff6cd,.2,.135],[0xffe05a,.172,.15]])pieza(c,new T.CylinderGeometry(r,r,h,30,1,false,0,PI),-.09,.24,.02).rotation.y=.5
},.86)}
function tortilla(){servido(()=>{
 llano()
 const porcion=(a,b,x,z)=>{
  const g=new T.Group(),v=grupo;v.add(g);grupo=g;g.position.set(x,0,z)
  const masa=(c,r,h,y)=>{
   const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,r,a,b);s.lineTo(0,0)
   const m=pieza(c,new T.ExtrudeGeometry(s,{depth:h,bevelSize:.035,bevelThickness:.035,bevelSegments:4,curveSegments:40}),0,y,0);m.rotation.x=-PI/2;return m
  }
  masa(0xffd263,.6,.2,.11);masa(0xe59a34,.585,.03,.335)
  for(let i=0;i<9;i++){const q=a+(b-a)*(.13+.09*i),d=.16+.38*((i*.618)%1);bola(0xb96a20,d*cos(q),.405,-d*sin(q),.075,.011,.05).rotation.y=q}
  grupo=v
 }
 porcion(.42,5.42,-.05,-.02);porcion(-.62,.18,.14,.09)
 bola(0x54a845,.02,.24,.68,.17,.04,.07);bola(0x6fbd4d,.17,.25,.66,.15,.04,.065,.3)
 for(const [x,z] of [[-.62,.42],[-.45,.57]])bola(rojo,x,.21,z,.115)
})}
function flan(){servido(()=>{
 llano();torno(0xb0541c,[[0,.066],[.5,.066],[.66,.062],[.7,.045]])
 torno(0xffc95c,[[0,.07],[.54,.07],[.56,.12],[.43,.56],[.39,.6],[0,.6]])
 torno(0x9c4318,[[0,.645],[.33,.645],[.4,.61],[.42,.55],[.405,.56]])
 for(const [a,l] of [[.4,.3],[1.3,.21],[2.1,.35],[3.2,.24],[4.6,.33],[5.5,.22]]){const m=bola(0x9c4318,.44*cos(a),.5,.44*sin(a),.066,l*.72,.05);m.rotation.y=-a;m.rotation.z=.2}
 bola(blanco,0,.71,0,.2,.13,.2);bola(blanco,.02,.82,0,.12,.09,.12);bola(rojo,.01,.94,0,.105);tubo(0x4f8f3c,.015,[.01,1.02,0],[.05,1.14,.02],[.13,1.19,.02])
})}
function bandeja(){servido(()=>{
 caja(0x0c7a70,0,0,0,2.04,.12,1.42,.055);caja(0x35b7a4,0,.055,0,1.86,.06,1.24,.03)
 for(const s of [-1,1])caja(0x0c7a70,s*.99,.07,0,.09,.19,1.42,.04),caja(0x0c7a70,0,.07,s*.68,2.04,.19,.09,.04)
 caja(blanco,-.52,.1,0,.5,.03,.94,.014)
 caja(0xb9c6cc,-.63,.14,.08,.075,.035,.72,.015);caja(mar,-.63,.145,.3,.085,.05,.32,.02)
 caja(0xb9c6cc,-.41,.14,.12,.05,.035,.6,.015);caja(mar,-.41,.145,.3,.085,.05,.32,.02);bola(0xb9c6cc,-.41,.14,-.27,.095,.03,.15)
 const v=grupo,g=new T.Group();v.add(g);grupo=g;g.position.set(.34,.1,.02);g.scale.setScalar(.58);llano();grupo=v
},.9)}

const modelos=[casete,camiseta,chapa,bandera,album,mapa,bolsa,sombrero,()=>camiseta(true),gafas,camara,brujula,radio,pato,cometa,concha,timbre,discoSolar,sombrilla,bicicleta,pino,helado,()=>estrella(sol,0,0,0,.892),()=>{bola(mar,0,-.298,0,.64);forma(mar,0,0,0,[[-.502,.071],[.502,.071],[0,.915]])},barra,croissant,fruta,sandia,botella,zumo,galletas,bote,cubo,pelota,polo,helado,cesta,limon,()=>pizza(0),()=>pizza(1),()=>pizza(2),()=>estrella(rosa,0,0,0,.81),ensalada,gazpacho,paella,tortilla,flan,bandeja]
window.hornear=i=>{
 const grande=i<0
 grupo=new T.Group();escena.add(grupo)
 if(grande)bolsa(true);else modelos[i]()
 grupo.rotation.set(grande?.055:i===7?.31:.177,grande?.055:i%2?-.279:.214,grande?0:i%3===0?.139:-.093)
 const r=grande?1.73:i===6?1.55:1.168
 const cam=new T.OrthographicCamera(-r,r,r,-r,.1,18)
 cam.position.z=8
 const tam=grande?1520:480
 motor.setSize(tam,tam)
 motor.render(escena,cam)
 escena.remove(grupo)
 grupo.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 return lienzo.toDataURL()
}

let actor
window.gestoUI=(pose,i)=>{
 if(!actor){actor=crearPersonaje();escena.add(actor.root)}
 actor.root.rotation.y=[-.12,.2,-.18,.18,0,.33,-.08,.18,-.21,.19][i]
 for(let j=0;j<20;j++)actor.update(2+j*.036,.036,{grounded:true,portrait:pose,portraitTime:j*.036,action:'idle',speed:0,walked:0,focus:true})
 const r=.41,cam=new T.OrthographicCamera(-r,r,r,-r,.1,18)
 cam.position.set(0,1.27,6);motor.setSize(236,236);motor.render(escena,cam)
 return lienzo.toDataURL()
}
