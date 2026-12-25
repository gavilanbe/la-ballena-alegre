// La cesta de plástico, de cerca, y la pila de la puerta: van encajadas y al tirar suben dos. Clac, clac, y sale.
import * as T from 'three'
import {color,junta,CESTAS} from './sitio.js'
import {PEGADA} from './manos.js'
import {Muelle,V,PI,sin,cos,min,max,abs,exp,hypot,floor,sat,suave,mez,lim,hacia,entre,fijo,pasa} from './comun.js'
export const TINTES=['#0f8a63','#d8342a','#1d6fb8','#f2b51c']
const A=.185,B=.135,a=.155,b=.108,H=.185 // boca y culo, medio ancho y medio fondo
const barra=(p,q,g,c,k=.35)=>{const d=q.clone().sub(p),l=d.length(),o=new T.BoxGeometry(g[0],l,g[1]);o.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));o.translate((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2);return color(o,c,k)}
// Con el origen en el centro del fondo. `asa`: cuánto se vence hacia la izquierda.
export function cuerpoCesta(tinte,oscuro){
 const L=[],en=(x,z,u)=>V(x*mez(a,A,u),u*H,z*mez(b,B,u)),c=new T.Color(tinte),o='#'+c.clone().multiplyScalar(oscuro||.72).getHexString()
 for(let i=0;i<=6;i++)for(const s of [-1,1])L.push(barra(en(i/3-1,s,.0),en(i/3-1,s,.93),[.011,.006],i%6?o:tinte))
 for(let i=1;i<5;i++)for(const s of [-1,1])L.push(barra(en(s,i/2.5-1,.0),en(s,i/2.5-1,.93),[.006,.011],o))
 for(const u of [.03,.30,.56])for(const s of [-1,1]){L.push(barra(en(-1,s,u),en(1,s,u),[.007,.016],tinte),barra(en(s,-1,u),en(s,1,u),[.016,.007],tinte))}
 for(const s of [-1,1]){L.push(barra(en(-1.03,s*1.03,.95),en(1.03,s*1.03,.95),[.030,.020],tinte,.6),barra(en(s*1.03,-1.03,.95),en(s*1.03,1.03,.95),[.020,.030],tinte,.6))}
 for(let i=-3;i<=3;i++)L.push(color(new T.BoxGeometry(.022,.006,2*b).translate(i*.044,.003,0),i%2?o:tinte))
 return L
}
export function asaCesta(giro,largo=.205){
 const L=[],R=new T.Matrix4().makeRotationZ(giro).setPosition(0,H*.95,0),p=[]
 for(let i=0;i<=12;i++){const u=i/12*2-1,z=u*(B+.012),y=largo*(1-abs(u)**7);p.push(V(0,max(0,y),z))}
 for(const s of [-1,1])L.push(barra(V(0,0,s*(B+.012)),V(0,largo-.012,s*(B+.004)),[.012,.007],'#2b3338',.7))
 L.push(barra(V(0,largo,-B),V(0,largo,B),[.016,.014],'#2b3338',.7),color(new T.CapsuleGeometry(.0155,.105,3,10).rotateX(PI/2).translate(0,largo,0),'#23292d',.45))
 for(const g of L)g.applyMatrix4(R);return L
}
export const agarreCesta=(giro,largo=.205)=>V(-sin(giro)*largo,H*.95+cos(giro)*largo,0)
// La que se lleva en primera persona: el asa caída a la izquierda, para ver lo que hay dentro; colgada del brazo, de pie.
export function cestaDeMano(mate){
 const g=new T.Group();g.name='Cesta en la mano';g.visible=false;const GIRO=1.22,o=agarreCesta(GIRO);const mallas=TINTES.map((c,i)=>{const m=new T.Mesh(junta(cuerpoCesta(c)),mate);m.name='Cesta · '+i;m.position.copy(o).negate();m.visible=!i;m.frustumCulled=false;g.add(m);return m})
 const asa=new T.Mesh(junta(asaCesta(0).map(p=>p.translate(0,-H*.95,0))),mate);asa.name='Asa de la cesta';asa.position.set(-o.x,H*.95-o.y,0);asa.rotation.z=GIRO;asa.frustumCulled=false;g.add(asa)
 return {grupo:g,origen:o,alto:agarreCesta(0).sub(o),tinte(i){mallas.forEach((m,j)=>m.visible=i===j)},levanta(u){asa.rotation.z=GIRO*(1-u)}}
}
// ── El puesto: la pila de la entrada ──
const N=8,PASO=.052
export function crearCestas(S){
 const {tienda}=S,grupo=new T.Group();grupo.name='Pila de cestas';grupo.position.set(CESTAS.x,.13,CESTAS.z);tienda.add(grupo)
 const m=S.sitio.mate,geo=TINTES.map(c=>junta([...cuerpoCesta(c),...asaCesta(1.45)])),pila=Array.from({length:N},(_,i)=>{const q=new T.Mesh(geo[[0,1,0,2,0,1,0,2][i]],m);q.userData.c=[0,1,0,2,0,1,0,2][i];grupo.add(q);return q})
 let abierto=false,t=0,n=N,sube=new Muelle(0,17,.55),sigue=new Muelle(0,20,.4),tira=0,golpes=0,fase='',mano=null,v=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),e=new T.Euler(),listo=0,dura=2
 const reposa=()=>pila.forEach((q,i)=>{if(q.parent!==grupo)grupo.add(q);q.position.set(.006*(fijo(i)-.5),i*PASO,.006*(fijo(i,3)-.5));q.rotation.set(0,(i%2?PI:0)+.05*(fijo(i,7)-.5),0);q.scale.setScalar(1);q.visible=i<n})
 reposa()
 // Mientras nadie tira de ella, la pila es una sola pieza.
 const quieta=new T.Mesh(junta(pila.map(q=>{q.updateMatrix();return q.geometry.clone().applyMatrix4(q.matrix)})),m);quieta.name='Pila de cestas, quieta';quieta.position.copy(grupo.position);tienda.add(quieta)
 const arriba=()=>pila[n-1],segunda=()=>pila[n-2]
 function empieza(){abierto=true;t=0;n=N;fase='pila';golpes=0;tira=0;listo=0;dura=S.memo.cesta==null?2:entre(0,1)<.35?3:2;sube.pon(0);sigue.pon(0)
  // La de arriba no es siempre del mismo color; de vez en cuando asoma la amarilla, la buena.
  const c=S.memo.cesta==null?[0,1,2][Math.random()*3|0]:Math.random()<.2?3:[0,1,2][Math.random()*3|0];arriba().geometry=geo[c];arriba().userData.c=c;reposa();S.ui.titulo.textContent='Las cestas';S.ui.sumaTienda.textContent='';S.boton('cesta','Tirar');S.nota(null)}
 function tiron(){if(fase!=='pila'||S.desde<.2)return;golpes++;sube.v+=3.1;sigue.v+=golpes<dura?2.7:.5;S.suena('s:tira',{tono:.95+.08*golpes});S.golpe(.5);S.manos.empuja(S.manos.D,0,.8,0)
  if(golpes>=dura){fase='sale';listo=t;S.suena('s:suelta',{delay:.05});setTimeout(()=>abierto&&S.suena('s:asa'),260);const c=arriba().userData.c;S.memo.cesta=c;S.save();S.grito(c===3?'¡La amarilla!':'¡Clac!',c===3?'mio':'');if(c===3)S.suena('ding');setTimeout(()=>abierto&&S.grito(''),700)}
  else{S.suena('s:suelta',{delay:.24,vol:.75,tono:.86});setTimeout(()=>{if(abierto&&fase==='pila')S.motas(S.mundo(CESTAS.x,.62,CESTAS.z,V()),{n:5,color:'#e9e4d2',vel:.4,sube:.4,cae:1.2,tam:.012,alfa:.6,dur:.5})},220)}}
 return {conCesta:false,deLejos(d){grupo.visible=!d;quieta.visible=!!d},
  empieza,acaba(){abierto=false;fase='';mano=null;tira=0;n=N;reposa();pila[N-1].geometry=geo[0];pila[N-1].userData.c=0},
  principal:tiron,teclea(c){if(['Space','KeyE','Enter','ArrowUp','KeyW'].includes(c)){tiron();return true}},
  // Se tira hacia arriba con el dedo: cuanto más, más cuesta; pasado un punto, clac.
  pulsa(r){mano={y:r.y,ya:false};if(fase==='pila')S.suena('tap',{vol:.5})},mueve(r){if(!mano||mano.ya||fase!=='pila')return;tira=lim((r.y-mano.y)*1.6,0,.34);if(tira>.30){mano.ya=true;tira=0;tiron()}},suelta(r){if(mano&&!mano.ya){tiron()}mano=null;tira=0},
  avanza(dt){t+=dt;if(fase==='sale'&&t-listo>1.25)S.salir()},
  vista(o){const an=S.ancho;o.mira.set(CESTAS.x,.56+(fase==='sale'?.12:0),CESTAS.z);o.ojo.set(CESTAS.x-.52,1.42,CESTAS.z-(an?1.02:.82));o.fov=an?64:50;o.plano='cestas'},
  coloca(dt){
   const {D,I}=S.manos,k=grupo.children.length;sube.va(tira,dt);sigue.va(tira*(golpes<dura-1?.8:.4),dt)
   if(fase==='pila'){if(sube.x<0){sube.x=0;sube.v*=-.2}if(sigue.x<0){if(sigue.v<-.4)S.suena('s:suelta',{vol:.5});sigue.x=0;sigue.v*=-.2}
    const A=arriba(),B=segunda();A.position.y=(n-1)*PASO+min(.26,sube.x*.55);B.position.y=(n-2)*PASO+min(.22,sigue.x*.5);A.rotation.z=.10*sin(t*26)*min(1,sube.x*3);B.rotation.z=-A.rotation.z*.7;pila[n-3].position.y=(n-3)*PASO+max(0,sigue.x*.18)
    A.updateWorldMatrix(true,false);A.localToWorld(v.copy(agarreCesta(1.45)));const c=S.camera.matrixWorld.elements;v.x+=c[4]*.05+c[8]*.085;v.y+=c[5]*.05+c[9]*.085;v.z+=c[6]*.05+c[10]*.085;S.manos.lleva(D,v,-.45,.25,.1);D.agarra('barra',S.desde>.35?1:.3)
    S.manos.ante(I,-.30,-.46,-.62,.2,-.2,.1);I.agarra('tranquila')
   }else{
    // Sale: sube a la vista, se le da la vuelta para mirarla y baja a la otra mano.
    const A=pila[n-1],u=t-listo,a=suave(u/.34),z=suave((u-.72)/.42);if(A.parent!==S.scene)S.scene.attach(A)
    v.set(mez(.02,-.20,z),mez(-.13,-.52,z),-.74).applyMatrix4(S.camera.matrixWorld);A.position.lerp(v,1-exp(-(8+20*a)*dt));q0.setFromEuler(e.set(.42-.3*sin(u*4)*exp(-u*2),PI/2*0+u*1.1+.4,.12*sin(u*18)*exp(-u*4)));q1.copy(S.camera.quaternion).multiply(q0);A.quaternion.slerp(q1,1-exp(-9*dt))
    A.updateWorldMatrix(true,false);v.copy(A.position);const c=S.camera.matrixWorld.elements;S.manos.lleva(D,v.clone().add(P1.set(c[0]*.19+c[4]*.06+c[8]*.06,c[1]*.19+c[5]*.06+c[9]*.06,c[2]*.19+c[6]*.06+c[10]*.06)),.1,.5,0,PEGADA);D.agarra('borde',1);S.manos.lleva(I,v.clone().add(P1.set(-c[0]*.19+c[4]*.06+c[8]*.06,-c[1]*.19+c[5]*.06+c[9]*.06,-c[2]*.19+c[6]*.06+c[10]*.06)),.1,-.5,0,PEGADA);I.agarra('borde',1)
   }},
  rotula(){S.ui.sigueTienda.hidden=fase!=='pila'}
 }
}
const P1=V()
