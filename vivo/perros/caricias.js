// Acariciar a un perro. Te huele la mano, y a partir de ahí manda el sitio: cada uno tiene el suyo, y cuando
// aciertas se le dispara la pata sola. Se va entregando: de pie, sentado, tumbado y panza arriba. Al final, lametón.
import * as T from 'three'
import {crearEscena} from '../escena.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random}=Math
const suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v))
const POSTURA=['pie','sienta','tumba','panza'],HASTA=[.20,.45,.70,1]
let escena=null
export function crearCaricias(K,M,d,{nueva=true,amo,al}={}){
 const {G}=d,{C,r,e}=G,esc=escena||=crearEscena(K,{clase:'jPerro',salir:()=>K.soltar()}),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3()
 const s={fase:'va',t:0,c:.12,centro:.12,dir:1,ap:false,solo:false,baja:0,vel:0,roce:0,gusto:nueva?0:.12,patea:0,nivel:0,raton:null,T:0,pt:0,rt:0,mt:0},cara={ceja:0,contenta:0,aprieta:0,pasma:0,cierra:0,risa:0}
 // De qué lado queda quien juega: a su izquierda (1) o a su derecha (-1). El perro se pone de costado.
 const a0=atan2(K.p.x-G.p.x,K.p.z-G.p.z),lado=sin(a0-G.g)>=0?1:-1;G.lado=lado
 const gd=a0-lado*PI/2,x0=K.p.x,z0=K.p.z,ap=.30+r.R*1.05,P=[G.p.x+sin(a0)*ap,G.p.z+cos(a0)*ap],gy=a0+PI
 const pasa=f=>{s.fase=f;s.t=0},pon=(o,dt,k=8)=>{for(const n in cara)cara[n]=M.hacia(cara[n],o[n]||0,k,dt)}
 const pulsa=q=>{if(s.fase!=='mima')return;s.ap=true;s.solo=!q;if(q)s.raton=q;else s.centro=s.c},rostro=()=>K.player.head.getWorldPosition(v2)
 const suena=(id,o={})=>M.sonar(id,{x:G.p.x,z:G.p.z,...o})
 return {s,escena:esc,despeja:1,
  abrir(){G.calma();G.para();G.postura=G.s.tumba>.5?'tumba':'pie';esc.abrir({pulsa,suelta(){s.ap=false},mueve(q){s.raton=q},tecla:t=>{if(/^(Space|Enter|KeyE)$/.test(t))pulsa(null)},levanta(){s.ap=false}});M.desdeAqui()},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const t=s.t+=dt,p=K.p;s.T+=dt;let ofrece=0
   if(s.fase==='va'){
    const u=suave(t/.5);p.x=mez(x0,P[0],u);p.z=mez(z0,P[1],u);if(t<.5&&hypot(P[0]-x0,P[1]-z0)>.12)K.anda(1.2,dt);G.g+=M.vuelta(gd-G.g)*(1-exp(-6*dt));C.menea=.6;C.orejas=.6;G.ojo=rostro;pon({contenta:.6,ceja:.4},dt);if(t>.7)pasa(nueva?'huele':'mima')}
   else if(s.fase==='huele'){// Primero, la mano: que la huela.
    ofrece=suave(t/.3)*(1-suave((t-1.15)/.3));G.g=gd;G.ojo=()=>M.mano('yo',0).getWorldPosition(v3);C.avanza=.035*ofrece;C.baja=.25*ofrece;C.orejas=t<.9?.8:-.2;C.menea=t>.9?1:.25;C.ceja=.5;if(t<1&&(s.sn=(s.sn||0)-dt)<0){s.sn=.17;suena('olisqueo',{tono:r.voz*(.95+.1*random())})}
    if(t>1&&!s.la){s.la=true;suena('lametea');C.lengua=.8;C.boca=.3}pon({ceja:1,contenta:t>1?1.3:.5,pasma:t>1?0:.15},dt);if(t>1.35){delete C.avanza;delete C.baja;delete C.lengua;delete C.boca;pasa('mima')}}
   else if(s.fase==='mima'){
    G.g+=M.vuelta(gd-G.g)*(1-exp(-6*dt));const arriba=s.nivel===3,F=arriba?.52:d.f.gusto;let quiere=s.c
    if(s.ap){
     if(s.solo||!s.raton){// Con la tecla la mano va sola: recorre el lomo y se queda más rato donde más le gusta.
      const c=exp(-(((s.centro-F)/.15)**2));s.centro+=s.dir*dt*(.46-.41*c);if(s.centro>.92)s.dir=-1;if(s.centro<.06)s.dir=1;quiere=lim(s.centro+.09*sin(s.T*12),0,1)}
     else{const a=G.lomo(0,v1).clone().project(K.camera),b=G.lomo(1,v2).project(K.camera),dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1;quiere=lim(((s.raton.x-a.x)*dx+(s.raton.y-a.y)*dy)/l,0,1)}}
    s.baja=M.hacia(s.baja,s.ap?1:0,s.ap?15:8,dt);const c0=s.c;s.c+=lim((quiere-s.c)*min(1,18*dt),-3.4*dt,3.4*dt);s.vel=M.hacia(s.vel,abs(s.c-c0)/dt,11,dt)
    const roza=s.baja>.6?min(1,s.vel/.45):0,justo=exp(-(((s.c-F)/.17)**2));s.roce=M.hacia(s.roce,roza,8,dt);s.gusto=min(1,s.gusto+roza*(.050+.125*justo)*(nueva?1:1.25)*dt)
    s.patea=M.hacia(s.patea,s.roce*justo>.42?1:0,s.ap?6:3.5,dt)
    const n=HASTA.findIndex(h=>s.gusto<h);s.nivel=n<0?3:n;G.postura=POSTURA[s.nivel]
    if(s.nivel!==s.antes){if(s.antes!=null){suena('gemido',{tono:r.voz*(.72+.05*s.nivel),fuerza:.5});if(s.nivel===3)M.luego(.28,()=>suena('pinaSuelo',{tono:.7,fuerza:.6}))}s.antes=s.nivel}
    const q=s.gusto,m=s.roce,k=s.patea;Object.assign(C,{menea:lim(.25+.75*q+.3*k,0,1),ritmo:8+8*q,cola:s.nivel>1?.25:.75,orejas:mez(.2,-.35,m),parpa:lim(.18*q+.62*m*(.35+.65*justo),0,.97),lengua:.25*q+.65*k,boca:.10+.22*q+.12*k,ladea:lado*(.10*m+.26*k*(s.c<.4?1:.35)),mk:m*.9,rasca:k*(s.nivel===3?1:s.nivel===0?.55:.8),ceja:.25+.4*k,avanza:.012*m,jadea:s.ap?0:.35*q});G.s.mano=s.c;G.cab=.16*m*(s.c<.35?1:.3);G.ojo=m>.3?null:rostro;C.gira=s.nivel===3?1:0
    // La pata contra el suelo, y pelillos al aire.
    if(k>.5&&(s.pt-=dt)<0){s.pt=.203;suena('patita',{fuerza:.55+.35*q,tono:r.voz*.95})}if(m>.3&&(s.rt-=dt)<0){s.rt=.21;suena('rascado',{fuerza:.5+.4*m,tono:.92+.14*random()})}
    if(m>.4&&(s.mt-=dt)<0){s.mt=r.pelo?.13:.3;G.lomo(s.c,v1);M.motas(v1,{n:r.pelo?2:1,color:[r.cuerpo(.5,PI/2),r.cuerpo(.5,-PI/2)],vel:.22,sube:.28,cae:.22,roza:1.6,dur:1.2,tam:.011,crece:1.3,alfa:.85})}
    if(s.gusto>=1){s.ap=false;pasa('feliz');esc.pista(null)}
    esc.ensenaSi(s.ap||s.gusto>.35?null:'acaricia',dt,.7)
    pon({contenta:.7+.8*q,ceja:.3+.5*k,risa:.65*k,cierra:.25*k},dt)}
   else if(s.fase==='feliz')feliz(t,dt)
   if(s.fin)return 'idle'
   p.y=M.suelo(p.x,p.z);K.rumbo+=M.vuelta(gy-K.rumbo)*(1-exp(-11*dt))
   // La mano sobre él; la otra, en la rodilla. En el lametón, las dos delante de la cara.
   const w=s.fase==='va'?suave(t/.5):1,b=s.baja,q=s.fase==='huele'||ofrece?G.nariz(v1):G.lomo(s.c,v1),o=M.enMi(q.x,q.y,q.z),L=s.lame||0,alto=r.h>.26?.12:0,sac=s.fase==='mima'?1:0
   const hx=mez(mez(-.13,.0,sac),o[0],max(b,ofrece)),hy=mez(mez(.36,.50+alto*.5,sac),o[1]+(ofrece?-.05:.010),max(b,ofrece)),hz=mez(mez(.28,.30,sac),o[2]-(ofrece?.075:.052),max(b,ofrece))
   M.cuerpo({agacha:(.94-.10*L)*w,inclina:(.52-alto*1.5+.12*b)*(1-L)*w+.10*L,nuca:(.04+.05*b)*(1-L)*w-.07*L,giro:(.06+.18*b-.12*(s.c-.5)*b)*w*(1-L),ladea:.05*b*(.5-s.c)+.06*sin(s.T*9)*L,cara,vista:M.vista(G.p.x+sin(G.g)*r.L*.4,G.p.y+r.h+r.R,G.p.z+cos(G.g)*r.L*.4),
    mano:a=>L>.05?{k:w,x:a*mez(a<0?-hx:.20,.17,L),y:mez(a<0?hy:.30,.62+.03*sin(s.T*13+a),L),z:mez(a<0?hz:.22,.27,L),rx:-1.9,rz:a*.3,forma:'abierta',fuera:.7,alza:-.2}:a<0?{k:w,x:hx,y:hy,z:hz,rx:ofrece?-1.45:-1.62,rz:.10,forma:ofrece?'reposo':b>.5?'cuenco':'reposo',fuera:.55,alza:-.45}:{k:w,x:.20,y:.29,z:.22,rx:-1.0,forma:'reposo',fuera:.9,alza:-.3}})
   return 'idle'},
  encuadrar(q,dt){const al=K.camera.aspect<1,f=s.fase==='feliz',g=r.h/.22;if(s.cam==null)s.cam=M.despejado(G.p.x,G.p.z,gy+PI+.50*lado,2.6)
   if(f&&s.t>.5&&s.cam2==null){const a=M.vuelta(s.cam-gy);s.cam2=M.despejado(K.p.x,K.p.z,gy+(a>0?1:-1)*1.72,2.3)}
   M.encuadre({x:mez(K.p.x,G.p.x,f?.42:.62),z:mez(K.p.z,G.p.z,f?.42:.62),y:f?(al?.62:.57):(al?.46:.42)+.06*(g-1),giro:s.cam2??s.cam+.05*sin(K.t*.35),alto:al?.16:.12,dist:f?(al?2.75:2.15):(al?2.55:1.95)*(.82+.18*g),fov:al?46:40,dt,k:f?3.6:4.2})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();G.calma();G.cab=0;s.lame=0}
 }
 // Se levanta de un brinco, se sacude entero y va derecho a la cara.
 function feliz(t,dt){
  s.baja=M.hacia(s.baja,0,9,dt);G.ojo=rostro
  if(!s.f1){s.f1=true;G.calma();G.cab=0;G.postura='pie';G.brinca(.10*e,.30);suena('guau',{tono:r.voz*1.08})}
  if(t>.34&&!s.f2){s.f2=true;suena('sacudida',{tono:mez(1,r.voz,.5)});G.lomo(.5,v1);M.motas(v1,{n:r.pelo?16:9,color:['#b98a55','#d9c39a',r.cuerpo(.5,PI/2)],vel:.9,sube:.6,cae:2.6,roza:1.2,dur:.8,tam:.014,crece:1,alfa:.9})}
  C.sacude=t>.34&&t<.98?1:0;C.menea=1;C.ritmo=17;C.cola=.9;C.orejas=t>1?-.3:0
  const x=G.p.x+cos(0)*0,z=G.p.z
  if(t>1){// De frente a ti, a la distancia de su hocico.
   const g=atan2(K.p.x-x,K.p.z-z),l=r.L*.5+r.cuello*.75+r.c*(.9+r.hl/r.c)+.10;G.g+=M.vuelta(g-G.g)*(1-exp(-13*dt));const D=G.dist();if(abs(D-l)>.01){const k=(l-D)*(1-exp(-10*dt))/D;G.p.x+=(G.p.x-K.p.x)*k;G.p.z+=(G.p.z-K.p.z)*k}}
  const n=(t-1.22)/.36;if(n>=0&&n<3){const i=n|0;if(i!==s.lam){s.lam=i;const falta=max(.05,.66-(r.h+r.cuello+r.R*.55+r.c*.6));G.brinca(falta*(.92+.16*random()),.34);M.luego(.12,()=>{suena('lametea',{fuerza:1.3,tono:mez(1,r.voz,.6)});K.golpe(.012)})}}
  C.lengua=t>1.1&&t<2.5?1:.3;C.boca=t>1.1&&t<2.5?.5:.15;C.parpa=t>1.2&&t<2.4?.5:0;C.zarpa=0
  s.lame=suave((t-1.18)/.16)*(1-suave((t-2.35)/.3));if(t>1.25&&!s.ri){s.ri=true;M.sonar('risita',{fuerza:.9})}if(t>1.0&&!s.hall){s.hall=true;al?.()}
  pon(s.lame>.2?{cierra:1,risa:1,contenta:1.6,aprieta:.3}:{contenta:1.5,ceja:.4,risa:.4},dt,14)
  if(t>2.95)s.fin=true}
}
