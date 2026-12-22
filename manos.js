// Coordenadas en el sistema de la muñeca. El eje +Z apunta hacia el
// objeto y la punta del índice queda 11,8 cm por delante del puño.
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
