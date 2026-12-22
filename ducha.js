import * as T from 'three'
import {G,lim,suave,mezcla,arriba,agua,corriente,crearGotas,caida,dado} from './agua.js'
import {blanda,pelicula} from './espuma.js'
import {ducha as D} from './griferia.js'
import {cancion,vuelo} from './remojo.js'
import {colores} from './melodia.js'
import {superficie} from './anahi.js'

// Lo que pasa en una ducha: los hilos de la alcachofa que rompen en la cabeza y
// los hombros, el agua que chorrea del cuerpo, el plato, el vaho, el champú y las
// pompas que suelta la canción. El cuerpo lleva el mismo reloj (remojo.js).
const {sin,cos,sqrt,min,max,abs,hypot,exp,PI,atan2}=Math,tau=2*PI
const V=()=>new T.Vector3()
const PLATO=.0405,SUMIDERO=.46
// De los ejes de la cabina al mundo y al revés.
const enCabina=(o,x,y,z,v)=>v.set(o.pared.x+x*cos(o.a)-z*sin(o.a),o.base+y,o.pared.z+z*cos(o.a)+x*sin(o.a))
const hacia=(o,p,v)=>{const dx=p.x-o.pared.x,dz=p.z-o.pared.z,s=sin(o.a),c=cos(o.a);return v.set(dx*c+dz*s,p.y-o.base,dz*c-dx*s)}

// Todos los hilos son una sola malla. Cada uno trae de dónde sale, a qué
// velocidad y qué tramo de su caída se ve; el resto lo pone la gravedad.
function haz(N){
 const filas=26,caras=5,pos=[],ind=[]
 for(let i=0;i<=filas;i++)for(let j=0;j<=caras;j++)pos.push(j/caras*tau,i/filas,0)
 for(let i=0;i<filas;i++)for(let j=0;j<caras;j++){const k=i*(caras+1)+j;ind.push(k,k+1,k+caras+2,k,k+caras+2,k+caras+1)}
 const g=new T.InstancedBufferGeometry();g.instanceCount=N
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1),3));g.setIndex(ind)
 for(const [k,n] of [['saleI',3],['velI',3],['tramoI',4]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(N*n),n).setUsage(T.DynamicDrawUsage))
 return g
}
const verHaz=v=>('attribute vec3 saleI,velI;attribute vec4 tramoI;\n'+v).replace('#include <beginnormal_vertex>',`
  float s=mix(tramoI.x,tramoI.y,position.y),sale=tiempo-s+tramoI.z*7.;
  vec3 vv=velI-vec3(0.,${G.toFixed(1)}*s,0.);float rv=max(.05,length(vv));
  vec3 baja=vv/rv,u1=normalize(cross(baja,vec3(.31,.12,.94))),u2=cross(baja,u1),lado=cos(position.x)*u1+sin(position.x)*u2;
  float radio=abs(tramoI.w)*min(1.35,sqrt(length(velI)/rv));
  // Lo que cuelga del cuerpo nace redondo; lo que ya viene cortado, en punta.
  radio*=mix(sqrt(clamp((s-tramoI.x)/.014,0.,1.)),1.,step(tramoI.w,0.)*step(tramoI.x,.0001))*sqrt(clamp((tramoI.y-s)/.010,0.,1.));
  // Cuanto más cae, más se rompe en gotas alargadas.
  float rota=smoothstep(.02,.17,s)*step(0.,tramoI.w)+1.02*smoothstep(.0,.10,s)*step(tramoI.w,0.);
  radio*=1.-.96*rota*smoothstep(-.30,.45,sin(sale*(57.+9.*tramoI.z))*sin(sale*21.+tramoI.z*31.));
  radio*=1.+.22*sin(sale*131.+tramoI.z*17.);
  vec3 objectNormal=normalize(lado);`)
 .replace('#include <begin_vertex>',`
  vec3 transformed=saleI+velI*s-vec3(0.,${(G/2).toFixed(2)}*s*s,0.)+lado*radio;
  vCaeP=vec2(s,tramoI.z);`)

// El plato: anillos de cada gota, el agua que corre al sumidero y la espuma.
const verPlato=`
    vec2 m=vAguaP.xz*platoA.xy,ce=m-platoA.zw,gp=m-golpeA.xy;
    float q=length(ce),fz=golpeA.z,ad=atan(ce.y,ce.x);vec2 h=ce/max(q,.001);
    float f1=fract(tiempo*.55),f2=fract(tiempo*.55+.5),pf=abs(f1*2.-1.);
    vec4 t1=mix(texture2D(granoVidrio,m*.40+h*f1*.062),texture2D(granoVidrio,m*.40+.31+h*f2*.062),pf);
    vec4 t2=mix(texture2D(granoVidrio,m*.92+.37+h*f1*.095),texture2D(granoVidrio,m*.92+.68+h*f2*.095),pf);
    float grumo=.55*t1.r+.45*t2.g,cerca=fz*(.30+.90*smoothstep(.46,.08,length(gp)));
    vec2 tu=vec2(0.);float salta=0.;
    for(int i=0;i<3;i++){
     float fi=float(i);vec2 g=m*(13.+4.5*fi)+fi*3.71,id=floor(g),u=fract(g)-.5;
     vec3 az=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)))+fi*17.)*43758.5453);
     float ph=fract(tiempo*(1.7+1.5*az.x)+az.y);u-=(az.yz-.5)*.42;
     float d=length(u),w=exp(-pow((d-.40*ph)/.055,2.))*(1.-ph)*step(az.z,cerca);
     tu+=u/max(d,.01)*w*sign(.40*ph-d);salta+=w*(1.-ph);
    }
    float onda=(sin(q*118.+tiempo*17.+8.*grumo)*.6+sin(q*64.+tiempo*11.-ad*2.)*.5)*fz;
    float remo=sin(ad*3.+15.*log(q+.006)+tiempo*12.)*exp(-q/.070)*nivelA;
    float moja=smoothstep(0.,.12,nivelA*1.35-length(gp)*.95+.30*(grumo-.5));
    vec2 tuerce=tu*1.05+h*onda*.10+vec2(-h.y,h.x)*remo*.55+(vec2(t2.b,t1.g)-.5)*(.10+.30*fz);
    n=normalize(n+(viewMatrix*vec4(tuerce.x,0.,tuerce.y,0.)).xyz);
    float isla=smoothstep(.74-.44*espumaA,.84-.34*espumaA,.6*t1.b+.4*t2.r+.20*smoothstep(.50,.10,q)-.10)*smoothstep(0.,.05,espumaA);
    espuma=max(isla,.55*salta+.30*smoothstep(.55,1.,remo));
    fino=moja*(.40+.26*fz);cubre=moja*(.50+.45*isla);`

// Bocanadas de vaho: manchas blandas que suben y se deshacen.
function crearVaho(scene,N){
 const g=new T.PlaneGeometry(1,1),tono=new T.InstancedBufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('nubeI',tono)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{granoVidrio:scene.userData.granoJulio,tardeVidrio:scene.userData.tardeJulio,origenA:{value:V()},salaA:{value:V()},ellaA:{value:V()}},
  vertexShader:`attribute vec3 nubeI;varying vec2 vU,vN,vS,vD;uniform vec3 origenA,salaA,ellaA;
   void main(){vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.);float k=instanceMatrix[0][0],a=nubeI.y;
    c.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*k;vU=uv;vN=nubeI.xz;
    // Dónde cae este punto dentro de la cabina, para no cortarse contra el azulejo ni contra ella.
    vec2 m=(inverse(viewMatrix)*c).xz,d=m-origenA.xz;vD=m-ellaA.xz;vS=vec2(salaA.z-abs(d.x*salaA.x+d.y*salaA.y),d.y*salaA.x-d.x*salaA.y);gl_Position=projectionMatrix*c;}`,
  fragmentShader:`uniform sampler2D granoVidrio;uniform float tardeVidrio;varying vec2 vU,vN,vS,vD;
   void main(){float d=length(vU-.5)*2.,n=.6*texture2D(granoVidrio,vU*.028+vN.y).r+.4*texture2D(granoVidrio,vU*.071+vN.y*1.7).g;
    float a=smoothstep(1.,.05,d+.85*(n-.5))*vN.x*smoothstep(.04,.24,vS.x)*smoothstep(0.,.16,vS.y)*smoothstep(.27,.50,length(vD));
    gl_FragColor=linearToOutputTexel(vec4(mix(vec3(.97,.985,1.),vec3(1.,.90,.80),tardeVidrio),a));}`})
 const o=new T.InstancedMesh(g,m,N);o.frustumCulled=false;o.count=0;o.renderOrder=8;o.userData.tono=tono;return o
}

// Donde rompe un hilo se abre una corona de siete puntas.
function corona(){
 const base=new T.IcosahedronGeometry(1,0).attributes.position,pos=[],nor=[],q=new T.Quaternion(),p=V(),n=V(),d=V()
 for(let i=0;i<7;i++){
  const g=i/7*tau+.5*sin(i*5),r=.55+.35*((i*3)%7)/7,alto=.45+.55*((i*5)%7)/7
  q.setFromUnitVectors(arriba,d.set(sin(g)*.8,1,cos(g)*.8).normalize())
  for(let k=0;k<base.count;k++){
   p.fromBufferAttribute(base,k);n.set(p.x/.15,p.y/(alto*.55),p.z/.15).normalize().applyQuaternion(q)
   p.set(p.x*.15,p.y*alto*.55,p.z*.15).applyQuaternion(q);pos.push(p.x+sin(g)*r,p.y+alto*.45,p.z+cos(g)*r);nor.push(n.x,n.y,n.z)
  }
 }
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(pos,3));f.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return f
}

export function crearDucha(scene,wc,player,piso){
 const raiz=new T.Group();raiz.name='Agua de las duchas';raiz.visible=false;scene.add(raiz)
 const comun={...corriente(),platoA:{value:new T.Vector4()},espumaA:{value:0}}
 const azarA=dado(6151)
 // ---- Los hilos: tres coronas de agujeros y doce hebras que chorrean del cuerpo
 const agujeros=[[5,.009],[11,.0195],[17,.0305]].flatMap(([n,r],k)=>Array.from({length:n},(_,i)=>({r,g:i/n*tau+k*.4})))
 const CHORROS=agujeros.length
 const [ropaS,torsoS,cabezaS]=[player.limbs[0].thigh.parent,player.limbs[0].arm.parent,player.head]
 const chorreos=[
  ...[-1,1].map(s=>({n:cabezaS,p:[s*.262,-.165,.060]})),{n:cabezaS,p:[.012,-.258,.150]},{n:cabezaS,p:[.02,.150,-.400]},
  ...player.limbs.flatMap(l=>[{n:l.fore,p:[0,0,-.045]},{n:l.wrist,p:[0,-.02,.085]}]),
  ...[-1,1].flatMap(s=>[{n:ropaS,p:[s*.105,-.165,.085]},{n:ropaS,p:[s*.125,-.165,-.085]}])
 ].map((h,i)=>({...h,s0:0,s1:0,sale:false,ritmo:1.3+(i*.37)%1.1,fase:i*2.3,v:V(),grueso:.0024+.0011*((i*7)%5)/4}))
 const N=CHORROS+chorreos.length,geo=haz(N),{saleI,velI,tramoI}=geo.attributes
 const hilos=new T.Mesh(geo,agua(scene,'rocio',{uni:comun,loza:true,vertice:verHaz,extra:'varying vec2 vCaeP;\n',claro:`
    float veta=sin((tiempo-vCaeP.x)*83.+vCaeP.y*40.);
    espuma=.42+.40*smoothstep(.1,1.,veta);hueco=-.12;`}))
 hilos.frustumCulled=false;hilos.renderOrder=5;raiz.add(hilos)
 const J=agujeros.map((h,i)=>({...h,s0:0,s1:0,tarda:azarA(0,.20),vel:azarA(.965,1.035),fase:azarA(),grueso:azarA(.0015,.0022),da:-1,p:V(),nor:V(),i}))
 // ---- Gotas, aros en el plato y manchas en el suelo de fuera
 const perla=agua(scene,'gota',{uni:comun,loza:true,claro:'hueco=-.10;'})
 const {bola,azar,soltar,aro,mancha,cuantas,mover,saldar}=crearGotas(raiz,{material:perla,A:26,M:54,N:340,semilla:8837,filo:.84})
 const plato=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),agua(scene,'plato',{uni:comun,loza:true,extra:'uniform vec4 platoA;uniform float espumaA;\n',claro:verPlato}))
 plato.renderOrder=1;plato.frustumCulled=false;plato.material.polygonOffset=true;plato.material.polygonOffsetFactor=plato.material.polygonOffsetUnits=-1;raiz.add(plato)
 const instancias=(g,m,n,orden,color)=>{
  const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;o.renderOrder=orden;raiz.add(o)
  if(color){const c=new T.Color();for(let i=0;i<n;i++)o.setColorAt(i,color(i,c))}
  return o
 }
 const coronas=instancias(corona(),agua(scene,'corona',{uni:comun,loza:true,claro:'espuma=.55;'}),CHORROS,5)
 // ---- El champú: un casquete sobre el pelo, un tupé de nata y pegotes sueltos
 const dadoE=dado(5077),COPOS=172,TUPE=46,HOMBROS=22,SUELTOS=96
 const casco={y:.019,z:-.029,a:.300,b:.316,c:.312}
 const nata=Array.from({length:COPOS},(_,i)=>{
  // De la frente a la nuca, sin tapar la cara: por delante empieza más arriba.
  const g=i*2.39996+dadoE(-.22,.22),v=(i+.5)/COPOS,az=atan2(sin(g),cos(g)),frente=max(0,cos(az)),baja=mezcla(-.02,.47,suave(frente*1.6))+dadoE(-.07,.07),phi=baja+(PI/2-baja)*(1-sqrt(1-v))**.92
  const orilla=1-lim((phi-baja)/.28)
  const n=V().set(sin(az)*cos(phi),sin(phi),cos(az)*cos(phi)),mano=hypot(abs(az)-1.3,(phi-.40)*1.2)
  return {n,p:V().set(casco.a*n.x,casco.y+casco.b*n.y,casco.z+casco.c*n.z),r:mezcla(.028,.055,dadoE()**1.2)*(1-.52*orilla*dadoE(.5,1)),nace:min(.74,.05+.36*mano+dadoE(0,.12)),cae:mezcla(.05,.72,1-phi/(PI/2))+dadoE(0,.14),g:dadoE(0,tau)}
 })
 const tupe=Array.from({length:TUPE},(_,i)=>{
  const k=i/(TUPE-1),g=k*2.75*tau+.5,R=.118*(1-k)**.72+.003
  return {x:R*sin(g),y:.004+.222*k**.94,z:R*cos(g)+.030*k*k,r:.052*(1-.66*k)*dadoE(.94,1.06),nace:.42+.34*k,cae:.02+.30*(1-k),g}
 })
 const hombros=Array.from({length:HOMBROS},(_,i)=>{const s=i%2?1:-1,b=i%4>1;return {n:b?player.limbs[s>0?1:0].arm:torsoS,p:b?[s*.045+dadoE(-.02,.02),-.02-.09*dadoE(),dadoE(-.035,.055)]:[s*dadoE(.07,.15),dadoE(.33,.37),dadoE(-.04,.07)],r:dadoE(.013,.027),nace:.40+dadoE(0,.5),g:dadoE(0,tau)}})
 const espuma=instancias(bola,blanda(scene),COPOS+TUPE+HOMBROS+SUELTOS,2,(i,c)=>c.setScalar(dadoE(.45,1)))
 const pegotes=Array.from({length:SUELTOS},()=>({r:0,modo:'',p:V(),v:V(),az:0,y:0,t:0}));let sigPegote=0
 const punta=V(),puntaV=V();let conPunta=false
 // ---- Cuentas de agua: en la piel y en el azulejo
 const PARED=46,cuentas=instancias(bola,perla,PARED+40,4)
 const enPiel=[
  ...[[-.150,-.055],[.128,-.090],[-.085,-.140],[.168,-.020],[.052,-.165],[-.182,-.005],[.020,-.075]].map(([x,y])=>({n:cabezaS,p:[x,y,superficie(x,y)+.001],a:atan2(x,.24),r:dadoE(.0042,.0068)})),
  ...player.limbs.flatMap(l=>Array.from({length:9},(_,i)=>{const g=dadoE(-1.4,1.4),f=i%3;return {n:f?l.fore:l.arm,p:[(f?.044:.050)*sin(g),-.03-dadoE(0,.10),(f?.044:.050)*cos(g)],a:g,r:dadoE(.0032,.0058)}}))
 ]
 const azulejo=Array.from({length:PARED},()=>({r:0,x:0,y:0,z:0,giro:0,v:0,para:0,t:0}));let sigPared=0
 // ---- Vaho y pompas
 const vaho=crearVaho(scene,16);raiz.add(vaho)
 const nubes=Array.from({length:16},()=>({t:9,dura:1,p:V(),v:V(),r:0,g:0,n:0}));let sigNube=0
 const peli=pelicula(scene,comun);peli.uniforms.ondaA.value=.30
 const POMPAS=22,burbujas=instancias(new T.SphereGeometry(1,28,20),peli,POMPAS,7,(i,c)=>c.setRGB(1,1,1))
 const pompas=Array.from({length:POMPAS},()=>({t:9,dura:0,r:0,p:V(),v:V(),g:0,c:new T.Color(1,1,1),nota:false}));let sigPompa=0

 const m4=new T.Matrix4(),m5=new T.Matrix4(),q4=new T.Quaternion(),q5=new T.Quaternion(),esc=V(),aux=V(),aux2=V(),aux3=V(),local=V(),eje=V(),largo=V(),fuera=V(),cruz=V(),sal=V(),derecho=new T.Quaternion(),fx=new T.Vector3(1,0,0),tono=new T.Color()
 // El cuerpo que corta el agua, en elipsoides sujetos a sus articulaciones.
 const [diestra,zurda]=player.limbs
 const formas=[
  {n:cabezaS,c:[0,casco.y,casco.z],r:[casco.a,casco.b,casco.c],de:'pelo'},{n:cabezaS,c:[0,.262,-.300],r:[.150,.145,.150],de:'pelo'},
  {n:torsoS,c:[0,.190,0],r:[.185,.200,.130],de:'cuerpo'},{n:ropaS,c:[0,-.03,0],r:[.165,.150,.130],de:'cuerpo'},
  ...[diestra,zurda].flatMap(l=>[{n:l.arm,c:[0,-.09,0],r:[.068,.130,.068],de:'brazo'},{n:l.fore,c:[0,-.08,0],r:[.050,.105,.050],de:'brazo'},{n:l.wrist,c:[0,-.004,.052],r:[.048,.026,.066],de:'mano'}])
 ].map(f=>({...f,m:new T.Matrix4()}))
 function dentro(p){
  for(let i=0;i<formas.length;i++){
   const f=formas[i],e=f.m.elements,x=(e[0]*p.x+e[4]*p.y+e[8]*p.z+e[12]-f.c[0])/f.r[0]
   if(x>1||x<-1)continue
   const y=(e[1]*p.x+e[5]*p.y+e[9]*p.z+e[13]-f.c[1])/f.r[1];if(y>1||y<-1)continue
   const z=(e[2]*p.x+e[6]*p.y+e[10]*p.z+e[14]-f.c[2])/f.r[2]
   if(x*x+y*y+z*z<1){sal.set(x/f.r[0],y/f.r[1],z/f.r[2]);return i}
  }
  return -1
 }
 const en=(n,p,v)=>v.set(p[0],p[1],p[2]).applyMatrix4(n.matrixWorld)

 function alAzulejo(x,y,z,giro,r){Object.assign(azulejo[sigPared++%PARED],{r:r*azar(1.1,1.8),x,y,z,giro,v:0,para:azar(.1,1.2),t:azar(6,13)})}
 function fondo(g){
  const o=g.o;hacia(o,g.p,local);const {x,y,z}=local,w=o.ancho/2-.0435
  if(y<2.3&&y>.05){
   if(z<.003+g.r&&abs(x)<w){alAzulejo(x,y,0,0,g.r);g.vida=0;return [-9,'']}
   if(abs(x)>w-g.r&&z>0&&z<o.fondo-.12){alAzulejo(x>0?w:-w,y,z,x>0?-1:1,g.r);g.vida=0;return [-9,'']}
  }
  if(abs(x)<w&&z>0&&z<o.plato)return [o.base+PLATO,'plato']
  return [piso(g.p.x,g.p.z)+.006,'suelo']
 }
 function cae(g,y,donde){
  if(donde==='plato'){
   if(azar()<.45)aro(g.p.x,y+.002,g.p.z,min(.034,g.r*azar(5,8)),.42,azar(.22,.36))
   if(g.r>.0030&&azar()<.35){const a=azar(0,tau);soltar(aux.set(g.p.x,y+.004,g.p.z),cos(a)*.22,azar(.25,.7),sin(a)*.22,g.r*.5,g.o)}
  }else if(donde==='suelo'&&g.r>.0026)mancha(g.p.x,y-.003,g.p.z,g.r*azar(2,3.4))
 }
 function pegote(modo,r){const c=pegotes[sigPegote++%SUELTOS];c.modo=modo;c.r=r;c.t=0;return c}
 function pompa(p,vx,vy,vz,r,dura,color){
  const b=pompas[sigPompa++%POMPAS];b.p.copy(p);b.v.set(vx,vy,vz);b.r=r;b.t=0;b.dura=dura;b.g=azar(0,tau);b.nota=!!color
  if(color)b.c.set(color).lerp(tono.setRGB(1,1,1),.30);else b.c.setRGB(1,1,1)
  return b
 }

 const estado={caudal:0,cuerpo:0,plato:0,resto:0,x:0,z:0}
 let oir=()=>{},o=null,previo=null,abierto=false,desde=0,reloj=0,azul=0,rojo=0,empapa=0,resto=0,conPastilla=false,mojada=0,seca=9,notaAntes=-1
 const posJ=V(),quatJ=new T.Quaternion()
 function dejarPiezas(){if(o){wc.abrir(o,0,0);if(conPastilla){wc.colocar(o.jabon,null);conPastilla=false}}}

 function avanzar(dt,t,{remojo:q=null,oir:escucha}={}){
  if(escucha)oir=escucha
  reloj+=dt;comun.tiempo.value=t%600
  if(q&&q!==previo){
   if(o&&o!==q.o){dejarPiezas();for(const j of J)j.s0=j.s1=0;for(const h of chorreos)h.s0=h.s1=0;for(const c of pegotes)c.r=0;for(const g of azulejo)g.r=0;comun.nivelA.value=comun.espumaA.value=0;abierto=false}
   o=q.o;saldar();conPunta=false;notaAntes=-1
   largo.set(cos(o.a),0,sin(o.a));fuera.set(-sin(o.a),0,cos(o.a))
   const w=o.ancho-.087;comun.platoA.value.set(w,o.plato,0,SUMIDERO-o.plato/2)
   vaho.material.uniforms.origenA.value.set(o.pared.x,0,o.pared.z);vaho.material.uniforms.salaA.value.set(cos(o.a),sin(o.a),o.ancho/2-.04)
   enCabina(o,0,PLATO,o.plato/2,plato.position);plato.rotation.y=-o.a;plato.scale.set(w,1,o.plato)
   enCabina(o,D.salida.x,D.salida.y,D.salida.z,sal);eje.copy(fuera).multiplyScalar(D.eje.z);eje.y=D.eje.y;cruz.crossVectors(eje,largo)
   J.forEach(j=>{
    aux.copy(largo).multiplyScalar(cos(j.g)).addScaledVector(cruz,sin(j.g))
    j.sale=aux2.copy(sal).addScaledVector(aux,j.r).clone();j.v=aux3.copy(eje).addScaledVector(aux,.17*j.r/.03).normalize().multiplyScalar(D.vel*j.vel).clone()
    j.fin=caida(j.sale.y-o.base-PLATO,-j.v.y)
   })
  }
  if(previo&&!q)resto=previo.espuma
  previo=q
  if(!o){raiz.visible=false;estado.caudal=estado.cuerpo=estado.plato=estado.resto=0;return estado}
  raiz.visible=true
  // ---- Los pomos
  if(q){azul=q.azul;rojo=q.rojo}else{azul=max(0,azul-dt*4);rojo=max(0,rojo-dt*4)}
  wc.abrir(o,azul,rojo)
  const abre=q?q.caudal>.5:azul>.45
  if(abre&&!abierto){abierto=true;desde=reloj;for(const j of J)j.s0=j.s1=0}
  if(!abre&&abierto){abierto=false;desde=reloj}
  // Las matrices del cuerpo hacen falta mientras algo cae, chorrea o se seca encima.
  const conCuerpo=!!q||mojada>.01||resto>.01||abierto
  if(conCuerpo){player.root.updateMatrixWorld(true);for(const f of formas)f.m.copy(f.n.matrixWorld).invert()}
  // ---- Dónde rompe cada hilo
  let vivos=0,cuerpo=0,suelo=0
  for(const j of J){
   const u=reloj-desde
   if(abierto){if(u<j.tarda){j.s1=j.s0=0;continue}j.s1+=dt}
   else{if(u<j.tarda*.5)j.s1+=dt;else{j.s0+=dt;j.s1+=dt}}
   let meta=j.fin;j.da=-1
   if(conCuerpo)for(let s=.045;s<j.fin&&s<=j.s1+.02;s+=.0105){
    aux.copy(j.sale).addScaledVector(j.v,s);aux.y-=G/2*s*s
    const k=dentro(aux);if(k<0)continue
    j.da=k;meta=s-.004;j.p.copy(aux);j.nor.copy(sal)
    // La normal del elipsoide vuelve al mundo con el giro del hueso.
    q4.setFromRotationMatrix(m4.extractRotation(formas[k].n.matrixWorld));j.nor.applyQuaternion(q4).normalize();break
   }
   j.llega=j.s1>=meta;if(j.s1>meta)j.s1=meta
   if(j.s0>=j.s1){if(!abierto)j.s0=j.s1=0;if(j.s1<=0)continue}
   vivos++;if(j.llega&&(abierto||j.s0<j.s1))j.da>=0?cuerpo++:suelo++
  }
  J.forEach((j,i)=>{
   saleI.setXYZ(i,j.sale?.x||0,j.sale?.y||0,j.sale?.z||0);velI.setXYZ(i,j.v?.x||0,j.v?.y||0,j.v?.z||0)
   tramoI.setXYZW(i,j.s0,max(j.s0,j.s1),j.fase,j.s1>j.s0?j.grueso:0)
  })
  const fCuerpo=cuerpo/CHORROS,fSuelo=suelo/CHORROS
  // ---- Salpicar: cada hilo abre su corona y salta hacia fuera de donde da
  let nk=0
  for(const j of J)if(j.llega&&j.s1>j.s0){
   const f=t*8.6+j.fase*7,u=f%1,cae=j.da<0,r=(cae?.013:.009)+.016*u
   if(cae){aux.copy(j.sale).addScaledVector(j.v,j.fin);aux.y=o.base+PLATO+.001;q4.identity()}else{aux.copy(j.p);q4.setFromUnitVectors(arriba,j.nor)}
   coronas.setMatrixAt(nk++,m4.compose(aux,q4.multiply(q5.setFromAxisAngle(arriba,Math.floor(f)*2.4)),esc.set(r,(cae?.026:.034)*sin(PI*min(1,u*1.12+.06)),r)))
  }
  coronas.count=nk;coronas.visible=nk>0;if(nk)coronas.instanceMatrix.needsUpdate=true
  if(cuerpo||suelo){
   const tocan=J.filter(j=>j.llega&&j.s1>j.s0)
   for(let i=cuantas('cuerpo',250*fCuerpo,dt);i--;){
    const j=tocan[Math.floor(azar()*tocan.length*.999)];if(!j||j.da<0)continue
    const v=azar(.35,1.35),a=azar(0,tau);soltar(j.p,j.nor.x*v+cos(a)*.42,abs(j.nor.y)*v*.72+azar(.05,.75),j.nor.z*v+sin(a)*.42,azar(.0020,.0050),o)
   }
   for(let i=cuantas('plato',150*fSuelo,dt);i--;){
    const j=tocan[Math.floor(azar()*tocan.length*.999)];if(!j||j.da>=0)continue
    aux.copy(j.sale).addScaledVector(j.v,j.fin);aux.y=o.base+PLATO+.004;aux.x+=azar(-.03,.03);aux.z+=azar(-.03,.03)
    const a=azar(0,tau),v=azar(.15,.60);soltar(aux,cos(a)*v,azar(.45,1.35),sin(a)*v,azar(.0020,.0044),o);if(azar()<.4)aro(aux.x,aux.y,aux.z,azar(.016,.034),.46,azar(.20,.34))
   }
  }
  // ---- El cuerpo se empapa y chorrea
  empapa+=((fCuerpo>.12?1:0)-empapa)*(1-exp(-dt*(fCuerpo>.12?4:.55)))
  mojada=fCuerpo>.12?1:max(0,mojada-dt/5.5);seca=fCuerpo>.12?0:seca+dt
  const escurre=empapa*exp(-seca*.85)
  chorreos.forEach((h,i)=>{
   const k=CHORROS+i
   if(conCuerpo)en(h.n,h.p,aux2)
   const quiere=conCuerpo&&escurre>.10&&sin(t*h.ritmo*1.7+h.fase)>1-2*min(1,escurre*.52)
   if(quiere&&!h.sale)h.s0=h.s1=0
   h.sale=quiere
   if(quiere){h.v.lerp(aux3.set(0,-.42,0),min(1,dt*12));saleI.setXYZ(k,aux2.x,aux2.y,aux2.z);velI.setXYZ(k,h.v.x,h.v.y,h.v.z);h.y=aux2.y;h.x=aux2.x;h.z=aux2.z}
   const fin=caida((h.y||0)-o.base-PLATO,.42);h.s1=min(fin,h.s1+dt);if(!quiere)h.s0+=dt
   const hay=h.s1>h.s0+.004;tramoI.setXYZW(k,h.s0,max(h.s0,h.s1),.13*i+.05,hay?-h.grueso*(.45+.55*escurre):0)
   if(hay&&h.s1>=fin-1e-6)for(let n=cuantas('hebra'+i,7,dt);n--;){const a=azar(0,tau);soltar(aux.set(h.x,o.base+PLATO+.004,h.z),cos(a)*.22,azar(.25,.8),sin(a)*.22,azar(.0014,.0026),o);aro(aux.x,aux.y,aux.z,azar(.014,.030),.44,.28)}
  })
  for(const a of [saleI,velI,tramoI])a.needsUpdate=true
  hilos.visible=vivos>0||chorreos.some(h=>h.s1>h.s0)
  if(conCuerpo)for(let i=cuantas('gotea',26*escurre,dt);i--;){const h=chorreos[Math.floor(azar(0,chorreos.length-.001))];en(h.n,h.p,aux);soltar(aux,azar(-.06,.06),-azar(0,.3),azar(-.06,.06),azar(.0026,.0046),o)}
  // ---- El plato
  const nivel=comun.nivelA,golpe=comun.golpeA.value,cayendo=fCuerpo+fSuelo
  nivel.value=cayendo>.05?min(1,nivel.value+dt*1.15):max(0,nivel.value-dt*(nivel.value>.45?.30:.12))
  if(q){golpe.x=0;golpe.y=mezcla(golpe.y,(fSuelo>.4?.56:q.z)-o.plato/2,1-exp(-dt*4))}
  golpe.z=mezcla(golpe.z,cayendo>.05?mezcla(.62,1,fSuelo):.25*escurre,1-exp(-dt*(cayendo>.05?9:3)));plato.visible=nivel.value>.01
  // ---- La pastilla: en la rejilla, en una mano o por el aire
  const lleva=q?q.pastilla:0
  if(lleva){
   const mano=lleva===1?zurda:diestra,sola=q.vuelo>=1
   if(sola){vuelo(q,aux).applyMatrix4(player.root.matrixWorld);q4.setFromAxisAngle(aux2.set(.4,.2,.9).normalize(),q.vuelo<3?q.vuelo*7.5:22.5)}
   else{
    // En el puño asoma por arriba, como un micrófono; en la palma va plana.
    const puño=q.canta>.4||q.t>q.h.vuelve&&q.t<q.h.deja-.1
    m4.copy(mano.wrist.matrixWorld).multiply(puño?m5.makeRotationZ(PI/2).setPosition(.058,.056,.048):m5.makeRotationX(-.18).setPosition(0,-.026,.062));m4.decompose(aux,q4,esc)
   }
   const pega=conPastilla?1-exp(-dt*(sola?90:42)):1
   posJ.lerp(aux,pega);quatJ.slerp(q4,pega);conPastilla=true
   m4.copy(o.jabon.bloque.matrixWorld).invert().multiply(m5.compose(posJ,quatJ,esc.set(1,1,1)));wc.colocar(o.jabon,m4)
  }else if(conPastilla){wc.colocar(o.jabon,null);conPastilla=false}
  // ---- El champú
  resto=q?0:max(0,resto-dt/3.4)
  const E=q?q.espuma:resto,L=q?q.limpio:0,late=q?q.frota:0
  let n=0
  const pinta=(p,r,alto=.88)=>{if(r>.0012&&n<espuma.instanceMatrix.count)espuma.setMatrixAt(n++,m4.compose(p,derecho,esc.set(r,r*alto,r)))}
  if(E>.01&&conCuerpo){
   const M=cabezaS.matrixWorld,roce=late*sin(q?q.fase:0)
   for(const c of nata){
    const k=suave((max(E,L>0?1:0)*1.12-c.nace)/.24)*(1-suave((L*1.18-c.cae)/.22))*(q?1:E);if(k<=.08)continue
    const r=c.r*k*(1+.07*sin(t*2.7+c.g*5)+.06*roce*sin(c.g*9))
    aux.copy(c.p).addScaledVector(c.n,r*.30);aux.x+=.006*roce*cos(c.g*3);aux.y+=.007*roce*sin(c.g*5);pinta(aux.applyMatrix4(M),r)
   }
   // El tupé va con retraso: se inclina hacia donde la cabeza ya no está.
   aux3.set(0,casco.y+casco.b+.17,casco.z+.05).applyMatrix4(M)
   if(!conPunta){punta.copy(aux3);puntaV.set(0,0,0);conPunta=true}
   const pasos=max(1,Math.ceil(dt*120)),d=dt/pasos
   for(let i=0;i<pasos;i++){puntaV.addScaledVector(aux2.subVectors(aux3,punta),d*260).multiplyScalar(exp(-d*13));punta.addScaledVector(puntaV,d)}
   const dobla=aux2.subVectors(punta,aux3).clampLength(0,.085).applyQuaternion(q5.setFromRotationMatrix(m5.extractRotation(M)).invert()).clone()
   for(const c of tupe){
    const k=suave((max(E,L>0?1:0)*1.10-c.nace)/.22)*(1-suave((L*1.18-c.cae)/.20))*(q?1:E);if(k<=.08)continue
    const h=c.y/.226,f=h*h
    aux.set(c.x*k+dobla.x*f,casco.y+casco.b-.012+c.y*k+dobla.y*f,casco.z+.016+c.z*k+dobla.z*f);pinta(aux.applyMatrix4(M),c.r*k*(1+.05*sin(t*3+c.g)),.92)
   }
   for(const c of hombros){const k=suave((E-c.nace)/.3)*(1-suave((L-.35)/.5));if(k>.1)pinta(en(c.n,c.p,aux),c.r*k)}
   // La bola del micrófono, también de espuma.
  if(q&&q.canta>.05&&q.vuelo<1){
   m5.compose(posJ,quatJ,esc.set(1,1,1))
   for(let i=0;i<9;i++){const y=1-2*(i+.5)/9,k=sqrt(1-y*y),g=i*2.4;pinta(aux.set(.040+.013*y,.015*k*sin(g),.017*k*cos(g)).applyMatrix4(m5),.0155*q.canta*(1+.08*sin(t*5+i)))}
  }
  // Lo que se desprende: poco al frotar, a puñados al aclararse.
   const cae=late*E*1.6+(L>0&&L<1?30*sin(PI*min(1,L*1.05)):0)
   for(let i=cuantas('pegote',cae,dt);i--;){
    const az=azar(0,tau),y=azar(.98,1.30),baja=azar(.45,1.0)
    if(azar()<.28){const c=pegote('aire',azar(.009,.018));en(cabezaS,[.27*sin(az),azar(-.08,.05),-.03+.27*cos(az)],c.p);c.v.set(azar(-.15,.15),-azar(0,.3),azar(-.15,.15))}
    else{const r=azar(.018,.030);for(let k=0;k<5;k++){const c=pegote('cuerpo',r*(1-.15*k)*azar(.85,1.1));c.az=az+azar(-.05,.05)*(k+.4);c.y=y+r*.95*k;c.x0=.27;c.baja=baja*(1-.035*k)}}
   }
  }else conPunta=false
  // Resbala por el cuerpo, cae al plato y se va dando vueltas por el sumidero.
  let islas=0
  const corre=max(golpe.z,.25*nivel.value)
  for(const c of pegotes){
   if(c.r<=.0008)continue
   c.t+=dt
   if(c.modo==='cuerpo'){
    c.y-=dt*c.baja*(.75+.45*sin(c.t*5+c.az*4));c.az+=dt*.35*sin(c.az*7)
    const y=c.y,ancho=y>.98?.255:y>.74?.178:y>.40?.160:y>.30?.140:.110
    c.x0+=(ancho-c.x0)*min(1,dt*9);aux.set(c.x0*sin(c.az),y,c.x0*.80*cos(c.az)).applyMatrix4(player.root.matrixWorld);c.p.copy(aux)
    if(y<.02||!q){c.modo='aire';c.v.set(0,-.4,0)}
   }else if(c.modo==='aire'){
    c.v.y-=G*dt*.8;c.p.addScaledVector(c.v,dt);hacia(o,c.p,local)
    const y=o.base+(local.z<o.plato?PLATO:0);if(c.p.y<y+.002){c.p.y=y+.002;c.modo=local.z<o.plato?'plato':'';c.t=0;if(!c.modo)c.r=0}
   }else{
    hacia(o,c.p,local);const dx=-local.x,dz=SUMIDERO-local.z,d=max(.006,hypot(dx,dz)),v=(.02+.21*corre)*(.75+.5*min(1,.12/d)),gira=1.1*min(1,.16/d)
    local.x+=(dx/d-dz/d*gira)*v*dt;local.z+=(dz/d+dx/d*gira)*v*dt;const y=c.p.y;enCabina(o,local.x,0,local.z,c.p);c.p.y=y
    c.r-=dt*(d<.09?.030:corre>.2?.0011:.0026);islas+=c.r
   }
   if(c.r>.0008){
    const llano=c.modo==='plato'
    // Pegado al cuerpo se estira hacia abajo y se aplasta contra la piel.
    if(c.modo==='cuerpo'&&n<espuma.instanceMatrix.count)espuma.setMatrixAt(n++,m4.compose(c.p,q4.setFromAxisAngle(arriba,player.root.rotation.y+c.az),esc.set(c.r,c.r*1.16,c.r*.62)))
    else pinta(c.p,c.r*(llano?1.25:1),llano?.40:.85)
   }
  }
  espuma.count=n;espuma.visible=n>0;if(n)espuma.instanceMatrix.needsUpdate=true
  const blanca=comun.espumaA;blanca.value+=(lim(islas*2.0)-blanca.value)*min(1,dt*2.4)
  // ---- Sacudirse como un perro: las gotas salen por la tangente
  if(q&&q.sacude>.12)for(let i=cuantas('sacude',330*q.sacude,dt);i--;){
   const pelo=azar()<.72,g=azar(0,tau),r=pelo?.29:.20,signo=cos(q.latigo-(pelo?1.2:.6))>0?1:-1,v=azar(1.1,2.9)*q.sacude
   aux.set(r*sin(g),pelo?azar(-.10,.30):azar(.0,.34),r*cos(g)-(pelo?.03:0)).applyMatrix4((pelo?cabezaS:torsoS).matrixWorld)
   aux2.set(cos(g)*signo,0,-sin(g)*signo).multiplyScalar(v).add(aux3.set(sin(g),0,cos(g)).multiplyScalar(v*.55)).applyQuaternion(q5.setFromRotationMatrix(m5.extractRotation(player.root.matrixWorld)))
   soltar(aux,aux2.x,azar(-.1,1.5),aux2.z,azar(.0030,.0076),o)
  }
  // La mano escaldada de frío también se sacude.
  if(q&&q.t>q.h.fria+.08&&q.t<q.h.fria+.6)for(let i=cuantas('dedos',52,dt);i--;){en(diestra.wrist,[azar(-.03,.03),0,.10],aux);soltar(aux,azar(-.6,.6),azar(.1,1.1),azar(-.6,.6),azar(.0020,.0042),o)}
  // ---- Cuentas en la piel y en el azulejo
  let nc=0
  const brilla=min(1,mojada*1.6)*(1-.35*E)
  if(brilla>.03&&conCuerpo)for(const c of enPiel){const r=c.r*brilla*(.85+.15*sin(t*2+c.a*9));cuentas.setMatrixAt(nc++,m4.compose(en(c.n,c.p,aux),c.n.getWorldQuaternion(q4).multiply(q5.setFromAxisAngle(arriba,c.a)),esc.set(r,r*1.18,r*.55)))}
  // El vapor empaña y el agua que salta llena de gotas la pared del fondo.
  if(cuerpo&&q)for(let i=cuantas('pared',5.5,dt);i--;)alAzulejo(azar(-1,1)*(o.ancho/2-.07),azar(.55,1.85),0,0,azar(.0022,.0046))
  for(const g of azulejo){
   if(g.r<=.0010)continue
   g.t-=dt;g.para-=dt
   if(g.para<0){g.v=g.v>0?0:azar(.05,.26)*g.r/.006;g.para=g.v>0?azar(.12,.6):azar(.3,2.4)}
   g.y-=g.v*dt;if(g.v>0)g.r-=dt*.0005;if(g.t<0)g.r-=dt*.0018;if(g.y<.06)g.r=0
   if(g.r>.0010)cuentas.setMatrixAt(nc++,m4.compose(enCabina(o,g.x,g.y,g.z+(g.giro?0:.001),aux),q4.setFromAxisAngle(arriba,-o.a+g.giro*PI/2),esc.set(g.r,g.r*(1.12+min(1.1,g.v*5)),g.r*.42)))
  }
  cuentas.count=nc;cuentas.visible=nc>0;if(nc)cuentas.instanceMatrix.needsUpdate=true
  // ---- Vaho cuando sale templada
  const vapor=q?q.tibia*(cayendo>.1?1:.25):0
  if(q)vaho.material.uniforms.ellaA.value.copy(player.root.position)
  for(let i=cuantas('vaho',6.5*vapor,dt);i--;){const b=nubes[sigNube++%16];enCabina(o,azar(-.42,.42),azar(.35,1.35),azar(.14,.95),b.p);b.v.set(azar(-.03,.03),azar(.13,.24),azar(-.03,.03)).addScaledVector(fuera,azar(.0,.07));b.t=0;b.dura=azar(2.3,3.6);b.r=azar(.40,.72);b.g=azar(0,tau);b.n=azar()}
  let nv=0
  for(const b of nubes){
   if(b.t>=b.dura)continue
   b.t+=dt;b.p.addScaledVector(b.v,dt);const u=lim(b.t/b.dura)
   vaho.setMatrixAt(nv,m4.makeScale(b.r*(.55+.95*u),1,1).setPosition(b.p));vaho.userData.tono.setXYZ(nv++,.30*sin(PI*sqrt(u))**1.4,b.g+u*.5,b.n)
  }
  vaho.count=nv;vaho.visible=nv>0;if(nv){vaho.instanceMatrix.needsUpdate=true;vaho.userData.tono.needsUpdate=true}
  // ---- Pompas: menudas al frotar y una de cada color por nota
  if(q)for(let i=cuantas('menuda',late*E*2.6+q.canta*1.1,dt);i--;){const g=azar(0,tau);en(cabezaS,[.24*sin(g),azar(.12,.36),-.03+.24*cos(g)],aux);pompa(aux,azar(-.07,.07)+fuera.x*.06,azar(.10,.22),azar(-.07,.07)+fuera.z*.06,azar(.008,.019),azar(1.4,2.8))}
  if(q&&q.canta&&q.nota!==notaAntes&&q.nota>=0){
   const nota=cancion(q).notas[q.nota],s=q.nota%2?1:-1
   aux.copy(posJ).addScaledVector(fuera,.03);aux.y+=.045
   aux.addScaledVector(largo,s*.05);const b=pompa(aux,largo.x*.52*s+fuera.x*.10,.30,largo.z*.52*s+fuera.z*.10,mezcla(.060,.036,nota.alto/12),azar(2.7,4.1),colores[nota.g]);b.lado=s
  }
  notaAntes=q?q.nota:-1
  let np=0
  for(const b of pompas){
   if(b.t>=b.dura)continue
   b.t+=dt;hacia(o,b.p,local);const w=o.ancho/2-.05-b.r
   // No se pega al azulejo: al acercarse, el aire la devuelve.
   aux.set(.06*sin(b.t*2.1+b.g),.15+.05*sin(b.t*2.7+b.g),.06*cos(b.t*1.8+b.g)).addScaledVector(largo,-1.6*max(0,abs(local.x)-w+.10)*Math.sign(local.x)).addScaledVector(fuera,2*max(0,b.r+.12-local.z)+(b.nota?.03:0));if(b.nota)aux.addScaledVector(largo,.9*(b.lado*(w-.16)-local.x)*exp(-b.t*.8))
   b.v.lerp(aux,1-exp(-dt*1.9));b.p.addScaledVector(b.v,dt)
   if(b.t>=b.dura){
    for(let i=0;i<(b.nota?12:3);i++){const a=i*2.4,y=1-2*(i+.5)/12,k=sqrt(max(0,1-y*y));soltar(aux.set(b.p.x+b.r*k*cos(a),b.p.y+b.r*y,b.p.z+b.r*k*sin(a)),cos(a)*k*.35,y*.35+.15,sin(a)*k*.35,.0014,o)}
    if(b.nota)oir('plop',{x:b.p.x,z:b.p.z});continue
   }
   const r=b.r*suave(b.t/.20),bl=.10*exp(-b.t*2.2)*sin(b.t*22)
   burbujas.setColorAt(np,b.c);burbujas.setMatrixAt(np++,m4.compose(b.p,derecho,esc.set(r*(1+bl),r*(1-bl),r*(1+bl))))
  }
  burbujas.count=np;burbujas.visible=np>0;if(np){burbujas.instanceMatrix.needsUpdate=true;burbujas.instanceColor.needsUpdate=true}
  mover(dt,fondo,cae)
  enCabina(o,0,1,.4,aux);estado.x=aux.x;estado.z=aux.z
  estado.caudal=vivos/CHORROS;estado.cuerpo=fCuerpo;estado.plato=fSuelo;estado.resto=escurre*(1-min(1,cayendo*3))
  // En reposo no queda nada que mover.
  if(!q&&!vivos&&!abierto&&nivel.value<=0&&!n&&!nc&&!np&&!nv&&azul<=0&&rojo<=0&&mojada<=0){dejarPiezas();o=null}
  return estado
 }
 return {avanzar,estado,raiz,pastilla:()=>posJ}
}
