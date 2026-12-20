import {crearExtra} from './extras.js'
import {consumiciones} from './personaje.js'
import {mesasAzules,haySilla} from './terraza-poniente.js'
import {pedidoBar,dentroBar,mesasBar,taburetesBar} from './mostrador.js'
const {abs,PI,cos,sin}=Math
const [x,z]=pedidoBar
// Dos parejas de campistas conversan a ambos lados del pasillo.
const tertulia=[[4,1,5],[4,3,7],[10,0,12],[10,2,15]]
export function rinconesBar(spot){
 spot(x,z,6.82,'Pedir en la barra','bar',{
  poniente:true,pin:'meal',altura:1.55,prio:-.231,
  permite:p=>dentroBar(p.x,p.z)&&p.z>388.39&&p.z<392.28&&p.y<.47,
  pasos:()=>[[x,z]],rumbo:PI,cam:.163,zoom:2.63
 })
 // Cada asiento se activa sólo desde su lado del tablero. Los dos
 // jugadores de cartas mantienen su mesa junto a la plaza.
 function asiento(u,v,a,nombre,exterior,alto=.597){
  const radio=alto>.85?1.06:1.34
  spot(u,v,radio,nombre,'seat',{sillaBar:true,seat:[u,alto,v,a],prio:-.757,
    permite:p=>p.y<.51&&exterior!==dentroBar(p.x,p.z)&&
     (p.x-u)*sin(a)+(p.z-v)*cos(a)<.09})
 }
 for(const [i,[u,v]] of mesasAzules.entries())for(let j=0;j<4;j++){
  if(i===0||!haySilla(u,v,j)||tertulia.some(([fila,lado])=>i===fila&&j===lado))continue
  const a=-j*PI/2
  asiento(u+.894*sin(a),v+.894*cos(a),a+PI,'Sentarse en la terraza',true)
 }
 for(const u of mesasBar)for(const s of [-1,1])for(const k of [-1,1])
  asiento(u+.309*k,390.74+.737*s,s>0?PI:0,'Sentarse en el bar',false,.611)
 for(const u of taburetesBar)asiento(u,388.89,PI,'Subirse al taburete',false,.96)
}

const carta=[
 ['Granizado de limón','Con hielo picado y pajita','#fbe060','#29867b'],
 ['Zumo de naranja','Un brik recién sacado de la nevera','#ff9d38','#057e86'],
 ['Polo de naranja','De los que te tiñen la lengua','#ff8435','#ce4f2d']
]
function dibujo(i){
 const [, ,fruta,tinta]=carta[i]
 const pajita='<path d="M56 48L63 15L78 11" fill="none" stroke="#dc4f3d" stroke-width="6" stroke-linecap="round"/>'
 const piezas=[
  '<path d="M24 37H74L68 86H31Z" fill="#fffdf0"/><path d="M26 41H72L67 84H32Z" fill="#f3cb37"/><ellipse cx="49" cy="38" rx="24" ry="14" fill="#fff49e"/>'+pajita+'<path d="M29 53H70L68 73H30Z" fill="#30a69c"/><ellipse cx="50" cy="63" rx="11" ry="7" fill="#fff289" transform="rotate(-17 50 63)"/>',
  '<rect x="26" y="27" width="48" height="58" rx="4" fill="#ff9935"/><path d="M27 27L39 18H65L74 27Z" fill="#fff3c9"/><path d="M26 71H74V80Q74 85 69 85H31Q26 85 26 80Z" fill="#138581"/>'+pajita+'<circle cx="49" cy="51" r="13" fill="#ffcb4b" stroke="#fff1bc" stroke-width="3"/><path d="M49 40L49 62M38 51H60M41 43L57 59M41 59L57 43" stroke="#fff3cf" stroke-width="2"/>',
  '<g transform="rotate(13 50 56)"><rect x="44" y="52" width="11" height="37" rx="5" fill="#dca158"/><rect x="28" y="13" width="44" height="53" rx="16" fill="#fa702a"/><path d="M28 42H72V54Q72 66 58 66H42Q28 66 28 54Z" fill="#ffad38"/><path d="M40 26V50M58 26V50" stroke="#ffd26a" stroke-width="5" stroke-linecap="round"/></g>'
 ]
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="'+tinta+'"/><circle cx="50" cy="50" r="40" fill="none" stroke="'+fruta+'" stroke-dasharray="2 5" stroke-width="2"/>'+piezas[i]+'</svg>'
}
export function cartaBar(sheet,elegir){
 sheet('merienda','<div class="cartaBar"><small>Bar de Poniente</small><h2>¿Qué te pongo?</h2>'+
  carta.map(([nombre,nota],i)=>'<button data-merienda="'+i+'">'+dibujo(i)+'<span><b>'+nombre+'</b>'+nota+'</span><kbd>'+(i+1)+'</kbd></button>').join('')+
  '<p>Por la cristalera se sale a las mesas azules.</p></div>')
 for(const b of document.querySelectorAll('[data-merienda]'))b.onclick=()=>elegir(Number(b.dataset.merienda))
}
export function atenderBar(scene){
 const camarera=crearExtra(6,'barra'),r=camarera.root
 r.position.set(x+.286,.342,387.317);r.name='Poniente · camarera'
 scene.add(r)
 const objetos=consumiciones(scene)
 const mesas=tertulia.map(([fila,lado,id])=>{
  const [u,v]=mesasAzules[fila],a=-lado*PI/2,b=crearExtra(id)
  b.root.position.set(u+.892*sin(a),.128,v+.892*cos(a))
  b.root.rotation.y=a+PI;b.root.name='Poniente · sobremesa'
  scene.add(b.root)
  return b
 })
 const suave=t=>{const h=Math.min(Math.max(t,0),1);return h*h*(3-2*h)}
 return (t,dt,p,camera,e)=>{
  const cerca=abs(camera.position.x-x)<31&&abs(camera.position.z-z)<31
  r.visible=cerca
  for(let i=0;i<mesas.length;i++){
   const b=mesas[i],d=camera.position.distanceToSquared(b.root.position)
   b.root.visible=d<27*27
   if(!b.root.visible)continue
   const turno=sin(t*1.27+i*PI+.761*(i>>1)),habla=turno>.386
   b.update(t+i,dt,{detalle:d<110?.97:.18,silla:.46,charla:Math.max(0,turno),action:habla?'talk':'idle',
    lookPitch:.064+.112*sin(t*1.623+i),lookYaw:.193*sin(.88*t+i)+.19*turno})
  }
  const dx=p.x-r.position.x,dz=p.z-r.position.z
  const turno=cerca&&e?.type==='merienda',reloj=turno?e.t:0
  const servir=suave((reloj-.075)/.626)*suave((1.33-reloj)/.647)
  const mira=dz>0&&dx*dx+dz*dz<28
  if(cerca){
   r.rotation.y=-.09+.089*sin(t*1.36)*(1-servir)
   camarera.update(t,dt,{detalle:mira?1:.32,lookYaw:mira?Math.min(.67,Math.max(-.57,Math.atan2(dx,dz)+.09)):.27*sin(.64*t),
    lookPitch:mira?.174:.302,action:servir>.4?'talk':'idle',pasar:servir})
  }
  for(const [i,o] of objetos.entries()){
   const entrega=suave((reloj-.048)/.254)*(1-suave((reloj-1.383)/.214))
   o.visible=turno&&e.sabor===i&&entrega>.012
   if(!o.visible)continue
   const avance=suave((reloj-.142)/.714)
   o.position.set(x+.047-.206*avance,1.228+[.088,.071,.062][i]+.038*(1-avance),387.65+.589*avance)
   o.scale.setScalar(entrega*1.15)
   o.rotation.y=.148*sin(PI*avance)
  }
 }
}
