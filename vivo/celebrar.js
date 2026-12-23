// Cumplir un plan: la fiesta alrededor, la hoja que se colorea sola, la pegatina y el sobre.
// Todo pasa con el camping vivo detrás; un toque lo adelanta y otro lo cierra.
import * as T from 'three'
import {dibujar,crearColoreado,contornear,papel,cera,estampa,TINTA} from './lapices.js'
import {suave,lim,mez} from './mundo.js'
const {min,max,abs,sin,cos,PI,random,round}=Math,W=320,H=240
// Una pegatina troquelada: el dibujo con su borde blanco.
export function troquel(icono,escala=3,semilla=5,margen=5){
 const d=estampa(dibujar(m=>icono(m,0),{w:64,h:64,semilla}),{escala,fondo:false}),g=margen*escala,c=document.createElement('canvas'),b=document.createElement('canvas')
 c.width=c.height=b.width=b.height=64*escala+2*g;const y=b.getContext('2d'),x=c.getContext('2d')
 for(let i=0;i<20;i++){const a=i/20*2*PI;y.drawImage(d,g+cos(a)*g*.72,g+sin(a)*g*.72)}
 // Cerrar los huecos de dentro para que el blanco sea una sola pieza
 const p=y.getImageData(0,0,b.width,b.height),D=p.data;for(let i=0;i<D.length;i+=4){D[i]=D[i+1]=255;D[i+2]=252;D[i+3]=D[i+3]>30?255:0}y.putImageData(p,0,0)
 x.shadowColor='#1a163880';x.shadowBlur=3*escala/2;x.shadowOffsetY=1.6*escala/2;x.drawImage(b,0,0);x.shadowColor='#0000';x.drawImage(d,g,g);return c
}
export const estrella=(d)=>{const p=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?12.5:28;p.push((i?'L':'M')+(32+cos(a)*r).toFixed(1)+' '+(33+sin(a)*r).toFixed(1))}d.forma(p.join('')+'Z','#ffc72e',{ang:.5}).linea('M25 30L25 34M38 30L38 34').linea('M25 39Q32 45 39 39')}

import {arteSobre,copia} from './cromos.js'
export function crearCelebracion(K,M,{abrirSobre,cerrar}){
 const el=document.createElement('section');el.id='hoja';el.hidden=true;el.setAttribute('aria-live','polite')
 el.innerHTML='<div class="sobreHoja"></div><div class="pagina"><canvas class="dibujo"></canvas><h3></h3><em></em><i class="pega"></i><i class="oro"></i></div><canvas class="manos"></canvas>'
 document.body.append(el)
 const [bolsa,hoja,manos]=el.children,[lienzo,titulo,dato,pega,oro]=hoja.children,xm=manos.getContext('2d')
 let r=null,t=0,guion=[],i=0,q=null,d=null,u=-1,listo=false,virutas=[],giro=0,lejos=3,E=2,saliendo=0,lado=0,fase='',con=null
 const quieto=()=>!!K.prefs.quieto
 const anima=(e,k,o)=>quieto()?null:e.animate(k,{easing:'ease-out',fill:'backwards',...o})
 function pintar(){
  const x=lienzo.getContext('2d');x.clearRect(0,0,lienzo.width,lienzo.height);x.drawImage(papel(lienzo.width,lienzo.height,{cuadro:15*E}),0,0)
  if(u>0){x.globalCompositeOperation='multiply';x.drawImage(q.capa,0,0);x.globalCompositeOperation='source-over'}
  contornear(x,d,u>=1?{escala:E}:{c:u>0?'#5a5f7e':'#8a90a8',k:.9,escala:E})
 }
 function tamanos(){const b=manos.getBoundingClientRect(),k=min(2,devicePixelRatio||1);manos.width=max(1,round(b.width*k));manos.height=max(1,round(b.height*k));manos.k=k}
 function saltanVirutas(n,donde){if(quieto())return;const b=(donde||lienzo).getBoundingClientRect(),c=d.ceras;for(let j=0;j<n;j++)virutas.push({x:b.left+b.width*(.15+.7*random()),y:b.top+b.height*(.2+.6*random()),vx:(random()-.5)*330,vy:-120-260*random(),a:random()*6,w:(random()-.5)*14,l:5+9*random(),c:c[random()*c.length|0].c,t:0})}
 function manosYvirutas(dt){
  xm.setTransform(1,0,0,1,0,0);xm.clearRect(0,0,manos.width,manos.height);const k=manos.k||1;xm.scale(k,k)
  if(u>0&&u<1){const b=lienzo.getBoundingClientRect(),s=b.width/lienzo.offsetWidth*lienzo.offsetWidth/W,g=2.2*PI/180;q.manos.forEach((m,j)=>{if(!m.punta||m.fin)return;const X=b.left+b.width/2+((m.punta[0]-W/2)*cos(g)-(m.punta[1]-H/2)*sin(g))*s*.985,Y=b.top+b.height/2+((m.punta[1]-H/2)*cos(g)+(m.punta[0]-W/2)*sin(g))*s*.985;cera(xm,X,Y,m.c,s*.84,.16*sin(t*21+j*2)+[-.25,.05,.35][j])})}
  virutas=virutas.filter(v=>{v.t+=dt;v.vy+=900*dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.a+=v.w*dt;if(v.y>innerHeight+20||v.t>2.4)return false
   xm.save();xm.translate(v.x,v.y);xm.rotate(v.a);xm.strokeStyle=v.c;xm.lineWidth=3.4;xm.lineCap='round';xm.beginPath();xm.arc(0,0,v.l*.6,0,2.2);xm.stroke();xm.restore();return true})
 }
 // De qué lado y de qué distancia se ve mejor la fiesta: de frente, con sitio para la hoja, sin nadie en medio
 // y, si se puede, con quien lo pidió al lado.
 function colocar(){
  const f=r.plan.frente,quiere=f!=null?(typeof f==='function'?f(M,r.e):f)+PI-.30:K.rumbo+PI+.42,al=innerHeight>innerWidth*1.05,D=al?3.5:2.95;let n0=-1e9
  const van=K.gente.filter(o=>!o.wet&&M.dist(o.p)<6).map(o=>{const q=o.orden?.ruta?.at(-1);return {x:q?q[0]:o.p.x,z:q?q[1]:o.p.z,suyo:o.i===r.plan.de}})
  for(const g of [0,.3,-.3,.6,-.6,.95,-.95,1.35,-1.35,1.8,-1.8,2.3,-2.3,PI]){
   const c=quiere+g,libre=min(D,M.alcance(K.p.x,K.p.z,c,D)-.25);let n=libre*1.6-abs(g)*(f!=null?.85:.42)
   for(const o of van){const x=o.x-K.p.x,z=o.z-K.p.z,ante=-(x*sin(c)+z*cos(c)),der=z*sin(c)-x*cos(c)
    if(ante>.12&&ante<D+.4)n-=abs(der)<.66+.10*ante?2.6:0
    else if(o.suyo&&ante>-2.6&&(al?abs(der)>.5&&abs(der)<1-.25*ante:der<-.5&&der>-1.05+.35*ante))n+=.7}
   if(n>n0){n0=n;giro=c;lejos=max(1.7,libre)}}
  M.desdeAqui()}
 const suena=(s,f)=>guion.push([s,f])
 function empezar(nuevo){
  r=nuevo;const {plan,e}=r;t=0;i=0;guion=[];u=-1;listo=false;virutas=[];saliendo=0;fase='fiesta';con=null
  d=dibujar(plan.dibujo,{w:W,h:H,semilla:plan.semilla||11});q=null
  K.motor(motor,'');document.body.classList.add('conHoja');el.hidden=false;el.className='';hoja.style.visibility='hidden';pega.textContent=oro.textContent='';bolsa.textContent='';bolsa.hidden=true
  titulo.textContent=plan.titulo;dato.textContent=plan.dato?.(e,M)||'';titulo.style.visibility=dato.style.visibility='hidden'
  titulo.style.scale='';titulo.style.transformOrigin='0 80%';const cabe=hoja.offsetWidth*.66;if(titulo.offsetWidth>cabe||titulo.scrollWidth>cabe){titulo.style.width='max-content';const w=titulo.offsetWidth;titulo.style.width='';titulo.style.scale=min(1,cabe/w).toFixed(3)}
  E=min(2.4,max(1.5,hoja.offsetWidth*(min(2,devicePixelRatio||1))/W))||2;lienzo.width=round(W*E);lienzo.height=round(H*E);tamanos();colocar()
  K.audio.fx('musica-'+plan.id,{dura:4.6});plan.fiesta?plan.fiesta(M,e,r):M.gesto('yo',plan.gesto||'viva')
  const b=K.gente[plan.de];if(b&&M.dist(b.p)<12&&b.orden){b.orden.mira=K.p;M.gesto(plan.de,plan.alegria||'aplaude',3)}
  M.corro(K.p,9.5,'idle',2.8,[plan.de])
  suena(1.05,()=>{q=crearColoreado(d,E);u=0;pintar();hoja.style.visibility='';M.sonar('hojaEntra');lado=1;anima(hoja,[{translate:'34vw 62vh',rotate:'34deg',scale:.6},{translate:'-1.4vw -2vh',rotate:'-1.5deg',scale:1.05,offset:.62},{translate:'0 0',rotate:'2.2deg',scale:1}],{duration:520,easing:'cubic-bezier(.2,.7,.3,1)'})})
  suena(1.42,()=>{M.sonar('hojaCae');K.golpe(.16)})
  suena(1.62,()=>{fase='ceras';M.sonar('ceras')})
  suena(3.42,()=>{fase='';u=1;q.hasta(1);pintar();saltanVirutas(16);titulo.style.visibility='';M.sonar('lapiz');M.sonar('lapiz',{delay:.2,tono:1.1});anima(titulo,[{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],{duration:460,easing:'linear'})})
  if(dato.textContent)suena(3.78,()=>{dato.style.visibility='';M.sonar('lapiz',{tono:1.15});anima(dato,[{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],{duration:260,easing:'linear'})})
  suena(4.02,()=>{pega.append(troquel(plan.icono,4));golpea(pega,'-11deg')})
  if(e.oro)suena(4.44,()=>{oro.append(troquel(estrella,3));golpea(oro,'14deg');M.gesto('yo','puno')})
  suena(e.oro?4.95:4.55,()=>{bolsa.append(copia(arteSobre('')));bolsa.hidden=false;M.sonar('hojaEntra',{tono:1.2});anima(bolsa,[{translate:'0 0',rotate:'0deg'},{translate:'0 -8%',rotate:'-10deg',offset:.7},{rotate:'-7deg'}],{duration:420})})
  suena(e.oro?5.2:4.8,()=>{listo=true;el.classList.add('espera')})
 }
 function golpea(p,g){M.sonar('pegatina');saltanVirutas(9,p);K.golpe(.10);anima(p,[{scale:2.7,rotate:'20deg',opacity:0},{scale:.88,rotate:g,opacity:1,offset:.5},{scale:1.07,rotate:g,offset:.76},{scale:1,rotate:g}],{duration:300});anima(hoja,[{translate:'0 0'},{translate:'2px 6px',offset:.45},{translate:'0 -2px',offset:.75},{translate:'0 0'}],{duration:260,delay:120})}
 function adelanta(){
  if(con)return con.toca()
  if(saliendo||t<.55)return
  if(!listo){while(i<guion.length)guion[i++][1]();return}
  // La hoja vuela al cuaderno y el sobre se queda delante.
  saliendo=t;el.classList.remove('espera');M.sonar('hojaVuela')
  const m=document.getElementById('more').getBoundingClientRect(),b=hoja.getBoundingClientRect(),X=m.left+m.width/2-b.left-b.width/2,Y=m.top+m.height/2-b.top-b.height/2
  const a=anima(hoja,[{translate:'0 0',rotate:'2.2deg',scale:1},{translate:`${X*.25}px ${Y*.1+30}px`,rotate:'-6deg',scale:.86,offset:.3},{translate:`${X}px ${Y}px`,rotate:'40deg',scale:.04}],{duration:430,easing:'cubic-bezier(.5,0,.8,.6)',fill:'both'})
  bolsa.hidden=true
  if(a)a.onfinish=()=>{hoja.style.visibility='hidden';a.cancel()};else hoja.style.visibility='hidden'
  con=abrirSobre?.(el,()=>{con=null;K.soltar()})||null;if(!con)K.soltar()
 }
 const motor={
  avanzar(dt){
   t+=dt;while(i<guion.length&&t>=guion[i][0])guion[i++][1]()
   if(fase==='ceras'&&u<1){const p=lim((t-1.62)/1.74,0,1);u=max(.001,p*(2-p)*.35+p*.65);q.hasta(u);pintar()}
   K.rumbo+=M.vuelta(giro+PI-.30-K.rumbo)*(1-Math.exp(-5*dt))
   manosYvirutas(dt);con?.avanzar?.(dt);return r?.plan.pose?.(t)||'idle'},
  encuadrar(a,dt){
   const alto=innerHeight>innerWidth*1.05,k=suave(lim((t-.75)/.9,0,1))*(con?.centro?.5:1),o=alto?[0,.21*k]:[.215*k,0]
   const D=alto?3.5:2.95-.25*suave(t/1.2),d=min(D,lejos),F=alto?46:40
   M.encuadre({x:K.p.x,z:K.p.z,y:alto?.80:.78,giro:giro+.10*sin(t*.35)*(quieto()?0:1),alto:.10,dist:d,fov:min(64,2*Math.atan(Math.tan(F*PI/360)*D/d)*180/PI),dt,k:3.6})
   K.camera.setViewOffset(innerWidth,innerHeight,o[0]*innerWidth,o[1]*innerHeight,innerWidth,innerHeight)},
  tecla(e){if(['Space','Enter','KeyE','Escape'].includes(e.code)){e.preventDefault();if(!e.repeat){if(e.code==='Escape'){if(!listo)while(i<guion.length)guion[i++][1]();if(con)return con.deja();K.soltar()}else adelanta()}}},
  cerrar(){if(!r)return;const era=r;r=null;con?.quita?.();con=null;el.hidden=true;document.body.classList.remove('conHoja');K.camera.clearViewOffset();K.lente();if(era.plan.id)cerrar?.(era)}
 }
 // Un sobre suelto, sin hoja: el que se abre desde el álbum.
 function sobre(){
  r={plan:{},e:{}};t=0;i=0;guion=[];u=-1;listo=true;virutas=[];saliendo=1;fase='sobre';K.motor(motor,'');document.body.classList.add('conHoja');el.hidden=false;el.className='';hoja.style.visibility='hidden';bolsa.hidden=true;tamanos();colocar()
  con=abrirSobre(el,()=>{con=null;K.soltar();K.abrirPagina(6)});if(!con)K.soltar()}
 el.onclick=e=>{e.stopPropagation();adelanta()}
 el.onpointerdown=e=>e.stopPropagation()
 addEventListener('resize',()=>{if(r)tamanos()})
 return {empezar,sobre,adelanta,get activa(){return !!r},get lista(){return listo},get fase(){return fase},get con(){return con},el}
}
