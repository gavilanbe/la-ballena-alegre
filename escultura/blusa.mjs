// La blusa blanca: canesú fruncido, mangas de farol, cuello redondo y flores bordadas.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,hueso,tubo,tabla} from './sdf.mjs'
import {HOMBRO,BRAZO,CADERA as Y} from './huesos.mjs'
import {N} from './cuerpo.mjs'
import {talle,lomo,largoManga,pesoTorso,ORO,ROJO} from './ropa.mjs'
const LINO=0xfffaeb,CREMA=0xf6dcc0
const c=cos(BRAZO),q=sin(BRAZO)
// Cruz de la manga: distancia al eje del brazo y ángulo alrededor.
const radio=(x,y,z)=>hypot((abs(x)-HOMBRO[0])*c+(y-HOMBRO[1])*q,z),vuelta=(x,y,z)=>atan2(z,(abs(x)-HOMBRO[0])*c+(y-HOMBRO[1])*q)
const farol=tabla([[-.045,.058],[-.015,.071],[.015,.0845],[.045,.0925],[.072,.0925],[.095,.0830],[.110,.0700],[.119,.0632],[.135,.0630]])
export const puff=(x,y,z)=>{const s=largoManga(x,y);return (radio(x,y,z)-farol(s))*.90}
const mangaMaciza=(x,y,z)=>smax(puff(x,y,z),max(-.052-largoManga(x,y),largoManga(x,y)-.1235),.006)
export const cuerpo0=(x,y,z)=>talle(x,y,z)-.0085*paso(.62,.505,y)
const caida=[
 [[.126,.800,.060],[.058,.735,.116],.0110,.0044],[[-.126,.803,.060],[-.050,.745,.114],.0110,.0042],[[.146,.745,.030],[.122,.600,.092],.0125,.0040],[[-.146,.745,.030],[-.116,.610,.094],.0125,.0042],
 [[.126,.800,-.055],[.064,.710,-.112],.0120,.0044],[[-.126,.800,-.055],[-.060,.700,-.114],.0120,.0046]].map(t=>lomo(...t))
export const pliegues=(x,y,z)=>{
 let a=0;for(const t of caida)a+=t(x,y,z)
 const g=atan2(x,z),s=largoManga(x,y),lejos=1-paso(.10,.17,abs(x))
 // Frunce que nace en el canesú y se abre al bajar.
 const f=paso(.846,.832,y)*paso(.640,.800,y)*lejos;a+=f*(.0024*sin(27*g+.6)+.0014*sin(41*g+2.1))
 const cae=paso(.66,.50,y);a+=cae*(.0064*sin(6*g+.5)+.0040*sin(9*g+2.6)+.0016*sin(17*g))
 if(abs(x)>.15&&s>-.03){const t=vuelta(x,y,z),k=abs(x)>.16?1:paso(.15,.16,abs(x));a+=k*(.0030*camp(s-.004,.026)+.0040*camp(s-.100,.022)+.0012)*sin(15*t+(x>0?.7:2.2))+k*.0020*camp(s-.055,.05)*sin(6*t+1.1)}
 return a
}
export const macizoBlusa=(x,y,z)=>smin(cuerpo0(x,y,z),mangaMaciza(x,y,z),.040)-pliegues(x,y,z)
// Bajo festoneado, en ondas pequeñas.
const NF=30,onda=(x,z)=>.0052*abs(sin(NF*.5*atan2(x,z))),bajo=(x,z)=>.5000+.0035*sin(3*atan2(x,z)+1.2)-onda(x,z)
export const blusa=(x,y,z)=>{
 const s=largoManga(x,y),A=pliegues(x,y,z);let d=macizoBlusa(x,y,z)
 d=smax(d,bajo(x,z)-y,.004);d=smax(d,y+.17*z-.9190,.006)
 d=smax(d,-max(cuerpo0(x,y,z)-A+.0092,y-.550),.004)
 d=smax(d,-max(puff(x,y,z)-A+.0088,.088-s),.004)
 return smax(d,-max(hypot(x,z+.020)-.0655,.898-y),.004)
}
const pesos=(x,y,z)=>{
 const k=x<0?'D':'I',h=paso(-.036,.034,cuerpo0(x,y,z)-puff(x,y,z))*paso(-.02,.03,abs(x)-.095)
 return N(...pesoTorso(x,y,z).map(([n,w])=>[n,w*(1-h)]),['hombro'+k,h])
}
const dato=(x,y,z)=>[y-Y+.6*pliegues(x,y,z),largoManga(x,y),cuerpo0(x,y,z)-puff(x,y,z)]
// Puño: goma forrada que recoge el farol.
const puno=(x,y,z)=>{const s=largoManga(x,y),r=radio(x,y,z)-.0655-.0016*sin(24*vuelta(x,y,z));return smax(abs(r)-.0042,abs(s-.1160)-.0088,.004)}
const pesoPuno=(x,y,z)=>[...N(['hombro'+(x<0?'D':'I'),1])]
// Cuello bebé: una tela posada sobre los hombros, medida desde el escote.
const escote=tubo(Array.from({length:18},(_,i)=>{const g=i*PI/9;const x=.0715*sin(g),z=-.018+.0675*cos(g);return [x,.9130-.17*z,z]}),.0001,{n:72,cerrado:true})
const vuelo=(x,z)=>{const g=abs(atan2(x,z+.018)),u=lim((g-.085)/.46),d=lim((3.06-g)/.40);return .0515*(1-(1-u)**2.3)**.52*(1-(1-d)**2.3)**.52}
const borde=(x,y,z)=>vuelo(x,z)-escote(x,y,z)
const cuello=(x,y,z)=>smax(abs(macizoBlusa(x,y,z)-.0062)-.0027,max(-borde(x,y,z),.80-y),.0036)
const tirilla=tubo(Array.from({length:16},(_,i)=>{const g=i*PI/8,x=.0712*sin(g),z=-.018+.0668*cos(g);return [x,.9155-.17*z,z]}),.0072,{n:60,cerrado:true})
// Tapeta con sus botones de nácar.
const tapeta=(x,y,z)=>smax(smax(abs(macizoBlusa(x,y,z)-.0010)-.0020,abs(x)-.0125,.0022),max(.512-y,y-.890,-z),.002)
const boton=yy=>{let zz=.2;for(let i=0;i<60;i++){const d=macizoBlusa(0,yy,zz);if(d<1e-5)break;zz-=d*.8}
 const e=.002,g=[macizoBlusa(0,yy+e,zz)-macizoBlusa(0,yy-e,zz),macizoBlusa(0,yy,zz+e)-macizoBlusa(0,yy,zz-e)],l=hypot(...g),n=[g[0]/l,g[1]/l]
 return (x,y,z)=>{const v=y-yy,w=z-zz,h=v*n[0]+w*n[1],u=v*n[1]-w*n[0],r=hypot(x,u),o=hypot(abs(x)-.0021,u);return smax(smax(r-.0074,abs(h-.0042)-.0021,.0015),-max(r-.0050,.0052-h),.0008)-0*o}}
const botones=[.862,.800,.735,.668,.600].map(boton)
const p=(n,f,tipo,color,o={})=>({n,g:'ropa',zona:'blusa',viste:'blusa',tipo,color,f,h:.0040,error:.0007,pesos,...o})
const CJ=[-.33,.48,-.18,.33,.95,.18]
export const piezas=[
 p('blusa',blusa,9,LINO,{caja:CJ,h:.0058,pd:.12,dato,costo:10}),
 ...[-1,1].map(s=>p('puno'+s,(x,y,z)=>s*x<0?.05:puno(x,y,z),0,CREMA,{caja:s<0?[-.35,.70,-.08,-.18,.86,.08]:[.18,.70,-.08,.35,.86,.08],h:.0038,pesos:pesoPuno})),
 p('cuelloBebe',cuello,12,0xfffdf4,{caja:[-.15,.80,-.14,.15,.95,.13],h:.0036,dato:(x,y,z)=>[borde(x,y,z),0,0],pd:.08,bajo:[(x,y,z)=>macizoBlusa(x,y,z)-.0002],margen:.001,costo:9}),
 p('tirilla',tirilla,0,CREMA,{caja:[-.09,.88,-.11,.09,.95,.075],h:.0036,pesos:(x,y,z)=>N(['pecho',.8],['cuello',.2]),bajo:[(x,y,z)=>blusa(x,y,z)+.001]}),
 p('tapeta',tapeta,9,LINO,{caja:[-.02,.50,.03,.02,.90,.18],h:.0030,dato:(x,y,z)=>[.2,0,-.05],bajo:[(x,y,z)=>macizoBlusa(x,y,z)-.0002],margen:.0012,costo:6}),
 ...botones.map((f,i)=>p('botonBlusa'+i,f,6,0x18aaa4,{caja:[-.012,[.862,.800,.735,.668,.600][i]-.014,.05,.012,[.862,.800,.735,.668,.600][i]+.014,.18],h:.0018,error:.0003,costo:2}))
]
