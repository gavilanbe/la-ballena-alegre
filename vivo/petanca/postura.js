// El cuerpo de quien tira a la petanca, para cualquiera: sopesar la bola, el péndulo del brazo, soltarla,
// y luego empujarla con el cuerpo mientras rueda. Ejes propios: x a su izquierda, z hacia delante; `e` es su talla.
const {sin,cos,min,max,abs,PI,exp}=Math
const mez=(a,b,f)=>a+(b-a)*f,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),lim=(v,a,b)=>max(a,min(b,v))
export const SUELTA=.105,PALMA=[0,-.084,.048]
export function crearTirador(e=1){
 const S={ag:0,inc:0,gi:0,la:0,ve:0,nu:0,ld:0,pu:0,di:0,th:1,rd:0,D:[-.19,.60,.10],I:[.2,.56,.08],w:0,wi:0,palma:0,sube:0},hacia=(k,m,r,dt)=>S[k]+=(m-S[k])*(1-exp(-r*dt))
 const pend=(th,L=.40)=>[-.185+.05*max(0,sin(th)),.90-L*cos(th),.03+L*sin(th)]
 // o: {que, t, f (cuánto atrás, 0..1), ef (hacia dónde la empuja, -1..1), gira (cabeza a los lados), baja (cabeza abajo), tension}
 function avanza(dt,o){
  const {que,t=0,f=0,ef=0,gira=0,baja=0,tension=0}=o,R=k=>k;let ag=0,inc=0,gi=0,la=0,nu=baja*.35,ld=0,pu=0,di=0,w=0,wi=0,palma=0,r=12,D=S.D,I=S.I,rx=0,forma='cuenco'
  S.sube=0
  if(que==='pesa'){const a=t*5.4,b=max(0,sin(a));w=1;wi=.85;palma=1;ag=.07+.05*(1-b);inc=.06;D=[-.19,.80-.05*max(0,-sin(a))+.012*b,.30];I=[.235,.60,.06];S.sube=.085*b*(sin(a)>0?1:0);nu+=.06-.05*b;rx=.10}
  else if(que==='carga'){const th=mez(1.02,-1.12,f);S.th=th;w=1;wi=1;ag=.30+.12*f;inc=.24+.20*f;gi=.06-.30*f;la=-.03;D=pend(th,.42);rx=PI/2-th;I=[.24,.66+.16*f,-.02+.30*f];di=.08*f;r=20;nu+=-.14-.12*f;D[0]-=.03*f}
  else if(que==='suelta'){const u=min(1,t/.30),th=t<SUELTA?mez(S.th0??-1.1,.98,(t/SUELTA)**1.5):mez(.98,2.25,suave((t-SUELTA)/.22));S.th=th;w=1;wi=1;ag=mez(.34,.02,suave(u*1.3));inc=mez(.40,.14,u);gi=mez(-.2,.24,suave(u*1.4));D=pend(th,.44);rx=PI/2-th;I=[.26,.62,-.22*suave(u*1.5)];pu=.42*sin(PI*min(1,t/.42));r=t<.13?60:26;nu+=-.12;forma=t<SUELTA?'cuenco':'abierta';S.th0??=-1.1}
  else if(que==='sigue'){const v=.5+.5*sin(t*11),k=suave(t/.35);w=1;wi=1;ag=.10+.16*abs(ef)+.05*tension;inc=.12+.12*tension;la=-ef*.17;ld=ef*.05;gi=ef*.20;forma='abierta';D=[mez(-.16,-.20,k)+ef*.15,mez(1.14,.84,k)+.03*v*tension,.33];I=[.19+ef*.15,mez(.70,.84,k)+.03*(1-v)*tension,.31];rx=-1.15;di=.30*k;r=11;pu=.10*tension*v}
  else if(que==='mide'){ag=.92;inc=.36;w=1;wi=1;D=[-.10,.20,.40];I=[.17,.38,.20];rx=.5;forma='pinza';nu+=.10;r=8}
  else if(que==='mira'){const k=tension;w=.75*k;wi=.75*k;ag=.05+.16*k;inc=.04+.22*k;D=[-.13,.50,.20];I=[.13,.50,.20];rx=1.1;forma='reposo';la=-ef*.08;r=7}
  hacia('ag',ag,r,dt);hacia('inc',inc,r,dt);hacia('gi',gi,r,dt);hacia('la',la,r*.8,dt);hacia('nu',nu,10,dt);hacia('ld',ld,r*.7,dt);hacia('pu',pu,24,dt);hacia('di',di,14,dt);hacia('ve',gira*.75-S.gi*.7,9,dt)
  hacia('w',w,que==='carga'||que==='suelta'?30:10,dt);hacia('wi',wi,9,dt);hacia('palma',palma,14,dt);hacia('rd',rx,r*1.2,dt);const q=1-exp(-r*1.4*dt);for(let i=0;i<3;i++){S.D[i]=mez(S.D[i],D[i],q);S.I[i]=mez(S.I[i],I[i],1-exp(-min(r,14)*dt))}
  const d=[...S.D],z=[...S.I],pr=S.palma,wd=S.w,wz=S.wi,g=S.rd,di2=S.di
  return {agacha:S.ag,inclina:S.inc,giro:S.gi,ladea:S.la,lado:S.ld,nuca:S.nu,vuelve:S.ve,pies:[{punta:S.pu,y:.05*S.pu},{punta:S.pu,y:.05*S.pu}],
   mano:s=>s<0?(wd>.02?{k:wd,x:d[0]*e,y:d[1]*e,z:d[2]*e,rx:g,rz:-PI*pr,forma,fuera:mez(.55,.8,pr),alza:-.45}:null):(wz>.02?{k:wz,x:z[0]*e,y:z[1]*e,z:z[2]*e,rx:que==='sigue'?-1.15:.2,rz:di2*.5,forma:que==='sigue'?'abierta':'reposo',fuera:.7,alza:-.4}:null)}
 }
 return {S,avanza,empieza(){S.th0=S.th},listo(){S.w=S.wi=0;S.th0=null}}
}
