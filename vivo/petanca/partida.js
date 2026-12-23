// La petanca, sin nada que ver: el terreno, las bolas, quién tiene el punto y cómo tira quien está enfrente.
// Coordenadas de la calle: x a lo ancho (0 en medio), z a lo largo; se tira desde z=14.12 hacia z menor.
import * as T from 'three'
import {crearCuerpos} from '../cuerpos.js'
import {grava} from '../../pistas.js'
const {hypot,min,max,abs,sin,cos,sqrt,PI,random,atan2,log}=Math,lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f
export const R=.070,RB=.050,Y=.107,ARO=grava.aro,ANCHO=grava.w/2,G=9.8,BOCAS=[[.16,.60,-.41],[.19,.74,-.50]]
// Las traviesas de la calle: dos a lo largo y dos en los extremos.
const CAJAS=[-1,1].map(s=>({x:s*(ANCHO+.065),y:.096,z:grava.v,a:0,w:.075,h:.096,d:grava.d/2})).concat([-1,1].map(s=>({x:0,y:.09,z:grava.v+s*(grava.d/2+.067),a:0,w:ANCHO+.14,h:.085,d:.082})))
// El suelo no está a nivel: cae un poco, y no igual en todas partes.
export const cuesta=(x,z,v)=>v.set(.17*sin(z*.83+.6)+.09*sin(x*2.1+z*1.9),0,.10*sin(z*1.31+x*.7))
const gauss=()=>sqrt(-2*log(1-random()))*cos(2*PI*random())
// De dónde sale la bola: la mano de quien está en el aro.
export const boca=(q=0)=>new T.Vector3(BOCAS[q][0],Y+BOCAS[q][1],ARO+BOCAS[q][2])
// Con qué velocidad sale para botar en (x,z). Corta y tendida si cae cerca; alta si cae lejos; de tiro, a dar.
export function salida(o,x,z,{lejos=5,tiro=false}={}){
 const dx=x-o.x,dz=z-o.z,d=max(.4,hypot(dx,dz)),h=o.y-Y-(tiro?R*1.2:R),u=lim((d/lejos-.42)/.62,0,1),a=tiro?.20:mez(.52,1.06,u)
 const V=sqrt(G*d*d/(2*cos(a)**2*(d*Math.tan(a)+h)));return {v:new T.Vector3(V*cos(a)*dx/d,V*sin(a),V*cos(a)*dz/d),a,V,T:d/(V*cos(a))}
}
export function crearPartida({choque}={}){
 const cu=()=>crearCuerpos({suelo:()=>Y,cajas:CAJAS,cuesta,choque:(a,b,v,q)=>s.choca?.(a,b,v,q)}),mundo=cu(),ensayo=crearCuerpos({suelo:()=>Y,cajas:CAJAS,cuesta})
 const nueva=(w,d)=>w.bola({r:R,m:.7,rebota:.16,entre:.66,roza:.36,frena:1.45,...d}),prueba=nueva(ensayo,{})
 const s={choca:choque,mundo,bolas:[],boliche:null,quedan:[3,3],puntos:[0,0],turno:0,mano:0,
  // Una mano nueva: el boliche al aire y tres bolas para cada cual.
  otraMano(quien=0){for(const b of [...mundo.lista])mundo.quitar(b);s.bolas=[];s.quedan=[3,3];s.mano++;s.boliche=mundo.bola({r:RB,m:.055,rebota:.30,entre:.55,roza:.5,frena:1.7,boliche:true});const z=ARO-mez(4.2,5.5,random()),x=mez(-.75,.75,random()),o=boca(quien),{v}=salida(o,x*.9,z+.62,{lejos:5});s.boliche.p.copy(o);s.boliche.v.copy(v);s.boliche.w.set(-8,1,0);return s.boliche},
  lanza(quien,x,z,{tiro=false}={}){const o=boca(quien),{v}=salida(o,x,z,{tiro,lejos:s.largo()}),b=nueva(mundo,{de:quien});b.p.copy(o);b.v.copy(v);b.w.set(tiro?5:9,0,0);b.tiro=tiro;b.t0=0;s.bolas.push(b);s.quedan[quien]--;return b},
  largo:()=>s.boliche?hypot(s.boliche.p.x,s.boliche.p.z-ARO):5,
  distancia:b=>max(0,hypot(b.p.x-s.boliche.p.x,b.p.z-s.boliche.p.z)-R-RB),
  dentro:b=>abs(b.p.x)<ANCHO+.02&&b.p.z>grava.v-grava.d/2-.02&&b.p.z<grava.v+grava.d/2,
  // De quién es el punto ahora y cuántas bolas tiene mejor colocadas que la mejor del otro.
  punto(){const m=[9e9,9e9];for(const b of s.bolas)if(s.dentro(b))m[b.de]=min(m[b.de],s.distancia(b));if(m[0]===m[1])return {de:-1,n:0,r:0,m};const de=m[0]<m[1]?0:1,suyas=s.bolas.filter(b=>b.de===de&&s.dentro(b)&&s.distancia(b)<m[1-de]).sort((a,b)=>s.distancia(a)-s.distancia(b));return {de,n:suyas.length,r:m[de],m,bolas:suyas}},
  // Tira quien no tiene el punto, mientras le queden bolas.
  sigue(){const {de}=s.punto(),[a,b]=s.quedan;if(!a&&!b)return -1;if(de<0)return s.turno;const otro=1-de;return s.quedan[otro]?otro:de},
  // Por dónde irá una bola que bote en (x,z), sola: los puntos y dónde se para.
  predice(x,z,{tiro=false,cada=.05,quien=0}={}){const o=boca(quien),q=salida(o,x,z,{tiro,lejos:s.largo()}),b=prueba;b.p.copy(o);b.v.copy(q.v);b.w.set(9,0,0);b.duerme=false;b.calma=0;const L=[[o.x,o.y,o.z]];let t=0,bota=-1;while(!b.duerme&&t<5){ensayo.paso(cada);t+=cada;if(bota<0&&b.p.y<Y+R+.012)bota=L.length;L.push([b.p.x,b.p.y,b.p.z])}return {puntos:L,bota,fin:[b.p.x,b.p.z],a:q.a,T:q.T}},
  // Dónde hay que botarla para que se pare en (x,z).
  resuelve(x,z,quien=0){let u=x,v=z+(ARO-z)*.22;for(let i=0;i<5;i++){const {fin}=s.predice(u,v,{quien});u+=(x-fin[0])*.9;v+=(z-fin[1])*.8;u=lim(u,-1.5,1.5);v=lim(v,z-.4,ARO-1.2)}return [u,v]},
  // Lo que decide quien está enfrente. `pulso`: cuánto se le va la mano, en metros.
  piensa(pulso=.34){const {de,m}=s.punto(),mia=s.bolas.filter(b=>b.de===0&&s.dentro(b)).sort((a,b)=>s.distancia(a)-s.distancia(b))[0],J=s.boliche.p
   if(de===0&&mia&&m[0]<.30&&s.quedan[1]>1&&random()<.62)return {tiro:true,x:mia.p.x+gauss()*pulso*.30,z:mia.p.z+.04+gauss()*pulso*.42,a:mia}
   const [x,z]=s.resuelve(J.x+(random()-.5)*.14,J.z+.10,1);return {tiro:false,x:x+gauss()*pulso*.62,z:z+gauss()*pulso}},
  paso(dt){mundo.paso(dt);for(const b of mundo.lista)if(b.t0!=null)b.t0+=dt},get quietas(){return mundo.quietos}
 };return s
}
