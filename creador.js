// La llegada. El coche de casa entra por el camino, da la vuelta delante de la verja y,
// al marcharse, deja en la puerta a quien va a pasar el verano. Ahí mismo se hace.
import * as T from 'three'
import {crearPersonaje} from './personaje.js'
import {cocheSuelto} from './vehiculos.js'
import {crearExtra} from './extras.js'
import {picto} from './pictos.js'
import {GESTOS} from './gestos.js'
import {CARACTERES} from './atril.js'
import {aspecto,limpiarNombre,alAzar,copia,BASE,PIELES,CABELLOS,IRIS,TELAS,PEINADOS,ARRIBA,ABAJO,PIES,CABEZA,DIBUJOS,FORMAS,MIRADAS,CEJAS,NARICES,BOCAS,OREJAS,VOCES,TALLAS,NOMBRES} from './aspecto.js'
const V=T.Vector3,{PI,sin,cos,tan,atan,atan2,exp,min,max,abs}=Math
const lim=(x,a=0,b=1)=>max(a,min(b,x)),suave=x=>{x=lim(x);return x*x*(3-2*x)},mez=(a,b,k)=>a+(b-a)*k
const css=c=>'#'+c.toString(16).padStart(6,'0')
const SITIO=[235.0,181.0],TAPAS=[
 ['cuerpo','gente','Cuerpo','cuerpo'],['cara','cara','Cara','cabeza'],['ojos','ojo','Ojos','cabeza'],['pelo','peine','Pelo','cabeza'],['arriba','ropa','Parte de arriba','torso'],
 ['abajo','pantalon','Parte de abajo','piernas'],['pies','zapatilla','Calzado','pies'],['cabeza','gorra','Sombrero','cabeza']]
const PORTES=['Alegría','Calma','Valentía','Curiosidad','Timidez','Guasa']
// Lo que hace al estrenar cada cosa, y con qué se entretiene si no se toca nada.
const OCIO=['mofletes','asoma','flequillo','rasca','tararea','melena','suspira'],LARGO_PELO=['melena','melenita','ondas','lisa','greña','rastas','coletas','trenzas','coleta']
const NOMBRE={melena:'Melena',melenita:'Melenita',ondas:'Ondas',lisa:'Larga y lisa',greña:'Greñas',coletas:'Dos coletas',rastas:'Rastas',erizo:'De punta',tazon:'Tazón',cresta:'Cresta',rapado:'Rapado',gorraR:'Gorra del revés',felpa:'Cinta',coleta:'Coleta',monyo:'Moño',monyitos:'Dos moños',trenzas:'Trenzas',rizos:'Rizos',afro:'Afro',revuelto:'Revuelto',raya:'Con raya',tupe:'Tupé',calvo:'Sin pelo',
 camiseta:'Camiseta',blusa:'Blusa',camisa:'Camisa',tirantes:'Tirantes',vestido:'Vestido',peto:'Peto',corto:'Pantalón corto',bermuda:'Bermudas',largo:'Pantalón largo',falda:'Falda',bambas:'Bambas',sandalias:'Sandalias',chanclas:'Chanclas',
 '':'Nada',gorra:'Gorra',visera:'Visera',pescador:'Gorro de pescador',paja:'Sombrero de paja',flor:'Flor'}
// Encuadres: altura del centro y metros que caben en la parte libre de la pantalla
const PLANOS={cuerpo:[.80,1.98],torso:[.80,1.28],piernas:[.47,1.10],pies:[.24,.84],cabeza:[1.13,1.02]}
const RETRATO={forma:[1.085,.66],nariz:[1.095,.27],boca:[1.035,.27],orejas:[1.10,.70],cejas:[1.155,.34],detalle:[1.085,.52],cuerpo:[.79,1.72],torso:[.71,.66],piernas:[.44,.62],pies:[.115,.36],cabeza:[1.145,.86],mirada:[1.10,.52]}

export function crearCreador({scene,camera,renderer,floorAt,audio,quieto,sombras,alListo}){
 const $=id=>document.getElementById(id),raiz=$('creador')
 let visible=false,edad=0,fase='',look=null,nombre='',tapa='cuerpo',giro=0,giroV=0,vuelta=0,golpe=0,golpeV=0,cola=[],cambio=null,reaccion='sonrisa',desde=0,agarre=null,coche=null,andado=0,montado=false,escrito=false,vez=0,ocio=6,sonados=new Set(),rumbo=0,plano=[...PLANOS.cuerpo],lado=[0,0],conCoche=true,planoA=0
 const ojeada={x:0,y:0,t:9},BRINCO=.52,NO=['cordon','coja','trota','mariposa','manos','bostezo','barba','sudor','cuadriceps','piedra']
 const sitio=new V(SITIO[0],0,SITIO[1]),ojo=new V(),mira=new V(),q=new T.Quaternion(),q2=new T.Quaternion(),Y=new V(0,1,0),v=new V(),v2=new V(),auxiliar=new T.PerspectiveCamera()
 // ── El coche ──
 const ruta=new T.CatmullRomCurve3([[237.4,140],[236.4,148],[234.4,157],[233.1,165],[232.9,171.5],[233.7,176.2],[236.0,178.35],[238.4,176.4],[238.8,171.5],[238.1,165.5],[237.7,158],[238.6,148],[240.2,136]].map(([x,z])=>new V(x,0,z)),false,'centripetal')
 ruta.arcLengthDivisions=400
 const LARGO=ruta.getLength();let PARADA=0
 for(let i=0,d=9;i<=600;i++){ruta.getPointAt(i/600,v);const e=Math.hypot(v.x-236,v.z-178.35);if(e<d){d=e;PARADA=i/600*LARGO}}
 const T1=4.3,SALE=6.15,T0=.0,FIN=8.7
 const avance=e=>e<T1?PARADA*(1-(1-lim((e-T0)/T1))**1.75):e<SALE?PARADA:min(LARGO-1.5,PARADA+2.3*(e-SALE)**2)
 function crearCoche(){
  const c=cocheSuelto(scene,{modelo:3,carga:'maletas',color:0x2a86a6})
  const quien=crearExtra(2,'conduce');quien.root.position.set(c.asiento[0]-.06,.16,c.asiento[2]);quien.root.rotation.y=PI/2;quien.root.scale.setScalar(.84);c.caja.add(quien.root)
  const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,64);x.filter='blur(6px)';x.fillStyle='#4a4f5c';x.fillRect(15,13,98,38)
  const s=new T.Mesh(new T.PlaneGeometry(5.3,2.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),blending:T.MultiplyBlending,depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-4,fog:false,toneMapped:false}));s.renderOrder=20;scene.add(s)
  scene.add(c.raiz);sombras.sumar(c.raiz);return {...c,quien,sombra:s,s:0,v:0,cab:0,cabV:0,lad:0,ladV:0,rumbo:0}
 }
 function moverCoche(dt,e){
  const s=avance(e),d=s-coche.s,vel=dt>0?d/dt:0,ac=lim((vel-coche.v)/max(dt,.008),-14,14);coche.s=s;coche.v=vel
  // Las dos ruedas de cada lado pisan la curva: el coche gira como gira un coche.
  ruta.getPointAt(lim((s+1.2)/LARGO),v);ruta.getPointAt(lim((s-1.35)/LARGO),v2)
  const a=atan2(-(v.z-v2.z),v.x-v2.x),da=atan2(sin(a-coche.rumbo),cos(a-coche.rumbo));coche.rumbo=a
  coche.raiz.position.set((v.x+v2.x)/2,floorAt(236,175)+.004,(v.z+v2.z)/2);coche.raiz.rotation.y=a
  ruta.getTangentAt(lim((s+1.2)/LARGO),v);const dir=atan2(-v.z,v.x)-a;coche.rodar(d,lim(atan2(sin(dir),cos(dir))*1.25,-.55,.55))
  // Amortiguación: cabecea al frenar y se mece cuando alguien baja.
  const baja=e>4.72&&e<4.80?-2.6:e>5.02&&e<5.09?2.3:0
  coche.cabV+=(-ac*.55-coche.cab*150-coche.cabV*8.5)*dt;coche.cab+=coche.cabV*dt
  coche.ladV+=(da/max(dt,.008)*vel*.42+baja*40*.6-coche.lad*140-coche.ladV*7.5)*dt;coche.lad+=coche.ladV*dt
  coche.caja.rotation.set(lim(coche.lad*.42,-.07,.07),0,lim(-coche.cab*.30,-.05,.05));coche.caja.position.y=.006*sin(e*31)*lim(1-abs(vel)*.1,.25,1)*.4-abs(coche.lad)*.05
  coche.quien.update(e,dt,{silla:.40,detalle:1,agarre:[e>5&&e<SALE+1.5?undefined:.9,.9],lookYaw:e>4.3&&e<SALE+.9?-.8:0,action:e>5.2&&e<SALE+1.4?'wave':'idle',actionTime:max(0,e-5.2)})
  coche.sombra.position.set(coche.raiz.position.x,coche.raiz.position.y+.012,coche.raiz.position.z);coche.sombra.rotation.set(-PI/2,0,0);coche.sombra.rotateOnWorldAxis(Y,a)
 }
 // ── Cámara ──
 const vertical=()=>camera.aspect<.86
 function encuadrar([alto,metros],nx,ny,util,cam,fov){
  // Coloca a la persona en (nx,ny) de la pantalla, con «metros» en la parte libre.
  const d=metros/util/2/tan(fov*PI/360),r=PI+.02
  cam.position.set(sitio.x+sin(r)*d,sitio.y+alto+.10*min(1,d/3),sitio.z+cos(r)*d);cam.up.set(0,1,0);cam.lookAt(sitio.x,sitio.y+alto,sitio.z)
  cam.rotateOnWorldAxis(Y,atan(nx*tan(fov*PI/360)*camera.aspect));cam.rotateX(-atan(ny*tan(fov*PI/360)))
 }
 function camara(dt=1/60){
  const k=1-exp(-dt*6.5),meta=PLANOS[TAPAS.find(t=>t[0]===tapa)[3]],listo=fase!=='llega'
  plano=plano.map((a,i)=>mez(a,(fase==='hace'?meta:PLANOS.cuerpo)[i],quieto()?1:k))
  const panel=fase==='hace'||fase==='llega'&&edad>7.4,ver=vertical(),destino=panel?(ver?[0,.46]:[-.40,0]):[0,0];lado=lado.map((a,i)=>mez(a,destino[i],quieto()?1:1-exp(-dt*5)))
  const fov=ver?40:32,util=ver?mez(.86,.47,lado[1]/.46):.88
  encuadrar(plano,lado[0],lado[1],util,auxiliar,fov);camera.fov=fov;camera.position.copy(auxiliar.position);camera.quaternion.copy(auxiliar.quaternion)
  if(!listo){
   const e=edad
   if(e<1.62){
    // A ras de cuneta, siguiendo el coche con la mirada
    camera.position.set(231.7,.62+floorAt(231.7,163),163.4);camera.fov=mez(30,ver?66:52,suave((e-.5)/1.1));mira.copy(coche.raiz.position);mira.y+=.75;camera.lookAt(mira);camera.rotateZ(.02*sin(e*2))
   }else{
    const u=suave((e-SALE-.75)/1.75);camera.position.set(mez(235.4,auxiliar.position.x,u),mez(1.05,auxiliar.position.y,u),mez(ver?169.3:171.4,auxiliar.position.z,u));camera.fov=mez(ver?52:38,fov,u)
    q2.copy(auxiliar.quaternion);q.setFromAxisAngle(Y,PI);camera.up.set(0,1,0);v.copy(coche.raiz.position);
    // Acompaña un poco al coche y se queda con quien ha bajado
    mira.set(mez(235.4,v.x,.30*(1-suave((e-SALE)/.8))*suave((v.z-168)/6)),1.02,sitio.z);camera.lookAt(mira);camera.quaternion.slerp(q2,u)
    const tiembla=quieto()?0:.006*exp(-abs(e-2.5)*3);camera.rotateZ(tiembla*sin(e*50))
   }
  }else if(!quieto())camera.position.y+=.006*sin(edad*.7)
  if(fase==='entra'){const u=suave((edad-BRINCO)/1.2);camera.position.z-=.6*u;camera.fov+=4*u}
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 }
 // ── Retratos de cada opción, con la misma persona que se está haciendo ──
 let taller=null
 function estudio(){
  if(taller)return taller
  const s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.1,12),p=crearPersonaje(),sol=new T.DirectionalLight('#fff0dd',2.0),filo=new T.DirectionalLight('#ffe3a2',1.5)
  sol.position.set(-2.4,3.4,4.6);filo.position.set(1.4,3,-4);s.add(sol,filo,new T.HemisphereLight('#f4f4ff','#e8c8b0',1.25),p.root);p.root.traverse(m=>{m.castShadow=m.receiveShadow=false})
  return taller={s,c,p}
 }
 function retratar(l,[alto,tam],lienzo,{giro=-.42,fondo='#cfe3ee',pose='sonrisa',posar=2,paso=.02,gesto='',cuando=.8,mueve}={}){
  const {s,c,p}=estudio(),n=lienzo.width,pr=renderer.getPixelRatio();if(gesto)p.reset();p.sombrero(!!l?.cabeza);p.aspectar(l);p.root.rotation.y=giro
  // Un retrato en movimiento: se le deja empezar el gesto y se dispara en lo mejor.
  if(gesto){p.atril.director.forzar(gesto,6);posar=Math.round(cuando*30);paso=1/30}
  for(let i=0;i<posar;i++)p.update(1+i*paso,paso,{speed:0,vy:0,grounded:true,portrait:pose,portraitTime:.8,action:'idle',walked:0,focus:true,probador:!!gesto,gaze:0,...mueve?.(i,paso)})
  p.root.traverse(m=>{if(m.isMesh&&m.castShadow)m.castShadow=false})
  p.root.getObjectByName('Mochila').visible=false;p.figura.mallas.equipaje.visible=false
  // En los primeros planos manda la cara, no el cuerpo: se gira lo que haga falta para verla como toca y el encuadre va con ella.
  const cerca=alto>.95?lim((.80-tam)/.18):0;let centro=0
  if(cerca){
   const cara=p.root.getObjectByName('cabeza');p.root.updateMatrixWorld(true);v.set(0,0,1).transformDirection(cara.matrixWorld)
   p.root.rotation.y+=(giro-atan2(v.x,v.z))*cerca;p.root.updateMatrixWorld(true);centro=v.set(0,0,mez(.10,.20,lim((.66-tam)/.3))).applyMatrix4(cara.matrixWorld).x*cerca
  }
  c.left=-tam/2;c.right=tam/2;c.top=tam/2;c.bottom=-tam/2;c.position.set(centro,alto+.25,5);c.lookAt(centro,alto,0);c.updateProjectionMatrix()
  if(gesto){p.atril.reset();p.reset()}
  const lado=n/pr,sombra=renderer.shadowMap.enabled,auto=renderer.shadowMap.autoUpdate;s.background=new T.Color(fondo)
  const antes=new T.Vector4();renderer.getViewport(antes);renderer.shadowMap.autoUpdate=false
  renderer.setViewport(0,0,lado,lado);renderer.setScissor(0,0,lado,lado);renderer.setScissorTest(true);renderer.render(s,c);renderer.setScissorTest(false);renderer.setViewport(antes);renderer.shadowMap.autoUpdate=auto
  const x=lienzo.getContext('2d'),d=renderer.domElement,m=Math.round(lado*pr);x.drawImage(d,0,d.height-m,m,m,0,0,n,n)
 }
 function revelar(cuantos){
  for(let i=0;i<cuantos&&cola.length;i++){const {lienzo,look:l,marco,op}=cola.shift();if(lienzo.isConnected){retratar(l,marco,lienzo,op);lienzo.classList.add('ya')}}
 }
 // Las caritas del modo foto y la prenda del armario, con el aspecto elegido.
 function recuerdos(){
  const css=document.documentElement.style
  if(!aspecto.look){css.removeProperty('--caras');document.body.classList.remove('propio');return}
  const n=128,uno=document.createElement('canvas'),hoja=document.createElement('canvas');uno.width=uno.height=n;hoja.width=n*5;hoja.height=n*2
  const x=hoja.getContext('2d'),l=copia(aspecto.look)
  for(const [i,pose] of ['sonrisa','saludo','guino','risa','calma','curiosa','atenta','asombro','orgullo','nostalgia'].entries()){retratar(l,[1.13,.92],uno,{giro:-.12,fondo:'#bfe0f5',pose,posar:9,paso:.07});x.drawImage(uno,i%5*n,i<5?0:n)}
  css.setProperty('--caras',`url(${hoja.toDataURL('image/png')})`);retratar({...l,cabeza:null},RETRATO.torso,uno);css.setProperty('--prenda',`url(${uno.toDataURL('image/png')})`);document.body.classList.add('propio')
 }
 // ── La ficha ──
 const con=(f)=>{const l=copia(look||BASE);f(l);return l}
 function opciones(){
  const l=look||BASE,o=[],colores=(titulo,lista,actual,f)=>o.push({titulo,colores:lista,actual,f}),fotos=(titulo,lista,marco,clase='',op={},gesto)=>o.push({titulo,fotos:lista,marco,clase,op,gesto})
  const tela=(que,par)=>{colores('Color',TELAS,l[que].colores[0],(l,c)=>{l[que].colores[0]=c});if(par)colores('Segundo color',TELAS,l[que].colores[1],(l,c)=>{l[que].colores[1]=c})}
  // Una fila de retratos para un campo que es un número de orden.
  const fila=(titulo,campo,lista,marco,clase,op,gesto)=>fotos(titulo,lista.map((_,i)=>[titulo+' '+(i+1),(l[campo]||0)===i,l=>{l[campo]=i}]),marco,clase,op,gesto)
  if(tapa==='cuerpo'){
   colores('Piel',PIELES,l.piel,(l,c)=>{l.piel=c});fotos('Complexión',TALLAS.map((_,i)=>[['Fina','Media','Ancha'][i],(l.talla??1)===i,l=>{l.talla=i}]),RETRATO.cuerpo,'tres',{},()=>'posa')
   fotos('Carácter',CARACTERES.map((k,i)=>[PORTES[i],(l.caracter||0)===i,l=>{l.caracter=i},false,{gesto:k.muestra,cuando:[.40,1.5,.72,.85,1.2,1.0][i],pose:['risa','calma','orgullo','asombro','curiosa','risa'][i]}]),[.80,1.66],'tres',{giro:-.30},l=>CARACTERES[l.caracter||0].muestra)
   o.push({titulo:'Voz',voces:VOCES,actual:l.voz||0,f:(l,i)=>{l.voz=i}})
  }
  if(tapa==='cara'){
   const cerca={sinTapa:true}
   fila('Forma','forma',FORMAS,RETRATO.forma,'tres',{...cerca,giro:-.22},()=>'mofletes');fila('Nariz','nariz',NARICES,RETRATO.nariz,'tres bajas',{...cerca,giro:-1.02,pose:'calma'},()=>'asoma');fila('Boca','boca',BOCAS,RETRATO.boca,'tres bajas',{...cerca,giro:-.16},()=>'mofletes')
   const uno=(n,campo,v=1,op)=>[n,l[campo]===v,l=>{l[campo]=l[campo]===v?(typeof v==='string'?'':0):v},true,op]
   fotos('Detalles',[uno('Pecas','pecas'),uno('Mella','mella',1,{pose:'risa',posar:9,paso:.07,giro:-.1}),uno('Tirita','tirita'),uno('Tirita en el moflete','tirita',2,{giro:.30}),uno('Crema de sol','crema'),uno('Quemaduras de sol','quemado'),uno('Lunar','lunar',1,{giro:.1}),uno('Lunar en el pómulo','lunar',2),uno('Gafas','gafas','gafas'),uno('Gafas de sol','gafas','gafasol'),uno('Bigote','bigote'),uno('Bigote de puntas','bigote',2),uno('Perilla','barba',2),uno('Barba','barba'),['Orejas de soplillo',(l.orejas||0)===2,l=>{l.orejas=l.orejas===2?0:2},true,{giro:0}]],RETRATO.detalle,'cinco',{...cerca,giro:-.24},l=>l.gafas?'asoma':'mofletes')
  }
  if(tapa==='ojos'){
   const cerca={sinTapa:true,giro:-.14};fila('Mirada','mirada',MIRADAS,RETRATO.mirada,'',cerca,()=>'asoma');colores('Color de ojos',IRIS,l.ojos,(l,c)=>{l.ojos=c});fila('Cejas','cejas',CEJAS,RETRATO.cejas,'bajas',cerca,()=>'asoma')
  }
  if(tapa==='pelo'){colores('Color',CABELLOS,l.pelo.color,(l,c)=>{l.pelo.color=c});fotos('Peinado',PEINADOS.map(e=>[NOMBRE[e],l.pelo.estilo===e,l=>{l.pelo.estilo=e}]),RETRATO.cabeza,'cinco',{sinTapa:true},l=>LARGO_PELO.includes(l.pelo.estilo)?'melena':['calvo','rapado','cresta'].includes(l.pelo.estilo)?'rasca':'flequillo')}
  if(tapa==='arriba'){fotos('Prenda',ARRIBA.map(e=>[NOMBRE[e],l.arriba.tipo===e,l=>{l.arriba.tipo=e}]),RETRATO.torso,'tres',{},l=>l.arriba.tipo==='vestido'?'gira':'camiseta');tela('arriba',true);fotos('Dibujo',DIBUJOS.map((d,i)=>['Dibujo '+(i+1),l.arriba.dibujo===d,l=>{l.arriba.dibujo=d}]),[.70,.34],'mini')}
  if(tapa==='abajo'){fotos('Prenda',ABAJO.map(e=>[NOMBRE[e],l.arriba.tipo!=='vestido'&&l.abajo.tipo===e,l=>{l.abajo.tipo=e;if(l.arriba.tipo==='vestido')l.arriba.tipo='tirantes'}]),RETRATO.piernas,'',{},l=>l.abajo.tipo==='falda'?'gira':'posa');tela('abajo',true);fotos('Dibujo',DIBUJOS.map((d,i)=>['Dibujo '+(i+1),l.abajo.dibujo===d,l=>{l.abajo.dibujo=d}]),[.46,.30],'mini')}
  if(tapa==='pies'){fotos('Calzado',PIES.map(e=>[NOMBRE[e],l.pies.tipo===e,l=>{l.pies.tipo=e}]),RETRATO.pies,'tres',{},()=>'zapato');tela('pies',true)}
  if(tapa==='cabeza'){fotos('Sombrero',CABEZA.map(e=>[NOMBRE[e],(l.cabeza?.tipo||'')===e,l=>{l.cabeza=e?{tipo:e,colores:l.cabeza?.colores||[0xe5503c,0xfff6e4]}:null}]),[1.18,1.02],'',{},l=>!l.cabeza||l.cabeza.tipo==='flor'?'melena':'calarse');if(l.cabeza)tela('cabeza',true)}
  return o
 }
 let grupos=[]
 function pintarFicha(entera=true){
  const cuerpo=$('crCuerpo'),nuevos=opciones(),iguales=!entera&&nuevos.length===grupos.length
  grupos=nuevos;cola=[]
  if(!iguales){
   cuerpo.innerHTML=nuevos.map((g,i)=>`<div class="crGrupo" role="group" aria-label="${g.titulo}">${g.voces?`<div class="crVoces">${Array.from({length:g.voces},(_,j)=>`<button data-op="${i}.${j}" title="Voz ${j+1}" aria-label="Voz ${j+1}">${onda(j)}</button>`).join('')}</div>`:g.colores?`<div class="crColores" style="--n:${g.colores.length===9?9:7}">${g.colores.map((c,j)=>`<button data-op="${i}.${j}" style="--c:${css(c)}" aria-label="${g.titulo} ${j+1}"></button>`).join('')}</div>`
    :`<div class="crFotos ${g.clase}">${g.fotos.map(([n],j)=>`<button data-op="${i}.${j}" title="${n}" aria-label="${n}"><canvas width="${g.clase==='mini'?96:168}" height="${g.clase==='mini'?96:168}"></canvas></button>`).join('')}</div>`}</div>`).join('')
   cuerpo.scrollTop=0
  }
  nuevos.forEach((g,i)=>(g.voces?Array.from({length:g.voces},(_,j)=>j):g.colores||g.fotos).forEach((o,j)=>{
   const b=cuerpo.querySelector(`[data-op="${i}.${j}"]`);b.setAttribute('aria-pressed',String(g.colores||g.voces?o===g.actual:!!o[1]))
   if(g.fotos){const l=con(g.fotos[j][3]?l=>{const quita=l=>{o[2](l)};if(!o[1])quita(l)}:o[2]);if(g.op?.sinTapa)l.cabeza=null;cola.push({lienzo:b.firstChild,look:l,marco:g.marco,op:{...g.op,...g.fotos[j][4]}})}
  }))
  for(const b of raiz.querySelectorAll('[data-tapa]'))b.setAttribute('aria-selected',String(b.dataset.tapa===tapa))
  $('crAnahi').setAttribute('aria-pressed',String(!look))
 }
 // Se encoge, cambia y sale con un salto: el cambio pasa en el punto más bajo.
 function poner(nuevo,{gira=false,cara='sonrisa',son='broche',entera=false,gesto=''}={}){
  look=nuevo;ocio=7;reaccion=cara;desde=edad;audio.fx(son)
  if(quieto()){mostrar();pintarFicha(entera);return}
  golpeV=-5.4;if(gira)vuelta+=2*PI;cambio={t:edad+.085,gesto};pintarFicha(entera)
 }
 let jugadora=null
 function mostrar(){jugadora.sombrero(!!look?.cabeza);jugadora.camiseta(false);jugadora.aspectar(look)}
 // Una onda por voz: cuanto más aguda, más apretada.
 const onda=j=>{const f=[1,1.45,.72,.48][j],p=[];for(let i=0;i<=56;i++){const x=6+i*52/56,u=i/56;p.push(x.toFixed(1)+' '+(32-19*sin(PI*u)**1.4*sin(u*2*PI*3.4*f)).toFixed(1))}return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M${p.join('L')}"/></svg>`}
 const caras={cuerpo:'orgullo',pelo:'asombro',cara:'guino',ojos:'asombro',arriba:'risa',abajo:'orgullo',pies:'curiosa',cabeza:'sonrisa'}
 function elegir(i,j){
  const g=grupos[i],l=copia(look||BASE)
  if(g.voces){g.f(l,j);audio.voz?.(j);return poner(l,{cara:'saludo',son:'vozAnahi'})}
  if(g.colores)g.f(l,g.colores[j]);else g.fotos[j][2](l)
  poner(l,{gesto:g.gesto?.(l),cara:g.colores?'sonrisa':caras[tapa],son:g.colores?'placa':tapa==='pelo'?'plop':['cara','ojos','cuerpo'].includes(tapa)?'tap':'broche',entera:tapa==='cabeza'})
 }
 function montar(){
  if(montado)return;montado=true
  raiz.innerHTML=`<div class="crFicha"><header><label><span class="oculto">Nombre</span><input id="crNombre" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><button id="crDado" title="Al azar" aria-label="Al azar">${picto('dado')}</button><button id="crAnahi" title="Anahí" aria-label="Jugar con Anahí"><canvas width="112" height="112"></canvas></button></header>
   <div class="crTapas" role="tablist">${TAPAS.map(([id,p,n])=>`<button role="tab" data-tapa="${id}" title="${n}" aria-label="${n}">${picto(p)}</button>`).join('')}</div><div id="crCuerpo" role="tabpanel"></div>
   <footer><button id="crListo">${picto('entrar')}<span>¡Al camping!</span></button></footer></div>`
  raiz.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||fase!=='hace')return
   if(b.dataset.op){b.animate?.([{scale:'.88'},{scale:'1.06',offset:.6},{scale:'1'}],{duration:quieto()?1:220});elegir(...b.dataset.op.split('.').map(Number))}
   else if(b.dataset.tapa){tapa=b.dataset.tapa;audio.fx('chapa');if(tapa!=='cuerpo')vuelta=Math.round(vuelta/2/PI)*2*PI;giro=0;pintarFicha()}
   else if(b.id==='crDado'){if(!escrito)$('crNombre').value=nombre=NOMBRES[Math.floor(Math.random()*NOMBRES.length)];b.firstChild.animate?.([{rotate:'0deg'},{rotate:'360deg'}],{duration:quieto()?1:420,easing:'cubic-bezier(.3,1.5,.5,1)'});{const l=alAzar();audio.voz?.(l.voz);poner(l,{gira:true,cara:'risa',son:'tachan',entera:true,gesto:CARACTERES[l.caracter].muestra})}}
   else if(b.id==='crAnahi'){if(!escrito)$('crNombre').value=nombre='Anahí';audio.voz?.(0);poner(null,{gira:true,cara:'saludo',son:'vozAnahi',entera:true})}
   else if(b.id==='crListo')terminar()
  })
  $('crNombre').oninput=e=>{const l=limpiarNombre(e.target.value);if(l!==e.target.value)e.target.value=l;nombre=l;escrito=!!l.trim()}
  $('crNombre').onfocus=e=>e.target.select();$('crNombre').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')e.target.blur()}
  raiz.addEventListener('pointerdown',e=>{if(e.target!==raiz)return;if(fase==='llega')return saltar();agarre={id:e.pointerId,x:e.clientX,g:giro};raiz.setPointerCapture(e.pointerId)})
  raiz.addEventListener('pointermove',e=>{ojeada.x=e.clientX/innerWidth*2-1;ojeada.y=1-e.clientY/innerHeight*2;ojeada.t=0;if(agarre?.id===e.pointerId){giro=agarre.g+(e.clientX-agarre.x)*.013}})
  raiz.addEventListener('lostpointercapture',()=>{agarre=null})
 }
 function abrirFicha(){
  fase='hace';edad=0;desde=0;raiz.classList.add('crAbierta');pintarFicha();cola.unshift({lienzo:$('crAnahi').firstChild,look:null,marco:[1.12,.80]});audio.fx('plegar')
  // Al quedarse en la puerta, el mundo sigue; solo se retira el coche.
  if(coche){coche.raiz.visible=coche.sombra.visible=false}
 }
 function saltar(){if(fase==='llega'){mostrarQuien();for(const [n] of ruidos)sonados.add(n);abrirFicha()}}
 function mostrarQuien(){jugadora.root.visible=true}
 function terminar(){
  if(fase!=='hace')return
  fase='entra';edad=0;andado=0;if(!quieto()){golpeV=-6.4;cambio=null;jugadora.atril.director.forzar('fuerza',1.0)}
  raiz.classList.remove('crAbierta');vuelta=giro=0;audio.fx('bell');document.activeElement?.blur()
  if(quieto())acabar()
 }
 function acabar(){if(fase==='fin')return;fase='fin';alListo(look?copia(look):null,limpiarNombre(nombre).trim()||'Anahí')}
 const ruidos=[['llega',0,'cocheLlega'],['freno',3.95,'freno'],['puerta',4.62,'door'],['claxon',5.35,'claxon'],['va',SALE-.05,'cocheVa'],['risa',7.0,'risa']]
 return {recuerdos,
  get visible(){return visible},get sitio(){return sitio},get rumbo(){return rumbo},get fase(){return fase},get edad(){return edad},get pendientes(){return cola.length},get look(){return look},get coche(){return coche},
  abrir(persona,{llegada=true}={}){
   montar();jugadora=persona;visible=true;raiz.hidden=false;raiz.classList.remove('crAbierta');look=aspecto.look?copia(aspecto.look):null;nombre=aspecto.nombre;escrito=nombre!=='Anahí';$('crNombre').value=nombre
   tapa='cuerpo';edad=0;giro=giroV=vuelta=golpe=golpeV=andado=0;sonados.clear();plano=[...PLANOS.cuerpo];lado=[0,0];cambio=null;desde=0;reaccion='sonrisa';sitio.set(SITIO[0],floorAt(...SITIO),SITIO[1]);rumbo=PI;mostrar();conCoche=llegada&&!quieto()
   if(conCoche){coche??=crearCoche();coche.raiz.visible=coche.sombra.visible=true;coche.s=0;coche.v=0;coche.cab=coche.cabV=coche.lad=coche.ladV=0;fase='llega';moverCoche(.001,0);jugadora.root.visible=false;estudio();try{renderer.compile(taller.s,taller.c)}catch{}}
   else{if(coche)coche.raiz.visible=coche.sombra.visible=false;abrirFicha()}
  },
  cerrar(){visible=false;raiz.hidden=true;cola=[];if(jugadora){jugadora.root.scale.setScalar(1);jugadora.soltar()}if(coche)coche.raiz.visible=coche.sombra.visible=false},
  // Devuelve la pose de este cuadro, como la portada
  gesto(motion){
   const e=edad;motion.focus=motion.probador=true
   if(fase==='llega'){const x=coche.raiz.position,a=atan2(x.x-sitio.x,x.z-sitio.z)-rumbo;motion.gaze=lim(atan2(sin(a),cos(a)),-.75,.75);motion.portrait=e>SALE+1.7?'sonrisa':'risa';motion.portraitTime=1;return e>5.3&&e<8?['wave',e-5.3]:null}
   if(fase==='entra'){const v=e-BRINCO;if(v<.05){motion.portrait='risa';motion.portraitTime=.3+e;motion.speed=0;return null}motion.speed=2.1*suave((v-.10)/.3);motion.walked=motion.speed*vez;motion.portrait='';motion.focus=false;return motion.speed>.05?['walk',e]:null}
   const d=e-desde;motion.portrait=d<2.1?reaccion:'sonrisa';motion.portraitTime=d<2.1?max(.12,d):1+d;{// Mira a donde anda el dedo o el ratón, y enseguida vuelve a quien juega.
    const w=(1-suave((ojeada.t-.9)/.5))*(quieto()?0:1);motion.gaze=lim(-giro,-.6,.6)*.7*(1-w)+w*lim((ojeada.x-lado[0])*.44-giro,-.52,.52);motion.gazePitch=w*lim((lado[1]+.22-ojeada.y)*.26,-.16,.26)}
   return d<1.5&&reaccion==='saludo'?['wave',d]:null
  },
  actualizar(dt,persona){
   if(!visible)return;edad+=dt;vez=dt;ojeada.t+=dt
   // Si nadie toca nada, se entretiene a su manera.
   if(fase==='hace'&&!quieto()&&(ocio-=dt)<0){ocio=5+Math.random()*4;const d=persona.atril.director,lejos=['cuerpo','abajo','pies'].includes(tapa),l=(lejos?CARACTERES[look?.caracter||0].gestos:OCIO).filter(n=>GESTOS[n]&&!GESTOS[n].mucho&&!NO.includes(n));if(!d.actual)d.forzar(l[Math.random()*l.length|0])}
   if(fase==='llega'){
    for(const [n,s,id] of ruidos)if(edad>=s&&!sonados.has(n)){sonados.add(n);audio.fx(id)}
    moverCoche(dt,edad);persona.root.visible=edad>4.4;if(edad>8.05&&!raiz.classList.contains('crAbierta')){tapa='cuerpo';raiz.classList.add('crAbierta');pintarFicha()}
    if(edad>FIN){const c=cola;fase='hace';edad=0;desde=-3;cola=c;cola.unshift({lienzo:$('crAnahi').firstChild,look:null,marco:[1.12,.80]});coche.raiz.visible=coche.sombra.visible=false}
   }
   if(cambio&&edad>=cambio.t){const g=cambio.gesto;cambio=null;mostrar();golpeV+=9.2;if(g)persona.atril.director.forzar(g)}
   golpeV+=(-golpe*330-golpeV*15)*dt;golpe+=golpeV*dt;const g=lim(golpe,-.30,.34);persona.root.scale.set(1-g*.45,1+g,1-g*.45)
   if(!agarre)giro*=exp(-dt*.7)
   giroV=mez(giroV,vuelta+giro,quieto()?1:1-exp(-dt*(abs(vuelta+giro-giroV)>1?8:13)));rumbo=PI+giroV
   if(fase==='entra'&&edad>BRINCO){const e=edad-BRINCO;rumbo=PI*(1-suave(e/.42))-.32*suave(e/.42);if(e>.10){const w=2.1*suave((e-.10)/.3);sitio.x+=sin(rumbo)*w*dt;sitio.z+=cos(rumbo)*w*dt}if(e>1.25)acabar()}
   sitio.y=floorAt(sitio.x,sitio.z)
   if(cola.length&&(fase==='hace'||edad>8.1))revelar(2)
  },
  camara,
  tecla(e){
   if(fase==='llega'){if(['Enter','Space','Escape'].includes(e.code))saltar();return true}
   if(['ArrowLeft','ArrowRight'].includes(e.code)&&!raiz.contains(document.activeElement)){giro+=e.code==='ArrowLeft'?-.4:.4;return true}
   return false
  },
  get taller(){return taller},retratar,saltar,elegir,poner,abrirTapa(id){tapa=id;pintarFicha()},revelar,terminar
 }
}
