// Bicicleta de paseo. Síntesis local en Web Audio, sin muestras externas.
// Los únicos bucles que quedan vivos corresponden a un trayecto en curso.
const {sin,cos,PI,abs,sqrt,exp,min,max}=Math
const limitar=x=>min(1,max(0,x))
const giroRueda=2*PI*.23
function azar(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
// Respuesta libre amortiguada de un modo del metal.
function modo(a,sr,t,hz,vol,tau){
 let i=Math.round(t*sr)
 const w=2*PI*hz/sr,d=exp(-1/(sr*tau)),c=2*cos(w)*d,b=d*d
 let x=0,y=vol*sin(w)
 const n=min(a.length,i+Math.ceil(sr*tau*7))
 for(;i<n;i++){
  a[i]+=y
  const z=c*y-b*x
  x=y;y=z
 }
}
function pico(a,amplitud){
 let alto=.00001
 for(let i=0;i<a.length;i++)alto=max(alto,abs(a[i]))
 const gain=amplitud/alto
 for(let i=0;i<a.length;i++)a[i]*=gain
}
export function campana(ctx){
 // Palanca, martillo de ida y vuelta y una cúpula con dos modos casi
 // coincidentes. Su separación de 5 Hz deja latir el final de la nota.
 const sr=32000,b=ctx.createBuffer(2,Math.round(sr*1.097),sr),rand=azar(2541)
 for(let k=0;k<2;k++){
  const a=b.getChannelData(k)
  for(const [t,g] of [[.003,.92],[.016,.37],[.172,.72],[.193,.51],[.39,.24]]){
   modo(a,sr,t,416,g*.34,.009)
   modo(a,sr,t+.005,937,g*.136,.008)
   modo(a,sr,t+.003,1834,g*.229,.004)
   for(let j=0;j<211;j++)a[Math.round(t*sr)+j]+=(rand()-.5)*.51*exp(-j/57)*g
  }
  for(const [t,g,p] of [[.033,.91,.61],[.066,.296,1],[.216,.83,1],[.259,.238,.48]]){
   const u=t+k*.000066
   modo(a,sr,u,1183,g*(k?.462:.556),.167)
   modo(a,sr,u,1188,g*(k?.31:.228),.12)
   modo(a,sr,u+.0003,2171,g*.418*p,.111)
   modo(a,sr,u+.0006,2183,g*.199,.093)
   modo(a,sr,u,2735,g*.147,.062)
   modo(a,sr,u,3344,g*.42*p,.061)
   modo(a,sr,u,3711,g*.22,.042)
   modo(a,sr,u,5145,g*.258*p,.037)
   modo(a,sr,u+.001,6248,g*.186,.023)
   modo(a,sr,u+.0015,788,g*.177,.019)
   // Dos reflexiones muy cortas, más tenues en el oído opuesto.
   modo(a,sr,u+.029+.004*k,1183,g*.076,.123)
   modo(a,sr,u+.053-.007*k,2171,g*.045,.089)
  }
  for(let j=0;j<1250;j++)a[a.length-1-j]*=j/1250
  pico(a,k?.176:.184)
 }
 return b
}
export function buclesBici(ctx){
 const sr=22050,rand=azar(725211)
 const crear=d=>ctx.createBuffer(1,Math.round(sr*d),sr)
 const rueda=crear(2.893),tierra=crear(3.127),cadena=crear(1.622),libre=crear(1.731),freno=crear(1.265),goma=crear(3.117),raspa=crear(1.537),viento=crear(3.411),carta=crear(1.6)
 // Goma: textura grave, ruido del dibujo de la cubierta y pequeñas
 // irregularidades de presión. La energía de los granos se mezcla aparte.
 for(let b of [rueda,tierra,freno]){
  const a=b.getChannelData(0)
  let alto=0,bajo=0,medio=0,envolvente=0,fase=0
  for(let i=0;i<a.length;i++){
   const x=rand()*2-1,t=i/sr
   alto+=.493*(x-alto)
   medio+=.129*(alto-medio)
   bajo+=.028*(medio-bajo)
   envolvente+=.00131*((rand()-.5)-envolvente)
   if(b===rueda)a[i]=(medio-bajo+.101*(alto-medio))*(.92+.11*cos(2*PI*4.85*t)+4.1*envolvente)
   else if(b===tierra)a[i]=.117*(alto-medio)*(.93+6.6*envolvente)
   else{
    fase+=2*PI*(851+24*sin(t*16.1)+136*envolvente)/sr
    a[i]=.196*(alto-medio)+.083*(medio-bajo)+sin(fase)*(.021+1.93*abs(envolvente))
   }
  }
  if(b===tierra){
   for(let i=0;i<389;i++){
    const t=rand()*(b.duration-.038)
    const hz=396+rand()*1730,g=.039+.172*rand()**3
    modo(a,sr,t,hz,g,.001+rand()*.005)
    modo(a,sr,t+.0009,hz*1.596,g*.32,.002)
   }
  }
  const fade=Math.round(sr*.009)
  for(let j=0;j<fade;j++){
   a[j]*=j/fade;a[a.length-1-j]*=j/fade
  }
  pico(a,.83)
 }
 // El piñón conduce o queda libre. Dos patrones desiguales evitan que
 // la cadena suene como una sucesión de chasquidos idénticos.
 for(let b of [cadena,libre]){
  const a=b.getChannelData(0),buje=b===libre,n=buje?104:67
  for(let j=0;j<n;j++){
   const t=(j+.21+rand()*(buje?.062:.155))*b.duration/n
   const h=(buje?2576:1640)*(1+.15*(rand()-.5))
   const g=(.46+.47*rand())*(1+.124*cos(j*2.83))*(j%9===1?1.21:1)
   modo(a,sr,t,h,g*.77,.0011)
   modo(a,sr,t,h*.541,g*(buje?.24:.51),.00172)
   modo(a,sr,t+.00023,h*1.63,g*.39,.00075)
   modo(a,sr,t+.0021,h*.892,g*.154,.00104)
   if(!buje&&j%9===0)modo(a,sr,t+.001,477,g*.34,.006)
  }
  pico(a,.75)
 }
 // Derrape. En el asfalto la goma pega y suelta: una nota grave que no para quieta, tapada por el roce. En lo suelto, gravilla barrida.
 for(const b of [goma,raspa,viento]){
  const a=b.getChannelData(0);let x1=0,x2=0,y1=0,y2=0,env=0,fase=0,rug=1,meta=1,paso=100,cu=0
  for(let i=0;i<a.length;i++){
   const x=rand()*2-1,t=i/sr
   if(b===goma){
    env+=.004*((rand()-.5)*2-env);if(++cu>=paso){cu=0;meta=.35+.65*rand();paso=Math.round(sr*(.004+.010*rand()))}rug+=.03*(meta-rug)
    const f=620*(1+.05*sin(35.2*t)+.03*sin(71*t+1)+3.1*env);fase+=2*PI*f/sr;let s=0
    for(let h=1;h<=9;h++){const F=f*h;s+=sin(h*fase+h*h*.7)*(1/h**.75)*(exp(-(((F-900)/620)**2))+.45*exp(-(((F-1750)/500)**2))+.10)}
    x1+=.45*(x-x1);x2+=.11*(x1-x2);y1+=.55*((s*.42+(x1-x2)*.99)*(.4+.6*rug)-y1);a[i]=y1;continue
   }
   env+=.0016*((rand()-.5)-env);x1+=.36*(x-x1);x2+=.09*(x1-x2)
   if(b===raspa){y1+=.52*((x-x1)*.5+(x1-x2)*.8-y1);a[i]=y1*(.72+9*env)}
   else{y1+=.055*(x1-y1);y2+=.0065*(y1-y2);a[i]=(y1-y2)*(1+13*env+.22*sin(t*3.68))}
  }
  if(b===raspa)for(let i=0;i<330;i++){const t=rand()*(b.duration-.03);modo(a,sr,t,620+rand()*2100,.10+.32*rand()**2,.001+rand()*.004)}
  const f=Math.round(sr*.045);for(let j=0;j<f;j++){const u=j/f;a[j]=a[j]*u+a[a.length-f+j]*(1-u)}
  pico(a,.8)
 }
 // Un cromo en los radios: cartón que dobla y suelta, veintidós veces por segundo.
 {const a=carta.getChannelData(0),n=35;for(let j=0;j<n;j++){const t=(j+.5+.10*(rand()-.5))*carta.duration/n,g=.7+.3*rand();modo(a,sr,t,610*(1+.06*(rand()-.5)),g*.62,.0030);modo(a,sr,t+.0004,1490*(1+.05*(rand()-.5)),g*.34,.0016);modo(a,sr,t+.0006,2650,g*.16,.0009);for(let i=0;i<90;i++){const q=Math.round(t*sr)+i;if(q<a.length)a[q]+=(rand()-.5)*.5*g*exp(-i/16)}}pico(a,.75)}
 return {rueda,tierra,cadena,libre,freno,goma,raspa,viento,carta}
}

function aspereza(s){
 if(s.firmeBici)return s.firmeBici==='grava'?.97:s.firmeBici==='arena'?.71:s.firmeBici==='pinaza'?.52:.054
 const x=s.x??0,z=s.z??0
 const y=s.floor?.(x,z)??s.y
 if(z>457)return y>-.037?.31:1
 if(abs(y-.06)<.0008)return .91
 if(abs(y-.079)<.001||abs(y-.091)<.001||
  x>236&&x<258&&z>234&&z<264||x>155&&x<270&&z>168&&z<231)return .072
 if(x>214&&x<349&&z>379&&z<445||y>.063)return .137
 return .798
}
export function crearAudioBici(ctx,salida,banco){
 let parado=false,metal=banco?.timbre,sonando=null,ultimo=-Infinity,previo=0,
  carga=0,angulo=0,programado=-1,quieta=0
 const mezcla=ctx.createGain();mezcla.connect(salida)
 const activos=new Set()
 const panear=(src,bus,v)=>{
  if(!ctx.createStereoPanner){src.connect(bus);return null}
  const paneo=ctx.createStereoPanner()
  paneo.pan.value=v;src.connect(paneo);paneo.connect(bus)
  return paneo
 }
 function iniciar(n){
  banco??=buclesBici(ctx)
  const conjunto={}
  for(const nombre of ['rueda','tierra','cadena','libre','freno','goma','raspa','viento','carta']){
   const fuente=ctx.createBufferSource(),g=ctx.createGain()
   fuente.buffer=banco[nombre];fuente.loop=true
   if(nombre==='goma'||nombre==='raspa'||nombre==='viento')fuente.loopEnd=banco[nombre].duration-.045
   g.gain.value=0;fuente.connect(g)
   const paneo=panear(g,mezcla,nombre==='cadena'?.163:nombre==='libre'?.101:nombre==='tierra'?-.107:0)
   conjunto[nombre]={fuente,g,paneo}
   fuente.onended=()=>{fuente.disconnect();g.disconnect();paneo?.disconnect()}
   fuente.start(n+.002,(n*.713)%fuente.buffer.duration)
  }
  sonando=conjunto
 }
 function apagar(n){
  if(!sonando)return
  for(const {fuente,g} of Object.values(sonando)){
   g.gain.setTargetAtTime(0,n,.025)
   fuente.stop(n+.19)
  }
  sonando=null
 }
 function ajustar(v,vol,ritmo,n,lag=.06){
  v.g.gain.setTargetAtTime(vol,n,lag)
  v.fuente.playbackRate.setTargetAtTime(ritmo,n,.073)
 }
 function update(t,dt,s){
  if(parado)return
  const n=ctx.currentTime
  if(!s.bike){
   apagar(n);carga=0;previo=0;quieta=0;programado=-1
   return
  }
  const v=min(14,abs(s.cadencia??s.speed??0))
  const segundos=min(.16,max(.001,dt))
  // El mismo estado de piñón y la misma fase que siguen las zapatillas.
  const a=(v-previo)/segundos
  previo=v
  carga+=(min(1,max(-1,a*.22))-carga)*(1-exp(-11*segundos))
  angulo=s.fasePedal??(angulo+v*segundos*2*PI/(giroRueda*3))%(2*PI)
  quieta=v<.074?quieta+segundos:0
  if(quieta>.43){apagar(n);return}
  if(!sonando&&v<.094)return
  if(n<programado)return
  programado=n+.026
  if(!sonando)iniciar(n)
  const giro=min(1,abs(s.giroBici??0)),grano=aspereza(s)
  let libre=s.empuje==null?limitar((-carga-.058)*1.57+(s.freno?1:0)):1-s.empuje
  if(s.aireBici)libre=max(libre,.9);if(s.patina>.4)libre*=.12
  const pendiente=limitar(22*(s.pendiente||0))
  const frena=s.freno?1:limitar((-a-6.5)*.104)
  const rapidez=limitar(v/11.6)
  const mov=limitar(v/.85)*(.27+.73*sqrt(rapidez))
  const vuela=!!s.aireBici,patina=limitar((s.patina||0)*1.15-.15)*limitar(v/2.4),blando=s.firmeBici&&s.firmeBici!=='asfalto'
  const rodar=mov*(vuela||s.grounded===false?.05:1)
  const pulso=.94+.115*cos(angulo*2)
  const ciclo=.36+.71*rapidez
  const r=sonando
  ajustar(r.rueda,rodar*(.071+.019*giro+.009*grano),.769+.44*rapidez-.168*grano,n)
  ajustar(r.tierra,rodar*(.012+grano*.095+giro*.023),.72+.447*rapidez-(s.z>457?.204:0),n)
  ajustar(r.cadena,mov*pulso*(.053+.03*max(carga,0)+.022*pendiente)*(1-libre),.458+.667*rapidez*(1+.208*pendiente),n,.047)
  ajustar(r.libre,mov*(.002+.089*libre),ciclo*1.193,n,.044)
  ajustar(r.freno,rodar*frena*(.067+.023*giro),.91+.14*rapidez,n,.035)
 // Al ir cruzada, canta más; a poca velocidad se queda en un roce grave.
  ajustar(r.goma,patina*(blando?0:.105)*(.55+.45*limitar(abs(s.deriva||0)*1.6)),.74+.34*rapidez+.08*limitar(abs(s.deriva||0)),n,.028)
  ajustar(r.raspa,patina*(blando?s.firmeBici==='pinaza'?.115:.150:.022),(s.firmeBici==='arena'?.62:s.firmeBici==='pinaza'?1.12:.86)+.30*rapidez,n,.028)
  ajustar(r.viento,.085*limitar((v-4.2)/8)**1.5*(vuela?1.35:1),.72+.62*rapidez,n,.16)
  ajustar(r.carta,s.cromo?.052*limitar(v/.7)*(.55+.45*rapidez):0,.16+1.5*rapidez,n,.05)
  r.rueda.paneo?.pan.setTargetAtTime((s.giroBici||0)*.156,n,.086)
 }
 function timbre(vecino=false){
  const n=ctx.currentTime
  if(parado||n-ultimo<.292)return
  metal??=campana(ctx);ultimo=n
  if(vecino){
   // La bicicleta de la parcela: campana más pequeña, dos golpes a distinta distancia.
   const g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.()
   g.gain.value=.61;f.frequency.value=3950
   if(pan){pan.pan.value=-.43;f.connect(pan);pan.connect(mezcla)}else f.connect(mezcla)
   g.connect(f)
   for(const [offset,rate] of [[.002,1.26],[.242,1.201]]){
    const toque=ctx.createBufferSource()
    toque.buffer=metal;toque.playbackRate.value=rate;toque.connect(g);activos.add(toque)
    toque.onended=()=>{activos.delete(toque);toque.disconnect()}
    toque.start(n+offset)
   }
   return
  }
  const src=ctx.createBufferSource()
  src.buffer=metal;src.connect(mezcla)
  src.playbackRate.value=.997+.005*sin(n*14)
  activos.add(src)
  src.onended=()=>{activos.delete(src);src.disconnect()}
  src.start(n+.002)
 }
 function pausa(on){
  if(!!on===parado)return
  parado=!!on
  const n=ctx.currentTime
  mezcla.gain.setTargetAtTime(parado?0:1,n,.017)
  if(parado){
   apagar(n)
   for(const src of activos)src.stop(n+.145)
   activos.clear();previo=0;carga=0;quieta=0;programado=-1
  }
 }
 return {update,pausa,timbre}
}
