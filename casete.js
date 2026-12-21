import {picto} from './pictos.js'

// La cinta de Mar, dibujada una sola vez para toda la interfaz. Cada sonido
// grabado es una pegatina en la etiqueta y mueve un poco de cinta de una bobina
// a la otra.
let serie=0
const diente=[0,60,120,180,240,300].map(a=>`<rect x="-3.2" y="-17.5" width="6.4" height="9" rx="1.6" transform="rotate(${a})"/>`).join('')
const tornillo=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="8.5" fill="#0c0e11"/><circle r="7" fill="#4b525b"/><path d="M-4.6-1.1h9.2v2.2h-9.2zM-1.1-4.6h2.2v9.2h-2.2z" fill="#14171b" transform="rotate(${(x*7+y)%90})"/></g>`
export const sonidosCinta=['bici','campana','columpio','tobogan','concha']
export function casete(que={}){
 const {hechas=0,titulo='Lo que suena en julio',cara='A',fondo='#fbd21a',pegatinas=sonidosCinta.map((p,i)=>[p,i<hechas])}=typeof que==='number'?{hechas:que}:que
 const id='cs'+ ++serie,k=Math.min(1,hechas/5),r1=74-31*k,r2=43+31*k
 const bobina=(x,r,n)=>`<g transform="translate(${x} 196)"><circle r="${r}" fill="#3a2a22"/><circle r="${r}" fill="none" stroke="#5a4336" stroke-width="1.4"/><circle r="${(r+24)/2}" fill="none" stroke="#2c1f19" stroke-width="1.2"/><g class="eje eje${n}"><circle r="23" fill="#fdfcf5"/><circle r="15.5" fill="#14171b"/><g fill="#fdfcf5">${diente}</g></g></g>`
 const pega=pegatinas.map(([p,si],i)=>{
  const x=176+i*62,g=[-5,4,-3,6,-4][i]
  return si?`<g transform="translate(${x} 262) rotate(${g})"><rect x="-23" y="-23" width="46" height="46" rx="7" fill="#fff"/><rect x="-20" y="-20" width="40" height="40" rx="5" fill="${fondo==='#fbd21a'?'#1a4fa3':fondo}"/><svg x="-16" y="-16" width="32" height="32" viewBox="0 0 64 64" style="--chapa:#1a4fa3;color:#fff" overflow="visible">${picto(p).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></g>`
   :`<g transform="translate(${x} 262)"><rect x="-20" y="-20" width="40" height="40" rx="6" fill="none" stroke="#14171b" stroke-opacity=".32" stroke-width="2.2" stroke-dasharray="5 4.4"/></g>`
 }).join('')
 return `<svg class="casete" viewBox="0 0 600 384" aria-hidden="true">
 <defs><linearGradient id="${id}a" x2="0" y2="1"><stop stop-color="#3b424b"/><stop offset=".05" stop-color="#262b32"/><stop offset=".9" stop-color="#191d22"/><stop offset="1" stop-color="#0d0f12"/></linearGradient>
 <clipPath id="${id}v"><rect x="173" y="152" width="254" height="86" rx="12"/></clipPath><clipPath id="${id}e"><rect x="36" y="32" width="528" height="262" rx="13"/></clipPath>
 <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".34" stop-color="#fff" stop-opacity=".05"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 <path d="M24 0H576a24 24 0 0 1 24 24V350a24 24 0 0 1-24 24H24A24 24 0 0 1 0 350V24A24 24 0 0 1 24 0Z" fill="url(#${id}a)"/>
 <path d="M24 2.2H576a21.8 21.8 0 0 1 21.8 21.8" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2.4"/>
 <g clip-path="url(#${id}e)"><rect x="36" y="32" width="528" height="262" fill="#fdfcf5"/>
  <path d="M36 118H564V136H36Z" fill="#df3327"/><path d="M36 136H564V262H36Z" fill="${fondo}"/><path d="M36 136H564V139H36Z" fill="#14171b" fill-opacity=".14"/><path d="M36 262h528v32H36z" fill="#1a4fa3"/>
  <path d="M96 66H544M96 100H544" stroke="#1a4fa3" stroke-opacity=".35" stroke-width="2"/>
 </g>
 <g font-family="Rotulo,Arial" font-weight="900" text-anchor="middle"><rect x="50" y="48" width="36" height="52" rx="6" fill="#14171b"/><text x="68" y="87" font-size="36" fill="#fdfcf5">${cara}</text>
 <text x="104" y="207" font-size="30" fill="#14171b">60</text><text x="496" y="207" font-size="30" fill="#14171b">N5</text></g>
 <text x="318" y="93" font-family="Mano" font-size="42" fill="#16357a" text-anchor="middle" textLength="${Math.min(430,titulo.length*17.5)}" lengthAdjust="spacingAndGlyphs">${titulo}</text>
 <rect x="167" y="146" width="266" height="98" rx="17" fill="#14171b"/><g clip-path="url(#${id}v)"><rect x="173" y="152" width="254" height="86" fill="#2a3038"/>${bobina(223,r1,1)}${bobina(377,r2,2)}<rect x="173" y="152" width="254" height="86" fill="url(#${id}b)"/></g>
 ${pega}
 <path d="M112 374 134 312a9 9 0 0 1 8.5-6H457.500a9 9 0 0 1 8.500 6L488 374Z" fill="#2d333b"/><path d="M134 312a9 9 0 0 1 8.500-6H457.500a9 9 0 0 1 8.500 6" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>
 <g fill="#0c0e11"><circle cx="186" cy="346" r="12"/><circle cx="414" cy="346" r="12"/><rect x="240" y="339" width="17" height="17" rx="3"/><rect x="343" y="339" width="17" height="17" rx="3"/></g>
 ${tornillo(19,19)}${tornillo(581,19)}${tornillo(19,354)}${tornillo(581,354)}${tornillo(300,340)}
 </svg>`
}
