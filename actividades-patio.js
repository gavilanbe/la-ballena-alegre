// Actividades locales. No se envían llamadas, dibujos ni datos a la red.
const $=id=>document.getElementById(id)
export function llamar(sheet,audio,close){
 sheet('llamada',`<section class="llamada"><small>Recepción · Teléfono público</small><h2>Una llamada a casa</h2>
  <div class="visorTel" aria-live="polite"></div><div class="cableTel"></div>
  <button class="accionTel"></button> <button class="finTel">Colgar</button></section>`)
 const visor=document.querySelector('.visorTel'),btn=document.querySelector('.accionTel')
 const charla=[
 ['ANAHÍ','Abuela, ¿sabes desde dónde te llamo?','Escuchar'],
 ['ABUELA','A ver… Oigo las chicharras y una pelota que va de un lado al otro. ¿Estás en el camping?','Contestar'],
 ['ANAHÍ','¡Sí! Desde aquí veo la torre. Esta tarde te voy a hacer un dibujo en el ordenador del locutorio.','Escuchar'],
 ['ABUELA','Ponme también un pino, anda. De los que te llenan las sandalias de pinaza.','Despedirse'],
 ['ANAHÍ','Te dibujo el más alto de todos. ¡Hasta luego, abuela!','Colgar']
 ]
 let i=-1
 const pinta=(nombre,frase,boton)=>{
  visor.innerHTML=`<b>${nombre}</b><p>${frase}</p>`
  btn.innerText=boton
 }
 pinta('LÍNEA LIBRE','Queda una moneda en el bolsillo de la mochila.','Llamar a la abuela')
 document.querySelector('.finTel').onclick=close
 btn.onclick=()=>{
  i++
  if(i>=charla.length)return close()
  audio.fx(i===0?'bell':'talk',{tono:i%2?.87:1.13})
  pinta(...charla[i])
  document.querySelector('.finTel').hidden=i===charla.length-1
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
 sheet('pc',`<section class="pcPatio"><small>Locutorio · PC 05</small><h2>Postal para la abuela</h2>
  <div class="ventanaPc"><div><b>pinar.bmp</b><span>40 × 23</span></div>
  <canvas tabindex="0" width="800" height="460" aria-label="Dibuja arrastrando o usa las flechas y espacio"></canvas>
  <div class="paletaPc">${paleta.map((c,i)=>`<button aria-label="${['Cielo','Marfil','Sol','Rojo','Rosa','Tronco','Pino','Hoja','Turquesa','Mar','Tinta','Arena'][i]}" style="--color:${c}" data-pintura-pc="${i}"></button>`).join('')}</div></div>
  <p>Elige un color y pinta encima. Tu dibujo se queda en este ordenador del juego.</p>
  <div class="botoneraPc"><button id="anteriorPc">Deshacer</button><button id="limpiarPc">En blanco</button><button id="salvarPc">Guardar PNG</button></div>
 </section>`)
 const cv=document.querySelector('.ventanaPc canvas'),ctx=cv.getContext('2d')
 const botones=[...document.querySelectorAll('[data-pintura-pc]')]
 function elegir(i){pincel=i;botones.forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'))}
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
 sheet('billar',`<section class="billarPatio"><small>Recreativos · Paño verde</small><h2>Una partida de billar</h2>
  <div class="pistaMesa"><canvas width="960" height="544" aria-label="Mesa de billar. Apunta tocando el paño o con las flechas."></canvas>
  <div><b id="tantos"></b><span id="marcaMesa"></span></div></div>
  <p id="avisoBola" aria-live="polite"></p>
  <label>Fuerza <input type="range" min="1" max="10" value="6" id="fuerzaBola"></label>
  <div class="botoneraPc"><button id="izqBola" aria-label="Girar a la izquierda">↶</button><button id="derBola" aria-label="Girar a la derecha">↷</button>
  <button id="reponer">Reiniciar</button><button id="taco">Tirar</button></div></section>`)
 const cv=document.querySelector('.billarPatio canvas'),g=cv.getContext('2d')
 const {cos,sin,atan2,hypot,PI}=Math,r=16
 const troneras=[[57,57],[480,51],[903,57],[57,487],[480,493],[903,487]]
 let bolas,blanca,angulo,tiros,rodando,fin,anterior,resto,raf,fallo,ultima=-1
 const estado=texto=>{$('avisoBola').textContent=texto}
 const contadores=()=>{
  $('tantos').textContent=`Bolas ${3-bolas.filter(b=>b.n&&b.viva).length}/3 · Tiros ${tiros}`
  $('marcaMesa').textContent=prefs.tacos?'Récord · '+prefs.tacos:''
  for(const id of ['taco','izqBola','derBola','fuerzaBola'])$(id).disabled=rodando||fin
 }
 function inicia(){
  cancelAnimationFrame(raf)
  bolas=[[278,270,'#fff6dc'],[590,270,'#ec5339'],[681,115,'#ffb515'],[705,434,'#419bdb']].map(([x,y,color],n)=>({x,y,vx:0,vy:0,n,color,viva:true}))
  blanca=bolas[0];tiros=angulo=0;rodando=fin=fallo=false
  estado('Toca el paño para apuntar. Mete las tres de color en el menor número de tiros.')
  contadores();dibujarMesa()
 }
 function circ(x,y,radio,color){
  g.beginPath();g.arc(x,y,radio,0,PI*2);g.fillStyle=color;g.fill()
 }
 function rect(x,y,w,h,c,b=0){
  g.beginPath();g.roundRect(x,y,w,h,b);g.fillStyle=c;g.fill()
 }
 function dibujarMesa(){
  rect(0,0,960,544,'#422a25')
  rect(9,8,942,526,'#895433',37)
  rect(28,27,904,490,'#095549',31)
  rect(52,52,856,440,'#237a5e',13)
  for(let i=0;i<8;i++)rect(52+i*107,52,53,440,'#ffffff05')
  for(const x of [154,263,375,585,697,806])for(const y of [19,525])circ(x,y,4,'#e7c68c')
  for(const [x,y] of troneras){circ(x,y,29,'#c09354');circ(x,y,24,'#0f2726')}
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
   for(let i=24;i<distancia;i+=16)circ(i,0,3,'#fff8d5b9')
   g.strokeStyle='#fff9cead';g.lineWidth=2;g.beginPath();g.arc(distancia,0,r,0,2*PI);g.stroke()
   rect(-350,-6,314,12,'#eac490',6);rect(-205,-6,34,12,'#8e422d')
   rect(-36,-6,9,12,'#5eabc0');g.restore()
   if(objetivo){
    const ang=atan2(objetivo.y-y-distancia*s,objetivo.x-x-distancia*c)
    for(let i=22;i<165;i+=12){
     const u=objetivo.x+cos(ang)*i,v=objetivo.y+sin(ang)*i
     if(u<59||u>901||v<59||v>485)break
     circ(u,v,2.77,'#ffdf84')
    }
   }
  }
  for(const b of bolas)if(b.viva){
   const {x,y,color,n}=b
   circ(x+2,y+5,r,'#08242186');circ(x,y,r,color)
   if(n){circ(x,y,10,'#fff7dd');g.fillStyle='#15343a';g.textAlign='center';g.font='bold 15px Arial';g.fillText(n,x,y+5)}
   circ(x-8,y-9,3.8,'#fff9e2ba')
  }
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
   estado((fallo?'Blanca dentro, un tiro de penalización. ':'')+(fin?'¡Mesa limpia! Pulsa Reiniciar para jugar otra vez.':'Apunta con el dedo o afina con las flechas.'))
   contadores()
  }
  dibujarMesa()
 }
 function tirar(){
  if(rodando||fin)return
  tiros++;fallo=false;rodando=true;resto=0
  const f=170+Number($('fuerzaBola').value)*101
  blanca.vx=f*cos(angulo);blanca.vy=f*sin(angulo)
  audio.fx('tap',{tono:1.1});estado('…');contadores()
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
 $('izqBola').onclick=()=>girar(-1);$('derBola').onclick=()=>girar(1)
 $('taco').onclick=tirar;$('reponer').onclick=inicia
 window.addEventListener('keydown',tecla)
 inicia()
 return ()=>{window.removeEventListener('keydown',tecla);cancelAnimationFrame(raf)}
}
