export const $=id=>document.getElementById(id)
export const tasks=[
 [19,'La torre','tower','Mira la torre de cerca y rodea su fachada.'],
 [2,'Recepción','bell','Toca la campanilla en el mostrador.'],
 [20,'La N5','flag','Desde la fuente busca la flecha azul junto al camino de tierra.'],
 [4,'Entre pinos','pine','Busca la piña que ha caído junto a las parcelas.'],
 [23,'En la plaza','slide','Sube a un juego del parque del escenario.'],
 [22,'La verbena','music','Sube por un lateral y baila en la tarima.'],
 [31,'Al agua','drop','Date un chapuzón en la piscina grande.'],
 [21,'Sin arena','sun','Usa las duchas blancas de poniente.'],
 [32,'Una concha','shell','Recoge la concha cerca de la orilla.'],
 [29,'En levante','swing','Móntate en un juego junto al bar.'],
 [11,'El aperitivo','cup','Pide un refresco en la barra verde.'],
 [12,'¡Gol!','ball','Lanza el balón a portería en el campo del norte.']
]
export const isTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
export const format=n=>('0'+n).slice(-2)
export function link(url,txt){return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+txt+'</a>'}
