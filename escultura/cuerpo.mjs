// La piel de Anahí: cabeza con orejas y cuello, brazos con sus manos y piernas.
import {sin,cos,min,max,abs,sqrt,hypot,PI,lim,mez,paso,camp,smin,smax,une,quita,corta,bola,huevo,caja,hueso,tubo,torneado,mueve,gira} from './sdf.mjs'
import {INDICE as B,HUESOS,HOMBRO,MUSLO,L,BRAZO,PIERNA,CADERA,DEDOS,PULGAR} from './huesos.mjs'
export const CABEZA=[0,CADERA+.706,0]
export const OJO={x:.104,y:-.013,a:.080,b:.066},BOCA={y:-.120,a:.120,sube:.046,baja:.078}

// ── Cabeza, en sus propios ejes ─────────────────────────────────────────────
const craneo=huevo(0,.045,-.022,.264,.250,.258),mandibula=huevo(0,-.072,.034,.206,.176,.200)
const barbilla=bola(0,-.196,.128,.050)
const mofletes=(x,y,z)=>bola(.112,-.092,.128,.100)(abs(x),y,z)
const puente=hueso([0,.004,.232],[0,-.046,.249],.012,.0145),punta=huevo(0,-.0565,.2630,.0195,.0175,.0175)
const aletas=(x,y,z)=>bola(.0150,-.0625,.2520,.0112)(abs(x),y,z)
const orejaFuera=gira(huevo(0,0,0,.0155,.052,.0365),[.16,.42,-.10],[.262,-.048,-.012])
const concha=gira(huevo(.016,.004,.004,.0145,.031,.0195),[.16,.42,-.10],[.262,-.048,-.012])
const helice=gira(tubo([[.006,-.022,.021],[.010,.004,.029],[.010,.032,.019],[.008,.043,-.004],[.004,.034,-.026],[.002,.008,-.033],[.002,-.018,-.026]],[.006,.0072,.0074,.0074,.007,.006,.004]),[.16,.42,-.10],[.262,-.048,-.012])
const trago=gira(huevo(.009,-.006,.024,.007,.010,.006),[.16,.42,-.10],[.262,-.048,-.012])
export const cuello=hueso([0,-.356,-.027],[0,-.190,-.018],.0545,.0675)
const nuca=huevo(0,-.12,-.12,.15,.14,.10)
// Sin orejas ni cuello: es también la superficie sobre la que se apoyan los ojos y la boca.
export const rostro=(x,y,z)=>{
 let d=smin(craneo(x,y,z),mandibula(x,y,z),.11)
 d=smin(d,mofletes(x,y,z),.075);d=smin(d,barbilla(x,y,z),.075)
 // Cuencas muy leves, para que el párpado tenga de dónde salir.
 const u=(abs(x)-OJO.x)/.074,v=(y-OJO.y)/.056
 if(z>0)d+=.0065*lim(1-u*u-v*v)**1.5
 d=smin(d,puente(x,y,z),.030);d=smin(d,punta(x,y,z),.022);d=smin(d,aletas(x,y,z),.013)
 return d
}
export function zCara(x,y){
 let z=.33
 for(let i=0;i<60;i++){const d=rostro(x,y,z);if(d<1e-5)break;z-=d*.8;if(z<0)return 0}
 return z
}
const oreja=(x,y,z)=>{x=abs(x);let d=orejaFuera(x,y,z);d=smax(d,-concha(x,y,z),.010);d=smin(d,helice(x,y,z),.007);return smin(d,trago(x,y,z),.006)}
const hueco=(x,y,z,d)=>{
 // Los huecos quedan siempre debajo de la máscara que mueve párpados y labios.
 if(z<.06)return 1
 const q=min(hypot((abs(x)-OJO.x)/(OJO.a*.80),(y-OJO.y)/(OJO.b*.80)),hypot(x/(BOCA.a*.82),(y-BOCA.y)/((y>BOCA.y?BOCA.sube:BOCA.baja)*.80)))
 return max((q-1)*.05,-(d+.034))
}
export const cabeza=(x,y,z)=>{
 const f=rostro(x,y,z)
 let d=smin(f,oreja(x,y,z),.016)
 d=smin(d,cuello(x,y,z),.045);d=smin(d,nuca(x,y,z),.06)
 return smax(d,-hueco(x,y,z,f),.003)
}
const N=(...l)=>{const o=[];let s=0;for(const [n,w] of l)if(w>.004){o.push([B[n],w]);s+=w}return o.map(([i,w])=>[i,w/s])}
const pesoCabeza=(X,Y,Z)=>{
 const y=Y-CABEZA[1],r=hypot(X,Z+.024)
 const c=paso(.128,.084,r)*paso(-.185,-.265,y),t=paso(-.275,-.335,y)*c
 return N(['cabeza',1-c],['cuello',c-t],['pecho',t])
}

// ── Brazo y mano: se modelan colgando y se giran a su sitio ─────────────────
export const enBrazo=(s,f)=>{const c=cos(BRAZO),q=sin(BRAZO);return (X,Y,Z)=>{const x=s*X-HOMBRO[0],y=Y-HOMBRO[1];return f(x*c+y*q,-x*q+y*c,Z)}}
export const enPierna=(s,f)=>{const c=cos(PIERNA),q=sin(PIERNA);return (X,Y,Z)=>{const x=s*X-MUSLO[0],y=Y-MUSLO[1];return f(x*c+y*q,-x*q+y*c,Z)}}
const W=L.brazo+L.antebrazo
const caña=torneado([[-W-.030,.0215,.0300,0,.002],[-W-.004,.0268,.0318,0,.001],[-W+.022,.0308,.0332,0,0],[-.285,.0368,.0382,.001,0],[-.245,.0418,.0428,.001,.002],[-.215,.0428,.0432,0,.001],[-.192,.0415,.0420,0,-.001],[-.165,.0420,.0418,0,0],[-.11,.0450,.0440,0,0],[-.05,.0480,.0470,0,0],[.02,.0470,.0460,0,0]],{tapa:.012})
const codoHueso=bola(.002,-.194,-.0275,.0175)
const palma=(()=>{
 const p=caja(0,-W-.043,.001,.0150,.031,.0385,.0145),dorso=huevo(.006,-W-.036,-.001,.0155,.036,.036),talon=huevo(-.007,-W-.028,-.017,.0145,.024,.019)
 return (x,y,z)=>smin(smin(p(x,y,z),dorso(x,y,z),.014),talon(x,y,z),.014)
})()
export const dedo=d=>{
 const u=[-cos(d.a),sin(d.a)],y=-W+d.y,z=d.z,m=d.l*.5,l=d.l-d.r*.9
 const a=hueso([0,y+.012,z-.012*sin(d.a)],[0,y+u[0]*m,z+u[1]*m],d.r*1.04,d.r*.99),b=hueso([0,y+u[0]*m,z+u[1]*m],[-.0005,y+u[0]*l,z+u[1]*l],d.r*.99,d.r*.90)
 return (X,Y,Z)=>smin(a(X,Y,Z),b(X,Y,Z),.004)
}
const dedos=DEDOS.map(dedo)
export const pulgar=(()=>{
 const P=PULGAR,h=hypot(...P.d),u=P.d.map(v=>v/h),o=[P.o[0],-W+P.o[1],P.o[2]],p=k=>o.map((v,i)=>v+u[i]*k)
 const a=hueso(p(-.020),p(P.l[0]),P.r*1.16,P.r),b=hueso(p(P.l[0]),p(P.l[0]+P.l[1]-P.r*.8),P.r,P.r*.90)
 return (X,Y,Z)=>smin(a(X,Y,Z),b(X,Y,Z),.004)
})()
const mano=(x,y,z)=>{
 // Los dedos solo se funden con la palma, nunca entre ellos.
 const p=palma(x,y,z);let d=1e9
 for(const f of dedos)d=min(d,f(x,y,z))
 d=smin(p,d,.010)
 return smin(d,pulgar(x,y,z),.013)
}
export const brazoLocal=(x,y,z)=>{
 let d=smin(caña(x,y,z),codoHueso(x,y,z),.022)
 return y<-W+.05?smin(d,mano(x,y,z),.020):d
}
export const brazo=s=>enBrazo(s,brazoLocal)
const segmento=(y,z,d)=>{const u=[-cos(d.a),sin(d.a)],a=y+W-d.y,b=z-d.z,t=a*u[0]+b*u[1];return [t,abs(a*u[1]-b*u[0])]}
export const pesoBrazo=s=>{
 const k=s<0?'D':'I',P=PULGAR,h=hypot(...P.d),u=P.d.map(v=>v/h)
 return enBrazo(s,(x,y,z)=>{
  const t=-y
  if(t<W-.012){
   // Hombro sin giro, brazo, codo a medias y antebrazo que reparte la vuelta de la muñeca.
   const g=paso(.03,.13,t),c=paso(L.brazo-.052,L.brazo,t),a=paso(L.brazo,L.brazo+.050,t),m=paso(L.brazo+.055,W-.030,t),f=paso(W-.055,W-.004,t)
   return N(['hombro'+k,1-g],['brazo'+k,g*(1-c)],['codo'+k,c*(1-a)],['antebrazo'+k,a*(1-m)],['giroA'+k,a*m*(1-f)],['giroB'+k,a*m*f])
  }
  const f=paso(W-.012,W+.012,t)
  // Pulgar.
  const px=x-P.o[0],py=y+W-P.o[1],pz=z-P.o[2],tp=px*u[0]+py*u[1]+pz*u[2],dp=hypot(px-u[0]*tp,py-u[1]*tp,pz-u[2]*tp)
  const enP=paso(.024,.013,dp)*paso(-.014,.012,tp)
  if(enP>.01){const q=paso(P.l[0]-.008,P.l[0]+.008,tp);return N(['mano'+k,1-enP],['pulgar1'+k,enP*(1-q)],['pulgar2'+k,enP*q])}
  if(t>W+.048){
   const c=DEDOS.map(d=>{const [a,e]=segmento(y,z,d);return {d,a,e}}).sort((a,b)=>a.e-b.e),A=c[0],E=c[1]
   const raiz=paso(-.012,.010,A.a),q=paso(A.d.l*.5-.008,A.d.l*.5+.008,A.a)
   const roza=A.a<.012?.5*paso(.006,0,E.e-A.e)*(1-paso(-.004,.012,A.a)):0
   return N(['mano'+k,1-raiz],[A.d.n+'1'+k,raiz*(1-q)*(1-roza)],[A.d.n+'2'+k,raiz*q],[E.d.n+'1'+k,raiz*roza])
  }
  return N(['giroB'+k,1-f],['mano'+k,f])
 })
}

// ── Pierna ──────────────────────────────────────────────────────────────────
const pata=torneado([[-.412,.034,.038,0,-.002],[-.385,.0345,.0385,0,-.002],[-.350,.0385,.0430,0,-.004],[-.310,.0455,.0500,0,-.0075],[-.275,.0500,.0540,0,-.0085],[-.245,.0505,.0525,0,-.004],[-.218,.0520,.0535,0,.001],[-.190,.0545,.0555,0,.002],[-.145,.0600,.0605,0,.001],[-.09,.0660,.0660,0,0],[-.03,.0700,.0700,0,0],[.03,.070,.070,0,0]])
const rotula=huevo(.001,-.211,.0425,.0260,.0290,.0135)
export const piernaLocal=(x,y,z)=>smin(pata(x,y,z),rotula(x,y,z),.026)
export const pierna=s=>enPierna(s,piernaLocal)
export const pesoPierna=s=>{
 const k=s<0?'D':'I',T=L.muslo+L.pierna
 return enPierna(s,(x,y,z)=>{
  const t=-y,g=paso(.02,.12,t),r=paso(L.muslo-.062,L.muslo,t),p=paso(L.muslo,L.muslo+.058,t),a=paso(T-.055,T-.004,t),f=paso(T-.004,T+.040,t)
  return N(['cadera'+k,1-g],['muslo'+k,g*(1-r)],['rodilla'+k,r*(1-p)],['pierna'+k,p*(1-a)],['tobillo'+k,a*(1-f)],['pie'+k,f])
 })
}
export {N}

// Tono de cada punto, en gris de 0 a 1: cuánto se sonroja la piel.
const roce=(x,y,z,s)=>0
export const piezas=[
 {n:'cabeza',g:'piel',zona:'cuerpo',viste:'siempre',f:mueve(cabeza,...CABEZA),caja:[-.31,CABEZA[1]-.36,-.30,.31,CABEZA[1]+.31,.30],h:.0062,error:.00035,
  // El cráneo queda bajo el pelo: no hace falta malla fina ahí.
  tira:(X,Y,Z)=>{const y=Y-CABEZA[1];return y>.115&&Z<.17||Z<-.10&&y>-.09},
  pesos:pesoCabeza,dato:(X,Y,Z)=>[X,Y-CABEZA[1],Z,1]},
 ...[-1,1].flatMap(s=>[
  {n:'brazo'+s,g:'piel',zona:'cuerpo',viste:'siempre',f:brazo(s),caja:s<0?[-.50,.46,-.075,-.13,.93,.085]:[.13,.46,-.075,.50,.93,.085],h:.0036,error:.00030,pesos:pesoBrazo(s),
   // El hombro va por dentro de la manga: no se malla.
   tira:(X,Y)=>-((s*X-HOMBRO[0])*sin(BRAZO)-(Y-HOMBRO[1])*cos(BRAZO))>-.052,
   dato:enBrazo(s,(x,y,z)=>[.75*camp(y+.194,.028)*paso(.005,-.03,z)+.55*paso(-W-.085,-W-.118,y)+.35*camp(y+W+.066,.012)*paso(0,.012,x),0,0,0])},
  {n:'pierna'+s,g:'piel',zona:'calzada',f:pierna(s),caja:s<0?[-.21,.10,-.09,-.005,.53,.09]:[.005,.10,-.09,.21,.53,.09],h:.0068,error:.00035,pesos:pesoPierna(s),
   tira:(X,Y,Z)=>Y>.475||Y<.175,
   dato:enPierna(s,(x,y,z)=>[.75*camp(y+.212,.030)*paso(.01,.045,z),0,0,0])}])
]
