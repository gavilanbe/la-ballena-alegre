// El globo de papel que sale encima de quien tiene un plan: un dibujo a ceras, sin letras.
// Bota al aparecer, se inclina hacia quien se acerca y se arruga al irse.
import * as T from 'three'
import {dibujar,estampa} from './lapices.js'
import {Bote} from './mundo.js'
const {min,max,sin,hypot,PI}=Math,mapas=new Map(),LADO=176
function mapa(clave,icono){
 if(mapas.has(clave))return mapas.get(clave)
 const c=document.createElement('canvas');c.width=c.height=LADO;const x=c.getContext('2d'),k=LADO/176
 x.scale(k,k)
 const forma=()=>{x.beginPath();x.moveTo(88,170);x.quadraticCurveTo(84,150,70,141);x.bezierCurveTo(18,140,7,112,10,72);x.bezierCurveTo(12,22,44,9,90,9);x.bezierCurveTo(140,9,167,28,166,76);x.bezierCurveTo(166,118,146,140,106,141);x.quadraticCurveTo(94,150,88,170);x.closePath()}
 x.shadowColor='#2a2350a0';x.shadowBlur=7;x.shadowOffsetY=3;x.fillStyle='#fffaf0';forma();x.fill();x.shadowColor='#0000'
 x.save();forma();x.clip();x.strokeStyle='#9fc3de66';x.lineWidth=1.6;x.beginPath();for(let i=20;i<176;i+=19){x.moveTo(i,0);x.lineTo(i,150);x.moveTo(0,i-6);x.lineTo(176,i-6)}x.stroke();x.restore()
 x.strokeStyle='#34365a';x.lineWidth=5;x.lineJoin='round';forma();x.stroke()
 const d=estampa(dibujar(m=>icono(m,0),{w:64,h:64,semilla:5}),{escala:1.86,fondo:false});x.drawImage(d,29,17)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;mapas.set(clave,t);return t
}
export function crearGlobos(K,M){
 const hechos=new Map()
 // `sitio()` da {x,y,z} de la cabeza; `ver` dice si toca enseñarlo.
 // Con `siempre` se ve también mientras se juega a algo.
 function poner(clave,icono,sitio,siempre=false){
  let g=hechos.get(clave);if(g){g.sitio=sitio;g.ver=true;return g}
  if(siempre)mapas.delete(clave)
  g={clave,icono,sitio,siempre,ver:true,k:new Bote(0,15,.36),gira:new Bote(0,9,.3),s:null,fase:Math.random()*6};hechos.set(clave,g);return g
 }
 function avanzar(dt){
  for(const g of hechos.values()){
   const q=g.sitio?.(),d=q?hypot(q.x-K.p.x,q.z-K.p.z):1e3,ver=g.ver&&q&&d<72&&!K.modo&&(g.siempre||!K.ocupada)&&!K.prefs.libre
   const antes=g.k.x;g.k.va(ver?1:0,dt)
   if(!ver&&g.k.x<.01){g.k.pon(0);if(g.s)g.s.visible=false;if(!g.ver&&g.s){g.s.parent.remove(g.s);g.s.material.dispose();hechos.delete(g.clave)}continue}
   if(!g.s){g.s=new T.Sprite(new T.SpriteMaterial({map:mapa(g.clave.split('|')[0],g.icono),depthWrite:false,fog:false,toneMapped:false}));g.s.center.set(.5,.03);g.s.renderOrder=6;g.s.name='Globo '+g.clave;K.scene.add(g.s)}
   if(antes<.05&&ver&&d<26)M.sonar('globito',{x:q.x,z:q.z,fuerza:.8})
   const lejos=max(1,min(4.4,d/6.4)),t=K.t+g.fase,anda=K.prefs.quieto?0:1,s=.50*lejos*max(.001,g.k.x)
   g.s.visible=true;g.gira.va(d<4?.10*sin(t*3.4):.05*sin(t*1.3),dt)
   g.s.position.set(q.x,q.y+.10+.035*sin(t*2.1)*anda,q.z);g.s.material.rotation=g.gira.x*anda
   g.s.scale.set(s*(1+.05*(g.k.x-1)*4),s*(2-min(1.3,max(.7,g.k.x)))*(g.k.x>.9?1:g.k.x+.1),1)
  }
 }
 return {poner,quitar(clave){const g=hechos.get(clave);if(g)g.ver=false},avanzar,get cuantos(){return [...hechos.values()].filter(g=>g.k.x>.5).map(g=>g.clave)}}
}
