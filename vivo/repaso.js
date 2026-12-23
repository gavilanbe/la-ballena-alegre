// Solo para las pruebas: lee todas las fichas (planes, colecciones, ratos y sonidos) y dice qué les falta.
// `test.vivo.repasa()` devuelve la lista de pegas; vacía si todo está en su sitio.
import {dibujar} from './lapices.js'
import {SONIDOS,MUSICAS} from './sonidos.js'
import {GESTOS} from '../gestos.js'
import {hayPicto} from '../pictos.js'
import {haySonido} from '../efectos.js'
const VALE=/^[a-zA-Z0-9]{1,24}$/
export function repasar({K,M,lista,hallazgos,ratos}){
 const malos=[],mal=(quien,q)=>malos.push(quien+': '+q),dichos=new Set()
 const id=(q,k)=>{if(!VALE.test(k))mal(q,`«${k}» no se puede guardar: solo letras y números, hasta 24`)}
 const dibuja=(q,f,w=64,h=64)=>{
  if(typeof f!=='function')return mal(q,'falta el dibujo')
  try{const d=dibujar(f,{w,h,semilla:3});if(!d.ops.length)throw Error('está vacío')
   for(const o of d.ops)for(const l of [...(o.lineas||[]),...(o.ceras||[])])for(const p of l.p)if(!isFinite(p[0]+p[1]))throw Error('tiene un punto que no es un número')
  }catch(e){mal(q,e.message)}}
 const texto=(q,t,largo)=>{if(typeof t!=='string'||!t.trim())mal(q,'falta el texto');else if(t.length>largo)mal(q,`texto muy largo (${t.length} letras, caben ${largo}): ${t}`)}
 const gesto=(q,g)=>{if(g&&!GESTOS[g])mal(q,'no existe el gesto '+g)}
 const picto=(q,p)=>{if(!p||!hayPicto(p))mal(q,'no existe el pictograma '+p)}
 const sitio=(q,o,libre)=>{if(!o||!isFinite(o.x+o.z))return mal(q,'no tiene sitio');if(libre&&M.choca({x:o.x,z:o.z},M.suelo(o.x,o.z)+.45,.16))mal(q,`hay algo en medio en ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`)}
 // Un sonido o una música se tocan enteros con un sintetizador de mentira que solo mira los números.
 const oido=(q,f)=>{let roto=null;const k=new Proxy({},{get:(_,n)=>n==='r'?(a,b)=>{if(!isFinite(a+b))roto='azar entre '+a+' y '+b;return (a+b)/2}:(...a)=>{for(const v of a)if(typeof v==='number'&&!isFinite(v))roto=n+'('+a.map(v=>typeof v==='number'?+v.toFixed(3):typeof v).join(', ')+')'}})
  try{f(k)}catch(e){roto=e.message}if(roto)mal(q,'suena mal: '+roto)}
 const musica=(q,k)=>{const m=MUSICAS[k];if(!m)return mal(q,'falta la música');if(!(m.dura>1.2))mal(q,'la música dura '+m.dura);oido(q+' música',m.toca)}
 const hablan=(q,L)=>{for(const f of [].concat(L)){if(typeof f==='function')continue;const o=typeof f==='string'?{t:f}:f;texto(q,o.t,o.clase==='carta'?160:64);gesto(q,o.g)}}
 for(const {plan:p,e} of lista){
  const q='Plan '+p.id;id(q,p.id);if(dichos.has(p.id))mal(q,'hay dos con el mismo id');dichos.add(p.id)
  texto(q+' titulo',p.titulo,26);picto(q,p.picto);if(!(Number.isInteger(p.meta)&&p.meta>0&&p.meta<100))mal(q,'la meta tiene que ir de 1 a 99')
  dibuja(q+' icono',d=>p.icono(d,0));if(p.paso)for(let i=0;i<(p.pasos??p.meta);i++)dibuja(q+' paso '+i,d=>p.paso(d,i,e))
  ;[].concat(p.dibujo).forEach((f,i)=>dibuja(q+' dibujo '+i,f,320,240));musica(q,p.id);gesto(q,p.gesto);gesto(q,p.alegria)
  if(p.hora&&!['tarde','dia'].includes(p.hora))mal(q,'la hora es tarde o dia')
  for(const k of [].concat(p.tras||[]))if(!lista.some(r=>r.plan.id===k))mal(q,'espera a un plan que no existe: '+k)
  if(p.de!=null){if(!K.gente[p.de])mal(q,'no hay vecino '+p.de);sitio(q+' puesto',p.puesto,true);if(!isFinite(p.puesto?.rumbo))mal(q,'al puesto le falta el rumbo');texto(q+' donde',p.donde,48);if(p.llama)texto(q+' llama',p.llama,64)
   if(!p.pide)mal(q,'no pide nada');for(const k of ['pide','otra','recuerda'])if(p[k]&&typeof p[k]!=='function')hablan(q+' '+k,p[k])}
 }
 for(const {f} of hallazgos.lista){
  const q='Colección '+f.id;id(q,f.id);if(dichos.has(f.id))mal(q,'comparte id con otra ficha');dichos.add(f.id)
  texto(q+' titulo',f.titulo,30);picto(q,f.picto);musica(q,f.id);gesto(q,f.gesto);dibuja(q+' insignia',f.insignia);for(const g of [].concat(f.dibujo))dibuja(q+' dibujo',g,320,240)
  for(const k of f.piezas){id(q,k);texto(q+' '+k,f.nombre(k),20);texto(q+' pista de '+k,f.pista(k),48);dibuja(q+' '+k,d=>f.icono(d,k))}
 }
 const vistos=new Set()
 for(const f of ratos.lista){const q='Rato '+f.id;id(q,f.id);if(vistos.has(f.id))mal(q,'hay dos con el mismo id');vistos.add(f.id);for(const k of ['busca','empieza','tick'])if(typeof f[k]!=='function')mal(q,'falta '+k)
  if(f.hora&&!['tarde','dia'].includes(f.hora))mal(q,'la hora es tarde o dia');const s=f.donde?.(M);if(s)sitio(q+' donde',s)}
 for(const [k,s] of Object.entries(SONIDOS)){if(!(s.dura>0&&s.dura<7))mal('Sonido '+k,'dura '+s.dura);if(!(s.vol>0&&s.vol<=1.2))mal('Sonido '+k,'volumen '+s.vol);if(!haySonido(k))mal('Sonido '+k,'no se encuentra');oido('Sonido '+k,s.hace)}
 return malos
}
