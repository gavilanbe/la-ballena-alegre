// La cámara de carrete: alguien se la dejó colgada de un pino. No llega, le da en la frente, la
// descuelga de un salto y la estrena con una foto de las de brazo corto, que sale con sorpresa.
import * as T from 'three'
import {modelo3D} from '../../../coleccion.js'
import {HACER} from '../../bichos/especies.js'
import {sv,mz,tramo,pose,dos,crearCarga,alSaco} from '../escenas.js'
import {crearCorrea} from '../correa.js'
import {retrata,fogonazo} from '../../revelado.js'
const {sin,cos,min,max,abs,exp,PI,random}=Math,E=.36,ALTO=1.80,CUELGA=.30,LARGO=.66,CLAVE='laBallena.estreno.1'
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),EX=new T.Vector3(1,0,0),EY=new T.Vector3(0,1,0),q1=new T.Quaternion(),q2=new T.Quaternion()
let guardada
// La primera foto de la cámara, para su ficha.
export const primeraFoto=()=>{if(guardada===undefined)try{guardada=localStorage.getItem(CLAVE)}catch{guardada=null}return typeof guardada==='string'&&guardada.startsWith('data:image/jpeg')?guardada:null}
const enganche=(o,s,v)=>o.g.localToWorld(v.set(s*.112,.040,0))
export default {
 simbolo:'camara',texto:'Descolgar la cámara',icono:'camara',r:2.0,altura:1.5,
 // En el pino más cercano, por el lado de fuera.
 sitio(M,o){const t=o.tronco=M.fauna.cercano(o.x,o.z),e={};M.fauna.eje(t,ALTO,e);const dx=o.x-e.x,dz=o.z-e.z,l=Math.hypot(dx,dz)||1;o.e=e;o.dir=[dx/l,dz/l];o.G=Math.atan2(-dx/l,-dz/l);o.rt=e.r;return {x:e.x+dx/l*(e.r+.115),z:e.z+dz/l*(e.r+.115)}},
 monta(K,M,o){
  const G=o.G;o.y=M.suelo(o.x,o.z);o.clavo=new T.Vector3(o.x,o.y+ALTO,o.z)
  const g=o.g=new T.Group(),m=modelo3D(o.h,{suelta:true});m.scale.setScalar(E);m.castShadow=m.receiveShadow=true;g.add(m);g.name='Cámara de carrete';K.capa.add(g)
  o.rama=new T.Group();o.rama.add(M.prop('Muñón del pino',({curva,bola})=>{curva('#7d6552',.021,[[0,-.045,.17],[0,-.020,.10],[.006,0,.03]],8);curva('#8b7360',.016,[[.006,0,.03],[.002,.004,-.02],[-.004,.030,-.065]],8);curva('#7d6552',.008,[[.004,.0,.05],[.045,.030,.035],[.072,.070,.030]],6);bola('#c9a981',-.004,.031,-.066,.0155,.0155,.010)}));o.rama.position.copy(o.clavo).y-=.016;o.rama.rotation.y=G;K.capa.add(o.rama)
  o.correa=crearCorrea({largo:LARGO});K.capa.add(o.correa.malla);o.th=.05;o.vt=0;o.ph=.03;o.vp=0;o.giro=0;cuelga(K,M,o,1/60)},
 quita(M,o){M.quitar(o.g);M.quitar(o.rama);o.correa.quita();if(o.bicho){M.quitar(o.bicho.root);o.bicho=null}},
 quieta(o,dt,d){if(d>26)return;const M=o.M;o.vt+=(.10*sin(M.t*.9)+.05*sin(M.t*2.1))*dt*3;o.vp+=.10*sin(M.t*1.3+1)*dt*3;cuelga(M.K,M,o,dt)},
 escena(K,M,o){
  o.M=M;const g=o.g,G=o.G,carga=crearCarga(K,M,g);let S=null,zc=-.44,papel=null,suya=false,quien=null
  // F: el mundo visto cuando ya se ha dado la vuelta, de espaldas al pino.
  const F=(x,y,z)=>S.L(-x,y,zc-z),R=K.camera,recta=()=>R.up.set(0,1,0)
  const corteza=(n=10)=>M.motas({x:o.clavo.x,y:o.clavo.y,z:o.clavo.z},{n,color:['#8b7360','#a98a5c','#6d573f'],vel:.45,sube:.5,cae:4.4,roza:.6,dur:.9,tam:.016,crece:1,ancho:.05,alfa:1,forma:'trozo'})
  const POSES=[
   t=>({cara:{contenta:1.5,risa:1,ceja:.7},ladea:.10,izq:pose(.34,1.20,.12,-2.9,0,.35+.25*sin(t*9),'abierta',1,.4)}),
   t=>({cara:{hincha:1.6,bizca:3,ceja:.9},ladea:-.05,izq:pose(.215,1.165,.20,-2.5,0,-.35,'indice',1,.2)}),
   t=>({cara:{saca:1.7,arquea:1.2,contenta:1.1,tuerce:.3},ladea:.20,izq:pose(.30,1.02,.16,-2.6,0,.5,'barra',1,.2)}),
   t=>({cara:{pasma:1.4,bosteza:.40,ceja:1.7},ladea:-.12,izq:pose(.205,1.17,.215,-2.75,-.2,-.35,'abierta',1,.3)})]
  const visor=()=>{const r=.10;return {ojo:F(.20,1.10,1.16),mira:F(-.02,1.42,-.06),fov:S.alta?58:47,k:9,arriba:[...v3.set(...F(1,0,0)).sub(v2.set(...F(0,0,0))).multiplyScalar(sin(r)).addScaledVector(EY,cos(r))]}}
  function dispara(s){
   if(s.hecha)return;s.hecha=true;s.fin=s.t;const V=visor(),b=bicho(K,M,o);b.asoma=1;b.pose(0);o.correa.malla.visible=g.visible=false
   const c=retrata(K,{ojo:V.ojo,mira:V.mira,fov:44,arriba:V.arriba,oscuro:K.dia>.55,w:960,h:640,dia:"16 8 '05",donde:[b.root.position.clone().add(v1.set(0,.11,0))],
    // El dedo gordo, que nunca falta.
    encima(x,w,h){x.save();x.translate(w*.97,h*.05);x.rotate(.62);const d=x.createRadialGradient(0,0,h*.10,0,0,h*.36);d.addColorStop(0,'rgba(236,142,112,.98)');d.addColorStop(.62,'rgba(231,128,100,.94)');d.addColorStop(1,'rgba(214,104,84,0)');x.scale(1.5,.86);x.fillStyle=d;x.beginPath();x.arc(0,0,h*.36,0,7);x.fill();x.restore()}})
   o.correa.malla.visible=g.visible=true;fogonazo(K.prefs.quieto);M.sonar('flash');M.sonar('pic');b.t=0;b.huye=true;papel=revelada(K,M,c)}
  const pasos=[
   // De puntillas no llega. Y encima le da en la frente.
   {dur:1.95,v:17,salta:1.5,toma:()=>({ojo:S.L(...(S.alta?[-2.5,1.18,-.62]:[-2.0,1.18,-.46])),mira:S.L(0,S.alta?1.28:1.20,-.24),fov:S.alta?52:46,k:4.5}),
    hace(t,dt,s){const k=sv(t/.30),w=sin(t*11)*.03*k,bo=max(0,1-abs(t-.52)/.13);s.pon(0,zc,.075*bo*(2-bo));const go=o.coco?s.T-o.coco:-1,b=go<0?0:exp(-go*7),baja=go<0?0:sv((go-.18)/.2);if(t>.52&&s.una('dedo')){M.sonar('pic',{tono:1.3,fuerza:.6});o.vt=2.5;o.vp=.5}
     return {nuca:-.42*k*(1-baja)-.42*b,ladea:w*(1-baja),cadera:.05*w,inclina:-.02+.06*k*(1-baja)-.18*b,pies:[{punta:.60*k*(1-baja),z:.03},{punta:.60*k*(1-baja),z:-.03}],vista:M.vista(...g.position.toArray()),cara:{saca:.8*k*(go<0),aprieta:.35*k*(1-baja)+.8*b,ceja:go<0?.3:-.5*baja,cierra:b>.3?1:0,hincha:.8*baja},
      mano:z=>z<0?pose(-.13-.015*sin(t*9),mz(1.265,1.02,baja),mz(.285,.22,baja),mz(-2.75,-2.6,baja),0,.12*sin(t*13),'abierta',1,.6*(1-baja)):pose(mz(.30,.12,baja),mz(.80,1.02,baja),mz(.02,.24,baja),mz(-.4,-2.4,baja),0,mz(.9,0,baja),'abierta',1,.1)}}},
   // Con impulso, sí.
   {dur:1.12,v:24,salta:.85,toma:()=>({ojo:S.L(...(S.alta?[-2.7,.86,-.80]:[-2.15,.86,-.72])),mira:S.L(0,S.alta?1.22:1.16,-.26),fov:S.alta?56:52,k:5}),
    hace(t,dt,s){const c=sv(t/.22)*(1-sv((t-.27)/.05)),u=max(0,min(1,(t-.29)/.50)),y=.27*4*u*(1-u),l=t>.79?exp(-(t-.79)*7)*cos((t-.79)*14):0;zc=mz(-.44,-.40,sv(t/.4));s.pon(0,zc,y);if(t>.29&&s.una('bota'))M.sonar('salta');if(u>=1&&s.una('cae')){M.sonar('brinco');M.motas({x:K.p.x,y:o.y+.02,z:K.p.z},{n:9,color:['#b98d55','#cda672'],vel:.7,sube:.4,cae:2,dur:.5,tam:.034,crece:1,alfa:.9,forma:'aguja'})}
     if(t>.50&&!suya){suya=true;s.coge(o.h,g.position);M.sonar('palma',{tono:1.15});M.sonar('astilla');corteza(14);o.tiembla=1}
     const a=sv((t-.27)/.12);return {agacha:.62*c+.5*max(0,l),inclina:.30*c-.06*a+.12*max(0,l),nuca:-.10*c-.34*a*(1-sv((t-.7)/.15)),cara:{aprieta:.5*c+.5*a*(1-sv((t-.6)/.1)),ceja:-.6*(1-sv((t-.6)/.1))+.8*sv((t-.62)/.1),contenta:1.4*sv((t-.6)/.15),risa:.8*sv((t-.72)/.12)},
      pies:u>0&&u<1?[{z:-.10,y:.05,punta:.6},{z:.05,y:.10,punta:.4}]:undefined,mano:z=>c>.3&&a<.2?pose(z*.20,.52,-.16,.5,0,z*.2,'barra',1,0):pose(z*.112,mz(1.02,1.27,a)-.24*sv((t-.66)/.2),mz(.22,.26,a)+.01*sv((t-.66)/.2),mz(-1.6,-2.7,a)+1.2*sv((t-.66)/.2),0,0,'cuenco',.95,.4*a)}},
    sigue(t,dt){if(suya)carga.lleva({x:0,y:.03,z:.055,ry:PI,k:30},dt)}},
   // Vaho y manga: el objetivo, como un espejo.
   {dur:1.85,v:13,salta:.7,entra(s){s.mira=G+PI},toma:()=>({ojo:F(...(S.alta?[-1.62,1.16,.88]:[-1.32,1.16,.72])),mira:F(0,1.12,.15),fov:S.alta?46:42,k:5}),
    hace(t,dt,s){const h=tramo(t,.30,.42,.72,.80),f=sv((t-.86)/.1)*(1-sv((t-1.58)/.12)),a=t*21;if(t>.34&&s.una('vaho'))M.sonar('vaho');if(h>.4&&(s.va=(s.va||0)-dt)<0){s.va=.05;const p=K.player.head.localToWorld(v1.set(0,-.115,.30)),r=K.rumbo;M.motas(p,{n:1,color:'#ffffff',vel:.25,sube:.05,cae:-.1,roza:2,dur:.5,tam:.030,crece:2.4,suave:1,ancho:.02,alfa:.55,dir:[sin(r)*1.4,cos(r)*1.4]})}
     if(f>.4){const n=a/PI|0;if(n!==s.n){s.n=n;M.sonar('friega',{tono:n%2?1.12:.94,fuerza:.8})}}
     return {inclina:.05+.10*h,nuca:.12+.06*h,ladea:.06*sin(a*.5)*f,cara:{pasma:.95*h,saca:.7*f,ceja:.5*h-.2*f,contenta:1.1*sv((t-1.6)/.15),arquea:.4*f},vista:t>.25?M.vista(...g.position.toArray()):null,mano:z=>z>0?pose(.118,1.0,.275,-1.35,0,-.1,'cuenco',.95,-.1):f>.05?pose(-.012-.032*cos(a),1.005+.030*sin(a),.20,-1.75,0,.55,'abierta',1,-.1):pose(-.118,1.0,.275,-1.35,0,.1,'cuenco',.95,-.1)}},
    sigue(t,dt){carga.lleva({de:1,x:-.118,y:.015,z:.055,ry:PI,k:16},dt)}},
   // Cric, cric, cric: a pasar el carrete.
   {dur:1.0,v:15,salta:.5,hace(t,dt,s){let j=0;for(const [n,q] of [.30,.50,.70].entries()){if(t>q&&s.una('c'+n))M.sonar('trinquete',{tono:.72+.08*n,fuerza:1.1});j+=tramo(t,q-.05,q,q+.03,q+.12)}return {inclina:.06,nuca:.24,ladea:-.06,cara:{contenta:.6,saca:.4,ceja:.2},vista:M.vista(...g.position.toArray()),mano:z=>z>0?pose(.118,.98,.265,-1.35,0,-.1,'cuenco',.95,-.1):pose(-.118,.985+.022*j,.250+.02*j,-1.55-.35*j,0,.25+.25*j,'pinza',.95,0)}},
    sigue(t,dt){carga.lleva({de:1,x:-.118,y:.015,z:.055,ry:0,rx:.10,k:15},dt)}},
   // Brazo estirado, y a poner caras hasta que se dispare.
   {hasta:(t,s)=>s.fin!=null&&t-s.fin>.16,pide:'toca',tras:.9,calla:s=>s.hecha,v:19,corta:true,entra(s){s.hecha=false;s.fin=null;s.n=-1;document.querySelector('.jRecuerdo')?.classList.add('visor');M.sonar('enfoca')},toca(s){if(s.t>.35)dispara(s)},
    toma:()=>{const V=visor();R.up.set(...V.arriba);return V},
    hace(t,dt,s){if(s.fin==null&&t>7.2)dispara(s);const i=min(99,t/1.55|0);if(i!==s.n&&s.fin==null){s.n=i;if(i)M.sonar('globito',{tono:1+.09*(i%4),fuerza:.7})}const P=POSES[s.n%4](t),h=exp(-(t%1.55)*9)*(s.n>0);return {inclina:-.02,nuca:-.14,giro:.10,agacha:.12*h,ladea:P.ladea,cara:P.cara,mano:z=>z<0?pose(-.33,.93,.335,-1.7,.2,.1,'barra',1,.1):P.izq}},
    sigue(t,dt,s){g.visible=o.correa.malla.visible=false;carga.lleva({de:0,x:.10,y:.02,z:.05,ry:PI,k:30},dt)}},
   // Con sorpresa.
   {dur:3.1,v:14,salta:1.5,corta:true,entra(){document.querySelector('.jRecuerdo')?.classList.remove('visor');g.visible=o.correa.malla.visible=true;recta()},
    toma:()=>({ojo:F(...(S.alta?[.10,1.18,2.55]:[-.52,1.20,1.95])),mira:F(...(S.alta?[0,.62,0]:[-.42,1.12,0])),fov:S.alta?50:44,k:3}),
    hace(t,dt,s){const r=tramo(t,.35,.55,1.30,1.45),q=sv((t-1.5)/.14)*(1-sv((t-2.55)/.2));if(t>.45&&s.una('ja'))M.sonar('risita');if(t>1.52&&s.una('eh'))M.sonar('hipido',{tono:.95});const j=r*abs(sin(t*13));return {inclina:-.05+.12*j,agacha:.07*j,nuca:-.04-.22*q,vuelve:.95*q*sv((t-1.75)/.12)*(t<2.6?1:0),giro:.35*q*sv((t-1.75)/.12),cara:{contenta:mz(1.4,.2,q),risa:r,ceja:.5+.8*q,pasma:.9*q},mano:dos(.118,.92,.25,-1.35,0,-.1,'cuenco',.95,-.1)}},
    sigue(t,dt){carga.lleva({x:0,y:.02,z:.055,rx:.12,k:14},dt)}},
   {...alSaco(K,M,g,carga),entra(s){s.e0=1;papel?.fuera();o.correa.malla.visible=false}}
  ]
  return {empieza(s){S=s},x:o.x+sin(G)*-.44,z:o.z+cos(G)*-.44,bx:o.x,bz:o.z,g:G,estorba:{x:o.e.x,z:o.e.z,r:.62},despeja:1.6,pasos,
   llegando(){return {nuca:-.30,cara:{ceja:.6,contenta:.4}}},
   tick(dt,s){if(!suya){cuelga(K,M,o,dt,()=>{if(!o.coco){const p=K.player.head.localToWorld(v1.set(0,.10,.27)),d=g.position;if(o.vt<0&&Math.hypot(p.x-d.x,p.z-d.z)<.17){o.coco=s.T;o.vt=1.1;M.sonar('coco');K.golpe(.012)}}})}
     if(o.tiembla>0){o.tiembla=max(0,o.tiembla-dt*1.4);o.rama.rotation.x=.16*sin(M.t*44)*o.tiembla**2}
     o.bicho?.anda(dt)},
   sigue(dt){if(suya){enganche(o,-1,v1);enganche(o,1,v2);o.correa.anda(dt,v1,v2,{suelo:o.y+.01})}},
   fin(s,entera){recta();document.querySelector('.jRecuerdo')?.classList.remove('visor');if(!entera)papel?.fuera(true);o.coco=0;K.guinada=K.rumbo}}
 }
}
// Cuelga del muñón: se mece con el viento, choca con el tronco y vuelve.
function cuelga(K,M,o,dt,choca){
 const h=min(dt,1/30);o.vt+=(-32*o.th-.55*o.vt)*h;o.th+=o.vt*h;o.vp+=(-32*o.ph-.7*o.vp)*h;o.ph+=o.vp*h
 if(o.th>.17&&o.vt>0){if(o.vt>.7){M.sonar('coco',{x:o.x,z:o.z,tono:1.5,fuerza:.45})}o.vt*=-.86;o.th=.17}choca?.()
 q1.setFromAxisAngle(EY,o.G);q2.setFromAxisAngle(EX,-o.th);v1.set(CUELGA*sin(o.ph),-CUELGA*cos(o.th)*cos(o.ph),CUELGA*sin(o.th)).applyQuaternion(q1);o.g.position.copy(o.clavo).add(v1)
 o.g.quaternion.copy(q1).multiply(q2).multiply(q2.setFromAxisAngle(EY,PI+.18*sin(M.t*.6)+o.ph*.8));o.g.updateMatrixWorld(true)
 enganche(o,-1,v1);enganche(o,1,v2);o.correa.anda(dt,v1,v2,{clavo:o.clavo})}
// Quien se cuela en la foto: baja por el tronco, se asoma por encima de la cabeza y sale pitando.
function bicho(K,M,o){
 if(o.bicho)return o.bicho;const h=HACER.ardilla(),root=new T.Group(),s={t:0,v:0,paso:0,erguida:1,pina:0,come:0,reza:1,mira:0,alza:0,sacude:0,parpa:0};root.add(h.carne.malla);root.name='Ardilla de la foto';K.capa.add(root)
 const b=o.bicho={root,s,t:0,huye:false,pose(dt){s.t+=dt;h.pose(s)},
  anda(dt){b.t+=dt;if(!root.visible)return;const u=b.t
   if(!b.huye||u<.30){s.erguida=1;s.mira=.0;s.alza=-.10;coloca(0)}
   else{const k=(u-.30)/.55;s.erguida=max(0,1-k*4);s.v=1;s.paso+=dt*6;coloca(min(1.4,k));if(k>1.4)root.visible=false}
   b.pose(dt)}}
 function coloca(k){const c=o.clavo,g=o.G,z=mz(-.015,.135,sv(k*2.2)),y=.012+max(0,k-.35)*1.5;root.position.set(c.x+sin(g)*z,c.y+y,c.z+cos(g)*z);if(k<.4)root.rotation.set(0,g+PI*(1-sv(k*3)),0,'YXZ');else root.rotation.set(-PI/2,g,0,'YXZ')}
 coloca(0);return b}
// La copia: entra de lado, y luego, a cera roja, lo que no se había visto al hacerla.
function revelada(K,M,c){
 const el=document.createElement('div');el.className='copiaGrupo estreno';el.innerHTML='<div><svg viewBox="0 0 960 640" aria-hidden="true"><path pathLength="1"/></svg></div>';const f=el.firstChild;f.prepend(c);const [u,w]=c.donde[0],X=u*960,Y=w*640,p=f.querySelector('path');let d='';for(let i=0;i<=46;i++){const a=-1.9+i/46*PI*3.9,r=1+.07*sin(a*2.3)+.035*(i/46);d+=(i?'L':'M')+(X+78*r*cos(a)).toFixed(1)+' '+(Y+84*r*sin(a)).toFixed(1)}p.setAttribute('d',d);document.body.append(el)
 const an=(e,k,o)=>K.prefs.quieto?null:e.animate(k,{fill:'backwards',easing:'ease-out',...o});M.sonar('polaroid',{delay:.12})
 an(el,[{translate:'-70vw 30vh',rotate:'-34deg'},{translate:'3% -4%',rotate:'-4deg',offset:.72},{translate:'0 0',rotate:'-6deg'}],{duration:560,delay:120});an(c,[{filter:'brightness(2.4) saturate(.1) contrast(.3)'},{filter:'brightness(1.4) saturate(.6) contrast(.7)',offset:.5},{filter:'none'}],{duration:1150,delay:120,easing:'linear'});an(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:430,delay:1480,easing:'ease-in-out'});M.luego(1.48,()=>{if(el.isConnected)M.sonar('lapiz')})
 // Se guarda como quedó, con el círculo.
 try{const q=document.createElement('canvas');q.width=720;q.height=480;const x=q.getContext('2d');x.drawImage(c,0,0,720,480);x.scale(.75,.75);x.strokeStyle='#e23c2c';x.lineWidth=9;x.lineCap=x.lineJoin='round';x.globalAlpha=.9;x.stroke(new Path2D(d));guardada=q.toDataURL('image/jpeg',.82);localStorage.setItem(CLAVE,guardada)}catch{}
 return {el,fuera(ya){if(!el.isConnected)return;const a=ya?null:an(el,[{translate:'0 0',rotate:'-6deg'},{translate:'-90vw 20vh',rotate:'-50deg'}],{duration:380,easing:'cubic-bezier(.5,-.2,.8,.5)',fill:'forwards'});if(a)a.onfinish=()=>el.remove();else el.remove()}}}
