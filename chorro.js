import * as T from 'three'
import {medidas,enFuente,peana} from './fuente.js'
import {goteo} from './trago.js'
import {lim,suave,mezcla,arriba,agua,tubo,verTubo,vetas,disco,hebra as hilo,corriente,crearGotas,caida as cae} from './agua.js'

// El agua de las fuentes: el chorro, el hueco de las manos que se llena, lo que
// rebosa y salpica, y el goteo del caño cuando ya no bebe nadie. El cuerpo y el
// agua leen el mismo reloj (trago.js); aquí solo se calcula por dónde cae.
const {sin,cos,sqrt,min,max,abs,hypot,exp,PI}=Math,tau=2*PI
const V0=1.15,avance=.22
const caida=(h,v=V0)=>cae(h,v),comun=corriente(),hebra=(...a)=>hilo(comun,...a)

export function crearChorro(scene,manantial,player,piso){
 const raiz=new T.Group();raiz.name='Agua de la fuente';scene.add(raiz)
 const malla=(g,m,orden)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=orden;raiz.add(o);return o}
 const cuerpo=tubo(),hilar=uni=>{
  const m=malla(cuerpo,agua(scene,'chorro',{uni,vertice:verTubo,claro:vetas}),5);m.userData.uni=uni;return m
 }
 const chorro=hilar(hebra(1,V0,0)),caño=chorro.userData.uni
 // Lo que rebosa sale por debajo de los meñiques en hilos que se rompen.
 const hilos=[[.56,-.034,.41],[.42,.026,.47],[.36,-.006,.36]].map(([grueso,z,vel])=>({m:hilar(hebra(grueso,vel,.9)),z,vel,s0:0,s1:0}))
 // La superficie se calcula al pintar: ondas desde el chorro y un menisco.
 const charca=malla(disco(),agua(scene,'charca',{uni:comun,lado:T.DoubleSide,vertice:v=>v.replace('#include <begin_vertex>',`
  float d=length(position.xz);
  vec3 transformed=position+vec3(0.,.10*smoothstep(.72,1.,d)-.05*golpeA.z*exp(-9.*length(position.xz-golpeA.xy)),0.);`),claro:`
    float d=length(vAguaP.xz),q=length(vAguaP.xz-golpeA.xy);
    vec2 u=(vAguaP.xz-golpeA.xy)/max(q,.02);
    float onda=golpeA.z*sin(q*25.-tiempo*38.)*exp(-2.1*q)+.20*sin(vAguaP.x*7.+tiempo*5.1)+.16*sin(vAguaP.z*9.-tiempo*4.3);
    n=normalize(n+(viewMatrix*vec4(u.x*onda*.42,0.,u.y*onda*.42,0.)).xyz);
    espuma=.75*smoothstep(.86,.97,d)*(1.-smoothstep(.985,1.,d))+golpeA.z*(.65*smoothstep(.19,.05,q)+.22*smoothstep(.55,1.,sin(q*25.-tiempo*38.))*smoothstep(.8,.2,q));
    hueco=smoothstep(.96,1.,d)*.6;`}),3)
 const {bola,material,azar,soltar,aro,mancha,cuantas,mover,saldar}=crearGotas(raiz,{material:agua(scene,'gota',{uni:comun,claro:'hueco=-.16;'})})
 // Gotas en la barbilla hasta que se seca con el brazo.
 const barbilla=[[-.034,-.163,.216,.0072],[.012,-.176,.212,.0088],[.043,-.150,.217,.0058],[-.006,-.139,.236,.0052]].map(([x,y,z,r])=>{
  const m=new T.Mesh(bola,material);m.position.set(x,y,z);m.userData.r=r;m.visible=false;m.renderOrder=4;player.head.add(m);return m
 })

 const V=()=>new T.Vector3()
 const m4=new T.Matrix4(),dir=V(),aux=V(),aux2=V(),eje=V()
 // Dónde termina una gota: rejilla, peana o suelo.
 function fondo(o,x,z){
  const f=o.f,s=sin(f.a),c=cos(f.a),dx=x-f.x,dz=z-f.z,lx=dx*c+dz*s,lz=dz*c-dx*s
  if(hypot(lx,lz-medidas.rejilla.z)<.166)return [f.base+medidas.rejilla.y+.004,'rejilla']
  if(abs(lx)<.33&&lz>-.34&&lz<.56-.4*max(0,abs(lx)-.17))return [f.base+peana+.003,'peana']
  return [piso(x,z)+.006,'suelo']
 }
 const estado={caudal:0,rejilla:0}
 let grifo=null,abierto=false,desde=0,s0=0,s1=0,reloj=0,cerrando=0,hundido=0
 let previo=null,puntas=player.limbs.map(()=>({p:V(),v:V(),lista:false}))
 const cuenco=V(),normal=V(),boca=V(),frente=V()
 const enMano=(l,x,y,z,v)=>v.set(x*l.s,y,z).applyMatrix4(l.wrist.matrixWorld)

 // Goteo en reposo. Cada fuente espera su turno; tras cerrar gotea deprisa.
 const goteos=manantial.lista.map((o,i)=>({o,espera:1.2+i*.7,prisa:0,gorda:0,p:enFuente(o.f,0,medidas.boca.y,medidas.boca.z)}))

 function avanzar(dt,t,{trago=null,camara,oir=()=>{}}){
  reloj+=dt
  comun.tiempo.value=t
  if(trago){
   if(trago!==previo){s0=s1=0;grifo=manantial.lista.find(o=>o.f===trago.fuente)}
   if(trago.abierta&&!abierto){abierto=true;desde=reloj;s0=s1=0;saldar()}
   if(!trago.abierta&&abierto){abierto=false;s0=0}
   hundido=max(trago.hundir,abierto?.38:0)
  }else{
   // Si se marcha a medias, el pulsador sigue saliendo solo y corta el agua.
   if(previo&&previo.nivel>.08){
    for(let i=0;i<18*previo.nivel;i++)soltar(aux.copy(cuenco).add(aux2.set(azar(-.05,.05),azar(-.01,.02),azar(-.04,.04))),azar(-.5,.5),azar(-.1,.5),azar(-.5,.5),azar(.004,.008),grifo)
   }
   if(previo&&abierto)cerrando=.85
   if(abierto&&(cerrando-=dt)<=0){abierto=false;s0=0}
   hundido=max(0,hundido-dt*(abierto?.35:3))
  }
  previo=trago
  const o=grifo
  if(o){
   const f=o.f
   o.boton.position.z=.2445-.0085*hundido
   comun.pinosA.value=f.pinos||0
   enFuente(f,0,medidas.boca.y+.012,medidas.boca.z,boca);caño.salidaA.value.copy(boca)
   frente.set(-sin(f.a),0,cos(f.a));caño.frenteA.value.copy(frente).multiplyScalar(avance)
  }
  // ---- Las manos
  let recoge=false,altoCuenco=0,junto=0,nivel=0
  if(trago&&trago.izq>.5&&trago.sale<.6){
   junto=trago.cuenco;nivel=trago.nivel
   const [d,i]=player.limbs
   for(const l of [d,i])l.wrist.updateWorldMatrix(true,false)
   enMano(i,mezcla(.004,0,junto),.004,.058,cuenco)
   if(junto>0)cuenco.lerp(enMano(d,0,.004,.058,aux),junto*.5)
   normal.set(0,1,0).transformDirection(i.wrist.matrixWorld)
   if(junto>0)normal.lerp(eje.set(0,1,0).transformDirection(d.wrist.matrixWorld),junto*.5).normalize()
   const lejos=o?hypot(cuenco.x-boca.x-frente.x*.012,cuenco.z-boca.z-frente.z*.012):9
   altoCuenco=cuenco.y+.013*nivel
   recoge=lejos<.052&&cuenco.y<boca.y
  }
  // ---- El chorro
  let toca=false
  if(o){
   const meta=caida(boca.y-(recoge?altoCuenco:o.f.base+medidas.rejilla.y+.004))
   if(abierto){s1=min(meta,s1+dt);if(s1>meta-1e-6){s1=meta;toca=true}}
   else if(s1>s0){s0+=dt;s1=min(meta,s1+dt);toca=s1>=meta-1e-6;if(s0>=s1)s0=s1=0}
  }
  chorro.visible=s1>s0+.001
  if(chorro.visible){
   caño.rangoA.value.set(s0,s1);caño.sujetaA.value.set(abierto?1:0,toca?1:0)
   caño.tosA.value=abierto?1-suave((reloj-desde)/.34):0
  }
  const xg=boca.x+frente.x*avance*s1,zg=boca.z+frente.z*avance*s1
  // Agua que llega a la rejilla: entera, o lo que se escapa de las manos.
  const cae=!chorro.visible||!toca?0:recoge?(junto<.6?.8:.22+.6*(trago?.rebosa||0)):1
  if(chorro.visible&&toca){
   if(recoge){
    // Corona de gotitas donde el chorro golpea el agua o la palma.
    for(let i=cuantas('palma',46*(1.15-.55*nivel),dt);i--;){const a=azar(0,tau),v=azar(.16,.48);soltar(aux.set(xg+cos(a)*.008,altoCuenco+.006,zg+sin(a)*.008),cos(a)*v,azar(.35,.95),sin(a)*v,azar(.0022,.0042),o)}
    // Lo que rebosa: hilos por debajo de los meñiques y gotas por el borde.
    for(let i=cuantas('hilo',cae*52,dt);i--;){const u=azar();soltar(aux.copy(cuenco).addScaledVector(frente,mezcla(-.045,.040,u)).add(aux2.set(azar(-.007,.007),-.030-azar(0,.02),azar(-.007,.007))),azar(-.04,.04),-azar(.25,.7),azar(-.04,.04),azar(.0036,.0062),o)}
    for(let i=cuantas('borde',cae*34,dt);i--;){const a=azar(0,tau);soltar(aux.copy(cuenco).add(aux2.set(cos(a)*.066,-.004,sin(a)*.056)),cos(a)*azar(.08,.26),azar(-.1,.16),sin(a)*azar(.08,.26),azar(.0034,.0058),o)}
   }else for(let i=cuantas('rejilla',74,dt);i--;){const a=azar(0,tau),v=azar(.18,.62);soltar(aux.set(xg+cos(a)*.010,o.f.base+medidas.rejilla.y+.012,zg+sin(a)*.010),cos(a)*v,azar(.45,1.15),sin(a)*v,azar(.0024,.0050),o)}
  }
  hilos.forEach((h,i)=>{
   const sale=recoge&&toca&&(junto<.6?i<2:(trago?.rebosa||0)>.25+.2*i),u=h.m.userData.uni
   if(sale){u.salidaA.value.copy(cuenco).addScaledVector(frente,h.z);u.salidaA.value.y-=.026;if(!h.sale)h.s0=h.s1=0}
   const meta=caida(u.salidaA.value.y-(o?.f.base??0)-medidas.rejilla.y-.004,h.vel)
   h.s1=min(meta,h.s1+dt);if(!sale)h.s0+=dt
   h.sale=sale;h.m.visible=h.s1>h.s0+.004
   u.rangoA.value.set(h.s0,h.s1);u.sujetaA.value.set(sale?1:0,h.s1>=meta-1e-6?1:0)
  })
  // ---- La charca de las manos
  charca.visible=!!trago&&nivel>.02&&trago.sale<.35&&junto>.05
  if(charca.visible){
   const k=sqrt(nivel),ancho=mezcla(.022,.060,junto)*(.42+.58*k),fondoZ=.050*(.45+.55*k)
   charca.position.copy(cuenco).addScaledVector(normal,mezcla(-.004,.013,nivel))
   // La superficie busca la horizontal aunque se incline el cuenco.
   dir.copy(normal).lerp(arriba,.45).normalize()
   aux.copy(player.root.position).sub(cuenco);aux.y=0;aux.normalize()
   eje.crossVectors(dir,aux).normalize();aux.crossVectors(eje,dir)
   charca.quaternion.setFromRotationMatrix(m4.makeBasis(eje,dir,aux))
   charca.scale.set(ancho,ancho*.55,fondoZ)
   comun.nivelA.value=nivel
   const g=comun.golpeA.value
   aux2.set(xg-cuenco.x,0,zg-cuenco.z)
   g.set(lim(aux2.dot(eje)/ancho,-.7,.7),lim(aux2.dot(aux)/fondoZ,-.7,.7),recoge&&toca?1:g.z*exp(-dt*7))
  }
  // ---- Goteo de las manos al subirlas y al beber
  if(trago&&o){
   const moja=trago.atras*(1-trago.sale)*lim(nivel*2.4)
   for(let i=cuantas('subir',moja*(trago.boca>.5?9:24),dt);i--;)soltar(aux.copy(cuenco).add(aux2.set(azar(-.04,.04),-.036,azar(-.03,.03))),azar(-.05,.05),-azar(.05,.3),azar(-.05,.05),azar(.0038,.0064),o)
   for(let i=cuantas('menton',trago.sorbo*16,dt);i--;){player.head.updateWorldMatrix(true,false);soltar(aux.set(azar(-.03,.03),-.18,.205).applyMatrix4(player.head.matrixWorld),azar(-.05,.05),-azar(0,.2),azar(-.05,.05),azar(.0032,.0052),o)}
   // Sacudir: las gotas salen con la velocidad que llevan los dedos.
   player.limbs.forEach((l,i)=>{
    const u=puntas[i];l.wrist.updateWorldMatrix(true,false);enMano(l,0,0,.10,aux)
    if(u.lista&&dt>0)u.v.subVectors(aux,u.p).multiplyScalar(1/dt)
    u.p.copy(aux);u.lista=true
    if(trago.sacude<.2)return
    const rapidez=u.v.length()
    for(let n=cuantas('dedo'+i,trago.sacude*max(0,rapidez-.7)*52,dt);n--;)soltar(aux.copy(u.p).add(aux2.set(azar(-.03,.03),azar(-.01,.01),azar(-.03,.03))),u.v.x*.9+azar(-.35,.35)-frente.x*azar(0,.5),u.v.y*.75+azar(-.2,.45),u.v.z*.9+azar(-.35,.35)-frente.z*azar(0,.5),azar(.0034,.0068),o)
   })
  }else for(const u of puntas)u.lista=false
  const gotea=trago?suave((trago.t-2.7)/.5)*(trago.tragos||trago.t>2.7?1:0)*(1-trago.seca*suave((trago.pasada-.25)/.4)):0
  for(const m of barbilla){m.visible=!!trago&&!(trago.t>4.98&&!trago.repite)&&gotea>.02;const k=m.userData.r*gotea;m.scale.set(k,k*(1.15+.1*sin(t*5+k*900)),k*.8)}

  // ---- Goteo del caño
  for(const g of goteos){
   const cerca=camara?(camara.position.x-g.p.x)**2+(camara.position.z-g.p.z)**2<14*14:false
   g.activa=cerca&&!(g.o===o&&chorro.visible)
   if(g.o===o&&chorro.visible){g.prisa=1;g.espera=.16;g.gorda=0;continue}
   if(!cerca){g.gorda=0;continue}
   if(trago?.escucha&&trago.oye>.05&&g.o===o){
    // Con el oído puesto, el goteo tiene compás: una, y dos seguidas.
    for(const [s,k] of goteo)if(g.ultimo<s&&trago.t>=s)cayendo(g,k)
    const sigue=goteo.find(([s])=>s>trago.t)
    g.gorda=sigue?lim(1-(sigue[0]-trago.t)/.29):0
    g.ultimo=trago.t;g.espera=.8;continue
   }
   g.espera-=dt;g.gorda=suave(1-g.espera/.85)
   if(g.espera<=0){cayendo(g,1);g.prisa=max(0,g.prisa-.17);g.gorda=0;g.espera=g.prisa>0?mezcla(1.5,.26,g.prisa):azar(1.9,4.4)}
  }
  function cayendo(g,k){soltar(aux.copy(g.p).add(aux2.set(0,-.010,0)),0,-.12,0,.0066*k,g.o).suena=k}

  // ---- Mover y pintar
  mover(dt,g=>fondo(g.o,g.p.x,g.p.z),(g,y,donde)=>{
   if(g.suena){oir('gota',{x:g.p.x,z:g.p.z,k:g.suena});aro(g.p.x,y+.002,g.p.z,.052,.8,.55);for(let i=0;i<3;i++){const a=azar(0,tau);soltar(aux.set(g.p.x,y+.004,g.p.z),cos(a)*.22,azar(.35,.7),sin(a)*.22,.0022,g.o)}}
   else if(donde==='rejilla'){if(azar()<.3)aro(g.p.x,y+.002,g.p.z,g.r*azar(3.2,5.5),.42,.3)}
   else if(g.r>.003)mancha(g.p.x,y-.003,g.p.z,g.r*azar(1.9,3.1))
  },pinta=>{
   for(const g of goteos)if(g.activa&&g.gorda>.02){const r=.0060*g.gorda;pinta(g.p.x,g.p.y+.002-r*.9,g.p.z,r)}
  })

  // ---- Lo que nota la piedra y lo que se oye
  for(const q of manantial.lista){
   const k=q===o?cae:0,u=q.u
   if(!k&&!u.caudal.value&&!u.mojado.value)continue
   u.caudal.value=k>u.caudal.value?mezcla(u.caudal.value,k,1-exp(-dt*14)):u.caudal.value<.004?0:u.caudal.value*exp(-dt*5)
   u.mojado.value=k>.05?mezcla(u.mojado.value,1,1-exp(-dt*.62*k)):max(0,u.mojado.value-dt*.034)
  }
  estado.caudal=chorro.visible?1:0;estado.rejilla=recoge?0:1
  return estado
 }
 return {avanzar,estado,raiz}
}
