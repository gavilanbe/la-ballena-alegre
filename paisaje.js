import {forest,shoreline} from './model.js'
import {fuentes as puntos} from './fuente.js'

// Síntesis mono a 24 kHz. Guardamos el material seco, no una grabación
// de la mezcla. Cada reproducción tiene su tiempo, distancia y orientación.
const F=24000,tau=2*Math.PI
const {min,max,sin,cos,sqrt,exp,abs,floor}=Math
const clip=u=>max(0,min(1,u))
function suave(u){u=clip(u);return u*u*(3-2*u)}
function azar(semilla){
 return (a=0,b=1)=>{
  semilla=(Math.imul(1664525,semilla)+1013904223)>>>0
  return a+(b-a)*semilla/4294967296
 }
}
const muestras=new Map(),fundido=1320
const pista=t=>new Float32Array(Math.ceil(t*F))
// Pasabanda con extremos independientes. Se filtra una vez al preparar
// cada textura y se reserva el audio en tiempo real para mezclarla.
function corte(d,hz,alto=false,q=.706){
 const a=tau*hz/F,c=cos(a),k=1/(1+sin(a)/(2*q))
 const b0=(1+(alto?c:-c))*k*.5,b1=(alto?-2:2)*b0,a1=2*c*k,a2=1-2*k
 let z1=0,z2=0
 for(let i=0;i<d.length;i++){
  const x=d[i],v=x*b0+z1
  z1=x*b1+z2+a1*v;z2=x*b0+a2*v;d[i]=v
 }
 return d
}
function escalar(d,nivel,pico=false){
 let a=0
 if(pico)for(let i=0;i<d.length;i++)a=max(a,abs(d[i]))
 else {
  for(let i=0;i<d.length;i++)a+=d[i]*d[i]
  a=sqrt(a/d.length)
 }
 const ganancia=nivel/max(a,1e-8)
 for(let i=0;i<d.length;i++)d[i]*=ganancia
 return d
}
function ruido(n,r,grave,agudo,q=.71){
 const a=new Float32Array(n)
 for(let i=0;i<n;i++)a[i]=r(-1,1)
 corte(a,grave,true);corte(a,agudo,false,q)
 return escalar(a,1)
}
// Envolventes sin ciclos regulares para ráfagas, remolinos y hojas.
function rachas(n,r,corto,largo){
 const d=new Float32Array(n)
 let i=0,previo=r(.18,1)
 while(i<n){
  const pasos=floor(F*r(corto,largo)),prox=r(),fin=min(n,i+pasos)
  for(let j=i;j<fin;j++)d[j]=previo+(prox-previo)*suave((j-i)/pasos)
  i=fin;previo=prox
 }
 return d
}
function eco(d,tiempo,nivel){
 const k=floor(F*tiempo)
 for(let i=d.length-1;i>=k;i--)d[i]+=nivel*d[i-k]
}
function vibracion(d,t,seg,hz,fin,g,at=.003,dec=5){
 let fase=0,potencia=g
 const o=floor(t*F),m=min(d.length-o,Math.ceil(seg*F))
 const a=hz*tau/F,b=(fin-hz)*tau/F,caida=exp(-dec/m)
 for(let i=0;i<m;i++){
  const u=i/m
  fase+=a+b*u
  d[i+o]+=potencia*sin(fase)*suave(i/(at*F))*suave(14*(1-u))
  potencia*=caida
 }
}
function burbujas(d,r,t,dur,cantidad,grave,agudo,nivel){
 for(let j=0;j<cantidad;j++){
  const hz=grave*(agudo/grave)**r(),vida=r(.022,.051)*min(1.25,1400/hz)
  vibracion(d,t+r()*dur,vida,hz,hz*r(1.009,1.235),nivel*r(.18,1),.0014,5.6)
 }
}
function aire(tipo,r){
 const n=floor(F*(tipo==='brisa'?6.89:tipo==='pino'?5.77:5.09))+fundido
 const pino=tipo==='pino',sala=tipo==='sala'
 const bajos=ruido(n,r,pino?144:sala?41:51,pino?657:sala?201:247)
 const altos=ruido(n,r,pino?931:412,pino?5210:sala?938:1284)
 const onda=rachas(n,r,.35,1.48),aleteo=rachas(n,r,.066,.181)
 for(let i=0;i<n;i++){
  const pulso=onda[i],detalle=aleteo[i]
  bajos[i]=bajos[i]*(sala?.96+.09*pulso:.64+.57*pulso)+
   altos[i]*(sala?.132:pino?(.128+.205*detalle)*(.49+pulso):.078+.092*pulso)
 }
 return bajos
}
function mar(tipo,r){
 const cresta=tipo==='espuma',n=floor(F*(cresta?6.81:6.81))+fundido
 const d=ruido(n,r,cresta?216:52,cresta?1130:286)
 const claridad=ruido(n,r,cresta?1030:215,cresta?5510:762)
 const rizos=rachas(n,r,.029,.16),viento=rachas(n,r,.13,.61)
 for(let i=0;i<n;i++){
  const t=i/F
  // La cresta cae rápidamente. El agua que regresa y las piedras se
  // distinguen al final de la ola, con una cola mucho más dispersa.
  const golpe=suave((t-.21)/.94)*suave((4.78-t)/3.45)
  const vuelta=suave((t-2.28)/1.44)*suave((6.22-t)/2.55)
  const masa=suave((t-.12)/1.58)*suave((6.86-t)/4.99)
  const estela=.751+.242*viento[i]+.141*rizos[i]
  if(cresta){
   d[i]=d[i]*(.082+(.94*golpe+.327*vuelta)*estela)+
    claridad[i]*(.041+.594*estela*golpe+.317*(.494+.591*rizos[i])*vuelta)
  }else d[i]=(.43+.94*masa)*d[i]+claridad[i]*(.09+.51*masa)*estela
 }
 if(cresta)burbujas(d,r,2.77,2.69,148,392,2384,1.21)
 return d
}
function agua(tipo,r){
 const fuente=tipo==='fuente',piscina=tipo==='vaso'
 const n=floor(F*(fuente?4.11:piscina?5.362:4.84))+fundido
 let d=ruido(n,r,fuente?683:piscina?97:189,fuente?3240:piscina?569:832)
 const fino=ruido(n,r,fuente?2210:1120,fuente?6231:4380)
 const a=rachas(n,r,.043,.19),b=rachas(n,r,.142,.54)
 for(let i=0;i<n;i++){
  let h=(.63+.384*a[i])*(.56+.86*b[i])
  d[i]=(d[i]+fino[i]*(.19+.22*a[i]))*h*(fuente?.269:piscina?.467:.723)
 }
 // Pequeñas resonancias que suben de tono al escapar del agua.
 const dur=n/F
 burbujas(d,r,0,dur,fuente?189:piscina?270:444,fuente?754:272,fuente?3412:2278,fuente?.83:1.17)
 for(let j=0;j<9;j++)burbujas(d,r,r(0,dur-.14),.13,11,fuente?623:326,3050,fuente?.52:1.046)
 return d
}
function chapoteo(tipo,r){
 const gota=tipo==='gota',d=pista(gota?.94:1.29)
 if(!gota){
  const a=ruido(d.length,r,98,680),b=ruido(d.length,r,684,4690)
  for(let i=0;i<d.length;i++){
   const t=i/F
   d[i]=a[i]*suave(t/.045)*exp(-6*t)+b[i]*suave(t/.12)*exp(-4.42*t)*(.81+.19*sin(46*t))
  }
  burbujas(d,r,.049,.79,110,183,1700,1.16)
 }else{
  for(const [t,h,g] of [[.031,526,1],[.106,1485,.25],[.425,747,.47]]){
   vibracion(d,t,.059,h,h*2.33,g,.006)
   burbujas(d,r,t,.051,9,h,3.8*h,.18)
  }
  eco(d,.0173,.31);eco(d,.0341,-.18);eco(d,.042,.1)
 }
 return d
}
// La lluvia: un siseo ancho con miles de golpecitos encima. En un techo suena más grave y a tambor; en las hojas, más suelta.
function chaparron(tipo,r){
 const techo=tipo==='lluviaTecho',hojas=tipo==='lluviaHojas',n=floor(F*(techo?4.6:5.3))+fundido
 const d=ruido(n,r,techo?170:hojas?1500:760,techo?1350:hojas?6900:5200),fino=ruido(n,r,techo?900:2600,techo?3200:8800),onda=rachas(n,r,.35,1.4)
 for(let i=0;i<n;i++)d[i]=(d[i]*(techo?.42:.64)+fino[i]*(techo?.08:.19))*(.80+.30*onda[i])
 const gotas=techo?1500:hojas?1300:1700
 for(let j=0;j<gotas;j++){const t=r()*(n/F-.06),hz=techo?r(210,760):hojas?r(1500,4200):r(1100,5200);vibracion(d,t,r(.006,techo?.030:.015),hz,hz*r(.7,.95),(techo?2.3:1.5)*r(.10,1)**2.2,.0009,5.5)}
 return d
}
// Objetos de la terraza, con parciales inarmónicos y ataques breves.
// El pequeño segundo impacto distingue una taza de un cristal.
function menaje(tipo,r){
 const vajilla=tipo==='taza'||tipo==='vasoBar',billar=tipo==='billar'
 const d=pista(1.58),aire=ruido(d.length,r,vajilla?603:291,vajilla?4920:1850)
 const chapa=tipo==='vasoBar'
 const cuerpos=chapa?[[1881,.39,.26],[3152,.28,.64],[4842,.37,.45],[6230,.06,.17]]:
  vajilla?[[463,.183,1],[978,.205,.41],[1397,.166,.72],[2954,.101,.5],[3589,.24,.46]]:
  billar?[[641,.051,1],[1497,.061,.9],[2452,.037,.66]]:
  [[164,.102,1],[337,.07,.29],[883,.081,.21]]
 const choques=chapa?[[.021,.77],[.035,.304],[.121,.47],[.67,.56],[.705,.194]]:
  vajilla?[[.072,1],[.121,.27],[.607,.47],[.75,.31],[.798,.14]]:
  billar?[[.01,1],[.477,.68],[.641,.42]]:
  [[.032,.67],[.13,.46],[.28,.49],[.603,.72],[.879,.46],[.97,.25]]
 for(let [t,g] of choques){
  let tune=r(.94,1.06)
  for(let [h,s,w] of cuerpos)vibracion(d,t,s,h*tune,h*tune*.997,g*w,.001,4.59)
  const ini=floor(t*F)
  for(let i=0;i<.087*F;i++)d[ini+i]+=aire[ini+i]*g*.59*exp(-i/(F*.0098))*suave(i/22)
 }
 if(vajilla)for(let j=0;j<.64*F;j++)d[j]+=aire[j]*.098*sin(Math.PI*j/(F*.64))
 eco(d,.023,.18);eco(d,.039,-.1);eco(d,.075,.09)
 return d
}
// Cada arco se define por sus frecuencias inicial, central y final.
// Ligaduras, vibrato y ruido de soplo evitan el trino de tono fijo.
const aves={
 mirlo:[[.03,.236,1590,2326,2070,.84],[.281,.104,1958,1635,1490,.57],
  [.531,.214,2160,2580,1944,.87],[.806,.087,2361,3140,2987,.48],[.916,.132,2860,2023,1748,.43]],
 gorrion:[[.017,.079,2780,4310,3082,.86],[.092,.067,3550,2882,3580,.69],
  [.356,.118,2562,4010,3630,1],[.79,.084,3684,3462,3065,.64],[.885,.076,4077,3170,3280,.42]],
 silbido:[[.017,.118,2733,3204,2574,.56],[.183,.193,1830,2370,2260,.92],
  [.574,.081,2235,2601,2858,.69],[.669,.102,2827,2203,2006,.82],[.80,.14,2064,2108,1632,.5]],
 vencejo:[[.021,.239,3194,3928,3075,.81],[.162,.317,3703,4070,2541,.54]],
 gaviota:[[.044,.443,595,1027,734,.92],[.671,.253,789,973,644,.81],[1.05,.207,801,971,645,.64]],
 costa:[[.052,.74,618,927,503,.94],[.889,.157,647,742,543,.39]]
}
function canto(tipo,r){
 const notas=aves[tipo],gaviota=tipo==='gaviota'||tipo==='costa'
 const d=pista(notas[notas.length-1][0]+notas[notas.length-1][1]+.307)
 for(let [t,l,a,b,c,nivel] of notas){
  const ini=floor(t*F),n=floor(l*F),v=r(17,29)
  let fase=0,aire=0
  for(let i=0;i<n;i++){
   const x=i/F,u=i/n
   aire=aire*.81+r(-.19,.19)
   const f0=u<.442?a+(b-a)*suave(u/.442):b+(c-b)*suave((u-.442)/.558)
   const f=f0*(1+.013*sin(tau*v*x)+(gaviota?.099:.034)*aire)
   fase+=tau*f/F
   const sobre=suave(u/.192)*suave((1-u)/.304)*(.86+.14*sin(x*v*3.1))
   const tono=gaviota?.73*sin(fase)+.69*sin(2*fase)+.364*sin(3*fase)+.22*sin(4*fase)+.212*aire:
    sin(fase)+.164*sin(2*fase+.7)+.095*aire
   d[ini+i]+=tono*nivel*sobre
  }
 }
 eco(d,gaviota?.031:.042,.164);eco(d,.067,.115);eco(d,.112,-.067)
 return d
}
// Grupos de impulsos breves. Los silencios del grillo se van
// alargando al final y la cigarra abre las alas a distinto ritmo.
function insecto(tipo,r){
 const noche=tipo==='grillo',d=pista(noche?3.34:4.719)
 const textura=ruido(d.length,r,3470,6500)
 for(let t=.034;t<d.length/F-.112;){
  const dur=noche?r(.142,.246):r(.67,1.27),f=noche?r(3409,3531):r(4043,4491)
  const dg=noche?.029:r(.006,.009),fuerza=r(.54,1)
  for(let j=0;j<dur;j+=dg*r(.939,1.059)){
   const a=floor((t+j)*F),n=min(floor(F*dg*1.14),d.length-a)
   const env=fuerza*suave(j/(dur*.16))*suave((dur-j)/(dur*.22))
   const h=f*r(noche?.995:.952,noche?1.005:1.052)
   const pulso=noche?1:.77+.124*sin(141*j+sin(28*j))+.106*sin(98*j)
   for(let i=0;i<n;i++){
    const u=i/n,v=tau*h*i/F
    const canto=noche?sin(v-.82*u*u)*.79+.065*textura[a+i]:
     sin(v)*.46+.24*sin(v*1.3721)+.46*textura[a+i]
    d[a+i]+=env*pulso*suave(u/.12)*suave((1-u)/.29)*canto
   }
  }
  t+=dur+(noche?r(.302,.791):r(.032,.174))
 }
 return d
}
// Páginas de periódico en el mostrador de recepción.
function papel(tipo,r){
 const d=ruido(floor(F*1.263),r,621,3032)
 const detalle=rachas(d.length,r,.005,.046)
 for(let i=0;i<d.length;i++){
  const t=i/F
  const hoja=suave(t/.11)*suave((.35-t)/.22)
  const pliegue=suave((t-.386)/.148)*suave((.87-t)/.364)
  d[i]*=(hoja+.711*pliegue)*(.24+.78*detalle[i])
 }
 eco(d,.026,.097)
 return d
}
// Las neveras del súper: el zumbido de la red (50 Hz y sus dobles), el ventilador y el aire. Los tonos dan vueltas
// enteras en el bucle y se compensan en el empalme, para que no se oiga dónde vuelve a empezar.
function neveras(tipo,r){
 const L=floor(F*5.12),n=L+fundido,d=ruido(n,r,240,1500),a=rachas(n,r,.5,1.6)
 for(let i=0;i<n;i++){const t=i/F,u=i>=L?(i-L)/fundido*tau*.25:0,k=i>=L?(1-sin(u))/max(.02,cos(u)):1;d[i]=d[i]*(.30+.10*a[i])+k*(1.05*sin(tau*50*t)+.95*sin(tau*100*t+.7)+.42*sin(tau*150*t+1.9)+.34*sin(tau*200*t+.2)+.13*sin(tau*300*t)+.08*sin(tau*400*t+1))*(1+.07*sin(tau*t/5.12*3))}
 return d
}
const tipos={
 neveras,
 papel,
 brisa:aire,pino:aire,sala:aire,rompiente:mar,espuma:mar,fuente:agua,vaso:agua,chorro:agua,
 gota:chapoteo,salpicadura:chapoteo,taza:menaje,vasoBar:menaje,teclas:menaje,billar:menaje,
 cigarra:insecto,grillo:insecto,
 lluvia:chaparron,lluviaTecho:chaparron,lluviaHojas:chaparron
}
export function muestra(ctx,nombre,ciclo){
 if(muestras.has(nombre))return muestras.get(nombre)
 let semilla=20050703
 for(let i=0;i<nombre.length;i++)semilla=Math.imul(semilla,16777619)^nombre.charCodeAt(i)
 const datos=(tipos[nombre]||canto)(nombre,azar(semilla))
 const n=datos.length-(ciclo?fundido:0),b=ctx.createBuffer(1,n,F),a=b.getChannelData(0)
 a.set(datos.subarray(0,n))
 if(ciclo){
  for(let i=0;i<fundido;i++){
   const ang=i/fundido*tau*.25
   a[i]=a[i]*sin(ang)+datos[n+i]*cos(ang)
  }
 }else{
  for(let i=0;i<420;i++)a[n-1-i]*=suave(i/420)
 }
 escalar(a,ciclo?.161:.79,!ciclo)
 muestras.set(nombre,b)
 return b
}

// Fuentes sonoras estables en el mismo sistema de coordenadas que el mapa.
const fuentes=puntos.map(f=>[f.x,f.z])
const mesas=[[268,391],[280.4,376],[578.6,329]]
const vasos=[[242,420.5],[253,422],[262.5,421.55],[272,421],[296,421.6],[311,424],[323,421],[326,433],[309,440]]
const salidas=[[290.5,422],[309,440.34]]
const cercania=(d,desde,hasta)=>1-suave((d-desde)/(hasta-desde))
function orilla(x){
 for(let i=1;i<shoreline.length;i++){
  const [b,v]=shoreline[i]
  if(x<=b){
   const [a,u]=shoreline[i-1]
   return u+(v-u)*clip((x-a)/(b-a))
  }
 }
 return shoreline[shoreline.length-1][1]
}
let celdas
const celda=(x,z)=>floor(x/25)+floor(z/25)*128
function arbolado(){
 if(celdas)return celdas
 celdas=new Map()
 for(const a of forest){
  const k=celda(a[0],a[1])
  if(!celdas.has(k))celdas.set(k,[])
  celdas.get(k).push(a)
 }
 return celdas
}
const techo={supermercado:1.26,juegos:1.08,internet:.87,oficina:.79,recepcion:.97,
 jonas:.685,chale:.889,botiquin:.918,bar:1.362,comedor:1.14,autoservicio:1.34,billares:.86,wc2:1.29}
let curva
function proteger(){
 if(curva)return curva
 // Zona lineal hasta -16 dBFS. Sólo los encuentros excepcionales de
 // varias crestas se redondean hacia un límite de -12,4 dBFS.
 curva=new Float32Array(4097)
 for(let i=0;i<curva.length;i++){
  const x=i/2048-1,a=abs(x)
  curva[i]=a<.158?x:Math.sign(x)*(.158+.081*Math.tanh((a-.158)/.081))
 }
 return curva
}

export function crearPaisaje(ctx,salida){
 const r=azar(16870721),fase=azar(197313),arboles=arbolado(),coronas=[]
 const volumen=ctx.createGain(),tope=ctx.createWaveShaper()
 volumen.gain.value=0;tope.curve=proteger();volumen.connect(tope);tope.connect(salida)
 const exterior=ctx.createBiquadFilter(),calle=ctx.createGain()
 exterior.type='lowpass';exterior.frequency.value=min(12400,ctx.sampleRate*.43);exterior.Q.value=-4
 exterior.connect(calle);calle.connect(volumen)
 const bucles=new Map(),eventos=new Set(),proximo={}
 // Repartir el trabajo de la primera visita entre varios fotogramas.
 // Un render sin conexión puede recibir una sola actualización.
 const directo=typeof ctx.startRendering!=='function',pendientes=[]
 let cupo=0,ultimoObjeto=''
 function listoParaUsar(nombre){
  if(muestras.has(nombre)||!directo)return true
  if(!cupo)return false
  cupo--;return true
 }
 let pausaActiva=false,abierto=false,siguiente=0,tick=0,ahora=0
 let x=0,y=0,z=0,c=1,sn=0,grupo='',oldX=Infinity,oldZ=Infinity,ultimoPino=0
 let pinar=0,ejeX=0,ejeZ=0,ultimoAve=''
 function apunta(p,v,k){
  if(p.objetivo!==undefined&&abs(p.objetivo-v)<.00025)return
  p.objetivo=v
  p.setTargetAtTime(v,ahora,k)
 }
 function crear(nombre,tasa,interior,ciclo,cuando,inicio){
  const sonido=muestra(ctx,nombre,ciclo)
  const src=ctx.createBufferSource(),g=ctx.createGain()
  const pan=ctx.createStereoPanner?.(),bus=interior?volumen:exterior
  src.buffer=sonido;src.loop=ciclo;src.playbackRate.value=tasa
  g.gain.value=0;src.connect(g)
  if(pan){g.connect(pan);pan.connect(bus)}else g.connect(bus)
  const a={src,pan:pan?.pan,g:g.gain}
  src.onended=()=>{
   eventos.delete(a)
   src.disconnect();g.disconnect();pan?.disconnect()
  }
  src.start(cuando,ciclo?((inicio??fase())%1)*sonido.duration:0)
  return a
 }
 function plano(id,nombre,nivel,lado,tasa,interior=false,inicio){
  if(nivel<.000125)return
  let a=bucles.get(id)
  if(!a){
   if(!listoParaUsar(nombre))return
   a=crear(nombre,tasa,interior,true,ahora,inicio)
   bucles.set(id,a)
  }
  a.tick=tick;a.ultimo=ahora
  apunta(a.src.playbackRate,tasa,.256)
  apunta(a.g,nivel/.161,.207)
  if(a.pan)apunta(a.pan,lado,.073)
 }
 function distancia(px,pz,h=0){
  return sqrt((px-x)**2+(pz-z)**2+(h-y)**2)
 }
 // El eje derecho de la cámara es (-cos(yaw), +sin(yaw)).
 function lado(dx,dz,base=2){
  return (dz*sn-dx*c)/sqrt(base*base+dx*dx+dz*dz)
 }
 function orientacion(dx,dz){
  return .911+.089*(dx*sn+dz*c)/sqrt(4+dx*dx+dz*dz)
 }
 function cercano(lista){
  let mejor=Infinity,lugar
  for(const punto of lista){
   const q=distancia(punto[0],punto[1])
   if(q<mejor){mejor=q;lugar=punto}
  }
  const [u,v]=lugar
  return {x:u,z:v,d:mejor,pan:.857*lado(u-x,v-z),frente:orientacion(u-x,v-z)}
 }
 function mirarCopas(){
  if(ahora<ultimoPino||(x-oldX)**2+(z-oldZ)**2<.25)return
  ultimoPino=ahora+.099;oldX=x;oldZ=z
  const llave=celda(x,z)
  coronas.length=0
  let peso=0,sumaX=0,sumaZ=0
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const cerca=arboles.get(llave+dx+dz*128)
   if(!cerca)continue
   for(const a of cerca){
    const u=a[0]-x,v=a[1]-z,d=u*u+v*v
    if(d>625)continue
    const w=4.2*a[2]/(d+13)*(1-d/625)
    peso+=w;sumaX+=u*w;sumaZ+=v*w
    if(d>11)coronas.push(a)
   }
  }
  pinar=1-exp(-peso*.935)
  ejeX=sumaX/max(.01,peso);ejeZ=sumaZ/max(.01,peso)
 }
 function foco(a){
  const u=a.x-x,v=a.z-z,d=distancia(a.x,a.z,a.h)
  const atenuacion=a.sala&&a.sala!==grupo?0:cercania(d,a.radio*.23,a.radio)*orientacion(u,v)
  apunta(a.g,a.nivel/.79*atenuacion,.068)
  if(a.pan)apunta(a.pan,.819*lado(u,v,3),.065)
 }
 function detalle(nombre,px,pz,h,tasa,nivel,radio,espera=0,sala=''){
  if(eventos.size+pendientes.length>=10)return
  if(!listoParaUsar(nombre)){
   pendientes.push([nombre,px,pz,h,tasa,nivel,radio,ahora+espera,sala])
   return
  }
  const a=crear(nombre,tasa,!!sala,false,ahora+.009+espera)
  Object.assign(a,{x:px,z:pz,h,radio,nivel,sala})
  eventos.add(a);foco(a)
 }
 function listo(nombre,activo,menor,mayor){
  // Cruzar varias veces un umbral conserva el descanso entre llamadas.
  if(!activo||(proximo[nombre]||0)>ahora)return false
  proximo[nombre]=ahora+r(menor,mayor)
  return true
 }
 function natura(tarde,arb,mar){
  const monte=arb>.134&&coronas.length>0
  const copa=()=>coronas[floor(r()*coronas.length)]
  if(listo('ave',monte,5.19-tarde*.497,13.69-tarde*2.7)){
   const [px,pz]=copa(),especies=['mirlo','gorrion','vencejo','silbido']
   let i=floor(r(0,4))
   if(especies[i]===ultimoAve)i=(i+1)%4
   ultimoAve=especies[i]
   const espera=r(.649,1.96)
   detalle(ultimoAve,px,pz,6,r(.865,1.078),r(.043,.061),48,espera)
   if(r()<.427){
    const [u,v]=copa()
    detalle(especies[(i+2)%4],u,v,7,r(.832,1.112),.037,41,espera+r(1.31,2.24))
   }
  }
  if(listo('insecto',monte,7.633,14.517)){
   const [px,pz]=copa()
   const noche=r()<tarde*.91
   detalle(noche?'grillo':'cigarra',px,pz,noche?.46:4.7,r(.826,1.057),
    (noche?.0178:.0301)*(.77+.23*arb),42,r(.165,1.16))
  }
  if(listo('gaviota',mar>.23,10.48,22.64)){
   const u=x+r(-27,27)
   detalle(r()<.59?'gaviota':'costa',u,orilla(u)+r(1,21),r(6,13),
    r(.856,1.184),r(.027,.047),111,r(.83,2.85))
  }
 }
 function update(t,dt,estado={}){
  if(pausaActiva||ctx.state==='closed')return
  ahora=ctx.currentTime
  if(ahora<siguiente)return
  siguiente=ahora+.047;tick++;cupo=1
  if(!abierto){abierto=true;volumen.gain.setTargetAtTime(1,ahora,.074)}
  x=estado.x??232;z=estado.z??213;y=estado.y??0
  c=cos(estado.yaw||0);sn=sin(estado.yaw||0)
  grupo=typeof estado.inside==='string'?estado.inside:estado.inside?.grupo||''
  const tarde=clip(+estado.tarde||0),nada=!!estado.swim
  const vuela=!!estado.glide,velocidad=clip((Number(estado.velocidad)||Number(estado.speed)||0)/10)
  const altura=cercania(y,6,40),arbol=cercania(y,11,26)
  const playa=orilla(x)-z,mar=cercania(max(0,playa),4,142)*(.44+.56*altura)
  const orillaCerca=cercania(abs(playa),1,53)*altura
  const t0=Number.isFinite(t)?t:ahora
  const rafaga=.914+.074*sin(t0*.431+sin(t0*.28))+.062*sin(t0*.914+x*.004)
  const oleada=.87+.093*cos(.81*t0+cos(t0*.37))+.125*sin(1.35*t0-.054*x)
  mirarCopas()
  const arb=pinar*arbol
  // Las paredes amortiguan primero el detalle de las hojas y la espuma.
  const lona=grupo==='lona',abiertoPatio=['comedor','autoservicio','bar','chale'].includes(grupo)
  apunta(exterior.frequency,min(ctx.sampleRate*.43,lona?5860:grupo?(abiertoPatio?2390:1040):nada?4920:12560),.245)
  apunta(calle.gain,lona?.768:grupo?(abiertoPatio?.46:.219):1,.224)
  const viento=(.02984-.0036*arb-.0156*mar**1.86-.00074*tarde+.005*(1-altura)+
   (vuela?.0068+.0025*velocidad:0))*rafaga
  plano('aireD','brisa',viento,.638+.156*sn,1.045)
  plano('aireI','brisa',viento*(.965+.063*sin(t0*.29)),-.663+.15*sn,.858)
  const copa=lado(ejeX,ejeZ,3)
  const hojas=.0186*arb*(1-.181*tarde)*(.901+.131*sin(.651*t0)+.141*sin(.913*t0))
  plano('ramas','pino',hojas,.74*copa,1.071)
  plano('aciculas','pino',hojas*.84,-.59*copa,.923)
  if(mar>.007){
   // El frente de rompiente se oye a lo ancho. Desde el agua, la
   // espuma queda a la espalda del nadador cuando mira mar adentro.
   const fondo=.0243*mar*suave((mar-.073)/.16)*(.927+.13*sin(.55*t0))*(1-.063*tarde)
   const frente=playa<0?max(-8,playa):max(4,playa)
   plano('fondoI','rompiente',fondo,.82*lado(-22,max(12,playa),6),.912,false,.084)
   plano('fondoD','rompiente',fondo*.962,.82*lado(22,max(10,playa),6),1.022,false,.781)
   const espuma=(.0041*mar*suave((mar-.246)/.36)+.01433*orillaCerca)*oleada
   plano('orillaI','espuma',espuma,.871*lado(-10,frente,4),.962,false,.037)
   plano('orillaD','espuma',espuma*.925,.871*lado(13,frente,5),.996,false,.864)
   const piedra=cercania(distancia(159.7,537),2,18)
   plano('piedra','chorro',.0173*piedra,.839*lado(159.7-x,537-z),.764)
  }
  const agua=cercano(vasos),salto=cercano(salidas),fuente=cercano(fuentes),bar=cercano(mesas)
  const patio=cercania(agua.d,4.7,27),cascada=cercania(salto.d,1.8,14)
  const caudal=cercania(fuente.d,1.14,10.3),terraza=cercania(bar.d,6,22)
  plano('lamina','vaso',.0213*patio*agua.frente,agua.pan*.742,.954)
  plano('rebose','vaso',.0145*patio,-.61*agua.pan,1.136)
  plano('tobogan','chorro',.0253*cascada*salto.frente,salto.pan,salto.x>300?.854:1.08)
  // Cerrada, la fuente solo gotea (chorro.js). Abierta suena a chapa cuando
  // el chorro da en la rejilla y más apagada cuando cae en las manos.
  const corre=(estado.cano?.caudal||0)*caudal*fuente.frente,chapa=estado.cano?.rejilla||0,ladoCano=.94*lado(fuente.x-x,fuente.z-z,1.05)
  plano('murmullo','fuente',(.046+.030*chapa)*corre,ladoCano,.94+.25*chapa)
  plano('rejilla','chorro',.021*chapa*corre,ladoCano,1.31)
  // El grifo de un lavabo (grifo.js): agudo sobre la loza, apagado en las manos.
  const grifo=estado.grifo
  if(grifo?.caudal){
   const mana=grifo.caudal*cercania(distancia(grifo.x,grifo.z),1,8.5),en=.9*lado(grifo.x-x,grifo.z-z,1.05)
   plano('grifo','fuente',(.036+.020*grifo.loza)*mana,en,1.16+.20*grifo.loza,true)
   plano('grifoLoza','chorro',.0125*grifo.loza*mana,en,1.66,true)
  }
  // La lluvia de una cabina (ducha.js): clara sobre el plato, sorda sobre el pelo.
  const lluvia=estado.ducha
  if(lluvia?.caudal){
   const cae=lluvia.caudal*cercania(distancia(lluvia.x,lluvia.z),1.1,10),en=.86*lado(lluvia.x-x,lluvia.z-z,1.1)
   plano('ducha','fuente',(.026+.024*lluvia.plato)*cae,en,1.38,true)
   plano('duchaPlato','chorro',(.010+.030*lluvia.plato)*cae,en,1.16,true)
   plano('duchaPelo','vaso',.030*lluvia.cuerpo*cae,en,1.24,true)
  }
  // Un chaparrón (vivo/tiempo.js): fuera cae por todas partes; a cubierto se oye encima y, más lejos, la calle.
  const cae=estado.lluvia||0,resguardo=estado.cubierto?1:0
  if(cae>.004){const l=cae**.8*(.95+.05*sin(t0*.9))
   plano('lluviaI','lluvia',.030*l*(1-.45*resguardo),-.72,.97);plano('lluviaD','lluvia',.029*l*(1-.45*resguardo),.74,1.06,false,.47)
   if(arb>.05)plano('lluviaHojas','lluviaHojas',.017*l*arb*(1-.5*resguardo),.2,1)
   if(resguardo||grupo)plano('lluviaTecho','lluviaTecho',.031*l,-.08,grupo?.94:1.05,true)
  }
  if(nada){
   plano('nadoI','vaso',.0174,-.511,.681)
   plano('nadoD','vaso',.0168,.545,.791)
  }
  if(listo('agua',patio>.15,2.79,6.27)){
   detalle('salpicadura',agua.x+r(-4.2,4.2),agua.z+r(-2,2),.12,r(.691,1.188),r(.053,.081),32,r(.256,.997))
  }
  const cocina=grupo==='bar'||grupo==='comedor'||grupo==='autoservicio'
  const retrete=grupo.startsWith('wc')
  const salon=techo[grupo]||1
  if(grupo){
   const corriente=lona?0:retrete?.0249:grupo==='chale'?.0238:.0261
   plano('localI','sala',corriente,-.54,salon,true)
   plano('localD','sala',corriente*.94,.515,salon*1.14,true)
   if(retrete){
    const lavadora=grupo==='wc2'&&x<241
    plano('lavabo','fuente',.0067,.42,.714,true)
    if(lavadora)plano('lavado','brisa',.014+.004*sin(t0*8.01),-.42,.604,true)
   }
  }
  if(listo('lavabo',retrete,1.69,5.09)){
   detalle('gota',x+r(-2.87,2.87),z+r(-3.06,3.06),1,r(.762,1.239),.059,10,.207,grupo)
  }
  // El pasillo de las neveras, al fondo a la izquierda, y los arcones del centro.
  if(grupo==='supermercado'){const d=min(distancia(209.4,212.9),distancia(215.2,209.7)+1.5);plano('neveras','neveras',.0060+.0150*cercania(d,1.4,9.5),lado(209.8-x,212.4-z,3),1,true)}
  if(listo('interior',['recepcion','internet','juegos','oficina','supermercado','billares'].includes(grupo),3.22,8.48)){
   const bola=grupo==='billares',papeles=grupo==='recepcion'||grupo==='supermercado'
   const tipo=bola?'billar':papeles?'papel':'teclas'
   detalle(tipo,x+r(-3.81,3.12),z+r(-1.3,1.72),1,r(.77,1.24),bola?.072:papeles?.051:.043,9,.563,grupo)
  }
  if(terraza>.01){
   plano(cocina?'interiorBar':'terraza','sala',.0172*terraza,bar.pan,1.628,cocina)
   if(listo('vajilla',terraza>.12,2.73,6.32)){
    const u=bar.x+r(-4.68,4.13),v=bar.z+r(-1.73,2.31)
    ultimoObjeto=ultimoObjeto==='taza'||(!ultimoObjeto&&r()<.5)?'vasoBar':'taza'
    detalle(ultimoObjeto,u,v,1.1,r(.702,1.17),r(.049,.079),24,r(.18,.79),cocina?grupo:'')
   }
  }
  if(pendientes.length&&cupo){
   const [nombre,u,v,h,tasa,nivel,radio,inicio,sala]=pendientes.shift()
   if(ahora-inicio<1.38&&distancia(u,v,h)<radio){
    detalle(nombre,u,v,h,tasa,nivel,radio,max(0,inicio-ahora),sala)
   }
  }
  if(cae<.05)natura(tarde,arb,mar)
  for(const a of eventos)foco(a)
  for(const [id,a] of bucles)if(a.tick!==tick){
   apunta(a.g,0,.136)
   if(ahora-a.ultimo>1.125){
    a.src.stop(ahora+.01);bucles.delete(id)
   }
  }
 }
 function pausa(on){
  if(pausaActiva===!!on||ctx.state==='closed')return
  pausaActiva=!!on
  if(on){
   const n=ctx.currentTime
   volumen.gain.setTargetAtTime(0,n,.019)
   // Silenciar también los nodos anteriores si se reactiva antes de
   // terminar la rampa (cambio rápido de pestaña o de ajuste).
   for(const a of [...bucles.values(),...eventos]){
    a.g.setTargetAtTime(0,n,.025)
    a.src.stop(n+.224)
   }
   bucles.clear();eventos.clear();pendientes.length=0;abierto=false
  }else{
   siguiente=0
   for(const k in proximo)proximo[k]=0
  }
 }
 return {update,pausa}
}
