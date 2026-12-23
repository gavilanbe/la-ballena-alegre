import {pista,campo,redes,alturaRed,grava,calles,bancos,rotulos} from './pistas.js'

// Piezas estáticas por lotes, sin consumir la secuencia del bosque.
export function equiparPistas({area,frame,obj,slab,box,sign}){
 const {PI}=Math
 const post=(x,z,y,h,d,c)=>box(x,y+h/2,z,d,h,d,c)
 const verde='#205b4f',frio='#417c69',sombra='#233d38',metal='#a4b9b1',cal='#fff6d8',pino='#ab7041',rojo='#be4733'
 const [x,z,,,a]=pista
 const [x1,z1]=campo(17,0)
 sign(x1+.088,z1-.046,3.239,2.4,.51,'TENIS',a-PI/2,verde,cal)
 area('Tenis · dos pistas y malla perimetral')
 frame(x,z,a,()=>{
  slab(0,0,34,32,'#a5695c',.088)
  for(const m of redes){
   // Dobles, pasillos de individuales, cuadros de saque y marcas centrales.
   slab(m,0,11.06,23.91,'#74917c',.0915)
   const raya=(u,v,w,d)=>slab(m+u,v,w,d,cal,.096)
   for(const k of [-1,1]){
    raya(0,11.885*k,11.04,.086)
    raya(0,11.776*k,.059,.172)
    raya(0,6.4*k,8.29,.061)
    raya(5.485*k,0,.063,23.72)
    raya(4.115*k,0,.058,23.72)
    const u=m+6.39*k
    post(u,0,.08,1.173,.103,verde)
    post(u,0,.084,.07,.29,sombra)
    post(u,0,1.242,.046,.138,metal)
    box(u+k*.079,.896,0,.11,.14,.132,metal)
    box(u+k*.165,.821,.016,.044,.204,.039,verde)
    box(u+k*.211,.722,.016,.114,.048,.045,sombra)
   }
   raya(0,0,.058,12.79)
   box(m,.536,0,.052,.916,.066,cal)
   for(let i=0;i<32;i++){
    const u=12.78*((i+.5)/32-.5)
    box(m+u,.096+alturaRed(u),0,.41,.057,.032,cal,0,0,.312*u/(6.39**2))
   }
   box(m,.13,0,12.74,.026,.026,sombra)
  }
  function tramo(u,v,longitud,giro){
   frame(u,v,giro,()=>{
    const n=Math.ceil(longitud/3.03)
    for(let i=0;i<=n;i++){
     const x=longitud*(i/n-.5)
     post(x,0,.08,3.737,.084,verde)
     post(x,0,3.791,.077,.103,frio)
     post(x,0,.072,.191,.177,metal)
     for(const y of [.48,1.78,3.385])post(x,0,y,.033,.098,metal)
    }
    for(const y of [.19,1.87,3.774])box(0,y,0,longitud,.046,.046,verde)
    for(const k of [-1,1])box(k*(longitud/2-1.024),1.033,0,2.64,.045,.045,frio,0,0,k*.687)
   })
  }
  for(const k of [-1,1]){
   tramo(0,16*k,34,0)
   for(const lado of [-1,1]){
    tramo(k*17,lado*8.86,14.28,PI/2)
    post(k*17,lado*1.72,.079,3.791,.14,verde)
    // Mástil galvanizado, cruceta y dos focos orientados hacia las pistas.
    const u=k*16.877,v=lado*9.15
    post(u,v,.07,8.372,.15,metal)
    post(u,v,.06,.65,.245,verde)
    box(u,8.199,v,.121,.113,2.243,sombra)
    for(const j of [-1,1])frame(u, v+j*.599, k*PI/2,()=>{
     box(0,8.384,0,.868,.526,.254,sombra,0,.514)
     box(0,8.318,.134,.776,.443,.079,metal,0,.514)
     for(let q=-1;q<=1;q++)box(q*.236,8.292,.181,.207,.357,.028,cal,0,.514)
    })
   }
   box(17*k,3.785,0,.121,.113,3.46,verde)
   // Batiente abierto hacia dentro, enrasado con el lateral.
   for(const y of [.125,1.164,2.247])box(k*16.903,y,3.308,.061,.071,3.14,verde)
   for(let i=0;i<=12;i++)post(k*16.903,1.739+i*.261,.121,2.12,i%6?.024:.065,verde)
   box(k*16.831,1.054,4.667,.062,.28,.044,metal)
  }
  box(17,3.228,0,.158,.624,2.535,verde)
  // Caja roja junto al acceso, visible en la referencia 131.
  for(let j=0;j<3;j++)post(14.55+j*1.01,17.33,0,.91,.162,rojo)
  box(15.56,.7,17.32,.914,.839,.389,rojo)
  box(15.56,1.14,17.32,1.023,.085,.434,'#e05a3e')
  for(const k of [-1,1]){
   box(15.56+k*.216,.712,17.521,.39,.69,.026,'#a63627')
   box(15.56+k*.076,.738,17.55,.037,.106,.042,metal)
   post(15.56+k,17.33,.81,.048,.17,cal)
  }
  for(const [u,v,b] of bancos)frame(u,v,b,()=>{
   for(const k of [-1,1]){
    for(const t of [-1,1])box(.738*k,.294,.166*t,.057,.435,.062,verde)
    box(.738*k,.556,-.212,.063,.862,.072,verde,0,-.116)
    box(.738*k,.472,0,.082,.08,.54,verde)
   }
   for(let j=0;j<4;j++)box(0,.533,.142*j-.209,2,.063,.129,j%2?'#cc945b':pino)
   for(let j=0;j<2;j++)box(0,.744+.189*j,-.247-j*.027,2,.162,.065,pino,0,-.137)
   for(const k of [-1,1])for(let j=0;j<2;j++)obj('cyl',.74*k,.744+.189*j,-.21-j*.027,.033,.013,.033,metal,0,PI/2)
  })
  // Cesta de entrenamiento, pelotas y toallas fuera del pasillo de juego.
  for(const lado of [-1,1])frame(5.125*lado,14.489*lado,0,()=>{
   box(0,.631,0,.385,.116,.42,lado>0?'#e46837':'#508fc5')
   box(.082,.694,0,.056,.018,.424,cal)
   for(const y of [.146,.318,.477])box(-.91,y,-.645,.492,.035,.498,verde)
   for(let i=-2;i<=2;i++)for(const k of [-1,1]){
    post(-.91+i*.113,-.645+k*.243,.119,.393,.021,metal)
    post(-.91+k*.243,-.645+i*.113,.119,.393,.021,metal)
   }
   for(let i=0;i<16;i++)obj('ball',-1.076+i%4*.11,.494,-.808+Math.floor(i/4)*.109,.088,.088,.088,i%3?'#dce53c':'#f6f466')
  })
 })
 area('Petanca · arena, traviesas y marcador')
 frame(x,z,a,()=>{
  const {v,w,d,aro}=grava
  for(const u of calles){
  slab(u,v,w,d,'#dfba7c',.094)
  for(const k of [-1,1]){
   for(let j=-2;j<=2;j++){
    if(k<0&&u!==calles[0])continue
    const X=u+k*(w/2+.065),Z=v+j*d/5
    box(X,.093,Z,.15,.19,d/5-.019,j%2?pino:'#90603b')
    box(X,.191,Z,.068,.009,d/5-.057,'#af8052')
    for(const l of [-1,1])post(X,Z+1.231*l,.186,.018,.063,sombra)
   }
   box(u,.088,v+k*(d/2+.067),w+.281,.164,.155,pino)
   // El paso de entrada queda a ras de las traviesas.
   for(const t of u===calles[0]?[-1,1]:[1])post(u+t*(w/2+.069),v+k*d/2,.016,.337,.196,'#855934')
  }
  obj('aro',u,.124,aro,.831,.831,.133,rojo,0,PI/2)
  // Contadores de madera al fondo. Trece cuentas por color y placa de pista.
  for(const s of [-1,1]){
   post(u+s*.454,.52,0,1.148,.082,pino)
   const Y=.748+s*.088
   box(u,Y,.52,.9,.018,.021,metal)
   for(let j=0;j<13;j++)obj('ball',u+s*(.393-j*.051),Y,.52,.049,.071,.071,s<0?rojo:'#23698a')
  }
  box(u,1.074,.52,1.051,.28,.128,verde)
  box(u,1.245,.52,1.124,.068,.181,pino)
  sign(...campo(u,.592),1.074,.93,.236,'PISTA  '+(1+calles.indexOf(u)),a,verde,cal)
  }
  const [letra,lugar]=rotulos[0]
  for(const k of [-1,1])post(letra+k*.641,lugar,.02,1.651,.099,pino)
  box(letra,1.486,lugar,1.732,.484,.099,verde)
  for(const k of [-1,1])box(letra,1.487+k*.255,lugar,1.773,.054,.123,pino)
  // Mesa de anotación con dos juegos de bolas y el metro de cinta.
  frame(32.47,4.52,PI/2,()=>{
   for(let k of [-1,1])for(let j of [-1,1])box(.356*k,.455,.245*j,.062,.878,.062,verde)
   box(0,.931,0,.872,.088,.65,pino)
   box(0,1.018,0,.759,.093,.534,'#714328')
   for(const k of [-1,1])for(let i=-1;i<=1;i++){
    obj('ball',i*.188,1.129,k*.121,.148,.148,.148,metal)
    obj('aro',i*.188,1.129,k*.121,.154,.154,.047,k===1?rojo:verde,0,1.13)
   }
  })
 })
 const [u,v,w,t]=rotulos[0]
 const lugar=campo(u,v+.061)
 sign(...lugar,1.491,w,.389,t,a,verde,cal)
}
