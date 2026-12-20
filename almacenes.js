// Poniente. El plano de Luna Martich (fig. 24) separa los almacenes del súper.
// La foto 70 muestra el edificio junto a las plazas. El de la 152 no es el
// mismo: faltan el antepecho, el cierre superior y el portón. Lugar estimado.
const {PI:pi,sin,cos,hypot,atan2}=Math
const teja=0xad5d3b,cal=0xf5ebd6,gris=0xb6aea1,metal=0x5a6260,negro=0x273431
export const nave=[141.02,185.94,5.77,27.75,.068]
export const obra=[110.65,184.56,11.06,8.48,-.118]
export const cocheras=[166.68,206.17,23.7,11.82,.034]
// Cota de la acera, en el mismo sistema local que las cinco bóvedas.
export function sobreAcera(x,z){
 const [cx,cz,d,l,a]=nave
 const lado=(x-cx)*cos(a)+(z-cz)*sin(a)
 return lado>=d/2&&lado<d/2+1.55&&Math.abs((z-cz)*cos(a)-(x-cx)*sin(a))<l/2+.185
}
export function construirPoniente({frame,box,block,bricks,cyl,hit,obj,quad,texture}){
 // Frente de tablas machihembradas, perfil, cerrojo y tirador.
 function porton(x,z,w,h,oscuro=false){
  const n=Math.ceil(w/.151)
  box(x,h/2+.088,z,w+.117,h+.138,.09,negro)
  for(let k=0;k<n;k++){
   const c=oscuro?[0x825c40,0x76513a,0x886141]:[0xa4784a,0xaf8456,0x996c42]
   box(x+w*((k+.5)/n-.5),h*.5+.082,z+.056,w/n-.011,h,.069,c[(k*k+3*k+Math.floor(k/3))%3])
  }
  for(const s of [-1,1])box(x+s*(w*.5+.049),h/2+.084,z+.062,.088,h+.115,.098,0x705038)
  box(x,.119,z+.089,w,.063,.029,metal)
  box(x,h+.126,z+.067,w+.234,.093,.149,gris)
  box(x-w*.32,1.121,z+.103,.08,.23,.041,metal)
  box(x-w*.32+.043,1.191,z+.155,.154,.038,.034,0xe3d7ab)
 }
 function ladrillo(x,z,w,h,y=.074,a=0){
  frame(x,z,a,()=>{
   box(0,y+h/2,0,w,h,.176,teja)
   for(const s of [-1,1])bricks(0,s*.092,w,h,s===1?0:pi,y)
  })
 }
 // Cinco bóvedas tabicadas rebajadas, con remate cerámico y testeros
 // claros. Las bandas se instancian con el resto de los edificios.
 const [nx,nz,d,longitud,rumbo]=nave
 frame(nx,nz,rumbo-pi/2,()=>{
  const luz=longitud/5,h=3.36,f=.584,r=luz*luz/(8*f)+f*.5
  const a=Math.asin(luz*.5/r),y=t=>h+f-r*(1-cos(t))
  block(0,0,longitud,d,h,cal)
  box(0,.016,0,longitud+.041,.155,d+.041,0x918879)
  box(0,.061,d/2+.73,longitud+.37,.133,1.64,0xcac2aa)
  bricks(0,-d/2-.009,longitud,h,pi)
  for(const s of [-1,1]){
   bricks(s*(longitud/2+.008),0,d,h,-s*pi/2)
  }
  for(let i=0;i<5;i++){
   const x=(i-2)*luz
   for(let j=0;j<14;j++){
    const u=a*(j/7-1),v=u+a/7
    const l=r*sin(u),b=r*sin(v),p=y(u),q=y(v),m=x+(l+b)/2
    const h1=(p+q)/2
    box(m,(h1+h)/2,0,b-l+.005,h1-h+.056,d-.012,cal)
    box(m,h1+.041,0,hypot(b-l,q-p)+.019,.138,d+.375,0xba8666,0,0,atan2(q-p,b-l))
    box(m,h1+.076,d/2+.201,hypot(b-l,q-p)+.011,.133,.067,0xf2dab0,0,0,atan2(q-p,b-l))
   }
   const s=i===0?-1:i===4?1:0
   if(s)porton(x+s*1.225,d/2+.046,2.51,2.758,true)
   if(!s)continue
   const w=1.365
   box(x-s*1.926,2.991,d/2+.006,w,.658,.063,0x313a39)
   for(let j=0;j<6;j++)box(x-s*1.926,2.733+j*.105,d/2+.053,w,.044,.061,0x63645a,0,.32)
   box(x-s*1.926,2.649,d/2+.069,w+.105,.056,.182,gris)
  }
  for(let i=0;i<6;i++){
   const x=(i-2.5)*luz
   box(x,h/2+.075,d/2+.063,.196,h,.198,teja)
   bricks(x,d/2+.166,.196,h)
   if(i%2===1){
    cyl(x+.151,1.716,d/2+.158,.039,3.291,metal)
    for(const t of [.415,2.941])cyl(x+.151,t,d/2+.158,.051,.041,gris)
   }
  }
  box(0,.162,d/2+.011,longitud,.196,.035,0x837c6a)
 })
 // El edificio de la esquina de las fotos 69 y 70. Banda blanca, ventana
 // corredera sobre cada paño y portón de tablas en el extremo de la calle.
 const [cx,cz,w,fondo,giro]=cocheras
 frame(cx,cz,giro,()=>{
  const z=fondo/2,h=5.61
  block(0,0,w,fondo,h,teja)
  box(0,.027,0,w+.022,.174,fondo+.022,0x82766c)
  for(const s of [-1,1]){
   bricks(0,s*(z+.009),w,h,s>0?0:pi)
   bricks(s*(w/2+.009),0,fondo,h,-s*pi/2)
   box(0,.216,s*(z+.011),w,.293,.059,0x8d7561)
   box(s*(w/2+.014),.216,0,.061,.293,fondo,0x8d7561)
  }
  box(0,5.758,0,w+.614,.22,fondo+.617,0xc69b56)
  box(0,5.899,0,w+.642,.077,fondo+.649,cal)
  box(0,5.951,0,w+.265,.036,fondo+.252,0xa59a85)
  for(const s of [-1,1])frame(0,0,s===1?0:pi,()=>{
   for(let i=-3;i<=3;i++){
    const x=i*3.072
    box(x,4.87,z+.037,2.92,1.462,.063,cal)
    box(x,4.813,z+.082,1.566,1.109,.054,0x9b9d8e)
    for(const lado of [-1,1]){
     box(x+lado*.367,4.827,z+.114,.697,1.012,.03,lado===1?0x324142:0x465755)
     box(x+lado*.368,5.269,z+.138,.694,.084,.013,0x596460)
    }
    box(x,4.212,z+.121,1.72,.079,.231,cal)
    if(i===-3||i===0||i===2)porton(x,z+.075,2.656,2.748)
    else{
     box(x,2.353,z+.036,2.319,.716,.058,negro)
     for(let j=0;j<11;j++)box(x-1.071+.214*j,2.356,z+.093,.045,.728,.043,0xcac4ac)
     box(x,1.994,z+.102,2.438,.088,.212,gris)
    }
   }
   for(const x of [-10.982,10.982]){
    cyl(x,2.916,z+.092,.053,5.524,0x867159)
    for(let i=1;i<=5;i++)cyl(x,i,z+.09,.068,.064,metal)
   }
   for(const x of [-9.21,6.14]){
    box(x,2.41,z+.186,.419,.53,.019,cal)
    cyl(x,2.464,z+.206,.168,.03,0xb3352b,pi/2)
    cyl(x,2.464,z+.225,.127,.013,0x284873,pi/2)
    box(x,2.464,z+.243,.291,.031,.013,0xce3830,0,0,-.87)
   }
  })
 })

 // Foto 152. La planta alta se ve a cielo abierto. Los portantes quedan
 // por delante de la fábrica y los huecos dejan pasar la luz entre los pinos.
 const [ox,oz,ancho,prof,a]=obra
 const rejilla=texture(g=>{
  g.fillStyle='#95634d';g.fillRect(0,0,256,256)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const u=32*i,v=32*j
   g.fillStyle='#ce9872';g.fillRect(u,v,31,2)
   g.fillStyle='#573425';g.fillRect(u+3,v+4,25,24)
   g.fillStyle='#282725';g.fillRect(u+6,v+5,22,18)
   g.fillStyle='#b17754';g.fillRect(u+14,v+4,4,24);g.fillRect(u+3,v+14,25,4)
  }
 })
 frame(ox,oz,a,()=>{
  const techo=2.887
  block(0,0,ancho,prof,techo-.16,cal)
  box(0,.026,0,ancho+.064,.215,prof+.064,0x948876)
  box(0,techo,0,ancho+.62,.265,prof+.664,0x948e80)
  box(0,techo+.102,0,ancho+.66,.069,prof+.702,gris)
  box(0,techo-.151,0,ancho+.51,.059,prof+.56,0x706960)
  // Los paños inferiores blancos están divididos por pilares de hormigón.
  for(let lado=0;lado<4;lado++)frame(0,0,-lado*pi/2,()=>{
   const largo=lado%2?prof:ancho,z=(lado%2?ancho:prof)/2
   const n=lado%2?3:4,paso=largo/n
   for(let j=0;j<n;j++){
    const x=(j+.5)*paso-largo/2,px=x-paso*.5
    const puerta=lado===0&&j===2
    box(px,1.411,z,.23,2.833,.249,0xc0bcae)
    box(px,3.985,z,.235,2.061,.234,0xb7af9b)
    if(!puerta){
     quad(rejilla,x,1.913,z+.011,paso-.221,.866,0,0,0,(paso-.221)/1.44,.609)
     box(x,1.457,z+.036,paso-.221,.061,.163,gris)
    }else{
     box(x,1.197,z+.023,1.074,2.248,.082,0x684638)
     box(x,1.171,z+.078,.921,2.181,.037,0xe3deca)
     box(x+.351,1.139,z+.126,.159,.05,.083,metal)
     box(x,2.427,z+.121,1.362,.073,.301,gris)
     box(x,.087,z+.278,1.489,.174,.655,gris)
    }
    box(x,.172,z+.023,paso-.222,.21,.057,0x988c79)
    const p=paso-.23
    if(lado===0&&j===1){
     ladrillo(x-p*.39,z,p*.22,1.98,3.012)
     ladrillo(x+p*.394,z,p*.212,1.98,3.012)
     ladrillo(x,z,p*.576,.254,4.738)
    }else if((j+lado)%3!==0){
     ladrillo(x,z,p,1.345,3.012)
     ladrillo(x,z,p,.154,4.838)
     for(const s of [-1,1])ladrillo(x+s*.372*p,z,.256*p,.481,4.357)
    }else ladrillo(x,z,p,1.98,3.012)
   }
  })
  // Respiradero de zinc y marcas de escorrentía en el canto del forjado.
  cyl(1.63,3.218,prof/2+.102,.074,.468,metal)
  cyl(1.63,3.454,prof/2+.102,.147,.117,gris)
  cyl(1.63,3.512,prof/2+.102,.166,.027,metal)
  for(let i=0;i<21;i++){
   const h=.07+.105*sin(i*1.41)**2
   box(-5.4+i*.527,2.993-h/2,prof/2+.334,.09+.041*cos(i*2),h,.008,0x817c6e)
  }
 })
 // Sólo se recrea la franja visible de la malla de la foto 153.
 frame(111.35,173.87,-.044,()=>{
  for(let j=-6;j<=6;j++){
   cyl(j*2.35,.968,0,.043,2.082,metal)
   if(j===6)break
   const y=.948+.041*sin(j*12.23)
   box((j+.5)*2.35,y,0,2.343,1.744,.044,0x295a4c,0,0,.017*cos(j*.82))
   box((j+.5)*2.35,1.86,0,2.35,.025,.048,gris)
  }
  hit(0,0,28.28,.116,1.989)
  for(let i=0;i<149;i++){
   const x=13.816*sin(i*3.764),z=.594+sin(i*1.466)**2*2.26
   obj('leaf',x,.216,z,.193,.378+.494*cos(i*.564)**2,.18,[0xbba657,0x909a51,0xbba164,0xc0ae6a][i%4],i,0,.354*sin(i))
  }
 })
}
