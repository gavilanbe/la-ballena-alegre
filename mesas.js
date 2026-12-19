// Juegos de mesa. El rival persigue la pelota con un pequeño retraso.
export function mesa(fut,sheet,audio,prefs,save,alCerrar){
 const id=fut?'goles':'toques',titulo=fut?'Futbolín':'Ping-pong'
 sheet('mesa',`<small>Anahí contra Dani · ${fut?'Sala recreativa':'Plaza de las mesas'}</small><h2>${titulo}</h2><div class="pistaMesa">
 <canvas width="840" height="510" aria-label="Tu lado es el izquierdo. Mueve la pala con las flechas o arrastra."></canvas>
 <div><b id="tantos"></b><span id="marcaMesa"></span></div></div>
 <p style="font-size:15px;margin:9px 0">${fut?'Mueve las barras rojas. Defiende tu portería y marca dos goles a Dani.':'Devuelve tres pelotas seguidas con la pala roja de la izquierda.'} Arrastra o usa ↑ ↓. Espacio para sacar.</p>
 <div class="row"><button id="sacar" class="primary">Sacar</button><button id="retMesa" class="cream">Salir</button></div>`)
 const $=s=>document.getElementById(s),cv=document.querySelector('.pistaMesa canvas'),g=cv.getContext('2d')
 let up=0,down=0,you=0,el=0,x=420,y=255,vx=0,vy=0,dest=0,go=false,mio=0,suyo=0,fin=false,last=0,raf=0,tiempo=0,chute=0
 const top=fut?95:154,lim=n=>Math.min(top,Math.max(-top,n))
 function pintar(){
  function rect(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
  function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
  const linea='#f7f5d6',rojo='#f75e3f',azul='#124675'
  rect(0,0,840,510,18,fut?'#aa5c3b':'#152f40')
  rect(20,20,800,470,11,fut?'#408565':'#3b9eb1')
  for(let i=0;i<10;i+=2)rect(20+i*80,20,80,470,0,'#ffffff0d')
  g.lineWidth=4;g.strokeStyle=linea;g.strokeRect(29,29,782,452)
  rect(418,26,4,457,1,linea)
  if(fut){
   g.beginPath();g.arc(420,255,75,0,6.284);g.stroke()
   for(let j of [0,1]){
    g.strokeRect(j?686:29,130,125,250)
    rect(j?806:5,166,29,178,4,'#102c35')
   }
  }else{
   rect(24,253,792,4,2,linea);rect(415,14,12,482,3,'#0e454b')
   for(let i=16;i<484;i+=12)rect(417,i,8,7,2,linea)
  }
  for(const [px,s,yy,list] of lados()){
   let col=s===1?rojo:azul
   if(fut){rect(px-4,2,9,506,3,'#91afb3');rect(px-3,2,3,506,1,'#efffff')}
   for(const pos of list){
    let py=255+yy+pos
    if(fut){
     rect(px-11+15*s,py-13,24,26,6,'#223b42')
     rect(px-17,py-32,34,64,10,col)
     rect(px-13,py-13,23,26,5,linea)
     disc(px-3*s,py,15,'#edb681');disc(px-6*s,py-3,13,'#482924')
    }else{
     rect(px-10,py-59,20,122,10,'#153343');rect(px-12,py-63,24,118,10,linea);rect(px-9,py-59,18,110,9,col)
    }
   }
  }
  const salto=fut?0:Math.abs(Math.sin((x-78)/107))*17
  disc(x+5,y+9,13,'#10203355');disc(x,y-salto,13+salto*.18,'#ffb632');disc(x-3,y-4-salto,10+salto*.18,'#fff7d4')
 }
 function lados(){return fut?[[85,1,you,[0]],[272,1,you,[-113,113]],[568,-1,el,[-113,113]],[755,-1,el,[0]]]:[[66,1,you,[0]],[774,-1,el,[0]]]}
 function score(){
  $('tantos').textContent=fut?'Anahí  '+mio+' – '+suyo+'  Dani':'Devoluciones  '+mio+' / 3'
  if((prefs[id]||0)<mio){prefs[id]=mio;save()}
  $('marcaMesa').textContent='Mejor · '+(prefs[id]||0)
 }
 function parar(){
  go=false;fin=fut?(mio>=2||suyo>=2):mio>=3
  const won=fin&&suyo<2
  $('sacar').textContent=fin?(won?'¡Ganaste! Otra partida':'Revancha'):'Otro saque'
  $('sacar').disabled=false
  audio.fx(won?'win':'ding')
  score()
 }
 function sacar(){
  if(go)return
  if(fin){fin=false;mio=suyo=0}
  if(!fut)mio=0
  x=420;y=255;vx=fut?-340:-342;vy=Math.sin(tiempo*3.1)>=0?135:-145;go=true;chute=0
  $('sacar').disabled=true;$('sacar').textContent='En juego';score();audio.fx('tap')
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
   else{if(fut){if(x<=41)suyo++;else mio++}else if(x>=799){x=798;vx=-Math.abs(vx);vy=-109;return}parar()}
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
 $('sacar').onclick=sacar;$('retMesa').onclick=alCerrar
 window.addEventListener('keydown',tecla);window.addEventListener('keyup',tecla)
 score();raf=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',tecla);window.removeEventListener('keyup',tecla)}
}
