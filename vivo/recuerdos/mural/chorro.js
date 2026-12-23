// El agua de la ballena: el grifo junto al pino, la manguera por detrás de la tabla y el chorro, que sube,
// se abre y cae mojando a quien pille. Va en los ejes de la tabla: x a la derecha, y desde el canto de arriba, z hacia fuera.
import * as T from 'three'
import {CENTRO,H,W} from './tabla.js'
import {METRO} from './dibujo.js'
const {sin,cos,min,max,abs,exp,PI,random,sqrt,hypot}=Math
const SUELO=-CENTRO-H/2+.05
export const BOCA=[446/METRO-W/2,.075,-.030],GRIFO=[1.50,SUELO+.52,.34]
const MANGA=[[1.50,SUELO+.39,.43],[1.49,SUELO+.12,.49],[1.40,SUELO,.66],[1.60,SUELO,.90],[1.78,SUELO,.70],[1.58,SUELO+.012,.52],[1.30,SUELO,.30],[1.24,SUELO,.02],[1.02,SUELO,-.13],[.74,SUELO+.02,-.12],[BOCA[0],SUELO+.26,-.058],[BOCA[0],-.72,-.052],[BOCA[0],-.12,-.050],[BOCA[0],.045,-.034]]
const N=460,CAE=9.8
export function crearChorro(K,M,A,tb){
 const {raiz,tabla}=tb,camino=new T.CatmullRomCurve3(MANGA.map(q=>new T.Vector3(...q)),false,'centripetal'),v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),qr=new T.Quaternion(),e=new T.Vector3(),m=new T.Matrix4(),UP=new T.Vector3(0,1,0)
 const V='#3f8f52',trozo=(a,b,n)=>Array.from({length:n+1},(_,i)=>camino.getPoint(a+(b-a)*i/n).toArray())
 // La parte de abajo está quieta; la de arriba se mueve con la tabla.
 const corte=.80;raiz.add(M.prop('Grifo y manguera',({curva,tubo,sumar,bola,caja})=>{const [x,y,z]=GRIFO,s=SUELO-.05
   caja('#7d5a3a',x,s+.28,z-.032,.055,.62,.030);tubo('#8f9aa0',.0165,[x,s,z],[x,y-.02,z],12);for(const h of [.20,.42])sumar(new T.TorusGeometry(.0175,.0055,8,20).rotateX(PI/2),'#6f7a80',x,s+h,z)
   bola('#c79a45',x,y,z,.026,.030,.026);tubo('#c79a45',.015,[x,y,z],[x,y-.004,z+.075],10);tubo('#c79a45',.0145,[x,y,z+.072],[x,y-.070,z+.088],10);tubo('#d9b25c',.0195,[x,y-.075,z+.089],[x,y-.105,z+.093],12);tubo('#c79a45',.008,[x,y+.02,z],[x,y+.055,z],8)
   curva(V,.0135,trozo(0,corte,70),110);curva('#e6c83f',.0042,trozo(0,corte,70).map(([a,b,c])=>[a,b+.0118,c]),110)},M.lustre))
 tabla.add(M.prop('Manguera por detrás',({curva,tubo,caja})=>{curva(V,.0135,trozo(corte,1,14),24);for(const y of [-.30,-.85])caja('#c7ccd0',BOCA[0],y,-.050,.05,.012,.035);tubo('#d9b25c',.0185,[BOCA[0],.018,-.038],[BOCA[0],.050,-.032],12);tubo('#c79a45',.0125,[BOCA[0],.050,-.032],[...BOCA],12)},M.lustre))
 const llave=M.prop('Llave del grifo',({tubo,bola})=>{for(const a of [0,PI/2])tubo('#d9b25c',.0065,[-.042*cos(a),0,-.042*sin(a)],[.042*cos(a),0,.042*sin(a)],8);for(let i=0;i<4;i++){const a=i*PI/2;bola('#d9b25c',.044*cos(a),0,.044*sin(a),.0105,.0095,.0105)}bola('#2f78b8',0,.008,0,.014,.007,.014)},M.lustre);llave.position.set(GRIFO[0],GRIFO[1]+.060,GRIFO[2]);raiz.add(llave)
 const bulto=M.prop('Bulto de la manguera',({bola})=>bola(V,0,0,0,.029,.027,.040),M.lustre);bulto.visible=false;raiz.add(bulto)
 // Las gotas
 const gotas=new T.InstancedMesh(new T.OctahedronGeometry(1,1),new T.MeshPhongMaterial({color:'#e3f6ff',transparent:true,opacity:.80,shininess:140,specular:'#ffffff',emissive:'#3d6f86'}),N),g=[];gotas.name='Agua de la ballena';gotas.frustumCulled=false;gotas.visible=false;gotas.castShadow=false;K.capa.add(gotas)
 // La columna: un tubo con vetas que suben, para que no parezca un cucurucho de cristal.
 const cv0=document.createElement('canvas');cv0.width=64;cv0.height=128;const c0=cv0.getContext('2d');for(let i=0;i<46;i++){const x=random()*64,y=random()*128,l=16+random()*58,q=c0.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'#fff0');q.addColorStop(.35,'#ffffffee');q.addColorStop(1,'#fff0');c0.fillStyle=q;for(const d of [0,-128])c0.fillRect(x,y+d,.8+random()*3.2,l)}
 const vetas=new T.CanvasTexture(cv0);vetas.wrapS=vetas.wrapT=T.RepeatWrapping;vetas.repeat.set(2,1.4)
 const tubo=new T.CylinderGeometry(1,1,1,12,12,true).translate(0,.5,0),pt=tubo.attributes.position,tn=new Float32Array(pt.count*4);for(let i=0;i<pt.count;i++){const y=pt.getY(i),r=.0085+.030*y**1.6;pt.setXYZ(i,pt.getX(i)*r,y,pt.getZ(i)*r);tn.set([1,1,1,min(1,(1-y)*2.6)],i*4)}tubo.setAttribute('color',new T.BufferAttribute(tn,4));tubo.computeVertexNormals()
 const nucleo=new T.Mesh(tubo,new T.MeshPhongMaterial({color:'#eefaff',map:vetas,vertexColors:true,transparent:true,opacity:.95,shininess:150,specular:'#fff',emissive:'#6fa6bd',side:T.DoubleSide,depthWrite:false}));nucleo.visible=false;K.capa.add(nucleo)
 // La corona: el agua que se abre al dar contra algo.
 const LC=[[.018,0],[.075,.024],[.135,.020],[.190,-.014],[.232,-.074],[.252,-.150]],coro=new T.LatheGeometry(LC.map(q=>new T.Vector2(...q)),26),cc=new Float32Array(coro.attributes.position.count*4),nv=LC.length;for(let i=0;i<cc.length/4;i++){const v=i%nv/(nv-1);cc.set([1,1,1,(1-v)**.7*min(1,.35+v*4)],i*4)}coro.setAttribute('color',new T.BufferAttribute(cc,4))
 const corona=new T.Mesh(coro,nucleo.material);corona.visible=false;K.capa.add(corona)
 // El arcoíris de las mangueras: solo con sol, y solo un trozo.
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;const c=cv.getContext('2d');for(let r=126;r>92;r-=.5){const u=(126-r)/34,al=sin(u*PI)**1.5;c.strokeStyle=`hsla(${u*280},88%,70%,${al})`;c.lineWidth=1.2;c.beginPath();c.arc(128,128,r,PI,2*PI);c.stroke()}
 c.globalCompositeOperation='destination-in';const gr=c.createLinearGradient(0,0,256,0);gr.addColorStop(0,'#0000');gr.addColorStop(.18,'#000c');gr.addColorStop(.5,'#000');gr.addColorStop(.8,'#0006');gr.addColorStop(1,'#0000');c.fillStyle=gr;c.fillRect(0,0,256,128)
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const arco=new T.Mesh(new T.PlaneGeometry(2.9,1.45),new T.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));arco.renderOrder=5;arco.visible=false;K.capa.add(arco)
 const charco=new T.Mesh(new T.CircleGeometry(1.15,30).rotateX(-PI/2),new T.MeshBasicMaterial({map:M.brillo,color:'#1a1208',transparent:true,opacity:0,depthWrite:false}));charco.renderOrder=2;K.capa.add(charco)
 let k=0,meta=0,debe=0,suena=0,vapor=0,mojado=0,bruma=0,da=0,tapa=null,b=-1,t=0,dentro=false,juega=0
 const pon=(x,y,z,vx,vy,vz,m=1)=>{if(g.length>=N)g.shift();g.push({x,y,z,vx,vy,vz,r:(.0055+.0070*random())*m})}
 const s={get k(){return k},get abierto(){return meta>0},gotas,llave,camino,
  // Lo que se abre la llave, de 0 a 1.
  gira(u){llave.rotation.y=-u*PI*3},
  abre(){meta=1;s.gira(1)},cierra(){meta=0},ya(){k=meta;mojado=k;charco.material.opacity=.42*k},
  // El bulto que recorre la manguera, como en los tebeos. u<0 lo quita.
  bulto(u){b=u},
  // Algo delante de la boca: el agua sale disparada desde ahí hacia todas partes.
  tapa(p){tapa=p},
  tick(dt){
   t+=dt;k+=(meta-k)*(1-exp(-(meta>k?9:3.2)*dt));if(!meta&&k<.02)k=0
   bulto.visible=b>=0&&b<1;if(bulto.visible){camino.getPointAt(b,bulto.position);bulto.lookAt(raiz.localToWorld(camino.getPointAt(min(1,b+.02),v)));const f=1+.12*sin(t*24);bulto.scale.set(f,f,1.15/f)}
   const vivo=k>.01||g.length>0;gotas.visible=vivo;nucleo.visible=k>.05;corona.visible=nucleo.visible&&!!tapa;if(!tapa)da=0
   mojado+=((k>.3?1:0)-mojado)*(1-exp(-dt*(k>.3?.7:.05)));tb.u.mojada.value=mojado*.9
   const cara=atan(raiz,K.camera.position);charco.material.opacity=.42*mojado;charco.visible=mojado>.01
   if(charco.visible){v.set(BOCA[0]+.05,SUELO+.012,.50);raiz.localToWorld(v);charco.position.copy(v);charco.position.y=max(v.y,K.pinaza?.alto?M.suelo(v.x,v.z)+K.pinaza.alto(v.x,v.z)+.014:0)}
   if(!vivo){arco.visible=corona.visible=false;bruma=0;return}
   v.set(...BOCA);tabla.localToWorld(v)
   if(nucleo.visible){nucleo.position.copy(v);if(tapa){const l=w.copy(tapa).sub(v).length();nucleo.quaternion.setFromUnitVectors(UP,w.divideScalar(l||1));nucleo.scale.set(1.5+.2*sin(t*61),min(.26,max(.05,l)),1.5+.2*sin(t*53));da=min(1,da+dt*9);corona.position.copy(v).addScaledVector(w,min(.24,l));corona.quaternion.copy(nucleo.quaternion);corona.scale.set(da*(1+.10*sin(t*47)),da*(1+.25*sin(t*39)),da*(1+.10*sin(t*43)))}else{nucleo.scale.set(1+.14*sin(t*31),.82*k,1+.14*sin(t*27+1));nucleo.rotation.set(.03*sin(t*9),0,.03*sin(t*11+2))}}
   vetas.offset.y=-(t*3.4)%1
   debe+=dt*(tapa?260:300)*k;raiz.getWorldQuaternion(qr);while(debe>=1){debe--;const a=random()*2*PI,f=sqrt(-2*Math.log(1-random()*.98))
    if(tapa){const r=1.0+1.9*random();pon(tapa.x+.19*cos(a),tapa.y+.09*random(),tapa.z+.19*sin(a),r*cos(a)+.6*sin(A.g),.4+2.5*random(),r*sin(a)+.6*cos(A.g),.6);continue}
    // Seis de cada diez suben derechas; las otras se abren como un paraguas.
    const recta=random()<.60,vy=(recta?4.9+.8*random():4.1+1.0*random())*sqrt(k),l=recta?.13*f:.38+.62*random();w.set(l*cos(a),0,l*sin(a)*.9+.30).applyQuaternion(qr);const d=random()*dt;pon(v.x+w.x*d,v.y+vy*d,v.z+w.z*d,w.x,vy,w.z)}
   const piso=M.suelo(A.x,A.z);let n=0
   for(let i=g.length-1;i>=0;i--){const o=g[i];o.vy-=CAE*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.y<piso+.05){if(random()<.05)M.motas({x:o.x,y:piso+.06,z:o.z},{n:2,color:'#dff3fb',vel:.5,sube:.9,cae:6,roza:.5,dur:.32,tam:.010,crece:1,suave:.1,ancho:.02,alfa:.8});g.splice(i,1)}}
   for(const o of g){const l=hypot(o.vx,o.vy,o.vz)||1;w.set(o.vx/l,o.vy/l,o.vz/l);q.setFromUnitVectors(UP,w);m.compose(e.set(o.x,o.y,o.z),q,w.set(o.r,o.r*(1.1+.34*l),o.r));gotas.setMatrixAt(n++,m)}
   gotas.count=n;gotas.instanceMatrix.needsUpdate=true
   if((vapor-=dt)<0&&k>.4&&!tapa){vapor=.13;M.motas({x:v.x+(random()-.5)*.5,y:v.y+1.0+.4*random(),z:v.z+(random()-.5)*.5},{n:1,color:'#eefaff',vel:.25,sube:.1,cae:.9,roza:1,dur:1.3,tam:.11,crece:2.4,suave:1,ancho:.1,alfa:.13})}
   // El arco mira siempre a la cámara, a media altura del agua.
   bruma+=((k>.5&&!tapa?1:0)-bruma)*(1-exp(-dt*(k>.5?.55:1.6)));const luz=.27*bruma*(1-.95*K.dia)*(1-K.oscuro);arco.visible=luz>.01;if(arco.visible){arco.material.opacity=luz;v.set(BOCA[0]-.10,.34,.62);raiz.localToWorld(v);arco.position.copy(v);arco.rotation.y=Math.atan2(K.camera.position.x-v.x,K.camera.position.z-v.z)}
   // Sonar, y mojar a quien se ponga debajo
   if((suena-=dt)<0&&k>.2){suena=1.75;v.set(...BOCA);raiz.localToWorld(v);M.sonar('chorroAgua',{x:v.x,z:v.z,y:1.2,fuerza:k})}
   v.set(BOCA[0],0,.45);raiz.localToWorld(v);const bajo=k>.5&&!K.activo&&hypot(K.p.x-v.x,K.p.z-v.z)<.85;if(bajo){K.mojar(.9);if(!dentro){M.sonar('chof',{fuerza:.5});M.gesto('yo','viva',1.5);juega=3}else if((juega-=dt)<0){juega=6;M.gesto('yo',M.elige(['lluvia','risa','lluvia']))}}dentro=bajo},
  quita(){for(const o of [gotas,nucleo,corona,arco,charco]){o.parent?.remove(o);o.geometry.dispose();o.material.dispose()}tx.dispose();vetas.dispose()}}
 return s
}
const atan=(r,c)=>Math.atan2(c.x-r.position.x,c.z-r.position.z)
