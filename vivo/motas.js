// Motas: el polvo de la tiza, la arena que salta, las gotas… Van todas en un solo lote.
// M.motas({x,y,z},{n,color,vel,sube,cae,roza,dur,tam,crece,suave,ancho,alfa,dir:[x,z],forma})
// `forma`: sin nada son redondas; 'aguja' (de pino, `tam` es media aguja) y 'trozo' (astillas, papelillos) caen girando.
import * as T from 'three'
const N=260,{random,min,max,PI,sin,cos,sqrt,abs}=Math,FINA={aguja:.075,trozo:.6}
export function crearMotas(K,suelo){
 const p=new Float32Array(N*3),c=new Float32Array(N*4),s=new Float32Array(N*2),v=new Float32Array(N*2),g=new T.BufferGeometry(),tinta=new T.Color(),talla=new T.Vector2(),vivas=[]
 const A=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage));A('position',p,3);A('tinta',c,4);A('talla',s,2);A('giro',v,2);g.setDrawRange(0,0)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alto:{value:400}},
  vertexShader:'attribute vec4 tinta;attribute vec2 talla,giro;uniform float alto;varying vec4 vT;varying float vB;varying vec3 vG;void main(){vT=tinta;vB=talla.y;vec4 m=modelViewMatrix*vec4(position,1.);vT.a*=smoothstep(.12,.45,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=talla.x*alto*projectionMatrix[1][1]/max(.15,-m.z);vG=vec3(cos(giro.x),sin(giro.x),giro.y>0.?max(giro.y,1.4/gl_PointSize):0.);}',
  fragmentShader:'varying vec4 vT;varying float vB;varying vec3 vG;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=vT.a*mix(smoothstep(1.,.72,r),pow(1.-r,1.3),vB);\n if(vG.z>0.){q=vec2(q.x*vG.x+q.y*vG.y,(q.y*vG.x-q.x*vG.y)/vG.z);r=max(abs(q.x)*1.02,abs(q.y));if(r>1.)discard;a=vT.a*smoothstep(1.,.75,r);}\n gl_FragColor=vec4(vT.rgb*(1.06-.20*(q.y*.5+.5)),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})
 const m=new T.Points(g,mat);m.name='Motas';m.frustumCulled=false;m.renderOrder=6;m.visible=false;m.onBeforeRender=r=>{r.getDrawingBufferSize(talla);mat.uniforms.alto.value=talla.y/2};K.scene.add(m)
 function echar(q,{n=10,color='#ffffff',vel=.7,sube=.8,cae=2.6,roza=2.4,dur=.6,tam=.035,crece=1.8,suave=1,ancho=.06,alfa=.8,dir=null,forma}={}){
  const L=[].concat(color);if(K.prefs.quieto)n=Math.ceil(n*.5)
  for(let i=0;i<n;i++){if(vivas.length>=N)vivas.shift();const a=random()*2*PI,r=sqrt(random()),v=vel*(.35+.65*random());tinta.set(L[random()*L.length|0])
   vivas.push({x:q.x+sin(a)*r*ancho,y:q.y+.01,z:q.z+cos(a)*r*ancho,vx:sin(a)*v+(dir?dir[0]*vel:0),vy:sube*(.35+.65*random()),vz:cos(a)*v+(dir?dir[1]*vel:0),t:0,dur:dur*(.65+.5*random()),tam:tam*(.6+.7*random()),crece,cae,roza,suave,alfa,r:tinta.r,g:tinta.g,b:tinta.b,fina:FINA[forma]||0,a:random()*PI,va:(random()<.5?-1:1)*(1.6+3.4*random()),s:suelo(q.x,q.z)+.008})}}
 function avanzar(dt){
  let n=0;for(let i=vivas.length-1;i>=0;i--){const o=vivas[i];o.t+=dt;if(o.t>=o.dur){vivas.splice(i,1);continue}const f=Math.exp(-o.roza*dt);o.vx*=f;o.vz*=f;o.vy=o.vy*(o.suave>.5?f:1)-o.cae*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.a+=o.va*dt;if(o.y<o.s){o.va=0;o.y=o.s;o.vy*=-.22;o.vx*=.5;o.vz*=.5}}
  for(const o of vivas){const u=o.t/o.dur;p[n*3]=o.x;p[n*3+1]=o.y;p[n*3+2]=o.z;c[n*4]=o.r;c[n*4+1]=o.g;c[n*4+2]=o.b;c[n*4+3]=o.alfa*min(1,u*14)*(o.suave>.5?(1-u)*(1-u*.3):min(1,(1-u)*4));s[n*2]=o.tam*(1+(o.crece-1)*sqrt(u))*2;s[n*2+1]=o.suave;v[n*2]=o.a;v[n*2+1]=o.fina>.3?o.fina*(.3+.7*abs(cos(o.a*1.7))):o.fina;n++}
  m.visible=n>0;if(n){g.setDrawRange(0,n);for(const k of ['position','tinta','talla','giro'])g.attributes[k].needsUpdate=true}}
 return {echar,avanzar,limpiar(){vivas.length=0;m.visible=false},m}
}
