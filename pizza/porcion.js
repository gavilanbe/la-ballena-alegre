// La porción en la mano: se lleva por el camping, humea, se come a bocados y el borde es para los gorriones.
import * as T from 'three'
import {mordible,vapor} from '../tacto.js'
import {materialPizza,geometriaGajo,RADIO_P,GAJOS} from './pizzas.js'
import {encimaDe,otroMaterial} from './ingredientes.js'
const {PI,sin,cos,min,max,abs,exp,hypot,random}=Math,TAU=2*PI,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,elige=L=>L[random()*L.length|0]
// Los bocados, en radios de pizza: a lo largo (desde la punta), de lado y su tamaño. Tras cada uno, por dónde va el frente.
const BOCADOS=[[.00,0,.205,.17],[.255,-.02,.20,.34],[.43,.125,.185,.46],[.45,-.15,.185,.52],[.63,.24,.18,.62],[.645,-.01,.185,.70],[.66,-.27,.18,.74]]
const RICO=['¡Mmmmm!','¡Quema, quema!','¡Qué rica!','Mmm… el queso…','Está de muerte.','La mejor del camping.']
// Lo de encima se dobla con la punta, igual que la masa que lo lleva.
function cuelgaDe(m,uC){const antes=m.onBeforeCompile;m.customProgramCacheKey=()=>'ingredienteCuelga';m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);s.uniforms.uC=uC;s.vertexShader='uniform vec4 uC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float rC=1.-min(1.,length(position.xz));transformed.y-=uC.w*rC*rC;}')};return m}
export function crearPorcion(K,M,D){
 const mat=materialPizza({suelta:true}),mor=mordible(mat,{miga:'#f0d3a0',max:9,diente:.17}),matE=cuelgaDe(otroMaterial(),mat.uni.uC),morE=mordible(matE,{miga:'#e9a486',max:9,diente:.17})
 // El bocado se mide sobre la forma ya hecha (la da el sombreador), y se pinta después del color, no antes.
 {const antes=mat.onBeforeCompile;mat.customProgramCacheKey=(k=>()=>k()+'porcion')(mat.customProgramCacheKey.bind(mat));mat.onBeforeCompile=(s,r)=>{antes.call(mat,s,r);s.vertexShader=s.vertexShader.replace('\n vBc=position;','').replace('#include <project_vertex>','vBc=vPz;\n#include <project_vertex>');const f=s.fragmentShader,a=f.indexOf('{float corte=9.;'),fin='step(.03,corte));}',b=f.indexOf(fin,a)+fin.length;if(a>0){const t=f.slice(a,b),q='diffuseColor.rgb*=c;}';s.fragmentShader=(f.slice(0,a)+f.slice(b)).replace(q,q+'\n'+t)}}}
 const malla=new T.Mesh(geometriaGajo(),mat),encima=new T.Mesh(new T.BufferGeometry(),matE),humo=vapor({radio:.045,alto:.26,n:5,talla:.055});encima.geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));encima.geometry.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));encima.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(9),3))
 malla.name='Porción de pizza';malla.frustumCulled=encima.frustumCulled=false;malla.castShadow=true;malla.add(encima);malla.visible=false;malla.matrixAutoUpdate=false;humo.malla.visible=false;K.scene.add(malla,humo.malla)
 const S={malla,donde:null,n:0,t:0,sabor:0,calor:0,frente:0},v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(),s1=new T.Vector3(),M0=new T.Matrix4(),M1=new T.Matrix4(),M2=new T.Matrix4(),LOC=new T.Matrix4(),desde=new T.Matrix4()
 let funde=1,mord=null,espera=0,muelle=0,vm=0,pide=0,quieto=0
 // En la muñeca, con la mano de plato: el borde en la palma y la punta por delante de los dedos.
 function local(){const a=(S.j+.5)*TAU/GAJOS;LOC.compose(v.set(.238,.021,.036),q.setFromEuler(e.set(0,a-PI,0)),s1.setScalar(RADIO_P));return LOC}
 // `p`: la pizza de la que sale; `j`: qué gajo; `piezas`: lo que lleva encima; `m`: dónde está ahora (matriz del mundo).
 function da({p,j,piezas,sabor,m,dobla=.05}){
  Object.assign(S,{donde:'mano',n:0,t:0,j,sabor,calor:1,frente:0});mat.uni.uA.value.set(j*TAU/GAJOS,p.semilla,1,p.hecho);mat.uni.uB.value.set(p.salsa,p.queso,sabor,0);mat.uni.uC.value.set(0,0,0,dobla);muelle=dobla;vm=0;mor.entero();morE.entero()
  const g=encima.geometry;encima.visible=piezas.length>0;if(piezas.length){encima.geometry=encimaDe(piezas);g.dispose()}
  malla.name='Porción de pizza '+sabor;malla.visible=true;if(m){desde.copy(m);funde=0}else funde=1;mord=null;espera=2.6;K.player.root.add(malla)}
 function quita(){S.donde=null;malla.visible=humo.malla.visible=false;K.scene.add(malla);mord=null;M.cuerpo(null)}
 // La boca, en sus ejes de andar.
 function boca(){K.player.head.getWorldPosition(v);K.player.head.getWorldQuaternion(q);w.set(0,-.112,.215).applyQuaternion(q).add(v);return M.enMi(w.x,w.y,w.z)}
 function muerde(){if(!S.donde||mord||S.n>=BOCADOS.length)return false;mord={t:0,dado:false};espera=2.2+1.4*random();return true}
 S.muerde=muerde
 const lado=()=>{const a=(S.j+.5)*TAU/GAJOS;return [cos(a),sin(a)]}
 function bocado(){
  const [u,l,r]=BOCADOS[S.n],[c,s]=lado(),x=c*u-s*l,z=s*u+c*l;mord.r=r;mor.muerde({x,y:.06,z},.0001);morE.muerde({x,y:.06,z},.0001);S.n++
  M.sonar('pizzaBocado',{tono:.94+.12*random()});v.set(x,.06,z).applyMatrix4(malla.matrixWorld);M.motas({x:v.x,y:v.y,z:v.z},{n:4,color:['#e9c78d','#d8502e','#f6cf7c'],vel:.35,sube:.15,cae:3.4,roza:.8,dur:.6,tam:.012,crece:1,alfa:1,forma:'trozo'});if(S.n===1||random()<.22)M.luego(.75,()=>{if(S.donde)M.dice('yo',S.n===1?elige(['¡Quema, quema!','¡Mmmmm!']):elige(RICO),{dur:1.5})});if(random()<.5)D.miga?.(v.x,v.y,v.z)}
 // Se acabó: queda el borde. Se tira y los gorriones ya saben.
 function borde(){const m=malla.matrixWorld;v.set(...lado().flatMap((k,i)=>i?[.05,k*.9]:[k*.9])).applyMatrix4(m);const r=K.rumbo;S.alTirar?.(v.clone(),r);quita()}
 // Hay prisa por jugar: lo que quede, de un bocado, y el borde a los gorriones.
 S.engulle=()=>{if(!S.donde)return;const q=S.n<4;M.sonar('pizzaBocado',{tono:.8});M.sonar('pizzaBocado',{tono:1.1,delay:.22});if(q)M.dice('yo','¡Ñam! De un bocado.',{dur:1.2});borde()}
 S.brazo=()=>{const c=cuerpo(0);return {k:1,x:c.x,y:c.y,z:c.z,rx:c.rx,ry:c.ry,rz:c.rz,forma:'plato',fuera:.9,alza:-.5}}
 S.borde=borde;S.quita=quita
 // El sitio que manda: un mordisco cuando se está quieta.
 const yo=M.sitio({x:0,z:0,r:3,encima:true,texto:()=>S.n>=BOCADOS.length?'El borde, para los gorriones':'Un buen mordisco',icono:'pizza',prio:.9,altura:1.2,delante:false,permite:()=>S.donde==='mano'&&!K.activo&&!K.modo&&quieto>.35,usa(){if(S.n>=BOCADOS.length)tirar();else{K.motor(cine,'');cine.abrir()}}})
 // Quieta y con hambre: la cámara da la vuelta para verle la cara mientras muerde. Otra tecla igual, otro mordisco; andar, y sigue el paseo.
 const cine={cine:true,despeja:1,t:0,g:0,abrir(){cine.t=0;const g=M.despejado(K.p.x,K.p.z,K.rumbo+PI-.42,1.5);cine.g=g;M.ojoNuevo=true;muerde()},
  cerrar(){K.lente?.();M.ojoNuevo=true},avanzar(dt){cine.t+=dt;if(!mord&&cine.t>.3&&(cine.fin=(cine.fin||0)+dt)>.55||!S.donde){cine.fin=0;if(K.activo?.motor===cine)K.soltar()}else if(mord)cine.fin=0;return 'idle'},
  tecla(x){if(x.code==='Escape'||/^(Arrow|Key[WASD])/.test(x.code)){x.preventDefault?.();K.soltar()}else if(/^(KeyE|Space|Enter)$/.test(x.code)&&!x.repeat){x.preventDefault?.();if(S.n>=BOCADOS.length)tirar();else if(!muerde())cine.otra=true}},
  encuadrar(a,dt){const V=K.camera.aspect<1,h=K.player.head.getWorldPosition(v),d=V?1.05:.98,g=cine.g;M.camara([h.x-sin(g)*d,h.y+.02,h.z-cos(g)*d],[h.x-.02,h.y-.13,h.z],{fov:V?48:38,dt,k:6})}}
 S.cine=cine
 let lanza=0;function tirar(){if(!lanza)lanza=.001}
 function cuerpo(dt){// Lo que hace el brazo: llevarla, morderla, tirarla.
  const paso=K.motion.speed,b=.010*sin(K.t*9)*min(1,paso),B=boca();let k=0,cara={contenta:.7,saca:0}
  if(mord){const t=mord.t;k=suave(t/.30)*(1-suave((t-.74)/.34));cara={contenta:.8*(1-k),bosteza:.95*suave((t-.14)/.16)*(1-suave((t-.42)/.07)),pasma:.35*suave((t-.16)/.16)*(1-suave((t-.42)/.07)),hincha:.9*suave((t-.46)/.1)*(1-suave((t-1.5)/.3)),aprieta:t>.46&&t<1.7?.5+.5*sin(t*17):0,cierra:.75*suave((t-.40)/.12)*(1-suave((t-1.15)/.25)),ceja:.4*k}}
  const u=mez(.17,min(.80,S.frente+.02),1),tira=mord?.05*suave((mord.t-.50)/.18):0;// el punto de la porción que va a la boca
  const ry=mez(-.12,.60,k),rz=mez(.10,.20,k),d=.238-u*RADIO_P,c=cos(ry),s=sin(ry),cz=cos(rz),sz=sin(rz),dx=(d*cz-.021*sz),dy=(d*sz+.021*cz),dz=.036;const px=dx*c+dz*s,pz=-dx*s+dz*c
  const L=lanza?suave(lanza/.22)*(1-suave((lanza-.30)/.2)):0
  return {vista:k>.02?[mez(0,-.22,k),mez(0,-.10,k)]:null,x:mez(-.215,B[0]-px,k)-.02*L,y:mez(.955+b+(k?0:0),B[1]-dy+.032,k)+.10*L,z:mez(.235,B[2]-pz+.012+tira,k)+.16*L,rx:-.10*(1-k),ry,rz,cara,k,inclina:.05*k,nuca:.10*k}}
 function tick(dt){
  quieto=K.motion.speed<.25?quieto+dt:0;yo.x=K.p.x;yo.z=K.p.z;if(!S.donde)return
  S.t+=dt;S.calor=max(0,S.calor-dt/75);if(K.enAgua||K.enBici||K.modo>1){return borde()}
  // Con las manos en otro juego no se lleva una porción: de un bocado, y a lo que se va.
  if(K.activo?.motor&&K.activo.motor!==cine&&!K.activo.motor.conPorcion&&!S.manda)return S.engulle()
  if(!K.activo||S.manda||K.activo.motor===cine){
   if(!mord&&!S.manda&&(espera-=dt)<0&&S.n<BOCADOS.length)muerde()
   if(mord){mord.t+=dt;if(!mord.dado&&mord.t>.42){mord.dado=true;bocado()}if(mord.dado){const g=min(1,(mord.t-.42)/.07);mor.abre(g,mord.r);morE.abre(g,mord.r);S.frente=mez(S.n>1?BOCADOS[S.n-2][3]:0,BOCADOS[S.n-1][3],g)}if(mord.t>1.75||cine.otra&&mord.t>1.0){mord=null;if(cine.otra){cine.otra=false;muerde()}}}
   if(lanza){lanza+=dt;if(lanza>.30&&S.donde&&!S.tirado){S.tirado=true;borde();lanza=0;S.tirado=false;return}}
   if(S.n>=BOCADOS.length&&!mord&&!S.manda&&(S.fin=(S.fin||0)+dt)>3.2){S.fin=0;tirar()}
   const c=cuerpo(dt);M.cuerpo({inclina:c.inclina,nuca:c.nuca,cara:c.cara,...(c.vista?{vista:c.vista}:{}),mano:h=>h<0?{k:1,x:c.x,y:c.y,z:c.z,rx:c.rx,ry:c.ry,rz:c.rz,forma:'plato',fuera:.9,alza:-.5}:D.zurda||null})}
  coloca(dt)}
 function coloca(dt){
  const h=M.mano('yo',0);K.player.root.updateWorldMatrix(true,true);M1.multiplyMatrices(h.matrixWorld,local());if(funde<1){funde=min(1,funde+dt/.42);const u=suave(funde);desde.decompose(v,q,s1);M1.decompose(w,q2,s1);v.lerp(w,u);v.y+=.05*sin(PI*u);q.slerp(q2,u);M1.compose(v,q,s1.setScalar(RADIO_P))}
  // La punta pesa y se balancea al andar.
  const m=.05+.10*S.calor*(1-S.frente)+.05*min(1,K.motion.speed);vm+=((m-muelle)*190-9*vm)*dt+(K.motion.speed>.4?.35*sin(K.t*16)*dt*6:0);muelle+=vm*dt;mat.uni.uC.value.w=max(0,min(.28,muelle))
  M0.copy(K.player.root.matrixWorld).invert();malla.matrix.multiplyMatrices(M0,M1);malla.matrixWorldNeedsUpdate=true
  humo.malla.visible=S.calor>.04;if(humo.malla.visible){v.set(0,0,0);const [a,b]=lado();v.set(a*.62,.08,b*.62).applyMatrix4(M1);humo.malla.position.copy(v);humo.avanza(dt,.75*S.calor)}}
 return Object.assign(S,{da,tick,coloca,cuerpo,boca,BOCADOS,limpiar(){if(K.activo?.motor===cine)K.soltar();if(S.donde)quita();lanza=0},get mordiendo(){return mord}})}
