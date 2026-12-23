// Luciérnagas: al caer la tarde, el pinar parpadea. Se cazan con un tarro cuando se encienden,
// y al soltarlas todas juntas dibujan una ballena en el aire.
import * as T from 'three'
import {monigote} from '../monigotes.js'
import {TRASTOS as O,SITIOS} from '../dibujos.js'
import {enPuntos} from '../lapices.js'
import {COLOR as C,cielo,suelo,luna,pino,luciernaga} from '../fondos.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,floor}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const N=22,NB=150,X=250.6,Z=270.9
// Claros del pinar donde vuelan, alrededor del cruce.
const CASAS=[[256.5,269.4],[261.2,271.2],[266.4,269.2],[270.8,271.6],[263.5,274.6],[252.6,274.4],[247.2,272.6],[245.6,267.2],[249.2,262.6],[252.8,264.8],[246.8,258.4],[251.6,256.6],[257.4,255.6],[264.2,255.2],[250.6,279.0],[248.4,284.6],[252.6,287.8],[260.4,287.2],[268.2,286.2],[243.8,263.4],[273.6,268.4],[256.0,272.6]]
let j=null
const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),eu=new T.Euler(),co=new T.Color()
const VIVA=new T.Color('#d9ff4a'),TENUE=new T.Color('#56701c')
function nube(M,n,tam){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3))
 const p=new T.Points(g,new T.PointsMaterial({size:tam,map:M.brillo,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,sizeAttenuation:true}));p.frustumCulled=false;p.renderOrder=5;M.K.scene.add(p);return p}
// El mismo cristal de siempre, con algo de luz propia: de noche se tiene que ver.
const vidrioDe=M=>{const m=M.cristal.clone();m.onBeforeCompile=M.cristal.onBeforeCompile;m.opacity=.34;m.emissive.set('#a8d8dc');m.emissiveIntensity=.20;return m}
function montar(M){
 const {K}=M,halos=nube(M,N,.62),focos=nube(M,N,.13);halos.name='Luciérnagas'
 // Lejos de setos y troncos: que siempre haya sitio para dar el salto.
 const claro=([x,z])=>{const q={x,z};for(let i=0;i<6&&M.choca(q,M.suelo(q.x,q.z)+.4,1.35);i++);return [q.x,q.z]}
 const l=CASAS.map(claro).map(([x,z],i)=>({x,z,y:.55+.75*((i*.618)%1),f:i*1.7,P:3.0+1.5*((i*.38)%1),p:new T.Vector3(x,1,z),luz:0,miedo:0,k:1}))
 const tarro=new T.Group();tarro.name='Tarro'
 const vidrio=M.prop('Tarro de cristal',({sumar})=>{const p=[[.0,.0],[.058,.0],[.066,.012],[.066,.118],[.058,.138],[.050,.146],[.050,.160]].map(([a,b])=>new T.Vector2(a,b));sumar(new T.LatheGeometry(p,26),'#ffffff');for(const [r,g,y] of [[.0615,.0046,.009],[.0600,.0034,.130],[.0500,.0034,.158]])sumar(new T.TorusGeometry(r,g,6,30).rotateX(PI/2),'#ffffff',0,y,0)},vidrioDe(M),false);vidrio.renderOrder=3
 // Hierba y una ramita, para que tengan dónde posarse.
 const hierba=M.prop('Hierba del tarro',({curva})=>{for(let i=0;i<11;i++){const a=i*2.4,r=.014+.020*((i*.37)%1),h=.050+.052*((i*.61)%1);curva(['#8fbb52','#6f9c40','#b9cc62'][i%3],.0030,[[r*cos(a),.008,r*sin(a)],[r*1.15*cos(a+.2),h*.55,r*1.15*sin(a+.2)],[(r+.014)*cos(a+.5),h,(r+.014)*sin(a+.5)]])}curva('#8a5a34',.0042,[[-.036,.010,.014],[-.006,.062,.002],[.030,.122,-.016]]);curva('#8a5a34',.0028,[[-.006,.062,.002],[-.018,.086,.014],[-.024,.104,.020]])})
 const tapa=M.prop('Tapa del tarro',({sumar})=>{sumar(new T.CylinderGeometry(.056,.056,.022,20),'#e8604a',0,.011,0);sumar(new T.TorusGeometry(.056,.004,5,20).rotateX(PI/2),'#b8412f',0,.002,0);for(let i=0;i<5;i++)sumar(new T.CylinderGeometry(.004,.004,.003,6),'#5a221a',.024*cos(i*1.256),.023,.024*sin(i*1.256))})
 const cinta=M.prop('Cuerda del tarro',({sumar,curva})=>{sumar(new T.TorusGeometry(.053,.005,6,22).rotateX(PI/2),'#e9d9b0',0,.146,0);curva('#e9d9b0',.0045,[[.05,.146,.01],[.072,.128,.02],[.070,.100,.024]])})
 const bisagra=new T.Group();bisagra.position.set(-.052,.160,0);tapa.position.x=.052;bisagra.add(tapa);tarro.add(vidrio,hierba,cinta,bisagra);tarro.luz=M.halo('#d9ff4a',.34);tarro.luz.position.y=.075;tarro.add(tarro.luz)
 const dentro=nube(M,12,.040);K.scene.remove(dentro);tarro.add(dentro);dentro.frustumCulled=false
 return {M,K,l,halos,focos,tarro,bisagra,dentro,abre:0,presas:[],ballena:null}
}
// El parpadeo: un segundo y medio de luz y otro tanto a oscuras.
const pulso=(t,o)=>{const u=((t+o.f)%o.P)/o.P;return suave(u/.12)*(1-suave((u-.44)/.12))}
function volar(dt,activa){
 const {M,K,l,halos,focos}=j,noche=suave((K.dia-.35)/.45),P=halos.geometry.attributes.position,Q=focos.geometry.attributes.position,A=halos.geometry.attributes.color,B=focos.geometry.attributes.color
 halos.visible=focos.visible=noche>.01;if(!noche)return
 const corre=K.motion.speed>3.1||!K.enSuelo
 l.forEach((o,i)=>{
  const t=K.t*.55+o.f;o.miedo=max(0,o.miedo-dt)
  if(activa&&corre&&!o.presa&&!o.miedo&&hypot(o.p.x-K.p.x,o.p.z-K.p.z)<3.4){o.miedo=4.5;j.sustos=(j.sustos||0)+1;M.sonar('hojaVuela',{x:o.p.x,z:o.p.z,fuerza:.5,tono:1.6});if(j.alAsustar)j.alAsustar()}
  const h=o.miedo>0?suave(o.miedo/.8)*suave((4.5-o.miedo)/.9):0
  v1.set(o.x+.75*sin(t*1.3)+.25*sin(t*3.1),M.suelo(o.x,o.z)+o.y+.20*sin(t*2.1)+2.4*h,o.z+.75*cos(t*1.07)+.25*cos(t*2.7))
  if(!o.fija)o.p.lerp(v1,1-exp(-3.2*dt))
  const quiere=o.presa?0:(o.miedo>0?0:pulso(K.t,o));o.luz+=(quiere-o.luz)*(1-exp(-12*dt));const b=noche*o.k*(o.luz*(1+.10*sin(K.t*31+i)))
  P.setXYZ(i,o.p.x,o.p.y,o.p.z);Q.setXYZ(i,o.p.x,o.p.y,o.p.z);co.copy(VIVA).multiplyScalar(b*.80);A.setXYZ(i,co.r,co.g,co.b);co.copy(TENUE).lerp(new T.Color('#ffffe0'),o.luz).multiplyScalar(o.presa?0:noche*(.35+1.1*o.luz));B.setXYZ(i,co.r,co.g,co.b)
 })
 P.needsUpdate=Q.needsUpdate=A.needsUpdate=B.needsUpdate=true
}
function pintarTarro(dt){
 const {tarro,dentro,bisagra,presas,K}=j,n=presas.length,P=dentro.geometry.attributes.position,Q=dentro.geometry.attributes.color;let s=0
 for(let i=0;i<12;i++){if(i>=n){Q.setXYZ(i,0,0,0);continue}const o=presas[i],t=K.t*1.4+i*2.1,a=pulso(K.t,o)*.75+.25;P.setXYZ(i,.030*sin(t*1.7),.070+.045*sin(t*1.1+i),.030*cos(t*1.3));co.copy(VIVA).multiplyScalar(a);Q.setXYZ(i,co.r,co.g,co.b);s+=a}
 P.needsUpdate=Q.needsUpdate=true;tarro.luz.material.opacity=min(.46,.13*s);tarro.luz.scale.setScalar(.34+.035*n);tarro.luz.visible=n>0
 bisagra.rotation.z=2.0*j.abre;j.salto=max(0,(j.salto||0)-dt*2.6);const e=1+.16*j.salto*sin(j.salto*14);tarro.scale.set(2-e,e,2-e)
}
const cerca=()=>{const {l,K}=j;let q=null,n=1e9;for(const o of l){if(o.presa||o.miedo>0)continue;const d=hypot(o.p.x-K.p.x,o.p.z-K.p.z)-(o.luz>.35?1.2:0);if(d<n){n=d;q=o}}return q}

// Un golpe de tarro: se agazapa, barre hasta donde está la luz, cierra y mira dentro.
function cazar(M,r){
 const {K}=M,o=cerca();if(!o)return
 const bien=o.luz>.30&&M.dist(o.p)<1.9,s={t:0,o},g0=atan2(o.p.x-K.p.x,o.p.z-K.p.z)
 // De perfil, por el lado que pille más a mano y con sitio detrás.
 const C=atan2(K.camera.position.x-K.p.x,K.camera.position.z-K.p.z),lado=sin(C-g0)<0?-1:1,ang=M.despejado(K.p.x,K.p.z,g0+1.12*lado+PI,2.7)+PI
 K.motor({s,despeja:0,avanzar(dt){
  s.t+=dt;const T0=.40,g=atan2(o.p.x-K.p.x,o.p.z-K.p.z),d=max(.001,M.dist(o.p));if(s.t<T0)K.rumbo+=M.vuelta(g-.10-K.rumbo)*(1-exp(-16*dt));o.fija=s.t<T0+.1&&bien
  if(s.t>.14&&s.t<T0&&d>.60){const v=min(dt*4.2,d-.60);v1.set(K.p.x+sin(g)*v,K.p.y,K.p.z+cos(g)*v);M.choca(v1,K.p.y+.02,.24);K.p.x=v1.x;K.p.z=v1.z}
  K.p.y=M.suelo(K.p.x,K.p.z)
  if(s.t>.15&&!s.zas){s.zas=true;M.sonar('zas',{tono:1.25,fuerza:.55})}
  if(s.t>=T0&&!s.hecho){s.hecho=true
   if(bien){o.presa=true;o.fija=false;j.presas.push(o);j.salto=1;M.sonar('tarro');M.sonar('chispita',{delay:.07,tono:2**([0,2,4,7,9,12,14,16][min(7,r.e.n)]/12)*.75});K.golpe(.025);r.suma();s.bien=true;if(!M.quieto)M.camaraLenta(.30,.10)}
   else{o.miedo=4.5;M.sonar('tarro',{tono:.85,fuerza:.6});r.e.datos.f=(r.e.datos.f||0)+1}}
  const fin=s.bien?1.75:1.35;if(s.t>fin){K.soltar();return 'idle'}
  const pre=suave(s.t/.15)*(1-suave((s.t-.16)/.12)),da=suave((s.t-.17)/.17)*(1-suave((s.t-.62)/.28)),ve=suave((s.t-.70)/.26)*(1-suave((s.t-fin+.24)/.22)),alza=min(1.30,max(.42,o.presa?s.alza:s.alza=o.p.y-K.p.y)),baja=1-suave((alza-.55)/.5),va=max(da,ve),nada=s.bien?0:ve
  j.abre=max(suave(s.t/.1)*(1-suave((s.t-T0+.02)/.05)),nada*.8*(1-suave((s.t-1.1)/.15)));s.va=va;s.ve=ve
  M.cuerpo({agacha:.42*pre+.58*da*baja+.12*da,inclina:.10*pre+.20*da+.22*da*baja+.06*ve,giro:.42*pre-.30*da,nuca:.20*ve-.10*da,vuelve:-.10*ve,tuerce:.10*ve*(s.bien?1:-1),cadera:.12*pre-.12*da,pies:[{z:.13*da},{z:-.08*da,punta:.32*da}],
   cara:{ceja:.30*pre+.5*da+.7*ve*(s.bien?1:.6),aprieta:.65*max(pre,da)*(1-ve),contenta:s.bien?1.25*ve:0,pasma:s.bien?.42*ve*(1-suave((s.t-1.15)/.3)):.25*nada,tuerce:.8*nada},
   mano:q=>q>0?{k:1,x:mez(mez(.115,.29,pre),mez(.05,.045,ve),va),y:mez(mez(.70,.92,pre),mez(alza-.075,.865,ve),va),z:mez(mez(.215,-.02,pre),mez(.36,.300,ve),va),rx:mez(-.55,-1.0,da),ry:0,forma:'vaso',fuera:.75,alza:-.55,frente:-.45}
    :{k:max(va,pre*.6),x:mez(-.24,mez(-.02,-.06,ve),va),y:mez(.84,mez(alza+.05,.995,ve),va),z:mez(.20,mez(.38,.290,ve),va),rx:mez(-1.0,-1.5,va),forma:'abierta',fuera:.8,alza:-.5,frente:-.4}})
  return 'idle'},
  encuadrar(a,dt){const alto=K.camera.aspect<1,ve=s.ve||0,h=K.p.y
   M.orbita(s,{foco:[K.p.x+sin(g0)*.24*(1-ve),h+mez(.86,1.02,ve),K.p.z+cos(g0)*.24*(1-ve)],ang:ang-.40*lado*ve,dist:mez(alto?3.1:2.6,alto?2.2:1.75,ve),alto:mez(.34,.10,ve),fov:mez(alto?56:44,alto?50:38,ve),dt,k:s.t<.75?6:4.2})},
  cerrar(){o.fija=false;j.abre=0;K.lente();enMarcha(M)},tecla(){}
 },'')
}
// El tarro en la mano izquierda, por delante, mientras se anda.
const enMarcha=M=>M.cuerpo({mano:q=>q>0?{k:1,x:.115,y:.70+.010*sin(M.t*9)*min(1,M.K.motion.speed),z:.215,rx:-.55,forma:'vaso',fuera:.75,alza:-.6,frente:-.45}:null})
function coger(M,si){j.pase=null;if(si){const m=M.mano('yo',1);m.add(j.tarro);j.tarro.position.set(0,-.115,.012);j.tarro.rotation.set(.55,0,0);j.tarro.visible=true;enMarcha(M)}else{M.quitar(j.tarro);M.cuerpo(null)}}
// Mientras espera lo tiene Ada, entre las dos manos; de vez en cuando se lo acerca a los ojos y mira a través del cristal.
const ADA=14,T1=.42,T2=.66,T3=1.36,T4=1.64,SITIO={alto:-.080,lejos:.052}
const entre=(yo,k,x,y,z)=>q=>({k,x:q*x,y,z,rx:yo?0:-1.72,ry:q*1.5,rz:yo?-q*1.72:0,forma:'vaso',fuera:.8,alza:-.5})
function posa(M,o){M.pose(ADA,o);j.suya=o}
function sueltaAda(M){if(j.suya&&M.vecino(ADA).pose.encargo===j.suya)M.pose(ADA,null);j.suya=null}
function laTiene(M,dt,lejos=0){
 const b=M.vecino(ADA),e=b.eyes/1.105,c=(M.K.t*.115)%1,mira=M.hablaCon()||lejos?0:suave((c-.5)/.05)*(1-suave((c-.78)/.05));j.asoma=M.hacia(j.asoma||0,mira,6,dt)
 const u=j.asoma,f=lejos;posa(M,{inclina:.05*u+.13*f,nuca:.10*(1-u)*(1-f),mano:entre(false,1,.100,(.690+.245*u+.090*f)*e,(.205+.045*u+.215*f)*e)});M.entreManos(ADA,j.tarro,SITIO);j.tarro.visible=true}
// De sus manos a las tuyas: se alarga, se coge con las dos, se mira dentro y a la izquierda.
function pasa(M,dt){
 const s=j.pase,{K}=M,t=s.t+=dt,o=j.tarro
 if(K.motion.speed>.5||K.activo||K.enBici||K.nadando){sueltaAda(M);coger(M,true);return}
 const pide=suave(t/.34),alto=suave((t-T2)/.26)*(1-suave((t-T3)/.22)),deja=suave((t-T3)/(T4-T3)),x=mez(.140,.100,suave((t-T1)/.14)),y=.720+.255*alto,z=.300-.045*alto,ms=entre(true,pide,x,y,z)
 M.cuerpo({inclina:.07*pide*(1-alto)*(1-deja)-.03*alto,nuca:.05*(1-alto)*(1-deja),cara:{pasma:.45*alto,contenta:.5*pide+.5*deja,ceja:.5*alto},vista:alto>.02?M.vista(...o.getWorldPosition(v2).toArray()).map(q=>q*alto):undefined,mano:q=>{const a=ms(q);if(!deja)return a
  if(q<0)return {...a,k:1-deja};return {k:1,x:mez(a.x,.115,deja),y:mez(a.y,.70,deja),z:mez(a.z,.215,deja),rx:mez(a.rx,-.55,deja),ry:mez(a.ry,0,deja),rz:mez(a.rz,0,deja),forma:'vaso',fuera:.75,alza:-.6}}})
 if(t<T1){laTiene(M,dt,suave(t/T1));return}
 if(!s.p){s.p=o.getWorldPosition(new T.Vector3());s.q=o.getWorldQuaternion(new T.Quaternion());M.sonar('tarro',{tono:1.05,fuerza:.7});j.salto=.6}
 const f=1-suave((t-T1)/.26),e=M.vecino(ADA).eyes/1.105;if(f>.01)posa(M,{inclina:.13*f,mano:entre(false,f,.125,.78*e,.41*e)});else if(j.suya)sueltaAda(M)
 if(t<T3){M.entreManos('yo',o,SITIO);const u=suave((t-T1)/(T2-T1));if(u<1){const P=o.parent;q1.copy(o.quaternion);P.getWorldQuaternion(q2).invert().multiply(s.q);o.quaternion.slerpQuaternions(q2,q1,u);o.position.lerpVectors(P.worldToLocal(v2.copy(s.p)),v1.copy(o.position),u)}
  else if(!s.mira){s.mira=true;M.sonar('tarro',{tono:1.35,fuerza:.35})}return}
 if(!s.l){M.mano('yo',1).attach(o);s.l=o.position.clone();s.r=o.quaternion.clone()}
 o.position.lerpVectors(s.l,v1.set(0,-.115,.012),deja);o.quaternion.slerpQuaternions(s.r,q1.setFromEuler(eu.set(.55,0,0)),deja)
 if(t>T4)coger(M,true)
}

// Soltarlas: suben en espiral, se colocan en los trazos de una ballena, nada un poco y se va a las estrellas.
const CX=248.4,CZ=261.6
function soltarlas(M,r){
 const {K}=M,V=K.camera.aspect<1,YO=V?[247.75,270.5]:[247.0,270.5],ADA=V?[249.65,270.2]:[250.4,270.3],s={t:0},CY=M.suelo(CX,CZ)+4.25,ax=[1,0]
 const pun=enPuntos(d=>SITIOS.ballena(d,30,40,1),NB,{semilla:3}).map(([x,y])=>[(x-34)/32*3.9,-(y-33)/32*3.9]);j.ballena={halos:nube(M,NB,1.15),focos:nube(M,NB,.36),p:pun.map((q,i)=>({q,p:new T.Vector3(),sale:1.75+1.9*(i/NB)+.35*random(),f:random()*6,de:i<8?null:[CX+(random()-.5)*20,M.suelo(CX,CZ)+.5+random()*1.6,CZ+(random()-.5)*15]}))}
 M.dice(14,'Ahora. Ábrelo.',{dur:1.4});M.ir(14,...ADA,{v:1.6,mira:null,al:b=>Object.assign(b.orden,{espera:true,mira:{x:CX,z:CZ}})})
 const motor={s,cine:true,despeja:0,vecino:M.vecino(14),avanzar(dt){
  s.t+=dt;const d=hypot(YO[0]-K.p.x,YO[1]-K.p.z),lejos=d>.06;if(lejos){const g=atan2(YO[0]-K.p.x,YO[1]-K.p.z),v=min(d,dt*1.9);K.p.x+=sin(g)*v;K.p.z+=cos(g)*v;K.rumbo+=M.vuelta(g-K.rumbo)*(1-exp(-9*dt));K.anda(v/dt,dt)}
  else K.rumbo+=M.vuelta(atan2(CX-K.p.x,CZ-K.p.z)-K.rumbo)*(1-exp(-7*dt))
  if(lejos&&s.t>1.2)s.t=1.2;K.p.y=M.suelo(K.p.x,K.p.z)
  const u=suave((s.t-1.0)/.45);j.abre=suave((s.t-1.62)/.12)
  if(s.t>1.66&&!s.abre){s.abre=true;M.sonar('tarro',{tono:1.2});M.sonar('musica-luciernagas',{dura:7});for(let i=0;i<8;i++)M.sonar('chispita',{delay:.1+.14*i,tono:.8+.09*i,fuerza:.6});j.presas=[]}
  const baja=suave((s.t-3.4)/.9),oh=suave((s.t-2.0)/.7);M.cuerpo({nuca:-.40*oh,inclina:-.05*u,cara:{pasma:.55*oh*(1-suave((s.t-5.2)/.8)),ceja:.6*oh,contenta:1.3*suave((s.t-4.8)/.8)},
   mano:q=>({k:mez(u,q>0?.9:.0,baja),x:q*mez(.075,.13,baja),y:mez(1.02,.66,baja),z:mez(.30,.22,baja),rx:mez(-.9,-.5,baja),forma:'vaso',fuera:.8,alza:-.5,frente:-.4})})
  if(s.t>2.4&&!s.oh){s.oh=true;M.mirad({x:CX,y:CY+.6,z:CZ},{s:8.6,r:24,menos:[14]});M.gesto(14,'puntillas',3);M.humor(14,{sorpresa:.8})}if(s.t>5.2&&!s.oh2){s.oh2=true;M.dice(14,'¡Es la ballena!',{dur:1.8});M.gesto(14,'manos',2.4)}
  dibujarBallena(dt,s,[CX,CY,CZ],ax)
  if(s.t>12&&!s.fin){s.fin=true;K.soltar();r.fin({oro:!(r.e.datos.f>0)&&!(r.e.datos.sustos>0)})}
  return 'idle'},
  encuadrar(a,dt){const ver=K.camera.aspect<1,t=s.t,y=M.suelo(...YO)
   // Tres planos: el tarro, la ballena entera y las caras alumbradas por ella.
   if(t<1.9){if(s.pl!==1){s.pl=1;s.orb=null}M.orbita(s,{foco:[K.p.x,K.p.y+.98,K.p.z],ang:atan2(CX-K.p.x,CZ-K.p.z)+.62,dist:ver?2.3:1.9,alto:.16,fov:ver?50:42,dt,k:4})}
   else if(t<7.9||t>10){if(s.pl!==2&&!(t>10&&s.pl===4)){s.pl=t>10?4:2;M.ojoNuevo=true}const w=suave((t-1.9)/5);M.camara([mez(249.3,248.75,w),y+mez(1.15,.70,w),mez(274.4,ver?277.2:275.2,w)],[mez(248.6,248.55,w),y+mez(2.0,ver?2.5:2.75,w)+(t>10?1.3*suave((t-10)/1.6):0),263],{fov:ver?72:56,dt,k:3})
    if(t>2.6)M.alumbra(.55*(1-suave((t-10.4)/1.2)),'#dcff8a',[0,.55,-1])}
   else{if(s.pl!==3){s.pl=3;M.ojoNuevo=true}const w=suave((t-7.9)/2);M.camara([248.7+.25*w,y+1.10,ver?265.0:266.9],[248.7,y+1.10,270.4],{fov:ver?70:44,dt,k:4});M.alumbra(.8+.12*sin(K.t*5),'#dcff8a',[.1,.7,-1])}},
  cerrar(){K.lente();M.cuerpo(null)},tecla(){}}
 K.motor(motor,'')
}
function dibujarBallena(dt,s,[CX,CY,CZ],ax){
 const {K,tarro}=j,{halos,focos,p}=j.ballena,P=halos.geometry.attributes.position,Q=focos.geometry.attributes.position,A=halos.geometry.attributes.color,B=focos.geometry.attributes.color,t=s.t,adios=suave((t-10.2)/1.7)
 tarro.getWorldPosition(v2);const nada=max(0,t-5.2)
 p.forEach((o,i)=>{
  const u=suave((t-o.sale)/2.1);if(u<=0){if(o.de)o.p.set(...o.de);else o.p.copy(v2).setY(v2.y+.1)}
  // La cola bate y el cuerpo ondula cuando ya está hecha.
  const [qx,qy]=o.q,onda=.13*sin(nada*2.3+qx*.75)*suave((qx+2.6)/4)*min(1,nada),xx=qx-.30*min(1,nada)*sin(nada*.55),yy=qy+onda+.10*sin(nada*1.1)
  v1.set(CX+ax[0]*xx,CY+yy,CZ+ax[1]*xx);const g=u*(1-u)*4,a=o.f+t*2.4;v1.x+=g*.9*cos(a);v1.y+=g*.4*sin(a*1.3);v1.z+=g*.9*sin(a)
  if(adios){const e=adios*adios;v1.x+=e*(4.5*sin(o.f*3));v1.y+=e*(7+3.5*sin(o.f*5));v1.z-=e*(3+3*cos(o.f*3))}
  if(u>0)o.p.lerp(v1,1-exp(-dt*mez(4,11,u)));const luz=(o.de?suave((t-o.sale+.6)/.5):t>1.7?1:0)*(1-adios)*(.82+.18*sin(t*6+o.f*4))
  P.setXYZ(i,o.p.x,o.p.y,o.p.z);Q.setXYZ(i,o.p.x,o.p.y,o.p.z);co.copy(VIVA).multiplyScalar(luz*.42);A.setXYZ(i,co.r,co.g,co.b);co.set('#fdffd0').multiplyScalar(luz);B.setXYZ(i,co.r,co.g,co.b)})
 P.needsUpdate=Q.needsUpdate=A.needsUpdate=B.needsUpdate=true
}
export default {
 id:'luciernagas',titulo:'Un tarro de luces',de:14,donde:'El cruce del pinar, al atardecer',picto:'tarro',semilla:23,meta:8,manual:true,siempre:true,hora:'tarde',espera:true,
 puesto:{x:X,z:Z,rumbo:2.7},llama:'Chsss… Ven, mira.',
 pide:[{t:'Hay luciérnagas. Hacía años que no veía.',g:'asoma'},{t:'Coge el tarro. Solo cuando se enciendan, y sin correr.',g:'ofrece'}],
 recuerda:(M,e)=>e.n>=8?'¡Cuántas! ¿Las soltamos?':'Espera a que se enciendan. Sin prisa.',
 alRecordar(M,e,r){if(e.n>=8)soltarlas(M,r)},
 gesto:'abraza',alegria:'abraza',dato:e=>e.oro?'Sin asustar a ninguna':'',
 icono:d=>{O.tarro(d,32,37,.94)},
 paso:d=>{luciernaga(d,32,34,11);d.linea('M26 27Q32 22 38 27',{g:1.6})},
 dibujo:d=>{cielo(d,'#4a5596',.74);luna(d,288,30,13);suelo(d,'#6d6a58',.74);pino(d,30,196,168);pino(d,292,200,150);pino(d,246,184,92)
  d.en(166,64,1.75,d=>{const l=[];SITIOS.ballena({...d,forma:p=>(l.push(p),d),linea:p=>(l.push(p),d),punto:()=>d,en:(x,y,k,f)=>f({forma(p){l.push(p);return this},linea(p){l.push(p);return this},punto(){return this}})},0,0,1);for(const p of l)d.linea(p,{g:1.5,c:'#ffe98a',a:.8})})
  monigote(d,'yo',{x:128,y:228,h:112,cara:'asombro',mi:[-14,-52],md:[14,-52]});O.tarro(d,128,168,.62);monigote(d,14,{x:206,y:228,h:124,cara:'risa',mi:[-20,-44],md:[28,-72]})
  for(const [x,y] of [[60,96],[84,140],[228,120],[262,150],[104,34],[46,60],[186,140],[150,130]])luciernaga(d,x,y,4.6)},
 musica:{aire:'nana',ritmo:92,acordes:'C Am F G C',timbre:'celesta',melodia:'E5 1, G5 1, C6 1, B5 1, A5 1, E5 1, F5 1, A5 1, C6 1, D6 1, B5 1, G5 1, C6 3'},
 preparar(M){j=montar(M)},
 empezar(M,e,r,vuelve){M.cierraNoche({x:X,z:Z});j.presas=j.l.slice(0,e.n);j.presas.forEach(o=>o.presa=true);j.ballena=null;j.sustos=0;j.alAsustar=()=>{e.datos.sustos=(e.datos.sustos||0)+1}
  if(!vuelve&&j.suya&&M.dist(M.vecino(ADA).p)<2.6){j.pase={t:0};M.aguanta(T4)}else{sueltaAda(M);coger(M,true)}
  r.brilla=()=>j.presa?.luz>.6
  r.caza=M.sitio({x:0,z:-999,r:1.75,prio:-3,altura:1.25,texto:'Cazar',icono:'tarro',permite:()=>r.activa&&e.n<8&&!!j.presa&&!j.pase,usa:()=>cazar(M,r)})},
 tick(dt,M,e,r){
  if(j.pase)pasa(M,dt)
  volar(dt,true);pintarTarro(dt);const o=cerca(),K=M.K;j.presa=o&&hypot(o.p.x-K.p.x,o.p.z-K.p.z)<2.2?o:null;if(o){r.caza.x=o.p.x;r.caza.z=o.p.z;r.caza.altura=o.p.y-M.suelo(o.p.x,o.p.z)+.2}
  if(e.n>=8&&!r.lleno){r.lleno=true;M.dice(14,'¡Ven, que las soltamos!',{tarda:.6})}
  if(K.dia<.4&&!K.ocupada){K.anochecer(true);M.cierraNoche({x:X,z:Z})}},
 fondo(dt,M,e,r){if(!j)return;volar(dt,false);
  const o=M.vecino(ADA).orden;if(e.estado<2&&!r.ocupa&&M.dueno(ADA)==='luciernagas'&&(o?.espera||o?.vuelve)){laTiene(M,dt);pintarTarro(dt)}else if(j.suya){sueltaAda(M);M.quitar(j.tarro)}
  if(j.ballena&&!j.ballena.quita){j.ballena.quita=true;const b=j.ballena;M.luego(.1,()=>{M.quitar(b.halos);M.quitar(b.focos)})}},
 objetivo(M,e){if(e.n>=8)return M.dist({x:X,z:Z})>3?{x:X,z:Z,nombre:'Ada'}:null;const o=cerca();return o&&M.dist(o.p)>14?{x:o.p.x,z:o.p.z,nombre:'Luciérnagas'}:null},
 acabar(M,e,r){r.caza?.quitar();r.caza=null;r.lleno=false;coger(M,false);j.l.forEach(o=>{o.presa=false;o.k=1});j.presas=[];j.alAsustar=null},
 limpiar(M){if(!j)return;j.pase=null;sueltaAda(M);M.quitar(j.tarro);if(j.ballena){j.M.quitar(j.ballena.halos);j.M.quitar(j.ballena.focos);j.ballena=null}}
}
