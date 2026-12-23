// El castillo de Iris, en la orilla: se llena el cubo, se le dan tres palmadas, se vuelca y se
// levanta despacio. Cinco torres, los adornos donde se quiera, y una ola que llena el foso.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {monigote} from '../monigotes.js'
import {TRASTOS as O,CONCHAS} from '../dibujos.js'
import {concha3D,TIPOS_CONCHA,superficie} from '../conchas3d.js'
import {COLOR as C,cielo,suelo,mar,sol,nube} from '../fondos.js'
import {add,quitar} from '../../fisica.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,floor,round,pow}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const X=378,Z=536.7,IRIS=4,HC=.27,HB=HC+.056,RB=.118,RA=.168 // la torre y el cubo: alto, radio de abajo y de arriba
// Torres: dónde van, a qué altura, desde dónde se trabajan (dx,dz del jugador) y dónde se pone la cámara
const TORRES=[{x:0,z:0,e:1.30,px:0,pz:-.70,c:[-2.15,1.02]},{x:-.60,z:-.52,e:1,px:-.06,pz:-.64,c:[-2.10,1.0]},{x:.60,z:-.52,e:1,px:.06,pz:-.64,c:[2.10,1.0]},{x:.60,z:.52,e:1,px:.64,pz:.04,c:[-.75,2.25]},{x:-.60,z:.52,e:1,px:-.64,pz:.04,c:[.75,2.25]}]
const MUROS=[[1,2],[2,3],[3,4],[4,1]],MOJADA=['#c99a5f','#d8ab70','#c08f54','#e0b67c']
// Sitios para adornar con el teclado: punta de la torre, cara del muro…
const HUECOS=[[-.60,.20,-.66,0,.1,-1],[.60,.20,-.66,0,.1,-1],[0,.36,-.16,0,.2,-1],[-.16,.16,-.585,0,.1,-1],[.16,.16,-.585,0,.1,-1],[.74,.18,.52,1,.1,0],[-.74,.18,.52,-1,.1,0]]
let j=null
const az=(x,y,z,n)=>{const v=sin(x*127.1+y*311.7+z*74.7+n*53.3)*43758.5453;return v-floor(v)}
// La arena no tiene un canto recto: cada punto se mueve un poco y las aristas se redondean.
function arena(g,k=.006){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,L=new Map(),K=[],fa=new T.Vector3(),fb=new T.Vector3(),fc=new T.Vector3();for(let i=0;i<p.count;i++){const x=round(p.getX(i)*900)/900,y=round(p.getY(i)*900)/900,z=round(p.getZ(i)*900)/900;K.push(x+','+y+','+z);p.setXYZ(i,x+(az(x,y,z,1)-.5)*k,max(0,y+(y>.004?(az(x,y,z,2)-.5)*k:0)),z+(az(x,y,z,3)-.5)*k)}
 for(let i=0;i<p.count;i+=3){fa.fromBufferAttribute(p,i);fb.fromBufferAttribute(p,i+1).sub(fa);fc.fromBufferAttribute(p,i+2).sub(fa);fb.cross(fc);for(let q=0;q<3;q++){const o=L.get(K[i+q]);o?o.add(fb):L.set(K[i+q],fb.clone())}}
 const n=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){fa.copy(L.get(K[i])).normalize();n.set([fa.x,fa.y,fa.z],i*3)}g.setAttribute('normal',new T.BufferAttribute(n,3));return g}
function pintarArena(g,base=.0){const p=g.attributes.position,c=new Float32Array(p.count*3),q=new T.Color(),w=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.5+.25*sin(x*31+z*17+y*9)+.25*sin(z*43-x*13+y*21);q.set(MOJADA[2]).lerp(w.set(MOJADA[3]),n).multiplyScalar(.86+.20*min(1,y/.36)+base);c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
function materialArena(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.97});m.customProgramCacheKey=()=>'arenaCastillo';m.onBeforeCompile=q=>{q.vertexShader='varying vec3 vGr;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGr=position;')
 q.fragmentShader='varying vec3 vGr;float hz(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float a=hz(floor(vGr*330.)),b=hz(floor(vGr*150.)+7.);diffuseColor.rgb*=1.+.30*(a-.5)*step(.35,b)+.10*(b-.5);diffuseColor.rgb+=vec3(.16,.13,.09)*step(.965,a);}')};return m}
const junta=L=>{let n=0;for(const g of L)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of L){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
// calidad 2: perfecta · 1: le falta alguna almena · 0: medio caída
function formaTorre(q,n){
 const L=[],caida=q?0:.055,perfil=[[RA,0],[RA*.985,.03],[RA*.97,.05],[RA*.985,.055],[RA*.93,.12],[RA*.86,.19],[RB+.004,HC-.035],[RB+.010,HC-.028],[RB+.010,HC-.010],[RB,HC]].map(([r,y])=>new T.Vector2(r,y))
 const cuerpo=new T.LatheGeometry(perfil,20),p=cuerpo.attributes.position;if(caida)for(let i=0;i<p.count;i++){const y=p.getY(i),l=max(0,(p.getX(i)*.8+p.getZ(i)*.6)/RA);p.setY(i,y-caida*l*pow(y/HC,2));p.setX(i,p.getX(i)*(1+.10*l*(1-y/HC)))}
 L.push(arena(cuerpo));L.push(arena(new T.CircleGeometry(RB,20).rotateX(-PI/2).translate(0,HC-caida*.3,0),.004))
 for(let i=0;i<7;i++){const falta=q===2?false:q===1?i===(n*3+2)%7:i<4;if(falta)continue;const a=i/7*2*PI+n;L.push(arena(new T.BoxGeometry(.050,.048,.036,1,1,1).rotateY(a).translate(sin(a)*(RB-.016),HC+.022-(q?0:.02),cos(a)*(RB-.016)),.008))}
 if(q<2)for(let i=0;i<(q?4:9);i++){const a=.6+i*.5+n,r=RA+.03+.05*az(i,n,1,2);L.push(arena(new T.IcosahedronGeometry(.016+.016*az(i,n,2,1),0).translate(sin(a)*r,.008,cos(a)*r),.01))}
 return pintarArena(junta(L),.02)}
function formaMuro(l){const L=[],n=8,w=.085,h=.165;const b=new T.BoxGeometry(l,h,w,14,4,2).translate(0,h/2,0),p=b.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h;p.setZ(i,p.getZ(i)*(1.35-.45*y))}L.push(arena(b,.009));for(let i=0;i<n;i++)if(i%2)L.push(arena(new T.BoxGeometry(l/n*.92,.036,w*.8).translate((i+.5)/n*l-l/2,h+.014,0),.008));return pintarArena(junta(L))}
function telaBandera(){const c=document.createElement('canvas');c.width=128;c.height=84;const x=c.getContext('2d');x.fillStyle='#ef5a48';x.fillRect(0,0,128,84);x.fillStyle='#fff6e2';x.beginPath();x.moveTo(24,44);x.quadraticCurveTo(28,24,58,24);x.quadraticCurveTo(92,24,98,44);x.quadraticCurveTo(104,40,102,28);x.quadraticCurveTo(110,34,112,28);x.quadraticCurveTo(116,46,104,54);x.quadraticCurveTo(88,66,58,64);x.quadraticCurveTo(28,62,24,44);x.fill();x.fillStyle='#22203a';x.beginPath();x.arc(42,42,3.4,0,7);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function agua(){ // El foso: un anillo redondeado que se va llenando desde el canal, y la lengua de la ola
 const mat=(n,frag)=>new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{t:{value:0},k:{value:0}},polygonOffset:true,polygonOffsetFactor:-2*n,vertexShader:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float t,k;float o(vec2 p){return sin(p.x*13.+t*1.7+sin(p.y*9.-t))*sin(p.y*15.-t*1.3+sin(p.x*7.+t*.8));}void main(){${frag}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})
 const P=[],U=[],I=[],n=88,rr=(a,A,B)=>{const c=cos(a),s=sin(a),e=pow(pow(abs(c)/A,4)+pow(abs(s)/B,4),-.25);return [c*e,s*e]}
 for(let i=0;i<=n;i++){const a=PI/2+i/n*2*PI,[x,z]=rr(a,1.02,.94),[u,v]=rr(a,1.26,1.18),h=min(i/n,1-i/n)*2;P.push(x,0,z,u,0,v);U.push(h,0,h,1);if(i<n){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3));g.setIndex(I)
 const foso=new T.Mesh(g,mat(2,'float b=min(vU.y,1.-vU.y);if(vU.x>k*1.04+.02*o(vP.xz*2.))discard;float f=smoothstep(k*1.04-.05,k*1.04,vU.x)*step(k,.98);float w=o(vP.xz);vec3 c=mix(vec3(.10,.46,.55),vec3(.35,.78,.80),.5+.35*w);c=mix(c,vec3(1.),max(f,smoothstep(.10,.02,b)*.75+smoothstep(.72,.95,w)*.55));gl_FragColor=vec4(c,.86);')),fondo=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,color:0x9a6d3e,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 const canal=new T.Mesh(new T.PlaneGeometry(.26,3.4,1,1).rotateX(-PI/2),mat(2,'float b=min(vU.x,1.-vU.x);if(vU.y<1.-k*1.05)discard;float w=o(vP.xz);vec3 c=mix(vec3(.10,.46,.55),vec3(.35,.78,.80),.5+.35*w);c=mix(c,vec3(1.),smoothstep(.12,.02,b)*.75+smoothstep(.72,.95,w)*.5);gl_FragColor=vec4(c,.86*smoothstep(0.,.05,vU.y));')),surco=new T.Mesh(canal.geometry,fondo.material)
 const ola=new T.Mesh(new T.PlaneGeometry(9,5.6,1,1).rotateX(-PI/2),mat(3,'float x=vP.x;float e=1.-k+.045*sin(x*1.7+t*.8)+.03*sin(x*3.9-t);float d=vU.y<0.?0.:(1.-vU.y)-e*0.;float y=1.-vU.y;float borde=.02+(1.-k)*.98+.05*sin(x*1.9+1.)+.03*sin(x*4.3+t*.6);if(y<borde)discard;float s=y-borde;float w=o(vP.xz*.8);vec3 c=mix(vec3(.62,.86,.84),vec3(.20,.62,.68),smoothstep(0.,.8,s));float f=smoothstep(.055,.0,s)+smoothstep(.55,.9,w)*smoothstep(.45,.05,s)*.8;c=mix(c,vec3(1.),clamp(f,0.,1.));float lado=smoothstep(0.,.16,vU.x)*smoothstep(1.,.84,vU.x);gl_FragColor=vec4(c,(.72+.28*clamp(f,0.,1.))*lado*smoothstep(1.,.92,y));'))
 foso.renderOrder=canal.renderOrder=4;ola.renderOrder=5;fondo.renderOrder=surco.renderOrder=3;return {foso,fondo,canal,surco,ola}}
function montar(M){
 const {K}=M,y=M.suelo(X,Z),g=new T.Group();g.name='Castillo de Iris';g.position.set(X,y,Z);K.scene.add(g)
 const mat=materialArena(),torre=TORRES.map(()=>null),muros=[],liso=M.prop
 for(const [a,b] of MUROS){const A=TORRES[a],B=TORRES[b],l=hypot(A.x-B.x,A.z-B.z)-RA*1.5,m=new T.Mesh(formaMuro(l),mat);m.position.set((A.x+B.x)/2,0,(A.z+B.z)/2);m.rotation.y=atan2(-(B.z-A.z),B.x-A.x);m.castShadow=m.receiveShadow=true;m.visible=false;m.puro=[a,b];g.add(m);muros.push(m)}
 // La puerta, en el muro que da a tierra
 const puerta=new T.Mesh(pintarArena(arena(new T.CircleGeometry(.062,12,0,PI).toNonIndexed(),.002)),new T.MeshLambertMaterial({color:0x6b4524}));puerta.position.set(0,.0,-.52-.062);puerta.rotation.y=PI;puerta.scale.y=1.55;puerta.visible=false;g.add(puerta)
 const cubo=new T.Group(),plastico=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,side:T.DoubleSide})
 cubo.add(M.prop('Cubo de playa',({sumar,curva})=>{sumar(new T.CylinderGeometry(RA+.014,RB+.014,HB,30,1,true),'#e9483a',0,HB/2);sumar(new T.CylinderGeometry(RA+.007,RB+.007,HB-.01,30,1,true),'#b8342b',0,HB/2+.004);sumar(new T.CircleGeometry(RB+.014,30).rotateX(-PI/2),'#d8402f',0,.002);sumar(new T.TorusGeometry(RB+.002,.006,6,30).rotateX(PI/2),'#c93a2c',0,.004);sumar(new T.TorusGeometry(RA+.015,.010,8,30).rotateX(PI/2),'#ffc93c',0,HB);for(let i=0;i<7;i++){const a=i/7*2*PI;sumar(new T.SphereGeometry(.017,8,6),'#ffe08a',sin(a)*(RA-.006),HC*.62,cos(a)*(RA-.006))}},plastico))
 const asa=M.prop('Asa',({curva})=>{const p=[];for(let i=0;i<=16;i++){const a=PI*i/16;p.push([cos(a)*(RA+.012),sin(a)*.17,0])}curva('#ffc93c',.0075,p)},plastico);asa.position.y=HB-.008;asa.rotation.x=1.35;cubo.asa=asa;cubo.add(asa)
 const dentro=new T.Mesh(pintarArena(arena(superficie(20,7,(u,v)=>{const a=u*2*PI;return [sin(a)*v,.10*(1-v*v),cos(a)*v,'#ffffff']}),.03)),mat);cubo.arena=dentro;cubo.add(dentro);g.add(cubo);cubo.visible=false
 const pala=new T.Group();pala.add(M.prop('Palita de playa',({sumar,tubo})=>{tubo('#2f9bd0',.010,[0,0,0],[0,.17,0],8);sumar(new T.TorusGeometry(.024,.008,6,14),'#2f9bd0',0,.188,0);const s=new T.SphereGeometry(.055,14,8,0,2*PI,0,PI*.5);s.scale(.95,.30,1.35).rotateX(PI/2);sumar(s,'#2787ba',0,-.050,-.006)},plastico));const carga=new T.Mesh(pintarArena(arena(new T.IcosahedronGeometry(.046,1),.012)),mat);carga.position.set(0,-.05,.022);carga.scale.set(1,1.1,.6);pala.carga=carga;pala.add(carga);pala.visible=false;K.scene.add(pala)
 const monton=new T.Mesh(pintarArena(arena(superficie(22,9,(u,v)=>{const a=u*2*PI,r=.27*v*(1+.12*sin(a*3));return [sin(a)*r,.13*pow(1-v,1.3),cos(a)*r,'#ffffff']}),.014)),mat);monton.receiveShadow=monton.castShadow=true;g.add(monton);monton.visible=false
 const mastil=new T.Group(),w=agua();mastil.add(M.prop('Mástil',({tubo,sumar})=>{tubo('#c99a5e',.006,[0,0,0],[0,.36,0],7);sumar(new T.SphereGeometry(.011,8,6),'#ffc93c',0,.365)}));const tela=new T.Mesh(new T.PlaneGeometry(.17,.11,10,1).translate(.088,0,0),new T.MeshStandardMaterial({map:telaBandera(),side:T.DoubleSide,roughness:.8}));tela.position.y=.30;tela.castShadow=true;mastil.tela=tela;mastil.add(tela);mastil.visible=false;g.add(mastil)
 w.fondo.position.y=.004;w.foso.position.y=.006;w.canal.position.set(0,.006,1.08+1.7);w.surco.position.set(0,.004,1.08+1.7);w.ola.position.set(0,.010,2.35);for(const k in w){w[k].visible=false;g.add(w[k])}
 // Un palo de puente sobre el foso, delante de la puerta
 const puente=M.prop('Puente',({sumar})=>{for(let i=0;i<4;i++)sumar(new T.CylinderGeometry(.012,.013,.34,7).rotateX(PI/2),i%2?'#c99a62':'#b78550',(i-1.5)*.027,.020,0)});puente.position.set(0,0,-1.06);puente.visible=false;g.add(puente)
 return {M,K,g,y,mat,torre,muros,puerta,cubo,pala,monton,mastil,agua:w,puente,adornos:[],cuerpo:null,t:0}
}
function ponTorre(i,q){j.torre[i]&&j.g.remove(j.torre[i]);const t=TORRES[i],m=new T.Mesh(formaTorre(q,i),j.mat);m.position.set(t.x,0,t.z);m.scale.setScalar(t.e);m.rotation.y=i*.9;m.castShadow=m.receiveShadow=true;m.calidad=q;j.g.add(m);j.torre[i]=m;return m}
function muro(m,al){m.visible=true;const M=j.M;m.scale.y=.02;M.anima(1.1,u=>m.scale.y=max(.02,suave(u)+.05*sin(u*PI*5)*(1-u)),al)}
function ponAdorno([t,x,y,z,a,b,c]){const m=concha3D(t,.95);m.position.set(x,y,z);const n=new T.Vector3(a,b,c).normalize(),u=new T.Vector3(0,1,0);if(n.y>.85)u.set(0,0,1);u.addScaledVector(n,-u.dot(n)).normalize();const l=new T.Vector3().crossVectors(n,u);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(l,n,u));m.rotateY(.35*sin(x*31+y*17));j.g.add(m);j.adornos.push(m);return m}
const ondea=(t,q=j.mastil.tela)=>{const p=q.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,sin(x*24-t*6.5)*.016*min(1,x*9))}p.needsUpdate=true}
function acabado(e){ // Todo puesto, tal como quedó
 const L=e.datos.q||[];TORRES.forEach((t,i)=>ponTorre(i,L[i]??2));for(const m of j.muros){m.visible=true;m.scale.y=1}for(const a of e.datos.a||[])ponAdorno(a);j.puerta.visible=j.puente.visible=j.mastil.visible=true;j.mastil.position.set(0,HC*1.30-.02,0);for(const k of ['foso','fondo','canal','surco'])j.agua[k].visible=true;j.agua.foso.material.uniforms.k.value=j.agua.canal.material.uniforms.k.value=1;j.cuerpo||=add(X,Z,2.0,1.8,0,.34)}
function vacia(){for(let i=0;i<5;i++)if(j.torre[i]){j.g.remove(j.torre[i]);j.torre[i]=null}for(const m of j.muros)m.visible=false;for(const a of j.adornos)j.g.remove(a);j.adornos=[];for(const o of [j.puerta,j.puente,j.mastil,j.cubo,j.monton,j.pala,...Object.values(j.agua)])o.visible=false;if(j.cuerpo){quitar(j.cuerpo);j.cuerpo=null}}

function crearMotor(M,r){
 const {K}=M,{e}=r,s={fase:'va',t:0,n:e.n,nivel:0,pal:0,sube:0,baja:0,ap:false,choca:0,pulso:0},esc=j.escena||=crearEscena(K,{clase:'jCastillo',salir:()=>K.soltar()})
 const cara={ceja:0,contenta:0,aprieta:0,tuerce:0,pasma:0,cierra:0,risa:0},A=new T.Vector3(),B=new T.Vector3(),ray=new T.Raycaster(),pt=new T.Vector2()
 let P=null,G=0,rapido=0,y0=0,alza0=0,hueco=0,enMano=null
 e.datos.q||=[];e.datos.a||=[]
 const pasa=(f)=>{s.fase=f;s.t=0}
 // De la torre al suelo de quien juega: dentro de su sistema (x a su izquierda, z delante)
 const local=(x,y,z,v=A)=>{const dx=X+x-K.p.x,dz=Z+z-K.p.z;return v.set(dx*cos(G)-dz*sin(G),y,dx*sin(G)+dz*cos(G))}
 function sitioDe(i){const t=TORRES[i];return {x:X+t.x+t.px,z:Z+t.z+t.pz,g:atan2(-t.px,-t.pz)}}
 function empieza(){const t=TORRES[s.n];s.x0=K.p.x;s.z0=K.p.z;P=sitioDe(s.n);G=P.g;s.nivel=s.meta=s.pal=s.sube=s.mal=0;s.rebosa=s.media=false;pasa('va')}
 function pulsa(raton){
  s.ap=true;y0=raton?.y??0;alza0=s.sube;s.arrastra=!!raton
  if(s.fase==='palmas'&&s.choca<=.02&&s.pal<3){s.choca=1;s.pal++;M.sonar('flan',{tono:.92+.10*s.pal});K.golpe(.012);M.dice(IRIS,['¡Pim!','¡Pam!','¡Pum!'][s.pal-1],{dur:.6,voz:false});if(s.pal>=3)M.luego(.34,()=>{if(s.fase==='palmas')pasa('vuelca')})}
  if(s.fase==='adorna'&&s.t>.5)adorna(raton)
  if(s.fase==='bandera'&&s.t>.6&&!s.clava){s.clava=true;s.t=0}}
 function suelta(){s.ap=false}
 function acabaTorre(){
  const q=s.nivel>.86&&s.nivel<1.12&&s.mal<.2?2:s.nivel>.6&&s.mal<.8?1:0,i=s.n;ponTorre(i,q);e.datos.q[i]=q;const m=j.torre[i],b=new M.Bote(1,22,.20);b.v=-3.2;M.anima(.9,(u,dt)=>{const v=TORRES[i].e*(1+(b.va(1,dt||.001)-1)*.6);m.scale.set(TORRES[i].e*(2-v/TORRES[i].e),v,TORRES[i].e*(2-v/TORRES[i].e))},()=>m.scale.setScalar(TORRES[i].e))
  M.motas({x:X+TORRES[i].x,y:j.y+.03,z:Z+TORRES[i].z},{n:14,color:MOJADA,vel:.9,sube:.9,cae:5,roza:1,dur:.6,tam:.012,crece:1,suave:0,ancho:.16,alfa:1})
  M.sonar('xilo',{tono:2**([0,4,7,12,16][i]/12)});if(q===2)M.sonar('xilo',{tono:2**([7,11,14,19,24][i]/12),delay:.10,fuerza:.7})
  M.gesto(IRIS,q===2?'viva':'aplaude',1.6);M.dice(IRIS,q===2?M.elige(['¡Halaaa, perfecta!','¡Qué flan!','¡Ni una grieta!']):q?M.elige(['¡Muy bien!','¡Esa vale!']):M.elige(['¡Parece una ruina!','Esa tiene mil años…']),{tarda:.25,dur:1.4});s.bien=q
  for(const w of j.muros)if(!w.visible&&w.puro.every(k=>j.torre[k]))M.luego(.35,()=>{muro(w);M.sonar('palada')})
  r.suma();s.n=i+1;pasa('mira')}
 // Dónde cae la concha: donde se señala, o en el siguiente hueco bonito
 function adorna(raton){
  if(enMano==null||s.va)return;let d=null
  if(raton){pt.set(raton.x,raton.y);ray.setFromCamera(pt,K.camera);const h=ray.intersectObjects([...j.torre,...j.muros].filter(Boolean),false)[0];if(h){const n=h.face.normal.clone().transformDirection(h.object.matrixWorld),q=j.g.worldToLocal(h.point.clone());d=[q.x+n.x*.004,q.y+n.y*.004,q.z+n.z*.004,n.x,n.y+.15,n.z]}else return}
  d||=HUECOS[hueco++%HUECOS.length];const tipo=tipos()[e.datos.a.length%tipos().length],m=enMano;s.va=true;const w=[tipo,...d.map(v=>+v.toFixed(3))]
  M.vuela(m,v=>j.g.localToWorld(v.set(d[0],d[1],d[2])),{dur:.34,alto:.16,giro:5,al(){M.quitar(m);const c=ponAdorno(w);const b=new M.Bote(1.5,24,.3);M.anima(.5,(u,dt)=>c.scale.setScalar(.95*b.va(1,dt||.001)));M.sonar('piedrita',{tono:1.25});M.motas({x:X+d[0],y:j.y+d[1],z:Z+d[2]},{n:5,color:MOJADA,vel:.3,sube:.3,cae:3,dur:.4,tam:.009,suave:0,ancho:.02,alfa:1});e.datos.a.push(w);r.guarda();s.va=false;enMano=null;if(e.datos.a.length>=6)pasa('bandera');else toma()}})}
 const tipos=()=>{const v=Object.keys(M.V.hallado?.conchas||{});return v.length>=3?v:['vieira','berberecho','estrella','lapa','caracola','cristal']}
 function toma(){const t=tipos();enMano=concha3D(t[e.datos.a.length%t.length],1);const m=M.mano('yo',0);m.add(enMano);enMano.position.set(0,-.085,.03);M.sonar('cromo',{tono:1.2})}
 return {s,escena:esc,despeja:1.6,
  abrir(){esc.abrir({pulsa,suelta,mueve(q){if(s.ap)rapido=max(rapido,0)},tecla:t=>{if(t==='Space'||t==='KeyE'||t==='Enter')pulsa(null)},levanta:t=>{if(t==='Space'||t==='KeyE'||t==='Enter')suelta()}});M.desdeAqui();if(e.n>=5)pasa('paso');else empieza()},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt,T0=TORRES[min(4,s.n)];s.choca=max(0,s.choca-dt*4.4)
   if(s.fase==='va'){const u=suave(t/.6);p.x=mez(s.x0,P.x,u);p.z=mez(s.z0,P.z,u);if(t<.6)K.anda(1.4,dt);if(t>.7){j.cubo.visible=j.monton.visible=j.pala.visible=true;pasa('llena')}}
   else if(s.fase==='llena'){
    if(t<.1&&!s.n)M.dice(IRIS,'¡Hasta arriba!',{dur:1.2})
    if(s.ap||s.media){const v=dt/.40;s.pulso+=v;const f=s.pulso%1;s.media=f>.06&&(s.ap||f<.80)&&!(f<v&&!s.ap);if(f>=.56&&f-v<.56){s.meta=(s.meta||s.nivel)+.205;M.sonar('palada',{tono:.95+.12*random()})}if(!s.ap&&f>.80){s.media=false;s.pulso=floor(s.pulso)+1}}
    s.nivel=M.hacia(s.nivel,s.meta||0,13,dt)
    if((s.meta||0)>1.14&&!s.rebosa){s.rebosa=true;M.dice(IRIS,'¡Que se sale!',{dur:.9})}
    if(s.rebosa&&random()<dt*14)M.motas({x:X+T0.x,y:j.y+HC*T0.e,z:Z+T0.z},{n:4,color:MOJADA,vel:.5,sube:.1,cae:5,roza:.6,dur:.6,tam:.010,crece:1,suave:0,ancho:.16,alfa:1})
    if(!s.ap&&!s.media&&(s.meta||0)>.80||(s.meta||0)>1.42){s.nivel=s.meta;pasa('palmas')}}
   else if(s.fase==='vuelca'){if(t>.62&&!s.cae){s.cae=true;M.sonar('flan',{tono:.8});M.golpe(.03);M.motas({x:X+T0.x,y:j.y+.01,z:Z+T0.z},{n:20,color:MOJADA,vel:1.3,sube:.5,cae:3,dur:.5,tam:.016,crece:1.4,suave:.6,ancho:.18})}if(t>1.0){s.cae=false;ponTorre(s.n,2);j.torre[s.n].visible=true;s.sube=0;alza0=0;if(!s.n)M.dice(IRIS,'Despacito…',{dur:1.2});pasa('levanta')}}
   else if(s.fase==='levanta'){
    const antes=s.sube,q=esc.raton;let meta=s.sube;if(s.ap){meta=s.sube+dt*.62;if(s.arrastra&&esc.raton.abajo)meta=max(meta,alza0+(q.y-y0)*1.15)}
    s.sube=max(s.sube,min(meta,s.sube+dt*3.2));const v=(s.sube-antes)/max(dt,1e-4);s.vel=M.hacia(s.vel||0,v,10,dt)
    if(s.vel>1.15){s.mal+=dt*2.6;if(random()<dt*20)M.motas({x:X+T0.x+(random()-.5)*.2,y:j.y+.2,z:Z+T0.z+(random()-.5)*.2},{n:4,color:MOJADA,vel:.5,sube:.3,cae:5,dur:.5,tam:.013,suave:0,ancho:.05,alfa:1})}
    if(s.sube>0&&random()<dt*9)M.motas({x:X+T0.x,y:j.y+.05+s.sube*.3,z:Z+T0.z},{n:1,color:MOJADA,vel:.2,sube:.05,cae:3,dur:.5,tam:.008,suave:0,ancho:.17,alfa:1})
    if(s.sube>=1)acabaTorre()}
   else if(s.fase==='mira'){if(t>1.45){if(s.n<5)empieza();else pasa('paso')}}
   else if(s.fase==='paso'){ // A la parte de tierra, para verlo de frente
    s.x1??=p.x;s.z1??=p.z;const u=suave(t/1.0),a0=atan2(s.x1-X,s.z1-Z),a1=PI-.42,a=a0+M.vuelta(a1-a0)*u,d=mez(hypot(s.x1-X,s.z1-Z),1.62,u);if(t<1){p.x=X+sin(a)*d;p.z=Z+cos(a)*d;K.anda(1.7,dt)}G=atan2(X-p.x,Z-p.z);if(t>1.1){j.cubo.visible=j.pala.visible=j.monton.visible=false;j.puerta.visible=true;M.sonar('palaCorta',{tono:.7});if(e.datos.a.length>=6)pasa('bandera');else{pasa('adorna');toma();M.dice(IRIS,'¡Ahora, las conchas!',{dur:1.3})}}}
   else if(s.fase==='bandera'){if(s.clava){if(t>.40&&!s.puesta){s.puesta=true;M.quitar(j.mastil);j.g.add(j.mastil);j.mastil.rotation.set(0,0,0);j.mastil.position.set(0,HC*1.30-.02,0);j.mastil.visible=true;M.sonar('gancho');M.sonar('flan',{tono:1.4,fuerza:.6});K.golpe(.012);const b=new M.Bote(.5,20,.16);b.v=0;M.anima(1.2,(u,dt)=>j.mastil.rotation.z=b.va(0,dt||.001))}if(t>1.0){pasa('ola');s.clava=false}}
    else if(!s.puesta&&j.mastil.parent===j.g){const m=M.mano('yo',0);m.add(j.mastil);j.mastil.visible=true;j.mastil.position.set(0,-.09,.03);j.mastil.rotation.set(PI,0,0)}}
   else if(s.fase==='ola')ola(dt,t)
   const gira=s.fase==='ola'&&t>1?PI-.42+PI+.0:G;K.rumbo+=M.vuelta((s.fase==='va'&&t<.45?atan2(P.x-s.x0,P.z-s.z0):s.fase==='paso'&&t<.9?atan2(X-p.x,Z-p.z)+1.2:G)-K.rumbo)*(1-exp(-11*dt));p.y=M.suelo(p.x,p.z)
   esc.ensenaSi({llena:(s.meta||0)<.8?'manten':null,palmas:'toca',levanta:'manten',adorna:t>.5&&!s.va?'toca':null,bandera:s.clava?null:'toca'}[s.fase]||null,dt)
   piezas(dt,T0);cuerpo(dt,T0);return 'idle'},
  encuadrar(q,dt){
   const alto=K.camera.aspect<1,f=s.fase,T0=TORRES[min(4,f==='mira'?s.n-1:s.n)]
   if(f==='ola'){const u=suave((s.t-.2)/2.6);M.camara(alto?[X-.95,j.y+2.05,Z-5.0]:[mez(X-2.5,X-2.1,u),j.y+mez(1.55,1.20,u),mez(Z-3.9,Z-3.5,u)],[X+(alto?.24:.35),j.y+(alto?.62:.44),Z+(alto?-.1:.3)],{fov:alto?60:45,dt,k:2.4})}
   else if(f==='adorna'||f==='bandera'||f==='paso')M.camara(alto?[X-.55,j.y+2.05,Z-4.75]:[X-1.30,j.y+1.42,Z-2.95],[X+(alto?.30:.24),j.y+(alto?.62:.36),Z-(alto?.55:.10)],{fov:alto?60:43,dt,k:4})
   else{const cx=X+T0.x,cz=Z+T0.z,m=f==='mira'?1.10:1,d=(alto?1.26:1.06)*m;M.camara([cx+T0.c[0]*d,j.y+1.14*d,cz+T0.c[1]*d],[cx+T0.px*.5,j.y+(alto?.48:.44)+(m-1),cz+T0.pz*.5],{fov:alto?50:43,dt,k:3.4})}},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();if(enMano){M.quitar(enMano);enMano=null}if(j.mastil.parent!==j.g){M.quitar(j.mastil);j.g.add(j.mastil);j.mastil.visible=false}j.cubo.visible=j.pala.visible=j.monton.visible=false;if(s.fase==='levanta'&&j.torre[s.n]){j.g.remove(j.torre[s.n]);j.torre[s.n]=null}
   if(r.activa&&e.n>=5&&e.datos.a.length>=6&&s.fase==='ola'&&!s.fin)termina()}
 }
 function termina(){s.fin=true;for(const k of ['foso','fondo','canal','surco'])j.agua[k].visible=true;j.agua.foso.material.uniforms.k.value=j.agua.canal.material.uniforms.k.value=1;j.agua.ola.visible=false;j.puente.visible=j.mastil.visible=j.puerta.visible=true;j.cuerpo||=add(X,Z,2.0,1.8,0,.34);const n=e.datos.q.filter(q=>q===2).length;r.fin({oro:n===5,marca:n})}
 function ola(dt,t){
  const w=j.agua,U=w.ola.material.uniforms;if(!s.surco){s.surco=true;w.fondo.visible=w.surco.visible=true;w.fondo.material.opacity=0;M.sonar('palada');M.sonar('palada',{delay:.3,tono:.9});M.anima(.7,u=>w.fondo.material.opacity=.75*u);M.dice(IRIS,'¡Mira, mira, que viene!',{tarda:.4,dur:1.6});M.gesto(IRIS,'senala',1.6)}
  if(t>.9){w.ola.visible=true;const u=min(1,(t-.9)/1.5),v=min(1,max(0,(t-3.1)/2.0));U.k.value=.86*(1-(1-u)**2.2)*(1-suave(v));if(!s.son){s.son=true;M.sonar('olita')}}
  if(t>1.9){w.canal.visible=w.foso.visible=true;w.canal.material.uniforms.k.value=min(1,(t-1.9)/.7);w.foso.material.uniforms.k.value=suave((t-2.4)/1.5);if(!s.gluglu&&t>2.4){s.gluglu=true;M.sonar('chorrito');M.sonar('chorrito',{delay:.4,tono:.85});M.motas({x:X,y:j.y+.05,z:Z+1.1},{n:16,color:['#ffffff','#bfeef0'],vel:.7,sube:1.1,cae:4,dur:.6,tam:.018,crece:1.2,suave:.5,ancho:.2});j.puente.visible=true;j.puente.scale.setScalar(.01);M.anima(.4,u=>j.puente.scale.setScalar(suave(u)))}}
  if(t>3.2&&!s.hurra){s.hurra=true;M.gesto(IRIS,'viva',2);M.gesto('yo','viva',2);M.sonar('palote');M.dice(IRIS,'¡Tiene foso de verdad!',{dur:1.8})}
  if(t>5.2&&!s.fin){K.soltar();if(!s.fin)termina()}}
 // El cubo, la palita y lo que llevan dentro
 function piezas(dt,T0){
  const c=j.cubo,f=s.fase,E=T0.e,yB=.0;c.scale.setScalar(E);const niv=min(1.25,s.nivel),h=niv<1?niv:1,r=mez(RB,RA,h)-.004;c.arena.visible=niv>.02&&f!=='levanta'&&f!=='mira';c.arena.position.y=.006+h*(HB-.024);c.arena.scale.set(r,niv>1?.22+(niv-1)*1.6:f==='llena'?.45:.10,r)
  if(f==='llena'||f==='palmas'||f==='va'){c.position.set(T0.x,yB,T0.z);c.rotation.set(0,G,0);const q=s.choca;c.scale.set(E*(1+.05*q),E*(1-.09*q),E*(1+.05*q));if(f==='palmas')c.arena.scale.y=mez(.34,.06,min(1,s.pal/3))}
  else if(f==='vuelca'){const u=min(1,s.t/.62),h=sin(PI*u);c.position.set(T0.x,E*HB*suave((u-.35)/.6)+.30*h,T0.z);c.rotation.set(0,G,0);c.rotateX(PI*suave((u-.12)/.76));if(s.t>.62){const q=exp(-(s.t-.62)*9)*cos((s.t-.62)*34);c.scale.set(E*(1+.07*q),E*(1-.10*q),E*(1+.07*q))}}
  else if(f==='levanta'){const v=s.sube,b=.020*sin(K.t*9)*(s.ap?1:.3)*(1-v);c.position.set(T0.x+b*.4,E*HB+v*.42,T0.z);c.rotation.set(PI,-G,b)}
  else if(f==='mira'){const u=suave(s.t/.5);c.position.set(T0.x+T0.px*u*1.0+cos(G)*-.42*u,mez(E*HB+.42,.0,u*u)+.1*sin(PI*u),T0.z+T0.pz*u+sin(G)*.42*u);c.rotation.set(PI*(1-u),G,0)}
  c.asa.rotation.x=M.hacia(c.asa.rotation.x,f==='vuelca'?-.5:1.35,8,dt)
  // El montón de arena, a la derecha de quien trabaja
  const dx=-cos(G)*.42+sin(G)*.42,dz=sin(G)*.42+cos(G)*.42;if(P){j.monton.position.set(P.x-X+dx,0,P.z-Z+dz);j.monton.scale.setScalar(1-.12*min(1,s.nivel))}
  j.pala.visible=f==='llena'||f==='va'&&s.n>0&&s.t>.5}
 function cuerpo(dt,T0){
  const f=s.fase,t=s.t,trab=f==='llena'||f==='palmas'||f==='vuelca'||f==='levanta'?1:f==='mira'?.62:0;s.ag=M.hacia(s.ag||0,trab,trab?9:6,dt);const ador=f==='adorna'||f==='bandera'?1:0;s.ad=M.hacia(s.ad||0,ador,6,dt)
  const u=s.pulso%1,act=s.ap||s.media,feliz=f==='mira'?suave(t/.15)*(1-suave((t-1.0)/.3))*(s.bien?1:.2):0
  const ob={ceja:f==='levanta'?.3+.5*s.sube:f==='mira'?.7:f==='ola'?.8:.15,contenta:f==='mira'?(s.bien===2?1.4:s.bien?.9:.35):f==='adorna'?.7:f==='ola'?1.2:.15,aprieta:f==='llena'||f==='levanta'?.65:f==='palmas'?.3:0,tuerce:f==='levanta'?.45:0,pasma:f==='mira'&&!s.bien&&t<.8?.7:f==='ola'&&t>.9&&t<2?.45:0,cierra:0,risa:f==='mira'&&s.bien===2?.6:0};for(const k in cara)cara[k]=M.hacia(cara[k],ob[k],12,dt)
  if(s.ag<.01&&s.ad<.01){M.cuerpo({cara});return}
  // Paladas: del montón al cubo
  const cava=suave(u/.30),lleva=suave((u-.28)/.28),echa=suave((u-.52)/.16)*(1-suave((u-.78)/.18)),vuelve=suave((u-.76)/.24)
  const px=mez(mez(-.30,-.13,lleva),-.30,vuelve),py=mez(mez(.36-.17*cava,.60,lleva),.36,vuelve),pz=mez(mez(.34+.05*cava,.40,lleva),.34,vuelve)
  local(T0.x,0,T0.z);const tz=A.z,tx=A.x,E=T0.e
  M.cuerpo({agacha:.98*s.ag+.42*s.ad+.05*s.choca,inclina:.34*s.ag+.26*s.ad+.10*s.choca+(f==='llena'&&act?.10*sin(u*2*PI):0)-(f==='levanta'?.16*s.sube:0),giro:f==='llena'&&act?-.16*(1-lleva)-.16*vuelve+.10*echa:0,nuca:-.10*s.ag-(f==='mira'?.1:0),tuerce:f==='levanta'?.06*sin(K.t*3):0,fondo:.02*s.ag,cara,
   mano(q){const der=q<0,w=s.ag
    if(f==='llena'){if(der){const k=act?1:0;s.kp=M.hacia(s.kp||0,k,10,dt);return {k:w,x:mez(-.24,px,s.kp),y:mez(.44,py,s.kp),z:mez(.36,pz,s.kp),rx:mez(-.5,-.9+1.0*echa,s.kp),rz:-.7*echa,forma:'barra',fuera:.8,alza:-.4}}return {k:w,x:tx+.10+RA*.6*E,y:HC*E+.03,z:tz-.10*E,rx:-1.3,rz:.5,forma:'borde',fuera:.9,alza:-.4}}
    if(f==='palmas')return der?{k:w,x:tx-.02,y:HC*E+.055+.17*(1-s.choca)*(s.pal<3?1:.6),z:tz-.02,rx:-1.55,forma:'abierta',fuera:.8,alza:-.3}:{k:w,x:tx+.10+RA*.6*E,y:HC*E*.7,z:tz-.05,rx:-1.2,rz:.6,forma:'borde',fuera:.9,alza:-.4}
    if(f==='vuelca'||f==='levanta'){const yb=f==='levanta'?E*HB*.72+s.sube*.42:mez(HC*E*.62,E*HB*.72,suave(t/.62))+.30*sin(PI*min(1,t/.62));return {k:w,x:tx+q*(RA*E+.045),y:yb,z:tz-.05,rx:-1.25,rz:q*.9,forma:'borde',fuera:.95,alza:-.25}}
    if(f==='mira'&&feliz>.02){const m=.05*sin(t*17+q);return {k:feliz,x:q*(.27+m*.4),y:1.02+m,z:.06,rx:-2.6,forma:'abierta',fuera:1,alza:.2,frente:-.2}}
    if(s.ad>.02){if(!der)return {k:s.ad*.7,x:.16,y:.62,z:.30,rx:-1.1,forma:'abierta',fuera:.7};const clava=f==='bandera'&&s.clava?suave(t/.36):0;return {k:s.ad,x:mez(-.16,.02,clava),y:mez(.74+.012*sin(K.t*3),.78,clava),z:mez(.36,.62,clava),rx:f==='bandera'?-.35:-1.3,forma:'pinza',fuera:.7,alza:-.4}}
    return null}})
  if(j.pala.visible){const m=M.mano('yo',0);if(j.pala.parent!==m){m.add(j.pala);j.pala.position.set(0,-.075,.02);j.pala.rotation.set(PI*.94,0,0)}j.pala.carga.visible=act&&u>.26&&u<.64}
 }
}
export default {
 id:'castillo',titulo:'El castillo de Iris',de:IRIS,donde:'La orilla',picto:'castillo',semilla:61,meta:5,manual:true,repite:true,
 puesto:{x:X+.9,z:Z-1.75,rumbo:-2.6},llama:'¡Ven, que hay arena buena!',hora:'dia',
 pide:[{t:'La arena de aquí es la mejor.',g:'puntillas'},{t:'¿Hacemos un castillo con foso?',g:'botes'}],otra:[{t:'¿Hacemos otro más grande?',g:'botes'}],
 recuerda:'¡Trae el cubo!',alRecordar(M,e,r){entrar(M,r)},frente:PI,gesto:'viva',alegria:'botes',escribe:m=>m===5?'Cinco torres perfectas':m+(m===1?' torre perfecta':' torres perfectas'),dato:e=>e.oro?'Ni una grieta':'',
 icono:d=>O.castillo(d,32,32,.95),
 paso:(d,i)=>d.en(32,34,i?1:1.12,d=>d.forma('M-17 22L-14 -10L-19 -10L-19 -22L-11 -22L-11 -16L-4 -16L-4 -22L4 -22L4 -16L11 -16L11 -22L19 -22L19 -10L14 -10L17 22Z','#f0bd72')),
 dibujo:d=>{cielo(d,C.cielo,.38);sol(d,46,38);nube(d,236,34);mar(d,92,150);suelo(d,'#f3d79a',.60)
  d.forma('M58 196Q160 168 262 196Q270 222 160 224Q50 222 58 196Z','#6cc7e8').forma('M78 192Q160 172 242 192Q246 210 160 212Q74 210 78 192Z','#f0c885')
  const torre=(x,y,k)=>d.en(x,y,k,d=>d.forma('M-17 22L-14 -10L-19 -10L-19 -22L-11 -22L-11 -16L-4 -16L-4 -22L4 -22L4 -16L11 -16L11 -22L19 -22L19 -10L14 -10L17 22Z','#eab265'))
  d.forma('M104 172L216 172L218 200L102 200Z','#e5aa5c');torre(160,150,1.35);torre(106,176,1.05);torre(214,176,1.05);d.forma('M150 200L150 186Q160 174 170 186L170 200Z','#7a4e28');d.linea('M160 120L160 92',{g:2.6}).forma('M160 92L188 99L160 108Z','#ef5a48');CONCHAS.vieira(d,130,188,.30);CONCHAS.estrella(d,192,186,.30)
  monigote(d,'yo',{x:44,y:226,h:100,cara:'risa',mi:[-24,-66],md:[26,-40]});monigote(d,IRIS,{x:280,y:224,h:88,cara:'grito',mi:[-28,-62],md:[26,-62]})},
 musica:{aire:'habanera',ritmo:96,acordes:'F C G7 C',timbre:'marimba',melodia:'A4 .5, C5 .5, F5 1, E5 .5, D5 .5, C5 1, B4 .5, D5 .5, G5 .5, F5 .5, E5 2'},
 preparar(M){j=montar(M)},
 restaurar(M,e){acabado(e)},
 empezar(M,e,r,vuelve){
  if(!vuelve){vacia();e.datos={q:[],a:[]}}else{(e.datos.q||[]).slice(0,e.n).forEach((q,i)=>ponTorre(i,q));for(const w of j.muros)if(w.puro.every(k=>j.torre[k])){w.visible=true;w.scale.y=1}for(const a of e.datos.a||[])ponAdorno(a)}
  r.entrada=M.sitio({x:X,z:Z-1.2,r:2.6,prio:-3,texto:'Seguir con el castillo',icono:'castillo',permite:()=>r.activa,usa:()=>entrar(M,r)})
  if(vuelve)M.plantar(IRIS,X+1.5,Z-.4,{rumbo:-PI/2,espera:true});else{M.ir(IRIS,X+1.5,Z-.4,{v:2,al:b=>Object.assign(b.orden,{espera:true})});M.luego(.25,()=>{if(r.activa&&!M.K.activo)entrar(M,r)})}},
 tick(dt,M,e,r){olas(dt);
  // Iris ayuda: alisa los muros en cuclillas mientras se llena el cubo
  const b=M.vecino(IRIS),m=j.motor?.s;if(!b.orden||b.orden.ruta)return;const cerca=M.K.activo?.motor===j.motor&&m&&['llena','palmas','vuelca','levanta'].includes(m.fase),k=r.ag=M.hacia(r.ag||0,cerca?1:0,5,dt);if(k<.01){b.pose.encargo=null;return}
  b.orden.mira={x:X,z:Z,y:0};const t=M.K.t*5.2;b.pose.encargo={agacha:k,inclina:.34*k,cara:{contenta:.6*k},mano:s=>({k:k*.95,x:s*.11,y:.26+.07*max(0,sin(t+(s>0?PI:0))),z:.44,rx:-1.5,forma:'abierta',fuera:.8,alza:-.4})}},
 fondo(dt,M){if(j&&M.dist({x:X,z:Z})<50)olas(dt)},
 objetivo:(M)=>M.K.activo?null:M.dist({x:X,z:Z})>4?{x:X,z:Z-1.2,nombre:'El castillo'}:null,
 acabar(M,e,r,bien){r.entrada?.quitar();r.entrada=null;M.pose(IRIS,null);if(!bien){M.soltar(IRIS);if(r.otra){vacia();acabado(e)}}},
 limpiar(M){if(j)vacia()}
}
function olas(dt){j.t+=dt;for(const k of ['foso','canal','ola'])j.agua[k].material.uniforms.t.value=j.t;if(j.mastil.visible)ondea(j.t)}
function entrar(M,r){if(M.K.activo)return;const m=crearMotor(M,r);j.motor=m;M.K.motor(m,'');m.abrir()}
