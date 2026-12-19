import {instrumento,tocarMelodia} from './melodia.js'
import catalogoSonoro from './catalogo-sonoro.json'
// Todos los elementos del radiocasete se dibujan localmente, sin imágenes
// remotas ni otro motor de audio. El transporte se sincroniza con el juego.
const bpm=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2})
const dos=n=>String(n).padStart(2,'0')
const tiempo=n=>{
 const t=Math.floor(Math.max(0,+n||0))
 return Math.floor(t/60)+':'+dos(t%60)
}
const seguro=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const iconos={
 anterior:'M5 4v16M19 5 8 12l11 7z',
 siguiente:'M19 4v16M5 5l11 7-11 7z',
 tocar:'M6 4.5q0-1.6 1.65-.67L20 11.25q1.26.75 0 1.5L7.65 20.17q-1.65.93-1.65-.67Z',
 pausa:'M5 4h4v16H5zM15 4h4v16h-4z',
 sonido:'M3 9h4l5-4v14l-5-4H3zM15.5 8.5a5 5 0 010 7M18.5 5a9.5 9.5 0 010 14',
 silencio:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6',
 musica:'M9 17V6l11-3v12M9 9l11-3M9 17a3 2.7 0 11-6 0 3 2.7 0 116 0Zm11-2a3 2.7 0 11-6 0 3 2.7 0 116 0Z',
 ambiente:'M2 14q2.5 2.6 5 0t5 0 5 0 5 0M2 19q2.5 2.6 5 0t5 0 5 0 5 0M6 10a6.1 6.1 0 0 1 12 0M12 1V.5M4.6 4 3.4 2.7M19.4 4l1.2-1.3',
 voces:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4m-3 0h6',
 efectos:'m12 2 .3 2.1Q13.4 11 20 12q-6.6 1-7.7 7.9L12 22q-1.1-9-8-10 6.9-1 8-10ZM4 2v4M2 4h4M20 17v4M18 19h4',
 repetir:'M3 11V8a3 3 0 0 1 3-3h14m-4-3 4 3-4 3m5 5v3a3 3 0 0 1-3 3H4m4 3-4-3 4-3',
 zona:'M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 cinta:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm3 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm10 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM6 19l1-3h10l1 3',
 mezcla:'M5 3v3m0 5v10M3 6h4v5H3zM12 3v11m0 5v2m-2-7h4v5h-4zM19 3v6m0 5v7m-2-12h4v5h-4z'
}
const icono=n=>`<svg class="raico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke="currentColor" stroke-width="2.1" fill="${['anterior','siguiente','tocar','pausa'].includes(n)?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><path d="${iconos[n]}"/></svg>`
const marca=`<svg class="ramarca" viewBox="0 0 88 64" aria-hidden="true">
 <circle cx="40" cy="35" r="26" fill="#ffca55"/>
 <g stroke="#fff1d2" fill="none" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">
 <path d="M7 25l-4-1M12 16l-5-4m14-3-3-5m43 5 4-5m4 13 6-3"/>
 <path d="M11 45C9 29 24 22 38 26s22 21 29 9q-5-9 2-13 6 1 7 8 3-4 9-3 0 9-9 11c-2 15-28 23-49 18Q14 53 11 45Z" fill="#153f52"/>
 <path d="M29 20q-1-8-8-7m12 7q4-8 9-7M32 13V6"/>
 <path d="M4 52q6-5 13 0t14 0 14 0 14 0 14 0 11-1M13 57q4 4 11 1m13 1q8-2 16 0m18-1q6 2 9-1" stroke="#91ded2" stroke-width="3.7"/>
 </g><circle cx="24" cy="36" r="1.75" fill="#fff6df"/>
 <path d="M11 40q9 2 18-3-4 10-17 8" fill="#fff6df"/>
</svg>`

const repite=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function bobina(x,lado){
 return `<g transform="translate(${x} 121)">
  <circle r="35.5" fill="#08212d"/>
  <circle class="racinta" r="${lado?34:52}" stroke="#523737" stroke-width="1.5" fill="#30282c"/>
  <circle r="34" fill="#0c2530" stroke="#163b40" stroke-width="2.5"/>
  <circle r="31.5" fill="#173440" stroke="#050f1b" stroke-width="2"/>
  <g class="rarueda">
   <circle r="28.4" fill="#eacb91" stroke="#fff5d5" stroke-width="2.5"/>
   <circle r="23" fill="#102c36"/>
   ${repite(6,i=>`<path d="M-5-26h10l-1 9-8-.1Z" transform="rotate(${i*60})" fill="#fff3cd"/>`)}
   <circle r="7" fill="#17383f" stroke="#678587" stroke-width="1.5"/>
   <circle cx="13.2" cy="22.6" r="2.6" fill="#d85331"/>
   ${repite(6,i=>`<path d="M-4-18h8" stroke="#d3a85d" stroke-width="2" transform="rotate(${i*60})"/>`)}
  </g></g>`
}
function casete(){
 return `<svg class="raarte" viewBox="0 0 456 254" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id="racar" x2="0" y2="1"><stop stop-color="#52737a"/><stop offset=".045" stop-color="#344e56"/><stop offset=".56" stop-color="#24414c"/><stop offset="1" stop-color="#142d39"/></linearGradient>
   <linearGradient id="ramar" x2=".15" y2="1"><stop stop-color="#22adb0"/><stop offset="1" stop-color="#0e5973"/></linearGradient>
   <linearGradient id="racielo" x2="0" y2="1"><stop stop-color="#ffebbc"/><stop offset=".45" stop-color="#ffbf74"/><stop offset="1" stop-color="#ed7851"/></linearGradient>
   <linearGradient id="raglass" x2=".58" y2="1"><stop stop-color="#ffffff" stop-opacity=".25"/><stop offset=".41" stop-color="#fff" stop-opacity=".014"/><stop offset=".45" stop-color="#e9f4f4" stop-opacity=".1"/><stop offset="1" stop-color="#76b2be" stop-opacity=".04"/></linearGradient>
   <pattern id="rastr" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .6h4" stroke="#80a1a1" opacity=".29"/><path d="M0 2.6h4" stroke="#060f18" opacity=".55"/></pattern>
   <pattern id="race" width="5.8" height="4.3" patternUnits="userSpaceOnUse"><rect width="5.8" height="4.3" fill="#fff1cd"/><rect x="1" y=".87" width="3.9" height="2.55" fill="#885241"/></pattern>
   <clipPath id="rapaisaje"><rect x="18" y="16" width="420" height="169" rx="16"/></clipPath>
   <clipPath id="ravidrio"><rect x="109" y="84" width="238" height="74" rx="37"/></clipPath>
   <g id="ratornillo"><circle r="6.8" fill="#6c8180"/><circle cy="-.9" r="6.6" fill="#09242c"/><circle r="3.8" fill="#9ea7a1"/><path d="M0-2.7v5.4m-2.7-2.7h5.4" stroke="#33434b" stroke-width="1.9" stroke-linecap="round"/></g>
   <g id="rapino">
    <path d="M-4 0Q-1-29-8-57l1-3Q0-48 1-40l6-18 2 1Q1-36 3 0z" fill="#6b3f36"/>
    <path d="M-30-54q-11-3-1-11 0-7 12-7 0-8 11-7 12-7 26 3 12 2 13 12 14 10 0 13-4 6-16 2-9 3-16-2-11 7-17 2-10 3-12-5Z" fill="#114550"/>
    <path d="M-34-62q3-11 15-10 2-8 11-7 12-7 26 3 12 2 13 12-10-6-21 1-14-6-18 0-12-5-26 1Z" fill="#226762"/>
   </g>
  </defs>
  <rect x="1" y="2" width="454" height="251" rx="20" fill="#081e2a"/>
  <rect x="5" y="4" width="446" height="243" rx="16" fill="url(#racar)" stroke="#719192" stroke-width="1.65"/>
  <rect x="11" y="10" width="434" height="231" rx="12" fill="url(#rastr)"/>
  <rect x="15" y="13" width="426" height="175" rx="17" fill="#fbe8bf" stroke="#142932" stroke-width="2"/>
  <g clip-path="url(#rapaisaje)">
   <rect x="18" y="16" width="420" height="169" fill="url(#racielo)"/>
   <circle class="rasol" cx="95" cy="87" r="41" fill="#fff2a1"/>
   <circle class="rasol" cx="95" cy="87" r="34" fill="#fffacc"/>
   <path class="rarayos" d="M87 31v-9m-19 18-4-10m-9 22-9-5m73-6 5-9m4 23 10-7m-4 22 10-4" fill="none" stroke="#fff4b8" stroke-linecap="round" stroke-width="3"/>
   <g class="raestrellas" fill="#fff6ca">
    <path d="m88 29 1.7 5.2 4.9 1.8-4.9 1.6L88 43l-1.6-5.4-5.2-1.6 5.2-1.8ZM338 59l1.5 4 4 1.5-4 1.5-1.5 4-1.6-4-4.1-1.5 4.1-1.5Z"/>
    <circle cx="107" cy="27" r="1.7"/><circle cx="128" cy="38" r="1.4"/>
    <circle cx="59" cy="38" r="1.35"/><circle cx="303" cy="24" r="1.73"/>
    <circle cx="349" cy="24" r="1.64"/><circle cx="403" cy="54" r="1.5"/>
   </g>
   <path fill="#fff1c6" d="M31 80q1-5 12-5 2-7 11-6 6-11 17-3c11-2 15 3 15 6q14 1 19 8Zm226-8q3-4 14-4c0-6 6-9 14-7 5-11 23-8 22 0q16 0 20 11Z"/>
   <path d="M18 115v-10l26-5 22 6 25-8 35 6 40-12 66 8 94 9 39-12 19 2 23-8 31 5v30Z" fill="#b46d60"/>
   <path d="M18 112 56 105 93 111l39-8 36 4 129 1 52 3 26-9 31 5 32-9v26H18Z" fill="#815463"/>
   <path d="M18 112h420v73H18Z" fill="url(#ramar)"/>
   <path d="M72 115h50m-28 4h33m-49 4h27m-51 8h43m-24 6h18m5 5h27m229-19h16m23 6h-33m16 8h11m-32 6h26m-27 4h14" fill="none" stroke="#ffd679" stroke-width="3" stroke-linecap="round"/>
   <path d="M69 118h21m18 5h17m-53 4h30m-25 16h14m14 4h17m232-20h19m11 5h-33" fill="none" stroke="#fff7cd" stroke-width="2.5" stroke-linecap="round"/>
   <path d="M239 185q60-25 123-27c-29-11 4-8 15-16l61-24v67Z" fill="#ffeecc"/>
   <path d="M287 185q57-20 99-26c-28-11-9-9 6-16l53-23v65Z" fill="#efb967"/>
   <g transform="translate(377 32) rotate(3)">
    <path d="M-13 112V30H8v82Z" fill="url(#race)"/>
    <path d="M8 112V29l10-4v88Z" fill="#d38955"/>
    <path d="M-13 30v82m11-80v80M8 31v81" stroke="#fff0ca" stroke-width="2"/>
    <path d="M-18 15H11V34H-18Z" fill="#fff4d6"/>
    <path d="M11 15l11-5v19l-11 5Z" fill="#de8651"/>
    <rect x="-19" y="14" width="30" height="2.5" fill="#b83d33"/>
    <path d="M-13 19h19v3h-19Zm0 10h19v2h-19Z" fill="#a5372d"/>
    <text x="-3.5" y="27.9" font-size="5.8" text-anchor="middle" fill="#323f42" font-family="Lilita, sans-serif">CAMPING</text>
    <path d="M3 13v-24" stroke="#713b38" stroke-width="1.6"/><path d="M3-10q10 3 19-1v9q-7 4-19 1Z" fill="#eb4d31"/>
    <path d="M3-8q9 3 19-1" stroke="#ffda58" stroke-width="2.7" fill="none"/>
   </g>
   <use href="#rapino" transform="translate(411 148) scale(.9)"/>
   <use href="#rapino" transform="translate(438 155) scale(1.11)"/>
   <use href="#rapino" transform="translate(374 155) scale(.44)"/>
   <path d="M350 168q22-17 41-21 14-7 50-8v14q-50-3-91 15Z" fill="#236451"/>
   <path d="M391 163l13-18 13 18Z" fill="#ffcf4f"/><path d="M404 145h14l13 17-14 1Z" fill="#ed6a3b"/><path d="M398 163l6-13 7 13Z" fill="#af422e"/>
   <path d="M17 133q66 10 123 52H17Z" fill="#eab06a"/>
   <use href="#rapino" transform="translate(63 159) scale(.81)"/>
   <use href="#rapino" transform="translate(25 161) scale(1.26)"/>
   <path d="M15 142q34-1 101 43H15Z" fill="#173e46"/>
   <path d="M17 136q35-2 83 36-49-25-83-24Z" fill="#376b4a"/>
   <g transform="translate(91 146) rotate(-8)">
    <path d="M0 0v30" stroke="#fff3da" stroke-width="2"/>
    <path d="M-21 0q20-22 42 0Z" fill="#ed543d"/>
    <path d="M-12 0q11-20 12-11 0 1-2 11Zm18 0Q5-7 1-11 7-9 14 0Z" fill="#fff5d5"/>
   </g>
   <path d="M326 33q6-4 12 3 1-8 10-8m-7 15q5-4 9 1 2-6 7-6M112 67q4-3 8 2 1-6 6-5" fill="none" stroke="#754549" stroke-width="2" stroke-linecap="round"/>
   <g transform="rotate(-3 228 46)">
    <text x="228" y="55" font-family="Lilita, sans-serif" font-size="31" text-anchor="middle" fill="#194957" stroke="#fff2cc" stroke-width="5.7" stroke-linejoin="round" paint-order="stroke">Verano de 2005</text>
    <path d="M153 64q61-7 133 1-66-2-125 2Z" fill="#d64c32"/>
   </g>
   <rect x="29" y="26" width="24" height="24" rx="4" fill="#184654"/>
   <text x="41" y="45" text-anchor="middle" font-family="Lilita, sans-serif" font-size="19" fill="#fff3ce">A</text>
   <path d="M19 177h418" stroke="#e66441" stroke-width="5"/>
   <path d="M19 181h418" stroke="#ffc650" stroke-width="6"/>
  </g>
  <rect x="103" y="78" width="250" height="86" rx="43" fill="#142a31" stroke="#fff0c8" stroke-width="3"/>
  <g clip-path="url(#ravidrio)">
   <rect x="107" y="84" width="242" height="74" fill="#628183"/>
   <path d="M140 85h178l-11 23H139Z" fill="#3c545b"/>
   <path d="M141 157Q205 150 308 157" stroke="#20252a" stroke-width="6" fill="none"/>
   ${bobina(146,0)}${bobina(310,1)}
   <path d="M114 87h147l-32 69h-128Z" fill="url(#raglass)"/>
   <path d="M247 159l32-78h-13l-32 78Zm-21 0 32-78h-4l-32 78Z" fill="#fff" opacity=".11"/>
   <g stroke="#fdf1ca" stroke-width="1.5" opacity=".87">
    ${repite(15,i=>`<path d="M${186+i*6} 86v${i%7===0?10:5}"/>`)}
   </g>
  </g>
  <rect x="108" y="83" width="240" height="76" rx="38" fill="none" stroke="#77989c" stroke-width="2"/>
  <g fill="#e9e9d2" font-family="Nunito,sans-serif" font-size="10" letter-spacing="1.7" text-anchor="middle">
   <text x="228" y="119">ESTÉREO</text>
   <path d="M205 126h46v2h-46zm41-3 7 4-7 4Z"/>

  </g>
  <path d="M87 245l14-44q1-4 6-4h242q5 0 6 4l14 44" fill="#122d3a" stroke="#0a222c" stroke-width="3"/>
  <path d="M91 245l13-40q1-4 6-4h236q5 0 6 4l13 40" fill="#304e56" stroke="#6b8583" stroke-width="1.5"/>
  <path d="M232 208h99l4 14H228Z" fill="#294750"/>
  <rect x="193" y="209" width="70" height="7" rx="2" fill="#152e38"/>
  <rect x="193" y="209" width="70" height="8" fill="url(#rastr)"/>
  <g fill="#081f29" stroke="#7d9791" stroke-width="1.3">
   <circle cx="135" cy="230" r="8"/><circle cx="321" cy="230" r="8"/>
   <rect x="167" y="223" width="13" height="10" rx="2"/><rect x="276" y="223" width="13" height="10" rx="2"/>
  </g>
  <text x="228" y="173" text-anchor="middle" font-family="Nunito,sans-serif" font-size="8.6" font-weight="800" letter-spacing="2.4" fill="#fff5cc">VILADECANS</text>
  <use href="#ratornillo" x="17" y="17"/><use href="#ratornillo" x="439" y="17"/>
  <use href="#ratornillo" x="17" y="234"/><use href="#ratornillo" x="439" y="234"/><use href="#ratornillo" x="228" y="223"/>
 </svg>`
}

const canales=[['musica','Música'],['ambiente','Ambiente'],['efectos','Efectos'],['voces','Voces']]
const luz='<span class="raluz" aria-hidden="true"></span>'
const medidor='<span class="rametro" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
function panel(temas){
 const total=temas.reduce((s,t)=>s+(+t.duracion||0),0)
 return `<div id="radioballena" data-tab="temas">
  <header class="racabeza">
   ${marca}
   <div class="ralogo"><h2 id="ranombre" tabindex="-1">Radio <span>Ballena</span></h2>
   <div class="racredito">Música original · La Ballena Alegre</div></div>
   <div class="rarejilla" aria-hidden="true"></div>
   <button type="button" class="ramaster" aria-pressed="false" aria-label="Sonido general">
    ${icono('sonido')}${icono('silencio')}<span>Sonido</span>${luz}
   </button>
  </header>
  <div class="racuerpo">
   <section class="radeck" aria-label="Reproductor">
    <div class="rabandeja">
     <i aria-hidden="true"></i>${casete()}<i aria-hidden="true"></i>
    </div>
    <div class="rapantalla">
     <div class="rapista">
      <div class="ranum" aria-hidden="true">01</div>
      <div class="raficha">
       <div class="ratema"></div>
       <div class="radetalles"></div>
      </div>
     </div>
     <div class="rainstrumentos" title="Instrumentación"></div>
     <div class="ratiempo"><span class="rainicio">0:00</span>
      <input class="raavance" type="range" min="0" max="1" value="0" step="1" aria-label="Posición en el tema">
      <span class="rafin">0:00</span>
     </div>
    </div>
    <div class="ratransporte">
     <div class="rateclas">
      <button type="button" data-accion="anterior" aria-label="Tema anterior" title="Tema anterior">${icono('anterior')}</button>
      <button type="button" data-accion="tocar" aria-label="Reproducir">${icono('tocar')}${icono('pausa')}</button>
      <button type="button" data-accion="siguiente" aria-label="Tema siguiente" title="Tema siguiente">${icono('siguiente')}</button>
     </div>
     <button type="button" class="razona" aria-label="Elegir la música según la zona del camping" aria-pressed="false">
      ${icono('zona')}<span>Según la zona</span>${luz}
     </button>
    </div>
   </section>
   <div class="rapestanas" aria-label="Panel de sonido">
    <button type="button" data-tab="temas" aria-controls="raprograma" aria-pressed="true">${icono('cinta')}Temas · ${temas.length}</button>
    <button type="button" data-tab="efectos" aria-controls="raprograma" aria-pressed="false">Efectos</button>
    <button type="button" data-tab="mezcla" aria-controls="ramezcla" aria-pressed="false">${icono('mezcla')}Mezcla</button>
   </div>
   <section class="rahoja" id="raprograma" aria-label="Lista de temas">
    <div class="ratitular">
     <div class="raswitch"><button type="button" data-modo="temas" aria-pressed="true">${icono('cinta')}La cinta</button><button type="button" data-modo="efectos" aria-pressed="false">Efectos</button></div>
     <span>${temas.length} ${temas.length===1?'tema':'temas'} · ${tiempo(total)}</span>
    </div>
    <ol class="racanciones">
     ${temas.map((t,i)=>`<li><button type="button" data-indice="${i}" title="${seguro([t.titulo,t.lugar,t.instrumentos].filter(Boolean).join(' · '))}">
      <span class="raorden"><span>${dos(i+1)}</span>${medidor}</span>
      <span class="ratitulo">${seguro(t.titulo)}</span><span class="ralargo">${tiempo(t.duracion)}</span>
     </button></li>`).join('')}
    </ol>
    <div class="ramuestras" hidden>${instrumento}
      ${Object.entries(catalogoSonoro).map(([nombre,archivos])=>`<section class="rasonidos"><h4>${seguro(nombre)}</h4><div>${archivos.map(([id,n,d])=>`<button type="button" data-fx="${id}" data-d="${d}" title="Escuchar · ${seguro(n)}"><i aria-hidden="true"></i>${seguro(n)}</button>`).join('')}</div></section>`).join('')}
    </div>
   </section>
   <section class="ramezcla" id="ramezcla" aria-label="Mesa de mezcla">
    ${canales.map(([id,nombre])=>`<label class="racanal">
     <span class="ranivel">${icono(id)}<span>${nombre}</span><span class="ravalor" aria-hidden="true"></span></span>
     <input class="rafader" aria-label="Volumen de ${nombre.toLowerCase()}" data-canal="${id}" type="range" min="0" max="100" step="1">
    </label>`).join('')}
   </section>
  </div>
  <div class="raestado" role="status" aria-live="polite" aria-atomic="true"></div>
 </div>`
}

export function abrirRadio({audio,temas,sheet,cerrar,externo=false}){
 sheet('radio',panel(temas),true)
 const raiz=document.getElementById('radioballena'),modal=raiz.closest('#sheet')
 const buscar=s=>raiz.querySelector(s)
 const botones=Array.from(raiz.querySelectorAll('[data-indice]'))
 const encabezado=buscar("#ranombre")
 const pestanas=Array.from(raiz.querySelectorAll('button[data-tab]'))
 const faders=Array.from(raiz.querySelectorAll('[data-canal]'))
 const piezas=raiz.querySelectorAll('.racinta'),ruedas=raiz.querySelectorAll('.rarueda')
 const tocar=buscar('[data-accion="tocar"]'),auto=buscar('.razona'),sonido=buscar('.ramaster')
 if(externo){
  auto.innerHTML=icono('repetir')+'<span>Repetir</span>'+luz
  auto.setAttribute('aria-label','Repetir el tema actual')
 }
 const avance=buscar('.raavance'),tiempoActual=buscar('.rainicio'),duracion=buscar('.rafin')
 const numero=buscar('.ranum'),titulo=buscar('.ratema'),datos=buscar('.radetalles')
 const instrumentos=buscar('.rainstrumentos'),estado=buscar('.raestado'),lista=buscar('.racanciones')
 const reducido=window.matchMedia('(prefers-reduced-motion: reduce)')
 const anteriores=['role','aria-modal','aria-labelledby'].map(k=>[k,modal.getAttribute(k)])
 const controlador=new AbortController()
 const al=(e,k,f)=>e.addEventListener(k,f,{signal:controlador.signal})
 modal.classList.add('radioabierta')
 modal.setAttribute('role','dialog')
 modal.setAttribute('aria-modal','true')
 modal.setAttribute('aria-labelledby','ranombre')
 let raf,indice=-1,anterior='',ultimo=-1,arrastre=false,limpio=false
 let dur=0,progreso=0,giroA=0,giroB=0,posPrev=0
 const num=valor=>Math.min(1,Math.max(0,+valor||0))
 const rotar=(e,angulo)=>e.setAttribute('transform','rotate('+angulo.toFixed(2)+')')
 function posicion(seg,forzar=false){
  const pos=Math.max(0,Math.min(+seg||0,dur)),fraccion=num(pos/dur)
  const t=tiempo(pos)
  if(tiempoActual.textContent!==t||forzar){
   tiempoActual.textContent=t
   avance.setAttribute('aria-valuetext',t+' de '+tiempo(dur))
  }
  if(!arrastre)avance.value=String(Math.round(pos))
  if(forzar||Math.abs(fraccion-progreso)>.0009){
   avance.style.setProperty('--pos',(fraccion*100)+'%')
   piezas[0].setAttribute('r',Math.sqrt(54**2-fraccion*1728).toFixed(2))
   piezas[1].setAttribute('r',Math.sqrt(36**2+fraccion*1728).toFixed(2))
   progreso=fraccion
  }
  // Ambas bobinas mueven la misma longitud de cinta. La más llena gira
  // más lentamente. También siguen el cabezal al buscar otro compás.
  if(!reducido.matches&&pos!==posPrev&&(arrastre||raiz.classList.contains('rasuena'))){
   giroA=(giroA+(pos-posPrev)*132/(1-.33*fraccion))%360
   giroB=(giroB+(pos-posPrev)*132/(.67+.33*fraccion))%360
   rotar(ruedas[0],giroA);rotar(ruedas[1],giroB)
  }
  posPrev=pos
 }
 function verSeleccion(){
  const actual=botones[indice]
  if(!actual||!lista.clientHeight)return
  const tope=actual.offsetTop
  if(tope<lista.scrollTop)lista.scrollTop=tope
  else if(tope+actual.offsetHeight>lista.scrollTop+lista.clientHeight)
   lista.scrollTop=tope+actual.offsetHeight-lista.clientHeight
 }
 // Ajustar la altura de cada fila al espacio real, también al girar el móvil.
 function medir(){
  const alto=lista.clientHeight
  if(!alto)return
  const compacto=pestanas[0].offsetWidth>0
  const filas=compacto?Math.max(1,Math.floor(alto/(alto<123?38:42))):Math.max(1,Math.min(temas.length,Math.floor(alto/30)))
  lista.style.setProperty('--fila',Math.floor(alto/filas*10)/10+'px')
  verSeleccion()
 }
 const observador=typeof ResizeObserver==='function'?new ResizeObserver(medir):null
 observador?.observe(lista)
 function actualizar(forzar=false){
  if(limpio)return
  const s=audio.estado(),i=temas.findIndex(t=>t.id===s.id)
  const tema=temas[Math.max(i,0)]
  const sonando=!!(s.activo&&s.sonando&&i>=0&&!s.cargando)
  const clave=[i,sonando,s.auto,s.cargando,s.activo].join('|')
  if(forzar||clave!==anterior){
   const cambio=i!==indice
   anterior=clave
   if(cambio){
    arrastre=false;posPrev=+s.posicion||0
    if(indice>=0)botones[indice].removeAttribute('aria-current')
    indice=i
    if(i>=0)botones[i].setAttribute('aria-current','true')
    verSeleccion()
   }
   raiz.classList.toggle('rasuena',sonando)
   raiz.classList.toggle('racargando',!!s.cargando)
   raiz.classList.toggle('ramudo',!s.activo)
   auto.setAttribute('aria-pressed',String(!!s.auto))
   auto.title=externo?(s.auto?'Continuar con la lista':'Repetir el tema'):s.auto?'Fijar este tema':'Cambiar de tema al recorrer el camping'
   sonido.setAttribute('aria-pressed',String(!!s.activo))
   sonido.title=s.activo?'Silenciar':'Activar el sonido'
   sonido.querySelector('span').textContent=s.activo?'Sonido':'Silencio'
   tocar.title=sonando?'Pausar':'Reproducir'
   tocar.setAttribute('aria-label',tocar.title)
   tocar.disabled=!!s.cargando||!tema
   dur=Number(tema?.duracion)||0
   duracion.textContent=tiempo(dur)
   avance.max=String(Math.max(1,Math.ceil(dur)))
   avance.disabled=i<0||!dur
   let linea=[tema?.lugar,tema?.bpm&&bpm.format(tema.bpm)+' BPM',tema?.compas].filter(Boolean).join(' · ')
   const aviso=s.cargando?'Cargando…':!s.activo?'Sonido desactivado':i<0?'Elige un tema':sonando?'Sonando':'En pausa'
   numero.textContent=tema?dos(Math.max(0,i)+1):'–'
   titulo.textContent=tema?.titulo||'Radio Ballena'
   datos.textContent=s.cargando||!s.activo||i<0?aviso:linea
   instrumentos.textContent=tema?.instrumentos||linea
   instrumentos.title=instrumentos.textContent
   raiz.dataset.ambiente=tema?.id||''
   const frase=[aviso,tema?.titulo,linea,s.auto?(externo?'Repetir':'Según la zona'):''].filter(Boolean).join('. ')
   if(estado.textContent!==frase)estado.textContent=frase
   forzar=true
  }
  if(!arrastre)posicion(i<0?0:s.posicion,forzar)
  for(const f of faders){
   const v=Math.round(num(s[f.dataset.canal])*100)
   if(forzar||+f.value!==v)ajustar(f,v)
  }
 }
 function ajustar(f,v){
  f.value=String(v)
  f.style.setProperty('--pos',v+'%')
  f.setAttribute('aria-valuetext',v+' por ciento')
  f.previousElementSibling.lastElementChild.textContent=v+' %'
 }
 function elegir(n){
  if(!temas.length)return
  const t=temas[(n+temas.length)%temas.length]
  audio.tocar(t.id);actualizar(true)
 }
 for(const b of botones)al(b,'click',()=>elegir(+b.dataset.indice))
 al(buscar('[data-accion="anterior"]'),'click',()=>elegir(indice<0?-1:indice-1))
 al(buscar('[data-accion="siguiente"]'),'click',()=>elegir(indice+1))
 al(tocar,'click',()=>{
  if(indice<0)elegir(0)
  else{audio.pausa();actualizar(true)}
 })
 al(sonido,'click',()=>{audio.interruptor();actualizar(true)})
 al(auto,'click',()=>{
  if(!externo&&audio.estado().auto)elegir(Math.max(0,indice))
  else{audio.automatico();actualizar(true)}
 })
 for(const f of faders)al(f,'input',()=>{
  const v=+f.value
  ajustar(f,v);audio.nivel(f.dataset.canal,v/100)
 })
 al(avance,'input',()=>{arrastre=true;posicion(+avance.value,true)})
 al(avance,'change',()=>{
  arrastre=false
  if(!avance.disabled)audio.buscar(Math.min(dur,+avance.value))
  actualizar(true)
 })
 al(avance,'pointercancel',()=>{arrastre=false;actualizar(true)})
 al(avance,'blur',()=>{arrastre=false})
 const limpiarNotas=tocarMelodia(raiz,audio,al)
 const modos=Array.from(raiz.querySelectorAll('[data-modo]')),banco=buscar('.ramuestras')
 const duracionTotal=buscar('.ratitular>span'),original=duracionTotal.textContent
 const ejemplos=Array.from(banco.querySelectorAll('[data-fx]'))
 function panelLista(tab){
  if(tab!=='efectos')limpiarNotas()
  raiz.dataset.tab=tab
  for(const q of pestanas)q.setAttribute('aria-pressed',String(q.dataset.tab===tab))
  if(tab==='mezcla')return
  for(const q of modos)q.setAttribute('aria-pressed',String(q.dataset.modo===tab))
  const fx=tab==='efectos'
  duracionTotal.textContent=fx?ejemplos.length+' sonidos':original
  lista.hidden=fx;banco.hidden=!fx
  if(!fx)medir()
 }
 for(const b of pestanas)al(b,'click',()=>panelLista(b.dataset.tab))
 for(const b of modos)al(b,'click',()=>panelLista(b.dataset.modo))
 for(const b of ejemplos)al(b,'click',()=>{
   audio.escuchar(b.dataset.fx)
   b.getAnimations().forEach(x=>x.cancel())
   b.animate([{backgroundColor:'#ffca50'},{backgroundColor:'#ffe5a0',offset:.84},{backgroundColor:'#f4eac4'}],{duration:Math.max(300,+b.dataset.d*1000)})
 })
 al(modal,'keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(externo&&e.key===' '&&!e.target.matches('button,input')){e.preventDefault();e.stopPropagation();if(!e.repeat)tocar.click();return}
  if(externo)return
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation()
   if(!e.repeat)cerrar()
   return
  }
  if(e.key==='Tab'){
   const orden=Array.from(modal.querySelectorAll('button:not(:disabled),input:not(:disabled)')).filter(b=>b.getClientRects().length)
   const primero=orden[0],final=orden.at(-1)
   if((e.target===encabezado&&e.shiftKey)||(e.target===primero&&e.shiftKey)||(e.target===final&&!e.shiftKey)){
    e.preventDefault();(e.shiftKey?final:primero)?.focus()
   }
  }
  // Evitar que las teclas de los deslizadores activen controles del personaje.
  if(e.key===' '||e.key==='Enter'||e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End')e.stopPropagation()
 })
 function tick(ms){
  if(limpio)return
  if(ms-ultimo>=(raiz.classList.contains('rasuena')&&!reducido.matches?32:150)){
   actualizar();ultimo=ms
  }
  raf=requestAnimationFrame(tick)
 }
 actualizar(true)
 medir()
 encabezado.focus({preventScroll:true})
 raf=requestAnimationFrame(tick)
 return ()=>{
  if(limpio)return
  limpiarNotas();audio.detenerNotas();limpio=true;cancelAnimationFrame(raf);controlador.abort();observador?.disconnect()
  modal.classList.remove('radioabierta')
  for(const [k,v] of anteriores){if(v===null)modal.removeAttribute(k);else modal.setAttribute(k,v)}
 }
}
