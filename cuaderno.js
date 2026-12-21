import {$} from './ui.js'

// El matasellos de las postales de Anahí
export const matasellos=`<svg class="matasellos" viewBox="0 0 142 84" aria-hidden="true">
 <g stroke="currentColor" fill="none" stroke-width="2"><circle cx="44" cy="42" r="37"/><circle cx="44" cy="42" r="32" stroke-width="1"/><path d="M12 32h64M12 53h64m6-24q12-9 27-1t29-1M82 40q12-9 27-1t29-1M82 51q12-9 27-1t29-1"/></g>
 <g fill="currentColor" text-anchor="middle"><text x="44" y="47" font-family="Rotulo" font-weight="800" font-size="12">JUL 05</text><text x="44" y="27" font-family="Rotulo" font-weight="900" font-size="15">N5</text><text x="44" y="66" font-family="Rotulo" font-weight="900" font-size="11">★</text></g></svg>`
export function cuaderno(){
 const el=$('content')
 $('sheet').setAttribute('aria-label',el.querySelector('h2')?.textContent||'La Ballena Alegre')
}

export function familiar(prefs,key){
 const k=Object.keys(prefs.teclas||{}).find(i=>prefs.teclas[i]===key)||key
 return k.replace('Key','').replace('Space','Espacio').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowRight','→').replace('ArrowLeft','←')
}
