// La ropa de paseo: camiseta marinera suelta, pantalón corto, calcetines y bambas.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,quita,corta,bola,huevo,caja,hueso,tubo,torneado,mueve,gira,tabla} from './sdf.mjs'
import {INDICE as B,HUESOS,HOMBRO,MUSLO,L,BRAZO,PIERNA,CADERA as Y} from './huesos.mjs'
import {N,enBrazo,enPierna,pesoBrazo,pesoPierna,brazoLocal,CABEZA} from './cuerpo.mjs'
export const ROJO=0xf5492f,MARFIL=0xfff3df,TURQ=0x14b3ad,MAR=0x04677a,ORO=0xffbb3a,CUERO=0x74392b,TINTA=0x12384a
const D=[sin(BRAZO),-cos(BRAZO)]
// Pliegue: un lomo suave entre dos puntos, que se apaga en los extremos.
export const lomo=(a,b,w,h)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=u[0]**2+u[1]**2+u[2]**2
 return (x,y,z)=>{const t=lim(((x-a[0])*u[0]+(y-a[1])*u[1]+(z-a[2])*u[2])/l),q=hypot(x-a[0]-u[0]*t,y-a[1]-u[1]*t,z-a[2]-u[2]*t);return q>3*w?0:h*camp(q,w)*sin(PI*lim(.12+.80*t))}}

// ── Camiseta ────────────────────────────────────────────────────────────────
export const talle=torneado([[.480,.176,.146,0,.007],[.520,.170,.143,0,.009],[.575,.160,.137,0,.011],[.640,.152,.131,0,.010],[.700,.149,.124,0,.005],[.765,.149,.115,0,0],[.830,.141,.104,0,-.005],[.880,.114,.088,0,-.008],[.918,.080,.071,0,-.008],[.950,.066,.062,0,-.006]],{tapa:.012,cuadra:2.28})
const mangaBase=hueso([.146,.878,-.002],[HOMBRO[0]+D[0]*.150,HOMBRO[1]+D[1]*.150,0],.056,.0815)
export const largoManga=(x,y)=>(abs(x)-HOMBRO[0])*D[0]+(y-HOMBRO[1])*D[1]
const tensiones=[
 // de la axila al pecho y a la cintura, distintas en cada lado
 [[.128,.800,.062],[.050,.742,.118],.0105,.0052],[[.138,.775,.052],[.074,.665,.128],.0125,.0050],[[.146,.745,.030],[.118,.610,.092],.0120,.0042],
 [[-.128,.803,.060],[-.040,.768,.114],.0105,.0050],[[-.138,.778,.052],[-.082,.690,.122],.0120,.0054],[[-.146,.740,.032],[-.108,.625,.098],.0125,.0040],
 [[.126,.800,-.055],[.060,.720,-.112],.0120,.0048],[[-.126,.800,-.055],[-.055,.705,-.114],.0120,.0050],
 // la tela que descansa sobre el pantalón
 [[.060,.560,.140],[.150,.590,.060],.0130,.0050],[[-.150,.575,.064],[-.050,.596,.140],.0130,.0052],[[.152,.548,.020],[.120,.575,-.098],.0130,.0045],[[-.156,.560,.010],[-.110,.590,-.100],.0130,.0048],
 // mangas
 [[.176,.848,.050],[.236,.835,.060],.0110,.0042],[[-.176,.846,.050],[-.232,.838,.060],.0110,.0042],[[.186,.822,-.046],[.240,.815,-.056],.0110,.0036],[[-.186,.822,-.046],[-.240,.812,-.056],.0110,.0036]
].map(t=>lomo(...t))
export const arrugas=(x,y,z)=>{
 let a=0;for(const t of tensiones)a+=t(x,y,z)
 const g=atan2(x,z),cae=paso(.62,.49,y)
 a+=cae*(.0052*sin(4*g+.9)+.0038*sin(7*g+2.4)+.0018*sin(13*g+.4))
 const s=largoManga(x,y);if(abs(x)>.17&&s>.03)a+=paso(.05,.125,s)*(.0030*sin(5*atan2(z,(y-HOMBRO[1])-D[1]*s)+(x>0?.3:1.9)))
 return a
}
const mangaS=(x,y,z)=>mangaBase(abs(x),y,z)
const mangaCorta=(x,y,z)=>smax(mangaS(x,y,z),largoManga(x,y)-.1175-.0022*sin(81*z+7*x),.007)
export const macizo=(x,y,z)=>smin(talle(x,y,z),mangaCorta(x,y,z),.050)-arrugas(x,y,z)
const bajo=(x,z)=>.4985+.0042*sin(3*atan2(x,z)+.6)+.003*sin(5*atan2(x,z)+2.1)
export const camiseta=(x,y,z)=>{
 const s=largoManga(x,y),A=arrugas(x,y,z)
 let d=macizo(x,y,z)
 d=smax(d,bajo(x,z)-y,.007);d=smax(d,y+.17*z-.9185,.006)
 d=smax(d,-max(talle(x,y,z)-A+.0095,y-.548),.004)
 d=smax(d,-max(mangaS(x,y,z)-A+.0088,.070-s),.004)
 // El dobladillo es un rollo: remata el borde redondo en vez de dejarlo en filo.
 if(s>.09&&s<.14)d=smin(d,hypot(mangaS(x,y,z)-A+.0046,s-.1128-.0022*sin(81*z+7*x))-.0056,.004)
 if(y<.53)d=smin(d,hypot(talle(x,y,z)-A+.0050,y-bajo(x,z)-.0050)-.0058,.004)
 return smax(d,-max(hypot(x,z+.020)-.0655,.898-y),.004)
}
export const pesoTorso=(x,y,z)=>{
 const t=y-Y,a=paso(-.03,.11,t),b=paso(.10,.25,t),c=.62*paso(.028,.105,abs(x))*paso(.775,.880,y),k=x<0?'D':'I'
 return [['pelvis',1-a],['cintura',a*(1-b)],['pecho',a*b*(1-c)],['clavicula'+k,a*b*c]]
}
export const pesoCamiseta=(x,y,z)=>{
 const k=x<0?'D':'I',h=paso(-.034,.036,talle(x,y,z)-mangaS(x,y,z))*paso(-.02,.03,abs(x)-.09)
 return N(...pesoTorso(x,y,z).map(([n,w])=>[n,w*(1-h)]),['hombro'+k,h])
}
export const datoCamiseta=(x,y,z)=>[y-Y+.8*arrugas(x,y,z),largoManga(x,y),talle(x,y,z)-mangaS(x,y,z)]
const aro=(rx,rz,cz,yy,r,n=30)=>tubo(Array.from({length:14},(_,i)=>{const g=i*PI/7,x=rx*sin(g),z=cz+rz*cos(g);return [x,yy(x,z),z]}),r,{n:n*2,cerrado:true})
const cuelloTela=aro(.0725,.0680,-.018,(x,z)=>.9155-.17*z,.0098)

// ── Pantalón corto ──────────────────────────────────────────────────────────
export const cinturilla=torneado([[.440,.122,.106,0,-.004],[.456,.144,.124,0,-.004],[.484,.156,.133,0,-.003],[.520,.154,.127,0,0],[.560,.147,.119,0,.002],[.592,.142,.114,0,.002]],{tapa:.01,cuadra:2.2})
const G=[sin(PIERNA),-cos(PIERNA)];export const baja=(x,y)=>(abs(x)-MUSLO[0])*G[0]+(y-MUSLO[1])*G[1]
const pernera=hueso([.0880,.488,-.002],[.1050,.385,0],.0805,.0905)
export const arrugaPantalon=(x,y,z)=>{const g=atan2(z,abs(x)-.095),t=baja(x,y)
 return paso(.05,.13,t)*(.0040*sin(4*g+(x>0?.4:2.2))+.0026*sin(7*g+(x>0?1.8:.3)))+lomo([.012,.452,.118],[.128,.474,.088],.011,.0040)(x,y,z)+lomo([-.012,.455,.118],[-.130,.468,.086],.011,.0042)(x,y,z)+lomo([.040,.424,.108],[.150,.440,.050],.011,.0036)(x,y,z)+lomo([-.040,.428,.108],[-.150,.436,.052],.011,.0036)(x,y,z)
  +lomo([.03,.430,-.112],[.13,.452,-.080],.012,.0040)(x,y,z)+lomo([-.03,.428,-.112],[-.13,.455,-.080],.012,.0040)(x,y,z)}
const calzon=(x,y,z)=>{let d=smin(cinturilla(x,y,z),smin(pernera(x,y,z),pernera(-x,y,z),.012),.028);return d-arrugaPantalon(x,y,z)}
const FIN=.1235
const huecoP=(x,y,z)=>max(pernera(abs(x),y,z)-arrugaPantalon(x,y,z)+.0100,.088-baja(x,y))
export const pantalon=(x,y,z)=>{let d=smax(calzon(x,y,z),baja(x,y)-FIN,.006);return smax(d,-huecoP(x,y,z),.004)}
const vuelta=(x,y,z)=>{const t=baja(x,y),p=pernera(abs(x),y,z)-arrugaPantalon(x,y,z);return smax(smax(smax(p-.0062,abs(t-(FIN-.0135))-.0155,.007),-(p+.0065),.004),.004-abs(x),.004)}
export const pesoPantalon=(x,y,z)=>{
 const k=x<0?'D':'I',h=paso(.545,.425,y),l=max(paso(-.016,.046,abs(x)),paso(.458,.428,y)),o=x<0?'I':'D'
 return N(['pelvis',1-h],['cadera'+k,h*(.5+.5*l)],['cadera'+o,h*(.5-.5*l)])
}

// ── Calcetines ──────────────────────────────────────────────────────────────
const cana=torneado([[-.402,.0385,.0425,0,-.002],[-.372,.0405,.0445,0,-.003],[-.345,.0445,.0490,0,-.005],[-.318,.0495,.0540,0,-.0075],[-.2965,.0520,.0565,0,-.0085]],{tapa:.006})
const calcetin=(x,y,z)=>{const r=.0022*sin((y+.33+.05*z)*300)*paso(-.322,-.335,y)*paso(-.395,-.37,y);return smax(cana(x,y,z)-r,-max(cana(x,y,z)+.0075,-.312-y),.003)}

// ── Bambas, en ejes del tobillo ─────────────────────────────────────────────
export const planta=(x,z)=>{const c=(a,b,r)=>hypot(x-a,z-b)-r;let d=smin(c(0,-.0445,.0415),c(.0035,.080,.0535),.075);d=smin(d,c(.0010,.016,.0400),.05);return smin(d,c(-.0030,.1060,.0490),.03)}
const puntera=z=>.0085*paso(.095,.156,z)**2
const losa=(a,b,g,r)=>(x,y,z)=>{const v=y-puntera(z);return smax(planta(x,z)-g,max(a-v,v-b),r)}
const huella=losa(-.1225,-.1130,-.0010,.004),media=losa(-.1160,-.0880,.0022,.009),filete=(x,y,z)=>{const v=y-puntera(z);return smax(abs(planta(x,z)-.0024)-.0022,abs(v+.0975)-.0026,.002)}
const empeine=(x,y,z)=>{
 let d=smin(huevo(0,-.0830,.0920,.0475,.0370,.0590)(x,y,z),huevo(0,-.0720,.0300,.0435,.0480,.0720)(x,y,z),.036)
 d=smin(d,huevo(0,-.0600,-.0380,.0400,.0560,.0425)(x,y,z),.034);d=smin(d,hueso([0,-.060,-.012],[0,-.020,-.011],.0445,.0455)(x,y,z),.036)
 return d
}
const boca=(x,y,z)=>y+.0165-.10*z
const pala=(x,y,z)=>smax(smax(smax(empeine(x,y,z),boca(x,y,z),.005),-.1010-y,.004),-max(hypot(x,z+.011)-.0385,-.040-y),.004)
const capucha=(x,y,z)=>smax(smax(smax(empeine(x,y,z)-.0030,.0965+.30*(y+.09)+1.1*x*x*9-z,.004),-.1010-y,.004),-(empeine(x,y,z)+.004),.003)
const ribete=(x,y,z)=>smax(abs(empeine(x,y,z)-.0018)-.0024,abs(z-(.0935+.30*(y+.09)+1.1*x*x*9))-.0022,.002)
const acolchado=tubo(Array.from({length:12},(_,i)=>{const g=i*PI/6,x=.0420*sin(g),z=-.011+.0432*cos(g);return [x,-.0175+.10*z,z]}),.0078,{n:44,cerrado:true})
const sobre=(x,z)=>{let y=.02;for(let i=0;i<50;i++){const d=empeine(x,y,z);if(d<1e-5)break;y-=d*.8}return y}
const lengua=gira((x,y,z)=>caja(0,0,0,.0195-.004*paso(-.01,-.034,y),.0355,.0042,.0040)(x,y,z)-.0012*camp(x,.012),[-.62,0,0],[0,-.0165,.0355])
const ojetera=(x,y,z)=>smax(smax(empeine(x,y,z)-.0021,abs(x)-.0265-.10*(.09-z),.004),max(-.004-z,z-.0790),.004)
const cordon=(()=>{
 const f=[];for(const [z,w] of [[.0725,.0195],[.0535,.0205],[.0345,.0215]]){const p=[];for(let i=0;i<=6;i++){const x=mez(-w,w,i/6),q=z+.0030*sin(i*PI/6);p.push([x,sobre(x,q)+.0035+.0012*sin(i*PI/6),q])}f.push(tubo(p,.0036,{n:14}))}
 for(const s of [-1,1]){const p=[];for(let i=0;i<=5;i++){const x=s*mez(.0205,-.0195,i/5),q=mez(.0350,.0710,i/5);p.push([x,sobre(x,q)+.0048,q])}f.push(tubo(p,.0031,{n:14}))}
 return une(.0015,...f)
})()
const lazo=(()=>{
 const o=[0,sobre(0,.0245)+.0095,.0290],f=[bola(...o,.0062)]
 for(const s of [-1,1]){
  f.push(tubo([o,[s*.013,o[1]+.0065,o[2]+.007],[s*.0265,o[1]+.0010,o[2]+.0150],[s*.0285,o[1]-.0085,o[2]+.0150],[s*.0155,o[1]-.0045,o[2]+.0070],o],[.0030,.0036,.0036,.0036,.0034,.0028],{n:24}))
  f.push(tubo([o,[s*.009,o[1]-.0010,o[2]+.013],[s*.0150,o[1]-.0110,o[2]+.0270],[s*.0205,o[1]-.0195,o[2]+.0330]],[.0030,.0032,.0032,.0036],{n:16}))
 }
 return une(.0022,...f)
})()
const talonera=(x,y,z)=>smax(smax(empeine(x,y,z)-.0034,abs(x)-.0125,.004),max(-.088-y,y+.026,z+.050),.004)
const chapa=(r,h)=>(x,y,z)=>smax(smax(empeine(x,y,z)-h,hypot(y+.0625,z+.0040)-r,.0025),-x,.002)
export const enPie=(s,f)=>{const o=HUESOS[B['pie'+(s<0?'D':'I')]].p;return (x,y,z)=>f(s*(x-o[0]),y-o[1],z-o[2])}
export const cajaPie=s=>{const o=HUESOS[B['pie'+(s<0?'D':'I')]].p;return [o[0]-.075,-.012,-.105,o[0]+.075,.150,.175]}
export const pesoPie=s=>{const k=s<0?'D':'I';return enPie(s,(x,y,z)=>{const p=paso(.046,.088,z)*paso(-.045,-.075,y),t=.30*paso(-.040,-.010,y);return N(['pie'+k,(1-p)*(1-t)],['punta'+k,p*(1-t)],['tobillo'+k,t])})}

// ── Muñecas ─────────────────────────────────────────────────────────────────
const muneca=y0=>(x,y,z)=>{const o=brazoLocal(x,y0,z);return o}
const correa=(x,y,z)=>smax(abs(brazoLocal(x,y,z)-.0032)-.0028,abs(y+.3155)-.0088,.0028)
const esfera=(r,a,b)=>(x,y,z)=>smax(hypot(y+.3155,z)-r,max(a-x,x-b),.0022)
const cuerda=(y0,g,inc,r)=>{const m=muneca(y0),p=[];for(let i=0;i<18;i++){const a=i*PI/9;let q=.06;for(let k=0;k<40;k++){const d=m(q*cos(a),y0,q*sin(a));if(d<1e-5)break;q-=d*.8}q+=g;p.push([q*cos(a),y0+inc*sin(a+.6),q*sin(a)])}return tubo(p,r,{n:54,cerrado:true})}
const cajaMuneca=s=>s<0?[-.44,.57,-.055,-.31,.68,.055]:[.31,.57,-.055,.44,.68,.055]

const w=[-1,1]
export const piezas=[
 {n:'camiseta',g:'ropa',zona:'camiseta',viste:'rayas',tipo:1,f:camiseta,caja:[-.33,.48,-.17,.33,.945,.17],h:.0046,error:.00036,pd:.12,color:MARFIL,pesos:pesoCamiseta,dato:datoCamiseta,costo:9},
 {n:'cuello',g:'ropa',zona:'camiseta',viste:'rayas',tipo:0,f:cuelloTela,caja:[-.09,.88,-.11,.09,.95,.075],h:.0036,error:.00035,color:ROJO,pesos:(x,y,z)=>N(['pecho',.8],['cuello',.2]),bajo:[(x,y,z)=>camiseta(x,y,z)+.001]},
 {n:'pantalon',g:'ropa',tipo:2,f:pantalon,caja:[-.215,.385,-.155,.215,.605,.155],h:.0056,error:.00042,pd:.10,color:TURQ,pesos:pesoPantalon,dato:(x,y,z)=>[baja(x,y),z,abs(x)-.10],tira:(x,y)=>y>.572,costo:6},
 {n:'vuelta',g:'ropa',tipo:0,f:vuelta,caja:[-.225,.375,-.13,.225,.45,.13],h:.0050,error:.00040,color:MAR,pesos:pesoPantalon,costo:4},
 ...w.flatMap(s=>[
  {n:'calcetin'+s,g:'ropa',tipo:3,f:enPierna(s,calcetin),caja:s<0?[-.19,.10,-.075,-.045,.25,.07]:[.045,.10,-.075,.19,.25,.07],h:.0042,error:.00035,color:MARFIL,pesos:pesoPierna(s),dato:enPierna(s,(x,y,z)=>[y,Math.atan2(x,z)*.05,0]),tira:(x,y)=>y<.078},
  {n:'huella'+s,g:'ropa',tipo:6,f:enPie(s,huella),caja:cajaPie(s),h:.0042,error:.0005,color:CUERO,pesos:pesoPie(s),bajo:[enPie(s,media)]},
  {n:'media'+s,g:'ropa',tipo:6,f:enPie(s,media),caja:cajaPie(s),h:.0040,error:.0004,color:MARFIL,pesos:pesoPie(s),bajo:[enPie(s,empeine)]},
  {n:'filete'+s,g:'ropa',tipo:6,f:enPie(s,filete),caja:cajaPie(s),h:.0022,error:.0004,color:ROJO,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>media(x,y,z)+.0036)]},
  {n:'pala'+s,g:'ropa',tipo:4,f:enPie(s,pala),caja:cajaPie(s),h:.0040,error:.00035,color:ROJO,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>media(x,y,z)+.002)]},
  {n:'capucha'+s,g:'ropa',tipo:6,f:enPie(s,capucha),caja:cajaPie(s),h:.0036,error:.00035,color:MARFIL,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>media(x,y,z)+.002),enPie(s,(x,y,z)=>empeine(x,y,z)-.0005)],margen:.0015},
  {n:'ribete'+s,g:'ropa',tipo:6,f:enPie(s,ribete),caja:cajaPie(s),h:.0020,error:.00035,color:0xd6351f,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>media(x,y,z)+.002),enPie(s,empeine)],margen:.0012},
  {n:'ojetera'+s,g:'ropa',tipo:4,f:enPie(s,ojetera),caja:cajaPie(s),h:.0032,error:.00035,color:0xff6a4a,pesos:pesoPie(s),bajo:[enPie(s,empeine)],margen:.001},
  {n:'acolchado'+s,g:'ropa',tipo:0,f:enPie(s,acolchado),caja:cajaPie(s),h:.0034,error:.0004,color:0xffd9a8,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>pala(x,y,z)+.0015)]},
  {n:'lengua'+s,g:'ropa',tipo:4,f:enPie(s,lengua),caja:cajaPie(s),h:.0032,error:.0004,color:MARFIL,pesos:pesoPie(s),bajo:[enPie(s,empeine)]},
  {n:'cordon'+s,g:'ropa',tipo:0,f:enPie(s,cordon),caja:cajaPie(s),h:.0021,error:.00035,color:0xfffaf0,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>empeine(x,y,z)-.0012)],margen:.0010,costo:3},
  {n:'lazo'+s,g:'ropa',tipo:0,f:enPie(s,lazo),caja:cajaPie(s),h:.0020,error:.00035,color:0xfffaf0,pesos:pesoPie(s),costo:3},
  {n:'talonera'+s,g:'ropa',tipo:5,f:enPie(s,talonera),caja:cajaPie(s),h:.0030,error:.00035,color:ORO,pesos:pesoPie(s),bajo:[enPie(s,empeine)],margen:.0012},
  {n:'chapa'+s,g:'ropa',tipo:6,f:enPie(s,chapa(.0195,.0027)),caja:cajaPie(s),h:.0026,error:.0003,color:MARFIL,pesos:pesoPie(s),bajo:[enPie(s,empeine)],margen:.001},
  {n:'chapita'+s,g:'ropa',tipo:6,f:enPie(s,chapa(.0125,.0042)),caja:cajaPie(s),h:.0022,error:.0003,color:TURQ,pesos:pesoPie(s),bajo:[enPie(s,(x,y,z)=>empeine(x,y,z)-.0022)],margen:.001}
 ]),
 ...w.map(s=>({n:'pendiente'+s,g:'piel',zona:'cuerpo',viste:'siempre',tipo:7,f:(x,y,z)=>une(.0015,bola(.2790,-.1005,-.0060,.0098),bola(.2830,-.1200,-.0065,.0062))(s*x,y-CABEZA[1],z),caja:s<0?[-.31,1.09,-.03,-.255,1.16,.02]:[.255,1.09,-.03,.31,1.16,.02],h:.0026,error:.0004,color:ORO,pesos:()=>[[B.cabeza,1]]})),
 {n:'correa',g:'ropa',zona:'munecas',viste:'siempre',tipo:6,f:enBrazo(-1,correa),caja:cajaMuneca(-1),h:.0024,error:.0003,color:MAR,pesos:pesoBrazo(-1)},
 {n:'reloj',g:'ropa',zona:'munecas',viste:'siempre',tipo:7,f:enBrazo(-1,esfera(.0165,.0325,.0415)),caja:cajaMuneca(-1),h:.0020,error:.0003,color:ORO,pesos:pesoBrazo(-1)},
 {n:'esfera',g:'ropa',zona:'munecas',viste:'siempre',tipo:6,f:enBrazo(-1,esfera(.0128,.036,.0428)),caja:cajaMuneca(-1),h:.0018,error:.0003,color:0xfffbf0,pesos:pesoBrazo(-1)},
 {n:'agujas',g:'ropa',zona:'munecas',viste:'siempre',tipo:6,f:enBrazo(-1,une(.001,hueso([.0428,-.3155,0],[.0428,-.3085,.0015],.0012),hueso([.0428,-.3155,0],[.0428,-.3185,.0055],.0012))),caja:cajaMuneca(-1),h:.0009,error:.0003,color:TINTA,pesos:pesoBrazo(-1)},
 {n:'pulseraRoja',g:'ropa',zona:'munecas',viste:'siempre',tipo:0,f:enBrazo(1,cuerda(-.3205,.0030,.0030,.0040)),caja:cajaMuneca(1),h:.0022,error:.0003,color:ROJO,pesos:pesoBrazo(1),costo:2},
 {n:'pulseraOro',g:'ropa',zona:'munecas',viste:'siempre',tipo:0,f:enBrazo(1,cuerda(-.3110,.0032,-.0026,.0043)),caja:cajaMuneca(1),h:.0022,error:.0003,color:ORO,pesos:pesoBrazo(1),costo:2}
]
