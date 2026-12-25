// Lo que hace que la comida apetezca y la bebida pese: vapor, frío, líquidos que se mueven
// dentro del vaso, chorros que caen y bocados de verdad. Vale para cualquier sitio donde se coma o se beba.
//
//   const v=vapor({radio:.10,alto:.42});plato.add(v.malla);      v.avanza(dt,fuerza)            // fuerza 0–1
//   const f=frio({radio:.40,alto:.35});arcon.add(f.malla);       f.avanza(dt,fuerza)            // cae y se abre por el suelo
//   const l=liquido({r0:.028,r1:.036,alto:.10,color:'#e8a530'}); vaso.add(l.grupo)
//      l.nivel=.7; l.espuma=.2; l.burbujas=1; l.avanza(dt,ax,az)     // ax, az: aceleración del vaso en sus ejes, m/s²
//      l.mece(k) lo sacude; l.rebosa>0 cuando se sale
//   const c=chorro({color:'#7a3b1c',grueso:.006});escena.add(c.malla)
//      c.avanza(dt,abierto,desde,hasta) → true mientras de verdad está cayendo dentro
//   const m=mordible(material,{miga:'#fff3cf'});                 m.muerde(puntoLocal,radio); m.entero()
import * as T from 'three'
import {deshace} from './luz-personas.js'
const {min,max,abs,exp,hypot,PI,sqrt,sin,cos}=Math
const RUIDO=`float azarT(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float nubeT(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azarT(i),azarT(i+vec2(1.,0.)),f.x),mix(azarT(i+vec2(0.,1.)),azarT(i+vec2(1.,1.)),f.x),f.y);}
float jironT(vec2 p){return nubeT(p)*.62+nubeT(p*2.3+7.1)*.28+nubeT(p*4.9+3.7)*.10;}`

// ── Vapor y frío: jirones que nacen, se retuercen y se deshacen. Todo en el sombreador ──
const LAMINA=new T.PlaneGeometry(2,2)
const VERTICE=`attribute vec4 semilla;uniform float uT,uAlto,uRadio,uTalla,uFuerza,uCae;uniform vec2 uAire;varying vec2 vQ;varying float vA,vS,vU;
void main(){float ritmo=mix(.20,.31,semilla.w)*(uCae>.5?.62:1.),u=fract(uT*ritmo+semilla.x);float a=semilla.y*6.2832+(uCae>.5?.5:1.9)*u*(semilla.w-.4);
 vec3 c;float r=uRadio*sqrt(semilla.z);
 if(uCae>.5){float baja=smoothstep(0.,.62,u);r=r*.55+uRadio*(.25+1.25*u);c=vec3(cos(a)*r,-uAlto*baja*(.86+.14*semilla.w),sin(a)*r);}
 else{r*=mix(1.,.42,smoothstep(0.,.5,u))*(1.+.8*u*u);c=vec3(cos(a)*r,uAlto*(u*.72+.28*u*u)*(.7+.5*semilla.w),sin(a)*r);
  c.x+=uAlto*u*.17*sin(uT*.83+semilla.x*17.+u*4.4);c.z+=uAlto*u*.13*cos(uT*.71+semilla.y*13.+u*3.7);}
 c.xz+=uAire*uAlto*u*u;
 float s=uTalla*(uCae>.5?.7+.9*u:.34+1.05*u);vec4 m=modelViewMatrix*vec4(c,1.);float g=semilla.y*6.2832+(semilla.w-.5)*u*2.2,co=cos(g),se=sin(g);
 vec2 q=position.xy;m.xy+=vec2(q.x*co-q.y*se,q.x*se+q.y*co)*vec2(1.,uCae>.5?.62:1.28)*s;m.z+=s*.35;
 vQ=q;vS=semilla.x*37.+semilla.w*11.;vU=u;vA=uFuerza*smoothstep(0.,uCae>.5?.10:.14,u)*pow(1.-u,1.35)*smoothstep(.10,.34,-m.z);gl_Position=projectionMatrix*m;}`
const FRAGMENTO=`uniform vec3 uTinta;uniform float uT,uDenso;varying vec2 vQ;varying float vA,vS,vU;${RUIDO}
void main(){float d=length(vQ);if(d>1.)discard;vec2 q=vQ*vec2(1.35,.86)+vec2(vS,vS*.37-uT*.21);q+=.55*vec2(nubeT(q*1.7+uT*.13),nubeT(q*1.7+9.-uT*.11));
 float n=smoothstep(.30,.86,jironT(q*1.55)),a=vA*uDenso*n*(1.-smoothstep(.28,1.,d));if(a<.004)discard;gl_FragColor=vec4(uTinta,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const enjambres=new Map()
function enjambre(n){let g=enjambres.get(n);if(g)return g
 const a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=(i*.61803)%1;a[i*4+1]=(i*.38197+.13)%1;a[i*4+2]=((i*.7548+.31)%1);a[i*4+3]=((i*.5698+.57)%1)}
 g=new T.InstancedBufferGeometry();g.index=LAMINA.index;g.setAttribute('position',LAMINA.attributes.position);g.setAttribute('semilla',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;enjambres.set(n,g);return g}
function jirones(cae,{n=12,radio=.1,alto=.42,talla=.10,color='#ffffff',denso=.55}={}){
 const u={uT:{value:(n*1.7+radio*31)%9},uAlto:{value:alto},uRadio:{value:radio},uTalla:{value:talla},uFuerza:{value:0},uCae:{value:cae?1:0},uAire:{value:new T.Vector2()},uTinta:{value:new T.Color(color)},uDenso:{value:denso}}
 const malla=new T.Mesh(enjambre(n),new T.ShaderMaterial({uniforms:u,vertexShader:VERTICE,fragmentShader:FRAGMENTO,transparent:true,depthWrite:false}))
 malla.name=cae?'Frío':'Vapor';malla.frustumCulled=false;malla.renderOrder=7;malla.visible=false
 let k=0
 return {malla,uniforms:u,get fuerza(){return k},
  // `fuerza` llega sola, con suavidad: se puede pedir 0 o 1 de golpe. `aire`: hacia dónde lo empuja la brisa o el movimiento.
  avanza(dt,fuerza=1,aire){k+=(fuerza-k)*(1-exp(-(fuerza>k?3.2:1.6)*dt));u.uT.value+=dt;u.uFuerza.value=k;malla.visible=k>.012;if(aire){const w=1-exp(-5*dt);u.uAire.value.x+=(aire[0]-u.uAire.value.x)*w;u.uAire.value.y+=(aire[1]-u.uAire.value.y)*w}},
  suelta(){malla.material.dispose();malla.parent?.remove(malla)}}
}
export const vapor=o=>jirones(false,o)
export const frio=o=>jirones(true,{n:16,radio:.4,alto:.35,talla:.26,color:'#eaf6ff',denso:.5,...o})

// ── Un líquido dentro de un vaso (r0 abajo, r1 arriba). La superficie es un muelle: se inclina, se pasa y se asienta ──
export function liquido({r0=.028,r1=.036,alto=.1,color='#e8a530',fondo=null,opaco=.9,espuma=0,crema='#fff2d2',nivel=0}={}){
 const u={uNivel:{value:0},uPlano:{value:new T.Vector2()},uCono:{value:new T.Vector3(r0,r1,alto)},uEspuma:{value:0},uBurbujas:{value:0},uOnda:{value:0},uT:{value:0},uTinta:{value:new T.Color(color)},uHondo:{value:new T.Color(fondo??color)},uCrema:{value:new T.Color(crema)}}
 if(fondo==null)u.uHondo.value.multiplyScalar(.62)
 const hace=tapa=>{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:tapa?.16:.24,transparent:opaco<1,opacity:opaco,side:T.FrontSide})
  m.customProgramCacheKey=()=>'liquido'+(tapa?1:0)
  m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u)
   s.vertexShader='varying vec3 vLq;'+(tapa?'uniform float uNivel,uOnda,uT;uniform vec2 uPlano;uniform vec3 uCono;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',tapa?
    `float rNivel=mix(uCono.x,uCono.y,clamp(uNivel,0.,1.))*1.3;vec3 transformed=vec3(position.x*rNivel,0.,position.z*rNivel);float onda=uOnda*rNivel*.10*sin(length(position.xz)*9.-uT*17.);transformed.y=uNivel*uCono.z+dot(transformed.xz,uPlano)+onda;vLq=transformed;`:
    '#include <begin_vertex>\n vLq=position;')
   if(tapa)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(-uPlano.x,1.,-uPlano.y));')
   s.fragmentShader=`varying vec3 vLq;uniform float uNivel,uEspuma,uBurbujas,uT;uniform vec2 uPlano;uniform vec3 uCono,uTinta,uHondo,uCrema;${RUIDO}\n`+s.fragmentShader.replace('#include <color_fragment>',tapa?
    `{float rAqui=mix(uCono.x,uCono.y,clamp(vLq.y/uCono.z,0.,1.)),d=length(vLq.xz)/rAqui;if(d>1.||uNivel<=.002)discard;
     float grano=jironT(vLq.xz/uCono.y*7.+uT*.05),borde=smoothstep(.80,.97,d+.10*grano-.05);float b=step(.955-.05*uBurbujas,azarT(floor(vLq.xz/uCono.y*13.)+floor(uT*3.+azarT(floor(vLq.xz/uCono.y*13.))*3.)))*uBurbujas;
     vec3 c=mix(uTinta*1.10,uTinta*1.45+.06,borde*.55);c=mix(c,uCrema*(.86+.18*grano),clamp(uEspuma*14.*(.72+.5*grano)+borde*uEspuma*3.,0.,1.));diffuseColor.rgb*=mix(c,uCrema,b*.6);}`:
    `{float cima=uNivel*uCono.z+dot(vLq.xz,uPlano);if(vLq.y>cima+.0002||uNivel<=.002)discard;float h=clamp(vLq.y/max(.001,cima),0.,1.),capa=uEspuma*uCono.z;
     float grano=jironT(vec2(atan(vLq.x,vLq.z)*3.,vLq.y*90.));vec3 c=mix(uHondo,uTinta,.25+.75*h);vec2 celda=vec2(atan(vLq.x,vLq.z)*9.,vLq.y/uCono.z*22.-uT*1.7);float b=uBurbujas*smoothstep(.30,.06,length(fract(celda)-.5))*step(.80,azarT(floor(celda)));
     c+=b*.30;c=mix(c,uCrema*(.88+.16*grano),smoothstep(-.10,.10,(vLq.y-cima+capa)/max(.004,uCono.z*.05))*step(.001,capa));diffuseColor.rgb*=c;}`)
  };return m}
 const cuerpo=new T.Mesh(new T.CylinderGeometry(r1,r0,alto,28,1,false).translate(0,alto/2,0),hace(false)),tapa=new T.Mesh(new T.CircleGeometry(1,36).rotateX(-PI/2),hace(true))
 cuerpo.name='Líquido';tapa.name='Superficie';tapa.frustumCulled=false;const grupo=new T.Group();grupo.add(cuerpo,tapa)
 let vx=0,vz=0,onda=0;const pl=u.uPlano.value,w=2*PI*1.9*sqrt(.035/max(.012,r1)) // cuanto más estrecho, más nervioso
 const o={grupo,uniforms:u,nivel,espuma,burbujas:0,rebosa:0,
  tinta(c,f){u.uTinta.value.set(c);f?u.uHondo.value.set(f):u.uHondo.value.copy(u.uTinta.value).multiplyScalar(.62)},
  mece(k=1,a=0){vx+=k*w*.22*cos(a);vz+=k*w*.22*sin(a);onda=min(1,onda+.5*abs(k))},
  avanza(dt,ax=0,az=0){
   const n=max(1,Math.ceil(dt*120)),h=dt/n,tope=.95
   for(let i=0;i<n;i++){vx+=((-ax/9.8-pl.x)*w*w-2*.075*w*vx)*h;vz+=((-az/9.8-pl.y)*w*w-2*.075*w*vz)*h;pl.x+=vx*h;pl.y+=vz*h}
   const p=hypot(pl.x,pl.y);if(p>tope){pl.multiplyScalar(tope/p);vx*=.6;vz*=.6}
   onda=max(0,onda-dt*1.3);u.uT.value+=dt;u.uOnda.value=onda+min(.5,hypot(vx,vz)*.05);u.uNivel.value=min(1,o.nivel);u.uEspuma.value=min(o.espuma,o.nivel);u.uBurbujas.value=o.burbujas
   const r=r0+(r1-r0)*min(1,o.nivel);o.rebosa=max(0,o.nivel-1,o.nivel>.02?o.nivel+min(p,tope)*r/alto-1.04:0)
   grupo.visible=o.nivel>.002},
  suelta(){cuerpo.geometry.dispose();tapa.geometry.dispose();cuerpo.material.dispose();tapa.material.dispose();grupo.parent?.remove(grupo)}}
 return o
}

// ── Un chorro que cae: sale, tarda en llegar, tiembla, y al cerrar se corta por arriba y cae la cola ──
export function chorro({color='#7a3b1c',grueso=.006,opaco=.92}={}){
 const u={uDe:{value:new T.Vector3()},uA:{value:new T.Vector3(0,-1,0)},uCabeza:{value:0},uCola:{value:0},uT:{value:0},uGrueso:{value:grueso}}
 const m=new T.MeshStandardMaterial({color,roughness:.18,transparent:opaco<1,opacity:opaco});m.customProgramCacheKey=()=>'chorro'
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='uniform vec3 uDe,uA;uniform float uCabeza,uCola,uT,uGrueso;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  float f=mix(uCola,uCabeza,position.y),ang=atan(position.z,position.x);float fino=uGrueso*(1.-.42*f)*(1.+.22*sin(f*21.-uT*23.)+.13*sin(ang*2.+f*13.-uT*17.))*smoothstep(0.,.10,uCabeza-uCola)*(1.-.75*smoothstep(.93,1.,position.y)*step(uCabeza,.999))*(uCola>.001?smoothstep(0.,.10,position.y):1.);
  vec3 transformed=vec3(mix(uDe.x,uA.x,1.-(1.-f)*(1.-f)),mix(uDe.y,uA.y,f),mix(uDe.z,uA.z,1.-(1.-f)*(1.-f)))+vec3(cos(ang),0.,sin(ang))*fino*(length(position.xz)>.01?1.:0.);
  transformed.x+=.0025*f*sin(uT*9.+f*7.);`)}
 const malla=new T.Mesh(new T.CylinderGeometry(1,1,1,9,22,false).translate(0,.5,0),m);malla.name='Chorro';malla.frustumCulled=false;malla.visible=false
 let a=0,b=0,va=0,vb=0
 return {malla,uniforms:u,tinta(c){m.color.set(c)},
  avanza(dt,abierto,de,hasta){if(de)u.uDe.value.copy(de);if(hasta)u.uA.value.copy(hasta)
   const alto=max(.02,u.uDe.value.distanceTo(u.uA.value));u.uT.value+=dt
   if(abierto){if(b>0||a<=0){a=b=va=vb=0}va+=9.8*dt;a=min(1,a+(va+.25)*dt/alto)}else if(a>0){vb+=9.8*dt;va+=9.8*dt;b+=(vb+.15)*dt/alto;a=min(1,a+(va+.25)*dt/alto);if(b>=a){a=b=va=vb=0}}
   u.uCabeza.value=a;u.uCola.value=b;malla.visible=a>.001;return a>=1},
  suelta(){malla.geometry.dispose();m.dispose();malla.parent?.remove(malla)}}
}

// ── Bocados: se quita de verdad el trozo, con el borde de los dientes, y por dentro se ve la miga ──
// `punto` y `radio`, en las medidas de la pieza (locales). Sirve con cualquier material de Three.
export function mordible(material,{miga='#fff3cf',max:cuantos=8,diente=.11}={}){
 const L=Array.from({length:cuantos},()=>new T.Vector4(0,0,0,0)),u={uBocados:{value:L},uCuantos:{value:0},uMiga:{value:new T.Color(miga)}},antes=material.onBeforeCompile,clave=material.customProgramCacheKey?.bind(material)
 material.side=T.DoubleSide;material.customProgramCacheKey=()=>(clave?.()||'')+'mordible'+cuantos
 material.onBeforeCompile=(s,r)=>{antes?.call(material,s,r);Object.assign(s.uniforms,u)
  s.vertexShader='varying vec3 vBc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBc=position;')
  s.fragmentShader=`varying vec3 vBc;uniform vec4 uBocados[${cuantos}];uniform int uCuantos;uniform vec3 uMiga;${RUIDO}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float corte=9.;for(int i=0;i<${cuantos};i++){if(i>=uCuantos)break;vec3 d=vBc-uBocados[i].xyz;float r=uBocados[i].w,a=atan(d.x,d.z);corte=min(corte,length(d)/r-(1.-${diente.toFixed(3)}*(1.-abs(sin(a*4.5+float(i)*1.7)))));}
    if(corte<0.)discard;if(!gl_FrontFacing)diffuseColor.rgb=uMiga*(.82+.26*jironT(vBc.xz*90.+vBc.y*70.));else diffuseColor.rgb=mix(uMiga,diffuseColor.rgb,smoothstep(.0,.055,corte)*.65+.35*step(.03,corte));}`)}
 material.needsUpdate=true
 return {uniforms:u,get n(){return u.uCuantos.value},
  muerde(p,r){const i=u.uCuantos.value;if(i>=cuantos)return false;L[i].set(p.x,p.y,p.z,r);u.uCuantos.value=i+1;return true},
  // Que el último bocado se abra poco a poco: k de 0 a 1.
  abre(k,r){const i=u.uCuantos.value-1;if(i>=0)L[i].w=max(1e-4,r*k)},
  entero(){u.uCuantos.value=0}}
}
