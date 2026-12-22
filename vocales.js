// Pequeñas llamadas cantadas. Excitación glotal y tres formantes móviles.
// La voz recorre una vocal distinta según el gesto. Cada personaje conserva
// su registro, la apertura y el tamaño de su boca al cambiar la entonación.
const {PI,sin,cos,min,max,exp,round}=Math
const perfiles={
 vozAnahi:[289,1.14,.33,.13],vozMar:[328,1.19,.47,.12],
 vozNoa:[208,.96,.29,.26],vozJan:[254,1.09,.22,.11],
 vozVecino:[174,.92,.35,.22]
}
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
