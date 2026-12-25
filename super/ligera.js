// Lo que se toca es de verdad; lo que se ve de lejos basta con que lo parezca. Aquí se sacan las versiones ligeras.
import * as T from 'three'
const {round,max,hypot}=Math,V=new T.Vector3(),N3=new T.Matrix3()
// Una pieza con menos triángulos: los puntos que caen en la misma casilla, miran al mismo lado y llevan el mismo
// dibujo se hacen uno, y los triángulos que se quedan sin área se tiran. `n`, casillas a lo largo de su lado mayor.
export function ligera(g,n=11){
 const A=g.attributes,p=A.position,ix=g.index,m=ix?ix.count:p.count;if(!g.boundingBox)g.computeBoundingBox()
 const b=g.boundingBox,s=max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)/n,casas=new Map(),de=new Uint32Array(p.count),C=[],c=(a,k)=>round(a/k)
 for(let i=0;i<p.count;i++){
  const k=[c(p.getX(i)-b.min.x,s),c(p.getY(i)-b.min.y,s),c(p.getZ(i)-b.min.z,s),c(A.normal.getX(i),1.1),c(A.normal.getY(i),1.1),c(A.normal.getZ(i),1.1),A.uv?c(A.uv.getX(i),.03)+'/'+c(A.uv.getY(i),.03):'',A.color?c(A.color.getX(i),.2)+'/'+c(A.color.getY(i),.2)+'/'+c(A.color.getZ(i),.2):''].join()
  let j=casas.get(k);if(j==null){j=C.length;casas.set(k,j);C.push([0,0,0,0,0,0,0,i])}
  const o=C[j];o[0]++;o[1]+=p.getX(i);o[2]+=p.getY(i);o[3]+=p.getZ(i);o[4]+=A.normal.getX(i);o[5]+=A.normal.getY(i);o[6]+=A.normal.getZ(i);de[i]=j
 }
 const I=[],vistos=new Set();for(let i=0;i<m;i+=3){const [x,y,z]=[0,1,2].map(q=>de[ix?ix.getX(i+q):i+q]);if(x===y||y===z||x===z)continue;const k=[x,y,z].sort((a,b)=>a-b).join();if(vistos.has(k))continue;vistos.add(k);I.push(x,y,z)}
 const o=new T.BufferGeometry(),pos=new Float32Array(3*C.length),nor=new Float32Array(3*C.length)
 C.forEach((q,j)=>{pos.set([q[1]/q[0],q[2]/q[0],q[3]/q[0]],3*j);const l=hypot(q[4],q[5],q[6])||1;nor.set([q[4]/l,q[5]/l,q[6]/l],3*j)})
 o.setAttribute('position',new T.BufferAttribute(pos,3));o.setAttribute('normal',new T.BufferAttribute(nor,3))
 for(const k of Object.keys(A)){if(k==='position'||k==='normal')continue;const w=A[k].itemSize,a=new Float32Array(w*C.length);C.forEach((q,j)=>{for(let e=0;e<w;e++)a[w*j+e]=A[k].getComponent(q[7],e)});o.setAttribute(k,new T.BufferAttribute(a,w))}
 o.setIndex(I);o.computeBoundingBox();return o
}
// Muchas copias ya colocadas, en una sola malla: una lista de [geometría ligera, matriz]. Todas con los mismos atributos.
export function hornada(L){
 let nv=0,ni=0;for(const [g] of L){nv+=g.attributes.position.count;ni+=g.index.count}
 const o=new T.BufferGeometry();if(!L.length)return o
 const A=L[0][0].attributes,B={};for(const k of Object.keys(A))B[k]=new Float32Array(nv*A[k].itemSize)
 const I=new (nv>65535?Uint32Array:Uint16Array)(ni);let v=0,i=0
 for(const [g,m] of L){
  const n=g.attributes.position.count,x=g.index.array;N3.getNormalMatrix(m)
  for(const k of Object.keys(A)){const a=g.attributes[k].array;if(k!=='position'&&k!=='normal'){B[k].set(a,v*A[k].itemSize);continue}for(let q=0;q<n;q++){V.fromArray(a,q*3);k==='position'?V.applyMatrix4(m):V.applyMatrix3(N3).normalize();V.toArray(B[k],(v+q)*3)}}
  for(let q=0;q<x.length;q++)I[i+q]=x[q]+v
  v+=n;i+=x.length
 }
 for(const k of Object.keys(B))o.setAttribute(k,new T.BufferAttribute(B[k],A[k].itemSize));o.setIndex(new T.BufferAttribute(I,1));o.computeBoundingSphere();return o
}
