import {salidaPatio} from './patio.js'
import * as T from 'three'
import {articulos,dinero} from './surtido.js'

// Los rótulos, envases y etiquetas comparten una textura y una llamada de dibujo.
// La distribución fuera de campo es una interpretación, incluidos los precios.
export function equiparMercado({box,cyl,obj,block,frame,hit,quad,beam,canvas,glass}){
 const {PI:p,sin,cos}=Math
 const crema=0xfff4d7,blanco=0xf8f2de,verde=0x187564,pino=0x124449,amarillo=0xffbd36,rojo=0xd74730,
 metal=0xc6cdc5,oscuro=0x344446,haya=0xcc894e,miel=0xe6b16e,roble=0x874624,azul=0x23648a
 const {g,tex}=canvas(2048,2048)
 const tinta=new T.MeshBasicMaterial({map:tex,alphaTest:.49,toneMapped:false})
 const atlas=new Map()
 let u=2,v=2,fila=0,semilla=179
 const rand=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 function dibujo(id,w,h,fn){
  if(atlas.has(id))return atlas.get(id)
  if(u+w+3>2048){u=2;v+=fila+5;fila=0}
  if(v+h>2046)throw Error('Atlas de tienda lleno '+id)
  g.save();g.translate(u,v);g.beginPath();g.rect(0,0,w,h);g.clip()
  g.textAlign='center';g.textBaseline='middle'
  fn(w,h);g.restore()
  const rect=[u/2048,1-(v+h)/2048,w/2048,h/2048]
  u+=w+5;fila=Math.max(fila,h);atlas.set(id,rect)
  return rect
 }
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const texto=(t,x,y,tam,c,max)=>{g.font='900 '+tam+'px Arial';g.fillStyle=c;g.fillText(t,x,y,max)}
 function placa(x,y,z,w,h,t,a=0,bg='#10685d',fg='#fff8e4'){
  const H=62,W=Math.min(510,Math.ceil(H*w/h))
  quad(tinta,x,y,z,w,h,a,...dibujo(t+bg,W,H,(l,d)=>{
    rect(0,0,l,d,bg);rect(0,0,l,3,'#ffffff6b');rect(0,d-4,l,4,'#2916082c')
    texto(t,l*.5,d*.52,42,fg,l-14)
  }))
 }
 function cartel(x,y,z,w,txt,sub,a=0){
  frame(x,z,a,()=>{
   for(const k of [-.38,.38])cyl(w*k,(y+3.45)/2,0,.014,3.45-y,metal)
   box(0,y,0,w+.048,.409,.081,pino)
   for(const s of [-1,1])quad(tinta,0,y,.045*s,w,.384,s===1?0:p,...dibujo(txt+sub,476,89,(l,h)=>{
    rect(0,0,l,h,'#10776d');rect(0,0,l,7,'#ffb933')
    texto(txt,l/2,36,45,'#fffae9',l-14);texto(sub,l/2,72,23,'#fff0ab',l-18)
   }))
  })
 }
 function precio(x,y,z,i,a=0,w=.316){
  placa(x,y,z,w,.137,dinero(articulos[i].precio),a,'#ffe97b','#69351c')
 }
 // Bloques cortos con caras distintas para leer una hilera de cerca.
 const marcas=['MARÍA','CACAO','ARROZ','OLI','CAFÈ','LECHE','LLIMONA','AIGUA','NARANJA','SAL','FIDEUS','FRESA','TONYINA','TOMÀQUET','SOL','ARRÒS']
 const tonos=[0xd9492d,0x743c26,0x2d819b,0x458442,0x923c28,0x3e84bb,0xb6b937,0x54b8d7,0xf28d13,0x173b6f,0xdd8f12,0xe04459,0x198f87,0xb23229,0xf7b02f,0x62934a]
 function envase(x,y,z,i,botella=false,a=0,h=.327,w=.188){
  const color=tonos[i],et='#'+color.toString(16).padStart(6,'0')
  const k=botella?.69:1,alto=h*k
  if(botella){
   cyl(x,y+alto/2,z,w*.45,alto,color)
   obj('bulb',x,y+alto,z,w*.89,h*.31,w*.89,color)
   cyl(x,y+h*.87,z,w*.204,h*.177,color)
   cyl(x,y+h*.971,z,w*.235,h*.077,i%3?blanco:rojo)
  }else{
   box(x,y+h*.5,z,w,h,.198,color)
   if(i%3===0)box(x,y+h,z,w*.929,.021,.175,crema)
  }
  const q=botella?w*.46:.102
  quad(tinta,x-sin(a)*q,y+alto*.5,z+cos(a)*q,w*(botella?.78:.97),alto*.95,a,
   ...dibujo('et'+i,90,138,()=>{
    rect(0,0,90,138,et);rect(0,5,90,6,'#ffcf50')
    g.fillStyle='#fff4dc';g.beginPath();g.ellipse(45,53,48,29,-.13,0,p*2);g.fill()
    texto(marcas[i],45,53,20,et,83)
    g.fillStyle=i%2?'#fad47c':'#f9ac39'
    g.beginPath();g.arc(45,95,21,0,p*2);g.fill()
    g.fillStyle='#ffffff87';g.beginPath();g.arc(39,87,6,0,p*2);g.fill()
    rect(8,124,74,5,'#fff6d5');rect(0,0,9,138,'#ffffff28');rect(80,0,10,138,'#28130922')
   }))
 }
 function estante(x,z,w,tipo,a=0){
  frame(x,z,a,()=>{
   const dos=tipo<2,d=dos?.966:.62,m=4
   hit(0,0,w,d,1.923)
   box(0,.964,dos?0:-.243,w,1.81,.108,0x8c8771)
   box(0,.171,0,w,.17,d,oscuro)
   for(let j=0;j<=m;j++)box(w*(j/m-.5),1.072,0,.043,1.754,d,metal)
   for(let i=0;i<4;i++){
    const y=.267+i*.419
    box(0,y,0,w,.059,d,crema)
    for(const s of dos?[-1,1]:[1]){
     const r=s*d/2,f=s===1?0:p
     box(0,y,r,w,.071,.019,i%2?verde:rojo)
     for(let j=0;j<m;j++){
      const n=(tipo===1?[7,8,6,5][(i+j)%4]:tipo===0?[0,1,4,10,2,15,12,13][(j+4*(i%2)+(s<0?2:0))%8]:[3,12,9,13,11,14][(i+j)%6])
      const cx=w*((j+.5)/m-.5),l=w/m
      for(let k=0;k<7;k++){
       if(rand()<.052||tipo===0&&s>0&&i===2&&j===1)continue
       envase(cx+l*(k-3)/7.4,y+.031,r-s*(.136+rand()*.044),n,tipo===1&&n!==5||n===3,f,.327+rand()*.035,.197)
      }
      if(!(tipo===0&&s>0&&i===2&&j===1))placa(cx,y,r+s*.016,.169,.066,n===0?'1,20':n===1?'1,45':n===7?'0,50':n===8?'0,95':'1,10',f,'#fff5cd','#302e24')
     }
    }
   }
   for(const s of dos?[-1,1]:[1]){
    box(s*(w/2+.033),.946,0,.091,1.719,d,roble)
    const f=-s*p/2
    for(let i=0;i<3;i++){
     box(s*(w/2+.198),.42+.408*i,0,.279,.043,d,miel)
     for(let k=-1;k<=1;k++)envase(s*(w/2+.211),.443+.408*i,k*.226,[tipo===0?0:8,tipo===0?1:7,6][i],tipo===1,f)
    }
    placa(s*(w/2+.093),1.746,0,d,.243,['DESPENSA','BEBIDAS','CONSERVAS'][tipo],f)
   }
  })
 }
 estante(-.889,-3.491,7.098,0);estante(-.889,-.732,7.098,1)
 estante(-9.105,.341,8.072,2,-p/2)
 cartel(-1.19,2.38,-3.491,2.39,'DESPENSA','Galetes i cereals')
 cartel(-.52,2.38,-.732,2.29,'BEBIDAS','Aigua i sucs')
 // Refrigerados, con puertas separadas, zócalo ventilado y tiradores.
 for(let j=0;j<4;j++){
  const x=-9.691+j*2.164
  block(x,6.158,2.126,.727,2.179,pino)
  for(let i=0;i<4;i++){
   const y=.359+.423*i
   box(x,y,5.641,2.076,.038,.391,blanco)
   for(let k=0;k<8;k++)envase(x-.882+k*.251,y+.021,5.627,[7,6,8,5][j],j<2,p,.349)
  }
  for(const s of [-1,1]){
   const dx=x+s*.512
   box(dx,1.117,5.433,.998,1.673,.014,0xbedde7,0,0,0,glass)
   box(x+s*.062,1.183,5.346,.033,.46,.064,metal)
   box(x+s*1.022,1.128,5.417,.035,1.713,.038,metal)
   for(let k=0;k<3;k++)box(dx,.171+k*.037,5.415,.907,.014,.026,oscuro)
  }
  beam(x,1.96,5.613,2.04,.034,.332,0xfff3cf)
  hit(x,5.684,2.092,.575,2.17)
  placa(x,2.113,5.407,2.076,.25,['AGUA','REFRESCOS','ZUMOS','LÁCTEOS'][j],p)
 }
 // Panadería. Separadores de madera, barras greñadas y bandejas de bollería.
 block(-5.389,-6.459,8.785,.92,.789,roble)
 box(-5.389,1.594,-6.884,8.785,1.74,.116,0x955831)
 for(let j=0;j<8;j++){
  const x=-9.23+j*1.097
  for(let r=0;r<2;r++){
   const y=.86+.641*r
   box(x,y,-6.418,1.067,.077,.896,haya)
   box(x-.515,y+.267,-6.388,.049,.53,.825,miel)
   box(x,y+.143,-5.985,1.066,.256,.068,haya)
   for(let i=0;i<5;i++){
    if(rand()<.105)continue
    const a=rand()*.13-.065,q=x+(i-2)*.188
    const h=.71+rand()*.2
    obj('bulb',q,y+.414,-6.29,.19,h,.199,[0xe7a342,0xd78c32,0xf0b95c][(i+j)%3],0,-.339,a)
    for(let k=-1;k<=1;k++)obj('leaf',q-a*k*.141,y+.466+k*.137,-6.212-k*.048,.122,.043,.039,0xffdb94,0,-.339,.398)
   }
   precio(x,y+.163,-5.945,j%3===1?1:0)
  }
 }
 placa(-5.31,2.546,-6.807,3.78,.483,'FLECA   ·   PAN',0,'#713a20')
 for(let j=0;j<4;j++){
  const x=-8.82+j*2.19
  cyl(x,3.026,-5.84,.018,.8,oscuro);obj('cup',x,2.674,-5.84,.436,.243,.436,rojo,0,p)
  beam(x,2.553,-5.84,.29,.012,.29,0xffe6a3)
 }
 block(-6.827,-4.798,5.2,.776,.696,haya);hit(-6.827,-4.798,5.263,.791,1.362)
 box(-6.827,.706,-4.388,5.296,.116,.071,miel)
 for(let j=0;j<25;j++)box(-9.32+j*.207,.39,-4.395,.015,.48,.026,roble)
 for(let i=0;i<6;i++){
  const x=-8.98+i*.86
  box(x,.802,-4.779,.819,.031,.629,crema)
  for(let k=-1;k<=1;k++)for(let m of [-1,1]){
   const dx=x+k*.252,z=-4.792+m*.149
   if(i%3===1){
    obj('bulb',dx,.91,z,.23,.166,.22,0xf3b65c)
    obj('bulb',dx,.956,z,.234,.083,.225,0x653422)
    obj('bulb',dx,.987,z,.075,.042,.076,rojo)
   }else{
    for(let q=-1;q<=1;q++)obj('bulb',dx+q*.067,.866,z+.041*q*q,.105,.114-.025*q*q,.169-.04*q*q,q?0xc47827:0xf1ad44,0,0,q*.18)
   }
  }
  precio(x,.735,-4.341,i%3===1?6:1,0,.395)
 }
 box(-6.827,1.041,-4.39,5.258,.562,.036,0xc0ebe5,0,.119,0,glass)
 box(-6.827,1.341,-4.8,5.328,.037,.86,0xcbeceb,0,0,0,glass)
 for(let k=0;k<=4;k++)box(-9.436+1.305*k,1.052,-4.367,.035,.61,.039,metal,0,.119)
 for(const z of [-5.214,-4.375])box(-6.827,1.339,z,5.313,.04,.05,metal)
 // Un puesto bajo deja libre la circulación alrededor de la columna.
 cartel(-6.386,2.419,1.947,2.101,'FRUTA','Fruita del dia')
 block(-6.356,1.93,2.396,1.01,.552,verde)
 for(let j=0;j<3;j++){
  const x=-7.138+.783*j
  for(let k=0;k<3;k++)box(x,.414+k*.139,1.4,.736,.094,.035,haya)
  for(let s of [-1,1]){
   box(x,.745,1.93+s*.469,.759,.204,.043,miel)
   box(x+s*.371,.762,1.93,.038,.248,.91,haya)
   precio(x,.748,1.93+s*.495,j===2?3:2,s===1?0:p)
  }
  box(x,.677,1.93,.761,.097,.89,roble)
  for(let a=0;a<4;a++)for(let b=0;b<5;b++){
   const dx=x+(a-1.5)*.167+.041*rand(),z=1.93+(b-2)*.162+rand()*.034
   const y=.804+.093*rand()
   if(j===2){
    if(a%2===0&&b%2===0)obj('bulb',dx+.059,y,z,.297,.262,.275,0x4e8d35)
   }else{
    obj('bulb',dx,y,z,.183,.182,.182,(j?[0xffab29,0xff8024]:[0xbc271f,0xf0511e])[b%2])
    if(a%2===1)obj('leaf',dx+.026,y+.083,z,.086,.038,.056,0x56832c,0,0,.31)
   }
  }
 }
 hit(-6.356,1.93,2.396,1.01,1.07)

 // Arcones. Las tapas se solapan y dejan ver las hileras de polos.
 const x0=-.917,z0=2.325
 block(x0,z0,7.161,1.08,.61,blanco)
 for(const s of [-1,1]){
  const z=z0+s*.53
  box(x0,.773,z,7.162,.223,.079,azul)
  box(x0,.92,z,7.18,.065,.096,blanco)
  for(let i=0;i<4;i++){
   const x=x0+(i-1.5)*1.78
   placa(x,.685,z+s*.05,1.697,.384,(s>0?['AIGUA FRESCA','REFRESCOS','HELADOS','POLOS']:['AIGUA FRESCA','REFRESCOS','GELATS','CORNETES'])[i],s===1?0:p,i%2?'#ce4939':'#23648a')
  }
 }
 // La mitad de poniente va destapada y llena de botellas en hilera, como en la foto de la web.
 box(x0-1.79,.70,z0,3.5,.04,1,0xeef6f7)
 for(let i=0;i<27;i++)for(let k=0;k<7;k++){
  const x=x0-3.44+i*.128,z=z0-.4+k*.128,m=Math.floor(i/5.5)
  if(k===6&&Math.abs(x+2.72)<.86)continue
  const [c,t]=[[0x4a1013,rojo],[0x2f8a4e,0xe8ede6],[0xbfe4ee,0xf4f7f2],[0x9fd3ea,0x2553b8],[0xf0a22e,0xf7f0d8]][m%5]
  cyl(x,.80,z,.052,.19,c);obj('bulb',x,.895,z,.104,.09,.104,c);cyl(x,.95,z,.018,.06,c);cyl(x,.985,z,.023,.024,t)
 }
 for(let j=0;j<8;j++){
  const x=x0+(j-3.5)*.892
  if(j<4){for(const s of [-1,1])box(x+.446,.848,z0+s*.5,.036,.2,.05,metal);precio(x,.918,z0+.582,[4,14,4,5][j]);continue}
  // Tapas corridas hacia el lado de la despensa: el género queda a mano.
  box(x,.985,z0-.29,.848,.02,.46,0xace0e5,0,0,0,glass)
  box(x,1.004,z0-.10,.235,.03,.03,oscuro)
  for(let s of [-1,1]){
   box(x+s*.44,.848,z0,.036,.321,1.12,metal)
   for(let i=-2;i<=2;i++){
    const q=x+.155*i
    box(q,.775,z0+s*.224,.145,.165,.394,[rojo,amarillo,azul,0xe36f93][(j+2+i)%4])
    box(q,.864,z0+s*.224,.109,.009,.124,crema,0,0,0)
   }
  }
  precio(x,.918,z0+.582,[10,17,11,10][j-4])
 }
 hit(x0,z0,7.2,1.146,1.005)
 cartel(x0,2.38,z0,2.083,'HELADOS','Gelats i polos')
 // Artículos de playa. Sombrillas plegadas, cubos apilados y pelotas.
 for(let j=0;j<4;j++){
  const x=6.881+j*.951
  block(x,5.98,.914,.585,.597,azul)
  box(x,1.343,6.228,.924,1.61,.083,haya)
  if(j<2){
   for(let i=-1;i<=1;i++){
    const k=x+i*.251
    cyl(k,1.314,5.838,.023,1.412,metal)
    obj('cup',k,1.448,5.838,.234,1.154,.234,[azul,amarillo,rojo,verde][i+1+j],0,p)
    cyl(k,1.56,5.838,.118,.053,crema)
   }
  }else{
   box(x,1.313,5.918,.948,.051,.568,miel)
   for(const s of [-1,1]){
    for(let i=0;i<4;i++)obj('cup',x+s*.203,.832+i*.072,5.911,.381,.297,.381,[rojo,verde,azul,amarillo][i])
    obj('bulb',x+s*.211,1.558,5.917,.438,.438,.438,s<0?rojo:amarillo)
    cyl(x+s*.211,1.558,5.917,.221,.103,crema,0,s*.369)
   }
  }
  precio(x,.551,5.676,j%2?9:8,p)
 }
 placa(8.29,2.22,5.92,3.719,.316,'PLAYA   ·   PLATJA',p)
 // Panel de precios en la zona de paso, vinilos e iluminación de mostrador.
 placa(-.39,1.671,5.711,2.38,.309,'RECUERDOS',p,'#d65427')
 placa(1.608,1.671,5.711,1.52,.309,'POLOS',p,'#2267a1')
 for(let j=0;j<3;j++){
  const x=1.394+j*.228
  box(x,1.434,5.953,.056,.183,.035,miel)
  box(x,1.604,5.953,.181,.234,.089,[rojo,0xf58a16,verde][j])
  obj('bulb',x,1.704,5.953,.185,.157,.089,[rojo,0xf58a16,verde][j])
 }
 for(const x of [-1.297,2.11])cyl(x,1.498,5.736,.026,.419,metal)
 for(let j=0;j<3;j++){
  const z=-2.613+j*2.176
  // Detalles de la cinta, paquetes de impulso y separadores.
  for(const s of [-1,1]){
   for(let k=0;k<6;k++)box(9.092+k*.063,1.08,z+s*.244,.021,.022,.206,metal)
   box(7.936,.206,z+s*.391,3.272,.146,.039,oscuro)
   box(8.6,.531,z+s*.394,.92,.477,.026,0xdcdcce)
   for(let k=0;k<5;k++)box(8.267,.389+k*.069,z+s*.411,.189,.021,.018,metal)
   placa(7.039,.587,z+s*.395,1.345,.286,'LA BALLENA',s===1?0:p)
  }
  for(const k of [-1,0,1])for(let i=0;i<4;i++){
   box(8.633+k*.047,1.451,z-.093+i*.064,.032,.016,.047,i===3?rojo:oscuro,0,0,-.209)
  }
  box(8.682,1.472,z-.066,.095,.134,.009,blanco,0,0,-.167)
  for(let i=0;i<4;i++)box(8.682,1.43+.021*i,z-.071,.067,.004,.004,oscuro)
  if(j!==1)placa(7.625,1.245,z-.251,.556,.142,'CERRADA',p,'#bd3c2b')
  else placa(7.625,1.245,z-.251,.556,.142,'ABIERTA',p)
  box(7.625,1.221,z-.23,.583,.203,.033,verde)
  for(let i=0;i<3;i++)for(let k=0;k<5;k++){
   const x=6.109+i*.134,y=1.171+.163*k
   box(x,y,z+.23,.113,.135,.071,[rojo,verde,amarillo,azul,rojo][k])
   box(x,y,z+.269,.088,.048,.009,blanco)
  }
  box(6.245,1.485,z+.167,.453,.83,.035,oscuro)
 }
 // Quitamiedos y suelo acanalado de ambos pasos.
 for(const [x,z] of [[4.203,6.419],[salidaPatio,-6.387]]){
  box(x,.092,z,2.227,.016,1.116,0x274947)
  for(let k=-8;k<=8;k++)box(x+k*.126,.103,z,.054,.009,1.057,0x39615a)
 }
 // El horario se lee a través del cristal. La columna queda al borde derecho.
 for(let j=0;j<2;j++){
  const x=6.441+j*.554
  for(let k=0;k<6;k++)box(x-.174+k*.069,.52,-4.571,.027,.301,.016,0x0f4837)
  for(let k=0;k<2;k++)box(x,.706,-4.933+.276*k,.432,.026,.028,oscuro)
 }
}
