// Los brazos de quien juega, vistos desde sus propios ojos: se recortan de su malla (con su piel, su reloj
// y su manga) y se atan a un esqueleto aparte. Van en el espacio de la cámara, para que no se queden atrás al moverla.
import * as T from 'three'
import {AGARRES} from '../figura.js'
import {alcanzar,torcion,Muelle} from '../miembros.js'
const {PI,sin,cos,min,max,abs,exp,hypot}=Math,sat=v=>v<0?0:v>1?1:v
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),base=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
const DEDOS=['indice','corazon','anular','menique'],ABANICO=[1,.25,-.45,-1.15]
const HUESOS=['hombro','brazo','codo','antebrazo','giroA','giroB','mano',...[...DEDOS,'pulgar'].flatMap(d=>[d+'1',d+'2'])]
const DED=[[-.066,.0305,.20,.047],[-.069,.0100,.05,.052],[-.067,-.0105,-.10,.047],[-.062,-.0295,-.26,.038]],PUL={o:[-.004,-.020,.030],d:[-.20,-.66,.72],l:.030}
// El brazo mide siempre lo mismo (un poco más que el del muñeco, que es cortito): B y A, del hombro al codo y del codo a la muñeca.
const B=.192*1.2,A=.145*1.2
export const ESCALA=1.44,LARGO=(A+B)*ESCALA*.985
// Dónde queda la yema (o el nudillo) respecto a la muñeca, medido sobre la malla: hacia el pulgar, arriba y adelante.
const YEMA={pinza:[.039,-.0567,.1065],dedo:[.0575,-.0074,.1651],nudillos:[.028,-.004,.104],palma:[.020,-.012,.090]}
// Cómo gira la mano que cuelga hasta el sistema de cada gesto (los de figura.js).
const GIROS={};for(const s of [-1,1])GIROS[s]={reposo:new T.Quaternion(),frente:base(V(0,s,0),V(0,0,-1),V(-s,0,0)),poste:base(V(1,0,0),V(0,0,-1),V(0,1,0)),cuenco:base(V(0,-s,0),V(0,0,-1),V(s,0,0)),plato:base(V(0,-s,0),V(s,0,0),V(0,0,1))}
// Los agarres de la casa y los que hacen falta aquí.
const G=(giro,d,p,a=0)=>({giro,d,p,a}),MIOS={...AGARRES,
 tranquila:G('frente',[.34,.40,.42,.50,.50,.56,.56,.60],[.55,.05,.12,.20],.02),
 garra:G('frente',[.34,.62,.36,.66,.40,.70,.46,.74],[1.0,.02,.05,.18],.10),
 ancha:G('frente',[.16,.36,.16,.38,.20,.42,.26,.46],[.85,-.12,-.02,.10],.20),
 dedo:G('frente',[.05,.10,1.30,1.45,1.42,1.5,1.45,1.5],[1.0,.40,.45,.60]),
 nudillos:G('frente',[1.35,1.45,1.38,1.48,1.42,1.5,1.46,1.5],[1.0,.42,.40,.62]),
 empuja:G('frente',[-.06,.06,-.08,.04,-.06,.06,-.02,.10],[.05,.10,.0,.02],.10),
 bandeja:G('cuenco',[.16,.24,.14,.22,.16,.26,.22,.30],[-.05,.20,.05,.08],.08),
 asa:G('poste',[1.10,1.20,1.12,1.22,1.14,1.24,1.18,1.28],[1.0,.10,.25,.40]),
 saluda:G('reposo',[-.04,.06,-.06,.04,-.04,.06,0,.08],[-.18,-.22,-.05,.02],.24)}
function recorta(malla,k){
 // Solo los triángulos que mandan los huesos del brazo de ese lado, con sus pesos rehechos.
 const g=malla.geometry,I=g.index.array,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,nombres=malla.userData.nombresHueso,de=new Map(),n0=si.count
 HUESOS.forEach((n,i)=>de.set(nombres.indexOf(n+k),i))
 const es=new Uint8Array(n0),ve=j=>{if(es[j])return es[j]===2;let s=0,h=0;for(let q=0;q<4;q++){const w=sw.getComponent(j,q),b=de.get(si.getComponent(j,q));if(b!=null){s+=w;if(!b)h+=w}}es[j]=s>.62&&h<.72?2:1;return es[j]===2}
 const a=max(0,g.drawRange.start),b=min(I.length,a+g.drawRange.count),nuevo=new Map(),idx=[]
 for(let t=a;t<b;t+=3)if(ve(I[t])&&ve(I[t+1])&&ve(I[t+2]))for(let q=0;q<3;q++){const j=I[t+q];if(!nuevo.has(j))nuevo.set(j,nuevo.size);idx.push(nuevo.get(j))}
 if(!idx.length)return null
 const o=new T.BufferGeometry(),n=nuevo.size
 for(const [c,at] of Object.entries(g.attributes)){
  if(c==='skinIndex'||c==='skinWeight')continue
  const l=at.itemSize,A=new at.array.constructor(n*l);for(const [j,i] of nuevo)for(let q=0;q<l;q++)A[i*l+q]=at.isInterleavedBufferAttribute?at.getComponent(j,q):at.array[j*l+q]
  o.setAttribute(c,new T.BufferAttribute(A,l,at.normalized))
 }
 const S=new Uint8Array(n*4),W=new Float32Array(n*4)
 for(const [j,i] of nuevo){let s=0;for(let q=0;q<4;q++){const b=de.get(si.getComponent(j,q)),w=b==null?0:sw.getComponent(j,q);S[i*4+q]=b??0;W[i*4+q]=w;s+=w}for(let q=0;q<4;q++)W[i*4+q]/=s||1}
 o.setAttribute('skinIndex',new T.Uint8BufferAttribute(S,4));o.setAttribute('skinWeight',new T.BufferAttribute(W,4));o.setIndex(idx);return o
}
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),v1=V(),v2=V(),v3=V(),CERO=V(),EJE_Y=V(0,1,0),EJE_X=V(1,0,0),MEDIA=new T.Quaternion().setFromAxisAngle(EJE_Y,PI),eu=new T.Euler(0,0,0,'YXZ')
const gira=(h,q,o)=>{h.quaternion.copy(q);h.position.copy(o).sub(v3.copy(o).applyQuaternion(q))}
class Brazo{
 constructor(s,padre){
  const k=this.k=s<0?'D':'I';this.s=s;this.raiz=new T.Group();this.raiz.scale.setScalar(ESCALA);padre.add(this.raiz)
  const H=this.H={},b=(n,p,x=0,y=0,z=0)=>{const o=new T.Bone();o.name='Brazo '+n+k;o.position.set(x,y,z);p.add(o);H[n]=o;return o},g=(p,y=0)=>{const o=new T.Group();o.position.y=y;p.add(o);return o}
  this.arriba=g(this.raiz);this.fore=g(this.arriba,-.192);this.wrist=g(this.fore,-.145)
  b('hombro',this.arriba);b('brazo',this.arriba);b('codo',this.arriba,0,-.192);b('antebrazo',this.fore);b('giroA',this.fore,0,-.145);b('giroB',this.fore,0,-.145);b('mano',this.wrist)
  for(const d of [...DEDOS,'pulgar']){b(d+'1',H.mano);b(d+'2',H[d+'1'])}
  this.f=DED.map(([y,z,a,l],i)=>({a:H[DEDOS[i]+'1'],b:H[DEDOS[i]+'2'],eje:V(0,-s*sin(a),-s*cos(a)),o:V(0,y,z),m:V(0,y-cos(a)*l*.5,z+sin(a)*l*.5)}))
  const h=hypot(...PUL.d),u=V(PUL.d[0]*s/h,PUL.d[1]/h,PUL.d[2]/h),o=V(PUL.o[0]*s,PUL.o[1],PUL.o[2])
  this.p={a:H.pulgar1,b:H.pulgar2,eje:u.clone().cross(V(-s*.80,-.30,-.52)).normalize(),o,m:o.clone().addScaledVector(u,PUL.l)}
  const L=MIOS.tranquila;this.val=Float32Array.from([...L.d,...L.p,0]);this.tipo='tranquila';this.cierra=1;this.giro=GIROS[s].frente.clone();this.tw=0
  // Dónde quiere estar la muñeca (en la cámara) y cómo va llegando.
  this.meta=V(-s*.34,-.62,-.42);this.pos=this.meta.clone();this.vel=V();this.rum=new T.Quaternion();this.rumMeta=new T.Quaternion();this.w=15;this.z=.80;this.alza=0;this.sube=0;this.mallas=[];this.dentro=0;this.quiere=0;this.tiembla=0;this.resto=V();this.presa=false;this.cuerpo=0;this.donde=V();this.cede=1;this.tope=1.05
 }
 viste(partes,inversas){
  for(const m of this.mallas){m.geometry.dispose();m.skeleton.dispose();m.removeFromParent()}this.mallas=[]
  for(const {geo,mat,inv,nombre} of partes){
   const m=new T.SkinnedMesh(geo,mat);m.name='Brazo · '+nombre+this.k;m.bind(new T.Skeleton(HUESOS.map(n=>this.H[n]),inv),new T.Matrix4());m.frustumCulled=false;m.receiveShadow=false;m.castShadow=false;m.renderOrder=21;this.raiz.parent.add(m);this.mallas.push(m)
  }
 }
 // Agarrada a algo que se mueve: va clavada a ello, y lo poco que le faltaba para llegar se va en un suspiro, sin saltos.
 clava(seco){if(!this.presa||seco){this.presa=true;this.resto.copy(this.pos).sub(this.meta);if(seco||this.resto.lengthSq()>.36||!this.raiz.visible){this.resto.set(0,0,0);this.rum.copy(this.rumMeta)}}this.pos.copy(this.meta);this.vel.set(0,0,0)}
 // `fuerza`: de abierta (0) a cerrada del todo (1). Con ella los dedos se paran en lo que cogen.
 agarra(tipo,fuerza=1){this.tipo=MIOS[tipo]?tipo:'tranquila';this.cierra=fuerza}
 mano(dt){
  const {s,H}=this,g=MIOS[this.tipo],A=MIOS.ancha,f=1-exp(-dt*21),c=this.cierra,toma=(q,i)=>i<8?q.d[i]:i<12?q.p[i-8]:q.a
  for(let i=0;i<13;i++){const v=toma(A,i)+(toma(g,i)-toma(A,i))*c;this.val[i]+=(v-this.val[i])*f}
  this.giro.slerp(GIROS[s][g.giro],1-exp(-dt*17));H.mano.quaternion.copy(this.giro)
  q2.copy(this.wrist.quaternion).multiply(this.giro);const t=torcion(q2);this.tw=t+2*PI*Math.round((this.tw-t)/(2*PI));if(abs(this.tw)>4)this.tw=t
  H.giroA.quaternion.setFromAxisAngle(EJE_Y,this.tw*.45);H.giroB.quaternion.setFromAxisAngle(EJE_Y,this.tw*.88)
  for(let i=0;i<4;i++){const d=this.f[i];q1.setFromAxisAngle(d.eje,this.val[i*2]);q1.premultiply(q2.setFromAxisAngle(EJE_X,-this.val[12]*ABANICO[i]));gira(d.a,q1,d.o);q1.setFromAxisAngle(d.eje,this.val[i*2+1]);gira(d.b,q1,d.m)}
  const [op,ci,f1,f2]=this.val.subarray(8,12)
  q1.setFromAxisAngle(EJE_Y,-s*op).multiply(q2.setFromAxisAngle(EJE_X,ci)).multiply(q3.setFromAxisAngle(this.p.eje,f1));gira(this.p.a,q1,this.p.o);q1.setFromAxisAngle(this.p.eje,f2);gira(this.p.b,q1,this.p.m)
 }
 avanza(dt,camera,t,quieto){
  // Muelle en el espacio de la cámara: llega, se pasa un pelo y se asienta.
  // Lo que aún queda lejos se apunta con la mano por delante, sin meter el brazo entre el género, hasta que el cuerpo la acerca.
  const n=max(1,Math.ceil(dt*90)),h=dt/n,corta=this.presa?1:min(1,.74/this.meta.length());for(let i=0;i<n;i++){v1.copy(this.meta).multiplyScalar(corta).sub(this.pos)
   // Primero sube y luego entra; al volver, primero sale y luego baja: así no atraviesa lo que hay delante.
   if(v1.z<0)v1.z*=1-.72*sat((v1.y-.05)/.22);else v1.y*=1-.6*sat((-v1.y-.05)/.2)*sat((v1.z-.05)/.2)
   v1.multiplyScalar(this.w*this.w).addScaledVector(this.vel,-2*this.z*this.w);this.vel.addScaledVector(v1,h);this.pos.addScaledVector(this.vel,h)}
  this.rum.slerp(this.rumMeta,1-exp(-dt*(this.presa?42:this.w*.95)));this.resto.multiplyScalar(exp(-dt*24))
  const {s,raiz}=this,mm=tan2(camera),p=v2.copy(this.pos).add(this.resto);if(!quieto)p.set(p.x+.0035*sin(t*1.1+s),p.y+.0045*sin(t*1.7),p.z);if(this.tiembla)p.x+=this.tiembla*sin(t*61),p.y+=this.tiembla*cos(t*53)
  // El hombro va siempre fuera de cuadro, por debajo, y lo más cerca de los ojos que deje el brazo sin estirarse: de ahí
  // para allá es el cuerpo el que se inclina (cuerpo.js). `alza`: para pasar por encima de un borde, con el codo en alto.
  const al=this.sube+=(this.alza-this.sube)*(1-exp(-dt*9)),x0=p.x*.52-s*.15,g=MARGEN-.03*al,y=p.y+g,n2=1+mm*mm,u=(-p.z-y*mm)/n2,l2=LARGO*LARGO-(p.x-x0)**2,q=l2-(y-p.z*mm)**2/n2;let hz=max(.08,q>0?u-Math.sqrt(q/n2):u)
  if(-mm*hz-g>p.y-.24)hz=max(.08,-p.z-Math.sqrt(max(0,l2-.0576)))
  raiz.position.set(x0,min(-mm*hz-g,p.y-.24),-hz);raiz.quaternion.copy(MEDIA)
  v1.copy(p).sub(raiz.position).divideScalar(ESCALA);v1.x=-v1.x;v1.z=-v1.z
  // Suelta, la mano espera a que el cuerpo llegue; solo lo que ya tiene cogido puede tirar un poco de ella.
  this.tope+=((this.presa?9:1.05)-this.tope)*(1-exp(-dt*(this.presa?4:30)));/* Y nunca más de un tercio: si el cuerpo aún no ha llegado, la mano va un instante por detrás. */const cede=this.cede=min(this.tope,1.34,max(1,v1.length()/((A+B)*.985)));this.fore.position.y=this.H.codo.position.y=-B*cede;this.wrist.position.y=this.H.giroA.position.y=this.H.giroB.position.y=-A*cede
  alcanzar(this.arriba.quaternion,this.fore.quaternion,CERO,v1,v3.set(s*(.55+.5*al),-.75+1.35*al,-.30),B*cede,A*cede,1)
  this.H.codo.quaternion.identity().slerp(this.fore.quaternion,.5)
  // La muñeca va donde mande el gesto, haga lo que haga el brazo.
  q1.copy(this.arriba.quaternion).multiply(this.fore.quaternion).invert();this.wrist.quaternion.copy(q1).multiply(this.rum);this.mano(dt)
 }
 // Un punto de la mano, en metros desde la muñeca y en los ejes del gesto, llevado al mundo.
 punto(x,y,z,v){return this.wrist.localToWorld(v.set(x,y,z).divideScalar(ESCALA))}
}
const tan2=c=>Math.tan(c.fov*PI/360)
export const MARGEN=.19
export function crearManos(scene,camera,figura){
 const grupo=new T.Group();grupo.name='Brazos en primera persona';grupo.visible=false;scene.add(grupo)
 const D=new Brazo(-1,grupo),I=new Brazo(1,grupo),L=[D,I];let clave='',t=0
 const nombres=figura.datos.huesos.map(h=>h[0])
 function viste(){
  const F=figura.mallas,propia=F.piel.parent?.children.find(m=>m.name==='Personaje propio'&&m.visible),origen=propia?[propia]:[F.piel,F.ropa],c=origen.map(m=>m.geometry.uuid+m.geometry.drawRange.start+m.geometry.drawRange.count).join()
  if(c===clave)return;clave=c
  for(const b of L)b.viste(origen.flatMap(m=>{m.userData.nombresHueso=nombres;const geo=recorta(m,b.k);return geo?[{geo,mat:m.material,nombre:m.name,inv:HUESOS.map(n=>m.skeleton.boneInverses[nombres.indexOf(n+b.k)].clone())}]:[]}))
 }
 return {grupo,D,I,viste,
  // Pone la muñeca en un punto del mundo. rx, ry, rz: la mano, respecto a la mirada (dedos arriba, a la izquierda, ladeo).
  // `cuerpo`: cuánto acompaña el cuerpo a esa mano (0, si lo que toca va pegado a ti).
  lleva(b,p,rx=0,ry=0,rz=0,op){b.cuerpo=op?.cuerpo??1;camera.worldToLocal(b.meta.copy(p));b.rumMeta.setFromEuler(eu.set(-rx,ry,-rz));op?.ya?b.clava(op.seco):b.presa=false},
  // Lo mismo, pero en el espacio de la cámara: x a la derecha, y arriba, z hacia delante en negativo.
  ante(b,x,y,z,rx=0,ry=0,rz=0,op){b.cuerpo=0;b.meta.set(x,y,z);b.rumMeta.setFromEuler(eu.set(-rx,ry,-rz));op?.ya?b.clava(op.seco):b.presa=false},
  // Lo que llega al punto es la yema, no la muñeca: para pellizcar, señalar o llamar con los nudillos.
  toca(b,p,rx=0,ry=0,rz=0,forma='pinza',fuerza=1,op){b.cuerpo=op?.cuerpo??1;const y=YEMA[forma]||YEMA.palma;b.agarra(forma==='palma'?'empuja':forma,fuerza);b.rumMeta.setFromEuler(eu.set(-rx,ry,-rz));v2.set(-y[0]*b.s,y[1],y[2]).applyQuaternion(b.rumMeta);camera.worldToLocal(b.meta.copy(p));b.meta.x+=v2.x;b.meta.y-=v2.y;b.meta.z+=v2.z;op?.ya?b.clava(op.seco):b.presa=false},
  empuja(b,x,y,z){b.vel.x+=x;b.vel.y+=y;b.vel.z+=z},
  avanza(dt,quieto){t+=dt;grupo.position.copy(camera.position);grupo.quaternion.copy(camera.quaternion);for(const b of L)if(b.raiz.visible){b.donde.copy(b.meta).applyMatrix4(camera.matrixWorld);b.avanza(dt,camera,t,quieto)}else b.cuerpo=0;grupo.updateMatrixWorld(true)},
  muestra(si){grupo.visible=si},
  suelta(){for(const b of L)b.viste([])}
 }
}
// Para lo que va pegado a ti (el asa de tu cesta, tu monedero): el cuerpo no tiene que moverse por ello.
export const PEGADA={cuerpo:0}
export {Muelle}
