// Lo que se ve al jugar: el panel de recepción en pequeño, la flecha azul de
// rumbo y las placas del cartel con lo que se puede hacer.
import {picto} from './pictos.js'
import {$} from './ui.js'

export const enCalma=prefs=>prefs.quieto||matchMedia('(prefers-reduced-motion: reduce)').matches
// Guardar el giro de cada placa. Consultar getAnimations justo después
// de cambiar el rótulo obligaría al navegador a resolver los estilos.
const giros=new WeakMap()
export function girar(el,prefs,ms=340){
 if(enCalma(prefs))return
 giros.get(el)?.cancel()
 giros.set(el,el.animate([{transform:'perspective(460px) rotateX(-90deg)'},{transform:'perspective(460px) rotateX(15deg)',offset:.6},{transform:'perspective(460px) rotateX(-5deg)',offset:.82},{transform:'perspective(460px) rotateX(0)'}],{duration:ms,easing:'ease-out'}))
}
const porTipo={
 bici:'bici',sonarN5:'campana',bell:'campana',alManillar:'bici',rutaBici:'bandera',ladder:'nadar',largo:'nadar',spa:'piscina',buscarPiscina:'piscina',
 shower:'ducha',wash:'lavabo',cadena:'inodoro',water:'fuente',laundry:'lavadora',lavacoches:'lavacoches',wave:'saludar',
 ice:'helado',bar:'bar',meal:'restaurante',merienda:'comer',self:'restaurante',pizzeria:'pizza',pizza:'pizza',super:'cesta',atm:'euro',
 map:'plano',photo:'camara',cotejo:'fotos',tablon:'lista',info:'info',panelAgua:'info',mirador:'mirar',tower:'torre',nudillos:'puerta',
 talk:'hablar',llamada:'telefono',pc:'ordenador',arcade:'arcade',ping:'pingpong',billar:'billar',fut:'futbolin',goal:'balon',tenis:'tenis',petanca:'petanca',
 slide:'tobogan',subirSlide:'tobogan',bajarSlide:'bajar',stageUp:'subir',subirTrasera:'subir',stageDown:'bajar',bajarTrasera:'bajar',
 deshacer:'cerrar',dance:'baile',disco:'disco',estreno:'cinta',caraB:'cinta',marN5:'grabar',route:'caminar'
}
const juegos={tobogan:'tobogan',trepador:'trepar',muelle:'muelle',columpio:'columpio',zambullida:'nadar',buceo:'nadar',orca:'ballena',spa:'pompa',toboganAgua:'tobogan'}
// El pictograma de cada cosa que se puede hacer: el mismo en el cartel de
// abajo, en la placa que cuelga del sitio y en la lista de «Aquí cerca».
export function pictoAccion(e){
 if(e.type==='vivo')return typeof e.icono==='function'?e.icono():e.icono||'usar'
 if(e.historia)return 'hablar'
 if(e.type==='pina')return 'pina'
 if(e.type==='partir')return 'piedra'
 if(e.cabana||e.type==='cabana')return 'cabana'
 switch(e.type){
 case 'ride':return juegos[e.ride?.tipo]||'parque'
 case 'door':case 'pasoPiscina':return e.pin==='leave'?'salir':e.type==='door'?'entrar':'piscina'
 case 'sign':return 'calle'
 case 'prize':return /piña/.test(e.label)?'pino':'concha'
 case 'seat':return /umbona|hamaca/i.test(e.label)?'tumbona':'sentarse'
 case 'super':return {caja:'euro',helado:'helado',playa:'sombrilla'}[e.seccion]||'cesta'
 }
 return porTipo[e.type]||'usar'
}
export const ilustrarAccion=e=>picto(pictoAccion(e),e.type==='sign'?e.calle.codigo:'')
// A mitad de un gesto el botón enseña lo que hará la segunda pulsación.
export const ilustrarGesto=a=>picto(a.lavado?'pompa':a.remojo?'nota':a.barco?'barquito':pictoAccion(a))

// Huecos que ocupa la interfaz. Medir obliga al navegador a maquetar, así que
// se hace un par de veces por segundo y lo comparten las placas y los avisos.
const piezas=['nota','location','mini','contador','goal','carrera','acciones','toast','efecto','energia','ciclos','top','jump','pad','verCesta','helpkeys']
let caducan=0,huecos=[]
export function huecosHUD(t){
 if(t<caducan&&t>caducan-1)return huecos
 caducan=t+.45;huecos=[]
 for(const id of piezas){
  const r=$(id)?.getBoundingClientRect()
  if(r?.width&&r.height)huecos.push([r.left,r.top,r.right,r.bottom])
 }
 return huecos
}
// El rótulo encoge con los nombres largos para no salirse del panel.
export function rotularSitio(nombre,prefs){
 const el=$('location')
 if(el.textContent===nombre)return
 const cambia=!!el.textContent
 el.textContent=nombre;el.style.setProperty('--letras',Math.max(8,nombre.length))
 if(cambia)girar(el,prefs)
}
let rumbo=0
export function apuntarMeta(giro,nombre,dato){
 const el=$('goal'),[b,em]=el.lastElementChild.children
 // Siempre por el camino corto: la flecha no da la vuelta entera al cruzar el sur.
 rumbo+=Math.atan2(Math.sin(giro-rumbo),Math.cos(giro-rumbo))
 el.style.setProperty('--rumbo',(rumbo-Math.PI/2).toFixed(3)+'rad')
 if(b.textContent!==nombre)b.textContent=nombre
 if(em.textContent!==dato)em.textContent=dato
}
// La señal redonda: velocidad en el centro y, en el aro, el impulso que queda.
export function velocidad(kmh,impulso,vacia,prefs){
 const n=$('velocidad'),aro=$('carga'),resto=(100-100*impulso).toFixed(1)
 if(n.textContent!==kmh)n.textContent=kmh
 if(aro.dataset.resto!==resto){aro.dataset.resto=resto;aro.style.strokeDashoffset=resto}
 $('energia').classList.toggle('vacia',vacia)
}
export function golpeImpulso(prefs){
 if(!enCalma(prefs))$('energia').animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'none'}],{duration:320,easing:'ease-out'})
}
// La cuenta de chapas y grabaciones vive detrás del panel. Baja cuando cambia.
let cuenta='',esconder
export function contar(partes,prefs,asomar){
 const el=$('contador'),clave=partes.map(p=>p.join(':')).join('|')
 if(clave===cuenta&&!asomar)return
 const antes=cuenta;cuenta=clave
 el.innerHTML=partes.map(([dibujo,n,de])=>`<span>${picto(dibujo)}<b>${n}</b>${de?`<em>/${de}</em>`:''}</span>`).join('')
 if(!antes&&!asomar)return
 el.classList.add('asoma');clearTimeout(esconder)
 esconder=setTimeout(()=>el.classList.remove('asoma'),5200)
}
const tecla=s=>`<kbd>${s}</kbd>`
export function ayudaTeclas(montada,familiar){
 const [w,a,s,d]=['KeyW','KeyA','KeyS','KeyD'].map(familiar)
 $('helpkeys').innerHTML=montada?`<div class="cruz">${[w,a,s,d].map(tecla).join('')}</div>${picto('bici')}<div class="deBici"><div class="fila">${tecla(familiar('Space'))}<b>Saltar</b></div><div class="fila">${tecla(familiar('KeyX'))}<b>Derrapar</b></div></div>`:`<div class="cruz">${[w,a,s,d].map(tecla).join('')}</div>${picto('caminar')}`
}
