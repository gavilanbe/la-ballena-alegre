import {cota,inclinar} from './relieve.js'
import * as T from 'three'
import {crearBici} from './bici.js'
import {floorAt} from './fisica.js'
import {esTierraN5} from './n5.js'
import {frente} from './brisa.js'
import {coast} from './fisica.js'
const {cos,sin,abs,max,min,hypot,atan2,PI}=Math
const $=id=>document.getElementById(id)
const ang=a=>atan2(sin(a),cos(a))
const estilo=document.createElement('style')
estilo.textContent=`
#energia>div{position:relative}#energia>div:after{content:'';position:absolute;left:29%;top:0;bottom:0;border-left:2px solid #144d56}
#energia.vacia #carga{background:#ff7660}#energia.vacia{outline:2px solid #ff9a76}
#recarga{font:800 11px Nunito;color:#fff4af;padding-left:4px}
#vistaBici{width:100%;height:159px;display:block;touch-action:pan-y;cursor:grab;outline-offset:-3px}
#opColor{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:8px 0 0}
#opColor span{flex:1;min-width:120px;font-size:13px}#opColor button{padding:7px 12px;font-size:15px}
.pinturas button.prueba{outline:3px solid #0b868a;outline-offset:2px}
.firmita{display:inline-flex!important;align-items:center;padding:2px 6px!important;font:800 14px Nunito!important;background:#fff2cf!important;color:#285562!important;box-shadow:none!important;border-radius:12px!important;margin:2px!important}
.firmita svg{width:32px;height:29px}#guiaCaracola{position:fixed;left:50%;bottom:87px;transform:translateX(-50%);background:#123d4cda;color:#ffefb6;border-radius:20px;padding:7px 12px;font:800 13px Nunito;z-index:5;pointer-events:none}
#planoPrueba{background:#dff3ea;border-radius:18px;margin:9px 0;padding:7px 11px}#planoPrueba small{color:#176673}
`
document.head.append(estilo)
function carga(){
 const b=document.createElement('span');b.id='recarga';b.setAttribute('aria-live','polite');$('energia').append(b)
 return b
}
export function regularImpulso(energia,vacia,pulso=false){
 const el=$('energia'),barra=el.querySelector('div'),b=$('recarga')||carga(),txt=vacia?'Recarga '+Math.min(100,Math.floor(energia*100/.29))+' %':''
 if(b.textContent!==txt)b.textContent=txt
 b.hidden=!vacia
 el.classList.toggle('vacia',vacia)
 if(pulso)barra.animate([{boxShadow:'0 0 0 3px #fff3ae',filter:'brightness(1.7)'},{boxShadow:'0 0 0 0px #fff0',filter:'none'}],{duration:480})
}
export function nuevaVuelta(a,partida){
 a.huella=[[0,Math.round(a.ruta.x*100),Math.round(a.ruta.z*100),Math.round(a.ruta.yaw*100)]]
 a.tramos=[];a.mejor=partida.vueltas?.[a.ruta.id]
 a.fantasma=partida.rival!==false
 a.aviso='';a.perdido=false
}
export function puntos(a,p,yaw){
 if(!a?.huella||!a.iniciada)return
 const prev=a.huella[a.huella.length-1]
 const cs=Math.round(a.tiempo*100)
 if(cs-prev[0]>=18&&a.huella.length<3600)a.huella.push([cs,Math.round(p.x*100),Math.round(p.z*100),Math.round(yaw*100)])
}
export function recordarVuelta(a,partida,nuevo){
 if(!nuevo)return ''
 const previo=a.mejor
 partida.vueltas??={}
 partida.vueltas[a.ruta.id]={huella:a.huella,tramos:a.tramos}
 if(!previo)return ''
 let mejor=0,j=0
 for(let i=0;i<a.tramos.length;i++){
  const dif=(previo.tramos[i]-a.tramos[i])-((previo.tramos[i-1]||0)-(a.tramos[i-1]||0))
  if(dif>mejor){mejor=dif;j=i}
 }
 return mejor>0?' Ganaste '+(mejor/100).toFixed(2).replace('.',',')+' s '+(j?'entre los aros '+j+' y '+(j+1):'hasta el primer aro')+'.':''
}
export function retomar(a,p){
 const {ruta:r,indice:i}=a
 const [x,z]=i?r.puntos[i-1]:[r.x,r.z],[X,Z]=r.puntos[i]
 p.set(x,floorAt(x,z),z)
 a.tiempo+=3;a.perdido=false;a.aviso='';a.retorno=true
 return atan2(X-x,Z-z)
}
// Conservar un solo visor, aunque se abra el taller varias veces.
let visor
function crearVisor(){
 const gl=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene()
 const bici=crearBici(),cam=new T.OrthographicCamera(-1,1,.54,-.54,.02,6)
 const sol=new T.DirectionalLight('#fff0d6',2.52)
 sol.position.set(1,3,4);scene.add(sol,new T.HemisphereLight('#fffefd','#f1e4c4',1.98),bici)
 cam.position.set(0,.676,3);cam.lookAt(0,.389,0)
 const cv=gl.domElement
 cv.id='vistaBici';cv.tabIndex=0;cv.setAttribute('aria-label','Vista de la bicicleta. Arrastra o usa las flechas para girar.')
 let giro=1.156,agarre=null,frame=0,parado=false,ultimo=0
 function pintar(){
  const w=cv.clientWidth,h=cv.clientHeight
  if(!w||!h)return
  const factor=max(1,w/h)
  if(cv.width!==w*2||cv.height!==h*2){
   gl.setSize(w*2,h*2,false)
   cam.top=max(.535,.81/factor);cam.bottom=-cam.top;cam.right=cam.top*factor;cam.left=-cam.right;cam.updateProjectionMatrix()
  }
  bici.rotation.y=giro;gl.render(scene,cam)
 }
 function girar(t){
  if(!cv.isConnected||parado)return
  if(t-ultimo>=33){giro+=Math.min(.03,(t-ultimo)*.00036);ultimo=t;pintar()}
  frame=requestAnimationFrame(girar)
 }
 cv.onpointerdown=e=>{agarre=e.clientX;parado=true;cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(agarre!=null){giro+=(e.clientX-agarre)*.017;agarre=e.clientX;pintar()}}
 cv.onlostpointercapture=()=>{agarre=null}
 cv.onkeydown=e=>{if(e.key.startsWith('Arrow')){parado=true;giro+=e.key==='ArrowRight'?.2:-.2;pintar();e.preventDefault()}}
 return (padre,color,quieto)=>{
  padre.append(cv);bici.userData.pintar(color);pintar()
  const tam=new ResizeObserver(pintar)
  tam.observe(cv)
  const visible=new IntersectionObserver(([entrada])=>{
   cancelAnimationFrame(frame)
   if(entrada.isIntersecting&&!parado&&!quieto&&cv.parentElement===padre)frame=requestAnimationFrame(girar)
  })
  visible.observe(cv)
  return ()=>{tam.disconnect();visible.disconnect();cancelAnimationFrame(frame);cv.remove()}
 }
}
export function taller(partida,pinturas,pinta,guardar,fx,actualizar,quieto=false){
 const nota=$('tallerNota')
 if(!nota||!partida.bici)return
 const panel=document.createElement('div')
 panel.id='planoPrueba';panel.innerHTML='<small>Arrastra la bici para girarla</small><div></div><div id="opColor"><span></span><button>Aplicar</button></div>'
 nota.closest('.taller').after(panel)
 const botones=Array.from(document.querySelectorAll('[data-pintura]'))
 const aplica=panel.querySelector('button'),leyenda=panel.querySelector('span')
 const actual=partida.color
 let candidato=actual,detener
 function ver(i){
  candidato=i
  const [nombre,color,precio]=pinturas[i]
  leyenda.textContent=nombre+(i===actual?' · En uso':pinta(i)?' · Disponible':i===8?' · Atrapa ocho estrellas':i===7?' · Termina las tres rutas':i===6?' · Toca en la última verbena':' · Necesitas '+precio+' chapas')
  aplica.disabled=!pinta(i)||i===actual
  botones.forEach(b=>b.classList.toggle('prueba',i!==actual&&i===+b.dataset.pintura))
  visor??=crearVisor()
  detener?.();detener=visor(panel.querySelector('div'),color,quieto)
 }
 botones.forEach(b=>b.onclick=()=>ver(+b.dataset.pintura))
 aplica.onclick=()=>{if(!pinta(candidato))return;partida.color=candidato;guardar();fx();actualizar()}
 nota.textContent='Prueba un color antes de aplicarlo.'
 ver(actual)
 return ()=>detener?.()
}
const encargos=[
 ['La ballena de la torre',188,154,39],['El cruce de N5',243,251,20],['La terraza de rayas',239,391,28],
 ['El tobogán azul',293,431,26],['El paseo de Levante',579,338,36],['La punta del espigón',160,558,47]
]
const razon=(p,q)=>hypot(p.x-q[1],p.z-q[2])
export function postal(partida,bolsa,p,guardar){
 if(!bolsa.has('t03'))return ''
 partida.carrete??=[]
 const i=encargos.findIndex((a,k)=>razon(p,a)<a[3]&&!partida.carrete.includes(k))
 if(i<0)return ''
 partida.carrete.push(i);guardar()
 return ' · '+encargos[i][0]+' ('+partida.carrete.length+'/6)'
}
export function tesoro(h,partida,p,guardar,cerrar,camara,radio,fx){
 const v=$('equipar')
 if(!v)return
 const pie=document.createElement('div')
 v.parentElement.before(pie)
 if(h.simbolo==='camara'){
  pie.innerHTML='<p><b>Seis postales para Mar</b></p>'+encargos.map((r,i)=>'<div>'+(partida.carrete?.includes(i)?'✓ ':razon(p,r)<r[3]?'Aquí · ':'○ ')+r[0]+'</div>').join('')
  v.textContent='Fotografiar desde aquí';v.onclick=()=>{cerrar();camara(1)}
 }
 if(h.simbolo==='radio'){
  pie.innerHTML='<p>«Para Anahí, la única capaz de bailar con el manillar en una mano y un helado en la otra». · Mar</p><button class="cream" id="dedicar"></button>'
  const btn=$('dedicar'),refrescar=()=>btn.textContent=partida.dedicatoria?'✓ Dedicatoria guardada':'Guardar la dedicatoria'
  btn.onclick=()=>{partida.dedicatoria=!partida.dedicatoria;guardar();refrescar();fx('ding')};refrescar()
 }
 if(h.simbolo==='caracola'){
  pie.innerHTML='<p>Encuentra el eco al final del espigón. Las notas se acercan y suben de tono al orientarte hacia él.</p><button id="ecoMar" class="cream">'+(partida.eco?'✓ Eco encontrado':partida.buscando?'Dejar de buscar':'Seguir el eco')+'</button>'
  $('ecoMar').onclick=()=>{partida.buscando=!partida.buscando;cerrar();fx('shell');guardar()}
 }
}
let ultimo=0
export function eco(t,p,yaw,activo,partida,audio,guardar,toast){
 let el=$('guiaCaracola')
 if(!activo||!partida.buscando){if(el)el.hidden=true;return}
 if(!el){el=document.createElement('span');el.id='guiaCaracola';document.body.append(el)}
 const x=159.55-p.x,z=561.4-p.z,d=hypot(x,z),a=ang(atan2(x,z)-yaw)
 el.hidden=false;el.textContent=(abs(a)<.39?'↑':a>0?'←':'→')+' Eco · '+Math.ceil(d)+' m'
 if(d<1.78){partida.eco=true;partida.buscando=false;guardar();audio.fx('win');toast('¡El eco del espigón! Mar te responde.',3);el.hidden=true}
 else if(t-ultimo>min(2,.336+d*.029)){ultimo=t;audio.nota(abs(a)<.35?5:abs(a)<1?3:1)}
}
export function superficie(x,y,z){
 y-=cota(x,z)
 if(z>457&&y<-.037)return 'arena'
 if(esTierraN5(x,z)||abs(y-.06)<.002||y<.014)return 'grava'
 return 'asfalto'
}
export function rodadura(scene){
 const n=145,geo=new T.PlaneGeometry(.047,.256),mat=new T.MeshBasicMaterial({color:0xb18152,opacity:.54,transparent:true,depthWrite:false})
 geo.rotateX(-PI/2)
 const m=new T.InstancedMesh(geo,mat,n),o=new T.Object3D()
 m.frustumCulled=false;scene.add(m)
 const puntos=[]
 let prevX=0,prevZ=0
 return function dibujar(t,p,yaw,motion){
  if(motion.bike&&motion.firmeBici==='arena'){
   const x=p.x-.427*sin(yaw),z=p.z-.427*cos(yaw),d=hypot(x-prevX,z-prevZ)
   if(d>.195){
    const c=d<1.1?Math.ceil(d/.22):1
    for(let i=1;i<=c;i++)puntos.push({x:prevX+(x-prevX)*i/c,z:prevZ+(z-prevZ)*i/c,yaw,t})
    prevX=x;prevZ=z
   }
  }else prevX=prevZ=0
  if(puntos.length>n)puntos.splice(0,puntos.length-n)
  let k=0
  for(const a of puntos){
   const edad=t-a.t
   if(edad>14||a.lavada)continue
   const d=a.z-coast(a.x)
   if(d>-1.2&&frente(a.x,d,t)>.28){a.lavada=true;continue}
   o.position.set(a.x,floorAt(a.x,a.z)+.008,a.z);inclinar(o,a.x,a.z,a.yaw);o.scale.x=min(1,(14-edad)/5)
   o.updateMatrix();m.setMatrixAt(k++,o.matrix)
  }
  m.visible=k>0;m.count=k
  if(k)m.instanceMatrix.needsUpdate=true
 }
}
