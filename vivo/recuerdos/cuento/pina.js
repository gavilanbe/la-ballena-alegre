// La piña de las parcelas: una rama caída con tres piñas. Pincha, así que la segunda vez se coge con
// dos dedos, y huele a verano entero. Una se va en la mochila; las otras se quedan para olerlas.
import * as T from 'three'
import {pina} from '../../../crasas.js'
import {sv,mz,tramo,pose,dos,crearCarga,alSaco} from '../escenas.js'
import {pisoVisto} from '../bulto.js'
const {sin,cos,PI,exp,min,max,abs}=Math,TALLA=1.75,G=0
let geo=null
const SITIOS=[[0,.078,0,1.40,.5],[.30,.072,-.10,1.44,2.3],[-.27,.066,.09,1.38,4.1]]
export default {
 sello:4,texto:ya=>ya?'Oler la piña':'Recoger la piña',
 monta(K,M,o,ya){
  o.y=pisoVisto(K,o.x,o.z);geo||=pina()
  o.rama=M.prop('Rama caída del pino',({curva,tubo})=>{const B='#7a614d',N=['#3f7a3b','#4c8a3f','#5d9a49','#356b35']
    curva(B,.017,[[-.72,.030,.16],[-.40,.050,.03],[-.05,.030,-.07],[.32,.055,-.04],[.62,.040,.10]],14);curva(B,.011,[[-.30,.045,.0],[-.20,.050,.16],[-.02,.040,.30]],8);curva(B,.010,[[.20,.050,-.05],[.34,.060,-.22],[.52,.045,-.34]],8)
    const mata=(x,y,z,dx,dz,n,l)=>{for(let i=0;i<n;i++){const a=i*2.399,f=.18+.75*((i*.618)%1),u=[dx*cos(f)+cos(a)*sin(f)*-dz,abs(sin(a)*sin(f))*.75+.03,dz*cos(f)+cos(a)*sin(f)*dx],k=l*(.75+.4*((i*.37)%1)),d=((i*.71)%1)*.10;const X=x-dx*d,Z=z-dz*d;tubo(N[i%4],.0024,[X,y,Z],[X+u[0]*k,max(.006,y+u[1]*k*.8),Z+u[2]*k],3)}}
    mata(.62,.040,.10,.96,.26,34,.17);mata(-.02,.040,.30,.72,.69,30,.15);mata(.52,.045,-.34,.83,-.56,30,.16)});o.rama.position.set(o.x,o.y,o.z);K.capa.add(o.rama)
  // Las piñas llevan la madera del pinar, que se pinta con su sitio en el mundo: van en una malla repetida.
  const m=o.mesh=new T.InstancedMesh(geo,K.scene.userData.arboleda.crasa,3),C=new T.Color('#fff');m.name='Piñas de la rama';m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.capa.add(m)
  o.L=SITIOS.map(([x,y,z,rx,ry],i)=>{const g=new T.Group();g.position.set(o.x+x,o.y+y,o.z+z);g.rotation.set(rx,ry,0,'YXZ');g.scale.setScalar(TALLA*(1-.08*i));m.setColorAt(i,C);return {g,p:g.position.clone(),q:g.quaternion.clone(),s:g.scale.x}})
  o.cual=ya?1:0;if(ya)o.L[0].g.scale.setScalar(1e-4);o.pinta=()=>{o.L.forEach((q,i)=>{q.g.updateMatrixWorld(true);m.setMatrixAt(i,q.g.matrixWorld)});m.instanceMatrix.needsUpdate=true};o.pinta()},
 quita(M,o){M.quitar(o.rama);o.mesh.parent?.remove(o.mesh);o.mesh.dispose()},
 escena(K,M,o,{ya}){
  const q=o.L[ya?1:0],g=q.g,X=q.p.x,Z=q.p.z,carga=crearCarga(K,M,g);let S=null,mia=false
  // El centro de la piña, no la base: es por donde se coge.
  const c=new T.Vector3(),centro=()=>c.set(0,.058,0).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x).add(g.position)
  const cae=(n,color=['#6b4a30','#8a6440','#c99f63'])=>{centro();M.motas({x:c.x,y:c.y-.03,z:c.z},{n,color,vel:.35,sube:.2,cae:4.6,roza:.4,dur:.8,tam:.012,crece:1,suave:.1,ancho:.05,alfa:1})}
  const cuelga=dt=>carga.lleva({de:0,x:.004,y:-.085,z:.012,rx:PI,k:20},dt)
  const pasos=[
   ...(ya?[]:[
    // Con toda la mano. Mala idea.
    {dur:1.85,v:20,salta:1.2,toma:()=>({ojo:S.L(...(S.alta?[.66,.86,2.45]:[.92,.80,1.98])),mira:S.L(0,.56,.17),fov:S.alta?52:48,k:3.8}),
     hace(t,dt,s){const b=sv(t/.36),a=tramo(t,.40,.52,.55,.58),m=sv((t-.57)/.11),e=t>.57?exp(-(t-.57)*1.9):0;if(t>.56&&s.una('pincha')){M.sonar('pincha');K.golpe(.010);q.salta=1}
      s.pon(0,0,.055*tramo(t,.57,.65,.66,.80))
      return {agacha:b*(1-.88*m),inclina:mz(.80*b,-.03,m),nuca:mz(0,.10,m),vista:m<.3?M.vista(X,o.y+.08,Z):[-.12,.02],ladea:.07*m*e,cadera:.05*m*sin(t*9)*e,cara:t<.55?{contenta:1.2,ceja:.6}:t<1.18?{pasma:1.4,bosteza:.42,ceja:1.8}:{aprieta:1.2,ceja:-1.0,sesga:.6,tuerce:.8},
       mano:z=>z<0?pose(mz(-.02,-.20,m)+.030*sin(t*50)*e*m,mz(mz(.70,.140,b)-.03*a,.99,m),mz(mz(.25,.43,b),.27,m),mz(-.8,-2.2,m),0,.25*sin(t*50)*e*m,m>.2?'abierta':'cuenco',.95,m*.2):pose(mz(.17,.19,m),mz(.7,mz(.42,.74,m),b),mz(.20,.12,m),-.7,0,0,m>.2?'abierta':'reposo',.9,m*.2)}}},
    // Un soplido en los dedos y a mirarla de otra manera.
    {dur:1.55,v:14,salta:.5,hace(t,dt,s){const f=tramo(t,.20,.30,.62,.76),r=sv((t-.80)/.2);if(t>.22&&s.una('sopla'))M.sonar('soplido',{tono:2.2,fuerza:1.1});return {agacha:.08+.20*r,inclina:.04+.10*r,nuca:.13,ladea:-.12*r,vista:r>.3?M.vista(X,o.y+.08,Z):[0,.05],cara:r>.3?{ceja:-.8,arquea:1.1,tuerce:1,sesga:.4}:{hincha:2*f,pasma:.6*f,bosteza:.15*f,ceja:.5},mano:z=>z<0?pose(mz(-.004,-.17,r),mz(1.030,.88,r),mz(.365,.25,r),mz(-3.05,-1.3,r),0,0,'abierta',1,.15):pose(.18,mz(.74,.66,r),.13,-.6,0,0,'reposo',.9,0)}}}]),
   // Con dos dedos, por el rabillo.
   {dur:ya?1.35:1.15,v:14,salta:.8,toma:()=>({ojo:S.L(...(S.alta?[.62,1.02,2.15]:[.86,.95,1.62])),mira:S.L(0,.80,.14),fov:S.alta?50:46,k:3.6}),
    hace(t,dt,s){const b=sv(t/.32),u=sv((t-.52)/.45);if(t>.42&&!mia){mia=true;M.sonar('pinaSuelo',{tono:1.1});M.sonar('pinaCoge',{fuerza:.7})}return {agacha:mz(mz(ya?0:.28,1,b),.03,u),inclina:mz(mz(ya?0:.14,.80,b),.03,u),vista:M.vista(...centro().toArray()),cara:{saca:u<.3?1.3:0,ceja:u<.3?-.4:.9,contenta:1.3*u},mano:z=>z<0?pose(mz(-.015,-.15,u),mz(mz(.8,.225,b),1.00,u),mz(mz(.28,.43,b),.32,u),mz(-.9,-1.2,u),0,.05,'pinza',.9,.1):pose(.17,mz(.42,.80,u),mz(.20,.14,u),-.6,0,0,'reposo',.9,0)}},
    sigue(t,dt){if(mia)cuelga(dt)}},
   ...(ya?[]:[
    // Que suelte lo que lleve dentro.
    {dur:.80,v:26,salta:.4,hace(t,dt,s){const k=sv(t/.1)*(1-sv((t-.62)/.15)),n=t*9|0;if(n!==s.n&&t<.66){s.n=n;if(n%2){M.sonar('pinaSacude',{tono:1+.05*n});cae(3)}}return {inclina:.05,nuca:.10,vista:M.vista(...centro().toArray()),cara:{aprieta:.5*k,ceja:.5,contenta:.7},cadera:.02*sin(t*56)*k,mano:z=>z<0?pose(-.15+.045*sin(t*56)*k,1.00,.32,-1.2,0,.05+.3*sin(t*56)*k,'pinza',.9,.1):pose(.17,.80,.14,-.6,0,0,'reposo',.9,0)}},sigue(t,dt){cuelga(dt)}}]),
   // Huele a pino, a sol y a merienda.
   {dur:2.75,v:9,salta:1.3,toma:t=>({ojo:S.L(...(S.alta?[.46,1.16,1.86-.13*t]:[.66,1.18,1.26-.10*t])),mira:S.L(0,1.14,.08),fov:S.alta?42:40,k:3}),
    hace(t,dt,s){const k=sv(t/.42),r=tramo(t,.50,1.15,1.30,1.65),f=sv((t-1.42)/.32);if(t>.48&&s.una('huele'))M.sonar('inspira',{tono:1.05,fuerza:.8});if(t>1.46&&s.una('ah')){M.sonar('soplido',{tono:1.2,fuerza:.9});s.mio=true}return {inclina:.05-.10*r+.02*f,nuca:.24*k-.22*r-.20*f,fondo:.3*r,ladea:.10*f,cadera:.03*f*sin(t*3),vista:[.10,.06],cara:{cierra:k,contenta:.7*k+.8*f,arquea:.6*r,ceja:.7*r,hincha:.5*r},mano:dos(mz(.12,.112,k),mz(1.00,1.005,k)+.045*r-.10*f,mz(.32,.335,k),-1.45,0,.12,'cuenco',.94,0)}},
    sigue(t,dt){const k=sv(t/.35);carga.lleva({x:0,y:mz(-.05,.125,k),z:mz(.05,.062,k),rx:mz(PI,PI-.22,k),k:13},dt)}},
   ya?{dur:1.15,v:13,salta:.4,toma:()=>({ojo:S.L(...(S.alta?[.62,.92,2.15]:[.86,.80,1.70])),mira:S.L(0,.60,.14),fov:S.alta?52:48,k:3.5}),hace(t,dt,s){const b=sv(t/.45),v=sv((t-.72)/.35);if(t>.55&&s.una('deja'))M.sonar('pinaCae',{fuerza:.5});return {agacha:b*(1-v),inclina:.80*b*(1-v),cara:{contenta:1.1},mano:v<.5?(z=>z<0?pose(-.02,mz(1.00,.225,b),mz(.32,.43,b),-1.0,0,0,'pinza',.9,0):null):null}},sigue(t,dt){if(t>.52){const f=1-exp(-16*dt);g.position.lerp(q.p,f);g.quaternion.slerp(q.q,f)}else cuelga(dt)}}
    :{...alSaco(K,M,g,carga)}]
  return {empieza(s){S=s},x:X,z:Z-.42,bx:X,bz:Z-.42,g:G,estorba:{x:X,z:Z,r:.46},despeja:1.6,pasos,
   llegando:()=>({nuca:.24,cara:{ceja:.6,contenta:.6}}),
   sigue(dt){if(q.salta>0&&!mia){q.salta=max(0,q.salta-dt*3);g.rotation.z=.18*sin(q.salta*14)*q.salta}o.pinta()},
   fin(){if(ya){g.position.copy(q.p);g.quaternion.copy(q.q);g.scale.setScalar(q.s)}o.pinta()}}}
}
