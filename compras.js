import {figura} from './bolsillos.js'
import {picto} from './pictos.js'
import {mando,vestirPanel} from './panel.js'
import {articulos as productos,recados,dinero,secciones,leerCompra,mundoSuper,localSuper,dentroSuper} from './surtido.js'
import {guardarTique} from './tique.js'
import {montarCaja} from './caja.js'
export function dibujoCompra(id){
 return figura(productos[id]?.forma||'cesta')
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
 let clave='',activo=false,tomar=0,actual='',selloNuevo='',recien=-1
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
 function lineal(k){
  const d=datos(),llena=d.cesta.length>=6
  return `<div class="lineal" data-seccion="${k}">${productos.filter(a=>a.seccion===k).map(({nombre,precio,id},n)=>{
   const en=d.cesta.includes(id)
   return `<button data-tomar="${id}" aria-pressed="${en}" ${!en&&llena?'disabled':''}><kbd>${n+1}</kbd>${dibujoCompra(id)}<span><b>${nombre}</b><em>${dinero(precio)}</em></span></button>`
  }).join('')}</div>`
 }
 // Lo que llevas asoma por el borde de la cesta. Tocarlo lo devuelve al estante.
 function enCesta(lista,acciones){
  return `<div class="cestaSuper"><div class="huecos">${Array.from({length:6},(_,j)=>{
   const i=lista[j]
   return i==null?'<i></i>':`<button data-quitar="${i}" class="${i===recien?'nuevo':''}" aria-label="Devolver ${productos[i].nombre}" title="Devolver ${productos[i].nombre}">${dibujoCompra(i)}<em>${picto('cerrar')}</em></button>`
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
  if(k==='caja'&&n)return titulo('La caja de Mireia','euro')+`<div class="toldillo"></div><div class="tienda"><div class="cintaCaja"><div style="--n:${Math.max(4,n)}">${d.cesta.map(dibujoCompra).join('')}</div><b>${dinero(t)}</b></div>${nota()}</div>`+
   `<div class="row">${mando('','euro',`Pagar ${dinero(t)}`,'primary','data-pagar')}${seguir()}</div>`
  if(k==='lista'||k==='caja')return titulo('La lista de Anahí','lista',estrellas('data-cab'))+`<div class="toldillo"></div><div class="tienda deLista">${nota()}${pasillos()}</div>`+
   enCesta(d.cesta,(d.ultimo.length?mando('','lista','Último tique','cream','data-ver="tique"'):'')+(n?pagar:seguir('primary')))
  return titulo(secciones[k][0])+`<div class="toldillo"></div><div class="tienda">${lineal(k)}${nota()}</div>`+
   enCesta(d.cesta,mando('','lista','Lista','cream','data-ver="lista"')+seguir('primary'))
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
    d.cesta.push(i);tomar=.57;recien=i;audio.fx('mochila')
   }else{d.cesta.splice(j,1);audio.fx('tap')}
   save();abrir(k,true);recien=-1;actualizarHud(true)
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
