import * as T from 'three'
import {escalonar} from './detalle.js'
import {terrazaBar} from './bar-poniente.js'
import {ang} from './mostrador.js'
import {crearSala} from './self/sala.js'
import {crearEstampas} from './self/estampas.js'
const {cos,sin,PI}=Math,H=PI/2
const cal='#fff5df',alba='#fffcf0',lino='#f4ddbc',sombra='#84482f',roble='#ac6637',cobre='#d38d48',mar='#126f7a',tinta='#163448',noche='#252e36',acero='#b7c8c9',gris='#677473',luz='#fff1a7',yema='#ffc243',rojo='#c33830',verde='#61903f',azul='#1f5390'
export const interior={}
let semilla=105
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
const tono=lista=>lista[Math.floor(azar()*lista.length)]
const V=(x,y,z)=>new T.Vector3(x,y,z)
const cubo=new T.BoxGeometry(),cil=new T.CylinderGeometry(.5,.5,1,14),fino=new T.CylinderGeometry(.5,.5,1,6),esfera=new T.SphereGeometry(.5,10,7),grano=new T.IcosahedronGeometry(.5),copa=new T.CylinderGeometry(.49,.39,1,12),tazon=new T.CylinderGeometry(.5,.29,1,16),campana=new T.SphereGeometry(.5,16,6,0,PI*2,0,PI/2),abanico=new T.ConeGeometry(.5,1,6)
// Los perfiles de los envases se comparten y se suprimen las tapas
// ocultas entre el cuerpo, la etiqueta y el cuello de cada botella.
const envase=new T.LatheGeometry([[.0615,.004],[.0615,.226],[.054,.269],[.029,.296],[.029,.364]].map(p=>new T.Vector2(...p)),8)
const etiqueta=new T.CylinderGeometry(.063,.063,.093,8,1,true)
const tapon=new T.CylinderGeometry(.0325,.0325,.032,8)
const menudo=new T.CylinderGeometry(.5,.5,1,9),oval=new T.SphereGeometry(.5,7,4)
const pintura=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// Juntas, grano del gres y luz cálida bajo las lámparas.
pintura.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 mundoSelf;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mundoSelf=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 mundoSelf;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 p=mundoSelf;
 vec3 co=vec3(p.x*.99916-p.z*.04099,p.y,p.z*.99916+p.x*.04099);
 float f=1.-smoothstep(.007,.055,length(fwidth(p)));
 float ruido=fract(52.982*fract(dot(floor(co.xz*124.+co.y*vec2(134.,-97.)),vec2(.06711,.00583))))-.5;
 float fino=sin(49.*co.y+12.*co.z+sin(25.*co.y+co.x*135.));
 diffuseColor.rgb*=1.+f*(ruido*.064+fino*.013);
 if(p.x>235.55&&p.x<254.63&&p.z>385.22&&p.z<392.94){
  // Sol de la cristalera, luz bajo las pantallas y sombra de contacto.
  float frente=smoothstep(388.48,392.8,p.z);
  float junto=abs(p.z-388.28);
  float termica=1.-smoothstep(.42,2.4,junto);
  float luzBar=.91+.26*frente+.18*termica+.08*cos((p.x-236.58)*2.596)*termica;
  if(p.y<.16){
   vec2 mesa=vec2(min(min(abs(p.x-237.21),abs(p.x-240.81)),min(abs(p.x-248.17),abs(p.x-251.62))),abs(p.z-390.74));
   luzBar*=1.-.4*exp(-1.61*dot(mesa,mesa));
   luzBar*=1.-.42*exp(-4.*junto);
   float pie=length(p.xz-vec2(246.37,389.07));
   luzBar*=1.-.51*exp(-4.*pie);
  }
  if(p.z<385.565)luzBar+=.111;
  diffuseColor.rgb*=vec3(1.,.976,.921)*luzBar;
 }else if(p.x<285.06&&p.y<3.17){
  float foco=exp(-.63*pow(min(abs(co.x-262.94),abs(co.x-266.99)),2.));
  float franjas=.53+.47*cos(2.16*(co.z-386.65));
  float brillo=.086+foco*(.094+.225*franjas);
  diffuseColor.rgb*=vec3(1.,.959,.887)*(1.+brillo);
  if(p.y<.16){
   vec2 local=co.xz-vec2(264.769,386.776);
   float pie=abs(abs(local.x+.066)-2.739);
   float borde=min(abs(local.x-4.91),abs(local.x+4.91));
   float centro=min(min(abs(local.y-9.27),abs(local.y-12.58)),min(abs(local.y-15.86),abs(local.y-18.55)));
   float sombra=1.-.39*exp(-1.41*(.54*pie*pie+centro*centro));
   diffuseColor.rgb*=sombra*(1.-.26*exp(-4.*borde))*(1.-.23*exp(-3.*abs(local.x+1.23))*(1.-step(6.6,local.y)));
  }
 }
 `)
}
const vidrio=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.145,side:T.DoubleSide,depthWrite:false,shininess:64})
const brillo=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// La malla de cada familia comparte una llamada de dibujo y descarta piezas
// pequeñas en la distancia. El vidrio no atraviesa el umbral de las puertas.
function taller(parent){
 let P=[],N=[],C=[],I=[],ini=[]
 const c=new T.Color(),up=V(0,1,0),q=new T.Quaternion(),m=new T.Matrix4(),e=new T.Euler(),a=V(),b=V(),n=V(),s=V()
 function poner(g,color,x,y,z,w,h,d,r=0,rx=0,rz=0){
  if(r!==null)q.setFromEuler(e.set(rx,r,rz,'YXZ'))
  m.compose(a.set(x,y,z),q,s.set(w,h,d));c.set(color)
  const {position:p,normal:t}=g.attributes,j=P.length/3
  ini.push(I.length)
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i).applyMatrix4(m);n.fromBufferAttribute(t,i).divide(s).applyQuaternion(q).normalize()
   P.push(a.x,a.y,a.z);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b)
  }
  if(g.index)for(const k of g.index.array)I.push(k+j)
  else for(let i=0;i<p.count;i++)I.push(j+i)
 }
 const caja=(...v)=>poner(cubo,...v),red=(k,x,y,z,w,h,d=w,r=0,p=0,f=0)=>poner(w<.08?fino:w<.19?menudo:cil,k,x,y,z,w,h,d,r,p,f)
 const bola=(k,x,y,z,w,h=w,d=w,r=0,p=0,f=0)=>poner(w<.071?grano:w<.174?oval:esfera,k,x,y,z,w,h,d,r,p,f)
 function tubo(color,A,B,g=.026){
  a.fromArray(A);b.fromArray(B)
  const l=b.distanceTo(a)
  if(l<1e-5)return
  q.setFromUnitVectors(up,b.sub(a).normalize())
  poner(fino,color,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,g,l,g,null)
 }
 function unir(nombre,material=pintura,corte=true){
  if(!I.length)return
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',P],['normal',N],['color',C]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
  g.setIndex(I);if(corte)escalonar(g,ini)
  const o=new T.Mesh(g,material);o.name=nombre;o.castShadow=material===pintura;o.receiveShadow=material===pintura
  parent.add(o);P=[];N=[];C=[];I=[];ini=[]
  return o
 }
 return {caja,red,poner,tubo,bola,unir}
}
// Una plancha por local para los letreros y las fichas del menú.
function rotulos(parent){
 const atlas=document.createElement('canvas'),ctx=atlas.getContext('2d')
 atlas.width=2048;atlas.height=1024
 let ox=2,oy=2,alto=0
 const P=[],uv=[],I=[]
 function cartel(x,y,z,w,h,r,ancho,altura,pintar){
  if(ox+ancho+2>2048){ox=2;oy+=alto+4;alto=0}
  if(oy+altura>1024)throw Error('Superficie de carteles agotada')
  ctx.save();ctx.translate(ox,oy);ctx.beginPath();ctx.rect(0,0,ancho,altura);ctx.clip();pintar(ctx,ancho,altura);ctx.restore()
  const n=P.length/3
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   P.push(x+(u-.5)*w*cos(r),y+(v-.5)*h,z-(u-.5)*w*sin(r))
   uv.push((ox+1+(ancho-2)*u)/2048,1-(oy+1+(altura-2)*(1-v))/1024)
  }
  I.push(n,n+1,n+2,n,n+2,n+3)
  alto=Math.max(alto,altura);ox+=ancho+4
 }
 function placa(x,y,z,w,h,r,texto,fondo=cal,color=tinta,W=240,B=64){
  cartel(x,y,z,w,h,r,W,B,(c,u,v)=>{
   c.fillStyle=fondo;c.fillRect(0,0,u,v);c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
   c.font='900 '+Math.round(v*.69)+'px Arial';c.fillText(texto,u/2,v*.538,u*.9)
  })
 }
 function terminar(){
  const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
  m.name='Rotulación pintada';parent.add(m)
 }
 return {cartel,placa,terminar}
}
function pavimento(t,x,z,w,d,y,colores){
 t.caja('#887461',x,y-.043,z,w,.071,d)
 const nu=Math.ceil(w/.613),nv=Math.ceil(d/.613)
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)t.caja(tono(colores),x+w*((i+.5)/nu-.5),y-.005,z+d*((j+.5)/nv-.5),w/nu-.009,.01,d/nv-.009)
}
function maceta(t,x,y,z,k=1){
 t.poner(copa,'#bc623f',x,y+.239*k,z,.52*k,.48*k,.52*k)
 t.red('#d98253',x,y+.438*k,z,.571*k,.09*k)
 t.red('#53392c',x,y+.49*k,z,.49*k,.019)
 for(let j=0;j<20;j++){
  const a=j*2.4,f=.3+j%6*.203
  t.poner(abanico,tono(['#38633d','#669445','#639253','#96ab45']),x+sin(a)*.214*k*sin(f),y+(.49+.263*cos(f))*k,z+cos(a)*.214*k*sin(f),.158*k,(.73+azar()*.41)*k,.067*k,a,f)
 }
}
function botella(t,x,y,z,k,color){
 t.poner(envase,color,x,y,z,k,k,k)
 t.poner(tapon,tono([rojo,luz,alba]),x,y+.374*k,z,k,k,k)
 t.poner(etiqueta,tono([cal,lino,'#ffb541']),x,y+.136*k,z,k,k,k)
}
function fachada(t,r){
 const {caja:b,red,poner,tubo}=t
 // El alzado de la calle es el de la 105. El aparejo y los quiebros
 // se han escalado con el vuelo, sin atribuirles medidas de proyecto.
 b(cal,-4.91,2.035,6.31,.16,3.98,27.7)
 b(cal,0,2.02,-7.5,9.92,4,.158)
 b('#b96440',0,4.087,6.31,10.36,.282,27.98)
 b('#e5dfcd',0,3.887,6.31,10.37,.136,27.98)
 for(let j=0;j<90;j++)b(j%3?'#ca7553':'#c9734e',0,4.24,-7.52+j*.31,10.23,.048,.29)
 for(let j=0;j<=31;j++)b(j%5?'#e1d6b8':alba,0,3.743,-7.453+j*.88,10.04,j%5?.122:.259,.11)
 for(let x of [-3.8,1.3,4.84])b(alba,x,3.61,6.31,.11,.162,27.57)
 for(let [a,d,n] of [[-7.5,-1.47,3],[1.47,6.83,3],[6.83,20.13,7]]){
  const l=(d-a)/n
  b(cal,4.91,.488,(a+d)/2,.18,.836,d-a)
  b(alba,4.99,.926,(a+d)/2,.3,.071,d-a)
  for(let i=0;i<=n;i++)b(alba,4.92,2.076,a+i*l,.148,2.36,.092)
  b(alba,4.91,2.785,(a+d)/2,.141,.073,d-a)
 }
 for(const i of [-1,1]){
  b(alba,4.91,1.64,1.47*i,.151,3.03,.144)
  const x=i>0?5.42:5.54
  for(const z of [1.525*i]){
   for(const h of [.183,1.131,2.857])b(alba,x,h,z,1.2,.086,.093)
   for(const j of [-.57,.57])b(alba,x+j,1.515,z,.082,2.75,.081)
   red(acero,x+.36,1.15,z-i*.094,.049,.491)
  }
  b('#ecebdb',i*3.13,.478,20.12,3.62,.76,.177)
  for(const u of [1.33,3.09,4.86])b(alba,i*u,1.84,20.12,.135,3.41,.138)
  b(alba,i*3.09,2.85,20.12,3.64,.124,.135)
 }
 b(acero,4.953,.136,0,.24,.023,2.86)
 b(cal,-.04,3.58,20.18,10,.89,.199)
 b(cal,5.02,3.58,-2.75,.447,1.033,9.81)
 b(cal,5.02,3.57,10.96,.28,.96,18.62)
 r.placa(5.253,3.607,-1.917,5.27,.975,H,'SELF-SERVICE','#faf8ec','#143453',768,172)
 for(let i=0;i<5;i++){
  const z=3.117+i*3.87
  for(let j of [-1,1]){
   const a=j<0?-.47:.47
   b('#f9efdc',5.49,3.554,z+j*.96,.215,.97,2.24,a)
   b(alba,5.49,4.082,z+j*.96,.28,.095,2.27,a)
   b('#d3754c',5.48,4.138,z+j*.96,.96,.08,2.24,a)
  }
  b(alba,5.962,2.015,z,.13,3.92,.133)
  b(cal,5.962,4.302,z,.087,.58,.087)
  if(i<4)b(cal,5.962,4.59,z+1.985,.081,.079,4.08)
 }
 for(const z of [-7.43,-3.35,.355])b(cal,5.08,4.272,z,.068,.59,.071)
 b(alba,5.08,4.562,-3.53,.069,.085,7.99)
 for(const x of [3.41,6.01]){
  for(const z of [1.895,4.543])b(alba,x,5.054,z,.156,2.81,.126)
  for(const h of [4.57,5.494,6.376])b(alba,x,h,3.2,.13,.142,2.83)
 }
 for(const z of [1.89,4.54])b(alba,4.71,6.367,z,2.64,.144,.146)
 b('#767771',5.985,3.22,2.53,.292,6.381,1.52)
 for(let j=0;j<16;j++)for(let i=0;i<3;i++)b(tono(['#969486','#aca99a','#bcb7ab','#a8aba0']),6.15,.269+.395*j,2.03+.503*i,.066,.379,.488)
 r.placa(6.197,2.49,2.544,.575,.541,H,'MENÚ','#eab72b','#714326',139,86)
 b(alba,5.99,3.568,3.989,.141,1.02,1.51)
 r.cartel(6.16,3.56,4.22,1.32,.918,H,248,161,(c,w,h)=>{
  c.fillStyle='#fffae5';c.fillRect(0,0,w,h);c.fillStyle='#164886'
  c.beginPath();c.ellipse(76,84,46,26,-.1,0,7);c.fill()
  c.beginPath();c.moveTo(45,76);c.quadraticCurveTo(6,89,13,39);c.lineTo(39,59);c.lineTo(55,43);c.fill()
  c.fillStyle='#fff';c.beginPath();c.arc(100,77,5,0,7);c.fill()
  c.strokeStyle='#4baaac';c.lineWidth=6;c.beginPath();c.moveTo(13,116);c.quadraticCurveTo(41,104,69,116);c.quadraticCurveTo(97,128,121,116);c.stroke()
  c.font='900 23px Arial';c.fillStyle='#165978';c.fillText('LA',147,52);c.fillText('BALLENA',131,80,112);c.fillStyle='#d35339';c.fillText('ALEGRE',134,110,101)
 })
 for(const z of [-5.8,5.34,10.72,16.57]){
  b('#ded4bd',5.56,.247,z,.767,.35,1.45)
  b('#716143',5.56,.43,z,.707,.029,1.37)
  for(let i=-1;i<=1;i++)maceta(t,5.57,.357,z+.399*i,.78+azar()*.41)
 }
 for(const [z,k] of [[-11.56,'#247349'],[-9.6,'#e1ae28'],[-7.65,'#234673']]){
  const txt=z<-10?'VIDRE':z<-8?'ENVASOS':'PAPER'
  r.placa(4.895,.933,z,.558,.287,H,txt,k,alba,205,81)
 }
 r.placa(0,3.444,20.063,2.83,.476,PI,'SALIDA  ↑','#1c3a7c',alba)
 t.unir('Self-service · carpintería, fachada y celosía')
 for(const [a,d] of [[-7.48,-1.47],[1.47,20.13]])b('#9fc9d3',4.942,2.025,(a+d)/2,.018,2.157,d-a)
 for(const j of [-1,1]){
  b('#b9e5e9',5.49,1.52,1.526*j,1.103,2.66,.019)
  b('#b9e5e9',3.13*j,1.976,20.12,3.57,2.22,.024)
 }
 t.unir('Ventanas y puertas abiertas',vidrio,false)
}

export function crearSelf(scene){
 semilla=105
 const grupo=new T.Group(),bar=new T.Group()
 grupo.position.set(280.4,0,375.6);grupo.rotation.y=-ang
 scene.add(grupo,bar)
 const t=taller(grupo),r=rotulos(grupo)
 fachada(t,r);r.terminar()
 // Lo de dentro vive en self/: aquí queda el edificio. El sorteo sigue donde estaba para que el bar no cambie de colores.
 interior.grupo=grupo;interior.estampas=crearEstampas();interior.sala=crearSala(grupo,interior.estampas);semilla=3082592983
 terrazaBar(bar,{taller,rotulos,pavimento,vidrio,brillo,maceta,botella,tono,campana,copa,tazon})
 return {walls:[],update(t,dt,camera){
  const c=camera.position
  grupo.visible=Math.abs(c.x-280)<166&&Math.abs(c.z-382)<169
  const cerca=Math.hypot(c.x-280,c.z-382)<40;for(const n of ['cristales','vasos','luces','laminas'])interior.sala[n].visible=cerca
  bar.visible=Math.abs(c.x-245)<133&&Math.abs(c.z-389)<135
 }}
}
