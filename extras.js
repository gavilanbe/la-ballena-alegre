import * as T from 'three';

// Veraneantes. Aquí se mueven; el cuerpo, la cara y la ropa vienen de persona.js y vecinos.js,
// el porte de cada cual de porte.js y lo que hacen con las manos de gestos.js.
import {vestirPersona,proporciones,LARGO} from './persona.js'
import {VECINOS,PERSONAL,escala} from './vecinos.js'
import {crearAndares} from './andares.js'
import {crearZancada,trayectoria} from './zancada.js'
import {alcanzar,palma,muneca,Muelle,soplo} from './miembros.js'
import {crearPartitura} from './gestos.js'
import {crearDirector} from './director.js'
import {porte} from './porte.js'
import {murmullo} from './entonacion.js'
// Three actualiza también los hijos de los grupos invisibles. Los huesos de
// un campista distante se actualizan de nuevo al entrar en el radio visible.
class Veraneante extends T.Group{
  updateMatrixWorld(force){
    if(this.visible)super.updateMatrixWorld(force);
  }
}
const {PI,sin,cos,abs,atan2,min,max,sqrt,hypot,exp}=Math,TAU=2*PI
const lim=(v,a=-1,b=1)=>max(a,min(v,b)),mez=(a,b,t)=>a+(b-a)*t
const suave=x=>(x=lim(x,0,1),x*x*(3-2*x)),fract=x=>x-Math.floor(x),rampa=(a,b,t)=>suave((t-a)/(b-a))
const vuelta=a=>atan2(sin(a),cos(a))
const persona=(id,puesto)=>{
  const i=((id%24)+24)%24,ficha=typeof puesto==='object'&&puesto,quien=ficha||(puesto?PERSONAL[puesto===true?'servir':puesto]:VECINOS[i]),m={pierna:1,tronco:1,brazo:1,ancho:1,cabeza:1,grueso:1,...quien.medidas}
  return {i,quien,m,nino:ficha?!!ficha.nino:!puesto&&[0,4,7,9,13,17,22].includes(i),mayor:ficha?!!ficha.mayor:!puesto&&[15,16,21].includes(i),tall:escala({...quien,medidas:m})}
}
const A=LARGO.muslo,B=LARGO.pierna,H=LARGO.tobillo
// El reposo se construye sin giros, con el frente hacia +Z.
function rig(medidas,p){
  const m=proporciones(medidas),joint=(parent,x=0,y=0,z=0,name='')=>{
    const b=new T.Bone();b.name=name;b.position.set(x,y,z);b.rotation.order='YXZ';if(parent)parent.add(b);return b
  }
  const hip=joint(null,0,m.cadera,0,'pelvis'),body=joint(hip,0,0,0,'tórax'),neck=joint(body,0,m.cuello,0,'cuello'),head=joint(neck,0,m.cabezaY-m.cuello,0,'cabeza')
  const limbs=[-1,1].map(s=>{
    const leg=joint(hip,.092*s,0,0,'muslo'),knee=joint(leg,0,-A*m.pierna,0,'rodilla'),foot=joint(knee,0,-B*m.pierna,0,'tobillo')
    const arm=joint(body,s*m.hombroX,m.hombroY+p.hombros,0,'hombro'),elbow=joint(arm,0,-LARGO.brazo*m.brazo,0,'codo'),hand=joint(elbow,0,-LARGO.antebrazo*m.brazo,0,'muñeca')
    return {s,leg,knee,foot,arm,elbow,hand,punta:0,
      // La huella: sitio, rumbo, desvío respecto al paso ideal y el paso de recolocación.
      x:.098*s,z:0,a:0,dx:0,dz:0,da:0,planta:true,k:-1,T:.3,ox:0,oz:0,oa:0,oh:0,h:0,giro:0,cede:1,tr:{giro:0,z:0,h:0}}
  })
  return {m,hip,body,neck,head,limbs}
}
const qT=new T.Quaternion(),qD=new T.Quaternion(),qR=new T.Quaternion(),qa=new T.Quaternion(),qb=new T.Quaternion(),qh=new T.Quaternion(),q0=new T.Quaternion(),invH=new T.Quaternion()
const eu=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3()
const giro=(q,x,y,z,o='YXZ')=>q.setFromEuler(eu.set(x,y,z,o))
// La pala del ping-pong y otros encargos que mandan sobre los brazos entran por state.

// Lo que pide un plan del camping (vivo/), con los mismos nombres que para quien juega: agacharse,
// inclinarse, llevar las manos a un sitio (en metros desde los pies) y poner una cara.
const TX={inclina:'tx',giro:'ty',ladea:'tz',lado:'lado',nuca:'hx',vuelve:'hy',tuerce:'hz',cadera:'cadera',salto:'salto',fondo:'fondo'},abajo=new T.Vector3(0,-1,0),atras=new T.Vector3(0,0,-1),de=[0,0,0],nm=[0,0,0],po=[0,0,0],pf=[0,0,0],pn=[0,0,0],pp=[0,0,0],pm=[0,0,0]
function encargar(c,o){
  const a=o.agacha||0;for(const k in TX)if(o[k])c[TX[k]]+=o[k]
  if(a){c.baja+=.262*a;c.fondo-=.055*a;for(const s of [-1,1])c.pie(s,min(1,a*1.6),{x:.030*a,z:(s>0?.085:-.075)*a,punta:s<0?.62*a:0,gira:.22*a})}
  if(o.pies)for(const s of [-1,1]){const q=o.pies[s<0?0:1];if(q)c.pie(s,1,{x:s*(q.x||0),y:q.y||0,z:q.z||0,punta:q.punta||0,gira:s*(q.gira||0)})}
  if(o.mano)for(const s of [-1,1]){const q=o.mano(s);if(!q||q.k<.001)continue
    eu.set(q.rx||0,q.ry||0,q.rz||0,'XYZ');v1.copy(abajo).applyEuler(eu).toArray(de);v1.copy(atras).applyEuler(eu).toArray(nm);po[0]=q.fuera??.63;po[1]=q.alza??-.72;po[2]=q.frente??-.44;pm[0]=q.x;pm[1]=q.y;pm[2]=q.z
    c.enRaiz(s,q.k,pm,de,nm,po,{agarre:({abierta:.05,pinza:.75,barra:1,borde:.6,vaso:.7,palo:1})[q.forma]??.2,estira:.12})}
  if(o.cara)for(const k in o.cara)if(typeof c[k]==='number')c[k]+=o.cara[k]
}
// `cocina`: el puesto de quien atiende, o la ficha entera de alguien que no es de los 24 (con su `porte`).
export function crearExtra(i=0,cocina=false){
  const {i:id,quien,m:medidas,nino,mayor,tall}=persona(i,cocina),suelto=typeof cocina==='object'&&cocina,p=suelto?suelto.porte:porte(i,cocina),g=rig(medidas,p),{m,hip,body,neck,head,limbs}=g
  if(suelto)cocina=false
  const root=new Veraneante();root.name='Veraneante '+(i+1)
  const cuerpo=vestirPersona(root,g,quien,medidas),mesh=cuerpo.malla;mesh.add(hip);mesh.scale.setScalar(tall)
  const L=(LARGO.brazo+LARGO.antebrazo)*m.brazo,La=LARGO.brazo*m.brazo,Lb=LARGO.antebrazo*m.brazo,kL=m.pierna,pecho={...g,medidas:m,grueso:medidas.grueso||1,caraX:medidas.caraX||1,L,malla:mesh}
  const c=crearPartitura(pecho),lleva=n=>(quien.mas||[]).some(o=>o.tipo===n),pies=quien.pies?.tipo||'descalzo',tocado=quien.cabeza?.tipo
  const director=crearDirector(p,{i:(suelto?i:id)+(cocina?31:0),nino,ala:tocado||'',mochila:lleva('mochila'),barba:!!quien.barba,gafas:!!quien.gafas,melena:['melenita','ondas','trenzas','monyitos','melena','afro'].includes(quien.pelo?.estilo),sandalia:['sandalias','chanclas'].includes(pies),bolsillos:['bermuda','corto','largo'].includes(quien.abajo?.tipo)})
  const andar=crearAndares(),zancada=crearZancada(),semilla=(suelto?i%97:id)*2.39996+.35,pase=1/sqrt(tall*kL)
  const cara={reloj:0,t:0,bote:0,saludo:0,salto:0,ducha:0,tiro:0,muelle:0,tobogan:0,choque:0,subida:0,bajada:0,correr:0,baile:0,vuelo:0,nado:0,paso:0,
    accion:'idle',trepa:0,equilibrio:0,quieta:1,foto:0,bebe:0,come:0,gira:0,orienta:0,cabeceo:0,pose:'',mirando:false,contenta:.25+.5*((i*.618)%1)}
  const agarres=[0,0],abiertas=[0,0],sueltas=[1,1],dedos={indice:[0,0],pulgar:[0,0]},propia={habla:false,abrir:0,redondear:0,acento:0,pausa:0,tono:0,escucha:0,mano:0,pensar:0,respirar:0,asentir:0,reaccion:0,gesto:'',intensidad:0,final:0}
  const parla=murmullo(id*3+(cocina?1:0))
  let turnoCara=i%3,debeCara=0,fase=fract(i*.618),px=0,pz=0,py=0,mueve=0,corre=0,agua=0,ladea=0,anda=false,parado=0,detalle=0,ultima='',reloj=0,listo=false,mojado=false,brinco=0,fatiga=0,sentado=0
  // El peso cambia de pierna sin prisa.
  let lado=i%2?1:-1,cambioPeso=1.5+(i*1.37)%3,cuenta=i*3,trote=0
  const peso=new Muelle(lado,4.2,.9),cabY=new Muelle(0,9.5,.82),cabX=new Muelle(0,10,.85),cabZ=new Muelle(0,7.5,.75),lanza=new Muelle(0,8.6,.42),torso=new Muelle(0,5.2,.85),carga=new Muelle(0,11,.7),baja=new Muelle(0,13,.62)
  const pelo=[new Muelle(0,11,.24),new Muelle(0,11,.24),new Muelle(0,8.4,.20),new Muelle(0,8.4,.20)]
  let fijoY=0,fijoX=0,sigueY=false,sigueX=false,fijado=0,miraY=0,miraX=0,hipA=0,velA=0,latA=0,latV=0,vA=0,paloma=0
  const huella=(f,X,Z,a)=>{f.dx=f.x-X;f.dz=f.z-Z;f.da=vuelta(f.a-a)}
  function update(t,dt,state={}){
    const {speed=0,grounded=true,action='idle',lookYaw=0,lookPitch=0,turn=0,accel=0}=state,nada=!!state.swim||action==='swim'
    dt=lim(dt,0,.2)
    const k12=listo?1-exp(-dt*12):1,cerca=state.detalle??1
    detalle=mez(detalle,cerca,listo?1-exp(-dt*10):1);if(detalle<.012&&cerca===0)detalle=0
    cuerpo.detalle(cuerpo.cerca?cerca>.16:cerca>.25)
    // ── Qué se ha movido desde el cuadro anterior, en los ejes del cuerpo ──
    const cx=root.position.x,cz=root.position.z,cy=root.rotation.y,ddx=cx-px,ddz=cz-pz,dyaw=vuelta(cy-py)
    const dx=(ddx*cos(cy)-ddz*sin(cy))/tall;let dz=(ddz*cos(cy)+ddx*sin(cy))/tall
    const andado=max(0,state.walked??speed*dt)/tall;if(abs(dx)+abs(dz)<1e-6&&andado>0)dz=andado
    const seguido=listo&&abs(dx)+abs(dz)<.45&&abs(dyaw)<.7;px=cx;pz=cz;py=cy
    cambia(state)
    if(ultima!==action){ultima=action;reloj=0}else reloj+=dt
    const tiempo=state.actionTime??reloj,silla=!!state.silla
    // ── Zancada ──
    const v=max(0,speed)*pase,andando=!nada&&grounded&&!silla&&andado>1e-5&&speed>.055
    corre=mez(corre,andando?(p.corre?rampa(1.62,2.12,v):rampa(2.0,2.75,v)):0,listo?1-exp(-dt*7):1)
    brinco=mez(brinco,andando&&state.brinco?1:0,listo?1-exp(-dt*5):0)
    const Z=zancada.avanzar(dt,v,'asfalto',0,pies==='descalzo',corre),kz=kL*p.paso*(1+.16*brinco),dura=Z.duracion
    mueve=mez(mueve,andando?rampa(.04,.42,speed):0,listo?1-exp(-dt*(andando?13:9)):1);if(mueve<.001)mueve=0
    if(andando&&!anda){
      // Arranca con el pie que está libre de peso, desde donde estuviera.
      anda=true;const libre=limbs.find(f=>f.k>=0)||limbs[peso.x>0?0:1];fase=fract(dura-(libre.s>0?.5:0))
      for(const f of limbs){f.planta=f!==libre;f.k=-1;f.oh=f.h;f.nuevo=true}
    }else if(!andando&&anda){parado+=dt;if(parado>.045||nada||silla){anda=false;for(const f of limbs){if(f.h>.006||!f.planta){f.k=0;f.T=.26;f.ox=f.x;f.oz=f.z;f.oa=f.a;f.oh=f.h}f.planta=f.k<0}}}
    if(andando){parado=0;fase=fract(fase+min(.27,andado/max(.12,Z.distanciaMedia*kz)))}
    const ciclo=fase*TAU,quieto=!andando&&mueve<.12&&!nada
    // ── El director decide el gesto ──
    let voz=state.voz||null
    if(!voz&&action==='talk'&&!nada){parla(t+semilla,propia);voz=propia}
    const mano0=state.ocupada||state.agarre,bandeja=state.vasos!==undefined&&id===23
    const enc=state.encargo?.mano,coge=s=>!!enc&&(enc(s)?.k||0)>.3
    const actua=director.avanza(dt,c,{t,quieto:quieto&&!silla,anda:mueve>.5,sentado:silla,ocupadas:state.pala||bandeja?[1,1]:[coge(-1)||mano0?.[0]>.3||cocina&&cocina!==true&&state.pasar>.04,coge(1)||mano0?.[1]>.3],accion:nada?'swim':action,reloj:tiempo,voz,ladoMira:lookYaw>=0?1:-1,libre:!silla&&detalle>.02&&!state.sereno&&!state.postura,ocupado:!!state.pala||state.bus>.1})
    if(state.gesto)c.contenta+=state.gesto.contenta||0
    if(state.encargo)encargar(c,state.encargo)
    if(state.hace)state.hace(c,t+semilla,dt,J)
    state.suceso=c.suceso||''
    const saluda=actua.wave||0,habla=actua.habla
    // ── Mirada: los ojos llegan primero, luego la cabeza y al final el pecho ──
    const bus=state.bus||0,vasos=state.vasos||0,atento=max(saluda,voz&&voz!==propia?1:0,bus)
    let gy=mez(lookYaw,state.hacia||0,bus)*(1-vasos),gp=mez(lookPitch,.484,vasos)
    const vago=(1-lim((abs(lookYaw)+abs(lookPitch))*3.2,0,1))*(1-atento)*(1-vasos);gy+=actua.vx*vago*(quieto?1:.55);gp+=actua.vy*vago
    const mw=c.miraW*(1-.9*atento)*(1-vasos);gy=lim(mez(gy,c.miraX,mw),-1.42,1.42);gp=lim(mez(gp,c.miraY,mw),-.55,.62)
    // La cabeza no persigue cada grado: se queda y salta cuando el objeto se sale.
    fijado+=dt;const zona=atento>.5||mw>.5?.05:.12
    if(abs(gy-fijoY)>zona||fijado>2.2)sigueY=true;if(sigueY){fijoY=gy;if(abs(gy-cabY.x)<.03&&abs(cabY.v)<.25){sigueY=false;fijado=0}}
    if(abs(gp-fijoX)>zona*.8)sigueX=true;if(sigueX){fijoX=gp;if(abs(gp-cabX.x)<.03)sigueX=false}
    const saltoMirada=abs(gy-miraY)>.42&&listo;miraY=gy;miraX=gp
    if(!listo){cabY.pon(fijoY);cabX.pon(fijoX)}
    const hy=cabY.va(fijoY,dt,9.5*(.85+.15*p.energia)),hp=cabX.va(fijoX-.05*bus,dt)
    // ── Curvas del paso ──
    const R=andar.cuerpo(dt,{fase:ciclo,run:corre,paso:Z,activo:mueve*(1-agua),vuelo:0,plan:0,vy:0,brinca:0,choque:0,rebote:0,libre:1,quieta:false,apoyo:0})
    ladea=mez(ladea,lim(turn*.29),k12)
    const empuje=lanza.va(lim(accel*.05,-.2,.16),dt),resp=sin(t*(1.62+.05*(i%7)+1.3*fatiga)+semilla),aire=.5+.5*fatiga
    fatiga=mez(fatiga,corre,1-exp(-dt*(corre>.5?.12:.07)))
    // ── El peso, en espera ──
    if(quieto&&!silla){if((cambioPeso-=dt)<0){cuenta++;lado=-lado;cambioPeso=(3.4+3.1*fract(sin(cuenta*12.9898)*43758.5))/(.6+.4*p.energia)}}else if(!quieto)cambioPeso=1.1
    const W=peso.va(lado*(1-.12*sin(cuenta*3.3)),dt),e=(1-mueve)*(1-agua)*(silla?0:1),cu=e*p.cuelga*(c.pies[0].w+c.pies[1].w>.05?1-max(c.pies[0].w,c.pies[1].w)*.8:1)*(1-.8*min(1,c.talones+c.trota+c.salto*12)),n1=soplo(t,semilla),n2=soplo(t*.8,semilla+5)
    trote=c.trota>.01?fract(trote+dt*1.36):.12
    const tr=c.trota,bt=tr*(.5-.5*cos(trote*2*TAU))
    // ── Los pies ──
    let pisada=0
    const recoloca=e>.5&&limbs[0].k<0&&limbs[1].k<0;let peor=null,falta=0
    for(const f of limbs){
      const {s}=f
      if(seguido&&listo){const a=cos(dyaw),b=sin(dyaw),x=f.x*a-f.z*b-dx,z=f.x*b+f.z*a-dz;f.wx=x;f.wz=z;f.wa=vuelta(f.a-dyaw);if(f.k>=0){const ox=f.ox*a-f.oz*b-dx;f.oz=f.ox*b+f.oz*a-dz;f.ox=ox;f.oa=vuelta(f.oa-dyaw)}}else{f.wx=f.x;f.wz=f.z;f.wa=f.a;if(!seguido){f.wx=s*.098;f.wz=0;f.wa=s*p.puntas;f.dx=f.dz=f.da=0}}
      if(anda){
        const u=fract(fase+(s>0?.5:0));trayectoria(Z,u,corre,f.tr)
        const X=s*(.098+p.ancho-(.032+.013*corre)*mueve)*m.ancho,Zi=f.tr.z*kz*(.35+.65*mueve),ai=s*p.puntas*(1-.5*corre)
        if(f.nuevo){f.x=f.wx;f.z=f.wz;f.a=f.wa;huella(f,X,Zi,ai);f.nuevo=false}
        const amp=.42+.58*rampa(.15,1.2,v)
        if(u<dura){
          if(!f.planta){f.planta=true;f.dx=f.dz=f.da=0;f.x=X;f.z=Zi;f.a=ai;if(mueve>.3)pisada=s}
          else{f.x=f.wx;f.z=f.wz;f.a=f.wa;const q=u/dura,suelta=q>.8?(q-.8)/.2:0;f.dx=lim(f.x-X,-.10,.10)*(1-.35*suelta);f.dz=lim(f.z-Zi,-.075,.075)*(1-.5*suelta);f.da=lim(vuelta(f.a-ai),-.5,.5)}
          f.x=X+f.dx;f.z=Zi+f.dz;f.a=ai+f.da
        }else{f.planta=false;const q=(u-dura)/(1-dura),w=1-suave(q*1.12);f.x=X+f.dx*w+s*.014*sin(PI*q);f.z=Zi+f.dz*w;f.a=ai+f.da*w;f.oh*=exp(-dt*16)}
        f.h=f.tr.h*amp*p.alza*(.5+.5*mueve)+(f.planta?0:f.oh);f.giro=f.tr.giro*amp*mez(p.alza,1,.6)*mueve
        // A saltitos: cada apoyo termina en un bote sobre la misma pierna.
        if(brinco>.01){const q=u/dura,b=q>.40&&q<1.08?sin(PI*(q-.40)/.68)**2:0;f.h+=brinco*(.055*b+(u>=dura?.050*sin(PI*(u-dura)/(1-dura)):0));f.giro+=brinco*.50*b;f.bote=b}else f.bote=0
      }else if(!nada){
        const suelto=max(0,-s*W)*cu,cargado=max(0,s*W)*cu,taco=p.libre==='talon'
        const X=s*(.098+p.ancho+.016*suelto-.014*cargado)*m.ancho,Zi=(taco?.012:.052)*suelto-.010*cargado+.012*s*(1-cu),ai=s*(p.puntas+.20*suelto)
        if(f.k<0){
          f.x=f.wx;f.z=f.wz;f.a=f.wa;f.planta=true
          const d=hypot(f.x-X,f.z-Zi),da=abs(vuelta(f.a-ai)),q=d/.052+da/.34;f.X=X;f.Z=Zi;f.A=ai
          if(!listo||d>.42){f.x=X;f.z=Zi;f.a=ai}else if(q>1&&q>falta){falta=q;peor=f}
          f.h*=exp(-dt*22);f.oh=0
        }else{
          f.k+=dt/f.T;const q=lim(f.k,0,1),w=suave(q);f.x=mez(f.ox,X,w);f.z=mez(f.oz,Zi,w);f.a=f.oa+vuelta(ai-f.oa)*w;const L0=hypot(X-f.ox,Zi-f.oz)
          f.h=f.oh*(1-w)+(.026+.12*min(.28,L0))*p.alza*sin(PI*q);f.giro=.42*sin(PI*min(1,q*1.35))*(1-q)-.10*sin(PI*q)*q
          if(f.k>=1){f.k=-1;f.planta=true;f.h=0;f.oh=0}
        }
        const gt=taco?.32*suelto*rampa(.35,.9,suelto):0;f.giro=f.k<0?mez(f.giro,gt,1-exp(-dt*9)):f.giro
      }
      f.bajo=0
    }
    if(recoloca&&peor){const f=peor;f.k=0;f.ox=f.x;f.oz=f.z;f.oa=f.a;f.oh=0;f.T=lim(.25+.42*hypot(f.X-f.x,f.Z-f.z)+.10*abs(vuelta(f.A-f.a)),.24,.44)/(.7+.3*p.energia)}
    state.pisada=pisada;state.fase=ciclo;state.gestoActual=actua.nombre
    const enPaso=limbs[0].k>=0?-1:limbs[1].k>=0?1:0,traslada=carga.va(anda?0:-enPaso*.026,dt)
    // ── Pelvis ──
    const amplio=(.012+.014*Z.paso)*(1-corre)+.031*corre,caderaA=mez(1,p.cadera,1-.6*corre)
    let Y=mez(.5245-(mayor?.010:0)-(nino?.002:0)+.0018*resp-.0035*abs(W)*cu,R.baja-(p.rebote-1)*amplio*R.hondo,mueve)-.010*bt*1.6+.020*tr*(.5+.5*cos(trote*2*TAU))
    Y+=brinco*(.055*(max(limbs[0].bote||0,limbs[1].bote||0))-.012)
    Y=H+(Y-H)*kL-baja.va(c.baja,dt)*kL-abs(traslada)*.32-.020*abs(empuje)+c.salto+.046*min(1,c.talones)
    const cad=.044*W*cu
    hip.position.set(R.lado*caderaA+cad+traslada+c.lado+.004*n1*e,Y,c.fondo-.020*empuje*4*mueve+.004*n2*e)
    hip.rotation.set(R.px+.024*cu,R.py*mez(1,p.cadera,.6)-.075*W*cu+.05*hy*e+c.cadera,R.pz*caderaA+.120*W*cu-traslada*.8,'YXZ')
    // ── Pecho ──
    const mira=torso.va(hy,dt),hab=.02*habla*soplo(t*2.3,semilla)
    let tx=R.tx+p.inclina*(.55+.45*mueve)+empuje+.010*resp*aire-.034*cu+.02+c.tx+hab+.05*tr,ty=R.ty*p.torso-hip.rotation.y*0+.110*W*cu+.22*mira+.10*ladea+c.ty+.03*n2*e,tz=R.tz*mez(1,p.torso,.5)-.186*W*cu+traslada*1.1-.085*ladea+c.tz+.012*n1*e
    body.rotation.set(tx,ty,tz,'YXZ');body.position.y=R.sube*p.rebote+.0022*resp*aire
    body.scale.y=1+.007*resp*aire+.010*(voz?.respirar||0)
    // ── Agua ──
    agua=!listo||nada!==mojado?+nada:mez(agua,+nada,k12);mojado=nada
    // ── Cabeza: se mantiene mientras el cuerpo se mueve debajo ──
    const desHy=lim(hy,-1.25,1.25)+c.hy,desHx=hp+c.hx+R.hx*p.cabeza+.02*n1,desHz=cabZ.va(p.ladea*e+c.hz-.05*ladea-.10*(hy-mira),dt)+R.hz*.35*p.cabeza+.022*n2*e+(voz?.escucha||0)*0
    const resto=.20*p.cabeza;qT.copy(hip.quaternion).multiply(body.quaternion);giro(qD,desHx+resto*(tx-p.inclina),desHy+resto*ty,desHz+resto*tz)
    qR.copy(qT).invert().multiply(qD);neck.quaternion.copy(q0).slerp(qR,.46);head.quaternion.copy(neck.quaternion).invert().multiply(qR);neck.position.y=m.cuello+.25*c.sube
    // ── Piernas ──
    let techo=Infinity
    for(const f of limbs){
      const {s}=f,o=c.pies[s<0?0:1],w=o.w*e
      let x=f.x,z=f.z,h=f.h+c.salto,pitch=f.giro+.46*min(1.2,c.talones)*(1-mueve)+(c.salto>.004?.45*min(1,c.salto/.05):0),a=f.a,dedo=0
      if(tr>.01){const l=max(0,sin(TAU*(trote+(s>0?.5:0))));h+=tr*.105*l;z-=tr*.055*l;pitch+=tr*.95*l;f.tr2=l}
      if(w>.001){x=mez(x,s*.098*m.ancho+s*o.x,w);z=mez(z,o.z,w);h=mez(h,o.y*kL,w);pitch=mez(pitch,o.punta,w);a=mez(a,s*(p.puntas+o.gira),w);dedo=o.dedos*w}
      const cs=cos(pitch),sn=sin(pitch),rueda=sn>0?.098*sn+.072*(1-cs):H*sn-.086*(1-cs),alto=sn>0?.0245+.098*cs+.072*sn:H*cs-.086*sn
      f.tx=x+sin(a)*rueda;f.tz=z+cos(a)*rueda;f.ty=h+alto;f.ta=a;f.tp=pitch
      const suelo=f.planta||f.k>=0||h<.004;f.punta=(suelo&&h<.02?lim(pitch,0,.95):f.punta*exp(-dt*24))+dedo
      // La cadera cede antes de que la pierna se quede corta.
      v1.set(s*.092,0,0).applyQuaternion(hip.quaternion);const lx=f.tx-hip.position.x-v1.x,lz=f.tz-hip.position.z-v1.z,al=(A+B)*kL*(.992-.012*mueve*(1-corre)),r=al*al-lx*lx-lz*lz
      techo=min(techo,f.ty+sqrt(max(.03,r))-v1.y)
    }
    if(hip.position.y>techo)hip.position.y=techo
    invH.copy(hip.quaternion).invert()
    if(silla)sentar(t,dt,state,n1,resp)
    if(state.postura)posar(t,dt,state,resp)
    else if(!silla&&agua<.5)for(const f of limbs){
      v1.set(f.tx,f.ty,f.tz).sub(hip.position).applyQuaternion(invH)
      v2.set(sin(f.ta)*.55+f.s*(.10+.12*p.ancho*8),.10,1).applyQuaternion(invH)
      alcanzar(qa,qb,f.leg.position,v1,v2,A*kL,B*kL,-1);f.leg.quaternion.copy(qa);f.knee.quaternion.copy(qb)
      giro(qD,f.tp,f.ta,0);f.foot.quaternion.copy(hip.quaternion).multiply(qa).multiply(qb).invert().multiply(qD)
    }
    // ── Brazos: el balanceo y, encima, las manos que van a algún sitio ──
    const paso1=rampa(.1,1.2,v),AMP=(.36+.64*paso1)*p.brazos
    for(const f of limbs){
      const {s,arm,elbow,hand}=f,o=s<0?0:1,u=fract(fase+(s>0?.5:0)),M=c.manos[o],q=max(0,-s*W)*cu
      arm.position.set(s*m.hombroX,m.hombroY+p.hombros+R.hombro*p.rebote+.0035*resp*aire+c.sube+(s<0?c.subeD:c.subeI),0)
      const b=andar.brazoPaso(s,u,corre,Z,AMP)
      let ax=.045+b.x+.018*resp-(.03+.13*q)*e-1.1*empuje*(.4+.6*mueve)+.02*s*n1,ay=b.y,az=s*(.115+p.abre+.030*q+.05*abs(ladea)+.02*n2)+b.z+.05*ladea,ex=-.205-p.codo-(.09+.20*q)*e+b.codo,ez=-s*(.061+.06*q)+b.dentro,wx=.048+b.muneca+.05*e,wz=s*.061
      if(brinco>.01){ax+=brinco*.45*b.x;az+=s*brinco*.12;ex-=brinco*.18}
      if(tr>.01){const l=sin(TAU*(trote+(s>0?0:.5)));ax=mez(ax,.18+.62*l,tr);ex=mez(ex,-1.42+.24*l,tr);az=mez(az,s*.16,tr);ez=mez(ez,-s*.12,tr)}
      if(cocina==='caja'||cocina==='pizzeria'||cocina==='barra'){
        // Las manos descansan sobre el mostrador; la derecha acompaña la mercancía.
        const k=s===-1?state.pasar||0:bus;ax=-.41-.94*k+.02*n1;ex=-.45-.055*k;az=s*(.16+.093*k);ay=s*.115*k;ez=0;wx=.10
      }
      giro(arm.quaternion,ax,ay,az);giro(elbow.quaternion,ex,0,ez);giro(hand.quaternion,wx,0,wz)
      const w=suave(M.w)
      if(w>.0005&&agua<.5){
        if(M.k)M.P.addScaledVector(v3.set(s,0,.6),M.k*sin(PI*w))
        // Brazo corto para tanta cabeza: si no llega, cede como la goma.
        const cede=1+(M.estira?w*min(M.estira,max(0,arm.position.distanceTo(M.P)/L-.985)):0);if(cede!==f.cede)estirar(f,cede)
        alcanzar(qa,qb,arm.position,M.P,M.polo,La*cede,Lb*cede,1);palma(qh,s,M.F,M.N);qh.premultiply(qR.copy(qa).multiply(qb).invert());muneca(qh)
        // El hombro llega antes que el codo y el codo antes que la muñeca.
        arm.quaternion.slerp(qa,suave(w*1.10));elbow.quaternion.slerp(qb,suave(w*1.03));hand.quaternion.slerp(qh,suave(w*w))
      }
      else if(f.cede!==1)estirar(f,1)
      const juega=state.pala
      if(juega){
        const {carga:k,gesto:z,rev}=juega,d=rev?-1:1
        if(s<0){giro(arm.quaternion,-.82-.08*k-.42*z,d*(-.62*k+.72*z)-(rev?.5*(1-z):0),-((rev?.02:.34)+(rev?.05:.5)*k),'YZX');giro(elbow.quaternion,-1.02+.25*k+.3*z,0,0,'ZXY');hand.quaternion.identity()}
        else{giro(arm.quaternion,-.62,-.035,.42+.2*k,'YZX');giro(elbow.quaternion,-1.05,0,0,'ZXY')}
      }
      const flota=.05*soplo(t*1.3,semilla+s*3)
      sueltas[o]=state.agarre?.[o]!=null?0:listo?min(1,sueltas[o]+dt*4):1;agarres[o]=state.agarre?.[o]??(juega&&s<0?1:mez(.02+flota+.10*mueve*(1-p.energia*.3)+.45*corre+.5*tr,M.agarre,w));abiertas[o]=M.abre*w;dedos.indice[o]=M.indice*w;dedos.pulgar[o]=M.pulgar*w
    }
    if(agua>=.5&&!state.postura)nadar(t,dt,state,v,resp)
    if(postura||cambio<1)fundir(dt)
    // ── El pelo va detrás ──
    const cimaV=dt>0?(hip.position.y-hipA)/dt:0,latN=dt>0?(hip.position.x+.6*(sin(hip.rotation.z)+sin(body.rotation.z))*-1-latA)/dt:0;hipA=hip.position.y;latA=hip.position.x-.6*(sin(hip.rotation.z)+sin(body.rotation.z))
    if(listo&&dt>.002){const gy2=lim(cimaV-velA,-1.2,1.2),gl=lim(latN-latV,-1.2,1.2),ga=lim(v-vA,-.6,.6);pelo[0].v+=-1.5*gy2*0+1.35*ga+.9*abs(gy2)*(gy2<0?-1:1)*-1;pelo[1].v+=1.7*gl-.55*turn*dt*6;pelo[2].v+=1.1*ga-1.2*gy2;pelo[3].v+=1.4*gl-.7*turn*dt*6}
    velA=cimaV;latV=latN;vA=v
    const cabP=desHx,caeX=lim(pelo[0].va(-.62*cabP,dt),-.7,.7),caeZ=lim(pelo[1].va(-.60*desHz,dt),-.6,.6),punX=lim(pelo[2].va(-.30*cabP,dt),-.8,.8),punZ=lim(pelo[3].va(-.25*desHz,dt),-.7,.7)
    cuerpo.H.melena1.rotation.set(caeX-.55*agua,.10*(hy-mira),caeZ);cuerpo.H.melena2.rotation.set(punX,0,punZ);cuerpo.H.pelo.rotation.set(.8*(punX+.30*cabP)+.03*resp,0,1.15*(punZ+.25*desHz))
    if(postura)caer(dt)
    // ── La cara: el mismo motor de gestos que Anahí. Quien no habla se refresca uno de cada tres cuadros ──
    debeCara+=dt;turnoCara++;if(saltoMirada)paloma=1
    if(cuerpo.cerca&&cuerpo.gesto&&(voz||saluda||turnoCara%3===0||!listo)){
      const real=hy+c.hy
      Object.assign(cara,{t:t+semilla,reloj:tiempo,voz,saludo:saluda*.62,nado:agua*.5,quieta:1-agua,bosteza:c.bosteza,orienta:lim((gy-real)/.40),cabeceo:.35*gp,adelanto:gp-hp,mirando:atento>.2||mw>.3||abs(gy)>.05,
        ceja:c.ceja+(voz?.reaccion||0)*.6,arquea:c.arquea,sesga:c.sesga,tuerce:c.tuerce,reconoce:saluda>.3||state.contento>.3,comparte:lim(c.contenta*.62+.3*(voz?.escucha||0)+(state.contento||0),0,1.3),correr:.5*corre+.35*fatiga*(1-corre),rie:c.risa,cierra:c.cierra,tararea:c.tararea*(.55+.45*sin(t*3.1)),aprieta:c.aprieta,hincha:c.hincha,saca:c.saca,parpadea:paloma})
      cuerpo.gesto.update(min(.1,debeCara),cara);debeCara=0;paloma=0
    }
    mesh.rotation.y=c.vuelta
    if(state.antes)state.antes()
    asienta(listo?1-exp(-dt*14):1);cuerpo.opacidad();listo=true
  }
  function estirar(f,k){f.cede=k;f.elbow.position.y=-La*k;f.hand.position.y=-Lb*k;const n=f.s<0?'D':'I';cuerpo.H['codo'+n].position.y=-La*k;cuerpo.H['giroA'+n].position.y=-Lb*k}
  // Reparte las articulaciones entre sus ayudas. Quien cambie un brazo después de update, que la llame.
  function asienta(k=0){cuerpo.repartir(agarres,abiertas,k,dedos,sueltas)}
  // ── Sentarse: los pies buscan el suelo; si no llegan, cuelgan ──
  // `sentado` va de 0 (de pie) a 1: la cadera busca la silla y el pecho hace contrapeso.
  function sentar(t,dt,state,n1,resp){
    const s0=state.sentado??1,k=suave(s0),alto=state.silla/tall+.078,W=.5+.5*soplo(t*.7,semilla),baja=sin(PI*lim(s0,0,1))
    hip.position.set(mez(hip.position.x,.006*n1,k),mez(hip.position.y,alto,k),mez(hip.position.z,.006,k)-.045*baja);hip.rotation.set(mez(hip.rotation.x,-.06,k)+.20*baja,mez(hip.rotation.y,0,k),mez(hip.rotation.z,.02*n1,k));invH.copy(hip.quaternion).invert()
    body.rotation.x+=(.125+.012*resp)*k+.42*baja
    for(const f of limbs){
      const {s,leg,knee,foot}=f,cruzado=state.cruza&&s===(id%2?1:-1)
      v1.set(s*.105*m.ancho,H+(state.suelo||0),(.245+.05*(s>0?W:1-W))*k).sub(hip.position).applyQuaternion(invH);const largo=v1.distanceTo(leg.position),llega=largo<(A+B)*kL
      if(k>.98&&!llega||cocina==='conduce'){
        const vaiven=nino?.24*sin(3.0*t+semilla+s*1.25):.03*n1;giro(leg.quaternion,-1.49,s*.10,s*.05);giro(knee.quaternion,1.42+vaiven,0,0);giro(foot.quaternion,.16-vaiven*.5,0,0)
      }else{
        v2.set(s*.16,.9,1).applyQuaternion(invH);alcanzar(qa,qb,leg.position,v1,v2,A*kL,B*kL,-1);leg.quaternion.copy(qa);knee.quaternion.copy(qb);giro(qD,0,s*p.puntas,0);foot.quaternion.copy(hip.quaternion).multiply(qa).multiply(qb).invert().multiply(qD)
      }
      f.punta=0
      // Sin nada entre manos, reposan en el regazo o al volante.
      const M=c.manos[s<0?0:1]
      if(M.w<.98&&!state.manosFuera){const w=(1-M.w)*k;if(cocina==='conduce')c.libre(s,w,[-.10,-.18+.02*sin(t*3+s),.88],[-.55,.62,.45],[-.6,-.2,-.6],[.7,-1,0],{agarre:.9});else c.frente(s,w,.095,.030,.115,[-.30,-.25,.90],[-.1,-1,0],[.9,-.5,-.3],{agarre:.25})}
    }
  }
  // ── Posturas enteras: tumbarse, sentarse en la arena, pedalear (vivo/gente/posturas.js) ──
  // Medidas del patrón, desde el suelo bajo la raíz: la pierna mide .528·kL y el brazo, L.
  const J={c,m,kL,L,tall,semilla,nino,mayor,grueso:medidas.grueso||1,muslo:A*kL,pierna:B*kL,tobillo:H,hip,body,head,limbs,t:0,dt:0,resp:0,miraY:0,miraP:0,e:null,lado:1,
    cadera(x,y,z,rx=0,ry=0,rz=0){hip.position.set(x,y,z);hip.rotation.set(rx,ry,rz,'YXZ');invH.copy(hip.quaternion).invert()},
    pecho(rx,ry=0,rz=0){body.rotation.set(rx,ry,rz,'YXZ');body.position.y=0},
    // La cabeza respecto al pecho. Con `w` mira de verdad hacia donde le toca, hasta donde da el cuello.
    nuca(rx,ry=0,rz=0,w=0,tope=1.1){giro(qR,rx,ry,rz)
      if(w>.001){qT.copy(hip.quaternion).multiply(body.quaternion).invert();giro(qD,J.miraP,J.miraY,0);qD.premultiply(qT);if(qD.w<0)qD.set(-qD.x,-qD.y,-qD.z,-qD.w);const a=2*Math.acos(min(1,qD.w));if(a>tope)qD.slerp(q0,1-tope/a);qR.slerp(qD,w)}
      neck.quaternion.copy(q0).slerp(qR,.42);head.quaternion.copy(neck.quaternion).invert().multiply(qR);neck.position.y=m.cuello+.25*c.sube},
    // El tobillo en su sitio, con la rodilla hacia `polo` (x crece hacia fuera) y el pie como se pida.
    pie(s,x,y,z,polo=[.1,1,.3],cabeceo=0,gira=0,ladea=0,dedos=0){const f=limbs[s<0?0:1];v1.set(s*x,y,z).sub(hip.position).applyQuaternion(invH);v2.set(s*polo[0],polo[1],polo[2]).applyQuaternion(invH)
      alcanzar(qa,qb,f.leg.position,v1,v2,A*kL,B*kL,-1);f.leg.quaternion.copy(qa);f.knee.quaternion.copy(qb);giro(qD,cabeceo,s*gira,s*ladea);f.foot.quaternion.copy(hip.quaternion).multiply(qa).multiply(qb).invert().multiply(qD);f.punta=dedos},
    // Lo mismo por ángulos: muslo, rodilla y tobillo.
    zanca(s,rx,ry,rz,rodilla,tx=0,ty=0,tz=0,dedos=0){const f=limbs[s<0?0:1];giro(f.leg.quaternion,rx,s*ry,s*rz);giro(f.knee.quaternion,rodilla,0,0);giro(f.foot.quaternion,tx,s*ty,s*tz);f.punta=dedos},
    // Una mano en un punto del suelo o del aire, en medidas del patrón; x crece hacia fuera. Boca abajo los lados se cambian: `lado` -1.
    mano(s,w,x,y,z,dedos,palma,polo,o){const e=s*J.lado;po[0]=e*x*tall;po[1]=y*tall;po[2]=z*tall;pf[0]=e*dedos[0];pf[1]=dedos[1];pf[2]=dedos[2];pn[0]=e*palma[0];pn[1]=palma[1];pn[2]=palma[2];pp[0]=J.lado*polo[0];pp[1]=polo[1];pp[2]=polo[2];c.enRaiz(s,w,po,pf,pn,pp,o)},
    sueltaManos(){for(const o of c.manos)o.w=0},cede(s,w){c.manos[s<0?0:1].w*=1-w},ruido:(k,v=1)=>soplo(J.t*v,semilla+k)}
  let postura=null,cambio=1,tarda=1,bote=0;const nudos=[hip,body,neck,head,...limbs.flatMap(f=>[f.leg,f.knee,f.foot,f.arm,f.elbow,f.hand])],foto=nudos.map(()=>new T.Quaternion()),fotoP=new T.Vector3(),caida=new T.Vector3(),colgante=[0,0]
  function posar(t,dt,state,resp){
    J.t=t;J.dt=dt;J.resp=resp;J.miraY=state.lookYaw||0;J.miraP=state.lookPitch||0;J.e=state;J.lado=1;J.estrena=!postura
    state.postura.hace(J,state.postura)
  }
  // De una postura a otra se pasa fundiendo todas las articulaciones; `bote` despega el cuerpo a medio camino. `state.funde`
  // (segundos) funde también lo que no es una postura: sentarse, coger la escoba… y `state.desde`, la cadera de la que se viene.
  function fundir(dt){
    if(cambio<1){cambio=min(1,cambio+dt/tarda);const k=suave(cambio);for(let i=0;i<nudos.length;i++)nudos[i].quaternion.copy(qa.copy(foto[i]).slerp(nudos[i].quaternion,k));hip.position.lerpVectors(fotoP,v1.copy(hip.position),k);hip.position.y+=bote*sin(PI*k)}
  }
  function cambia(state){const q=state.postura||null,n=q?.clave,f=state.funde;if(n===postura?.clave&&!f)return;if(listo&&detalle>-1){for(let i=0;i<nudos.length;i++)foto[i].copy(nudos[i].quaternion);fotoP.copy(hip.position);if(state.desde){hip.parent.updateWorldMatrix(true,false);hip.parent.worldToLocal(fotoP.copy(state.desde))}cambio=q?.ya&&!f?1:0;tarda=max(1e-3,f||(q?.tarda??state.tardaPostura??.9));bote=q?.bote??0}state.funde=0;state.desde=null;postura=q&&{clave:n}}
  // Tumbado, el pelo cae hacia el suelo de verdad y no hacia los pies.
  function caer(dt){
    qT.copy(hip.quaternion).multiply(body.quaternion).multiply(neck.quaternion).multiply(head.quaternion);caida.set(0,-1,0).applyQuaternion(qT.invert());const k=1-exp(-dt*7)
    const x=lim(atan2(-caida.z,max(.35,-caida.y)),-1.1,1.1),z=lim(atan2(caida.x,max(.35,-caida.y)),-.9,.9);colgante[0]=mez(colgante[0],x,k);colgante[1]=mez(colgante[1],z,k)
    cuerpo.H.melena1.rotation.set(.5*colgante[0],0,.5*colgante[1]);cuerpo.H.melena2.rotation.set(.35*colgante[0],0,.35*colgante[1]);cuerpo.H.pelo.rotation.set(.45*colgante[0],0,.6*colgante[1])
  }
  // ── Braza: abrir, recoger bajo el pecho y deslizar ──
  function nadar(t,dt,state,v,resp){
    const q=fract(t*(.41+.02*(i%4))+i*.37),sf=q*TAU,abre=rampa(0,.20,q)*(1-rampa(.24,.42,q)),recoge=rampa(.24,.42,q)*(1-rampa(.46,.68,q)),aireo=rampa(.16,.38,q)*(1-rampa(.48,.70,q)),dobla=rampa(.36,.56,q)*(1-rampa(.58,.70,q)),patada=rampa(.58,.68,q)*(1-rampa(.70,.84,q))
    const inclina=1.10-.17*aireo+.05*v,hx=lim(miraX,-.3,.3),cabeza=.10-.10*aireo+.19*hx
    // Se controla la altura de la cara: el agua queda siempre por debajo de la barbilla.
    const y=(.5+(nino?.261:.284)+.020*aireo-.012*recoge)/tall-m.cuello*cos(inclina)-(m.cabezaY-m.cuello)*cos(cabeza)
    hip.position.set(0,y,-.207+.02*patada);hip.rotation.set(0,0,0);body.position.y=0;body.rotation.set(inclina,.05*sin(sf)+.12*miraY,.05*cos(sf));body.scale.y=1
    giro(neck.quaternion,cabeza-inclina,.12*miraY,0);giro(head.quaternion,0,.72*miraY,.04*sin(sf))
    for(const f of limbs){
      const {s,arm,elbow,hand,leg,knee,foot}=f
      giro(leg.quaternion,1.22-.62*dobla+.06*sin(sf*2+s),0,s*(.06+.42*dobla+.16*patada),'ZXY');giro(knee.quaternion,.12+1.35*dobla+.10*(1-dobla)*abs(sin(sf)),0,0);giro(foot.quaternion,mez(.85,-.10,dobla),s*.5*dobla,0,'XZY');f.punta=0
      giro(arm.quaternion,-2.72+.70*abre+1.35*recoge,s*(.10+.75*recoge),s*(-.06+1.12*abre+.18*recoge),'YZX');giro(elbow.quaternion,-.10-.35*abre-1.75*recoge,0,s*-.45*recoge,'ZXY');giro(hand.quaternion,-.20*abre,s*(.2-.5*abre),0)
      arm.position.set(s*m.hombroX,m.hombroY+.02*(1-recoge),0);agarres[s<0?0:1]=.05;abiertas[s<0?0:1]=0;dedos.indice[s<0?0:1]=0
    }
  }
  update(0,0);listo=false
  return {root,update,asienta,tipo:p.tipo,porte:p,cuerpo,director,manos:limbs.map(l=>l.hand),cabeza:head,cadera:hip,altura:tall*(m.cadera+m.cabezaY-.01),get estado(){return {anda,fase,corre,peso:peso.x,quieto:!anda}}}
}
