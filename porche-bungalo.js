// Fotos y plantas de la web histórica, serie 4-05. Las dimensiones de
// puertas y pasos se han ajustado al radio de giro de Anahí.
import {grupo,pintura} from './parques.js'
const p=(x,y,z,yaw=0)=>({x,y,z,yaw})
const {PI}=Math
const oliva=0x638439,hoja=0x95b85e,verde=0x478050,sol=0xf5c54d,cal=0xfcf1d7,teja=0xad5036,tabla=0xb77944,roble=0x805034,mar=0x276776,vidrio=0x45646b,rojo=0xc34934
const tejado=(b,claro)=>claro?0xe0c996:b.tipo==='sport'?0xac4232:b.fila==='levante'?0xc87755:0x684d40
const punto=(b)=>b.tipo==='sport'?sol:b.tipo==='campitel'?oliva:verde

// A distancia, una sola malla cerrada por alojamiento. Los huecos, el
// porche y los faldones usan los mismos ejes que sus equivalentes de cerca.
export function fachada(b,mat){
 const g=grupo(),sp=b.tipo==='sport',fi=b.tipo==='finlandes',col=punto(b),bl=sp?0xf9cb59:cal
 const h=fi?2.66:sp?2.31:2.43,r=b.ancho*.5,v=b.puerta,m=b.desde,d=v-m
 const box=(c,x,y,z,w,a,l,t=0,f=0)=>g.box(c,p(x,y,z),w,a,l,0,f,t)
 box(bl,0,h*.5,(v+m)*.5,b.ancho,h,d)
 box(tabla,0,-.093,(m+b.hasta)*.5,b.ancho,.185,b.hasta-m)
 const cp=!fi&&!sp
 if(cp)box(bl,1.835,1.207,2.246,2.42,2.414,1.881)
 for(let s of [-1,1]){
  box(col,s*(r-.04),h/2,v,.153,h,.172)
  box(col,s*(r-.04),h/2,m,.15,h,.131)
  box(col,s*r,1.56,-1.62,.067,1.18,1.53)
  box(vidrio,s*(r+.034),1.56,-1.62,.048,1.04,1.377)
  if(fi){
   box(verde,s*2.83,1.286,3.892,.151,2.57,.14)
   box(hoja,s*1.96,.6,3.127,1.694,.35,.3)
   box(col,s*1.067,1.091,2.753,.805,2.188,.164)
   box(0xd08277,s*1.067,1.533,2.851,.62,1.063,.041)
   box(cal,s*1.067,1.533,2.874,.034,1.063,.021)
   box(0x2d3e42,s*.69,2.626,2.817,1.331,.716,.03)
  }
  if(!cp){
   const t=fi?.287:.423,rx=fi?3.399:2.289,y=fi?3.615:3.298
   box(tejado(b,b.claro),s*rx/2,y-rx*.5*Math.tan(t),(b.alero+b.tras)/2,rx/Math.cos(t)+.055,.168,b.alero-b.tras,-s*t)
   box(col,s*rx/2,y-.086-rx*.5*Math.tan(t),b.alero,rx/Math.cos(t)+.071,.177,.108,-s*t)
   g.polygon(fi?0x36554a:bl,p(0,h-.065,s>0?v:m),[[-r,0],[0,y-h+.05],[r,0]],.102,0)
  }
 }
 if(cp){
  box(tejado(b,b.claro),0,2.738,.13,6.69,.184,7.045,0,.076)
  box(oliva,-2.945,1.262,3.068,.15,2.524,.14)
  box(oliva,.693,1.26,3.143,.15,2.524,.14)
  box(hoja,-2.22,.42,2.17,1.15,.139,.41)
  box(cal,0,2.581,-.82,6.08,.434,4.369)
 }
 if(!fi){
  const x=sp?-.93:1.885,z=sp?2.354:3.228
  box(col,x,1.572,z,1.169,1.078,.101)
  box(vidrio,x,1.571,z+.069,1.024,.91,.061)
 }
 box(col,b.u,1.108,v+.064,1.251,2.198,.138)
 box(fi?0xc46356:vidrio,b.u,1.553,v+.144,1.056,.971,.037)
 if(fi){
  box(verde,0,2.804,v+.145,.118,1.119,.053)
  for(const s of [-1,1])box(cal,s*.17,1.554,v+.175,.031,.965,.031)
 }
 for(const s of [-1,1])box(cal,b.u,1.556+s*.165,v+.177,1.071,.034,.033)
 return g.mesh(mat,'Bungaló · silueta de calle')
}

// En las dos plantas pequeñas, la cubierta se retira separadamente.
export function casasBajas(b){
 const sp=b.tipo==='sport',mat=pintura(),walls=[],base=grupo(),inside=grupo(),roof=grupo(),entry=grupo()
 const trim=sp?0xffda73:oliva,panel=sp?sol:0xf8edcc,r=b.ancho/2,u=b.u,v=b.puerta,m=b.desde+.078,h=sp?2.36:2.47
 let g=base
 const caja=(c,x,y,z,w,a,d,yaw=0,f=1,t=0)=>g.box(c,p(x,y,z,yaw),w,a,d,f,0,t)
 const palo=(c,x,y,z,l,a,t=a)=>g.rod(c,p(x,y,z),l,a,0,8,t)
 const pared=(x,z,w,d,a=2.7)=>walls.push([x,z,w,d,0,a])
 const fondo=sp?2.31:3.15
 function muro(x,z,l,lateral=false){
  if(l<.017)return
  const w=lateral?.108:l,d=lateral?l:.108
  caja(sp?0xc88031:0xd9be8c,x,h*.5,z,w,h,d)
  const n=sp?16:18
  for(let i=0;i<n;i++)caja(i%5===3?(sp?0xf2bc42:0xf2e5c4):panel,x,(i+.5)*h/n,z,w+.023,h/n-.006,d+.023)
  caja(trim,x,h-.056,z,w+.045,.118,d+.045)
  caja(roble,x,.042,z,w+.048,.084,d+.048)
  pared(x,z,w,d)
 }
 function ventana(x,z,w,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  function hoja(color,xx,yy,zz,ww,hh,dd){
   caja(color,x+c*xx+s*zz,yy,z-s*xx+c*zz,ww,hh,dd,a)
  }
  for(const lado of [-1,1]){
   hoja(trim,0,1.573,lado*.096,w,1.065,.086)
   hoja(vidrio,0,1.573,lado*.146,w-.141,.916,.021)
   for(let j=0;j<7;j++){
    const X=(j-3)*(w-.166)/7
    hoja(j%2?(sp?0xeaa066:0xb8c292):(sp?0xe6975b:0xc9d2a3),X,1.569,lado*.163,(w-.166)/7,.863,.018)
   }
   for(let k of [-1,1]){
    hoja(cal,k*(w*.5-.101),1.568,lado*.182,.044,.928,.041)
    hoja(cal,0,1.57+k*.43,lado*.182,w-.161,.038,.039)
   }
   hoja(cal,0,1.565,lado*.185,.037,.902,.045)
   hoja(trim,0,1.028,lado*.141,w+.112,.071,.213)
   hoja(0x5d633e,0,1.986,lado*.188,w-.153,.071,.032)
  }
 }
 // Plinto ventilado, canto pintado y la primera tablilla del peldaño.
 for(const x of [-r+.287,0,r-.287])for(const z of [m+.258,.36,b.hasta-.31])caja(0x846243,x,-b.h*.6,z,.352,b.h,.381)
 caja(roble,0,-.087,(b.hasta+b.desde)/2,b.ancho,.119,b.hasta-b.desde)
 for(let i=0;i<36;i++){
  const L=(b.hasta-b.desde)/36
  caja(i%3===0?0xc98d53:0xdb9d65,0,-.012,b.desde+(i+.5)*L,b.ancho,.031,L-.005)
 }
 caja(trim,0,-.089,b.hasta,b.ancho+.07,.152,.073)
 caja(tabla,0,sp?-.18:-.095,b.hasta+.135,sp?b.ancho:1.88,.066,.269)
 if(sp)for(let k of [-1,1])caja(roble,k*1.51,-.296,b.hasta+.133,.214,.214,.196)
 muro(0,m,b.ancho)
 for(const s of [-1,1]){
  const end=s>0?fondo:v
  muro(s*(r-.075),(m+end)/2,end-m,true)
  for(const z of [m,(m+end)/2,end])caja(trim,s*(r-.068),h/2,z,.164,h,.158)
  ventana(s*(r-.075),s<0?-.92:.17,1.212,s*PI/2)
  if(sp)for(const z of [-1.4,1.37])caja(0x77523e,s*1.345,-.211,z,.14,.414,.14)
 }
 const j=sp?r:.642
 muro((-r+u-.637)*.5,v,u-.637+r)
 muro((u+.637+j)*.5,v,j-u-.637)
 caja(trim,u,h*.5+1.062,v,1.376,h-2.124,.193)
 for(const s of [-1,1])caja(trim,u+s*.641,1.1,v,.094,2.2,.19)
 for(const z of [m,v])caja(trim,-r+.074,h/2,z,.173,h,.179)
 if(!sp){
  muro((.642+r)/2,fondo,r-.642)
  muro(.642,(v+fondo)*.5,fondo-v,true)
  ventana(1.857,fondo,1.149)
  ventana(-1.937,v,1.331)
  caja(trim,.656,1.23,fondo,.154,2.512,.195)
  caja(trim,-2.916,1.23,3.087,.171,2.51,.162)
  pared(-2.916,3.087,.171,.162)
  for(let k=0;k<4;k++)caja(hoja,-2.23,.431,2.018+k*.101,1.164,.052,.098)
  for(let s of [-1,1])caja(oliva,-2.23+s*.436,.212,2.18,.084,.428,.365)
  pared(-2.23,2.17,1.167,.412,.46)
 }else ventana(-.934,v,1.043)
 g=entry
 caja(trim,0,.541,0,1.222,1.046,.078)
 for(let i=0;i<9;i++)caja(sp?0xf7cd64:hoja,(i-4)*.118,.548,.046,.109,.869,.027)
 caja(vidrio,0,1.559,0,1.101,1.092,.038)
 for(let s of [-1,1]){
  caja(trim,0,1.551+s*.52,0,1.222,.096,.117)
  caja(trim,s*.561,1.538,0,.101,1.104,.126)
  caja(cal,0,1.542+s*.147,0,1.04,.034,.069)
 }
 caja(cal,0,1.54,0,.035,1.049,.064)
 caja(0xb68b42,.435,.919,.077,.089,.152,.039)
 caja(0xffcd6b,.382,.963,.115,.203,.032,.037)
 const door=entry.mesh(mat,'Puerta acristalada',false)
 door.position.x=.61
 g=roof
 const color=tejado(b,b.claro)
 if(sp){
  const y=3.266
  for(const s of [-1,1]){
   caja(color,1.13*s,y-.51,0,2.55,.137,5.49,0,1,-s*.423)
   for(const z of [-2.724,2.724])caja(trim,s*1.135,y-.538,z,2.54,.184,.128,0,1,-s*.423)
   for(let k=0;k<27;k++){
    const z=-2.675+.204*k
    g.pole(k%4===0?0xbf5944:0x91342c,p(0,y+.078,z),p(s*2.294,y-.955,z),.054)
   }
   g.polygon(panel,p(0,h-.04,s>0?v:m),[[-r,0],[0,.948],[r,0]],.116,0,1)
  }
  g.pole(teja,p(0,y+.088,-2.801),p(0,y+.088,2.801),.095)
 }else{
  const a=.076
  g.box(color,p(0,2.738,.127),6.69,.172,7.038,1,a)
  for(let k=-15;k<=15;k++){
   const x=k*.218
   g.pole(b.claro?0xf7d5a5:k%3?0xb65a41:0x974834,p(x,3.089,-3.381),p(x,2.559,3.653),.057)
  }
  for(let s of [-1,1]){
   caja(oliva,0,2.686-.265*s,.13+3.474*s,6.758,.159,.119)
   g.box(oliva,p(3.21*s,2.67,.133),.176,.176,7.14,1,a)
   g.polygon(panel,p(3.006*s,2.449,-2.961,-PI/2),[[0,0],[0,.46],[6.02,0]],.148,0,1)
  }
  caja(cal,0,2.621,m,6.132,.446,.14)
  for(const s of [-1,1])g.box(oliva,p(s*3.078,2.6,.01),.132,.187,6.261,1,a)
  caja(cal,.03,2.49,v,6.044,.24,.14)
  for(let i=-3;i<=3;i++)g.box(0x8c753d,p(i*.958,2.609,.076),.147,.13,6.889,1,a)
  caja(oliva,-1.125,2.383,3.094,3.674,.164,.16)
 }
 caja(cal,0,2.369,sp?0:-.763,2*r-.225,.094,sp?4.615:4.237)
 if(!sp){
  caja(cal,1.81,2.369,2.249,2.392,.094,1.861)
  caja(tabla,1.85,2.284,1.28,2.327,.11,.103)
 }
 for(let k=0;k<4;k++)caja(tabla,0,2.273,m+.162+k*1.209,2*r-.23,.101,.082)

 palo(0x71674b,u,2.11,v+.353,.37,.017)
 palo(0xffe6aa,u,2.132,v+.353,.145,.081)
 palo(trim,u,2.259,v+.353,.102,.177,.039)
 g=inside
 function cama(x,z,w,sentido=1){
  caja(roble,x,.218,z,w,.314,1.738)
  caja(cal,x,.43,z,w+.01,.192,1.74)
  caja(0xfff9df,x,.567,z-.647*sentido,w*.761,.118,.316)
  caja(sp?0xe2874d:0x409697,x,.538,z+.249*sentido,w+.037,.082,1.219)
  for(let i=0;i<3;i++)caja(cal,x,.583,z+sentido*(.533+i*.104),w+.025,.011,.04)
  pared(x,z,w,1.751,.578)
 }
 function tab(x,z,w,d){
  caja(cal,x,1.171,z,w,2.341,d)
  caja(tabla,x,.065,z,w+.026,.13,d+.026)
  pared(x,z,w,d)
 }
 if(sp){
  cama(1.354,-1.354,1.051)
  cama(-1.37,1.254,.934,-1)
  tab(-.657,-1.58,.082,1.416)
 }else{
  for(const x of [-2.41,-1.268])cama(x,-1.914,.947)
  cama(2.136,2.157,1.3,-1)
  tab(1.139,-2.136,.12,1.63)
  tab(2.628,-.904,.69,.1)
  tab(-2.147,-.772,1.556,.096)
  tab(2.366,.853,1.224,.1)
 }
 // Ducha, pila, espejo y mampara al fondo.
 const cx=sp?-1.353:2.49
 caja(0x95cad0,cx,.051,m+.54,.944,.105,.937)
 caja(0xd9f0e2,cx,1.015,m+.091,.944,1.987,.046)
 for(let i=0;i<8;i++)caja(mar,cx,.145+i*.237,m+.117,.944,.024,.021)
 palo(0xc8d1c9,cx,.764,m+.151,1.081,.026)
 caja(0xcbc8aa,cx,1.817,m+.28,.048,.045,.243)
 palo(0xd1c3a6,cx,1.758,m+.411,.066,.094,.035)
 const enc=sp?.048:.069
 caja(tabla,enc,.424,m+.362,1.233,.813,.586)
 caja(cal,enc,.865,m+.353,1.277,.081,.626)
 pared(enc,m+.36,1.246,.61,.898)
 for(const lado of [-1,1]){
  caja(oliva,enc+lado*.306,.47,m+.66,.566,.613,.026)
  caja(0xffdd8f,enc+lado*.146,.588,m+.691,.179,.045,.058)
  palo(0x465059,enc+.292,.899,m+.348+lado*.132,.018,.116)
 }
 caja(0xb2cfcf,enc-.274,.909,m+.36,.461,.024,.302)
 palo(0xd6d2b9,enc-.331,.903,m+.132,.239,.027)
 caja(0xc1cabd,enc-.331,1.126,m+.203,.05,.039,.159)
 // Estante, vajilla, azulejos y paño colgado del tirador.
 for(let i=0;i<8;i++)for(let j=0;j<3;j++)
  caja((i+j)%3===1?0x9dcfc9:cal,enc+(i-3.5)*.151,1.02+j*.148,m+.081,.147,.145,.029)
 caja(tabla,enc,1.646,m+.213,1.274,.068,.296)
 for(let s of [-1,1]){
  caja(oliva,enc+s*.466,1.536,m+.184,.068,.181,.178)
  for(let i=0;i<3;i++)palo([cal,teja,mar][i],enc+s*(.155+.159*i),1.683,m+.189,.106,.049,.061)
  caja(roble,enc+s*.551,.876,m+.608,.054,.039,.037)
 }
 caja(mar,enc-.305,.437,m+.712,.254,.412,.018)
 for(let k=0;k<3;k++)caja(cal,enc-.306,.263+.039*k,m+.724,.248,.021,.011)
 // Baldosas, cortina recogida y bajante del aseo.
 for(let i=0;i<5;i++){
  const a=sp?-1:1
  caja(i%2?0x6bbccc:0x469ba8,cx+a*(.428-i*.066),1.025,m+.922+i%2*.049,.072,1.845,.036)
 }
 g.pole(0xbabdb4,p(cx-.478,1.974,m+.94),p(cx+.478,1.974,m+.94),.018)
 caja(cal,cx,2.079,m+.963,1.02,.087,.107)
 if(!sp){
  const k=1.574
  caja(cal,k,.53,m+.232,.385,.583,.235)
  palo(cal,k,.032,m+.46,.381,.167,.195)
  g.orb(cal,p(k,.417,m+.48),.219,.071,.276)
  g.orb(0x9cc3c2,p(k,.47,m+.48),.161,.04,.19)
  pared(k,m+.363,.412,.666,.811)
  caja(hoja,1.173,1.441,m+.76,.045,.704,.303)
  caja(0xb0d1d1,1.206,1.442,m+.76,.018,.627,.251)
  caja(roble,2.153,.333,3.008,1.377,.66,.082)
  caja(cal,1.833,.547,2.737,.513,.131,.307)
 }else{
  caja(cal,-.701,1.32,-1.053,.052,.598,.195)
  caja(rojo,-.657,1.216,-1.054,.051,.502,.207)
 }
 // El pequeño marco repite el color del mar y el sol de la tarde.
 const ax=sp?1.34:-1.84
 caja(roble,ax,1.549,m+.105,.796,.58,.051)
 caja(cal,ax,1.55,m+.139,.746,.535,.021)
 caja(0x90d3d9,ax,1.556,m+.154,.682,.465,.023)
 caja(mar,ax,1.413,m+.171,.682,.182,.017)
 g.orb(0xf7cb49,p(ax-.156,1.639,m+.171),.087,.087,.015)
 g.polygon(cal,p(ax+.109,1.526,m+.187),[[-.093,0],[0,.197],[0,0]],.008,0)
 caja(rojo,ax+.122,1.514,m+.184,.259,.041,.016)
 const tx=sp?-1.306:2.119,tz=sp?-.128:.05
 caja(tabla,tx,.744,tz,.828,.079,.601)
 pared(tx,tz,.809,.61,.774)
 for(const s of [-1,1]){
  caja(roble,tx+s*.298,.38,tz,.093,.718,.348)
  const xx=tx+s*.532
  caja(oliva,xx,.428,tz,.317,.059,.329)
  caja(hoja,xx+s*.143,.79,tz,.051,.19,.32)
  for(let j of [-1,1])caja(oliva,xx+s*.132,.419,tz+j*.134,.053,.822,.053)
  for(let j of [-1,1])caja(tabla,xx-s*.117,.217,tz+j*.134,.045,.415,.046)
  pared(xx,tz,.314,.332,.88)
  palo(cal,tx+s*.185,.789,tz,.012,.124)
  palo(s<0?rojo:mar,tx+s*.19,.797,tz+.048,.132,.052,.068)
 }
 return {cuerpo:base.mesh(mat,'Revestimiento y terraza'),techo:roof.mesh(mat,'Teja y alero'),detail:inside.mesh(mat,'Cocina y dormitorios'),door,pivote:[u-.61,0,v+.056],walls}
}

// Pequeñas escenas en un extremo de cada porche, sin tapar la puerta.
export function verano(b,n,mat){
 const g=grupo(),sp=b.tipo==='sport',fi=b.tipo==='finlandes'
 const col=[mar,rojo,0xf2bc36,0x6da052][n]
 const x=sp?-1.42:fi?2.58:-1.396,z=sp?2.86:fi?3.77:2.951
 const caja=(c,u,y,v,w,h,d)=>g.box(c,p(x+u,y,z+v),w,h,d,1)
 if(n===0||n===2){
  // Cubo, asa, pala y una pelota a gajos.
  g.rod(col,p(x,.027,z),.261,.113,0,12,.161)
  g.rod(cal,p(x,.287,z),.023,.166,0,12)
  g.rod(0x753e33,p(x,.31,z),.004,.145,0,12)
  g.pipe(cal,[p(x-.16,.23,z),p(x-.109,.396,z+.018),p(x,.431,z+.024),p(x+.109,.396,z+.018),p(x+.16,.23,z)],.011)
  g.pole(0xff9d41,p(x,.241,z-.096),p(x+.164,.552,z-.156),.014)
  caja(rojo,.163,.543,-.158,.115,.138,.035)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   g.orb(i%2?cal:i%4?rojo:mar,p(x-.386+.061*Math.cos(a),.171,z+.061*Math.sin(a)),.109,.162,.109)
  }
  g.rod(sol,p(x-.386,.328,z),.007,.043)
 }else{
  // Cesta, termo y las franjas de una toalla doblada.
  caja(0xb6753a,0,.131,0,.453,.246,.288)
  for(let j=0;j<5;j++)caja(j===3?col:0xdeae69,0,.045+j*.047,0,.465,.025,.298)
  for(let j of [-1,1])g.pipe(roble,[p(x-.161,.205,z+j*.142),p(x-.094,.366,z+j*.14),p(x+.094,.366,z+j*.14),p(x+.161,.205,z+j*.142)],.014)
  caja(col,.027,.206,.177,.176,.195,.054)
  for(let j of [0,1])caja(cal,.027,.139+.026*j,.203,.176,.013,.012)
  for(const [a,y,h,r] of [[mar,.008,.288,.073],[cal,.295,.052,.074],[col,.349,.067,.062]])g.rod(a,p(x-.332,y,z),h,r)
 }
 if(fi){
  for(let s of [-1,1]){
   const u=s*1.965
   g.box(col,p(u,.543,2.978),1.27,.079,.21)
   for(let j=0;j<6;j++)g.box(cal,p(u+(j-2.5)*.212,.584,2.978),.067,.01,.198)
  }
 }else if(!sp){
  g.rod(0xab5732,p(-2.575,.007,3.027),.263,.132,0,12,.188)
  g.rod(0xc66733,p(-2.575,.248,3.027),.059,.208)
  for(let i=0;i<9;i++){
   const a=2.4*i,x=-2.575+.145*Math.sin(a),z=3.027+.145*Math.cos(a),y=.383+.101*Math.sin(a*2)
   g.orb(i%2?0x52924b:0x84b63e,p(x,y,z),.132,.135,.13)
   g.orb(i%3?rojo:sol,p(x,y+.122,z),.048,.053,.048)
  }
 }
 return g.mesh(mat,'Toallas y cosas de playa',false)
}
