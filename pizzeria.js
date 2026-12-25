import {mostrador} from './panel.js'
import * as T from 'three'

import {animacion,mostradorPizza,recepcion} from './fachada.js'
import {tablon} from './pizza/papeles.js'
const {sin,cos,PI}=Math
const arena=0xf5ebce,hierro=0x203a3d,acero=0xc4c5b7,arcilla=0xad624b
const variedades=[
 ['Margarita','Tomate, mozzarella y albahaca',0x398351],
 ['Jamón y champiñón','Jamón cocido, champiñones y queso',0xee8664],
 ['De la huerta','Pimiento, aceitunas y calabacín',0x435039]
]
const letreros=()=>{const map=tablon();return new T.MeshLambertMaterial({map,emissive:0x706955,emissiveMap:map})}
function colores(canvas){
 const {g,tex}=canvas(1024,192)
 g.fillStyle='#2e556a';g.fillRect(0,0,1024,192)
 g.font='900 137px Rotulo, sans-serif';g.lineJoin='round';g.textAlign='center'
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
  // El tablón de la foto a la derecha; a su izquierda, el cristal con los tubos encendidos (pizza/cocina.js).
  quad(letreros(canvas),1.688,2.764,.146,2.70,.60)
  label(.02,2.262,.052,.50,.13,'PER EMPORTAR',arena,hierro,0,null,116)
  for(const y of [2.431,3.093])box(.968,y,.112,4.21,.071,.087,hierro)
  box(1.782,1.748,.083,.062,1.456,.09,hierro)
  // El azulejo de siempre queda de zócalo y cenefa; lo de arriba, en blanco roto, lo pone la cocina.
  tiles(.986,-3.032,4.164,3.076)
  box(.976,2.47,-3.021,4.135,.069,.028,0xbc5933)
  box(3.045,1.55,-1.515,.025,2.95,2.967,0xffe9ba)
  hit(.984,-2.433,4.124,.895,.816);hit(-.04,.47,.46,.34,.33)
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
 sheet('pizzas','<h2>¿De qué te apetece?</h2><small data-cab>Pizzas</small>'+
  mostrador('pizza',variedades.map(([nombre,ingredientes],i)=>[['margarita','jamon','huerta'][i],nombre,ingredientes,['#7cc07a','#ffb39c','#f6c64a'][i]])))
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

// Tito y su cocina viven en pizza/: aquí solo se le abre la puerta a main.js.
import {crearPuesto} from './pizza/puesto.js'
export function atenderPizza(scene){
 const puesto=crearPuesto(scene)
 return (t,dt,p,camera,e)=>puesto.tick(t,dt,p,camera,e)
}
