// Los estantes: seis productos por sección, cada uno en su calle con varias unidades detrás. Al señalarlo se
// adelanta y se vuelve hacia ti; al cogerlo, tu mano se lo lleva a la cesta y los de detrás avanzan a tapar el hueco.
import * as T from 'three'
import {articulos,dinero,recados,secciones} from '../surtido.js'
import {fichas} from './genero.js'
import {ESCALA,PEGADA} from './manos.js'
import {hornada,ligera} from './ligera.js'
import {Muelle,PI,sin,cos,tan,min,max,abs,exp,hypot,floor,sat,suave,mez,frena,pasa,hacia,lim,fijo,entre,random,V} from './comun.js'
// Cada sección: de qué lado se mira (n), el centro, lo que separa las calles y dos filas (la de abajo o delante, la de arriba o detrás).
// `prof`, lo que cabe de fondo; `alza`, desde qué altura se mira; `corto`, cuánto se juntan las calles en vertical.
export const expositores={
 pan:{n:1,x:-6.46,dx:.60,filas:[{y:1.390,z:-4.60,prof:.16,ids:[0,1,12]},{y:1.578,z:-4.885,prof:.17,ids:[18,19,20]}],mira:[1.52,-4.74],alza:.34,lejos:1.18},
 fruta:{n:-1,x:-6.13,dx:.64,filas:[{y:.80,z:1.52,prof:.40,ids:[2,21,22],cajon:1},{y:.968,z:1.76,prof:.5,ids:[3,23,13]}],mira:[.99,1.66],alza:.52,lejos:1.22},
 bebida:{n:1,x:-2.72,dx:.52,filas:[{y:.735,z:2.645,prof:.1,ids:[24,26,5]},{y:.725,z:2.445,prof:.1,ids:[4,14,25]}],mira:[.88,2.42],alza:.80,lejos:1.24,hielo:1},
 desayuno:{n:1,x:-1.776,dx:.57,filas:[{y:1.136,z:-3.045,prof:.42,ids:[7,29,15]},{y:1.555,z:-3.045,prof:.42,ids:[6,28,27]}],mira:[1.44,-3.15],alza:.10,lejos:1.16},
 costa:{n:-1,x:8.29,dx:.60,filas:[{y:.80,z:5.27,prof:.12,ids:[30,31,9]},{y:.945,z:5.52,prof:.14,ids:[8,16,32]}],mira:[1.0,5.42],alza:.40,lejos:1.18},
 helado:{n:1,x:1.3,dx:.50,filas:[{y:.742,z:2.655,prof:.1,ids:[10,33,34]},{y:.742,z:2.43,prof:.1,ids:[11,17,35]}],mira:[.88,2.42],alza:.80,lejos:1.24,hielo:1},
}
// Montones: dónde va cada unidad respecto a la primera, la que se coge. [lado, alto, fondo, giro]
const MONTONES={
 0:[[0,0,.0,.02],[.01,0,-.095,-.03],[-.02,.070,-.050,.05]],
 1:[[0,0,0,.2],[.150,0,-.02,-.5],[-.150,0,-.01,.6],[.075,0,-.115,.3],[-.078,0,-.118,-.3],[.02,.058,-.065,.9]],
 12:[[0,0,0,0],[.02,0,-.075,.5],[-.02,0,-.150,.9],[0,0,-.225,.2]],
 18:[[0,0,0,.3],[.262,0,-.02,1.2],[-.262,0,-.02,2.1]],
 20:[[0,0,0,0],[.03,0,-.052,.1],[-.02,0,-.104,-.1]],
 2:[[0,.055,.0,0],[.125,.05,-.01,1],[-.125,.052,-.01,2],[.065,.03,-.115,3],[-.065,.032,-.115,4],[.0,.105,-.075,2.4],[.13,.095,-.09,5],[-.13,.098,-.09,1.7]],
 21:[[0,-.02,0,0],[.0,.055,-.19,.1],[.2,-.018,.004,.05],[-.2,-.022,.002,-.06],[.2,.055,-.19,0],[-.2,.055,-.188,.1]],
 22:[[0,.03,0,0],[.02,.085,-.17,1],[-.2,.045,-.05,2]],
 3:[[0,0,0,0],[.262,0,-.05,.7],[.12,0,-.235,2.2]],
 23:[[0,0,0,0],[.0,0,-.215,.12],[.0,.165,-.11,-.06]],
 13:[[0,0,0,0],[.12,0,-.10,.4],[-.10,0,-.12,-.4]],
 9:[[0,0,0,0]],8:[[0,0,0,0],[0,.038,-.006,.4]],16:[[0,0,0,0],[.02,0,-.09,.2]],
 24:[[0,0,0,0],[.112,-.01,-.02,1.2],[-.112,-.012,-.025,2],[.055,-.02,-.115,.5]],
 26:[[0,0,0,0],[.105,-.01,-.02,.8],[-.105,-.012,-.02,1.6],[.05,-.02,-.115,.5]],
 5:[[0,0,0,0],[.135,-.01,-.03,.05]],
 4:[[0,0,0,0],[.125,-.02,-.01,1],[-.125,-.03,-.02,2],[.06,-.03,-.13,1.4]],14:[[0,0,0,0],[.125,-.025,-.02,1],[-.125,-.02,-.01,2],[.06,-.03,-.13,1.4]],25:[[0,0,0,0],[.12,-.02,-.02,1],[-.12,-.03,-.01,2],[.06,-.03,-.13,1.4]],
 // Los helados asoman del hielo, de pie y algo caídos hacia atrás.
 10:[[0,0,0,0],[.10,-.02,-.03,.2],[-.10,-.02,-.03,-.2],[.04,-.02,-.10,.1]],33:[[0,0,0,0],[.075,-.02,-.02,.15],[-.075,-.03,-.03,-.1],[.03,-.03,-.09,.1]],34:[[0,0,0,0],[.105,-.02,-.03,.2],[-.105,-.02,-.03,-.2]],
 11:[[0,0,0,0],[.11,-.02,-.03,.2],[-.11,-.02,-.03,-.2]],17:[[0,0,0,0],[0,.145,-.004,.5]],35:[[0,0,0,0],[0,.085,-.006,.08]],
}
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=V(),P2=V(),K1=V(),X=V(),W=V(),R0=V(),R1=V(),X2=V()
export function crearEstante(S,arcon){
 const {genero,tienda,camera}=S,calles=new Map(),vuelos=[],unidad=V(1,1,1)
 let sec='',e=null,fila=[],foco=-1,tecla=false,t=0,coge=null,mira=null,pista=''
 // Los que se quedan donde están aunque les quites el de delante: las sandías no ruedan solas.
 const va=(o,i,m=o.meta)=>o.id===3?i:max(0,i-m)
 const apretado=()=>S.ancho?.665:1
 // Lo que ocupa cada producto en su postura de escaparate.
 const talla=genero.map(m=>{const p=m.userData.pose,b=m.geometry.boundingBox,a=V(1e9,1e9,1e9),z=V(-1e9,-1e9,-1e9);Q.setFromEuler(E.set(p.rx,p.ry,p.rz));for(let i=0;i<8;i++){P.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).multiplyScalar(p.e).applyQuaternion(Q);a.min(P);z.max(P)}return {w:z.x-a.x,h:z.y-a.y,d:z.z-a.z,cy:(z.y+a.y)/2+p.y,cx:(z.x+a.x)/2,cz:(z.z+a.z)/2}})
 for(const [k,x] of Object.entries(expositores))x.filas.forEach((f,r)=>f.ids.forEach((id,c)=>{
  const s=talla[id],n=MONTONES[id]?MONTONES[id].length:max(1,min(4,floor((f.prof+.02)/(s.d*1.05))))
  // Alguno está torcido y uno, del revés.
  const sitios=MONTONES[id]||Array.from({length:n},(_,i)=>[.012*(fijo(id,i)-.5),0,-i*s.d*1.06,.10*(fijo(id,i+9)-.5)+(i===1&&id%5===1?PI:i===2&&id%4===3?.42:0)])
  const lado=MONTONES[id]?[]:Array.from({length:18},()=>[0,0,0,0])
  const inst=n+lado.length>1?new T.InstancedMesh(genero[id].geometry,genero[id].material,n-1+lado.length):null
  if(inst){inst.name='Calle · '+articulos[id].nombre;inst.visible=false;inst.receiveShadow=false;inst.frustumCulled=false;tienda.add(inst)}
  calles.set(id,{id,k,x,f,r,c,n,sitios,lado,inst,alto:s.h+(MONTONES[id]?max(...MONTONES[id].filter(a=>abs(a[0])<s.w*.8).map(a=>a[1])):0),q:sitios.map((_,i)=>new Muelle(i,15+2*fijo(id,i),.58)),meta:0,desde:9,alza:0,gira:0,quieta:false,golpe:new Muelle(0,24,.35),exceso:x.hielo?max(0,f.y+s.h+(MONTONES[id]?max(...MONTONES[id].map(a=>a[1])):0)-.934):0,hondo:0})
 }))
 const origen=(o,v)=>v.set(o.x.x+o.x.n*(o.c-1)*o.x.dx*apretado(),o.f.y,o.f.z)
 const enSitio=(o,q,v)=>{q=lim(q,0,o.n-1);const i=min(o.n-1,floor(q)),j=min(o.n-1,i+1),u=q-i,a=o.sitios[i],b=o.sitios[j],n=o.x.n;origen(o,v);v.x+=n*mez(a[0],b[0],u);v.y+=mez(a[1],b[1],u)-o.hondo;v.z+=n*mez(a[2],b[2],u);return mez(a[3],b[3],u)}
 const vuelta=o=>o.x.n<0?PI:0
 // Bajo el cristal, hundidas en el hielo; cuando la tapa las destapa, asoman y tintinean.
 const tapa=o=>sat(arcon.H[o.k].ab.x)
 function asoma(o){const h=o.exceso*(1-suave((tapa(o)-(o.r?.56:.16))/.38));if(abs(h-o.hondo)<.0004)return;if(h<o.hondo&&o.hondo>.5*o.exceso&&h<=.5*o.exceso){o.golpe.v+=random()<.5?-3.2:3.2;if(o.k===sec&&o.c===1)S.suena(sec==='bebida'?'s:tintin':'s:hielo',{vol:.38,tono:o.r?1.12:.96})}o.hondo=h;o.quieta=false}
 // Los helados y las botellas se tienen algo echados hacia atrás, como en el hielo.
 const tumba=o=>o.x.hielo?-.10-.06*fijo(o.id):0
 function compon(o,m,p,giro,esc=1,cabeceo=0,ladeo=0){const s=genero[o.id].userData.pose;return m.compose(X.set(p.x,p.y+s.y*esc,p.z),Q.setFromEuler(E.set(s.rx+cabeceo,s.ry+giro,s.rz+ladeo,'YXZ')),K1.setScalar(s.e*esc))}
 // Entre calle y calle, más de lo mismo hasta llenar la balda, con algún hueco, alguno torcido y uno del revés.
 function rellena(o){
  if(!o.lado.length)return
  const {f,x,c,id}=o,dx=x.dx*apretado(),w=f.ids.map(i=>MONTONES[i]?{m:max(...MONTONES[i].map(a=>abs(a[0])))+talla[i].w/2+.02}:{m:talla[i].w/2,p:talla[i].w*1.05+.006}),p=w[c].p,np=max(1,min(3,floor((f.prof+.02)/(talla[id].d*1.05)))),borde=x.medio||.88
  const cabe=s=>{const j=c+s;if(j<0||j>2)return min(3,floor((borde-dx-w[c].m)/p+.05));const g=dx-w[c].m-w[j].m;if(!w[j].p)return min(3,floor(g/p));const a=min(3,floor(g*.5/w[c<j?c:j].p+.35));return c<j?a:min(3,floor((g-a*w[j].p)/p))}
  let q=0;for(const s of [-1,1]){const n=cabe(s);for(let a=1;a<=n;a++)for(let i=0;i<np;i++){const z=fijo(id*3+a*s,i+20);if(q>=o.lado.length)break;if(i===0&&z>.86)continue;o.lado[q++]=[s*a*p+.010*(z-.5),0,-i*talla[id].d*1.06-.012*fijo(id+a*s,i),.12*(fijo(id,a*s*7+i)-.5)+(z<.06?PI:z<.14?.5:0),1]}}
  for(;q<o.lado.length;q++)o.lado[q]=[0,0,0,0,0]
 }
 function pintaCalle(o){
  if(!o.inst)return
  for(let i=1;i<o.n;i++){const g=enSitio(o,o.q[i].x,P);o.inst.setMatrixAt(i-1,compon(o,M,P,vuelta(o)+g,1,tumba(o)*(1+.4*sin(i*3+o.id)),o.golpe.x*(.10-.02*i)*(i%2?1:-1)))}
  if(o.puesto!==apretado()){
   // Los de los lados no se mueven: en vertical se quedan solo los que caben.
   o.puesto=apretado();rellena(o);origen(o,P2);o.lado.forEach((a,i)=>{P.set(P2.x+o.x.n*a[0],P2.y+a[1],P2.z+o.x.n*a[2]);compon(o,M,P,vuelta(o)+a[3],a[4]?1:0,tumba(o));o.inst.setMatrixAt(o.n-1+i,M)})}
  o.inst.instanceMatrix.needsUpdate=true
 }
 function posa(id,o,k=1){
  // La primera de la calle, en su balda: se adelanta y se vuelve hacia quien la señala.
  const m=genero[id];if(m.parent!==tienda)tienda.add(m)
  const g=enSitio(o,o.q[0].x,P),a=o.alza,n=o.x.n;P.y+=(o.x.hielo?.085*tapa(o):.032)*a;P.z+=n*(o.x.hielo?.02:.075)*a
  compon(o,M,P,vuelta(o)+g*(1-a)+.30*a*sin(o.gira*1.7),k*(1+.07*a),tumba(o)*(1-a),o.golpe.x*.10);M.decompose(m.position,m.quaternion,m.scale);m.visible=true
 }
 const listaPendiente=()=>{const d=S.datos(),r=recados.findIndex((_,i)=>!(d.sellos&1<<i));return r<0?null:{r,ids:recados[r].slice(1),faltan:recados[r].slice(1).filter(i=>!d.cesta.includes(i))}}
 S.listaPendiente=listaPendiente
 // Unidad a unidad, solo la sección en la que se compra. Las demás son una pieza ligera cada una, con todo lo suyo
 // dentro, y se vuelven a hornear cuando algo cambia: lo que va en la cesta, el ancho de la pantalla o el hielo.
 const lejanas={},finas=[];let ancho=0
 for(const k in expositores){const m=new T.Mesh(new T.BufferGeometry(),genero[0].material);m.name='Estante lejano · '+k;m.visible=false;m.userData.nivelFijo=true;tienda.add(m);lejanas[k]={m,g:[0,1,2].map(()=>m.geometry),sucio:true,calma:1,lejos:0}}
 const mancha=k=>{lejanas[k].sucio=true;lejanas[k].calma=0}
 function hornea(k){
  const L=[],d=S.datos(),l=lejanas[k] // Tres hornadas: la de al lado, la del pasillo siguiente y la de la otra punta de la tienda.
  for(const [id,o] of calles){
   if(o.k!==k)continue
   const g=finas[id]||(finas[id]=[12,7,5].map(n=>ligera(genero[id].geometry,id===30||id===8?n+4:n)));pintaCalle(o);o.quieta=true
   if(o.inst)for(let i=0;i<o.inst.count;i++){const m=new T.Matrix4();o.inst.getMatrixAt(i,m);if(abs(m.determinant())>1e-9)L.push([g,m])}
   if(!d.cesta.includes(id)){o.alza=0;posa(id,o);const q=genero[id];q.visible=false;q.updateMatrix();L.push([g,q.matrix.clone()])}
  }
  l.g.forEach((g,i)=>{g.dispose();l.g[i]=hornada(L.map(([q,m])=>[q[i],m]))});l.m.geometry=l.g[l.lejos];l.sucio=false
 }
 // Fuera del mostrador, lo que no va en la cesta espera en su balda.
 function reponer(dentro,u,dt=0){
  const d=S.datos(),an=apretado();if(an!==ancho){ancho=an;for(const k in lejanas)mancha(k)}
  for(const [id,o] of calles){
   if(o.k===sec)continue
   const m=d.cesta.includes(id)||vuelos.some(v=>v.id===id)?1:0;if(o.meta!==m){o.meta=m;o.q.forEach((q,i)=>q.pon(va(o,i,m)));o.quieta=false;mancha(o.k)}
   if(o.exceso){const h=o.hondo;asoma(o);if(h!==o.hondo)mancha(o.k)}
  }
  let una=false;for(const k in lejanas){const l=lejanas[k];l.calma+=dt;if(k===sec)mancha(k);else if(l.sucio&&l.calma>.25&&dentro&&!una){una=true;hornea(k)}l.m.visible=dentro&&k!==sec&&!l.sucio
   if(l.m.visible){tienda.worldToLocal(P.copy(camera.position));const x=expositores[k],q=hypot(P.x-x.x,P.z-x.filas[0].z),n=q>(l.lejos>1?9:9.6)?2:q>(l.lejos?5:5.6)?1:0;if(n!==l.lejos){l.lejos=n;l.m.geometry=l.g[n]}}}
  for(const [id,o] of calles){
   const si=dentro&&!lejanas[o.k].m.visible;if(o.inst&&o.inst.visible!==si){o.inst.visible=si;o.quieta=false}
   if(si&&o.k!==sec&&!o.quieta){pintaCalle(o);o.quieta=true}
   if(o.meta&&o.k!==sec||d.cesta.includes(id)||vuelos.some(v=>v.id===id))continue
   if(!si)genero[id].visible=false;else if(o.k!==sec){o.alza=0;posa(id,o)}
  }
 }
 // ── La mano sobre cada cosa ──
 // `mano`: dónde va la muñeca para coger algo que está en `p` (mundo), con su medida.
 function manoEn(id,p,cierra,ya,k=1,cuerpo=1){
  const {D,I}=S.manos,f=fichas[id],s=talla[id],r=min(.10,s.w*.5)*k,h=s.h*k,cam=camera.matrixWorld.elements
  const dx=(x,y,z,v)=>v.set(p.x+cam[0]*x+cam[4]*y-cam[8]*z,p.y+cam[1]*x+cam[5]*y-cam[9]*z,p.z+cam[2]*x+cam[6]*y-cam[10]*z)
  // A lo que está al fondo se llega por encima de lo de delante, con el codo en alto.
  if(!expositores[sec]?.hielo)D.alza=I.alza=cuerpo>.3&&calles.get(id)?.r?.8:0
  VA.ya=ya;VA.cuerpo=cuerpo
  if(f.agarre==='dos'){
   const R=min(.15,s.w*.5)*k
   S.manos.lleva(D,dx(R+.019*ESCALA,h*.34,-.052*ESCALA,W),.10,.34,-.12,VA);D.agarra('ancha',cierra)
   // Ya sobre la cesta, la izquierda la suelta y vuelve a por el asa.
   if(cuerpo>.35){S.dosManos=true;S.manos.lleva(I,dx(-R-.019*ESCALA,h*.34,-.052*ESCALA,W),.10,-.34,.12,VA);I.agarra('ancha',cierra)}
  }else if(f.agarre==='arriba'){S.manos.lleva(D,dx(.022*ESCALA,h*.92+.034*ESCALA,-.046*ESCALA,W),-.72,.22,.10,VA);D.agarra('garra',cierra)}
  else{S.manos.lleva(D,dx(r+.0165*ESCALA,min(h*.36,.12),-.050*ESCALA,W),.16,.42,-.05,VA);D.agarra('vaso',cierra)}
 }
 const VA={ya:false,cuerpo:1};S.manoEn=manoEn;S.talla=talla
 // ── Coger y devolver ──
 function llena(){S.grito('¡No cabe más!');S.suena('s:recoloca');S.cestaV.x+=1.6;setTimeout(()=>sec&&S.grito(''),1000)}
 function tomar(id,op={}){
  if(!sec||S.desde<.25||vuelos.some(v=>v.id===id))return
  const d=S.datos(),j=d.cesta.indexOf(id)
  // Lo mordido no se devuelve.
  if(id===0&&j>=0&&(S.mordida||S.pan.activo)){if(!S.pan.activo){S.suena('s:nopasa',{vol:.5});S.alguien('Esa barra ya es tuya, corazón.')}return}
  if(id===3)nudos=null
  const m=genero[id],o=calles.get(id)
  if(j<0){
   if(d.cesta.length>=6)return llena()
   d.cesta.push(id)
   const espera=o.x.hielo&&!op.tiene?arcon.abre(sec):0
   vuelos.push({id,o,va:true,t:op.tiene?.28:-espera,m,q0:new T.Quaternion(),p0:V(),s0:1,hecho:op.tiene?1:0,tiene:op.tiene})
   if(op.tiene){const v=vuelos.at(-1);m.updateWorldMatrix(true,false);m.matrixWorld.decompose(v.p0,v.q0,K1);v.s0=K1.x;v.p1=v.p0.clone();avanzaCalle(o)}
  }else{
   m.updateWorldMatrix(true,false);const v={id,o,va:false,t:0,m,q0:new T.Quaternion(),p0:V()};m.matrixWorld.decompose(v.p0,v.q0,K1);v.s0=K1.x;d.cesta.splice(j,1);vuelos.push(v);S.suena('s:asa',{vol:.6})
  }
  const p=listaPendiente();if(j<0&&p&&!p.faltan.length&&p.ids.includes(id)){setTimeout(()=>{if(sec){S.suena('ding');S.grito('¡Lista completa!','mio')}},420);setTimeout(()=>sec&&S.grito(''),1800)}
  S.save();S.refrescar();pinta()
 }
 function avanzaCalle(o){o.meta=1;o.desde=0;o.quieta=false;if(o.n>1&&o.id!==3)setTimeout(()=>sec&&S.suena(o.x.hielo?'s:hielo':'s:avanza',{vol:.8,en:origen(o,V())}),130)}
 // El arco por el que va lo que se lleva en la mano: por delante de los ojos, pero no encima de la nariz.
 const curva=(a,b,sube,bulto)=>{camera.getWorldDirection(W);K1.lerpVectors(a,b,.5).addScaledVector(W,-.10);K1.y+=sube;const l=max(.56,.44+bulto*.8)-X2.copy(K1).sub(camera.position).dot(W);if(l>0)K1.addScaledVector(W,l)}
 const LISTO=.74,SUELTA=.54,COGE=.21
 function vuela(v,dt){
  const {id,o,m}=v,f=fichas[id],k=S.prefs.quieto?1.7:1,antes=v.t;v.t+=dt*k
  const d=S.datos()
  if(m.parent!==S.scene)S.scene.attach(m)
  if(v.va&&v.t<0){tienda.add(m);posa(id,o);arcon.mano();return}
  if(v.va){
   const j=d.cesta.indexOf(id),es=.92*m.userData.caben*S.cestaK
   if(v.t<COGE&&!v.hecho){tienda.add(m);posa(id,o);m.updateWorldMatrix(true,false);X.setFromMatrixPosition(m.matrixWorld);if(v.mano!==false)manoEn(id,X,.35+.4*sat(v.t/COGE),false);return}
   if(!v.hecho){v.hecho=1;tienda.add(m);posa(id,o);m.updateWorldMatrix(true,false);m.matrixWorld.decompose(v.p0,v.q0,K1);v.s0=K1.x;v.p1=v.p0.clone().add(X.set(0,.065,0)).addScaledVector(camera.getWorldDirection(W),-.10)
    S.suena(f.suena);S.golpe(.25+.6*f.peso);chispas(id,v.p0);avanzaCalle(o);S.scene.attach(m)}
   const arr=suave((v.t-COGE)/.09),lle=suave((v.t-.28)/(SUELTA-.28)),cae=sat((v.t-SUELTA)/(LISTO-SUELTA-.06))
   // De la balda a la boca de la cesta, por delante de los ojos; allí se suelta y cae.
   S.cestaEn(max(0,j),P2);X.copy(P2).setY(P2.y+(.30+.25*talla[id].h)*S.cestaK);curva(v.p1,X,.09,talla[id].w)
   if(v.t<SUELTA){P.lerpVectors(v.p0,v.p1,arr);const a=lle;m.position.set(0,0,0).addScaledVector(P,(1-a)**2).addScaledVector(K1,2*a*(1-a)).addScaledVector(X,a*a)}
   else m.position.lerpVectors(X,P2,cae*cae)
   const e0=m.userData.pose.e,esc=mez(v.s0,es,suave((v.t-.40)/.28)),ap=v.t<.38?1+.10*sin(sat((v.t-COGE)/.14)*PI):1;m.scale.set(esc*(2-ap),esc*ap,esc*(2-ap))
   S.giroCesta(max(0,j),Q);m.quaternion.slerpQuaternions(v.q0,Q,suave((v.t-.26)/.34))
   if(v.t<SUELTA){if(v.mano!==false)manoEn(id,X.copy(m.position),1,true,esc/e0,1-suave((v.t-.28)/.22))}else if(!v.solto){v.solto=1;v.mano=false;S.manos.D.agarra('ancha',.2)}
   if(antes<LISTO-.06&&v.t>=LISTO-.06){S.cae(id);S.pesa(j,f.peso)}
   if(v.t>=LISTO)v.fin=true
  }else{
   // Devolverlo: la mano lo saca de la cesta y lo empuja a su sitio; los de detrás reculan.
   const T1=.10,T2=.44,FIN=.56
   if(antes<T1&&v.t>=T1){S.suena(f.suena,{vol:.8});S.cestaV.y+=.35}
   if(antes<T2-.10&&v.t>=T2-.10){o.meta=0;o.quieta=false}
   enSitio(o,0,X);tienda.localToWorld(X);const s=m.userData.pose;P2.copy(X).setY(X.y+s.y)
   curva(v.p0,P2,.14,talla[id].w);const a=suave((v.t-T1)/(T2-T1))
   m.position.set(0,0,0).addScaledVector(v.p0,(1-a)**2).addScaledVector(K1,2*a*(1-a)).addScaledVector(P2,a*a);const esc=mez(v.s0,s.e,suave((v.t-T1)/.26));m.scale.setScalar(esc)
   Q.setFromEuler(E.set(s.rx+tumba(o),s.ry+vuelta(o),s.rz,'YXZ')).premultiply(tienda.quaternion);m.quaternion.slerpQuaternions(v.q0,Q,a)
   if(v.t<T1)manoEn(id,X.copy(m.position),.6,false,esc/s.e,0);else if(v.t<T2)manoEn(id,X.copy(m.position),1,true,esc/s.e,suave((v.t-T1-.04)/.16));else S.manos.D.agarra('empuja')
   if(antes<T2&&v.t>=T2){S.suena('s:vuelve',{vol:.8+.4*f.peso});S.cae(id,.5,'pone')}
   if(v.t>=FIN){v.fin=true;tienda.add(m)}
  }
 }
 function chispas(id,p){
  const f=articulos[id].seccion,o={pan:{n:7,color:['#e9b765','#c98a48','#fff0cf'],vel:.35,sube:.5,cae:3,tam:.006,suave:0,dur:.6,forma:'trozo'},bebida:{n:9,color:['#ffffff','#dff4fb'],vel:.4,sube:.7,cae:4,tam:.007,suave:0,dur:.5},helado:{n:9,color:['#ffffff','#e6f6fc'],vel:.3,sube:.4,cae:1.4,tam:.010,suave:1,dur:.8},fruta:{n:3,color:['#6fae4c','#8fbf5e'],vel:.3,sube:.5,cae:2,tam:.012,suave:0,dur:.7,forma:'trozo'}}[f]
  if(o)S.motas(p,{alfa:.95,ancho:.05,...o})
 }
 // Rebuscar entre las botellas: se empujan unas a otras.
 S.tintinea=(x,l)=>{let n=0;for(const o of calles.values())if(o.k===sec){const d=abs(origen(o,P2).x-x);if(d<.2){o.golpe.v+=(random()<.5?-1:1)*min(9,l*90)*(1-d/.25);o.quieta=false;n++}}S.suena(sec==='bebida'?n?'s:tintin':'s:hielo':'s:hielo',{tono:entre(.86,1.18),vol:.4+min(.6,l*9)})}
 // ── La sandía se elige a golpecitos: tres iguales por fuera, y una sola que retumba como tiene que retumbar ──
 const TOC={verde:['s:tocVerde','tic, tic','verde'],buena:['s:tocBuena','¡tum, tum!','buena'],pasada:['s:tocPasada','plof, plof','pasada']}
 let puntos=['verde','pasada','buena'],nudos=null,oida=-9
 function llama(i){
  const o=calles.get(3);if(S.datos().cesta.includes(3)||vuelos.some(v=>v.id===3)||nudos&&nudos.t<.34)return
  // La que se toca pasa a ser «la primera»: así es la que se lleva la mano.
  if(i){[o.sitios[0],o.sitios[i]]=[o.sitios[i],o.sitios[0]];[puntos[0],puntos[i]]=[puntos[i],puntos[0]];o.quieta=false}
  nudos={t:0,da:0,cual:puntos[0],veces:(nudos?.veces||0)+1};pinta()}
 function nudillos(dt){
  const n=nudos;if(!n||n.t>.62)return false;const o=calles.get(3),a=n.t;n.t+=dt;posa(3,o);enSitio(o,o.q[0].x,P);P.y+=talla[3].h*.74;P.z+=o.x.n*talla[3].d*.30;P.x+=o.x.n*.028;tienda.localToWorld(P);camera.getWorldDirection(W)
  const g=n.t<.13?.13*(1-n.t/.13):n.t<.40?.042*abs(sin(PI*(n.t-.13)/.135)):.05*suave((n.t-.40)/.2);P.addScaledVector(W,-g*.6);P.y+=g*.8;S.manos.toca(S.manos.D,P,.55,.35,.10,'nudillos')
  for(const [q,h] of [[1,.13],[2,.265],[3,.40]])if(a<h&&n.t>=h&&n.da<q){n.da=q;const c=TOC[n.cual];S.suena(c[0],{tono:entre(.96,1.05)*(q===3?.97:1),vol:q===2?.8:1});S.golpe(.14);o.golpe.v+=(q%2?1:-1)*(n.cual==='buena'?1.5:.8)
   if(q===1){S.grito(c[1],n.cual==='buena'?'mio':'');setTimeout(()=>sec&&S.grito(''),900)}
   if(q===3){oida=t;if(n.veces<=2||n.cual==='buena')S.alguien(n.cual==='buena'?['Esa. Llévate esa y no preguntes.','¿La oyes? Dulce como ella sola.'][n.veces%2]:n.cual==='verde'?'A verde me suena. Dale a otra.':'Uy, esa ya vio pasar San Juan.');pinta()}}
  return true}
 S.sandia=()=>puntos[0]
 // Con el dedo se llama a la que se toca; otra vez en la misma, a la cesta.
 function dedoSandia(ev){const o=calles.get(3),r={x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2};let m=0,q=1e9;for(let i=0;i<o.n;i++){enSitio(o,i,P2);P2.y+=.1;const d=S.dista(r,P2.clone());if(d<q){q=d;m=i}}if(!m&&t-oida<2.6)tomar(3);else llama(m)}
 // Con teclas: toc, toc, y si no es la buena, a la siguiente; cuando retumba, se coge.
 function teclaSandia(){if(nudos&&nudos.t<.5)return;const cayo=t-oida<4&&nudos;if(cayo&&nudos.cual==='buena')return tomar(3);llama(cayo?nudos.veces%2+1:0)}
 // ── Mirar de cerca: si se mantiene pulsado, se queda en la mano y gira con el dedo ──
 function agarra(id,ev){if(vuelos.some(v=>v.id===id)||S.datos().cesta.includes(id))return;coge={id,desde:t,x:ev.clientX,y:ev.clientY,ux:ev.clientX,uy:ev.clientY,gx:0,gy:0,k:0,lejos:0}}
 function arrastra(ev){if(!coge)return;coge.gx+=(ev.clientX-coge.ux)*.011;coge.gy=lim(coge.gy+(ev.clientY-coge.uy)*.007,-.7,.7);coge.ux=ev.clientX;coge.uy=ev.clientY;coge.lejos=max(coge.lejos,hypot(ev.clientX-coge.x,ev.clientY-coge.y));if(coge.lejos>26&&!coge.en)coge.desde=-9}
 function deja(ev,cancela){
  const c=coge;coge=null;if(!c)return false;if(!c.en)return false
  const vuelve=cancela||c.lejos>60&&ev.clientY<innerHeight*.60&&!(S.ancho?false:ev.clientX<innerWidth*.30&&ev.clientY>innerHeight*.5)
  const o=calles.get(c.id);if(vuelve){vuelos.push({id:c.id,o,va:false,t:.08,m:genero[c.id],p0:genero[c.id].position.clone(),q0:genero[c.id].quaternion.clone(),s0:genero[c.id].scale.x});o.meta=0}else tomar(c.id,{tiene:true})
  mira=null;return true
 }
 function enLaMano(dt){
  const c=coge;if(!c)return
  if(!c.en){if(t-c.desde<.23)return;/* En el arcón, primero se corre la tapa. */if(expositores[sec].hielo&&arcon.tapada){arcon.abre(sec);return}c.en=true;const o=calles.get(c.id);S.suena(fichas[c.id].suena);S.golpe(.3);posa(c.id,o);const m=genero[c.id];m.updateWorldMatrix(true,false);S.scene.attach(m);c.p0=m.position.clone();c.q0=m.quaternion.clone();mira=c.id}
  c.k=min(1,c.k+dt/.22);const m=genero[c.id],s=m.userData.pose,a=suave(c.k),x=(c.ux/innerWidth*2-1),y=1-c.uy/innerHeight*2,D=.62,h=D*tan(camera.fov*PI/360)
  // Delante de la cara, siguiendo al dedo, con la etiqueta hacia ti.
  P.set(x*h*camera.aspect*.62,y*h*.55-.02-.42*talla[c.id].h,-D).applyMatrix4(camera.matrixWorld);m.position.lerpVectors(c.p0,P,a)
  Q.setFromEuler(E.set(s.rx+c.gy,s.ry+c.gx+.12*sin(t*1.3),s.rz,'YXZ')).premultiply(camera.quaternion);m.quaternion.slerpQuaternions(c.q0,Q,a);m.scale.setScalar(s.e*mez(1,.82,a))
  manoEn(c.id,X.copy(m.position),1,c.k>.5,.82,1-a)
 }
 // ── Etiquetas, teclas y botones ──
 const orden=()=>{const x=expositores[sec];return [...x.filas[1].ids,...x.filas[0].ids]}
 function pinta(){
  const d=S.datos(),n=d.cesta.length,p=listaPendiente(),{ui}=S
  ui.titulo.textContent=secciones[sec][0]
  ui.sumaTienda.innerHTML=`<small>${n}/6</small>${dinero(d.cesta.reduce((s,i)=>s+articulos[i].precio,0))}`
  for(const [j,{id,b}] of fila.entries()){
   const en=d.cesta.includes(id),a=articulos[id]
   b.setAttribute('aria-pressed',en);b.classList.toggle('llena',!en&&n>=6);b.classList.toggle('pedido',!!p?.faltan.includes(id))
   b.innerHTML=`<span><kbd>${j+1}</kbd><b>${a.nombre}${id===3&&!en?`<small>${nudos?TOC[nudos.cual][2]:'toc, toc'}</small>`:''}</b><em>${en?'En la cesta':dinero(a.precio)}</em></span>`
  }
  const aqui=p?.faltan.some(i=>articulos[i].seccion===sec),q=p?.faltan.find(i=>articulos[i].seccion!==sec)
  e.sigue=!aqui&&q!=null?articulos[q].seccion:p&&!p.faltan.length||!p&&n?'caja':''
  S.boton(e.sigue==='caja'?'euro':'caminar',e.sigue==='caja'?'Ir a caja':e.sigue?secciones[e.sigue][0]:'Seguir')
  S.nota(p)
 }
 const apunta=(i,con)=>{if(foco!==i){foco=i;tecla=!!con;if(i>=0)S.suena('s:gira',{tono:.94+.03*i})}}
 function empieza(ev){
  e=ev;sec=e.seccion;nudos=null;oida=-9;if(sec==='fruta'&&!S.datos().cesta.includes(3))puntos=[['verde','pasada','buena'],['pasada','buena','verde'],['verde','buena','pasada'],['pasada','verde','buena']][random()*4|0];S.manos.D.alza=expositores[sec].hielo?1:0;S.ui.el.classList.toggle('hielo',!!expositores[sec].hielo);t=0;foco=-1;tecla=false;coge=null
  fila=S.etiquetas(orden().map(id=>({id})))
  for(const [i,o] of fila.entries()){
   const b=o.b;b.dataset.tomar=o.id;let salto=-9
   /* El botón es más ancho que su cartelito: lo de fuera es el producto. */const fuera=ev=>{const q=b.firstElementChild.getBoundingClientRect();return ev.clientX<q.left||ev.clientX>q.right||ev.clientY<q.top||ev.clientY>q.bottom};b.onclick=ev=>{if(t-salto<=.3)return;if(o.id===3&&ev.detail&&fuera(ev)&&!S.datos().cesta.includes(3))dedoSandia(ev);else tomar(o.id)};b.onpointerenter=ev=>{if(ev.pointerType!=='touch')apunta(i)};b.onpointerleave=()=>{if(!coge&&!tecla)apunta(-1)};b.onfocus=()=>{if(b.matches(':focus-visible'))apunta(i,true)}
   b.onpointerdown=ev=>{if(ev.button>0)return;/* El tirador de la tapa pasa por delante de las botellas. */if(expositores[sec].hielo&&fuera(ev)&&arcon.enAsa(ev)){ev.alFondo=true;return}try{b.setPointerCapture(ev.pointerId)}catch{}apunta(i);agarra(o.id,ev)};b.onpointermove=ev=>arrastra(ev);b.onpointerup=ev=>{if(deja(ev))salto=t;if(ev.pointerType==='touch')apunta(-1)};b.onpointercancel=ev=>{if(deja(ev,true))salto=t}
  }
  if(expositores[sec].hielo)arcon.empieza(sec)
  const d=S.datos();for(const o of calles.values())if(o.k===sec){o.meta=d.cesta.includes(o.id)?1:0;o.q.forEach((q,i)=>q.pon(va(o,i)));o.quieta=false;o.alza=0}
  pinta()
 }
 function acaba(){
  if(!sec)return
  if(expositores[sec].hielo)arcon.acaba()
  if(coge?.en){const m=genero[coge.id];tienda.add(m)}coge=null
  // Lo que iba por el aire llega de golpe: a la cesta o a su sitio.
  for(const v of vuelos)if(v.m.parent!==tienda)tienda.add(v.m)
  vuelos.length=0;for(const o of calles.values())if(o.k===sec){o.alza=0;o.golpe.pon(0);o.meta=S.datos().cesta.includes(o.id)?1:0;o.q.forEach((q,i)=>q.pon(va(o,i)));o.quieta=false}
  sec='';fila=[];foco=-1
 }
 function teclea(c){
  const n=/^(Digit|Numpad)[1-6]$/.test(c)?+c.at(-1)-1:-1
  if(n>=0){if(fila[n]){apunta(n,true);tomar(fila[n].id)}return true}
  const mv={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-3,KeyW:-3,ArrowDown:3,KeyS:3}[c]
  if(mv){let i=foco<0?mv<0?2:0:foco+mv;if(i<0||i>5)i=foco<0?0:foco;apunta(i,true);return true}
  if(c==='Space'||c==='Enter'){if(foco>=0&&fila[foco].id===3&&!S.datos().cesta.includes(3))teclaSandia();else if(foco>=0)tomar(fila[foco].id);else if(!expositores[sec].hielo||!arcon.tecla())S.principal();return true}
  if(c==='KeyE'){S.principal();return true}
 }
 function vista(v){
  const x=expositores[sec],an=S.ancho,ba=S.bajo,l=x.lejos*(an?1.20:1),[y,z]=x.mira,lado=S.huecos.lado/innerWidth
  const medio=x.dx*apretado()+(an?.155:ba?.30:.40);v.fov=lim(2*Math.atan(medio/l/camera.aspect/(1-lado))*180/PI,an?46:ba?52:36,an?80:66);v.plano=sec
  const cy=y-(an?.10-S.huecos.sube*(x.hielo?.3:1)*Math.tan(v.fov*PI/360)*l:ba?.02:.07)
  // En un móvil tumbado el género se hace a la izquierda: la nota y los botones van en columna, junto al pulgar.
  v.mira.set(x.x-(an?0:x.n*(ba?-lado*Math.tan(v.fov*PI/360)*camera.aspect*l:.05)),cy,z);v.ojo.set(v.mira.x,cy+l*sin(x.alza),z+x.n*l*cos(x.alza))
 }
 function avanza(dt){
  t+=dt
  for(const o of calles.values()){if(o.k!==sec)continue
   const i=fila.findIndex(f=>f.id===o.id),q=foco===i&&!vuelos.some(v=>v.id===o.id)?1:0;o.alza=hacia(o.alza,q,q?13:9,dt);if(q)o.gira+=dt;else o.gira*=exp(-4*dt)
   o.desde+=dt;let mueve=false;for(let j=0;j<o.n;j++){const m=va(o,j),b=o.q[j];if(o.desde<.10+.05*j&&o.meta)continue;if(abs(b.x-m)>.0008||abs(b.v)>.002){b.va(m,dt);mueve=true}}
   if(abs(o.golpe.x)>.001||abs(o.golpe.v)>.01){o.golpe.va(0,dt);mueve=true}else o.golpe.pon(0)
   if(mueve||!o.quieta){pintaCalle(o);o.quieta=!mueve}}
 }
 const libreMano=()=>!vuelos.some(v=>v.mano!==false&&(!v.va||v.t<SUELTA))&&!coge?.en
 function coloca(dt){
  const d=S.datos();for(const v of [...vuelos]){vuela(v,dt);if(v.fin)vuelos.splice(vuelos.indexOf(v),1)}
  // Solo una mano: el último que se pide se la lleva; los anteriores ya van por el aire.
  const con=vuelos.filter(v=>v.mano!==false);for(const v of con.slice(0,-1))v.mano=false
  enLaMano(dt)
  for(const o of calles.values())if(o.k===sec&&!d.cesta.includes(o.id)&&!vuelos.some(v=>v.id===o.id)&&!(coge?.en&&coge.id===o.id))posa(o.id,o)
  if(nudillos(dt))return
  if(libreMano()){
   // La mano curiosea: va hacia lo que se señala, sin llegar a taparlo y sin que te eches encima (la vista no se mueve de donde apuntas).
   const o=foco>=0&&fila[foco]&&!d.cesta.includes(fila[foco].id)?calles.get(fila[foco].id):null,{D}=S.manos
   if(expositores[sec].hielo&&arcon.mano())return
   if(o){enSitio(o,0,P);P.y+=talla[o.id].h*.35;tienda.localToWorld(P);camera.getWorldDirection(W);P.addScaledVector(W,-.17);const c=camera.matrixWorld.elements,l=S.ancho?.09:.13;P.x+=c[0]*l-c[4]*.10;P.y+=c[1]*l-c[5]*.10;P.z+=c[2]*l-c[6]*.10;S.manos.lleva(D,P,.42,.30,-.10,PEGADA);D.agarra('tranquila',.8)}
   else S.reposaMano()
  }
 }
 function rotula(){
  const x=expositores[sec],H=innerHeight,v0=R0,v1=R1,hu=S.huecos;if(!x)return
  // En el arcón, los tres del fondo a la misma altura, midan lo que midan.
  let fondo=0;if(x.hielo)for(const f of fila){const o=calles.get(f.id);if(o.r)fondo=max(fondo,o.alto)}
  const L=innerWidth-hu.lado,ido=S.cuerpo.va.length(),quieta=ido<.02,k=1-sat((ido-.02)/.12)
  for(const f of fila){
   const {id,b}=f,o=calles.get(id);if(f.turno!==hu.turno){f.turno=hu.turno;f.h=b.offsetHeight}
   origen(o,v0);const hi=x.hielo,alto=o.alto,atras=f.atras=!!(o.r&&(hi||x.filas[1].z*x.n<x.filas[0].z*x.n-.1))
   // Delante, el precio va en el canto de la balda; detrás, en un cartelito por encima.
   v1.copy(v0);if(atras)v0.y+=(hi?fondo:alto)+.035;else if(hi){v0.set(v0.x,.938,2.812);v1.y+=alto}else{v0.y-=.012;v0.z+=x.n*(o.f.cajon?.04:.02);v1.y+=alto}
   const paso=x.dx*apretado(),d0=S.px(tienda.localToWorld(v0));v0.project(camera);tienda.localToWorld(v1).project(camera)
   f.w=min(230,paso*d0*.94,(L-8)/o.f.ids.length-6);f.px=(v0.x+1)/2*innerWidth-f.w/2;f.py=(1-v0.y)/2*H-(atras?f.h:0);f.hh=abs(v1.y-v0.y)*H/2;/* Con el cuerpo echado hacia algo, los rótulos se van con el género y dejan de esquivar: si no, bailan. */if(!quieta&&f.dx!=null){f.x=f.px+f.dx*k;f.y=f.py+f.dy*k}else{const q=hu.libra(f.px,f.py,f.w,f.h);f.x=q.x;f.y=q.y}
  }
  // Los de una misma balda se hacen sitio entre ellos: ningún precio debajo de otro.
  if(quieta||fila[0]?.dx==null)for(let r=0;r<fila.length;r+=3){const n=min(3,fila.length-r);for(let i=1;i<n;i++){const a=fila[r+i-1],b=fila[r+i];if(abs(a.y-b.y)<b.h)b.x=max(b.x,a.x+a.w+5)}
   const u=fila[r+n-1];if(u.x+u.w>L-4){u.x=L-4-u.w;for(let i=n-1;i>0;i--){const a=fila[r+i-1],b=fila[r+i];if(abs(a.y-b.y)<b.h)a.x=max(4,min(a.x,b.x-a.w-5))}}}
  for(const f of fila){if(quieta||f.dx==null){f.dx=f.x-f.px;f.dy=f.y-f.py}let va=false;for(const v of vuelos)if(v.id===f.id)va=true;if(va!==!!f.va)f.b.classList.toggle('va',f.va=va);/* Mientras la mano lo coge, su cartelito no se pone delante. */
   const {b,x,y,w,hh,atras}=f,X=Math.round(x*2),Y=Math.round(y*2),W2=Math.round(w),A=Math.round(hh);if(f.X===X&&f.Y===Y&&f.W2===W2&&f.A===A)continue;f.X=X;f.Y=Y;f.W2=W2;f.A=A
   // Si el cartelito se aparta, lo que se toca del producto se queda en el producto.
   b.style.setProperty('--tx',(f.px-x).toFixed(0)+'px');b.style.setProperty('--ty',(f.py-y).toFixed(0)+'px')
   b.classList.toggle('encima',atras);b.style.transform=`translate(${x.toFixed(1)}px,${(y+(atras?f.h:0)).toFixed(1)}px)`;b.style.width=w.toFixed(0)+'px';b.style.setProperty('--sube',(atras?0:hh).toFixed(0)+'px');b.style.setProperty('--baja',(atras?hh:0).toFixed(0)+'px')
  }
 }
 return {empieza,acaba,avanza,coloca,vista,teclea,pinta,rotula,reponer,tomar,llama,conCesta:true,get cercaCesta(){return expositores[sec]?.hielo?.64:.70},get cestaFuera(){return expositores[sec]?.hielo?1:0},
  pulsa:r=>expositores[sec]?.hielo&&arcon.pulsa(r),mueve:r=>expositores[sec]?.hielo&&arcon.mueve(r),suelta:()=>expositores[sec]?.hielo&&arcon.suelta(),levanta:c=>(c==='Space'||c==='Enter')&&expositores[sec]?.hielo&&arcon.levanta(),calles,talla,origen,enSitio,posa,
  principal(){const k=e.sigue;S.salir();if(k)S.siguiente(k)},vuela:id=>vuelos.some(v=>v.id===id),get vuelos(){return vuelos},get seccion(){return sec},get foco(){return foco},get mirando(){return coge?.en?coge.id:-1}}
}
