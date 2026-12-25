// El timbre del pilar de delante: una caja con los cables pelados y un rótulo hecho a mano. Se aprieta y no suena
// nada; hasta que, al rato, alguien lo hace con la boca desde dentro. Si se mantiene, aguanta la nota lo que le dé
// el aire. Y a quien insiste le contesta: de paso, le cuenta que se entra por detrás.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {enMundo} from './dentro.js'
import {DENTRO} from './verja.js'
const {sin,cos,min,max,abs,hypot,exp,floor,random,PI}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
// En metros de la casa. Quien llama se pone al sesgo, a la derecha del pilar: así, desde la furgoneta, se le ve la cara. Y con el
// hombro enfrente del botón, que si el brazo cruza el pecho se le arruga la manga.
const G=.153,CAJA=[-1.292,.93,4.272],AL=.94,LEJOS=.42,PIE=[CAJA[0]+sin(AL)*LEJOS+.055,CAJA[2]+cos(AL)*LEJOS-.075],LLAMA=DENTRO+AL+PI,VOZ=[-1.7,1.30,3.3],ESQUINA=[4.6,1.1,2.4],PULSA=['Space','KeyE','Enter','KeyW','ArrowUp']
// EL LOCO, a rotulador, en trazos de 0 a 1.
const LE=[[[.8,1],[.12,1],[.1,0],[.85,.02]],[[.1,.52],[.66,.54]]],LL=[[[.15,1],[.1,0],[.85,.04]]],LO=[[[.5,1],[.08,.72],[.12,.22],[.52,0],[.92,.3],[.86,.8],[.48,1]]],LC=[[[.9,.84],[.5,1],[.08,.66],[.14,.2],[.52,0],[.92,.16]]]
const SUELTAS=[['…está roto.','Ya lo veo, ya.'],['…ahora no puedo.','¿Y luego?'],['…estoy en la ducha.','¡Si no hay ducha!'],['…vuelve el martes.','¿Qué martes?'],['…no queremos nada.','¡Si no vendo nada!'],['…ya bajo.','…No baja.'],['…se ha equivocado.','¡Que lo pone aquí!'],['…¿la contraseña?','¿Eh… ballena?']]
export function crearTimbre(K,M,A,mem,libre){
 const caja=M.prop('El timbre del loco',({sumar,caja,curva})=>{
  caja('#d8d0b8',0,0,0,.076,.114,.022);caja('#c4bba2',0,.058,.002,.080,.006,.026);sumar(new T.TorusGeometry(.0180,.0034,6,20),'#9a937f',0,.024,.0115)
  caja('#f1ecdb',0,-.028,.0114,.066,.022,.0012);caja('#c9b56a',-.036,-.028,.0121,.014,.026,.0008);caja('#c9b56a',.036,-.029,.0121,.014,.026,.0008)
  ;[LE,LL,null,LL,LO,LC,LO].forEach((L,i)=>L?.forEach(t=>curva('#26304f',.00095,t.map(([x,y])=>[-.0262+i*.0076+x*.0058,-.0345+y*.0125,.0126]),4)))}),
  // Los cables, que no van a ninguna parte.
  cables=M.prop('Los cables del loco',({curva})=>{curva('#b5352b',.0021,[[-.012,0,.002],[-.021,-.030,.014],[-.009,-.060,.022],[-.020,-.086,.014]],6);curva('#2f62a8',.0021,[[.010,0,.002],[.016,-.024,.013],[.037,-.044,.018],[.031,-.072,.028]],6);curva('#d58b46',.0011,[[-.020,-.086,.014],[-.024,-.095,.011]],4);curva('#d58b46',.0011,[[.031,-.072,.028],[.028,-.081,.033]],4)}),
  boton=M.prop('El pulsador del loco',({sumar})=>sumar(new T.CylinderGeometry(.0128,.0142,.010,18).rotateX(PI/2),'#c23a2c')),grupo=new T.Group()
 grupo.name='El timbre';grupo.position.set(...CAJA);grupo.rotation.set(0,G,.075,'YXZ');grupo.add(caja,boton,cables);boton.position.set(0,.024,.0165);cables.position.set(0,-.056,0);A.grupo.add(grupo);grupo.updateMatrixWorld(true)
 const s={modo:'fuera',cola:[],a:0,v:0,d:0},W={oye:0,cables:0,esquina:0,yo:0};let esc=null
 const P=(x,y,z)=>{const q=enMundo(x,y,z);return [q.x,q.y,q.z]},estrecho=()=>K.camera.aspect<.85,yo=(t,o={})=>M.dice('yo',t,{dur:1.6,...o}),meneo=k=>{s.v+=k*(s.v<0?-1:1)}
 // La voz de dentro. Siempre en el mismo bocadillo, que se va cambiando.
 const QUIEN={p:enMundo(VOZ[0],1.0,VOZ[2]),eyes:0,i:24},habla=(t,o={},son='ecoRaro',f={})=>{if(son)M.sonar(son,{...enMundo(...VOZ),fuerza:1.5,...f});M.dice(QUIEN,t,{dur:1.7,clase:'eco',voz:false,en:estrecho()?[.30,.24]:[.155,.33],...o})}
 // Lo que va a pasar, en fila: si se deja a medias, no pasa.
 const luego=(t,f)=>{s.cola.push([s.tt+t,f]);s.cola.sort((a,b)=>a[0]-b[0])},calla=t=>luego(t,()=>{s.ocupa=false;s.mira=null})
 const susto=k=>{s.susto=max(s.susto,k);M.golpe(.04*k);meneo(1.5*k)}
 const toquetea=t=>{luego(t,()=>{s.mira='cables'});luego(t+.55,()=>{meneo(5);M.sonar('clicLuz',{...enMundo(...CAJA),fuerza:.5,tono:1.5})})}
 // Cinco timbrazos, «una copita de ojén». Los dos que faltan los pone él.
 const ojen=q=>{if(q.length!==5)return false;const T_=q[4]-q[0];return T_>.6&&T_<3.4&&[1/3,1/6,1/6,1/3].every((k,i)=>abs((q[i+1]-q[i])/T_-k)<.075)}
 function contesta(){
  const v=mem.b||0,q=s.golpes,n=q.length;s.golpes=[];s.ocupa=true
  if(ojen(q)){habla('…din, din.',{dur:1.5},'donDentro',{tono:1.12,fuerza:1.5});luego(.34,()=>M.sonar('donDentro',{...enMundo(...VOZ),fuerza:1.6,tono:1.12}));luego(1.2,()=>{s.mira='yo';s.risa=1;yo('¡Se la sabe!')});return calla(3.0)}
  if(n>3){habla('…¡QUE YA VA!',{clase:'eco grande'});luego(.3,()=>susto(.9));luego(2.7,()=>{s.mira='yo';yo('…No viene.')});return calla(4.3)}
  mem.b=min(999,v+1);mem.guarda()
  if(v>1){const [a,b]=SUELTAS[v<2+SUELTAS.length?v-2:floor(random()*SUELTAS.length)];habla(a);luego(.3,()=>susto(.3));luego(1.8,()=>{s.mira='yo';yo(b)});return calla(3.4)}
  habla(n>1?'…din, don. Din, don.':'…din, don.',{dur:n>1?2.4:1.8},'dinDon');if(n>1)luego(1.1,()=>M.sonar('dinDon',{...enMundo(...VOZ),fuerza:1.4,tono:1.03}));luego(.45,()=>susto(v?.35:1))
  if(!v){toquetea(1.7);luego(2.5,()=>yo('Si no tiene ni cables…',{dur:1.9}));luego(3.6,()=>{s.mira='yo'});return calla(4.8)}
  // «Ah, vale.» Media vuelta, un paso… y se da cuenta. Y al final se queda mirando por dónde se va a la parte de atrás.
  luego(2.2,()=>yo('¿Hola?',{dur:1.0}));luego(2.9,()=>{s.mira='oye'});luego(3.6,()=>habla('…no hay nadie.'));luego(5.3,()=>{s.mira=null;yo('Ah, vale.',{dur:1.0})});luego(5.8,()=>{s.seva=true})
  luego(7.3,()=>{s.seva=false;s.zas=1;susto(1);yo('¿¡Cómo que no hay nadie!?',{dur:1.7,clase:'grito'})});luego(9.2,()=>{s.mira='oye'});luego(9.7,()=>habla('…por detrás.',{dur:2.0}));luego(11.2,()=>{s.mira='esquina'});luego(11.8,()=>yo('¿Por detrás?',{dur:1.4}));luego(13.4,()=>{s.ocupa=false;K.soltar()})}
 // ── Apretar ──
 function pulsa(){
  if(s.modo==='llega'){s.prisa=true;s.suelto=false;return}if(s.modo!=='timbre'||s.aprieta)return
  s.aprieta=true;s.suelto=false;s.ta=0;s.golpes.push(s.tt);s.toco=true;s.calla=0;s.seva=false;if(!s.ocupa)s.mira=null;meneo(1.6);M.sonar('clicLuz',{...enMundo(...CAJA),fuerza:1.7})}
 // Un toque muy corto también se ve: el dedo no suelta hasta haber hundido el botón.
 function levanta(){
  if(!s.aprieta||s.ta<.12){s.suelto=true;return}s.aprieta=s.suelto=false;s.calla=0;M.sonar('clicLuz',{...enMundo(...CAJA),fuerza:.9,tono:.86});const L=s.larga;if(!L)return
  s.larga=null;s.golpes=[];L.h.corta();s.ocupa=true;habla('…d'+'i'.repeat(min(18,3+floor(L.t*5)))+'n, don.',{dur:1.9},'donDentro');const v=mem.b||0;if(!v){mem.b=1;mem.guarda();toquetea(.9)}
  luego(1.7,()=>{if(v)s.mira='yo';s.risa=v?1:0;yo(v?M.elige(['¡Qué pulmones!','No se cansa, el tío.','¡Otra, otra!']):'Si no tiene ni cables…',{dur:1.7})});if(!v)luego(2.8,()=>{s.mira='yo'});calla(v?3.4:4.0)}
 // Mientras se aprieta, hay quien aguanta la nota. Hasta que se queda sin aire.
 function aguanta(dt){
  s.ta+=dt;if(s.suelto&&s.ta>=.12)return levanta()
  if(!s.larga){if(s.ta>.55&&!s.ocupa){s.larga={t:0,n:0,h:M.suena('dinLargo',{...enMundo(...VOZ),fuerza:1.5,vol:1})};susto(.6)}else return}
  const L=s.larga;L.t+=dt;if(L.t>=L.n*.85&&L.n<5){habla('…d'+'i'.repeat(3+4*L.n)+'n',{dur:1.6,clase:L.n>1?'eco grande':'eco'},null);L.n++}
  if(L.t>3.7){s.larga=null;s.golpes=[];s.aprieta=false;L.h.corta();s.ocupa=true;susto(.9);habla('…¡cof, cof! ¡COF!',{dur:1.9,clase:'eco grande'},'tosDentro');luego(1.9,()=>yo('¡Ay! Perdón, perdón…',{dur:1.6}));luego(3.9,()=>habla('…nada, nada.'));calla(5.4)}}
 function monta(){if(esc)return;esc=crearEscena(K,{clase:'jLoco',salir:()=>K.soltar()})}
 function nuevo(){return {cine:true,s,despeja:1.1,
  abrir(){monta();Object.assign(s,{modo:'llega',t:0,tt:0,x0:K.p.x,z0:K.p.z,cola:[],golpes:[],aprieta:false,prisa:false,suelto:false,ta:0,calla:0,ocupa:false,larga:null,susto:0,zas:0,risa:0,mira:null,seva:false,toco:false,k:0,d:0,gira:0,pasos:0});for(const k in W)W[k]=0;M.desdeAqui()
   esc.abrir({pulsa,suelta:levanta,tecla(k){if(PULSA.includes(k))pulsa()},levanta(k){if(PULSA.includes(k))levanta()}})},
  tecla:e=>esc.tecla(e),avanzar:paso,encuadrar:(_,dt)=>encuadra(dt),
  cerrar(){s.larga?.h.corta();s.larga=null;s.cola=[];s.modo='fuera';s.aprieta=false;esc.cerrar();M.cuerpo(null);K.lente();K.anda(0,1/60);M.calla('yo');M.calla(QUIEN)}}}
 function paso(dt){
  const p=K.p,t=s.t+=dt;s.tt+=dt;while(s.cola.length&&s.cola[0][0]<=s.tt)s.cola.shift()[1]();if(s.modo==='fuera')return 'idle'
  s.susto=max(0,s.susto-dt*.95);s.zas=max(0,s.zas-dt*1.1);s.risa=max(0,s.risa-dt*.5);const j=min(1,s.susto)
  // Llegar: los últimos pasos los da sola. Con el respingo se echa atrás, y si se va, se va andando.
  s.gira=M.hacia(s.gira,s.seva?1:0,s.seva?4.2:15,dt);s.pasos=s.seva&&s.gira>.5?min(1,s.pasos+dt/.75):M.hacia(s.pasos,0,9,dt);const e=.13*sv(j*1.4),u=s.modo==='llega'?sv(t/.42):1,[X,,Z]=P(PIE[0]+sin(AL)*e-.04*s.pasos,0,PIE[1]+cos(AL)*e+.44*s.pasos),x=mez(s.x0,X,u),z=mez(s.z0,Z,u)
  K.anda(min(2.2,hypot(x-p.x,z-p.z)/max(dt,.004)),dt);p.x=x;p.z=z;p.y=M.suelo(x,z);if(s.modo==='llega'&&t>.5){s.modo='timbre';s.t=0;if(s.prisa){const q=s.suelto;s.prisa=false;pulsa();s.suelto=q}}
  if(s.aprieta)aguanta(dt);else if(s.golpes.length&&!s.ocupa&&((s.calla+=dt)>.95||s.golpes.length>7))contesta()
  const oye=s.toco&&!s.aprieta&&!s.ocupa&&s.golpes.length&&s.calla>.22||s.mira==='oye'||s.larga&&s.larga.t>.5;for(const k in W)W[k]=M.hacia(W[k],(k==='oye'?oye:s.mira===k)&&j<.5?1:0,k==='esquina'?5:7.5,dt)
  // Hacia el botón, de vuelta al paseo o hacia la esquina de la casa.
  const hacia=mez(LLAMA+2.0*s.gira,LLAMA-2.26,sv(W.esquina));K.rumbo+=M.vuelta(hacia-K.rumbo)*(1-exp(-(s.zas>.1?20:11)*dt))
  s.k=M.hacia(s.k,s.seva||s.mira==='esquina'||s.mira==='yo'?0:1,s.seva?12:8,dt);s.d=M.hacia(s.d,s.aprieta?1:0,s.aprieta?38:22,dt)
  esc.ensenaSi(s.modo==='timbre'&&!s.toco?'toca':null,dt,1.0,{tecla:'espacio'});cuerpo();return 'idle'}
 const gesto={ceja:0,arquea:0,tuerce:0,pasma:0,contenta:0,risa:0,bosteza:0,aprieta:0}
 function cuerpo(){
  const {oye:o,cables:c,yo:y,esquina:e}=W,d=s.d,j=min(1,s.susto),en=(x,y,z,l=0)=>{const q=enMundo(x,y,z),r=M.enMi(q.x,q.y,q.z);r[2]-=l;return r},larga=s.larga?1:0
  // La mano: el índice al botón (de la palma a la yema hay diez centímetros), plana en el pilar mientras se escucha, o a tocar el cable.
  const B=en(CAJA[0]+.003,CAJA[1]+.024,CAJA[2]+.018,.098+.050*(1-d)),R=en(CAJA[0]+.02,.80,CAJA[2]+.012),C=en(CAJA[0]-.004,CAJA[1]-.125,CAJA[2]+.026,.098),oo=s.aprieta?0:o,m=i=>mez(mez(B[i],R[i],oo),C[i],c)
  const q=c>.5?enMundo(CAJA[0],CAJA[1]-.12,CAJA[2]):e>.4?enMundo(...ESQUINA):y>.5?M.ojo:s.seva?null:enMundo(...CAJA)
  gesto.ceja=.25+.9*j+.5*o+.35*c+.3*e+.2*y;gesto.arquea=(1.3*y+.5*c)*(1-s.risa);gesto.tuerce=(.95*y+.35*c)*(1-s.risa)+.6*o*(1-larga);gesto.pasma=1.4*j;gesto.contenta=.5-1.2*j-.8*y*(1-s.risa)-.5*o*(1-larga)-.3*c+.5*larga+.4*s.risa;gesto.risa=.5*larga+.6*s.risa;gesto.bosteza=.3*max(j,min(1,s.zas));gesto.aprieta=.3*d
  const salta=s.zas>.55&&!M.quieto?sin(PI*(1-s.zas)/.45):0
  M.cuerpo({agacha:.10+.08*d+.10*o+.26*c,inclina:.09+.05*d+.13*o+.13*c-.21*j,giro:-.24*(1-y)*s.k-.10*o,vuelve:(estrecho()?.48:.26)*(1-o)*(1-y)*s.k+1.02*o+.95*y+.42*j,tuerce:.26*o,nuca:.10*c-.06*o-.11*j,lado:.010*sin(K.t*1.1),firme:1,cara:gesto,vista:o>.5&&!c?[.45*sin(K.t*1.7),.55]:q?M.vista(q.x,q.y,q.z):undefined,
   pies:salta>0?[{y:.10*salta,z:.02,punta:.3*salta},{y:.10*salta,z:-.02,punta:.3*salta}]:undefined,
   mano:l=>{if(j>.3&&!s.aprieta){const k=min(1,(j-.3)*3);return {k,x:l*.13,y:.90,z:.21,rx:-2.45,ry:l*-.6,rz:l*-.2,forma:'abierta',fuera:1,alza:.3}}
    return l>0?{k:s.k,x:m(0),y:m(1),z:m(2),rx:mez(mez(-.10,-2.8,oo),.12,c),ry:mez(0,G-AL,oo*(1-c)),rz:0,forma:oo>.5&&c<.5?'abierta':'indice',fuera:.35,alza:-1,frente:-.25}:null}})}
 // ── La cámara: desde encima del capó, con el rótulo a un lado y la cara de quien llama al otro ──
 // En vertical se arrima y abre la lente: medio metro más atrás, el capó tapa el tercio de abajo.
 function encuadra(dt){
  const v=estrecho(),e=sv(W.esquina),o=W.oye,z=s.zas>0&&!M.quieto?sv(s.zas)*4:0,l=s.larga?min(1,s.larga.t/3.4):0,g=s.pasos,en=(a,b)=>P(...a.map((n,i)=>mez(n,b[i],e)))
  // Al final se levanta por encima de su hombro para enseñar por dónde se da la vuelta.
  M.camara(v?en([-1.82,1.44,5.24],[-1.95,1.92,5.62]):en([-1.92+.10*o-.30*g,1.28+.04*g,4.98+.18*g],[-1.98,1.72,5.62]),v?en([-1.08+.10*g,1.0,4.46+.36*g],[0,.95,4.28]):en([-1.05-.11*o,1.02,4.44-.09*o+.20*g],[1.3,.95,4.05]),{fov:(v?mez(72,59,e):44)-3.5*o-5*l-1.5*s.d+5*e+5*g-z,dt,k:z?12:e>.02?3.4:5})}
 const [bx,,bz]=P(PIE[0],0,PIE[1])
 const entrar=()=>{const m=nuevo();K.motor(m,'');m.abrir();return m}
 const sitio=M.sitio({x:bx,z:bz,r:1.1,prio:-1.7,altura:1.22,delante:false,texto:'Llamar al timbre',icono:'campana',permite:()=>s.modo==='fuera'&&!K.activo&&!K.enBici&&libre(),usa:entrar})
 return {s,W,sitio,grupo,entrar,VOZ,PIE,get abierto(){return s.modo!=='fuera'},
  // Los cables cuelgan de verdad: se menean con el dedo, con el respingo y con un soplo de aire.
  ve(x,z,dt){const d=hypot(x-PIE[0],z-PIE[1]);grupo.visible=d<26;if(d>8)return;s.v+=(-95*s.a-3.2*s.v+(random()<.004?1.2:0))*min(.04,dt);s.a+=s.v*min(.04,dt);s.a=max(-.7,min(.7,s.a));cables.rotation.set(.35*s.a,0,s.a);grupo.rotation.z=.075+.10*s.a;if(s.modo==='fuera')s.d=M.hacia(s.d,0,22,dt);boton.position.z=.0165-.0062*s.d}}
}
