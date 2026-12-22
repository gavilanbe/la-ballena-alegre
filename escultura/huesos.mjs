// Postura de reposo en la que se esculpe y se ata la malla: brazos abiertos y
// piernas un poco separadas, para que axilas y muslos no se toquen.
export const BRAZO=.66,PIERNA=.06,CADERA=.528
export const HOMBRO=[.179,CADERA+.336,0],MUSLO=[.092,CADERA,0]
export const L={brazo:.192,antebrazo:.145,muslo:.218,pierna:.188}
const {sin,cos}=Math
export const dBrazo=[sin(BRAZO),-cos(BRAZO)],dPierna=[sin(PIERNA),-cos(PIERNA)]
const va=(o,d,l,s)=>[s*(o[0]+d[0]*l),o[1]+d[1]*l,0]
export const DEDOS=[
 // raíz (y,z) en la mano, abanico, largo y grueso
 {n:'indice',y:-.066,z:.0305,a:.20,l:.047,r:.0112},
 {n:'corazon',y:-.069,z:.0100,a:.05,l:.052,r:.0116},
 {n:'anular',y:-.067,z:-.0105,a:-.10,l:.047,r:.0112},
 {n:'menique',y:-.062,z:-.0295,a:-.26,l:.038,r:.0100}]
export const PULGAR={o:[-.004,-.020,.030],d:[-.20,-.66,.72],l:[.030,.027],r:.0128}
// nombre → {p: posición, z: giro}. El orden es el de los índices de la malla.
export const HUESOS=[]
const pon=(n,p,z=0,q)=>HUESOS.push({n,p,z,q})
pon('pelvis',[0,CADERA,0]);pon('cintura',[0,CADERA,0]);pon('pecho',[0,CADERA,0]);pon('cuello',[0,CADERA+.40,0]);pon('cabeza',[0,CADERA+.706,0])
pon('carga',[0,CADERA+.32,-.14]);pon('bidon',[.196,CADERA+.32-.146,-.14-.079]);pon('toalla',[0,CADERA+.32-.277,-.14-.092])
for(const s of [-1,1]){
 const k=s<0?'D':'I',b=s*BRAZO,e=va(HOMBRO,dBrazo,L.brazo,s),m=va([e[0]*s,e[1]],dBrazo,L.antebrazo,s)
 pon('clavicula'+k,[s*.045,CADERA+.335,-.01]);pon('hombro'+k,[s*HOMBRO[0],HOMBRO[1],0],b);pon('brazo'+k,[s*HOMBRO[0],HOMBRO[1],0],b)
 pon('codo'+k,e,b);pon('antebrazo'+k,e,b);pon('giroA'+k,m,b);pon('giroB'+k,m,b);pon('mano'+k,m,b)
 // Dedos: dos falanges por dedo. Se guardan en el sistema de la mano.
 for(const d of DEDOS){
  const u=[0,-cos(d.a),sin(d.a)]
  pon(d.n+'1'+k,m,b,{mano:k,o:[0,d.y,d.z],u});pon(d.n+'2'+k,m,b,{mano:k,o:[0,d.y+u[1]*d.l*.5,d.z+u[2]*d.l*.5],u})
 }
 const P=PULGAR,h=Math.hypot(...P.d),u=[P.d[0]*s/h,P.d[1]/h,P.d[2]/h],o=[P.o[0]*s,P.o[1],P.o[2]]
 pon('pulgar1'+k,m,b,{mano:k,o,u});pon('pulgar2'+k,m,b,{mano:k,o:o.map((v,i)=>v+u[i]*P.l[0]),u})
 const r=va(MUSLO,dPierna,L.muslo,s),t=va([r[0]*s,r[1]],dPierna,L.pierna,s)
 pon('cadera'+k,[s*MUSLO[0],MUSLO[1],0],s*PIERNA);pon('muslo'+k,[s*MUSLO[0],MUSLO[1],0],s*PIERNA);pon('rodilla'+k,r,s*PIERNA);pon('pierna'+k,r,s*PIERNA)
 pon('tobillo'+k,t);pon('pie'+k,t);pon('punta'+k,[t[0],t[1]-.098,.072])
}
// Lo que se quita y se pone: sombrero, gafas (la cinta reparte su giro), moño y dedos descalzos.
pon('arnes',[0,CADERA,0]);pon('gorro',[0,CADERA+.706+.18,-.012]);pon('flor',[.270,CADERA+.706+.2592,.101]);pon('gafas',[0,CADERA+.706,0]);pon('gafasM',[0,CADERA+.706,0]);pon('rodete',[0,CADERA+.706+.255,-.207])
for(const s of [-1,1]){const r=va(MUSLO,dPierna,L.muslo,s),t=va([r[0]*s,r[1]],dPierna,L.pierna,s);pon('dedosPie'+(s<0?'D':'I'),[t[0],t[1]-.0575,.072])}
export const INDICE=Object.fromEntries(HUESOS.map((h,i)=>[h.n,i]))
