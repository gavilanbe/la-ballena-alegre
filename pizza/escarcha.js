// Las bolas de masa que suben bajo el trapo de cuadros. Se coge una y el hueco se nota; cuando quedan pocas, salen más.
import * as T from 'three'
import {pieza,materialMasa} from './vista-masa.js'
import {taller,materialTaller,conLuz} from './taller.js'
import {MESA} from './cocina.js'
const {sin,cos,PI}=Math
export function cascaron(grupo,{x=-.955,z=-.70}={}){
 const n=6,mat=conLuz(materialMasa({dato:false})),g=pieza(2,{r:.046,bulto:.05}),malla=new T.InstancedMesh(g,mat,n);malla.name='Bolas de masa';malla.receiveShadow=true;malla.frustumCulled=false
 const sitio=i=>[x-.034+(i%2)*.074,MESA+.052,z-.070+Math.floor(i/2)*.070],m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3(),k=Array(n).fill(1)
 const pinta=()=>{for(let i=0;i<n;i++){const [a,b,c]=sitio(i);q.setFromEuler(new T.Euler(0,i*1.7,0));m.compose(v.set(a,b-.004*(1-k[i]),c),q,s.set(1.02,.80,1.02).multiplyScalar(Math.max(.001,k[i])));malla.setMatrixAt(i,m)}malla.instanceMatrix.needsUpdate=true}
 pinta()
 // El trapo, echado por encima de las de atrás.
 const t=taller(3),p=new T.PlaneGeometry(1,1,10,10);p.rotateX(-PI/2);const P=p.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getZ(i),h=.030*Math.max(0,sin((a+.5)*PI*2-.6)*.5+.5)*(1-Math.abs(b)*1.2)+.012*sin(b*17+a*5),cae=Math.max(0,Math.abs(a)-.36)*.9;P.setXYZ(i,a*.215,.082+h*.8-cae*.36,b*.135)}p.computeVertexNormals();t.poner(p,'#ffffff',0,0,0,1,1,1,{foto:'trapo',sombra:0});p.dispose()
 const trapo=t.malla('Trapo de las bolas',materialTaller());trapo.position.set(x,MESA+.002,z-.055);trapo.rotation.y=.12;grupo.add(malla,trapo)
 let falta=0
 return {malla,trapo,quita(){let i=k.length-1;while(i>=0&&k[i]<.5)i--;if(i>=0){k[i]=0;pinta()}falta=0},
  // La masa sube: las nuevas crecen despacio en su hueco.
  tick(dt){if(k.every(v=>v>=1))return;falta+=dt;if(falta<9)return;let i=0;while(k[i]>=1)i++;k[i]=Math.min(1,k[i]+dt*.22);pinta()}}}
