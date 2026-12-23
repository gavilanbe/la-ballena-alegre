import {ponerD} from './tablilla.js'
import {placaD} from './n5.js'
import {palmera} from './palmeras.js'
import {arbolitos,palmeras} from './levante2005.js'
import {vallasPlaya,vallasEste} from './perimetro.js'
// Cruce de las fotos de julio con las dos hileras visibles en el vuelo de 2005.
export const extraWalls=[]
// Copas de levante para la sombra del suelo: x, z y diámetro.
export const plantados=[]
export function levante(api){
 const {box,post,obj,frame,slab,sign,agave,shrub,area,rail,palm,cabins,reserve,pine,arbol,clear,recycle,car,firme}=api
 const {sin,cos,atan2,hypot,PI}=Math,tau=PI*2
 const white='#fffae8',terra='#b97759',green='#6a8742',iron='#3e5149',wood='#75452e',cane='#9c7348'
 let seed=6843
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function wall(x,z,w,d,a,h){extraWalls.push([x,z,w,d,a,h])}
 function strip(x,z,u,v,fn){let a=atan2(v-z,u-x),l=hypot(u-x,v-z);frame(x,z,a,()=>fn(l));return [l,a]}
 function lamp(x,z,h=3.92){
  post(x,z,0,h,.089,iron);post(x,z,.02,.28,.169,iron)
  post(x,z,h-.19,.17,.128,iron)
  obj('cap',x,h+.071,z,.444,.37,.45,'#f8eaca',0,PI)
  obj('dome',x,h+.321,z,.71,.18,.71,'#657268')
  post(x,z,h+.399,.094,.084,iron)
 }
 // El ritmo de módulos es de unos 3,1 m. La última pieza del norte deja el testero visto.
 function casetas(n,x,z,dx,dz,beach){
  const a=atan2(dz,dx),w=hypot(dx,dz),L=n*w,X=x+dx*(n-1)/2,Z=z+dz*(n-1)/2
  reserve(X-1.6*sin(a),Z+1.6*cos(a),L+.3,6.8,a)
  for(let i=0;i<n;i++)cabins.push([x+dx*i,z+dz*i,w,3.54,a])
  frame(X,Z,a,()=>{
   area('Casetas de levante · bóvedas y testeros')
   box(0,1.204,0,L,2.38,3.54,'#b67a5e');box(0,1.21,1.742,L-.1,2.32,.161,'#fbf2da')
   box(0,.15,1.792,L,.14,.08,'#dbc7a6')
   slab(0,2.974,L+.19,2.34,'#c29d87',.082)
   if(!beach)slab(0,4.52,L+.29,.87,'#d0a397',.083)
   for(let s of [-1,1]){
    for(let i=0;i<26;i++){
     box((L/2+.009)*s,.146+i*.084,0,.022,.013,3.532,'#d8ab8c')
     for(let j=0;j<9;j++)box((L/2+.013)*s,.191+i*.084,-1.637+j*.36+(i%2)*.173,.019,.082,.014,'#d3a68a')
    }
    box((L/2+.022)*s,1.207,1.72,.083,2.338,.175,white)
   }
   for(let k=0;k<n;k++)frame((k-(n-1)*.5)*w,0,0,()=>{
    const end=k===n-1&&!beach
    // Bóvedas continuas con extradós gris y canto verde pintado.
    const curve=x=>2.755-.153*x*x
    for(let i=-4;i<=4;i++){
     const x=i*w/9,y=curve(x),b=-Math.atan(.306*x),r=(w/9+.008)/cos(b)
     box(x,y,0,r,.106,4.13,['#dedac3','#e1ddc6','#d3d0bd'][(i+k+6)%3],0,0,b)
     box(x,y-.072,1.932,r,.026,.248,'#9f9e79',0,0,b)
     if(i===-4)box(x-r*.45,y+.066,0,.076,.084,4.17,'#b8b49f')
     box(x,y,2.073,r,.118,.074,'#697c49',0,0,b)
     box(x,(y+2.25)*.5,0,w/9+.001,y-2.25,3.54,terra)
     box(x,(y+2.25)*.5,1.78,w/9+.003,y-2.25,.086,'#fbf2da')
    }
    box(-w*.5,1.212,1.811,.139,2.27,.086,'#a85e42')
    if(!end){
     box(-.849,1.155,1.855,.897,2.126,.074,['#8d5031','#925634','#965e39'][k%3])
     box(-.849,1.528,1.902,.713,1.225,.025,'#315957')
     box(-.849,.525,1.901,.717,.632,.02,'#965938')
     box(-.849,.144,1.968,.961,.084,.257,'#b48160')
     box(-.515,.995,1.94,.154,.038,.045,'#cba46a')
     if(k%3!==0){
      box(-.849,1.727,1.922,.713,.794,.036,'#e1dbc1')
      for(let j=0;j<8;j++)box(-.849,1.348+j*.097,1.952,.695,.013,.028,'#ada98c')
     }
    }
    const p=end?.03:.516,b=end?1.32:1.393
    box(p,1.498,1.856,b,1.236,.079,wood)
    box(p,1.499,1.905,b-.138,1.062,.039,'#375f5e')
    box(p,1.495,1.935,.053,1.116,.053,wood)
    box(p,.851,1.914,b+.131,.052,.244,'#e8cdb0')
    if(!end&&k%4){
     const d=.316+.734*(.5+.5*cos(k*8.112))
     box(p,2.027-d/2,1.936,b-.142,d,.055,'#f3efdf')
     for(let j=0;j<d/.099;j++)box(p,1.985-j*.099,1.966,b-.135,.013,.019,'#c5c3a7')
    }else{
     for(let s of [-1,1])box(p+s*.429,1.505,1.923,.227,1.014,.026,'#e0ceaa')
    }
    if(end){
     box(1.021,1.859,1.839,.323,.508,.033,'#af5137')
     box(1.021,1.859,1.864,.282,.471,.022,white)
     box(1.021,1.983,1.88,.262,.111,.025,'#326445')
     for(let v of [-1,1])box(1.021,1.78+v*.036,1.88,.197,.028,.024,'#ad4236')
    }
    // Aberturas traseras y vierteaguas visibles desde la cerca.
    box(.236,1.661,-1.782,.918,.719,.061,wood)
    box(.236,1.661,-1.829,.847,.654,.044,white)
    for(let j=0;j<6;j++)box(.236,1.39+j*.106,-1.857,.832,.014,.017,'#baa58a')
    box(.236,1.276,-1.847,1.021,.067,.24,'#ccb194')
    area('Vida en las parcelas · aceras y cañizos')
    for(let j=0;j<6;j++)slab((j-2.5)*w/6,beach?2.978:3.374,w/6-.018,beach?2.309:3.036,k%3===0?'#e1b5a2':'#dfb19b',.088)
    for(let j=1;j<=(beach?5:6);j++)box(0,.089,1.852+j*.439,w-.018,.004,.014,'#b69078')
    if(beach){
     box(w/2-.038,.458,2.96,.081,.873,2.23,cane)
     for(let j=0;j<13;j++)box(w/2-.041,.46,1.96+j*.169,.121,.867+rand()*.076,.069,'#b88c57')
     const c=k%3===0?'#996d38':'#a97b46'
     post(.08,3.731,.09,2.342,.093,wood)
     obj('cap',.08,2.304,3.731,2.912,.78,2.912,c)
     obj('cap',.08,2.712,3.731,1.007,.304,1.007,c)
     for(let j=0;j<15;j++){
      const b=j*tau/15
      box(.08+1.322*cos(b),1.999,3.731+1.322*sin(b),.413,.022,.072,j%2?'#d1a063':'#85572e',b,0,-.57)
     }
     obj('round',.08,.801,3.731,1.022,.071,1.022,white)
     for(let s of [-1,1]){
      box(.08+s*.828,.464,3.731,.39,.06,.47,white)
      box(.08+s*1.013,.626,3.731,.045,.597,.467,white)
      for(let m of [-1,1])box(.08+s*.828,.255,3.731+m*.18,.287,.387,.052,white)
     }
    }else if(k%2===1){
     obj('ball',.65,.255,4.692,.349,.364,.349,'#f1f0df')
    }
    area('Casetas de levante · bóvedas y testeros')
   })
  })
  if(beach)for(let k=0;k<n;k++){
   let xx=x+dx*k,zz=z+dz*k
   wall(xx-3.731*sin(a),zz+3.731*cos(a),1.99,.905,a,.835)
   wall(xx+dx/2-2.96*sin(a),zz+dz/2+2.96*cos(a),.103,2.21,a,.912)
  }
 }
 casetas(33,568.53,148.5,.461,3.064,false)
 casetas(26,606.13,370.1,.526,3.04,true)
 area('Levante · arbolado y claros')
 // Los pies y el ancho de cada copa salen del vuelo (trazado/arbolado.mjs), y se plantan al final. Las hileras
 // regulares que había aquí ya no dibujan nada: gastan sus sorteos y guardan su hueco, para que no se mueva el resto.
 const medido=(x,z)=>x>348&&x<605&&z>362&&z<437
 function tree(x,z,s=1,weeping=false){
  if(!clear(x,z,.31))return
  reserve(x,z,1.45,1.45)
  const mudo=medido(x,z)
  if(!mudo)wall(x,z,.23*s,.23*s,0,3.84*s)
  const h=(weeping?5.5:3.45+1.21*rand())*s
  // Un sorteo por rasgo del árbol antiguo: el resto de Levante no se mueve.
  const v=rand();for(let i=0;i<14;i++)rand()
  if(!mudo)arbol(weeping?'llora':'hoja'+(v>.5?1:0),x,z,v*tau,weeping?h*1.12:h*1.28,(weeping?5.9:4.7)*s,'#7e674e',weeping?'#7a943f':['#668047','#809541','#5f813e','#69843a','#728c44'][v*5|0])
 }
 for(let x=398;x<521;x+=6.18){
  tree(x,373.61+.022*(x-398),1.202+rand()*.3)
  tree(x+1.5,365+.018*(x-398),.73+rand()*.344)
 }
 for(let x=350;x<521;x+=8.7){
  tree(x,406.82+.022*(x-350),1.093+rand()*.405)
  tree(x-.41,429.8+.022*(x-350),.69+rand()*.411)
 }
 for(let x=533;x<600;x+=9.7)tree(x,433.39-(x-533)*.061,.61+rand()*.26)
 for(let [x,z,s] of [[311,395,1],[336.1,395.6,1],[360,395,.95],[374.6,395.7,1],[387,394,1],[402,396,1],[418,397,1],[431,397,1],[443,397,1],[458,397,1],[469,397,1],[488,398,1],[499,398,1],[513,398,1],[545,368,.89],[537,378,.97],[542,387,.86],[550,385,1.1],[566,392,.88],[576,400,1],[559,392,.91],[554,395,.9],[542,400,.95],[562,406,.88],[567,417,.89],[580,407,.9],[520,420,1.36],[523,419,1.37],[566,183.65,1.13]])tree(x,z,s)
 for(let [x,z] of [[538,178],[548,177.14],[553,178],[542,189],[561,204.5],[545,216],[548,223.5],[546,237]])tree(x,z,1.24,true)
 for(let x=356;x<530;x+=9.16)for(let k of [-1,1]){
  const z=417.4+(x-356)*.029+k*4.88
  if(clear(x,z,.52))rand()
 }
 for(let [x,z] of [[556,154],[558,161],[559,168],[560,186],[562,191],[516,407],[525,409],[527,414],[532,419],[594,367],[596,373],[598,380],[600,387],[601,395],[580,426]])if(clear(x,z,.47)){const h=4.2+rand()*3.04;if(!medido(x,z))palm(x,z,h)}
 // ── El arbolado del prado, tal como estaba ──
 {
  // Las calles y casitas de aquí no caen al centímetro donde las de la foto: el tronco se aparta lo justo.
  const aparta=(x,z,aire)=>{
   for(let k=0;k<5;k++){let m=0,mx=0,mz=0
    for(const [X,Z,w,d,a=0] of cabins){const c=cos(a),s=sin(a),u=(x-X)*c+(z-Z)*s,v=(z-Z)*c-(x-X)*s,p=w/2+aire-Math.abs(u),q=d/2+aire-Math.abs(v);if(p>0&&q>0&&Math.min(p,q)>m){m=Math.min(p,q);if(p<q){const g=Math.sign(u)||1;mx=c*g*p;mz=s*g*p}else{const g=Math.sign(v)||1;mx=-s*g*q;mz=c*g*q}}}
    for(const [[a,b],[c,d],r] of firme){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),dx=x-a-t*u,dz=z-b-t*v,l=hypot(dx,dz)||1,p=r+.28-l;if(p>m&&p<2.6){m=p;mx=dx/l*p;mz=dz/l*p}}
    if(!m)break;x+=mx*1.02;z+=mz*1.02}
   return [x,z]}
  const suerte=(x,z,n)=>{const v=sin(x*12.9898+z*78.233+n*37.7)*43758.5453;return v-Math.floor(v)}
  for(let [x,z,d] of arbolitos){
   const q=n=>suerte(x,z,n);[x,z]=aparta(x,z,.5)
   const alto=1.35+.66*d*(.90+.22*q(1))
   wall(x,z,.12+.028*d,.12+.028*d,0,alto*.7)
   arbol('hoja'+(q(2)>.5?1:0),x,z,q(3)*tau,alto,d*1.06,['#7e674e','#75604a','#877056'][q(4)*3|0],['#5c7d42','#668845','#55753f','#6c8c48','#5f8049'][q(5)*5|0]);plantados.push([x,z,d])
  }
  // Palmeras de plumas, jóvenes, con el penacho casi a ras de suelo.
  palmeras.forEach(([x,z,d],n)=>{
   const q=m=>suerte(x,z,m);[x,z]=aparta(x,z,.4)
   const alto=.16+.27*d*(.55+.75*q(1)),gordo=.52+.15*d
   wall(x,z,.17*gordo+.06,.17*gordo+.06,0,1.6)
   for(const e of palmera({x,y:-.03,z,alto,clase:'joven',s:d/5.35,a:q(2)*tau,n,gordo}))obj(e.g,e.x,e.y,e.z,e.w,e.h,e.w,e.c,-e.a)
   plantados.push([x,z,d*.8])
  })
 }
 area('Pinar · levante')
 function trunk(x,z,s){
  if(clear(x,z,.64)){pine(x,z,s);reserve(x,z,3.63,3.63)}
 }
 for(let z=145;z<=248;z+=7.56)for(let x=533;x<555;x+=7.86)trunk(x+rand()*3,z+rand()*3,.83+rand()*.32)
 for(let [x,z,s] of [[566,158,1],[568.6,170,.94],[571,187,1],[573,201,1.1],[574.72,210,.94],[579,238,.93],[579.4,243.78,.96],[579.76,247.31,1.02],[579,253.55,.93],[571,249.7,1.1],[565,249,1.1],[559,314,.95],[561,337,.97],[572.5,341,.98],[570,348,1],[579,353,.95],[591.3,359,.94],[596,356,1]])trunk(x,z,s)
 for(let x=296;x<=513;x+=8.73)trunk(x+.32,357.21+rand()*4+(x-296)*.011,.68+rand()*.32)
 for(let x=611;x<=645;x+=9.3)for(let z=267;z<361;z+=9.25)trunk(x+rand()*3.2,z+rand()*3,.9+rand()*.27)
 // El último testero visto desde la acera, con tres pinos delante (foto 118).
 for(let [x,z] of [[577.91,237.4],[578.5,240.55],[578.86,244.23]])pine(x,z,.94)
 for(let z=150;z<267;z+=9.81){
  if(z<168||z>225&&z<249)continue
  for(let x=602;x<631;x+=8.7)if(rand()>.26)trunk(x+rand()*2.13,z+rand()*2,.8+rand()*.21)
 }
 for(const [x,z] of [[535.4,308.7],[538.9,312.1],[542,315.2],[546,308.4],[552.6,311.7],[559.5,310.47],[556.91,317.21],[548.6,313.53],[552.96,321.3],[561.57,304.2]])trunk(x,z,.97)
 area('Levante · palmera y jardín')
 slab(565.52,312.61,7.311,9.164,'#829655',.028,-.091)
 slab(568,322.5,6.614,2.098,'#d7986e',.073,-.098)
 for(let j=0;j<13;j++)slab(565+j*.5,322.8-j*.05,.019,2.099,'#a76f51',.074,-.098)
 palm(567.36,312.7,6.88)
 for(let j=0;j<5;j++)shrub(565.68-.5*j,313.31-.43*j,.662+j*.089,1.434)
 reserve(566.5,312,6.7,7)
 for(let [x,z] of [[529.51,302],[531.3,295],[532,287],[534,284],[547,312.52],[565.24,317],[567,316.34],[564.28,314.23]])agave(x,z,.93)
 // Puntos de agua, contenedores y alumbrado. No se asignan números de parcela.
 // Los siete avances de lona y plástico se construyen completos en parcelas.js.
 area('Levante · servicios del paseo')
 for(let [x,z] of [[401.5,434.5],[545.1,409.86]]){
  reserve(x,z,2.21,2.36)
 }
 for(let [x,z] of [[390.5,450.81],[550.94,448.59],[544.4,239.45],[597.7,357.68]]){
  for(let j=0;j<2;j++)recycle(x+1.85*j,z,j?'#267550':'#2b6491',true)
  wall(x+.925,z,3.56,1.49,0,1.89);reserve(x+.9,z,4,1.9)
 }
 for(let [x,z] of [[399,433.31],[378,447.4],[434,428],[494,438],[535,438],[562.5,183.4],[571.6,233],[584.8,369],[565.9,305.6],[532.2,178],[540.8,209.6],[590,378]])lamp(x,z)
 // Los dos vehículos de referencia se sitúan en claros próximos a los alojamientos.
 area('Accesos de levante · equipajes')
 for(const [x,z,a,c] of [[330.15,396.86,.98,'#b1b2ac'],[543.9,310.31,.2,'#626558']]){
  car(x,z,a,c);reserve(x,z,4.7,2.1,a)
  // Las barras y el cofre del techo ya forman parte del vehículo.
 }
 ponerD(api)
 wall(placaD.x,placaD.z,placaD.pie,placaD.pie,placaD.angulo,placaD.alto)
 // El pie queda en tierra, entre el borde de la pista y el seto de la foto 106.
 for(let j=0;j<4;j++)shrub(301.48-j*.792,379.08,1.38-j*.083,.99)
 wall(300.292,379.08,3.05,.59,0,1.13)
 // Ramillas que enmarcan la señal. Mantenemos intacta la secuencia de los otros jardines.
 for(let j=0;j<10;j++){
  const u=300.28+.158*j,v=378.76+.08*cos(4.8*j),h=1.09+.39*sin(2.12*j)
  obj('horquilla',u,h*.5,v,.021,h,.021,'#6d6538',0,0,.048)
  for(let n=0;n<10;n++){
   const a=2.4*n+.844*j,s=.173+.12*cos(n*4.116+j)
   obj('brote',u-h*.024,h-.058*n,v,s,s,s,['#819343','#7f983f','#657f34','#94a24a'][(j+n)%4],a,.1,.25)
  }
 }
 // Pinaza y pequeños brotes al pie del poste. La pista queda despejada.
 for(let j=0;j<52;j++){
  const a=2.4*j,r=.11+.22*(1+sin(j*3.577))
  const x=placaD.x+cos(a)*r,z=placaD.z+.13+.61*sin(a)*r
  if(j%3===0){
   const h=.14+.12*(1+cos(a*3.78))
   obj('brote',x,-.036,z,h,h,h,j%2?'#84853c':'#a79c4f',a,.31,.89)
  }else obj('aciculas',x,-.035,z,.082,.022,.079,j%2?'#ac884c':'#916944',a)
 }
 for(let [x,z,s] of [[295,373,.92],[300,373.5,1.07],[302,378.79,.93],[311.7,378.72,.91],[317,373.58,.98],[322,372,1.1],[327,379.64,1],[333,373.4,.93],[345,373.7,.86],[555,222.89,.94],[564,223.4,.94]])trunk(x,z,s)
 // Malla de rombos. Solo se carga el tejido fino cerca del jugador.
 function fence(x,z,u,v,H){
  let [L,a]=strip(x,z,u,v,l=>{
   const high=H>1.3,base=high?.33:.079,n=Math.ceil(l/3.24),step=l/n
   area('Litoral · cierres y espigón')
   if(high){
    box(l/2,.132,0,l,.313,.163,'#bea98c')
    box(l/2,.316,0,l,.085,.19,'#ded1b2')
    for(let i=0;i<5;i++)box(l/2,base+i*(H-base)*.25,0,l,.019,.022,'#557763')
    for(let i=0;i<=n;i++)post(step*i,0,.24,H-.156,.059,'#41654c')
   }
   for(let k=0;k<n;k+=4){
    box(k*step+.44,H*.47+.077,0,.057,hypot(H-.09,.88),.058,'#37614a',0,0,.729*(high?.62:1))
   }
   area('Vida en las parcelas · alambre galvanizado')
   const pitch=high?.332:.37,d=(H-base)*.545
   for(let p=0;p<l-d;p+=pitch)for(let s of [-1,1]){
    box(p+d*.5,(H+base)*.5,0,.009,hypot(H-base,d),.01,'#68796e',0,0,s*.499)
   }
  })
  if(H>1.3)wall((x+u)/2,(z+v)/2,L,.152,a,H)
 }
 for(const f of vallasEste)fence(...f)
 for(let [x,u] of vallasPlaya)fence(x,455.8,u,455.8,1.119)
 area('Litoral · tamariscos y monte bajo')
 for(let z=252;z<361;z+=1.46){
  const x=588.24+(z-250)*.187
  if(rand()>.16)shrub(x-.65-rand()*.62,z,1.174+rand()*.943,2.16)
  if(rand()<.24)agave(x+.263,z,.92)
 }
 for(let z=151;z<249;z+=4.4)shrub(569.33+(z-134)*.158,z,.58+rand()*.68,1.97)
 // Bolardos, hiladas de los muretes, cañizos y pilastras. Los pasos se dejan abiertos.
 for(let x of [153,220,289,387,457,547]){
  area('Litoral · pasos de playa')
  for(let s of [-1,1]){
   const X=x+1.99*s
   box(X,1.541,455,.33,.083,2.48,'#fffdf3')
   box(X,.194,455,.312,.171,2.421,x%3?'#d6c6a9':'#c6ba9d')
   box(X,.082,455,.333,.095,2.454,x%2?'#b29d7e':'#c6b59b')
   box(X,.146,455,.318,.017,2.429,'#a38c71')
   for(let j=0;j<4;j++)box(X+s*.157,.168,454.15+j*.56,.009,.172,.016,'#bdae8f')
   for(let i=1;i<17;i++)box(X,.16+.079*i,455,.285,.008,2.409,'#d7cdb5')
   if(x===220||x===289||x===387||x===547){
    let xx=X+2.227*s
    box(xx,.718,455.733,4.28,1.43,.088,'#94714f')
    for(let j=0;j<69;j++){
     let h=1.29+rand()*.221+.049*Math.sin(x*3.1+j*.41)
     box(X+(.12+j*.062)*s,h*.5,455.694,.048,h,.124,['#ad9067','#886646','#ba9869','#95734b'][(x+j*3)%4],0,0,rand()*.083-.041)
    }
    for(let h of [.26,.63,1.19])box(xx,h,455.586,4.28,.018,.024,'#6f6658')
    wall(xx,455.73,4.28,.083,0,1.5)
   }
  }
  obj('dome',x+2,4.341,456,.659,.14,.659,'#62635e')
  post(x+2,456,3.8,.29,.145,iron)
  if(x===289||x===387||x===220){
   post(x-2.94,454.45,.07,2.725,.055,iron)
   box(x-2.94,2.555,454.45,.419,.53,.069,'#2d6287')
   for(let s of [-1,1]){
    box(x-2.94,2.595,454.41,.295,.042,.024,white,0,0,.46*s)
    box(x-2.94,2.423+s*.032,454.41,.243,.023,.025,white)
   }
  }
 }
 for(let [x,z] of [[153,441.1],[387,437],[457,439]]){
  slab(x,z,.867,.84,'#a49476',.075)
  slab(x,z,.795,.771,'#dbc39d',.077)
  slab(x,z,.682,.607,'#494c40',.079)
  obj('aciculas',x-.116,.087,z+.169,.199,.119,.149,'#ae8043',x)
  obj('aciculas',x+.173,.087,z-.151,.151,.117,.124,'#8e6533',x*.468)
  slab(x,z,.642,.574,'#a69b84',.082)
  for(let k=-4;k<=4;k++)slab(x,z+.058*k,.582,.021,'#6e7466',.085)
 }
 // Señal circular sobre poste bicolor, fotografiada en el camino paralelo a la arena.
 const signX=132.22
 frame(signX,454.94,1.46,()=>{
  post(0,0,.07,1.986,.062,'#e7e5d6')
  for(let j=0;j<5;j++)post(0,0,.227+j*.376,.183,.068,'#b34c37')
  obj('round',0,2.271,0,.658,.088,.658,'#b23f2b',0,PI/2)
  obj('round',0,2.271,.052,.509,.032,.509,'#f9f4de',0,PI/2)
 })
 sign(signX-.078,454.949,2.271,.328,.271,'10',1.46,'#f9f4de','#33352e')
 for(let x of [70.2,97.3,124.4,147.2,179.1,206.7])lamp(x,447.4)
 for(let x of [69.2,111.2,150.6,155.3])for(let i=0;i<4;i++)shrub(x,440+i*1.41,1.41+i*.14,2.22)
 recycle(291.4,446.34,'#276498',true);wall(291.4,446.34,1.66,1.56,0,1.82)
 // Huellas discontinuas sobre la arena hacia la escollera.
 area('Litoral · huellas y orilla')
 for(let [x,z,u,v] of [[153,458,155,474],[155,474,157,493],[157,493,159,512]]){
  strip(x,z,u,v,l=>{
   for(let s of [-1,1]){
    for(let j=0;j<l-.2;j+=.405){
     slab(j,.902*s+.034*sin(j),.421,.251+rand()*.17,rand()<.52?'#e7cc9d':'#ecd2a2',-.05)
     if(rand()<.41)slab(j,.918*s,.084,.173,'#dbbd8c',-.048,.4*s)
    }
   }
  })
 }
 obj('stem',162.34,1.998,503.22,.153,4.1,.153,'#a09676',0,0,.128)
 // Aquí hubo una riera que el vuelo de 2005 desmiente. Los sorteos se gastan
 // igual para que el resto de Levante no se mueva.
 for(let i=0;i<5*8*3;i++)rand()
 // Alineación de las escolleras en planta. Las alturas y los últimos metros son una aproximación.
 area('Escollera · piedra y algas')
 for(let j=0;j<46;j++){
  const z=511.49+j*1.35,t=Math.min(1,(z-511)/27,(573-z)/5)
  for(let k=-3;k<=3;k++){
   let x=159.55+1.39*k+(rand()-.5)*.49
   const h=Math.max(.08,(1.23-.031*(x-159.55)**2)*t),wet=Math.abs(k)===3&&z>539
   const color=wet&&rand()<.36?'#707f45':['#c8af90','#948c80','#b8a78d','#dbceae','#a79c8e','#ccbaa2'][Math.floor(rand()*6)]
   obj('rock',x,h-.535+rand()*.131,z+rand()*.516,2.1+rand()*.966,1.18+rand()*.348,2.27+rand()*.93,color,rand()*3,rand()*.24)
   if(k===-3||k===3)obj('rock',x+k*.36,h-.36,z+rand()*1.5,1.1+rand(),.738+rand()*.233,1.22+rand(),wet?'#858264':color,k+j)
  }
 }
 area('Bar de levante · sillas, cristaleras y botellero')
 frame(578,330,-.08,()=>{
  const black='#3c3830',gold='#e9cd7e'
  // Sillas tubulares boca abajo, foto 114.
  for(let x of [-7.36,6.87]){
   for(let side of [-1,1]){
    frame(x+side*.366,2.729,side*.164,()=>{
     obj('round',0,1.003,0,.446,.09,.446,'#99593e')
     obj('round',0,1.047,0,.445,.023,.445,black)
     for(let v of [-1,1]){
      for(let k of [-1,1])box(v*.157,1.279,k*.153,.029,.491,.029,black,0,0,-v*.084)
      box(.214*v,.878,.243,.031,.393,.035,black)
      box(v*.157,1.339,0,.027,.029,.331,black)
     }
     box(0,.711,.245,.391,.029,.031,black)
     obj('aro',0,.842,.259,.418,.364,.26,black)
     obj('aro',0,1.35,0,.446,.446,.354,black,0,PI/2)
    })
   }
  }
  for(let j=0;j<18;j++){
   box(0,.219+j*.17,-4.838,17.41,.018,.035,'#c9a051')
   box(0,.232+j*.17,-4.837,17.41,.013,.037,'#ffe19f')
  }
  // Almanaque de papel entre las dos puertas.
  box(-5.95,1.721,-4.729,.437,.791,.076,'#ac372c')
  obj('round',-5.95,2.127,-4.729,.397,.073,.397,'#f1e0a9',0,PI/2)
  obj('round',-5.95,2.126,-4.669,.282,.023,.282,'#c84635',0,PI/2)
  for(let n=0;n<3;n++){
   box(-5.95,1.51+n*.226,-4.682,.383,.18,.041,'#f4edd4')
   for(let j=0;j<5;j++)box(-6.105+j*.078,1.512+n*.226,-4.656,.028,.104,.017,'#9b7955')
  }
  // Pequeño expositor frío y vasos junto al extremo del mostrador.
  box(-3.022,1.517,-1.91,.944,.359,.47,'#56766c')
  box(-3.022,1.718,-1.91,.987,.058,.489,'#e4e6d4')
  for(let v of [-1,1])box(-3.022+.43*v,1.497,-1.666,.055,.337,.043,'#bdc9b9')
  for(let j=0;j<4;j++)obj('round',-3.326+j*.197,1.434,-1.653,.144,.16,.152,['#dca642','#f3de9c','#ec904d','#e3c88a'][j])
  for(let x of [-4.21,.07,3.46]){
   obj('round',x,.942,2.75,.243,.052,.243,'#c8af83')
   obj('round',x,.967,2.75,.198,.018,.198,'#7e7364')
   if(x>0)for(let s of [-1,1]){
    let u=x+.471*s
    obj('round',u,1.072,2.75,.138,.311,.138,s<0?'#c79332':'#e0ad41')
    post(u,2.75,1.225,.101,.063,'#b07529')
    post(u,2.75,1.031,.093,.149,s===1?'#bd442a':'#5b8048')
    post(u,2.75,1.321,.027,.077,'#e8c469')
   }
  }
  for(let x of [-7,-4.89]){
   for(let v of [-1,1])box(x+v*.602,1.313,-4.54,.069,2.494,.178,white)
   box(x,2.535,-4.54,1.273,.071,.18,white)
   obj('ball',x+.37,1.061,-4.51,.086,.092,.102,cane)
  }
  // Carpintería lateral, peto de ladrillo amarillo y reflejos en el vidrio.
  for(let x of [-8.704,8.68]){
   box(x*.989,.633,-.532,.136,1.152,7.77,'#dfb858')
   for(let j=0;j<8;j++)box(x*.981,.141+j*.135,-.532,.024,.016,7.77,'#f8d78e')
   for(let j=0;j<5;j++){
    const z=-3.631+1.536*j
    box(x,1.889,z,.058,1.407,1.534,'#658281')
    box(x*.996,2.146,z,.058,.761,1.414,'#7f9893')
    box(x*.989,1.829,z-.731,.117,1.648,.081,gold)
    box(x*.989,1.209,z,.156,.121,1.545,gold)
    box(x*.989,2.618,z,.112,.076,1.536,gold)
   }
  }
  for(let j=0;j<7;j++){
   let x=-2.6+j*.49
   obj('round',x,1.429,-1.89,.124,.184,.124,j%2?'#e5e3cd':'#88a79d')
   obj('round',x,1.533,-1.89,.138,.027,.138,white)
  }
  for(let j=0;j<9;j++){
   let x=-2.56+j*1.16
   for(let k=0;k<8;k++)box(x-.417+k*.126,2.397,-4.628,.019,1.243,.025,k%2?'#a46644':'#7e421f')
   for(let v of [-1,1]){
    const u=x+v*.15
    post(u,-4.48,2.271,.133,.062,v===1?'#41644b':'#814a2b')
    post(u,-4.48,2.388,.034,.074,j%2?'#e4b151':'#e56b40')
    obj('round',u,2.067,-4.48,.152,.151,.152,j%3===0?0xf9cd7e:0xf9e6c6)
    obj('round',u,2.044,-4.48,.155,.037,.155,v===1?'#417973':'#af4829')
   }
  }
  for(let j=0;j<9;j++){
   const x=-2.56+j*1.16+(j===5?.134:0),z=-.78+(j===2?.18:j===7?.13:0)
   obj('aro',x,.448,z,.471,.471,.36,black,0,PI/2)
   for(let s of [-1,1])for(let t of [-1,1]){
    box(x+s*.138,.431,z+t*.117,.024,.649,.025,black,0,-t*.081,s*.121)
    post(x+s*.174,z+t*.142,.094,.035,.041,'#42382e')
   }
   obj('round',x,.825,z,.411,.037,.411,'#9b5836')
   obj('round',x,.766,z,.435,.017,.435,'#d7a66e')
  }
  // Cafetera sobre la encimera y tazas de loza. Detalle de ambiente.
  frame(6.383,-1.899,0,()=>{
   const acero='#bbc8c3',rojo='#ae4836'
   box(0,1.391,0,1.153,.117,.679,acero)
   box(0,1.586,-.134,1.127,.371,.342,'#444a46')
   box(0,1.791,-.028,1.16,.212,.612,rojo)
   for(let x of [-.439,.439])box(x,1.581,.019,.113,.422,.573,rojo)
   for(let x of [-.209,.208]){
    post(x,.167,1.62,.091,.149,acero)
    post(x,.167,1.465,.103,.119,white)
    discocafe(x,.166,1.449)
    for(let i=0;i<3;i++)box(x+(i-1)*.067,1.795,.277,.047,.046,.021,i?white:'#efbe42')
   }
   function discocafe(x,z,y){obj('round',x,y,z,.191,.018,.191,white)}
   for(let i=0;i<6;i++){
    const x=(i-2.5)*.167
    post(x,.018,1.897,.112,.129,white)
    obj('aro',x+.066,1.955,.018,.074,.071,.074,white)
   }
  })
  // Tapas y ribetes del expositor. La abertura central de la barra queda libre.
  for(let j=0;j<4;j++){
   const x=-3.326+j*.197
   obj('round',x,1.523,-1.653,.148,.018,.152,'#eee0bd')
   obj('round',x,1.424,-1.653,.15,.054,.157,'#fff2c9')
  }
  for(let x of [-2.84,1.095,5.25]){
   box(x,1.429,-1.488,.248,.18,.126,'#af4436')
   for(let j=0;j<6;j++)box(x+.02*sin(j),1.533+j*.01,-1.481+j*.006,.161,.101,.006,white,0,0,.047*sin(j))
  }
  for(let j=0;j<36;j++)box(j*.51-8.98,3.349,0,.016,.026,10.37,'#573826')
  // Una hoja de la terraza, recogida junto al pilar.
  for(let s of [-1,1]){
   let x=s*8.46
   box(x,1.58,4.463,.669,2.984,.061,'#7d928a')
   for(let v of [-1,1])box(x+v*.353,1.58,4.463,.086,3.012,.13,gold)
   for(let h of [.189,1.201,3.013])box(x,h,4.463,.714,.114,.117,gold)
  }
 })
}
