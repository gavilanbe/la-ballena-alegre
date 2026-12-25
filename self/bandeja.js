// La bandeja y todo lo que va encima: gotas del lavavajillas, mantelito, cubiertos y platos.
// Siente cada acelerón, y se lo pasa a lo que lleva: el agua se mece y el flan baila.
import * as T from 'three'
import {rica,obrador,fuente,torno,azar,vitreo,lim,suave,hacia} from './formas.js'
import {cubierto,servilleta} from './comida.js'
import {BANDEJA,PILA,HUECOS} from './medidas.js'
const {min,max,abs,hypot,sin,cos,PI,exp}=Math
const GRANATE='#7a2f28',PERFIL=[[.034,0],[.014,.0015],[.004,.012],[0,.0205],[.0005,.0230],[.0035,.0240],[.0070,.0225],[.0115,.012],[.0175,.0062],[.0215,.0052],[.0215,.0052]]
const tinte=(x,y,z,c)=>{const r=hypot(x/.33,z/.19);if(y>.0215)c.lerp(new T.Color('#b86a56'),.45);return y<.006?.93+.10*sin(x*37+z*21)*sin(z*31):.80+y*9*.9-(r>1?0:0)}
export const cuerpoBandeja=(n=6)=>{const o=obrador();o.pon(fuente(BANDEJA.ancho,BANDEJA.fondo,.052,n>4?PERFIL:PERFIL.filter((p,i)=>[1,3,5,7,9,10].includes(i)),{n,base:true}),GRANATE,0,0,0,1,1,1,0,0,0,.55,tinte);return o.geometria()}
const LLANO=.0056        // donde apoya todo
const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),v3=new T.Vector3(),s3=new T.Vector3()

// Manchas: gotas del suelo, charcos y cercos en el mantel. Un solo dibujo para todas.
export function crearManchas(raiz,n=46){
 const g=(()=>{const P=[0,0,0],I=[];for(let i=0;i<16;i++){const a=i/16*2*PI,r=1+.10*sin(a*3+1)+.07*sin(a*5);P.push(cos(a)*r,0,sin(a)*r)}for(let i=0;i<16;i++)I.push(0,1+(i+1)%16,1+i);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g})()
 const mat=new T.MeshPhongMaterial({color:'#ffffff',transparent:true,opacity:.42,depthWrite:false,shininess:110,specular:'#4a565c',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mat.name='Self · mancha'
 const malla=new T.InstancedMesh(g,mat,n),L=Array.from({length:n},()=>({t:1e3,dur:1}));malla.name='Manchas';malla.frustumCulled=false;malla.renderOrder=2;malla.visible=false;raiz.add(malla);let i=0;const c=new T.Color(),cero=new T.Matrix4().makeScale(0,0,0);for(let k=0;k<n;k++){malla.setMatrixAt(k,cero);malla.setColorAt(k,c.set('#223038'))}
 return {malla,
  pon(x,y,z,r,color='#24323a',dur=14,crece=.12){const k=i=(i+1)%n;Object.assign(L[k],{x,y,z,r,t:0,dur,crece,a:x*91+z*57});malla.setColorAt(k,c.set(color));malla.instanceColor.needsUpdate=true;malla.visible=true},
  avanza(dt){if(!malla.visible)return;let v=0;L.forEach((o,k)=>{if(o.t>o.dur){if(!o.fin){o.fin=true;malla.setMatrixAt(k,cero)}return}o.fin=false;o.t+=dt;v++;const e=o.r*suave(min(1,.35+o.t/o.crece))*(1-suave((o.t-o.dur*.7)/(o.dur*.3)));malla.setMatrixAt(k,m4.compose(v3.set(o.x,o.y,o.z),q4.setFromEuler(e3.set(0,o.a,0)),s3.set(e,1,e*.86)))});malla.instanceMatrix.needsUpdate=true;if(!v)malla.visible=false},
  // Lo que se pasa con el pan o con la servilleta se va en un momento.
  borra(x,z,r){let n=0;for(const o of L)if(o.t<o.dur&&hypot(o.x-x,o.z-z)<r+o.r*.5&&o.dur-o.t>.5){o.t=.7;o.dur=1;n++}return n},
  limpia(){for(const o of L)o.t=1e3;for(let k=0;k<n;k++)malla.setMatrixAt(k,cero);malla.instanceMatrix.needsUpdate=true;malla.visible=false}}
}

// La pila: todas iguales y cada una un poco torcida. `n` cuántas quedan; la de arriba puede temblar.
export function crearPila(raiz){
 const malla=new T.InstancedMesh(cuerpoBandeja(3),rica,PILA.n),az=azar(77),D=Array.from({length:PILA.n},()=>[az(-.006,.006),az(-.008,.008),az(-.025,.025)]);malla.name='Pila de bandejas';malla.receiveShadow=true;raiz.add(malla)
 const o={malla,n:PILA.n,alza:0,ladea:0,alto:k=>PILA.y+k*PILA.paso,desvio:k=>D[k],
  pinta(){malla.count=o.n;for(let k=0;k<o.n;k++){const [x,z,g]=D[k],a=k===o.n-1;malla.setMatrixAt(k,m4.compose(v3.set(PILA.x+x,o.alto(k)+(a?o.alza:0),PILA.z+z),q4.setFromEuler(e3.set(0,g-PI/2,a?o.ladea:0,'YXZ')),s3.set(1,1,1)))}malla.instanceMatrix.needsUpdate=true;malla.boundingSphere=null},
  pon(n){o.n=min(PILA.n,n);o.alza=o.ladea=0;o.pinta()}}
 o.pinta();return o}

export function crearBandeja(raiz,E,avisa){
 const grupo=new T.Group();grupo.name='Bandeja';grupo.visible=false;raiz.add(grupo)
 const caja=new T.Mesh(cuerpoBandeja(),rica);caja.name='Bandeja · cuerpo';caja.receiveShadow=true;caja.castShadow=false;grupo.add(caja)
 // El mantelito: una hoja que planea y se asienta.
 const papel=E.laminas().pon('mantel',0,0,0,.655,.372,PI,-PI/2,0,{nx:14,ny:8,brillo:.03}).malla('Mantelito'),P0=papel.geometry.attributes.position.array.slice(),PA=papel.geometry.attributes.position;papel.visible=false;grupo.add(papel);let onda=0
 const ondula=k=>{if(abs(k-onda)<.002&&k!==0)return;onda=k;for(let i=0;i<PA.count;i++){const x=P0[i*3],z=P0[i*3+2];PA.array[i*3+1]=k*(.030*sin(x*8.5+k*5)+.022*cos(z*13+x*5+k*3))+.0004}PA.needsUpdate=true;papel.geometry.computeVertexNormals()}
 // Gotas del lavavajillas: medias lentejas que se van secando.
 const az=azar(31),N=72,gotas=new T.InstancedMesh(torno([[.0059,0],[.0050,.0016],[.0030,.0031],[0,.0036]],10),vitreo(new T.MeshPhongMaterial({color:'#f6fdff',transparent:true,opacity:.38,shininess:95,specular:'#ffffff',depthWrite:false})),N),G=Array.from({length:N},(_,i)=>({x:az(-.32,.32),z:az(-.18,.18),r:i%5?az(.45,1.1):az(1.2,1.8),v:1}));gotas.name='Gotas';gotas.frustumCulled=false;gotas.renderOrder=3;grupo.add(gotas)
 let mojada=0;const secas=k=>{mojada=k;gotas.visible=k>.01;G.forEach((o,i)=>{const e=o.r*lim(k*1.5-(i%5)*.12)*o.v;gotas.setMatrixAt(i,m4.compose(v3.set(o.x,LLANO+.0006,o.z),q4.identity(),s3.set(e,e<.01?0:.8+.3*e,e*1.15)))});gotas.instanceMatrix.needsUpdate=true}
 // Cubiertos sobre la servilleta
 const cub=new T.Group();cub.name='Cubiertos';cub.visible=false;grupo.add(cub);const serv=new T.Mesh(servilleta(),rica);serv.name='Servilleta';serv.receiveShadow=true;cub.add(serv);const piezas={};['cuchillo','tenedor','cuchara'].forEach((t,i)=>{const m=piezas[t]=new T.Mesh(cubierto(t),rica);m.name=t;m.position.set((1-i)*-.022,.0062,.006);m.rotation.y=PI+(i-1)*.03;cub.add(m)})
 cub.position.set(HUECOS.cubiertos[0],LLANO+.001,HUECOS.cubiertos[1]);cub.rotation.y=.06
 const va=new T.Vector3(),ve=new T.Vector3(),ac=new T.Vector3();let prim=true,tint=0
 const B={grupo,caja,papel,gotas,cub,piezas,platos:[],mojada:0,ax:0,az:0,fuerza:0,ondula,secas,
  // Cubiertos y servilleta, en su sitio, estén en manos de quien estén.
  ordena(){[serv,...Object.values(piezas)].forEach((m,i)=>{for(const c of [...m.children])c.removeFromParent();cub.add(m);m.scale.setScalar(1);m.visible=true;if(!i){m.position.set(0,0,0);m.rotation.set(0,0,0)}else{m.position.set((2-i)*-.022,.0062,.006);m.rotation.set(0,PI+(i-2)*.03,0)}})},
  // Mientras espera arriba de la pila, las gotas ya están en ella.
  moja(x,y,z,g){raiz.add(gotas);gotas.position.set(x,y,z);gotas.rotation.set(0,g,0);secas(1)},
  nueva(){grupo.add(gotas);gotas.position.set(0,0,0);gotas.rotation.set(0,0,0);B.vacia();B.ordena();grupo.visible=true;papel.visible=cub.visible=false;secas(1);ondula(0);prim=true;grupo.rotation.set(0,-PI/2,0,'YXZ');grupo.scale.setScalar(1)},
  // `h`: el hueco. El plato ya puede estar en el mundo: se queda con la bandeja sin moverse de donde está.
  toma(p,h){p.hueco=h;B.platos.push(p);grupo.attach(p.grupo);return B.sitio(h,p)},
  sitio(h){const [a,b]=HUECOS[h];return {x:a,y:LLANO+(h==='mas'?.022:.0008),z:b}},
  // Un punto de la bandeja, en metros del local.
  punto(a,y,b,o=new T.Vector3()){return o.set(a,y,b).applyEuler(grupo.rotation).add(grupo.position)},
  de:h=>B.platos.find(p=>p.hueco===h),
  quita(p){const i=B.platos.indexOf(p);if(i>=0)B.platos.splice(i,1);p.suelta()},
  vacia(){for(const p of B.platos)p.suelta();B.platos=[]},
  // Un golpe a todo: al posarla, al topar. `a`, hacia dónde.
  golpe(v=1,a=0,loza=true){for(const p of B.platos)p.golpe(v,a);if(loza&&B.platos.length&&v>.25)tint=max(tint,.02+v*.02)},
  total:()=>B.platos.reduce((s,p)=>s+(p.precio||0),0),
  avanza(dt){if(!grupo.visible)return
   // Lo que siente: la aceleración, girada a sus ejes. Los saltos de sitio no cuentan.
   if(prim){va.copy(grupo.position);ve.set(0,0,0);prim=false}
   ac.copy(grupo.position).sub(va).divideScalar(max(dt,.004));va.copy(grupo.position);const sx=ac.x-ve.x,sz=ac.z-ve.z;if(hypot(ac.x,ac.z)>6){ve.set(0,0,0);B.ax=B.az=0}else{ve.lerp(ac,1-exp(-30*dt));const g=grupo.rotation.y,x=lim(sx/max(dt,.008)*.62,-13,13),z=lim(sz/max(dt,.008)*.62,-13,13);B.ax=hacia(B.ax,x*cos(g)-z*sin(g),24,dt);B.az=hacia(B.az,x*sin(g)+z*cos(g),24,dt)}
   const ix=-9.8*sin(grupo.rotation.z),iz=9.8*sin(grupo.rotation.x);B.fuerza=hacia(B.fuerza,hypot(B.ax+ix,B.az+iz),5,dt)
   // Ni el cuenco ni el vaso se vuelcan solos: hasta el borde, y vuelve.
   for(const p of B.platos){const T=p.id===1?2.2:p.id===11?4.2:99;p.avanza(dt,lim(B.ax+ix,-T,T)+(p.vx0||0),lim(B.az+iz,-T,T)+(p.vz0||0))}
   if(tint>0&&(tint-=dt)<=0)avisa?.('tintineo')},
  saltar(){prim=true},
  esconde(){B.vacia();B.ordena();grupo.add(gotas);gotas.visible=false;grupo.visible=false}
 }
 secas(0);gotas.visible=false
 return B}
