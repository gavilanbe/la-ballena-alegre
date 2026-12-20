import * as T from 'three'

// Fachada meridional de la segunda nave. El número 2 del plano de 2001
// corresponde a Animación. Fotos del puesto abierto y del mismo porche
// después del cierre. Planta y medidas aproximadas sobre el vuelo de 2005.
export const mostradorPizza={x:262.63,z:220.90}
const {sin,cos,PI}=Math
const arena=0xf5ebce,hierro=0x203a3d,acero=0xc4c5b7,arcilla=0xad624b,verde=0x23684e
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
export function montarPizzeria({frame,box,block,bricks,cyl,beam,canvas,quad,hit,tiles,obj,glass,label}){
 frame(254.1,mostradorPizza.z,0,()=>{
  const borde=0xf6f2e3
  // Los dos huecos miran al camino T51. La cocina termina en el muro trasero.
  box(5,.058,-.19,10,.052,5.61,0xdac6a6)
  for(let i=0;i<24;i++)box(.19+i*.417,.085,-.19,.008,.003,5.61,0xb7a58d)
  for(let k=0;k<14;k++)box(5,.085,-2.91+k*.414,10,.003,.008,0xb7a58d)
  for(const x of [.079,4.421,9.92]){
   block(x,-1.47,.16,3.068,3.192,arcilla)
   bricks(x+(x>9?.082:-.082),-1.47,3.069,3.185,x>9?-PI/2:PI/2)
  }
  block(5.35,0,1.91,.132,3.195,arcilla);bricks(5.35,.068,1.91,3.162)
  block(2.27,0,4.32,.154,.864,arcilla);bricks(2.27,.079,4.32,.861)
  block(8.071,0,3.555,.154,.899,arcilla);bricks(8.071,.079,3.555,.89)
  for(const [x,w] of [[2.27,4.31],[8.07,3.56]]){
   box(x,2.826,-.01,w,.762,.162,arena)
   box(x,1.033,.036,w+.03,.101,.506,borde)
   box(x,.963,.233,w,.043,.045,acero)
   box(x,.149,.083,w,.139,.042,borde)
   hit(x,.17,w,.232,1.089)
  }
  // Puesto vecino de animación, visible al doblar la esquina de recepción.
  quad(colores(canvas),2.271,2.736,.116,4.311,.789)
  tiles(2.25,-2.989,4.41,2.63)
  box(2.27,1.72,-.035,4.21,1.32,.025,0x346378,0,0,0,glass)
  for(const x of [.142,1.578,2.97,4.358])box(x,1.741,.024,.064,1.426,.095,hierro)
  for(let i=0;i<9;i++){
   const x=.86+i%3*1.329,y=1.28+Math.floor(i/3)*.51
   box(x,y,-2.903,1.15,.458,.046,[0x418487,0xf6c84c,0xd46b40][i%3])
   for(let j=0;j<3;j++)box(x,y+.073-j*.079,-2.873,.806-j*.135,.031,.013,arena)
  }
  for(const x of [.38,3.83])for(let i=0;i<6;i++)box(x,1.096+i*.016,.083,.301,.014,.194,i%2?0xf9cd7d:borde,.04*i)
  // Ventana de recogida, puerta vidriada y rótulo marfil de letras negras.
  quad(letreros(canvas),8.646,2.643,.146,2.349,.535)
  beam(6.883,2.643,.108,1.128,.515,.031,0xffedb5)
  for(const x of [6.315,7.452,9.827])box(x,1.976,.119,.053,1.847,.067,hierro)
  for(const y of [2.351,2.93,3.093])box(8.063,y,.112,3.604,.071,.087,hierro)
  box(6.888,1.712,.016,1.052,1.204,.022,0x749e9d,0,0,0,glass)
  box(6.88,1.718,.04,.031,1.255,.033,acero)
  box(7.218,1.986,.138,.36,.25,.016,arena)
  label(7.218,1.982,.152,.347,.217,'PIZZAS\nPER EMPORTAR',arena,hierro,0,null,138)
  // Azulejos, horno de dos cámaras, mandos, pala y cajas para llevar.
  box(7.158,1.61,-2.973,5.309,3.07,.08,0xffefbc)
  // Los azulejos claros recogen el tono cálido de la cocina.
  for(let i=0;i<21;i++)box(4.611+.253*i,1.601,-2.923,.011,2.943,.012,0xd7b589)
  for(let j=0;j<12;j++)box(7.158,.183+.253*j,-2.923,5.308,.012,.014,0xd7b589)
  box(7.158,2.47,-2.913,5.308,.066,.028,0xbc5933)
  box(9.819,1.47,-1.47,.038,2.751,2.907,0xffe9ba)
  block(7.138,-2.352,5.205,.83,.816,acero)
  box(7.14,.924,-2.32,5.25,.079,.976,borde)
  box(8.41,1.53,-2.27,2.129,1.161,1.004,0x748584)
  for(let j=0;j<2;j++){
   const y=1.219+j*.556
   box(8.41,y,-1.75,2.055,.518,.059,acero)
   box(8.26,y,-1.711,1.642,.376,.036,0x303936)
   box(8.26,y-.033,-1.684,1.461,.218,.044,0x6b3223)
   beam(8.26,y-.056,-1.653,1.408,.024,.011,0xff9239)
   box(8.26,y+.135,-1.593,1.291,.035,.056,hierro)
   for(const x of [7.662,8.85])box(x,y+.135,-1.653,.042,.032,.144,hierro)
   for(const d of [-1,1])cyl(9.228,y+.092*d,-1.669,.056,.073,hierro,PI/2)
   beam(9.341,y+.094,-1.697,.047,.048,.021,0xff4b2c)
  }
  for(let i=0;i<8;i++){
   const y=.986+i*.052,x=6.602+.027*cos(i*6.86)
   box(x,y,-2.137,.526,.049,.52,0xe6bf80)
   box(x,y+.021,-2.132,.544,.015,.547,borde)
   box(x,y,-1.872,.23,.026,.008,0xc8482c)
  }
  box(5.894,1.98,-1.927,.038,1.502,.034,0xb9773b,0,0,.146)
  cyl(6.015,1.313,-1.923,.223,.034,acero,PI/2)
  box(8.087,1.101,-.419,3.442,.052,.77,borde)
  for(let i=0;i<3;i++){
   const x=6.614+i*.365
   cyl(x,1.147,-.254,.166,.021,hierro)
   cyl(x,1.169,-.254,.152,.029,0xe78c38)
   cyl(x,1.186,-.254,.136,.013,0xffdd85)
   for(let k=0;k<8;k++)cyl(x+.102*cos(k*2.7),1.199,-.254+.102*sin(k*2.7),.023,.012,k%3?variedades[i][2]:0xd54520)
  }
  for(let k=0;k<3;k++){
   const x=9.36+k*.147
   cyl(x,1.194,-.215,.049,.137,k===0?0xc3351c:k===1?0xf5bd36:0x738b45)
   cyl(x,1.283,-.215,.022,.041,borde)
  }
  for(const x of [6.77,8.94]){
   box(x,2.83,-.85,1.71,.077,.18,acero)
   beam(x,2.782,-.85,1.618,.032,.133,0xfff3b9)
  }
  // Chapa ondulada, perfiles oscuros y los dos apoyos que enmarcan la cola.
  box(5,3.096,1.286,10.43,.107,2.871,0x495855,0,.046)
  for(let i=0;i<71;i++)box(-.13+i*.147,3.157,1.286,.051,.041,2.871,0x64716a,0,.046)
  box(5,2.962,2.538,10.388,.144,.123,hierro)
  for(const x of [.102,2.318,4.432,5.93,9.942]){
   box(x,2.971,1.288,.081,.162,2.54,hierro,0,.046)
   if(x===2.318)continue
   box(x,1.521,2.433,.103,2.937,.102,hierro)
   box(x,.187,2.433,.168,.218,.157,acero)
   hit(x,2.433,.116,.119,3.02)
  }
  // Valla blanca sobre zócalo rojo, visible a la izquierda de la foto de 2003.
  for(const [x,z,w,a] of [[4.992,1.62,1.85,0],[4.066,.964,1.337,PI/2]]){
   frame(x,z,a,()=>{
    block(0,0,w,.123,.23,0xb43b32)
    for(const y of [.44,.798])box(0,y,-.041,w,.047,.044,borde)
    const n=Math.ceil(w/.149)
    for(let i=0;i<=n;i++)box(w*(i/n-.5),.624,0,.085,.758,.043,borde)
    hit(0,0,w,.116,1.014)
   })
  }
  // Traviesas, barandilla verde y adelfas en los márgenes de los dos accesos.
  function jardin(x,z,w,d){
   frame(x,z,0,()=>{
    block(0,0,w,d,.18,0x756048)
    box(0,.255,0,w-.12,.039,d-.102,0x5b4834)
    for(const s of [-1,1]){
     box(0,.392,s*d*.5,w,.028,.031,verde)
     for(const i of [-1,0,1])box(i*w*.48,.294,s*d*.5,.029,.212,.029,verde)
    }
    const n=Math.floor(w/.37)
    for(let i=0;i<n;i++){
     const x=w*((i+.5)/n-.5),z=d*.17*sin(2.3*i)
     const h=.68+.102*cos(i*8.14)
     obj('leaf',x,h-.18,z,.741,h*.98,.71,[0x537c34,0x7d9137,0x416638][i%3])
     for(let k=0;k<5;k++){
      const a=i+k*2.78
      obj('leaf',x+.161*cos(a),h+.092,z+.194*sin(a),.179,.522,.129,k%2?0x517735:0x74a13d,a,.43,.324)
      if(k<3)obj('bulb',x+.188*cos(a),h+.291+.089*sin(i*k),z+.21*sin(a),.135,.119,.144,i%3?0xe76779:0xffe9cf)
     }
    }
   })
  }
  jardin(3.13,3.25,4.393,1.247)
  jardin(11.25,2.38,1.856,2.628)
 })
}

// Carta y servicio de juego. El archivo no conserva las recetas ni las tarifas.
function dibujo(i){
 const tono='#'+variedades[i][2].toString(16).padStart(6,'0')
 let piezas=''
 for(let k=0;k<11;k++){
   const a=2.4*k,r=12+k*2.15,x=50+cos(a)*r,y=50+sin(a)*r
   const forma=i===0?'<path d="M-6 4Q-9-5 5-6Q8 5-6 4Z" fill="#41804b"/><path d="M-4 3L3-4" stroke="#92bb52" stroke-width="2"/>':
    i===1&&k%2?'<path d="M-8 1A8 7 0 0 1 8 1H3V6H-3V1Z" fill="#ffefc2" stroke="#935731" stroke-width="1.6"/>':
    i===1?'<rect x="-7" y="-4" width="14" height="9" rx="2" fill="'+tono+'"/>':
    k%2?'<circle r="4" fill="none" stroke="#374235" stroke-width="3"/>':'<path d="M-6-4Q-2 6 6 4" fill="none" stroke="#498045" stroke-width="5"/>'
   piezas+='<g transform="translate('+x+' '+y+') rotate('+(k*59)+')">'+forma+'</g>'
 }
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="46" fill="#b85d29"/><circle cx="50" cy="49" r="46" fill="#e99f46"/><circle cx="50" cy="49" r="39" fill="#df572c"/><circle cx="50" cy="49" r="34" fill="#ffe490" stroke="#ffc060" stroke-width="5" stroke-dasharray="14 5"/>'+piezas+'</svg>'
}
export function cartaPizza(sheet,pedir){
 sheet('pizzas','<div class="cartaPizza"><small>Detrás de recepción</small><h2>¿De qué te apetece?</h2>'+
   variedades.map(([nombre,ingredientes],i)=>'<button data-pizza="'+i+'">'+dibujo(i)+'<span><b>'+nombre+'</b>'+ingredientes+'</span><kbd>'+(i+1)+'</kbd></button>').join('')+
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
 r.position.set(x+.209,.262,z-.837);r.rotation.y=-.23;r.name='Pizzería · cocina'
 const caja=new T.Group()
 caja.name='Pizzería · caja de cartón';scene.add(r,caja)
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
  const atiende=dz>0&&dx*dx+dz*dz<28
  const reloj=caja.visible?e.t:0
  const servir=suave(reloj/.72)*suave((1.79-reloj)/.74)
  personal.update(t,dt,{detalle:atiende?1:.32,lookYaw:atiende?Math.min(.67,Math.max(-.57,Math.atan2(dx,dz)+.23)):.22*sin(.63*t),lookPitch:atiende?.177:.318,action:servir>.4?'talk':'idle',pasar:servir})
  if(!caja.visible)return
  caja.scale.setScalar(suave(reloj/.29)*suave((e.duration-reloj)/.35))
  caja.position.set(x-.26,1.129-.043*suave((reloj-.6)/.28),z-.537+.574*suave(reloj/.85))
  tapa.rotation.x=1.84*suave((reloj-.72)/.46)*suave((e.duration-reloj-.16)/.43)
  // El color de los ingredientes no se comparte con la tapa.
  if(caja.userData.sabor!==e.sabor){
   caja.userData.sabor=e.sabor
   for(const [k,m] of ingredientes.entries())m.material.color.set(k%3?variedades[e.sabor][2]:0xc43719)
  }
 }
}
