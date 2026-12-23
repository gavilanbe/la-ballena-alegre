// Pictogramas de la señalética del camping. Negro macizo sobre chapa blanca,
// extremos redondos y figuras con cabeza suelta, como en el cartel de flechas
// que había junto al paseo (foto 387190385 de oeleboele). Dibujo propio.
//
// Cada uno es una lista de trazos en una cuadrícula de 64 × 64:
//   f: relleno     sN: línea de grosor N     b: hueco     bN: línea hueca
// El hueco toma el color de la chapa, así que sirven en blanco, amarillo o azul.
// Con «@a» una pieza se mueve al pasar por encima (ver `gestosPicto`).
const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`
const r=(x,y,w,h,k=0)=>k?`M${x+k} ${y}h${w-2*k}a${k} ${k} 0 0 1 ${k} ${k}v${h-2*k}a${k} ${k} 0 0 1 ${-k} ${k}h${2*k-w}a${k} ${k} 0 0 1 ${-k} ${-k}v${2*k-h}a${k} ${k} 0 0 1 ${k} ${-k}Z`:`M${x} ${y}h${w}v${h}h${-w}Z`
const rayos=(x,y,a,b,n,g=0)=>Array.from({length:n},(_,i)=>{
 const u=Math.PI*2*i/n+g,p=v=>+v.toFixed(2)
 return `M${p(x+a*Math.cos(u))} ${p(y+a*Math.sin(u))}L${p(x+b*Math.cos(u))} ${p(y+b*Math.sin(u))}`
}).join('')
const poligono=(x,y,a,n,g=-Math.PI/2)=>'M'+Array.from({length:n},(_,i)=>(x+a*Math.cos(g+Math.PI*2*i/n)).toFixed(2)+' '+(y+a*Math.sin(g+Math.PI*2*i/n)).toFixed(2)).join('L')+'Z'
const estrella=(x,y,a,b,n=5)=>'M'+Array.from({length:n*2},(_,i)=>{
 const u=-Math.PI/2+Math.PI*i/n,k=i%2?b:a
 return (x+k*Math.cos(u)).toFixed(2)+' '+(y+k*Math.sin(u)).toFixed(2)
}).join('L')+'Z'
const olas=(x,y,n,p=7,h=5)=>`M${x} ${y}q${p/2} ${-h} ${p} 0`+`t${p} 0`.repeat(n-1)
const flecha='M6 21.4H28L23.7 10H42L58 32L42 54H23.7L28 42.6H6Z'
const cuerpo='M1 71Q13 52 49 53C116 51 142 108 105 193Q89 229 83 268Q70 242 77 218Q61 222 42 220Q62 191 98 196Q93 156 59 138Q11 133 3 103Q7 88 1 71Z'
// La ballena de la torre, reducida a la misma cuadrícula.
const aBallena=(d,k=.215,x=17,y=1)=>{let i=0;return d.replace(/-?[0-9.]+/g,n=>(+n*k+(i++%2?y:x)).toFixed(1)+' ')}
const balon=(x,y,k)=>{
 const p=(a,d)=>[(x+d*Math.cos(a)).toFixed(1),(y+d*Math.sin(a)).toFixed(1)].join(' ')
 let lineas='',manchas=''
 for(let i=0;i<5;i++){
  const a=-Math.PI/2+i*Math.PI*.4
  lineas+=`M${p(a,k*.36)}L${p(a,k*.72)}`+`M${p(a-.36,k*.86)}L${p(a,k*.7)}L${p(a+.36,k*.86)}`
  manchas+=`M${p(a-.33,k)}L${p(a-.25,k*.79)}L${p(a,k*.66)}L${p(a+.25,k*.79)}L${p(a+.33,k)}Z`
 }
 return `s3.4:${c(x,y,k)}|f:${poligono(x,y,k*.37,5)}|s2.6:${lineas}|f:${manchas}`
}
const pictos={
 // Direcciones y mandos
 flecha:`f@a:${flecha}`,
 volver:`f@a:M58 21.4H36L40.3 10H22L6 32L22 54H40.3L36 42.6H58Z`,
 arriba:'f@a:M42.6 58V36L54 40.3V22L32 6L10 22V40.3L21.4 36V58Z',
 abajo:'f@a:M42.6 6V28L54 23.7V42L32 58L10 42V23.7L21.4 28V6Z',
 entrar:'s5.5:M31 8H54V56H31|f@a:M4 25.5H22L18.5 15H31L44 32L31 49H18.5L22 38.5H4Z',
 salir:'s5.5:M33 8H10V56H33|f@a:M20 25.5H38L34.5 15H47L60 32L47 49H34.5L38 38.5H20Z',
 cerrar:'s8:M15 15L49 49M49 15L15 49',
 mas:'s8:M32 12V52M12 32H52',menos:'s8:M12 32H52',
 ok:'s8:M10 34L25 49L54 16',
 pausa:`f:${r(14,10,13,44,2)}${r(37,10,13,44,2)}`,
 play:'f:M15 8L57 32L15 56Z',
 parar:`f:${r(12,12,40,40,3)}`,
 grabar:`f:${c(32,32,20)}`,
 rebobinar:'f:M32 10V54L4 32ZM60 10V54L32 32Z',
 girar:'s8.6@a:M14.6 41.4A20 20 0 1 0 17 19.4|f@a:M28.6 27.6L6.4 25L19 7Z',
 goma:`f:M35 7L58 25L33.6 53H20L6 42Z|b4.4:M19.6 25.6L43.6 43.4|s5:M37 54.4H57`,
 avanzar:'f:M32 10V54L60 32ZM4 10V54L32 32Z',
 buscar:`s6:${c(26,26,16.5)}|s8.5:M39 39L56 56`,
 centrar:`s5:${c(32,32,17)}|f:${c(32,32,5.5)}|s5:M32 4V15M32 49V60M4 32H15M49 32H60`,
 ayuda:`s8.5:M19 21C19 6 45 6 45 21C45 31 32 31 32 42|f:${c(32,55,5.4)}`,
 info:`f:${c(31,10,6.5)}M20 22H38V51H45V58H19V51H26V29H20Z`,
 estrella:`f:${estrella(32,34,27,11.6)}`,
 corazon:'f:M32 57C8 40 4 28 6 19C9 7 25 5 32 18C39 5 55 7 58 19C60 28 56 40 32 57Z',
 lista:`f:${c(9,14,4.6)}${c(9,32,4.6)}${c(9,50,4.6)}|s7:M22 14H57M22 32H57M22 50H57`,
 // El cartel en miniatura: abre el menú
 cartel:`f:${r(5,9,54,12.6,2)}${r(5,25,54,12.6,2)}${r(5,41,54,12.6,2)}|b:M9 13.6H14L13 11H17L20.5 15.3L17 19.6H13L14 17H9ZM9 29.6H14L13 27H17L20.5 31.3L17 35.6H13L14 33H9ZM9 45.6H14L13 43H17L20.5 47.3L17 51.6H13L14 49H9Z${r(26,12,6.6,6.6)}${r(36,12,6.6,6.6)}${r(46,12,6.6,6.6)}${r(26,28,6.6,6.6)}${r(36,28,6.6,6.6)}${r(46,28,6.6,6.6)}${r(26,44,6.6,6.6)}${r(36,44,6.6,6.6)}${r(46,44,6.6,6.6)}`,
 // Lo que se abre desde el cartel
 gota:'f:M32 4.6C25 18 13.6 27.4 13.6 40.4a18.4 18.4 0 0 0 36.8 0C50.4 27.4 39 18 32 4.6Z|b3.6:M22 40.6a10 10 0 0 0 8.6 9.8',
 caminar:`f:${c(35,10,6.2)}M30 6.2C23 8 20.6 15 24.4 22L31.6 16.6Z${r(16.5,21,11.5,17,4.6)}|s9:M34 24L31.8 37|s5.2@a:M34.6 23.4L40.4 31.6L48.4 29.6|s6.8@b:M32 38.4L39.4 46.6L40.6 57|s6.8@c:M31.4 38.4L26.4 48.4L17.6 55.6`,
 plano:`f:M5 15.5L23 9L41 15.5L59 9V48.5L41 55L23 48.5L5 55Z|b2.8:M23 10V48M41 16V54|b@a:M32 45C25 36 22.6 32 22.6 27.4a9.4 9.4 0 0 1 18.8 0C41.4 32 39 36 32 45Z|f@a:${c(32,27.4,4)}`,
 avioneta:`f@a:M13 31C13 25 21 22.6 31 22.6H45.6L54 11.6H59.6L57.4 28.4C52 34.6 41 37.6 28 37.6C18 37.6 13 36 13 31Z|f@a:M27 17.6C29.6 14.6 36 14.6 38 19V23H25Z|b2.6@a:M31 15.6V22|b@a:M22 29.4H45L41.6 33H25.6Z|s4@a:M10.6 19V43M25 37L22.6 45M36 37L38 44|f@a:${c(22,47,4)}${c(38.4,46.6,4)}`,
 cinta:`f:${r(4,13,56,38,5)}|b:${r(10.5,19.5,43,15.6,2)}|f@a:${c(22,27.4,5.6)}|f@b:${c(42,27.4,5.6)}|b2.4@a:${rayos(22,27.4,0,3.6,3)}|b2.4@b:${rayos(42,27.4,0,3.6,3)}|b2.6:M17.6 51L21 41.4H43L46.4 51|b:${c(26,46.4,1.5)}${c(38,46.4,1.5)}`,
 cromos:`f:M9 17L35 9L49 47L23 56Z|b2.8:M15.6 20.6L32.4 15.4L42.4 43.4L25.6 49.2Z|b@a:${estrella(29,32.4,9,4)}|s4.2:M44 13L57 17L52 44`,
 chapa:`f:${estrella(32,32,28,24.4,21)}|b2.4:${c(32,32,19.4)}|b@a:${estrella(32,32.8,14,6)}`,
 album:`f:${r(4,12,56,40,3)}|b@a:${r(41,18,13,15.6)}|f@a:${c(47.5,25.8,3.8)}|b2.8:M10.6 24H31M10.6 31H31|b2.8:M36 18V46|b2.8:M42 40.4H54M42 46H51`,
 camara:`f:M8 18H18.6L23.4 9.6H40.6L45.4 18H56a4 4 0 0 1 4 4V50a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4Z|b:${c(32,35,12.6)}|f@a:${c(32,35,7.8)}|b:${c(52,25,2.8)}`,
 fotos:`s4:M16 21V7H57V39H50|f:${r(5,17,43,40,2)}|b:${r(10,22,33,24.6)}|f:M10 46.6V41L18.6 31.4L26 39L32.6 33.6L43 43V46.6Z|f:${c(35.6,28.2,3)}`,
 radio:`f:${r(4,20,56,35,5)}|s4.6:M14 19V9.6H50V19|b:${c(17.6,38.6,9)}${c(46.4,38.6,9)}${r(27.6,33,8.8,10.6,1)}|f@a:${c(17.6,38.6,4.6)}|f@a:${c(46.4,38.6,4.6)}|b2.8:M27.8 26.6H54|b:${c(12.6,26.6,2)}${c(20.6,26.6,2)}`,
 peine:'f:M10 12H54V26H10Z|s4.4:M14 26V50M21.4 26V50M28.8 26V50M36.2 26V50M43.6 26V50M51 26V50',
 ojo:`f:M3 32C14 13.6 50 13.6 61 32C50 50.4 14 50.4 3 32Z|b:${c(32,32,11.6)}|f:${c(32,32,7.4)}|b:${c(35,28.6,2.6)}`,
 cara:`f:${c(32,32,26)}|b:${c(23,27,3.6)}${c(41,27,3.6)}|b4.4:M20 39C24 47.6 40 47.6 44 39`,
 pantalon:'f:M14 8H50L54 56H37.6L32 28L26.4 56H10Z|b3:M14 16.4H50',
 zapatilla:'f:M6 24C12 28 18 27 22 18L40 32C48 36 58 35 58 44H6Z|f:M6 47.4H58V54H6Z|b3:M27 27L31 22M33 31.4L37 26.6',
 gorra:'f:M8 38C8 8 46 6 48 34L62 40C62 45 54 46 46 44C34 41 20 41 8 44Z',
 dado:`f:M14 6H50A8 8 0 0 1 58 14V50A8 8 0 0 1 50 58H14A8 8 0 0 1 6 50V14A8 8 0 0 1 14 6Z|b:${c(20,20,4.8)}${c(44,20,4.8)}${c(32,32,4.8)}${c(20,44,4.8)}${c(44,44,4.8)}`,
 ropa:'f@a:M22 8L6 16.6L11.6 31.4L18.6 28.4V56H45.4V28.4L52.4 31.4L58 16.6L42 8C39.4 14.6 24.6 14.6 22 8Z|b3.4@a:M20 32H44M20 40H44M20 48H44',
 bici:`s4.6@a:${c(14.4,42.6,10.4)}|s4.6@b:${c(49.6,42.6,10.4)}|s2@a:${rayos(14.4,42.6,0,9,3)}|s2@b:${rayos(49.6,42.6,0,9,3)}|s4.6:M14.4 42.6L25 23.6H43L49.6 42.6M25 23.6L31.6 42.6H14.4M31.6 42.6L43 23.6L40 13.6H48.4|s5.4:M18.6 19.8H30.4|f:${c(31.6,42.6,4)}`,
 sonido:'f:M5 23.6H16.6L33 9.6V54.4L16.6 40.4H5Z|s5.2@a:M41 23.4a12.6 12.6 0 0 1 0 17.2|s5.2@b:M48.4 15a24.6 24.6 0 0 1 0 34',
 mudo:'f:M5 23.6H16.6L33 9.6V54.4L16.6 40.4H5Z|s6:M42 24L58 40M58 24L42 40',
 sol:`f:${c(32,32,11.4)}|s5.4@a:${rayos(32,32,19,26,8)}`,
 atardecer:`f@a:M15 41a17 17 0 0 1 34 0Z|s5@a:M32 7.6V14M8.6 17.6L13.4 22.4M55.4 17.6L50.6 22.4|s5:${olas(4,51,4,14,8)}`,
 ajustes:`f:${c(44,20,14.6)}|b9:M44.6 19.4L58 6|s11.4:M18.6 45.4L38 26|b:${c(17.4,46.6,3.4)}`,
 mando:`f:M17 17H47C57 17 61.6 30 61.6 41C61.6 52 50 51 45.6 42.6H18.4C14 51 2.4 52 2.4 41C2.4 30 7 17 17 17Z|b4.6:M18.4 24.4V35.6M12.8 30H24|b@a:${c(42.6,33.4,3.3)}${c(49.6,26.6,3.3)}`,
 disquete:`f:M7 7H48.6L57 15.4V57H7Z|b:${r(18.6,7,24,16.4)}${r(14.6,31.6,34.8,20,1)}|f:${r(33.6,10,5.4,10.4)}|s3:M20 38.4H44M20 45H38`,
 carta:`f:${r(4,13,56,39,4)}|b3.6@a:M7 17.6L32 37L57 17.6`,
 farol:`s4:M32 3V12|f@a:M18 14H46Q58 32 46 50H18Q6 32 18 14Z|b2.8@a:M25 17Q17 32 25 47M39 17Q47 32 39 47|s4@a:M32 50V60`,
 tarro:`f:${r(15,4,34,9.6,2.4)}M12 24Q12 17 19 17H45Q52 17 52 24V52Q52 60 44 60H20Q12 60 12 52Z|b@a:${c(26,33,3.8)}${c(39,40,3.8)}${c(27,49,3.2)}`,
 gato:`f@a:M10 60C8 44 16 38 16 30L12 8L25 17Q32 15 39 17L52 8L48 30C48 38 56 44 54 60Z|b@a:${c(24.6,28,3)}${c(39.4,28,3)}|b2.6@a:M32 34V37M26 40Q32 44 38 40`,
 hielo:`f:M32 4L58 17L32 30L6 17ZM5 22L29.6 34.4V60L5 47ZM59 22V47L34.4 60V34.4Z|b2.6@a:M12 32V42M50 40L43 46`,
 rayuela:`s4.4:M22 46H42V61H22ZM12 31H52V46H12ZM32 31V46M22 16H42V31H22Z|s4.4@a:M20 16Q20 3 32 3Q44 3 44 16`,
 castillo:`f:M6 60V26H12V21H18V26H22V14H27V9H37V14H42V26H46V21H52V26H58V60Z|b:M26 60V48Q26 41 32 41Q38 41 38 48V60Z|s3@a:M32 9V2|f@a:M32 1L43 4.6L32 8Z`,
 escondite:`f:${c(32,18,14)}M10 60Q10 38 32 38Q54 38 54 60Z|b@a:M15 13H31V24H20Q15 24 15 19ZM33 13H49V19Q49 24 44 24H33Z`,
 altavoz:`f@a:M6 25H17L46 9V51L17 35H6Z|s5:M18 37L23 55|s4@a:M52 21Q57 30 52 39`,
 prismaticos:`f@a:M17 9H27V20H37V9H47L58 42A12 12 0 0 1 35 46V34H29V46A12 12 0 0 1 6 42Z|b@a:${c(17.6,44,5.6)}${c(46.4,44,5.6)}`,
 gente:`f:${c(22,19,9.4)}M4 56C4 40 12 32.6 22 32.6S40 40 40 56Z|f:${c(45,22,7.6)}M44.6 56C44.6 46 42.6 39.6 38.6 35C50 30 60 38 60 56Z`,
 libreta:`f:${r(12,5,42,54,4)}|b:${r(20,13,27,12,1)}|s4.4:M7 14H16M7 26H16M7 38H16M7 50H16|b2.8:M24 34H46M24 41H46M24 48H38`,
 torre:`f:${r(20.6,18.6,23,41.4)}${r(12,5,40,11.4,1)}|b:M26.4 27Q30 23.6 34 25.4C40 28 39 34 36.4 38Q37 32.6 32 31.4Q26 31.4 26.4 27Z|b2.8:M25.6 44.4H31M25.6 49.6H39M25.6 54.8H36.4|b3:M17.6 10.8H46.4`,
 ballena:`f:${aBallena(cuerpo)}${aBallena('M110 100Q131 123 161 112Q147 133 117 124Z')}|b:${aBallena('M3 73Q47 99 99 84Q61 118 3 102Q6 85 3 73Z')}|b:${c(37.6,16.6,1.3)}|f@a:${aBallena('M46 42Q41 14 46 0Q53-1 52 6Q48 17 48 42ZM38 43Q31 27 19 18Q18 11 24 11Q34 17 38 43ZM54 43Q60 16 72 12Q79 13 74 20Q64 24 54 43Z')}`,
 // Gente
 saludar:`f:${c(29,10.6,6)}${r(22,19,14,21,4.6)}|s5.4:M20.4 23.6V39|s5.4@a:M37.6 23L46.6 17.4L49 6|s6.2:M25.4 38V58M32.6 38V58|s3.2@a:M55 5Q58 10 55.6 15.4`,
 hablar:`f:M8 6H38a4 4 0 0 1 4 4V25a4 4 0 0 1-4 4H22L12.6 38V29H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z|b:${c(14.6,17.6,2.7)}${c(23,17.6,2.7)}${c(31.4,17.6,2.7)}|f@a:M47 21H56a4 4 0 0 1 4 4V43a4 4 0 0 1-4 4H52V57L41 47H27a4 4 0 0 1-3.6-3L33.4 34H40a7 7 0 0 0 7-7Z`,
 sentarse:`f:${c(27,10.6,6.2)}|s9.4:M27 23.6V37|s7:M28.6 40H43V56|s4.6:M15.6 22V58M15.6 46.6H35.4V58`,
 tumbona:`f:${c(17,14,6)}|s8.4:M18.6 26L31 37.6|s6.6:M32.6 38.6H46L55 43|s4.4:M7 21L27 45H60M27 45L20.6 57M50 45L54.4 57`,
 subir:'f:M5 58V48.6H18.6V38.4H32.2V28.2H45.8V18H59V58Z|f@a:M12.6 31V18.6H5.4L16 5L26.6 18.6H19.4V31Z',
 bajar:'f:M59 58V48.6H45.4V38.4H31.8V28.2H18.2V18H5V58Z|f@a:M44.6 5V17.4H37.4L48 31L58.6 17.4H51.4V5Z',
 saltar:`f:${c(34,9.6,5.9)}|s8.6:M33 20.4L30.6 32.4|s5.2@a:M35 20L47 13L52 5.4M31.6 20.4L19.6 15.6L15 7.6|s6.4:M31 34L40.6 39.6L36.6 50M30 34L19.4 38.4L21.6 48.6|s4.2:M14 58.4H25M33 58.4H46`,
 planear:`f@a:M5 25C8 3.6 56 3.6 59 25C54 19.6 46 19.6 41 25C37 19.6 27 19.6 23 25C18 19.6 10 19.6 5 25Z|s3.6@a:M32 8V33.6|f@a:${c(23.6,33.6,5)}|s7.4@a:M25.6 42L30 50|s4.4@a:M26.4 41L32.4 34.6|s5.2@a:M30.6 51.6L39 53L43.4 60M29.6 52L31.4 60.4`,
 usar:'s7.4@a:M27.4 38V15|f:M23.7 30.6L31 30.4C33 27 38 27.4 38.4 31C41 28.6 45 29.6 45.2 33C48 31.4 52 33 52 37V45C52 54.6 46.6 60 38 60H34C28.4 60 25.4 57 22 52L12.8 40.2C10.6 36.6 15.4 32.6 18.8 35.8L23.7 40.6Z|s3.2@a:M16.4 16a11 11 0 0 1 22 0',
 comer:`f:${c(23,10.6,6)}|s9:M23 23V37.6|s6.6:M24.6 40.6H36V57|s5@a:M24.6 24L33.6 30.6L31.4 19.6|s4.6:M12.6 23V57M12.6 46H29|s4.6:M41 34H60M50.6 34V57`,
 // Agua
 piscina:`f:${c(32,10.6,6)}${r(24.6,19,14.8,22,4.4)}${r(24.6,36,6.2,23,1)}${r(33.2,36,6.2,23,1)}|s4.8:M21 24V38.4M43 24V38.4|s3.4@a:${olas(3,46,2,8,5)}${olas(3,53,2,8,5)}${olas(3,60,2,8,5)}${olas(45,46,2,8,5)}${olas(45,53,2,8,5)}${olas(45,60,2,8,5)}`,
 nadar:`f:${c(46.4,29,6.2)}|s8@a:M35 35L17 41|s5.8@a:M34.6 34L25.6 21.4L38 16|s4.6:${olas(4,51,4,14,8)}${olas(4,60,4,14,8)}`,
 mar:`s6@a:${olas(4,20,4,14,10)}|s6:${olas(4,36,4,14,10)}|s6@b:${olas(4,52,4,14,10)}`,
 ducha:'s5.4:M13 59V17a9.4 9.4 0 0 1 18.8 0V21|f:M20 27C20 19 43.6 19 43.6 27V30H20Z|s4@a:M24 37V42M31.8 37V42M39.6 37V42M22 48V54M31.8 48V54M41.6 48V54',
 fuente:`f:${c(29,5.6,3.4)}M16.6 19C17 9.4 41 9.4 41.4 19Z${r(20.4,21.6,17.2,29,1)}${r(13.6,51.6,31,8,2)}|b2.6:M21 27.6H37|s5:M37 33.6H49.4V37|f@a:M49.4 41C53.4 46.6 54.6 48.6 54.6 51a5.2 5.2 0 0 1-10.4 0C44.2 48.6 45.4 46.6 49.4 41Z`,
 inodoro:`f:${r(9,5,18,30,3.4)}M9 38H58C58 48.6 51 54 42 55V60H21V52.6C13.4 50 9 45 9 38Z|s5.6:M31 34H56|f@a:M42 8.6C46.6 15 48 17.4 48 20.2a6 6 0 0 1-12 0C36 17.4 37.4 15 42 8.6Z`,
 pompa:`s5.2:${c(26.6,37,20)}|s4.4:M15.4 36.4a11.8 11.8 0 0 1 9.4-10.6|s4.6@a:${c(52,15.4,7.6)}|f@b:${c(57.4,35,3.2)}`,
 barquito:`f:M32 3.4L44.6 28.6H19.4Z|f:M3.6 25.6L19.6 33.6H44.4L60.4 25.6L50.6 48H13.4Z|s4.6@a:${olas(7.4,57.4,4,12.3,6.4)}`,
 lavabo:'f:M5 32H59C59 44 52 50 43 51V59H21V51C12 50 5 44 5 32Z|s6:M20 30V15a8.6 8.6 0 0 1 17.2 0V17|s4@a:M37.2 23.6V28',
 playa:'f@a:M8 33.4C4 14 27 1 47 12.6L40 15.2C37 13.4 33 14.4 31.6 18.4C26 17.4 21 19.6 19.4 25.6C14.6 25 10 27.6 8 33.4ZM48.6 13.6C56 19 59.6 27 58.4 35C54 31 49.4 30.4 45.6 32.4L42.6 16.4Z|s4.4@a:M36 17.6L44 57|s4.6:M6 58H58',
 espigon:`f:M4 41L13 27L27 25L33 36L29 46H6ZM31 27L40 18L53 22L58 34L49 44L36 42Z|s4.8:${olas(4,56,4,14,8)}`,
 toalla:'f:M14 8H46a6 6 0 0 1 6 6V50H44V56H14Z|b3:M14 40H44M14 46H44|b3:M44 14V50',
 // Comer y comprar
 bar:`f:M5 29H28.6V42a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6Z|s4:M28.6 32.4H31.4a4.8 4.8 0 0 1 0 9.6H28|s4:M3.6 53.6H34|s3.4:M39 19H60L56.4 54H42.6Z|f@a:${poligono(47,34,5.4,4,.3)}${poligono(52.4,43.4,5.4,4,.1)}|f:M30 17a10 10 0 0 1 20 0Z|b1.7:M40 17V9.6M40 17L34.6 11.6M40 17L45.4 11.6`,
 restaurante:`s3.8:${c(32,32,17)}|f:${c(32,32,11.6)}|s2.8:M4.4 8V20M8.6 8V20M12.8 8V20|f:M3 20H14.2C14.2 26 12 28 11 28.6V56H6.2V28.6C5.2 28 3 26 3 20ZM53 10C60 10 61 18 61 30V34H57.6V56H53Z`,
 pollo:'f:M6 46C4 27 17 21 30 21C40 21 46 24 50.6 28.6L55.6 24a4 4 0 1 1 4.6 4.6L54 34.4C59 39 59 43 58.6 46Z|b2.6:M27.6 46C26 35 38 30 47.6 33|f:M3 49H61V52C61 57 57 59.6 52 59.6H12C7 59.6 3 57 3 52Z|s3@a:M21 3.6C25.4 8 17.4 11 21 16M30 3.6C34.4 8 26.4 11 30 16M39 3.6C43.4 8 35.4 11 39 16',
 pizza:`f:M4 17C20 5 44 5 60 17L33.6 59a2 2 0 0 1-3.4 0Z|b3.2:M9.6 24C24 14.6 40 14.6 54.4 24|b:${c(26,30,3.8)}${c(38.6,32,3.8)}${c(31.6,44,3.4)}`,
 helado:`f:M16 34H48L34 60a2.2 2.2 0 0 1-4 0Z|f@a:M14 29C12 27 12 22 15.6 20.6C15 10 23 5 32 5S49 10 48.4 20.6C52 22 52 27 50 29Z|b2.2:M24 34L39 50M40 34L25 50`,
 polo:`f:${r(18,4,28,40,13)}|b3.2:M27 15V33M37 15V33|s6.4:M32 45V58`,
 super:`s5:M3 10.6H12L20 43H53|f:M14 17H60L54.4 36.6H19Z|b2.6:M27 17V37M37 17V37M47 17V37|f@a:${c(24.6,53,4.8)}${c(47.6,53,4.8)}`,
 cesta:'s4.6:M15 27C16 5 48 5 49 27|f:M4 25H60V33H56L52 57H12L8 33H4Z|b3:M22 38V51M32 38V51M42 38V51',
 lavadora:`f:${r(10,4,44,56,4)}|b:${r(15.6,9.6,14,4.6,1)}${c(46.6,12,2.8)}${c(32,37.4,15)}|f:${c(32,37.4,10.6)}|b3@a:M23 38.4Q27.4 34 32 38.4T41 38.4`,
 euro:`f:${c(32,32,27)}|b5.4:M43.6 22C36 13.6 21.6 18 21.6 32S36 50.4 43.6 42|b4.2:M14.6 28.4H36M14.6 35.6H34`,
 // Jugar
 balon:balon(32,32,25),
 tenis:`f:${c(27,11,5.8)}|s9:M36 23.4L41.6 34|s5.2:M37 20.6L55 17M35 21.6L28.6 36L21.6 41.6|s2.8@a:M10.6 26.4a7 8.4 -34 1 0 9.4 14Q16 36 10.6 26.4Z|s6.4:M41 36.6L51 48M47.4 37L60 52.6`,
 petanca:`f:${c(19,43,13)}${c(46,46,10.4)}|b2.4:M9 37Q19 45 29 37M9 47Q19 55 29 47M38 42Q46 48 54 42|f@a:${c(38,19,4.6)}|s3@a:M44 13Q50 9 55 9.6M45 20Q51 18 56 19.6`,
 pingpong:`f:M22 7C34 3 46 14 43.4 28C42.6 32 40 35 37 37L43 46L36 51L30 42C18 45 7 36 7 25C7 16 13 10 22 7Z|b2.6:M12 32L31.6 40.6|f@a:${c(54,47,5)}`,
 billar:`f:${c(36,30,23)}|b:${c(36,30,10.6)}|s2.8:${c(36,26.4,3)}${c(36,33.6,3.6)}|s4.6@a:M4 60L16 48`,
 futbolin:`s4.6:M3 21H61|f:${c(32,11,6.4)}${r(24.6,19,14.8,22,2)}${r(22,40,20,7,2)}|b2.4:M32 28V40|f@a:${c(52,53,5.4)}`,
 arcade:`f:${r(6,42,52,16,4)}|s6.4@a:M27 43L31 20|f@a:${c(32,14,9)}|b:${c(47,50,3.6)}`,
 columpio:`s4.8:M6 59L17 7H47L58 59|s3@a:M27 8L35.6 38|f@a:${c(41.6,20.6,5.2)}|s7@a:M40.4 28.6L36.6 37|s5@a:M37 39.4L47.4 38.6L52 47|s4@a:M40 28.6L32.4 26`,
 parque:`s5@a:M6 45L58 33|f:M24.6 60L32 41L39.4 60Z|f@a:${c(13,16.6,5.2)}${c(50.6,8,5.2)}|s3@a:M45.6 6L41 2.6M55.6 6L60.4 2.6|s7@a:M13.6 26L14.6 36M50.6 17L50.6 27|s4@a:M14.6 26.4L23 32V40M50 17.4L42 24V32|s5@a:M15.6 38L22.6 47M50 29.4L43.6 40`,
 tobogan:`s4.4:M8 59V14M19.6 59V14M8 26H19.6M8 37H19.6M8 48H19.6|s6:M19.6 18H24C38 18 33 51 60 53|f@a:${c(38.6,13,5.6)}|s7.4@a:M37 22.4L41 33|s5@a:M42.6 35.4L52.6 40.4M38 24L46.4 27`,
 trepar:`s4:M4 58C6 20 58 20 60 58M12.6 38H51.4M20 28L16 58M44 28L48 58|f@a:${c(32,8.6,5.4)}|s7@a:M32 17.6V27.6|s4.4@a:M31 18L23 26M33 18L41 26`,
 muelle:`f@a:M10 24Q18 33 27 27Q26 8 41 7Q55 7 54 20L61 23L53 27C52 42 12 45 10 24Z|b@a:${c(44.6,16.6,2.2)}|s4.6:M32 42L42 46L22 51L42 56|s5:M18 60H46`,
 nota:'f@a:M22 9.6L54 4V45.6C54 50 49 53.6 44 53.6S36 51 36 47.6C36 43 41 40 47.6 40.6V19.6L28.6 23V52C28.6 56.6 23.6 60 18.6 60S10.6 57.4 10.6 54C10.6 49.4 15.6 46.4 22 47Z',
 baile:`f@a:${c(33,9.6,5.8)}|s8.6:M32 20.6L30.6 33.6|s5.2@a:M33.4 20L45 15L49.4 5M31 20.6L19 25L13.6 16.6|s6.4:M31 35.6L41 43.6L37 57M30.6 35.6L20.6 44.6L25 57`,
 disco:`f@a:${c(32,37,22)}|s3.6:M32 4V14|b2.2@a:M32 15V59M10.6 37H53.4M14 26.6H50M14 47.4H50M22 17.6Q14.6 37 22 56.4M42 17.6Q49.4 37 42 56.4`,
 bandera:`s5:M12 60V5|f@a:M15 7H58V40H15Z|b@a:${r(23.6,7,8.6,11)}${r(40.8,7,8.6,11)}${r(15,18,8.6,11)}${r(32.2,18,8.6,11)}${r(49.4,18,8.6,11)}${r(23.6,29,8.6,11)}${r(40.8,29,8.6,11)}|s2.4@a:M15 7H58V40H15`,
 crono:`f:${c(32,37,22.6)}${r(26,3,12,8,2)}|s5.6:M49.6 13L55 18.4|b:${c(32,37,15.6)}|s4.4@a:M32 37V27|f:${c(32,37,3)}`,
 // Sitios
 tienda:'s4.6:M27.4 5L35 19M36.6 5L29 19|f:M32 14L60 57H4Z|b@a:M32 29L46 57H18Z',
 caravana:`f:M6 21a7 7 0 0 1 7-7H45C53 14 58 21 58 30V46H6Z|b:${r(12,20.4,14,10.6,1.6)}${r(32,20.4,15,10.6,1.6)}|s4.4:M57 44.4H63|b:${c(25,46.4,9)}|f@a:${c(25,46.4,6.8)}|b@a:${c(25,46.4,2.4)}|s4.4:M46 46V55`,
 bungalo:`f:M2 27L31 7L62 27V32.4H2Z${r(8,32,34,24)}|b:${r(27,37,9,19)}${r(12.6,37.6,9.6,8.6)}|s4.4:M55 31V56M42 44.6H55M3 58H61`,
 pina:'f:M32 5C46 15 51 28 48 41C46 52 40 58 32 59C24 58 18 52 16 41C13 28 18 15 32 5Z|b2.6:M20 24L44 46M17 36L35 55M27 14L48 33M44 24L20 46M47 36L29 55M37 14L16 33',
 piedra:'f@a:M20 9C27 3 41 4 47 11C52 18 49 27 41 29H25C16 28 13 16 20 9Z|f:M9 46C12 39 22 38 32 38S53 39 56 46C58 53 52 58 32 58S6 54 9 46Z|s3:M10 30L16 34M54 30L48 34',
 cabana:'s5:M25 4L49 39M39 4L15 39|f@a:M32 13L58 58H42C42 47 38 41 32 41S22 47 22 58H6Z|b2.6:M27 28L20 40M37 28L44 40M32 23V33M16 50L13 56M48 50L51 56',
 pierna:'f:M19 5H34L32.6 25L41 42.6C45 44.6 51.6 45 53.4 49.6C54.4 52.6 53 54.6 50 54.6H36.6C33.6 54.6 32.4 53.4 31.4 50.6L20.4 28.6Z|s3.6@a:M5 59.4H60M7 53L17 48M6 45.6L19 56M22 58L27 49M56 41L61 52M50 38.6L61 42',
 pino:'s5.4:M32 60V30|s3.8:M32 46L23 35M32 42L42 32|f@a:M6 24C3 12 19 5 31 8C44 2 62 11 58.6 23C57 32 45 34 37 30.6C28 36 8 36 6 24Z',
 bosque:'s4.4:M20 60V32M46 60V40|f@a:M3 23C2 12 12 7 21 9C32 5 41 13 38 23C36 31 27 32 21 29.6C14 33 4 32 3 23Z|f@b:M31 35C30 27 38 23.6 46 25C55 22 63 29 60 36C58 42 51 43 46 41C40 44 32 42 31 35Z',
 wc:`f:${c(16,10.4,5.8)}${r(8,18.4,16,21,4.4)}${r(10.6,34,5,24,1)}${r(16.4,34,5,24,1)}|f:${c(47.6,10.4,5.8)}M47.6 18.4C41 18.4 40 21 39 24.6L34.6 42H41.4V58H46.6V42H48.6V58H53.8V42H60.6L56.2 24.6C55.2 21 54.2 18.4 47.6 18.4Z|s2.8:M30.6 6V58`,
 recepcion:`f@a:M8 43C8 13.6 56 13.6 56 43Z|f:${r(4,47,56,9.6,3)}|f@a:${r(28,10,8,8,2)}|s3.8@a:M13 15L8 9.4M51 15L56 9.4M32 7V2.6`,
 llave:`s6:${c(20,20,12)}|s7:M28.6 28.6L55 55|s6:M44 44L52 36M52.6 52.6L59 46`,
 telefono:`f@a:M4 23C4 5 60 5 60 23V31H45.6V22.6C38 19.6 26 19.6 18.4 22.6V31H4Z|f:M19 27H45L57 57H7Z|b:${c(32,42.6,8.6)}|f:${c(32,42.6,3.8)}`,
 ordenador:`f:${r(4,7,56,39,4)}|b:${r(9.6,12.6,44.8,27.8,1)}|f:M25 46H39L43 57H21Z|s4@a:M16.6 21L24 27L16.6 33M29 33H41`,
 lavacoches:`f:M9 41L15.6 28H48.4L55 41V54H9Z${r(11,50,9,9.6,2)}${r(44,50,9,9.6,2)}|b:M18.6 32H45.4L49 39.4H15Z${c(16.4,46,2.6)}${c(47.6,46,2.6)}|s4@a:M16 6V11M32 6V11M48 6V11M24 14.6V19.6M40 14.6V19.6`,
 almacen:`f:M4 57V35C4 5 60 5 60 35V57Z|b:${r(22.6,33,18.8,24)}|b2.6:M12.6 55V33C13 24 18 18.6 24 16M51.4 55V33C51 24 46 18.6 40 16`,
 puerta:`s5:M12 59V6H46V59|f@a:M17 9.6L39 15.6V59L17 55Z|b@a:${c(33,36,2.6)}|s5:M4 59H60`,
 calle:'s5.4:M43 34V60|f:M60 6.6H22L4 21.6L22 36.6H60Z',
 gasolina:`f:${r(9,6,31,52,3)}|b:${r(15,13,19,13,1)}|s4.6:M41 30h4.6q4 0 4 4v13a4.6 4.6 0 0 0 9.2 0V24L49 14|s5:M6 58H43`,
 panel:`f:${r(4,8,56,34,2)}|s5:M13 42V60M51 42V60|b2.8:M10.6 16H28M10.6 23H28M10.6 30H22|b:${r(33,14,21,22)}|f@a:${c(43.6,25,4.6)}`,
 mirar:`f:M3 32C16 9.6 48 9.6 61 32C48 54.4 16 54.4 3 32Z|b:${c(32,32,12.6)}|f@a:${c(32,32,7)}`,
 parking:'f:M14 6H36C48 6 53 13 53 23S48 40 36 40H26V58H14Z|b:M26 16H34.6C39 16 41 18.6 41 23S39 30 34.6 30H26Z',
 // Cosas
 campana:`f@a:M32 6C35 6 36 8 36 11C46 13 49 21 49 31C49 41 52 44 56 48H8C12 44 15 41 15 31C15 21 18 13 28 11C28 8 29 6 32 6Z|f@b:${c(32,55,5.4)}`,
 concha:'f:M25 58L23.6 52C8 44 3 31 8 18.6C13 7 24 6 32 6S51 7 56 18.6C61 31 56 44 40.4 52L39 58Z|b2.8:M32 50V14M26.6 49L19.6 16M37.4 49L44.4 16M22 46L10.6 27M42 46L53.4 27',
 iman:'s12:M15 10V31a17 17 0 0 0 34 0V10|b3.4:M7 19.6H23M41 19.6H57',
 rayo:'f:M39 3L10 36H27.6L23 61L54 25.6H35.6Z',
 freno:`s5:${c(32,32,24)}|s7:M32 17V35|f:${c(32,45,4.4)}`,
 sombrilla:'f@a:M4 31C6 -1 58 -1 60 31C54 26 47.6 26 42 31C36 26 28 26 22 31C16.4 26 10 26 4 31Z|s4.6:M32 26V58|s5:M20 59H44',
 maleta:`f:${r(4,20,56,36,4)}|s5:M22 19V9H42V19|b3:M15 20V56M49 20V56`,
 trofeo:'f:M16 6H48V22C48 34 42 40 36 41.6V50H46V58H18V50H28V41.6C22 40 16 34 16 22Z|s4.6:M16 12H7C7 24 12 29 18 30M48 12H57C57 24 52 29 46 30',
 tijeras:`s4.6:${c(14,48,8)}${c(50,48,8)}|s5:M19 42L46 6M45 42L18 6`
}
const alias={x:'cerrar',minus:'menos',plus:'mas',north:'flecha',jump:'saltar',menu:'cartel',vol:'sonido',mute:'mudo',sun:'sol',sunset:'atardecer',
 cam:'camara',photos:'fotos',map:'plano',music:'nota',shirt:'ropa',enter:'entrar',leave:'salir',stairs:'subir',down:'bajar',star:'estrella',bell:'campana',
 pine:'pino',flag:'calle',tower:'torre',shell:'concha',swing:'columpio',drop:'ducha',ball:'balon',cup:'bar',slide:'tobogan',meal:'restaurante',
 pin:'usar',habla:'hablar',seat:'sentarse',
 // Nombres del cuaderno anterior
 bolsa:'maleta',musica:'nota',llama:'campana',premio:'trofeo',agua:'piscina',et:'gente'}
const nombre=n=>pictos[n]?n:alias[n]||'usar'
export const hayPicto=n=>!!(pictos[n]||alias[n])
export const nombresPicto=Object.keys(pictos)
// Movimiento de cada pieza suelta: [giro, x, y, escala, centro x, centro y, compás]
const gestos={
 flecha:{a:t=>({x:3.4*Math.sin(t*6)})},volver:{a:t=>({x:-3.4*Math.sin(t*6)})},entrar:{a:t=>({x:3*Math.sin(t*6)})},salir:{a:t=>({x:3*Math.sin(t*6)})},
 arriba:{a:t=>({y:-3*Math.sin(t*6)})},abajo:{a:t=>({y:3*Math.sin(t*6)})},
 caminar:{a:t=>({g:.34*Math.sin(t*8),c:[34.6,23.4]}),b:t=>({g:.53-.53*Math.cos(t*8),c:[32,38.4]}),c:t=>({g:-.53+.53*Math.cos(t*8),c:[31.4,38.4]})},
 plano:{a:t=>({y:-4*Math.abs(Math.sin(t*5))})},avioneta:{a:t=>({y:1.8*Math.sin(t*4),g:.07*Math.sin(t*3),c:[34,30]})},
 cinta:{a:t=>({g:-t*3,c:[22,27.4]}),b:t=>({g:-t*3,c:[42,27.4]})},
 chapa:{a:t=>({g:.28*Math.sin(t*5),c:[32,32.8]})},album:{a:t=>({g:.1*Math.sin(t*6),c:[47,26]})},
 camara:{a:t=>({s:1-.42*Math.max(0,Math.sin(t*7)),c:[32,35]})},
 radio:{a:t=>({s:1+.3*Math.max(0,Math.sin(t*9)),c:[0,0],propio:1})},
 ropa:{a:t=>({g:.09*Math.sin(t*5),c:[32,6]})},
 bici:{a:t=>({g:t*4,c:[14.4,42.6]}),b:t=>({g:t*4,c:[49.6,42.6]})},
 pompa:{a:t=>({y:-3*Math.abs(Math.sin(t*3))}),b:t=>({y:-2.4+2.4*Math.sin(t*4)})},barquito:{a:t=>({x:3*Math.sin(t*3)})},
 sonido:{a:t=>({x:1.6*Math.sin(t*9)}),b:t=>({x:2.6*Math.sin(t*9-.9)})},
 sol:{a:t=>({g:t*.8,c:[32,32]})},atardecer:{a:t=>({y:2*Math.sin(t*2.4)})},
 mando:{a:t=>({s:1+.2*Math.sin(t*8),c:[46,30]})},carta:{a:t=>({y:2*Math.sin(t*5)})},
 saludar:{a:t=>({g:.26*Math.sin(t*8),c:[37.6,23]})},mar:{a:t=>({x:3*Math.sin(t*3)}),b:t=>({x:-3*Math.sin(t*3)})},
 piscina:{a:t=>({x:1.6*Math.sin(t*4)})},ballena:{a:t=>({y:-1.4+1.4*Math.sin(t*7)})},
 campana:{a:t=>({g:.2*Math.sin(t*9),c:[32,6]}),b:t=>({x:5*Math.sin(t*9-.7)})},recepcion:{a:t=>({g:.05*Math.sin(t*12),c:[32,44]})},
 pollo:{a:t=>({y:-1.6+1.6*Math.sin(t*4)})},parque:{a:t=>({g:.16*Math.sin(t*3),c:[32,41]})}
}
export function gestoPicto(n,pieza,t){return gestos[nombre(n)]?.[pieza]?.(t)}
export const conGesto=n=>!!gestos[nombre(n)]
const partes=new Map()
function leer(n){
 n=nombre(n)
 if(!partes.has(n))partes.set(n,pictos[n].split('|').map(s=>{
  const [,modo,ancho,pieza,d]=s.match(/^([fsb])([0-9.]*)(?:@([a-z]))?:(.*)$/s)
  return {hueco:modo==='b',ancho:+ancho||0,pieza,d}
 }))
 return partes.get(n)
}
export function picto(n,texto=''){
 return `<svg class="picto" aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">${leer(n).map(({hueco,ancho,pieza,d})=>{
  const tinta=hueco?'var(--chapa,#fffdf6)':'currentColor'
  return `<path${pieza?' class="p-'+pieza+'"':''} d="${d}" ${ancho?`fill="none" stroke="${tinta}" stroke-width="${ancho}"`:`fill="${tinta}"`}/>`
 }).join('')}${texto?`<text x="${n==='calle'?37:32}" y="${n==='calle'?28.4:40}" text-anchor="middle" font-family="Rotulo" font-size="${texto.length>1?19:22}" fill="var(--chapa,#fffdf6)" stroke="none">${texto}</text>`:''}</svg>`
}
// El mismo dibujo en un lienzo: texturas de los carteles 3D, plano y postales.
export function pintarPicto(g,n,x,y,lado,{tinta='#15181c',chapa='#fffdf6',t=null}={}){
 g.save();g.translate(x,y);g.scale(lado/64,lado/64);g.lineCap=g.lineJoin='round'
 for(const parte of leer(n)){
  const m=parte.pieza&&t!=null?gestoPicto(n,parte.pieza,t):null
  const camino=parte.camino||=new Path2D(parte.d)
  g.save()
  if(m&&!m.propio){
   if(m.c)g.translate(m.c[0],m.c[1])
   g.translate(m.x||0,m.y||0);if(m.g)g.rotate(m.g);if(m.s)g.scale(m.s,m.s)
   if(m.c)g.translate(-m.c[0],-m.c[1])
  }
  g.fillStyle=g.strokeStyle=parte.hueco?chapa:tinta
  if(parte.ancho){g.lineWidth=parte.ancho;g.stroke(camino)}else g.fill(camino)
  g.restore()
 }
 g.restore()
}
