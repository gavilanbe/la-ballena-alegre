import * as T from 'three';

// Veraneantes. Aquí se mueven; el cuerpo, la cara y la ropa vienen de persona.js y vecinos.js.
import {vestirPersona,proporciones,LARGO} from './persona.js'
import {VECINOS,PERSONAL,escala} from './vecinos.js'
// Three actualiza también los hijos de los grupos invisibles. Los huesos de
// un campista distante se actualizan de nuevo al entrar en el radio visible.
class Veraneante extends T.Group{
  updateMatrixWorld(force){
    if(this.visible)super.updateMatrixWorld(force);
  }
}
const {PI, sin, cos, abs, atan2, acos, min, max, sqrt, hypot, exp} = Math, TAU=2*PI;
const limit=(v,a=-1,b=1)=>max(a,min(v,b)), mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>(x=limit(x,0,1),x*x*(3-2*x));
const fract=x=>x-Math.floor(x);
const ramp=(a,b,t)=>ease((t-a)/(b-a));
// Medidas relativas al patrón de verano. Las longitudes alimentan también
// la zancada y la solución de rodillas, no se estira la figura terminada.
const perfiles={
  curioso:  {tronco:1.04,pierna:.97,brazo:1.03,hombro:.009,paso:.96,vuelo:1.03,apoyo:.11,balance:1.06,flex:.05,inclina:-.04},
  ligero:   {tronco:.96,pierna:1.09,brazo:1.06,hombro:.006,paso:1.105,vuelo:1.21,apoyo:.079,balance:1.19,flex:.35,inclina:.096},
  chanclas: {tronco:1.07,pierna:.93,brazo:1.08,hombro:-.018,paso:.86,vuelo:.44,apoyo:.185,balance:.67,flex:0,inclina:.026},
  cuidado:  {tronco:1.025,pierna:1.015,brazo:1,hombro:.012,paso:.91,vuelo:.71,apoyo:.13,balance:.52,flex:.14,inclina:.016},
  paseo:    {tronco:1,pierna:1,brazo:1,hombro:0,paso:1,vuelo:1,apoyo:.106,balance:1,flex:0,inclina:0}
};
const tipos=['ligero','curioso','paseo','cuidado','ligero','curioso','paseo','curioso',
 'chanclas','cuidado','ligero','chanclas','chanclas','ligero','curioso','paseo',
 'curioso','paseo','paseo','paseo','chanclas','chanclas','ligero','cuidado'];
const person=(id,puesto)=>{
  const i=((id%24)+24)%24,persona=puesto?PERSONAL[puesto===true?'servir':puesto]:VECINOS[i];
  const tipo=puesto?'paseo':tipos[i],m={...persona.medidas},perfil={...perfiles[tipo]};
  // El porte de cada cual se suma a sus medidas.
  m.pierna*=1+(perfil.pierna-1)*.5;m.tronco*=1+(perfil.tronco-1)*.5;m.brazo*=1+(perfil.brazo-1)*.5;
  Object.assign(perfil,{pierna:m.pierna,tronco:m.tronco,brazo:m.brazo});
  return {i,persona,medidas:m,tipo,perfil,child:!puesto&&[0,4,7,9,13,17,22].includes(i),senior:!puesto&&[15,16,21].includes(i),tall:escala({...persona,medidas:m})};
};
const A=LARGO.muslo,B=LARGO.pierna,H=LARGO.tobillo;
// El reposo se construye sin giros, con el frente hacia +Z.
function rig({medidas,perfil}){
  const m=proporciones(medidas),joint=(parent,x=0,y=0,z=0,name='')=>{
    const b=new T.Bone();b.name=name;b.position.set(x,y,z);b.rotation.order='YXZ';if(parent)parent.add(b);return b;
  };
  const hip=joint(null,0,m.cadera,0,'pelvis'),body=joint(hip,0,0,0,'tórax'),neck=joint(body,0,m.cuello,0,'cuello'),head=joint(neck,0,m.cabezaY-m.cuello,0,'cabeza');
  const limbs=[-1,1].map(s=>{
    const leg=joint(hip,.092*s,0,0,'muslo'),knee=joint(leg,0,-A*m.pierna,0,'rodilla'),foot=joint(knee,0,-B*m.pierna,0,'tobillo');
    const arm=joint(body,s*m.hombroX,m.hombroY+perfil.hombro*.5,(perfil.flex-.07)*.049,'hombro'),elbow=joint(arm,0,-LARGO.brazo*m.brazo,0,'codo'),hand=joint(elbow,0,-LARGO.antebrazo*m.brazo,0,'muñeca');
    return {s,leg,knee,foot,arm,elbow,hand,perfil,q:0,dx:0,dz:0,da:0,x:0,y:H,z:0,pitch:0,yaw:0,stance:false};
  });
  return {m,hip,body,neck,head,limbs};
}

// El pie avanza durante el balanceo. Desde el talón hasta la punta el punto
// de contacto permanece en su sitio aunque el veraneante gire en la curva.
const STANCE=.548;
function paso(f,phase,stride,walk,dance,dx,dz,dyaw,keep,release){
  const u=fract(phase+(f.s>0?.5:0));
  const stance=u<STANCE, k=limit((u-STANCE)/(1-STANCE),0,1);
  const lift=sin(k*PI), shift=1-ease(k);
  const targetZ=stride*(STANCE*.5-u+ease(k))*walk;
  const targetX=f.s*(.114+.021*lift*(walk+dance));
  let x=targetX,z=targetZ,yaw=f.perfil.apoyo*f.s;
  const previousX=f.ax,previousZ=f.az;
  if(keep){
    if(!f.stance&&stance)f.dx=f.dz=f.da=0;
    if(f.stance){
      // De las coordenadas del cuerpo en el fotograma anterior al actual.
      const a=cos(dyaw),b=sin(dyaw);
      const oldX=f.ax*a-f.az*b-dx,oldZ=f.ax*b+f.az*a-dz;
      f.dx=limit(oldX-targetX,-.083,.083);
      const tolerance=.185-.07*walk;
      f.dz=limit(oldZ-targetZ,-tolerance,tolerance);
      f.da=limit(f.ay-dyaw-yaw,-.321,.321);
    }
    const w=stance?1:shift;
    x+=w*f.dx;z+=w*f.dz;yaw+=w*f.da;
  }else{
    // Al detenerse, descargar el pie que estaba soportando el peso en varios fotogramas.
    if(!f.stance&&stance)f.dx=f.dz=f.da=0;
    f.dx*=release;f.dz*=release;f.da*=release;
    const w=stance?1:shift;
    x+=w*f.dx;z+=w*f.dz;yaw+=w*f.da;
  }
  f.ax=x;f.az=z;f.ay=yaw;f.stance=stance;
  const toe=.359*ramp(.453,.629,u)*(1-ramp(.66,.881,u));
  const heel=-.164*(1-ramp(0,.134,u)+ramp(.827,.971,u));
  const pitch=(toe+heel)*walk*min(1.09,f.perfil.vuelo);
  const pivot=pitch>=0?.118:-.066;
  f.punta=max(0,pitch)*.62;
  const rocker=H*sin(pitch)+pivot*(1-cos(pitch));
  f.x=x+sin(yaw)*rocker;
  f.z=z+cos(yaw)*rocker;
  f.y=H*cos(pitch)+pivot*sin(pitch)+lift*lift*(.083*f.perfil.vuelo*walk+.057*dance);
  if(!keep&&release>0&&previousX!==undefined){
    const unload=hypot(previousX-x,previousZ-z);
    f.y+=min(.024,unload*1.374);
  }
  f.yaw=yaw;f.pitch=pitch;f.q=u;
}

// Solución analítica en el plano cadera, rodilla y tobillo.
const xAxis=new T.Vector3(1,0,0),rollFoot=new T.Quaternion();
function piernas(f,hip,water,t,phase,flight){
  const {leg,knee,foot,s}=f;
  const dx=f.x-hip.position.x-leg.position.x,dy=hip.position.y-f.y,dz=f.z-hip.position.z;
  const d=limit(hypot(dx,dy,dz)/f.perfil.pierna,abs(A-B)+.001,A+B-.0001);
  const upper=-atan2(dz,hypot(dx,dy))-acos(limit((A*A+d*d-B*B)/(2*A*d)));
  const lower=acos(limit((d*d-A*A-B*B)/(2*A*B)));
  const side=atan2(dx,dy);
  const stroke=sin(t*6.811+phase)*s;
  leg.rotation.set(mix(upper+flight*(s*.301-.165),1.19+stroke*.204,water),
    water*s*.142,mix(side,s*.102,water),'ZXY');
  knee.rotation.x=mix(lower+.319*flight,.373+.287*stroke,water);
  // El tobillo compensa la flexión de muslo y rodilla.
  if(water)foot.rotation.set(.816-.174*stroke,s*.062,0,'XZY');
  else{
    foot.rotation.set(-upper-lower+.13*flight,f.yaw,-side,'XZY');
    foot.quaternion.multiply(rollFoot.setFromAxisAngle(xAxis,f.pitch));
  }
}

// Los labios y los gestos siguen las notas de la intervención actual.
export function crearExtra(i=0,cocina=false){
  const look=person(i,cocina),{child,tall,senior,perfil,tipo}=look,g=rig(look),{hip,body,neck,head,limbs}=g;
  const root=new Veraneante();
  root.name='Veraneante '+(i+1);
  const cuerpo=vestirPersona(root,g,look.persona,look.medidas),mesh=cuerpo.malla;
  mesh.add(hip);mesh.scale.setScalar(tall);
  const cara={reloj:0,t:0,bote:0,saludo:0,salto:0,ducha:0,tiro:0,muelle:0,tobogan:0,choque:0,subida:0,bajada:0,correr:0,baile:0,vuelo:0,nado:0,paso:0,
    accion:'idle',trepa:0,equilibrio:0,quieta:1,foto:0,bebe:0,come:0,gira:0,orienta:0,cabeceo:0,pose:'',mirando:false,contenta:.25+.5*((i*.618)%1)};
  const agarres=[0,0],abiertas=[0,0];let turnoCara=i%3,debeCara=0;
  const seed=i*2.39996+.35,side=i%3===0?1:-1;
  const stride=(.813+.019*(i%4))*perfil.paso;
  let phase=fract(i*.618),px=0,pz=0,py=0,motion=0,water=0,flight=0,dance=0;
  let nod=0,waving=0,speaking=0,seeking=0,stretching=0,yaw=0,pitch=0,lean=0,bank=0;
  let detalle=0;
  let lastAction='',clock=0,initialized=false,wet=false;
  function update(t,dt,state={}){
    const {speed=0,grounded=true,action='idle',lookYaw=0,lookPitch=0,turn=0,accel=0}=state;
    const swim=!!state.swim||action==='swim';
    dt=limit(dt,0,.2);
    const step=initialized?1-exp(-dt*12):1;
    const cerca=state.detalle??1;
    detalle=mix(detalle,cerca,initialized?1-exp(-dt*10):1);
    if(detalle<.012&&cerca===0)detalle=0;
    cuerpo.detalle(cuerpo.cerca?cerca>.16:cerca>.25);
    const cx=root.position.x,cz=root.position.z,cy=root.rotation.y;
    const ddx=cx-px,ddz=cz-pz,dy=cy-py;
    const dx=(ddx*cos(cy)-ddz*sin(cy))/tall;
    let dz=(ddz*cos(cy)+ddx*sin(cy))/tall;
    const moved=max(0,state.walked??speed*dt)/tall;
    if(abs(dx)+abs(dz)<1e-6&&moved>0)dz=moved;
    const dyaw=atan2(sin(dy),cos(dy));
    const continuous=initialized&&abs(dx)+abs(dz)<.38&&abs(dyaw)<.5&&dt>0;
    px=cx;pz=cz;py=cy;
    const v=limit(speed/1.49,0,1.36);
    const active=swim||!grounded?0:ramp(.016,.44,speed);
    motion=mix(motion,active,step);
    const shuffle=swim?0:(1-active)*ramp(.441,2.411,abs(turn));
    dance=mix(dance,shuffle,step);
    if(!swim&&grounded){
      const stepLength=stride*max(.226,motion);
      phase=fract(phase+min(.25,moved/stepLength+.617*dt*abs(turn)*shuffle));
    }
    const cycle=phase*TAU,sway=sin(cycle),swing=cos(cycle);
    water=!initialized||swim!==wet?+swim:mix(water,+swim,step);
    wet=swim;
    flight=mix(flight,grounded||swim?0:1,step);
    bank=mix(bank,limit(turn*.29),step);
    lean=mix(lean,limit(accel*.202),step);
    if(lastAction!==action)clock=0;else clock+=dt;
    lastAction=action;
    const time=state.actionTime??clock;
    const envelope=(key,d,a,b)=>action===key&&!swim?ramp(0,a,time)*(1-ramp(d-b,d,time)):0;
    const gesture=initialized?1-exp(-dt*22):1;
    waving=mix(waving,envelope('wave',2,.36,.442),gesture);
    const voz=state.voz;
    speaking=mix(speaking,voz?.habla?1:0,gesture);
    seeking=mix(seeking,envelope('look',3,.547,.603),gesture);
    stretching=mix(stretching,envelope('stretch',4,.883,.914),gesture);
    const bus=state.bus||0,vasos=state.vasos||0;
    const orientar=mix(lookYaw,state.hacia||0,bus)*(1-vasos);
    yaw=mix(yaw,limit(orientar,-1.48,1.48),step);
    pitch=mix(pitch,mix(limit(lookPitch,-.534,.488),.484,vasos)-.092*bus,step);
    const pausa=voz?.pausa||0;
    const breath=sin(t*(1.97+.052*(i%7))+seed);
    const bob=sin(t*1.121+seed),drift=sin(t*1.42+seed*.797);
    nod=mix(nod,voz?voz.asentir*6.8:0,step);
    const scan=sin(time*2.533-.7)*seeking,stretch=sin(time*1.965+.084)*stretching;
    const swimPhase=t*(2.897+.163*(i%4))+seed;
    const paddle=.5-.5*cos(swimPhase);
    const weight=motion+dance*.83;
    const idle=max(0,1-weight);
    const bend=perfil.inclina*(.26+.74*motion)+.058*motion+.061*lean+.018*breath+.098*(senior?1:0)+.03*speaking-.091*stretching;
    const swimBend=1.054+.115*sin(swimPhase-.756)+v*.066;
    const torsoPitch=mix(bend,swimBend,water);
    const torsoYaw=mix((.254+.156*bus)*yaw-.164*perfil.balance*motion*swing+.041*idle*drift+.104*side*waving+
      .106*scan+.07*nod,.164*yaw+.063*sin(swimPhase),water);
    const torsoRoll=mix(-.087*bank+.046*perfil.balance*weight*sway+.045*waving*side+.147*stretch+
      .021*idle*bob,.058*cos(swimPhase),water);
    const headPitch=limit(pitch+.213*(voz?.mano||0)+.037*drift+.053*nod-.107*seeking-.168*stretching+
      .012*motion*cos(2*cycle),-.57,.529);
    const headYaw=limit(yaw-torsoYaw+.499*scan+(.058-.037*speaking)*sin(t*.718+seed)+.018*speaking*drift,-1.113,1.113);
    const headRoll=.061*(voz?.escucha||0)*side+(.057-.026*speaking)*idle*drift-.033*speaking*side+.092*side*waving-.069*bank;
    const hipX=mix(-.031*sway*weight+.015*bob*idle-.017*stretch,0,water);
    const hipZ=mix(.016*motion-.005*lean,-.207,water);
    let hipY=.524+(perfil.pierna-1)*(A+B)+.0035*breath-.007*idle*abs(drift)-.013*perfil.vuelo*motion*cos(cycle*2)
      -.013*motion+.009*stretching-.016*abs(lean)+.006*speaking*nod;
    state.pisada=0
    for(const f of limbs){
      const plantado=f.stance
      paso(f,phase,stride,motion,dance,dx,dz,dyaw,
        continuous&&(active>.105||shuffle>.207||moved>.0013||abs(dyaw)>.006)&&!swim&&grounded,continuous?exp(-dt*9.5):0);
      if(plantado===false&&f.stance&&continuous&&active>.21&&!swim&&grounded)state.pisada=f.s
      const x=f.x-hipX-f.leg.position.x,z=f.z-hipZ;
      // Ajustar la pelvis antes de resolver las piernas evita estirar el muslo.
      const h=sqrt(max(.092,((A+B)*perfil.pierna-.001)**2-x*x-z*z));
      hipY=min(hipY,f.y+h);
    }
    // El origen del nadador se encuentra medio metro bajo la superficie.
    // Se controla la altura de la cara, incluso para los personajes bajos.
    const swimHead=.071+.068*sin(swimPhase+.483)+.193*headPitch;
    const swimY=(.5+(child?.261:.284)+.021*cos(swimPhase))/tall-g.m.cuello*cos(swimBend)-(g.m.cabezaY-g.m.cuello)*cos(swimHead);
    hip.position.set(hipX,mix(hipY,swimY,water),hipZ);
    body.rotation.set(torsoPitch,torsoYaw,torsoRoll);
    body.scale.y=1+.009*breath+.034*stretching+.019*(voz?.respirar||0);
    neck.rotation.set(mix(headPitch*.57-torsoPitch*.473,swimHead-torsoPitch,water),
      headYaw*(water?.084:.459),-.438*torsoRoll);
    head.rotation.set(mix(headPitch*.43-torsoPitch*.527,0,water),
      headYaw*(water?.79:.541),headRoll-.438*torsoRoll);
    cuerpo.H.pelo.rotation.set(.074*breath+.126*motion*sin(cycle*2-.38)+.104*lean,.1*bank,.067*bob+.146*motion*sway);
    cuerpo.H.melena1.rotation.set(-headPitch*.62+.03*breath+.075*motion*sin(cycle*2-.5)+.09*lean-.55*water,-.10*bank,-headRoll*.7+.085*motion*sway);
    cuerpo.H.melena2.rotation.set(-headPitch*.30+.02*bob+.10*motion*sin(cycle*2-1.1),0,.11*motion*sin(cycle-.5)+.02*drift);
    // El mismo motor de gestos que Anahí. Quien no habla se refresca uno de cada tres cuadros.
    debeCara+=dt;turnoCara++;
    if(cuerpo.cerca&&cuerpo.gesto&&(voz||turnoCara%3===0||!initialized)){
      cara.t=t+seed;cara.reloj=time;cara.voz=voz;cara.saludo=waving;cara.nado=water*.5;cara.quieta=1-water;cara.bosteza=stretching*.9;
      cara.orienta=limit(orientar-yaw+headYaw*.35);cara.cabeceo=headPitch*.6+.5*vasos;cara.mirando=speaking>.2||abs(orientar)>.05;
      cara.ceja=.5*waving+(voz?.reaccion||0)*.8-.3*seeking;cara.reconoce=waving>.3;cara.comparte=waving*.8+.3*(voz?.escucha||0);
      cuerpo.gesto.update(min(.1,debeCara),cara);debeCara=0;
    }
    for(const f of limbs){
      piernas(f,hip,water,t,seed,flight);
      const {s,arm,elbow,hand}=f;
      const wave=s===side?waving:0,look=s===side?seeking:0;
      const beat=sin(time*5.2+seed+2.611*s);
      const tell=speaking*(.454+.204*beat+.053*s*side+.108*nod-.133*pausa);
      const waveBeat=sin(time*10.164+seed*.25),waveReturn=sin(time*10.164-.619+seed*.25);
      let ax=-s*swing*motion*perfil.balance*(.361+v*.132)+.105+perfil.flex*.39+.029*drift+.093*lean;
      let az=.21+.022*breath+.068*weight+.066*abs(bank);
      let ay=-.035*s;
      let ex=-.214-perfil.flex*(.46+.96*motion)-.129*motion-.057*swing*motion*s,ez=.028;
      let wx=.045+.084*perfil.flex,wy=s*perfil.hombro*8,wz=.046*drift;
      if(tipo==='curioso'&&s===side){
        const piensa=.47*idle*(1-speaking);
        ex-=1.09*piensa;az+=.42*piensa;wy-=s*.66*piensa;
      }
      ax=mix(ax,-.683+.173*beat,tell);
      az=mix(az,.586+.199*beat,tell);
      ay=mix(ay,-.179*s,tell);
      ex=mix(ex,-.97+.296*beat,tell);ez=mix(ez,.224,tell);
      wx+=tell*.251*beat;wy+=tell*s*.583;
      ax=mix(ax,-.325,wave);az=mix(az,1.703+.081*waveBeat,wave);
      ay=mix(ay,-.134*s,wave);
      ex=mix(ex,-.188,wave);ez=mix(ez,1.038+.28*waveBeat,wave);
      wz+=wave*(.091+.303*waveReturn);wy+=wave*s*.624;
      ax=mix(ax,-1.292,look);az=mix(az,.866,look);
      ex=mix(ex,-1.394,look);ez=mix(ez,-.165,look);
      wx-=.383*look;wy+=s*.453*look;
      ax=mix(ax,-.14,stretching);az=mix(az,2.325+.093*stretch*s,stretching);
      ex=mix(ex,-.118,stretching);ez=mix(ez,.437,stretching);
      wx+=.176*stretching;wz+=.148*stretching;
      if(cocina==='caja'||cocina==='pizzeria'||cocina==='barra'){
        // La mano derecha acompaña la mercancía sobre el mostrador.
        const k=s===-1?state.pasar||0:bus
        ax=-.41-.94*k;ex=-.45-.055*k;az=.16+.093*k;ay=s*.115*k
      }
      // Brazada de pecho. Las manos se juntan delante, abren y vuelven al pecho.
      const recovery=.5-.5*cos(swimPhase-.728);
      ax=mix(ax,-2.734+1.261*paddle,water);
      ay=mix(ay,s*(.126+1.578*recovery),water);
      az=mix(az,-.091+.331*paddle,water);
      ex=mix(ex,-.123-1.383*recovery,water);
      ez=mix(ez,-.604*recovery,water);
      const juega=state.pala;
      if(juega){
        // La pala en la derecha; la otra mano equilibra.
        const {carga:k,gesto:q,rev}=juega,d=rev?-1:1;
        if(s<0){ax=-.82-.08*k-.42*q;ay=d*(-.62*k+.72*q)-(rev?.5*(1-q):0);az=(rev?.02:.34)+(rev?.05:.5)*k;ex=-1.02+.25*k+.3*q;ez=0;wx=0;wz=0}
        else{ax=-.62;az=.42+.2*k;ex=-1.05}
      }
      arm.rotation.set(ax,ay,s*az,'YZX');
      elbow.rotation.set(ex,0,s*ez,'ZXY');
      hand.rotation.set(wx-.404*water,wy,s*wz);
      const o=s<0?0:1;agarres[o]=state.agarre?.[o]??(juega&&s<0?1:0);abiertas[o]=max(.9*wave,.5*tell*(.5+.5*beat));
    }
    if(state.silla){
      // La altura del asiento se mide desde el origen del personaje.
      // El muslo va sobre la banqueta y ambas rodillas quedan bajo el tablero.
      hip.position.set(0,state.silla/tall+.078,.006);
      body.rotation.x+=.105+.022*breath;
      for(const {leg,knee,foot,arm,elbow,s} of limbs){
        const vaiven=child?.173*sin(3.21*t+seed+s*1.1):.019*drift;
        leg.rotation.set(-1.543,s*.08,s*.046);
        knee.rotation.set(1.524+vaiven,0,0);
        foot.rotation.set(.122-vaiven*.61,0,0);
        const mano=s===1?state.charla||0:0;
        arm.rotation.set(-.64-.256*mano,-s*.128,s*.156);
        elbow.rotation.set(-.913-.711*mano,0,0);
      }
    }
    cuerpo.repartir(agarres,abiertas,initialized?1-exp(-dt*14):1);cuerpo.opacidad();
    initialized=true;
  }
  update(0,0);
  initialized=false;
  return {root,update,tipo,cuerpo,manos:limbs.map(l=>l.hand),altura:tall*(g.m.cadera+g.m.cabezaY-.01)};
}
