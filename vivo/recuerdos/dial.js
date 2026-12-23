// La radio por dentro: cuatro emisoras repartidas por el dial y, entre una y otra, el mar de fondo.
// Añadir una emisora: su línea aquí, su color en DIAL (coleccion.js) y sus sonidos en sonidos.js.
import {DIAL} from '../../coleccion.js'
import {RUMBA,duracionViva} from '../sonidos.js'
const {exp,abs,min,max}=Math
export const EMISORAS=[
 {id:'futbol',vuelta:2.3,capas:n=>[n%3===1?'radioGol':'radioFutbol']},
 {id:'sardana',vuelta:duracionViva('musica-sardana')-.55,capas:()=>['musica-sardana']},
 {id:'parte',vuelta:2.75,capas:()=>['radioParte']},
 {id:'rumba',vuelta:RUMBA.vuelta,capas:n=>['rumba'+'ABCD'[n%4],'rumbaCajon',...(n?['rumbaPalmas']:[])]}
].map((e,i)=>({...e,p:DIAL[i][0]}))
const ANCHO=.040
export function crearDial(M){
 const suenan=[];let t=0,antes=.5,otroSilbo=0,mar=0
 const d={en:null,claro:0,n:-1,desde:0,sigue:0,
  // Cuánto se oye una emisora con la aguja en p.
  claridad:(e,p)=>exp(-(((p-e.p)/ANCHO)**2)),
  // p: la aguja, de 0 a 1. vol y pan: cómo llega. agudos: por dónde corta el altavoz. solo: sin interferencias.
  tick(dt,p,{vol=1,pan=0,agudos=3000,solo=false,tono=1}={}){
   t+=dt;let e=EMISORAS[0];for(const q of EMISORAS)if(abs(q.p-p)<abs(e.p-p))e=q
   const c=d.claro=solo?1:d.claridad(e,p),v=abs(p-antes)/max(dt,1e-3);antes=p
   if(e!==d.en&&c>.05){for(const s of suenan)if(s.e){s.m.corta();s.fin=0}d.en=e;d.n=-1;d.sigue=t}
   if(c<.02&&d.en){for(const s of suenan)if(s.e){s.m.corta();s.fin=0}d.en=null}
   if(vol>.012){
    // Cada vuelta se pide un poco antes de que toque, para que enlace sin costura.
    if(d.en&&t>=d.sigue-.10){const en=max(0,d.sigue-t);d.n++;d.desde=t+en;for(const id of d.en.capas(d.n))suenan.push({e:d.en,m:M.suena(id,{pan,delay:en,vol:vol*c,agudos,tono,aparta:vol*c>.2?3.2:0}),fin:t+en+duracionViva(id)});d.sigue+=d.en.vuelta;if(d.sigue<t)d.sigue=t+d.en.vuelta}
    if(!solo&&c<.97&&t>=mar){mar=t+1.55;suenan.push({e:null,m:M.suena('estatica',{pan,vol:vol*(1-.94*c),agudos:min(20000,agudos*1.4)}),fin:t+2})}
    // Al mover la aguja cerca de una emisora, la onda silba.
    if(v>.03&&c>.02&&c<.93&&t>otroSilbo){otroSilbo=t+.075;M.sonar('silboOnda',{pan,fuerza:vol*.8*(1-c),tono:.45+abs(e.p-p)*24})}
   }
   for(let i=suenan.length-1;i>=0;i--){const s=suenan[i];if(t>s.fin){suenan.splice(i,1);continue}s.m.pon(vol*(s.e?c:1-.94*c),s.e?agudos:min(20000,agudos*1.4))}
   return d},
  // En qué golpe del compás va lo que suena, con decimales.
  get golpe(){return d.en?.id==='rumba'?(t-d.desde)/RUMBA.tiempo:(t-d.desde)*1.9},
  // Cuánto le queda a la vuelta que suena.
  get falta(){return d.sigue-t},
  calla(){for(const s of suenan)s.m.corta();suenan.length=0;d.en=null;mar=t}}
 return d}
