// La forma de una cabeza, con su pelo y lo que lleve puesto, congelada un momento: para apoyar la masa encima sin que se hunda ni flote.
import * as T from 'three'
const {sqrt,min,max}=Math
// `cabeza`: el hueso; `raiz`: el cuerpo entero, que es quien tiene la malla con el pelo. Todo sale en los ejes de la cabeza.
export function craneo(cabeza,raiz){
 // En sus ojos la cabeza está encogida a nada, y medida así el cuello se iría a kilómetros.
 const talla=cabeza.scale.x;if(talla<.5)cabeza.scale.setScalar(1);raiz.updateWorldMatrix(true,true);const suyos=new Set();cabeza.traverse(o=>suyos.add(o));const inv=cabeza.matrixWorld.clone().invert(),M=new T.Matrix4(),v=new T.Vector3(),P=[],I=[]
 raiz.traverse(o=>{
  if(!o.isMesh||o.userData.masa||/^(Masa|Hilos|Ojos de|Agujas)/.test(o.name)||!o.geometry?.attributes.position)return;for(let q=o;q&&q!==raiz;q=q.parent)if(!q.visible)return
  const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!pos||pos.count>60000)return
  const piel=o.isSkinnedMesh&&g.attributes.skinIndex,W=g.attributes.skinWeight,B=piel&&o.skeleton.bones.map(b=>suyos.has(b));if(!piel&&!suyos.has(o)||o.isInstancedMesh)return
  const vale=i=>{if(!piel)return true;let a=0,k=0;for(let q=0;q<4;q++){const w=W.getComponent(i,q);if(w>a){a=w;k=piel.getComponent(i,q)}}return B[k]}
  M.multiplyMatrices(inv,o.matrixWorld);const mapa=new Map(),pon=i=>{let k=mapa.get(i);if(k==null){o.getVertexPosition(i,v);v.applyMatrix4(M);k=P.length/3;P.push(v.x,v.y,v.z);mapa.set(i,k)}return k},n=ix?ix.count:pos.count,at=i=>ix?ix.getX(i):i,de=g.drawRange.start||0,a=min(n,de+(g.drawRange.count===Infinity?n:g.drawRange.count))
  for(let t=de;t+2<a;t+=3){const x=at(t);if(!vale(x))continue;const y=at(t+1),z=at(t+2);I.push(pon(x),pon(y),pon(z))}})
 if(talla<.5){cabeza.scale.setScalar(talla);cabeza.updateWorldMatrix(false,true)}
 const p=new Float32Array(P),I2=new Uint32Array(I)
 // Por dónde entra una recta: el primer choque, venga del lado que venga.
 function rayo(ox,oy,oz,dx,dy,dz){
  let mejor=1e9,q=-1;for(let t=0;t<I2.length;t+=3){const a=I2[t]*3,b=I2[t+1]*3,c=I2[t+2]*3,ax=p[a],ay=p[a+1],az=p[a+2],e1=p[b]-ax,e2=p[b+1]-ay,e3=p[b+2]-az,f1=p[c]-ax,f2=p[c+1]-ay,f3=p[c+2]-az,px=dy*f3-dz*f2,py=dz*f1-dx*f3,pz=dx*f2-dy*f1,det=e1*px+e2*py+e3*pz;if(det<1e-13&&det>-1e-13)continue
   const k=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*k;if(u<0||u>1)continue;const qx=ty*e3-tz*e2,qy=tz*e1-tx*e3,qz=tx*e2-ty*e1,w=(dx*qx+dy*qy+dz*qz)*k;if(w<0||u+w>1)continue;const d=(f1*qx+f2*qy+f3*qz)*k;if(d>0&&d<mejor){mejor=d;q=t}}
  if(q<0)return null;const a=I2[q]*3,b=I2[q+1]*3,c=I2[q+2]*3,e1=p[b]-p[a],e2=p[b+1]-p[a+1],e3=p[b+2]-p[a+2],f1=p[c]-p[a],f2=p[c+1]-p[a+1],f3=p[c+2]-p[a+2];let x=e2*f3-e3*f2,y=e3*f1-e1*f3,z=e1*f2-e2*f1;const l=sqrt(x*x+y*y+z*z)||1,s=x*dx+y*dy+z*dz>0?-1:1
  return {x:ox+dx*mejor,y:oy+dy*mejor,z:oz+dz*mejor,nx:x/l*s,ny:y/l*s,nz:z/l*s,d:mejor}}
 const alto=rayo(0,.9,.01,0,-1,0)?.y??.2,lado=rayo(.6,alto-.10,.0,-1,0,0)?.x??.17,frente=rayo(0,alto-.10,.7,0,0,-1)?.z??.2
 // El radio de la coronilla: lo que cae desde arriba a 10 cm del centro.
 const h=rayo(.10,.9,.01,0,-1,0),k=h?max(.012,alto-h.y):.03;return {rayo,cima:alto,lado,frente,radio:min(.40,max(.12,(.01+k*k)/(2*k))),caras:I2.length/3,puntos:p,tri:I2}}
