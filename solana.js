import * as T from 'three'
import {crearBici,biciLejana} from './bici.js'
import {VERDES} from './macizos.js'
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
export function solana(scene,{v,b,cy,disc,post,bar,obj,face,finish,palm,flowers,cesped,jardin,wall}){
 let seed=176
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rnd()*a.length)]
 const local=(x,z,a)=>(u,y,r)=>v(x+u*cos(a)-r*sin(a),y,z+u*sin(a)+r*cos(a))
 const marco=(x,z,a)=>(u,y,r,w,h,d,c,pitch=0,roll=0)=>{
  const p=local(x,z,a)(u,y,r);b(p.x,y,p.z,w,h,d,c,a,pitch,roll)
 }
 const anillo=new T.TorusGeometry(.5,.081,6,28)
 const caliza=['#ddcba2','#e6d6b0','#d6c49c','#e0c9a6','#d9c094','#e3d3ae','#cfbd97']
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
 // Losa irregular de las fotos 31 y 40: cada piedra es la celda de su centro, y entre ellas asoma el mortero.
 const azarLosa=(i,j,k)=>{const s=sin(i*127.1+j*311.7+k*74.7)*43758.5;return s-Math.floor(s)}
const piedra=(x,z,l,w,a,baja=0)=>{
  for(let i=Math.round(l/.84)*Math.round(w/.61);i--;)rnd()
  const m=marco(x,z,a),P=local(x,z,a),nx=Math.round(l/.66),nz=Math.round(w/.60),junta=.011
  m(0,.140-baja,0,l,.032,w,'#b09b78')
  const centro=(i,j)=>[(i+.5+.80*(azarLosa(i,j,1)-.5)-nx/2)*l/nx,(j+.5+.80*(azarLosa(i,j,2)-.5)-nz/2)*w/nz]
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const s=centro(i,j);let c=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]]
   for(let e=-2;e<=2;e++)for(let k=-2;k<=2;k++){
    if(!e&&!k||i+e<0||j+k<0||i+e>=nx||j+k>=nz)continue
    const t=centro(i+e,j+k),dx=t[0]-s[0],dz=t[1]-s[1],d=hypot(dx,dz),lado=p=>((p[0]-(s[0]+t[0])/2)*dx+(p[1]-(s[1]+t[1])/2)*dz)/d+junta,o=[]
    for(let q=0;q<c.length;q++){const A=c[q],B=c[(q+1)%c.length],g=lado(A),h=lado(B);if(g<=0)o.push(A);if(g*h<0)o.push([A[0]+(B[0]-A[0])*g/(g-h),A[1]+(B[1]-A[1])*g/(g-h)])}
    c=o
   }
   const y=.1645-baja+.004*azarLosa(i,j,3),tono=caliza[Math.floor(azarLosa(i,j,4)*caliza.length)],V=c.map(p=>P(p[0],y,p[1]))
   for(let q=1;q<V.length-1;q++)face(tono,V[0],V[q+1],V[q])
  }
 }
 piedra(233.72,410.76,21.59,3.98,-.127)
 piedra(246.64,408.3,5.22,4.59,-.106,.009)
 piedra(285.83,402.61,12.88,4.96,.005)
 for(const [[x,z],[u,w]] of bancosDeAgua){
  const ang=atan2(w-z,u-x),l=hypot(u-x,w-z),f=local(x,z,ang),q=marco(x,z,ang)
  q(l/2,.247,0,l,.27,.831,'#b7a688');q(l/2,.395,0,l,.052,.86,'#dfcbab')
  q(l/2,.427,0,l-.11,.023,.661,'#736343')
  for(let i=.4;i<l;i+=.568)for(let j=0;j<32;j++)rnd()
  // Fotos 31 y 99: al norte del paseo, un seto bajo y claro; al sur, matas sueltas y hierba para que se
  // vea el agua; y contra la terraza, el seto alto y hondo con lirios al pie.
  const cual=x<226?'sur':x<240?'norte':'terraza',e=t=>f(t,0,0)
  if(cual==='terraza'){
   const A=e(.35),B=e(l-.35);jardin.seto(A.x,A.z,B.x,B.z,.92,.70,{y:.41,tonos:VERDES.hondo})
   for(let t=.5;t<l-.3;t+=.56){const p=f(t,0,.64+.05*sin(t*7));jardin.yuca(p.x,.13,p.z,.38+.06*sin(t*3),{lirio:true,h:.60+.12*sin(t*5)})}
  }else if(cual==='norte'){
   const A=e(2.1),B=e(l-.5);jardin.seto(A.x,A.z,B.x,B.z,.60,.72,{y:.41,tonos:VERDES.claro})
  }else for(let t=1.7;t<l-.6;t+=1.15){
   const p=f(t,0,.05*sin(t*4)),k=.5+.5*sin(t*2.9)
   jardin.mata(p.x,p.z,.74+.16*k,.36+.18*k,VERDES.pardo[Math.round(t*7)%3],{y:.40})
   for(const d of [-.42,.44]){const q=f(t+d,0,.22*sin(t*9+d*7));jardin.hierba(q.x,q.z,.22+.10*k,{y:.42})}
  }
 }
 for(const [x,z,r] of [[224.21,413.38,1.19],[229.52,410.04,1.16],[236.91,412.06,.96],[242.28,411.32,.81],[280.72,406.22,1.21],[282.13,400.03,1.06],[291.04,406.75,1.08]]){
  // En las cabeceras del paseo, los palmitos de varios pies; a la puerta del restaurante, palmas de un pie.
  if(x<250)palm(x,.40,z,r,1.31,'palmito');else palm(x,.148,z,r*.92,1.42,'abanico')
  wall(x,z,.44,.44,0,r+.52)
 }
 for(const [x,z] of [[230.3,409.87],[232.28,409.53],[237.26,408.73],[240.46,408.23],[250.08,410.65],[252.34,410.38],[276.19,408.25]])flowers(x,.712,z,10)
 for(const [x,z,rx,rz] of [[282.2,399.05,2.5,1.35]]){
  cesped(x,z,rx,rz)
  const n=11,p=k=>{const q=k*tau/n+.2;return [x+cos(q)*(rx+.10),z+sin(q)*(rz+.10)]}
  for(let k=0;k<n;k++){const [u,w]=p(k),[U,W]=p(k+1);post(u,w,.12,.33,.022,verde);bar(v(u,.43,w),v(U,.43,W),.016,verde);bar(v(u,.28,w),v(U,.28,W),.011,verde)}
 }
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
  const bici=crearBici(color,{sencilla:true}),lejos=biciLejana(color)
  bici.userData.pata=0;bici.userData.montar(0,{cadencia:0,pieBici:1},true)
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
 // Las toallas de aquel 3 de julio, una por una, con el color que se les ve en el vuelo.
 for(const [x,z,a,tono,raya] of [[220,426.1,.25,'#db684d'],[222.6,425.9,-.3,'#ffc962'],[219.8,436.2,.5,'#4c8cb4'],[222.4,437.1,-.1,'#ac5668'],
  [293.5,407.7,.12,'#3f6fb5','#f2e2c4'],[295.7,410.3,-.35,'#e9b04a'],[297.9,408.6,.10,'#e8743b','#5b86c9'],[303.7,408.4,-.25,'#8c76b8','#f3d9c0'],[305.6,408.7,-.2,'#e98a4e'],[308.2,409.7,.05,'#e7a05c'],[306.4,411.7,.3,'#b9a3cf'],[309.4,412.2,.2,'#5d8cc9'],[312.0,411.9,-.4,'#7a9fd6','#f2ead8'],[317.6,407.9,.15,'#e6533c','#ffd65a'],[318.9,410.4,.45,'#3f78c4','#f08a6a'],[321.8,410.9,-.1,'#a7c0dd'],[323.9,411.0,.2,'#f1e8d4','#8c76b8'],
  [336.9,415.1,-.7,'#d9785a'],[336.2,418.4,.1,'#ffd34f','#8c76b8'],[337.9,418.2,.05,'#f2c9c2','#6a7fc4'],[340.0,418.1,.12,'#8fb4e8','#f3efe2'],[338.3,422.4,-.22,'#ee6a3c','#4a78c0'],[340.2,434.3,.2,'#3a86c8','#7fc3a4'],[341.3,437.3,-.35,'#f08a2c']]){
  const m=marco(x,z,a);toallasAgua.push([x,z,a])
  m(0,.124,0,.996,.016,1.798,tono)
  for(const k of [-1,1])for(let j=0;j<3;j++)m(0,.136,k*(.61+j*.062),.987,.009,.041,raya||blanco)
  if(raya)for(let j=-3;j<=3;j++)m(0,.135,j*.155,.987,.008,.066,raya)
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

