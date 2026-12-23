// El cuaderno de Martí: dibuja bichos, pero se le mueven. Seis en foto, y al volver las mira una a una.
import * as T from 'three'
import {monigote} from '../monigotes.js'
import {BICHOS,NOMBRES_BICHOS} from '../dibujos.js'
import {COLOR as C,cielo,suelo,pino,sol} from '../fondos.js'
import {fotoDe} from '../camara.js'
const lim=(v,m)=>Math.max(-m,Math.min(m,v)),MARTI=5,META=6,X=262.4,Z=268.9,{sin,cos,PI,min,max,exp,abs,random}=Math,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const DICE={lagartija:['¡Está tomando el sol!','contenta'],ardilla:['¡Con la piña en la mano!','risa'],abubilla:['¡Qué peinado!','pasma'],cotorra:['Esta no se calla nunca.','risa'],gaviota:['¡Esa me robó un bocadillo!','ceja'],cangrejo:['¡Te estaba retando!','risa'],erizo:['¡Un erizo! ¿Cómo lo has hecho?','pasma'],mariposa:['¡Y no sale movida!','pasma'],libelula:['¡Quieta en el aire!','pasma'],caracol:['Con este había tiempo…','risa'],rana:['¡La que canta de noche!','contenta'],murcielago:['¡Volando! ¡Imposible!','pasma']}
let j=null
const tengo=M=>Object.keys(M.V.hallado.bichos||{}).filter(k=>BICHOS[k])
const polaroid=(d,x,y,k,g,dentro)=>d.en(x,y,k,d=>{const q=(a,b)=>`${(a*cos(g)-b*sin(g)).toFixed(1)} ${(a*sin(g)+b*cos(g)).toFixed(1)}`;d.forma(`M${q(-21,-24)}L${q(21,-24)}L${q(21,26)}L${q(-21,26)}Z`,'#fffdf4').forma(`M${q(-16,-19)}L${q(16,-19)}L${q(16,13)}L${q(-16,13)}Z`,'#a9def2');dentro?.(d)})
// La correa: una cinta por lado, del cuello a la anilla. Va colgada de los prismáticos y se tiende en cada fotograma.
function correa(M){
 const n=16,geo=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array((n+1)*12),3).setUsage(T.DynamicDrawUsage),nor=[],col=[],ix=[],q=new T.Color('#7a4a35'),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3(),inv=new T.Quaternion()
 for(let i=0;i<(n+1)*4;i++){nor.push(0,.2,.98);col.push(q.r,q.g,q.b)}for(const l of [0,1])for(let i=0;i<n;i++){const a=(l*(n+1)+i)*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}
 geo.setAttribute('position',P);geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix)
 const m=new T.Mesh(geo,M.mate);m.name='Correa';m.frustumCulled=false;m.castShadow=true
 // `k`: de colgados del cuello a en los ojos. Los puntos del cuello son del pecho; se llevan al sitio de los prismáticos.
 return {m,tiende(g,k){const e=1/g.scale.x,w=.0062*e;inv.copy(g.quaternion).invert();const aqui=v=>v.sub(g.position).applyQuaternion(inv).multiplyScalar(e);let o=0
  for(const s of [-1,1]){aqui(A.set(s*.055,.440,-.030));aqui(D.set(s*M.mez(.076,.088,k),.456,M.mez(.088,.115,k)));aqui(C.set(s*M.mez(.092,.140,k),M.mez(.330,.450,k),M.mez(.160,.225,k)));B.set(s*.138,.012,-.012)
   for(let i=0;i<=n;i++){const t=i/n,u=1-t,a=u*u*u,d=3*u*u*t,b=3*u*t*t,c=t*t*t,x=A.x*a+D.x*d+C.x*b+B.x*c,y=A.y*a+D.y*d+C.y*b+B.y*c,z=A.z*a+D.z*d+C.z*b+B.z*c;P.setXYZ(o++,x-w,y,z);P.setXYZ(o++,x+w,y,z)}}P.needsUpdate=true}}}
function montar(M){
 const g=M.prop('Prismáticos',({sumar,caja})=>{const tubo=(a,b,l,c,x,y,z)=>sumar(new T.CylinderGeometry(a,b,l,22).rotateX(PI/2),c,x,y,z)
  for(const s of [-1,1]){const x=s*.092
   tubo(.037,.054,.034,'#1f282f',x,0,-.043);tubo(.041,.036,.032,'#41535f',x,0,-.014);tubo(.050,.042,.060,'#2d3a44',x,0,.032)
   sumar(new T.TorusGeometry(.0425,.0036,6,22),'#c9a24a',x,0,.003);sumar(new T.TorusGeometry(.0485,.0056,8,24),'#c9a24a',x,0,.063)
   // El cristal, con el cielo dentro y sus dos destellos.
   sumar(new T.CircleGeometry(.0465,26),'#2f7ea3',x,0,.0632);sumar(new T.CircleGeometry(.034,24),'#62b6d3',x-.004,.006,.0637);sumar(new T.CircleGeometry(.0115,14).scale(1.25,.8,1).rotateZ(.7),'#f2fbff',x-.019,.021,.0643);sumar(new T.CircleGeometry(.0050,10),'#d6f1fb',x+.017,-.017,.0643)
   sumar(new T.TorusGeometry(.0085,.0026,6,12),'#c9a24a',s*.138,.012,-.012)}
  caja('#4a5f6d',0,.010,.040,.104,.018,.030,.004);caja('#33434e',0,.012,.038,.046,.030,.036,.006);tubo(.0140,.0140,.030,'#c9a24a',0,.030,.038);tubo(.0095,.0095,.036,'#8d6d2c',0,.030,.038)},M.lustre)
 const c=correa(M);g.add(c.m)
 return {g,c,k:0,foto:null,t:0,o:[0,1.02,.28,1,0]}}
// Una foto de papel, con la que sacaste tú.
function copia(M,k){const c=document.createElement('canvas');c.width=300;c.height=350;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const pinta=i=>{x.fillStyle='#fdfcf6';x.fillRect(0,0,300,350);x.fillStyle='#a9c9b0';x.fillRect(17,17,266,266);if(i)x.drawImage(i,17,17,266,266);x.fillStyle='#34365a';x.font='400 46px Mano,cursive';x.textAlign='center';x.textBaseline='middle';x.fillText(NOMBRES_BICHOS[k],150,315,264);t.needsUpdate=true};pinta();const f=fotoDe(k);if(f){const i=new Image();i.onload=()=>pinta(i);i.src=f}
 const g=new T.Group(),p=new T.PlaneGeometry(.205,.239),a=new T.Mesh(p,new T.MeshStandardMaterial({map:t,roughness:.42})),b=new T.Mesh(p,new T.MeshStandardMaterial({color:0x2b2d33,roughness:.7}));a.material.onBeforeCompile=b.material.onBeforeCompile=M.cristal.onBeforeCompile;b.rotation.y=PI;b.position.z=-.0012;a.castShadow=true;g.add(a,b);g.name='Foto';return g}
// Con los prismáticos en los ojos hasta que alguien se acerca.
function postura(dt,M,r){
 const b=M.K.gente[MARTI];if(!j||r.ocupa||M.dueno?.(MARTI)===false)return
 if(!b.orden?.espera||r.e.estado===2){if(j.g.parent){M.quitar(j.g);M.pose(MARTI,null)}return}
 const d=M.dist(b.p),mira=d>5.2&&!M.hablaCon(MARTI)?1:0;j.k=M.hacia(j.k,mira,5,dt);j.t+=dt;const k=sv(j.k),y=b.eyes,a=.40*sin(j.t*.31)+.18*sin(j.t*.83),P=M.pecho(MARTI);if(j.g.parent!==P)P.add(j.g)
 M.pose(MARTI,{vuelve:a*k*.6,giro:a*k*.4,nuca:(-.20+.10*sin(j.t*.47))*k,inclina:.05*k,cara:{ceja:.4*k,tuerce:.3*k},mano:s=>k>.01?{k,x:j.o[0]+s*.176*j.o[3]+.02*j.o[4],y:j.o[1]-.060,z:j.o[2]-s*.176*j.o[4]-.036,rx:-2.80,rz:-s*.13,forma:'cuenco',fuera:1,alza:.0}:null})
 // En los ojos, siguiendo a la cabeza, o colgados del cuello.
 const h=M.cabezaDe(MARTI),va=j.va||=new T.Vector3(),qa=j.qa||=new T.Quaternion(),qb=j.qb||=new T.Quaternion();h.updateWorldMatrix(true,false);P.updateWorldMatrix(true,false)
 const alto=j.alto??=(()=>{h.getWorldPosition(va);return b.p.y+y-va.y})();P.worldToLocal(h.localToWorld(va.set(0,alto-.030,.262)));qb.copy(P.getWorldQuaternion(qb)).invert().multiply(h.getWorldQuaternion(qa));qa.setFromEuler(j.eu||=new T.Euler(1.36,0,0));j.g.position.set(va.x*k,M.mez(.185,va.y,k),M.mez(.172,va.z,k));j.g.quaternion.copy(qa).slerp(qb,k);j.g.scale.setScalar(.62+.38*k);j.c.tiende(j.g,k)
 // Dónde quedan, vistos desde sus pies: ahí van las manos.
 h.localToWorld(va.set(0,alto-.030,.262));const X=va.x-b.p.x,Z=va.z-b.p.z,c=cos(b.yaw),q=sin(b.yaw),G=a*k*.9;j.o[0]=X*c-Z*q;j.o[1]=va.y-b.p.y;j.o[2]=X*q+Z*c;j.o[3]=cos(G);j.o[4]=sin(G)}
// Mira las fotos, una detrás de otra.
function crearRepaso(M,r){
 const {K}=M,b=K.gente[MARTI],L=tengo(M),mias=[...L].sort((a,q)=>(fotoDe(q)?1:0)-(fotoDe(a)?1:0)||random()-.5).slice(0,3),s={t:0,i:-1,T:0};let giro=0,foto=null,sale=null,g=0
 const pon=(o,k,dt)=>{for(const n in o)o[n]=M.hacia(o[n],k[n]||0,10,dt)},cara={ceja:0,contenta:0,pasma:0,risa:0,arquea:0}
 const motor={cine:true,despeja:1.4,tecla(e){if(!e.repeat&&s.T>.4)s.pasa=true},
  avanzar(dt){
   s.T+=dt;s.t+=dt;M.mirar(b.p.x,b.p.z,1-exp(-8*dt));const d=M.dist(b.p);if(d>1.25){const q=min(1.6*dt,d-1.25);K.p.x+=(b.p.x-K.p.x)/d*q;K.p.z+=(b.p.z-K.p.z)/d*q;K.p.y=M.suelo(K.p.x,K.p.z);K.anda(1.6,dt)}
   if(s.i<0){if(s.T>.35&&!s.da){s.da=true;M.dice('yo','¡Mira!',{dur:.8,voz:false});M.gesto('yo','ofrece',1);M.sonar('papel')}if(s.T>.9){s.i=0;s.t=0;foto=copia(M,mias[0])}}
   const k=sv((s.T-.55)/.4);if(foto){const e=sv(s.t/.22),v=sv((s.t-.55)/.24)-sv((s.t-1.62)/.16);M.entreManos(MARTI,foto,{alto:.098,lejos:.052,tumba:.12-.30*v});foto.position.y+=.05*(1-e)+.03*sin(v*PI);foto.scale.setScalar(.6+.4*e);foto.rotation.y+=PI*(1-v);s.v=v}
   const [t,c]=DICE[mias[max(0,s.i)]]||['¡Qué buena!','contenta'];pon(cara,s.i<0?{ceja:.8,contenta:.4}:{ceja:c==='ceja'?-1.1:.9,pasma:c==='pasma'?.55*sv((s.t-.15)/.15)*(1-sv((s.t-1.1)/.3)):0,contenta:c==='ceja'?.2:1.2,risa:c==='risa'?.8:0,arquea:c==='pasma'?1:0},dt)
   const ri=c==='risa'&&s.t>.25&&s.t<1.3?sin(s.t*24)*.018:0,ac=c==='pasma'?.05*sv(s.t/.2):0;const V=s.v||0,L0=M.vuelta(g+PI-b.yaw);M.pose(MARTI,{nuca:(.20*(1-V)-.02*V)*k-ac,vuelve:lim(L0,.55)*V,giro:lim(L0,.30)*V,inclina:.05*k+ac+ri,cara,mano:q=>({k,x:q*.118,y:b.eyes-.375+.02*V+ac*.6,z:.330-ac*.5,rx:-1.9,rz:-q*.2,forma:'pinza',fuera:.75,alza:-.5})})
   if(s.i>=0&&s.t>.50&&s.dicho!==s.i){s.dicho=s.i;M.dice(MARTI,t,{dur:1.3});if(c==='risa')M.sonar('risita',{x:b.p.x,z:b.p.z,tono:.8})}
   if(s.i>=0&&(s.t>2.0||s.pasa)){s.pasa=false;const o=foto;M.sonar('papel',{tono:1.1});if(s.i<mias.length-1){M.quitar(o);s.i++;s.t=0;foto=copia(M,mias[s.i])}else{K.soltar();r.fin({oro:tengo(M).length>=9,marca:tengo(M).length})}}
   return 'idle'},
  encuadrar(q,dt){const al=K.camera.aspect<1,l=Math.atan2(b.p.x-K.p.x,b.p.z-K.p.z);if(!motor.puesto){motor.puesto=true;g=M.despejado(b.p.x,b.p.z,l+(sin(l-K.guinada+.6)>0?.62:-.62),2.0,b.p.y)}
   M.encuadre({x:b.p.x,z:b.p.z,y:al?1.02:1.08,giro:g,alto:.04,dist:al?2.15:1.65,fov:al?44:38,dt,k:5})},
  cerrar(){M.quitar(foto);M.pose(MARTI,null);r.ocupa=false;K.lente()}}
 return motor}
export default {
 id:'naturalista',titulo:'El cuaderno de Martí',de:MARTI,donde:'El cruce del pinar',picto:'prismaticos',semilla:41,meta:META,manual:true,espera:true,siempre:true,
 puesto:{x:X,z:Z,rumbo:-2.2},llama:'Chsss… ¡que se va!',
 pide:[{t:'¿La has visto? ¡Una ardilla!',g:'senala'},{t:'Yo los dibujo, pero se me mueven todos.',g:'rasca'},{t:'¿Me traes seis bichos en foto? Acércate despacito.',g:'chiton'}],
 recuerda(M,e,r){if(e.n>=META)return {t:'¿Los tienes? ¡A ver, a ver!',g:'botes',dur:1};const f=M.familia('bichos').f,faltan=f.piezas.filter(k=>!M.V.hallado.bichos?.[k]&&(!f.hora(k)||f.hora(k)==='tarde'===M.K.dia>.5)),k=M.elige(faltan);return {t:k?'Busca bien: '+f.pista(k).charAt(0).toLowerCase()+f.pista(k).slice(1)+'.':M.K.dia>.5?'Prueba de día, que salen otros.':'Prueba de noche, que salen otros.',g:'piensa'}},
 alRecordar(M,e,r){if(e.n<META)return;r.ocupa=true;M.desdeAqui();M.K.motor(crearRepaso(M,r),'')},
 gesto:'viva',alegria:'viva',escribe:n=>n+' bichos',dato:e=>e.marca>META?e.marca+' bichos':'',
 icono:d=>d.en(32,33,1,d=>{for(const s of [-1,1])d.forma(`M${s*4} -14L${s*17} -14L${s*24} 14Q${s*24} 21 ${s*15} 21Q${s*5} 21 ${s*5} 14Z`,'#4a5a68').ovalo(s*14.5,14,7.5,6,'#9ad4e8').forma(`M${s*6} -23L${s*15} -23L${s*17} -14L${s*4} -14Z`,'#33414c');d.forma('M-6 -8L6 -8L6 4L-6 4Z','#e0b04a')}),
 paso:d=>polaroid(d,32,33,1.12,-.06,d=>{d.raya('M-12 8Q-4 -4 3 6Q8 0 13 8','#5aa84a',{g:6}).ovalo(7,-9,4,4,C.amarillo)}),
 dibujo:d=>{cielo(d,C.cielo,.56);sol(d,40,36,13);pino(d,286,206,172);suelo(d,C.hierba,.56)
  monigote(d,MARTI,{x:206,y:214,h:140,cara:'risa',mi:[-30,-62],md:[30,-60]});monigote(d,'yo',{x:92,y:216,h:124,cara:'risa',md:[42,-66],mi:[-20,-44]})
  polaroid(d,150,124,.86,-.16,d=>BICHOS.ardilla(d,2,-4,.40));polaroid(d,248,132,.80,.20,d=>BICHOS.abubilla(d,-1,-3,.42));BICHOS.mariposa(d,132,52,.62);d.ovalo(34,214,30,14,'#b9b4ac');BICHOS.lagartija(d,34,202,.74);BICHOS.caracol(d,276,216,.62);BICHOS.cotorra(d,222,40,.62)},
 musica:{aire:'swing',ritmo:126,acordes:'D G A D',timbre:'flauta',melodia:'F#5 .66, A5 .34, D6 1, B5 .66, A5 .34, G5 1, E5 .66, G5 .34, C#6 .66, B5 .34, A5 1, D6 2'},
 preparar(M){j=montar(M)},
 empezar(M,e,r){r.pon(min(META,tengo(M).length))},
 oir:{halla(M,e,r,o){if(o.familia!=='bichos'||!o.nueva)return;const n=min(META,tengo(M).length),llega=n>=META&&e.n<META;r.pon(n);r.guarda();if(llega)M.luego(4.2,()=>M.dice('yo','¡Ya tengo seis!',{dur:1.6}))}},
 tick(dt,M,e,r){postura(dt,M,r)},fondo(dt,M,e,r){postura(dt,M,r)},
 objetivo(M,e){if(M.K.modo||M.K.activo)return null;if(e.n>=META)return {x:X,z:Z,nombre:'Martí'};const f=M.familia('bichos').f,q=M.fauna.sitio(f.piezas.filter(k=>!M.V.hallado.bichos?.[k]));return q&&M.dist(q)>7?{x:q.x,z:q.z,nombre:f.pista(q.tipo)}:null},
 acabar(M,e,r){r.ocupa=false;M.pose(MARTI,null);M.quitar(j?.g)},
 limpiar(M){if(j)M.quitar(j.g)}
}
