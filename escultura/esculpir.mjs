// node escultura/esculpir.mjs → anahi.bin. Cada pieza se malla en un hilo.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {deflateSync} from 'node:zlib'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {serialize,deserialize} from 'node:v8'
import {tmpdir} from 'node:os'
import {cpus} from 'node:os'
import {fileURLToPath} from 'node:url'
import {join,dirname} from 'node:path'
import {MeshoptSimplifier as S,MeshoptEncoder as E} from 'meshoptimizer'
import {malla,poda,compacta,sombra,gradiente} from './sdf.mjs'
import {HUESOS} from './huesos.mjs'
import * as cuerpo from './cuerpo.mjs'
import * as ropa from './ropa.mjs'
import * as mochila from './mochila.mjs'
import * as pelo from './pelo.mjs'
import * as blusa from './blusa.mjs'
import * as bano from './bano.mjs'
import * as sombrero from './sombrero.mjs'
import * as gafas from './gafas.mjs'
// COLECCION=gente esculpe el vestuario de los vecinos → gente.bin
const GENTE=process.env.COLECCION==='gente',gente=GENTE?await import('./gente.mjs'):null
// Cada malla guarda sus prendas en este orden: así, cada conjunto es un tramo seguido y un solo dibujado.
const ORDEN={piel:['descalza','cuerpo','calzada'],ropa:['banador','munecas','camiseta','bajo','blusa'],pelo:['melena','base','recogido']}
const puesto=p=>{const o=ORDEN[p.g];return o?o.indexOf(p.zona||'bajo'):0}
const piezas=GENTE?gente.piezas:[cuerpo,ropa,blusa,bano,mochila,pelo,sombrero,gafas].flatMap(m=>m.piezas).sort((a,b)=>puesto(a)-puesto(b))
if(GENTE){const o=[...new Set(piezas.map(p=>p.g+p.zona))];piezas.sort((a,b)=>o.indexOf(a.g+a.zona)-o.indexOf(b.g+b.zona))}
const solo=process.env.SOLO&&new RegExp(process.env.SOLO)

// Sombra propia: todo lo que se lleva puesto a la vez, y la mata de pelo como un volumen.
const fuentes=piezas.filter(p=>p.f&&p.sombra!==false&&p.g!=='cristal').map(p=>({f:p.f,c:p.caja,de:p.viste||'paseo'}))
const lejos=(c,x,y,z)=>Math.max(c[0]-x,x-c[3],c[1]-y,y-c[4],c[2]-z,z-c[5])
// La sombra del pelo de los vecinos no mancha la oreja.
const mataGente=(x,y,z)=>Math.max(pelo.bultoAgua(x,y,z)+.010,.080-Math.hypot(Math.abs(x)-.272,y-cuerpo.CABEZA[1]+.050,z+.008))
const JUNTAS={rayas:['siempre','paseo','rayas'],blusa:['siempre','paseo','blusa'],agua:['siempre','agua'],gorro:['gorro'],gafas:['gafas']}
const escena=traje=>{const l=fuentes.filter(q=>(JUNTAS[traje]||['siempre',traje]).includes(q.de)),mata=GENTE?traje==='siempre'?mataGente:null:traje==='rayas'||traje==='blusa'?pelo.bulto:traje==='agua'?pelo.bultoAgua:null;return (x,y,z)=>{
 let d=mata?mata(x,y,z):.3
 for(const {f,c} of l){const e=lejos(c,x,y,z);if(e>=d)continue;const v=f(x,y,z);if(v<d)d=v}
 return d
}}
const tinte=h=>[h>>16&255,h>>8&255,h&255].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})

async function trabaja(p){
 await S.ready;await E.ready
 let m=p.hecha?p.hecha():malla(p.f,p.caja,p.h,p.red)
 const antes=m.i.length/3
 if(p.tira){const v=[];for(let i=0;i<m.p.length;i+=3)v.push(p.tira(m.p[i],m.p[i+1],m.p[i+2]));const I=[];for(let i=0;i<m.i.length;i+=3)if(!(v[m.i[i]]&&v[m.i[i+1]]&&v[m.i[i+2]]))I.push(m.i[i],m.i[i+1],m.i[i+2]);m=compacta({...m,i:I})}
 for(const d of p.bajo||[])m=poda(m,d,p.margen??.004)
 const n=m.p.length/3,W=[],usados=new Set(),X=m.x
 for(let i=0;i<n;i++){const w=X?X.w[i]:p.pesos(m.p[i*3],m.p[i*3+1],m.p[i*3+2]);W.push(w);for(const [b] of w)usados.add(b)}
 const lista=[...usados].slice(0,24),nd=p.dato&&p.pd!==0?3:0,k=3+lista.length+nd,A=new Float32Array(n*k)
 for(let i=0;i<n;i++){for(let e=0;e<3;e++)A[i*k+e]=m.n[i*3+e];for(const [b,w] of W[i]){const j=lista.indexOf(b);if(j>=0)A[i*k+3+j]=w}if(nd){const d=p.datoMalla?m.d.slice(i*3,i*3+3):p.dato(m.p[i*3],m.p[i*3+1],m.p[i*3+2]);for(let e=0;e<3;e++)A[i*k+3+lista.length+e]=d[e]||0}}
 let I=Uint32Array.from(m.i)
 if(p.error)I=S.simplifyWithAttributes(I,Float32Array.from(m.p),3,A,k,[...Array(3).fill(p.pn??.006),...lista.map(()=>p.pw??.03),...Array(nd).fill(p.pd??.01)],null,0,p.error,['ErrorAbsolute',p.cerrado?'LockBorder':'Prune'])[0]
 let F=null;if(p.lejos)F=S.simplifyWithAttributes(I,Float32Array.from(m.p),3,A,k,[...Array(3).fill(.004),...lista.map(()=>.01),...Array(nd).fill(.004)],null,0,p.lejos,['ErrorAbsolute',p.cerrado?'LockBorder':'Prune'])[0]
 // Reordena para la caché de la tarjeta y devuelve cada índice a su vértice.
 const [orden]=E.reorderMesh(I,true,true),vuelta=[];orden.forEach((v,a)=>{if(v!==0xffffffff)vuelta[v]=a})
 m={...m,i:Array.from(I,v=>vuelta[v])};
 // Índices nuevos en orden de uso.
 const r=new Map(),o={p:[],n:[],i:[],w:[],b:[],c:[],d:[],g:[]}
 const color=typeof p.color==='function'?p.color:()=>tinte(p.color??0xffffff)
 for(const a of m.i){
  if(!r.has(a)){
   r.set(a,r.size)
   const x=m.p[a*3],y=m.p[a*3+1],z=m.p[a*3+2],q=[m.n[a*3],m.n[a*3+1],m.n[a*3+2]]
   o.p.push(x,y,z);o.n.push(...q)
   const w=W[a].slice().sort((u,v)=>v[1]-u[1]).slice(0,4),s=w.reduce((t,v)=>t+v[1],0)
   for(let e=0;e<4;e++){o.b.push(w[e]?w[e][0]:0);o.w.push(w[e]?w[e][1]/s:0)}
   if(X){o.c.push(X.c[a*3],0,0);o.d.push(...X.d.slice(a*3,a*3+3));o.g.push(...X.g.slice(a*3,a*3+3))}else{
   const c=p.hebra?[p.hebra(x,y,z)[3],0,0]:color(x,y,z,q);if(p.hebra)o.g.push(...p.hebra(x,y,z).slice(0,3));o.c.push(...(typeof c==='number'?tinte(c):c));const d=m.d?m.d.slice(a*3,a*3+3):p.dato?p.dato(x,y,z):[0,0,0,0];o.d.push(d[0]||0,d[1]||0,d[2]||0)}
  }
  o.i.push(r.get(a))
 }
 if(F)o.f=Array.from(F,a=>r.get(a))
 o.s=p.luz===false?o.p.filter((_,i)=>i%3===0).map(()=>1):sombra(o,escena(GENTE||JUNTAS[p.viste]?p.viste:'rayas'),{largo:p.alcance||.16,fuerza:p.fuerza??1})
 if(p.iguala)for(let i=0;i<o.s.length;i++){const [k,v]=p.iguala(o.p[i*3],o.p[i*3+1],o.p[i*3+2]);if(k>0)o.s[i]+=(v-o.s[i])*k}
 return {...o,antes}
}
if(!isMainThread){
 parentPort.on('message',async j=>{try{const t=Date.now(),r=await trabaja(piezas[j]);r.ms=Date.now()-t;parentPort.postMessage([j,r])}catch(e){parentPort.postMessage([j,null,e.stack])}})
}else{
 // CAMBIA=regex: solo se rehacen esas piezas; las demás salen de la última pasada (para probar deprisa).
 const guardado=join(tmpdir(),'esculpir-'+(GENTE?'gente':'anahi')+'.bin'),clave=p=>[p.g,p.zona,p.n].join('|'),previo=process.env.CAMBIA&&existsSync(guardado)?new Map(deserialize(readFileSync(guardado))):null,cambia=previo&&new RegExp(process.env.CAMBIA),sirve=i=>previo?.has(clave(piezas[i]))&&!cambia.test(piezas[i].n)
 const t0=Date.now(),cola=piezas.map((_,i)=>i).filter(i=>(!solo||solo.test(piezas[i].n))&&!sirve(i)).sort((a,b)=>(piezas[b].costo||1)-(piezas[a].costo||1)),hechas=[]
 await Promise.all(Array.from({length:Math.min(cola.length,Math.max(2,cpus().length-4))},()=>new Promise((ok,mal)=>{
  const w=new Worker(fileURLToPath(import.meta.url)),sig=()=>{const j=cola.shift();if(j===undefined){w.terminate();ok()}else w.postMessage(j)}
  w.on('message',([j,r,e])=>{if(e){console.log('FALLO',piezas[j].n,e);process.exit(1)}hechas[j]=r;sig()});w.on('error',mal);sig()
 })))
 if(previo)piezas.forEach((p,i)=>{if(!hechas[i]&&sirve(i))hechas[i]=previo.get(clave(p))})
 if(!solo)writeFileSync(guardado,serialize(piezas.map((p,i)=>[clave(p),hechas[i]])))
 if(process.env.TIEMPOS)console.log(hechas.map((h,j)=>h&&[h.ms,piezas[j].n]).filter(Boolean).sort((a,b)=>b[0]-a[0]).slice(0,14).map(q=>q[1]+' '+(q[0]/1000).toFixed(1)).join(' · '))
 // Por grupos: cada uno es una malla y un material.
 const grupos={}
 piezas.forEach((p,j)=>{const r=hechas[j];if(!r)return
  const g=grupos[p.g]??={p:[],n:[],i:[],w:[],b:[],c:[],d:[],s:[],z:[],g:[],r:{},piezas:[]},base=g.p.length/3,q=g.r[p.zona||'bajo']??=[g.i.length,0];q[1]+=r.i.length
  for(const k of ['p','n','w','b','c','d','s','g'])for(const v of r[k])g[k].push(v)
  for(const v of r.i)g.i.push(v+base);g.z.push([r.p.length/3,p.tipo||0,p.color??0xffffff])
  g.piezas.push(p.n+' '+r.i.length/3+(r.f?'/'+r.f.length/3:''));if(r.f){const z=g.lejos??={};(z[p.zona]??=[]).push(...r.f.map(v=>v+base))}
 })
 const trozos=[],mapa={}
 let pos=0
 const mete=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);trozos.push(b);const q=[pos,a.length];pos+=b.length;while(pos%4){trozos.push(Buffer.from([0]));pos++}return q}
 let total=0,vt=0
 for(const [nombre,g] of Object.entries(grupos)){
  // Los índices de lejos van detrás de todos los de cerca
  if(g.lejos)for(const [z,l] of Object.entries(g.lejos)){g.r[z+'~']=[g.i.length,l.length];for(const v of l)g.i.push(v)}
  const nv=g.p.length/3,ESC=4000
  const octa=v=>{const O=[];for(let i=0;i<v.length;i+=3){let x=v[i],y=v[i+1],z=v[i+2];const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}O.push(Math.round(x*127),Math.round(y*127))}return O}
  // Cada componente en su propia fila: así se comprime mucho mejor.
  const filas=(v,k,esc,tipo)=>{const n=v.length/k,o=new tipo(v.length);for(let e=0;e<k;e++){let a=0;for(let i=0;i<n;i++){const q=Math.round(v[i*k+e]*esc);o[e*n+i]=q-a;a=q}}return mete(o)}
  const suelto=(v,k,tipo)=>{const n=v.length/k,o=new tipo(v.length);for(let e=0;e<k;e++)for(let i=0;i<n;i++)o[e*n+i]=v[i*k+e];return mete(o)}
  const w=[];for(let i=0;i<nv;i++){const q=g.w.slice(i*4,i*4+4).map(v=>Math.round(v*31));q[0]+=31-q.reduce((a,b)=>a+b);w.push(...q)}
  // Índices: distancia al vértice más nuevo, casi siempre un número pequeño.
  const I=new Int32Array(g.i.length);let alto=0;for(let i=0;i<g.i.length;i++){I[i]=alto-g.i[i];if(g.i[i]===alto)alto++}
  const chico=I.every(v=>v>-32768&&v<32768)
  mapa[nombre]={r:g.r,nv,ni:g.i.length,esc:ESC,p:filas(g.p,3,ESC,Int16Array),n:suelto(octa(g.n),2,Int8Array),w:suelto(w,4,Uint8Array),b:suelto(g.b,4,Uint8Array),
   s:mete(Uint8Array.from(g.s.map(v=>Math.round(v*63)))),z:g.z,d:filas(g.d,3,ESC,Int16Array),i:chico?mete(Int16Array.from(I)):mete(I),corto:chico,
   ...(g.g.length?{g:suelto(octa(g.g),2,Int8Array),c:mete(Uint8Array.from(g.c.filter((_,i)=>i%3===0).map(v=>Math.round(v*255))))}:{})}
  total+=g.i.length/3;vt+=nv
  console.log(nombre.padEnd(10),nv+' v',g.i.length/3+' t',(process.env.LISTA?'· '+g.piezas.join(', '):''))
 }
 // Relieve y sombra de la cara: sobre él se dibujan párpados y labios.
 if(!GENTE){
  const x0=-.21,y0=-.25,h=.005,nx=85,ny=71,Z=[],pt=[],nn=[]
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*h,y=y0+j*h,z=cuerpo.zCara(x,y);Z.push(z);const g=gradiente(cuerpo.rostro,x,y,z);pt.push(x,y+cuerpo.CABEZA[1],z);nn.push(g[0],g[1],g[2])}
  const e=escena('rayas'),S=sombra({p:pt,n:nn},(x,y,z)=>e(x,y,z),{largo:.16,fuerza:1})
  const a=new Int16Array(Z.length);for(let i=0,q=0;i<Z.length;i++){const v=Math.round(Z[i]*16000);a[i]=v-q;q=v}
  mapa.cara={x0,y0,h,nx,ny,z:mete(a),s:mete(Uint8Array.from(S.map(v=>Math.round(v*255))))}
 }
 const cab=Buffer.from(JSON.stringify({huesos:HUESOS.map(h=>[h.n,...h.p.map(v=>+v.toFixed(5)),+h.z.toFixed(5)]),mapa,...(GENTE?{}:pelo.cabecera||{})}))
 const largo=Buffer.alloc(4);largo.writeUInt32LE(cab.length)
 const crudo=Buffer.concat([largo,cab,Buffer.alloc((4-cab.length%4)%4),...trozos]),z=deflateSync(crudo,{level:9})
 writeFileSync(join(dirname(fileURLToPath(import.meta.url)),'..',process.env.SALE||(GENTE?'gente.bin':'anahi.bin')),z)
 console.log('total',vt+' v',total+' t',(crudo.length/1024|0)+' KB →',(z.length/1024|0)+' KB',((Date.now()-t0)/1000).toFixed(1)+' s')
}
