// A piñazos: seis latas en un tablón y un cubo de piñas. Se apunta con el ratón o el dedo,
// se mantiene para coger fuerza y se suelta para tirar.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {crearCuerpos} from '../cuerpos.js'
import {add} from '../../fisica.js'
import {pina as piezaPina} from '../../crasas.js'
import {monigote} from '../monigotes.js'
import {COLOR as C,cielo,suelo,pino,pina,lata,sol} from '../fondos.js'
const {sin,cos,min,max,exp,hypot,atan2,sqrt,PI,abs,random}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const COLORES=[C.rojo,C.amarillo,C.azul,C.verde,C.naranja,C.morado]
const X=239,Z=240.6,G=PI,LEJOS=4.0,R=.088,H=.112,TABLA=.56
// Del sitio de tirar al mundo: u hacia las latas, v a la derecha.
const D=[sin(G),cos(G)],L=[-cos(G),sin(G)],en=(u,v)=>[X+D[0]*u+L[0]*v,Z+D[1]*u+L[1]*v]
const [CX,CZ]=en(LEJOS,0)
const PILA=[[-1,0],[0,0],[1,0],[-.5,1],[.5,1],[0,2]].map(([v,n])=>{const [x,z]=en(LEJOS,v*(2*R+.006));return [x,TABLA+H+n*2*H,z]})

let j=null
function montar(M){
 const {K}=M,y0=M.suelo(CX,CZ),grupo=new T.Group();grupo.name='Latas de Pol';K.scene.add(grupo)
 // Dos tocones, el tablón y el palo que marca desde dónde se tira.
 const tablon=M.prop('Tablón de las latas',({sumar,caja,tubo})=>{
  for(const s of [-1,1]){sumar(new T.CylinderGeometry(.135,.165,TABLA-.05,11,2),'#8a5f43',s*.52,(TABLA-.05)/2,.01*s);sumar(new T.CylinderGeometry(.128,.128,.006,11),'#d9ab74',s*.52,TABLA-.049,.01*s);for(const r of [.09,.05])sumar(new T.TorusGeometry(r,.004,3,16).rotateX(PI/2),'#a9743f',s*.52,TABLA-.046,.01*s)}
  caja('#b98350',0,TABLA-.024,0,1.62,.046,.27,.008);for(const z of [-.07,.05])caja('#a06f41',0,TABLA-.0005,z,1.60,.0022,.006);for(const s of [-1,1])for(const z of [-.08,.08])sumar(new T.CylinderGeometry(.009,.009,.004,8),'#5b5f66',s*.52,TABLA+.001,z)})
 M.poner(tablon,CX,CZ,0,G,grupo)
 const cubo=M.prop('Cubo de piñas',({sumar,curva})=>{sumar(new T.CylinderGeometry(.155,.115,.25,18,1,true),'#e4503f',0,.125,0);sumar(new T.CylinderGeometry(.147,.108,.24,18,1,true),'#b23a30',0,.127,0);sumar(new T.CircleGeometry(.112,18).rotateX(-PI/2),'#7d2a24',0,.012,0);sumar(new T.TorusGeometry(.156,.009,6,22).rotateX(PI/2),'#f2776a',0,.25,0);curva('#e9e4d8',.006,[[-.157,.235,0],[-.19,.12,.05],[-.10,.02,.16],[.10,.02,.16],[.19,.12,.05],[.157,.235,0]])})
 const [ux,uz]=en(.20,.62);M.poner(cubo,ux,uz,0,.4,grupo)
 const gp=piezaPina(true),mp=K.scene.userData.arboleda.crasa,malla=(e=1)=>{const m=new T.Mesh(gp,mp);m.scale.setScalar(e);m.castShadow=true;return m}
 for(let i=0;i<9;i++){const m=malla(1.05),a=i*2.4,r=i<6?.080:.030;m.position.set(cos(a)*r,.13+(i<6?.0:.055)+.02*sin(i*5),sin(a)*r);m.rotation.set(i*1.7,i*2.3,i*.9);cubo.add(m)}
 const raya=M.prop('Raya de tirar',({curva,tubo})=>{curva('#8d6a49',.016,[[-.62,.016,0],[-.2,.020,.02],[.25,.016,-.015],[.66,.018,.01]]);tubo('#7d5c3f',.009,[.18,.02,0],[.29,.03,.09],5)});M.poner(raya,...en(.36,0),0,G,grupo)
 const forma=i=>M.prop('Lata '+i,({sumar})=>{const c=COLORES[i];sumar(new T.CylinderGeometry(R*.985,R*.985,2*H*.94,22,1,true),c);sumar(new T.CylinderGeometry(R*1.004,R*1.004,H*.86,22,1,true),'#fff6e2');for(const s of [-1,1]){sumar(new T.CylinderGeometry(R*.93,R*.93,.006,22),'#c9ced4',0,s*(H-.006),0);sumar(new T.TorusGeometry(R*.955,.0056,6,24).rotateX(PI/2),'#dfe4e8',0,s*(H-.004),0)}
  for(const a of [0,PI/2,PI,PI*1.5]){sumar(new T.CircleGeometry(H*.30,14).translate(0,0,R*1.010),c,0,0,0,0,a);sumar(new T.CircleGeometry(H*.13,10).translate(H*.06,H*.06,R*1.014),'#ffffff',0,0,0,0,a)}},undefined)
 add(CX,CZ,1.6,.34,-G,TABLA);add(ux,uz,.30,.30,0,.3,true)
 const estado={caidas:0,ultima:0},fisica=crearCuerpos({suelo:()=>y0,cajas:[{x:CX,y:y0+TABLA-.024,z:CZ,a:G,w:.81,h:.024,d:.135}],choque(a,b,v,q){
  const lata=a.lata!=null?a:b?.lata!=null?b:null,otra=lata===a?b:a,tt=K.t;if(tt-(a.sonado||-1)<.05)return;a.sonado=tt
  const o={x:q.x,y:q.y,z:q.z,fuerza:min(1.5,.35+v*.16)}
  if(lata&&otra?.tipo==='bola'){M.sonar('lata',{...o,tono:[1,1.122,1.26,1.498,1.682,2][lata.lata]*.92});if(j.vuela&&!j.vuela.dio){j.vuela.dio=true;M.golpe(.05+.012*v);if(!M.quieto)M.camaraLenta(.12,.055)}polvo(q,5)}
  else if(lata)M.sonar(otra?'lata':'lataCae',{...o,fuerza:o.fuerza*.6,tono:.9+.05*lata.lata})
  else if(!otra){const enTabla=q.y>y0+.3;M.sonar(enTabla?'pinaMadera':'pinaSuelo',o);if(!enTabla)polvo(q,4)}
 }})
 const latas=PILA.map((q,i)=>{const m=forma(i),b=fisica.bote({r:R,h:H,m:.055,rebota:.38,roza:.36});m.material=M.lustre;grupo.add(m);Object.assign(b,{lata:i,malla:m,nace:9,cayo:false});return b})
 // El rastro de puntos de cera que enseña por dónde irá.
 const np=22,puntos=new T.InstancedMesh(new T.SphereGeometry(.020,8,6),new T.MeshBasicMaterial({color:'#fff6cf',toneMapped:false}),np);puntos.frustumCulled=false;puntos.count=0;K.scene.add(puntos)
 const aro=new T.Mesh(new T.RingGeometry(.085,.112,26),new T.MeshBasicMaterial({color:'#ff7a3c',transparent:true,opacity:.95,toneMapped:false,depthTest:false,side:T.DoubleSide}));aro.renderOrder=7;aro.visible=false;K.scene.add(aro)
 const mota=new T.InstancedMesh(new T.IcosahedronGeometry(.016,0),new T.MeshLambertMaterial({color:'#e8d0a4'}),40);mota.frustumCulled=false;mota.count=0;K.scene.add(mota);const motas=[]
 const polvo=(q,n)=>{for(let i=0;i<n&&motas.length<40;i++)motas.push({p:q.clone(),v:new T.Vector3((random()-.5)*1.4,.4+random()*1.1,(random()-.5)*1.4),t:0,d:.35+random()*.3})}
 const mano=malla(1.35);mano.visible=false
 return {M,K,y0,grupo,fisica,latas,puntos,aro,mota,motas,mano,malla,estado,m4:new T.Matrix4(),q:new T.Quaternion(),v:new T.Vector3(),rayo:new T.Raycaster(),plano:new T.Plane()}
}
function recolocar(salto){
 const {latas,y0}=j;latas.forEach((b,i)=>{b.p.set(PILA[i][0],y0+PILA[i][1],PILA[i][2]);b.q.setFromAxisAngle(new T.Vector3(0,1,0),i*1.3);b.v.set(0,0,0);b.w.set(0,0,0);b.duerme=true;b.cayo=false;b.nace=salto?-.09*i:9});pintar(0)}
function pintar(dt){
 const {latas,mota,motas,m4,q,v}=j,uno=new T.Vector3()
 for(const b of latas){const m=b.malla;b.nace+=dt;const n=b.nace,k=n>=.42?1:n<=0?0:1-exp(-9*n)*cos(17*n);m.visible=k>.01;m.position.copy(b.p);m.position.y+=n<.42&&n>0?.34*(1-suave(n/.2)):0;m.quaternion.copy(b.q);m.scale.set(k,k*(n<.42&&n>0?1+.18*sin(n*22)*exp(-6*n):1),k)}
 let i=0;for(let k=motas.length-1;k>=0;k--){const o=motas[k];o.t+=dt;if(o.t>o.d){motas.splice(k,1);continue}o.v.y-=4*dt;o.p.addScaledVector(o.v,dt);const s=sin(PI*(o.t/o.d))*1.2;mota.setMatrixAt(i++,m4.compose(o.p,q.identity(),uno.setScalar(s)))}
 mota.count=i;mota.instanceMatrix.needsUpdate=true
}
// Salida con la velocidad que toca para pasar por el punto apuntado.
function salida(o,m,V){const dx=m.x-o.x,dz=m.z-o.z,d=hypot(dx,dz),dy=m.y-o.y,g=9.8,q=V**4-g*(g*d*d+2*dy*V*V),a=q>0?atan2(V*V-sqrt(q),g*d):.72;return [V*cos(a)*dx/d,V*sin(a),V*cos(a)*dz/d]}

function crearMotor(M,r){
 const {K}=M,{e}=r,s={fase:'llega',t:0,fuerza:0,tiros:0,mira:new T.Vector3(CX,j.y0+TABLA+.25,CZ),quiere:new T.Vector3(CX,j.y0+TABLA+.25,CZ),brazo:0,golpe:0,sale:null,ax:0,ay:.12,fin:0}
 const esc=j.escena||=crearEscena(K,{clase:'jLatas',salir:()=>j.r.deja()}),aire=[]
 const empieza=()=>{if(s.fase==='lista'){s.fase='carga';s.t=0;s.fuerza=0}},tira=()=>{if(s.fase!=='carga')return;if(s.fuerza<.10){s.fase='lista';s.t=0;return}s.fase='tira';s.t=0;s.con=s.fuerza;M.sonar('zas',{tono:.9+.5*s.fuerza})}
 const boca=v=>v.set(X+L[0]*.17+D[0]*.26,j.y0+1.19,Z+L[1]*.17+D[1]*.26)
 function lanza(){
  const m=j.malla(1.35);K.scene.add(m);const o=boca(j.v),V=mez(4.6,12.8,s.con),[vx,vy,vz]=salida(o,s.mira,V),b=j.fisica.bola({r:.062,m:.15,rebota:.30,roza:.5});b.p.copy(o);b.v.set(vx,vy,vz);b.w.set(-9*random()-4,3*random(),5*random());b.malla=m;b.dio=false;b.vive=0;j.vuela=b;aire.push(b);s.tiros++;j.mano.visible=false
 }
 const cae=()=>j.latas.filter(b=>b.cayo).length
 return {
  escena:esc,s,
  abrir(){esc.abrir({pulsa:p=>{apunta(p);empieza()},mueve:apunta,suelta:()=>tira(),tecla:c=>{if(c==='Space'||c==='Enter'||c==='KeyE')empieza()},levanta:c=>{if(c==='Space'||c==='Enter'||c==='KeyE')tira()}})
   K.p.set(X,j.y0,Z);K.rumbo=G;M.desdeAqui();K.player.limbs[0].wrist.add(j.mano);j.mano.position.set(0,-.052,.018);j.mano.rotation.set(.5,0,.3);j.mano.visible=true;recolocar(true);PILA.forEach((_,i)=>M.sonar('lata',{delay:.10+.09*i,tono:[1,1.122,1.26,1.498,1.682,2][i],fuerza:.5,x:CX,y:1,z:CZ}))},
  tecla:e=>esc.tecla(e),
  avanzar(dt){
   s.t+=dt;const p=K.p;p.set(X,j.y0,Z);K.rumbo=G+.10*(s.mira.x-CX)*-D[1]
   const k=esc.teclas,ex=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),ey=(k.ArrowUp||k.KeyW?1:0)-(k.ArrowDown||k.KeyS?1:0);if(ex||ey){s.ax=max(-.9,min(.9,s.ax+ex*dt*.62));s.ay=max(-.9,min(.9,s.ay+ey*dt*.62));s.conTecla=true}
   if(s.fase==='llega'&&s.t>.75){s.fase='lista';s.t=0}
   esc.ensenaSi(s.fase==='lista'||s.fase==='carga'?'manten':null,dt,1)
   if(s.fase==='carga'){s.fuerza=min(1,s.t/.95);const cansa=max(0,s.t-1.5);s.tiembla=.012+.05*min(1,cansa)}
   else s.tiembla=.006
   if(s.fase==='tira'&&s.t>.085&&!s.sale){s.sale=true;lanza()}
   if(s.fase==='tira'&&s.t>.42){s.fase='coge';s.t=0;s.sale=null;s.fuerza=0}
   if(s.fase==='coge'){if(s.t>.30&&!j.mano.visible){j.mano.visible=true;M.sonar('ramas',{fuerza:.35,tono:1.3})}if(s.t>.62){s.fase='lista';s.t=0}}
   s.brazo=M.hacia(s.brazo,s.fase==='carga'?.35+.65*s.fuerza:0,s.fase==='carga'?13:22,dt)
   apoyo(dt);return 'idle'},
  encuadrar(a,dt){
   const c=K.camera,ancho=c.aspect<1,m=s.mira,fuera=[(m.x-CX)*.16,(m.y-j.y0-TABLA-.2)*.10],u=s.fase==='carga'?.22*s.fuerza:0,[ex,ez]=en((ancho?-2.9:-2.05)+u,ancho?.46:.93),cerca=s.fin?suave((K.t-s.fin)/.5):0,[fx,fz]=en(LEJOS-2.2,.95)
   M.camara([mez(ex,fx,cerca),j.y0+mez(ancho?1.72:1.47,1.10,cerca),mez(ez,fz,cerca)],[CX+fuera[0],j.y0+TABLA+(ancho?.06:.24)+fuera[1]-.16*cerca,CZ],{fov:(ancho?50:33)-4*u,dt,k:s.fin?5:6.5})
   if(!s.fin)visar(dt)},
  cerrar(){esc.cerrar();j.mano.removeFromParent();j.puntos.count=0;j.aro.visible=false;M.cuerpo(null);for(const b of aire){j.fisica.quitar(b);b.malla.removeFromParent()}K.lente()}
 }
 function apunta(p){s.conTecla=false;s.ax=p.x;s.ay=p.y+(p.tactil?.20:0)}
 function visar(dt){
  const {rayo,plano,v,puntos,aro,m4,q}=j;plano.setFromNormalAndCoplanarPoint(v.set(D[0],0,D[1]),new T.Vector3(CX,0,CZ));K.camera.updateMatrixWorld();rayo.setFromCamera({x:s.ax,y:s.ay},K.camera)
  if(rayo.ray.intersectPlane(plano,v)){const dx=max(-2,min(2,(v.x-CX)*L[0]+(v.z-CZ)*L[1]));s.quiere.set(CX+L[0]*dx,max(j.y0+.05,min(j.y0+2.4,v.y)),CZ+L[1]*dx)}
  const w=s.tiembla*(M.quieto?.6:1);s.mira.lerp(v.copy(s.quiere).add(new T.Vector3(L[0]*w*sin(K.t*5.1)*2,w*2*sin(K.t*6.7+1),L[1]*w*sin(K.t*5.1)*2)),1-exp(-15*dt))
  const ver=s.fase==='carga'||s.fase==='lista';aro.visible=ver;if(ver){aro.position.copy(s.mira);aro.quaternion.copy(K.camera.quaternion);const z=1.25-.45*s.fuerza+(s.fuerza>=1?.06*sin(K.t*22):0);aro.scale.setScalar(z);aro.material.color.set(s.fuerza>=.42?'#ff6a35':'#fff1b8')}
  let n=0;if(s.fase==='carga'){const o=boca(new T.Vector3()),V=mez(4.6,12.8,s.fuerza),vel=salida(o,s.mira,V),T0=LEJOS/max(1,hypot(vel[0],vel[2]))*.94;for(let i=1;i<=18;i++){const t=T0*i/18,y=o.y+vel[1]*t-4.9*t*t;if(y<j.y0+.02)break;const z=(1-.55*i/18)*(1+.25*sin(K.t*14-i*.7));puntos.setMatrixAt(n++,m4.compose(v.set(o.x+vel[0]*t,y,o.z+vel[2]*t),q.identity(),new T.Vector3(z,z,z)))}}
  puntos.count=n;puntos.instanceMatrix.needsUpdate=true}
 function apoyo(dt){
  const c=s.brazo,ti=s.fase==='tira'?s.t:9,lat=ti<.42?suave(ti/.10):0,sigue=ti<.42?1-suave((ti-.16)/.26):0,at=ti<.42?0:c,coge=s.fase==='coge'?sin(PI*min(1,s.t/.60)):0,bota=s.fase==='lista'||s.fase==='llega'?.5+.5*sin(K.t*5.2):0,mir=(s.mira.x-CX)*L[0]+(s.mira.z-CZ)*L[1],w=lat*sigue
  M.cuerpo({agacha:.10*at+.16*w+.34*coge,inclina:-.06*at+.26*w+.42*coge,giro:-.62*at+.44*w-.34*coge-.10*mir,cadera:-.20*at+.16*w,ladea:-.05*at,fondo:-.02*at+.05*w,nuca:-.02*at-.10*w-.10*coge,vuelve:.52*at-.30*w,pies:[{z:-.05*at},{z:.13*at+.13*w,y:.035*sin(PI*min(1,at*1.6))*(1-w)*(at<.62?1:0),punta:-.12*at}],
   mano:q=>q<0?(coge>.02?{k:max(coge,.2),x:mez(-.19,-.36,coge),y:mez(.80,.52,coge),z:mez(.26,.20,coge),rx:mez(-.4,.3,coge),forma:'pinza'}
     :ti<.42?{k:sigue,x:mez(mez(-.30,-.13,lat),.05,1-sigue),y:mez(1.14,mez(1.16,.72,suave((ti-.08)/.2)),lat),z:mez(-.18,.33,lat),rx:mez(-2.2,-.5,lat),alza:mez(.1,-.5,lat),frente:-.5,forma:lat>.8?'abierta':'pinza'}
     :{k:1,x:mez(-.165,-.315,at),y:mez(.845+.016*bota,1.13,at),z:mez(.275,-.17,at),rx:mez(-.55,-2.25,at),ry:.1,fuera:mez(.8,1,at),alza:mez(-.75,.05,at),frente:mez(-.3,-.6,at),forma:'pinza'})
    :{k:max(at,.0)*.9,x:mez(.17,.10,at),y:mez(.70,1.02,at),z:mez(.20,.335,at),rx:-1.2,forma:'abierta'}})}
 function apunte(){return s}
}
function reaccion(M,r,hay){
 const n=r.e.n,quedan=6-n;if(n>=6)return
 const t=!hay?M.elige(['¡Uy, casi!','¡Se ha ido al pino!','¡Más fuerte, más!']):quedan===1?'¡Una! ¡Solo una!':hay>=4?'¡Hala, qué piñazo!':M.elige(['¡Toma ya!','¡Eso, eso!','¡Esa me la apunto!'])
 M.dice(7,t);M.gesto(7,!hay?'hombros':hay>=3?'viva':'aplaude',1.8)
}
export default {
 id:'latas',titulo:'A piñazos',de:7,donde:'Junto a la fuente',picto:'pina',semilla:21,sesion:true,repite:true,meta:6,manual:true,menos:true,
 puesto:{x:en(2.15,1.62)[0],z:en(2.15,1.62)[1],rumbo:G+PI+.55},llama:'¡Eh! ¿Tienes puntería?',
 pide:[{t:'Llevo toda la mañana y siempre queda una en pie.',g:'hombros'},{t:'¿Las tiras tú? ¡A piñazos!',g:'lanza'}],
 otra:['¡Ya las he puesto otra vez!'],gesto:'puno',alegria:'viva',
 escribe:n=>n===1?'De un solo tiro':'En '+n+' tiros',dato:e=>e.marca===1?'De un solo tiro':'En '+e.marca+' tiros',
 icono:d=>{lata(d,17,54,17,21,C.amarillo,-.02);lata(d,41,55,17,21,C.azul,.02);lata(d,29,31,17,21,C.rojo,.32);pina(d,51,21,19)},
 paso:(d,i)=>lata(d,32,50,27,35,COLORES[i],[-.1,.06,-.04,.12,-.14,.05][i]),
 dibujo:d=>{cielo(d,C.cielo,.60);sol(d,34,34,13);suelo(d,C.tierra,.60);pino(d,296,176,150);pino(d,20,170,96)
  d.forma('M150 150L300 146L301 158L151 163Z',C.madera,{ang:.1}).forma('M168 162L190 161L193 196L165 197Z',C.tronco,{ang:1.5}).forma('M262 158L284 157L288 192L260 193Z',C.tronco,{ang:1.5})
  lata(d,184,150,25,32,COLORES[1],-.1);lata(d,258,146,25,32,COLORES[3],.16);lata(d,216,120,25,32,COLORES[0],.8);lata(d,246,84,25,32,COLORES[2],-.7);lata(d,290,112,25,32,COLORES[4],1.5);lata(d,206,74,22,28,COLORES[5],2.4)
  d.linea('M128 98Q160 72 196 84',{g:2.4}).linea('M200 98L190 88M228 78L224 64M240 118L254 116',{g:2.6});pina(d,212,98,23)
  monigote(d,'yo',{x:88,y:224,h:136,cara:'grito',md:[46,-74],mi:[-34,-30],pd:[20,-2],pi:[-16,0]});monigote(d,7,{x:34,y:226,h:104,cara:'risa',mi:[-20,-76],md:[22,-74]})},
 musica:{aire:'rumba',ritmo:132,acordes:'Am G F E Am',timbre:'ukelele',melodia:'A4 .5, C5 .5, E5 1, D5 .5, B4 .5, G4 1, A4 .5, C5 .5, F5 1, E5 1, G#4 .5, B4 .5, A4 2'},
 preparar(M,e,r){j=montar(M);recolocar(false)},
 restaurar(M){recolocar(false)},
 empezar(M,e,r){j.r=r;j.motor=crearMotor(M,r);j.ultimas=0;M.K.montarse(false);M.K.motor(j.motor,'A piñazos');j.motor.abrir();M.mandar(7,{ruta:null,rumbo:undefined,mira:{x:CX,z:CZ},espera:true,accion:'idle'})},
 tick(dt,M,e,r){
  const s=j.motor.s,{fisica,latas,y0}=j;fisica.paso(dt);pintar(dt)
  for(const b of latas)if(!b.cayo&&(b.p.y<y0+TABLA-.02)){b.cayo=true;r.suma()
   if(e.n===6&&!s.fin){s.fin=M.t;if(!M.quieto)M.camaraLenta(.30,.42);M.golpe(.12);M.luego(1.05,()=>{if(r.activa)r.fin({oro:s.tiros<=3,marca:s.tiros})})}}
  for(let i=fisica.lista.length-1;i>=0;i--){const b=fisica.lista[i];if(b.tipo!=='bola')continue;b.vive+=dt;b.malla.position.copy(b.p);b.malla.quaternion.copy(b.q);b.malla.scale.setScalar(1.35*(1-suave((b.vive-3.2)/.4)));if(b.vive>3.6){fisica.quitar(b);b.malla.removeFromParent()}}
  if(j.vuela&&!s.fin&&j.vuela.vive>1.15&&!j.vuela.contado){j.vuela.contado=true;reaccion(M,r,e.n-j.ultimas);j.ultimas=e.n}
 },
 fondo(dt){if(j&&!j.fisica.quietos){j.fisica.paso(dt);pintar(dt)}},
 acabar(M,e,r,bien){if(M.K.activo?.motor===j.motor)M.K.soltar();else j.motor?.cerrar();if(!bien){recolocar(false)}else M.luego(9,()=>{if(!r.activa&&M.dist({x:CX,z:CZ})>7)recolocar(false);else j.debe=true})},
 siempre:true
}
