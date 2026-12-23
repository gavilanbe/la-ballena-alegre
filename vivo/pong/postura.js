// El cuerpo de quien juega al ping-pong, escrito en la partitura de los gestos: vale para cualquiera.
// Ejes propios: x hacia su izquierda, z hacia delante, y desde el suelo.
import * as T from 'three'
const {sin,cos,min,max,abs,hypot,sign,exp,PI,atan2}=Math
const lim=(v,a,b)=>max(a,min(b,v)),mez=(a,b,f)=>a+(b-a)*f,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt))
export const LARGO=.265   // de la muñeca al centro de la goma
// Pasos cortos de lado: cada pie se queda clavado hasta que le toca, y sale antes el del lado al que se va.
export function crearPies(){
 const f=[-1,1].map(s=>({s,x:0,z:0,k:-1,ox:0,oz:0,T:.13,h:0}));let listo=false,paso=0
 return {f,get paso(){const p=paso;paso=0;return p},suelta(){listo=false},
  avanza(dt,X,Z,vx,abre,adelanta=0){
   for(const q of f){const tx=X+q.s*(.098+abre)+vx*.085,tz=Z+(q.s>0?.05:-.05)+adelanta
    if(!listo){q.x=tx;q.z=tz;q.k=-1;q.h=0}
    if(q.k<0){const d=hypot(q.x-tx,q.z-tz),otro=f.some(o=>o!==q&&o.k>=0&&o.k<.55)
     if(d>.080&&!otro&&(d>.17||abs(vx)<.25||sign(vx)===q.s)){q.k=0;q.ox=q.x;q.oz=q.z;q.T=lim(.18-.03*abs(vx),.085,.18);q.d=d}}
    else{q.k+=dt/q.T;const w=suave(q.k);q.x=mez(q.ox,tx,w);q.z=mez(q.oz,tz,w);q.h=(.020+.10*min(.35,q.d))*sin(PI*min(1,q.k));if(q.k>=1){q.k=-1;q.h=0;paso=q.s}}
   }listo=true},
  escribe(c,w,X,Z){for(const q of f)c.pie(q.s,w,{x:q.s*(q.x-X)-.098,z:q.z-Z,y:q.h,gira:.20,punta:q.k>=0?.42*sin(PI*q.k):0})}}
}
export function crearPalista(){
 const pies=crearPies(),B=new T.Vector3(),F=new T.Vector3(0,1,0),N=new T.Vector3(),P=new T.Vector3()
 const q={x:-.26,y:.98,z:.36,cx:0,cz:0,vx:0,sa:0,sv:0,rev:0,peso:1,tenso:0,esc:1,izq:null,bola:[0,1,1],mira:1,abre:0,cierra:0,cara:null,golpe:9}
 let ty=0,tx=0,tz=0,lado=0,fondo=0,baja=0,bal=0
 function pon(dt,d){
  Object.assign(q,d);const rx=q.x+.26,sw=lim(q.sa/4.5,-1,1),w=q.peso;pies.avanza(dt,q.cx,q.cz,q.vx,.055+.045*q.tenso)
  ty=hacia(ty,w*lim(.80*rx+.30*sw+.25*max(0,q.z-.45),-.62,.80),15,dt);tz=hacia(tz,w*lim(-.40*rx-q.vx*.035,-.32,.32),12,dt);tx=hacia(tx,w*(.14+.12*q.tenso+.55*lim(q.z-.42,0,.6)+.10*max(0,sw)-.10*lim(q.y-1.35,0,.5)),13,dt)
  lado=hacia(lado,w*lim(rx*.14,-.055,.055),12,dt);fondo=hacia(fondo,w*lim((q.z-.40)*.28,-.03,.11),12,dt);baja=hacia(baja,w*(.022+.034*q.tenso+.05*lim(1.0-q.y,0,.3)),13,dt);bal=hacia(bal,sw,14,dt)
 }
 function guion(c,dt){
  const w=q.peso,e=q.esc;pies.escribe(c,1,q.cx,q.cz)
  c.tx+=tx;c.ty+=ty;c.tz+=tz;c.lado+=lado;c.fondo+=fondo;c.baja+=baja;c.cadera+=.35*ty
  if(q.mira>0){const [bx,by,bz]=q.bola,d=max(.35,hypot(bx,bz));c.mira(lim(atan2(bx,max(.05,bz))-ty*.4,-1.1,1.1),lim(atan2(1.08*e-by,d),-.5,.55),.95*q.mira);c.hy-=ty*.5}
  if(w>.01){
   // El mango va hacia el hombro; la goma mira a la red, tapada si se lifta y abierta si se corta.
   const cae=lim(-.055*q.sa-.05,-.42,.40);N.set(-lim(q.sv,-4,4)*.05*-1,cae,1).normalize();B.set(q.x,q.y,q.z)
   F.set(q.x+.12*e,q.y-.74*e,0);if(F.y<.10)F.y=.10;F.addScaledVector(N,-F.dot(N)).normalize();N.applyAxisAngle(F,PI*q.rev);P.copy(B).addScaledVector(F,-LARGO*e)
   c.enRaiz(-1,w,[P.x,P.y,P.z],[F.x,F.y,F.z],[N.x,N.y,N.z],[mez(.75,1,q.rev),mez(-.70,-.25,q.rev),-.35],{agarre:1,estira:.42})
  }
  const [bx,by,bz]=q.bola
  if(q.izq==='sostiene')c.enRaiz(1,1,[bx,by-.052*e,bz-.055*e],[0,.10,1],[0,1,0],[.7,-.8,-.2],{agarre:.10,estira:.25})
  else if(q.izq==='lanza')c.enRaiz(1,q.sube??1,[bx*.6+.10,min(by-.05,1.22*e),bz-.10],[0,.55,.85],[0,.85,-.4],[.7,-.8,-.2],{agarre:.02,estira:.2})
  else if(w>.01)c.libre(1,.88*w,[.60+.10*q.tenso,-.46+.16*bal,.46-.22*bal],[.10,.25,1],[-.35,-1,.2],[.8,-.5,-.5],{agarre:.10})
  // Morder el labio al esperar, apretar al dar.
  const g=q.golpe<.26?sin(PI*q.golpe/.26):0;c.aprieta+=.55*g*lim(abs(q.sa)/3,0,1);c.ceja+=.18*q.tenso-.35*g
  q.cara?.(c)
 }
 return {q,pon,guion,pies,suelta(){pies.suelta();ty=tx=tz=lado=fondo=baja=bal=0}}
}
