// El taller: la bici en el garaje, sus pinturas y el tablero de herramientas donde cuelga lo que se le puede poner.
// En el tablero, lo que está colgado se ve en color; lo que lleva la bici deja su silueta pintada, y lo que falta por ganar, a lápiz.
//   tablero: {piezas:[{id,nombre,pista,tiene,lienzo(color)}], lleva(), pon(id,si), carta, suena(id,f), matricula}
import * as T from 'three'
import {crearBici} from './bici.js'
import {mando} from './panel.js'
const {min,max,abs,exp,PI}=Math,$=id=>document.getElementById(id)
let visor
function sombra(){
 const c=document.createElement('canvas');c.width=128;c.height=48;const x=c.getContext('2d'),g=x.createRadialGradient(64,24,2,64,24,62);g.addColorStop(0,'#0008');g.addColorStop(.55,'#0004');g.addColorStop(1,'#0000');x.setTransform(1,0,0,.36,0,15.4);x.fillStyle=g;x.fillRect(0,-60,128,170)
 const m=new T.Mesh(new T.PlaneGeometry(.62,1.72).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.material.map.center.set(.5,.5);m.material.map.rotation=PI/2;m.position.y=.004;return m
}
// Un solo visor, aunque se abra el taller varias veces.
function crearVisor(){
 const gl=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),peana=new T.Group(),bici=crearBici(),u=bici.userData
 const cam=new T.OrthographicCamera(-1,1,.54,-.54,.02,6),sol=new T.DirectionalLight('#fff0d6',2.52),v=new T.Vector3(),caja=new T.Box3()
 sol.position.set(1,3,4);peana.add(bici,sombra());scene.add(sol,new T.HemisphereLight('#fffefd','#f1e4c4',1.98),peana)
 // En su pata de cabra, un poco vencida.
 bici.rotation.z=-.05;u.pata=0
 cam.position.set(0,.676,3);cam.lookAt(0,.389,0);cam.updateMatrixWorld()
 const cv=gl.domElement;cv.id='vistaBici';cv.tabIndex=0;cv.setAttribute('aria-label','Vista de la bicicleta. Arrastra o usa las flechas para girar.')
 let giro=1.156,vg=.36,agarre=null,movido=0,parado=false,frame=0,ultimo=0,quieto=false,rin=0,rueda=0,suena=()=>{}
 // El suelo del garaje queda siempre bajo las ruedas, y encima, sitio para el tablero.
 function encuadra(){
  const w=cv.clientWidth,h=cv.clientHeight,k=min(2,max(1.25,devicePixelRatio));if(!w||!h)return false
  const W=Math.round(w*k),H=Math.round(h*k)
  if(cv.width!==W||cv.height!==H){
   gl.setSize(W,H,false)
   const f=h>w*1.6?.80:.875,R=max(.80,.62*w/h),alto=2*R*h/w
   cam.right=R;cam.left=-R;cam.top=f*alto-.387;cam.bottom=cam.top-alto;cam.updateProjectionMatrix();cv.parentElement?.style.setProperty('--suelo',(f*100-6.5).toFixed(1)+'%')
  }
  return true
 }
 function pintar(){if(!encuadra())return;peana.rotation.y=giro;gl.render(scene,cam)}
 function vive(dt){
  rin=max(0,rin-dt);u.montar(dt,{cadencia:rueda,giroBici:0,contra:.10,traccion:false,pieBici:1,aireBici:true,pulsacion:rin>0?abs(Math.sin(rin*17)):0,oscuro:0},false,vg<0);u.pata=0
 }
 // Sin animaciones: se deja asentar de golpe y se pinta una vez.
 const quieta=()=>{for(let i=0;i<50;i++)vive(1/60);pintar()}
 function girar(t){
  frame=0;if(!cv.isConnected)return
  if(t-ultimo>=30){const dt=min(.05,(t-ultimo)/1000);ultimo=t
   if(agarre==null){vg+=((parado?0:.36)-vg)*(1-exp(-(parado?3.2:2)*dt));giro+=vg*dt}
   rueda=min(6,parado?abs(vg)*.55:rueda*exp(-2*dt));vive(dt);pintar()}
  frame=requestAnimationFrame(girar)
 }
 let cuando=0
 cv.onpointerdown=e=>{agarre=e.clientX;movido=0;cuando=e.timeStamp;cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(agarre==null)return;const d=e.clientX-agarre,dt=max(.008,(e.timeStamp-cuando)/1000);movido+=abs(d);if(movido>5)parado=true;cuando=e.timeStamp;agarre=e.clientX;giro+=d*.017;vg+=(d*.017/dt-vg)*.4;if(quieto)pintar()}
 // Un toque sin arrastrar: el timbre.
 cv.onpointerup=()=>{if(agarre!=null&&movido<6){rin=.55;u.golpe(1.1);suena('timbreBici',1);if(quieto)quieta()}}
 cv.onlostpointercapture=()=>{agarre=null}
 cv.onkeydown=e=>{if(e.key.startsWith('Arrow')){parado=true;const d=e.key==='ArrowRight'?1:-1;if(quieto){giro+=.2*d;pintar()}else vg=2.4*d;e.preventDefault()}}
 return {cv,u,
  monta(padre,o){
   quieto=o.quieto;suena=o.suena||suena;padre.prepend(cv);parado=false;vg=.36;cv.width=0
   const tam=new ResizeObserver(pintar);tam.observe(cv)
   const ve=new IntersectionObserver(([e])=>{cancelAnimationFrame(frame);frame=0;if(e.isIntersecting&&!quieto&&cv.parentElement===padre)frame=requestAnimationFrame(girar)});ve.observe(cv)
   return ()=>{tam.disconnect();ve.disconnect();cancelAnimationFrame(frame);cv.remove()}
  },
  color(c){u.pintar(c);if(quieto)pintar()},
  viste(lista,o){u.adornar(lista,o);if(quieto)quieta()},
  golpe(f){u.golpe(f)},
  // Dónde cae en la pantalla el sitio de un adorno.
  donde(id){
   const a=u.percha.haz(id);peana.updateWorldMatrix(true,true);caja.makeEmpty();for(const m of a.mallas)caja.expandByObject(m);caja.getCenter(v);if(!Number.isFinite(v.x))v.set(0,.4,0);v.project(cam)
   const r=cv.getBoundingClientRect();return {x:r.left+(v.x*.5+.5)*r.width,y:r.top+(.5-v.y*.5)*r.height}}
 }
}
const copia=c=>{const q=document.createElement('canvas');q.width=c.width;q.height=c.height;q.getContext('2d').drawImage(c,0,0);return q}
export function taller(partida,pinturas,pinta,guardar,fx,quieto=false,tablero){
 const nota=$('tallerNota'),sitio=$('garaje')
 if(!nota||!partida.bici)return
 const botones=Array.from(document.querySelectorAll('[data-pintura]')),pie=$('opColor')
 visor??=crearVisor();const v=visor,suelta=v.monta(sitio,{quieto,suena:tablero?.suena});let abierto=true
 if(tablero){v.u.matricula(tablero.matricula);v.viste(tablero.lleva(),{carta:tablero.carta,suena:tablero.suena})}
 function ver(i){
  const [nombre,color,precio]=pinturas[i],puede=pinta(i),puesta=i===partida.color
  nota.textContent=nombre
  pie.innerHTML=puesta?'':puede?mando('aplicar','ok','Pintarla'):'<p>'+(i===8?'Atrapa ocho estrellas en los recreativos':i===7?'Termina las tres rutas':i===6?'Toca en la última verbena':precio+' chapas')+'</p>'
  if($('aplicar'))$('aplicar').onclick=()=>{partida.color=i;guardar();fx();v.golpe(1.3);ver(i)}
  botones.forEach(b=>{b.classList.toggle('prueba',i===+b.dataset.pintura);b.setAttribute('aria-pressed',String(+b.dataset.pintura===partida.color))})
  v.color(color)
 }
 botones.forEach(b=>b.onclick=()=>{ver(+b.dataset.pintura);fx()})
 if(tablero)cuelga()
 ver(partida.color)
 return ()=>{abierto=false;suelta()}

 function cuelga(){
  const el=document.createElement('div');el.className='tablero';el.setAttribute('role','group');el.setAttribute('aria-label','Cosas para la bici')
  for(const q of tablero.piezas){
   const b=document.createElement('button');b.dataset.adorno=q.id;b.title=b.ariaLabel=q.tiene?q.nombre:'¿?';b.append(copia(q.lienzo(q.tiene)));el.append(b)
   let lleva=tablero.lleva().includes(q.id),vuela=false
   const estado=()=>{b.className=!q.tiene?'falta':lleva?'puesto':'cuelga';if(q.tiene)b.setAttribute('aria-pressed',String(lleva))}
   estado()
   b.onclick=()=>{
    nota.textContent=q.tiene?q.nombre:'¿?';pie.innerHTML=q.tiene?'':'<p>'+q.pista+'</p>'
    if(!q.tiene){fx();if(!quieto)b.firstChild.animate([{transform:'none'},{transform:'rotate(-9deg)'},{transform:'rotate(7deg)'},{transform:'rotate(-4deg)'},{transform:'none'}],{duration:380,easing:'ease-out'});return}
    if(vuela)return
    lleva=!lleva;tablero.pon(q.id,lleva)
    const viste=()=>{if(abierto){v.viste(tablero.lleva(),{carta:tablero.carta,suena:tablero.suena,estrena:!quieto});if(lleva){v.golpe(1.5);tablero.cuelga(q.id)}}}
    if(quieto){estado();viste();return}
    vuela=true
    if(lleva){b.className='puesto';vuelo(q,b,v.donde(q.id),true).then(()=>{vuela=false;viste()})}
    else{const d=v.donde(q.id);tablero.suena('bici:cuelga',.5);viste();vuelo(q,b,d,false).then(()=>{vuela=false;estado();tablero.suena('bici:tabla',.5);b.firstChild.animate([{transform:'rotate(16deg)'},{transform:'rotate(-11deg)'},{transform:'rotate(7deg)'},{transform:'rotate(-3deg)'},{transform:'none'}],{duration:720,easing:'ease-out'})})}
   }}
  sitio.append(el)
 }
 // Del tablero a la bici y al revés: un arco corto, encogiendo hasta el tamaño que tiene allí.
 function vuelo(q,b,d,ida){
  const r=b.getBoundingClientRect(),c=copia(q.lienzo(true)),caja=document.createElement('div');caja.className='vuelaPieza';caja.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;caja.append(c);document.body.append(caja)
  const x=d.x-r.left-r.width/2,y=d.y-r.top-r.height/2,T=290+min(160,Math.hypot(x,y)*.4),lejos=`translate(${x}px,0) scale(.5)`,A=ida?['none',lejos]:[lejos,'none']
  c.animate([{transform:'none'},{transform:`rotate(${ida?200:-200}deg) scale(1.12)`,offset:.45},{transform:`rotate(${ida?360:-360}deg)`}],{duration:T,easing:'linear'})
  caja.animate({transform:A},{duration:T,easing:'cubic-bezier(.45,.05,.7,.95)',fill:'both'})
  return caja.animate({translate:ida?['0 0',`0 ${min(0,y)-34}px`,`0 ${y}px`]:[`0 ${y}px`,`0 ${min(0,y)-34}px`,'0 0'],offset:[0,.36,1],easing:['ease-out','ease-in']},{duration:T,fill:'both'}).finished.catch(()=>{}).then(()=>caja.remove())
 }
}
