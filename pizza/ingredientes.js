// Lo que se echa por encima: ocho formas pequeñas con su color. En los cuencos, por el aire y encima de la pizza son las mismas.
import * as T from 'three'
import {deshace} from '../luz-personas.js'
import {conLuz} from './taller.js'
import {RADIO_P,altura} from './pizzas.js'
const {PI,sin,cos,sqrt,hypot,max,min,abs,random,exp}=Math,TAU=2*PI
export const TIPOS=['albahaca','tomatito','jamon','champi','pimiento','aceituna','calabacin','queso']
// Los tres cuencos de cada pizza.
export const RECETA=[['tomatito','queso','albahaca'],['jamon','champi','queso'],['pimiento','calabacin','aceituna']]
export const TINTA={albahaca:'#3f8a3a',tomatito:'#d63a22',jamon:'#f09a92',champi:'#ecd9b4',pimiento:'#d8351f',aceituna:'#2a2a33',calabacin:'#c9dc86',queso:'#f8ecc4'}
const c=new T.Color(),c1=new T.Color()
// Una rejilla de u×v puntos con su color: sirve para la hoja, la loncha y la tira.
function pano(nu,nv,fn,color){const P=[],C=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=fn(u,v);P.push(...p);color(u,v,c);C.push(c.r,c.g,c.b)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;I.push(a,d,b,b,d,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
function pinta(g,fn){const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){fn(p.getX(i),p.getY(i),p.getZ(i),c);C.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.deleteAttribute('uv');return g}
const tinte=(h,k=1)=>c.set(h).multiplyScalar(k)
let formas=null
export function geometrias(){
 if(formas)return formas
 const G={}
 // Hoja de albahaca: barquita con el nervio claro.
 G.albahaca=pano(8,4,(u,v)=>{const x=(u-.5)*.050,w=.0145*sin(PI*min(1,u*1.02+.02))**.75*(1.1-.35*u),z=(v-.5)*2*w;return [x,.0045+.0075*sin(u*PI)*.5+.9*abs(z)*.42-.003*cos(u*9+v*4),z]},(u,v,k)=>{const n=abs(v-.5)<.13?1.55:1;k.set(u<.06?'#a8c86a':'#2f7a2c').multiplyScalar((.80+.35*sin(u*PI))*n);})
 // Medio tomatito, con su brillo y sus pepitas.
 {const s=new T.SphereGeometry(.0125,10,5,0,TAU,0,PI/2);s.scale(1,.82,1);G.tomatito=pinta(s,(x,y,z,k)=>{tinte('#d42f1a',.85+y*22)})
  const d=new T.CircleGeometry(.0125,10);d.rotateX(PI/2);pinta(d,(x,y,z,k)=>{const r=hypot(x,z)/.0125,a=Math.atan2(z,x);tinte(r>.8?'#d8391f':r>.25&&sin(a*4)>.2?'#f2a23c':'#ef5a34')});G.tomatito=une([G.tomatito,d]);G.tomatito.rotateX(PI);G.tomatito.translate(0,.0105,0)}
 // Loncha de jamón, doblada sobre sí misma.
 G.jamon=pano(7,5,(u,v)=>{const x=(u-.5)*.044*(1+.10*sin(v*7)),z=(v-.5)*.034*(1+.10*sin(u*6));return [x,.0030+.0068*sin(u*PI*1.7+.6)*(.4+.6*v)+.0030*sin(v*8+u*3),z]},(u,v,k)=>{const b=min(u,1-u,v,1-v);k.set(b<.10?'#ffd9cc':'#ee8f88').multiplyScalar(.90+.16*sin(u*17)*sin(v*13))})
 // Lámina de champiñón, con su silueta de champiñón.
 {const s=new T.Shape();s.moveTo(-.0050,-.0150);s.quadraticCurveTo(-.0062,-.004,-.0060,.0005);s.lineTo(-.0168,.0005);s.bezierCurveTo(-.0190,.0150,-.0080,.0185,0,.0185);s.bezierCurveTo(.0080,.0185,.0190,.0150,.0168,.0005);s.lineTo(.0060,.0005);s.quadraticCurveTo(.0062,-.004,.0050,-.0150);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.0030,bevelEnabled:true,bevelThickness:.0007,bevelSize:.0007,bevelSegments:1,curveSegments:5});g.rotateX(-PI/2);g.translate(0,.0010,0);G.champi=pinta(g,(x,y,z,k)=>{const canto=z<-.0150||abs(x)>.0145,lam=z>-.0050&&z<.0005&&abs(x)>.004;tinte(canto?'#a97c50':lam?'#8a6242':'#f2e4c6',.96+.05*sin(x*900))})}
 // Tira de pimiento: un arco carnoso.
 {const g=new T.TubeGeometry(new T.CatmullRomCurve3([[-.021,0,.006],[-.012,.002,-.006],[.002,.003,-.010],[.014,.002,-.005],[.022,0,.007]].map(p=>new T.Vector3(...p))),9,.0040,6);g.scale(1,.85,1);g.translate(0,.0036,0);G.pimiento=pinta(g,(x,y,z,k)=>{tinte(z<-.004+x*0&&y>.003?'#f0523a':'#cf2a18',.86+y*34)})}
 // Aro de aceituna negra.
 {const g=new T.TorusGeometry(.0088,.0040,7,14);g.rotateX(PI/2);g.scale(1,.9,1);g.translate(0,.0036,0);G.aceituna=pinta(g,(x,y,z,k)=>{const r=hypot(x,z);tinte(r<.0068?'#6d6a4e':'#1d1c24',1)})}
 // Rodaja de calabacín.
 {const g=new T.CylinderGeometry(.0170,.0170,.0036,16,2);g.translate(0,.0030,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+.0022*sin(x*120+1)*sin(z*90))}g.computeVertexNormals();G.calabacin=pinta(g,(x,y,z,k)=>{const r=hypot(x,z)/.017,a=Math.atan2(z,x);tinte(r>.93?'#3f7d2c':r>.80?'#a9cc62':r>.30&&r<.62&&sin(a*7)>.55?'#f5edc0':'#dbe69a')})
  const d=new T.RingGeometry(.0001,.0155,16,3);d.rotateX(-PI/2);const q=d.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,.0051+.0022*sin(q.getX(i)*120+1)*sin(q.getZ(i)*90));d.computeVertexNormals();pinta(d,(x,y,z)=>{const r=hypot(x,z)/.017,a=Math.atan2(z,x);tinte(r>.80?'#b7d472':r>.25&&r<.66&&sin(a*6)>.1?'#f7f0c8':'#dfe9a4')});G.calabacin=une([G.calabacin,d])}
 // Un pellizco de queso rallado: cuatro virutas cruzadas.
 {const L=[];for(let i=0;i<4;i++){const a=i*1.9+.4,l=.013+.004*(i%2),g=new T.TubeGeometry(new T.CatmullRomCurve3([[-l,0,0],[0,.0035,.003*(i%2?1:-1)],[l,0,.001]].map(p=>new T.Vector3(...p))),5,.0019,4);g.rotateY(a);g.translate(.006*cos(a*2),.0022+.0026*i*.6,.006*sin(a*2));L.push(pinta(g,(x,y,z)=>{tinte('#f8ecc6',.93+y*9)}))}G.queso=une(L)}
 return formas=G}
export function une(L){const P=[],N=[],C=[],I=[];for(const g of L){const o=P.length/3,p=g.attributes.position,n=g.attributes.normal,k=g.attributes.color;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(k.getX(i),k.getY(i),k.getZ(i))}if(g.index)for(let i=0;i<g.index.count;i++)I.push(o+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(o+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
let mat=null
export const otroMaterial=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide});m.name='Ingredientes';m.onBeforeCompile=deshace;return conLuz(m)}
export const materialIngrediente=()=>mat||(mat=otroMaterial())
// Dónde va cada cosa sobre una pizza que nadie ha tocado: al tresbolillo, con su punto de desorden. En los ejes de la pizza.
export function reparte(i,p){const L=[],R=RECETA[i],n=[17,20,24][i];for(let k=0;k<n;k++){const a=k*2.4+i,r=.148*sqrt((k+.4)/n)*(1+.10*sin(k*5.1)),t=i===0?(k%3===1?'tomatito':k%3?'albahaca':'tomatito'):R[k%3]==='queso'?'jamon':R[k%3],x=r*cos(a),z=r*sin(a);if(i===0&&t==='albahaca'&&k%2)continue
  const g=(Math.atan2(z,x)+TAU)%TAU;L.push({tipo:t,x,y:altura(r,p)+.0005,z,rx:.30*sin(k*3.3),ry:k*1.9,rz:.30*cos(k*2.1),k:1.05+.12*sin(k*7.7),gajo:Math.floor(g/(TAU/6)),color:t==='albahaca'?[.80,.86,.62]:t==='champi'?[.94,.80,.62]:[.96,.84,.74]})}return L}
// Lo que hace el horno con cada cosa: el queso se derrite y se aplana, la albahaca se mustia, el resto se tuesta. [r,g,b, ancho, alto]
const TUESTA={queso:[.04,.30,.68],albahaca:[.30,.34,.52]}
export function cocido(tipo,hecho,o=[]){const h=min(1,hecho||0),n=max(0,(hecho||0)-1.1),[r,g,b]=TUESTA[tipo]||[.12,.26,.34],f=tipo==='queso'?min(1,max(0,h*1.6-.25)):0;o[0]=max(.10,(1-r*h)*(1-1.6*n));o[1]=max(.07,(1-g*h)*(1-1.8*n));o[2]=max(.05,(1-b*h)*(1-1.9*n));o[3]=1+.75*f;o[4]=1-.80*f;return o}
// Lo que baja la punta de una porción doblada, a esa distancia del centro (en metros).
export const cuelga=(dobla,r)=>dobla?dobla*RADIO_P*(1-min(1,r/RADIO_P))**2:0
// Lo mismo, hecho malla: en radios de pizza, para colgarlo de su matriz.
export function encimaDe(L){const e=new T.Euler(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();return quietos(L.map(o=>({tipo:o.tipo,tono:o.color,matriz:new T.Matrix4().compose(v.set(o.x/RADIO_P,o.y/RADIO_P,o.z/RADIO_P),q.setFromEuler(e.set(o.rx,o.ry,o.rz,'YXZ')),s.set(o.k*(o.ancho||1),o.k*(o.alto||1),o.k*(o.ancho||1)).divideScalar(RADIO_P))})))}
// Junta para siempre lo que ya no se mueve: L=[{tipo,matriz,tono}].
export function quietos(L){const G=geometrias(),v=new T.Vector3(),nm=new T.Matrix3(),out=[];for(const {tipo,matriz,tono} of L){const g=G[tipo].clone();g.applyMatrix4(matriz);if(tono){const k=g.attributes.color;for(let i=0;i<k.count;i++)k.setXYZ(i,k.getX(i)*tono[0],k.getY(i)*tono[1],k.getZ(i)*tono[2])}out.push(g)}const g=une(out);out.forEach(q=>q.dispose());return g}
// ── Los sueltos: caen, botan un poco, se quedan. Un lote por tipo, y solo se dibuja el que se usa ──
export function crearSueltos(K,M,padre,tope=64){
 const G=geometrias(),lotes={},m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),col=new T.Color(),C=[]
 for(const t of TIPOS){const o=new T.InstancedMesh(G[t],materialIngrediente(),tope);o.name='Ingrediente · '+t;o.count=0;o.visible=false;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,col.set(1,1,1));padre.add(o);lotes[t]=o}
 const L=[]
 // Uno nuevo, en los ejes del puesto. `base(x,z)` → a qué altura para y si ha caído en la pizza.
 function echa(tipo,x,y,z,vx=0,vy=0,vz=0,mas={}){if(L.filter(o=>o.tipo===tipo).length>=tope){const i=L.findIndex(o=>o.tipo===tipo&&!o.fijo);L.splice(i<0?L.findIndex(o=>o.tipo===tipo):i,1)}const o={tipo,x,y,z,vx,vy,vz,rx:random()*TAU,ry:random()*TAU,rz:random()*TAU,wx:(random()-.5)*14,wz:(random()-.5)*14,k:.88+.26*random(),quieto:false,bote:0,tono:.94+.12*random(),hecho:0,...mas};L.push(o);return o}
 function pinta(){
  const n={};for(const t of TIPOS)n[t]=0
  for(const o of L){const w=o.de&&o.gajo!=null&&o.de.gajos?o.de.gajos[o.gajo]:null;if(o.oculto||o.de&&o.de.ve===false||w&&!w.ve)continue;const I=lotes[o.tipo],i=n[o.tipo]++;cocido(o.tipo,o.hecho,C);const f=1-.85*(1-C[4])
   if(o.matriz)m4.copy(o.matriz);else{e.set(o.rx*f,o.ry,o.rz*f,'YXZ');q.setFromEuler(e);s.set(o.k*C[3],o.k*C[4],o.k*C[3]);if(o.de)m4.compose(v.set(o.x/RADIO_P,(o.y-(w?cuelga(w.dobla,Math.hypot(o.x,o.z)):0))/RADIO_P,o.z/RADIO_P),q,s.divideScalar(RADIO_P)).premultiply(w?w.m:o.de.m);else m4.compose(v.set(o.x,o.y,o.z),q,s)}I.setMatrixAt(i,m4)
   I.setColorAt(i,col.setRGB(o.tono*C[0],o.tono*C[1],o.tono*C[2]))}
  for(const t of TIPOS){const I=lotes[t];I.count=n[t];I.visible=n[t]>0;if(n[t]){I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}}
 return {L,lotes,echa,pinta,vacia(){L.length=0;pinta()},
  // `cae(o,dt,base)`: devuelve true el fotograma en que se posa.
  cae(o,dt,base){o.vy-=9*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;o.rx+=o.wx*dt;o.rz+=o.wz*dt;const y=base(o.x,o.z);if(o.vy<0&&o.y<=y){o.y=y;if(!o.bote&&o.vy<-.7){o.bote=1;o.vy*=-.16;o.vx*=.3;o.vz*=.3;o.wx*=.3;o.wz*=.3;return false}
    o.quieto=true;o.vx=o.vy=o.vz=0;const c0=(random()-.5)*.5;o.rx=c0;o.rz=(random()-.5)*.5;return true}return false}}}
export {altura,RADIO_P}
