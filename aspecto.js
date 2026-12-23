// Quién juega: nombre y aspecto. Sin aspecto propio, es Anahí tal como está esculpida.
export const aspecto={look:null,nombre:'Anahí',version:0}
export const limpiarNombre=s=>String(s||'').replace(/[^\p{L}\p{M}\p{N} '’·-]/gu,'').replace(/\s+/g,' ').trimStart().slice(0,12)
export function ponerAspecto(look,nombre){aspecto.look=look||null;aspecto.nombre=limpiarNombre(nombre).trim()||'Anahí';aspecto.version++}
export const PIELES=[0xffd0ae,0xf9bd96,0xf3a67a,0xe39a68,0xcf8252,0xb86f45,0x9a5a3a,0x744632,0x583326]
export const CABELLOS=[0x211a20,0x3a2622,0x5a3626,0x7c4a2a,0xa86a35,0xe2a94a,0xf2ca78,0xb0512a,0xd8472c,0xd8d2c8,0xe77fa6,0x8a63c4,0x3f8fc9,0x3da588]
export const IRIS=[0x4a2716,0x7a4520,0xa9702c,0x4f7d46,0x2f7391,0x5f7d88,0x7a5aa8]
export const TELAS=[0xfff6e4,0xf6c23a,0xf2803a,0xe5503c,0xf08fa8,0xaa70c7,0x5a4a9c,0x2b62b0,0x2f9fc4,0x23a39a,0x6fae45,0x2d6b4a,0x8a5638,0x2a3350]
export const PEINADOS=['melena','melenita','ondas','coleta','monyo','monyitos','trenzas','rizos','afro','revuelto','raya','tupe','calvo']
export const ARRIBA=['camiseta','blusa','camisa','tirantes','vestido','peto']
export const ABAJO=['corto','bermuda','largo','falda']
export const PIES=['bambas','sandalias','chanclas']
export const CABEZA=['','gorra','visera','pescador','paja','flor']
export const DIBUJOS=[0,1,2,3,4,5,6,7,9,10]
export const MIRADAS=[{alto:1.04,ceja:.95,pestana:1.0},{alto:1.16,ceja:.75,pestana:1.25},{alto:.90,ceja:1.25,pestana:.35},{alto:1.0,ceja:1.55,pestana:.55}]
export const TALLAS=[{ancho:.95,grueso:.95},{ancho:1,grueso:1},{ancho:1.055,grueso:1.10}]
export const NOMBRES=['Vera','Bruno','Candela','Hugo','Gala','Izan','Luna','Mateo','Olivia','Unai','Zoe','Joel','Aroa','Dídac','Nerea','Pep']
export const BASE={talla:1,mirada:0,piel:0xf3a67a,ojos:0x4a2716,pecas:0,pelo:{estilo:'melena',color:0x3a2622},arriba:{tipo:'camiseta',colores:[0xfff6e4,0xe5503c],dibujo:1},abajo:{tipo:'corto',colores:[0x23a39a,0xfff6e4],dibujo:0},pies:{tipo:'bambas',colores:[0xe5503c,0xf6c23a]},cabeza:null}
export const copia=x=>JSON.parse(JSON.stringify(x))
export function alAzar(azar=Math.random){
 const de=a=>a[Math.floor(azar()*a.length)],par=()=>{const a=de(TELAS);let b;do b=de(TELAS);while(b===a);return [a,b]},si=p=>azar()<p
 const [a,b]=par(),pelo=de(PEINADOS.slice(0,-1)),c=de(CABEZA.slice(1))
 // Dos colores que se repiten de arriba abajo: así cualquier tirada sale conjuntada.
 return {talla:de([0,1,1,2]),mirada:de([0,1,2,3]),piel:de(PIELES),ojos:de(IRIS),pecas:si(.35)?1:0,pelo:{estilo:pelo,color:si(.82)?de(CABELLOS.slice(0,9)):de(CABELLOS.slice(9))},gafas:si(.16)?'gafas':si(.08)?'gafasol':'',montura:de([0x273b5f,0xa8452e,0x3a3436]),
  arriba:{tipo:de(ARRIBA),colores:[a,b],dibujo:de([0,...DIBUJOS])},abajo:{tipo:de(ABAJO),colores:[si(.6)?b:de(TELAS.slice(6)),a],dibujo:si(.3)?de(DIBUJOS):0},pies:{tipo:de(PIES),colores:[si(.5)?b:de(TELAS),a]},cabeza:si(.35)?{tipo:c,colores:[b,a]}:null}
}
// Lo que el juego se pone encima: bañador al agua, blusa y sombrero del armario.
export function vestuario(l,{agua=false,blusa=false,sombrero=true}={}){
 const r={...l,cara:MIRADAS[l.mirada||0],goma:l.arriba.colores.slice().reverse(),mas:[]}
 if(l.arriba.tipo==='peto'){r.arriba={...l.arriba,tipo:'camiseta'};r.mas=[{tipo:'peto'}]}
 if(agua){
  const largo=['blusa','vestido','tirantes'].includes(l.arriba.tipo)
  r.arriba={...l.arriba,tipo:largo?'entero':'tirantes'};r.abajo=largo?null:{tipo:'corto',colores:l.abajo.colores,dibujo:l.abajo.dibujo||4};r.pies=null;r.cabeza=null;r.mas=[];r.gafas=''
 }else{
  if(blusa){r.arriba={tipo:'blusa',colores:[0xfff6e4,l.arriba.colores[0]===0xfff6e4?l.arriba.colores[1]:l.arriba.colores[0]],dibujo:0};r.mas=[]}
  r.cabeza=sombrero?l.cabeza||{tipo:'paja',colores:[0xf0c060,l.arriba.colores[0]]}:null
 }
 return r
}
