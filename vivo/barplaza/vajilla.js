// Lo que se sirve en el bar: vasos con su vidrio, pajitas que se doblan, espuma que se sale, el bikini que se
// tuesta, las bravas con su palillo y las servilletas. Todo existe desde el principio, escondido, y se reutiliza.
import * as T from 'three'
import {liquido,chorro,vapor,mordible} from '../../tacto.js'
import {deshace} from '../../luz-personas.js'
import {LISO,ACERO,PINO} from '../../barplaza-obra.js'
import {barra,BATE,PAJAS} from '../../barplaza-planta.js'
import {servilletero as hazServilletero} from '../../barplaza.js'
const {sin,cos,PI,min,max,abs,exp,hypot,random,atan2}=Math,H=PI/2,A=barra.alto,mez=(a,b,k)=>a+(b-a)*k,suave=u=>(u=max(0,min(1,u)))*u*(3-2*u)
const RUIDO=`float azarV(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float nubeV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azarV(i),azarV(i+vec2(1.,0.)),f.x),mix(azarV(i+vec2(0.,1.)),azarV(i+vec2(1.,1.)),f.x),f.y);}`
// ── Un tubo que pasa por tres puntos: la pajita con su codo, el hilo de queso… ──
const CANO=new T.CylinderGeometry(1,1,1,8,22,true).translate(0,.5,0)
export function hilo({color='#ffffff',grueso=.0034,rayas=null,codo=.66,curva=.05}={}){
 const u={uA:{value:new T.Vector3()},uB:{value:new T.Vector3()},uC:{value:new T.Vector3()},uG:{value:new T.Vector3(grueso,grueso,grueso)},uQ:{value:new T.Vector2(codo,curva)},uJugo:{value:0},uTinta:{value:new T.Color('#ffffff')},uRaya:{value:new T.Color(rayas||color)}}
 const m=new T.MeshStandardMaterial({color,roughness:.42,side:T.DoubleSide});m.customProgramCacheKey=()=>'hiloBar'
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u)
  s.vertexShader=`uniform vec3 uA,uB,uC,uG;uniform vec2 uQ;varying float vF,vAn;vec3 puntoH(float f){float e=uQ.x,k=smoothstep(e-uQ.y,e+uQ.y,f);return mix(mix(uA,uB,f/e),mix(uB,uC,(f-e)/(1.-e)),k);}\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>',`float fH=position.y;vec3 dH=normalize(puntoH(fH+.012)-puntoH(fH-.012)+1e-6),lH=normalize(cross(dH,abs(dH.y)>.92?vec3(1.,0.,0.):vec3(0.,1.,0.))),aH=cross(lH,dH);vF=fH;vAn=atan(position.z,position.x);vec3 objectNormal=lH*position.x+aH*position.z;`)
   .replace('#include <begin_vertex>','vec3 transformed=puntoH(fH)+objectNormal*mix(mix(uG.x,uG.y,min(1.,fH*2.)),uG.z,max(0.,fH*2.-1.));')
  s.fragmentShader='uniform float uJugo;uniform vec3 uTinta,uRaya;uniform vec2 uQ;varying float vF,vAn;\n'+s.fragmentShader.replace('#include <color_fragment>',`float raH=fract(vF*9.+vAn/6.2832);diffuseColor.rgb=mix(diffuseColor.rgb,uRaya,smoothstep(.47,.53,raH)*(1.-smoothstep(.95,1.,raH)));if(vF<uJugo)diffuseColor.rgb=mix(diffuseColor.rgb,uTinta,.55);diffuseColor.rgb*=1.-.30*smoothstep(.55,.0,abs(fract((vF-uQ.x)*70.)-.5))*step(abs(vF-uQ.x),.045);`)}
 const malla=new T.Mesh(CANO,m);malla.name='Pajita';malla.frustumCulled=false
 return {malla,u,pon(a,b,c){u.uA.value.copy(a);u.uB.value.copy(b);u.uC.value.copy(c);return this}}
}
// ── Vidrio: casi nada de frente, mucho de canto, con el reflejo de la ventana y su vaho ──
function vidrioDe({tinte='#e6f5f4',canto=.60,frente=.09,banda=''}={}){
 const u={uVaho:{value:0},uHasta:{value:.1}},m=new T.MeshStandardMaterial({color:tinte,transparent:true,roughness:.08,side:T.DoubleSide,depthWrite:false});m.vaho=u.uVaho;m.hasta=u.uHasta;m.customProgramCacheKey=()=>'vidrioBar'+canto+frente+banda
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vOb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOb=position;')
  s.fragmentShader=`varying vec3 vOb;uniform float uVaho,uHasta;${RUIDO}\n`+s.fragmentShader.replace('#include <opaque_fragment>',`float frV=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.1);diffuseColor.a=mix(${frente},${canto},frV);
   float brV=smoothstep(.10,.03,abs(normal.x+.52))*smoothstep(-.4,.2,normal.z)+.5*smoothstep(.05,.01,abs(normal.x-.66));outgoingLight=mix(outgoingLight,vec3(.80,.87,.87),.45);diffuseColor.a=max(diffuseColor.a,brV*.62);outgoingLight+=vec3(1.,.985,.94)*brV*.55;
   {vec2 q=vec2(atan(vOb.x,vOb.z)*6.5,vOb.y*215.),c=floor(q);float r=azarV(c),d=length((fract(q)-.5)*vec2(1.,.8)),g=smoothstep(.30*r+.10,.02,d)*step(.74,azarV(c+9.))*uVaho*smoothstep(uHasta+.012,uHasta-.01,vOb.y);float v=uVaho*smoothstep(uHasta+.006,uHasta-.03,vOb.y)*(.10+.12*nubeV(q*.35));
    diffuseColor.a=min(1.,diffuseColor.a+g*.30+v*.8);outgoingLight=mix(outgoingLight,vec3(.95,.985,.99),min(1.,g*.50+v*1.2));}
   ${banda}
   #include <opaque_fragment>`)}
 return m}
// El dibujo de los vasos de plástico: dos olas azules y una roja.
const RAYAS=`{float oV=.0022*sin(atan(vOb.x,vOb.z)*7.),yV=vOb.y+oV,a1=max(smoothstep(.0052,.0044,abs(yV-.062)),smoothstep(.0030,.0022,abs(yV-.073))),a2=smoothstep(.0030,.0022,abs(yV-.051));outgoingLight=mix(outgoingLight,mix(vec3(.10,.30,.68),vec3(.80,.12,.09),a2)*1.05,max(a1,a2)*.92);diffuseColor.a=max(diffuseColor.a,max(a1,a2)*.86);}`
// ── Papel y pan: cada uno con su dibujo en el sombreador ──
function panDe(){
 const u={uDora:{value:0},uDebajo:{value:0}},m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});m.dora=u.uDora;m.debajo=u.uDebajo;m.customProgramCacheKey=()=>'panBar'
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='attribute float pan;varying float vPan;varying vec3 vPb,vNb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPan=pan;vPb=position;vNb=normal;')
  // Las rayas de la plancha y el dorado que empieza por los bordes.
  s.fragmentShader=`varying float vPan;varying vec3 vPb,vNb;uniform float uDora,uDebajo;${RUIDO}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(vPan>.5){float k=vNb.y>0.?uDora:uDebajo,n=nubeV(vPb.xz*140.)*.6+nubeV(vPb.xz*520.)*.4,b=max(abs(vPb.x),abs(vPb.z))/.057;float t=k*(.72+.42*n+.18*b*b)*step(.5,abs(vNb.y))+k*.45*step(abs(vNb.y),.5);
    float r=smoothstep(.34,.46,abs(fract((vPb.x+vPb.z)*46.)-.5))*step(.5,abs(vNb.y))*smoothstep(.18,.7,k);vec3 c=diffuseColor.rgb*(.95+.08*n);c=mix(c,vec3(.93,.66,.26),smoothstep(.08,.55,t));c=mix(c,vec3(.68,.36,.10),smoothstep(.50,1.05,t));c=mix(c,vec3(.24,.11,.05),smoothstep(1.12,1.7,t));c=mix(c,c*vec3(.52,.40,.30),r*.75);
    // Si se pasa, lo negro sube por los bordes.
    c=mix(c,vec3(.085,.050,.036),smoothstep(1.15,1.62,uDebajo)*smoothstep(.66,1.02,b+.42*(n-.5))*.94);diffuseColor.rgb=c;}`)}
 return m}
// Dentro del local no da el sol: los líquidos llevan un poco de luz propia, de su color, para que apetezcan.
const enciende=l=>{for(const {material:m} of l.grupo.children){const antes=m.onBeforeCompile,k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'Bar';m.onBeforeCompile=(s,r)=>{antes(s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.44;')}}return l}
export function crearVajilla(X){
 const {cosas,W}=X,I=cosas.I,{pieza,repite,pon,nada}=cosas,v0=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3()
 const L=[],esconde=m=>{m.visible=false;L.push(m);return m}
 // ── Los tres vasos ──
 const perfil={tubo:(h,a,b)=>[[0,0],[a*.94,0],[a,.004],[b,h-.002],[b-.0010,h],[b-.0024,h-.002],[a-.0026,.011],[0,.011]],
  copa:(h,a,b)=>[[0,0],[.030,0],[.031,.004],[.012,.011],[.010,.022],[a,.036],[a*1.10,.060],[b*.90,h*.72],[b,h-.002],[b-.0012,h],[b-.0026,h-.002],[b*.90-.0026,h*.72],[a*1.10-.0026,.062],[a-.004,.042],[0,.040]]}
 const TIPOS={
  horchata:{forma:'tubo',h:.138,a:.0300,b:.0372,liq:{r0:.0268,r1:.0342,alto:.122,color:'#f3e6cd',fondo:'#d9c6a2',crema:'#fffaf0',opaco:.97},y:.0112,paja:['#f7f6f0','#d5322a']},
  granizado:{forma:'tubo',h:.128,a:.0285,b:.0425,liq:{r0:.0252,r1:.0385,alto:.112,color:'#f7df45',fondo:'#efcf2c',crema:'#fff7c4',opaco:.98},y:.0112,paja:['#f7f6f0','#2f7fd0'],plastico:true},
  batido:{forma:'copa',h:.172,a:.0265,b:.0400,liq:{r0:.0225,r1:.0368,alto:.126,color:'#8a5434',fondo:'#6d3d22',crema:'#c99a72',opaco:.98},y:.041,paja:['#f7f6f0','#3f9f4a']}}
 function vaso(tipo){
  const q=TIPOS[tipo],g=new T.Group(),mat=vidrioDe(q.plastico?{tinte:'#f2f8f8',canto:.46,frente:.13,banda:RAYAS}:{}),c=new T.Mesh(new T.LatheGeometry(perfil[q.forma](q.h,q.a,q.b).map(p=>new T.Vector2(...p)),30),mat),liq=liquido(q.liq),paja=hilo({color:q.paja[0],rayas:q.paja[1]});g.name='Vaso de '+tipo;c.name='Vidrio';c.renderOrder=4;liq.grupo.position.y=q.y;g.add(c,liq.grupo,paja.malla);paja.malla.visible=false
  // La sombra que lo pega al acero.
  const sombra=new T.Mesh(new T.CircleGeometry(q.a*1.75,20).rotateX(-H),SOMBRA);sombra.position.y=.0012;sombra.renderOrder=1;g.add(sombra);I.add(g);esconde(g)
  enciende(liq);const o={tipo,g,cristal:c,liq,paja,sombra,h:q.h,r:q.b,fondo:q.y,alto:q.liq.alto,vel:new T.Vector3(),antes:new T.Vector3(),ax:0,az:0,cima:0,
   // Dónde está la superficie, contando desde la base.
   get nivelY(){return q.y+q.liq.alto*min(1,liq.nivel)},
   // El líquido nota lo que le hacen al vaso: se calcula de cómo se mueve.
   avanza(dt){if(!g.visible)return;g.getWorldPosition(v0);if(o.nuevo){o.antes.copy(v0);o.vel.set(0,0,0);o.nuevo=false}v1.copy(v0).sub(o.antes).divideScalar(max(.004,dt));o.antes.copy(v0);v2.copy(v1).sub(o.vel).divideScalar(max(.004,dt));o.vel.copy(v1);g.getWorldQuaternion(q0).invert();v2.applyQuaternion(q0);v1.set(0,1,0).applyQuaternion(q0);const k=1-exp(-30*dt),y=max(.35,v1.y);const w=tipo==='granizado'?.22:1;o.ax+=(max(-14,min(14,v2.x*w))-o.ax)*k;o.az+=(max(-14,min(14,v2.z*w))-o.az)*k;liq.avanza(dt,o.ax+9.8*v1.x/y,o.az+9.8*v1.z/y);mat.hasta.value=o.nivelY},
   // Pajita: del fondo del vaso al codo, y del codo a donde toque (la boca, o al aire).
   pajita(punta){const a=.62*q.a;paja.malla.visible=true;v0.set(-a,q.y+.004,a*.3);v1.set(q.b*.72,q.h+.030,-q.b*.15);if(punta)v2.copy(punta);else v2.set(q.b*.72-.052,q.h+.066,-q.b*.15);paja.pon(v0,v1,v2)},
   muestra(si=true){g.visible=si;paja.malla.visible=false;o.nuevo=true;return o}}
  return o}
 const q0=new T.Quaternion(),SOMBRA=new T.MeshBasicMaterial({color:0x0c1012,transparent:true,opacity:.30,depthWrite:false});SOMBRA.onBeforeCompile=s=>{s.vertexShader='varying vec2 vSo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSo=uv*2.-1.;');s.fragmentShader='varying vec2 vSo;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=smoothstep(1.,.25,length(vSo));')};SOMBRA.customProgramCacheKey=()=>'sombraVasoBar'
 const vasos={horchata:vaso('horchata'),granizado:vaso('granizado'),batido:vaso('batido')}
 // El hielo picado hace montaña por encima del borde.
 const monte=(()=>{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,c=[],a=new T.Color('#ffffff');for(let i=0;i<p.count;i++){v0.fromBufferAttribute(p,i);const k=.92+.16*abs(sin(v0.x*11.3+v0.y*7.1)*cos(v0.z*13.7-v0.x*5.2));p.setXYZ(i,v0.x*k,max(-.25,v0.y)*k,v0.z*k);const s=.90+.14*abs(sin(i*7.3));c.push(s,s,s)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.MeshStandardMaterial({color:'#f7df45',vertexColors:true,roughness:.35,flatShading:true});m.onBeforeCompile=deshace;const x=new T.Mesh(g,m);x.name='Montaña de granizado';x.visible=false;vasos.granizado.g.add(x);return x})()
 // ── Espuma que se sale por soplar: pompas que crecen en el borde y resbalan ──
 const N=44,pompas=(()=>{const g=new T.SphereGeometry(1,9,7),m=new T.MeshStandardMaterial({color:'#fffaf0',roughness:.22,transparent:true,opacity:.86});m.onBeforeCompile=deshace;const i=new T.InstancedMesh(g,m,N);i.name='Burbujas';i.frustumCulled=false;i.instanceMatrix.setUsage(T.DynamicDrawUsage);i.visible=false;I.add(i);L.push(i);return i})(),B=Array.from({length:N},(_,i)=>({i,k:0,r:0,a:i*2.39996,h:0,cae:0,v:0,t:0,d:0}))
 const espuma={k:0,fuera:0,vaso:null,
  // `k`: cuánta hay encima del vaso (1, al ras y a punto; de ahí para arriba, se va fuera).
  avanza(dt,vz){const o=vz||espuma.vaso;espuma.vaso=o;if(!o||espuma.k<.01&&!B.some(b=>b.r>.0004)){pompas.visible=false;return}pompas.visible=true;let n=0
   for(const b of B){const quiere=b.i<espuma.k*30?1:0;b.t+=dt;b.r+=((quiere?(.0055+.0065*((b.i*.618)%1))*min(1.35,.5+espuma.k*.6):0)-b.r)*(1-exp(-(quiere?9:3.4)*dt));if(b.r<.0004){pompas.setMatrixAt(b.i,nada);b.cae=0;b.v=0;continue}
    // Las de dentro se amontonan; las que ya no caben se descuelgan por fuera.
    const dentro=b.i<20||espuma.k<.72,R=dentro?o.r*.84*Math.sqrt(((b.i%20)+.5)/20):o.r+.003;if(dentro){b.cae*=exp(-6*dt)}else{b.v+=(.05+.10*((b.i*.37)%1)-b.v)*(1-exp(-3*dt));b.cae=min(o.h-.006,b.cae+b.v*dt*(espuma.k>1?1.6:.55))}
    const y=dentro?max(o.nivelY,o.h-.030*(1-min(1,espuma.k)))+.010*espuma.k*(1-(R/o.r)**2)+.003*sin(b.t*7+b.i):o.h-b.cae,q=o.g.position;n++
    pompas.setMatrixAt(b.i,pon(q.x+(R+(dentro?0:b.r*.3))*sin(b.a),q.y+y,q.z+(R+(dentro?0:b.r*.3))*cos(b.a),b.a,0,0,b.r*(1+.10*sin(b.t*11+b.i*2)),undefined,b.r*(dentro?.86:1.12)))}
   pompas.instanceMatrix.needsUpdate=true;pompas.visible=n>0},
  tinta(c){pompas.material.color.set(c)},limpia(){espuma.k=0;for(const b of B){b.r=0;b.cae=0;b.v=0}pompas.visible=false}}
 // ── Charco en el acero: crece por los bordes y se lo lleva la bayeta ──
 const charco=(()=>{const u={uK:{value:0},uS:{value:0}},m=new T.MeshStandardMaterial({color:'#f3e6cd',roughness:.12,transparent:true,opacity:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});m.customProgramCacheKey=()=>'charcoBar'
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec2 vCh;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCh=position.xz;');s.fragmentShader=`varying vec2 vCh;uniform float uK,uS;${RUIDO}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n {float a=atan(vCh.y,vCh.x),r=length(vCh)*7.2,b=uK*(.62+.30*nubeV(vec2(a*1.6+uS,uS))+.14*nubeV(vec2(a*4.1,uS+3.)));float d=b-r;if(d<0.)discard;diffuseColor.a*=smoothstep(0.,.05,d);diffuseColor.rgb*=.90+.14*smoothstep(.0,.12,d);}`)}
  const x=new T.Mesh(new T.PlaneGeometry(.34,.34).rotateX(-H),m);x.name='Charco en la barra';x.renderOrder=1;x.visible=false;I.add(x);L.push(x)
  return {x,k:0,pon(u0,v,c){x.position.set(u0,A+.0016,v);u.uS.value=random()*9;m.color.set(c);return this},avanza(){u.uK.value=this.k;x.visible=this.k>.02}}})()
 // ── Batidora: jarra, tapa, y lo que lleva dentro ──
 const jarra=(()=>{const g=new T.Group(),mat=vidrioDe({canto:.55,frente:.10}),c=new T.Mesh(new T.LatheGeometry([[0,0],[.044,0],[.047,.006],[.052,.030],[.066,.185],[.068,.198],[.0655,.198],[.0635,.185],[.0495,.032],[.043,.010],[0,.010]].map(p=>new T.Vector2(...p)),30),mat);c.name='Jarra de la batidora';c.renderOrder=4
  const asa=pieza('Asa de la batidora',o=>{o.de(LISO).cil('#23272a',0,-.014,0,.050,.047,.020,16).curva('#23272a',.0075,[[0,.165,-.062],[0,.172,-.104],[0,.120,-.112],[0,.055,-.090],[0,.040,-.052]],14,7);o.de(ACERO);for(const s of [0,1.57,3.14,4.71])o.caja('#c9ced0',.013*cos(s),.020,.013*sin(s),.026,.0016,.007,0,-s,0,.5)},{padre:g}),tapa=pieza('Tapa de la batidora',o=>{o.de(LISO).torno('#23272a',0,0,0,[[0,-.012],[.058,-.012],[.060,0],[.069,.001],[.069,.012],[.030,.018],[0,.018]],20).torno('#c62f27',0,.018,0,[[0,0],[.017,0],[.021,.014],[.017,.024],[0,.026]],14)},{padre:g});tapa.position.y=.198
  const liq=liquido({r0:.046,r1:.060,alto:.170,color:'#efe6d6',fondo:'#efe6d6',crema:'#d8b494',opaco:.98});liq.grupo.position.y=.012;enciende(liq);g.add(c,liq.grupo);g.position.set(-3.20,A+.124,BATE);g.rotation.y=.5;I.add(g);g.name='Batidora';return {g,liq,tapa,asa,mat,casa:g.position.clone()}})()
 // El botón, que se hunde.
 const boton=pieza('Botón de la batidora',o=>{o.de(LISO).poner(new T.CylinderGeometry(.021,.023,.016,18),'#d5322a',0,0,0,1,1,1,0,0,H).poner(new T.CylinderGeometry(.0125,.0145,.004,14),'#ef6a5c',-.009,0,0,1,1,1,0,0,H);o.de(ACERO).poner(new T.CylinderGeometry(.027,.027,.005,18),'#c9ced0',.008,0,0,1,1,1,0,0,H)});boton.position.set(-3.296,A+.058,BATE)
 const leche=pieza('Botella de leche',o=>{o.de(LISO).torno('#f4f3ec',0,0,0,[[0,0],[.036,0],[.039,.006],[.039,.125],[.017,.172],[.017,.196],[0,.196]],16).torno('#2f63b0',0,.045,0,[[.0394,0],[.0394,.052]],16).cil('#c62f27',0,.196,0,.019,.019,.014,12).bola('#f4f3ec',-.034,.071,0,.008,.016,.016,8,6)}),cacao=pieza('Bote de cacao',o=>{o.de(LISO).cil('#f1c21f',0,0,0,.043,.043,.118,18).torno('#5a2f1a',0,.026,0,[[.0434,0],[.0434,.056]],18).cil('#c62f27',0,.118,0,.0445,.0445,.012,18);for(let i=0;i<3;i++)o.bola('#fff6dc',-.0425,.054,-.018+i*.018,.004,.010,.007,7,5)}),cuchara=pieza('Cuchara del cacao',o=>{o.de(ACERO).tubo('#c9ced0',[0,0,0],[0,.004,.105],.0032,6).bola('#c9ced0',0,.004,.122,.016,.006,.020,9,6);o.de(LISO).bola('#6d3d22',0,.011,.122,.0135,.0095,.017,9,6)})
 for(const m of [leche,cacao,cuchara])esconde(m)
 // La pajita suelta, camino del vaso; el bote de la salsa y el cucharón de la vitrina.
 const pajaSuelta=(()=>{const g=pieza('Pajita suelta',o=>{o.de(LISO).cil('#f7f6f0',0,0,0,.0034,.0034,.235,8);for(let i=0;i<9;i++)o.tubo('#d5322a',[.0030*cos(i*1.3),.012+i*.0245,.0030*sin(i*1.3)],[.0030*cos(i*1.3+1.9),.030+i*.0245,.0030*sin(i*1.3+1.9)],.0014,4)});esconde(g);return {g,muestra(){g.visible=true;g.position.set(-3.17,A+.02,PAJAS)},esconde(){g.visible=false}}})()
 const bote=pieza('Bote de la brava',o=>{o.de(LISO).torno('#c9301f',0,0,0,[[0,0],[.027,0],[.030,.006],[.030,.095],[.026,.112],[.026,.118],[0,.118]],16).torno('#c9301f',0,.118,0,[[.026,0],[.021,.010],[.0065,.040],[.0035,.054],[0,.054]],14).torno('#fff3d6',0,.030,0,[[.0304,0],[.0304,.045]],16)}),cucharon=pieza('Cucharón',o=>{o.de(ACERO).tubo('#d3d8da',[0,.010,-.05],[0,-.055,.115],.0052,7).torno('#d3d8da',0,-.100,.150,[[0,0],[.024,.004],[.040,.018],[.046,.036],[.043,.037],[.037,.020],[.022,.008],[0,.005]],16);o.de(LISO).tubo('#1b1d1e',[0,.030,-.10],[0,.008,-.045],.0085,7)});esconde(bote);esconde(cucharon)
 // Los puntos que enseñan por dónde irá el tiro.
 const puntos=(()=>{const i=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:'#fffdf2',transparent:true,opacity:.92,depthWrite:false}),10);i.material.onBeforeCompile=deshace;i.name='Puntería';i.frustumCulled=false;i.renderOrder=6;I.add(i);return esconde(i)})()
 // ── El bikini: dos triángulos que, juntos, son el bocadillo entero ──
 const plato=pieza('Plato del bikini',o=>{o.de(LISO).torno('#f7f6f0',0,0,0,[[0,.004],[.052,.004],[.060,0],[.066,.003],[.098,.014],[.103,.018],[.101,.020],[.066,.0085],[0,.0075]],30).torno('#2f63b0',0,.0006,0,[[.0890,.0166],[.0950,.0186]],30)});esconde(plato)
 const S=.057,CAPAS=[[0,.0165,'#fff1cf',1,0],[.0162,.0205,'#e88d8b',0,.0032],[.0202,.0262,'#ffc53a',0,.0022],[.0258,.0425,'#fff1cf',1,0]]
 function mitad(s){
  // Triángulo con la diagonal en x+z=0; `s` dice de qué lado. Cada capa asoma un poco distinto.
  const P=[],N=[],C=[],Q=[],col=new T.Color();const tri=(a,b,c,n,k,p)=>{v0.set(...a);v1.set(...b);v2.set(...c);const x=v1.clone().sub(v0).cross(v2.clone().sub(v0));if(x.dot(new T.Vector3(...n))<0)[b,c]=[c,b];col.set(k);for(const t of [a,b,c]){P.push(...t);N.push(...n);C.push(col.r,col.g,col.b);Q.push(p)}}
  for(const [y0,y1,c,pan,sale] of CAPAS){const e=S+sale,n=7,borde=[];
   // El contorno: esquinas romas y, en lo de dentro, ondas de lo que se escurre.
   const r=.012,L0=[[-e,e-r*.2],[-e+r*.3,e-.0],[e-r,e],[e-r*.3,e-r*.3],[e,e-r],[e,-e+r*.3]];
   const pts=[];for(let i=0;i<L0.length-1;i++)for(let j=0;j<n;j++){const u=j/n,w=sale?.0016*sin((i*n+j)*1.9+y0*900):0;pts.push([(mez(L0[i][0],L0[i+1][0],u)+w)*s,(mez(L0[i][1],L0[i+1][1],u)+w)*s])}pts.push([e*s,(-e+r*.3)*s])
   const g=[.018*s,.018*s];for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];for(const [y,k] of [[y1,1],[y0,-1]])for(let m=0;m<3;m++){const f0=m/3,f1=(m+1)/3,p=(x,z,f)=>[mez(g[0],x,f),y,mez(g[1],z,f)];tri(p(x0,z0,f0),p(x0,z0,f1),p(x1,z1,f1),[0,k,0],c,pan);if(m)tri(p(x0,z0,f0),p(x1,z1,f1),p(x1,z1,f0),[0,k,0],c,pan)}
     const nx=z1-z0,nz=x0-x1,l=(hypot(nx,nz)||1)*(((nx*(x0+x1)+nz*(z0+z1))<0)?-1:1);tri([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[nx/l,0,nz/l],pan?'#c98a45':c,0);tri([x0,y0,z0],[x1,y1,z1],[x0,y1,z0],[nx/l,0,nz/l],pan?'#c98a45':c,0)}
   // La cara del corte y su tapa hasta el centro.
   const a=pts[0],b=pts.at(-1),nn=[-s*.7071,0,-s*.7071],M=8;for(let i=0;i<M;i++){const q=u=>[mez(a[0],b[0],u),mez(a[1],b[1],u)],[x0,z0]=q(i/M),[x1,z1]=q((i+1)/M);tri([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],nn,pan?'#fff4d8':c,0);tri([x0,y0,z0],[x1,y1,z1],[x0,y1,z0],nn,pan?'#fff4d8':c,0);for(const [y,k] of [[y1,1],[y0,-1]])for(let m=0;m<3;m++){const f0=m/3,f1=(m+1)/3,p=(x,z,f)=>[mez(g[0],x,f),y,mez(g[1],z,f)];tri(p(x0,z0,f0),p(x0,z0,f1),p(x1,z1,f1),[0,k,0],c,pan);if(m)tri(p(x0,z0,f0),p(x1,z1,f1),p(x1,z1,f0),[0,k,0],c,pan)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('pan',new T.Float32BufferAttribute(Q,1));const m=panDe(),b=mordible(m,{miga:'#fff0c8',max:7,diente:.13}),x=new T.Mesh(g,m);x.name='Medio bikini';return {x,m,b,s}}
 const bikini={g:new T.Group(),medios:[mitad(1),mitad(-1)],dora(a,b=a){for(const q of bikini.medios){q.m.dora.value=a;q.m.debajo.value=b}},junta(){bikini.medios.forEach(q=>{bikini.g.add(q.x);q.x.position.set(0,0,0);q.x.rotation.set(0,0,0);q.b.entero();q.x.visible=true})}};bikini.g.name='Bikini';bikini.g.add(...bikini.medios.map(q=>q.x));I.add(bikini.g);esconde(bikini.g)
 const queso=hilo({color:'#ffc83f',grueso:.004,rayas:'#ffc83f',codo:.5,curva:.5});queso.malla.material.emissive.set('#e08a10');queso.malla.material.emissiveIntensity=.42;queso.malla.name='Hilo de queso';queso.malla.visible=false;I.add(queso.malla);L.push(queso.malla)
 const prensa=pieza('La prensa de la plancha',o=>{o.de(ACERO).caja('#7f878a',0,.009,0,.190,.018,.150,.004);for(let i=0;i<7;i++)o.caja('#6b7376',-.078+i*.026,.0195,0,.006,.004,.140,.001);for(const s of [-1,1])o.tubo('#c9ced0',[0,.018,s*.045],[0,.060,s*.045],.006,7);o.de(PINO).poner(new T.CylinderGeometry(.013,.013,.112,12),'#6b3f22',0,.064,0,1,1,1,0,H)}),espatula=pieza('Espátula',o=>{o.de(ACERO).caja('#dfe4e5',0,.002,.055,.085,.003,.110,.001).tubo('#c9ced0',[0,.004,-.002],[0,.030,-.070],.0042,6);o.de(LISO).tubo('#1b1d1e',[0,.030,-.070],[0,.050,-.170],.0095,8)}),cuchillo=pieza('Cuchillo',o=>{o.de(ACERO).caja('#e6ebec',0,0,.085,.0022,.030,.170,.001).caja('#f4f7f7',0,-.013,.085,.0012,.005,.170);o.de(LISO).caja('#1b1d1e',0,.002,-.050,.014,.024,.105,.006).bola('#c9ced0',.0072,.002,-.030,.001,.003,.003,6,4).bola('#c9ced0',.0072,.002,-.072,.001,.003,.003,6,4)})
 for(const m of [prensa,espatula,cuchillo])m.visible=true
 prensa.position.set(-2.80,.930,1.52);prensa.rotation.y=.3;espatula.position.set(-3.02,.932,.82);espatula.rotation.y=2.6;cuchillo.position.set(-2.78,.936,.72);cuchillo.rotation.set(0,1.9,H)
 // ── Bravas y aceitunas ──
 const cazuela=pieza('Cazuelita de las bravas',o=>{o.de(LISO).torno('#a4532a',0,0,0,[[0,0],[.060,0],[.082,.018],[.088,.036],[.084,.038],[.078,.020],[.058,.007],[0,.006]],28).torno('#c9743f',0,0,0,[[.0885,.033],[.0885,.038],[.083,.0385]],28)}),platillo=pieza('Platillo de aceitunas',o=>{o.de(LISO).torno('#f7f6f0',0,0,0,[[0,.003],[.036,.003],[.050,.010],[.060,.024],[.057,.025],[.047,.013],[0,.007]],26).torno('#3f9f4a',0,.0004,0,[[.0555,.0185],[.0592,.0235]],26)});esconde(cazuela);esconde(platillo)
 // La patata por un lado y su salsa por otro: la salsa sale cuando le pasa el bote por encima, no antes.
 const pelada=o=>{o.de(LISO).caja('#dfa544',0,0,0,.030,.024,.027,.0075,.2).caja('#f2cb74',.0015,.0005,0,.0305,.017,.021,.006,.2).caja('#c07f2c',0,-.0118,0,.024,.0024,.021,.001,.2)},mojo=o=>{o.de(LISO).bola('#c9401f',.001,.0118,0,.0148,.0058,.0135,10,6).bola('#e2603a',-.004,.0150,.003,.0072,.0030,.0062,8,5).bola('#fff3d6',.006,.0150,-.003,.0060,.0032,.0052,8,5).bola('#c9401f',.014,.004,.004,.0035,.0085,.0050,7,5)}
 const patatas=repite('Bravas',pelada,9,[-3.5,1.15,1.15,.5]),mojos=repite('Salsa de las bravas',mojo,9,[-3.5,1.15,1.15,.5]),brava=pieza('La brava del palillo',o=>{pelada(o);mojo(o)}),palillo=pieza('Palillo',o=>{o.de(PINO).tubo('#e8c98a',[0,0,0],[0,.066,0],.0013,5).cil('#d5322a',0,.060,0,.0022,.0016,.008,6)});esconde(patatas);esconde(mojos);esconde(brava);esconde(palillo)
 const verde=o=>{o.de(LISO).bola('#8d9a40',0,0,0,.0112,.0100,.0128,10,8).bola('#a9b557',-.003,.0055,-.002,.0050,.0036,.0066,7,5).cil('#59652a',0,-.001,.0118,.0034,.0026,.0018,8)},olivas=repite('Aceitunas',verde,9,[-3.5,1.15,1.15,.5]),oliva=pieza('La aceituna de la mano',verde),hueso=repite('Huesos de aceituna',o=>{o.de(LISO).bola('#a37645',0,0,0,.0068,.0062,.0118,8,6)},12,[-3.6,1.12,1.2,3]);esconde(olivas);esconde(oliva);hueso.visible=false;L.push(hueso)
 // Un vasito vacío para los huesos: la diana.
 const diana=new T.Mesh(new T.LatheGeometry(perfil.tubo(.082,.0290,.0360).map(p=>new T.Vector2(...p)),26),vidrioDe({canto:.70,frente:.14}));diana.name='El vasito de los huesos';diana.renderOrder=4;I.add(diana);esconde(diana)
 // ── Servilletas: finas, que no secan nada, y con su letrero ──
 const papel=i=>pieza('Servilleta '+i,o=>{const n=5,w=.128,h=.128;o.de(LISO);o.lamina(0,.0006,0,w,h,0,X.bar.carteles.gracias,-H);for(let k=0;k<n;k++){const x0=-w/2+w*k/n,x1=x0+w/n,y0=-.0004-.0035*sin(PI*k/n),y1=-.0004-.0035*sin(PI*(k+1)/n);o.cara('#fbfaf4',[x0,y0,-h/2],[x0,y0,h/2],[x1,y1,h/2],[x1,y1,-h/2])}}),papeles=[0,1,2,3].map(papel);for(const m of papeles)esconde(m)
 // El servilletero de tu trozo de barra: se empuja, se arrastra y vuelve a su sitio.
 const SERV=[-3.50,A,.74,-H+.55],serv=pieza('Servilletero de la barra',o=>hazServilletero(o,0,0,0,0,X.bar.carteles));
 const bola=pieza('Bola de servilletas',o=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){v0.fromBufferAttribute(p,i);const k=.84+.24*abs(sin(v0.x*8.1+v0.y*5.3)*cos(v0.z*6.7+v0.x*3.1));p.setXYZ(i,v0.x*k,v0.y*k,v0.z*k)}g.computeVertexNormals();o.de(LISO).poner(g,'#faf9f3',0,0,0,.030,.030,.030)});esconde(bola)
 // ── Lo que deja el batido encima del labio ──
 const bigote=(()=>{const g=new T.TorusGeometry(.034,.0085,7,16,PI*.92),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)*.42+.004*abs(sin(x*190)));p.setZ(i,p.getZ(i)*.8-x*x*9)}g.computeVertexNormals();const m=new T.MeshStandardMaterial({color:'#b98559',roughness:.6});m.onBeforeCompile=deshace;const x=new T.Mesh(g,m);x.name='Bigote de batido';x.visible=false;I.add(x);return x})()
 // ── Lo que salpica sin tapa: goterones en la cara de las dos, que resbalan y se van secando ──
 const GOTAS=[[-.115,-.050,.243,.0165],[.082,-.082,.244,.0190],[.150,-.050,.226,.0105],[-.165,-.010,.211,.0125],[-.085,-.135,.238,.0140],[.128,-.125,.229,.0125],[.020,-.170,.219,.0150],[.045,-.072,.247,.0085]],pringue=[0,1].map(n=>{const m=new T.MeshStandardMaterial({color:'#f6ecdc',roughness:.25,emissive:'#f6ecdc',emissiveIntensity:.42});m.onBeforeCompile=deshace;const i=new T.InstancedMesh(new T.SphereGeometry(1,9,7),m,GOTAS.length);i.name='Goterones de batido '+n;i.frustumCulled=false;i.visible=false;I.add(i);
  return {i,k:0,pon(cabeza){if(i.parent!==cabeza)cabeza.add(i);this.k=1;this.t=0;i.visible=true},avanza(dt){if(this.k<=0)return;this.t+=dt;if(this.t>3)this.k=max(0,this.k-dt/2.2);GOTAS.forEach(([x,y,z,r],j)=>{const X0=n?-x*.85:x,Z=n?z*.85:z,Y=(y-.008*min(1,this.t*.6)*(1+j%3))*(n?.85:1),e=r*this.k*min(1,this.t*14)*(n?.9:1);i.setMatrixAt(j,pon(X0,Y,Z,atan2(X0,Z)*.7,0,0,e,.0040*this.k,e*(1.05+.22*(j%3))))});i.instanceMatrix.needsUpdate=true;if(this.k<=0)this.quita()},quita(){this.k=0;i.visible=false;I.add(i)}}})
 // ── Chorros y vapores ──
 const chorros={leche:chorro({color:'#fbf8ef',grueso:.0062}),batido:chorro({color:'#8a5434',grueso:.0090}),horchata:chorro({color:'#f3e6cd',grueso:.0062}),salsa:chorro({color:'#c9301f',grueso:.0036,opaco:1}),limon:chorro({color:'#f7df45',grueso:.0105,opaco:1}),fresa:chorro({color:'#f05a78',grueso:.0105,opaco:1})};for(const c of Object.values(chorros))I.add(c.malla)
 const humos={plancha:vapor({n:16,radio:.10,alto:.55,talla:.12,denso:.60}),plato:vapor({n:10,radio:.045,alto:.26,talla:.055,denso:.50}),boca:vapor({n:6,radio:.012,alto:.10,talla:.030,denso:.6}),cafe:vapor({n:14,radio:.05,alto:.50,talla:.12,denso:.55})};for(const h of Object.values(humos))I.add(h.malla);humos.cafe.malla.position.set(-1.62,1.02,-.10);humos.cafe.malla.name='Vaho de la cafetera'
 function esconder(){for(const m of L)m.visible=false;serv.position.set(SERV[0],SERV[1],SERV[2]);serv.rotation.set(0,SERV[3],0);espuma.limpia();charco.k=0;charco.avanza();bikini.junta();bikini.dora(0,0);jarra.g.position.copy(jarra.casa);jarra.g.rotation.set(0,.5,0);I.add(jarra.g);jarra.liq.nivel=0;jarra.liq.espuma=0;jarra.g.add(jarra.tapa);jarra.tapa.position.set(0,.198,0);jarra.tapa.rotation.set(0,0,0);bigote.visible=false;I.add(bigote);for(const g of pringue)g.quita();for(const q of Object.values(vasos)){I.add(q.g);q.g.rotation.set(0,0,0);q.g.scale.setScalar(1);q.liq.nivel=0;q.liq.espuma=0;q.liq.burbujas=0;q.cristal.material.vaho.value=0;q.paja.malla.visible=false;q.sombra.visible=true}monte.visible=false;monte.userData.k=monte.userData.v=0;for(const m of [patatas,mojos,olivas])I.add(m);cazuela.position.set(-3.2,A,1.15)
  for(const m of [prensa,espatula,cuchillo])I.add(m);prensa.position.set(-2.80,.930,1.52);prensa.rotation.set(0,.3,0);espatula.position.set(-3.02,.932,.82);espatula.rotation.set(0,2.6,0);cuchillo.position.set(-2.78,.936,.72);cuchillo.rotation.set(0,1.9,H);for(const m of [leche,cacao,cuchara,bote,cucharon,pajaSuelta.g,plato,cazuela,platillo,brava,palillo,oliva,diana,bola,...papeles]){I.add(m);m.scale.setScalar(1)}for(const c of Object.values(chorros))c.avanza(9,false);for(const h of Object.values(humos))h.avanza(9,0)}
 // La montaña de hielo picado: crece al servir de más y se va hundiendo al beber.
 function montea(o,dt){const d=monte.userData,quiere=(d.k||0)*max(0,min(1,(o.liq.nivel-.80)/.14));d.k=min(d.k||0,.15+max(0,o.liq.nivel-.78)*7);d.v=(d.v||0)+(quiere-(d.v||0))*(1-exp(-9*dt));const v=d.v;monte.visible=v>.03;if(!monte.visible)return;monte.position.y=min(o.h-.004,o.nivelY)-.004;monte.scale.set(o.r*(.86+.13*min(1,v)),.010+.034*v,o.r*(.86+.13*min(1,v)))}
 // Lo que se mueve solo, en cada fotograma.
 function tick(dt){for(const q of Object.values(vasos))q.avanza(dt);jarra.liq.avanza(dt,jarra.ax||0,jarra.az||0);charco.avanza();for(const g of pringue)g.avanza(dt);humos.cafe.avanza(dt,X.humo||0)}
 esconder()
 return {vasos,monte,espuma,charco,jarra,leche,cacao,cuchara,plato,bikini,queso,prensa,espatula,cuchillo,cazuela,platillo,patatas,mojos,brava,palillo,olivas,oliva,hueso,diana,papeles,bola,serv,SERV,bigote,pringue,chorros,humos,boton,suelta:pajaSuelta,bote,cucharon,puntos,montea,esconder,tick,pon,nada}
}
