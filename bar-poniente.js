import * as T from 'three'
import {mesasBar,taburetesBar} from './mostrador.js'
import {mesasAzules,rotularSillas} from './terraza-poniente.js'

const {PI,cos,sin}=Math,H=PI/2
const cal='#fff5df',alba='#fffcf0',baldosa='#e79221',miel='#d29351',roble='#ac6637',cobre='#d38d48'
const tinta='#163448',noche='#262e35',acero='#b7c8c9',gris='#677473',luz='#fff1a7',yema='#ffc243',rojo='#c33830',verde='#61903f',azul='#1f5390'
const plata='#e3e3da',cromo='#788789',choco='#683c2d',laton='#dea44d',oscuro='#41291f',mar='#126f7a'
const asa=new T.TorusGeometry(.466,.095,5,12)
const pantalla=new T.CylinderGeometry(.294,.491,1,16,1,true)
const bolsa=new T.CylinderGeometry(.423,.49,1,6)

// Las proporciones se estiman desde el hueco de la foto 185, mirando a la
// barra. El cerramiento y el retorno en L son independientes del comedor.
export function terrazaBar(parent,{taller,rotulos,pavimento,vidrio,brillo,maceta,botella,tono,campana,copa,tazon}){
 rotularSillas(parent)
 const t=taller(parent),{caja:b,red,poner,bola,tubo}=t,r=rotulos(parent)
 const cristal=taller(parent),l=taller(parent)
 function taza(x,y,z,k=1){
  red(cal,x,y+.009*k,z,.175*k,.018*k)
  poner(tazon,alba,x,y+.063*k,z,.114*k,.097*k,.114*k)
  red(choco,x,y+.11*k,z,.088*k,.005*k)
  poner(asa,alba,x+.057*k,y+.07*k,z,.054*k,.058*k,.056*k)
 }
 function refresco(x,y,z,k=1,c='#dc692e'){
  poner(copa,c,x,y+.101*k,z,.111*k,.199*k,.111*k)
  red(cal,x,y+.207*k,z,.119*k,.019*k)
  red(rojo,x,y+.277*k,z,.012*k,.134*k,.012*k,0,0,.187)
  red(cal,x,y+.087*k,z,.105*k,.023*k)
 }
 pavimento(t,245.05,389.03,18.86,7.48,.128,['#885a41','#82523b','#82563d','#845339'])
 b('#d49123',245.05,1.926,385.427,18.93,3.76,.184)
 // Azulejo amarillo de la pared, con una junta fina entre piezas.
 for(let i=0;i<58;i++)for(let j=0;j<10;j++)
  b(tono(['#feb42b','#ffb82c','#ffb32a','#fab22a']),235.816+i*.324,1.174+.251*j,385.535,.32,.247,.037)
 for(const x of [235.65,254.45])b(cal,x,1.92,389,.161,3.83,7.45)
 b('#c8784a',245.05,3.889,389,19.2,.226,7.68)
 b(cal,245.05,3.724,389,19.22,.13,7.72)
 for(let j=0;j<17;j++){
  const z=385.481+j*.439
  b('#713d2d',245.05,3.63,z,18.78,.061,.421)
  b('#fbefce',245.05,3.554,z,18.78,.136,.226)
 }
 for(let j=0;j<8;j++){
  const x=236.342+j*2.489
  b(cal,x,3.406,388.94,.104,.167,7.346)
  b('#796550',x+.033,3.301,388.94,.043,.053,7.345)
 }
 for(const z of [386.96,389.34,391.87]){
  b('#746555',245.05,3.26,z,18.731,.041,.039)
  for(let i=0;i<8;i++){
   const x=236.58+2.42*i+(z>389.4?.14:0),y=2.537+.053*cos(i*3+z)
   red(gris,x,3.212,z,.105,.112)
   red(noche,x,(3.21+y)/2,z,.014,3.21-y)
   red('#888876',x,y+.161,z,.148,.115)
   poner(campana,'#a5a58e',x,y+.068,z,.247,.21,.247)
   poner(pantalla,'#a3a38c',x,y-.031,z,.419,.197,.419)
   red(gris,x,y-.133,z,.417,.027)
   l.red('#fff4bb',x,y-.148,z,.388,.013)
   l.bola('#fff5cc',x,y-.159,z,.088,.05,.088)
  }
 }
 // Fijos de cristal y correderas recogidas. Se puede cruzar todo el vano central.
 const montantes=[235.65,237.86,240.07,241.655,243.24,246.86,248.615,250.37,252.42,254.45]
 for(let i=0;i<montantes.length;i++){
  const x=montantes[i],ant=montantes[i-1]
  b(alba,x,1.856,392.67,.097,3.56,.126)
  if(i===0||i===5)continue
  cristal.caja('#a3ced4',(x+ant)/2,1.581,392.666,x-ant-.083,2.877,.026)
  b(plata,(x+ant)/2,.217,392.67,x-ant,.151,.113)
  b(cal,(x+ant)/2,3.02,392.67,x-ant,.092,.146)
  b('#d6d7c6',(x+ant)/2,2.94,392.67,x-ant,.023,.09)
 }
 for(let s of [-1,1]){
  const x=245.05+1.886*s
  b(alba,x,1.59,392.786,.131,2.93,.105)
  b(cromo,x+s*.023,1.36,392.894,.039,.41,.054)
  for(let k of [-1,1])b(gris,x+s*.023,1.36+k*.195,392.86,.049,.043,.093)
  red(azul,x+s*.429,1.42,392.72,.265,.012,.265,0,H)
  red(alba,x+s*.429,1.42,392.73,.227,.012,.227,0,H)
  b(azul,x+s*.429,1.42,392.743,.115,.043,.01)
  b(azul,x+s*.471,1.449,392.743,.084,.032,.01,0,0,-s*.61)
  b(azul,x+s*.471,1.391,392.743,.084,.032,.01,0,0,s*.61)
 }
 b(acero,245.05,.132,392.662,3.65,.025,.281)
 b(cal,245.05,3.42,392.75,19.14,.654,.278)
 b('#923f31',245.05,3.728,392.898,19.17,.063,.078)
 b('#225778',245.05,3.157,392.902,19.14,.045,.041)
 r.placa(245.05,3.421,392.901,2.063,.481,0,'B A R',cal,'#20446b')
 for(let x of [244.37,245.73])b('#bb5236',x,3.414,392.916,.29,.041,.013)
 for(const x of [237.96,242.66,246.37,251.087]){
  const central=x===246.37,z=central?389.07:387.877
  b(cal,x,1.81,z,.196,3.362,.196)
  if(central){
   b('#7b392d',x,1.038,z,.318,1.82,.316)
   for(let j=0;j<10;j++)b(j%3?'#7e3e34':'#854439',x,.221+j*.179,z+.16,.308,.174,.011)
   b(choco,x,1.954,z,.344,.056,.346)
   r.cartel(x,1.677,z+.174,.214,.391,0,112,192,(c,w,h)=>{
    c.fillStyle=cal;c.fillRect(0,0,w,h);c.fillStyle=rojo;c.fillRect(11,14,90,8)
    c.fillStyle=gris;for(let j=0;j<15;j++){c.fillRect(10,32+j*10,52+12*cos(j*2.3),3);c.fillRect(83,32+j*10,18,3)}
   })
  }
 }
 t.unir('Poniente · azulejos, cristalera y techo')
 // Barra de madera con zócalo retranqueado, perfil metálico y reposapiés.
 b(roble,245.04,.659,387.953,18.69,1.025,.647)
 b('#a39475',245.05,.224,388.208,18.661,.193,.144)
 b(acero,245.05,1.164,387.953,18.851,.105,.824)
 b('#f1efdc',245.05,1.215,387.956,18.846,.021,.822)
 for(let j=0;j<105;j++)b(tono(['#e4aa59','#da9a53','#dfa051','#e3a65c']),235.79+j*.177,.701,388.282,.173,.811,.046)
 b('#855138',245,1.011,388.318,18.69,.035,.037)
 b(gris,245,.267,388.451,18.69,.043,.044)
 for(let i=0;i<14;i++)red(noche,236.05+i*1.323,.266,388.358,.036,.201,.036,0,H)
 b(roble,253.947,.65,389.79,.843,1.041,3.093)
 b(acero,253.947,1.163,389.834,.967,.105,3.044)
 b(plata,253.947,1.215,389.865,.962,.021,3.001)
 for(let j=0;j<17;j++)b(tono([miel,'#e4aa59','#dfa051']),253.491,.699,388.433+j*.176,.073,.807,.172)
 b(gris,253.33,.267,389.812,.043,.043,2.787)
 for(const x of taburetesBar){
  red(noche,x,.908,388.89,.423,.064)
  red('#403533',x,.946,388.89,.403,.024)
  for(let s of [-1,1]){
   for(let u of [-1,1])tubo(noche,[x+s*.186,.13,388.89+u*.181],[x+s*.141,.88,388.89+u*.143],.036)
   tubo(noche,[x+s*.148,.847,389.04],[x+s*.204,1.134,389.052],.028)
  }
  tubo(noche,[x-.221,1.139,389.053],[x+.221,1.139,389.053],.033)
  poner(asa,gris,x,.423,388.89,.452,.452,.103,0,H)
 }
 for(const x of mesasBar){
  b(noche,x,.872,390.74,1.371,.053,.846)
  b('#ac8260',x,.904,390.74,1.332,.029,.824)
  for(const s of [-1,1])for(const j of [-1,1]){
   b(noche,x+s*.594,.48,390.74+j*.327,.048,.783,.048)
   const u=x+s*.309,z=390.74+j*.737
   b(noche,u,.573,z,.412,.068,.418)
   for(let a of [-1,1])for(let q of [-1,1])tubo(noche,[u+.193*a,.127,z+.179*q],[u+.159*a,.551,z+.16*q])
   for(let a=-2;a<=2;a++)tubo(noche,[u+.077*a,.59,z+.166*j],[u+.097*a,1.011,z+.206*j],.021)
   for(let y of [.845,1.005])b(noche,u,y,z+.204*j,.509,.03,.044)
  }
  taza(x+.29,.923,390.63)
  refresco(x-.317,.923,390.802,1.08)
 }
 t.unir('Poniente · barra en L y mobiliario de hierro')
 // Estantes frente a paños de espejo facetados. El reflejo simplificado
 // sugiere la luz de la terraza sin volver a dibujar el mundo por cada cristal.
 // Tarima del personal y cartel de los granizados en el lateral.
 b('#72543b',245.05,.233,386.985,18.48,.218,1.14)
 for(let s of [-1,1]){
  const x=245.05+s*9.293,z=s>0?389.674:389.851
  b(choco,x,2.284,z,.094,1.622,2.136)
  r.cartel(x-.049*s,2.284,z,2.034,1.53,-s*H,420,316,(c,w,h)=>{
   c.fillStyle=s>0?'#216779':'#cf562c';c.fillRect(0,0,w,h)
   c.strokeStyle=cal;c.lineWidth=4;c.strokeRect(10,10,w-20,h-20)
   c.fillStyle=cal;c.font='italic bold 52px Georgia, serif';c.textAlign='center'
   c.fillText(s>0?'Granizados':'Helados',210,72,365)
   c.fillStyle='#ffcf58';c.beginPath();c.arc(210,179,93,0,PI*2);c.fill()
   for(let j=0;j<3;j++){
    c.save();c.translate(210+(j-1)*76,189);c.rotate((j-1)*.233)
    c.fillStyle=cal
    if(s>0){c.fillRect(-28,-39,56,94);c.fillRect(1,-81,7,43)}
    else{c.fillRect(-7,-6,14,81);c.beginPath();c.arc(0,-29,33,0,PI*2);c.fill();c.fillRect(-33,-29,66,61)}
    c.fillStyle=['#e05b37','#97b539','#ff9333'][j];c.fillRect(-24,-32,48,s>0?82:59)
    c.restore()
   }
  })
 }
 b('#7e4c34',245.03,.633,385.996,18.55,1.012,.817)
 b(acero,245.03,1.137,385.997,18.65,.068,.883)
 for(let i=0;i<20;i++){
  const x=236.182+i*.93
  b('#e1d5bc',x,.669,386.408,.913,.862,.046)
  b(gris,x,.935,386.452,.238,.035,.038)
 }
 for(const x of [242.978,248.486,252.301]){
  b(choco,x,1.957,385.605,3.221,.985,.068)
  b('#a0b7bc',x,1.954,385.657,3.157,.899,.058)
  b('#ddd5ae',x,1.729,385.697,3.142,.322,.036)
  for(const s of [-1,1]){
   b('#deeee6',x+s*.569,2.053,385.69,.795,.629,.03)
   b('#98cbd4',x+s*.569,1.863,385.709,.797,.097,.012)
   b('#f9efcc',x+s*.569,2.273,385.711,.791,.028,.021)
   b('#e6f4f1',x+s*1.173,2.064,385.721,.093,.706,.013,0,0,-.489)
   b(laton,x+s*.996,2.031,385.724,.039,.693,.034)
  }
  b('#d19b54',x,2.423,385.839,3.268,.065,.445)
  b('#8f5536',x,1.513,385.839,3.268,.069,.486)
 }
 for(let x of [240.85,245.817,250.404,253.422]){
  for(let y of [1.451,1.996]){
   b(choco,x,y,385.856,1.633,.045,.477)
   for(let j=0;j<9;j++)botella(t,x-.699+.173*j,y+.023,385.92,.76+.446*Math.abs(cos(x*3+j*1.621+y)),tono(['#497551','#5e352c','#ac5823',mar,'#c7ab61','#698868']))
  }
 }
 for(const x of [242.962,248.485,252.29])for(let i=0;i<10;i++){
  if(i===4||i===5)continue
  if(i%3===0)botella(t,x-1.368+.296*i,1.55,385.915,.866,tono([verde,'#856330',mar]))
  else{
   const u=x-1.362+.296*i
   red(plata,u,1.561,385.888,.084,.013)
   red(acero,u,1.612,385.888,.014,.1)
   poner(copa,'#e1eadc',u,1.704,385.888,.114,.126,.112)
  }
 }
 // Fotos enmarcadas y reloj de pared en la franja amarilla.
 for(let i=0;i<7;i++){
  const x=241.014+i*1.998
  b(choco,x,2.881,385.584,.559,.673,.078)
  b(laton,x,2.881,385.63,.495,.612,.018)
  r.cartel(x,2.881,385.648,.459,.581,0,106,134,(c,w,h)=>{
   c.fillStyle='#ffedcd';c.fillRect(0,0,w,h)
   c.fillStyle=['#7cabc2','#e1aa51','#659ea3','#d47e51'][i%4];c.fillRect(6,6,w-12,h-12)
   c.fillStyle='#ffe695';c.beginPath();c.arc(31+6*i,39,16,0,PI*2);c.fill()
   c.fillStyle='#236a7a';c.fillRect(6,87,w-12,41)
   c.fillStyle=alba;c.beginPath();c.moveTo(44,34);c.lineTo(44,88);c.lineTo(12,86);c.fill()
   c.fillStyle='#b8482f';c.beginPath();c.moveTo(49,57);c.lineTo(49,87);c.lineTo(77,87);c.fill()
   c.fillStyle=oscuro;c.fillRect(23,91,62,7)
   c.fillStyle=cal;for(let j=0;j<4;j++)c.fillRect(12+j*18,106+j%2*4,11,2)
  })
 }
 const reloj=246.038
 red(choco,reloj,2.828,385.62,.451,.1,.451,0,H)
 red(cal,reloj,2.828,385.676,.388,.029,.388,0,H)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  b(choco,reloj+.164*sin(a),2.828+.164*cos(a),385.694,.013,.043,.012,0,0,-a)
 }
 for(const [a,d] of [[-.7,.127],[1.68,.168]])tubo(oscuro,[reloj,2.828,385.705],[reloj+d*sin(a),2.828+d*cos(a),385.705],.022)
 t.unir('Poniente · botellero y espejos')
 // Cafetera de varios grupos, tazas sobre la zona caliente, molino y mandos.
 const cx=245.705
 b(noche,cx,1.224,386,1.582,.102,.755)
 b(acero,cx,1.581,385.862,1.529,.654,.436)
 b('#d5d9c9',cx,1.823,386.194,1.567,.247,.347)
 b('#4a5355',cx,1.781,386.379,1.501,.072,.036)
 b('#3f5054',cx,1.309,386.17,1.426,.052,.379)
 for(let j=0;j<21;j++)b(acero,cx-.69+j*.069,1.342,386.198,.039,.018,.349)
 for(const s of [-1,1]){
  b(gris,cx+.746*s,1.555,386.201,.065,.683,.39)
  tubo(acero,[cx+s*.641,1.769,386.341],[cx+s*.693,1.437,386.519],.028)
  red('#243639',cx+s*.687,1.894,386.378,.082,.046,.082,0,H)
 }
 for(let j=0;j<4;j++){
  const x=cx-.481+.318*j
  for(let h of [1.954,2.076])taza(x,h,386.09,1.076)
  red(noche,x,1.658,386.257,.137,.113)
  red(acero,x,1.613,386.263,.113,.039)
  tubo(noche,[x,1.647,386.29],[x-.066,1.619,386.643],.056)
  for(let k=-1;k<=1;k++)b(k?alba:'#d6462a',x+.051*k,1.784,386.406,.035,.025,.02)
  if(j%2)taza(x,1.35,386.245,1.09)
 }
 red(noche,246.879,1.451,386.187,.344,.568)
 red(acero,246.879,1.708,386.187,.373,.12)
 poner(tazon,'#5d3523',246.879,1.94,386.187,.443,.361,.443)
 red(noche,246.879,2.128,386.187,.464,.033)
 // Surtidores, escurridor y caja con teclas.
 b(gris,243.413,1.233,387.9,.749,.018,.457)
 for(let j=0;j<12;j++)b(plata,243.081+.06*j,1.245,387.877,.026,.008,.332)
 for(const x of [243.232,243.593]){
  red(laton,x,1.465,387.769,.059,.479)
  red(acero,x,1.707,387.904,.044,.295,.044,0,H)
  red(noche,x,1.851,387.917,.042,.209)
  red(rojo,x,1.916,387.924,.116,.07,.116,0,H)
  red(cal,x,1.916,387.966,.078,.024,.078,0,H)
  red(gris,x,1.638,388.035,.037,.164)
 }
 b(noche,247.365,1.29,387.843,.624,.121,.501)
 b('#dedac6',247.365,1.418,387.883,.604,.22,.441,0,-.168)
 b(noche,247.365,1.583,388.046,.549,.145,.116)
 r.placa(247.365,1.584,388.107,.436,.091,0,'0,00','#162a29','#9bf5bb')
 for(let j=0;j<6;j++)for(let k=0;k<4;k++)b(k===2&&j===5?rojo:gris,247.16+j*.077,1.529+k*.009,387.711+k*.062,.052,.021,.049)
 // Granizadoras y dispensador de zumo bajo la campana de recogida.
 for(const [x,c] of [[240.129,'#ab3a4b'],[240.56,'#de9443'],[240.991,'#a8b543']]){
  b(noche,x,1.237,386.126,.396,.13,.442)
  b(acero,x,1.488,386.031,.382,.387,.212)
  b(c,x,1.923,386.083,.371,.507,.342)
  b('#f5e1b5',x,2.161,386.082,.372,.059,.341)
  b('#b03c35',x,2.224,386.094,.401,.076,.404)
  b('#f7cfad',x-.115,1.944,386.261,.026,.411,.013)
  red(noche,x,1.654,386.308,.061,.215,.061,0,H)
  b(acero,x,1.731,386.428,.046,.202,.042,0,-.33)
 }
 for(const x of [236.641,237.783,238.925]){
  b(choco,x,1.321,385.704,1.116,2.032,.22)
  for(let j=0;j<4;j++){
   b('#e9c577',x,.637+.43*j,385.97,1.13,.061,.486)
   for(let i=-1;i<=1;i++){
    const u=x+.344*i,y=.86+j*.43
    poner(bolsa,tono([rojo,yema,'#2f8581','#a7b83a']),u,y,386.048,.334,.376,.143,.12*i)
    b(cal,u,y+.063,386.119,.17,.066,.007)
    b('#efc472',u,y-.18,386.047,.31,.033,.162)
   }
  }
 }
 b(cal,239.117,2.814,386.501,3.577,1.066,1.335)
 for(const s of [-1,1])b(cal,239.117+s*1.872,2.809,386.505,.294,1.096,1.341,0,0,s*.276)
 b(acero,239.117,2.278,386.53,4.366,.063,1.38)
 r.cartel(239.117,3.029,387.186,3.244,.474,0,528,82,(c,w,h)=>{
  c.fillStyle=cal;c.fillRect(0,0,w,h);c.fillStyle='#922e2a';c.textAlign='center'
  c.font='bold 67px Georgia, serif';c.fillText('TAKE   AWAY',w/2,64,w*.98)
 })
 t.unir('Poniente · cafetera, caja y recogida')

 // Vitrina con frente inclinado, bocadillos abiertos y bandejas de tapas.
 const x0=251.911
 b('#dcc9a2',x0,1.292,387.921,2.822,.131,.732)
 b(rojo,x0,1.791,387.817,2.818,.095,.559)
 for(const s of [-1,1]){
  const x=x0+s*1.382
  b(acero,x,1.549,387.811,.051,.435,.514)
  tubo(acero,[x,1.341,388.26],[x,1.776,388.068],.04)
 }
 cristal.caja('#a6e2eb',x0,1.551,388.167,2.734,.461,.018,0,-.415)
 l.caja('#fff2bc',x0,1.726,388.043,2.712,.035,.038)
 for(let j=0;j<5;j++){
  const x=x0+(j-2)*.522
  b(alba,x,1.378,387.895,.476,.038,.484)
  for(let k=0;k<3;k++){
   const z=387.765+.137*k
   if(j===0||j===3){
    bola('#eaaa45',x,1.456,z,.401,.086,.129)
    b(verde,x,1.485,z,.335,.027,.125)
    b('#bd5840',x,1.51,z,.332,.027,.143)
    bola('#ffcd75',x,1.543,z,.415,.088,.137)
    for(let i=-1;i<=1;i++)b(cal,x+i*.076,1.58,z,.016,.009,.067,.37)
   }else for(let i=-1;i<=1;i++)
    bola(j===1?'#bd7735':j===2?'#e7b052':'#88943c',x+i*.124,1.46,z,.121,.113,.1,.325*k)
  }
 }
 for(const x of [236.32,241.68,248.77,250.026]){
  b('#8c2731',x,1.363,388.022,.214,.267,.172)
  b(acero,x,1.38,388.113,.211,.152,.012)
  b(noche,x,1.397,388.124,.137,.033,.011)
  b(alba,x,1.43,388.135,.121,.069,.009,0,-.21)
  taza(x+.29,1.226,387.953)
 }
 for(let i=0;i<3;i++)refresco(239.174+.154*i,1.227,387.949,1.1,[rojo,yema,'#e29434'][i])
 poner(copa,azul,252.91,.411,388.862,.547,.569,.547)
 red(noche,252.91,.692,388.862,.574,.062)
 red(cal,252.91,.417,389.113,.226,.02,.226,0,H)
 maceta(t,236.065,.128,391.764,.78)
 maceta(t,253.835,.128,391.872,.93)
 t.unir('Poniente · vitrina y tapas')
 for(const [i,[x,z]] of mesasAzules.entries()){
  if(i===0)continue // La partida de cartas ocupa la mesa junto a la plaza.
  if(i%3===0)taza(x+.266,.967,z-.184,1.14)
  if(i%2)refresco(x-.277,.965,z+.225,1.07,i%3?rojo:'#d2a12b')
  if(i%4===2||i===7)botella(t,x-.281,.965,z-.207,.78,verde)
  if(i%2===0){
   b('#e9dcba',x+.179,.969,z+.211,.19,.012,.233,.28)
   b('#faf1d6',x+.171,.98,z+.215,.18,.01,.217,.22)
  }
  if(i%4===1){
   red(cal,x+.186,.983,z-.132,.37,.025)
   for(let j=0;j<8;j++)bola(j%2?'#edb657':'#e89e46',x+.185+.102*sin(3*j),1.024+.016*j,z-.142+.072*cos(j),.13,.027,.079,j,.12*j)
  }
 }
 t.unir('Poniente · sobre las mesas de la terraza')
 l.unir('Poniente · lámparas',brillo)
 cristal.unir('Poniente · hojas de cristal',vidrio)
 r.terminar()
}
