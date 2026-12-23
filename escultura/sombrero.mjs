// El sombrero de paja trenzada, con su cinta, el lazo y la margarita. En ejes de la cabeza.
import {sin,cos,min,max,abs,sqrt,hypot,atan2,PI,lim,mez,paso,camp,smin,smax,une,bola,huevo,caja,hueso,tubo,torneado,mueve,gira,matriz,aplica} from './sdf.mjs'
import {INDICE as B} from './huesos.mjs'
import {CABEZA} from './cuerpo.mjs'
import {ROJO,ORO} from './ropa.mjs'
import {lamina} from './laminas.mjs'
// Se modela derecho, con el ala en y=0, y se cala un poco hacia atrás.
const en=f=>gira(f,[-.105,0,.030],[0,CABEZA[1]+.196,-.022])
const lado=torneado([[-.040,.307,.304,0,0],[.020,.302,.298,0,0],[.075,.294,.290,0,-.001],[.125,.283,.278,0,-.002],[.170,.270,.265,0,-.003],[.260,.240,.236,0,-.003]],{tapa:.006}),copa=(x,y,z)=>smax(lado(x,y,z),y-.2060,.085)
const hoyo=huevo(0,.2300,-.004,.165,.0420,.130),macizo=(x,y,z)=>smax(copa(x,y,z),-hoyo(x,y,z),.030)
const canto=a=>.4180+.0060*cos(2*a+.5)+.0035*sin(3*a+1.2)
const ala=(x,y,z)=>{
 const r=hypot(x,z),a=atan2(x,z),v=paso(.300,.420,r)
 // El ala cae un poco delante y detrás, sube a los lados y ondea.
 const h=-.0050-.0260*v*(.55+.45*cos(2*a))+.0120*v*(1-cos(2*a))*.5+.0060*v*sin(5*a+.8)+.0070*v*sin(a-.6)
 return smax(abs(y-h)-.0056,r-canto(a),.005)*.93
}
const paja=(x,y,z)=>{
 let d=smin(smax(macizo(x,y,z),-.004-y,.003),ala(x,y,z),.018)
 return smax(d,-max(macizo(x,y,z)+.0120,y-.30),.004)
}
const ribeteAla=(()=>{const p=[];for(let i=0;i<30;i++){const a=i*PI/15,r=canto(a)-.002,v=1;p.push([r*sin(a),-.0050-.0260*v*(.55+.45*cos(2*a))+.0120*v*(1-cos(2*a))*.5+.0060*v*sin(5*a+.8)+.0070*v*sin(a-.6),r*cos(a)])}return tubo(p,.0078,{n:120,cerrado:true})})()
// La cinta es una lámina, no un volumen: así el borde sale limpio.
const cinta=()=>{
 const m=lamina((u,v)=>{const g=u*2*PI,y=.0410+.0290*(2*v-1)+.0016*sin(3*g);let r=.31;for(let k=0;k<18;k++)r-=macizo(sin(g)*r,y,cos(g)*r)-.0040;return [sin(g)*r,y,cos(g)*r]},{nu:96,nv:8,g:.0062,aro:true,hacia:p=>[p[0],0,p[2]]}),G=matriz(-.105,0,.030)
 for(let i=0;i<m.p.length;i+=3){const p=aplica(G,m.p.slice(i,i+3),[0,CABEZA[1]+.196,-.022]),n=aplica(G,m.n.slice(i,i+3),[0,0,0]);for(let e=0;e<3;e++){m.p[i+e]=p[e];m.n[i+e]=n[e]}}
 return {p:m.p,n:m.n,i:m.i}}
// Lazo: dos bucles huecos, el nudo y dos colas que caen sobre el ala.
const A0=-2.62,LZ=[.306*sin(A0),.0440,.303*cos(A0)]
const enLazo=f=>gira(f,[0,A0,0],[LZ[0],LZ[1],LZ[2]])
const bucle=s=>{const e=gira(huevo(0,0,0,.0660,.0380,.0250),[0,-s*.24,s*.20],[s*.0640,.0080,.0190]),i=gira(huevo(s*.0110,0,.002,.0500,.0220,.0195),[0,-s*.24,s*.20],[s*.0710,.0080,.0205]);return (x,y,z)=>smax(e(x,y,z)-.0016*sin(70*y+20*x),-i(x,y,z),.005)}
const cola=(s,l)=>{const k=tubo([[s*.004,-.004,.012],[s*.020,-.026,.022],[s*.034,-.046,.046],[s*.046,-.048,.046+l]],[.0130,.0155,.0175,.0185],{n:22});return (x,y,z)=>k(x,y,z)}
const plana=(f,s,l)=>{ // cola aplastada: una tira fina que sigue el mismo camino
 const c=[[s*.004,-.004,.013],[s*.018,-.026,.021],[s*.031,-.0415,.044],[s*.044,-.0440,.044+l]],e=tubo(c,.0001,{n:26});return (x,y,z)=>{const d=e(x,y,z),t=lim((z-.012)/(.034+l)),n=mez(1,.12,paso(.0,.45,t)),v=y-(z<.021?mez(-.004,-.026,lim((z-.013)/.008)):z<.044?mez(-.026,-.0415,(z-.021)/.023):-.0425);const g=abs(v*(1-n*.7))-.0030;return smax(max(g,sqrt(max(0,d*d-v*v*.8))-mez(.0120,.0185,t)),z-.044-l+.45*abs(x-s*(.031+.013*t)),.0025)*.75}}
const lazada=une(.004,bucle(-1),bucle(1))
const nudo=huevo(0,.0040,.0200,.0195,.0235,.0185)
// Margarita con dos hojas, al otro lado.
const A1=1.12,MG=[.300*sin(A1),.0500,.296*cos(A1)],enFlor=f=>gira(f,[-.10,A1,0],MG)
export const margarita=(n,r,w,g=.0060)=>(x,y,z)=>{const a=atan2(x,y),k=2*PI/n,b=a-k*Math.round(a/k),h=hypot(x,y),u=h*sin(b),v=h*cos(b)-r*.60;return hypot(u/w,v/(r*.44),(z-.0050-.10*h+1.6*u*u/r)/g)*g*.9-g*.9}
const petalos=margarita(9,.0400,.0105),boton=huevo(0,0,.0085,.0130,.0130,.0085)
const hoja=(a,l)=>gira((x,y,z)=>{const t=y/l,w=.0125*sqrt(max(0,sin(PI*lim(t*.96+.02))));return smax(abs(x)-w,abs(z-.0010-.22*abs(x)+.9*(t-.4)**2*.012)-.0022,.0015)*.8},[-.12,0,a],[0,0,.0010])
const hojas=une(.001,hoja(2.05,.062),hoja(-.72,.056))
const g='sombrero',CJ=[-.46,CABEZA[1]+.08,-.50,.46,CABEZA[1]+.50,.46],peso=()=>[[B.gorro,1]]
const p=(n,f,tipo,color,o={})=>({n,g,zona:'sombrero',viste:'gorro',tipo,color,f:en(f),caja:CJ,h:.0040,error:.0005,pesos:peso,...o,bajo:(o.bajo||[]).map(en)})
const cerca=(c,r)=>{const m=[0,1,2].map(i=>c[i]);return [m[0]-r,CABEZA[1]+.196+m[1]-r,m[2]-.022-r,m[0]+r,CABEZA[1]+.196+m[1]+r,m[2]-.022+r]}
export {macizo}
export const piezas=[
 p('paja',paja,11,0xf0bd62,{h:.0062,error:.0009,costo:9}),
 p('ribeteAla',ribeteAla,11,0xdb9a40,{h:.0060,error:.0015,costo:6}),
 {...p('cinta',macizo,12,ROJO,{error:0,dato:en((x,y,z)=>[.0290-abs(y-.0410),1,0]),pd:.02}),f:undefined,hecha:cinta},
 p('lazada',enLazo(lazada),0,ROJO,{caja:cerca(LZ,.16),h:.0044,costo:3}),
 p('nudo',enLazo(nudo),0,0xd93a26,{caja:cerca(LZ,.05),h:.0034}),
 ...[[-1,.052],[1,.040]].map(([s,l],i)=>p('cola'+i,enLazo(plana(null,s,l)),0,i?ROJO:0xe8432e,{caja:cerca([LZ[0]*1.15,LZ[1]-.03,LZ[2]*1.15],.10),h:.0030,costo:4})),
 p('petalos',enFlor(petalos),6,0xfffbf0,{pesos:()=>[[B.flor,1]],caja:cerca(MG,.07),h:.0024,error:.0003,costo:2}),
 p('botonFlor',enFlor(boton),0,ORO,{pesos:()=>[[B.flor,1]],caja:cerca(MG,.04),h:.0026}),
 p('hojas',enFlor(hojas),6,0x178f7d,{pesos:()=>[[B.flor,1]],caja:cerca(MG,.09),h:.0026,costo:2})
]
