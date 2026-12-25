// Lo que se ve al llegar cuando nadie juega: quien lo propone ya está contando contra la pared, en alto y con los ojos tapados,
// y de vez en cuando se vuelve y te llama. Así se entiende de lejos, y sin leer, a qué se juega aquí.
import {sin,cos,abs,hypot,hacia} from './comun.js'
import {NUM,ESCALA,cuentaOjos} from './quien.js'
export function crearEspera(S,F,puede){
 const B=S.base,contra=B.g,cara=F.puesto.rumbo,s={f:'cuenta',t:.4,n:6,k:0,veces:0,finge:null,mira:0},pose={mano:null,cara:{}}
 // Su puesto es la propia base, a un paso de la pared (más pegado no llega andando): de cara a ella mientras cuenta, y a quien llega cuando llama.
 const puesto={x:B.x-sin(B.g)*.30,z:B.z-cos(B.g)*.30,get rumbo(){return s.f==='cuenta'?contra:cara}}
 const deCero=()=>{s.f='cuenta';s.n=6;s.t=.4;s.veces=0}
 // Alguien «escondido» a la vista de todo el mundo, si anda libre: es la otra media explicación.
 function finge(M,r,d){
  const q=S.finge;if(!q)return;const b=M.vecino(q.i)
  if(s.finge&&(M.dueno(q.i)!==F.id||!b.orden?.espera)){s.finge=null;M.pose(q.i,null);return}
  const R=S.rincones[q.rincon];if(!s.finge&&d<28&&M.libre(q.i)&&!M.visto(b,40)&&(!M.enPantalla(R.x,R.z)||d>22)){M.tomar(r,[q.i]);M.plantar(q.i,R.x,R.z,{rumbo:R.g,fijo:true,mira:null});b.orden.espera=true;s.finge={r:R,encoge:0}}
  else if(s.finge&&d>40){suelta(M,r);return}
  if(s.finge&&(s.mira-=1)<0){s.mira=20;M.pose(q.i,s.finge.r.pose(s.finge))}}
 function suelta(M,r){if(!s.finge)return;const i=S.finge.i;s.finge=null;if(M.dueno(i)===F.id&&!r.activa){M.pose(i,null);M.devolver(r,[i])}}
 // Para repetir no hace falta buscar a nadie: si quien lo propone anda con otra cosa, en la base se llama a la pandilla y viene.
 const boton=(M,r)=>M.sitio({x:B.x,z:B.z,r:2.4,prio:-3,texto:'¡Otra ronda!',icono:'escondite',permite:()=>!r.activa&&!r.ocupa&&r.e.estado===2&&!(M.dueno(F.de)===F.id&&M.vecino(F.de).orden?.espera)&&S.gente.every(i=>puede(M,i)),usa:()=>M.empieza(r)})
 return {puesto,s,suelta,olvida(){s.finge=null;s.k=0;deCero()},
  avanza(dt,M,r){
   const {K}=M,i=F.de,b=M.vecino(i),o=b.orden,d=M.dist(b.p);if(abs(d-(s.d??d))>4)deCero();s.d=d   // llegando de golpe (desde el plano), cuenta desde el principio
   s.boton||=boton(M,r);if((s.reloj=(s.reloj||0)-dt)<0){s.reloj=.3;finge(M,r,M.dist(B))}
   if(M.dueno(i)!==F.id||!o?.espera||M.hablaCon(i)||r.ocupa||d>46||hypot(b.p.x-puesto.x,b.p.z-puesto.z)>.7){if(s.k){s.k=0;M.pose(i,null)}r.suyo=false;if(d>46)deCero();return}
   // Contigo delante no cuenta: se da la vuelta y te mira.
   if(d<6.3&&s.f==='cuenta'){s.f='llama';s.t=0}
   s.t+=dt;r.suyo=s.f==='cuenta';o.rumbo=r.suyo?contra:d>5.5?cara:o.rumbo;if(r.suyo){o.fijo=true;o.mira=null}
   if(s.f==='cuenta'){
    r.seña=6;if(o.accion==='wave')o.accion='idle'
    if(s.t>1.15){s.t=0;if(++s.n>10){s.f='llama';s.n=0;r.seña=0;if(s.veces++<2)r.llamado=false}
     else if(d<24&&!K.activo&&!K.panel){
      // Los números se leen si se ve a quien cuenta. Tras una pared o a tu espalda solo se oyen, y de cerca: en pantalla no se sabría de quién son.
      const ve=M.enPantalla(b.p.x,b.p.z,1.1)&&M.seVe(b.p.x,b.p.z,1.1)
      if(ve)M.dice(i,NUM[s.n-1],{dur:.9,clase:'cuenta'})
      if(ve||d<14)M.sonar('xilo',{x:b.p.x,z:b.p.z,y:1,tono:2**(ESCALA[s.n-1]/12),fuerza:.4})}}}
   else if(s.t>5.5&&d>7){s.f='cuenta';s.t=.6;s.n=0}
   s.k=hacia(s.k,s.f==='cuenta'?1:0,s.f==='cuenta'?6:11,dt)
   if(s.k>.02)M.pose(i,cuentaOjos(pose,s.k,K.t));else if(s.k){s.k=0;M.pose(i,null)}}}
}
