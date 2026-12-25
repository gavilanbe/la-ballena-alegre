// El cuscurro: lo primero que se acaba de una barra. Se le tira un bocado sin sacarla casi de la cesta,
// y el pan se queda mordido hasta la caja, donde te lo notan.
import * as T from 'three'
import {mordible} from '../tacto.js'
import {V,atan2,min,max,sat,suave,mez,entre,elige,lim} from './comun.js'
const ALTO=.41,A={p:V(-.015,.060,-.40),d:V(-.42,.74,.34).normalize()},B={p:V(.004,-.070,-.150),d:V(-.16,.30,.94).normalize()}
export function crearCuscurro(S){
 const {genero,camera,scene,memo}=S,m=genero[0],mat=S.viste(m.material.clone()),boca=mordible(mat,{miga:'#fff3d6',max:4,diente:.16});m.material=mat
 const P=V(),Q=V(),W=V(),D0=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),ARR=V(0,1,0),p0=V(),r0=new T.Quaternion()
 const b=document.createElement('button');b.id='cuscurro';b.type='button';b.hidden=true;b.setAttribute('aria-label','Morder el cuscurro');b.innerHTML=`<i><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 55C3 49 6 41 13 34L31 16q2 6 8 5-1 7 6 7 0 6 6 7L30 53C23 60 15 61 9 55Z" fill="#e2a048" stroke="#6b3a12" stroke-width="4.5" stroke-linejoin="round"/><path d="M19 38l6 6M27 30l6 6" stroke="#fbe2ab" stroke-width="4.5" stroke-linecap="round"/><g fill="#c9812f"><circle cx="47" cy="14" r="3"/><circle cx="56" cy="21" r="2.4"/><circle cx="52" cy="8" r="2"/></g></svg></i><kbd>M</kbd>`;b.onclick=()=>muerde();S.ui.etiquetas.parentNode.append(b)
 let t=-1,n=0,otra=false,s0=1,hecho=0
 const lleva=()=>S.datos().cesta.includes(0),puede=()=>lleva()&&n<3&&S.puestoAbierto?.conCesta&&!S.puestoAbierto.vuela?.(0)&&S.desde>.4
 function muerde(){
  if(t>=0){if(t>.62&&t<1.42&&n<3)otra=true;return true}if(!puede()){if(lleva()&&n>=3&&t<0)S.alguien(elige(['Deja algo para casa, ¿no?','Se te ha quedado media barra.']));return false}
  t=0;hecho=0;otra=false;S.comiendo=0;S.ui.el.classList.add('muerde');S.suena('s:asa',{vol:.5});return true}
 function bocado(){
  // La punta se va a trozos: cada bocado, un poco más abajo y un poco a un lado.
  const x=[.010,-.014,.012][n],k=[.052,.050,.052][n];boca.muerde(V(x,ALTO-.012-.036*n,.012),k);n++;S.mordida=true;memo.cuscurro=min(999,(memo.cuscurro||0)+1);S.save()
  S.suena('s:mordisco',{tono:entre(.94,1.06)});S.suena('s:mastica',{delay:.20,vol:.9});S.golpe(.45);P.copy(B.p).applyMatrix4(camera.matrixWorld);S.motas(P,{n:9,color:['#d98e36','#ffe3a6','#fff3d6'],vel:.30,sube:.30,cae:2.4,tam:.0055,suave:0,dur:.7,forma:'trozo'})
  if(n===1&&(memo.cuscurro||0)<3)S.alguien(elige(['El cuscurro no llega a casa. Nunca.','¡Eh, que eso aún no está pagado!','Caliente está mejor, claro que sí.']))}
 function coloca(dt){
  if(t<0)return;const a0=t;t+=dt*(S.prefs.quieto?1.3:1);const {D}=S.manos,j=max(0,S.datos().cesta.indexOf(0)),an=S.ancho;if(!lleva()){t=-1;S.comiendo=-1;S.ui.el.classList.remove('muerde');return}
  if(t<.15){S.enCesta(0,j);m.updateWorldMatrix(true,false);m.matrixWorld.decompose(p0,r0,W);s0=W.x;P.set(0,.20,0).applyMatrix4(m.matrixWorld);mano(P,0,suave(t/.15)*.8,s0);return}
  if(a0<.15){S.bolsa.updateWorldMatrix(true,false);S.scene.attach(m);S.suena('s:pan',{vol:.8})}
  // Dónde está la punta y hacia dónde mira, en los ojos.
  let k=0;if(t<.58)k=suave((t-.44)/.13);else if(t<.80)k=1-suave((t-.62)/.17)
  if(a0<.585&&t>=.585)bocado()
  if(otra&&t>1.0&&t<1.42){otra=false;t=.44}
  P.lerpVectors(A.p,B.p,k);if(an)P.x*=.6;D0.lerpVectors(A.d,B.d,k).normalize();if(t>.8)P.y+=.004*Math.sin(t*22)*sat((1.3-t)*3);const e=.86
  q0.setFromUnitVectors(ARR,D0).multiply(q1.setFromAxisAngle(ARR,-.5));P.addScaledVector(D0,-ALTO*e).applyMatrix4(camera.matrixWorld);q0.premultiply(camera.quaternion)
  if(t<.44){const u=suave((t-.15)/.29);m.position.lerpVectors(p0,P,u);m.position.y+=.05*Math.sin(u*3.14);m.quaternion.slerpQuaternions(r0,q0,u);m.scale.setScalar(mez(s0,e,u))}
  else if(t<1.42){m.position.copy(P);m.quaternion.copy(q0);m.scale.setScalar(e)}
  else{const u=suave((t-1.42)/.26),c=sat((t-1.66)/.10);if(a0<1.42){p0.copy(m.position);r0.copy(m.quaternion)}S.cestaEn(j,W);Q.copy(W);Q.y+=.20*S.cestaK;m.position.lerpVectors(p0,Q,u);m.position.y+=.05*Math.sin(u*3.14);if(c)m.position.lerpVectors(Q,W,c*c);S.giroCesta(j,q1);m.quaternion.slerpQuaternions(r0,q1,u);m.scale.setScalar(mez(e,.92*m.userData.caben*S.cestaK,u))
   if(t>=1.78){t=-1;S.comiendo=-1;S.ui.el.classList.remove('muerde');S.cae(0);S.pesa(j,.35);S.enCesta(0,j);return}if(c)return}
  // La mano la lleva por la bolsa, ladeada como ella.
  m.updateMatrixWorld();W.set(0,.15,0).applyMatrix4(m.matrixWorld);Q.set(0,1,0).transformDirection(m.matrixWorld).applyQuaternion(q1.copy(camera.quaternion).invert());mano(W,lim(atan2(Q.x,Q.y),-1.1,1.1),1,m.scale.x)
 }
 function mano(p,ladea,cierra,e){const c=camera.matrixWorld.elements,r=.047*e+.024,x=r*Math.cos(ladea),y=-r*Math.sin(ladea);W.set(p.x+c[0]*x+c[4]*y+c[8]*.072,p.y+c[1]*x+c[5]*y+c[9]*.072,p.z+c[2]*x+c[6]*y+c[10]*.072);S.manos.lleva(S.manos.D,W,.16,.42,ladea,{ya:t>=.15,cuerpo:0});S.manos.D.agarra('vaso',cierra)}
 return {muerde,coloca,get activo(){return t>=0},get n(){return n},
  rotula(){const si=puede()&&t<0;if(b.hidden===si)b.hidden=!si;if(!si)return;m.updateWorldMatrix(true,false);P.set(0,.43,0).applyMatrix4(m.matrixWorld).project(camera);b.style.transform=`translate(${lim((P.x+1)/2*innerWidth-24+(S.ancho||S.bajo?12:0),6,innerWidth-60).toFixed(0)}px,${(S.bajo?innerHeight-52:lim((1-P.y)/2*innerHeight-(S.ancho?18:S.puestoAbierto?.cestaFuera?-8:50),70,innerHeight-(S.ancho?150:120))).toFixed(0)}px)`},
  // Cerrar a medias: el pan vuelve a la cesta. Y cuando la barra ya no es tuya, la siguiente viene entera.
  acaba(){if(t>=0){t=-1;S.tienda.add(m)}S.comiendo=-1;S.ui.el.classList.remove('muerde');b.hidden=true},
  limpia(){if(n&&!lleva()){n=0;boca.entero();S.mordida=false}}}
}
