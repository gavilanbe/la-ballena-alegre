// Plano de orientación de la maqueta. Los números corresponden al atlas.
export function planoPatio(id=39){
 const pino=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/25})">
 <circle r="25" cy="5" fill="#26483e" opacity=".17"/><circle r="25" fill="#47754a"/><circle r="20" cx="-4" cy="-4" fill="#73974e"/><circle r="12" cx="-9" cy="-9" fill="#9bb64c"/></g>`
 const pin=(x,y,n)=>`<g transform="translate(${x} ${y})"><circle r="17" stroke="#fff9de" stroke-width="3" fill="${n===id?'#dd4927':'#134a51'}"/><text fill="#fffbee" y="6" font-size="18">${n}</text></g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 436" role="img" aria-label="Locutorio al norte. Sala de juegos al oeste del patio. Acceso trasero del súper al sur. Al este, entrada y recepción.">
 <rect width="640" height="436" rx="18" fill="#e1e4af"/>
 <path d="M578 -30V466" stroke="#adb3a6" stroke-width="66"/><path d="M578 25V436" stroke="#fffae7" stroke-width="3" stroke-dasharray="14 12"/>
 <path d="M0 357L550 378M304 382V95M177 130H541V292H258" fill="none" stroke="#faf2ce" stroke-width="87"/>
 <path d="M172 94H338V132H468V309H206V113H172Z" fill="#f3ce88" stroke="#d09c60" stroke-width="2"/>
 <rect x="273" y="161" width="125" height="107" rx="7" fill="#b3bf73" stroke="#638663" stroke-width="3"/>
 <path d="M225 138h236M225 287h233M249 112v198M425 125v173" fill="none" stroke="#d29e63" stroke-width="2" stroke-dasharray="6 6"/>
 <g stroke="#99543e" stroke-width="2" fill="#d7774c">
 <rect x="107" y="26" width="182" height="83" rx="7"/>
 <rect x="39" y="151" width="175" height="146" rx="7"/>
 <rect x="348" y="313" width="203" height="88" rx="7"/>
 <rect x="397" y="53" width="118" height="68" rx="5" fill="#b5815b"/>
 <path d="M175 309H339V403H175Z" fill="#c9936c"/>
 </g>
 <path d="M440 314v-23H248V217H214M248 217V131H199V108" stroke="#137669" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" stroke-dasharray="5 11" fill="none"/>
 <path d="M183 108h31M214 202v30M421 313h38" stroke="#fff9eb" stroke-width="10"/>
 ${[[63,64,28],[33,109,17],[315,64,16],[361,92,21],[296,188,19],[355,189,25],[317,244,20],[377,241,16],[70,372,31],[112,344,22],[109,392,19],[527,179,17]].map(a=>pino(...a)).join('')}
 <g font-family="Lilita, sans-serif" text-anchor="middle" fill="#fffbea" font-size="22">
 <text x="198" y="61">Locutorio</text><text x="125" y="194">Recreativos</text><text x="125" y="219">y billar</text>
 <text x="449" y="354">Supermercado</text><text x="456" y="94" font-size="20">Botiquín</text>
 <text x="260" y="364" font-size="19">Oficina</text>
 <g fill="#244a43" font-size="20"><text x="335" y="219">Patio</text><text x="510" y="223">Ping-pong</text><text x="525" y="264">Recepción →</text>
 <text x="540" y="34">↑ Entrada</text><text x="343" y="427">↓ Playa</text></g>
 ${pin(198,86,38)}${pin(126,256,37)}${pin(448,378,3)}${pin(362,254,39)}
 </g></svg>`
}
