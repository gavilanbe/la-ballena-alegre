// Personas esculpidas con las mismas herramientas que Anahí. La malla es común; cambian
// la ropa que se junta, la paleta y las medidas, que van en las matrices de reposo.
import * as T from 'three'
import {Esqueleto} from './sombras.js'
import {datosAnahi,datosGente} from './figura-datos.js'
import {telasPersona,RANURAS} from './persona-tela.js'
import {CARA_Y} from './figura-tela.js'
import {crearRostro} from './rostro.js'
import {crearExpresion} from './expresion.js'
import {molde,liso,moldeaCon} from './molde.js'
import {mideLente} from './luz-personas.js'
const {sin,cos,max,min,abs,PI,hypot,atan2}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v))
const COMPLEMENTOS=['mochila','rinonera','toalla','delantal'],TAPAN=['gorra','gorraR','pescador','paja'],PELOS_CARA=['barba','barbaM','perilla','perillaM','bigote','manillar']
// Bajo una gorra no hay pelo que valga: se quita lo que asomaría por la copa, menos lo que
// se ve por la media luna de atrás, y lo que queda en el borde se aplasta por dentro.
const TAPADO={
 gorra:(x,y,z)=>y>.086+.120*z&&!(z<-.17&&abs(x)<.072&&y<.150+.120*z),
 gorraR:(x,y,z)=>y>.094+.150*z&&!(z>.10&&abs(x)<.16&&y<.172+.150*z),
 pescador:(x,y,z)=>y>.092+.150*z,paja:(x,y,z)=>y>.112+.10*z}
const HUECO={gorra:[.052,.2865,.250,(x,z)=>.074+.120*z],gorraR:[.052,.2865,.250,(x,z)=>.082+.150*z],pescador:[.050,.2840,.236,(x,z)=>.080+.150*z],paja:[.050,.2800,.240,(x,z)=>.085+.10*z],visera:[.052,.2900,.268,(x,z)=>.074+.120*z,.062],felpa:[.052,.2880,.268,(x,z)=>.068+.120*z,.062]}
function aplasta(tipo,p,v){
 const [cy,a,b,F,alto=1]=HUECO[tipo],x=p[v*3],y=p[v*3+1]-CARA_Y,z=p[v*3+2],h=y-F(x,z),k=Math.min(1,Math.max(0,(h+.022)/.016))*Math.min(1,Math.max(0,(alto-h)/.018));if(k<=0)return
 const l=Math.hypot(x/a,(y-cy)/b,(z+.024)/a);if(l<=1)return
 const s=1+(1/l-1)*k;p[v*3]=x*s;p[v*3+1]=cy+(y-cy)*s+CARA_Y;p[v*3+2]=(z+.024)*s-.024
}
export const LARGO={brazo:.192,antebrazo:.145,muslo:.218,pierna:.188,tobillo:.1225,cadera:.528}
export function zonasDe(l){
 const p=['cuerpo'],r=[],q=[],arriba=l.arriba?.tipo,abajo=l.abajo?.tipo,pies=l.pies?.tipo||'descalzo',e=l.pelo?.estilo
 if(!arriba||['tirantes','vestido','entero'].includes(arriba))p.push('tronco')
 if(arriba==='entero'||abajo==='braga'){p.push('cadera');if(pies!=='bambas')p.push('ingle')}
 p.push(pies==='bambas'?'canillas':'piernas')
 if(!e||['canas','calvo','melena','rapado'].includes(e))p.push('calva');if(arriba==='camisa')p.push('escote')
 if(arriba)r.push(arriba);if(abajo&&!['vestido','entero'].includes(arriba))r.push(abajo);if(pies!=='descalzo')r.push(pies)
 if(r.includes('bermuda')&&!l.mas?.some(c=>c.tipo==='peto'))r.push('cordonB')
 if(l.cabeza?.tipo)r.push(l.cabeza.tipo);if(l.gafas)r.push(l.gafas);for(const c of l.mas||[])r.push(c.tipo)
 if(e&&!['calvo','melena','rapado'].includes(e)){q.push(e);if(['coleta','monyo','trenzas','monyitos','coletas'].includes(e))r.push(e)}
 if(l.barba===2)q.push('perilla','perillaM');else if(l.barba)q.push('barba','barbaM');if(l.bigote||l.barba===1)q.push(l.bigote===2?'manillar':'bigote')
 return {piel:p,ropa:r,pelo:q}
}
// Con el pelo por encima, las orejas se recogen para no asomar entre los mechones.
const SUELTOS=['melenita','ondas','lisa','greña','rastas']
const CUBRE_OREJAS=['melenita','ondas','lisa','greña','rastas','tazon'],formaDe=l=>CUBRE_OREJAS.includes(l.pelo?.estilo)?{...l.forma,orejas:-.55}:l.forma
// La barriga empuja a la vez piel, camiseta y delantal, así que nada se atraviesa.
const empuje=(B,x,y,z,o)=>{const q=(y-.590)/(y<.590?.125:.105),f=Math.max(0,Math.min(1,(z+.06)/.16)),c=Math.max(0,Math.min(1,(.195-Math.abs(x))/.045)),w=B*Math.exp(-q*q)*f*f*(3-2*f)*c*c*(3-2*c),l=Math.hypot(x*1.1,.10+Math.max(0,z));o[0]=x+w*x*1.1/l;o[1]=y-w*.10;o[2]=z+w*(.10+Math.max(0,z))/l;return o}
const e0=[0,0,0],e1=[0,0,0],e2=[0,0,0]
function abomba(B,p,n){
 const [x,y,z]=p,[a,b,c]=n,h=.002,u=Math.abs(b)<.9?[-c,0,a]:[0,c,-b],l=Math.hypot(...u)||1;u[0]/=l;u[1]/=l;u[2]/=l;const v=[b*u[2]-c*u[1],c*u[0]-a*u[2],a*u[1]-b*u[0]]
 empuje(B,x,y,z,e0);empuje(B,x+u[0]*h,y+u[1]*h,z+u[2]*h,e1);empuje(B,x+v[0]*h,y+v[1]*h,z+v[2]*h,e2)
 const A=[e1[0]-e0[0],e1[1]-e0[1],e1[2]-e0[2]],Z=[e2[0]-e0[0],e2[1]-e0[1],e2[2]-e0[2]],m=[A[1]*Z[2]-A[2]*Z[1],A[2]*Z[0]-A[0]*Z[2],A[0]*Z[1]-A[1]*Z[0]],k=(Math.hypot(...m)||1)*Math.sign(m[0]*a+m[1]*b+m[2]*c||1)
 for(let i=0;i<3;i++){p[i]=e0[i];n[i]=m[i]/k}
}
// Sin camiseta la cinturilla se ve entera: va por fuera de la barriga y la piel que tapa se mete hacia dentro.
const AL_AIRE=['tronco','corto','bermuda','largo','falda','cordonB']
function cine(zona,p,i){
 const y=p[i+1];if(y<.505||y>.60)return
 const t=lim((y-.52)/.055),c=.009+.002*t,S=(a,b)=>{const u=lim((y-a)/(b-a));return u*u*(3-2*u)}
 if(zona==='tronco'){const k=1-.17*S(.576,.538);p[i]*=k;p[i+2]=c+(p[i+2]-c)*k;return}
 const h=zona==='cordonB'?.0095:.0050,f=((abs(p[i])/(.1575-.010*t+h))**2.28+(abs(p[i+2]-c)/(.1305-.006*t+h))**2.28)**(1/2.28)
 if(f<1&&f>.3){const k=1+(1/f-1)*S(.505,.540);p[i]*=k;p[i+2]=c+(p[i+2]-c)*k}
 // El corte del patrón va a dientes: el borde se iguala a una sola altura.
 if(zona!=='cordonB')p[i+1]=min(.5765,y+.0135*S(.545,.563))
}
// ── Lo que abulta la ropa ───────────────────────────────────────────────────
// Medio ancho y medio fondo de cada prenda por alturas, desde la cadera. Con esto un brazo que
// cuelga o se balancea rodea la ropa: los dedos no se meten por el bajo de la camiseta.
const BULTO={
 cuerpo:[[.30,.140,.105],[.10,.140,.118],[0,.150,.124],[-.10,.150,.095],[-.30,.140,.06]],
 camiseta:[[.30,.150,.112],[.10,.158,.134],[0,.172,.147],[-.032,.181,.155]],blusa:[[.30,.150,.112],[.10,.162,.138],[0,.180,.155],[-.032,.190,.163]],
 camisa:[[.30,.158,.120],[.10,.178,.156],[0,.200,.180],[-.056,.214,.200]],tirantes:[[.30,.148,.110],[.10,.156,.132],[0,.170,.145],[-.034,.178,.152]],
 vestido:[[.30,.148,.110],[.11,.160,.136],[.09,.176,.152],[.04,.176,.152],[-.03,.182,.156],[-.10,.210,.186],[-.195,.242,.216]],entero:[[.30,.146,.110],[-.09,.160,.135]],camisetaP:[[.30,.152,.114],[.10,.156,.134],[-.02,.168,.142]],
 corto:[[.03,.156,.130],[-.04,.174,.128],[-.143,.204,.110]],bermuda:[[.03,.156,.130],[-.04,.176,.130],[-.214,.204,.112]],largo:[[.03,.156,.130],[-.05,.174,.126],[-.20,.180,.095]],falda:[[.03,.152,.126],[-.04,.170,.146],[-.10,.200,.176],[-.160,.226,.200]],braga:[[.02,.150,.126],[-.09,.158,.120]]}
const mide=(l,y)=>{const n=l.length;if(y>l[0][0]||y<l[n-1][0])return null;let i=0;while(i<n-2&&y<l[i+1][0])i++;const a=l[i],b=l[i+1],t=(y-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
export const contorno=(l,{ancho=1,grueso=1,tronco=1}={})=>{const c=[BULTO.cuerpo];for(const n of [l?.arriba?.tipo,l?.arriba?.tipo==='vestido'||l?.arriba?.tipo==='entero'?'':l?.abajo?.tipo])if(BULTO[n])c.push(BULTO[n]);return {c,ancho,grueso,tronco,barriga:l?.barriga||0}}
const cS=new T.Vector3(),cQ=new T.Quaternion(),cQ2=new T.Quaternion(),cP=[0,1,2,3,4,5].map(()=>new T.Vector3()),cH=new T.Vector3(),cN=new T.Vector3(),cE=new T.Vector3(),HOLGURA=[.030,.027,.019,.017,.036,.033]
// Gira el brazo lo justo, desde el hombro, para que muñeca, palma y dedos queden por fuera.
export function apartaBrazo(l,arm,fore,hand,upper,k,cuanto=1){
 if(cuanto<.01)return
 const s=l.s,total=.62;let gastado=0
 for(let v=0;v<4;v++){
  // De la muñeca a la yema, en los ejes del tronco
  cS.copy(arm.position);cQ.copy(arm.quaternion);cP[0].copy(fore.position).applyQuaternion(cQ).add(cS);cQ.multiply(fore.quaternion);cP[4].copy(cP[0]);cP[0].add(cE.copy(hand.position).applyQuaternion(cQ));cQ.multiply(hand.quaternion)
  cP[1].set(0,-.045,0).applyQuaternion(cQ).add(cP[0]);cP[2].set(-s*.022,-.094,.012).applyQuaternion(cQ).add(cP[0]);cP[3].set(-s*.012,-.060,.046).applyQuaternion(cQ).add(cP[0])
  cP[5].lerpVectors(cP[4],cP[0],.5);let peor=.0006,cual=-1
  for(let i=0;i<6;i++){
   cH.copy(cP[i]).applyQuaternion(upper.quaternion).add(upper.position);const y=cH.y>.10?(cH.y-.10)/k.tronco+.10:cH.y;let rx=0,rz=0
   for(const c of k.c){const m=mide(c,y);if(m){rx=max(rx,m[0]);rz=max(rz,m[1])}}
   if(!rx)continue;rx=rx*k.ancho+HOLGURA[i];rz=(rz+k.barriga*.8*(cH.z>0?1:0))*k.grueso+HOLGURA[i]
   const f=hypot(cH.x/rx,cH.z/rz);if(f>=1||f<.35)continue
   const d=(1/f-1)*hypot(cH.x,cH.z);if(d>peor){peor=d;cual=i;cN.set(cH.x/(rx*rx),0,cH.z/(rz*rz)).normalize()}
  }
  if(cual<0)return
  // Hacia fuera, y del lado del brazo: nunca por dentro del cuerpo
  if(cN.x*s<.25){cN.x=s*max(.25,cN.x*s);cN.normalize()}
  cN.applyQuaternion(cQ2.copy(upper.quaternion).invert());cE.copy(cP[cual]).sub(cS);const r=cE.length();cE.cross(cN);const h=cE.length();if(h<1e-5)return
  const a=min(total-gastado,peor/max(.12,h)*1.02*cuanto);gastado+=a;arm.quaternion.premultiply(cQ2.setFromAxisAngle(cE.multiplyScalar(1/h),a));if(gastado>=total)return
 }
}
// ── Junta las zonas en una sola malla ───────────────────────────────────────
const armarios=new Map()
let porVertice=null
function ranuras(){
 if(porVertice)return porVertice
 porVertice={};const d=datosGente()
 for(const [n,z] of Object.entries(d.ranuras)){const N=d.mallas[n].attributes.position.count,t=new Uint8Array(N),c=new Uint8Array(N);let k=0;for(const [cuantos,tipo,color] of z){t.fill(tipo,k,k+cuantos);c.fill(color<16?color:11,k,k+cuantos);k+=cuantos}porVertice[n]={t,c}}
 return porVertice
}
// La topología y el reparto de pesos de una prenda son comunes a todos los
// cuerpos. Solo se guardan cortes del catálogo, nunca caras ni tallas del probador.
const patrones=new WeakMap()
function patron(n,zona,reparto,gorro,pantalon){
 const g=datosGente().mallas[n],z=g.userData.zonas,A=g.attributes,P=A.position.array,I=g.index.array
 const pelo=n==='pelo',tapa=pelo||['coleta','monyo','coletas'].includes(zona)?gorro:null
 const tope=n==='piel'&&['piernas','canillas'].includes(zona)?pantalon:0
 const clave=zona+'·'+(tapa||tope||''),base=reparto||g
 let tabla=patrones.get(base)
 if(!tabla)patrones.set(base,tabla=new Map())
 const id=n+'·'+clave
 if(tabla.has(id))return tabla.get(id)
 if(!z[zona])throw Error('Zona '+n+'/'+zona)
 const fuera=tope?a=>P[a*3+1]>tope:tapa?a=>TAPADO[tapa](P[a*3],P[a*3+1]-CARA_Y,P[a*3+2]):null
 const cortinilla=tapa&&zona==='canas'?a=>P[a*3+2]>-.02&&(abs(P[a*3])<.205||abs(A.color.array[a*3]-.60)<.006):null
 // Los dos niveles comparten vértices en orden de primera aparición.
 const remap=new Uint32Array(A.position.count),origen=[]
 function indice(a){
  if(!remap[a])remap[a]=origen.push(a)
  return remap[a]-1
 }
 function recorta(k){
  const [o,c]=z[k]||[0,0],l=new Uint32Array(c)
  let j=0
  for(let i=o;i<o+c;i+=3){
   const a=I[i],b=I[i+1],e=I[i+2]
   if(fuera&&fuera(a)&&fuera(b)&&fuera(e)||cortinilla&&cortinilla(a)&&cortinilla(b)&&cortinilla(e))continue
   l[j++]=indice(a);l[j++]=indice(b);l[j++]=indice(e)
  }
  return A.position.count<=65535?new Uint16Array(l.subarray(0,j)):l.slice(0,j)
 }
 const cerca=recorta(zona),lejos=recorta(zona+'~'),nv=origen.length
 const {t,c}=ranuras()[n],des=COMPLEMENTOS.includes(zona)?5:0,carnal=['cuerpo','calva'].includes(zona)
 const {p,nn,da,b,w,fi,ex}=atributos(nv),suma=new Map()
 for(let v=0;v<nv;v++){
  const a=origen[v]
  for(let e=0;e<3;e++){p[v*3+e]=A.position.array[a*3+e];nn[v*4+e]=Math.round(A.normal.array[a*3+e]*127);da[v*3+e]=A.dato.array[a*3+e]}
  // La cara de cada cual: el sitio original se guarda para el rubor, las pecas y lo pintado.
  if(carnal&&p[v*3+1]>.90){fi[v*4+3]=1;for(let e=0;e<3;e++)da[v*3+e]=p[v*3+e]}
  suma.clear();for(let e=0;e<4;e++){const x=A.skinWeight.array[a*4+e];if(!x)continue;let h=A.skinIndex.array[a*4+e];if(reparto)h=reparto.a[h];suma.set(h,(suma.get(h)||0)+x)}
  let k=0,tot=0;for(const [h,x] of suma){const y=Math.round(x*255);b[v*4+k]=h;w[v*4+k]=y;tot+=y;k++}w[v*4]+=255-tot
  fi[v*4]=Math.round(A.sombra.array[a]*63);fi[v*4+1]=pelo?(zona==='barba'||zona==='perilla'?41:40):n==='piel'?30:t[a];fi[v*4+2]=c[a]>6&&c[a]<9?c[a]+des:c[a]===12?14:c[a]
  if(pelo){for(let e=0;e<3;e++)ex[v*4+e]=Math.round(A.hebra.array[a*3+e]*127);ex[v*4+3]=Math.round(A.color.array[a*3]*127)}
 }
 const parte={zona,pelo,carnal,cerca,lejos,nv,origen:Uint32Array.from(origen),N:A.normal.array,p,nn,da,b,w,fi,ex}
 tabla.set(id,parte)
 return parte
}
function atributos(nv){
 return {p:new Float32Array(nv*3),nn:new Int8Array(nv*4),da:new Float32Array(nv*3),b:new Uint8Array(nv*4),
  w:new Uint8Array(nv*4),fi:new Uint8Array(nv*4),ex:new Int8Array(nv*4)}
}
export function componer(look,reparto=null){
 const zonas=zonasDe(look),pelon=['calvo','rapado'].includes(look.pelo?.estilo)&&zonas.ropa.some(z=>z==='felpa'||z==='visera'),M=molde(formaDe(look)),mio=!liso(M),panza=look.barriga||0,clave=JSON.stringify(zonas)+(pelon?'·pelón':'')+(reparto?reparto.clave:'')+panza+(mio?M.map(v=>v.toFixed(4)).join():'')
 if(armarios.has(clave))return armarios.get(clave)
 const tapa=zonas.ropa.find(z=>TAPAN.includes(z)),aprieta=tapa||zonas.ropa.find(z=>z==='visera'||z==='felpa')
 const pantalon={bermuda:.372,largo:.215}[zonas.ropa.find(z=>z==='bermuda'||z==='largo')]||0,partes=[]
 let nv=0,nc=0,nl=0
 for(const n of ['piel','ropa','pelo'])for(const zona of zonas[n]){
  const q=patron(n,zona,reparto,tapa,pantalon)
  partes.push(q);nv+=q.nv;nc+=q.cerca.length;nl+=q.lejos.length
 }
 const {p,nn,da,b,w,fi,ex}=atributos(nv),Tipo=nv>65535?Uint32Array:Uint16Array
 const cerca=new Tipo(nc),lejos=new Tipo(nl),dp=[0,0,0],dn=[0,0,0]
 let inicio=0,ic=0,il=0
 for(const parte of partes){
  const {zona,pelo,carnal,origen,N}=parte,i3=inicio*3,i4=inicio*4
  p.set(parte.p,i3);da.set(parte.da,i3);nn.set(parte.nn,i4);fi.set(parte.fi,i4)
  b.set(parte.b,i4);w.set(parte.w,i4);ex.set(parte.ex,i4)
  for(let j=0;j<parte.cerca.length;j++)cerca[ic++]=inicio+parte.cerca[j]
  for(let j=0;j<parte.lejos.length;j++)lejos[il++]=inicio+parte.lejos[j]
  const desde=inicio
  inicio+=parte.nv
  const barba=PELOS_CARA.includes(zona),cede=mio&&(carnal||barba||zona==='gafas'||zona==='gafasol')
  const recoge=pelo&&!barba&&M[8]<0&&!SUELTOS.includes(zona),aplana=pelo&&!barba&&aprieta
  const ajusta=pelon&&(zona==='felpa'||zona==='visera'),abulta=panza&&zona!=='cuerpo',aire=!look.arriba&&AL_AIRE.includes(zona)
  if(!cede&&!recoge&&!aplana&&!ajusta&&!abulta&&!aire)continue
  for(let v=desde;v<inicio;v++){
   const a=origen[v-desde]
   if(cede&&p[v*3+1]>.90){moldeaCon(M,p[v*3],p[v*3+1]-CARA_Y,p[v*3+2],N[a*3],N[a*3+1],N[a*3+2],dp,dn);p[v*3]=dp[0];p[v*3+1]=dp[1]+CARA_Y;p[v*3+2]=dp[2];for(let e=0;e<3;e++)nn[v*4+e]=Math.round(dn[e]*127)}
   // Con la quijada estrecha, el pelo corto de la nuca se recoge con ella.
   if(recoge){const y=p[v*3+1]-CARA_Y,w=lim((-.015-y)/.12);p[v*3]*=1+M[8]*w*w*(3-2*w)}
   if(aplana)aplasta(aprieta,p,v)
   // Sin pelo debajo, la felpa se ajusta a la piel.
   if(ajusta){const l=hypot(p[v*3],p[v*3+2]+.024),k=1-.066*(1-lim((l-.31)/.10));p[v*3]*=k;p[v*3+2]=(p[v*3+2]+.024)*k-.024}
   if(aire)cine(zona,p,v*3)
   if(abulta&&p[v*3+1]<.84&&p[v*3+1]>.36){const q=[p[v*3],p[v*3+1],p[v*3+2]],m=[N[a*3],N[a*3+1],N[a*3+2]];abomba(panza,q,m);for(let e=0;e<3;e++){p[v*3+e]=q[e];nn[v*4+e]=Math.round(m[e]*127)}}
  }
 }
 const arma=l=>{const g=new T.BufferGeometry(),A=(k,a,t,norm)=>g.setAttribute(k,at[k]??=new T.BufferAttribute(a,t,norm))
  A('position',p,3);A('normal',nn,4,true);A('dato',da,3);A('skinIndex',b,4);A('skinWeight',w,4,true);A('ficha',fi,4);A('extra',ex,4,true)
  g.setIndex(new T.BufferAttribute(l,1));g.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),1.6);return g},at={}
 const r={cerca:arma(cerca),lejos:arma(lejos),nv}
 armarios.set(clave,r)
 // En el probador se montan cientos: se tira lo más viejo que nadie lleve puesto.
 if(armarios.size>88)for(const [k,v] of armarios)if(k!==clave&&!v.usos){v.cerca.dispose();v.lejos.dispose();armarios.delete(k);break}
 return r
}
// Cómo se pinta el borde del pelo en la piel: corto, recogido o solo alrededor.
const NACE={rapado:4,cresta:1,erizo:1,tazon:1,coletas:2,revuelto:1,raya:1,tupe:1,rizos:1,afro:1,coleta:2,monyo:2,monyitos:2,trenzas:2,canas:3}
// ── Paleta y rasgos ─────────────────────────────────────────────────────────
export function pintar(u,l){
 const P=u.paleta.value,par=(i,c,a=0xffffff,b=a)=>{P[i].set(c?.[0]??a);P[i+1].set(c?.[1]??c?.[0]??b)}
 par(1,l.arriba?.colores);par(3,l.abajo?.colores);par(5,l.pies?.colores);par(7,l.cabeza?.colores||l.goma,0xff6247,0xffb13b)
 P[9].set(0x8a4b2c);P[10].set(l.montura??0x2b2f3e);P[11].set(0xfff6e4);par(12,l.mas?.[0]?.colores);P[14].set(l.lente??0x12222e);P[15].set(0xffffff)
 u.dibujo.value.set(l.arriba?.dibujo||0,l.abajo?.dibujo||0,l.cabeza?.dibujo||0,['vestido','tirantes','entero','camisa'].includes(l.arriba?.tipo)?1:0)
 u.pielC.value.set(l.piel);u.irisC.value.set(l.ojos??0x6a3d1e);u.peloC.value.set(l.pelo?.color??0x3a2622)
 const c=l.cara||{};u.molde.value=molde(formaDe(l));u.mella.value=c.mella||0;u.pecas.value=l.pecas||0;u.marca.value.set(l.tirita||0,l.crema||0,l.lunar||0,l.quemado||0);u.marcaC.value.set(l.cremaC??0xffffff);u.edad.value=l.edad||0;u.rapado.value=NACE[l.pelo?.estilo]??0;u.barbaP.value=l.barba||0
 u.ojoAlto.value=c.alto??1;u.cejaG.value=c.ceja??1;u.cejaY.value=c.cejaY??0
}
// ── Esqueleto: las articulaciones que ya anima cada módulo, con sus ayudas ──
const V=(x,y,z)=>new T.Vector3(x,y,z),uno=V(1,1,1),ejeZ=V(0,0,1)
let REPARTO=null
function reparto(){
 if(REPARTO)return REPARTO
 const H=datosGente().huesos,destinos=[],a=[],ya=new Map(),bind=(x,y,z,g=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(ejeZ,g),uno)
 const va=(n,m)=>{if(!ya.has(n)){ya.set(n,destinos.length);destinos.push({n,m})}return ya.get(n)}
 const de=Object.fromEntries(H.map(h=>[h[0],h])),M=n=>bind(...de[n].slice(1))
 H.forEach(([n],i)=>{
  const k=n.at(-1),l=/[DI]$/.test(n)&&n!=='D'?k:'',r=l?n.slice(0,-1):n
  let q
  if(['cabeza','gorro','flor','gafas','gafasM'].includes(n))q=va('cabeza',M('cabeza'))
  else if(['carga','bidon','toalla','arnes'].includes(n))q=va('pecho',M('pecho'))
  else if(n==='rodete')q=va('pelo',bind(0,CARA_Y+.12,-.20))
  else if(/^indice[12]/.test(r))q=va(r.slice(0,7)+l,M('mano'+l).multiply(bind(0,r[6]==='1'?-.067:-.090,0)))
  else if(/^(corazon|anular|menique)[12]/.test(r))q=va('dedos'+r.at(-1)+l,M('mano'+l).multiply(bind(0,r.at(-1)==='1'?-.067:-.090,0)))
  else if(/^pulgar/.test(r))q=va('pulgar'+l,M('pulgar1'+l).multiply(bind((l==='D'?-1:1)*-.004,-.020,.030)))
  else if(r==='giroB')q=va('mano'+l,M('mano'+l))
  else if(r==='dedosPie')q=va('punta'+l,bind(...de['punta'+l].slice(1,4)))
  else q=va(n,M(n))
  a[i]=q
 })
 // Guías del pelo: la raíz va con la cabeza; lo demás, con dos nudos que se balancean.
 let i=H.length;const c=datosAnahi().pelo
 for(const [j,g] of c.cadenas.entries())for(let k=0;k<g.length-1;k++)a[i++]=k<1?va('cabeza'):va(k<3?'melena1':'melena2',bind(0,CARA_Y+(k<3?-.03:-.17),-.10))
 for(const _ of c.fleco)a[i++]=va('cabeza')
 return REPARTO={a,destinos,clave:'·vecino'}
}
export const proporciones=({pierna=1,tronco=1,brazo=1,ancho=1,cabeza=1}={})=>({pierna,tronco,brazo,ancho,cabeza,
 cadera:(LARGO.muslo+LARGO.pierna)*pierna+LARGO.tobillo,hombroX:.179*ancho,hombroY:.336*tronco,cuello:.40*tronco,cabezaY:.470*tronco+.236*cabeza})
// j: {hip, body, neck?, head, limbs:[{s,arm,elbow,hand,leg,knee,foot}]}, con esas medidas.
export function vestirPersona(padre,j,look,medidas={}){
 const m=proporciones(medidas),{grueso=1,caraX=1}=medidas,r=reparto(),t=telasPersona(),H={},huesos=[],inversas=[]
 const atar=(n,p,x=0,y=0,z=0)=>{const b=new T.Bone();b.name='H '+n;b.position.set(x,y,z);p.add(b);H[n]=b;return b}
 atar('cintura',j.hip);atar('melena1',j.head,0,-.03,-.10);atar('melena2',H.melena1,0,-.14,0);atar('pelo',j.head,0,.12,-.20)
 if(!j.neck)atar('cuello',j.body,0,m.cuello,0)
 const fijo={pelvis:j.hip,pecho:j.body,cuello:j.neck||H.cuello,cabeza:j.head},esc={pelvis:[m.ancho,1,grueso],cintura:[m.ancho,(1+m.tronco)/2,grueso],pecho:[m.ancho,m.tronco,grueso],cuello:[(1+m.cabeza)/2,1,(1+m.cabeza)/2]}
 const k3=[m.cabeza*caraX,m.cabeza,m.cabeza];esc.cabeza=esc.melena1=esc.melena2=esc.pelo=k3
 for(const n of ['melena1','melena2','pelo'])H[n].position.multiplyScalar(m.cabeza)
 for(const l of j.limbs){
  const k=l.s<0?'D':'I',s=l.s,B=[(1+grueso)/2,m.brazo,(1+grueso)/2],G=[(1+grueso)/2,m.pierna,(1+grueso)/2]
  atar('clavicula'+k,j.body,s*.045,.335*m.tronco,-.01);atar('hombro'+k,j.body,s*m.hombroX,m.hombroY,0);atar('codo'+k,l.arm,0,-LARGO.brazo*m.brazo,0);atar('giroA'+k,l.elbow,0,-LARGO.antebrazo*m.brazo,0)
  atar('dedos1'+k,l.hand,0,-.067,0);atar('dedos2'+k,H['dedos1'+k],0,-.023,0);atar('pulgar'+k,l.hand,s*-.004,-.020,.030);atar('indice1'+k,l.hand,0,-.067,0);atar('indice2'+k,H['indice1'+k],0,-.023,0)
  atar('cadera'+k,j.hip,s*.092,0,0);atar('rodilla'+k,l.leg,0,-LARGO.muslo*m.pierna,0);atar('tobillo'+k,l.knee,0,-LARGO.pierna*m.pierna,0);atar('punta'+k,l.foot,0,-.098,.072)
  Object.assign(fijo,{['brazo'+k]:l.arm,['antebrazo'+k]:l.elbow,['mano'+k]:l.hand,['muslo'+k]:l.leg,['pierna'+k]:l.knee,['pie'+k]:l.foot})
  for(const n of ['hombro','brazo','codo','antebrazo','giroA'])esc[n+k]=B;esc['clavicula'+k]=[m.ancho,m.tronco,grueso];for(const n of ['cadera','muslo','rodilla','pierna'])esc[n+k]=G
 }
 for(const {n,m:b} of r.destinos){const h=fijo[n]||H[n];if(!h)throw Error('Articulación '+n);huesos.push(h);inversas.push(new T.Matrix4().makeScale(...(esc[n]||[1,1,1])).multiply(b.clone().invert()))}
 // Antes que las láminas de agua: si se dibujara después, a quien se baña se le verían las piernas por encima.
 const malla=new T.SkinnedMesh(undefined,t.cuerpo);malla.name='Persona';malla.renderOrder=-30;malla.castShadow=malla.receiveShadow=true;malla.frustumCulled=true
 malla.boundingSphere=new T.Sphere(V(0,.75,0),1.5)
 const cara=new T.Group();cara.name='Cara';cara.scale.set(...k3);j.head.add(cara)
 let rostro=null,gesto=null,ropa=null,cerca=null
 let bulto=null
 function poner(l){look=l;bulto=contorno(l,{ancho:m.ancho,grueso,tronco:m.tronco});if(ropa)ropa.usos--;ropa=componer(l,r);ropa.usos=(ropa.usos||0)+1;pintar(t.u,l);const c=cerca;cerca=null;detalle(c??true)}
 function detalle(si){
  if(si===cerca)return;cerca=si;malla.geometry=si?ropa.cerca:ropa.lejos;t.u.pintada.value=si?0:1
  if(si&&!rostro){rostro=crearRostro(cara,datosAnahi(),t.rostro,{...look.cara,nombre:'Rasgos'});rostro.malla.renderOrder=-29;mideLente(rostro.malla,j.head,t.u.uLejos);const g=crearExpresion(cara,rostro);gesto={reset:g.reset,update(dt,e){t.u.sonrojo.value=.8*g.update(dt,e);t.u.carne.value.fromArray(rostro.carne)}}}
  if(rostro)rostro.malla.visible=si
 }
 poner(look);padre.add(malla);malla.bind(new Esqueleto(huesos,inversas),new T.Matrix4());mideLente(malla,j.head,t.u.uLejos)
 const q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),v1=V(),v2=V(),vuelta=q=>2*atan2(q.y,q.w),cerrar={D:.36,I:.36},X=V(1,0,0),Y=V(0,1,0)
 // Reparte cada articulación entre sus ayudas, como en figura.js.
 function repartir(agarre=[0,0],abre=[0,0],k0=1,dedos=null,sueltas=null){
  H.cintura.quaternion.copy(q0).slerp(j.body.quaternion,.5);H.cintura.position.copy(j.body.position).multiplyScalar(.5)
  if(!j.neck)H.cuello.quaternion.copy(q0).slerp(j.head.quaternion,.42)
  for(const [i,l] of j.limbs.entries()){
   // La mano que ya sujeta algo no se mueve: está donde tiene que estar.
   if(bulto)apartaBrazo(l,l.arm,l.elbow,l.hand,j.body,bulto,(sueltas?.[i]??1)*(1-lim((agarre[i]||0)*1.4)))
   const {s}=l,k=s<0?'D':'I',q=l.arm.quaternion,tw=vuelta(q)
   q2.copy(q).multiply(q1.setFromAxisAngle(Y,-tw*.72));v2.set(0,-1,0).applyQuaternion(q)
   const alza=lim((v2.y+.72)*.62)+.18*lim(v2.x*s),frente=lim(v2.z,-1,1),c=H['clavicula'+k],h=H['hombro'+k]
   const encoge=l.arm.position.y-m.hombroY;c.quaternion.setFromAxisAngle(ejeZ,s*(.34*alza+2.6*encoge)).multiply(q1.setFromAxisAngle(Y,-s*.20*frente))
   h.quaternion.copy(q2);v1.set(s*.134,0,.01).applyQuaternion(c.quaternion).sub(v2.set(s*.134,0,.01));h.position.copy(l.arm.position).addScaledVector(v1,.55);c.position.set(s*.045,.335*m.tronco,-.01).addScaledVector(v1,.12)
   H['codo'+k].quaternion.copy(q0).slerp(l.elbow.quaternion,.5);H['giroA'+k].quaternion.setFromAxisAngle(Y,lim(vuelta(l.hand.quaternion),-3,3)*.5)
   const p=l.leg.quaternion;H['cadera'+k].quaternion.copy(p).multiply(q1.setFromAxisAngle(Y,-vuelta(p)*.6)).slerp(q0,.10);H['cadera'+k].position.copy(l.leg.position)
   H['rodilla'+k].quaternion.copy(q0).slerp(l.knee.quaternion,.5);H['tobillo'+k].quaternion.copy(q0).slerp(l.foot.quaternion,.5);H['punta'+k].quaternion.setFromAxisAngle(X,-(l.punta||0))
   const meta=.36+.95*(agarre[i]||0)-.40*(abre[i]||0),f=cerrar[k]+=(meta-cerrar[k])*k0,fi=f*(1-.96*(dedos?.indice[i]||0)),fp=f*(1-.8*(dedos?.pulgar[i]||0))
   H['dedos1'+k].rotation.z=-s*f;H['dedos2'+k].rotation.z=-s*f*1.08;H['pulgar'+k].rotation.set(.15+.2*fp,-s*(.30+.55*fp),0);H['indice1'+k].rotation.z=-s*fi;H['indice2'+k].rotation.z=-s*fi*1.08
  }
 }
 repartir()
 return {malla,cara,H,u:t.u,materiales:t,repartir,detalle,poner,medidas:m,get look(){return look},get gesto(){return gesto},get cerca(){return cerca},
  opacidad(){t.rostro.transparent=t.cuerpo.transparent;t.rostro.forceSinglePass=t.cuerpo.forceSinglePass;t.rostro.opacity=t.cuerpo.opacity;t.rostro.alphaTest=t.cuerpo.alphaTest;if(rostro)rostro.malla.visible=cerca&&malla.visible},
  retirar(){if(ropa)ropa.usos--;padre.remove(malla);j.head.remove(cara);malla.skeleton.dispose();rostro?.malla.geometriaBase.dispose();t.cuerpo.dispose();t.rostro.dispose()}}
}
