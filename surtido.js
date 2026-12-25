// Coordenadas locales de los dos accesos y la sala de venta, delante de recepción.
const c=Math.cos(.04),s=Math.sin(.04)
export const mundoSuper=(x,z)=>[216+x*c-z*s,207.3+z*c+x*s]
export const localSuper=(x,z)=>[(x-216)*c+(z-207.3)*s,(z-207.3)*c-(x-216)*s]
export function dentroSuper(x,z){
 if(Math.abs(x-216)>12||Math.abs(z-207.3)>8)return false
 const [u,v]=localSuper(x,z)
 return Math.abs(u)<11.1&&Math.abs(v)<7.09
}
// Los sitios con su propio juego, aparte de las secciones de la lista: [nombre, dónde].
export const rincones={corte:['Charcutería'],torre:['La torre de latas'],cestas:['Las cestas'],bascula:['La báscula'],ballenita:['La ballenita']}
// Artículos y precios de juego en céntimos. La misma lista alimenta las
// etiquetas de los muebles, la cesta, la cinta de caja y el tique.
export const secciones={
 pan:['Panadería','Barres i pastes',-6.46,-3.62],
 fruta:['Fruta','Fruita del dia',-6.44,1.98],
 bebida:['Bebidas','Begudes fredes',-6.64,4.87],
 desayuno:['Despensa','Queviures',-.91,-3.49],
 costa:['Playa','Platja',8.22,5.02],
 helado:['Helados','Gelats',-.91,2.32],
}
export const articulos=[
 ['Barra de pan',55,'pan','barra','#da8b32'],['Cruasán',75,'pan','luna','#c0712e'],
 ['Melocotón',35,'fruta','fruta','#fa893c'],['Sandía',80,'fruta','sandia','#ea4c3e'],
 ['Agua',50,'bebida','agua','#52c4dd'],['Zumo de naranja',95,'bebida','zumo','#ffad25'],
 ['Galletas',120,'desayuno','galletas','#cc5835'],['Cacao',145,'desayuno','cacao','#9f5435'],
 ['Pala y cubo',235,'costa','cubo','#00aba9'],['Pelota de playa',190,'costa','pelota','#ec6148'],
 ['Polo de naranja',65,'helado','polo','#ff832a'],['Cucurucho',110,'helado','cono','#e08469'],
 ['Ensaimada',130,'pan','ensaimada','#e3a14d'],['Plátanos',90,'fruta','platanos','#ffd42e'],
 ['Limonada',85,'bebida','limonada','#cfe85a'],['Patatas fritas',100,'desayuno','patatas','#fbd21a'],
 ['Flotador',320,'costa','rosco','#1f8fd0'],['Tarrina de fresa',125,'helado','tarrina','#ff8fb0'],
 // Sin dibujo en la lámina de objetos: su retrato se hace con la propia malla (super/retratos.js).
 ['Pan de payés',160,'pan','','#a9652c'],['Magdalenas',140,'pan','','#d99a48'],['Palmera de chocolate',95,'pan','','#5a2f1a'],
 ['Cerezas',150,'fruta','','#a5162c'],['Naranjas',130,'fruta','','#ff8f1c'],['Melón',170,'fruta','','#8fa844'],
 ['Refresco de cola',60,'bebida','','#c9141d'],['Horchata',130,'bebida','','#f4ead2'],['Batido de cacao',75,'bebida','','#6b3a1e'],
 ['Leche',75,'desayuno','','#2f93d6'],['Aros de miel',210,'desayuno','','#1f8fd0'],['Crema de avellanas',165,'desayuno','','#5a2c14'],
 ['Gafas de agua',340,'costa','','#ffcf2a'],['Crema del sol',480,'costa','','#f07c1c'],['Palas de playa',360,'costa','','#e6b877'],
 ['Polo flash',25,'helado','','#2f9fe0'],['Bombón helado',120,'helado','','#43200f'],['Sándwich de nata',90,'helado','','#4a2412'],
 ['Jamón york',120,'corte','','#eea39c'],['Queso',140,'corte','','#f7cf6a'],['Mortadela',95,'corte','','#e9a592'],
 ['Caramelo de palo',20,'dulce','','#df3327'],['Chicles',30,'dulce','','#ff5fa2'],
 ['Tomate en lata',45,'torre','','#d8342a']
].map(([nombre,precio,seccion,forma,tinta],id)=>({nombre,precio,seccion,forma,tinta,id}))
export const dinero=n=>(n/100).toFixed(2).replace('.',',')+' €'
export const recados=[['El desayuno de N5',0,2,5],['Una tarde de playa',4,8,10],['La merienda de Mar',1,3,6]]
export function leerCompra(datos){
 const ids=v=>Array.isArray(v)?[...new Set(v.filter(i=>Number.isInteger(i)&&i>=0&&i<articulos.length))].slice(0,6):[]
 return {...(datos?.polo===true?{polo:true}:{}),cesta:ids(datos?.cesta),ultimo:ids(datos?.ultimo),sellos:Number.isInteger(datos?.sellos)?datos.sellos&7:0}
}

// Recuerdos pequeños del súper: el color de la cesta, cuántas veces se ha venido, la torre por los suelos y lo que se dejó escrito.
export function leerSuper(o){const n=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:undefined,q=o&&typeof o==='object'&&!Array.isArray(o)?o:{},s={};for(const [k,a,b] of [['cesta',0,3],['veces',0,9999],['torre',0,2],['corte',0,9999],['lonja',0,2],['pegas',0,6],['ballenita',0,9999],['cuscurro',0,999]]){const v=n(q[k],a,b);if(v!==undefined)s[k]=v}return s}
