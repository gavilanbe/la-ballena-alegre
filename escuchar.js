import {crearSonido} from './sonido.js'
import {abrirRadio} from './radio.js'
import temas from './temas.json'

const clave='radio-ballena-v1'
const prefs={sound:true,mezcla:{musica:.8, ambiente:0,efectos:.82}}
try{const nivel=JSON.parse(localStorage.getItem(clave));if(nivel)Object.assign(prefs.mezcla,nivel)}catch{}
const guardar=()=>{try{localStorage.setItem(clave,JSON.stringify(prefs.mezcla))}catch{}}
const audio=crearSonido(prefs,guardar,()=>{},true)
abrirRadio({audio,temas,externo:true,sheet:(_,html)=>document.getElementById('content').innerHTML=html})
const panel=document.getElementById('sheet')
panel.setAttribute('role','region');panel.removeAttribute('aria-modal')
const puntos={torre:[184.6,135],n5:[248.86,246.97],pinar:[93,262],parques:[220.95,393.3],agua:[298.1,439.8],levante:[577.3,338],verbena:[225.3,403.9],mar:[347,534],tarde:[355,520]}
let antes=''
setInterval(()=>{
 if(document.hidden)return
 const {id,ambiente}=audio.estado()
 if(id!==antes){
  document.body.dataset.escena=id
  antes=id
 }
 if(ambiente<=0)return
 const [x,z]=puntos[id]
 audio.update(performance.now()/1000,.119,{x,z,y:.09,tarde:id==='tarde'?1:0,yaw:.14,speed:0,grounded:true})
},119)
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 if(e.code==='KeyB')audio.interruptor()
 if(e.key===' '&&!e.target.matches('button,input')){e.preventDefault();audio.pausa()}
})
