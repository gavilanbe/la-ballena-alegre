import * as T from 'three'
import {pista,redes,alturaRed,grava,calles} from './pistas.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Pintura y malla se preparan una vez al aproximarse desde la diagonal.
function textura(w,h,dibuja){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 dibuja(cv.getContext('2d'),w,h)
 const t=new T.CanvasTexture(cv)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
function tierra(g,w,h){
 let semilla=311
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 g.fillStyle='#e3ba80';g.fillRect(0,0,w,h)
 for(let i=0;i<9500;i++){
  const x=azar()*w,y=azar()*h,r=azar()*3
  g.fillStyle=['#7b542c2c','#bb884746','#fff2c289','#fffad245'][i%4]
  g.fillRect(x,y,r,r*.75)
 }
 g.lineCap='round'
 for(let i=0;i<82;i++){
  g.beginPath();g.strokeStyle=i%2?'#fff5b92b':'#9b682121';g.lineWidth=.64+azar()*2.2
  const x=azar()*w,y=azar()*h
  g.moveTo(x,y);g.quadraticCurveTo(x+azar()*9-4,y+22,x+azar()*16-8,y+50+azar()*160);g.stroke()
 }
 for(let i=0;i<528;i++){
  const x=azar()*w,y=azar()*h,r=.58+azar()*2.78
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=i%2?'#92633b66':'#f6dfb2';g.fill()
  g.beginPath();g.arc(x+.36,y+.84,r,0,Math.PI);g.lineWidth=1;g.strokeStyle='#764d2136';g.stroke()
 }
 for(let i=0;i<144;i++){
  const x=i%2?azar()**2*57:w-azar()**2*67,y=azar()*h
  g.strokeStyle=i%3?'#7b4a1f88':'#ad682c75';g.lineWidth=.94
  g.beginPath();g.moveTo(x,y);g.lineTo(x+azar()*21-10,y+azar()*23-13);g.stroke()
 }
 for(const i of [0,1]){
  const sombra=g.createLinearGradient(w*i,0,w*i+(i?-27:27),0)
  sombra.addColorStop(0,'#623b1f66');sombra.addColorStop(1,'#6e3d1300')
  g.fillStyle=sombra;g.fillRect(0,0,w,h)
 }
}
function tejido(diamante){
 return textura(128,128,g=>{
  g.lineWidth=diamante?3.9:3.1
  g.strokeStyle=diamante?'#214f3f':'#152835'
  g.beginPath()
  for(let i=-128;i<=256;i+=32){
   g.moveTo(i,0);g.lineTo(diamante?i+128:i,128)
   if(diamante){g.moveTo(i,0);g.lineTo(i-128,128)}
   else {g.moveTo(0,i);g.lineTo(128,i)}
  }
  g.stroke()
 })
}
function construir(grupo){
 function poner(g,t,red=false){
  const m=new T.Mesh(g,new T.MeshLambertMaterial({map:t,side:red?T.DoubleSide:T.FrontSide,transparent:red,depthWrite:!red,forceSinglePass:true}))
  m.receiveShadow=true;m.matrixAutoUpdate=false;m.name=red?'Tejido de las pistas':'Arena rastrillada'
  grupo.add(m)
  return m
 }
 poner(mergeGeometries(calles.map(u=>new T.PlaneGeometry(grava.w,grava.d).rotateX(-Math.PI/2).translate(u,.107,grava.v))),textura(384,1344,tierra))
 const geometria=[]
 for(const m of redes){
  const g=new T.PlaneGeometry(12.78,1,32,1),p=g.attributes.position
  for(let j=0;j<p.count;j++){
   const u=p.getX(j),h=p.getY(j)>0?alturaRed(u):.031
   p.setXYZ(j,m+u,.096+h,0)
   g.attributes.uv.setXY(j,u/.254,h/.251)
  }
  geometria.push(g)
 }
 poner(mergeGeometries(geometria),tejido(false),true)
 const tramos=[],tela=tejido(true)
 function paño(u,v,w,a){
  const g=new T.PlaneGeometry(w,3.575)
  for(let j=0;j<4;j++)g.attributes.uv.setXY(j,g.attributes.uv.getX(j)*w/.548,g.attributes.uv.getY(j)*6.52)
  g.rotateY(-a).translate(u,1.98,v)
  tramos.push(g)
 }
 for(const k of [-1,1]){
  paño(0,16*k,34,0)
  for(const l of [-1,1])paño(k*17,l*8.86,14.28,Math.PI/2)
 }
 poner(mergeGeometries(tramos),tela,true)
}
export function superficieDeportiva(scene){
 const g=new T.Group();g.name='Las pistas del pinar'
 g.position.set(pista[0],0,pista[1]);g.rotation.y=-pista[4];scene.add(g)
 return camera=>{
  const p=camera.position
  g.visible=(p.x-pista[0])**2+(p.z-pista[1])**2<108**2
  if(g.visible&&!g.children.length)construir(g)
 }
}
