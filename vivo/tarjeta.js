// La tarjeta de lo que se acaba de encontrar: a lápiz si es nueva, y se colorea sola.
import {dibujar,crearColoreado,contornear,estampa} from './lapices.js'
const E=2.6,{min}=Math
export function crearTarjeta(K,M){
 const el=document.createElement('div');el.id='tarjeta';el.hidden=true;el.setAttribute('aria-live','polite');el.innerHTML='<canvas></canvas><b></b><em></em>';document.body.append(el)
 const [c,nombre,cuenta]=el.children,x=c.getContext('2d');c.width=c.height=64*E;let d=null,q=null,u=1,t=0,o=null,fuera=false
 const anima=(e,k,op)=>K.prefs.quieto?null:e.animate(k,{easing:'ease-out',fill:'backwards',...op})
 function pinta(){x.clearRect(0,0,c.width,c.height);if(q)x.drawImage(q.capa,0,0);contornear(x,d,{c:u<1?(u>0?'#5a5f7e':'#8a90a8'):null,escala:E})}
 function saca(r,nueva){
  o=nueva;d=dibujar(m=>r.f.icono(m,o.k),{w:64,h:64,semilla:7+o.k.length*5});q=crearColoreado(d,E);u=o.nueva?0:1;if(u)q.hasta(1);t=0;fuera=false;pinta()
  nombre.textContent=o.nombre;cuenta.textContent=o.nueva?o.n+'/'+o.de:'×'+o.veces;cuenta.className=o.nueva?'':'mas';nombre.style.visibility=cuenta.style.visibility=o.nueva?'hidden':'';el.hidden=false
  nombre.style.fontSize='';{const w=nombre.scrollWidth,a=el.clientWidth*.90;if(w>a&&a)nombre.style.fontSize=(parseFloat(getComputedStyle(nombre).fontSize)*a/w).toFixed(1)+'px'}
  for(const a of el.getAnimations())a.cancel();M.sonar('hojaEntra',{tono:1.35,fuerza:.7});anima(el,[{translate:'30vw 34vh',rotate:'26deg'},{translate:'-6px -8px',rotate:'-5deg',offset:.7},{translate:'0 0',rotate:'-3deg'}],{duration:360})}
 function escribe(){nombre.style.visibility='';M.sonar('lapiz');anima(nombre,[{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],{duration:280,easing:'linear'})
  M.luego(.32,()=>{cuenta.style.visibility='';M.sonar('pegatina',{tono:1.3,fuerza:.6});anima(cuenta,[{scale:2.2,opacity:0},{scale:.88,opacity:1,offset:.6},{scale:1}],{duration:220})})}
 // Se va volando al cuaderno.
 function guarda(){if(el.hidden||fuera)return;fuera=true;const m=document.getElementById('more')?.getBoundingClientRect(),b=el.getBoundingClientRect(),X=(m?.width?m.left+m.width/2:innerWidth-40)-b.left-b.width/2,Y=(m?.width?m.top+m.height/2:36)-b.top-b.height/2
  M.sonar('hojaVuela',{fuerza:.8});const a=anima(el,[{translate:'0 0',scale:1},{translate:`${X*.35}px ${Y*.5+30}px`,rotate:'10deg',scale:.8,offset:.4},{translate:`${X}px ${Y}px`,rotate:'34deg',scale:.12,opacity:.8}],{duration:430,easing:'ease-in',fill:'forwards'});if(a)a.onfinish=()=>{if(fuera){el.hidden=true;a.cancel()}};else el.hidden=true}
 return {el,saca,guarda,get abierta(){return !el.hidden&&!fuera},avanzar(dt){if(el.hidden||!o)return;t+=dt;const antes=u
  if(o.nueva&&t>.34&&u<1){if(!u)M.sonar('ceras',{tono:1.12,fuerza:.8});u=min(1,u+dt/.85);q.hasta(u);pinta();if(u>=1&&antes<1)escribe()}
  if(t>(o.nueva?3.2:1.9))guarda()}}
}
