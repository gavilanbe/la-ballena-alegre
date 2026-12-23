// Pasar página: una hoja del cuaderno cruza la pantalla y, cuando se destapa, ya es otro rato.
import {dibujar,estampa} from './lapices.js'
export function crearPasar(K,M){
 const el=document.createElement('div');el.id='pasar';el.hidden=true;el.setAttribute('aria-live','polite');el.innerHTML='<div><canvas></canvas><b></b></div>';document.body.append(el)
 const hoja=el.firstChild,[lienzo,rotulo]=hoja.children;let en=null
 // {texto, dibujo(d) de 200×130, medio(): con todo tapado, fin(): al destaparlo, pausa en segundos}
 return Object.assign(function({texto,dibujo,medio,fin,pausa=1.1}){
  const yo=en={},quieto=!!K.prefs.quieto,c=estampa(dibujar(dibujo,{w:200,h:130,semilla:texto.length*3+2}),{escala:3,fondo:false})
  rotulo.textContent=texto;lienzo.width=c.width;lienzo.height=c.height;lienzo.getContext('2d').drawImage(c,0,0);el.hidden=false;M.sonar('pasaPagina')
  const va=(k,o)=>quieto?hoja.animate(o.sale?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}],{duration:o.duration,fill:'both'}):hoja.animate(k,{fill:'both',...o,sale:undefined})
  va([{translate:'112% 6%',rotate:'9deg'},{translate:'-2% 0',rotate:'-1deg',offset:.82},{translate:'0 0',rotate:'0deg'}],{duration:400,easing:'cubic-bezier(.3,.7,.3,1)'})
  if(!quieto){lienzo.animate([{scale:.8,rotate:'-5deg',opacity:0},{scale:1.05,rotate:'1deg',opacity:1,offset:.6},{scale:1,rotate:'0deg'}],{duration:420,delay:280,fill:'backwards'});rotulo.animate([{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],{duration:460,delay:430,fill:'backwards',easing:'linear'})}
  M.luego(.44,()=>{if(en===yo)medio?.()});M.luego(.46,()=>M.sonar('lapiz'))
  M.luego(.44+pausa,()=>{if(en!==yo)return;M.sonar('pasaPagina',{tono:1.12});const a=va([{translate:'0 0',rotate:'0deg'},{translate:'-116% 4%',rotate:'-10deg'}],{duration:420,easing:'cubic-bezier(.6,0,.8,.5)',sale:true});M.luego(.10,()=>fin?.());M.luego(.44,()=>{if(en===yo){el.hidden=true;en=null;a?.cancel()}})})
 },{get en(){return !!en},quita(){en=null;el.hidden=true}})
}
