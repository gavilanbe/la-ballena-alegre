import {aspecto} from './aspecto.js'
import {mando} from './panel.js'
// Juegos de mesa. El rival persigue la pelota con un pequeño retraso.
export function mesa(sheet,audio,prefs,save){
 const fut=true
 const id=fut?'goles':'toques'
 sheet('mesa',`<h2 data-picto="${fut?'futbolin':'pingpong'}">${fut?'Futbolín':'Ping-pong'}</h2><small data-cab id="marcaMesa"></small>
 <div class="tanteo" id="tantos"></div>
 <div class="pistaMesa"><canvas width="840" height="510" aria-label="Tu lado es el izquierdo. Mueve la pala con las flechas o arrastra."></canvas><b id="cartelMesa"></b></div>
 <div class="mandosJuego"><p><kbd>↑</kbd><kbd>↓</kbd><span>${fut?'Mueve las barras rojas':'Tres seguidas con la pala roja'}</span></p>${mando('sacar','play','Sacar')}</div>`)
 const $=s=>document.getElementById(s),cv=document.querySelector('.pistaMesa canvas'),g=cv.getContext('2d')
 const rotulo=t=>{$('sacar').querySelector('span').textContent=t}
 let up=0,down=0,you=0,el=0,x=420,y=255,vx=0,vy=0,dest=0,go=false,mio=0,suyo=0,fin=false,last=0,raf=0,tiempo=0,chute=0
 const top=fut?95:154,lim=n=>Math.min(top,Math.max(-top,n))
 function rect(c,x,y,w,h,r,t){c.fillStyle=t;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function disc(c,x,y,r,t){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=t;c.fill()}
 // Lo que no se mueve se pinta una vez: madera, césped o tablero y sus sombras.
 const fija=document.createElement('canvas');fija.width=840;fija.height=510
 {
  const h=fija.getContext('2d'),luz=(a,b,c)=>{const l=h.createLinearGradient(0,a,0,b);c.forEach(([p,t])=>l.addColorStop(p,t));return l}
  if(fut){
   rect(h,0,0,840,510,20,luz(0,510,[[0,'#a8653a'],[.08,'#7d4427'],[.92,'#6d3920'],[1,'#4b2413']]))
   h.save();h.beginPath();h.roundRect(0,0,840,510,20);h.clip();h.globalAlpha=.15;h.strokeStyle='#2c1207'
   for(let i=0;i<44;i++){h.lineWidth=.8+i%3*.5;h.beginPath();for(let x=0;x<=840;x+=40)h.lineTo(x,i*12+3*Math.sin(x*.011+i*1.9)+2*Math.sin(x*.031+i));h.stroke()}
   h.restore()
   for(const s of [0,1]){rect(h,s?800:-6,154,46,202,8,'#0a0f10');h.save();h.beginPath();h.rect(s?802:2,158,36,194);h.clip();h.strokeStyle='#ffffff38';h.lineWidth=1.5;for(let i=-10;i<34;i++){h.beginPath();h.moveTo((s?800:0)+i*11-90,150);h.lineTo((s?800:0)+i*11+110,360);h.moveTo((s?800:0)+i*11+110,150);h.lineTo((s?800:0)+i*11-90,360);h.stroke()}h.restore()}
   rect(h,20,20,800,470,10,'#103f26')
   for(let i=0;i<10;i++){h.fillStyle=i%2?'#2c9150':'#268549';h.fillRect(24+i*79.2,24,79.3,462)}
   const v=h.createRadialGradient(420,240,90,420,255,520);v.addColorStop(0,'#ffffff1c');v.addColorStop(.55,'#ffffff00');v.addColorStop(1,'#0a2d1a99');h.fillStyle=v;h.fillRect(24,24,792,462)
   h.strokeStyle='#fdfcf5';h.lineWidth=4;h.strokeRect(32,32,776,446)
   h.beginPath();h.moveTo(420,32);h.lineTo(420,478);h.moveTo(495,255);h.arc(420,255,75,0,7);h.stroke();disc(h,420,255,6,'#fdfcf5')
   for(const s of [0,1]){h.strokeRect(s?683:32,130,125,250);h.strokeRect(s?752:32,184,56,142);h.beginPath();h.arc(s?683:157,255,42,s?Math.PI*.5:-Math.PI*.5,s?Math.PI*1.5:Math.PI*.5);h.stroke()}
   for(const s of [0,1])rect(h,s?808:20,166,12,178,2,'#0a0f10')
  }else{
   rect(h,0,0,840,510,20,luz(0,510,[[0,'#c9b48a'],[1,'#b59e72']]))
   for(let i=0;i<900;i++){h.fillStyle=i%3?'#8f784f2e':'#fff6d62e';h.fillRect((i*193.7)%840,(i*87.1)%510,3,2)}
   h.save();h.shadowColor='#2a1e0a99';h.shadowBlur=26;h.shadowOffsetY=13;rect(h,26,28,788,452,7,'#fdfcf5');h.restore()
   rect(h,32,34,776,440,3,luz(34,474,[[0,'#2a6cc6'],[1,'#1a4fa3']]))
   h.fillStyle='#ffffff0f';h.beginPath();h.moveTo(160,34);h.lineTo(330,34);h.lineTo(70,474);h.lineTo(32,474);h.lineTo(32,262);h.fill()
   rect(h,32,252.5,776,5,0,'#fdfcf5')
   h.fillStyle='#0a1a3b45';h.fillRect(424,34,13,440)
   for(const y of [14,478])rect(h,410,y,20,18,3,'#14171b')
   rect(h,416.500,20,7,470,2,'#f7f5ea');h.strokeStyle='#14171b';h.globalAlpha=.55;h.lineWidth=1;for(let i=24;i<488;i+=5){h.beginPath();h.moveTo(416.5,i);h.lineTo(423.5,i);h.stroke()}h.globalAlpha=1
  }
 }
 function pintar(){
  g.clearRect(0,0,840,510);g.drawImage(fija,0,0)
  // Antes de sacar, la pelota espera delante de la pala de Anahí
  if(!fut&&!go){x=100;y=255+you}
  const salto=fut||!go?0:Math.abs(Math.sin((x-78)/107))*20
  const pelota=()=>{
   g.beginPath();g.ellipse(x+5+salto*.4,y+8+salto*.5,12,10,0,0,7);g.fillStyle='#0a1a2b66';g.fill()
   const R=(fut?12:10)+salto*.17,l=g.createRadialGradient(x-4,y-5-salto,1,x,y-salto,R);l.addColorStop(0,'#fff');l.addColorStop(.6,fut?'#fdfcf5':'#ffd45a');l.addColorStop(1,fut?'#bdb9a9':'#ef8f1c')
   disc(g,x,y-salto,R,l)
  }
  if(!fut)pelota()
  const giro=Math.max(0,chute/.064)
  for(const [px,s,yy,list] of lados()){
   const mio=s===1,col=mio?'#df3327':'#1a4fa3',osc=mio?'#a51f16':'#12367a'
   if(fut){
    g.fillStyle='#0a1a2b45';g.fillRect(px+5,0,8,510)
    const l=g.createLinearGradient(px-5,0,px+5,0);l.addColorStop(0,'#7f8b93');l.addColorStop(.4,'#fff');l.addColorStop(1,'#6b777f');g.fillStyle=l;g.fillRect(px-4.5,0,9,510)
   }
   for(const pos of list){
    const py=255+yy+pos
    g.save();g.translate(px,py);g.scale(s,1)
    if(fut){
     const d=11+13*giro*(Math.abs(x-px)<80?1:0)
     rect(g,-10,-28,30,68,12,'#0a1a2b3d')
     rect(g,d-9,-13,24,11,4,'#14171b');rect(g,d-9,3,24,11,4,'#14171b')
     rect(g,-15,-31,31,62,11,osc);rect(g,-15,-31,27,62,11,col)
     rect(g,-15,-7,27,5,0,'#fdfcf5');rect(g,-15,3,27,5,0,'#fdfcf5')
     disc(g,0,0,14.5,'#e9ac78');g.beginPath();g.arc(0,0,14.5,Math.PI*.42,Math.PI*1.58);g.fillStyle=mio?'#2b1a14':'#c9822f';g.fill();disc(g,-4,0,11,mio?'#2b1a14':'#c9822f')
    }else{
     // Pala de canto a la mesa: goma de color, cerco y mango de madera
     g.fillStyle='#0a1a2b4d';g.beginPath();g.ellipse(6,12,27,62,0,0,7);g.fill()
     rect(g,-48,-9,34,18,7,'#c98a4d');rect(g,-48,-9,34,7,5,'#e5b57c')
     g.beginPath();g.ellipse(0,0,24,62,0,0,7);g.fillStyle='#f2d3a2';g.fill()
     const l=g.createLinearGradient(-20,-50,20,50);l.addColorStop(0,mio?'#f2553f':'#2d69cc');l.addColorStop(1,osc);g.beginPath();g.ellipse(1,0,20,57,0,0,7);g.fillStyle=l;g.fill()
     g.beginPath();g.ellipse(-4,-22,6,21,.12,0,7);g.fillStyle='#ffffff2b';g.fill()
    }
    g.restore()
   }
  }
  if(fut)pelota()
 }
 function lados(){return fut?[[85,1,you,[0]],[272,1,you,[-113,113]],[568,-1,el,[-113,113]],[755,-1,el,[0]]]:[[66,1,you,[0]],[774,-1,el,[0]]]}
 function score(){
  $('tantos').innerHTML=fut?`<span class="nombre">${aspecto.nombre}</span><b>${mio}</b><b class="suyo">${suyo}</b><span class="nombre suyo">Dani</span>`
   :`<span class="bolas">${[1,2,3].map(n=>`<i class="${mio>=n?'dentro':''}"></i>`).join('')}</span>`
  if((prefs[id]||0)<mio){prefs[id]=mio;save()}
  $('marcaMesa').textContent=prefs[id]?'Récord '+prefs[id]:''
 }
 const cartel=t=>{
  const c=$('cartelMesa');c.textContent=t
  if(t)c.animate([{scale:.4,opacity:0,rotate:'-7deg'},{scale:1.12,opacity:1,rotate:'-3deg',offset:.6},{scale:1,rotate:'-3deg'}],{duration:260,easing:'ease-out'})
 }
 function parar(gol){
  go=false;fin=fut?(mio>=2||suyo>=2):mio>=3
  const won=fin&&suyo<2
  cartel(fin?(won?'¡Ganaste!':'Gana Dani'):gol?(gol>0?'¡Gol!':'Gol de Dani'):'Fuera')
  rotulo(fin?(won?'Otra partida':'Revancha'):'Sacar')
  $('sacar').disabled=false
  audio.fx(won?'win':'ding')
  score()
 }
 function sacar(){
  if(go)return
  if(fin){fin=false;mio=suyo=0}
  if(!fut)mio=0
  if(fut){x=420;y=255}
  vx=fut?-340:350;vy=Math.sin(tiempo*3.1)>=0?135:-145;go=true;chute=0
  $('sacar').disabled=true;cartel('');score();audio.fx('tap')
 }
 function step(dt){
  tiempo+=dt
  if(up||down)dest=lim(dest+dt*550*(down-up))
  you+=(dest-you)*Math.min(1,dt*22)
  if(!go)return
  el+=Math.max(-1,Math.min(1,(lim(y-255+Math.sin(tiempo*3.2)*(fut?53:33))-el)/28))*dt*(fut?215:398)
  x+=vx*dt;y+=vy*dt;chute-=dt
  if((y<=42&&vy<0)||(y>=468&&vy>0)){vy=-vy;audio.fx('tap')}
  for(let [px,s,dy,ls] of lados()){
   if(!fut&&vx*s>=0||chute>0)continue
   const radio=fut?42:70
   for(const off of ls){
    let gap=y-255-dy-off
    if(Math.abs(x-px)>(fut?27:23)||Math.abs(gap)>radio)continue
    let dir=fut&&x<px?-1:fut?1:s
    x=px+dir*(fut?28:24);vx=dir*Math.min(610,Math.abs(vx)+18);vy=gap/radio*378+Math.sin(tiempo*2.7)*31
    chute=.064;audio.fx('tap')
    if(!fut&&s===1){mio++;score();if(mio===3)return parar()}
   }
  }
  if(x<=41||x>=799){
   if(fut&&Math.abs(y-255)>89){vx=(x<=41?1:-1)*Math.abs(vx);x=Math.max(42,Math.min(798,x));audio.fx('tap')}
   else{let gol=0;if(fut){if(x<=41){suyo++;gol=-1}else{mio++;gol=1}}else if(x>=799){x=798;vx=-Math.abs(vx);vy=-109;return}parar(gol)}
  }
 }
 function frame(now){
  const dt=Math.min(.045,(now-last)/1000);last=now
  for(let i=0;i<4;i++)step(dt/4)
  pintar();raf=requestAnimationFrame(frame)
 }
 function mover(e){const r=cv.getBoundingClientRect();dest=lim((e.clientY-r.y)/r.height*510-255)}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);mover(e);if(!go)sacar()}
 cv.onpointermove=mover
 function tecla(e){const v=+(e.type==='keydown');if(e.code==='ArrowUp'||e.code==='KeyW')up=v;if(e.code==='ArrowDown'||e.code==='KeyS')down=v;if(v&&e.code==='Space'&&!e.repeat)sacar()}
 $('sacar').onclick=sacar
 window.addEventListener('keydown',tecla);window.addEventListener('keyup',tecla)
 score();raf=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',tecla);window.removeEventListener('keyup',tecla)}
}
