import {aspecto} from './aspecto.js'
import {figura} from './bolsillos.js'
import {picto} from './pictos.js'
import {mando,vestirPanel} from './panel.js'
import {articulos as productos,recados,dinero,secciones,rincones,leerCompra,leerSuper,mundoSuper,localSuper,dentroSuper} from './surtido.js'
import {guardarTique} from './tique.js'
import {montarCaja} from './caja.js'
import {crearMostrador} from './compra3d.js'
import {crearRetratos} from './super/retratos.js'
let retratos
export function dibujoCompra(id){
 const p=productos[id]
 return p&&!p.forma&&retratos?`<span aria-hidden="true" class="recorte" style="background:url(${retratos.url(id)}) center/contain no-repeat"></span>`:figura(p?.forma||'cesta')
}
const total=lista=>lista.reduce((s,i)=>s+productos[i].precio,0)
const falta=(datos,r)=>recados[r].slice(1).filter(i=>!datos.cesta.includes(i))
// Una zona interactiva por cara de mueble, siempre desde el pasillo libre.
const puestos=[
 ['pan',-6.46,-3.51,2.29,.94,Math.PI],
 ['fruta',-6.44,.849,1.77,.68,0],['fruta',-6.31,3.073,1.76,.66,Math.PI],
 ['bebida',-2.72,3.526,1.75,.72,Math.PI],['bebida',-2.72,1.208,1.75,.584,0],
 ['bebida',-6.64,4.717,4.47,.69,0],['bebida',-.91,.341,3.93,.665,Math.PI],
 ['desayuno',-.91,-2.16,4.03,.86,Math.PI],['desayuno',-.91,-4.58,3.94,.69,0],
 ['costa',8.22,4.884,2.12,.8,0],
 ['helado',1.3,3.526,2.2,.72,Math.PI],['helado',1.3,1.208,2.2,.584,0],
 ['corte',-4.95,-3.86,.62,.60,Math.PI],['bascula',-7.72,.78,.62,.52,0],['torre',3.30,.12,.70,.42,Math.PI],['cestas',5.30,5.42,.72,.60,.62],
 ['caja',7.9,.654,2.33,.587,Math.PI],['caja',7.9,-1.536,2.33,.59,0],
 ['caja',5.51,-.47,.872,2.67,Math.PI/2],['caja',10.162,-.47,.772,2.877,-Math.PI/2]
]
const destino=k=>k==='caja'?[7.817,.662,Math.PI]:puestos.find(a=>a[0]===k).filter((_,j)=>j===1||j===2||j===5)
export function compras({scene,player,audio,partida,spot,sheet,close,save,toast,ir,puedeAbrir,comer,camera,prefs,salir,vivo}){
 // Lo que el súper recuerda de ti, aparte de la compra.
 const memo=leerSuper(partida.super),guarda=()=>{if(Object.keys(memo).length)partida.super=memo;save()}
 const caja=montarCaja(scene,player);retratos=crearRetratos(caja.productos);const boton=document.getElementById('verCesta'),contenido=document.getElementById('content')
 const datos=()=>partida.compra??(partida.compra=leerCompra())
 if(partida.compra)partida.compra=leerCompra(partida.compra)
 const mostrador=crearMostrador({scene,camera,player,vivo,memo,...caja,genero:caja.productos,prefs,audio,datos,save:guarda,salir,refrescar:()=>actualizarHud(true),
  siguiente:k=>ir(k,destino(k)),verLista:()=>abrir('lista'),pagado:()=>terminar()})
 let clave='',activo=false,actual='',selloNuevo=''
 const primero=()=>recados.findIndex((r,i)=>!(datos().sellos&1<<i))
 function registrar(){
  for(const [k,x,z,w,d,a] of puestos){
   spot(...mundoSuper(x,z),Math.hypot(w,d),k==='caja'?'Pasar por caja':(secciones[k]||rincones[k])[0],'super',{
    seccion:k,frente:a-.04,prio:-.68,
    permite:q=>{
     if(!dentroSuper(q.x,q.z))return false
     const [u,v]=localSuper(q.x,q.z)
     return Math.abs(x-u)<=w&&Math.abs(z-v)<=d
    }
   })
  }
 }
 // Lo que toca ahora (una cesta, lo siguiente de la lista o la caja): es lo que ofrece la tecla grande por los pasillos.
 const loSiguiente={type:'super',x:0,z:0,r:9}
 function sigue(q){
  if(!dentroSuper(q.x,q.z))return null
  const d=datos(),r=primero(),faltan=r<0?[]:falta(d,r),e=loSiguiente
  if(!d.cesta.length&&memo.cesta==null){e.seccion='cestas';e.label='Coger una cesta'}
  else if(faltan.length&&d.cesta.length<6){const a=productos[faltan[0]];e.seccion=a.seccion;e.label=`${a.nombre} · ${secciones[a.seccion][0]}`}
  else if(d.cesta.length){e.seccion='caja';e.label='Ir a caja'}
  else{e.seccion='helado';e.label='Un helado fresquito'}
  e.pin='sigue-'+e.seccion;[e.x,e.z]=mundoSuper(...destino(e.seccion));return e
 }
 function actualizarHud(ver,cobro){
  if(ver!==activo){
   activo=ver;boton.hidden=!ver;document.body.classList.toggle('enSuper',ver)
   clave=''
  }
  if(!ver)return
  const d=datos(),key=d.cesta+'|'+d.sellos+'|'+(cobro?.importe??'-')
  if(clave===key)return
  clave=key
  const r=primero(),faltan=r<0?[]:falta(d,r)
  const pista=cobro?dinero(cobro.importe):faltan.length?productos[faltan[0]].nombre:d.cesta.length?'Ir a caja':'Hacer la compra'
  boton.innerHTML=`${dibujoCompra()}<span><b>Cesta ${d.cesta.length}/6</b><em>${pista}</em></span><kbd>H</kbd>`
 }
 const abrirLista=()=>{if(activo&&puedeAbrir())abrir('lista')}
 boton.onclick=abrirLista
 const cuenta=()=>`<b data-cab>${datos().cesta.length}/6</b>`
 const titulo=(t,p='cesta',dato=cuenta())=>`<h2 data-picto="${p}">${t}</h2>${dato}`
 // Una estrella por recado cumplido
 const estrellas=(extra='')=>`<p class="recadosSuper" ${extra}>${recados.map((x,i)=>`<i class="${datos().sellos&1<<i?'ya':''}" title="${x[0]}">${picto('estrella')}</i>`).join('')}</p>`
 // La nota de casa: tres recados, uno detrás de otro
 function nota(){
  const d=datos(),r=primero()
  if(r<0)return '<aside class="notaSuper"><h3>¡Todo hecho!</h3><p>Ahora, lo que te apetezca.</p></aside>'
  return `<aside class="notaSuper"><h3>${recados[r][0]}</h3><ul>${recados[r].slice(1).map(i=>`<li class="${d.cesta.includes(i)?'ya':''}">${productos[i].nombre}</li>`).join('')}</ul></aside>`
 }
 // Lo que llevas asoma por el borde de la cesta. Tocarlo lo devuelve al estante.
 function enCesta(lista,acciones){
  return `<div class="cestaSuper"><div class="huecos">${Array.from({length:6},(_,j)=>{
   const i=lista[j]
   return i==null?'<i></i>':`<button data-quitar="${i}" aria-label="Devolver ${productos[i].nombre}" title="Devolver ${productos[i].nombre}">${dibujoCompra(i)}<em>${picto('cerrar')}</em></button>`
  }).join('')}</div><div class="frente"><b>${dinero(total(lista))}</b>${acciones}</div></div>`
 }
 function pasillos(){
  const r=primero(),faltan=r<0?[]:falta(datos(),r)
  return `<div class="pasillos">${Object.entries(secciones).map(([k,[nombre]],n)=>{
   const i=(faltan.map(id=>productos[id]).find(p=>p.seccion===k)||productos.find(p=>p.seccion===k)).id
   return `<button data-ir="${k}" class="${faltan.some(id=>productos[id].seccion===k)?'recomendada':''}"><kbd>${n+1}</kbd>${dibujoCompra(i)}<b>${nombre}</b></button>`
  }).join('')}</div>`
 }
 const seguir=(clase='cream')=>mando('','caminar','Seguir',clase,'data-salir')
 function html(k){
  const d=datos(),n=d.cesta.length,t=total(d.cesta)
  const pagar=mando('','euro','Ir a caja','primary','data-ir="caja"')
  if(k==='tique'){
   return `<h2 data-picto="lista">Tu tique</h2><div class="mostradorCaja"><div class="tiqueSuper"><header>${picto('ballena')}<b>La Ballena Alegre</b><small>Supermercado · Caja 2</small></header>
    <ul>${d.ultimo.map(i=>`<li><span>${productos[i].nombre}</span><b>${dinero(productos[i].precio)}</b></li>`).join('')}</ul>
    <strong><span>Total</span>${dinero(total(d.ultimo))}</strong><i class="barras"></i>${selloNuevo?`<em>${selloNuevo}</em>`:''}</div>
    ${estrellas()}</div>
    <div class="row">${d.ultimo.includes(10)&&!d.polo?mando('','polo','Tomar el polo','primary','data-probar'):mando('','lista','Mi lista','primary','data-ver="lista"')}${mando('','disquete','Guardar tique','cream','data-guardar-tique')}${seguir()}</div>`
  }
  return titulo('La lista de '+aspecto.nombre,'lista',estrellas('data-cab'))+`<div class="toldillo"></div><div class="tienda deLista">${nota()}${pasillos()}</div>`+
   enCesta(d.cesta,(d.ultimo.length?mando('','lista','Último tique','cream','data-ver="tique"'):'')+(n?pagar:seguir('primary')))
 }
 function abrir(k,refrescar=false){
  actual=k
  const vista=html(k)
  if(refrescar){
   const y=contenido.scrollTop
   contenido.innerHTML=vista;vestirPanel('super',{quieto:true});contenido.scrollTop=y
   document.getElementById('sheet').setAttribute('aria-label',contenido.querySelector('h2').textContent)
  }else sheet('super',vista)
  const d=datos()
  const actuar=(sel,fn)=>contenido.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b))
  actuar('[data-ir]',b=>{const k=b.dataset.ir;close();ir(k,destino(k))})
  actuar('[data-ver]',b=>abrir(b.dataset.ver,true))
  actuar('[data-salir]',close)
  actuar('[data-guardar-tique]',()=>guardarTique(d,retratos))
  actuar('[data-probar]',()=>{d.polo=true;save();close();comer()})
  actuar('[data-quitar]',b=>{
   d.cesta.splice(d.cesta.indexOf(+b.dataset.quitar),1);audio.fx('tap')
   save();abrir(k,true);actualizarHud(true)
  })
 }
 function tecla(e){
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return false
  if(e.code==='KeyH'){if(actual==='lista')close();else abrir('lista',true);return true}
  if(e.code==='KeyE'){(contenido.querySelector('[data-ir=caja]')||contenido.querySelector('[data-salir]'))?.click();return true}
  if(!/^(Digit|Numpad)[1-6]$/.test(e.code))return false
  contenido.querySelectorAll('.pasillos [data-ir]')[Number(e.code.at(-1))-1]?.click()
  return true
 }
 function terminar(){
  const d=datos(),j=primero()
  if(!d.cesta.length)return
  selloNuevo=''
  if(j!==-1&&!falta(d,j).length){
   d.sellos|=1<<j;selloNuevo=recados[j][0]
   audio.fx('stamp')
  }
  d.ultimo=d.cesta;d.cesta=[];delete d.polo
  save();actualizarHud(true);abrir('tique')
 }
 const vacia=[]
 let lista=vacia,venta=null,llevar=false
 function actualizar(dt,p,habilitado,accion,motion){
  const dentro=habilitado&&dentroSuper(p.x,p.z)
  venta=accion?.type==='cobro'?accion:null
  actualizarHud(dentro,venta)
  lista=dentro?datos().cesta:vacia
  llevar=lista.length>0&&(!accion||accion.type==='route'||accion.type==='lineal')&&!motion.bike&&motion.cameraTime<0
  motion.cesta=llevar?1:0
  motion.recoger=motion.cobrar=0
 }
 function colocar(t,dt,p,camera){
  caja.actualizar(t,dt,p,camera,lista,llevar,venta,mostrador)
 }
 // Al llegar a un sitio: el estante, la caja o, con la cesta vacía, la lista.
 function llegar({seccion:k}){
  if(k!=='caja')return mostrador.empezar({type:'lineal',seccion:k,label:(secciones[k]||rincones[k])[0]})
  if(datos().cesta.length)return mostrador.empezar({type:'cobro',label:'Caja 2'})
  abrir('lista');return null
 }
 return {colmado:caja.colmado,registrar,sigue,actualizar,colocar,destino,abrir,abrirLista,tecla,terminar,datos,llegar,mostrador,/* Otro verano, otros recuerdos. */cargar(){for(const k of Object.keys(memo))delete memo[k];Object.assign(memo,leerSuper(partida.super));mostrador.cargar()},get activa(){return activo}}
}
