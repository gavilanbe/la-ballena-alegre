// Quién es quién en el camping: 24 veraneantes con su ropa, su pelo y su cara.
// medidas: proporciones sobre el cuerpo de Anahí. alto: metros hasta la coronilla.
import {proporciones} from './persona.js'
const T={porcelana:0xffc8a4,clara:0xf6b288,dorada:0xf0a06f,morena:0xcf8252,canela:0xa8653f,cafe:0x744632}
const C={negro:0x211a20,castano:0x4a2d22,avellana:0x7c4a2a,cobre:0xb0512a,rubio:0xe2a94a,pajizo:0xf2ca78,cano:0xd8d2c8,gris:0x99928c}
const O={miel:0x7a4520,cafe:0x4a2716,verde:0x4f7d46,mar:0x2f7391,gris:0x5f7d88}
const nena=(o={})=>({pierna:.90,tronco:.95,brazo:.94,cabeza:1.02,ancho:.96,...o})
const joven=(o={})=>({pierna:1.12,tronco:1.05,brazo:1.09,cabeza:.86,ancho:1.02,...o})
const mayor=(o={})=>({pierna:1.16,tronco:1.10,brazo:1.14,cabeza:.815,ancho:1.10,grueso:1.05,...o})
export const VECINOS=[
 {// Pau
  alto:1.20,medidas:nena(),piel:T.clara,ojos:O.miel,pecas:.9,pelo:{estilo:'revuelto',color:C.avellana},cabeza:{tipo:'gorra',colores:[0x2faeae,0xfff3d9]},arriba:{tipo:'camiseta',colores:[0xfff3d9,0x2faeae],dibujo:1},abajo:{tipo:'corto',colores:[0x273b5f,0xffc552]},pies:{tipo:'bambas',colores:[0x2faeae,0xffbd3c]},mas:[{tipo:'rinonera',colores:[0xffbd3c,0x273b5f]}],cara:{alto:1.06,boca:1.05}},
 {// Noa
  alto:1.60,medidas:joven({ancho:.96}),piel:T.canela,ojos:O.cafe,pelo:{estilo:'afro',color:C.negro},arriba:{tipo:'tirantes',colores:[0xff644a,0xffbd3c],dibujo:9},abajo:{tipo:'corto',colores:[0x236b80,0xfff3d9],dibujo:8},pies:{tipo:'sandalias',colores:[0xffbd3c,0x884a37]},mas:[{tipo:'mochila',colores:[0x236b80,0xffbd3c]}],cara:{pestana:1.2,ceja:.9,boca:1.08,labio:1.35}},
 {// Dani
  alto:1.68,medidas:mayor(),piel:T.dorada,ojos:O.cafe,pelo:{estilo:'raya',color:C.castano},barba:1,cabeza:{tipo:'pescador',colores:[0xffedde,0x9a4933]},arriba:{tipo:'camisa',colores:[0xf2a83a,0xfff3d9],dibujo:4},abajo:{tipo:'bermuda',colores:[0x9a4933,0xffedde]},pies:{tipo:'chanclas',colores:[0x9a4933,0xffedde]},cara:{ceja:1.35,alto:.86,pestana:.2,boca:1.06}},
 {// Àlex
  alto:1.62,medidas:joven({ancho:1.05}),piel:T.clara,ojos:O.mar,pelo:{estilo:'coleta',color:C.pajizo},goma:[0x53649e,0xf18543],gafas:'gafas',montura:0x273b5f,arriba:{tipo:'camisa',colores:[0x53649e,0xffec9c],dibujo:7},abajo:{tipo:'bermuda',colores:[0xf18543,0xffec9c]},pies:{tipo:'bambas',colores:[0x53649e,0xf18543]},cara:{ceja:1.05,alto:.95,pestana:.5}},
 {// Iris
  alto:1.16,medidas:nena(),piel:T.porcelana,ojos:O.verde,pecas:1,pelo:{estilo:'trenzas',color:C.cobre},goma:[0x277c7e,0xffd35a],arriba:{tipo:'vestido',colores:[0xe9707a,0xffe6be],dibujo:5},pies:{tipo:'bambas',colores:[0x277c7e,0xffe6be]},cara:{alto:1.12,ceja:.8,pestana:1.15}},
 {// Martí
  alto:1.70,medidas:mayor({ancho:1.06}),piel:T.morena,ojos:O.miel,pelo:{estilo:'tupe',color:C.negro},cabeza:{tipo:'visera',colores:[0x663950,0xfff3d9]},arriba:{tipo:'camiseta',colores:[0xfb926b,0x663950],dibujo:2},abajo:{tipo:'bermuda',colores:[0x663950,0xfff3d9],dibujo:2},pies:{tipo:'bambas',colores:[0x663950,0xfb926b]},mas:[{tipo:'mochila',colores:[0x663950,0xfb926b]}],cara:{ceja:1.3,alto:.90,pestana:.3}},
 {// Laia
  alto:1.63,medidas:joven({ancho:.97}),piel:T.dorada,ojos:O.verde,pelo:{estilo:'ondas',color:C.avellana},arriba:{tipo:'blusa',colores:[0xfff4d2,0x35866a]},abajo:{tipo:'falda',colores:[0x3f9f7e,0xfff4d2],dibujo:4},pies:{tipo:'sandalias',colores:[0x354d5e]},cabeza:{tipo:'flor',colores:[0xfff4d2,0xffb13b]},cara:{pestana:1.25,ceja:.8,labio:1.2}},
 {// Pol
  alto:1.22,medidas:nena({ancho:.98}),piel:T.cafe,ojos:O.cafe,pelo:{estilo:'rizos',color:C.negro},arriba:{tipo:'tirantes',colores:[0xe16868,0xfff3d9],dibujo:1},abajo:{tipo:'bermuda',colores:[0x3e668c,0xffd35a],dibujo:4},pies:{tipo:'chanclas',colores:[0xffd35a,0x3e668c]},cara:{alto:1.05,ceja:1.05,labio:1.3}},
 {// Nora
  alto:1.61,medidas:joven({ancho:1.0}),piel:T.porcelana,ojos:O.gris,pelo:{estilo:'melenita',color:C.castano},gafas:'gafas',montura:0xa8452e,cabeza:{tipo:'paja',colores:[0xf0bd62,0x2b83b2]},arriba:{tipo:'vestido',colores:[0x2b83b2,0xffcf5a],dibujo:4},pies:{tipo:'sandalias',colores:[0xffbd3c]},cara:{pestana:1.0,ceja:.85}},
 {// Jan
  alto:1.27,medidas:nena({pierna:.98,cabeza:.98}),piel:T.dorada,ojos:O.miel,pecas:.6,pelo:{estilo:'coleta',color:C.cobre},goma:[0xfad283,0x986ebc],arriba:{tipo:'camiseta',colores:[0x986ebc,0xfad283],dibujo:6},abajo:{tipo:'corto',colores:[0x503955,0xfad283]},pies:{tipo:'bambas',colores:[0xfad283,0x986ebc]},mas:[{tipo:'rinonera',colores:[0xfad283,0x503955]}],cara:{alto:1.05,ceja:1.1,pestana:.5,boca:1.1}},
 {// Núria, la del ping-pong y las carreras
  alto:1.66,medidas:joven({ancho:1.0,pierna:1.18}),piel:T.morena,ojos:O.cafe,pelo:{estilo:'coleta',color:C.negro},cabeza:{tipo:'visera',colores:[0xf57b42,0xfffdf3]},arriba:{tipo:'tirantes',colores:[0xf57b42,0xfffdf3],dibujo:10},abajo:{tipo:'corto',colores:[0x233d61,0xf57b42],dibujo:2},pies:{tipo:'bambas',colores:[0xf57b42,0xfffdf3]},cara:{alto:.95,ceja:1.05,pestana:.8}},
 {// Mireia
  alto:1.62,medidas:mayor({ancho:1.05,grueso:1.10,cabeza:.84}),piel:T.clara,ojos:O.mar,pelo:{estilo:'ondas',color:C.pajizo},gafas:'gafasol',montura:0x23575f,lente:0x173c44,arriba:{tipo:'vestido',colores:[0x68b8ce,0xfffdf3],dibujo:1},pies:{tipo:'chanclas',colores:[0xfffdf3,0x23575f]},cara:{labio:1.25,ceja:.8}},
 {// Leo
  alto:1.71,medidas:mayor({ancho:1.16,grueso:1.15}),piel:T.canela,ojos:O.miel,pelo:{estilo:'calvo',color:C.negro},barba:1,cabeza:{tipo:'pescador',colores:[0x147a91,0xffc442]},arriba:{tipo:'camiseta',colores:[0xffc442,0x147a91],dibujo:2},abajo:{tipo:'bermuda',colores:[0x215474,0xffc442],dibujo:4},pies:{tipo:'chanclas',colores:[0x147a91,0xffc442]},cara:{ceja:1.4,alto:.86,pestana:.2,boca:1.1}},
 {// Cesc
  alto:1.24,medidas:nena({pierna:.94}),piel:T.clara,ojos:O.mar,pecas:.5,pelo:{estilo:'revuelto',color:C.rubio},cabeza:{tipo:'gorra',colores:[0xffbd3c,0x38afa9]},arriba:{tipo:'camiseta',colores:[0x38afa9,0xffbd3c],dibujo:9},abajo:{tipo:'corto',colores:[0x3c526f,0xffbd3c],dibujo:8},pies:{tipo:'bambas',colores:[0xe9645d,0xfffdf3]},mas:[{tipo:'mochila',colores:[0xe9645d,0xffbd3c]}],cara:{alto:1.05}},
 {// Ada
  alto:1.60,medidas:joven({ancho:1.02}),piel:T.cafe,ojos:O.cafe,pelo:{estilo:'monyo',color:C.negro},goma:[0xe9645d,0xffd35a],arriba:{tipo:'camisa',colores:[0xe9645d,0xfffdf3],dibujo:5},abajo:{tipo:'largo',colores:[0x3f6288,0xfffdf3],dibujo:8},pies:{tipo:'bambas',colores:[0xfffdf3,0xe9645d]},cara:{pestana:1.2,ceja:.95,labio:1.4}},
 {// Biel, el abuelo
  alto:1.60,medidas:mayor({tronco:1.08,pierna:1.06,cabeza:.85,grueso:1.18}),piel:T.clara,ojos:O.gris,edad:1,pelo:{estilo:'canas',color:C.cano},bigote:1,gafas:'gafas',montura:0x5b3a2c,cabeza:{tipo:'paja',colores:[0xf0d08a,0x268b8b]},arriba:{tipo:'camisa',colores:[0xf8e4ba,0x268b8b],dibujo:3},abajo:{tipo:'largo',colores:[0x735343,0xf8e4ba]},pies:{tipo:'sandalias',colores:[0x735343]},cara:{ceja:1.35,alto:.84,pestana:.1}},
 {// Alba, la abuela
  alto:1.52,medidas:mayor({tronco:1.03,pierna:1.0,cabeza:.88,ancho:1.04,grueso:1.14}),piel:T.dorada,ojos:O.miel,edad:.9,pelo:{estilo:'monyo',color:C.gris},goma:[0x3175ad,0xfff3d9],gafas:'gafas',montura:0x3175ad,arriba:{tipo:'blusa',colores:[0xf6f4e2,0x3175ad]},abajo:{tipo:'falda',colores:[0x3f6fa0,0xf0f0d7],dibujo:5},pies:{tipo:'sandalias',colores:[0x273b5f]},cara:{ceja:.8,alto:.88,labio:1.1,pestana:.6}},
 {// Teo
  alto:1.20,medidas:nena(),piel:T.morena,ojos:O.cafe,pelo:{estilo:'revuelto',color:C.negro},abajo:{tipo:'corto',colores:[0xf38f41,0xfff3d9],dibujo:1},cara:{alto:1.05}},
 {// Nil
  alto:1.66,medidas:mayor({ancho:1.10}),piel:T.dorada,ojos:O.verde,pelo:{estilo:'raya',color:C.rubio},abajo:{tipo:'bermuda',colores:[0x298caa,0xace5d7],dibujo:4},cara:{ceja:1.2,alto:.90,pestana:.3}},
 {// Elsa
  alto:1.61,medidas:joven(),piel:T.porcelana,ojos:O.mar,pecas:.7,pelo:{estilo:'monyo',color:C.cobre},goma:[0xfffdf3,0xff6964],arriba:{tipo:'entero',colores:[0xff6964,0xfffdf3],dibujo:2},cara:{pestana:1.1,ceja:.8}},
 {// Aina
  alto:1.63,medidas:mayor({ancho:.98,cabeza:.84}),piel:T.canela,ojos:O.miel,pelo:{estilo:'ondas',color:C.castano},cabeza:{tipo:'flor',colores:[0xf8bec8,0xffc552]},arriba:{tipo:'tirantes',colores:[0x8160a7,0xf8bec8],dibujo:6},abajo:{tipo:'falda',colores:[0x384365,0xf8bec8]},pies:{tipo:'chanclas',colores:[0xf8bec8,0x8160a7]},cara:{labio:1.35,pestana:1.2,ceja:.9}},
 {// Ferran
  alto:1.64,medidas:mayor({ancho:1.16,grueso:1.25,pierna:1.06}),piel:T.dorada,ojos:O.cafe,edad:.8,pelo:{estilo:'canas',color:C.gris},barba:1,gafas:'gafas',montura:0x3a3436,cabeza:{tipo:'gorra',colores:[0x6b8a3c,0xfff3d9]},arriba:{tipo:'camisa',colores:[0x87a846,0xfff3d9],dibujo:7},abajo:{tipo:'bermuda',colores:[0x6f4a44,0xfff3d9]},pies:{tipo:'chanclas',colores:[0x6f4a44,0xc99a62]},cara:{ceja:1.4,alto:.84,pestana:.1}},
 {// Ona
  alto:1.18,medidas:nena(),piel:T.clara,ojos:O.verde,pecas:.6,pelo:{estilo:'melenita',color:C.rubio},cabeza:{tipo:'flor',colores:[0xff8f8f,0xffd35a]},arriba:{tipo:'camiseta',colores:[0xffecab,0x2c8a9e],dibujo:5},abajo:{tipo:'corto',colores:[0x20466b,0xffecab]},pies:{tipo:'bambas',colores:[0x2c8a9e,0xffecab]},mas:[{tipo:'mochila',colores:[0x2c8a9e,0xff8f8f]}],cara:{alto:1.12,ceja:.75,pestana:1.1}},
 {// Roc, camarero
  alto:1.74,medidas:mayor({pierna:1.22}),piel:T.dorada,ojos:O.miel,pelo:{estilo:'tupe',color:C.castano},bigote:1,arriba:{tipo:'camiseta',colores:[0xfff8ec,0x18766c]},abajo:{tipo:'largo',colores:[0x534660,0xffefcf]},pies:{tipo:'bambas',colores:[0x3a3440,0xfff3d9]},mas:[{tipo:'delantal',colores:[0xf4dfa3,0x18766c]}],cara:{ceja:1.25,alto:.92,pestana:.3}}
]
// Quienes atienden: misma casa, otro uniforme.
const base={abajo:{tipo:'largo',colores:[0x273b4f,0xfff3d9]},pies:{tipo:'bambas',colores:[0x3a3440,0xfff3d9]}}
export const PERSONAL={
 conduce:{alto:1.62,medidas:mayor({ancho:1.0}),piel:T.dorada,ojos:O.cafe,pelo:{estilo:'melenita',color:C.castano},gafas:'gafasol',montura:0x6b2f3a,lente:0x2b1a20,arriba:{tipo:'camisa',colores:[0xf0705a,0xfff3d9],dibujo:4},abajo:{tipo:'corto',colores:[0x2b62b0,0xfff3d9]},pies:{tipo:'sandalias',colores:[0x8a5638]},cara:{pestana:1.1,ceja:.9,labio:1.3}},
 servir:{...base,alto:1.72,medidas:mayor({ancho:1.12,grueso:1.12}),piel:T.dorada,ojos:O.cafe,edad:.5,pelo:{estilo:'raya',color:C.gris},bigote:1,arriba:{tipo:'camisa',colores:[0xfff8ec,0xfff8ec]},mas:[{tipo:'delantal',colores:[0xf4dfa3,0x187577]}],cara:{ceja:1.3,alto:.88,pestana:.1}},
 caja:{...base,alto:1.72,medidas:joven(),piel:T.dorada,ojos:O.verde,pelo:{estilo:'coleta',color:C.avellana},goma:[0x108977,0xffd35a],arriba:{tipo:'blusa',colores:[0xffefd5,0x108977]},mas:[{tipo:'delantal',colores:[0xffefd5,0x108977]}],cara:{pestana:1.1,ceja:.85,labio:1.2}},
 barra:{...base,alto:1.80,medidas:joven({ancho:1.0}),piel:T.morena,ojos:O.miel,pelo:{estilo:'monyo',color:C.rubio},goma:[0x297490,0xffd35a],arriba:{tipo:'camiseta',colores:[0xffefd7,0x297490],dibujo:1},mas:[{tipo:'delantal',colores:[0xffefd7,0x297490]}],cara:{pestana:1.1,ceja:.9,labio:1.2}},
 pizzeria:{...base,alto:1.74,medidas:mayor({ancho:1.08}),piel:T.morena,ojos:O.cafe,pelo:{estilo:'rizos',color:C.castano},barba:1,cabeza:{tipo:'pescador',colores:[0xfff8ec,0xb9432b]},arriba:{tipo:'camiseta',colores:[0xffefd7,0xb9432b]},mas:[{tipo:'delantal',colores:[0xffefd7,0xb9432b]}],cara:{ceja:1.35,alto:.9,pestana:.2,boca:1.08}}
}
// La amiga de la cinta amarilla.
export const MAR={medidas:{pierna:.96,tronco:.96,brazo:.96,ancho:.96},piel:T.morena,ojos:O.miel,pelo:{estilo:'monyitos',color:0x35202c},goma:[0xf5554c,0xffc634],arriba:{tipo:'camiseta',colores:[0xffc634,0xffedb5]},abajo:{tipo:'corto',colores:[0x246889,0x519abd],dibujo:8},pies:{tipo:'bambas',colores:[0xaa70c7,0xffc634]},mas:[{tipo:'peto'}],cara:{pestana:1.2,ceja:1.0,labio:1.2}}
const natural=m=>{const p=proporciones(m);return p.cadera+p.cabezaY+.275*p.cabeza}
export const escala=l=>l.alto/natural(l.medidas)
