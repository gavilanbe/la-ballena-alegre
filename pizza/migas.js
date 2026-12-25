// Las migas que se caen, y los gorriones que ya las habían visto.
import * as T from 'three'
import {pieza} from './vista-masa.js'
const {min,max,abs,sin,cos,exp,hypot,PI,random}=Math
export function crearMigas(K,M,mat){
 const N=26,L=[],g=pieza(1,{r:1,bulto:.3}),malla=new T.InstancedMesh(g,mat,N),u=new T.Object3D();malla.name='Migas de masa';malla.count=0;malla.frustumCulled=false;malla.castShadow=true;malla.userData.masa=true;K.scene.add(malla)
 const o={L,malla,
  suelta(p,n=3){for(let i=0;i<n;i++){if(L.length>=N)L.shift();const a=random()*6.28,v=.2+.7*random();L.push({x:p.x,y:p.y,z:p.z,vx:cos(a)*v,vy:.4+.8*random(),vz:sin(a)*v,r:.005+.006*random(),g:random()*6,t:0,s:M.suelo(p.x,p.z)+.004})}},
  // Una miga menos: se la ha llevado alguien.
  quita(m){const i=L.indexOf(m);if(i>=0)L.splice(i,1)},
  tick(dt){
   if(!L.length){malla.visible=false;return}malla.visible=true;let n=0;for(let i=L.length-1;i>=0;i--){const m=L[i];m.t+=dt;if(m.t>150||hypot(m.x-K.p.x,m.z-K.p.z)>45){L.splice(i,1);continue}if(m.y>m.s||m.vy>0){m.vy-=9.8*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;if(m.y<m.s){m.y=m.s;m.vy=m.vy<-1?-m.vy*.25:0;m.vx*=.4;m.vz*=.4}}}
   for(const m of L){u.position.set(m.x,m.y+m.r*.5,m.z);u.rotation.set(m.g,m.g*2,0);u.scale.setScalar(m.r);u.updateMatrix();malla.setMatrixAt(n++,u.matrix)}malla.count=n;malla.instanceMatrix.needsUpdate=true},
  limpiar(){L.length=0;malla.visible=false;malla.count=0}}
 return o}
