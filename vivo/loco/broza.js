// Lo que anda suelto por la tierra del alcorque: la canica medio enterrada, una chapa, un palito de polo clavado,
// agujas, chinas y una fila de hormigas. Todo se aparta con el palito, y la canica rueda por los surcos que se dibujen.
import * as T from 'three'
import {TIERRA,tierra} from '../../alcorque.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,floor,ceil,PI,random}=Math
const X1=TIERRA.x+TIERRA.l,Z1=TIERRA.z+TIERRA.l,TX=223.51,TZ=372
export const CANICA=[223.86,372.70]
export function crearBroza(K,M,A,S){
 const g=new T.Group();g.name='Lo que hay por la tierra';g.visible=false;K.scene.add(g)
 const mat=A.comun(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=(1.+.20*(nuA(vT.xz*420.+vT.y*90.)-.5))*sombraPasos(vT);')});mat.name='Cosas de la tierra'
 const pieza=(nombre,f,m=mat)=>{const o=M.prop(nombre,f,m,false);o.receiveShadow=true;o.castShadow=false;g.add(o);return o}
 let sem=9127;const az=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296),r=(a,b)=>a+(b-a)*az()
 // ── La chapa, boca arriba, con sus veintiún dientes ──
 const chapa=pieza('La chapa',({sumar})=>{
  const P=[],n=63,aro=(R,y,k=0)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI,q=R*(1+k*cos(a*21));return [q*sin(a),y,q*cos(a)]}),F=[[aro(.0001,.0072),'#f4efe2'],[aro(.0046,.0072),'#f4efe2'],[aro(.0047,.0072),'#c8382c'],[aro(.0068,.0070),'#c8382c'],[aro(.0069,.0070),'#f4efe2'],[aro(.0080,.0069),'#f4efe2'],[aro(.0081,.0069),'#c8382c'],[aro(.0128,.0062),'#c8382c'],[aro(.0146,.0046,.02),'#a82c23'],[aro(.0162,.0008,.055),'#d8d2c4']]
  for(let k=1;k<F.length;k++){const a=F[k-1][0],b=F[k][0],V=[],I=[];for(let i=0;i<n;i++){const j=(i+1)%n,o=V.length/3;V.push(...a[i],...b[i],...b[j],...a[j]);I.push(o,o+1,o+2,o,o+2,o+3)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(V,3));q.setIndex(I);q.computeVertexNormals();sumar(q,F[k][1])}})
 // ── El palito de polo, clavado, con la punta todavía rosa ──
 const polo=pieza('El palito de polo',({sumar})=>{const s=new T.Shape(),w=.0058,h=.098;s.moveTo(-w,-.03);s.lineTo(-w,h-w);s.absarc(0,h-w,w,PI,0,true);s.lineTo(w,-.03);const q=new T.ExtrudeGeometry(s,{depth:.0022,bevelEnabled:false,curveSegments:6}),c=q.clone();sumar(q,'#dcb67c');const t=new T.Shape();t.moveTo(-w*1.02,.056);t.lineTo(-w*1.02,h-w);t.absarc(0,h-w,w*1.02,PI,0,true);t.lineTo(w*1.02,.050);sumar(new T.ExtrudeGeometry(t,{depth:.0028,bevelEnabled:false,curveSegments:6}),'#e0738a',0,.0002,-.0003);c.dispose()})
 // ── La canica: vidrio verde agua con su llama dentro ──
 const vidrio=new T.MeshStandardMaterial({vertexColors:true,roughness:.10,metalness:0,envMapIntensity:0});vidrio.name='Vidrio de canica';const viejo=mat.onBeforeCompile
 vidrio.onBeforeCompile=q=>{K.scene.userData.filtroSol?.(q);q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>','{float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);outgoingLight+=f*vec3(.20,.30,.29)+pow(max(0.,dot(normalize(vViewPosition),reflect(-normalize(vec3(-.3,.85,.42)),normal))),60.)*vec3(.9);}\n#include <opaque_fragment>')}
 const RC=.0120,canica=(()=>{const q=new T.SphereGeometry(RC,40,26),p=q.attributes.position,C=[],k=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i)/RC,y=p.getY(i)/RC,z=p.getZ(i)/RC,a=atan2(z,x)+y*1.9,b=sin(a*2),c=sin(a*2+1.7);k.set(b>.62?'#f6c62f':b>.40?'#e2632c':c>.80?'#fbf6e6':abs(y)>.93?'#d9efe6':'#4f9f94');C.push(k.r,k.g,k.b)}q.setAttribute('color',new T.Float32BufferAttribute(C,3));const m=new T.Mesh(q,vidrio);m.name='La canica del alcorque';m.receiveShadow=true;g.add(m);return m})()
 const c={x:CANICA[0],z:CANICA[1],vx:0,vz:0,hunde:.0105,suelta:false,salta:0,duerme:true,q:new T.Quaternion().setFromEuler(new T.Euler(.5,.9,.3))}
 // La raspa de sardina: el premio de quien gana. Se regala, no se explica.
 const raspa=pieza('La raspa',({sumar})=>{const h='#efe7d3',o='#d8cdb2',L=.052,t=(a,b,r,c=h)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new T.CylinderGeometry(r*.55,r,l,5,1);q.translate(0,l/2,0);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));q.translate(...a);sumar(q,c)}
  t([0,.004,-L*.5],[0,.0045,L*.62],.0014);for(let i=0;i<8;i++){const z=-L*.40+i*L*.112,w=.0135*sin(.5+i*.30);for(const s of [-1,1])t([0,.0044,z],[s*w,.0018,z-.0065],.0008,i%2?h:o)}
  const c=new T.SphereGeometry(1,9,6);c.scale(.0085,.0050,.0125);c.translate(0,.0048,L*.80);sumar(c,h);for(const s of [-1,1]){const e=new T.SphereGeometry(.0021,6,5);e.translate(s*.0052,.0080,L*.84);sumar(e,'#3a3330')}
  const f=new T.BufferGeometry(),z=-L*.52;f.setAttribute('position',new T.Float32BufferAttribute([0,.004,z,-.0125,.003,z-.017,-.002,.003,z-.0105,0,.004,z,.002,.003,z-.0105,.0125,.003,z-.017,0,.004,z,-.002,.003,z-.0105,.002,.003,z-.0105],3));f.setIndex([0,1,2,3,4,5,6,7,8]);f.computeVertexNormals();sumar(f,o)});raspa.scale.setScalar(1.15)
 const ch={x:224.05,z:372.955,vx:0,vz:0,a:.7,w:0,r:.0155,o:chapa,son:0},ra={x:223.235,z:372.93,vx:0,vz:0,a:2.3,w:0,r:.020,o:raspa,son:0,fuera:true},cosas=[ch,ra],po={x:224.285,z:372.318,k:0,v:0,d:0}
 // ── Agujas y chinas que ruedan delante del palito ──
 const nA=30,nC=16,geoA=(()=>{const V=[],C=[],k=new T.Color();const t=(a,b,d,c,l=1)=>{k.set(c).multiplyScalar(l);for(const p of [a,b,d]){V.push(...p);C.push(k.r,k.g,k.b)}};for(const s of [-1,1]){const e=.0011,m=[s*.0040,.0036,0],f=[s*.0066,.0006,.040];t([-e,.0008,-.036],[e,.0008,-.036],[m[0]+e,m[1],0],'#9c6a34');t([-e,.0008,-.036],[m[0]+e,m[1],0],[m[0]-e,m[1],0],'#9c6a34',.9);t([m[0]-e,m[1],0],[m[0]+e,m[1],0],f,'#b58645')}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(V,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.computeVertexNormals();return q})()
 const geoC=(()=>{const q=new T.IcosahedronGeometry(1,0),p=q.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.22*sin(x*5+y*7)*cos(z*4);p.setXYZ(i,x*f*1.15,y*f*.62,z*f*.9);C.push(1,1,1)}q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.computeVertexNormals();return q})()
 const tropa=(geo,n,nombre)=>{const m=new T.InstancedMesh(geo,mat,n);m.name=nombre;m.frustumCulled=false;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(m);return m}
 const mA=tropa(geoA,nA,'Agujas sueltas'),mC=tropa(geoC,nC,'Chinas sueltas'),cc=new T.Color();for(let i=0;i<nC;i++)mC.setColorAt(i,cc.set(['#a99a83','#8d7f6b','#c4b59b','#7b6a5b','#b48f6c'][i%5]))
 const suelto=(n,rr)=>Array.from({length:n},()=>{let x,z;do{x=r(TIERRA.x+.05,X1-.05);z=r(371.85,Z1-.03)}while(hypot(x-TX,z-TZ)<A.falda(atan2(x-TX,z-TZ))+.05);return {x,z,vx:0,vz:0,a:r(0,6.3),w:0,r:rr*r(.7,1.35)}})
 const agujas=suelto(nA,.010),chinas=suelto(nC,.0068),M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3();let sucio=true
 // ── Las hormigas: de la junta al hormiguero del tronco, pasando por el polo ──
 const camino=new T.CatmullRomCurve3([[224.600,372.405],[224.545,372.388],[224.47,372.350],[224.38,372.338],[224.300,372.334],[224.21,372.296],[224.13,372.312],[224.04,372.268],[223.960,372.244]].map(([x,z])=>new T.Vector3(x,0,z))),LH=camino.getLength(),nH=26,PTS=camino.getSpacedPoints(160)
 const geoH=(()=>{const V=[],C=[],k=new T.Color(),bola=(z,a,b,l,c,y=.0021)=>{const q=new T.SphereGeometry(1,7,5).toNonIndexed(),p=q.attributes.position;k.set(c);for(let i=0;i<p.count;i++){V.push(p.getX(i)*a,p.getY(i)*b+y,p.getZ(i)*l+z);const s=.6+.6*(p.getY(i)*.5+.5);C.push(k.r*s,k.g*s,k.b*s)}},pata=(z,s,a)=>{k.set('#2a1a12');const e=.00034,p=[s*.0010,.0021,z],q=[s*.0030,.0029,z+a*.5],f=[s*.0046,.0002,z+a];for(const [u,w] of [[p,q],[q,f]]){V.push(u[0],u[1],u[2]-e,u[0],u[1],u[2]+e,...w);for(let i=0;i<3;i++)C.push(k.r,k.g,k.b)}};bola(-.0034,.0018,.0016,.0027,'#3a2015');bola(0,.0011,.0011,.0017,'#4a291a');bola(.0029,.0015,.0013,.0015,'#34190f');for(const s of [-1,1]){pata(.0009,s,.0022);pata(0,s,.0002);pata(-.0009,s,-.0024);k.set('#2a1a12');V.push(s*.0005,.0026,.0040,s*.0008,.0026,.0040,s*.0019,.0036,.0066);for(let i=0;i<3;i++)C.push(k.r,k.g,k.b)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(V,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.computeVertexNormals();return q})()
 const mH=tropa(geoH,nH,'La fila de hormigas'),mM=tropa(new T.IcosahedronGeometry(.0017,0),nH,'Migas');{const n=mM.geometry.attributes.position.count,C=new Float32Array(n*3).fill(.94);mM.geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))}
 const hormigas=Array.from({length:nH},(_,i)=>({s:LH*(i+.5*az())/nH,d:i%5<3?1:-1,v:r(.026,.042),l:0,f:az()*9,x:0,z:0,ox:0,oz:0,g:0,miedo:0,mx:0,mz:0,quieta:0}))
 function andan(dt){
  for(let i=0;i<nH;i++){const h=hormigas[i]
   if(h.quieta>0)h.quieta-=dt;else h.s+=h.d*h.v*(h.miedo>0?.2:1)*(.75+.5*abs(sin(K.t*2.3+h.f)))*dt
   if(h.s>LH){h.s=LH;h.d=-1;h.v=r(.026,.042)}if(h.s<0){h.s=0;h.d=1;h.v=r(.026,.042)}
   // Al cruzarse se paran a saludarse con las antenas.
   if(h.d>0&&h.miedo<=0)for(let j=0;j<nH;j++){const o=hormigas[j];if(o.d<0&&o.quieta<=-1.6&&h.quieta<=-1.6&&abs(o.s-h.s)<.007&&random()<.5){h.quieta=o.quieta=.22+.25*random();break}}
   if(h.quieta<=0)h.quieta=max(-2,h.quieta-dt)
   const u=h.s/LH*160,k=min(159,floor(u)),a=PTS[k],b=PTS[k+1],f=u-k,tx=b.x-a.x,tz=b.z-a.z,l=hypot(tx,tz)||1,la=(h.d>0?.0042:-.0042)+.0022*sin(h.s*70+h.f)
   let x=a.x+tx*f-tz/l*la,z=a.z+tz*f+tx/l*la
   if(h.miedo>0){h.miedo-=dt;h.ox+=h.mx*dt;h.oz+=h.mz*dt;h.mx+=(random()-.5)*.9*dt*8;h.mz+=(random()-.5)*.9*dt*8}else{const q=exp(-1.5*dt);h.ox*=q;h.oz*=q}
   x+=h.ox;z+=h.oz;const vx=x-h.x,vz=z-h.z,v=hypot(vx,vz);if(v>2e-5&&v<.05){const g=atan2(vx,vz);h.g+=M.vuelta(g-h.g)*(1-exp(-12*dt))}h.x=x;h.z=z
   const dentro=h.s>LH-.012?max(0,(LH-h.s)/.012):h.s<.012?h.s/.012:1,fuera=x>X1,y=fuera?.1225:S.alto(min(X1,x),z),e=1.42*dentro
   E.set(0,h.g+.10*sin(K.t*21+h.f),0);M4.compose(v1.set(x,y,z),Q.setFromEuler(E),v2.set(e,e,e));mH.setMatrixAt(i,M4)
   const carga=h.d>0&&i%3===1&&h.s>LH*.42?e:0;M4.compose(v1.set(x+sin(h.g)*.0056,y+.0036,z+cos(h.g)*.0056),Q,v2.set(carga,carga,carga));mM.setMatrixAt(i,M4)}
  mH.instanceMatrix.needsUpdate=mM.instanceMatrix.needsUpdate=true}
 function espanta(x,z,R=.085){let n=0;for(const h of hormigas){const dx=h.x-x,dz=h.z-z,d=hypot(dx,dz);if(d<R&&h.miedo<.5){const a=atan2(dx,dz)+(random()-.5)*1.1,v=.05+.09*(1-d/R);h.miedo=.7+.8*random();h.mx=sin(a)*v;h.mz=cos(a)*v;n++}}if(n>2)aviso?.('hormigas')}
 // ── La canica ──
 let ruido=0,aviso=null
 function saca(vx=0,vz=0){if(c.suelta)return;c.suelta=true;c.hunde=0;c.salta=.0001;c.vs=.62;c.vx=vx*.35;c.vz=vz*.35;c.duerme=false;S.hunde(c.x,c.z,.0125,.008);M.sonar('canicaSale',{x:c.x,z:c.z,y:.1});M.motas({x:c.x,y:.09,z:c.z},{n:10,color:['#7d5c3b','#a58158','#5b4029'],vel:.35,sube:.55,cae:5,roza:.6,dur:.7,tam:.007,crece:1,ancho:.012,alfa:1,forma:'trozo'});aviso?.('canica')}
 function rueda(dt){
  if(!c.suelta||c.duerme&&!c.salta)return
  if(c.salta>0){c.salta+=c.vs*dt;c.vs-=4.2*dt;if(c.salta<=0){c.salta=0;if(c.vs<-.25){c.vs*=-.36;c.salta=.0001;M.sonar('canicaTic',{x:c.x,z:c.z,y:.1,fuerza:.5})}}}
  const n=max(1,ceil(dt/.004)),h=dt/n,q=.0088
  for(let k=0;k<n;k++){
   const gx=(S.alto(c.x+q,c.z)-S.alto(c.x-q,c.z))/(2*q),gz=(S.alto(c.x,c.z+q)-S.alto(c.x,c.z-q))/(2*q);let v=hypot(c.vx,c.vz)
   if(c.salta<=0){c.vx-=7*gx*h;c.vz-=7*gz*h;v=hypot(c.vx,c.vz);const f=v>1e-5?max(0,1-(.42+.42*v)*h/v):0;if(v<.03&&hypot(gx,gz)<.075){c.vx=c.vz=0;c.duerme=true;return}c.vx*=f;c.vz*=f}
   c.x+=c.vx*h;c.z+=c.vz*h
   const m=RC+.003,tic=w=>{if(abs(w)>.10)M.sonar('canicaTic',{x:c.x,z:c.z,y:.1,fuerza:min(1.2,abs(w)*1.4)})}
   if(c.x<TIERRA.x+m){tic(c.vx);c.x=TIERRA.x+m;c.vx=abs(c.vx)*.46}if(c.x>X1-m){tic(c.vx);c.x=X1-m;c.vx=-abs(c.vx)*.46}if(c.z<TIERRA.z+m){tic(c.vz);c.z=TIERRA.z+m;c.vz=abs(c.vz)*.46}if(c.z>Z1-m){tic(c.vz);c.z=Z1-m;c.vz=-abs(c.vz)*.46}
   const dx=c.x-TX,dz=c.z-TZ,d=hypot(dx,dz),R=A.falda(atan2(dx,dz))+.012;if(d<R){const w=(c.vx*dx+c.vz*dz)/d;c.x=TX+dx/d*R;c.z=TZ+dz/d*R;if(w<0){tic(w*.6);c.vx-=1.4*w*dx/d;c.vz-=1.4*w*dz/d}}
   for(const o of ra.fuera?[ch,po]:[ch,ra,po]){const ex=c.x-o.x,ez=c.z-o.z,e=hypot(ex,ez)||1e-5,s=RC+(o.r||.004);if(e<s){const w=((c.vx-(o.vx||0))*ex+(c.vz-(o.vz||0))*ez)/e;c.x=o.x+ex/e*s;c.z=o.z+ez/e*s;if(w<0){c.vx-=1.5*w*ex/e;c.vz-=1.5*w*ez/e;tic(w);if(o!==po){o.vx+=.7*w*ex/e;o.vz+=.7*w*ez/e;o.w+=w*9}else{po.v+=abs(w)*9;po.d=atan2(-ex,-ez)}}}}
  }
  const v=hypot(c.vx,c.vz);if(v>1e-4){v1.set(c.vz/v,0,-c.vx/v);Q.setFromAxisAngle(v1,v*dt/RC);c.q.premultiply(Q).normalize()}
  if((ruido-=dt)<0&&v>.13&&c.salta<=0){ruido=.17;M.sonar('canicaRueda',{x:c.x,z:c.z,y:.1,fuerza:min(1,.25+v),variante:floor(random()*4)})}}
 const asienta=()=>{const q=.0088,h0=S.alto(c.x,c.z),h1=(S.alto(c.x+q,c.z)+S.alto(c.x-q,c.z)+S.alto(c.x,c.z+q)+S.alto(c.x,c.z-q))/4;return max(h0,h0+(h1-h0)*.62)+RC-.0012-c.hunde+max(0,c.salta)}
 // Todo lo suelto que se lleva por delante la punta (o la palma, con más radio).
 function empuja(x,z,vx,vz,R=.0115,dt=1/60){
  const v=hypot(vx,vz)
  {const dx=c.x-x,dz=c.z-z,d=hypot(dx,dz)||1e-5;if(!c.suelta){if(d<R+.020&&v>.02)saca(vx,vz)}else if(d<R+RC&&c.salta<=0){const nx=dx/d,nz=dz/d,w=(vx-c.vx)*nx+(vz-c.vz)*nz;c.x=x+nx*(R+RC);c.z=z+nz*(R+RC);if(w>0){c.vx+=1.25*w*nx;c.vz+=1.25*w*nz;const l=hypot(c.vx,c.vz);if(l>1.9){c.vx*=1.9/l;c.vz*=1.9/l}c.duerme=false;if(w>.12)M.sonar('canicaTic',{x,z,y:.1,fuerza:min(1,.3+w*.7)})}}}
  for(const q of cosas){if(q.fuera)continue;const dx=q.x-x,dz=q.z-z,d=hypot(dx,dz)||1e-5,s=R+q.r;if(d<s){const nx=dx/d,nz=dz/d;q.x=x+nx*s;q.z=z+nz*s;const w=max(0,vx*nx+vz*nz);q.vx=nx*w*1.05;q.vz=nz*w*1.05;q.w+=(vx*nz-vz*nx)*22*dt*8;if(w>.10&&q.son<K.t){q.son=K.t+.12;M.sonar(q===ch?'chapaRasca':'palitoCoge',{x,z,y:.1,fuerza:min(1,.3+w),tono:q===ch?1:1.8})}}}
  {const d=hypot(po.x-x,po.z-z);if(d<R+.010){po.v+=4+v*8;po.d=atan2(vx,vz);if((po.son||0)<K.t){po.son=K.t+.25;M.sonar('palitoCoge',{x,z,y:.1,fuerza:.5,tono:1.5})}}}
  for(const L of [agujas,chinas])for(const o of L){const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz)||1e-5;if(d<R+o.r){o.vx=vx*.85+dx/d*.05;o.vz=vz*.85+dz/d*.05;o.w=(random()-.5)*14*min(1,v*2);o.x+=dx/d*(R+o.r-d)*.6;o.z+=dz/d*(R+o.r-d)*.6;sucio=true}}
  if(v>.02)espanta(x,z)}
 const dentro=(o,m)=>{o.x=min(X1-m,max(TIERRA.x+m,o.x));o.z=min(Z1-m,max(TIERRA.z+m,o.z));const dx=o.x-TX,dz=o.z-TZ,d=hypot(dx,dz)||1,R=A.falda(atan2(dx,dz))+m;if(d<R){o.x=TX+dx/d*R;o.z=TZ+dz/d*R}}
 function coloca(){
  agujas.forEach((o,i)=>{const y=max(S.alto(o.x,o.z),tierra(o.x,o.z)-.002);E.set(0,o.a,0);M4.compose(v1.set(o.x,y+.0004,o.z),Q.setFromEuler(E),v2.setScalar(o.r/.010));mA.setMatrixAt(i,M4)});chinas.forEach((o,i)=>{E.set(o.a*.7,o.a,0);M4.compose(v1.set(o.x,S.alto(o.x,o.z)+o.r*.30,o.z),Q.setFromEuler(E),v2.setScalar(o.r));mC.setMatrixAt(i,M4)})
  mA.instanceMatrix.needsUpdate=mC.instanceMatrix.needsUpdate=true;sucio=false}
 // El premio, donde se diga. Sin sitio, se retira.
 const regala=(x,z)=>{ra.fuera=x==null;raspa.visible=!ra.fuera;if(x!=null)Object.assign(ra,{x,z,vx:0,vz:0,w:0})};regala()
 return {g,c,ch,ra,po,agujas,chinas,regala,hormigas,canica,empuja,espanta,saca,mat,avisa:f=>{aviso=f},ensucia(){sucio=true;c.duerme=false},
  tick(dt,cerca){
   g.visible=cerca;if(!cerca)return
   rueda(dt);let m=sucio;for(const L of [agujas,chinas])for(const o of L){const v=hypot(o.vx,o.vz);if(v<1e-4)continue;const f=max(0,1-(1.4+7*v)*dt/v);o.x+=o.vx*dt;o.z+=o.vz*dt;o.vx*=f;o.vz*=f;o.a+=o.w*dt;o.w*=exp(-7*dt);dentro(o,.006);m=true}if(m)coloca()
   for(const o of cosas){if(o.fuera)continue;const v=hypot(o.vx,o.vz);if(v>1e-4){const f=max(0,1-(1.0+3*v)*dt/v);o.x+=o.vx*dt;o.z+=o.vz*dt;o.vx*=f;o.vz*=f;dentro(o,.018)}o.a+=o.w*dt;o.w*=exp(-3.4*dt)
    const q=.013,gx=(S.alto(o.x+q,o.z)-S.alto(o.x-q,o.z))/(2*q),gz=(S.alto(o.x,o.z+q)-S.alto(o.x,o.z-q))/(2*q);o.o.position.set(o.x,max(S.alto(o.x,o.z),(S.alto(o.x+q,o.z)+S.alto(o.x-q,o.z))/2)+.0004,o.z);E.set(max(-.5,min(.5,gz)),o.a,max(-.5,min(.5,-gx)),'XZY');o.o.quaternion.setFromEuler(E);E.order='XYZ'}
   po.v+=(-po.k*260-po.v*5.5)*dt;po.k+=po.v*dt;po.k=max(-.5,min(.5,po.k));polo.position.set(po.x,tierra(po.x,po.z)-.004,po.z);E.set(.20+po.k*cos(po.d-.5)*.6,.5,-.16+po.k*sin(po.d-.5)*.6);polo.quaternion.setFromEuler(E)
   canica.position.set(c.x,asienta(),c.z);canica.quaternion.copy(c.q);andan(dt)
   const U=A.u.uBulto.value,alto=max(0,c.salta||0);U[0].set(c.x,c.z,RC*(c.suelta?1:.9),(c.suelta?RC*1.1:.004)+alto);U[1].set(ch.x,ch.z,ch.r,.006);U[2].set(ra.x,ra.z,ra.fuera?0:.016,.006)},
  carga(m){c.suelta=!!m.k;c.hunde=c.suelta?0:.0105;c.vx=c.vz=c.salta=0;c.duerme=false;[c.x,c.z]=m.c?[TIERRA.x+m.c[0]*TIERRA.l,TIERRA.z+m.c[1]*TIERRA.l]:CANICA;dentro(c,RC+.003);sucio=true},
  limpia(){c.vx=c.vz=0;for(const h of hormigas)h.miedo=0}}
}
