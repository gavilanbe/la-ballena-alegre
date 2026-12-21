import * as T from 'three'
import {crearCartel,luzPino} from './cartel3d.js'
import {crearPersonaje} from './personaje.js'

// El menú del juego es el cartel de flechas, con Anahí al lado. Todo lo que antes
// estaba repartido entre la mochila, las herramientas y la pausa cabe en él.
const {PI,sin,cos,tan,exp,min,max,abs}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const piezas={
 meta:{tipo:'ancha',picto:'bandera',texto:'',ancho:4.2,lado:.8,pega:.95,cuerpo:.42},
 plano:{picto:'plano',texto:'Plano'},cinta:{picto:'cinta',texto:'La cinta'},album:{picto:'album',texto:'Álbum'},chapas:{picto:'chapa',texto:'Chapas'},rutas:{picto:'bici',texto:'Rutas'},
 camara:{picto:'camara',texto:'Cámara'},radio:{picto:'radio',texto:'Radio'},ropa:{picto:'ropa',texto:'Ropa'},luz:{picto:'sol',texto:'Día'},sonido:{picto:'sonido',texto:'Sonido'},
 volver:{picto:'volver',texto:'Volver'},ayuda:{picto:'ayuda',texto:'Ayuda'},ajustes:{picto:'ajustes',texto:'Ajustes'},partida:{picto:'disquete',texto:'Partida'},portada:{picto:'ballena',texto:'Portada'}
}
const ordenes={
 ancho:{columnas:5,altos:[.74,1,1,.86],filas:['meta','plano cinta album chapas rutas','camara radio ropa luz sonido','volver ayuda ajustes partida portada']},
 pie:{columnas:3,altos:[.74,.9,.9,.9,.9,.8],filas:['meta','plano cinta album','chapas rutas ropa','camara radio luz','sonido ayuda ajustes','volver partida portada']}
}
// La cara de Anahí acompaña a lo que se señala
const caras={plano:'curiosa',cinta:'atenta',album:'nostalgia',chapas:'orgullo',rutas:'sonrisa',camara:'guino',radio:'risa',ropa:'asombro',luz:'calma',sonido:'atenta',meta:'sonrisa',volver:'sonrisa',portada:'nostalgia',ayuda:'curiosa'}

export function crearMenu({renderer,fondo,sonar,quieto,traje,elegir}){
 const nav=document.getElementById('menu'),botones=new Map(),v=new T.Vector3()
 let escena,cam,anahi,cartel,forma='',aspecto=0,abierto=false,edad=0,antes=0,reloj=0,ultimo=null,gx=0,gy=0,cara='sonrisa',cuandoCara=0,datos={},tarde=0
 const base=new T.Vector3(),sitio=new T.Vector3()
 function montar(){
  escena=new T.Scene();cam=new T.PerspectiveCamera(26,1,.1,40)
  const sol=new T.DirectionalLight('#fff1da',2.5),borde=new T.DirectionalLight('#ffe2a0',1.7),cielo=new T.HemisphereLight('#f4fbff','#ffdcb4',1.95)
  sol.position.set(-2.4,3.6,4.4);borde.position.set(1.6,2.6,-3.6);escena.add(sol,borde,cielo)
  anahi=crearPersonaje();escena.add(anahi.root);anahi.root.traverse(m=>{m.castShadow=m.receiveShadow=false})
 }
 function construir(f){
  forma=f;cartel?.raiz.removeFromParent();cartel?.destruir()
  const {columnas,altos,filas}=ordenes[f],letra=f==='pie'?.2:.185
  cartel=crearCartel({columnas,altos,u:.3,pie:3,cabecera:{texto:datos.sitio||'',alto:f==='pie'?.5:.42},anisotropia:renderer.capabilities.getMaxAnisotropy(),
   filas:filas.map(fila=>fila==='meta'?[{id:'flecha',tipo:'flecha',par:'meta'},{id:'meta',...piezas.meta,...datos.meta}]:fila.split(' ').map(id=>({id,cuerpo:letra,...piezas[id],...datos[id]})))})
  escena.add(cartel.raiz)
 }
 function encuadrar(){
  aspecto=innerWidth/innerHeight
  const f=aspecto<.62?'pie':'ancho';if(f!==forma)construir(f)
  const m=cartel.marco,lado=aspecto>=1.18
  // Metros visibles en el plano del cartel, para que quepan él y Anahí
  const alto=lado?max(m.alto/.86,(m.ancho+.86)/(.93*aspecto)):max(m.alto/(forma==='pie'?.8:.62),m.ancho/(.93*aspecto)),ancho=alto*aspecto
  cam.aspect=aspecto;cam.fov=26;const d=alto/2/tan(cam.fov*PI/360)
  cam.position.set(0,0,d);cam.rotation.set(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  if(lado){
   const hueco=(ancho-m.ancho-.92)/2
   base.set(-ancho/2+max(.05,hueco)+m.ancho/2,0,0);cartel.raiz.rotation.set(0,.05,0)
   sitio.set(base.x+m.ancho/2+.5,-alto/2-.1,.22);anahi.root.scale.setScalar(max(1,alto*.9/1.56))
  }else{
   base.set(0,-alto/2+alto*.028+m.alto/2,0);cartel.raiz.rotation.set(0,0,0)
   // Asoma por detrás del cartel
   const e=forma==='pie'?.98:1.25;anahi.root.scale.setScalar(e);sitio.set(0,base.y+m.alto/2-(forma==='pie'?.99:.92)*e,-.34)
  }
  luzPino.uPinoEscala.value=.7
 }
 function crearBotones(){
  for(const id of Object.keys(piezas)){
   const b=document.createElement('button');b.dataset.ir=id;b.textContent=piezas[id].texto||'';nav.append(b);botones.set(id,b)
   b.onpointerenter=e=>{if(e.pointerType!=='touch')foco(id)}
   b.onpointerleave=()=>{if(document.activeElement!==b)foco(null)}
   b.onfocus=()=>foco(id)
   b.onblur=()=>{if(cartel?.foco===id&&!b.matches(':hover'))foco(null)}
   b.onpointerdown=()=>{foco(id);cartel.pulsar(id)}
   b.onclick=()=>{cartel.pulsar(id);elegir(id)}
  }
  nav.onpointermove=e=>{
   const id=cartel?.foco;if(!id)return
   const [x,y,w,h]=cartel.caja(id,cam,innerWidth,innerHeight);cartel.apuntar(clamp((e.clientX-x)/w*2-1,-1,1),clamp(1-(e.clientY-y)/h*2,-1,1))
  }
  nav.onclick=e=>{if(e.target===nav)elegir('volver')}
 }
 function foco(id){
  if(!abierto||!cartel.enfocar(id))return
  if(id&&id!==ultimo)sonar('placa')
  ultimo=id;const c=caras[id]||'sonrisa';if(c!==cara){cara=c;cuandoCara=reloj}
 }
 function colocar(){
  for(const [id,b] of botones){
   const [x,y,w,h]=cartel.caja(id,cam,innerWidth,innerHeight)
   b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.style.width=w.toFixed(1)+'px';b.style.height=h.toFixed(1)+'px'
  }
 }
 // Al cambiar la partida cambian los rótulos, sin rehacer el cartel
 function poner(nuevos){
  datos={...datos,...nuevos}
  for(const [id,d] of Object.entries(nuevos)){
   if(id==='sitio')cartel?.titular(d)
   else{
    cartel?.poner(id,d);const b=botones.get(id)
    if(b)b.textContent=[d.texto||piezas[id].texto,d.dato].flat().filter(Boolean).join(' · ')
   }
  }
 }
 function animar(dt){
  edad+=dt;reloj+=dt
  const calma=quieto(),e=edad,sube=calma?0:exp(-9*e)*cos(11*e)
  cartel.raiz.position.copy(base);cartel.raiz.position.y-=sube*1.5;cartel.raiz.rotation.z=calma?0:.05*exp(-5*e)*sin(12*e)
  cartel.actualizar(dt,calma)
  const id=cartel.foco,c=id&&cartel.celdas.get(id)
  // Mira la placa señalada; si no hay ninguna, a quien juega
  let mx=0,my=0
  if(c){c.grupo.getWorldPosition(v);const lado=aspecto>=1.18;mx=clamp((v.x-sitio.x)*(lado?.42:.5),-.8,.8);my=clamp((lado?.95:.2)-(v.y-sitio.y)/anahi.root.scale.x,-.4,.44)}
  const k=1-exp(-dt*9);gx+=(mx-gx)*k;gy+=(my-gy)*k
  const s=calma?0:exp(-6.5*e)*cos(8*e)
  anahi.root.position.copy(sitio);anahi.root.position.y-=(aspecto>=1.18?.5:.75)*s;anahi.root.rotation.y=aspecto>=1.18?-.16:0
  anahi.update(reloj,dt,{speed:0,vy:0,grounded:true,banador:traje().agua,portrait:cara,portraitTime:max(.3,reloj-cuandoCara),action:'idle',walked:0,focus:true,gaze:gx,gazePitch:gy})
 }
 function dibujar(){
  fondo.pintar(quieto()?1:clamp(edad/.22));
  renderer.autoClear=false;renderer.clearDepth();renderer.render(escena,cam);renderer.autoClear=true
 }
 return {
  get abierto(){return abierto},get cartel(){return cartel},
  poner,
  abrir(nuevos,luz){
   if(!escena){montar();crearBotones()}
   datos={...datos,...nuevos};tarde=luz
   if(!cartel||(aspecto!==innerWidth/innerHeight))encuadrar()
   poner(nuevos)
   const t=traje();anahi.camiseta(t.blusa);anahi.sombrero(t.sombrero)
   abierto=true;nav.hidden=false;edad=0;antes=0;ultimo=null;cara='sonrisa';cuandoCara=reloj;cartel.enfocar(null)
   if(quieto()){edad=9;cartel.asentar()}else cartel.nacer(.25,.022)
   animar(.001);colocar()
  },
  cerrar(){if(!abierto)return;abierto=false;nav.hidden=true;cartel.enfocar(null)},
  fotograma(ms,paso){
   if(!abierto)return
   const dt=paso??(antes?min(.05,(ms-antes)/1000):1/60);antes=ms
   if(aspecto!==innerWidth/innerHeight)encuadrar()
   luzPino.uTarde.value+=(tarde-luzPino.uTarde.value)*min(1,dt*6)
   animar(dt);dibujar();colocar()
  },
  luz(x){tarde=x},
  // Flechas del teclado: la placa más cercana en esa dirección
  tecla(k){
   const paso={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(!paso)return false
   const centro=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
   const actual=botones.get(cartel.foco||'')
   if(!actual){botones.get(ultimo||'plano').focus({preventScroll:true});return true}
   const [x,y]=centro(actual);let mejor=null,d=1e9
   for(const b of botones.values()){
    if(b===actual)continue
    const [u,w]=centro(b),a=(u-x)*paso[0]+(w-y)*paso[1],q=abs((u-x)*paso[1])+abs((w-y)*paso[0])
    if(a>8&&a+q*2.2<d){d=a+q*2.2;mejor=b}
   }
   mejor?.focus({preventScroll:true});return true
  }
 }
}
