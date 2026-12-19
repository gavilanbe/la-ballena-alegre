export function enriquecer({frame,area,post,obj,agave,pine,slab,box,plants,sign,recycle,solid,shrub}){
 const {sin,cos,PI:pi}=Math,white='#faf7df',green='#396654',iron='#475959',tile='#d9bf92'
 area('WC 1 · pavimento, grifo y aviso')
 frame(141,292,-.11,()=>{
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)slab(-9.24+i*.76,8.52+j*.75,.742,.731,(i+j)%3?'#dac9a9':'#d7c19f',.088)
  // Aviso gastado con restos de tinta, sin texto normativo atribuido.
  frame(-.237,2.876,pi/2,()=>{
   const rotulo=(x,y,z,w,h,d,c,...rest)=>box(x*.563,y+.127,z,w*.563,h,d,c,...rest)
   rotulo(0,2.095,0,.616,.853,.032,'#7f9788');rotulo(0,2.095,.019,.585,.817,.012,'#e1ddc2')
   for(let j=0;j<14;j++)rotulo(-.036+.017*sin(j),2.388-j*.044,.029,.416+.062*sin(j*77),.006,.004,j%3?'#9b9682':'#707c6e')
   for(let j=0;j<17;j++)rotulo(-.251+j*.032,2.33+.038*cos(17*j),.032,.011,.044*sin(j*54)+.051,.004,'#658575')
   for(let j=0;j<5;j++)rotulo(-.227+j*.047,1.874+sin(j)*.032,.033,.031,.198+.053*sin(j*22),.005,'#659a75',0,0,.35*sin(j))
  })
 })
 area('Plaza · cancela de la lavandería')
 frame(241,361.69,pi-.077,()=>{
  for(let i=0;i<14;i++){
   let x=-11.2+i*.186
   box(x,1.052,4.27,.046,1.924,.047,white)
   for(let j of [0,1])for(let s of [-1,1])box(x,.62+.887*j,4.27+s*.029,.956,.044,.026,white,0,0,s*1.168)
  }
  solid(-9.98,.104,4.267,2.68,.083,.044,'#f1ecd9')
  for(let j of [-1,1])box(-9.98+j*1.32,1.125,4.27,.094,2.14,.093,white)
  for(let i=0;i<18;i++)for(let j of [0,1,2])box(-8.66+i*.47,.39+j*.554,5.51,.273,.556,.172,white)
  box(-4.66,1.837,5.49,8.52,.083,.194,white)
  for(let i=0;i<2;i++)box(-4.66,.645+i*.557,5.49,8.52,.053,.194,white)
 })
 area('Deportes · puertas, mallas y servicios')
 frame(360,148,-.44,()=>{
  for(let s of [-1,1]){
   for(let j=0;j<2;j++)post(17*s,1.72*(1-j*2),0,3.86,.129,green)
   box(17*s,3.78,0,.109,.106,3.46,green)
   frame(17*s,1.735,-.163*s,()=>{
    for(let i=0;i<11;i++)box(s*i*.274,1.54,0,.039,2.96,.041,green)
    for(let h of [.19,1.51,2.94])box(s*1.37,h,0,2.84,.069,.083,green)
   })
   for(let i=0;i<22;i++){
    box(0,.27+i*.155,16*s,34,.011,.011,green)
    for(let k of [-1,1]) box(s*17,.27+i*.155,8.91*k,.012,.011,14.18,green)
   }
  }
  for(let j=0;j<3;j++)post(14.55+j*1.01,17.33,0,.91,.162,'#c74333')
  box(15.56,.7,17.32,.914,.839,.389,'#b73127')
  box(15.56,1.14,17.32,1.023,.085,.434,'#d44024')
  for(let s of [-1,1]){box(15.56+s*.29,.78,17.53,.151,.239,.047,'#a92925');post(14.55+s,17.33,.81,.048,.17,white)}
  for(let k of [-8,8])for(let s of [-1,1])slab(k+3.99*s,0,.091,23.91,white,.101)
 })
 area('Lateral de las pistas · mojón')
 frame(513.85,146.61,.3,()=>{
   const yellow='#d9bf64',faded='#a79551'
   box(0,.173,0,.194,.346,.103,yellow)
   obj('round',0,.342,0,.195,.11,.195,yellow,0,pi/2)
   for(let y of [.123,.337]){
    obj('aro',0,y,.057,.193,.193,.144,yellow)
    obj('round',0,y,.053,.154,.013,.154,faded,0,pi/2)
    for(let j=0;j<18;j++)box(.046*sin(j*52),y+.033*cos(j*57),.061,.012,.009+.019*(j%3)/3,.004,'#725545',0,0,.51*cos(j))
   }
   for(let j=0;j<210;j++){let a=j*2.39,b=.118+.00183*j
    box(b*cos(a),.018+.003*sin(j*127),b*sin(a),.044+.104*Math.abs(sin(j)),.003,.0056,j%2?'#aa7e4c':'#d7aa6b',j*.7)}
 })
 plants(536.7,142.1,540,146.56,1.17)
 plants(533.8,133.4,541,133,1.11)
 plants(549.3,139.61,553.18,139.27,1.08)
 plants(554.8,139.61,556.1,139.66,1.05)
 plants(549.3,139.61,549.7,145.17,1.13)
 for(let [x,z] of [[535.4,149.1],[541.5,135.42],[549,135.4],[546,164.5],[525.7,146.74],[521.6,149.95]])pine(x,z,.884)
 area('Bordes del camino bajo los pinos')
 for(let [x,z,u,v] of [[275,235,287,225],[288,224,305,211]])plants(x,z,u,v,1.58)
 // Los maceteros y el seto a ambos lados de la entrada se dibujan en solana.js.
 area('Fachada del autoservicio')
 recycle(284.147,367.79,'#2862a2',true)
 recycle(284.07,365.84,'#efc640')
 recycle(283.99,363.883,'#218157')
 frame(269,388.4,-.04,()=>{
  box(2.24,2.13,5.747,.39,.39,.069,'#cb3c29')
  box(2.24,2.13,5.694,.088,.25,.041,white);box(2.24,2.13,5.694,.256,.087,.039,white)
  box(2.24,1.21,6.077,.188,.207,.076,white)
  for(let j=0;j<4;j++)box(2.24,1.26-j*.037,6.033,.134,.009,.009,'#b16847')
  box(2.41,1.39,6.24,.028,.44,.038,iron)

 })
 // Raíces por encima de la hierba en el margen del jardín de la torre.
 area('Jardín del depósito · raíces')
 for(let k=0;k<7;k++)frame(177.67,159.12,.898*k+.066*sin(k*9),()=>{
   obj('raizVista',0,.059,0,.93+.202*sin(k*6.92),.917+.147*cos(k*8),.9+.192*sin(k*4.38),['#916342','#805338','#80583d'][k%3])
   for(let j=0;j<21;j++){
     const r=.285+(.98+.38*sin(k+j*3))*(1+sin(j*3.871+k*.966))*.55
     const z=.386*r*sin(j*12.98+k)
     obj('aciculas',r,.077+.003*sin(j),z,.095,.105,.118, ['#ab873e','#a2794b','#8b733a','#c3a45e'][j%4],j*3.733)
     if(j%6===1)obj('rock',r,.077,z,.045+.022*cos(j),.046,.072,'#8e7648',k-j)
   }
 })
 pine(177.67,159.12,.76)
}
