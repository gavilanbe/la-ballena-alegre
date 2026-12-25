import * as T from 'three'
import {forest,firme,buildings,cabins,tents,vans,cars} from './model.js'
const {sin,cos,abs,min,max,floor,hypot,PI,round}=Math
const clip=x=>max(0,min(1,x)),rampa=(a,b,v)=>{const t=clip((v-a)/(b-a));return t*t*(3-2*t)}
const sorteo=s=>(a=0,b=1)=>a+(b-a)*((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)

// ——— Dónde hay pinaza y cuánta ———
// Un mapa de medio metro para todo el camping. Lo leen el dibujo del suelo y
// los pies de Anahí, así que la alfombra que se ve es la que se arrastra.
export const PASO=.5,ANCHO=1280,ALTO=900,Z0=0,GRUESO=.1
let mapa
function trazar(){
 const n=ANCHO*ALTO,copas=new Float32Array(n),pisado=new Uint8Array(n),calle=new Float32Array(n).fill(9)
 const recorrer=(x0,z0,x1,z1,f)=>{
  for(let j=max(0,floor((z0-Z0)/PASO));j<=min(ALTO-1,floor((z1-Z0)/PASO));j++)
   for(let i=max(0,floor(x0/PASO));i<=min(ANCHO-1,floor(x1/PASO));i++)f(j*ANCHO+i,(i+.5)*PASO,Z0+(j+.5)*PASO)
 }
 for(const [x,z,r] of forest){
  if(r<1.2)continue
  const R=r*1.15+1.3
  recorrer(x-R,z-R,x+R,z+R,(k,u,v)=>{const d=hypot(u-x,v-z)/R;if(d<1)copas[k]+=1-d*d})
 }
 // Las ruedas y los pies la apartan de la calle y la dejan en los bordes.
 const orilla=new Float32Array(n)
 for(const [a,b,r,h] of firme){
  const R=r+1.1,dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1
  recorrer(min(a[0],b[0])-R,min(a[1],b[1])-R,max(a[0],b[0])+R,max(a[1],b[1])+R,(k,u,v)=>{
   const t=clip(((u-a[0])*dx+(v-a[1])*dz)/l),d=hypot(u-a[0]-t*dx,v-a[1]-t*dz)-r
   calle[k]=min(calle[k],d+(h===.043?.45:0))
   orilla[k]=max(orilla[k],1-abs(d-.1)/.9)
  })
 }
 const tapar=(x,z,w,d,a=0,m=.1)=>{
  const c=cos(a),s=sin(a),R=hypot(w,d)/2+m
  recorrer(x-R,z-R,x+R,z+R,(k,u,v)=>{
   const p=(u-x)*c+(v-z)*s,q=(v-z)*c-(u-x)*s
   if(abs(p)<w/2+m&&abs(q)<d/2+m)pisado[k]=5
  })
 }
 for(const b of [...buildings,...cabins,...tents])tapar(...b)
 // Bajo techo no cae pinaza: el súper (los demás locales ya están en `buildings`).
 tapar(216.05,207.3,24.9,14.6,.04,.3)
 for(const [x,z,w,d,a=0] of [[191.8,174.77,13.2,8.2],[203.55,174.77,10.5,8.2],[186.3,190.2,14.5,15.2],[164.24,174.98,15,11.2,-PI/4],[159.1,160.9,11,6.6],[169.9,161.4,7.4,7.4]])tapar(x,z,w,d,a,.2)
 // La casa del loco, en tres trozos por el quiebro de delante. Un poco sí se cuela por debajo de la verja.
 for(const [u,v,w,d] of [[-1.95,.45,7.1,7.2],[2.35,-.3,1.5,5.7],[4.15,-1.95,2.1,2.4]])tapar(110.65+u*cos(-.118)-v*sin(-.118),184.56+u*sin(-.118)+v*cos(-.118),w,d,-.118,.05)
 for(const [x,z,w,d,a] of cars)tapar(x,z,w,d,a,-.2)
 for(const [x,z,a] of vans)tapar(x,z,5.4,5.2,a)
 // Ruido suave para que se amontone en unos sitios y claree en otros.
 const rnd=sorteo(4127),G=97,red=Float32Array.from({length:G*G},()=>rnd())
 const onda=(x,z)=>{
  const i=floor(x),j=floor(z),u=rampa(0,1,x-i),v=rampa(0,1,z-j),q=(a,b)=>red[((a%G)+G)%G+(((b%G)+G)%G)*G]
  return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v
 }
 mapa=new Uint8Array(n)
 for(let j=0;j<ALTO;j++)for(let i=0;i<ANCHO;i++){
  const k=j*ANCHO+i,c=copas[k],p=pisado[k]
  if(!c||p===5)continue
  const x=i*PASO,z=Z0+j*PASO
  if(z>448)continue
  const m=.62*onda(x/7.3,z/7.3)+.38*onda(x/2.6+31,z/2.6+7)
  let e=rampa(.05,1.25,c)*(.16+1.02*rampa(.2,.82,m))
  e+=.22*max(0,orilla[k])*rampa(.1,.8,c)
  // En la calzada queda la que cae; el borde lo dibuja la distancia, sin escalones.
  e*=.05+.95*rampa(-.85,.35,calle[k]+.5*(m-.5))
  mapa[k]=round(255*clip(e*.80))
 }
 return mapa
}
// Grosor de la capa en metros, antes de que nadie la mueva.
export function grosor(x,z){
 mapa??trazar()
 const u=x/PASO-.5,v=(z-Z0)/PASO-.5,i=floor(u),j=floor(v)
 if(i<0||j<0||i>ANCHO-2||j>ALTO-2)return 0
 const a=u-i,b=v-j,k=j*ANCHO+i
 return GRUESO/255*((mapa[k]*(1-a)+mapa[k+1]*a)*(1-b)+(mapa[k+ANCHO]*(1-a)+mapa[k+ANCHO+1]*a)*b)
}
export function mapaPinaza(){
 const t=new T.DataTexture(mapa??trazar(),ANCHO,ALTO,T.RedFormat)
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}

// ——— Dibujo de la pinaza ———
// Acículas largas, de dos en dos, cruzadas unas sobre otras. El color va en RGB
// y en alfa la altura de cada una, para levantar solo las de encima.
export function laminaPinaza(){
 const n=1024,hoja=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d',{willReadFrequently:true})}
 const p=hoja(),h=hoja(),rnd=sorteo(15720)
 p.fillStyle='#5a4028';p.fillRect(0,0,n,n);h.fillStyle='#000';h.fillRect(0,0,n,n)
 p.lineCap=h.lineCap='round'
 const tonos=[['#6b4d30','#785a3a','#846444'],['#927149','#a28158','#ae8d62','#876642'],['#c0a072','#cbac7e','#b4925f','#d4b88c'],['#dcc49a','#e6d2ab','#cfb082','#eedfc0']]
 for(let capa=0;capa<4;capa++)for(let i=0;i<[1500,1500,1150,620][capa];i++){
  const x=rnd(0,n),y=rnd(0,n),a=rnd(0,2*PI),l=rnd(34,74),c=rnd(-7,7),sep=rnd(.03,.13)
  const tono=tonos[capa][floor(rnd(0,tonos[capa].length))],alto=round(255*clip((capa+rnd(.1,.9))/4)),g=rnd(2.1,3.3)
  // Repetir en los bordes para que la lámina case consigo misma.
  for(const ox of x<80?[0,n]:x>n-80?[0,-n]:[0])for(const oy of y<80?[0,n]:y>n-80?[0,-n]:[0])for(const s of [-1,1]){
   const b=a+s*sep,X=x+ox,Y=y+oy,dx=cos(b),dy=sin(b)
   const traza=(q,o)=>{q.beginPath();q.moveTo(X+o,Y+o);q.quadraticCurveTo(X+o+dx*l*.5-dy*c,Y+o+dy*l*.5+dx*c,X+o+dx*l,Y+o+dy*l);q.stroke()}
   if(capa){p.strokeStyle='rgba(38,22,9,.42)';p.lineWidth=g+1.4;traza(p,2.2)}
   p.strokeStyle=tono;p.lineWidth=g;traza(p,0)
   h.strokeStyle=`rgb(${alto},${alto},${alto})`;h.lineWidth=g;traza(h,0)
  }
 }
 const d=p.getImageData(0,0,n,n).data,e=h.getImageData(0,0,n,n).data,o=new Uint8Array(d.buffer.slice(0))
 for(let i=3;i<o.length;i+=4)o[i]=e[i-1]
 const t=new T.DataTexture(o,n,n)
 Object.assign(t,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,colorSpace:T.SRGBColorSpace,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,anisotropy:8,needsUpdate:true})
 return t
}

// ——— Áridos ———
// R: piedrecitas del asfalto. G: grava suelta con su luz y su sombra.
// B: arenilla. A: dónde hay una piedra.
export function laminaArido(){
 const n=512,o=new Uint8Array(n*n*4),rnd=sorteo(773)
 const C=96,q=n/C,pt=Array.from({length:C*C},()=>[rnd(.12,.88),rnd(.12,.88),rnd()])
 const fino=Float32Array.from({length:n*n},()=>rnd())
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/q,v=y/q,i=floor(u),j=floor(v);let a=9,b=9,tono=0
  for(let J=j-1;J<=j+1;J++)for(let I=i-1;I<=i+1;I++){
   const e=pt[((I+C)%C)+((J+C)%C)*C],d=(I+e[0]-u)**2+(J+e[1]-v)**2
   if(d<a){b=a;a=d;tono=e[2]}else if(d<b)b=d
  }
  const borde=rampa(.02,.3,Math.sqrt(b)-Math.sqrt(a)),k=(y*n+x)*4
  o[k]=255*clip(.2+borde*(.25+.55*tono))
  o[k+1]=128
  const s=(fino[y*n+x]+fino[y*n+(x+1)%n]+fino[((y+1)%n)*n+x]+fino[((y+1)%n)*n+(x+1)%n])/4
  o[k+2]=255*clip(.5+(s-.5)*1.7+(fino[y*n+x]-.5)*.35)
 }
 for(let m=0;m<430;m++){
  const X=rnd(0,n),Y=rnd(0,n),r=m<26?rnd(6,10):m<130?rnd(3.4,6):rnd(1.7,3.4),f=rnd(.62,1),a=rnd(0,PI),tono=rnd(-.16,.2),c=cos(a),s=sin(a),R=r*1.7
  for(let y=floor(Y-R);y<=Y+R;y++)for(let x=floor(X-R);x<=X+R;x++){
   const dx=x-X,dz=y-Y,u=(dx*c+dz*s)/r,v=(dz*c-dx*s)/(r*f),d=hypot(u,v)
   const k=((((y%n)+n)%n)*n+((x%n)+n)%n)*4
   if(d<1){
    // El sol del camping entra por -x, -z.
    const luz=(-dx*.75-dz*.6)/r
    o[k+1]=255*clip(.6+tono+.27*luz-.2*rampa(.75,1,d));o[k+3]=255*rampa(1,.8,d)
   }else{
    const u2=((dx-r*.42)*c+(dz-r*.34)*s)/r,v2=((dz-r*.34)*c-(dx-r*.42)*s)/(r*f)
    if(o[k+3]<20)o[k+1]=min(o[k+1],255*(.5-.24*rampa(1.15,.6,hypot(u2,v2))))
   }
  }
 }
 const t=new T.DataTexture(o,n,n)
 Object.assign(t,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,anisotropy:8,needsUpdate:true})
 return t
}

// Lectura común de la pinaza para el suelo, el montón y la cabaña. Dos copias
// giradas se alternan a manchas y rompen la repetición.
export const pinazaGLSL=`
uniform sampler2D pino;
vec4 leerPinaza(vec2 p,float mancha){
 vec4 a=texture2D(pino,p*.46),b=texture2D(pino,mat2(.788,.616,-.616,.788)*p*.39+.37);
 return mix(a,b,smoothstep(-.09,.09,mancha));
}`
export const campoGLSL=`
uniform sampler2D manto,campo;uniform vec3 centroCampo;
float espesor(vec2 p){
 if(p.y<.5||p.x<.5)return 0.;
 float base=texture2D(manto,vec2(p.x,p.y-${Z0.toFixed(1)})/vec2(${(ANCHO*PASO).toFixed(1)},${(ALTO*PASO).toFixed(1)})).r*${GRUESO.toFixed(2)};
 float cerca=(1.-smoothstep(6.3,7.8,distance(p,centroCampo.xy)))*centroCampo.z;
 // El mapa acaba en 450. Se apaga un poco antes: en el último píxel no hay vecino con el que medir y salía una raya de puntos.
 return (cerca>0.?mix(base,texture2D(campo,p*.05).r,cerca):base)*(1.-smoothstep(448.2,449.6,p.y));
}`
