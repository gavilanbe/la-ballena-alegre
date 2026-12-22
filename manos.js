// Coordenadas en el sistema de la muñeca. El eje +Z apunta hacia el
// objeto y la punta del índice queda 11,8 cm por delante del puño.
import {piel} from './anahi.js'
export function gesto({ball},tipo,s){
 const b=(x,y,z,u,v,w,rx=0,ry=0,rz=0)=>ball(piel,s*x,y,z,u,v,w,rx,ry*s,rz*s)
 if(tipo==='poste'){
  // Puño vertical. Los dedos cierran por detrás del tubo de 10 cm.
  b(0,0,.026,.032,.049,.043)
  for(let i=0;i<4;i++){
   const y=(i-1.5)*.021
   b(-.017,y,.068,.018,.012,.032,0,-.663)
   b(-.052,y,.094,.035,.012,.014,0,-.342)
   b(-.089,y,.097,.022,.011,.013,0,.27)
  }
  b(-.028,.028,.007,.038,.019,.018,0,.228)
  b(-.072,.026,-.002,.026,.016,.014)
 }else if(tipo==='borde'){
  b(0,0,.022,.046,.032,.032)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.019,d=.005*Math.abs(j-1.35)
   b(x,-.018,.036,.012,.026,.014,-.31)
   b(x,-.038,.052-d,.011,.011,.021,-.11)
  }
  b(-.032,.024,.031,.018,.029,.017,.56)
  b(-.039,.044,.061,.014,.013,.031,.12,-.17)
 }else if(tipo==='indice'){
  b(0,.01,.03,.044,.028,.041)
  b(-.025,.005,.079,.012,.014,.036)
  b(-.025,-.002,.107,.012,.013,.015,.42)
  for(let j=0;j<3;j++){
   b(-.003+j*.018,.006,.064-.005*j,.012,.017,.022,-.79)
   b(-.003+j*.018,-.009,.055-.005*j,.011,.012,.016)
  }
  b(-.035,-.008,.034,.018,.015,.027,-.24,-.48)
 }else if(tipo==='pinza'){
  b(0,0,.023,.044,.034,.037)
  b(-.013,.018,.066,.015,.015,.033,.24,.21)
  b(-.033,-.006,.052,.017,.017,.034,.15,.02)
  b(-.019,-.018,.084,.013,.013,.024,0,.65)
  for(let j=0;j<3;j++)b(.006+j*.016,-.009,.058-.005*j,.013,.024,.017,-.61)
 }else if(tipo==='barra'){
  b(0,-.015,.009,.045,.04,.026)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.021
   b(x,-.021,.038,.013,.022,.017)
   b(x,-.045,.046,.012,.018,.012,.17)
   b(x,-.06,.029,.012,.011,.018,.24)
  }
  b(-.039,-.041,-.002,.017,.026,.021,.12)
 }else if(tipo==='agua'){
  b(0,-.002,.025,.044,.018,.038)
  for(let j=0;j<4;j++)b((j-1.5)*.02,.005,.072-.005*Math.abs(j-1),.012,.011,.031,-.23)
  b(-.037,.012,.04,.017,.016,.026,-.32,-.53)
 }else if(tipo==='aro'){
  // Media luna: los dedos por arriba y el pulgar por abajo. Con la otra mano
  // cierran un aro de siete centímetros por el que se sopla la pompa.
  b(0,0,.026,.034,.030,.032)
  const arco=(x,g,r,u,v,w)=>{const a=g*Math.PI/180;b(x,r*Math.sin(a),.098-r*Math.cos(a),u,v,w,a-Math.PI/2)}
  for(let j=0;j<4;j++)for(const g of [24,50,76,102,122])arco(.019-.0165*j,g-5*j,.0415+.0015*j,.0112,.0112-.0012*(g>100),.0145)
  for(const g of [-26,-54,-82,-106])arco(.010,g,.0415,.0125,.0118-.0012*(g<-100),.0155)
 }else if(tipo==='cuenco'){
  // Palma hacia arriba. El meñique queda en el centro, más bajo, y el
  // pulgar por fuera: las dos manos juntas forman un cuenco.
  b(0,-.004,.004,.035,.021,.024)
  b(.003,-.011,.036,.043,.016,.041,-.09,0,.31)
  for(let j=0;j<4;j++){
   const x=.036-.0212*j,y=-.008+.30*x,d=.004*Math.abs(j-1.3)
   b(x,y+.002,.078-d,.0118,.0108,.026,-.27)
   b(x*.96,y+.0175,.109-d*1.6,.0108,.0102,.020,-.82)
  }
  b(.046,.012,.041,.0145,.0145,.027,-.30,-.14)
  b(.046,.026,.068,.0122,.0122,.019,-.52,-.34)
 }
}
export function moneda({cyl,ball}){
 cyl(0xfab631,0,0,0,.023,.023,.006,1,0,0,0,20)
 cyl(0xffde81,0,.003,0,.018,.018,.002,1,0,0,0,18)
 ball(0xf4a037,.002,.004,0,.004,.001,.012)
}

// Grabadora de bolsillo. El pulgar se apoya en el botón rojo,
// independiente de la carcasa para que la tecla tenga recorrido.
export function casete({box,ball,cyl}){
 const azul=0x193e48,crema=0xffe6ad
 box(azul,0,0,0,.112,.047,.16,.012)
 box(0xe98e36,0,.016,0,.106,.019,.153,.008)
 box(crema,0,.025,.018,.099,.009,.106,.005)
 box(azul,0,.03,.032,.088,.007,.057,.004)
 for(const x of [-.023,.023]){
  cyl(crema,x,.034,.032,.014,.014,.004,1,0,0,0,14)
  ball(azul,x,.037,.032,.006,.003,.006)
 }
 for(let i=0;i<4;i++)box(azul,0,.03,-.007-.006*i,.068,.002,.003,.001)
 for(let i=0;i<3;i++)box(i===0?0x359d97:azul,-.04+.021*i,.029,-.055,.016,.014,.024,.002)
 box(azul,.03,.026,-.055,.031,.009,.033,.004)
}
export function manoCinta({ball}){
 ball(piel,-.006,.002,.025,.045,.024,.049)
 for(let i=0;i<4;i++){
  const z=.002+i*.021
  ball(piel,-.04,.008,z,.029,.015,.013,.0,0,-.31)
  ball(piel,-.061,.029,z,.013,.029,.013,0,0,-.16)
 }
}
export function pulgarCinta({ball}){
 ball(piel,.017,.024,-.009,.019,.035,.017,0,.2,-.37)
 ball(piel,.027,.059,-.012,.015,.029,.015,0,0,.12)
 ball(piel,.032,.082,-.008,.014,.015,.018,0,.47)
}
