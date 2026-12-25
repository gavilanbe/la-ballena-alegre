import {campo,grava,calles,pista} from './pistas.js'
import {animacion,mostradorPizza,recepcion,vistaPizza} from './fachada.js'
import {alojamientos,alojamientoEn,mundo} from './bungalos.js'
import {cierreAgua,puertaAgua,pasoAgua} from './recinto.js'
import {cercado} from './perimetro.js'
import {N5,callesN,rotularCalles,tablillaEn,tramoConNombre} from './n5.js'
import baseActual from './data.json'
import {contiene,parcelasActuales,setosEnPlano} from './lindes.js'
import {dentroBarPlaza} from './barplaza-planta.js'
const current={...baseActual,lots:parcelasActuales}
import prev from './anterior.json'
import docs from './comparaciones.json'
import photos from './catalog.json'
import {picto,pintarPicto} from './pictos.js'
import {contarSitio} from './relato.js'
import {$} from './ui.js'
const zonas=[['Todo','plano'],['Entrada','entrar'],['N5','calle'],['Poniente','caravana'],['Pinar','pino'],['Levante','bar'],['Piscinas','piscina'],['Pistas','balon'],['Playa','playa'],['N5 a N1','flecha'],['Self','comer'],['Bungalós','bungalo'],['Pizzas','pizza'],['Petanca','petanca']]
const boton=(id,p,texto,extra='')=>`<button id="${id}" ${extra}><i>${picto(p)}</i><span>${texto}</span></button>`
const suelto=(id,p,texto)=>`<button id="${id}" title="${texto}" aria-label="${texto}">${picto(p)}</button>`
$('dialog').classList.add('grande')
$('content').innerHTML=`<header class="cab"><i>${picto('plano')}</i><h2>Calles y parcelas</h2><small id="view"></small></header>
<div class="atlas deCalles"><div class="vitrina map"><canvas id="chart" aria-label="Plano sobre el vuelo de 2005. Elige en la lista o pulsa en el plano."></canvas>
 <div class="capas" role="group" aria-label="Capa">${boton('new','plano','Actual')}${boton('old','rebobinar','Anterior')}${boton('off','avioneta','Vuelo')}</div>
 <label class="capas" id="mezcla" title="Intensidad del dibujo"><input id="opacity" type="range" min="0" max="100" value="86" aria-label="Intensidad del dibujo"></label>
 <div class="stack">${suelto('labels','cartel','Nombres')}${suelto('plus','mas','Acercar')}${suelto('minus','menos','Alejar')}${suelto('reset','plano','Ver todo')}</div>
 <aside id="credit">© ICGC · <a href="https://visors.icgc.cat/fototeca/" target="_blank" rel="noopener">Vuelo 2005134</a> · Adaptado · <a href="https://www.icgc.cat/es/Ayuda/Aviso-legal" target="_blank" rel="noopener">Créditos</a></aside></div>
<div class="ficha diarioMapa"><div id="detail" aria-live="polite"></div>
 <div class="filtrosLugar" id="zones" role="group" aria-label="Zonas">${zonas.map(([n,p],i)=>`<button data-zona="${i}"><i>${picto(p)}</i><span>${n}</span></button>`).join('')}</div>
 <label class="buscaLugar"><i>${picto('buscar')}</i><input id="buscar" type="search" placeholder="Buscar calle" aria-label="Buscar una calle"><b id="cuantos"></b></label>
 <div class="listing" id="streets"></div>
 <p id="legend"><span style="--c:#5ad5fa">Asfalto</span><span style="--c:#ffbf4a">Tierra</span><span style="--c:#fc7258">Mixto</span><span class="duda" style="--c:#a08a78">Dudoso</span><span style="--c:#ffffda">Seto</span><span style="--c:#8fecac">Valla</span></p></div></div>`
const im=new Image(),cv=$('chart'),g=cv.getContext('2d')
const colors={asfalto:'#5ad5fa',tierra:'#ffbf4a',mixto:'#fc7258',dudoso:'#fce1c4'}
const names={asfalto:'Asfalto',tierra:'Tierra',mixto:'Firme mixto',dudoso:'Firme dudoso'}
const dibujoSitio={N5:'calle','Porches al pinar':'bungalo','Porches a la piscina':'bungalo',Campitel:'caravana',Sport:'bungalo',Torre:'torre','Recepción':'recepcion','Animación':'libreta',Lavacoches:'lavacoches',Almacenes:'almacen','Casa del loco':'info','Pizzería':'pizza','Lavandería':'lavadora','Bar de Levante':'bar',Tenis:'tenis',Petanca:'petanca',Piscinas:'piscina',Escenario:'baile',Parque:'columpio',Duchas:'ducha','Self-service':'comer','Bar de Poniente':'bar','El bar de la plaza':'bar',Comedor:'restaurante','Recreativos y billar':'billar',Locutorio:'telefono',Patio:'sentarse','Jonás · aprox.':'disco','Súper':'super','Pipicán':'pino','Fútbol':'balon','Espigón':'espigon',Riera:'mar',Fuente:'fuente',Entrada:'entrar',Casetas:'bungalo'}
const sites=[['Porches al pinar',322,375.6],['Porches a la piscina',324.9,399.8],['Campitel',538,373.5],['Sport',552,99],['Torre',188.5,158.3],['Recepción',recepcion.x,recepcion.z+recepcion.puerta],['Animación',animacion.x,animacion.z],['N5',N5.x,N5.z],['Lavacoches',141.9,211.96],['Almacenes',141,186],['Casa del loco',110.65,184.56],['Pizzería',mostradorPizza.x,mostradorPizza.z],['WC 1',141,292],['Lavandería',241,362],['WC 3',293,251],['WC 4',413,324],['WC 5',468,174],['WC 6',581,313],['Bar de Levante',578,330],['Tenis',360,148],['Petanca',...campo(grava.u,grava.v)],['Piscinas',286,423],['Escenario',221,405],['Parque',215,385],['Parque',587,347],['Duchas',172.6,421.53],['Self-service',285.38,375.4],['Bar de Poniente',245.05,392.67],['El bar de la plaza',235.4,374],['Comedor',265.47,388.54],['Recreativos y billar',186.3,190.2],['Locutorio',191.8,174.77],['Patio',204.31,190.27],['Jonás · aprox.',164.24,174.98],['Súper',216,207.3],['Pipicán',119,318],['Fútbol',555,43],['Espigón',159,541],['Riera',31,448],['Fuente',247.8,242.93],['Entrada',235,192],['Casetas',578,225]]
const bounds=[[317,275,644,605],[234,207,156,132],[239,254,79,63],[119,344,224,241],[368,253,291,219],[555,251,132,260],[272,398,176,112],[445,88,235,185],[350,453,568,225],[220,318,156,182],[266,383,82,58],[349,388,114,52],[245,232,55,53],[367,147,73,60]]

const turn=[[238,236],[244,237],[246,242],[248,244],[251,244],[254,243],[257,244],[257,248],[256.6,251.2],[255.8,253.4],[254,255.7],[251,257.4],[249,259],[249,263],[242.6,263],[241.4,254],[240.2,246]]
const sectores=[
 [20,'N5 y la fuente','Entre la fuente y la tablilla azul, el asfalto da paso a la tierra. Las líneas discontinuas muestran los setos con pasos hacia las parcelas. Elige un claro para visitar su entrada. Las copas ocultan la distribución exacta.','Pasear por N5'],
 [19,'La torre y la entrada','La torre queda junto al antiguo acceso de la autovía. Al pasar las barreras hacia la playa se deja a un lado la recepción y al otro el supermercado. La guía de 2001 sitúa la discoteca al fondo, más allá de los billares y los juegos. La puerta es aproximada.','Ver la torre'],
 null,
 [4,'Poniente','Hay 129 contornos estimados. Se han corregido las entradas laterales junto al WC 1 y las hileras de setos próximas a las duchas. Se conserva el claro del centro.','Ir a las parcelas'],
 [6,'Bajo los pinos','Hay 20 huecos interpretados a partir de claros y avances y 44 más entre la fuente y el bar. Los límites son orientativos. Las copas impiden distinguir el resto del parcelario.','Visitar el pinar'],
 [11,'Bar de Levante','Nueve contornos se apoyan en los tramos de seto. La torre pequeña pertenece al conjunto de los aseos. El segundo parque queda al sur del bar.','Ir al bar'],
 [8,'Del escenario a las piscinas','Desde el parque, sigue las jardineras junto al escenario y gira hacia las duchas verdes. El paso se ha estimado a partir del vuelo de 2005, las fotos 97, 176 y 182 y el recuerdo de un campista. En la foto 107 se ven las bicis junto a la valla.','Ir a la entrada'],
 [18,'Las pistas','La pista de tenis queda junto a la diagonal. El campo está al otro lado de las hileras de la zona norte. Las huellas más débiles se muestran como pasos de firme incierto.','Ir al tenis'],
 [13,'Del paseo al mar','Los tres pasos de Levante se han recolocado según las aperturas de la cerca. La costa varía entre vuelos. El espigón queda frente al paso occidental.','Salir a la arena'],
 [20,'De N5 al parque','Busca las cinco flechas azules. N5 está frente a la fuente y N1 al pie de la cuesta, frente al tobogán azul. El orden lo recuerda un campista. La posición de los tres accesos intermedios es aproximada. Toca una flecha para ir a la calle o elige una parcela.','Empezar en la fuente'],
 [33,'La calle de los contenedores','Busca el rótulo SELF-SERVICE en la fachada que mira a la calle. Desde ahí se entra a la línea de bandejas. El bar de Poniente tiene su propia puerta en la terraza. La planta interior y la posición del bar son aproximadas.','Ir al self-service'],
 [35,'Los bungalós de la piscina','Las marcas sobre los tejados indican hacia dónde se abre cada porche. Los de arriba miran al camino de tierra y los de abajo, a la calle de la piscina. Elige un tejado para ir a su puerta. Posiciones aproximadas según el vuelo y el recuerdo de un campista.','Visitar la primera fila'],
 [41,'El paseo de la fuente','Desde N5, pasa la fuente y sigue la línea amarilla hasta PIZZAS. Continúa por el mismo lado para encontrar el tablón de Animación y, después, la puerta de Recepción. El orden lo recuerda un campista. El recorrido representa los pasos posibles en el juego.' ,'Ir a la pizzería'],
 [46,'Petanca y tenis','A la derecha del tenis, el sendero separa la puerta de las pistas de petanca. Un campista recuerda varias juntas. Los pinos ocultan el borde del claro. El número y las medidas son aproximados.','Jugar a la petanca']
]
const tramos=[[[577.3, 338], [582.199, 339.917], [582.625, 340.13], [582.5, 342]], [[582.5, 342], [582.713, 340.722], [582.5, 340.083], [582.287, 339.87], [570.359, 336.249], [569.081, 336.036], [568.82, 334.4], [568.181, 325.454], [572.85, 318.6]], [[572.85, 318.6], [568.164, 325.416], [569.05, 335.7], [569.263, 336.126], [577.3, 338]]]
const fichas=[
 [11,576,330,'Paseo de Levante','Las líneas unen los tres puntos de visita a pie. Del bar al parque hay unos 8 m. Del parque al WC 6 hay 35 m y del WC 6 al bar, 27 m. Son rutas transitables en esta maqueta. La cercanía del parque al bar procede del recuerdo de un campista. El recorrido exacto es una interpretación.',[112,113,119,120]],
 [5,141,292,'WC 1 · Poniente','Ladrillo rojo, cubierta a dos aguas, celosías y placas marineras. Dos entradas por la parte inferior del plano, con tres peldaños y porche. Es el módulo con más vistas de detalle.',[72,76,165,166]],
 [25,241,361.69,'WC 2 · Lavandería','Zona de ladrillo claro con reja blanca y cubierta baja. El rótulo de la lavandería y la placa del WC miran hacia la plaza, arriba en el plano. Tres pasos a nivel y cuatro lavadoras en el modelo.',[100,101,103,104]],
 [15,293,251,'WC 3 · Pinar','Dos cubiertas bajas con vuelo sobre el ladrillo ocre. Dos accesos en la cara inferior, bajo la placa WC, con cuatro escalones. Los detalles toman como referencia la familia de sanitarios del camping.',[129,130,134]],
 [16,413,324,'WC 4 · Levante','Cubierta a dos aguas de alero claro y ladrillo rojizo. Doble frente con placas de WC. Se entra por arriba y por abajo en el plano, con tres peldaños en cada lado.',[129,130]],
 [17,468,174,'WC 5 · Norte','Dos cubiertas con alero sobre ladrillo pardo. Los accesos se reparten entre las dos fachadas cortas con tres peldaños por lado. Las placas y la organización interior son orientativas.',[129,130]],
 [30,581,313.23,'WC 6 · Tras el bar','Dos alas de ladrillo con cubiertas bajas y pasos sin escalones al suroeste. Las placas de WC dan a los accesos. Bajo la marquesina hay lavaderos. Las fotos muestran una torre blanca y el testimonio de un campista sitúa aseos detrás del bar.',[119,120,121,122]],
 [21,172.6,421.53,'Duchas · Poniente','Paredes blancas curvas, recorrido entre setos y pavimento sin escalones hacia el paseo. La orientación del grupo y el reparto de duchas son aproximados.',[87,93,163]],
 [36,245.05,392.67,'Bar de Poniente','Desde el parque, sigue los toldos a rayas. La cristalera de la terraza da directamente al bar. La barra en L y el rótulo TAKE AWAY aparecen en la foto 185. La palmera y las sillas azules se ven en las fotos de la terraza. El self-service está en la calle de los contenedores.',[185,186,176]],
 [47,235.4,374,'El bar de la plaza','A la izquierda del tocón. Por fuera, el pilar de ladrillo y el alero de tejas de la foto 96. Por dentro, la barra en L, los taburetes y las repisas de botellas. Se entra por cualquiera de los tres vanos de las persianas.',[96,114,116]],
]
const dibujoFicha=['caminar','wc','lavadora','wc','wc','wc','wc','ducha','bar','bar']
function elegirFicha(ficha){
 const [,u,v]=fichas[ficha]
 if(mode!=='new')switchMode('new')
 x=u;z=v;scale=Math.min(w/55,h/59);sel={ficha,u,v}
 draw();details()
}
let x=317,z=275,scale=1,w,h,base,down,mode='new',sel,alpha=.86,level=0,nombres=true
const active=()=>mode==='old'?prev:current,screen=([u,v])=>[(u-x)*scale+w/2,(v-z)*scale+h/2]
function fit(i){
 level=i
 const [u,v,W,D]=bounds[i];x=u;z=v;scale=Math.min(w/W,h/D);sel=null
 draw();details()
}
function resize(){
 const antes=base,r=cv.getBoundingClientRect();w=r.width;h=r.height
 let d=Math.min(2,devicePixelRatio||1)
 cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0)
 base=Math.min(w/644,h/605)
 // Al girar el móvil o esconderse la barra del navegador se conserva lo que se estaba mirando
 if(antes){scale=Math.max(base,scale*base/antes);draw()}else fit(level)
}
function line(points,c,width,dash=[]){
 g.beginPath();for(let pt of points)g.lineTo(...screen(pt))
 g.strokeStyle=c;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([])
}
let carteles=[]
const camping=HUELLAS_ACAMPADA.map(([key,x,z,a,tipo])=>({
 key,x,z,tipo,c:Math.cos(a),s:Math.sin(a),ancho:tipo===1?1.89:tipo===2?2.04:2.79,
 fondo:tipo===1?-2.02:tipo===2?-1.03:-2.68,frente:tipo===1?1.76:tipo===2?1.04:-.2
}))
function equiposPlano(){
 for(const q of camping){
  const [x,z]=screen([q.x,q.z])
  if(x< -5*scale||x>w+5*scale||z< -5*scale||z>h+5*scale)continue
  const p=(u,v)=>[q.x+q.c*u-q.s*v,q.z+q.s*u+q.c*v]
  const {ancho:a,frente:r,fondo:l}=q,t=q.tipo===1
  if(r<0)line([p(-a,r),p(-a,2.84),p(a,2.84),p(a,r)],'#e4edbe',1.22,[3,2])
  const contorno=[p(-a,r),p(-a,l),p(a,l),p(a,r),p(-a,r)]
  line(contorno,'#265b58',1.48)
  g.fillStyle=sel?.unidad===q?'#fbd21a':t?'#4da29b':'#fff3d4';g.fill()
  if(t)line([p(0,r),p(0,l)],'#f9e3ac',1.3)
  const u=q.tipo===2?.66:0
  line([p(u-.58,r-.39),p(u,r+.36),p(u+.58,r-.39)],'#c2572e',1.7)
 }
}
// Una chapa del camping: el cuadro azul y, al lado, el nombre. Los aseos van en amarillo.
function rotular(nombre,l,a,m,solo){
 const p=/^WC/.test(nombre)?'wc':dibujoSitio[nombre]||'info',fondo=p==='wc'?'#fbd21a':'#1a4fa3'
 g.fillStyle='#0a1a2b59';g.beginPath();g.roundRect(l-1,a+1,m+2,26,5);g.fill()
 g.fillStyle='#fdfcf5';g.beginPath();g.roundRect(l,a,m,24,5);g.fill()
 g.fillStyle=fondo;g.beginPath();g.roundRect(l+1.6,a+1.6,20.8,20.8,3.6);g.fill()
 pintarPicto(g,p,l+3.5,a+3.5,17,{tinta:p==='wc'?'#14171b':'#fff',chapa:fondo})
 if(!solo){g.fillStyle='#14171b';g.textAlign='left';g.textBaseline='middle';g.fillText(nombre,l+27.5,a+12.6);g.textBaseline='alphabetic'}
}
function draw(){
 carteles=[]
 if(!w)return
 g.fillStyle='#404f47';g.fillRect(0,0,w,h)
 if(im.naturalWidth)g.drawImage(im,...screen([-20,-80]),680*scale,650*scale)
 let data=active()
 $('view').textContent=mode==='off'?'Julio de 2005':data.roads.length+' trazados · '+data.lots.length+' parcelas'
 g.lineJoin='round';g.lineCap='round'
 if(mode!=='off'){
 g.globalAlpha=alpha
 if(scale>2.8){
 g.beginPath();for(let pt of turn)g.lineTo(...screen(pt));g.closePath()
 g.fillStyle='#5ad5fa61';g.fill();g.strokeStyle='#5ad5fa';g.lineWidth=1.5;g.stroke()
 }
 for(let q of data.lots){
 if(q.cruce){
  if(scale>2.2){
   g.beginPath();for(const p of q.contorno)g.lineTo(...screen(p));g.closePath()
   g.fillStyle=sel?.lot===q?'#fbd21ab8':'#9dcc6f22';g.fill()
  }
  continue
 }
 let [a,b,c,d]=q.bounds,k='NESW'.indexOf(q.side),pts=[[a,b],[c,b],[c,d],[a,d]]
 let pp=[1,2,3,4].map(t=>pts[(t+k)%4])
 let thick=Math.max(1,scale*.37)
 if(sel?.lot===q){g.fillStyle='#fbd21ab8';g.fillRect(...screen([a,b]),(c-a)*scale,(d-b)*scale)}
 line(pp,'#152c2ada',thick+1.6,q.partial?[5,4]:[]);line(pp,sel?.lot===q?'#fbd21a':'#ffffda',thick,q.partial?[5,4]:[])
 }
 if(mode==='new'&&scale>1.3){
  // Mostrar los mismos pasos que admiten el paso de la bici, sin cerrar el perímetro.
  const ancho=Math.max(1.3,scale*.33)
  for(const {a,b} of setosEnPlano){
   line([a,b],'#16342bef',ancho+2.35)
   line([a,b],'#fff4c4',ancho,[ancho*1.29,ancho*1.99])
  }
 }
 for(let r of data.roads){
 let thick=Math.max(1.48,r.w*scale*.41),dash=r.surface==='dudoso'?[5+thick,4+thick]:[]
 const tramo=r.tierraDesde?r.p.slice(0,r.tierraDesde+1):r.p
 line(tramo,'#08222ed6',thick+1.75,dash)
 line(tramo,colors[r.surface],thick,dash)
 if(r.tierraDesde){
  const pt=[240.94,250.83]
  line([pt,r.p.at(-1)],colors.asfalto,thick)
  line([r.p[r.tierraDesde],pt],colors.tierra,thick)
 }
 }
 if(mode==='new'){
  let l=Math.min(5,Math.max(1.7,scale*.33))
  if(scale>1.3){
   for(const tramo of cierreAgua)line(tramo,'#074c48',Math.max(1.7,.45*scale))
   line(pasoAgua,'#08483f',Math.max(3,scale*1.14))
   line(pasoAgua,'#fff5b9',Math.max(1.9,.66*scale),[5,3])
  }
  for(let f of cercado){
   line(f,'#123b38',l+1.88)
   line(f,'#8fecac',l)
  }
  if(scale>3.1){
   for(let x of [230,239.8,242.61]){
    g.beginPath();g.arc(...screen([x,188.78]),3.1,0,7);g.fillStyle='#fffcde';g.fill()
   }
  }
 }
 if(sel?.road){
 let a=sel.road
 line(a.p,'#0a1a2b',a.w*scale*.74+7);line(a.p,'#fff',a.w*scale*.74+5);line(a.p,'#1a4fa3',Math.max(3,a.w*scale*.6))
 }
 g.globalAlpha=1
 if(level===13&&mode==='new'){
   for(const [u,v,W,D,color] of [[0,0,pista[2],pista[3],'#a54335bd'],[-8,0,11,23.77,'#317c65e5'],[8,0,11,23.77,'#317c65e5'],...calles.map(u=>[u,grava.v,grava.w,grava.d,'#ffd267de'])]){
    g.save();g.translate(...screen(campo(u,v)));g.rotate(pista[4]);g.scale(scale,scale)
    g.fillStyle=color;g.fillRect(-W/2,-D/2,W,D);g.strokeStyle='#fff4cc';g.lineWidth=1.6/scale;g.strokeRect(-W/2,-D/2,W,D)
    if(W===11){g.strokeRect(-4.115,-6.4,8.23,12.8);g.strokeRect(-4.115,-D/2,8.23,D);g.fillStyle='white';g.fillRect(-6.39,-.11,12.78,.22)}
    g.restore()
   }
 }
 if(level===12&&mode==='new'){
   const paseo=[[244.69,250.58],[244,246],[241.7,241],[239.31,234],vistaPizza,[237.66,219.16],[238.12,215.28],[241.42,214.99]]
   line(paseo,'#0e3640',7)
   line(paseo,'#ffec70',3.5)
   for(const paso of [paseo[0],vistaPizza,paseo[5],paseo[7]]){
    g.beginPath();g.arc(...screen(paso),4,0,Math.PI*2);g.fillStyle='#ff764c';g.fill();g.strokeStyle='#fffef0';g.lineWidth=1.6;g.stroke()
   }
 }
 if(sel?.ficha===0&&mode==='new'){
   for(const r of tramos)line(r,'#0e3640',6)
   for(const r of tramos)line(r,'#ffec70',3)
   for(const r of tramos){
     g.beginPath();g.arc(...screen(r[0]),5,0,Math.PI*2);g.fillStyle='#ff764c';g.fill();g.strokeStyle='#fffef0';g.lineWidth=2;g.stroke()
   }
 }
 if(mode==='new'&&scale>2.65){
  equiposPlano()
  for(const b of alojamientos){
   const u=b.ancho*.39,v=b.hasta-.47
   line([mundo(b,-u,v),mundo(b,u,v)],'#fff0ae',2.2)
   line([mundo(b,-.78,v+.22),mundo(b,0,v+1.12),mundo(b,.78,v+.22)],'#fff0ae',2.1)
  }
 }
 if(nombres){
 if(mode==='new'&&(scale>1.3||level===9))carteles=rotularCalles(g,(u,v)=>screen([u,v]),w,h,'900 15px Rotulo',sel?.calle)
 let shown=carteles.map(a=>[a.x,a.y,42])
 // Ni debajo de los mandos ni cortados por el borde
 const tapas=[...cv.parentElement.children].filter(o=>o!==cv&&o.offsetWidth).map(o=>[o.offsetLeft,o.offsetTop,o.offsetLeft+o.offsetWidth,o.offsetTop+o.offsetHeight])
 const verPaso=mode==='new'&&scale>1.8
 for(let [name,a,b] of verPaso?[['Duchas · acceso estimado',puertaAgua.x,puertaAgua.z],...sites]:sites){
  let [u,v]=screen([a,b])
  if(u<0||u>w||v<0||v>h)continue
  g.font='800 13.5px Rotulo';let m=g.measureText(name).width+36
  let c=u,r=v-21; if(name==='Fuente'){c-=24;r+=38}
  if(name.startsWith('Duchas')){c+=19;r-=20}
  if(name==='Recreativos y billar'){r-=9;c+=22}
  if(name==='Recepción'){c+=55;r-=11}
  if(name==='Animación'){c+=63;r=v}
  if(name==='Pizzería'){c+=58;r=v+28}
  if(name==='Locutorio')c-=30
  if(name==='Patio')c+=12
  if(name==='N5'&&carteles.length)continue
  if(name==='Parque'&&a===215&&carteles.length){c=u+10;r=v-44}
  const libre=(a,b,k)=>!tapas.some(([l,t,r,d])=>a+k/2>l&&a-k/2<r&&b+14>t&&b-14<d)&&!shown.some(([i,j,l])=>Math.abs(i-a)<(k+l)/2+4&&Math.abs(j-b)<28)
  c=Math.max(m/2+5,Math.min(w-m/2-5,c))
  let solo=false
  if(!libre(c,r,m)){if(!libre(u,v,24))continue;c=u;r=v;m=24;solo=true}
  shown.push([c,r,m])
  if(!solo){
   g.strokeStyle='#fdfcf5';g.lineWidth=2;g.beginPath();g.moveTo(u,v);g.lineTo(c,r);g.stroke()
   g.fillStyle='#fdfcf5';g.beginPath();g.arc(u,v,3.4,0,7);g.fill()
  }
  rotular(name,c-m/2,r-12,m,solo)
 }
 }
 }
 if(sel&&sel.ficha!==0&&mode!=='off'){
 const [u,v]=screen([sel.u,sel.v])
 for(const [r,c] of [[11,'#fff'],[8.4,'#1a4fa3'],[3.5,'#fbd21a']]){g.beginPath();g.arc(u,v,r,0,7);g.fillStyle=c;g.fill()}
 }
 const length=[1,2,5,10,20,50,100].reverse().find(a=>a*scale<w*.21&&a*scale<140)||1
 const X=w-82,L=length*scale
 g.fillStyle='#14171bd1';g.beginPath();g.roundRect(X-L-12,h-50,L+24,36,6);g.fill()
 g.strokeStyle='#fff';g.lineWidth=2;g.lineCap='butt';g.beginPath();g.moveTo(X-L,h-28);g.lineTo(X-L,h-21);g.lineTo(X,h-21);g.lineTo(X,h-28);g.stroke()
 g.textAlign='center';g.fillStyle='white';g.font='700 13px Letra';g.fillText(length+' m',X-L/2,h-32)
}
const ficha=({titulo,dato='',texto,nota='',ir,mas,fotos=[]})=>{
 const enlace=([p,t,destino],clase)=>`<a class="${clase}" href="La Ballena Alegre.html#${destino}" target="_blank" rel="noopener"><i>${picto(p)}</i><span>${t}</span></a>`
 const [relato,resto]=contarSitio(texto),hecho=[resto,nota].filter(Boolean).join(' ')
 $('detail').innerHTML=`<div class="letrero"><h3>${titulo}</h3><span>${dato}</span></div><div class="notas"><p>${relato}</p></div>
  <div class="row mapactions">${enlace(ir,'primary go')}${mas?enlace(mas,'cream go'):''}</div>
  ${fotos.length?`<div class="refs">${fotos.map(n=>`<a href="La Ballena Alegre.html#foto=${n}" target="_blank" rel="noopener" title="${photos.find(i=>i.n===n)?.description||''}">Foto ${n}</a>`).join('')}</div>`:''}
  ${hecho?`<div class="cuento"><details><summary><i>${picto('info')}</i>Cómo se ha reconstruido</summary><p>${hecho}</p></details></div>`:''}`
 for(const e of [$('detail'),$('detail').parentElement])e.scrollTop=0
}
function details(){
 marcar()
 if(mode==='new'&&sel?.unidad){
  const {tipo,key}=sel.unidad
  return ficha({titulo:['Caravana','Tienda de campaña','Caravana de los aseos','Autocaravana'][tipo],dato:'Acampada',ir:['entrar','Ir a esta entrada','acampada='+key],nota:'El mobiliario y la posición son aproximados.',
   texto:'El pico naranja marca la entrada. '+(tipo===1?'La lona se recoge al acercarte.':tipo===2?'Sube los dos peldaños junto a la puerta abierta.':'En el avance puedes sentarte. En el interior, gira la vista para ver la cocina y la cama.')})
 }
 const b=sel&&mode==='new'&&!sel.ficha&&!sel.calle&&alojamientoEn(sel.u,sel.v)
 if(b)return ficha({titulo:b.nombre,dato:{pinar:'Hacia el pinar',piscina:'Hacia las piscinas',pistas:'Junto a las pistas',levante:'En Levante'}[b.fila],ir:['bungalo','Ir a esta puerta','bungalo='+b.n],
  texto:'La marca clara de la cubierta indica hacia dónde mira el porche.',nota:'Las cubiertas se han situado sobre el vuelo de 2005. El modelo asignado a esta posición es una aproximación.'})
 if(sel?.calle){
  const {codigo,lugar,via}=sel.calle,extremo={N1:'Al salir del parque por el tobogán azul, el camino sube entre las caravanas.',N5:'Frente a la fuente, junto al cambio de asfalto a tierra.'}[codigo]
  return ficha({titulo:codigo+' · '+lugar,dato:names[current.roads.find(r=>r.id===via).surface],ir:['caminar','Entrar en '+codigo,'calle='+codigo],
   texto:extremo||'Una de las cinco calles entre la fuente y el parque.',nota:(extremo?'':'Se ha asignado este nombre al ramal siguiendo el orden que recuerda un campista. Su posición exacta sigue abierta. ')+'La tablilla y los huecos entre setos son aproximados.'})
 }
 if(sel?.ficha!=null){
  const [id,,,titulo,texto,fotos]=fichas[sel.ficha]
  return ficha({titulo,texto,fotos,ir:['caminar','Visitar','lugar='+id],nota:sel.ficha?'El interior y las medidas son estimaciones. Algunas fotos muestran módulos semejantes.':''})
 }
 if(!sel){
  const [id,titulo,texto,ir]=sectores[level]||sectores[0]
  return ficha({titulo,texto,ir:['caminar',ir,'lugar='+id]})
 }
 let {u,v,road,lot}=sel
 let titulo='',texto='',dato='',nota=''
 if(lot?.dentro){
  dato=lot.pinar?'Pinar':'Poniente'
  titulo=lot.calleN?'Parcela en la calle de '+lot.calleN:'Parcela junto a la avenida'
  texto='Se entra por el hueco '+(lot.side==='S'?'inferior':'superior')+' del dibujo.'
  nota='Los setos de la avenida se han reconstruido a partir del recuerdo de un campista. La posición de cada hueco es aproximada.'
  ;[u,v]=lot.dentro
 }else if(lot){
  const [A,B,C,D]=lot.bounds
  dato=lot.lev?'Levante':lot.pinar?'Pinar':'Poniente'
  titulo='Parcela de '+Math.round(C-A)+' × '+Math.round(D-B)+' m'
  texto='La entrada mira hacia '+({W:'la izquierda',E:'la derecha',N:'arriba',S:'abajo'})[lot.side]+' en el plano.'
  nota=(lot.pinar?'Bajo los pinos se han inferido los límites a partir de claros y avances.':'El hueco entre setos se ha interpretado a partir del vuelo y las fotos.')+(lot.partial?' La linde solo se lee en parte.':'')+' Se desconoce la numeración original.'
 }else if(road){
  dato=road.id+' · '+names[road.surface]
  titulo=road.name
  const calle=mode==='new'&&tramoConNombre(road.id,u,v)
  if(calle)titulo=calle+' · '+(calle==='N1'?'La cuesta del parque':road.name)
  texto='Unos '+road.w.toLocaleString('es')+' m de ancho.'
  nota=road.surfNote||road.note||'El material del camino es orientativo.'
 }else{titulo='Punto libre';texto='Por aquí también se puede caminar.'}
 const r=docs.filter(q=>q.eye&&q.n<193).map(q=>[q.n,Math.hypot(u-q.eye[0],v-q.eye[2])]).sort((a,b)=>a[1]-b[1])
 const fotos=lot?.cruce?[136,150,162,190]:[...new Set([...(road?.pics||[]),...r.filter(a=>a[1]<40).map(a=>a[0])])].slice(0,4)
 const memoria=Math.hypot(u-N5.x,v-N5.z)<7?'La tablilla N5 la recuerda un campista. La posición del poste se ha estimado.':Math.hypot(u-587,v-347)<13?'El parque junto al bar lo recuerda un campista. Distribución y orientación aproximadas.':''
 const origen=memoria||(lot?'Contorno interpretado con la vista aérea de 2005 y fotos de calle.':road?'Trazado estimado sobre el vuelo de julio de 2005. La sigla T identifica el dibujo de trabajo.':'')
 const esCuesta=road?.id==='T18'&&tramoConNombre(road.id,u,v)==='N1'&&mode==='new'&&!lot
 if(esCuesta){
  texto='Desde la salida junto al tobogán azul, la calle de tierra sube hacia las caravanas.'
  nota='El sentido lo recuerda un campista. El desnivel de 1,27 m en 52 m se ha estimado con cotas posteriores al cierre.'
 }else if(!lot?.dentro)nota=[nota,origen].filter(Boolean).join(' ')
 ficha({titulo,dato,texto,nota,fotos,ir:['caminar','Pasear aquí','paseo='+u.toFixed(2)+','+v.toFixed(2)],mas:esCuesta&&['parque','Salir del parque','cuesta']})
}
function elegirCalle(calle){
 const {x:u,z:v}=calle.placa
 sel={u,v,calle}
 draw();details()
}
function pick(u,v){
 if(mode==='new'&&scale>2.65&&u>235.6&&u<254.5&&v>385.33&&v<400.63){
  elegirFicha(fichas.findIndex(o=>o[0]===36));return
 }
 if(mode==='new'&&scale>2.65&&dentroBarPlaza(u,v)){elegirFicha(fichas.findIndex(o=>o[0]===47));return}
 const data=active()
 const lot=data.lots.find(l=>contiene(l,u,v))
 let nearest=Infinity,road=null
 if(!lot)for(let r of data.roads)for(let i=1;i<r.p.length;i++){
 let [a,b]=r.p[i-1],[c,d]=r.p[i],l=(c-a)**2+(d-b)**2
 let t=Math.max(0,Math.min(1,((u-a)*(c-a)+(v-b)*(d-b))/(l||1)))
 let dist=Math.hypot(u-a-(c-a)*t,v-b-(d-b)*t)
 if(dist<nearest&&dist<=r.w/2+5/scale){nearest=dist;road=r}
 }
 const unidad=mode==='new'&&scale>2.65&&camping.find(q=>{
  const x=u-q.x,z=v-q.z,t=z*q.c-x*q.s
  return Math.abs(x*q.c+z*q.s)<q.ancho&&t>=q.fondo&&t<=Math.max(q.frente,0)
 })
 sel={u,v,lot,road,unidad}
 draw();details()
}
function zoom(n,u=w/2,v=h/2){
 let old=scale;scale=Math.max(base,Math.min(44,old*n))
 x+=(u-w/2)*(1/old-1/scale);z+=(v-h/2)*(1/old-1/scale)
 if(scale===base){x=317;z=275}
 draw()
}
function switchMode(k){
 mode=k
 for(const j of ['new','old','off'])$(j).setAttribute('aria-pressed',String(k===j))
 $('mezcla').hidden=k==='off'
 listar()
 if(sel)pick(sel.u,sel.v)
 else{draw();marcar()}
}
// La lista: primero las calles con nombre, después los aseos y al final los trazados
const limpio=q=>q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
function listar(){
 const filas=[...(mode==='old'?[]:callesN.map(c=>[c.codigo,`<i class="via enye">${c.codigo}</i>`,c.lugar])),
  ...fichas.map((f,i)=>['f'+i,`<i>${picto(dibujoFicha[i])}</i>`,f[3]]),
  ...active().roads.map(r=>[r.id,`<i class="via" style="--c:${colors[r.surface]}">${r.id}</i>`,r.name])]
 $('streets').innerHTML=filas.map(([clave,i,n])=>`<button data-clave="${clave}">${i}<span>${n}</span></button>`).join('')
 for(const b of $('streets').children)b.onclick=()=>elegir(b.dataset.clave)
 filtrar()
}
function filtrar(){
 const q=limpio($('buscar').value);let n=0
 for(const b of $('streets').children)if(!(b.hidden=!limpio(b.textContent).includes(q)))n++
 $('cuantos').textContent=n
}
function marcar(){
 const clave=sel?.calle?.codigo||(sel?.ficha!=null?'f'+sel.ficha:sel?.road?.id)
 for(const b of $('streets').children){
  const si=b.dataset.clave===clave,caja=$('streets');b.classList.toggle('sel',si);b.setAttribute('aria-pressed',String(si))
  if(si&&!b.hidden&&(b.offsetTop-caja.offsetTop<caja.scrollTop||b.offsetTop-caja.offsetTop+b.offsetHeight>caja.scrollTop+caja.clientHeight))caja.scrollTop=b.offsetTop-caja.offsetTop-caja.clientHeight*.35
 }
 for(const b of $('zones').children)b.setAttribute('aria-pressed',String(!sel&&+b.dataset.zona===level))
}
function elegir(clave){
 if(clave[0]==='f')return elegirFicha(+clave.slice(1))
 const calle=callesN.find(c=>c.codigo===clave)
 if(calle){
  x=calle.placa.x-14;z=calle.placa.z;scale=Math.min(w/82,h/48)
  nombrar(true);return elegirCalle(calle)
 }
 if(mode==='off')switchMode('new')
 const a=active().roads.find(r=>r.id===clave)
 const xx=a.p.map(p=>p[0]),zz=a.p.map(p=>p[1]),X=Math.min(...xx),Z=Math.min(...zz),W=Math.max(...xx)-X,H=Math.max(...zz)-Z
 x=X+W/2;z=Z+H/2;scale=Math.min(w/(W+45),h/(H+44))
 const i=Math.floor(a.p.length/2),[u,v]=a.p[i],[r,s]=a.p[i-1]
 sel={road:a,u:(u+r)/2,v:(v+s)/2}
 draw();details()
}
function nombrar(si){nombres=si;$('labels').setAttribute('aria-pressed',String(si));draw()}
for(const id of ['new','old','off'])$(id).onclick=()=>switchMode(id)
$('labels').onclick=()=>nombrar(!nombres)
const mezclar=()=>{alpha=$('opacity').value/100;$('opacity').style.setProperty('--lleno',alpha*100+'%');draw()}
$('opacity').oninput=mezclar
$('plus').onclick=()=>zoom(1.45);$('minus').onclick=()=>zoom(.69);$('reset').onclick=()=>fit(0)
$('buscar').oninput=filtrar
$('buscar').onkeydown=e=>{
 if(e.key==='Escape'){$('buscar').value='';filtrar()}
 if(e.key==='Enter')[...$('streets').children].find(b=>!b.hidden)?.click()
}
for(const b of $('zones').children)b.onclick=()=>{const i=+b.dataset.zona;if(i>8&&i!==10){nombres=true;$('labels').setAttribute('aria-pressed','true');if(mode!=='new')switchMode('new')}fit(i)}
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)}
const dentro=()=>{x=Math.min(635,Math.max(3,x));z=Math.min(575,Math.max(-25,z))}
const dedos=new Map()
let pinza=null
const separacion=()=>{const [[a,b],[c,d]]=dedos.values();return [(a+c)/2,(b+d)/2,Math.max(1,Math.hypot(a-c,b-d))]}
cv.onpointerdown=e=>{
 if(dedos.size>1)return
 dedos.set(e.pointerId,[e.offsetX,e.offsetY]);cv.setPointerCapture(e.pointerId)
 down=dedos.size===1?[e.offsetX,e.offsetY,x,z]:null
 if(dedos.size===2){const [a,b,d]=separacion();pinza=[x+(a-w/2)/scale,z+(b-h/2)/scale,d,scale]}
}
cv.onpointermove=e=>{
 if(!dedos.has(e.pointerId))return
 dedos.set(e.pointerId,[e.offsetX,e.offsetY])
 if(pinza&&dedos.size===2){
  // El punto del plano que hay entre los dos dedos no se mueve de ahí
  const [a,b,d]=separacion()
  scale=Math.max(base,Math.min(44,pinza[3]*d/pinza[2]));x=pinza[0]-(a-w/2)/scale;z=pinza[1]-(b-h/2)/scale
 }else if(down){x=down[2]-(e.offsetX-down[0])/scale;z=down[3]-(e.offsetY-down[1])/scale}
 else return
 dentro();draw()
}
cv.onpointercancel=e=>{dedos.delete(e.pointerId);down=pinza=null}
cv.onpointerup=e=>{
 dedos.delete(e.pointerId);pinza=null
 if(down&&Math.hypot(down[0]-e.offsetX,down[1]-e.offsetY)<5){
  const u=x+(e.offsetX-w/2)/scale,v=z+(e.offsetY-h/2)/scale,placa=tablillaEn(carteles,e.offsetX,e.offsetY)
  if(placa)elegirCalle(placa)
  else if(u>12&&u<625&&v>-23&&v<577)pick(u,v)
 }
 down=null
}
im.onload=draw;im.src=$('vuelo').textContent;mezclar();nombrar(true);switchMode('new');resize()
if(location.hash==='#piscinas')fit(6)
if(location.hash==='#bungalos')fit(11)
if(location.hash==='#self')fit(10)
if(location.hash==='#pizzeria')fit(12)
if(location.hash==='#petanca')fit(13)
if(location.hash==='#n5')fit(2)
if(location.hash==='#calles')fit(9)
if(location.hash==='#entrada')fit(1)
document.fonts.ready.then(draw);window.onresize=resize
