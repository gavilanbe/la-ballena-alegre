// Una correa: cuelga entre dos enganches (y de un clavo, si lo hay) con su peso y sin estirarse.
import * as T from 'three'
const {sin,cos,PI}=Math
export function crearCorrea({largo=.8,N=17,r=.0055,color='#5b3a28',cara=.55}={}){
 const L=5,p=Array.from({length:N},()=>new T.Vector3()),o=p.map(()=>new T.Vector3()),paso=largo/(N-1),pos=new Float32Array(N*L*3),nor=new Float32Array(N*L*3),ix=[]
 for(let i=0;i<N-1;i++)for(let j=0;j<L;j++){const a=i*L+j,b=i*L+(j+1)%L;ix.push(a,a+L,b,b,a+L,b+L)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setIndex(ix)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.7}));m.frustumCulled=false;m.castShadow=true;m.name='Correa';let puesta=false
 const t=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),d=new T.Vector3()
 return {malla:m,p,suelta(){puesta=false},quita(){m.parent?.remove(m);g.dispose()},
  // a y b: los enganches. clavo: de dónde cuelga por el medio. suelo: hasta dónde puede caer. esquiva(p): lo que no debe atravesar.
  anda(dt,a,b,{clavo=null,suelo=-1e9,esquiva=null}={}){
   const c=N>>1;if(!puesta){puesta=true;for(let i=0;i<N;i++){const k=i/(N-1);p[i].lerpVectors(a,b,k);if(clavo)p[i].copy(i<c?a:b).lerp(clavo,i<c?i/c:(N-1-i)/(N-1-c));else p[i].y-=largo*.35*sin(k*PI);o[i].copy(p[i])}}
   const h=Math.min(dt,1/30);for(let i=0;i<N;i++){d.subVectors(p[i],o[i]).multiplyScalar(.965);o[i].copy(p[i]);p[i].add(d);p[i].y-=9*h*h}
   for(let k=0;k<14;k++){p[0].copy(a);p[N-1].copy(b);if(clavo)p[c].copy(clavo);for(let i=0;i<N-1;i++){d.subVectors(p[i+1],p[i]);const l=d.length()||1e-6,f=(l-paso)/l*.5;d.multiplyScalar(f);p[i].add(d);p[i+1].sub(d)}for(let i=1;i<N-1;i++){if(p[i].y<suelo)p[i].y=suelo;esquiva?.(p[i])}}
   p[0].copy(a);p[N-1].copy(b);if(clavo)p[c].copy(clavo)
   // El tubo, aplastado: más ancho que grueso, como una tira de piel.
   w.set(1,0,0);for(let i=0;i<N;i++){t.subVectors(p[Math.min(N-1,i+1)],p[Math.max(0,i-1)]).normalize();u.copy(w).addScaledVector(t,-w.dot(t));if(u.lengthSq()<1e-5)u.set(0,0,1);u.normalize();w.copy(u);d.crossVectors(t,u);for(let j=0;j<L;j++){const q=j/L*2*PI,x=cos(q)*r*1.7,y=sin(q)*r*cara,n=(i*L+j)*3;pos[n]=p[i].x+u.x*x+d.x*y;pos[n+1]=p[i].y+u.y*x+d.y*y;pos[n+2]=p[i].z+u.z*x+d.z*y;nor[n]=u.x*cos(q)*.4+d.x*sin(q);nor[n+1]=u.y*cos(q)*.4+d.y*sin(q);nor[n+2]=u.z*cos(q)*.4+d.z*sin(q)}}
   g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}}
}
