// El relieve de la tierra del alcorque: una lámina de alturas en la que el palito abre surcos, con su lomo de tierra
// suelta a los lados, y la palma los alisa. Se guarda lo que se ve: los trazos que siguen ahí, punto a punto.
import * as T from 'three'
import {TIERRA,tierra,GUA} from '../../alcorque.js'
const {min,max,abs,exp,hypot,floor,round,sin,cos,PI,random}=Math
const N=TIERRA.n,L=TIERRA.l,E=L/N,CIFRA='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',TOPE=880
export const HONDO=.0135,ANCHO=.0108
// Cada punto, cuatro letras: doce bits a lo ancho y doce a lo largo, medio milímetro de finura. Si no cabe todo, se queda lo último dibujado.
export function escribeTrazos(T0){let n=0;const out=[];for(let i=T0.length-1;i>=0&&n<TOPE&&out.length<220;i--){const t=T0[i].slice(-2*(TOPE-n));n+=t.length/2;let s='';for(const v of t){const q=min(4095,max(0,round(v*4095)));s+=CIFRA[q>>6]+CIFRA[q&63]}out.unshift(s)}return out.join('.')}
export function leeTrazos(s){
 if(typeof s!=='string'||s.length>TOPE*4+600)return []
 return s.split('.').slice(0,220).map(t=>{const p=[];for(let i=0;i+3<t.length;i+=4){const k=[0,1,2,3].map(j=>CIFRA.indexOf(t[i+j]));if(k.some(v=>v<0))return [];p.push(((k[0]<<6)+k[1])/4095,((k[2]<<6)+k[3])/4095)}return p}).filter(p=>p.length>=2)}
export function crearSurcos(K,A){
 const {altura}=A,D=altura.image.data,H=new Float32Array(N*N),B=new Float32Array(N*N),F=new Float32Array(N*N),RU=new Float32Array(4096),fuente=new T.DataTexture(D,N,N,T.RedFormat,T.HalfFloatType),caja={min:{x:0,y:0},max:{x:0,y:0}},sitio={x:0,y:0}
 let sem=771;const az=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296);for(let i=0;i<4096;i++)RU[i]=az()
 let x0=N,y0=N,x1=-1,y1=-1,filas=0,listo=false,trazos=[]
 const toca=(a,b,c,d)=>{x0=min(x0,max(0,a));y0=min(y0,max(0,b));x1=max(x1,min(N-1,c));y1=max(y1,min(N-1,d))}
 const px=v=>v/E,enX=x=>(x-TIERRA.x)/L,enZ=z=>(z-TIERRA.z)/L
 // ── La tierra sin tocar: terrones, arenilla y alguna china ──
 const ruido=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a,b)=>RU[(a*73+b*911)&4095];return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}
 function prepara(n=N){
  if(listo)return true;const a=filas,b=min(N,a+n)
  for(let j=a;j<b;j++)for(let i=0;i<N;i++)B[j*N+i]=.0026*(ruido(i*.085,j*.085)-.5)+.0024*(ruido(i*.23+9,j*.23)-.5)+.0019*(ruido(i*.55,j*.55+5)-.5)+.0007*(RU[(i*7+j*131)&4095]-.5)
  filas=b;if(b<N)return false
  for(let k=0;k<190;k++){const cx=az()*N,cy=az()*N,r=1.6+2.6*az()**2,h=.0014+.0022*az();for(let j=floor(cy-r);j<=cy+r;j++)for(let i=floor(cx-r);i<=cx+r;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=hypot(i-cx,j-cy)/r;if(d<1)B[j*N+i]+=h*Math.sqrt(1-d*d)}}
  {const R=GUA.r*1.9,gx=px(GUA.x-TIERRA.x)-.5,gz=px(GUA.z-TIERRA.z)-.5,m=R/E;for(let j=floor(gz-m);j<=gz+m;j++)for(let i=floor(gx-m);i<=gx+m;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=hypot(i-gx,j-gz)*E/GUA.r;F[j*N+i]=d<1?-GUA.h*(1-d*d*d):.0032*exp(-(((d-1.22)/.26)**2));B[j*N+i]+=F[j*N+i]}}
  listo=true;H.set(B);trazos.forEach(pinta);toca(0,0,N-1,N-1);sube();return true}
 // ── Subir a la gráfica solo lo que ha cambiado ──
 function sube(){
  if(x1<x0||y1<y0)return;for(let j=y0;j<=y1;j++)for(let i=x0,q=j*N+x0;i<=x1;i++,q++)D[q]=T.DataUtils.toHalfFloat(H[q])
  if((x1-x0)*(y1-y0)>N*N*.4)altura.needsUpdate=true
  else{caja.min.x=sitio.x=x0;caja.min.y=sitio.y=y0;caja.max.x=x1+1;caja.max.y=y1+1;K.renderer.copyTextureToTexture(fuente,altura,caja,sitio)}
  x0=y0=N;x1=y1=-1}
 // Lo que hay de más o de menos en un punto, en metros.
 function en(x,z){const u=min(N-1.001,max(0,px(x-TIERRA.x)-.5)),v=min(N-1.001,max(0,px(z-TIERRA.z)-.5)),i=floor(u),j=floor(v),f=u-i,g=v-j,q=j*N+i;return (H[q]*(1-f)+H[q+1]*f)*(1-g)+(H[q+N]*(1-f)+H[q+N+1]*f)*g}
 const alto=(x,z)=>max(tierra(x,z)+en(x,z),A.raiz(x,z))
 // Un tramo de surco: abre por el medio y echa la tierra a los lados, a pellizcos. Lo ya hundido no se rellena.
 function surca(ax,az,bx,bz,k=1,w=ANCHO){
  if(!listo)return;const R=w*3,dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1e-9,i0=max(0,floor(px(min(ax,bx)-R-TIERRA.x))),i1=min(N-1,floor(px(max(ax,bx)+R-TIERRA.x))),j0=max(0,floor(px(min(az,bz)-R-TIERRA.z))),j1=min(N-1,floor(px(max(az,bz)+R-TIERRA.z)))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const X=TIERRA.x+(i+.5)*E-ax,Z=TIERRA.z+(j+.5)*E-az,t=min(1,max(0,(X*dx+Z*dz)/l2)),d=hypot(X-dx*t,Z-dz*t);if(d>R)continue
   const q=j*N+i,h=H[q],n=RU[(i*37+j*613)&4095],m=RU[((i>>1)*53+(j>>1)*197)&4095]
   if(d<w*1.16){const u=d/(w*1.16),f=-HONDO*k*(1-u*u)*(.90+.2*m)+(n-.5)*.0020;if(f<h)H[q]=f}
   else if(h>-.0030){const u=(d-w*1.66)/(w*.56),f=.0060*k*(.25+1.15*m*(.6+.8*n))*exp(-u*u);if(f>h)H[q]=f}}
  toca(i0,j0,i1,j1)}
 // Una huella redonda: el pie de un gato, la punta que se clava.
 function hunde(x,z,r,hondo){if(!listo)return;const R=r*2.1,i0=max(0,floor(px(x-R-TIERRA.x))),i1=min(N-1,floor(px(x+R-TIERRA.x))),j0=max(0,floor(px(z-R-TIERRA.z))),j1=min(N-1,floor(px(z+R-TIERRA.z)))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=hypot(TIERRA.x+(i+.5)*E-x,TIERRA.z+(j+.5)*E-z)/r;if(d>2.1)continue;const q=j*N+i,f=d<1.1?-hondo*(1-(d/1.1)**2):hondo*.30*exp(-(((d-1.5)/.34)**2));if(d<1.1?f<H[q]:H[q]>-.002&&f>H[q])H[q]=f}toca(i0,j0,i1,j1)}
 // La palma: aplana lo que pilla y deja las rayas de los dedos.
 function alisa(x,z,dx,dz,k,e=1,fino=.0185){
  if(!listo)return 0;const l=hypot(dx,dz)||1,ux=dx/l,uz=dz/l,R=.082*e,i0=max(0,floor(px(x-R-TIERRA.x))),i1=min(N-1,floor(px(x+R-TIERRA.x))),j0=max(0,floor(px(z-R-TIERRA.z))),j1=min(N-1,floor(px(z+R-TIERRA.z)));let quita=0
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const X=TIERRA.x+(i+.5)*E-x,Z=TIERRA.z+(j+.5)*E-z,a=X*ux+Z*uz,c=-X*uz+Z*ux,d=hypot(a/(.050*e),c/(.080*e));if(d>1)continue
   const q=j*N+i,w=k*(1-d*d*d),dedos=.00060*sin((c+.4*(x*uz-z*ux))*2*PI/fino)*(1-d),h=H[q],f=h+(dedos+(B[q]-F[q])*.22+F[q]-h)*w;if(h<-.004)quita+=h-f;H[q]=f}
  toca(i0,j0,i1,j1);return -quita}
 function pinta(t){for(let i=2;i<t.length;i+=2)surca(TIERRA.x+t[i-2]*L,TIERRA.z+t[i-1]*L,TIERRA.x+t[i]*L,TIERRA.z+t[i+1]*L);if(t.length===2)surca(TIERRA.x+t[0]*L,TIERRA.z+t[1]*L,TIERRA.x+t[0]*L+.001,TIERRA.z+t[1]*L)}
 // Después de alisar: lo que ya no se ve, ya no está. Una recta se guarda con sus dos puntas: se mira también lo de en medio.
 function poda(){const n=[],hay=(x,z)=>en(TIERRA.x+x*L,TIERRA.z+z*L)<-HONDO*.30
  for(const t of trazos){
   if(t.length===2){if(hay(t[0],t[1]))n.push(t);continue}
   let c=[],u=null;const corta=()=>{if(u)c.push(...u);if(c.length>=4)n.push(c);c=[];u=null}
   for(let i=0;i<t.length;i+=2){const m=i?max(1,Math.ceil(hypot(t[i]-t[i-2],t[i+1]-t[i-1])*L/.012)):1
    for(let k=1;k<=m;k++){const f=k/m,x=i?t[i-2]+(t[i]-t[i-2])*f:t[0],z=i?t[i-1]+(t[i+1]-t[i-1])*f:t[1];if(!hay(x,z))corta();else if(!c.length||k===m){c.push(x,z);u=null}else u=[x,z]}}
   corta()}
  trazos=n}
 return {H,en,alto,prepara,surca,hunde,alisa,sube,poda,enX,enZ,get listo(){return listo},get trazos(){return trazos},
  // Un trazo entero de una vez (los que dibuja otro). En metros del camping.
  traza(P,ya=true){const t=P.flatMap(([x,z])=>[enX(x),enZ(z)]);trazos.push(t);if(ya)pinta(t);return t},
  borra(){trazos=[];H.set(B);toca(0,0,N-1,N-1);sube()},
  carga(T0){trazos=T0;if(listo){H.set(B);trazos.forEach(pinta);toca(0,0,N-1,N-1);sube()}}}
}
