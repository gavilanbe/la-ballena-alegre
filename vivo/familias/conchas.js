// Las conchas de la Murtra: las trae el mar a la arena mojada. Cada una se mira a su manera.
import {CONCHAS,NOMBRES_CONCHAS} from '../dibujos.js'
import {concha3D} from '../conchas3d.js'
import {COLOR as C,cielo,mar,sol,nube,suelo} from '../fondos.js'
import {monigote} from '../monigotes.js'
import {coast} from '../../fisica.js'
const {sin,cos,abs,max,min,PI,random}=Math,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const PISTAS={vieira:'Con la ola',berberecho:'En la arena mojada',caracola:'Donde rompe el agua',navaja:'Clavada en la orilla',lapa:'Cerca del espigón',estrella:'Cuando el mar se retira',erizoMar:'Entre la espuma',cristal:'Lo pule el mar'}
// Lo que se hace con cada una al cogerla. t son segundos; k, lo metido que está el gesto (0 a 1).
// Devuelve el cuerpo y cómo queda la pieza en la mano, vista de frente: {rx,ry,rz} y cuánto se aparta
// de la muñeca {dx a su izquierda, dy arriba, dz delante}. `una(clave)` avisa solo la primera vez.
const DE_CARA=PI/2
const MIRA={
 caracola:{dur:2.5,hace(t,k,{una,suena}){const o=sv((t-.25)/.3),g=sv((t-1.5)/.3);if(t>.55&&una('mar'))suena('caracola',{fuerza:1.5})
  return {inclina:.05*o,ladea:-.07*o+.02*sin(t*1.7)*o,tuerce:-.17*o,vuelve:.10*o,cara:{cierra:o*(1-g),contenta:.9*k+.5*g,ceja:.5*o+.9*g,pasma:.35*g},pieza:{rx:.25,ry:t*.0,rz:-.55-.75*o,dx:-.02,dy:.045,dz:.055},mano:s=>s<0?{k,x:mezcla(-.17,-.245,o),y:mezcla(.98,1.08,o),z:mezcla(.30,.11,o),rx:-2.55,rz:.30,forma:'cuenco',fuera:.9,alza:.1}:null}}},
 cristal:{dur:2.1,hace(t,k){return {inclina:-.12*k,nuca:-.24*k,ladea:.05*k,vuelve:-.20*k,tuerce:.10*k,cara:{ceja:.9*k,contenta:.8*k,aprieta:.35*k,sesga:.7*k},pieza:{rx:1.3,ry:t*1.3,rz:.3,dy:.105,dz:.02},mano:s=>s<0?{k,x:-.225,y:1.16+.008*sin(t*3),z:.27,rx:-2.9,rz:.12,forma:'pinza',fuera:.95,alza:.3}:null}}},
 navaja:{dur:1.7,hace(t,k,{una,suena}){const n=t*4.4,i=n|0,c=abs(sin(n*PI));if(t>.2&&t<1.45&&una('n'+i))suena('pincitas',{tono:1+.18*(i%3)});return {lado:.022*sin(n*PI)*k,ladea:.07*sin(n*PI)*k,tuerce:-.09*sin(n*PI)*k,cara:{contenta:1.3*k,risa:.4*k,ceja:.4*k},pieza:{rx:DE_CARA,ry:.35+.5*c,rz:0,dy:.09,dz:.03},mano:s=>s<0?{k,x:-.225,y:.97+.03*c,z:.27,rx:-2.5,rz:.1,forma:'pinza',fuera:.95}:{k:k*.9,x:.225,y:.96+.03*(1-c),z:.24,rx:-2.4,forma:'abierta',fuera:.95}}}},
 estrella:{dur:2.0,hace(t,k){const v=sv((t-.45)/.25)-sv((t-1.15)/.25);return {inclina:.06*k,nuca:.12*k,vuelve:mezcla(-.24,.26,v)*k,tuerce:.10*k*(v*2-1),cara:{ceja:.8*k,arquea:.6*k,contenta:.6*k+.6*sv((t-1.4)/.2)},pieza:{rx:DE_CARA-.15,ry:.12*sin(t*3),dy:.10,dz:.045},mano:s=>s<0?{k,x:-.165,y:.865,z:.32,rx:-2.7,rz:.05,forma:'pinza',fuera:.8}:{k,x:.165,y:.90+.012*v,z:.31,rx:-2.75,rz:-.05,forma:'abierta',fuera:.8}}}},
 vieira:{dur:1.8,hace(t,k){const o=sv((t-.15)/.22),a=.10*sin(t*4.2)*o;return {inclina:.08*o,giro:a,vuelve:a*.6,tuerce:.08*o,cara:{contenta:1.4*k,risa:.35*o,ceja:.8*o},pieza:{rx:DE_CARA-.12,ry:PI,dx:.045,dy:.055,dz:.075},mano:s=>s<0?{k,x:mezcla(-.17,-.135,o),y:mezcla(.95,1.05,o),z:mezcla(.31,.285,o),rx:-2.85,rz:-.12,forma:'pinza',fuera:.95,alza:.1}:{k:k*.9,x:.23,y:.62,z:.03,rx:-.4,rz:-.9,forma:'reposo',fuera:1.2}}}},
 berberecho:{dur:1.9,hace(t,k,{una,suena}){const b=t>.3&&t<1.35?abs(sin(t*13)):0,i=t*13/PI|0;if(b&&una('b'+i))suena('pincitas',{tono:1.6+.2*(i%2),fuerza:.6});if(t>1.35&&una('ri'))suena('risita',{fuerza:.8});return {inclina:.05*k,nuca:.10*k,vuelve:-.16*k,tuerce:.10*k,cara:{pasma:.35*k*(t<1.35?1:0),ceja:.9*k,contenta:.5*k+sv((t-1.35)/.1),risa:.8*sv((t-1.35)/.1)},pieza:{rx:DE_CARA-.2-.55*b,ry:PI,dx:.02,dy:.085,dz:.05},mano:s=>s<0?{k,x:-.165,y:.855+.012*b,z:.33,rx:-2.5,rz:.05,forma:'pinza',fuera:.8}:null}}},
 lapa:{dur:2.1,nariz:[.34,1.5],hace(t,k,{una,suena}){const p=sv((t-.2)/.16),c=sv((t-1.45)/.14);if(t>.34&&una('pop'))suena('globito',{tono:1.7});if(t>1.47&&una('cae'))suena('globito',{tono:.9});return {inclina:.03*k,nuca:-.10*p*(1-c)+.16*c,tuerce:.05*sin(t*5)*p*(1-c),cara:{ceja:.9*p-.2*c,arquea:.8*p*(1-c),pasma:.45*p*(1-c),contenta:1.2*c,tuerce:.4*p*(1-c)},pieza:{rx:DE_CARA,dy:.075,dz:.05},mano:s=>s<0?{k,x:mezcla(-.04,-.19,p*(1-c)),y:mezcla(.93,.86,p*(1-c)),z:mezcla(.35,.31,p),rx:-2.6,forma:p>.9&&c<.5?'abierta':'pinza',fuera:.8}:null}}},
 erizoMar:{dur:1.9,hace(t,k){return {inclina:.12*k,nuca:.14*k,fondo:-.01*k,cara:{ceja:1*k,arquea:.5*k,pasma:.18*k,contenta:.4*k+.6*sv((t-1.3)/.2)},dos:t,mano:s=>({k,x:s*.060,y:.83,z:.34,rx:-1.65,rz:-s*.35,forma:'cuenco',fuera:.55,alza:-.6})}}}
}
const mezcla=(a,b,f)=>a+(b-a)*f
export default {
 id:'conchas',titulo:'Las conchas de la Murtra',donde:'La orilla',picto:'concha',semilla:29,sobres:2,gesto:'viva',
 piezas:Object.keys(CONCHAS),nombre:k=>NOMBRES_CONCHAS[k],pista:k=>PISTAS[k],icono:(d,k)=>CONCHAS[k](d,32,33,1),
 busca:M=>({x:387,z:coast(387)-2}),insignia:d=>CONCHAS.vieira(d,32,34,1),
 // Lo que anda suelto: cuántas a la vez, dónde y cómo queda puesta en el suelo.
 sueltas:{cuantas:8,separa:7,zona:{x:380,z:538,r:150},
  sitio(M){const x=M.entre(292,476);return {x,z:coast(x)-M.entre(.9,3.1)}},
  crea(k){const m=concha3D(k,1.55);m.k=1.55;return m},
  posa(m,k,g){m.rotation.set(k==='navaja'?.05:.16*sin(g*5),g,.20*cos(g*3));m.position.y=k==='caracola'?.028:k==='navaja'?.012:-.004},
  huella:true,texto:'Coger la concha',icono:'concha',suelo:'palada',motas:['#d9b27a','#c79a5f','#e6c893'],mira:MIRA},
 dibujo(d){cielo(d,C.cielo,.34);sol(d,276,34);nube(d,76,34,.9);mar(d,.34,.62);suelo(d,C.arena,.60)
  monigote(d,'yo',{x:160,y:196,h:120,cara:'sonrisa',mi:[-30,-52],md:[23,-78]});CONCHAS.caracola(d,190,104,.62)
  const L=[['vieira',46,206,.92],['estrella',98,218,.76],['berberecho',232,216,.72],['lapa',284,190,.72],['navaja',276,226,.62],['erizoMar',40,160,.60],['cristal',240,176,.54]];for(const [k,x,y,e] of L)CONCHAS[k](d,x,y,e)},
 musica:{aire:'vals',ritmo:150,acordes:'F Bb C F',timbre:'celesta',melodia:'A5 1, C6 1, F6 1, D6 2, Bb5 1, C6 1, E6 1, G5 1, F6 3'}
}
