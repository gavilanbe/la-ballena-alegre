// El mural de la ballena: una tabla en N5 donde se clavan las chapas. Con las 28, la ballena echa agua de verdad.
// dibujo.js es lo que hay pintado; tabla.js, la madera y las chapas; clavar.js, la escena; chorro.js, el agua.
import {crearTabla,W,H,CENTRO} from './tabla.js'
import {CUANTAS} from './dibujo.js'
import {hallazgos} from '../../../coleccion.js'
import {add} from '../../../fisica.js'
import {crearChorro,GRIFO} from './chorro.js'
import {escenaClavar,final} from './clavar.js'
import {sv} from '../escenas.js'
const {hypot,atan2,sin,cos,exp,min,PI}=Math,LEJOS=64
export function crearMural(K,M,E){
 // Entre los dos pinos que hay junto a la fuente de N5, mirando al camino.
 const cual=(x,z)=>M.fauna.troncos().reduce((a,b)=>hypot(b.x-x,b.z-z)<hypot(a.x-x,a.z-z)?b:a),I=cual(246,236),D=cual(246.7,240),a={},b={};M.fauna.eje(I,1.2,a);M.fauna.eje(D,1.2,b)
 const g=atan2(-(b.z-a.z),b.x-a.x),A={x:(a.x+b.x)/2,z:(a.z+b.z)/2,g,troncos:[I,D]};A.y=M.suelo(A.x,A.z)
 const P=(x,o)=>({x:A.x+x*cos(g)+o*sin(g),z:A.z-x*sin(g)+o*cos(g)}),fuera=p=>(p.x-A.x)*sin(g)+(p.z-A.z)*cos(g)
 let t=null,agua=null,mano=null,dicho=false
 const capas=()=>K.partida.items.filter(id=>id[0]==='c').map(id=>hallazgos.find(h=>h.id===id)).filter(Boolean)
 const puestas=()=>capas().slice(0,min(CUANTAS,M.V.mural||0)),faltan=()=>min(CUANTAS,capas().length)-min(CUANTAS,M.V.mural||0)
 const quita=()=>{agua?.quita();t?.quita();t=agua=null}
 const L={A,get tabla(){return t},get chorro(){return agua},capas,puestas,faltan,guarda:()=>K.save(),
  // La primera vez que echa agua, y ya para siempre.
  estrena(){if(M.V.mural<CUANTAS+1){M.V.mural=CUANTAS+1;K.save();M.premio(2);K.avisa('¡La ballena de N5!',3)}},
  clava(){if(!t?.lista||faltan()<1)return false;return !!E.corre(escenaClavar(K,M,L))},
  abre(){if(!t?.lista)return false;const {x,z}=P(1.02,1.22),pasos=final(K,M,L,{A,pisa(a,o){const q=P(a,o);K.p.set(q.x,M.suelo(q.x,q.z),q.z)}});return !!E.corre({x,z,bx:A.x,bz:A.z,g:g+PI+.62,despeja:2.2,pasos:pasos.slice(1),fin:L.cierra})},
  // Pase lo que pase con la escena, todo queda en su sitio y los críos vuelven a lo suyo.
  crios:[],
  cierra(){if(agua){agua.bulto(-1);agua.tapa(null);agua.gira(agua.abierto?1:0)}t?.peso(0);const C=L.crios;L.crios=[];for(const o of C)M.luego(2.4,o.suelta);L.guarda()},
  // Con la ballena ya estrenada, el grifo se abre y se cierra sin más.
  grifo(si=!agua.abierto){
   if(mano)return;let ya=false;const G=P(GRIFO[0],GRIFO[2]),y=A.y+GRIFO[1]+.09,mia={}
   mano=M.anima(.62,(u,dt)=>{if(K.activo)return;const k=sv(u/.36)*(1-sv((u-.72)/.28)),w=(u-.5)*(si?1.6:-1.6);if(K.velocidad<.3)K.rumbo+=M.vuelta(atan2(G.x-K.p.x,G.z-K.p.z)-K.rumbo)*(1-exp(-13*dt))
    // Hasta donde llega el brazo.
    const [X,Y,Z]=M.enMi(G.x,y,G.z),a=X+.20,b=Y-.96,c=Z-.05,q=min(1,.43/hypot(a,b,c))
    M.cuerpo(Object.assign(mia,{agacha:.46*k,inclina:.30*k,nuca:.12*k,cara:{ceja:.2*k,aprieta:.35*k*(1-sv((u-.5)/.2)),contenta:.7*sv((u-.5)/.2)*k},mano:s=>s<0?{k,x:-.20+a*q,y:.96+b*q,z:.05+c*q,rx:-.45,ry:0,rz:w,forma:'pinza',fuera:1,alza:0}:null}))
    if(u>.40&&!ya){ya=true;si?agua.abre():(agua.cierra(),agua.gira(0));M.sonar('chirria',{tono:si?1.05:.9})}},()=>{mano=null;if(K.motion.encargo===mia)M.cuerpo(null)})},
  tick(dt){const d=hypot(K.p.x-A.x,K.p.z-A.z);if(d>LEJOS+8)return quita()
   if(!t){if(d<LEJOS){t=crearTabla(K,M,A);agua=crearChorro(K,M,A,t)}return}
   if(!t.lista){if(t.prepara())t.pon(puestas());return}t.tick(dt);agua.tick(dt)
   // Quien esté por allí se lo dice, la primera vez que pasa con una chapa en la mochila.
   if(!dicho&&d<8&&!M.V.mural&&faltan()&&!K.activo&&!K.panel){const c=i=>hypot(K.gente[i].p.x-A.x,K.gente[i].p.z-A.z),i=K.gente.map((b,i)=>i).filter(i=>!K.gente[i].wet&&c(i)<11).sort((a,b)=>c(a)-c(b))[0];dicho=true;if(i!=null)M.dice(i,'¿Eso es una chapa? ¡Clávala en la tabla!',{dur:3.4})}},
  refresca(){t?.lista&&t.pon(puestas())},limpiar:quita,
  // Donde se posa la urraca: el canto de arriba, si hay chapas que mirar y el chorro está cerrado.
  get percha(){return M.V.mural&&!agua?.abierto?CANTO:null},
  // Lo que enseña el cuaderno, y dónde ponerse para verla.
  delante:P(0,2.2)}
 const p0=P(-W/2+.16,0),p1=P(.38,0),pm=P(-.3,0),CANTO={a:[p0.x,p0.z],b:[p1.x,p1.z],y:A.y+CENTRO+H/2+.004,n:[sin(g),cos(g)],x:pm.x,z:pm.z}
 add(A.x,A.z,W,.12,-g,1.5);const tap=P(GRIFO[0],GRIFO[2]);add(tap.x,tap.z,.10,.10,-g,.8)
 const S=P(0,.75);M.sitio({x:S.x,z:S.z,r:1.9,altura:1.0,prio:-.5,icono:'chapa',texto:()=>{const n=faltan();return n===1?'Clavar la chapa':`Clavar ${n} chapas`},permite:p=>!!t?.lista&&faltan()>0&&fuera(p)>.25,usa:()=>L.clava()})
 const Q=P(GRIFO[0],GRIFO[2]+.45);M.sitio({x:Q.x,z:Q.z,r:1.25,altura:.75,prio:-.45,icono:'gota',texto:()=>agua?.abierto?'Cerrar el grifo':'Abrir el grifo',permite:p=>!!t?.lista&&M.V.mural>=CUANTAS&&fuera(p)>.1,usa:()=>M.V.mural>CUANTAS?L.grifo():L.abre()})
 return L
}
