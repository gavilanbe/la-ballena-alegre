// Comprar en primera persona, con tus dos manos: la izquierda lleva la cesta y la derecha coge. Aquí se reparte
// entre los puestos (estantes, arcón, mostrador, fruta, torre, caja…) y se lleva lo que comparten: la cámara, la cesta y los rótulos.
import * as T from 'three'
import {articulos,recados,rincones,mundoSuper} from './surtido.js'
import {picto} from './pictos.js'
import {crearEscena} from './vivo/escena.js'
import {crearManos,PEGADA} from './super/manos.js'
import {crearCuerpo} from './super/cuerpo.js'
import {crearHuecos} from './super/huecos.js'
import {crearEstante,expositores} from './super/estante.js'
import {crearArcon} from './super/arcon.js'
import {crearCestas,cestaDeMano} from './super/cestas.js'
import {crearCaja} from './super/caja.js'
import {crearTorre} from './super/torre.js'
import {crearCorte} from './super/corte.js'
import {crearBascula} from './super/bascula.js'
import {crearCuscurro} from './super/cuscurro.js'
import {crearAmbiente} from './super/ambiente.js'
import {crearBallenita} from './super/ballenita.js'
import {fichas} from './super/genero.js'
import {BASCULA,CESTAS,TORRE} from './super/sitio.js'
import {Muelle,V,PI,sin,cos,tan,min,max,abs,exp,sat,suave,mez,hacia,lim} from './super/comun.js'
export {expositores}
export function crearMostrador(K){
 const {scene,camera,player,tienda,genero,cesta,prefs,audio,datos}=K
 let e=null,puesto=null,modo=''
 const P=V(),Q=V(),W=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),M4=new T.Matrix4()
 const ui={},v={ojo:V(),mira:V(),fov:50,plano:'',T:.6},cam={p:V(),q:new T.Quaternion(),f:50,dp:V(),dq:new T.Quaternion(),df:50,k:1,T:.6,plano:null,gx:0,gy:0}
 const memo=K.memo
 const S={...K,memo,sitio:K.colmado.sitio,gente:K.colmado.gente,t:0,desde:0,ui,cestaK:.92,cestaV:V(),
  get ancho(){return camera.aspect<.87},get bajo(){return innerHeight<=520&&camera.aspect>=.87},get modo(){return modo},get e(){return e},get vista(){return cam},
  mundo:(x,y,z,o=V())=>{const [a,b]=mundoSuper(x,z);return o.set(a,y,b)},
  // Píxeles por metro en un punto del mundo.
  px:p=>{const m=camera.matrixWorld.elements,d=-(m[8]*(p.x-m[12])+m[9]*(p.y-m[13])+m[10]*(p.z-m[14]));return innerHeight/(2*tan(camera.fov*PI/360)*max(.1,d))},
  suena(id,{tono=1,vol=1,delay=0,pan=0,en}={}){if(en){W.copy(en);tienda.localToWorld(W).project(camera);pan=lim(W.x*.5,-.5,.5)}audio.fx(id,{tono,ambiente:vol,delay,pan})},
  // Con mando: pon(volumen, agudos, segundos) y corta().
  sigue(id,{tono=1,vol=1,agudos}={}){const m={vol,agudos,pon(){},corta(){}};audio.fx(id,{tono,mando:m});return m},
  // Cada cosa cae con lo suyo: la lata a lata y la bolsa a bolsa. En la cesta ('cae') o encima de la cinta ('pone').
  cae(id,vol=1,donde='cae'){const f=fichas[id];S.suena('s:'+donde+'-'+f.suena.slice(2),{tono:1.10-.20*f.peso+.05*Math.random(),vol:vol*(.72+.38*f.peso)})},
  motas(p,o){K.vivo?.()?.M.motas(p,o)},
  dice(b,texto,o){return K.vivo?.()?.M.dice?.(b,texto,o)},
  // Lo dice quien ande más cerca.
  alguien(texto,q){const c=tienda.worldToLocal(P.copy(camera.position));q=q||S.gente.lista.filter(p=>p.k!=='quim'&&!p.oculta).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0];S.gente.di(q,texto,S.dice)},
  golpe(k,x=0){if(prefs.quieto)return;sacudeV.v+=k*.9;ladeaV.v+=x},
  grito(s,clase=''){ui.gritoTienda.textContent=s;ui.gritoTienda.className=clase;if(s&&!prefs.quieto)ui.gritoTienda.animate([{scale:.5,opacity:0},{scale:1.12,opacity:1,offset:.6},{scale:1}],{duration:260})},
  boton(ic,txt,si=true){const b=ui.sigueTienda;b.hidden=!si;if(b.dataset.k===ic+txt)return;b.dataset.k=ic+txt;b.children[0].innerHTML=picto(ic);b.children[1].textContent=txt},
  nota(p){ui.nota.hidden=!p;if(p)ui.nota.classList.toggle('hecha',p.ids.every(i=>datos().cesta.includes(i)));if(p)ui.nota.innerHTML=`<h3>${recados[p.r][0]}</h3><ul>${p.ids.map(i=>`<li class="${datos().cesta.includes(i)?'ya':''}">${articulos[i].nombre}</li>`).join('')}</ul>`},
  etiquetas(lista){ui.etiquetas.replaceChildren();return lista.map(o=>{const b=document.createElement('button');ui.etiquetas.append(b);return {...o,b}})},
  principal(){if(e&&S.desde>.25)puesto.principal?.()},
  modoA(m){modo=m;ui.el.dataset.modo=m},
  // Dónde apunta el dedo: un rayo desde la cámara, cortado con un plano de la tienda (y=alto o z=fondo, en local).
  rayo(r,eje,alto,o=V()){P.set(r.x,r.y,.5).unproject(camera);tienda.worldToLocal(P);tienda.worldToLocal(Q.copy(camera.position));P.sub(Q);const k=(alto-Q[eje])/(P[eje]||1e-6);return o.copy(Q).addScaledVector(P,k)},
  // Cuántos píxeles separan el dedo de un punto local de la tienda.
  dista(r,p){tienda.localToWorld(W.copy(p)).project(camera);return Math.hypot((W.x-r.x)*innerWidth/2,(W.y-r.y)*innerHeight/2)}
 }
 K.colmado.dice=(b,texto,o)=>e||modo?null:S.dice(b,texto,o)
 const sacudeV=new Muelle(0,19,.32),ladeaV=new Muelle(0,15,.35)
 const manos=S.manos=crearManos(scene,camera,player.figura),{D,I}=manos,cuerpo=S.cuerpo=crearCuerpo(manos)
 // ── La cesta: la lleva la mano izquierda por el asa, se balancea, y lo de dentro se recoloca con cada golpe ──
 const colgada=new Muelle(0,13,.34),mecida=new Muelle(0,9,.26),dentro=Array.from({length:6},()=>({y:new Muelle(0,20,.36),g:new Muelle(0,16,.32)})),mia=cestaDeMano(S.sitio.mate),bolsa=mia.grupo;scene.add(bolsa)
 // Seis huecos: tres a lo ancho y dos a lo hondo. Lo primero que se coge va al fondo a la derecha.
 const hueco=(j,o)=>o.set((1-j%3)*.112,.012,(j<3?-.055:.058)).sub(mia.origen)
 S.cestaEn=(j,o)=>bolsa.localToWorld(hueco(j,o)).add(W.set(0,dentro[j].y.x*S.cestaK,0))
 S.giroCesta=(j,q)=>q.copy(bolsa.quaternion).multiply(q1.setFromEuler(eu.set(.10*sin(j*2.1)+dentro[j].g.x*.5,PI*.9+.5*sin(j*1.9),(j%3-1)*-.10+dentro[j].g.x)))
 S.pesa=(j,peso)=>{colgada.v-=.55+1.5*peso;mecida.v+=(.5+1.6*peso)*(j%2?-1:1);dentro.forEach((q,i)=>{if(i===j){q.y.v-=.1}else{q.y.v+=(.25+.55*peso)*(.6+.5*sin(i*3+j));q.g.v+=(1.2+2.4*peso)*sin(i*2.3+j*1.7)}});if(datos().cesta.length>1)S.suena('s:recoloca',{delay:.05,vol:.35+.5*peso});S.golpe(.3*peso)}
 S.enCesta=(id,j)=>{const m=genero[id];if(m.parent!==bolsa)bolsa.add(m);m.visible=true;m.scale.setScalar(.92*m.userData.caben);hueco(j,m.position).y+=dentro[j].y.x;m.rotation.set(.10*sin(j*2.1)+dentro[j].g.x*.5,PI*.9+.5*sin(j*1.9),(j%3-1)*-.10+dentro[j].g.x,'YXZ')}
 S.bolsa=bolsa
 let asoma=0,orilla=0,apoya=0,cuelga=0;const brazoP=V(),apoyoP=V(),apoyoQ=new T.Quaternion(),ARR=V(0,1,0)
 function colocaCesta(dt,k){
  const an=S.ancho,h=tan(camera.fov*PI/360),D0=puesto.cercaCesta||.86,w=h*camera.aspect*D0,sube=puesto.conCesta?1:0;asoma=hacia(asoma,sube,7,dt)
  colgada.v+=S.cestaV.y*2;mecida.v+=S.cestaV.x*2;S.cestaV.set(0,0,0);colgada.va(0,dt);mecida.va(0,dt);for(const q of dentro){q.y.va(0,dt);q.g.va(0,dt)}
  bolsa.visible=asoma>.02;if(!bolsa.visible){if(sube)asoma=.03;return}
  // Si la derecha tiene que cruzar por delante, la cesta se hace a un lado.
  orilla=hacia(orilla,D.ocupada||!puesto.conCesta?0:sat((-.02-D.meta.x/(h*camera.aspect*max(.2,-D.meta.z)))/.42),8,dt);const fu=max(puesto.cestaFuera||0,orilla),x=-w*((an?.80:.86)+(an?.06:.13)*fu),y=-h*D0*((an?.50:.60)+(an?.12:.20)*fu)+colgada.x*.045-(1-asoma*k)*.42
  P.set(x+mecida.x*.012,y,-D0).applyMatrix4(camera.matrixWorld);bolsa.position.copy(P);bolsa.scale.setScalar(S.cestaK)
  // Cuelga a plomo, con la boca un poco vuelta hacia ti.
  camera.getWorldDirection(W);bolsa.quaternion.setFromEuler(eu.set(0,Math.atan2(-W.x,-W.z)+.20,0,'YXZ')).multiply(q0.setFromEuler(eu.set(.22+.5*max(0,-W.y-.4),0,-.05+mecida.x*.05+colgada.x*.10,'YXZ')))
  // Donde hay mesa, la cesta se deja encima; la mano se queda en el asa.
  const ap=puesto.apoyo;apoya=hacia(apoya,ap&&S.desde>.45?1:0,5,dt);if(ap){const u=suave(apoya);apoyoQ.setFromAxisAngle(ARR,ap.a+mecida.x*.02).premultiply(tienda.quaternion);S.mundo(ap.x,ap.y+.16*sin(PI*u)+max(0,-colgada.x)*.004,ap.z,apoyoP).add(Q.copy(mia.origen).multiplyScalar(S.cestaK).applyQuaternion(apoyoQ));bolsa.position.lerp(apoyoP,u);bolsa.quaternion.slerp(apoyoQ,u)}
  // Si hacen falta las dos manos, la cesta se cuelga del antebrazo izquierdo, como hace todo el mundo, y se va con él.
  const dos=S.dosManos&&!ap;S.dosManos=false;cuelga=hacia(cuelga,dos?1:0,dos?17:12,dt);mia.levanta(suave(cuelga*1.6));if(cuelga>.01){const u=suave(cuelga);manos.grupo.worldToLocal(I.fore.localToWorld(brazoP.set(0,-.02,0))).applyMatrix4(camera.matrixWorld);camera.getWorldDirection(W);q0.setFromEuler(eu.set(0,Math.atan2(-W.x,-W.z)+1.35,.07*sin(S.t*8),'YXZ'));bolsa.quaternion.slerp(q0,u);brazoP.sub(W.copy(mia.alto).multiplyScalar(S.cestaK).applyQuaternion(q0)).y-=.03;bolsa.position.lerp(brazoP,u)}
  bolsa.updateMatrixWorld(true)
  datos().cesta.forEach((id,j)=>{if(!puesto.vuela?.(id)&&!(pan.activo&&id===0))S.enCesta(id,j)})
  // La mano izquierda, cerrada sobre el asa.
  if(!I.ocupada){const c=camera.matrixWorld.elements;P.copy(bolsa.position);P.x+=c[0]*-.012+c[4]*.022-W.x*.070;P.y+=c[1]*-.012+c[5]*.022-W.y*.070;P.z+=c[2]*-.012+c[6]*.022-W.z*.070;manos.lleva(I,P,-.22,-.46,.35,PEGADA);I.agarra('barra',1)}
 }
 S.reposaMano=()=>{const an=S.ancho,h=tan(camera.fov*PI/360)*.62,r=esc.raton,x=r.visto&&!r.tactil?r.x:.3,y=r.visto&&!r.tactil?r.y:-.4;manos.ante(D,h*camera.aspect*(an?.62:.44)+x*.07,-h*1.10+max(-.1,y)*.06,-.62,.42,.34,-.12);D.agarra('tranquila',1)}
 // ── Rótulos ──
 const esc=S.esc=crearEscena({get t(){return S.t}},{clase:'enTienda',salir:()=>{const f=e?.fin!=null&&K.pagado;K.salir();/* Ya has pagado: por mucha prisa que lleves, la compra es tuya. */if(f){memo.veces=min(9999,(memo.veces||0)+1);f()}}})
 {const el=ui.el=esc.el;el.id='tienda3d';el.firstChild.id='dejarEstante';el.firstChild.title='Volver al pasillo · Esc';el.firstChild.setAttribute('aria-label','Volver al pasillo')
  const c=document.createElement('div');c.className='rotulos';c.innerHTML=`<header><h2></h2></header><div id="etiquetas"></div><aside class="notaSuper"></aside><strong id="gritoTienda" role="status"></strong><footer><b id="sumaTienda"></b><button class="cream" id="listaTienda"><i>${picto('lista')}</i><span>Lista</span><kbd>H</kbd></button><button class="primary" id="sigueTienda"><i></i><span></span><kbd>E</kbd></button></footer>`
  el.insertBefore(c,el.lastChild);ui.dejarEstante=el.firstChild;ui.titulo=c.querySelector('h2');ui.nota=c.querySelector('aside');for(const n of c.querySelectorAll('[id]'))ui[n.id]=n
  // Los botones se quedan con su pulsación; lo demás es de la escena (la tapa, la escarcha, las latas…). El de cortar jamón se mantiene apretado: ese también es de la escena.
  c.addEventListener('pointerdown',ev=>{const b=ev.target.closest('button');if(b&&!ev.alFondo&&!(b===ui.sigueTienda&&puesto===puestos.corte&&puesto.fase==='corta'))ev.stopPropagation()})
  ui.listaTienda.onclick=()=>{K.salir();K.verLista()};ui.sigueTienda.onclick=()=>S.principal()}
 const huecos=S.huecos=crearHuecos(ui,()=>S.bajo&&modo!=='cinta'&&modo!=='pago',()=>S.ancho)
 const arcon=S.arcon=crearArcon(S),estante=crearEstante(S,arcon),puestos={estante,cestas:crearCestas(S),caja:crearCaja(S),torre:crearTorre(S),corte:crearCorte(S),bascula:crearBascula(S)}
 S.puestos=puestos
 const pan=S.pan=crearCuscurro(S),aire=crearAmbiente(S),ballenita=S.ballenita=crearBallenita(S);Object.defineProperty(S,'puestoAbierto',{get:()=>puesto})
 // Lo que no se tiene delante se dibuja con muchas menos piezas; el puesto abierto, siempre entero.
 const ALLI={bascula:BASCULA,cestas:CESTAS,torre:TORRE,corte:{x:-5,z:-4.6},caja:{x:8.8,z:-.4}};let ojeo=0
 function aligera(dt){if((ojeo-=dt)>0)return;ojeo=.2;tienda.worldToLocal(P.copy(camera.position));for(const k in ALLI)puestos[k].deLejos(puesto===puestos[k]?0:Math.hypot(P.x-ALLI[k].x,P.z-ALLI[k].z)+.01)}
 function abrir(){
  ojeo=0;aligera(1);S.desde=0;S.grito('');ui.nota.hidden=true;ui.sigueTienda.hidden=false;ui.listaTienda.hidden=false;ui.etiquetas.replaceChildren();manos.viste();manos.muestra(true);D.raiz.visible=I.raiz.visible=true;I.ocupada=false;D.alza=I.alza=0;ui.el.classList.remove('hielo')
  if(player.figura.telas?.u?.lejos)player.figura.telas.u.lejos.value=9
  cam.p.copy(camera.position);cam.q.copy(camera.quaternion);cam.f=camera.fov;cam.plano=null;cam.entro=false;asoma=apoya=cuelga=0;S.dosManos=false;cuerpo.suelta();S.ido=false;ui.etiquetas.classList.remove('coge');mia.tinte(memo.cesta||0)
  esc.abrir({pulsa:r=>{puesto?.pulsa?.(r)},mueve:r=>puesto?.mueve?.(r),suelta:r=>puesto?.suelta?.(r),tecla:(c,ev)=>teclea(c,ev),levanta:c=>puesto?.levanta?.(c)});document.body.classList.add('enPistas')
 }
 function empezar(ev){
  if(e)cerrar()
  e=ev;e.deporte=true;e.duration=Infinity;e.t=0;puesto=e.type==='cobro'?puestos.caja:puestos[e.seccion]||estante
  abrir();S.modoA(e.type==='cobro'?'cinta':puesto===estante?'lineal':e.seccion);puesto.empieza(e);huecos.mide()
  // Las manos entran desde abajo.
  camera.updateMatrixWorld();manos.ante(D,.34,-.72,-.40,.3,.3,0,{ya:true,seco:true});manos.ante(I,-.34,-.72,-.40,.3,-.3,0,{ya:true,seco:true});return e
 }
 function cerrar(){
  if(!e)return
  pan.acaba();puesto.acaba();S.gente.calla=false;e=null;puesto=null;modo='';S.ido=false;ui.etiquetas.classList.remove('tapado','coge');ui.etiquetas.replaceChildren();manos.muestra(false);esc.cerrar();document.body.classList.remove('enPistas');bolsa.visible=false
 }
 function teclea(c,ev){if(!e)return;if(c==='KeyH'&&!ui.listaTienda.hidden&&getComputedStyle(ui.listaTienda).display!=='none'){K.salir();K.verLista();return}if(c==='KeyM'&&pan.muerde())return;if(puesto.teclea?.(c,ev))ev?.preventDefault?.()}
 function avanzar(dt){S.desde+=dt;S.gente.calla=S.ancho;puesto.avanza(dt)}
 function encuadrar(_,dt){
  if(!e)return
  S.t+=dt;player.root.visible=false
  huecos.avanza(dt);v.T=.6;puesto.vista(v)
  S.mundo(v.ojo.x,v.ojo.y,v.ojo.z,P);S.mundo(v.mira.x,v.mira.y,v.mira.z,Q);M4.lookAt(P,Q,camera.up);q0.setFromRotationMatrix(M4)
  if(cam.plano!==v.plano){cam.plano=v.plano;cam.dp.copy(cam.p);cam.dq.copy(cam.q);cam.df=cam.f;cam.k=0;cam.T=v.T}
  cam.k=min(1,cam.k+dt/(prefs.quieto?.01:cam.T));const k=suave(cam.k)
  cam.p.copy(cam.dp).lerp(P,k);cam.q.copy(cam.dq).slerp(q0,k);cam.f=cam.df+(v.fov-cam.df)*k
  // La cabeza sigue un pelo al dedo, respira, y nota los golpes.
  const r=esc.raton,si=!prefs.quieto&&r.visto&&!r.tactil?1:0;cam.gx=hacia(cam.gx,si*r.x,4,dt);cam.gy=hacia(cam.gy,si*r.y,4,dt);sacudeV.va(0,dt);ladeaV.va(0,dt)
  cuerpo.avanza(dt,cam,camera.position,camera.quaternion,prefs.quieto,puesto.vuelve??1,puesto.tope);camera.quaternion.multiply(q1.setFromEuler(eu.set((prefs.quieto?0:.0030*sin(S.t*1.15))+cam.gy*.018-sacudeV.x*.013,-cam.gx*.026,ladeaV.x*.010+(prefs.quieto?0:.0016*sin(S.t*.8)),'YXZ')))
  camera.fov=cam.f;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  S.entra=k;ui.el.classList.toggle('lista',cam.k>.80)
  if(k>=1)cam.entro=true;colocaCesta(dt,cam.entro?1:k);puesto.coloca(dt,k);pan.coloca(dt);manos.avanza(dt,prefs.quieto);puesto.tras?.(dt,k);puesto.rotula?.();pan.rotula()
  // Inclinado sobre el género, los carteles se quitan de delante y vuelven contigo.
  const ido=cuerpo.va.length()>(S.ido?.045:.07);if(ido!==!!S.ido)ui.etiquetas.classList.toggle('coge',S.ido=ido)
 }
 return {empezar,cerrar,avanzar,encuadrar,
  // Lo que sigue vivo aunque no se esté comprando: la torre, y lo que quede por el suelo.
  vive(t,dt,u,yo){aligera(dt);aire.vive(dt,yo,!!u);ballenita.vive(dt);puestos.torre.vive(t,dt,u);puestos.bascula.limpia();if(!e)pan.limpia()},recoge(){puestos.torre.arregla();ballenita.raiz.visible=false},cargar(){puestos.torre.arregla();puestos.bascula.cargar();ballenita.cargar()},
  tecla:ev=>esc.tecla(ev),reponer(d,u,dt){estante.reponer(d,u,dt);arcon.avanza(dt,d&&!!u&&Math.hypot(u.x+.7,u.z-3)<7);ui.etiquetas.classList.toggle('tapado',!!e&&arcon.tapada)},vuela:id=>!!puesto?.vuela?.(id),S,get abierto(){return !!e},get estado(){return {modo,e,t:S.desde,vuelos:estante.vuelos.length}}}
}
