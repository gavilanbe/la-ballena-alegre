// Vuelo 2005134. La foto 107 es el aparcabicis junto al autoservicio.
// El testimonio sitúa el acceso viniendo del escenario. Las fotos 97, 176
// y 182 y la franja azul del vuelo orientan el paso. Coordenadas estimadas.
export const puertaAgua={x:246.44,z:411.66,ancho:3.26}
const a=[244.81,411.82],b=[248.07,411.50]
export const bordeAgua=[[217,414],[224.5,413.94],a,b,[278,408.74],[280.16,405.24],[289,405.3],[310,405.6],[339.2,407.55],[343.8,409.28],[346.37,412.45],[348.1,421],[347.28,435.78],[345.6,439.84],[342.1,442.81],[338,444.5],[310,444.63],[288,445.29],[273,444.9],[224.35,445.42],[220.41,444.25],[217,441],[217,414]]
export const cierreAgua=bordeAgua.slice(1).flatMap((q,i)=>bordeAgua[i]===a?[]:[[bordeAgua[i],q]])
export function dentroAgua(x,z){
 if(x<217||x>349||z<405||z>446)return false
 let dentro=false
 for(let i=1;i<bordeAgua.length;i++){
  const [u,v]=bordeAgua[i-1],[r,s]=bordeAgua[i]
  if((v>z)!==(s>z)&&x<u+(r-u)*(z-v)/(s-v))dentro=!dentro
 }
 return dentro
}
// ── Solera, césped, jardineras y seto ── Calcados del vuelo de julio de 2005, a siete píxeles por metro. Los vasos
// del juego son algo más anchos que los de la foto, así que por levante la solera sale un metro más.
const suave=(P,n=4)=>[...P.slice(0,-1).flatMap((b,i)=>{
 const a=P[Math.max(0,i-1)],c=P[i+1],d=P[Math.min(P.length-1,i+2)]
 return Array.from({length:n},(_,k)=>{const t=k/n;return [0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t))})
}),P.at(-1)]
export const dentro=(P,x,z)=>{let si=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [u,v]=P[i],[r,s]=P[j];if((v>z)!==(s>z)&&x<u+(r-u)*(z-v)/(s-v))si=!si}return si}
const cespedPoniente=suave([[225.7,413.81],[225.7,420],[225.72,427],[225.8,433],[226.1,438],[226.9,441.3],[228.4,443.6],[230.3,445.32]])
const cespedLevante=suave([[291.6,443.2],[299,443.2],[306.5,443.3],[313,443.2],[316.5,442.45],[322,442.3],[326.5,442.35],[330.5,442.2],[333.5,441.2],[335.6,439.2],[337,436.3],[337.8,433],[337.9,429.1],[337.5,425.3],[336.6,421.5],[335.2,418.4],[333.4,415.6],[331.2,413.7],[328.5,412.6],[325.5,412.3],[322.5,412.8],[319.7,413.9],[316.8,415],[313.5,416.1],[310.1,416.5],[306.9,416.2],[304.4,415],[302.1,413.2],[299.6,412],[296.8,411.6],[294,411.9],[291.2,412.7],[288.4,413.8],[286.3,414.7],[284.3,415.2],[282.9,414],[282.2,411.4],[281.7,408.4],[281.2,405.25]])
export const soleraAgua=[...cespedPoniente,[273,444.9],[288,445.29],[291.6,445.2],...cespedLevante,[280.16,405.24],[278,408.74],b,a]
// Tres islas de tierra en la solera: x, z, media largura, media anchura y giro.
export const jardinerasAgua=[[308.2,422.85,2.75,1.18,-1.17],[335.2,427.75,3.15,.90,1.46],[285.15,434.95,2.95,1.22,1.24]]
export const hojaAgua=([x,z,l,w,g],k=1,n=26)=>Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,u=l*k*Math.cos(t),v=w*k*Math.sin(t)*(1-.34*Math.cos(t)**4);return [x+u*Math.cos(g)-v*Math.sin(g),z+u*Math.sin(g)+v*Math.cos(g)]})
// El pitósporo se ha comido la valla por el sur y por levante, donde acaba en la palmera grande.
export const setoAgua=suave([[292.3,444.45],[304,444.5],[316,444.4],[328,444.2],[338.1,444.0],[342.0,442.45],[345.1,439.65],[346.8,435.8],[347.3,430],[347.55,425.2]],3)
export const palmeraAgua=[348.95,422.3]
export const enSolera=(x,z)=>dentro(soleraAgua,x,z)
// Si un punto cae en la hierba regada. Se pregunta a cada paso, así que cada palmo se calcula una vez y se guarda.
const islas=jardinerasAgua.map(j=>hojaAgua(j,.93,18)),PX=560,PZ=176,visto=new Int8Array(PX*PZ).fill(-1)
export const enCesped=(x,z)=>{
 const i=Math.floor((x-214)*4),j=Math.floor((z-404)*4);if(i<0||j<0||i>=PX||j>=PZ)return false
 const o=j*PX+i;if(visto[o]<0){x=214+(i+.5)/4;z=404+(j+.5)/4;visto[o]=dentroAgua(x,z)&&(!enSolera(x,z)||islas.some(p=>dentro(p,x,z)))?1:0}
 return visto[o]===1
}
export const arcosAgua=[410.18,411.16,412.14,413.12].map(z=>({x:246.49,z,poste:247.64}))
export const duchasAgua=[[310.86,415.62,-.05],[289.0,413.0,.36],[240.764,428.997,0]]
export const pasoAgua=[[224.3,412.04],[230.2,411.12],[240,409.72],[246.43,408.28],[246.44,411.66],[246.43,414.56]]
export const hamacasAgua=[
 [230.71,432.54,2.95],[232.19,432.39,3.04],[234.03,433.14,3.41],
 [242.83,435.56,3.05],[244.13,435.8,3.16],[252.34,434.26,3.39],[253.58,434.62,3.44],
 [261.82,434.9,3.2],[263.07,434.82,3.12],[264.36,435,2.94],[268.83,435.33,3.42],
 [274.2,434.1,3.06],[275.41,433.92,2.94],[276.67,433.44,2.87],
 [258.62,411.26,.28],[257.31,411.67,.04],[270.74,410.44,-.14],
 [228.68,419.21,-.78],[229.87,418.14,-.96],[230.34,424.84,-1.11],
 [293.4,410.99,-.11],[299.61,410.37,.35],[301.02,409.78,.44],
 [313.59,410.28,-.48],[314.9,411.18,-.34],[332.72,413.06,.53],
 [339.45,427.43,1.56],[339.28,428.94,1.51],[339.66,430.36,1.61]
]
export const brezos=[[219.51,417.3],[223.52,417.25],[219.53,421.81],[223.63,421.94],[342.6,420.27],[342.7,425.32],[342.84,430.27],[334.55,411.0],[339.75,411.75]]
export const quitasoles=[[232.07,434.83],[244,437.68],[253.87,437.17],[263.74,437.39],[275.84,436.63],[300.36,407.96],[314.81,408.27]]
export const aparcabicis=[281.25,283.49,285.28,288.62]
export const bancosDeAgua=[[[224.98,413.29],[242.76,411.38]],[[229.14,410.07],[240.83,408.02]],[[249.4,410.79],[275.96,408.29]]]
export const flotadores=[[253.43,411.20],[272.34,409.465],[321.24,406.80]]

