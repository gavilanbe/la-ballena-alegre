// Quién juega: nombre y aspecto. Sin aspecto propio, es Anahí tal como está esculpida.
export const aspecto={look:null,nombre:'Anahí',version:0}
export const limpiarNombre=s=>String(s||'').replace(/[^\p{L}\p{M}\p{N} '’·-]/gu,'').replace(/\s+/g,' ').trimStart().slice(0,12)
export function ponerAspecto(look,nombre){aspecto.look=look||null;aspecto.nombre=limpiarNombre(nombre).trim()||'Anahí';aspecto.version++}
export const PIELES=[0xffd0ae,0xf9bd96,0xf3a67a,0xe39a68,0xcf8252,0xb86f45,0x9a5a3a,0x744632,0x583326]
export const CABELLOS=[0x211a20,0x3a2622,0x5a3626,0x7c4a2a,0xa86a35,0xe2a94a,0xf2ca78,0xb0512a,0xd8472c,0xd8d2c8,0xe77fa6,0x8a63c4,0x3f8fc9,0x3da588]
export const IRIS=[0x4a2716,0x7a4520,0xa9702c,0x4f7d46,0x2f7391,0x5f7d88,0x7a5aa8]
export const TELAS=[0xfff6e4,0xf6c23a,0xf2803a,0xe5503c,0xf08fa8,0xaa70c7,0x5a4a9c,0x2b62b0,0x2f9fc4,0x23a39a,0x6fae45,0x2d6b4a,0x8a5638,0x2a3350]
export const PEINADOS=['melena','melenita','ondas','lisa','greña','coleta','monyo','monyitos','coletas','trenzas','rizos','afro','rastas','revuelto','raya','tupe','erizo','tazon','cresta','rapado','calvo']
export const ARRIBA=['camiseta','blusa','camisa','tirantes','vestido','peto']
export const ABAJO=['corto','bermuda','largo','falda']
export const PIES=['bambas','sandalias','chanclas']
export const CABEZA=['','gorra','gorraR','visera','felpa','pescador','paja','flor']
export const DIBUJOS=[0,1,2,3,4,5,6,7,9,10]
// La cara se hace por partes. Cada opción es una ficha: `c` son los rasgos que dibuja
// rostro.js y `f` cuánto se deforma la cara esculpida (molde.js). Añadir una es otra línea.
export const FORMAS=[{},{f:{moflete:.016,barbilla:-.008,mandibula:.015}},{f:{barbilla:.014,mandibula:-.085,moflete:-.004}},{f:{mandibula:.075,barbilla:.010,moflete:-.002}},{f:{mandibula:-.120,barbilla:.006,moflete:.008}},{f:{moflete:.020,mandibula:.060,papada:.010}}]
export const MIRADAS=[{c:{alto:1.04,pestana:1}},{c:{alto:1.20,pestana:1.25},f:{ojoEsc:.11,ojoY:-.001}},{c:{alto:1.14,ancho:.86,pestana:.30}},{c:{alto:1.10,parpado:.30,pestana:.8},f:{ojoGiro:-.03}},{c:{alto:.98,pestana:1.45},f:{ojoGiro:.12,ojoEsc:.03}},{c:{alto:1.10,pestana:.6},f:{ojoGiro:-.13}},{c:{alto:1.26,ancho:.92,pestana:.10},f:{ojoX:-.006}},{c:{alto:.82,ancho:1.05,pestana:.9},f:{ojoX:.004,ojoGiro:.05}}]
export const CEJAS=[{c:{ceja:.95}},{c:{ceja:.60,cejaArco:1.25,cejaY:.003}},{c:{ceja:1.45}},{c:{ceja:1.20,cejaArco:.45,cejaGiro:.003}},{c:{ceja:.90,cejaArco:1.75,cejaY:.007}},{c:{ceja:1.05,cejaGiro:-.010,cejaY:.003}},{c:{ceja:1.90,cejaArco:.70}},{c:{ceja:.34}}]
export const NARICES=[{},{f:{nariz:-.30,narizZ:-.006,narizY:.003}},{f:{narizY:.010,narizZ:.007,nariz:-.06,puente:-.003}},{f:{nariz:.45,narizZ:.002,narizY:-.001}},{f:{nariz:.05,narizZ:.012,puente:.008,narizY:-.004}},{f:{nariz:.80,narizZ:.012,narizY:-.002}}]
export const BOCAS=[{},{c:{boca:.76,labio:1.1}},{c:{boca:1.20,labio:.9,comisura:.001}},{c:{labio:1.45}},{c:{boca:.94,labio:.60}},{c:{boca:1.08,labio:.95,comisura:.0055}}]
export const OREJAS=[{},{f:{orejas:.22}},{f:{orejas:.45}}]
export const VOCES=4
const PARTES={forma:FORMAS,mirada:MIRADAS,cejas:CEJAS,nariz:NARICES,boca:BOCAS,orejas:OREJAS}
export function rasgosDe(l){
 const cara={mella:l.mella?1:0},forma={}
 for(const n in PARTES){const o=PARTES[n][l[n]||0]||{};Object.assign(cara,o.c);for(const k in o.f)forma[k]=(forma[k]||0)+o.f[k]}
 return {cara,forma}
}
export const TALLAS=[{ancho:.95,grueso:.95},{ancho:1,grueso:1},{ancho:1.055,grueso:1.10}]
export const NOMBRES=['Vera','Bruno','Candela','Hugo','Gala','Izan','Luna','Mateo','Olivia','Unai','Zoe','Joel','Aroa','Dídac','Nerea','Pep']
export const BASE={talla:1,caracter:0,voz:0,forma:0,mirada:0,cejas:0,nariz:0,boca:0,orejas:0,piel:0xf3a67a,ojos:0x4a2716,pecas:0,pelo:{estilo:'melena',color:0x3a2622},arriba:{tipo:'camiseta',colores:[0xfff6e4,0xe5503c],dibujo:1},abajo:{tipo:'corto',colores:[0x23a39a,0xfff6e4],dibujo:0},pies:{tipo:'bambas',colores:[0xe5503c,0xf6c23a]},cabeza:null}
export const copia=x=>JSON.parse(JSON.stringify(x))
export function alAzar(azar=Math.random){
 const de=a=>a[Math.floor(azar()*a.length)],par=()=>{const a=de(TELAS);let b;do b=de(TELAS);while(b===a);return [a,b]},si=p=>azar()<p
 const [a,b]=par(),pelo=de(PEINADOS.slice(0,-1)),c=de(CABEZA.slice(1))
 const i=(lista,p)=>si(p)?1+Math.floor(azar()*(lista.length-1)):0
 // Dos colores que se repiten de arriba abajo: así cualquier tirada sale conjuntada.
 return {talla:de([0,1,1,2]),caracter:Math.floor(azar()*6),voz:Math.floor(azar()*VOCES),forma:i(FORMAS,.75),mirada:Math.floor(azar()*MIRADAS.length),cejas:i(CEJAS.slice(0,-1),.7),nariz:i(NARICES,.75),boca:i(BOCAS,.7),orejas:de([0,0,0,1,1,2]),piel:de(PIELES),ojos:de(IRIS),
  pecas:si(.32)?1:0,mella:si(.22)?1:0,lunar:si(.12)?de([1,2]):0,tirita:si(.14)?de([1,2]):0,crema:si(.10)?1:0,quemado:si(.08)?1:0,
  pelo:{estilo:pelo,color:si(.82)?de(CABELLOS.slice(0,9)):de(CABELLOS.slice(9))},gafas:si(.16)?'gafas':si(.08)?'gafasol':'',montura:de([0x273b5f,0xa8452e,0x3a3436]),
  arriba:{tipo:de(ARRIBA),colores:[a,b],dibujo:de([0,...DIBUJOS])},abajo:{tipo:de(ABAJO),colores:[si(.6)?b:de(TELAS.slice(6)),a],dibujo:si(.3)?de(DIBUJOS):0},pies:{tipo:de(PIES),colores:[si(.5)?b:de(TELAS),a]},cabeza:si(.35)?{tipo:c,colores:[b,a]}:null}
}
// Lo que el juego se pone encima: bañador al agua, blusa y sombrero del armario.
export function vestuario(l,{agua=false,blusa=false,sombrero=true}={}){
 const r={...l,...rasgosDe(l),goma:l.arriba.colores.slice().reverse(),mas:[]}
 if(l.arriba.tipo==='peto'){r.arriba={...l.arriba,tipo:'camisetaP'};r.mas=[{tipo:'peto'}]}
 if(agua){
  const largo=['blusa','vestido','tirantes'].includes(l.arriba.tipo)
  r.arriba={...l.arriba,tipo:largo?'entero':'tirantes'};r.abajo=largo?null:{tipo:'corto',colores:l.abajo.colores,dibujo:l.abajo.dibujo||4};r.pies=null;r.cabeza=null;r.mas=[];r.gafas='';r.crema=l.crema||0
 }else{
  if(blusa){r.arriba={tipo:'blusa',colores:[0xfff6e4,l.arriba.colores[0]===0xfff6e4?l.arriba.colores[1]:l.arriba.colores[0]],dibujo:0};r.mas=[]}
  r.cabeza=sombrero?l.cabeza||{tipo:'paja',colores:[0xf0c060,l.arriba.colores[0]]}:null
 }
 return r
}
