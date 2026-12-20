// La postal histórica muestra una pista clara con esquinas recortadas,
// una celosía suspendida y asientos tapizados en grupos alrededor.
// Las medidas de paso, los materiales y los focos son una interpretación.
export function salaJonas({frame,box,beam,hit,block,cyl,obj,label,club,nightMark}){
 const {PI,abs,min,sqrt,cos,sin}=Math
 const carmin=0xc53932,rojo=0xe45741,guinda=0x82232c,laton=0xd79857,chocolate=0x48272b
 const oscuro=0x201e2b,hueso=0xf5ddb7,grana=0x60212e
 const foco=(x,y,z,w,h,d,c,a=0)=>beam(x,y,z,w,h,d,c,a,club)
 // Un octógono regular visto desde arriba. Las tablas y el enrejado
 // comparten su contorno incluso cuando la trama gira 45 grados.
 const radio=2.94, tramo=(u,r)=>min(r,r*sqrt(2)-abs(u))
 function octogono(r,y,w,h,c,luz=false){
  for(let i=0;i<8;i++){
   const a=i*PI/4
   const tramoMarco=luz?foco:box
   tramoMarco(-sin(a)*r,y,cos(a)*r,2*r*(sqrt(2)-1)+.018,h,w,c,a)
  }
 }
 const arce=[0xeabb81,0xd49961,0xe0ad74,0xe7b578,0xd6a169]
 for(let i=-16;i<=16;i++){
  const d=2*radio/33,z=d*i,b=tramo(z,radio),corte=(i%5)*.291
  for(const s of [-1,1]){
   const w=b-s*corte
   box(corte+s*w/2,.081,z,w-.003,.016,d-.002,arce[(i*7+s+125)%5])
  }
 }
 octogono(radio,.081,.144,.024,0x864532)
 octogono(radio+.069,.088,.024,.014,laton)
 // El marco y la luz quedan por encima de la cámara en tercera persona.
 const r=3.12
 octogono(r,3.051,.15,.187,laton)
 octogono(r+.071,3.005,.047,.03,0xffd485,true)
 octogono(r-.069,2.966,.043,.027,0xffd99d,true)
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8,rr=r/Math.cos(PI/8)-.01
  cyl(cos(a)*rr,3.286,sin(a)*rr,.032,.416,oscuro)
 }
 for(let k=0;k<4;k++){
  const a=PI*k/4,d=k%2?7:4
  for(let i=-d;i<=d;i++){
   const z=i*r/(d+1)
   box(-sin(a)*z,3.047+k*.023,cos(a)*z,2*tramo(z,r),.039,.044,k%2?0xf9cd8f:0xb9814a,a)
  }
 }
 for(let i=0;i<17;i++){
  const a=i*PI/4+(i>8?.393:0),rr=i===0?0:i<=8?1.49:2.713
  const x=cos(a)*rr,z=sin(a)*rr
  cyl(x,3.032,z,.139,.086,chocolate)
  cyl(x,2.978,z,.116,.032,laton)
  const c=[0xffe6ae,0xff9666,0xffdd9d,0x82c4ee,0xffd079,0xfa7168][i%6]
  obj('bulb',x,2.951,z,.169,.087,.169,c,0,0,0,club)
 }
 // Banquetas de respaldo facetado. Las mesas dejan un pasillo detrás del
 // borde de la pista. Los extremos no ocupan el eje de la puerta.
 function banco(x,z,w,a){
  frame(x,z,a,()=>{
   hit(0,0,w,.721,1.121)
   box(0,.224,0,w,.297,.67,guinda)
   box(0,.45,.026,w,.175,.658,carmin)
   box(0,.747,-.253,w,.672,.192,carmin,0,-.074)
   box(0,1.092,-.286,w+.015,.064,.209,rojo)
   const n=Math.ceil(w/.671),l=w/n
   for(let j=0;j<n;j++){
    const u=(j+.5)*l-w/2
    box(u,.518,.082,l-.013,.112,.535,0xa55745)
    box(u,.789,-.139,l-.012,.414,.079,0x9a4939,0,-.096)
    box(u,1.012,-.149,l-.01,.033,.082,laton)
   }
  })
 }
 function mesa(x,z){
  hit(x,z,.735,.735,.689)
  cyl(x,.113,z,.256,.062,oscuro)
  cyl(x,.365,z,.048,.482,laton)
  cyl(x,.605,z,.425,.107,carmin)
  cyl(x,.666,z,.399,.034,hueso)
  cyl(x-.115,.69,z,.101,.015,grana)
  cyl(x-.115,.762,z,.062,.141,0xe18b44)
  cyl(x-.115,.839,z,.061,.008,hueso)
  box(x-.094,.889,z,.014,.134,.014,rojo,0,0,-.25)
 }
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   frame(s*5.774,t*2.35,s*PI/2,()=>{
    banco(0,0,1.796,0)
    for(const k of [-1,1]){
     banco(k*1.336,.194,1.063,k*.79)
     banco(k*1.707,1.001,.945,k*PI/2)
    }
    mesa(0,1.169)
   })
  }
  // Apliques sobre el respaldo, con rejilla de latón.
  for(const z of [-2.27,0,2.27]){
   box(6.964*s,1.914,z,.095,.614,.254,grana)
   foco(6.901*s,1.923,z,.097,.452,.183,0xffbc6d)
   for(const y of [1.681,1.919,2.157])box(6.839*s,y,z,.067,.028,.236,laton)
  }
  banco(3.21*s,4.87,2.281,PI)
  mesa(s*3.056,3.894)
  for(let j=-4;j<=4;j++){
   box(s*7.064,1.721,j*1.081,.11,3.11,1.05,j%2?0x432133:0x492635)
   box(s*6.993,1.67,j*1.081,.023,.042,1.079,laton)
  }
 }
 // Barra de frente rojo y encimera marfil, estantes, platos y mesa de mezclas.
 block(-3.451,-4.238,5.959,.696,1.048,guinda)
 box(-3.451,1.139,-4.236,6.11,.121,.865,hueso)
 for(let i=0;i<14;i++)box(-6.19+i*.419,.659,-3.874,.39,.893,.047,i%2?carmin:0xab3234)
 foco(-3.451,1.047,-3.866,5.92,.025,.02,0xffc175)
 for(let j=0;j<2;j++){
  const y=1.557+j*.553
  box(-4.406,y,-5.092,4.512,.062,.33,laton)
  foco(-4.406,y-.043,-4.933,4.463,.02,.02,0xffc97c)
  for(let i=0;i<18;i++){
   const x=-6.472+i*.239,h=.193+.027*((i*7+j)%5)
   const c=[0x39846e,0x7d4a38,0x8dbfb5,0xd28135,0x3e4d76][(i+j*3)%5]
   cyl(x,y+.037+h/2,-5.071,.058,h,c)
   cyl(x,y+.089+h,-5.071,.028,.115,c)
   cyl(x,y+.155+h,-5.071,.032,.019,laton)
   cyl(x,y+.148,-5.071,.06,.085,i%2?hueso:rojo)
  }
 }
 block(2.396,-4.164,4.305,.937,1.008,0x722333)
 box(2.396,1.104,-4.172,4.424,.099,1.018,oscuro)
 box(2.396,.651,-3.682,4.141,.674,.046,laton)
 box(2.396,.651,-3.652,4.078,.604,.03,0x391c32)
 label(2.396,.651,-3.63,3.472,.522,'Jonás',0x1b477d,0xfff6df,0,nightMark,534)
 for(const s of [-1,1]){
  const x=2.396+s*.782
  box(x,1.208,-4.183,.799,.12,.686,0x787585)
  cyl(x,1.276,-4.183,.293,.03,0x201924)
  cyl(x,1.295,-4.183,.099,.009,s<0?rojo:hueso)
  box(x+.25,1.329,-4.19,.027,.026,.29,laton,0.44)
  const u=2.396+s*2.641
  block(u,-4.178,.831,.78,2.186,0x191622)
  for(const y of [.688,1.645]){
   cyl(u,y,-3.77,.328,.057,0x604958,PI/2)
   cyl(u,y,-3.729,.281,.041,0x201b2a,PI/2)
   cyl(u,y,-3.695,.091,.052,0x574354,PI/2)
  }
 }
 box(2.396,1.209,-4.15,.571,.116,.669,0x414157)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)cyl(2.19+i*.081,1.284,-4.38+j*.111,.024,.037,[rojo,laton,hueso,0x659cd3][j])
 label(2.396,2.369,-5.205,4.83,.725,'Jonás',0x1b477d,0xfff6df,0,nightMark,534)
}

// Interpretación gráfica para la pared acanalada de la foto del grupo.
// Un disco con gafas, auriculares y una ola en vez de copiar la ilustración.
export function muralJonas(g,w,h){
 g.scale(w/520,h/272)
 const color=(x)=>{g.fillStyle=x;g.strokeStyle=x}
 const disco=(x,y,r,c)=>{
  color(c);g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 const trazo=(s,c,d)=>{
  color(c);g.lineWidth=d;g.lineCap='round';g.stroke(new Path2D(s))
 }
 const grd=g.createLinearGradient(0,0,0,272)
 grd.addColorStop(0,'#1c496d');grd.addColorStop(1,'#58a8bc')
 g.fillStyle=grd;g.fillRect(0,0,520,272)
 for(let y=0;y<3;y++){
  trazo('M-16 '+(210+y*16)+' q 25 -15 50 0 t 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0',y%2?'#256d9b':'#95d4cd',7)
 }
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,r=80+i%3*8
  trazo('M120 133 L'+(120+Math.cos(a)*r)+' '+(133+Math.sin(a)*r),'#ef7050',11)
 }
 disco(120,133,67,'#192141')
 for(let j=0;j<4;j++){
  g.beginPath();g.arc(120,133,42+j*6,0,Math.PI*2);color('#36405f');g.lineWidth=1.5;g.stroke()
 }
 disco(120,133,35,'#f69d43')
 trazo('M48 130 A72 72 0 0 1 192 130','#fff5cd',11)
 for(let x of [49,191])trazo('M'+x+' 127v22','#fabd39',23)
 trazo('M78 122L164 115','#202540',10)
 for(let x of [95,145]){
  disco(x,125-(x-95)*.08,24,'#162443')
  disco(x,125-(x-95)*.08,18,'#8bd8e3')
  trazo('M'+(x+2)+' 110l-12 15','#fff6cf',4)
 }
 trazo('M106 154Q121 166 137 149','#542845',5)
 color('#fff0bc')
 g.font='italic 900 78px Georgia';g.textAlign='center';g.fillText('Jonás',362,150,230)
 g.font='900 19px Arial';g.fillText('D I S C O T E C A',363,77)
 trazo('M253 179H464l-19 -13M464 179l-19 13','#ffce64',8)
 for(let x=0;x<520;x+=13){
  g.fillStyle='#061d3440';g.fillRect(x,0,3,272)
  g.fillStyle='#ffeab428';g.fillRect(x+4,0,3,272)
 }
}
