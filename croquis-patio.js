// Plano de orientación de la maqueta. Los números corresponden al atlas.
export function planoPatio(id=39){
 const pino=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/25})">
 <circle r="25" cy="5" fill="#0a1a2b" opacity=".16"/><circle r="25" fill="#2f7a45"/><circle r="20" cx="-4" cy="-4" fill="#4f9d4a"/><circle r="12" cx="-9" cy="-9" fill="#7cbf57"/></g>`
 const pin=(x,y,n)=>`<g transform="translate(${x} ${y})"><rect x="-18" y="-17" width="36" height="34" rx="7" stroke="${n===id?'#fbd21a':'#fff'}" stroke-width="3.5" fill="${n===id?'#df3327':'#1a4fa3'}"/><text fill="#fff" y="6.5" font-size="18">${n}</text></g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 389" role="img" aria-label="Desde la trasera del supermercado, rodea el jardín y pasa entre los recreativos y el locutorio hasta Jonás.">
 <rect width="640" height="389" fill="#cfe3ae"/>
 <path d="M578 -30V414" stroke="#b9bfc6" stroke-width="59"/><path d="M578 25V389" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>
 <path d="M28 211L132 121H484V239H246M104 368H575" stroke="#fdf6de" stroke-width="38" fill="none"/>
 <path d="M214 108H351V128H448V257H298V139H214Z" fill="#ffe3a3" stroke="#e0b155" stroke-width="2"/>
 <rect x="336" y="156" width="77" height="71" rx="7" fill="#a5cc7d" stroke="#5f9a56" stroke-width="3"/>
 <path d="M304 144h136M304 233h136M326 128v125M425 125v128" fill="none" stroke="#d29e63" stroke-width="2" stroke-dasharray="6 6"/>
 <g stroke="#a8261b" stroke-width="2" fill="#df5a3c">
 <rect x="225" y="41" width="107" height="68" rx="6"/><rect x="337" y="41" width="66" height="68" rx="6"/>
 <rect x="186" y="140" width="113" height="103" rx="7"/>
 <rect x="378" y="258" width="154" height="90" rx="6"/>
 <rect x="406" y="72" width="98" height="56" rx="5" fill="#e8894f"/>
 <path d="M267 258H376V348H267Z" fill="#e8a45f"/>
 <path d="M30 64L72 22H114L153 61V105L110 148H69L30 109Z" fill="#6b4a9c" stroke="#4a2f73"/>
 </g>
 <path d="M468 259V243H316V124H138L117 104M316 185H297M281 124V109" stroke="#1a4fa3" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" stroke-dasharray="4 9" fill="none"/>
 <path d="M268 109h26M299 174v24M450 259h34M106 115l22 -22" stroke="#fff9eb" stroke-width="8"/>
 ${[[35,157,24],[49,228,27],[94,254,21],[127,180,24],[155,310,25],[192,283,15],[142,26,17],[182,81,18],[352,170,15],[392,167,18],[362,212,16],[399,212,20],[534,141,16],[73,322,21]].map(a=>pino(...a)).join('')}
 <g font-family="Rotulo,sans-serif" font-weight="900" text-anchor="middle" fill="#fffbea" font-size="21">
 <text x="91" y="72" font-size="28">Jonás</text>
 <text x="279" y="66" font-size="17">Recreativos</text><text x="370" y="66" font-size="18">Billar</text>
 <text x="242" y="180" font-size="19">Locutorio</text>
 <text x="455" y="291">Supermercado</text><text x="455" y="107">Botiquín</text>
 <text x="321" y="309">Oficina</text>
 <g fill="#14171b" font-size="19">
 <text x="493" y="181">Ping-pong</text><text x="520" y="214">Recepción →</text>
 <text x="480" y="36">↑ Entrada</text><text x="336" y="380">↓ Playa</text></g>
 <text x="376" y="196" fill="#14171b" font-size="18">Patio</text>
 ${pin(90,103,27)}${pin(281,89,37)}${pin(241,212,38)}${pin(454,320,3)}${pin(401,215,39)}
 </g></svg>`
}

// Separar la numeración de la guía de servicios del índice jugable.
// El original esquematiza dos hileras y no dibuja los accesos ni las copas.
function guia2001(){
 const local=(x,y,n,nombre,ang=0)=>`<g transform="translate(${x} ${y}) rotate(${ang})">
  <rect x="-32" y="-19" width="64" height="46" rx="4" fill="${n===7?'#6b4a9c':'#df5a3c'}" stroke="#fff" stroke-width="3"/>
  <text fill="white" y="13" font-size="29">${n}</text></g>
  <text x="${x}" y="${y+53}" font-size="19">${nombre}</text>`
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 389" role="img" aria-label="Esquema de 2001. Desde recepción hacia la izquierda, supermercado, farmacia, billares, salón de juegos y discoteca.">
  <rect width="640" height="389" fill="#fdf6de"/>
  <path d="M17 41L95 45L328 115H398V168L465 186V341H17ZM526 185H626V352H537Z" fill="#b7d98f"/>
  <path d="M134 48L300 103H498V358M0 365L640 380" fill="none" stroke="#bba88e" stroke-width="3"/>
  <g font-family="Rotulo,sans-serif" font-weight="900" fill="#14171b" text-anchor="middle" font-size="20">
   <text x="433" y="38">Hacia la autovía ↑</text>
   <text x="485" y="363">↓ Playa</text>
   ${local(86,78,7,'Discoteca',15)}${local(168,115,6,'Juegos',18)}
   ${local(248,141,5,'Billares',18)}${local(347,153,10,'Farmacia',14)}
   ${local(67,170,4,'Bar',10)}${local(411,228,3,'Súper',10)}
   ${local(72,249,8,'Almacén',9)}${local(167,272,9,'Personal',10)}
   ${local(289,283,11,'Of. técnica',10)}${local(571,216,1,'Recepción',8)}
   ${local(583,293,2,'Animación',8)}
  </g></svg>`
}
function vueloJonas(src){
 // Mismo origen que el atlas. Siete unidades de dibujo por metro de terreno.
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 770 553" role="img" aria-label="Vuelo de julio de 2005. La cubierta poligonal está al oeste de la torre y al noroeste del supermercado.">
 <image x="-1113" y="-1589" href="${src}" width="4760" height="4550"/>
 <g fill="none" stroke="#fbd21a" stroke-width="4">
  <path d="M91 149L135 106L170 111L210 144L264 150L261 190L182 285L79 191Z" stroke-dasharray="10 8"/>
  <path d="M91 149L69 89M348 55L409 53M540 423L567 481"/>
 </g>
 <g fill="#16357a" stroke="#fbd21a" stroke-width="3">
  <rect x="17" y="38" width="224" height="55" rx="13"/><rect x="408" y="25" width="113" height="54" rx="13"/>
  <rect x="466" y="477" width="247" height="55" rx="13"/>
 </g>
 <g text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="29" fill="#fff">
  <text x="129" y="75">Posible Jonás</text><text x="465" y="62">Torre</text><text x="589" y="513">Supermercado</text>
 </g></svg>`
}
export function archivoJonas(panel,vuelo){
 const cont=panel.querySelector('.croquisPatio')
 const botones=document.createElement('nav'),pie=document.createElement('p')
 botones.className='archivoJonas'
 botones.setAttribute('aria-label','Comparar la ubicación de Jonás')
 pie.className='caption';pie.setAttribute('aria-live','polite')
 cont.before(botones)
 cont.after(pie)
 const vistas=[
  ['Juego',()=>planoPatio(27),'Los números del juego identifican las fichas del mapa. La línea de puntos recorre los porches.'],
  ['Guía 2001',guia2001,'Esquema de la guía original, sin escala. Allí Jonás tiene el 7. El bar figura al lado y los juegos y billares, en la misma hilera.'],
  ['Vuelo 2005',()=>vueloJonas(vuelo()),'3 de julio de 2005 · ICGC, vuelo 2005134. La línea discontinua señala la cubierta probable. Los árboles ocultan el acceso.']
 ]
 const mostrar=i=>{
  cont.innerHTML=vistas[i][1]()
  pie.textContent=vistas[i][2]
  Array.from(botones.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
 }
 vistas.forEach(([texto],i)=>{
  const b=document.createElement('button')
  b.textContent=texto;b.onclick=()=>mostrar(i);botones.append(b)
 })
 mostrar(0)
}
