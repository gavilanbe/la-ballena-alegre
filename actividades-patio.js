import {aspecto} from './aspecto.js'
// Actividades locales. No se envían llamadas, dibujos ni datos a la red.
import {picto} from './pictos.js'
import {mando} from './panel.js'
const $=id=>document.getElementById(id)
const auricular=`<svg class="auricular" viewBox="0 0 170 330" aria-hidden="true">
 <rect class="hueco" x="6" y="10" width="142" height="300" rx="34"/><path d="M12 282V42Q14 14 42 13"/>
 <path class="muelle" d="M85 262C85 292 60 300 56 286S78 268 82 286 60 308 56 296M82 296C90 316 128 322 150 300"/>
 <g class="mango"><path d="M52 34Q30 34 30 62V88Q30 104 46 106L62 108Q70 109 70 118V200Q70 209 62 210L46 212Q30 214 30 230V256Q30 284 52 284H84Q124 284 124 232V86Q124 34 84 34Z"/>
 <path class="luz" d="M84 44Q114 46 114 86V232Q114 270 86 274"/>
 <g class="rejilla"><path d="M41 62h16M41 72h16M41 82h16M41 236h16M41 246h16M41 256h16"/></g></g>
 <g class="ondas"><path d="M20 52Q8 74 20 96"/><path d="M8 40Q-10 74 8 108"/></g></svg>`
export function llamar(sheet,audio,close,quieto=false){
 sheet('llamada',`<h2>Una llamada a casa</h2><div class="telefono">${auricular}<div class="aparatoTel">
  <div class="visorTel" aria-live="polite"></div>
  <div class="tecladoTel" aria-hidden="true">${[...'123456789*0#'].map(n=>`<i>${n}</i>`).join('')}</div></div>
  <div class="row">${mando('','telefono','','primary accionTel')}<button class="cream finTel"><span>Colgar</span></button></div></div>`)
 const tel=document.querySelector('.telefono'),visor=tel.querySelector('.visorTel'),btn=tel.querySelector('.accionTel'),teclas=tel.querySelectorAll('.tecladoTel i')
 const charla=[
 [aspecto.nombre,'Abuela, ¿sabes desde dónde te llamo?','Escuchar'],
 ['Abuela','A ver… Oigo las chicharras y una pelota que va de un lado al otro. ¿Estás en el camping?','Contestar'],
 [aspecto.nombre,'¡Sí! Desde aquí veo la torre. Esta tarde te voy a hacer un dibujo en el ordenador del locutorio.','Escuchar'],
 ['Abuela','Ponme también un pino, anda. De los que te llenan las sandalias de pinaza.','Despedirse'],
 [aspecto.nombre,'Te dibujo el más alto de todos. ¡Hasta luego, abuela!','Colgar']
 ]
 let i=-1
 const pinta=(nombre,frase,boton)=>{
  visor.innerHTML=`<b>${nombre}</b><p>${frase}</p>`
  btn.querySelector('span').textContent=boton
  tel.dataset.habla=nombre==='Abuela'?'ella':nombre===aspecto.nombre?'yo':''
  if(!quieto)visor.lastChild.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:190,easing:'ease-out'})
 }
 pinta('Línea libre','Queda una moneda en el bolsillo.','Llamar a la abuela')
 tel.querySelector('.finTel').onclick=close
 const sigue=()=>{
  i++
  if(i>=charla.length)return close()
  audio.fx(i===0?'bell':'talk',{tono:i%2?.87:1.13})
  pinta(...charla[i])
  tel.querySelector('.finTel').hidden=i===charla.length-1
 }
 // La primera vez marca el número: las teclas se hunden solas.
 btn.onclick=()=>{
  if(i>=0||quieto)return sigue()
  btn.disabled=true;tel.dataset.habla='yo'
  visor.innerHTML='<b>Llamando</b><p class="marcado"></p>'
  const orden=[5,2,7,0,3,8,1,4,6];let n=0
  const marca=()=>{
   if(!tel.isConnected)return
   teclas.forEach(b=>b.classList.remove('dentro'))
   if(n===orden.length){btn.disabled=false;return sigue()}
   teclas[orden[n]].classList.add('dentro')
   visor.lastChild.textContent+='•';audio.fx('tap',{tono:1.3+.11*(orden[n]%4)});n++
   setTimeout(marca,88)
  }
  marca()
 }
}

export function dibujar(sheet,audio,prefs,save){
 const w=40,h=23, paleta=['#8bd3ed','#fff5d5','#ffbd35','#f55237','#d86c88','#884930','#336533','#84a548','#149d9c','#196397','#23394a','#e8af76']
 const fondo=()=>{
  let t=Array(w*h).fill(0)
  const bloque=(x,y,a,b,c)=>{for(let v=y;v<y+b;v++)for(let u=x;u<x+a;u++)t[v*w+u]=c}
  bloque(0,14,w,6,8);bloque(0,19,w,4,11);bloque(0,19,w,1,1)
  for(let i=0;i<13;i++)bloque((2+i*19)%36,15+i%3,2+i%3,1,[1,9,0][i%3])
  bloque(31,2,4,6,2);bloque(30,3,6,4,2)
  for(const [x,y] of [[15,5],[2,4],[25,10]]){
   bloque(x,y,6,1,1);bloque(x+2,y-1,3,1,1)
  }
  bloque(7,3,5,17,1);bloque(11,3,1,17,0);bloque(6,3,7,1,10)
  bloque(7,2,5,1,1);bloque(8,1,3,1,1);bloque(7,7,5,1,3)
  bloque(8,9,3,2,9);bloque(7,9,1,1,9);bloque(7,8,1,1,9);bloque(10,9,1,1,1)
  for(const [x,y] of [[4,10],[19,12],[35,12]]){
   bloque(x,y,1,21-y,5);bloque(x-3,y-2,7,3,6);bloque(x-2,y-3,5,1,7);bloque(x-3,y-2,4,1,7)
   bloque(x+1,y+1,1,1,5)
  }
  bloque(24,16,6,1,5);bloque(25,17,4,1,3);bloque(26,12,1,4,10)
  for(let i=0;i<3;i++)bloque(27,13+i,i+1,1,1)
  return t
 }
 const leer=()=>typeof prefs.dibujoPatio==='string'&&prefs.dibujoPatio.length===w*h&&/^[0-9ab]+$/.test(prefs.dibujoPatio)?[...prefs.dibujoPatio].map(a=>parseInt(a,12)):fondo()
 let t=leer(),pincel=3,trazo=null,antes=[]
 const nombres=['Cielo','Marfil','Sol','Rojo','Rosa','Tronco','Pino','Hoja','Turquesa','Mar','Tinta','Arena']
 sheet('pc',`<h2>Postal para la abuela</h2><div class="monitor"><div class="ventanaPc">
  <div class="tituloPc"><i>${picto('fotos')}</i><b>pinar.bmp</b><u></u><u></u><u></u></div>
  <div class="botoneraPc"><button id="anteriorPc"><i>${picto('girar')}</i><span>Deshacer</span></button><button id="limpiarPc"><i>${picto('goma')}</i><span>En blanco</span></button><button id="salvarPc"><i>${picto('disquete')}</i><span>Guardar</span></button></div>
  <canvas tabindex="0" width="800" height="460" aria-label="Dibuja arrastrando o usa las flechas y espacio"></canvas>
  <div class="paletaPc"><b id="colorPc"></b>${paleta.map((c,i)=>`<button aria-label="${nombres[i]}" title="${nombres[i]}" style="--color:${c}" data-pintura-pc="${i}"></button>`).join('')}</div></div>
  <div class="pieMonitor"><b>PC 05</b><i></i></div></div>`)
 const cv=document.querySelector('.ventanaPc canvas'),ctx=cv.getContext('2d')
 const botones=[...document.querySelectorAll('[data-pintura-pc]')]
 function elegir(i){pincel=i;botones.forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));$('colorPc').style.background=paleta[i]}
 botones.forEach((b,i)=>b.onclick=()=>elegir(i));elegir(pincel)
 let cursor=[20,11],teclado=false
 function ver(){
  for(let i=0;i<t.length;i++){ctx.fillStyle=paleta[t[i]];ctx.fillRect((i%w)*20,Math.floor(i/w)*20,20,20)}
  if(teclado){
   ctx.strokeStyle='#222';ctx.lineWidth=4;ctx.strokeRect(cursor[0]*20,cursor[1]*20,20,20)
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.strokeRect(cursor[0]*20,cursor[1]*20,20,20)
  }
  $('anteriorPc').disabled=!antes.length
 }
 const guardar=()=>{prefs.dibujoPatio=t.map(a=>a.toString(12)).join('');save()}
 function recordar(){antes.push(t.slice());if(antes.length>32)antes.shift()}
 function pintar(e){
  const r=cv.getBoundingClientRect()
  const x=Math.min(w-1,Math.max(0,Math.floor((e.clientX-r.left)*w/r.width))),y=Math.min(h-1,Math.max(0,Math.floor((e.clientY-r.top)*h/r.height)))
  const [u,v]=trazo||[x,y],n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
  for(let j=0;j<=n;j++)t[Math.round(v+(y-v)*j/n)*w+Math.round(u+(x-u)*j/n)]=pincel
  trazo=[x,y];cursor=[x,y];ver()
 }
 cv.onpointerdown=e=>{if(!e.isPrimary)return;teclado=false;cv.setPointerCapture(e.pointerId);recordar();pintar(e)}
 cv.onpointermove=e=>{if(trazo&&e.isPrimary)pintar(e)}
 cv.onlostpointercapture=()=>{trazo=null;guardar()}
 cv.onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.code]
  if(!d&&e.code!=='Space')return
  e.preventDefault();e.stopPropagation();teclado=true
  if(d)cursor=[(cursor[0]+w+d[0])%w,(cursor[1]+h+d[1])%h]
  else{recordar();t[cursor[0]+w*cursor[1]]=pincel;guardar()}
  ver()
 }
 cv.onblur=()=>{teclado=false;ver()}
 $('anteriorPc').onclick=()=>{if(antes.length)t=antes.pop();ver();guardar()}
 $('limpiarPc').onclick=()=>{recordar();t.fill(1);ver();guardar()}
 $('salvarPc').onclick=()=>{
  teclado=false;ver();guardar()
  const a=document.createElement('a');a.download='La Ballena Alegre · El pinar de Anahí.png';a.href=cv.toDataURL();a.click();audio.fx('stamp')
 }
 ver()
 return ()=>{if(trazo)guardar()}
}


// Mesa en planta. Las colisiones se integran a paso fijo para que una bola
// no atraviese la banda o a otra al caer la frecuencia de dibujo.
export function billar(sheet,audio,prefs,save){
 const tintas=['#fff6dc','#e2402b','#fbb61c','#2f86d6']
 sheet('billar',`<h2>Billar</h2><small data-cab id="marcaMesa"></small><section class="billarPatio">
  <div class="tanteo" id="tantos"></div>
  <div class="pistaMesa"><canvas width="960" height="544" aria-label="Mesa de billar. Apunta tocando el paño o con las flechas."></canvas></div>
  <p id="avisoBola" aria-live="polite"></p>
  <div class="mandosJuego"><span class="giros"><button id="izqBola" aria-label="Girar a la izquierda">${picto('girar')}</button><button id="derBola" aria-label="Girar a la derecha">${picto('girar')}</button></span>
  <label class="fuerza"><span>Fuerza</span><input type="range" min="1" max="10" value="6" id="fuerzaBola"></label>
  ${mando('reponer','rebobinar','Otra vez','cream')}${mando('taco','billar','Tirar')}</div></section>`)
 const cv=document.querySelector('.billarPatio canvas'),g=cv.getContext('2d')
 const {cos,sin,atan2,hypot,PI}=Math,r=16
 const troneras=[[57,57],[480,51],[903,57],[57,487],[480,493],[903,487]]
 let bolas,blanca,angulo,tiros,rodando,fin,anterior,resto,raf,fallo,ultima=-1
 const estado=texto=>{$('avisoBola').textContent=texto}
 const contadores=()=>{
  $('tantos').innerHTML=`<span class="bolas">${tintas.slice(1).map((c,k)=>`<i class="${bolas.find(b=>b.n===k+1).viva?'':'dentro'}" style="--c:${c}">${k+1}</i>`).join('')}</span><span>Tiros ${tiros}</span>`
  $('marcaMesa').textContent=prefs.tacos?'Récord '+prefs.tacos:''
  for(const id of ['taco','izqBola','derBola','fuerzaBola'])$(id).disabled=rodando||fin
  document.querySelector('.billarPatio').classList.toggle('mesaLimpia',!!fin)
 }
 function inicia(){
  cancelAnimationFrame(raf)
  bolas=[[278,270],[590,270],[681,115],[705,434]].map(([x,y],n)=>({x,y,vx:0,vy:0,n,color:tintas[n],viva:true}))
  blanca=bolas[0];tiros=angulo=0;rodando=fin=fallo=false
  estado('Mete las tres en pocos tiros.')
  contadores();dibujarMesa()
 }
 function circ(x,y,radio,color){
  g.beginPath();g.arc(x,y,radio,0,PI*2);g.fillStyle=color;g.fill()
 }
 function rect(x,y,w,h,c,b=0){
  g.beginPath();g.roundRect(x,y,w,h,b);g.fillStyle=c;g.fill()
 }
 // Mesa: madera con vetas, bandas con bisel, troneras de cuero y latón.
 const mesaFija=document.createElement('canvas');mesaFija.width=960;mesaFija.height=544
 {
  const h=mesaFija.getContext('2d'),caja=(x,y,w,a,c,b)=>{h.beginPath();h.roundRect(x,y,w,a,b);h.fillStyle=c;h.fill()}
  const madera=h.createLinearGradient(0,0,0,544);madera.addColorStop(0,'#a8653a');madera.addColorStop(.09,'#7d4427');madera.addColorStop(.9,'#6d3920');madera.addColorStop(1,'#4b2413')
  caja(0,0,960,544,madera,30)
  h.save();h.clip();h.globalAlpha=.16;h.strokeStyle='#2c1207'
  for(let i=0;i<46;i++){h.lineWidth=.8+i%3*.5;h.beginPath();for(let x=0;x<=960;x+=40)h.lineTo(x,i*12+3*sin(x*.011+i*1.9)+2*sin(x*.031+i));h.stroke()}
  h.restore()
  caja(33,33,894,478,'#0b3d2b',24);caja(38,36,884,470,'#2c8a5e',20)
  for(const [x,y,w,a] of [[82,36,372,19],[506,36,372,19],[82,489,372,19],[506,489,372,19],[36,82,19,380],[905,82,19,380]])caja(x,y,w,a,'#4cab7a',7)
  const pano=h.createRadialGradient(480,240,60,480,272,560);pano.addColorStop(0,'#2f9a68');pano.addColorStop(.62,'#1f7d54');pano.addColorStop(1,'#125438')
  h.save();h.beginPath();h.roundRect(52,52,856,440,12);h.fillStyle=pano;h.shadowColor='#04221766';h.fill();h.clip()
  h.globalAlpha=.05;for(let i=0;i<1500;i++){h.fillStyle=i%2?'#fff':'#000';h.fillRect((i*197.3)%860+50,(i*83.7)%444+50,3,1)}
  h.globalAlpha=.34;for(const [a,b,c,d] of [[52,52,856,12],[52,52,12,440]]){const s=h.createLinearGradient(a,b,a+(c<d?12:0),b+(c<d?0:12));s.addColorStop(0,'#03180f');s.addColorStop(1,'#03180f00');h.fillStyle=s;h.fillRect(a,b,c,d)}
  h.restore()
  h.fillStyle='#ffffff30';h.beginPath();h.arc(278,272,4,0,7);h.arc(682,272,4,0,7);h.fill()
  for(const x of [154,263,372,588,697,806])for(const y of [18,526]){h.save();h.translate(x,y);h.rotate(PI/4);h.fillStyle='#ffe9b0';h.fillRect(-4,-4,8,8);h.restore()}
  for(const y of [163,272,381])for(const x of [18,942]){h.save();h.translate(x,y);h.rotate(PI/4);h.fillStyle='#ffe9b0';h.fillRect(-4,-4,8,8);h.restore()}
  for(const [x,y] of troneras){
   const l=h.createLinearGradient(x,y-32,x,y+32);l.addColorStop(0,'#ffe08a');l.addColorStop(1,'#9c6a1c')
   h.beginPath();h.arc(x,y,31,0,7);h.fillStyle=l;h.fill();h.beginPath();h.arc(x,y,26,0,7);h.fillStyle='#0a0f10';h.fill()
   h.beginPath();h.arc(x,y+5,20,0,7);h.fillStyle='#000';h.fill();h.beginPath();h.arc(x,y,25,3.5,5.9);h.lineWidth=2;h.strokeStyle='#ffffff2e';h.stroke()
  }
 }
 function esfera(x,y,c,n){
  g.beginPath();g.ellipse(x+4,y+7,r*1.02,r*.92,0,0,7);g.fillStyle='#03180f70';g.fill()
  const l=g.createRadialGradient(x-6,y-7,1,x,y,r*1.08);l.addColorStop(0,'#fff');l.addColorStop(.18,n?c:'#fffdf4');l.addColorStop(.72,c);l.addColorStop(1,n?'#0006':'#c9bd97')
  circ(x,y,r,c);g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=l;g.fill()
  if(n){circ(x,y+.5,8.6,'#fffdf2');g.fillStyle='#14171b';g.textAlign='center';g.textBaseline='middle';g.font='900 14px Rotulo,Arial';g.fillText(n,x,y+1.4)}
  g.beginPath();g.ellipse(x-6,y-8,4.6,2.7,-.7,0,7);g.fillStyle='#ffffffd9';g.fill()
 }
 function dibujarMesa(){
  g.clearRect(0,0,960,544);g.drawImage(mesaFija,0,0)
  if(!rodando&&!fin){
   const {x,y}=blanca,c=cos(angulo),s=sin(angulo)
   g.save();g.translate(x,y);g.rotate(angulo)
   let distancia=0,objetivo
   for(let i=1;i<960;i++){
    const u=x+c*i,v=y+s*i
    objetivo=bolas.find(b=>b.n&&b.viva&&hypot(u-b.x,v-b.y)<r*2)
    if(u<68||u>892||v<68||v>476||objetivo)break
    distancia=i
   }
   for(let i=26;i<distancia-r;i+=17)circ(i,0,3.2,'#ffffffd0')
   g.strokeStyle='#ffffffd0';g.lineWidth=2.5;g.beginPath();g.arc(distancia,0,r,0,2*PI);g.stroke()
   // El taco se echa atrás tanto como la fuerza elegida
   const atras=8+Number($('fuerzaBola').value)*5
   g.translate(-atras,0);g.shadowColor='#03180f80';g.shadowBlur=7;g.shadowOffsetY=8
   const palo=g.createLinearGradient(0,-7,0,7);palo.addColorStop(0,'#ffe3ad');palo.addColorStop(.5,'#e2ad68');palo.addColorStop(1,'#a06a34')
   g.beginPath();g.moveTo(-24,-3.6);g.lineTo(-470,-8);g.lineTo(-470,8);g.lineTo(-24,3.6);g.closePath();g.fillStyle=palo;g.fill();g.shadowColor='transparent'
   g.fillStyle='#16357a';g.beginPath();g.moveTo(-262,-6.1);g.lineTo(-470,-8);g.lineTo(-470,8);g.lineTo(-262,6.1);g.fill();g.fillStyle='#fbd21a';g.fillRect(-270,-6.2,8,12.4)
   rect(-28,-3.8,7,7.6,'#fffdf2');rect(-21,-3.8,5,7.6,'#2f86d6',1);g.restore()
   if(objetivo){
    const ang=atan2(objetivo.y-y-distancia*s,objetivo.x-x-distancia*c)
    for(let i=24;i<165;i+=13){
     const u=objetivo.x+cos(ang)*i,v=objetivo.y+sin(ang)*i
     if(u<59||u>901||v<59||v>485)break
     circ(u,v,3,'#fbd21a')
    }
   }
  }
  for(const b of bolas)if(b.viva)esfera(b.x,b.y,b.color,b.n)
 }
 function paso(dt){
  for(const b of bolas)if(b.viva){
   b.x+=b.vx*dt;b.y+=b.vy*dt
   if(troneras.some(([x,y])=>hypot(x-b.x,y-b.y)<26)){
    b.viva=false;b.vy=b.vx=0
    if(!b.n)fallo=true
    audio.fx(b.n?'bell':'tap',{tono:b.n?1.26:.61});contadores();continue
   }
   if(b.x<68||b.x>892){b.x=Math.max(68,Math.min(892,b.x));b.vx*=-.86}
   if(b.y<68||b.y>476){b.y=Math.max(68,Math.min(476,b.y));b.vy*=-.86}
   const v=hypot(b.vx,b.vy),s=v?Math.max(0,1-(.74+102/v)*dt):0
   b.vx*=s;b.vy*=s
  }
  for(const a of bolas)if(a.viva)for(const b of bolas)if(b.viva&&a.n<b.n){
   const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)
   if(d>=2*r||d===0)continue
   const x=dx/d,y=dy/d,q=(2*r-d)*.5
   a.x-=x*q;a.y-=y*q;b.x+=x*q;b.y+=y*q
   const imp=.977*((a.vx-b.vx)*x+(a.vy-b.vy)*y)
   if(imp<=0)continue
   a.vx-=x*imp;a.vy-=y*imp;b.vx+=x*imp;b.vy+=y*imp
   if(imp>42&&performance.now()-ultima>68){audio.fx('tap',{tono:1.55});ultima=performance.now()}
  }
 }
 function cuadro(t){
  resto+=Math.min(.08,(t-anterior)/1000);anterior=t
  while(resto>=1/240){paso(1/240);resto-=1/240}
  rodando=bolas.some(b=>b.viva&&hypot(b.vx,b.vy)>1)
  if(rodando)raf=requestAnimationFrame(cuadro)
  else{
   if(fallo){
    tiros++
    for(let i=0;i<9;i++){
     blanca.x=278;blanca.y=114+i*39
     if(!bolas.some(b=>b.viva&&hypot(b.x-blanca.x,b.y-blanca.y)<2*r+2))break
    }
    blanca.viva=true
   }
   fin=!bolas.some(b=>b.n&&b.viva)
   if(fin){
    if(!prefs.tacos||tiros<prefs.tacos){prefs.tacos=tiros;save()}
    audio.fx('stamp')
   }
   estado((fallo?'Blanca dentro: un tiro más. ':'')+(fin?'¡Mesa limpia!':'Toca el paño para apuntar.'))
   contadores()
  }
  dibujarMesa()
 }
 function tirar(){
  if(rodando||fin)return
  tiros++;fallo=false;rodando=true;resto=0
  const f=170+Number($('fuerzaBola').value)*101
  blanca.vx=f*cos(angulo);blanca.vy=f*sin(angulo)
  audio.fx('tap',{tono:1.1});estado('');contadores()
  anterior=performance.now();raf=requestAnimationFrame(cuadro)
 }
 function apuntar(e){
  if(rodando||fin)return
  const a=cv.getBoundingClientRect()
  angulo=atan2((e.clientY-a.top)*544/a.height-blanca.y,(e.clientX-a.left)*960/a.width-blanca.x)
  dibujarMesa()
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);apuntar(e)}
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))apuntar(e)}
 const girar=n=>{if(!rodando&&!fin){angulo+=n*PI/360;dibujarMesa()}}
 const tecla=e=>{
  if(e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();girar(e.code==='ArrowLeft'?-1:1)}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)tirar()}
 }
 // Un toque afina medio grado; mantener pulsado sigue girando.
 let giro=0
 for(const [id,n] of [['izqBola',-1],['derBola',1]]){
  const b=$(id),suelta=()=>{clearInterval(giro);giro=0}
  b.onpointerdown=()=>{suelta();girar(n);const t=performance.now();giro=setInterval(()=>{if(performance.now()-t>210)girar(2*n)},24)}
  b.onpointerup=b.onpointerleave=b.onpointercancel=suelta
  b.onclick=e=>{if(!e.detail)girar(n)}
 }
 const fuerza=$('fuerzaBola'),medir=()=>fuerza.style.setProperty('--lleno',(fuerza.value-1)/9*100+'%')
 fuerza.oninput=()=>{medir();dibujarMesa()};medir()
 $('taco').onclick=tirar;$('reponer').onclick=inicia
 window.addEventListener('keydown',tecla)
 inicia()
 return ()=>{window.removeEventListener('keydown',tecla);cancelAnimationFrame(raf);clearInterval(giro)}
}
