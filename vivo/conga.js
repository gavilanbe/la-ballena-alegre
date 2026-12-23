// La conga: quien va delante manda y la fila pisa donde ha pisado. Quien se cruza, se engancha;
// si la cabeza corta la fila, se suelta de ahí para atrás.
import * as T from 'three'
import {CONGA} from './sonidos.js'
import {empuje,patada,pies,pisar,conga,maracas,agarrado,BAILES,crearCompas} from './baile.js'
import {crearEscena} from './escena.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math
const mez=(a,b,f)=>a+(b-a)*f,sua=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),PASO=.54,V=1.36
export function crearConga(K,M){
 const compas=crearCompas(M,{...CONGA,vez:(i,n)=>i===2&&n%2?'congaAire2':null}),esc=crearEscena(K,{clase:'jConga',salir:()=>K.soltar()})
 const talla=b=>b.eyes/1.105,nada=[],v1=new T.Vector3(),ray=new T.Raycaster(),pt=new T.Vector2(),plano=new T.Plane(new T.Vector3(0,1,0),0)
 let s=null,sones=null
 // Dos maracas: el mango cruza el puño y la bola queda del lado del pulgar.
 const ponMaracas=si=>{if(si)sones||=[-1,1].map(q=>M.prop('Maraca',({sumar})=>{const u=-q;sumar(new T.CylinderGeometry(.0085,.011,.15,8).rotateZ(PI/2),'#b9824a',u*.012,0,0);sumar(new T.SphereGeometry(.046,14,10).scale(1.22,1,1),q<0?'#e8483c':'#2f9fd0',u*.118,0,0);sumar(new T.TorusGeometry(.0455,.0055,6,18).rotateY(PI/2),'#ffd84a',u*.108,0,0);sumar(new T.TorusGeometry(.036,.0045,6,16).rotateY(PI/2),'#fff6e2',u*.146,0,0)},M.lustre));if(sones)sones.forEach((m,i)=>{if(si){M.mano('yo',i).add(m);m.position.set(0,-.072,.026);m.rotation.set(0,0,0)}else M.quitar(m)})}
 // ── El camino recorrido por la cabeza ──
 const largo=()=>s.camino[s.camino.length-1][2]
 function en(d,o){const C=s.camino;if(d<=C[0][2]){const [x,z]=C[0],g=s.g0;o.x=x-sin(g)*(C[0][2]-d);o.z=z-cos(g)*(C[0][2]-d);o.g=g;return o}let a=0,b=C.length-1;while(b-a>1){const m=a+b>>1;if(C[m][2]<=d)a=m;else b=m}const A=C[a],B=C[b],u=B[2]>A[2]?min(1,(d-A[2])/(B[2]-A[2])):0;o.x=mez(A[0],B[0],u);o.z=mez(A[1],B[1],u);o.g=B[2]>A[2]?atan2(B[0]-A[0],B[1]-A[1]):s.g0;return o}
 function anota(){const p=K.p,C=s.camino,A=C[C.length-1],d=hypot(p.x-A[0],p.z-A[1]);if(d>.045){C.push([p.x,p.z,A[2]+d]);if(C.length>900)C.splice(0,200)}s.andado=A[2]+d}
 // ── La gente ──
 function invita(L){s.gente=L.map((o,n)=>{const b=M.vecino(o.i),q={...o,b,n,e:talla(b),est:'baila',t:0,pies:pies(),estilo:o.estilo??n%BAILES.length,fase:(n*.5)%2,k:0,ox:0,oz:0,g:o.g??0};M.mandar(o.i,{ruta:null,mira:null,manosLibres:true,conduce:(b,dt)=>lleva(q,dt)});return q})}
 function une(q){q.est='corre';q.t=0;q.puesto=s.fila.length;s.fila.push(q);q.v=0;M.sonar('xilo',{tono:2**([0,2,4,5,7,9,11,12,14,16,17,19][min(11,q.puesto)]/12),fuerza:.9});M.gesto(q.i,'susto',.5);s.alUnir?.(q,s.fila.length)}
 function rompe(k){const L=s.fila.splice(k);if(!L.length)return;M.sonar('brinco',{tono:1.3});K.golpe(.05);L.forEach((q,n)=>{q.est='suelto';q.t=-.04*n;const g=q.g+PI/2*(n%2?1:-1);q.vx=sin(g)*1.7;q.vz=cos(g)*1.7;M.gesto(q.i,'susto',1.0)});s.roturas++;s.alSoltar?.(L)}
 // Donde tiene que ir cada cual, su cuerpo y sus pies.
 function lleva(q,dt){
  const b=q.b,p=b.p,B=compas.b,e=q.e;q.t+=dt
  if(q.est==='fila'||q.est==='corre'){
   const d=(q.puesto+1)*PASO+.05,a=en(s.andado-d,q.a||={});
   if(q.est==='corre'){const dx=a.x-p.x,dz=a.z-p.z,l=hypot(dx,dz);q.v=min(4.6,q.v+dt*16);if(q.t<.22)q.v=0;if(l<.10+q.v*dt||q.t>2.6){q.est='fila';q.ox=p.x-a.x;q.oz=p.z-a.z;q.k=0;M.sonar('palma',{tono:1.1,x:p.x,z:p.z})}else{p.x+=dx/l*q.v*dt;p.z+=dz/l*q.v*dt;q.g+=M.vuelta(atan2(dx,dz)-q.g)*(1-exp(-14*dt));b.pose.speed=q.v;b.pose.walked=q.v*dt;b.pose.encargo=null}}
   if(q.est==='fila'){const f=exp(-9*dt);q.ox*=f;q.oz*=f;p.x=a.x+q.ox;p.z=a.z+q.oz;q.g+=M.vuelta(a.g-q.g)*(1-exp(-12*dt));q.k=min(1,q.k+dt*5)
    const c=conga(B,1),de=q.puesto?s.fila[q.puesto-1]:null,fx=de?de.b.p.x:K.p.x,fz=de?de.b.p.z:K.p.z,h=de?de.e:1,g=q.g,dx=fx-p.x,dz=fz-p.z,fy=(de?de.b.p.y:K.p.y)-p.y
    const o=q.o||={};o.k=sua(q.k);o.x=dx*cos(g)-dz*sin(g);o.z=dx*sin(g)+dz*cos(g)-(de?.075:.20)*h;o.y=fy+(de?.88:.84)*h;o.a=.125*h
    const L=pisar(q.pies,B,s.andado,s.v,CONGA.tiempo);b.pose.speed=0;b.pose.walked=0;b.pose.lookYaw=0;b.pose.lookPitch=.02;c.pies=L;c.mano=agarrado(o,c);b.pose.encargo=c}
  }else if(q.est==='suelto'){const f=exp(-4*dt);q.vx*=f;q.vz*=f;v1.set(p.x+q.vx*dt,p.y,p.z+q.vz*dt);M.choca(v1,p.y+.02,.27);p.x=v1.x;p.z=v1.z;b.pose.encargo=null;if(q.t>1.05){q.est='baila';q.k=0}}
  else{q.k=min(1,q.k+dt*3);const o=BAILES[q.estilo](B,e,q.fase);const w=sua(q.k);if(w<1){o.agacha*=w;o.ladea*=w;const m=o.mano;o.mano=z=>{const r=m(z);r.k*=w;return r}}b.pose.encargo=o;const g=q.mira?atan2(q.mira.x-p.x,q.mira.z-p.z):atan2(K.p.x-p.x,K.p.z-p.z);q.g+=M.vuelta(g-q.g)*(1-exp(-3*dt));b.pose.speed=b.pose.walked=0}
  b.yaw=q.g;p.y=M.suelo(p.x,p.z)}
 // ── La cabeza ──
 function rumbo(){ // hacia dónde quiere ir: teclas según se ve la pantalla, o el dedo en el suelo
  const k=esc.teclas,ex=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),ey=(k.ArrowUp||k.KeyW?1:0)-(k.ArrowDown||k.KeyS?1:0),r=esc.raton
  if(ex||ey){const c=K.camera.getWorldDirection(v1),g=atan2(c.x,c.z);return g+atan2(-ex,ey)}
  if(r.abajo){pt.set(r.x,r.y);ray.setFromCamera(pt,K.camera);plano.constant=-K.p.y;if(ray.ray.intersectPlane(plano,v1)&&M.dist(v1)>.30)return atan2(v1.x-K.p.x,v1.z-K.p.z)}
  return null}
 function avanzaCabeza(dt,quiere,v=V){
  const p=K.p;s.v=M.hacia(s.v,quiere==null?0:v*empuje(compas.b),quiere==null?9:16,dt)
  if(quiere!=null)K.rumbo+=M.lim(M.vuelta(quiere-K.rumbo),-3.3*dt,3.3*dt)
  if(s.v>.01){v1.set(p.x+sin(K.rumbo)*s.v*dt,p.y,p.z+cos(K.rumbo)*s.v*dt);M.choca(v1,p.y+.02,.27);const z=s.zona;if(z){v1.x=M.lim(v1.x,z[0],z[1]);v1.z=M.lim(v1.z,z[2],z[3])}p.x=v1.x;p.z=v1.z}
  p.y=M.suelo(p.x,p.z);anota()}
 function cuerpoGuia(w=1){const c=conga(compas.b,w),m=maracas(compas.b,c);c.pies=pisar(s.pies,compas.b,s.andado,s.v,CONGA.tiempo);c.mano=q=>{const o=m(q);o.k*=w;return o};K.motion.speed=0;M.cuerpo(c)}
 const motor={escena:esc,cine:false,despeja:0,con:b=>!!s?.gente.some(q=>q.b===b)||s?.con?.(b),
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   s.t+=dt;s.manda=s.guion?s.guion(dt,s):rumbo();avanzaCabeza(dt,s.manda,s.vGuion);cuerpoGuia(min(1,s.t*3))
   if(!s.guion)esc.ensenaSi(s.fila.length?null:'acaricia',dt,.6,{tecla:'← ↑ →'})
   // Quien queda a mano, se engancha
   if(!s.guion||s.recoge)for(const q of s.gente)if(q.est==='baila'&&M.dist(q.b.p)<.92)une(q)
   // Cortar la propia fila
   if(!s.guion&&s.v>.3)for(let k=3;k<s.fila.length;k++){const q=s.fila[k];if(q.est==='fila'&&M.dist(q.b.p)<.40){rompe(k);break}}
   compas.avanza(s.capas??min(4,1+(s.fila.length>=2)+(s.fila.length>=4)+(s.fila.length>=7)),1);
   // «¡Eh!», cada vez una voz distinta de la fila
   const c=compas.b/4+.27|0;if(c!==s.eh){s.eh=c;if(s.fila.length>=7){const q=s.fila[random()*s.fila.length|0];if(q.est==='fila')M.dice(q.i,'¡Eh!',{dur:.42,voz:false})}}
   s.mar=(s.mar||0)-dt;if(s.mar<0){s.mar=CONGA.tiempo/2;M.sonar('maraca',{fuerza:.5})}
   s.tick?.(dt,s);return 'idle'},
  encuadrar(a,dt){if(s.plano){s.plano(dt,s);return}
   const alto=K.camera.aspect<1,z=s.zona,cx=z?(z[0]+z[1])/2:K.p.x,cz=z?(z[2]+z[3])/2:K.p.z,x=mez(cx,K.p.x,alto?.72:.42),q=mez(cz,K.p.z,alto?.78:.72)
   M.camara([x,K.p.y+(alto?5.0:4.7),q+(alto?5.3:6.7)],[x,K.p.y+.55,q-.4],{fov:alto?66:50,dt,k:3.2})
   if(M.farolillos)M.transparenta(M.farolillos,{x:K.p.x,y:K.p.y+.7,z:K.p.z},dt)},
  cerrar(){esc.cerrar();if(M.farolillos)for(const f of M.farolillos)f.cuerpo.material.opacity=f.humo=1;ponMaracas(false);M.cuerpo(null);K.lente();const o=s;if(!o)return;o.alCerrar?.(o)}}
 return {motor,compas,get s(){return s},une,rompe,
  // {gente:[{i,x,z,g,estilo}], zona:[x0,x1,z0,z1], alUnir(q,n), alSoltar(L), tick(dt,s), plano, guion, alCerrar}
  prepara(o){s={t:0,v:0,andado:0,g0:K.rumbo,fila:[],roturas:0,pies:pies(),...o};s.camino=[[K.p.x,K.p.z,0]];for(const q of o.gente)if(q.x!=null)M.plantar(q.i,q.x,q.z,{rumbo:q.g});invita(o.gente);if(!compas.o.on)compas.empieza();return s},
  // Solo bailando, sin mando: para el ambiente.
  avanza(dt,vol=1){compas.avanza(s?.capas??2,vol)},
  empieza(){esc.abrir({});ponMaracas(true);s.camino=[[K.p.x,K.p.z,0]];s.andado=0;s.g0=K.rumbo;s.t=0},
  suelta(){for(const q of s?.gente||nada){M.pose(q.i,null)}s=null;compas.para()}}
}
