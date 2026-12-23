// Globos de agua: cómo son, cómo revientan y las gotas que se quedan en la pantalla.
import * as T from 'three'
import {sombraBlanda} from '../bichos/util.js'
const {sin,cos,PI,random,max,min}=Math
export const COLORES=['#ff5f6d','#3fb6d8','#ffc93c','#7bcf6a','#ff8ac0']
export function globoAgua(M,color=COLORES[random()*5|0],r=.074){
 const m=M.prop('Globo de agua '+color,({sumar})=>{const P=[];for(let i=0;i<=12;i++){const a=i/12*PI,q=sin(a),y=-cos(a);P.push(new T.Vector2(max(.0001,r*q*(1-.10*max(0,y))),r*(y*(y>0?1.18:.94))))}
  sumar(new T.LatheGeometry(P,20),color);sumar(new T.CylinderGeometry(.006,.012,.016,8),color,0,r*1.22,0);sumar(new T.TorusGeometry(.010,.0045,6,10).rotateX(PI/2),color,0,r*1.32,0);sumar(new T.SphereGeometry(r*.17,8,6).scale(1,1.5,.4).rotateZ(.6),'#ffffff',-r*.42,r*.42,r*.72)},M.lustre);return m}
// Agua por todas partes: corona de gotas, salpicón y una mancha que tarda en secarse.
export function chof(M,{x,y,z},{fuerza=1,dir=[0,0],mancha=true}={}){
 M.sonar('chof',{x,y,z,fuerza:.7+.4*fuerza,tono:.94+.14*random()})
 M.motas({x,y,z},{n:22,color:['#ffffff','#c9f1ff','#8fdcf5'],vel:2.1*fuerza,sube:2.0*fuerza,cae:7.5,roza:.7,dur:.62,tam:.020,crece:.7,suave:.1,ancho:.10,alfa:.95,dir})
 M.motas({x,y,z},{n:7,color:['#e6faff','#bfeefb'],vel:.9,sube:1.0,cae:2.4,roza:2.6,dur:.40,tam:.085,crece:2.1,suave:1,ancho:.08,alfa:.55,dir})
 if(mancha){const m=sombraBlanda(1);M.poner(m,x,z,.013,random()*6);const g=.34+.16*random();M.anima(9,(u,dt,t)=>{const k=Math.min(1,t/.10)*(1-Math.max(0,(u-.55)/.45));m.scale.set(g*2.2*k,1,g*1.8*k)},()=>M.quitar(m))}}
// Unas gotas en el cristal: gordas y pequeñas, con forma de gota; las gordas resbalan.
export function enPantalla(M,n=16){
 if(M.quieto)return;const el=document.createElement('div');el.className='gotasPantalla';document.body.append(el);const k=min(1.25,max(.8,innerHeight/760)),e=(a,b)=>a+(b-a)*random()
 for(let i=0;i<n;i++){const g=document.createElement('i'),gorda=i<n*.4,t=(gorda?e(17,31):e(5,12))*k;g.style.cssText=`left:${e(2,97)}%;top:${e(3,86)}%;width:${t}px;height:${t*e(1.05,gorda?1.5:1.2)}px;--b:${e(44,58)}% ${e(44,58)}% ${e(46,56)}% ${e(46,56)}%/${e(52,66)}% ${e(52,66)}% ${e(36,46)}% ${e(36,46)}%`;el.append(g)
  g.animate(gorda?[{scale:.3,opacity:0},{scale:'1.25 1.1',opacity:1,offset:.05},{scale:1,opacity:1,translate:'0 0',offset:.34},{scale:'.86 1.22',opacity:.9,translate:`0 ${e(26,70)}px`,offset:.74},{scale:'.7 1.3',opacity:0,translate:`0 ${e(80,170)}px`}]:[{scale:.2,opacity:0},{scale:1,opacity:1,offset:.08},{scale:1,opacity:1,offset:.55},{scale:.7,opacity:0}],{duration:e(1100,gorda?2300:1500),easing:'ease-in',fill:'forwards'})}
 setTimeout(()=>el.remove(),2500)}
