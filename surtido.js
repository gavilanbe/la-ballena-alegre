// Coordenadas locales de los dos accesos y la sala de venta, delante de recepción.
const c=Math.cos(.04),s=Math.sin(.04)
export const mundoSuper=(x,z)=>[216+x*c-z*s,207.3+z*c+x*s]
export const localSuper=(x,z)=>[(x-216)*c+(z-207.3)*s,(z-207.3)*c-(x-216)*s]
export function dentroSuper(x,z){
 if(Math.abs(x-216)>12||Math.abs(z-207.3)>8)return false
 const [u,v]=localSuper(x,z)
 return Math.abs(u)<11.1&&Math.abs(v)<7.09
}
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
 ['Flotador',320,'costa','rosco','#1f8fd0'],['Tarrina de fresa',125,'helado','tarrina','#ff8fb0']
].map(([nombre,precio,seccion,forma,tinta],id)=>({nombre,precio,seccion,forma,tinta,id}))
export const dinero=n=>(n/100).toFixed(2).replace('.',',')+' €'
export const recados=[['El desayuno de N5',0,2,5],['Una tarde de playa',4,8,10],['La merienda de Mar',1,3,6]]
export function leerCompra(datos){
 const ids=v=>Array.isArray(v)?[...new Set(v.filter(i=>Number.isInteger(i)&&i>=0&&i<articulos.length))].slice(0,6):[]
 return {...(datos?.polo===true?{polo:true}:{}),cesta:ids(datos?.cesta),ultimo:ids(datos?.ultimo),sellos:Number.isInteger(datos?.sellos)?datos.sellos&7:0}
}
