// Comprar en primera persona: se mira el estante, se cogen las cosas y caen en la
// cesta. En la caja se pasan una a una por el lector y se paga con monedas.
import * as T from 'three'
import {articulos,dinero,recados,secciones,mundoSuper} from './surtido.js'
import {picto} from './pictos.js'
const {PI,sin,cos,min,max,abs,exp,atan,tan,random}=Math
const sat=u=>max(0,min(1,u)),suave=u=>(u=sat(u))*u*(3-2*u)
// Sitio de cada tabla en la tienda. n es el lado desde el que se mira.
export const expositores={
 pan:{c:[-6.46,1.376,-4.72],n:1,ids:[0,1,12],dx:.56,lejos:1.72,alto:.72,tabla:[1.86,.38,'#c98d50']},
 fruta:{c:[-6.44,.985,1.76],n:-1,ids:[3,2,13],dx:.58,lejos:1.36,alto:.78},
 bebida:{c:[-2.72,.985,2.5],n:1,ids:[4,5,14],dx:.46,lejos:1.5,alto:.82,tabla:[1.62,.34,'#f7f4ea']},
 desayuno:{c:[-1.776,1.137,-3.13],n:1,ids:[6,7,15],dx:.5,lejos:1.46,alto:.36},
 costa:{c:[8.29,.80,5.42],n:-1,ids:[8,9,16],dx:.54,lejos:1.5,alto:.62,mesa:true},
 helado:{c:[1.3,.985,2.5],n:1,ids:[10,11,17],dx:.42,lejos:1.42,alto:.76,tabla:[1.5,.34,'#f7f4ea']},
}
const enCinta=[7.86,1.09,-.2],lector=[8.42,1.09,-.2],bolsa=[9.25,1.09,-.2]
const monedas=[200,100,50,20,10,5]
const textoMoneda=['2 €','1 €','50','20','10','5']
function caraMoneda(i){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),oro='#e2b23c',plata='#d9dee0',cobre='#d0793f'
 const [borde,centro]=i===0?[plata,oro]:i===1?[oro,plata]:i<5?[oro,'#efc65a']:[cobre,'#de8c52']
 g.fillStyle=borde;g.fillRect(0,0,128,128);g.fillStyle=centro;g.beginPath();g.arc(64,64,i<2?46:55,0,7);g.fill()
 g.strokeStyle='#0003';g.lineWidth=3;g.stroke()
 g.textAlign='center';g.textBaseline='middle';g.font=`900 ${i<2?50:62}px Rotulo,Arial`;g.fillStyle='#fff9';g.fillText(textoMoneda[i],65,69);g.fillStyle='#4a3413';g.fillText(textoMoneda[i],64,67)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return [t,borde]
}
export function crearMostrador({scene,camera,tienda,genero,cesta,cestaEn,prefs,audio,datos,save,salir,siguiente,verLista,pagado,refrescar}){
 let e=null,modo='',t=0,ui,fila=[],vuelos=[],C,aspecto=0,foco=-1
 const P=new T.Vector3(),Q=new T.Vector3(),desdeP=new T.Vector3(),desdeQ=new T.Quaternion(),miraQ=new T.Quaternion(),M4=new T.Matrix4()
 const donde=new Array(articulos.length).fill('estante')
 const escalaD=()=>camera.aspect<.87?.66:1
 const sitio=(k,i)=>{const x=expositores[k];return [x.c[0]+x.n*(i-1)*x.dx*escalaD(),x.c[1],x.c[2]]}
 function posar(id,x,y,z,k=1,giro=0){
  const m=genero[id],p=m.userData.pose,s=p.e*k
  if(m.parent!==tienda)tienda.add(m)
  m.position.set(x,y+p.y*k,z);m.scale.setScalar(s);m.rotation.set(p.rx,p.ry+giro,p.rz);m.visible=true
 }
 // Tablas y mesa de muestras: un mueble por sección, sin tocar la nave.
 for(const x of Object.values(expositores)){
  const pieza=(c,px,py,pz,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(px,py,pz);m.receiveShadow=m.castShadow=true;tienda.add(m)}
  if(x.tabla){const [w,d,c]=x.tabla;pieza(c,x.c[0],x.c[1]-.013,x.c[2],w,.024,d);for(const s of [-1,1])pieza('#a86d38',x.c[0]+s*(w/2+.012),x.c[1]-.013,x.c[2],.024,.034,d)}
  if(x.mesa){pieza('#fdfaf0',x.c[0],x.c[1]-.018,x.c[2],1.9,.034,.42);for(let i=0;i<12;i++)pieza(i%2?'#fdfaf0':'#1f6fc4',x.c[0]+(i-5.5)*.158,x.c[1]-.13,x.c[2]-.214,.158,.2,.012);for(const s of [-1,1])for(const q of [-1,1])pieza('#c98d50',x.c[0]+s*.86,x.c[1]/2,x.c[2]+q*.16,.05,x.c[1]-.05,.05)}
 }
 function crearUI(){
  const el=document.createElement('section');el.id='tienda3d';el.hidden=true
  el.innerHTML=`<header><button class="volverAca" id="dejarEstante" title="Volver al pasillo · Esc" aria-label="Volver al pasillo">${picto('volver')}</button><h2></h2></header><div id="etiquetas"></div><aside class="notaSuper"></aside><strong id="gritoTienda" role="status"></strong><footer><b id="sumaTienda"></b><button class="cream" id="listaTienda"><i>${picto('lista')}</i><span>Lista</span><kbd>H</kbd></button><button class="primary" id="sigueTienda"><i></i><span></span><kbd>E</kbd></button></footer>`
  document.body.append(el);ui={el,titulo:el.querySelector('h2'),nota:el.querySelector('aside')}
  for(const n of el.querySelectorAll('[id]'))ui[n.id]=n
  ui.dejarEstante.onclick=salir;ui.listaTienda.onclick=()=>{salir();verLista()};ui.sigueTienda.onclick=()=>principal()
 }
 function crearCaja(){
  C={g:new T.Group(),plato:[],tipos:[]};C.g.visible=false;scene.add(C.g)
  const cuero=new T.Mesh(new T.BoxGeometry(1,.03,1),new T.MeshLambertMaterial({color:0xb5402f})),borde=new T.Mesh(new T.BoxGeometry(1,.02,1),new T.MeshLambertMaterial({color:0xfbd21a}))
  C.g.add(cuero,borde);C.cuero=cuero;C.borde=borde
  const r=[.052,.047,.049,.045,.04,.043]
  for(let i=0;i<6;i++){
   const [map,c]=caraMoneda(i),lado=new T.MeshPhongMaterial({color:c,shininess:80,specular:0x777777}),tapa=new T.MeshPhongMaterial({map,shininess:70,specular:0x555555})
   const m=new T.Mesh(new T.CylinderGeometry(r[i],r[i],.011,34).rotateY(PI/2),[lado,tapa,tapa]);m.castShadow=true;C.tipos.push(m)
   for(let j=0;j<3;j++){const q=m.clone();q.position.set(0,j*.012,0);C.g.add(q);(C.montones??=[]).push([i,j,q])}
  }
  const plato=new T.Mesh(new T.CylinderGeometry(.15,.13,.02,34),new T.MeshPhongMaterial({color:0x173f5f,shininess:60}));plato.position.set(8.05,1.115,-.13);plato.visible=false;tienda.add(plato);C.bandeja=plato
  const b=document.createElement('canvas');b.width=256;b.height=136;const g=b.getContext('2d')
  C.imprimir=n=>{const [papel,marco]=n===5?['#b9c7a8','#8da583']:n===10?['#e2b3a2','#c97b66']:['#a9c3df','#6f94bd']
  g.fillStyle=papel;g.fillRect(0,0,256,136);g.fillStyle=marco;g.fillRect(8,8,240,120);g.fillStyle='#dfe8cf';g.fillRect(16,16,224,104);g.strokeStyle='#6f8f79';g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.arc(166,132,28+i*17,PI,0);g.stroke()}
  g.fillStyle='#3d5b48';g.font='900 56px Arial';g.textAlign='left';g.fillText(n,26,68);g.font='900 20px Arial';g.fillText('EURO',28,102);if(C.billete)C.billete.material.map.needsUpdate=true}
  C.imprimir(5)
  const map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace
  C.billete=new T.Mesh(new T.PlaneGeometry(.24,.128,8,1),new T.MeshLambertMaterial({map,side:T.DoubleSide}));C.billete.visible=false;tienda.add(C.billete)
 }
 const listaPendiente=()=>{const r=recados.findIndex((_,i)=>!(datos().sellos&1<<i));return r<0?null:{r,ids:recados[r].slice(1),faltan:recados[r].slice(1).filter(i=>!datos().cesta.includes(i))}}
 function grito(s,clase=''){ui.gritoTienda.textContent=s;ui.gritoTienda.className=clase;if(s&&!prefs.quieto)ui.gritoTienda.animate([{scale:.5,opacity:0},{scale:1.12,opacity:1,offset:.6},{scale:1}],{duration:260})}
 function boton(ic,txt){const b=ui.sigueTienda;b.children[0].innerHTML=picto(ic);b.children[1].textContent=txt}
 function pintar(){
  const d=datos(),n=d.cesta.length,p=listaPendiente()
  if(modo==='lineal'){
   ui.titulo.textContent=secciones[e.seccion][0]
   ui.sumaTienda.innerHTML=`<small>${n}/6</small>${dinero(d.cesta.reduce((s,i)=>s+articulos[i].precio,0))}`
   for(const [j,{id,b}] of fila.entries()){
    const en=d.cesta.includes(id),a=articulos[id]
    b.setAttribute('aria-pressed',en);b.disabled=!en&&n>=6;b.classList.toggle('pedido',!!p?.faltan.includes(id))
    b.innerHTML=`<span><kbd>${j+1}</kbd><b>${a.nombre}</b><em>${en?'En la cesta':dinero(a.precio)}</em></span>`
   }
   const aqui=p?.faltan.some(i=>articulos[i].seccion===e.seccion),q=p?.faltan.find(i=>articulos[i].seccion!==e.seccion)
   e.sigue=!aqui&&q!=null?articulos[q].seccion:p&&!p.faltan.length||!p&&n?'caja':''
   boton(e.sigue==='caja'?'euro':'caminar',e.sigue==='caja'?'Ir a caja':e.sigue?secciones[e.sigue][0]:'Seguir')
   ui.nota.hidden=!p
   if(p)ui.nota.innerHTML=`<h3>${recados[p.r][0]}</h3><ul>${p.ids.map(i=>`<li class="${d.cesta.includes(i)?'ya':''}">${articulos[i].nombre}</li>`).join('')}</ul>`
  }else{
   ui.titulo.textContent='Caja 2';ui.nota.hidden=true
   ui.sumaTienda.innerHTML=modo==='cinta'?`<small>Total</small>${dinero(e.importe)}`:`<small>Faltan</small>${dinero(max(0,e.total-e.dado))}`
   ui.sigueTienda.hidden=e.fin!=null
   if(modo==='cinta')boton('cesta','Pasar');else boton('euro',`Billete de ${papelDe()} €`)
  }
 }
 function etiquetas(lista){
  ui.etiquetas.replaceChildren();return lista.map(o=>{const b=document.createElement('button');ui.etiquetas.append(b);return {...o,b}})
 }
 function abrir(){
  if(!ui)crearUI()
  t=0;ui.el.hidden=false;grito('');desdeP.copy(camera.position);desdeQ.copy(camera.quaternion);desde=camera.fov
  document.body.classList.add('enPistas');aspecto=0
 }
 let desde=50
 function empezar(ev){
  e=ev;e.deporte=true;e.duration=Infinity;e.t=0
  if(e.type==='lineal'){
   abrir();modo='lineal';foco=-1;ui.el.dataset.modo=modo
   fila=etiquetas(expositores[e.seccion].ids.map(id=>({id})))
   for(const [i,o] of fila.entries()){o.b.dataset.tomar=o.id;o.b.onclick=()=>tomar(o.id);o.b.onpointerenter=()=>{foco=i};o.b.onpointerleave=()=>{foco=-1};o.b.onfocus=()=>{if(o.b.matches(':focus-visible'))foco=i}}
  }else{
   abrir();if(!C)crearCaja()
   modo='cinta';ui.el.dataset.modo=modo;fila=etiquetas([{lector:true}]);fila[0].b.onclick=pasar;fila[0].b.setAttribute('aria-label','Pasar por el lector');fila[0].b.dataset.pasar=''
   Object.assign(e,{importe:0,pasados:0,dado:0,total:datos().cesta.reduce((s,i)=>s+articulos[i].precio,0),mano:0,sale:[],fin:null})
   e.cola=datos().cesta.map((id,i)=>({id,x:enCinta[0]-.9-i*.27,s:-1}))
   C.plato.forEach(m=>tienda.remove(m));C.plato=[];C.billete.visible=false
  }
  pintar();return e
 }
 function cerrar(){
  if(!e)return
  for(const v of vuelos)v.fin?.()
  vuelos=[];e=null;modo='';ui.el.hidden=true;document.body.classList.remove('enPistas')
  if(C){C.g.visible=C.bandeja.visible=C.billete.visible=false;for(const m of C.plato)tienda.remove(m);C.plato=[]}
 }
 // ——— El estante ———
 function tomar(id){
  if(modo!=='lineal'||t<.25||vuelos.some(v=>v.id===id))return
  const d=datos(),j=d.cesta.indexOf(id),m=genero[id],k=e.seccion,i=expositores[k].ids.indexOf(id)
  if(j<0){
   if(d.cesta.length>=6)return
   d.cesta.push(id)
   vuelos.push({id,t:0,T:prefs.quieto?.25:.62,de:m.getWorldPosition(new T.Vector3()),a:v=>cestaEn(d.cesta.indexOf(id),v),s0:m.scale.x,s1:.92*m.userData.caben,giro:.8,cae:()=>{audio.fx('mochila',{tono:1.1+.05*d.cesta.length});e&&(e.bote=1)}})
   audio.fx('toque')
  }else{
   m.getWorldPosition(P);d.cesta.splice(j,1)
   vuelos.push({id,t:0,T:prefs.quieto?.2:.5,de:P.clone(),a:v=>tienda.localToWorld(v.set(...sitio(k,i))),s0:.92*m.userData.caben,s1:m.userData.pose.e,giro:-.6,cae:()=>audio.fx('posa')})
   audio.fx('tap')
  }
  const p=listaPendiente();if(j<0&&p&&!p.faltan.length&&p.ids.includes(id)){audio.fx('ding');grito('¡Lista completa!','mio');setTimeout(()=>modo==='lineal'&&grito(''),1300)}
  save();refrescar();pintar()
 }
 function principal(){
  if(!e||t<.25)return
  if(modo==='lineal'){const k=e.sigue;salir();if(k)siguiente(k)}
  else if(modo==='cinta')pasar()
  else if(e.fin==null)billete()
 }
 // ——— La caja ———
 function pasar(){
  if(modo!=='cinta'||t<.4||e.gesto>0)return
  const q=e.cola[0];if(!q||q.x<enCinta[0]-.12)return
  e.cola.shift();q.s=0;e.sale.push(q);e.gesto=.26;e.mano=1
 }
 function moneda(i){
  if(modo!=='pago'||e.fin!=null||t<.2||C.plato.length>26)return
  const m=C.tipos[i].clone(),n=C.plato.length,a=n*2.4,r=.02+.028*Math.sqrt(n%13)
  tienda.add(m);C.plato.push(m);C.montones.find(q=>q[0]===i&&q[1]===2)[2].getWorldPosition(P);tienda.worldToLocal(P);m.position.copy(P)
  vuelos.push({moneda:m,t:0,T:prefs.quieto?.2:.42,p0:P.clone(),p1:new T.Vector3(8.05+r*cos(a),1.133+.011*Math.floor(n/7),-.13+r*sin(a)*.9),cae:()=>audio.fx('chapa',{tono:1.5-.12*i})})
  e.dado+=monedas[i];if(e.dado>=e.total)cobrado();pintar()
 }
 // El billete más pequeño que cubre lo que falta.
 const papelDe=()=>[5,10,20].find(n=>n*100>=e.total-e.dado)||20
 function billete(){
  // Quien venga pasando cosas deprisa no paga sin querer.
  if(modo!=='pago'||e.fin!=null||t<.9)return
  const n=C.billete;n.visible=true;C.imprimir(papelDe());e.dado+=100*papelDe()
  P.set(0,-.3,-.6).applyMatrix4(camera.matrixWorld);tienda.worldToLocal(P)
  vuelos.push({moneda:n,papel:true,t:0,T:.55,p0:P.clone(),p1:new T.Vector3(8.05,1.142+.011*Math.ceil(C.plato.length/7),-.13),cae:()=>audio.fx('papel')})
  cobrado();pintar()
 }
 function cobrado(){
  e.fin=0;const v=e.dado-e.total;e.cambio=v
  setTimeout(()=>{if(!e||modo!=='pago')return;audio.fx(v?'atm':'win');grito(v?'Cambio '+dinero(v):'¡Justo!',v?'':'mio')},480)
 }
 function tecla(ev){
  if(ev.repeat){ev.preventDefault();return}
  const c=ev.code,n=/^(Digit|Numpad)[1-6]$/.test(c)?+c.at(-1)-1:-1
  if(c==='Escape')salir()
  else if(c==='KeyH'){if(modo==='lineal'){salir();verLista()}}
  else if(n>=0){if(modo==='lineal'){if(fila[n])tomar(fila[n].id)}else if(modo==='pago')moneda(n)}
  else if(modo==='lineal'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(c)){foco=c==='ArrowLeft'||c==='KeyA'?max(0,foco<0?0:foco-1):min(2,foco+1);fila[foco].b.focus({preventScroll:true});audio.fx('tap',{tono:1.3})}
  else if(c==='Space'||c==='Enter'){if(modo==='lineal'&&foco>=0)tomar(fila[foco].id);else principal()}
  else if(c==='KeyE')principal()
  else return
  ev.preventDefault()
 }
 function avanzar(dt){
  t+=dt
  for(const v of vuelos){v.t+=dt;if(v.t>=v.T&&!v.listo){v.listo=true;v.cae?.()}}
  vuelos=vuelos.filter(v=>!v.listo||v.moneda&&(v.moneda.position.copy(v.p1),v.moneda.rotation.set(v.papel?-PI/2:0,v.papel?0:v.p1.x*40,v.papel?.12:0),false))
  if(modo==='lineal')e.bote=max(0,(e.bote||0)-dt*3)
  else if(modo==='cinta'){
   e.gesto=max(0,(e.gesto||0)-dt)
   e.cola.forEach((q,i)=>{const m=enCinta[0]-i*.27;q.x+=min(m-q.x,dt*1.15)})
   for(const q of e.sale){const a=q.s;q.s+=dt/.62;if(a<.42&&q.s>=.42){e.importe+=articulos[q.id].precio;e.pasados++;e.luz=.18;audio.fx('ding',{tono:1.5});pintar()}}
   e.luz=max(0,(e.luz||0)-dt)
   if(!e.cola.length&&e.sale.every(q=>q.s>=1.25)){
    modo='pago';ui.el.dataset.modo=modo;t=0;audio.fx('cremallera');C.bandeja.visible=true
    fila=etiquetas(monedas.map((_,i)=>({moneda:i})));for(const o of fila){o.b.dataset.moneda=monedas[o.moneda];o.b.setAttribute('aria-label',textoMoneda[o.moneda]+(o.moneda>1?' céntimos':''));o.b.innerHTML=`<kbd>${o.moneda+1}</kbd>`;o.b.onclick=()=>moneda(o.moneda)}
    pintar()
   }
  }else if(modo==='pago'&&e.fin!=null){
   e.fin+=dt
   if(e.fin>(e.cambio?2:1.75)){const d=pagado;salir();d()}
  }
  if(e)e.mano=e.gesto>0?sin(PI*(1-e.gesto/.26)):0
 }
 function encuadrar(_,dt,player){
  if(!e)return
  player.root.visible=false
  const ancho=camera.aspect<.87
  let fov,mira
  if(modo==='lineal'){
   const x=expositores[e.seccion],lejos=x.lejos,s=escalaD()
   P.set(...mundoXYZ(x.c[0]+x.n*(ancho?0:.12),x.c[1]+x.alto,x.c[2]+x.n*lejos))
   Q.set(...mundoXYZ(x.c[0]+x.n*(ancho?0:.12),x.c[1]+(ancho?.0:.03),x.c[2]))
   const d=P.distanceTo(Q);fov=2*atan((x.dx*s*(ancho?1.62:2.35))/d/camera.aspect)*180/PI;fov=max(ancho?50:38,min(74,fov))
  }else{
   const pago=modo==='pago'
   P.set(...mundoXYZ(pago?8.02:7.86,pago?1.98:1.96,pago?1.14:1.2));Q.set(...mundoXYZ(pago?8.12:7.98,pago?(ancho?1.14:1.2):1.2,-.42))
   fov=ancho?74:50
  }
  M4.lookAt(P,Q,camera.up);miraQ.setFromRotationMatrix(M4)
  if(e.vista!==modo){e.vista=modo;desdeP.copy(e.ult?.p||desdeP);desdeQ.copy(e.ult?.q||desdeQ);desde=e.ult?.f||desde;e.entra=0}
  e.entra=min(1,(e.entra||0)+dt/(prefs.quieto?.01:.6));const k=suave(e.entra)
  camera.position.copy(desdeP).lerp(P,k);camera.quaternion.copy(desdeQ).slerp(miraQ,k)
  camera.fov=desde+(fov-desde)*k;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  e.ult={p:camera.position.clone(),q:camera.quaternion.clone(),f:camera.fov}
  ui.el.classList.toggle('lista',e.entra>.85)
  const D=.74,h=D*tan(camera.fov*PI/360),w=h*camera.aspect
  if(modo==='lineal'){
   // La cesta, colgada del brazo: abajo, dentro del campo y nunca tapando un precio.
   const b=prefs.quieto?0:(e.bote||0)*.012*sin((e.bote||0)*9)
   cesta.visible=true;if(cesta.parent!==scene)scene.add(cesta)
   P.set(ancho?0:w*.74,-h*(ancho?.64:.56)+b+(1-k)*-.3,-D).applyMatrix4(camera.matrixWorld)
   const z=ancho?.72:.74;cesta.scale.setScalar(z)
   cesta.quaternion.copy(camera.quaternion).multiply(miraQ.setFromEuler(new T.Euler(ancho?.86:.98,PI/2-(ancho?.2:.05),0,'XYZ')))
   cesta.position.copy(P).add(Q.set(0,.27*z,0).applyQuaternion(cesta.quaternion));cesta.updateMatrixWorld(true)
   colocarGenero(dt)
  }else{
   cesta.visible=false
   if(modo==='pago'){
    const col=ancho?3:6,dx=min(.15,w*2*(ancho?.27:.115)),dz=dx*.86
    C.g.visible=true;C.g.position.set(ancho?0:-w*.12,-h*(ancho?.50:.62)-(1-sat(t/.35))*.3,-D).applyMatrix4(camera.matrixWorld)
    C.g.quaternion.copy(camera.quaternion).multiply(miraQ.setFromEuler(new T.Euler(.86,0,0)))
    const fz=ancho?2:1;C.cuero.scale.set(col*dx+.05,1,fz*dz+.06);C.cuero.position.y=-.022;C.borde.scale.set(col*dx+.075,1,fz*dz+.085);C.borde.position.y=-.034
    for(const [i,j,m] of C.montones)m.position.set((i%col-(col-1)/2)*dx,j*.012,(Math.floor(i/col)-(fz-1)/2)*dz)
    C.g.updateMatrixWorld(true)
   }else C.g.visible=false
   colocarCaja()
  }
  rotular()
 }
 const mundoXYZ=(x,y,z)=>{const [a,b]=mundoSuper(x,z);return [a,y,b]}
 function colocarGenero(){
  const d=datos()
  for(const v of vuelos)if(v.id!=null&&!v.listo){
   const m=genero[v.id],k=suave(v.t/v.T);if(m.parent!==scene)scene.add(m)
   v.a(Q);m.position.copy(v.de).lerp(Q,k);m.position.y+=.24*sin(PI*k);m.scale.setScalar(v.s0+(v.s1-v.s0)*k)
   m.rotation.set(m.userData.pose.rx,v.giro*k*PI,m.userData.pose.rz*(1-k)+.4*sin(PI*k));m.visible=true
  }
  const ids=expositores[e.seccion].ids
  for(const [i,id] of ids.entries())if(!d.cesta.includes(id)&&!vuelos.some(v=>v.id===id)){
   const [x,y,z]=sitio(e.seccion,i),alza=genero[id].userData.alza=(genero[id].userData.alza||0)+((foco===i?1:0)-(genero[id].userData.alza||0))*.2
   posar(id,x,y+.045*alza,z+expositores[e.seccion].n*.05*alza,1+.09*alza,(expositores[e.seccion].n<0?PI:0)+.35*alza*sin(t*2.2))
  }
 }
 function colocarCaja(){
  for(const m of genero)m.visible=false
  if(modo==='cinta'){
   e.cola.forEach(q=>posar(q.id,q.x,enCinta[1],enCinta[2],.92))
   for(const q of e.sale){const s=q.s;if(s>=1.25)continue
    const a=suave(s/.42),b=suave((s-.45)/.7),x=enCinta[0]+(lector[0]-enCinta[0])*a+(bolsa[0]-lector[0])*b
    posar(q.id,x,enCinta[1]+.16*sin(PI*sat(s/.9)),enCinta[2]-.02,.92,-1.4*b)}
  }
  for(const v of vuelos)if(v.moneda){const k=suave(v.t/v.T);v.moneda.position.copy(v.p0).lerp(v.p1,k);v.moneda.position.y+=.13*sin(PI*k);v.moneda.rotation.set(v.papel?-PI/2-.6*(1-k):k*PI*4,0,v.papel?.12:0)}
 }
 function rotular(){
  const W=innerWidth,H=innerHeight,pon=(b,v,w,h)=>{v.project(camera);b.style.transform=`translate(${((v.x+1)/2*W-w/2).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px)`;b.style.width=w.toFixed(0)+'px';b.style.height=h.toFixed(0)+'px'}
  if(modo==='lineal'){
   const x=expositores[e.seccion]
   tienda.localToWorld(P.set(...sitio(e.seccion,0)));tienda.localToWorld(Q.set(...sitio(e.seccion,1)));const paso=abs(P.project(camera).x-Q.project(camera).x)*W/2
   fila.forEach(({b},i)=>{const [a,y,z]=sitio(e.seccion,i);tienda.localToWorld(P.set(a,y,z));const alto=P.clone().setY(P.y+.36).project(camera).y;const v=P.clone().project(camera);const h=(alto-v.y)*H/2;b.style.setProperty('--sube',h.toFixed(0)+'px');pon(b,P,min(270,paso*.94),0);b.style.height=''})
  }else if(modo==='cinta'){tienda.localToWorld(P.set(enCinta[0],1.42,enCinta[2]));pon(fila[0].b,P,H*.24,H*.26)}
  else for(const [i,j,m] of C.montones)if(j===2){m.getWorldPosition(P);const a=P.clone().project(camera);m.getWorldPosition(Q);Q.add(new T.Vector3(.066,0,0).applyQuaternion(camera.quaternion)).project(camera);const r=(Q.x-a.x)*W;P.copy(a).unproject(camera);pon(fila[i].b,P,r,r);fila[i].b.style.marginTop=-r/2+'px'}
 }
 // Fuera del mostrador, lo que no va en la cesta espera en su tabla.
 function reponer(dentro){
  const d=datos()
  for(const [k,x] of Object.entries(expositores))for(const [i,id] of x.ids.entries()){
   if(d.cesta.includes(id))continue
   const m=genero[id];if(!dentro){m.visible=false;continue}
   posar(id,...sitio(k,i),1,x.n<0?PI:0)
  }
 }
 return {empezar,cerrar,avanzar,encuadrar,tecla,reponer,vuela:id=>vuelos.some(v=>v.id===id&&!v.listo),get abierto(){return !!e},get estado(){return {modo,e,t,vuelos:vuelos.length}}}
}
