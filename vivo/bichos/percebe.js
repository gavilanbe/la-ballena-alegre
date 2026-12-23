// La vida de Percebe: ir, saltar, seguir a alguien, frotarse, y lo que hace cuando nadie le pide nada.
import * as T from 'three'
import {gato} from './gato.js'
import {sv,mz,lim,vuelta,hacia,sombraBlanda} from './util.js'
const {sin,cos,atan2,hypot,min,max,abs,PI,exp,random}=Math,entre=(a,b)=>a+(b-a)*random()
const POST=['sienta','pan','agazapa','come','arquea']
const BASE={cola:.25,gancho:.5,cuelga:0,eriza:0,pupila:.15,orejas:.4,boca:0,lame:0,amasa:0,zarpa:0,hunde:0,mk:0,ronca:0,punta:1,barre:.22,avanza:0,ladea:0,curva:0,olisquea:0,rabia:0,parpa:0}
const PRISA={eriza:17,zarpa:26,boca:17,orejas:14,pupila:5,mk:11,parpa:7,cola:5.5,curva:5}
export function crearPercebe(K,M){
 const h=gato(),root=new T.Group(),sm=sombraBlanda(.17),p=new T.Vector3(),s={t:random()*9,paso:0,v:0,galope:0,sienta:1,mano:.4},C={},v1=new T.Vector3(),n1=[0,0,0],n2=[0,0,0],migas=[]
 root.add(h.carne.malla);root.name='Percebe';root.visible=sm.visible=false;K.scene.add(root,sm);const escala=sm.scale.clone()
 // C: lo que se le pide ahora mismo (cola, orejas, boca…); lo que no se pide vuelve a su reposo.
 const G={root,s,C,p,h,g:0,y:0,postura:'sienta',ojo:null,ruta:null,vel:0,v:.8,al:null,salto:null,ocio:true,oc:null,tO:2,inc:0,meneo:0,tiza:0,migas,di,pon,anda,salta,sigue,roza,lomo,nariz,tick,calma,dist:(q=K.p)=>hypot(q.x-p.x,q.z-p.z),
  get quieto(){return !G.ruta&&!G.salto&&G.vel<.1},ve(si){root.visible=sm.visible=si}}
 function calma(){G.va=false;for(const k in C)delete C[k];G.oc=null;G.ojo=null}
 function pon(x,y,z,g,postura='sienta'){p.set(x,y,z);G.y=0;G.g=g;G.ruta=G.salto=G.al=null;G.vel=0;G.postura=postura;migas.length=0;for(const n of POST)s[n]=n===postura?1:0;s.v=s.galope=0;coloca()}
 function di(id='miau',o={}){M.sonar(id,{x:p.x,z:p.z,...o});if(id==='miau')G.habla=.62;else if(id==='bufido')G.habla=.7}
 // `ruta`: puntos por los que pasar. Sin ella, busca camino.
 function anda(x,z,{v=.8,al,ruta}={}){G.oc=null;G.salto=null;G.va=false;G.ruta=ruta?[...ruta,[x,z]]:(hypot(x-p.x,z-p.z)<17&&M.camino({x:p.x,z:p.z},[[x,z]]))||[[x,z]];G.v=v;G.al=al||null}
 function salta(x,y,z,{dur=.46,arco=.30,al}={}){G.oc=null;G.ruta=null;G.va=false;G.vel=0;G.salto={de:null,a:[x,y,z],t:0,dur,arco,al,carga:.34}}
 function pasea(dt,x,z,v,ultimo){
  const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),giro=vuelta(atan2(dx,dz)-G.g);G.g+=giro*(1-exp(-(9+2*G.vel)*dt))
  const q=v*(ultimo?min(1,.28+d/.5):1)*lim(cos(giro)+.12,.10,1);G.vel+=lim(q-G.vel,-10*dt,8*dt)
  const l=G.vel*dt;p.x+=sin(G.g)*l;p.z+=cos(G.g)*l;p.y=M.suelo(p.x,p.z);s.galope=hacia(s.galope,sv((G.vel-1.15)/.9),8,dt);s.v=min(1,G.vel/.55);s.paso+=l/max(.03,mz(.258*s.v,.60,s.galope))
  // Deja la tiza que lleva en las patas.
  if(G.tiza>0&&(G.pis=(G.pis||0)+l)>.26){G.pis=0;G.tiza-=.26;G.lado=-(G.lado||1);G.pisa?.(p.x+cos(G.g)*.048*G.lado,p.z-sin(G.g)*.048*G.lado,G.g+G.lado*.12)}
  return d}
 function coloca(){root.position.set(p.x,p.y+G.y,p.z);root.rotation.set(G.inc,G.g+G.meneo,0,'YXZ');const f=M.suelo(p.x,p.z),a=p.y+G.y-f;sm.visible=root.visible&&a<1.6;sm.position.set(p.x,(G.apoyo??f)+.012,p.z);sm.rotation.y=G.g;const k=(1+a*.4)*max(.1,1-a/1.8);sm.scale.set(escala.x*.72*k,1,escala.z*1.25*k)}
 // Detrás de quien juega, por donde haya pasado.
 function sigue(dt,{cerca=1.0,tope=3.3}={}){
  const u=migas.at(-1);if(!u||hypot(u[0]-K.p.x,u[1]-K.p.z)>.20)migas.push([K.p.x,K.p.z]);if(migas.length>320)migas.shift();const d=G.dist()
  if(!G.va&&d>cerca+.5){G.va=true;G.oc=null}if(G.va&&d<cerca)G.va=false
  if(G.va){let i=-1;for(let j=0;j<migas.length;j++)if(hypot(migas[j][0]-p.x,migas[j][1]-p.z)<.30)i=j;if(i>=0)migas.splice(0,i+1);const q=migas[0]||[K.p.x,K.p.z];pasea(dt,q[0],q[1],min(tope,d>3.2?3.2:d>2.1?2.3:d>1.45?1.5:.85),migas.length<2);G.anduvo=true}
  else if(G.vel>.02){G.vel=hacia(G.vel,0,9,dt);s.v=hacia(s.v,0,9,dt)}
  return d}
 // Una vuelta frotándose por las piernas.
 function roza(al){const a0=atan2(p.x-K.p.x,p.z-K.p.z),w=random()<.5?1:-1,R=[];for(let i=1;i<=9;i++){const a=a0+w*i*.42;R.push([K.p.x+sin(a)*.37,K.p.z+cos(a)*.37])}const u=R.pop();Object.assign(C,{cola:1,gancho:1,curva:.75*w,ladea:-.22*w,ronca:1,parpa:.55});di('ronroneo',{fuerza:.7});anda(u[0],u[1],{v:.55,ruta:R,al(){for(const k of ['curva','ladea','parpa'])delete C[k];al?.()}})}
 // Un punto del lomo, de la cabeza (0) a la grupa (1), en el mundo.
 function lomo(u,out=v1){const c=h.carne;if(u<.18){c.piel('cabeza',.42,PI/2,n1,n2);const a=[...n1];c.piel('cuerpo',.90,PI/2,n1,n2);const k=sv(u/.18);for(let i=0;i<3;i++)n1[i]=mz(a[i],n1[i],k)}else c.piel('cuerpo',mz(.90,.06,(u-.18)/.82),PI/2,n1,n2);root.updateMatrixWorld();return root.localToWorld(out.set(...n1))}
 function nariz(out=v1){const q=h.carne.por.nariz.q;root.updateMatrixWorld();return root.localToWorld(out.set(q.x,q.y,q.z))}
 // Lo que hace un gato cuando no hace nada.
 const OCIOS={lame:{d:[2.6,4],si:()=>G.postura==='sienta',hace(k){C.lame=k;C.parpa=.55*k;C.orejas=.2}},guino:{d:[1.5,2.4],hace(k){C.parpa=k}},bosteza:{d:[1.4,1.4],hace(k){C.boca=k;C.parpa=.9*k;C.orejas=-.35*k;G.cab=.35*k}},otea:{d:[1.8,3.6],entra(){const a=G.g+entre(-1.2,1.2);G.ojoO={x:p.x+sin(a)*4,y:p.y+entre(.1,1),z:p.z+cos(a)*4};C.orejas=1;C.pupila=.5},hace(){}},cola:{d:[2,4],hace(k){C.barre=.8*k;C.rabia=.4*k}}}
 function haraganea(dt){
  if(G.oc){const o=OCIOS[G.oc.n],t=G.oc.t+=dt,k=sv(t/.35)*(1-sv((t-G.oc.d+.35)/.35));o.hace(k);if(t>G.oc.d){for(const q of ['lame','parpa','orejas','boca','pupila','barre','rabia'])delete C[q];G.cab=0;G.ojoO=null;G.oc=null;G.tO=entre(.8,3.6)}}
  else if((G.tO-=dt)<0){const L=Object.keys(OCIOS).filter(n=>!OCIOS[n].si||OCIOS[n].si()),n=L[random()*L.length|0];G.oc={n,t:0,d:entre(...OCIOS[n].d)};OCIOS[n].entra?.()}}
 function tick(dt){
  if(!root.visible)return;s.t+=dt;G.inc=hacia(G.inc,0,12,dt);G.meneo=0;let post=G.postura
  if(G.salto){const o=G.salto;o.t+=dt
   if(!o.de){const g=atan2(o.a[0]-p.x,o.a[2]-p.z);if(hypot(o.a[0]-p.x,o.a[2]-p.z)>.05)G.g+=vuelta(g-G.g)*(1-exp(-14*dt));post='agazapa';G.meneo=.075*sin(o.t*38)*sv(o.t/.1);if(o.t>o.carga){o.de=[p.x,p.y+G.y,p.z];o.t=0;M.sonar('brinco',{x:p.x,z:p.z,tono:1.7,fuerza:.35})}}
   else{const u=min(1,o.t/o.dur),y=mz(o.de[1],o.a[1],u)+o.arco*4*u*(1-u),vy=(o.a[1]-o.de[1]+o.arco*4*(1-2*u)),vh=max(.2,hypot(o.a[0]-o.de[0],o.a[2]-o.de[2]));p.x=mz(o.de[0],o.a[0],u);p.z=mz(o.de[2],o.a[2],u);p.y=y;G.inc=-lim(atan2(vy,vh)*.75,-1.0,1.0);post='pie';s.v=1;s.galope=1;s.paso=mz(.62,1.12,u);if(u>=1){const al=o.al;p.y=o.a[1];G.salto=null;G.vel=0;s.v=s.galope=0;s.agazapa=1;M.sonar('pinaSuelo',{x:p.x,z:p.z,tono:1.6,fuerza:.4});al?.()}}}
  else if(G.ruta){const q=G.ruta[0],u=G.ruta.length===1,d=pasea(dt,q[0],q[1],G.v,u);if(d<(u?.045+G.vel*dt:.20)){G.ruta.shift();if(u){G.ruta=null;const al=G.al;G.al=null;al?.()}}}
  else if(!G.va){G.vel=hacia(G.vel,0,10,dt);s.v=hacia(s.v,0,10,dt);s.galope=hacia(s.galope,0,8,dt)}
  const mueve=G.vel>.10&&!G.salto;if(mueve)post='pie'
  if(G.ocio&&!mueve&&!G.salto)haraganea(dt)
  for(const n of POST)s[n]=hacia(s[n]||0,post===n?1:0,n==='arquea'?17:G.salto?18:post==='pie'?11:7,dt)
  for(const n in BASE)s[n]=hacia(s[n]??BASE[n],C[n]??(n==='cola'&&mueve?mz(.92,.40,s.galope):n==='gancho'&&mueve?1:BASE[n]),PRISA[n]||7,dt)
  // Parpadea, mueve una oreja, habla.
  if((G.pp=(G.pp??2)-dt)<0)G.pp=entre(2.2,6);if(G.pp<.14)s.parpa=max(s.parpa,sin(G.pp/.14*PI));if((G.po=(G.po??3)-dt)<0)G.po=entre(1.5,5);if(G.po<.12)s.orejas-=.6*sin(G.po/.12*PI)
  if(G.habla>0){G.habla-=dt;s.boca=max(s.boca,sin(lim(G.habla/.62,0,1)*PI)*.9)}
  const q=G.ojoO||(typeof G.ojo==='function'?G.ojo():G.ojo);let a=0,b=G.cab||0;if(q){const dx=q.x-p.x,dz=q.z-p.z;a=vuelta(atan2(dx,dz)-G.g);if(abs(a)>2.0)a=0;b=lim(atan2((q.y??p.y)-(p.y+G.y+.29),max(.2,hypot(dx,dz))),-.9,.75)}
  s.mira=hacia(s.mira||0,lim(a,-1.15,1.15)*(mueve?.5:1),12,dt);s.alza=hacia(s.alza||0,b,10,dt);coloca();h.pose(s,dt)}
 return G}
// Huellas de tiza: un puñado de calcos que se pisan unos a otros.
export function crearHuellas(K,M,n=190){
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),o=(a,b,r,q)=>{x.beginPath();x.ellipse(a,b,r,q,0,0,2*PI);x.fill()};x.fillStyle='#fff';o(32,42,13,10);for(const [a,b] of [[14,27],[25,16],[39,16],[50,27]])o(a,b,5.4,7);x.globalCompositeOperation='destination-out';for(let i=0;i<150;i++){x.fillStyle=`rgba(0,0,0,${.25+.5*random()})`;x.fillRect(random()*64,random()*64,1.6,1.6)}
 const t=new T.CanvasTexture(c);t.anisotropy=8;const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2).rotateY(PI),new T.MeshStandardMaterial({map:t,transparent:true,opacity:.92,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),n);m.renderOrder=2;m.frustumCulled=false;m.name='Huellas de tiza';m.receiveShadow=true
 const d=new T.Object3D(),TIZA=['#ff3d8f','#1494ee','#ffb300','#ff3d8f','#12b48a'].map(q=>new T.Color(q));let i=0;d.scale.setScalar(0);d.updateMatrix();for(let k=0;k<n;k++){m.setMatrixAt(k,d.matrix);m.setColorAt(k,TIZA[0])}
 return {m,echa(a,b,g){if(!m.parent)K.scene.add(m);d.position.set(a,M.suelo(a,b)+.016,b);d.rotation.set(0,g,0);d.scale.setScalar(.150);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,TIZA[(i/9|0)%5]);i=(i+1)%n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true},
  // Un rastro entero de una vez.
  rastro(R){let l=1,q=0;for(let k=1;k<R.length;k++){const [a,b]=R[k-1],[e,f]=R[k],L=hypot(e-a,f-b),g=atan2(e-a,f-b);for(;q<L;q+=.23){l=-l;const u=q/L,w=.10*sin(q*1.9+k);this.echa(mz(a,e,u)+cos(g)*(.048*l+w),mz(b,f,u)-sin(g)*(.048*l+w),g+l*.12+.18*cos(q*1.9+k))}q-=L}},
  borra(){d.scale.setScalar(0);d.updateMatrix();for(let k=0;k<n;k++)m.setMatrixAt(k,d.matrix);m.instanceMatrix.needsUpdate=true;m.parent?.remove(m);i=0}}}
