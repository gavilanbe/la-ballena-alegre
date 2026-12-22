// Lo que se hace en la piscina. Mismo trato que en el parque: cada motor lleva su
// propia física, no hay reloj que corte, y devuelve la postura y lo que dicen los botones.
import {agua,fondo,conVasos,NIVEL,aGrande,deGrande} from './agua-piscina.js'
import {vaso} from './fisica.js'
conVasos(vaso)
const {sin,cos,abs,min,max,hypot,exp,atan2,PI,random}=Math,TAU=PI*2
const sat=u=>max(0,min(1,u)),mix=(a,b,f)=>a+(b-a)*f,suave=u=>(u=sat(u))*u*(3-2*u)
const hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-dt*k)),giro=(a,b,f)=>a+atan2(sin(b-a),cos(b-a))*f
const FLOTA=-.675,EJE=.55,SOLERA=.155
const guion=(fases,inicio,datos)=>desde=>{
 const s={fase:inicio,t:0,desde,...datos?.(desde),ir(f){this.fase=f;this.t=0}}
 return {s,avanzar(dt,m){s.t+=dt;return fases[s.fase](s,dt,m)}}
}
// Con la cabeza fuera, donde haya salido. Desde aquí se nada o se repite.
function flotar(s,m,otra){
 const q={x:s.x,y:FLOTA+.02*sin(s.t*2.4),z:s.z,yaw:s.yaw,pose:'idle',nada:true,reposo:true,foco:1.05}
 if(otra&&s.t>.3)q.mando=otra
 if(m.toca&&s.t>.3&&otra)q.otraVez=true
 if(s.t>2.8||s.t>.25&&(m.anda||m.salir))q.fin=true
 return q
}
const dentro=(x,z,k,r=.4)=>vaso(x,z)===k&&vaso(x+r,z)===k&&vaso(x-r,z)===k&&vaso(x,z+r)===k&&vaso(x,z-r)===k
function deslizar(s,dt,vx,vz,k,r){
 const x=s.x+vx*dt,z=s.z+vz*dt
 if(dentro(x,z,k,r)){s.x=x;s.z=z;return true}
 if(dentro(x,s.z,k,r))s.x=x
 else if(dentro(s.x,z,k,r))s.z=z
 return false
}

// ——— Tirarse ———
export function zambullida({x,z,yaw,k}){
 const nx=sin(yaw),nz=cos(yaw)
 const F={
  listo(s,dt,m){
   const f=suave(s.t/.3),d=s.desde
   const q={x:mix(d.x,x,f),y:SOLERA+.08*f,z:mix(d.z,z,f),yaw:giro(d.yaw,yaw,f),pose:'idle',mira:true}
   s.x=x;s.z=z;s.yaw=yaw
   if(m.salir)return {...q,fin:true}
   if(s.t>.25&&m.toca){s.carga=0;s.ir('carga')}
   else if(s.t>.25&&m.otra){s.cabeza=true;s.pot=.55;salta(s,m)}
   return Object.assign(q,{mando:'Bomba',otra:'De cabeza'})
  },
  carga(s,dt,m){
   // Mantener coge impulso. Pasarse lo pierde: hay que soltar arriba del todo.
   s.carga+=dt;const u=s.carga/.85%2;s.pot=u<1?u:2-u
   if(!m.mantiene&&s.carga>.12){salta(s,m)}
   return {x,y:SOLERA+.08,z,yaw,pose:'idle',golpe:.25+.55*s.pot,mando:'Suelta',nivel:s.pot,ahora:s.pot>.82}
  },
  aire(s,dt,m){
   s.vy-=9.8*dt;s.y+=s.vy*dt;s.x+=nx*s.v*dt;s.z+=nz*s.v*dt
   s.alto=max(s.alto,s.y)
   const q={x:s.x,z:s.z,yaw,aire:true,vy:s.vy,foco:.62,eje:EJE}
   if(s.cabeza){
    // El cuerpo sigue la curva del vuelo hasta entrar con las manos por delante.
    const f=suave(s.t/.34),v=PI/2+atan2(-s.vy,s.v)*.92
    Object.assign(q,{y:s.y,pose:'plancha',plancha:f,vuelco:f*v})
    if(s.y+EJE<NIVEL+.42&&s.vy<0){
     const F=.2;agua.impacto(s.x+nx*.5,s.z+nz*.5,F);m.sonar('splash',{ambiente:.6});m.hecho();m.avisar('¡Como una flecha!',2)
     s.y0=s.y;s.v0=v;s.vb=4.6;s.ir('flecha')
    }
    return q
   }
   if(m.toca&&s.giros<4){s.giros++;m.sonar('sail',{ambiente:.5})}
   const meta=s.giros*TAU,falta=meta-s.vuelta
   s.vuelta+=min(max(0,falta),dt*(falta>.01?11.5:0))
   Object.assign(q,{y:s.y,pose:'bomba',bomba:suave((s.t-.1)/.2),vuelco:s.vuelta,mando:s.giros<4?'Voltereta':'',alzar:1-suave(s.t/.2)})
   if(s.y<NIVEL-.32&&s.vy<0){
    const resto=(TAU-s.vuelta%TAU)%TAU,plancha=min(resto,TAU-resto)>.95
    const caida=sat((s.alto-s.y)/3.4),F=.3+.75*caida+.06*s.giros
    agua.impacto(s.x,s.z,plancha?F*1.15:F)
    m.sonar('splash');if(F>.7)m.sonar('risa')
    // Lo que sube la corona, a ojo de quien mira desde la toalla.
    const metros=.5+3*caida+.35*(plancha?0:s.giros)
    m.hecho()
    if(plancha)m.avisar('¡Planchazo!',2.2)
    else m.marcar('bomba',metros,s.giros?(['','¡Una vuelta! ','¡Dos vueltas! ','¡Tres vueltas! ','¡Cuatro vueltas! '][s.giros]):'¡Bomba! ')
    s.F=F;s.y0=s.y;s.v0=s.vuelta%TAU;if(s.v0>PI)s.v0-=TAU
    s.ir('hundida');q.golpe=.9
   }
   return q
  },
  hundida(s,dt,m){
   const T=1.05+.35*s.F,u=sat(s.t/T),hondo=min(-NIVEL+.05-fondo(s.x,s.z,k)-.35,.55*s.F+.2)
   deslizar(s,dt,nx*1.3*(1-u),nz*1.3*(1-u),k)
   if(random()<dt*42*(1-u))agua.burbujas(s.x,s.y+.5,s.z,2)
   s.y=mix(s.y0,FLOTA,suave(u*1.4))-hondo*sin(PI*min(1,u*1.02))*(1-.2*u)
   s.y=max(fondo(s.x,s.z,k)+.05,s.y)
   if(u>=1){m.sonar('water',{ambiente:.7});s.ir('flota')}
   return {x:s.x,y:s.y,z:s.z,yaw,pose:u<.5?'bomba':'idle',bomba:1-suave(u/.5),nada:u>=.5,vuelco:u<.5?s.v0*(1-suave(u/.45)):null,eje:EJE,foco:.85}
  },
  flecha(s,dt,m){
   // Bajo el agua sigue el impulso y vuelve a subir sola.
   const T=1.5,u=sat(s.t/T);s.vb*=exp(-dt*1.35)
   deslizar(s,dt,nx*s.vb,nz*s.vb,k,.6)
   const cy=mix(s.y0+EJE,FLOTA+EJE,suave(u*1.6))-.62*sin(PI*sat(u*1.05))
   s.y=max(fondo(s.x,s.z,k)+.32,cy)-EJE
   if(random()<dt*26*(1-u))agua.burbujas(s.x,s.y+EJE,s.z,1)
   const f=1-suave((u-.72)/.28),inclina=mix(s.v0,PI/2-.35,suave(u*2.6))
   if(u>=1){s.cabeza=false;m.sonar('water',{ambiente:.7});s.ir('flota')}
   return {x:s.x,y:s.y,z:s.z,yaw,pose:f>.02?'plancha':'idle',plancha:f,vuelco:inclina*f,eje:EJE,foco:.8,nada:f<=.02}
  },
  flota(s,dt,m){
   const q=flotar(s,m,'Otra vez')
   if(q.otraVez){s.bx=s.x;s.bz=s.z;s.cabeza=false;s.ir('trepa')}
   return q
  },
  trepa(s,dt,m){
   // Nada hasta el borde y sale de un tirón de brazos.
   const l=hypot(x+nx*.75-s.bx,z+nz*.75-s.bz),Tn=min(1.6,.15+l/3.2)
   if(s.t<Tn){
    const f=suave(s.t/Tn);s.x=mix(s.bx,x+nx*.75,f);s.z=mix(s.bz,z+nz*.75,f)
    return {x:s.x,y:FLOTA,z:s.z,yaw:giro(yaw,yaw+PI,suave(s.t/.3)),pose:'idle',nada:true,brazada:1,foco:1.05}
   }
   const u=sat((s.t-Tn)/.75),f=suave(u)
   if(!s.sale){s.sale=true;m.sonar('splash',{ambiente:.4});agua.impacto(s.x,s.z,.12)}
   const q={x:mix(x+nx*.75,x,suave(u*1.4-.4)),y:mix(FLOTA,SOLERA+.08,suave(u*1.5)),z:mix(z+nz*.75,z,suave(u*1.4-.4)),yaw:giro(yaw+PI,yaw,suave((u-.55)/.45)),pose:u<.6?'climb':'idle',climbStep:.3,climbPhase:(u*1.4)%1,foco:.9}
   if(u>=1){s.sale=false;s.desde={x,z,yaw,y:SOLERA+.08};s.ir('listo')}
   return q
  }
 }
 function salta(s,m){
  Object.assign(s,{x,z,y:SOLERA+.08,vy:s.cabeza?3.7:3.4+3.6*s.pot,v:s.cabeza?3.1:1.75+.55*s.pot,alto:0,giros:0,vuelta:0})
  m.sonar('jump');s.ir('aire')
 }
 return guion(F,'listo')
}

// ——— Bucear a por los aros ———
export function buceo(){
 return guion({
  baja(s,dt,m){
   if(!s.ya){s.ya=true;agua.impacto(s.x,s.z,.22);m.sonar('splash',{ambiente:.6});if(agua.aros.every(a=>a.cogido)){agua.echarAros();s.reloj=0}}
   if(s.t>.55)s.ir('bucea')
   return nadar(s,dt,m,suave(s.t/.55))
  },
  bucea(s,dt,m){
   s.aire-=dt/17
   if(m.otra||m.salir||s.aire<=0){s.ir('sube');if(s.aire<=0)m.avisar('¡Aire!')}
   return Object.assign(nadar(s,dt,m,1),{mando:'Patada',otra:'Subir',nivel:sat(s.aire),ahora:s.aire<.25})
  },
  sube(s,dt,m){
   const u=sat(s.t/.7),q=nadar(s,dt,m,1-suave(u))
   if(u>=1){agua.impacto(s.x,s.z,.18);m.sonar('water');s.y=FLOTA;s.ir('flota')}
   return q
  },
  flota(s,dt,m){
   const quedan=agua.aros.some(a=>!a.cogido),q=flotar(s,m,quedan?'Otra vez':'Tirar los aros')
   if(q.otraVez){s.aire=1;s.ya=false;s.c=FLOTA+EJE;s.ir('baja')}
   return q
  }
 },'baja',d=>({x:d.x,z:d.z,yaw:d.yaw,aire:1,v:.9,c:FLOTA+EJE,reloj:0,giro:0}))
 function nadar(s,dt,m,f){
  s.reloj+=dt
  if(m.toca||m.mantiene&&s.v<1.9){if(m.toca||!s.pat||s.reloj-s.pat>.5){s.v=min(3.4,s.v+1.25);s.pat=s.reloj;m.sonar('stroke',{ambiente:.6});agua.burbujas(s.x,s.c,s.z,3)}}
  s.v=hacia(s.v,1.15,1.1,dt)
  s.giro=hacia(s.giro,-(m.lado||0)*2.3,8,dt);s.yaw+=s.giro*dt
  if(!deslizar(s,dt,sin(s.yaw)*s.v*f,cos(s.yaw)*s.v*f,1,.7)){s.v*=1-dt*3;if(random()<dt*4)agua.burbujas(s.x,s.c,s.z,1)}
  // Va pegada al fondo, que baja hacia lo hondo. Al soltar aire, sube.
  const meta=mix(FLOTA+EJE,fondo(s.x,s.z,1)+.36,f),antes=s.c
  s.c=hacia(s.c,meta,3.4,dt)
  const pica=atan2(antes-s.c,max(.4,s.v)*max(dt,1e-4))
  s.pica=hacia(s.pica||0,max(-.75,min(.75,pica)),7,dt)
  if(random()<dt*5)agua.burbujas(s.x+.4*sin(s.yaw),s.c+.1,s.z+.4*cos(s.yaw),1)
  for(const a of agua.aros)if(!a.cogido&&a.t>0&&f>.5&&hypot(a.x-s.x-.25*sin(s.yaw),a.z-s.z-.25*cos(s.yaw))<.62&&abs(a.y-s.c)<.8){
   a.cogido=true;const n=agua.aros.filter(a=>a.cogido).length
   m.sonar(n===5?'win':'ding');agua.burbujas(a.x,a.y,a.z,8);m.hecho()
   m.avisar(n===5?'¡Los cinco!':n+' de 5',n===5?2.6:1.4)
  }
  return {x:s.x,y:s.c-EJE,z:s.z,yaw:s.yaw,pose:f>.03?'plancha':'idle',plancha:f,vuelco:(PI/2+s.pica)*f,eje:EJE,ladeo:s.giro*.16*f,foco:mix(1.05,EJE+.1,f),bajoAgua:f,nada:f<=.03}
 }
}

// ——— El tobogán azul ———
export function toboganAgua({ruta,salida}){
 const L=ruta.getLength(),G=9.8
 const en=l=>{
  const u=sat(l/L),p=ruta.getPointAt(u),t=ruta.getTangentAt(u),a=ruta.getTangentAt(max(0,u-.03)),b=ruta.getTangentAt(min(1,u+.03))
  const h=hypot(t.x,t.z)||1,curva=atan2(sin(atan2(b.x,b.z)-atan2(a.x,a.z)),cos(atan2(b.x,b.z)-atan2(a.x,a.z)))/(L*.06)
  return {p,yaw:atan2(t.x,t.z),cae:atan2(-t.y,h),nx:t.z/h,nz:-t.x/h,curva}
 }
 const sobre=(s,c,extra=0)=>({x:c.p.x+c.nx*s.w,y:c.p.y+.078+.55*s.w*s.w+extra,z:c.p.z+c.nz*s.w,yaw:c.yaw})
 return guion({
  sienta(s,dt,m){
   const f=suave(s.t/.45),c=en(.12),q=sobre(s,c),d=s.desde
   Object.assign(q,{x:mix(d.x,q.x,f),y:mix(d.y??3.8,q.y,f),z:mix(d.z,q.z,f),yaw:giro(d.yaw,q.yaw,f),pose:'sit',seatMix:f,foco:.5,arriba:1})
   if(s.t>.45){
    q.mando='Lanzarse';q.otra='De cabeza'
    if(m.toca||m.otra){s.cabeza=!!m.otra&&!m.toca;s.l=.12;s.v=s.cabeza?2.8:2.2;m.sonar('poolslide');m.sonar('risa');s.ir('baja')}
    else if(m.salir)q.cancela=true
   }
   return q
  },
  baja(s,dt,m){
   if(m.toca&&s.empujes<4){s.empujes++;s.v+=.85;s.golpe=.2;m.sonar('stroke',{ambiente:.4})}
   const n=max(1,Math.ceil(dt*120)),h=dt/n;let c
   for(let i=0;i<n;i++){
    c=en(s.l)
    s.v=max(2,s.v+h*(G*(sin(c.cae)*1.05-(s.cabeza?.008:.024))-.036*s.v*s.v));s.l+=h*s.v
    // En las curvas la fuerza la sube por la pared; el cuerpo se deja llevar.
    s.wv+=h*(-c.curva*s.v*s.v*1.15-19*s.w-3.2*s.wv-(m.lado||0)*3.2);s.w=max(-.36,min(.36,s.w+h*s.wv))
   }
   s.punta=max(s.punta,s.v)
   if(random()<dt*14*s.v/3)agua.salpica?.(c.p.x,c.p.y,c.p.z)
   const q=sobre(s,c),brazos=s.brazos=hacia(s.brazos,m.mantiene?1:0,12,dt)
   if(s.l>=L-.05){
    s.x=q.x;s.y=q.y;s.z=q.z;s.yaw=c.yaw;s.vy=-s.v*sin(c.cae)+.7;s.vh=s.v*cos(c.cae);s.cae=c.cae;s.ir('vuela')
   }
   Object.assign(q,s.cabeza?{y:q.y+.12-EJE,pose:'plancha',plancha:suave(s.t/.4),vuelco:suave(s.t/.4)*(PI/2+c.cae),eje:EJE,ladeo:-s.w*1.9,foco:EJE+.2}
    :{pose:'slide',seatMix:1,inclina:c.cae,ladeo:-s.w*1.7,alzar:brazos,foco:.5})
   return Object.assign(q,{velocidad:s.v,nivel:sat(s.v/7),mando:s.empujes<4?'Empujarse':'',ahora:false})
  },
  vuela(s,dt,m){
   s.vy-=G*dt;s.x+=sin(s.yaw)*s.vh*dt;s.z+=cos(s.yaw)*s.vh*dt;s.y+=s.vy*dt
   const alto=s.cabeza?s.y+EJE-.25:s.y
   if(alto<NIVEL-.15||s.t>1.2){
    const F=.35+.09*s.punta;agua.impacto(s.x,s.z,F);m.sonar('splash');m.hecho()
    m.avisar('¡'+Math.round(s.punta*3.6)+' km/h!',2.4);s.y0=s.y;s.F=F;s.ir('hunde')
   }
   return {x:s.x,y:s.y,z:s.z,yaw:s.yaw,aire:true,vy:s.vy,pose:s.cabeza?'plancha':'slide',plancha:s.cabeza?1:0,seatMix:1,vuelco:s.cabeza?PI/2+s.cae:null,eje:EJE,alzar:s.cabeza?0:1,foco:.6}
  },
  hunde(s,dt,m){
   const u=sat(s.t/1.25);s.vh*=exp(-dt*2.4);deslizar(s,dt,sin(s.yaw)*s.vh,cos(s.yaw)*s.vh,3,.5)
   if(random()<dt*36*(1-u))agua.burbujas(s.x,s.y+.5,s.z,2)
   s.y=max(fondo(s.x,s.z,3)+(s.cabeza?.3-EJE:.05),mix(s.y0,FLOTA,suave(u*1.5))-.5*sin(PI*u))
   if(u>=1){m.sonar('water',{ambiente:.7});s.ir('flota')}
   const f=1-suave(u/.6)
   return {x:s.x,y:s.y,z:s.z,yaw:s.yaw,pose:s.cabeza&&f>.03?'plancha':'idle',plancha:f,vuelco:s.cabeza&&f>.03?(PI/2-.2)*f:null,eje:EJE,nada:!(s.cabeza&&f>.03),foco:.85}
  },
  flota(s,dt,m){return flotar(s,m,'')}
 },'sienta',()=>({l:.12,v:0,w:0,wv:0,empujes:0,punta:0,brazos:0}))
}

// ——— La orca hinchable ———
const ISLA=[320,428.249]
const cabeOrca=(x,z)=>dentro(x,z,5,.95)&&hypot(x-ISLA[0],z-ISLA[1])>2.95&&!(abs(x-320)<1.75&&z>428)
export function montarOrca(){
 const o=agua.orca,ALTO=.44
 const encima=(s,f=1)=>({x:o.x+.12*sin(o.balanceo)*cos(o.yaw)*-1-.10*sin(o.yaw),y:ALTO-o.hunde+.022*sin(s.t*2),z:o.z+.12*sin(o.balanceo)*sin(o.yaw)-.10*cos(o.yaw),yaw:o.yaw,pose:'rock',seatMix:f,vaiven:0,angulo:0,ladeo:o.balanceo*.75,foco:.42})
 return guion({
  sube(s,dt,m){
   const f=suave(s.t/.75),q=encima(s,suave(s.t/.75*1.6-.6)),d=s.desde
   if(!s.ya){s.ya=true;m.sonar('jump')}
   Object.assign(q,{x:mix(d.x,q.x,f),y:mix(d.y,q.y,f)+.55*sin(PI*f),z:mix(d.z,q.z,f),yaw:giro(d.yaw,q.yaw,f),pose:f>.55?'rock':'idle'})
   if(s.t>.75){agua.impacto(o.x,o.z,.3);m.sonar('splash',{ambiente:.6});o.hunde=.14;s.vb=1.5;s.ir('monta')}
   return q
  },
  monta(s,dt,m){
   if(m.toca||m.mantiene&&s.reloj-s.pala>.42){
    s.pala=s.reloj;o.v=min(3.3,o.v+.95);s.lado=-s.lado;s.vb+=s.lado*.55
    const a=o.yaw+s.lado*1.3;agua.impacto(o.x+.55*sin(a),o.z+.55*cos(a),.13);m.sonar('stroke')
    if(!s.risa&&o.v>2.6){s.risa=true;m.sonar('risa');m.avisar('¡Arre, ballena!')}
   }
   s.reloj+=dt;o.v*=exp(-dt*.62)
   s.gira=hacia(s.gira,-(m.lado||0)*(.75+.45*o.v),4.5,dt);o.yaw+=s.gira*dt
   const x=o.x+sin(o.yaw)*o.v*dt,z=o.z+cos(o.yaw)*o.v*dt
   if(cabeOrca(x,z)){o.x=x;o.z=z}
   else{
    if(o.v>.5){agua.impacto(o.x+sin(o.yaw),o.z+cos(o.yaw),.2);m.sonar('ball');s.vb+=1.3*(random()<.5?-1:1);o.cabeceo=.16}
    // Rebota y sale mirando hacia donde hay agua.
    o.v=0;const lados=[.5,-.5,1,-1,1.7,-1.7,2.6].find(a=>cabeOrca(o.x+.6*sin(o.yaw+a),o.z+.6*cos(o.yaw+a)))
    if(lados)o.yaw+=lados*dt*3.2
   }
   // Equilibrio: girar deprisa la tumba, el peso la endereza.
   const fuera=s.gira*o.v*.55
   s.vb+=dt*(fuera*2.7-15*o.balanceo-2.4*s.vb);o.balanceo+=s.vb*dt
   o.hunde=hacia(o.hunde,.05,4,dt);o.cabeceo=hacia(o.cabeceo,-.035*o.v,5,dt)
   if(s.t>2)m.hecho()
   if(m.salir||m.otra){s.queda=true;s.ir('cae');m.sonar('jump')}
   else if(abs(o.balanceo)>.62){s.lb=Math.sign(o.balanceo);m.sonar('risa');m.avisar('¡Al agua!');m.hecho();s.ir('cae')}
   const q=encima(s)
   s.estela=(s.estela||0)-dt;if(s.estela<0&&o.v>.8){s.estela=.34;agua.onda?.(o.x-sin(o.yaw),o.z-cos(o.yaw),.05*o.v)}
   return Object.assign(q,{mando:'Remar',otra:'Tirarse',nivel:sat(o.v/3.3),ahora:o.v<1.2,yawLibre:true})
  },
  cae(s,dt,m){
   const u=sat(s.t/.6),l=s.lb||1
   if(!s.caer){s.caer=true;const q=encima(s);s.x0=q.x;s.y0=q.y;s.z0=q.z
    const c=[1.15,-1.15].map(r=>[o.x-l*r*cos(o.yaw),o.z+l*r*sin(o.yaw)]).find(([a,b])=>dentro(a,b,5,.35))||[o.x+1.4*sin(o.yaw+PI),o.z+1.4*cos(o.yaw+PI)]
    s.x1=c[0];s.z1=c[1];s.yaw=o.yaw}
   o.balanceo=mix(o.balanceo,l*2.2*sin(PI*u)*(s.queda?.15:1),.2);o.v*=1-dt*3
   s.x=mix(s.x0,s.x1,suave(u));s.z=mix(s.z0,s.z1,suave(u))
   const y=mix(s.y0,FLOTA,u*u)+.35*sin(PI*u)
   if(u>=1){agua.impacto(s.x,s.z,.55);m.sonar('splash');s.ir('flota')}
   return {x:s.x,y,z:s.z,yaw:s.yaw,pose:'bomba',bomba:.7*sin(PI*min(1,u*1.2)),ladeo:-l*1.1*sin(PI*u)*(s.queda?.2:1),aire:true,vy:-1,foco:.7}
  },
  flota(s,dt,m){
   o.balanceo=hacia(o.balanceo,0,5,dt)
   const q=flotar(s,m,'Otra vez')
   if(q.otraVez){Object.assign(s,{desde:{x:s.x,y:FLOTA,z:s.z,yaw:s.yaw},ya:false,caer:false,queda:false,lb:0,vb:0,risa:false});o.balanceo=o.cabeceo=0;s.ir('sube')}
   if(q.fin)o.balanceo=o.cabeceo=o.hunde=0
   return q
  }
 },'sube',d=>({x:d.x,z:d.z,yaw:d.yaw,vb:0,gira:0,lado:1,pala:-1,reloj:0}))
}

// ——— El jacuzzi ———
export function burbujear(){
 const a=2.2,X=309+1.66*sin(a),Z=440.34+1.66*cos(a),Y=-.35
 return guion({
  entra(s,dt,m){
   const f=suave(s.t/.8),d=s.desde
   if(f>.6&&!s.ya){s.ya=true;agua.impacto(X,Z,.18);m.sonar('splash',{ambiente:.5});m.sonar('spa')}
   if(s.t>.8)s.ir('dentro')
   agua.spa=f
   return {x:mix(d.x,X,f),y:mix(d.y,Y,f)+.3*sin(PI*f),z:mix(d.z,Z,f),yaw:giro(d.yaw,a+PI,f),pose:f>.4?'sit':'idle',seatMix:suave(f*1.6-.6),foco:.6}
  },
  dentro(s,dt,m){
   s.r=(s.r||0)+dt;if(s.r>4.5){s.r=0;m.sonar('spa')}
   if(s.t>1.5)m.hecho()
   s.pies=hacia(s.pies||0,m.mantiene?1:0,8,dt)
   if(m.toca||m.mantiene&&s.r-(s.cha||0)>.3){s.cha=s.r;agua.impacto(X-.7*sin(a)+.2*(random()-.5),Z-.7*cos(a)+.2*(random()-.5),.12+.1*random());m.sonar('stroke')}
   if(s.cha>s.r)s.cha=0
   if(m.salir){s.ir('flota');s.x=309;s.z=440.34;agua.spa=0}
   return {x:X,y:Y+.012*sin(s.t*7),z:Z,yaw:a+PI,pose:'sit',seatMix:1,vaiven:s.pies*.5*sin(s.t*13),foco:.6,mando:'Chapotear'}
  },
  flota(s,dt,m){
   const f=suave(s.t/.6);if(f>=1)return {x:s.x,y:FLOTA,z:s.z,yaw:a+PI,pose:'idle',nada:true,fin:true}
   return {x:mix(X,s.x,f),y:mix(Y,FLOTA,f),z:mix(Z,s.z,f),yaw:a+PI,pose:'sit',seatMix:1-f,foco:.8}
  }
 },'entra')
}

// Los sitios desde los que apetece tirarse: el borde libre de escalerillas.
export const bordes=[
 ...[[-6.5,1],[0,1],[6.5,1],[-5,-1],[3,-1]].map(([u,l])=>{const [x,z]=aGrande(u,l*6.62);return {x,z,yaw:.062+(l>0?PI:0),k:1}}),
 ...[-1,1].map(l=>{const [x,z]=aGrande(l*12.92,0);return {x,z,yaw:.062-l*PI/2,k:1}}),
 ...[.35,-1.0].map(a=>({x:296+7.62*cos(a),z:421.6+7.62*sin(a),yaw:atan2(-cos(a),-sin(a)),k:3}))
]
export {deGrande}
