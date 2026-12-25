// Regalársela a alguien: se la tiendes, se le pone cara de fiesta y sigue su paseo con ella puesta de sombrero.
import * as T from 'three'
import {crearEscena} from '../vivo/escena.js'
const {min,max,abs,sin,cos,exp,hypot,atan2,PI,random}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,elige=L=>L[random()*L.length|0]
const GRACIAS={gato:'¡Un gato! ¡Miau! ¡Me lo quedo!',conejo:'¡Un conejo! ¡Mira qué orejotas!',ballena:'¡La Ballena! ¡Como la del cartel!',caracol:'¡Un caracol! Lo sacaré a pasear.',serpiente:'¡Ay, qué susto! ¡Me encanta!',rosquilla:'¡Una rosquilla! ¿Se puede comer?',cara:'¡Anda! ¡Si se parece a mí!',estrella:'¡Una estrella! ¡Pido un deseo!',erizo:'¡Un erizo! ¡Y no pincha casi nada!',tortuga:'¡Una tortuga! La llamaré Pizza.',luna:'¡La luna! ¿Cómo la has bajado?',bola:'¡Masa de la de Tito! ¡Qué suerte!'}
const PUESTA=['¡De sombrero! ¿Qué tal estoy?','¡A que me queda bien!','¡Voy a ser la envidia del camping!'],AUN=['¡Aún guardo tu regalo!','Tu regalo duerme en mi tienda.','¿Me harás otro, algún día?']
export function crearObsequio(K,M,D,{LA,guarda,puede}){
 const esc=crearEscena(K,{clase:'jObsequio',salir:()=>K.soltar()}),prisa=()=>{s.prisa=true;if(s.t>3.6)K.soltar()},A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),dadas=[],s={t:0,b:null,f:'',g:0,cam:0,dicho:false,aun:false},E=()=>K.partida.masa||(K.partida.masa={v:0,r:0})
 const cerca=()=>{let q=null,d0=2.2;for(const b of K.gente){if(b.wet||b.orden||!b.actor?.cabeza||!b.actor.root.visible||abs(b.p.y-K.p.y)>.6)continue;const d=hypot(b.p.x-K.p.x,b.p.z-K.p.z);if(d<d0){d0=d;q=b}}return q}
 let quien=null;const yo=M.sitio({x:0,z:0,r:2.6,icono:'pizza',prio:.25,altura:1.5,texto:()=>'Regalarle '+(D.figura?LA[D.figura]:'la masa')+' a '+K.nombres[quien?.i??0],permite:()=>!!quien&&(D.donde==='mano'||D.figura&&D.donde==='bolsa')&&puede(),usa(){if(quien)da(quien)}})
 // Dónde está algo que se sostiene delante, en el mundo.
 const ante=(p,r,y,z,o)=>o.set(p.x+sin(r)*z,p.y+y,p.z+cos(r)*z),talla=b=>b.eyes/1.105
 function da(b){
  Object.assign(s,{b,t:0,f:'tiende',dada:false,puesta:false,dicho:false,x0:K.p.x,z0:K.p.z,cam:0,r0:K.rumbo,G:null});M.cuerpo(null);D.suelta_?.();D.donde='juego';K.scene.add(D.sitio);D.sitio.visible=true;Object.assign(D.masa,{suelo:0,monta:0,apoyo:.046});K.motor(mo,'');esc.abrir({pulsa:()=>{if(s.t>.6)prisa()},tecla:c=>{if(/^(KeyE|Space|Enter)$/.test(c))prisa()}});M.desdeAqui();s.orden=M.mandar(b.i,{ruta:null,mira:K.p,espera:true,manosLibres:true});M.sonar('masaBulto')}
 // Una copia quieta, con sus ojos y sus bigotes: la de verdad ya no es tuya.
 function copia(){const G=new T.Group();G.name='Masa regalada';const g=D.vista.malla.geometry.clone(),m=new T.Mesh(g,D.vista.material);m.castShadow=true;G.add(m);for(const q of [D.pega.O,D.pega.A])if(q.count){const c=q.clone();c.frustumCulled=false;G.add(c)}G.traverse(o=>{o.userData.masa=true});return G}
 function tira(o){o.G.removeFromParent();o.G.traverse(q=>{if(q.isInstancedMesh)q.dispose();else q.geometry?.dispose()});const i=dadas.indexOf(o);if(i>=0)dadas.splice(i,1)}
 const mo={cine:true,conPorcion:true,despeja:1,abrir(){},tecla:e=>esc.tecla(e),
  avanzar(dt){
   s.t+=dt*(s.prisa&&s.t<3.4?1.7:1);const t=s.t,b=s.b,e=talla(b);if(b.wet||b.orden!==s.orden){K.soltar();return 'idle'}// se lo han llevado a otra cosa: se queda contigo
   const a=atan2(b.p.x-K.p.x,b.p.z-K.p.z),l=hypot(b.p.x-K.p.x,b.p.z-K.p.z);K.rumbo+=M.vuelta(a-K.rumbo)*(1-exp(-10*dt));if(t<.7&&abs(l-.98)>.03){const k=min(abs(l-.98),1.5*dt)*(l>.98?1:-1);K.p.x+=sin(a)*k;K.p.z+=cos(a)*k;K.p.y=M.suelo(K.p.x,K.p.z);K.anda(1.2,dt)}
   const u=suave((t-.15)/.45),p=suave((t-1.0)/.30),j=suave((t-1.35)/.35),alza=suave((t-2.55)/.45),deja=suave((t-3.05)/.3),m=D.masa,g=D.sitio
   ante(K.p,K.rumbo,mez(.90,1.0,u),mez(.24,.40,u),A);const yb=(.84+.08*j)*e,zb=.36*e;ante(b.p,b.yaw,yb,zb,B)
   // De sus manos a la cabeza, y ahí se queda.
   if(t>1.0&&!s.dada){s.dada=true;M.sonar('masaSube',{fuerza:.4,tono:1.2})}if(p>=1&&!s.cogida){s.cogida=true;M.sonar('masaCaza',{x:b.p.x,z:b.p.z,fuerza:.8});M.humor(b.i,{sorpresa:.9,contento:1});M.dice(b.i,GRACIAS[D.figura||'bola'],{dur:1.9})}
   if(!s.puesta){C.lerpVectors(A,B,p);C.y+=.10*sin(PI*p);g.position.copy(C);g.rotation.set(0,mez(0,M.vuelta(b.yaw-K.rumbo),p)+K.rumbo+PI,0);if(alza>0){const h=b.actor.cabeza,q=s.q||=D.craneo(h,b.actor.root,true);h.updateWorldMatrix(true,false);h.localToWorld(A.set(0,q.cima-.006,.004));g.position.lerp(A,alza);g.position.y+=.05*sin(PI*alza);g.rotation.y=b.yaw+PI*(1-alza)}
    m.caida=.35;m.ax=m.az=0;m.ay=0;m.paso(dt);D.vista.pinta();D.pega.pinta(dt)
    if(alza>=1){s.puesta=true;const h=b.actor.cabeza,G=s.G=copia();G.position.copy(g.position);G.quaternion.copy(g.quaternion);G.updateMatrixWorld(true);h.attach(G);while(dadas.length>1)tira(dadas[0]);dadas.push({G,b,t:0,v:0,k:1});const n=D.figura||'bola',i=E();i.k=[b.i,n];s.aun=true;D.tira();M.sonar('masaCoco',{x:b.p.x,z:b.p.z,fuerza:.7,tono:1.2});M.dice({i:b.i,p:b.p,eyes:b.eyes+.17,orden:b.orden},elige(PUESTA),{dur:1.7});M.gesto('yo','palmas',1.6);M.gentio.jalea?.({x:b.p.x,z:b.p.z},7,{gesto:['risa'],dur:1.5})}}
   M.cuerpo({firme:1,inclina:.10*u*(1-p),vista:M.vista(b.p.x,b.p.y+b.eyes,b.p.z),cara:{contenta:1.2,ceja:.5,risa:.7*j},mano:s.dada&&p>.6?null:q=>({k:mez(.6,1,u),x:q*.074,y:mez(.90,1.0,u)-.012,z:mez(.24,.40,u)-.085,rx:.12,ry:-q*.45,forma:'cuenco',fuera:.95})})
   const botes=t>1.35&&t<2.5?abs(sin((t-1.35)*8.2))*.045:0,sube=q=>{const x=q*mez(.060,.115,alza)*e,y=mez(yb-.018,b.eyes+.26*e,alza),z=mez(zb-.02*e,.10*e,alza);return {k:min(suave((t-.55)/.35),1-suave((t-3.35)/.4)),x,y,z,rx:mez(1.48,.35,alza),ry:0,rz:q*mez(3.05,2.7,alza),forma:'abierta',fuera:mez(.5,1.2,alza)}}
   M.pose(b.i,{salto:botes,nuca:.20*j*(1-alza)-.10*alza,inclina:.06*(1-j),cara:{contenta:1.2,ceja:.8*(1-alza),risa:.8*j,pasma:.6*u*(1-j)},mano:sube})
   if(t>4.3)K.soltar();return 'idle'},
  encuadrar(a,dt){
   const b=s.b,x=(K.p.x+b.p.x)/2,z=(K.p.z+b.p.z)/2,V=K.camera.aspect<1;if(!s.cam){s.cam=1;const r=atan2(b.p.x-K.p.x,b.p.z-K.p.z),q=sin(r-K.guinada)>0?1:-1;s.g=M.despejado(x,z,r+PI+q*1.02,2.3);M.ojoNuevo=true}
   // Por encima de tu hombro: su cara de sorpresa manda, y al final sube para verle el sombrero.
   const u=suave((s.t-1.1)/.9),w=suave((s.t-2.4)/.7),d=mez(V?2.30:1.85,V?2.0:1.55,u),h=max(b.eyes,1.05);M.camara([x+sin(s.g)*d,K.p.y+h+.16+.10*w,z+cos(s.g)*d],[mez(x,b.p.x,.35+.30*u),K.p.y+mez((1.0+b.eyes)/2,b.eyes+.02,u)+.13*w,mez(z,b.p.z,.35+.30*u)],{fov:V?50:42,dt,k:6})},
  // Si te vas antes de soltarla, sigue siendo tuya; si ya la tenía, es suya.
  cerrar(){const b=s.b;esc.cerrar();M.cuerpo(null);if(b){M.pose(b.i,null);if(b.orden===s.orden)M.soltar(b.i)}K.lente?.();M.ojoNuevo=true;if(D.donde==='juego'){D.donde='mano';D.reposa?.()}s.b=null;s.q=null;s.cogida=s.prisa=false;guarda()}}
 return {da,dadas,s,
  tick(dt){
   if(!K.activo){quien=(D.donde==='mano'||D.figura&&D.donde==='bolsa')?cerca():null;if(quien){yo.x=quien.p.x;yo.z=quien.p.z;yo.prio=D.donde==='mano'&&D.figura?-1.1:.25}
    // Quien ya tiene algo tuyo de otro día, te lo recuerda al pasar.
    const k=K.partida.masa?.k;if(k&&!s.aun){const b=K.gente[k[0]];if(b&&!b.orden&&!b.wet&&hypot(b.p.x-K.p.x,b.p.z-K.p.z)<3.2){s.aun=true;M.dice(b.i,elige(AUN),{dur:2.2})}}}
   for(const o of [...dadas]){o.t+=dt;if(o.b.wet||hypot(o.b.p.x-K.p.x,o.b.p.z-K.p.z)>45)tira(o)}},
  limpiar(){if(K.activo?.motor===mo)K.soltar();while(dadas.length)tira(dadas[0]);s.aun=false}}}
