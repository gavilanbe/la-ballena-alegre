// La melena: mechones en capas, cada uno barrido por su camino, con su raya, su dirección y su peso.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,exp,floor,lim,mez,paso,camp,smin,smax,bola,tabla,curva} from './sdf.mjs'
import {HUESOS,INDICE as B} from './huesos.mjs'
import {CABEZA,cabeza as craneo} from './cuerpo.mjs'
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
export const TRAMO=.098,NUDOS=6,Y0=-.020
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
function mechon({camino,ancho,grueso,anillos=16,giro=0,raya=2.5,fase=0,peso,color=.5,punta=.34,raiz=.30,capa=1,filo=1.7,romo=0}){
 const f=curva(camino),N=anillos,OUT=7,IN=3,M=OUT+IN,v={p:[],n:[],d:[],g:[],w:[],i:[]},id=azar(todo.length*3.7+.31)
 const largoT=(()=>{let s=0,a=f(0);for(let i=1;i<=30;i++){const b=f(i/30);s+=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);a=b}return s})()
 let ant=null
 const pos=[]
 for(let k=0;k<=N;k++){
  // Más anillos hacia la punta, que es donde se afila.
  const t=k/N,q=1-(1-t)**1.25,c=f(q),e=.012,T=uni(mezv(f(min(1,q+e)),f(max(0,q-e)),0).map((x,i)=>x-f(max(0,q-e))[i]))
  let n=fuera(c);const h=n[0]*T[0]+n[1]*T[1]+n[2]*T[2];n=uni(n.map((x,i)=>x-T[i]*h));let b=cruz(T,n)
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
 v.c=v.p.map((_,i)=>i%3?0:color);v.capa=capa;todo.push(v);return v
}
// Camino de un mechón que nace en el remolino y cae por detrás.
const caida=({a,b,fin,o=.024,ola=.010,fase=0,fuera:F=.010,sale=0,nace=.14})=>{
 const p=[]
 for(const q of [nace,.42,.78,1.12,1.42]){const f=mez(a,b,paso(.35,1.75,q));p.push(domo(f,q,o*(.55+.45*paso(.1,.7,q))+.012*camp(q-.7,.5)))}
 const n=max(4,Math.round((-.02-fin)/.075))
 for(let i=1;i<=n;i++){
  const t=i/n,y=mez(.015,fin,t),w=paso(.05,.6,t),f=b+(ola*sin(5.2*t+fase)*w)/.24,q=lado(f,y),u=[sin(f),0,cos(f)],k=o-.022+F*w*sin(4.1*t+fase*1.7)+sale*t**3
  p.push([q[0]+u[0]*k,y,q[2]+u[2]*k])
 }
 return p
}
const A=1.62,Z=2*PI-A
// Capa de dentro: ancha y oscura, tapa los huecos y se ve por delante del cuello.
for(let i=0;i<8;i++){const u=i/7,b=mez(1.86,2*PI-1.86,u),a=mez(1.55,2*PI-1.55,u);mechon({camino:caida({a,b,fin:-.300-.045*sin(PI*u)-.020*azar(i+2),o:.007,ola:.010,fase:i*2.1,nace:.22}),ancho:q=>.084*mez(1,.80,paso(.45,1,q)),grueso:.0085,anillos:14,punta:.17,filo:2.1,peso:pesoDentro,color:.12,capa:0,raya:1.5})}
// Capa principal: el largo de la melena, en curva suave de lado a lado.
for(let i=0;i<11;i++){
 const u=i/10,b=mez(1.80,2*PI-1.80,u),a=mez(A-.16,Z+.16,u),r=azar(i*1.7+.4)
 mechon({camino:caida({a,b,fin:-.452-.082*sin(PI*u)**.7-.024*r,o:.021+.004*(i%2),ola:.017+.008*r,fase:i*1.25+r*1.4,fuera:.010,sale:.006+.020*r}),ancho:q=>.0520*mez(1,.80,paso(.45,.95,q)),grueso:q=>.0175*mez(1,.90,q),anillos:21,giro:(i%2?.20:-.16),punta:.235,filo:1.95,peso:pesoAtras,color:.40+.18*r,raya:1.5,fase:i})
}
// Capa de arriba: más corta y desigual, rompe la mancha.
for(let i=0;i<10;i++){
 const u=(i+.5)/10,b=mez(1.84,2*PI-1.84,u),a=mez(A-.10,Z+.10,u),r=azar(i*2.3+5.1)
 mechon({camino:caida({a,b,fin:-.20-.17*azar(i*3.1+1.2)-.06*sin(PI*u),o:.033,ola:.019,fase:i*1.4+1,fuera:.009,sale:.010+.020*r}),ancho:q=>.0335*mez(1,.86,paso(.4,.9,q)),grueso:.0130,anillos:19,giro:(i%2?-.26:.24),punta:.34,filo:1.6,peso:pesoAtras,color:.58+.26*r,raya:1.2,fase:i*2,capa:2})
}
// Los de detrás de la oreja: nacen encima y se recogen hacia atrás.
for(const s of [-1,1])for(const [a,b,fin,o,w,k] of [[1.02,1.76,-.35,.026,.043,.3],[1.24,1.84,-.40,.031,.036,1.1],[1.38,1.90,-.26,.038,.026,2.2]]){
 const F=s>0?a:2*PI-a,G=s>0?b:2*PI-b;mechon({camino:caida({a:F,b:G,fin:fin-.03*(s>0?0:1),o,ola:.013,fase:k+s,fuera:.008,sale:.016}),ancho:w,grueso:.0140,anillos:19,giro:-s*.22,punta:.32,filo:1.6,peso:pesoAtras,color:.46+.12*k,raya:1.3,capa:2})
}
// Mechones delante de la oreja.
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
// Puntas sueltas que se abren y rompen el contorno.
for(const [a,b,fin,o,w,sale] of [[2.3,2.25,-.43,.036,.0135,.050],[3.6,3.66,-.50,.034,.0140,.042],[4.35,4.38,-.37,.038,.0125,.054],[1.62,1.84,-.41,.034,.0120,.044]])mechon({camino:caida({a,b,fin,o,ola:.022,fase:a*3,fuera:.012,sale}),ancho:w,grueso:.0070,anillos:18,punta:.5,filo:1.3,raiz:.5,peso:pesoAtras,color:.78,raya:.5,capa:3})
// Casquete: el pelo pegado a la cabeza que cierra todo por debajo, hasta la nuca.
const pielEn=(f,y)=>{let a=.02,b=.34;for(let i=0;i<22;i++){const m=(a+b)/2;if(craneo(sin(f)*m,y+CABEZA[1],C[2]+cos(f)*m)<0)a=m;else b=m}return (a+b)/2}
const casquete=()=>{
 const v={p:[],n:[],d:[],g:[],w:[],i:[]},NF=44,NQ=16,NB=6
 const nuca=(f,r,e)=>[sin(f)*(r+e),0,C[2]+cos(f)*(r+e)]
 for(let k=0;k<=NQ+NB;k++)for(let j=0;j<=NF;j++){
  const f=-PI+2*PI*j/NF,a=abs(f),fin=a<1.05?mez(1.20,1.24,a/1.05):a<1.52?mez(1.24,1.46,(a-1.05)/.47):mez(1.46,2.10,paso(1.52,1.95,a))
  const q=fin*min(1,k/NQ),p=domo(f,q,.006)
  if(k>NQ){
   // Baja pegado a la piel y se afina en la línea del pelo.
   const w=(k-NQ)/NB,y=mez(p[1],min(p[1],mez(-.050,-.176,paso(1.66,2.45,a))),w),r=pielEn(f,y),z=nuca(f,r,mez(.011,.0015,w**2)),m=1-paso(0,.55,w),P=[mez(z[0],p[0],m),y,mez(z[2],p[2],m)]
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
 v.c=v.p.map((_,i)=>i%3?0:.26);return v
}
todo.unshift(casquete())
const reune=()=>{
 const m={p:[],n:[],i:[],x:{d:[],g:[],w:[],c:[]}}
 for(const v of todo){const b=m.p.length/3;for(let i=0;i<v.p.length;i+=3)m.p.push(v.p[i],v.p[i+1]+CABEZA[1],v.p[i+2]);m.n.push(...v.n);for(const i of v.i)m.i.push(i+b)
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
 if(y<.10){const r=hypot(x,z-C[2]),L=lado(f,max(-.58,min(.1,y))),h=hypot(L[0],L[2]-C[2]),g=max(abs(r-h)-.018,(1.74-f)*.26,-.47-y);d=min(d,g)}
 return d
}
export const cabecera={pelo:{y:CABEZA[1],cadenas:cadenas.map(c=>c.map(p=>p.map(v=>+v.toFixed(4)))),fleco:[[-.15,.215,.165],[0,.225,.200],[.15,.215,.165]]}}
export const piezas=[{n:'melena',g:'pelo',tipo:0,hecha:reune,alcance:.075,fuerza:1.15,desde:.003,viste:'pelo'}]
