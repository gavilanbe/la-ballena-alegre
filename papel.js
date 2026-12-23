import {aspecto} from './aspecto.js'
import {picto,pintarPicto} from './pictos.js'
import {matasellos} from './cuaderno.js'

// Lo que escribe Mar llega en papel, no en un cartel: la postal de la torre y
// las hojas de su libreta.
const mordida=(()=>{let s='';for(let x=7;x<120;x+=10.6)s+=`<circle cx="${x}" cy="0" r="3.4"/><circle cx="${x}" cy="150" r="3.4"/>`;for(let y=7;y<150;y+=10.5)s+=`<circle cx="0" cy="${y}" r="3.4"/><circle cx="120" cy="${y}" r="3.4"/>`;return s})()
export const selloMar=`<svg class="selloMar" viewBox="0 0 120 150" aria-hidden="true"><mask id="bordeSello"><rect width="120" height="150" fill="#fff"/><g fill="#000">${mordida}</g></mask>
 <g mask="url(#bordeSello)"><rect width="120" height="150" fill="#fdfcf5"/><rect x="10" y="10" width="100" height="130" fill="#1a4fa3"/><circle cx="82" cy="42" r="15" fill="#fbd21a"/><path d="M10 96q12.500-9 25 0t25 0 25 0 25 0v44H10Z" fill="#6ec3e8"/>
 <svg x="19" y="42" width="78" height="78" viewBox="0 0 64 64" style="color:#fdfcf5;--chapa:#1a4fa3">${picto('ballena').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>
 <text x="60" y="133" text-anchor="middle" font-family="Rotulo" font-weight="800" font-size="13" fill="#16357a">VILADECANS</text></g></svg>`
export function sobreCarta({vista,texto,lugar}){
 return `<div class="mesaPostal sinCab"><article class="postalMar"><div class="cara delante"><div class="arte">${vista}</div><b>La Ballena Alegre</b><em>Viladecans</em></div>
 <div class="cara detras"><div class="mensaje"><h2>${aspecto.nombre}, ¿me guardas el verano?</h2><p>Mañana desmontamos la tienda. Papá dice que esta vez el camping cierra para siempre. ¿Grabamos en mi cinta amarilla los cinco sonidos que más vamos a echar de menos?</p><p>${texto}</p><b class="firma">Tu amiga, Mar</b></div>
 <div class="senas">${selloMar}${matasellos}<address><span>${aspecto.nombre}</span><span>${lugar}</span><span>La Ballena Alegre</span><span>Viladecans</span></address></div></div></article></div>`
}
export function voltear(el,quieto,sonar){
 const carta=el.querySelector('.postalMar'),girar=()=>{carta.classList.toggle('vuelta');sonar()}
 if(quieto)carta.classList.add('vuelta')
 else{carta.classList.add('gira');setTimeout(()=>{if(carta.isConnected&&!carta.classList.contains('vuelta'))girar()},1250)}
 carta.onclick=()=>{carta.classList.add('gira');girar()}
}
export function papelito({id='',titulo,lugar='',texto,firma='',botones}){
 return `<article class="papelito sinCab" ${id?`id="${id}"`:''}><h2>${titulo}</h2>${lugar?'<em>'+lugar+'</em>':''}<p>${texto}</p>${firma?'<b class="firma">'+firma+'</b>':''}</article><div class="row">${botones}</div>`
}
// El pie de las fotos que se guardan: a la izquierda, a mano; a la derecha, el camping.
export function pieDeFoto(c,w,h,titulo){
 const lado=h*.74,x=w-lado,y=h*.13
 let t=h*.62
 c.save();c.textBaseline='middle';c.textAlign='left';c.fillStyle='#16357a'
 do{c.font=`400 ${t}px Mano`;t*=.95}while(c.measureText(titulo).width>w*.54&&t>9)
 c.save();c.translate(h*.1,h*.52);c.rotate(-.014);c.fillText(titulo,0,0);c.restore()
 c.fillStyle='#1a4fa3';c.beginPath();c.roundRect(x,y,lado,lado,lado*.15);c.fill()
 pintarPicto(c,'ballena',x+lado*.09,y+lado*.09,lado*.82,{tinta:'#fdfcf5',chapa:'#1a4fa3'})
 c.textAlign='right';c.fillStyle='#14171b';c.font=`900 ${h*.3}px Rotulo`;c.fillText('La Ballena Alegre',x-h*.15,h*.36)
 c.fillStyle='#5d646d';c.font=`700 ${h*.2}px Letra`;c.fillText('Julio de 2005',x-h*.15,h*.67)
 c.restore()
}
