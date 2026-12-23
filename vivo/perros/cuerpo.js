// Un perro puesto en el mundo: anda, trota, galopa, brinca, mira, ladra y se tumba. No decide nada; eso es index.js.
import * as T from 'three'
import {perro} from '../bichos/perro.js'
import {sv,mz,lim,hacia,vuelta,sombraBlanda} from '../bichos/util.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,sqrt,PI,random}=Math,entre=(a,b)=>a+(b-a)*random()
const POST=['sienta','tumba','juega','panza']
// Cómo está cuando nadie le pide nada, y lo deprisa que llega a lo que se le pide.
const BASE={cola:.42,menea:0,ritmo:9,orejas:0,parpa:0,ceja:0,boca:0,jadea:0,lengua:0,huele:0,ladea:0,baja:0,avanza:0,rasca:0,sacude:0,zarpa:0,mk:0,mano:.4,apoya:0,pena:0,gira:0}
const PRISA={parpa:16,boca:15,orejas:12,rasca:12,sacude:14,zarpa:9,mk:14,menea:5,ritmo:6,avanza:12,huele:6,apoya:4.2,ladea:9,gira:4}
export function crearCuerpo(K,M,id){
 const h=perro(id),r=h.raza,malla=h.carne.malla,root=new T.Group(),sm=sombraBlanda(r.R*1.9),p=new T.Vector3(),e=sqrt(r.h/.22),C={},s={t:random()*9,paso:0,v:0,galope:0,tumba:1},migas=[],n1=[0,0,0],n2=[0,0,0],v1=new T.Vector3()
 root.add(malla);root.name='Perro · '+r.nombre;root.visible=sm.visible=false;const escala=sm.scale.clone();let puesto=false,pasos=0
 // `piso`: la altura de lo que pisa, si no es el suelo (una hamaca, una mesa); `rodar`: cuánto se vence de lado.
 // C: lo que se le pide ahora mismo. Lo que no se pide, vuelve solo a su reposo.
 const G={id,h,r,e,root,s,C,p,migas,g:0,y:0,postura:'tumba',ojo:null,ruta:null,vel:0,v:1,al:null,va:false,lado:1,calor:0,piso:null,rodar:0,pon,anda,para,sigue,brinca,di,lomo,boca,enganche,nariz,tick,calma,pasea,
  dist:(q=K.p)=>hypot(q.x-p.x,q.z-p.z),get quieto(){return !G.ruta&&!G.va&&G.vel<.12&&!G.hop},get visible(){return root.visible},
  ve(si){if(si&&!puesto){puesto=true;K.scene.add(root,sm);K.sombrea?.(root,true)}root.visible=sm.visible=si}}
 function calma(){for(const k in C)delete C[k];G.ojo=G.piso=null;G.rodar=G.incMas=0}
 function pon(x,z,g,postura='tumba'){p.set(x,M.suelo(x,z),z);G.g=g;G.y=0;G.ruta=G.al=G.hop=null;G.va=false;G.vel=0;G.postura=postura;migas.length=0;for(const n of POST)s[n]=n===postura?1:0;s.v=s.galope=0;coloca()}
 function di(q='guau',o={}){M.sonar(q,{x:p.x,z:p.z,tono:r.voz*entre(.95,1.06),...o});if(q==='guau')G.habla=.20;else if(q==='gemido')G.gime=.5}
 // `ruta`: por dónde ir. Sin ella, busca camino.
 function anda(x,z,{v=1.3,al,ruta}={}){G.va=false;const c=ruta?[...ruta,[x,z]]:hypot(x-p.x,z-p.z)<26&&M.camino({x:p.x,z:p.z},[[x,z]]);G.ruta=c&&c.length?c:[[x,z]];G.v=v;G.al=al||null}
 function para(){G.ruta=G.al=null;G.va=false}
 function brinca(alto=.16,dur=.34,al){G.hop={t:0,alto,dur,al}}
 function pasea(dt,x,z,v,ultimo){
  const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),giro=vuelta(atan2(dx,dz)-G.g);if(d>.015)G.g+=lim(giro*(1-exp(-(8+2*G.vel)*dt)),-9*dt,9*dt)
  const q=v*(ultimo?min(1,.22+d/(.35+.22*v)):1)*lim(cos(giro)+.15,.08,1);G.vel+=lim(q-G.vel,-13*dt,8.5*dt)
  const l=G.vel*dt;p.x+=sin(G.g)*l;p.z+=cos(G.g)*l;return d}
 // Detrás de quien juega, por donde haya pasado.
 function sigue(dt,{cerca=1.0,tope=5}={}){
  const u=migas.at(-1);if(!u||hypot(u[0]-K.p.x,u[1]-K.p.z)>.22)migas.push([K.p.x,K.p.z]);if(migas.length>240)migas.shift();const d=G.dist()
  if(!G.va&&d>cerca+.55)G.va=true;if(G.va&&d<cerca)G.va=false
  if(G.va){let i=-1;for(let j=0;j<migas.length;j++)if(hypot(migas[j][0]-p.x,migas[j][1]-p.z)<.34)i=j;if(i>=0)migas.splice(0,i+1);const q=migas[0]||[K.p.x,K.p.z];pasea(dt,q[0],q[1],min(tope,d>4?5.2:d>2.6?3.6:d>1.7?2.3:1.35),migas.length<2)}
  return d}
 // Un punto de encima, de la frente (0) a la grupa (1). Si está panza arriba, la panza.
 function lomo(u,out=v1){const c=h.carne,a=PI/2-malla.rotation.z;if(u<.20){c.piel('cabeza',.44,a,n1,n2);const q=[...n1];c.piel('cuerpo',.86,a,n1,n2);const k=sv(u/.20);for(let i=0;i<3;i++)n1[i]=mz(q[i],n1[i],k)}else c.piel('cuerpo',mz(.86,.07,(u-.20)/.80),a,n1,n2);root.updateMatrixWorld(true);return malla.localToWorld(out.set(...n1))}
 const deRoot=(q,out)=>{root.updateMatrixWorld(true);return malla.localToWorld(out.set(...q))}
 function boca(out=v1){return deRoot(h.dientes,out)}
 function enganche(out=v1){return deRoot(h.enganche,out)}
 function nariz(out=v1){return deRoot(h.hocico,out)}
 function coloca(){
  const k=s.panza||0;malla.rotation.z=G.lado*sv(k)*PI*.94;malla.position.y=sv(k)*r.R*1.98
  root.position.set(p.x,p.y+G.y,p.z);root.rotation.set(G.inc||0,G.g,G.rodar,'YXZ');const f=1+G.y*.5;sm.position.set(p.x,(G.piso?M.suelo(p.x,p.z):p.y)+.012,p.z);sm.rotation.y=G.g;sm.scale.set(escala.x*.80*f,1,escala.z*(1+r.L/r.R*.16)*f)}
 function tick(dt){
  if(!root.visible)return;s.t+=dt;const g0=G.g,y0=G.y;let post=G.postura
  if(G.ruta){const q=G.ruta[0],u=G.ruta.length===1,d=pasea(dt,q[0],q[1],G.v,u);if(d<(u?.06+G.vel*dt:.24+.03*G.vel)){G.ruta.shift();if(u){G.ruta=null;const al=G.al;G.al=null;al?.()}}}
  else if(!G.va){G.vel=hacia(G.vel,0,9,dt);if(G.vel>.03){p.x+=sin(G.g)*G.vel*dt;p.z+=cos(G.g)*G.vel*dt}else G.vel=0}
  p.y=G.piso?G.piso():hacia(p.y,M.suelo(p.x,p.z),18,dt)
  // El paso: anda y trota en diagonal; a partir de cierta prisa, galopa.
  const v=G.vel,anda=v>.10;if(anda)post='pie'
  s.galope=hacia(s.galope,sv((v-2.3*e)/(.9*e)),7,dt);s.v=hacia(s.v,anda?min(1.2,.35+v/(1.25*e)):0,anda?12:9,dt)
  {const z=max(.05,mz(1.07*r.h*max(.4,s.v),3.6*r.h,s.galope)),n=min(v/z,mz(4.4,3.7,s.galope)*r.brio),f0=s.paso;s.paso+=n*dt;if(anda&&(s.paso*2|0)!==(f0*2|0)){pasos++;const d=G.dist();if(d<6&&pasos%(s.galope>.5?2:3)===0)M.sonar('chapita',{x:p.x,z:p.z,fuerza:.5+.4*s.galope,tono:entre(.94,1.08)});if(s.galope>.5&&d<11)M.sonar('zarpas',{x:p.x,z:p.z,fuerza:.6,tono:r.voz})}}
  // Correr da calor, y el calor saca la lengua.
  G.calor=lim(G.calor+(v>2.2?.16:-.05)*dt,0,1)
  if(G.hop){const o=G.hop;o.t+=dt;const u=min(1,o.t/o.dur);G.y=4*o.alto*u*(1-u);G.incH=-.55*cos(PI*u)*min(1,o.alto/.18);if(u>=1){G.hop=null;G.y=0;o.al?.()}}else G.incH=0
  G.inc=hacia(G.inc||0,G.incH+(G.incMas||0),18,dt)
  for(const n of POST)s[n]=hacia(s[n]||0,post===n?1:0,n==='panza'?(post==='panza'?5.2:8):post==='pie'?11:n==='juega'?10:6.5,dt)
  for(const n in BASE)s[n]=hacia(s[n]??BASE[n],C[n]??(n==='cola'&&anda?mz(.72,.40,s.galope):n==='menea'&&anda?.18:n==='jadea'?sv((G.calor-.25)/.35):n==='orejas'&&s.galope>.3?-.5*s.galope:BASE[n]),PRISA[n]||7,dt)
  // Parpadea, mueve una oreja, habla.
  if((G.pp=(G.pp??2)-dt)<0)G.pp=entre(2,5.5);if(G.pp<.14)s.parpa=max(s.parpa,sin(G.pp/.14*PI));if((G.po=(G.po??3)-dt)<0)G.po=entre(1.6,5.5);if(G.po<.13)s.orejas+=.55*sin(G.po/.13*PI)
  let lad=0;if(G.habla>0){G.habla-=dt;const k=sin(lim(G.habla/.20,0,1)*PI);s.boca=max(s.boca,k);lad=k}if(G.gime>0){G.gime-=dt;s.boca=max(s.boca,.16);s.pena=1}
  const q=typeof G.ojo==='function'?G.ojo():G.ojo;let a=0,b=0;if(q&&!(s.panza>.4)){const dx=q.x-p.x,dz=q.z-p.z;a=vuelta(atan2(dx,dz)-G.g);if(abs(a)>2.2)a=0;else b=lim(atan2((q.y??p.y+r.h)-(p.y+h.co?.[1]||p.y+r.h*1.4),max(.25,hypot(dx,dz)-r.L*.5)),-.9,.95)}
  if(s.gira>.01||s.panza>.5){a=mz(a,-.62*G.lado,s.panza*s.gira);b=mz(b,.34,s.panza*s.gira)}
  s.mira=hacia(s.mira||0,lim(a,-1.2,1.2)*(anda?.55:1),10,dt);s.alza=hacia(s.alza||0,b+(G.cab||0),9,dt)
  // Al ladrar se le va el cuerpo entero.
  const av=s.avanza,al2=s.alza;s.avanza+=.035*lad*e;s.alza+=.22*lad;if(lad>.02&&s.v<.2)G.y=max(G.y,.022*lad*e)
  h.tira(lim(-vuelta(G.g-g0)/max(dt,.004)*.16,-1.4,1.4),lim((y0-G.y)/max(dt,.004)*.5+s.galope*.7*cos(s.paso*2*PI),-1.2,1.2),dt);coloca();h.rueda=G.lado;h.pose(s,dt);s.avanza=av;s.alza=al2;if(!G.hop)G.y=hacia(G.y,0,20,dt)
 }
 h.pose(s,1/60);return G}
