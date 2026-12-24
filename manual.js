import {picto} from './pictos.js'
import {familiar} from './cuaderno.js'

// Los mandos, de un vistazo: dibujo, acción y tecla. Si alguien cambia sus
// teclas, aquí salen las suyas.
const teclado=[
 ['caminar','A pie',[['caminar','Andar',['KeyW','KeyA','KeyS','KeyD']],['rayo','Correr',['Mayús']],['saltar','Saltar',['Space']],['planear','Planear',['Space'],1],['pierna','Arrastrar el pie',['KeyX'],1],['usar','Usar',['KeyE']],['lista','Elegir',['KeyZ']],['saludar','Saludar',['H']],['piscina','Bañador',['T']]]],
 ['bici','En bici',[['bici','Subir y bajar',['KeyR']],['arriba','Pedalear',['KeyW']],['abajo','Frenar',['KeyS']],['flecha','Girar',['KeyA','KeyD']],['rayo','Impulso',['Mayús']],['saltar','Saltar',['Space']],['freno','Derrapar',['KeyX'],1],['pierna','Piernas al aire',['Space','KeyX']],['campana','Timbre',['H']]]],
 ['mirar','Mirar',[['mirar','Girar',['←','→']],['centrar','Centrar',['KeyY']],['buscar','Acercar',['Rueda']],['gente','Primera persona',['V']],['camara','Postal',['C']],['atardecer','Luz',['L']],['sonido','Sonido',['B']]]],
 ['cartel','Abrir',[['cartel','Menú',['Esc']],['libreta','Cuaderno',['Tab']],['plano','Plano',['KeyM']],['cinta','La cinta',['KeyJ']],['info','Este sitio',['I']],['radio','Radio',['N']],['fotos','Comparar',['F']],['panel','Paseo limpio',['U']]]]
]
const tactil=[
 ['caminar','A pie',[['caminar','Andar',['Mando']],['rayo','Correr',['Al borde']],['mirar','Mirar',['Arrastra']],['centrar','Centrar',['Toca el mando']],['saltar','Saltar',['Botón']],['planear','Planear',['Botón'],1],['pierna','Arrastrar el pie',['Botón'],1],['usar','Usar',['Placa']]]],
 ['bici','En bici',[['bici','Subir y bajar',['Placa']],['arriba','Pedalear',['Mando']],['rayo','Impulso',['Al borde']],['saltar','Saltar',['Botón']],['freno','Derrapar',['Stop'],1],['pierna','Piernas al aire',['Botón','Stop']],['campana','Timbre',['Campana']]]],
 ['cartel','Abrir',[['cartel','Menú',['Arriba']],['plano','Plano',['Minimapa']],['info','Este sitio',['Nombre']],['camara','Postal',['Arriba']]]]
]
export function manual(prefs,movil){
 const tecla=k=>/^(Key|Space)/.test(k)?familiar(prefs,k):k
 return `<div class="manual">${(movil?tactil:teclado).map(([p,titulo,filas])=>`<section><h3><i>${picto(p)}</i>${titulo}</h3>${filas.map(([d,n,k,largo])=>`<p><i>${picto(d)}</i><span>${n}</span>${largo?'<em>mantén</em>':''}${k.map(c=>'<kbd>'+tecla(c)+'</kbd>').join('')}</p>`).join('')}</section>`).join('')}</div>`
}
