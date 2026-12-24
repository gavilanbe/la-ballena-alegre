// El prado de levante en julio: hierba seca hasta el tobillo, con las calvas y los pasos que se ven en el vuelo
// de 2005 (trazado/prado.mjs). Ondea con la brisa, se abre al pasar y guarda un rato el rastro de quien la cruza.
// No está plantada brizna a brizna: dos alfombras siguen a la cámara y cada mata cae siempre en su casilla del
// suelo, así que cuesta lo mismo se mire donde se mire. El mapa dice dónde nace y cuánto levanta.
import * as T from 'three'
import {antesDeProyectar} from './recorte.js'
import {X0,Z0,ANCHO,ALTO,HIERBA} from './prado-datos.js'
import {firme,cabins,vans,buildings,tents,cars} from './model.js'
import {vientoGLSL} from './brisa.js'
const {sin,cos,min,max,abs,hypot,floor,ceil,round,exp,sqrt,pow,PI}=Math,TAU=2*PI,clip=v=>max(0,min(1,v)),sv=v=>(v=clip(v),v*v*(3-2*v))
const F=2,W=ANCHO*F,H=ALTO*F,SUELO=-.045
function sorteo(s){return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}}

// ── El mapa ── Lo del vuelo, menos las calles, las casitas y las caravanas de este camping.
const mapa=(()=>{
 const foto=new Float32Array(ANCHO*ALTO);let k=0
 for(const m of HIERBA.matchAll(/([.a-e])(\d*)/g)){const v='.abcde'.indexOf(m[1])/5,n=+(m[2]||1);if(v)foto.fill(v,k,k+n);k+=n}
 const libre=new Float32Array(W*H).fill(1)
 const tacha=(x0,z0,x1,z1,d)=>{for(let j=max(0,floor((z0-Z0)*F));j<=min(H-1,ceil((z1-Z0)*F));j++)for(let i=max(0,floor((x0-X0)*F));i<=min(W-1,ceil((x1-X0)*F));i++){const q=d(X0+(i+.5)/F,Z0+(j+.5)/F),o=j*W+i;if(q<libre[o])libre[o]=max(0,q)}}
 for(const [[a,b],[c,d],r] of firme){const u=c-a,v=d-b,L=u*u+v*v||1;tacha(min(a,c)-r-1,min(b,d)-r-1,max(a,c)+r+1,max(b,d)+r+1,(x,z)=>{const t=clip(((x-a)*u+(z-b)*v)/L);return sv((hypot(x-a-t*u,z-b-t*v)-r+.12)/.7)})}
 const caja=(x,z,w,d,a,aire=.3)=>{const c=cos(a),s=sin(a),R=hypot(w,d)/2+1;tacha(x-R,z-R,x+R,z+R,(X,Z)=>{const u=max(0,abs((X-x)*c+(Z-z)*s)-w/2),v=max(0,abs((Z-z)*c-(X-x)*s)-d/2);return sv((hypot(u,v)-.05)/aire)})}
 for(const [x,z,w,d,a=0] of [...cabins,...buildings,...tents])caja(x,z,w+.5,d+.5,a,.5)
 for(const [x,z,w,d,a=0] of cars)caja(x,z,w,d,a)
 for(const [x,z,a] of vans){caja(x,z,6.4,2.5,a);caja(x+2.35*sin(a),z-2.35*cos(a),4.9,2.7,a);caja(x-2.35*sin(a),z+2.35*cos(a),4.9,2.7,a)}
 const lee=(x,z)=>{x-=X0+.5;z-=Z0+.5;if(x<0||z<0||x>=ANCHO-1||z>=ALTO-1)return 0;const i=x|0,j=z|0,u=x-i,v=z-j,o=j*ANCHO+i;return (foto[o]*(1-u)+foto[o+1]*u)*(1-v)+(foto[o+ANCHO]*(1-u)+foto[o+ANCHO+1]*u)*v}
 const nace=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=j*W+i;nace[o]=pow(lee(X0+(i+.5)/F,Z0+(j+.5)/F),.72)*libre[o]}
 // Lo que levanta depende de lo que tiene alrededor: en los bordes de un paso se queda corta.
 const paso=(E,di,dj,R)=>{const S=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0,n=0;for(let k=-R;k<=R;k++){const a=i+k*di,b=j+k*dj;if(a<0||b<0||a>=W||b>=H)continue;s+=E[b*W+a];n++}S[j*W+i]=s/n}return S}
 const alza=paso(paso(nace,1,0,3),0,1,3),px=new Uint8Array(W*H*2);for(let i=0;i<W*H;i++){px[2*i]=round(255*nace[i]);px[2*i+1]=round(255*clip(alza[i]*1.15))}
 return {nace,px}
})()
// Cuánta hierba hay en un punto, de 0 a 1.
export function hierbaEn(x,z){const i=floor((x-X0)*F),j=floor((z-Z0)*F);return i<0||j<0||i>=W||j>=H?0:mapa.nace[j*W+i]}

// ── Una mata ── En metros de ancho y de 0 a 1 de alto; `w` es el tono propio de cada brizna, y de 2 a 3 la pelusa
// de las colas de liebre, la gramínea de borla blanca de estas dunas.
export function mata(n,semilla,{radio,ancho,cae,cortes,colas=0}){
 const r=sorteo(semilla),pos=[],ix=[]
 for(let i=0;i<n;i++){
  const a=i*2.4+r(-.5,.5),q=radio*sqrt(r()),b=r(0,TAU),l=r(.55,1),w=r(.7,1.2)*ancho,v=cae*r(.3,1),t=r(),u=-sin(b),y=cos(b);let ant=null
  for(const k of cortes){
   const d=q+v*k*k,h=k===1?0:w*(1-.55*k)
   const P=s=>{pos.push(cos(a)*d+u*h*s,l*k,sin(a)*d+y*h*s,t);return pos.length/4-1}
   if(!h){ix.push(ant[0],ant[1],P(0));break}
   const e=[P(-1),P(1)];if(ant)ix.push(ant[0],ant[1],e[1],ant[0],e[1],e[0]);ant=e
  }
 }
 for(let i=0;i<colas;i++){
  const a=i*2.1+r(0,.9),q=r(.01,.05),l=r(1.02,1.38),v=r(.05,.13),X=cos(a),Z=sin(a),p=(x,y,z,t)=>pos.push(x,y,z,t)/4-1;let ant=null
  for(const k of [0,.5,1]){const d=q+v*k*k,e=[p(X*d-Z*.0035,l*k,Z*d+X*.0035,.7),p(X*d+Z*.0035,l*k,Z*d-X*.0035,.7)];if(ant)ix.push(ant[0],ant[1],e[1],ant[0],e[1],e[0]);ant=e}
  const d=q+v,R=r(.0125,.017),L=r(.16,.22),V=[],cx=k=>X*(d+.014*k),cz=k=>Z*(d+.014*k)
  for(const [k,f,t] of [[0,.62,2.15],[.42,1,2.6],[.80,.70,2.9]])V.push(Array.from({length:6},(_,j)=>{const b=j*TAU/6+k;return p(cx(k)+cos(b)*R*f,l+L*k,cz(k)+sin(b)*R*f,t)}))
  const abajo=p(cx(0),l-L*.14,cz(0),2),alto=p(cx(1.15),l+L*1.12,cz(1.15),3)
  for(let j=0;j<6;j++){const k=(j+1)%6;ix.push(abajo,V[0][j],V[0][k],V[2][j],alto,V[2][k]);for(const n of [0,1])ix.push(V[n][j],V[n+1][j],V[n+1][k],V[n][j],V[n+1][k],V[n][k])}
 }
 const g=new T.InstancedBufferGeometry();g.setAttribute('brizna',new T.Float32BufferAttribute(pos,4));g.setAttribute('position',new T.Float32BufferAttribute(pos.filter((_,i)=>i%4<3),3));g.setIndex(ix);return g
}
export function alfombra(g,n,semilla){
 const r=sorteo(semilla),k=ceil(sqrt(n)),A=new Float32Array(k*k*4),B=new Float32Array(k*k*4)
 for(let i=0;i<k*k;i++){const a=r(0,TAU);A.set([((i%k)+r())/k,((i/k|0)+r())/k,r(),r()],i*4);B.set([cos(a),sin(a),r(),r()],i*4)}
 g.setAttribute('mata',new T.InstancedBufferAttribute(A,4));g.setAttribute('trazo',new T.InstancedBufferAttribute(B,4));g.instanceCount=0;g.userData.todas=k*k;return g
}
// Cada semilla se repite cada R metros. El shader elige la copia más
// próxima al foco y descarta lo que está a más de .49 R. Reunimos una
// ventana algo mayor que abarca todas las posiciones de un octavo de R.
// El borde, el viento y las pisadas se siguen calculando vértice a vértice.
export function sembrar(scene,c,foco,textura,marco,{frente=c.frente,altura=60,radio=c.lado,cesped=false}={}){
 const g=c.g,{mata,trazo}=g.attributes,A=mata.array.slice(),B=trazo.array.slice()
 const R=c.lado,k=sqrt(mata.count),vivas=new Uint8Array(mata.count)
 const {data,width:w,height:h}=textura.image,{x:x0,y:z0,z:sx,w:sz}=marco
 const d=new T.Vector3(),paso=R/8
 let ix,iz,cuantas=0
 mata.setUsage(T.DynamicDrawUsage);trazo.setUsage(T.DynamicDrawUsage)
 function cabe(x,z,azar){
  const u=(x-x0)*sx,v=(z-z0)*sz
  if(u<-.00001||v<-.00001||u>1.00001||v>1.00001)return false
  // Una muestra bilineal nunca supera la mayor de sus cuatro texelas.
  // Dar margen al redondeo de la tarjeta y dejarle la decisión final.
  const a=max(0,u*w-.5)|0,b=max(0,v*h-.5)|0,i=(min(h-1,b)*w+min(w-1,a))*2
  const dx=a<w-1?2:0,dz=b<h-1?2*w:0
  const umbral=c.rodal?.18:cesped?azar*.82+.12:azar+.015
  return max(data[i],data[i+dx],data[i+dz],data[i+dx+dz])>=(umbral-.01)*255
 }
 function reunir(){
  vivas.fill(0)
  const finX=ceil((ix+5)*k/8),finZ=ceil((iz+5)*k/8)
  for(let j=floor((iz-4)*k/8);j<finZ;j++){
   const tz=floor(j/k),fila=(j-tz*k)*k
   for(let i=floor((ix-4)*k/8);i<finX;i++){
    const tx=floor(i/k),id=fila+i-tx*k,u=id*4
    if(cabe((tx+A[u])*R,(tz+A[u+1])*R,A[u+2]))vivas[id]=1
   }
  }
  // Mismo orden y los ocho valores originales de cada mata, sin duplicar
  // las que podrían caer a uno u otro lado de la ventana.
  let n=0
  for(let i=0;i<vivas.length;i++)if(vivas[i]){
   for(let j=i*4;j<i*4+4;j++){mata.array[n]=A[j];trazo.array[n++]=B[j]}
  }
  cuantas=n/4
  if(n)for(const a of [mata,trazo]){
   a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true
  }
 }
 antesDeProyectar(scene,cam=>{
  const e=cam.matrixWorld.elements,x=e[12],z=e[14]
  if(e[13]>altura||x<x0-radio||x>x0+1/sx+radio||z<z0-radio||z>z0+1/sz+radio){g.instanceCount=0;return}
  cam.getWorldDirection(d)
  const h=hypot(d.x,d.z)||1,f=foco.value
  f.x=x+d.x/h*R*frente;f.y=z+d.z/h*R*frente
  const i=floor(f.x/paso),j=floor(f.y/paso)
  if(i!==ix||j!==iz){ix=i;iz=j;reunir()}
  g.instanceCount=cuantas
 })
}
// ── El rastro ── Una rejilla que da la vuelta sobre sí misma alrededor de quien juega: hacia dónde está tumbada
// la hierba y cuánto.
const N=112,CEL=.2,LADO=N*CEL
function crearRastro(){
 const v=new Float32Array(N*N*3),px=new Uint8Array(N*N*4),t=new T.DataTexture(px,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter
 let ci=null,cj=null,vivo=0;const mod=a=>((a%N)+N)%N
 const borra=(i,j)=>{const o=3*(mod(j)*N+mod(i));v[o]=v[o+1]=v[o+2]=0}
 return {t,centro:new T.Vector4(),
  mueve(x,z){const a=floor(x/CEL),b=floor(z/CEL);if(ci===null||abs(a-ci)>=N||abs(b-cj)>=N){v.fill(0);vivo=1}else{for(let i=ci;i!==a;i+=a>ci?1:-1){const c=a>ci?i+N/2:i-N/2;for(let j=0;j<N;j++)borra(c,j)}for(let j=cj;j!==b;j+=b>cj?1:-1){const c=b>cj?j+N/2:j-N/2;for(let i=0;i<N;i++)borra(i,c)}}ci=a;cj=b;this.centro.set(x,z,1/LADO,LADO*.5)},
  // Quien pisa aparta hacia fuera y arrastra hacia donde va.
  pisa(x,z,r,vx=0,vz=0,f=1){if(ci===null||abs(x-this.centro.x)>LADO/2-r||abs(z-this.centro.y)>LADO/2-r)return;vivo=2
   for(let j=floor((z-r)/CEL);j<=(z+r)/CEL;j++)for(let i=floor((x-r)/CEL);i<=(x+r)/CEL;i++){const dx=(i+.5)*CEL-x,dz=(j+.5)*CEL-z,d=hypot(dx,dz);if(d>r)continue
    const k=f*sv((r-d)/(r*.55)),o=3*(mod(j)*N+mod(i));if(k<v[o+2]*.7)continue;const q=1/max(.05,d);v[o]=dx*q*.6+vx*.55;v[o+1]=dz*q*.6+vz*.55;v[o+2]=max(v[o+2],k)}},
  tick(dt){if(!vivo)return;vivo--;const lento=exp(-dt*.15);let queda=false
   // Tarda en levantarse, y lo último lo hace de golpe.
   for(let i=0,o=0,p=0;i<N*N;i++,o+=3,p+=4){let k=v[o+2];if(k>0){k=k*lento-dt*.022;if(k<.015)k=0;else queda=true;v[o+2]=k}px[p]=128+127*max(-1,min(1,v[o]));px[p+1]=128+127*max(-1,min(1,v[o+1]));px[p+2]=255*k;px[p+3]=255}
   if(queda)vivo=max(vivo,1);t.needsUpdate=true}}
}

const cabeza=`attribute vec4 brizna,mata,trazo;uniform sampler2D prado,rastro,grano,bajo;uniform vec4 foco,marco,huella;uniform float viento,rodal;uniform vec2 anillo,talla;varying vec3 vPaja;
float gr(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);return textureLod(grano,(b+u+.5)*(1./1024.),0.).r-.5;}
`
const cuerpo=`
 vec2 sitio=mata.xy*foco.z;sitio+=floor((foco.xy-sitio)/foco.z+.5)*foco.z;
 vec2 uvp=(sitio-marco.xy)*marco.zw;
 vec2 hay=uvp.x<0.||uvp.y<0.||uvp.x>1.||uvp.y>1.?vec2(0.):textureLod(prado,uvp,0.).rg;
 float lejos=length(sitio-foco.xy)/foco.z;
 // Al borde de la alfombra las matas encogen; la de lejos empieza donde acaba la de cerca.
 float entra=(1.-smoothstep(.36,.49,lejos))*smoothstep(anillo.x,anillo.y,distance(sitio,cameraPosition.xz));
 // Las matas altas van por rodales, y seguidas al pie de la valla de la playa.
 float cabe=rodal>.5?step(.18,hay.r)*mix(.035+.34*smoothstep(.04,.24,gr(sitio*.085+3.)),.95,smoothstep(453.2,454.1,sitio.y)):hay.r;
 if(cabe<mata.z+.015||entra<.02){gl_Position=vec4(2.,2.,2.,1.);return;}
 float grumo=gr(sitio*.27)+.5*gr(sitio*.9+7.),alto=(.135+.150*hay.g)*(.74+.62*mata.w*mata.w+1.15*grumo)*entra*(.5+.5*smoothstep(0.,.3,cabe-mata.z));
 if(rodal>.5)alto=(.30+.26*mata.w*mata.w)*entra;
 vec2 punta=vec2(brizna.x*trazo.x-brizna.z*trazo.y,brizna.x*trazo.y+brizna.z*trazo.x)*talla.x;
 // La racha entra del mar en frentes largos, algo rotos.
 float g=brisa(viento,sitio+vec2(11.,-14.)*gr(sitio*.045),.3)+.30*gr(sitio*.085+vec2(-.32,.95)*viento*.42),racha=smoothstep(.34,.98,g);
 vec2 dobla=vec2(.40,-.78)*(.16+.92*racha)+.10*vec2(sin(viento*5.3+sitio.x*3.1+mata.z*21.),cos(viento*4.4+sitio.y*2.7+mata.w*17.))*(.4+racha);
 vec3 h=vec3(0.);
 if(max(abs(sitio.x-huella.x),abs(sitio.y-huella.y))<huella.w){h=textureLod(rastro,sitio*huella.z,0.).rgb;h.xy=h.xy*2.-1.;h.z*=step(.02,h.z);}
 dobla=mix(dobla,(h.xy+.45*trazo.xy)*(1.5+.7*mata.w),min(1.,h.z*1.3));
 float y=brizna.y,tumba=1.-.80*h.z-.13*racha;
 transformed=vec3(sitio.x+punta.x+dobla.x*y*y*alto,${SUELO.toFixed(3)}+y*alto*talla.y*tumba+(.034+.02*trazo.w)*h.z*smoothstep(0.,.25,y),sitio.y+punta.y+dobla.y*y*y*alto);
 // Pie en sombra, caña pajiza y punta clara; donde da la racha, el envés brilla.
 float verde=smoothstep(.12,.42,gr(sitio*.13+31.)+.22*trazo.z),tostada=smoothstep(.05,.38,gr(sitio*.21+77.)+.2*trazo.w);
 vec3 paja=mix(mix(vec3(.60,.45,.215),vec3(.43,.30,.135),tostada),vec3(.36,.375,.135),verde*.72);
 paja*=.80+.42*brizna.w;
 vPaja=mix(paja*vec3(.27,.26,.29),paja*1.36+vec3(.085,.075,.036),smoothstep(-.02,.9,y))*(1.+(.55*racha-.16)*y);
 // La que está tumbada enseña la caña y brilla más que la de pie.
 vPaja=mix(vPaja,paja*1.18+vec3(.10,.085,.045),.72*h.z);
 if(brizna.w>1.5)vPaja=mix(vec3(.50,.43,.29),vec3(.90,.84,.68),brizna.w-2.)*(.94+.16*racha);
 vPaja*=.42+.58*textureLod(bajo,sitio/640.,0.).r;
 vNormal=normalize(normalMatrix*vec3(dobla.x*.42+punta.x*2.4,1.,dobla.y*.42+punta.y*2.4));
`
export function crearPrado(scene,{sol,viento,ruido,bajo,ligera}){
 const prado=new T.DataTexture(mapa.px,W,H,T.RGFormat);prado.magFilter=T.LinearFilter;prado.minFilter=T.LinearMipmapLinearFilter;prado.generateMipmaps=true;prado.unpackAlignment=1;prado.needsUpdate=true
 const rastro=crearRastro(),marco={value:new T.Vector4(X0,Z0,1/ANCHO,1/ALTO)},comun={prado:{value:prado},marco,rastro:{value:rastro.t},huella:{value:rastro.centro},grano:ruido,bajo:{value:bajo},viento}
 const capas=[
  {n:ligera?2700:6400,lado:ligera?20:25,frente:.27,anillo:[-2,-1],talla:[1,1],g:mata(9,811,{radio:.15,ancho:.0165,cae:.12,cortes:[0,.5,1]})},
  {n:ligera?3600:8800,lado:ligera?64:84,frente:.34,anillo:ligera?[6,11]:[8,14],talla:[1,1.08],g:mata(8,823,{radio:.48,ancho:.050,cae:.22,cortes:[0,1]})},
  {n:ligera?900:1700,lado:ligera?36:42,frente:.30,anillo:[-2,-1],talla:[1,1],rodal:1,g:mata(12,839,{radio:.08,ancho:.0125,cae:.19,cortes:[0,.42,.76,1],colas:3})}
 ].map((c,i)=>{
  alfombra(c.g,c.n,907+i*71)
  const foco={value:new T.Vector4(0,0,c.lado,0)},m=new T.MeshLambertMaterial({side:T.DoubleSide})
  m.onBeforeCompile=s=>{
   sol(s);Object.assign(s.uniforms,comun,{foco,anillo:{value:new T.Vector2(...c.anillo)},talla:{value:new T.Vector2(...c.talla)},rodal:{value:c.rodal||0}})
   s.vertexShader=vientoGLSL+cabeza+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>','vec3 transformed;'+cuerpo)
   s.fragmentShader='varying vec3 vPaja;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vPaja;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  }
  m.customProgramCacheKey=()=>'prado'
  const o=new T.Mesh(c.g,m);o.name='Prado de levante · '+['cerca','lejos','matas'][i];o.frustumCulled=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.renderOrder=3
  sembrar(scene,c,foco,prado,marco.value)
  scene.add(o);return o
 })
 // Otros trozos de hierba que también guardan la huella (cesped.js se apunta aquí).
 const zonas=[{X0,Z0,X1:X0+ANCHO,Z1:Z0+ALTO,en:hierbaEn}]
 return {capas,rastro,zonas,comun,sol,ligera,uniforms:{prado:comun.prado,marcoPrado:marco,rastro:comun.rastro,huella:comun.huella},
  // Cada fotograma: quién anda por aquí. `pies`: [x, z, radio, vx, vz, fuerza]
  tick(dt,x,z,pies){
   if(!zonas.some(q=>x>q.X0-14&&x<q.X1+14&&z>q.Z0-14&&z<q.Z1+14))return
   rastro.mueve(x,z);for(const q of pies)if(zonas.some(o=>o.en(q[0],q[1])>.05))rastro.pisa(...q);rastro.tick(dt)}}
}
// Para el suelo: debajo, tierra parda con paja caída, que de lejos se lee como la propia hierba. El nivel del mapa
// se elige por la distancia: dentro de un `if` no hay píxel vecino con el que medirlo.
export const pradoGLSL=`uniform sampler2D prado,rastro;uniform vec4 marcoPrado,huella;
// Por donde ha pasado alguien queda la paja aplastada.
float pisoteado(vec2 p){vec2 d=abs(p-huella.xy);return max(d.x,d.y)>huella.w?0.:textureLod(rastro,p*huella.z,0.).b*(1.-smoothstep(huella.w*.8,huella.w,max(d.x,d.y)));}
float cespedSeco(vec2 p,float lejos){vec2 u=(p-marcoPrado.xy)*marcoPrado.zw;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:textureLod(prado,u,max(0.,log2(lejos*.022))).r;}
`
