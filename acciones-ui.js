import {Vector3} from 'three'
import {$} from './ui.js'
import {floorAt,boom} from './fisica.js'
import {cabeOtro} from './trago.js'
import {cabePompa} from './lavado.js'
import {cabeCantar} from './remojo.js'
import {cabeBarco} from './barquito.js'
import {ilustrarAccion,huecosHUD} from './hud.js'
const indicador=new Vector3(),desde=new Vector3()
const botones=[]
// Placas clavadas en cada cosa que se puede usar. La punta del poste marca el sitio.
export function etiquetas(camera,p,acciones,near,act,t){
 const usados=[]
 let i=0
 if(acciones.length)camera.updateMatrixWorld()
 if(acciones.some(e=>e.historia))acciones=acciones.slice().sort((a,b)=>Number(!!b.historia)-Number(!!a.historia))
 const huecos=acciones.length?huecosHUD(t):[]
 for(const e of acciones){
  if(!e.pin)continue
  if(i>=4)break
  indicador.set(e.x,floorAt(e.x,e.z)+(e.altura??1.19),e.z)
  if(e.type==='ladder')indicador.y=1.16
  const tope=indicador.y
  indicador.project(camera)
  if(indicador.z>1||indicador.z<0||Math.abs(indicador.x)>.913||indicador.y<-.53||indicador.y>.73)continue
  const x=Math.round(innerWidth*(indicador.x+1)/2),y=Math.round(innerHeight*(1-indicador.y)/2)
  if(Math.abs(x-innerWidth/2)<Math.min(94,innerHeight*.115)&&Math.abs(y-innerHeight/2)<innerHeight*.221)continue
  if(usados.some(o=>Math.abs(o.x-x)<50&&Math.abs(o.y-y)<52))continue
  if(huecos.some(([l,a,r,b])=>x>l-24&&x<r+24&&y>a-6&&y<b+52))continue
  if(e.type==='door'){
   desde.set(p.x,p.y+1.23,p.z);indicador.set(e.x,tope,e.z)
   if(boom(desde,indicador)+.43<desde.distanceTo(indicador))continue
  }
  let b=botones[i]
  if(!b){
   b=document.createElement('button');b.className='punto';$('puntos').appendChild(b)
   b.onclick=()=>{b.blur();act(b.obj)}
   botones.push(b)
  }
  if(b.obj!==e||b.nombre!==e.nombre){
   const nombre=e.historia&&e.nombre
   b.nombre=e.nombre
   b.classList.toggle('conNombre',!!nombre)
   b.innerHTML='<i>'+ilustrarAccion(e)+(nombre?'<span>'+nombre+'</span>':'')+'</i>';b.title=e.label;b.setAttribute('aria-label',e.label);b.obj=e
  }
  if(b.x!==x||b.y!==y){b.style.transform='translate3d('+x+'px,'+y+'px,0)';b.x=x;b.y=y}
  b.classList.toggle('elegido',near===e)
  if(b.hidden)b.hidden=false
  usados.push({x,y});i++
 }
 for(;i<botones.length;i++)if(!botones[i].hidden)botones[i].hidden=true
}
export function titulo(a){
 switch(a.type){
 case 'seat':return 'Levantarse'
 case 'pagarSuper':return 'Cancelar'
 case 'largo':return 'Parar de nadar'
 case 'route':return 'Detenerse'
 case 'ride':return 'Bajar'
 case 'slide':case 'ladder':return 'Cancelar'
 case 'dance':return 'Dejar de bailar'
 case 'partir':return a.faena&&!['come','sube'].includes(a.faena.fase)?'Golpear':''
 case 'water':return a.trago&&cabeOtro(a.trago)?'Otro trago':''
 case 'wash':return a.lavado&&cabePompa(a.lavado)?a.lavado.p||a.lavado.pompas?'Otra pompa':'Hacer una pompa':''
 case 'shower':return a.remojo&&cabeCantar(a.remojo)?a.remojo.p||a.remojo.cantadas?'Otra estrofa':'Cantar':''
 case 'cadena':return a.barco&&cabeBarco(a.barco)?'Otro barquito':''
 default:return ''
 }
}
export function fase(a){
 switch(a.type){
 case 'ride':return ''
 case 'slide':return '¡Al agua!'
 case 'ladder':return a.sale?'Saliendo del agua':'Entrando en el agua'
 case 'largo':return 'Hasta el otro lado · '+Math.ceil(a.resta??a.d)+' m'
 case 'pagarSuper':return 'Caja 2 · '+(a.importe/100).toFixed(2).replace('.',',')+' €'
 case 'route':return a.e.label
 case 'dance':return 'Verbena de verano'
 default:return ''
 }
}
