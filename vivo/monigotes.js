// La gente del camping dibujada a ceras, con su pelo, su ropa y su piel de verdad.
import {VECINOS} from '../vecinos.js'
import {aspecto} from '../aspecto.js'
import {TINTA} from './lapices.js'
const {PI,sin,cos,hypot}=Math
const hex=c=>typeof c==='string'?c:'#'+(c>>>0).toString(16).padStart(6,'0')
// La cera no pinta en negro: el pelo oscuro se aclara un poco para que se vea el trazo.
const aclara=(c,k=.06)=>{const n=parseInt(hex(c).slice(1),16),f=v=>Math.round(v+(255-v)*k);return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
const ANAHI={piel:0xf6b98e,pelo:{estilo:'melena',color:0x4a2c22},arriba:{tipo:'camiseta',colores:[0xfff8ea,0xf0563f],dibujo:1},abajo:{tipo:'corto',colores:[0x2fae9f]},pies:{colores:[0xf0563f]}}
export const lookDe=q=>q==='yo'?(aspecto.look||ANAHI):typeof q==='number'?VECINOS[q]:q
const LARGOS=['melena','melenita','ondas','lisa','greña','trenzas','coletas','rastas']
// En unidades de cien: los pies en y=0 y la coronilla en y=-100. `mi` y `md` son las manos.
export function monigote(d,quien,{x=0,y=0,h=100,mi=[-26,-30],md=[26,-30],pi=[-8,0],pd=[8,0],cara='sonrisa',mira=0,gira=0,espejo=1,detras=null,sinPiernas=false,agacha=0}={}){
 const l=lookDe(quien),piel=aclara(l.piel,.05),pelo=aclara(l.pelo?.color??0x4a2c22,.17),e=l.pelo?.estilo||'raya',top=hex(l.arriba?.colores?.[0]??0xffffff),top2=hex(l.arriba?.colores?.[1]??0xe5503c),bajo=hex(l.abajo?.colores?.[0]??0x2b62b0),pie=hex(l.pies?.colores?.[0]??0x8a5638)
 const mayor=(l.edad||0)>.4||l.barba||(l.alto||1.3)>1.55,B=mayor?1.16:1
 d.en(x,y,h/100,d=>{
  const hy=-49+agacha,cy=-72+agacha,cx=gira*6,R=25
  // Pelo de detrás
  if(LARGOS.includes(e)&&!['trenzas','coletas'].includes(e))d.forma(`M${cx-25} ${cy-6}Q${cx-33} ${cy+20} ${cx-26} ${cy+(e==='melena'||e==='lisa'?40:28)}Q${cx} ${cy+(e==='melena'||e==='lisa'?46:33)} ${cx+26} ${cy+(e==='melena'||e==='lisa'?40:28)}Q${cx+33} ${cy+20} ${cx+25} ${cy-6}Z`,pelo,{ang:1.5,junta:4.4})
  if(e==='coleta')d.forma(`M${cx+20} ${cy-16}Q${cx+42} ${cy-14} ${cx+38} ${cy+14}Q${cx+34} ${cy+22} ${cx+30} ${cy+10}Q${cx+28} ${cy-2} ${cx+18} ${cy-6}Z`,pelo,{ang:1.2})
  if(e==='trenzas'||e==='coletas')for(const s of [-1,1])d.forma(`M${cx+s*21} ${cy+4}Q${cx+s*35} ${cy+12} ${cx+s*29} ${cy+34}Q${cx+s*24} ${cy+40} ${cx+s*21} ${cy+32}Q${cx+s*22} ${cy+16} ${cx+s*16} ${cy+10}Z`,pelo,{ang:1.4})
  if(e==='afro'||e==='rizos')d.ovalo(cx,cy-7,e==='afro'?35:30,e==='afro'?33:27,pelo,{ang:.9,junta:4.6})
  if(detras)detras(d)
  // Piernas y zapatos
  if(!sinPiernas)for(const [s,[a,b]] of [[-1,pi],[1,pd]]){
   const largo=l.abajo?.tipo==='largo',m=`M${s*6*B-3.4} -22 Q${(s*6*B+a)/2-3.4} ${-11+b/2} ${a-3.6} ${b-4} L${a+3.6} ${b-4} Q${(s*6*B+a)/2+3.8} ${-11+b/2} ${s*6*B+3.8} -22Z`
   d.forma(m,largo?bajo:piel,{ang:1.45});d.forma(`M${a-5} ${b-5}Q${a-6} ${b+1} ${a} ${b+1}L${a+8*(gira<0?-1:1)} ${b+1}Q${a+10*(gira<0?-1:1)} ${b-5} ${a+4} ${b-6}Z`,pie)}
  // Cuerpo
  if(l.abajo?.tipo!=='nada')d.forma(`M${-12*B} ${-31+agacha*.6} L${-13.5*B} -18 L-1.5 -17.5 L0 -22 L1.5 -17.5 L${13.5*B} -18 L${12*B} ${-31+agacha*.6}Z`,bajo,{ang:.4})
  const cuerpo=`M${-9*B} ${hy}Q${-13*B} ${hy+9} ${-13.5*B} ${-27+agacha*.5}Q0 ${-24+agacha*.5} ${13.5*B} ${-27+agacha*.5}Q${13*B} ${hy+9} ${9*B} ${hy}Q0 ${hy+4} ${-9*B} ${hy}Z`
  // Brazos por detrás del cuerpo o por delante, según la mano
  const brazo=(s,[a,b])=>{const x0=s*10*B,y0=hy+4,mx=(x0+a)/2+s*5,my=(y0+b)/2+2,n=hypot(a-x0,b-y0)||1,ux=-(b-y0)/n*3.6,uy=(a-x0)/n*3.6
   d.forma(`M${x0+ux} ${y0+uy}Q${mx+ux} ${my+uy} ${a+ux*.8} ${b+uy*.8}L${a-ux*.8} ${b-uy*.8}Q${mx-ux} ${my-uy} ${x0-ux} ${y0-uy}Z`,piel);d.ovalo(a,b,4.4,4.2,piel)
   const k=.36,ex=x0+(mx-x0)*k*1.7,ey=y0+(my-y0)*k*1.7;d.forma(`M${x0+ux*1.5} ${y0+uy*1.5}L${ex+ux*1.7} ${ey+uy*1.7}L${ex-ux*1.7} ${ey-uy*1.7}L${x0-ux*1.5} ${y0-uy*1.5}Z`,top)}
  brazo(-1,mi);brazo(1,md)
  d.forma(cuerpo,top,{ang:.2})
  if(l.arriba?.dibujo===1)for(const v of [.24,.52,.80]){const yy=hy+3+v*(20-agacha*.4);d.raya(`M${-11.5*B} ${yy}Q0 ${yy+2.6} ${11.5*B} ${yy}`,top2,{g:3.4})}
  else if(l.arriba?.dibujo)for(const [a,b] of [[-6,8],[5,6],[0,14],[-7,18],[7,17]])d.raya(`M${a-1} ${hy+b}L${a+1.4} ${hy+b+1}`,top2,{g:3.4})
  if((l.mas||[]).some(o=>o.tipo==='delantal')){const c=hex(l.mas.find(o=>o.tipo==='delantal').colores[1]);d.forma(`M-7 ${hy+4}L7 ${hy+4}L11 -20L-11 -20Z`,c,{ang:1})}
  // Cabeza
  for(const s of [-1,1])d.ovalo(cx+s*(R-.5),cy+4,4.6,6,piel)
  d.forma(`M${cx-R} ${cy-3}C${cx-R} ${cy-31} ${cx+R} ${cy-31} ${cx+R} ${cy-3}C${cx+R+1} ${cy+16} ${cx+13} ${cy+23} ${cx} ${cy+23}C${cx-13} ${cy+23} ${cx-R-1} ${cy+16} ${cx-R} ${cy-3}Z`,piel,{ang:-.5})
  const g=cx+gira*7+mira*2,ojo=cy+3
  for(const s of [-1,1])d.raya(`M${g+s*15.5-2.6} ${cy+10}L${g+s*15.5+2.6} ${cy+10.6}`,'#f4806a',{g:5.4,a:.42})
  // Ojos y boca, en tinta
  if(cara==='guino'||cara==='risa'||cara==='cerrada')for(const s of [-1,1]){if(cara==='guino'&&s<0)d.punto(g-9.5,ojo,3);else d.linea(`M${g+s*9.5-4} ${ojo+1}Q${g+s*9.5} ${ojo-4} ${g+s*9.5+4} ${ojo+1}`,{g:2.2,t:.2})}
  else for(const s of [-1,1]){d.punto(g+s*9.5+mira*1.4,ojo,cara==='asombro'?3.8:3.1);d.punto(g+s*9.5+mira*1.4+1.1,ojo-1.2,1,'#fffaf0')}
  const ceja=cara==='enfado'?-3:cara==='asombro'||cara==='pena'?3:0;for(const s of [-1,1])d.linea(`M${g+s*5.4} ${ojo-8-(cara==='pena'?3:0)+(cara==='enfado'?2.6:0)-(cara==='asombro'?3:0)}L${g+s*13} ${ojo-8.4+(cara==='pena'?1:0)-(cara==='enfado'?1.4:0)-(cara==='asombro'?3:0)}`,{g:l.barba||l.bigote?3:1.9,c:(l.edad||0)>.4?'#8d8a94':TINTA,t:.2})
  const by=cy+13
  if(cara==='risa'||cara==='grito')d.forma(`M${g-7} ${by-2}Q${g} ${by} ${g+7} ${by-2}Q${g+5} ${by+8} ${g} ${by+8}Q${g-5} ${by+8} ${g-7} ${by-2}Z`,'#d9483f')
  else if(cara==='asombro')d.ovalo(g,by+2,3,3.8,'#d9483f')
  else if(cara==='enfado'||cara==='pena')d.linea(`M${g-5.5} ${by+3}Q${g} ${by-2} ${g+5.5} ${by+3}`,{t:.2})
  else d.linea(`M${g-7} ${by}Q${g} ${by+6} ${g+7} ${by}`,{t:.2})
  d.linea(`M${g-1} ${cy+6}Q${g+2.4} ${cy+9} ${g-1.6} ${cy+9}`,{g:1.6,t:.15})
  if(l.pecas)for(const s of [-1,1])for(const [a,b] of [[12,7],[15,6],[14,9]])d.punto(g+s*a,cy+b-1,.7,'#b9653f')
  if(l.barba)d.forma(`M${cx-23} ${cy+3}Q${cx-20} ${cy+10} ${cx-9} ${cy+9.5}L${cx+9} ${cy+9.5}Q${cx+20} ${cy+10} ${cx+23} ${cy+3}Q${cx+20} ${cy+29} ${cx} ${cy+30}Q${cx-20} ${cy+29} ${cx-23} ${cy+3}Z`,pelo,{ang:1.4}).linea(`M${g-5} ${by+3}Q${g} ${by+7} ${g+5} ${by+3}`,{c:'#fff3e0',g:2.4,t:.2})
  if(l.bigote||l.barba)d.forma(`M${g-10} ${cy+12}Q${g-5} ${cy+7} ${g} ${cy+10}Q${g+5} ${cy+7} ${g+10} ${cy+12}Q${g} ${cy+14} ${g-10} ${cy+12}Z`,pelo)
  if(l.gafas)for(const s of [-1,1]){d.linea(`M${g+s*9.5-6.6} ${ojo}C${g+s*9.5-6.6} ${ojo-9} ${g+s*9.5+6.6} ${ojo-9} ${g+s*9.5+6.6} ${ojo}C${g+s*9.5+6.6} ${ojo+9} ${g+s*9.5-6.6} ${ojo+9} ${g+s*9.5-6.6} ${ojo}Z`,{g:2.2,t:.2});if(s>0)d.linea(`M${g-3} ${ojo-1}Q${g} ${ojo-3} ${g+3} ${ojo-1}`,{t:.1})}
  // Pelo de delante
  const T=cy-3,fle={
   raya:`M${cx-26} ${T}C${cx-29} ${T-33} ${cx+29} ${T-33} ${cx+26} ${T}Q${cx+22} ${T-14} ${cx+8} ${T-15}Q${cx-10} ${T-9} ${cx-20} ${T-12}Q${cx-24} ${T-6} ${cx-26} ${T}Z`,
   recto:`M${cx-26} ${T+6}C${cx-30} ${T-34} ${cx+30} ${T-34} ${cx+26} ${T+6}Q${cx+23} ${T-3} ${cx+21} ${T-7}L${cx+10} ${T-5}L${cx} ${T-6.5}L${cx-10} ${T-5}L${cx-21} ${T-7}Q${cx-23} ${T-3} ${cx-26} ${T+6}Z`,
   corto:`M${cx-25.5} ${T}C${cx-28} ${T-31} ${cx+28} ${T-31} ${cx+25.5} ${T}Q${cx+23} ${T-10} ${cx+17} ${T-13}Q${cx} ${T-18} ${cx-17} ${T-13}Q${cx-23} ${T-10} ${cx-25.5} ${T}Z`}
  if(e==='canas')for(const s of [-1,1])d.forma(`M${cx+s*20} ${T-12}Q${cx+s*31} ${T-6} ${cx+s*27} ${T+7}Q${cx+s*22} ${T+3} ${cx+s*20} ${T-12}Z`,pelo)
  else if(e==='rizos'||e==='afro')d.forma(`M${cx-26} ${T}Q${cx-30} ${T-24} ${cx-12} ${T-27}Q${cx} ${T-33} ${cx+13} ${T-27}Q${cx+30} ${T-23} ${cx+26} ${T}Q${cx+20} ${T-4} ${cx+18} ${T-10}Q${cx+10} ${T-7} ${cx+5} ${T-12}Q${cx-3} ${T-6} ${cx-9} ${T-11}Q${cx-15} ${T-5} ${cx-19} ${T-9}Q${cx-22} ${T-4} ${cx-26} ${T}Z`,pelo,{ang:1})
  else if(e!=='calvo')d.forma(['melena','melenita','trenzas','tazon','monyitos'].includes(e)?fle.recto:['rapado','corto','erizo','monyo','coleta'].includes(e)?fle.corto:fle.raya,pelo,{ang:1.35,junta:4.2})
  if(e==='monyitos')for(const s of [-1,1])d.ovalo(cx+s*19,cy-27,8.4,8,pelo)
  if(e==='monyo')d.ovalo(cx,cy-33,9,8,pelo)
  if(e==='coletas')for(const s of [-1,1])d.raya(`M${cx+s*20} ${cy+4}L${cx+s*24} ${cy+8}`,'#f4b52e',{g:4})
  const G=l.cabeza;if(G){const a=hex(G.colores[0]),b=hex(G.colores[1]??0xffffff),t=G.tipo
   if(t==='gorra'||t==='visera')d.forma(`M${cx-25} ${T-9}C${cx-26} ${T-35} ${cx+26} ${T-35} ${cx+25} ${T-9}Q${cx} ${T-14} ${cx-25} ${T-9}Z`,t==='gorra'?a:pelo).forma(`M${cx-24} ${T-10}Q${cx-2} ${T-17} ${cx+22} ${T-10}Q${cx+36*(gira<0?-1:1)} ${T-6} ${cx+34*(gira<0?-1:1)} ${T-3}Q${cx} ${T-10} ${cx-24} ${T-10}Z`,b)
   else d.forma(`M${cx-21} ${T-12}C${cx-20} ${T-38} ${cx+20} ${T-38} ${cx+21} ${T-12}Z`,a,{ang:.3}).forma(`M${cx-38} ${T-7}Q${cx} ${T-20} ${cx+38} ${T-7}Q${cx} ${T-2} ${cx-38} ${T-7}Z`,t==='paja'?a:a,{ang:.1}).raya(`M${cx-20} ${T-15}Q${cx} ${T-19} ${cx+20} ${T-15}`,b,{g:5})}
  },espejo)
 return d
}
const FONDOS=['#ffd1dc','#cfe8ff','#c9e4ff','#ffe2b0','#bfe9f2','#d6ecb4','#f2d2f0','#ffd6b0','#fbe0c8','#d4d8f6','#ffd0c8','#fff0b8','#c4e4ff','#e4d4f6','#b9c0ee','#e9dcc0','#e4d6f6','#a9def2','#9fd8ee','#b4e6ea','#d2ecff','#cdeaf8','#d9c8f4','#ffe0b8']
// Solo la cabeza, bien grande, con el gesto que toque. Para notas, marcadores y globos.
export const busto=(q,gesto='sonrisa',fondo=true)=>d=>{if(fondo)d.ovalo(32,33,30,30,FONDOS[q]||'#ffd9a0',{linea:false,junta:4.4});monigote(d,q,{x:32,y:121,h:118,cara:gesto,sinPiernas:true})}
