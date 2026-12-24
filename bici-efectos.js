// Lo que deja la bici a su paso: la goma en el asfalto, el surco en la tierra, polvo, pinaza, agua y aire. Y lo que le hace a la cámara.
//   tick(dt,e): e = {p,rumbo,curso,v,deriva,patina,aire,giro,firme,montada,agua,bank,sucesos} · camara(cam,dt) tras colocarla
//   nota(tipo,f): empujón a la cámara ('salta','cae','choca','tiron','arranca')
import * as T from 'three'
import {floorAt,coast,clamp} from './fisica.js'
const {sin,cos,abs,min,max,exp,PI,hypot,random,sign}=Math
const N=620,TIRAS=4
// 0 goma en el asfalto · 1 tierra removida · 2 arena · 3 mojado
const TINTAS=[[.022,.022,.028,.52,26],[.20,.135,.080,.42,20],[.50,.335,.175,.50,16],[.045,.050,.060,.34,9]]
const POLVO={asfalto:['#e7e2d8','#cfc9bd','#b9b4aa'],grava:['#cdb084','#b8976a','#dcc49a'],arena:['#ecd8aa','#dcc18c','#f3e6c4'],pinaza:['#c79a63','#a97a47']}
const AGUJAS=['#a8683a','#8f5530','#c08347','#b9763f']
// Una raya que nace y muere en punta.
function afilada(){const c=document.createElement('canvas');c.width=128;c.height=16;const x=c.getContext('2d'),im=x.createImageData(128,16);for(let j=0;j<16;j++)for(let i=0;i<128;i++){const u=i/127,v=abs(j/15-.5)*2,w=sin(PI*u)**1.6,k=(j*128+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=255*max(0,1-v/max(.05,w))**.8*w}x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export function crearEfectosBici({escena,motas,pinaza,quieto=()=>false,reloj=()=>0}){
 // ── Huellas: una sola malla, en rueda; la más vieja deja sitio a la nueva
 const pos=new Float32Array(N*12),dat=new Float32Array(N*16),g=new T.BufferGeometry(),ix=[]
 for(let i=0;i<N;i++){const k=i*4;ix.push(k,k+1,k+2,k+1,k+3,k+2)}
 g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('aHuella',new T.BufferAttribute(dat,4).setUsage(T.DynamicDrawUsage));g.setIndex(ix)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{uT:{value:0},uTinta:{value:TINTAS.map(t=>new T.Vector4(t[0],t[1],t[2],t[3]))},uDura:{value:TINTAS.map(t=>t[4])}},
  vertexShader:'attribute vec4 aHuella;varying vec4 vH;varying vec3 vP;void main(){vH=aHuella;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec4 vH;varying vec3 vP;uniform float uT;uniform vec4 uTinta[${TINTAS.length}];uniform float uDura[${TINTAS.length}];
  float az(vec2 p){return fract(sin(dot(floor(p),vec2(41.3,289.1)))*43758.5);}
  void main(){int k=int(floor(vH.z+.5));vec4 c=k==0?uTinta[0]:k==1?uTinta[1]:k==2?uTinta[2]:uTinta[3];float d=k==0?uDura[0]:k==1?uDura[1]:k==2?uDura[2]:uDura[3];
   float edad=clamp((uT-vH.y)/d,0.,1.),borde=1.-smoothstep(.62,1.,abs(vH.x)),n=az(vP.xz*70.)*.35+az(vP.xz*23.)*.25+.55;
   float raya=k==0?.72+.28*step(.32,abs(fract(vH.x*1.5+.5)-.5)*2.):1.;
   gl_FragColor=vec4(c.rgb,c.a*vH.w*borde*n*raya*(1.-edad*edad)*step(.001,vH.w));\n#include <colorspace_fragment>\n}`})
 const m=new T.Mesh(g,mat);m.name='Huellas de la bici';m.frustumCulled=false;m.renderOrder=1;m.visible=false;escena.add(m)
 let cab=0,vivas=0,ultima=-99;const tiras=Array.from({length:TIRAS},()=>null)
 function traza(i,x,z,nx,nz,ancho,tipo,f){
  const a=tiras[i];if(f<.02){tiras[i]=null;return}
  const y=floorAt(x,z)+.011,ahora={x,y,z,nx,nz,f,ancho}
  if(!a){tiras[i]=ahora;return}
  const d=hypot(x-a.x,z-a.z);if(d<.055)return;if(d>1.6||abs(y-a.y)>.2){tiras[i]=ahora;return}
  const k=cab*12,q=cab*16,t=reloj();let j=0
  for(const o of [a,ahora])for(const s of [-1,1]){pos[k+j*3]=o.x+o.nx*o.ancho*s;pos[k+j*3+1]=o.y;pos[k+j*3+2]=o.z+o.nz*o.ancho*s;dat[q+j*4]=s;dat[q+j*4+1]=t;dat[q+j*4+2]=tipo;dat[q+j*4+3]=o.f;j++}
  cab=(cab+1)%N;vivas=min(N,vivas+1);ultima=t;tiras[i]=ahora;g.attributes.position.needsUpdate=g.attributes.aHuella.needsUpdate=true
 }
 // ── Rayas de aire: finas, pocas y solo a tope
 const V=16,aire=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#ffffff',map:afilada(),transparent:true,opacity:.62,depthWrite:false,fog:false}),V),rayas=Array.from({length:V},()=>({t:9})),o=new T.Object3D(),ojo=new T.Vector3(),dir=new T.Vector3(),ax=new T.Vector3(),ay=new T.Vector3(),az=new T.Vector3(),mz=new T.Matrix4()
 aire.name='Aire';aire.frustumCulled=false;aire.visible=false;aire.renderOrder=7;escena.add(aire);let toca=0
 // ── Cámara: muelles que solo existen un momento
 const C={vuelo:0,y:0,vy:0,z:0,vz:0,fov:0,vf:0,rol:0,tiembla:0,t:0}
 let goteo=0,gotas=0,mojada=0,rastro=0
 const chorro=(x,z,y,o)=>motas()?.({x,y,z},o)
 function polvareda(firme,x,z,f,dx=0,dz=0){
  const y=floorAt(x,z)+.02
  if(firme==='pinaza'){chorro(x,z,y,{n:Math.ceil(5+11*f),forma:'aguja',color:AGUJAS,vel:.9+1.7*f,sube:.9+1.5*f,cae:6,roza:1.6,dur:.75,tam:.040,crece:1,suave:0,ancho:.12,alfa:1,dir:[dx,dz]});chorro(x,z,y,{n:Math.ceil(2+3*f),color:POLVO.pinaza,vel:.5,sube:.45,cae:.2,dur:.7,tam:.075,crece:2.8,ancho:.1,alfa:.30,dir:[dx*.6,dz*.6]});return}
  const humo=firme==='asfalto'
  chorro(x,z,y,{n:Math.ceil((humo?2:3)+6*f),color:POLVO[firme]||POLVO.grava,vel:.35+.8*f,sube:.35+.65*f,cae:humo?-.15:.35,roza:2.2,dur:.55+.45*f,tam:.050+.050*f,crece:humo?3.4:2.9,ancho:.08,alfa:humo?.34:.46,dir:[dx,dz]})
  if(!humo)chorro(x,z,y,{n:Math.ceil((firme==='arena'?6:3)+(firme==='arena'?13:7)*f),color:firme==='arena'?['#e8d09a','#cfae74']:['#8c6c48','#a98658','#6f5a40'],vel:1+1.6*f,sube:1+1.7*f,cae:8,roza:.5,dur:.5,tam:firme==='arena'?.017:.012,crece:1,suave:.1,ancho:.08,alfa:.95,dir:[dx,dz]})
 }
 // El agua sale en abanico a los dos lados, con un poco de espuma que se queda flotando.
 function salpica(x,z,y,f,rumbo){
  const col=['#ffffff','#e9fafd','#bfe9f0'],lat=rumbo==null?[[0,0]]:[[cos(rumbo),-sin(rumbo)],[-cos(rumbo),sin(rumbo)]]
  for(const [a,b] of lat)chorro(x,z,y,{n:Math.ceil((6+13*f)/lat.length*1.4),color:col,vel:.5+.9*f,sube:1.3+2.3*f,cae:9,roza:.4,dur:.42+.22*f,tam:.018+.017*f,crece:.6,suave:.10,ancho:.07,alfa:.95,dir:[a*(.8+1.5*f),b*(.8+1.5*f)]})
  chorro(x,z,y+.02,{n:Math.ceil(1+3*f),color:col,vel:.25+.4*f,sube:.35+.5*f,cae:1.2,roza:2,dur:.5,tam:.060+.045*f,crece:2.3,suave:1,ancho:.08,alfa:.34})
 }
 function nota(tipo,f=1){
  if(quieto())return
  if(tipo==='salta'){C.vy-=.22;C.vf+=9}
  else if(tipo==='cae'){C.vy-=.10*f;C.vz-=.05*f;if(f>4.4)C.tiembla=max(C.tiembla,.018*min(1.6,f/4.4))}
  else if(tipo==='choca'){C.vz+=.16*f;C.vy+=.05*f;C.tiembla=max(C.tiembla,.012+.0055*min(8,f))}
  else if(tipo==='tiron'){C.vf+=62*f;C.vz-=1.5*f}
  else if(tipo==='arranca')C.vf+=26*f
 }
 function tick(dt,e){
  if(!(dt>0))return
  const {p,v,firme}=e,s=sin(e.rumbo),c=cos(e.rumbo),t=reloj(),calma=quieto()?.4:1
  // Rueda de atrás y rueda de delante, con su contacto
  const xt=p.x-.43*s,zt=p.z-.43*c,xd=p.x+.43*s,zd=p.z+.43*c,tipo=firme==='arena'?2:firme==='asfalto'?0:1,cruz=abs(sin(e.deriva))
  mojada=e.agua?1:max(0,mojada-dt*.16*(1+.2*abs(v)))
  const suelo=e.montada&&!e.aire
  if(suelo&&abs(v)>.15){
   const pat=e.patina*min(1,abs(v)/2),lento=firme==='arena'?1:firme==='pinaza'||firme==='grava'?.36:0,moja=firme==='asfalto'?mojada*.9:0
   const ancho=.021+.030*cruz*pat
   if(pat>.12)traza(0,xt,zt,c,-s,ancho,tipo,min(1,.35+pat));else if(moja>.05)traza(0,xt,zt,c,-s,.019,3,moja);else traza(0,xt,zt,c,-s,.019,tipo,lento)
   const cr=max(0,cruz*pat*1.3-.25);if(cr>.1)traza(1,xd,zd,c,-s,.018+.016*cruz,tipo,min(1,cr));else if(moja>.05)traza(1,xd,zd,c,-s,.018,3,moja*.9);else traza(1,xd,zd,c,-s,.018,tipo,lento*.9)
   // Derrape: la rueda escupe hacia fuera
   if(pat>.25&&abs(v)>1.1){
    rastro+=dt*(6+3.4*abs(v))*calma;const lx=sin(e.curso),lz=cos(e.curso)
    while(rastro>1){rastro--;polvareda(firme,xt+(random()-.5)*.1,zt+(random()-.5)*.1,min(1,abs(v)/9)*(.35+.65*cruz),lx*.75-s*.3,lz*.75-c*.3)}
    if(firme==='pinaza')pinaza?.()?.arar(xt,zt,lx*abs(v)*dt,lz*abs(v)*dt,.20+.26*cruz)
   }else if(firme!=='asfalto'&&abs(v)>4.4){rastro+=dt*(abs(v)-3.6)*(firme==='pinaza'?.75:1.25)*calma;while(rastro>1){rastro--;firme==='pinaza'?chorro(xt,zt,floorAt(xt,zt)+.03,{n:2,forma:'aguja',color:AGUJAS,vel:.5,sube:1.0,cae:6,roza:1.4,dur:.6,tam:.036,crece:1,suave:0,ancho:.05,alfa:1,dir:[-s*.4,-c*.4]}):chorro(xt,zt,floorAt(xt,zt)+.03,{n:1,color:POLVO[firme]||POLVO.grava,vel:.25,sube:.4,cae:.1,dur:.8,tam:.055,crece:3,ancho:.04,alfa:.26})}
    if(firme==='pinaza')pinaza?.()?.arar(xd,zd,s*abs(v)*dt,c*abs(v)*dt,.10)}
   if(e.agua&&abs(v)>.8){goteo+=dt*(6+3.4*abs(v));while(goteo>1){goteo--;const f=min(1,abs(v)/5);salpica(xd,zd,.0,f*.8,e.rumbo);if(random()<.6)salpica(xt,zt,.0,f*.6,e.rumbo)}}
  }else{tiras[0]=tiras[1]=null}
  for(const q of e.sucesos||[]){
   if(q.tipo==='cae'){const f=min(1,q.f/6.5);nota('cae',q.f);if(q.f>1.6)for(const [x,z] of [[xt,zt],[xd,zd]])e.agua?salpica(x,z,.0,.5+f,e.rumbo):polvareda(firme,x,z,.25+.75*f)}
   else if(q.tipo==='salta'){nota('salta');polvareda(firme,xt,zt,.12)}
   else if(q.tipo==='choca'){nota('choca',q.f);chorro(xd,zd,p.y+.35,{n:Math.ceil(4+2*q.f),color:['#fff6d8','#ffe08a','#ffffff'],vel:1.6,sube:1.3,cae:5,dur:.34,tam:.018,crece:.4,suave:.1,ancho:.08,alfa:1})}
   else if(q.tipo==='tiron'){nota('tiron',q.f);polvareda(firme,xt,zt,1,-s*1.3,-c*1.3);polvareda(firme,xt,zt,.8,-s*.8,-c*.8)}
   else if(q.tipo==='arranca'){nota('arranca',q.f);polvareda(firme,xt,zt,.35+.4*q.f,-s*.9,-c*.9)}
   else if(q.tipo==='bordillo')nota('cae',1.4+1.6*q.f)
  }
  mat.uniforms.uT.value=t;m.visible=vivas>0&&t-ultima<30
  // Aire
  const corre=quieto()||!e.montada?0:clamp((abs(v)-8.3)/3,0,1);toca-=dt
  if(corre>0&&toca<=0){const r=rayas.find(r=>r.t>=1);if(r){const la=(random()<.5?-1:1)*(.95+1.7*random()),lejos=1.5+4*random();Object.assign(r,{t:0,x:p.x+s*lejos+c*la,z:p.z+c*lejos-s*la,y:p.y+.30+2.0*random(),s:sin(e.curso),c:cos(e.curso),l:.55+.75*random(),k:corre})}toca=.030+.045*random()}
  let n=0;for(const r of rayas)if(r.t<1){r.t+=dt*2.1;const u=min(1,r.t),w=sin(PI*u);dir.set(r.s,0,r.c);o.position.set(r.x,r.y,r.z);ax.copy(dir);az.copy(ojo).sub(o.position).normalize();ay.crossVectors(az,ax).normalize();az.crossVectors(ax,ay);mz.makeBasis(ax,ay,az);o.quaternion.setFromRotationMatrix(mz);o.scale.set(r.l*(.9+.8*r.k)*(.4+.6*w),.026*w*(.6+.4*r.k)+1e-5,1);o.updateMatrix();aire.setMatrixAt(n++,o.matrix)}
  aire.count=n;aire.visible=n>0;if(n)aire.instanceMatrix.needsUpdate=true
 }
 function camara(cam,dt,e){
  ojo.copy(cam.position);C.t+=dt
  const h=min(dt,1/30);if(h>0){C.vy+=(-190*C.y-15*C.vy)*h;C.y+=C.vy*h;C.vz+=(-120*C.z-14*C.vz)*h;C.z+=C.vz*h;C.vf+=(-60*C.fov-11*C.vf)*h;C.fov+=C.vf*h;C.tiembla*=exp(-9*h)}
  const meta=e.montada&&!quieto()?clamp(-e.bank*.24+e.deriva*.05*e.patina,-.085,.085):0;C.rol+=(meta-C.rol)*(1-exp(-6*dt))
  if(abs(C.rol)>.0004)cam.rotateZ(C.rol)
  // Volando desde una rampa, la cámara se agacha y se queda atrás: se ve el aire que hay debajo.
  const alza=e.vuela&&!quieto()?1:0;C.vuelo+=(alza-C.vuelo)*(1-exp(-(alza?7.5:4.5)*dt));if(C.vuelo>.002){const k=C.vuelo;cam.position.y-=.58*k;cam.translateZ(.55*k);cam.rotateX(.055*k)}
  if(abs(C.y)>1e-4||abs(C.z)>1e-4||C.tiembla>1e-4){const q=C.tiembla;cam.position.y+=C.y+q*sin(C.t*71);cam.translateZ(C.z);cam.translateX(q*sin(C.t*83+1))}
  if(abs(C.fov)>.02){cam.fov=clamp(cam.fov+C.fov,30,96);cam.updateProjectionMatrix()}
 }
 function limpia(){vivas=cab=0;dat.fill(0);g.attributes.aHuella.needsUpdate=true;m.visible=aire.visible=false;Object.assign(C,{vuelo:0,y:0,vy:0,z:0,vz:0,fov:0,vf:0,rol:0,tiembla:0});for(const r of rayas)r.t=9}
 return {tick,camara,nota,limpia,polvareda,salpica,C,malla:m,get vivas(){return vivas},get mojada(){return mojada}}
}
