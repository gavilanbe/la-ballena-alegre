// El alcorque del tocón: cuatro losas de la plaza que nunca se pusieron. Un cuadrado de tierra hundido, con su canto
// de hormigón, las raíces que han ido empujando y lo que se le ha ido cayendo a la gente.
// Encima de la tierra va una lámina de alturas: la escribe el palito (vivo/loco/surcos.js) y aquí solo se alumbra.
import * as T from 'three'
import {escalonar} from './detalle.js'
import {declaraciones} from './sombras.js'
const {sin,cos,PI,min,max,abs,exp,hypot,atan2,floor}=Math
const TX=223.51,TZ=372
// El hueco llega justo hasta el canto de las losas de alrededor. `losa`: la cota de arriba de las losas.
export const alcorque={x0:222.587,x1:224.613,z0:371.087,z1:373.113,losa:.113,canto:.052,x:223.6,z:372.1}
const A=alcorque,sv=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
// La tierra que queda dentro del canto. `n`: puntos de la lámina de alturas por lado.
export const TIERRA={x:A.x0+A.canto,z:A.z0+A.canto,l:A.x1-A.x0-2*A.canto,n:512}
// El gua: el hoyo de las canicas, hecho con el tacón hace años. No lo borra nadie.
export const GUA={x:224.34,z:372.80,r:.034,h:.0185}
// Para model.js: qué losas faltan y cuál ha levantado la raíz.
export const HUECO=[[A.x0,A.z0],[A.x1,A.z0],[A.x1,A.z1],[A.x0,A.z1]]
export const faltaLosa=(j,k)=>(j===5||j===6)&&k<2
export const LEVANTA={j:4,k:0,y:.0215,lean:.0440,tilt:.0060}
const enLosa=(x,z)=>x>221.60&&x<=A.x0&&z>371.10&&z<372.10
const sobreLosa=x=>A.losa+.0215+(x-222.1)*Math.tan(LEVANTA.lean)
// ── La tierra ──
const RAICES=[
 // a: hacia dónde; L: por dónde va, en metros desde el tocón: [distancia, se desvía, alto sobre la tierra, medio ancho]
 {a:4.27,L:[[.30,0,.21,.066],[.38,.004,.125,.098],[.48,.014,.078,.074],[.62,.040,.050,.050],[.76,.030,.044,.043],[.88,-.006,.046,.043],[.965,-.030,.050,.046],[1.06,-.040,.020,.040]]},
 {a:5.24,L:[[.30,0,.20,.066],[.38,-.004,.110,.096],[.47,-.020,.064,.064],[.58,-.052,.036,.040],[.70,-.060,.018,.028],[.80,-.042,-.010,.018]]},
 {a:.12,L:[[.30,0,.20,.064],[.37,.002,.105,.090],[.44,.010,.050,.058],[.52,.026,.014,.034],[.58,.036,-.012,.020]]},
 {a:1.20,L:[[.30,0,.20,.066],[.38,.012,.112,.096],[.48,.045,.062,.066],[.60,.096,.040,.044],[.73,.150,.030,.034],[.86,.200,.012,.025],[.95,.232,-.012,.016]]},
 {a:2.38,L:[[.30,0,.20,.068],[.38,.004,.114,.098],[.50,-.012,.066,.066],[.64,-.040,.044,.046],[.80,-.030,.036,.036],[.97,.016,.030,.030],[1.10,.040,-.004,.020]]},
 {a:3.16,L:[[.30,0,.20,.064],[.38,0,.108,.092],[.48,.014,.058,.060],[.60,.038,.032,.040],[.72,.046,.010,.026],[.80,.040,-.012,.016]]}]
const pico=(a,b,w)=>max(0,1-abs(atan2(sin(a-b),cos(a-b)))/w)
const falda=a=>{let f=0;for(const r of [.16,1.14,2.38,3.16,4.27,5.24])f+=pico(a,r,.49);return .392+.012*cos(3*a-.16)+.014*sin(5*a)+.128*f}
// La cota de la tierra: hundida en medio, arrimada al tronco y a los cantos, con sus bultos.
export function tierra(x,z){
 const dx=x-TX,dz=z-TZ,d=hypot(dx,dz),u=max(0,d-falda(atan2(dx,dz))),e=max(0,min(x-TIERRA.x,TIERRA.x+TIERRA.l-x,z-TIERRA.z,TIERRA.z+TIERRA.l-z))
 return .0560+.062*exp(-Math.pow(u/.165,1.25))+.010*exp(-e/.030)*(.6+.4*sin(x*9.1+z*6.3))+.0055*sin(x*5.1+z*1.7+.4)*cos(z*4.3-x*2.2)+.0024*sin(x*13.1-z*7.3)*sin(z*11.7+1.1)
}
// Lo que sube el canto donde lo empuja la raíz: solo en el lado de poniente.
const alza=z=>.027*exp(-(((z-371.600)/.155)**2))
// Por dónde se pisa. Fuera del alcorque y de la losa levantada, nada.
export function nivelAlcorque(x,z){
 if(x<221.60||x>A.x1||z<A.z0||z>A.z1)return null
 if(x<=A.x0)return z>371.10&&z<372.10?sobreLosa(x)+.019:null
 const e=min(x-A.x0,A.x1-x,z-A.z0,A.z1-z);if(e<A.canto)return .139+(x<A.x0+A.canto?alza(z):0)
 return tierra(x,z)+.016
}
export function crearAlcorque(scene){
 // Semilla propia: el resto del camping sale igual que siempre.
 let s=5209;const az=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),r=(a,b)=>a+(b-a)*az(),elige=a=>a[floor(az()*a.length)]
 const comun=(m,mas)=>{m.onBeforeCompile=q=>{
  scene.userData.filtroSol?.(q);Object.assign(q.uniforms,scene.userData.pasos)
  q.vertexShader='varying vec3 vT,vG;\n'+q.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvT=(modelMatrix*vec4(transformed,1.)).xyz;vG=normalize(mat3(modelMatrix)*normal);')
  q.fragmentShader=declaraciones+`varying vec3 vT,vG;
   float azA(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float nuA(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azA(i),azA(i+vec2(1.,0.)),f.x),mix(azA(i+vec2(0.,1.)),azA(i+vec2(1.,1.)),f.x),f.y);}
  `+q.fragmentShader
  mas(q)};return m}
 // ── La tierra: malla fina de cerca y basta de lejos, con la misma lámina encima ──
 const N=TIERRA.n,altura=new T.DataTexture(new Uint16Array(N*N),N,N,T.RedFormat,T.HalfFloatType);altura.minFilter=altura.magFilter=T.LinearFilter;altura.needsUpdate=true;altura.name='Relieve del alcorque'
 const u={uAltura:{value:altura},uTinta:{value:pintarTierra(az)},uSol:{value:new T.Vector3(-.49,.76,-.41)},uPalo:{value:new T.Vector4(0,0,0,0)},uSombra:{value:0},uBulto:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))}}
 const suelo=(()=>{
  const n=60,b=6,P=[],I=[],J=[],m=(n+1);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=TIERRA.x-.004+(TIERRA.l+.008)*i/n,z=TIERRA.z-.004+(TIERRA.l+.008)*j/n;P.push(x,tierra(x,z),z)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*m+i;I.push(a,a+m,a+1,a+1,a+m,a+m+1)}
  for(let j=0;j<n;j+=b)for(let i=0;i<n;i+=b){const a=j*m+i;J.push(a,a+m*b,a+b,a+b,a+m*b,a+m*b+b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex([...I,...J]);g.setDrawRange(0,I.length);g.userData={fina:I.length,basta:J.length};g.computeVertexNormals()
  const mat=comun(new T.MeshLambertMaterial(),q=>{Object.assign(q.uniforms,u)
   q.fragmentShader=`uniform sampler2D uAltura,uTinta;uniform vec3 uSol;uniform vec4 uPalo,uBulto[3];uniform float uSombra;
    vec3 normalA;float solA,cercaA;
    float al(vec2 q){return texture2D(uAltura,q).r;}
    `+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {vec2 q=(vT.xz-vec2(${TIERRA.x.toFixed(4)},${TIERRA.z.toFixed(4)}))/${TIERRA.l.toFixed(4)};const float e=1./${N}.;const float m=${(TIERRA.l/N).toFixed(6)};
     cercaA=1.-smoothstep(4.,11.,length(vViewPosition));
     float h=al(q),a=al(q+vec2(e,0.)),b=al(q-vec2(e,0.)),c=al(q+vec2(0.,e)),d=al(q-vec2(0.,e));
     vec2 pe=vec2(a-b,c-d)/(2.*m);
     float en=(al(q+vec2(3.2*e,0.))+al(q-vec2(3.2*e,0.))+al(q+vec2(0.,3.2*e))+al(q-vec2(0.,3.2*e)))*.25-h;
     // El grano fino, que no cabe en la lámina: arenilla y terrones.
     float g1=nuA(vT.xz*310.),g2=nuA(vT.xz*122.+7.),g3=nuA(vT.xz*47.+3.);
     vec2 gr=vec2(nuA(vT.xz*310.+vec2(.35,0.))-g1,nuA(vT.xz*310.+vec2(0.,.35))-g1)*1.15+vec2(nuA(vT.xz*122.+vec2(7.3,7.))-g2,nuA(vT.xz*122.+vec2(7.,7.3))-g2)*1.3;
     normalA=normalize(normalize(vG)+vec3(-pe.x,0.,-pe.y)*cercaA*1.25-vec3(gr.x,0.,gr.y)*cercaA);
     vec3 t=texture2D(uTinta,q).rgb;
     // Al hurgar sale la tierra de abajo, más oscura y con humedad; el lomo se queda seco y suelto.
     float hondo=smoothstep(.0016,.0085,-h),lomo=smoothstep(.0014,.0046,h)*cercaA;
     t=mix(t,t*vec3(.50,.45,.42),hondo*.86);t=mix(t,t*vec3(1.24,1.21,1.16)+.012,lomo*.55);
     t*=1.+cercaA*(.30*(g1-.5)+.24*(g2-.5)+.18*(g3-.5));
     t*=1.-clamp(en*62.,-.10,.60)*cercaA;
     // El canto tapa la luz del cielo en los bordes, y el sol según venga.
     vec2 bo=min(q,1.-q)*${TIERRA.l.toFixed(4)};float ce=min(bo.x,bo.y);t*=1.-.42*exp(-max(ce,0.)*34.);
     diffuseColor.rgb=t;
     float so=(${(A.losa+.0085).toFixed(4)}-vT.y)/max(.12,uSol.y);vec2 w=vT.xz+uSol.xz*so;vec2 f1=smoothstep(vec2(${(TIERRA.x-.003).toFixed(4)},${(TIERRA.z-.003).toFixed(4)}),vec2(${(TIERRA.x+.004).toFixed(4)},${(TIERRA.z+.004).toFixed(4)}),w),f2=1.-smoothstep(vec2(${(TIERRA.x+TIERRA.l-.004).toFixed(4)},${(TIERRA.z+TIERRA.l-.004).toFixed(4)}),vec2(${(TIERRA.x+TIERRA.l+.003).toFixed(4)},${(TIERRA.z+TIERRA.l+.003).toFixed(4)}),w);
     solA=f1.x*f1.y*f2.x*f2.y;
     // Y dentro del surco, la sombra de su propio lomo.
     vec2 di=normalize(uSol.xz+vec2(1e-5));float su=uSol.y/max(.05,length(uSol.xz)),lu=1.;
     for(int i=1;i<6;i++){float L=float(i)*.0046;lu=min(lu,1.-smoothstep(.0002,.0030,al(q+di*L/${TIERRA.l.toFixed(4)})-h-L*su));}
     solA*=mix(1.,lu,cercaA);
     // La sombra del palito.
     if(uSombra>.001){vec2 p0=uPalo.xy,v=uPalo.zw-p0,pq=vT.xz-p0;float k=clamp(dot(pq,v)/max(dot(v,v),1e-5),0.,1.),di2=length(pq-v*k),an=.0055+.020*k;solA*=1.-uSombra*(1.-.45*k)*(1.-smoothstep(an*.35,an,di2));diffuseColor.rgb*=1.-.40*uSombra*(1.-smoothstep(0.,.020,length(pq)));}
     // Lo que hay posado: oscuro donde toca y su sombra al lado.
     for(int i=0;i<3;i++){vec4 o=uBulto[i];if(o.z<=0.)continue;vec2 pq=vT.xz-o.xy;float d=length(pq);if(d>o.z*6.)continue;diffuseColor.rgb*=1.-.62*(1.-smoothstep(o.z*.55,o.z*1.55,d));vec2 e=-uSol.xz/max(.2,uSol.y)*o.w;float k=clamp(dot(pq,e)/max(dot(e,e),1e-6),0.,1.);solA*=1.-.80*(1.-smoothstep(o.z*.72,o.z*1.18,length(pq-e*k)));}
     diffuseColor.rgb*=sombraPasos(vT);}`)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(normalA,0.)).xyz);')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=solA;')})
  mat.name='Tierra del alcorque';const o=new T.Mesh(g,mat);o.name='La tierra del alcorque';o.receiveShadow=true;o.matrixAutoUpdate=false;return o})()
 scene.add(suelo)
 // ── El canto, las raíces, la losa rota, los hierbajos y la broza ──
 const V=[],C=[],X=[],piezas=[],col=new T.Color()
 const pieza=()=>piezas.push(X.length)
 const punto=(p,c,l=1)=>{col.set(c).multiplyScalar(l);V.push(...p);C.push(col.r,col.g,col.b);return V.length/3-1}
 const tira=(a,b,c,d,k,l=1,l2=l)=>{const i=punto(a,k,l),j=punto(b,k,l),m=punto(c,k,l2),n=punto(d,k,l2);X.push(i,j,m,i,m,n)}
 const tri=(a,b,c,k,l=1,l2=l)=>X.push(punto(a,k,l),punto(b,k,l),punto(c,k,l2))
 // El canto de hormigón: cuatro bordillos finos, cada uno con sus mellas y su junta.
 const LADOS=[[A.x0,A.z0,1,0,0,1],[A.x1,A.z0,0,1,-1,0],[A.x1,A.z1,-1,0,0,-1],[A.x0,A.z1,0,-1,1,0]],W=A.canto,LA=A.x1-A.x0
 LADOS.forEach(([ox,oz,ux,uz,ix,iz],lado)=>{
  const n=46,L=LA-W,mellas=Array.from({length:7},()=>[r(.05,L-.05),r(.018,.055),r(.004,.016)]),F=[]
  for(let i=0;i<=n;i++){
   const t=L*i/n,jx=t/L*2%1,junta=i>0&&i<n&&abs(t-L/2)<L/n*.51?1:0,wz=oz+uz*t;let m=0;for(const [c,w,h] of mellas)m=max(m,h*exp(-(((t-c)/w)**2)))
   const y=A.losa+.0085+.0016*sin(t*11+lado*2)+(lado===3?alza(wz):0)-junta*.006,gr=lado===3&&abs(wz-371.63)<.018?.010:0
   const q=(k,h)=>[ox+ux*t+ix*k,h,oz+uz*t+iz*k]
   F.push([q(0,A.losa-.012),q(.0015,y-.003-gr),q(.006,y-gr),q(W-.008-m*1.7,y-.0006-gr),q(W-.0005-m*.4,y-.009-m-gr),q(W+.0035,.066),q(W+.004,.030)])}
  pieza()
  for(let i=0;i<n;i++)for(let k=0;k<6;k++){const p=F[i],q=F[i+1],v=.90+.18*az(),lu=[.62,.86,1.02,1.0,.74,.46,.34][k],lv=[.86,1.02,1.0,.74,.46,.34][k]
   tira(p[k],q[k],q[k+1],p[k+1],elige(k>3?[0x9c8b70,0x8c7a60,0xa2917a]:[0xb9ad97,0xc3b7a1,0xb0a48f,0xbdb09a]),lu*v,lv*v)}
 })
 // Las raíces: medio tubo que sigue la tierra, sube donde aprieta y se vuelve a meter.
 const COR=[0x563323,0x7d4a31,0x9a6442,0x8f5a3b,0x71412b,0x4c3124]
 const bultos=[]
 for(const {a,L} of RAICES){
  pieza();let antes=null;const M=[]
  for(let i=0;i<L.length-1;i++){const p=L[i],q=L[i+1],o=L[max(0,i-1)],w=L[min(L.length-1,i+2)],n=i<2?2:3;for(let j=0;j<n;j++){const t=j/n,c=k=>{const A0=o[k],B=p[k],D=q[k],E=w[k];return .5*((2*B)+(-A0+D)*t+(2*A0-5*B+4*D-E)*t*t+(-A0+3*B-3*D+E)*t*t*t)};M.push([c(0),c(1),c(2),c(3)])}}M.push(L.at(-1))
  M.forEach(([d,v,h,w],i)=>{const sa=sin(a),ca=cos(a),cx=TX+sa*d+ca*v,cz=TZ+ca*d-sa*v,fuera=cx<A.x0+.01,base=fuera?A.losa-.02:min(tierra(cx,cz),.118),fila=[]
   for(let j=0;j<=8;j++){const t=j/8*PI,b=1+.10*sin(i*1.9+j*2.3)+.06*sin(j*5.1+i),X0=cos(t)*w*b,Y=-.014+(h+.014)*Math.pow(sin(t),.82)*b;fila.push([cx+ca*X0,base+Y,cz-sa*X0])}
   if(antes)for(let j=0;j<8;j++){const lu=.62+.52*sin((j+.5)/8*PI)+.10*az();tira(antes[j],antes[j+1],fila[j+1],fila[j],COR[(j+floor(i*.7)+floor(az()*1.4))%6],lu,lu*(.92+.16*az()))}
   antes=fila;bultos.push([cx,cz,w,base+h])})}
 // Lo que asoma una raíz en un punto: la punta del palito y la canica se la encuentran.
 const raiz=(x,z)=>{let y=-1;for(const [a,b,w,h] of bultos){const d=hypot(x-a,z-b)/w;if(d<1)y=max(y,.05+(h-.05)*Math.sqrt(1-d*d))}return y}
 // La grieta de la losa que ha levantado la raíz, y la tierra que asoma por debajo.
 const grieta=(P,w)=>{pieza();for(let i=1;i<P.length;i++){const [x,z]=P[i-1],[X1,Z1]=P[i],d=hypot(X1-x,Z1-z)||1,nx=-(Z1-z)/d,nz=(X1-x)/d,a=w*(1-(i-1)/P.length*.85),b=w*(1-i/P.length*.85),y=sobreLosa(x)+.0013,y1=sobreLosa(X1)+.0013;tira([x-nx*a,y,z-nz*a],[x+nx*a,y,z+nz*a],[X1+nx*b,y1,Z1+nz*b],[X1-nx*b,y1,Z1-nz*b],0x4a3a2a,.62)}}
 grieta([[222.586,371.545],[222.50,371.52],[222.44,371.455],[222.35,371.44],[222.27,371.36],[222.19,371.335],[222.12,371.24],[222.085,371.114]],.0034);grieta([[222.44,371.455],[222.41,371.53],[222.33,371.60],[222.30,371.70],[222.24,371.75]],.0020)
 pieza();for(let i=0;i<9;i++){const z=371.22+i*.095,y=sobreLosa(222.586)-.045;tira([222.592,A.losa-.035,z],[222.592,A.losa-.035,z+.095],[222.578,y,z+.095],[222.578,y,z],0x5a4029,.7,.42)}
 // Hierbajos: en las juntas y contra el canto. Uno ha echado flor.
 const mata=(x,z,y,n,h,flor)=>{pieza();for(let i=0;i<n;i++){const a=r(0,2*PI),d=r(0,.016),q=r(.35,.95)*h,l=r(.25,.8)*q,g=r(.0022,.0040),bx=x+sin(a)*d,bz=z+cos(a)*d,nx=cos(a)*g,nz=-sin(a)*g,c=elige([0x6f8a3c,0x86993f,0x5f7d31,0x96a24b,0xa79a55]),m=[bx+sin(a)*l*.38,y+q*.68,bz+cos(a)*l*.38],t=[bx+sin(a)*l,y+q*r(.8,1.05),bz+cos(a)*l]
   tira([bx-nx,y-.006,bz-nz],[bx+nx,y-.006,bz+nz],[m[0]+nx*.8,m[1],m[2]+nz*.8],[m[0]-nx*.8,m[1],m[2]-nz*.8],c,.50,.95);tri([m[0]-nx*.8,m[1],m[2]-nz*.8],[m[0]+nx*.8,m[1],m[2]+nz*.8],t,c,.95,1.35)}
  if(flor){const cx=x+.012,cy=y+h*1.18,cz=z+.008;tira([x-.0012,y,z],[x+.0012,y,z],[cx+.0010,cy,cz],[cx-.0010,cy,cz],0x7c9340,.6,1);for(let i=0;i<9;i++){const a=i/9*2*PI,b=a+.30;tri([cx,cy,cz],[cx+sin(a)*.0125,cy+.0030,cz+cos(a)*.0125],[cx+sin(b)*.0125,cy+.0030,cz+cos(b)*.0125],0xf2c531,1,1.2)}}}
 for(const [x,z,y,n,h,f] of [[222.600,373.32,.107,15,.085,1],[222.602,373.44,.107,9,.050],[224.600,373.62,.107,11,.060],[224.96,373.100,.107,13,.075],[224.545,371.19,.070,17,.120],[224.49,371.17,.070,9,.075,1],[222.655,372.40,.070,14,.095],[222.67,372.31,.068,8,.060],[223.92,371.155,.068,12,.085],[222.588,371.30,.120,8,.055],[224.548,372.56,.068,9,.050],[223.03,371.16,.068,13,.100]])mata(x,z,y,n,h,f)
 // Agujas de pino, de dos en dos, y la broza que se arrima a los cantos.
 const aguja=(x,z,a,l,y)=>{const c=elige([0x9c6a34,0x7c4b28,0xb58645,0x6d4125,0xa87a3e]);for(const q of [-.055,.055]){const b=a+q,m=[x+sin(b)*l*.5,y+.0032,z+cos(b)*l*.5],t=[x+sin(b+q*.8)*l,y+.0006,z+cos(b+q*.8)*l],g=.00115;tira([x-cos(b)*g,y,z+sin(b)*g],[x+cos(b)*g,y,z-sin(b)*g],[m[0]+cos(b)*g,m[1],m[2]-sin(b)*g],[m[0]-cos(b)*g,m[1],m[2]+sin(b)*g],c,.8,1.1);tri([m[0]-cos(b)*g,m[1],m[2]+sin(b)*g],[m[0]+cos(b)*g,m[1],m[2]-sin(b)*g],t,c,1.1,.95)}}
 pieza();for(let i=0;i<210;i++){const k=az();let x,z;if(k<.46){const a=r(1.9,5.4),d=falda(a)+r(-.02,.34);x=TX+sin(a)*d;z=TZ+cos(a)*d}else if(k<.72){x=r(TIERRA.x+.01,TIERRA.x+TIERRA.l-.01);z=TIERRA.z+r(.004,.16)}else if(k<.86){x=TIERRA.x+r(.004,.07);z=r(371.3,372.45)}else{x=TIERRA.x+TIERRA.l-r(.004,.07);z=r(371.2,372.35)}
  if(x<TIERRA.x||x>TIERRA.x+TIERRA.l||z<TIERRA.z||z>372.62)continue;aguja(x,z,r(0,2*PI),r(.050,.092),tierra(x,z)+.0012+.004*az())}
 pieza();for(let i=0;i<26;i++){const lado=az(),x=lado<.5?r(221.9,222.55):r(224.65,225.4),z=r(371.2,373.7);aguja(x,z,r(0,2*PI),r(.055,.09),(enLosa(x,z)?sobreLosa(x):A.losa)+.0012)}
 // Piedrecillas y una piña abierta, a la sombra del tocón.
 const canto=(x,z,t)=>{const y=tierra(x,z)+t*.18,k=elige([0xa99a83,0x8d7f6b,0xc4b59b,0x79685a,0xb48f6c]),P=[];for(let i=0;i<5;i++){const a=i/5*2*PI+az();P.push([x+sin(a)*t*r(.8,1.15),y+t*r(-.1,.2),z+cos(a)*t*r(.7,1.1)])}const c=[x+t*r(-.2,.2),y+t*r(.45,.75),z+t*r(-.2,.2)];for(let i=0;i<5;i++){const p=P[i],q=P[(i+1)%5];tri(p,q,c,k,.80+.25*az(),1.12);tira([p[0],y-t*.6,p[2]],[q[0],y-t*.6,q[2]],q,p,k,.42,.75)}}
 pieza();for(let i=0;i<46;i++){const borde=az()<.6,x=r(TIERRA.x+.02,TIERRA.x+TIERRA.l-.02),z=borde?(az()<.5?TIERRA.z+r(.01,.10):r(371.2,372.3)):r(371.25,372.35);if(hypot(x-TX,z-TZ)<falda(atan2(x-TX,z-TZ))+.02)continue;canto(x,z,r(.005,.013))}
 {pieza();const x=224.17,z=371.42,y=tierra(x,z)+.022,g=.7;for(let f=0;f<6;f++){const n=[5,7,8,8,6,4][f],R=[.012,.022,.027,.024,.017,.009][f],o=-.034+f*.0135;for(let i=0;i<n;i++){const a=i/n*2*PI+f*.4,b=a+PI/n*1.5,en=(a,R,o)=>{const u=cos(a)*R,v=sin(a)*R;return [x+sin(g)*o+cos(g)*u,y+v*.86,z+cos(g)*o-sin(g)*u]};tira(en(a,R*.5,o),en(b,R*.5,o),en(b,R*1.12,o+.010),en(a,R*1.12,o+.010),elige([0x7d5232,0x94663f,0x6a4228]),.55,1.16)}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(X);geo.computeVertexNormals();escalonar(geo,piezas)
 const matiz=comun(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float c=1.-smoothstep(3.,12.,length(vViewPosition));vec2 p=vT.xz+vT.y*vec2(.7,.4);diffuseColor.rgb*=(1.+c*(.22*(nuA(p*260.)-.5)+.22*(nuA(p*74.)-.5)+.16*(nuA(p*19.)-.5)))*sombraPasos(vT);}`)})
 matiz.name='Canto y raíces'
 const orla=new T.Mesh(geo,matiz);orla.name='El canto y las raíces del alcorque';orla.receiveShadow=true;orla.castShadow=false;orla.matrixAutoUpdate=false;scene.add(orla)
 return scene.userData.alcorque={suelo,orla,altura,matiz,comun,u,falda,raiz}
}
// El color de la tierra: seca y pisada por el lado de los críos, oscura y húmeda contra el tronco.
function pintarTierra(az){
 const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),r=(a,b)=>a+(b-a)*az(),en=(x,z)=>[(x-TIERRA.x)/TIERRA.l*n,(z-TIERRA.z)/TIERRA.l*n],m=n/TIERRA.l,elige=a=>a[floor(az()*a.length)]
 g.fillStyle='#8a6a4a';g.fillRect(0,0,n,n)
 const mancha=(x,y,R,c,a,e=1)=>{const q=g.createRadialGradient(0,0,0,0,0,R);q.addColorStop(0,c);q.addColorStop(.5,c+'99');q.addColorStop(1,c+'00');g.save();g.translate(x,y);g.rotate(az()*6);g.scale(1,e);g.globalAlpha=a;g.fillStyle=q;g.fillRect(-R,-R,2*R,2*R);g.restore()}
 for(let i=0;i<120;i++)mancha(r(0,n),r(0,n),r(16,86),elige(['#76573a','#9c7a55','#836243','#a78660','#6b4d33','#927150']),r(.18,.42),r(.4,1))
 const [tx,tz]=en(TX,TZ);for(const [R,c,a] of [[.86,'#5c412b',.62],[.66,'#4a3322',.60]])mancha(tx,tz,R*m,c,a)
 for(const [x,z,R] of [[224.1,372.86,.44],[223.55,372.92,.36],[222.95,372.80,.30],[224.35,372.45,.24]]){const [a,b]=en(x,z);mancha(a,b,R*m,'#b8946a',.50,.7)}
 for(let i=0;i<3200;i++){g.globalAlpha=r(.25,.8);g.fillStyle=elige(['#c6ad88','#59402b','#a58a66','#4b3423','#d8c4a0','#7d5f42']);const t=r(.6,1.9);g.fillRect(r(0,n),r(0,n),t,t*r(.7,1.4))}
 for(let i=0;i<150;i++){const z=az()**1.6*n*.72,x=r(0,n),a=r(0,6.3),l=r(9,24);g.globalAlpha=r(.22,.55);g.strokeStyle=elige(['#5d3a20','#a0713a','#7a4e2a']);g.lineWidth=r(.6,1.1);g.beginPath();g.moveTo(x,z);g.lineTo(x+cos(a)*l,z+sin(a)*l);g.stroke()}
 for(let i=0;i<26;i++)mancha(r(0,n),r(0,26),r(5,18),'#5d6a35',r(.12,.32),.6)
 g.globalAlpha=1;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.flipY=false;return t
}
