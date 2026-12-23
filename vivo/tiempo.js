// El tiempo que hace: nubes, lluvia, charcos, truenos y arcoíris. Quien quiera una tormenta (o solo unas gotas)
// lo pide con M.tiempo.pon({nublo,lluvia,arco},segundos); aquí se hace poco a poco y se recoge solo.
import * as T from 'three'
import {crearTechos} from './techos.js'
import {techoGLSL} from '../tormenta.js'
import {hayVaso,NIVEL} from '../agua-piscina.js'
import {coast} from '../fisica.js'
const {sin,cos,min,max,abs,hypot,exp,floor,PI,random}=Math,lim=(v,a,b)=>max(a,min(b,v)),sv=u=>(u=lim(u,0,1))*u*(3-2*u)
const RADIO=11,CAE=10.5,SALPICAN=230,CHARCOS=9
export function crearTiempo(K,M){
 const {scene}=K,V=scene.userData.tiempo,techos=crearTechos(K),pide={nublo:0,lluvia:0,arco:0},va={nublo:0,lluvia:0,arco:0},ritmo={nublo:6,lluvia:3,arco:5},Q=[]
 const u={techo:V.techo,centroTecho:V.centroTecho,t:{value:0},lluvia:{value:0},ojo:{value:new T.Vector3()},viento:{value:new T.Vector2(.10,-.13)},luz:{value:new T.Color('#e4eef4')}}
 let lote=null,mojado=0,cae=0,moja=0
 // ── Los hilos de lluvia: están quietos en el mundo y son ellos los que caen ──
 function crear(){
  const n=K.tactil?760:1450,g=new T.InstancedBufferGeometry(),s=new Float32Array(n*4);g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(let i=0;i<n*4;i++)s[i]=random();g.setAttribute('azar',new T.InstancedBufferAttribute(s,4));g.instanceCount=0
  const hilos=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec4 azar;uniform float t;uniform vec3 ojo;uniform vec2 viento;varying float vA;varying float vY;${techoGLSL}
    void main(){float V=${CAE.toFixed(1)}*(.86+.28*azar.w),H=9.;vec2 q=mod(azar.xy*${(RADIO*2).toFixed(1)}-ojo.xz,${(RADIO*2).toFixed(1)})-${RADIO.toFixed(1)};vec3 p;p.y=mod(azar.z*H-t*V-ojo.y,H)+ojo.y-3.2;p.xz=ojo.xz+q-viento*(p.y-ojo.y);
     float L=.34+.30*azar.w;vec3 a=p,b=p+vec3(-viento.x,1.,-viento.y)*L;vec4 A=viewMatrix*vec4(a,1.),B=viewMatrix*vec4(b,1.);vec2 e=normalize(B.xy-A.xy+vec2(1e-5));vec4 m=mix(A,B,position.y);float z=max(.1,-m.z);m.xy+=vec2(-e.y,e.x)*position.x*(.0042+.0011*z);
     float r=length(q);vA=smoothstep(.55,1.5,z)*(1.-smoothstep(${(RADIO*.62).toFixed(1)},${RADIO.toFixed(1)},r))*(.34+.30*azar.w);vY=position.y;if(alturaTecho(p.xz)>p.y-.05)vA=0.;gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
   fragmentShader:`uniform vec3 luz;varying float vA;varying float vY;void main(){gl_FragColor=vec4(luz,vA*smoothstep(1.,.35,vY)*smoothstep(0.,.10,vY));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}))
  hilos.name='Lluvia';hilos.frustumCulled=false;hilos.renderOrder=7
  // ── Los golpes en el suelo: un anillo y una coronita ──
  const c=new T.InstancedBufferGeometry(),d=new Float32Array(SALPICAN*4).fill(-9),P=[],I=[];for(let i=0;i<=10;i++){const a=i/10*2*PI;P.push(sin(a),0,cos(a),sin(a),1,cos(a))}for(let i=0;i<10;i++){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}
  c.setAttribute('position',new T.Float32BufferAttribute(P,3));c.setIndex(I);const att=new T.InstancedBufferAttribute(d,4).setUsage(T.DynamicDrawUsage);c.setAttribute('gota',att)
  const coronas=new T.Mesh(c,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec4 gota;uniform float t;varying float vA;varying float vY;void main(){float a=(t-gota.w)/.30;vY=position.y;vA=a>0.&&a<1.?1.-a:0.;float r=.008+.040*sqrt(max(0.,a)),h=.036*4.*a*(1.-a);vec3 p=gota.xyz+vec3(position.x*(r+.018*position.y),position.y*h+.006,position.z*(r+.018*position.y));gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform vec3 luz;varying float vA;varying float vY;void main(){gl_FragColor=vec4(luz,vA*(.62-.50*vY));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}))
  coronas.name='Salpicaduras';coronas.frustumCulled=false;coronas.renderOrder=6
  // ── Los charcos: el cielo del revés, con sus aros ──
  const cielo=scene.userData.cielo,ch=[]
  for(let i=0;i<CHARCOS;i++){const w={...cielo.uniforms,t:u.t,lluvia:u.lluvia,lleno:{value:0},forma:{value:new T.Vector4(random()*9,random()*9,.8+.4*random(),1)},golpe:{value:new T.Vector4(0,0,-9,0)},niebla:{value:0}}
   const m=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.ShaderMaterial({uniforms:w,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,
    vertexShader:'varying vec3 vW;varying vec2 vQ;void main(){vQ=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:cielo.palette+`uniform float t;uniform float lluvia;uniform float lleno;uniform vec4 forma;uniform vec4 golpe;varying vec3 vW;varying vec2 vQ;
     float az(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*43758.5453);}
     vec2 aros(vec2 p,float k,float s){vec2 g=floor(p*k),f=fract(p*k)-.5;float h=az(g+s),a=fract(t*(1.1+.5*h)+h*7.),on=step(az(g+s+floor(t*(1.1+.5*h)+h*7.)),.25+.6*lluvia);vec2 d=f-.42*(vec2(az(g+3.1+s),az(g+7.7+s))-.5);float r=length(d);return on*d/max(r,.01)*sin(46.*(r-.42*a))*smoothstep(.09,0.,abs(r-.42*a))*(1.-a);}
     void main(){vec2 q=vQ*forma.z;float a=atan(q.x,q.y),r=length(q),b=.70+.10*sin(a*2.+forma.x)+.08*sin(a*3.+forma.y)+.05*sin(a*5.-forma.x*2.),m=smoothstep(0.,.055,b*lleno-r);if(m<=.01)discard;
      vec2 n=vec2(0.);if(lluvia>.01)n=(aros(vW.xz,4.6,0.)+aros(vW.xz+.13,3.1,5.))*.20*min(1.,lluvia*1.6);
      float e=t-golpe.z;if(e>0.&&e<2.2){vec2 d=vW.xz-golpe.xy;float l=length(d),f=1.5*e;n+=d/max(l,.02)*sin(24.*(l-f))*smoothstep(.45,0.,abs(l-f))*exp(-1.9*e)*golpe.w*.5;}
      vec3 v=normalize(vW-cameraPosition),N=normalize(vec3(n.x,1.,n.y)),R=reflect(v,N);R.y=abs(R.y)+.02;float F=.16+.84*pow(1.-clamp(dot(-v,N),0.,1.),2.6);
      vec3 c=sky(normalize(R))*mix(.80,1.,F),fondo=vec3(.060,.052,.045);float orilla=smoothstep(.0,.16,b*lleno-r);c=mix(fondo,c,F*(.35+.65*orilla));c+=vec3(.55)*pow(max(0.,dot(R,sun)),180.)*(1.-nublo);if(noche>0.)c=mix(c,nocturno(c),1.);
      gl_FragColor=vec4(c,m*mix(.42,.93,max(F,orilla*.7)));
      ${cielo.output}}`}))
   m.name='Charco';m.renderOrder=1;m.visible=false;m.frustumCulled=true;scene.add(m);ch.push({m,w,x:0,z:0,r:.9,k:0})}
  // ── La corona de los chapuzones ──
  const cg=new T.BufferGeometry(),cp=[],ci=[],J=36,H=5;for(let i=0;i<=J;i++){const z=i%J,al=.55+.45*abs(sin(z*2.4+1.3*sin(z*.9)))*(z%2?1:.62);for(let k=0;k<=H;k++)cp.push(i/J*2*PI,k/H,al)}
  for(let i=0;i<J;i++)for(let k=0;k<H;k++){const a=i*(H+1)+k;ci.push(a,a+H+1,a+1,a+1,a+H+1,a+H+2)}cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));cg.setIndex(ci)
  const coronon=[0,1,2,3].map(()=>{const m=new T.Mesh(cg,new T.ShaderMaterial({uniforms:{a:{value:0},f:{value:1},luz:u.luz},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`uniform float a,f;varying float vV,vF;void main(){float v=position.y,al=position.z,s=sin(position.x),c=cos(position.x),e=sqrt(a),r=(.07+.30*e)*(.6+.5*f)+.17*f*v*v*e+.02*al*v,h=.36*f*al*4.*a*(1.-a)*(1.-.35*a);
     vec3 p=vec3(s*r,h*v*(1.35-.35*v),c*r),n=normalize(vec3(s,.55*v,c));vec4 w=modelMatrix*vec4(p,1.);vec3 o=normalize(cameraPosition-w.xyz);n=normalize(mat3(modelMatrix)*n);vF=1.-abs(dot(o,n));vV=v;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform float a;uniform vec3 luz;varying float vV,vF;void main(){float k=(.10+.62*vF*vF+.55*smoothstep(.72,1.,vV))*(1.-smoothstep(.55,1.,a));gl_FragColor=vec4(mix(vec3(.42,.62,.72),luz*1.05,clamp(vF*.7+smoothstep(.6,1.,vV),0.,1.)),k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));m.name='Corona de agua';m.visible=false;m.renderOrder=7;scene.add(m);return {m,t:9,dura:.4,f:1}})
  scene.add(hilos,coronas);return {hilos,coronas,att,d,n,ch,coronon,sig:0}}
 // Un charco nace donde haya sitio, al aire libre, y no encima de otro.
 function charcoEn(o){for(let i=0;i<9;i++){const a=random()*2*PI,d=2.2+11*Math.sqrt(random()),x=K.p.x+sin(a)*d,z=K.p.z+cos(a)*d,r=.62+.55*random();if(z>472||hayVaso(x,z)||hayVaso(x+r,z)||hayVaso(x-r,z)||hayVaso(x,z+r)||hayVaso(x,z-r)||techos.cubierto(x,z,M.suelo(x,z))||lote.ch.some(q=>q.k>.02&&q!==o&&hypot(q.x-x,q.z-z)<q.r+r+.5)||!M.claro(x,z,r*.75))continue
   o.x=x;o.z=z;o.r=r;o.y=M.suelo(x,z);o.m.position.set(x,o.y+.012,z);o.m.scale.set(r,1,r);o.m.rotation.y=random()*6;o.k=.03;return true}return false}
 const en=(x,z,m=.80)=>lote?.ch.find(o=>o.k>.35&&hypot(o.x-x,o.z-z)<o.r*o.k*m)
 // Pisar un charco: ondas, una corona de agua que se abre y las gotas que salen despedidas.
 function salpica(o,x,z,fuerza=1){
  const y=o.y+.02,f=min(1.4,fuerza),q=lote.coronon.find(q=>q.t>=q.dura)||lote.coronon[0];o.w.golpe.value.set(x,z,u.t.value,f)
  M.sonar(f>.4?'chof':'charco',{x,y,z,fuerza:.35+.75*f,tono:.92+.18*random()})
  if(f>.3){q.t=0;q.dura=.34+.16*f;q.f=f;q.m.position.set(x,y,z);q.m.rotation.y=random()*6;q.m.visible=true;q.m.material.uniforms.f.value=f}
  M.motas({x,y,z},{n:Math.ceil(5+20*f),color:['#ffffff','#dff3fb','#a9d3e6'],vel:.7+1.5*f,sube:.9+1.7*f,cae:8.5,roza:.5,dur:.40+.22*f,tam:.011+.007*f,crece:.7,suave:.08,ancho:.05+.09*f,alfa:.9})}
 const T_={
  // Lo que se quiere y en cuántos segundos. Lo que no se diga se queda como estaba.
  pon(o,s){for(const k in o){pide[k]=o[k];if(s)ritmo[k]=s}},get va(){return va},get pide(){return pide},techos,charcos:()=>lote?.ch.filter(o=>o.k>.3)||[],enCharco:en,salpica,
  cubierto:(x=K.p.x,z=K.p.z)=>techos.cubierto(x,z,M.suelo(x,z)),
  // El dedo hacia el arcoíris, para quien quiera señalarlo.
  haciaArco:Math.atan2(V.eje.value.x,V.eje.value.z),
  // Fogonazo y, según lo lejos que caiga, el trueno.
  relampago(lejos=1.2){Q.push({t:0,lejos,f:.7+.3*random()})},
  limpiar(){for(const k in va)va[k]=pide[k]=0;Q.length=0;moja=V.mojado.value=0;aplica(0);if(lote)for(const o of lote.ch){o.k=0;o.m.visible=false}},
  get llueve(){return va.lluvia},
  tick(dt){for(const k in va)if(va[k]!==pide[k]){const p=dt/max(.05,ritmo[k]),d=pide[k]-va[k];va[k]=abs(d)<=p?pide[k]:va[k]+Math.sign(d)*p}aplica(dt)}}
 function aplica(dt){
  V.nublo.value=sv(va.nublo);V.cortina.value=va.lluvia;V.arco.value=sv(va.arco);V.nubeT.value+=dt*.10
  let r=0;for(let i=Q.length-1;i>=0;i--){const q=Q[i];q.t+=dt;r=max(r,q.f*(q.t<.07?q.t/.07:exp(-(q.t-.07)*9)+.55*(q.t>.17?exp(-(q.t-.17)*6):0)));if(!q.dicho&&q.t>q.lejos){q.dicho=true;M.sonar(q.lejos>2?'truenoLejos':'trueno',{fuerza:q.lejos>2?.8:1.1,tono:.92+.16*random()});if(q.lejos<1.6)M.golpe(.07)}if(q.t>4)Q.splice(i,1)}
  V.rayo.value=min(1,K.prefs.quieto?r*.3:r)
  const L=va.lluvia;if(!lote&&L<=.001&&!pide.lluvia)return
  if(L>.001||pide.lluvia>0)techos.tick(true);if(!lote)lote=crear()
  u.t.value+=dt;u.lluvia.value=L;u.ojo.value.copy(K.camera.position);u.luz.value.setRGB(.80,.87,.92).multiplyScalar(1-.45*K.oscuro)
  lote.hilos.visible=L>.001;lote.coronas.visible=L>.001||moja>.3;lote.hilos.geometry.instanceCount=floor(lote.n*min(1,L));
  // Salpicaduras: delante de la cámara y cerca
  if(L>.001){cae+=dt*SALPICAN/.32*L;const C=K.camera,e=C.matrixWorld.elements,fx=-e[8],fz=-e[10],l=hypot(fx,fz)||1;let n=0;while(cae>1&&n<40){cae--;n++;const a=(random()-.5)*2.3,d=1+8.5*Math.sqrt(random()),x=C.position.x+(fx/l*cos(a)+fz/l*sin(a))*d,z=C.position.z+(fz/l*cos(a)-fx/l*sin(a))*d,y=hayVaso(x,z)?NIVEL:z>coast(x)-1.5?-9:M.suelo(x,z);if(y<-3||techos.cubierto(x,z,y))continue;const i=lote.sig++%SALPICAN*4;lote.d[i]=x;lote.d[i+1]=y;lote.d[i+2]=z;lote.d[i+3]=u.t.value-.02*random()}if(cae>1)cae=0;lote.att.needsUpdate=true}
  for(const q of lote.coronon)if(q.m.visible){q.t+=dt;if(q.t>=q.dura)q.m.visible=false;else q.m.material.uniforms.a.value=q.t/q.dura}
  // Cuando ya no llueve, los pinos siguen soltando gotas un rato
  if(L<.05&&moja>.35&&random()<dt*7){const a=random()*6.283,d=1+5*random(),x=K.p.x+sin(a)*d,z=K.p.z+cos(a)*d;if(M.sombra(x,z)>.45&&!techos.cubierto(x,z,M.suelo(x,z))){const i=lote.sig++%SALPICAN*4;lote.d[i]=x;lote.d[i+1]=M.suelo(x,z);lote.d[i+2]=z;lote.d[i+3]=u.t.value;lote.att.needsUpdate=true;if(d<3)M.sonar('gotita',{x,z,tono:.8+.5*random(),fuerza:.5})}}
  // Charcos: crecen mientras llueve y tardan en secarse
  moja=lim(moja+dt*(L>.2?.15*L:L>.02?0:-.0105),0,1);V.mojado.value=moja
  let i=0;for(const o of lote.ch){const quiere=L>.25;if(!o.k&&quiere&&techos.listo&&(o.pausa=(o.pausa||0)-dt)<0){o.pausa=.35+i*.25;charcoEn(o)}
   if(o.k>0){o.k=lim(o.k+dt*(quiere?.11*(1.1-o.k)*L*2:L>.02?0:-.012),0,1);if(o.k>0&&hypot(o.x-K.p.x,o.z-K.p.z)>34&&!M.enPantalla(o.x,o.z,0))o.k=0;o.m.visible=o.k>.01;o.w.lleno.value=sv(o.k)*1.1}i++}
  // Pisarlos
  const m=K.motion;if(!K.activo&&!K.modo){const o=en(K.p.x,K.p.z);if(m.land>.08&&o){salpica(o,K.p.x,K.p.z,.7+m.land*1.1);T_.alPisar?.(o,m.land)}else if(m.step&&K.enSuelo){const q=en(m.step.x??K.p.x,m.step.z??K.p.z,.95);if(q){salpica(q,m.step.x??K.p.x,m.step.z??K.p.z,.08+.075*(m.speed||0));T_.alPisar?.(q,0)}}}
  if(L>.3&&!T_.cubierto())K.mojar(min(1,mojado=min(1,mojado+dt*.22*L)));else mojado=max(0,mojado-dt*.1)
 }
 return T_
}
