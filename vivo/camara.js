// La cámara y los bichos: el enfoque que se prende del que está en cuadro, y la foto que se
// revela en la mano, se rotula sola y vuela al cuaderno.
import {estampa,dibujar} from './lapices.js'
const {min,max,round,random}=Math,CLAVE='laBallena.bichos.1',BUENA=.066
let album=null
const leer=()=>{if(album)return album;try{album=JSON.parse(localStorage.getItem(CLAVE))||{}}catch{album={}}return album}
// La mejor foto de cada bicho, en su propio cajón: son imágenes y no van con la partida.
export const fotoDe=k=>{const o=leer()[k];return typeof o?.f==='string'&&o.f.startsWith('data:image/jpeg')?o.f:null}
export const notaDe=k=>+leer()[k]?.n||0
function guardarFoto(k,c,n){const a=leer(),q=document.createElement('canvas');q.width=q.height=260;q.getContext('2d').drawImage(c,0,0,260,260);a[k]={f:q.toDataURL('image/jpeg',.80),n:+n.toFixed(3)};try{localStorage.setItem(CLAVE,JSON.stringify(a))}catch{}}
export function crearCamara(K,M,{por,halla}){
 const marca=document.createElement('div');marca.id='enfoca';marca.hidden=true;marca.setAttribute('aria-hidden','true');marca.innerHTML='<i></i><i></i><i></i><i></i>';document.body.append(marca)
 let visto=null,firme=0,pega=0,tam=0,X=0,Y=0,papel=null
 const quieto=()=>!!K.prefs.quieto
 function tick(dt){
  const q=K.modo===1&&!papel?.cine?M.fauna.encuadrado(K.camera,K.marcoFoto()):null
  if(!q){if(visto){visto=null;firme=0;marca.hidden=true;marca.classList.remove('bien')}return}
  if(visto?.b!==q.b){firme=0;X=q.x;Y=q.y;tam=q.px*3;marca.classList.remove('bien')}
  visto=q;const bien=q.talla>BUENA;firme=bien?firme+dt:0;const k=quieto()?1:1-Math.exp(-14*dt),lado=max(34,q.px*(bien?1.55:2.2));X+=(q.x-X)*k;Y+=(q.y-Y)*k;tam+=(lado-tam)*k
  marca.hidden=false;marca.style.transform=`translate(${(X-tam/2).toFixed(1)}px,${(Y-tam/2).toFixed(1)}px)`;marca.style.width=marca.style.height=tam.toFixed(1)+'px'
  if(firme>.12&&!marca.classList.contains('bien')){marca.classList.add('bien');M.sonar('enfoca');if(!quieto())marca.animate([{scale:1.24},{scale:.94,offset:.6},{scale:1}],{duration:190,easing:'ease-out'})}
  else if(!bien)marca.classList.remove('bien')}
 // `cuadro` es la foto entera y `marco` el trozo de pantalla que ocupa. Dice si se queda en foto de bicho.
 function dispara(cuadro,marco){
  const q=visto&&M.fauna.encuadrado(K.camera,marco);if(!q||q.talla<BUENA*.92)return false
  const k=q.tipo,nota=min(.7,q.talla)+.10*(1-min(1,Math.hypot((q.x-marco.x)/marco.w-.5,(q.y-marco.y)/marco.h-.5)*2)),nueva=!por.bichos.veces(k),mejor=nueva||nota>notaDe(k)*1.22
  const e=cuadro.width/marco.w,l=min(marco.w,marco.h,max(q.px*2.5,min(marco.w,marco.h)*.22))*e,c=document.createElement('canvas');c.width=c.height=520
  const x0=max(0,min(cuadro.width-l,(q.x-marco.x)*e-l/2)),y0=max(0,min(cuadro.height-l,(q.y-marco.y)*e-l*.52));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cuadro,x0,y0,l,l,0,0,520,520)
  const o=halla('bichos',k,{callada:true});if(!mejor)return false
  guardarFoto(k,c,nota);revela(c,o);return true}
 function revela(c,o){
  papel?.fin();const el=document.createElement('div');el.className='polaroid';el.innerHTML='<div></div><b></b><em></em>';el.firstChild.append(c);el.children[1].textContent=o.nombre;el.children[2].textContent=o.nueva?o.n+'/'+o.de:'';document.body.append(el)
  const [foto,nombre,cuenta]=el.children,T=[];const luego=(s,f)=>T.push(setTimeout(f,s*1000)),q=papel={cine:true,fin(){for(const t of T)clearTimeout(t);el.remove();if(papel===q)papel=null}}
  const vuela=()=>{for(const t of T)clearTimeout(t);el.onpointerdown=null;M.sonar('hojaVuela');const b=el.getBoundingClientRect(),X=innerWidth-44-b.left-b.width/2,Y=34-b.top-b.height/2;if(quieto())return q.fin();el.animate([{translate:'-50% -50%',scale:1},{translate:`calc(-50% + ${X}px) calc(-50% + ${Y}px)`,rotate:'26deg',scale:.10,opacity:.7}],{duration:420,easing:'cubic-bezier(.5,-.25,.8,.5)',fill:'forwards'}).onfinish=()=>q.fin()}
  if(quieto()){M.sonar('polaroid');luego(2.4,vuela);return}
  nombre.style.visibility=cuenta.style.visibility='hidden';el.onpointerdown=vuela;M.sonar('polaroid')
  // Sale a tirones, se sacude y se va aclarando.
  el.animate([{translate:'-50% 78vh',rotate:'1deg'},{translate:'-50% 46vh',rotate:'1deg',offset:.30},{translate:'-50% 40vh',offset:.42},{translate:'-50% 12vh',rotate:'0deg',offset:.70},{translate:'-50% -55%',rotate:'-5deg',offset:.90},{translate:'-50% -50%',rotate:'-3deg'}],{duration:760,easing:'ease-out',fill:'backwards'})
  foto.animate([{filter:'brightness(.9) saturate(0) contrast(.02) sepia(.35)'},{filter:'brightness(1.7) saturate(.15) contrast(.16) sepia(.5)',offset:.36},{filter:'brightness(1.32) saturate(.5) contrast(.55) sepia(.3)',offset:.70},{filter:'none'}],{duration:2150,easing:'linear',fill:'backwards'})
  luego(.80,()=>{M.sonar('papel');M.sonar('papel',{delay:.22,tono:1.1});el.animate([{rotate:'-3deg'},{rotate:'9deg',translate:'calc(-50% + 12px) -51%'},{rotate:'-10deg',translate:'calc(-50% - 12px) -49%'},{rotate:'8deg',translate:'calc(-50% + 9px) -51%'},{rotate:'-7deg',translate:'calc(-50% - 7px) -50%'},{rotate:'-3deg'}],{duration:620,easing:'ease-in-out'})})
  luego(1.95,()=>{nombre.style.visibility='';M.sonar('lapiz');nombre.animate([{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],{duration:340,easing:'linear'})})
  if(o.nueva)luego(2.35,()=>{cuenta.style.visibility='';M.sonar('pegatina',{tono:1.3});cuenta.animate([{scale:2.3,opacity:0},{scale:.88,opacity:1,offset:.6},{scale:1}],{duration:220})})
  luego(3.7,vuela)}
 return {tick,dispara,revela,get enCuadro(){return visto},limpiar(){papel?.fin();marca.hidden=true;visto=null}}
}
