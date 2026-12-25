// La casa del loco: el edificio de mahones a medio hacer de la foto 152. Por delante, yeso, celosía y grafiti bajo una
// losa fina que vuela; por detrás, todo hueco, con su verja, su cadena y su candado, y dentro lo que cada cual quiera ver.
import * as T from 'three'
import {HOJA,pintarLoco} from './loco-pintura.js'
import {acopio,azarDe,crearLuces} from './loco-obra.js'
import {trastear} from './loco-trastos.js'
import {crearSueltos} from './loco-sueltos.js'
const {PI,sin,cos,min,max,abs,floor,hypot,atan2}=Math
export const casa={x:110.65,z:184.56,a:-.118,techo:2.66,suelo:.03}
const CA=cos(casa.a),SA=sin(casa.a)
// En planta la casa tiene su propia cuadrícula: +z es el frente (la foto) y -z, la verja.
export const alMundo=(x,z)=>[casa.x+x*CA-z*SA,casa.z+x*SA+z*CA]
export const aCasa=(X,Z)=>{const u=X-casa.x,v=Z-casa.z;return [u*CA+v*SA,v*CA-u*SA]}
// Los pilares son las bisagras: la fachada se quiebra en cada uno, como en la foto.
export const PLANTA=[[-5.5,4.2],[-4.66,4.24],[-2.46,4.34],[-1.3,4.22],[1.62,3.62],[3.12,2.36],[5.42,-1.06],[5.72,-2.42],[5.5,-3.45],[2.3,-3.45],[-3.3,-3.45],[-5.5,-3.45]]
export const verja={x0:-3.17,x1:2.17,z:-3.45,alto:2.2,bisagras:[-1.9,.9],centro:-.5}
// El pino que nació dentro y se salió por el techo: el roto de la losa es suyo.
export const agujero={x:1.02,z:.38,a:.96,b:.92}
export const pino=[[1.33,0,1.10,.47],[1.39,.30,1.10,.415],[1.42,.75,1.09,.385],[1.44,1.2,1.08,.355],[1.474,1.8,1.07,.325],[1.49,2.4,.97,.305],[1.51,2.80,.90,.295]]
export const velador={x:-.47,z:.13},vela=[velador.x-.077,.455,velador.z-.028]
export const escalera={x0:-1.35,z0:2.02,z1:3.06,n:14,paso:.268,alza:.19}
const LOSA=[[-6.75,4.3],[-2.05,5.32],[1.86,4.0],[3.42,2.66],[5.80,-.94],[6.14,-2.5],[5.95,-4.75],[2.4,-5.06],[-3.9,-5.0],[-6.05,-4.15],[-6.7,-1.2]]
const TH=casa.techo,CANTO=.20,ALTA=TH+CANTO,GR=.2
const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]),entre=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],hacia=(a,b,d)=>entre(a,b,d/dist(a,b))
const suave=u=>(u=max(0,min(1,u)))*u*(3-2*u),ondas=(x,y,s=0)=>.5+.5*sin(x*1.7+y*.9+s)*sin(x*.63-y*2.1+s*1.7)
// Los muros de abajo, uno por uno: qué hay entre cada par de pilares.
const PANOS=[
 {i:0,q:'bloque',u0:0,banda:null},{i:1,q:'bloque',u0:.84},{i:2,q:'puerta'},{i:3,q:'celo',banda:[1.49,2.27]},{i:4,q:'flanco',banda:[1.49,2.12]},{i:5,q:'grafiti',banda:[1.49,2.27]},{i:6,q:'cabo'},{i:7,q:'cola'},
 {i:8,q:'gero',roto:[[.50,.55,1.05,1.12],[.58,.48,.95,1.22],[.72,.40,.88,1.34]]},{i:10,q:'gero'},{i:11,q:'gero',roto:[[4.55,1.15,5.25,1.85]]}
]
// ── Materiales ──
export const dentro={ojo:{value:.52},cielo:{value:new T.Color(1,1,1)},sol:{value:new T.Color(1,1,1)},rayo:{value:new T.Vector3(-.5,.75,-.45)},casaInv:{value:new T.Matrix4()},soplo:{value:0},grano:{value:0},vela:{value:0},velaEn:{value:new T.Vector3(3,.5,1)}}
const cabezaDentro=`
 uniform float ojo,soplo,grano,vela;uniform vec3 cielo,sol,rayo,velaEn;varying vec3 vCasa,vNorm,vLuz;
 float motaL(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float nubeL(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(motaL(i),motaL(i+vec2(1,0)),f.x),mix(motaL(i+vec2(0,1)),motaL(i+vec2(1,1)),f.x),f.y);}
 // El sol de verdad: entra por el roto de la losa y, de tarde, a rayas entre los barrotes.
 float solDentro(vec3 p,vec3 n){
  float cae=dot(n,rayo);if(cae<.01)return 0.;
  float r=0.,t=(${TH.toFixed(3)}-p.y)/max(rayo.y,.06);vec2 q=p.xz+rayo.xz*t-vec2(${agujero.x.toFixed(3)},${agujero.z.toFixed(3)});
  float a=atan(q.y,q.x),d=length(q/vec2(${agujero.a.toFixed(3)},${agujero.b.toFixed(3)}))*(1.+.13*sin(a*3.+.6)+.09*sin(a*7.+2.));
  r+=1.-smoothstep(.90,1.02+.04*t,d);
  // El tronco le hace sombra a lo que tiene detrás.
  vec2 u=normalize(rayo.xz),e2=vec2(1.47,1.02)-p.xz;float av=dot(e2,u),la=abs(e2.x*u.y-e2.y*u.x);r*=1.-step(.12,av)*step(av*rayo.y/max(length(rayo.xz),.01)+p.y,2.75)*(1.-smoothstep(.27,.33+av*.03,la));
  if(rayo.z<-.05){float s=(${verja.z.toFixed(3)}-p.z)/rayo.z;vec3 w=p+rayo*s;float v=(-5.03-p.z)/rayo.z,y=p.y+rayo.y*v;
   float b=smoothstep(${(verja.x0-.03).toFixed(3)},${(verja.x0+.03).toFixed(3)},w.x)*(1.-smoothstep(${(verja.x1-.03).toFixed(3)},${(verja.x1+.03).toFixed(3)},w.x))*(1.-smoothstep(2.60,2.68,y))*step(0.,s)*step(0.,w.y);
   float e=.003+.0065*s,k=abs(fract((w.x+1.9)/.1122)-.5)*.1122;b*=1.-.92*(1.-smoothstep(.0085-e*.4,.0085+e,k))*min(1.,.012/e);
   for(int i=0;i<3;i++){float h=i==0?.10:i==1?1.02:2.18;b*=1.-(1.-smoothstep(.02,.02+e*1.6,abs(w.y-h)));}
   for(int i=0;i<4;i++){float h=i==0?-1.9:i==1?-.53:i==2?-.47:.9;b*=1.-(1.-smoothstep(.026,.026+e*1.6,abs(w.x-h)));}
   r+=b;}
  if(r<.003)return 0.;
  vec2 m=(p+rayo*((7.-p.y)/max(rayo.y,.06))).xz;return cae*r*smoothstep(.30,.62,nubeL(m*.9+soplo)*.65+nubeL(m*2.3-soplo*1.6)*.35);
 }
`
function material(op,mas){
 const m=new T.MeshBasicMaterial(op)
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,dentro,mas||{})
  s.vertexShader='attribute vec3 luz;uniform mat4 casaInv;varying vec3 vCasa,vNorm,vLuz;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvec4 enC=casaInv*modelMatrix*vec4(transformed,1.);vCasa=enC.xyz;vNorm=normalize((casaInv*modelMatrix*vec4(normal,0.)).xyz);vLuz=luz;')
  s.fragmentShader=cabezaDentro+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
   {vec3 L=vLuz*cielo+sol*solDentro(vCasa,normalize(vNorm));
   if(vela>.001){vec3 d=velaEn-vCasa;float l=dot(d,d)+.02;L+=vec3(1.,.52,.20)*vela*(.25+.75*max(0.,dot(normalize(vNorm),d/sqrt(l))))*.42/l;}
   diffuseColor.rgb*=L*ojo;
   // Con los ojos llenos de sol, lo oscuro hierve de motitas.
   if(grano>.001)diffuseColor.rgb+=(motaL(gl_FragCoord.xy*.37+fract(soplo*91.))-.5)*grano*vec3(.030,.034,.044);
   diffuseColor.rgb=max(diffuseColor.rgb,vec3(0.));diffuseColor.rgb=diffuseColor.rgb/(1.+max(vec3(0.),diffuseColor.rgb-.72)*.62);}`)
 }
 return m
}
let enUso=null
export const materiales=()=>enUso
export function crearCasaLoco(scene){
 const map=pintarLoco(),grupo=new T.Group();grupo.name='La casa del loco';grupo.position.set(casa.x,0,casa.z);grupo.rotation.y=-casa.a;grupo.updateMatrixWorld();grupo.matrixAutoUpdate=false
 dentro.casaInv.value.copy(grupo.matrixWorld).invert()
 const filtro=s=>scene.userData.filtroSol?.(s)
 const fuera=new T.MeshLambertMaterial({map,vertexColors:true});fuera.onBeforeCompile=filtro;fuera.name='Obra vista'
 const calco=new T.MeshLambertMaterial({map,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});calco.onBeforeCompile=filtro;calco.name='Pintadas'
 const oscuro=material({map,vertexColors:true});oscuro.name='Lo de dentro'
 const tiza=material({map,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});tiza.name='Lo escrito dentro'
 enUso={map,fuera,calco,oscuro,tiza,material}
 const walls=[],az=azarDe(733),r=(a,b)=>a+(b-a)*az()
 const E=acopio({semilla:11}),K=acopio({semilla:12})
 // ── Por dónde entra la claridad ──
 const luces=crearLuces(),v=verja
 luces.ventana([[v.x0,.05,v.z],[v.x0,TH-.02,v.z],[v.x1,TH-.02,v.z],[v.x1,.05,v.z]],[1.02,.95,.80],1.06)
 const dentroDe=(i,s,y,f=GR)=>{const a=PLANTA[i],b=PLANTA[(i+1)%PLANTA.length],L=dist(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return [a[0]+dx*s+dz*f,y,a[1]+dz*s-dx*f]}
 const bandas=PANOS.filter(p=>p.banda).map(p=>{const L=dist(PLANTA[p.i],PLANTA[p.i+1]);return {p,L,x0:.15,x1:L-.15,y0:p.banda[0],y1:p.banda[1]}})
 for(const b of bandas)luces.ventana([dentroDe(b.p.i,b.x0,b.y0),dentroDe(b.p.i,b.x1,b.y0),dentroDe(b.p.i,b.x1,b.y1),dentroDe(b.p.i,b.x0,b.y1)],[.80,.98,.66],.60)
 for(const p of PANOS)for(const [x0,y0,x1,y1] of (p.roto||[]).slice(0,1))luces.ventana([dentroDe(p.i,x0,y0),dentroDe(p.i,x1,y0),dentroDe(p.i,x1,y1),dentroDe(p.i,x0,y1)],[.9,1,.8],1.1)
 luces.ventana([[agujero.x-.8,TH,agujero.z-.8],[agujero.x-.8,TH,agujero.z+.6],[agujero.x+.6,TH,agujero.z+.6],[agujero.x+.6,TH,agujero.z-.8]],[.80,1.0,1.06],1.15)
 // El rebote del sol en el cascote, que pinta de miel lo que tiene cerca.
 const rebote=(p,n)=>{const d=[2.2-p[0],.1-p[1],1.7-p[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]+.35,m=max(0,(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/Math.sqrt(l))*.5+.10;return .21*m/l}
 // Los rincones se guardan lo oscuro.
 const rincon=p=>{let o=1;o*=1-.42*Math.exp(-max(0,p[1]-.03)/.22);o*=1-.5*Math.exp(-max(0,TH-p[1])/.24);return o}
 const luzEn=(p,n)=>{const l=luces.en(p,n,[.0085,.0095,.0115]),b=rebote(p,n),o=rincon([p[0],n[1]>.8?1.3:p[1],p[2]]);return [(l[0]+b*1.1)*o,(l[1]+b*.86)*o,(l[2]+b*.52)*o]}
 const D=acopio({luz:luzEn,semilla:21}),Q=acopio({luz:luzEn,semilla:22})
 // ── Los muros de abajo ──
 const vuela=[1.2,1.15,.95,.6,.36,.32,.36,.5,1.55,1.55,1.2]
 for(const [n,p] of PANOS.entries()){
  const A=PLANTA[p.i],B=PLANTA[(p.i+1)%PLANTA.length],L=dist(A,B),q=HOJA[p.q],a=hacia(A,B,.03),b=hacia(B,A,.03),l=L-.06,o=vuela[n],huecos=[]
  const tinte=(x,y)=>{const k=1-(.30+.32*min(1,o))*Math.exp(-(TH-y)/(.16+.62*o)),s=1-.34*Math.exp(-y/.13),w=.93+.12*ondas(x+p.i*3,y,p.i);return [k*s*w,k*s*w*(1-.012*o),k*s*w*(1-.03*o)]}
  const bruto=(x,y)=>{const w=.72+.30*ondas(x*1.3+p.i,y*1.4,2+p.i);return [w,w*.97,w*.92]}
  if(p.banda)huecos.push({x0:.15,x1:l-.15,y0:p.banda[0],y1:p.banda[1]})
  if(p.roto)for(const [x0,y0,x1,y1] of p.roto)huecos.push({x0:x0-.03,x1:x1-.03,y0,y1})
  E.pieza();E.muro({a,b,y1:TH,q,u0:(p.u0||0)+.03,huecos,grosor:GR,tinte,paso:.62,filas:.46,canto:p.q==='gero'?HOJA.gero:HOJA.horm,cantoTinte:.62})
  // La misma pared por dentro: ladrillo en bruto, sin enyesar.
  const n2=[-(b[1]-a[1])/l,(b[0]-a[0])/l],ai=[b[0]-n2[0]*GR,b[1]-n2[1]*GR],bi=[a[0]-n2[0]*GR,a[1]-n2[1]*GR]
  D.pieza();D.muro({a:ai,b:bi,y1:TH,q:HOJA.gero,u0:p.i*.83,huecos:huecos.map(h=>({x0:l-h.x1,x1:l-h.x0,y0:h.y0,y1:h.y1})),tinte:bruto,paso:.34,filas:.34})
  if(p.banda)celosia(p,L)
 }
 // La celosía: piezas de barro en cuadrícula con su aspa. Se ve el pinar desde dentro y lo oscuro desde fuera.
 function celosia(p,L){
  const q=HOJA.barro,x0=.18,x1=L-.18,[y0,y1]=p.banda,nx=Math.round((x1-x0)/(p.i===4?.128:.188)),ny=p.i===4?5:4,dx=(x1-x0)/nx,dy=(y1-y0)/ny,e=.0125
  const en=(s,y,f)=>dentroDe(p.i,s,y,-f),dir=[PLANTA[p.i+1][0]-PLANTA[p.i][0],PLANTA[p.i+1][1]-PLANTA[p.i][1]].map(e=>e/L),n=[-dir[1],0,dir[0]]
  for(const [o,s,f0,f1,k] of [[E,1,-.03,-.13,1],[D,-1,-.17,-.10,.8]]){
   o.pieza();const barra=(xa,ya,xb,yb,g,c)=>{const l=hypot(xb-xa,yb-ya),ux=(xb-xa)/l,uy=(yb-ya)/l,px=-uy*g,py=ux*g,F=(t,w,f)=>en(xa+ux*l*t+px*w,ya+uy*l*t+py*w,f),t=o.trapo(q,l,g*2),c2=c.map(e=>e*.55)
    const cara=(P,uv,col)=>s>0?o.cara(P,uv,col):o.cara([P[1],P[0],P[3],P[2]],[uv[1],uv[0],uv[3],uv[2]],col)
    cara([F(0,-1,f0),F(1,-1,f0),F(1,1,f0),F(0,1,f0)],[t(0,g*2),t(l,g*2),t(l,0),t(0,0)],c)
    cara([F(0,1,f0),F(1,1,f0),F(1,1,f1),F(0,1,f1)],[t(0,g*2),t(l,g*2),t(l,0),t(0,0)],c2.map(e=>e*1.25));cara([F(0,-1,f1),F(1,-1,f1),F(1,-1,f0),F(0,-1,f0)],[t(0,g*2),t(l,g*2),t(l,0),t(0,0)],c2.map(e=>e*.8))}
   const tono=()=>{const w=k*r(.78,1.12);return [w,w*r(.93,1),w*r(.88,1)]}
   for(let j=0;j<=ny;j++)barra(x0,y0+j*dy,x1,y0+j*dy,j%ny?e:.02,tono());for(let i=0;i<=nx;i++)barra(x0+i*dx,y0,x0+i*dx,y1,e,tono())
   // Un par de piezas rotas, por donde alguna vez se ha metido un brazo.
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if((i*7+j*13+p.i)%23===5)continue;const u=(i+j)%2;barra(x0+i*dx+e,y0+(j+(u?1:0))*dy+(u?-e:e),x0+(i+1)*dx-e,y0+(j+(u?0:1))*dy+(u?e:-e),.009,tono())}
  }
 }
 // ── Los pilares, por dentro y por fuera ──
 PLANTA.forEach((q,i)=>{
  const a=PLANTA[(i+11)%12],b=PLANTA[(i+1)%12],n1=[-(q[1]-a[1])/dist(a,q),(q[0]-a[0])/dist(a,q)],n2=[-(b[1]-q[1])/dist(q,b),(b[0]-q[0])/dist(q,b)],n=[n1[0]+n2[0],n1[1]+n2[1]],l=hypot(...n)
  // En las esquinas de verdad el pilar va a escuadra con la pared; en los quiebros, a medias entre las dos.
  const recto=n1[0]*n2[0]+n1[1]*n2[1]<.4,g=recto?atan2(...n2):atan2(n[0]/l,n[1]/l),cx=recto?q[0]-(n1[0]+n2[0])*.105:q[0]-n[0]/l*.085,cz=recto?q[1]-(n1[1]+n2[1])*.105:q[1]-n[1]/l*.085,blanco=i>=2&&i<=8,hueco=i===9||i===10;E.pieza()
  const c=(p)=>{const k=(1-.42*Math.exp(-(TH-p[1])/.5))*(1-.3*Math.exp(-p[1]/.15));return blanco?[1.42*k,1.40*k,1.33*k]:[k,k*.985,k*.95]}
  E.en(cx,0,cz,g,()=>{const w=.27,h=TH/4;for(let k=0;k<4;k++){E.plano([-w/2,k*h,w/2],[w,0,0],[0,h,0],HOJA.horm,c);E.plano([w/2,k*h,w/2],[0,0,-w],[0,h,0],HOJA.horm,p=>c(p).map(e=>e*.93));E.plano([-w/2,k*h,-w/2],[0,0,w],[0,h,0],HOJA.horm,p=>c(p).map(e=>e*.9));if(hueco)E.plano([w/2,k*h,-w/2],[-w,0,0],[0,h,0],HOJA.horm,p=>c(p).map(e=>e*.5))}
   E.caja(0,.06,.01,.33,.12,.33,HOJA.horm,.8,{sin:'yz'})})
  D.pieza();D.en(cx-(recto?(n1[0]+n2[0])*.035:0),0,cz-(recto?(n1[1]+n2[1])*.035:0),g+PI,()=>{const w=recto?.255:.31,h=TH/6;for(let k=0;k<6;k++){D.plano([-w/2,k*h,w/2],[w,0,0],[0,h,0],HOJA.horm,.9);D.plano([w/2,k*h,w/2],[0,0,-w*.42],[0,h,0],HOJA.horm,.8);D.plano([-w/2,k*h,w*.08],[0,0,w*.42],[0,h,0],HOJA.horm,.8)}})
 })
 // ── La losa: fina, gris y comida por los bordes ──
 {const N=[];for(let i=0;i<LOSA.length;i++){const a=LOSA[i],b=LOSA[(i+1)%LOSA.length],L=dist(a,b),n=max(2,Math.round(L/.3)),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L
   for(let k=0;k<n;k++){const p=entre(a,b,k/n),m=k?r(-.012,.012):0,mella=k&&az()<.16?r(.04,.10):0;N.push({p,nx,nz,s:k*L/n,L,d:[m-mella*.2,m-mella,m-mella*.75-.012],y:[ALTA-(mella?.02:0)+r(-.006,.006),TH+CANTO*.45,TH-r(0,.012)],i,k,n,mella})}}
  E.pieza();const P=(o,j)=>{const ant=N[(N.indexOf(o)-1+N.length)%N.length],f=o.k===0?{nx:(o.nx+ant.nx),nz:(o.nz+ant.nz)}:o,l=o.k===0?max(1,(1+o.nx*ant.nx+o.nz*ant.nz)):1;return [o.p[0]+f.nx/l*o.d[j],o.y[j],o.p[1]+f.nz/l*o.d[j]]}
  N.forEach((o,i)=>{const e=N[(i+1)%N.length],w=dist(o.p,e.p),k=.90+.2*ondas(o.p[0]*1.9,o.p[1]*1.9,4),pal=az()<.22?1.32:1,t=E.trapo(HOJA.horm,w,CANTO)
   E.cara([P(o,2),P(e,2),P(e,1),P(o,1)],[t(0,CANTO),t(w,CANTO),t(w,CANTO*.5),t(0,CANTO*.5)],[.60*k,.60*k,.80*k*(o.mella?1.3:1),.80*k*(o.mella?1.3:1)].map(c=>[c,c*.97,c*.92]))
   E.cara([P(o,1),P(e,1),P(e,0),P(o,0)],[t(0,CANTO*.5),t(w,CANTO*.5),t(w,0),t(0,0)],[.80*k*pal,.80*k*pal,1.06*k*pal,1.06*k*pal].map(c=>[c,c*.99,c*.95]))
   // Las lágrimas de cal y los hierros que asoman donde ha saltado el canto.
   if(o.mella&&az()<.62){E.pieza();const x=(o.p[0]+e.p[0])/2,z=(o.p[1]+e.p[1])/2;E.tubo([[x-o.nx*.06,TH+.05,z-o.nz*.06],[x+o.nx*.03,TH+.045,z+o.nz*.03],[x+o.nx*.09,TH-.02,z+o.nz*.09]],.0065,HOJA.oxido,[1.1,.8,.6],{lados:4,tapas:false})}})
  // Por debajo se ve el encofrado: una tabla por tramo, del canto hacia dentro. En las esquinas va al bies: o llega más lejos o queda una raja negra encima del muro. Por arriba, un abanico y ya está.
  const cen=[-.2,.1],mete=(p,d)=>{const l=hypot(cen[0]-p[0],cen[1]-p[2]);return [p[0]+(cen[0]-p[0])*d/l,p[1],p[2]+(cen[1]-p[2])*d/l]}
  N.forEach((o,i)=>{const e=N[(i+1)%N.length],w=dist(o.p,e.p),a=P(o,2),b=P(e,2);a[1]=b[1]=TH-.004;const hondo=q=>{const l=hypot(cen[0]-q[0],cen[1]-q[2])||1;return 1.75/max(.45,-((cen[0]-q[0])*o.nx+(cen[1]-q[2])*o.nz)/l)},c=mete(a,hondo(a)),d=mete(b,hondo(b)),t=E.trapo(HOJA.horm,w,1.75),k=r(.36,.47);if(i%6===0)E.pieza()
   E.cara([b,a,c,d],[t(w,0),t(0,0),t(0,1.75),t(w,1.75)],[k*1.2,k*1.2,k*.5,k*.5].map(c=>[c*.94,c*.97,c]))})
  E.pieza();N.forEach((o,i)=>{const a=P(o,0),b=P(N[(i+1)%N.length],0),t=E.trapo(HOJA.horm,.4,2.4),c=mete(a,1.6),d=mete(b,1.6),m=[cen[0],ALTA,cen[1]];a[1]=b[1]=c[1]=d[1]=ALTA;E.cara([a,b,d,c],[t(0,0),t(.3,0),t(.3,1.6),t(0,1.6)],[.86,.85,.80]);E.cara([c,d,m,m],[t(0,0),t(.3,0),t(.15,2.4),t(.15,2.4)],[.78,.77,.72])})
 }
 // ── El piso de arriba, a cielo abierto ──
 // Un remate roto: baja a mordiscos de medio ladrillo.
 const roto=(L,h,mordida=.0,suelta=.3)=>{const S=[];let x=0,b=0;while(x<L){const w=.128*Math.ceil(r(1,4)),k=az()<suelta?Math.ceil(r(0,3)):0;b=k*.0557;S.push([x,h(x/L)-b-(az()<mordida?.0557*Math.ceil(r(1,5)):0)]);x+=w}return S}
 const arriba=(i,op)=>{const A=PLANTA[i],B=PLANTA[(i+1)%PLANTA.length],a=hacia(A,B,.1),b=hacia(B,A,.1),L=dist(a,b),k=op.k||1,s=i*1.37
  E.pieza();E.muro({a,b,y0:ALTA,q:HOJA[op.q||'mahon'],u0:s%2.5,alto:roto(L,x=>ALTA+op.h(x),op.mordida??.03,op.suelta??.10),huecos:op.huecos||[],grosor:.14,paso:.8,filas:.7,cantoTinte:.78,
   tinte:(x,y)=>{const w=k*(.86+.34*ondas(x*.9+s,y*.8,s)),b=1-.38*Math.exp(-(y-ALTA)/.12);return [w*b*1.04,w*b*.97,w*b*.90]},dorso:(x,y)=>{const w=k*(.62+.3*ondas(x+s,y,1+s));return [w,w*.93,w*.86]}})
  return {a,b,L}}
 arriba(0,{h:()=>2.42});arriba(1,{h:x=>2.46+.05*x,huecos:[{x0:.52,x1:1.66,y0:ALTA+.02,y1:ALTA+2.0}]})
 arriba(2,{h:()=>2.40,k:1.12,huecos:[{x0:.16,x1:.60,y0:ALTA+1.44,y1:ALTA+2.0}]})
 arriba(3,{h:x=>2.52-.03*x,k:1.02,huecos:[{x0:.42,x1:1.36,y0:ALTA+1.50,y1:ALTA+2.14}]})
 arriba(4,{h:x=>x<.36?1.72:2.30,k:.98,mordida:.12,suelta:.3});arriba(5,{h:x=>1.92+.04*x,k:.92,q:'mahon2'});arriba(6,{h:()=>2.06,q:'mahon2',huecos:[{x0:.36,x1:.86,y0:ALTA+.95,y1:ALTA+1.45}]});arriba(7,{h:()=>2.02,q:'mahon2'})
 arriba(8,{h:()=>1.96,q:'mahon2',k:.95,huecos:[{x0:1.05,x1:1.75,y0:ALTA+.86,y1:ALTA+1.46}]})
 arriba(9,{h:x=>x<.12?1.62:x<.3?1.1:x<.62?.62+.2*sin(x*20):x<.86?.95:1.4,q:'mahon2',k:.9,mordida:.5,suelta:.4});arriba(10,{h:x=>1.62+.35*x,k:.96,mordida:.3,suelta:.4});arriba(11,{h:x=>x<.45?1.86:x<.6?1.2:2.2,k:1,mordida:.25,suelta:.35,huecos:[{x0:5.1,x1:6.0,y0:ALTA+1.0,y1:ALTA+1.75}]})
 // El tabique que se adivina por el hueco grande, con su garabato negro.
 E.pieza();E.muro({a:[-5.3,3.36],b:[-1.5,3.40],y0:ALTA,q:HOJA.mahon2,u0:.7,alto:roto(3.8,x=>ALTA+1.50+.10*x),grosor:.14,paso:.9,tinte:(x,y)=>.62+.2*ondas(x,y,3),dorso:()=>.6})
 // Cierre del cuarto cubierto: la única habitación con techo de toda la planta.
 E.pieza();E.muro({a:[2.75,-3.3],b:[2.95,-.5],y0:ALTA,q:HOJA.mahon2,u0:.3,alto:roto(2.8,()=>ALTA+2.0),grosor:.14,paso:1,tinte:(x,y)=>.7+.2*ondas(x,y,6),dorso:()=>.4});E.muro({a:[2.95,-.5],b:[4.95,-.45],y0:ALTA,q:HOJA.mahon2,alto:roto(2,()=>ALTA+1.98),grosor:.14,paso:1,tinte:()=>.7,dorso:()=>.4})
 // Pilares de arriba, más altos que la pared, con las esperas al aire.
 const PIL=[2.44,2.62,2.55,2.78,2.80,2.44,2.02,2.06,2.0,1.72,1.5,2.1]
 PLANTA.forEach((q,i)=>{const b=PLANTA[(i+1)%12],a=PLANTA[(i+11)%12],n1=[-(q[1]-a[1])/dist(a,q),(q[0]-a[0])/dist(a,q)],n2=[-(b[1]-q[1])/dist(q,b),(b[0]-q[0])/dist(q,b)],n=[n1[0]+n2[0],n1[1]+n2[1]],l=hypot(...n),recto=n1[0]*n2[0]+n1[1]*n2[1]<.4,g=recto?atan2(...n2):atan2(n[0]/l,n[1]/l),h=PIL[i],cx=recto?q[0]-(n1[0]+n2[0])*.085:q[0]-n[0]/l*.06,cz=recto?q[1]-(n1[1]+n2[1])*.085:q[1]-n[1]/l*.06
  E.pieza();E.en(cx,ALTA,cz,g,()=>{const w=.235;for(let k=0;k<2;k++){const y=k*h/2,t=h/2,c=p=>{const e=1.05*(1-.3*Math.exp(-p[1]/.1));return [e,e*.99,e*.95]};E.plano([-w/2,y,w/2],[w,0,0],[0,t,0],HOJA.horm,c);E.plano([w/2,y,w/2],[0,0,-w],[0,t,0],HOJA.horm,c);E.plano([-w/2,y,-w/2],[0,0,w],[0,t,0],HOJA.horm,c);E.plano([w/2,y,-w/2],[-w,0,0],[0,t,0],HOJA.horm,c)}E.plano([-w/2,h,w/2],[w,0,0],[0,0,-w],HOJA.horm,1.1)
   if(i===6||i===8)return
   for(const [x,z] of [[-.08,.08],[.08,.08],[.08,-.08],[-.08,-.08]]){E.pieza();const e=r(.22,.62),d=r(-.10,.10),f=r(-.10,.10),dob=az()<.3;E.tubo([[x,h-.02,z],[x+d*.2,h+e*.4,z+f*.2],[x+d,h+e*.8,z+f],...(dob?[[x+d*1.6+.05,h+e*.88,z+f*1.5],[x+d*1.8+.10,h+e*.72,z+f*1.7]]:[[x+d*1.3,h+e,z+f*1.3]])],.0085,HOJA.oxido,[1.05,.78,.6],{lados:4})}})})
 // El trozo de cubierta: una losa finísima que cae hacia la malla, como en la esquina de la foto.
 {const q=[[2.35,2.62,-4.3],[2.35,2.62,-.15],[6.75,2.02,-.05],[6.95,2.0,-4.15]].map(([x,y,z])=>[x,ALTA+y,z]),g=.115,baja=q.map(([x,y,z])=>[x,y-g,z]);const m=(P,c,n=3)=>{const [a,b,,d]=P;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const f=(s,t)=>[0,1,2].map(k=>(P[0][k]*(1-s)+P[1][k]*s)*(1-t)+(P[3][k]*(1-s)+P[2][k]*s)*t),t=E.trapo(HOJA.horm,1.4,1.4);E.cara([f(i/n,j/n),f((i+1)/n,j/n),f((i+1)/n,(j+1)/n),f(i/n,(j+1)/n)],[t(0,1.4),t(1.4,1.4),t(1.4,0),t(0,0)],c)}}
  E.pieza();m([q[0],q[1],q[2],q[3]],[1.05,1.03,.98]);m([baja[0],baja[3],baja[2],baja[1]],[.40,.41,.42]);for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],a2=baja[i],b2=baja[(i+1)%4],n=5;for(let k=0;k<n;k++){const f=(p,s,t)=>[0,1,2].map(j=>p[j]+(s[j]-p[j])*t),t=E.trapo(HOJA.horm,.8,g),e=r(-.012,.012);E.cara([f(a2,b2,k/n),f(a2,b2,(k+1)/n),f(a,b,(k+1)/n),f(a,b,k/n)],[t(0,g),t(.8,g),t(.8,0),t(0,0)],[.80+e,.80,1.02,1.02].map(c=>[c,c*.99,c*.95]))}}}
 const {alto,mallaVerde}=trastear({E,K,D,Q,HOJA,casa,verja,agujero,escalera,pino,velador,PLANTA,LOSA,TH,ALTA,GR,dist,hacia,entre,ondas,r,az,dentroDe})
 // ── Reunirlo todo ──
 const obra=E.malla(fuera,'La casa del loco · por fuera',{sombra:true}),pinta=K.malla(calco,'La casa del loco · pintadas',{}),hondo=D.malla(oscuro,'La casa del loco · por dentro',{recibe:false}),escrito=Q.malla(tiza,'La casa del loco · lo escrito',{recibe:false})
 pinta.renderOrder=1;escrito.renderOrder=1
 // De lejos, lo de dentro es una boca negra y ya está.
 const boca=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(PLANTA.map(([x,z])=>new T.Vector2(x*.95,z*.95))),{depth:TH-.06,bevelEnabled:false}).rotateX(PI/2),new T.MeshBasicMaterial({color:0x0c0b09,side:T.DoubleSide}));boca.position.set(0,TH-.03,0);boca.name='La casa del loco · la boca';boca.matrixAutoUpdate=false;boca.updateMatrix();boca.visible=false
 grupo.add(obra,pinta,hondo,escrito,boca);scene.add(grupo)
 // ── Lo macizo ──
 const pared=(a,b,g=.62,h=ALTA)=>{const L=dist(a,b),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L],m=[(a[0]+b[0])/2-n[0]*(g/2-.03),(a[1]+b[1])/2-n[1]*(g/2-.03)],[X,Z]=alMundo(...m);walls.push([X,Z,L+.12,g,atan2(b[1]-a[1],b[0]-a[0])+casa.a,h])}
 for(let i=0;i<PLANTA.length;i++)pared(PLANTA[i],PLANTA[(i+1)%PLANTA.length])
 for(const [x,z,w,d] of [[-1.7,.1,7,6.4],[2.6,-1,3.4,4.4]]){const [X,Z]=alMundo(x,z);walls.push([X,Z,w,d,casa.a,ALTA])}
 const rayo=new T.Vector3(),C=new T.Color(),alcoba={vela:{value:0},velaEn:{value:new T.Vector3(4.55,ALTA+.55,-1.6)}}
 let sol=null,hemi=null
 const api=scene.userData.loco={grupo,map,fuera,calco,oscuro,tiza,material,dentro,obra,hondo,escrito,luzEn,filtro,acopio,HOJA,
  // Que un trasto que se mueve lleve la luz de donde está.
  alumbra(m){const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,l=g.attributes.luz;m.updateMatrixWorld();const M=new T.Matrix4().multiplyMatrices(dentro.casaInv.value,m.matrixWorld),a=new T.Vector3(),b=new T.Vector3();for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(M);b.fromBufferAttribute(n,i).transformDirection(M);const q=luzEn([a.x,a.y,a.z],[b.x,b.y,b.z]);l.setXYZ(i,...q)}l.needsUpdate=true}}
 api.suelo=alto;api.verja=verja
 // Por dónde entra el día, visto desde dentro: lo que deslumbra cuando los ojos se han hecho a lo oscuro.
 api.huecos=[...bandas.map(b=>[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]].map(([s,y])=>dentroDe(b.p.i,s,y,.015))),[[-.95,-.95],[.95,-.95],[.95,.95],[-.95,.95]].map(([a,b])=>[agujero.x+a,ALTA+.03,agujero.z+b])]
 // Lo mismo que `alumbra`, a ojo y al vuelo, para lo que está rodando ahora mismo.
 const EJES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],nn=new T.Vector3()
 api.alumbraYa=m=>{const p=m.position,L=EJES.map(n=>luzEn([p.x,p.y+.02,p.z],n)),n=m.geometry.attributes.normal,l=m.geometry.attributes.luz;for(let i=0;i<n.count;i++){nn.fromBufferAttribute(n,i).applyQuaternion(m.quaternion);const x=nn.x*nn.x,y=nn.y*nn.y,z=nn.z*nn.z,a=L[nn.x>0?0:1],b=L[nn.y>0?2:3],c=L[nn.z>0?4:5];l.setXYZ(i,a[0]*x+b[0]*y+c[0]*z,a[1]*x+b[1]*y+c[1]*z,a[2]*x+b[2]*y+c[2]*z)}l.needsUpdate=true}
 // El cuarto con techo de arriba: de día, un agujero negro; de noche hay quien jura que ha visto luz.
 {const o=acopio({luz:()=>[.030,.031,.036],semilla:71}),x0=3.02,x1=5.40,z0=-3.24,z1=-.56,y=ALTA+.02,h=1.93,t=()=>[.95,.9,.85];o.muro({a:[x0,z0],b:[x0,z1],y0:y,y1:y+h+.5,q:HOJA.gero,tinte:t,paso:.5,filas:.5});o.muro({a:[x0,z1],b:[4.95,z1],y0:y,y1:y+h+.3,q:HOJA.gero,tinte:t,paso:.5,filas:.5});o.muro({a:[4.95,z1],b:[5.52,-2.4],y0:y,y1:y+h,q:HOJA.gero,tinte:t,paso:.5,filas:.5,huecos:[]});o.plano([x0,y,z1],[x1-x0,0,0],[0,0,z0-z1],HOJA.suelo,1,{nx:4,ny:4});o.plano([2.8,ALTA+2.40,-3.35],[2.75,-.375,0],[0,0,2.95],HOJA.horm,1.1,{nx:6,ny:6})
  // Las paredes salen con la cara hacia fuera: aquí hace falta la de dentro.
  const m=o.malla(material({map,vertexColors:true,side:T.DoubleSide},alcoba),'El cuarto de arriba',{escala:false,recibe:false});m.userData.alfombra=true;grupo.add(m);api.cuarto=m;api.alcoba=alcoba}
 scene.add(mallaVerde)
 const S=api.sueltos=crearSueltos({grupo,fuera,oscuro,material,dentro,alumbra:api.alumbra,alto,verja,agujero,TH,ALTA})
 S.pon(S.silla,.42,alto(.42,2.78),2.78,.08);S.pon(S.carrito,2.62,alto(2.62,-.35),-.35,2.5,0,.03);S.pon(S.chubasquero,-2.92,0,.08,PI)
 for(const m of [...S.hojas,S.cartel.m,S.cadena.c,S.candado,S.silla,S.carrito,S.chubasquero,S.pelota,S.lata,S.piedra,S.canica,S.rayo,S.charco])m.userData.alfombra=true
 // Lo que se mueve no tiene caja fija, y detalle.js no lo recorta: se hace aquí, y como allí, por capas. `visible` es del juego.
 const verjas=[...S.hojas,S.cartel.m],menudo=[S.chubasquero,S.pelota,S.lata,S.piedra,S.canica]
 function update(t,dt,camera){
  const d=hypot(camera.position.x-casa.x,camera.position.z-casa.z),cerca=d<46;hondo.visible=cerca;escrito.visible=d<24;boca.visible=!cerca&&d<190;pinta.visible=d<60;mallaVerde.visible=d<95
  S.cadena.c.visible=S.candado.visible=d<40;for(const m of [S.silla,S.carrito,S.rayo,S.polvo,S.charco])m.visible=d<30;api.cuarto.visible=d<120
  for(const m of verjas)m.layers.mask=d<95?1:0;for(const m of menudo)m.layers.mask=cerca?1:0
  if(!cerca)return
  sol||=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);hemi||=scene.children.find(o=>o.isHemisphereLight);if(!sol)return
  // La luz de dentro sale de la de fuera: la misma hora, el mismo color.
  rayo.copy(sol.position).sub(sol.target.position).normalize();dentro.rayo.value.set(rayo.x*CA+rayo.z*SA,rayo.y,rayo.z*CA-rayo.x*SA)
  const k=1-(scene.userData.noche?.value||0);C.copy(sol.color).multiplyScalar(sol.intensity*.33);dentro.sol.value.copy(C).multiplyScalar(k);dentro.cielo.value.copy(hemi.color).multiplyScalar(hemi.intensity*.70).lerp(C,.16)
  dentro.soplo.value=t*.05%64;S.charco.material.uniforms.gota.value+=dt;S.polvo.material.uniforms.t.value=t%900;S.polvo.material.uniforms.alto.value=innerHeight
 }
 return {walls,update,api}
}
