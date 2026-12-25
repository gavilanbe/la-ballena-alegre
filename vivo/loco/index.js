// La casa del loco: quién la vigila, lo que se oye al acercarse, la luz de arriba y el sitio donde asomarse.
import * as T from 'three'
import './sonidos.js'
import {casa,verja,alMundo,aCasa} from '../../casa-loco.js'
import {crearDentro,enMundo} from './dentro.js'
import {crearCerca} from './cerca.js'
import {crearVerja,PIE,DENTRO} from './verja.js'
import {crearPalomas} from './palomas.js'
import {crearChancla} from './chancla.js'
import {crearTierra} from './tierra.js'
import {crearTimbre} from './timbre.js'
import {leerLoco} from './memoria.js'
const {sin,cos,min,max,abs,hypot,exp,floor,random,PI}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
export function crearLoco(K,M){
 const A=K.scene.userData.loco,vacio=()=>({v:0}),tierra=crearTierra(K,M)   // el alcorque del tocón va aparte
 if(!A)return tierra
 const mem=vacio(),lee=()=>{for(const k of Object.keys(mem))delete mem[k];Object.assign(mem,vacio(),leerLoco(K.partida.loco))};lee()
 Object.defineProperty(mem,'guarda',{value(){K.partida.loco={...mem};K.save()}})
 const S=A.sueltos,D=crearDentro(K,M,A,mem),C=crearCerca(K,A),V=crearVerja(K,M,A,D,C,mem),P=crearPalomas(K,M,A),B=crearTimbre(K,M,A,mem,()=>!L.ocupada);D.palomas=()=>P.vuela()
 const [bx,bz]=alMundo(PIE[0],PIE[1]-.25)
 const sitio=M.sitio({x:bx,z:bz,r:2.3,prio:-1.6,altura:1.25,delante:false,texto:()=>mem.v?'Asomarte a la verja':'Asomarte a la casa del loco',icono:'ojo',permite:p=>{const [x,z]=aCasa(p.x,p.z);return z<verja.z+.1&&!L.ocupada&&!K.enBici},usa:()=>V.entrar()})
 // ── La luz de arriba ──
 // De tarde alguien la enciende. En cuanto la miras de frente, se apaga.
 const VENTANAS=[[4.0,4.02,-3.52],[5.62,4.06,-1.66]],halos=VENTANAS.map(q=>{const h=M.halo('#ffb867',.85),p=enMundo(...q);h.position.set(p.x,p.y,p.z);h.visible=false;h.name='La luz de arriba';K.scene.add(h);return h}),luz={k:0,m:0,mira:0,fuera:0,veces:0,guino:0},v1=new T.Vector3()
 // La silueta del que vive arriba. De frente tiene orejas.
 const sombra=(()=>{const s=new T.Shape();s.moveTo(-.11,0);s.bezierCurveTo(-.15,.14,-.09,.22,-.075,.26);s.bezierCurveTo(-.10,.30,-.10,.35,-.085,.44);s.lineTo(-.045,.39);s.lineTo(.02,.39);s.lineTo(.06,.44);s.bezierCurveTo(.08,.35,.075,.30,.05,.26);s.bezierCurveTo(.09,.20,.13,.12,.11,0);s.lineTo(.16,.01);s.bezierCurveTo(.26,.02,.28,.14,.20,.17);s.lineTo(.19,.145);s.bezierCurveTo(.24,.12,.22,.05,.15,.045);s.lineTo(-.11,0);const m=new T.Mesh(new T.ShapeGeometry(s,5),new T.MeshBasicMaterial({color:0x0b0a0d,side:T.DoubleSide,fog:true}));m.name='El de arriba';m.visible=false;m.position.set(4.02,3.73,-3.36);A.grupo.add(m);return m})()
 function alumbra(dt,d){
  const tarde=K.dia>.55||K.oscuro>.2,c=K.camera;if(!tarde||d>90){luz.m=0;luz.k=M.hacia(luz.k,0,4,dt)}
  else{let ve=0;if(d<60)for(const h of halos){v1.copy(h.position).project(c);if(v1.z<1&&abs(v1.x)<.34&&abs(v1.y)<.86)ve=1}
   if(luz.fuera>0){if(!ve)luz.fuera-=dt;if(luz.fuera<=0)luz.m=1}
   else{luz.m=1;luz.mira=ve?luz.mira+dt:max(0,luz.mira-2*dt)
    if(luz.mira>.85){luz.mira=0;luz.veces++;luz.m=0;luz.k=0;luz.fuera=M.entre(3.2,7);M.sonar('clicLuz',{...enMundo(4,4,-3.4),fuerza:d<14?1.4:.7});if(luz.veces===3)luz.guino=1.5}}}
  // A la tercera, contesta con un guiño.
  let g=1;if(luz.guino>0){luz.guino-=dt;if(luz.guino<.9){luz.m=1;g=floor(luz.guino*7)%2?1:0;luz.k=g}if(luz.guino<=0){luz.m=0;luz.k=0;luz.fuera=6}}
  luz.k=M.hacia(luz.k,luz.m*g,luz.m?1.6:30,dt);const f=.92+.05*sin(K.t*9.1)+.03*sin(K.t*17.3);A.alcoba.vela.value=luz.k<.004?0:luz.k*f*10;sombra.visible=luz.k>.05&&luz.veces>0&&luz.veces%2===1
  for(const h of halos){h.visible=luz.k>.01;h.material.opacity=.80*luz.k*f}}
 // ── El viento en la cadena ──
 // Cada pocos segundos una racha la menea: tintinea y al candado le salta un brillo. Desde el pasillo es lo que hace mirar.
 const chispa=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(const [a,b,k] of [[31,2.4,1],[2.4,31,1],[10,10,.75]]){g.setTransform(a,0,0,b,32,32);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(255,255,255,${k})`);q.addColorStop(.4,`rgba(255,255,255,${.4*k})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2)}const s=M.halo('#ffeebb',.15);s.material.map=new T.CanvasTexture(c);s.name='El brillo del candado';s.visible=false;A.grupo.add(s);return s})()
 const racha={t:1.2,u:9,l:1,k:1,V:[0,0],F:[0,0]}
 function viento(dt,d){
  const R=racha;if(M.quieto||d>17||V.abierto||L.ocupada){chispa.visible=false;R.u=9;return null}
  if(R.u>1.5&&(R.t-=dt)<0){R.t=M.entre(2.2,4.4);R.u=0;R.k=M.entre(.7,1.15);R.l=-R.l;if(d<13)M.luego(.16,()=>V.golpea([{tipo:'cadena',v:.25+.5*R.k}]))}
  R.u+=dt;const e=R.u<1.3?sin(PI*R.u/1.3)*R.k:0,b=max(0,sin(PI*min(1,abs(R.u-.42)<.17?(R.u-.25)/.34:0)),.75*sin(PI*min(1,abs(R.u-1.12)<.13?(R.u-.99)/.26:0)))*(1-.8*min(1,K.oscuro))
  chispa.visible=b>.02&&d>1.1;if(chispa.visible){const q=S.candado.position;chispa.position.set(q.x-.030,q.y-.050,q.z-.050);chispa.material.opacity=b;chispa.material.rotation=.5*R.u;chispa.scale.setScalar((.15+.21*b)*(1+.13*max(0,d-2)))}
  if(e<=0)return null;R.V[0]=3.6*e*R.l;R.V[1]=2.4*e*sin(R.u*7);R.F[0]=.34*e;R.F[1]=.24*e;return R}
 // ── Al acercarse ──
 let aire=null,antes=99,t0=0,avisado=0,calienta=false
 function ronda(dt,d){
  // El aire hueco de dentro, que se nota en cuanto se llega.
  if(d<9.5&&(t0-=dt)<0){t0=5.6;aire=M.suena('huecoAire',{...enMundo(-.5,1.2,-2.4),vol:0})}
  if(aire)aire.pon(V.abierto&&V.s.dentro?1.5:.75*sv((9.5-d)/6),V.s.dentro?2600:900,.4)
  if(d<30&&!calienta){calienta=true;C.prepara()}
  if(antes>=22&&d<22&&!V.abierto&&!L.ocupada){D.prepara();V.arregla();P.posa();if(mem.c){chancla.cuelga();mem.guarda()}if(K.dia>.5||random()<.4)D.enciende()}
  // Hay una vela encendida ahí dentro, y en cuanto se arrima uno ya no la hay.
  if(D.vela.m&&d<6.2&&!D.va&&!V.abierto&&!L.ocupada){D.sopla();M.luego(.8,()=>d<9&&!V.abierto&&!L.ocupada&&M.dice('yo',M.elige(['¿Ahí no había luz?','Juraría que había una vela.','…Se ha apagado.']),{dur:1.7}))}
  // Alguien ha colgado la chancla. Con etiqueta y todo.
  if(mem.c===2&&!vista&&d<3.4&&!V.abierto&&!L.ocupada){vista=1;M.dice('yo',M.elige(['¿Quién ha colgado esa chancla?','Pone «¿TUYA?»…']),{dur:1.9})}
  // Las palomas no aguantan a nadie corriendo.
  if(d<7.5&&K.velocidad>3.2)P.vuela()
  antes=d}
 const chancla=crearChancla(K,M,S,mem);let vista=0
 const L={A,S,D,C,V,P,B,mem,luz,sitio,chancla,
  ocupada:false,get abierto(){return V.abierto||B.abierto},PIE,DENTRO,enMundo,tierra,
  tick(dt){
   tierra.tick(dt)
   const [x,z]=aCasa(K.p.x,K.p.z),d=hypot(x-PIE[0],z-PIE[1]),lejos=hypot(K.camera.position.x-casa.x,K.camera.position.z-casa.z);
   if(!V.abierto){A.dentro.ojo.value=M.hacia(A.dentro.ojo.value,L.ojo??.52,2.5,dt)}
   alumbra(dt,lejos)
   // La chancla, la tiza y las palomas, solo desde donde se ven: si no, se pagan en todo el camping.
   chancla.capa(lejos<46);D.pared.layers.mask=lejos<30?1:0;P.tick(dt)
   B.ve(x,z,dt);if(d>46){if(D.va)D.corta();return}
   ronda(dt,d);const w=viento(dt,d);if(!V.abierto&&!L.lleva)V.golpea(S.mueve(dt,L.fuerza||w?.F,w?.V))
   D.tick(dt,{asomado:V.s.dentro,cerca:d})},
  limpiar(){tierra.limpiar();if(L.abierto)K.soltar();D.limpia();P.limpia();C.apaga();A.dentro.ojo.value=.52;chispa.visible=false;luz.k=luz.m=luz.veces=0;aire?.corta();aire=null},
  cargar(){tierra.cargar();L.limpiar();lee();D.prepara();vista=0;chancla.guarda();if(mem.c)chancla.cuelga()}}
 D.alSalir=()=>{}
 D.prepara();if(mem.c)chancla.cuelga();return L
}
