import * as T from 'three'
import {lavabo as L1,pila as P1,fondoLavabo,fondoPila} from './porcelana.js'
import {GOTAS} from './espejos.js'
import {pompa} from './lavado.js'
import {G,lim,suave,mezcla,arriba,sala,agua,tubo,verTubo,vetas,hebra as hilo,corriente,crearGotas,caida,dado} from './agua.js'

// Lo que pasa en un lavabo cuando alguien se lava: el chorro, la lámina de agua
// que corre por la loza, el jabón, la espuma, las pompas y las gotas que quedan
// en el espejo. El cuerpo lleva el mismo reloj (lavado.js).
const {sin,cos,sqrt,min,max,abs,hypot,exp,PI,floor,pow}=Math,tau=2*PI
const V0=.82,avance=.10
const V=()=>new T.Vector3()
// De los ejes del lavabo al mundo y al revés.
const enLoza=(o,x,y,z,v)=>v.set(o.pared.x+x*cos(o.a)-z*sin(o.a),o.base+y,o.pared.z+z*cos(o.a)+x*sin(o.a))
const hacia=(o,p,v)=>{const dx=p.x-o.pared.x,dz=p.z-o.pared.z,s=sin(o.a),c=cos(o.a);return v.set(dx*c+dz*s,p.y-o.base,dz*c-dx*s)}
const seno=(o,x,z)=>o.pila?fondoPila(x/o.esc+P1.x,z):fondoLavabo(x,z)
const hondo=o=>o.pila?P1.desague:L1.desague,labio=o=>o.pila?P1.borde:L1.borde

// La lámina sigue la forma del seno, un milímetro por encima de la loza.
function lamina(esPila){
 const n=30,m=72,pos=[],ind=[],p=esPila?5:2,A=esPila?P1:L1
 for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
  const g=j/m*tau,c=cos(g),s=sin(g),r=.004+.99*i/n,k=r/pow(pow(abs(c),p)+pow(abs(s),p),1/p)
  const x=A.a*k*c,z=A.centro+A.b*k*s;pos.push(x,(esPila?fondoPila(x+P1.x,z):fondoLavabo(x,z))[0]+.0014,z)
  if(i<n){const a=i*m+j,b=i*m+(j+1)%m;ind.push(a,b,a+m,b,b+m,a+m)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ind);g.computeVertexNormals();return g
}
const verLamina=`
    vec2 m=vAguaP.xz,gp=m-golpeA.xy,ce=m-centroA.xy;
    float d=length(gp),q=length(ce),fz=golpeA.z,ag=atan(gp.y,gp.x),ad=atan(ce.y,ce.x);
    vec2 e=gp/max(d,.001),h=ce/max(q,.001);
    float rel=pilaA>.5?pow(pow(abs(ce.x/centroA.z),5.)+pow(abs(ce.y/centroA.w),5.),.2):length(ce/centroA.zw);
    // Dos copias del dibujo que se relevan: así avanza sin llegar a estirarse.
    float f1=fract(tiempo*.62),f2=fract(tiempo*.62+.5),pf=abs(f1*2.-1.);
    vec4 t1=mix(texture2D(granoVidrio,m*.42+h*f1*.052),texture2D(granoVidrio,m*.42+.31+h*f2*.052),pf);
    vec4 t2=mix(texture2D(granoVidrio,m*.95+.37+h*f1*.085),texture2D(granoVidrio,m*.95+.68+h*f2*.085),pf);
    float grumo=.55*t1.r+.45*t2.g;
    // Alrededor del chorro el agua corre lisa hasta que frena de golpe.
    float rj=(.024+.017*fz)*(1.+.10*sin(ag*5.+tiempo*3.1)+.07*sin(ag*9.-tiempo*5.3));
    float dentro=smoothstep(rj+.002,rj-.004,d)*fz,salto=exp(-pow((d-rj)/.0046,2.))*fz;
    float rayo=sin(ag*22.+2.*sin(ag*7.+tiempo*2.))*smoothstep(.006,.018,d)*dentro;
    float onda=(sin(q*170.+tiempo*24.+9.*grumo)*.6+sin(q*96.+tiempo*15.-ad*3.)*.5)*(1.-dentro)*fz;
    // Junto al desagüe da vueltas antes de colarse.
    float remo=sin(ad*3.+17.*log(q+.004)+tiempo*13.)*exp(-q/.040)*fz;
    float moja=smoothstep(0.,.10,nivelA*1.12-rel+.30*(grumo-.5));
    vec2 tuerce=e*(rayo*.10+salto*sign(rj-d)*1.1)+h*onda*.17+vec2(-h.y,h.x)*remo*.5+(vec2(t2.b,t1.g)-.5)*.34*fz;
    n=normalize(n+(viewMatrix*vec4(tuerce.x,0.,tuerce.y,0.)).xyz);
    float isla=smoothstep(.70-.46*espumaA,.80-.36*espumaA,.6*t1.b+.4*t2.r)*smoothstep(0.,.05,espumaA)*(1.-dentro);
    espuma=max(isla,.70*salto+.30*smoothstep(.5,1.,onda)*fz+.34*smoothstep(.55,1.,remo));
    fino=moja*(.34+.30*fz)*(1.-.45*dentro);cubre=moja*(.55+.40*isla);`

// La espuma es mate y blanda: luz de arriba, sombra azulada y poros.
function blanda(scene){
 const m=new T.MeshLambertMaterial({color:'#ffffff'})
 m.customProgramCacheKey=()=>'espuma-lavabo'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tardeVidrio:scene.userData.tardeJulio,granoVidrio:scene.userData.granoJulio})
  s.vertexShader='varying vec3 vPoro;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vPoro=position;')
  s.fragmentShader='varying vec3 vPoro;uniform float tardeVidrio;uniform sampler2D granoVidrio;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition),n=normalize(normal),w=inverseTransformDirection(n,viewMatrix);
    float poro=texture2D(granoVidrio,vPoro.xy*.045+vPoro.zz*.031).r;
    float k=smoothstep(-.95,.80,w.y+.55*dot(n,ojo)-.20*(1.-vColor.r)+.22*(poro-.5));
    vec3 c=mix(vec3(.66,.77,.86),vec3(1.,1.,.985),k)*mix(vec3(1.),vec3(1.,.86,.75),tardeVidrio);
    c+=.10*pow(1.-abs(dot(ojo,n)),3.);
    outgoingLight=c*(.90+.10*vColor.r);
   }
   #include <opaque_fragment>`)
 }
 return m
}

// Película de jabón: casi nada en el centro, colores en el borde y dos ventanas.
function pelicula(scene,comun){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{tiempo:comun.tiempo,tardeVidrio:scene.userData.tardeJulio,corteA:{value:new T.Vector4()},cortaA:{value:0},ondaA:{value:0}},
  vertexShader:`varying vec3 vP,vN;varying float vH;uniform float tiempo,ondaA;
   void main(){
    vec3 p=position,q=position;
    p*=1.+ondaA*(.07*sin(q.y*3.1+tiempo*9.)+.05*sin(q.x*2.7-tiempo*7.3)+.05*sin(q.z*3.3+tiempo*8.1));
    p.y*=1.-.09*ondaA*sin(tiempo*11.);
    mat4 M=modelMatrix;
    #ifdef USE_INSTANCING
    M=M*instanceMatrix;
    #endif
    vec4 w=M*vec4(p,1.);vP=w.xyz;vN=mat3(M)*normal;vH=q.y;gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`varying vec3 vP,vN;varying float vH;uniform float tiempo,tardeVidrio,cortaA;uniform vec4 corteA;
   ${sala}
   float ventana(vec2 p,vec2 c,vec2 m){
    p=(p-c)*mat2(.86,.50,-.50,.86);p.y+=.55*p.x*p.x;
    vec2 d=smoothstep(m,m*.72,abs(p));return d.x*d.y*(1.-.75*smoothstep(.035,.018,abs(p.x))*step(.10,m.x));
   }
   void main(){
    if(cortaA>.5&&dot(vP,corteA.xyz)<corteA.w)discard;
    vec3 ojo=normalize(cameraPosition-vP),n=normalize(vN);
    vec2 cara=(viewMatrix*vec4(n,0.)).xy;if(!gl_FrontFacing)n=-n;
    float nv=abs(dot(n,ojo)),f=pow(1.-nv,2.1);
    float remo=sin(vP.x*41.+tiempo*1.7+2.*sin(vP.y*33.-tiempo*1.1))+sin(vP.z*37.-tiempo*1.4+1.7*sin(vP.x*27.+tiempo));
    float grosor=1.15+.55*(.5-.5*vH)+.13*remo;
    vec3 irisa=.5+.5*cos(6.2832*(grosor*(.50+.50*nv)*vec3(1.,1.21,1.44)+vec3(.02,.36,.70)));
    irisa=mix(vec3(dot(irisa,vec3(.33))),irisa,.86)*mix(vec3(1.),vec3(1.,.84,.72),tardeVidrio);
    vec3 c=mix(irisa,salaF(reflect(-ojo,n)),.22+.20*f);
    float luz=gl_FrontFacing?ventana(cara,vec2(-.40,.46),vec2(.20,.25)):.55*ventana(cara,vec2(.44,-.44),vec2(.11,.14));
    c=mix(c,mix(vec3(1.),vec3(1.,.90,.80),tardeVidrio),luz);
    float a=.055+.70*f+.09*smoothstep(.5,1.6,remo);
    gl_FragColor=linearToOutputTexel(vec4(c,clamp(max(a,luz*.92),0.,1.)));
   }`})
}

export function crearGrifo(scene,wc,player,piso){
 const raiz=new T.Group();raiz.name='Agua de los lavabos';raiz.visible=false;scene.add(raiz);wc.espejos.invitados.push(raiz)
 const comun={...corriente(),espumaA:{value:0},centroA:{value:new T.Vector4()},pilaA:{value:0}}
 const malla=(g,m,orden)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=orden;raiz.add(o);return o}
 const cuerpo=tubo(),hilar=uni=>{const m=malla(cuerpo,agua(scene,'grifo',{uni,vertice:verTubo,claro:vetas,loza:true}),5);m.userData.uni=uni;return m}
 const chorro=hilar(hilo(comun,.62,V0,0)),caño=chorro.userData.uni
 // Hilos que caen de las manos mojadas: mano, a lo largo de ella, grueso y velocidad.
 const hilos=[[0,.088,.36,.34],[1,.090,.36,.36],[0,.040,.28,.28],[1,.046,.30,.30]].map(([l,z,grueso,vel])=>({m:hilar(hilo(comun,grueso,vel,.9)),l,z,vel,s0:0,s1:0}))
 const film=agua(scene,'lamina',{uni:comun,loza:true,extra:'uniform float espumaA,pilaA;uniform vec4 centroA;\n',claro:verLamina})
 film.polygonOffset=true;film.polygonOffsetFactor=film.polygonOffsetUnits=-1
 const laminas=[malla(lamina(false),film,1),malla(lamina(true),film,1)]
 const perla=agua(scene,'gota',{uni:comun,loza:true,claro:'hueco=-.10;'})
 const {bola,azar,soltar,mancha,cuantas,mover,saldar}=crearGotas(raiz,{material:perla,A:0,M:36,N:170,semilla:7919})

 const instancias=(g,m,n,orden,color)=>{
  const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;o.renderOrder=orden;raiz.add(o)
  if(color){const c=new T.Color();for(let i=0;i<n;i++)o.setColorAt(i,c.setScalar(color(i)))}
  return o
 }
 // Cada mano lleva una guata de espuma: los copos asoman en orden, no a la vez.
 const dadoE=dado(4243),COPOS=74,SUELTOS=30
 const guata=Array.from({length:COPOS},(_,i)=>{
  const g=i*2.39996,k=sqrt((i+.5)/COPOS),y=(i%2?1:-1)*sqrt(1-k*k*.94)
  return {x:.043*k*cos(g)*dadoE(.88,1.08),y:.026*y*dadoE(.85,1.1),z:.058+.056*k*sin(g)*dadoE(.88,1.05),r:mezcla(.0066,.0182,dadoE()**1.6),nace:min(.72,.62*k*dadoE(.55,1.15)+dadoE(0,.12)),g:dadoE(0,tau)}
 })
 const espuma=instancias(bola,blanda(scene),2*COPOS+SUELTOS,2,i=>dadoE(.35,1))
 // Cuentas de agua: en la piel mojada y en el borde de la loza.
 const CUENTAS=48,cuentas=instancias(bola,perla,CUENTAS+28,4)
 const enPiel=Array.from({length:14},(_,i)=>({x:dadoE(-.030,.030),y:i%3?1:-1,z:dadoE(.008,.098),r:dadoE(.0026,.0050)}))
 const borde=Array.from({length:CUENTAS},()=>({r:0,t:99,dura:1,p:V()}))
 let sigBorde=0
 // La gota de jabón, rosa como la de los botes de cinco litros.
 const jabon=malla(bola,new T.MeshPhongMaterial({color:'#f59ab2',emissive:'#7c3247',emissiveIntensity:.42,shininess:120,specular:'#ffffff'}),3)
 // Pompas: la que se sopla, las que vuelan y las menudas que escapan al frotar.
 const esfera=new T.SphereGeometry(1,56,36),peli=()=>pelicula(scene,comun)
 const soplada=malla(esfera,peli(),7),libres=[0,1].map(()=>({m:malla(esfera,peli(),7),t:9,dura:0,r:0,p:V(),v:V()}))
 const menudas=instancias(new T.SphereGeometry(1,20,14),peli(),10,6),pocas=Array.from({length:10},()=>({t:9,dura:0,r:0,p:V(),v:V()}))
 let sigLibre=0,sigPoca=0

 // Copos sueltos: caen de las manos, resbalan por la loza y se van por el desagüe.
 const copos=Array.from({length:SUELTOS},()=>({r:0,p:V(),v:V(),baja:false,t:0}));let sigCopo=0
 const vidrio=Array.from({length:GOTAS},()=>({r:0,x:0,y:0,alto:0,v:0,para:0,t:0}));let sigVidrio=0,dueño=-1
 const m4=new T.Matrix4(),m5=new T.Matrix4(),q4=new T.Quaternion(),esc=V(),aux=V(),aux2=V(),aux3=V(),local=V(),dir=V(),boca=V(),frente=V(),largo=V(),adelante=V(),vertical=new T.Quaternion()
 const enMano=(l,x,y,z,v)=>v.set(x,y,z).applyMatrix4(l.wrist.matrixWorld)

 // Una gota que llega a la pared se queda en el espejo o se pierde en el azulejo.
 function alEspejo(o,x,y,r){
  if(o.espejo==null)return
  const e=wc.espejos.lista[o.espejo],u=o.u+x+e.ancho/2,v=o.base+y-e.p.y+e.h/2
  if(u<.03||u>e.ancho-.03||v<.02||v>e.h-.02)return
  dueño=o.espejo
  Object.assign(vidrio[sigVidrio++%GOTAS],{r:r*azar(1.5,2.4),x:u,y:v,alto:v,v:0,para:azar(.15,1.5),t:azar(16,30)})
 }
 function fondo(g){
  const o=g.o;hacia(o,g.p,local)
  const {x,y,z}=local
  if(z<.010+g.r){alEspejo(o,x,y,g.r);g.vida=0;return [-9,'']}
  const h=seno(o,x,z)[0]
  if(h!=null)return [o.base+h+.001,'seno']
  const P=o.pila?P1:L1,ancho=o.pila?1e3:P.ancho/2-.2*max(0,z-P.fondo+.16)
  if(abs(x)<ancho&&z<(o.pila?.52:P.fondo-.012))return [o.base+labio(o)+(o.pila?0:.010*(1-suave((z-.055)/.08))),'borde']
  return [piso(g.p.x,g.p.z)+.006,'suelo']
 }
 function cae(g,y,donde){
  if(g.suena){oir('gota',{x:g.p.x,z:g.p.z,k:g.suena});for(let i=0;i<3;i++){const a=azar(0,tau);soltar(aux.set(g.p.x,y+.004,g.p.z),cos(a)*.16,azar(.25,.5),sin(a)*.16,.0018,g.o)}}
  else if(donde==='seno'){if(g.r>.0030&&azar()<.35){const a=azar(0,tau);soltar(aux.set(g.p.x,y+.003,g.p.z),cos(a)*.18,azar(.2,.55),sin(a)*.18,g.r*.5,g.o)}}
  else if(donde==='borde'){const b=borde[sigBorde++%CUENTAS];b.p.set(g.p.x,y,g.p.z);b.r=g.r*azar(.9,1.4);b.t=0;b.dura=azar(9,22)}
  else if(donde==='suelo'&&g.r>.0028)mancha(g.p.x,y-.003,g.p.z,g.r*azar(1.9,3.1))
 }
 function copo(p,vx,vy,vz,r){const c=copos[sigCopo++%SUELTOS];c.p.copy(p);c.v.set(vx,vy,vz);c.r=r;c.baja=false;c.t=0}
 function reventar(p,r,o){
  for(let i=0;i<16;i++){const a=i*2.4,y=1-2*(i+.5)/16,k=sqrt(1-y*y);soltar(aux.set(p.x+r*k*cos(a),p.y+r*y,p.z+r*k*sin(a)),cos(a)*k*azar(.15,.5),y*.35+azar(0,.25),sin(a)*k*azar(.15,.5),azar(.0012,.0026),o)}
 }

 // Un grifo por bloque pierde agua: el de la esquina, como siempre.
 const pierden=[],vistos=new Set()
 for(const lista of [wc.lavabos,wc.pilas])for(const o of lista){
  const k=(o.pila?'p':'l')+o.mando.bloque.id;if(vistos.has(k))continue
  vistos.add(k);const i=pierden.length;pierden.push({o,espera:.8+i*.63%3,gorda:0,ritmo:1.7+(i*.77)%2.4,p:enLoza(o,0,o.boca.y,o.boca.z,V())})
 }
 const goteos=[...pierden,{o:null,espera:0,gorda:0,prisa:0,p:V()}],reciente=goteos.at(-1)

 const estado={caudal:0,loza:0,traga:0,x:0,z:0}
 let oir=()=>{},o=null,previo=null,abierto=false,desde=0,s0=0,s1=0,reloj=0,giro=0,vuelco=0,cayendo=0,resto=0,restoMax=1,sopla=null,conJabon=false
 const puntas=player.limbs.map(()=>({p:V(),v:V(),lista:false}))
 function soltarPiezas(){if(!o)return;for(const b of o.bolas||[])wc.volcar(b,0);if(o.jabon&&conJabon){wc.colocar(o.jabon,null);conJabon=false}}

 function avanzar(dt,t,{lavado:q=null,camara,oir:escucha}={}){
  if(escucha)oir=escucha
  reloj+=dt;comun.tiempo.value=t
  if(q&&q!==previo){
   if(o&&o!==q.o){wc.girar(o,0);soltarPiezas();s0=s1=0;abierto=false;laminas.forEach(m=>m.visible=false);comun.nivelA.value=comun.espumaA.value=0;for(const c of copos)c.r=0}
   o=q.o;giro=q.giro;saldar()
   enLoza(o,o.boca.x||0,o.boca.y,o.boca.z,boca);frente.set(-sin(o.a),0,cos(o.a));largo.set(cos(o.a),0,sin(o.a))
   caño.salidaA.value.copy(boca);caño.frenteA.value.copy(frente).multiplyScalar(avance)
   const P=o.pila?P1:L1;comun.centroA.value.set(0,P.centro,P.a,P.b);comun.pilaA.value=o.pila?1:0
   const l=laminas[o.pila?1:0];l.position.set(o.pared.x,o.base,o.pared.z);l.rotation.y=-o.a;l.scale.x=o.pila?o.esc:1
  }
  // Al marcharse a medias la espuma se queda en las manos y se va deshaciendo.
  if(previo&&!q){resto=restoMax=previo.espuma;if(sopla){reventar(sopla.p,sopla.r,o);sopla=null;oir('plop',{x:boca.x,z:boca.z})}}
  previo=q
  if(!o){raiz.visible=false;return pausado(dt,t,camara)}
  raiz.visible=true
  // ---- El mando y el caño
  const metaGiro=q?q.giro:0
  if(q)giro=metaGiro;else giro=max(0,giro-dt*4.5)
  wc.girar(o,giro)
  const flujo=suave((giro-.18)/.6)
  if(flujo>.12&&!abierto){abierto=true;desde=reloj;s0=s1=0}
  if(flujo<=.12&&abierto){abierto=false;s0=0;reciente.o=o;reciente.p.copy(boca);reciente.prisa=1;reciente.espera=.22}
  const [D,I]=player.limbs
  if(q)for(const l of player.limbs)l.wrist.updateWorldMatrix(true,false)
  // ---- Qué mano corta el chorro, y a qué altura
  let toca=null,alto=-9
  if(q)for(const l of player.limbs){
   enMano(l,0,0,.012,aux);enMano(l,0,0,.104,aux2);dir.subVectors(aux2,aux)
   const k=lim(((boca.x-aux.x)*dir.x+(boca.z-aux.z)*dir.z)/max(1e-5,dir.x*dir.x+dir.z*dir.z)),x=aux.x+dir.x*k,z=aux.z+dir.z*k,y=aux.y+dir.y*k+.013
   if(hypot(x-boca.x-frente.x*.012,z-boca.z-frente.z*.012)<.036&&y<boca.y-.004&&y>alto){toca=l;alto=y}
  }
  let meta=0,llega=false
  const base=o.base+(seno(o,0,o.boca.z+.02)[0]??hondo(o))+.002
  meta=caida(boca.y-(toca?alto:base),V0)
  if(abierto){s1=min(meta,s1+dt);llega=s1>=meta-1e-6}
  else if(s1>s0){s0+=dt;s1=min(meta,s1+dt);llega=s1>=meta-1e-6;if(s0>=s1)s0=s1=0}
  chorro.visible=s1>s0+.001
  if(chorro.visible){
   caño.rangoA.value.set(s0,s1);caño.sujetaA.value.set(abierto?1:0,llega?1:0)
   caño.hiloA.value.x=(o.pila?.74:.60)*(.42+.58*(abierto?flujo:1));caño.tosA.value=abierto?1-suave((reloj-desde)/.26):0
  }
  const xg=boca.x+frente.x*avance*s1,zg=boca.z+frente.z*avance*s1,corre=chorro.visible&&llega
  // ---- Salpicaduras
  if(corre&&toca)for(let i=cuantas('palma',58,dt);i--;){const a=azar(0,tau),v=azar(.14,.46);soltar(aux.set(xg+cos(a)*.009,alto+.004,zg+sin(a)*.009),cos(a)*v,azar(.18,.62),sin(a)*v,azar(.0018,.0036),o)}
  if(corre&&!toca)for(let i=cuantas('loza',30,dt);i--;){const a=azar(0,tau),v=azar(.12,.42);soltar(aux.set(xg+cos(a)*.012,base+.006,zg+sin(a)*.012),cos(a)*v,azar(.25,.75),sin(a)*v,azar(.0016,.0030),o)}
  hilos.forEach((h,i)=>{
   const l=player.limbs[h.l],u=h.m.userData.uni
   let sale=false
   if(q){
    enMano(l,0,0,h.z,aux);const lejos=hypot(aux.x-boca.x,aux.z-boca.z)
    sale=corre&&!!toca&&lejos<.105&&q.sube<.1&&(l===toca||i<2)
    if(sale){aux.y-=.015;u.salidaA.value.copy(aux);if(!h.sale)h.s0=h.s1=0}
   }
   hacia(o,u.salidaA.value,local);const cota=o.base+(seno(o,local.x,local.z)[0]??hondo(o))+.002
   const fin=caida(u.salidaA.value.y-cota,h.vel)
   h.s1=min(fin,h.s1+dt);if(!sale)h.s0+=dt
   h.sale=sale;h.m.visible=h.s1>h.s0+.004
   u.rangoA.value.set(h.s0,h.s1);u.sujetaA.value.set(sale?1:0,h.s1>=fin-1e-6?1:0)
   if(sale&&i<2)for(let n=cuantas('hilo'+i,22,dt);n--;)soltar(aux2.copy(aux).add(aux3.set(azar(-.028,.028),-.004,azar(-.03,.02))),azar(-.05,.05),-azar(.05,.35),azar(-.05,.05),azar(.0026,.0046),o)
  })
  // ---- La lámina de agua sobre la loza
  const nivel=comun.nivelA,golpe=comun.golpeA.value,film=laminas[o.pila?1:0]
  nivel.value=corre?min(1,nivel.value+dt*2.1):max(0,nivel.value-dt*(nivel.value>.5?.55:.16))
  hacia(o,aux.set(xg,0,zg),local)
  if(corre){const k=1-exp(-dt*16);golpe.x=mezcla(golpe.x,toca?.0:local.x,k);golpe.y=mezcla(golpe.y,toca?local.z+.02:local.z,k)}
  golpe.z=mezcla(golpe.z,corre?(toca?.62:1):0,1-exp(-dt*(corre?14:6)))
  film.visible=nivel.value>.01
  // ---- El jabón
  if(o.bolas){
   const lado=q?q.o.lado||1:0,g=o.bolas[lado>0?1:0]
   if(q)vuelco=2.3*q.vuelco;else vuelco=max(0,vuelco-dt*12)
   // Al soltarla, el contrapeso la devuelve y se queda un poco bailando.
   const tr=q?q.t-q.h.vuelve-.24:9,baila=tr>0&&tr<1.4?-.24*exp(-3.4*tr)*sin(tr*17):0
   if(g)wc.volcar(g,vuelco+baila)
   const cuelga=q&&!q.p?suave((q.t-q.h.vuelca-.14)/.20):0,mia=q&&player.limbs.find(l=>l.s===q.jab)
   jabon.visible=!!q&&cuelga>.02&&(q.t<q.h.cae+.02||q.perla>.02||q.t<q.h.frota+.1)&&q.t<q.h.frota+.46
   if(jabon.visible){
    const x=o.jabonEn.x,y=o.jabonEn.y+.056*cos(vuelco)-.005,z=o.jabonEn.z+.056*sin(vuelco),cayo=q.t-q.h.cae+.02
    enLoza(o,x,y,z,aux);enMano(mia,0,-.0165,.054,aux2)
    if(cayo<=0){jabon.position.copy(aux);jabon.position.y-=.006*cuelga;jabon.quaternion.identity();jabon.scale.set(.0068*cuelga,.0088*cuelga,.0068*cuelga)}
    else{
     const k=lim(cayo/.075),aplasta=suave((cayo-.055)/.07),r=.0085*(1-suave((q.t-q.h.frota-.02)/.40))
     jabon.position.lerpVectors(aux,aux2,k*k);jabon.quaternion.copy(mia.wrist.getWorldQuaternion(q4))
     jabon.scale.set(r*mezcla(.85,1.55,aplasta),r*mezcla(1.25,.62,aplasta),r*mezcla(.85,1.55,aplasta))
    }
   }
  }else jabon.visible=false
  if(o.jabon){
   const llevo=q&&q.pastilla>.5
   if(llevo){
    m4.copy(o.jabon.bloque.matrixWorld).invert().multiply(D.wrist.matrixWorld)
    wc.colocar(o.jabon,m4.multiply(m5.makeRotationX(-.18).setPosition(0,-.026,.066)));conJabon=true
   }else if(conJabon){wc.colocar(o.jabon,null);conJabon=false}
  }
  // ---- La espuma en las manos
  resto=q?0:max(0,resto-dt/3.2)
  const e0=q?q.espuma:resto,late=q?q.frota:0
  let n=0
  if(e0>.01){
   if(!q)for(const l of player.limbs)l.wrist.updateWorldMatrix(true,false)
   const abierta=q?q.sube:0
   for(const l of player.limbs)for(const c of guata){
    // Mientras sopla, el hueco del aro queda limpio.
    const k=suave((e0*1.10-c.nace)/.26)*(1-abierta*(c.nace<.26&&c.z<.066&&c.y>-.006?0:1))
    if(k<=.12)continue
    const tiembla=late*.0026*sin(t*21+c.g*7),r=c.r*k*(1+.10*sin(t*3.1+c.g*5))
    aux.set(c.x*(1+.05*sin(t*2.3+c.g))+tiembla,c.y*(.74+.26*k),c.z-.004*abierta).applyMatrix4(l.wrist.matrixWorld)
    espuma.setMatrixAt(n++,m4.compose(aux,q4.setFromAxisAngle(arriba,c.g),esc.set(r,r*.86,r)))
   }
  }
  // Pegotes que se sueltan al frotar y, sobre todo, al aclarar.
  if(q){
   const suelta=(q.frota*7*q.espuma+q.bajo*(1-q.limpio)*62*(toca?1:.2))*(q.p?0:1)
   for(let i=cuantas('copo',suelta,dt);i--;){const l=player.limbs[azar()<.5?0:1];enMano(l,azar(-.03,.03),0,azar(.01,.09),aux);aux.y-=.018;copo(aux,azar(-.06,.06),-azar(0,.25),azar(-.06,.06),azar(.0055,.0125))}
  }
  let islas=0
  for(const c of copos){
   if(c.r<=.0006)continue
   c.t+=dt
   if(!c.baja){
    c.v.y-=G*dt;c.p.addScaledVector(c.v,dt);hacia(o,c.p,local);const h=seno(o,local.x,local.z)[0],y=o.base+(h??labio(o))
    if(c.p.y<y+.002){c.p.y=y+.002;c.baja=true;c.t=0;c.v.set(0,0,0);if(h==null)c.r*=.7}
    else if(c.t>1.2){c.r=0;continue}
   }else{
    hacia(o,c.p,local);const [h,rel]=seno(o,local.x,local.z),P=o.pila?P1:L1
    if(h==null)c.r-=dt*.0016
    else{
     // Va hacia el desagüe dando media vuelta, más deprisa cuanto más corre el agua.
     const dx=-local.x,dz=P.centro-local.z,d=max(.004,hypot(dx,dz)),v=(.03+.24*golpe.z)*(.6+.9*(1-min(1,rel))),gira=.75*(1-min(1,rel))
     local.x+=(dx/d-dz/d*gira)*v*dt;local.z+=(dz/d+dx/d*gira)*v*dt
     local.y=seno(o,local.x,local.z)[0]??labio(o);enLoza(o,local.x,local.y+.002,local.z,c.p)
     if(d<.020)c.r-=dt*.05;else c.r-=dt*(golpe.z>.2?.0008:.0014)
     islas+=c.r
    }
   }
   if(c.r>.0006){const p=c.baja?.42:1,w=c.baja?1.25:1;espuma.setMatrixAt(n++,m4.compose(c.p,q4.identity(),esc.set(c.r*w,c.r*p,c.r*w)))}
  }
  espuma.count=n;espuma.visible=n>0;if(n)espuma.instanceMatrix.needsUpdate=true
  const blanca=comun.espumaA;blanca.value+=(lim(islas*7.5+(q?.45*q.bajo*(1-q.limpio):0))-blanca.value)*min(1,dt*3.2)
  // ---- Sacudir las manos: gotas con la velocidad de los dedos, algunas al espejo
  if(q)player.limbs.forEach((l,i)=>{
   const u=puntas[i];enMano(l,0,0,.10,aux)
   if(u.lista&&dt>0)u.v.subVectors(aux,u.p).multiplyScalar(1/dt)
   u.p.copy(aux);u.lista=true
   if(q.sacude>.2)for(let k=cuantas('dedo'+i,q.sacude*max(0,u.v.length()-.5)*58,dt);k--;)soltar(aux2.copy(u.p).add(aux3.set(azar(-.03,.03),azar(-.01,.01),azar(-.03,.03))),u.v.x*.8+azar(-.35,.35)-frente.x*azar(.2,1.5),u.v.y*.8+azar(-.1,.7),u.v.z*.8+azar(-.35,.35)-frente.z*azar(.2,1.5),azar(.0024,.0056),o)
   // Siempre hay unas cuantas que acaban en el espejo.
   if(o.espejo!=null&&q.sacude>.3)for(let k=cuantas('espejo'+i,9,dt);k--;){
    const T=azar(.20,.30),e=wc.espejos.lista[o.espejo];enLoza(o,-l.s*.10+azar(-.20,.20),e.p.y-o.base-e.h/2+azar(.03,.26),0,aux3)
    soltar(u.p,(aux3.x-u.p.x)/T,(aux3.y-u.p.y)/T+G*T/2,(aux3.z-u.p.z)/T,azar(.0026,.0046),o)
   }
   // Lo que chorrea al sacarlas del agua.
   const gotea=q.p?0:max(q.moja*(1-q.jabon)*(1-q.frota)*(toca?0:1),q.sacude*.4)*(1-q.seca)*(q.t<q.h.frota?1:q.limpio)
   for(let k=cuantas('gotea'+i,13*gotea,dt);k--;){enMano(l,azar(-.03,.03),0,azar(.02,.10),aux2);aux2.y-=.014;soltar(aux2,azar(-.03,.03),0,azar(-.03,.03),azar(.0030,.0050),o)}
  });else for(const u of puntas)u.lista=false
  // ---- Cuentas de agua en la piel y en la loza
  let nc=0
  const mojadas=q?max(q.t<q.h.frota?q.moja*(1-.5*q.espuma):0,q.limpio)*(1-q.seca*suave((q.pasada-.1)/.5)*suave((q.t-q.h.seca-.1)/.3)):0
  if(mojadas>.02)for(const l of player.limbs)enPiel.forEach((c,i)=>{const r=c.r*mojadas*(.8+.2*sin(t*3+i));cuentas.setMatrixAt(nc++,m4.compose(enMano(l,c.x,c.y*.0165,c.z,aux),l.wrist.getWorldQuaternion(q4),esc.set(r,r*.62,r*1.15)))})
  for(const b of borde){
   if(b.t>=b.dura)continue
   b.t+=dt;const r=b.r*(1-suave((b.t-b.dura+4)/4));if(r<.0004)continue
   cuentas.setMatrixAt(nc++,m4.compose(b.p,vertical,esc.set(r*1.25,r*.7,r*1.25)))
  }
  cuentas.count=nc;cuentas.visible=nc>0;if(nc)cuentas.instanceMatrix.needsUpdate=true
  // ---- Las pompas
  soplada.visible=false
  if(q&&q.p>pompa.aire-.14&&q.p<pompa.suelta){
   enMano(D,0,0,.098,aux);enMano(I,0,0,.098,aux2);aux.lerp(aux2,.5)
   const ry=player.root.rotation.y,a=.036,k=q.infla,h=.0035+.0016*sin(t*17)*(1-k)+.170*pow(k,.62)*(1+.018*sin(t*13)),R=(a*a+h*h)/(2*h)
   adelante.set(sin(ry)*.91,.41,cos(ry)*.91)
   soplada.visible=q.sube>.86;soplada.position.copy(aux).addScaledVector(adelante,h-R);soplada.scale.setScalar(R)
   const u=soplada.material.uniforms;u.cortaA.value=1;u.corteA.value.set(adelante.x,adelante.y,adelante.z,aux.dot(adelante));u.ondaA.value=.55*k
   if(soplada.visible&&k>.03)sopla={p:soplada.position.clone(),r:R}
  }else if(sopla&&q&&q.p>=pompa.suelta){
   // Se cierra y echa a volar hacia la luz, apartándose del espejo.
   const b=libres[sigLibre++%2];Object.assign(b,{t:0,dura:azar(3.6,4.8),r:sopla.r,o});b.p.copy(sopla.p).addScaledVector(adelante,.012);b.v.copy(adelante).multiplyScalar(.34);b.lado=(o.lado||1)*(sigLibre%2?1:-.35);sopla=null
  }else if(!q||!q.p)sopla=null
  for(const b of libres){
   b.m.visible=b.t<b.dura
   if(!b.m.visible)continue
   b.t+=dt
   hacia(b.o,b.p,local);const pegada=max(0,b.r+.05-local.z)
   aux.copy(largo).multiplyScalar(b.lado*(.07+.05*sin(b.t*1.7))).addScaledVector(frente,.03+.05*sin(b.t*1.3+1)+pegada*3);aux.y=.085+.045*sin(b.t*2.1)
   b.v.lerp(aux,1-exp(-dt*2.4));b.p.addScaledVector(b.v,dt)
   b.m.position.copy(b.p);b.m.scale.setScalar(b.r);b.m.material.uniforms.ondaA.value=.22+.95*exp(-b.t*2.6)
   if(b.t>=b.dura){b.m.visible=false;reventar(b.p,b.r,b.o);oir('plop',{x:b.p.x,z:b.p.z})}
  }
  if(q)for(let i=cuantas('menuda',q.frota*q.espuma*1.7+q.sopla*2.2,dt);i--;){
   const l=player.limbs[azar()<.5?0:1],b=pocas[sigPoca++%10];enMano(l,azar(-.02,.02),0,azar(.04,.09),b.p);b.p.y+=.03
   b.t=0;b.dura=azar(1.1,2.4);b.r=azar(.0055,.0135);b.v.set(azar(-.06,.06),azar(.10,.20),azar(-.06,.06));b.g=azar(0,tau);b.o=o
  }
  let np=0
  for(const b of pocas){
   if(b.t>=b.dura)continue
   b.t+=dt;b.p.addScaledVector(b.v,dt);b.p.x+=.05*sin(b.t*4+b.g)*dt;b.p.z+=.05*cos(b.t*3.4+b.g)*dt
   if(b.t>=b.dura){for(let i=0;i<3;i++)soltar(b.p,azar(-.2,.2),azar(0,.3),azar(-.2,.2),.0013,b.o);continue}
   const r=b.r*suave(b.t/.16);menudas.setMatrixAt(np++,m4.compose(b.p,vertical,esc.set(r,r*(1+.08*sin(b.t*14)),r)))
  }
  menudas.count=np;menudas.visible=np>0;if(np)menudas.instanceMatrix.needsUpdate=true
  // ---- Las gotas del espejo resbalan a trompicones
  const suyo=wc.espejos.lista[dueño]===wc.espejos.actual()
  vidrio.forEach((g,i)=>{
   const u=wc.espejos.gotas[i]
   if(g.r<=0){u.z=0;return}
   g.t-=dt;g.para-=dt
   if(g.para<0){g.v=g.v>0?0:azar(.05,.20)*g.r/.008;g.para=g.v>0?azar(.12,.45):azar(.5,3.2)}
   g.y-=g.v*dt;if(g.v>0)g.r-=dt*.0006;if(g.t<0)g.r-=dt*.0016
   g.alto+=(g.y-g.alto)*min(1,dt*.35)
   if(g.y<g.r*.6||g.r<.0012)g.r=0
   u.set(g.x,g.y,suyo?g.r:0,g.alto+g.r*.6)
  })
  gotear(dt,camara)
  estado.caudal=chorro.visible?flujo||.4:0;estado.loza=corre&&!toca?1:0;estado.traga=nivel.value*(abierto?.5:1);estado.x=boca.x;estado.z=boca.z
  // En reposo no queda nada que mover.
  if(!q&&!chorro.visible&&nivel.value<=0&&!n&&!nc&&!np&&!libres.some(b=>b.m.visible)&&!vidrio.some(g=>g.r>0)&&giro<=0&&vuelco<=0&&reciente.prisa<=0){soltarPiezas();o=null}
  return estado
 }
 // ---- Goteo de los grifos que pierden, solo cerca
 function gotear(dt,camara){
  for(const g of goteos){
   const suyo=g.o&&g.o===o&&(chorro.visible||previo)
   g.activa=!!g.o&&!!camara&&!suyo&&(camara.position.x-g.p.x)**2+(camara.position.z-g.p.z)**2<64
   if(g===reciente&&g.prisa<=0)g.activa=false
   if(!g.activa){g.gorda=0;if(g===reciente)g.prisa=max(0,g.prisa-dt*.1);continue}
   g.espera-=dt;g.gorda=suave(1-g.espera/.7)
   if(g.espera<=0){
    const d=soltar(aux.copy(g.p).add(aux2.set(0,-.008,0)),0,-.08,0,.0048,g.o);d.suena=1
    if(g===reciente){g.prisa=max(0,g.prisa-.19);g.espera=mezcla(1.5,.24,g.prisa)}else g.espera=g.ritmo*azar(.85,1.2)
    g.gorda=0
   }
  }
  mover(dt,fondo,cae,pinta=>{for(const g of goteos)if(g.activa&&g.gorda>.03){const r=.0046*g.gorda;pinta(g.p.x,g.p.y-.001-r*.7,g.p.z,r)}})
 }
 function pausado(dt,t,camara){
  gotear(dt,camara);raiz.visible=goteos.some(g=>g.activa)
  estado.caudal=estado.loza=estado.traga=0;return estado
 }
 return {avanzar,estado,raiz}
}
