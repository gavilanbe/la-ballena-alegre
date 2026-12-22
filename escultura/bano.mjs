// El neopreno corto, los pies descalzos y la tobillera de conchas.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,huevo,caja,hueso,tubo,torneado} from './sdf.mjs'
import {INDICE as B,HUESOS,HOMBRO,MUSLO,PIERNA,L,CADERA as Y} from './huesos.mjs'
import {N,enPierna,enBrazo,piernaLocal,pesoPierna,brazoLocal} from './cuerpo.mjs'
import {talle,lomo,largoManga,pesoTorso,ORO} from './ropa.mjs'
const G=[sin(PIERNA),-cos(PIERNA)],baja=(x,y)=>(abs(x)-MUSLO[0])*G[0]+(y-MUSLO[1])*G[1]
export const FINPIERNA=.128,FINMANGA=.092
const cadera=torneado([[.446,.112,.098,0,-.004],[.462,.136,.116,0,-.006],[.488,.149,.125,0,-.006],[.520,.148,.121,0,-.002],[.560,.143,.119,0,.002],[.610,.140,.120,0,.004]],{tapa:.01,cuadra:2.15})
const perneraA=hueso([.0880,.490,-.003],[.0995,.380,0],.0785,.0700),enEje=l=>[HOMBRO[0]+sin(.66)*l,HOMBRO[1]-cos(.66)*l,0],mangaB=hueso(enEje(-.004),enEje(.13),.0545,.0565),hombrera=hueso([.140,.864,-.002],enEje(.030),.0470,.0530),mangaA=(x,y,z)=>smin(mangaB(x,y,z),hombrera(x,y,z),.024),garganta=hueso([0,.850,-.0230],[0,.955,-.0250],.0830,.0800)
const tension=[[[.120,.795,.058],[.050,.742,.110],.009,.0022],[[-.120,.795,.058],[-.046,.738,.110],.009,.0024],[[.136,.600,.040],[.050,.575,.122],.010,.0024],[[-.136,.605,.040],[-.040,.578,.122],.010,.0022],
 [[.030,.455,.112],[.120,.478,.084],.009,.0026],[[-.030,.455,.112],[-.120,.478,.084],.009,.0026],[[.120,.800,-.052],[.050,.735,-.108],.009,.0022],[[-.120,.800,-.052],[-.050,.730,-.108],.009,.0022]].map(t=>lomo(...t))
export const mono0=(x,y,z)=>{
 let d=smin(talle(x,y,z)+.0085,cadera(x,y,z),.030);d=smin(d,garganta(x,y,z),.030);d=smin(d,smin(perneraA(x,y,z),perneraA(-x,y,z),.016),.026);d=smin(d,smax(mangaA(abs(x),y,z),largoManga(x,y)-FINMANGA,.005),.044)
 for(const t of tension)d-=t(x,y,z)
 return d
}
// Un cordón de goma remata cuello, mangas y perneras.
const remate=(x,y,z)=>.0024*camp(largoManga(x,y)-FINMANGA+.0045,.0040)*paso(.19,.21,abs(x))+.0024*camp(baja(x,y)-FINPIERNA+.0050,.0042)*paso(.50,.46,y)
export const mono=(x,y,z)=>{
 let d=mono0(x,y,z)-remate(x,y,z)
 d=smax(d,baja(x,y)-FINPIERNA,.004);d=smax(d,y+.17*z-.9360,.004)
 return smax(d,-max(hypot(x,z+.0235)-.0730,.885-y),.003)
}
const pesoMono=(x,y,z)=>{
 const k=x<0?'D':'I',o=x<0?'I':'D',b=paso(.615,.520,y)
 const m=paso(-.030,.030,talle(x,y,z)+.0085-mangaA(abs(x),y,z))*paso(-.02,.03,abs(x)-.095)
 const g=paso(.03,.13,largoManga(x,y)),alto=[...pesoTorso(x,y,z).map(([n,w])=>[n,w*(1-m)]),['hombro'+k,m*(1-g)],['brazo'+k,m*g]]
 const h=paso(.545,.425,y),l=max(paso(-.016,.046,abs(x)),paso(.462,.432,y)),mu=paso(.02,.12,baja(x,y))*paso(.50,.44,y),bajo=[['pelvis',1-h],['cadera'+k,h*(.5+.5*l)*(1-mu)],['muslo'+k,h*(.5+.5*l)*mu],['cadera'+o,h*(.5-.5*l)]]
 const s={};for(const [n,w] of alto)s[n]=(s[n]||0)+w*(1-b);for(const [n,w] of bajo)s[n]=(s[n]||0)+w*b
 return N(...Object.entries(s).sort((a,b)=>b[1]-a[1]).slice(0,4))
}
const cuelloMono=tubo(Array.from({length:16},(_,i)=>{const g=i*PI/8,x=.0745*sin(g),z=-.0235+.0760*cos(g);return [x,.9340-.17*z,z]}),.0062,{n:60,cerrado:true})
const enPecho=(yy,x0=0)=>{let zz=.2;for(let i=0;i<60;i++){const d=mono0(x0,yy,zz);if(d<1e-5)break;zz-=d*.8}return zz}
const carro=(()=>{const y=.8420,z=enPecho(y);return une(.0015,caja(0,y,z+.0030,.0052,.0080,.0034,.0022),tubo([[0,y-.006,z+.0050],[.0010,y-.016,z+.0082],[.0014,y-.030,z+.0098]],[.0030,.0036,.0044],{n:10}))})()

// ── Pie descalzo, en ejes del tobillo: +x hacia fuera ───────────────────────
const enPie=(s,f)=>{const o=HUESOS[B['pie'+(s<0?'D':'I')]].p;return (x,y,z)=>f(s*(x-o[0]),y-o[1],z-o[2])}
const DEDO=[[-.0265,.074,.1170,.0148,-.004],[-.0070,.078,.1165,.0112,-.002],[.0085,.077,.1095,.0104,.001],[.0225,.073,.1010,.0098,.004],[.0350,.067,.0900,.0094,.007]]
const dedo=([x,a,b,r,k])=>{const n=hueso([x-k,-.0590,a-.018],[x,-.0640,mez(a,b,.55)],r*1.06,r*.96),y=hueso([x,-.0640,mez(a,b,.55)],[x+k*.3,-.0820+r*.93,b-r],r*.98,r*.99);return (X,Y,Z)=>smin(n(X,Y,Z),y(X,Y,Z),.006)}
const dedos=DEDO.map(dedo)
const planta=(()=>{
 const talon=huevo(.0005,-.0500,-.0290,.0325,.0350,.0335),puente=hueso([0,-.018,-.002],[-.0040,-.0535,.0560],.0350,.0270),bolaP=huevo(.0040,-.0615,.0620,.0435,.0215,.0320),canto=hueso([.0130,-.0600,-.0150],[.0220,-.0640,.0480],.0200,.0180),tendon=hueso([0,.010,-.030],[0,-.040,-.052],.0130,.0110)
 return (x,y,z)=>{let d=smin(talon(x,y,z),puente(x,y,z),.034);d=smin(d,canto(x,y,z),.026);d=smin(d,bolaP(x,y,z),.030);d=smin(d,tendon(x,y,z),.022)
  // El arco del pie se levanta por dentro.
  return d+.0060*camp(z-.014,.026)*paso(.004,-.022,x)*paso(-.045,-.072,y)}
})()
const pieDesnudo=(x,y,z)=>{
 let d=1e9;for(const f of dedos)d=min(d,f(x,y,z))
 d=smin(planta(x,y,z),d,.0085)
 d=smin(d,bola(-.0290,.0010,-.0010,.0125)(x,y,z),.018);d=smin(d,bola(.0290,-.0040,-.0050,.0120)(x,y,z),.018)
 return smax(d,-.0820-y,.006)
}
const una=([x,a,b,r,k],i)=>huevo(x+k*.3,-.0820+r*1.86-(i?.0008:0),b-r*.62,r*.66,r*.26,r*.60)
const unas=DEDO.map(una)
const pata=s=>{const p=enPie(s,pieDesnudo),l=enPierna(s,piernaLocal);return (x,y,z)=>smin(l(x,y,z),p(x,y,z),.024)}
const pesoPata=s=>{const k=s<0?'D':'I',l=pesoPierna(s),z=enPie(s,(x,y,z)=>paso(.050,.084,z)*paso(-.010,-.040,y));return (x,y,Z)=>{const t=z(x,y,Z),w=l(x,y,Z).map(([b,v])=>[b,v*(1-t)]);return t>.004?[...w.filter(q=>q[1]>.004),[B['dedosPie'+k],t]]:w}}
// ── Tobillera: hilo trenzado con cuentas y una concha ───────────────────────
const TOB=-.352
const aroT=(()=>{const p=[];for(let i=0;i<18;i++){const a=i*PI/9;let q=.07;for(let k=0;k<40;k++){const d=piernaLocal(q*cos(a),TOB,q*sin(a));if(d<1e-5)break;q-=d*.8}p.push([(q+.0024)*cos(a),TOB+.0030*sin(a-.4),(q+.0024)*sin(a)])}return p})()
const hilo=tubo(aroT,.0040,{n:54,cerrado:true}),cuentas=aroT.filter((_,i)=>i%2).map(([x,y,z],i)=>bola(x*1.045,y,z*1.045,.0056))
const concha=(()=>{const [x,y,z]=aroT[4].map((v,i)=>v*(i===1?1:1.10));return (X,Yy,Z)=>{const u=X-x,v=Yy-y+.0130,w=Z-z,g=atan2(u,v+.0100),r=hypot(u,v+.0100);return smax(smax(r-.0205-.0012*cos(g*13),abs(w)-.0044-.0010*cos(g*13),.003),abs(g)-1.02,.0025)*.8}})()
const cajaPie=s=>{const o=HUESOS[B['pie'+(s<0?'D':'I')]].p;return [o[0]-.075,.030,-.085,o[0]+.075,.150,.135]}
const cajaT=[-.19,.12,-.065,-.055,.22,.085]
const p=(n,f,tipo,color,o={})=>({n,g:'ropa',zona:'banador',viste:'agua',tipo,color,f,h:.0040,error:.0005,pesos:pesoMono,...o})
export const piezas=[
 p('mono',mono,10,0xe93485,{caja:[-.30,.36,-.17,.30,.96,.17],h:.0056,dato:(x,y,z)=>[y-Y,largoManga(x,y),talle(x,y,z)+.0085-mangaA(abs(x),y,z)],pd:.10,costo:10}),
 p('cuelloMono',cuelloMono,6,0xff6247,{caja:[-.09,.88,-.11,.09,.96,.075],h:.0036,pesos:()=>N(['pecho',.8],['cuello',.2]),bajo:[(x,y,z)=>mono(x,y,z)+.001]}),
 p('carro',carro,7,ORO,{caja:[-.02,.80,.06,.02,.86,.16],h:.0018,error:.0003}),
 p('tobillera',enPierna(-1,hilo),0,0x0b6b80,{caja:cajaT,h:.0024,pesos:pesoPierna(-1),costo:3}),
 ...cuentas.map((f,i)=>p('cuenta'+i,enPierna(-1,f),6,[0xffc23f,0xfff4db,0xff6247][i%3],{caja:cajaT,h:.0024,error:.0004,pesos:pesoPierna(-1)})),
 p('concha',enPierna(-1,concha),6,0xffe3cf,{caja:cajaT,h:.0020,error:.0003,pesos:pesoPierna(-1)}),
 ...[-1,1].map(s=>({n:'pata'+s,g:'piel',zona:'descalza',viste:'agua',tipo:0,f:pata(s),caja:[cajaPie(s)[0],.030,-.09,cajaPie(s)[3],.53,.135],h:.0050,error:.00038,pesos:pesoPata(s),tira:(X,Yy)=>Yy>.475,costo:6,
  dato:(X,Yy,Z)=>[enPierna(s,(x,y,z)=>.75*camp(y+.212,.030)*paso(.01,.045,z))(X,Yy,Z)+enPie(s,(x,y,z)=>.55*paso(.078,.112,z)*paso(-.02,-.05,y)+.45*camp(hypot(y+.050,z+.052),.022)+.35*camp(hypot(abs(x)-.036,y,z),.014))(X,Yy,Z),0,0]})),
 ...[-1,1].map(s=>({n:'unas'+s,g:'piel',zona:'descalza',viste:'agua',tipo:0,f:enPie(s,(x,y,z)=>{let d=1e9;for(const u of unas)d=min(d,u(x,y,z));return d}),caja:cajaPie(s),h:.0020,error:.0003,pesos:()=>[[B['dedosPie'+(s<0?'D':'I')],1]],bajo:[enPie(s,pieDesnudo)],margen:.0006,dato:()=>[0,1,0]}))
]
