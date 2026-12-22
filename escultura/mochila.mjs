// La mochila de lona, con su toalla, la cantimplora y los tirantes.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,huevo,caja,hueso,tubo,torneado,mueve,gira} from './sdf.mjs'
import {INDICE as B,CADERA as Y} from './huesos.mjs'
import {N} from './cuerpo.mjs'
import {lomo,ROJO,MARFIL,TURQ,MAR,ORO,CUERO,TINTA,macizo,pesoTorso} from './ropa.mjs'
// Todo en ejes del torso: la cadera es el origen y −Z la espalda.
const en=f=>(x,y,z)=>f(x,y-Y,z)
const cuerpo0=torneado([[.050,.128,.056,0,-.186],[.066,.158,.082,0,-.187],[.110,.170,.094,0,-.189],[.180,.171,.098,0,-.189],[.250,.166,.094,0,-.186],[.310,.156,.082,0,-.180],[.352,.138,.064,0,-.174],[.378,.108,.042,0,-.170],[.388,.075,.022,0,-.169]],{tapa:.018,cuadra:3.1})
const bollos=[lomo([-.13,.19,-.262],[-.03,.235,-.292],.014,.0050),lomo([.12,.20,-.262],[.04,.242,-.290],.014,.0046),lomo([-.155,.12,-.215],[-.150,.21,-.235],.015,.0050),lomo([.158,.10,-.200],[.156,.17,-.225],.015,.0045)]
const saco=(x,y,z)=>{let d=cuerpo0(x,y,z);for(const b of bollos)d-=b(x,y,z);return d}
// Tapa caída sobre la espalda, con el borde ondulado por el peso.
const borde=x=>.2560+.0120*cos(x*17)-.0030*sin(x*41)
const tapa=(x,y,z)=>smax(smax(smax(saco(x,y,z)-.0095,-(saco(x,y,z)+.0060),.003),borde(x)-y,.006),max(z+.128,abs(x)-.168),.008)
const vivo=(x,y,z)=>smax(abs(saco(x,y,z)-.0092)-.0034,max(abs(y-borde(x)-.0040)-.0036,z+.172),.0025)
const bolsillo0=(x,y,z)=>caja(0,.1400,-.2790,.1150,.0600,.0300,.0280)(x,y,z)-.004*camp(x-.03,.06)
const bolsillo=(x,y,z)=>smin(bolsillo0(x,y,z),1,.001)
const cremallera=(x,y,z)=>smax(smax(bolsillo0(x,y,z)-.0026,-(bolsillo0(x,y,z)+.002),.002),max(abs(y-.1795+.10*x*x)-.0042,z+.285),.0018)
const tirador=une(.002,hueso([.0790,.1780,-.3125],[.0815,.1560,-.3155],.0034,.0052),bola(.0785,.1790,-.3120,.0056))
const pliegueBajo=(x,y,z)=>0
// Correas de cuero que cierran la tapa, con hebilla.
const correa=s=>(x,y,z)=>{const g=min(saco(x,y,z)-.0095,bolsillo0(x,y,z)-.0010);return smax(smax(smax(g-.0052,-(g+.002),.002),abs(x-s*.0800)-.0125,.004),max(y-.352,.1130-y,z+.185),.004)}
const hebilla=s=>(x,y,z)=>{const u=x-s*.0800,v=y-.2360,g=min(saco(x,y,z)-.0095,bolsillo0(x,y,z)-.0010),q=max(abs(u)-.0190,abs(v)-.0165);return smax(smax(max(q,-(max(abs(u)-.0120,abs(v)-.0095))),abs(g-.0072)-.0032,.002),z+.2,.002)}
const pua=s=>(x,y,z)=>{const g=min(saco(x,y,z)-.0095,bolsillo0(x,y,z)-.0010);return smax(smax(abs(x-s*.0800)-.0026,abs(y-.2360)-.0140,.001),abs(g-.0090)-.0024,.001)}
// Insignia: el sol que se pone en el mar.
const disco=(r,h)=>(x,y,z)=>smax(hypot(x,y-.1330)-r,abs(z+.3105+h)-.0034,.0022)
const solecito=(x,y,z)=>smax(smax(hypot(x,y-.1310)-.0170,.1285-y,.0015),abs(z+.3105+.0072)-.0026,.0015)
const ondas=une(.0008,...[0,1].map(k=>tubo([-2,-1,0,1,2].map(i=>[i*(.0098-.0024*k),.1240-.0085*k+(i%2?-.0014:.0014),-.3182]),.0019,{n:14})))
const asa=tubo([[-.034,.378,-.190],[-.030,.404,-.196],[0,.414,-.200],[.030,.404,-.196],[.034,.378,-.190]],[.0062,.0068,.0072,.0068,.0062],{n:18})
// Bolsillo lateral de la cantimplora.
const lateral=(x,y,z)=>{const r=hypot(x-.196,z+.219),b=smax(r-.0500-.0030*sin(6*atan2(z+.219,x-.196)),max(.112-y,y-.2000),.008);return smax(b,-max(r-.0430,.165-y),.003)}
const goma=(x,y,z)=>{const r=hypot(x-.196,z+.219);return smax(abs(r-.0495)-.0040,abs(y-.1990)-.0060,.004)}
const otroLado=(x,y,z)=>caja(-.176,.150,-.205,.0170,.0480,.0420,.0150)(x,y,z)
// ── Cantimplora: gira con su propio hueso ──────────────────────────────────
const C=[.196,.174,-.219]
const bot=(r,a,b,k)=>(x,y,z)=>smax(hypot(x-C[0],z-C[2])-r,max(a-(y-C[1]),y-C[1]-b),k)
const cuerpoBot=(x,y,z)=>smin(bot(.0405,-.040,.066,.014)(x,y,z),bot(.0270,.05,.090,.006)(x,y,z),.018)
const aroBot=bot(.0420,.030,.040,.003),tapon=(x,y,z)=>smax(bot(.0285+.0012*cos(14*atan2(z-C[2],x-C[0])),.084,.108,.005)(x,y,z),-1,.001)
const presilla=tubo([[C[0]+.024,C[1]+.100,C[2]],[C[0]+.044,C[1]+.103,C[2]],[C[0]+.052,C[1]+.086,C[2]],[C[0]+.043,C[1]+.066,C[2]]],.0040,{n:16})
const dibujoBot=(x,y,z)=>smax(cuerpoBot(x,y,z)-.0012,max(abs(y-C[1]-.0060)-.0075-.004*sin(9*atan2(z-C[2],x-C[0])),-.2),.002)
// ── Toalla enrollada: un cilindro que cede un poco entre las correas ───────
const K=[0,.043,-.232]
const rollo=(x,y,z)=>{const u=y-K[1],v=z-K[2],a=atan2(v,u),r=.0565-.0052*camp(abs(x)-.112,.020)+.0016*sin(3*a+x*30)+.0012*sin(26*x+2*a);return smax(hypot(u*1.05,v)-r,abs(x)-.205-.0035*cos(a*1),.012)}
const espiral=s=>{const p=[];for(let i=0;i<=34;i++){const a=i*.40+.4,r=.0490-.00128*i;p.push([s*(.2085+.0012*(i%2)),K[1]+cos(a)*r,K[2]+sin(a)*r])}return tubo(p,[.0050,.0052,.0050,.0046],{n:80})}
const canto=s=>tubo([[s*.200,K[1]+.052,K[2]+.022],[s*.10,K[1]+.0535,K[2]+.026],[0,K[1]+.054,K[2]+.026]],.0045,{n:14})
const correaT=s=>(x,y,z)=>{const u=y-K[1],v=z-K[2];return smax(abs(hypot(u*1.05,v)-.0560)-.0036,abs(x-s*.112)-.0125,.003)}
const hebillaT=s=>(x,y,z)=>{const u=x-s*.112,v=y-K[1];const q=max(abs(u)-.0165,abs(v)-.0120);return smax(max(q,-(max(abs(u)-.0095,abs(v)-.0060))),abs(z-K[2]+.0600)-.0036,.002)}
// ── Tirantes: cinta acolchada pegada a la camiseta ─────────────────────────
const M=(x,y,z)=>macizo(x,y+Y,z)
function cinta(s){
 // Camino por delante del hombro y por debajo del brazo, apoyado en la tela.
 const cam=[[.112,.372,-.150],[.118,.408,-.080],[.120,.420,-.020],[.121,.404,.045],[.119,.352,.094],[.120,.285,.118],[.127,.215,.128],[.146,.150,.116],[.172,.112,.062],[.184,.100,-.010],[.172,.098,-.080],[.140,.096,-.150]]
 const P=cam.map(([x,y,z],i)=>{x*=s;if(i&&i<11){for(let k=0;k<30;k++){const e=.002,d=M(x,y,z)-.0052,g=[M(x+e,y,z)-M(x-e,y,z),M(x,y+e,z)-M(x,y-e,z),M(x,y,z+e)-M(x,y,z-e)],l=hypot(...g)||1;x-=g[0]/l*d*.7;y-=g[1]/l*d*.7;z-=g[2]/l*d*.7}}return [x,y,z]})
 return {P,eje:tubo(P,.0001,{n:70})}
}
const CI={'-1':cinta(-1),'1':cinta(1)}
const ancho=y=>.0205-.0065*paso(.19,.12,y)
const tirante=s=>{const {eje}=CI[s];return (x,y,z)=>{if(s*x<.04)return .05;const e=eje(x,y,z),m=M(x,y,z)-.0052,l=sqrt(max(0,e*e-m*m));return smax(abs(m)-.0062*(1-.35*(l/.02)**2),l-ancho(y),.004)}}
const pespunte=s=>{const {eje}=CI[s];return (x,y,z)=>{if(s*x<.04)return .05;const e=eje(x,y,z),m=M(x,y,z)-.0052,l=sqrt(max(0,e*e-m*m));return smax(smax(abs(m-.0040)-.0030,abs(l-ancho(y)*.70)-.0013,.001),max(-z-.06,.17-y),.002)}}
const hebillaH=s=>{const {P,eje}=CI[s],c=P[5];return (x,y,z)=>{if(s*x<.04)return .05;const e=eje(x,y,z),m=M(x,y,z)-.0052,l=sqrt(max(0,e*e-m*m)),v=y-c[1]+.012;const q=max(l-.0265,abs(v)-.0155);return smax(max(q,-max(l-.0185,abs(v)-.0085)),abs(m-.0062)-.0036,.002)}}
const pesoTirante=(x,yy,z)=>{
 const y=yy-Y
 // Detrás tira de la mochila; delante acompaña al pecho.
 const c=paso(-.055,-.150,z),w=pesoTorso(x,yy,max(z,-.05))
 // Por delante cede con la carga; sobre el hombro va sujeto.
 const e=.92*(1-c)*paso(.395,.300,y)
 return N(...w.map(([n,v])=>[n,v*(1-c-e)]),['carga',c],['arnes',e])
}
const carga=()=>[[B.carga,1]],bidon=()=>[[B.bidon,1]],toalla=()=>[[B.toalla,1]]
const CJ=[-.26,.53,-.36,.26,.96,-.06],g='equipaje',w=[-1,1]
const p=(n,f,tipo,color,o={})=>({n,g,tipo,color,f:en(f),caja:CJ,h:.0050,error:.00045,pesos:carga,...o,bajo:(o.bajo||[]).map(en)})
const enSaco=(x,y,z)=>saco(x,y,z)-.0005,enTapa=(x,y,z)=>min(saco(x,y,z)-.0085,bolsillo0(x,y,z))
export const piezas=[
 p('saco',saco,4,0xe23f26,{h:.0066,bajo:[(x,y,z)=>max(saco(x,y,z)-.0085,borde(x)+.014-y,z+.142)],margen:.002}),
 p('tapa',tapa,4,0xff7a3d,{h:.0052,bajo:[(x,y,z)=>saco(x,y,z)+.0040],margen:.0012,costo:3}),
 p('vivo',vivo,5,0xc4501f,{h:.0030,bajo:[enSaco],margen:.001,caja:[-.20,.75,-.36,.20,.84,-.15],costo:2}),
 p('bolsillo',bolsillo,4,0xff6a35,{bajo:[(x,y,z)=>saco(x,y,z)+.001]}),
 p('cremallera',cremallera,7,0xffc65a,{h:.0024,caja:[-.13,.68,-.33,.13,.73,-.26],bajo:[bolsillo0],margen:.0008}),
 p('tirador',tirador,7,ORO,{h:.0020,caja:[.06,.67,-.33,.10,.72,-.30]}),
 ...w.flatMap(s=>[
  p('correaT'+s,correa(s),5,CUERO,{h:.0034,caja:[s*.08-.03,.63,-.34,s*.08+.03,.90,-.17],bajo:[enTapa],margen:.001}),
  p('hebillaT'+s,hebilla(s),7,ORO,{h:.0020,caja:[s*.08-.03,.74,-.34,s*.08+.03,.79,-.19],bajo:[enTapa],margen:.001}),
  p('pua'+s,pua(s),7,0xe89a24,{h:.0016,caja:[s*.08-.01,.74,-.34,s*.08+.01,.79,-.19]}),
  p('tirante'+s,tirante(s),5,0x7d3f2c,{h:.0040,pesos:pesoTirante,caja:s<0?[-.24,.60,-.17,-.05,.98,.16]:[.05,.60,-.17,.24,.98,.16],bajo:[(x,y,z)=>M(x,y,z)-.0004],margen:.001,costo:8}),
  p('pespunte'+s,pespunte(s),0,0xf0a860,{h:.0021,pesos:pesoTirante,caja:s<0?[-.24,.68,-.08,-.05,.98,.16]:[.05,.68,-.08,.24,.98,.16],bajo:[(x,y,z)=>tirante(s)(x,y,z)+.0002],margen:.0006,costo:10}),
  p('hebillaH'+s,hebillaH(s),7,ORO,{h:.0021,pesos:pesoTirante,caja:s<0?[-.18,.76,.05,-.07,.85,.16]:[.07,.76,.05,.18,.85,.16],costo:6}),
  p('espiral'+s,espiral(s),8,0x8ff0dc,{h:.0028,pesos:toalla,caja:[s*.21-.012,.50,-.30,s*.21+.012,.64,-.16],bajo:[rollo],margen:.0015,costo:3}),
  p('correaR'+s,correaT(s),5,CUERO,{h:.0032,pesos:toalla,caja:[s*.112-.02,.50,-.31,s*.112+.02,.64,-.16],bajo:[(x,y,z)=>rollo(x,y,z)-.0003],margen:.001}),
  p('hebillaR'+s,hebillaT(s),7,ORO,{h:.0018,pesos:toalla,caja:[s*.112-.02,.55,-.31,s*.112+.02,.59,-.28]})
 ]),
 p('insignia',disco(.0430,.0010),0,MARFIL,{h:.0026,caja:[-.06,.60,-.33,.06,.72,-.29],bajo:[bolsillo0],margen:.001}),
 p('marInsignia',disco(.0350,.0042),0,MAR,{h:.0026,caja:[-.06,.60,-.33,.06,.72,-.30],bajo:[disco(.0430,.0010)],margen:.0008}),
 p('solInsignia',solecito,0,ORO,{h:.0018,caja:[-.03,.64,-.33,.03,.70,-.305]}),
 p('ondas',ondas,0,MARFIL,{h:.0012,error:.0003,caja:[-.03,.63,-.33,.03,.66,-.305]}),
 p('asa',asa,5,CUERO,{h:.0032,caja:[-.05,.89,-.22,.05,.96,-.17]}),
 p('lateral',lateral,4,0xe8492c,{h:.0042,caja:[.13,.62,-.29,.26,.75,-.15],bajo:[(x,y,z)=>saco(x,y,z)+.001]}),
 p('goma',goma,0,0xff9c5e,{h:.0030,caja:[.13,.71,-.29,.26,.75,-.15],bajo:[(x,y,z)=>saco(x,y,z)+.001]}),
 p('otroLado',otroLado,4,0xe8492c,{h:.0048,bajo:[(x,y,z)=>saco(x,y,z)+.001]}),
 p('cantimplora',cuerpoBot,6,0x8fe6e0,{h:.0038,pesos:bidon,caja:[.14,.64,-.28,.25,.82,-.16]}),
 p('dibujoBot',dibujoBot,6,0xfffbef,{h:.0028,pesos:bidon,caja:[.14,.68,-.28,.25,.74,-.16],bajo:[cuerpoBot],margen:.0006}),
 p('aroBot',aroBot,6,MAR,{h:.0028,pesos:bidon,caja:[.14,.72,-.28,.25,.76,-.16],bajo:[cuerpoBot],margen:.0008}),
 p('tapon',tapon,6,MAR,{h:.0026,pesos:bidon,caja:[.15,.77,-.26,.24,.83,-.18]}),
 p('presilla',presilla,0,ORO,{h:.0022,pesos:bidon,caja:[.20,.75,-.24,.27,.82,-.20]}),
 p('rollo',rollo,8,0x23bdb6,{h:.0052,pesos:toalla,caja:[-.24,.49,-.31,.24,.65,-.15]}),
 ...w.map(s=>p('canto'+s,canto(s),8,0x8ff0dc,{h:.0026,pesos:toalla,caja:[min(0,s*.21)-.01,.50,-.31,max(0,s*.21)+.01,.65,-.15],bajo:[rollo],margen:.0012}))
]
