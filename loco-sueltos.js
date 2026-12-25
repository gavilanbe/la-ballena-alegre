// Lo que se mueve en la casa del loco: las dos hojas de la verja con su chapa, la cadena y el candado que cuelgan
// de verdad, la silla que nunca está donde la dejaste, el carrito, el chubasquero, la pelota y el rayo de sol con su polvo.
import * as T from 'three'
import {acopio} from './loco-obra.js'
import {HOJA as H,LADO} from './loco-pintura.js'
const {PI,sin,cos,min,max,abs,floor,hypot,atan2,sqrt,exp,sign}=Math
const lim=(v,a,b)=>max(a,min(b,v)),pinta=(c,k=1.5)=>{const q=new T.Color(c);return [q.r*k,q.g*k,q.b*k]}
const PASO=.1122
export function crearSueltos({grupo,fuera,oscuro,material,dentro,alumbra,alto,verja:v,agujero,TH,ALTA}){
 const S={},luz=()=>[1,1,1],F=[1,.97,.93]
 // ── Las hojas ──
 const hoja=(lado,semilla)=>{
  const o=acopio({semilla}),x0=v.bisagras[lado],d=lado?-1:1,x1=v.centro+(lado?.03:-.03),en=x=>x-x0,t=(a,b,R,l=6)=>o.tubo([a,b],R,H.oxido,F,{lados:l}),W=x1-x0
  o.pieza();t([en(x0)+d*.035,.07,0],[en(x0)+d*.035,v.alto,0],.02);t([W,.07,0],[W,v.alto,0],.02);for(const y of [.10,.80,v.alto-.02])t([0,y,0],[W,y,0],.019)
  // Las bisagras, dos goznes gordos soldados con prisa.
  for(const y of [.32,1.92]){o.pieza();t([0,y-.05,0],[0,y+.05,0],.036,8)}
  o.pieza();const n0=lado?13:1,n1=lado?24:11
  for(let i=n0;i<=n1;i++){const x=v.bisagras[0]+i*PASO,e=o.r(-.007,.007),b=o.az()<.2?o.r(-.03,.03):0
   // Los de en medio los han ido abriendo a tirones: por ahí cabe una cara.
   const m=lado?0:i===7?-.052:i===8?.052:i===6?-.012:i===9?.010:0,roto=!lado&&(i===10||i===11),y0=roto?.40:.05,P=roto?[[x-(i===10?.045:-.02),y0,-.075],[x-(i===10?.03:-.012),y0+.10,-.03]]:[[x,y0,0],[x+e,.42,b*.6]]
   o.tubo([...P,[x+m*.15,.80,0],[x+m*.8,.98,-abs(m)*.35],[x+m,1.14,-abs(m)*.5],[x+m*.8,1.32,-abs(m)*.35],[x+m*.1+e,1.60,0],[x+e*.5,v.alto-.02,0],[x+e*.5,v.alto+.13,0],[x+e*.5,v.alto+.175,0]].map(([a,y,z])=>[en(a),y,z]),[...P.map(()=>.0082),.0084,.0084,.0084,.0084,.0084,.0084,.0086,.001],H.oxido,F,{lados:6})}
  // Una chapa remachada donde alguien quiso tapar un roto.
  if(lado){o.pieza();o.plano([en(.29),.22,-.015],[.50,.012,0],[0,.46,0],H.oxido,[1.5,1.42,1.3]);o.plano([en(.79),.232,-.019],[-.50,-.012,0],[0,.46,0],H.oxido,[1.75,1.62,1.45]);for(const [a,y] of [[.30,.25],[.74,.25],[.30,.63],[.74,.64]])o.tubo([[en(a),y,-.018],[en(a),y,-.026]],.009,H.oxido,1.2,{lados:6})}
  else{o.pieza();t([.05,.12,0],[W-.03,.78,0],.010,5)}
  const m=o.malla(fuera,'Verja de la casa del loco · hoja '+(lado+1),{escala:false,sombra:true});m.position.set(x0,0,v.z);m.matrixAutoUpdate=true;grupo.add(m);return m}
 S.hojas=[hoja(0,31),hoja(1,32)];S.ang=[0,0];S.vel=[0,0]
 // La chapa de «prohibido», colgada de un alambre por dos esquinas.
 {const o=acopio({semilla:41}),w=.60,h=.40,q=H.cartel,t=(a,b)=>[(q.x+2+a*(q.w-4))/LADO,1-(q.y+2+(1-b)*(q.h-4))/LADO],bomba=(a,b)=>.010*sin(a*5+1)*sin(b*4)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const E=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[a/4,b/3]),P=E.map(([a,b])=>[(a-.5)*w,-(1-b)*h-.05,bomba(a,b)]);o.cara([P[1],P[0],P[3],P[2]],[E[1],E[0],E[3],E[2]].map(([a,b])=>t(1-a,b)),1.05);const c=o.trapo(H.oxido,.2,.2);o.cara(P.map(([a,b,z])=>[a,b,z+.003]),[c(0,0),c(.2,0),c(.2,.2),c(0,.2)],.8)}
  for(const s of [-1,1])o.tubo([[s*w*.43,-.065,0],[s*w*.40,-.01,-.006],[s*w*.36,.03,.02],[s*w*.40,0,.034]],.0022,H.oxido,1.2,{lados:3,tapas:false})
  const m=o.malla(fuera,'Prohibido el paso',{escala:false,sombra:true});m.matrixAutoUpdate=true;const g=new T.Group();g.position.set(.28-v.bisagras[1],1.70,-.034);g.rotation.z=.06;g.add(m);S.hojas[1].add(g);S.cartel={m,a:0,w:0}}
 // ── La cadena: eslabones sobre una cuerda de puntos, con el candado de contrapeso ──
 // Son lo único nuevo de toda la casa: cinc claro y latón gordo encima de tanto óxido, para que desde el pasillo se vea que ahí hay algo cerrado.
 {const o=acopio({semilla:51}),L=.0310,R=.0165,n=12,P=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,s=sin(a);P.push([cos(a)*R*(1-.10*abs(s)),(abs(s)>.35?sign(s)*(L-R):s/.35*(L-R))+s*R,0])}
  o.tubo(P,.0062,H.chapa,u=>{const k=1.40-.72*abs(sin(2*PI*u))**3;return [k*.96,k,k*1.05]},{lados:5,tapas:false});const g=o.malla(fuera,'').geometry,N=34,c=new T.InstancedMesh(g,fuera,N);c.name='Cadena de la casa del loco';c.castShadow=true;c.receiveShadow=true;c.frustumCulled=false;grupo.add(c)
  const k=acopio({semilla:52}),laton=pinta('#b98d2c',2.0),oro=pinta('#e0b545',2.0),z=.017
  k.caja(0,-.062,0,.066,.056,.034,H.chapa,laton,{varia:.05});k.caja(0,-.062,0,.070,.040,.030,H.chapa,oro,{varia:.05});k.caja(0,-.0935,0,.058,.008,.028,H.oxido,1.1);k.caja(0,-.062,-z-.0012,.040,.030,.002,H.chapa,pinta('#8a6a24',1.6))
  k.tubo([[0,-.062,-z-.0025],[0,-.062,-z-.0042]],.0085,H.negro,1,{lados:8});k.caja(0,-.072,-z-.0034,.0042,.014,.002,H.negro,1)
  // La argolla va aparte: gira sobre la pata larga y salta cuando se abre.
  const ar=acopio({semilla:53}),arco=[];for(let i=0;i<=10;i++){const a=i/10*PI;arco.push([cos(a)*.0225-.0225,-.012+sin(a)*.026,0])}ar.tubo([[0,-.050,0],...arco,[-.045,-.036,0]],.0058,H.chapa,[1.25,1.25,1.28],{lados:7})
  const cand=k.malla(fuera,'El candado',{escala:false,sombra:true});cand.matrixAutoUpdate=true;cand.scale.setScalar(1.36);grupo.add(cand);const argolla=ar.malla(fuera,'La argolla del candado',{escala:false,sombra:false});argolla.matrixAutoUpdate=true;argolla.position.x=.0225;cand.add(argolla)
  S.abre=u=>{argolla.position.y=.019*u;argolla.rotation.y=-1.15*u}
  const zf=v.z-.050,y=.985,pt=(x,yy,zz)=>({p:new T.Vector3(x,yy,zz),q:new T.Vector3(x,yy,zz)}),seg=.0455,NA=10,MA=NA/2,A=[],cola=[]
  for(let i=0;i<=NA;i++){const u=i/NA;A.push(pt(v.centro-.05+.10*u,y-.22*sin(PI*u),zf))}for(let i=0;i<=6;i++)cola.push(pt(v.centro+.062,y-i*seg,zf-.006))
  const peso=pt(v.centro,y-.31,zf);S.cadena={c,cand,A,cola,peso,seg,y,zf,golpe:0};S.candado=cand
  const M4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Vector3(1,1,1),d=new T.Vector3(),up=new T.Vector3(0,1,0),m=new T.Vector3(),tw=new T.Quaternion(),aro=[],v1=new T.Vector3(),v2=new T.Vector3()
  // Las dos vueltas que abrazan los largueros. No se sueltan nunca: para eso está el candado.
  for(let i=0;i<8;i++){const a=i/8*2*PI;aro.push([cos(a),sin(a)])}
  let k0=0;const eslabon=(a,b,giro)=>{d.subVectors(b,a);const l=d.length()||1e-6;d.multiplyScalar(1/l);q.setFromUnitVectors(up,d);tw.setFromAxisAngle(up,giro);q.multiply(tw);m.addVectors(a,b).multiplyScalar(.5);e.set(1,max(.8,min(1.25,l/seg)),1);c.setMatrixAt(k0++,M4.compose(m,q,e))}
  S.pintaCadena=()=>{k0=0;for(let i=1;i<A.length;i++)eslabon(A[i-1].p,A[i].p,i%2?0:PI/2);for(let i=1;i<cola.length;i++)eslabon(cola[i-1].p,cola[i].p,i%2?PI/2:.2)
   const zz=(S.punta(0)+S.punta(1))/2;for(let j=0;j<2;j++)for(let i=0;i<8;i++){const [x0,z0]=aro[i],[x1,z1]=aro[(i+1)%8];eslabon(v1.set(v.centro+x0*.070,y+.012+j*.044+.012*x0,v.z+zz+z0*.044),v2.set(v.centro+x1*.070,y+.012+j*.044+.012*x1,v.z+zz+z1*.044),i%2?0:PI/2)}
   c.count=k0;c.instanceMatrix.needsUpdate=true;if(S.fuera)return;const h=A[MA].p;cand.position.copy(h);d.subVectors(h,peso.p).normalize();q.setFromUnitVectors(up,d);cand.quaternion.copy(q)}
 }
 // Cuánto se ha ido hacia dentro (+) o hacia fuera (−) la punta de cada hoja.
 S.punta=i=>-sin(S.ang[i])*(i?-1:1)*(abs(v.centro-v.bisagras[i]))
 // Un paso de la verja. `F2`: con cuánta fuerza se tira de cada hoja. `aire`: lo que empuja el viento a la cadena, [a lo largo, hacia fuera].
 // Devuelve los porrazos que haya habido.
 S.tope=[.050,.050];const g0=new T.Vector3()
 S.dormida=0
 S.mueve=(dt,F2=[0,0],aire=null)=>{
  const G=[];dt=min(dt,.05);const n=max(1,Math.ceil(dt/.009)),h=dt/n,C=S.cadena
  if(aire||abs(F2[0])+abs(F2[1])>.001)S.dormida=0;else S.dormida+=dt;if(S.dormida>7)return G
  for(let k=0;k<n;k++){
   for(let i=0;i<2;i++){S.vel[i]+=(F2[i]-S.ang[i]*16-S.vel[i]*3.4)*h;S.ang[i]+=S.vel[i]*h
    // Hasta donde deja la cadena, y ahí, porrazo.
    const tope=S.tope[i];if(abs(S.ang[i])>tope&&S.ang[i]*S.vel[i]>0){const p=abs(S.vel[i]);if(p>.10)G.push({tipo:'tope',v:p,i});S.ang[i]=sign(S.ang[i])*tope;S.vel[i]*=-.38}}
   const zA=v.z-.050+S.punta(0),zB=v.z-.050+S.punta(1),wx=aire?aire[0]*h*h:0,wz=aire?-aire[1]*h*h:0,ult=C.A.length-1,mA=ult/2,todo=[...C.A,...C.cola,C.peso]
   for(const o of todo){const f=o===C.peso?.9965:.990,x=o.p.x-o.q.x,y=o.p.y-o.q.y,z=o.p.z-o.q.z;o.q.copy(o.p);o.p.x+=x*f+wx;o.p.y+=y*f-9.8*h*h;o.p.z+=z*f+wz}
   for(let r=0;r<9;r++){
    C.A[0].p.set(v.centro-.05,C.y,zA);C.A[ult].p.set(v.centro+.05,C.y,zB);C.cola[0].p.set(v.centro+.062,C.y,zB-.006)
    const ata=(a,b,l,wa,wb)=>{g0.subVectors(b.p,a.p);const d=g0.length()||1e-6,e=(d-l)/d/(wa+wb);a.p.addScaledVector(g0,e*wa);b.p.addScaledVector(g0,-e*wb)}
    for(let i=1;i<=ult;i++)ata(C.A[i-1],C.A[i],C.seg,i===1?0:i===mA+1?.12:1,i===ult?0:i===mA?.12:1);for(let i=1;i<C.cola.length;i++)ata(C.cola[i-1],C.cola[i],C.seg,i===1?0:1,1);ata(C.A[mA],C.peso,.12,.5,.35)}
   // Contra los barrotes la cadena no pasa: rebota y tintinea.
   const zt=v.z-.044+(S.punta(0)+S.punta(1))/2;for(const o of todo)if(o.p.z>zt){const w=(o.p.z-o.q.z)/h;o.p.z=zt;o.q.z=zt+w*h*.35;if(w>.35)G.push({tipo:o===C.peso?'candado':'cadena',v:w})}
   const K=S.cartel;K.w+=(-K.a*46-K.w*1.5+(S.vel[1]-(S.v1||0))*(-9)/max(h,.001)*.10)*h;S.v1=S.vel[1];K.a+=K.w*h;if(K.a<-.015){if(K.w<-.30)G.push({tipo:'chapa',v:-K.w});K.a=-.015;K.w*=-.45}
  }
  S.hojas[0].rotation.y=S.ang[0];S.hojas[1].rotation.y=-S.ang[1];S.cartel.m.rotation.x=S.cartel.a;S.pintaCadena();return G}
 for(let i=0;i<60;i++)S.mueve(.03);S.dormida=9
 // ── Los trastos que cambian de sitio ──
 const suelto=(nombre,f,semilla=61)=>{const o=acopio({luz,semilla});f(o);const m=o.malla(oscuro,nombre,{escala:false,recibe:false});m.matrixAutoUpdate=true;grupo.add(m);return m}
 const pon=(m,x,y,z,g=0,vx=0,vz=0)=>{m.position.set(x,y,z);m.rotation.set(vx,g,vz,'YXZ');m.visible=true;m.updateMatrixWorld();alumbra(m);return m};S.pon=pon
 S.silla=suelto('La silla',o=>{const c=[1.12,1.02,.92],W=.19,D=.18,q=H.tabla,t=(P,R,k=c)=>o.tubo(P,R,q,k,{lados:6});for(const s of [-1,1]){t([[s*W,0,D],[s*W,.44,D]],.0165);t([[s*W*1.02,0,-D-.02],[s*W,.44,-D],[s*W*.96,.90,-D-.06]],[.0165,.0165,.013]);for(const y of [.13,.28])t([[s*W,y,-D],[s*W,y,D]],.0095);}for(const [y,z] of [[.16,D],[.30,D],[.20,-D]])t([[-W,y,z],[W,y,z]],.0095)
  for(const y of [.60,.73,.85])o.plano([W*.97,y-.028,-D-.028-(y-.44)*.13],[-W*1.94,0,0],[0,.056,-.006],q,c,{nx:2});for(const y of [.60,.73,.85])o.plano([-W*.97,y-.028,-D-.018-(y-.44)*.13],[W*1.94,0,0],[0,.056,-.006],q,c,{nx:2})
  // El asiento de enea, hundido de tanto sentarse.
  o.plano([-W-.01,.45,D+.012],[2*W+.02,0,0],[0,0,-2*D-.024],H.lona,[1.02,.88,.58],{nx:4,ny:4,alabea:(p,s,u)=>[p[0],p[1]-.022*sin(PI*s)*sin(PI*u),p[2]]});o.plano([-W-.01,.425,-D-.012],[2*W+.02,0,0],[0,0,2*D+.024],H.lona,.5);for(const [p,A] of [[[-W-.01,.425,D+.012],[2*W+.02,0,0]],[[W+.01,.425,D+.012],[0,0,-2*D-.024]],[[W+.01,.425,-D-.012],[-2*W-.02,0,0]],[[-W-.01,.425,-D-.012],[0,0,2*D+.024]]])o.plano(p,A,[0,.026,0],H.lona,[.9,.78,.5])})
 S.carrito=suelto('El carrito del súper',o=>{const G=[1.0,.96,.92],h=(a,b,R=.0032)=>o.tubo([a,b],R,H.chapa,G,{lados:3,tapas:false}),t=(P,R=.011)=>o.tubo(P,R,H.oxido,[1.1,1,.95],{lados:6}),w=.24,W=.28,y0=.42,y1=.92,z0=-.42,z1=.40,e=(s,z,y)=>{const u=(y-y0)/(y1-y0),k=w+(W-w)*u;return [s*k*(1-.12*(z-z0)/(z1-z0)),y+.05*(z-z0)*(1-u),z*(.92+.08*u)]}
  for(const s of [-1,1]){for(let i=0;i<=5;i++){const y=y0+(y1-y0)*i/5;h(e(s,z0,y),e(s,z1,y),i%5?.0032:.0065)}for(let i=0;i<=10;i++){const z=z0+(z1-z0)*i/10;h(e(s,z,y0),e(s,z,y1))}}
  for(const z of [z0,z1]){for(let i=0;i<=5;i++){const y=y0+(y1-y0)*i/5;h(e(-1,z,y),e(1,z,y),i%5?.0032:.0065)}for(let i=1;i<6;i++){const a=e(-1,z,y0),b=e(1,z,y0),c=e(-1,z,y1),d=e(1,z,y1),u=i/6;h(a.map((v,k)=>v+(b[k]-v)*u),c.map((v,k)=>v+(d[k]-v)*u))}}for(let i=0;i<=8;i++){const z=z0+(z1-z0)*i/8;h(e(-1,z,y0),e(1,z,y0))}for(let i=1;i<5;i++){const u=i/5,a=e(-1,z0,y0),b=e(1,z0,y0),c=e(-1,z1,y0),d=e(1,z1,y0);h(a.map((v,k)=>v+(b[k]-v)*u),c.map((v,k)=>v+(d[k]-v)*u))}
  for(const s of [-1,1]){t([[s*.27,1.0,z0-.12],[s*.26,.90,z0-.02],[s*.23,.40,z0+.02],[s*.23,.13,z0+.03]]);t([[s*.23,.15,z0+.02],[s*.17,.13,.40]]);o.tubo([[s*.20,.40,z0],[s*.19,.15,z1-.12]],.009,H.oxido,1,{lados:5})}o.tubo([[-.28,1.0,z0-.12],[.28,1.0,z0-.12]],.0165,H.chapa,pinta('#a33a2c',1.7),{lados:8})
  for(const [x,z,r] of [[-.23,z0+.03,0],[.23,z0+.03,.5],[-.17,.40,1.1]]){o.tubo([[x,.13,z],[x+.01,.06,z-.03]],.007,H.oxido,1,{lados:4});o.tubo([[x-.012,.055,z-.03],[x+.012,.055,z-.03]],.054,H.goma,[1.6,1.6,1.6],{lados:10})}
  // Dentro hay un bañador, dos latas y media sandía de plástico. Lo normal.
  o.caja(.02,.47,.05,.26,.05,.20,H.manta,1,{a:.5,ladea:.1});o.tubo([[-.10,.47,-.2],[-.10,.59,-.2]],.033,H.chapa,pinta('#c23b30',1.7),{lados:8});o.tubo([[.05,.46,-.28],[.16,.48,-.26]],.033,H.chapa,pinta('#3a6fa0',1.7),{lados:8})},62)
 S.chubasquero=suelto('Un chubasquero colgado',o=>{const c=pinta('#cfa437',1.62),q=H.chapa,n=16,A=[[1.42,.045,.05],[1.385,.10,.075],[1.33,.205,.085],[1.22,.205,.10],[1.05,.19,.10],[.85,.205,.11],[.65,.235,.115],[.52,.25,.12]],P=(i,j)=>{const [y,a,b]=A[i],t=j/n*2*PI,f=1+(i>2?.10*(i-2)/5:.02)*sin(j*2.51+i*.4);return [cos(t)*a*f+.012*sin(i*1.3),y+(i===7?.02*sin(j*1.9):0),sin(t)*b*f]}
  const u=[(q.x+70)/LADO,1-(q.y+30)/LADO];for(let i=1;i<A.length;i++)for(let j=0;j<n;j++){const V=[P(i,j+1),P(i,j),P(i-1,j),P(i-1,j+1)],k=.80+.26*(.5+.5*sin(j*2.51+i*.4))-(j===12?.25:0);o.cara(V,[u,u,u,u],c.map(e=>e*k))}
  // Mangas vacías, que son las que dan el susto.
  for(const s of [-1,1])o.tubo([[s*.17,1.31,0],[s*.235,1.20,-.01],[s*.265,1.0,-.03],[s*.262,.80,-.05],[s*.255,.70,-.06]],[.062,.066,.060,.058,.064],q,c.map(e=>e*.86),{lados:9});for(let i=0;i<4;i++)o.tubo([[.0,1.22-i*.17,-.108-.004*i],[.0,1.22-i*.17,-.118-.004*i]],.011,H.negro,1.6,{lados:7})
  // Y encima, en el mismo clavo, un sombrero.
  const s=[1.12,.98,.66];o.tubo([[0,1.475,0],[.01,1.49,0]],[.215,.205],H.lona,s,{lados:18});o.tubo([[.01,1.485,0],[.01,1.58,0],[.012,1.605,0]],[.105,.092,.06],H.lona,s,{lados:14});o.tubo([[.01,1.492,0],[.01,1.525,0]],[.108,.104],H.negro,1.3,{lados:14,tapas:false})},63)
 const bola=(n,R,f,s)=>suelto(n,o=>{const q=H.chapa,u=[(q.x+80)/LADO,1-(q.y+60)/LADO],a=18,b=11,P=(i,j)=>{const t=j/b*PI,p=i/a*2*PI;return [sin(t)*cos(p),cos(t),sin(t)*sin(p)]};for(let j=0;j<b;j++)for(let i=0;i<a;i++){const E=[P(i+1,j+1),P(i,j+1),P(i,j),P(i+1,j)],c=f(i/a,(j+.5)/b),k=o.P.length/3;E.forEach(e=>o.punto(e.map(x=>x*R),e,u,c));o.ix.push(k,k+1,k+2,k,k+2,k+3)}},s)
 const rojo=pinta('#c4392c',1.75),blanco=[1.5,1.46,1.36],azul=pinta('#2f5f9c',1.7)
 S.pelota=bola('Una pelota',.115,(u,w)=>w<.14||w>.86?azul:abs(w-.5)<.10?blanco:floor(u*6)%2?rojo:[rojo[0]*.92,rojo[1]*.92,rojo[2]*.92],64)
 S.lata=suelto('Un bote que se cae',o=>{o.tubo([[0,-.11,0],[0,.11,0]],.080,H.chapa,[.92,.90,.86],{lados:12});o.tubo([[0,-.07,0],[0,.065,0]],.0812,H.chapa,pinta('#3f7f6e',1.5),{lados:12,tapas:false});for(const y of [-.105,.105])o.tubo([[0,y-.004,0],[0,y+.004,0]],.085,H.chapa,.85,{lados:12,tapas:false})},65)
 S.piedra=suelto('Piedrecita',o=>{const R=.026,V=(i,j)=>{const t=j/5*PI,p=i/7*2*PI,k=1+.2*sin(i*2.3+j*1.7);return [sin(t)*cos(p)*R*k*1.15,cos(t)*R*.75,sin(t)*sin(p)*R*k]};for(let j=0;j<5;j++)for(let i=0;i<7;i++)o.cara([V(i+1,j+1),V(i,j+1),V(i,j),V(i+1,j)],[[(H.horm.x+100)/LADO,1-(H.horm.y+100)/LADO],[(H.horm.x+110)/LADO,1-(H.horm.y+100)/LADO],[(H.horm.x+110)/LADO,1-(H.horm.y+110)/LADO],[(H.horm.x+100)/LADO,1-(H.horm.y+110)/LADO]],[1.3,1.24,1.12])},66)
 S.canica=bola('Una canica',.019,(u,w)=>abs(u*2%1-w)<.22?[1.7,1.2,.3]:[.35,.85,1.15],67)
 for(const m of [S.pelota,S.lata,S.piedra,S.canica,S.chubasquero])m.visible=false
 // ── El rayo de sol que entra por el roto, y lo que flota en él ──
 const rayo=new T.Mesh(new T.PlaneGeometry(2,1,1,10),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{rayo:dentro.rayo,sol:dentro.sol,ojo:dentro.ojo,soplo:dentro.soplo,fuerza:{value:1}},
  vertexShader:`uniform vec3 rayo;varying vec2 vU;varying float vY;void main(){vec3 e=-rayo,c=vec3(${agujero.x.toFixed(3)},${(TH+.15).toFixed(3)},${agujero.z.toFixed(3)});float largo=${(TH+.12).toFixed(3)}/max(rayo.y,.2);vec4 o=inverse(modelMatrix)*vec4(cameraPosition,1.);vec3 p=c+e*largo*(.5-position.y);vec3 l=normalize(cross(e,normalize(p-o.xyz)));p+=l*position.x*${(agujero.a*.86).toFixed(3)};vU=vec2(position.x,.5-position.y);vY=p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform vec3 sol;uniform float ojo,soplo,fuerza;varying vec2 vU;varying float vY;float h(float n){return fract(sin(n*91.7)*4375.5);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
   void main(){float b=1.-vU.x*vU.x;b=b*b*(.45+.55*n(vU.x*4.+soplo*3.))*(.55+.45*n(vU.x*11.-soplo*5.+7.));b*=smoothstep(0.,.10,vU.y)*mix(1.,.40,vU.y)*smoothstep(.0,.35,vY);gl_FragColor=vec4(sol*b*.155*fuerza*sqrt(ojo),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));rayo.frustumCulled=false;rayo.name='El rayo del roto';rayo.renderOrder=3;rayo.matrixAutoUpdate=false;grupo.add(rayo)
 {const n=130,p=new Float32Array(n*3),a=new Float32Array(n*4);let s=77;const z=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<n;i++){const t=z()*2*PI,r=sqrt(z())*.88;p.set([cos(t)*r,z(),sin(t)*r],i*3);a.set([z()*6.3,.5+z(),z(),.6+z()*.9],i*4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('dado',new T.BufferAttribute(a,4))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{rayo:dentro.rayo,sol:dentro.sol,ojo:dentro.ojo,t:{value:0},alto:{value:800}},
   vertexShader:`uniform vec3 rayo;uniform float t,alto;attribute vec4 dado;varying float vA;void main(){vec3 e=-rayo;float largo=${(TH).toFixed(3)}/max(rayo.y,.2),v=fract(position.y+t*.006*dado.y);vec3 p=vec3(${agujero.x.toFixed(3)}+position.x*${agujero.a.toFixed(3)},${TH.toFixed(3)},${agujero.z.toFixed(3)}+position.z*${agujero.b.toFixed(3)})+e*largo*v;p+=vec3(sin(t*.23*dado.y+dado.x),sin(t*.17+dado.x*2.),cos(t*.19*dado.y+dado.x*3.))*.09;
    vA=smoothstep(0.,.08,v)*smoothstep(1.,.86,v)*pow(.5+.5*sin(t*.9*dado.y+dado.x*7.),3.);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(alto*.0062*dado.w/max(.3,-q.z),1.,9.);}`,
   fragmentShader:`uniform vec3 sol;uniform float ojo;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(sol*vA*smoothstep(.5,.12,d)*.62*sqrt(ojo),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});const o=new T.Points(g,m);o.frustumCulled=false;o.name='El polvo del rayo';o.renderOrder=4;o.matrixAutoUpdate=false;grupo.add(o);S.polvo=o}
 S.rayo=rayo
 // ── El charco de la gotera: agua quieta donde se mira el agujero del techo, hasta que cae la gota ──
 {const g=new T.PlaneGeometry(.92,.78,1,1).rotateX(-PI/2),m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cielo:dentro.cielo,ojo:dentro.ojo,gota:{value:9}},
   vertexShader:`varying vec3 vP,vO;varying vec2 vQ;void main(){vec4 p=vec4(position,1.);vQ=uv*2.-1.;vP=(modelMatrix*p).xyz;vP=position+vec3(-1.55,0.,-.72);vO=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz+vec3(-1.55,0.,-.72);gl_Position=projectionMatrix*modelViewMatrix*p;}`,
   fragmentShader:`uniform vec3 cielo;uniform float ojo,gota;varying vec3 vP,vO;varying vec2 vQ;
   void main(){float a=atan(vQ.y,vQ.x),r=length(vQ),d=r*(1.+.15*sin(a*3.+1.)+.09*sin(a*5.+2.4)+.05*sin(a*9.));float agua=1.-smoothstep(.70,.74,d),barro=1.-smoothstep(.74,1.,d);
    vec2 h=vP.xz-vec2(-1.55,-.72);float l=length(h),c=gota*.30,e=exp(-gota*1.5);vec2 n=l>.001?h/l*(cos((l-c)*150.)*exp(-pow((l-c)/.035,2.))*.34*e+cos((l-c*.6)*170.)*exp(-pow((l-c*.6)/.025,2.))*.20*e):vec2(0.);
    vec3 v=normalize(vP-vO),q=reflect(v,normalize(vec3(n.x,1.,n.y)));float s=(${TH.toFixed(3)}-vP.y)/max(q.y,.001);vec2 p=vP.xz+q.xz*s;vec3 L=vec3(.030,.033,.040);
    vec2 k=(p-vec2(${agujero.x.toFixed(3)},${agujero.z.toFixed(3)}))/vec2(${agujero.a.toFixed(3)},${agujero.b.toFixed(3)});L=mix(vec3(.85,1.02,1.10),L,smoothstep(.86,1.04,length(k)*(1.+.12*sin(atan(k.y,k.x)*3.+.6))));
    if(q.z>.001){float w=(3.62-vP.z)/q.z;if(w<s){vec3 P=vP+q*w;float b=smoothstep(1.50,1.56,P.y)*(1.-smoothstep(2.02,2.08,P.y))*smoothstep(-1.,-.9,P.x)*(1.-smoothstep(4.4,4.5,P.x));L=mix(vec3(.05,.036,.030),vec3(.70,.82,.80)*(.45+.55*step(.35,fract(P.x*3.6))),b);}}
    if(q.z<-.001){float w=(${v.z.toFixed(3)}-vP.z)/q.z;if(w<s)L=vec3(.55,.60,.52);}
    float f=.10+.90*pow(1.-max(0.,-v.y),3.);vec3 tierra=vec3(.036,.028,.022);vec3 o=mix(tierra,L*f*.9+tierra*.35,agua)*cielo*ojo*1.5;gl_FragColor=vec4(o,mix(barro*.72,1.,agua));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});const o=new T.Mesh(g,m);o.name='El charco de la gotera';o.position.set(-1.55,alto(-1.55,-.72)+.016,-.72);o.updateMatrix();o.matrixAutoUpdate=false;o.renderOrder=1;grupo.add(o);S.charco=o}
 return S
}
