// El estreno del cuaderno: la primera vez llega volando, se escribe tu nombre en la tapa,
// se abre por la primera hoja y se guarda solo en el menú. No interrumpe: se puede ir andando.
import {dibujar,estampa,papel,crearColoreado,contornear,cera} from './lapices.js'
import {troquel} from './celebrar.js'
import {SITIOS} from './dibujos.js'
import {monigote} from './monigotes.js'
const {min,max}=Math,W=240,H=320,E=2,YO=120
const PARADO=DEBUG&&location.search.includes('still')   // en las pruebas a pasos solo sale si se pide
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tapa(c){
 c.width=W*E;c.height=H*E;const x=c.getContext('2d');x.scale(E,E);x.fillStyle='#ffc93c';x.fillRect(0,0,W,H)
 const d=dibujar(m=>{for(let i=0;i<4;i++)m.raya(`M0 ${22+i*34}Q30 ${10+i*34} 60 ${22+i*34}Q90 ${34+i*34} 120 ${22+i*34}Q150 ${10+i*34} 180 ${22+i*34}Q210 ${34+i*34} 244 ${22+i*34}`,'#f7b52c',{g:7,a:.55})
  m.forma('M-4 214Q26 200 56 212Q86 224 118 210Q150 198 182 212Q214 224 246 208L246 326L-4 326Z','#2f86d6',{linea:false,junta:6}).raya('M-4 216Q26 202 56 214Q86 226 118 212Q150 200 182 214Q214 226 246 210','#e8f6ff',{g:6}).raya('M26 262Q42 254 58 262Q74 270 90 262M150 288Q166 280 182 288Q198 296 214 288M150 246Q162 240 174 246','#a9dcf6',{g:4.4})},{w:W,h:H,semilla:9})
 x.drawImage(estampa(d,{escala:E,fondo:false}),0,0,W,H)
 // La etiqueta, con su doble filete.
 x.save();x.translate(122,86);x.rotate(-.012);x.shadowColor='#0a1a2b40';x.shadowBlur=9;x.shadowOffsetY=4;x.fillStyle='#fffdf6';x.beginPath();x.roundRect(-86,-48,172,96,7);x.fill();x.shadowColor='#0000'
 x.strokeStyle='#1c4fa0';x.lineWidth=3.4;x.beginPath();x.roundRect(-80,-42,160,84,4);x.stroke();x.lineWidth=1.2;x.beginPath();x.roundRect(-75.500,-37.5,151,75,2);x.stroke()
 x.fillStyle='#1c4fa0';x.font='900 15px Rotulo,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Mi cuaderno',0,-21);x.strokeStyle='#9fc3de';x.lineWidth=1.6;x.beginPath();x.moveTo(-60,24);x.lineTo(60,24);x.stroke();x.restore()
 const b=troquel(d=>SITIOS.ballena(d,31,33,.80),3,4);x.save();x.translate(128,226);x.rotate(-.10);x.drawImage(b,-64,-64,128,128);x.restore()
 // El lomo hundido y los cantos gastados.
 const g=x.createLinearGradient(0,0,34,0);g.addColorStop(0,'#5a320055');g.addColorStop(.62,'#5a320018');g.addColorStop(.7,'#fff5');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,34,H)
}
function muelle(c){
 c.width=40*E;c.height=H*E;const x=c.getContext('2d');x.scale(E,E);x.lineCap='round'
 for(let i=0;i<13;i++){const y=18+i*23.6;x.fillStyle='#22254a';x.globalAlpha=.55;x.beginPath();x.ellipse(28,y+2,3.6,3,0,0,7);x.fill();x.globalAlpha=1
  for(const [g,k] of [[4.8,'#5b6472'],[3,'#b8c2cd'],[1.1,'#fff']]){x.lineWidth=g;x.strokeStyle=k;x.beginPath();x.moveTo(28,y);x.bezierCurveTo(22,y-11,5,y-9,6,y+1);x.stroke()}}
}
export function crearEstreno(K,M,{V,guardar,lista}){
 let el=null,espera=0,t=-1,retrato=null,u=0,vale=0
 const quieto=()=>!!K.prefs.quieto,pon=(e,k,o)=>quieto()?null:e.animate(k,{fill:'both',easing:'ease-out',...o})
 function monta(){
  el=document.createElement('div');el.id='estreno';el.setAttribute('aria-hidden','true')
  el.innerHTML='<div class="libro"><div class="hoja"><canvas></canvas></div><div class="tapa"><canvas></canvas><i></i><b></b></div><canvas class="muelle"></canvas></div><canvas class="cera"></canvas>'
  const [h,c,m]=[el.querySelector('.hoja canvas'),el.querySelector('.tapa canvas'),el.querySelector('.muelle')];tapa(c);muelle(m)
  h.width=W*E;h.height=H*E;h.getContext('2d').drawImage(papel(W*E,H*E,{cuadro:15*E,margen:42*E}),0,0)
  const n=el.querySelector('b');n.textContent=K.nombre()
  // La primera hoja: tú en medio, y alrededor lo que está por hacer.
  const hoja=el.querySelector('.hoja'),L=lista.filter(r=>r.plan.de!=null).slice(0,10),S=[[24,12],[52,9],[81,12],[21,35],[84,34],[21,60],[84,60],[25,85],[54,90],[82,85]]
  L.forEach((r,i)=>{const s=estampa(dibujar(d=>r.plan.icono(d,0),{w:64,h:64,semilla:11+i}),{escala:E,color:false,fondo:false}),q=lienzo(s.width,s.height);q.getContext('2d').drawImage(s,0,0);q.className='boceto';q.style.cssText=`left:${S[i][0]}%;top:${S[i][1]}%;--g:${[-8,4,7,-5,8,6,-6,-7,3,8][i]}deg`;hoja.append(q)})
  const y=lienzo(YO*E,160*E);y.className='yo';hoja.append(y);const d=dibujar(m=>{m.raya('M22 151Q58 146 104 152','#f0cf8e',{g:9});monigote(m,'yo',{x:58,y:150,h:138,cara:'risa',md:[31,-58]})},{w:YO,h:160,semilla:3});retrato={x:y.getContext('2d'),d,q:crearColoreado(d,E)};pinta(0)
  const k=el.querySelector('.cera');k.width=140;k.height=180;cera(k.getContext('2d'),16,164,'#34365a',2)
  document.body.append(el);const a=n.scrollWidth,l=el.querySelector('.tapa').clientWidth*.54;if(a>l&&l)n.style.fontSize=(parseFloat(getComputedStyle(n).fontSize)*l/a).toFixed(1)+'px'
 }
 function pinta(v){u=v;const {x,d,q}=retrato;x.clearRect(0,0,YO*E,160*E);if(v>0){q.hasta(v);x.drawImage(q.capa,0,0)}contornear(x,d,{c:v<1?'#5a5f7e':null,escala:E})}
 // La tapa da la vuelta entera por el muelle. Entre un cuarto y tres cuartos se le ve el dorso.
 function gira(T,de,a,dur){const D=T.querySelector('i'),c=[...T.children].filter(e=>e!==D),n=48,A=[],F=[],R=[],fijo={easing:'step-end'};for(let i=0;i<=n;i++){const s=i/n,k=s*s*(3-2*s),v=de+(a-de)*k,g=v*352,dorso=g>90&&g<270;A.push({transform:`rotateY(${-g}deg)`});F.push({visibility:dorso?'hidden':'visible',...fijo});R.push({visibility:dorso?'visible':'hidden',...fijo})}
  const o={duration:dur,easing:'linear'};pon(T,A,o);for(const e of c)pon(e,F,o);pon(D,R,o)}
 function saca(){
  monta();t=0;const L=el.querySelector('.libro'),T=el.querySelector('.tapa'),n=T.querySelector('b'),C=el.querySelector('.cera'),luego=(s,f)=>{const v=vale;M.luego(s,()=>{if(v===vale&&el)f()})}
  if(quieto()){el.classList.add('abierto');pinta(1);M.sonar('hojaEntra');luego(2.6,guarda);return}
  M.sonar('hojaEntra',{tono:.85});pon(L,[{translate:'0 90vh',rotate:'24deg'},{translate:'0 -5%',rotate:'-6deg',offset:.68},{translate:'0 1.5%',rotate:'-2deg',offset:.86},{translate:'0 0',rotate:'-3deg'}],{duration:560})
  pon(n,[{clipPath:'inset(-30% 104% -30% -4%)'},{clipPath:'inset(-30% -4% -30% -4%)'}],{duration:430,delay:640,easing:'linear'})
  // La cera va escribiendo: sube y baja con cada letra.
  const pasos=11,q=[{opacity:0,left:'40%',top:'20%'}];for(let i=0;i<=pasos;i++)q.push({opacity:1,left:23+i/pasos*52+'%',top:32.5+(i%2?-2.6:1.8)+'%',offset:.16+.64*i/pasos});q.push({opacity:0,left:'104%',top:'18%'});pon(C,q,{duration:672,delay:532,easing:'linear'})
  luego(.62,()=>M.sonar('lapiz',{tono:1.05}))
  luego(1.22,()=>{M.sonar('pasaPagina');gira(T,0,1,620);pon(L,[{translate:'0 0',rotate:'-3deg',scale:1},{translate:'5% -1%',rotate:'0deg',scale:1.05,offset:.4},{translate:'0 0',rotate:'2deg',scale:1.07}],{duration:620})})
  el.querySelectorAll('.boceto').forEach((b,i)=>{pon(b,[{opacity:0,scale:.3,rotate:'-40deg'},{opacity:1,scale:1.16,rotate:'9deg',offset:.6},{opacity:1,scale:1,rotate:'var(--g)'}],{duration:300,delay:1640+i*85});if(i%2<1)luego(1.66+i*.085,()=>M.sonar('lapiz',{tono:1+.08*i,fuerza:.55}))})
  luego(1.62,()=>{u=.001;M.sonar('ceras',{tono:1.1,fuerza:.85})});luego(3.35,guarda)
 }
 // Al menú, dando vueltas; el botón da un salto al recibirlo.
 function guarda(){
  if(!el)return;const o=el,L=o.querySelector('.libro'),m=document.getElementById('more'),r=m?.getBoundingClientRect(),b=o.getBoundingClientRect(),X=(r?.width?r.left+r.width/2:innerWidth-40)-b.left-b.width/2,Y=(r?.width?r.top+r.height/2:36)-b.top-b.height/2
  V.visto=true;guardar();M.sonar('hojaVuela',{delay:.30});el=null;t=-1;vale++
  if(!quieto()){M.sonar('pasaPagina',{tono:1.25,fuerza:.7});gira(o.querySelector('.tapa'),1,0,330)}
  const a=pon(L,[{translate:'0 0',rotate:'2deg',scale:1.07},{translate:'-2% 4%',rotate:'-6deg',scale:1.1,offset:.38},{translate:`${X*.55}px ${Y*.35+40}px`,rotate:'16deg',scale:.62,offset:.70},{translate:`${X}px ${Y}px`,rotate:'42deg',scale:.09}],{duration:820,easing:'ease-in'})
  if(!a){o.remove();return}
  a.onfinish=()=>{o.remove();M.sonar('pegatina',{tono:1.15,fuerza:.7});m?.animate([{scale:1},{scale:1.34,rotate:'-9deg',offset:.3},{scale:.92,rotate:'5deg',offset:.62},{scale:1}],{duration:420,easing:'ease-out'})}
 }
 return {get abierto(){return !!el},saca,limpiar(){el?.remove();el=null;t=-1;espera=0;vale++},
  // `libre`: nadie habla, no hay menú abierto y se puede andar.
  tick(dt,libre){if(el){t+=dt;if(u>0&&u<1)pinta(min(1,u+dt/.95));if(K.panel||K.modo||K.activo)guarda();return}if(V.visto||PARADO)return;espera=libre?espera+dt:max(0,espera-dt);if(espera>1.1)saca()}}
}
