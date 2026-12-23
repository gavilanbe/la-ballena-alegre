// La melena: mechones en capas, cada uno barrido por su camino, con su raya, su dirección y su peso.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,exp,floor,lim,mez,paso,camp,smin,smax,bola,huevo,mueve,tabla,curva} from './sdf.mjs'
import {HUESOS,INDICE as B} from './huesos.mjs'
import {CABEZA,cabeza as craneo} from './cuerpo.mjs'
import {margarita} from './sombrero.mjs'
const azar=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)}
// ── Superficie sobre la que cae: primero el cráneo, después la espalda ─────
const C=[0,.045,-.022],R=[.264,.250,.258]
const RX=tabla([[-.60,.205],[-.50,.214],[-.40,.226],[-.30,.240],[-.20,.257],[-.12,.271],[-.04,.283],[.03,.286],[.10,.280]])
const RZ=tabla([[-.60,.338],[-.50,.334],[-.42,.327],[-.34,.317],[-.26,.307],[-.18,.299],[-.10,.292],[-.02,.286],[.05,.282],[.10,.276]])
const lado=(f,y)=>{const s=sin(f),c=cos(f);return [RX(y)*s,y,C[2]+RZ(y)*c*(1-.10*s*s*paso(-.1,-.3,y))]}
const domo=(f,q,o)=>{
 // El remolino queda algo atrás y el camino se endereza al bajar.
 const e=.34*(1-paso(0,1.45,q)),s=sin(q),x=s*sin(f),y=cos(q),z=s*cos(f),c=cos(e),d=sin(e)
 const u=[x,y*c+z*d*.35,z*(c*.65+.35)-y*d];const l=hypot(...u)
 return u.map((v,i)=>C[i]+v/l*(R[i]+o))
}
// ── Guías de la simulación ──────────────────────────────────────────────────
export const TRAMO=.088,NUDOS=6,Y0=-.020
export const GUIAS=[1.80,2.18,2.62,PI,2*PI-2.62,2*PI-2.18,2*PI-1.80]
const guia=f=>Array.from({length:NUDOS},(_,k)=>lado(f,Y0-TRAMO*k))
const MECHA=s=>[[s*.2520,.012,.088],[s*.2460,-.060,.096],[s*.2280,-.122,.098],[s*.2100,-.180,.092]]
const cadenas=[...GUIAS.map(guia),MECHA(-1),MECHA(1)]
const base=HUESOS.length,hueso=(c,k)=>base+[0,1,2,3,4,5,6].reduce((a,i)=>a+(i<c?NUDOS-1:0),0)+(c>7?3:0)+k
// Tres huesos para el flequillo, detrás de todos.
const FLECO=base+7*(NUDOS-1)+6
const entre=(v,l)=>{let i=0;while(i<l.length-2&&v>l[i+1])i++;return [i,lim((v-l[i])/(l[i+1]-l[i]))]}
const largo=(s,n,c)=>{
 // Reparte a lo largo entre el hueso de encima y el de debajo.
 const f=s-.5,i=floor(f),u=paso(0,1,f-i),o=[]
 const pon=(k,w)=>{if(w>.004)o.push([k<0?B.cabeza:hueso(c,min(k,n-1)),w])}
 if(f<-1)return [[B.cabeza,1]];pon(i,1-u);pon(i+1,u);return o
}
const pesoAtras=(x,y,z)=>{
 let f=atan2(x,z-C[2]);if(f<0)f+=2*PI
 const s=(Y0-y)/TRAMO,[i,u]=entre(f,GUIAS),v=paso(0,1,u),o=new Map()
 for(const [c,w] of [[i,1-v],[i+1,v]])for(const [b,q] of largo(s,NUDOS-1,c))if(w*q>.003)o.set(b,(o.get(b)||0)+w*q)
 return [...o]
}
// La capa de dentro apenas vuela: tapa la nuca cuando se levanta lo demás.
const pesoDentro=(x,y,z)=>pesoAtras(x,Y0-(Y0-y)*.62,z)
const pesoMecha=(x,y,z)=>largo((.012-y)/.064,3,x<0?7:8)
const pesoFleco=(x,y,z)=>{
 const v=paso(.255,.085,y)*paso(.02,.12,z),[i,u]=entre(x,[-.17,0,.17])
 return [[B.cabeza,1-v],[FLECO+i,v*(1-u)],[FLECO+i+1,v*u]].filter(q=>q[1]>.004)
}

// ── Un mechón: anillos a lo largo de un camino, lomo peinado y punta fina ───
const fuera=p=>{
 const a=paso(-.12,.06,p[1]),u=[p[0]/R[0]**2,(p[1]-C[1])/R[1]**2*a,(p[2]-C[2])/R[2]**2],l=hypot(...u)||1;return u.map(v=>v/l)
}
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],uni=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
const mezv=(a,b,t)=>a.map((v,i)=>mez(v,b[i],t))
const todo=[]
let zona='melena'
function mechon({nor=fuera,camino,ancho,grueso,anillos=16,giro=0,raya=2.5,fase=0,peso,color=.5,punta=.34,raiz=.30,capa=1,filo=1.7,romo=0}){
 const f=curva(camino),N=anillos,OUT=7,IN=3,M=OUT+IN,v={p:[],n:[],d:[],g:[],w:[],i:[]},id=azar(todo.length*3.7+.31)
 const largoT=(()=>{let s=0,a=f(0);for(let i=1;i<=30;i++){const b=f(i/30);s+=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);a=b}return s})()
 let ant=null
 const pos=[]
 for(let k=0;k<=N;k++){
  // Más anillos hacia la punta, que es donde se afila.
  const t=k/N,q=1-(1-t)**1.25,c=f(q),e=.012,T=uni(mezv(f(min(1,q+e)),f(max(0,q-e)),0).map((x,i)=>x-f(max(0,q-e))[i]))
  let n=nor(c);const h=n[0]*T[0]+n[1]*T[1]+n[2]*T[2];n=uni(n.map((x,i)=>x-T[i]*h));let b=cruz(T,n)
  if(ant&&b[0]*ant[0]+b[1]*ant[1]+b[2]*ant[2]<0)b=b.map(x=>-x);ant=b
  const g=typeof giro==='function'?giro(q):giro,cg=cos(g),sg=sin(g),bb=b.map((x,i)=>x*cg+n[i]*sg),nn=n.map((x,i)=>x*cg-b[i]*sg)
  const r=raiz+(1-raiz)*paso(0,.30,q),s=lim((q-(1-punta))/punta),p=romo+(1-romo)*(1-s**filo)*(s<1?1:0)
  const W=max(.0004,(typeof ancho==='function'?ancho(q):ancho)*r*(k===N&&!romo?.02:p)),H=(typeof grueso==='function'?grueso(q):grueso)*(.55+.45*r)*sqrt(max(.0004,p))
  const fila=[]
  for(let j=0;j<M;j++){
   let u,y
   if(j<OUT){u=-1+2*j/(OUT-1);u=sin(u*PI/2)*.35+u*.65;y=H*((1-abs(u)**2.3)**.72+.13*(1-u*u)*cos(u*PI*raya+fase+1.2*q))}
   else{const m=(j-OUT+1)/(IN+1);u=1-2*m;y=-H*.42*sqrt(max(0,1-u*u))}
   fila.push([c[0]+bb[0]*u*W+nn[0]*y,c[1]+bb[1]*u*W+nn[1]*y,c[2]+bb[2]*u*W+nn[2]*y,u,T,j<OUT])
  }
  pos.push(fila)
  for(const a of fila){v.p.push(a[0],a[1],a[2]);v.d.push(a[3]*.5,q*largoT*.5+0,(id-.5)*.9);v.g.push(...T);v.w.push(peso(a[0],a[1],a[2]));v.t=1}
 }
 // Normales del propio mechón, sin mezclar con los vecinos.
 for(let k=0;k<=N;k++)for(let j=0;j<M;j++){
  const a=pos[max(0,k-1)][j],b=pos[min(N,k+1)][j],c=pos[k][(j+M-1)%M],d=pos[k][(j+1)%M]
  let n=uni(cruz([d[0]-c[0],d[1]-c[1],d[2]-c[2]],[b[0]-a[0],b[1]-a[1],b[2]-a[2]]));v.n.push(...n)
 }
 for(let k=0;k<N;k++)for(let j=0;j<M;j++){const a=k*M+j,b=k*M+(j+1)%M,c=a+M,d=b+M;v.i.push(a,b,c,b,d,c)}
 // Que mire hacia fuera.
 {const [a,b,c]=[0,1,2].map(e=>v.i[M*24+18+e]).map(i=>v.p.slice(i*3,i*3+3)),q=cruz(b.map((x,i)=>x-a[i]),c.map((x,i)=>x-a[i]))
  const m=pos[4].reduce((s,x)=>[s[0]+x[0]/M,s[1]+x[1]/M,s[2]+x[2]/M],[0,0,0]),e=pos[4][3],o=[e[0]-m[0],e[1]-m[1],e[2]-m[2]],ne=v.n.slice((4*M+3)*3,(4*M+3)*3+3)
  if(ne[0]*o[0]+ne[1]*o[1]+ne[2]*o[2]<0)for(let i=0;i<v.n.length;i++)v.n[i]*=-1
  const n2=v.n.slice(v.i[M*24+18]*3,v.i[M*24+18]*3+3);if(q[0]*n2[0]+q[1]*n2[1]+q[2]*n2[2]<0)for(let i=0;i<v.i.length;i+=3)[v.i[i+1],v.i[i+2]]=[v.i[i+2],v.i[i+1]]}
 v.c=v.p.map((_,i)=>i%3?0:color);v.capa=capa;v.zona=zona;todo.push(v);return v
}
// Camino de un mechón que nace en el remolino y cae por detrás.
const caida=({a,b,fin,o=.024,ola=.010,fase=0,fuera:F=.010,sale=0,nace=.14,frec=5.2,tramo=.075})=>{
 const p=[]
 for(const q of [nace,.42,.78,1.12,1.42]){const f=mez(a,b,paso(.35,1.75,q));p.push(domo(f,q,o*(.55+.45*paso(.1,.7,q))+.012*camp(q-.7,.5)))}
 const n=max(4,Math.round((-.02-fin)/tramo))
 for(let i=1;i<=n;i++){
  const t=i/n,y=mez(.015,fin,t),w=paso(.05,.6,t),f=b+(ola*sin(frec*t+fase)*w)/.24,q=lado(f,y),u=[sin(f),0,cos(f)],k=o-.022+F*w*sin(4.1*t+fase*1.7)+sale*t**3
  p.push([q[0]+u[0]*k,y,q[2]+u[2]*k])
 }
 return p
}
const A=1.62,Z=2*PI-A
// Capa de dentro: ancha y oscura, tapa los huecos y se ve por delante del cuello.
for(let i=0;i<8;i++){const u=i/7,b=mez(1.86,2*PI-1.86,u),a=mez(1.55,2*PI-1.55,u);mechon({camino:caida({a,b,fin:-.318-.052*sin(PI*u)-.014*azar(i+2),o:.007,ola:.010,fase:i*2.1,nace:.22}),ancho:q=>.084*mez(1,.80,paso(.45,1,q)),grueso:.0085,anillos:14,punta:.17,filo:2.1,peso:pesoDentro,color:.12,capa:0,raya:1.5})}
// Capa principal: el largo de la melena, en curva suave de lado a lado.
for(let i=0;i<11;i++){
 const u=i/10,b=mez(1.80,2*PI-1.80,u),a=mez(A-.16,Z+.16,u),r=azar(i*1.7+.4)
 mechon({camino:caida({a,b,fin:-.384-.070*sin(PI*u)**.7-.020*r,o:.021+.004*(i%2),ola:.017+.008*r,fase:i*1.25+r*1.4,fuera:.010,sale:.006+.020*r}),ancho:q=>.0520*mez(1,.80,paso(.45,.95,q)),grueso:q=>.0175*mez(1,.90,q),anillos:21,giro:(i%2?.20:-.16),punta:.235,filo:1.95,peso:pesoAtras,color:.40+.18*r,raya:1.5,fase:i})
}
// Capa de arriba: más corta y desigual, rompe la mancha.
for(let i=0;i<10;i++){
 const u=(i+.5)/10,b=mez(1.84,2*PI-1.84,u),a=mez(A-.10,Z+.10,u),r=azar(i*2.3+5.1)
 mechon({camino:caida({a,b,fin:-.19-.13*azar(i*3.1+1.2)-.05*sin(PI*u),o:.033,ola:.019,fase:i*1.4+1,fuera:.009,sale:.010+.020*r}),ancho:q=>.0335*mez(1,.86,paso(.4,.9,q)),grueso:.0130,anillos:19,giro:(i%2?-.26:.24),punta:.34,filo:1.6,peso:pesoAtras,color:.58+.26*r,raya:1.2,fase:i*2,capa:2})
}
// Los de detrás de la oreja: nacen encima y se recogen hacia atrás.
for(const s of [-1,1])for(const [a,b,fin,o,w,k] of [[1.02,1.76,-.31,.026,.043,.3],[1.24,1.84,-.35,.031,.036,1.1],[1.38,1.90,-.24,.038,.026,2.2]]){
 const F=s>0?a:2*PI-a,G=s>0?b:2*PI-b;mechon({camino:caida({a:F,b:G,fin:fin-.03*(s>0?0:1),o,ola:.013,fase:k+s,fuera:.008,sale:.016}),ancho:w,grueso:.0140,anillos:19,giro:-s*.22,punta:.32,filo:1.6,peso:pesoAtras,color:.46+.12*k,raya:1.3,capa:2})
}
// Mechones delante de la oreja.
zona='base'
for(const s of [-1,1]){
 const sube=(a,b,o)=>[.16,.45,.80,1.12].map(q=>domo(s*mez(a,b,paso(.2,1.1,q)),q,o))
 mechon({camino:[...sube(.86,1.12,.024),[s*.2660,.050,.092],[s*.2620,-.018,.104],[s*.2480,-.078,.110],[s*.2340,-.132,.106],[s*.2235,-.186-(s>0?.006:0),.090]],ancho:q=>.0330*mez(1,.86,paso(.4,.8,q)),grueso:.0130,anillos:18,giro:s*.30,punta:.44,filo:1.35,peso:(x,y,z)=>pesoMecha(x,y,z),color:.58,raya:1.3,fase:1+s})
 mechon({camino:[...sube(.98,1.27,.027),[s*.2745,.046,.052],[s*.2735,-.014,.066],[s*.2640,-.058,.078],[s*.2520,-.098-(s<0?.010:0),.082]],ancho:.0235,grueso:.0115,anillos:18,giro:-s*.18,punta:.48,filo:1.3,peso:(x,y,z)=>pesoMecha(x,y,z),color:.74,raya:1.1,fase:2-s,capa:2})
}
// Flequillo recto, de mechones que se montan unos sobre otros.
const frente=(f,fin,o,k)=>{const p=[];for(const q of [.12,.36,.66,.96,1.20])p.push(domo(f*mez(1.12,1,paso(.1,1.1,q)),q,o*(.6+.4*paso(.1,.6,q))+.007*camp(q-.85,.4)));const z=domo(f,1.42,o-.002),e=domo(f*1.01,1.53,o-.010);p.push([z[0],mez(p[4][1],fin,.62),z[2]],[e[0]*1.003+k,fin,e[2]-.001]);return p}
// Cortado a tijera: casi recto, con cada punta a su aire y algún mechón que se cruza.
const TIJERA=[.004,-.004,.007,-.001,.009,.001,-.005,.006,-.002,.008,-.003,.005,0]
for(let i=0;i<13;i++){
 const u=i/12,f=mez(-1.0,1.0,u),r=azar(i*4.1+.7),m=2*abs(u-.5),cae=(i%3-1)*.0075+.0030*(r-.5)
 mechon({camino:frente(f,.0800-.024*m*m-TIJERA[i],.0185+.0060*(i%2)+.0020*r,cae),ancho:q=>mez(.0330,.0375,r)*mez(.84,1,paso(.3,.85,q)),grueso:q=>.0135*mez(1,.62,q),anillos:18,giro:(i%2?.13:-.15),punta:.150,filo:2.7,romo:.24,peso:pesoFleco,color:.42+.26*r,raya:1.7,fase:i*1.3})
}
for(const [f,fin,w,c,k] of [[-.84,.060,.0125,.78,.008],[-.60,.070,.0110,.86,-.010],[-.36,.069,.0135,.74,.009],[-.10,.075,.0120,.84,-.009],[.12,.070,.0125,.70,.011],[.34,.073,.0115,.88,-.008],[.58,.066,.0130,.76,.009],[.82,.061,.0120,.82,-.007]])mechon({camino:frente(f,fin,.0300,k),ancho:w,grueso:.0080,anillos:16,giro:.1,punta:.40,filo:1.45,peso:pesoFleco,color:c,raya:1.2,capa:2})
zona='melena'
// Puntas sueltas que se abren y rompen el contorno.
for(const [a,b,fin,o,w,sale] of [[2.3,2.25,-.37,.036,.0135,.046],[3.6,3.66,-.43,.034,.0140,.038],[4.35,4.38,-.32,.038,.0125,.050],[1.62,1.84,-.35,.034,.0120,.040]])mechon({camino:caida({a,b,fin,o,ola:.022,fase:a*3,fuera:.012,sale}),ancho:w,grueso:.0070,anillos:18,punta:.5,filo:1.3,raiz:.5,peso:pesoAtras,color:.78,raya:.5,capa:3})
// Casquete: el pelo pegado a la cabeza que cierra todo por debajo, hasta la nuca.
// La melena de Anahí se peinó con la piel medida un palmo más arriba (los mechones de debajo quedan metidos en
// la cabeza, como deben): no tocar. El resto de peinados la mide en su sitio, y por eso llama antes a pielAjustada().
let desvio=CABEZA[1];export const pielAjustada=()=>{desvio=0}
const pielEn=(f,y)=>{let a=.02,b=.34;for(let i=0;i<22;i++){const m=(a+b)/2;if(craneo(sin(f)*m,y+desvio,C[2]+cos(f)*m)<0)a=m;else b=m}return (a+b)/2}
const casquete=()=>{
 const v={p:[],n:[],d:[],g:[],w:[],i:[]},NF=44,NQ=16,NB=8
 const nuca=(f,r,e)=>[sin(f)*(r+e),0,C[2]+cos(f)*(r+e)]
 for(let k=0;k<=NQ+NB;k++)for(let j=0;j<=NF;j++){
  const f=-PI+2*PI*j/NF,a=abs(f),fin=a<1.05?mez(1.20,1.24,a/1.05):a<1.52?mez(1.24,1.46,(a-1.05)/.47):mez(1.46,2.10,paso(1.52,1.95,a))
  const q=fin*min(1,k/NQ),p=domo(f,q,.006)
  if(k>NQ){
   // Baja pegado a la piel y se afina en la línea del pelo.
   const w=(k-NQ)/NB,y=mez(p[1],min(p[1],mez(-.050,-.240,paso(1.62,2.70,a))),w),r=pielEn(f,y),z=nuca(f,r,mez(.011,.0015,w**2)),m=1-paso(0,.55,w),P=[mez(z[0],p[0],m),y,mez(z[2],p[2],m)]
   v.p.push(...P);v.n.push(...uni([sin(f),-.35*w,cos(f)]));v.d.push(j%2-.5,.13*fin+.05*w,0);v.g.push(0,-1,0);v.w.push([[B.cabeza,1]]);continue
  }
  const n=uni([(p[0]-C[0])/R[0]**2,(p[1]-C[1])/R[1]**2,(p[2]-C[2])/R[2]**2])
  const b=domo(f,q+.02,.006),T=uni(b.map((x,i)=>x-p[i]))
  v.p.push(...p);v.n.push(...n);v.d.push(j%2-.5,q*.13,0);v.g.push(...T);v.w.push([[B.cabeza,1]])
 }
 for(let k=0;k<NQ+NB;k++)for(let j=0;j<NF;j++){
  const a=k*(NF+1)+j,b=a+1,c=a+NF+1,d=c+1,area=(x,y,z)=>{const P=i=>[v.p[i*3],v.p[i*3+1],v.p[i*3+2]],A=P(x),e=P(y).map((q,i)=>q-A[i]),g=P(z).map((q,i)=>q-A[i]);return hypot(...cruz(e,g))}
  for(const t of [[a,c,b],[b,c,d]])if(area(...t)>1e-6)v.i.push(...t)
 }
 v.c=v.p.map((_,i)=>i%3?0:.26);v.zona='base';return v
}
// ── Recogido para el agua: todo estirado hacia un moño alto ─────────────────
zona='recogido'
const EJE=uni([0,.76,-.65]),sobre=(u,o)=>u.map((v,i)=>C[i]+v*(R[i]+o))
const arco=(a,b,t)=>{const w=Math.acos(lim(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),s=sin(w)||1;return w<1e-4?a:a.map((v,i)=>(v*sin((1-t)*w)+b[i]*sin(t*w))/s)}
export const NACE=sobre(EJE,.014),MONO=NACE.map((v,i)=>v+EJE[i]*.108)
const E1=[1,0,0],E2=cruz(EJE,E1),rueda=(c,a,r,h)=>c.map((v,i)=>v+(E1[i]*cos(a)+E2[i]*sin(a))*r+EJE[i]*h)
const LINEA=tabla([[1.0,.080],[1.25,.044],[1.5,.022],[1.72,-.020],[1.95,-.092],[2.3,-.166],[2.7,-.214],[3.15,-.236]])
const estira=({f,q,o=.012,alza=.012,tuerce=0,entra=-.004,baja=0})=>{
 let a
 if(q===undefined){const y=LINEA(abs(f>PI?f-2*PI:f))+baja,r=pielEn(f,y);a=[sin(f)*(r+.0025),y,C[2]+cos(f)*(r+.0025)]}else a=domo(f,q,entra)
 const u=uni(a.map((v,i)=>(v-C[i])/R[i])),p=[]
 for(const t of [0,.12,.28,.46,.64,.82,1]){const g=t*.955,d=arco(u,EJE,g),e=sobre(d,o+alza*sin(PI*t)+.016*paso(.70,1,t)),w=paso(0,q===undefined?.34:.22,t),k=tuerce*sin(PI*t);p.push(a.map((v,i)=>mez(v,e[i],w)+k*cruz(EJE,d)[i]))}
 return p
}
const fijo=()=>[[B.cabeza,1]],bota=()=>[[B.rodete,1]]
for(let i=0;i<22;i++){const f=mez(1.02,2*PI-1.02,i/21),r=azar(i*2.9+.6),a=abs(PI-f)/2.12;mechon({camino:estira({f,o:.013+.005*(i%2)-.008*camp(f-PI,.42),alza:.009+.004*r-.004*camp(f-PI,.42),tuerce:.010*(r-.5),baja:-.024*r*a-.006*(i%2)}),ancho:q=>mez(.0480,.0170,paso(.18,.95,q))*mez(1,.86,a),grueso:q=>.0128*mez(.10,1,paso(0,.42,q))*mez(1,.75,q),anillos:18,giro:(i%2?.10:-.12),punta:.10,filo:2.4,romo:.5,raiz:.22,nor:c=>uni(c.map((v,j)=>(v-C[j])/R[j]**2)),peso:fijo,color:.34+.30*r,raya:1.9,fase:i*1.7})}
for(let i=0;i<11;i++){const u=i/10,f=mez(-1.06,1.06,u),r=azar(i*5.3+2.2);mechon({camino:estira({f,q:.86-.10*abs(u-.5),entra:-.012,o:.020+.004*(i%2),alza:.008+.004*r,tuerce:.008*(r-.5)}),ancho:q=>mez(.0500,.0180,paso(.15,.95,q)),grueso:q=>.0130*mez(.5,1,paso(0,.25,q))*mez(1,.75,q),anillos:14,giro:(i%2?-.04:.05),punta:.10,filo:2.4,romo:.5,raiz:.95,nor:c=>uni(c.map((v,j)=>(v-C[j])/R[j]**2)),peso:fijo,color:.40+.30*r,raya:1.9,fase:i*2.1,capa:2})}
// El lateral, entre el flequillo y la oreja, también va peinado hacia el moño.
for(const s of [-1,1])for(let i=0;i<5;i++){const r=azar(i*4.4+s+9.1);mechon({camino:estira({f:s*(1.10+.05*i),q:.92+.115*i,entra:-.012,o:.015+.004*(i%2),alza:.008+.004*r,tuerce:.008*(r-.5)}),ancho:q=>mez(.0520,.0180,paso(.15,.95,q)),grueso:q=>.0130*mez(.4,1,paso(0,.25,q))*mez(1,.75,q),anillos:15,giro:(i%2?-.06:.07),punta:.10,filo:2.4,romo:.5,raiz:.85,nor:c=>uni(c.map((v,j)=>(v-C[j])/R[j]**2)),peso:fijo,color:.38+.30*r,raya:1.9,fase:i*2.7,capa:2})}
// Pelos finos por encima, que rompen el peinado liso.
for(let i=0;i<13;i++){const f=mez(1.12,2*PI-1.12,(i+.4)/13),r=azar(i*3.3+7.7);mechon({camino:estira({f,o:.016,alza:.009+.004*r,tuerce:.030*(r-.5)}),ancho:q=>.0110*mez(1,.55,q),grueso:.0060,anillos:14,punta:.30,filo:1.5,raiz:.35,nor:c=>uni(c.map((v,j)=>(v-C[j])/R[j]**2)),peso:fijo,color:.62+.30*r,raya:1,fase:i,capa:2})}
// El moño: mechones gruesos que se enroscan de la base a la coronilla.
const desdeMono=c=>uni(c.map((v,i)=>v-MONO[i]+EJE[i]*.010))
for(let i=0;i<8;i++){
 const r=azar(i*4.7+3.1),p=[];for(let k=0;k<=7;k++){const t=k/7,h=mez(2.55,.05,t**.92),a=i*2*PI/8+t*2.55,w=sin(h);p.push(rueda(MONO,a,(.106+.006*(i%2)+.004*r)*w,.094*cos(h)))}
 mechon({camino:p,ancho:q=>.0500*(.50+.50*sin(PI*lim(.10+.80*q)))*(1+.10*r),grueso:q=>.0235*(.55+.45*sin(PI*lim(.08+.80*q))),anillos:19,giro:.34,punta:.14,filo:2,romo:.30,raiz:.55,nor:desdeMono,peso:bota,color:.36+.34*r,raya:1.7,fase:i*1.9,capa:2})
}
// La vuelta de fuera, que cierra la rosca por abajo.
for(const [a0,la,h0,h1,w,c,g] of [[.4,4.3,1.98,1.62,.0290,.52,.021],[3.5,4.0,1.74,1.32,.0250,.70,.019]]){const p=[];for(let k=0;k<=9;k++){const t=k/9,h=mez(h0,h1,t),a=a0+la*t;p.push(rueda(MONO,a,.121*sin(h),.100*cos(h)))}mechon({camino:p,ancho:w,grueso:g,anillos:26,giro:.12,punta:.22,filo:1.8,romo:.1,raiz:.40,nor:desdeMono,peso:bota,color:c,raya:1.7,fase:a0,capa:2})}
// La nuca se remata con mechones finos que suben pegados a la piel.
for(let i=0;i<15;i++){const f=mez(1.86,2*PI-1.86,(i+.5)/15),r=azar(i*6.1+1.3),c=1-abs(PI-f)/1.3;mechon({camino:estira({f,o:.004,alza:.006,tuerce:.020*(r-.5),baja:-.016-.018*r*c}).slice(0,4),ancho:.0125+.004*r,grueso:.0048,anillos:10,punta:.45,filo:1.6,raiz:.18,nor:c=>uni(c.map((v,j)=>(v-C[j])/R[j]**2)),peso:fijo,color:.30+.25*r,raya:1,fase:i,capa:2})}
// Pelitos que se escapan: del moño y de la nuca.
for(const [a,h,l,k] of [[.7,1.1,.060,1],[2.6,.9,.052,-1],[4.4,1.25,.064,1],[5.4,.6,.046,-1]]){const b=rueda(MONO,a,.098*sin(h),.086*cos(h)),o=desdeMono(b),t=uni(cruz(o,EJE)).map(v=>v*k);mechon({camino:[0,.33,.66,1].map(q=>b.map((v,i)=>v+o[i]*(.012+l*q*.75)+t[i]*l*q*q*1.1+EJE[i]*l*.25*sin(PI*q))),ancho:.0062,grueso:.0042,anillos:10,punta:.6,filo:1.2,raiz:.5,nor:desdeMono,peso:bota,color:.8,raya:.5,capa:3})}
for(const [f,y,l,k] of [[2.55,-.176,.070,.016],[2.92,-.192,.058,-.012],[3.42,-.190,.074,.014],[3.78,-.172,.060,-.014]]){const r=pielEn(f,y);mechon({camino:[0,.3,.65,1].map(q=>{const R0=pielEn(f+k*q*4,max(-.30,y-l*q))+.006+.016*q*q,g=f+k*q*4;return [sin(g)*R0,y-l*q,C[2]+cos(g)*R0]}),ancho:.0075,grueso:.0046,anillos:10,punta:.62,filo:1.2,raiz:.45,peso:fijo,color:.6,raya:.5,capa:3})}
todo.unshift(casquete())
const reune=z=>()=>{
 const m={p:[],n:[],i:[],x:{d:[],g:[],w:[],c:[]}}
 for(const v of todo){if(v.zona!==z)continue;const b=m.p.length/3;for(let i=0;i<v.p.length;i+=3)m.p.push(v.p[i],v.p[i+1]+CABEZA[1],v.p[i+2]);m.n.push(...v.n);for(const i of v.i)m.i.push(i+b)
  m.x.d.push(...v.d);m.x.g.push(...v.g);m.x.w.push(...v.w);m.x.c.push(...v.c)}
 return m
}
// Volumen aproximado de la melena, para que dé sombra a la piel y a la ropa.
export const bulto=(X,Y,Z)=>{
 const x=X,y=Y-CABEZA[1],z=Z
 if(y>.5||y<-.7||abs(x)>.5||abs(z)>.6)return .25
 const q=[x/(R[0]+.024),(y-C[1])/(R[1]+.024),(z-C[2])/(R[2]+.024)],l=hypot(...q),e=(l-1)*.27
 const f=abs(atan2(x,z-C[2]))
 // El domo solo existe por encima del flequillo y por detrás de la oreja.
 const corte=f<1.1?.066:f<1.62?mez(.066,.02,(f-1.1)/.52):-.05
 let d=max(abs(e+.012)-.014,corte-y)
 if(y<.10){const r=hypot(x,z-C[2]),L=lado(f,max(-.58,min(.1,y))),h=hypot(L[0],L[2]-C[2]),g=max(abs(r-h)-.018,(1.74-f)*.26,-.41-y);d=min(d,g)}
 return d
}
export const cabecera={pelo:{y:CABEZA[1],cadenas:cadenas.map(c=>c.map(p=>p.map(v=>+v.toFixed(4)))),fleco:[[-.15,.215,.165],[0,.225,.200],[.15,.215,.165]]}}
const rodete=huevo(...MONO,.112,.108,.110)
export const bultoAgua=(X,Y,Z)=>{const y=Y-CABEZA[1];if(y>.6||y<-.4||abs(X)>.5||abs(Z)>.6)return .25
 const l=hypot(X/(R[0]+.014),(y-C[1])/(R[1]+.014),(Z-C[2])/(R[2]+.014)),a=abs(atan2(X,Z-C[2])),corte=a<1?.10:LINEA(a);return min(max(abs((l-1)*.27+.008)-.010,corte-y),rodete(X,y,Z)+.012)}
// Coletero de tela fruncida y la misma margarita del sombrero.
const enMono=(x,y,z)=>{const d=[x-NACE[0],y-NACE[1],z-NACE[2]],h=d[0]*EJE[0]+d[1]*EJE[1]+d[2]*EJE[2],a=d[0]*E1[0]+d[1]*E1[1]+d[2]*E1[2],b=d[0]*E2[0]+d[1]*E2[1]+d[2]*E2[2];return [a,b,h]}
const coletero=(x,y,z)=>{const [a,b,h]=enMono(x,y,z),g=atan2(b,a),r=hypot(a,b)-.0660,k=h-.0240;return (hypot(r,k*.86)-.0235-.0040*sin(17*g+1.4*sin(3*g))-.0016*sin(29*g+2*atan2(k,r)))*.72}
const GF=-.62,DF=[cos(GF),sin(GF)],flor=f=>(x,y,z)=>{const [a,b,h]=enMono(x,y,z),n=a*DF[0]+b*DF[1]-.0910,t=-a*DF[1]+b*DF[0];return f(t,h-.0290,n)}
const cajaM=[-.13,CABEZA[1]+.14,-.34,.15,CABEZA[1]+.38,-.07],tela=(n,f,tipo,color)=>({n,g:'ropa',zona:'banador',viste:'agua',tipo,color,f:mueve(f,0,CABEZA[1],0),caja:cajaM,h:.0036,error:.0009,pesos:bota})
const hebra=(n,o)=>({n,g:'pelo',zona:n,tipo:0,hecha:reune(n),alcance:.075,fuerza:1.15,desde:.003,viste:'pelo',...o})
export const piezas=[hebra('melena'),hebra('base'),hebra('recogido',{viste:'agua',error:.0006}),
 {...tela('coletero',coletero,0,0xff6247),costo:3},{...tela('florMono',flor(margarita(9,.0360,.0098)),6,0xfffbf0),h:.0024},{...tela('botonMono',flor(huevo(0,0,.0085,.0120,.0120,.0080)),0,0xffbb3a),h:.0024}]
// Las mismas tijeras peinan a los vecinos y al personaje que se crea al llegar.
export const enZona=(z,f)=>{const antes=zona;zona=z;f();zona=antes}
export {azar,C,R,E1,E2,EJE,lado,domo,caida,frente,estira,mechon,casquete,pielEn,rueda,desdeMono,pesoAtras,pesoFleco,pesoMecha,fijo,bota,reune,todo,uni,sobre,arco,coletero,cajaM}
