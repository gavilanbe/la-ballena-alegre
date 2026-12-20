import {articulos as productos,recados,dinero,secciones,leerCompra,mundoSuper,localSuper,dentroSuper} from './surtido.js'
import {guardarTique} from './tique.js'
import {montarCaja} from './caja.js'
const dibujos={
 barra:'<g transform="rotate(32 32 32)"><rect x="20" y="3" width="24" height="58" rx="12"/><path stroke="#ffedac" stroke-width="5" d="M25 19l11-6M25 30l13-7M25 41l12-6M26 51l10-6"/></g>',
 luna:'<path d="M8 49Q0 24 20 19Q28 9 44 17Q63 20 58 47L49 39Q32 29 18 39Z"/><path fill="#fcb74a" d="M17 21Q30 9 46 18L40 40Q31 44 24 40Z"/>',
 fruta:'<path d="M32 20C12 8 1 36 16 51S56 57 56 34Q55 13 32 20Z"/><path fill="#81b650" d="M32 20Q11 20 15 6Q30 3 32 20Z"/><path fill="none" d="M30 23l8-14M36 29q6 8 4 15"/>',
 sandia:'<path fill="#6caa51" d="M3 19H61Q58 55 31 54Q6 54 3 19Z"/><path d="M8 19H56Q48 48 31 47Q11 45 8 19Z"/><path d="M18 26l2 4m10 4v3m5-13-1 4m10 1-2 3"/>',
 agua:'<rect x="23" y="4" width="18" height="9" rx="2" fill="#2878b1"/><path d="M24 13H40C40 23 49 17 49 31V52Q49 59 42 59H22Q15 59 15 52V31C15 17 24 23 24 13Z"/><path fill="#fffce9" d="M15 28H49V47H15Z"/><path d="M32 31q-11 13 0 12q11 0 0-12Z" stroke="none"/>',
 zumo:'<path d="M11 19 19 7H45L53 17V57H11Z"/><path fill="#fff3cd" d="M11 19 19 7H45L53 19Z"/><circle cx="32" cy="38" r="13" fill="#ffefb9"/><circle cx="32" cy="38" r="9" fill="#ff7825" stroke="none"/>',
 galletas:'<rect x="8" y="12" width="48" height="41" rx="4"/><path fill="#fff8d3" d="M9 19h46v25H9Z"/><circle fill="#ffc354" cx="32" cy="33" r="17"/><path stroke-width="5" d="M25 30h1m11-5h1m-4 14h1"/>',
 cacao:'<rect x="14" y="14" width="36" height="42" rx="5"/><rect x="13" y="7" width="38" height="12" rx="3" fill="#f8c64b"/><path fill="#feeac3" d="M14 26h36v20H14Z"/><path d="M25 31h13v9H25z"/>',
 cubo:'<path d="M13 21H53L48 55H18Z"/><path fill="none" d="M15 24Q4 5 31 5T52 24"/><path fill="#ffbf3f" d="M9 18H56V26H9Z"/><path fill="#fff2c6" d="M32 29l3 6 7 1-5 5 1 7-6-4-7 4 2-7-6-5 8-1Z"/>',
 pelota:'<circle cx="32" cy="32" r="26" fill="#fff4d9"/><path d="M7 25Q22 12 33 19Q39 42 21 55Q54 52 33 19Q31 7 21 9Q11 11 7 25Z"/><path fill="#12afad" d="M33 19Q60 18 57 38Q63 16 43 9Z"/><circle cx="33" cy="19" r="5" fill="#ffc45b"/>',
 polo:'<rect x="28" y="30" width="9" height="31" rx="4" fill="#d3985b"/><rect x="15" y="4" width="34" height="42" rx="10"/><path stroke="#ffd04a" stroke-width="5" d="M25 14V35M38 14V35"/>',
 cono:'<path fill="#e6a14e" d="M14 24 31 60 51 24Z"/><path d="M14 29Q3 25 14 18Q19 3 32 5Q47 4 50 17Q61 31 46 30T29 31T14 29Z"/>',
 cesta:'<path fill="#36bf91" d="M6 22H58L53 54H11Z"/><path fill="#ffcc5e" d="M4 20H60V28H4Z"/><path d="M15 20 26 6m23 14L38 6M22 35l1 11m9-11v11m10-11-1 11" fill="none" stroke-width="5"/>'
}
export function dibujoCompra(id){
 const a=productos[id]
 return `<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#173f46" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" fill="${a?.tinta||'#24a593'}">${dibujos[a?.forma||'cesta']}</svg>`
}
const total=lista=>lista.reduce((s,i)=>s+productos[i].precio,0)
const falta=(datos,r)=>recados[r].slice(1).filter(i=>!datos.cesta.includes(i))
// Una zona interactiva por cara de mueble, siempre desde el pasillo libre.
const puestos=[
 ['pan',-6.46,-3.51,2.29,.94,Math.PI],
 ['fruta',-6.44,.849,1.77,.68,0],['fruta',-6.31,3.073,1.76,.66,Math.PI],
 ['bebida',-6.64,4.717,4.47,.69,0],['bebida',-.91,.341,3.93,.665,Math.PI],
 ['desayuno',-.91,-2.16,4.03,.86,Math.PI],['desayuno',-.91,-4.58,3.94,.69,0],
 ['costa',8.22,4.884,2.12,.8,0],
 ['helado',-.91,3.526,4.051,.72,Math.PI],['helado',-.91,1.208,4.051,.584,0],
 ['caja',7.9,.654,2.33,.587,Math.PI],['caja',7.9,-1.536,2.33,.59,0],
 ['caja',5.51,-.47,.872,2.67,Math.PI/2],['caja',10.162,-.47,.772,2.877,-Math.PI/2]
]
const destino=k=>k==='caja'?[7.817,.662,Math.PI]:k==='bebida'?[-5.62,4.59,0]:puestos.find(a=>a[0]===k).filter((_,j)=>j===1||j===2||j===5)
export function compras({scene,player,audio,partida,spot,sheet,close,save,toast,ir,puedeAbrir,cobrar,comer}){
 const caja=montarCaja(scene,player),boton=document.getElementById('verCesta'),contenido=document.getElementById('content')
 const datos=()=>partida.compra??(partida.compra=leerCompra())
 if(partida.compra)partida.compra=leerCompra(partida.compra)
 let clave='',activo=false,tomar=0,actual='',selloNuevo=''
 const primero=()=>recados.findIndex((r,i)=>!(datos().sellos&1<<i))
 function registrar(){
  for(const [k,x,z,w,d,a] of puestos){
   spot(...mundoSuper(x,z),Math.hypot(w,d),k==='caja'?'Pasar por caja':secciones[k][0],'super',{
    seccion:k,frente:a-.04,prio:-.68,
    permite:q=>{
     if(!dentroSuper(q.x,q.z))return false
     const [u,v]=localSuper(q.x,q.z)
     return Math.abs(x-u)<=w&&Math.abs(z-v)<=d
    }
   })
  }
 }
 function actualizarHud(ver,cobro){
  if(ver!==activo){
   activo=ver;boton.hidden=!ver;document.body.classList.toggle('enSuper',ver)
   clave=''
  }
  if(!ver)return
  const d=datos(),key=d.cesta+'|'+d.sellos+'|'+(cobro?.pasados??'-')
  if(clave===key)return
  clave=key
  const r=primero(),faltan=r<0?[]:falta(d,r)
  const pista=cobro?dinero(cobro.importe):faltan.length?productos[faltan[0]].nombre:d.cesta.length?'Ir a caja':'Hacer la compra'
  boton.innerHTML=`${dibujoCompra()}<span><b>Cesta · ${d.cesta.length}/6</b><em>${pista}</em></span><kbd>H</kbd>`
 }
 const abrirLista=()=>{if(activo&&puedeAbrir())abrir('lista')}
 boton.onclick=abrirLista
 function cabecera(titulo,linea){
  return `<div class="toldoSuper"></div><div class="tituloSuper"><small>${linea}</small><h2>${titulo}</h2></div>`
 }
 function encargo(){
  const r=primero(),d=datos()
  if(r<0)return '<div class="listaSuper"><strong>¡Los tres recados hechos!</strong> Sigue comprando a tu gusto.</div>'
  return `<div class="listaSuper"><strong>${recados[r][0]}<i>${r+1} / 3</i></strong><div>${recados[r].slice(1).map(i=>`<span class="${d.cesta.includes(i)?'tachado':''}">${d.cesta.includes(i)?'✓':'○'} ${productos[i].nombre}</span>`).join('')}</div></div>`
 }
 function eliges(k){
  const d=datos(),llena=d.cesta.length>=6
  return `<div class="generos">${productos.filter(a=>a.seccion===k).map(({nombre,precio,id})=>{
   const en=d.cesta.includes(id)
   return `<button data-tomar="${id}" aria-pressed="${en}" ${!en&&llena?'disabled':''}>${dibujoCompra(id)}<b>${nombre}</b><span>${dinero(precio)}</span><strong>${en?'✓ Devolver':llena?'Cesta llena':'+ Coger'}</strong></button>`
  }).join('')}</div>`
 }
 function contenidoCesta(art,quita=true){
  return `<div class="lineasSuper">${art.map(i=>`<div>${dibujoCompra(i)}<b>${productos[i].nombre}</b><span>${dinero(productos[i].precio)}</span>${quita?`<button data-quitar="${i}" aria-label="Devolver ${productos[i].nombre}">×</button>`:''}</div>`).join('')}</div>`
 }
 function estantes(){
  const r=primero(),faltan=r<0?[]:falta(datos(),r)
  return `<h3>Ir a una sección</h3><div class="seccionesSuper">${Object.entries(secciones).map(([k,[titulo]])=>{
   const i=productos.find(p=>p.seccion===k).id
   return `<button data-ir="${k}" class="${faltan.some(id=>productos[id].seccion===k)?'recomendada':''}">${dibujoCompra(i)}<span>${titulo}</span></button>`
  }).join('')}</div>`
 }
 function pie(acciones){
  return `<div class="pieSuper">${acciones}</div>`
 }
 const volver='<button data-salir>Seguir comprando</button>'
 const cestaBtn='<button data-ver="lista">Ver cesta</button>'
 function html(k){
  const d=datos(),n=d.cesta.length,t=total(d.cesta),resumen=`Cesta · ${n}/6 · ${dinero(t)}`
  const pagar=`<button class="principalSuper" data-ir="caja">Ir a caja · ${dinero(t)}</button>`
  if(k==='tique'){
   const premio=selloNuevo||'¡Gracias por venir!'
   return `<div class="ticketSuper">${cabecera('La Ballena Alegre','Caja 2  ·  Julio de 2005')}${contenidoCesta(d.ultimo,false)}
    <div class="importeSuper"><b>Total pagado</b>${dinero(total(d.ultimo))}</div><div class="selloSuper">${premio}</div><div class="barrasSuper"></div>
    <p>${[1,2,4].map(i=>d.sellos&i?'★':'☆').join(' ')} · ${d.sellos===7?'Sello de vecina de N5 conseguido':'Recados del verano'}</p><button class="guardarTique" data-guardar-tique>Guardar tique ilustrado ↓</button></div>${pie('<button data-salir>Salir</button>'+(d.ultimo.includes(10)&&!d.polo?'<button data-probar class="principalSuper">Tomar el polo</button>':'<button data-ver="lista" class="principalSuper">Mi lista</button>'))}`
  }
  if(k==='lista'||k==='caja'){
   const pago=k==='caja'&&n>0
   return cabecera(pago?'La caja de Mireia':'La lista de Anahí',resumen)+encargo()+contenidoCesta(d.cesta)+
    (pago?'<p class="notaSuper">Puedes pagar aunque te falte algo del recado.</p>':estantes())+
    pie(pago?volver+`<button data-pagar class="principalSuper">Pagar ${dinero(t)}</button>`:
     (n?pagar:'<button data-salir class="principalSuper">Explorar a pie</button>')+(d.ultimo.length?'<button data-ver="tique">Último tique</button>':''))
  }
  return cabecera(secciones[k][0],resumen)+eliges(k)+encargo()+pie(cestaBtn+'<button data-salir class="principalSuper">Seguir comprando</button>')
 }
 function abrir(k,refrescar=false){
  actual=k
  const vista=`<div class="compraSuper">${html(k)}</div>`
  if(refrescar){
   const y=contenido.scrollTop
   contenido.innerHTML=vista;contenido.scrollTop=y
   document.getElementById('sheet').setAttribute('aria-label',contenido.querySelector('h2').textContent)
  }else sheet('super',vista)
  const d=datos()
  const actuar=(sel,fn)=>contenido.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b))
  actuar('[data-ir]',b=>{close();ir(b.dataset.ir,destino(b.dataset.ir))})
  actuar('[data-ver]',b=>abrir(b.dataset.ver,true))
  actuar('[data-salir]',close)
  actuar('[data-guardar-tique]',()=>guardarTique(d))
  actuar('[data-probar]',()=>{d.polo=true;save();close();comer()})
  actuar('[data-pagar]',()=>{close();cobrar(destino('caja'))})
  actuar('[data-tomar],[data-quitar]',b=>{
   const i=Number(b.dataset.tomar??b.dataset.quitar),j=d.cesta.indexOf(i)
   if(j<0){
    if(d.cesta.length>=6)return
    d.cesta.push(i);tomar=.57;audio.fx('mochila')
   }else{d.cesta.splice(j,1);audio.fx('tap')}
   save();abrir(k,true);actualizarHud(true)
   contenido.querySelector('[data-tomar="'+i+'"]')?.focus({preventScroll:true})
  })
 }
 function tecla(e){
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return false
  if(e.code==='KeyH'){if(actual==='lista')close();else abrir('lista',true);return true}
  if(e.code==='KeyE'){(contenido.querySelector('[data-pagar]')||contenido.querySelector('[data-salir]'))?.click();return true}
  if(!/^(Digit|Numpad)[1-6]$/.test(e.code))return false
  contenido.querySelectorAll('[data-tomar],[data-ir]')[Number(e.code.at(-1))-1]?.click()
  return true
 }
 function pasar(a){
  const d=datos(),j=a.pasados
  if(j<d.cesta.length&&a.t>.68+.39*j){
   a.importe+=productos[d.cesta[j]].precio;a.pasados++
   audio.fx('tap',{tono:1.26+j*.097})
  }
  a.pagando=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(a.t-a.duration+1.12)/.96))))
  if(a.pagando>.69&&!a.moneda){audio.fx('bell',{ambiente:.44});a.moneda=true}
 }
 function terminar(){
  const d=datos(),j=primero()
  if(!d.cesta.length)return
  selloNuevo=''
  if(j!==-1&&!falta(d,j).length){
   d.sellos|=1<<j;selloNuevo='✓ '+recados[j][0]
   audio.fx('stamp')
  }
  d.ultimo=d.cesta;d.cesta=[];delete d.polo
  save();actualizarHud(true);abrir('tique')
 }
 const vacia=[]
 let lista=vacia,venta=null,llevar=false
 function actualizar(dt,p,habilitado,accion,motion){
  const dentro=habilitado&&dentroSuper(p.x,p.z)
  venta=accion?.type==='pagarSuper'?accion:null
  actualizarHud(dentro,venta)
  lista=dentro?datos().cesta:vacia
  llevar=lista.length>0&&(!accion||accion.type==='route')&&!motion.bike&&motion.cameraTime<0
  motion.cesta=llevar?1:0
  motion.recoger=llevar&&tomar>0?Math.sin(Math.PI*tomar/.57):0
  tomar=Math.max(0,tomar-dt)
  if(venta)motion.cobrar=venta.pagando
  else motion.cobrar=0
 }
 function colocar(t,dt,p,camera){
  caja.actualizar(t,dt,p,camera,lista,llevar,venta)
 }
 return {registrar,actualizar,colocar,destino,abrir,abrirLista,tecla,pasar,terminar,datos,get activa(){return activo}}
}
