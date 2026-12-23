// Las chapas: tiradas por el camping, cada una a su manera. Se cogen sin dejar de andar: saltan del
// pie, de la mano o de la rueda, se cazan al vuelo y cada dibujo tiene su propio gesto (GESTOS).
import * as T from 'three'
import {chapa3D} from '../../coleccion.js'
import {sombraBlanda} from '../bichos/util.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,sqrt}=Math,TAU=2*PI
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mz=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v)),tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
// Tamaño en el suelo, radio ya reducido, hasta dónde se ve, y a qué distancia se coge.
const E=.52,R=.19*E,VE=46,COGE=1.16,RUEDA=1.48,IMAN=4.5
// La tonada de las chapas: 28 notas, cuatro frases de siete. Cada chapa trae la suya.
export const TONADA=[72,76,79,81,79,76,74, 76,79,84,83,81,79,76, 77,81,84,81,79,76,72, 74,77,76,74,79,71,72]
export function tocar(M,n,{desde}={}){// de la primera de su frase hasta la que se acaba de coger
 const i0=desde??(n-1)-(n-1)%7;for(let i=i0;i<n;i++){const u=i===n-1;M.sonar('kalimba',{tono:2**((TONADA[i]-76)/12),fuerza:u?1:.62,delay:(i-i0)*.115});if(u)M.sonar('kalimba',{tono:2**((TONADA[i]-76-(n%7?5:12))/12),fuerza:.42,delay:(i-i0)*.115+.012})}}

// ── Cómo está puesta cada una ──
// `sale`: de cuánto tumbada (0, boca arriba; 90, de pie). `hunde`: lo que se mete en el suelo.
const PUESTAS={
 suelta:{sale:27,hunde:.004,con:null},
 canto:{sale:56,hunde:.006,con:M=>{const m=M.prop('Canto de chapa',({bola})=>{bola('#b9ad98',0,.034,0,.062,.045,.050);bola('#a3967f',.052,.018,.022,.028,.022,.026);bola('#cbbfa9',-.02,.062,.008,.030,.016,.026)});m.position.set(-.01,-.004,-.066);return m}},
 pina:{sale:52,hunde:.006,con:M=>{const m=M.prop('Piñita de chapa',({sumar,tubo})=>{for(let i=0;i<46;i++){const u=i/45,a=i*2.399,r=.040*sin(PI*min(.97,.16+.80*u)),x=-.075+.15*u;sumar(new T.ConeGeometry(.0165*(1.15-.5*u),.030,4).scale(1,1,.55).rotateX(PI/2+.5).rotateY(0),i%3?'#8a5a34':'#a8713f',sin(a)*r,x,cos(a)*r)}tubo('#5d3b20',.020,[0,-.07,0],[0,.066,0],7)});m.rotation.set(0,0,PI/2-.05);m.position.set(0,.036,-.072);return m}},
 clavada:{sale:79,hunde:.052,con:M=>{const m=M.prop('Terrones de chapa',({bola})=>{for(let i=0;i<15;i++){const a=i*2.4,r=.055+.045*((i*7)%5)/5;bola(['#a9844f','#8f6c3e','#bd9a63'][i%3],sin(a)*r*1.25,.004,cos(a)*r*.62,.013+.009*((i*3)%4)/4,.009+.007*((i*5)%3)/3,.013)}});return m}},
 agujas:{sale:19,hunde:.002,con:M=>{const m=M.prop('Agujas sobre la chapa',({curva})=>{for(const [x0,z0,x1,z1,y,c] of [[-.15,-.03,.13,.045,.052,'#a8753c'],[-.10,.09,.09,-.10,.060,'#8c5c2b'],[-.02,-.13,.055,.13,.056,'#b98647'],[.12,-.07,-.13,.065,.066,'#9b6a35']])curva(c,.0034,[[x0,.010,z0],[(x0+x1)/2,y,(z0+z1)/2],[x1,.012,z1]],10)});return m}}
}
// Por el orden del álbum; las dos primeras se ven bien desde el camino.
const COMO=['canto','suelta','pina','agujas','clavada','canto','suelta','pina','clavada','agujas','canto','suelta','agujas','clavada','pina','suelta','canto','agujas','suelta','clavada','suelta','agujas','canto','suelta','clavada','canto','agujas','clavada']
// Las que huelen a refresco tienen visita.
const HORMIGAS={naranja:1,flor:1}

// ── Lo que hace con cada una ──
const pose=(x,y,z,rx=-2.4,ry=0,rz=0,forma='pinza',fuera=.9,alza=-.2)=>({k:1,x,y,z,rx,ry,rz,forma,fuera,alza})
const entreP=(a,b,f)=>{if(!a)return b&&{...b,k:b.k*f};if(!b)return {...a,k:a.k*(1-f)};const r={...(f<.5?a:b)};for(const n of ['k','x','y','z','rx','ry','rz','fuera','alza'])r[n]=mz(a[n]??0,b[n]??0,f);return r}
const PECHO=pose(-.125,1.03,.31,-2.35),ALTO=pose(-.36,1.27,.02,-3.0,0,.62,'pinza',1.2,.5)
// Lo mismo, pero hacia un lado: `a` radianes alrededor de su eje, y un poco más lejos del cuerpo.
const gira1=([x,y,z,...r],a=0)=>{const l=1+.30*min(1,abs(a)),c=cos(a),s=sin(a);return [(x*c+z*s)*l,y,(z*c-x*s)*l,...r]}
const giraP=(p,a)=>{if(!p||!a)return p;const [x,y,z]=gira1([p.x,p.y,p.z],a);return {...p,x,y,z,ry:p.ry+a*.8}}
// t: segundos desde que la tiene; k: lo metido que está el gesto; c: hacia qué lado queda la cámara (-1 derecha, 1 izquierda).
// `mano` es la derecha, `otra` la izquierda, y `sitio` dónde va la chapa si no es en la mano.
const GESTOS={
 // Tapa el sol con ella.
 sol:{dur:1.05,hace:(t,k)=>({nuca:-.34*k,inclina:-.10*k,ladea:.06*k,tuerce:-.10*k,cara:{sesga:.9*k,aprieta:.45*k,contenta:.9*k},mano:pose(-.17,1.335,.17+.006*sin(t*9),-2.75,0,.10,'pinza',.95,.4),otra:pose(.215,1.21,.24,-2.1,-.7,-.9,'abierta',1.1,.1)})},
 // La huele: hoy todo huele a pino.
 pino:{dur:1.15,hace(t,k){const a=sv((t-.12)/.42),e=sv((t-.62)/.22);return {inclina:mz(.07,-.09,a)*k,nuca:(-.04-.12*a+.16*e)*k,cara:{cierra:a*(1-sv((t-.95)/.15)),ceja:.7*a,contenta:.4+.9*e,hincha:.10*a*(1-e)},mano:pose(-.055,1.085,.325,-2.55,.25,.1,'pinza',.95,0)}}},
 // La muerde, a ver si es de verdad.
 naranja:{dur:.95,hace(t,k,{una,suena}){const m=tramo(t,.08,.20,.40,.52),ay=tramo(t,.40,.48,.80,.95);if(t>.20&&una('clac'))suena('tapon');return {inclina:.05*m,nuca:-.10*m+.06*ay,tuerce:-.12*m+.10*ay*sin(t*30)*.5,cara:{aprieta:.95*m+.5*ay,pasma:.30*ay,sesga:.6*ay,contenta:.7*(1-m)*(1-ay)},mano:entreP(PECHO,pose(-.050,1.115,.352,-2.45,.1,.2,'pinza',.95,0),m),otra:ay>.02?{...pose(.10,1.13,.30,-2.5,-.4,-.3,'abierta',.9,0),k:ay}:null}}},
 // Surfea con la mano.
 ola:{dur:1.10,hace(t,k){const f=t*8.6;return {lado:.030*sin(f*.5)*k,ladea:.10*sin(f*.5)*k,giro:-.16*k,vuelve:-.10*k,cara:{contenta:1.2*k,ceja:.5*k},mano:pose(-.25,1.05+.085*sin(f),.24+.04*cos(f),-1.55+.55*cos(f),.3,0,'pinza',1.1,.2)}}},
 // Un bostezo como una casa.
 luna:{dur:1.35,hace(t,k){const b=tramo(t,.10,.42,.85,1.15);return {inclina:-.10*b,nuca:-.20*b,tuerce:.06*b,cara:{bosteza:b,cierra:.9*b,ceja:.5*b,contenta:.5*(1-b)},mano:pose(mz(-.13,-.085,b),mz(1.03,1.10,b),mz(.31,.345,b),-2.5,.35,0,'pinza',.9,.1),otra:{...pose(.27,1.30,.02,-2.9,0,-.4,'cuenco',1.2,.5),k:b}}}},
 // Brazo en ala, y a planear.
 gaviota:{dur:1.35,hace(t,k){const a=.30*sin(t*5.2);return {ladea:a*.9*k,lado:-.02*a*k,inclina:.14*k,tuerce:-a*.5*k,cara:{contenta:1.3*k,ceja:.7*k,risa:.35*k},mano:pose(-.40,1.03+.22*a,.06,-1.3,0,1.25,'pinza',1.3,.4),otra:pose(.40,1.03-.22*a,.06,-1.3,0,-1.25,'abierta',1.3,.4)}}},
 // La hace bailar en la punta del dedo.
 montaña:{dur:1.35,hace(t,k){const v=.012*sin(t*13);return {nuca:-.10*k,vuelve:-.20*k,tuerce:.09*sin(t*6.5)*k,lado:-v,cara:{ceja:.8*k,saca:.7*k,contenta:.5*k},mano:pose(-.20+v,1.12+.01*sin(t*17),.29,-3.0,0,.05,'indice',.95,.2),gira:{en:[-.20+v*1.6,1.285+.01*sin(t*17),.315],vel:21*exp(-t*.9),cae:.16+.12*t}}}},
 // Dos toques de cabeza.
 pelota:{dur:1.05,hace(t,k,{una,suena}){const n=.42,f=t/n,i=f|0,u=f-i,b=i<2;if(b&&una('b'+i))suena('clonc',{tono:1+.12*i,fuerza:.8});const h=b?.40*4*u*(1-u):0,q=exp(-u*n*13);return {agacha:.10*q*(b?1:0),nuca:(-.30-.10*(1-q))*k,inclina:-.10*k,cara:{ceja:.8*k,aprieta:.5*q,contenta:.8*k},mano:entreP(pose(-.30,.98,.16,-1.9,0,.6,'abierta',1.2,.3),pose(-.20,1.28,.17,-2.8,0,.1,'cuenco',1,.4),sv((t-.66)/.14)),otra:pose(.30,.98,.16,-1.9,0,-.6,'abierta',1.2,.3),sitio:b?[0,1.625+h,.045,u*(i?1:-1)]:null}}},
 // Cadera a un lado, manos al otro.
 palmera:{dur:1.45,hace(t,k){const f=t*8.4,a=sin(f),l=t<.72?-1:1,x=mz(-1,1,sv((t-.60)/.22)),o=q=>pose(x*.20+q*.075+.03*sin(f+q),1.06+.045*sin(f*1.0+q*1.4),.26,-1.7+.35*sin(f+q),0,x*.35,'abierta',1,.1);return {cadera:.20*a*k,lado:.040*a*k,ladea:-.09*a*k,vuelve:x*.34*k,tuerce:.06*a*k,cara:{contenta:1.3*k,cierra:.35*k,ceja:.4*k},mano:{...o(-1),forma:'pinza'},otra:o(1)}}},
 // Entre dos manos, con mar de fondo.
 barco:{dur:1.30,hace(t,k){const a=sin(t*5.6);return {ladea:.10*a*k,lado:.028*a*k,nuca:.10*k,tuerce:-.10*a*k,cara:{contenta:1*k,ceja:.6*k,tararea:.6*k},mano:pose(-.075+.05*a,1.02-.028*a+.02*abs(a),.33,-1.75,.2,-.30*a,'cuenco',.6,-.5),otra:pose(.075+.05*a,1.02+.028*a+.02*abs(a),.33,-1.75,-.2,-.30*a,'cuenco',.6,-.5),sitio:[.05*a,1.085+.02*abs(a),.375,0,-.30*a]}}},
 // Sopla hacia arriba y la chapa se queda en el chorro.
 ballena:{dur:1.55,hace(t,k,{una,suena,echa}){const s=tramo(t,.20,.34,1.05,1.20),h=.30*s+.028*sin(t*21)*s;if(t>.22&&una('sopla'))suena('soplido',{fuerza:1.5,tono:1.25});if(s>.6)echa([0,1.30,.24]);return {nuca:-.46*max(k*.6,s),inclina:-.12*s,cara:{hincha:.9*s*(.6+.4*sin(t*24)),pasma:.4*s,ceja:.7*k,contenta:.8*(1-s)},mano:entreP(pose(-.060,1.13,.33,-2.5,.2,0,'pinza',.9,0),pose(-.20,1.24,.26,-2.7,0,.1,'cuenco',1,.2),sv((t-.22)/.14)),otra:s>.02?{...pose(.27,.98,.17,-1.9,0,-.6,'abierta',1.2,.3),k:s}:null,sitio:s>.03?[.012*sin(t*9),1.36+h,.30,t*9]:null}}},
 // A la oreja, como una flor.
 flor:{dur:1.30,hace(t,k){const o=sv((t-.10)/.24),a=sv((t-.62)/.18);return {ladea:-.05*k,tuerce:(.17*o-.30*a)*k,vuelve:.26*a*k,cara:{cierra:.35*a,contenta:.6+.8*a,ceja:.6*a},mano:entreP(PECHO,pose(-.255,1.225,.155,-2.95,.5,.35,'pinza',1.1,.3),o*(1-sv((t-.95)/.2)*.5)),sitio:o>.96?'oreja':null}}},
 // En el pecho, de sheriff.
 estrella:{dur:1.45,hace(t,k,{una,suena}){const o=sv((t-.08)/.20),a=sv((t-.42)/.18);if(t>.28&&una('chapa'))suena('chapita',{tono:.8});return {inclina:-.09*a*k,ladea:.05*a*k,cadera:.10*a,nuca:-.07*a,tuerce:-.07*a,cara:{ceja:-.35*a,arquea:.9*a,contenta:.9*a,sesga:.3*a},mano:entreP(entreP(PECHO,pose(-.055,.925,.245,-1.75,.6,.2,'pinza',.9,-.4),o),pose(-.215,.645,.055,-.3,.9,-.9,'reposo',1.4,-.2),a),otra:{...pose(.215,.645,.055,-.3,-.9,.9,'reposo',1.4,-.2),k:a},sitio:o>.96?'pecho':null}}},
 // Nada de lado a lado.
 pez:{dur:1.20,hace(t,k){const f=t*11,a=sin(f);return {giro:.10*a*k,vuelve:-.10*a*k,cara:{pasma:.55*k*(.6+.4*sin(f*1.0)),ceja:.8*k,sesga:.25*a},mano:pose(-.11+.115*sin(f*.55),1.03+.03*sin(f*.55+1),.36,-1.95,.75*cos(f*.55),.5*a,'pinza',.9,-.2),otra:pose(.235,1.12+.02*a,.12,-2.5,.8,-.5+.45*a,'abierta',1.1,.2)}}}
}
// Cómo la caza: [cuánto tarda en llegar, lo que sube de más, dónde se encuentran]
const CAZAS={
 alta:{T:.62,arco:1.02,en:[-.215,1.43,.125],brazo:pose(-.215,1.33,.125,-3.0,0,.1,'abierta',1,.5)},
 malabar:{T:.52,arco:.86,en:[-.155,1.17,.35],brazo:pose(-.155,1.06,.33,-1.7,.2,0,'cuenco',.8,-.3),bote:.34},
 cabeza:{T:.56,arco:1.05,en:[0,1.63,.03],brazo:pose(-.30,.96,.16,-1.9,0,.6,'abierta',1.2,.2),bote:.36},
 palmas:{T:.60,arco:.94,en:[0,1.16,.37],brazo:pose(-.15,1.07,.33,-2.2,.9,0,'abierta',1,-.1),dos:true},
 espalda:{T:.66,arco:1.16,en:[-.07,.80,-.25],brazo:pose(-.10,.80,-.17,.35,.6,.5,'cuenco',1.5,.2)}
}
const ORDEN=['alta','malabar','palmas','cabeza','alta','espalda','malabar']

export function crearChapas(K,M){
 const capa=new T.Group();capa.name='Chapas';K.capa.add(capa)
 const L=K.hallazgos.filter(h=>h.tipo==='chapa').map((h,i)=>({h,i,x:h.x,z:h.z,est:'suelo',w:new M.Bote(0,17,.13),r:0,root:null,como:PUESTAS[COMO[i%COMO.length]],toca(b){this.w.v+=b?-2.6-1.5*Math.random():3;this.r+=(Math.random()-.5)*.24}}))
 const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),e1=new T.Euler(0,0,0,'YXZ'),m1=new T.Matrix4(),arriba=new T.Vector3(0,1,0)
 let va=null,mio=null,cuenta=0,reloj=0
 const alto=(x,z)=>M.suelo(x,z)+.55*min(.11,K.pinaza?.alto?.(x,z)||0)
 const falta=o=>o.est==='suelo'&&!K.tiene(o.h.id)

 // ── En el suelo ──
 function monta(o){
  const g=o.root=new T.Group();g.name='Chapa '+o.h.nombre;o.pieza=chapa3D(o.h);o.pieza.rotation.order='YXZ';o.sm=sombraBlanda(R*1.25);o.sm.position.y=.013;o.luz=M.halo('#fffbe8',.1);o.luz.visible=false;g.add(o.pieza,o.sm,o.luz)
  if(o.como.con){o.adorno=new T.Group();const m=o.como.con(M);m.castShadow=m.receiveShadow=true;o.adorno.add(m);g.add(o.adorno)}
  if(HORMIGAS[o.h.simbolo])o.fila=fila(g)
  // Mirando a quien llega, un poco torcida.
  o.g=atan2(K.p.x-o.x,K.p.z-o.z)+.5*sin(o.i*4.1);o.giro=.55*sin(o.i*2.3);if(o.adorno)o.adorno.rotation.y=o.g}
 function asienta(o){
  const s=o.como.sale*PI/180+o.w.x*.16,y=R*sin(s)-o.como.hunde+.031*E*cos(s);o.root.position.set(o.x,o.y,o.z);o.pieza.position.set(0,y,0);o.pieza.scale.setScalar(E);o.pieza.rotation.set(-(PI/2-s),o.g,o.giro+o.r*.4)}
 // El sol en alguno de los veintiún dientes del borde: un punto que asoma y se va al andar. Es lo que se ve de lejos.
 let sol=null
 function destello(o,d){
  const s=o.luz;if(!s)return;if(d<3.2||d>40||K.oscuro>.6){s.visible=false;return}
  if(!sol)K.scene.traverse(q=>{if(q.isDirectionalLight&&q.castShadow)sol=q});if(!sol)return
  if(o.som==null)o.som=M.sombra(o.x,o.z);v1.subVectors(K.camera.position,o.root.position).normalize();v2.subVectors(sol.position,sol.target.position).normalize().add(v1).normalize();o.pieza.getWorldQuaternion(q1);let k=0
  for(let j=0;j<7;j++){const a=j*TAU/7+o.i;v3.set(cos(a)*.80,sin(a)*.80,.60).applyQuaternion(q1);k=max(k,v3.dot(v2)**64)}
  k*=(1-.55*o.som)*(1-.45*K.dia);s.visible=k>.02;if(!s.visible)return;s.material.opacity=min(1,k*1.25);s.scale.setScalar(.10+.0085*d+.05*k);v3.set(0,R*.5,0);s.position.set(0,o.pieza.position.y+R*.6,0)}
 // Unas hormigas que van y vienen: ellas también la han encontrado.
 let hormiga=null
 function fila(g){hormiga||=[new T.SphereGeometry(1,6,5),new T.MeshLambertMaterial({color:'#2a1712'})];const n=11,m=new T.InstancedMesh(...hormiga,n*3);m.frustumCulled=false;m.name='Hormigas';g.add(m);return m}
 function hormiguea(o,t){const m=o.fila,n=11,yr=(x,z)=>M.suelo(o.x+x,o.z+z)-o.y+.009;for(let i=0;i<n;i++){const u=((i/n+t*.030*(i%2?1:-1))%1+1)%1,a0=o.g+PI+.5,d=u<.16?0:(u-.16)*1.15,w=u<.16?u/.16*TAU:0,r=.122;let x,z,g;if(u<.16){x=sin(w+o.g)*r;z=cos(w+o.g)*r;g=w+o.g+PI/2}else{x=sin(a0)*(r+d)+.045*sin(d*9+o.i)*cos(a0);z=cos(a0)*(r+d)-.045*sin(d*9+o.i)*sin(a0);g=a0}if(i%2===0)g+=PI;x+=.008*(i%2?1:-1);const y=yr(x,z);for(let k=0;k<3;k++){const q=(k-1)*.0088;m1.makeRotationY(g).scale(v1.set(.0034+.0016*(k===0?1:0),.0036,.0050));m1.setPosition(x+sin(g)*q,y,z+cos(g)*q);m.setMatrixAt(i*3+k,m1)}}m.instanceMatrix.needsUpdate=true}

 // ── De qué manera salta ──
 function mira(dt){
  if(va||!K.juega||K.activo||!K.empezada)return
  const v=K.enBici?max(1,K.velocidad):K.motion.speed||0,tope=K.iman?IMAN:K.enBici?RUEDA:COGE
  for(const o of L){if(!falta(o)||!o.root)continue
   const d=hypot(o.x-K.p.x,o.z-K.p.z);if(d>tope||abs(K.p.y-o.y)>(K.iman?2.3:1.4)){o.espera=0;continue}
   if(K.iman&&d>COGE){if(M.seVe(o.x,o.z,.12,.04))return coge(o,'iman');continue}
   const [lx,,lz]=M.enMi(o.x,o.y,o.z);o.espera=(o.espera||0)+dt
   if(K.enBici){if(lz<.62||o.espera>.5)return coge(o,'rueda');continue}
   // Andando hacia ella, se espera a tenerla debajo; parada o de largo, a mano.
   if(v>.45&&lz>.20+v*.05&&o.espera<1.1)continue
   if(v<=.45&&d>.72&&o.espera<.55)continue
   return coge(o,abs(lx)<.36&&lz>-.30&&d<.80?'pie':'mano',lx)}
 }
 function coge(o,modo,lx=0){
  const n=cuenta++,quieta=(K.motion.speed||0)<.45,caza=modo==='rueda'?'alta':K.quieto?'malabar':ORDEN[(o.i+n)%ORDEN.length]
  va=o;Object.assign(o,{est:modo==='iman'?'rueda':modo==='mano'?'baja':'aire',t:0,modo,caza:CAZAS[caza],tipo:caza,visto:{},dada:false,mano:lx>.05&&modo==='mano'?1:0,v:{x:sin(K.rumbo)*(K.enBici?K.velocidad:K.motion.speed||0),z:cos(K.rumbo)*(K.enBici?K.velocidad:K.motion.speed||0)},gesto:GESTOS[o.h.simbolo],k:0,s0:E,paso:0,pie:lx>0?1:0,quieta})
  if(o.fila)M.quitar(o.fila);if(o.adorno&&o.como===PUESTAS.agujas)M.quitar(o.adorno)
  o.root.updateMatrixWorld(true);capa.attach(o.pieza);M.quitar(o.sm);M.quitar(o.luz);o.de=o.pieza.position.clone();o.q0=o.pieza.quaternion.clone()
  const tierra=()=>M.motas({x:o.x,y:o.y+.03,z:o.z},{n:o.como===PUESTAS.clavada?16:8,color:['#c9a469','#a9844f','#dcc08c'],vel:.7,sube:1.0,cae:6,roza:.8,dur:.5,tam:.015,crece:1,suave:.1,ancho:.06,alfa:1})
  o.tierra=tierra
  if(modo==='pie'||modo==='rueda'){M.sonar('salta',{x:o.x,z:o.z,tono:.95+.1*Math.random()});tierra()}
  if(modo==='iman'){o.rumbo=atan2(K.p.x-o.x,K.p.z-o.z);o.rod=0;M.sonar('chapita',{x:o.x,z:o.z,tono:1.2})}}

 // Dónde está un punto de su cuerpo ahora mismo.
 const aMundo=(x,y,z,v)=>{const g=K.rumbo;return v.set(K.p.x+cos(g)*x+sin(g)*z,K.p.y+y,K.p.z-sin(g)*x+cos(g)*z)}
 const palma=(s,v)=>M.mano('yo',s).localToWorld(v.set(s?-.012:.012,-.100,.030))
 // La cara de la chapa hacia un punto, con un poco de retraso.
 function encara(o,hacia,dt,k=15,roll=0){v3.subVectors(hacia,o.pieza.position).normalize();const h=atan2(v3.x,v3.z),p=-Math.asin(lim(v3.y,-1,1));q1.setFromEuler(e1.set(p,h,roll));o.pieza.quaternion.slerp(q1,1-exp(-k*dt))}
 const una=c=>!va.visto[c]&&(va.visto[c]=true)

 function vive(dt){
  const o=va,C=o.caza,t=o.t+=dt,pz=o.pieza,cuerpo={cara:{}},cam=K.camera.position,mia=o.mano
  if(!K.empezada||K.panel||K.modo||K.activo&&!o.dada||K.enAgua){acaba(true);return}
  const libre=!K.activo&&(!K.motion.encargo||K.motion.encargo===mio)&&!K.enBici||K.enBici&&!K.activo
  const pon=(d,i)=>{o.pD=d;o.pI=i}
  if(o.est==='rueda'){// el imán: viene rodando de canto y brinca a la mano
   const px=pz.position.x,pz_=pz.position.z,dx=K.p.x+sin(K.rumbo)*.25-px,dz=K.p.z+cos(K.rumbo)*.25-pz_,d=hypot(dx,dz)||1,u=sv(t/.22),v=(1.2+6.2*min(1,t*1.5))*u;o.rumbo+=M.vuelta(atan2(dx,dz)-o.rumbo)*(1-exp(-7*dt));const l=v*dt;pz.position.x+=sin(o.rumbo)*l;pz.position.z+=cos(o.rumbo)*l;o.rod+=l/R
   const y=M.suelo(pz.position.x,pz.position.z)+R+.02*abs(sin(t*19))*u;pz.position.y=mz(o.de.y,y,u);q2.setFromEuler(e1.set(0,o.rumbo+PI/2,-o.rod)).multiply(q1.setFromEuler(new T.Euler(.10*sin(t*11),0,0)));pz.quaternion.copy(o.q0).slerp(q2,u);if((o.cl=(o.cl||0)-dt)<0){o.cl=.13;M.sonar('chapita',{x:pz.position.x,z:pz.position.z,fuerza:.35,tono:1.3})}
   if(d<.34||t>1.9){o.est='aire';o.t=0;o.de.copy(pz.position);o.q0.copy(pz.quaternion);o.caza=CAZAS.malabar;o.tipo='malabar';M.sonar('salta',{tono:1.2})}}
  else if(o.est==='baja'){// se dobla y se la lleva de una pasada
   const T1=o.quieta?.24:.17,T2=T1+.26,k=sv(t/T1),s=mia?1:-1,u=sv((t-T1)/.26),e=M.enMi(o.x,o.y+.04,o.z),alc=lim(e[0],-.46,.46),ad=lim(e[2],-.05,.52)
   const abajo=pose(alc,max(.10,e[1]+.09),ad,-.55,0,-s*.3,'abierta',.8,-.3),arr=pose(s*.27,1.10,.22,-2.2,0,-s*.2,'pinza',1.1,.2),h=t<T1?{...abajo,k}:entreP({...abajo,forma:'pinza'},arr,u)
   Object.assign(cuerpo,{agacha:.86*k*(1-u),inclina:.62*k*(1-u)-.06*u,ladea:-s*.20*k*(1-u),nuca:.05*k*(1-u),giro:s*.10*k*(1-u)-s*.16*tramo(t,T1,T1+.12,T1+.16,T2+.1)});cuerpo.cara={aprieta:.35*k*(1-u),contenta:.9*u,ceja:.5*u};if(mia)pon(null,h);else pon(h,null)
   if(t>=T1){if(una('pilla')){M.sonar('chapita',{tono:1.1});o.tierra()}palma(mia,v1);pz.position.lerp(v1,1-exp(-(28+40*u)*dt));encara(o,cam,dt,18)}
   if(t>=T2){o.t=0;o.est='gesto';o.base=h;tuya(o)}}
  else if(o.est==='aire'){// por encima de la cabeza, dando vueltas
   const Tv=C.T*(K.quieto?.8:1),u=min(1,t/Tv),[ex,ey,ez]=C.en;aMundo(ex,ey,ez,v2);const w=sv(u),arco=C.arco*(K.quieto?.25:1)*4*u*(1-u);pz.position.set(mz(o.de.x+o.v.x*t,v2.x,w),mz(o.de.y,v2.y,u)+arco,mz(o.de.z+o.v.z*t,v2.z,w))
   // La cara, hacia la cámara, y dando volteretas que se van parando.
   v3.subVectors(cam,pz.position);const h=atan2(v3.x,v3.z),n=K.quieto?0:3,a=TAU*n*(1-(1-u)**1.35);q2.setFromEuler(e1.set(-.25-a,h,.35*sin(t*7)));pz.quaternion.copy(o.q0).slerp(q2,sv(u/.14));pz.scale.setScalar(E*mz(1,1.34,sv(u/.3)))
   const pisa=tramo(t,0,.035,.06,.17),sube=sv((u-.34)/.46),b=C.brazo,listo=pose(-.23,.84,.24,-1.4,0,0,'abierta',1,-.1),L_=entreP({...listo,k:sv(u/.34)},b,sube),[vx,vy]=M.vista(pz.position.x,pz.position.y,pz.position.z)
   Object.assign(cuerpo,{agacha:.16*tramo(u,0,.16,.22,.5)+.05*sube,nuca:-.42*tramo(u,.10,.34,.62,1.0)*(ey>1?1:.4),inclina:-.10*tramo(u,.12,.4,.7,1),vista:[vx,vy]});cuerpo.cara={ceja:.8*sv(u/.3),pasma:.30*sv(u/.3),contenta:.3}
   if(o.modo==='pie'&&!K.enBici){const q=o.pie?1:0;cuerpo.pies=q?[null,{y:.05*pisa,punta:.55*pisa,z:.03*pisa}]:[{y:.05*pisa,punta:.55*pisa,z:.03*pisa},null]}
   pon(L_,C.dos?{...L_,x:-L_.x,ry:-L_.ry,rz:-L_.rz}:null)
   if(u>=1){o.t=0;o.base={...b};o.est=C.bote?'bota':'gesto';if(!C.bote)tuya(o);else if(o.tipo==='cabeza')M.sonar('clonc');else M.sonar('chapita',{tono:.85})
    if(C.dos)M.sonar('palma',{fuerza:.7})}}
  else if(o.est==='bota'){// la primera no: rebota en la cabeza, o en el dorso de la mano
   const u=min(1,t/C.bote),cab=o.tipo==='cabeza',[ex,ey,ez]=C.en,f=cab?[-.13,1.14,.35]:[-.20,1.10,.34];aMundo(mz(ex,f[0],sv(u)),mz(ey,f[1],u)+(cab?.17:.30)*4*u*(1-u),mz(ez,f[2],sv(u)),v2);pz.position.copy(v2);v3.subVectors(cam,pz.position);q2.setFromEuler(e1.set(-.2-TAU*u,atan2(v3.x,v3.z),.3));pz.quaternion.slerp(q2,1-exp(-30*dt))
   const q=exp(-t*11),b=entreP(C.brazo,pose(-.165,1.02,.33,-1.8,.1,0,u>.75?'pinza':'cuenco',.85,-.3),sv(u/.7));if(!cab)b.y+=.05*tramo(t,0,.05,.09,.2)
   Object.assign(cuerpo,cab?{agacha:.26*q,nuca:.16*q-.1*(1-q),tuerce:.12*sin(t*24)*q}:{agacha:.06*q,nuca:.05});cuerpo.cara=cab?{aprieta:1.1*q,ceja:-.3*q+.6*(1-q),contenta:.6*(1-q)}:{ceja:.9,pasma:.35*(1-u),aprieta:.2};pon(b,cab?{...pose(.28,.98,.16,-1.9,0,-.6,'abierta',1.2,.2),k:1-u}:null)
   if(u>=1){o.t=0;o.est='gesto';o.base=b;tuya(o)}}
  else if(o.est==='gesto'){
   // De espaldas no se vería nada. Parada, se vuelve hacia quien mira; andando, gira de medio lado y la enseña por fuera del pelo;
   // corriendo, la levanta y a la mochila.
   const v=K.motion.speed||0,corre=v>3.6||K.enBici,anda=!corre&&v>.45,G=o.gesto,D=corre?.46:G.dur*(anda?.92:1),k=sv(t/.16)*(1-sv((t-D)/.16)),cg=atan2(cam.x-K.p.x,cam.z-K.p.z),tras=cos(cg-K.rumbo)<.35
   if(!anda&&!corre&&K.velocidad<.3)K.rumbo+=M.vuelta(cg-.42-K.rumbo)*(1-exp(-8*dt))
   const H=corre||mia?{cara:{contenta:1.3*k,risa:.5*k,ceja:.6*k},mano:corre?ALTO:PECHO}:G.hace(min(t*(G.dur/D),G.dur),k,{una,suena:(id,p)=>M.sonar(id,p),echa(q){if((o.go=(o.go||0)-dt)<0){o.go=.05;aMundo(...gira1(q,o.vg),v1);M.motas(v1,{n:2,color:['#ffffff','#d9f3ff'],vel:.25,sube:2.0,cae:4.5,roza:.8,dur:.45,tam:.020,suave:.3,ancho:.03,alfa:.9})}}})
   const vg=o.vg=anda&&tras?-1.12*tramo(t,.02,.22,D-.10,D+.06):0,{mano,otra,sitio,gira,...R_}=H;Object.assign(cuerpo,R_);cuerpo.giro=(cuerpo.giro||0)+vg*.46;cuerpo.vuelve=(cuerpo.vuelve||0)+vg*.66;cuerpo.cadera=(cuerpo.cadera||0)+vg*.10
   const e=sv(t/.15);if(mia)pon(null,{...entreP(o.base,{...PECHO,x:-PECHO.x},e)});else pon(entreP(o.base,giraP(mano,vg),e),otra&&giraP({...otra,k:otra.k*k*(vg?.8:1)},vg*.8));o.ult=mia?o.pI:o.pD
   if(gira){aMundo(...gira1(gira.en,vg),v2);pz.position.lerp(v2,1-exp(-30*dt));o.gi=(o.gi||0)+gira.vel*dt;v3.subVectors(cam,pz.position);q2.setFromEuler(e1.set(-PI/2+.62+gira.cae*cos(o.gi*.3),atan2(v3.x,v3.z),0)).multiply(q1.setFromAxisAngle(v3.set(0,0,1),o.gi));pz.quaternion.slerp(q2,1-exp(-30*dt))}
   else if(sitio==='oreja'||sitio==='pecho'){const H_=K.player.head;if(sitio==='oreja'){H_.localToWorld(v2.set(-.262,.105,.060));v1.copy(v2);H_.localToWorld(v3.set(-.90,.20,.62))}else{M.pecho('yo').localToWorld(v2.set(-.070,.250,.182));M.pecho('yo').localToWorld(v3.set(-.12,.40,1.4));v1.copy(v2)}const d=v3.clone();pz.position.lerp(v1,1-exp(-45*dt));encara(o,d,dt,30);pz.scale.setScalar(mz(pz.scale.x,E*.86,1-exp(-14*dt)))}
   else if(sitio){aMundo(...gira1(sitio.slice(0,3),vg),v2);pz.position.lerp(v2,1-exp(-50*dt));v3.subVectors(cam,pz.position);q2.setFromEuler(sitio.length>4?e1.set(-.5,atan2(v3.x,v3.z),sitio[4]):e1.set(-.3-sitio[3]*TAU,atan2(v3.x,v3.z),0));pz.quaternion.slerp(q2,1-exp(-26*dt))}
   else{palma(mia,v1);pz.position.lerp(v1,1-exp(-60*dt));encara(o,cam,dt,13);pz.scale.setScalar(mz(pz.scale.x,E*1.16,1-exp(-10*dt)))}
   if(t>D+.04){o.t=0;o.est='guarda';o.base=o.ult||PECHO;o.de.copy(pz.position);o.bolsa=!mia&&!K.enBici&&!!K.player.figura.mallas.equipaje?.visible&&(v>.45||o.i%3!==2)}}
  else if(o.est==='guarda'){// a la mochila por encima del hombro, o al bolsillo
   const B=o.bolsa,T1=B?.17:.20,s=mia?1:-1,fin=B?.52:.40,k=1-sv((t-fin+.16)/.16),meta=B?pose(-.185,1.17,-.02,-3.1,.2,.3,t>T1?'abierta':'pinza',1.15,.5):pose(s*.225,.60,.045,-.5,0,0,'pinza',1.1,-.4),b=entreP(o.base,meta,sv(t/T1));b.k*=k;Object.assign(cuerpo,B?{ladea:-.05*k,vuelve:-.30*tramo(t,.02,.14,.30,.48),giro:-.08*k,agacha:.07*tramo(t,.30,.36,.38,.5)}:{ladea:s*.07*k,vuelve:s*.12*k,nuca:.10*k});cuerpo.cara={contenta:1.1*k,ceja:.3*k};if(mia)pon(null,b);else pon(b,null)
   if(B&&t>T1){const u=min(1,(t-T1)/.21);if(una('sale'))o.de.copy(pz.position);aMundo(.02,1.04,-.215,v2);pz.position.lerpVectors(o.de,v2,sv(u));pz.position.y+=.20*4*u*(1-u);pz.rotateX(-16*dt);pz.scale.setScalar(max(.001,E*(1-sv((u-.72)/.28))));if(u>=1&&una('cae'))tintinea()}
   else{palma(mia,v1);pz.position.lerp(v1,1-exp(-60*dt));if(!B){const u=sv((t-.13)/.10);pz.scale.setScalar(max(.001,E*1.1*(1-u)));if(u>.8&&una('cae'))tintinea()}}
   if(t>=fin)return acaba()}
  if(libre){const D=o.pD,I=o.pI;cuerpo.mano=s=>s<0?D:I;mio=cuerpo;M.cuerpo(cuerpo)}else if(K.motion.encargo===mio){M.cuerpo(null);mio=null}
 }
 // Más chapas en la bolsa, más tintineo.
 function tintinea(){const n=K.chapas();for(let i=0;i<min(5,1+n/5|0);i++)M.sonar('chapita',{tono:.9+.4*Math.random(),fuerza:.8-.1*i,delay:i*.045})}
 // Ya es suya: suena su nota, y la lámina sale de la mano hacia su sitio en la pantalla.
 function tuya(o){
  if(o.dada)return;o.dada=true;v1.copy(o.pieza.position).project(K.camera);const en=v1.z<1?[(v1.x+1)/2*innerWidth,(1-v1.y)/2*innerHeight]:null
  K.recoger(o.h,{callada:true,desde:en});const n=K.chapas();tocar(M,n);if(n%7===0||n===28)M.sonar('palma',{delay:.115*7,fuerza:.8})
  if(n===1)M.luego(4.4,()=>K.avisa('En N5 hay una tabla con 28 agujeros.',3.6))
  M.golpe(.010)}
 function acaba(ya){const o=va;if(!o)return;va=null;if(!o.dada)tuya(o);o.est='mia';M.quitar(o.pieza);const g=o.root;o.root=null;if(mio&&K.motion.encargo===mio)M.cuerpo(null);mio=null
  // Lo que la sujetaba se queda donde estaba.
  if(g&&!ya&&o.adorno?.parent){o.resto=g}else M.quitar(g)}

 function tick(dt){
  reloj-=dt;const mido=reloj<0;if(mido)reloj=.3
  capa.visible=!K.sinObjetos
  for(const o of L){if(o===va)continue
   const d=hypot(o.x-K.p.x,o.z-K.p.z)
   if(o.est!=='suelo'||K.tiene(o.h.id)){if(o.root){M.quitar(o.root);o.root=null}if(o.resto&&d>VE){M.quitar(o.resto);o.resto=null}continue}
   if(d>VE){if(o.root&&d>VE+4){M.quitar(o.root);o.root=null}continue}
   if(!o.root){monta(o);o.y=alto(o.x,o.z);capa.add(o.root)}else if(mido&&d<14)o.y=alto(o.x,o.z)
   if(d<26||mido){o.w.va(0,dt);asienta(o)}destello(o,d);if(o.fila&&d<13)hormiguea(o,K.t)}
  if(!va)mira(dt);if(va)vive(dt)
 }
 // La que tiene más cerca de las que faltan; `menos`, la que ya se ha contado.
 const cercana=(x,z,menos,desde=0)=>{let q=null,d0=1e9;for(const o of L){if(o===menos||!falta(o))continue;const d=hypot(o.x-x,o.z-z);if(d<d0&&d>=desde){d0=d;q=o}}return q}
 return {tick,L,cercana,GESTOS,CAZAS,ORDEN,get va(){return va},
  // Para probar: una en concreto, como si se pasara por encima.
  prueba(o,modo='pie',caza){if(va)acaba(true);if(!o.root){monta(o);capa.add(o.root)}o.y=alto(o.x,o.z);o.est='suelo';asienta(o);coge(o,modo);if(caza){o.caza=CAZAS[caza];o.tipo=caza}},
  limpiar(){if(va){va.dada=true;acaba(true)}for(const o of L){o.est='suelo';o.espera=0;if(o.root){M.quitar(o.root);o.root=null}if(o.resto){M.quitar(o.resto);o.resto=null}}}}
}
