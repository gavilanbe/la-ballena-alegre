// Encima de la bici: subirse, pedalear sentada o de pie, saltar, derrapar con el pie por el suelo, soltarse de manos y bajarse.
// La bici es la misma malla que luego se queda aparcada (bici-suelta.js). Mientras se monta cuelga de `balanceo`, que se
// inclina desde el contacto con el suelo; brazos y piernas se resuelven hasta los puños y los pedales de verdad.
import * as T from 'three'
import {suave as ease,pulso} from './contactos.js'
const {sin,cos,abs,min,max,exp,PI,sign,atan2,atan}=Math
const lerp=(a,b,f)=>a+(b-a)*f,lim=(x,a=0,b=1)=>max(a,min(b,x)),signed=a=>lim(a,-1.2,1.2)
const muelle=(k,c)=>({x:0,v:0,paso(dt,meta=0){const n=dt>1/90?2:1,h=dt/n;for(let i=0;i<n;i++){this.v+=(k*(meta-this.x)-c*this.v)*h;this.x+=this.v*h}return this.x},pon(){this.x=this.v=0}})
export function crearJinete({root,bici,balanceo,hip,upper,head,hat,pack,flor,limbs,pulsera,face,encajar,uniones,traje,recoge}){
 const u=bici.userData,X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
 const pie=new T.Vector3(),mano=new T.Vector3(),suelta=new T.Vector3(),ay=new T.Vector3(),qPie=new T.Quaternion(),qMano=new T.Quaternion(),qa=new T.Quaternion(),qb=new T.Quaternion(),iHip=new T.Quaternion(),iUp=new T.Quaternion()
 const firme=new T.Vector3(),firme2=new T.Vector3(),paso=new T.Vector3(),pisa=new T.Vector3(),fin=[new T.Vector3(),new T.Vector3()]
 const i1=new T.Quaternion(),i2=new T.Quaternion(),i3=new T.Quaternion()
 // Desde dónde viene la bici cuando se sube, y dónde está respecto a quien la lleva.
 const desde={p:new T.Vector3(),q:new T.Quaternion()},sitio={p:new T.Vector3(),q:new T.Quaternion(),e:new T.Euler(0,0,0,'YXZ')}
 const A={aire:0,agacha:0,pie:0,patin:0,lado:1,libre:0,ala:0,manos:0,risa:0,susto:0,cierra:0,atras:0},M={cuerpo:muelle(205,17),lanza:muelle(140,13),ladea:muelle(110,11),vaiven:muelle(150,13)}
 const tr={t:0,dur:0,tipo:'',nueva:false,cae:false}
 let montada=false,look=0,cabeceo=0,rato=0
 const enBici=v=>v.applyQuaternion(bici.quaternion).add(bici.position)
 function reset(){tr.dur=0;tr.tipo='';for(const m of Object.values(M))m.pon();for(const n in A)A[n]=n==='lado'?1:0;look=cabeceo=0}
 // La bici pasa a colgar de quien la lleva sin moverse del sitio; luego se le mete debajo.
 function toma(){root.updateMatrixWorld(true);bici.visible=true;balanceo.attach(bici);desde.p.copy(bici.position);desde.q.copy(bici.quaternion)}
 function cambia(monta,state){
  const viva=state.enlace<.11&&!state.swim
  tr.tipo=monta?'sube':state.grounded===false?'salta':'baja';tr.t=0;tr.cae=false
  tr.dur=viva?(monta?state.vieneBici||.44:tr.tipo==='salta'?.24:.88):0
  if(tr.dur){for(const {n,p,q} of uniones){p.copy(n.position);q.copy(n.quaternion)}if(!monta)for(const l of limbs)(l.s===(state.pieBici||1)?firme:firme2).copy(l.sole)}
  if(monta){tr.nueva=true;if(bici.parent!==balanceo)toma();if(!tr.dur){desde.p.set(0,0,0);desde.q.identity()}}
  montada=monta
 }
 // ── Montada ───────────────────────────────────────────────────────────────
 function montar(t,dt,state,talon){
  const entrada=tr.nueva;tr.nueva=false
  if(entrada){recoge();look=cabeceo=0;for(const m of Object.values(M))m.pon();Object.assign(A,{aire:0,agacha:0,pie:0,patin:0,libre:0,ala:0,manos:0});rato=0}
  rato+=dt
  const rumbo=root.rotation.y,atras=((state.vx||0)*sin(rumbo)+(state.vz||0)*cos(rumbo))<-.012
  const volando=!!state.aireBici,patina=state.patina||0,deriva=state.deriva||0
  state.contra=-lim(deriva*.75,-.62,.62)*min(1,patina*1.4)
  state.tumbado=-lim((state.giroBici||0)*.20+deriva*.16,-.30,.30)*patina
  state.nivela=volando?1:patina>.3?.8:0
  u.montar(dt,state,entrada,atras)
  if(tr.tipo==='sube'&&tr.t<tr.dur)u.pata=max(0,min(1,(tr.t/tr.dur-.05)/.3))||0;else u.pata=1
  pulsera.pulsa=state.pulsacion||0
  const {avance,pedal,giro,fuerza,apoyo}=u,bank=u.inclinacion,k=entrada?1:1-exp(-9*dt),kk=r=>entrada?1:1-exp(-r*dt)
  state.empuje=u.empuje;state.fasePedal=pedal
  // Pesos de cada postura
  const tira=(state.sprintBici||0)*u.empuje*(volando?0:1)
  A.aire+=((volando?1:0)-A.aire)*kk(volando?16:19);A.agacha+=((state.agachaBici||0)-A.agacha)*kk(42);A.pie+=(tira-A.pie)*kk(tira>A.pie?7:6)
  const saca=patina>.35&&avance>.8&&!volando?1:0;if(saca)A.lado=sign(state.giroBici||deriva)||A.lado
  A.patin+=(saca-A.patin)*kk(saca?17:9);A.libre+=((state.libreBici||0)-A.libre)*kk(state.libreBici?6:12);A.ala+=((state.alaBici||0)-A.ala)*kk(state.alaBici?17:12);A.manos+=((state.sinManos||0)-A.manos)*kk(state.sinManos?4.5:13)
  A.atras+=((atras&&avance>.12?1:0)-A.atras)*kk(6)
  // Golpes: cada uno empuja un muelle y el cuerpo entero responde a destiempo
  if(state.saleBici){M.cuerpo.v+=1.05;M.vaiven.v-=1.5}
  if(state.golpeBici){const g=min(6.5,state.golpeBici);M.cuerpo.v-=.36*g;M.lanza.v+=.52*g;A.cierra=max(A.cierra,g>3.6?.8:0);u.golpe(g)}
  if(state.choqueBici){const g=min(9,state.choqueBici);M.lanza.v+=.95*g;M.cuerpo.v+=.20*g;M.ladea.v+=.5*g*(sin(t*91)>0?1:-1);A.susto=1;A.cierra=1;u.golpe(g*.9)}
  if(state.tironBici){A.risa=1;M.lanza.v-=1.6*state.tironBici;M.cuerpo.v+=.3}
  if(dt>0){M.cuerpo.paso(dt);M.lanza.paso(dt);M.ladea.paso(dt);M.vaiven.paso(dt)}
  A.susto*=exp(-2.6*dt);A.risa*=exp(-1.1*dt);A.cierra*=exp(-9*dt)
  const cuerpo=lim(M.cuerpo.x,-.13,.10),lanza=lim(M.lanza.x,-.22,.42),ladea=lim(M.ladea.x,-.2,.2)
  const lado=state.pieBici||1,cuesta=max(0,u.cuesta)*u.empuje,descenso=max(0,-u.cuesta)*lim(avance/4),carga=sin(pedal-.43)*cuesta
  const frenar=lim(-(state.accel||0)/18)*lim(avance/2),descanso=1-u.empuje,pul=sin(pedal)*u.empuje,aire=lim(avance/9),rodar=1-apoyo,bache=sin(t*12.7)*aire*(1-A.aire)
  const parar=ease(apoyo),inercia=sin(t*2.7),girar=giro*2.35,de=A.pie,vuela=A.aire,vy=state.vyBici||0
  // La bici, dentro del balanceo: el vaivén de ir de pie, el morro que se levanta, el gesto en el aire
  const cab=state.caballito||0,mor=state.morro||0,morro=mor-cab,pitchAire=vuela*lim(-vy*.055,-.24,.20)
  balanceo.rotation.set(-atan(state.pendiente||0)*(1-vuela)+morro+.45*pitchAire,0,bank,'XYZ')
  balanceo.position.set(0,.021*(1-cos(bank))+.43*sin(abs(morro)),.43*(morro>0?1:-1)*(1-cos(morro)))
  sitio.e.set(.55*pitchAire,-(state.giroBici||0)*.20*vuela+.10*patina*sin(t*21)*(1-min(1,abs(deriva)*1.4)),-.155*de*sin(pedal-.25)-(state.giroBici||0)*.30*vuela+M.vaiven.x*.2);sitio.q.setFromEuler(sitio.e)
  sitio.p.set(.035*de*sin(pedal-.25),.055*vuela*lim(1-abs(vy)/4)+.012*A.agacha*0,0)
  // Mientras llega de donde estaba
  let llega=1
  if(tr.tipo==='sube'&&tr.t<tr.dur){const w=lim(tr.t/(tr.dur*.70));llega=1-(1-w)**3;const arco=sin(PI*w)*min(.16,.05+.05*desde.p.length())
   bici.position.lerpVectors(desde.p,sitio.p,llega);bici.position.y+=arco;bici.quaternion.slerpQuaternions(desde.q,sitio.q,ease(w))}
  else{bici.position.copy(sitio.p);bici.quaternion.copy(sitio.q)}
  // Cadera y tronco
  hip.position.set(lado*.058*parar+.007*pul*rodar+.027*carga-.026*de*sin(pedal-.25)+A.lado*.052*A.patin,
   .598-.102*parar+.0035*cos(2*pedal)*rodar+cuesta*(.019-.01*cos(2*pedal-.31))+.058*de+.012*de*cos(2*pedal-.5)+.050*vuela-.078*A.agacha+.020*A.libre+.062*A.ala-.036*A.patin+cuerpo,
   -.103+.133*parar+.033*cuesta-.014*descenso+.088*de-.045*vuela*lim(.5+vy*.2)-.030*A.agacha-.035*frenar-.05*mor)
  hip.rotation.set(.10*de-.06*vuela,-.056*rodar*pul+.20*A.lado*A.patin,-.048*carga+.05*de*sin(pedal-.25)+ladea*.4)
  upper.rotation.set(.258+.087*aire+.024*fuerza-.193*parar+.012*inercia+.084*cuesta-.066*frenar-.056*descanso*aire+.112*cuesta-.067*descenso+.17*de+.20*A.agacha-.12*vuela*lim(vy*.3,-.6,1)-.17*A.manos-.10*A.libre-.16*A.ala+.06*A.patin+lanza-.35*morro,
   .041*rodar*pul+giro*.556-.068*carga-.40*deriva*A.patin,-.119*bank+.021*rodar*pul+.049*cuesta*pul+.051*carga-.09*de*sin(pedal-.25)-.55*bank*A.patin+ladea,'YXZ')
  upper.position.y=.003*inercia+.002*bache+cuesta*(.013*cos(2*pedal)-.007)-.014*frenar-.013*descenso-.020*A.agacha
  state.esfuerzo=cuesta;state.descenso=descenso;state.alternancia=carga
  flor.rotation.z=.057*bache+.085*fuerza
  // La mirada va hacia donde se va, no hacia donde apunta la rueda
  const mira=signed((state.gaze||0)+.69*girar*(1-A.patin)+.32*descenso*(state.giroBici||0)-.78*deriva*A.patin+.95*lado*A.atras)
  look+=(mira-look)*k;cabeceo+=(signed((state.gazePitch||0)-.107*descenso+.057*cuesta+.16*vuela*lim(-vy*.3,-.5,1)-.12*A.agacha)-cabeceo)*k
  head.rotation.set(-upper.rotation.x+.028+.012*inercia+.012*rodar*sin(2*pedal)+cabeceo-.5*M.lanza.v*.02,look,-.31*bank+.015*inercia-.05*de*sin(pedal-.25)-ladea*.7)
  hat.rotation.set(-.073*aire+.011*bache-cuerpo*.8,.06*girar,.023*sin(t*4.01)+.023*bache);hat.position.y=.18+.0025*bache-cuerpo*.30*(cuerpo<0?1:.4)
  pack.visible=!traje();pack.rotation.set(-.046+.028*fuerza+.014*bache+.074*frenar-cuerpo*1.6,(.035+.026*cuesta+.05*de)*pul*rodar,.13*bank);pack.position.y=.32+.006*cos(2*pedal)*rodar+.002*bache-cuerpo*.35
  face.update(dt,{t,reloj:t,bote:0,saludo:0,salto:0,ducha:0,tiro:0,muelle:0,tobogan:max(A.libre*.9,A.manos*.8),
   choque:0,subida:0,bajada:0,correr:.44*aire+.43*cuesta+.3*de,baile:0,vuelo:vuela*.6,nado:0,paso:0,accion:'idle',
   trepa:0,equilibrio:0,quieta:parar,foto:0,bebe:0,come:0,gira:girar,orienta:look,cabeceo,pose:'',dialogo:-1,mirando:false,fotoTiempo:0,
   contenta:.45*A.libre+.5*A.manos+.55*A.risa+.35*A.patin,rie:.35*A.risa+.25*A.libre,pasma:.85*A.susto+.45*vuela*lim(-vy*.25),aprieta:.5*de+.45*A.agacha,cierra:A.cierra*.95,ceja:-.35*de+.4*vuela})
  iHip.copy(hip.quaternion).invert();iUp.copy(upper.quaternion).invert()
  for(const l of limbs){
   const {s,thigh,knee,ankle,arm,fore,wrist}=l
   let ang=u.contacto(s,pie,mano)
   const alSuelo=s===lado?parar:0,roza=s===A.lado?A.patin*(1-alSuelo):0,cuelga=max(A.libre,A.ala)*(1-alSuelo)
   ang*=1-alSuelo;qPie.setFromAxisAngle(X,ang+.22*vuela*(1-alSuelo));ay.set(0,talon+.0155,-.047).applyQuaternion(qPie);pie.add(ay);enBici(pie);qPie.premultiply(bici.quaternion)
   if(alSuelo>0){
    const x=lado*.252,y=(talon+(state.peralte||0)*x-sin(bank)*x-balanceo.position.y)/cos(bank)
    pie.x=lerp(pie.x,x,alSuelo)+.059*lado*sin(PI*alSuelo);pie.y=lerp(pie.y,y,alSuelo)+.023*sin(PI*alSuelo);pie.z=lerp(pie.z,.041,alSuelo)
    qa.setFromAxisAngle(Z,-bank*alSuelo);qPie.premultiply(qa)
   }
   if(roza>.003){
    // El pie de dentro va rozando: la punta arriba, el talón abajo, y tiembla con el suelo
    const x=s*(.255+.035*roza),y=(talon+(state.peralte||0)*x-sin(bank)*x-balanceo.position.y)/cos(bank)+.006*sin(t*53+s)*lim(avance/4)
    pie.x=lerp(pie.x,x,roza)+.05*s*sin(PI*roza);pie.y=lerp(pie.y,y,roza);pie.z=lerp(pie.z,.072,roza);qa.setFromAxisAngle(Z,-bank).multiply(qb.setFromAxisAngle(X,-.24));qPie.slerp(qa,roza)
   }
   if(cuelga>.003){const o=sin(t*5.2+s*1.4);suelta.set(s*(.225+.02*o),.345+.025*o,.270+.02*sin(t*4.1+s));qa.setFromAxisAngle(X,-.55+.12*o)
    // Volando y con la tecla del freno: abiertas de par en par, con la punta hacia fuera
    if(A.ala>.003){const u=ease(A.ala),w=sin(t*19+s*1.1);suelta.lerp(ay.set(s*.435,.500+.016*w,.060-.014*w*s),u);qa.slerp(qb.setFromEuler(sitio.e.set(-.42,s*.55,s*.80,'YXZ')),u)}
    pie.lerp(suelta,cuelga);qPie.slerp(qa,cuelga)}
   pie.sub(hip.position).applyQuaternion(iHip);qPie.premultiply(iHip)
   encajar(thigh,knee,ankle,pie,qPie,.218,.188,s*lerp(.19,.95,max(roza,.6*cuelga,A.ala)),0,1)
   qMano.setFromAxisAngle(Y,giro);mano.add(ay.set(0,.026,-.036).applyQuaternion(qMano));enBici(mano);qMano.premultiply(bici.quaternion)
   mano.sub(hip.position).applyQuaternion(iHip).sub(upper.position).applyQuaternion(iUp);qMano.premultiply(iHip).premultiply(iUp)
   const abre=A.manos*(1-(l===pulsera?state.pulsacion||0:0))
   if(abre>.003){const o=sin(t*3.1+s*.6);suelta.set(s*(.47+.01*o),.355+.045*o-.10*bank*s,.02+.03*o);mano.lerp(suelta,ease(abre));qa.setFromEuler(sitio.e.set(-.1,0,s*(1.32+.1*o)));qMano.slerp(qa,ease(abre))}
   encajar(arm,fore,wrist,mano,qMano,.192,.145,.83*s,lerp(-.91,-.4,abre),lerp(-.21,-.5,abre))
   l.palma.geometry=abre>.4?l.punos.libre:l.punos.bici
   suela(l,talon,.047)
  }
 }
 const suela=(l,talon,z)=>l.sole.set(0,-talon,z).applyQuaternion(l.ankle.quaternion).add(l.ankle.position).applyQuaternion(l.knee.quaternion).add(l.knee.position).applyQuaternion(l.thigh.quaternion).add(l.thigh.position).applyQuaternion(hip.quaternion).add(hip.position).applyQuaternion(balanceo.quaternion).add(balanceo.position).applyQuaternion(root.quaternion).add(root.position)
 // ── De a pie a montada, y al revés ─────────────────────────────────────────
 // Se mezcla sobre el esqueleto real. Se toma una única muestra, incluso si se vuelve a pulsar R.
 function mezcla(dt,state,talon){
  if(!tr.dur)return
  const rapidez=montada?1:1+min(1.6,state.speed*.5)+(state.grounded||tr.tipo==='salta'?0:3);tr.t+=dt*rapidez
  if(state.swim||state.portrait||state.activa||state.cameraTime>=0||tr.t>=tr.dur){tr.dur=0;return}
  const w=tr.t/tr.dur,lado=state.pieBici||1
  if(montada){
   // Se agacha un pelo, brinca con las piernas abiertas y cae en el sillín cuando la bici ya está debajo.
   const m=ease((w-.10)/.62),sube=w<.14?0:sin(PI*lim((w-.14)/.58)),baja=pulso(w,0,.09,.12,.24),abre=pulso(w,.16,.42,.50,.78)
   for(const {n,p,q} of uniones){n.position.lerp(p,1-m);n.quaternion.slerp(q,1-m)}
   hip.position.y+=.235*sube-.055*baja;hip.position.z+=.04*sube;upper.rotation.x+=.16*baja+.10*sube;hat.position.y+=.05*sube
   for(const l of limbs){l.thigh.rotation.z+=l.s*.52*abre;l.thigh.rotation.x-=.40*abre;l.knee.rotation.x+=.45*abre;l.arm.rotation.z+=l.s*.35*abre*(1-m)
    if(m<.8)l.palma.geometry=l.punos.libre}
   if(!tr.cae&&w>.70){tr.cae=true;M.cuerpo.v-=1.15;u.golpe(2.6)}
   return
  }
  if(tr.tipo==='salta'){const m=ease(w);for(const {n,p,q} of uniones){n.position.lerp(p,1-m);n.quaternion.slerp(q,1-m)}for(const l of limbs)suela(l,talon,.03);return}
  // Bajarse despacio, con un pie siempre en el suelo: el de apoyo no se mueve mientras la otra pierna pasa por el cuadro
  // abierto y pisa junto a la bici; luego, un pasito afuera con cada uno. La mano de este lado sujeta el puño hasta
  // que la bici descansa en su pata, y la otra le da el relevo antes de dejarla.
  const m=ease((w-.10)/.80),mirar=pulso(w,0,.19,.28,.62),cruzar=pulso(w,.12,.30,.36,.54),k=sin(PI*m),anda=1-lim(state.speed*.9)
  for(const l of limbs){suela(l,talon,.038);fin[+(l.s>0)].copy(l.sole)}
  for(const {n,p,q} of uniones){n.position.lerp(p,1-m);n.quaternion.slerp(q,1-m)}
  hip.position.y+=.030*cruzar-.010*k;hip.position.x+=lado*(.020*k+.016*cruzar)
  head.rotation.y+=lado*.93*mirar*(1-.45*ease((w-.3)/.3));head.rotation.z-=lado*.108*mirar
  const coge1=pulso(w,.04,.20,.46,.62);upper.rotation.y+=lado*(.04*mirar-.24*coge1-.20*pulso(w,.52,.70,.80,.98));upper.rotation.x+=.063*k+.17*coge1;upper.rotation.z-=(.10*k+.07*coge1)*lado;pack.rotation.x-=.081*k
  bici.updateWorldMatrix(true,false)
  for(const l of limbs){
   const mia=l.s===lado,meta=fin[+(l.s>0)]
   if(mia){
    const u=lim((w-.54)/.22);paso.copy(firme).lerp(meta,ease(u));paso.y+=.045*sin(PI*u);planta(l,paso,state,talon,anda*(1-lim((w-.80)/.12)),-.16*sin(PI*u))
   }else{
    // Del pedal al suelo, por encima del cuadro, y de ahí a su sitio.
    const c=lim((w-.10)/.42),u=lim((w-.76)/.20);pisa.set(lado*.150,0,-.055);bici.localToWorld(pisa);pisa.y=meta.y
    paso.copy(firme2).lerp(pisa,ease(c));paso.y+=.27*sin(PI*lim(c*1.04))**.8;if(u>0){paso.lerp(meta,ease(u));paso.y+=.035*sin(PI*u)}
    planta(l,paso,state,talon,anda*lim(w/.05)*(1-lim((w-.95)/.05)),(-.20-.35*(c<.55?1:0))*sin(PI*c)-.12*sin(PI*u))
   }
   // La mano del lado de la bici releva a la otra en el mismo puño
   const coge=mia?1-ease((w-.46)/.13):max(1-ease((w-.05)/.13),ease((w-.58)/.12)*(1-ease((w-.86)/.14)))
   if(coge>.001&&bici.parent!==balanceo)agarra(l,mia||w>.4?lado:-lado,coge*(mia?1:w>.4?anda:1))
   suela(l,talon,.03)
  }
 }
 // La suela, plana, en un punto del mundo.
 function planta(l,donde,state,talon,f,punta=0){
  if(f<.002)return
  i1.copy(l.thigh.quaternion);i2.copy(l.knee.quaternion);i3.copy(l.ankle.quaternion)
  pie.copy(donde).sub(root.position).applyAxisAngle(Y,-root.rotation.y)
  qPie.setFromAxisAngle(X,-atan(state.pendiente||0)+punta).multiply(qa.setFromAxisAngle(Z,atan(state.peralte||0)))
  pie.add(ay.set(0,talon,-.038).applyQuaternion(qPie))
  iUp.copy(balanceo.quaternion).invert();iHip.copy(hip.quaternion).invert()
  pie.sub(balanceo.position).applyQuaternion(iUp).sub(hip.position).applyQuaternion(iHip);qPie.premultiply(iUp).premultiply(iHip)
  encajar(l.thigh,l.knee,l.ankle,pie,qPie,.218,.188,.19*l.s,0,1)
  l.thigh.quaternion.slerp(i1,1-f);l.knee.quaternion.slerp(i2,1-f);l.ankle.quaternion.slerp(i3,1-f)
 }
 // La mano en el puño `s` de la bici, esté donde esté.
 function agarra(l,s,f){
  i1.copy(l.arm.quaternion);i2.copy(l.fore.quaternion);i3.copy(l.wrist.quaternion)
  bici.updateWorldMatrix(true,false);u.contacto(s,pie,mano);qa.setFromAxisAngle(Y,u.giro);mano.add(ay.set(0,.026,-.036).applyQuaternion(qa));bici.localToWorld(mano)
  bici.getWorldQuaternion(qMano).multiply(qa)
  for(const n of [root,balanceo,hip,upper]){iUp.copy(n.quaternion).invert();mano.sub(n.position).applyQuaternion(iUp);qMano.premultiply(iUp)}
  encajar(l.arm,l.fore,l.wrist,mano,qMano,.192,.145,.83*l.s,-.91,-.21)
  l.arm.quaternion.slerp(i1,1-f);l.fore.quaternion.slerp(i2,1-f);l.wrist.quaternion.slerp(i3,1-f)
  if(f>.52)l.palma.geometry=l.punos.bici
 }
 return {bici,montar,mezcla,cambia,reset,toma,get montada(){return montada},get entra(){return tr.dur>0},A,M}
}
