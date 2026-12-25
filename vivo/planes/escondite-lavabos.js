// El escondite de Iris, en los lavabos y la lavandería de la plaza. El juego está en vivo/escondite/; esto es lo que lo presenta.
import {planEscondite,tapada} from '../escondite/juego.js'
import {LAVABOS} from '../escondite/lavabos.js'
import {busto,monigote} from '../monigotes.js'
export default planEscondite(LAVABOS,{
 id:'esconditeLavabos',titulo:'¡Ocupado!',de:4,donde:'Los lavabos de la plaza',semilla:61,
 puesto:{rumbo:-2.3},llama:'¡Eh, ven! ¡Faltas tú!',
 pide:[{t:'¿Jugamos al escondite en los lavabos?',g:'botes'},{t:'Paras tú. ¡Y luego cambiamos!',g:'cuentaOjos',dur:1.6}],otra:[{t:'¿Otra? ¡Me sé un sitio nuevo!',g:'botes'}],
 recuerda:'¡La pared de la tiza es casa!',
 icono:tapada(4),
 paso:(d,i)=>i<5?busto(LAVABOS.gente[i],'risa')(d):busto('yo','risa')(d),
 dibujo:d=>{
  d.cera('M0 0H320V150H0Z','#f4efe2',{base:.9});for(let i=0;i<9;i++)d.linea(`M${i*40} 0V84`,{g:1,c:'#b9b3a4',a:.6});for(let i=0;i<3;i++)d.linea(`M0 ${20+i*28}H320`,{g:1,c:'#b9b3a4',a:.6})
  d.forma('M0 148H320V240H0Z','#dcc7a0');d.forma('M22 26H112V178H22Z','#f0dd92');for(let i=1;i<5;i++)d.linea(`M${22+i*18} 28V176`,{g:1,c:'#b39b52',a:.6});d.ovalo(100,104,4,4,'#cc4433')
  d.forma('M44 196Q44 186 56 186L66 188Q70 196 66 200L44 200Z','#e36a50');d.forma('M74 198Q74 188 86 188L96 190Q100 198 96 202L74 202Z','#e36a50')
  monigote(d,'yo',{x:160,y:214,h:112,cara:'risa',mi:[-30,-62],md:[10,-60]});d.forma('M206 60H312V176H206Z','#fbf6ea');for(let i=0;i<6;i++)d.raya(`M${216+i*18} 62V174`,'#7fb2cf',{g:5,a:.6});d.linea('M190 58Q256 66 320 56',{g:2})
  for(const x of [212,258,304])d.forma(`M${x} 50h6v16h-6Z`,'#e36a50');monigote(d,4,{x:262,y:204,h:92,cara:'risa',mi:[-24,-76],md:[24,-76]})},
 musica:{aire:'swing',ritmo:142,acordes:'F Dm Gm C7',timbre:'marimba',melodia:'C5 .5, F5 .5, A5 .5, F5 .5, D5 .5, F5 .5, A5 1, Bb5 .5, A5 .5, G5 .5, F5 .5, E5 .5, G5 .5, F5 1.5'}
})
