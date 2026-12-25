// La Ballenita: bici de camping de cuadro abierto, goma ancha y cubrecadenas con forma de ballena.
// Origen entre los dos apoyos, eje X de giro de las ruedas y avance en +Z, igual que Anahí.
// Las piezas se dibujan aquí con bici-kit.js, de qué están hechas lo dice bici-tela.js y lo que se le
// cuelga (cintas, banderín, cromo en los radios…) está en bici-adornos.js.
import * as T from 'three'
import {crearKit} from './bici-kit.js'
import {telaBici,TIPO as t} from './bici-tela.js'
import {ADORNOS,crearPercha} from './bici-adornos.js'
import {deshace} from './luz-personas.js'
export {geometriaAccesorio} from './accesorios.js'
const {sin,cos,PI,abs,min,max,exp,hypot,atan2}=Math,tau=2*PI
export const RUEDA=.23,EJES=.43
const R=RUEDA,dist=EJES,biela=.104,puñoX=.235,puñoY=.782,puñoZ=.27
// La dirección va inclinada, como en una bici de verdad: gira sobre la pipa.
const CAIDA=.314,pipa=y=>.405-(y-R)*Math.tan(CAIDA),ejeY=.57,ejeZ=pipa(ejeY)
const enPipa=new T.Matrix4().makeRotationX(-CAIDA).setPosition(0,ejeY,ejeZ),fueraPipa=enPipa.clone().invert()
const crema='#f6e7c6',negro='#20262a',tinta='#101416',hueso='#fff6e2'
const S=[-1,1]

// ── Piezas ──────────────────────────────────────────────────────────────────
function guardabarros(k,z,a0,a1){
 const r=.264,w=.0465,sec=[];for(let i=0;i<=8;i++){const s=-1+i/4;sec.push([s,-.017*s**4-.002*s*s,10+(s+1)/2])}
 sec.push([1.055,-.022,11],[1,-.027,11]);for(let i=0;i<=6;i++){const s=1-i/3;sec.push([s*.95,-.0065-.017*s**4,-1])}sec.push([-1,-.027,10],[-1.055,-.022,10])
 const n=k.pasos(26),m=k.pasos(6),N=n+2*m,L=(a1-a0)*r,punta=.042,x=i=>i<m?punta*(1-cos(i/m*PI/2)):i>N-m?L-punta*(1-cos((N-i)/m*PI/2)):punta+(L-2*punta)*(i-m)/n
 k.de(t.pintura,0xffffff,()=>k.rejilla(N,sec.length,(i,j)=>{const u=x(i),a=a0+u/r,[s,d]=sec[j%sec.length],f=min(1,min(u,L-u)/punta),an=Math.sqrt(max(0,1-(1-f)**2))*.985+.015,q=r+d*(.35+.65*an);return [w*s*an,R+q*cos(a),z+q*sin(a)]},{cierraJ:true,uv:(i,j)=>[x(i),sec[j%sec.length][2]]}))
}
const racor=(k,a,b,r,ancho=1)=>k.de(t.plastico,crema,()=>k.tubo([[...a,r],[...b,r]],{n:14,tapa:[.35,.35],ancho}))
function cuadro(k){
 const {de,tubo,torno,caja,sumar}=k
 k.tapaAro(0,R,-dist,.198,.030)
 // El lomo, de una pieza, como un cuello de cisne
 de(t.pintura,0xffffff,()=>tubo([[0,.532,.3066,.0235],[0,.474,.283,.0262],[0,.378,.212,.0295],[0,.300,.112,.0308],[0,.262,.010,.0295],[0,.258,-.040,.024]],{n:16,ancho:.88}))
 de(t.pintura,0x000000,()=>{
  tubo([[0,.601,.2845,.0128],[0,.545,.245,.0128],[0,.462,.128,.0128],[0,.424,.018,.0128],[0,.414,-.066,.0128]])
  for(const s of S){
   tubo([[.008*s,.414,-.058,.0118],[.032*s,.402,-.128,.0112],[.050*s,.350,-.255,.0106],[.056*s,.262,-.392,.0106],[.057*s,.232,-.428,.0112]])
   tubo([[.026*s,.234,-.012,.0148],[.046*s,.231,-.150,.0126],[.055*s,.230,-.300,.0116],[.057*s,.230,-.428,.0122]],{n:9})
  }
  tubo([[0,.226,.001,.0225],[0,.446,-.0764,.0212]],{n:14,tapa:[1,0]})
  tubo([[0,.500,pipa(.500),.0262],[0,.630,pipa(.630),.0262]],{n:16,tapa:[0,0]})
  tubo([[-.046,R,0,.0345],[.046,R,0,.0345]],{n:18,tapa:[.12,.12]})
  tubo([[0,.480,.196,.0085],[0,.388,.214,.0085]],{n:7})
 })
 // Racores crema: tapan las juntas y dibujan la silueta
 racor(k,[0,.497,pipa(.497)],[0,.511,pipa(.511)],.0298);racor(k,[0,.618,pipa(.618)],[0,.633,pipa(.633)],.0298)
 racor(k,[0,.519,.3022],[0,.500,.2946],.0288,.9);racor(k,[0,.430,-.0709],[0,.446,-.0764],.0252)
 racor(k,[0,.252,-.0092],[0,.270,-.0155],.0262)
 for(const s of S)racor(k,[.0565*s,.2305,-.408],[.057*s,.2305,-.418],.0146)
 de(t.cromo,hueso,()=>{
  tubo([[0,.440,-.0745,.0136],[0,.497,-.0945,.0136]],{n:12});torno([[.0245,0],[.0262,.003],[.0262,.011],[.0215,.014]],{n:16,centro:[0,.444,-.0757],eje:[0,cos(.334),-sin(.334)]})
  tubo([[-.026,.449,-.093,.0052],[.034,.449,-.093,.0052]],{n:6})
  for(const s of S){torno([[.001,-.004],[.0125,-.004],[.0138,0],[.0138,.006],[.0085,.010],[.0085,.018],[.001,.020]],{n:6,centro:[.064*s,R,-dist],eje:[s,0,0]})
   tubo([[.066*s,R+.006,-.434,.0036],[.052*s,R+.215,-.560,.0036]],{n:5});tubo([[.066*s,R+.004,-.436,.0044],[.064*s,.36,-.462,.0044],[.060*s,.510,-.470,.0044]],{n:6})}
  // El portabultos: un solo tubo que da la vuelta
  tubo([[.019,.440,-.086,.0062],[.040,.452,-.155,.0062],[.056,.474,-.222,.0062],[.064,.508,-.285,.0062],[.066,.516,-.380,.0062],[.066,.516,-.520,.0062],[.050,.516,-.580,.0062],[0,.516,-.592,.0062],[-.050,.516,-.580,.0062],[-.066,.516,-.520,.0062],[-.066,.516,-.380,.0062],[-.064,.508,-.285,.0062],[-.056,.474,-.222,.0062],[-.040,.452,-.155,.0062],[-.019,.440,-.086,.0062]],{n:8,m:52})
  for(const z of [-.300,-.405,-.510])tubo([[-.064,.516,z,.0046],[.064,.516,z,.0046]],{n:6})
  // Piloto: copa de cromo
  torno([[.012,-.050],[.021,-.042],[.0275,-.020],[.0300,0],[.0312,.004],[.0290,.008]],{n:18,centro:[0,.392,-.684],eje:[0,.20,-.98]})
 })
 de(t.piloto,hueso,()=>sumar(new T.SphereGeometry(.0278,k.caras(16),8,0,tau,0,PI/2).scale(1,.62,1).rotateX(-PI/2-.20),0,.3932,-.6895,0,0,0,(x,y)=>[x,y-.392]))
 guardabarros(k,-dist,-1.90,1.22)
 // La matrícula cuelga del portabultos; el nombre va en una malla aparte
 de(t.plastico,crema,()=>caja(0,.482,-.6035,.166,.062,.0060,.0028,-.12));de(t.cromo,hueso,()=>{for(const s of S)tubo([[.058*s,.516,-.572,.0038],[.058*s,.500,-.600,.0038]],{n:5})})
 // Toalla doblada bajo dos gomas elásticas
 de(t.toalla,hueso,()=>{const uv=(x,y,z)=>[x+.004,z+y*3];caja(0,.5345,-.432,.186,.026,.224,.0125,0,0,0,uv);caja(.003,.5580,-.430,.178,.023,.214,.0112,0,.02,0,uv)})
 de(t.pulpo,hueso,()=>{for(const z of [-.362,-.498])tubo([[.066,.520,z,.0052],[.0905,.526,z,.0056],[.0990,.545,z,.0056],[.0930,.570,z,.0056],[.045,.5745,z,.0056],[0,.5755,z,.0056],[-.045,.5745,z,.0056],[-.0930,.570,z,.0056],[-.0990,.545,z,.0056],[-.0905,.526,z,.0056],[-.066,.520,z,.0052]],{n:7,m:26})})
 // La ballena que tapa la cadena
 const V=[[.018,.114],[.070,.102],[.108,.068],[.126,.016],[.119,-.036],[.086,-.080],[.030,-.102],[-.030,-.099],[-.100,-.078],[-.180,-.050],[-.250,-.030],[-.305,-.014],[-.338,.004],[-.366,.036],[-.386,.070],[-.424,.074],[-.452,.090],[-.446,.108],[-.412,.114],[-.384,.108],[-.366,.098],[-.350,.118],[-.318,.134],[-.290,.128],[-.292,.108],[-.316,.092],[-.338,.068],[-.330,.044],[-.300,.034],[-.250,.040],[-.180,.060],[-.105,.090],[-.040,.110]]
 de(t.ballena,hueso,()=>k.placa(V,{grosor:.0105,bisel:.0048,curva:4,lleva:(a,b,h)=>[-.0700-h,R+b,a],uv:(a,b)=>[a,b]}))
 de(t.pintura,0x000000,()=>k.placa(V,{grosor:.0070,bisel:.0025,fuera:.0062,curva:4,lleva:(a,b,h)=>[-.0668-h,R+b,a],uv:()=>[0,-1]}))
 de(t.cromo,hueso,()=>{tubo([[-.058,R,-.300,.0045],[-.070,R,-.300,.0045]],{n:5})})
}
function cadenaDe(k){
 // Correa de eslabones: la forma no se mueve, corre el dibujo
 const p=.0775,c=.0265,al=-Math.asin((p-c)/dist),be=PI-al,l=dist*cos(al),m1=p*(be-al),m2=m1+l,m3=m2+c*(PI+2*al),L=m3+l,n=k.pasos(84),x=-.0500
 const en=u=>{let y,z,a;if(u<m1){a=al+u/p;y=p*cos(a);z=p*sin(a)}else if(u<m2){a=be;y=p*cos(a)-(u-m1)*sin(a);z=p*sin(a)+(u-m1)*cos(a)}else if(u<m3){a=be+(u-m2)/c;y=c*cos(a);z=-dist+c*sin(a)}else{a=al;y=c*cos(a)-(u-m3)*sin(a);z=-dist+c*sin(a)+(u-m3)*cos(a)}return [y,z,cos(a),sin(a)]}
 k.de(t.cadena,hueso,()=>k.rejilla(n,4,(i,j)=>{const [y,z,ny,nz]=en(i%n/n*L),h=[.0045,.0045,-.0045,-.0045][j%4],w=[-.0040,.0040,.0040,-.0040][j%4];return [x+w,R+y+ny*h,z+nz*h]},{cierraI:true,cierraJ:true,uv:(i,j)=>[i/n*L,j/4]}))
 k.de(t.cromo,hueso,()=>k.torno([[.012,-.003],[.0265,-.003],[.0265,.003],[.012,.003]],{n:20,centro:[x,R,-dist],eje:[1,0,0]}))
}
function sillin(k){
 const z0=-.208,z1=.052,n=k.pasos(20),m=k.caras(22),w=z=>{const f=(z-z0)/(z1-z0),at=.108*Math.sqrt(max(0,1-(max(0,.30-f)/.30)**2.4)),na=.0275;return f<.30?max(.004,at):na+(.108-na)*(.5+.5*cos(PI*min(1,(f-.30)/.52)))},alto=z=>{const f=(z-z0)/(z1-z0);return .0215-.010*sin(PI*min(1,f*1.12))+.006*max(0,f-.72)}
 k.de(t.cuero,'#a4502b',()=>k.rejilla(n,m,(i,j)=>{const f=i/n,z=z0+(z1-z0)*(.5-.5*cos(PI*f)),fin=Math.sqrt(max(0,1-max(0,(z-z1+.024)/.024)**2)),a=j/m*tau,W=w(z)*fin+.0008,H=alto(z),c=cos(a),s=sin(a);return [W*Math.sign(c)*abs(c)**.72,.5035+(s>=0?H*s**.80:-(.012+.026*min(1,(z1-z)/.20))*abs(s)**.42)*(.2+.8*fin),z]},{cierraJ:true,reves:true}))
 k.de(t.laton,hueso,()=>{for(const s of S)k.bola(.083*s,.5165,-.186,.0062,.0042,.0062,8)})
}
function muelles(k){
 k.de(t.cromo,hueso,()=>{for(const s of S){const n=k.pasos(52);k.rejilla(n,k.caras(6),(i,j)=>{const a=i/n*tau*3.6,b=j/k.caras(6)*tau,r=.0185+.0040*cos(b);return [s*.060+r*cos(a),.4395+.0465*i/n+.0040*sin(b),-.158+r*sin(a)]},{cierraJ:true});k.tubo([[s*.060,.4365,-.158,.0050],[s*.030,.4365,-.118,.0050],[0,.456,-.082,.0062]],{n:6})}
  k.tubo([[0,.4865,.018,.0046],[0,.478,-.050,.0050],[0,.484,-.094,.0050]],{n:6})})
}
function direccion(k){
 const {de,tubo,torno,bola,caja,sumar}=k
 k.tapaAro(0,R,dist,.198,.030);guardabarros(k,dist,-1.72,.84)
 de(t.pintura,0x000000,()=>{for(const s of S)tubo([[0,.4955,pipa(.4955),.0165],[.034*s,.494,.3215,.0168],[.0545*s,.452,.3380,.0162],[.0590*s,.350,.3710,.0142],[.0590*s,.268,.4030,.0118],[.0590*s,.232,.4290,.0112]],{n:11})})
 for(const s of S)racor(k,[.0590*s,.330,.3780],[.0590*s,.318,.3828],.0162)
 de(t.cromo,hueso,()=>{
  for(const s of S){torno([[.001,-.004],[.0120,-.004],[.0132,0],[.0132,.006],[.0080,.010],[.0080,.017],[.001,.019]],{n:6,centro:[.0655*s,R,dist],eje:[s,0,0]});tubo([[.069*s,R-.004,.426,.0034],[.050*s,R+.062,.183,.0034]],{n:5})}
  tubo([[0,.625,pipa(.625),.0158],[0,.690,pipa(.690),.0158],[0,.716,.274,.0158],[0,.724,.335,.0172],[0,.724,.352,.0172]],{n:12});torno([[.030,0],[.0315,.004],[.026,.012],[.018,.015]],{n:18,centro:[0,.632,pipa(.632)],eje:[0,cos(CAIDA),-sin(CAIDA)]})
  for(const s of S)tubo([[0,.7235,.350,.0128],[.050*s,.7240,.352,.0118],[.107*s,.7300,.350,.0114],[.147*s,.7600,.322,.0114],[.186*s,.7815,.276,.0114],[.216*s,.7820,.270,.0114],[.290*s,.7820,.270,.0114]],{n:11,m:22})
  // Manetas
  for(const s of S)tubo([[.176*s,.7720,.288,.0068],[.200*s,.7590,.314,.0058],[.240*s,.7540,.322,.0052],[.286*s,.7520,.318,.0058]],{n:7})
  torno([[.0372,-.004],[.0402,0],[.0402,.010],[.0372,.013]],{n:24,centro:[0,.524,.578],eje:[0,0,1]})
 })
 de(t.puno,hueso,()=>{for(const s of S)tubo([[.178*s,.782,.270,.0230],[.184*s,.782,.270,.0230],[.187*s,.782,.270,.0188],[.240*s,.782,.270,.0202],[.286*s,.782,.270,.0194],[.291*s,.782,.270,.0218],[.297*s,.782,.270,.0218]],{n:14,suave:false,tapa:[.2,.5]})})
 de(t.plastico,negro,()=>{for(const s of S)torno([[.0150,0],[.0150,.014]],{n:12,centro:[.166*s,.7760,.288],eje:[s,.2,-.5]})})
 de(t.cable,tinta,()=>{for(const s of S){tubo([[.172*s,.7690,.294,.0030],[.150*s,.7050,.392,.0030],[.070*s,.6250,.352,.0030],[.034*s,.5600,.318,.0030],[.040*s,.5000,.330,.0030]],{n:5,m:16})}})
 // Faro sobre el guardabarros, debajo de la cesta
 de(t.acento,hueso,()=>torno([[.0010,-.118],[.0100,-.114],[.0230,-.088],[.0325,-.048],[.0365,-.006],[.0370,0]],{n:22,centro:[0,.524,.578],eje:[0,0,1]}))
 de(t.pintura,0,()=>tubo([[0,.4985,.470,.0095],[0,.508,.500,.0095]],{n:8}))
 de(t.foco,hueso,()=>sumar(new T.SphereGeometry(.0365,k.caras(22),8,0,tau,0,PI/2).scale(1,.42,1).rotateX(PI/2),0,.524,.584,0,0,0,(x,y)=>[x,y-.524]))
 // Timbre: base y abrazadera
 de(t.cromo,hueso,()=>{torno([[.0110,-.016],[.0110,-.006],[.0290,-.002],[.0300,.001]],{n:18,centro:[.135,.7860,.332]})})
}
function campana(k){k.de(t.laton,hueso,()=>k.torno([[.0325,-.001],[.0345,.001],[.0338,.006],[.0300,.0165],[.0220,.0245],[.0110,.0290],[.0065,.0298],[.0060,.0335],[.0040,.0350],[.0004,.0355]],{n:26,centro:[.135,.7880,.332]}))}
function palanca(k){k.de(t.cromo,hueso,()=>{k.tubo([[.131,.7815,.333,.0052],[.146,.7805,.306,.0050],[.152,.7790,.286,.0058]],{n:7});k.bola(.152,.7795,.284,.0095,.0050,.0095,10)})}
function cesto(k){
 const zc=.489,y0=.568,y1=.722,n=k.pasos(9),m=k.caras(44),W=f=>.128+.032*f+.004*sin(PI*f),L=f=>.088+.026*f+.004*sin(PI*f),se=(c,e)=>Math.sign(c)*abs(c)**e,pto=(f,a)=>[W(f)*se(cos(a),.62),y0+(y1-y0)*f,zc+L(f)*se(sin(a),.62)]
 const lar=[0];for(let j=1;j<=m;j++){const a=pto(.5,(j-1)/m*tau),b=pto(.5,j/m*tau);lar.push(lar[j-1]+hypot(a[0]-b[0],a[2]-b[2]))}
 const cu=.0225*2,aj=Math.round(lar[m]/cu)*cu/lar[m]
 k.de(t.mimbre,hueso,()=>{
  k.rejilla(n,m,(i,j)=>pto(i/n,j/m*tau),{cierraJ:true,uv:(i,j)=>[lar[j]*aj,(y1-y0)*i/n]})
  k.rejilla(3,m,(i,j)=>{const p=pto(0,j/m*tau),f=max(.02,i/3);return [p[0]*f,y0+.0005,zc+(p[2]-zc)*f]},{cierraJ:true,uv:(i,j)=>{const p=pto(0,j/m*tau);return [p[0]*i/3,(p[2]-zc)*i/3]}})
  const aro=(f,r,vueltas)=>{const q=Array.from({length:33},(_,i)=>{const p=pto(f,i/32*tau);return [...p,r]});k.tubo(q,{n:9,m:k.pasos(64),tapa:[0,0],ref:[0,1,0],uv:(u,v)=>[u*1.35+v*.045,v*.0196+u*.35]})}
  aro(1,.0102);aro(0,.0088)
 })
 k.de(t.cuero,'#8a3f22',()=>{for(const s of S){k.tubo([[.072*s,.655,.383,.0085],[.072*s,.727,.379,.0085],[.074*s,.738,.362,.0085],[.074*s,.724,.345,.0085]],{n:8,ancho:1,uv:u=>[u,-1]})}})
 k.de(t.laton,hueso,()=>{for(const s of S)k.caja(.072*s,.690,.3735,.024,.016,.005,.002)})
}
function pan(k){
 // El pañuelo y dos barras: la bici del camping es la de ir a por el pan
 const m=k.caras(30),n=k.pasos(7)
 k.de(t.vichy,hueso,()=>{k.rejilla(n,m,(i,j)=>{const f=i/n,a=j/m*tau,o=.010*sin(a*5+1)+.007*sin(a*9),se=(c,e)=>Math.sign(c)*abs(c)**e,x=(.140*f)*se(cos(a),.66),z=.489+(.096*f)*se(sin(a),.66);return [x,.700+.020*(1-f)+o*f+.012*sin(f*5),z]},{cierraJ:true,uv:(i,j)=>{const f=i/n,a=j/m*tau;return [.16*f*cos(a),.16*f*sin(a)]},reves:true})
  // La punta que cuelga por delante
  k.rejilla(6,8,(i,j)=>{const f=i/6,g=j/8-.5,w=.170*(1-f*.94);return [-.018+g*w,.728-.010*cos(g*3)-.088*f+.010*sin(f*PI)*0,.605+.016*sin(min(1,f*2.4)*PI/2)-.010*f+.0035*sin(g*16+f*3)]},{uv:(i,j)=>[(j/8-.5)*.17+.013,i/6*.105]})})
 k.de(t.pan,hueso,()=>{const barra=(x,z,g,l,r)=>{const c=cos(g),s=sin(g),q=[[-.5,.55],[-.40,.92],[-.2,1],[0,1.04],[.2,1],[.40,.92],[.5,.55]].map(([f,e])=>[x+s*f*l,.735+c*f*l*.42,z+c*f*l*.16+f*.02,r*e]);k.tubo(q,{n:12,ref:[0,0,1]})};barra(.048,.482,1.18,.250,.0235);barra(.028,.520,1.30,.225,.0225)})
}
function goma(k,z,tipo){
 const n=k.pasos(56),m=k.caras(18),se=(c,e)=>Math.sign(c)*abs(c)**e
 k.de(tipo,hueso,()=>k.rejilla(n,m,(i,j)=>{const a=i/n*tau,f=j/m*tau+PI,q=.1975+.0325*se(cos(f),.86),x=.0360*se(sin(f),.82);return [x,R+q*cos(a),z+q*sin(a)]},{cierraI:true,cierraJ:true,uv:(i,j)=>[i/n*Math.round(tau*R/.047)*.047,j/m]}))
}
function llanta(k){
 // Se dibuja centrada en su eje
 const {de,torno,tubo,caja}=k
 de(t.cromo,hueso,()=>{torno([[.1555,-.004],[.1570,-.012],[.1700,-.0235],[.1765,-.0245],[.1765,-.020],[.1680,-.013],[.1680,.013],[.1765,.020],[.1765,.0245],[.1700,.0235],[.1570,.012],[.1555,.004],[.1550,0]],{n:52,eje:[1,0,0]})
  torno([[.0110,-.047],[.0125,-.046],[.0125,-.036],[.0275,-.034],[.0275,-.030],[.0165,-.027],[.0145,0],[.0165,.027],[.0275,.030],[.0275,.034],[.0125,.036],[.0125,.046],[.0110,.047]],{n:20,eje:[1,0,0]})})
 de(t.acento,hueso,()=>{for(const s of S)torno(s>0?[[.1600,.0165],[.1665,.0222],[.1672,.0216]]:[[.1672,-.0216],[.1665,-.0222],[.1600,-.0165]],{n:48,eje:[1,0,0]})})
 de(t.cable,tinta,()=>tubo([[0,-.157,0,.0042],[0,-.136,0,.0036]],{n:6}));de(t.plastico,crema,()=>tubo([[0,-.137,0,.0050],[0,-.129,0,.0046]],{n:7}))
}
function radios(k){
 k.de(t.cromo,hueso,()=>{for(let i=0;i<20;i++){const s=i%2?1:-1,a=tau*i/20,b=a+(i%4<2?.62:-.62);k.tubo([[s*.0315,.0235*cos(b),.0235*sin(b),.0017],[s*.004,.1575*cos(a),.1575*sin(a),.0017]],{n:4,m:1,tapa:[0,0],suave:false})}})
 k.de(t.ambar,hueso,()=>{for(const g of [.157,.157+PI])k.en(new T.Matrix4().makeRotationX(g),()=>k.caja(0,.112,0,.011,.024,.064,.0045,0,0,0,(x,y,z)=>[y,z]))})
}
function plato(k){
 const {de,torno,tubo}=k
 de(t.cromo,hueso,()=>{
  torno([[.060,-.0022],[.0775,-.0022],[.0800,0],[.0775,.0022],[.060,.0022],[.0600,-.0022]],{n:44,centro:[-.050,0,0],eje:[1,0,0]})
  for(let i=0;i<5;i++){const a=i*tau/5;tubo([[-.053,.012*cos(a),.012*sin(a),.0100],[-.051,.066*cos(a),.066*sin(a),.0062]],{n:7,ancho:.5})}
  tubo([[-.078,0,0,.0125],[.078,0,0,.0125]],{n:12})
  for(const s of S){tubo([[s*.0855,-s*.012,0,.0165],[s*.0865,s*.030,0,.0128],[s*.0880,s*.078,0,.0112],[s*.0890,s*biela,0,.0138]],{n:12,ancho:.60});tubo([[s*.089,s*biela,0,.0072],[s*.118,s*biela,0,.0068]],{n:8});torno([[.001,0],[.0085,.001],[.0085,.005],[.001,.006]],{n:6,centro:[s*.0945,0,0],eje:[s,0,0]})}
 })
}
function pedal(k){
 k.de(t.cable,negro,()=>{k.caja(0,.0015,.0270,.090,.021,.0205,.006);k.caja(0,.0015,-.0270,.090,.021,.0205,.006);for(const s of S)k.caja(s*.0405,.0015,0,.012,.019,.052,.004);k.tubo([[-.046,0,0,.0092],[.046,0,0,.0092]],{n:9});for(const z of S)for(let i=0;i<5;i++)k.sumar(new T.BoxGeometry(.0085,.0045,.0175),-.034+i*.017,.0125,z*.0270)})
 k.de(t.ambar,hueso,()=>{for(const s of S)k.caja(0,.0015,s*.0380,.046,.012,.0040,.0015,0,0,0,(x,y)=>[x,y])})
}
function pata(k){
 // Dibujada plantada; recogida se tumba hacia atrás
 k.de(t.cromo,hueso,()=>{k.tubo([[.046,.206,-.118,.0092],[.074,.178,-.122,.0086],[.118,.066,-.132,.0080],[.137,.024,-.134,.0080]],{n:9});k.caja(.044,.208,-.118,.022,.030,.044,.005)})
 k.de(t.cable,negro,()=>k.tubo([[.134,.031,-.134,.0125],[.140,.015,-.134,.0140]],{n:10,tapa:[.3,.3]}))
}
function faldon(k){
 k.de(t.acento,hueso,()=>k.placa([[-.034,.004],[0,.007],[.034,.004],[.038,-.018],[.046,-.066],[.040,-.078],[0,-.081],[-.040,-.078],[-.046,-.066],[-.038,-.018]],{grosor:.0052,bisel:.002,curva:3,lleva:(a,b,h)=>[a,.150+b,-.6790-h-.10*b*b*4]}))
 k.de(t.cromo,hueso,()=>k.torno([[.0180,0],[.0192,.002],[.0180,.0052]],{n:18,centro:[0,.104,-.6812],eje:[0,0,-1]}));k.de(t.ambar,hueso,()=>k.torno([[.0175,.003],[.0120,.0062],[.0004,.0074]],{n:18,centro:[0,.104,-.6812],eje:[0,0,-1]}))
}

// ── Montaje ─────────────────────────────────────────────────────────────────
const hechas=new Map()
// Una malla por pieza que se mueve. `eje`: por dónde gira, en los ejes de quien la lleva.
function forma(nombre,q,partes,eje=[0,0,0],deDireccion=false){
 const clave=nombre+q;let g=hechas.get(clave);if(g)return g
 const k=crearKit(q);if(deDireccion)k.en(fueraPipa,()=>partes.forEach(f=>f(k)));else partes.forEach(f=>f(k))
 g=k.geometria();if(eje[0]||eje[1]||eje[2])g.translate(-eje[0],-eje[1],-eje[2]);g.computeBoundingSphere();hechas.set(clave,g);return g
}
export const acentos={'#16ad9d':'#ef5b3f','#ee554d':'#f4c542','#6971db':'#ffb43c','#ff8a28':'#2b7f8c','#ac50a2':'#7fd0b2','#263857':'#ef5b3f','#ffc026':'#d8412f','#eceabd':'#e8637a','#fc77b3':'#4fb8c4'}
const muelle=(k,c)=>({x:0,v:0,paso(dt,meta=0){const n=dt>1/90?2:1,h=dt/n;for(let i=0;i<n;i++){this.v+=(k*(meta-this.x)-c*this.v)*h;this.x+=this.v*h}return this.x},pon(x=0){this.x=x;this.v=0}})
let velo=null
// La rueda deprisa: los radios dejan de contarse y queda una gasa con la raya de los reflectantes.
function gasa(){
 if(velo)return velo
 const g=new T.RingGeometry(.030,.1575,48,1).rotateY(PI/2);return velo=g
}
function telaGasa(){
 const m=new T.MeshLambertMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),u=m.userData.u={uVelo:{value:0},uVuelta:{value:0},uCuentas:{value:0}}
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=position.zy;');s.fragmentShader='varying vec2 vR;uniform float uVelo,uVuelta,uCuentas;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  float r=length(vR),a=atan(vR.y,vR.x),e=.5+.5*sin(a*10.-uVuelta*3.),f=.5+.5*sin(a*27.+uVuelta*5.);float aro=smoothstep(.014,.004,abs(r-.112));
  diffuseColor.rgb=mix(vec3(.62,.66,.67),vec3(1.,.50,.06),aro*.85);diffuseColor.a=uVelo*(.10+.10*e+.05*f+.30*aro+.16*smoothstep(.060,.030,r));
  float cu=smoothstep(.0130,.0085,abs(r-.139))*uCuentas;vec3 tc=.5+.5*cos(a*2.-uVuelta*1.7+vec3(0.,2.1,4.2));diffuseColor=mix(diffuseColor,vec4(mix(vec3(1.,.78,.25),tc,.55),.78*uVelo),cu);`)}
 m.customProgramCacheKey=()=>'bici-gasa';return m
}
// `sencilla`: para vecinos y aparcabicis, las mismas piezas en menos mallas y con menos caras.
export function crearBici(color='#16ad9d',{sencilla=false}={}){
 const root=new T.Group(),q=sencilla?.55:1,tela=telaBici(color,acentos[color]||'#ef5b3f'),u=tela.userData.u,aire=telaGasa(),ua=aire.userData.u
 root.name='Bicicleta de paseo'
 const chasis=new T.Group();root.add(chasis)
 const manillar=new T.Group();manillar.position.set(0,ejeY,ejeZ);manillar.rotation.x=-CAIDA;chasis.add(manillar)
 const pieza=(padre,nombre,partes,eje=[0,0,0])=>{const m=new T.Mesh(forma(nombre,q,partes,eje,padre===manillar),tela);m.position.set(...eje);m.name=nombre;m.castShadow=m.receiveShadow=true;padre.add(m);return m}
 const enP=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(fueraPipa).toArray(),nada=()=>({position:new T.Vector3(),rotation:new T.Euler(),scale:new T.Vector3(1,1,1)})
 const G1=k=>goma(k,dist,t.gomaD),G2=k=>goma(k,-dist,t.gomaT)
 let asiento=nada(),resorte=nada(),gomaD=nada(),gomaT=nada(),tapaT=nada(),gatillo=nada(),cesta=nada(),compra=nada(),pie=nada(),barro=nada()
 if(sencilla){pieza(chasis,'Cuadro sencillo',[cuadro,sillin,muelles,cadenaDe,faldon,G2]);pieza(manillar,'Dirección sencilla',[direccion,campana,palanca,cesto,G1])}
 else{
  pieza(chasis,'Cuadro',[cuadro]);asiento=pieza(chasis,'Sillín',[sillin]);resorte=pieza(chasis,'Muelles',[muelles],[0,.4395,0]);pieza(chasis,'Cadena',[cadenaDe])
  pieza(manillar,'Dirección',[direccion]);tapaT=pieza(manillar,'Timbre',[campana],enP(.135,.786,.332));gatillo=pieza(manillar,'Palanca del timbre',[palanca],enP(.131,.7815,.333))
  cesta=pieza(manillar,'Cesta',[cesto],enP(0,.700,.372));compra=pieza(manillar,'Compra',[pan],enP(0,.660,.489))
  gomaT=pieza(chasis,'Goma trasera',[G2],[0,R,-dist]);gomaD=pieza(manillar,'Goma delantera',[G1],enP(0,R,dist))
  barro=pieza(chasis,'Faldón',[faldon],[0,.152,-.676])
 }
 pie=pieza(chasis,'Pata de cabra',[pata],[.044,.208,-.118])
 const eje=(padre,p)=>{const g=new T.Group();g.position.set(...p);if(padre===manillar)g.rotation.x=CAIDA;padre.add(g);const giro=new T.Group();g.add(giro);const a=pieza(giro,'Llanta',[llanta]),b=pieza(giro,'Radios',[radios]);b.castShadow=false;const v=new T.Mesh(gasa(),aire);v.name='Rueda deprisa';v.visible=false;v.renderOrder=3;g.add(v);return {giro,radios:b,velo:v,g}}
 const atras=eje(chasis,[0,R,-dist]),delante=eje(manillar,enP(0,R,dist))
 const centro=new T.Group();centro.position.set(0,R,0);chasis.add(centro);pieza(centro,'Plato',[plato])
 const pedales=S.map(s=>{const m=pieza(centro,'Pedal',[pedal]);m.position.set(s*.147,s*biela,0);return m})
 // El nombre de quien la lleva, en la matrícula
 let chapa=null,lienzo=null
 function matricula(nombre){
  if(!chapa){lienzo=document.createElement('canvas');lienzo.width=256;lienzo.height=80;const x=new T.CanvasTexture(lienzo);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;chapa=new T.Mesh(new T.PlaneGeometry(.156,.0525),new T.MeshLambertMaterial({map:x}));chapa.position.set(0,.4818,-.6068);chapa.rotation.set(.12,PI,0,'YXZ');chapa.name='Matrícula';chapa.receiveShadow=true;chasis.add(chapa)}
  const c=lienzo.getContext('2d');c.fillStyle='#f8ecd0';c.fillRect(0,0,256,80);c.strokeStyle='#1b4d8c';c.lineWidth=6;c.beginPath();c.roundRect(6,6,244,68,12);c.stroke();c.fillStyle='#1b4d8c';c.textAlign='center';c.textBaseline='middle';const n=(nombre||'').toUpperCase().slice(0,12);let s=54;do c.font='900 '+s+'px Rotulo,"Arial Black",sans-serif';while(c.measureText(n).width>206&&(s-=3)>18);c.fillText(n,128,43);for(const [a,b] of [[18,18],[238,18],[18,62],[238,62]]){c.beginPath();c.arc(a,b,3.4,0,tau);c.fill()}chapa.material.map.needsUpdate=true
 }
 // Lo que se le cuelga (bici-adornos.js): se hace todo de una vez, y luego solo se enseña lo que lleva puesto.
 let percha=null
 const adornar=(lista=[],{carta,suena=()=>{},estrena=false}={})=>{
  percha??=crearPercha({manillar,chasis,tela,enP,carta,suena,ruedas:[atras.giro,delante.giro],pieza:(padre,nombre,f,eje)=>pieza(padre,nombre,[f],eje)})
  percha.viste(lista,estrena);ua.uCuentas.value=lista.includes('cuentas')?1:0;return percha
 }
 const empuja={v:0,acel:0,lado:0,oscuro:0,vy:0,wT:0,wD:0,giroT:0,giroD:0,velo:0}
 let vibra=0,empuje=0,rampa=0,tono=color,giroD=0,giroT=0,rodD=0,rodT=0,angulo=5.164,vueltaDir=0,vel=0,apoyo=1,fuerza=0,cad=0,luz=0,tirita=0
 const M={asiento:muelle(420,16),bote:muelle(260,11),botez:muelle(190,9),lado:muelle(170,8),barro:muelle(120,6),goma:muelle(620,24),timbre:muelle(2600,16)}
 const pintar=(c,acento)=>{c=c||'#16ad9d';if(c!==tono){tono=c;u.uPintura.value.set(c)}u.uAcento.value.set(acento||acentos[c]||'#ef5b3f')}
 const datos=root.userData,wF=new T.Vector3(),qF=new T.Quaternion(),eF=new T.Euler()
 const dibujar=()=>{
  manillar.quaternion.setFromEuler(eF.set(-CAIDA,0,0)).multiply(qF.setFromAxisAngle(wF.set(0,1,0),vueltaDir))
  atras.giro.rotation.x=giroT;delante.giro.rotation.x=giroD;centro.rotation.x=angulo
  for(let i=0;i<2;i++)pedales[i].rotation.x=-angulo+(.033+.093*(i?1:-1)*sin(angulo-.42))*(1-apoyo)
  u.uRodada.value.set(rodD%4.7,rodT%4.7);u.uCadena.value=cad%1.32;u.uVeloz.value=vel
  const k=min(1,max(0,(vel-1.8)/3.6));ua.uVelo.value=k;ua.uVuelta.value=giroD
  for(const e of [atras,delante]){const f=e===atras?datos.bloqueada?0:k:k;e.velo.visible=f>.02;e.radios.visible=f<.97}
  // Los muelles
  const a=M.asiento.x;asiento.position.y=-a;resorte.scale.y=max(.5,1-a/.0465)
  const g=M.goma.x;for(const w of [gomaD,gomaT])w.scale.set(1+g*2.4,1-g*.9,1-g*.25);chasis.position.y=-g*.21
  compra.position.y=(compra.y0??=compra.position.y)+max(-.006,M.bote.x);compra.rotation.x=M.botez.x*.5;compra.rotation.z=M.lado.x*.4
  cesta.rotation.x=M.botez.x*.22;cesta.rotation.z=M.lado.x*.16;barro.rotation.x=M.barro.x
  tapaT.rotation.z=M.timbre.x*.35;tapaT.rotation.x=M.timbre.x*.2;gatillo.rotation.y=.50*tirita
  pie.rotation.x=1.46*(datos.pata??1);pie.rotation.z=0
 }
 pintar(color);dibujar()
 Object.defineProperty(datos,'percha',{get:()=>percha})
 Object.assign(datos,{pintar,matricula,adornar,manillar,chasis,muelles:M,tela,pata:1,bloqueada:false,empuje:0,cuesta:0,ritmo:0,inclinacion:0,pedal:angulo,fuerza:0,apoyo:1,avance:0,giro:0,
  golpe(v){M.goma.v+=v*.055;M.asiento.v+=v*.16;M.bote.v+=v*.16;M.botez.v-=v*.9;M.barro.v+=v*3;percha?.golpe(v)},
  montar(dt,state,inicio,marchaAtras){
   if(state.colorBici)pintar(state.colorBici)
   tirita=state.pulsacion||0
   const v=max(0,min(13,state.cadencia??state.speed??0)),firme=state.firmeBici,aspero=firme==='grava'?.55:firme==='arena'?.40:firme==='pinaza'?.45:.10
   vibra+=dt*(27+v*3.1);const steer=max(-1,min(1,state.giroBici||0)),k=inicio?1:1-exp(-11*dt),k2=inicio?1:1-exp(-15*dt)
   if(inicio){vel=v;fuerza=0;apoyo=1;vueltaDir=0;angulo=5.164+(state.pieBici<0?PI:0);empuje=rampa=0;for(const m of Object.values(M))m.pon()}
   const antes=vel,esfuerzo=max(-1,min(1,(v-vel)*.75))
   fuerza+=(esfuerzo-fuerza)*k;vel+=(v-vel)*(1-exp(-6*dt));apoyo+=(max(0,1-v/.86)*(state.aireBici?0:1)-apoyo)*k2
   // La dirección gira menos cuanto más deprisa; `contra` es el contravolante del derrape
   vueltaDir+=(steer*(.309-.194*min(1,v/9))+(state.contra||0)-vueltaDir)*k
   const sentido=marchaAtras?-1:1,d=sentido*v*dt,quieta=!!state.bloqueada;datos.bloqueada=quieta
   giroD=(giroD+d/R)%tau;rodD+=d;if(!quieta){giroT=(giroT+d/R)%tau;rodT+=d}
   // Las ruedas conservan su avance cuando se deja de dar pedales: el piñón se suelta y el plato queda donde estaba
   const traccion=state.traccion??!state.freno
   empuje+=((traccion?1:0)-empuje)*(1-exp(-(traccion?16:21)*dt));if(empuje<.001&&!traccion)empuje=0
   rampa+=(max(-1,min(1,(state.pendiente||0)*22*sentido))-rampa)*(1-exp(-7*dt))
   const pedaleo=min(10.68,v/(R*3.47))*(1+.208*rampa)*empuje
   datos.empuje=empuje;datos.cuesta=rampa;datos.ritmo=pedaleo
   angulo=(angulo+sentido*pedaleo*dt+tau*11)%(tau*11);cad+=sentido*pedaleo*dt*.0775
   // Parada, los pedales se colocan para arrancar; en marcha libre o en el aire, se nivelan
   const nivel=state.nivela||0
   if(v<.38||nivel>.01){const meta=5.164+(state.pieBici<0?PI:0),cambio=atan2(sin(meta-angulo),cos(meta-angulo)),a=nivel>.01?nivel*(1-exp(-9*dt)):inicio?1:1-exp(-7.3*dt*(1-v/.38));angulo+=cambio*a;cad+=cambio*a*.0775;if(angulo<0)angulo+=tau*11}
   const objetivo=state.inclinaBici??max(-.50,min(.50,-steer*min(.333,v*.045)-.106*apoyo*(state.pieBici||1)+(state.tumbado||0)))
   datos.inclinacion=inicio?objetivo:datos.inclinacion+(objetivo-datos.inclinacion)*k
   // Lo que tiembla: baches finos, frenazos y volantazos
   const bache=(state.aireBici?0:aspero)*min(1,v/6)*(sin(vibra)+.6*sin(2.31*vibra)+.35*sin(5.1*vibra)),emp=max(-20,min(20,(vel-antes)/max(dt,.001)))
   if(!sencilla&&dt>0){M.goma.paso(dt,.006+.0035*bache);M.asiento.paso(dt,.0030+.0020*bache*min(1,v/5));M.bote.v+=bache*.030;if(M.bote.x<-.004&&M.bote.v<0)M.bote.v*=-.35;M.bote.paso(dt);M.botez.paso(dt,-emp*.012);M.lado.paso(dt,steer*min(1,v/5)*.22);M.barro.v+=bache*.9;M.barro.paso(dt,min(.75,v*v*.0075));if(tirita>.9)M.timbre.v+=9*sin(vibra*9);M.timbre.paso(dt)}
   // El piloto se enciende al frenar. El faro es de dinamo: más luz cuanto más se corre
   const frena=state.freno&&v>.15?1:0,osc=max(state.oscuro||0,0);u.uPiloto.value+=(max(frena,osc*.42*min(1,.3+v/3))-u.uPiloto.value)*(1-exp(-dt*(frena?40:12)))
   luz+=(osc*min(1,.35+v/4)*(1-.10*max(0,sin(vibra*1.7))*max(0,1-v/4))-luz)*(1-exp(-dt*9));u.uFoco.value=luz;datos.luz=luz
   datos.pedal=angulo;datos.fuerza=fuerza+.72*max(0,rampa)*empuje;datos.apoyo=apoyo;datos.avance=v;datos.giro=vueltaDir
   dibujar()
   if(percha){Object.assign(empuja,{v,acel:emp,lado:steer*min(1,v/5)+(state.deriva||0)*.5,oscuro:osc,vy:state.vyBici||0,wT:quieta?0:sentido*v/R,wD:sentido*v/R,giroT,giroD,velo:ua.uVelo.value});percha.tick(dt,empuja)}
  },
  // Dónde pisa el pie y dónde agarra la mano, en los ejes de la bici
  contacto(s,pieP,mano){const p=pedales[s<0?0:1];pieP.copy(p.position).applyQuaternion(centro.quaternion).add(centro.position);mano.set(s*puñoX,puñoY,puñoZ).applyMatrix4(fueraPipa).applyQuaternion(manillar.quaternion).add(manillar.position);if(chasis.position.y){pieP.y+=chasis.position.y;mano.y+=chasis.position.y}return p.rotation.x+angulo}})
 return root
}

// ── De lejos ────────────────────────────────────────────────────────────────
// La silueta y los colores, sin radios, cadena ni costuras. A más de una docena de metros no se nota.
function silueta(k){
 const {de,tubo}=k
 for(const [z,g] of [[-dist,t.gomaT],[dist,t.gomaD]]){goma(k,z,g);de(t.cromo,hueso,()=>k.torno([[.166,-.020],[.1765,-.022],[.1765,.022],[.166,.020],[.166,-.020]],{n:52,centro:[0,R,z],eje:[1,0,0]}));de(t.cromo,'#9aa3a6',()=>{for(let i=0;i<3;i++)tubo([[0,R-.166*cos(i*PI/3),z-.166*sin(i*PI/3),.0042],[0,R+.166*cos(i*PI/3),z+.166*sin(i*PI/3),.0042]],{n:3,tapa:[0,0]})})}
 cuadro(k);direccion(k);sillin(k);cesto(k);pata(k)
}
export function biciLejana(color='#16ad9d'){const m=new T.Mesh(forma('silueta',.3,[silueta]),telaBici(color,acentos[color]||'#ef5b3f'));m.name='Bicicleta a lo lejos';return m}
