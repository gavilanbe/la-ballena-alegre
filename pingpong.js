import {aspecto} from './aspecto.js'
// Ping-pong de verdad sobre las mesas del patio. La pelota vuela, bota y se queda en la
// red; Anahí se coloca sola y quien juega decide cuándo dar y hacia dónde.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {crearExtra} from './extras.js'
import {picto} from './pictos.js'
const {PI,sin,cos,abs,min,max,hypot,atan2,exp,random}=Math
const sat=u=>max(0,min(1,u)),mix=(a,b,f)=>a+(b-a)*f,suave=u=>(u=sat(u))*u*(3-2*u)
const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-dt*k)),entre=(a,b)=>a+(b-a)*random()
// En las otras dos, un pino y el pilar del porche se comerían la vista.
export const mesasPong=[[218.774,194.851,.011],[219.132,190.772,-.036]]
const SUP=.905,R=.03,RED=1.1,L=1.37,W=.763,PLANO=1.5,FONDO=1.93,G=9.8
// Anahí juega de espaldas a la calle, con el porche y el patio enfrente.
const puesto=([X,Z,a])=>{a+=PI;return {X,Z,a,mundo:(u,v)=>[X+u*cos(a)-v*sin(a),Z+u*sin(a)+v*cos(a)],yaw:atan2(cos(a),sin(a))}}
export const sitioPong=m=>puesto(m).mundo(-FONDO,0)

function pala(color,escala=1){
 const p=[],n=(g,c)=>{const k=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3)a.set([k.r,k.g,k.b],i);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');p.push(g)}
 n(new T.CylinderGeometry(.019,.023,.12,10).translate(0,-.05,0),'#b9783f')
 n(new T.CylinderGeometry(.095,.095,.014,30).rotateZ(PI/2).scale(1,1.1,1).translate(0,-.2,0),'#e9c78f')
 for(const s of [-1,1])n(new T.CylinderGeometry(.09,.09,.008,30).rotateZ(PI/2).scale(1,1.1,1).translate(s*.010,-.205,0),s<0?color:'#23262c')
 const m=new T.Mesh(mergeGeometries(p),new T.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x333333}))
 m.scale.setScalar(escala);m.castShadow=true;return m
}
function interfaz(){
 const el=document.createElement('section')
 el.id='pong';el.hidden=true;el.setAttribute('aria-label','Partido de ping-pong')
 el.innerHTML=`<button class="volverAca" id="dejarPong" title="Dejar el partido · Esc" aria-label="Dejar el partido">${picto('volver')}</button>
 <div class="tanteoPong" role="status"><span>${aspecto.nombre}</span><b id="pongA">0</b><b id="pongB" class="suyo">0</b><span>Dani</span><em id="pongSaque"></em></div>
 <strong id="pongGrito"></strong>
 <div class="mandoPong"><span class="apuntaPong"><kbd>A</kbd><kbd>D</kbd> Apunta</span><button id="golpePong"><i>${picto('pingpong')}</i><span></span><kbd>Espacio</kbd></button></div>`
 document.body.append(el)
 const ui={el};for(const n of el.querySelectorAll('[id]'))ui[n.id]=n
 return ui
}
export function crearPong({scene,player,camera,prefs,audio,save,salir}){
 let ui,M,mesa,e,fase='',t=0,tc=0,puntos,saca,sacados,rally,golpe=null,aim=0,teclas={},dedo=null
 let dani,publico,b,yo,el,lento=0,tiempo=0,ultimo='',nivel=0,camV=0,gana=0
 const P=new T.Vector3(),Q=new T.Vector3()
 const son=(id,tono=1,ambiente)=>audio.fx(id,{tono,...(ambiente?{ambiente}:{})})
 function crear(){
  ui=interfaz()
  M=new T.Group();M.name='Ping-pong · partido';scene.add(M)
  const pelota=new T.Mesh(new T.SphereGeometry(R*1.25,18,14),new T.MeshPhongMaterial({color:0xffa32b,emissive:0x5a2a00,shininess:40}))
  pelota.castShadow=true
  const plano=(g,c,o)=>new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide}))
  const sombra=plano(new T.CircleGeometry(R*1.5,20).rotateX(-PI/2),0x0a1a2b,.45)
  const aro=plano(new T.RingGeometry(.088,.108,40),0xffffff,.9);aro.renderOrder=8;aro.material.depthTest=false
  const diana=plano(new T.RingGeometry(.12,.165,36).rotateX(-PI/2),0xffd021,.85)
  // La estela son copias de la pelota que encogen.
  const estela=new T.InstancedMesh(new T.SphereGeometry(R*1.1,10,8),new T.MeshBasicMaterial({color:0xffe0a0,transparent:true,opacity:.42,depthWrite:false}),12)
  estela.frustumCulled=false
  M.add(pelota,sombra,aro,diana,estela);Object.assign(M,{pelota,sombra,aro,diana,estela,rastro:[]})
  M.pala=pala('#df3327',1.12);player.limbs[0].wrist.add(M.pala);M.pala.position.set(0,-.045,.01)
  dani=crearExtra(10);dani.root.name='Dani · ping-pong';M.palaD=pala('#1a5fc4',1.25);dani.manos[0].add(M.palaD);M.palaD.position.y=-.03
  publico=[[4,.35,-1.75],[7,-.45,-1.82],[2,.75,1.85]].map(([i,u,v])=>({a:crearExtra(i),u,v,alegre:0}))
  for(const o of [dani,...publico.map(q=>q.a)]){scene.add(o.root);o.root.traverse(m=>m.castShadow=true)}
  ui.dejarPong.onclick=salir
  ui.golpePong.onclick=ev=>{ev.stopPropagation();pulsar()}
  ui.golpePong.onpointerdown=ev=>ev.stopPropagation()
  ui.el.onpointerdown=ev=>{if(ev.target.closest('button'))return;apuntar(ev);dedo=ev.pointerId;pulsar()}
  ui.el.onpointermove=ev=>{if(ev.pointerType==='mouse'||ev.pointerId===dedo)apuntar(ev)}
  ui.el.onpointerup=ui.el.onpointercancel=()=>{dedo=null}
 }
 const apuntar=ev=>{aim=max(-1,min(1,(ev.clientX/innerWidth-.5)*2.6))}
 const marcaBoton=(txt)=>{const s=ui.golpePong.children[1];if(s.textContent!==txt)s.textContent=txt;ui.golpePong.classList.toggle('espera',!txt)}
 function grito(txt,clase=''){
  ultimo=txt;const g=ui.pongGrito;g.textContent=txt;g.className=clase
  if(txt&&!prefs.quieto)g.animate([{scale:.4,opacity:0,rotate:'-8deg'},{scale:1.14,opacity:1,rotate:'-3deg',offset:.6},{scale:1,rotate:'-3deg'}],{duration:280,easing:'ease-out'})
 }
 function marcador(){
  ui.pongA.textContent=puntos[0];ui.pongB.textContent=puntos[1];ui.pongSaque.className=saca?'suyo':''
 }
 function ir(f){fase=f;t=0}
 function empezar(ev){
  if(!M)crear()
  e=ev;mesa=puesto(ev.mesa);nivel=min(4,prefs.pong?.nivel||0)
  M.position.set(mesa.X,0,mesa.Z);M.rotation.y=-mesa.a
  yo={v:0,w:0,alza:0,golpe:9,rev:0};el={u:FONDO+.08,v:0,w:0,golpe:9,rev:0,carga:0,animo:9}
  b={u:0,y:1.2,v:0,vu:0,vy:0,vv:0,g:G,viva:false};aim=0;teclas={};camV=0
  M.visible=M.pala.visible=dani.root.visible=true;for(const q of publico)q.a.root.visible=true
  ui.el.hidden=false;document.body.classList.add('enPistas')
  nuevo()
 }
 function nuevo(){puntos=[0,0];saca=0;sacados=0;rally=0;gana=0;ui.el.classList.remove('fin');grito('');marcador();preparar()}
 function preparar(){
  b.viva=b.muerta=false;b.lado=0;golpe=null;M.rastro.length=0;rally=0;tc=0;ir(saca?'saqueDani':'saque')
 }
 function cerrar(){
  if(!M)return
  M.visible=M.pala.visible=dani.root.visible=false;for(const q of publico)q.a.root.visible=false
  ui.el.hidden=true;document.body.classList.remove('enPistas');e=null
 }
 // ——— La pelota ———
 function tirar(u,v,T0,{efecto=0,segura=true}={}){
  const g=G*(1+.55*efecto)
  let Tn=T0,vy
  for(let i=0;i<40;i++){
   vy=(SUP+R-b.y+.5*g*Tn*Tn)/Tn
   const k=-b.u/(u-b.u)*Tn,y=b.y+vy*k-.5*g*k*k
   if(!segura||y>RED+R+.035)break
   Tn+=.02
  }
  Object.assign(b,{vu:(u-b.u)/Tn,vv:(v-b.v)/Tn,vy,g,viva:true,botes:0,lado:Math.sign(u-b.u),efecto,saque:false,muerta:false})
 }
 function servir(s,v,rapido){
  // Primero bota en su campo y de ahí salta la red.
  const V=3.3+.25*rapido,u1=-s*.78,T1=abs(u1-b.u)/V
  Object.assign(b,{vu:s*V,vv:(v*.35-b.v)/T1,vy:(SUP+R-b.y+.5*G*T1*T1)/T1,g:G,viva:true,botes:0,lado:s,efecto:0,saque:true,destino:v})
  son('raqueta',1.5)
 }
 // Cuándo y por dónde pasará por el plano de golpeo de quien recibe.
 function prever(){
  const s=b.lado
  let {u,y,v,vu,vv,vy}=b,k=0,botado=b.botes>0&&!b.saque
  if(b.saque)return null
  while(k<2.2){
   const h=1/240;vy-=b.g*h;u+=vu*h;y+=vy*h;v+=vv*h;k+=h
   if(!botado&&vy<0&&y<SUP+R){if(abs(u)>L||abs(v)>W)return null;botado=true;[vu,vv,vy]=rebote(vu,vv,vy,b.efecto)}
   if(botado&&u*s>=PLANO)return {k,y,v}
  }
  return null
 }
 const rebote=(vu,vv,vy,efecto)=>[vu*(.9+.12*efecto),vv*.94,min(3.3,max(1.95,-vy*.84))]
 function punto(mio,txt){
  if(!b.viva&&fase!=='juego')return
  b.muerta=true;puntos[mio?0:1]++;marcador()
  if((prefs.toques||0)<rally){prefs.toques=rally;if(rally>7)txt=rally+' toques seguidos'}
  if(++sacados%2===0)saca=1-saca
  el.animo=0;el.contento=!mio
  if(mio)for(const q of publico)q.alegre=1.7
  gana=puntos[0]>=5?1:puntos[1]>=5?2:0
  son(mio?'ding':'tap',mio?1.1:.7);grito(gana?gana===1?'¡Ganaste!':'Gana Dani':txt||(mio?'¡Punto!':'Punto de Dani'),mio?'mio':'')
  if(gana){
   const g=prefs.pong??={nivel:0,ganados:0}
   if(gana===1){g.ganados++;g.nivel=min(4,nivel+1);son('win');for(const q of publico)q.alegre=4}
   else g.nivel=max(0,nivel-1)
   nivel=g.nivel
  }
  save();ir('punto')
 }
 function pulsar(){
  if(!e)return
  if(fase==='fin')return nuevo()
  if(fase==='saque'&&t>.35){Object.assign(b,{u:-PLANO,v:yo.v+.27,y:1.12,vu:0,vv:0,vy:2.75,g:G});son('tap',1.4);ir('lanzada');return}
  if(fase==='lanzada'){
   if(b.vy<0&&b.y<1.5){yo.golpe=0;yo.rev=0;b.v=yo.v+.27;const bien=abs(b.y-1.2)<.13;servir(1,mix(aim*.6,entre(-.4,.4),bien?.1:.5),bien?2:0);if(bien)grito('¡Buen saque!','mio');rally=1;tc=0;ir('juego')}
   return
  }
  if(fase!=='juego'||!b.viva||b.muerta||b.lado>0||golpe||yo.golpe<.3)return
  const pr=tc-tiempo
  if(!tc||pr>.27){yo.golpe=0;son('sail',1.5,.4);return}
  // Antes o después del punto justo, la pelota se abre hacia un lado.
  golpe={error:-pr,en:max(tiempo,tc-.02)};yo.golpe=-min(.09,max(0,pr))
 }
 function dar(){
  const {error}=golpe,m=abs(error),perfecto=m<.055,bien=m<.125
  golpe=null;rally++;yo.golpe=max(0,yo.golpe)
  const alto=b.y>1.3,remate=perfecto&&alto
  const v=max(-.68,min(.68,aim*.62+error*(perfecto?0:1.7)+entre(-.05,.05)))
  const T0=remate?.25:perfecto?.37:bien?.48:.66
  if(!bien&&random()<.3){tirar(error>0?-.1:L+.45,v,.5,{segura:error<0})}
  else tirar(remate?1.05:perfecto?1.14:bien?.98:.7,v,T0,{efecto:remate?1.2:perfecto?.8:0})
  son('raqueta',remate?1.05:perfecto?1.3:1.55);b.fuerte=remate?2:perfecto?1:0
  if(remate){grito('¡Remate!','mio');lento=prefs.quieto?0:.32}
  else if(perfecto)grito('¡Perfecto!','mio')
  else if(!bien)grito(error<0?'Pronto':'Tarde')
  tc=0;el.visto=.16-.02*nivel;el.fallo=random()<.03+.014*rally+(remate?.45:perfecto?.13:0)-.018*nivel
 }
 function contesta(){
  rally++;el.golpe=0
  if(el.fallo){tirar(random()<.5?.1:-L-.4,entre(-.5,.5),.5,{segura:random()<.5});son('raqueta',1.35,.7);tc=0;return}
  const globo=random()<.17+.1*(b.fuerte||0)
  const v=entre(-1,1)*(.26+.1*nivel)
  tirar(-(globo?.95:entre(.75,1.1)),v,globo?.86:max(.4,.62-.045*nivel-.006*rally),{efecto:globo?0:.12*nivel})
  son('raqueta',1.4,.7);const pr=prever();tc=pr?tiempo+pr.k:0;b.fuerte=0
 }
 function pelota(dt){
  if(!b.viva)return
  const n=max(1,Math.ceil(dt*240)),h=dt/n
  for(let i=0;i<n;i++){
   const u0=b.u
   b.vy-=b.g*h;b.u+=b.vu*h;b.y+=b.vy*h;b.v+=b.vv*h
   if(u0*b.u<=0&&u0!==b.u&&b.y<RED+R&&b.y>SUP-.1&&abs(b.v)<W+.08&&!b.muerta){
    b.u=-.03*Math.sign(b.vu);b.vu*=-.12;b.vv*=.3;b.vy=min(0,b.vy);son('tap',.8);punto(b.lado<0,'¡Red!')
   }
   const encima=abs(b.u)<L+.01&&abs(b.v)<W+.01
   if(b.vy<0&&encima&&b.y<SUP+R&&b.y>SUP-.12){
    b.y=SUP+R;son('boteTenis',1.75,b.u>0?.65:1)
    if(b.muerta){b.vy=-b.vy*.62;b.vu*=.8;b.vv*=.8;if(b.vy<.35)b.vy=0;continue}
    if(b.saque&&!b.botes){
     const s=b.lado,D=.47;b.botes=1;b.vy=.5*G*D;b.vu=(s*.86-b.u)/D;b.vv=(b.destino-b.v)/D
     b.saque=false;b.botes=0;b.saltaRed=true
     if(s<0){const pr=prever();tc=pr?tiempo+pr.k:0}else{el.visto=.1;el.fallo=random()<.05}
     continue
    }
    if(Math.sign(b.u)!==b.lado){punto(b.lado<0);continue}
    if(b.botes){punto(b.lado>0);continue}
    b.botes=1;[b.vu,b.vv,b.vy]=rebote(b.vu,b.vv,b.vy,b.efecto)
   }else if(b.y<.079+R&&b.vy<0){
    b.y=.079+R;son('boteTenis',1.3,.5);b.vy*=-.62;b.vu*=.72;b.vv*=.72;if(b.vy<.4)b.vy=0
    // Sin haber botado en el campo contrario, el punto es de quien recibe.
    if(!b.muerta)punto((b.botes>0)===(b.lado>0),b.botes?'':'¡Fuera!')
   }
  }
 }
 function mover(dt,motion){
  const pr=b.viva&&!b.muerta?prever():null
  // Anahí busca la derecha si le da tiempo, y si no, el revés.
  let m=0
  if(b.lado<0&&pr){const d=pr.v-.29,r=pr.v+.2;m=abs(d-yo.v)<abs(r-yo.v)+.22?d:r;yo.rev=pr.v<m?1:0}
  else if(fase==='lanzada')m=yo.v
  else if(b.muerta)m=yo.v
  const antes=yo.v;yo.w=hacia(yo.w,max(-3.4,min(3.4,(m-yo.v)*9)),16,dt);yo.v=max(-1.15,min(1.15,yo.v+yo.w*dt))
  // Dani tarda un instante en leer el tiro y tiene las piernas que tiene.
  let md=0
  el.visto=max(0,(el.visto||0)-dt)
  if(b.lado>0&&pr&&!el.visto){const d=pr.v+.27,r=pr.v-.2;md=abs(d-el.v)<abs(r-el.v)+.2?d:r;el.rev=pr.v>md?1:0;el.carga=suave(1-pr.k/.35)}
  else el.carga=hacia(el.carga,0,8,dt)
  const vd=1.75+.33*nivel,dv=max(-vd,min(vd,(md-el.v)*8)),ed=el.v;el.w=hacia(el.w,b.muerta?0:dv,14,dt);el.v=max(-1.2,min(1.2,el.v+el.w*dt))
  if(b.lado>0&&b.viva&&!b.muerta&&b.botes&&b.u>=PLANO-.03&&b.u<PLANO+.35&&el.golpe>.3){
   if(abs(b.v-el.v)<.44)contesta()
   else if(!el.rendido){el.rendido=true;el.golpe=0}
  }
  if(b.lado<0)el.rendido=false
  const [x,z]=mesa.mundo(-FONDO,yo.v);e.pos=[x,z];motion.walked=abs(yo.v-antes);motion.speed=motion.walked/(dt||1)
  return abs(el.v-ed)
 }
 function avanzar(dt,ev,p,motion){
  dt=min(dt,.05)
  if(lento>0){lento-=dt;dt*=.4}
  tiempo+=dt;t+=dt;yo.golpe+=dt;el.golpe+=dt;el.animo+=dt
  const lado=(teclas.der?1:0)-(teclas.izq?1:0)
  if(lado)aim=max(-1,min(1,aim+lado*dt*4.2));else if(teclas.uso)aim=hacia(aim,0,1.4,dt)
  if(fase==='saque'){Object.assign(b,{u:-PLANO+.02,v:yo.v-.2,y:1.02,vu:0,vv:0,vy:0});b.viva=false}
  else if(fase==='lanzada'){
   b.vy-=G*dt;b.y+=b.vy*dt
   if(b.y<.86){ir('saque')}
  }else if(fase==='saqueDani'){
   b.viva=false;const k=max(0,t-.75);b.u=PLANO;b.v=el.v-.24;b.y=1.1+2.6*k-4.9*k*k
   if(t<=.75)b.y=1.03;else if(k>.42){b.y=1.18;el.golpe=0;rally=1;servir(-1,entre(-1,1)*(.2+.09*nivel),.5*nivel);tc=0;ir('juego')}
  }else if(fase==='punto'){
   if(t>(gana?1.5:1.25)){if(gana){ir('fin');ui.el.classList.add('fin')}else{grito('');preparar()}}
  }else if(fase==='juego'){
   if(golpe&&tiempo>=golpe.en)dar()
   else if(tc&&tiempo>tc+.135&&!golpe&&b.lado<0&&!b.muerta){tc=0}
   if(t>.9&&['¡Perfecto!','¡Remate!','Pronto','Tarde','¡Buen saque!'].includes(ultimo)&&rally!==ui.r){ui.r=rally;setTimeout(()=>{if(fase==='juego')grito('')},650)}
  }
  if(fase==='juego'||fase==='punto'||fase==='fin')pelota(dt)
  const dd=mover(dt,motion)
  p.x=e.pos[0];p.z=e.pos[1]
  // Brazos: se arman cuando la pelota viene y sueltan al golpear.
  const falta=tc?tc-tiempo:9
  yo.alza=hacia(yo.alza,fase==='lanzada'||falta<.42?1:0,14,dt)
  ev.carga=yo.alza*(1-suave(yo.golpe/.06));ev.gesto=suave(yo.golpe/.07)*(1-suave((yo.golpe-.14)/.3));ev.reves=hacia(ev.reves||0,yo.rev,14,dt)
  ev.fiesta=fase==='fin'&&gana===1?1:0
  marcaBoton(fase==='saque'||fase==='lanzada'?'Sacar':fase==='fin'?'Revancha':fase==='juego'?'Golpear':'')
  pintar(dt,dd)
 }
 function pintar(dt,dd){
  const {pelota,sombra,aro,diana,estela,rastro}=M
  pelota.visible=true;pelota.position.set(b.u,b.y,b.v)
  const enMesa=abs(b.u)<L&&abs(b.v)<W&&b.y>SUP
  sombra.position.set(b.u,(enMesa?SUP+.014:.09),b.v);sombra.scale.setScalar(1+1.1*max(0,b.y-(enMesa?SUP:.08)))
  sombra.material.opacity=.5/(1+2*max(0,b.y-SUP))
  rastro.unshift([b.u,b.y,b.v]);if(rastro.length>12)rastro.pop()
  const m=new T.Matrix4(),corre=b.viva&&hypot(b.vu,b.vv)>3.2
  for(let i=0;i<12;i++){const q=rastro[i],s=q&&corre?1-i/12:0;m.makeScale(s,s,s);if(q)m.setPosition(...q);estela.setMatrixAt(i,m)}
  estela.instanceMatrix.needsUpdate=true
  // El aro se cierra sobre el sitio del golpe: cuando toca la pelota, es el momento.
  const falta=tc-tiempo,pr=tc&&b.lado<0&&!b.muerta?prever():null
  aro.visible=!!(pr&&falta<.62||fase==='lanzada'&&b.vy<.6)
  if(aro.visible){
   const k=fase==='lanzada'?max(0,(b.y-1.2)*1.6):max(0,falta)
   if(pr)aro.position.set(-PLANO,pr.y,pr.v);else aro.position.set(b.u,1.2,b.v)
   aro.scale.setScalar(.62+k*4.2)
   aro.material.color.setHex(k<.075?0xffd021:0xffffff);aro.material.opacity=k<.075?1:.75
   M.worldToLocal(P.copy(camera.position));aro.lookAt(camera.position)
  }
  diana.visible=fase==='juego'||fase==='saque'||fase==='lanzada'
  diana.position.set(1.02,SUP+.017,aim*.62)
  const s=dani.root,[x,z]=mesa.mundo(el.u,el.v);s.position.set(x,.079,z);s.rotation.y=mesa.yaw+PI
  const mira=atan2(-(b.v-el.v),el.u-b.u)
  const animo=el.animo<1.6&&el.contento
  dani.update(tiempo,dt,{speed:dd/(dt||1),walked:dd,lookYaw:-mira*.9,lookPitch:.12,action:animo?'wave':'idle',detalle:1,pala:{carga:el.carga,gesto:suave(el.golpe/.07)*(1-suave((el.golpe-.13)/.3)),rev:el.rev}})
  for(const q of publico){
   const r=q.a.root,[a,c]=mesa.mundo(q.u,q.v),o=q.v<0?0:PI;q.alegre=max(0,q.alegre-dt)
   r.rotation.y=mesa.yaw-PI/2+o;const salta=q.alegre>0?abs(sin(tiempo*7+q.u*5))*.13*sat(q.alegre):0
   r.position.set(a,.079+salta,c)
   const cara=atan2(b.u-q.u,abs(q.v-b.v))*(q.v<0?1:-1)
   q.a.update(tiempo+q.u,dt,{lookYaw:max(-1.1,min(1.1,cara)),lookPitch:.05,grounded:true,action:q.alegre>0?'wave':'idle',detalle:1})
  }
 }
 function encuadrar(ev,dt){
  const v=camera.aspect<.87
  camV=hacia(camV,yo.v*.35+(fase==='fin'?.5:0),4,dt)
  const cerca=fase==='fin'?.5:0
  const [x,z]=mesa.mundo((v?-4.5:-4.05)+cerca,camV+(v?.3:.95)),[a,c]=mesa.mundo(v?-.1:.2,camV*.45+(v?.05:.12))
  camera.position.set(x,v?3.15:2.72,z);camera.lookAt(Q.set(a,v?.8:.86,c))
  const f=v?63:45
  if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}
 }
 function tecla(ev,baja=true){
  const c=ev.code
  if(['KeyA','ArrowLeft'].includes(c)){teclas.izq=baja;teclas.uso=true}
  else if(['KeyD','ArrowRight'].includes(c)){teclas.der=baja;teclas.uso=true}
  else if(!baja)return
  else if(c==='Escape'){ev.preventDefault();if(!ev.repeat)salir();return}
  else if(['Space','KeyE','Enter'].includes(c)){if(!ev.repeat)pulsar()}
  else return
  ev.preventDefault?.()
 }
 return {empezar,avanzar,cerrar,encuadrar,tecla,pulsar,suelta:ev=>e&&tecla(ev,false),get estado(){return {fase,t,tiempo,tc,puntos,b,yo,el,rally,aim,nivel,gana,apunta:a=>{aim=a}}}}
}
