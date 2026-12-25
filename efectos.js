import {duracionViva,volumenVivo,tocarVivo} from './vivo/sonidos.js'
import {VOCES,cantar,tararear} from './vocales.js'
// La voz de quien juega: la de Anahí o la que se haya elegido.
let suya='vozAnahi'
import {cancion} from './remojo.js'
import {escala} from './melodia.js'
import {cota} from './relieve.js'
// La Ballena Alegre · objetos, movimiento y pequeños motivos de Anahí.
// Cada contacto combina resonancias, aire y granos en un búfer estéreo.
// No hay muestras importadas, temporizadores de JS ni trabajo por muestra
// en el hilo de audio. La caché conserva sólo las variaciones usadas.
const {sin,PI,min,max,abs,exp,sqrt,tan,round}=Math
const SR=24000,TAB=8192,onda=new Float32Array(TAB+1)
for(let i=0;i<=TAB;i++)onda[i]=sin(2*PI*i/TAB)
const sat=x=>min(1,max(0,x)),nota=n=>440*2**((n-69)/12)
const segundos={
 cocheLlega:4.9,cocheVa:3.3,claxon:.78,freno:.62,
 aceroBolas:.53,grava:.46,raqueta:.35,boteTenis:.26,
 merienda:1.5,nudillos:1.24,
 vozMar:.32,vozAnahi:.32,vozJan:.32,vozNoa:.32,vozVecino:.32,cima:.54,aliento:.64,
 chancla:.39,mojado:.41,mochila:.33,carrete:.26,pandereta:.34,palmas:.33,
 bandeja:1.7,cucharas:.42,step:.39,land:.56,skid:.46,stroke:.67,jump:.52,glide:1.04,sail:2.08,fold:.42,
 stamp:1.05,win:2.85,talk:.91,open:.71,close:.39,tap:.22,pic:.49,bell:2.43,
 arcade:1.24,ding:.58,atm:1.62,gate:1.39,door:1.06,wardrobe:.93,
 poste:1.72,slide:1.52,poolslide:3.52,splash:1.66,ladder:1.11,water:1.83,
 pizza:3.71,lavacoches:3.9,shower:3.52,spa:4.19,laundry:3.76,drink:1.97,meal:1.65,
 wave:.85,ice:1.32,seat:.93,ball:2.02,prize:1.14,shell:1.23,pinecone:1.11,
 pulsador:.31,brota:.66,junta:1.12,sorbo:.41,alivio:.78,sacudir:.62,cierre:.86,secar:.40,goteo:.52,
 llave:.44,llaveCierra:.40,mana:.72,mojar:.84,vuelca:.36,perla:.21,pastilla:.27,posa:.27,frota:.38,aclara:.92,traga:1.72,
 inspira:.42,soplo:1.0,suelta:.24,plop:.21,guapa:.58,
 tuberia:.46,rocia:.92,fria:.46,gusto:.74,chapotea:.52,estira:.34,plas:.22,escurre:1.15,sacudon:1.06,canta:3.25,resbala:.40,toque:.36,caza:.62,
 papel:.30,rasga:.34,pliega:.24,tachan:.78,plip:.26,cadena:.62,clonc:.60,descarga:4.6,pies:.30,glup:.62,firmes:.24,pito:.98,risa:.72,
 pinaCoge:.42,pinaSacude:.3,pinaCae:.36,pinonToc:.16,pinonCrac:.34,pinonChafa:.34,pinonAire:.16,pinonCome:.44,
 placa:.17,chapa:.42,broche:.41,cremallera:.72,plegar:.64,cuerda:.88,llaves:.84,climb:.39,spring:.57,swing:.92
}
const materiales=['asfalto','placa','madera','tierra','pinaza','arena','agua','metal','hierba','cesped']
const musica=new Set(['stamp','win','talk','open','close','tap','arcade','ding','wave','prize','shell','pinecone','jump'])
const largos=new Set(['cocheLlega','cocheVa','poste','pizza','lavacoches','shower','poolslide','spa','laundry'])
const pasos=new Set(['step','mojado','chancla','skid','land','climb'])
const impacto={cocheLlega:.13,cocheVa:.14,claxon:.12,freno:.09,pizza:.203,mojado:.192,chancla:.177,cima:.121,aliento:.097,mochila:.073,carrete:.113,pandereta:.168,palmas:.152,
 pulsador:.112,brota:.150,junta:.128,sorbo:.166,alivio:.084,sacudir:.132,cierre:.146,secar:.086,goteo:.094,
 llave:.100,llaveCierra:.104,mana:.146,mojar:.118,vuelca:.108,perla:.118,pastilla:.112,posa:.120,frota:.104,aclara:.120,traga:.132,
 inspira:.080,soplo:.104,suelta:.122,plop:.128,guapa:.066,
 tuberia:.104,rocia:.150,fria:.094,gusto:.082,chapotea:.128,estira:.086,plas:.146,escurre:.122,sacudon:.142,canta:.128,resbala:.104,toque:.112,caza:.120,
 papel:.092,rasga:.104,pliega:.096,tachan:.100,plip:.112,cadena:.096,clonc:.150,descarga:.158,pies:.104,glup:.168,firmes:.112,pito:.082,risa:.110,
 vozAnahi:.136,vozMar:.13,vozNoa:.164,vozJan:.141,vozVecino:.134,step:.16,land:.303,skid:.258,climb:.157,stroke:.266,spring:.257,swing:.257,placa:.085,chapa:.15,sail:.261,tap:.259,ding:.273,fold:.26,close:.26}
export const haySonido=id=>Object.hasOwn(segundos,id)||!!duracionViva(id)
export function sintetiza(ctx,id,variante,suelo,pie){
 const n=Math.ceil((segundos[id]??duracionViva(id))*SR)
 const audio=ctx.createBuffer(2,n,SR),L=audio.getChannelData(0),R=audio.getChannelData(1)
 let semilla=67877+1134*variante+(pie?33:2)
 for(let i=0;i<id.length;i++)semilla=Math.imul(semilla+id.charCodeAt(i),607)
 function azar(){
  semilla^=semilla<<13;semilla^=semilla>>>17;semilla^=semilla<<5
  return (semilla>>>0)/4294967296
 }
 const r=(a,b)=>a+(b-a)*azar()
 // Un modo resonante se atenúa exponencialmente. El ataque, el barrido
 // de afinación y la vibración son independientes para cada parcial.
 function tono(t,ini,fin,dur,vol,pan=0,ataque=.003,cola=6,curva=2,vib=0,hz=6){
  const pos=Math.floor(t*SR),k=min(n-pos,Math.ceil(dur*SR))
  if(k<3)return
  const atk=min(k*.85,max(3,ataque*SR)),finRampa=min(k*.19,SR*.022),at=1/atk
  const env=exp(-cola/(k-atk)),a=TAB/SR,base=fin*a,df=(ini-fin)*a
  const gL=vol*sqrt(1-pan),gR=vol*sqrt(1+pan),v=hz*a
  let nivel=1,fase=0
  for(let i=0;i<k;i++){
   const j=fase|0,u=1-i/k
   let y=onda[j]+(onda[j+1]-onda[j])*(fase-j)
   y*=i<atk?i*at*(2-i*at):(nivel*=env)
   if(k-i<finRampa)y*=(k-i)/finRampa
   L[pos+i]+=y*gL;R[pos+i]+=y*gR
   let f=base+df*(curva===1?u:curva===2?u*u:u*u*u*u)
   if(vib)f*=1+vib*onda[(i*v)&(TAB-1)]
   fase+=f
   if(fase>=TAB)fase-=TAB
  }
 }
 // Filtro de estado variable de dos polos. La frecuencia y la intensidad
 // de la fricción se interpolan en bloques cortos, también en los granos.
 function aire(t,ini,fin,dur,vol,pan=0,Q=.82,ataque=.007,cola=4.4,pulso=0){
  const pos=Math.floor(t*SR),k=min(n-pos,Math.ceil(dur*SR))
  if(k<3)return
  const atk=min(k*.85,max(3,ataque*SR)),finRampa=min(k*.21,SR*.079)
  const env=exp(-cola/(k-atk)),q=1/Q,gL=vol*sqrt(1-pan),gR=vol*sqrt(1+pan)
  let nivel=1,z1=0,z2=0,y=0
  for(let j=0;j<k;j+=64){
   const f=ini+(fin-ini)*j/k,g=tan(PI*f/SR)
   const a=1/(1+g*(g+q)),b=g*a,c=g*b,gan=.52*sqrt((1+g*g)/(g*Q))
   const golpe=pulso?1+.19*sin(2*PI*pulso*j/SR)+.063*sin(PI*pulso*j/SR):1
   const hasta=min(k,j+64)
   for(let i=j;i<hasta;i++){
    const v=2*azar()-1-z2,band=a*z1+b*v,low=z2+b*z1+c*v
    z1=2*band-z1;z2=2*low-z2
    let amp=i<atk?i/atk:(nivel*=env)
    if(k-i<finRampa)amp*=(k-i)/finRampa
    y+=.73*(band*gan*amp*golpe-y)
    L[pos+i]+=y*gL;R[pos+i]+=y*gR
   }
  }
 }
 function granos(t,dur,num,f,g,p=0){
  for(let i=0;i<num;i++){
   const u=azar(),v=u*u
   aire(t+v*dur,r(.51,1.52)*f,f*.56,r(.008,.048),g*r(.32,1)*(1-.52*v),p+r(-.17,.17),r(.7,3),.0014,5)
  }
 }
 function golpe(t,f,g,p=0,tam=1){
  tono(t,f*1.52,f*.75,.111*tam,.78*g,p,.002,6,4)
  aire(t,922,247,.084*tam,.432*g,p,1.64,.001,5)
  tono(t,f*2.7,f*2.04,.048*tam,.24*g,p,.0016,7,4)
  aire(t,1630,430,.058*tam,.47*g,p,1,.001,5)
 }
 function madera(t,f,g,p=0){
  // Caja hueca y dos reflejos cortos de los paneles de madera.
  aire(t,434,138,.169,g*.82,p,1.43,.0018,6)
  aire(t+.002,1406,543,.089,g*.56,p,.81,.0011,5)
  tono(t,f*1.14,f,.174,.67*g,p,.0016,7)
  tono(t+.005,f*2.381,f*2.365,.143,.38*g,p,.0017,6)
  tono(t+.003,f*4.74,f*4.18,.086,.117*g,p,.002,6)
  granos(t+.004,.049,8,1980,.27*g,p)
 }
 function pestillo(t,g,p=0){
  const f=r(871,1237)
  aire(t,2350,944,.063,.76*g,p,1.2,.0012,5)
  aire(t+.002,822,507,.086,.67*g,p,1.21,.0021,4.7)
  tono(t,f*1.19,f,.074,g*.41,p,.001,8,4)
  tono(t+.001,2.47*f,2.32*f,.129,g*.215,-p,.0018,6)
  tono(t+.003,3.61*f,3.66*f,.109,g*.163,p,.0019,5)
  granos(t+.003,.049,8,2619,g*.31,p)
 }
 function loza(t,f,g,p=0){
  // El borde de la fuente y el tintineo del acero se apagan a distinta velocidad.
  const k=r(1.001,1.007)
  tono(t,f,f,.283,g*.52,p,.0014,6)
  tono(t+.001,f*k,f*k,.235,g*.227,-p,.0017,6)
  tono(t,2.61*f,2.61*f,.157,g*.32,p,.0012,6)
  tono(t+.006,3.67*f,3.68*f,.104,g*.18,-p,.0012,6)
  tono(t,.471*f,.462*f,.114,g*.219,p,.0013,6)
  aire(t,3293,1077,.079,g*.412,p,2.9,.001)
 }
 function metal(t,f,g,d=.72,p=0){
  tono(t,f*1.005,f,d,g,p,.0018,6,4)
  tono(t,f*2.072,f*2.062,d*.58,g*.4,-p,.0018,7)
  tono(t,f*3.71,f*3.713,d*.39,g*.21,p,.001,7)
  aire(t,3180,1320,.051,.23*g,p,1.5,.001)
 }
 function burbuja(t,f,g,p=0,d=.087){
  tono(t,.77*f,1.61*f,d,g,p,.009,5,1)
  tono(t,1.56*f,3.21*f,d*.6,g*.18,p,.004,6,1)
 }
 function gotas(t,dur,num,f,g,ancho=.53){
  for(let i=0;i<num;i++){
   const k=r(.58,1.84),p=r(-ancho,ancho)
   burbuja(t+azar()*dur,k*f,g*r(.33,1),p,r(.048,.108)/sqrt(k))
  }
 }
 function tecla(t,m,d,g,p=0){
  // Lengüeta de madera, platillo apagado y una cuerda doblada.
  const f=nota(m)
  tono(t,1.005*f,f,d,g,p,.005,5.6,4)
  tono(t+.002,2.025*f,1.999*f,d*.49,.36*g,-p,.0034,6,4)
  tono(t,3.043*f,3.024*f,d*.27,.15*g,p,.003,6)
  tono(t+.008,.996*f,1.003*f,d*.88,.33*g,-p,.017,4.2,2,.002,3.7)
  aire(t,1970,930,.058,.094*g,p,1.6,.001)
 }
 function frase(lista,vol=1){
  for(const [t,m,g,d,p] of lista)tecla(t,m,d,g*vol,p||0)
 }
 function papel(t,d,v,p=0){
  aire(t,1060,3620,d,v,p,.76,.19*d,3.3,18)
  aire(t+d*.27,2710,965,d*.72,.71*v,-p,1.13,d*.29,4)
  granos(t+.063*d,d*.92,14,2820,.57*v,p)
 }
 // La voz de Anahí metida en otro sonido, más floja; `trino` la hace temblar.
 function deja(notas,g,trino=0){
  const l=new Float32Array(n),d=new Float32Array(n);cantar(suya,0,l,d,SR,notas)
  for(let i=0;i<n;i++){const v=l[i]*g*(trino?.5+.5*sin(2*PI*trino*i/SR):1);L[i]+=v;R[i]+=v}
 }
 function tela(t,d,v,p=0){
  aire(t,430,1680,d,v,p,.72,.26*d,3.7,12)
  aire(t+d*.18,1420,477,d*.8,.92*v,-p,.91,d*.32,4)
 }
 function pisada(t,g){
  const f=r(.88,1.14),s=pie?.83:1,lado=r(-.14,.14),a=r(.026,.066)
  if(suelo==='agua'){
   aire(t,581,1742,.252,.71*g,lado,.69,.012,4.7)
   aire(t+.028,2370,912,.217,.34*g,-lado,.82,.039,4.9)
   tono(t,329,72,.172,.71*g,lado,.009,6,4)
   gotas(t+.026,.148,7,454,.31*g,.27)
   return
  }
  const arena=suelo==='arena',pino=suelo==='pinaza',seca=suelo==='hierba',corto=suelo==='cesped',blando=arena||pino||seca||corto||suelo==='tierra'
  // El talón da el golpe sordo. El siguiente toque es el apoyo del antepié.
  const cuerpo=arena?.228:pino?.359:seca?.31:corto?.40:blando?.47:pie?.7:1
  tono(t,174*f*s,78*f,.16*g+.046,g*cuerpo,lado,.005,6,4)
  aire(t,495*s,208,.156,g*(pie?.38:.47)*(arena?.71:1),lado,1.32,.004)
  aire(t+a,1080*f,396,.117,g*(pie?.41:.295)*(arena?.57:1),-lado,.83,.003)
  if(pie){
   aire(t+.005,1740,676,.073,.32*g,lado,.67,.003)
   aire(t+.023,2938,1287,.051,.23*g,-lado,1.43,.0017)
   tono(t+.015,397*f,289*f,.076,.25*g,lado,.003,6,4)
   tono(t+a,287*f,153,.099,.46*g,-lado,.007,7,4)
  }else{
   tono(t+a,163*f,109,.101,.41*g,lado,.004,6,4)
   granos(t+a*.6,.064,6,1620,.16*g,lado)
  }
  if(blando){
   const crujir=(arena?682:pino?1710:corto?940:1220)*f
   aire(t+.013,crujir,crujir*.48,.223,g*(pie?.39:.51)*(corto?.72:1),lado,.81,.037,4)
   if(!corto)granos(t+.019,.171,pino?21:15,pino?3050:2400,g*(arena?.135:pino?.32:.256),lado)
   if(pino){
    for(let i=0;i<6;i++){
     const a=t+r(.027,.201),tone=r(546,1573),p=r(-.25,.25)
     aire(a,tone*2.73,tone*1.5,.032,g*r(.22,.485),p,2.2,.0007)
     tono(a,tone*1.31,tone,.028,g*r(.18,.28),p,.001,6)
    }
    granos(t+.077,.208,21,3373,.282*g,-lado)
   }else if(seca){
    // La paja roza la espinilla antes de apoyar, y se quiebra debajo del pie.
    aire(t+.001,r(2300,2900),1250,.118,.34*g,-lado,.86,.046,4.2)
    aire(t+a+.034,r(3000,3700),1700,.142,.27*g,lado,.94,.052,4.6)
    for(let i=0;i<5;i++)aire(t+r(.018,.170),r(3400,5200),2600,.011,g*r(.24,.50),r(-.3,.3),2.8,.0006)
    granos(t+.040,.150,17,4100,.20*g,-lado)
   }else if(corto){
    // Hierba tierna y tierra húmeda: un roce breve al entrar y la brizna que se levanta al irse.
    aire(t+.004,r(1900,2400),1100,.085,.20*g,-lado,.80,.022,4.4)
    aire(t+a+.050,r(2500,3100),1500,.120,.13*g,lado,.9,.046,4.8)
   }else if(arena){
    aire(t+.029,811,231,.294,.41*g,-lado,1.23,.077,3.47)
    aire(t+.082,2540,873,.206,.113*g,lado,.72,.034,3.57)
   }
  }else if(suelo==='madera'){
   tono(t,191,168,.27,.54*g,lado)
   tono(t+.008,358,349,.173,.25*g,-lado)
   aire(t+.057,1490,993,.119,.13*g,-lado,4,.009)
  }else if(suelo==='metal'){
   metal(t+.002,749*f,.684*g,.33,lado)
   tono(t,381,372,.22,.46*g,lado)
  }else if(suelo==='placa'){
   tono(t+.004,612*f,453,.087,g*.23,lado,.003)
   aire(t,2600,1390,.071,g*(pie?.27:.38),lado,1.31,.002)
   if(!pie&&azar()<.54)tono(t+.065,739,1097,.086,g*.108,lado,.023,4,1,.017,37)
  }else{
   granos(t,.105,9,2011,.19*g,lado)
   aire(t+.028,985,370,.116,(pie?.17:.32)*g,lado,.92,.026)
  }
 }
 // Motivos de la misma familia que la partitura. Cambia la prosodia
 // de la charla, respetando Re, La, Si, Fa sostenido y Mi.
 if(!Object.hasOwn(segundos,id))tocarVivo(id,{tono,aire,granos,golpe,madera,pestillo,loza,metal,burbuja,gotas,tecla,frase,papel,r})
 else switch(id){
 case 'vozAnahi':case 'vozMar':case 'vozNoa':case 'vozJan':case 'vozVecino':
  cantar(id==='vozAnahi'?suya:id,variante,L,R,SR)
  aire(.001,1820,780,.112,.087,0,.92,.008,3.8)
  if(id==='vozJan')aire(0,3200,2260,.058,.28,0,1.32,.002,5.4)
  if(id==='vozMar')aire(.008,3210,2104,.132,.124,0,.94,.018,3.68)
  break
 case 'chancla':
  pisada(.001,.49)
  // La suela flexible se comprime y después arrastra el borde de goma.
  aire(.003,1031,396,.082,.51,-.08,.96,.003,6)
  tono(.034,648,323,.095,.85,0,.002,7)
  aire(.038,2070,884,.1,.79,.055,1.54,.002)
  aire(.087,880,1910,.191,.32,0,1.08,.04,4,46)
  granos(.108,.113,9,1420,.116);break
 case 'mojado':
  pisada(.001,.68)
  aire(.006,915,327,.128,.81,-.093,1.04,.002,5.3)
  aire(.016,2750,1170,.096,.52,.082,.74,.003)
  // Una película de agua bajo los dedos. Al despegar se oyen unas
  // gotas pequeñas, con ruido corto y sin el gluglú de la fuente.
  aire(.001,645,254,.106,.61,.039,1.8,.0012,5)
  granos(.015,.057,12,2920,.234,-.025)
  tono(.029,333,158,.082,.55,.013,.003,6.1)
  aire(.057,1517,2941,.083,.32,.073,1.34,.009,5)
  gotas(.021,.036,3,1186,.11,.14)
  burbuja(.071,r(605,886),.068,.087,.033);break
 case 'cima':case 'aliento':{
  const c=id==='cima',d=c?.483:.368
  if(!c)aire(.001,815,1520,.171,.29,0,1.45,.086,2.1)
  const t=c?0:.208
  aire(t,1203,530,d,.63,-.03,1.56,.058,3.52)
  aire(t,2484,1134,d,.318,.08,.92,.057,4.78)
  aire(t+.019,478,284,d*.83,.64,0,2.12,.071,3.45)
  tono(t+.025,c?269:213,158,.28,.126,0,.049,4.86);break
 }
 case 'mochila':
  tela(.004,.185,.88,-.091);tela(.081,.191,.61,.063)
  tono(.017,218,122,.143,.61,.17,.004,6)
  metal(.077,1401,.126,.144,.134);break
 // Beber de la fuente. Cada contacto es un sonido aparte, lanzado por el
 // reloj de trago.js. El agua que corre es un bucle de paisaje.js.
 case 'pulsador':
  golpe(.002,392,.52,.06,.46);pestillo(.004,.42,.09)
  tono(.006,1934,1921,.171,.17,.11,.001,6);tono(.007,2874,2866,.104,.09,-.09,.001,7)
  aire(.052,1890,1180,.094,.19,.05,2.6,.022,5);break
 case 'brota':
  // Tose el aire que quedaba en el tubo y luego sale el hilo entero.
  aire(.001,1460,790,.071,.53,.04,1.9,.006,5);aire(.106,1210,1730,.082,.61,-.05,1.6,.009,4.6)
  aire(.212,960,1510,.437,.50,.02,1.1,.031,2.7,19);aire(.236,2590,3240,.404,.21,-.08,.9,.052,2.6,13)
  gotas(.028,.193,9,742,.27,.24);gotas(.241,.391,13,1130,.15,.33);break
 case 'junta':
  // El hueco se llena: cada burbuja suena un poco más aguda que la anterior.
  for(let i=0;i<13;i++){
   const u=i/12,h=.024+.081*i+r(-.012,.016)
   burbuja(h,(286+352*u*u+92*u)*r(.94,1.07),(.47-.17*u)*r(.72,1),r(-.14,.14),.103-.031*u)
  }
  aire(.012,612,1043,1.06,.21,.03,1.3,.12,1.9,9);gotas(.09,.98,17,1290,.10,.36);break
 case 'sorbo':{
  const f=[1,1.07,.95][variante%3]
  // Aspirar por el borde de los labios y tragar.
  aire(.001,690*f,1980*f,.158,.47,-.02,2.9,.052,2.4,34);aire(.018,1540*f,3170*f,.131,.24,.04,1.7,.047,2.7,41)
  burbuja(.078,512*f,.17,.05,.061);burbuja(.117,664*f,.14,-.06,.052)
  tono(.201,231*f,117*f,.122,.92,0,.012,5.2,2);tono(.207,462*f,246*f,.083,.27,0,.009,6)
  aire(.199,476,214,.108,.31,0,2.2,.011,5);burbuja(.279,358*f,.15,.02,.071);break
 }
 case 'alivio':
  aire(.001,1040,1710,.121,.19,0,1.5,.055,3)
  cantar(suya,0,L,R,SR,[[.117,.436,1,0,3,-4.5]])
  aire(.141,1630,760,.571,.34,0,1.34,.086,2.7);aire(.169,2960,1530,.463,.12,.05,.94,.078,3);break
 case 'sacudir':
  for(let i=0;i<5;i++){
   const h=.012+.0935*i,p=i%2?.15:-.15,g=[1,.94,.83,.63,.4][i]
   aire(h,610,1890,.079,.56*g,p,.86,.027,4);tela(h+.004,.088,.21*g,-p);gotas(h+.03,.112,6,1870,.17*g,.5)
  }
  granos(.216,.337,19,2730,.15);break
 case 'cierre':
  golpe(.001,336,.62,.05,.57);metal(.006,902,.15,.27,.08)
  aire(.004,1530,402,.263,.46,.02,1.5,.004,3.4)
  for(let i=0;i<5;i++)burbuja(.071+.052*i+.011*i*i,612-83*i,.33-.045*i,i%2?.08:-.08,.082)
  for(const [h,f,g] of [[.463,934,.29],[.601,1207,.22],[.771,1069,.17]]){burbuja(h,f,g,.04,.058);tono(h+.004,1688,1681,.081,.05,.04,.001,7)}
  break
 case 'secar':
  tela(.002,.301,.83,.10);aire(.021,1130,612,.262,.31,-.09,1.1,.071,3.2,27);tela(.187,.176,.34,-.07);break
 case 'goteo':{
  // Una gota sobre la rejilla: el plop y el hierro que contesta.
  const f=[1,1.19,.86,1.07][variante%4]
  burbuja(.002,866*f,.92,0,.066);tono(.004,1583*f,1576*f,.231,.17,.05,.001,6.4);tono(.005,2467*f,2460*f,.143,.08,-.05,.001,7)
  aire(.001,2870,1210,.033,.24,0,1.3,.001,6);burbuja(.079,1390*f,.13,-.04,.041);break
 }
 // Lavarse las manos. Como en la fuente, cada contacto por separado y al
 // compás de lavado.js; el agua que corre es un bucle de paisaje.js.
 case 'llave':
  // La goma del mando se queja dos veces antes de ceder.
  pestillo(.001,.20,.05)
  for(const [h,f,k] of [[.030,742,.19],[.186,812,.21]]){tono(h,f,f*1.49,.126,k,.06,.024,3.3,1,.012,38);tono(h+.001,2*f,2.98*f,.117,k*.38,-.05,.024,3.6,1,.012,38)}
  aire(.026,1710,2380,.291,.20,.03,3.1,.04,2.6,33);metal(.326,1730,.07,.10,.08);break
 case 'llaveCierra':
  for(const [h,f,k] of [[.004,1130,.19],[.136,1022,.17]]){tono(h,f,f*.67,.112,k,.05,.018,3.4,1,.012,39);tono(h+.001,2*f,1.34*f,.104,k*.36,-.05,.018,3.6,1,.012,39)}
  aire(.002,2230,1380,.236,.19,.02,3,.03,2.8,31);golpe(.246,418,.33,.05,.6);metal(.249,1186,.08,.12,.07);break
 case 'mana':
  aire(.001,1380,760,.060,.42,.03,1.8,.005,5);aire(.082,1180,1890,.070,.43,-.04,1.6,.008,4.6)
  aire(.150,1620,2380,.52,.34,.02,1,.028,2.4,17);aire(.170,3120,3880,.48,.13,-.07,.9,.05,2.4,13)
  // El hueco de la loza resuena por debajo.
  aire(.160,720,630,.49,.24,.04,1.9,.030,2.3,9)
  gotas(.02,.15,7,980,.20,.22);gotas(.19,.46,17,1510,.13,.34);break
 case 'mojar':case 'aclara':{
  const n=id==='aclara'?4:3
  for(let i=0;i<n;i++){
   const h=.012+.205*i,p=i%2?.12:-.12
   aire(h,960,2060,.172,.29,p,1.1,.052,3.1,23);gotas(h+.035,.165,8,1240,.17,.42)
  }
  aire(.004,2590,3240,.76,.10,0,.9,.07,1.9,15);aire(.02,610,540,.74,.14,.03,1.6,.08,2,8);break
 }
 case 'vuelca':
  metal(.002,2140,.09,.09,.08);tono(.012,640,930,.094,.15,.05,.022,4,1,.010,33)
  golpe(.122,612,.27,.06,.55);loza(.125,1180,.12,.05);tono(.172,930,640,.108,.06,-.04,.020,4,1,.010,29);break
 case 'perla':
  burbuja(.002,318,.60,0,.078);aire(.004,880,360,.070,.29,0,1.8,.003,5);burbuja(.066,476,.19,.04,.051);break
 case 'pastilla':
  tela(.001,.104,.27,.06);aire(.004,1320,620,.134,.33,.04,1.9,.021,4,37);burbuja(.022,402,.38,.05,.071);burbuja(.073,560,.21,-.04,.052);break
 case 'posa':
  golpe(.002,268,.42,.07,.7);aire(.003,980,420,.102,.25,.05,1.6,.003,5);burbuja(.020,344,.28,.06,.071);break
 case 'frota':{
  // Un vaivén: la espuma cruje al ir y al volver.
  const f=[1,1.11,.92,1.05][variante%4],p=variante%2?.09:-.09
  aire(.001,900*f,2240*f,.152,.33,p,1.5,.046,3,43);aire(.156,2140*f,930*f,.164,.29,-p,1.5,.046,3,39)
  for(let i=0;i<9;i++)burbuja(r(.010,.300),r(520,1380)*f,r(.05,.13),r(-.2,.2),r(.028,.055))
  granos(.02,.27,13,3260,.065,.5*p);break
 }
 case 'traga':
  // El remolino baja de tono y el sifón da el último sorbo.
  for(let i=0;i<11;i++){const u=i/10;burbuja(.04+.082*i+.03*u*u,(540-250*u)*r(.92,1.09),(.19+.20*u)*r(.74,1),r(-.1,.1),.070+.048*u)}
  aire(.020,760,420,1.02,.16,0,1.6,.12,2.2,11)
  for(let i=0;i<7;i++){const h=1.020+.056*i;aire(h,520+58*i,250,.071,.34-.031*i,0,3,.008,4);tono(h,212-9*i,141,.061,.26-.028*i,0,.008,5,1)}
  burbuja(1.462,262,.31,.03,.121);break
 case 'inspira':
  aire(.001,920,1960,.348,.33,0,1.5,.165,2.1);aire(.010,2390,3540,.306,.09,0,1.1,.15,2.3);break
 case 'soplo':
  // Un hilo de aire; la película se tensa y baja medio tono al crecer.
  aire(.001,1180,1430,.93,.25,0,2.2,.10,1.6,7);aire(.020,3280,3870,.89,.085,0,1,.12,1.8,9)
  tono(.060,408,322,.87,.042,0,.16,2.1,1,.006,5);break
 case 'suelta':
  burbuja(.002,420,.32,0,.101);burbuja(.052,742,.15,.05,.071);aire(.001,1690,3080,.104,.13,0,1.4,.011,4);break
 case 'plop':
  aire(.001,4080,2190,.022,.52,0,1.1,.0008,6);burbuja(.002,1240,.40,0,.051);gotas(.022,.120,7,2560,.09,.4);break
 // Ducharse. Los contactos van con remojo.js y la lluvia es un bucle de paisaje.js.
 case 'tuberia':
  // El agua sube por la pared: un golpe en el codo y el tubo que silba.
  golpe(.001,214,.62,-.06,.8);metal(.004,612,.20,.21,.08);aire(.030,420,1890,.36,.34,.03,2.4,.10,1.7,21);aire(.05,240,610,.31,.29,-.04,2.1,.09,1.8,14);break
 case 'rocia':
  aire(.001,1290,700,.052,.44,.04,1.7,.004,5);aire(.070,1500,2300,.061,.40,-.05,1.5,.007,4.6)
  aire(.128,1700,2720,.76,.40,.02,.9,.030,1.8,15);aire(.150,3300,4300,.72,.15,-.09,.8,.050,1.9,11);aire(.330,830,610,.56,.26,.05,1.2,.05,1.9,8)
  gotas(.13,.70,26,1290,.10,.46);granos(.33,.5,22,2480,.11);break
 case 'fria':
  // Coge aire de golpe y se le escapa un «¡ay!».
  aire(.001,1040,2980,.112,.52,0,1.5,.050,2.6);deja([[.106,.092,1,1,6,11],[.176,.196,1,3,11,5]],.62);break
 case 'gusto':
  cantar(suya,0,L,R,SR,[[.010,.225,0,1,-1,4],[.202,.430,1,4,4,-3]]);aire(.060,1530,720,.60,.24,0,1.3,.09,2.7);break
 case 'chapotea':
  for(const [h,g,p] of [[.002,.72,-.12],[.232,1,.10]]){aire(h,720,1910,.19,.60*g,p,.8,.009,4.8);tono(h,284,82,.13,.46*g,p,.006,6,4);gotas(h+.02,.15,9,820,.24*g,.4);granos(h+.02,.11,9,2600,.14*g,p)};break
 case 'estira':
  // La goma de las gafas roza el pelo mojado mientras se tensa.
  tono(.004,196,342,.29,.34,.05,.05,1.6,1,.018,31);tono(.006,393,684,.27,.12,-.05,.05,1.7,1,.018,31);aire(.004,880,2060,.29,.25,.04,2.2,.09,1.7,44);break
 case 'plas':
  aire(.001,2850,900,.036,.95,.03,1.1,.0007,6);tono(.001,512,176,.085,.80,0,.0012,6,4);tono(.004,1240,760,.046,.24,-.06,.001,7);aire(.012,640,260,.09,.42,-.03,1.5,.003,5);gotas(.03,.10,6,1900,.10,.4);break
 case 'escurre':
  // Se cierra el paso: la lluvia se deshilacha y quedan las últimas gotas.
  aire(.001,2700,980,.40,.36,.02,1,.004,2.9,16);gotas(.05,.46,15,1160,.20,.42)
  for(const [h,f,g] of [[.52,980,.30],[.68,1260,.22],[.86,870,.24],[1.02,1180,.13]]){burbuja(h,f,g,r(-.2,.2),.060);aire(h,2900,1300,.026,.10*g,0,1.2,.001,6)}
  break
 case 'sacudon':
  // Como un perro: la cabeza bate quince veces por segundo.
  for(let i=0;i<14;i++){const u=i/13,h=.010+.0658*i,g=sin(PI*(.12+.80*u)),p=i%2?.26:-.26;aire(h,540+240*g,1500+700*g,.062,.62*g,p,.9,.018,3.6);tela(h+.006,.056,.20*g,-p)}
  gotas(.06,.80,30,1720,.15,.62);granos(.12,.84,40,3080,.13)
  deja([[.03,.40,0,0,-5,-2],[.38,.46,0,0,-2,-7]],.24,15.2);break
 case 'canta':{
  // La llamada de la torre a la-la-la; el azulejo la devuelve por todas partes.
  const c=cancion({verso:variante+1}),seca=new Float32Array(n),nada=new Float32Array(n)
  tararear(suya,c.notas.map(q=>({t:q.t-.40,d:q.d,midi:escala[q.g]})),seca,nada,SR)
  for(const [ms,g,p] of [[29.7,.70,-.5],[37.1,.68,.5],[41.3,.66,-.2],[47.9,.64,.3]]){
   const d=round(ms*SR/1000),y=new Float32Array(n);let bajo=0
   for(let i=0;i<n;i++){bajo+=.42*((i>=d?y[i-d]:0)-bajo);y[i]=seca[i]+g*bajo;const v=.085*(y[i]-seca[i]);L[i]+=v*(1-p);R[i]+=v*(1+p)}
  }
  for(let i=0;i<n;i++){L[i]+=seca[i];R[i]+=seca[i]}
  break
 }
 case 'resbala':
  tono(.001,620,1720,.150,.30,.05,.010,3,1,.012,42);aire(.001,900,2900,.24,.34,.04,1.5,.045,3);deja([[.120,.196,4,0,5,11]],.34);break
 case 'toque':
  aire(.001,1500,520,.050,.70,.10,1.2,.0012,5);golpe(.001,322,.40,.10,.5);burbuja(.012,520,.30,.06,.06);aire(.05,1100,2500,.18,.18,-.05,1.6,.05,3);deja([[.050,.130,0,3,8,12]],.36);break
 case 'caza':
  aire(.001,1330,430,.085,.85,-.03,1.1,.0014,5);golpe(.002,248,.58,0,.8);burbuja(.018,382,.34,.05,.08);granos(.01,.12,12,2900,.14)
  deja([[.170,.135,2,1,0,4],[.292,.260,1,2,5,0]],.42);break
 // Tirar de la cadena, con el reloj de barquito.js.
 case 'papel':{
  // El rollo gira en su barra y la tira se despega a golpecitos.
  const f=variante%2?1.12:1
  aire(.001,1310*f,2050*f,.150,.30,.12,1.4,.030,3.2,37)
  for(let i=0;i<6;i++){const h=.004+.026*i+.0016*i*i;aire(h,2360*f,1180,.014,.30-.030*i,.16,1.5,.0006,6);tono(h,418*f-9*i,300,.030,.16-.018*i,.10,.0008,7)}
  break
 }
 case 'rasga':
  // Los puntos del troquel saltan uno detrás de otro, cada vez más deprisa.
  for(let i=0;i<15;i++){const u=i/14,h=.004+.118*u**.86;aire(h,2100+1500*u,3000+900*u,.012,.34+.30*u,.10-.2*u,1.2,.0005,5)}
  aire(.004,1420,2700,.128,.34,.03,1.3,.07,2.6,61);tela(.124,.110,.20,-.06);break
 case 'pliega':{
  const f=[1,1.16,.88][variante%3],p=[-.10,.10,0][variante%3]
  papel(.001,.120,.62,p);aire(.002,1780*f,860*f,.052,.52,p,1.3,.004,5);golpe(.044,362*f,.15,p,.4);aire(.052,2900*f,1900,.060,.20,-p,1.1,.006,5);break
 }
 case 'tachan':
  // «¡Ta-chán!»: dos notas a boca cerrada, la segunda abierta.
  cantar(suya,0,L,R,SR,[[.004,.110,1,1,2,2],[.150,.430,1,0,7,6]]);papel(.02,.10,.22,.1);break
 case 'plip':
  burbuja(.002,742,.62,.03,.070);aire(.001,2380,980,.030,.30,0,1.3,.001,6);burbuja(.084,1090,.22,-.05,.046);gotas(.03,.13,5,1720,.11,.4);break
 case 'cadena':
  // Los eslabones se tensan uno a uno al coger el tirador.
  golpe(.001,420,.26,.08,.5)
  for(let i=0;i<9;i++){const h=.012+.030*i+.002*i*i,g=.40*(1-i/12);metal(h,r(1650,2350),.060,.30*g,r(-.18,.22));aire(h,3300,2200,.012,.22*g,.05,1.2,.0005,6)}
  break
 case 'clonc':
  // El brazo hace tope y la válvula se levanta del asiento.
  golpe(.001,176,1,.04,1.2);metal(.003,512,.34,.34,.05);metal(.006,1230,.16,.14,-.10);tono(.002,122,74,.23,.62,0,.003,5,3)
  golpe(.074,240,.40,-.04,.8);aire(.060,330,820,.42,.42,0,1.6,.10,2.2,12);for(let i=0;i<4;i++)burbuja(.10+.070*i,250+38*i,.22,r(-.1,.1),.09);break
 case 'descarga':{
  // Baja por el tubo, rompe en la loza, gira cada vez más cerrado y la cisterna
  // vuelve a llenarse con un hilo que se apaga.
  aire(.001,310,760,.34,.62,0,1.3,.10,1.6,9);aire(.120,620,1480,.44,.80,.03,.8,.09,1.4,11)
  aire(.300,1180,930,2.12,.90,-.04,.62,.20,1.6,7);aire(.34,2350,1700,1.96,.36,.08,.75,.22,1.9,9);aire(.30,430,300,2.20,.56,0,1.1,.20,1.5,6)
  // El remolino: el agua pasa por delante, más rápido según se cierra.
  for(let i=0,h=.62;i<13&&h<2.42;i++){const u=i/12;aire(h,820+560*u,1500+640*u,.150-.055*u,.34+.10*u,i%2?.24:-.24,1.7,.05,2.4);h+=.215-.125*u}
  for(let i=0;i<16;i++){const u=i/15;burbuja(1.10+1.24*u,(470-190*u)*r(.9,1.1),.10+.17*u,r(-.14,.14),.07+.04*u)}
  gotas(.30,1.7,34,1450,.10,.40)
  aire(2.40,1900,2350,2.08,.17,.05,1.7,.42,1.5,13);aire(2.46,760,980,1.96,.11,-.05,2,.42,1.5,8);gotas(2.6,1.2,10,1320,.08,.30);break
 }
 case 'pies':
  for(const [h,g,p] of [[.002,.80,-.10],[.044,1,.10]]){golpe(h,196,.52*g,p,.9);aire(h,980,360,.070,.50*g,p,1,.0015,5);granos(h+.004,.06,6,2200,.10*g,p)}break
 case 'glup':
  // Se lo traga: un sorbo que baja, el «glup» y la burbuja que sube a despedirse.
  aire(.001,690,300,.10,.42,0,2,.03,3);tono(.030,318,118,.150,.90,0,.010,3.6,2.2);burbuja(.050,232,.70,0,.15)
  for(let i=0;i<4;i++)aire(.150+.052*i,440-46*i,210,.046,.34-.05*i,0,2.4,.006,4)
  burbuja(.372,384,.55,.04,.110);burbuja(.430,640,.26,-.06,.060);gotas(.44,.14,6,1500,.14,.4);break
 case 'firmes':
  aire(.001,2300,820,.030,.86,0,1,.0008,6);golpe(.002,284,.86,0,.6);tono(.002,560,240,.070,.42,0,.001,6,3);break
 case 'pito':{
  // El pito del contramaestre, silbado con los labios: sube, aguanta y baja.
  const silba=(t,a,b,d,g,vib=0)=>{tono(t,a,b,d,.60*g,0,.030,1.1,1,vib,7.4);tono(t,2*a,2*b,d,.045*g,.04,.030,1.4,1,vib,7.4);aire(t,a*1.02,b*1.02,d,.16*g,0,9,.028,1.6)}
  silba(.002,740,1108,.150,.72);silba(.140,1108,1108,.430,1,.010);silba(.566,1108,740,.330,.80,.006);break
 }
 case 'risa':
  // Se le escapa por la nariz y luego del todo.
  aire(.001,1500,900,.060,.42,0,1.7,.012,4);deja([[.070,.095,3,2,7,5],[.186,.095,3,2,5,3],[.298,.095,3,2,4,2],[.408,.170,2,0,2,-2]],.62);break
 case 'guapa':
  cantar(suya,0,L,R,SR,[[.004,.148,4,4,-2,-1],[.206,.286,4,2,2,6]]);break
 case 'carrete':
  for(let i=0;i<7;i++){
   const t=i*.015+.00082*i*i
   aire(t,2381,1312,.021,.24,.082,1.42,.0004)
   tono(t,927-i*33,534,.029,.31,-.07,.0006,8)
  }
  aire(0,490,1230,.14,.29,0,3.21,.026)
  golpe(.151,357,.69,.031,.58);break
 case 'pandereta':
  tono(0,231,171,.212,.72,0,.002,6.1)
  aire(.001,791,563,.148,.71,0,.74,.002)
  for(let i=0;i<7;i++){
   const a=i*.005,f=r(3200,5470)
   metal(a,f*.58,.284,.143,r(-.24,.24))
   aire(a,f,f*.85,.197,.26,r(-.29,.29),2.01,.003,4.1)
  }
  break
 case 'palmas':
  for(let j=0;j<3;j++){
   const t=j*.021+r(0,.009),p=j===1?.47:-.46+j*.06
   aire(t,1264+r(-197,207),576,.123,.87,p,1.43,.0014,6.2)
   aire(t+.001,3461,2056,.086,.36,p,.84,.002,5)
   tono(t+.003,r(546,786),474,.066,.32,p,.001,7.23)
  }
  break
 case 'step': pisada(0,1);break
 case 'land':
  pisada(.005,.91);pisada(.049,.52)
  tono(.001,168,57,.262,1.22,0,.011,5,4)
  tela(.066,.32,.196,.1);break
 case 'skid':
  if(suelo==='agua'){pisada(0,.63);gotas(.08,.27,14,629,.18);break}
  aire(0,1010,350,.364,.79,-.08,.94,.037,4)
  aire(.025,2640,1340,.276,pie?.26:.48,.08,1.19,.052)
  granos(.03,.207,23,suelo==='pinaza'?3075:1849,.34)
  if(!pie&&(suelo==='placa'||suelo==='asfalto'))tono(.037,1021,426,.196,.23,.09,.024,5,1,.063,33)
  break
 case 'stroke':
  aire(0,541,1091,.414,.64,-.15,.88,.018,3.8)
  aire(.032,2212,894,.463,.39,.16,.76,.072,4)
  aire(.091,790,290,.48,.41,.09,1,.103,3.7)
  gotas(.02,.377,14,518,.26,.29)
  granos(.055,.257,19,2380,.18)
  break
 case 'jump':
  pisada(0,.69)
  tela(.016,.35,.37,-.185)
  tono(.029,232,644,.324,.53,.026,.057,4.7,1,.009,9)
  tono(.053,441,925,.197,.16,-.071,.024,4,1)
  if(!pie)metal(.127,1620,.062,.28,.16)
  break
 case 'glide':
  // Corredera, varillas y el golpe de la lona al abrirse.
  aire(0,541,2978,.174,.47,.14,.95,.083)
  for(let i=0;i<5;i++)golpe(.063+i*.018,307+i*49,.31,r(-.24,.24),.4)
  golpe(.16,178,1,0,1.32);metal(.162,1020,.231,.55,.18)
  tela(.124,.571,.57,-.31)
  tono(.134,392,147,.479,.77,0,.028,5,4)
  aire(.156,217,627,.817,.411,.23,.71,.123)
  break
 case 'sail':
  for(let j=0;j<2;j++){
   const p=j?-.51:.51
   aire(0,r(196,313),r(449,667),2.02,.37,p,.79,.361,.8,2.1+j*.41)
   aire(.083,1380,741,1.797,.171,-p,.62,.352,1.2,3.6)
   tela(.452+j*.75,.457,.238,p)
   granos(.641+j*.71,.271,6,1280,.054,p)
  }
  break
 case 'fold':
  tela(0,.307,.69,-.21)
  golpe(.156,346,.63,.1,.79);metal(.177,868,.24,.21)
  break
 case 'stamp':
  golpe(0,154,1,0,1.67);papel(.016,.21,.23)
  golpe(.056,214,.34,.1,.74)
  frase([[.109,74,.725,.51,-.14],[.192,81,.57,.45,.16],[.257,83,.38,.72,.07]])
  break
 case 'win':
  // Llamada, respuesta y resolución en una octava más alta.
  frase([[0,50,.67,1.42,-.19],[.006,62,.91,.92,-.13],[.198,69,.79,.85,.063],
   [.36,71,.75,.86,.21],[.564,66,.77,.94,-.09],[.702,64,.61,.89,.053],
   [.884,62,.77,1.87,-.117],[.893,50,.73,1.79,-.21],[.941,69,.43,1.57,.14],
   [.992,74,.69,1.73,.26],[1.08,78,.39,1.47,.09],[1.203,81,.33,1.31,-.13]])
  metal(1.273,nota(86),.214,1.5,.329)
  aire(.547,792,3021,.584,.095,.21,.81,.322,4.5)
  break
 case 'talk':{
  const patrones=[[62,69,71,66],[69,66,64,62],[66,69,62],[71,69,64]]
  const notas=patrones[variante%patrones.length]
  for(let j=0;j<notas.length;j++){
   const f=nota(notas[j]),p=j%2?.086:-.126,a=j*.123+(j>1?.066:0),d=j===notas.length-1?.283:.167
   const baja=variante%2&&j===notas.length-1
   const g=r(.78,1.02),fin=baja?f*.83:f
   tono(a,baja?f*1.03:f*.905,fin,d,g,p,.026,4,2,.014,7)
   tono(a+.004,f*2.045,fin*2,d*.83,.39*g,p,.019,4,2,.008)
   tono(a+.002,f*3,fin*3,d*.75,.133*g,-p,.014,5,2,.007)
   aire(a,1130,2300,d*.71,.073,p,1.81,.018)
  }
  break
 }
 case 'open':
  papel(.001,.348,.41,-.22)
  golpe(.144,239,.36,.15)
  tecla(.128,74,.527,.61,.132);break
 case 'close':
  papel(0,.205,.48,.18);golpe(.142,188,.67,-.116,1.24)
  tecla(.126,62,.225,.44);break
 // Uña sobre una placa esmaltada, y la chapa que cae en su bandeja
 case 'placa':
  tono(0,r(1510,1640),1490,.12,.42,0,.0012,7);tono(.001,r(2920,3080),2900,.07,.2,.1,.001,8);aire(0,2600,1500,.03,.34,0,1.2,.001,6)
  break
 case 'chapa':{
  const f=r(560,720)
  aire(0,1500,420,.06,.62,0,1.1,.001,5);tono(0,f,f*.985,.3,.5,-.1,.0014,6);tono(.002,f*2.41,f*2.39,.2,.3,.12,.0012,7)
  tono(.003,f*3.87,f*3.86,.13,.17,-.05,.001,7);aire(.052,1200,500,.04,.3,.05,1.2,.001,5);tono(.053,f*1.02,f,.16,.22,.05,.001,6)
  break
 }
 case 'broche':
  madera(.002,.56,-.1);pestillo(.068,.27,.11);break
 case 'llaves':
  // La anilla se levanta del mostrador. Dos racimos de dientes sueltos
  // y el golpe sordo de la ficha al volver a apoyarla.
  tela(.001,.12,.156,-.113)
  for(const [t0,g] of [[.027,.69],[.182,1],[.366,.53]]){
   for(let j=0;j<7;j++){
    const t=t0+r(.001,.094),p=r(-.14,.19)
    metal(t,[2210,3187,2741,3948,5397,4604,3135][j],g*r(.105,.32),r(.043,.195),p)
    aire(t,5672,2198,.034,.26*g,p,.47,.0006,7)
   }
  }
  madera(.448,412,.35,.08);golpe(.512,738,.195,.125,.54)
  break
 case 'cremallera':
  tela(.002,.58,.35);for(let i=0;i<36;i++)golpe(.022+i*.013,906+17*i,.135,.2-i*.01,.13);metal(.525,1871,.32,.115);break
 case 'plegar':
  tela(0,.27,.27);metal(.082,790,.22,.21);madera(.326,.41,.13);golpe(.373,316,.42);break
 case 'cuerda':
  tela(.02,.095,.135);metal(.023,447,.38,.72);golpe(.039,295,.57);break
 case 'bandeja':
  // Deslizamiento de plástico sobre dos guías y tintineo de cubiertos.
  aire(.01,522,1030,1.42,.094,-.08,1.64,.35,1.42,14)
  aire(.18,2070,1430,1.16,.037,.13,1.2,.25,1.36,8)
  for(const t of [.18,.47,.71,.96,1.26])golpe(t,312,.063,-.08+t*.14,.55)
  metal(1.37,2164,.045,.18,.12);metal(1.41,1561,.064,.17,-.07)
  break
 case 'cucharas':
  // Golpe de los dos cuencos y rebote amortiguado contra el pulgar.
  metal(.001,1680,.281,.239,-.12);metal(.006,2456,.184,.197,.16)
  golpe(.002,524,.43,.09);metal(.046,1856,.074,.13,.034)
  break
 case 'tap':
  golpe(.001,368,.53,0,.62);tecla(.007,81,.19,.56,.05);break
 case 'pic':
  // Láminas del obturador y rearme breve de la compacta.
  pestillo(.002,.79,-.1)
  aire(.005,2920,1117,.071,.48,-.17,1.38,.001,5)
  granos(.015,.057,7,2241,.21)
  golpe(.082,429,1,.093,.65);metal(.091,1392,.2,.17,.1)
  aire(.09,1309,3117,.179,.227,.072,2.34,.009,5,39)
  tono(.19,1319,1319,.182,.34,0,.005,3)
  break
 case 'nudillos':
  for(const t of [.468,.731]){
   madera(t,186,.81,.11);golpe(t,317,.56,.14,.53);madera(t+.083,163,.17,-.17)
  }
  break
 case 'bell':
  pestillo(0,.35,-.087)
  metal(.004,880,1,2.37,-.065)
  tono(.006,883,882.4,1.74,.284,.194,.0016,5)
  tono(.005,2431,2431,1.12,.229,-.163)
  tono(.006,1486,1487,.817,.261,.137)
  tono(.006,4054,4053,.486,.137,.083)
  tono(.005,3611,3605,.661,.12,.068)
  break
 case 'arcade':
  golpe(.001,432,.81,.1,.72);metal(.012,1670,.63,.36,-.18)
  for(const [j,m] of [62,69,74,78,81,83,81,78].entries()){
   const f=nota(m),t=.129+j*.096,p=.18*sin(j*1.6)
   tono(t,f,f,.148,.57,p,.003,1.94)
   tono(t,f*3,f*3,.122,.121,p,.004,3.8)
   tono(t+.005,f*.5,f*.5,.221,.36,-p,.012,4)
  }
  break
 case 'ding':
  tecla(.001,81,.372,.84,-.093);tecla(.076,86,.49,.79,.16)
  break
 case 'atm':
  for(let i=0;i<3;i++){
   const a=i*.107
   golpe(a,421,.67,.07,.45);tono(a+.006,880,880,.084,.31,-.05,.006,2.4)
  }
  aire(.336,371,947,.68,.39,.09,1.5,.062,1.6,34)
  tono(.341,172,297,.617,.232,0,.082,1.8,4,.041,27)
  for(let j=0;j<11;j++)golpe(.372+j*.044,431,.15,.11,.44)
  papel(.8,.392,.59,-.15);golpe(1.023,342,.87,.073)
  tono(1.119,1174,1174,.24,.38,.071,.007,4)
  break
 case 'gate':
  pestillo(.003,.71,.036);metal(.028,571,.41,.449,.18)
  aire(.085,320,794,.769,.23,.16,2.7,.164,1.42,21)
  tono(.133,182,373,.648,.143,-.13,.101,1.94,1,.027,19)
  for(let i=0;i<13;i++)aire(.152+i*.041,667,322,.056,.139,.11,1.3,.008,3.2)
  tono(.232,361,645,.521,.092,-.074,.136,1.27,1,.012,15)
  madera(.816,127,1.12,-.229);metal(.825,417,.52,.52,-.193)
  golpe(.899,296,.37,-.18,.79)
  break
 case 'cocheLlega':
  // Motor que baja de vueltas, goma sobre el asfalto y gravilla al parar.
  tono(0,92,41,4.6,.62,-.2,.9,1.1,1,.05,19);tono(0,184,83,4.5,.30,.1,.9,1.3,1,.06,23);tono(0,277,124,4.3,.13,-.1,1,1.6,1,.05,31)
  aire(0,620,170,4.4,.62,-.25,.8,1.7,1.6,13);aire(.3,1900,520,3.6,.17,.2,.7,1.4,2.2,9);granos(2.6,1.8,46,1700,.30,-.1);break
 case 'cocheVa':
  tono(0,44,104,3.0,.62,.1,.25,1.4,1,.06,21);tono(0,88,208,2.9,.30,.25,.3,1.6,1,.06,25);aire(.1,210,760,3.0,.55,.3,.8,.7,2.1,14);granos(0,.7,26,1500,.34);break
 case 'claxon':
  for(const [t0,d] of [[0,.15],[.24,.36]])for(const [f,g] of [[415,.42],[523,.38],[830,.20],[1046,.17],[1660,.08]])tono(t0,f,f*.997,d,g,0,.006,1.2)
  break
 case 'freno':
  tono(.0,1320,1180,.34,.10,0,.06,2,1,.01,40);aire(0,900,300,.4,.30,0,1.2,.05,3);golpe(.42,74,.55,0,1.6);break
 case 'door':
  pestillo(.001,.704,.08);metal(.027,1261,.211,.25,.13)
  madera(.063,319,.44,.131)
  aire(.061,483,309,.573,.27,.19,1.21,.117,2.32,14)
  tono(.139,374,507,.423,.127,.071,.087,2.32,1,.056,24)
  madera(.592,166,.94,-.19);tono(.593,124,80,.364,.467,-.127)
  pestillo(.652,.44,-.21)
  break
 case 'wardrobe':
  tela(0,.587,.51,-.26)
  // Los dientes de la cremallera se aceleran durante el tirón.
  for(let i=0;i<25;i++){
   const u=i/24
   golpe(.085+.326*(1-(1-u)**1.39),553+721*u,r(.157,.31),.21-u*.38,.213)
  }
  metal(.426,1172,.377,.398,-.139)
  golpe(.439,427,.68,-.08,.75);tela(.367,.487,.427,.25)
  break
 case 'poste':{
  // El ataque del tubo, el roce de las suelas y la tela que acelera.
  metal(.006,773,.35,.482,-.073)
  metal(.057,1556,.17,.326,.081)
  aire(.026,467,1658,1.43,.335,.04,1.8,.691,2.1,7)
  aire(.13,1310,748,1.36,.129,-.14,3.8,.463,2.6,15)
  tono(.142,607,286,1.236,.118,.049,.245,2.7,1,.028,21)
  for(const [i,t] of [.074,.408,.707,.949,1.187,1.325].entries()){
   tela(t,.205-.016*i,.139+.021*i,i%2?.13:-.13)
  }
  break
 }
 case 'slide':
 case 'poolslide':{
  const agua=id==='poolslide',d=agua?3.4:1.393
  golpe(.016,178,.46,0,.93)
  aire(.047,379,1526,d,.41,-.192,.69,.68*d,2.92,5)
  aire(.082,1167,2466,d*.93,agua?.39:.18,.213,.83,d*.72,3.1,3)
  for(let i=0;i<(agua?6:3);i++){
   const u=(i+.33)/(agua?6:3),p=.33*sin(u*8.46)
   tela(u*d,.218+.227*u,.163+.184*u,p)
   if(agua)gotas(u*d,.391,4,646,.119,p*.52+.32)
   else tono(u*d,427-83*u,328-144*u,.28,.196,p,.077,3.61,1,.041,29)
  }
  break
 }
 case 'ball':
  tela(.035,.293,.154,-.148)
  for(const [i,t] of [.314,.884,1.227,1.437,1.584,1.68].entries()){
   const v=[1,.72,.47,.34,.21,.14][i],p=min(.288,.051*i)
   golpe(t,134,v,p,1.38)
   tono(t,196,126,.299,v*.96,p,.005,5.9,4)
   aire(t+.005,1385,570,.087,v*.29,p,.72,.004)
  }
  aire(.361,718,261,.534,.152,.27,.62,.092)
  break
 case 'splash':
  tono(.001,219,55,.447,1.31,0,.026,6,4)
  aire(.001,414,229,.67,.91,-.071,.91,.043)
  for(const s of [-1,1]){
   aire(.024,818,1864,1.003,.547,.39*s,.73,.079,4.7)
   aire(.048,2367,1364,1.085,.34,.47*s,.79,.146,4.7)
   granos(.114,.547,21,2784,.19,.4*s)
   gotas(.095,.79,22,386,.243)
   gotas(.78,.608,11,694,.121)
  }
  aire(.219,703,318,1.174,.32,.073,1.4,.15,3.8)
  break
 case 'ladder':
  metal(.016,779,.43,.69,-.107);pestillo(.022,.76,-.114)
  tela(.072,.446,.423,.101);aire(.126,841,468,.78,.39,.148,.87,.073)
  gotas(.161,.7,17,572,.243)
  break
 case 'water':
  pestillo(.004,.58,.14)
  aire(.064,776,1280,.904,.366,-.092,1.24,.043,1.98)
  aire(.111,2191,987,.836,.188,.19,1.2,.11,1.47,11)
  gotas(.089,.848,33,677,.19)
  for(let j=0;j<2;j++){
   burbuja(.968+j*.302,r(247,337),.61,.086,.173)
   tono(1.034+j*.302,168,287,.193,.47,.084,.013,6,1)
  }
  gotas(1.29,.34,4,777,.15)
  break
 case 'lavacoches':
  pestillo(.29,.41,-.09);metal(.347,1314,.124,.27,.15)
  aire(.443,1349,2372,3.012,.351,.13,1.05,.076,.24,5.42)
  for(const s of [-1,1]){
   aire(.47,496,336,2.973,.145,.33*s,.65,.14,.29,2.63)
   gotas(.49,2.91,53,1170,.089,.51*s)
  }
  golpe(3.43,312,.42,.083,.46);gotas(3.398,.38,11,1012,.144)
  break
 case 'shower':
  pestillo(0,.61,-.12);metal(.024,1141,.168,.42,-.13)
  aire(.068,495,1089,.428,.351,0,1.6,.063,3)
  for(let s of [-1,1]){
   aire(.127,2121,3281,2.994,.197,.56*s,.69,.149,.395,4.31+.23*s)
   aire(.212,748,544,2.948,.246,.37*s,.82,.162,.52,3.59+.14*s)
   gotas(.43,2.381,41,897,.078,.57)
  }
  golpe(2.93,362,.53,.092,.71);gotas(2.949,.412,9,942,.126)
  break
 case 'spa':
  pestillo(.004,.51,0)
  aire(.046,323,472,3.98,.239,.047,.92,.297,.483,7.58)
  aire(.082,1694,1113,3.914,.143,-.203,.8,.41,.327,5.21)
  for(let i=0;i<11;i++){
   const u=i*.327+.226
   aire(u,633,342,.564,.189,r(-.47,.47),1.2,.158,2.1)
   gotas(u,.39,15,r(256,714),.244,.71)
  }
  gotas(3.783,.279,8,583,.143)
  break
 case 'laundry':
  madera(0,187,.75,0);pestillo(.021,.53,.132)
  tono(.186,1109,1109,.152,.27,.11,.004,3.2)
  tono(.337,74,115,3.113,.282,-.065,.51,.51,2,.022,2.1)
  tono(.388,208,433,2.874,.102,.069,.723,.81,2,.007,3.2)
  aire(.286,216,329,3.225,.247,-.139,1.6,.457,.68,2.31)
  for(let i=0;i<10;i++){
   const t=.429+2.913*(1-(1-i/10)**1.421)
   golpe(t,103,.369,i%2?-.175:.175,1.74)
   aire(t+.052,728,360,.273,.197,i%2?.24:-.24,.84,.051,3.1)
   gotas(t,.164,3,427,.094,.27)
  }
  break
 case 'merienda':
  // Hielo y cucharilla, papel, y la base del vaso tocando la barra.
  granos(.024,.162,11,2456,.164,-.154)
  loza(.078,1675,.318,-.131);loza(.192,1288,.267,.119)
  papel(.301,.403,.19,.021);golpe(.763,322,.391,.115,.622)
  loza(.809,1343,.33,-.099)
  break
 case 'drink':
  // Anilla, presión de la lata y cubitos contra el vaso.
  pestillo(0,.73,-.161);metal(.026,1466,.51,.24,-.093)
  golpe(.082,317,.94,.06,.61);aire(.083,4261,1869,.793,.49,.136,.66,.009,3.93)
  granos(.175,.682,33,3020,.159,.119)
  gotas(.137,.689,23,746,.142,.263)
  for(const t of [.493,.578,.854])loza(t,r(1196,1618),.39,.14)
  burbuja(1.069,316,.535,-.063,.142);burbuja(1.287,243,.46,-.08,.176)
  madera(1.529,241,.482,.131);loza(1.549,1276,.46,.116)
  break
 case 'aceroBolas':
  golpe(.004,522,.56,0,.4);metal(.006,1845,.52,.396,.04);metal(.012,2724,.12,.19,-.1);break
 case 'grava':
  golpe(.004,127,.56,0,.38);granos(.012,.142,19,1655,.163)
  granos(.155,.204,14,921,.081);break
 case 'raqueta':
  golpe(.004,174,.91,.032,.5);tono(.006,487,351,.12,.49,.05,.002,3.8);granos(.015,.102,10,2611,.093);break
 case 'boteTenis':
  golpe(.004,243,.74,0,.52);tono(.006,303,199,.136,.33,.06,.003,4);break
 case 'pizza':
  // Corre la caja por el mostrador, se abre la tapa y cruje el borde.
  papel(.132,.657,.42,-.22);golpe(.763,225,.46,-.106,.84)
  papel(.807,.367,.46,-.086);granos(1.11,.083,8,1213,.13)
  for(const [i,t] of [2.302,3.108].entries()){
   const p=i?.121:.063
   golpe(t,469,.33,p,.47)
   granos(t,.138,19,2533,.36,p);granos(t+.065,.129,11,1631,.25,p)
   aire(t+.052,2199,1031,.19,.146,p,2.4,.011)
  }
  papel(3.355,.204,.31,-.168)
  break
 case 'meal':
  madera(.019,201,.59,.19);loza(.043,1177,.66,.212)
  loza(.073,1839,.49,.174)
  for(const [j,t] of [.356,.653,1.176].entries()){
   const p=j%2?.168:-.143
   loza(t,[1754,1668,1329][j],.478,p)
   if(j===1)loza(t+.077,1588,.339,-p)
   aire(t+.016,3461,1207,.209,.264,p,2.39,.031,3.02,31)
   aire(t+.084,1117,3106,.173,.169,p,3.16,.061,3.16)
   granos(t+.043,.169,13,2581,.16,p)
  }
  break
 case 'ice':
  papel(.002,.49,.56,-.227);papel(.201,.583,.522,.246)
  golpe(.678,594,.53,.083,.46);granos(.671,.183,18,1471,.376)
  metal(.843,1204,.19,.411,.167);break
 case 'wave':
  tela(.008,.296,.351,-.21);tela(.216,.331,.321,.075)
  tecla(.086,69,.317,.449,-.107);tecla(.252,71,.446,.514,.191)
  break
 case 'seat':
  tela(.001,.507,.433,.148);madera(.19,149,.871,.035)
  tono(.197,163,86,.347,.71,0,.019)
  aire(.217,793,391,.33,.298,-.126,3,.019)
  tono(.27,238,167,.313,.203,-.14,.026,3.65,1,.061,28)
  tela(.394,.406,.284,.138)
  break
 case 'prize':
 case 'pinaCoge':
  tela(.02,.2,.2,.1);granos(.05,.2,14,1864,.26);for(let j=0;j<3;j++)golpe(.09+j*.04,r(482,771),.26,-.1,.44);break
 case 'pinaSacude':
  // Los piñones sueltos dentro de las escamas de madera.
  for(let j=0;j<6;j++)golpe(.004+j*.021+r(0,.012),r(1150,1900),.17,r(-.1,.1),.22);granos(.01,.13,7,2700,.12);break
 case 'pinaCae':
  golpe(.001,r(300,380),.6,0,.62);golpe(.045,r(560,760),.2,.05,.4);granos(.006,.16,13,1500,.3);break
 case 'pinonToc':
  golpe(.001,r(980,1120),.42,0,.3);tono(.001,2140,2050,.03,.12,0,.001,7);break
 case 'pinonCrac':
  aire(.001,3600,1500,.02,.85,0,1.2,.0008,6);golpe(.002,760,.5,0,.36);golpe(.017,1320,.3,.05,.26);granos(.02,.24,9,2900,.2);break
 case 'pinonChafa':
  golpe(.001,240,.72,0,.7);aire(.002,1700,520,.07,.5,0,.9,.001,5);granos(.01,.26,16,1900,.24);break
 case 'pinonAire':
  aire(.001,520,1300,.1,.16,0,1,.03,5);break
 case 'pinonCome':
  for(let j=0;j<4;j++)granos(.02+j*.1,.05,5,r(1300,2100),.24-.03*j);break
 case 'shell':
 case 'pinecone':{
  const piña=id==='pinecone'
  tela(.141,.334,.326,.191)
  if(piña){
   granos(.244,.328,28,1864,.323)
   for(let j=0;j<5;j++)golpe(.271+j*.036,r(482,771),.39,-.126,.487)
  }else{
   aire(.046,421,1208,.586,.314,-.254,1.29,.231,3.5)
   gotas(.215,.279,6,794,.171)
  }
  frase([[.333,piña?62:69,.65,.518,-.13],[.427,piña?69:71,.62,.47,.117],[.537,piña?74:78,.53,.557,.14]])
  break
 }
 case 'climb':
  pisada(.001,.75)
  if(suelo==='metal')metal(.033,1026,.34,.319,.14)
  else golpe(.024,264,.29,.126,.74)
  break
 case 'spring':
  golpe(.042,139,.65,0,1.21)
  tono(.001,346,146,.417,.784,-.072,.022,3.2,2,.136,13)
  tono(.016,694,322,.367,.169,.103,.023,3.18,2,.115,13.2)
  aire(.093,802,516,.335,.283,0,3.1,.029,4.7,13)
  break
 case 'swing':
  // Cadena que toma tensión, roce de la anilla y aire de la pasada.
  aire(.016,420,1040,.76,.276,-.14,1.63,.197,2.1,3)
  aire(.049,1614,2118,.32,.151,.19,4.4,.039,3.8,27)
  tono(.034,1231,1542,.281,.126,.112,.033,2.94,1,.014,33)
  tono(.048,2381,2947,.246,.046,-.158,.048,2.7,1,.018,23)
  for(const [i,t] of [.025,.052,.084,.269,.287,.335].entries()){
   const p=i%2?-.21:.21
   golpe(t,392,.323,p,.51);metal(t+.008,r(1374,2195),.227,.252,p)
  }
  tela(.194,.603,.136,.21)
  break
 }
 // Dos reflexiones cruzadas cortas. Recortar el componente continuo,
 // redondear las crestas y dejar extremos en cero antes de normalizar.
 const cola=musica.has(id)||id==='bell'?.197:pasos.has(id)?.049:.102
 let pico=0,dcL=0,dcR=0
 const fin=min(n*.16,SR*.027)
 for(let i=0;i<n;i++){
  const izq=L[i]+(i>=331?cola*R[i-331]:0)+(i>=771?cola*.51*L[i-771]:0)
  const der=R[i]+(i>=479?cola*L[i-479]:0)+(i>=983?cola*.43*R[i-983]:0)
  dcL+=.007*(izq-dcL);dcR+=.007*(der-dcR)
  const env=min(1,i/17,(n-1-i)/fin)
  const l=izq-dcL,r=der-dcR
  L[i]=env*l/sqrt(1+.147*l*l)
  R[i]=env*r/sqrt(1+.147*r*r)
  pico=max(pico,abs(L[i]),abs(R[i]))
 }
 const gain=1/max(.01,pico)
 // Un dato que no es un número envenena el compresor y deja mudo el juego entero: ese ruido se queda callado.
 if(!(gain>0)){L.fill(0);R.fill(0);return audio}
 for(let i=0;i<n;i++){L[i]*=gain;R[i]*=gain}
 return audio
}

// Se lee la cota real que devuelve floorAt en el punto de contacto. Coincide
// con las capas de model.js, incluidos los cruces y las pasarelas de playa.
// Dónde hay hierba seca lo dice prado.js y dónde césped, recinto.js; se lo pasa quien monta el juego.
let hierba=()=>0,cesped=()=>false
export const ponerHierba=(f,g)=>{hierba=f;cesped=g}
export function material(s){
 const x=s.step?.x??s.x??232,z=s.step?.z??s.z??213
 const y=(typeof s.floor==='function'?s.floor(x,z):s.step?.y??s.y)-cota(x,z)
 if(s.inside)return s.inside==='chale'||s.inside==='jonas'?'madera':'placa'
 if(s.action==='climb')return s.climbStep>.251||s.climbStep<.212?'metal':'madera'
 if(s.juego&&y>.31||s.action==='balance')return 'madera'
 if(z>457){
  if(x>154.5&&x<164.6&&z>511&&z<573||y>-.037)return 'madera'
  return y<-.053?'agua':'arena'
 }
 if(x>208&&x<234&&z>397&&z<413&&y>.17)return 'madera'
 if(x>216.8&&x<222&&z>406.64&&z<411.36&&y<.16)return 'placa'
 if(x>289&&x<301&&z>430&&z<440&&y>.17)return 'metal'
 if(x>206&&x<222&&z>368&&z<403&&abs(y-.133)<.001||
    x>577&&x<597&&z>336&&z<358&&abs(y-.082)<.001)return 'arena'
 if(x>216&&x<349&&z>404&&z<446&&y<.15&&cesped(x,z))return 'cesped'
 if(x>292&&x<358&&z>398&&z<430&&abs(y-.086)<.002)return 'asfalto'
 if(x>214&&x<349&&z>379&&z<445)return 'placa'
 if(y<.01&&hierba(x,z)>.22)return 'hierba'
 if(x>347&&z>362&&z<457&&y<.01)return 'tierra'
 if(abs(y-.060)<.0008)return 'tierra'
 if(x>236&&x<258&&z>234&&z<264||x>155&&x<270&&z>168&&z<231)return 'asfalto'
 if(abs(y-.079)<.001||abs(y-.091)<.001)return 'asfalto'
 if(y>.063||x>529&&z<81)return 'placa'
 return z>149&&z<364&&x>30&&x<564&&y<.054?'pinaza':'tierra'
}

// Las ocho muestras largas que se repiten en las parcelas y la plaza
// ocupan 6,63 MiB juntas. Separarlas de los pasos y las voces evita que
// se expulsen entre sí y haya que reconstruirlas durante el paseo.
export function prepararAmbiente(ctx){
 const banco=new Map()
 for(const id of ['musica-sobremesa1','musica-sobremesa2','musica-sobremesa3','musica-sobremesa4',
                  'rumbaA','rumbaB','rumbaC','rumbaD']){
  banco.set(id,sintetiza(ctx,id,0,'',false))
 }
 return banco
}
export function crearEfectos(ctx,salida,enJuego=false,voces=salida,banco){
 const perspectiva={mojado:.59,chancla:.58,step:.45,land:.69,skid:.54,wardrobe:.56,climb:.745,stroke:.68,lavacoches:.79,shower:.79,poolslide:.762,splash:.8,slide:.825,swing:.728,sail:.754}
 const cache=new Map(),activos=new Set(),ultimo=new Map(),vueltas=new Map()
 let memoria=0,parado=false,estado={},vuelo=false,proximaRacha=0
 let anteriorBrazo=null,peldaño=null,hamaca=0,impulso=0,turno=-1
 // Hasta 7 MiB de PCM para las variaciones, independientemente de las combinaciones de calzado.
 function muestra(id,suelo,pie,i){
  if(banco&&i===0&&!pie&&!suelo&&banco.has(id))return banco.get(id)
  const k=id+'-'+suelo+'-'+Number(pie)+'-'+i
  let audio=cache.get(k)
  if(audio)cache.delete(k)
  else{
   audio=sintetiza(ctx,id,i,suelo,pie)
   memoria+=audio.length*8
   while(memoria>7*1024*1024&&cache.size){
    const viejo=cache.keys().next().value
    memoria-=cache.get(viejo).length*8;cache.delete(viejo)
   }
  }
  cache.set(k,audio)
  return audio
 }
 function fundir(v,a){
  if(v.sale)return
  v.sale=true
  v.nivel.gain.setTargetAtTime(0,a,.017)
  v.src.stop(a+.163)
 }
 function reproducir(id,pan=0,intensidad=1,tono=1,suelo='',pie=false,espera=0,op={}){
  if(parado||!Object.hasOwn(segundos,id)&&!duracionViva(id))return
  const inicio=ctx.currentTime,marca=inicio+espera
  const intervalo=id==='skid'?.334:id==='stroke'?.179:id==='splash'?.206:
   id==='climb'?.144:id==='jump'||id==='step'?.079:id==='wave'?.4:id==='ding'?.033:.052
  const clave=op.vecinal?'pasoVecino':id
  if(marca-(ultimo.get(clave)??-9)<(op.vecinal?.114:intervalo))return
  ultimo.set(clave,marca)
  const rep=vueltas.get(id)||0
  vueltas.set(id,rep+1)
  const voz=id.startsWith('voz')||id==='cima'||id==='aliento'
  const libre=!voz&&!musica.has(id)&&!largos.has(id)&&id!=='poolslide'&&id!=='slide'&&id!=='ball'
  const variaciones=pasos.has(id)||id==='stroke'||id==='talk'||id==='goteo'||id==='frota'||id.startsWith('voz')?4:id==='sorbo'?3:id==='spring'||id==='swing'?2:1
  const variante=op.variante??rep%variaciones
  const veloc=tono*(libre&&rep?1+(Math.random()-.5)*(pasos.has(id)?.142:.084):1)
  const buffer=muestra(id,suelo,pie,variante),a=max(ctx.currentTime+.003,marca)
  const src=ctx.createBufferSource(),nivel=ctx.createGain(),p=pan&&ctx.createStereoPanner?ctx.createStereoPanner():null
  src.buffer=buffer;src.playbackRate.value=veloc
  const amplitud=(impacto[id]??volumenVivo(id)??.318)*(enJuego?(perspectiva[id]??1):1)*intensidad*(rep?.932+Math.random()*.084:1)
  // Los contactos cercanos comparten margen. No comprimir las colas.
  let coinciden=0
  for(const v of activos)if(!v.sale&&abs(a-v.a)<.095)coinciden++
  nivel.gain.value=amplitud*(coinciden>1?.54:coinciden?.854:1)
  if(p){
   p.pan.value=max(-.58,min(.58,pan))
   src.connect(p);p.connect(nivel)
  }else src.connect(nivel)
  let filtro,eco,retardo
  if(voz){
   let salidaVoz=nivel
   if(op.corte){
    filtro=ctx.createBiquadFilter();filtro.type='lowpass'
    filtro.frequency.value=op.corte;filtro.Q.value=-.8
    nivel.connect(filtro);salidaVoz=filtro
   }
   salidaVoz.connect(voces)
   if(op.reflejo){
    retardo=ctx.createDelay(.11);retardo.delayTime.value=.038
    eco=ctx.createGain();eco.gain.value=op.reflejo
    salidaVoz.connect(retardo).connect(eco).connect(voces)
   }
  }else if(op.mando){
   // Con mando a distancia: quien lo ha puesto le sube, le baja o le tapa los agudos mientras suena.
   filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.Q.value=-.6;filtro.frequency.value=op.mando.agudos||17000
   nivel.connect(filtro).connect(salida);const llena=nivel.gain.value;nivel.gain.value=llena*(op.mando.vol??1)
   op.mando.pon=(k,agudos,s=.05)=>{if(!activos.has(v)||v.sale)return;nivel.gain.setTargetAtTime(llena*k,ctx.currentTime,s);if(agudos)filtro.frequency.setTargetAtTime(agudos,ctx.currentTime,s)}
   op.mando.corta=()=>{if(activos.has(v))fundir(v,ctx.currentTime)}
  }else nivel.connect(salida)
  const v={id,src,nivel,a,voz,sale:false}
  activos.add(v)
  src.onended=()=>{
   activos.delete(v)
   src.disconnect();p?.disconnect();nivel.disconnect();filtro?.disconnect();retardo?.disconnect();eco?.disconnect()
  }
  src.start(a)
 }
 function fx(id,s={}){
  if(parado||typeof id!=='string')return
  if(id==='finConversacion'){
   for(const v of activos)if(v.voz||v.id==='talk'||v.id==='wave')fundir(v,ctx.currentTime)
   return
  }
  if(id.startsWith('voz'))for(const v of activos)if(v.voz)fundir(v,ctx.currentTime)
  let suelo=s.surface,descalza=id==='mojado'||id==='chancla'||(s.banador??estado.banador??false)
  if(id.startsWith('step-')||id.startsWith('bare-')){
   descalza=id.startsWith('bare-');suelo=id.slice(5);id='step'
  }
  if(id==='prize'){
   if(s.prize===1||s.x<150||estado.x<150)id='pinecone'
   else if(s.prize===0||s.z>490||estado.z>490)id='shell'
  }
  const articulado=pasos.has(id)
  if(articulado&&!materiales.includes(suelo))suelo=material(s.x!=null?s:estado)
  const fuerza=sat((s.speed??estado.speed??2.13)/5.75)
  const pan=s.pan??(articulado?(s.side??s.step?.side??(turno*=-1))*.091:0)
  const gain=id==='step'?.788+fuerza*.224:id==='land'?.69+sat(s.land??1)*.31:1
  let demora=max(0,s.delay||0)
  if(id==='stamp'&&ctx.currentTime-(ultimo.get('win')??-5)<.2)demora+=.326
  reproducir(id,pan,gain*(s.ambiente??1)*(s.respuesta?.64:1),id==='step'?.946+fuerza*.103:s.tono||1,articulado?suelo:'',(articulado||id==='jump')&&descalza,demora,s)
 }
 function update(t,dt,s={}){
  if(parado)return
  const ahora=ctx.currentTime,antes=estado
  estado=s
  const {step,speed=0,land=0,skid=0,grounded=true,action,swim,swimPhase=0,banador=false}=s
  const planeo=action==='glide'&&!swim
  if(antes.tipo&&antes.tipo!==s.tipo){
   for(const v of activos)if(v.id==='canta'||v.id==='pito'||v.id==='risa')fundir(v,ahora)
   else if(largos.has(v.id)&&(v.id===antes.tipo||v.id==='poolslide'&&antes.tipo==='slide'||v.id==='poste'&&antes.tipo==='ride'))fundir(v,ahora)
  }
  if(planeo!==vuelo){
   vuelo=planeo
   if(planeo){reproducir('glide');proximaRacha=ahora+.276}
   else{
    for(const v of activos)if(v.id==='sail'||v.id==='glide')fundir(v,ahora)
    if(!swim)reproducir('fold',0,land?.44:.763)
   }
  }
  if(vuelo&&ahora>=proximaRacha){
   proximaRacha=ahora+1.67
   reproducir('sail',.186*sin(t*.71),.31+.193*sat(speed/6.7),.982)
  }
  if(swim){
   const brazo=sin(swimPhase-.29)<0?-1:1
   if((s.nado?s.nado.brazo:speed>.3&&anteriorBrazo!=null&&brazo!==anteriorBrazo)&&!land)
    reproducir('stroke',brazo*.21,.47+.271*sat(speed/2.67))
   anteriorBrazo=brazo
  }else anteriorBrazo=null
  if(action==='climb'){
   const paso=sin((s.climbPhase??0)*2*PI+.126)<0?-1:1
   if(peldaño!==paso)reproducir('climb',paso*.122,1,.982+.037*paso,material(s),banador)
   peldaño=paso
  }else peldaño=null
  if(s.juego==='muelle'||s.juego==='columpio'){
   const recorrido=s.swing||0,delta=recorrido-hamaca
   if(abs(delta)>.001){
    if(impulso*delta<0&&abs(hamaca)>.217){
     const muelle=s.juego==='muelle'
     reproducir(muelle?'spring':'swing',hamaca*.116,.56+.187*abs(hamaca),hamaca<0?.874:1.04)
    }
    impulso=delta
   }
   hamaca=recorrido
  }else hamaca=impulso=0
  if(grounded&&!swim&&peldaño===null&&!planeo){
   if(!s.pulsoCorporal){
    if(land>.1)fx('land',s)
    else if(step)fx('step',s)
   }
   if(skid>.28&&speed>.26)reproducir('skid',.083,.473+.286*sat(skid),1,material(s),banador)
  }
 }
 function pausa(on){
  if(!!on===parado)return
  parado=!!on
  if(!parado)return
  for(const v of activos)fundir(v,ctx.currentTime)
  estado={};vuelo=false;peldaño=anteriorBrazo=null;impulso=hamaca=0;ultimo.clear()
 }
 return {fx,update,pausa,olvidar(){cache.clear();memoria=0}}
}
export function ponerVoz(i){const v=VOCES[i]||VOCES[0],cambia=v!==suya;suya=v;return cambia}
