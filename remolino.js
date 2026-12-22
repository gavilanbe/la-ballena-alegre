import * as T from 'three'
import {G,lim,suave,mezcla,agua,corriente,crearGotas} from './agua.js'
import {h,REPOSO,nivel,vortice,cortina,giro,travesia,cadena} from './barquito.js'
import {cadena as K0} from './griferia.js'
import {hueco} from './porcelana.js'
import {superelipse} from './formas.js'

// Lo que pasa en un inodoro al tirar de la cadena: la cortina que baja del borde,
// el embudo que se hunde, el barco de papel que da vueltas hasta que se lo traga
// y la cisterna que vuelve a llenar. También el papel mientras está en las manos.
const {sin,cos,sqrt,min,max,abs,hypot,exp,PI,log}=Math,tau=2*PI
const V=()=>new T.Vector3()
const TRAGA=h.traga-h.cae,ARO=.378
// De los ejes del inodoro al mundo y al revés.
const enTaza=(o,x,y,z,v)=>v.set(o.pared.x+x*cos(o.a)-z*sin(o.a),o.base+y,o.pared.z+z*cos(o.a)+x*sin(o.a))
const hacia=(o,p,v)=>{const dx=p.x-o.pared.x,dz=p.z-o.pared.z,s=sin(o.a),c=cos(o.a);return v.set(dx*c+dz*s,p.y-o.base,dz*c-dx*s)}
const embudo=r=>1/(1+(r/.24)**2),labio=embudo(1)

const verRemolino=`
    vec2 m=vAguaP.xz-vec2(0.,tazaA.z),ce=m/tazaA.xy;
    float q=length(ce),ad=atan(ce.y,ce.x),w=fuerzaA;
    // El dibujo gira más deprisa en el centro: dos copias que se relevan.
    float f1=fract(tiempo*1.1),f2=fract(tiempo*1.1+.5),pf=abs(f1*2.-1.),v=(.35+2.6*w)/(.30+q);
    float a1=(f1-.5)*v,a2=(f2-.5)*v;
    vec2 p1=vec2(m.x*cos(a1)+m.y*sin(a1),m.y*cos(a1)-m.x*sin(a1)),p2=vec2(m.x*cos(a2)+m.y*sin(a2),m.y*cos(a2)-m.x*sin(a2));
    vec4 t1=mix(texture2D(granoVidrio,p1*.62),texture2D(granoVidrio,p2*.62+.31),pf),t2=mix(texture2D(granoVidrio,p1*1.7+.37),texture2D(granoVidrio,p2*1.7+.68),pf);
    float grumo=.55*t1.r+.45*t2.g,brazo=sin(3.*(ad-giroA)+5.2*log(q+.07)+2.2*(t1.g-.5));
    vec2 e=ce/max(q,.001);
    vec2 tuerce=vec2(-e.y,e.x)*brazo*.30*w*smoothstep(.02,.2,q)+(vec2(t2.b,t1.g)-.5)*(.16+.62*w);
    n=normalize(n+(viewMatrix*vec4(tuerce.x,0.,tuerce.y,0.)).xyz);
    float orilla=smoothstep(.70,1.,q+.34*(grumo-.5));
    espuma=w*max(.62*smoothstep(.50,1.05,brazo*.66+1.5*(grumo-.40))*smoothstep(.08,.30,q),.70*orilla*smoothstep(.42,.72,t2.r+.25*orilla));
    fino=opacoA;cubre=opacoA;hueco=-.78+1.05*smoothstep(.24,.04,q)*ojoA;`
const verCortina=`
    vec2 ce=vAguaP.xz-vec2(0.,.366);float ad=atan(ce.x,ce.y)*.1591549,cae=${ARO}-vAguaP.y;
    // Donde el ángulo salta de media vuelta a menos media, la textura no se entera.
    if(fwidth(fract(ad))<fwidth(ad))ad=fract(ad);
    vec4 t1=texture2D(granoVidrio,vec2(ad+cae*.9,cae*.55-tiempo*.46)),t2=texture2D(granoVidrio,vec2(ad*3.+cae*1.6+.4,cae*.95-tiempo*.83));
    float hebra=.5*t1.g+.5*t2.r,moja=smoothstep(0.,.030,bajaA*.24-cae+.05*(t2.g-.5))*smoothstep(tazaA.w-.004,tazaA.w+.004,vAguaP.y);
    // Al flojear la cortina se abre en regueros.
    float teje=smoothstep(.80-.86*cortinaA,.98-.80*cortinaA,hebra+.10);
    n=normalize(n+(viewMatrix*vec4((t2.b-.5)*1.1,0.,(t1.b-.5)*1.1,0.)).xyz);
    espuma=max(.60*smoothstep(.46,.76,hebra)*cortinaA,.72*smoothstep(.024,.002,vAguaP.y-tazaA.w)*smoothstep(.34,.60,t2.g+.2*cortinaA));
    fino=moja*teje*.80;cubre=moja*teje*.92;hueco=-.12;`

// Hoja, mitad, gorro de papel y barco: los mismos triángulos en cuatro posturas.
const PUNTAS={
 P:[[-.048,0,0],[-.048,0,0],[-.053,-.044,0],[-.047,.030,0]],Q:[[.048,0,0],[.048,0,0],[.053,-.044,0],[.047,.030,0]],
 S:[[0,0,0],[0,0,.001],[0,.014,.004],[0,.017,.0225]],s:[[0,0,0],[0,0,-.001],[0,.014,-.004],[0,.017,-.0225]],
 A:[[-.048,-.054,.005],[-.048,-.054,.003],[-.032,-.046,.007],[-.019,0,.0015]],B:[[.048,-.054,.005],[.048,-.054,.003],[.032,-.046,.007],[.019,0,.0015]],
 a:[[-.048,.054,-.006],[-.047,-.052,-.003],[-.032,-.046,-.007],[-.019,0,-.0015]],b:[[.048,.054,-.006],[.047,-.052,-.003],[.032,-.046,-.007],[.019,0,-.0015]],
 M:[[-.02,0,0],[-.02,0,0],[-.02,-.03,0],[-.018,.008,0]],N:[[.02,0,0],[.02,0,0],[.02,-.03,0],[.018,.008,0]],
 V:[[0,.020,0],[0,-.020,0],[0,.004,0],[0,.058,0]],
 C:[[-.02,0,.0004],[-.02,-.02,0],[-.02,-.03,0],[-.029,.015,.0105]],D:[[.02,0,.0004],[.02,-.02,0],[.02,-.03,0],[.029,.015,.0105]],
 c:[[-.02,0,-.0004],[-.02,-.02,0],[-.02,-.03,0],[-.029,.015,-.0105]],d:[[.02,0,-.0004],[.02,-.02,0],[.02,-.03,0],[.029,.015,-.0105]]
}
const CARAS='PASABSBQSPsaasbbsQPSMMSNNSQPMsMNsNQsCDVdcV'
function hojaViva(){
 const g=new T.BufferGeometry(),p=new Float32Array(CARAS.length*3);g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage))
 // La vela más clara que el casco, para que se lea también desde arriba.
 g.setAttribute('color',new T.Float32BufferAttribute([...CARAS].flatMap(l=>'CDVcd'.includes(l)?[1,1,1]:'MN'.includes(l)?[.66,.42,.48]:[.90,.72,.76]),3))
 let puesto=-1
 g.doblar=k=>{
  if(abs(k-puesto)<.0005)return
  puesto=k;const i=min(2,Math.floor(k)),f=k-i
  for(let j=0;j<CARAS.length;j++){const [a,b]=[PUNTAS[CARAS[j]][i],PUNTAS[CARAS[j]][i+1]];for(let u=0;u<3;u++)p[j*3+u]=a[u]+(b[u]-a[u])*f}
  g.attributes.position.needsUpdate=true
 }
 g.doblar(0);return g
}

export function crearRemolino(scene,wc,player,piso){
 const raiz=new T.Group();raiz.name='Agua de los inodoros';raiz.visible=false;scene.add(raiz)
 const taza=new T.Group();raiz.add(taza)
 const comun={...corriente(),tazaA:{value:new T.Vector4(.09,.12,.348,REPOSO)},fuerzaA:{value:0},giroA:{value:0},opacoA:{value:0},ojoA:{value:0},bajaA:{value:0},cortinaA:{value:0}}
 const extra='uniform vec4 tazaA;uniform float fuerzaA,giroA,opacoA,ojoA,bajaA,cortinaA;\n'
 const malla=(g,m,orden,padre=taza)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=orden;o.visible=false;padre.add(o);return o}
 // ---- La superficie: once anillos que se hunden en embudo
 const K=12,N=44,unidad=Array.from({length:N},(_,j)=>superelipse(1,1,2.15,j/N*tau))
 const radios=Array.from({length:K+1},(_,k)=>(k/K)**1.35)
 const gs=new T.BufferGeometry(),ps=new Float32Array((K+1)*N*3),ns=new Float32Array((K+1)*N*3),ix=[]
 for(let k=0;k<K;k++)for(let j=0;j<N;j++){const a=k*N+j,b=k*N+(j+1)%N;ix.push(a,b,a+N,b,b+N,a+N)}
 gs.setAttribute('position',new T.BufferAttribute(ps,3).setUsage(T.DynamicDrawUsage));gs.setAttribute('normal',new T.BufferAttribute(ns,3).setUsage(T.DynamicDrawUsage));gs.setIndex(ix)
 const superficie=malla(gs,agua(scene,'remolino',{uni:comun,loza:true,extra,claro:verRemolino,lado:T.DoubleSide,tono:.90,brillo:.12}),2)
 const medidas=[0,0,0]
 function hundir(L,H,ang,w){
  const [a,b,zc]=hueco(L,medidas);comun.tazaA.value.set(a,b,zc,L)
  for(let k=0;k<=K;k++){
   const r=radios[k],y=L-H*(embudo(r)-labio)/(1-labio),cuesta=H/(1-labio)*(2*r/.0576)*embudo(r)**2/((a+b)/2)
   for(let j=0;j<N;j++){
    const i=(k*N+j)*3,[ux,uz]=unidad[j],q=j/N*tau,riza=w*.0022*r*sin(3*(q-ang)+5.2*log(r+.07))
    ps[i]=(a+.003)*r*ux;ps[i+1]=y+riza+.0014;ps[i+2]=zc+(b+.003)*r*uz
    const l=1/sqrt(1+cuesta*cuesta);ns[i]=-cuesta*ux*l;ns[i+1]=l;ns[i+2]=-cuesta*uz*l
   }
  }
  gs.attributes.position.needsUpdate=gs.attributes.normal.needsUpdate=true
 }
 // ---- La cortina que baja del borde, pegada a la loza
 const FC=14,NC=32,pc=[],nc=[],ic=[]
 for(let i=0;i<=FC;i++){
  const y=ARO-(ARO-.210)*i/FC,[a,b,zc]=hueco(y),[a2,b2]=hueco(y-.012),cae=((a-a2)+(b-b2))/2/.012
  for(let j=0;j<NC;j++){const [x,z]=superelipse(a-.0018,b-.0018,2.15,j/NC*tau),l=hypot(x/a,z/b,cae);pc.push(x,y,zc+z);nc.push(-x/a/l,cae/l,-z/b/l)}
 }
 for(let i=0;i<FC;i++)for(let j=0;j<NC;j++){const a=i*NC+j,b=i*NC+(j+1)%NC;ic.push(a,a+NC,b,b,a+NC,b+NC)}
 const gc=new T.BufferGeometry();gc.setAttribute('position',new T.Float32BufferAttribute(pc,3));gc.setAttribute('normal',new T.Float32BufferAttribute(nc,3));gc.setIndex(ic)
 const telon=malla(gc,agua(scene,'cortina',{uni:comun,loza:true,extra,claro:verCortina,lado:T.DoubleSide,tono:.90,brillo:.30}),3)
 telon.material.polygonOffset=true;telon.material.polygonOffsetFactor=telon.material.polygonOffsetUnits=-1
 // ---- Gotas y la burbuja del último trago
 const perla=agua(scene,'gotaTaza',{uni:comun,loza:true,claro:'hueco=-.10;',tono:.88})
 const {azar,soltar,mancha,cuantas,mover,saldar}=crearGotas(raiz,{material:perla,A:0,M:16,N:90,semilla:3571})
 const burbuja=malla(new T.SphereGeometry(1,24,14,0,tau,0,PI/2),agua(scene,'burbuja',{uni:comun,loza:true,claro:'hueco=.10;'}),5)
 // ---- El papel: la hoja que acaba en barco y la tira que sale del rollo
 const papel=new T.MeshLambertMaterial({color:'#ffb3c0',emissive:'#ff8297',emissiveIntensity:.17,vertexColors:true,side:T.DoubleSide,flatShading:true})
 const hoja=malla(hojaViva(),papel,0,raiz);hoja.castShadow=true
 // ---- La cadena que se mueve: treinta y seis eslabones y el tirador
 const ES=36,eslabones=new T.InstancedMesh(wc.sueltos.eslabon,wc.material,ES),mango=malla(wc.sueltos.mango,wc.material,0)
 mango.name='tirador'
 eslabones.frustumCulled=false;eslabones.visible=false;eslabones.receiveShadow=true;taza.add(eslabones)
 const TR=16,gt=wc.sueltos.cinta,tira=malla(gt,wc.material,0)
 const m4=new T.Matrix4(),m5=new T.Matrix4(),cero=new T.Matrix4().makeScale(0,0,0),q4=new T.Quaternion(),q5=new T.Quaternion(),aux=V(),aux2=V(),aux3=V(),local=V(),eu=new T.Euler()
 const pinza=(l,v)=>v.set(-.021*l.s,-.004,.090).applyMatrix4(l.wrist.matrixWorld)

 const estado={caudal:0,x:0,z:0}
 let o=null,previo=null,s=-1,lleno=0,quieto=true,vistos=0,oir=()=>{},reventado=true,suelto=null,caida=0,f=0,colgado=false,papelEn=V(),orienta=new T.Quaternion()
 function devolver(){if(!o)return;for(const p of [o.rollo,o.tira,o.palanca,o.cadena,o.charco])wc.colocar(p,null);tira.visible=eslabones.visible=mango.visible=false;colgado=false}

 function dibujarTira(q){
  // En los ejes del inodoro: baja recta del rollo y se curva hacia la mano.
  const e=o.rolloEn,x0=e.x-.0526,largo=.114,p=gt.attributes.position
  const coge=q?suave((q.t-h.coge)/.06)*(1-suave((q.t-h.corta)/.05)):0,tras=q?q.t-h.corta:9
  const baila=tras>0&&tras<1.8?exp(-3*tras)*sin(tras*15):0
  let bx=x0+.050*baila,by=e.y-largo-.004*abs(baila),bz=e.z,ancho=.045
  if(coge>0){pinza(player.limbs[0],aux);hacia(o,aux,local);bx=mezcla(bx,local.x,coge);by=mezcla(by,local.y,coge);bz=mezcla(bz,local.z,coge);ancho=mezcla(.045,.032,coge)}
  const cx=x0,cy=mezcla(e.y-largo*.6,(e.y+by)/2-.012,coge)
  for(let i=0;i<=TR;i++){
   const u=i/TR,a=(1-u)**2,b=2*u*(1-u),c=u*u,w=mezcla(.045,ancho,c)
   const x=a*x0+b*cx+c*bx,y=a*e.y+b*cy+c*by,z=(a+b)*e.z+c*bz
   for(const cara of [0,TR*2+2])for(const k of [0,1])p.setXYZ(cara+i*2+k,x,y,z+(k?w:-w))
  }
  p.needsUpdate=true;gt.computeVertexNormals()
 }
 // Tensa mientras tira; suelta, se comba un poco y baila.
 function dibujarCadena(q){
  const c=cadena(q),P=c.punta,floja=.010*(1-lim(q.sube*1.4))*(q.t>h.suelta?exp(-1.4*(q.t-h.suelta))*sin(q.t*15):0)
  wc.colocar(o.palanca,m4.multiplyMatrices(o.palanca.m,m5.makeRotationX(c.brazo)))
  aux.set(c.x-P.x,c.y-P.y,c.z-P.z);const largo=aux.length();aux.multiplyScalar(-1/largo);q4.setFromUnitVectors(eje,aux)
  for(let i=0;i<ES;i++){
   const u=(.014+i*K0.paso)/K0.largo,b=sin(u*PI)*floja+.004*q.cuelga*sin(u*PI*3+q.t*70)*exp(-max(0,q.t-h.clonc)*11)
   q5.setFromAxisAngle(eje,i%2*PI/2).premultiply(q4)
   eslabones.setMatrixAt(i,m4.compose(aux2.set(P.x+(c.x-P.x)*u+b,P.y+(c.y-P.y)*u,P.z+(c.z-P.z)*u+b*.6),q5,aux3.set(1,1,1)))
  }
  eslabones.instanceMatrix.needsUpdate=true
  mango.position.set(c.x,c.y+.004,c.z);mango.quaternion.copy(q4)
 }
 function avanzar(dt,t,{barco:q=null,camara,oir:escucha}={}){
  if(escucha)oir=escucha
  comun.tiempo.value=t
  if(q&&q!==previo){
   if(o&&o!==q.o){devolver();s=-1;hoja.visible=false;suelto=null}
   o=q.o;saldar();taza.position.set(o.pared.x,o.base,o.pared.z);taza.rotation.y=-o.a
   if(suelto){hoja.visible=false;suelto=null}
   quieto=false;vistos=0
  }
  // Si se marcha antes de tiempo, el papel cae donde esté, al agua o al suelo, y el
  // barco sigue a flote.
  if(previo&&!q&&hoja.visible&&!suelto){
   suelto={t:0,f,p:hoja.position.clone(),cae:previo.t<h.bota,barco:previo.pliegue>2.5,giro:player.root.rotation.y}
   if(suelto.cae){hacia(o,suelto.p,local);suelto.x=local.x;suelto.z=local.z;suelto.agua=hypot(local.x/.128,(local.z-.370)/.172)<1.5}
  }
  const cortado=previo&&!q;previo=q
  if(!o){raiz.visible=false;return}
  if(quieto&&!q){raiz.visible=false;return}
  raiz.visible=true
  for(const l of player.limbs)if(q)l.wrist.updateWorldMatrix(true,false)
  // ---- Rollo, tira y pulsador
  if(q){
   const vueltas=4.4*q.tiron+(tau-4.4)*suave((q.t-h.tira2-.08)/.62)
   wc.colocar(o.rollo,m4.multiplyMatrices(o.rollo.m,m5.makeRotationZ(q.t<h.corta+1?vueltas:0)))
   if(!colgado){wc.colocar(o.tira,cero);wc.colocar(o.cadena,cero);colgado=true}
   tira.visible=eslabones.visible=mango.visible=true;dibujarTira(q);dibujarCadena(q)
  }else if(cortado||colgado){wc.colocar(o.rollo,null);for(const p of [o.palanca,o.cadena,o.tira])wc.colocar(p,null);tira.visible=eslabones.visible=mango.visible=false;colgado=false}
  // ---- El reloj del agua corre solo una vez pulsado
  if(s>=0)s+=dt
  if(q&&q.barcos!==vistos){vistos=q.barcos;s=max(0,q.t-h.cae);reventado=false}
  const corre=s>=0&&s<6.4,S=corre?s:0,L=corre?nivel(S):REPOSO,H=corre?max(0,min(vortice(S),L-.2095)):0,C=corre?cortina(S):0,ang=giro(S)
  const w=corre?suave(S/.30)*(1-suave((S-TRAGA-.35)/2.6)):0
  if(!corre)s=-1
  // El agua quieta es una pieza del inodoro: la viva la tapa y luego se la devuelve.
  const opaco=corre?suave(S/.22)*(1-suave((S-5.3)/.9)):0
  superficie.visible=corre;telon.visible=corre&&C>.004
  comun.fuerzaA.value=w;comun.giroA.value=ang;comun.opacoA.value=opaco;comun.ojoA.value=lim(H/.04);comun.bajaA.value=suave(S/.26);comun.cortinaA.value=C
  if(corre)hundir(L,H,ang,w)
  const tapada=opaco>.995
  if(tapada!==!!lleno){lleno=tapada?1:0;wc.colocar(o.charco,tapada?cero:null)}
   // ---- La hoja: en las manos, por el aire o a flote
  const [D,I]=player.limbs
  let aflote=false
  if(q){
   if(q.t>=h.corta&&q.t<h.bota){
    hoja.visible=true;hoja.geometry.doblar(q.pliegue)
    pinza(D,aux);pinza(I,aux2);aux2.add(aux).multiplyScalar(.5)
    // De una mano a las dos y otra vez a la derecha para enseñarlo.
    const junta=suave((q.t-h.corta-.12)/.22)*(1-suave((q.t-h.dobla3-.10)/.14))
    papelEn.lerpVectors(aux,aux2,junta)
    const barco=suave(q.pliegue-2),cuelga=(1-junta)*(1-barco)
    papelEn.y+=-.040*cuelga-.004*barco+.030*junta*(1-barco)*(.2+.8*suave((q.t-h.dobla+.14)/.26))
    // De frente a ella; el barco enseña el costado y se balancea.
    eu.set(.16*sin(q.t*31)*q.dobla*(1-barco)-.30*(1-barco),q.t<h.dobla?-.5*cuelga:0,.10*sin(q.t*6)*q.ta,'YXZ')
    orienta.setFromEuler(eu);q5.setFromAxisAngle(eje,player.root.rotation.y+.55*barco);orienta.premultiply(q5)
    hoja.position.copy(papelEn);hoja.quaternion.copy(orienta)
    const k=.25+.75*suave((q.t-h.corta)/.07);hoja.scale.set(1+.12*q.golpe,k*(1-.14*q.golpe),1).multiplyScalar(1+.12*barco)
    f=0
   }else if(q.t>=h.bota&&(s<TRAGA+.10||s<0)&&(q.t>h.bota)&&q.t<h.traga+.12){aflote=true;f=max(0,q.t-h.flota)}
   else if(!suelto)hoja.visible=false
  }else if(suelto){
   suelto.t+=dt
   if(suelto.cae){
    // Planea de lado a lado; dentro de la taza se queda flotando y en el suelo se encoge.
    const u=suelto,b=u.agua?o.base+REPOSO+.003:piso(u.p.x,u.p.z)+.006,baja=u.barco?1.5*u.t*u.t+.5*u.t:.62*u.t,y=max(b,u.p.y-baja)
    const k=lim((u.p.y-y)/max(.01,u.p.y-b)),aire=1-k*k,vaiven=(u.barco?.012:.05)*sin(u.t*5)*aire
    if(u.agua){enTaza(o,mezcla(u.x,u.x*.25,k)+vaiven,0,mezcla(u.z,.348+(u.z-.348)*.25,k),aux3);hoja.position.set(aux3.x,y,aux3.z)}
    else hoja.position.set(u.p.x+vaiven,y,u.p.z)
    if(u.barco)eu.set(.22*sin(u.t*6)*aire,u.giro+.55,.18*sin(u.t*5)*aire,'YXZ');else eu.set(-PI/2+.5*sin(u.t*5+1)*aire,u.giro,.4*sin(u.t*4)*aire,'YXZ')
    hoja.quaternion.setFromEuler(eu)
    if(k===1&&!u.toca){u.toca=u.t;if(u.agua){oir?.('plip');for(let i=0;i<6;i++){const a=i*2.4;soltar(aux.copy(hoja.position).add(aux2.set(cos(a)*.022,.004,sin(a)*.022)),cos(a)*azar(.08,.20),azar(.18,.42),sin(a)*azar(.08,.20),azar(.0014,.0026),o)}}}
    if(u.toca&&u.agua){if(u.barco){u.cae=false;f=0}else hoja.position.y+=.0016*sin((u.t-u.toca)*2.1)}
    else if(u.toca){hoja.scale.setScalar(1-suave((u.t-u.toca-2.4)/.5));if(u.t>u.toca+2.9){hoja.visible=false;suelto=null}}
    if(suelto&&camara&&hypot(camara.position.x-o.x,camara.position.z-o.z)>9){hoja.visible=false;suelto=null}
   }else{
    aflote=true;f+=dt
    if(s>TRAGA+.10||camara&&hypot(camara.position.x-o.x,camara.position.z-o.z)>9){hoja.visible=false;aflote=false;suelto=null}
   }
  }
  if(aflote){
   const v=travesia({t:s>=0?h.cae+s:min(q?q.t:h.cae,h.cae),f}),r=hypot(v.x,v.z/1.18)/.09
   const zc=comun.tazaA.value.z=corre?medidas[2]:.348,fondo=L-H*(embudo(r)-labio)/(1-labio)
   enTaza(o,v.x,fondo-.0025-v.baja,zc+v.z,aux3)
   eu.set(v.escora,v.rumbo,v.proa,'YZX');q4.setFromEuler(eu);q5.setFromAxisAngle(eje,-o.a);q4.premultiply(q5)
   const cae=q?lim((q.t-h.bota)/(h.flota-h.bota)):1
   if(cae<1){
    const d=q.t-h.bota;hoja.position.set(mezcla(papelEn.x,aux3.x,cae),papelEn.y-min(papelEn.y-aux3.y,G/2*d*d*1.0),mezcla(papelEn.z,aux3.z,cae));hoja.quaternion.slerpQuaternions(orienta,q4,suave(cae))
   }else{hoja.position.copy(aux3);hoja.quaternion.copy(q4)}
   hoja.scale.setScalar(1.12);hoja.visible=v.baja<.10
   if(q&&q.t-dt<h.flota&&q.t>=h.flota)for(let i=0;i<9;i++){const a=i*2.4;soltar(aux.copy(aux3).add(aux2.set(cos(a)*.022,.006,sin(a)*.022)),cos(a)*azar(.10,.26),azar(.25,.55),sin(a)*azar(.10,.26),azar(.0016,.0030),o)}
  }
  // ---- Salpicaduras del borde y el último trago
  if(C>.25)for(let i=cuantas('orla',34*C,dt);i--;){const a=azar(0,tau),[x,z]=superelipse(medidas[0]*.93,medidas[1]*.93,2.15,a);enTaza(o,x,L+.004,medidas[2]+z,aux);soltar(aux,azar(-.12,.12),azar(.18,.50),azar(-.12,.12),azar(.0014,.0028),o)}
  const g=S-TRAGA+.10
  burbuja.visible=corre&&g>0&&g<.26
  if(burbuja.visible){const r=.024*suave(g/.20);burbuja.position.set(0,L-H*.8-.002,medidas[2]);burbuja.scale.set(r,r*1.15,r)}
  if(corre&&!reventado&&g>=.26){
   reventado=true;enTaza(o,0,L+.010,medidas[2],aux3)
   for(let i=0;i<18;i++){const a=i*2.4;soltar(aux.copy(aux3).add(aux2.set(cos(a)*.012,0,sin(a)*.012)),cos(a)*azar(.06,.28),azar(.45,1.25),sin(a)*azar(.06,.28),azar(.0018,.0040),o)}
  }
  mover(dt,fondoGota,caeGota)
  quieto=!q&&s<0&&!suelto
  estado.caudal=corre?C:0;estado.x=o.x;estado.z=o.z
 }
 const eje=new T.Vector3(0,1,0)
 function fondoGota(g){
  hacia(g.o,g.p,local);const {x,z}=local,q=hypot(x/.128,(z-.370)/.172)
  if(q<1)return [g.o.base+comun.tazaA.value.w,'agua']
  if(q<1.42)return [g.o.base+.419,'aro']
  return [piso(g.p.x,g.p.z)+.006,'suelo']
 }
 function caeGota(g,y,donde){if(donde==='suelo'&&g.r>.0022)mancha(g.p.x,y-.003,g.p.z,g.r*azar(1.8,3))}
 return {avanzar,estado,raiz,hoja}
}
