import {suave as e,pulso} from './contactos.js'
import {cadena as K} from './griferia.js'

// Tirar de la cadena. Anahí corta un trozo de papel, lo dobla en un barquito, lo
// bota en la taza, se cuelga de la cadena con las dos manos y, cuando el remolino
// se lo traga, lo despide con un saludo marinero. Un solo reloj mueve el cuerpo,
// el papel, la cadena, el agua, la cámara y el sonido.
const {sin,cos,PI,max,min,exp,sqrt}=Math,tau=2*PI
const lerp=(a,b,k)=>a+(b-a)*k
const rampa=(x,a,b)=>min(1,max(0,(x-a)/(b-a)))
export const h={va:.10,coge:.46,tira:.54,tira2:.80,corta:1.06,dobla:1.38,dobla2:1.62,dobla3:1.86,ta:2.08,baja:2.66,bota:3.12,flota:3.32,
 sube:3.42,agarra:3.80,cuelga:4.10,clonc:4.24,cae:4.40,suelta:4.66,mira:4.72,traga:6.80,firme:7.12,saluda:7.22,rompe:8.18,fin:8.85}
const TRAGA=h.traga-h.cae
const sonidos=[['papel0',h.tira],['papel1',h.tira2],['rasga',h.corta],['pliega0',h.dobla],['pliega1',h.dobla2],['pliega2',h.dobla3],['tachan',h.ta-.02],['plip',h.flota],
 ['cadena',h.agarra-.02],['clonc',h.clonc-.05],['descarga',h.cae-.16],['pies',h.suelta-.16],['glup',h.traga-.05],['firmes',h.firme+.02],['pito',h.saluda+.10],['risa',h.rompe+.04]]

export const nuevoBarquito=o=>medir({o,h,t:0,barcos:0,otro:false})
export const cabeBarco=q=>q.t>=h.suelta&&q.t<h.rompe+.10
export function pedirBarco(q){
 if(!cabeBarco(q))return false
 q.otro=!q.otro;return true
}
// Devuelve true cuando termina. `oir` recibe cada contacto una sola vez.
export function avanzarBarquito(q,dt,oir=()=>{}){
 const antes=q.t;q.t+=dt
 for(const [id,s] of sonidos)if(antes<s&&q.t>=s)oir(id)
 if(antes<h.cae&&q.t>=h.cae)q.barcos++
 // Otro barco: aún se ríe cuando la mano ya va al rollo. El ciclo que acaba sigue
 // corriendo por debajo hasta que el nuevo se queda con el cuerpo.
 if(q.antes){q.antes.t+=dt;medir(q.antes)}
 if(q.otro&&q.t>=h.rompe+.10){q.antes=medir({o:q.o,h,t:q.t,barcos:0});q.otro=false;q.t=0;q.vuelta=1}
 medir(q)
 if(q.antes){
  const k=q.cede=e(q.t/.50)
  if(k>=1)q.antes=null;else for(const n of CUERPO)q[n]=lerp(q.antes[n],q[n],k)
 }
 return q.t>=h.fin
}
// Lo que se mezcla al encadenar dos barcos. El papel es siempre el del ciclo nuevo.
const CUERPO=['der','izq','alcanza','dobla','ta','baja','suelta','echa','sube','dos','cuelga','salta','asoma','susto','firme','saluda','rie']

// ---- El agua, en segundos desde que cae. Lo usan el remolino y la mirada.
export const REPOSO=.262
export const nivel=s=>s<=0?REPOSO:REPOSO+.020*e(s/.55)-.042*e((s-1.15)/1.15)-.010*e((s-TRAGA+.02)/.12)+.032*e((s-TRAGA-.50)/2.5)
export const vortice=s=>s<=0?0:.012*e((s-.25)/.6)+.046*e((s-1.0)/1.1)-.058*e((s-TRAGA)/.22)
export const cortina=s=>s<=0?0:e(s/.16)*max(0,1-.93*e((s-TRAGA+.12)/.55)-.07*e((s-4.2)/.9))
export const giro=s=>{if(s<=0)return 0;const u=s-.22*(1-exp(-s/.22)),f=min(u,TRAGA);return 3.4*f+1.75*f*f+.62*f*f*f+(u>f?24*(1-exp(-(u-f)*1.6)):0)}
// Dónde va el barco: centro de la taza, a lo ancho y a lo hondo, con su rumbo.
const nave={x:0,z:0,rumbo:0,proa:0,baja:0,escora:0,r:0,ang:0}
export function travesia(q){
 const s=q.t-h.cae,f=q.f??max(0,q.t-h.flota),a=.6+giro(s)
 // Flota a la deriva, el agua del borde lo arrastra y el centro se lo lleva.
 const r=.010+.030*e((s-.05)/.55)-.036*e((s-1.35)/.85),ba=exp(-f*2.6)
 nave.r=r;nave.ang=a
 nave.x=r*cos(a);nave.z=r*1.18*sin(a)
 nave.rumbo=-a-PI/2+.35*(1-e(s/.5))+.16*sin(f*5.2)*(1-e(s/.4))
 nave.proa=.24*ba*sin(f*13)+.05*sin(f*4.1)+1.30*e((s-TRAGA+.52)/.44)
 nave.escora=.16*sin(f*6.3+1)*(1-.5*e(s/.6))+.30*e((s-.5)/.9)*(1-e((s-TRAGA+.5)/.3))
 nave.baja=.004*ba*sin(f*15)+.115*rampa(s,TRAGA-.30,TRAGA+.04)**1.6
 return nave
}
// ---- La cadena: cuelga del brazo de la cisterna, la mano se la acerca, el peso de
// Anahí baja el brazo y al soltarla se queda bailando. Todo en los ejes del inodoro.
const X0=K.pivote.x+K.brazo.x,Y0=K.pivote.y+K.brazo.y,Z0=K.pivote.z+K.brazo.z
const tirador={x:X0,y:Y0-K.largo,z:Z0,brazo:0,punta:{x:X0,y:Y0,z:Z0}}
export function cadena(q){
 const {t}=q,cerca=e((t-h.agarra)/.24)*(1-e((t-h.suelta)/.06)),u=max(0,t-h.suelta),libre=u>0?exp(-1.5*u)*cos(u*6.4)*e(u/.05):0
 const baja=e((t-h.cuelga)/.15)*(1-e((t-h.suelta+.10)/.16))
 // El brazo gira sobre su eje; con el golpe del tope rebota un poco.
 const tope=max(0,t-h.clonc),salto=t>h.clonc&&t<h.suelta?.05*exp(-tope*13)*cos(tope*58):0
 const g=.50*(baja+salto)-(u>0?.10*exp(-u*7)*sin(u*31):0),b=K.brazo
 tirador.brazo=g
 const P=tirador.punta;P.x=X0;P.y=K.pivote.y+b.y*cos(g)-b.z*sin(g);P.z=K.pivote.z+b.z*cos(g)+b.y*sin(g)
 const dx=-.062*cerca+.055*libre*cos(1.2),dz=.128*cerca+.075*libre
 tirador.x=P.x+dx;tirador.z=P.z+dz-(P.z-Z0)*cerca;tirador.y=P.y-sqrt(max(.01,K.largo**2-dx*dx-(tirador.z-P.z)**2))
 return tirador
}

// Pesos de cada parte del gesto, todos entre 0 y 1.
export function medir(q){
 const {t}=q
 q.der=(q.vuelta?1:e(t/.32))*(1-e((t-h.fin+.44)/.42))
 q.izq=(q.vuelta&&t<h.corta-.2?1-e((t-h.va)/.3):e((t-h.corta+.14)/.34))*(1-e((t-h.fin+.50)/.44))
 // Dos tirones: el rollo gira a golpes y la tira se alarga con la mano.
 q.tiron=.46*e((t-h.tira)/.17)+.54*e((t-h.tira2)/.18)
 q.alcanza=(q.vuelta?1:e((t-.04)/.36))*(1-e((t-h.corta-.02)/.32))
 q.roto=e((t-h.corta)/.09)
 // Los pliegues: hoja, mitad, gorro de papel y barco.
 q.pliegue=e((t-h.dobla)/.09)+e((t-h.dobla2)/.09)+e((t-h.dobla3)/.12)
 q.golpe=[h.dobla,h.dobla2,h.dobla3].reduce((v,s)=>v+pulso(t,s-.10,s,s+.02,s+.12),0)
 q.dobla=pulso(t,h.corta+.10,h.dobla-.08,h.dobla3+.10,h.ta+.02)
 q.ta=pulso(t,h.ta-.06,h.ta+.14,h.baja-.02,h.baja+.26)
 q.baja=e((t-h.baja)/.40)
 q.suelta=e((t-h.bota)/.09)
 q.echa=e((t-h.baja)/.42)*(1-e((t-h.sube+.02)/.30))
 // A la cadena: estirarse, colgarse con los pies en el aire y volver al suelo.
 q.sube=pulso(t,h.sube,h.agarra-.03,h.suelta-.04,h.suelta+.24)
 q.dos=e((t-h.agarra-.02)/.24)
 q.cuelga=pulso(t,h.cuelga-.03,h.clonc,h.suelta-.22,h.suelta-.04)
 q.salta=pulso(t,h.cuelga-.12,h.clonc-.02,h.clonc+.10,h.suelta-.14)
 q.asoma=pulso(t,h.mira-.06,h.mira+.36,h.traga-.02,h.traga+.16)
 q.susto=pulso(t,h.traga-.03,h.traga+.11,h.traga+.18,h.firme+.05)
 q.firme=pulso(t,h.firme-.14,h.firme+.06,h.rompe-.02,h.rompe+.28)
 q.saluda=pulso(t,h.saluda-.10,h.saluda+.10,h.rompe-.04,h.rompe+.24)
 q.rie=pulso(t,h.rompe-.04,h.rompe+.18,h.fin-.26,h.fin-.02)
 const n=travesia(q)
 q.ondeaX=cos(n.ang)*(n.r/.040);q.ondeaZ=sin(n.ang)*(n.r/.040)
 q.foco=t<h.fin-.02?1:0
 return q
}

// La muñeca de cada mano en los ejes de Anahí. Se da la punta de los dedos y hacia
// dónde señalan; `c` trae rollo, tira, tirador y taza medidos desde sus pies.
const O={x:0,y:0,z:0,rx:0,ry:0,rz:0,fuera:1,alza:0,frente:0,forma:'pinza'}
function ve(k,x,y,z,largo,rx=0,ry=0,rz=0,arco=0){
 if(k<=0)return
 const X=x-largo*cos(rx)*sin(ry),Y=y+largo*sin(rx),Z=z-largo*cos(rx)*cos(ry)
 O.x=lerp(O.x,X,k);O.y=lerp(O.y,Y,k)+arco*4*k*(1-k);O.z=lerp(O.z,Z,k)
 O.rx=lerp(O.rx,rx,k);O.ry=lerp(O.ry,ry,k);O.rz=lerp(O.rz,rz,k)
}
const P={}
export function mano(q,s,c){
 if(!q.antes)return muneca(q,s,c)
 Object.assign(P,muneca(q.antes,s,c));muneca(q,s,c)
 for(const n of ['x','y','z','rx','ry','rz','fuera','alza','frente'])O[n]=lerp(P[n],O[n],q.cede)
 if(q.cede<.4)O.forma=P.forma
 return O
}
function muneca(q,s,c){
 const der=s<0,{t}=q,vaiven=sin((t-h.dobla)*26)*q.dobla
 O.fuera=.75;O.alza=-.62;O.frente=-.30
 if(der){
  // 1. Pellizca el papel, da dos tirones y lo corta con un giro de muñeca.
  O.x=O.y=O.z=O.rx=O.ry=O.rz=0
  const lejos=1-e((t-.10)/.32),rebote=pulso(t,h.tira+.16,h.tira+.24,h.tira2-.04,h.tira2+.06)
  ve(1,c.tira.x+.012+.105*q.tiron+.10*lejos,c.tira.y+.016-.085*q.tiron+.012*rebote,c.tira.z+.040*q.tiron-.03*lejos,.088,.30+.25*q.tiron,-.86+.30*q.tiron,0)
  ve(e((t-h.corta+.02)/.11),c.tira.x+.185,c.tira.y+.055,c.tira.z+.010,.088,-.10,-.42,-.75,.012)
 }else{O.x=.17;O.y=.60;O.z=.10;O.rx=.9;O.ry=-.2;O.rz=0}
 // 2. Las dos delante del pecho: tres pliegues rápidos.
 ve(der?e((t-h.corta-.10)/.24):1,c.pecho.x+s*(.014+.030*q.golpe),c.pecho.y+s*.010*vaiven+.012*q.golpe,c.pecho.z+.006*vaiven,.086,-.12+.22*vaiven*s,-s*(.98-.30*q.golpe),s*.35*vaiven,.018)
 // 3. ¡Tachán! El barco sobre los dedos y la otra mano que lo presenta.
 if(der)ve(q.ta,c.boca.x+.030,c.boca.y-.085,c.boca.z+.090,.086,-.45,.50,.10)
 else ve(q.ta,c.boca.x+.150,c.boca.y-.115,c.boca.z+.055,.094,-.52,.25,PI*.86)
 // 4. Lo baja hasta la taza y lo suelta; la izquierda, en la rodilla.
 const rodilla=k=>ve(k,s*.112,c.rodilla-.030,.168,.066,.92,-s*.10,0,.016)
 if(der)ve(q.baja,c.agua.x+.004,c.agua.y+.205+.030*q.suelta,c.agua.z-.012-.020*q.suelta,.090,1.12,.10,.0)
 else rodilla(e((t-h.baja)/.36))
 // 5. A la cadena: sube la derecha, se acerca el tirador y se suma la izquierda.
 const m=c.mango,sube=der?e((t-h.sube-.02)/.34):e((t-h.agarra-.04)/.22)
 // El hueco del puño queda a un lado de la muñeca: a la izquierda en la derecha.
 const yaw=der?-.10:.16,hueco=-s*.058,fx=hueco*cos(yaw)+.048*sin(yaw),fz=.048*cos(yaw)-hueco*sin(yaw)
 const llega=der?1-e((t-h.sube-.22)/.14):1-e((t-h.agarra-.16)/.10)
 ve(sube,m.x-fx,m.y+(der?.026:-.016)+.030*llega,m.z-fz-.030*llega,0,-.06,yaw,0,.030)
 // Al soltarla abre las manos, y a las rodillas a mirar.
 rodilla(e((t-h.suelta+.02-(der?.05:0))/.30))
 // 6. El susto las echa atrás y se cuadra: la derecha a la sien.
 ve(q.susto,s*.20,c.pecho.y+.02,c.pecho.z-.06,.09,-.75,s*.35,0)
 if(t>h.traga+.1){
  if(der){const p=c.cabeza(-.205,.052,.232);ve(q.saluda,p.x,p.y,p.z,.098,-.62,.94,.55,.02)}
  ve((der?1-q.saluda:1)*e((t-h.firme+.12)/.20),s*.158,.455,.020,.098,1.42,s*.02,0)
  if(der&&q.saluda>.2){O.fuera=1.25;O.alza=.10;O.frente=-.10}
 }
 // Pinza con el papel, puño en la cadena, dedos doblados en la rodilla y palma al saludar.
 const enCadena=t>(der?h.agarra-.05:h.agarra+.18)&&t<h.suelta+.01
 O.forma=t>h.traga+.02?'agua':enCadena?'poste':t>h.suelta?'borde':der?t>h.bota+.02?'agua':'pinza':t>h.sube?'agua':t>h.baja+.18?'borde':t>h.ta-.05?'cuenco':'pinza'
 return O
}
// Los pies: de puntillas para llegar, encogidos mientras cuelga, un brinco con el
// «glup» y los talones juntos al cuadrarse.
const huella={x:0,z:0,alza:0,giro:0}
export function pie(q,s){
 const bota=max(0,sin(rampa(q.t,h.traga+.01,h.traga+.24)*PI)),pat=q.salta*sin((q.t-h.cuelga)*23+(s>0?PI:0))
 huella.x=-s*.034*q.firme;huella.z=-.050*q.salta+.040*pat
 huella.giro=.46*q.sube*(1-q.salta)+.10*(s<0?q.alcanza:0)+.30*q.salta
 huella.alza=.040*bota+(s>0?.112:.092)*q.salta
 return huella
}
