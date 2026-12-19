import {tapaVista} from './entradas.js'
import * as T from 'three'
import {cabins} from './model.js'
import {grupo,pintura} from './parques.js'

// El plano de 4-05_finlandes_plano.gif está girado aquí un cuarto de vuelta.
// Se conserva la separación entre dormitorios, el paso central y el porche
// que se ven en el plano y la foto del chalé finlandés de la web histórica.
const {sin,cos,PI}=Math,tau=PI*2
const X=312.85,Z=390.6,Y=.112,A=.43
const verde=0x539561,verdeLuz=0x75af69,verdeOsc=0x2d6951,
 blanco=0xfffae8,marfil=0xf6e9cf,ocre=0xc2834a,pino=0xd4a26a,miel=0xecbd7c,
 roble=0x794329,bronce=0xbd8d40,acero=0xbac7c7,tinta=0x203746,mar=0x33899a,
 rojo=0xd54836,cielo=0xaae2dd,azul=0x377398,sol=0xffbe44
const pt=(x,y,z,yaw=0)=>({x,y,z,yaw})
function global(x,z){
 return [X+x*cos(A)+z*sin(A),Z+z*cos(A)-x*sin(A)]
}
function local(p){
 return [(p.x-X)*cos(A)-(p.z-Z)*sin(A),(p.z-Z)*cos(A)+(p.x-X)*sin(A)]
}
export function crearCasita(scene){
 const mat=pintura(),woodwork=pintura(),walls=[],contacts=[]
 const home=new T.Group()
 home.name='Chalé finlandés · segunda hilera'
 home.rotation.y=A
 home.position.set(X,Y,Z)
 scene.add(home)
 const base=grupo(),upper=grupo(),entry=grupo(),inside=grupo(),glazing=grupo()
 let g=base

 const box=(c,x,y,z,w,h,d,m=0,yaw=0,pitch=0,tilt=0)=>g.box(c,pt(x,y,z,yaw),w,h,d,m,pitch,tilt)
 const orb=(c,x,y,z,w,h=w,d=w,yaw=0)=>g.orb(c,pt(x,y,z,yaw),w,h,d)
 box(0x865535,0,.026,3.176,1.21,.046,.587)
 for(let i=-3;i<=3;i++)box(0xd2ac72,0,.051,3.176+i*.071,1.12,.007,.024)
 const rod=(c,x,y,z,h,r,tip=r,sides=12)=>g.rod(c,pt(x,y,z),h,r,0,sides,tip)
 const pole=(c,a,b,r)=>g.pole(c,pt(...a),pt(...b),r)
 const line=(c,points,r,n=13)=>g.pipe(c,points.map(p=>pt(...p)),r,n)
 const wall=(x,z,w,d,h=2.92,yaw=0)=>{
  walls.push([...global(x,z),w,d,-(A+yaw),h+Y])
  contacts.push([x,z,w,d,h>1.8?.203:.256,h>1.8?.36:.28])
 }
 const solid=(c,x,y,z,w,h,d,m=0,yaw=0)=>{box(c,x,y,z,w,h,d,m,yaw);wall(x,z,w,d,y+h*.5,yaw)}
 // Tarima corrida y zócalo de la terraza.
 box(0x98633f,0,-.116,.467,5.992,.197,7.208,1)
 for(let i=0;i<35;i++)box([0xc78c51,0xd3985f,0xd69f6b,0xcd925c][i%4],(i-17)*.1692,-.01,-.202,.1675,.024,5.83,1)
 for(let i=0;i<11;i++)box(i%2?0xc2874d:0xc98e56,0,-.009,2.788+i*.121,5.993,.023,.117,1)
 box(verdeOsc,0,-.089,4.063,6.11,.187,.088)
 box(ocre,0,-.058,4.219,1.81,.106,.23,1)
 // Fachadas y huecos. Las ventanas son pasantes con dos hojas y visillos.
 const H=2.671
 function exterior(cx,cz,angle,width,breaks){
  let limit=-width/2
  function section(start,end,y0,y1){
   if(end-start<.002)return
   const middle=(start+end)/2,w=end-start
   const paint=(c,lo,hi,fz,th,material)=>{
    box(c,cx+middle*cos(angle)+fz*sin(angle),(lo+hi)/2,cz-middle*sin(angle)+fz*cos(angle),w,hi-lo,th,material,angle)
   }
   paint(0xe4c599,y0,y1,0,.104,1)
   const step=H/18
   for(let j=0;j<18;j++){
    const h0=Math.max(j*step,y0),h1=Math.min((j+1)*step-.006,y1)
    if(h1<=h0)continue
    paint([0xf5ebd6,0xfff6df,0xf6edd9,0xfaf1da][j%4],h0,h1,.066,.032,1)
    paint(j%2?0xffefcf:0xfff2d5,h0,h1,-.059,.024,1)
   }
   if(y0===0)paint(0xad7147,0,.089,-.081,.039,1)
  }
  for(const [x,w,door] of [...breaks,[width/2,0]]){
   const start=x-w/2
   section(limit,start,0,H)
   if(w){
    if(!door)section(start,x+w/2,0,.926)
    section(start,x+w/2,2.17,H)
    if(!door)ventana(cx+x*cos(angle),cz-x*sin(angle),angle,w)
   }
   limit=x+w/2
  }
  box(verde,cx+.072*sin(angle),H-.045,cz+.072*cos(angle),width,.093,.132,1,angle)
 }
 function ventana(cx,cz,a,w){
  const u=(x,z)=>[cx+x*cos(a)+z*sin(a),cz-x*sin(a)+z*cos(a)]
  const piece=(c,x,y,z,b,h,d)=>{
   const [xp,zp]=u(x,z)
   box(c,xp,y,zp,b,h,d,0,a)
  }
  for(const s of [-1,1]){
   piece(verde,s*w/2,1.55,0,.071,1.338,.209)
   piece(verdeLuz,0,1.55+s*.628,0,w+.074,.076,.209)
   piece(marfil,0,1.55+s*.576,0,w-.048,.033,.075)
   piece(marfil,s*(w/2-.052),1.551,0,.036,1.159,.075)
  }
  piece(verdeOsc,0,.873,-.027,w+.213,.048,.282)
  piece(marfil,0,1.55,0,.032,1.152,.061)
  piece(marfil,0,1.624,0,w-.068,.033,.06)
  piece(bronce,0,2.284,-.159,w+.308,.027,.03)
  const old=g
  g=glazing
  piece(0x6bb2b4,0,1.551,0,w-.068,1.176,.013)
  g=old
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const px=s*(w/2+.088-j*.057)
    piece(j%2?0xe1604d:0xc94238,px,1.512,-.149-(j%2)*.049,.066,1.539,.062)
    for(const dy of [-.67,.67])piece(marfil,px,1.512+dy,-.183-(j%2)*.049,.066,.027,.067)
    const [x,z]=u(px,-.141)
    g.object(tie,bronce,pt(x,2.293,z,a+PI/2),1,1,1)
   }
   piece(sol,s*(w/2-.05),1.254,-.19,.374,.043,.115)
  }
 }
 const tie=new T.TorusGeometry(.031,.006,4,8)
 exterior(0,-3.067,PI,5.894,[])
 exterior(-2.884,-.181,-PI/2,5.792,[[-1.532,1.23]])
 exterior(2.884,-.181,PI/2,5.792,[[-1.321,1.372],[1.473,1.089]])
 exterior(0,2.709,0,5.912,[[-1.067,.654],[0,1.351,true],[1.069,.654]])
 wall(0,-3.067,5.951,.163)
 for(const s of [-1,1]){
  wall(s*2.884,-.18,.169,5.821)
  wall(s*1.81,2.709,2.349,.187)
  for(const z of [-3.02,2.678])box(verde,s*2.889,1.332,z,.205,H,.249,1)
  box(verde,s*.693,1.111,2.709,.115,2.219,.221,1)
 }
 box(verde,0,2.189,2.729,1.539,.125,.212,1)
 // Batiente acristalada. Se abre desde ambos lados del umbral.
 g=entry
 box(verde,0,.48,0,1.232,.936,.078,1)
 box(verdeOsc,0,.483,.04,.994,.665,.036,1)
 for(let i=-3;i<=3;i++)box(verdeLuz,i*.135,.487,.061,.132,.611,.021,1)
 for(const s of [-1,1]){
  box(verdeLuz,s*.572,1.059,0,.089,2.108,.109,1)
  box(verde,0,1.528+s*.528,0,1.184,.106,.107)
  box(verde,0,1.528+s*.155,0,1.132,.027,.045)
  box(verde,s*.17,1.528,0,.029,1.031,.057)
  box(0xc2433a,s*.444,1.535,0,.145,.995,.028)
  box(bronce,.559,.94,s*.079,.073,.194,.036)
  box(bronce,.499,.972,s*.104,.173,.027,.029)
 }
 box(0x52878a,0,1.506,-.019,1.061,1.078,.011)
 const doorPivot=new T.Group(),door=entry.mesh(mat,'Puerta verde')
 door.castShadow=false
 door.position.x=.616;doorPivot.position.set(-.617,0,2.721)
 doorPivot.add(door);home.add(doorPivot)
 g=base
 // Porche y bancos corridos, puestos para mirar hacia las piscinas.
 for(const s of [-1,1]){
  solid(verde,s*2.836,1.317,3.892,.146,2.684,.154,1)
  box(verdeOsc,s*2.836,.094,3.892,.168,.187,.174)
  for(const z of [3.061,3.805])box(verde,s*2.852,.41,z,.112,.823,.109)
  for(let v of [-1,1])box(verde,s*1.978+v*.697,.227,3.112,.122,.416,.344,1)
  for(const y of [.35,.815])box(verdeLuz,s*2.85,y,3.374,.096,.073,1.167)
  for(let i=0;i<6;i++)box(verde,s*2.848,.572,2.928+i*.157,.041,.44,.066)
  for(let i=0;i<4;i++)box(0xa6c686,s*1.962,.427,2.973+i*.099,1.692,.051,.098,1)
  for(let i=0;i<2;i++)box(verdeLuz,s*1.962,.59+i*.146,2.915,1.711,.123,.068,1)
  wall(s*1.962,3.108,1.717,.447,.795)
  wall(s*2.842,3.37,.108,1.125,.841)
 }
 box(0xb19456,0,.011,3.22,1.309,.022,.658,3)
 for(let i=0;i<12;i++)box(i%3?0x986533:0xa97943,0,.023,2.927+i*.053,1.262,.007,.015)
 function maceta(x,y,z,r){
  rod(0xa95832,x,y,z,r*1.433,r*.711,r)
  rod(0xcc7147,x,y+1.215*r,z,r*.32,r*1.048)
  rod(0x4c3220,x,y+1.529*r,z,.013,r*.944)
  for(let j=0;j<14;j++){
   let a=j*2.3999,xx=x+sin(a)*r*.985,zz=z+cos(a)*r*.991,yy=y+r*(1.97+.354*sin(a*.6))
   pole(verdeOsc,[x,y+r*1.485,z],[xx,yy,zz],r*.052)
   orb(j%3?0x57883a:0x86a944,xx,yy,zz,.311*r,.212*r,.572*r,a)
   if(j%2)for(let k=0;k<4;k++){
    const b=k*PI*.5
    orb(j%4===1?0xf94856:0xcc2838,xx+cos(b)*r*.134,yy+.235*r,zz+sin(b)*r*.131,.167*r)
   }
  }
 }
 for(const s of [-1,1])maceta(s*2.567,.009,3.776,.186)
 // Tablero de cubierta, vigas vistas, frontón y remates pintados.
 g=upper
 for(const s of [-1,1]){
  for(let i=0;i<17;i++){
   const x=.097+i*.198
   box([0x4e3d33,0x514138,0x5a493e][i%3],s*x,3.604-x*.296,.461,.219,.144,7.895,1,0,0,-s*.287)
   box(i%2?0xb67943:0xbb7d4b,s*x,3.505-x*.296,.461,.207,.061,7.891,1,0,0,-s*.287)
  }
  for(let z of [-3.492,4.437]){
   box(verde,s*1.675,3.021,z,3.576,.183,.118,1,0,0,-s*.287)
   box(verdeOsc,s*1.665,3.169,z,3.581,.076,.121,1,0,0,-s*.287)
  }
  for(const z of [-3.002,2.655,3.86])box(0x91603b,s*1.556,2.945,z,3.293,.153,.127,1,0,0,-s*.287)
  box(verdeLuz,s*2.823,2.568,.461,.149,.158,7.803,1)
 }
 for(const z of [-3.063,2.712]){
  g.polygon(0x37534b,pt(0,2.61,z),[[-2.982,0],[0,.958],[2.982,0]],.139,.001)
  box(verde,0,2.672,z+.02,5.819,.135,.183,1)
  for(let i=-5;i<=5;i++){
   const y=.809-Math.abs(i)*.143
   box(verdeOsc,i*.476,2.665+.5*y,z,.049,y,.177)
  }
 }
 box(0x5a4030,0,3.624,.455,.164,.127,8.059,1)
 box(verde,0,2.521,3.851,5.814,.167,.174,1)
 box(0xebebd3,0,2.651,-.186,5.704,.092,5.741,1)
 for(let j=0;j<7;j++)box(0xab7346,0,2.544,-2.889+j*.895,5.774,.132,.094,1)
 rod(0x4c4936,0,2.323,3.421,.522,.016)
 orb(0xffedb4,0,2.276,3.421,.097,.115,.097)
 rod(verdeOsc,0,2.31,3.421,.117,.235,.047)
 const techo=upper.mesh(mat,'Tejado a dos aguas')
 home.add(techo)
 home.add(base.mesh(woodwork,'Chalé · tablazón, vidrieras y bancos'))
 const vidrio=new T.MeshBasicMaterial({color:0x91cece,transparent:true,opacity:.175,depthWrite:false,side:T.DoubleSide})
 home.add(glazing.mesh(vidrio,'Cristales',false))
 g=inside
 // Dos dormitorios al fondo. En los pasos se dejan 95 cm libres.
 function tabique(x,z,w,d){
  solid(0xffe9bd,x,1.311,z,w,2.622,d,1)
  box(0xb37246,x,.043,z,w+.023,.086,d+.024,1)
  box(0xd19b63,x,2.418,z,w+.024,.092,d+.023,1)
 }
 tabique(0,-1.691,.104,2.746)
 tabique(1.997,-.381,1.845,.11)
 tabique(-2.01,-.381,1.739,.11)
 for(let s of [-1,1]){
  const x=s>0?.569:-.588
  box(pino,x,2.358,-.381,1.134,.479,.136,1)
  for(const u of [-1,1])box(pino,x+u*.536,1.061,-.381,.064,2.122,.158,1)
 }
 // Aseo, ducha de obra y alicatado con cenefa.
 tabique(-1.178,-.024,.12,.756)
 tabique(-1.178,1.544,.12,.326)
 tabique(-2.012,1.658,1.704,.114)
 box(pino,-1.177,2.332,.873,.146,.543,1.231,1)
 box(0x9ecfd1,-2.029,.013,.638,1.588,.026,1.921)
 for(let j=0;j<8;j++)for(let k=0;k<10;k++){
  const c=[0xe8f5e9,0xc3e7e3,0xe5f2e7][(j+2*k)%3]
  box(c,-2.717+j*.196,.027,-.232+k*.192,.19,.014,.187)
 }
 for(let j=0;j<10;j++)for(let i=0;i<10;i++){
  const c=i===6?mar:i===7?cielo:i%3===0?0xf9fcf3:0xf0f6f1
  box(c,-2.804,.099+i*.194,-.228+j*.192,.034,.189,.186)
  if(j<8)box(c,-2.697+j*.195,.099+i*.194,-.308,.19,.189,.039)
 }
 solid(blanco,-2.37,.074,.112,.802,.117,.811)
 box(0xebeee8,-2.37,.139,.112,.711,.024,.715)
 rod(acero,-2.37,.151,.117,.009,.057)
 rod(acero,-2.745,.741,.006,1.211,.022)
 line(acero,[[-2.745,1.87,.006],[-2.73,2.04,.006],[-2.613,2.109,.006],[-2.426,2.058,.006]],.018)
 rod(acero,-2.421,2.007,.006,.062,.1,.036)
 rod(tinta,-2.421,1.99,.006,.018,.098)
 pole(acero,[-2.77,.89,-.109],[-2.77,.89,.137],.041)
 pole(acero,[-2.75,2.192,.582],[-1.935,2.192,.582],.018)
 for(let i=0;i<7;i++){
  box(i%2?0x61b3b8:0x84cace,-2.683+i*.065,1.169,i%2?.575:.616,.068,1.957,.056)
  for(let k=0;k<2;k++)box(blanco,-2.683+i*.065,.308+k*.102,i%2?.612:.661,.069,.042,.032)
 }
 solid(blanco,-2.591,.513,1.098,.213,.61,.471)
 orb(blanco,-2.372,.294,1.099,.364,.194,.23)
 orb(acero,-2.331,.431,1.099,.217,.015,.138)
 rod(blanco,-2.41,.039,1.099,.27,.15,.188)
 rod(acero,-2.6,.821,1.087,.022,.025)
 solid(cielo,-1.606,.42,-.106,.565,.763,.412)
 orb(blanco,-1.605,.818,-.104,.346,.092,.225)
 orb(acero,-1.605,.881,-.063,.206,.032,.141)
 line(acero,[[-1.615,.88,-.254],[-1.615,1.007,-.254],[-1.615,1.017,-.097]],.017)
 box(blanco,-1.605,1.51,-.253,.589,.687,.064)
 box(0xa6c9d2,-1.605,1.51,-.209,.515,.618,.035)
 pole(acero,[-1.994,1.36,1.528],[-1.384,1.36,1.528],.013)
 box(rojo,-1.725,1.046,1.493,.437,.643,.057)
 for(const y of [.827,.883])box(blanco,-1.725,y,1.459,.437,.025,.014)
 function cama(x,w,c){
  const doble=w>1.3
  // El edredón sobresale del somier. Guiar los pies por las patas reales
  // deja el pasillo continuo entre la puerta y las dos camas pequeñas.
  box(roble,x,.244,-2.104,w-.046,.194,1.686,1)
  wall(x,-2.104,w-.058,1.675,.544)
  for(const s of [-1,1])for(const v of [-1,1])box(ocre,x+s*(w/2-.081),.12,-2.104+.744*v,.094,.239,.094,1)
  box(pino,x,.419,-2.963,w+.066,.767,.081,1)
  box(blanco,x,.396,-2.035,w,.155,1.76)
  for(const s of doble?[-1,1]:[0]){
   orb(marfil,x+s*.351,.541,-2.644,.36,.101,.237)
   orb(blanco,x+s*.351,.553,-2.621,.33,.083,.231)
  }
  box(c,x,.478,-1.769,w+.043,.105,1.251)
  for(const s of [-1,1])box(c,x+(w/2+.011)*s,.393,-1.77,.043,.202,1.252)
  box(c,x,.387,-1.137,w+.063,.196,.049)
  for(let j=0;j<9;j++){
   const z=-2.328+j*.135
   box(blanco,x,.536,z,w+.05,.012,.028)
   for(let s of [-1,1])box(blanco,x+(w/2+.036)*s,.401,z,.008,.207,.026)
  }
  box(cielo,x,.557,-2.243,w+.027,.045,.212)
  for(let k of [-1,1]){
    orb(blanco,x+k*(w*.5-.043),.412,-1.192,.076,.084,.085)
    box(cielo,x+k*.5*w,.493,-2.241,.077,.16,.211,0,0,k*.088)
  }
  orb(blanco,x,.578,-2.153,w*.505,.031,.048)
  box(blanco,x,.582,-2.277,w+.031,.009,.046)
 }
 cama(1.967,1.499,0x217ea1)
 cama(-2.26,.873,0xe35c49)
 cama(-.564,.827,0x1bab9e)
 for(const x of [.841,-1.393]){
  solid(pino,x,.284,-2.705,.527,.533,.426,1)
  box(miel,x,.459,-2.479,.469,.133,.029,1)
  sphereKnob(x,.456,-2.434)
  rod(verdeOsc,x,.55,-2.699,.023,.118)
  rod(bronce,x,.57,-2.698,.28,.015)
  rod(sol,x,.779,-2.698,.19,.164,.081,14)
 }
 function sphereKnob(x,y,z){orb(bronce,x,y,z,.023)}
 function lamina(x,y,z,w,h,flip=false){
  const s=flip?-1:1
  box(ocre,x,y,z,w+.08,h+.08,.042,1)
  box(marfil,x,y,z+s*.026,w+.04,h+.04,.023)
  box(0x78cce7,x,y+h*.17,z+s*.041,w,h*.654,.012)
  orb(0xffc74e,x-w*.309,y+h*.208,z+s*.051,h*.121,h*.121,.007)
  box(0x2698b1,x,y-h*.221,z+s*.041,w,h*.232,.017)
  box(0xf6be71,x,y-h*.418,z+s*.041,w,h*.174,.014)
  const sail=[[0,0],[.151*w,0],[0,.471*h]]
  g.polygon(blanco,pt(x+w*.115,y-.122*h,z+s*.056),sail,.012,.001)
  g.polygon(rojo,pt(x+w*.089,y-.122*h,z+s*.056),[[0,0],[-.093*w,0],[0,.387*h]],.012,.001)
  box(tinta,x+w*.118,y-.178*h,z+s*.062,w*.29,h*.042,.012)
 }
 lamina(1.905,1.573,-2.946,1.116,.652)
 lamina(-1.382,1.573,-2.946,1.116,.652)
 // Cocina y comedor de cuatro plazas, juntos según la planta.
 solid(0xb87348,1.975,.431,-.048,1.727,.813,.561,1)
 box(0xffefd0,1.972,.867,-.041,1.762,.092,.624,1)
 for(let i=0;i<3;i++){
  const x=1.419+i*.563
  box(i===1?verde:verdeLuz,x,.443,.243,.546,.687,.049,1)
  box(0xc3d89c,x,.442,.279,.47,.588,.025,1)
  for(let y of [.167,.684])box(bronce,x+.236,y,.289,.027,.093,.028,1)
  box(0x875531,x,.077,.226,.539,.064,.043,1)
  sphereKnob(x-.163,.638,.313)
  box(miel,x,1.963,-.121,.551,.633,.356,1)
  box(0xe4b374,x,1.967,.072,.46,.571,.056,1)
  sphereKnob(x-.167,1.787,.123)
 }
 box(acero,1.652,.932,-.068,.625,.041,.446)
 box(0x668381,1.652,.954,-.064,.529,.018,.353)
 box(0x91afac,1.652,.965,-.042,.432,.014,.262)
 line(acero,[[1.625,.91,-.259],[1.625,1.146,-.259],[1.625,1.232,-.149],[1.625,1.194,-.083]],.018)
 box(tinta,2.409,.929,-.03,.674,.031,.532)
 for(let s of [-1,1]){
  rod(0x667074,2.406+s*.155,.941,-.087,.019,.136)
  rod(0x32433e,2.406+s*.155,.963,-.087,.008,.09)
  rod(marfil,2.406+s*.155,.949,.159,.036,.034)
 }
 // Cafetera italiana de aluminio.
 rod(acero,2.546,.971,-.079,.115,.091,.053,8)
 rod(0xd6e0df,2.546,1.086,-.079,.134,.069,.099,8)
 rod(acero,2.546,1.219,-.079,.033,.104,.035,8)
 rod(tinta,2.546,1.25,-.079,.021,.027)
 line(tinta,[[2.624,1.209,-.079],[2.697,1.206,-.079],[2.664,1.075,-.079]],.017)
 solid(miel,1.691,.773,1.215,1.492,.086,.713,1)
 for(let s of [-1,1])for(let u of [-1,1]){
  box(ocre,1.69+s*.637,.373,1.216+.286*u,.079,.745,.079,1)
  const x=1.691+s*.399,z=1.216+u*.573
  solid(0x448958,x,.441,z,.406,.064,.371)
  box(verde,x,.707,z+u*.165,.417,.112,.065,1)
  box(verdeLuz,x,.863,z+u*.171,.414,.161,.063,1)
  for(const a of [-1,1])for(const b of [-1,1]){
   const h=b===u?.892:.418
   box(ocre,x+.165*a,h/2,z+.148*b,.043,h,.042,1)
  }
  box(blanco,x,.817,1.216+.173*u,.459,.011,.296)
  box(cielo,x-.17,.826,1.216+.173*u,.039,.005,.299)
  rod(0xe9e1ce,x,.826,1.216+.16*u,.031,.098,.128)
  rod(blanco,x,.854,1.216+.16*u,.008,.104)
 }
 function taza(x,z,c){
  rod(c,x,.826,z,.107,.041,.047)
  rod(0x7c462a,x,.931,z,.004,.039)
  line(c,[[x+.032,.908,z],[x+.079,.882,z],[x+.026,.851,z]],.008)
 }
 taza(1.852,1.419,rojo);taza(1.158,1.018,azul)
 rod(0x28726f,1.715,.818,1.117,.106,.087,.164)
 for(let j=0;j<6;j++){
  const r=j===5?0:.098
  orb([sol,0xf38f22,rojo,0x93af39,sol,rojo][j],1.713+r*cos(j*1.257),j===5?1.014:.937,1.117+r*sin(j*1.257),.066)
 }
 // Reloj, bolsa de playa y toalla a la entrada.
 pole(verdeOsc,[-1.936,1.695,1.719],[-1.936,1.695,1.788],.241)
 pole(marfil,[-1.936,1.695,1.786],[-1.936,1.695,1.798],.212)
 for(let j=0;j<12;j++){
  const a=j*PI/6
  box(tinta,-1.936+sin(a)*.176,1.695+cos(a)*.176,1.812,.013,.028,.012,0,0,0,-a)
 }
 pole(tinta,[-1.936,1.695,1.822],[-1.816,1.789,1.822],.009)
 pole(tinta,[-1.936,1.695,1.821],[-2.034,1.65,1.821],.013)
 orb(rojo,-1.936,1.695,1.824,.019)
 box(ocre,-2.345,.928,1.76,.714,.076,.056,1)
 for(let i=0;i<4;i++)sphereKnob(-2.579+.149*i,.93,1.812)
 box(mar,-2.524,.638,1.8,.294,.614,.066)
 for(let j=0;j<3;j++)box(blanco,-2.525,.391+j*.064,1.837,.296,.026,.016)
 box(0xf2ba62,-1.679,.184,1.951,.536,.363,.291,1)
 for(let z of [1.804,2.102]){
  line(roble,[[-1.861,.306,z],[-1.733,.559,z],[-1.553,.544,z],[-1.498,.307,z]],.014)
  box(0xc57739,-1.679,.087,z,.541,.134,.022)
 }
 // Luz sobre el comedor y pequeños detalles de apoyo.
 rod(roble,1.69,2.136,1.22,.49,.013)
 rod(0xe1623f,1.69,2.015,1.22,.191,.229,.067,20)
 rod(0xffc762,1.69,2.01,1.22,.032,.232)
 orb(0xffe6af,1.69,2.026,1.22,.08)
 for(let s of [-1,1])for(let u of [-1,1]){
  const x=1.691+s*.399,z=1.216+u*.573
  for(const a of [-1,1])for(const b of [-1,1])contacts.push([x+.165*a,z+.148*b,.043,.042,.08,.51])
  contacts.push([1.69+s*.637,1.216+.286*u,.079,.079,.091,.52])
  contacts.push([s*1.978+u*.697,3.112,.122,.344,.086,.51])
 }
 for(let s of [-1,1])contacts.push([s*2.567,3.776,.246,.246,.142,.54])
 sombreado(woodwork,contacts)
 const detail=inside.mesh(woodwork,'Chalé · cocina, dormitorios y baño')
 home.add(detail)
 // Los remates de la segunda hilera aprovechan las mismas posiciones que
 // definen los alojamientos y sus colisiones en el plano.
 const extras=[]
 for(let center=330;center<606;center+=54){
  const corte=grupo()
  let count=0
  for(const [x,z,w,d,a] of cabins){
   if(w!==7.2||d!==6.1||x<center-27||x>=center+27||Math.abs(x-X)<.01)continue
   const at=(u,y,v)=>pt(x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a),-a)
   const light=x>521,accent=(light?[0x609548,0x67934c,0x609056]:[verde,0x56846b,0x5c8e66])[Math.floor(x*.41+z*.73)%3]
   for(const s of [-1,1]){
    corte.polygon(accent,at(0,2.822,s*2.489),[[-3.191,0],[0,.968],[3.191,0]],.09,.002,1)
    corte.box(verdeOsc,at(0,2.865,s*2.539),6.405,.098,.101,1)
    corte.box(verdeOsc,at(0,3.257,s*2.551),.1,.884,.091,1)
    for(const v of [-1,1]){
     corte.box(accent,at(s*1.77,3.388,v*2.987),3.671,.185,.092,1,0,-s*.243)
     corte.box(accent,at(s*3.149,1.411,v*2.48),.17,2.817,.187,1)
     corte.box(accent,at(s*2.091,.742*v+1.538,2.635),1.489,.083,.061,1)
     corte.box(accent,at(s*2.091+.716*v,1.535,2.635),.071,1.491,.061,1)
     corte.box(blanco,at(s*3.257,1.449+.574*v,0),.059,.054,1.842)
     corte.box(blanco,at(s*3.257,1.449,.891*v),.054,1.184,.062)
    }
    corte.box(marfil,at(.231*s,1.492,2.669),.031,.853,.051)
    corte.box(blanco,at(s*3.257,1.449,0),.061,1.18,.059)
    corte.box(s===1?marfil:0xe9b076,at(2.093*s,1.562,2.663),1.369,.034,.052)
    if(!light){
     corte.box(accent,at(s*1.967,.746,3.746),2.019,.091,.092,1)
     corte.box(accent,at(s*1.967,.316,3.746),2.019,.078,.087,1)
     for(let j=0;j<10;j++)corte.box(verdeLuz,at(s*(1.027+j*.189),.531,3.746),.057,.394,.071,1)
    }else{
     for(let j=0;j<7;j++)corte.box(verdeLuz,at(s*2.938,.56,2.719+j*.151),.067,.681,.069,1)
     corte.box(accent,at(s*2.939,.927,3.187),.105,.073,1.127,1)
    }
   }
   for(let j=0;j<14;j++){
    const y=.381+j*.17
    for(const s of [-1,1])corte.box(0xdac6a0,at(3.21*s,y,0),.012,.013,4.846)
   }
   corte.box(blanco,at(0,1.49,2.675),1.039,.042,.053)
   corte.orb(bronce,at(.542,.874,2.677),.042,.042,.052)
   count++
  }
  if(count){
   let mesh=corte.mesh(mat,'Alojamientos · frontones y carpintería')
   scene.add(mesh);extras.push({center,mesh})
  }
 }
 function update(t,dt,camera,p){
  const eye=camera.position
  const dx=eye.x-X,dz=eye.z-Z,r2=dx*dx+dz*dz
  home.visible=r2<37000
  for(const a of extras)a.mesh.visible=(eye.x-a.center)**2+(eye.z-389)**2<47700
  if(!home.visible)return
  detail.visible=r2<2916
  const [x,z]=local(p),[cx,cz]=local(eye)
  const near=zz=>Math.abs(zz-2.69)<2.98
  const open=(Math.abs(x)<1.717&&near(z))||(Math.abs(cx)<1.09&&near(cz))
  doorPivot.rotation.y=T.MathUtils.damp(doorPivot.rotation.y,open?-1.691:0,10,dt)
  if(dt>.52)doorPivot.rotation.y=open?-1.691:0
  if(open&&Math.abs(x)<1.001){
    const seguridad=T.MathUtils.clamp((2.29-Math.abs(z-2.709))*.963,0,1)
    doorPivot.rotation.y=Math.min(doorPivot.rotation.y,-1.691*seguridad)
  }
  techo.visible=!tapaVista(eye,p,X+.461*sin(A),Z+.461*cos(A),-A,6.821,7.991,Y+2.641)
 }
 return {walls,update}
}

// Oclusión suave sobre la tarima, calculada al montar la casita.
function sombreado(material,contacts){
 const size=256,n=size/8,data=new Uint8Array(size*size).fill(255)
 for(const [x,z,w,d,r,opacity] of contacts){
  const u=(x+4)*n,v=(z+3.5)*n,rx=.5*w*n,rz=.5*d*n,sigma=r*n
  const extentX=rx+sigma*2,extentZ=rz+sigma*2
  for(let j=Math.max(0,Math.floor(v-extentZ));j<Math.min(size,v+extentZ);j++){
   const dz=Math.max(0,Math.abs(j+.5-v)-rz)
   for(let i=Math.max(0,Math.floor(u-extentX));i<Math.min(size,u+extentX);i++){
    const dx=Math.max(0,Math.abs(i+.5-u)-rx)
    data[j*size+i]*=1-opacity*Math.exp(-(dx*dx+dz*dz)/(sigma*sigma))
   }
  }
 }
 const tex=new T.DataTexture(data,size,size,T.RedFormat)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 const compile=material.onBeforeCompile
 material.onBeforeCompile=s=>{
  compile(s)
  s.uniforms.sombra={value:tex}
  s.fragmentShader='uniform sampler2D sombra;\n'+s.fragmentShader.replace('diffuseColor.rgb*=light;',`
   float altura=sitio.y;
   float ao=texture2D(sombra,(sitio.xz+vec2(4.,3.5))*.125).r;
   float paredes=min(2.824-abs(sitio.x),min(3.018+sitio.z,2.669-sitio.z));
   float borde=1.-smoothstep(.0,.423,abs(paredes));
   float piso=1.-smoothstep(.027,.382,altura);
   float luz=1.-.218*borde*(1.-smoothstep(.0,.78,altura));
   luz*=mix(1.,ao,piso);
   if(sitio.z<2.66){
    luz*=1.-.215*smoothstep(1.76,2.57,altura);
    float entra=1.-smoothstep(.08,1.61,length(vec2(sitio.x,sitio.z-2.45)));
    luz+=entra*.31*(1.-smoothstep(.01,.83,altura));
    luz+=.105*(1.-smoothstep(.53,1.92,length(sitio-vec3(1.69,2.06,1.22))));
    luz*=1.-.12*(1.-smoothstep(.02,.24,abs(sitio.z+.38)));
   }
   diffuseColor.rgb*=light*clamp(luz,.29,1.26);
  `)
 }
}
