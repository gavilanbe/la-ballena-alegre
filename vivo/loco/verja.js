// La verja de la casa del loco, con las manos: se zarandea, se mete la cara entre los barrotes hasta que los
// ojos se hacen a lo oscuro, se grita a ver quién contesta y se tira una piedrecita a ver si vuelve.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {picto} from '../../pictos.js'
import {alMundo,casa,verja} from '../../casa-loco.js'
import {enMundo} from './dentro.js'
const {sin,cos,atan2,hypot,min,max,abs,exp,floor,PI,random,sign}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v))
export const DENTRO=-casa.a,PIE=[-1.058,verja.z-.37]
const BARRAS=[-1.239,-.880],MIRILLA=[-1.161,-.956]
// Lo que se grita y lo que contesta. La última palabra no siempre es la tuya.
const GRITOS=[
 {t:'¿HAY ALGUIEEEN?',e:['¿…alguieeen?','…guieeen…','…en…'],r:[null,null,'…no','…ahora no','…está cerrado','…¿y ahí?']},
 {t:'¡HOLAAAA!',e:['…olaaaa…','…laaa…','…aa…'],r:[null,'…buenas','…hola, hola']},
 {t:'¡ECOOOO!',e:['…ecooo…','…cooo…','…oo…'],r:[null,'…que sí, que eco','…otro igual']},
 {t:'¡SOY YO!',e:['…soy yooo…','…yooo…','…oo…'],r:['…ya lo sé','…¿otra vez?','…no, soy yo']},
 {t:'¿VIVE ALGUIEN AQUÍ?',e:['¿…aquííí?','…quííí…','…í…'],r:[null,'…a ratos','…solo en agosto']}]
export function crearVerja(K,M,A,D,C,mem){
 const S=A.sueltos,s={modo:'fuera',t:0};let esc=null,botones=null,motor=null
 const en=(x,z)=>alMundo(x,z),tactil=()=>K.tactil,estrecho=()=>K.camera.aspect<.85
 // ── Los golpes de la verja, venga de quien venga el empujón ──
 const calla={};let golpes=0,racha=0
 function golpea(G,quien){for(const g of G){const h={tope:'verjaGolpe',cadena:'cadenaToca',candado:'candadoToca',chapa:'chapaBate'}[g.tipo];if(K.t-(calla[g.tipo]??-9)<(g.tipo==='tope'?.13:g.tipo==='cadena'?.09:.16))continue;calla[g.tipo]=K.t
   const f=g.tipo==='tope'?min(1.3,g.v*.95):min(1,.25+g.v*.5);if(f<.12)continue;M.sonar(g.tipo==='tope'&&f<.5?'verjaMeneo':h,{...enMundo(-.5,1.2,verja.z),fuerza:f,variante:floor(random()*4),tono:M.entre(.95,1.06)})
   if(g.tipo==='tope'&&g.v>.45){golpes++;racha+=g.v;quien?.(g);if(!M.quieto&&g.v>.7)M.golpe(.010*min(1.6,g.v))
    M.motas(enMundo(-.5+(random()-.5)*2.4,1.9+.3*random(),verja.z-.03),{n:4,color:['#a4562a','#7c3d1f','#5e8a7c'],vel:.25,sube:.1,cae:5,roza:.6,dur:1.1,tam:.016,crece:1,ancho:.25,alfa:1,forma:'trozo'})}}}
 // ── Lo que se siente ──
 const yo=(t,o={})=>M.dice('yo',t,{dur:1.3,...o,...(s.dentro?{en:[.5,estrecho()?.80:.90]}:{})})
 D.habla=(t,o)=>{if(s.modo!=='fuera')yo(t,o)}
 D.susto=k=>{if(s.modo==='fuera')return;s.susto=max(s.susto||0,k);M.golpe(.05*k);M.sonar('corazon',{fuerza:1+.4*k});for(let i=1;i<4+4*k;i++)M.luego(i*(.52+.04*i),()=>s.modo!=='fuera'&&M.sonar('corazon',{fuerza:(1+.3*k)*(1-i*.10)}))}
 D.empujon=k=>{S.vel[0]+=1.5*k;S.vel[1]+=1.5*k;S.dormida=0;M.sonar('verjaMeneo',{...enMundo(-.6,.4,verja.z),fuerza:.5+.5*k})}
 let voces=0;const quien=[20,21,22,23].map(i=>({p:enMundo(0,1,0),eyes:0,i}));D.contesta=(texto,[x,y,z],{mudo,clase='eco',dur=1.7,tarda=0,en}={})=>{if(!mudo)M.sonar('ecoRaro',{...enMundo(x,y,z),fuerza:1.4,variante:floor(random()*4),delay:tarda});const q=quien[voces++%4];q.p=enMundo(x,y-.3,z);M.dice(q,texto,{dur,tarda,clase,voz:false,en})}
 // ── Gritar ──
 let ult=-1,gritos=0
 function coge(){if(s.grito||s.piedra)return;s.grito={f:'coge',t:0};M.sonar('inspira',{fuerza:.8})}
 function grita(){const g=s.grito;if(!g||g.f!=='coge')return;if(g.t<.16){g.suelta=true;return}const a=min(1,g.t/.9);g.f='grita';g.t=0;g.a=a
  if(D.jesus>0){D.jesus=0;yo('¡JESÚS!',{dur:1.2,clase:'grito'});M.sonar('grita',{tono:1.12,fuerza:.9});M.luego(1.7,()=>D.contesta('…gracias',[-3.6,1.6,2.4]));g.dur=1.0;return}
  let i;const n=mem.g=(mem.g||0)+1;if(n===1)i=0;else do i=floor(random()*GRITOS.length);while(i===ult);ult=i
  const q=GRITOS[i],t=i===3&&n>4?`¡SOY ${(K.nombre()||'YO').toUpperCase().slice(0,12)}!`:q.t,ali=t.replace(/([AEIOÍ])\1+/,(m,c)=>c.repeat(2+Math.round(4*a)));g.dur=.75+.5*a
  s.escucha=s.dentro?0:3.0;yo(ali,{dur:1.0+.5*a,clase:'grito',voz:false});M.sonar('grita',{fuerza:.75+.35*a,tono:M.entre(.98,1.05)});M.golpe(.012+.02*a);D.anima=1
  M.sonar('gritaEco',{...enMundo(-.5,1.5,1.5),delay:.42,fuerza:.9+.4*a});q.e.slice(0,a>.45?3:2).forEach((e,k)=>D.contesta(e,[-1,1.5,1],{mudo:true,tarda:.75+.80*k,dur:1.05-.12*k,clase:'eco e'+(k+1),en:s.dentro||!estrecho()?[[.27,.56],[.72,.40],[.36,.24]][k]:[[.24,.60],[.76,.44],[.34,.26]][k]}))
  // De vez en cuando el eco se sale del guion.
  gritos++;const r=n===2?'…no':gritos>1&&random()<.42||i===3?M.elige(q.r.filter(Boolean)):null
  if(r&&n>1){if(s.escucha)s.escucha=5.6;M.luego(3.0,()=>{if(s.modo==='fuera')return;D.contesta(r,[-2.8,1.3,1.9],{dur:2.0,clase:'eco raro',en:[.74,estrecho()?.36:.42]});M.luego(.62,()=>{D.susto(.45);yo(M.elige(['¿¡Eh!?','Eso no lo he dicho yo.','¿…Has oído eso?']),{dur:1.5})})})}
  if(random()<.4||n===1)M.luego(.35,()=>D.palomas?.())}
 // ── La piedrecita ──
 function agarraPiedra(){if(s.grito||s.piedra||D.ocupada())return;s.piedra={f:'coge',t:0,k:0};M.sonar('piedrita',{fuerza:.5})}
 function lanza(){const g=s.piedra;if(!g||g.f!=='coge')return;if(g.t<.42){g.suelta=true;return}const p=sv((g.t-.42)/.9);g.f='tira';g.t=0;g.p=p}
 function vuela(){const g=s.piedra,a=s.dentro?s.f:lim(-(esc?.raton.visto&&!K.tactil?esc.raton.x:0)*.35,-.35,.35),v=mez(2.7,6.4,g.p),e=s.dentro?s.v*.6:0;D.tira(-1.06+.05*sin(a),1.12,verja.z+.10,sin(a)*v*cos(e),mez(1.5,2.0,g.p)+v*sin(e),cos(a)*v*cos(e));M.sonar('soplido',{fuerza:.35,tono:1.6})}
 // ── Asomarse y apartarse ──
 // Si aún está gritando o con el brazo en alto, se apunta y va en cuanto acabe.
 function asoma(){if(s.modo!=='verja')return;if(s.grito||s.piedra){s.cola=true;return}s.cola=false;s.modo='entra';s.t=0;s.ad=0;s.f=s.f0=0;s.v=s.v0=0;s.libre=false;M.sonar('cadenaToca',{...enMundo(-.9,1.1,verja.z),fuerza:.5})}
 function aparta(){if(s.modo!=='ojo')return;s.modo='sale';s.t=0;D.corta()}
 const boton=(k,b)=>{if(k==='ojo'){if(!b)return;s.modo==='ojo'?aparta():asoma()}else if(k==='voz')b?coge():grita();else b?agarraPiedra():lanza()}
 function monta(){
  if(esc)return;esc=crearEscena(K,{clase:'jLoco',salir:()=>K.soltar()});botones=document.createElement('div');botones.className='mandos'
  botones.innerHTML=[['ojo','ojo','E','Asomarse'],['voz','altavoz','Q','Gritar'],['piedra','piedra','R','Tirar una piedrecita']].map(([k,p,t,n])=>`<button data-k="${k}" aria-label="${n}" title="${n}">${picto(p)}<kbd>${t}</kbd></button>`).join('');esc.el.append(botones)
  for(const b of botones.children){b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('va');boton(b.dataset.k,true)};b.onpointerup=b.onpointercancel=e=>{e.stopPropagation();b.classList.remove('va');boton(b.dataset.k,false)};b.onclick=e=>e.stopPropagation();b.oncontextmenu=e=>e.preventDefault()}}
 const LADO={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1},ALTO={ArrowUp:1,ArrowDown:-1}
 function nuevo(){
  return motor={cine:true,s,despeja:1.2,
   abrir(){monta();const c=esc.el;Object.assign(s,{modo:'llega',t:0,tt:0,x0:K.p.x,z0:K.p.z,k:0,F:0,tira:0,manos:0,f:0,v:0,ad:0,dentro:false,susto:0,zoom:0,fijo:0,grito:null,piedra:null,quieto:0,zar:0,eco:0,dio:0,cayo:0,cola:false,escucha:0});golpes=racha=0;M.desdeAqui()
    esc.abrir({
     pulsa(r){s.toque={t:K.t,x:r.x,y:r.y,m:0};s.f0=s.f;s.v0=s.v},
     mueve(r){const q=s.toque;if(q&&r.abajo)q.m=max(q.m,hypot(r.x-q.x,(r.y-q.y)))},
     suelta(r){const q=s.toque;s.toque=null;if(!q)return;const corto=K.t-q.t<.26&&q.m<.05;if(corto)toque()},
     tecla(k){if(k==='KeyE'||k==='Enter'){if(s.modo==='ojo'&&D.va?.llama)D.va.empuja();else boton('ojo',true)}else if(k==='KeyQ')coge();else if(k==='KeyR')agarraPiedra();else if((k==='KeyW'||k==='ArrowUp')&&s.modo==='verja')asoma();else if(k==='KeyS'&&s.modo==='ojo')aparta();else if(k==='Space'&&s.modo==='ojo')toque();if(k in LADO&&s.modo==='verja'){s.empuja=.16;s.sentido=LADO[k]}},
     levanta(k){if(k==='KeyQ')grita();else if(k==='KeyR')lanza()}})
    mem.v=(mem.v||0)+1;mem.guarda()},
   tecla:e=>esc.tecla(e),
   avanzar(dt){return paso(dt)},encuadrar(_,dt){encuadra(dt)},
   cerrar(){mem.guarda();esc.cerrar();botones.classList.remove('va');s.modo='fuera';s.dentro=false;C.apaga();A.dentro.grano.value=0;S.hojas[0].visible=true;D.corta();M.cuerpo(null);K.lente();K.anda(0,1/60);motor=null;M.calla('yo');quien.forEach(q=>M.calla(q));D.alSalir?.()}}}
 // Un toque: desde fuera, asomarse; desde dentro, darle a la pelota.
 function toque(){if(s.modo==='verja')asoma();else if(s.modo==='ojo'&&D.va?.llama)D.va.empuja()}
 // ── En cada fotograma ──
 function paso(dt){
  const p=K.p,t=s.t+=dt;s.tt+=dt;s.susto=max(0,(s.susto||0)-dt*1.5);const [X,Z]=en(...PIE),r=esc.raton,T_=esc.teclas
  // Llegar: los últimos pasos los da sola.
  if(s.modo==='llega'){const u=sv(t/.5);p.x=mez(s.x0,X,u);p.z=mez(s.z0,Z,u);p.y=M.suelo(p.x,p.z);if(t<.5)K.anda(hypot(X-s.x0,Z-s.z0)/.5,dt);K.rumbo+=M.vuelta(DENTRO-K.rumbo)*(1-exp(-11*dt));s.manos=sv((t-.34)/.26);if(t>.52&&!s.agarro){s.agarro=true;S.vel[0]+=.5;S.vel[1]-=.3;S.dormida=0;M.sonar('verjaMeneo',{...enMundo(-1,1,verja.z),fuerza:.5})}if(t>.72){s.modo='verja';s.t=0;s.agarro=false;botones.classList.add('va')}}
  else{const [X2,Z2]=en(PIE[0],PIE[1]-.12*(s.dentro?0:s.gk||0));p.x=X2;p.z=Z2;K.rumbo=DENTRO}
  // La fuerza con que se tira: menear el dedo o el ratón, las flechas, o dejarlo apretado.
  let F=0;const vx=s.rx==null?0:(r.x-s.rx)/max(dt,.004);s.rx=r.x;s.vx=mez(s.vx||0,vx,.5)
  const pulsa=r.abajo&&s.toque&&K.t-s.toque.t>.16,tecla=!!T_.Space
  if(s.modo==='verja'){if(pulsa||tecla){s.zar+=dt;F=abs(s.vx)>.9?lim(s.vx*11,-36,36):31*sin(s.zar*2*PI*2.55)*sv(s.zar/.25)}else s.zar=0;if((s.empuja=(s.empuja||0)-dt)>0)F=34*s.sentido;for(const k in LADO)if(T_[k]&&s.empuja<=0){s.empuja=.16;s.sentido=-(s.sentido||1)}}
  else if(s.modo==='ojo'&&tecla&&!D.va?.llama)F=0
  s.F=F;const G=S.mueve(dt,[F,F*.92]);golpea(G,()=>{s.dio++;s.ult=K.t})
  s.tira=M.hacia(s.tira||0,lim(F/34,-1,1),F?26:9,dt)
  meneos(dt,F);gritando(dt);apedreando(dt)
  if(s.cola&&!s.grito&&!s.piedra)asoma()
  if(s.modo==='entra'){if(t>.30&&!s.dentro){s.dentro=true;M.ojoNuevo=true;D.anima=0;D.empieza()}if(t>.62){s.modo='ojo';s.t=0}}
  else if(s.modo==='sale'){if(t>.16&&s.dentro){s.dentro=false;M.ojoNuevo=true;K.lente()}if(t>.40){s.modo='verja';s.t=0;s.quieto=0}}
  // Dentro el tiempo no se acaba: si te quedas, al rato pasa otra cosa.
  if(s.modo==='ojo'&&!D.va&&D.libre>5.5&&!D.ocupada()&&!s.grito)D.empieza()
  s.quieto=F||s.grito||s.piedra||s.modo!=='verja'?0:(s.quieto||0)+dt;esc.ensenaSi(s.modo==='verja'&&!s.dio&&s.quieto>0?'manten':s.modo==='ojo'&&D.va?.llama?'toca':null,dt,s.modo==='ojo'?.7:1.4,{tecla:s.modo==='ojo'?'E':'espacio'})
  cuerpo(dt);return 'idle'}
 // Lo que va trayendo el zarandeo: pájaros, el eco, algo que se cae, un alambre que se suelta.
 function meneos(dt,F){
  if(!s.dio)return;const n=s.dio
  if(n>=3&&!s.pajaros){s.pajaros=true;D.palomas?.();M.luego(.5,()=>s.modo!=='fuera'&&yo('¡Hala, palomas!',{dur:1.2}))}
  const m=floor(n/9);if(m>s.cayo&&s.cayo<4){s.cayo=m;if(m===3)sueltaCartel();else{const q=D.cae();M.luego(q?.5:.75,()=>{if(s.modo==='fuera')return;D.susto(.55);yo(M.elige(['¡Uy, uy, uy!','¡Yo no he sido!','¡Se ha caído algo!']),{dur:1.3})});if(m===1||random()<.5)M.luego(3.0,()=>{if(s.modo==='fuera')return;M.sonar('chistDentro',{...enMundo(-2.6,1.4,2),fuerza:1.5});D.contesta(M.elige(['¡Chsss!','…¡que es la siesta!']),[-2.6,1.3,2],{mudo:true,dur:1.8})})}}
  // Al soltarla, contesta la casa. Y a veces cuenta mal.
  if(!F&&s.racha0!=null&&K.t-(s.ult||0)>.42){const h=n-s.racha0;s.racha0=null;if(h>=2){const v=mem.w=(mem.w||0)+1,q=min(4,h>6?2:h),mal=v===2||random()<.3;for(let i=0;i<(mal?q+1:q);i++)M.sonar('verjaEco',{...enMundo(-1.5,1,1.8),delay:.10+.46*i,fuerza:1.1-.10*i,tono:1-.03*i,variante:i});if(mal)M.luego(.2+.46*(q+1),()=>s.modo!=='fuera'&&!s.grito&&yo('Ese último no era mío.',{dur:1.8}))}}
  if(F&&s.racha0==null)s.racha0=n}
 function sueltaCartel(){const g=S.cartel.m.parent;if(S.cartel.caido)return;S.cartel.caido=true;const P=g.position.clone(),a0=g.rotation.z,px=-.24,py=0;M.sonar('chapaBate',{...enMundo(.3,1.7,verja.z),fuerza:1.4});M.sonar('cadenaToca',{fuerza:.8});M.anima(1.5,(u,dt,t)=>{const a=a0+(1.20)*(1-cos(t*6.2)*exp(-t*2.3)),c0=cos(a0),s0=sin(a0),c=cos(a),z=sin(a);g.rotation.z=a;g.position.set(P.x+(px*c0-py*s0)-(px*c-py*z),P.y+(px*s0+py*c0)-(px*z+py*c),P.z)});S.cartel.p=P;S.cartel.a0=a0;M.luego(.6,()=>s.modo!=='fuera'&&yo('Eso ya estaba así.',{dur:1.6}))}
 function gritando(dt){const g=s.grito;if(!g)return;g.t+=dt;if(g.f==='coge'){g.k=sv(g.t/.18);if(g.suelta&&g.t>.17||g.t>1.5)grita()}else{g.k=1-sv((g.t-g.dur)/.25);if(g.t>g.dur+.27)s.grito=null}}
 function apedreando(dt){const g=s.piedra;if(!g)return;g.t+=dt;if(g.f==='coge'){g.k=sv(g.t/.2);if(g.suelta&&g.t>.43||g.t>2)lanza()}else{if(g.t>.10&&!g.fue){g.fue=true;vuela()}g.k=1-sv((g.t-.22)/.3);if(g.t>.54)s.piedra=null}}
 // ── El cuerpo ──
 const cara={bosteza:0,ceja:0,contenta:0,aprieta:0,pasma:0,risa:0}
 function cuerpo(dt){
  const k=s.manos,a=s.tira,entra=s.modo==='entra'?sv(s.t/.28):s.dentro?1:s.modo==='sale'?1-sv(s.t/.3):0,g=s.grito,q=s.piedra,gk=s.gk=g?.k||0,qk=q?.k||0,zar=min(1,(s.zar||0)*3)
  const aire=g?.f==='coge'?min(1,g.t/.8):0,suelta=g?.f==='grita'?1:0,b=sin(K.t*2.1)
  cara.ceja=.25+.5*entra+.3*aire;cara.contenta=.5-.4*entra+.4*zar;cara.aprieta=.8*zar+.3*qk;cara.pasma=.5*entra+s.susto;cara.risa=.4*zar+.35*suelta*gk;cara.bosteza=suelta*gk;const oye=s.escucha>0&&!g?1:0;s.oye=M.hacia(s.oye||0,oye,7,dt)
  // Coger la piedra: se agacha, la coge del suelo y echa el brazo atrás.
  const baja=q?.f==='coge'?sv(q.t/.16)*(1-sv((q.t-.26)/.18)):0,atras=q?.f==='coge'?sv((q.t-.40)/.35)*(.55+.45*sv((q.t-.42)/.9)):0,echa=q?.f==='tira'?sv(q.t/.12)*(1-sv((q.t-.2)/.3)):0
  M.cuerpo({agacha:.10*k+.10*zar+.12*entra+.85*baja,inclina:.05*k+.18*entra-.17*max(0,a)*k+.13*max(0,-a)*k-.13*aire+.02*suelta*gk+.35*baja-.12*atras+.12*echa,giro:.10*a*k+.42*atras-.35*echa,ladea:.16*s.oye*sin(s.escucha*1.9),vuelve:.34*s.oye*sin(s.escucha*2.3+.6),lado:.02*sin(K.t*.9)*k,nuca:-.10*entra-.05*zar+.14*max(0,a)-.16*aire*1+.02*b,cara,firme:.8,
   mano:l=>{const i=l<0?0:1;// Las dos manos a la boca para gritar; la derecha, a la piedra.
    const G=[.125,1.07,.33,-2.3,-.75,-.15,1,-.35,.2];if(gk>.01)return {k:max(k,gk),x:mez((entra>.5?MIRILLA:BARRAS)[i]-PIE[0],l*G[0],gk),y:mez(1.03,G[1]-.05*aire,gk),z:mez(.355,G[2]+.02*suelta,gk),rx:G[3]*gk,ry:l*G[4]*gk,rz:l*G[5]*gk,forma:gk>.5?'abierta':'barra',fuera:mez(.6,G[6],gk),alza:G[7]*gk,frente:G[8]*gk}
    if(!i&&qk>.01){const B=[BARRAS[0]-PIE[0],1.03,.355],P=baja>.02?[-.16,.10,.24]:atras>.02&&!echa?[mez(-.12,-.30,atras),mez(.92,1.20,atras),mez(.22,-.14,atras)]:echa>0?[-.02,1.17,.40]:[-.14,.80,.24];return {k:1,x:mez(B[0],P[0],qk),y:mez(B[1],P[1],qk),z:mez(B[2],P[2],qk),rx:-1.2*qk,rz:0,forma:'pinza',fuera:.8}}
    const x=(entra>.5?MIRILLA:BARRAS)[i],d=x-verja.bisagras[0];return {k,x:x-PIE[0],y:mez(1.03,1.06,entra),z:.355-sin(S.ang[0])*d,rx:0,ry:0,rz:0,forma:'barra',fuera:.75}}})}
 // ── La cámara: por detrás de quien se agarra, desde dentro cuando grita, y en sus ojos cuando se asoma ──
 const w=new T.Vector3()
 function encuadra(dt){
  const c=K.camera,alto=estrecho(),P=(x,y,z)=>{const q=enMundo(x,y,z);return [q.x,q.y,q.z]},ang=(o)=>o
  if(s.dentro)return ojea(dt)
  C.k=C.vig=C.quemado=0;C.tapa=s.modo==='entra'?sv((s.t-.16)/.13):s.modo==='sale'?1-sv((s.t-.16)/.20):0;A.dentro.grano.value=0;S.hojas[0].visible=true;C.pinta(AG)
  // Mientras se grita, se ve desde dentro: una cara entre barrotes y todo el sol detrás.
  const g=s.grito;if(s.F||s.piedra||g?.f==='coge')s.escucha=0;s.escucha=max(0,(s.escucha||0)-dt);const des=s.escucha>0&&s.modo==='verja'&&!M.quieto;if(!!des!==!!s.plano){s.plano=!!des;s.mira=0;M.ojoNuevo=true;if(!des)K.lente()}
  if(des){const u=s.mira=min(1,(s.mira||0)+dt/3.4);M.camara(P(-.62+.12*u,1.18,-1.50-.55*u),P(-1.02,1.10,-3.6),{fov:alto?62:47,dt,k:9});A.dentro.ojo.value=M.hacia(A.dentro.ojo.value,.42,6,dt);return}
  const z=min(1,(s.zar||0)*2),u=(s.modo==='llega'?0:1)
  alto?M.camara(P(-.10,1.62,-6.45+.3*z),P(-1.04,.98,-3.2),{fov:58,dt,k:5}):M.camara(P(.80-.10*z,1.50,-5.66+.35*z),P(-.92,1.05,-3.15),{fov:50,dt,k:4.6})}
 const AG=[[0,0,0],[0,0,0]]
 function ojea(dt){
  const alto=estrecho(),r=esc.raton,T_=esc.teclas,q=s.toque;K.player.root.visible=false
  // Hacia dónde se mira: el ratón manda sin apretar; el dedo arrastra; las flechas empujan.
  let fx=0,fy=0;for(const k in LADO)if(T_[k])fx+=LADO[k];for(const k in ALTO)if(T_[k])fy+=ALTO[k]
  if(fx||fy){s.libre=true;s.f-=fx*dt*1.15;s.v+=fy*dt*.85;s.rf=r.x;s.rv=r.y}
  else if(r.tactil||K.tactil){if(q&&r.abajo){s.f=s.f0+(r.x-q.x)*(alto?.62:1.0);s.v=s.v0-(r.y-q.y)*.55}}
  else if(r.visto&&(!s.libre||hypot(r.x-(s.rf||0),r.y-(s.rv||0))>.06)){s.libre=false;s.f=M.hacia(s.f,-r.x*1.02,7,dt);s.v=M.hacia(s.v,r.y*.52-.05,7,dt)}
  s.f=lim(s.f,-1.04,1.04);s.v=lim(s.v,-.52,.50)
  // Los ojos se hacen a lo oscuro; mirar al hueco del techo o a la celosía los vuelve a cegar.
  const sol=max(D.mirando(1.02,2.7,.38,.30)?1:0,D.mirando(.2,1.9,4.0,.12)?.45:0,D.mirando(3.9,1.9,1.1,.16)?.5:0);s.ad=lim((s.ad||0)+(sol?(s.ad>.42?-.42*sol:.02):(1-s.ad)*.36)*dt,0,1);s.ciega=M.hacia(s.ciega||0,sol*sv((s.ad-.35)/.4),5,dt)
  const ojo=mez(.12,1.95,s.ad**1.35);A.dentro.ojo.value=ojo*(1-.35*s.ciega);A.dentro.grano.value=max(0,1-s.ad*1.35)
  const av=s.modo==='entra'?sv((s.t-.30)/.30):1,sale=s.modo==='sale'?sv(s.t/.14):0,resp=sin(K.t*1.55),su=s.susto||0,zz=-sin(S.ang[0])*.84
  const E=[PIE[0]-.055*sin(s.f)+.003*sin(K.t*.7),1.138+.0045*resp+.02*su-.02*s.v,verja.z-(alto?.265:.158)-.05*(1-av)-.10*su+.045*(1-cos(s.f))+zz]
  const e=enMundo(...E),m=enMundo(E[0]+3*sin(s.f)*cos(s.v),E[1]+3*sin(s.v)+.012*resp,E[2]+3*cos(s.f)*cos(s.v))
  s.fijo=hypot(s.f-(s.fa??s.f),s.v-(s.va??s.v))>dt*.10?max(0,(s.fijo||0)-dt*5):(s.fijo||0)+dt;s.fa=s.f;s.va=s.v;s.zoom=M.hacia(s.zoom||0,s.fijo>.9&&!su?1:0,s.fijo>.9?.75:4,dt)
  M.camara([e.x,e.y,e.z],[m.x,m.y,m.z],{fov:(alto?73:62)*(1-(D.va?.fija||.24)*s.zoom)+7*su,dt,k:26})
  C.k=1;C.vig=mez(.92,.42,s.ad)+.25*su;C.tapa=max(1-av,sale);C.quemado=max(0,ojo-.45)*.40;C.luz.setRGB(.30,.31,.24).multiplyScalar(s.ciega*.20)
  // El parpadeo de quien fija la vista.
  // Hay quien aprovecha: el suceso que lo pide se entera cuando están cerrados del todo.
  const va=D.va,lar=va?.parpadea?.21:.13,p0=s.pp??3;s.pp=D.guina&&p0>lar?lar:p0-dt;D.guina=false;if(s.pp<0)s.pp=M.entre(3.5,7);if(s.pp<lar)C.tapa=max(C.tapa,(va?.parpadea?1.08:.62)*sin(s.pp/lar*PI));if(p0>=lar/2&&s.pp<lar/2)va?.parpadea?.()
  if(va?.tiembla)C.tapa=max(C.tapa,va.tiembla*(.17+.05*sin(K.t*31)+.04*sin(K.t*47)))
  const g=s.grito?.k||0,p=s.piedra?.k||0;AG[0]=[MIRILLA[0],1.056,1-max(g,p)];AG[1]=[MIRILLA[1],1.050,1-g];S.hojas[0].visible=false;C.pinta(AG,mez(.9,.50,K.dia))}
 return {s,nuevo,golpea,get abierto(){return s.modo!=='fuera'},entrar(){const m=nuevo();K.motor(m,'');m.abrir();return m},arregla(){const Q=S.cartel;if(Q.caido){Q.caido=false;const g=Q.m.parent;g.position.copy(Q.p);g.rotation.z=Q.a0}},asoma,aparta,yo,GRITOS}
}
