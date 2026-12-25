// El autoservicio entero: un solo motor, de la pila de bandejas al carro. Aquí se reparten las teclas,
// el dedo y la cámara; cada escena está en su módulo. Salir es siempre el mismo camino: `cerrar`.
import * as T from 'three'
import {crearEscena} from '../vivo/escena.js'
import {interior} from '../autoservicio.js'
import {floorAt} from '../fisica.js'
import {sala as luzSala,lim,suave} from './formas.js'
import {crearMando,mundo,local} from './mando.js'
import {crearBandeja,crearPila,crearManchas} from './bandeja.js'
import {crearGente} from './gente.js'
import {crearTrastos,pila,mantel,cubiertos} from './linea.js'
import {rail,ruedaHasta} from './rail.js'
import {crearVitrina} from './sirve.js'
import {caja,crearVisor} from './caja.js'
import {andar,lado} from './andar.js'
import {comer,crearMesa} from './comer.js'
import {recoger,crearCarro} from './recoger.js'
import {crearAmbiente} from './ambiente.js'
import {platoDelDia} from './estampas.js'
import {leerSelf} from './recuerdo.js'
import {RAIL,PLATOS,SUELO,RUMBO,SILLAS,self,localSelf} from './medidas.js'
import * as comidaS from './comida.js'
import * as formasS from './formas.js'
const {min,max,abs,hypot,random,PI}=Math

// Mientras se juega, los vecinos de fuera no gritan encima.
const MUDO={dos:[],con:()=>false}
export function prepararServicio(scene,audio,cancelar,vivo){
 const raiz=new T.Group();raiz.name='Self-service · en juego';raiz.position.set(280.4,0,375.6);raiz.rotation.y=RUMBO;raiz.userData.local=true;scene.add(raiz)
 const {sala:S,estampas:E}=interior,P=crearPila(raiz),manchas=crearManchas(raiz),trastos=crearTrastos(raiz,E)
 let q=null,K=null,M=null,esc=null,mando=null,t=0,cuadro=0
 const suena=(id,o={},tal)=>{if(!M)return;const n=tal?id:'self:'+id;if(o.x!=null){const w=mundo(o.x,o.y??1,o.z);o={...o,x:w.x,y:w.y,z:w.z}}M.sonar(n,o)}
 const B=crearBandeja(raiz,E,id=>suena(id)),G=crearGente(raiz),cercos=crearManchas(B.grupo,24),visor=crearVisor(raiz,S.visor),mesa=crearMesa(raiz),carro=crearCarro(raiz),ambiente=crearAmbiente(raiz,S);cercos.malla.name='Cercos del mantel';trastos.palancas([S.palancaHelado,...S.grifos.map(([x,y,z])=>[x-.046,y+.050,z])])
 // Lo que desde la calle no se distingue tras el cristal, en su sitio pero aparte: de lejos no se dibuja.
 const finos=new T.Group();finos.name='Menudencias';raiz.add(finos);for(const k in trastos.utiles)finos.add(...trastos.utiles[k].mallas);G.utiles=trastos.utiles;for(const n of ['Pollos del asador','Sartén de Manel','Tenedores','Palancas de los refrescos','Palanca del helado','Pila de bandejas'])finos.add(raiz.getObjectByName(n))
 // Lo que dura lo mismo que la partida: la capa que oye las teclas y el mando de manos y cámara.
 function despierta(){if(K)return;M=vivo().M;K=M.K;mando=crearMando(K,M);esc=crearEscena(K,{clase:'enSelf',salir:()=>cancelar()})}
 const APRIETA=['Space','KeyE','Enter'],aprieta=()=>esc.raton.abajo||APRIETA.some(k=>esc.teclas[k])
 function iniciar(a){
  a.motor=MUDO;despierta();K.frenar();const V=K.partida.self=leerSelf(K.partida.self)||{n:0};if(G.dia!==V.n||!G.todos.length){G.monta(V.n);E.hoy(V.n)}P.pon(max(6,P.malla.count));carro.pon(V.n);trastos.esconde();B.esconde()
  const l=local(K.p);q={raiz,S,E,B,G,pila:P,manchas,trastos,M,K,mando,esc,V,t:0,z:null,v:0,fase:'',cosas:[],pulsado:null,arrastre:null,yo:[l.x,l.z],sueltos:new Set(),cercos,visor,mesa,carro,ambiente,hoy:platoDelDia(V.n),ruedaHasta:z=>ruedaHasta(q,z),get aprieta(){return aprieta()},get quieto(){return !!K.prefs.quieto},suena,cancelar,
   tiembla:v=>mando.tiembla(v),posa(v=1){suena('posa',{fuerza:.6+.4*v,tono:.96+.08*random()});B.golpe(v);mando.tiembla(.35*v)},
   // Gotas que salpican y se quedan un rato en el suelo.
   gotea(x,y,z,n=8,v=1){const w=mundo(x,y,z);M.motas(w,{n,color:['#e8f4f8','#cfe3ea','#ffffff'],vel:.75*v,sube:1.1*v,cae:8.5,roza:.7,dur:.55,tam:.0062,crece:.8,suave:0,ancho:.30,alfa:.85});for(let i=0;i<min(4,n/3);i++)manchas.pon(x+(random()-.35)*.5,SUELO+.003,z+(random()-.5)*.75,.012+.020*random(),'#1d2a33',11+5*random(),.05)},
   // La cámara, con sitio para el dedo en pantallas altas: se echa atrás y se abre. `abre` y `sube` son solo para ellas:
   // más grados, y la mira más arriba, que mirando a los pies se le verían los hombros.
   plano(ojo,foco,o={}){const a=innerWidth/innerHeight,k=a<1?min(1,(1-a)/.54):0,f=(o.fov||62)+((o.atras?15:20)+(o.abre||0))*k;mando.mira(k?ojo.map((v,i)=>v+(v-foco[i])*(o.atras??.07)*k):ojo,k&&o.sube?[foco[0],foco[1]+o.sube*k,foco[2]]:foco,{...o,fov:f})},
   // Espera a que elijan. Devuelve la cosa tocada; si no se toca nada en concreto, la primera.
   // Lo pulsado hace un momento, cuando aún acababa lo anterior, vale; lo de antes, no. Y quien no suelta la tecla, sigue.
   fresca(){if(q.pulsado&&q.t-q.pulsado.t>.35)q.pulsado=null},
   *pide(cosas,{pista='toca',tras=1.6}={}){q.cosas=cosas;q.fresca();let h=0;while(!q.pulsado&&h<.55){const dt=yield;h=aprieta()&&!esc.raton.abajo?h+dt:0;esc.ensenaSi(pista,dt,tras)}const c=q.pulsado?.cosa||cosas[0];q.pulsado=null;q.cosas=[];esc.ensenaSi(null,0);return c}}
  document.body.classList.add('enSelf');esc.abrir({pulsa:pulsa,suelta:suelta,mueve(){},tecla:tecla,levanta(){}})
  q.vitrina=crearVitrina(q);cercos.limpia();mando.guion(partida(q))
 }
 const FASES={pila,mantel,cubiertos,rail,caja,andar,comer,recoger},ORDEN_F=Object.keys(FASES)
 function*partida(q,desde='pila'){
  for(const f of ORDEN_F.slice(ORDEN_F.indexOf(desde))){q.fase=f;yield*FASES[f](q)}
  while(true)yield
 }
 function pulsa(r){if(!q)return;q.pulsado={cosa:mando.debajo(q.cosas,r),raton:true,t:q.t}}
 function suelta(){}
 function tecla(c){if(q&&APRIETA.includes(c))q.pulsado={cosa:null,t:q.t}}
 function avanzar(dt){
  if(!q)return 'idle';q.t+=dt;q.yo[0]=mando.yo.x;q.yo[1]=mando.yo.z;mando.avanza(dt);B.avanza(dt);manchas.avanza(dt);cercos.avanza(dt);for(const k in q.vitrina)q.vitrina[k].avanza(dt,0,0);M.absorto=true;const pose=q.siente?'sit':'idle';if(q.fin)cancelar();return pose}
 function encuadrar(a,dt){if(q)mando.encuadra(dt)}
 // Al salir, por donde sea: nadie se queda con nada en la mano y quien juega acaba de pie en un sitio libre.
 function cerrar(){
  if(!q)return;M.calla(q.hecho?'yo':undefined);const tuya=['primero','segundo','postre'].map(h=>{const p=B.de(h);return p&&(p.queda>0?p.id:h==='postre'?-5:-1)}),y=mando.yo,[x0,z0]=q.siente?lado(q.elegida):[y.z>7.1?y.x:max(y.x,-.42),y.z];mando.cierra();mesa.esconde();ambiente.esconde();esc.cerrar();document.body.classList.remove('enSelf');B.esconde();trastos.esconde();for(const p of [...q.sueltos,...Object.values(q.vitrina||{})])p.suelta();cercos.limpia();trastos.molde.visible=false;if(q.hecho)carro.pon(q.V.n-1,tuya);G.puri.manda=G.manel.manda=false;G.vuelveMontse();P.pon(P.n)
  const [x,z]=self(x0,z0);K.p.set(x,floorAt(x,z),z);K.frenar();K.motion.seatMix=undefined;K.rumbo=K.guinada=y.g+RUMBO;q=null}
 // Cada cuadro, se juegue o no: la luz de la sala y su gente, solo si se está cerca.
 const frus=new T.Frustum(),mm=new T.Matrix4(),pt=new T.Vector3()
 function atender(T0,dt,p){
  t=T0;cuadro++;luzSala.reloj.value=t;luzSala.noche.value=scene.userData.noche?.value||0;const v=vivo();if(v)luzSala.dia.value=lim(1-.9*(v.K.dia||0))
  const [x,z]=localSelf(p.x,p.z),dist=hypot(max(0,abs(x)-5),max(0,abs(z-6.3)-13.8)),cerca=!!q||dist<17;raiz.visible=cerca;finos.visible=!!q||dist<8;carro.lejos(!finos.visible);if(!cerca){G.dentro=false;return}
  if(!v)return;despierta();const n=max(0,K.partida.self?.n|0);if(!G.dentro){G.dentro=true;if(!G.todos.length||G.dia!==n)G.monta(n);E.hoy(n);carro.pon(n)}if(!q)manchas.avanza(dt);trastos.avanza(dt)
  ambiente.avanza(t,dt,{M,dentro:hypot(max(0,abs(x)-5),max(0,abs(z-6.3)-13.8))<4,lejos:hypot(K.camera.position.x-raiz.position.x,K.camera.position.z-raiz.position.z),camara:local(K.camera.position,pt),B,lleva:q?.va,sentada:!!q?.sentada})
  const C=K.camera;frus.setFromProjectionMatrix(mm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse))
  G.avanza(t,dt,{M,K,yo:q?q.yo:[x,z],z:q&&q.enRail?q.z:null,jugando:!!q,fase:q?.fase,sentada:q?.sentada,asoma:q?.asoma,camara:C.position,cuadro,quieto:!!K.prefs.quieto,sala:luzSala,cerca:hypot(x+2,z-3)<13,ve:pp=>frus.containsPoint(pt.copy(pp.b.p).setY(1))||frus.containsPoint(pt.setY(.3))||frus.containsPoint(pt.setY(1.7))})}
 return {iniciar,terminar:cerrar,cerrar,avanzar,encuadrar,atender,
  tecla(e){esc.tecla(e)},
  cola:{get clientes(){return G.clientes},reservada(x,z){return G.todos.length>0&&[...G.reservadas].some(s=>{const [a,b]=self(SILLAS[s].x,SILLAS[s].z);return hypot(a-x,b-z)<.45})}},
  get partida(){return q},...DEBUG&&{taller:{...comidaS,...formasS,T,interior,B,G,P,trastos,get mando(){return mando},
   // Para las pruebas: empezar por la mitad, con la bandeja ya puesta.
   desde(f,z=-4.4,platos={}){mando.cierra();q.siente=null;q.sentada=false;q.cosas=[];q.pulsado=null;if(!B.grupo.visible||f==='rail'){B.nueva();B.secas(0);B.papel.visible=B.cub.visible=true;B.papel.position.set(0,.0062,0)}q.enRail=true;q.z=z;q.v=0;for(const c of G.clientes)if(c.fase==='cola'&&abs(c.z-z)<.95){c.z=c.bz=z+(c.z<z?-1.05:1.05);c.meta=null;c.meta0=null}mando.pon(-.27,z,-PI/2);B.grupo.position.set(RAIL.x,RAIL.y,z);if(f==='andar')q.plano([-.44,1.46,z],[-1.9,.96,z],{corte:true});if(f==='comer'||f==='recoger'){q.elegida=typeof z==='number'&&SILLAS[z]?z:0;const S=SILLAS[q.elegida],[a,b]=lado(q.elegida);mando.pon(a,b,0);q.enRail=false;q.z=null;if(f==='recoger')q.comido=true;B.grupo.position.set(f==='comer'?a:S.cx+S.l*.40,f==='comer'?1:.948,f==='comer'?b+.575:S.z);B.grupo.rotation.set(0,f==='comer'?0:-S.l*PI/2,0,'YXZ');B.saltar()}for(const h in platos){const p=comidaS.crearPlato(platos[h]);p.precio=PLATOS[platos[h]].precio;raiz.add(p.grupo);B.punto(...Object.values(B.sitio(h)),p.grupo.position);p.grupo.rotation.y=B.grupo.rotation.y;B.toma(p,h);if(platos[h]===11){p.sabor(0);p.pon(.8);p.conHielo=3;p.conPajita=1}}mando.cam.corte=true;mando.guion(partida(q,f))},mundo,local}}}
}
