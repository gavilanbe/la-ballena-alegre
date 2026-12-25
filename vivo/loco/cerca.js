// Lo que queda tan cerca de la cara que no hay manera de enfocarlo: los barrotes y tus propios puños.
// Se pintan aparte, en pequeño, y se ponen borrosos encima de lo que se ve dentro.
import * as T from 'three'
import {aspecto,BASE} from '../../aspecto.js'
const {sin,cos,min,max,abs,PI,round}=Math
const COPIA=`varying vec2 vQ;void main(){vQ=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`
export function crearCerca(K,A){
 const S=A.sueltos,esc=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.012,5),casa=new T.Group(),rt=new T.WebGLRenderTarget(320,200,{type:T.HalfFloatType,generateMipmaps:false})
 casa.position.copy(A.grupo.position);casa.rotation.copy(A.grupo.rotation);esc.add(casa)
 const dia=new T.Color(1,1,1),u={uDia:{value:dia}},luz=(m)=>{m.onBeforeCompile=s=>{s.uniforms.uDia=u.uDia;s.vertexShader='varying vec3 vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvN=normalize(mat3(modelMatrix)*normal);');s.fragmentShader='uniform vec3 uDia;varying vec3 vN;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n{vec3 n=normalize(vN);diffuseColor.rgb*=uDia*(.13+.80*pow(max(0.,-n.z*.86+n.y*.42),1.35)+.12*max(0.,n.y));}')};return m}
 const hierro=luz(new T.MeshBasicMaterial({map:A.map,vertexColors:true})),hoja=new T.Mesh(S.hojas[0].geometry,hierro);casa.add(hoja)
 // Un puño cerrado sobre un barrote, visto desde detrás: nudillos, pulgar y la manga que baja.
 const piel=luz(new T.MeshBasicMaterial({color:0xffffff})),manga=luz(new T.MeshBasicMaterial({color:0xffffff})),capsula=(g,m,a,b,r)=>{const A3=new T.Vector3(...a),B3=new T.Vector3(...b),L=A3.distanceTo(B3),o=new T.Mesh(new T.CapsuleGeometry(r,L,4,10),m);o.position.copy(A3).add(B3).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B3.sub(A3).normalize());g.add(o);return o}
 const puno=s=>{const g=new T.Group();for(let i=0;i<4;i++){const y=.030-i*.0185,r=.0098-.0009*abs(i-1);capsula(g,piel,[s*.022,y,-.010],[s*.017,y+.001,.016],r);capsula(g,piel,[s*.017,y+.001,.016],[-s*.010,y,.018],r*.95);capsula(g,piel,[-s*.010,y,.018],[-s*.016,y-.001,-.002],r*.88)}
  const p=new T.Mesh(new T.SphereGeometry(1,14,10),piel);p.scale.set(.020,.040,.020);p.position.set(s*.018,.002,-.018);g.add(p);capsula(g,piel,[s*.014,-.012,-.026],[-s*.012,.020,-.018],.0105);capsula(g,piel,[-s*.012,.020,-.018],[-s*.017,.036,-.010],.0092)
  capsula(g,piel,[s*.022,-.020,-.030],[s*.040,-.085,-.075],.0185);capsula(g,manga,[s*.040,-.085,-.075],[s*.085,-.24,-.20],.033);
  if(s<0){const p=new T.Mesh(new T.TorusGeometry(.0205,.0042,6,18),luz(new T.MeshBasicMaterial({color:0x1f9d94})));p.position.set(s*.0315,-.054,-.054);p.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(s*.018,-.065,-.045).normalize());g.add(p);const q=p.clone();q.material=luz(new T.MeshBasicMaterial({color:0xf2c33a}));q.position.x+=s*.0032;q.position.y-=.0115;q.position.z-=.0080;g.add(q)}
  casa.add(g);return g}
 // s: hacia fuera. La izquierda queda del lado de +x (se mira hacia dentro).
 const manos=[puno(-1),puno(1)]
 const uC={uT:{value:rt.texture},uK:{value:0},uR:{value:.0135},uA:{value:1.6},uV:{value:0},uTapa:{value:0},uLuz:{value:new T.Color(0,0,0)}}
 const capa=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uC,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,vertexShader:COPIA,
  fragmentShader:`uniform sampler2D uT;uniform float uK,uR,uA,uV,uTapa;uniform vec3 uLuz;varying vec2 vQ;
  void main(){vec4 s=vec4(0.);float w=0.;for(int i=0;i<22;i++){float f=float(i)+.5,r=sqrt(f/22.),a=f*2.39996;vec2 o=vec2(cos(a)/uA,sin(a))*r*uR;vec4 c=texture2D(uT,vQ+o);s+=c;w+=1.;}s/=w;s*=uK;
   vec2 q=(vQ-.5)*vec2(min(uA,1.7),min(1./uA,1.7)*min(uA,1.));float d=length((vQ-.5)*vec2(1.05,1.12));float vi=uV*smoothstep(.24,.80,d);
   // Los párpados: un negro que se cierra de arriba y de abajo.
   float pa=smoothstep(0.,.06,uTapa)*smoothstep(-.10,.02,abs(vQ.y-.5)-.56*(1.-uTapa));
   vec3 c=s.rgb/max(s.a,.0001);float a=max(vi,pa);vec4 o=vec4(s.rgb,s.a);o.rgb*=1.-a*.85;o=vec4(o.rgb,a+o.a*(1.-a));o.rgb+=uLuz*(1.-a);gl_FragColor=vec4(o.a>.0001?o.rgb/o.a:o.rgb,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor=vec4(gl_FragColor.rgb*o.a,o.a);}`}))
 capa.name='Lo que se tiene pegado a la cara';capa.frustumCulled=false;capa.renderOrder=9000;capa.visible=false;K.scene.add(capa)
 // El deslumbre: con los ojos hechos a lo oscuro, los huecos por los que entra el día queman.
 const V=[],I=[],mete=P=>{const b=V.length/3;for(const p of P)V.push(...p);I.push(b,b+1,b+2,b,b+2,b+3)};for(const q of A.huecos)mete(q)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);const uD={uK:{value:0},uC:{value:new T.Color(1,1,1)}}
 const quema=new T.Mesh(g,new T.ShaderMaterial({uniforms:uD,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uK;uniform vec3 uC;void main(){gl_FragColor=vec4(uC*uK,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));quema.name='El deslumbre';quema.visible=false;quema.renderOrder=2;A.grupo.add(quema);quema.updateMatrixWorld(true);quema.matrixAutoUpdate=false
 let look=null
 const C={capa,uC,k:0,quemado:0,vig:0,tapa:0,luz:uC.uLuz.value,manos:[1,1],
  viste(){const l=aspecto.look||BASE;look=l;piel.color.set(l.piel??BASE.piel);manga.color.set(l.arriba?.colores?.[0]??0xffffff)},
  // `agarra`: de qué barrote (x) y a qué altura va cada puño. `y`: cuánto ha cedido la hoja.
  pinta(agarra,brillo=1){
   const c=K.camera,R=K.renderer;capa.visible=C.k>.004||C.vig>.004||C.tapa>.004||C.luz.r>.002;quema.visible=C.quemado>.004;uD.uK.value=C.quemado
   uC.uK.value=C.k;uC.uV.value=C.vig;uC.uTapa.value=C.tapa;uC.uA.value=c.aspect;if(C.k<=.004)return
   if(look!==(aspecto.look||BASE))C.viste()
   const h=220,w=round(min(520,max(110,h*c.aspect)));if(rt.width!==w)rt.setSize(w,h)
   cam.fov=c.fov;cam.aspect=c.aspect;cam.updateProjectionMatrix();cam.position.copy(c.position);cam.quaternion.copy(c.quaternion);dia.setScalar(brillo)
   const v=A.verja,H=S.hojas[0];hoja.position.copy(H.position);hoja.rotation.copy(H.rotation)
   manos.forEach((m,i)=>{const [x,y,k]=agarra[i];m.visible=k>.02;const s=i?1:-1,d=x-v.bisagras[0];m.position.set(x+s*(1-k)*.25,y-(1-k)*.35,v.z-.021-sin(S.ang[0])*d-(1-k)*.12);m.rotation.set(0,s*-.25,s*.10)})
   const antes=R.getRenderTarget(),sm=R.shadowMap.autoUpdate,cl=R.getClearAlpha();R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearAlpha(0);R.clear();R.render(esc,cam);R.setRenderTarget(antes);R.setClearAlpha(cl);R.shadowMap.autoUpdate=sm},
  prepara(){const R=K.renderer,a=R.getRenderTarget();R.setRenderTarget(rt);R.compile(esc,cam);R.setRenderTarget(a)},
  apaga(){C.k=C.vig=C.tapa=C.quemado=0;C.luz.setRGB(0,0,0);capa.visible=quema.visible=false}}
 C.viste();return C
}
