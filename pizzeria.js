import {figura} from './bolsillos.js'
import * as T from 'three'

import {animacion,mostradorPizza,recepcion} from './fachada.js'
const {sin,cos,PI}=Math
const arena=0xf5ebce,hierro=0x203a3d,acero=0xc4c5b7,arcilla=0xad624b
const variedades=[
 ['Margarita','Tomate, mozzarella y albahaca',0x398351],
 ['Jamón y champiñón','Jamón cocido, champiñones y queso',0xee8664],
 ['De la huerta','Pimiento, aceitunas y calabacín',0x435039]
]
function letreros(canvas){
 const {g,tex}=canvas(1024,256)
 g.fillStyle='#fffae7';g.fillRect(0,0,1024,256)
 g.fillStyle='#19282b';g.lineJoin='round';g.textAlign='center'
 g.font='900 179px Georgia, serif';g.lineWidth=7;g.strokeStyle=g.fillStyle
 g.strokeText('PIZZAS',511,192,727);g.fillText('PIZZAS',511,192,727)
 return new T.MeshLambertMaterial({map:tex,emissive:0x171306})
}
function colores(canvas){
 const {g,tex}=canvas(1024,192)
 g.fillStyle='#2e556a';g.fillRect(0,0,1024,192)
 g.font='900 143px Lilita, sans-serif';g.lineJoin='round';g.textAlign='center'
 Array.from('ANIMACIÓN').forEach((letra,k)=>{
  g.save();g.translate(96+104*k,141+8*sin(k*1.67));g.rotate(sin(k*2)*.103)
  g.fillStyle='#153645';g.strokeStyle=g.fillStyle;g.lineWidth=14;g.strokeText(letra,0,0)
  g.fillStyle='#ffd555';g.fillText(letra,0,0)
  g.beginPath();g.moveTo(-70,-45);g.quadraticCurveTo(0,-95,70,-64);g.lineTo(70,-38)
  g.quadraticCurveTo(0,-66,-70,-18);g.closePath();g.clip();g.fillStyle='#e47578';g.fillText(letra,0,0)
  g.restore()
 })
 return new T.MeshLambertMaterial({map:tex,emissive:0x161107})
}
// Dentro del marco de Recepción. El eje u recorre la fachada y v sale al paseo.
export function montarPizzeria({frame,box,block,bricks,cyl,beam,canvas,quad,hit,tiles,label,porche}){
 const borde=0xf6f2e3
 const u=mostradorPizza.z-recepcion.z
 const a=animacion.z-recepcion.z
 // Las dos ventanillas utilizan la solera y las paredes del local de la esquina.
 block(8.64,-1.54,.14,3.22,3.19,arcilla)
 block(9.56,-3.11,6.6,.14,3.18,arena)
 porche(9.58,1.26,6.94,2.52,0,3.383,false,false)
 for(const x of [6.276,8.72,12.911]){
  box(x,1.68,2.384,.088,3.226,.099,hierro)
  box(x,.201,2.384,.143,.231,.151,acero)
  box(x,3.198,1.233,.102,.136,2.5,hierro)
  hit(x,2.384,.116,.119,3.26)
 }
 box(9.58,3.238,2.467,6.96,.144,.123,hierro)
 for(const [x,w] of [[a,2.262],[10.78,4.19]]){
  block(x,0,w,.154,.894,arcilla);bricks(x,.079,w,.89)
  box(x,2.855,0,w,.776,.162,arena)
  box(x,1.01,.036,w+.03,.101,.506,borde)
  box(x,.953,.233,w,.043,.045,acero)
  box(x,.149,.083,w,.139,.042,borde)
  hit(x,.17,w,.232,1.072)
  for(const s of [-1,1])box(x+s*(w/2-.022),1.969,.086,.061,1.852,.115,hierro)
 }
 // Animación. Tablón de corcho, carteles de las actividades y folletos.
 quad(colores(canvas),a,2.734,.118,2.286,.539)
 tiles(a,-3.033,2.28,2.6)
 box(a,1.768,-.176,2.197,1.344,.1,0x684528)
 box(a,1.766,-.116,2.123,1.246,.027,0xba8353)
 label(a,2.174,-.09,1.88,.263,'ACTIVIDADES',0x216d72,borde,0,null,240)
 for(const [i,t] of ['PARQUE','BAILE','PLAYA'].entries()){
  const x=a+(i-1)*.674
  box(x,1.604,-.088,.586,.78,.024,[0xffd675,0xe47567,0x78cfcd][i])
  label(x,1.821,-.066,.52,.176,t,arena,hierro,0,null,105)
  cyl(x,1.951,-.05,.031,.047,0xbc462e,PI/2)
  for(let j=0;j<4;j++)box(x,1.634-j*.091,-.064,.432-(j%2)*.092,.027,.014,borde)
  for(let j=0;j<6;j++)box(x,1.071+j*.016,.083,.301,.014,.194,j%2?0xf9cd7d:borde,.04*j)
 }
 // Cocina y mostrador de las pizzas, alineados con el puesto de recogida.
 frame(u,0,0,()=>{
  quad(letreros(canvas),1.354,2.764,.146,3.319,.587)
  beam(-.706,2.764,.108,.738,.562,.031,0xffedb5)
  box(-.311,2.768,.116,.047,.663,.064,hierro)
  label(-.823,2.159,.107,.483,.174,'PER EMPORTAR',arena,hierro,0,null,116)
  for(const y of [2.431,3.093])box(.968,y,.112,4.21,.071,.087,hierro)
  box(1.782,1.748,.083,.062,1.456,.09,hierro)
  box(2.392,1.743,-.017,1.166,1.431,.032,0x30534c)
  label(2.392,2.139,.058,1.032,.256,'PIZZES',arena,hierro,0,null,185)
  for(let i=0;i<3;i++)label(2.392,1.819-.252*i,.051,1.024,.168,variedades[i][0],0x27554e,borde,0,null,212)
  tiles(.986,-3.032,4.164,3.076)
  box(.976,2.47,-3.021,4.135,.069,.028,0xbc5933)
  box(3.045,1.55,-1.515,.025,2.95,2.967,0xffe9ba)
  block(.984,-2.433,4.124,.895,.816,acero)
  box(.984,.924,-2.372,4.135,.079,1.024,borde)
  // Horno de dos cámaras, mandos, pala y cajas de cartón.
  box(.364,1.53,-2.389,2.129,1.161,1.004,0x748584)
  for(let j=0;j<2;j++){
   const y=1.219+j*.556
   box(.364,y,-1.863,2.055,.518,.059,acero)
   box(.214,y,-1.821,1.642,.376,.036,0x303936)
   box(.214,y-.033,-1.784,1.461,.218,.044,0x6b3223)
   beam(.214,y-.056,-1.753,1.408,.024,.011,0xff9239)
   box(.214,y+.135,-1.693,1.291,.035,.056,hierro)
   for(const x of [-.384,.804])box(x,y+.135,-1.753,.042,.032,.144,hierro)
   for(const d of [-1,1])cyl(1.182,y+.092*d,-1.779,.056,.073,hierro,PI/2)
   beam(1.295,y+.094,-1.799,.047,.048,.021,0xff4b2c)
  }
  for(let i=0;i<8;i++){
   const y=.986+i*.052,x=1.879+.027*cos(i*6.86)
   box(x,y,-2.137,.526,.049,.52,0xe6bf80)
   box(x,y+.021,-2.132,.544,.015,.547,borde)
   box(x,y,-1.872,.23,.026,.008,0xc8482c)
  }
  box(-.884,1.98,-1.927,.038,1.502,.034,0xb9773b,0,0,.146)
  cyl(-.796,1.313,-1.923,.223,.034,acero,PI/2)
  box(.979,1.089,-.419,4.063,.052,.77,borde)
  for(let i=0;i<3;i++){
   const x=.338+i*.337
   cyl(x,1.132,-.229,.158,.021,hierro)
   cyl(x,1.153,-.229,.144,.029,0xe78c38)
   cyl(x,1.174,-.229,.13,.013,0xffdd85)
   for(let k=0;k<8;k++)cyl(x+.098*cos(k*2.7),1.185,-.229+.098*sin(k*2.7),.023,.012,k%3?variedades[i][2]:0xd54520)
  }
  for(let k=0;k<3;k++){
   const x=-.945+k*.149
   cyl(x,1.188,-.215,.049,.137,k===0?0xc3351c:k===1?0xf5bd36:0x738b45)
   cyl(x,1.277,-.215,.022,.041,borde)
  }
  for(const x of [-.016,1.991]){
   box(x,2.83,-.85,1.71,.077,.18,acero)
   beam(x,2.782,-.85,1.618,.032,.133,0xfff3b9)
  }
 })
 // Valla del porche junto a la jardinera existente. Ambas colas quedan libres.
 frame(7.434,2.462,0,()=>{
  block(0,0,2.245,.121,.217,0xaf4239)
  for(const y of [.426,.758])box(0,y,-.041,2.26,.048,.044,borde)
  for(let i=-7;i<=7;i++)box(i*.143,.602,0,.081,.732,.043,borde)
  hit(0,0,2.25,.126,.976)
 })
}


// Carta y servicio de juego. El archivo no conserva las recetas ni las tarifas.
export function cartaPizza(sheet,pedir){
 sheet('pizzas','<div class="cartaPizza"><small>Pizzas · Junto a Animación</small><h2>¿De qué te apetece?</h2>'+
   variedades.map(([nombre,ingredientes],i)=>'<button data-pizza="'+i+'">'+figura(['margarita','jamon','huerta'][i])+'<span><b>'+nombre+'</b>'+ingredientes+'</span><kbd>'+(i+1)+'</kbd></button>').join('')+
   '<p>Elige una y prueba la primera porción aquí mismo.</p></div>')
 for(const b of document.querySelectorAll('[data-pizza]'))b.onclick=()=>pedir(Number(b.dataset.pizza))
}

export function porcion(i,{add,box,ball}){
 const masa=new T.Shape()
 masa.moveTo(-.077,.018);masa.quadraticCurveTo(0,-.013,.077,.018)
 masa.lineTo(.003,.172);masa.closePath()
 add(new T.ExtrudeGeometry(masa,{depth:.014,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:5}),0xf5bd5d,0,0,-.009)
 box(0xe69743,0,.013,0,.161,.032,.031,.012)
 box(arena,0,-.016,0,.066,.059,.022,.006)
 for(let k=0;k<6;k++){
  const y=.04+.016*k,x=(k%2?1:-1)*(.171-y)*.205
  ball(k%3?variedades[i][2]:0xd8502d,x,y,.011,.014,.011,.004)
  ball(0xffdf8b,-x,y,.011,.012,.007,.004)
 }
}

import {crearExtra} from './extras.js'
export function atenderPizza(scene){
 const {x,z}=mostradorPizza
 const personal=crearExtra(11,'pizzeria'),r=personal.root
 r.position.set(x+.897,.262,z+.209);r.rotation.y=-PI/2-.23;r.name='Pizzería · cocina'
 const caja=new T.Group()
 caja.rotation.y=-PI/2;caja.name='Pizzería · caja de cartón';scene.add(r,caja)
 const tapa=new T.Group()
 caja.add(tapa);tapa.position.set(0,.038,-.197)
 const cubo=new T.BoxGeometry(),disco=new T.CylinderGeometry(1,1,1,24)
 const tintas=new Map()
 function pieza(p,x,y,z,w,h,d,c,forma=cubo){
  if(!tintas.has(c))tintas.set(c,new T.MeshLambertMaterial({color:c}))
  const m=new T.Mesh(forma,tintas.get(c))
  m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m
 }
 pieza(caja,0,.005,0,.4,.01,.4,0xbf8651)
 for(const s of [-1,1]){
  pieza(caja,.198*s,.022,0,.008,.044,.4,arena)
  pieza(caja,0,.022,.198*s,.4,.044,.008,arena)
  pieza(caja,0,.024,.203*s,.204,.014,.003,0xc3402a)
 }
 pieza(tapa,0,0,.198,.407,.011,.403,0xf6d8a2)
 pieza(tapa,0,.009,.193,.088,.007,.088,0xc74635,disco)
 pieza(caja,0,.02,0,.183,.022,.183,0xd58432,disco)
 pieza(caja,0,.032,0,.166,.014,.166,0xe97025,disco)
 pieza(caja,0,.039,0,.15,.007,.15,0xffdb70,disco)
 const ingredientes=[]
 for(let j=0;j<14;j++){
  const a=j*2.4,d=.029+j*.008
  ingredientes.push(pieza(caja,d*cos(a),.045,d*sin(a),.021,.009,.021,j%3?0x398351:0xc43719,disco))
 }
 const limite=t=>Math.max(0,Math.min(1,t)),suave=t=>{const f=limite(t);return f*f*(3-2*f)}
 return (t,dt,p,camera,e)=>{
  const cerca=Math.abs(camera.position.x-x)<31&&Math.abs(camera.position.z-z)<31
  r.visible=cerca;caja.visible=cerca&&e?.type==='pizza'
  if(!cerca)return
  const dx=p.x-r.position.x,dz=p.z-r.position.z
  const atiende=dx<0&&dx*dx+dz*dz<28
  const reloj=caja.visible?e.t:0
  const servir=suave(reloj/.72)*suave((1.79-reloj)/.74)
  personal.update(t,dt,{detalle:atiende?1:.32,lookYaw:atiende?Math.min(.67,Math.max(-.57,Math.atan2(dz,-dx)+.23)):.22*sin(.63*t),lookPitch:atiende?.177:.318,action:servir>.4?'talk':'idle',pasar:servir})
  if(!caja.visible)return
  caja.scale.setScalar(suave(reloj/.29)*suave((e.duration-reloj)/.35))
  caja.position.set(x+.537-.574*suave(reloj/.85),1.116-.055*suave((reloj-.6)/.28),z-.26)
  tapa.rotation.x=1.84*suave((reloj-.72)/.46)*suave((e.duration-reloj-.16)/.43)
  // El color de los ingredientes no se comparte con la tapa.
  if(caja.userData.sabor!==e.sabor){
   caja.userData.sabor=e.sabor
   for(const [k,m] of ingredientes.entries())m.material.color.set(k%3?variedades[e.sabor][2]:0xc43719)
  }
 }
}
