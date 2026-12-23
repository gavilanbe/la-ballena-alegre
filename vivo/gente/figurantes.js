// La gente de aquel verano: veintisiete tipos con su cuerpo, su cara y su ropa de playa y de calle,
// cada uno en cuatro colores. Añadir a alguien es otra línea; sale solo por el camping.
import {PORTES} from '../../porte.js'
const T={porcelana:0xf8b796,clara:0xf3aa80,rosada:0xf0987c,dorada:0xf0a06f,morena:0xcf8252,canela:0xa8653f,cafe:0x744632,ebano:0x583326}
const C={negro:0x211a20,castano:0x4a2d22,avellana:0x7c4a2a,cobre:0xb0512a,rubio:0xe2a94a,pajizo:0xf2ca78,lino:0xf6dca4,cano:0xd8d2c8,gris:0x99928c}
const O={miel:0x7a4520,cafe:0x4a2716,verde:0x4f7d46,mar:0x2f7391,gris:0x5f7d88}
const H=0xfff6e4
const nena=(o={})=>({pierna:.90,tronco:.95,brazo:.94,cabeza:1.02,ancho:.96,...o}),peque=(o={})=>({pierna:.80,tronco:.90,brazo:.86,cabeza:1.08,ancho:.95,...o})
const joven=(o={})=>({pierna:1.12,tronco:1.05,brazo:1.09,cabeza:.86,ancho:1.02,...o}),mayor=(o={})=>({pierna:1.16,tronco:1.10,brazo:1.14,cabeza:.815,ancho:1.10,grueso:1.05,...o})
const p=(tipo,a,b=H,dibujo=0)=>({tipo,colores:[a,b],dibujo})
// `playa` y `calle` dicen qué lleva; `tintes` son los otros colores: [piel, pelo, ropa de arriba, ropa de abajo].
const R=(id,edad,porte,o)=>({id,edad,nino:edad==='nino'||edad==='peque',mayor:edad==='abuelo',porte:PORTES[porte],...o})
export const FIGURANTES=[
 // ── Críos ──
 R('nico','nino',13,{alto:1.14,medidas:nena(),piel:T.clara,ojos:O.mar,pecas:.8,pelo:{estilo:'tazon',color:C.rubio},cara:{alto:1.06,boca:1.1,mella:1},forma:{orejas:.42,nariz:-.1,moflete:.012},
  playa:{abajo:p('corto',0xe5503c,H,1)},calle:{arriba:p('camiseta',0x2b62b0,H,1),abajo:p('corto',0xc98a3c),pies:p('sandalias',0x8a5638)},
  tintes:[[T.dorada,C.castano,[0xf6c23a,0xe5503c],[0x2b62b0,H]],[T.porcelana,C.cobre,[0x6fae45,H],[0x23a39a,0xf6c23a]],[T.canela,C.negro,[0xf2803a,H],[0x2a3350,0xf6c23a]]]}),
 R('lotte','nino',4,{alto:1.18,medidas:nena(),piel:T.porcelana,ojos:O.mar,pecas:1,pelo:{estilo:'trenzas',color:C.pajizo},goma:[0xe5503c,H],cara:{alto:1.08,pestana:1.1,boca:.9},forma:{nariz:-.25,narizZ:-.006},
  playa:{arriba:p('entero',0xf08fa8,H,5)},calle:{arriba:p('vestido',0x5fb0c9,H,3),pies:p('sandalias',0xe5503c)},
  tintes:[[T.clara,C.avellana,[0xf6c23a,0xe5503c],[0xf6c23a,H]],[T.morena,C.negro,[0xaa70c7,H],[0xaa70c7,H]],[T.porcelana,C.cobre,[0x23a39a,H],[0x23a39a,H]]]}),
 R('sami','nino',7,{alto:1.24,medidas:nena({pierna:.95}),piel:T.canela,ojos:O.cafe,pelo:{estilo:'rizos',color:C.negro},gafas:'gafas',montura:0x2b62b0,cara:{ceja:1.1,boca:1.1},forma:{nariz:.15,moflete:.004},
  playa:{abajo:p('bermuda',0x2f9fc4,H,4),gafas:''},calle:{arriba:p('tirantes',H,0xe5503c,2),abajo:p('bermuda',0x2a3350,H),pies:p('chanclas',0xe5503c)},
  tintes:[[T.cafe,C.negro,[0xf6c23a,0x2a3350],[0x6fae45,H]],[T.dorada,C.castano,[0x2f9fc4,H],[0xe5503c,H]],[T.ebano,C.negro,[0xe5503c,H],[0xf2803a,H]]]}),
 R('carla','nino',22,{alto:1.20,medidas:nena(),piel:T.dorada,ojos:O.miel,pelo:{estilo:'coletas',color:C.castano},goma:[0xf6c23a,0xe5503c],cara:{alto:1.05,pestana:1.2,labio:.95},forma:{nariz:-.1,moflete:.014},
  playa:{arriba:p('tirantes',0xf6c23a,0xe5503c,1),abajo:p('braga',0xe5503c,H)},calle:{arriba:p('camiseta',0xf08fa8,H,5),abajo:p('falda',0x2b62b0,H),pies:p('bambas',H,0xf08fa8)},
  tintes:[[T.porcelana,C.rubio,[0x5fb0c9,H],[0xe5503c,H]],[T.canela,C.negro,[0xf2803a,H],[0x23a39a,H]],[T.clara,C.cobre,[0xaa70c7,H],[0x5a4a9c,H]]]}),
 R('bruno','nino',0,{alto:1.30,medidas:nena({pierna:1.0,cabeza:.97}),piel:T.dorada,ojos:O.verde,pelo:{estilo:'erizo',color:C.castano},cara:{ceja:1.2,boca:1.15,mella:-1},forma:{mandibula:.06,nariz:.05},
  playa:{abajo:p('bermuda',0x23a39a,0xf6c23a,2)},calle:{arriba:p('camiseta',0x23a39a,H,2),abajo:p('corto',0x2a3350,H,2),pies:p('bambas',H,0xe5503c),cabeza:p('gorraR',0xe5503c)},
  tintes:[[T.clara,C.rubio,[0xe5503c,H],[0xe5503c,H]],[T.cafe,C.negro,[H,0x2b62b0],[0x2b62b0,H]],[T.morena,C.negro,[0xf2803a,H],[0x5a4a9c,0xf6c23a]]]}),
 R('mila','peque',17,{alto:.98,medidas:peque(),piel:T.clara,ojos:O.cafe,pelo:{estilo:'monyitos',color:C.castano},goma:[0xe5503c,H],cara:{alto:1.14,pestana:1.15,boca:.8,labio:.9},forma:{moflete:.026,nariz:-.34,narizZ:-.010,barbilla:-.012},
  playa:{arriba:p('entero',0xf6c23a,0x2b62b0,5),cabeza:p('pescador',H,0xf08fa8)},calle:{arriba:p('peto',0xe5503c,H),abajo:p('corto',0xe5503c),pies:p('sandalias',H),mas:[]},
  tintes:[[T.canela,C.negro,[0x6fae45,H],[0x6fae45,H]],[T.porcelana,C.pajizo,[0xf08fa8,H],[0x2f9fc4,H]],[T.dorada,C.cobre,[0x2f9fc4,H],[0xf6c23a,H]]]}),
 R('teo','peque',7,{alto:1.02,medidas:peque(),piel:T.rosada,ojos:O.mar,pelo:{estilo:'revuelto',color:C.lino},cara:{alto:1.12,boca:.9,ceja:.8},forma:{moflete:.028,nariz:-.30,orejas:.5},
  playa:{abajo:p('corto',0x2b62b0,H,5),cabeza:p('gorra',0xf6c23a,0x2b62b0)},calle:{arriba:p('camiseta',0xf6c23a,0x2b62b0,1),abajo:p('corto',0x2b62b0),pies:p('sandalias',0x8a5638)},
  tintes:[[T.morena,C.negro,[H,0xe5503c],[0xe5503c,H]],[T.clara,C.avellana,[0x6fae45,H],[0xf2803a,H]],[T.ebano,C.negro,[0xf2803a,H],[0xf6c23a,0xe5503c]]]}),
 // ── Gente joven ──
 R('gael','joven',18,{socorro:{arriba:p('camiseta',0xf6c23a,0xe5503c,0),abajo:p('corto',0xe5503c,H,2),gafas:'gafasol',cabeza:p('gorra',0xe5503c,H)},montura:0x2a3350,
  alto:1.64,medidas:joven({ancho:1.05}),piel:T.morena,ojos:O.miel,pelo:{estilo:'greña',color:C.castano},cara:{ceja:1.2,parpado:.3,pestana:.6},forma:{mandibula:.05,nariz:.2,barbilla:.008},
  playa:{abajo:p('bermuda',0xe5503c,H,4)},calle:{arriba:p('tirantes',H,0x2a3350),abajo:p('bermuda',0x6f7a4a,H),pies:p('chanclas',0x2a3350)},
  tintes:[[T.dorada,C.rubio,[0x2a3350,H],[0x23a39a,H]],[T.canela,C.negro,[0xf2803a,H],[0x2b62b0,H]],[T.clara,C.cobre,[0x6fae45,H],[0xf6c23a,0xe5503c]]]}),
 R('irene','joven',6,{alto:1.58,medidas:joven({ancho:.97}),piel:T.dorada,ojos:O.cafe,pelo:{estilo:'lisa',color:C.castano},cara:{pestana:1.4,ceja:.9,labio:1.3},forma:{mandibula:-.1,nariz:-.08},
  playa:{arriba:p('tirantes',0x23a39a,H,4),abajo:p('braga',0x23a39a,H),gafas:'gafasol'},calle:{arriba:p('tirantes',0xe5503c,H,5),abajo:p('corto',0x3f6288,H,8),pies:p('chanclas',H,0xe5503c)},montura:0x3a3436,
  tintes:[[T.porcelana,C.rubio,[0xf08fa8,H],[0xe5503c,H]],[T.canela,C.negro,[0xf6c23a,0xe5503c],[0x5a4a9c,H]],[T.clara,C.cobre,[0x2a3350,H],[0x2a3350,H]]]}),
 R('kees','joven',5,{alto:1.76,medidas:joven({pierna:1.22,ancho:1.06,cabeza:.82}),piel:T.rosada,ojos:O.mar,quemado:.8,pelo:{estilo:'tupe',color:C.pajizo},cara:{ceja:.8,boca:1.15},forma:{mandibula:.12,barbilla:.014,nariz:.1},
  playa:{abajo:p('bermuda',0xf2803a,H,2),gafas:'gafasol'},calle:{arriba:p('camiseta',0xf2803a,H),abajo:p('bermuda',0x3f6288,H,8),pies:p('sandalias',0x5b3a2c)},montura:0x2a3350,
  tintes:[[T.clara,C.castano,[0x2b62b0,H],[0x2b62b0,H]],[T.dorada,C.avellana,[0x6fae45,H],[0xe5503c,H]],[T.cafe,C.negro,[H,0x23a39a],[0x23a39a,H]]]}),
 R('anke','joven',10,{alto:1.70,medidas:joven({pierna:1.20}),piel:T.porcelana,ojos:O.gris,quemado:.5,pelo:{estilo:'coleta',color:C.lino},goma:[0x2b62b0,H],cara:{pestana:.9,ceja:.7},forma:{nariz:.05,mandibula:.03},
  playa:{arriba:p('entero',0x2b62b0,H,2),cabeza:p('visera',H,0x2b62b0)},calle:{arriba:p('tirantes',0x5fb0c9,H),abajo:p('corto',0xc9b48a,H),pies:p('sandalias',0x5b3a2c)},
  tintes:[[T.dorada,C.castano,[0xe5503c,H],[0xe5503c,H]],[T.clara,C.cobre,[0x6fae45,H],[0x2d6b4a,H]],[T.morena,C.negro,[0xf08fa8,H],[0xaa70c7,H]]]}),
 R('marc','joven',1,{alto:1.66,medidas:joven(),piel:T.dorada,ojos:O.verde,pelo:{estilo:'rastas',color:C.avellana},barba:2,cara:{parpado:.35,boca:1.1},forma:{nariz:.2,narizZ:.006},
  playa:{abajo:p('bermuda',0x6fae45,0xf6c23a,6)},calle:{arriba:p('tirantes',0xf6c23a,0x6fae45,6),abajo:p('largo',0x8a7a5a,H),pies:p('sandalias',0x5b3a2c)},
  tintes:[[T.cafe,C.negro,[0xe5503c,0xf6c23a],[0xf2803a,0xf6c23a]],[T.clara,C.rubio,[0x5a4a9c,0x5fb0c9],[0x2f9fc4,H]],[T.canela,C.negro,[H,0x23a39a],[0x5a4a9c,0xf08fa8]]]}),
 R('sonia','joven',14,{alto:1.60,medidas:joven({ancho:1.0}),piel:T.clara,ojos:O.miel,pelo:{estilo:'melenita',color:C.negro},cara:{pestana:1.5,labio:1.5,ceja:.9},forma:{nariz:-.05,barbilla:.006},
  playa:{arriba:p('entero',0x2a3350,H),gafas:'gafasol',cabeza:p('paja',0xf0c060,0x2a3350)},calle:{arriba:p('blusa',H,0xe5503c),abajo:p('corto',0x3f6288,H,8),pies:p('chanclas',0x2a3350)},montura:0xa8452e,
  tintes:[[T.dorada,C.cobre,[0xf6c23a,H],[0x2d6b4a,H]],[T.canela,C.negro,[0xf08fa8,H],[0xe5503c,H]],[T.porcelana,C.rubio,[0x5fb0c9,H],[0xaa70c7,H]]]}),
 R('awa','joven',19,{gimnasia:{arriba:p('tirantes',0xf08fa8,H,2),abajo:p('corto',0x5a4a9c,H,2),cabeza:p('visera',H,0xf08fa8),pies:p('bambas',H,0xf08fa8)},
  alto:1.65,medidas:joven({pierna:1.18}),piel:T.ebano,ojos:O.cafe,pelo:{estilo:'afro',color:C.negro},cara:{pestana:1.3,labio:1.7},forma:{nariz:.3,narizZ:.002},
  playa:{arriba:p('tirantes',0xf2803a,H,4),abajo:p('braga',0xf2803a,H)},calle:{arriba:p('vestido',0xf6c23a,0xe5503c,4),pies:p('sandalias',0x8a5638)},
  tintes:[[T.cafe,C.castano,[0x23a39a,H],[0x23a39a,H]],[T.canela,C.negro,[0xe5503c,H],[0xe5503c,H]],[T.morena,C.castano,[0x2f9fc4,H],[0x2b62b0,H]]]}),
 // ── Madres, padres y demás ──
 R('manolo','mayor',12,{alto:1.64,barriga:.055,medidas:mayor({ancho:1.18,grueso:1.22}),piel:T.dorada,ojos:O.cafe,pelo:{estilo:'calvo',color:C.negro},bigote:1,cara:{ceja:1.6,alto:.9,pestana:.2},forma:{nariz:.6,narizZ:.016,mandibula:.12,papada:.014,orejas:.3},
  playa:{abajo:p('corto',0x2b62b0,H,1)},calle:{arriba:p('tirantes',H,H),abajo:p('bermuda',0x7a8a5a,H,7),pies:p('chanclas',0x2a3350)},
  tintes:[[T.morena,C.gris,[H,H],[0xe5503c,H]],[T.rosada,C.pajizo,[0x5fb0c9,H],[0x23a39a,H]],[T.canela,C.negro,[H,H],[0xf2803a,H]]]}),
 R('pepi','mayor',11,{alto:1.54,barriga:.040,medidas:mayor({ancho:1.12,grueso:1.20,cabeza:.86}),piel:T.dorada,ojos:O.miel,pelo:{estilo:'monyo',color:C.negro},goma:[0xe5503c,H],cara:{ceja:1.1,labio:1.4,pestana:1.1},forma:{moflete:.024,papada:.012,nariz:.15},
  playa:{arriba:p('entero',0x5a4a9c,0xf08fa8,4),gafas:'gafasol'},calle:{arriba:p('vestido',0xe5503c,H,4),pies:p('chanclas',H,0xe5503c)},montura:0xa8452e,
  tintes:[[T.clara,C.cobre,[0x2f9fc4,H],[0x23a39a,H]],[T.morena,C.castano,[0x6fae45,H],[0xe5503c,H]],[T.canela,C.negro,[0xaa70c7,H],[0xf2803a,H]]]}),
 R('helga','mayor',20,{alto:1.68,barriga:.020,medidas:mayor({ancho:1.06}),piel:T.rosada,ojos:O.mar,quemado:.9,pelo:{estilo:'tazon',color:C.lino},cara:{ceja:.7,boca:1.1},forma:{mandibula:.08,nariz:.1,moflete:.014},
  playa:{arriba:p('entero',0xe5503c,H,1),cabeza:p('visera',0xf6c23a,H)},calle:{arriba:p('blusa',0x5fb0c9,H),abajo:p('bermuda',0xc9b48a,H),pies:p('sandalias',0x5b3a2c)},
  tintes:[[T.clara,C.gris,[0xf6c23a,H],[0x2b62b0,H]],[T.porcelana,C.avellana,[0xf08fa8,H],[0x23a39a,H]],[T.dorada,C.castano,[0x6fae45,H],[0x5a4a9c,H]]]}),
 R('dieter','mayor',2,{alto:1.74,barriga:.030,medidas:mayor({pierna:1.22}),piel:T.rosada,ojos:O.gris,quemado:.7,pelo:{estilo:'raya',color:C.pajizo},bigote:2,gafas:'gafas',montura:0x6a5a4a,cara:{ceja:.9,alto:.9},forma:{nariz:.35,narizZ:.012,mandibula:.1,barbilla:.006},
  playa:{abajo:p('corto',0x2d6b4a,H,2),gafas:''},calle:{arriba:p('camisa',0x2d6b4a,H,7),abajo:p('bermuda',0xc9b48a,H),pies:p('sandalias',0x5b3a2c)},
  tintes:[[T.clara,C.gris,[0x2b62b0,H],[0x2b62b0,H]],[T.dorada,C.castano,[0xe5503c,H],[0xf2803a,H]],[T.clara,C.cobre,[0xf6c23a,H],[0x2a3350,H]]]}),
 R('rosa','mayor',6,{alto:1.60,medidas:mayor({ancho:1.02,grueso:1.02,cabeza:.85}),piel:T.clara,ojos:O.verde,pecas:.7,pelo:{estilo:'ondas',color:C.cobre},cara:{pestana:1.2,labio:1.2},forma:{mandibula:-.08},
  playa:{arriba:p('entero',0x23a39a,H,4),cabeza:p('paja',0xf0c060,0x23a39a)},calle:{arriba:p('vestido',0x6fae45,H,4),pies:p('sandalias',0x8a5638),cabeza:p('paja',0xf0c060,0x6fae45)},
  tintes:[[T.dorada,C.castano,[0xe5503c,H],[0x2f9fc4,H]],[T.cafe,C.negro,[0xf6c23a,0xe5503c],[0xf6c23a,0xe5503c]],[T.porcelana,C.rubio,[0x5a4a9c,H],[0xf08fa8,H]]]}),
 R('toni','mayor',2,{alto:1.70,barriga:.014,medidas:mayor({ancho:1.12}),piel:T.morena,ojos:O.cafe,pelo:{estilo:'tupe',color:C.negro},barba:1,cara:{ceja:1.4,pestana:.4},forma:{mandibula:.14,nariz:.3,narizZ:.008},
  playa:{abajo:p('bermuda',0x2a3350,0xe5503c,2)},calle:{arriba:p('camiseta',0x2a3350,H,2),abajo:p('bermuda',0x8a7a5a,H),pies:p('bambas',H,0x2a3350),cabeza:p('gorra',0xe5503c,H)},
  tintes:[[T.clara,C.avellana,[0xe5503c,H],[0x23a39a,H]],[T.cafe,C.negro,[0xf6c23a,0x2a3350],[0xf6c23a,0x2a3350]],[T.dorada,C.gris,[0x2f9fc4,H],[0x2b62b0,H]]]}),
 R('mari','mayor',6,{alto:1.58,barriga:.016,medidas:mayor({ancho:1.04,cabeza:.85}),piel:T.dorada,ojos:O.miel,pelo:{estilo:'coleta',color:C.avellana},goma:[0x23a39a,H],cara:{pestana:1.05,labio:1.15},forma:{nariz:.05,moflete:.010},
  playa:{arriba:p('entero',0xf2803a,H,2)},calle:{arriba:p('camiseta',0xf6c23a,H,4),abajo:p('corto',0x3f6288,H,8),pies:p('chanclas',0x23a39a)},
  tintes:[[T.clara,C.negro,[0xaa70c7,H],[0x2b62b0,H]],[T.canela,C.negro,[H,0xe5503c],[0xe5503c,H]],[T.porcelana,C.cobre,[0x5fb0c9,H],[0x6fae45,H]]]}),
 R('john','mayor',18,{alto:1.72,barriga:.036,medidas:mayor({ancho:1.14,grueso:1.14}),piel:T.rosada,ojos:O.mar,quemado:1,pelo:{estilo:'rapado',color:C.cobre},cara:{ceja:.7,boca:1.1,alto:.92},forma:{mandibula:.16,nariz:.25,papada:.008,orejas:.4},
  playa:{abajo:p('bermuda',0xe5503c,H,1)},calle:{arriba:p('camiseta',H,0xe5503c,2),abajo:p('corto',0x2a3350,H,2),pies:p('bambas',H,0x2a3350)},
  tintes:[[T.clara,C.castano,[0x2f9fc4,H],[0x2f9fc4,H]],[T.cafe,C.negro,[0x6fae45,H],[0x6fae45,H]],[T.porcelana,C.pajizo,[0xf6c23a,0x2b62b0],[0x2b62b0,0xf6c23a]]]}),
 R('nadia','mayor',14,{alto:1.62,medidas:mayor({ancho:1.0,grueso:1.0,cabeza:.85}),piel:T.canela,ojos:O.cafe,pelo:{estilo:'rizos',color:C.negro},cara:{pestana:1.4,labio:1.5,ceja:1.1},forma:{nariz:.12,barbilla:.004},
  playa:{arriba:p('tirantes',0xe5503c,H,5),abajo:p('braga',0x2a3350,H)},calle:{arriba:p('camisa',0x5fb0c9,H,4),abajo:p('largo',H,0x5fb0c9),pies:p('sandalias',0x8a5638)},
  tintes:[[T.dorada,C.castano,[0xf6c23a,H],[0xe5503c,H]],[T.ebano,C.negro,[0xf08fa8,H],[0xf6c23a,H]],[T.clara,C.avellana,[0x6fae45,H],[0x23a39a,H]]]}),
 // ── Abuelos ──
 R('avi','abuelo',15,{alto:1.58,barriga:.026,edad:'abuelo',medidas:mayor({tronco:1.06,pierna:1.04,cabeza:.86,grueso:1.14}),piel:T.dorada,ojos:O.cafe,pelo:{estilo:'canas',color:C.cano},bigote:1,arrugas:1,cara:{ceja:1.5,alto:.86},forma:{nariz:.7,narizZ:.020,orejas:.7,papada:.010},
  playa:{abajo:p('corto',0x3f6288,H),cabeza:p('paja',0xf0d08a,0x2a3350)},calle:{arriba:p('camisa',H,0x5fb0c9,1),abajo:p('largo',0x7a705a,H),pies:p('sandalias',0x5b3a2c),cabeza:p('paja',0xf0d08a,0x2a3350)},
  tintes:[[T.clara,C.gris,[0x5fb0c9,H],[0xe5503c,H]],[T.morena,C.cano,[0xf6c23a,H],[0x2d6b4a,H]],[T.canela,C.gris,[0x6fae45,H],[0x2a3350,H]]]}),
 R('avia','abuelo',16,{alto:1.50,barriga:.030,medidas:mayor({tronco:1.03,pierna:.98,cabeza:.89,ancho:1.06,grueso:1.18}),piel:T.clara,ojos:O.miel,pelo:{estilo:'monyo',color:C.cano},goma:[0x5a4a9c,H],gafas:'gafas',montura:0x5a4a9c,arrugas:1,cara:{ceja:.9,labio:1.0},forma:{moflete:.022,papada:.016,nariz:.2},
  playa:{arriba:p('entero',0x2a3350,H,5),gafas:'gafasol'},calle:{arriba:p('vestido',0x5a4a9c,H,5),pies:p('chanclas',H,0x5a4a9c)},
  tintes:[[T.dorada,C.gris,[0x2f9fc4,H],[0x5a4a9c,H]],[T.morena,C.cano,[0xe5503c,H],[0x2b62b0,H]],[T.canela,C.gris,[0x2d6b4a,H],[0xaa70c7,H]]]}),
 R('opa','abuelo',21,{alto:1.70,barriga:.022,medidas:mayor({pierna:1.18,cabeza:.84}),piel:T.rosada,ojos:O.mar,pelo:{estilo:'canas',color:C.cano},barba:1,arrugas:1,cara:{ceja:1.2,alto:.88},forma:{nariz:.4,narizZ:.014,orejas:.4},
  playa:{abajo:p('bermuda',0x2b62b0,H,2),cabeza:p('gorra',H,0x2b62b0)},calle:{arriba:p('camisa',0x2b62b0,H,7),abajo:p('bermuda',0xc9b48a,H),pies:p('sandalias',0x5b3a2c),cabeza:p('gorra',H,0x2b62b0)},
  tintes:[[T.clara,C.gris,[0xe5503c,H],[0x23a39a,H]],[T.dorada,C.cano,[0x6fae45,H],[0xf2803a,H]],[T.cafe,C.gris,[0xf6c23a,H],[0x2d6b4a,H]]]}),
 R('oma','abuelo',16,{alto:1.58,barriga:.020,medidas:mayor({cabeza:.86,grueso:1.08}),piel:T.porcelana,ojos:O.gris,pelo:{estilo:'melenita',color:C.cano},arrugas:1,cara:{pestana:.9,labio:1.05},forma:{moflete:.012,nariz:.1,papada:.008},
  playa:{arriba:p('entero',0x2f9fc4,H,4),cabeza:p('pescador',H,0x2f9fc4),gafas:'gafasol'},calle:{arriba:p('blusa',H,0x2f9fc4),abajo:p('falda',0x5fb0c9,H,4),pies:p('sandalias',0x8a5638)},montura:0x2b62b0,
  tintes:[[T.clara,C.gris,[0xf08fa8,H],[0xe5503c,H]],[T.dorada,C.cano,[0xf6c23a,H],[0x23a39a,H]],[T.morena,C.gris,[0xaa70c7,H],[0xf2803a,H]]]})
]
export const EDADES=['nino','peque','joven','mayor','abuelo']
const por=Object.fromEntries(FIGURANTES.map(f=>[f.id,f]))
// La ficha de una persona: quién es, qué lleva puesto y de qué color. Mismo número, misma persona.
// `lugar`: calle, playa, un uniforme de los suyos (`socorro`, `gimnasia`), toalla (en bañador y sin gorro, que tumbarse con él es imposible) o siesta (ni gafas).
export function figurante(id,semilla=0,puesto='calle'){
 const lugar=puesto==='toalla'||puesto==='siesta'?'playa':puesto
 const f=typeof id==='object'?id:por[id],n=((semilla%4)+4)%4,t=n?f.tintes[n-1]:null,ropa=f[lugar]||f.calle,q={...f,...ropa}
 for(const k of ['playa','calle','socorro','gimnasia','tintes'])delete q[k]
 q.edad=f.arrugas||0;q.porte=f.porte;q.mas=ropa.mas||[];q.gafas=ropa.gafas??f.gafas??''
 // El peto es un complemento sobre la camiseta.
 if(q.arriba?.tipo==='peto'){q.mas=[{tipo:'peto'}];q.arriba={...q.arriba,tipo:'camisetaP',colores:[H,q.arriba.colores[0]],dibujo:1}}
 if(t){const [piel,pelo,a,b]=t;q.piel=piel;q.pelo={...f.pelo,color:pelo}
  const tinta=(o,c)=>o&&{...o,colores:c}
  // Una pieza entera o un bañador cambia de color como una sola cosa.
  if(q.arriba&&q.abajo){q.arriba=tinta(q.arriba,lugar==='playa'?b:a);q.abajo=tinta(q.abajo,lugar==='playa'?b:[b[0],q.abajo.colores[1]])}
  else if(q.arriba)q.arriba=tinta(q.arriba,lugar==='playa'?b:a);else if(q.abajo)q.abajo=tinta(q.abajo,b)
  if(q.cabeza&&q.cabeza.tipo!=='paja')q.cabeza=tinta(q.cabeza,[q.cabeza.colores[0]===H?H:b[0],q.cabeza.colores[0]===H?b[0]:H]);else if(q.cabeza)q.cabeza=tinta(q.cabeza,[q.cabeza.colores[0],b[0]])
  if(f.goma)q.goma=[a[0],H]}
 if(puesto!==lugar){delete q.cabeza;if(puesto==='siesta')q.gafas=''}
 return q
}
export const deEdad=(...e)=>FIGURANTES.filter(f=>e.includes(f.edad))
