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

function ensaimada(){servido(()=>{
 const q=[];for(let i=0;i<=90;i++){const a=i*.215,r=.06+.0445*a;q.push([r*cos(a),.16+.2*(1-i/90),r*sin(a)])}
 tubo(0xd98b38,.135,...q)
 for(let i=0;i<150;i++){const a=i*.128,r=.06+.0445*a;if(r>.9)break;bola(i%5?blanco:0xf7e2bd,r*cos(a),.268+.2*(1-a/19.3),r*sin(a),.085,.035,.075).rotation.y=-a}
})}
function platanos(){
 for(let i=-1;i<=1;i++){
  const c=new T.CatmullRomCurve3(Array.from({length:7},(_,k)=>{const s=k/6;return new T.Vector3(-.42+.92*sin(s*PI*.8)*(1-.32*i)+.1*i,.76-1.5*s*(1+.05*i),.12*i+.16*sin(s*PI))}))
  const g=new T.TubeGeometry(c,40,.215,6),q=g.attributes.position,e=new T.Vector3(),v=new T.Vector3()
  for(let n=0;n<q.count;n++){const s=Math.floor(n/7)/40;c.getPointAt(Math.min(1,s),e);v.fromBufferAttribute(q,n).sub(e).multiplyScalar(Math.min(1,.34+s*3.2)*Math.min(1,.28+(1-s)*4.4)).add(e);q.setXYZ(n,v.x,v.y,v.z)}
  g.computeVertexNormals();pieza(i?0xffc61c:sol,g,0,0,0);const f=c.getPointAt(1);bola(0x5a4a1c,f.x,f.y,f.z,.075,.06,.075)
 }
 caja(0x9a9a34,-.44,.84,.02,.22,.3,.24,.07,.1)
}
function limonada(){
 torno(0xcfe85a,[[0,-.98],[.36,-.98],[.42,-.92],[.42,.05],[.37,.28],[.17,.6],[.15,.8],[0,.8]])
 pieza(sol,new T.CylinderGeometry(.19,.19,.18,30),0,.88,0)
 pieza(sol,new T.CylinderGeometry(.432,.432,.62,40),0,-.4,0);disco(blanco,0,-.4,.42,.24,.06);disco(0x9ac93b,0,-.4,.45,.21,.05);disco(0xf2f7b0,0,-.4,.47,.165,.05)
 for(let i=0;i<4;i++)caja(0x9ac93b,0,-.4,.5,.33,.022,.02,.008,i*PI/4)
}
function patatas(){
 const o=new T.PlaneGeometry(1.42,1.76,18,18),p=o.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i)/.71,y=p.getY(i)/.88;p.setZ(i,.34*Math.pow(Math.max(0,(1-x**4)*(1-y**4)),.6));p.setX(i,p.getX(i)*(1-.06*(1-y*y)))}
 o.computeVertexNormals();pieza(sol,o,0,0,0)
 for(const s of [-1,1])caja(rojo,0,s*.89,0,1.4,.13,.05,.02)
 forma(rojo,0,0,.3,[[-.6,-.74],[-.6,-.16],[0,.02],[.6,-.16],[.6,-.74]],.02,.03)
 for(const [x,y,g] of [[-.27,-.3,.4],[.27,-.32,-.5],[0,-.52,.1]])bola(0xffd766,x,y,.4,.27,.17,.05,g)
 caja(blanco,0,.4,.33,.9,.26,.06,.05,.07);caja(rojo,0,.4,.36,.7,.08,.05,.03,.07)
}
function rosco(){for(let i=0;i<8;i++)pieza(i%2?blanco:mar,new T.TorusGeometry(.65,.29,18,14,PI/4),0,0,0,i*PI/4);bola(oro,0,.94,.1,.07,.09,.07)}
function tarrina(){
 torno(0xff8fb0,[[0,-.62],[.55,-.62],[.72,.3],[0,.3]])
 for(let i=0;i<9;i++){const a=(i-4)*.36,m=caja(blanco,.655*sin(a),-.16,.655*cos(a),.12,.8,.03,.012);m.rotation.y=a;m.rotation.x=0}
 pieza(0xe0446f,new T.CylinderGeometry(.77,.77,.13,44),0,.33,0)
 bola(rosa,-.2,.52,0,.42,.36,.4);bola(crema,.26,.52,.05,.38,.34,.38);bola(rojo,.02,.87,.05,.13);caja(oro,.5,.75,-.05,.13,.7,.05,.05,-.45)
}
const modelos=[casete,'camiseta',chapa,bandera,album,mapa,'mochila','sombrero','blusa','gafas',camara,brujula,radio,pato,cometa,concha,timbre,discoSolar,sombrilla,bicicleta,pino,helado,()=>estrella(sol,0,0,0,.892),()=>{bola(mar,0,-.298,0,.64);forma(mar,0,0,0,[[-.502,.071],[.502,.071],[0,.915]])},barra,croissant,fruta,sandia,botella,zumo,galletas,bote,cubo,pelota,polo,helado,cesta,limon,()=>pizza(0),()=>pizza(1),()=>pizza(2),()=>estrella(rosa,0,0,0,.81),ensalada,gazpacho,paella,tortilla,flan,bandeja,ensaimada,platanos,limonada,patatas,rosco,tarrina]
window.hornear=i=>{
 if(typeof modelos[i]==='string')return prenda(modelos[i])
 grupo=new T.Group();escena.add(grupo);modelos[i]()
 grupo.rotation.set(.177,i%2?-.279:.214,i%3===0?.139:-.093)
 const r=1.168,cam=new T.OrthographicCamera(-r,r,r,-r,.1,18)
 cam.position.z=8
 motor.setSize(480,480);motor.render(escena,cam)
 escena.remove(grupo)
 grupo.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 return lienzo.toDataURL()
}

let actor
const anahi=()=>{if(!actor){actor=crearPersonaje();escena.add(actor.root)}actor.root.visible=true;return actor}
// La ropa y el equipaje se retratan de la propia Anahí, sin nadie dentro.
const PRENDAS={camiseta:{ropa:'camiseta',giro:.30,alto:.12,brazos:.92},blusa:{ropa:'blusa',giro:.30,alto:.12,brazos:.92},sombrero:{sombrero:0,giro:-.55,alto:.26},gafas:{gafas:0,cristal:0,giro:.34,alto:.10},mochila:{equipaje:0,giro:PI-.42,alto:.20}}
function prenda(n){
 const {giro,alto,brazos=0,...que}=PRENDAS[n],{root,figura,limbs,head}=anahi(),{mallas}=figura
 actor.sombrero(n==='sombrero');root.rotation.y=giro
 for(let j=0;j<20;j++)actor.update(2+j*.036,.036,{grounded:true,portrait:'calma',portraitTime:9,action:'idle',speed:0,walked:0,banador:n==='gafas',nado:{},bano:null})
 for(const l of limbs){l.arm.rotation.set(0,0,l.s*brazos);l.fore.rotation.set(0,0,0);l.wrist.rotation.set(0,0,0)}
 if(brazos)figura.update(3,.02,{speed:0})
 const antes=[],oculta=o=>{antes.push([o,o.visible]);o.visible=false}
 for(const m of Object.values(mallas))oculta(m)
 head.traverse(o=>{if(o.isMesh&&o.visible)oculta(o)})
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,18),v=new T.Vector3(),c=[9,9,-9,-9]
 cam.position.set(0,1+6*sin(alto),6*cos(alto));cam.lookAt(0,1,0);cam.updateMatrixWorld();root.updateMatrixWorld(true)
 for(const [k,z] of Object.entries(que)){
  const m=mallas[k],g=m.geometry,[o,t]=z?g.userData.zonas[z]:[0,g.index.count];m.visible=true;g.setDrawRange(o,t);m.material.side=T.DoubleSide;m.material.needsUpdate=true
  for(let i=o;i<o+t;i+=3){m.getVertexPosition(g.index.getX(i),v).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse);c[0]=Math.min(c[0],v.x);c[1]=Math.min(c[1],v.y);c[2]=Math.max(c[2],v.x);c[3]=Math.max(c[3],v.y)}
 }
 const r=.535*Math.max(c[2]-c[0],c[3]-c[1]),x=(c[0]+c[2])/2,y=(c[1]+c[3])/2
 cam.left=x-r;cam.right=x+r;cam.bottom=y-r;cam.top=y+r;cam.updateProjectionMatrix()
 motor.setSize(480,480);motor.render(escena,cam)
 for(const [o,a] of antes)o.visible=a
 for(const k in que)mallas[k].geometry.setDrawRange(0,Infinity)
 figura.vestir('agua');figura.vestir('rayas');actor.sombrero(false);root.visible=false
 return lienzo.toDataURL()
}
window.gestoUI=(pose,i)=>{
 anahi().root.rotation.y=[-.12,.2,-.18,.18,0,.33,-.08,.18,-.21,.19][i]
 for(let j=0;j<20;j++)actor.update(2+j*.036,.036,{grounded:true,portrait:pose,portraitTime:j*.036,action:'idle',speed:0,walked:0,focus:true})
 actor.root.updateMatrixWorld(true)
 const r=.425,cam=new T.OrthographicCamera(-r,r,r,-r,.1,18),c=actor.head.getWorldPosition(new T.Vector3())
 cam.position.set(c.x,c.y+.028,6);motor.setSize(236,236);motor.render(escena,cam)
 return lienzo.toDataURL()
}
