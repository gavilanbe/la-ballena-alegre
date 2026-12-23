// El vestuario del camping: peinados, ropa, calzado y complementos que comparten los
// vecinos y el personaje que se crea al llegar. Todo sobre el cuerpo de Anahí.
// El «color» de cada pieza es una ranura, que se pinta al vestir a cada cual:
// 1 y 2 arriba · 3 y 4 abajo · 5 y 6 calzado · 7 y 8 cabeza · 9 cuero · 10 metal · 11 blanco
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,huevo,caja,hueso,tubo,torneado,mueve,gira,tabla} from './sdf.mjs'
import {INDICE as B,HUESOS,HOMBRO,MUSLO,PIERNA,L,CADERA as Y} from './huesos.mjs'
import * as cuerpo from './cuerpo.mjs'
import * as ropa from './ropa.mjs'
import * as blusa from './blusa.mjs'
import * as bano from './bano.mjs'
import * as sombrero from './sombrero.mjs'
import * as P from './pelo.mjs'
const {N,enBrazo,enPierna,pesoPierna,brazoLocal,piernaLocal,CABEZA,zCara,rostro}=cuerpo
const {talle,macizo,arrugas,largoManga,pesoTorso,baja,cinturilla,arrugaPantalon,pesoPantalon,enPie,cajaPie,pesoPie,planta,lomo}=ropa
const {azar,domo,caida,mechon,pielEn,estira,enZona,todo,pesoAtras,pesoFleco,pesoMecha,fijo,bota,uni,sobre,arco,EJE,NACE,MONO,rueda,desdeMono,C}=P
const Hy=CABEZA[1],w2=[-1,1]
const por=m=>Object.fromEntries(m.piezas.map(p=>[p.n,p])),R=por(ropa),BL=por(blusa),BA=por(bano),SO=por(sombrero),CU=por(cuerpo)
export const piezas=[]
const pon=(zona,g,p,o={})=>piezas.push({...p,...o,g,zona,viste:o.viste||zona})

// ── Peinados ────────────────────────────────────────────────────────────────
// Punto del cuero cabelludo: baja del remolino por la dirección f; pasado el
// domo sigue pegado a la nuca.
const cuero=(f,s,o)=>{if(s<=1.5)return domo(f,s,o);const y=.063-(s-1.5)*.26,r=pielEn(f,y)+o;return [sin(f)*r,y,C[2]+cos(f)*r]}
const tira=(f0,f1,s0,s1,o0,o1,{n=6,alza=0,cola=0}={})=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return cuero(mez(f0,f1,t),mez(s0,s1,t),mez(o0,o1,t)+alza*sin(PI*t)+cola*t**3)})
const radial=c=>uni(c.map((v,j)=>(v-C[j])/P.R[j]**2))
const cruza=(a,b,o,alza,cae=0)=>{const d=([f,q])=>{const p=domo(f,q,0);return uni(p.map((v,i)=>(v-C[i])/P.R[i]))},A=d(a),Z=d(b);return [0,.18,.38,.58,.78,1].map(t=>{const p=sobre(arco(A,Z,t),o+alza*sin(PI*t)-.008*t**4);p[1]-=cae*t**3;return p})}
const cerdas=(n,f)=>{for(let i=0;i<n;i++)f(i,azar(i*3.71+todo.length*.37),n>1?i/(n-1):0)}
const base=()=>{const v=P.casquete();v.zona=ZZ;todo.push(v)}
let ZZ='';const peinado=(z,f)=>{ZZ=z;enZona(z,()=>{base();f()})}
const vuelta=(n,k,a,b)=>k*(2*PI-2*a)/n+a+(b||0)
// Lados y nuca cortos: tres hiladas que se montan como tejas.
const ladosCortos=(filas,o=.016,ancho=.036,esc=1)=>{for(const [s0,s1,n,a,d] of filas)cerdas(n,(i,r,u)=>{const f=mez(a,2*PI-a,u),t=(r-.5)*.20;mechon({camino:tira(f,f+t,s0,s1+.10*(r-.5),o*.5,o,{cola:d*(.6+.8*r)}),ancho:ancho*(.85+.3*r),grueso:.0125*esc,anillos:9,giro:(r-.5)*.5,punta:.55,filo:1.5,peso:fijo,color:.36+.32*r,fase:i*1.9,raya:2})})}

peinado('revuelto',()=>{ // niño con remolino
 ladosCortos([[1.22,1.96,15,1.18,.010],[.86,1.62,15,1.02,.016],[.50,1.26,12,1.05,.022]])
 cerdas(12,(i,r,u)=>{const f=mez(-2.2,2.2,u)+(r-.5)*.3;mechon({camino:tira(f+.9,f+.2,.06,.78+.1*r,.016,.030,{alza:.008,cola:.020}),ancho:.040,grueso:.0150,anillos:10,giro:.25*(i%2?1:-1),punta:.50,filo:1.5,peso:fijo,color:.40+.34*r,fase:i})})
 cerdas(9,(i,r,u)=>{const f=mez(-.98,.98,u),x=f+.26;mechon({camino:[...tira(f-.25,x-.10,.34,1.10,.020,.030,{n:4}),cuero(x-.02,1.30,.028+.006*(i%2)),cuero(x+.10,1.46+.05*(i%3-1),.030+.012*r)],ancho:.037,grueso:.0140,anillos:12,giro:i%2?.2:-.2,punta:.46,filo:1.6,peso:pesoFleco,color:.46+.28*r,fase:i*1.3})})
 for(const [f,g] of [[2.6,.5],[3.4,-.4],[3.0,.1]])mechon({camino:[cuero(f,.10,.012),cuero(f,.22,.040),cuero(f+g*.3,.36,.068),cuero(f+g*.6,.50,.078)],ancho:.016,grueso:.010,anillos:9,punta:.7,filo:1.3,peso:fijo,color:.6})
})
peinado('raya',()=>{ // adulto peinado a un lado
 ladosCortos([[1.30,1.94,18,1.12,-.004],[1.02,1.70,17,1.08,-.002],[.72,1.42,14,1.30,0]],.015,.036,.8)
 cerdas(13,(i,r,u)=>{const a=[mez(-.66,-2.9,u),mez(1.02,.46,paso(0,.6,u))],b=[mez(.62,2.75,u),mez(1.34,1.32,u)];mechon({camino:cruza(a,b,.016+.005*(i%2),mez(.034,.012,u)),ancho:mez(.043,.052,u),grueso:.0165,anillos:13,giro:-.22,punta:.30,filo:1.8,peso:i<4?pesoFleco:fijo,color:.38+.32*r,fase:i*1.7,raya:2.4})})
 cerdas(6,(i,r,u)=>{const f=mez(-.70,-2.6,u);mechon({camino:tira(f+.06,f-.10,mez(1.02,.50,u),1.52,.012,.017,{alza:.004}),ancho:.044,grueso:.0130,anillos:9,giro:.2,punta:.4,filo:1.7,peso:fijo,color:.34+.26*r,fase:i})})
 mechon({camino:cruza([-.62,1.10],[.86,1.36],.024,.030),ancho:.030,grueso:.0150,anillos:12,giro:-.35,punta:.4,filo:1.5,peso:pesoFleco,color:.74})
})
peinado('tupe',()=>{ // joven, con volumen delante
 ladosCortos([[1.30,1.92,18,1.08,-.003],[1.00,1.66,17,1.04,-.002],[.70,1.36,14,1.16,0]],.013,.035,.8)
 cerdas(11,(i,r,u)=>{const f=mez(-.92,.92,u),k=1-abs(f)*.45;mechon({camino:[cuero(f,1.24,.002),cuero(f+.05,1.17,.050*k),cuero(f+.13,1.01,.098*k+.010*r),cuero(f+.26,.76,.112*k+.008*(i%2)),cuero(f*1.15+.42,.48,.080),cuero(f*1.5+.7,.30,.036)],ancho:.041,grueso:.0170,anillos:14,giro:(i%2?.18:-.18),punta:.40,filo:1.6,raiz:.4,peso:fijo,color:.42+.34*r,fase:i*1.5})})
 cerdas(8,(i,r,u)=>{const f=mez(1.5,2*PI-1.5,u);mechon({camino:tira(f*.98,f,.16,1.02,.022,.018),ancho:.056,grueso:.014,anillos:9,punta:.4,filo:1.7,peso:fijo,color:.36+.25*r,fase:i})})
 mechon({camino:[cuero(.42,1.20,.030),cuero(.50,1.34,.034),cuero(.62,1.46,.022)],ancho:.012,grueso:.008,anillos:8,punta:.7,filo:1.3,peso:pesoFleco,color:.7})
})
// Rizos: cada uno es un caracol que nace en la cabeza y se abre hacia fuera.
const caracol=(f,s,radio,alto,sentido,peso,color,grosor)=>{
 const c=cuero(f,s,0),n=uni([(c[0])/P.R[0],(c[1]-C[1])/P.R[1],(c[2]-C[2])/P.R[2]]),t=uni([cos(f),0,-sin(f)]),b=uni([n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]),a0=f*5+s*7,p=[]
 for(let k=0;k<=9;k++){const q=k/9,g=a0+sentido*q*7.4,r=radio*(1-.62*q),h=mez(-.004,alto,q**.8);p.push(c.map((v,i)=>v+(t[i]*cos(g)+b[i]*sin(g))*r+n[i]*h))}
 mechon({camino:p,ancho:grosor,grueso:grosor*.72,anillos:13,giro:.5,punta:.22,filo:1.8,raiz:.6,peso,color,nor:()=>n,raya:1.6,fase:f})
}
const rizada=(zona,o,rad,g)=>peinado(zona,()=>{
 for(const [s,n,a] of [[.12,3,0],[.46,8,0],[.84,12,0],[1.18,15,0],[1.50,12,1.14],[1.80,10,1.50]])cerdas(n,(i,r,u)=>{
  const f=a?mez(a,2*PI-a,u):i*2*PI/n+s*3;if(!a&&s>1.1&&cos(f)>.52&&sin(f)*0>=0&&abs(atan2(sin(f),cos(f)))<.98&&s>1.3)return
  caracol(f,s+(r-.5)*.10,rad*(.88+.3*r),o*(.75+.5*r)*(s>1.4?.5:1),i%2?1:-1,s>1.1&&cos(f)>.4?pesoFleco:fijo,.30+.46*r,g)})
 // Los de la frente caen un poco
 cerdas(7,(i,r,u)=>caracol(mez(-.86,.86,u),1.34+.05*(i%2),rad*.86,o*.62,i%2?1:-1,pesoFleco,.48+.3*r,g*.92))
})
rizada('rizos',.034,.036,.0200);rizada('afro',.082,.052,.0275)
// Cortina: del nacimiento de la raya hacia la sien, y de ahí para abajo.
const cortina=(s,x,fin,o,ancho,peso,r,sale=0)=>mechon({camino:[domo(s*.10+x*.2,.30,o*.7),domo(s*.55,.74,o+.010),domo(s*.98,1.12,o+.010),[s*(.2700+o*.3),.050,.088-.03*x],[s*(.2690+o*.3),-.030,.092-.03*x],[s*(.2540+o*.3+sale*.3),-.105,.092-.03*x],[s*(.236+o*.3+sale),fin,.074-.02*x]],ancho,grueso:.0140,anillos:17,giro:s*.26,punta:.30,filo:1.7,peso,color:.40+.30*r,fase:r*6})
const media=(n,fin,varia,o,ola,ancho,sale)=>cerdas(n,(i,r,u)=>{const b=mez(1.72,2*PI-1.72,u),a=mez(1.45,2*PI-1.45,u);mechon({camino:caida({a,b,fin:fin-varia*sin(PI*u)-.02*r,o:o+.004*(i%2),ola,fase:i*1.3+r,fuera:.010,sale:sale*(.6+.6*r)}),ancho:q=>ancho*mez(1,.82,paso(.4,.95,q)),grueso:.0165,anillos:15,giro:i%2?.2:-.2,punta:.26,filo:1.9,romo:.10,peso:pesoAtras,color:.34+.34*r,fase:i})})
const flequillo=(n=9)=>cerdas(n,(i,r,u)=>{const f=mez(-1,1,u),m=2*abs(u-.5);mechon({camino:P.frente(f,.0780-.022*m*m-.005*(i%2),.0190+.0060*(i%2),(i%3-1)*.007),ancho:.0500*(.9+.2*r),grueso:.0135,anillos:14,giro:i%2?.13:-.15,punta:.17,filo:2.5,romo:.22,peso:pesoFleco,color:.42+.26*r,raya:1.7,fase:i*1.3})})
const mechas=(fin,n=2)=>{for(const s of w2)cerdas(n,(i,r)=>mechon({camino:[domo(s*.86,.45,.02),domo(s*1.05,.95,.026),[s*(.267+.008*i),.050,.080-.034*i],[s*(.264+.009*i),-.018,.090-.034*i],[s*(.250+.010*i),-.085,.094-.032*i],[s*(.232+.012*i),fin+.02*i,.078-.026*i]],ancho:.034,grueso:.0130,anillos:14,giro:s*.2,punta:.36,filo:1.6,peso:pesoMecha,color:.42+.25*r}))}
peinado('melenita',()=>{media(9,-.205,.010,.020,.006,.070,.010);media(8,-.150,.02,.034,.006,.054,.018);mechas(-.150);flequillo()})
peinado('ondas',()=>{media(9,-.37,.05,.020,.024,.078,.030);media(9,-.27,.05,.036,.028,.062,.036);for(const s of w2){cortina(s,.0,-.235,.020,.058,pesoMecha,.4,.02);cortina(s,.9,-.265,.028,.064,pesoMecha,.75,.03);cortina(s,.5,-.16,.037,.036,pesoMecha,.9,.02);cortina(s,1.7,-.285,.026,.066,pesoMecha,.55,.03)}})
// Pelo recogido hacia atrás, hasta la goma.
const atras=(n=15)=>{
 cerdas(n,(i,r,u)=>mechon({camino:estira({f:mez(1.02,2*PI-1.02,u),o:.012+.004*(i%2),alza:.009,tuerce:.010*(r-.5),baja:-.012*(i%2)}),ancho:q=>mez(.058,.022,paso(.15,.95,q)),grueso:q=>.0130*mez(.10,1,paso(0,.42,q))*mez(1,.75,q),raiz:.22,nor:radial,anillos:11,giro:i%2?.10:-.12,punta:.10,filo:2.4,romo:.5,peso:fijo,color:.32+.32*r,fase:i}))
 cerdas(13,(i,r,u)=>{const f=mez(-1.12,1.12,u);mechon({camino:estira({f,q:1.34-.12*abs(u-.5),entra:.002,o:.013+.004*(i%2),alza:.010,tuerce:.008*(r-.5)}),ancho:q=>mez(.043,.018,paso(.15,.95,q)),grueso:q=>.0125*mez(.10,1,paso(0,.40,q))*mez(1,.75,q),nor:radial,anillos:12,raiz:.30,giro:i%2?.15:-.15,punta:.10,filo:2,romo:.4,peso:fijo,color:.40+.30*r,fase:i})})
 for(const s of w2)cerdas(4,(i,r)=>mechon({camino:estira({f:s*(1.12+.07*i),q:1.40+.05*i,entra:-.012,o:.014,alza:.008}),ancho:q=>mez(.050,.018,paso(.15,.95,q)),grueso:q=>.0125*mez(.15,1,paso(0,.40,q)),raiz:.35,nor:radial,anillos:11,punta:.10,filo:2,romo:.4,peso:fijo,color:.34+.3*r}))
 for(const s of w2)mechon({camino:[domo(s*1.08,1.30,.010),[s*.262,.010,.104],[s*.2520,-.060,.110],[s*.240,-.112,.100]],ancho:.011,grueso:.006,anillos:11,punta:.6,filo:1.3,peso:pesoMecha,color:.6})
}
const colaPeso=(x,y,z)=>{const v=paso(.10,-.06,y);if(v<.02)return bota();const o=new Map([[B.rodete,1-v]]);for(const [b,w] of pesoAtras(x,min(y,.0),z))o.set(b,(o.get(b)||0)+w*v);return [...o].filter(q=>q[1]>.004)}
peinado('coleta',()=>{
 atras()
 cerdas(11,(i,r,u)=>{const a=i*2*PI/11,d=[cos(a),sin(a)],k=.030+.018*r,p=(h,y,z,m)=>NACE.map((v,j)=>v+EJE[j]*h+[d[0]*k*m,y,z+d[1]*k*m*.8][j]);mechon({camino:[p(.012,0,0,.5),p(.060,.012,0,1),p(.098,-.026,-.026,1.35),p(.112,-.110,-.062,1.45),p(.108,-.215,-.084,1.35),p(.096,-.330-.05*r,-.070,.8)],ancho:q=>.036*mez(.7,1,sin(PI*lim(q*.9+.1))),grueso:.0170,anillos:14,giro:a,punta:.36,filo:1.7,peso:colaPeso,color:.34+.36*r,fase:i})})
})
peinado('monyo',()=>{
 atras()
 cerdas(8,(i,r)=>{const p=[];for(let k=0;k<=6;k++){const t=k/6,h=mez(2.5,.05,t**.92),a=i*2*PI/8+t*2.5,w=sin(h);p.push(rueda(MONO,a,(.100+.006*(i%2))*w,.088*cos(h)))}mechon({camino:p,ancho:q=>.050*(.5+.5*sin(PI*lim(.1+.8*q))),grueso:.0220,anillos:14,giro:.34,punta:.14,filo:2,romo:.3,raiz:.55,nor:desdeMono,peso:bota,color:.36+.34*r,raya:1.7,fase:i})})
})
peinado('trenzas',()=>{
 cerdas(12,(i,r,u)=>{const f=mez(.72,2*PI-.72,u),s=f<PI?1:-1,a=f<PI?f:2*PI-f;mechon({camino:[domo(s*mez(.12,PI-.10,paso(.5,3.1,a)),mez(.42,.62,a/PI),.016),domo(s*mez(.75,2.5,(a-.5)/2.64),1.02,.022),domo(s*mez(1.10,2.05,(a-.5)/2.64),1.36,.020),[s*.268,-.010,mez(.040,-.070,(a-.5)/2.64)],[s*.262,-.082,-.010]],ancho:.056,grueso:.0150,anillos:13,giro:s*.15,punta:.14,filo:2,romo:.4,peso:fijo,color:.34+.32*r,fase:i})})
 flequillo(9)
 // Cada trenza: gajos que se cruzan, dentro y fuera, hasta el lazo.
 for(const s of w2)for(let k=0;k<8;k++)for(const d of w2){const y=-.075-.033*k,z=t=>.004+.062*paso(0,1,(-.07-t)/.27),c=.030-.0012*k,x=t=>s*(.268-.055*paso(-.12,-.34,t));mechon({camino:[[x(y+.016)+d*c,y+.018,z(y)-.002],[x(y)+d*c*.75,y-.004,z(y)+.017],[x(y-.02)-d*c*.05,y-.026,z(y)+.020],[x(y-.04)-d*c*.65,y-.044,z(y)+.004]],ancho:.0185,grueso:.0155,anillos:8,giro:d*.3,punta:.30,filo:1.8,raiz:.55,romo:.3,peso:pesoMecha,color:.36+.12*(k%3)+(d>0?.1:0),nor:()=>[0,0,1]})}
 for(const s of w2)for(const d of w2)mechon({camino:[[s*.213,-.345,.068],[s*(.213+d*.010),-.372,.074],[s*(.213+d*.018),-.402,.074]],ancho:.017,grueso:.012,anillos:7,punta:.6,filo:1.4,peso:pesoMecha,color:.5,nor:()=>[0,0,1]})
})
peinado('canas',()=>{const v=todo.pop();void v // sin casquete: la coronilla va al aire
 ladosCortos([[1.46,1.98,18,1.20,-.004],[1.26,1.78,17,1.24,-.003],[1.08,1.56,15,1.38,-.002]],.013,.036,1)
})
const coronaPartida=()=>cerdas(12,(i,r,u)=>{const f=mez(.72,2*PI-.72,u),s=f<PI?1:-1,a=f<PI?f:2*PI-f,q=(a-.72)/2.42;mechon({camino:[domo(s*mez(.30,PI-.10,paso(.5,3.1,a)),mez(.52,.66,a/PI),.012),domo(s*mez(.95,2.4,q),.86,.024),[s*mez(.215,.185,q),mez(.150,.130,q),mez(.105,-.170,q)],[s*.222,.180,mez(.030,-.090,q)]],ancho:.056,grueso:q=>.0140*mez(.3,1,paso(0,.4,q)),nor:radial,anillos:12,giro:s*.12,punta:.14,filo:2,romo:.4,peso:fijo,color:.34+.32*r,fase:i})})
peinado('monyitos',()=>{
 ladosCortos([[1.30,1.96,17,1.20,-.003],[1.02,1.72,15,1.24,-.002]],.013,.036,.8);coronaPartida();flequillo(9)
 for(const s of w2){const o=[s*.226,.226,-.036],e=uni([s*.62,.74,-.16]),a=uni([e[1],-e[0],0]),b=[e[1]*a[2]-e[2]*a[1],e[2]*a[0]-e[0]*a[2],e[0]*a[1]-e[1]*a[0]]
  cerdas(7,(i,r)=>{const p=[];for(let k=0;k<=6;k++){const t=k/6,h=mez(2.5,.05,t**.92),g=s*(i*2*PI/7+t*2.5),w=(.074+.005*(i%2))*sin(h),z=.066*cos(h)+.030;p.push(o.map((v,j)=>v+(a[j]*cos(g)+b[j]*sin(g))*w+e[j]*z))}
   mechon({camino:p,ancho:q=>.044*(.5+.5*sin(PI*lim(.1+.8*q))),grueso:.0190,anillos:13,giro:.34*s,punta:.14,filo:2,romo:.3,raiz:.55,nor:c=>uni(c.map((v,j)=>v-o[j]-e[j]*.03)),peso:fijo,color:.36+.34*r,raya:1.7,fase:i})})}
 for(const s of w2)mechon({camino:[domo(s*1.10,1.28,.012),[s*.262,.006,.106],[s*.2520,-.060,.110],[s*.238,-.118,.098]],ancho:.017,grueso:.008,anillos:11,punta:.6,filo:1.3,peso:pesoMecha,color:.6})
})
// Barba y bigote, mechón a mechón sobre la mandíbula
const radioCara=(f,y)=>{let a=.02,b=.36;for(let k=0;k<26;k++){const m=(a+b)/2;rostro(sin(f)*m,y,cos(f)*m)<0?a=m:b=m}return a}
const enPiel=(x,y,o)=>[x,y,zCara(x,y)+o]
enZona('barba',()=>{
 for(const [k,o] of [[0,.004],[1,.010]])cerdas(k?17:19,(i,r,u)=>{const f=mez(-1.34,1.34,u),c=1-(abs(f)/1.34)**2,y0=mez(-.010,-.168,paso(.10,.86,c))-.022*k,y1=mez(-.150,-.262,paso(0,.8,c))-.012*r;const p=[0,.33,.66,1].map(t=>{const y=mez(y0,y1,t),R0=radioCara(f,max(y,-.205))+o+.012*sin(PI*min(1,t*.8+.1));return [sin(f)*R0,y,cos(f)*R0]});mechon({camino:p,ancho:.0360,grueso:.0135,anillos:8,giro:(r-.5)*.4,punta:.45,filo:1.6,raiz:.5,peso:fijo,color:.36+.34*r,fase:i,nor:()=>[sin(f),-.2,cos(f)]})})
})
const bigote=()=>{for(const s of w2)for(const [y,l,a] of [[0,.070,.0140],[.007,.058,.0105]])mechon({camino:[enPiel(s*.004,-.0845+y,.007),enPiel(s*.026,-.0855+y,.0115),enPiel(s*.050,-.0925+y,.0105),enPiel(s*l,-.1050+y,.006)],ancho:a,grueso:.0095,anillos:9,punta:.5,filo:1.5,raiz:.75,peso:fijo,color:.42+.2*(y>0?1:0),nor:()=>[0,0,1]})}
enZona('bigote',bigote)
for(const z of ['revuelto','raya','tupe','rizos','afro','melenita','ondas','coleta','monyo','trenzas','monyitos','canas','barba','bigote'])pon(z,'pelo',{n:'pelo-'+z,tipo:0,hecha:P.reune(z),alcance:.075,fuerza:1.05,desde:.003,error:.0021,pn:.0025,lejos:.010})
pon('coleta','ropa',R.cuello,{n:'gomaColeta',tipo:0,color:8,f:mueve(P.coletero,0,Hy,0),caja:P.cajaM,h:.0052,error:.0020,pesos:bota,bajo:[]});pon('monyo','ropa',piezas.at(-1),{n:'gomaMonyo'})
for(const s of w2)pon('trenzas','ropa',{n:'gomaTrenza'+s,tipo:0,color:8,f:mueve(huevo(s*.213,-.338,.066,.0215,.0130,.0190),0,Hy,0),caja:[s*.213-.03,Hy-.36,.04,s*.213+.03,Hy-.31,.10],h:.0040,error:.0008,pesos:(x,y,z)=>pesoMecha(x,y-Hy,z)})

for(const s of w2)pon('monyitos','ropa',{n:'gomaMonyito'+s,tipo:0,color:s<0?7:8,f:mueve((()=>{const o=[s*.226,.226,-.036],e=uni([s*.62,.74,-.16]);return (x,y,z)=>{const d=[x-o[0],y-o[1],z-o[2]],h=d[0]*e[0]+d[1]*e[1]+d[2]*e[2],r=sqrt(max(0,d[0]**2+d[1]**2+d[2]**2-h*h));return (hypot(r-.052,h-.002)-.0165-.0022*sin(40*(d[0]+d[2])))*.8}})(),0,Hy,0),caja:s<0?[-.32,Hy+.12,-.14,-.13,Hy+.33,.07]:[.13,Hy+.12,-.14,.32,Hy+.33,.07],h:.0052,error:.0018,pesos:()=>[[B.cabeza,1]]})
// ── Cuerpo ──────────────────────────────────────────────────────────────────
const basto=(p,o={})=>({...p,error:.0010,h:p.h*1.12,lejos:.005,...o})
pon('cuerpo','piel',basto(CU.cabeza,{error:.0006,viste:'siempre'}));for(const s of w2)pon('cuerpo','piel',basto(CU['brazo'+s],{error:.0007,viste:'siempre',tira:(x,y)=>largoManga(x,y)<.076}))
// La coronilla, para quien va sin pelo
pon('calva','piel',basto(CU.cabeza,{n:'calva',tira:(X,Yy,Z)=>{const y=Yy-Hy;return !(y>.108&&Z<.176||Z<-.094&&y>-.096)},viste:'siempre'}))
for(const s of w2){pon('piernas','piel',basto(BA['pata'+s],{error:.0007,viste:'siempre'}));pon('piernas','piel',basto(BA['unas'+s],{lejos:.02}));pon('canillas','piel',basto(CU['pierna'+s],{viste:'siempre'}))}
// Tronco al aire, para tirantes, vestidos y bañadores
const enEje=l=>[HOMBRO[0]+sin(.66)*l,HOMBRO[1]-cos(.66)*l,0],deltoide=hueso([.128,.846,-.004],enEje(.034),.0400,.0462),biceps=hueso(enEje(.030),enEje(.115),.0462,.0435)
const hombroPiel=(x,y,z)=>smax(smin(deltoide(abs(x),y,z),biceps(abs(x),y,z),.02),largoManga(x,y)-.104,.004)
const pecho=(x,y,z)=>smin(smin(talle(x,y,z)+.0125,hombroPiel(x,y,z),.045),hueso([0,.86,-.024],[0,.955,-.026],.060,.056)(x,y,z),.05)-.0016*camp(y-.690,.05)*camp(abs(x)-.05,.05)-(z>0?.0018*camp(hypot(x,y-.603),.010)*-3:0)
pon('tronco','piel',{n:'tronco',tipo:0,f:pecho,caja:[-.28,.50,-.16,.28,.95,.16],h:.0066,error:.0009,lejos:.005,pesos:ropa.pesoCamiseta,dato:()=>[0,0,0],tira:(x,y)=>y<.515},{viste:'siempre'})

const nalga=(x,y,z)=>smin(cinturilla(x,y,z)+.0175,smin(enPierna(-1,piernaLocal)(x,y,z),enPierna(1,piernaLocal)(x,y,z),.012),.034)
pon('cadera','piel',{n:'cadera',tipo:0,f:nalga,caja:[-.20,.40,-.16,.20,.58,.16],h:.0066,error:.0009,lejos:.005,pesos:pesoPantalon,dato:()=>[0,0,0],tira:(x,y)=>y<.425||y>.540},{viste:'siempre'})

// ── Arriba ──────────────────────────────────────────────────────────────────
const top=(z,n,f,o)=>pon(z,'ropa',{n,tipo:1,color:1,f,caja:[-.36,.46,-.19,.36,.96,.19],h:.0054,error:.0008,pd:.12,lejos:.005,pesos:ropa.pesoCamiseta,dato:ropa.datoCamiseta,...o})
pon('camiseta','ropa',basto(R.camiseta,{color:1,error:.0008}));pon('camiseta','ropa',basto(R.cuello,{color:2}))
pon('blusa','ropa',basto(BL.blusa,{color:1,error:.0009}));for(const p of blusa.piezas.slice(1))if(p.f)pon('blusa','ropa',basto(p,{color:2,tipo:0}))
const escote=(x,y,z,a,b)=>max(hypot(x/a,(y-.945)/b)-1,-1)
const tanque=(x,y,z)=>{
 const A=.8*arrugas(x,y,z),v=smin(talle(x,y,z),hueso([.105,.865,-.004],[.120,.900,-.006],.040,.036)(abs(x),y,z),.03)-A;let d=v
 d=smax(d,.4960+.004*sin(3*atan2(x,z))-y,.007)
 d=smax(d,.095-hypot((abs(x)-.208),(y-.842)*.86),.006);d=smax(d,(1-hypot(x/.078,(y-.950)/(z>0?.118:.080)))*.07,.006)
 return smax(d,-(v+.0088),.004)
}
top('tirantes','tirantes',tanque,{pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})
// Camisa abierta: más ancha y larga, con solapas y botones
const holgado=(x,y,z)=>smin(macizo(x,y,z)-.0085-.007*paso(.70,.50,y),cinturilla(x,y,z)-.0130,.035)
const frenteAbierto=(x,y,z)=>z<0?1:abs(x)-mez(.004,.052,paso(.800,.905,y))-.002
const camisa=(x,y,z)=>{const s=largoManga(x,y);let d=holgado(x,y,z);d=smax(d,.482+.006*cos(2*atan2(x,z))-y,.006);d=smax(d,y+.10*z-.9180,.006);d=smax(d,min(s-.135,forro(x,y,z)-.030),.006);d=smax(d,-max(holgado(x,y,z)+.0090,y<.60?-1:-1),.004);d=smax(d,-frenteAbierto(x,y,z),.005);return smax(d,-max(hypot(x,z+.020)-.070,.890-y),.004)}
top('camisa','camisa',camisa,{});
const solapa=s=>(x,y,z)=>{x*=s;const u=holgado(x,y,z)-.0052;return smax(smax(smax(abs(u)-.0042,.835+.62*(x-.03)-y,.004),smax(y-.925,.012-x,.003),.004),x-.098+.35*(y-.86),.004)}
for(const s of w2)top('camisa','solapa'+s,solapa(s),{caja:s<0?[-.12,.80,.0,.0,.95,.18]:[0,.80,.0,.12,.95,.18],color:1,tipo:1,h:.0040,pesos:()=>N(['pecho',1])})
top('camisa','cuelloCamisa',tubo(Array.from({length:9},(_,i)=>{const g=mez(1.0,2*PI-1.0,i/8);return [.082*sin(g),.918-.10*(.082*cos(g)),-.018+.080*cos(g)]}),.0140,{n:30}),{caja:[-.11,.88,-.12,.11,.95,.07],h:.0048,pesos:()=>N(['pecho',1])})
for(const y of [.770,.690,.610])top('camisa','boton'+y,(x,Yy,z)=>smax(hypot(x-.012,Yy-y)-.0068,abs(holgado(x,Yy,z)-.002)-.0030,.0015),{tipo:6,color:11,caja:[-.01,y-.012,.09,.03,y+.012,.19],h:.0026,error:.0006,lejos:.02,pesos:(x,Y1,z)=>N(...pesoTorso(x,Y1,z))})
// Vestido de tirantes con vuelo
const vuelo=torneado([[.300,.236,.206,0,.004],[.360,.222,.194,0,.004],[.430,.196,.170,0,.005],[.500,.172,.146,0,.006],[.560,.154,.130,0,.008],[.625,.147,.126,0,.008]],{tapa:.006})
const pliegue=(x,y,z)=>{const g=atan2(x,z),k=paso(.60,.36,y);return k*(.0095*sin(9*g+.5)+.0040*sin(16*g+2.1))}
const pesoFalda=(x,y,z)=>{const k=x<0?'D':'I',o=x<0?'I':'D',h=paso(.560,.400,y),l=paso(-.02,.15,abs(x));return N(['pelvis',1-.74*h],['cadera'+k,.74*h*(.5+.38*l)],['cadera'+o,.74*h*(.5-.38*l)])}
const faldaDe=(bajo,o=0)=>(x,y,z)=>{const v=vuelo(x,y,z)-pliegue(x,y,z)-o;return smax(smax(v,bajo-y,.006),-max(v+.0085,-1),.004)}
const vestido=(x,y,z)=>{
 const v=smin(smin(talle(x,y,z),hueso([.105,.865,-.004],[.120,.900,-.006],.040,.036)(abs(x),y,z),.03)-.8*arrugas(x,y,z)*paso(.60,.66,y),vuelo(x,y,z)-pliegue(x,y,z),.030);let d=smax(v,.336-y,.006)
 d=smax(d,.095-hypot((abs(x)-.208),(y-.842)*.86),.006);d=smax(d,(1-hypot(x/.078,(y-.950)/(z>0?.118:.080)))*.07,.006)
 return smax(d,-(v+.0088),.004)}
top('vestido','vestido',vestido,{tipo:25,color:1,caja:[-.27,.31,-.24,.27,.96,.24],h:.0068,error:.0015,pd:0,pw:.012,pesos:(x,y,z)=>{const t=paso(.52,.62,y),a={};for(const [b,w] of pesoFalda(x,y,z))a[b]=(a[b]||0)+w*(1-t);for(const [b,w] of N(...pesoTorso(x,y,z)))a[b]=(a[b]||0)+w*t;const l=Object.entries(a).sort((p,q)=>q[1]-p[1]).slice(0,4),s=l.reduce((u,v)=>u+v[1],0);return l.map(([b,w])=>[+b,w/s])}})
const cinto=(x,y,z)=>smax(abs(smin(talle(x,y,z),vuelo(x,y,z),.03)-.004)-.0055,abs(y-.632)-.0125,.004)
top('vestido','cinto',cinto,{tipo:0,color:2,error:.0012,pd:0,caja:[-.19,.60,-.18,.19,.66,.19],pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})
// Bañador de una pieza y braguita
const bragaBase=(x,y,z)=>smin(cinturilla(x,y,z)+.006,huevo(.062,.468,-.006,.082,.070,.106)(abs(x),y,z),.03)
const pierna=(x,y,z)=>.098-hypot((abs(x)-.150)*.92,(y-.405)*1.0)
const entero=(x,y,z)=>{let d=smin(smax(smax(talle(x,y,z)+.0070,.092-hypot(abs(x)-.205,(y-.844)*.84),.006),(1-hypot(x/.076,(y-.958)/(z>0?.150:.170)))*.07,.006),smax(bragaBase(x,y,z),y-.60,.01),.018);return smax(d,pierna(x,y,z),.006)}
const pesoEntero=(x,y,z)=>{const t=paso(.50,.60,y),a={};for(const [b,w] of pesoPantalon(x,y,z))a[b]=(a[b]||0)+w*(1-t);for(const [b,w] of N(...pesoTorso(x,y,z)))a[b]=(a[b]||0)+w*t;const l=Object.entries(a).sort((p,q)=>q[1]-p[1]).slice(0,4),s=l.reduce((u,v)=>u+v[1],0);return l.map(([b,w])=>[+b,w/s])}
top('entero','entero',entero,{caja:[-.20,.38,-.16,.20,.96,.18],pesos:pesoEntero})
// Delantal
const forro=(x,y,z)=>smin(talle(x,y,z),cinturilla(x,y,z),.03)
const delantal=(x,y,z)=>smax(smax(abs(forro(x,max(y,.470),z)-.0150)-.0050,max(.375-y,y-.800),.005),max(-z+.02*(y<.60?-1:2.4),abs(x)-mez(.150,.088,paso(.60,.70,y))),.005)
top('delantal','delantal',delantal,{tipo:20,color:8,caja:[-.19,.36,-.04,.19,.82,.20],pesos:pesoEntero})
top('delantal','bolsilloDelantal',(x,y,z)=>smax(abs(forro(x,max(y,.470),z)-.0215)-.0040,max(abs(x)-.080,abs(y-.520)-.045),.004),{tipo:20,color:7,caja:[-.10,.46,.08,.10,.58,.20],pesos:pesoEntero})
top('delantal','cinta',(x,y,z)=>smax(abs(forro(x,y,z)-.0100)-.0050,abs(y-.610)-.0100,.004),{tipo:0,color:8,caja:[-.19,.59,-.17,.19,.63,.19],pesos:pesoEntero})
for(const s of w2)top('delantal','tirante'+s,tubo([[s*.082,.795,.122],[s*.096,.860,.094],[s*.088,.922,.020],[s*.082,.905,-.075],[s*.060,.780,-.118],[s*.020,.620,-.130]],.0085,{n:26}),{tipo:0,color:8,caja:s<0?[-.12,.59,-.16,.0,.95,.15]:[0,.59,-.16,.12,.95,.15],pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})

// Peto vaquero: pechera con bolsillo y dos tirantes con su hebilla
const capa=(o,g)=>(x,y,z)=>abs(forro(x,y,z)-o)-g
top('peto','peto',(x,y,z)=>smax(smax(capa(.0185,.0055)(x,y,z),max(.478-y,max(y-.762,z>0?-1:.0)),.005),z>.0?abs(x)-mez(.160,.098,paso(.60,.72,y)):y-.625,.005),{tipo:2,color:3,caja:[-.21,.46,-.19,.21,.78,.20],pesos:pesoEntero,dato:()=>[0,1,0]})
top('peto','bolsilloPeto',(x,y,z)=>smax(capa(.0245,.0040)(x,y,z),max(max(abs(x)-.052,abs(y-.688)-.038),-z),.004),{tipo:2,color:3,caja:[-.07,.63,.06,.07,.74,.20],pesos:pesoEntero,dato:()=>[0,1,0]})
for(const s of w2){top('peto','tirantePeto'+s,tubo([[s*.076,.752,.126],[s*.094,.852,.098],[s*.092,.918,.022],[s*.086,.900,-.076],[s*.066,.780,-.124],[s*.050,.660,-.136],[s*.046,.600,-.140]],.0115,{n:28}),{tipo:2,color:3,dato:()=>[0,1,0],caja:s<0?[-.13,.58,-.17,.0,.95,.16]:[0,.58,-.17,.13,.95,.16],pesos:(x,y,z)=>N(...pesoTorso(x,y,z))})
 top('peto','hebilla'+s,huevo(s*.077,.752,.137,.0145,.0165,.0065),{tipo:7,color:9,caja:s<0?[-.11,.72,.11,-.04,.79,.16]:[.04,.72,.11,.11,.79,.16],h:.0034,pesos:()=>N(['pecho',1])})}

// ── Abajo ───────────────────────────────────────────────────────────────────
const bajo=(z,n,f,o)=>pon(z,'ropa',{n,tipo:2,color:3,f,caja:[-.24,.36,-.17,.24,.605,.17],h:.0064,error:.0009,lejos:.005,pd:.10,pesos:pesoPantalon,dato:(x,y,z)=>[baja(x,y),z,abs(x)-.10],tira:(x,y)=>y>.575,...o})
pon('corto','ropa',basto(R.pantalon,{color:3,error:.0009}));pon('corto','ropa',basto(R.vuelta,{color:4,error:.0010}))
const pernera=(a,fin)=>hueso([.0880,.488,-.002],[.092+.06*fin,.528-fin,0],a,a+.012*fin/.2)
const perneras=(P0,x,y,z)=>smin(P0(x,y,z),P0(-x,y,z),.012)
{const p=pernera(.0835,.205),F=.212,t=(x,y,z)=>smin(cinturilla(x,y,z),perneras(p,x,y,z),.028)-1.1*arrugaPantalon(x,y,z),h=(x,y,z)=>max(p(abs(x),y,z)-1.1*arrugaPantalon(x,y,z)+.0100,.10-baja(x,y));bajo('bermuda','bermuda',(x,y,z)=>smax(smax(t(x,y,z),baja(x,y)-F,.006),-h(x,y,z),.004),{caja:[-.26,.29,-.17,.26,.605,.17],pesos:(x,y,z)=>{const k=x<0?'D':'I',m=.55*paso(.10,.20,baja(x,y)),v=pesoPantalon(x,y,z).map(([b,w])=>[b,b===B['cadera'+k]?w*(1-m):w]),c=pesoPantalon(x,y,z).find(q=>q[0]===B['cadera'+k]);if(c&&m>.01)v.push([B['muslo'+k],c[1]*m]);return v.filter(q=>q[1]>.004)}})
 pon('bermuda','ropa',{n:'cordonB',tipo:0,color:4,f:une(.002,...w2.map(s=>tubo([[0,.545,.128],[s*.012,.536,.140],[s*.022,.510,.146],[s*.026,.482,.142]],.0036,{n:14}))),caja:[-.04,.47,.10,.04,.56,.16],h:.0030,error:.0006,lejos:.02,pesos:()=>N(['pelvis',1])})}
{const g=torneado([[-.386,.0600,.0660,0,-.002],[-.330,.0615,.0670,0,-.006],[-.260,.0640,.0690,0,-.004],[-.200,.0680,.0720,0,.002],[-.110,.0780,.0820,0,.002],[-.030,.0850,.0900,0,0],[.040,.0820,.0880,0,0]],{tapa:.006}),pl=(x,y,z)=>.0036*sin(y*95+6*x)*camp(y+.345,.05)+.0030*sin(y*80+2*z*40)*camp(y+.215,.04),cana=s=>enPierna(s,(x,y,z)=>g(x,y,z)-pl(x,y,z)),D=cana(-1),I=cana(1)
 const t=(x,y,z)=>smin(cinturilla(x,y,z),smin(D(x,y,z),I(x,y,z),.012),.028)-arrugaPantalon(x,y,z)*paso(.38,.44,y),k=.378
 bajo('largo','largo',(x,y,z)=>{const u=enPierna(x<0?-1:1,(a,b)=>-b)(x,y,z);return smax(smax(t(x,y,z),u-k,.005),-max((x<0?D:I)(x,y,z)+.0090,.31-u),.004)},{caja:[-.24,.12,-.17,.24,.605,.17],h:.0070,pesos:(x,y,z)=>{if(y>.42)return pesoPantalon(x,y,z);const s=x<0?-1:1,l=pesoPierna(s)(x,y,z),t=paso(.42,.36,y),a={};for(const [b,w] of pesoPantalon(x,y,z))a[b]=(a[b]||0)+w*(1-t);for(const [b,w] of l)a[b]=(a[b]||0)+w*t;const L1=Object.entries(a).sort((p,q)=>q[1]-p[1]).slice(0,4),S=L1.reduce((u,v)=>u+v[1],0);return L1.map(([b,w])=>[+b,w/S])}})}
bajo('falda','falda',(x,y,z)=>{const f=faldaDe(.372,.004)(x,y,z);return smin(smax(f,y-.560,.005),smax(abs(cinturilla(x,y,z)-.004)-.005,abs(y-.565)-.018,.004),.01)},{tipo:25,error:.0015,pd:0,pw:.012,caja:[-.25,.35,-.22,.25,.605,.22],pesos:pesoFalda})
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
const enC=f=>mueve(f,0,Hy,0),gorro=(z,n,f,o)=>pon(z,'ropa',{n,tipo:20,color:7,f:enC(f),caja:[-.36,Hy+.03,-.36,.36,Hy+.40,.52],h:.0062,error:.0009,lejos:.006,pesos:()=>[[B.gorro,1]],...o})
const casco=huevo(0,.062,-.026,.312,.282,.312),filoC=(x,z)=>.098+.10*z
const cap=(x,y,z)=>{const g=atan2(x,z+.026);return casco(x,y,z)+.0022*camp(sin(g*3),.10)*paso(.05,.12,hypot(x,z+.026))}
gorro('gorra','gorra',(x,y,z)=>smax(smax(cap(x,y,z),filoC(x,z)-y,.006),-(cap(x,y,z)+.0100),.004),{})
const viseraF=(largo,ancho)=>(x,y,z)=>{const h=.110-.62*x*x*(1+0)-.30*(z-.27)*paso(.26,.50,z)-.06*(z-.27),e=hypot(x/ancho,(z-.215)/largo)-1;return smax(smax(abs(y-h)-.0056,e*.16,.005),-(casco(x,y,z)+.004),.003)*.92}
gorro('gorra','viseraG',viseraF(.290,.235),{color:8})
gorro('gorra','botonG',huevo(0,.345,-.026,.018,.010,.018),{color:8,h:.0040,lejos:.02})
gorro('gorra','parche',(x,y,z)=>smax(smax(abs(casco(x,y,z)-.0030)-.0036,hypot(x,(y-.215)*1.15)-.046,.003),-z,.002),{tipo:21,color:11,h:.0040,caja:[-.07,Hy+.15,.10,.07,Hy+.28,.34],dato:(x,y)=>[x,y-Hy-.215,0]})
gorro('visera','banda',(x,y,z)=>smax(abs(casco(x,y,z)+.002)-.0060,abs(y-filoC(x,z)-.034)-.030,.005),{tipo:8,color:7,caja:[-.36,Hy+.03,-.36,.36,Hy+.24,.33]})
gorro('visera','viseraV',viseraF(.235,.235),{color:8})
// De pescador: copa y ala caída, con pespuntes
const copa=torneado([[.050,.318,.316,0,-.02],[.130,.304,.302,0,-.02],[.230,.268,.266,0,-.02],[.300,.226,.224,0,-.02]],{tapa:.03})
const alaP=(x,y,z)=>{const r=hypot(x,z+.02),v=lim((r-.300)/.105),h=.082-.070*v-.010*v*cos(2*atan2(x,z));return smax(smax(abs(y-h)-.0056,r-.402,.005),.296-r,.004)*.86}
gorro('pescador','pescador',(x,y,z)=>smin(smax(smax(copa(x,y,z),.066-y,.004),-max(copa(x,y,z)+.0100,-1),.004),alaP(x,y,z),.012),{caja:[-.43,Hy-.02,-.45,.43,Hy+.34,.41],h:.0072,error:.0018,pd:0})
gorro('pescador','cintaP',(x,y,z)=>smax(abs(copa(x,y,z)-.003)-.0036,abs(y-.110)-.020,.003),{color:8,tipo:0,error:.0014,caja:[-.33,Hy+.07,-.35,.33,Hy+.15,.31]})
for(const n of ['paja','ribeteAla','cinta','lazada','nudo'])pon('paja','ropa',basto(SO[n],{color:n==='paja'?7:n==='ribeteAla'?7:8,tipo:n==='paja'||n==='ribeteAla'?11:0,error:n==='cinta'||n==='lazada'?.0008:.0014,h:n==='paja'?SO[n].h*1.2:SO[n].h,lejos:.007}))
// Flor en el pelo
gorro('flor','petalosF',gira(sombrero.margarita(7,.0440,.0110),[0,1.02,0],[.252,.100,.085]),{tipo:6,color:7,h:.0036,caja:[.18,Hy+.03,.0,.33,Hy+.17,.17]})
gorro('flor','botonF',gira(huevo(0,0,.010,.015,.015,.010),[0,1.02,0],[.252,.100,.085]),{tipo:0,color:8,h:.0034,caja:[.22,Hy+.06,.04,.30,Hy+.14,.13]})

// ── Gafas ───────────────────────────────────────────────────────────────────
const aroG=(s,a,b,cuadra)=>Array.from({length:18},(_,i)=>{const g=i*PI/9,c=cos(g),d=sin(g),q=1/(abs(c)**cuadra+abs(d)**cuadra)**(1/cuadra),x=s*(.103+a*c*q),y=-.010+b*d*q;return [x,y,max(zCara(x,y),zCara(s*.103,-.010)-.020)+.0170]})
const gaf=(z,n,f,o)=>pon(z,'ropa',{n,tipo:6,color:10,f:enC(f),caja:[-.31,Hy-.10,-.06,.31,Hy+.08,.31],h:.0040,error:.0012,lejos:.006,pesos:()=>[[B.cabeza,1]],...o})
const monturaDe=(a,b,c,g)=>une(.003,...w2.flatMap(s=>[tubo(aroG(s,a,b,c),g,{n:44,cerrado:true}),tubo([[s*(.103+a),.004,zCara(s*(.103+a),.004)+.016],[s*.236,.008,.150],[s*.276,.004,.030],[s*.283,-.010,-.018]],g*.9,{n:20})]),tubo([[-.103+a,.0,zCara(-.103+a,0)+.018],[0,.012,zCara(0,.012)+.022],[.103-a,.0,zCara(.103-a,0)+.018]],g,{n:12}))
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
