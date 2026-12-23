// Las posturas de quien se tira al agua: el vuelo, debajo del agua, salir a pulso por el bordillo y bajar por el
// tobogán. Mismo trato que en posturas.js. La raíz está donde irían los pies de pie; el cuerpo gira por la cadera.
const {sin,cos,abs,min,max,PI}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),mez=(a,b,t)=>a+(b-a)*t,tr=(u,a,b)=>sv((u-a)/(b-a))
export const CHAPUZONES={
 // En el aire. `u` va de 0 (despegar) a 1 (tocar el agua); `que`: bomba, nariz, estrella, corre o cabeza. `giro`, la voltereta.
 salto(J,o){
  const {c,m}=J,h=m.cadera,u=o.u||0,q=o.que||'bomba',t=J.t,sale=1-tr(u,0,.22);let k=tr(u,.06,.42)
  J.sueltaManos();J.body.scale.y=1
  if(q==='bomba'){
   // La voltereta gira por el centro del cuerpo, no por la cadera.
   const v=mez(.10*sale,-.34,k)+(o.giro||0),b=.26*k;J.cadera(0,h+.05*sale+b*(1-cos(v)),-b*sin(v),v,0,0);J.pecho(mez(-.16,.66,k));J.nuca(mez(-.22,.34,k),0,0)
   for(const s of [-1,1])J.zanca(s,mez(s>0?-1.05:.25,-2.20,k),.06,mez(.04,.13,k),mez(s>0?1.0:.5,2.30,k),mez(.6,.25,k))
   // De los brazos arriba a abrazarse las espinillas.
   for(const s of [-1,1])c.libre(s,1,[mez(.34,-.06,k),mez(.88,-.60,k),mez(.18,.74,k)],[mez(.05,-.80,k),mez(.98,-.35,k),mez(.1,.45,k)],[mez(-.2,-.2,k),mez(0,.2,k),mez(1,-1,k)],[1,mez(.1,-.35,k),-.35],{agarre:.45*k,abre:.5*(1-k)})
   c.cierra+=.9*tr(u,.55,.8);c.hincha+=1.2*k;c.risa=max(c.risa||0,(1-k)*.9);c.contenta+=1;c.ceja+=.9*(1-k)
  }else if(q==='nariz'){
   J.cadera(0,h,0,-.06+.10*sin(t*9)*sale,0,0);J.pecho(-.05);J.nuca(.08)
   for(const s of [-1,1])J.zanca(s,mez(s>0?-.7:.1,-.06,k),0,mez(.05,-.02,k),mez(s>0?1.1:.3,.08,k),mez(.3,.95,k))
   c.cabeza(-1,1,[.012,-.075,.292],[-.30,.70,-.55],[-.5,.1,-.8],[1,-.8,.2],{agarre:.65,indice:.3})
   c.libre(1,1,[.20,.96,.02],[.05,1,0],[-.6,0,.8],[1,.1,-.3],{agarre:.02,abre:.5})
   c.cierra+=1;c.aprieta+=.8;c.hincha+=1.5;c.ceja+=.3
  }else if(q==='estrella'){
   // Todo abierto… y según caiga, de pie o en plancha (`plancha` 0..1).
   const p=tr(u,.25,1)*(o.plancha||0);J.cadera(0,h+.05*sale,0,-.12+1.52*p,0,0);J.pecho(-.22);J.nuca(-.28-.25*p)
   for(const s of [-1,1]){J.zanca(s,mez(.1,-.05,k),0,mez(.10,.72,k),.12,mez(.3,.6,k));c.libre(s,1,[mez(.35,.80,k),mez(.8,.56+.06*sin(t*21+s),k),.06],[.72,.66,.12],[0,-.1,1],[.5,-.4,-1],{agarre:0,abre:1})}
   c.risa=max(c.risa||0,1-p);c.contenta+=1-2*p;c.ceja+=1+.6*p;c.hx-=.1*p
  }else if(q==='corre'){
   // Corriendo en el aire, que siempre parece que va a dar tiempo.
   const a=t*17;J.cadera(0,h,0,.12,0,.05*sin(a));J.pecho(.14,.22*sin(a));J.nuca(-.10,-.2*sin(a))
   for(const s of [-1,1]){const v=sin(a+(s>0?PI:0));J.zanca(s,-.55-.85*v,0,.05,.95+.55*v,.3);c.libre(s,1,[.55,.25+.5*sin(a+(s>0?0:PI)),.35-.55*v],[.2,.75,.55],[-.5,0,.6],[1,-.4,-.7],{agarre:.02,abre:.8})}
   c.risa=max(c.risa||0,.8);c.ceja+=1.3*tr(u,.4,.8);c.contenta+=1
  }else{
   // De cabeza: el cuerpo sigue la curva y entran primero las manos.
   const v=mez(-.15,2.35,tr(u,.05,1));J.cadera(0,h,0,v,0,0);J.pecho(.10+.18*sin(PI*u));J.nuca(.12)
   for(const s of [-1,1]){J.zanca(s,-.55*sin(PI*lim(u*1.25)),0,-.03,.12*sin(PI*u),1.0);c.libre(s,1,[-.14,.97,.10],[-.10,.99,.05],[-.6,0,.8],[1,.1,-.2],{agarre:.02})}
   c.cierra+=tr(u,.7,.95);c.aprieta+=.5;c.hincha+=.7*tr(u,.5,.9)
  }
 },
 // Debajo del agua: se abre, da una brazada hacia abajo y sube pataleando. `u` 0..1; `desde`, cómo entró.
 bajo(J,o){
  const {c,m}=J,u=o.u||0,b=o.desde==='bomba'?1-tr(u,.10,.38):0,p=o.desde==='estrella'||o.desde==='cabeza'?1-tr(u,.05,.55):0,t=J.t,br=tr(u,.30,.72)
  J.cadera(0,m.cadera,0,.22*b+(o.desde==='cabeza'?1.5:1.35)*p-.06*(1-b-p),0,.05*sin(t*5));J.pecho(.75*b-.06*(1-b),.08*sin(t*7));J.nuca(.38*b-.34*tr(u,.35,.8))
  for(const s of [-1,1]){const v=sin(t*13+(s>0?PI:0))*tr(u,.3,.5);J.zanca(s,mez(-.10-.42*v,-2.1,b),0,mez(.07,.13,b),mez(.35+.35*v,2.2,b),mez(.9,.25,b))}
  J.sueltaManos()
  for(const s of [-1,1])c.libre(s,1,[mez(mez(.42,.78,br*(1-br)*2),-.06,b),mez(mez(.86,-.62,br),-.60,b),mez(.16,.74,b)],[mez(.2,-.8,b),mez(.9-1.6*br,-.35,b),mez(.25,.45,b)],[-.2,-.7*br,.6],[1,-.1,-.45],{agarre:.10+.3*b,abre:.3*(1-b)})
  c.cierra+=1-tr(u,.70,.95);c.hincha+=1.6;c.aprieta+=.4;c.ceja+=.4
 },
 // Fuera a pulso: las manos en la piedra, arriba, la rodilla y en pie. La raíz es donde acaba de pie, de espaldas al agua;
 // `borde`, cuánto queda el filo por detrás, y `alto`, lo que sube la piedra.
 trepa(J,o){
  const {c,m,tall:T,tobillo:to}=J,u=o.u||0,B=(o.borde??.40)/T,A=(o.alto??.086)/T,W=(o.agua??.025)/T,h=m.cadera
  const coge=sv(u/.14),baja=tr(u,.10,.24)*(1-tr(u,.24,.34)),alza=tr(u,.26,.52),rod=tr(u,.48,.66),pie=tr(u,.70,.97)
  const y=mez(mez(W-.30-.07*baja,A+.10,alza),mez(A+.26,h,pie),rod),z=mez(mez(-B-.17,-B-.02,alza),mez(-B+.17,0,pie),rod),in_=mez(mez(.05,.86,alza),mez(.98,.03,pie),rod)
  J.cadera(0,y,z,in_*.72,0,.05*sin(PI*rod)*(1-pie));J.pecho(.30*in_-.10*coge*(1-alza),.10*rod*(1-pie));J.nuca(-.42*in_-.30*coge*(1-alza)-.05)
  // Primero la derecha arriba, luego la izquierda.
  const pata=sin(J.t*12)
  J.pie(-1,.10,mez(mez(W-.72,A-.34,alza),mez(A+to,to,tr(u,.86,.99)),rod)+.10*sin(PI*rod)*(1-pie),mez(mez(-B-.26+.08*pata*(1-alza),-B-.10,alza),mez(-B+.17,-.01,tr(u,.86,.99)),rod),[.35,.6,1],mez(.9*(1-rod),0,pie),.10)
  const iz=tr(u,.66,.88);J.pie(1,.095,mez(mez(W-.72,A-.40,alza),to,iz)+.20*sin(PI*iz),mez(mez(-B-.26-.08*pata*(1-alza),-B-.34,alza),.02,iz),[.25,.5,1],mez(.95,0,iz)-.4*sin(PI*iz),.10)
  J.sueltaManos();const suelta=1-tr(u,.68,.86)
  for(const s of [-1,1])J.mano(s,suelta*coge,.185,A+.030,mez(-B+.045,-B+.10,rod),[.10,-.05,1],[0,-1,0],[.8,mez(-.1,.5,alza),-.9],{agarre:.16,estira:.10})
  c.aprieta+=.9*sin(PI*lim((u-.2)/.5));c.cierra+=.35*sin(PI*lim((u-.2)/.5));c.contenta+=.6*pie;c.ceja+=.5*coge*(1-alza)
 },
 // Sentado cuesta abajo. `inclina` es lo que cae el tobogán; `brazos` 0 agarrado, 1 arriba.
 baja(J,o){
  const {c,kL}=J,b=o.brazos||0,v=.03*sin(J.t*17),e=o.empuja||0
  J.cadera(0,.108,0,-.34-.12*b+.25*e,0,0);J.pecho(.18+.20*e+v*.5,.05*J.ruido(1),.10*(o.ladeo||0));J.nuca(.12-.12*b,0,-.12*(o.ladeo||0))
  for(const s of [-1,1])J.pie(s,.085,.066+.03*max(0,v*s),(.500-.05*e)*kL,[.25,1,0],-1.10+.12*sin(J.t*6+s),.18)
  J.sueltaManos()
  for(const s of [-1,1]){J.mano(s,1-b,.265,.060+.03*e,mez(-.09,-.16,e),[.10,-.35,.75],[-.2,-1,0],[.7,.1,-1],{agarre:.35});if(b>.01)c.libre(s,b,[.40+.05*sin(J.t*13+s),.84,.06],[.18,.97,.05],[-.2,0,1],[1,.1,-.3],{agarre:.02,abre:.8})}
  c.contenta+=1;c.risa=max(c.risa||0,(.35+.65*b)*(.7+.3*abs(sin(J.t*5))));c.ceja+=.3+.9*b
 },
 // Boca abajo en el agua, patalea: de las manos de alguien o remando como un perrito (`rema`). `cara` la mete en el agua
 // y `alza` lo pone de pie en el aire, con las piernas colgando.
 aprende(J,o){
  const {c,m}=J,a=o.alza||0,p=(o.pat||0)*(1-a),b=(o.cara||0)*(1-a),r=(o.rema||0)*(1-a),t=J.t,v=sin(t*7.4)
  J.cadera(0,m.cadera,0,mez(1.24-.16*r+.06*b,.03,a),.07*v*r,.07*v*r);J.pecho(mez(-.16+.10*b,-.08,a),0,.07*v*r);J.nuca(mez(-.74+.90*b,-.12,a),0,0,.35*(1-b),.7)
  for(const s of [-1,1]){const w=sin(t*(13.5+2*r)+(s>0?PI:0));J.zanca(s,mez(.06-.36*w*p,-.32+.14*sin(t*3.1+s),a),0,mez(.05,.12,a),mez(.16+.36*max(0,w)*p,.62+.1*sin(t*2.7-s),a),mez(.85,.45,a))}
  J.sueltaManos()
  if(r>.01)for(const s of [-1,1]){const w=t*7.4+(s>0?PI:0);c.libre(s,r,[.26+.10*max(0,sin(w)),.62+.26*cos(w),.46+.20*sin(w)],[-.1,.85,.35],[-.1,-.45,.85],[1,-.3,-.3],{agarre:.14})}
  if(a>.01)for(const s of [-1,1])c.libre(s,a,[.50,.72+.05*sin(t*9+s),.12],[.28,.95,.05],[-.2,0,1],[1,.1,-.3],{agarre:.02,abre:.8})
 }
}
