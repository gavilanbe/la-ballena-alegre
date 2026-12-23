// Pequeñas llamadas cantadas. Excitación glotal y tres formantes móviles.
// La voz recorre una vocal distinta según el gesto. Cada personaje conserva
// su registro, la apertura y el tamaño de su boca al cambiar la entonación.
const {PI,sin,cos,min,max,exp,round}=Math
const perfiles={
 vozAnahi:[289,1.14,.33,.13],vozMar:[328,1.19,.47,.12],
 vozNoa:[208,.96,.29,.26],vozJan:[254,1.09,.22,.11],
 vozVecino:[174,.92,.35,.22],
 // Las otras tres voces que se pueden elegir al hacerse el personaje.
 propia1:[352,1.23,.42,.17],propia2:[238,1.05,.26,.10],propia3:[186,.95,.31,.19]
}
export const VOCES=['vozAnahi','propia1','propia2','propia3']
const vocales=[[345,1050,2390],[730,1350,2590],[424,2150,2830],[295,2640,3150],[462,875,2390]]
// Llamada, duda, celebración y asentimiento. Tiempo, duración, vocales y semitonos.
const gestos=[
 [[0,.106,4,0,-2,2],[.097,.161,0,1,2,7]],
 [[0,.224,0,2,-3,3]],
 [[0,.101,1,3,7,9],[.117,.151,2,1,5,0]],
 [[0,.151,2,0,2,-2]]
]
// Mar dobla el ataque, Noa alarga la llamada y Jan acorta sus frases.
// Los silencios los deja la propia animación de la boca.
const respuestas={
 vozMar:[[[0,.079,2,3,2,5],[.09,.179,3,1,7,9]],[[0,.076,0,2,0,-1],[.085,.134,2,3,0,5]],null,[[0,.113,2,3,5,0]]],
 vozJan:[[[0,.078,3,2,-1,3],[.071,.122,2,0,3,-2]],null,[[0,.116,2,1,2,7],[.109,.099,1,4,7,2]],null],
 vozNoa:[[[0,.239,0,1,-1,3]],[[0,.26,0,4,-3,2]],[[0,.201,4,1,6,-1]],[[0,.175,4,0,2,-3]]],
 vozVecino:[null,null,[[0,.215,1,4,6,1]],null]
}
const tabla=new Float32Array(2048)
for(let i=0;i<2048;i++)tabla[i]=sin(i*PI/1024)
const ele=[350,1210,2620],suave=x=>(x=min(1,max(0,x)))*x*(3-2*x)
export function cantar(id,modo,L,R,sr,notas=respuestas[id]?.[modo%4]??gestos[modo%4]){
 const [base,escala,nasal,aire]=perfiles[id]
 for(const [t,d,a,b,m,n] of notas){
  const inicio=round(t*sr),dur=round(d*sr)
  let fase=0
  // Actualizar los coeficientes cada milisegundo. Eliminar parciales por
  // encima de la banda vocal antes de combinar las tres resonancias.
  const amp=new Float32Array(27)
  for(let j=0;j<dur;j+=24){
   const u=j/dur,v=.5-.5*cos(PI*u)
   const nota=m+(n-m)*v+.32*sin(PI*u*2)+.066*sin(32*u)
   const f=base*2**(nota/12),paso=2048*f/sr
   const limite=min(26,Math.floor(5230/f))
   for(let h=1;h<=limite;h++)amp[h]=(h===1?.36:h===2?nasal:.064)/h
   for(let k=0;k<3;k++){
    const centro=(vocales[a][k]+(vocales[b][k]-vocales[a][k])*v)*escala
    const ancho=[147,196,274][k],peso=[.86,.42,.18][k]
    for(let h=1;h<=limite;h++)amp[h]+=peso/(1+((h*f-centro)/ancho)**2)
   }
   for(let i=j;i<min(j+24,dur);i++){
    fase=(fase+paso)%2048
    let x=0
    for(let h=1;h<=limite;h++)x+=tabla[(fase*h)&2047]*amp[h]
    const env=min(1,i/(.018*sr),(dur-i)/(.046*sr))
    const y=x*env*env*(1-aire*i/dur)*(1-.14*v)
    L[inicio+i]+=y;R[inicio+i]+=y
   }
  }
 }
}

// Tararear una melodía de un tirón: cada sílaba nace de una ele, la altura resbala
// de nota a nota y las largas acaban vibrando. `notas` trae t, d y la nota MIDI.
export function tararear(id,notas,L,R,sr){
 const [,escala,nasal,aire]=perfiles[id],ultima=notas.at(-1),ini=round(notas[0].t*sr),fin=min(L.length-24,round((ultima.t+ultima.d)*sr))
 const amp=new Float32Array(27),previa=new Float32Array(27)
 let fase=0,k=0,alt=notas[0].midi-1.4,ruido=.37
 for(let j=ini;j<fin;j+=24){
  const t=j/sr;while(k<notas.length-1&&t>=notas[k+1].t-.010)k++
  const n=notas[k],x=t-n.t,resta=n.d-x,abre=suave((x+.006)/.080)
  const vibra=.30*suave((x-.20)/.32)*sin(2*PI*5.4*x),f=440*2**(((alt+=(n.midi-alt)*.052)+vibra-69)/12)
  const limite=min(26,Math.floor(5230/f)),nivel=min(1,(x+.012)/.030)*(.40+.60*abre)*(1-.20*suave((x-.10)/.5))*suave(resta/.055)
  previa.set(amp)
  for(let h=1;h<=26;h++){
   let a=0
   if(h<=limite){
    a=(h===1?.40:h===2?nasal:.060)/h
    // La «a» se redondea un poco al sostenerla.
    for(let i=0;i<3;i++){const v=vocales[1][i]+(vocales[4][i]-vocales[1][i])*.30*suave((x-.18)/.5),c=(ele[i]+(v-ele[i])*abre)*escala;a+=[.86,.40,.17][i]*(i?.35+.65*abre:1)/(1+((h*f-c)/[150,205,280][i])**2)}
   }
   amp[h]=a*max(0,nivel)
  }
  const paso=2048*f/sr
  for(let i=0;i<24;i++){
   fase=(fase+paso)%2048;const u=i/24;let y=0
   for(let h=1;h<=limite;h++)y+=tabla[(fase*h)&2047]*(previa[h]+(amp[h]-previa[h])*u)
   ruido=(ruido*16807.13+.271)%1
   y+=(ruido-.5)*.10*aire*max(0,nivel)
   L[j+i]+=y;R[j+i]+=y
  }
 }
}
