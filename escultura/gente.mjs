// El vestuario del camping: peinados, ropa, calzado y complementos que comparten los
// vecinos y el personaje que se crea al llegar. Todo sobre el cuerpo de Anahí.
// El «color» de cada pieza es una ranura, que se pinta al vestir a cada cual:
// 1 y 2 arriba · 3 y 4 abajo · 5 y 6 calzado · 7 y 8 cabeza · 9 cuero · 10 metal · 11 blanco
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,huevo,caja,hueso,tubo,torneado,mueve,gira,tabla,curva,gradiente,matriz,aplica,floor} from './sdf.mjs'
import {INDICE as B,HUESOS,HOMBRO,MUSLO,PIERNA,BRAZO,L,CADERA as Y} from './huesos.mjs'
import * as cuerpo from './cuerpo.mjs'
import * as ropa from './ropa.mjs'
import * as blusa from './blusa.mjs'
import * as bano from './bano.mjs'
import * as sombrero from './sombrero.mjs'
import {cruz3,pe,lamina} from './laminas.mjs'
import * as P from './pelo.mjs'
const {N,enBrazo,enPierna,pesoPierna,brazoLocal,piernaLocal,CABEZA,zCara,rostro}=cuerpo
const {talle,macizo,arrugas,largoManga,pesoTorso,baja,cinturilla,arrugaPantalon,pesoPantalon,enPie,cajaPie,pesoPie,planta,lomo}=ropa
P.pielAjustada()
const {azar,domo,caida,mechon,pielEn,estira,enZona,todo,pesoAtras,pesoFleco,pesoMecha,fijo,bota,uni,sobre,arco,EJE,NACE,MONO,rueda,desdeMono,C}=P
const Hy=CABEZA[1],w2=[-1,1]
const por=m=>Object.fromEntries(m.piezas.map(p=>[p.n,p])),R=por(ropa),BL=por(blusa),BA=por(bano),SO=por(sombrero),CU=por(cuerpo)
export const piezas=[]
const pon=(zona,g,p,o={})=>piezas.push({...p,...o,g,zona,viste:o.viste||zona})

// ── Láminas ─────────────────────────────────────────────────────────────────
// Telas, cintas y viseras descritas por su superficie media f(u,v), con su grosor
// y el canto redondo. Lo fino sale limpio, cosa que un volumen no consigue.
// Posar un punto sobre una superficie, y caminar por ella: así caen cuellos y solapas.
const posa=(S,p,o=0)=>{let q=p.slice();for(let k=0;k<14;k++){const d=S(...q)-o;if(abs(d)<1e-5)break;const g=gradiente(S,...q);q=q.map((v,i)=>v-g[i]*d/max(.5,g[3]))}return q}
const camina=(S,p,dir,largo,n,o)=>{let q=posa(S,p,o),d=dir;const l=[q],h=largo/n/3;for(let k=1;k<=n*3;k++){const g=gradiente(S,...q),a=pe(d,g);d=uni(d.map((v,i)=>v-g[i]*a));q=posa(S,q.map((v,i)=>v+d[i]*h),o);if(k%3===0)l.push(q)}return l}
// Sigue la línea donde el corte F2=0 cruza la tela F1=0, y pone encima un ribete redondo.
const bordea=(F1,F2,p0,sentido=1,h=.006)=>{
 const fija=p=>{for(let k=0;k<12;k++){const a=gradiente(F1,...p),b=gradiente(F2,...p),d1=F1(...p),d2=F2(...p);if(abs(d1)+abs(d2)<2e-5)break;const A=a[3]**2,Z=b[3]**2,M=pe(a,b)*a[3]*b[3],D=max(1e-6,A*Z-M*M),u=(-d1*Z+d2*M)/D,v=(-d2*A+d1*M)/D;p=p.map((q,i)=>q+lim(a[i]*a[3]*u+b[i]*b[3]*v,-.01,.01))}return p}
 let p=fija(p0);const l=[p];for(let i=0;i<400;i++){const a=gradiente(F1,...p),b=gradiente(F2,...p),t=uni(cruz3(a.slice(0,3),b.slice(0,3)));p=fija(p.map((q,e)=>q+t[e]*h*sentido));if(i>8&&hypot(...p.map((q,e)=>q-l[0][e]))<h*.8)break;l.push(p)}
 return l
}
const vivo=(F1,F2,p0,{r=.0046,n=72,m=8,plano=.78,alza=.0008}={})=>()=>{
 const l=bordea(F1,F2,p0),A=[0];for(let i=1;i<=l.length;i++)A.push(A[i-1]+hypot(...l[i%l.length].map((v,e)=>v-l[i-1][e])));const T=A[l.length]
 let P0=Array.from({length:n},(_,k)=>{const q=k/n*T;let i=1;while(A[i]<q)i++;const t=(q-A[i-1])/(A[i]-A[i-1]||1);return l[i-1].map((v,e)=>mez(v,l[i%l.length][e],t))});for(let k=0;k<2;k++)P0=P0.map((p,i)=>p.map((v,e)=>(P0[(i+n-1)%n][e]+2*v+P0[(i+1)%n][e])/4))
 const o={p:[],n:[],i:[],d:[]};P0.forEach((p,i)=>{const t=uni(P0[(i+1)%n].map((v,e)=>v-P0[(i+n-1)%n][e])),g=gradiente(F1,...p).slice(0,3),a=pe(g,t),N1=uni(g.map((v,e)=>v-t[e]*a)),b=cruz3(t,N1);for(let j=0;j<m;j++){const h=j/m*2*PI,c=cos(h),s=sin(h);o.p.push(...p.map((v,e)=>v+N1[e]*alza+r*(b[e]*c+N1[e]*s*plano)));o.n.push(...uni(b.map((v,e)=>v*c*plano+N1[e]*s)));o.d.push(0,0,0)}})
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,c=((i+1)%n)*m+j,d=((i+1)%n)*m+(j+1)%m;o.i.push(a,b,c,c,b,d)}
 const V3=i=>o.p.slice(i*3,i*3+3),[a,b,c]=o.i,q=cruz3(V3(b).map((v,e)=>v-V3(a)[e]),V3(c).map((v,e)=>v-V3(a)[e]));if(pe(q,o.n.slice(a*3,a*3+3))<0)for(let i=0;i<o.i.length;i+=3)[o.i[i+1],o.i[i+2]]=[o.i[i+2],o.i[i+1]]
 return o
}
const telaEntre=filas=>{const n=filas.length-1;return (u,v)=>{const q=u*n,i=min(n-1,floor(q)),t=q-i,a=filas[i](v),b=filas[i+1](v);return a.map((x,e)=>mez(x,b[e],t))}}

// Una lámina con sus datos propios (costuras, dibujo) en vez de sus coordenadas.
const conDato=(f,q)=>()=>{const m=f();for(let i=0;i<m.p.length;i+=3){const d=q(m.p[i],m.p[i+1],m.p[i+2],m.d[i],m.d[i+1]);for(let e=0;e<3;e++)m.d[i+e]=d[e]}return m}

// ── Peinados ────────────────────────────────────────────────────────────────
// Punto del cuero cabelludo: baja del remolino por la dirección f; pasado el
// domo sigue pegado a la nuca.
const cuero=(f,s,o)=>{if(s<=1.5)return domo(f,s,o);const y=.063-(s-1.5)*.26,r=pielEn(f,y)+o;return [sin(f)*r,y,C[2]+cos(f)*r]}
const tira=(f0,f1,s0,s1,o0,o1,{n=6,alza=0,cola=0}={})=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return cuero(mez(f0,f1,t),mez(s0,s1,t),mez(o0,o1,t)+alza*sin(PI*t)+cola*t**3)})
const radial=c=>uni(c.map((v,j)=>(v-C[j])/P.R[j]**2))
const cruza=(a,b,o,alza,cae=0)=>{const d=([f,q])=>{const p=domo(f,q,0);return uni(p.map((v,i)=>(v-C[i])/P.R[i]))},A=d(a),Z=d(b);return [0,.18,.38,.58,.78,1].map(t=>{const p=sobre(arco(A,Z,t),o+alza*sin(PI*t)-.008*t**4);p[1]-=cae*t**3;return p})}
const cerdas=(n,f)=>{for(let i=0;i<n;i++)f(i,azar(i*3.71+todo.length*.37),n>1?i/(n-1):0)}
// ── Dónde nace el pelo ──
// Altura de la línea en cada dirección (0 delante, π detrás): frente con entradas, sien,
// patilla, por encima de la oreja y nuca. La misma cuenta pinta el borde en persona-tela.js.
export const nace=a=>{let y=mez(.137,.150,paso(.10,.62,a));y=mez(y,-.026,paso(1.04,1.20,a));y=mez(y,.024,paso(1.33,1.42,a));y=mez(y,-.055,paso(1.66,1.84,a));return mez(y,-.190,paso(1.82,2.75,a))}
const enCuero=(f,y)=>{if(y<=.063)return 1.5+(.063-y)/.26;let a=.2,b=1.5;for(let i=0;i<22;i++){const m=(a+b)/2;if(domo(f,m,0)[1]>y)a=m;else b=m}return (a+b)/2}
const LS=(()=>{const T=[],n=512;for(let i=0;i<=n;i++)T.push(enCuero(i/n*PI,nace(i/n*PI)));return f=>{const a=abs(atan2(sin(f),cos(f)))/PI*n,i=min(n-1,Math.floor(a));return mez(T[i],T[i+1],a-i)}})()
const FILOS=[0,.14,.28,.42,.56,.70,.84,.94,1.02,1.07,1.12,1.17,1.22,1.28,1.33,1.37,1.41,1.46,1.54,1.62,1.68,1.74,1.80,1.88,1.98,2.10,2.24,2.40,2.58,2.78,2.98,PI]
// El pelo pegado a la cabeza: cierra todo por debajo y muere sin escalón en la línea.
const cubre=({alto=.009,arriba=()=>0}={})=>{
 const v={p:[],n:[],d:[],g:[],w:[],i:[]},A=[...FILOS.slice(1).reverse().map(a=>-a),...FILOS],NF=A.length-1,NQ=24
 for(let k=0;k<=NQ;k++)for(let j=0;j<=NF;j++){
  // Entra en la piel con decisión, un poco más abajo de la línea: así el corte es limpio.
  // Donde no hay nada que cubrir se hunde: si no, quedaría una pestaña de canto en la frente.
  const f=A[j],t=1-(1-k/NQ)**1.25,s0=arriba(f),s1=max(s0,LS(f)+.034),s=mez(s0,s1,t),o=(alto*(1-paso(.70,.965,t))-.0085*paso(.94,1,t))*(s0?paso(0,.18,t):1)-.022*(1-paso(.0,.05,s1-s0)),p=cuero(f,s,o),b=cuero(f,s+.03,o),T=uni(b.map((x,i)=>x-p[i]))
  const n=s<1.5?uni([(p[0]-C[0])/P.R[0]**2,(p[1]-C[1])/P.R[1]**2,(p[2]-C[2])/P.R[2]**2]):uni([sin(f),-.25,cos(f)])
  v.p.push(...p);v.n.push(...n);v.d.push(3,s*.13,0);v.g.push(...T);v.w.push(fijo())
 }
 for(let k=0;k<NQ;k++)for(let j=0;j<NF;j++){const a=k*(NF+1)+j,b=a+1,c=a+NF+1,d=c+1,Q=i=>[v.p[i*3],v.p[i*3+1],v.p[i*3+2]],area=(x,y,z)=>{const O=Q(x);return hypot(...cruz3(Q(y).map((q,i)=>q-O[i]),Q(z).map((q,i)=>q-O[i])))};for(const t of [[a,c,b],[b,c,d]])if(area(...t)>1e-7)v.i.push(...t)}
 v.c=v.p.map((_,i)=>i%3?0:.24);v.zona=ZZ;todo.push(v)
}
// Direcciones repartidas a lo largo de la línea del pelo, no por ángulo: en la sien, que baja a plomo, hacen falta más.
const LINEA=(()=>{const n=720,A=[0];let a=cuero(-PI,LS(-PI),0);for(let i=1;i<=n;i++){const f=-PI+2*PI*i/n,b=cuero(f,LS(f),0);A.push(A[i-1]+hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));a=b}return u=>{const q=lim(u)*A[n];let i=1;while(i<n&&A[i]<q)i++;return -PI+2*PI*(i-1+(q-A[i-1])/max(1e-9,A[i]-A[i-1]))/n}})()
let ZZ='';const peinado=(z,f,o={})=>{ZZ=z;enZona(z,()=>{cubre(o);f()})}
// Pelo corto: hiladas que se montan como tejas y se afinan hasta la línea.
const corto=(filas,{o=.013,ancho=.031,grueso=.0100,tuerce=.22,peina=0,arriba=()=>0,claro=0}={})=>{for(const [k0,k1,n,a0] of filas)cerdas(n,(i,r,u)=>{
 const f=mez(a0,2*PI-a0,u),g=f+(r-.5)*tuerce+peina*(f<PI?1:-1),fin=paso(.90,1.02,k1),p=[0,.22,.48,.76,1].map(q=>{const x=mez(f,g,q),t=arriba(x);return cuero(x,mez(t,max(t,LS(x)),mez(k0,k1+.05*(r-.5),q)),mez(.25*o,o,paso(0,.4,q))*mez(1,.18,fin*paso(.45,1,q)))})
 mechon({camino:p,ancho:ancho*(.85+.3*r)*mez(1,.80,fin),grueso:grueso*mez(1,.62,fin),anillos:9,giro:(r-.5)*.45,punta:.55,filo:1.5,peso:fijo,color:.34+.30*r+claro,fase:i*1.9,raya:2})})}
const LADOS=[[.80,1.02,31,1.06],[.63,.90,27,1.05],[.46,.74,20,1.02]]

peinado('revuelto',()=>{ // niño con remolino
 corto(LADOS,{o:.017,ancho:.034,tuerce:.42})
 cerdas(12,(i,r,u)=>{const f=mez(-2.2,2.2,u)+(r-.5)*.3;mechon({camino:tira(f+.9,f+.2,.06,.78+.1*r,.016,.030,{alza:.008,cola:.020}),ancho:.040,grueso:.0150,anillos:10,giro:.25*(i%2?1:-1),punta:.50,filo:1.5,peso:fijo,color:.40+.34*r,fase:i})})
 cerdas(9,(i,r,u)=>{const f=mez(-.98,.98,u),x=f+.26;mechon({camino:[...tira(f-.25,x-.10,.34,1.10,.020,.030,{n:4}),cuero(x-.02,1.30,.028+.006*(i%2)),cuero(x+.10,1.46+.05*(i%3-1),.030+.012*r)],ancho:.037,grueso:.0140,anillos:12,giro:i%2?.2:-.2,punta:.46,filo:1.6,peso:pesoFleco,color:.46+.28*r,fase:i*1.3})})
 for(const [f,g] of [[2.6,.5],[3.4,-.4],[3.0,.1]])mechon({camino:[cuero(f,.10,.012),cuero(f,.22,.040),cuero(f+g*.3,.36,.068),cuero(f+g*.6,.50,.078)],ancho:.016,grueso:.010,anillos:9,punta:.7,filo:1.3,peso:fijo,color:.6})
})
peinado('raya',()=>{ // peinado a un lado
 corto(LADOS,{o:.012,ancho:.030,peina:.10})
 cerdas(13,(i,r,u)=>{const a=[mez(-.66,-2.9,u),mez(1.02,.46,paso(0,.6,u))],b=[mez(.62,2.75,u),mez(1.30,1.30,u)];mechon({camino:cruza(a,b,.016+.005*(i%2),mez(.036,.014,u)),ancho:mez(.043,.050,u),grueso:.0165,anillos:13,giro:-.22,punta:.30,filo:1.8,peso:i<4?pesoFleco:fijo,color:.38+.32*r,fase:i*1.7,raya:2.4})})
 cerdas(6,(i,r,u)=>{const f=mez(-.70,-2.6,u);mechon({camino:tira(f+.06,f-.10,mez(1.02,.50,u),1.38,.012,.013,{alza:.004}),ancho:.040,grueso:.0120,anillos:9,giro:.2,punta:.45,filo:1.6,peso:fijo,color:.34+.26*r,fase:i})})
 cerdas(3,(i,r)=>mechon({camino:cruza([-.62+.05*i,1.10-.05*i],[.80+.10*i,1.30+.04*i],.022+.004*i,.034),ancho:.022,grueso:.0130,anillos:12,giro:-.35,punta:.45,filo:1.5,peso:pesoFleco,color:.62+.10*r}))
})
peinado('tupe',()=>{ // con volumen delante
 corto(LADOS,{o:.011,ancho:.029,peina:.12})
 cerdas(11,(i,r,u)=>{const f=mez(-.92,.92,u),k=1-abs(f)*.45;mechon({camino:[cuero(f,1.23,-.004),cuero(f+.05,1.17,.050*k),cuero(f+.13,1.01,.098*k+.010*r),cuero(f+.26,.76,.112*k+.008*(i%2)),cuero(f*1.15+.42,.48,.080),cuero(f*1.5+.7,.30,.036)],ancho:.041,grueso:.0170,anillos:14,giro:(i%2?.18:-.18),punta:.40,filo:1.6,raiz:.4,peso:fijo,color:.42+.34*r,fase:i*1.5})})
 cerdas(12,(i,r,u)=>{const f=mez(1.25,2*PI-1.25,u);mechon({camino:tira(f*.98,f,.16,1.06,.024,.014),ancho:.050,grueso:.014,anillos:9,punta:.45,filo:1.6,peso:fijo,color:.36+.25*r,fase:i})})
 mechon({camino:[cuero(.42,1.14,.040),cuero(.46,1.24,.046),cuero(.54,1.36,.036),cuero(.60,1.43,.026)],ancho:.012,grueso:.008,anillos:8,punta:.7,filo:1.3,peso:pesoFleco,color:.7})
})
// Rizos: cada uno es un caracol que nace en la cabeza y se abre hacia fuera.
const caracol=(f,s,radio,alto,sentido,peso,color,grosor)=>{
 const c=cuero(f,s,0),n=s<1.5?uni([(c[0])/P.R[0],(c[1]-C[1])/P.R[1],(c[2]-C[2])/P.R[2]]):uni([sin(f),-.12,cos(f)]),t=uni([cos(f),0,-sin(f)]),b=uni([n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]),a0=f*5+s*7,p=[]
 for(let k=0;k<=9;k++){const q=k/9,g=a0+sentido*q*7.4,r=radio*(1-.62*q),h=mez(-.004,alto,q**.8);p.push(c.map((v,i)=>v+(t[i]*cos(g)+b[i]*sin(g))*r+n[i]*h))}
 mechon({camino:p,ancho:grosor,grueso:grosor*.72,anillos:13,giro:.5,punta:.22,filo:1.8,raiz:.6,peso,color,nor:()=>n,raya:1.6,fase:f})
}
// Se aprietan y se achican hacia la nuca y las patillas.
const rizada=(zona,o,rad,g,baja,junta)=>peinado(zona,()=>{
 const puestos=[],N=1500;for(let i=0;i<N;i++){const f=(i*2.399963)%(2*PI),k=sqrt((i+.5)/N)*.985,F=f>PI?f-2*PI:f,a=abs(F),q=mez(1,baja,paso(1.25,2.1,a)*paso(.50,.95,k)),s=LS(F)*k,p=cuero(F,s,0);if(puestos.some(o=>hypot(p[0]-o.p[0],p[1]-o.p[1],p[2]-o.p[2])<junta*(q+o.q)*.5))continue;puestos.push({p,F,s,k,q})}
 puestos.forEach(({F,s,k,q},i)=>{const r=azar(i*5.3+zona.length);caracol(F,s,rad*(.86+.32*r)*q,o*(.70+.55*r)*q,i%2?1:-1,k>.72&&cos(F)>.4?pesoFleco:fijo,.30+.46*r,g*mez(.70,1,q))})
},{alto:.012})
rizada('rizos',.036,.044,.0245,.62,.0640);rizada('afro',.082,.052,.0275,.92,.0680)
// Cortina: del nacimiento de la raya hacia la sien, y de ahí para abajo, con la misma onda que la melena.
const onda=(t,f)=>sin(9.6*t+f)*paso(.05,.45,t)
const cortina=(s,x,fin,o,ancho,peso,r,{sale=0,ola=0,fase=0}={})=>{const p=[domo(s*.10+x*.2,.30,o*.7),domo(s*.55,.74,o+.010),domo(s*.98,1.12,o+.010)],n=6;for(let i=0;i<=n;i++){const t=i/n,y=mez(.050,fin,t),w=ola*onda(t,fase);p.push([s*(mez(.2700,.236+sale,paso(.25,1,t))+o*.3+.35*w),y,mez(.092,.076,t)-.03*x+w])}
 mechon({camino:p,ancho:q=>ancho*mez(1,.86,paso(.5,1,q)),grueso:.0145,anillos:20,giro:s*.26,punta:.22,filo:2.0,romo:.10,peso,color:.40+.30*r,fase:r*6})}
const media=(n,fin,varia,o,ola,ancho,sale,x={})=>cerdas(n,(i,r,u)=>{const e=x.desde??1.72,b=mez(e,2*PI-e,u),a=mez(e-.27,2*PI-e+.27,u);mechon({camino:caida({a,b,fin:fin-varia*sin(PI*u)-.02*r,o:o+.004*(i%2),ola,fase:x.junta?x.junta*u+.5*r:i*1.3+r,fuera:x.fuera??.010,sale:sale*(.6+.6*r),frec:x.frec,tramo:x.tramo}),ancho:q=>ancho*mez(1,x.cierra??.82,paso(.4,.95,q)),grueso:x.grueso||.0165,anillos:x.anillos||15,giro:i%2?.2:-.2,punta:x.punta||.26,filo:x.filo||1.9,romo:x.romo??.10,peso:pesoAtras,color:.34+.34*r,fase:i})})
// Raya en medio: nace en la raya, cruza la cabeza hasta la sien y de ahí cae con su onda.
const partida=(s,q0,ft,fin,{o=.020,ola=.014,frec=9.6,fase=0,sale=.010,ancho=.05,peso=pesoMecha,color=.5,punta=.22,romo=.10}={})=>{
 const d=p=>uni(p.map((v,i)=>(v-C[i])/P.R[i])),A=d(domo(s*.055/max(.35,sin(q0)),q0,0)),Z=d(domo(s*ft,1.44,0)),p=[0,.15,.34,.56,.78,1].map(t=>sobre(arco(A,Z,t),o*mez(.30,1,paso(0,.30,t))+.012*sin(PI*t))),y0=p[5][1],n=max(4,Math.round((y0-fin)/.048))
 for(let i=1;i<=n;i++){const t=i/n,y=mez(y0,fin,t),w=paso(.04,.40,t),g=s*(ft+(ola*sin(frec*t+fase)*w)/.24),q=P.lado(g,y),k=o-.024+.006*w*sin(frec*t+fase+1.4)+sale*t**2;p.push([q[0]+sin(g)*k,y,q[2]+cos(g)*k])}
 return mechon({camino:p,ancho:q=>ancho*mez(1,.88,paso(.5,1,q)),grueso:q=>.0150*mez(.35,1,paso(0,.22,q)),nor:p=>{const a=paso(.10,-.02,p[1]),u=radial(p);return uni([mez(u[0],p[0]/.07,a),u[1]*(1-a),mez(u[2],(p[2]-C[2])/.07,a)])},anillos:24,giro:s*.14,punta,filo:2.0,romo,raiz:.55,peso,color,fase:fase*2+q0})
}
// Flequillo a tijera, con algún mechón suelto que se cruza
const flequillo=(n=11,baja=0)=>{cerdas(n,(i,r,u)=>{const f=mez(-1,1,u),m=2*abs(u-.5);mechon({camino:P.frente(f,.0790-baja-.022*m*m-[.004,-.004,.006,0][i%4],.0190+.0060*(i%2),(i%3-1)*.007),ancho:.0420*(.9+.2*r),grueso:.0135,anillos:14,giro:i%2?.13:-.15,punta:.16,filo:2.6,romo:.24,peso:pesoFleco,color:.42+.26*r,raya:1.7,fase:i*1.3})})
 for(const [f,y,k] of [[-.62,.066,.010],[-.22,.071,-.009],[.16,.068,.011],[.55,.064,-.010]])mechon({camino:P.frente(f,y-baja,.031,k),ancho:.0120,grueso:.0085,anillos:13,giro:.2,punta:.40,filo:1.6,peso:pesoFleco,color:.78,fase:f})}
const mechas=(fin,n=2,mete=0)=>{for(const s of w2)cerdas(n,(i,r)=>mechon({camino:[domo(s*.86,.45,.02),domo(s*1.05,.95,.026),[s*(.267+.008*i),.050,.080-.034*i],[s*(.264+.009*i),-.018,.090-.034*i],[s*(.250+.010*i),-.085,.094-.032*i],[s*(.232+.012*i-mete),fin+.02*i,.078-.026*i+mete*.6]],ancho:.036,grueso:.0130,anillos:14,giro:s*.2,punta:.24,filo:2.1,romo:.14,peso:pesoMecha,color:.42+.25*r}))}
// Media melena recta: cubre las orejas y mete las puntas hacia el cuello
peinado('melenita',()=>{const x={punta:.15,filo:2.7,romo:.30,cierra:.95,fuera:.004,desde:1.20};media(17,-.190,.008,.022,.004,.060,-.030,x);media(14,-.158,.010,.033,.004,.050,-.026,{...x,desde:1.10})
 for(const s of w2)mechon({camino:[domo(s*.80,.45,.02),domo(s*.98,.95,.027),[s*.263,.055,.108],[s*.264,-.015,.112],[s*.255,-.080,.112],[s*.240,-.138,.100]],ancho:.030,grueso:.0130,anillos:15,giro:s*.24,punta:.20,filo:2.3,romo:.2,peso:pesoMecha,color:.60});flequillo()})
// Melena larga con ondas que van juntas, y raya en medio
peinado('ondas',()=>{const x={junta:2.2,frec:9.6,tramo:.046,fuera:.020,anillos:22,punta:.20,filo:2.0,romo:.10,cierra:.90}
 media(11,-.36,.045,.020,.020,.068,.022,x);media(10,-.29,.045,.036,.024,.056,.030,x)
 for(const s of w2){const L=LS(0);for(const [k,ft,fin,a,o,c] of [[.40,1.66,-.330,.064,.020,.42],[.55,1.50,-.315,.062,.026,.62],[.70,1.36,-.300,.058,.022,.48],[.84,1.22,-.285,.052,.028,.70],[.965,1.08,-.262,.044,.024,.52]])partida(s,L*k,ft,fin,{ancho:a,o,color:c+.05*(s>0?1:0),fase:(1-k)*2.4+(s>0?.5:0),ola:.020,sale:.016})
  partida(s,L*.90,.99,-.175,{ancho:.0135,o:.034,color:.86,fase:s,ola:.018,sale:.020,punta:.4,romo:0})}})
// Recogido: cada mechón sale de la propia línea, metido en la piel, y corre hasta la goma.
const recoge=({f,k=1,entra=-.0045,o=.012,alza=.010,tuerce=0})=>{const a=cuero(f,LS(f)*k,entra),u=uni(a.map((v,i)=>(v-C[i])/P.R[i]));return [0,.10,.24,.42,.62,.82,1].map(t=>{const d=arco(u,EJE,t*.955),e=sobre(d,o+alza*sin(PI*t)+.016*paso(.70,1,t)),w=paso(0,.22,t),q=tuerce*sin(PI*t),c=cruz3(EJE,d);return a.map((v,i)=>mez(v,e[i],w)+q*c[i])})}
// La patilla: dos mechones cortos que nacen en la sien, pegados a la cara, y acaban en punta delante de la oreja.
const patilla=(s,largo=1)=>{for(const [f0,f1,y0,y1,an,o,c] of [[1.12,1.30,.078,-.058,.0225,.0085,.44],[1.22,1.36,.060,-.030,.0180,.0120,.60]])mechon({camino:[0,.22,.45,.70,1].map(t=>{const f=mez(f0,f1,t)+.05*sin(PI*t),y=mez(y0,y1*largo,t),R=pielEn(f,y)+mez(-.002,o,paso(0,.30,t))*mez(1,.35,paso(.55,1,t));return [s*sin(f)*R,y,C[2]+cos(f)*R]}),ancho:an,grueso:.0085,anillos:13,raiz:.35,punta:.62,filo:1.45,giro:s*.16,peso:fijo,color:c,raya:1.6,nor:p=>uni([p[0],-.1,p[2]-C[2]])})}
const atras=(vuelo=1)=>{
 cerdas(56,(i,r,u)=>{const f=LINEA((i+.5)/56+(r-.5)*.008);mechon({camino:recoge({f,k:mez(.975,.955,paso(1.3,2.0,abs(atan2(sin(f),cos(f)))))+.034*r,o:.0095+.0035*(i%2),alza:(.008+.004*r)*vuelo,tuerce:.012*(r-.5)}),ancho:q=>mez(.0285,.0110,paso(.30,.98,q)),grueso:q=>.0108*mez(.50,1,paso(0,.30,q))*mez(1,.8,q),raiz:.13,nor:radial,anillos:12,giro:i%2?.13:-.13,punta:.10,filo:2.2,romo:.5,peso:fijo,color:.32+.34*r,fase:i*1.7,raya:2.2})})
 // Pelitos finos que nacen un poco antes y rompen la línea.
 cerdas(22,(i,r,u)=>{const f=mez(-1.15,1.15,u)+(r-.5)*.08;mechon({camino:recoge({f,k:1.010+.022*r,o:.0100,alza:.008,tuerce:.030*(r-.5)}).slice(0,4),ancho:.0060,grueso:.0030,raiz:.08,nor:radial,anillos:8,punta:.6,filo:1.3,peso:fijo,color:.55})})
 for(const s of w2)patilla(s)
}
const colaPeso=(x,y,z)=>{const v=paso(.10,-.06,y);if(v<.02)return bota();const o=new Map([[B.rodete,1-v]]);for(const [b,w] of pesoAtras(x,min(y,.0),z))o.set(b,(o.get(b)||0)+w*v);return [...o].filter(q=>q[1]>.004)}
peinado('coleta',()=>{
 atras()
 cerdas(13,(i,r,u)=>{const a=i*2*PI/13,d=[cos(a),sin(a)],k=.032+.018*r,w=.010*sin(a*2+1),p=(h,y,z,m)=>NACE.map((v,j)=>v+EJE[j]*h+[d[0]*k*m+w*(y<-.1?1:0),y,z+d[1]*k*m*.8][j]);mechon({camino:[p(.012,0,0,.5),p(.062,.014,0,1),p(.102,-.024,-.028,1.42),p(.116,-.106,-.066,1.56),p(.110,-.200,-.070,1.34),p(.100,-.285,-.092,1.05),p(.092,-.350-.04*r,-.070,.55)],ancho:q=>.034*mez(.7,1,sin(PI*lim(q*.9+.1))),grueso:.0170,anillos:17,giro:a,punta:.30,filo:1.8,peso:colaPeso,color:.34+.36*r,fase:i})})
})
peinado('monyo',()=>{
 atras(.8)
 cerdas(8,(i,r)=>{const p=[];for(let k=0;k<=6;k++){const t=k/6,h=mez(2.5,.05,t**.92),a=i*2*PI/8+t*2.5,w=sin(h);p.push(rueda(MONO,a,(.100+.006*(i%2))*w,.088*cos(h)))}mechon({camino:p,ancho:q=>.050*(.5+.5*sin(PI*lim(.1+.8*q))),grueso:.0220,anillos:14,giro:.34,punta:.14,filo:2,romo:.3,raiz:.55,nor:desdeMono,peso:bota,color:.36+.34*r,raya:1.7,fase:i})})
 for(const [a,h,l,k] of [[.7,1.1,.050,1],[2.6,.9,.044,-1],[4.4,1.25,.052,1]]){const b=rueda(MONO,a,.096*sin(h),.084*cos(h)),o=desdeMono(b),t=uni(cruz3(o,EJE)).map(v=>v*k);mechon({camino:[0,.33,.66,1].map(q=>b.map((v,i)=>v+o[i]*(.004+l*.45*q)+t[i]*l*q*q)),ancho:.0055,grueso:.0036,anillos:8,punta:.6,filo:1.2,peso:bota,color:.62})}
})
peinado('trenzas',()=>{
 cerdas(16,(i,r,u)=>{const f=mez(.72,2*PI-.72,u),s=f<PI?1:-1,a=f<PI?f:2*PI-f;mechon({camino:[domo(s*mez(.12,PI-.10,paso(.5,3.1,a)),mez(.42,.62,a/PI),.014),domo(s*mez(.75,2.5,(a-.5)/2.64),1.02,.020),domo(s*mez(1.10,2.05,(a-.5)/2.64),1.36,.019),[s*.268,-.010,mez(.040,-.070,(a-.5)/2.64)],[s*.262,-.082,-.010]],ancho:.046,grueso:.0145,anillos:13,giro:s*.15,punta:.14,filo:2,romo:.4,peso:fijo,color:.34+.32*r,fase:i})})
 flequillo(11)
 // Por detrás, la raya baja hasta la nuca y cada lado se va a su trenza.
 for(const s of w2)cerdas(19,(i,r,u)=>{const y0=mez(.205,-.176,u)+.010*(r-.5),f0=PI-.030-.045*r,yF=mez(-.030,-.098,u),p=[0,.14,.34,.56,.78,1].map(t=>{const f=mez(f0,1.52,t),y=mez(y0,yF,paso(0,1,t)**1.15);return cuero(s*f,enCuero(f,y),mez(-.003,.0125+.004*(i%2),paso(0,.22,t))+.005*sin(PI*t))});mechon({camino:p,ancho:q=>mez(.0265,.0165,q),grueso:q=>.0118*mez(.50,1,paso(0,.28,q)),raiz:.13,nor:p=>uni([p[0],0,p[2]-C[2]]),anillos:12,giro:i%2?.12:-.12,punta:.12,filo:2,romo:.5,peso:fijo,color:.32+.32*r,fase:i})})
 // Cada trenza: gajos que se cruzan, dentro y fuera, hasta el lazo.
 for(const s of w2)for(let k=0;k<8;k++)for(const d of w2){const y=-.075-.033*k,z=t=>.004+.062*paso(0,1,(-.07-t)/.27),c=.030-.0012*k,x=t=>s*(.268-.055*paso(-.12,-.34,t));mechon({camino:[[x(y+.016)+d*c,y+.018,z(y)-.002],[x(y)+d*c*.75,y-.004,z(y)+.017],[x(y-.02)-d*c*.05,y-.026,z(y)+.020],[x(y-.04)-d*c*.65,y-.044,z(y)+.004]],ancho:.0185,grueso:.0155,anillos:8,giro:d*.3,punta:.30,filo:1.8,raiz:.55,romo:.3,peso:pesoMecha,color:.36+.12*(k%3)+(d>0?.1:0),nor:()=>[0,0,1]})}
 for(const s of w2)for(const d of [-1,0,1])mechon({camino:[[s*.213,-.345,.068],[s*(.213+d*.010),-.372,.074],[s*(.213+d*.018),-.402-.008*(d===0?1:0),.074]],ancho:.015,grueso:.012,anillos:7,punta:.6,filo:1.4,peso:pesoMecha,color:.5,nor:()=>[0,0,1]})
})
// Solo queda pelo alrededor: de sien a sien por detrás. Y la cortinilla, claro.
const RUEDO=f=>{const a=abs(atan2(sin(f),cos(f)));return enCuero(f,mez(.052,.108,paso(1.10,1.60,a))+.018*paso(2.2,3.0,a))}
peinado('canas',()=>{
 corto([[.0,.44,24,1.14],[.26,.74,29,1.12],[.56,1.02,33,1.10]],{o:.017,ancho:.033,grueso:.0115,tuerce:.24,peina:.16,arriba:RUEDO})
 cerdas(6,(i,r,u)=>mechon({camino:cruza([mez(-1.18,-1.95,u),1.24],[mez(.98,1.75,u),1.20],.006+.003*(i%2),.004),ancho:.0068,grueso:.0040,anillos:14,raiz:.6,punta:.5,filo:1.4,peso:fijo,color:.60}))
},{arriba:RUEDO,alto:.008})
const coronaPartida=()=>cerdas(18,(i,r,u)=>{const f=mez(.72,2*PI-.72,u),s=f<PI?1:-1,a=f<PI?f:2*PI-f,q=(a-.72)/2.42;mechon({camino:[domo(s*mez(.30,PI-.10,paso(.5,3.1,a)),mez(.52,.66,a/PI),.010),domo(s*mez(.95,2.4,q),.86,.022),[s*mez(.215,.185,q),mez(.150,.130,q),mez(.105,-.170,q)],[s*.222,.180,mez(.030,-.090,q)]],ancho:.042,grueso:q=>.0135*mez(.3,1,paso(0,.4,q)),nor:radial,anillos:12,giro:s*.12,punta:.14,filo:2,romo:.4,peso:fijo,color:.34+.32*r,fase:i})})
peinado('monyitos',()=>{
 // Lo de abajo sube hacia cada moñito desde la nuca y la patilla.
 for(const s of w2)cerdas(24,(i,r,u)=>{const f=s*mez(1.12,PI-.03,u),a=cuero(f,LS(f)*(.955+.034*r),-.004),z=[s*.214,.178,-.030],p=[0,.16,.40,.70,1].map(t=>{const q=a.map((v,j)=>mez(v,z[j],t)),d=uni(q.map((v,j)=>(v-C[j])/P.R[j])),e=sobre(d,.011+.006*sin(PI*t));return a.map((v,j)=>mez(v,e[j],paso(0,.3,t)))});mechon({camino:p,ancho:q=>mez(.028,.015,q),grueso:q=>.0115*mez(.50,1,paso(0,.30,q)),raiz:.13,nor:radial,anillos:11,giro:i%2?.13:-.13,punta:.12,filo:2,romo:.5,peso:fijo,color:.32+.32*r,fase:i})})
 coronaPartida();flequillo(11)
 for(const s of w2){const o=[s*.226,.226,-.036],e=uni([s*.62,.74,-.16]),a=uni([e[1],-e[0],0]),b=[e[1]*a[2]-e[2]*a[1],e[2]*a[0]-e[0]*a[2],e[0]*a[1]-e[1]*a[0]]
  cerdas(7,(i,r)=>{const p=[];for(let k=0;k<=6;k++){const t=k/6,h=mez(2.5,.05,t**.92),g=s*(i*2*PI/7+t*2.5),w=(.074+.005*(i%2))*sin(h),z=.066*cos(h)+.030;p.push(o.map((v,j)=>v+(a[j]*cos(g)+b[j]*sin(g))*w+e[j]*z))}
   mechon({camino:p,ancho:q=>.044*(.5+.5*sin(PI*lim(.1+.8*q))),grueso:.0190,anillos:13,giro:.34*s,punta:.14,filo:2,romo:.3,raiz:.55,nor:c=>uni(c.map((v,j)=>v-o[j]-e[j]*.03)),peso:fijo,color:.36+.34*r,raya:1.7,fase:i})})}
 for(const s of w2)patilla(s,1.2)
})
// Largo y liso, con flequillo ladeado
peinado('lisa',()=>{const x={punta:.15,filo:2.6,romo:.28,cierra:.92,fuera:.004};media(16,-.40,.020,.020,.005,.060,.004,{...x,desde:1.24});media(13,-.35,.030,.032,.006,.050,.006,{...x,desde:1.16});mechas(-.27,1,-.004)
 cerdas(9,(i,r,u)=>{const f=mez(-1.0,.92,u);mechon({camino:[domo(-.55+.12*u,.40,.016),domo(mez(-.80,.45,u),.86,.026+.004*(i%2)),domo(mez(-.98,.80,u),1.20,.026),cuero(mez(-1.06,1.04,u),mez(1.40,1.50,u),.024)],ancho:.044,grueso:.0140,anillos:14,giro:-.2,punta:.24,filo:2.0,romo:.14,peso:pesoFleco,color:.42+.28*r,fase:i})})})
// Media melena suelta de quien no se peina: capas a la altura del hombro, apartadas de la cara
peinado('greña',()=>{const x={junta:1.6,frec:7.5,tramo:.05,fuera:.016,anillos:17,punta:.34,filo:1.6,romo:.04}
 media(11,-.20,.05,.020,.020,.060,.034,x);media(9,-.13,.05,.034,.022,.048,.040,x)
 for(const s of w2){cortina(s,.2,-.130,.022,.044,pesoMecha,.5,{sale:.036,ola:.018});cortina(s,1.1,-.170,.030,.046,pesoMecha,.7,{sale:.040,ola:.020,fase:.8})}
 cerdas(8,(i,r,u)=>{const f=mez(-.80,.80,u),k=1-abs(f)*.4;mechon({camino:[cuero(f,1.22,-.004),cuero(f*1.05,1.10,.040*k),cuero(f*1.25,.84,.058*k),cuero(f*1.9,.62,.040),cuero(f*2.5,.70,.026)],ancho:.040,grueso:.0150,anillos:13,giro:i%2?.2:-.2,punta:.35,filo:1.6,raiz:.4,peso:fijo,color:.42+.32*r,fase:i})})})

// Dos coletas altas: todo sube tirante hacia su goma y de ahí cae abierto.
const COLETAS=s=>({o:[s*.236,.150,-.050],e:uni([s*.86,.34,-.24])})
const pesoColeta=(x,y,z)=>{const v=paso(.10,-.07,y);if(v<.02)return fijo();const o=new Map([[B.cabeza,1-v]]);for(const [b,w] of pesoMecha(x,min(y,-.02),z))o.set(b,(o.get(b)||0)+w*v);return [...o].filter(q=>q[1]>.004)}
peinado('coletas',()=>{
 for(const s of w2){const {o:G,e}=COLETAS(s),a=uni([e[1],-e[0],0]),b=cruz3(e,a),z=G.map((v,j)=>v-e[j]*.020)
  cerdas(24,(i,r,u)=>{const f=s*mez(1.12,PI-.03,u),n=cuero(f,LS(f)*(.955+.034*r),-.004),p=[0,.16,.40,.70,1].map(t=>{const q=n.map((v,j)=>mez(v,z[j],t)),d=uni(q.map((v,j)=>(v-C[j])/P.R[j])),k=sobre(d,.011+.006*sin(PI*t));return n.map((v,j)=>mez(v,k[j],paso(0,.3,t)))});mechon({camino:p,ancho:q=>mez(.028,.015,q),grueso:q=>.0115*mez(.50,1,paso(0,.30,q)),raiz:.13,nor:radial,anillos:11,giro:i%2?.13:-.13,punta:.12,filo:2,romo:.5,peso:fijo,color:.32+.32*r,fase:i})})
  cerdas(12,(i,r)=>{const g=i*2*PI/12,k=.028+.016*r,l=.86+.26*r,p=(h,y,zz,m)=>G.map((v,j)=>v+e[j]*h+(a[j]*cos(g)+b[j]*sin(g))*k*m+(j===1?y*l:j===2?zz:0))
   mechon({camino:[p(-.006,0,0,.55),p(.040,.012,0,1.0),p(.078,-.016,.004,1.5),p(.096,-.086,.012,1.75),p(.092,-.164,.022,1.62),p(.080,-.232,.030,1.25),p(.070,-.286,.030,.6)],ancho:q=>.035*mez(.7,1,sin(PI*lim(q*.9+.1))),grueso:.0170,anillos:16,giro:g,punta:.30,filo:1.8,peso:pesoColeta,color:.34+.36*r,fase:i})})}
 coronaPartida();flequillo(11)
 for(const s of w2)patilla(s,1.2)
})
// Cresta: los lados al dos y una hilera de cuchillas de la frente a la nuca.
peinado('cresta',()=>{
 corto([...LADOS,[.30,.56,16,1.0],[.16,.40,10,1.0]],{o:.0080,ancho:.025,grueso:.0072,tuerce:.10})
 const linea=t=>t<.40?[0,mez(.98,0,t/.40)]:[PI,mez(0,1.66,(t-.40)/.60)]
 for(const c of [-1,1,0])cerdas(c?12:14,(i,r,u)=>{const t=lim(u*.96+.02+c*.017+(r-.5)*.025),[f,k]=linea(t),q0=cuero(f,k,-.006),n=radial(q0),H=(.165-.085*paso(.50,1,t)-.045*(1-paso(0,.20,t)))*(.86+.26*r)*(c?.86:1)
  mechon({camino:[0,.2,.42,.64,.84,1].map(q=>[c*.026*(1-.5*q)+.005*sin(q*5+i*1.7)*q,q0[1]+n[1]*H*q,q0[2]+n[2]*H*q*mez(.55,1,paso(0,.3,t))-.050*q*q*(1-.5*t)]),ancho:q=>.046*mez(1,.74,q),grueso:q=>.0250*mez(1,.62,q),anillos:11,giro:(r-.5)*.35,punta:.46,filo:1.5,raiz:.75,nor:()=>[c||(i%2?1:-1),0,0],peso:fijo,color:.34+.42*r,fase:i*1.7})})
})
// Rastas hasta el hombro, unas por encima de otras.
peinado('rastas',()=>{
 const nudo=(a,i)=>q=>a*(1+.20*sin(q*34+i*2)*paso(.12,.4,q))*mez(.8,1,paso(0,.15,q)),rasta=(camino,a,i,r,peso)=>mechon({camino,ancho:nudo(a,i),grueso:nudo(a*.92,i),anillos:26,giro:0,punta:.09,filo:2.4,romo:.62,peso,color:.30+.44*r,raya:1.1,fase:i*1.9})
 for(const [n,fin,o,l,e] of [[20,-.262,.020,.050,1.62],[18,-.190,.040,.040,1.56]])cerdas(n,(i,r,u)=>{const b=mez(e,2*PI-e,u);rasta(caida({a:mez(e-.27,2*PI-e+.27,u),b,fin:fin-l*sin(PI*u)-.030*r,o:o+.006*(i%2),ola:.007,fase:i*1.9,fuera:.012,sale:.014+.024*r,frec:8}),.0225,i,r,pesoAtras)})
 for(const s of w2){const L=LS(0);for(const [i,[k,ft,fin,o]] of [[.36,1.70,-.190,.026],[.50,1.52,-.205,.030],[.64,1.36,-.180,.024],[.78,1.22,-.200,.032],[.90,1.10,-.160,.024],[.99,.98,-.172,.034]].entries()){const r=azar(i*7.7+s)
  const q0=L*k,d=p=>uni(p.map((v,j)=>(v-C[j])/P.R[j])),A=d(domo(s*.055/max(.35,sin(q0)),q0,0)),Z=d(domo(s*ft,1.44,0)),p=[0,.15,.34,.56,.78,1].map(t=>sobre(arco(A,Z,t),o*mez(.30,1,paso(0,.30,t))+.014*sin(PI*t))),y0=p[5][1]
  for(let j=1;j<=5;j++){const t=j/5,y=mez(y0,fin,t),g=s*(ft+.02*sin(8*t+i)),q=P.lado(g,y),h=o-.022+.022*t*t;p.push([q[0]+sin(g)*h,y,q[2]+cos(g)*h])}
  rasta(p,.0225,i+3,r,pesoMecha)}}
})
// Erizo: pinchos hacia atrás y un flequillo de púas.
peinado('erizo',()=>{
 corto(LADOS,{o:.016,ancho:.034,tuerce:.34})
 const n=42;for(let i=0;i<n;i++){const F=i*2.399963,k=1.24*sqrt((i+.5)/n),r=azar(i*4.1),b=cuero(F,k,-.004);if(cos(F)>.72&&k>.86)continue
  const u=radial(b),d=uni([u[0]*1.05+.16*(r-.5),u[1]+.30,u[2]-.42]),H=(.118+.060*r)*mez(1,.58,paso(.70,1.24,k))
  mechon({camino:[0,.18,.42,.70,1].map(q=>b.map((v,j)=>v+(u[j]*q*(1-.72*q)+d[j]*.72*q*q)*H)),ancho:.072*mez(1,.80,paso(.6,1.2,k)),grueso:.0420,anillos:10,giro:(r-.5)*.9,punta:.90,filo:1.25,raiz:.8,nor:()=>uni([u[0],u[1]*.4,u[2]+.5]),peso:fijo,color:.34+.42*r,fase:i*1.3})}
 cerdas(8,(i,r,u)=>{const f=mez(-.98,.94,u);mechon({camino:[...tira(f*.7,f*.92,.42,1.06,.018,.034,{n:4}),cuero(f+.03,1.28,.034),cuero(f+.10+.05*(i%2),1.50+.07*(i%3-1),.030+.010*r)],ancho:.044,grueso:.0180,anillos:12,giro:i%2?.22:-.22,punta:.66,filo:1.25,peso:pesoFleco,color:.46+.30*r,fase:i*1.3})})
})
// Tazón: cortado a la altura de la oreja, todo igual.
peinado('tazon',()=>{const x={punta:.13,filo:2.8,romo:.36,cierra:.98,fuera:.003}
 media(22,-.022,-.012,.018,.002,.056,-.014,{...x,desde:1.10});media(24,-.044,-.012,.031,.002,.052,-.010,{...x,desde:1.02})
 for(const s of w2)for(const [i,g] of [.94,1.10].entries())mechon({camino:[domo(s*.62,.40,.020),domo(s*g*.92,.92,.027+.004*i),domo(s*g,1.26,.025+.004*i),[...cuero(s*g*1.02,1.62,.020+.004*i)],[...cuero(s*g*1.03,1.86,.014+.004*i)]],ancho:.046,grueso:.0140,anillos:14,giro:s*.14,punta:.15,filo:2.6,romo:.30,peso:pesoFleco,color:.46+.1*i})
 flequillo(12,.004)
})

// ── Barba y bigote ──
// Filo de arriba (mejilla, comisura y bajo el labio) y de abajo, por dirección. Igual en persona-tela.js.
export const barbaAlta=a=>{let y=mez(-.170,-.106,paso(.17,.33,a));y=mez(y,-.116,paso(.36,.66,a));return mez(y,-.014,paso(.74,1.27,a))}
export const barbaBaja=a=>mez(-.285,-.082,paso(.40,1.36,a))
const radioCara=(f,y)=>{let a=.02,b=.36;for(let k=0;k<26;k++){const m=(a+b)/2;rostro(sin(f)*m,y,cos(f)*m)<0?a=m:b=m}return a}
const enPiel=(x,y,o)=>[x,y,zCara(x,y)+o],soplido=(a,y)=>.0030*sin(a*31+y*60)+.0022*sin(a*57-y*90)
const barbada=(solo=0)=>(x,Yy,z)=>{const y=Yy-Hy;if(z<-.03)return .2
 const a=abs(atan2(x,z+.004)),al=barbaAlta(a)-.004,ba=barbaBaja(a)+.012,v=lim((al-y)/.06)
 let d=smin(rostro(x,y,z)-.0030-.0085*v,bola(0,-.206,.142,solo?.044:.054)(x,y,z),.045)
 d=smax(d,(y-al)*.8,.010);d=smax(d,(ba-y)*.7,.014);if(solo)d=smax(d,(a-.40-.1*paso(-.16,-.2,y))*.22,.010)
 // Hacia la oreja se afina y se mete en la piel: sin pelo encima no puede acabar en un corte
 d=smax(d,(a-1.19+.9*max(0,y+.070))*.20,.016)
 // Libre la boca, también cuando la quijada baja
 d=smax(d,-(hypot(x/.066,(y+.128)/.040)-1)*.040,.008);return smax(d,-(rostro(x,y,z)+.010),.004)}
const pesoBarba=()=>fijo(),hebraBarba=(x,Yy,z)=>{const a=atan2(x,z+.004),k=uni([-.35*sin(a),-1,.10*cos(a)]);return [...k,.42]}
const vello=(z,f)=>pon(z,'pelo',{n:'pelo-'+z,tipo:0,f,caja:[-.30,Hy-.31,-.05,.30,Hy+.02,.30],h:.0056,error:.0012,pd:0,lejos:.006,pesos:pesoBarba,hebra:hebraBarba,dato:()=>[0,0,0],alcance:.06,fuerza:.8,desde:.003})
// Por hiladas, como el pelo corto: cada fila se monta en la de abajo, y la primera nace a ras.
const rBarba=(f,y)=>radioCara(f,max(y,-.205))*(1-1.25*max(0,-.205-y))
const hiladas=(filas,ancho)=>{for(const [k0,k1,n,a0,a1,o,cae] of filas)cerdas(n,(i,r,u)=>{
 const q=2*u-1,f=a0?(q<0?-1:1)*mez(a0,a1,abs(q)):q*a1,a=abs(f),al=barbaAlta(a),ba=barbaBaja(a),c=(1-lim(a/1.1))**.8
 mechon({camino:[0,.26,.52,.78,1].map(t=>{const y=mez(al-(al-ba)*k0,al-(al-ba)*k1-cae*c,t)-.006*(r-.5)*t,g=f*(1-.10*t*lim(a*2))+(r-.5)*.07*t,R=rBarba(g,y)+mez(.15*o,o,paso(0,.38,t))*mez(1,.55,paso(.6,1,t));return [sin(g)*R,y,cos(g)*R]}),ancho:ancho*(.85+.3*r)*mez(.8,1,c),grueso:.0088,anillos:9,giro:(r-.5)*.5,punta:.55,filo:1.5,raiz:.35,peso:fijo,color:.32+.36*r,fase:i*1.7,raya:2,nor:p=>uni([p[0],-.12,p[2]])})})}
// Las patillas bajan peinadas por carriles, desde delante de la oreja hasta la quijada.
const patillas=()=>{for(const s of w2)for(const [c,o,q0s] of [[.80,.0085,[-.04,.30,.62]],[.46,.0125,[-.10,.18,.50]],[.14,.0100,[.0,.34,.66]],[.62,.0135,[.08,.44]],[.30,.0130,[.05,.42]]])q0s.forEach((q0,i)=>{const r=azar(q0*31+c*17+s);mechon({camino:[0,.25,.5,.75,1].map(t=>{const q=max(0,q0+.46*t),a=mez(1.27,.58,q),y=mez(barbaAlta(a),barbaBaja(a),c+(r-.5)*.10*t)-.004*t,f=s*a,R=rBarba(f,y)+mez(.002,o,paso(0,.35,t))*mez(1,.7,paso(.7,1,t));return [sin(f)*R,y,cos(f)*R]}),ancho:.0165*(.85+.3*r),grueso:.0070,anillos:10,giro:(r-.5)*.3,punta:.6,filo:1.4,raiz:.3,peso:fijo,color:.34+.26*r,fase:i*2+c*9,raya:2,nor:p=>uni([p[0],-.12,p[2]])})})}
enZona('barbaM',()=>{patillas();hiladas([[.62,1.02,20,0,.86,.0175,.022],[.40,.88,18,0,.84,.0195,.010],[.18,.66,16,.17,.82,.0170,0],[-.02,.40,14,.22,.78,.0110,0]],.0225)})
enZona('perillaM',()=>hiladas([[.55,1.04,9,0,.36,.0165,.026],[.24,.78,8,0,.35,.0175,.008],[-.02,.44,7,0,.32,.0110,0]],.0195))
// Bigote: un abanico de mechones por lado, de debajo de la nariz a la comisura
const bigote=(largo,cae,sube)=>()=>{for(const s of w2)cerdas(8,(j,r,u)=>{const x1=largo*mez(1,.60,u**1.3)*(.97+.06*r),y1=mez(-.1010,-.1150,u)-cae*(1-u*.5)+sube*(1-u),o=.0125-.0055*abs(u-.35)
  mechon({camino:[enPiel(s*.0025,mez(-.0790,-.0920,u),.003),enPiel(s*.016,mez(-.0780,-.0965,u),o),enPiel(s*mez(.016,x1,.5),mez(-.0830,-.1055,u)-cae*.2,o),enPiel(s*mez(.016,x1,.82),mez(-.0925,-.1115,u)-cae*.6+sube*.3*(1-u),o*.8),enPiel(s*x1,y1,sube?.010:.0035)],ancho:.0092,grueso:.0088,anillos:11,punta:.55,filo:1.5,raiz:.55,giro:(r-.5)*.5,peso:fijo,color:.36+.34*r,nor:()=>[s*.1,.12,1],fase:j*2.1,raya:1.6})})
 if(sube)for(const s of w2)mechon({camino:[enPiel(s*largo*.90,-.104-cae+sube*.7,.010),enPiel(s*largo*1.02,-.107-cae+sube,.012),enPiel(s*largo*1.10,-.098-cae+sube*1.3,.013),enPiel(s*largo*1.05,-.090-cae+sube*1.45,.014)],ancho:.0062,grueso:.0055,anillos:9,punta:.5,filo:1.4,raiz:.9,peso:fijo,color:.5,nor:()=>[0,0,1]})}
enZona('bigote',bigote(.074,.006,0));enZona('manillar',bigote(.082,.004,.012))
const FINO={rizos:.0024,afro:.0026}
for(const z of ['revuelto','raya','tupe','rizos','afro','melenita','ondas','coleta','monyo','trenzas','monyitos','canas','lisa','greña','coletas','cresta','rastas','erizo','tazon','barbaM','perillaM','bigote','manillar'])pon(z,'pelo',{n:'pelo-'+z,tipo:0,hecha:P.reune(z),alcance:.075,fuerza:1.05,desde:.003,error:FINO[z]||.0021,pn:.0025,lejos:.010})
vello('barba',barbada());vello('perilla',barbada(1))
pon('coleta','ropa',R.cuello,{n:'gomaColeta',tipo:0,color:8,f:mueve(P.coletero,0,Hy,0),caja:P.cajaM,h:.0052,error:.0020,pesos:bota,bajo:[]});pon('monyo','ropa',piezas.at(-1),{n:'gomaMonyo'})
for(const s of w2)pon('trenzas','ropa',{n:'gomaTrenza'+s,tipo:0,color:8,f:mueve(huevo(s*.213,-.338,.066,.0215,.0130,.0190),0,Hy,0),caja:[s*.213-.03,Hy-.36,.04,s*.213+.03,Hy-.31,.10],h:.0040,error:.0008,pesos:(x,y,z)=>pesoMecha(x,y-Hy,z)})

for(const s of w2)pon('monyitos','ropa',{n:'gomaMonyito'+s,tipo:0,color:s<0?7:8,f:mueve((()=>{const o=[s*.226,.226,-.036],e=uni([s*.62,.74,-.16]);return (x,y,z)=>{const d=[x-o[0],y-o[1],z-o[2]],h=d[0]*e[0]+d[1]*e[1]+d[2]*e[2],r=sqrt(max(0,d[0]**2+d[1]**2+d[2]**2-h*h));return (hypot(r-.052,h-.002)-.0165-.0022*sin(40*(d[0]+d[2])))*.8}})(),0,Hy,0),caja:s<0?[-.32,Hy+.12,-.14,-.13,Hy+.33,.07]:[.13,Hy+.12,-.14,.32,Hy+.33,.07],h:.0052,error:.0018,pesos:()=>[[B.cabeza,1]]})
for(const s of w2)pon('coletas','ropa',{n:'gomaColetas'+s,tipo:0,color:s<0?7:8,f:mueve((()=>{const {o,e}=COLETAS(s);return (x,y,z)=>{const d=[x-o[0],y-o[1],z-o[2]],h=d[0]*e[0]+d[1]*e[1]+d[2]*e[2],r=sqrt(max(0,d[0]**2+d[1]**2+d[2]**2-h*h));return (hypot(r-.028,h-.004)-.0165-.0022*sin(44*(d[1]+d[2])))*.8}})(),0,Hy,0),caja:s<0?[-.31,Hy+.08,-.12,-.17,Hy+.23,.02]:[.17,Hy+.08,-.12,.31,Hy+.23,.02],h:.0048,error:.0016,pesos:()=>[[B.cabeza,1]]})
// ── La camiseta por dentro de todo ──────────────────────────────────────────
// El canesú sube hasta el cuello en todo el contorno (por detrás quedaba un hueco) y el hombro
// cae: la copa de la manga sigue a la clavícula, no al brazo, y así no hace hombreras al bajarlo.
const canesu=torneado([[.830,.112,.089,0,-.0095],[.868,.1020,.0860,0,-.0130],[.896,.0885,.0800,0,-.0162],[.911,.0806,.0752,0,-.0178],[.924,.0730,.0690,0,-.0184],[.950,.0690,.0650,0,-.0190]],{tapa:.004})
const talleG=(x,y,z)=>smin(talle(x,y,z),canesu(x,y,z),.022)
const mangaB=hueso([.1375,.8530,-.002],[HOMBRO[0]+sin(BRAZO)*.150,HOMBRO[1]-cos(BRAZO)*.150,0],.0480,.0822),mangaG=(x,y,z)=>mangaB(abs(x),y,z)
const ondaM=(x,z)=>.0022*sin(81*z+7*x),quieta=y=>mez(1,.45,paso(.862,.900,y))
const arrugasG=(x,y,z)=>arrugas(x,y,z)*quieta(y)
const macizoDe=T0=>(x,y,z)=>smin(T0(x,y,z),smax(mangaG(x,y,z),largoManga(x,y)-.1175-ondaM(x,z),.007),.044)
const macizoG0=macizoDe(talleG),macizoG=(x,y,z)=>macizoG0(x,y,z)-arrugasG(x,y,z)
const copa=(x,y)=>paso(-.012,.040,y-HOMBRO[1]+.25*(HOMBRO[0]-abs(x)))
const pesoCamisetaDe=T0=>(x,y,z)=>{const k=x<0?'D':'I',h=paso(-.032,.038,T0(x,y,z)-mangaG(x,y,z))*paso(-.02,.03,abs(x)-.09)*(1-.62*copa(x,y));return N(...pesoTorso(x,y,z).map(([n,w])=>[n,w*(1-h)]),['hombro'+k,h])}
const pesoCamisetaG=pesoCamisetaDe(talleG)
const datoCamisetaG=(x,y,z)=>[y-Y+.8*arrugasG(x,y,z),largoManga(x,y),talleG(x,y,z)-mangaG(x,y,z)]
// «bajo»: hasta dónde llega; metida por dentro del peto acaba en la cintura.
const camisetaDe=(T0,A0,bajo,hueco)=>{const M0=macizoDe(T0);return (x,y,z)=>{
 const s=largoManga(x,y),A=A0(x,y,z),b=bajo(x,z);let d=M0(x,y,z)-A
 d=smax(d,b-y,.007);d=smax(d,y+.17*z-.9185,.006);if(hueco)d=smax(d,-max(T0(x,y,z)-A+.0095,y-.548),.004)
 d=smax(d,-max(mangaG(x,y,z)-A+.0088,.070-s),.004)
 if(s>.09&&s<.14)d=smin(d,hypot(mangaG(x,y,z)-A+.0046,s-.1128-ondaM(x,z))-.0056,.004)
 if(hueco&&y<.53)d=smin(d,hypot(T0(x,y,z)-A+.0050,y-b-.0050)-.0058,.004)
 return smax(d,-max(hypot(x,z+.020)-.0655,.898-y),.004)}}
const bajoG=(x,z)=>.4985+.0042*sin(3*atan2(x,z)+.6)+.003*sin(5*atan2(x,z)+2.1)
// ── Cuerpo ──────────────────────────────────────────────────────────────────
const basto=(p,o={})=>({...p,error:.0010,h:p.h*1.12,lejos:.005,...o})
const iguala=(x,y,z)=>[paso(.985,.952,y)*paso(.838,.872,y)*paso(.118,.088,hypot(x,z+.022)),.90],bajoPelo=(X,Yy,Z)=>Yy-Hy>nace(abs(atan2(X,Z+.022)))+.030
pon('cuerpo','piel',basto(CU.cabeza,{iguala,error:.0006,viste:'siempre',cerrado:true,tira:bajoPelo}));for(const s of w2)pon('cuerpo','piel',basto(CU['brazo'+s],{error:.0007,viste:'siempre',tira:(x,y)=>largoManga(x,y)<.082}))
// La coronilla, para quien va sin pelo
pon('calva','piel',basto(CU.cabeza,{n:'calva',error:.0006,cerrado:true,tira:(x,y,z)=>!bajoPelo(x,y+.014,z),viste:'siempre'})) // se solapan: si no, se ve la junta
for(const s of w2){pon('piernas','piel',basto(BA['pata'+s],{error:.0007,viste:'siempre',cerrado:true,tira:(x,y)=>y>.424}));pon('ingle','piel',basto(BA['pata'+s],{n:'ingle'+s,error:.0009,viste:'siempre',cerrado:true,tira:(x,y)=>y<.416||y>.470,pesos:(x,y,z)=>mezcla(BA['pata'+s].pesos(x,y,z),pesoEntero(x,y,z),paso(.424,.452,y))}));pon('piernas','piel',basto(BA['unas'+s],{lejos:.02}));pon('canillas','piel',basto(CU['pierna'+s],{viste:'siempre'}))}
// Tronco al aire, para tirantes, vestidos y bañadores
const enEje=l=>[HOMBRO[0]+sin(.66)*l,HOMBRO[1]-cos(.66)*l,0],deltoide=hueso([.126,.8425,-.004],enEje(.040),.0385,.0468)
const brazoReal=CU.brazo1.f,hombroPiel=(x,y,z)=>{const s=largoManga(x,y);return smax(smin(deltoide(abs(x),y,z),smax(brazoReal(abs(x),y,z)+.0004+.0022*paso(.086,.108,s),.054-s,.014),.034),s-.110,.004)}
const colCuello=(x,y,z)=>y>.70&&hypot(x,z+.022)<.24?CU.cabeza.f(x,y,z)+.0004+.0018*paso(.902,.940,y):.2,torsoPiel=(x,y,z)=>smax(talle(x,y,z)+.0125,y+.12*z-.884,.022),pecho=(x,y,z)=>smin(smin(torsoPiel(x,y,z),hombroPiel(x,y,z),.045),colCuello(x,y,z),.058)-.0016*camp(y-.690,.05)*camp(abs(x)-.05,.05)-(z>0?.0018*camp(hypot(x,y-.603),.010)*-3:0)
const mezcla=(p,q,t)=>{const a={};for(const [l,k] of [[p,1-t],[q,t]])for(const [b,w] of l)a[b]=(a[b]||0)+w*k;const L1=Object.entries(a).filter(v=>v[1]>.004).sort((u,v)=>v[1]-u[1]).slice(0,4),S1=L1.reduce((u,v)=>u+v[1],0);return L1.map(([b,w])=>[+b,w/S1])}
const pesoEntero=(x,y,z)=>mezcla(pesoPantalon(x,y,z),N(...pesoTorso(x,y,z)),paso(.50,.60,y)),alCuello=(l,x,y,z)=>mezcla(l,CU.cabeza.pesos(x,y,z),paso(.872,.905,y)*paso(.104,.080,hypot(x,z+.024))),alBrazo=(l,x,y)=>{const g=paso(.03,.13,largoManga(x,y));if(g<.004)return l;const k=x<0?'D':'I',h=B['hombro'+k],o=[];for(const [b,w] of l)if(b===h)o.push([h,w*(1-g)],[B['brazo'+k],w*g]);else o.push([b,w]);return o},pesoTronco=(x,y,z)=>y<.62?pesoEntero(x,y,z):alCuello(alBrazo(pesoCamisetaG(x,y,z),x,y),x,y,z)
pon('tronco','piel',{n:'tronco',tipo:0,f:pecho,caja:[-.28,.50,-.16,.28,.95,.16],h:.0066,error:.0009,lejos:.005,pesos:pesoTronco,dato:()=>[0,0,0],tira:(x,y)=>y<.515,sombra:false,iguala},{viste:'siempre'})

// Lo que asoma por el cuello abierto de la camisa
pon('escote','piel',{n:'escote',tipo:0,f:pecho,caja:[-.13,.76,-.10,.13,.95,.15],h:.0058,error:.0007,lejos:.005,pesos:(x,y,z)=>alCuello(N(['pecho',1]),x,y,z),dato:()=>[0,0,0],sombra:false,iguala},{viste:'siempre'})

const nalga=(x,y,z)=>smin(cinturilla(x,y,z)+.0175,smin(enPierna(-1,piernaLocal)(x,y,z),enPierna(1,piernaLocal)(x,y,z),.012),.034)
pon('cadera','piel',{n:'cadera',tipo:0,f:nalga,caja:[-.20,.40,-.16,.20,.58,.16],h:.0066,error:.0009,lejos:.005,pesos:pesoEntero,dato:()=>[0,0,0],tira:(x,y)=>y<.425||y>.540},{viste:'siempre'})

// ── Arriba ──────────────────────────────────────────────────────────────────
const top=(z,n,f,o)=>pon(z,'ropa',{n,tipo:1,color:1,f,caja:[-.36,.46,-.19,.36,.96,.19],h:.0054,error:.0008,pd:.12,lejos:.005,pesos:ropa.pesoCamiseta,dato:ropa.datoCamiseta,...o})
pon('camiseta','ropa',basto(R.camiseta,{color:1,error:.0007,f:camisetaDe(talleG,arrugasG,bajoG,true),pesos:pesoCamisetaG,dato:datoCamisetaG}));pon('camiseta','ropa',basto(R.cuello,{color:2,bajo:[]}))
const dob=(a,b,v)=>.0050*paso(a,b,v) // el dobladillo engorda el borde: así no se deshilacha
const farolG=tabla([[-.045,.0470],[-.015,.0560],[.015,.0680],[.045,.0790],[.072,.0830],[.095,.0785],[.110,.0695],[.119,.0632],[.135,.0630]])
const puffG=(x,y,z)=>{const s=largoManga(x,y),p=(abs(x)-HOMBRO[0])*cos(BRAZO)+(y-HOMBRO[1])*sin(BRAZO);return (hypot(p+.0135*paso(.075,-.02,s),z)-farolG(s))*.88}
const cuerpoBG=(x,y,z)=>talleG(x,y,z)-.0085*paso(.62,.505,y),pliegBG=(x,y,z)=>blusa.pliegues(x,y,z)*mez(1,.18,paso(.846,.876,y))*(z>0?1-paso(.040,.016,abs(x)):1)
const macizoBG=(x,y,z)=>smin(cuerpoBG(x,y,z),smax(puffG(x,y,z),max(-.046-largoManga(x,y),largoManga(x,y)-.1235),.006),.044)-pliegBG(x,y,z)
const pesoBG=(x,y,z)=>{const k=x<0?'D':'I',h=paso(-.034,.036,cuerpoBG(x,y,z)-puffG(x,y,z))*paso(-.02,.03,abs(x)-.09)*(1-.60*copa(x,y));return N(...pesoTorso(x,y,z).map(([n,w])=>[n,w*(1-h)]),['hombro'+k,h])}
const blusaG=(x,y,z)=>{const s=largoManga(x,y),m=macizoBG(x,y,z),A=pliegBG(x,y,z);let d=smax(m,.5000+.0035*sin(3*atan2(x,z)+1.2)-y,.004);d=smax(d,y+.17*z-.9190,.006)
 d=smax(d,-max(cuerpoBG(x,y,z)-A+.0092+dob(.526,.508,y),y-.550),.004);d=smax(d,-max(puffG(x,y,z)-A+.0088,.088-s),.004);return smax(d,-max(hypot(x,z+.020)-.0655,.898-y),.004)}
pon('blusa','ropa',basto(BL.blusa,{color:1,error:.0009,f:blusaG,h:.0054,pesos:pesoBG,dato:(x,y,z)=>[y-Y+.6*pliegBG(x,y,z),largoManga(x,y),cuerpoBG(x,y,z)-puffG(x,y,z)]}))
const pesoManga=s=>()=>N(['hombro'+(s<0?'D':'I'),1]),aroManga=(s,a,b,rad)=>(u,v)=>{const g=u*2*PI,q=sin(BRAZO),c=cos(BRAZO),l=mez(a,b,v),R0=rad(g,v);return [s*(HOMBRO[0]+q*l+c*R0*cos(g)),HOMBRO[1]-c*l+q*R0*cos(g),R0*sin(g)]}
for(const s of w2){const eje=[HOMBRO[0]+sin(BRAZO)*.116,HOMBRO[1]-cos(BRAZO)*.116,0];top('blusa','punoB'+s,null,{tipo:0,color:2,error:.0006,hecha:()=>lamina(aroManga(s,.1085,.1275,(g,v)=>mez(.0738,.0678,v**.8)+.0009*cos(20*g)*sin(PI*v)),{nu:80,nv:4,g:.0075,aro:true,hacia:p=>[p[0]*s-eje[0]>0?s:-s,(p[1]-eje[1])*2,p[2]*2]}),pesos:pesoManga(s)})}
{const base=g=>{const x=.0715*sin(g),z=-.018+.0675*cos(g);return [x,.9150-.17*z,z]},vuelo=g=>{const u=lim((g-.085)/.46),d=1;return .0530*(1-(1-u)**2.3)**.52*mez(1,.80,paso(1.6,2.9,g))}
 for(const s of w2){const filas=Array.from({length:31},(_,i)=>{const g=mez(.086,PI+.004,i/30),c=camina(macizoBG,base(s*g),[sin(s*g),-.45,cos(g)],max(.0008,vuelo(g)),5,.0082);return curva([base(s*g).map((v,e)=>v+(e===1?.004:0)),...c.slice(1)])});top('blusa','cuelloB'+s,null,{tipo:0,color:2,error:.0006,hecha:()=>lamina(telaEntre(filas),{nu:44,nv:7,g:.0060}),pesos:(x,y,z)=>N(['pecho',.94],['cuello',.06])})}
 pon('blusa','ropa',basto(por(blusa).tirilla,{color:2,tipo:0,h:.0038}))}
top('blusa','tapetaB',null,{tipo:0,color:2,error:.0005,hecha:()=>lamina((u,v)=>posa(macizoBG,[mez(-.0115,.0115,v),mez(.509,.889,u),.15],.0034),{nu:70,nv:4,g:.0050,hacia:()=>[0,.2,1]}),pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})
for(const y of [.862,.800,.735,.668,.600])top('blusa','botonB'+y,(x,Yy,z)=>smax(hypot(x,Yy-y)-.0076,abs(macizoBG(x,Yy,z)-.0070)-.0028,.0015),{tipo:6,color:11,caja:[-.012,y-.012,.05,.012,y+.012,.19],h:.0026,error:.0006,lejos:.02,pesos:(x,Y1,z)=>N(...pesoTorso(x,Y1,z))})
const escote=(x,y,z,a,b)=>max(hypot(x/a,(y-.945)/b)-1,-1)
// Por arriba la tela se apoya en la piel del hombro; la sisa es un óvalo que estrecha el tirante.
const sobreHombro=(x,y,z)=>{const h=hueso([.105,.865,-.004],[.120,.900,-.006],.040,.036)(abs(x),y,z)+.040*paso(.80,.885,y),d=smin(talle(x,y,z),h,.03);return y<.80?d:smin(d,pecho(x,y,z)-.0085+mez(.05,0,paso(.80,.86,y)),.010)}
const sisa=(a,x,y)=>(1-hypot((abs(x)-.208)/a,(y-.860)/.140))*a,cuelloEn=(x,y,z,f,e)=>max((1-hypot(x/.077,(y-.952)/mez(e,f,paso(-.035,.035,z))))*.077,min(.0875-hypot(x,z+.022),(y-.872)*.9))
const SOLO=(d,hueco)=>smax(d,-hueco,.003) // hueco solo donde se ve por dentro: junto al bajo
const tanque=(x,y,z)=>{
 const v=sobreHombro(x,y,z)-.8*arrugas(x,y,z);let d=smax(v,.4960+.004*sin(3*atan2(x,z))-y,.004)
 d=smax(d,sisa(.098,x,y),.005);d=smax(d,cuelloEn(x,y,z,.120,.084),.005)
 return SOLO(d,max(v+.0108+dob(.522,.504,y),y-.556))
}
const datoTorso=(x,y,z)=>[y-Y+.8*arrugas(x,y,z),0,-.05]
const pesoTorsoN=(x,y,z)=>N(...pesoTorso(x,y,z)),ribetea=(z,v,sis,cue,pesos,y0)=>{const F1=(x,y,z)=>v(x,y,z)+.0022
 top(z,'vivoCuello-'+z,null,{tipo:0,color:2,error:.0004,hecha:vivo(F1,cue,[0,y0,.11]),pesos});for(const s of w2)top(z,'vivoSisa-'+z+s,null,{tipo:0,color:2,error:.0004,hecha:vivo(F1,sis,[s*.122,.80,.09],{n:64}),pesos})}
const telaT=(x,y,z)=>sobreHombro(x,y,z)-.8*arrugas(x,y,z)
top('tirantes','tirantes',tanque,{h:.0048,dato:datoTorso,pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})
ribetea('tirantes',telaT,(x,y,z)=>sisa(.098,x,y),(x,y,z)=>cuelloEn(x,y,z,.120,.084),pesoTorsoN,.832)
// Camisa abierta: más ancha y larga, con solapas y botones
const holgado=(x,y,z)=>smin(macizoG(x,y,z)-.0085-.007*paso(.70,.50,y),cinturilla(x,y,z)-.0130,.035)
const PICO=.786,frenteAbierto=(x,y,z)=>z<0?1:abs(x)-(y<PICO?-.02+.2*(y-PICO):.052*lim((y-PICO)/(.905-PICO))**.85)
const camisa=(x,y,z)=>{const s=largoManga(x,y),h=holgado(x,y,z);let d=smax(h,.482+.006*cos(2*atan2(x,z))-y,.004);d=smax(d,y+.10*z-.9095-1.2*max(0,abs(x)-.084),.005);d=smax(d,min(s-.135,forro(x,y,z)-.030),.004);d=SOLO(d,max(h+.0106+max(dob(.508,.490,y),abs(x)>.17?dob(.112,.130,s):0),min(y-.552,.066-s)));d=smax(d,-frenteAbierto(x,y,z),.004);return smax(d,-max(hypot(x,z+.020)-.0735,.888-y),.004)}
const datoCamisa=(x,y,z)=>{const d=datoCamisetaG(x,y,z);return y<.70?[d[0],0,-.05]:d}
top('camisa','camisa',camisa,{h:.0052,dato:datoCamisa,pesos:pesoCamisetaG})
top('camisa','tapetaC',null,{error:.0005,datoMalla:true,hecha:conDato(()=>lamina((u,v)=>posa(holgado,[mez(-.0135,.0145,v),mez(.4865,PICO+.006,u),.16],.0022),{nu:58,nv:4,g:.0056,hacia:()=>[0,.2,1]}),(x,y,z)=>[datoCamisa(x,y,z)[0],0,-.05]),pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})
// Cuello cubano: una sola hoja que da la vuelta al escote. Detrás se levanta y dobla; delante se
// abre en solapa hasta el primer botón, con su muesca.
{const xV=y=>.052*lim((y-PICO)/(.905-PICO))**.85,G0=1.02,aro0=(g,r,y)=>[r*sin(g),y-.10*(-.018+r*cos(g)),-.018+r*cos(g)]
 const borde=curva([...[PI,2.7,2.35,2.0,1.65,1.32,G0].map(g=>aro0(g,.0700,.9130)),...[.900,.880,.856,.830,.806,PICO].map(y=>posa(holgado,[xV(y)+.0008,y,.09],0))]),n=60,Q=Array.from({length:n+1},(_,i)=>borde(i/n)),A=[0];for(let i=1;i<=n;i++)A.push(A[i-1]+hypot(...Q[i].map((v,e)=>v-Q[i-1][e])))
 const largoT=A[n],en=l=>{let i=1;while(i<n&&A[i]<l)i++;const t=(l-A[i-1])/(A[i]-A[i-1]||1);return Q[i].map((v,e)=>mez(Q[i-1][e],v,t))},lP=A[Math.round(n*6/12)]
 const WV=tabla([[0,.0200],[lP-.034,.0230],[lP-.006,.0400],[lP+.007,.0535],[lP+.016,.0520],[mez(lP,largoT,.45),.0370],[mez(lP,largoT,.75),.0195],[largoT-.008,.0050],[largoT,.0010]])
 const suave=(f,n)=>{let l=Array.from({length:n+1},(_,i)=>f(i/n));for(let k=0;k<2;k++)l=l.map((q,i)=>i&&i<n?q.map((p,j)=>p.map((v,e)=>(l[i-1][j][e]+2*v+l[i+1][j][e])/4)):q);return l},deTodo=l=>telaEntre(l.map(q=>curva(q)))
 // La vuelta: de pico a pico por la nuca. Delante es la solapa.
 const vueltaC=u=>{const k=2*u-1,s=k<0?-1:1,l=largoT*abs(k),B0=en(l),b=[s*B0[0],B0[1],B0[2]],del=paso(lP-.034,lP+.006,l),v=lim((l-lP)/(largoT-lP)),g=atan2(b[0],b[2]+.018)
  const D=uni([mez(sin(g),s,del),mez(-.40,mez(.30,-.12,v),del),mez(cos(g),-.25,del)]),c=camina(holgado,b,D,WV(l),5,.0050);return [posa(holgado,[b[0]-s*.0022*del,b[1],b[2]],-.0024),...c.map((p,i)=>i?p:posa(holgado,p,.0040))]}
 top('camisa','vueltaC',null,{tipo:0,error:.0005,hecha:()=>lamina(deTodo(suave(vueltaC,108)),{nu:132,nv:8,g:.0048,hacia:p=>[p[0]*.4,.35,p[2]+.05]}),pesos:()=>N(['pecho',1])})
 // La hoja: sube, dobla y cae. Su último filo va derecho del escote al pico.
 const LH=lP-.002,WH=tabla([[0,.0390],[LH*.45,.0410],[LH*.75,.0450],[LH,.0560]]),hojaC=u=>{const k=2*u-1,s=k<0?-1:1,l=LH*abs(k),B0=en(l),b=[s*B0[0],B0[1],B0[2]],fr=paso(LH*.55,LH,l),g=atan2(b[0],b[2]+.018),D=uni([mez(sin(g),s*.62,fr),mez(-.42,-.62,fr),mez(cos(g),.62,fr)]),c=camina(holgado,b,D,WH(l),5,.0112),up=mez(.0200,.0095,fr)
  return [[b[0]*.985,b[1]-.002,b[2]+.0003],[b[0]*1.045+D[0]*.002,b[1]+up,b[2]+(b[2]+.018)*.045+D[2]*.002],...c.slice(1)]}
 top('camisa','cuelloC',null,{tipo:0,error:.0005,hecha:()=>lamina(deTodo(suave(hojaC,72)),{nu:96,nv:9,g:.0056,hacia:p=>[p[0],.8,p[2]+.05]}),pesos:()=>N(['pecho',1])})
 top('camisa','bolsilloC',null,{tipo:0,error:.0004,hecha:()=>lamina((u,v)=>posa(holgado,[mez(.050,.098,v),mez(.806,.742-.009*(1-abs(2*v-1)),u),.13],.0026),{nu:12,nv:8,g:.0058,hacia:()=>[.2,.2,1]}),pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})}
for(const y of [.762,.692,.622,.552])top('camisa','boton'+y,(x,Yy,z)=>smax(hypot(x-.0005,Yy-y)-.0070,abs(holgado(x,Yy,z)-.0062)-.0030,.0015),{tipo:6,color:11,caja:[-.02,y-.012,.09,.02,y+.012,.19],h:.0026,error:.0006,lejos:.02,pesos:(x,Y1,z)=>N(...pesoTorso(x,Y1,z))})
// Vestido de tirantes con vuelo
const vuelo=torneado([[.300,.236,.206,0,.004],[.360,.222,.194,0,.004],[.430,.196,.170,0,.005],[.500,.172,.146,0,.006],[.560,.154,.130,0,.008],[.625,.147,.126,0,.008]],{tapa:.006})
const pliegue=(x,y,z)=>{const g=atan2(x,z),k=paso(.60,.36,y);return k*(.0095*sin(9*g+.5)+.0040*sin(16*g+2.1))}
const pesoFalda=(x,y,z)=>{const k=x<0?'D':'I',o=x<0?'I':'D',h=paso(.560,.400,y),l=paso(-.02,.15,abs(x));return mezcla(N(...pesoTorso(x,y,z)),N(['cadera'+k,.5+.38*l],['cadera'+o,.5-.38*l]),.74*h)}
// La falda va por dentro de la blusa: más ceñida arriba que el vestido
const vueloF=torneado([[.300,.236,.206,0,.004],[.360,.219,.192,0,.004],[.430,.190,.166,0,.004],[.490,.163,.139,0,.004],[.530,.149,.125,0,.003],[.590,.144,.118,0,.002]],{tapa:.006})
const faldaDe=bajo=>(x,y,z)=>{const v=vueloF(x,y,z)-pliegue(x,y,z);return SOLO(smax(v,bajo-y,.004),max(v+.0106+dob(bajo+.026,bajo+.008,y),y-.545))}
const vestido=(x,y,z)=>{
 const v=smin(sobreHombro(x,y,z)-.8*arrugas(x,y,z)*paso(.60,.66,y),vuelo(x,y,z)-pliegue(x,y,z),.030);let d=smax(v,.336-y,.004)
 d=smax(d,sisa(.103,x,y),.005);d=smax(d,cuelloEn(x,y,z,.128,.092),.005);return SOLO(d,max(v+.0108+dob(.362,.344,y),y-.520))}
top('vestido','vestido',vestido,{tipo:25,color:1,caja:[-.27,.31,-.24,.27,.96,.24],h:.0058,error:.0011,dato:datoTorso,pd:0,pw:.032,pesos:(x,y,z)=>{const t=paso(.52,.62,y),a={};for(const [b,w] of pesoFalda(x,y,z))a[b]=(a[b]||0)+w*(1-t);for(const [b,w] of N(...pesoTorso(x,y,z)))a[b]=(a[b]||0)+w*t;const l=Object.entries(a).sort((p,q)=>q[1]-p[1]).slice(0,4),s=l.reduce((u,v)=>u+v[1],0);return l.map(([b,w])=>[+b,w/s])}})
ribetea('vestido',telaT,(x,y,z)=>sisa(.103,x,y),(x,y,z)=>cuelloEn(x,y,z,.128,.092),pesoTorsoN,.824)
{const S=(x,y,z)=>smin(talle(x,y,z),vuelo(x,y,z),.03);top('vestido','cinto',null,{tipo:0,color:2,error:.0006,hecha:()=>lamina((u,v)=>{const y=mez(.6200,.6440,v),g=u*2*PI;let r=.15;for(let k=0;k<14;k++)r-=S(sin(g)*r,y,cos(g)*r)-.0035;return [sin(g)*r,y,cos(g)*r]},{nu:60,nv:4,g:.0080,aro:true,hacia:p=>[p[0],0,p[2]]}),pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})}
// Bañador de una pieza y braguita
const bragaBase=(x,y,z)=>smin(cinturilla(x,y,z)+.006,huevo(.062,.468,-.006,.082,.070,.106)(abs(x),y,z),.03)
const pierna=(x,y,z)=>.098-hypot((abs(x)-.150)*.92,(y-.405)*1.0)
const muslosE=w2.map(s=>enPierna(s,piernaLocal))
const lineaPierna=(x,z)=>mez(mez(.4215,.4320,paso(-.06,.06,z)),mez(.500,.512,paso(-.06,.06,z)),paso(.030,.176,abs(x))**.86)
// Una segunda piel de una pieza: pecho, caderas y muslos a la vez, y encima solo cortes.
const entero=(x,y,z)=>{const m=smin(nalga(x,y,z),smin(muslosE[0](x,y,z),muslosE[1](x,y,z),.030),.012),c=min((y<.66?smin(pecho(x,y,z),m,.018):pecho(x,y,z))-.0064,talle(x,y,z)+.0060);return smax(smax(smax(c,sisa(.101,x,y),.005),cuelloEn(x,y,z,.152,.175),.005),lineaPierna(x,z)-y,.0045)}
top('entero','entero',entero,{h:.0048,dato:datoTorso,caja:[-.20,.38,-.16,.20,.96,.18],pesos:pesoEntero})
ribetea('entero',(x,y,z)=>min(pecho(x,y,z)-.0064,talle(x,y,z)+.0060),(x,y,z)=>sisa(.101,x,y),(x,y,z)=>cuelloEn(x,y,z,.152,.175),pesoEntero,.800)
// Delantal
const forro=(x,y,z)=>smin(talle(x,y,z),cinturilla(x,y,z),.03)
const aDist=(S,g,y,o)=>{let q=.16;for(let k=0;k<18;k++)q-=S(sin(g)*q,y,cos(g)*q)-o;return q}
const panoDe=(y0,y1,W,o0,G={nu:36,nv:20})=>()=>{const F=(x,y,z)=>forro(x,max(y,.470),z);return lamina((v,u)=>{const y=mez(y0,y1,v),w=W(y),o=o0+.0185*paso(.72,.53,y);let a=0,b=1.45;for(let k=0;k<20;k++){const m=(a+b)/2;if(sin(m)*aDist(F,m,y,o)<w)a=m;else b=m}const g=(2*u-1)*(a+b)/2,cae=paso(.50,.37,y),R0=aDist(F,g,y,o)+cae*(.010+.0070*sin(5*g+.6));return [sin(g)*R0,y-.004*cos(3*g)*cae,cos(g)*R0]},{...G,g:.0072,hacia:()=>[0,.1,1]})}
top('delantal','delantal',null,{tipo:20,color:8,error:.0007,hecha:panoDe(.802,.372,y=>mez(.150,.086,paso(.605,.700,y)),.0150),pesos:pesoFalda})
top('delantal','bolsilloDelantal',null,{tipo:20,color:7,error:.0006,hecha:panoDe(.566,.474,()=>.082,.0205,{nu:12,nv:20}),pesos:pesoFalda})
top('delantal','cinta',(x,y,z)=>smax(abs(forro(x,y,z)-.0100)-.0050,abs(y-.610)-.0100,.004),{tipo:0,color:8,caja:[-.19,.59,-.17,.19,.63,.19],pesos:pesoEntero})
for(const s of w2)top('delantal','tirante'+s,tubo([[s*.082,.795,.122],[s*.096,.860,.094],[s*.088,.922,.020],[s*.082,.905,-.075],[s*.060,.780,-.118],[s*.020,.620,-.130]],.0085,{n:26}),{tipo:0,color:8,caja:s<0?[-.12,.59,-.16,.0,.95,.15]:[0,.59,-.16,.12,.95,.15],pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})

// Peto: el talle entero de una pieza, con pechera, espalda, cinturilla y tirantes posados
// sobre los hombros. La camiseta va por dentro, más ceñida, y no asoma por el bajo.
const talleP=torneado([[.440,.1600,.1370,0,-.003],[.470,.1590,.1360,0,-.002],[.490,.1575,.1340,0,-.002],[.520,.1530,.1285,0,0],[.560,.1470,.1235,0,.004],[.600,.1435,.1215,0,.007],[.640,.1425,.1215,0,.0090],[.700,.1445,.1215,0,.0050],[.765,.1490,.1150,0,0],[.830,.1410,.1040,0,-.005],[.880,.114,.088,0,-.008]],{tapa:.004,cuadra:2.26})
const torsoP=(x,y,z)=>y>.80?talleG(x,y,z):y<.69?talleP(x,y,z):mez(talleP(x,y,z),talleG(x,y,z),paso(.69,.80,y)),arrugasP=(x,y,z)=>arrugasG(x,y,z)*mez(.18,1,max(paso(.76,.84,y),paso(.03,.07,largoManga(x,y))*paso(.16,.19,abs(x)))),macizoP0=macizoDe(torsoP),macizoP=(x,y,z)=>macizoP0(x,y,z)-arrugasP(x,y,z)
pon('camisetaP','ropa',basto(R.camiseta,{n:'camisetaP',color:1,error:.0007,f:camisetaDe(torsoP,arrugasP,()=>.546,false),pesos:pesoCamisetaDe(torsoP),dato:(x,y,z)=>[y-Y,largoManga(x,y),torsoP(x,y,z)-mangaG(x,y,z)]}));pon('camisetaP','ropa',basto(R.cuello,{n:'cuelloP',color:2,bajo:[]}))
// El filo de arriba, en desarrollo: alto según lo que se anda alrededor del cuerpo (0 delante, .44 detrás).
const FILO=[[-.03,.7665],[0,.7670],[.060,.7655],[.0725,.7620],[.0790,.7520],[.0815,.7300],[.0880,.7000],[.1020,.6700],[.1260,.6450],[.1600,.6290],[.2100,.6230],[.2560,.6250],[.2930,.6370],[.3210,.6570],[.3400,.6820],[.3520,.7050],[.3640,.7160],[.3850,.7195],[.4400,.7200],[.4700,.7200]]
const sobreFilo=(u,y)=>{let d=9,s=1;for(let i=0;i<FILO.length-1;i++){const [a,b]=FILO[i],[c,e]=FILO[i+1],p=c-a,q=e-b,t=lim(((u-a)*p+(y-b)*q)/(p*p+q*q)),h=hypot(u-a-p*t,y-b-q*t);if(h<d){d=h;s=p*(y-b)-q*(u-a)>0?1:-1}}return d*s}
const vueltaP=(x,z)=>.14*abs(atan2(x,z-.002))
// Arriba se despega un dedo de la camiseta; en la cadera se ciñe y muere a ras, como un pantalón de una pieza.
const mediaP=(x,y,z)=>{const t=paso(.556,.522,y),a=talleP(x,y,z)-.0084;return t<=0?a:mez(a,cinturilla(x,max(y,.500),z)-.0008,t)}
const petoTela=(x,y,z)=>{const f=sobreFilo(vueltaP(x,z),y),cin=paso(.5445,.5415,y),e=.0036+.0013*camp(f+.0036,.0032)+.0019*cin;let d=abs(mediaP(x,y,z)-.0010*cin)-e;d=smax(d,f,.0045);return smax(d,.5105+.0012*sin(3*atan2(x,z)+.4)-y,.004)}
const pesoPeto=(x,y,z)=>pesoEntero(x,y,z),datoPeto=(x,y,z)=>{const u=vueltaP(x,z);return [sobreFilo(u,y),1,u+(u<.21?-y:y)]}
top('peto','peto',petoTela,{tipo:28,color:3,caja:[-.21,.455,-.18,.21,.78,.18],h:.0052,error:.0007,pd:.6,pesos:pesoPeto,dato:datoPeto})
const FB=(x,y)=>max(max(abs(x)-.0430,y-.7200),.6540-.0100*lim(1-abs(x)/.043)-y)
top('peto','bolsilloPeto',null,{tipo:28,datoMalla:true,color:3,error:.0004,hecha:conDato(()=>lamina((u,v)=>{const w=mez(-.0430,.0430,v),y=mez(.7200,.6540-.0100*(1-abs(2*v-1)),u);return posa(mediaP,[w,y,.13],.0052)},{nu:16,nv:14,g:.0046,hacia:()=>[0,.1,1]}),(x,y)=>[FB(x,y),1,abs(x)>.038?y:x]),pesos:pesoPeto})
for(const s of w2){
 // De la hebilla de delante, por encima del hombro, a la esquina de la espalda. Cinta plana: solo se posa el centro.
const S=(x,y,z)=>smin(smax(macizoP(x,y,z),y+.17*z-.9120,.012),mediaP(x,y,z)-.0030,.006),O=[.800,-.010],F0=-.46,F1=PI+.70,anchoX=tabla([[F0,.0605],[.10,.0700],[.75,.0885],[PI/2,.0985],[2.35,.0890],[3.1,.0690],[F1,.0520]]),nT=46,nV=4
 const cae=(x,f,o)=>{let a=0,b=.25;for(let k=0;k<26;k++){const m=(a+b)/2;if(S(x,O[0]+sin(f)*m,O[1]+cos(f)*m)<o)a=m;else b=m}return (a+b)/2}
 let RR=Array.from({length:nT+1},(_,i)=>{const t=i/nT,f=mez(F0,F1,t);return Array.from({length:nV+1},(_,j)=>cae(s*(anchoX(f)+mez(-.0128,.0128,j/nV)),f,mez(.0050,.0086,max(paso(.14,.04,t),paso(.92,.98,t)))))}),R0=RR
 for(let k=0;k<4;k++)RR=RR.map((q,i)=>q.map((v,j)=>i&&i<nT?max(R0[i][j]-.0004,(RR[i-1][j]+2*v+RR[i+1][j])/4):v))
 const malla4=RR.map((q,i)=>{const f=mez(F0,F1,i/nT);return curva(q.map((r,j)=>[s*(anchoX(f)+mez(-.0128,.0128,j/nV)),O[0]+sin(f)*r,O[1]+cos(f)*r]))})
 top('peto','tirantePeto'+s,null,{tipo:28,datoMalla:true,color:3,error:.0005,hecha:conDato(()=>lamina(telaEntre(malla4),{nu:nT,nv:nV,g:.0052,hacia:p=>[p[0]*.2,p[1]-.80,p[2]]}),(x,y,z,v,u)=>[(v-.5)*.0256,2,u*.44]),pesos:(x,y,z)=>pesoCamisetaDe(torsoP)(x,y,z)})
 const o=posa(S,[s*.0615,.7480,.135],.0130),n=gradiente(S,...o);top('peto','hebilla'+s,(x,y,z)=>{const d=[x-o[0],y-o[1],z-o[2]],h=d[0]*n[0]+d[1]*n[1]+d[2]*n[2],r=hypot(d[0]-n[0]*h,d[1]-n[1]*h,d[2]-n[2]*h);return min(smax(r-.0105,abs(h)-.0026,.002),hypot(r-.0088,h-.0016)-.0024)},{tipo:7,color:9,caja:[o[0]-.018,o[1]-.018,o[2]-.018,o[0]+.018,o[1]+.018,o[2]+.018],h:.0026,error:.0004,lejos:.02,pesos:()=>N(['pecho',1])})
 for(const y of [.6040,.5720]){const q=posa(mediaP,[s*.152,y,.020],.0040),m=gradiente(mediaP,...q);top('peto','botonPeto'+s+y,(x,Yy,z)=>{const d=[x-q[0],Yy-q[1],z-q[2]],h=d[0]*m[0]+d[1]*m[1]+d[2]*m[2],r=hypot(d[0]-m[0]*h,d[1]-m[1]*h,d[2]-m[2]*h);return smax(r-.0072,abs(h)-.0026,.002)},{tipo:7,color:9,caja:[q[0]-.012,q[1]-.012,q[2]-.012,q[0]+.012,q[1]+.012,q[2]+.012],h:.0024,error:.0004,lejos:.02,pesos:pesoPeto})}
}

// ── Abajo ───────────────────────────────────────────────────────────────────
const pesoPant=(x,y,z)=>{const k=x<0?'D':'I',h=paso(.514,.420,y),l=max(paso(-.016,.046,abs(x)),paso(.458,.428,y)),o=x<0?'I':'D';return mezcla(N(...pesoTorso(x,y,z)),N(['cadera'+k,.5+.5*l],['cadera'+o,.5-.5*l]),h)}
const ceñida=(x,y,z)=>cinturilla(x,y,z)+.0055*paso(.488,.512,y)
const bajo=(z,n,f,o)=>pon(z,'ropa',{n,tipo:2,color:3,f,caja:[-.24,.36,-.17,.24,.605,.17],h:.0064,error:.0009,lejos:.005,pd:.10,pesos:pesoPant,dato:(x,y,z)=>[baja(x,y),z,abs(x)-.10],tira:(x,y)=>y>.575,...o})
pon('corto','ropa',basto(R.pantalon,{color:3,error:.0009,pesos:pesoPant,f:(x,y,z)=>R.pantalon.f(x,y,z)+.0055*paso(.488,.512,y)}));pon('corto','ropa',basto(R.vuelta,{color:4,error:.0009,h:R.vuelta.h}))
const pernera=(a,fin)=>hueso([.0880,.488,-.002],[.092+.06*fin,.528-fin,0],a,a+.012*fin/.2)
const perneras=(P0,x,y,z)=>smin(P0(x,y,z),P0(-x,y,z),.012)
{const p=pernera(.0835,.205),F=.212,t=(x,y,z)=>smin(ceñida(x,y,z),perneras(p,x,y,z),.028)-1.1*arrugaPantalon(x,y,z),h=(x,y,z)=>max(p(abs(x),y,z)-1.1*arrugaPantalon(x,y,z)+.0100+dob(F-.024,F-.008,baja(x,y)),.10-baja(x,y));bajo('bermuda','bermuda',(x,y,z)=>smax(smax(t(x,y,z),baja(x,y)-F,.004),-h(x,y,z),.004),{caja:[-.26,.29,-.17,.26,.605,.17],pesos:(x,y,z)=>{const k=x<0?'D':'I',m=.55*paso(.10,.20,baja(x,y)),v=pesoPant(x,y,z).map(([b,w])=>[b,b===B['cadera'+k]?w*(1-m):w]),c=pesoPant(x,y,z).find(q=>q[0]===B['cadera'+k]);if(c&&m>.01)v.push([B['muslo'+k],c[1]*m]);return v.filter(q=>q[1]>.004)}})
 pon('cordonB','ropa',{n:'cordonB',tipo:0,color:4,f:une(.002,...w2.map(s=>tubo([[0,.545,.128],[s*.012,.536,.140],[s*.022,.510,.146],[s*.026,.482,.142]],.0036,{n:14}))),caja:[-.04,.47,.10,.04,.56,.16],h:.0030,error:.0006,lejos:.02,pesos:()=>N(['pelvis',1])})}
{const g=torneado([[-.386,.0600,.0660,0,-.002],[-.330,.0615,.0670,0,-.006],[-.260,.0640,.0690,0,-.004],[-.200,.0680,.0720,0,.002],[-.110,.0780,.0820,0,.002],[-.045,.0815,.0880,0,0],[-.005,.0725,.0810,0,0],[.030,.0530,.0640,0,0]],{tapa:.006}),pl=(x,y,z)=>.0036*sin(y*95+6*x)*camp(y+.345,.05)+.0030*sin(y*80+2*z*40)*camp(y+.215,.04),cana=s=>enPierna(s,(x,y,z)=>g(x,y,z)-pl(x,y,z)),D=cana(-1),I=cana(1)
 const t=(x,y,z)=>smin(ceñida(x,y,z),smin(D(x,y,z),I(x,y,z),.012),.028)-arrugaPantalon(x,y,z)*paso(.38,.44,y),k=.378
 bajo('largo','largo',(x,y,z)=>{const u=enPierna(x<0?-1:1,(a,b)=>-b)(x,y,z);return SOLO(smax(t(x,y,z),u-k,.004),max((x<0?D:I)(x,y,z)+.0106+dob(k-.020,k-.006,u),k-.055-u))},{caja:[-.24,.12,-.17,.24,.605,.17],h:.0058,pesos:(x,y,z)=>{if(y>.42)return pesoPant(x,y,z);const s=x<0?-1:1,l=pesoPierna(s)(x,y,z),t=paso(.42,.36,y),a={};for(const [b,w] of pesoPant(x,y,z))a[b]=(a[b]||0)+w*(1-t);for(const [b,w] of l)a[b]=(a[b]||0)+w*t;const L1=Object.entries(a).sort((p,q)=>q[1]-p[1]).slice(0,4),S=L1.reduce((u,v)=>u+v[1],0);return L1.map(([b,w])=>[+b,w/S])}})}
bajo('falda','falda',(x,y,z)=>{const f=faldaDe(.372)(x,y,z);return smin(smax(f,y-.560,.005),smax(abs(cinturilla(x,y,z)-.001)-.0055,abs(y-.565)-.018,.004),.01)},{tipo:25,h:.0058,error:.0012,pd:0,pw:.012,caja:[-.25,.35,-.22,.25,.605,.22],pesos:pesoFalda})
bajo('braga','braga',(x,y,z)=>smax(smax(bragaBase(x,y,z),pierna(x,y,z),.006),y-.555,.005),{tipo:20,caja:[-.18,.38,-.15,.18,.58,.15],tira:null})
bajo('braga','lazos',une(.003,...w2.flatMap(s=>[-1,1].map(d=>tubo([[s*.150,.532,.010],[s*.170,.540,.010+d*.020],[s*.176,.522,.010+d*.034],[s*.166,.512,.010+d*.016],[s*.152,.530,.010]],.0042,{n:14})))),{tipo:0,color:4,caja:[-.20,.49,-.05,.20,.56,.07],h:.0036,tira:null,pesos:()=>N(['pelvis',1])})

// ── Calzado ─────────────────────────────────────────────────────────────────
for(const s of w2){
 for(const [n,c] of [['calcetin',11],['huella',9],['media',6],['pala',5],['capucha',6],['ojetera',2],['lengua',6],['talonera',2]])pon('bambas','ropa',basto(R[n+s],{color:c,error:.0009,h:R[n+s].h*1.15,lejos:n==='pala'||n==='media'||n==='calcetin'?.005:.02}))
 pon('bambas','ropa',basto(R['cordon'+s],{color:11,error:.0008,h:.0028,lejos:.03}));pon('bambas','ropa',basto(R['acolchado'+s],{color:6,error:.0009,lejos:.02}))
 const suela=(x,y,z)=>smax(planta(x,z)-.0040,max(-.1010-y,y+.0835),.005),pie=(n,f,o)=>({n:n+s,tipo:6,color:5,f:enPie(s,f),caja:cajaPie(s),h:.0044,error:.0008,lejos:.006,pesos:pesoPie(s),...o})
 const cana=o=>(x,y,z)=>{const v=-.0195;return 0}
 pon('chanclas','ropa',pie('suela',suela,{color:6}))
 for(const l of w2)pon('chanclas','ropa',pie('tira'+l,tubo([[-.0150,-.0745,.0880],[-.0100,-.0440,.0700],[l*.030-.004,-.0400,.0380],[l*.0430,-.0600,.0050],[l*.0420,-.0820,-.0120]],.0070,{n:22}),{color:5,h:.0036}))
 pon('sandalias','ropa',pie('suelaS',suela,{color:9}))
 // Las tiras rodean el pie: se apoyan en la planta y suben por el empeine
 const cinta=(z0,a,g)=>(x,y,z)=>{const e=huevo(.001,-.0640,z0,.0510,.0400,.2)(x,y,z);return smax(smax(abs(e-.0010)-.0036,abs(z-z0-.22*(y+.06))-a,.003),-.0860-y,.002)}
 pon('sandalias','ropa',pie('tiraA',cinta(.066,.0130),{tipo:5}));pon('sandalias','ropa',pie('tiraB',cinta(.022,.0100),{tipo:5}))
 pon('sandalias','ropa',pie('tobilloS',tubo(Array.from({length:12},(_,i)=>{const g=i*PI/6;return [.0410*sin(g),-.012-.008*cos(g),-.010+.0440*cos(g)]}),.0058,{n:36,cerrado:true}),{tipo:5,h:.0036}))
}

// ── En la cabeza ────────────────────────────────────────────────────────────
const enC=f=>mueve(f,0,Hy,0),gorro=(z,n,f,o)=>pon(z,'ropa',{n,tipo:20,color:7,f:enC(f),caja:[-.36,Hy-.06,-.46,.36,Hy+.38,.46],h:.0060,error:.0009,lejos:.006,pesos:()=>[[B.gorro,1]],...o})
// Gorra de seis gajos: frontal que sube derecho, media luna detrás y visera que se curva.
// «v» la gira en planta y F da la altura del borde, así que del revés también se cala bien.
const gorraDe=(v,F)=>{
 const c=cos(v),q=sin(v),loc=(x,z)=>{z+=.022;return [x*c-z*q,x*q+z*c]},base=huevo(0,.052,-.024,.303,.268,.303)
 const copa=(x,y,z)=>{const [a,b]=loc(x,z);return base(x,y,z)-.018*camp(atan2(a,b),.72)*paso(.10,.20,y)*(1-paso(.23,.32,y))}
 const media=(x,y,z)=>{const [a,b]=loc(x,z),h=y-F(z)-.019;return max((hypot(a/.060,h/.056)-1)*.052,-h,b+.15)}
 return {copa,F,
  casco:(x,y,z)=>smax(smax(smax(copa(x,y,z),F(z)-y,.006),-(copa(x,y,z)+.0105),.004),-media(x,y,z),.005),
  // Sale de la copa a ras, avanza en óvalo y se curva hacia los lados
  ala:(largo,fi=1.0,arco=.95)=>()=>{const mundo=(a,b)=>[a*c+b*q,-a*q+b*c-.022],nace=ph=>{let r=.30,p;for(let k=0;k<20;k++){const [x,z]=mundo(sin(ph)*r,cos(ph)*r);p=[x,F(z)+.007,z];r-=copa(...p)+.008}return {p,a:sin(ph)*r,b:cos(ph)*r}},Z=nace(fi)
   const m=lamina((u,w)=>{const k=2*u-1,e=nace(k*fi),t=k*PI/2,A=Z.a*Math.sign(k)*abs(sin(t))**.90,Bb=Z.b+largo*max(0,cos(t))**.80,x=mez(e.a,A,w),b=mez(e.b,Bb,w),[X,z]=mundo(x,b),h=max(0,cos(t));return [X,e.p[1]-w*(.026*h**.7+arco*A*A*h**.5)+.007*sin(PI*w)*h,z]},{nu:46,nv:9,g:.0092,hacia:()=>[0,1,0]});for(let i=1;i<m.p.length;i+=3)m.p[i]+=Hy;for(let i=1;i<m.d.length;i+=3)m.d[i]=1;return m},
  parche:(x,y,z)=>{const [a,b]=loc(x,z);return smax(smax(abs(copa(x,y,z)-.0030)-.0036,hypot(a,(y-.205)*1.12)-.044,.003),-b,.002)},
  datoParche:(x,y,z)=>[loc(x,z)[0],y-Hy-.205,0]}
}
const DERECHA=gorraDe(0,z=>.074+.120*z),REVES=gorraDe(PI-.30,z=>.082+.150*z)
for(const [z,G] of [['gorra',DERECHA],['gorraR',REVES]]){
 gorro(z,z,G.casco,{tipo:26,dato:(x,y,zz)=>[z==='gorra'?0:PI-.30,0,0]})
 gorro(z,'viseraG'+z,x0=>1,{f:null,caja:null,hecha:G.ala(.262),tipo:27,color:8,error:.0005})
 gorro(z,'botonG'+z,huevo(0,.321,-.024,.018,.009,.018),{tipo:0,color:8,h:.0040,lejos:.02})
 gorro(z,'parche'+z,G.parche,{tipo:21,color:11,h:.0040,caja:z==='gorra'?[-.07,Hy+.14,.10,.07,Hy+.27,.34]:[-.16,Hy+.14,-.38,.16,Hy+.27,-.10],dato:G.datoParche})
}
gorro('visera','banda',(x,y,z)=>smax(abs(DERECHA.copa(x,y,z)+.002)-.0060,abs(y-DERECHA.F(z)-.026)-.026,.005),{tipo:8,color:7})
// La misma felpa, sin visera
gorro('felpa','bandaF',(x,y,z)=>smax(abs(DERECHA.copa(x,y,z)+.002)-.0072,abs(y-DERECHA.F(z)-.022)-.027,.006),{tipo:8,color:7})
gorro('visera','viseraV',x0=>1,{f:null,caja:null,hecha:DERECHA.ala(.256),tipo:27,color:8,error:.0005})
// De pescador: copa blanda y ala corta que cae, calado hacia atrás para que se vea la cara
const enPesca=f=>gira(f,[-.150,0,.02],[0,.080,-.022])
const copaP=torneado([[-.012,.300,.300,0,0],[.060,.295,.295,0,0],[.140,.279,.278,0,0],[.196,.255,.254,0,0],[.228,.226,.225,0,0]],{tapa:.050})
const alaP=(x,y,z)=>{const r=hypot(x,z),a=atan2(x,z),v=lim((r-.292)/.100),h=.004-.058*v-.010*v*v+.0055*v*sin(3*a+.7);return smax(smax(abs(y-h)-.0064,r-.391-.003*sin(4*a),.005),.290-r,.004)*.84}
const pesca=(x,y,z)=>smin(smax(smax(copaP(x,y,z),-.004-y,.004),-(copaP(x,y,z)+.0125),.004),alaP(x,y,z),.014)
gorro('pescador','pescador',enPesca(pesca),{tipo:27,caja:[-.42,Hy-.08,-.45,.42,Hy+.36,.41],h:.0060,error:.0012,dato:(X,Y,Z)=>{const r=hypot(X,Z+.022);return [r>.30?(r-.300)/.100:0,r>.30?1:2,0]}})
gorro('pescador','cintaP',x0=>1,{f:null,caja:null,color:8,tipo:0,error:.0006,hecha:()=>{const m=matriz(-.150,0,.02);return lamina((u,v)=>{const g=u*2*PI,y=mez(.018,.052,v);let r=.29;for(let k=0;k<14;k++)r-=copaP(sin(g)*r,y,cos(g)*r)-.0028;const p=aplica(m,[sin(g)*r,y,cos(g)*r],[0,.080+Hy,-.022]);return p},{nu:72,nv:4,g:.0070,aro:true,hacia:p=>[p[0],0,p[2]+.022]})}})
// El de paja va más calado que el de Anahí
const calado=f=>mueve(f,0,-.056,0),bajada=c=>[c[0],c[1]-.056,c[2],c[3],c[4]-.056,c[5]]
// La cinta, en lámina: siguiendo la copa sale lisa y sin mellas
pon('paja','ropa',{n:'cintaPaja',color:8,tipo:0,error:.0006,lejos:.007,pesos:SO.cinta.pesos,hecha:()=>{const m=matriz(-.105,0,.030);return lamina((u,v)=>{const g=u*2*PI,y=mez(.0120,.0705,v)+.0016*sin(3*g);let r=.31;for(let k=0;k<18;k++)r-=sombrero.macizo(sin(g)*r,y,cos(g)*r)-.0052;return aplica(m,[sin(g)*r,y,cos(g)*r],[0,Hy+.196-.056,-.022])},{nu:80,nv:4,g:.0068,aro:true,hacia:p=>[p[0],0,p[2]+.022]})}})
for(const n of ['paja','ribeteAla','lazada','nudo'])pon('paja','ropa',basto(SO[n],{color:n==='paja'?7:n==='ribeteAla'?7:8,tipo:n==='paja'||n==='ribeteAla'?11:0,error:n==='paja'?.0013:.0006,h:n==='paja'?SO[n].h*1.15:SO[n].h*.86,lejos:.007,f:calado(SO[n].f),caja:bajada(SO[n].caja),bajo:(SO[n].bajo||[]).map(calado),dato:SO[n].dato?(x,y,z)=>SO[n].dato(x,y+.056,z):undefined}))
// Flor en el pelo
gorro('flor','petalosF',gira(sombrero.margarita(7,.0440,.0110),[-.10,.98,0],[.279,.104,.098]),{tipo:6,color:7,h:.0034,caja:[.20,Hy+.03,.01,.36,Hy+.18,.19]})
gorro('flor','botonF',gira(huevo(0,0,.010,.015,.015,.010),[-.10,.98,0],[.279,.104,.098]),{tipo:0,color:8,h:.0032,caja:[.25,Hy+.06,.06,.33,Hy+.15,.14]})

// ── Gafas ───────────────────────────────────────────────────────────────────
const aroG=(s,a,b,cuadra)=>Array.from({length:18},(_,i)=>{const g=i*PI/9,c=cos(g),d=sin(g),q=1/(abs(c)**cuadra+abs(d)**cuadra)**(1/cuadra),x=s*(.103+a*c*q),y=-.010+b*d*q;return [x,y,max(zCara(x,y),zCara(s*.103,-.010)-.020)+.0170]})
const gaf=(z,n,f,o)=>pon(z,'ropa',{n,tipo:6,color:10,f:enC(f),caja:[-.31,Hy-.10,-.06,.31,Hy+.08,.31],h:.0040,error:.0012,lejos:.006,pesos:()=>[[B.cabeza,1]],...o})
const monturaDe=(a,b,c,g)=>une(.003,...w2.flatMap(s=>[tubo(aroG(s,a,b,c),g,{n:44,cerrado:true}),tubo([[s*(.103+a),.004,zCara(s*(.103+a),.004)+.016],[s*.238,.012,.150],[s*.2745,.018,.040],[s*.2790,.018,-.006],[s*.2790,.004,-.034],[s*.2720,-.024,-.050]],g*.9,{n:26})]),tubo([[-.103+a,.0,zCara(-.103+a,0)+.018],[0,.012,zCara(0,.012)+.022],[.103-a,.0,zCara(.103-a,0)+.018]],g,{n:12}))
gaf('gafas','montura',monturaDe(.064,.058,2,.0062),{})
gaf('gafasol','monturaS',monturaDe(.066,.050,3,.0072),{})
for(const s of w2)gaf('gafasol','lente'+s,(()=>{const z0=max(zCara(s*.103,-.01),0)+.004,kx=(zCara(s*.150,-.01)-zCara(s*.060,-.01))/.09;return (x,y,z)=>{const c=abs((x-s*.103)/.066),d=abs((y+.010)/.050),e=(c**3+d**3)**(1/3)-1,h=z0+kx*(x*s-.103)+.0135-1.2*(x*s-.103)**2;return smax(abs(z-h)-.0045,e*.045,.003)*.8}})(),{color:12,caja:s<0?[-.19,Hy-.08,.10,-.02,Hy+.06,.30]:[.02,Hy-.08,.10,.19,Hy+.06,.30],h:.0046})

// ── Encima ──────────────────────────────────────────────────────────────────
const cosa=(z,n,f,o)=>pon(z,'ropa',{n,tipo:4,color:7,f,caja:[-.25,.50,-.34,.25,.98,.20],h:.0060,error:.0009,lejos:.006,pesos:()=>N(['pecho',1]),...o})
const saco=smin2(caja(0,.735,-.200,.115,.135,.062,.050),huevo(0,.835,-.196,.108,.050,.058),.03)
function smin2(a,b,k){return (x,y,z)=>smin(a(x,y,z),b(x,y,z),k)}
cosa('mochila','saco',saco,{});cosa('mochila','bolsillo',caja(0,.680,-.262,.082,.060,.026,.022),{color:8});cosa('mochila','solapaM',(x,y,z)=>smax(abs(saco(x,y,z)-.004)-.005,max(.775-y,z+.165),.004),{color:8})
for(const s of w2)cosa('mochila','asa'+s,tubo([[s*.085,.870,-.150],[s*.096,.925,-.060],[s*.098,.915,.030],[s*.104,.850,.100],[s*.116,.740,.112],[s*.142,.660,.040],[s*.110,.640,-.130]],.0125,{n:34}),{color:8,caja:s<0?[-.18,.60,-.20,-.04,.96,.16]:[.04,.60,-.20,.18,.96,.16]})
cosa('rinonera','bolsa',caja(.035,.530,.166,.074,.038,.028,.024),{pesos:()=>N(['pelvis',.6],['cintura',.4])});cosa('rinonera','cremallera',tubo([[-.025,.552,.190],[.035,.555,.196],[.095,.552,.190]],.0036,{n:10}),{tipo:7,color:10,h:.0030,lejos:.02,pesos:()=>N(['pelvis',.6],['cintura',.4])})
cosa('rinonera','correaR',(x,y,z)=>smax(abs(forro(x,y,z)-.012)-.0052,abs(y-.545+.08*x)-.0110,.004),{tipo:0,color:8,caja:[-.21,.51,-.19,.21,.58,.20],pesos:()=>N(['pelvis',.6],['cintura',.4])})
// Toalla al hombro
cosa('toalla','toalla',(x,y,z)=>{const u=macizo(x,y,z)-.012;return smax(smax(abs(u)-.0085-.0012*sin(z*60+y*40),abs(x-.108)-.044,.007),.640+.02*sin(x*50)-y,.006)},{tipo:22,color:7,caja:[.04,.60,-.18,.19,.97,.18],dato:(x,y,z)=>[y,z,x]})
