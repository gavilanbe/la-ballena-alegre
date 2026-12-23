import * as T from 'three'
import {places} from './model.js'

// Recuerdos imaginarios, en claros y rincones que se pueden alcanzar a pie.
// Las dos primeras chapas asoman a ambos lados del camino desde la N5.
const piezas=[
 ['Sol de julio','sol','#E66B23',235.31,248.28,'En la N5, busca el brillo a la derecha del camino de tierra.'],
 ['Pino piñonero','pino','#13855F',229.35,253.55,'Desde la N5 sigue el camino de tierra hacia poniente. Mira a la izquierda.'],
 ['Macedonia','naranja','#EA5937',225.16,223.41,'Busca en el extremo de la fila de bancos del supermercado.'],
 ['Primer baño','ola','#177FB9',234.71,219.51,'Al salir de recepción, mira hacia la avenida de los pinos.'],
 ['Media luna','luna','#3D518F',174.83,186.32,'Pasea junto al muro de Jonás, entre la pista de baile y el locutorio.'],
 ['La viajera','gaviota','#3389A2',210.89,140.62,'Sigue el camino al norte de la torre hacia el cruce de la entrada.'],
 ['Sierra azul','montaña','#377B93',341.71,167.68,'Bordea por el sur las pistas de tenis cercanas a la entrada.'],
 ['Bajo los pinos','pino','#417446',466.76,148.1,'Desde los aseos del norte, sigue el sendero que sube entre los árboles.'],
 ['Gol de verano','pelota','#C84231',538.89,50.88,'Busca en el costado oeste del campo de fútbol, cerca de la portería.'],
 ['La palmera','palmera','#018B80',550.22,116.15,'Al sur de las casitas de las pistas, examina el sendero entre árboles.'],
 ['Brisa de levante','barco','#235893',565.84,187.31,'Sigue la hilera de casetas de levante hasta la primera curva.'],
 ['Aleta azul','ballena','#006B9B',549.87,210.7,'En la calle de los avances oscuros, mira bajo las copas.'],
 ['Jardín del bar','flor','#D94A68',562.46,320.76,'Rodea el parterre de la palmera, al oeste del bar de levante.'],
 ['La estrella','estrella','#DD5039',591.94,359.82,'Tras los columpios de levante, rodea el pino en dirección a la playa.'],
 ['Sombra fresca','montaña','#52733D',398.89,321.22,'En los aseos del este, busca en la esquina junto al cruce de caminos.'],
 ['Sorbito','naranja','#F07912',276.04,259.27,'De la N5 a los aseos del centro, mira junto al seto de las caravanas.'],
 ['A contraluz','sol','#CB4430',250.81,281.21,'Cruza la avenida del pinar hacia el mar y mira al este.'],
 ['Margarita','flor','#CE4952',139.61,311.16,'Sigue el caminito de los agaves al sur de los aseos de poniente.'],
 ['Ola pequeña','ola','#00A2A0',87.85,263.86,'Recorre la calle de tierra entre la piña y el cruce del oeste.'],
 ['Al anochecer','luna','#5D4888',113.19,376.65,'En poniente, explora el claro junto a los setos de las parcelas del sur.'],
 ['A remojo','pez','#007CA6',163.67,427.35,'Pasa por delante de las duchas blancas en dirección al oeste.'],
 ['Rayas de jabón','pelota','#C43C63',224.25,363.28,'Desde la lavandería mira hacia los pinos del oeste, junto al parque.'],
 ['Rumbo al mar','barco','#18528E',202.74,389.63,'Busca en el borde occidental del parque grande, hacia los setos.'],
 ['Noche de baile','estrella','#A0489B',236.45,406.28,'A un lado del escenario, donde se acaba la terraza.'],
 ['Pez limón','pez','#009785',285.41,410.44,'Pasa por las duchas frente a la terraza y busca las hamacas junto a la piscina redonda.'],
 ['La ballena','ballena','#2269AB',308.82,399.88,'Busca entre la fuente de las piscinas y el porche de las casitas.'],
 ['A la sombra','palmera','#087767',428.52,397.72,'Recorre el paso entre las dos hileras de casetas de playa.'],
 ['Vuelo salado','gaviota','#137F9B',456.28,469.87,'Al salir por el paso de playa al este de la Murtra, sigue las tablas.'],
 ['Cometa de rombos','cometa','#D95531',413.62,509.91,'Desde la pasarela de la Murtra, cruza la arena hacia el sureste.'],
 ['Caracola rosada','caracola','#DF684E',169.9,541.15,'Busca donde rompen las olas, al este del espigón de piedra.'],
 ['Cámara de carrete','camara','#376D86',290.38,347.28,'Sigue desde las cocinas del restaurante hacia los pinos del norte y mira hacia arriba.'],
 ['Radio de bolsillo','radio','#DA8B17',49.17,284.06,'En las parcelas de poniente, busca una calle al sur de la piña, cerca de las caravanas.'],
 ['Pato hinchable','flotador','#E9AD1C',336.54,438.46,'En la piscina de formas curvas, sigue el césped junto a la valla de la playa.']
]
export const hallazgos=piezas.map(([nombre,simbolo,color,x,z,pista],i)=>{
 const cerca=places.reduce((a,b)=>(b.x-x)**2+(b.z-z)**2<(a.x-x)**2+(a.z-z)**2?b:a)
 const tipo=i<28?'chapa':'tesoro',id=(i<28?'c':'t')+String(i<28?i+1:i-27).padStart(2,'0')
 return {id,tipo,nombre,pista,x,z,zona:cerca.id,color,simbolo}
})

const {PI,sin,cos,min,max,sqrt}=Math,tau=2*PI
const marfil='#fff2ca',tinta='#16384a',dorado='#ffcf48',rosa='#fa7761',azul='#47c4cc'
const laminas=new Map(),iconos=new Map()
// Motivos esmaltados. Se usa el mismo original para la textura de la chapa
// y para la miniatura del álbum, sin cargar ilustraciones externas.
export function lamina(h){
 if(laminas.has(h.id))return laminas.get(h.id)
 const cv=document.createElement('canvas'),c=cv.getContext('2d')
 cv.width=cv.height=256
 c.translate(128,128)
 c.lineJoin=c.lineCap='round'
 function path(p,f,b,w=4){
  const u=new Path2D(p)
  if(f){c.fillStyle=f;c.fill(u)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(u)}
 }
 function oval(x,y,r,f,ry=r,g=0){
  c.beginPath();c.ellipse(x,y,r,ry,g,0,tau);c.fillStyle=f;c.fill()
 }
 function circ(r,f,w=4){
  c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 function rayos(n,r,w,u,col){
  c.save()
  for(let i=0;i<n;i++){oval(0,-r,w,col,u);c.rotate(tau/n)}
  c.restore()
 }
 function caja(x,y,w,d,r,f){
  c.beginPath();c.roundRect(x,y,w,d,r);c.fillStyle=f;c.fill()
 }
 function estrella(x,y,s,f,n=5){
  c.beginPath()
  for(let j=0;j<2*n;j++){
   let a=j*PI/n,r=s*(j%2?.46:1)
   c.lineTo(x+r*sin(a),y-r*cos(a))
  }
  c.closePath();c.fillStyle=f;c.fill()
 }
 const o=h.tipo==='chapa'
 if(o){
  rayos(21,111,12,16,'#875328')
  rayos(21,111,11,14,'#f8b745')
  rayos(21,111,5,14,'#ffec9e')
  oval(0,0,113,'#b9752d')
 }else{
  estrella(0,0,127,'#f7b632',10)
  rayos(10,110,7,9,'#ffd966')
 }
 oval(0,0,109,'#ffe294')
 oval(0,0,105,'#673c20')
 oval(0,0,102,h.color)
 circ(97,marfil,3)
 circ(67,marfil,1.8)
 estrella(-79,13,7,marfil,4);estrella(79,13,7,marfil,4)
 const titulo=h.nombre.toLocaleUpperCase('es'),paso=min(.197,2.52/titulo.length)
 c.textAlign='center';c.textBaseline='middle'
 c.save();c.fillStyle=marfil;c.font='900 '+(paso<.166?14:16)+'px Arial, sans-serif'
 c.rotate(-paso*(titulo.length-1)/2)
 for(let letra of titulo){c.fillText(letra,0,-81,14);c.rotate(paso)}
 c.restore()
 c.font='900 17px Arial, sans-serif';c.fillStyle=marfil;c.fillText('· 2005 ·',0,81)
 for(let k of [-1,1])for(let i=0;i<3;i++)oval(k*(43+i*9),68-i*8,2.5,marfil)
 c.save()
 switch(h.simbolo){
 case 'sol':
  c.rotate(.05)
  rayos(12,48,4.6,11,marfil);oval(0,0,32,marfil);oval(0,0,26,dorado)
  path('M-16 -5 Q-11 -16 -6 -5 M6 -5 Q11 -16 16 -5 M-12 7 Q0 20 12 7',null,tinta,4)
  break
 case 'ola':
  oval(15,-26,20,dorado)
  path('M-58 1 Q-44 12 -23 -21 Q-1 -54 27 -32 Q-4 -28 6 -4 Q13 14 55 9 Q37 42 2 44 Q-47 44 -58 1Z',marfil)
  path('M-52 10 Q-36 23 -16 -8 Q-11 13 13 21 Q28 26 41 22 Q20 42 -11 37 Q-41 31 -52 10Z',azul)
  oval(39,-14,5,marfil);oval(51,-2,3,marfil)
  break
 case 'pino':
  oval(24,-28,20,dorado)
  path('M-15 39 L-12 -14 L-9 -14 L-6 39 Q20 39 36 45 Q-3 62 -45 43Z',marfil)
  for(const [x,y,a,b] of [[-13,-29,26,17],[-29,-16,27,17],[5,-12,32,19],[-14,-6,39,12]])oval(x,y,a,marfil,b)
  path('M-10 15 L14 -9 M-11 22 L-32 -4',null,marfil,5);estrella(46,8,7,dorado,4)
  break
 case 'ballena':
  path('M-52 -3 Q-34 -33 -7 -12 Q20 12 30 -9 Q23 -19 19 -29 Q33 -29 40 -17 Q47 -29 57 -23 Q54 -11 44 -7 Q40 33 0 42 Q-51 48 -52 -3Z',marfil)
  path('M-43 18 Q-14 40 14 25 Q-9 47 -43 25Z',azul)
  oval(-33,4,5,tinta);oval(-32,2,1.8,marfil)
  path('M-20 -26 Q-20 -42 -34 -40 M-20 -26 Q-17 -48 -4 -43',null,marfil,6)
  estrella(9,-42,7,dorado,4);break
 case 'estrella':
  c.rotate(.18);estrella(0,0,59,marfil);estrella(0,0,44,dorado);estrella(0,0,19,h.color)
  c.rotate(PI/5);rayos(5,40,4,8,marfil);break
 case 'barco':
  oval(29,-24,18,dorado)
  path('M-47 18 H48 L30 36 H-27Z M-6 -50 L-6 10 H-44Z M1 -38 L36 10 H1Z',marfil)
  path('M-37 41 Q-24 35 -12 41 T12 41 T36 41',null,azul,5);break
 case 'flor':
  rayos(8,33,12.5,24,marfil);oval(0,0,23,h.color);oval(0,0,19,dorado);rayos(7,11,2.6,2.6,'#de7f29');break
 case 'naranja':
  oval(-4,7,41,marfil);oval(-4,7,34,dorado)
  c.save();c.translate(-4,7)
  for(let i=0;i<8;i++){path('M0 0 L34 0',null,marfil,4);c.rotate(PI/4)}
  c.restore()
  path('M-2 -37 Q11 -62 38 -47 Q24 -25 -2 -37Z','#91cf82')
  break
 case 'palmera':
  oval(17,-2,29,dorado)
  path('M-49 32 Q-2 17 48 32 Q23 65 -20 51Z',marfil)
  path('M-20 30 Q-21 4 -8 -18',null,tinta,8)
  for(let a of [-1.76,-.88,0,.93,1.78]){
   c.save();c.translate(-9,-16);c.rotate(a)
   path('M0 2 Q-19 -16 0 -43 Q3 -20 0 2Z',marfil);c.restore()
  }break
 case 'pez':
  path('M-52 0 Q-20 -48 24 -13 L50 -32 V32 L24 14 Q-18 46 -52 0Z',marfil)
  oval(-27,-3,6,tinta);path('M-9 -20 Q6 -2 -9 22 M6 -16 Q18 0 6 16',null,h.color,6)
  oval(-29,-35,7,dorado);oval(-11,-45,4,dorado);break
 case 'luna':
  path('M1 -50 C-56 -41 -58 43 2 48 Q37 50 51 9 Q-7 32 1 -50Z',marfil)
  estrella(27,-22,19,dorado);estrella(1,-2,7,dorado);break
 case 'pelota':
  oval(0,0,49,marfil)
  for(let i=0;i<5;i++){
   path('M0 -47 L12 -38 L8 -26 L-8 -26 L-12 -38Z',tinta)
   path('M0 -26 L0 -10',null,tinta,3)
   c.rotate(tau/5)
  }
  path('M0 -17 L17 -5 L10 14 L-10 14 L-17 -5Z',tinta)
  break
 case 'gaviota':
  oval(3,3,37,dorado)
  path('M-57 -19 Q-32 -35 0 -7 Q28 -37 57 -19 Q26 -13 0 16 Q-13 -6 -57 -19Z',marfil,tinta,3)
  path('M-34 25 Q-21 21 -10 26 T14 26 T36 26',null,marfil,5)
  break
 case 'montaña':
  oval(23,-22,20,dorado)
  path('M-55 21 L-17 -41 L10 0 L29 -18 L55 21Z',marfil)
  path('M-38 20 L-17 -17 L-12 -7 L-6 -11 L14 20Z',azul)
  path('M-38 32 H39 M-23 42 H24',null,marfil,5);break
 case 'cometa':
  path('M0 -55 L44 -13 L0 33 L-44 -13Z',marfil)
  path('M0 -55 L44 -13 H0Z M-44 -13 H0 V33Z',dorado)
  path('M0 32 Q20 44 0 54',null,marfil,4);path('M-2 38 L18 51 L20 36 L-4 49Z',azul);break
 case 'caracola':
  path('M-32 31 C-65 -4 -44 -46 0 -48 Q55 -44 49 12 Q43 49 -6 48 Q-22 52 -48 44Z',marfil)
  path('M-26 35 C37 48 60 -27 4 -32 C-34 -39 -37 17 -4 12 Q18 7 3 -8',null,rosa,9);break
 case 'camara':
  caja(-52,-28,104,64,10,marfil);caja(-34,-37,25,11,3,rosa);caja(-51,-5,102,34,4,tinta)
  oval(7,6,26,marfil);oval(7,6,21,tinta);oval(7,6,14,azul);oval(13,1,6,marfil)
  caja(26,-22,18,8,2,rosa);break
 case 'radio':
  path('M-30 -14 L25 -52',null,marfil,5)
  caja(-52,-23,104,66,8,tinta);caja(-48,-19,96,59,5,marfil)
  oval(-18,10,23,tinta);oval(-18,10,15,h.color)
  caja(11,-8,30,10,3,tinta);oval(27,22,10,rosa);break
 case 'flotador':
  oval(-2,20,53,tinta,25);oval(-2,20,48,marfil,19);oval(-2,15,28,h.color,9)
  oval(20,-12,26,marfil);oval(29,-16,4,tinta);oval(43,-5,15,rosa,6);break
 }
 c.restore()
 const glint=c.createLinearGradient(-53,-107,46,74)
 glint.addColorStop(0,'#fff9');glint.addColorStop(.33,'#fff0');glint.addColorStop(.81,'#24110300');glint.addColorStop(1,'#48220c2b')
 oval(0,0,102,glint)
 laminas.set(h.id,cv)
 return cv
}
export function iconoHallazgo(h){
 if(!iconos.has(h.id))iconos.set(h.id,lamina(h).toDataURL('image/png'))
 return iconos.get(h.id)
}

import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Lo que se refleja en la chapa: el cielo, el sol y los pinos del horizonte. Al andar, resbala por el esmalte.
const espejos={},esmaltes=[]
// Dos vistas del mismo cielo: entera, para el latón; y solo lo que deslumbra, para sumarlo al esmalte sin comerse el color.
function reflejo(solo){
 if(espejos[+!!solo])return espejos[+!!solo]
 const cv=document.createElement('canvas'),c=cv.getContext('2d');cv.width=512;cv.height=256
 let g=c.createLinearGradient(0,0,0,256)
 for(const [k,q] of solo?[[0,'#0a1218'],[.34,'#16232b'],[.468,'#3d4038'],[.50,'#000'],[1,'#000']]:[[0,'#3f86c4'],[.30,'#8cc4e6'],[.47,'#f4efd9'],[.50,'#6b5a34'],[.62,'#8a6b3e'],[1,'#3b2a18']])g.addColorStop(k,q)
 c.fillStyle=g;c.fillRect(0,0,512,256);c.fillStyle=solo?'#000':'#2f4a2c'
 for(let i=0;i<34;i++){const x=(i*61.8)%512,w=16+(i*7)%22;c.beginPath();c.ellipse(x,121-(i*5)%9,w,8+(i*3)%7,0,0,tau);c.fill();c.fillRect(x-2,118,4,14)}
 for(const [x,y,r] of [[130,58,46],[392,74,30]]){g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'#fffdf0');g.addColorStop(.34,solo?'#fff0c4b0':'#fff6cfdd');g.addColorStop(1,'#fff6cf00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 c.fillStyle=solo?'#e8f1f570':'#fffdf4b0';for(const [x,y,w,h] of [[250,44,74,11],[288,60,52,8],[20,88,60,8],[455,30,50,9]]){c.beginPath();c.ellipse(x,y,w,h,-.10,0,tau);c.fill()}
 const e=espejos[+!!solo]=new T.CanvasTexture(cv);e.colorSpace=T.SRGBColorSpace;e.mapping=T.EquirectangularReflectionMapping
 return e
}
// De noche no hay cielo que reflejar.
export function reflejar(k){for(const m of esmaltes)m.reflectivity=m.refleja*k}
// Borde estampado en 21 dientes. El perfil se cierra también por detrás,
// donde el mismo motivo queda orientado correctamente al girar.
const PERFIL=[
 [.171,.031,0],[.178,.03,0],[.184,.025,.002],[.188,.013,.004],
 [.19,-.023,.014],[.194,-.033,.017],[.191,-.038,.017],[.186,-.035,.013],
 [.18,-.021,.008],[.172,-.012,0]
]
function aroChapa(n,anillos=PERFIL){
 const pos=[],idx=[]
 for(let k=0;k<anillos.length;k++)for(let j=0;j<n;j++){
  const [r,h,d]=anillos[k],a=tau*j/n,f=.5+.5*cos(a*21)
  const radio=r+d*f
  pos.push(radio*cos(a),radio*sin(a),h-f*d*.14)
  if(k){
   const b=k*n+j,c=k*n+((j+1)%n)
   idx.push(b-n,b,c,c,c-n,b-n)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
}
let filo=null
function laton(){if(!filo){filo=new T.MeshPhongMaterial({color:'#e9a93c',shininess:70,specular:'#fff1cd',emissive:'#33190a',side:T.DoubleSide,envMap:reflejo(),combine:T.MixOperation,reflectivity:.42});esmaltes.push(filo);filo.refleja=.42}return filo}
const esmalte=map=>{map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const m=new T.MeshPhongMaterial({map,shininess:70,specular:'#8f8068',emissive:'#303030',emissiveMap:map,envMap:reflejo(true),combine:T.AddOperation,reflectivity:.55});esmaltes.push(m);m.refleja=.55;return m}
function moldeChapa(){
 const n=21*6,pos=[],tex=[],idx=[],grupo=new T.Group()
 grupo.add(new T.Mesh(aroChapa(n),laton()))
 for(let s of [-1,1]){
  const i=pos.length/3,h=s===1?.031:-.012
  pos.push(0,0,h+s*.003);tex.push(.5,.5)
  for(let j=0;j<n;j++){
   let x=cos(tau*j/n),y=sin(tau*j/n)
   pos.push(.172*x*s,.172*y,h);tex.push(.5+.414*x,.5+.414*y)
   idx.push(i,i+1+j,i+1+(j+1)%n)
  }
 }
 const tapa=new T.BufferGeometry()
 tapa.setAttribute('position',new T.Float32BufferAttribute(pos,3));tapa.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 tapa.setIndex(idx);tapa.computeVertexNormals()
 const pintadas=new Map()
 return h=>{
  if(!pintadas.has(h))pintadas.set(h,esmalte(new T.CanvasTexture(lamina(h))))
  const root=grupo.clone();root.add(new T.Mesh(tapa,pintadas.get(h)));for(const q of root.children){q.castShadow=true;q.receiveShadow=true}
  return root
 }
}

let molde=null
export const chapa3D=h=>(molde||=moldeChapa())(h)
// Las 28 a la vez, para el mural: dos mallas en total. `radio` es el del mundo. pon(i,h,{z,ax,ay,k}) coloca la
// i-ésima (en `sitio(i)`, sobre un plano que mira a +z) y se pueden mover una a una.
export function chapasJuntas(n,sitio,radio){
 const Q=160,G=7,L=hallazgos.filter(h=>h.tipo==='chapa'),cv=document.createElement('canvas'),c=cv.getContext('2d');cv.width=G*Q;cv.height=Math.ceil(L.length/G)*Q
 L.forEach((h,i)=>c.drawImage(lamina(h),(i%G)*Q,(i/G|0)*Q,Q,Q))
 const k=radio/.194,aros=new T.InstancedMesh(aroChapa(84,[0,2,4,5,7].map(i=>PERFIL[i])),laton(),n),J=22,g=new T.BufferGeometry(),pos=new Float32Array(n*(J+1)*3),nor=pos.slice(),uv=new Float32Array(n*(J+1)*2),ix=[],m=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3(),v=new T.Vector3()
 for(let i=0;i<n;i++)for(let j=0;j<J;j++)ix.push(i*(J+1),i*(J+1)+1+j,i*(J+1)+1+(j+1)%J)
 g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 const tapas=new T.Mesh(g,esmalte(new T.CanvasTexture(cv))),r=new T.Group();r.add(aros,tapas);aros.frustumCulled=tapas.frustumCulled=false;for(const o of [aros,tapas]){o.castShadow=o.receiveShadow=true}tapas.castShadow=false
 const nada=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++)aros.setMatrixAt(i,nada)
 return {malla:r,
  quita(i){aros.setMatrixAt(i,nada);aros.instanceMatrix.needsUpdate=true;pos.fill(0,i*(J+1)*3,(i+1)*(J+1)*3);g.attributes.position.needsUpdate=true},
  pon(i,h,{z=0,ax=0,ay=0,az=0,x=1}={}){const [X,Y]=sitio(i);m.compose(p.set(X,Y,z+.012*k),q.setFromEuler(e.set(ax,ay,az)),s.setScalar(k*x));aros.setMatrixAt(i,m);aros.instanceMatrix.needsUpdate=true
   const f=L.indexOf(h),u0=(f%G+.5)/G,v0=1-((f/G|0)+.5)*Q/cv.height,a=i*(J+1);for(let j=0;j<=J;j++){const t=tau*(j-1)/J,w=j?1:0,cx=w*cos(t),cy=w*sin(t);v.set(.172*cx,.172*cy,.031+(j?0:.003)).applyMatrix4(m).toArray(pos,(a+j)*3);v.set(.10*cx,.10*cy,1).normalize().applyQuaternion(q).toArray(nor,(a+j)*3);uv[(a+j)*2]=u0+.414*cx/G;uv[(a+j)*2+1]=v0+.414*cy*Q/cv.height}
   for(const n of ['position','normal','uv'])g.attributes[n].needsUpdate=true},
  suelta(){const m=tapas.material;r.parent?.remove(r);aros.geometry.dispose();aros.dispose();g.dispose();m.map.dispose();m.dispose();esmaltes.splice(esmaltes.indexOf(m),1)}}
}

// Pequeños objetos de veraneo. El montaje se hornea en una malla por tesoro.
// El mismo molde para todos los que hagan falta.
const moldes=new Map()
// Las cuatro emisoras, por dónde caen en el dial y de qué color van.
export const DIAL=[[.12,'#3f9b52'],[.37,'#2f78b8'],[.60,'#9a8f86'],[.84,'#d8492f']]
export const modelo3D=(h,op)=>{const n=h.simbolo+(op?JSON.stringify(op):'');if(!moldes.has(n))moldes.set(n,objeto3D({...h,...op}));return moldes.get(n).clone()}
export function objeto3D(h){
 const piezas=[],oro='#f3b63e',negro='#202d3b',metal='#d3d9d4',rojo='#eb5631'
 function pieza(g,c,x=0,y=0,z=0,a=0,b=0,d=0){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,d,'YXZ')).setPosition(x,y,z))
  if(c){
   const tint=new T.Color(c),v=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<v.length;i+=3)tint.toArray(v,i)
   g.setAttribute('color',new T.BufferAttribute(v,3))
  }
  piezas.push(g)
 }
 function bola(x,y,z,w,v,d,c,a=0,b=0,f=0){
  pieza(new T.SphereGeometry(1,16,10).scale(w,v,d),c,x,y,z,a,b,f)
 }
 function cubo(x,y,z,w,v,d,c,r=.012,a=0,b=0,f=0){
  pieza(r?new RoundedBoxGeometry(w,v,d,1,r):new T.BoxGeometry(w,v,d),c,x,y,z,a,b,f)
 }
 function aro(x,y,z,r,d,c,a=0,b=0,f=0){
  pieza(new T.TorusGeometry(r,d,8,36),c,x,y,z,a,b,f)
 }
 function boton(x,y,z,r,d,c,a=pi2){
  pieza(new T.CylinderGeometry(r,r,d,24),c,x,y,z,a)
 }
 function hilo(p,c,r=.006,n=16){
  pieza(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,6,false),c)
 }
 function cara(a,b,d,c){
  const g=new T.BufferGeometry().setFromPoints([a,b,d].map(p=>new T.Vector3(...p)))
  g.computeVertexNormals();pieza(g,c)
 }
 const pi2=PI/2
 switch(h.simbolo){
 case 'cometa':{
  const marco=[[0,.481,0],[.326,.202,0],[0,-.272,0],[-.326,.202,0]]
  for(let i=0;i<4;i++){
   const a=marco[i],b=marco[(i+1)%4]
   cara([0,.202,.048],a,b,[rojo,azul,dorado,'#f4794b'][i])
   hilo([a,b],marfil,.009,2)
   hilo([a,[0,.202,-.003]],'#9c5e33',.008,2)
  }
  hilo([marco[1],[0,.002,.131],marco[3]],marfil,.004)
  hilo([[0,.002,.131],[.077,-.25,.148],[.028,-.471,.22]],'#f6deb1',.003)
  hilo([[0,-.272,0],[.071,-.378,.04],[-.106,-.489,.083],[-.161,-.574,.052]],marfil,.006)
  for(let [x,y,z,c] of [[.055,-.344,.026,rojo],[.005,-.438,.063,dorado],[-.138,-.529,.068,azul]]){
   for(let s of [-1,1])cara([x,y,z],[x+s*.065,y+.029,z+.014],[x+s*.065,y-.024,z-.003],c)
   bola(x,y,z,.014,.014,.014,marfil)
  }
  break
 }
 case 'caracola':{
  // Tubo en espiral logarítmica con costillas nacaradas y labio vuelto.
  const n=186,m=32,xyz=[],col=[],ix=[]
  for(let j=0;j<=n;j++){
   const u=j/n,a=u*PI*4.74-.9,k=Math.exp(2.78*(u-1)),flare=max(0,(u-.935)/.065)
   for(let l=0;l<=m;l++){
    const b=tau*l/m
    const radius=.198*k*(1+.043*cos(u*164+b*.7)+.185*flare*flare)
    const r=.238*k+radius*cos(b)
    xyz.push(r*cos(a)+.045,r*sin(a)+.016,radius*sin(b)*1.02+.185*(1-u))
    const color=new T.Color('#ffb79c').lerp(new T.Color('#c8413f'),.88*max(0,sin(u*92+sin(b*5)*.81))**2)
    color.lerp(new T.Color('#fff0dc'),flare**1.6*.86)
    col.push(color.r,color.g,color.b)
    if(j&&l){
     const i=j*(m+1)+l
     ix.push(i-m-2,i-1,i,i,i-m-1,i-m-2)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals()
  pieza(geo,null)
  // Un único contorno ondulado en la abertura, sobre el último anillo.
  const final=PI*4.74-.9,orilla=xyz.slice(-(m+1)*3),reborde=[]
  for(let l=0;l<=m;l++)reborde.push(orilla.slice(l*3,l*3+3))
  hilo(reborde,'#fff0cc',.012,68)
  let previo=reborde
  const interior=[],tonos=[]
  for(let j=1;j<=16;j++){
   const u=j/16,t=final-u*.508,r=.238
   const nuevo=reborde.map(([x,y,z])=>[
    .045+r*cos(t)+(x-.045-r*cos(final))*(1-u)**1.68,
    .016+r*sin(t)+(y-.016-r*sin(final))*(1-u)**1.68,z*(1-u)**1.68
   ])
   const color=new T.Color('#ff8178').lerp(new T.Color('#4d1a26'),min(1,u*2.7))
   for(let l=1;l<nuevo.length;l++){
    interior.push(...previo[l-1],...previo[l],...nuevo[l],...previo[l-1],...nuevo[l],...nuevo[l-1])
    for(let i=0;i<6;i++)tonos.push(color.r,color.g,color.b)
   }
   previo=nuevo
  }
  const labio=new T.BufferGeometry()
  labio.setAttribute('position',new T.Float32BufferAttribute(interior,3))
  labio.setAttribute('color',new T.Float32BufferAttribute(tonos,3))
  labio.computeVertexNormals();pieza(labio,null)
  break
 }
 case 'camara':
  cubo(0,0,0,.625,.368,.227,marfil,.043)
  cubo(0,-.051,0,.635,.224,.239,'#d74836',.026)
  cubo(-.247,-.04,.098,.126,.243,.097,negro,.03)
  for(let j=0;j<5;j++)cubo(-.284+j*.019,-.045,.149,.007,.176,.007,'#425463',.003)
  cubo(.201,.12,.113,.171,.071,.019,negro)
  cubo(.201,.12,.127,.146,.046,.017,'#f8f2d5')
  for(let j=0;j<6;j++)cubo(.146+j*.022,.121,.137,.005,.041,.004,'#d7c8ac',.002)
  cubo(.032,.118,.121,.101,.063,.027,negro)
  cubo(.032,.118,.137,.063,.038,.009,'#6e9aab')
  cubo(-.166,.12,.117,.086,.051,.019,'#cd4032')
  boton(-.226,.191,0,.052,.044,negro,0);boton(-.226,.22,0,.039,.017,rojo,0)
  boton(.219,.185,0,.064,.03,metal,0)
  for(let [z,r,d,c] of [[.14,.135,.057,negro],[.174,.116,.024,metal],[.203,.104,.056,negro],[.236,.081,.017,'#135368'],[.249,.055,.013,'#10293f']])boton(.04,-.041,z,r,d,c)
  aro(.04,-.041,.235,.092,.007,metal)
  bola(.072,-.009,.257,.027,.014,.008,'#cdfffc',0,0,.49)
  bola(.015,-.067,.257,.012,.012,.007,azul)
  cubo(-.044,-.029,-.118,.441,.204,.014,negro)
  cubo(.001,.119,-.12,.093,.047,.03,negro)
  if(!h.suelta)hilo([[-.296,.124,0],[-.376,.093,.062],[-.421,-.106,.151],[-.381,-.305,.164],[-.332,-.218,.118],[-.329,.046,.058],[-.306,.104,0]],'#524735',.013,32)
  break
 case 'radio':
  // El dial va de lado a lado. Con `suelta`, la aguja, la antena, el cono y la ruleta se ponen aparte y se mueven.
  cubo(0,-.066,0,.638,.405,.216,'#1b666b',.049)
  cubo(0,-.066,.099,.612,.371,.038,'#f4dfb2',.025)
  cubo(0,.052,.117,.560,.112,.014,'#1d2b3a',.012)
  if(!h.suelta){cubo(0,.052,.1255,.536,.092,.004,'#f7e7bb',0);cubo(.16,.052,.131,.010,.088,.010,rojo,.002)}
  for(let j=0;j<=26;j++)cubo(-.234+j*.018,.078,.128,.0035,j%13===0?.030:j%2?.012:.019,.003,'#4a3a33',0)
  for(const [p,c] of DIAL)cubo(-.234+.468*p,.026,.1285,.046,.013,.004,c,0)
  cubo(-.112,-.149,.119,.330,.176,.012,'#77c3b9',.018)
  boton(-.112,-.149,.126,.081,.010,negro);aro(-.112,-.149,.131,.084,.008,marfil)
  if(!h.suelta)boton(-.112,-.149,.132,.070,.006,'#3b3440')
  for(let j=-4;j<=4;j++)for(const s of [-1,1])cubo(-.112+s*.1235,-.149+j*.017,.127,.044,.006,.006,'#3f8f89',.002)
  boton(.196,-.149,.131,.056,.024,negro);boton(.196,-.149,.150,.046,.026,marfil);cubo(.196,-.122,.164,.007,.026,.004,rojo,.001)
  cubo(.196,-.226,.121,.098,.018,.010,'#a4723d',.004)
  hilo([[-.247,.111,0],[-.239,.241,0],[-.179,.256,0],[.179,.256,0],[.239,.241,0],[.247,.111,0]],negro,.014)
  cubo(0,.271,0,.309,.035,.034,'#a4723d',.014)
  boton(.248,.135,-.060,.017,.030,metal,0)
  if(!h.suelta){hilo([[.248,.101,-.06],[.415,.417,-.061]],metal,.009);bola(.415,.417,-.061,.018,.018,.018,negro);boton(.322,-.01,0,.062,.022,'#e9dcc0',0);}
  for(let j=0;j<4;j++)cubo(-.116+j*.075,.145,.024,.062,.032,.066,j===0?rojo:marfil)
  break
 case 'flotador':
  aro(0,-.094,0,.297,.102,'#ffd12e',pi2)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   aro(.297*cos(a),-.094,.297*sin(a),.102,.003,'#e5a331',0,-a)
  }
  bola(.043,.106,.284,.154,.157,.157,'#ffdb3b')
  bola(.043,-.021,.278,.117,.133,.107,'#ffdb3b')
  bola(.043,.089,.421,.123,.039,.093,'#f67b1f')
  bola(.043,.065,.411,.11,.029,.08,'#d74b19')
  for(let s of [-1,1]){
   bola(.043+s*.075,.142,.412,.021,.027,.02,tinta)
   bola(.048+s*.075,.152,.429,.006,.008,.006,marfil)
   bola(s*.292,-.043,.044,.08,.08,.141,'#ffb329',-.37)
  }
  bola(0,-.004,-.311,.077,.064,.108,'#f4b121',.4)
  boton(0,.009,-.224,.022,.031,marfil,0)
  break
 }
 const g=mergeGeometries(piezas)
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:'#776c56',shininess:49,emissive:'#181208'})
 return new T.Mesh(g,mat)
}
