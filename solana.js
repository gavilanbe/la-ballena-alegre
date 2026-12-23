import * as T from 'three'
import {crearBici,biciLejana} from './bici.js'
import {cierreAgua,arcosAgua,duchasAgua,bancosDeAgua,aparcabicis,hamacasAgua,brezos,quitasoles,flotadores} from './recinto.js'
const {cos,sin,atan2,PI,hypot}=Math,tau=2*PI
const verde='#214f44',blanco='#fff6df',cromo='#bfd0cf',tinta='#163d44',som='#7f8275',hierro='#758c91',borde='#cab896'
function lienzo(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d'),t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return [c,t]
}
// Cartel de la terraza, foto 176. Los dibujos resumen las acciones del juego.
// El texto pequeño de la señal de época no se distingue con precisión.
function tablero(scene,x,z,a){
 const [c,t]=lienzo(768,512)
 c.fillStyle='#fffae5';c.fillRect(0,0,768,512);c.fillStyle=verde
 c.fillRect(0,0,768,120);c.fillRect(0,471,768,42)
 c.textAlign='center';c.font='900 72px sans-serif';c.fillStyle='#fffae5'
 c.fillText('PISCINAS',384,85);c.font='bold 22px sans-serif';c.fillText('LA  BALLENA  ALEGRE',384,501)
 c.lineJoin=c.lineCap='round'
 const trazo=(color,ancho,...puntos)=>{
  c.beginPath();for(const q of puntos)c.lineTo(...q)
  c.strokeStyle=color;c.lineWidth=ancho;c.stroke()
 }
 const aro=(x,y,r,color,ancho)=>{c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=ancho;c.stroke()}
 for(const [i,titulo] of ['DUCHA','BAÑADOR','A PIE'].entries()){
  c.save();c.translate(132+252*i,268);c.strokeStyle='#5e8a7b';c.lineWidth=5;c.strokeRect(-112,-124,224,290)
  c.fillStyle=tinta;c.font='bold 36px sans-serif';c.fillText(titulo,0,133)
  if(i===0){
   trazo(tinta,13,[-62,74],[-62,-48],[-39,-75],[-13,-75],[15,-52],[15,-43])
   trazo(tinta,17,[-20,-36],[50,-36])
   for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)trazo('#248da7',7,[15+j*(14+k*5),-12+k*31],[15+j*(17+k*5),2+k*31])
  }else if(i===1){
   c.fillStyle='#207d87';c.beginPath()
   for(const p of [[-60,-83],[-39,-83],[-24,-40],[0,-27],[24,-40],[39,-83],[60,-83],[48,-14],[63,34],[12,76],[-12,76],[-63,34],[-48,-14]])c.lineTo(...p)
   c.closePath();c.fill();trazo('#ffedc5',12,[-48,1],[48,1]);trazo('#ffedc5',11,[-49,24],[49,24])
  }else{
   for(let x of [-47,47])aro(x,31,34,tinta,8)
   trazo(tinta,9,[-47,31],[-16,-24],[33,-24],[0,31],[-47,31])
   trazo(tinta,9,[0,31],[-23,-39],[-32,-39]);trazo(tinta,9,[47,31],[26,-57],[43,-57])
   aro(0,0,94,'#ce4533',12);trazo('#ce4533',13,[-62,-65],[62,65])
  }
  c.restore()
 }
 const m=new T.Mesh(new T.PlaneGeometry(1.954,1.30),new T.MeshLambertMaterial({map:t}))
 m.rotation.y=PI-a;m.position.set(x+.068*sin(a),1.497,z-.068*cos(a));m.receiveShadow=true
 m.name='Piscinas · panel de la terraza';scene.add(m)
}
// La malla romboidal se dibuja en una sola llamada. Los agujeros son reales
// para la profundidad y las barras no se convierten en un muro a distancia.
function malla(scene){
 const [c,t]=lienzo(128,128)
 c.lineCap='round'
 for(let [width,color] of [[11,'#194e3f'],[4,'#4e8167']]){
  c.lineWidth=width;c.strokeStyle=color
  for(let i=-1;i<=1;i++)for(let s of [-1,1]){
   c.beginPath();c.moveTo(i*128+s*128,-128);c.lineTo(i*128-s*256,256);c.stroke()
  }
 }
 t.wrapS=t.wrapT=T.RepeatWrapping
 const xyz=[],uv=[],idx=[]
 for(const [[x,z],[u,w]] of cierreAgua){
  const n=xyz.length/3,rep=hypot(u-x,w-z)/.142
  xyz.push(x,.278,z,u,.278,w,u,1.291,w,x,1.291,z)
  uv.push(0,0,rep,0,rep,5.9,0,5.9);idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,map:t,alphaTest:.49})
 const m=new T.Mesh(geo,material);m.name='Piscinas · malla de simple torsión';m.receiveShadow=true;scene.add(m)
}
// Dónde han caído las toallas de la hierba: ahí se tumba gente (vivo/estampas/piscina.js).
export const toallasAgua=[]
export function solana(scene,{v,b,cy,disc,stone,rocky,post,bar,line,ellipse,poly,obj,face,finish,palm,flowers,wall}){
 let seed=176
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rnd()*a.length)]
 const local=(x,z,a)=>(u,y,r)=>v(x+u*cos(a)-r*sin(a),y,z+u*sin(a)+r*cos(a))
 const marco=(x,z,a)=>(u,y,r,w,h,d,c,pitch=0,roll=0)=>{
  const p=local(x,z,a)(u,y,r);b(p.x,y,p.z,w,h,d,c,a,pitch,roll)
 }
 const anillo=new T.TorusGeometry(.5,.081,6,28)
 const jardin=['#467338','#547537','#769344','#759440','#91a641']
 const caliza=['#ddcba2','#e1cfa7','#decea6','#dfc8a4','#dcc7a1']
 for(const [[x,z],[u,w]] of cierreAgua){
  const ang=atan2(w-z,u-x),l=hypot(u-x,w-z),n=Math.ceil(l/2.97),f=local(x,z,ang),q=marco(x,z,ang)
  q(l/2,.169,0,l+.02,.235,.164,z>444?'#b68559':borde)
  q(l/2,.285,0,l+.025,.031,.18,'#e1d6b7')
  for(const h of [.322,1.277])q(l/2,h,0,l+.014,.013,.014,verde)
  for(let i=0;i<n;i++){
   const k=i*l/n,p=f(k,0,0)
   post(p.x,p.z,.244,1.118,.052,verde)
   obj(cy,p.x,1.35,p.z,.065,.044,.065,'#38715a')
   if(i%5===0&&l/n>1)bar(f(k,1.25,0),f(k+.518,.293,0),.043,verde)
  }
 }
 malla(scene);finish('zócalo de la cerca y tensores')
 // Acceso desde el lateral del escenario, con los dos muretes de la 97.
 const piedra=(x,z,l,w,a)=>{
  const m=marco(x,z,a),cols=Math.round(l/.84),filas=Math.round(w/.61)
  for(let j=0;j<filas;j++)for(let i=0;i<cols;i++){
   m((i+.5-cols/2)*l/cols,.145,(j+.5-filas/2)*w/filas,l/cols-.009,.039,w/filas-.009,pick(caliza))
  }
 }
 piedra(233.72,410.76,21.59,3.98,-.127)
 piedra(246.64,408.3,5.22,4.59,-.106)
 piedra(285.83,402.61,12.88,4.96,.005)
 for(const [[x,z],[u,w]] of bancosDeAgua){
  const ang=atan2(w-z,u-x),l=hypot(u-x,w-z),f=local(x,z,ang),q=marco(x,z,ang)
  q(l/2,.247,0,l,.27,.831,'#b7a688');q(l/2,.395,0,l,.052,.86,'#dfcbab')
  q(l/2,.427,0,l-.11,.023,.661,'#736343')
  for(let i=.4;i<l;i+=.568){
   let p=f(i,.658+sin(i)*.037,0)
   obj(rocky,p.x,p.y,p.z,.94,.772,.894,pick(jardin),rnd(),0,.07)
   for(let j=0;j<6;j++){
    const s=f(i+(rnd()-.5)*.49,.746+.19*rnd(),(j%2?1:-1)*rnd()*.426)
    obj(stone,s.x,s.y,s.z,.375,.264,.307,pick(jardin),rnd(),.23)
   }
  }
 }
 for(const [x,z,r] of [[224.21,413.38,1.19],[229.52,410.04,1.16],[236.91,412.06,.96],[242.28,411.32,.81],[280.72,406.22,1.21],[282.13,400.03,1.06],[291.04,406.75,1.08]]){
  palm(x,.148,z,r,1.31);wall(x,z,.44,.44,0,r+.52)
 }
 for(const [x,z] of [[230.3,409.87],[232.28,409.53],[237.26,408.73],[240.46,408.23],[250.08,410.65],[252.34,410.38],[276.19,408.25]])flowers(x,.712,z,10)
 finish('jardineras del paso entre la terraza y el escenario')
 // El letrero no ocupa el paso. La lectura desde la terraza corresponde a la 176.
 const giro=-.46,q=marco(249.24,409.44,giro)
 q(0,1.486,0,2.1,1.477,.11,'#fff9e4')
 q(0,1.49,.061,1.91,1.32,.025,'#bebdaf')
 for(let u of [-.99,.99])q(u,1.17,0,.079,2.09,.075,blanco)
 tablero(scene,249.24,409.44,giro)
 for(const x of [244.81,248.07]){
  const z=x<246?411.82:411.5
  post(x,z,.13,1.34,.116,verde);obj(disc,x,1.47,z,.146,.069,.146,cromo)
  for(const h of [.36,.97])obj(cy,x,h,z,.129,.067,.129,hierro)
 }
 // Cuatro cuellos de ducha y un pediluvio de gres con canaleta.
 b(246.46,.171,411.66,2.681,.049,4.366,'#8eadae')
 for(let i=0;i<13;i++)for(let j=0;j<22;j++){
  const x=246.46+(i-6)*.201,z=411.66+(j-10.5)*.192
  b(x,.198,z,.194,.013,.184,pick(['#78bfca','#78b8ca','#8dced2','#88c0c6','#76b4c7']))
 }
 for(const s of [-1,1]){
  const z=411.66+s*2.235
  b(246.46,.179,z,2.71,.045,.153,'#fcf3dc')
  for(let i=-18;i<=18;i++)b(246.46+i*.071,.204,z,.016,.009,.092,hierro)
  b(246.46+1.376*s,.219,411.66,.111,.139,4.591,blanco)
 }
 for(const {poste:x,z} of arcosAgua){
  post(x,z,.19,1.884,.056,'#166359')
  for(const h of [.233,1.151,1.857])obj(disc,x,h,z,h<1?.171:.077,.099,h<1?.171:.077,cromo)
  bar(v(x,1.16,z),v(x-.101,1.16,z),.075,hierro)
  bar(v(x-.084,1.17,z),v(x-.146,1.176,z),.052,'#148b97')
  const k=t=>v(x-.575+.575*cos(t),2.057+.538*sin(t),z)
  for(let i=0;i<14;i++)bar(k(i*PI/14),k((i+1)*PI/14),.045,'#216257')
  obj(new T.CylinderGeometry(.036,.105,.094,12),x-1.15,2.028,z,1,1,1,cromo)
  obj(disc,x-1.15,1.974,z,.201,.015,.201,tinta)
 }
 finish('panel y paso de las cuatro duchas')

 // Aros de acero galvanizado y bicicletas del lado del autoservicio, foto 107.
 for(let i=0;i<24;i++){
  const x=280.78+i*.433
  const p=t=>v(x,.176+.364*sin(t),404.74+.339*cos(t))
  for(let j=0;j<7;j++)bar(p(PI*j/7),p(PI*(j+1)/7),.032,cromo)
 }
 for(let z of [404.4,405.08])b(285.76,.18,z,10.36,.063,.047,hierro)
 const bicis=[]
 for(let i=0;i<aparcabicis.length;i++){
  const color=['#346488','#59795d','#a44832','#263c74'][i]
  const bici=crearBici(color),lejos=biciLejana(color)
  bici.rotation.set(0,i===0?.37:i===1?-.22:.121,-.098,'YXZ')
  bici.position.set(aparcabicis[i],.182,404.11);bici.scale.setScalar(i===2?.99:1.234)
  lejos.position.copy(bici.position);lejos.quaternion.copy(bici.quaternion);lejos.scale.copy(bici.scale)
  lejos.name='Aparcabicis · fondo';lejos.receiveShadow=true;lejos.visible=false
  scene.add(bici,lejos);bicis.push([bici,lejos])
 }
 for(const [x,z] of flotadores){
  const a=x<300?-.091:.05
  const f=local(x,z,a),q=marco(x,z,a)
  post(x,z,.12,1.58,.077,blanco)
  const p=f(0,1.127,.167)
  obj(anillo,p.x,p.y,p.z,.768,.768,.768,'#e55226',a)
  for(let i=0;i<4;i++){
   const h=i*PI/2+.24
   const c=f(cos(h)*.386,1.127+sin(h)*.386,.163)
   obj(new T.TorusGeometry(.383,.068,7,4,.244).rotateZ(h-.122),p.x,p.y,p.z,1,1,1,blanco,a)
   bar(c,f(.442*cos(h),1.127+.44*sin(h),.163),.013,blanco)
  }
  q(0,.66,.155,.31,.043,.138,cromo)
 }
 finish('salvavidas y aparcabicis')
 // Filas cortas según la ocupación que se distingue en la ortofoto.
 for(const [i,[x,z,a]] of hamacasAgua.entries()){
  const m=marco(x,z,a),p=local(x,z,a),col=i%3===0?'#f2eddb':'#fff7e2'
  m(0,.458,.209,.718,.059,1.309,col)
  for(let j=0;j<10;j++)m(0,.672+j*.045,-.453-j*.052,.661,.037,.048,col,.731)
  for(const s of [-1,1]){
   const u=s*.363
   m(u,.414,.207,.061,.092,1.391,col)
   bar(p(u,.427,-.4),p(u,1.13,-1.02),.066,col)
   for(let z0 of [-.54,.67]){
    bar(p(u,.146,z0+.087),p(u,.432,z0),.064,col)
    bar(p(-.352,.177,z0+.087),p(.352,.177,z0+.087),.038,col)
   }
   bar(p(u,.184,-.48),p(u,.868,-.685),.045,col)
   bar(p(u,.447,.238),p(u,.68,.037),.049,col)
   m(u,.693,-.257,.071,.053,.648,col)
   obj(cy,x+u*cos(a)+.624*sin(a),.253,z+u*sin(a)-.624*cos(a),.197,.056,.197,hierro,a,0,PI/2)
  }
  // Respaldo de lamas con borde superior y dos bisagras.
  m(0,1.126,-1.018,.751,.079,.084,col,.51)
  for(let j=0;j<5;j++)m(0,.459+j*.044,-.401-j*.053,.659,.029,.054,col,.73)
  if([0,2,4,6,9,13,16,19,21,24,27].includes(i)){
   const t=pick(['#db6343','#edb545','#3398aa','#198886','#3975a2'])
   m(0,.509,.209,.615,.024,1.221,t)
   for(let k=0;k<5;k++)m(0,.525,.477+.058*k,.609,.008,.026,blanco)
   m(0,.81,-.681,.61,.039,.873,t,.748)
   m(0,1.12,-.976,.614,.088,.096,t,.748)
  }
 }
 finish('tumbonas de lamas y toallas de rizo')
 for(const [i,[x,z]] of [...brezos,...quitasoles].entries()){
  const paja=i<brezos.length,palo=paja?'#74563e':blanco,radio=paja?1.657:1.548
  post(x,z,.103,2.531,.079,palo)
  obj(disc,x,.226,z,.333,.162,.333,'#c7c1af')
  const alto=paja?2.978:2.722,k=paja?27:12
  const p=(j,r,y=0)=>v(x+r*radio*cos(tau*j/k),alto-r*(paja?.75:.522)+y,z+r*radio*sin(tau*j/k))
  for(let j=0;j<k;j++){
   const tono=paja?pick(['#97794e','#a9895e','#b39666','#aa905d']):i%3&&j%2?i%2?'#e77b46':'#328f96':blanco
   face(tono,p(0,0),p(j,1),p(j+1,1))
   if(paja){
    for(let n=0;n<3;n++)face(pick(['#bf9c67','#997749','#917348']),p(j+n/3,.74,.012),p(j+(n+1)/3,.75,.012),p(j+(n+.5)/3,1.01+.059*rnd(),-.029-rnd()*.115))
   }else face(tono,p(j,1),p(j+1,1),p(j+1,1,-.116),p(j,1,-.116))
   if(!paja||j%3===0){
    bar(p(0,0,-.07),p(j,.98,-.024),.023,palo)
    bar(v(x,1.919,z),p(j,.63,-.037),.018,palo)
   }
  }
  obj(cy,x,alto,z,.111,.202,.111,palo)
 }
 finish('brezo y parasoles de gajos')
 // Otras toallas en la hierba del fondo, dejando limpia la plataforma deportiva.
 for(let i=0;i<16;i++){
  const x=i<6?220+(i%2)*2.68:289+(i-6)*4.77,z=i<6?426+3.625*Math.floor(i/2):406.72+.043*(x-289)+rnd()*.641
  if(i>=6&&[300,314,333].some(k=>Math.abs(k-x)<2.06))continue
  const a=rnd()*1.36-.61,m=marco(x,z,a),tono=pick(['#f09a5a','#db684d','#4c8cb4','#ffc962','#ac5668']);toallasAgua.push([x,z,a])
  m(0,.124,0,.996,.016,1.798,tono)
  for(const k of [-1,1])for(let j=0;j<3;j++)m(0,.136,k*(.61+j*.062),.987,.009,.041,blanco)
 }
 // El pequeño círculo al sur es una interpretación del jacuzzi del panel.
 for(let i=0;i<36;i++){
  const a=tau*i/36,p=(r,j,y)=>v(309+cos(a+j*tau/36)*r,y,440.34+sin(a+j*tau/36)*r)
  face(i%2?'#d8b080':'#d0a578',p(2.16,0,.242),p(2.65,0,.242),p(2.65,.986,.242),p(2.16,.986,.242))
  face('#b3936a',p(2.65,0,.14),p(2.65,0,.245),p(2.65,1,.245),p(2.65,1,.14))
  face(i%2?'#439db4':'#337f9f',p(2.16,0,.143),p(2.16,0,.241),p(2.16,1,.241),p(2.16,1,.143))
 }
 finish('hidromasaje y praderas')
 const duchas=[...arcosAgua,...duchasAgua.map(([x,z])=>({x:x-.45,z}))]
 const agua=new T.BufferGeometry(),n=156
 const atributo=new T.BufferAttribute(new Float32Array(6*n),3).setUsage(T.DynamicDrawUsage)
 agua.setAttribute('position',atributo)
 const lluvia=new T.LineSegments(agua,new T.LineBasicMaterial({color:'#e4ffff',transparent:true,opacity:.84,depthWrite:false}))
 lluvia.name='Duchas · gotas';lluvia.frustumCulled=false;lluvia.visible=false;scene.add(lluvia)
 let usada=null
 function llave(d){usada=d;lluvia.visible=false}
 function tick(t,camera){
  for(const [b,fondo] of bicis){
   const d=b.position.distanceToSquared(camera.position)
   b.visible=d<(b.visible?19*19:17*17)
   fondo.visible=!b.visible&&d<74*74
  }
  lluvia.visible=!!usada&&hypot(usada.x-camera.position.x,usada.z-camera.position.z)<28
  if(!lluvia.visible)return
  const {x,z,poste}=usada
  for(let i=0;i<n;i++){
   const a=i*2.39996,u=(t*1.781+i*.728191)%1
   for(let j=0;j<2;j++){
    const q=Math.min(1,u+.023*j),r=(.061+q*.378)*(.48+.52*sin(i*8.46)**2)
    const h=poste?1.954:2.169
    atributo.setXYZ(i*2+j,x+cos(a)*r+(poste?0:.301*(1-q)),h-(h-.222)*(.26*q+.74*q*q),z+sin(a)*r)
   }
  }
  atributo.needsUpdate=true
 }
 return {tick,llave,duchas}
}

