// Un bulto en el suelo hecho del propio suelo: mismo material, mismo color y el mismo grano, así que
// el borde no se ve. `tinte` oscurece o tiñe (un número o [r,g,b]). alto(u,ángulo) da la altura desde el centro (u=0) hasta el borde (u=1).
import * as T from 'three'
const {sin,cos,PI}=Math,R=new T.Raycaster(),baja=new T.Vector3(0,-1,0),v=new T.Vector3(),c=new T.Color();let L=null
// A qué altura se ve el suelo: el que se pinta va a veces un dedo por debajo del que se pisa.
function toca(K,x,z){if(!L){L=[];K.scene.traverse(o=>{if(o.isInstancedMesh&&/^Camping · base/.test(o.name))L.push(o)})}R.set(v.set(x,3,z),baja);R.far=4.5;return R.intersectObjects(L,false)[0]}
export const pisoVisto=(K,x,z)=>toca(K,x,z)?.point.y??K.M?.suelo(x,z)??0
export function bulto(K,x,z,alto,{r=.3,N=30,A=8,ancho=1,giro=0,tinte=null}={}){
 const q=toca(K,x,z);if(!q)return null
 const o=q.object,piso=q.point.y,nivel=o.geometry.attributes.nivelLocal,terreno=L.find(o=>o.geometry.attributes.nivelLocal)?.material;if(!terreno)return null
 // De qué color es el suelo ahí: el de su pieza por el de su vértice.
 c.set(1,1,1);if(o.instanceColor)o.getColorAt(q.instanceId,c);const col=o.geometry.attributes.color;if(col)c.multiply(new T.Color().fromBufferAttribute(col,q.face.a));else if(o.material.color)c.multiply(o.material.color)
 const h=nivel?nivel.getX(q.face.a):piso,p=[],n=[],k=[],m=[],ix=[]
 for(let a=0;a<=A;a++)for(let i=0;i<N;i++){const u=a/A,g=i/N*2*PI,X=sin(g)*u*r*ancho,Z=cos(g)*u*r,y=alto(u,g);p.push(x+X*cos(giro)+Z*sin(giro),piso+(a===A?-.004:y+.002),z-X*sin(giro)+Z*cos(giro));const w=tinte?.(u,g)??1;k.push(...(w.map?w.map((q,j)=>q*[c.r,c.g,c.b][j]):[c.r*w,c.g*w,c.b*w]));m.push(h);if(a){const b=(a-1)*N+i,d=(a-1)*N+(i+1)%N;ix.push(b,b+N,d,d,b+N,d+N)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setAttribute('nivelLocal',new T.Float32BufferAttribute(m,1));g.setIndex(ix);g.computeVertexNormals()
 const e=new T.InstancedMesh(g,terreno,1);e.setMatrixAt(0,new T.Matrix4());e.receiveShadow=true;e.name='Bulto en el suelo';e.quita=()=>{e.parent?.remove(e);g.dispose();e.dispose()};return e}
