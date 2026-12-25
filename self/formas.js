// El obrador del autoservicio: piezas de canto redondo con el color, el brillo y la veta en cada
// vértice, y un único material para la sala, la loza y la comida. Así todo cabe en pocas llamadas.
import * as T from 'three'
import {escalonar} from '../detalle.js'
import {deshace} from '../luz-personas.js'
const {min,max,abs,sin,cos,PI,hypot,sqrt,exp}=Math
export const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,mez=(a,b,f)=>a+(b-a)*f,suave=u=>(u=lim(u))*u*(3-2*u),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),salta=u=>(u=lim(u),1+2.7*(u-1)**3+1.7*(u-1)**2)
export const azar=s=>(s>>>=0,(a=1,b)=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;const u=((t^t>>>14)>>>0)/4294967296;return b==null?u*a:a+u*(b-a)})
// La veta va con el brillo: tipo·2 + brillo (0–1). Un triángulo entero lleva siempre el mismo tipo.
export const AZULEJO=2,GRES=4,MADERA=6,ACERO=8,ESTUCO=10,TELA=12,GRANO=14
// Lo que la sala le dice a sus sombreadores: hora, reloj y el fogonazo de la cocina.
export const sala={dia:{value:1},noche:{value:0},reloj:{value:0},fuego:{value:0}}
const cuerpo=`
 vec3 aSala(vec3 v){return vec3(v.x*.99916-v.z*.04099,v.y,v.z*.99916+v.x*.04099);}
 float azarS(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583))));}
 float ruidoS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azarS(i),azarS(i+vec2(1.,0.)),f.x),mix(azarS(i+vec2(0.,1.)),azarS(i+vec2(1.,1.)),f.x),f.y);}
 vec3 lamparaS(vec3 p){if(p.z<6.9)return vec3(-.10,2.30,-5.1+2.35*clamp(floor((p.z+5.1)/2.35+.5),0.,4.));
  return vec3(p.x<0.?-2.8:2.67,2.16,p.z<10.92?9.27:p.z<14.22?12.58:p.z<17.2?15.86:18.55);}`
const color=`#include <color_fragment>
 vec3 pS=aSala(vMundoS-vec3(280.4,0.,375.6)),nG=aSala(normalize(vNormS));
 float tipoS=floor(vColor.a*.5+.001),glS=clamp(vColor.a-2.*tipoS,0.,1.),pxS=length(fwidth(pS)),cercaS=1.-smoothstep(.002,.012,pxS),medioS=1.-smoothstep(.008,.05,pxS);
 vec3 aN=abs(nG);vec2 plS=aN.y>.7?pS.xz:aN.x>.6?pS.zy:pS.xy;
 if(tipoS>.5&&tipoS<1.5){vec2 u=plS/.15,q=floor(u),f=abs(fract(u)-.5);float j=smoothstep(.5-.5*pxS/.15-.022,.5-.022,max(f.x,f.y))*medioS;
  diffuseColor.rgb*=.955+.075*azarS(q);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.47,.45),j*.75);glS*=1.-j;}
 else if(tipoS>1.5&&tipoS<2.5){vec2 u=plS/.33,q=floor(u),f=abs(fract(u)-.5);float j=smoothstep(.5-.5*pxS/.33-.010,.5-.010,max(f.x,f.y))*medioS;
  diffuseColor.rgb*=.90+.17*azarS(q)+.07*(ruidoS(plS*3.1)-.5)+cercaS*.10*(azarS(floor(plS*190.))-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.52,j);glS*=(1.-.8*j)*(.72+.42*ruidoS(plS*1.7+4.));}
 else if(tipoS>2.5&&tipoS<3.5){vec2 u=aN.x>.6?vec2(pS.z*.9,pS.y*7.):aN.y>.7?vec2(pS.z*1.2,pS.x*9.):vec2(pS.x*1.2,pS.y*9.);float v=ruidoS(u*vec2(1.6,6.))*.6+ruidoS(u*vec2(4.,19.))*.4;diffuseColor.rgb*=1.+medioS*.34*(v-.5);}
 else if(tipoS>3.5&&tipoS<4.5)diffuseColor.rgb*=1.+cercaS*.07*(ruidoS(vec2(plS.x*4.,plS.y*420.))-.5)+.10*(ruidoS(plS*2.3)-.5);
 else if(tipoS>4.5&&tipoS<5.5)diffuseColor.rgb*=1.+medioS*.05*(ruidoS(plS*26.)-.5)+.06*(ruidoS(plS*1.3)-.5);
 else if(tipoS>5.5&&tipoS<6.5)diffuseColor.rgb*=1.+cercaS*.16*sin(plS.x*900.)*sin(plS.y*900.);
 else if(tipoS>6.5)diffuseColor.rgb*=1.+cercaS*.22*(ruidoS(vLocalS.xz*420.+vLocalS.y*300.)-.5);
`
const luz=`
 {float dentroS=step(abs(pS.x),5.02)*step(-7.62,pS.z)*step(pS.z,20.3)*step(pS.y,3.95);if(dentroS>.5){
 vec3 nS=aSala(inverseTransformDirection(normal,viewMatrix)),vS=aSala(normalize(cameraPosition-vMundoS)),LS=lamparaS(pS)-pS;
 float d2=dot(LS,LS);LS*=inversesqrt(d2);
 vec3 CS=vec3(-1.62,1.80,clamp(pS.z,-4.6,3.3))-pS;float dc=dot(CS,CS);CS*=inversesqrt(dc);
 float cae=max(dot(nS,LS)*.72+.28,0.)/(1.+.34*d2),calor=max(dot(nS,CS)*.7+.3,0.)/(1.+4.2*dc);
 float ven=max(nS.x*.55+.45,0.)*smoothstep(-6.5,5.5,pS.x)*uDiaS,sube=max(-nS.y,0.);
 vec3 sumaS=vec3(1.,.85,.64)*(cae*(.62+1.5*uNocheS)+calor*(.62+.7*uNocheS))+vec3(.82,.93,1.)*ven*.22+vec3(1.,.90,.78)*(.10+.10*sube);
 if(uFuegoS>.001){vec3 F=vec3(-4.30,1.75,4.25)-pS;float f2=dot(F,F);sumaS+=vec3(1.,.46,.12)*uFuegoS*max(dot(nS,F*inversesqrt(f2))*.7+.3,0.)*4./(1.+.8*f2);}
 outgoingLight+=diffuseColor.rgb*sumaS;
 if(glS>.02){
  vec3 rS=reflect(-vS,nS);float k=max(dot(nS,vS),0.),fr=.05+.95*pow(1.-k,5.),dureza=mix(9.,230.,glS*glS);
  float e=pow(max(dot(nS,normalize(LS+vS)),0.),dureza)*(.55+2.4*glS)/(1.+.10*d2);
  vec3 b=vec3(1.,.94,.82)*e*glS;
  if(rS.y>.03){vec3 q=pS+rS*((1.80-pS.y)/rS.y);float an=mix(.42,.055,glS);b+=vec3(1.,.90,.72)*glS*step(pS.y,1.79)*exp(-pow((q.x+1.62)/an,2.))*smoothstep(-5.2,-4.6,q.z)*smoothstep(3.9,3.3,q.z)*smoothstep(1.6,.2,dc)*.75;}
  if(rS.x>.02){vec3 q=pS+rS*((4.9-pS.x)/rS.x);float bl=mix(.6,.06,glS);b+=vec3(.78,.90,1.)*uDiaS*glS*smoothstep(1.0-bl,1.0+bl,q.y)*smoothstep(2.62+bl,2.62-bl,q.y)*(1.-.75*smoothstep(.40+bl*.1,.47,abs(fract(q.z/1.72)-.5)))*(.045+.95*fr)*1.05;}
  b+=vec3(.93,.90,.84)*glS*fr*.16*smoothstep(-.2,.8,rS.y);
  if(tipoS>3.5&&tipoS<4.5)b+=mix(vec3(.10,.09,.085),vec3(.62,.64,.66),smoothstep(-.45,.75,rS.y))*.30;
  outgoingLight+=b;}
 }}
 #include <opaque_fragment>`
export function enSala(shader){
 Object.assign(shader.uniforms,{uDiaS:sala.dia,uNocheS:sala.noche,uFuegoS:sala.fuego})
 shader.vertexShader='varying vec3 vMundoS,vNormS,vLocalS;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vMundoS=(modelMatrix*vec4(transformed,1.)).xyz;vNormS=mat3(modelMatrix)*objectNormal;vLocalS=position;')
 shader.fragmentShader='varying vec3 vMundoS,vNormS,vLocalS;uniform float uDiaS,uNocheS,uFuegoS;\n'+shader.fragmentShader.replace('void main() {',cuerpo+'\nvoid main() {').replace('#include <color_fragment>',color).replace('#include <opaque_fragment>',luz)
}
const hace=(mas,cara=T.FrontSide)=>{const m=new T.MeshLambertMaterial({vertexColors:true,side:cara});m.onBeforeCompile=s=>{enSala(s);if(mas)deshace(s)};m.customProgramCacheKey=()=>'self'+(mas?'L':'')+cara;return m}
// `rico` para lo que no se mueve; `rica` se deshace en puntitos si queda pegada a la lente.
export const rico=hace(false,T.DoubleSide),rica=hace(true,T.DoubleSide)
rico.name='Self · sala';rica.name='Self · mano'
export const nueva=()=>hace(true,T.DoubleSide)
// El vidrio casi no está de frente y se dibuja solo por el canto y por el brillo, como el de verdad.
export const vitreo=(m,lleva,brillo=1)=>{m.onBeforeCompile=s=>{lleva?.(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{reflectedLight.directSpecular*=${brillo.toFixed(2)};outgoingLight-=reflectedLight.directSpecular*${(1/brillo-1).toFixed(2)};float filoV=1.-abs(dot(normalize(normal),normalize(vViewPosition)));filoV*=filoV;diffuseColor.a=min(.94,diffuseColor.a*(.42+filoV*4.4)+dot(reflectedLight.directSpecular,vec3(.5)));outgoingLight*=mix(vec3(1.),vec3(.50,.66,.68),smoothstep(.30,.95,filoV));}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'vitreo'+(lleva?'L':'')+brillo;return m}
export const cristal=vitreo(new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false,shininess:90,specular:'#cfe3ea'}),null,.25);cristal.name='Self · cristal'
export const encendido=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});encendido.name='Self · luz'

// ── Formas ──
const memo=new Map(),una=(k,f)=>{let g=memo.get(k);if(!g)memo.set(k,g=f());return g}
export const cubo=new T.BoxGeometry()
// Caja con el canto matado: coge la luz por el borde, que es lo que la separa de una caja de cartón.
export const cajaR=(w,h,d,r=.008)=>una(`r${w},${h},${d},${r}`,()=>{
 // Tres vértices por esquina, uno por cara: los chaflanes salen de unirlos y las normales hacen el resto.
 const M=[w/2,h/2,d/2],q=min(r,w/2,h/2,d/2),P=[],N=[],I=[],id=(k,eje)=>k*3+eje
 for(let k=0;k<8;k++)for(let e=0;e<3;e++){const s=[k&1?1:-1,k&2?1:-1,k&4?1:-1],v=s.map((x,j)=>x*(j===e?M[j]:M[j]-q)),t=[0,0,0];t[e]=s[e];P.push(...v);N.push(...t)}
 const tri=(a,b,c)=>{const p=[a,b,c].map(i=>P.slice(i*3,i*3+3)),u=p[1].map((x,j)=>x-p[0][j]),v=p[2].map((x,j)=>x-p[0][j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=p[0].map((x,j)=>x+p[1][j]+p[2][j]);n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0?I.push(a,c,b):I.push(a,b,c)},quad=(a,b,c,d)=>{tri(a,b,c);tri(b,d,c)}
 for(let e=0;e<3;e++){const A=1<<e,B=1<<(e+1)%3,C=1<<(e+2)%3;for(const s of [0,A])quad(id(s,e),id(s|B,e),id(s|C,e),id(s|B|C,e));for(const s of [0,B])for(const t of [0,C]){const a=s|t;quad(id(a,(e+1)%3),id(a|A,(e+1)%3),id(a,(e+2)%3),id(a|A,(e+2)%3))}}
 for(let k=0;k<8;k++)tri(id(k,0),id(k,1),id(k,2))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g})
export const torno=(perfil,seg=24,arco=PI*2,desde=0)=>una('t'+perfil+seg+arco+desde,()=>new T.LatheGeometry(perfil.map(q=>new T.Vector2(...q)),seg,desde,arco))
export const disco=(seg=24)=>una('d'+seg,()=>new T.CircleGeometry(1,seg).rotateX(-PI/2))
export const cil=(seg=16,a=1,b=1)=>una(`c${seg},${a},${b}`,()=>new T.CylinderGeometry(a,b,1,seg))
export const esfera=(a=14,b=10)=>una(`e${a},${b}`,()=>new T.SphereGeometry(1,a,b))
export const tuberia=(P,r,lados=8,tramos=0,cierra=false)=>new T.TubeGeometry(P.length===2?new T.LineCurve3(new T.Vector3(...P[0]),new T.Vector3(...P[1])):new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q)),cierra),tramos||(P.length===2?1:P.length*5),r,lados,cierra)
// Bola abollada: croquetas, hojas, patatas, tropezones. `f(x,y,z)` da cuánto se hunde o sobresale.
export const grumo=(k,detalle,f)=>una('g'+k,()=>{const g=fusiona(new T.IcosahedronGeometry(1,detalle)),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=f(x,y,z);p.setXYZ(i,x*r,y*r,z*r)}g.computeVertexNormals();return g})
export function fusiona(g){if(g.index)g=g.toNonIndexed();const p=g.attributes.position,m=new Map(),I=[],P=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();let j=m.get(k);if(j==null){m.set(k,j=P.length/3);P.push(p.getX(i),p.getY(i),p.getZ(i))}I.push(j)}const n=new T.BufferGeometry();n.setAttribute('position',new T.Float32BufferAttribute(P,3));n.setIndex(I);n.computeVertexNormals();return n}
// De planta rectangular con las esquinas redondas: bandejas y fuentes. `perfil`: [cuánto se mete hacia dentro, altura];
// un punto repetido hace arista viva. `tapa`: cierra el fondo del último anillo.
export const fuente=(w,d,r,perfil,{n=5,tapa=true,base=false}={})=>una(`f${w},${d},${r},${perfil},${n},${tapa},${base}`,()=>{
 const P=[],I=[],L=4*(n+1);for(const [m,y] of perfil){const W=w/2-m,D=d/2-m,q=max(.003,r-m);for(let c=0;c<4;c++)for(let i=0;i<=n;i++){const a=(c+i/n)*PI/2,sx=c===0||c===3?1:-1,sz=c<2?1:-1;P.push(sx*(W-q)+cos(a)*q,y,sz*(D-q)+sin(a)*q)}}
 for(let j=0;j<perfil.length-1;j++){if(perfil[j][0]===perfil[j+1][0]&&perfil[j][1]===perfil[j+1][1])continue;for(let i=0;i<L;i++){const a=j*L+i,b=j*L+(i+1)%L,c=a+L,e=b+L;I.push(a,c,b,b,c,e)}}
 const cierra=(j,arriba)=>{const c=P.length/3;P.push(0,perfil[j][1],0);for(let i=0;i<L;i++)arriba?I.push(j*L+(i+1)%L,j*L+i,c):I.push(j*L+i,j*L+(i+1)%L,c)};if(tapa)cierra(perfil.length-1,true);if(base)cierra(0,false)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g})
export const extruye=(P,alto,{canto=.004,curva=6}={})=>{const s=new T.Shape(P.map(q=>new T.Vector2(...q))),g=new T.ExtrudeGeometry(s,{depth:alto-2*canto,bevelEnabled:canto>0,bevelSize:canto,bevelThickness:canto,bevelSegments:2,curveSegments:curva});g.translate(0,0,canto);return g}

// ── El obrador ── Cada pieza: forma, color (o función del vértice), sitio, tamaño, giro (y, x, z) y brillo.
const c=new T.Color(),c2=new T.Color(),q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),s=new T.Vector3(),UP=new T.Vector3(0,1,0)
export function obrador(){
 let P=[],N=[],C=[],I=[],ini=[],ver=[];const base=new T.Matrix4(),giro=new T.Quaternion();let conBase=false
 const o={
  pon(g,k,x=0,y=0,z=0,w=1,h=1,d=1,ry=0,rx=0,rz=0,brillo=.1,tinta){
   q.setFromEuler(e.set(rx,ry,rz,'YXZ'));return o.mete(g,k,m.compose(a.set(x,y,z),q,s.set(w,h,d)),brillo,tinta)},
  mete(g,k,M,brillo=.1,tinta){
   const p=g.attributes.position,t=g.attributes.normal,K=k==null&&g.attributes.color,j=P.length/3;ini.push(I.length);ver.push(j);if(conBase)M=m.multiplyMatrices(base,M);nm.getNormalMatrix(M);if(k)c.set(k)
   for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);let f=1,bri=brillo;if(K){c2.setRGB(K.getX(i),K.getY(i),K.getZ(i));bri=K.getW(i)}else c2.copy(c);if(tinta){const r=tinta(a.x,a.y,a.z,c2);if(r!=null)f=r}a.applyMatrix4(M);n.fromBufferAttribute(t,i).applyMatrix3(nm).normalize();P.push(a.x,a.y,a.z);N.push(n.x,n.y,n.z);C.push(c2.r*f,c2.g*f,c2.b*f,bri)}
   const espejo=M.determinant()<0;if(g.index){const v=g.index.array;for(let i=0;i<v.length;i+=3)espejo?I.push(v[i]+j,v[i+2]+j,v[i+1]+j):I.push(v[i]+j,v[i+1]+j,v[i+2]+j)}else for(let i=0;i<p.count;i++)I.push(j+i);return o},
  // Todo lo que se ponga dentro de `f` va en unos ejes propios.
  en(x,y,z,ry,f,rx=0,rz=0,k=1){const era=base.clone(),tenia=conBase;q.setFromEuler(e.set(rx,ry,rz,'YXZ'));base.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(k,k,k)));conBase=true;f(o);base.copy(era);conBase=tenia;return o},
  caja:(k,x,y,z,w,h,d,brillo=.12,ry=0,rx=0,rz=0,tinta)=>o.pon(cubo,k,x,y,z,w,h,d,ry,rx,rz,brillo,tinta),
  redonda:(k,x,y,z,w,h,d,r=.008,brillo=.2,ry=0,rx=0,rz=0,tinta)=>o.pon(cajaR(w,h,d,r),k,x,y,z,1,1,1,ry,rx,rz,brillo,tinta),
  cil:(k,x,y,z,r,h,brillo=.2,seg=16,r2=r,tinta)=>o.pon(cil(seg,r2/r,1),k,x,y,z,r,h,r,0,0,0,brillo,tinta),
  bola:(k,x,y,z,rx,ry=rx,rz=rx,brillo=.2,giro=0,tinta,a=12,b=8)=>o.pon(esfera(a,b),k,x,y,z,rx,ry,rz,giro,0,0,brillo,tinta),
  barra(k,A,B,r=.013,brillo=.5,seg=8){a.fromArray(A);b.fromArray(B);const l=b.distanceTo(a);if(l<1e-5)return o;q.setFromUnitVectors(UP,b.sub(a).divideScalar(l));m.compose(n.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2),q,s.set(r,l,r));return o.mete(cil(seg),k,m,brillo)},
  tubo:(k,P,r=.012,brillo=.5,lados=8,tramos=0,tinta)=>o.pon(tuberia(P,r,lados,tramos),k,0,0,0,1,1,1,0,0,0,brillo,tinta),
  get piezas(){return ini.length},get triangulos(){return I.length/3},
  geometria(corte=false){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);if(corte)escalonar(g,ini);P=[];N=[];C=[];I=[];ini=[];ver=[];g.computeBoundingSphere();return g},
  malla(nombre,material=rica,{sombra=false,corte=false}={}){const x=new T.Mesh(o.geometria(corte),material);x.name=nombre;x.castShadow=sombra;x.receiveShadow=material===rico||material===rica;return x},
  // Lo mismo, repartido en varias mallas: `de(x,y,z,ancho,fondo)` dice a cuál va cada pieza. Así lo que queda a
  // la espalda no se dibuja, y lo menudo (granos, migas, cubiertos) se deja de dibujar en cuanto no se distingue.
  mallas(nombres,material,de,{margen=.4,menudo=5}={}){const L=nombres.map(()=>({P:[],N:[],C:[],I:[],ini:[]}));ini.forEach((i0,k)=>{const i1=ini[k+1]??I.length,v0=ver[k],v1=ver[k+1]??P.length/3,A=[1e9,1e9,1e9],B=[-1e9,-1e9,-1e9];for(let v=v0*3;v<v1*3;v++){const i=v%3;if(P[v]<A[i])A[i]=P[v];if(P[v]>B[i])B[i]=P[v]}
    const t=L[de((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,B[0]-A[0],B[2]-A[2])],d=t.P.length/3-v0;t.ini.push(t.I.length);for(let v=v0*3;v<v1*3;v++){t.P.push(P[v]);t.N.push(N[v])}for(let v=v0*4;v<v1*4;v++)t.C.push(C[v]);for(let i=i0;i<i1;i++)t.I.push(I[i]+d)})
   return L.map((t,i)=>{P=t.P;N=t.N;C=t.C;I=t.I;ini=t.ini;const m=o.malla(nombres[i],material,{corte:true});m.userData.margen=margen;m.userData.menudo=menudo;return m})}
 };return o}
const nm=new T.Matrix3()
// Sombreado de contacto por altura: oscurece lo que queda abajo o arrimado al centro.
export const deAltura=(y0,y1,de=.62,a=1)=>(x,y)=>mez(de,a,suave((y-y0)/(y1-y0)))

// ── Una ración: piezas rígidas y, si hace falta, un montón que crece, se hunde y se come. Un solo dibujo ──
export class Racion{
 constructor(nombre){this.ob=[];this.piezas=[];this.nombre=nombre;this.k=1;this.hoyos=[];this.malla=null}
 // Devuelve el índice. `p`: sitio {x,y,z,ry,rx,rz,e} · `ancla`: sigue la altura del montón en ese punto.
 pieza(g,k,p={},brillo=.2,tinta,ancla=false){this.piezas.push({g,k,brillo,tinta,p:{x:0,y:0,z:0,ry:0,rx:0,rz:0,e:1,ex:1,ey:1,ez:1,...p},ancla,vive:1});return this.piezas.length-1}
 // El montón: disco de `r` metros y `h` de alto cuando está entero; `forma(x,z)` lo abolla.
 monton(k,{r=.08,h=.05,brillo=.2,anillos=9,seg=30,forma=null,tinta=null,filo=1.7,base=.004}={}){
  const P=[],I=[],U=[];for(let i=0;i<=anillos;i++)for(let j=0;j<seg;j++){const u=i/anillos,a=j/seg*2*PI+(i%2)*PI/seg;U.push(u*cos(a),u*sin(a));P.push(0,0,0)}
  for(let i=0;i<anillos;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg;i%2?I.push(a,b,c,b,d,c):I.push(a,b,d,a,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.slice(),3));g.setIndex(I)
  this.m={U,r,h,forma,filo,base,tinta};this.pieza(g,k,{},brillo,null);return this}
 // Altura de la superficie, con los bocados ya quitados.
 alto(x,z){const m=this.m,k=this.k;if(!m||k<=0)return 0;const R=m.r*(k<1?.52+.48*sqrt(k):min(1.32,1+.16*(k-1))),d=hypot(x,z)/R,suelo=max(0,hypot(x,z)-.076)*.42;if(d>=1)return suelo
  let y=m.base+m.h*(k<1?k:1+.95*(k-1))*(1-d**m.filo);if(m.forma)y*=1+m.forma(x,z);for(const o of this.hoyos){const l=hypot(x-o.x,z-o.z)/o.r;if(l<1.6)y-=o.h*exp(-l*l*1.9)}return max(.0012+suelo,y)}
 monta(material=rica){const o=obrador();this.ini=[];let v=0;for(const q of this.piezas){this.ini.push(v);v+=q.g.attributes.position.count;o.mete(q.g,q.k,m.identity(),q.brillo,q.tinta)}
  this.malla=o.malla(this.nombre,material);this.malla.frustumCulled=false;this.pon(this.k);return this}
 pon(k=this.k){this.k=k;const g=this.malla.geometry,p=g.attributes.position,t=g.attributes.normal
  this.piezas.forEach((o,i)=>{const j=this.ini[i],P=o.g.attributes.position,N=o.g.attributes.normal
   if(i===0&&this.m){const {U,r}=this.m,R=r*(k<1?.52+.48*sqrt(max(0,k)):min(1.32,1+.16*(k-1))),h=.0035;for(let v=0;v<P.count;v++){const x=U[v*2]*R,z=U[v*2+1]*R,y=k>.01?this.alto(x*.999,z*.999):-.004;p.setXYZ(j+v,x,y,z);a.set(this.alto(x-h,z)-this.alto(x+h,z),2*h,this.alto(x,z-h)-this.alto(x,z+h)).normalize();t.setXYZ(j+v,a.x,a.y,a.z)}
    if(this.m.tinta){const C=g.attributes.color;for(let v=0;v<P.count;v++){c.set(o.k);const f=this.m.tinta(U[v*2]*R,p.getY(j+v),U[v*2+1]*R,c)??1;C.setXYZ(j+v,c.r*f,c.g*f,c.b*f)}C.needsUpdate=true}return}
   const q0=o.p;let y=q0.y,e0=q0.e*o.vive;if(o.ancla&&this.m){const l=hypot(q0.x,q0.z),R=this.m.r*(k<1?.52+.48*sqrt(max(0,k)):min(1.32,1+.16*(k-1)));if(l>R*.99||k<.05)e0=0;y+=this.alto(q0.x,q0.z)}if(q0.desde!=null&&k<q0.desde)e0=0
   q.setFromEuler(e.set(q0.rx,q0.ry,q0.rz,'YXZ'));m.compose(b.set(q0.x,y,q0.z),q,s.set(e0*q0.ex,e0*q0.ey,e0*q0.ez));nm.getNormalMatrix(m);const plano=e0<1e-4
   for(let v=0;v<P.count;v++){a.fromBufferAttribute(P,v).applyMatrix4(m);p.setXYZ(j+v,a.x,plano?-.02:a.y,a.z);if(!plano){n.fromBufferAttribute(N,v).applyMatrix3(nm).normalize();t.setXYZ(j+v,n.x,n.y,n.z)}}})
  p.needsUpdate=t.needsUpdate=true;return this}
 // Un bocado: hunde el montón y se lleva lo que había encima. Devuelve cuántas piezas iban en él.
 muerde(x,z,r=.03,h=.03){this.hoyos.push({x,z,r,h});let n=0;for(const o of this.piezas)if(o.ancla&&o.vive&&hypot(o.p.x-x,o.p.z-z)<r*1.05){o.vive=0;n++}this.pon();return n}
 // Dónde está más alto ahora mismo: ahí va el siguiente bocado.
 cima(){let y=-1,X=0,Z=0;const r=this.m?this.m.r*.8:.05;for(let i=0;i<40;i++){const l=r*sqrt((i+.5)/40),a=i*2.4,x=l*cos(a),z=l*sin(a),h=this.alto(x,z)+.006*z;if(h>y){y=h;X=x;Z=z}}return {x:X,z:Z,y}}
 entera(){this.hoyos.length=0;for(const o of this.piezas)o.vive=1;return this}
 suelta(){this.malla?.geometry.dispose();this.malla?.parent?.remove(this.malla)}
}
