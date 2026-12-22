import {suave as e,pulso} from './contactos.js'

// Lavarse las manos. Un solo reloj mueve el cuerpo, el grifo, el jabón, la
// espuma, la cámara y el sonido. En los lavabos se vuelca la jabonera de pared y
// al final se mira en el espejo; en las pilas se usa la pastilla y no hay espejo.
const {sin,cos,PI,max,min}=Math,tau=2*PI
const guiones={
 lavabo:{abre:.44,junta:.98,va:1.62,vuelca:1.86,cae:2.20,vuelve:2.44,frota:2.84,aclara:4.60,cierra:5.38,corta:5.76,sacude:5.94,seca:6.38,mira:7.00,fin:8.20},
 pila:{abre:.44,junta:.98,va:1.66,coge:1.96,vuelve:2.06,frota:2.40,deja:3.30,suelta:3.60,aclara:4.30,cierra:5.08,corta:5.46,sacude:5.64,seca:6.08,mira:9,fin:6.86}
}
// La pompa: aire, soplido y suelta. Mientras dura, el otro reloj espera.
export const pompa={aire:.34,sopla:.74,suelta:1.66,fin:2.56}
const compas=2.65

// `jab` es el lado del jabón visto por ella: 1 a su izquierda, -1 a su derecha.
export function nuevoLavado(o){
 const h=guiones[o.pila?'pila':'lavabo']
 const sonidos=[['llave',h.abre],['mana',h.abre+.13],['mojar',h.junta+.05],...(o.pila?[['pastilla',h.coge],['posa',h.suelta]]:[['vuelca',h.vuelca-.04],['perla',h.cae]]),
  ...[.04,.42,.80,1.18].map((s,i)=>['frota'+i,h.frota+s]),['aclara',h.aclara+.16],['llaveCierra',h.cierra+.14],['traga',h.corta+.02],['sacudir',h.sacude-.02],['secar',h.seca+.10],['secar',h.seca+.36],...(o.pila?[]:[['guapa',h.mira+.46]])]
 return medir({o,h,sonidos,pila:!!o.pila,jab:o.pila?-1:-(o.lado||1),t:0,p:0,otra:false,pompas:0,espuma:0,agua:0,oido:-1})
}
export const cabePompa=q=>q.p?q.p>pompa.suelta-.2:q.t>=q.h.frota&&q.t<q.h.aclara-.04
export function pedirPompa(q){
 if(!cabePompa(q))return false
 q.otra=!q.otra;return true
}
// Devuelve true cuando termina. `oir` recibe cada contacto una sola vez.
export function avanzarLavado(q,dt,oir=()=>{}){
 const {h}=q
 // Con espuma suficiente, la pompa pedida empieza sin esperar al aclarado.
 if(!q.p&&q.otra&&q.t>=h.frota+.96&&!(q.pila&&q.t<h.suelta+.34)){q.p=1e-5;q.otra=false}
 if(q.p){
  const antes=q.p;q.p+=dt
  for(const [id,s] of [['inspira',pompa.aire],['soplo',pompa.sopla],['suelta',pompa.suelta]])if(antes<s&&q.p>=s){oir(id);if(id==='suelta')q.pompas++}
  // Con las manos en el aro nadie ve que la friega se adelanta casi hasta el aclarado.
  if(q.p>=pompa.sopla)q.t=max(q.t,h.aclara-.24)
  if(q.p>=pompa.fin){q.p=q.otra?1e-5:0;q.otra=false}
 }else{
  const antes=q.t;q.t+=dt
  for(const [id,s] of q.sonidos)if(antes<s&&q.t>=s)oir(id)
 }
 medir(q)
 // Lo que se acumula: el agua del grifo y la espuma de las manos.
 q.agua+=((q.giro>.2?e((q.giro-.2)/.6):0)-q.agua)*min(1,dt*22)
 const espuma=q.t<h.frota?0:q.limpio>0?1-q.limpio:e((q.t-h.frota+.08)/1.28)
 q.espuma+=(espuma-q.espuma)*min(1,dt*(q.p?1.5:9))
 return q.t>=h.fin
}
// Pesos de cada parte del gesto, todos entre 0 y 1.
export function medir(q){
 const {t,h,p}=q
 q.der=e(t/.32)*(1-e((t-h.fin+.62)/.54))
 q.izq=e((t-.08)/.44)*(1-e((t-min(h.mira,h.fin-.60))/.46))
 q.giro=e((t-h.abre)/.36)*(1-e((t-h.cierra-.13)/.28))
 // Dónde está cada mano: un camino de estaciones que se van relevando.
 q.moja=e((t-h.junta+.22)/.34)
 q.jabon=pulso(t,h.va,h.va+.34,h.vuelve+.06,h.vuelve+.40)
 q.espera=e((t-h.va)/.36)
 q.vuelco=q.pila?0:e((t-h.vuelca)/.20)*(1-e((t-h.vuelve-.02)/.22))
 q.pastilla=q.pila?pulso(t,h.coge-.03,h.coge+.03,h.suelta-.02,h.suelta+.03):0
 q.devuelve=q.pila?pulso(t,h.deja,h.suelta-.04,h.suelta+.06,h.suelta+.32):0
 q.perla=q.pila?0:e((t-h.cae)/.13)*(1-e((t-h.frota-.10)/.34))
 q.sube=p?e(p/.40)*(1-e((p-pompa.suelta-.10)/.62)):0
 q.toma=p?pulso(p,pompa.aire,pompa.aire+.24,pompa.sopla-.04,pompa.sopla+.18):0
 q.sopla=p?pulso(p,pompa.sopla,pompa.sopla+.14,pompa.suelta-.08,pompa.suelta+.10):0
 q.infla=p?min(1,max(0,(p-pompa.sopla-.05)/(pompa.suelta-pompa.sopla-.05))):0
 q.sigue=p?pulso(p,pompa.suelta-.02,pompa.suelta+.20,pompa.fin-.22,pompa.fin):0
 q.frota=pulso(t,h.frota-.10,h.frota+.10,h.aclara-.06,h.aclara+.12)*(1-q.sube)*(1-.8*q.devuelve)
 q.fase=(t-h.frota)*compas*tau
 q.estilo=e(((t-h.frota)/(h.aclara-h.frota)-.34)/.10)+e(((t-h.frota)/(h.aclara-h.frota)-.70)/.10)
 q.bajo=e((t-h.aclara+.02)/.26)
 q.limpio=e((t-h.aclara-.16)/.62)
 q.cierra=e((t-h.cierra+.08)/.25)
 q.sacude=pulso(t,h.sacude-.14,h.sacude,h.seca-.12,h.seca+.06)
 q.latigo=sin((t-h.sacude)*31)
 q.seca=e((t-h.seca+.06)/.24)
 q.pasada=.5-.5*cos(min(1,max(0,(t-h.seca-.10)/.52))*2*tau)
 q.mira=pulso(t,h.mira-.10,h.mira+.24,h.fin-.40,h.fin-.04)
 q.peina=pulso(t,h.mira,h.mira+.32,h.fin-.52,h.fin-.10)
 q.mecha=e((t-h.mira-.30)/.38)
 q.guino=pulso(t,h.mira+.44,h.mira+.54,h.mira+.86,h.mira+1.0)
 // El cuerpo: inclinarse sobre la loza, estirarse al mando, ladearse al jabón.
 q.inclina=e(t/.44)*(1-.62*e((t-h.sacude+.10)/.30))*(1-e((t-h.seca)/.34))*(1-.78*q.sube)
 q.alcanza=pulso(t,.04,.36,h.junta-.18,h.junta+.10)+pulso(t,h.cierra-.10,h.cierra+.14,h.corta-.02,h.corta+.16)
 q.ladea=max(q.jabon,.55*q.devuelve)
 // La mirada: abajo a las manos, un vistazo al espejo a media friega y arriba al final.
 q.ojeada=q.pila?0:pulso(t,h.frota+.52,h.frota+.70,h.frota+1.04,h.frota+1.24)*(1-q.sube)
 q.vista=e((t-.02)/.26)*(1-e((t-h.sacude+.02)/.26))*(1-.9*q.ojeada)*(1-q.sube)
 q.nuca=e((t-.04)/.40)*(1-e((t-h.seca+.10)/.36))
 q.foco=e(t/.80)
 return q
}
const lerp=(a,b,k)=>a+(b-a)*k
const O={x:0,y:0,z:0,rx:0,ry:0,rz:0,fuera:1,alza:0,frente:0,forma:'agua'}
// Pasa a la estación siguiente; `arco` levanta la mano a medio camino.
function ve(k,x,y,z,rx=0,ry=0,rz=0,arco=0){
 if(k<=0)return
 O.x=lerp(O.x,x,k);O.y=lerp(O.y,y,k)+arco*4*k*(1-k);O.z=lerp(O.z,z,k)
 O.rx=lerp(O.rx,rx,k);O.ry=lerp(O.ry,ry,k);O.rz=lerp(O.rz,rz,k)
}
// La muñeca de cada mano en los ejes de Anahí. `c` trae el caño, el mando y el
// jabón medidos desde sus pies; s vale 1 para la izquierda y -1 para la derecha.
export function mano(q,s,c){
 const der=s<0,mia=s===q.jab,f=sin(q.fase),g=cos(q.fase)
 // Bajo el chorro, sin que el antebrazo roce el borde de la loza.
 const yB=max(min(c.cano.y-.062,c.borde+.070),c.borde+.020),yF=yB+.034,zF=c.cano.z-.150
 // 1. La derecha al mando; la izquierda espera el agua con la palma hacia arriba.
 if(der){const toca=e((q.t-.10)/.28);O.x=c.mando.x-.016;O.y=c.mando.y+.006+.030*(1-toca);O.z=c.mando.z-.092-.055*(1-toca);O.rx=.12;O.ry=.16;O.rz=.95*q.giro}
 else{O.x=c.cano.x+.030;O.y=yB;O.z=c.cano.z-.066;O.rx=-.05;O.ry=-.30;O.rz=.12*sin(q.t*5)}
 // 2. Las dos bajo el chorro, dándose la vuelta.
 const vira=sin((q.t-q.h.junta)*9.4)
 const bajo=(k,arco)=>ve(k,c.cano.x+s*(.031+.006*g),yB-.008*s*vira,c.cano.z-.064+.012*s*f,-.02,-s*.42,-s*(.35+.95*(.5+.5*s*vira)),arco)
 bajo(q.moja,der?.030:0)
 // 3. Al jabón va una sola; la otra se retira hacia el cuerpo y espera.
 const quieta=k=>ve(k,s*.040,yF-.012,zF+.004,-.04,-s*.62,mia?0:-s*PI*.96)
 if(mia){
  if(q.pila)ve(e((q.t-q.h.va)/.28),c.jabon.x-s*.010,c.jabon.y+.030,c.jabon.z-.070,.34,-s*-.10,0,.030)
  else{
   // Entre dos lavabos queda un hueco: se pasa por encima del borde y se baja.
   ve(e((q.t-q.h.va)/.26),c.jabon.x-s*.030,c.borde+.092,c.jabon.z-.180,-.05,s*.10,-s*PI*.45,.016)
   ve(e((q.t-q.h.va-.19)/.23),c.jabon.x-s*.008,c.jabon.y-.086,c.jabon.z-.128,-.10,s*.05,-s*PI*.98)
   ve(e((q.t-q.h.vuelve)/.20),c.jabon.x-s*.060,c.borde+.080,c.jabon.z-.190,-.04,-s*.10,-s*PI*.98)
  }
  quieta(e((q.t-q.h.vuelve-(q.pila?0:.15))/.27))
 }else quieta(q.espera)
 // 4. Frotar: palma con palma, una sobre el dorso de la otra y dedos cruzados.
 if(q.frota>0){
  const e1=1-min(1,q.estilo),e3=max(0,q.estilo-1),e2=1-e1-e3,A=.026
  // La mano que trae el jabón va encima.
  const encima=mia?1:-1,ang=lerp(lerp(.78,.52,e2),.34,e3),giro=lerp(mia?0:PI*.96,PI*.5,e3)+(mia?0:-PI*.96*e2)
  const corre=A*f*encima*lerp(1,1.25,e2)*(mia?1:lerp(1,.25,e2)),largo=.058
  const x=s*sin(ang)*largo-s*sin(ang)*corre+.006*g*(e1+e2),z=zF+.052-cos(ang)*largo+cos(ang)*corre
  const y=yF-.006+encima*lerp(lerp(.0135,.0165,e2),0,e3)+.004*sin(q.fase*2)+e3*encima*.012*f
  ve(q.frota,x+s*.012*e3,y,z,-.03-.06*e3,-s*ang,-s*giro)
 }
 // La pastilla vuelve al escurridor.
 if(q.pila&&mia)ve(q.devuelve,c.jabon.x+.010,c.jabon.y+.030,c.jabon.z-.070,.34,.10,0,.020)
 // Las dos manos cierran un aro delante de la boca.
 if(q.sube>0){const abre=q.p>pompa.suelta?e((q.p-pompa.suelta)/.16):0;ve(q.sube,c.aro.x+s*(.0905+.045*abre),c.aro.y-.010*abre,c.aro.z-.040,-.10,-s*(1.15-.5*abre),0,.012)}
 // 5. Aclarar y cerrar.
 bajo(q.bajo,.012)
 if(der)ve(q.cierra,c.mando.x-.016,c.mando.y+.006,c.mando.z-.092,.12,.16,.95*q.giro,.026)
 else ve(q.cierra,c.cano.x+.060,yB+.018,c.cano.z-.118,-.10,-.42,-.35)
 // 6. Sacudir, secarse en la ropa y apartarse un mechón.
 const golpe=q.latigo*q.sacude
 ve(e((q.t-q.h.sacude+.16)/.18),s*(.122+.012*golpe),.83+.028*golpe,.318+.020*golpe,.18+.72*golpe,-s*.12,0)
 ve(q.seca,s*(.118+.006*q.pasada),.625-.125*q.pasada,.118+.018*q.pasada,1.12+.12*q.pasada,-s*.16,-s*(.25+.4*e((q.t-q.h.seca-.34)/.1)),.02)
 if(der)ve(q.peina,c.sien.x-.030*q.mecha,c.sien.y+.012-.030*q.mecha,c.sien.z-.040*q.mecha,-1.25,.55,0,.02)
 O.forma=der&&(q.t<q.h.junta-.12||q.cierra>.4&&q.t<q.h.sacude-.10)?'pinza':q.sube>.45?'aro':
  mia&&!q.pila&&q.t>q.h.va+.18&&q.t<q.h.frota+.04?'cuenco':q.pila&&mia&&(q.jabon>.5||q.devuelve>.3)?'pinza':q.peina>.5&&der?'pinza':'agua'
 // Los codos van abiertos y altos, para no barrer el borde de la loza.
 const abajo=max(q.seca,e((q.t-q.h.sacude+.16)/.18))
 O.fuera=1;O.alza=lerp(lerp(.34,-.55,q.sube),-.50,abajo);O.frente=lerp(-.10,-.45,abajo)
 if(der&&q.peina>0){O.alza=lerp(O.alza,-.35,q.peina);O.frente=lerp(O.frente,.10,q.peina)}
 return O
}
