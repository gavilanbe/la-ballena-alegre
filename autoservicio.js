import * as T from 'three'
import {escalonar} from './detalle.js'
import {self,ang,mesasSelf,mesasBar} from './mostrador.js'
const {cos,sin,PI,hypot}=Math,H=PI/2
const cal='#fff5df',alba='#fffcf0',lino='#f4ddbc',sombra='#84482f',roble='#ac6637',cobre='#d38d48',mar='#126f7a',tinta='#163448',noche='#252e36',acero='#b7c8c9',gris='#677473',luz='#fff1a7',yema='#ffc243',rojo='#c33830',verde='#61903f',azul='#1f5390'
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
 if(p.x<285.06&&p.y<3.17){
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
function tuboLuz(t,x,z,y=2.83){
 t.red(gris,x,(3.63+y)/2,z,.019,3.63-y)
 t.red(acero,x,y+.187,z,.141,.174)
 t.poner(campana,cal,x,y,z,.534,.43,.534)
 t.red(luz,x,y-.008,z,.511,.022)
 t.bola('#fff3bc',x,y-.053,z,.142,.135,.142)
}
function plato(t,x,y,z,r=.32){
 t.poner(tazon,'#d7e3de',x,y+.024,z,r,.046,r)
 t.red(alba,x,y+.049,z,r,.016)
 t.red(mar,x,y+.058,z,r*.9,.008)
 t.red(alba,x,y+.064,z,r*.86,.007)
}
function botella(t,x,y,z,k,color){
 t.poner(envase,color,x,y,z,k,k,k)
 t.poner(tapon,tono([rojo,luz,alba]),x,y+.374*k,z,k,k,k)
 t.poner(etiqueta,tono([cal,lino,'#ffb541']),x,y+.136*k,z,k,k,k)
}
function montura(t,x,y,z,w,d){
 for(const a of [-1,1]){
  t.caja(acero,x+a*w/2,y,z,.032,.032,d)
  t.caja(acero,x,y,z+a*d/2,w,.032,.032)
 }
}
function comida(t,x,y,z,id,k=1){
 const d=.29*k
 if(id===0||id===1){
  t.poner(tazon,id?mar:alba,x,y+.066*k,z,d,.13*k,d)
  t.red(id?'#c8321f':'#699d43',x,y+.131*k,z,d*.92,.012)
  for(let j=0;j<(id?6:23);j++){
   const h=j*2.39,l=Math.sqrt(azar())*d*.396
   t.poner(grano,id?tono([lino,verde]):tono(['#75a143','#b1c951',rojo,'#f1de92']),x+l*cos(h),y+(.15+azar()*(id?.003:.049))*k,z+l*sin(h),.053*k,.043*k,.048*k,h)
  }
 }else{
  plato(t,x,y,z,d*1.14)
  if(id===2){
   t.red('#e79524',x,y+.084*k,z,d*.86,.043*k)
   for(let j=0;j<34;j++){
    const a=2.4*j,l=d*.065*Math.sqrt(j)
    t.poner(grano,j%5?tono([yema,'#ffc844','#ec992d']):tono([verde,rojo,'#4e4a4b']),x+cos(a)*l,y+.112*k,z+sin(a)*l,.043*k,.033*k,.029*k,a)
   }
  }else if(id===3){
   t.caja('#bb621e',x,y+.108*k,z,.141*k,.09*k,.169*k,.33)
   t.caja('#e9a43c',x,y+.154*k,z,.135*k,.016*k,.16*k,.33)
   for(let j=0;j<4;j++)t.bola(j%2?rojo:verde,x+cos(j*1.1)*.119*k,y+.1*k,z+sin(j*1.1)*.107*k,.044*k)
  }else if(id===4){
   for(let j=0;j<2;j++){
    const u=x+(j-.5)*.084*k
    t.caja(verde,u,y+.086*k,z,.077*k,.031*k,.202*k)
    t.caja('#eff298',u,y+.104*k,z,.076*k,.015*k,.199*k)
    t.poner(new T.CylinderGeometry(.095*k,.095*k,.073*k,12,1,false,-H,PI),'#f75443',u,y+.113*k,z,1,1,1,0,0,H)
    for(let i=-1;i<=1;i++)t.bola(noche,u-.038*k,y+(.182-.021*i*i)*k,z+i*.051*k,.006*k,.016*k,.009*k)
   }
  }else{
   t.red('#8c3822',x,y+.071*k,z,d*.694,.014*k)
   t.poner(copa,'#f6ce70',x,y+.144*k,z,.166*k,.139*k,.166*k,0,PI)
   t.red('#af5520',x,y+.216*k,z,.136*k,.017*k)
   t.bola(alba,x,y+.245*k,z,.064*k,.064*k,.064*k)
  }
 }
}

function fachada(t,r){
 const {caja:b,red,poner,tubo}=t
 // El alzado de la calle es el de la 105. El aparejo y los quiebros
 // se han escalado con el vuelo, sin atribuirles medidas de proyecto.
 pavimento(t,0,6.31,9.9,27.7,.126,['#bb7550','#c67d52','#c37850','#b9714a'])
 b(cal,-4.91,2.035,6.31,.16,3.98,27.7)
 b(cal,0,2.02,-7.5,9.92,4,.158)
 b('#b96440',0,4.087,6.31,10.36,.282,27.98)
 b('#e5dfcd',0,3.887,6.31,10.37,.136,27.98)
 for(let j=0;j<90;j++)b(j%3?'#ca7553':'#c9734e',0,4.24,-7.52+j*.31,10.23,.048,.29)
 for(let j=0;j<=31;j++)b(j%5?'#e1d6b8':alba,0,3.743,-7.453+j*.88,10.04,j%5?.122:.259,.11)
 for(let x of [-3.8,1.3,4.84])b(alba,x,3.61,6.31,.11,.162,27.57)
 for(let z of [-5.47,-2.61,.26,3.13,5.91,9.27,12.58,15.86,18.55]){
  for(let x of z<6?[-.71,2.93]:[-2.8,2.67])tuboLuz(t,x,z,z<6?2.74:2.31)
 }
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
 // El tejadillo bajo señala el final de la cola y la salida al lado sur.
 for(const x of [-3.05,3.05]){
  for(const j of [-1,1])b(alba,x+j*1.766,1.69,6.93,.117,3.14,.167)
  b(roble,x,.688,6.93,3.58,1.163,.165)
  for(let j=-13;j<=13;j++)b(lino,x+j*.125,1.744,6.93,.07,1.176,.068,0,0,.036)
  for(const h of [1.28,2.3])b(cobre,x,h,6.93,3.6,.123,.16)
 }
 r.placa(0,2.847,6.84,2.573,.435,PI,'COMEDOR   ↑',mar,cal,381,74)
 b(mar,0,2.85,6.93,2.66,.48,.14)
 r.placa(0,2.85,7.006,2.56,.43,0,'BANDEJAS',mar,cal)
 r.placa(0,3.444,20.063,2.83,.476,PI,'SALIDA  ↑',mar,cal)
 t.unir('Self-service · carpintería, fachada y celosía')
 for(const [a,d] of [[-7.48,-1.47],[1.47,20.13]])b('#9fc9d3',4.942,2.025,(a+d)/2,.018,2.157,d-a)
 for(const j of [-1,1]){
  b('#b9e5e9',5.49,1.52,1.526*j,1.103,2.66,.019)
  b('#b9e5e9',3.13*j,1.976,20.12,3.57,2.22,.024)
 }
 t.unir('Ventanas y puertas abiertas',vidrio,false)
}

function servicio(t,r){
 const {caja:b,red,poner,tubo,bola}=t
 // Zona de trabajo tras la fila, con pasaplatos, hornos y menaje.
 b('#c97b39',-4.817,1.975,-.26,.048,3.54,14.32)
 for(let j=0;j<39;j++)for(let i=0;i<9;i++)b(tono(['#ffc956','#f9b743','#fbb848','#f9bb49']),-4.78,1.212+i*.296,-7.226+.352*j,.039,.287,.346)
 b(gris,-4.331,.595,-.28,.843,.93,13.775)
 b(acero,-4.27,1.071,-.28,1.043,.089,13.898)
 for(let k=0;k<15;k++){
  const z=-6.66+k*.91
  b('#829ca1',-3.893,.633,z,.051,.77,.888);b(acero,-3.84,.889,z,.094,.035,.444)
 }
 for(let z of [-5.47,1.07]){
  b('#ece2c9',-4.456,1.956,z,.682,1.746,2.52)
  b(azul,-4.074,1.967,z,.095,1.534,2.36)
  b('#59625d',-4,1.948,z,.117,1.431,2.226)
  for(const h of [1.357,1.93,2.53]){
   b(acero,-3.952,h,z,.592,.048,2.31)
   for(let j=0;j<5;j++)for(let l=0;l<=j%3+1;l++)red(alba,-3.835,h+.043+l*.032,z-.886+j*.43,.327,.036)
  }
 }
 for(const z of [-2.882,-1.64]){
  b(gris,-4.23,1.771,z,.942,1.474,1.22)
  for(let i=0;i<3;i++){
   const h=1.293+i*.46
   b(acero,-3.714,h,z,.107,.416,1.19);b(tinta,-3.65,h,z+.078,.031,.288,.88)
   for(let n=0;n<3;n++)red(n===2?rojo:noche,-3.616,h-.106+n*.097,z-.466,.06,.053,.06,0,0,H)
   tubo(acero,[-3.562,h+.113,z-.298],[-3.562,h+.113,z+.444],.041)
  }
  b('#7b969a',-4.09,2.914,z,1.447,.33,1.244)
  b('#c2d0c9',-4.52,3.35,z,.518,.872,.77)
 }
 for(const z of [3.41,4.27,5.13]){
  red(acero,-4.126,1.377,z,.612,.536)
  red('#243947',-4.126,1.656,z,.653,.03)
  red(acero,-4.126,1.689,z,.59,.049)
  red(noche,-4.126,1.762,z,.13,.119)
  for(const i of [-1,1])b(noche,-4.12,1.516,z+.354*i,.27,.11,.195)
 }
 for(let i=0;i<14;i++)botella(t,-4.375,2.277,3.195+.206*i,.75+azar()*.5,tono([rojo,mar,verde,cobre]))
 b(roble,-4.45,2.23,4.525,.526,.1,3.21)
 // Armazón de la línea caliente y guías pulidas a la altura de Anahí.
 b('#605849',-1.998,.572,-.38,1.292,.864,12.137)
 for(let i=0;i<22;i++){
  const z=-6.199+i*.556
  b(i%2?'#e1a553':'#edb554',-1.327,.603,z,.047,.752,.547)
  b('#c38c41',-1.297,.599,z-.258,.019,.735,.029)
 }
 b(mar,-1.326,.203,-.38,.139,.133,12.207)
 b(acero,-2.015,1.02,-.38,1.417,.115,12.25)
 for(let i=0;i<=12;i++){
  const z=-6.414+i
  b(gris,-1.088,.826,z,.526,.053,.068)
  tubo(acero,[-1.3,.658,z],[-.89,.839,z],.05)
 }
 for(let i=0;i<4;i++){
  const x=-1.228+i*.125
  tubo(acero,[x,.869,-6.431],[x,.869,5.603],.05)
  tubo('#eaf3f3',[x,.892,-6.431],[x,.892,5.603],.01)
 }
 for(let j=0;j<=3;j++){
  const z=-4.69+2.68*j
  for(const x of [-1.32,-2.61])red(acero,x,1.489,z,.052,.874)
  b(acero,-1.97,1.802,z,1.379,.066,.059)
 }
 for(let j=0;j<3;j++){
  const z=-3.35+2.68*j
  b(mar,-1.969,1.931,z,1.546,.197,2.67)
  b('#ffca44',-1.188,1.877,z,.026,.023,2.65)
  b(luz,-1.949,1.823,z,1.14,.043,2.275)
  r.placa(-1.183,1.959,z,1.839,.162,H,['1   PRIMEROS','2   SEGUNDOS','3   POSTRES'][j],mar,alba,416,58)
  for(let a=0;a<2;a++){
   const v=z+(a-.5)*1.265,id=2*j+a
   b('#677e7d',-1.91,1.097,v,1.27,.063,1.23)
   b('#8da4a1',-1.91,1.13,v,1.22,.043,1.185)
   montura(t,-1.91,1.163,v,1.227,1.181)
   for(let k=0;k<3;k++)for(let i=0;i<3;i++)comida(t,-1.511-k*.401,1.153,v+.385*(i-1),id,.985)
   b(tinta,-1.254,1.197,v,.041,.18,.884)
   r.placa(-1.228,1.2,v,.847,.156,H,['Ensalada','Gazpacho','Paella','Tortilla','Sandía','Flan'][id],cal,tinta,211,48)
  }
 }
 for(const h of [1.37,1.774])b(acero,-1.302,h,-.67,.054,.045,8.084)
 // Punto de recogida y cubiertos.
 for(let i=0;i<10;i++){
  const y=1.096+i*.029
  b(i%2?'#398d84':'#76bfb2',-1.67,y,-5.78,.567,.027,.819)
  if(i===9)montura(t,-1.67,y+.024,-5.78,.537,.806)
 }
 for(let i=0;i<3;i++){
  const z=-5.19+i*.205
  red('#537570',-1.596,1.191,z,.181,.235)
  for(let n=0;n<8;n++){
   const x=-1.6+.054*cos(2.4*n),v=z+.043*sin(n*2.4)
   tubo(acero,[x,1.24,v],[x+.037*cos(n),1.414+.047*azar(),v+.043*sin(n)],.021)
   bola(acero,x+.037*cos(n),1.448,v+.036*sin(n),.028,.051,.035)
  }
 }
 for(const [z,name,w] of [[-5.62,'BANDEJAS',1.57],[4.584,'CAJA',1.19]]){
  b(mar,-1.96,2.237,z,.112,.459,w+.043)
  for(const s of [-1,1])red(gris,-1.96,3.017,z+s*w*.356,.021,1.2)
  r.placa(-1.899,2.245,z,w,.409,H,name,mar,cal,270,71)
 }
 b(roble,-3.117,.204,4.116,.88,.156,1.3)
 // Caja registradora, rollo, pequeña pantalla, bebidas y cestas de pan.
 // Platillo del cambio junto al final de las guías.
 b(acero,-.853,.948,5.261,.131,.098,.096)
 red(mar,-.853,1.002,5.261,.125,.016)
 red('#f4dfa4',-.853,1.012,5.261,.109,.006)
 b('#ded7bb',-1.79,1.214,4.698,.654,.25,.71)
 b(tinta,-1.767,1.367,4.698,.472,.082,.608)
 for(let a=0;a<5;a++)for(let j=0;j<6;j++)b(j===5?rojo:lino,-1.941+a*.083,1.424,4.484+j*.087,.067,.041,.073)
 b(cal,-1.451,1.515,4.683,.283,.452,.749)
 b(tinta,-1.29,1.565,4.678,.057,.225,.632)
 r.placa(-1.251,1.58,4.68,.56,.165,H,'GRÀCIES',tinta,'#a6efaa',168,49)
 b('#fff9eb',-1.577,1.755,4.821,.129,.113,.171,0,0,-.31)
 for(let j=0;j<6;j++)botella(t,-1.556,1.088,3.547+.117*j,.926,j%2?'#479fa8':'#87bccc')
 for(let j=0;j<2;j++){
  b(roble,-2.209,1.225,3.662+j*.416,.643,.276,.381)
  for(let k=0;k<5;k++)bola('#e9b05e',-2.447+k*.123,1.372+.018*cos(k),3.659+j*.416,.138,.14,.323,.127*k)
 }
 t.unir('Línea de autoservicio, guías, cocina y caja')
 b('#c4eced',-1.308,1.571,-.67,.018,.384,8.04)
 t.unir('Protector de los platos',vidrio,false)
 // Refrigerador de bebidas y estante de devolución.
 b('#f7efe0',4.29,1.25,-4.83,1.026,2.26,2.43)
 b(tinta,3.766,1.24,-4.83,.08,1.967,2.233)
 for(let i=0;i<4;i++){
  const y=.323+i*.443
  b(acero,3.684,y,-4.83,.289,.036,2.058)
  for(let j=0;j<12;j++)botella(t,3.623,y+.025,-5.732+.165*j,1,i%2?j%3?'#3ea8c4':'#78a392':j%3?'#b73f27':'#e5a331')
 }
 for(let z of [-5.901,-4.83,-3.755])b(alba,3.48,1.233,z,.054,1.995,.057)
 r.placa(3.756,2.304,-4.83,2.277,.256,-H,'BEBIDAS',rojo,cal)
 b(mar,1.13,.834,-6.96,3.451,1.431,.68)
 b(cal,1.56,1.551,-6.96,1.1,.022,.694)
 for(let j=0;j<3;j++)for(let i=0;i<11;i++)red(cal,.111+j*.379,1.56+i*.03,-6.948,.328,.04)
 b('#8b5635',4.55,.771,2.54,.619,1.273,1.511)
 for(let i=0;i<7;i++)b(lino,4.231,.247+i*.172,2.54,.067,.065,1.362)
 r.placa(4.218,1.297,2.54,1.349,.21,-H,'BANDEJAS',mar,cal)
 t.unir('Vajilla y nevera')
}

function mesa(t,x,z,bar=false){
 const {caja:b,tubo,red}=t
 const k=bar?noche:'#315f5b'
 b(bar?'#c29769':'#fff0c4',x,.906,z,1.31,.075,.956)
 for(const i of [-1,1]){
  b(k,x,.851,z+i*.465,1.32,.049,.036)
  const u=x+i*.93
  b(bar?noche:'#cc753f',u,.562,z,.427,.054,.478)
  for(const j of [-1,1]){
   b(k,x+i*.538,.513,z+j*.354,.056,.758,.054)
   for(const h of [-1,1])tubo(k,[u+h*.204,.147,z+j*.211],[u+h*.163,.54,z+j*.19],.034)
   tubo(k,[u+i*.176,.538,z+j*.211],[u+i*.24,1.046,z+j*.232],.032)
  }
  for(const h of [.839,1.039])b(k,u+i*(h<1?.22:.241),h,z,.041,.045,.505)
  for(let n=-2;n<=2;n++)tubo(k,[u+i*.218,.836,z+n*.079],[u+i*.241,1.036,z+n*.081],.014)
 }
 if(!bar){
  b(mar,x,1.036,z-.328,.218,.173,.11)
  b(alba,x,1.123,z-.328,.19,.09,.049,0,.197)
  red('#b2c7ca',x-.19,.999,z-.311,.074,.11)
  red(rojo,x-.19,1.068,z-.311,.079,.031)
 }
}
function mesas(t,r){
 const {caja:b,red,poner}=t
 for(const [x,z] of mesasSelf)mesa(t,x,z)
 b('#937050',-4.556,.582,13.4,.624,.927,12.12)
 b(cobre,-4.535,1.041,13.4,.784,.074,12.29)
 for(let j=0;j<60;j++)b(j%2?lino:'#eed0a6',-4.786,2.38,7.355+j*.211,.067,2.61,.192)
 for(let j=0;j<4;j++){
  const z=8.93+3.16*j
  maceta(t,-4.524,1.087,z-.93,.82)
  b(sombra,-4.69,2.36,z,.133,1.039,1.683)
  r.cartel(-4.614,2.376,z,1.551,.93,H,243,156,(c,w,h)=>{
   c.fillStyle=['#7abacb','#fcbe68','#7ec5d5','#e9915e'][j];c.fillRect(0,0,w,h)
   c.fillStyle='#ffecac';c.beginPath();c.arc(67+j*30,47,19,0,7);c.fill()
   c.fillStyle=mar;c.fillRect(0,79,w,h)
   c.fillStyle=cal;c.beginPath();c.moveTo(98,92);c.lineTo(132,31);c.lineTo(132,92);c.fill()
   c.fillStyle='#e65f36';c.beginPath();c.moveTo(136,42);c.lineTo(161,91);c.lineTo(136,91);c.fill()
   c.fillStyle='#ffe1a3';c.beginPath();c.ellipse(70,170,170,47,.09,0,7);c.fill()
  })
 }
 maceta(t,3.966,.126,19.281,1.35)
 maceta(t,-4.278,.126,19.15,1.065)
 t.unir('Mesas de formica y sillas del self-service')
}
// Bar de Poniente. Fachada propia a las mesas azules, sin paso al self-service.
function terraza(parent){
 const t=taller(parent),{caja:b,red,bola}=t,r=rotulos(parent)
 pavimento(t,245.05,389.03,18.86,7.48,.128,['#885539','#976340','#995f3d','#83583c'])
 b('#fcba3e',245.05,1.926,385.427,18.93,3.76,.184)
 for(const x of [235.65,254.45])b(cal,x,1.92,389,.161,3.83,7.45)
 b('#c8784a',245.05,3.889,389,19.2,.226,7.68)
 b(cal,245.05,3.724,389,19.22,.13,7.72)
 for(let j=0;j<17;j++)b('#783f29',245.05,3.551,385.481+j*.439,18.78,.184,.131)
 for(let j=0;j<8;j++){
  const x=236.342+j*2.489
  b(cal,x,3.389,388.94,.104,.167,7.346)
  tuboLuz(t,x,388.03,2.626)
  if(j%2)tuboLuz(t,x,391.03,2.65)
 }
 for(const x of [235.65,240.07,243.24,246.86,250.37,254.45]){
  b(alba,x,1.856,392.67,.121,3.56,.123)
  b('#803d2f',x,.796,392.67,.174,1.376,.172)
 }
 for(const x of [239.42,250.68])b(cal,x,2.93,392.71,7.68,.112,.12)
 b(cal,245.05,3.42,392.75,19.14,.654,.278)
 // Barra en L, lámparas y cafetera de la foto 185, separadas del autoservicio.
 b(roble,245.05,.711,387.953,18.7,1.159,.647)
 b(acero,245.05,1.273,387.991,18.9,.097,.823)
 b(roble,253.011,.712,389.093,2.706,1.134,1.634)
 b(acero,253.011,1.266,389.093,2.806,.096,1.73)
 for(let j=0;j<105;j++)b(tono(['#e4aa59','#da9a53','#dfa051']),235.79+j*.177,.762,388.282,.173,.912,.046)
 b('#855138',245,1.112,388.318,18.69,.035,.037)
 b(gris,245,.313,388.456,18.69,.041,.041)
 b('#80382c',246.37,1.053,388.453,.32,1.84,.32)
 b(cal,246.37,2.656,388.453,.294,1.456,.293)
 for(const x of [238.8,242.29,246.75,251.12]){
  b('#a9c5be',x,1.93,385.549,3.085,1.102,.056)
  for(const y of [1.341,2.052]){
   b(sombra,x,y,385.798,3.17,.064,.526)
   for(let j=0;j<15;j++)botella(t,x-1.42+j*.197,y+.042,385.86,1.06,tono([verde,mar,'#853c21',rojo]))
  }
 }
 b(acero,245.24,1.464,386.385,1.343,.89,.892)
 for(let j=0;j<4;j++){
  red(alba,244.78+.31*j,1.986,386.54,.18,.142)
  red(noche,244.81+.31*j,1.639,386.856,.101,.082,.101,0,H)
  b(noche,244.81+.31*j,1.492,386.98,.058,.068,.333)
 }
 for(let z of [386.93,388.45])b(rojo,251.783,1.543,z,1.255,.16,.431)
 for(const x of [238.82,241.51,249.73]){
  red(noche,x,.89,388.81,.49,.069)
  for(const s of [-1,1])for(const u of [-1,1])b(noche,x+.166*s,.494,388.81+.171*u,.037,.77,.037)
  montura(t,x,.396,388.81,.38,.38)
 }
 for(const x of mesasBar)mesa(t,x,390.74,true)
 b(cal,240.03,2.513,386.515,3.939,1.08,1.316)
 r.placa(240,2.66,387.185,3.514,.518,0,'TAKE   AWAY',cal,'#943431',475,79)
 r.placa(245.05,3.42,392.9,3.78,.53,0,'BAR',cal,tinta)
 t.unir('Bar de Poniente · terraza azul')
 r.terminar()
}
export function crearSelf(scene){
 semilla=105
 const grupo=new T.Group(),bar=new T.Group()
 grupo.position.set(280.4,0,375.6);grupo.rotation.y=-ang
 scene.add(grupo,bar)
 const t=taller(grupo),r=rotulos(grupo)
 fachada(t,r);servicio(t,r);mesas(t,r);r.terminar()
 terraza(bar)
 return {walls:[],update(t,dt,camera){
  const c=camera.position
  grupo.visible=Math.abs(c.x-280)<166&&Math.abs(c.z-382)<169
  bar.visible=Math.abs(c.x-245)<133&&Math.abs(c.z-389)<135
 }}
}


// El jugador lleva el mismo objeto por las guías, pasando por caja y a la mesa.
// Fuera de una comida se oculta la raíz entera.
export function crearBandeja(scene){
 const grupo=new T.Group(),t=taller(grupo)
 scene.add(grupo);grupo.name='Bandeja de Anahí';grupo.visible=false
 t.caja('#186965',0,.013,0,.735,.026,.441)
 t.caja('#58b8a3',0,.03,0,.701,.012,.417)
 for(const i of [-1,1]){
  t.caja(mar,.358*i,.049,0,.021,.047,.438)
  t.caja(mar,0,.049,i*.213,.703,.047,.018)
 }
 t.caja(alba,.306,.042,0,.057,.014,.254)
 t.unir('Bandeja verde',pintura,false)
 t.caja(acero,-.19,.051,-.168,.163,.012,.014)
 t.caja(mar,-.225,.052,-.168,.116,.016,.019)
 t.bola(acero,-.092,.052,-.168,.068,.016,.042)
 const cubierto=t.unir('Cubierto',pintura,false)
 const cobro=taller(scene),[cx,cz]=self(-.853,5.261)
 cobro.red('#fab631',0,0,0,.046,.006)
 cobro.red('#ffde81',0,.003,0,.036,.002)
 const cambio=cobro.unir('Moneda en el platillo',pintura,false)
 cambio.position.set(cx,1.018,cz);cambio.visible=false
 const opciones=[]
 for(let id=0;id<6;id++){
  const j=id>>1
  comida(t,[-.213,.041,.219][j],.038,[-.014,-.045,.082][j],id,[.74,.72,.48][j])
  opciones.push(t.unir('Plato '+id,pintura,false))
 }
 // Copias ligeras de la bandeja. La malla de cada plato y los materiales
 // son compartidos, la selección y la posición son propias de cada pedido.
 function duplicar(k){
  const copia=grupo.clone()
  scene.add(copia);copia.name='Bandeja de la fila '+(k+1)
  const piezas=opciones.map(o=>copia.children[grupo.children.indexOf(o)])
  return {dibujar:presentar.bind(null,copia,piezas),ocultar(){copia.visible=false}}
 }
 function dibujar(x,y,z,a,eleccion,edad,comiendo){
  presentar(grupo,opciones,x,y,z,a,eleccion,edad,comiendo)
 }
 function presentar(grupo,opciones,x,y,z,a,eleccion,edad,comiendo){
  if(grupo===cubierto.parent)cubierto.visible=!comiendo
  grupo.scale.setScalar(1)
  grupo.visible=true;grupo.position.set(x,y,z);grupo.rotation.y=a
  for(let i=0;i<6;i++){
   const j=i>>1,o=opciones[i]
   o.visible=eleccion[j]===i
   o.position.y=j===eleccion.length-1?.144*(1-Math.min(1,edad/.287))**2:0
  }
 }
 return {dibujar,duplicar,cobrar(v){cambio.visible=v},devolver(){cubierto.visible=true},guardar(y,k){grupo.position.y=y;grupo.scale.setScalar(k)},ocultar(){grupo.visible=cambio.visible=false}}
}
