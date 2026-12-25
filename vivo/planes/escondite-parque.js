// El escondite de Pau, en el parque infantil. El juego está en vivo/escondite/; esto es lo que lo presenta.
import {planEscondite,tapada} from '../escondite/juego.js'
import {PARQUE} from '../escondite/parque.js'
import {busto,monigote} from '../monigotes.js'
export default planEscondite(PARQUE,{
 id:'esconditeParque',titulo:'Murciélagos y farolas',de:0,donde:'El parque infantil',semilla:67,
 puesto:{rumbo:1.65},llama:'¡Eh! ¿Te apuntas?',
 pide:[{t:'¿Jugamos al escondite en el parque?',g:'botes'},{t:'Paras tú. ¡La farola es casa!',g:'cuentaOjos',dur:1.6}],otra:[{t:'¿Otra? ¡Esta vez no me ves!',g:'botes'}],
 recuerda:'¡La farola es casa!',
 icono:tapada(0),
 paso:(d,i)=>i<5?busto(PARQUE.gente[i],'risa')(d):busto('yo','risa')(d),
 dibujo:d=>{
  d.cera('M0 0H320V240H0Z','#dff0f8',{base:.9});d.forma('M0 150Q160 138 320 152V240H0Z','#edd3a0');d.forma('M0 118Q80 108 160 116Q240 106 320 116V150H0Z','#6fae4a')
  d.linea('M214 60V206',{g:7,c:'#7f8a90'});d.forma('M200 44H228L222 60H206Z','#fff0c4')
  d.forma('M20 92L112 176L140 176L140 190L106 190L20 110Z','#3f8fd0');d.linea('M34 116V200M54 134V200',{g:5,c:'#a8582f'});d.forma('M58 112Q54 98 66 96L82 100Q90 106 86 114L68 120Z','#ef5a43')
  // Ferran, detrás de la farola; y un murciélago que se ríe.
  monigote(d,21,{x:214,y:214,h:150,cara:'cerrada',mi:[-14,-28],md:[14,-28]});d.linea('M214 60V206',{g:7,c:'#7f8a90'})
  d.linea('M256 40H318',{g:5,c:'#e63d36'});d.en(286,44,1,d=>d.linea('M0 0V2',{g:1}));monigote(d,'yo',{x:150,y:222,h:104,cara:'risa',mi:[-26,-70],md:[26,-70]});monigote(d,4,{x:284,y:216,h:88,cara:'risa',mi:[-22,-76],md:[22,-60]})},
 musica:{aire:'swing',ritmo:150,acordes:'C Am Dm G7',timbre:'marimba',melodia:'G4 .5, C5 .5, E5 .5, G5 .5, E5 .5, C5 .5, A4 1, D5 .5, F5 .5, A5 .5, F5 .5, D5 .5, B4 .5, C5 1.5'}
})
