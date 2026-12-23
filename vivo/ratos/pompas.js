// Pompas de jabón. Alguien sopla y tú, sin pensarlo, vas a por ellas con el dedo.
// Al final sale la grande. Las pompas son mallas de verdad: tiemblan, se irisan y se dejan llevar.
import * as T from 'three'
import {brisa} from '../../brisa.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,sqrt,PI,random}=Math,TAU=2*PI,N=72
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const ESCALA=[0,2,4,7,9,12,14,16,19,21,24]
// Piel de jabón: casi nada en el centro, color que resbala por el borde y dos ventanas de luz.
const piel=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},luz:{value:1}},
 vertexShader:'attribute vec2 modo;uniform float t;varying vec3 vN;varying vec3 vV;varying vec3 vP;varying float vS;void main(){vec3 p=position;float s=modo.x;float k=modo.y;p+=normal*k*(sin(p.y*3.1+t*5.3+s)*.5+sin(p.x*2.7-t*4.1+s*2.)*.35+sin(p.z*4.+t*7.+s*3.)*.2);vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);vV=normalize(-m.xyz);vP=position;vS=s;gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform float t;uniform float luz;varying vec3 vN;varying vec3 vV;varying vec3 vP;varying float vS;void main(){vec3 n=normalize(vN);float f=1.-abs(dot(n,normalize(vV)));float b=f*1.35+.20*sin(vP.y*4.+t*.9+vS)+.14*sin(vP.x*5.-t*.7+vP.z*3.);vec3 iris=.56+.44*cos(6.2831*(b+vec3(.02,.36,.70)));float a=.055+.78*pow(f,2.1);vec3 c=mix(vec3(.93,.98,1.),iris,.72);vec2 q=n.xy;float w=smoothstep(.13,.05,length((q-vec2(-.40,.50))*vec2(1.25,.85)));float w2=smoothstep(.10,.03,length((q-vec2(.44,-.50))*vec2(1.,1.3)))*.55;float s=max(w,w2);c=mix(c,vec3(1.),s);gl_FragColor=vec4(c*luz,min(1.,a+.85*s));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})
let equipo=null
function montar(M){
 if(equipo)return equipo;const g=new T.IcosahedronGeometry(1,4),m=new T.InstancedMesh(g,piel(),N),a=new T.InstancedBufferAttribute(new Float32Array(N*2),2);g.setAttribute('modo',a);m.frustumCulled=false;m.renderOrder=5;m.count=0;m.name='Pompas'
 const aro=M.prop('Palito de pompas',({sumar})=>{sumar(new T.CylinderGeometry(.0055,.0065,.115,8),'#ff7ab0',0,-.058,0);for(const y of [-.03,-.05,-.07])sumar(new T.TorusGeometry(.0075,.0022,5,10).rotateX(PI/2),'#ff9cc6',0,y,0);sumar(new T.TorusGeometry(.027,.0052,7,20),'#ff7ab0',0,.027,0)})
 const bote=M.prop('Botecito de jabón',({sumar})=>{sumar(new T.CylinderGeometry(.031,.033,.085,16),'#3fb6d8',0,.0425,0);sumar(new T.CylinderGeometry(.0335,.0335,.034,16),'#fff6d6',0,.043,0);sumar(new T.CylinderGeometry(.024,.031,.010,16),'#3fb6d8',0,.090,0);sumar(new T.TorusGeometry(.023,.004,6,16).rotateX(PI/2),'#ff7ab0',0,.098,0);for(let i=0;i<3;i++)sumar(new T.SphereGeometry(.007,8,6),'#ff7ab0',sin(i*2.1)*.0335,.038+.008*i,cos(i*2.1)*.0335)})
 return equipo={m,a,aro,bote,m4:new T.Matrix4(),q:new T.Quaternion(),v:new T.Vector3(),e:new T.Vector3()}
}
const punta=new T.Vector3(),w1=new T.Vector3()
export default {
 id:'pompas',nombre:'Pompas',pista:'Al fresco, por los caminos',peso:1.3,cada:160,lejos:30,
 icono(d){for(const [x,y,r] of [[24,38,17],[47,22,10.5],[49,48,6.5],[33,10,4.5]]){d.ovalo(x,y,r,r,'#c4ecfa',{claro:true});d.linea(`M${x-r*.58} ${y-r*.30}Q${x-r*.42} ${y-r*.64} ${x-r*.02} ${y-r*.66}`,{g:1.5});d.linea(`M${x+r*.52} ${y+r*.44}Q${x+r*.38} ${y+r*.58} ${x+r*.20} ${y+r*.66}`,{g:1.2})}},
 donde:M=>{const L=M.K.gente.filter(b=>!b.wet&&M.libre(b.i)).sort((a,b)=>M.dist(a.p)-M.dist(b.p));return L[0]&&{x:L[0].p.x,z:L[0].p.z}},
 busca(M,{gente}){
  const {K}=M;if(K.bajoTecho(K.p.x,K.p.z))return null
  for(const [b] of gente({de:3.5,a:17,vale:b=>[0,1,4,6,9,13,14,22].includes(b.i)})){if(K.bajoTecho(b.p.x,b.p.z)||!M.enPantalla(b.p.x,b.p.z)||!M.seVe(b.p.x,b.p.z,.8))continue
   // Hacia dónde sopla: a lo más despejado, mejor hacia donde estás.
   const g0=atan2(K.p.x-b.p.x,K.p.z-b.p.z);for(const o of [0,.5,-.5,1,-1]){let ok=true;for(let d=.5;d<2.6&&ok;d+=.4){w1.set(b.p.x+sin(g0+o)*d,0,b.p.z+cos(g0+o)*d);if(M.choca(w1,b.p.y+.7,.2))ok=false}if(ok)return {gente:[b.i],g:g0+o,donde:{x:b.p.x,z:b.p.z}}}}
  return null},
 empieza(M,s){
  const E=montar(M),b=s.b=M.K.gente[s.gente[0]];s.e=b.eyes/1.105;s.L=[];s.tf=0;s.fase='moja';s.n=0;s.combo=0;s.ult=-9;s.rondas=0;s.brazo=0;s.lado=-1;s.dedo=new T.Vector3()
  M.K.scene.add(E.m);M.mano(b.i,0).add(E.aro);M.mano(b.i,1).add(E.bote);E.aro.position.set(0,-.030,.118);E.aro.rotation.set(1.5,0,0);E.bote.position.set(0,-.078,.030);E.bote.rotation.set(1.5,0,0)
  s.interes=b.p;s.mira={x:b.p.x+sin(s.g)*2,y:b.p.y+1.2,z:b.p.z+cos(s.g)*2};M.mandar(b.i,{ruta:null,mira:s.mira,rumbo:s.g,fijo:true,espera:true,manosLibres:true})},
 tick(dt,M,s){
  const {K}=M,E=equipo,b=s.b,e=s.e;s.tf+=dt;E.m.material.uniforms.t.value=K.t;E.m.material.uniforms.luz.value=mez(1,.80,K.dia)
  // ── Quien sopla ──
  const g=s.gorda,D=g?{moja:1.0,sube:.45,sopla:2.0,mira:2.2}:{moja:.75,sube:.32,sopla:1.45,mira:1.0},t=s.tf,sig={moja:'sube',sube:'sopla',sopla:'mira',mira:'moja'}
  let B={x:.02,y:.80,z:.27,rx:.9},boca=0,hin=0,so=0
  if(s.fase==='moja'){const k=sv(t/.2);B={x:.060,y:.815-.030*sin(t*13)*k,z:.250,rx:1.35}}
  else if(s.fase==='sube'){const k=sv(t/D.sube);B={x:mez(.060,-.012,k),y:mez(.815,.835,k)+.05*sin(PI*k),z:mez(.250,.325,k),rx:mez(1.35,-1.30,k)};hin=k;boca=k}
  else if(s.fase==='sopla'){const k=1-sv((t-D.sopla+.15)/.15);so=k;B={x:-.012,y:.835,z:.325+.010*sin(t*7),rx:-1.30};boca=1;hin=.55*(1-t/D.sopla)}
  else{const k=sv(t/.35);B={x:mez(-.012,-.20,k),y:mez(.835,.86,k),z:mez(.325,.27,k),rx:mez(-1.30,-.9,k)}}
  s.B=s.B||{...B};for(const k in B)s.B[k]+=(B[k]-s.B[k])*(1-exp(-16*dt));const q=s.B
  M.pose(b.i,{agacha:g&&s.fase==='sube'?.10:.03,inclina:(s.fase==='moja'?.10:0)+(g?.10*so:.03*so)-(s.fase==='sube'?.08:0),nuca:s.fase==='moja'?.30:s.fase==='mira'?-.16:0,ladea:.02*sin(K.t*1.7),
   cara:{hincha:hin,saca:.6*so,aprieta:.3*so,pasma:0,ceja:.5*boca+(s.fase==='mira'?.7:0),contenta:s.fase==='mira'?1.1:.2,cierra:g?.4*so:0},
   mano:k=>k<0?{k:1,x:q.x*e,y:q.y*e,z:q.z*e,rx:q.rx,forma:'pinza',fuera:.8,alza:.1}:{k:1,x:.115*e,y:.585*e,z:.245*e,rx:.1,forma:'cuenco',fuera:.8,alza:-.3}})
  if(s.fase==='sopla'){
   if(!s.sono){s.sono=true;M.sonar('soplido',{x:b.p.x,z:b.p.z,fuerza:g?1.4:1,dura:D.sopla})}
   s.sale=(s.sale||0)-dt;E.aro.updateWorldMatrix(true,false);punta.set(0,.027,0).applyMatrix4(E.aro.matrixWorld)
   if(g){if(!s.grande){s.grande={gorda:1,r:0,R:.27*(.8+.2*e),p:punta.clone(),v:new T.Vector3(),t:0,vida:26,s:random()*9,pega:1,k:.05};s.L.push(s.grande)}
    const o=s.grande;if(o.pega){o.r=o.R*sv(t/(D.sopla-.2))+.03;o.p.copy(punta);o.p.x+=sin(b.yaw)*o.r;o.p.z+=cos(b.yaw)*o.r;o.k=.10;if(t>D.sopla-.12){o.pega=0;o.v.set(sin(b.yaw)*.75,.16,cos(b.yaw)*.75);M.sonar('pompa',{tono:.5,x:o.p.x,z:o.p.z,fuerza:.7});M.dice(b,'¡La grande!',{dur:1.4})}}}
   else if(s.sale<0&&s.L.length<N-2&&t<D.sopla-.15){s.sale=.085+.05*random();const a=b.yaw+(random()-.5)*.5,V=.8+.8*random();s.L.push({r:.012,R:random()<.18?.085+.03*random():.036+.036*random(),p:punta.clone(),v:new T.Vector3(sin(a)*V,.10+.35*random(),cos(a)*V),t:0,vida:5.5+6*random(),s:random()*9,k:.06})}
  }
  if(t>D[s.fase]){s.fase=sig[s.fase];s.tf=0;s.sono=false;if(s.fase==='moja'){s.rondas++;if(s.hecha)s.fase='fin';else if((s.n>=9||s.rondas>=6)&&!s.gorda){s.gorda=true;M.dice(b,'Espera, espera…',{dur:1.3})}}if(s.fase==='mira'&&s.gorda){s.hecha=true}if(s.fase==='mira'&&!s.gorda&&s.rondas===1)M.dice(b,'¡A por ellas!',{dur:1.4})}
  if(s.fase==='fin'){s.fin=(s.fin||0)+dt;if(!s.L.length&&s.fin>1.2||s.fin>20)return false}
  // ── Las pompas ──
  const vj=K.motion.speed,gj=K.rumbo;let cual=null,d0=.82,i=0
  for(let n=s.L.length-1;n>=0;n--){const o=s.L[n],p=o.p,v=o.v;o.t+=dt;if(!o.pega){o.r+=(o.R-o.r)*(1-exp(-(o.gorda?3:9)*dt));o.k+=((o.gorda?.035:.018)-o.k)*(1-exp(-1.6*dt))
    // El aire: se frena enseguida y luego va con la brisa; quien pasa cerca la arrastra.
    const f=1-exp(-(o.gorda?1.1:1.9)*dt),br=brisa(K.t,p.x,p.z),dx=p.x-K.p.x,dz=p.z-K.p.z,dj=hypot(dx,dz)
    let ax=.20*br+.10*sin(K.t*.9+o.s*3+p.y*2),az=-.26*br+.10*cos(K.t*.8+o.s*5+p.x),ay=(o.gorda?.030:.055)-.018*o.t+.05*sin(K.t*1.3+o.s*7)
    // Les gusta la gente: de cerca tiran hacia quien las mira.
    if(!o.gorda&&dj<2.3&&vj<2.6&&o.t>.7){ax-=dx/dj*.30;az-=dz/dj*.30;ay+=(K.p.y+1.0-p.y)*.10}
    if(o.gorda){const m=hypot(dx,dz)||1;ax=-dx/m*.34;az=-dz/m*.34;ay=(K.p.y+1.12-p.y)*.35}
    if(dj<.9&&vj>.5&&p.y<K.p.y+1.7){const k=(1-dj/.9)*min(1.6,vj*.4);ax+=sin(gj)*k+dx/dj*k*.4;az+=cos(gj)*k+dz/dj*k*.4;ay+=.25*k}
    v.x+=(ax-v.x)*f;v.y+=(ay-v.y)*f;v.z+=(az-v.z)*f;p.addScaledVector(v,dt)
    // Quién la revienta
    const y0=M.suelo(p.x,p.z),h=p.y-K.p.y;let fuera=o.t>o.vida?'sola':p.y-o.r<y0+.01?'suelo':null
    if(!fuera&&(n+(K.t*60|0))%4===0){w1.set(p.x,0,p.z);if(M.choca(w1,p.y,o.r*.8))fuera='pared';else if(hypot(p.x-b.p.x,p.z-b.p.z)<.16+o.r&&p.y<b.p.y+1.2*e&&o.t>.5)fuera='pared'}
    if(!fuera&&!K.modo&&!K.panel){if(dj<.20+o.r&&h>.1&&h<1.42)fuera='tuya';else if(!K.ocupada&&h>.30&&h<1.62){const l=(dx*sin(gj)+dz*cos(gj)),d=hypot(dj,(h-.95)*.6);if(l>.04&&dj<.92+o.r&&d<d0){d0=d;cual=o}}}
    if(s.toca===o&&!fuera){K.player.root.updateMatrixWorld(true);M.mano('yo',s.lado<0?0:1).getWorldPosition(w1);if(w1.distanceTo(p)<.135+o.r)fuera='tuya'}
    if(fuera){s.L.splice(n,1);if(s.toca===o)s.toca=null;revienta(M,s,o,fuera);continue}}
   if(i<N){E.v.setScalar(o.r);E.m.setMatrixAt(i,E.m4.compose(p,E.q.identity(),E.v));E.a.setXY(i,o.s,o.k/1);i++}}
  E.m.count=i;E.m.instanceMatrix.needsUpdate=true;E.a.needsUpdate=true
  // ── El dedo ──
  if(cual!==s.toca&&(!s.toca||!s.L.includes(s.toca)||M.dist(s.toca.p)>1.05||(s.cambia=(s.cambia||0)+dt)>.35)){s.toca=cual;s.cambia=0;if(cual){const l=M.enMi(cual.p.x,cual.p.y,cual.p.z);s.lado=l[0]<-.05?-1:l[0]>.05?1:s.lado}}
  s.brazo+=((s.toca?1:0)-s.brazo)*(1-exp(-(s.toca?11:7)*dt));if(s.toca){const l=M.enMi(s.toca.p.x,s.toca.p.y,s.toca.p.z);s.dedo.lerp(w1.set(l[0],l[1],l[2]),s.brazo<.1?1:1-exp(-14*dt))}
  if(!K.activo){if(s.brazo>.02){const k=s.brazo,a=s.dedo,L=s.lado,x=a.x,y=min(1.42,a.y-.02),z=max(.16,a.z-.06),alta=sv((a.y-1.05)/.35);s.mia=true
    M.cuerpo({giro:-L*.20*k,inclina:.05*k*(1-alta),nuca:-.22*k*alta,cara:{ceja:.7*k,contenta:.8*k,pasma:.18*k},pies:alta>.2?[{punta:.42*alta*k,y:.03*alta*k},{punta:.42*alta*k,y:.03*alta*k}]:undefined,mano:q=>q===L?{k,x,y,z,rx:-.55-.7*alta,forma:'indice',fuera:.6,alza:.2,frente:.2}:null})}
   else if(s.mia){s.mia=false;M.cuerpo(null)}}},
 acaba(M,s){const E=equipo;if(s.mia)M.cuerpo(null);for(const o of s.L)gotas(M,o,4);E.m.count=0;E.m.parent?.remove(E.m);M.quitar(E.aro);M.quitar(E.bote)}
}
function gotas(M,o,n){for(let i=0;i<n;i++){const a=random()*TAU,h=random()*2-1,c=sqrt(1-h*h);M.motas({x:o.p.x+sin(a)*c*o.r,y:o.p.y+h*o.r,z:o.p.z+cos(a)*c*o.r},{n:1,color:['#ffffff','#d5f3ff','#ffd9ee','#fff3c4'],vel:.35,sube:.35,cae:3.2,roza:1.4,dur:.42,tam:.010+.012*o.r/.1*.5,crece:.6,suave:.1,ancho:.01,alfa:.95,dir:[sin(a)*c*1.3,cos(a)*c*1.3]})}}
function revienta(M,s,o,como){
 const {K}=M,tuya=como==='tuya';gotas(M,o,o.gorda?26:tuya?9:5)
 if(!tuya){M.sonar('pompa',{x:o.p.x,z:o.p.z,fuerza:.35,tono:o.gorda?.45:.8+.03/o.r});if(o.gorda)s.vive();return}
 s.combo=K.t-s.ult<1.7?s.combo+1:0;s.ult=K.t;s.n++;M.sonar('pompa',{tono:(o.gorda?.42:2**(ESCALA[min(10,s.combo)]/12)),fuerza:o.gorda?1.6:1});if(s.combo&&s.combo%5===0)M.sonar('chispita',{tono:1.1})
 if(o.gorda){M.golpe(.06);M.sonar('chorrito',{tono:1.2,fuerza:.8});M.gesto('yo','risa',1.6);M.gesto(s.b.i,'viva',2.2);M.dice(s.b,'¡¡HALA!!',{dur:1.4});s.vive()}
 else if(s.n===7)s.vive()
}
