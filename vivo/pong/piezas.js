// Las cosas de la mesa: palas, red que se mueve, estela, marcas de bote y chispas de cera.
import * as T from 'three'
import {deshace} from '../../luz-personas.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {LARGO} from './postura.js'
import {L,W,SUP,RED,R} from './pelota.js'
const {PI,sin,cos,min,max,abs,hypot,exp,random}=Math
const pinta=(g,c)=>{const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));if(g.attributes.uv)g.deleteAttribute('uv');return g.index?g.toNonIndexed():g}
// El eje del mango es y, la goma mira a ±x: por la palma, la del color de cada cual; por el dorso, negra.
export function hacerPala(color='#df3327'){
 const p=[],canto=[],Y=-LARGO,rx=.0875,ry=.093
 const forma=(corte,k=1)=>{const s=new T.Shape(),n=40;for(let i=0;i<=n;i++){const a=PI/2+i/n*2*PI,x=cos(a)*rx*k,y=min(corte,sin(a)*ry*k);i?s.lineTo(x,y):s.moveTo(x,y)}return s}
 const plancha=(s,g,c,x,b=.0016)=>p.push(pinta(new T.ExtrudeGeometry(s,{depth:g,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:8}).translate(0,0,-g/2).rotateY(PI/2).translate(x,Y,0),c))
 // La madera, con su garganta en cuña hacia el mango.
 plancha(forma(9),.0065,'#e8c587',0);const cu=new T.Shape();cu.moveTo(-.052,.062);cu.quadraticCurveTo(-.020,.092,-.0135,.118);cu.lineTo(.0135,.118);cu.quadraticCurveTo(.020,.092,.052,.062);cu.closePath();plancha(cu,.0068,'#dcb471',0)
 plancha(forma(.066,.985),.0032,color,.0068,.001);plancha(forma(.066,.985),.0032,'#262a31',-.0068,.001)
 const cinta=new T.TorusGeometry(1,.052,5,44).scale(rx*1.012,ry*1.012,.075).rotateY(PI/2).translate(0,Y,0);p.push(pinta(cinta,'#2b303b'))
 // El mango acampanado, de dos maderas.
 for(const s of [-1,1])p.push(pinta(new T.LatheGeometry([[0,-.152],[.0118,-.150],[.0125,-.120],[.0118,-.075],[.0142,-.030],[.0160,-.014],[.0150,-.010],[0,-.009]].map(([x,y])=>new T.Vector2(x,y)),14,s>0?0:PI,PI).scale(1,1,1.18),s>0?'#b9783f':'#a4632f'))
 p.push(pinta(new T.CylinderGeometry(.0128,.0128,.010,14).scale(1,1,1.2).translate(0,-.104,0),color))
 const m=new T.Mesh(mergeGeometries(p),new T.MeshStandardMaterial({vertexColors:true,roughness:.52}));m.material.onBeforeCompile=deshace;m.castShadow=true;m.name='Pala';return m
}
// La red: quieta es la de la mesa; al tocarla, se dibuja encima y ondea.
export function hacerRed(){
 const nz=40,ny=5,pos=[],idx=[],A=W+.045,g=new T.BufferGeometry(),at=(i,j)=>i*(ny+1)+j
 for(let i=0;i<=nz;i++)for(let j=0;j<=ny;j++)pos.push(0,SUP+.012+(RED-.012-SUP)*j/ny,-A+2*A*i/nz)
 for(let i=0;i<=nz;i++)for(let j=0;j<=ny;j++){if(j<ny)idx.push(at(i,j),at(i,j+1));if(i<nz)idx.push(at(i,j),at(i+1,j))}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);const m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#24483f'})),base=pos.slice(),grupo=new T.Group();grupo.add(m)
 const cinta=new T.Mesh(new T.PlaneGeometry(1,1,nz,1),new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:.7}));grupo.add(cinta);cinta.frustumCulled=m.frustumCulled=false
 let f=0,t=0,v=0;grupo.visible=false
 return {grupo,toca(v0,fuerza){v=v0;f=max(f,min(1,fuerza));t=0},avanza(dt){
  if(f<=.004){grupo.visible=false;return}t+=dt;f*=exp(-3.4*dt);grupo.visible=true;const P=g.attributes.position,C=cinta.geometry.attributes.position
  const onda=(z,h)=>.075*f*h*sin(26*t-7*abs(z-v))*exp(-1.1*abs(z-v))*(1-(z/A)**6)
  for(let i=0;i<P.count;i++){const z=base[i*3+2],h=(base[i*3+1]-SUP)/(RED-SUP);P.setX(i,onda(z,h))}P.needsUpdate=true
  for(let i=0;i<=nz;i++){const z=-A+2*A*i/nz,x=onda(z,1);C.setXYZ(i,x*1.02+.0085*0,RED-.001,z);C.setXYZ(i+nz+1,x*.86,RED-.030,z)}C.needsUpdate=true}}
}
// La estela, teñida por el efecto: naranja la liftada, azul la cortada.
export function hacerEstela(n=20){
 const g=new T.BufferGeometry(),P=new Float32Array(n*6),C=new Float32Array(n*8),idx=[];for(let i=0;i<n-1;i++)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,4));g.setIndex(idx)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.frustumCulled=false;m.renderOrder=5
 const pts=[],d=new T.Vector3(),v=new T.Vector3(),l=new T.Vector3(),c=new T.Color(),lift=new T.Color('#ff8426'),corte=new T.Color('#3fb4ff'),lisa=new T.Color('#fff6d8')
 return {m,limpia(){pts.length=0;m.visible=false},avanza(ojo,b,viva,rapidez){
  if(!viva){if(pts.length)pts.pop();if(!pts.length){m.visible=false;return}}else{pts.unshift({p:new T.Vector3(b.u,b.y,b.v),giro:-b.wv*Math.sign(b.vu||1)/140});if(pts.length>n)pts.length=n}
  const k=min(1,max(0,(rapidez-2.2)/3.2));m.visible=pts.length>2&&k>.02;if(!m.visible)return
  for(let i=0;i<n;i++){const q=pts[min(i,pts.length-1)],a=pts[min(i+1,pts.length-1)],e=pts[max(0,min(i-1,pts.length-1))];d.subVectors(e.p,a.p);v.subVectors(ojo,q.p);l.crossVectors(d,v);if(l.lengthSq()>1e-9)l.normalize();const u=i/(n-1),w=R*1.12*(1-u)**.75
   P.set([q.p.x+l.x*w,q.p.y+l.y*w,q.p.z+l.z*w,q.p.x-l.x*w,q.p.y-l.y*w,q.p.z-l.z*w],i*6);c.copy(lisa).lerp(q.giro>0?lift:corte,min(1,abs(q.giro)*1.15));const al=i>=pts.length?0:.80*k*(1-u)**1.35;C.set([c.r,c.g,c.b,al,c.r,c.g,c.b,al],i*8)}
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}
}
// Trazos de cera que saltan del golpe y aros donde bota.
export function hacerChispas(n=56){
 const m=new T.InstancedMesh(new T.CapsuleGeometry(.0052,.030,3,6),new T.MeshBasicMaterial({toneMapped:false}),n);m.frustumCulled=false;m.count=0;m.renderOrder=6
 const aros=Array.from({length:5},()=>{const o=new T.Mesh(new T.RingGeometry(.72,1,34).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));o.visible=false;o.t=9;return o})
 const vivas=[],M4=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),d=new T.Vector3(),e=new T.Vector3(),c=new T.Color();let sig=0
 return {m,aros,
  salta(u,y,v,fuerza,colores,dir=1){const k=Math.round(5+9*fuerza);for(let i=0;i<k&&vivas.length<n;i++){const a=i/k*2*PI+random()*.5,r=.9+.7*random();vivas.push({p:new T.Vector3(u,y,v),v:new T.Vector3(dir*(.8+1.6*random())*fuerza+.2,cos(a)*r,sin(a)*r).multiplyScalar(1.5+1.7*fuerza),t:0,T:.13+.12*random(),s:.7+.8*fuerza*random(),c:colores[i%colores.length]})}},
  aro(u,v,fuerza,y=SUP+.012,color='#ffffff'){const o=aros[sig++%aros.length];o.position.set(u,y,v);o.t=0;o.f=min(1,fuerza);o.material.color.set(color);o.visible=true},
  avanza(dt){let i=0;for(let k=vivas.length-1;k>=0;k--){const o=vivas[k];o.t+=dt;if(o.t>=o.T){vivas.splice(k,1);continue}o.p.addScaledVector(o.v,dt);o.v.multiplyScalar(exp(-7*dt));const f=1-o.t/o.T;q.setFromUnitVectors(Y,d.copy(o.v).normalize());m.setMatrixAt(i,M4.compose(o.p,q,e.set(o.s*f,o.s*(.6+f),o.s*f)));m.setColorAt(i++,c.set(o.c))}m.count=i;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
   for(const o of aros){if(!o.visible)continue;o.t+=dt;const u=o.t/.36;if(u>=1){o.visible=false;continue}const r=.030+(.060+.10*o.f)*(1-(1-u)**3);o.scale.set(r,1,r);o.material.opacity=.75*(1-u)}}}
}
