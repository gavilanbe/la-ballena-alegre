// Gafas de bucear, modeladas puestas: la junta calca la cara. Subidas, descansan en el flequillo.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,huevo,caja,hueso,tubo,gira,mueve} from './sdf.mjs'
import {INDICE as B} from './huesos.mjs'
import {CABEZA,rostro} from './cuerpo.mjs'
import {N} from './cuerpo.mjs'
import {ORO} from './ropa.mjs'
const en=f=>mueve(f,0,CABEZA[1],0)
const O=[.1010,-.0100,.2560],GIRO=.27,cg=cos(GIRO),sg=sin(GIRO)
// Ejes de cada cristal: u hacia fuera, v arriba, w hacia delante.
const ejes=(x,z)=>{const a=abs(x)-O[0],b=z-O[2];return [a*cg-b*sg,a*sg+b*cg]}
const forma=(x,y,z)=>{const [u,w]=ejes(x,z),v=y-O[1],a=u>0?.0800:.0740,b=v>0?.0610:.0570,k=(abs(u/a)**2.5+abs(v/b)**2.5)**(1/2.5);return [(k-1)*min(a,b)*1.02,w,u,v]}
const junta=(x,y,z)=>{const [d,w]=forma(x,y,z);return smax(smax(abs(d-.0015)-.0065,w+.004,.003),-rostro(x,y,z)-.0010,.002)}
const montura=(x,y,z)=>{const [d,w]=forma(x,y,z);return smax(abs(d-.0045)-.0090,abs(w-.0010)-.0100,.0060)}
const filo=(x,y,z)=>{const [d,w]=forma(x,y,z);return smax(abs(d+.0035)-.0028,abs(w-.0105)-.0030,.002)}
const cristal=(x,y,z)=>{const [d,w,u,v]=forma(x,y,z);return smax(smax(d+.0020,w-.0050-.0100*max(0,1-(u/.08)**2-(v/.06)**2),.001),-.0060-w,.001)}
const puente=tubo([[-.0270,.0070,.2660],[-.0130,.0125,.2790],[0,.0140,.2820],[.0130,.0125,.2790],[.0270,.0070,.2660]],.0076,{n:16})
// Cinta elástica sobre el pelo: baja por las sienes y sube hacia la nuca.
const E=huevo(0,.045,-.022,.3000,.2860,.2940),alto=(x,z)=>mez(-.004,.118,paso(.55,2.75,abs(atan2(x,z+.022))))
const banda=(x,y,z)=>smax(smax(abs(E(x,y,z)+.0010)-.0052,abs(y-alto(x,z))-.0185,.003),z-.170,.003)
const cierre=(x,y,z)=>{const [d,w,u,v]=forma(x,y,z),X=abs(x)-.1960,Z=z-.1990,a=.86,p=X*cos(a)-Z*sin(a),r=X*sin(a)+Z*cos(a);return smax(smax(abs(p)-.0220,abs(y+.0050)-.0190,.006),abs(r)-.0085,.005)}
const g='gafas',m=B.gafas
const pesoCinta=(x,y,z)=>{const a=paso(.045,.175,z),b=paso(-.150,-.010,z);return N(['gafas',a],['gafasM',b*(1-a)],['cabeza',(1-a)*(1-b)])}
const p=(n,f,tipo,color,o={})=>({n,g,zona:'gafas',viste:'gafas',tipo,color,f:en(f),caja:[-.24,CABEZA[1]-.10,.10,.24,CABEZA[1]+.09,.31],h:.0040,error:.0005,pesos:()=>[[m,1]],...o,bajo:(o.bajo||[]).map(en)})
export const piezas=[
 p('junta',junta,6,0x0f4c66,{h:.0040,costo:4}),
 p('montura',montura,6,0xff6247,{h:.0040,costo:3}),
 p('filo',filo,6,0xfff4db,{h:.0028,bajo:[montura],margen:.0008,costo:3}),
 p('puente',puente,6,0xff6247,{h:.0032}),
 p('cierre',cierre,6,ORO,{h:.0034}),
 p('banda',banda,13,0x0f4c66,{caja:[-.32,CABEZA[1]-.05,-.34,.32,CABEZA[1]+.17,.20],h:.0052,pesos:pesoCinta,dato:(x,y,z)=>[y-CABEZA[1]-alto(x,z),atan2(x,z+.022)*.29,0],pd:.01,costo:5}),
 {...p('cristal',cristal,0,0x59d6e4,{h:.0050,error:.0004}),g:'cristal',luz:false}
]
