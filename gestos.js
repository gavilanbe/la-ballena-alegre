// Lo que hace la gente con el cuerpo cuando no va a ningún sitio, cuando saluda y cuando habla.
// Cada gesto es una ficha suelta: cuánto dura, qué manos necesita y qué escribe en la partitura `c`.
// Para añadir uno basta con otra ficha aquí y su nombre en la lista de quien lo haga (porte.js).
import * as T from 'three'
import {soplo} from './miembros.js'
const {sin,cos,abs,min,max,exp,PI,floor}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),suave=v=>{const t=lim(v);return t*t*(3-2*t)},mez=(a,b,t)=>a+(b-a)*t
const sube=(t,a,b)=>suave((t-a)/(b-a)),tramo=(t,a,b,c,d)=>sube(t,a,b)*(1-sube(t,c,d))
const V=()=>new T.Vector3(),v1=V(),v2=V(),v3=V(),v4=V(),q1=new T.Quaternion(),q2=new T.Quaternion()

// ── La partitura: se borra en cada cuadro y la rellenan los gestos ──────────
// `rig` da las medidas de quien actúa y dónde quedaron su cabeza y su cadera.
const CERO=['tx','ty','tz','hx','hy','hz','baja','lado','fondo','cadera','sube','subeD','subeI','talones','salto','vuelta','trota','contenta','bosteza','ceja','arquea','sesga','tuerce','cierra','saca','aprieta','hincha','risa','tararea','jadea','bizca','bicho','flequillo','miraX','miraY','miraW','quietos']
export function crearPartitura(rig){
 const {limbs,hip,body,neck,head,medidas:m,grueso,caraX,L,goma=0,bulto=0}=rig,vestido=rig.mallas||(()=>[rig.malla])
 const mano=()=>({w:0,P:V(),F:V(),N:V(),polo:V(),agarre:0,abre:0,indice:0,pulgar:0,k:0,estira:0})
 const pie=()=>({w:0,x:0,y:0,z:0,gira:0,punta:0,dedos:0})
 const c={manos:[mano(),mano()],pies:[pie(),pie()],suceso:'',peso:1}
 const lado=s=>s<0?0:1
 function limpia(){for(const k of CERO)c[k]=0;c.suceso='';for(const o of c.manos){o.w=0;o.k=0;o.estira=0;o.agarre=o.abre=o.indice=o.pulgar=0}for(const o of c.pies)o.w=0}
 limpia()
 // La superficie del cuerpo, con la ropa puesta, a una altura y en un rumbo: se mide una vez.
 const pieles=new Map(),TRONCO=new Set(['pelvis','tórax','H cintura','H caderaD','H caderaI','muslo','H pelvis','H pecho','H musloD','H musloI'])
 function piel(y,ang){
  const clave=((y*200)|0)+':'+((ang*20)|0);let r=pieles.get(clave);if(r)return r
  const Y=y+.528,sx=sin(ang),cz=cos(ang);let R=0
  for(const malla of vestido()){
   const g=malla.geometry,P=g.attributes.position.array,B=g.attributes.skinIndex.array,h=malla.skeleton.bones,{start:de,count:cu}=g.drawRange,I=cu<1e9?g.index.array:null
   for(let j=I?de:0,n=I?de+cu:P.length/3;j<n;j++){const i=I?I[j]:j;if(abs(P[i*3+1]-Y)>.024)continue;const x=P[i*3],z=P[i*3+2];if(abs(x*cz-z*sx)>.042)continue;const d=x*sx+z*cz;if(d>R&&d<.34&&TRONCO.has(h[B[i*4]].name))R=d}
  }
  if(!R)R=.13;r={p:V().set(R*sx*m.ancho,y*m.tronco,R*cz*grueso),n:V().set(sx/m.ancho,.06,cz/grueso).normalize()};pieles.set(clave,r);return r
 }
 // Una mano ya colocada en el espacio del pecho. Si otra ficha escribió antes, se reparten el peso.
 function pon(s,w,P,F,N,polo,o={}){
  if(w<=.0005)return;const t=c.manos[lado(s)],k=t.w>0?w/(w+t.w):1
  if(k===1){t.P.copy(P);t.F.copy(F);t.N.copy(N);t.polo.copy(polo)}else{t.P.lerp(P,k);t.F.lerp(F,k);t.N.lerp(N,k);t.polo.lerp(polo,k)}
  for(const n of ['agarre','abre','indice','pulgar'])t[n]=mez(t[n],o[n]||0,k)
  t.w=min(1,t.w+w);t.k=max(t.k,o.arco||0);t.estira=max(t.estira,o.estira||0)
 }
 const POLO=[.55,-.75,-.45]
 const arr=(q,s,a)=>q.set(s*a[0],a[1],a[2])
 // En el aire. La muñeca va en largos de brazo desde el hombro; x crece hacia fuera.
 c.libre=(s,w,p,f,palma,polo=POLO,o)=>{const l=limbs[lado(s)];arr(v1,s,p).multiplyScalar(L).add(l.arm.position);pon(s,w,v1,arr(v2,s,f),arr(v3,s,palma),arr(v4,s,polo),o)}
 // Apoyada en el tronco: altura desde la cadera y rumbo desde el frente hacia su lado.
 c.tronco=(s,w,y,ang,f,polo=POLO,o={})=>{
  const {p,n}=piel(y,s*ang);v2.set(s*f[0],f[1],f[2]);v2.addScaledVector(n,-v2.dot(n)*(o.suelta??1)).normalize()
  v1.copy(p).addScaledVector(n,o.esp??.020).addScaledVector(v2,-.052);if(o.x)v1.x+=s*o.x;if(o.y)v1.y+=o.y;if(o.z)v1.z+=o.z
  v3.copy(n).negate();if(o.palma)arr(v3,s,o.palma);pon(s,w,v1,v2,v3,arr(v4,s,polo),o)
 }
 // Delante o detrás del cuerpo, a una distancia de la ropa. La muñeca va en las medidas del patrón.
 c.frente=(s,w,x,y,z,f,palma,polo=POLO,o)=>{const {p}=piel(y,z<0?PI:0);v1.set(s*x*m.ancho,y*m.tronco,p.z+z);pon(s,w,v1,arr(v2,s,f),arr(v3,s,palma),arr(v4,s,polo),o)}
 // En la cara o en el pelo, siguiendo a la cabeza.
 c.cabeza=(s,w,p,f,palma,polo=POLO,o={})=>{
  v2.set(s*f[0],f[1],f[2]).normalize();v3.set(s*palma[0],palma[1],palma[2]);const k=m.cabeza,g=bulto?1+bulto*suave((p[1]+.10)/.12)/Math.hypot(p[0],p[1],p[2]):1;v1.set(s*p[0]*k*caraX,p[1]*k,p[2]*k).multiplyScalar(g).addScaledVector(v2,-.050)
  q1.copy(neck.quaternion).multiply(head.quaternion);v1.applyQuaternion(q1).add(v4.copy(head.position).applyQuaternion(neck.quaternion)).add(neck.position);v2.applyQuaternion(q1);v3.applyQuaternion(q1)
  pon(s,w,v1,v2,v3,arr(v4,s,polo),goma&&!o.estira?{...o,estira:goma}:o)
 }
 // Respecto a la cadera: rodillas, pies.
 // En metros desde los pies: x hacia su izquierda, y desde el suelo, z hacia delante. Para agarrar cosas del mundo.
 c.enRaiz=(s,w,p,f,palma,polo=POLO,o)=>{
  const k=rig.malla?.scale?.y||1;q1.copy(hip.quaternion).multiply(body.quaternion).invert();q2.copy(hip.quaternion).invert()
  v1.set(p[0],p[1],p[2]).divideScalar(k).sub(hip.position).applyQuaternion(q2).sub(body.position);q2.copy(body.quaternion).invert();v1.applyQuaternion(q2)
  v2.set(f[0],f[1],f[2]).applyQuaternion(q1);v3.set(palma[0],palma[1],palma[2]).applyQuaternion(q1);v4.set(s*polo[0],polo[1],polo[2]).applyQuaternion(q1);pon(s,w,v1,v2,v3,v4,o)}
 c.bajo=(s,w,p,f,palma,polo=POLO,o)=>{q1.copy(body.quaternion).invert();v1.set(s*p[0],p[1],p[2]).applyQuaternion(q1);v2.set(s*f[0],f[1],f[2]).applyQuaternion(q1);v3.set(s*palma[0],palma[1],palma[2]).applyQuaternion(q1);pon(s,w,v1,v2,v3,arr(v4,s,polo),o)}
 c.pie=(s,w,o)=>{const t=c.pies[lado(s)];if(w<=t.w)return;t.w=w;t.x=o.x||0;t.y=o.y||0;t.z=o.z||0;t.gira=o.gira||0;t.punta=o.punta||0;t.dedos=o.dedos||0}
 c.mira=(x,y,w=1)=>{if(w>c.miraW){c.miraX=x;c.miraY=y;c.miraW=w}}
 c.limpia=limpia;c.piel=piel;c.desviste=()=>pieles.clear()
 return c
}

// ── Lo que pasa por la cara sin querer: dura un momento y no necesita manos ──
// arquea y sesga van con signo (hacia qué lado); tuerce baja las comisuras. Quien quiera las suyas, en `micro` de su porte.
export const MICRO={
 cejas:{dura:.55,hace(c,w){c.ceja+=1.15*w;c.sube+=.004*w}},
 media:{dura:1.9,hace(c,w,s){c.sesga+=s*1.0*w;c.contenta+=.45*w}},
 arquea:{dura:1.5,hace(c,w,s){c.arquea+=s*1.1*w;c.sesga-=s*.35*w;c.hz+=s*.030*w}},
 aprieta:{dura:.9,hace(c,w){c.aprieta+=.85*w;c.ceja+=.25*w}},
 infla:{dura:1.2,hace(c,w,s,t){c.hincha+=.62*w;c.aprieta+=.5*w;c.sesga+=.8*w*sin(t*9)}},
 entorna:{dura:1.3,hace(c,w){c.cierra+=.42*w;c.ceja-=.45*w}},
 mueca:{dura:1.0,hace(c,w,s){c.tuerce+=.75*w;c.sesga+=s*1.1*w;c.aprieta+=.35*w}},
 relame:{dura:.8,hace(c,w,s){c.saca+=.42*w;c.sesga+=s*.5*w}},
 suspiro:{dura:1.9,hace(c,w,s,t){c.sube+=.012*w*(t<.9?1:-.35);c.hincha+=t>.9?.34*w:0;c.cierra+=.35*w;c.hx+=t>.9?.03*w:-.02*w}},
 sonrie:{dura:2.2,hace(c,w){c.contenta+=1.1*w;c.cierra+=.20*w}},
 ladea:{dura:2.1,hace(c,w,s){c.hz+=s*.085*w;c.arquea+=s*.5*w;c.contenta+=.2*w}},
 fruncir:{dura:1.1,hace(c,w,s){c.ceja-=.9*w;c.tuerce+=.35*w;c.arquea+=s*.3*w}}
}

// ── Manos que descansan ─────────────────────────────────────────────────────
const enCadera=(c,s,w,puno=0)=>c.tronco(s,w,.052,1.42,[-.10,mez(-.38,-.85,puno),mez(.92,.45,puno)],[1,-.05,-.50],{agarre:mez(.12,.75,puno),arco:.05})
const colgada=(c,s,w)=>{}
export const GESTOS={
 jarras:{dura:[3.4,6.4],manos:2,entra:.44,sale:.36,hace(c,t,D,q){
  const w=c.peso;enCadera(c,-1,w,q.puno);enCadera(c,1,w,q.puno);c.tx-=.055*w;c.hx-=.03*w;c.sube+=.004*w;c.contenta+=.3*w;c.mira(.62*sin(t*.55+q.k),-.05,.7*w)}},
 jarra:{dura:[3.2,7],manos:1,entra:.44,sale:.36,hace(c,t,D,q){const w=c.peso;enCadera(c,q.s,w,q.puno);c.tz-=q.s*.05*w;c.lado-=q.s*.012*w}},
 cruza:{dura:[4,8],manos:2,entra:.52,sale:.40,nino:0,hace(c,t,D,q){
  const w=c.peso,a=q.s,g=.005*sin(t*1.9+q.k)
  c.frente(a,w,-.015,.225+g,.040,[-.94,.22,-.10],[.05,-.1,-1],[.62,-1,.42],{agarre:.35,arco:.05})
  c.frente(-a,w,.005,.190+g,.066,[-.95,.05,-.22],[.05,.2,-1],[.62,-1,.42],{agarre:.45,arco:.08})
  c.sube+=.010*w;c.tx-=.035*w;c.ty+=.04*w*soplo(t,q.k)}},
 atras:{dura:[4,8],manos:2,entra:.50,sale:.42,mochila:0,hace(c,t,D,q){
  const w=c.peso,a=q.s
  c.frente(a,w,.030,.035,-.030,[-.72,-.66,.10],[0,.1,-1],[1,-.1,-.75],{agarre:.35,arco:.03})
  c.frente(-a,w,.045,.012,-.052,[-.80,-.50,.10],[0,.2,-1],[1,-.1,-.75],{agarre:.55,arco:.05})
  c.sube-=.004*w;c.tx-=.030*w
  if(q.nino){const z=sin(t*2.1);c.talones+=.5*w*max(0,z);c.cadera+=.12*w*sin(t*1.6+q.k);c.ty+=.16*w*sin(t*1.6+q.k-.3);c.hz+=.06*w*sin(t*1.6+q.k-.5);c.contenta+=.35*w}
  else c.fondo+=.006*w*sin(t*1.1)}},
 delante:{dura:[4,8],manos:2,entra:.48,sale:.38,hace(c,t,D,q){
  const w=c.peso,a=q.s,g=.05*sin(t*1.3+q.k)
  c.frente(a,w,.050,.028,.052,[-.80,-.52,.12+g],[-.15,.1,-1],[.9,-.6,-.35],{agarre:.42,arco:.02})
  c.frente(-a,w,.052,.012,.034,[-.84,-.42,.05],[-.05,.25,-1],[.9,-.6,-.35],{agarre:.50,arco:.02})
  c.sube+=.002*w;c.hz+=.03*w*sin(t*.8+q.k)}},
 bolsillos:{dura:[4,8],manos:1,entra:.46,sale:.40,bolsillos:1,hace(c,t,D,q){for(const s of q.libres)c.tronco(s,c.peso,-.015,1.12,[-.05,-1,.16],[1,-.1,-.7],{esp:-.004,agarre:.45});c.sube+=.008*c.peso}},
 tirantes:{dura:[4,8],manos:2,entra:.40,sale:.36,mochila:1,hace(c,t,D,q){
  const w=c.peso;for(const s of [-1,1])c.tronco(s,w,.235+.006*sin(t*1.7+s),.62,[-.34,.92,.10],[.75,-1,-.10],{agarre:1,esp:.026,palma:[-.25,-.05,-1]})
  c.tx-=.02*w;c.hz+=.05*w*sin(t*1.2+q.k);c.contenta+=.25*w}},
 // ── Con la cara y la cabeza ──────────────────────────────────────────────
 rasca:{dura:[1.9,2.8],manos:1,anda:1,entra:.36,sale:.36,hace(c,t,D,q){
  const s=q.s,w=c.peso,r=sin(t*17)*tramo(t,.34,.48,D-.62,D-.40)*(.55+.45*sin(t*3.1))
  c.cabeza(s,w,[.262,-.02+.016*r,-.055-.008*r],[-.10,.94,-.30+.10*r],[-1,0,.15],[1,-.10,.30],{agarre:.30+.22*r,abre:.2})
  c[s<0?'subeD':'subeI']+=.024*w;c.hz+=-s*.13*w;c.hx+=.09*w;c.ceja+=.35*w;c.aprieta+=.5*w;c.mira(s*-.25,.22,w)}},
 piensa:{dura:[3,4.8],manos:1,entra:.42,sale:.36,hace(c,t,D,q){
  const s=q.s,w=c.peso,otra=q.libres.length>1
  c.cabeza(s,w,[.052,-.232,.165],[-.24,.93,.06],[-.10,.35,-1],[.30,-1,.35],{agarre:.62,indice:.7*sube(t,.5,.8)})
  if(otra)c.frente(-s,w,-.02,.135,.052,[-1,.05,-.10],[0,.9,-.5],[.8,-.8,.1],{agarre:.3})
  c.hx+=.05*w;c.hz+=s*.06*w;c.ceja+=.3*w;c.mira(-s*.42+.12*sin(t*1.4),-.24+.1*sin(t*.9),w*tramo(t,.4,.7,D-1.2,D-.7))}},
 barba:{dura:[2.8,4],manos:1,barba:1,entra:.42,sale:.36,hace(c,t,D,q){
  const s=q.s,w=c.peso,f=(t*.92)%1,b=f<.62?suave(f/.62):1-suave((f-.62)/.38),aire=f>.62?.022*sin(PI*(f-.62)/.38):0
  c.cabeza(s,w,[mez(.085,.010,b),mez(-.165,-.292,b),mez(.225,.205,b)+aire+.030],[-.42,mez(.88,.70,b),mez(-.10,.10,b)],[-.10,.30,-1],[.35,-1,.35],{agarre:mez(.35,.62,b)})
  c.hx-=.05*w;c.ceja+=.2*w;c.mira(.35*sin(t*.8+q.k),-.10,w*.8)}},
 bigote:{dura:[2.1,2.8],manos:1,entra:.40,sale:.34,hace(c,t,D,q){
  const s=q.s,w=c.peso,g=t*9,r=tramo(t,.4,.55,D-.5,D-.35)
  c.cabeza(s,w,[.070+.006*r*cos(g),-.100+.007*r*sin(g),.300],[-.55,.72,-.42],[-.20,-.1,-1],[.45,-1,.35],{agarre:.72,pulgar:.3})
  c.hx-=.06*w;c.hz+=s*.05*w;c.contenta+=.5*w;c.ceja+=.4*w}},
 gafas:{dura:[1.5,1.9],manos:1,anda:1,gafas:1,entra:.34,sale:.34,hace(c,t,D,q){
  const s=q.s,w=c.peso,k=tramo(t,.42,.58,.78,1.02)
  c.cabeza(s,w,[.150,-.028+.012*k,.272-.010*k],[-.40,.82,-.40],[-.30,-.1,-1],[.45,-1,.30],{agarre:.62,indice:1})
  c.hx+=-.06*k+.05*tramo(t,.1,.4,.45,.6);c.cierra+=.55*tramo(t,.46,.56,.62,.78);c.mira(0,.12,.6*w)}},
 visera:{dura:[2.8,4.4],manos:1,ala:0,nino:0,entra:.38,sale:.36,hace(c,t,D,q){
  const s=q.s,w=c.peso;c.cabeza(s,w,[.158,.040,.225],[-.66,.70,.28],[-.10,-.62,-.55],[1,-.25,.35],{agarre:.02,pulgar:.1})
  c[s<0?'subeD':'subeI']+=.030*w;c.tx+=.045*w;c.fondo+=.012*w;c.aprieta+=.3*w;c.cierra+=.28*w
  c.mira((.10*s+.44*sin((t-.4)*1.15))*sube(t,.4,.9),-.10,w)}},
 sudor:{dura:[2.3,2.9],manos:1,anda:1,entra:.34,sale:.30,hace(c,t,D,q){
  const s=q.s,w=c.peso,f=sube(t,.42,.98),sacude=tramo(t,1.20,1.34,D-.45,D-.2)
  c.cabeza(s,w*(1-sacude),[mez(.225,.110,f),mez(.02,.055,f),mez(.175,.262,f)],[-.62,.72,.16],[.12,.25,1],[1,-.35,.35],{agarre:.45})
  c.libre(s,w*sacude,[.34,-.62+.05*sin(t*26),.46],[.15,-.62+.35*sin(t*26),.75],[-1,-.2,0],undefined,{agarre:.05})
  c[s<0?'subeD':'subeI']+=.024*w*(1-sacude);c.cierra+=.7*tramo(t,.40,.56,.90,1.1);c.hx-=.05*w;c.hincha+=.7*tramo(t,1.15,1.3,1.6,1.9)}},
 abanica:{dura:[2.6,4.2],manos:1,anda:1,entra:.36,sale:.32,hace(c,t,D,q){
  const s=q.s,w=c.peso,r=sin(t*25)*sube(t,.3,.5)
  c.libre(s,w,[.05,.12+.012*r,.80],[-.42+.10*r,.86,-.12-.34*r],[-.35,-.05-.2*r,-1],[.8,-1,.1],{agarre:.02})
  c.hx-=.05*w;c.cierra+=.45*w*tramo(t,.8,1.3,D-1,D-.6);c.hincha+=.35*w*tramo(t,1.4,1.6,1.9,2.2);c.hz+=.05*w*sin(t*1.7)}},
 pelo:{dura:[2.2,2.8],manos:1,anda:1,melena:1,entra:.36,sale:.40,hace(c,t,D,q){
  const s=q.s,w=c.peso,f=sube(t,.42,1.15),b=sube(t,1.2,1.75)
  c.cabeza(s,w,[mez(.200,.285,f),mez(.0,-.03,f)-.13*b,mez(.205,-.045,f)+.02*b],[mez(-.45,-.12,f),mez(.86,.55,b),mez(-.20,-.70,f)*(1-.4*b)],[-1,0,mez(-.6,.15,f)],[.9,-.6,.30],{agarre:.18,abre:.3*(1-b)})
  c.hz+=-s*.10*w;c.hy+=-s*.14*w;c.contenta+=.45*w;c.cierra+=.30*tramo(t,.5,.9,1.3,1.7)}},
 bostezo:{dura:[2.4,2.9],manos:1,entra:.42,sale:.36,hace(c,t,D,q){
  const s=q.s,w=c.peso,b=tramo(t,.35,.95,1.6,2.1);c.cabeza(s,w,[.050,-.150,.318],[-.58,.80,-.05],[-.05,0,-1],[.5,-1,.30],{agarre:.10})
  c.bosteza+=b;c.tx-=.05*b;c.sube+=.014*b;c.hx-=.10*b}},
 // ── Con todo el cuerpo ───────────────────────────────────────────────────
 estira:{dura:[3.6,4.3],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const pre=tramo(t,0,.26,.30,.62),e=tramo(t,.36,1.05,D-1.25,D-.55),cae=tramo(t,D-.95,D-.62,D-.50,D-.05),g=sin(t*2.3)
  for(const s of [-1,1]){c.libre(s,e,[.52-.10*s*g,1.10,-.06],[-.30,.92,-.06],[-.2,-.1,.95],[1,.2,-.4],{agarre:.8,arco:.10,estira:.26});c.libre(s,.55*pre*(1-e),[.12,-.55,.62],[-.2,.1,.9],[-1,0,0],undefined,{agarre:.7})}
  c.baja+=.030*pre-.016*e+.022*cae;c.talones+=.75*e;c.tx+=.10*pre-.17*e+.08*cae;c.tz+=.07*e*g;c.sube+=.040*e-.008*cae;c.hx-=.16*e;c.bosteza+=.95*tramo(t,.55,1.1,1.9,2.5);c.contenta+=.5*cae}},
 puntillas:{dura:[2.4,3.4],manos:0,entra:.30,sale:.30,hace(c,t,D,q){
  const e=tramo(t,.30,.62,D-.75,D-.45),pre=tramo(t,.05,.26,.28,.46),x=sin(t*2.4)*e
  c.baja+=.020*pre-.010*e+.016*tramo(t,D-.5,D-.36,D-.3,D-.05);c.talones+=.95*e;c.fondo+=.014*e;c.lado+=.012*x;c.tz-=.04*x;c.hx-=.10*e;c.sube+=.012*e
  c.mira(.55*sin((t-.5)*1.7),-.16,e);c.ceja+=.5*e
  for(const s of q.libres)c.libre(s,.75*e,[.42,-.80+.05*sin(t*9+s),.05],[.62,-.55,.25],[0,-1,0],[.4,.2,-1],{agarre:.02})}},
 botes:{dura:[1.9,2.7],manos:0,entra:.2,sale:.25,hace(c,t,D,q){
  const T0=.46,n=t/T0,f=n%1,w=c.peso*(n<floor(D/T0)?1:0),aire=f>.30?sin(PI*(f-.30)/.70):0,aplasta=f<.30?sin(PI*f/.30):0
  c.salto+=.085*aire*w;c.baja+=.040*aplasta*w;c.talones+=.7*aire*w;c.tx+=.06*aplasta*w-.03*aire*w;c.contenta+=.8*w;c.ceja+=.4*aire*w
  for(const s of q.libres)c.libre(s,.9*w,[.45+.10*aire,-.62+.62*aire-.12*aplasta,.35],[.45,-.10+.75*aire,.60],[-.3,-.9,0],[.6,-.2,-1],{agarre:.25})}},
 gira:{dura:[2.0,2.0],manos:0,entra:.12,sale:.12,hace(c,t,D,q){
  const pre=tramo(t,.02,.30,.32,.48),g=sube(t,.36,1.12),v=tramo(t,.34,.48,.98,1.16),fin=tramo(t,1.02,1.16,1.2,1.62),s=q.k%2<1?1:-1
  c.ty-=s*.42*pre;c.cadera-=s*.20*pre;c.vuelta=t<1.12?s*2*PI*g:0;c.ty+=s*.22*exp(-max(0,t-1.12)*5)*(t>1.12?sin((t-1.12)*13):0);c.salto+=.030*sin(PI*lim((t-.40)/.66))**2;c.baja+=.034*pre+.030*fin;c.talones+=.6*v;c.contenta+=.9;c.tz+=s*.07*v
  for(const z of [-1,1])c.libre(z,max(.8*pre,v)*(q.libres.includes(z)?1:0),[.78,-.38-.14*pre,.10-.3*z*s*pre],[.90,-.25,0],[0,-1,0],[.2,-.1,-1],{agarre:.02})}},
 tararea:{dura:[3.4,5.6],manos:0,anda:1,entra:.4,sale:.4,hace(c,t,D,q){
  const w=c.peso,f=t*2*PI/.56,b=.5-.5*cos(f),m=sin(f/2);c.tararea+=w;c.hx+=.055*w*b;c.hz+=.07*w*m;c.tz+=.025*w*m;c.lado+=.008*w*m;c.subeD+=.008*w*max(0,m);c.subeI+=.008*w*max(0,-m);c.contenta+=.5*w
  if(!q.anda)c.pie(q.s,w,{x:.018,z:.055,gira:.22,punta:0,dedos:-.42*(1-b),y:0})}},
 piedra:{dura:[2.0,2.4],manos:0,entra:.2,sale:.2,hace(c,t,D,q){
  const s=q.s,at=tramo(t,.42,.66,.70,.80),ad=tramo(t,.70,.80,.94,1.34),w=max(tramo(t,.36,.54,1.0,1.42),0)
  c.pie(s,w,{x:-.010,z:-.115*at+.205*ad,y:.050*at+.045*ad,punta:.55*at-.20*ad,gira:.12});c.lado-=s*.034*w;c.tx+=.08*tramo(t,.05,.30,.70,.95)-.05*ad;c.ty+=s*(.18*at-.22*ad);c.baja+=.012*w
  c.mira(.05,mez(.52,.10,sube(t,.80,1.15)),tramo(t,.02,.22,D-.5,D-.2));if(t>.76&&t<.80)c.suceso='piedra'
  for(const z of q.libres)c.libre(z,.55*w,[.40,-.80,z===s?.30*ad-.25*at:.30*at-.25*ad],[.35,-.85,.2],[-1,0,0],undefined,{agarre:.2})}},
 chancla:{dura:[2.4,2.9],manos:0,sandalia:1,entra:.3,sale:.3,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.10,.46,D-.62,D-.25),r=sin(t*31)*tramo(t,.5,.6,D-.9,D-.7)
  c.pie(s,w,{x:.035+.012*r,z:.090,y:.100,punta:.34,gira:.20+.30*r});c.lado-=s*.046*w;c.tz+=s*.09*w;c.baja+=.006*w;c.mira(s*.25,.55,w)
  for(const z of q.libres)c.libre(z,.8*w,[.62+.04*sin(t*7+z),-.55,.12],[.75,-.45,.1],[0,-1,0],[.2,-.2,-1],{agarre:.05})}},
 trota:{dura:[3,5.4],manos:0,entra:.35,sale:.35,hace(c,t,D,q){const w=c.peso;c.trota=max(c.trota,w);c.mira(.45*sin(t*.9),0,.6*w)}},
 cuadriceps:{dura:[3.4,4.4],manos:1,entra:.4,sale:.4,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.12,.62,D-.72,D-.22),e=.010*sin(t*3.1)+.006*sin(t*7.3)
  c.pie(s,w,{x:.012+e,z:-.185,y:.265,punta:1.72,gira:0});c.bajo(s,w,[.115,-.155,-.225],[-.15,-.72,-.55],[-.3,.5,.8],[.6,.1,-1],{agarre:.95});c.lado-=s*.044*w-e;c.tz+=s*.06*w+e*2;c.tx+=.05*w
  if(q.libres.includes(-s))c.libre(-s,.8*w,[.86,-.22+.05*sin(t*3.1),.18],[.9,-.1,.15],[0,-1,0],[.2,-.3,-1],{agarre:.05});c.aprieta+=.3*w}},
 cuello:{dura:[2.6,3.4],manos:0,entra:.3,sale:.3,hace(c,t,D,q){
  const w=c.peso,a=PI*2*suave((t-.3)/(D-.6))*(q.k%2<1?1:-1);c.hx+=.20*w*(1-cos(a))*.5+.03*w;c.hz+=.24*w*sin(a);c.cierra+=.8*w*tramo(t,.4,.8,D-.9,D-.5)
  c.subeD+=.018*w*sin(a+.4);c.subeI-=.018*w*sin(a+.4);c.tz-=.04*w*sin(a)}},
 hombros:{dura:[3.3,3.9],manos:2,entra:.3,sale:.3,hace(c,t,D,q){
  const w=c.peso,f=t*2*PI/1.45,b=.5+.5*cos(f)
  for(const s of [-1,1])c.libre(s,w,[mez(-.42,.93,b),mez(-.10,.02,b)+.04*s,mez(.72,-.10,b)],[mez(-1,.95,b),.05,mez(.25,-.05,b)],[mez(0,-.2,b),mez(-.4,-.3,b),mez(-1,.9,b)],[.3,-.6,mez(.5,-1,b)],{agarre:.12})
  c.tx+=w*mez(.07,-.09,b);c.sube+=.008*w;c.hx-=.05*w*b}},
 reloj:{dura:[2.0,2.7],manos:1,anda:1,entra:.36,sale:.34,hace(c,t,D,q){
  const s=q.s,w=c.peso;c.frente(s,w,.040,.225,.092,[-.95,.16,.20],[0,-.95,-.30],[1,-.65,.05],{agarre:.45})
  c.mira(s*.10,.56,w*tramo(t,.18,.40,D-.62,D-.30));c.ceja+=.5*tramo(t,.9,1.05,1.3,1.6);c.hz+=s*.05*w}},
 mosquito:{dura:[4.3,4.6],manos:1,entra:.05,sale:.3,hace(c,t,D,q){
  const s=q.s,p=tramo(t,1.62,1.74,2.02,2.14),ensena=tramo(t,2.16,2.42,3.05,3.3),frota=tramo(t,3.2,3.45,D-.4,D-.05)
  c.cabeza(s,max(p,frota),[.190+.05*(1-sube(t,1.60,1.72)),-.205+.014*frota*sin(t*15),.030],[-.20,.92,-.25],[-1,.05,0],[.9,-.7,.35],{agarre:.10})
  c.libre(s,ensena,[-.12,-.18,.78],[-.25,.45,.62],[-.1,.45,-.9],[.7,-1,0],{agarre:.02})
  const m=1-sube(t,1.5,1.62);c.mira(m*(.62*sin(t*5.1)+.25*sin(t*9.3)),m*(-.22+.22*sin(t*7.7)),tramo(t,.02,.14,1.60,1.72));if(ensena>.3)c.mira(s*.12,.44,ensena)
  c.hz+=s*.16*p+s*.07*frota;c.tz+=s*.05*p;c.ceja+=.8*m*tramo(t,.05,.2,1.5,1.6)-.5*ensena;c.cierra+=p;c.baja+=.012*tramo(t,1.66,1.74,1.78,1.98);if(t>1.70&&t<1.745)c.suceso='palmada'}},
 senala:{dura:[2.5,3.3],manos:1,entra:.12,sale:.34,hace(c,t,D,q){
  const s=q.s,pre=tramo(t,0,.16,.18,.34),w=tramo(t,.20,.46,D-.7,D-.35),b=.02*sin((t-.5)*11)*exp(-(t-.5)*2.4)
  c.libre(s,w,[.42,.16+b,.80],[.44,.12,.86],[-.55,-.8,.2],[.6,-1,-.1],{agarre:1,indice:1});c.libre(s,.6*pre*(1-w),[.10,-.35,.35],[-.1,.5,.8],[-1,0,0],undefined,{agarre:1,indice:1})
  c.mira(s*.50,-.05,w*(1-.0*t));c.ty+=s*.12*w-s*.06*pre;c.tx+=.05*w;c.ceja+=.7*w;c.fondo+=.012*w}},
 cuenta:{dura:[3.4,4.6],manos:2,entra:.36,sale:.36,hace(c,t,D,q){
  const s=q.s,w=c.peso,f=(t*1.55)%1,n=floor(t*1.55)%4,to=1-tramo(f,.10,.34,.62,.90)
  c.libre(-s,w,[-.18,-.20,.66],[-.15,.92,.10],[-.2,.1,-1],[.7,-1,0],{agarre:.02})
  c.libre(s,w,[-.40+.045*n,-.16+.030*n+.05*(1-to),.70+.06*(1-to)],[-.70,.55,.25],[-.5,-.3,-.8],[.8,-1,0],{agarre:1,indice:1})
  c.mira(-s*.05,.40,w*(1-.8*(sin(t*1.9)>.72?1:0)));c.tararea+=.35*w*to;c.hx+=.03*w*to}},
 manos:{dura:[2.2,3.2],manos:2,entra:.36,sale:.34,hace(c,t,D,q){
  const w=c.peso,r=sin(t*15)*sube(t,.35,.55);for(const s of [-1,1])c.frente(s,w,.030,.165+.010*s*r,.085+.012*s*r,[-.32,.62,.62+.10*s*r],[-1,0,0],[.9,-.8,-.1],{agarre:.02})
  c.sube+=.014*w;c.contenta+=.6*w;c.tx+=.03*w}},
 barriga:{dura:[2.3,3.2],manos:1,entra:.38,sale:.34,hace(c,t,D,q){
  const s=q.s,w=c.peso,g=t*5.2,k=tramo(t,.4,.6,D-.7,D-.5);c.tronco(s,w,.105+.018*k*sin(g),.18+.16*k*cos(g),[-.92,.12,.1],[.9,-.7,.05],{agarre:.10,esp:.022})
  c.tx-=.07*w;c.contenta+=.8*w;c.hx+=.03*w;c.baja-=.002*w}},
 risa:{dura:[2.4,3.2],manos:1,entra:.24,sale:.4,hace(c,t,D,q){
  const s=q.s,w=c.peso,r=abs(sin(t*11.5))*tramo(t,.15,.4,D-.9,D-.3);c.tronco(s,w,.10,.20,[-.92,.05,.1],[.9,-.7,.05],{agarre:.15})
  c.risa+=w;c.tx+=mez(-.10,.10,.5+.5*sin(t*1.7))*w-.03*r;c.sube+=.020*r;c.baja+=.010*r;c.hx-=.07*w;c.cierra+=.6*w}},
 suspira:{dura:[2.8,3.4],manos:0,entra:.3,sale:.3,hace(c,t,D,q){
  const i=tramo(t,.15,1.05,1.25,1.75),o=tramo(t,1.3,1.8,2.2,2.9);c.sube+=.026*i-.010*o;c.tx-=.055*i;c.tx+=.04*o;c.hx-=.09*i;c.hincha+=.35*o;c.contenta+=.45*o;c.cierra+=.75*tramo(t,.4,.8,1.7,2.2);c.mira(.3*sin(q.k),-.18,.6*max(i,o))}},
 mochila:{dura:[2.4,3],manos:2,mochila:1,entra:.36,sale:.36,hace(c,t,D,q){
  GESTOS.tirantes.hace(c,t,D,q);const a=tramo(t,.62,.78,.80,.90),b=tramo(t,.80,.90,.94,1.06),d=tramo(t,1.0,1.10,1.14,1.42);c.baja+=.036*a-.010*b+.026*d;c.salto+=.030*b;c.talones+=.7*b;c.sube+=.018*b}},
 // ── Juegos de quien se aburre un momento ─────────────────────────────────
 // Los brazos de atrás adelante: palmada delante, palmada detrás.
 palmas:{dura:[3.7,3.7],manos:2,mochila:0,entra:.22,sale:.30,hace(c,t,D,q){
  const T0=.86,n=lim((t-.18)/T0,0,4),f=n%1,w=c.peso,a=-cos(2*PI*f),d=mez(-1.02,1.42,.5+.5*a),junta=abs(a)**5,ab=.30*(1-junta)+(a>0?.035:.075)
  for(const s of [-1,1])c.libre(s,w,[-.50*junta+ab*1.4,-cos(d)*.96,sin(d)*.96],[a>0?-.20*junta:-.12*junta,-cos(d),sin(d)],[-1,0,0],[1,-.4,-.5],{agarre:.02,estira:.10})
  c.tx+=w*(-.10*a+.03);c.baja+=.026*w*(1-abs(a));c.talones+=.45*w*max(0,a);c.fondo-=.014*w*a;c.hx+=.05*w*a;c.contenta+=.7*w;c.cadera+=.05*w*sin(PI*n);c.ceja+=.3*w*max(0,a)
  if(n<4&&f>.46&&f<.54)c.suceso='palmada'}},
 // A la pata coja, y al final se le va el equilibrio.
 coja:{dura:[3.5,3.5],manos:0,entra:.2,sale:.25,hace(c,t,D,q){
  const s=q.s,T0=.44,n=(t-.36)/T0,f=((n%1)+1)%1,dentro=n>0&&n<4?1:0,w=tramo(t,.06,.34,2.52,2.74),aire=dentro&&f>.26?sin(PI*(f-.26)/.74):0,ap=dentro&&f<.26?sin(PI*f/.26):0,pierde=tramo(t,2.06,2.2,2.46,2.72),m=sin(t*19)
  c.pie(s,w,{x:-.006,z:-.150+.02*aire,y:.175+.02*aire,punta:1.25,gira:.06});c.salto+=.070*aire;c.baja+=.036*ap+.014*w+.030*tramo(t,2.70,2.80,2.86,3.1);c.lado-=s*.050*w;c.tz+=s*(.10+.05*m*pierde)*w-s*.12*pierde
  c.tx+=.05*w+.05*ap;c.hz-=s*.06*w;c.contenta+=.8*c.peso;c.ceja+=.4*aire+.9*pierde;c.saca+=.8*w*(1-pierde)
  for(const z of q.libres)c.libre(z,.92*c.peso*max(w,.3),[.80,-.22+.26*aire+.24*m*z*pierde,.10],[.90,.05+.35*aire,.05],[0,-1,0],[.2,-.3,-1],{agarre:.03,abre:.4})}},
 // Toques con la puntera por detrás, mirando el pie.
 puntera:{dura:[2.7,2.7],manos:0,entra:.2,sale:.25,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.10,.44,2.14,2.52);let g=0;for(const a of [.74,1.08,1.42])g=max(g,tramo(t,a-.16,a-.03,a,a+.06))
  c.pie(s,w,{x:.012,z:-.150,y:.012+.046*g,punta:.80+.10*g,gira:.02});c.lado-=s*.040*w;c.tz+=s*.05*w;c.baja+=.008*w;c.mira(s*.42,.24,tramo(t,.30,.66,1.5,1.95));c.contenta+=.3*w}},
 // El flequillo a su sitio, o el ala del sombrero: personaje.js sabe qué lleva puesto.
 flequillo:{dura:[1.93,1.93],manos:1,entra:.2,sale:.2,hace(c,t){c.flequillo=tramo(t,0,.61,1.32,1.93)}},
 // Le pica la pantorrilla: se rasca con el empeine del otro pie.
 pica:{dura:[2.6,3.1],manos:0,entra:.2,sale:.25,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.10,.46,D-.56,D-.22),k=sin(t*15.5)*tramo(t,.5,.62,D-.86,D-.66);c.pie(s,w,{x:-.150,z:-.092,y:.150+.030*k,punta:.95,gira:-.55});c.lado-=s*.052*w;c.tz+=s*.09*w;c.tx+=.05*w;c.aprieta+=.7*w;c.cierra+=.35*w*tramo(t,.6,.9,D-1,D-.7);c.contenta+=.5*tramo(t,D-.8,D-.5,D-.1,D)
  c.hz-=s*.08*w;c.mira(-s*.34,.46,tramo(t,.06,.3,.9,1.3));for(const z of q.libres)c.libre(z,.8*w,[.64+.03*sin(t*6+z),-.55+.03*k,.05],[.75,-.5,.05],[0,-1,0],[.2,-.2,-1],{agarre:.06})}},
 // Una rodilla al suelo y la lazada: dos orejas, el cruce y el tirón.
 cordon:{dura:[4.7,4.7],manos:2,cordones:1,entra:.05,sale:.05,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.10,.62,D-.72,D-.18),a=tramo(t,.62,.86,D-1.0,D-.62),g=(t-.9)*7.6,l=tramo(t,.9,1.1,2.55,2.7),tira=tramo(t,2.72,2.86,3.0,3.2),palmea=tramo(t,3.22,3.32,3.44,3.6)
  c.baja+=.262*w;c.fondo-=.045*w;c.tx+=.62*w-.06*tira;c.ty+=s*.12*w;c.pie(s,w,{x:.030,z:.150,y:0,punta:0,gira:.16});c.pie(-s,w,{x:.012,z:-.150,y:.012,punta:1.02,gira:.05})
  for(const z of [-1,1]){const m=z===s?1:-1,x=.098*s*z+z*0;c.bajo(z,max(a,.6*w),[s*z*.118+.026+.018*l*cos(g+m*1.6)+.075*tira,-.142+.026*l*sin(g+m*1.6)+.030*tira-.014*palmea,.205+.012*l*sin(g*.5)],[-.42,-.72,.42],[-.8,-.1,-.5],[1,.1,-.6],{agarre:.62,pulgar:.2,estira:.12})}
  c.mira(s*.14,.34,w);c.saca+=.9*l;c.hx+=.10*tira+.05*w*sin(t*2.1);c.hz+=s*.07*w;c.contenta+=.7*tramo(t,3.0,3.3,D-.5,D);c.sube+=.012*w}},
 // Sin aliento después de una carrera larga: manos en las rodillas, tres bocanadas y arriba.
 resopla:{dura:[4.1,4.1],manos:2,entra:.05,sale:.05,hace(c,t,D,q){
  const w=tramo(t,.04,.40,2.76,3.20),f=(t-.2)*2*PI/.84,b=.5-.5*cos(f),frente=tramo(t,2.90,3.18,3.62,3.95),s=q.s,x=sube(t,3.14,3.58)
  for(const z of [-1,1])c.bajo(z,w*(z===s?1-frente:1),[.128,-.158,.128],[-.12,-.62,.72],[-.25,-.85,-.45],[1,-.1,-.6],{agarre:.18,abre:.3})
  c.cabeza(s,frente,[mez(.215,.105,x),mez(.02,.055,x),mez(.180,.262,x)],[-.62,.72,.16],[.12,.25,1],[1,-.35,.35],{agarre:.45,estira:.2})
  c.baja+=(.052+.010*b)*w;c.fondo-=.030*w;c.tx+=(.50-.07*b)*w-.05*frente;c.hx-=.06*w*b-.10*w;c.sube+=.020*w*b;c.jadea+=max(w,.35*tramo(t,2.7,2.9,3.2,3.6));c.cierra+=.55*w*tramo(t,.3,.7,1.5,2.0)+.6*tramo(t,3.1,3.25,3.5,3.7);c.contenta+=.8*tramo(t,3.3,3.6,D-.2,D);c.mira(0,.30,.7*w)}},
 // Se sienta en el suelo abrazada a las rodillas y mira lo que haya.
 sienta:{dura:[17,24],manos:2,mucho:1,entra:.10,sale:.10,hace(c,t,D,q){
  const w=tramo(t,.06,.80,D-.90,D-.10),cae=sin(PI*lim((t-.10)/.72))*(t<.9?1:0),m=soplo(t*.7,q.k),k=sin(t*2*PI/1.12),tap=lim(sin(t*.52+q.k)*3-1.2)
  c.baja+=.372*w;c.fondo-=.085*w;c.tx+=.16*w+.30*cae+.05*m*w;c.tz+=.030*w*soplo(t*.5,q.k+3);c.hz+=.05*w*soplo(t*.6,q.k)
  for(const s of [-1,1]){c.pie(s,w,{x:-.030,z:.205,y:0,punta:-.06*tap*(s===q.s?max(0,k):0),gira:-.04,dedos:s===q.s?-.5*tap*max(0,k):0});c.bajo(s,w,[-.012+.03*(s===q.s?1:0),.052+.018*(s===q.s?1:0),.268],[-.92,-.05,.10],[-.1,.05,-1],[.8,-.6,.2],{agarre:.36,estira:.22})}
  c.contenta+=.35*w;c.tararea+=.5*w*tap;c.mira(.62*sin(t*.42+q.k),-.10+.16*sin(t*.31),.75*w)}},
 // Una mariposa: la sigue con la vista, se le posa en la nariz y no se atreve ni a respirar.
 mariposa:{dura:[8.2,8.2],manos:0,bicho:1,entra:.1,sale:.3,hace(c,t,D,q){
  const nariz=tramo(t,2.62,2.86,5.42,5.60),s=q.s,ira=sube(t,5.42,7.7);c.bicho=max(.0001,t/D)
  c.sube+=.022*nariz;c.hincha+=.30*tramo(t,2.8,3.1,4.0,4.4);c.bizca+=tramo(t,2.74,2.96,5.36,5.50);c.ceja+=.7*tramo(t,.2,.5,2.4,2.7)+1.0*nariz;c.contenta+=.9*tramo(t,3.7,4.3,D-.5,D)+.3*tramo(t,.4,.8,2.4,2.8);c.tx+=.03*nariz-.05*tramo(t,5.6,6.1,7.2,7.8);c.talones+=.45*tramo(t,5.75,6.15,6.9,7.4)
  for(const z of q.libres)c.libre(z,.85*nariz+.0,[.52,-.66+.02*sin(t*3+z),.22],[.80,-.30,.35],[-.1,-1,0],[.2,-.3,-1],{agarre:.02,abre:.5})
  if(q.libres.includes(-s))c.libre(-s,tramo(t,6.05,6.40,7.1,7.6),[.40,.16,.50],[-.05+.25*sin(t*13),.98,.05],[0,.05,1],[.7,-1,0],{agarre:.10,abre:.2})}},
 // ── De probador: enseñar lo que se lleva puesto ──────────────────────────
 // Bola en los dos brazos, y aprieta dos veces.
 fuerza:{dura:[2.7,3.2],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const pre=tramo(t,0,.14,.16,.32),w=tramo(t,.14,.40,D-.42,D-.08),a=tramo(t,.52,.66,.86,1.06)+tramo(t,1.22,1.36,1.70,1.95),s=q.s,m=.012*sin(t*47)*a
  for(const z of [-1,1])c.libre(z,w,[.66-.10*a+m,.50+.10*a,.10],[-.42-.25*a,.90,.02],[-.75,-.30,-.35],[1,-.05,-.10],{agarre:1,arco:.05,estira:.06})
  c.baja+=.030*pre+.014*a;c.sube+=.018*w+.014*a;c.tx-=.075*w;c.tz+=s*.05*w*(a>.02?1:.4);c.hz-=s*.08*w;c.hincha+=.55*a;c.aprieta+=.5*a;c.ceja-=.30*a;c.contenta+=.7*w*(1-a);c.talones+=.25*pre;c.mira(s*.40,-.04,.55*w*tramo(t,.4,.6,1.0,1.3))}},
 // Los dos índices en los mofletes.
 mofletes:{dura:[2.3,2.7],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const w=tramo(t,.04,.34,D-.40,D-.08),g=sin((t-.3)*5.2)*tramo(t,.4,.7,D-.7,D-.4),pon=tramo(t,.34,.42,.46,.60)
  for(const s of [-1,1])c.cabeza(s,w,[.152,-.082-.004*pon,.232-.012*pon],[-.66,.48,-.34],[-.35,-.45,-.7],[1,-.45,.20],{agarre:1,indice:1,arco:.05})
  c.hz+=.13*g*w;c.tz-=.05*g*w;c.lado+=.014*g*w;c.contenta+=1.2*w;c.ceja+=.45*w+.4*pon;c.sube+=.012*w;c.talones+=.30*w*tramo(t,.3,.45,.6,.9);c.hx-=.04*w}},
 // Se echa hacia delante a ver de cerca, con los ojos como platos.
 asoma:{dura:[2.1,2.6],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const w=tramo(t,.05,.42,D-.52,D-.10),s=q.s
  for(const z of [-1,1])c.bajo(z,w,[.128,-.098,.120],[-.14,-.70,.62],[-.25,-.75,-.60],[1,-.1,-.6],{agarre:.14,abre:.3})
  c.tx+=.34*w;c.fondo-=.026*w;c.baja+=.026*w;c.hx-=.30*w;c.hz+=s*.13*w*sin(t*2.2);c.ceja+=1.0*w;c.sube+=.012*w;c.cierra+=tramo(t,.95,1.0,1.03,1.10)+tramo(t,1.20,1.25,1.28,1.35);c.contenta+=.55*w;c.talones+=.3*w*tramo(t,.3,.5,.9,1.2)}},
 // Estira la camiseta por abajo para verla bien, y luego mira a ver qué tal.
 camiseta:{dura:[2.5,2.9],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const w=tramo(t,.05,.36,D-.46,D-.08),tira=tramo(t,.40,.58,.86,1.02)+.7*tramo(t,1.10,1.24,1.40,1.56),ve=1-sube(t,1.52,1.80)
  for(const s of [-1,1])c.tronco(s,w,.052,.62,[-.10,-.92,.36],[1,-.35,-.45],{agarre:.86,esp:.018+.030*tira,palma:[-.55,0,-.85],arco:.04})
  c.tx+=(.10*ve-.05*(1-ve))*w;c.hx+=.12*ve*w;c.hz+=(1-ve)*.09*w*q.s;c.mira(0,.62,w*ve);c.contenta+=.9*w*(1-ve)+.3*w;c.ceja+=.5*w*tira+.5*(1-ve)*w;c.sube+=.012*w;c.talones+=.35*tramo(t,1.6,1.8,2.0,2.3)}},
 // Pose de escaparate: una mano en la cadera, cambio de peso y a mirarse por detrás.
 posa:{dura:[2.7,3.1],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const w=tramo(t,.05,.36,D-.46,D-.08),g=sube(t,1.02,1.34),s=q.s*(1-2*g),b=sin(PI*lim((t-1.02)/.32))
  for(const z of [-1,1]){const k=.5+.5*z*s;enCadera(c,z,w*k,q.puno);c.libre(z,w*(1-k),[.34,-.84,.10-.12*b],[.30,-.92,.10],[-.7,-.2,-.5],[.3,-.2,-1],{agarre:.12,abre:.2})}
  c.lado+=s*.040*w;c.cadera+=s*.30*w;c.tz-=s*.13*w;c.ty-=s*.16*w;c.hz+=s*.10*w;c.hy+=s*.10*w;c.tx-=.05*w;c.baja+=.020*b;c.salto+=.022*b;c.talones+=.4*b;c.contenta+=.6*w;c.ceja+=.3*w;c.mira(-s*.22,.10,.5*w)}},
 // Se cala lo que lleve en la cabeza con las dos manos.
 calarse:{dura:[2.0,2.4],manos:2,entra:.10,sale:.10,hace(c,t,D,q){
  const w=tramo(t,.04,.36,D-.52,D-.10),tira=tramo(t,.42,.54,.62,.80)+.6*tramo(t,.92,1.02,1.08,1.22),paja=q.ala==='paja'||q.ala==='pescador'
  for(const s of [-1,1])if(paja)c.cabeza(s,w,[.330,.104-.014*tira,.170],[-.30,.86,-.20],[-.92,-.12,-.30],[1,-.50,-.05],{agarre:.62,pulgar:.25,estira:.36});else c.cabeza(s,w,[.262,.120-.014*tira,.115],[-.26,.92,-.16],[-.95,-.10,.05],[1,-.40,.05],{agarre:.34,pulgar:.2,estira:.36})
  c.hx+=.10*w+.09*tira;c.baja+=.020*tira;c.sube+=.022*w-.010*tira;c.cierra+=.8*tramo(t,.44,.54,.66,.84);c.contenta+=.8*w*sube(t,.8,1.1);c.ceja+=.5*w*sube(t,.9,1.2);c.talones+=.35*tramo(t,1.10,1.24,1.36,1.6)}},
 // Sacude la cabeza para que vuele el pelo.
 melena:{dura:[2.0,2.3],manos:0,entra:.1,sale:.2,hace(c,t,D,q){
  const pre=tramo(t,0,.16,.18,.34),k=tramo(t,.18,.30,.95,1.35),o=(t-.18)*15.5,s=q.s
  c.hy+=.52*k*sin(o)-s*.16*pre;c.hz+=.17*k*sin(o-.7);c.ty+=.16*k*sin(o-.6);c.hx+=.12*pre-.10*tramo(t,1.15,1.40,D-.4,D-.05);c.cierra+=.9*tramo(t,.16,.26,.92,1.10);c.baja+=.016*k;c.contenta+=.9*tramo(t,.4,.7,D-.3,D);c.ceja+=.5*tramo(t,1.15,1.35,D-.4,D-.1);c.sube+=.010*k
  for(const z of q.libres)c.libre(z,.75*tramo(t,.10,.34,1.05,1.45),[.50,-.74,.06+.05*z*sin(o)],[.72,-.62,.05],[0,-1,0],[.2,-.2,-1],{agarre:.05,abre:.4})}},
 // Saca un pie y lo gira a un lado y a otro para lucir el zapato.
 zapato:{dura:[2.7,3.1],manos:0,entra:.2,sale:.25,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.08,.42,D-.62,D-.22),g=sin((t-.42)*5.4)*tramo(t,.42,.6,D-.95,D-.65)
  c.pie(s,w,{x:.018+.010*g,z:.150,y:.060,punta:-.34-.12*g,gira:.05+.46*g});c.lado-=s*.046*w;c.tz+=s*.07*w;c.tx-=.05*w;c.baja+=.012*w;c.hz+=s*.09*w;c.mira(s*.20,.60,tramo(t,.20,.5,D-1.0,D-.6));c.contenta+=.6*w;c.ceja+=.4*w
  for(const z of q.libres)c.libre(z,.85*w,[.62,-.52+.05*g*z,.02],[.86,-.38,.05],[0,-1,0],[.2,-.2,-1],{agarre:.04,abre:.45})}},
}
// ── Saludar ─────────────────────────────────────────────────────────────────
// Todos levantan las cejas un instante al reconocer a alguien; lo demás es de cada cual.
export const SALUDOS={
 // El de Anahí: se encoge, sale disparada y saluda con el cuerpo entero.
 hola(c,t,w,q){const s=q.s,pre=tramo(t,0,.075,.09,.21),b=1+.22*exp(-max(0,t-.36)*7)*sin(max(0,t-.36)*15),am=sube(t,.26,.40)*(1-.45*sube(t,.7,1.4)),o=(t-.30)*2*PI*2.25,r=sin(o)*am,l=sin(o-.85)*am,brinca=t>.13&&t<.42?sin(PI*(t-.13)/.29):0,k=sube(t,.10,.34)
  c.libre(s,w*(1-.75*pre),[.68+.17*r,(.86-.45*pre)*b*min(1,.5+k),.22],[.10+.56*l,.96,-.02],[.04,.1,1],[1,-.25,-.30],{agarre:0,abre:.75,arco:.05,estira:.14})
  if(q.libres.includes(-s))c.libre(-s,.80*w,[.46+.04*r,-.80+.10*brinca,.02-.10*pre],[.62,-.76,-.05],[-.2,-.9,0],[.3,-.2,-1],{agarre:.10,abre:.3})
  c.baja+=.034*pre+.022*tramo(t,.40,.47,.50,.66);c.salto+=.052*brinca;c.talones+=.55*w*k*(1-.5*sube(t,.9,1.3));c[s<0?'subeD':'subeI']+=.034*w*k;c.tz+=s*(.135+.030*r)*w*k-s*.06*pre;c.ty-=s*.16*w*k;c.lado-=s*.026*w*k;c.hz-=s*(.10+.025*l)*w*k;c.hx+=.08*pre-.07*w*k},
 amplio(c,t,w,q){const s=q.s,o=t*10.2+.45*sin(t*4.7),k=sube(t,.22,.42),r=sin(o)*k,l=sin(o-.75)*k,pre=tramo(t,0,.09,.11,.24)
  c.libre(s,w*(1-.6*pre),[.62+.10*r,.70-.20*pre,.20],[.18+.52*l,.95,-.02],[.05,.1,1],[1,-.35,-.35],{agarre:.02,abre:.5,arco:.06});c[s<0?'subeD':'subeI']+=.030*w;c.tz+=s*(.085+.02*r)*w;c.ty-=s*.10*w;c.lado-=s*.016*w;c.hz-=s*.07*w;c.talones+=.20*w*k},
 corto(c,t,w,q){const s=q.s,k=tramo(t,.18,.34,1.25,1.6),r=sin(t*11.5)*k,l=sin(t*11.5-.8)*k
  c.libre(s,w,[.52+.05*r,.10,.52],[.06+.36*l,.98,.05],[0,.05,1],[.7,-1,-.1],{agarre:.04,abre:.3});c.hx+=.07*tramo(t,.32,.46,.55,.8);c.tz+=s*.03*w;c.hz-=s*.05*w},
 dedos(c,t,w,q){const s=q.s,k=tramo(t,.25,.4,1.4,1.7);c.libre(s,w,[.40,.13,.55],[-.05,.98,.05],[0,.05,1],[.7,-1,0],{agarre:.24+.30*k*sin(t*15),abre:.1});c.hz-=s*.13*w;c.ty-=s*.05*w;c.sube+=.008*w},
 doble(c,t,w,q){const o=t*12.5,f=(t/.42)%1,aire=t<1.6?max(0,sin(PI*lim((f-.28)/.72))):0,ap=f<.28?sin(PI*f/.28):0
  for(const s of q.libres)c.libre(s,w,[.58+.12*sin(o+s),.74,.22],[.15+.42*sin(o+s-.8),.95,0],[0,.1,1],[1,-.3,-.3],{agarre:.02,abre:.5});c.salto+=.055*w*aire;c.baja+=.030*w*ap;c.talones+=.6*w*aire;c.sube+=.02*w},
 // La cabeza baja hacia la mano, pellizca el ala, la levanta un poco y la suelta.
 sombrero(c,t,w,q){const s=q.s,va=tramo(t,.10,.42,1.22,1.62),toca=tramo(t,.40,.52,1.10,1.24),alza=tramo(t,.52,.70,.92,1.10)
  if(q.ala==='paja'||q.ala==='pescador')c.cabeza(s,w,[.395,.108,.105],[-.24,.90,-.12],[-.92,-.10,-.38],[1,-.55,-.10],{agarre:.20+.58*toca,pulgar:.25,estira:.34})
  else c.cabeza(s,w,[.262,.058,.312],[-.42,.80,-.10],[-.80,-.15,-.55],[1,-.62,.05],{agarre:.22+.56*toca,pulgar:.25,estira:.34})
  c.hx+=(.20*va-.13*alza)*w;c.hz-=s*(.30*va-.12*alza)*w;c.tx+=.09*va*w;c.tz-=s*.05*va*w;c.ty-=s*.10*va*w;c[s<0?'subeD':'subeI']+=.030*w;c.contenta+=.5*va*w},
 cabeza(c,t,w){const k=tramo(t,.10,.30,.45,.85);c.hx+=.18*k-.05*tramo(t,0,.10,.12,.24);c.tx+=.05*k}
}
// ── Hablar ──────────────────────────────────────────────────────────────────
// Una frase es una serie de posturas de mano; el acento de la voz marca el golpe.
export const HABLAS={
 uno(c,s,w,g){c.libre(s,w,[.18+.12*g,-.24-.13*g,.72+.10*g],[.10+.10*g,.30-.30*g,.90],[-.45,.80,.10],[.55,-1,-.15],{agarre:.16-.10*g,abre:.2*g})},
 dos(c,s,w,g,q){for(const z of q.libres)c.libre(z,w*(z===s?1:.9),[.30+.20*g,-.26-.10*g,.66+.04*g],[.34+.20*g,.22-.16*g,.90],[-.30,.92,.05],[.6,-1,-.15],{agarre:.10,abre:.25*g})},
 pecho(c,s,w,g){c.tronco(s,w,.215,.10,[-.88,.30,.10],[.85,-.85,.10],{agarre:.08,esp:.022+.020*g})},
 explica(c,s,w,g,q){for(const z of q.libres)c.libre(z,w,[-.02+.05*g,-.22-.16*g,.76],[-.05,.18-.30*g,.96],[-1,.05,0],[.7,-1,-.1],{agarre:.04})},
 senala(c,s,w,g){c.libre(s,w,[.36,-.02+.06*g,.80],[.45,.20,.84],[-.6,-.75,.1],[.6,-1,-.1],{agarre:1,indice:1})},
 dedo(c,s,w,g){c.libre(s,w,[.16,-.08-.13*g,.74],[-.02,.90-.35*g,.35+.3*g],[-.85,.05,-.2],[.55,-1,0],{agarre:1,indice:1})},
 encoge(c,s,w,g,q){for(const z of q.libres)c.libre(z,w,[.52,-.30+.06*g,.50],[.62,.30,.60],[-.1,.98,.1],[.4,-1,-.3],{agarre:.06,abre:.3});c.sube+=.030*w;c.hz+=s*.10*w;c.ceja+=.5*w},
 cadera(c,s,w,g,q){if(q.libres.includes(-s))enCadera(c,-s,w,0);HABLAS.uno(c,s,w,g)},
 juntas(c,s,w,g,q){for(const z of q.libres)c.frente(z,w,.040,.150-.02*g,.080,[-.50,.40,.72],[-1,.1,0],[.9,-.8,-.1],{agarre:.35})},
 lejos(c,s,w,g){c.libre(s,w,[.55+.10*g,.22,.66],[.55,.42,.70],[-.35,.35,.6],[.6,-1,-.2],{agarre:.08,abre:.3})}
}
export const CHARLAS={
 serena:['uno','juntas','pecho','dos','uno','lejos','encoge'],amplia:['dos','senala','cadera','lejos','explica','encoge','pecho','uno'],
 timida:['juntas','uno','juntas','encoge','uno'],nina:['dos','senala','lejos','encoge','dedo','dos'],mayor:['dedo','juntas','uno','pecho','explica','lejos']
}
export {suave,tramo,sube as rampa,mez}
