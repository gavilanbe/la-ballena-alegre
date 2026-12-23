// Volcarle la colchoneta a alguien: se llega a hurtadillas, se empuja por debajo a compás hasta que pasa… y luego
// hay que esperar a ver por dónde sale. La colchoneta y quien va encima las lleva su oficio (gente/oficios/mar.js).
import {crearEscena} from '../escena.js'
import {enPantalla} from '../ratos/agua.js'
import {empujar,VUELCO} from '../gente/oficios/mar.js'
import {calar,CALADO} from './calado.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
// `ALZA`: lo que le cubre. No toca fondo, pero quién lo ve.
const LADO=.74,FIN=5.0,ALZA=.66
let escena=null
export function crearVuelco(K,M,o,{al}={}){
 const mar=M.mar,G=M.gentio.G,q=o.s,esc=escena||=crearEscena(K,{clase:'jGuerra',salir:()=>K.soltar()}),x0=K.p.x,z0=K.p.z,alta=()=>K.camera.aspect<1
 const s={fase:'va',t:0,T:0,ocio:0,n:0,emp:-1,cala:-1,g0:K.rumbo},cara={ceja:0,contenta:0,aprieta:0,pasma:0,cierra:0,risa:0,hincha:0,sesga:0}
 const pon=(c,dt,k=12)=>{for(const n in cara)cara[n]=M.hacia(cara[n],c[n]||0,k,dt)}
 // Dónde está la colchoneta, hacia dónde mira, y el lado por el que se le llega.
 const tabla=()=>{const m=o.tabla?.actor.root||o.actor.root;return {x:m.position.x,z:m.position.z,g:o.tabla?.g??o.g??m.rotation.y}}
 const t0=tabla(),l=(x0-t0.x)*cos(t0.g)-(z0-t0.z)*sin(t0.g)>0?1:-1
 const D=Math.max(.35,min(1.3,hypot(x0-t0.x-cos(t0.g)*l*LADO,z0-t0.z+sin(t0.g)*l*LADO)/2.1))
 // La cámara, de lado y por los pies de la colchoneta: desde ahí se les ve la cara a los dos.
 const hacia0=atan2(-cos(t0.g)*l,sin(t0.g)*l),v=K.camera.getWorldDirection(new M.T.Vector3()),cam=atan2(v.x,v.z),ojo=[1,-1].sort((a,b)=>abs(M.vuelta(hacia0+a*1.44-t0.g-PI))-abs(M.vuelta(hacia0+b*1.44-t0.g-PI)))[0],giro=hacia0+ojo*1.44
 // Y ella se planta un poco abierta hacia la cámara: `ABRE`. Lo que hacen las manos se cuenta desde la colchoneta.
 const ABRE=-ojo*.46,ca=cos(ABRE),sa=sin(ABRE),desde=q=>({...q,x:q.x*ca-q.z*sa,z:q.x*sa+q.z*ca,ry:(q.ry||0)-ABRE})
 function empuja(){s.ocio=0;if(s.fase!=='juega'||q.v>=0||s.emp>=0&&s.emp<.17)return;s.emp=0;s.n++}
 const moja=()=>{s.cala=0;K.mojar(1);M.golpe(.06);M.sonar('chof',{fuerza:.8});enPantalla(M,alta()?9:14)}
 const yo={s,escena:esc,despeja:1,
  abrir(){esc.abrir({pulsa:empuja,tecla:t=>{if(/^(Space|Enter|KeyE)$/.test(t))empuja()}});M.desdeAqui();if(abs(M.vuelta(giro-cam))>1.35)M.ojoNuevo=true},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt,b=tabla(),X=b.x+cos(b.g)*l*LADO,Z=b.z-sin(b.g)*l*LADO,frente=atan2(b.x-X,b.z-Z);s.T+=dt
   if(o.fuera){M.luego(0,()=>{if(K.activo?.motor===yo)K.soltar()});M.cuerpo(null);return 'idle'}
   if(s.fase==='va'){// Nadando sin hacer ruido.
    const u=sv(t/D),dx=X-x0,dz=Z-z0;p.x=mez(x0,X,u);p.z=mez(z0,Z,u);p.y=M.suelo(p.x,p.z);K.anda(u<1?min(1.5,hypot(dx,dz)/D):0,dt);const r=u<.7&&hypot(dx,dz)>.5?atan2(dx,dz):frente;K.rumbo+=M.vuelta(r-K.rumbo)*(1-exp(-9*dt));M.cuerpo({cara});pon({sesga:.8,contenta:.9},dt);if(t>=D){s.fase='juega';s.t=0}return 'idle'}
   p.x=X;p.z=Z;p.y=max(M.suelo(X,Z),mar.altura(X,Z)-ALZA);K.anda(0,dt);K.rumbo+=M.vuelta(frente+ABRE-K.rumbo)*(1-exp(-14*dt))
   const h=mar.altura(X,Z)-p.y,f=q.v,ro=f<0||f<VUELCO.VUELTA?q.ro:PI,c={hacePie:true,cara,agacha:.10+.02*sin(s.T*2.1),inclina:.16,nuca:-.10,giro:0};let car
   if(s.emp>=0){const a=s.emp,e=s.emp+=dt;if(a<.07&&e>=.07){empujar(o,G,p,{al,moja,abre:-ABRE*.9});M.golpe(.012+.01*s.n);M.sonar('charco',{fuerza:.45,tono:1.1})}if(e>=.34)s.emp=-1}
   const em=s.emp>=0?tramo(s.emp,0,.09,.12,.34):0
   if(f<VUELCO.VUELTA){// Las manos, por debajo del borde, van con él.
    s.ocio+=dt;if(f<0)esc.ensenaSi(s.emp>=0||s.n>3?null:'toca',dt,s.n?1.2:.75);else esc.ensenaSi(null)
    const chist=s.n?0:tramo(t,.02,.16,.72,.92),w=min(ro,PI*.62),suelta=sv((ro-1.35)/.5),sube=f>=0?1:0
    c.agacha+=.34*(1-em)*(s.emp>=0?1:0)-.20*em+.10*(1-sube)-.22*sube;c.inclina+=-.16*em-.24*suelta;c.nuca-=.10*chist;c.vuelve=mez(-ABRE*.55,-ojo*.80,chist)
    c.mano=k=>{const y=h+.035+.31*sin(w)-.05*(s.emp>=0?1-em:0),z=LADO-.31*cos(w)-.07;return chist>.02&&k<0?{k:1,x:mez(-.16,-.015,chist),y:mez(y,1.085,chist),z:mez(z,.315,chist),rx:mez(-1.5,-2.75,chist),forma:'reposo',fuera:.9,alza:-.1}:{k:1,x:k*mez(.17,.26,suelta),y:mez(y,1.42,suelta),z:mez(z,.30,suelta),rx:mez(-1.35,-2.5,suelta),forma:suelta>.3?'abierta':'cuenco',fuera:.8,alza:-.2}};{const f=c.mano;c.mano=k=>desde(f(k))}
    car=sube?{risa:1,contenta:1.4,ceja:.8}:chist>.3?{sesga:1,contenta:1.1,ceja:.3}:{sesga:.7,contenta:1+.3*em,aprieta:.6*em,risa:s.n>1?.4:0}}
   else{
    esc.ensenaSi(null)
    // ¿Por dónde sale? … Y a reírse, hasta que deja de tener gracia.
    const busca=tramo(f,1.22,1.42,VUELCO.SALE,VUELCO.SALE+.12),bote=tramo(f,VUELCO.SALE,VUELCO.SALE+.08,VUELCO.SALE+.16,VUELCO.SALE+.34),ja=tramo(f,VUELCO.SALE+.20,VUELCO.SALE+.40,VUELCO.DEVUELVE-.10,VUELCO.DEVUELVE+.12),oh=tramo(f,VUELCO.DEVUELVE-.05,VUELCO.DEVUELVE+.10,VUELCO.LLEGA,VUELCO.LLEGA+.05),B=abs(sin(s.T*8.6))
    c.agacha+=-.10*bote+.10*busca+.07*ja*B+.12*oh;c.inclina+=.16*busca-.30*bote-.12*ja-.18*oh;c.nuca+=.14*busca-.12*bote-.16*ja*B-.10*oh;c.tuerce=.16*busca*sin(s.T*2.6)+.06*ja*sin(s.T*4.3);c.giro=.12*ja*sin(s.T*2.1);c.vuelve=-ABRE*.7*(1-ja)-ojo*.38*ja
    c.mano=k=>{const risa=k<0?{x:-.06,y:1.03,z:.27,rx:-2.6,forma:'reposo'}:{x:.20,y:h-.04,z:.20,rx:-1.2,forma:'abierta'},w0={x:k*(.30+.03*sin(s.T*2+k)),y:h+.02,z:.30,rx:-1.35,forma:'abierta'},w1={x:k*.24,y:1.12,z:.32,rx:-2.5,forma:'abierta'},m=max(bote,oh),x=n=>mez(mez(w0[n],risa[n],ja),w1[n],m);return {k:1,x:x('x'),y:x('y'),z:x('z'),rx:x('rx'),forma:ja>.5?risa.forma:'abierta',fuera:.85,alza:-.2}}
    car=busca>.4?{ceja:1,pasma:.18,contenta:.35}:bote>.3?{pasma:.9,ceja:1.2}:oh>.3?{pasma:.8,ceja:1}:{risa:1,contenta:1.6,cierra:.55*ja*B}
    if(!s.ji&&f>VUELCO.SALE+.24){s.ji=true;M.sonar('risita',{fuerza:.9})}
    if(s.cala>=0){const a=s.cala;s.cala+=dt/CALADO;const w=calar(c,a,s.T,l);car=w.cara;if(w.sacude>.4&&(s.go=(s.go||0)-dt)<0){s.go=.04;const A=s.T*44;M.motas({x:p.x+(random()-.5)*.3,y:p.y+1.15,z:p.z},{n:2,color:['#ffffff','#eafcff'],vel:1.5,sube:.7,cae:6,dur:.45,tam:.016,suave:0,ancho:.06,alfa:.9,dir:[sin(A),cos(A)*.4]})}if(s.cala>=1)s.cala=-1}
    if(f>=FIN&&!s.ya){s.ya=true;M.luego(0,()=>{if(K.activo?.motor===yo)K.soltar()});M.gesto('yo','risa',1.4)}}
   if(q.v<0&&s.n&&q.harta>0&&!s.ya){s.ya=true;M.luego(0,()=>{if(K.activo?.motor===yo)K.soltar()})}
   pon(car,dt,s.cala>=0?22:14);c.vista=null;M.cuerpo(c);return 'idle'},
  encuadrar(_,dt){
   const v=alta(),b=tabla(),f=q.v,Y=mar.NIVEL??-.07;s.le=M.hacia(s.le||0,f>=VUELCO.VUELTA?1:0,2.4,dt);const x=mez(b.x,K.p.x,.40-.12*s.le),z=mez(b.z,K.p.z,.40-.12*s.le)
   M.encuadre({x,z,y:Y+(v?.16:.27)-K.p.y,giro:v?mez(hacia0+ojo*1.12,hacia0+ojo*.52,s.le):giro,alto:v?.26:.21,dist:v?mez(3.75,4.0,s.le):2.75,fov:v?50:42,dt,k:3.6})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente()}
 }
 return yo
}
