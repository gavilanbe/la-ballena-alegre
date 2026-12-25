// El bar de la plaza, en sus propias medidas. u va de la plaza hacia dentro; v, del WC 2 hacia el otro bar.
// Es el edificio que hay a la izquierda del tocón: el pilar de ladrillo, el alero de tejas y el frente
// abierto de la foto 96. El reparto de dentro sale de la vista de la barra en L de la web de 2006.
export const BP={x:241,z:373.5,a:-.09}
const c=Math.cos(BP.a),s=Math.sin(BP.a)
export const enBar=(u,v)=>[BP.x+u*c-v*s,BP.z+u*s+v*c]
export const desdeBar=(x,z)=>{const X=x-BP.x,Z=z-BP.z;return [X*c+Z*s,Z*c-X*s]}
// Mirar hacia dentro es 90°: los rumbos del local se pasan a los del camping girando lo que está girado el edificio.
export const rumboBar=r=>r-BP.a
// Los tres vanos con persiana: centro y ancho. Entre ellos, pilares blancos; a los lados, ladrillo y celosía.
export const vanos=[[-1.75,3.1],[1.65,3.1],[4.85,2.7]],ALTO=2.72
export const pilares=[-3.45,-.05,3.35]
export const barra={fuera:-3.75,dentro:-2.68,norte:-4.95,sur:3.8,alto:1.12,servicio:.93}
// Taburetes de norte a sur. El quinto es el tuyo; el último, el del señor Ramon.
export const taburetes=[-3.55,-2.75,-1.95,-1.15,-.35,1.15,2.75].map(v=>[-4.14,v])
export const TUYO=5,RAMON=6
// Lo que se mueve de sitio encima de la barra: la batidora y el bote de las pajitas (su v).
export const BATE=1.92,PAJAS=-1.28
// El grifo de la horchata: por encima de la barra, para que se vea caer desde el taburete.
export const GRIFO=[-2.92,1.262,-.514]
// La pila de vasos del granizado, a mano de Conchi.
export const PILA=[-3.13,.63]
export const mesas={domino:[-6.75,4.9],rincon:[-6.9,-4.95],medio:[-6.95,-.10],terraza:[[-12.35,-2.15],[-12.35,1.25],[-12.1,4.95]],porche:[-6.2,8.95]}
export const toldo={de:-9.55,a:-13.45,norte:-3.85,sur:3.1}
// Lo que alguien ha dejado en medio del local: dos sillas corridas [u, v, rumbo], el flotador apoyado y el cubo de fregar.
export const corridas=[[-6.24,-.02,-Math.PI/2+.13],[-7.66,.10,Math.PI/2+.42]],FLOTADOR=[-8.10,.30],CUBO=[-5.62,-2.02]
// Las sillas blancas: [u, v, rumbo]. Las de las mesas de la terraza, las del porche y dos que alguien ha arrastrado al sol.
export const sillas=[[-12.4,-2.93,.08],[-12.98,-2.02,1.5],[-12.3,-1.38,3.05],[-12.45,.48,-.1],[-11.72,1.35,-1.5],[-12.98,1.18,1.7],[-12.3,2.05,3.3],[-12.15,4.20,.05],[-11.36,4.98,-1.62],[-12.02,5.72,3.1],[-12.84,4.86,1.55],[-6.3,8.22,.25],[-5.45,9.1,-1.4],[-6.9,9.25,2.2]]
const caja=(u0,v0,u1,v1,h)=>{const [x,z]=enBar((u0+u1)/2,(v0+v1)/2);return [x,z,Math.abs(u1-u0),Math.abs(v1-v0),BP.a,h]}
const poste=(u,v,r,h)=>[...enBar(u,v),2*r,2*r,BP.a,h,true]
// Lo macizo: se anda por donde se ve hueco.
export const paredes=[
 caja(-9.5,-7,-9,-6.2,4),caja(-9.5,-6.2,-9.3,-3.6,2.3),...pilares.map(v=>caja(-9.5,v-.15,-9.2,v+.15,4)),caja(-9.5,6.2,-9,7,4),
 caja(-9.5,-7,9.5,-6.72,4),caja(-9.5,6.72,9.5,7,4),caja(-1.1,-7,9.5,7,4),caja(-3.75,-6.8,-1,-4.95,4),
 caja(barra.fuera,barra.norte,barra.dentro,barra.sur-.45,barra.alto),caja(-3.3,3.2,-1.1,barra.sur,barra.alto),caja(-1.75,-5,-1.1,3.6,barra.alto),
 ...taburetes.map(([u,v])=>poste(u,v,.17,.8)),
 poste(...mesas.domino,.40,.9),poste(...mesas.rincon,.38,.9),poste(...mesas.medio,.36,.9),...corridas.map(([u,v])=>poste(u,v,.19,.9)),poste(...FLOTADOR,.15,.6),poste(...CUBO,.17,.9),
 caja(-9.12,-4.75,-8.42,-3.7,.98),poste(-8.92,3.33,.2,1.35),caja(-1.75,4.55,-1.1,5.35,2),poste(-4.75,-4.6,.26,1.75),
 ...mesas.terraza.map(([u,v])=>caja(u-.38,v-.38,u+.38,v+.38,.82)),caja(mesas.porche[0]-.38,mesas.porche[1]-.38,mesas.porche[0]+.38,mesas.porche[1]+.38,.82),
 ...sillas.map(([u,v])=>poste(u,v,.2,.62)),poste(-4.45,4.28,.17,.5),
 ...[-3.75,-.38,3].map(v=>poste(toldo.a,v,.05,3)),...[-9.2,-4.6,0,4.6,9.2].map(u=>poste(u,10.3,.06,3)),
 poste(-10.35,-5.35,.36,1.2),poste(-10.3,3.36,.3,1)
]
export const dentroBarPlaza=(x,z)=>{const [u,v]=desdeBar(x,z);return u>-9.4&&u<-1&&v>-6.8&&v<6.8}
// La terraza y el porche, sin el recinto: para el letrero del sitio y para saber cuándo se está llegando.
export const cercaBarPlaza=(x,z,m=0)=>{const [u,v]=desdeBar(x,z);return u>-13.9-m&&u<-1&&v>-7-m&&v<10.6+m}
// En las sillas que quedan libres también se sienta uno: [silla, mesa]. Las otras cuatro son de una familia.
export function asientosTerraza(spot){for(const [i,mesa] of [[1,0],[2,0],[8,2],[10,2]]){const [u,v,r]=sillas[i],[x,z]=enBar(u,v),a=rumboBar(r)
 spot(x,z,1.3,'Sentarse en la terraza','seat',{sillaBar:true,terraza:mesa,silla:i,seat:[x,.597,z,a],prio:-.757,permite:p=>p.y<.51&&(p.x-x)*Math.sin(a)+(p.z-z)*Math.cos(a)<.16})}}
// Suelos y techos fijos, como los piden entradas.js y la cámara: [x,z,giro,medio ancho,medio fondo,altura].
const zona=(u0,v0,u1,v1)=>[...enBar((u0+u1)/2,(v0+v1)/2),BP.a,Math.abs(u1-u0)/2,Math.abs(v1-v0)/2]
export const SUELO=.128,ACERA=.122
export const suelosBar=[[...zona(-9.42,-6.75,-1.1,6.75),SUELO],[...zona(-13.9,-4.5,-9.42,3.5),ACERA],[...zona(-12.9,3.5,-9.42,7),ACERA],[...zona(-11.2,-7,-9.42,-4.5),ACERA],[...zona(-9.42,7,9.9,10.6),ACERA]]
const doble=([x,z,a,w,d])=>[x,z,a,2*w,2*d]
export const techosBar=[[...doble(zona(-10.4,-7.1,-1,7.1)),2.98],[...doble(zona(toldo.a,toldo.norte,-10.4,toldo.sur)),2.36],[...doble(zona(-9.6,7,9.9,10.5)),2.66]]
