const icons={
 habla:'M4 17a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H11l-6 4v-4zM7 10h.2M12 10h.2M17 10h.2',
 shirt:'M9 3 3 6 1 11l4 2 1-2v10h12V11l1 2 4-2-2-5-6-3a3 3 0 0 1-6 0Z',
 enter:'M11 3h9v18h-9M3 12h12m-5-5 5 5-5 5',leave:'M13 3H4v18h9m-4-9h12m-5-5 5 5-5 5',
 stairs:'M3 20h6v-5h5v-5h6V4M3 11l7-7m0 5V4H5',
 down:'M3 4v6h6v5h5v5h7M13 4l7 7m0-5v5h-5',
 star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',

 x:'M6 6l12 12M6 18 18 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 play:'M5 3l15 9L5 21Z',north:'M4 20 12 4l8 16-8-4Z',jump:'M4 13l8-8 8 8M12 6v14',
 menu:'M4 6h16M4 12h16M4 18h16',vol:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 010 8M18 5a10 10 0 010 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5M21 10l-5 5',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 sunset:'M2 17h20M6 21h12M6 14a6 6 0 0112 0M12 2v2M3 6l2 2m16-2-2 2',
 cam:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 11-8 0 4 4 0 018 0Z',
 photos:'M7 3h14v14H7zM3 7v14h14M8 13l4-4 3 3 2-2 3 3M17 6.5h.2',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15',
 bell:'M2 18h20M4 15a8 8 0 0116 0ZM12 7V4M10 4h4',
 pine:'M12 2l6 8h-3l5 7H4l5-7H6ZM12 17v5',
 music:'M9 17V6l11-3v13M9 17a3 3 0 11-6 0 3 3 0 016 0Zm11-1a3 3 0 11-6 0 3 3 0 016 0Z',
 flag:'M5 22V3h14l-3 5 3 5H5',
 tower:'M8 21V7h8v14M6 21h12M6 3h12v4H6zM11 10h2m-2 4h2',
 shell:'M9 20C-5 10 5 6 7 6q0-3 5-3t5 3c4 0 11 5-2 14ZM7 6l4 14m6-14-4 14',
 swing:'M2 21 6 3h12l4 18M9 3v13h6V3M7 16h10',
 drop:'M12 2C10 6 5 10 5 14a7 7 0 0014 0c0-4-5-8-7-12ZM9 14q0 3 3 3',
 ball:'M22 12a10 10 0 11-20 0 10 10 0 0120 0ZM8 10l4-3 4 3-1.5 5h-5ZM12 7V3M8 10 3 9m18 0-5 1m-6 5-3 5m7-5 4 5',
 cup:'M4 9h14l-2 11H6zM9 9l2-6h5M18 10c6-1 5 6 0 6',
 slide:'M3 19V5h6c4 1 4 12 12 12M6 5v14M3 11h3M3 15h3M10 12q5 10 11 9',
 meal:'M3 3v5c0 3 6 3 6 0V3M6 3v18M20 21V3c-3 1-5 5-5 11h5',
 pin:'M12 22S4 14 4 10a8 8 0 0116 0c0 4-8 12-8 12ZM15 10a3 3 0 11-6 0 3 3 0 016 0Z'
}
export const $=id=>document.getElementById(id)
export function icon(name){
 return '<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','north'].includes(name)?'currentColor':'none')+'" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[name]||icons.pin)+'"/></svg>'
}
export function drawIcons(){
 for(let n of document.querySelectorAll('i[data-icon]')){n.innerHTML=icon(n.dataset.icon);let b=n.closest('button');if(b?.title)b.setAttribute('aria-label',b.title)}
}
export const tasks=[
 [19,'La torre','tower','Mira la torre de cerca y rodea su fachada.'],
 [2,'Recepción','bell','Toca la campanilla en el mostrador.'],
 [20,'La N5','flag','Desde la fuente busca la flecha azul junto al camino de tierra.'],
 [4,'Entre pinos','pine','Busca la piña que ha caído junto a las parcelas.'],
 [23,'En la plaza','slide','Sube a un juego del parque del escenario.'],
 [22,'La verbena','music','Sube por un lateral y baila en la tarima.'],
 [31,'Al agua','drop','Ponte el bañador con la camiseta o pulsa T.'],
 [21,'Sin arena','sun','Usa las duchas blancas de poniente.'],
 [32,'Una concha','shell','Recoge la concha cerca de la orilla.'],
 [29,'En levante','swing','Móntate en un juego junto al bar.'],
 [11,'El aperitivo','cup','Pide un refresco en la barra verde.'],
 [12,'¡Gol!','ball','Lanza el balón a portería en el campo del norte.']
]
export const isTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
export const format=n=>('0'+n).slice(-2)
export function link(url,txt){return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+txt+'</a>'}
