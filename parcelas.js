import {reflejos} from './acabados.js'
import {cota,apoyar} from './relieve.js'
import cotas from './cotas.json'
import * as T from 'three'
import {equipo} from './model.js'
import {vientoGLSL} from './brisa.js'
import {declaraciones} from './sombras.js'

// Una carta de materiales para toda la acampada. Se dibuja una vez, en local.
// Las telas, el esmalte de la carrocería y el ribete admiten tintes por parcela.
const W=2048,H=1536, marfil='#fff9e6', goma='#293337', acero='#c2c6bd',sombra='#667675',cal='#ffffff'
const A=1,B=2,pi=Math.PI,{sin,cos}=Math
const faro=[1625,1426,189,90],luces=[1837,1426,183,90],persiana=[1584,316,436,43]
const parabrisas=[1632,1200,387,149],limpio=[1900,1390,1,1],cristal=[16,12,592,296],oscuro=[628,12,592,296],
 rueda=[1236,12,336,336],aire=[1592,12,422,161],matricula=[1592,192,405,105],
 puerta=[16,340,289,665],vinilo=[328,340,588,450],mantel=[944,376,352,352],
 esterilla=[1328,374,691,365],lona=[329,815,678,191],chapa=[18,1034,1013,478],
 silla=[1056,769,293,391],tejido=[1377,766,630,395],felpudo=[1062,1191,508,244]

function materiales(scene){
 const cv=document.createElement('canvas'),c=cv.getContext('2d')
 cv.width=W;cv.height=H
 function rect(color,x,y,w,h,r=0){
  c.fillStyle=color
  if(!r)c.fillRect(x,y,w,h)
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function linea(color,w,...p){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function paint([x,y,w,h],fn){
  c.save();c.translate(x,y);c.beginPath();c.rect(-2,-2,w+4,h+4);c.clip();fn(w,h);c.restore()
 }
 function grad(w,h,...a){
  const g=c.createLinearGradient(0,0,w,h)
  for(let i=0;i<a.length;i++)g.addColorStop(i/(a.length-1),a[i])
  return g
 }
 function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=col;c.fill()}
 rect(cal,0,0,W,H)
 paint(parabrisas,(w,h)=>{
  rect(grad(0,h,'#27424b','#698d96','#456369','#202f30'),-2,-2,w+4,h+4)
  for(let i=0;i<8;i++){
   let x=w*(.5+.55*cos(63*i)),y=h*(.34+.16*sin(47*i))
   linea('#11232154',6,x,h,x+3,y)
   for(let j=0;j<7;j++)dot(x+cos(j*16)*36,y+sin(j*3.79)*12,22+10*sin(j*6.92),'#162a2545')
  }
  for(let x of [51,w-151]){
   rect('#18252494',x,73,102,140,21)
   rect('#18252494',x+20,29,62,38,12)
  }
  linea('#fffcef38',.097*w,w*.61,0,w*.37,h);linea('#fffcef28',.023*w,w*.685,0,w*.445,h)
  rect('#1521266b',-2,-2,w+4,h*.123)
 })
 paint(faro,(w,h)=>{
  rect(grad(0,h,'#b5b5a8','#ecebdc','#fffcec','#cccac1','#fdf8e3'),-2,-2,w+4,h+4)
  for(let i=0;i<w;i+=8){
   rect('#736d584d',i,0,2,h);rect('#fff8e4ae',i+2,0,2,h)
  }
  rect('#73624880',0,0,w,5)
  dot(w*.35,h*.45,21,'#fffdea75')
 })
 paint(luces,(w,h)=>{
  rect(grad(0,h,'#782519','#ff582d','#f84720','#871e1e'),-2,-2,w+4,h+4)
  for(let i=0;i<w;i+=6)rect('#fad28677',i,0,2,h)
  for(let j=0;j<h;j+=11)rect('#60281a55',0,j,w,3)
 })
 paint(persiana,(w,h)=>{
  rect('#d9d7c9',-3,-3,w+6,h+6)
  for(let i=1;i<h;i+=6){rect('#afb2ac',0,i,w,2);rect('#edeadf',0,i+2,w,1)}
 })
 paint(chapa,(w,h)=>{
  rect(grad(0,h,'#e3e3da','#fffcf6','#fffefc','#ecebe6'),-2,-2,w+4,h+4)
  for(let i=1;i<h;i+=10){rect('#53473326',0,i,w,1.3);rect('#fff9',0,i+2,w,1.45)}
 })
 // Un reflejo del pinar sobre visillos de algodón con recogedores.
 function ventana(w,h,os=false,pl=false){
  rect(grad(0,h,'#26383a','#55737b','#263c3c','#142925','#34484a'),-3,-3,w+6,h+6)
  rect('#c6d8bc2e',0,h*.39,w,h*.052)
  for(let i=0;i<9;i++){
   let x=w*(.5+.55*cos(63*i)),y=h*(.41+.16*sin(47*i))
   linea('#11232154',7,x,h,x+3,y)
   for(let j=0;j<7;j++)dot(x+cos(j*16)*36,y+sin(j*3.79)*12,22+10*sin(j*6.92),'#162a2545')
  }
  for(const s of [-1,1]){
   c.save();if(s===1){c.translate(w,0);c.scale(-1,1)}
   for(let i=0;i<(os?4:7);i++){
    let m=(os?.044:pl?.042:.036)*w,x=-3+i*m
    c.fillStyle=grad(m,h,os?'#a1a192':'#dcc9a0',os?'#767b70':'#fff4d8',os?'#4b5651':'#c3ab84')
    c.globalAlpha=i%2?.66:.97
    c.beginPath();c.moveTo(x,0);c.lineTo(x+m+2,0)
    c.bezierCurveTo(x*.84+m,.43*h,x*.55+m,.61*h,x*.52+m,h*.7)
    c.lineTo((x+m)*.87,h+1);c.lineTo(x*.87,h+1)
    c.lineTo(x*.52,h*.7);c.bezierCurveTo(x*.52,h*.57,x*.85,h*.39,x,0);c.fill()
   }
   c.globalAlpha=1
   rect(os?'#524f42':'#93734b',0,h*.68,w*(os?.113:.156),h*.041)
   c.restore()
  }
  rect(grad(0,h,'#b1dae968','#d6e5ec20','#253c4119','#15241e4d'),0,0,w,h)
  linea('#fffcef28',.082*w,w*.61,0,w*.37,h);linea('#fffcef25',.023*w,w*.685,0,w*.445,h)
  rect('#1521266b',0,0,w,h*.078)
  if(pl){
   for(let i of [0,.5,1]){
    rect('#223030b5',w*i-7,0,16,h)
    rect('#f1ebd9',w*i-5,0,10,h)
   }
   for(let i=0;i<16;i++)linea('#fffae71a',2.4,i*44,0,i*44+sin(i)*10,27,i*44,126)
  }
 }
 paint(cristal,ventana);paint(oscuro,(w,h)=>ventana(w,h,true));paint(vinilo,(w,h)=>ventana(w,h,false,true))
 paint(puerta,(w,h)=>{
  rect('#353b3b',-2,-2,w+4,h+4)
  rect('#c2c4ba',4,4,w-8,h-8,20)
  rect('#64665c',10,10,w-20,h-20,13)
  rect(grad(w,h,'#f1efe4','#fffef7','#dedbcf'),14,14,w-28,h-28,8)
  rect('#c9c4b8',32,401,225,222,16);rect('#edebe2',34,404,221,219,16)
  rect('#535951',24,353,243,5);rect('#fffeee',24,360,243,7)
  for(let i=0;i<5;i++)rect('#a09f93',61,536+i*11,165,5,3)
 })
 paint(rueda,(w,h)=>{
  const x=w/2
  rect('#242725',-2,-2,w+4,h+4)
  for(let [r,col] of [[163,'#343638'],[154,'#262929'],[128,'#1c1e1e'],[111,'#8e938f'],[104,'#d7d9d2'],[95,'#797c79'],[89,'#b9bcb7'],[61,'#989b96'],[49,'#d7d9d2'],[21,'#818982']])dot(x,x,r,col)
  for(let j=0;j<12;j++){let a=pi*j/6;dot(x+75*cos(a),x+75*sin(a),10,'#303734');if(j%3===0)dot(x+35*cos(a),x+35*sin(a),6,'#424a48')}
 })
 paint(aire,(w,h)=>{
  rect('#7e8178',-2,-2,w+4,h+4);rect('#e4e6d9',4,4,w-8,h-8,6)
  for(let j=0;j<8;j++){rect('#5d6460',12,16+j*17,w-24,9);rect('#f4f3ea',12,17+j*17,w-24,4)}
  for(let i=0;i<3;i++)rect('#d7d7c8',90+i*114,5,11,h-10)
 })
 paint(matricula,(w,h)=>{
  rect('#3a4342',-2,-2,w+4,h+4);rect('#e8e5d6',4,4,w-8,h-8,7)
  rect('#274769',6,6,40,h-12)
  // Placa de remolque de ambientación, sin reproducir matrículas.
  rect('#c3462c',55,6,w-61,h-12)
  for(let i=0;i<7;i++)rect('#3e3029',73+i*44,29,25,48,3)
 })
 for(const [a,step] of [[mantel,42],[esterilla,13],[silla,11],[tejido,8],[lona,7],[felpudo,12]])paint(a,(w,h)=>{
  rect(a===esterilla?'#c3ae87':a===felpudo?'#ab8661':'#fffef9',-3,-3,w+6,h+6)
  for(let i=-1;i<w;i+=step)rect(a===mantel?'#b22c1790':'#73624824',i,0,step*.46,h)
  for(let i=-1;i<h;i+=step)rect(a===mantel?'#bc3d2280':'#725a4027',0,i,w,step*.42)
  if(a===esterilla||a===felpudo)for(let [n,color,b] of [[6,'#755f47',8],[17,'#e7d2a9',8],[29,'#896849',4]]){
   c.lineWidth=b;c.strokeStyle=color;c.strokeRect(n,n,w-2*n,h-2*n)
  }
  if(a===silla)for(let i=12;i<w;i+=49){
   rect('#4e412866',i,0,8,h);rect('#4e412844',i+11,0,3,h)
  }
  if(a===tejido||a===lona){
   const g=c.createLinearGradient(0,0,w,h*.07)
   for(let i=0;i<=24;i++)g.addColorStop(i/24,i%4===0?'#3724162d':i%4===1?'#fff5dc29':'#775f460b')
   rect(g,0,0,w,h)
   for(const i of [4,w-6])rect('#5e4d3866',i,0,3,h)
   for(const i of [5,h-8])rect('#5e4d3866',0,i,w,4)
  }
 })
 const tex=new T.CanvasTexture(cv)
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:tex,side:T.DoubleSide})
 mat.userData.verano={value:0}
 mat.onBeforeCompile=s=>{
  scene.userData.filtroSol(s)
  reflejos(s,scene)
  s.uniforms.verano=mat.userData.verano
  Object.assign(s.uniforms,scene.userData.pasos)
  s.vertexShader=vientoGLSL+'uniform float verano; attribute vec3 lonaA,lonaB; attribute float tinte; varying float acabado; varying vec3 vParcela;\n'+s.vertexShader
   .replace('#include <project_vertex>',`
    acabado=floor(tinte/24.);
    float tejidoMovil=mod(tinte,24.);
    if(tejidoMovil>=3.){
      float f=floor(tejidoMovil/3.)/6.;
      vec3 origen=(instanceMatrix*vec4(position,1.)).xyz;
      float empuje=f*brisa(verano,origen.xz,.19+.06*f);
      vec3 direccion=vec3(.081,.014,-.044)*empuje*(.82+.36*sin(origen.x+origen.z*3.1-verano*4.44));
      transformed+=direccion*mat3(instanceMatrix);
    }
    #include <project_vertex>
    vParcela=(instanceMatrix*vec4(transformed,1.)).xyz;`)
   .replace('#include <color_vertex>',`#include <color_vertex>
    float pigmento=mod(tinte,3.);vColor.rgb*=pigmento<.5?vec3(1.):(pigmento<1.5?lonaA:lonaB);`)
  s.fragmentShader=declaraciones+'varying float acabado; varying vec3 vParcela;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.rgb*=sombraPasos(vParcela)*(.68+.32*smoothstep(.02,.63,vParcela.y));`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(acabado>3.5){
     totalEmissiveRadiance+=vec3(1.,.53,.129)*smoothstep(.59,.929,tardeVidrio);
    }else if(acabado>2.5){
     float interior=abs(dot(normal,viewMatrix[1].xyz));
     float sol=.122+.19*smoothstep(.25,1.,interior);
     diffuseColor.rgb*=vec3(1.086,1.022,.961);
     diffuseColor.rgb+=vec3(.087,.054,.018)*sol;
    }else if(acabado>.5){
     vec3 vista=normalize((viewMatrix*vec4(cameraPosition-vParcela,0.)).xyz);
     vec3 reflejo=inverseTransformDirection(reflect(-vista,normal),viewMatrix);
     float borde=1.-abs(dot(vista,normal));
     float claro=smoothstep(-.07,.75,reflejo.y);
     float filo=1.-smoothstep(.006,.092,abs(reflejo.y-.161));
     float brillo=acabado>1.5?.046*borde+.107*filo:.084*claro+.081*borde;
     if(acabado<1.5){
      diffuseColor.rgb=mix(diffuseColor.rgb,entorno(reflejo),.196+.31*borde);
      diffuseColor.rgb+=vec3(.04,.05,.058)*filo;
     }else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.948,.98),brillo);
    }else if(acabado<.5&&vParcela.y>1.92){
     float fondo=clamp((-inverseTransformDirection(normal,viewMatrix).y-.42)*2.,0.,1.);
     diffuseColor.rgb+=vec3(.044,.026,.008)*fondo;
    }`)
 }
 return mat
}

// Cada plantilla se triangula una vez. Los marcos y las piezas superpuestas
// conservan su propio plano de iluminación, incluso en las curvas pequeñas.
function plantilla(draw){
 const pts=[],uv=[],rgb=[],tint=[],index=[],vec=new T.Vector3(),color=new T.Color()
 let frame=new T.Matrix4()
 function local(x,y,z,angle,fn,tilt=0,roll=0){
  const prev=frame
  frame=prev.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,angle,roll,'YXZ')).setPosition(x,y,z))
  fn()
  frame=prev
 }
 function vertex(p,c,tx,u,v,shade=1){
  vec.fromArray(p).applyMatrix4(frame);pts.push(vec.x,vec.y,vec.z)
  const hue=typeof c==='number'
  color.set(hue?cal:c).multiplyScalar(shade)
  // Se codifican también acabado y respuesta a la brisa en el mismo atributo.
  const acabado=c==='#ffd991'?4:tx===lona||tx===tejido?3:tx===chapa||tx===puerta||c===acero?2:draw===frigorifico||tx===vinilo||tx===cristal||tx===oscuro?1:0
  rgb.push(color.r,color.g,color.b);tint.push(24*acabado+(hue?c:0)+(p.length===4?3*Math.round(6*p[3]):0))
  uv.push((tx[0]+u*tx[2])/W,1-(tx[1]+(1-v)*tx[3])/H)
  return tint.length-1
 }
 function quad(a,b,d,e,c,tx=limpio,shade=1){
  const i=vertex(a,c,tx,0,0,shade)
  vertex(b,c,tx,1,0,shade);vertex(d,c,tx,1,1,shade);vertex(e,c,tx,0,1,shade)
  index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function frontal(x,y,z,w,h,c,tx,shade){
  quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,tx,shade)
 }
 function suelo(x,y,z,w,h,c,tx,shade){
  quad([x-w/2,y,z+h/2],[x+w/2,y,z+h/2],[x+w/2,y,z-h/2],[x-w/2,y,z-h/2],c,tx,shade)
 }
 function caja(x,y,z,w,h,d,c,tx,shade=1){
  frontal(x,y,z+d/2,w,h,c,tx,shade)
  frontal(x,y,z-d/2,w,h,c,tx,shade)
  suelo(x,y+h/2,z,w,d,c,undefined,shade)
  suelo(x,y-h/2,z,w,d,c,undefined,shade*.74)
  for(const s of [-1,1])quad([x+s*w/2,y-h/2,z-d/2],[x+s*w/2,y-h/2,z+d/2],[x+s*w/2,y+h/2,z+d/2],[x+s*w/2,y+h/2,z-d/2],c,undefined,shade*.94)
 }
 function cara(points,c,tx=limpio,shade=1){
  const i=tint.length
  for(const [x,y,z,u,v] of points)vertex([x,y,z],c,tx,u,v,shade)
  for(let k=1;k+1<points.length;k++)index.push(i,i+k,i+k+1)
 }
 function aro(x,y,z,w,h,r,c,tx=limpio,depth=0,edge=acero,shade=1){
  const p=[]
  for(let j=0;j<4;j++)for(let k=0;k<=3;k++){
   let a=(j+k/3)*pi*.5
   let dx=(j===0||j===3?1:-1)*(w/2-r)+cos(a)*r,dy=(j<2?1:-1)*(h/2-r)+sin(a)*r
   p.push([x+dx,y+dy,z+depth,.5+dx/w,.5+dy/h])
  }
  cara(p,c,tx,shade)
  if(depth)for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   quad([a[0],a[1],z],[b[0],b[1],z],b,a,edge)
  }
 }
 function varilla(a,b,r,c=acero,n=6){
  const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const u=new T.Vector3(0,0,1)
  if(Math.abs(dir.z)>.94)u.set(0,1,0)
  u.cross(dir).normalize().multiplyScalar(r)
  const v=dir.clone().cross(u)
  function pt(p,k){return u.clone().multiplyScalar(cos(k*2*pi/n)).addScaledVector(v,sin(k*2*pi/n)).add(new T.Vector3().fromArray(p)).toArray()}
  for(let i=0;i<n;i++)quad(pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1),c)
 }
 function vaso(x,y,z,r,h,c,r2=r,n=10){
  const cap=[]
  for(let i=0;i<n;i++){
   const a=i*2*pi/n,b=(i+1)*2*pi/n
   const pt=(a,r,h)=>[x+r*cos(a),y+h,z+r*sin(a)]
   quad(pt(a,r,0),pt(b,r,0),pt(b,r2,h),pt(a,r2,h),c)
   cap.push([...pt(a,r2,h),0,0])
  }
  cara(cap,c)
 }
 draw({local,quad,frontal,suelo,caja,cara,aro,varilla,vaso})
 const g=new T.BufferGeometry()
 for(const [k,n,p] of [['position',3,pts],['uv',2,uv],['color',3,rgb],['tinte',1,tint]])g.setAttribute(k,new T.Float32BufferAttribute(p,n))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

// Vista longitudinal de chapa gofrada con testeros parcialmente inclinados,
// junta de goma continua, ventanales tintados y claraboya de metacrilato.
function casco({local,quad,frontal,suelo,caja,cara,aro},motor=false){
 const perfil=[[-2.73,.36],[2.67,.36],[2.81,.59],[2.81,2.1],[2.75,2.31],[2.63,2.51],[2.46,2.625],[2.27,2.665],[-2.39,2.665],[-2.57,2.637],[-2.71,2.542],[-2.79,2.39],[-2.82,2.21],[-2.82,.54]]
 if(motor)perfil.splice(1,7,[1.187,.36],[1.187,2.665])
 const z0=-2.68,z1=-.2
 for(let i=0;i<perfil.length;i++){
  const [x,y]=perfil[i],[u,v]=perfil[(i+1)%perfil.length]
  quad([x,y,z0],[x,y,z1],[u,v,z1],[u,v,z0],i===0?goma:A,i===2||i===perfil.length-2?chapa:limpio)
 }
 for(const z of [z0,z1]){
  const s=z===z0?-1:1
  cara(perfil.map(([x,y])=>[x,y,z,(x+2.82)/5.64,(y-.36)/2.31]),A,chapa)
  const u=motor?-.812:0
  frontal(u,.499,z+s*.007,5.48+u*2,.266,acero,undefined,.79)
  frontal(u,.974,z+s*.011,5.59+u*2,.131,B)
  frontal(u,1.083,z+s*.012,5.59+u*2,.034,B,undefined,.64)
  for(const k of motor?[-1]:[-1,1])frontal(k*1.487,1.719,z+.019*s,1.568,.784,cal,k*s>0?cristal:oscuro)
 }
 for(const k of motor?[-1]:[-1,1])local(k>0?2.81:-2.82,0,-1.44,k*pi/2,()=>{
  frontal(0,.974,.009,2.477,.131,B);frontal(0,1.083,.009,2.477,.034,B,undefined,.64)
  frontal(0,1.621,.022,1.67,.788,cal,oscuro)
 })
 frontal(.106,1.4,-.17,.838,1.963,cal,puerta)
 frontal(.106,1.824,-.158,.512,.55,cal,cristal)
 caja(-1.04,2.729,-1.466,.827,.128,.632,'#bed1c9')
 // Goma y faldón bajo la rueda.
 suelo(0,.331,-1.44,4.41,2.14,'#55584e')
 for(let z of [-2.734,-.132])aro(motor?-1.433:-.847,.386,z,.761,.761,.3805,cal,rueda)
}

function perfiles({local,frontal,caja,aro,varilla,quad,cara},motor=false){
 // Marcos de goma y pestaña de aluminio bajo el vierteaguas.
 function ventana(x,y,w,h,vidrio){
  aro(x,y,.002,w+.077,h+.082,.105,'#484c47',limpio,.031,acero)
  aro(x,y,.034,w+.014,h+.017,.083,'#b4b8aa',limpio,.022,'#313b37')
  aro(x,y,.058,w-.024,h-.024,.077,cal,vidrio)
  caja(x,y+h*.5+.053,.053,w+.125,.027,.104,acero)
  for(let s of [-1,1])caja(x+s*w*.313,y-h*.5+.025,.062,.098,.039,.036,'#464d49')
 }
 for(const s of [-1,1]){
  local(0,0,s===1?-.2:-2.68,s===1?0:pi,()=>{
   for(let j of [-1,1]){
    if(motor&&s*j>0)continue
    ventana(j*1.487,1.719,1.568,.784,j>0?cristal:oscuro)
    caja(2.694*j,1.494,.017,.023,1.795,.022,acero)
    caja(2.608*j,.753,.018,.152,.073,.035,'#e98131')
    caja(2.608*j,2.349,.018,.156,.056,.042,'#d7c693')
    varilla([2.31*j,.419,-.141],[2.41*j,.091,-.141],.033,sombra,5)
    caja(2.41*j,.071,-.141,.186,.032,.17,goma)
   }
   const u=motor?-.812:0
   caja(u*s,2.418,.022,5.49+u*2,.044,.059,acero)
   caja(u*s,.643,.014,5.595+u*2,.037,.026,sombra)
   caja(u*s,.859,.009,5.582+u*2,.017,.018,B)
   if(motor)caja(1.158*s,1.477,.016,.045,2.205,.039,acero)
   if(s===1){
    aro(.106,1.4,.001,.871,1.998,.067,sombra,limpio,.014,goma)
    aro(.106,1.4,.016,.837,1.96,.057,cal,puerta,.03,acero)
    ventana(.106,1.824,.516,.548,cristal)
    aro(.398,1.357,.047,.107,.173,.042,goma,limpio,.026,acero)
    caja(.353,1.389,.093,.149,.032,.045,acero)
    for(let y of [.687,1.29,2.087])caja(-.31,y,.061,.071,.089,.056,acero)
    caja(-2.436,1.268,.038,.431,.184,.073,cal,aire)
    caja(-2.436,.781,.038,.431,.184,.073,cal,aire)
   }else{
    caja(.051,1.831,.024,.693,.276,.042,cal,aire)
    caja(.051,1.356,.024,.693,.276,.042,cal,aire)
    aro(1.71,.746,.011,1.094,.409,.073,goma)
    aro(1.71,.746,.014,1.058,.375,.061,A,limpio,.019,acero)
    caja(1.707,.88,.041,.093,.04,.026,goma)
   }
  })
  if(!motor||s<0)local(s>0?2.81:-2.82,0,-1.44,s*pi/2,()=>{
   ventana(0,1.621,1.67,.788,oscuro)
   for(let k of [-1,1]){
    caja(k*1.159,1.341,.021,.044,1.487,.043,acero)
    caja(k*.953,1.082,.041,.161,.044,.071,acero)
    caja(k*.887,.699,.039,.382,.203,.089,goma)
    caja(k*.886,.701,.094,.344,.168,.035,cal,s<0?luces:faro)
    caja(k*.991,.7,.117,.102,.164,.021,'#f0a144')
   }
   caja(0,.474,-.037,2.454,.139,.174,sombra)
   if(s<0)for(let k of [-1,1]){
    let x=k*.55
    cara([[x-.093,.816,.033,0,0],[x+.093,.816,.033,1,0],[x,.647,.033,.5,1]],cal,luces)
    cara([[x-.056,.793,.036,0,0],[x+.056,.793,.036,1,0],[x,.688,.036,.5,1]],'#f6c6ab')
   }
   if(s<0)caja(0,.698,.039,.591,.16,.073,cal,matricula)
   else caja(0,.772,.028,.528,.19,.038,cal,aire)
  })
  local(motor?-1.433:-.847,.386,s>0?-.2:-2.68,s>0?0:pi,()=>{
   varilla([0,0,-.121],[0,0,.097],.383,goma,18)
   // Achatamiento de la banda inferior de la cubierta sobre tierra blanda.
   caja(0,-.393,-.013,.248,.082,.207,'#282a2b')
   aro(0,0,.099,.761,.761,.3805,cal,rueda)
   aro(0,0,.101,.142,.142,.071,acero,limpio,.02,sombra)
   const arc=(a,r)=>[cos(a)*r,sin(a)*r,.085]
   for(let i=0;i<14;i++){
    let a=i*pi/14,b=(i+1)*pi/14
    quad(arc(a,.403),arc(a,.463),arc(b,.463),arc(b,.403),sombra)
   }
  })
 }
 caja(-1.04,2.789,-1.466,.902,.066,.718,marfil)
 if(motor)return
 caja(1.35,2.697,-1.618,.592,.073,.562,acero)
 caja(1.35,2.742,-1.618,.627,.035,.583,marfil)
}

// Autocaravana capuchina compacta de principios de los dos mil. La cabina
// ocupa el extremo de la plaza ya reservada. Mantiene el avance orientado al camino.
function capuchina(d){
 casco(d,true)
 const {caja,local,frontal,cara,quad,aro}=d
 for(const [perfil,h] of [
  [[[1.169,.348],[2.671,.348],[2.805,.526],[2.791,.91],[2.658,1.091],[2.51,1.144],[2.09,2.006],[1.973,2.083],[1.169,2.083]],1.069],
  [[[1.158,2.057],[2.649,2.057],[2.788,2.149],[2.816,2.348],[2.774,2.534],[2.591,2.687],[2.228,2.802],[1.678,2.808],[1.158,2.665]],1.211]]){
  for(let i=0;i<perfil.length;i++){
   const [x,y]=perfil[i],[u,v]=perfil[(i+1)%perfil.length]
   quad([x,y,-1.44-h],[x,y,-1.44+h],[u,v,-1.44+h],[u,v,-1.44-h],i===0?sombra:A)
  }
  for(let s of [-1,1])cara(perfil.map(([x,y])=>[x,y,-1.44+h*s,0,0]),A)
 }
 for(let s of [-1,1]){
  const z=-1.44+s*1.074
  cara([[1.311,1.15,z,0,0],[2.414,1.15,z,1,0],[2.031,1.968,z,.8,1],[1.311,1.968,z,0,1]],goma)
  const v=z+s*.006
  cara([[1.347,1.198,v,0,0],[2.337,1.198,v,1,0],[1.998,1.926,v,.8,1],[1.347,1.926,v,0,1]],cal,parabrisas)
  frontal(1.995,1.571,z+s*.011,.026,.754,goma)
  frontal(1.485,.997,z+s*.009,.547,.077,B)
  frontal(1.926,.51,z+s*.007,1.451,.127,sombra)
  aro(1.964,.37,z+s*.018,.817,.817,.4085,goma)
  aro(1.964,.37,z+s*.052,.736,.736,.368,cal,rueda)
  aro(1.688,2.418,-1.44+s*1.217,.806,.399,.085,goma)
  aro(1.688,2.418,-1.44+s*1.224,.738,.331,.074,cal,oscuro)
  frontal(2.407,2.292,-1.44+s*1.222,.552,.046,B)
 }
 local(2.511,1.134,-1.44,pi/2,()=>{
  frontal(0,.496,.008,2.037,.984,goma)
  frontal(0,.486,.015,1.958,.899,cal,parabrisas)
 },-.453)
 local(2.8,0,-1.44,pi/2,()=>{
  caja(0,.469,-.039,2.143,.211,.146,goma)
  caja(0,.81,.005,1.124,.329,.048,sombra)
  for(let s of [-1,1]){
   caja(s*.798,.818,.009,.465,.246,.059,goma)
   caja(s*.742,.818,.041,.333,.194,.015,cal,faro)
   caja(s*.959,.818,.043,.088,.194,.016,'#e28a2f')
   caja(s*.888,2.277,.018,.137,.057,.032,'#ffeeb8')
  }
 })
}
function capuchinaCerca(d){
 perfiles(d,true)
 const {local,caja,varilla,aro}=d
 for(let s of [-1,1]){
  const z=-1.44+s*1.082
  caja(1.369,1.069,z,.167,.046,.039,goma)
  caja(1.26,1.246,z,.014,1.443,.016,sombra)
  caja(2.427,.944,z,.114,.06,.021,'#dd8b34')
  varilla([2.12,1.269,z],[2.028,1.434,z+s*.233],.027,goma)
  caja(2.034,1.493,z+s*.233,.124,.296,.149,goma)
  caja(1.968,1.492,z+s*.233,.012,.245,.127,'#7c969c')
  varilla([1.964,.37,z-s*.169],[1.964,.37,z+s*.048],.369,goma,16)
  aro(1.964,.37,z+s*.041,.117,.117,.058,acero)
 }
 local(2.511,1.134,-1.44,pi/2,()=>{
  for(let j of [-1,1])varilla([j*.497-.369,.139,.032],[j*.497+.336,.07,.032],.012,goma)
 },-.453)
 local(2.8,0,-1.44,pi/2,()=>{
  for(let j=0;j<5;j++)caja(0,.697+j*.054,.037,1.108,.029,.022,goma)
  caja(0,.48,.052,.514,.116,.017,'#cdcbbd')
  aro(0,.806,.051,.157,.111,.049,acero)
  aro(0,.806,.057,.127,.089,.037,'#2d5557')
  for(let i of [-1,0,1])varilla([.025*i-.009,.783,.061],[.025*i+.009,.829,.061],.006,marfil)
  for(let i of [-1,1]){
   caja(.97*i,.638,-.021,.18,.025,.089,sombra)
   caja(.97*i,.359,-.039,.176,.041,.083,sombra)
  }
  for(let j of [-1,1])caja(j*.783,.469,.036,.142,.077,.014,'#aeada1')
 })
}

// La forma y el color oscuro de estos siete avances se leen en la foto 123.
const levante=[[533.8,223.9,'#315a58'],[554,225,'#507e65'],[538,206,'#246f74'],[546,206.5,'#47796b'],[554,206.7,'#36576a'],[536,186,'#496766'],[554,187.5,'#2c6365']]
function toldo({quad,caja,frontal},modelo){
 const n=modelo===1?13:9,dx=5.91/n
 function h(x,z){
  const u=(z+.28)/3.23
  return 2.492-(z+.22)*.092-.083*Math.abs(x)/2.96-.043*sin(pi*u)-.053*u*Math.abs(sin(x*pi/2.956))
 }
 for(let i=0;i<n;i++){
  let x=-2.955+dx*i,u=x+dx,c=modelo===0||modelo===1&&i%2===1?A:marfil
  if(modelo===2)c=i===1||i===n-2?A:marfil
  for(let n=0;n<3;n++){
   const Z=-.28+(n+1)*3.23/3,z=Z-3.23/3
   quad([x,h(x,Z),Z],[u,h(u,Z),Z],[u,h(u,z),z],[x,h(x,z),z],c,lona,1.08-.04*n)
  }
  const a=h(x,2.95),b=h(u,2.95)
  // Caída festoneada y ribete.
  for(let j=0;j<5;j++){
   let l=x+j*dx/5,r=l+dx/5,y=a+(b-a)*j/5,v=a+(b-a)*(j+1)/5
   let f=y-.146-.054*sin(j*pi/5),g=v-.146-.054*sin((j+1)*pi/5)
   quad([l,f,2.952,.67],[r,g,2.952,.67],[r,v+.006,2.952],[l,y+.006,2.952],modelo===1?c:A,tejido)
   quad([l,f-.018,2.952,.67],[r,g-.018,2.952,.67],[r,g,2.952,.67],[l,f,2.952,.67],marfil)
  }
 }
 for(const s of [-1,1]){
  caja(s*2.821,1.083,2.834,.043,2.155,.043,acero)
  quad([s*2.955,1.994,2.948],[s*2.955,2.281,-.28],[s*2.955,h(2.955,-.28),-.28],[s*2.955,h(2.955,2.948),2.948],A,lona)
 }
}
function avance({local,caja,frontal,quad,varilla}){
 // Un paño lateral. Se refleja en el eje X para escoger lado.
 local(2.826,0,1.333,pi/2,()=>{
  quad([-1.53,.08,0],[1.53,.08,0],[1.53,2.406,0],[-1.53,2.12,0],A,tejido)
  for(const s of [-1,1]){
   frontal(-.164,1.321,s*.007,2.187,1.092,'#e3dbbf')
   frontal(-.164,1.321,s*.011,2.108,1.012,cal,vinilo)
  }
  caja(0,.18,0,3.073,.208,.035,A,limpio,.67)
  for(const j of [-1,1])caja(-.164+j*1.119,1.123,0,.029,2.093,.052,marfil)
 })
 frontal(2.544,1.09,2.855,.58,2.037,A,tejido)
 caja(2.256,1.092,2.855,.035,2.047,.042,marfil)
 for(let i=0;i<5;i++){
  let x=2.259+.116*i
  quad([x,.07,2.858],[x+.058,.074,2.884],[x+.058,2.105,2.884],[x,2.102,2.858],A,tejido)
  quad([x+.058,.074,2.884],[x+.116,.07,2.858],[x+.116,2.102,2.858],[x+.058,2.105,2.884],A,tejido,.79)
 }
 caja(2.244,.529,2.875,.025,.052,.025,acero)
 varilla([2.24,.483,2.879],[2.217,.411,2.897],.007,goma)
 caja(2.544,.147,2.863,.58,.154,.064,A,limpio,.63)
}
function anclajes({varilla,caja,vaso,local,suelo}){
 for(let s of [-1,1]){
  varilla([s*2.821,2.104,2.834],[s*2.821,2.401,-.17],.019,acero)
  varilla([s*2.826,2.093,2.839],[0,2.164,2.839],.022,acero)
  varilla([s*2.821,2.117,2.837],[s*3.061,.052,3.231],.01,'#e4d4a0',4)
  varilla([s*3.064,.026,3.24],[s*3.081,.183,3.256],.016,sombra)
  caja(s*2.821,.118,2.834,.069,.076,.068,goma)
  vaso(s*2.821,1.559,2.834,.034,.069,sombra)
  vaso(s*2.821,1.915,2.834,.094,.147,'#ffd991',.065)
  vaso(s*2.821,2.064,2.834,.087,.039,goma)
  vaso(s*2.821,1.906,2.834,.104,.018,marfil)
 }
 suelo(.106,.098,.339,.935,.478,cal,felpudo)
 caja(.104,.243,.04,.78,.047,.327,acero)
 for(let s of [-1,1]){
  caja(.104+s*.331,.151,.041,.039,.157,.304,sombra)
  for(let j=0;j<3;j++)caja(.104,.266,.046+(j-1)*.063,.697,.006,.02,goma)
 }
}

// Sillones de aluminio plegado con asiento de lona y cruceta de tijera.
function sillon({quad,caja,frontal,varilla,local,aro}){
 for(let s of [-1,1]){
  const x=s*.252
  varilla([x,.088,-.259],[x,.63,.182],.017,acero)
  varilla([x,.088,.259],[x,.61,-.181],.017,acero)
  varilla([x,.389,-.196],[x,.996,-.329],.018,acero)
  local(x,.614,.01,0,()=>aro(0,0,0,.062,.462,.027,marfil,limpio,.032,'#e1ddc8'),-pi/2)
  for(let k of [-1,1])caja(x,.096,k*.258,.048,.062,.071,goma)
  caja(x,.376,0,.057,.044,.045,sombra)
 }
 for(let z of [-.21,.21])varilla([-.251,.432,z],[.251,.432,z],.017,acero)
 varilla([-.252,.996,-.328],[.252,.996,-.328],.017,acero)
 quad([-.238,.441,.214],[.238,.441,.214],[.238,.441,-.201],[-.238,.441,-.201],A,silla)
 local(0,.728,-.267,0,()=>{
  frontal(0,0,0,.489,.554,A,silla)
  for(let s of [-1,1]){
   caja(s*.197,0,.001,.017,.552,.005,marfil)
   caja(s*.162,0,.001,.008,.552,.005,marfil)
  }
 },-.216)
}
// La toalla sigue la curva de la silla. El ribete cambia de color y
// el borde libre se mueve con el mismo viento que los faldones.
function toalla({quad,varilla}){
 const guia=[[.568,-.191],[.831,-.251],[.987,-.278],[1.048,-.319],[1.039,-.368],[.771,-.367],[.736,-.372],[.693,-.377],[.665,-.382],[.627,-.383]]
 for(let j=0;j<7;j++){
  function punto(i,k){
   const [y,z]=guia[i],f=k/7
   return [-.184+.344*f,y+.008*sin(3.21*k)+.009*f,z+.018*cos(1.81*k),i<5?0:(i-4)*.078]
  }
  for(let i=0;i<guia.length-1;i++){
   quad(punto(i,j),punto(i,j+1),punto(i+1,j+1),punto(i+1,j),i===0||i===5||i===7?marfil:A,tejido,.916+.109*sin(j*1.77))
  }
 }
}
function revista({local,caja,suelo,frontal}){
 local(-.018,.444,.016,.28,()=>{
  caja(0,.014,0,.252,.023,.321,'#ffecbb')
  suelo(0,.028,0,.253,.322,'#187da5')
  suelo(0,.029,-.097,.218,.073,'#ffd956')
  suelo(-.03,.03,.044,.127,.164,'#ff6848')
  for(let k=0;k<4;k++)suelo(.076,.03,k*.024,.061,.014,'#ffe5a7')
  caja(-.12,.018,0,.017,.024,.319,'#ef4e2e')
 })
}
function mesa({varilla,suelo,caja,frontal,aro,local}){
 local(0,.721,0,0,()=>{
  aro(0,0,0,1.489,.849,.049,marfil,limpio,.054,acero)
  aro(0,0,.054,1.468,.832,.047,marfil,limpio,.002,marfil)
 },-pi/2)
 for(let s of [-1,1]){
  varilla([s*.543,.112,-.363],[s*.543,.112,.363],.022,sombra)
  for(let k of [-1,1]){
   varilla([s*.543,.111,k*.341],[s*.548,.747,-k*.303],.021,acero)
   caja(s*.543,.098,k*.327,.057,.062,.095,goma)
  }
 }
}
function desayuno({suelo,caja,frontal,vaso,varilla,local}){
 suelo(0,.781,0,1.531,.878,cal,mantel)
 for(let s of [-1,1]){
  frontal(0,.704,s*.438,1.532,.16,cal,[944,376,352,55])
  local(s*.761,0,0,pi/2,()=>frontal(0,.701,0,.874,.164,cal,[944,376,197,58]))
  vaso(.446*s,.784,-.093*s,.102,.018,'#e0e3de',.124,16)
  vaso(.446*s,.802,-.093*s,.099,.009,marfil,.103,16)
  const x=.476*s,z=.242*s
  vaso(x,.784,z,.044,.095,s>0?A:'#cd5c39',.05)
  vaso(x,.879,z,.046,.006,marfil)
  vaso(x,.885,z,.039,.001,'#563d2e')
  for(let j=0;j<5;j++){
   const h=i=>[x+s*(.043+.031*sin(pi*i/5)),.837+.028*cos(pi*i/5),z]
   varilla(h(j),h(j+1),.0064,marfil,4)
  }
 }
 // Termo de café con tapa de rosca, asa y aro esmaltado.
 vaso(.04,.785,.089,.078,.189,marfil,.081)
 vaso(.04,.972,.089,.083,.045,A,.061)
 vaso(.04,1.018,.089,.044,.036,sombra)
 for(let y of [.812,.933])vaso(.04,y,.089,.082,.014,A)
 varilla([.104,.832,.089],[.168,.826,.089],.011,goma)
 varilla([.168,.826,.089],[.168,.953,.089],.011,goma)
 varilla([.168,.953,.089],[.104,.953,.089],.011,goma)
}
function frigorifico({caja,aro,varilla}){
 caja(0,.288,0,.577,.395,.362,A)
 caja(0,.484,0,.603,.081,.394,marfil)
 caja(0,.534,0,.564,.033,.357,'#f1e9d8')
 caja(0,.449,0,.592,.023,.386,sombra)
 for(let s of [-1,1]){
  varilla([s*.297,.338,0],[s*.297,.226,.199],.016,marfil)
  caja(s*.299,.338,0,.028,.052,.054,acero)
 }
 varilla([-.303,.228,.2],[.303,.228,.2],.021,marfil)
 aro(0,.329,.184,.131,.052,.018,marfil)
}
function encimera({caja,vaso,varilla}){
 caja(0,.689,0,.539,.064,1.279,marfil)
 for(let s of [-1,1])for(let k of [-1,1])varilla([s*.197,.074,k*.571],[s*.197,.69,k*.528],.019,acero)
 caja(0,.302,0,.421,.036,1.137,acero)
 vaso(.016,.719,-.179,.103,.059,marfil)
 vaso(.016,.777,-.179,.106,.23,A)
 vaso(.016,1.007,-.179,.111,.044,marfil)
 vaso(.016,1.051,-.179,.052,.02,acero)
 for(let s of [-1,1])vaso(s*.081,.719,.252+s*.051,.046,.117,'#b3cfa9',.055)
 caja(.007,.411,.113,.371,.181,.482,'#9b7952')
 caja(.007,.501,.113,.382,.019,.489,'#674c37')
}
function canadiense({quad,cara,suelo,frontal,caja,varilla,local},arc,extra=false){
 if(extra){
  for(let s of [-1,1]){
   const x=(arc?1.28:1.06)*s
   quad([0,2.128,2.31],[x,arc?1.721:1.258,2.29],[x,arc?1.721:1.258,-2.16],[0,2.128,-2.16],B,lona)
   varilla([0,2.128,2.314],[x,arc?1.721:1.258,2.29],.018,marfil)
   varilla([x,arc?1.721:1.258,2.29],[2.031*s,.063,2.61],.009,marfil)
  }
  varilla([-.518,.951,1.837],[.518,.951,1.837],.073,A,10)
  for(const x of [-.325,.325])caja(x,.937,1.901,.032,.157,.051,sombra)
  for(let i=0;i<13;i++)frontal(0,.229+i*.05,1.779,.848,.01,'#687b70')
 }
 const perfil=arc?[[0,2.025],[.77,1.878],[1.339,1.476],[1.72,.847],[1.928,.153]]:[[0,2.046],[1.237,1.035],[1.875,.155]]
 // Sobretecho tensado con un vuelo para proteger la entrada.
 for(let s of [-1,1]){
  for(let i=1;i<perfil.length;i++){
   let [u,y]=perfil[i-1],[x,h]=perfil[i]
   u*=s;x*=s
   quad([u,y,2.047],[x,h,2.047],[x,h,-2.059],[u,y,-2.059],A,tejido,i===1||!arc?1:.93)
   for(let z of [-1.912,-.666,.666,1.912]){
    quad([u,y+.012,z-.026],[x,h+.012,z-.026],[x,h+.012,z+.026],[u,y+.012,z+.026],arc?marfil:A,limpio,arc?.85:.57)
   }
   for(let k of [-1,1]){
    varilla([u,y,k*2.047],[x,h,k*2.047],.022,marfil,5)
    let z=1.761*k
    if(i===1)cara([[0,.103,z,0,0],[x,.103,z,1,0],[x,h,z,1,.62],[u,y,z,0,1]],marfil,tejido,.865)
    else quad([u,.103,z],[x,.103,z],[x,h,z],[u,y,z],marfil,tejido,.865)
   }
  }
  local(s*1.873,0,0,pi/2,()=>frontal(0,.146,0,3.994,.219,goma))
  for(let z of [-1.85,0,1.85]){
   let k=perfil[1]
   varilla([k[0]*s,k[1],z],[2.219*s,.063,z],.009,'#e9d7a8',4)
   varilla([s*2.247,.15,z],[s*2.194,.035,z],.016,sombra,5)
  }
  frontal(0,.168,s*1.764,3.74,.19,'#55564a')
 }
 suelo(0,.071,0,3.766,3.926,goma)
 suelo(0,.081,1.805,1.288,.632,cal,felpudo)
 // Mosquitera y cremallera con solapas recogidas.
 const door=[[-.832,.164],[-.756,.991],[-.523,1.359],[0,1.766],[.523,1.359],[.756,.991],[.832,.164]]
 cara(door.map(([x,y])=>[x,y,1.773,x+.5,y]),'#33423e',tejido,.71)
 for(let i=1;i<door.length;i++){
  const [x,y]=door[i-1],[u,v]=door[i]
  varilla([x,y,1.782],[u,v,1.782],.025,A,6)
 }
 for(let s of [-1,1]){
  quad([s*.819,.196,1.787],[s*.446,.196,1.787],[s*.708,.748,1.787],[s*.764,.988,1.787],A,tejido)
  quad([s*.756,.714,1.787],[s*.47,1.31,1.787],[0,1.74,1.787],[s*.525,1.38,1.787],A,tejido)
  varilla([s*.463,.177,1.798],[s*.745,.746,1.798],.019,marfil)
  varilla([s*.745,.746,1.798],[0,1.74,1.798],.019,marfil)
  caja(s*.738,.765,1.806,.144,.078,.048,sombra)
 }
 frontal(0,1.137,-1.774,.951,.386,A,tejido)
 frontal(0,1.132,-1.782,.818,.247,'#414943',silla)
 varilla([0,2.041,-2.081],[0,2.041,2.061],.029,acero)
 if(!arc)varilla([0,.086,1.803],[0,2.046,1.803],.023,acero)
}
function juvenil({caja,varilla,vaso}){
 // Lámpara de camping a pilas y bolsa de viaje con correas.
 vaso(1.259,.089,1.92,.109,.098,B)
 vaso(1.259,.188,1.92,.085,.131,'#eadcaa')
 vaso(1.259,.319,1.92,.11,.038,B,.063)
 for(let i=0;i<8;i++){
  const p=j=>[1.259+.09*cos(j*pi/8),.342+.129*sin(j*pi/8),1.92]
  varilla(p(i),p(i+1),.008,sombra,4)
 }
 caja(-1.152,.213,1.977,.52,.253,.316,A)
 caja(-1.152,.348,1.977,.454,.037,.264,A)
 for(let s of [-1,1]){
  caja(-1.152+s*.153,.224,1.977,.042,.293,.323,goma)
  varilla([-1.152+s*.153,.372,1.977],[-1.152+s*.092,.446,1.977],.013,goma)
 }
 varilla([-1.244,.446,1.977],[-1.06,.446,1.977],.02,sombra)
}
// La caravana pequeña junto a los aseos conserva la puerta abierta de la 164.
function pequena({local,frontal,caja,aro}){
 frontal(0,1.455,1.039,4.104,2.069,'#f3edda',chapa)
 caja(-.605,1.022,1.054,1.813,.057,.028,'#746858')
 caja(-.605,1.104,1.054,1.813,.022,.028,'#746858')
 caja(-.426,1.914,1.073,.554,.207,.04,cal,aire)
 caja(-.426,1.441,1.073,.554,.207,.04,cal,aire)
 caja(.706,.336,1.38,1.686,.026,.354,acero)
 for(let j=0;j<4;j++)caja(.706,.352,1.269+.074*j,1.582,.008,.035,sombra)
 for(let s of [-1,1]){
  local(s*2.112,0,0,s*pi/2,()=>{
   aro(0,1.581,.001,1.375,.809,.073,goma)
   aro(0,1.581,.006,1.276,.71,.05,cal,oscuro)
   caja(0,2.019,.038,1.406,.047,.085,acero)
   for(let k of [-1,1])caja(k*.88,.728,.023,.179,.104,.049,'#ba5340')
  })
  aro(s*1.578,1.78,1.106,.676,.624,.049,goma)
  aro(s*1.578,1.78,1.111,.592,.548,.042,cal,cristal)
  caja(s*1.578,2.112,1.115,.745,.03,.095,acero)
  aro(-.421,.396,s*1.137,.743,.743,.3715,cal,rueda)
  caja(.661,.864+s*.456,1.171,.84,.034,.031,'#65583e')
 }
 frontal(.661,1.829,1.163,.87,.515,'#686048',tejido)
 frontal(.661,1.637,1.178,.611,.283,'#c5bf9e',cristal)
 local(1.09,0,1.656,pi/2,()=>{
  for(let k of [-1,1]){
   aro(0,1.731,k*.083,.712,.695,.051,goma)
   aro(0,1.731,k*.089,.647,.618,.04,cal,cristal)
   caja(-.388,1.358,k*.071,.108,.073,.1,goma)
  }
 })
}

// Estores de lamas y un cristal abatible. El de la foto 81 queda
// abierto junto al mástil de la parabólica, orientado hacia el paso.
function estores({local,frontal,caja,varilla,aro}){
 local(-2.821,0,-1.44,-pi/2,()=>{
  local(0,2.028,.079,0,()=>{
   aro(0,-.394,.006,1.734,.825,.082,goma,limpio,.019,acero)
   aro(0,-.394,.031,1.644,.737,.063,'#879d9c',oscuro)
  },-.393)
  for(let k of [-1,1])varilla([k*.716,1.394,.066],[k*.716,1.469,.294],.012,acero)
 })
 for(let z of [-2.749,-.132]){
  frontal(1.487,1.937,z,1.497,.289,cal,persiana)
  caja(1.487,1.79,z,1.515,.025,.019,acero)
 }
}
// Escenas de acampada de julio. Solo varía el uso momentáneo del espacio.
// Los alojamientos se quedan en los mismos centros y con el mismo frente.
function siesta({quad,caja,frontal,aro,varilla}){
 for(let k=0;k<24;k++){
  const x=-2.82+.235*k,u=x+.235,y=2.171-.03*Math.abs(x)
  quad([x,.124,2.822],[u,.124,2.822],[u,y,2.822],[x,y,2.822],A,tejido,k%4?.96:.92)
 }
 caja(0,.229,2.835,5.646,.276,.039,A,limpio,.68)
 for(const x of [-1.579,1.579]){
  aro(x,1.268,2.841,1.731,.962,.107,marfil)
  aro(x,1.268,2.846,1.669,.894,.091,cal,vinilo)
  // Una cortina de lama baja hasta distinta altura en cada ventana.
  const h=x<0?.719:.512
  for(let i=0;i<9;i++){
   const y=1.718-h*i/9
   frontal(x,y,2.861,1.715,h/8.5,marfil,tejido,i%3?.87:.97)
  }
  varilla([x-.879,1.67-h,2.886],[x+.879,1.67-h,2.886],.021,acero)
 }
 for(let j=0;j<20;j++){
  const x=-.6+.06*j,U=x+.06
  function tela(u,y){return [u*(y<.3?1.06:1),y,2.847+.039*(1+sin(u*42.1+y*.51))]}
  for(let [a,b] of [[.147,1.23],[1.23,2.134]])quad(tela(x,a),tela(U,a),tela(U,b),tela(x,b),B,tejido,.87+.11*sin(x*42))
 }
 caja(.008,1.1,2.931,.028,1.968,.025,marfil)
 caja(.011,.397,2.95,.024,.065,.018,goma)
 caja(.012,.322,2.951,.014,.078,.013,acero)
 for(let s of [-1,1])caja(.616*s,1.091,2.886,.059,2.08,.05,marfil)
}
function despuesDeNadar({local,varilla,quad,caja,aro,cara}){
 // Tendedero en el lateral que ya ocupaba el avance. El centro queda libre.
 local(-2.51,0,1.431,-pi/2,()=>{
  const altura=x=>1.926+.099*x*x
  for(let s of [-1,1])varilla([1.252*s,.048,0],[1.252*s,2.107,0],.014,acero)
  for(let i=0;i<18;i++){
   const x=-1.24+i*.138
   varilla([x,altura(x),0],[x+.138,altura(x+.138),0],.008,marfil,4)
  }
  for(const [x,w,h] of [[-.524,.762,1.199],[.499,.601,.612]]){
   const toalla=x<0
   function pt(j,t){
    const u=x+w*(j/10-.5)
    return [u,altura(u)-t*h,.025*sin(j*1.816+.41*t)+.024*t,t]
   }
   for(let j=0;j<10;j++)for(let n=0;n<6;n++){
    const t=n/6,u=t+1/6
    quad(pt(j,u),pt(j+1,u),pt(j+1,t),pt(j,t),toalla?n%2?marfil:A:n===4?'#efbd59':B,tejido,j%3===0?.81:.99)
   }
   for(const s of [-1,1]){
    const u=x+(w*.421)*s
    caja(u,altura(u)+.016,.031,.024,.113,.039,s>0?'#e35239':'#e9b23c')
    caja(u,altura(u)+.016,.054,.03,.016,.009,goma)
    if(!toalla){
     const u=x+.277*s,y=altura(u)
     quad([u,y-.232,0],[u+.147*s,y-.316,.057],[u+.211*s,y-.124,.031],[u,y,0],B,tejido)
    }
   }
   if(!toalla)aro(x,altura(x)-.03,.026,.188,.09,.045,'#944028')
  }
 })
 // Bicicleta de paseo con ruedas radiadas y portabultos.
 local(-1.914,.103,1.409,pi*.49,()=>{
  for(const x of [-.54,.547]){
   for(let k=0;k<18;k++){
    const a=pi*k/9,b=a+pi/9
    varilla([x+.309*cos(a),.31+.309*sin(a),0],[x+.309*cos(b),.31+.309*sin(b),0],.026,goma,5)
    if(k%2===0)varilla([x,.316,0],[x+.304*cos(a),.31+.304*sin(a),0],.004,acero,4)
   }
   aro(x,.31,.043,.095,.095,.047,acero)
  }
  for(let [a,b] of [[[.52,.31],[.321,.759]],[[.321,.759],[-.127,.356]],[[-.127,.356],[-.54,.31]],[[-.54,.31],[-.212,.741]],[[-.212,.741],[-.127,.356]],[[-.212,.741],[.33,.717]]])varilla([...a,0],[...b,0],.024,'#d94f32')
  varilla([.321,.759,0],[.26,.98,0],.014,acero)
  varilla([.26,.98,-.229],[.26,.98,.229],.019,acero)
  varilla([-.212,.741,0],[-.24,.864,0],.014,acero)
  caja(-.244,.875,0,.224,.057,.142,'#774732')
  caja(-.54,.686,0,.376,.023,.174,acero)
  varilla([-.42,.338,0],[-.32,.014,.16],.013,sombra)
  aro(-.118,.333,.045,.18,.18,.09,sombra)
  varilla([-.118,.34,.058],[-.26,.319,.058],.018,acero)
  caja(-.26,.319,.098,.064,.021,.134,goma)
 })
}
function recoger({caja,varilla,aro,suelo,local}){
 // Esterilla enrollada sobre los bultos y dos piquetas que ya se han recogido.
 caja(-1.142,.246,1.535,1.038,.39,.61,'#785040')
 caja(-1.142,.367,1.535,1.048,.026,.626,'#bc9670')
 for(const k of [-1,1])caja(-1.142+k*.312,.257,1.535,.059,.404,.623,'#544038')
 caja(-1.142,.282,1.865,.193,.055,.042,acero)
 varilla([-1.855,.566,1.573],[-.465,.566,1.573],.135,A,14)
 for(const x of [-1.88,-1.48,-.732,-.45])varilla([x-.026,.566,1.573],[x+.026,.566,1.573],.14,x< -1.67||x>-.5?marfil:goma,14)
 for(let i=0;i<2;i++)varilla([-.869,.072,2.21+i*.09],[-1.126,.072,2.29+i*.11],.014,acero)
 local(1.379,.059,1.263,.29,()=>{
  caja(0,.3,0,.561,.576,.397,'#bf9865')
  caja(0,.561,0,.513,.062,.36,'#65452e')
  caja(0,.629,-.291,.562,.026,.232,'#dfba8b',undefined,1)
  caja(0,.574,.335,.564,.033,.299,'#ddb687')
  caja(0,.35,.203,.231,.146,.008,marfil)
  for(let i=0;i<3;i++)caja(.026,.377-i*.028,.209,.101,.008,.003,'#47594b')
 })
}
function partidaCartas({local,suelo,vaso,caja}){
 for(const [x,z,r] of [[.271,.16,.51],[-.381,-.154,.17],[-.343,-.193,-.17],[.332,.217,.162],[0,0,.034]]){
  local(x,0,z,r,()=>{
   const y=.786+.009*sin(25*z)
   caja(0,y+.004,0,.147,x===0?.033:.003,.213,marfil)
   const Y=y+(x===0?.021:.006)
   suelo(0,Y,0,.131,.196,'#ac3b30',tejido)
   suelo(0,Y+.001,0,.064,.067,'#db8764')
  })
 }
 vaso(.226,.781,-.244,.072,.126,'#759895',.082)
 vaso(.226,.908,-.244,.071,.003,'#e69037')
}
function manguera({local,caja,varilla,aro,vaso}){
 caja(.029,.425,0,.111,.82,.127,'#78856c')
 caja(0,.677,0,.296,.298,.234,'#e4d7b4')
 caja(0,.799,0,.32,.068,.302,'#6b876d')
 aro(.036,.655,.124,.129,.129,.062,'#5c6e65',limpio,.043,sombra)
 varilla([-.116,.579,0],[-.258,.579,0],.023,'#b99557')
 varilla([-.261,.579,0],[-.261,.474,0],.023,'#b99557')
 caja(-.236,.636,0,.121,.019,.033,'#b54937')
 for(let j=0;j<34;j++){
  const pt=i=>[.185*cos(i*.554),.288+.18*sin(i*.554),.123+.003*i]
  varilla(pt(j),pt(j+1),.019,'#417861',5)
 }
 varilla([-.261,.483,0],[-.177,.39,.128],.017,'#417861')
 caja(.29,.084,0,.181,.036,.184,'#4e939a')
 varilla([.286,.098,-.086],[.174,.61,0],.018,'#4e939a')
}
function apoyo({varilla,caja}){
 for(let s of [-1,1])varilla([2.655,.392,-1.44+.721*s],[3.392,.352,-1.44],.043,sombra)
 varilla([3.148,.357,-1.408],[3.49,.357,-1.408],.058,acero)
 varilla([3.243,.172,-1.334],[3.243,.51,-1.334],.022,acero)
 caja(3.289,.52,-1.334,.137,.018,.021,sombra)
 caja(3.237,.316,-1.382,.084,.093,.132,goma)
}
function gatoRueda({caja,varilla,aro}){
 caja(0,.01,0,.1,.02,.079,goma)
 varilla([0,.096,0],[0,.318,0],.024,acero)
 for(let k of [-1,1]){
  aro(0,.104,0+.031*k,.209,.209,.104,goma,limpio,.009,goma)
  aro(0,.104,0+.046*k,.108,.108,.054,acero)
 }
}
function pata({caja,varilla}){
 caja(0,.035,0,.267,.07,.231,'#957955')
 caja(0,.076,0,.179,.014,.149,'#665143')
 varilla([0,.083,0],[-.182,.386,0],.021,acero)
}
function calzos({quad}){
 for(let k of [-1,1]){
   const u=.369*k
   quad([u-.088,.002,-.085],[u+.088,.002,-.085],[u+.088,.002,.085],[u-.088,.002,.085],'#a4834d')
   quad([u+.086*k,.002,-.091],[u-.081*k,.163,-.091],[u-.081*k,.163,.091],[u+.086*k,.002,.091],'#da9543')
   for(let b of [-.091,.091]){
    quad([u+.086*k,.002,b],[u-.081*k,.163,b],[u-.081*k,.002,b],[u-.081*k,.002,b],'#ac7133')
   }
 }
}
function ventanaSiesta({local,aro,caja,frontal,varilla}){
 for(let s of [-1,1]){
  local(s*1.487,1.706,-.122,0,()=>{
   frontal(0,.013,0,1.514,.699,'#263a39')
   for(let j of [-1,1]){
    for(let i=0;i<7;i++){
     const x=.678-.042*i
     frontal(j*x,.013,.008+.005*(i%2),.049,.704,i%2?marfil:'#d1ba98',tejido)
    }
    caja(j*.578,-.069,.023,.317,.044,.031,A)
   }
   frontal(0,.194,.027,1.502,.327,cal,persiana)
   caja(0,.031,.031,1.519,.023,.029,acero)
  })
 }
}
function ecoLona({suelo}){
 for(let j=0;j<13;j++){
  const z=j*.29-1.8
  suelo(.07*sin(j*.44),.024,z,4.327+.27*sin(j+.2),.305,'#dcc79f',esterilla,.967)
 }
}

function contacto(){
 const cv=document.createElement('canvas'),c=cv.getContext('2d')
 cv.width=cv.height=64
 const grad=c.createRadialGradient(32,32,1,32,32,32)
 for(let [r,c] of [[0,'#170f0ed2'],[.47,'#281b1678'],[.79,'#2918102a'],[1,'#29181000']])grad.addColorStop(r,c)
 c.fillStyle=grad;c.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide})
}

// Se conserva una sola matriz por elemento. Los 250 conjuntos comparten sus
// plantillas, sin recorridos de objetos individuales en el árbol de la escena.
export function vestirParcelas(scene,renderer){
 const estatica=!renderer.isWebGLRenderer,material=materiales(scene)
 const lotes=[],patrones=[],colores=new Map()
 function color(c){
  if(!colores.has(c))colores.set(c,new T.Color(c))
  return colores.get(c)
 }
 function pieza(titulo,draw,distancia,sombra=false,espejo=false,mat=material){
  const g=plantilla(draw),lista=[]
  if(espejo){
   g.scale(-1,1,1)
   const ix=g.index.array
   for(let j=0;j<ix.length;j+=3){let tmp=ix[j];ix[j]=ix[j+1];ix[j+1]=tmp}
  }
  const p={titulo:'Parcela · '+titulo,g,lista,distancia,sombra,mat}
  patrones.push(p)
  return (q,a=cal,b=cal,x=0,z=0,ang=0,y=0)=>{
   const m=q.m.clone().multiply(new T.Matrix4().makeRotationY(ang).setPosition(x,y,z))
   lista.push({q,m,a:color(a),b:color(b)})
   return m
  }
 }
 function ubicar({x,z,a}){
  let q={m:new T.Matrix4().makeRotationY(-a).setPosition(x,0,z),p:new T.Vector3(x,1.3,z),d:0,visible:true}
  q.p.y+=cota(x,z)
  apoyar(q.m,2.1)
  lotes.push(q);return q
 }
 const mancha=estatica?null:pieza('Sombra de contacto',({suelo})=>suelo(0,0,0,1,1,cal,[0,0,W,H]),27,false,false,contacto())
 function occlusion(q,x,y,z,w,d){
  if(mancha)mancha(q,cal,cal,x,z,0,y).scale(new T.Vector3(w,1,d))
 }
 const pausa=pieza('Estores de la siesta',siesta,79,true)
 const toallas=pieza('Bici, tendedero y toalla',despuesDeNadar,36,true)
 const desmontar=pieza('Equipaje y rollo de esterilla',recoger,36,true)
 const juegos=pieza('Partida de cartas',partidaCartas,15)
 const toma=pieza('Toma, manguera y recogedor',manguera,24)
 const bajos=pieza('Lanza y estabilizadores',apoyo,23)
 const pataNivel=pieza('Estabilizador con taco',pata,25)
 const ruedaNivel=pieza('Rueda jockey',gatoRueda,25)
 const cuñas=pieza('Calzos del eje',calzos,23)
 const tablilla=pieza('Base de nivelación',({caja})=>caja(0,.5,0,.448,1,.286,'#966f43'),28)
 const ventanas=pieza('Cortinas y persiana',ventanaSiesta,27)
 const huella=pieza('Claro de tierra protegida',ecoLona,30)
 // Tres claros de límite dudoso. La huella no implica una ocupación documentada.
 for(let [x,z] of [[106.5,270],[106.5,293.55],[135.31,358.3]])huella(ubicar({x,z,a:pi/2}))
 const cristalAbierto=pieza('Estores y ventanilla abierta',estores,33)
 const carroceria=pieza('Carrocería',casco,188,true)
 const detalles=pieza('Perfiles y ventanas',perfiles,25)
 const motor=pieza('Autocaravana capuchina',capuchina,188,true)
 const motorCerca=pieza('Cabina y retrovisores',capuchinaCerca,25)
 const techos=[0,1,2].map(n=>pieza('Toldo de verano',d=>toldo(d,n),142,true))
 const laterales=[true,false].map(s=>pieza('Avance y ventanas de plástico',avance,98,true,s))
 const vientos=pieza('Sujeciones y lámparas',anclajes,23)
 const tapiz=pieza('Esterilla',({suelo})=>suelo(0,.084,1.414,5.51,2.978,cal,esterilla),54)
 const lectura=pieza('Toalla sobre el respaldo',toalla,21)
 const tebeo=pieza('La lectura de la tarde',revista,17)
 const plegable=pieza('Sillones de aluminio',sillon,37,true)
 const mesaP=pieza('Mesa de campaña',mesa,52,true)
 const cafe=pieza('Mantel y desayuno',desayuno,19)
 const hielo=pieza('Nevera de playa',frigorifico,28)
 const cocina=pieza('Cocina exterior',encimera,32)
 const tiendas=[0,1,2,3].map(k=>pieza('Tiendas bajo los pinos',d=>canadiense(d,k%2,k>1),114,true))
 const bolsa=pieza('Linterna y bolsa',juvenil,19)
 const aseos=ubicar({x:146.87,z:336.56,a:-.1})
 pieza('Caravana junto a los aseos',pequena,43)(aseos)
 occlusion(aseos,0,.026,0,6.51,3.55)
 occlusion(aseos,-.421,.026,1.078,1.298,.976)
 for(let [i,v] of equipo.caravanas.entries()){
  const lote=ubicar(v),lev=levante.find(([x,z])=>v.x===x&&v.z===z)?.[2]
  const tono=lev||v.c,normal=!lev&&i%5!==3
  const capuchina=v.claro&&i%8===7
  const modo=escena(i,v)
  // Los avances y los muebles conservan su propio plano de apoyo.
  const h=(cotas.vans[i]||[0,0,0,0,0,0,0,0,0]).map(n=>n*.001)
  const baseEje=Math.max(h[0],h[1],capuchina?h[7]:-.1,capuchina?h[8]:-.1)
  const enCruce=v.x===227.34||v.x===227.1||v.x===219.43||v.x===257.13
  const q={m:lote.m.clone(),p:lote.p,get visible(){return lote.visible},get d(){return lote.d}}
  q.m.elements[13]+=baseEje-.004
  for(let j=0;j<(capuchina?4:2);j++){
   const k=j>1?j+5:j,y=h[k],x=j>1?1.964:capuchina?-1.433:-.847,z=j%2?-.222:-2.659
   if(baseEje-y>.007)tablilla(lote,cal,cal,x,z,0,y).scale(new T.Vector3(1,baseEje-y,1))
   occlusion(lote,x,y+.002,z,.886,.544)
   if(!capuchina)cuñas(lote,cal,cal,x,z,0,y)
  }
  if(modo===1)pausa(q,tono,v.franja)
  if(modo===2)toallas(q,'#249aa0','#e45832')
  if(modo===3){
   desmontar(q,tono);occlusion(q,-1.142,.021,1.535,1.957,1.06);occlusion(q,1.379,.021,1.263,1.102,.956)
  }
  if(!capuchina){
   bajos(q)
   ruedaNivel(lote,cal,cal,3.238,-1.334,0,h[2])
   occlusion(lote,3.157,h[2]+.002,-1.403,1.127,.661)
   occlusion(lote,3.248,h[2]+.003,-1.344,.346,.182)
   for(let j=0;j<4;j++){
    const x=j%2?2.408:-2.408,z=j>1?-.337:-2.549,y=h[3+j]
    pataNivel(lote,cal,cal,x,z,x>0?0:pi,y).scale(new T.Vector3(1,(baseEje+.382-y)/.386,1))
    occlusion(lote,x,y+.002,z,.476,.379)
   }
   if(i%5===0||modo===1||modo===3)ventanas(q,v.franja)
  }
  if(!capuchina&&(i%5===1||v.x===159&&v.z===321.4))cristalAbierto(q)
  if(capuchina){
   motor(q,v.body,v.franja);motorCerca(q,v.body,v.franja)
  }else{
   carroceria(q,v.body,v.franja);detalles(q,v.body,v.franja)
  }
  techos[lev||i%5===3?0:i%5===2?2:1](lote,tono)
  if(lev||v.cerrado||modo===1)laterales[(v.side+1)/2](lote,lev||v.color)
  if(lev||modo===1)laterales[(1-v.side)/2](lote,lev)
  vientos(lote)
  const suelo=modo!==3&&(v.cerrado||lev||i%4===0||modo===1||modo===2)
  const base=suelo?0:-.053
  const apoyo=suelo?.085:.028
  occlusion(lote,0,.027,-1.48,7.22,3.951)
  occlusion(lote,.104,apoyo,.111,1.28,.738)
  for(const s of [-1,1])occlusion(lote,s*2.821,.026,2.834,.391,.338)
  if(suelo)tapiz(lote)
  if(i%6===0&&modo!==1&&modo!==3)toma(lote,cal,cal,2.373,2.259,.48,base)
  if(modo===1||modo===3)continue
  const offset=(v.mesa?.13:.24)*sin(2.41*i)
  const dx=.18*cos(i*4.27)
  for(const s of [-1,1]){
   const ang=v.mesa?1.352:.45+.14*cos(i)
   if(modo===2&&s<0)continue
   const d=(v.mesa?1.219:1.324)+.102*sin(i+2*s)
   const z=1.38+offset+s*.15+.161*sin(i*s*6.574)
   occlusion(lote,d*s+dx,apoyo,z,1.102,1.002)
   const a=-s*(ang+.18*sin(i+s))
   for(let j of [-1,1])for(let k of [-1,1]){
    const x1=.252*k,z1=.258*j
    occlusion(lote,d*s+dx+x1*cos(a)+z1*sin(a),apoyo+.004,z+z1*cos(a)-x1*sin(a),.219,.224)
   }
   plegable(lote,v.franja||tono,cal,d*s+dx,z,a,base)
   if(s===1&&(enCruce||i%11===5))lectura(lote,v.x===227.34?'#168793':i%2?'#e26d46':'#d99b37',cal,d*s+dx,z,a,base)
   if(s===-1&&v.x===227.34)tebeo(lote,cal,cal,d*s+dx,z,a,base)
  }
  if(v.mesa){
   occlusion(lote,dx,apoyo,1.379+offset,2.39,1.579)
   const giro=.131*sin(i)
   for(let j of [-1,1])for(let k of [-1,1]){
    const x1=.543*k,z1=.327*j
    occlusion(lote,dx+x1*cos(giro)+z1*sin(giro),apoyo+.003,1.379+offset+z1*cos(giro)-x1*sin(giro),.219,.235)
   }
   const apoyoMesa=mesaP(lote,cal,cal,dx,1.379+offset,giro,base)
   // Compartir la matriz exacta, incluido el relieve, con el picnic vivo.
   if(v.x===227.1&&v.z===243.76&&!estatica)scene.userData.mesaN5=apoyoMesa
   else if(i%3!==2)cafe(lote,tono,cal,dx,1.379+offset,.131*sin(i),base)
   else juegos(lote,cal,cal,dx,1.379+offset,.131*sin(i),base)
  }
  if(modo===2)continue
  if(v.nevera)occlusion(lote,v.side*2.197,apoyo,.623,1.073,.778)
  if(v.termo)occlusion(lote,-v.side*2.39,apoyo,1.246,1,2.038)
  if(v.termo)cocina(lote,v.termo,cal,-v.side*2.39,1.246,0,base)
  if(v.nevera)hielo(lote,normal?'#377a91':'#cf6341',cal,v.side*2.197,.623,-v.side*.21,base)
 }
 for(let [i,v] of equipo.canadienses.entries()){
  const q=ubicar(v)
  occlusion(q,0,.017,0,5.48,5.42)
  tiendas[i%4](q,v.c,i%3?'#eee0ba':'#7ca49e')
  bolsa(q,i%2?'#bc5a37':'#3e6e74',i%2?'#47706e':'#c44429')
 }
 // En el GLB se hornea el color por paleta. La versión de paseo emplea
 // atributos de instancia y agrupa cada modelo en una llamada de dibujo.
 function mesh(p,g,n){
  const m=new T.InstancedMesh(g,p.mat,n)
  m.name=p.titulo;m.castShadow=p.sombra;m.receiveShadow=true;m.frustumCulled=false
  m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
  scene.add(m)
  return m
 }
 for(const p of patrones){
  const {lista,g}=p,n=lista.length
  if(!n)continue
  if(estatica){
   let porColor=new Map()
   for(let item of lista){
    const key=item.a.getHexString()+item.b.getHexString()
    if(!porColor.has(key))porColor.set(key,[])
    porColor.get(key).push(item)
   }
   for(let rows of porColor.values()){
    const colorido=g.clone(),{color,tinte}=colorido.attributes
    for(let i=0;i<color.count;i++){
     let k=tinte.getX(i)%3
     if(!k)continue
     const c=k===1?rows[0].a:rows[0].b
     color.setXYZ(i,color.getX(i)*c.r,color.getY(i)*c.g,color.getZ(i)*c.b)
    }
    const m=mesh(p,colorido,rows.length)
    rows.forEach((v,i)=>m.setMatrixAt(i,v.m))
   }
  }else{
   // Three r165 actualiza las instancias al dibujar sombras tras avanzar
   // el contador de fotogramas. Alternar el búfer justo después de ese
   // pase evita que se reutilicen matrices de la cámara anterior.
   p.bancos=[]
   for(let i=0;i<=(p.sombra?1:0);i++){
    const geo=i?new T.BufferGeometry():g
    if(i){
     geo.setIndex(g.index)
     for(let k of ['position','normal','tinte','color','uv'])geo.setAttribute(k,g.attributes[k])
    }
    const obj=mesh(p,geo,n)
    obj.visible=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    for(let name of ['lonaA','lonaB'])geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage))
    p.bancos.push({obj,posiciones:new Int32Array(n).fill(-1)})
   }
  }
 }
 if(estatica)return ()=>{}
 const pv=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),4.69)
 let banco=0,cambiar=false
 return (camera,eco,shadows,t=0)=>{
  material.userData.verano.value=t
  if(cambiar)banco=1-banco
  cambiar=shadows
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const zoom=Math.max(1,camera.projectionMatrix.elements[5]/2.15),range=(eco?117:189)**2
  for(let i=0;i<lotes.length;i++){
   const q=lotes[i]
   q.d=q.p.distanceToSquared(camera.position)
   sphere.center=q.p
   q.visible=q.d<range&&frustum.intersectsSphere(sphere)
  }
  for(const p of patrones){
   const {bancos,lista}=p
   if(!bancos)continue
   if(p.sombra)bancos[1-banco].obj.visible=false
   const {obj:m,posiciones}=bancos[p.sombra?banco:0]
   const {lonaA,lonaB}=m.geometry.attributes
   const limite=(zoom*p.distancia*(eco?.76:1))**2
   const cast=shadows&&p.sombra
   let largo=0,cambio=false
   for(let i=0;i<lista.length;i++){
    const v=lista[i],q=v.q
    if(q.d>limite||(!q.visible&&!(cast&&q.d<11000)))continue
    if(posiciones[largo]!==i){
     cambio=true;posiciones[largo]=i
     m.setMatrixAt(largo,v.m)
     lonaA.setXYZ(largo,v.a.r,v.a.g,v.a.b);lonaB.setXYZ(largo,v.b.r,v.b.g,v.b.b)
    }
    largo++
   }
   m.visible=largo>0;m.count=largo
   if(cambio)m.instanceMatrix.needsUpdate=lonaA.needsUpdate=lonaB.needsUpdate=true
  }
 }
}


// Se comparte la ubicación real de los obstáculos con plazas.js. La primera
// agrupación ocupa ambos frentes del mismo tramo de calle en Poniente.
function escena(i,v){
 return [1,17,45,63,66,131].includes(i)?1:[2,19,56,68,111,152].includes(i)?2:[4,20,61,69,153].includes(i)?3:0
}
export function cierresParcelas(add){
 for(let [i,v] of equipo.caravanas.entries()){
  const m=escena(i,v)
  function obstaculo(x,z,w,d,h){
   add(v.x+x*cos(v.a)-z*sin(v.a),v.z+x*sin(v.a)+z*cos(v.a),w,d,v.a,h)
  }
  if(m===1){
   obstaculo(0,2.831,5.63,.092,2.147)
   for(let s of [-1,1])obstaculo(s*2.821,1.303,.079,2.98,2.164)
  }
  if(m===2)obstaculo(-2.191,1.389,.847,2.46,1.978)
  if(m===3){obstaculo(-1.14,1.537,1.127,.619,.701);obstaculo(1.379,1.261,.609,.584,.672)}
 }
}
