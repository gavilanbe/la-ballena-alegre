// La ballenita: lo que se le va colgando a la bici. Cada cosa se gana haciendo algo montando, y desde
// entonces se pone y se quita en el taller. Cómo se ve en la bici: ../../bici-adornos.js. Cómo se gana: ../bici.js.
import {COLOR as C,cielo,suelo,sol,mar,nube,pino} from '../fondos.js'
import {monigote} from '../monigotes.js'
import {rampas} from '../../rampas.js'
import {coast} from '../../fisica.js'
const {sin,cos,PI,hypot}=Math,crema='#fdf1d2',menta='#2fb3a2',cromo='#c9d3da'
const PIEZAS={
 cintas:['Cintas','Suéltate de manos'],
 cromo:['Un cromo en los radios','A 40 por hora'],
 cuentas:['Cuentas','Un buen derrape'],
 molinillo:['Molinillo','Rodando por la orilla'],
 banderin:['Banderín','Seis metros volando'],
 alforjas:['Alforjas','Un kilómetro sobre ruedas'],
 luces:['Bombillas','Un paseo al atardecer'],
 patito:['El pato prudente','Date un buen castañazo']
}
const f1=n=>n.toFixed(1)
const DIB={
 cintas(d){for(const [a,b,c] of [[3,-9,C.rojo],[10,1,'#ffcf3a'],[17,10,C.azul],[24,19,'#f0709c'],[30,29,'#5ab060']])d.forma(`M32 ${20+a*.12}Q44 ${12+a*.72} ${59-a*.18} ${26+b}L${58-a*.22} ${31+b}Q44 ${19+a*.72} 31 ${26+a*.10}Z`,c,{junta:2.6})
  d.forma('M1 27L10 25L11 31L2 34Z',cromo).forma('M8 21Q20 15 32 15Q37 20 35 28Q22 30 10 35Q6 28 8 21Z',C.rojo).linea('M14 20Q17 26 16 32M20 18Q23 24 22 30M26 17Q29 23 28 29',{g:1.3})},
 cromo(d){d.raya('M3 58Q6 14 40 5','#50505c',{g:7}).linea('M7 60Q10 18 42 9M46 61L15 30M50 60L27 15M55 60L44 10',{g:1.2})
  d.forma('M21 25L46 18L55 49L30 56Z',crema).forma('M25 28L44 23L50 42L31 47Z',C.rojo,{ang:.5}).ovalo(37.5,35,6.4,6.4,'#ffcf3a').linea('M35 34L35.4 34M40 32.8L40.4 32.8M35 38Q38 40 41 36.6',{g:1.5}).forma('M27 6L32 4L40 25L35 27Z',C.madera).linea('M29.4 5L37.4 26M30 14L36 12',{g:1.2})},
 cuentas(d){d.raya('M32 4C68 4 68 60 32 60C-4 60 -4 4 32 4Z','#50505c',{g:5}).linea('M32 9C62 9 62 55 32 55C2 55 2 9 32 9Z',{g:1.2});const col=[C.rojo,'#ffcf3a',C.azul,'#5ab060','#f0709c',crema];
  for(let i=0;i<6;i++){const a=i*PI/3+.3;d.linea(`M32 32L${f1(32+22*cos(a))} ${f1(32+22*sin(a))}`,{g:1.2})}
  for(let i=0;i<6;i++){const a=i*PI/3+.3,r=i%2?17.5:13;d.ovalo(32+r*cos(a),32+r*sin(a),5.2,5.2,col[i])}d.ovalo(32,32,4,4,cromo)},
 molinillo(d){d.forma('M30 32L34 32L35 62L30 62Z',C.madera);const col=[C.rojo,'#ffcf3a',C.azul,'#f0709c','#5ab060',crema];for(let i=0;i<6;i++){const a=i*PI/3-.4,p=(r,t)=>`${f1(32+r*cos(a+t))} ${f1(27+r*sin(a+t))}`;d.forma(`M32 27L${p(23,.10)}Q${p(25,.60)} ${p(16,.96)}Q${p(9,.80)} 32 27Z`,col[i],{ang:a})}d.ovalo(32,27,3.6,3.6,'#ffd76a')},
 banderin(d){d.raya('M10 61L17 5',C.madera,{g:4}).linea('M8 61L15 4L19 5L12 62').forma('M18 7Q38 6 60 22Q40 32 15 34Z',C.rojo)
  d.forma('M24 19Q24 12 33 13Q42 14 43 20Q47 18 46 14Q51 16 49 21Q46 27 34 26Q25 25 24 19Z',crema,{linea:{g:1.3}}).punto(29.5,18.6,1.4)},
 alforjas(d){d.raya('M44 24L52 5',C.madera,{g:3.4}).linea('M42.6 24L50.6 5M46 24L53.6 6').ovalo(53,9,7.4,8.4,'#dff2ee',{gira:.3}).linea('M48 5L58 13M57 4L49 14',{g:1})
  d.forma('M9 25L55 25Q59 46 52 57Q32 62 12 57Q5 44 9 25Z',C.rojo).forma('M6 22Q32 15 58 22L57 38Q32 45 7 38Z',crema).forma('M18 20L23 19L24 46L19 46Z','#a85a34').forma('M41 19L46 20L45 46L40 46Z','#a85a34').forma('M17 37L25 37L25 43L17 43Z','#ffd76a').forma('M39 37L47 37L47 43L39 43Z','#ffd76a')},
 luces(d){d.linea('M2 12Q16 27 32 18Q48 9 62 24',{g:2.4});for(const [x,y,c] of [[8,17,'#ffcf3a'],[20,22,C.rojo],[33,18,C.azul],[45,15,'#5ab060'],[57,20,'#f0709c']]){d.ovalo(x,y+15,10.5,12,'#fff2a0',{linea:false,g:4,junta:4.6}).forma(`M${x-3} ${y+1}L${x+3} ${y+1}L${x+3.4} ${y+6}L${x-3.4} ${y+6}Z`,'#50505c').forma(`M${x-3.4} ${y+6}Q${x-8.6} ${y+15} ${x-3.4} ${y+21}Q${x} ${y+24} ${x+3.4} ${y+21}Q${x+8.6} ${y+15} ${x+3.4} ${y+6}Z`,c,{junta:2.6})}},
 patito(d){d.forma('M13 40Q8 34 5 38Q4 58 28 60Q54 61 54 45Q52 36 42 38Q28 42 13 40Z','#ffcf3a').linea('M22 48Q30 55 39 47').ovalo(38,27,15,14.5,'#ffcf3a').forma('M50 27Q62 26 62 31Q58 36 49 35Z','#f2742a').linea('M50 31L60 31',{g:1.2})
  d.forma('M21 22Q21 4 39 4Q56 6 55 21Q38 25 21 22Z',C.rojo).linea('M31 7Q30 14 31 22M39 5Q39 13 40 22.6M47 7Q49 14 48 22',{c:crema,g:2.4}).linea('M25 23Q26 38 34 41M52 22Q50 26 49 27',{g:1.5}).punto(44,28,2.2).linea('M41 24Q44 22 47 24',{g:1.4})}
}
// La bici de lado, con lo que lleve. (x,y) es el suelo entre las ruedas.
function bici(d,x,y,k,cosas=true){d.en(x,y,k,d=>{
 for(const q of [-34,34]){d.raya(`M${q} -44C${q+27} -44 ${q+27} -2 ${q} -2C${q-27} -2 ${q-27} -44 ${q} -44Z`,'#50505c',{g:6}).linea(`M${q} -40C${q+22} -40 ${q+22} -6 ${q} -6C${q-22} -6 ${q-22} -40 ${q} -40Z`,{g:1.1});for(let i=0;i<4;i++){const a=i*PI/4+.2;d.linea(`M${f1(q-18*cos(a))} ${f1(-23-18*sin(a))}L${f1(q+18*cos(a))} ${f1(-23+18*sin(a))}`,{g:.9})}
  if(cosas)for(let i=0;i<5;i++){const a=i*1.257+q;d.ovalo(q+13.5*cos(a),-23+13.5*sin(a),3.4,3.4,[C.rojo,'#ffcf3a',C.azul,'#5ab060','#f0709c'][i],{linea:{g:.9}})}}
 d.raya('M34 -23L25 -62M27 -56Q8 -50 -4 -26M-34 -23L-10 -52M-34 -23L-3 -24',menta,{g:6}).linea('M37 -23L28 -63M24 -58Q6 -52 -7 -26M-32 -20L-3 -21',{g:1.3})
 d.forma('M-20 -23Q-20 -38 -4 -38Q12 -37 13 -25Q12 -13 -4 -13Q-14 -13 -20 -20Q-26 -18 -28 -25Z',crema).punto(5,-28,1.8).linea('M2 -20Q7 -18 10 -23',{g:1.3})
 d.forma('M-20 -60Q-8 -64 4 -58Q0 -53 -10 -54Q-18 -54 -20 -60Z','#a85a34').linea('M-9 -54L-7 -42')
 if(cosas){d.forma('M-52 -52L-26 -52Q-23 -36 -28 -29L-50 -29Q-55 -38 -52 -52Z',C.rojo).forma('M-53 -54L-25 -54L-25 -44L-53 -44Z',crema).linea('M-46 -53L-46 -38M-32 -53L-32 -38',{g:2.4,c:'#a85a34'})
  d.linea('M-44 -52L-54 -112',{g:2}).forma('M-54 -112Q-74 -112 -88 -101Q-72 -94 -51 -95Z',C.rojo)}
 d.forma('M32 -66L58 -66L54 -48L36 -48Z','#d9a860').linea('M34 -60L57 -60M35 -54L55 -54M41 -66L42 -48M49 -66L48 -48',{g:1})
 if(cosas)for(const [q,c] of [[34,'#ffcf3a'],[41,C.rojo],[49,C.azul],[56,'#5ab060']])d.ovalo(q,-69,3,3.4,c,{linea:{g:.9}})
 d.linea('M26 -62L23 -76L12 -78',{g:2.6}).raya('M14 -78L6 -77',C.rojo,{g:6})
 if(cosas)for(const [a,c] of [[-6,C.rojo],[1,'#ffcf3a'],[7,C.azul]])d.raya(`M6 -77Q-6 ${-80+a} -16 ${-74+a*1.5}`,c,{g:3})
})}
// Dónde ir a buscar cada cosa, si es que está en algún sitio.
const DONDE={
 banderin:p=>rampas.map(r=>[hypot(r.x-p.x,r.z-p.z),r]).sort((a,b)=>a[0]-b[0]).map(([,r])=>({x:r.x-sin(r.giro)*15,z:r.z-cos(r.giro)*15}))[0],
 molinillo:p=>{const x=Math.max(300,Math.min(470,p.x));return {x,z:coast(x)-2.2}}
}
export default {
 id:'ballenita',titulo:'La ballenita',donde:'Con la bici',picto:'bici',semilla:43,sobres:3,gesto:'viva',
 piezas:Object.keys(PIEZAS),nombre:k=>PIEZAS[k][0],pista:k=>PIEZAS[k][1],hora:k=>k==='luces'?'tarde':null,
 icono:(d,k)=>DIB[k](d),
 // Primero hay que ir a por la bici; montando, solo hay flecha si la cosa pasa en un sitio.
 puede:(M,k)=>!M.K.enBici&&!!M.K.bici?.fuera||!!DONDE[k]||k==='luces'&&M.K.dia<.5,
 busca(M,k){const b=M.K.bici,p=M.K.p;if(!M.K.enBici&&b?.fuera&&M.dist(b)>3)return {x:b.x,z:b.z};return DONDE[k]?.(p)||(k==='luces'?{x:289,z:390}:null)},
 insignia(d){bici(d,31,61,.60,false)},
 dibujo(d){
  cielo(d,C.cielo,.58);sol(d,284,32,13);nube(d,72,30,.9);nube(d,206,22,.7);mar(d,.44,.60);suelo(d,C.tierra,.62);pino(d,22,176,128);pino(d,304,170,96)
  d.forma('M262 214L262 196Q290 206 320 210L320 214Z',C.madera).forma('M264 214L278 214L278 222L264 222Z','#c9764a')
  bici(d,158,222,1.36);monigote(d,'yo',{x:148,y:226,h:150,cara:'risa',md:[30,-72],mi:[-34,-92],sinPiernas:true})
  d.raya('M146 146Q168 152 162 178','#4a78c0',{g:11}).linea('M140 150Q160 156 155 180M152 142Q176 150 168 180').forma('M152 178L172 178L174 186L152 187Z',C.rojo)
 },
 musica:{aire:'swing',ritmo:150,acordes:'G C D G',timbre:'silbido',melodia:'D5 .5, G5 .5, B5 1, A5 .5, G5 .5, E5 1, E5 .5, G5 .5, A5 1, C6 .5, B5 .5, A5 1, B5 .5, A5 .5, F#5 1, G5 2'}
}
