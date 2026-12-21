import {mando} from './panel.js'
// «Pesca de estrellas», la recreativa de la sala. Se dibuja en una rejilla de
// 170 × 94 puntos: la ballena abre la boca bajo el agua y las estrellas caen.
const ballena=['.......nnnnnnnnnnn','....nnnbbbbbbbbbbb','..nnbbbnnnnnnnnnnn','.nbbbnnrrrrrrrrrrr','nbbbnrrrrrrrrrrrrr','nbbbnrrrrrpppppppp','nbbbbnnrrrrppppppp','nbbbbbwnnnnnnnnnnn','nbkkbbwwgwwgwwgwwg','nbkwbbwwgwwgwwgwwg','.nbbbbwwgwwgwwgwwg','..nbbbwwgwwgwwgwwg','...nbbwwgwwgwwgwwg','....nbwwgwwgwwgwwg']
const cerrada=['..................','..................','.......nnnnnnnnnnn','....nnnbbbbbbbbbbb','..nnbbbblllllllbbb','.nbbbbbbbbbbbbbbbb','nbbbbbbbbbbbbbbbbb','nbbbbbnnnnnnnnnnnn','nbkkbbwwgwwgwwgwwg','nbkwbbwwgwwgwwgwwg','.nbbbbwwgwwgwwgwwg','..nbbbwwgwwgwwgwwg','...nbbwwgwwgwwgwwg','....nbwwgwwgwwgwwg']
const astro=['....a....','...aba...','...aba...','aaabbbaaa','.abbbbba.','..abbba..','.abbabba.','.aba.aba.','.aa...aa.']
const tinte={n:'#0d1b46',b:'#2f7fe0',l:'#7fb9ff',r:'#c22a3a',p:'#ff8595',w:'#f4f7ff',g:'#bcd0f2',k:'#0d1b46'}
function estampa(filas,doble,mapa=tinte){
 const c=document.createElement('canvas'),n=filas[0].length;c.width=doble?n*2:n;c.height=filas.length
 const q=c.getContext('2d')
 filas.forEach((f,y)=>[...f].forEach((k,x)=>{if(k==='.')return;q.fillStyle=mapa[k];q.fillRect(x,y,1,1);if(doble)q.fillRect(2*n-1-x,y,1,1)}))
 return c
}
export function pesca(sheet,audio,{ganada,ganar}){
 sheet('arcade',`<h2>Pesca de estrellas</h2><small data-cab class="premioArcade"><i></i><span></span></small>
 <div class="maquina"><div class="tubo"><canvas id="machine" width="510" height="282" aria-label="Mueve la ballena con el ratón, el dedo o las flechas y atrapa ocho estrellas."></canvas><b id="letreroArcade"></b></div>
 <div class="consola"><span class="palanca" aria-hidden="true"><i></i></span><p><kbd>←</kbd><kbd>→</kbd><span>Atrapa ocho estrellas</span></p>${mando('again','euro','Echar moneda')}</div></div>`)
 const $=s=>document.getElementById(s),el=$('machine'),q=el.getContext('2d'),palanca=document.querySelector('.palanca')
 const abierta=estampa(ballena,true),comiendo=estampa(cerrada,true),estrella=estampa(astro,false,{a:'#ffb52b',b:'#fff0a3'}),hueca=estampa(astro.map(f=>f.replace(/b/g,'a')),false,{a:'#3b4a8f'})
 const premio=si=>{const p=document.querySelector('.premioArcade');p.classList.toggle('ganado',si);p.lastChild.textContent='Pintura rosa'}
 premio(ganada)
 let u=85,meta=85,izq=0,der=0,inicio=0,ultimo=0,left=20,cuenta=0,cae=[],gotas=[],espera=0,boca=0,juega=false,raf=0,reloj=0
 q.imageSmoothingEnabled=false
 const P=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x|0,y|0,w,h)}
 // Cielo por bandas tramadas, luna y pinos: el camping desde el agua
 const fondo=document.createElement('canvas');fondo.width=170;fondo.height=94
 {
  const h=fondo.getContext('2d'),bandas=['#141a4f','#1d2468','#2d2f80','#4a3a90','#76489a','#a95a97','#df7a87','#ffa877']
  for(let y=0;y<74;y++)for(let x=0;x<170;x++){const v=y/74*(bandas.length-1),i=Math.floor(v),t=[[.12,.62],[.87,.37]][y&1][x&1];h.fillStyle=bandas[Math.min(bandas.length-1,i+(v-i>t?1:0))];h.fillRect(x,y,1,1)}
  for(let i=0;i<34;i++){h.fillStyle=i%4?'#8d95dd':'#fff';h.fillRect((i*53+11)%170,(i*29+5)%38,1,1)}
  h.fillStyle='#fff3c4';for(let y=-9;y<=9;y++){const w=Math.round(Math.sqrt(81-y*y));h.fillRect(136-w,16+y,w*2+1,1)}
  h.fillStyle='#f0d998';for(const [x,y,w,a] of [[131,12,4,3],[139,18,4,3],[134,21,2,2],[140,10,2,2]])h.fillRect(x,y,w,a)
  h.fillStyle='#2a1f55';h.fillRect(0,69,170,5)
  for(let i=0;i<24;i++){const x=i*7.4-3+i%3,a=4+(i*7)%6;h.fillRect(x+4|0,74-a-5,1,a);for(let j=0;j<4;j++)h.fillRect((x+4|0)-4+j+(j>2?1:0),74-a-5-j,9-2*j-(j>2?2:0),1)}
  h.fillRect(26,40,5,30);h.fillRect(25,38,7,3);h.fillRect(27,35,3,3);h.fillStyle='#ffd45a';h.fillRect(27,43,1,2);h.fillRect(29,43,1,2)
 }
 function paint(){
  q.setTransform(3,0,0,3,0,0);q.drawImage(fondo,0,0)
  const f=reloj*1.6
  P(0,74,170,20,'#2b57c4');for(let x=0;x<170;x+=2)P(x,73+Math.round(Math.sin(x*.13+f)*1.1),2,3,'#6fa8ff')
  for(const b of cae)q.drawImage(estrella,b.x-4|0,b.y-4|0)
  const alto=Math.round(Math.sin(reloj*2.4))
  q.drawImage(boca>0?comiendo:abierta,u-18|0,69+alto)
  for(let x=0;x<170;x+=2){const y=Math.round(Math.sin(x*.11-f*1.3)*1.2);P(x,83+y,2,14,'#1c3f9f');P(x,83+y,2,1,'#5b93f5')}
  for(let i=0;i<7;i++)P((i*31+reloj*7)%180-6,88+i%3*2,5,1,'#3f74dc')
  for(const g of gotas)P(g.x,g.y,2,2,'#d5e9ff')
  // Ocho huecos que se van llenando y la mecha del tiempo
  for(let i=0;i<8;i++)q.drawImage(i<cuenta?estrella:hueca,5+i*11,5)
  P(108,7,57,5,'#0d1b46');P(109,8,Math.round(55*left/20),3,left<5&&juega?'#ff5d4d':'#ffe477')
 }
 const cartel=(t,c='')=>{const b=$('letreroArcade');b.textContent=t;b.className=c}
 function frame(ahora){
  if(!el.isConnected)return
  const dt=Math.min(.06,(ahora-ultimo)/1e3);ultimo=ahora;reloj+=dt;boca-=dt
  if(izq||der)meta=Math.max(16,Math.min(154,meta+dt*150*(der-izq)))
  const paso=(meta-u)*Math.min(1,dt*16);u+=paso
  palanca.style.setProperty('--g',Math.max(-20,Math.min(20,paso/dt*.16||0))+'deg')
  for(const g of gotas){g.x+=g.vx*dt;g.y+=g.vy*dt;g.vy+=190*dt}
  gotas=gotas.filter(g=>g.y<82)
  if(juega){
   left=Math.max(0,20-(ahora-inicio)/1000);espera-=dt
   if(espera<0){cae.push({x:14+142*Math.random(),y:-6});espera=.89}
   for(const b of cae){
    b.y+=dt*45
    if(b.y>=73&&b.y<82&&Math.abs(u-b.x)<18){
     b.y=200;audio.fx('ding');cuenta++;boca=.2
     for(let i=0;i<7;i++)gotas.push({x:u-1,y:70,vx:(i-3)*9,vy:-62-12*(3-Math.abs(i-3))})
    }
   }
   cae=cae.filter(b=>b.y<88)
   if(left<=0||cuenta>=8){
    juega=false;cae=[];const bien=cuenta>=8
    if(bien){ganar();premio(true)}
    cartel(bien?'¡Pintura rosa!':'¡Casi!');audio.fx(bien?'win':'open')
    $('again').disabled=false;$('again').querySelector('span').textContent='Otra moneda'
   }
  }
  paint();raf=requestAnimationFrame(frame)
 }
 el.onpointermove=el.onpointerdown=e=>{const r=el.getBoundingClientRect();meta=Math.max(16,Math.min(154,(e.clientX-r.left)*170/r.width))}
 const empezar=()=>{
  if(juega)return
  audio.fx('arcade');$('again').disabled=true;cartel('');cae=[];cuenta=0;espera=.2;left=20;inicio=performance.now();juega=true
 }
 $('again').onclick=empezar
 const tecla=e=>{
  const v=+(e.type==='keydown')
  if(e.code==='ArrowLeft'||e.code==='KeyA'){izq=v;e.preventDefault()}
  if(e.code==='ArrowRight'||e.code==='KeyD'){der=v;e.preventDefault()}
  if(v&&e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();empezar()}
 }
 window.addEventListener('keydown',tecla);window.addEventListener('keyup',tecla)
 cartel('Echa una moneda','late');ultimo=performance.now();raf=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',tecla);window.removeEventListener('keyup',tecla)}
}
