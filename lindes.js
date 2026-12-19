import data from './data.json'
import {poniente} from './extra.json'
import {calleDeVia} from './n5.js'
// N5, ensanche de la fuente y ramales inmediatos de la avenida.
// Mar abajo. Solo el encuentro de calle y setos está atestiguado por el campista.
// Los quiebros bajo las copas, accesos, longitudes y alturas son hipótesis.
// Una única lista de segmentos sirve al juego, las colisiones y los dos planos.
export const parcelasDelCruce=[],tramosN5=[]
export const cuerdaN5={x:238.39,z:248.946,parada:249.61}
const {hypot,min,max}=Math
const entre=([x,z],[u,v],k)=>[x+(u-x)*k,z+(v-z)*k]
const tramo=(a,b,h,w,clase)=>{if(hypot(a[0]-b[0],a[1]-b[1])>.11)tramosN5.push({a,b,h,w,clase})}
const calle=(h,...p)=>p.slice(1).forEach((q,i)=>tramo(p[i],q,h,.83,'calle'))

// Cada par de líneas describe dos bordes de la hilera, de izquierda a derecha.
// El centro de cada paso se expresa en metros de la maqueta. Los accesos
// se intercalan para dar paso entre troncos, avances y claros, como en la 150.
function hilera(via,side,norte,sur,pasos,fachada,ancho=.72,compartido=false,laterales=true){
 const frente=side==='S'?sur:norte, fondo=side==='S'?norte:sur
 for(let i=0;i<pasos.length;i++){
  const [centro,hueco]=pasos[i],a=frente[i],b=frente[i+1],dx=b[0]-a[0]
  const largo=hypot(dx,b[1]-a[1]),m=(centro-a[0])/dx,t=hueco/(2*largo)
  const izq=entre(a,b,m-t),der=entre(a,b,m+t)
  const puerta=entre(a,b,m),dentro=[puerta[0],puerta[1]+(side==='S'?-1:1)*1.24]
  const contorno=[norte[i],norte[i+1],sur[i+1],sur[i]],xs=contorno.map(p=>p[0]),zs=contorno.map(p=>p[1])
  const bounds=[min(...xs),min(...zs),max(...xs),max(...zs)]
  const k=parcelasDelCruce.length
  parcelasDelCruce.push({bounds,side,pinar:true,cruce:true,partial:1,via,calleN:calleDeVia(via),contorno,puerta,dentro,hueco})
  const altura=fachada+[.06,-.07,.024,-.1][k%4]
  tramo(a,izq,altura,ancho,'frente')
  tramo(der,b,altura+.05,ancho,'frente')
  if(laterales&&!i&&via!=='T25')tramo(a,fondo[i],1.03,.62,'división')
  if(laterales&&i+1<pasos.length)tramo(b,fondo[i+1],1.06+.13*Math.sin(k*7.7),.64,'división')
  const h=via==='T14'?1.18:via==='T52'&&side==='N'?1.26:1.04
  if(!compartido)tramo(fondo[i],fondo[i+1],h,.69,'fondo')
 }
}
// A la derecha al entrar desde la fuente, junto al tendedero.
hilera('T52','S',
 [[205.13,236.75],[213.97,237.09],[222.92,237.8],[231.26,238.26],[235.34,238.51]],
 [[205.08,245.53],[213.82,246.27],[222.17,247.31],[230.19,247.86],[239.33,248.35]],
 [[210.62,3.54],[216.46,3.4],[227.34,3.36],[235.58,3.82]],1.28)
// A la izquierda, el espacio se estrecha al acercarse a la tablilla.
// La última entrada y el extremo del seto quedan detrás de la bicicleta.
hilera('T52','N',
 [[205.05,250.21],[213.71,251.12],[222.25,252.04],[231.69,252.72],[239.01,253.81]],
 [[205.17,263.41],[213.62,263.14],[223.09,261.72],[232.21,260.12],[241.31,258.45]],
 [[208.51,3.86],[219.08,3.23],[228.71,3.64],[234.69,3.24]],1.22)
// Al otro lado de la bocacalle siguiente, hacia los aseos.
hilera('T14','N',
 [[205.22,268.06],[214.11,267.46],[224.53,265.86],[233.34,264.42],[241.77,263.07]],
 [[205.17,277.71],[214.3,277.11],[225.03,276.88],[234.24,275.72],[243.71,274.83]],
 [[208.47,3.08],[219.37,3.97],[230.42,3.78],[239.04,3.19]],1.21)
// Lado de los aseos centrales, desde la diagonal. Dejar libres T45 y T25.
hilera('T25','S',[[250.67,257.73],[260.91,257.16],[269.4,257.96]],
 [[251.46,266.71],[260.42,266.84],[270.6,266.89]],[[254.5,3.7],[267.32,3.12]],1.36)
hilera('T25','N',[[251.91,273.39],[260.42,273.33],[270.49,273.31]],
 [[256.97,283.18],[262.18,284.01],[271.4,284.34]],[[257.44,3.36],[265.46,3.83]],1.24)

// Los setos de la calzada son más altos. Las esquinas se retiran del firme.
// Los pasos quedan abiertos en toda su anchura, incluida la diagonal de la fuente.
calle(1.63,[230.5,228.04],[231.65,231.15],[235.34,238.51],[239.4,246.53],[239.79,247.91],[239.33,248.35])
calle(1.53,[239.01,253.81],[240.12,254.64],[241.31,258.45])
calle(1.61,[241.77,263.07],[242.29,263.52],[243.71,274.83])
calle(1.48,[243.83,279.52],[245.51,283.46],[249.12,290.08],[253.13,295.4])
calle(1.59,[250.67,257.73],[250.23,259.18],[251.46,266.71])
calle(1.53,[251.91,273.39],[252.79,276.54],[256.97,283.18])
calle(1.54,[270.49,273.31],[271.4,284.34])
calle(1.35,[270.6,266.89],[269.4,257.96],[276,258])
// En el fondo del panel amarillo se ve follaje en las fotos 189 y 190.
calle(1.68,[275,235],[264.13,243.44],[258.09,248.18],[257.82,250.88],[257.46,251.64],[262,251.73],[276.41,254.49])
calle(1.58,[254.56,241.83],[260.55,235.78],[267.79,229.73],[271.81,226.98])
calle(1.12,[252.07,237],[254.56,241.83])
calle(1.27,[246.03,230.78],[255.8,230.8],[261.02,230.18])
// Borde exterior del siguiente tramo. La foto aérea deja ver la alineación
// oblicua bajo el cruce al sur de N5, no el reparto de las parcelas.
calle(1.58,[260.9,291.05],[263.28,294.08],[265.37,298.46])

// Desde la curva de N3 hasta la diagonal de N2. Comparten la medianera.
// La última parcela de N3 acaba en la esquina biselada de la avenida.
const mediana=x=>entre([182.84,292.23],[249.12,290.08],(x-182.84)/(249.12-182.84))
hilera('T15','N',
 [[178.37,283.29],[189.27,282.97],[199.2,282.45],[208.46,282.01],[214.75,281.68],[224.69,281.61],[236.52,280.48],[243.83,279.52]],
 [182.84,190.49,199.54,208.5,214.35,224.37,236.55,249.12].map(mediana),[[184.46,3.8],[196.57,3.69],[203.31,4.13],[211.92,3.3],[222.04,3.33],[227.9,3.86],[239.36,3.14]],1.21)
hilera('T16','S',
 [...[182.84,191.76,201.87,212.19,223.51,234.97,241.21,249.12].map(mediana),[253.13,295.4]],
 [[183.26,303.58],[191.71,304.02],[202.18,304.14],[212.29,304.02],[223.6,304.14],[234.98,304.47],[241.04,304.77],[250.55,305.27],[260.07,305.96]],
 [[187.38,3.97],[200.16,3.15],[210.04,3.36],[215.67,3.29],[232.06,4.07],[237.71,3.16],[248.16,3.71],[254.19,3.75]],1.22,.72,true)
hilera('T16','N',
 [[187.57,308.96],[199.02,308.91],[208.31,308.87],[217.43,308.57],[227.06,308.84],[238.02,309.49],[250.08,310.03],[261.89,311.67]],
 [[190.16,319.88],[199.43,320.13],[208.48,319.94],[217.53,320.52],[227.23,320.33],[238.25,320.74],[250.09,320.74],[268.62,321.18]],
 [[191.88,3.74],[205.81,3.55],[211.64,3.71],[223.07,3.94],[235.38,3.29],[241.91,4.17],[259.22,3.48]],1.17)
calle(1.49,[253.13,295.4],[256.43,300.63],[259.13,305.32],[260.07,305.96])
calle(1.57,[261.89,311.67],[263.4,312.87],[268.62,321.18],[271.52,328.55],[273,332.29])
calle(1.51,[274.86,336.65],[276.28,340.49],[278.07,347.04],[277.43,347.79],[268.11,348.15])
// Al volver la esquina del bar quedan libres el paso transversal y T54.
calle(1.31,[264.06,348.47],[251.19,349.26],[244.08,350.07])
calle(1.26,[239.48,350.51],[226.2,352.17],[218.93,352.95])
calle(1.32,[214.83,353.56],[209.63,354.21],[205.93,353.47])

// Prolongación hacia el interior. Las seis divisiones entre caravanas
// proceden del levantamiento previo y ya se plantan en model.js.
hilera('T52','N',
 [[179,252],[187,252],[196,252],[205.05,250.21]],
 [[178.81,260.9],[186.81,260.9],[195.81,260.9],[205.17,263.41]],
 [[183.63,3.8],[189.45,3.36],[202.12,3.99]],1.18,.69,false,false)
hilera('T14','N',
 [[179,268],[187,268],[196,268],[205.22,268.06]],
 [[180.1,277.4],[188.1,277.4],[197.1,277.4],[205.17,277.71]],
 [[185.46,2.92],[193.69,3.86],[198.79,3.83]],1.21,.69,false,false)

// En la cuesta ya existían nueve parcelas. Conservar su base, desnivel y
// divisiones. Se cierran solo los frentes y los retornos junto al paseo.
const pasosN1={
 R127:[164.47,4.09],R128:[180.25,3.92],R129:[188.06,3.78],R130:[196.45,3.05],
 R029:[161.33,3.62],R030:[171.12,3.13],R031:[179.65,3.25],R032:[186.81,4.15],R033:[201.14,3.86]
}
const porClave=new Map()
for(const {key,bounds:[a,b,c,d],side} of data.lots){
 if(!pasosN1[key])continue
 const [x,hueco]=pasosN1[key],sur=side==='S',z=sur?d:b
 const h=sur?1.12:1.04
 // El pequeño tramo de R030 ya está en la foto aérea y en el modelo.
 if(key!=='R030')tramo([a,z],[x-hueco/2,z],h,.68,'frente')
 if(c-x-hueco/2>.2)tramo([x+hueco/2,z],[c,z],h+.07,.67,'frente')
 porClave.set(key,{via:'T18',calleN:'N1',puerta:[x,z],dentro:[x,z+(sur?-1:1)*1.24],hueco})
}
calle(1.47,[205.4,369.22],[205.4,375.46],[205.06,376])
calle(1.52,[205.54,381.1],[205.8,381.76],[205.8,392.12])
// Los setos preexistentes de la ampliación se dibujan también en ambos
// planos. No se repiten ni su geometría ni su colisión en la escena.
const existentes=poniente.green.filter(([x,z])=>x===165.3&&z===381||[179,187,196].includes(x)&&(z===252||z===268))
export const setosEnPlano=[...tramosN5,...existentes.map(([x,z,u,v,h])=>({a:[x,z],b:[u,v],h,w:.63}))]
export const parcelasActuales=[...data.lots.map(l=>porClave.has(l.key)?{...l,...porClave.get(l.key)}:l),...parcelasDelCruce]


export function contiene(l,x,z){
 const [a,b,c,d]=l.bounds
 if(x<a||z<b||x>c||z>d)return false
 if(!l.contorno)return true
 return l.contorno.every(([u,v],i)=>{
  const [r,s]=l.contorno[(i+1)%4]
  return (r-u)*(z-v)>=(s-v)*(x-u)
 })
}
