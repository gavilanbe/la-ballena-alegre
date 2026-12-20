// Referencias de planta y alineación. El plano de Mitjans (fig. 60 en Luna
// Martich) da la relación entre supermercado, porches y patio, no el reparto
// comercial de julio de 2005. La línea de cubierta se ajusta al vuelo de julio.
// Los dos locales y el teléfono son hipótesis. La foto 147 sí reúne en una
// sola sala los futbolines rojos, el billar y las máquinas.
export const sala=[186.3,190.2,-Math.PI/2], ciber=[191.8,174.77,0]
// El 7 de la guía de 2001 está después de los juegos, hacia la autovía.
// Cubierta oblicua visible en los vuelos de 1992 y 2005. La puerta se infiere.
export const jonas=[164.24,174.98,-Math.PI/4]
export function puntoJonas(u,v){
 const [x,z,a]=jonas
 return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
}
export const puertaJonas=[...puntoJonas(0,5.32),jonas[2]]
export const salidaPatio=1.63
export const futbolines=[-1.471,1.348,4.419],billares=[-1.298,2.726]
export const pcs=[-5.01,-3.39,-1.77,-.15,1.47,3.09,4.71]
export const telefono=[242.45,203.92]
export const pinosPatio=[[201.47,192.34,.965],[206.36,191.58,.73],[207.75,187.81,.889],[204.91,186.84,.694]]
// x,z, giro, ancho y profundidad. La franja oriental sigue abierta hacia
// las mesas de ping-pong, la farmacia y el paso de recepción.
export const porches=[
 [200.87,183.17,0,17.74,4.36],[212.26,183.56,0,5.04,3.58],
 [190.95,180.593,0,11.76,3.786],[196.13,190.28,-Math.PI/2,9.86,5.46],
 [212.26,190.28,-Math.PI/2,9.86,5.04],[204.13,197.44,0,21.3,4.46],
 [217.76,198.61,0,5.96,2.77]
]
export const puntoSala=(u,v)=>[sala[0]+v,sala[1]-u]
export const puntoPc=i=>[ciber[0]+pcs[i],ciber[1]-3.18]
export const enSala=(x,z)=>Math.abs(x-sala[0])<7.1&&Math.abs(z-sala[1])<7.48
export const enCiber=(x,z)=>Math.abs(x-ciber[0])<6.45&&Math.abs(z-ciber[1])<3.93
export const enPatio=(x,z)=>x>193.4&&x<214.85&&z>181.32&&z<199.78
export function accionesPatio(spot){
 for(const z of futbolines)spot(...puntoSala(4.237,z),1.87,'Futbolín con Dani','fut',{pin:'star',prio:-.36,permite:p=>enSala(p.x,p.z)})
 for(const z of billares)spot(...puntoSala(-3.099,z),2.29,'Jugar al billar','billar',{pin:'star',prio:-.305,permite:p=>enSala(p.x,p.z)})
 // Evitar que el pulsador aparezca en la calle o a través del escaparate.
 const maquina=(u,v,r)=>spot(...puntoSala(u,v),r,'Jugar a los recreativos','arcade',{prio:-.2,permite:p=>enSala(p.x,p.z)})
 maquina(-2.797,-6.301,3.36);maquina(-6.839,-.594,2.263);maquina(6.612,-3,1.966)
 for(const i of [1,3,5])spot(...puntoPc(i),2.906,'Usar el ordenador','pc',{pin:'star',permite:p=>enCiber(p.x,p.z)&&p.z<175.35})
 spot(...telefono,1.92,'Llamar a casa','llamada',{pin:'star',prio:-.39,permite:p=>p.x<242.98&&p.z>203.53})
}
