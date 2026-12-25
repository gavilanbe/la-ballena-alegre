// Ponerse la masa: bigote, nariz, cejas, sombrero… Según lo que tengas en la mano y dónde la sueltes.
import * as T from 'three'
import {NODOS} from './masa.js'
const {min,max,abs,sin,cos,exp,hypot,PI,random}=Math
const lim=(v,a,b)=>v<a?a:v>b?b:v,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,elige=L=>L[random()*L.length|0]
// Lo que se dice al mirarse, según lo que parece.
const DICE={
 bigote:['Buenas tardes, soy el director del camping.','¡Orden, orden! ¿Quién ha gritado?','Pues en mis tiempos la pizza era cuadrada.'],
 ceja:['Hoy estoy de morros. ¿Se me nota?','Y ahora, ¿quién se atreve a mirarme?'],
 barba:['Cuando yo era joven, aquí todo eran pinos.','Llámame capitán.'],
 nariz:['¡Achís! Uy, casi la pierdo.','¿Alguien ha pedido un payaso?','No huelo nada. Bueno, a pan.'],
 frente:['¡Vaya chichón!','Soy un unicornio. Bueno, casi.'],
 gorro:['El último grito de París.','¿Me queda bien?','Hoy no me quemo la cabeza.'],
 moflete:['Me parece que me sale una muela.','Zoy un hámzter.'],
 oreja:['¿Qué dices? No te oigo.','¡Un pendiente de diseño!'],
 careta:['¡Uuuuh, soy un fantasma!','Tranquilos, que soy yo.']}
export function crearPonerse(C){
 const {K,M,D,j,m}=C,g=D.sitio,V1=new T.Vector3(),V2=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M0=new T.Matrix4(),Q=new T.Quaternion(),ray=new T.Raycaster(),ndc=new T.Vector2(),nor=new T.Matrix3(),loc=new T.Vector3()
 const s={t:0,f:'acerca',cam:null,x:.0,y:.1,hay:null,dedo:false,zona:null}
 const cabeza=()=>K.player.head
 let L=null
 const O=new T.Vector3(),W=new T.Vector3(),inv=new T.Matrix4()
 // El punto de la cara al que se apunta, con su normal. Una recta del mundo contra la cabeza congelada.
 function choca(o,d){const c=cabeza();inv.copy(c.matrixWorld).invert();O.copy(o).applyMatrix4(inv);W.copy(d).transformDirection(inv);const h=L.rayo(O.x,O.y,O.z,W.x,W.y,W.z);return h?{p:new T.Vector3(h.x,h.y,h.z).applyMatrix4(c.matrixWorld),n:new T.Vector3(h.nx,h.ny,h.nz).transformDirection(c.matrixWorld),d:h.d}:null}
 function mira(x,y){K.camera.updateMatrixWorld();ray.setFromCamera(ndc.set(x,y),K.camera);return choca(ray.ray.origin,ray.ray.direction)}
 // ¿Es una tortilla? Por lo chata que está, no por lo que midan: la misma masa sale gorda o fina según se aplaste.
 const chata=()=>{if(m.forma==='torta')return true;if(m.forma==='churro')return false;const b=m.caja();return b.y1<.40*Math.max(b.x1-b.x0,b.z1-b.z0)}
 function donde(p){cabeza().worldToLocal(loc.copy(p));const {x,y}=loc;const torta=chata(),churro=m.forma==='churro'&&m.largo>.14;if(y>L.cima-.075)return 'gorro';if(torta&&y>.10)return 'gorro';if(abs(x)>.135&&!churro)return 'oreja';if(torta)return 'careta';if(y>.035)return churro?'ceja':'frente';if(y>-.055)return abs(x)<.06?(churro?'bigote':'nariz'):'moflete';if(y>-.105)return churro?'bigote':abs(x)<.06?'nariz':'moflete';return 'barba'}
 // Los ejes en ese punto: Y sale de la cara y X va de lado a lado de la pantalla.
 function ejes(h,z){const C_=K.camera;Y.copy(h.n);if(z==='gorro')Y.set(0,1,0).applyQuaternion(cabeza().getWorldQuaternion(Q));X.setFromMatrixColumn(C_.matrixWorld,0);X.addScaledVector(Y,-X.dot(Y)).normalize();Z.crossVectors(X,Y).normalize();M0.makeBasis(X,Y,Z);return Q.setFromRotationMatrix(M0)}
 function pon(h){
  const z=donde(h.p),head=cabeza();
  // Lo que tiene su sitio va a su sitio aunque no se apunte del todo bien.
  {const c=({bigote:[0,-.079],ceja:[0,.050],nariz:[0,-.036],barba:[0,-.185],careta:[0,-.03]})[z];if(c){const x=mez(loc.x,c[0],.85),y=mez(loc.y,c[1],.85),k=L.rayo(x,y,.7,0,0,-1);if(k){h={p:new T.Vector3(k.x,k.y,k.z).applyMatrix4(head.matrixWorld),n:h.n.set(k.nx*.4,k.ny*.3,1).normalize().transformDirection(head.matrixWorld)}}}}
  const q=ejes(h,z).clone();s.zona=z;D.zona=z;m.monta=0;m.suelo=0;m.casa(4)
  g.position.copy(h.p);g.quaternion.copy(q)
  if(m.forma==='churro'&&m.largo>.13){// El churro se pega a la cara nudo a nudo, y las puntas se le van hacia arriba.
   m.churro(1,0,min(m.largo,z==='bigote'?.34:.30));m.perfil=z==='bigote'?c=>(1.42-1.05*abs(c)**1.3)*(1-.32*exp(-c*c*55)):null;m.tiende();m.envuelve(1);m.tiende();m.anota();const Lg=m.largo,e=m.eje,r=m.gordo,inv=new T.Matrix4().compose(h.p,q,new T.Vector3(1,1,1)).invert();let alto=0
   for(let k=0;k<NODOS;k++){const u=(k/(NODOS-1)-.5)*2,rizo=z==='bigote'?max(0,abs(u)-.62):0,x=u*Lg/2-Math.sign(u)*rizo*.050*(Lg/.3),sube=z==='bigote'?-.013*sin(PI*min(1,abs(u)*1.45))+.150*rizo**1.35:z==='ceja'?.016*cos(u*PI*.5)-.010:0
    V1.copy(h.p).addScaledVector(X,x).addScaledVector(Z,-sube).addScaledVector(Y,.20);const c=choca(V1,V2.copy(Y).negate());if(c&&c.d<.34)alto=.20-c.d;else alto-=.012;e[k*3]=x;e[k*3+1]=alto+r*.72;e[k*3+2]=-sube}
   for(let n=0;n<3;n++)for(let k=1;k<NODOS-1;k++)e[k*3+1]=max(e[k*3+1],(e[k*3-2]+e[k*3+4])/2)*.5+e[k*3+1]*.5
   m.suelo=-9;m.repon();m.recto=false}
  // En lo alto, de boina: resbala y cuelga por la frente. Una tortilla, por toda la cara. Una bola, donde se deje. Y si es una figura, se sienta encima sin chafarse.
  const fig=!!D.figura&&m.forma!=='torta',molde=z==='gorro'?'gorro':z==='careta'?'careta':m.forma==='churro'||z==='nariz'?null:'pegote';m.caida=0
  if(!molde&&m.forma!=='churro'){m.aplasta(.86);g.position.addScaledVector(Y,-.008)}else if(molde==='pegote'&&!fig)m.aplasta(chata()?.9:.74)
  head.attach(g);if(molde){head.worldToLocal(loc.copy(h.p));D.molde.echa(L,{tipo:molde,punto:[loc.x,loc.y,loc.z],entera:fig,lado:loc.x<0?-1:1})}D.donde='cara';M.sonar('masaPega',{fuerza:1.2});M.sonar('masaPlas',{fuerza:.5,delay:.02});C.polvo(h.p,8);M.golpe(.006);s.f='puesta';s.t=0
  M.luego(.45,()=>{if(D.donde==='cara'){M.dice('yo',elige(DICE[z]),{dur:2.4});D.risas?.(true)}})}
 function quita(){s.f='acerca';s.t=0;K.scene.attach(g);D.donde='juego';m.suelo=0;D.molde.suelta();m.caida=0;M.sonar('masaSale');m.perfil=null;if(m.forma==='churro'&&!m.recto){m.recto=true;m.churro(1,0,m.largo)}}
 return {s,
  entra(){K.scene.attach(g);M.ojoNuevo=true;Object.assign(s,{f:'acerca',t:0,x:0,y:.1,hay:null,dedo:false,cam:null}); // La última vez pudo irse con ella puesta.
   m.monta=0;m.caida=0;D.molde.suelta();K.player.root.updateWorldMatrix(true,true);L=D.craneo(K.player.head,K.player.root,true);j.zoom=0},
  pulsa(r){s.x=r.x;s.y=r.y;s.dedo=true;if(s.f==='puesta'&&s.t>.35){const h=mira(r.x,r.y);if(h||hypot(r.x,r.y)<.5)quita();else C.sale()}},
  mueve(r){s.x=r.x;s.y=r.y},
  suelta(){s.dedo=false;if(s.f==='acerca'&&s.t>.22){const h=mira(s.x,s.y);if(h)pon(h);else D.vuelve()}},
  tecla(c){if(/^(Space|Enter|KeyE)$/.test(c)){if(s.f==='acerca'&&s.t>.2){const c=K.player.head.getWorldPosition(V1),h=mira(s.x,s.y)||mira(0,.02)||choca(K.camera.position,V2.copy(c).sub(K.camera.position).normalize());if(h)pon(h)}else if(s.f==='puesta')quita()}if(c==='KeyC'||c==='KeyQ')D.vuelve()},
  avanzar(dt){
   s.t+=dt;const T_=C.esc.teclas,h=(T_.ArrowRight||T_.KeyD?1:0)-(T_.ArrowLeft||T_.KeyA?1:0),v=(T_.ArrowUp||T_.KeyW?1:0)-(T_.ArrowDown||T_.KeyS?1:0);s.x=lim(s.x+h*dt*.55,-.95,.95);s.y=lim(s.y+v*dt*.8,-.9,.9)
   if(s.f==='acerca'){
    const q=mira(s.x,s.y);if(q){s.hay=q;const z=donde(q.p),e=ejes(q,z);V2.copy(q.p).addScaledVector(Y,.030+.004*sin(j.T*3));g.position.lerp(V2,1-exp(-20*dt));g.quaternion.slerp(e,1-exp(-14*dt))}
    else{s.hay=null;V2.set(s.x,s.y,.5).unproject(K.camera).sub(K.camera.position).normalize().multiplyScalar((s.cam?.d||1)*.86).add(K.camera.position);g.position.lerp(V2,1-exp(-20*dt));g.quaternion.slerp(Q.copy(K.camera.quaternion),1-exp(-8*dt))}
    if(m.forma==='churro'){if(m.recto===false){m.recto=true}m.churro(1,0,m.largo);m.tiende();m.envuelve(1-exp(-10*dt))}m.caida=M.hacia(m.caida,0,8,dt)}
   return this.pose()},
  pose(){
   const a=s.f==='acerca';M.enMi&&V1.copy(g.position);let w=null;if(a){const q=M.enMi(g.position.x,g.position.y,g.position.z);w=[lim(q[0]-.050,-.30,.12),lim(q[1]-.115,.84,1.34),lim(q[2]-.02,.16,.46)]}
   const b=suave((s.t-.15)/.4),r=.5+.5*sin(j.T*2)
   return {nuca:a?.16:-.06*b,ladea:a?.03*sin(j.T*1.3):.16*sin(j.T*1.6)*b,giro:a?0:.10*sin(j.T*.9)*b,sinMochila:false,vista:a&&s.hay?[lim(s.x*2,-1,1),lim(s.y*1.6,-1,1)]:[0,0],cara:a?{bizca:s.hay?.7:0,contenta:.6,saca:.3}:({bigote:{ceja:.9,contenta:.4,arquea:1},ceja:{ceja:-1,aprieta:.4},nariz:{hincha:.6,contenta:1,ceja:.6},careta:{ceja:1,pasma:.35,contenta:.6}})[s.zona]||{contenta:1.2,ceja:.7,risa:.3*r},
    mano:q=>q<0&&a?{k:1,x:w[0],y:w[1],z:w[2],rx:-1.15,ry:.35,rz:0,forma:'cuenco',fuera:1.15,alza:.35}:!a&&s.zona!=='careta'?{k:.95*b,x:q*.16,y:.62,z:-.02,rx:.2,rz:q*.5,forma:'puño',fuera:1.4}:{k:.6,x:q*.17,y:.60,z:.08,forma:'libre',fuera:.8}}},
  encuadrar(dt){const p=K.p,v=K.camera.aspect<1;if(!s.cam){const r=K.rumbo,d0=v?1.75:1.42,de=D.desdeDentro?.(d0),g0=de?de.g:M.despejado(p.x,p.z,r+PI+.16,1.5)-PI;s.cam={g:g0,d:de?.d||d0,abre:de?d0/de.d:1,dentro:!!de};M.ojoNuevo=true;s.nuevo=true}const {g:a,d}=s.cam;if(s.cam.dentro)D.corta(max(.1,d-.46));const c=V1.set(0,.02,.05).applyMatrix4(cabeza().matrixWorld),y=c.y;s.alto=M.hacia(s.alto||0,s.f==='puesta'&&s.zona==='gorro'?.085:0,5,dt);s.c=s.nuevo?[c.x,c.y,c.z]:s.c.map((q,i)=>M.hacia(q,[c.x,c.y,c.z][i],3,dt));M.camara([s.c[0]+sin(a)*d,s.c[1]+.03,s.c[2]+cos(a)*d],[s.c[0],s.c[1]-(v?.02:.045)+s.alto,s.c[2]],{fov:2*Math.atan(Math.tan((v?44:38)*PI/360)*s.cam.abre)*180/PI,dt,k:8})
   if(s.nuevo){s.nuevo=false;K.camera.updateMatrixWorld();if(!s.dedo){V2.set(0,-.03,.27).applyMatrix4(cabeza().matrixWorld).project(K.camera);s.x=V2.x+.10;s.y=V2.y}}}}
}
