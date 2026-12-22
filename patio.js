// Referencias de planta y alineación. El plano de Mitjans (fig. 60 en Luna
// Martich) da la relación entre supermercado, porches y patio, no el reparto
// comercial de julio de 2005. La línea de cubierta se ajusta al vuelo de julio.
// El locutorio y el teléfono son hipótesis. La foto 147 reúne los futbolines
// rojos con las máquinas; el plano numera los billares aparte.
// Recreativas y billar ocupan la hilera del norte, entre Jonás y el botiquín,
// como en el plano de 2001. El locutorio queda en el ala de poniente.
export const sala=[186.3,190.2,-Math.PI/2],recreativas=[191.8,174.77,0],billar=[203.55,174.77,0]
// El 7 de la guía de 2001 está después de los juegos, hacia la autovía.
// Cubierta oblicua visible en los vuelos de 1992 y 2005. La puerta se infiere.
export const jonas=[164.24,174.98,-Math.PI/4]
export function puntoJonas(u,v){
 const [x,z,a]=jonas
 return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
}
export const puertaJonas=[...puntoJonas(0,5.32),jonas[2]]
export const salidaPatio=1.63
export const futbolines=[[-3.2,1.35],[3.0,1.45]],billares=[[-2.4,-.75],[2.4,-.75]],motos=[[1.35,-2.95],[2.75,-2.95],[4.15,-2.95]]
// u, v y giro de cada puesto en la mesa doble del locutorio.
export const pcs=[[-4.9,-.42,0],[-2.9,-.42,0],[-.9,-.42,0],[1.1,-.42,0],[-3.9,-1.48,Math.PI],[-1.9,-1.48,Math.PI],[.1,-1.48,Math.PI]]
export const cabinas=[0,1,2,3].map(i=>[-6.3+i*1.5,-6.25])
export const telefono=[242.45,203.92]
export const pinosPatio=[[201.47,192.34,.965],[206.36,191.58,.73],[207.75,187.81,.889],[204.91,186.84,.694]]
// x,z, giro, ancho y profundidad. La franja oriental sigue abierta hacia
// las mesas de ping-pong, la farmacia y el paso de recepción.
export const porches=[
 [200.87,183.17,0,17.74,4.36],[212.26,183.56,0,5.04,3.58],
 [190.95,180.593,0,11.76,3.786],[196.13,190.28,-Math.PI/2,9.86,5.46],
 [212.26,190.28,-Math.PI/2,9.86,5.04],[204.13,197.44,0,21.3,4.46],
 [217.76,198.61,0,5.96,2.77],[203.5,179.86,0,13.3,2.26]
]
export const puntoSala=(u,v)=>[sala[0]+v,sala[1]-u]
export const puntoPc=i=>puntoSala(pcs[i][0],pcs[i][1])
const local=([X,Z])=>(u,v)=>[X+u,Z+v],enJuegos=local(recreativas),enTapete=local(billar)
export const enCiber=(x,z)=>Math.abs(x-sala[0])<7.1&&Math.abs(z-sala[1])<7.48
export const enRecreativas=(x,z)=>Math.abs(x-recreativas[0])<6.45&&Math.abs(z-recreativas[1])<3.93
export const enBillar=(x,z)=>Math.abs(x-billar[0])<5.05&&Math.abs(z-billar[1])<3.93
export const enSala=(x,z)=>enRecreativas(x,z)||enBillar(x,z)
export const enPatio=(x,z)=>x>193.4&&x<214.85&&z>181.32&&z<199.78
export function accionesPatio(spot){
 for(const [u,v] of futbolines)spot(...enJuegos(u,v),1.87,'Futbolín con Dani','fut',{pin:'star',prio:-.36,permite:p=>enRecreativas(p.x,p.z)})
 for(const [u,v] of billares)spot(...enTapete(u,v),2.29,'Jugar al billar','billar',{pin:'star',prio:-.305,permite:p=>enBillar(p.x,p.z)})
 // Evitar que el pulsador aparezca en la calle o a través del escaparate.
 const maquina=(u,v,r)=>spot(...enJuegos(u,v),r,'Jugar a los recreativos','arcade',{prio:-.2,permite:p=>enRecreativas(p.x,p.z)})
 maquina(-3.2,-3.2,2.7);maquina(-5.85,-.95,1.85);maquina(2.75,-2.6,2.5)
 for(const i of [1,2,5])spot(...puntoPc(i),2.4,'Usar el ordenador','pc',{pin:'star',permite:p=>enCiber(p.x,p.z)&&(i===5?p.x<sala[0]-1.6:p.x>sala[0]-.4)})
 for(const i of [0,2])spot(...puntoSala(cabinas[i][0]-.3,cabinas[i][1]),1.75,'Llamar a casa','llamada',{prio:-.3,permite:p=>enCiber(p.x,p.z)})
 spot(...telefono,1.92,'Llamar a casa','llamada',{pin:'star',prio:-.39,permite:p=>p.x<242.98&&p.z>203.53})
}
