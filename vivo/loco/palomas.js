// Las palomas de la casa del loco: viven en lo alto de los muros a medio hacer. Un ruido, y arriba todas.
import * as T from 'three'
import {enMundo} from './dentro.js'
const {sin,cos,min,max,abs,PI,random,atan2,hypot,exp,floor}=Math,sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
// Dónde se posan, en los muros de arriba.
const RAMAS=[[-1.35,3.92,-3.38],[-.95,3.86,-3.36],[.35,3.74,-3.38],[-3.9,4.52,-3.36],[4.95,4.80,-3.36],[1.72,5.50,3.52],[-3.5,5.34,4.22],[2.35,5.18,2.86]]
export function crearPalomas(K,M,A){
 const P=[],N=[],C=[],W=[],col=new T.Color(),mete=(g,c,ala=0)=>{const q=g.toNonIndexed();q.computeVertexNormals();const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));const k=typeof c==='function'?c(p.getX(i),p.getY(i),p.getZ(i)):c;col.set(k);C.push(col.r,col.g,col.b);W.push(ala)}g.dispose();q.dispose()}
 const e=(rx,ry,rz,x,y,z,a=9,b=7)=>new T.SphereGeometry(1,a,b).scale(rx,ry,rz).translate(x,y,z)
 mete(e(.052,.050,.105,0,.085,0,10,8),(x,y,z)=>z>.055?'#5f7f86':z<-.05?'#8d929b':'#9aa0a9');mete(e(.028,.030,.030,0,.155,.098),'#5b6672');mete(e(.026,.045,.030,0,.125,.075),(x,y)=>y>.13?'#5b7a72':'#7a6384');mete(new T.ConeGeometry(.007,.026,5).rotateX(PI/2).translate(0,.152,.136),'#3b3836')
 mete(new T.BoxGeometry(.062,.008,.095).translate(0,.080,-.135),(x,y,z)=>z<-.16?'#3f434b':'#8d929b');for(const s of [-1,1]){mete(new T.CylinderGeometry(.004,.004,.05,4).translate(s*.018,.022,.005),'#b5524a');mete(e(.0055,.0055,.0055,s*.025,.160,.106,5,4),'#d3702a')}
 // Las alas: dos paños con su punta, que baten en el sombreador.
 for(const s of [-1,1])for(const [a,b,c,d,k] of [[[.030,.110,.062],[.030,.110,-.072],[.155,.112,-.070],[.150,.112,.050],'#a4aab3'],[[.150,.112,.050],[.155,.112,-.070],[.275,.110,-.085],[.235,.111,.012],'#565b64']]){const q=[a,b,c,a,c,d].map(([x,y,z])=>[x*s,y,z]);if(s<0)q.reverse();for(const v of q){P.push(...v);N.push(0,1,0);col.set(k);C.push(col.r,col.g,col.b);W.push(s)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('ala',new T.Float32BufferAttribute(W,1));const n=RAMAS.length,fase=new Float32Array(n*2);g.setAttribute('bate',new T.InstancedBufferAttribute(fase,2))
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{K.scene.userData.filtroSol?.(s);s.vertexShader='attribute float ala;attribute vec2 bate;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  if(abs(ala)>.5){float w=abs(transformed.x)-.03,a=bate.x*(1.+.35*smoothstep(.10,.2,w)),ab=bate.y;vec3 q=vec3(ala*(.03+w*cos(a)),.110+w*sin(a),transformed.z);vec3 r=vec3(ala*(.046+.012*w),.108-.20*w,-.02+transformed.z*.75-w*.38);transformed=mix(r,q,ab);}`)}
 const malla=new T.InstancedMesh(g,m,n);malla.name='Las palomas de la casa';malla.frustumCulled=false;malla.castShadow=true;K.scene.add(malla)
 const o=new T.Object3D(),L=RAMAS.map((q,i)=>{const p=enMundo(...q);return {i,casa:new T.Vector3(p.x,p.y-.005,p.z),p:new T.Vector3(p.x,p.y,p.z),g:random()*6.3,g0:0,f:'posada',t:random()*5,v:new T.Vector3(),cab:0,giro:0}})
 function vuela(){let k=0;for(const b of L)if(b.f==='posada'){b.f='salta';b.t=-.05*k*random()-.03*k;k++;const a=PI+.6*(random()-.5)+(b.casa.x>112?.5:-.4);b.v.set(sin(a)*2.0,3.4+random(),cos(a)*2.0);b.rumbo=a+(random()-.5)*1.2}if(k>2){M.sonar('palomas',{...enMundo(0,4,-3.3),fuerza:1.3});for(let i=0;i<3;i++)M.motas({x:L[i].casa.x,y:L[i].casa.y+.2,z:L[i].casa.z},{n:3,color:['#e8eaee','#b9bfc8'],vel:.5,sube:.3,cae:.35,roza:1.6,dur:3.2,tam:.030,crece:1,ancho:.3,alfa:.95,forma:'aguja'})}return k}
 // Vuelven cuando ya no hay nadie dando voces.
 function posa(){for(const b of L)if(b.f!=='posada'&&(b.t>14||!M.enPantalla(b.casa.x,b.casa.z,4))){b.f='posada';b.p.copy(b.casa);b.g=b.g0+random()*6;b.t=random()*3}}
 function tick(dt){
  const c=K.camera.position,cerca=hypot(c.x-L[0].casa.x,c.z-L[0].casa.z);malla.visible=cerca<55;if(!malla.visible)return
  for(const b of L){b.t+=dt;let bate=0,ab=0,inc=0,s=1
   if(b.f==='posada'){if((b.cab-=dt)<0){b.cab=M.entre(.5,2.6);b.giro=(random()-.5)*1.4}b.g+=M.vuelta(b.g0+b.giro-b.g)*(1-exp(-9*dt));b.p.copy(b.casa);inc=.06*sin(b.t*2.2+b.i)}
   else if(b.f==='salta'){if(b.t<0){inc=-.2}else{ab=1;const w=b.t*2*PI*(b.t<1.1?7.2:4.6)+b.i;bate=.95*sin(w)+.12;b.v.y+=((b.t<1.4?2.4:.25)-b.v.y)*(1-exp(-1.2*dt));const h=hypot(b.v.x,b.v.z),q=min(8.5,2+3.4*b.t);b.v.x+=(sin(b.rumbo)*q-b.v.x)*(1-exp(-1.4*dt));b.v.z+=(cos(b.rumbo)*q-b.v.z)*(1-exp(-1.4*dt));b.p.addScaledVector(b.v,dt);b.g=atan2(b.v.x,b.v.z);inc=-.35*min(1,b.v.y/3);if(b.t>9||hypot(b.p.x-c.x,b.p.z-c.z)>75)b.f='lejos'}}
   else{s=0;if(b.t>38&&!M.enPantalla(b.casa.x,b.casa.z,4)&&!K.activo){b.f='posada';b.t=0}}
   fase[b.i*2]=bate;fase[b.i*2+1]=ab;o.position.copy(b.p);o.rotation.set(inc,b.g,0,'YXZ');o.scale.setScalar(s*1.15);o.updateMatrix();malla.setMatrixAt(b.i,o.matrix)}
  malla.instanceMatrix.needsUpdate=true;g.attributes.bate.needsUpdate=true}
 for(const b of L)b.g0=b.g=random()*6.3
 return {malla,vuela,posa,tick,limpia(){for(const b of L){b.f='posada';b.p.copy(b.casa)}}}
}
