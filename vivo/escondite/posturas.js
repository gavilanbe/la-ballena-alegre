// Posturas de escondido, para los vecinos: ver vivo/gente/posturas.js (de ahí viene `J`).
import {sin,cos,PI,abs,min,max,mez,sv} from './comun.js'
// Tumbada boca abajo y pegada al suelo. `tapa` 0–1: las manos en los ojos («si no te veo, no me ves»); `cuca`: levanta la cara; `alza`, el respingo; `duele`, el coscorrón.
export function panza(J,o){
 const {c,grueso:g}=J,r=J.resp,tapa=o.tapa||0,cuca=o.cuca||0,rie=o.rie||0,b=rie*abs(sin(J.t*19)),alza=o.alza||0,duele=o.duele||0
 J.lado=-1;J.cadera(0,.098*(.5+.5*g),0,PI/2-.02,PI,0);J.pecho(-.10-.16*tapa-.24*cuca-.010*r-.03*b-.30*alza,.02*J.ruido(2),0);J.nuca(-.42-.18*tapa-.44*cuca+.22*alza+.30*duele*(1-alza),.08*J.ruido(3,.5)*(1-tapa)+(o.gira||0),.05*J.ruido(4,.4)*(1-tapa)+.25*(o.gira||0),0,1)
 for(const s of [-1,1])J.zanca(s,-.04,.16,.09,.06+.10*(s>0?1:0)*(1+J.ruido(7,.4)),1.05,0,0)
 // Con tanta cabeza el brazo no da: se le deja estirar para que las palmas lleguen a los ojos.
 J.sueltaManos()
 for(const s of [-1,1])if(tapa>.02)c.cabeza(s,tapa,[.100,.040,.300],[-.32,.94,.02],[0,0,-1],[1,-.6,.3],{agarre:.12,abre:.12,estira:1.4});else J.mano(s,1,.115,.045,-.700,[-.55,-.05,-.83],[-.1,-1,0],[1,-.6,.3],{agarre:.12})
 c.contenta+=(.5+.4*b)*(1-duele);c.ceja+=.7*cuca*(1-duele)-.5*duele;c.risa+=.8*b;c.cierra+=tapa>.6?.9:.95*duele;c.aprieta+=.2*tapa+.8*duele
}
// En cuclillas encima del váter, un pie a cada lado del asiento y agarrada a las rodillas. `alto`: a cuánto queda; `patas` sube o baja los pies.
export function encaramada(J,o){
 const {c,kL}=J,H=o.alto??.43,tall=J.tall,h=H/tall,P=[-1,1].map(s=>typeof o.pies==='function'?o.pies(s):o.patas??1),patas=min(P[0],P[1]),r=J.resp,rie=(o.rie||0)*abs(sin(J.t*18))
 // Con las piernas tan cortas, para que un pie toque el suelo hay que sentarse casi del todo.
 J.cadera(0,h+mez(.015,.145,patas)+.004*r,-.045,.10,0,0);J.pecho(.34+.03*r+.05*rie,.03*J.ruido(1),0);J.nuca(-.26-.12*J.ruido(2,.4),.22*J.ruido(3,.5),.06*J.ruido(4),.45,1)
 for(const s of [-1,1]){const u=P[s<0?0:1];J.pie(s,mez(.105,.150,u),mez(J.tobillo,h+J.tobillo,u),mez(.250,.075,u),[.75,1,.8],0,mez(.16,.34,u),0,0)}
 J.sueltaManos();const t=o.tapa??1
 for(const s of [-1,1])if(s<0&&t>.02)c.cabeza(s,t,[.012,-.150,.292],[-.86,.42,-.10],[.05,.10,-1],[.6,-1,.3],{agarre:.16,estira:.35});else J.mano(s,1,.045,h+.215,.235,[-.92,.05,.35],[0,-.4,-.9],[.9,-.6,.2],{agarre:.45})
 c.contenta+=.55+.4*rie;c.ceja+=.45;c.hincha+=.5*t;c.risa+=.5*rie
}
// Colgada por las corvas, como un murciélago: la barra a la altura `barra` y la cabeza abajo. `mece`: cuánto se balancea.
export function murcielago(J,o){
 const {c,kL}=J,t=J.t,B=(o.barra??1.7)/J.tall,m=(o.mece??.06)*sin(o.fase??t*2.1+J.semilla),larga=.264*kL,rie=(o.rie||0)*abs(sin(t*18))
 // La corva en la barra; el muslo baja desde ahí y el tronco sigue hacia el suelo.
 J.cadera(0,B-larga*cos(m)-.03,larga*sin(m)-.02,PI+m*.7,0,0);J.pecho(-.06+.10*m,.05*J.ruido(1),0);J.nuca(-.12+.20*m,.18*J.ruido(2,.5),.05*J.ruido(3),0)
 for(const s of [-1,1])J.zanca(s,.12-m*.7,.02,.05,1.78+.06*J.ruido(5+s),.50,0,0)
 J.sueltaManos();const q=o.tapa||0
 for(const s of [-1,1])if(q>.02)c.cabeza(s,q,[.012+.02*(s>0?1:0),-.150,.290+.03*(s>0?1:0)],[-.86,.42*(s>0?-1:1),-.10],[.05,.10,-1],[.6,-1,.3],{agarre:.10,estira:1.2});else J.mano(s,1,.17+.02*sin(t*1.9+s),B-larga*2-.62+.02*sin(t*2.3+s),larga*sin(m)+.05,[.1,-1,.1],[-1,0,0],[1,.4,-.4],{agarre:.10})
 c.contenta+=.6+.4*rie;c.ceja+=.7;c.risa+=.7*rie;c.hincha+=.5*q
}
// Echada dentro del canal del tobogán, con los pies hacia la boca. `cae`: la inclinación del canal; `asoma`: saca un pie.
export function encanalada(J,o){
 const {c,kL,grueso:g}=J,k=o.cae??.62,r=J.resp,rie=(o.rie||0)*abs(sin(J.t*18)),e=o.encoge??1
 J.cadera(0,.105*(.5+.5*g),0,-(PI/2-k),0,0);J.pecho(.16+.012*r+.10*rie,.03*J.ruido(1),0);J.nuca(.34+.06*J.ruido(2,.4),.20*J.ruido(3,.5),0,.3,.9)
 // Las piernas siguen la chapa: encogida pisa plano; estirada, solo apoya el talón.
 const ck=cos(k),sk=sin(k);for(const s of [-1,1]){const u=s>0?e:max(0,e-.75*(o.pie??0)),l=mez(.515,.265,u)*kL,h=mez(.060,J.tobillo+.006,u);J.pie(s,.085,h*ck-l*sk,l*ck+h*sk,[.12,ck,sk],mez(-1.02,0,u)+k,.14)}
 J.sueltaManos();const v=o.vuela||0,w=(o.tapa??1)*(1-v);if(v>.02){for(const s of [-1,1])J.mano(s,v,.36+.03*sin(J.t*21+s),.72,-.30+.05*sin(J.t*17+s),[.4,.9,.1],[0,0,1],[1,-.4,-.4],{agarre:.02,abre:.7});c.pasma=max(c.pasma||0,v)}
 for(const s of [-1,1])if(w>.02)c.cabeza(s,w,[.012+.026*(s>0?1:0),-.150+.012*s,.290+.03*(s>0?1:0)],[-.86,.42*-s,-.10],[.05,.10,-1],[.7,-1,.3],{agarre:.10,estira:1.2})
 c.contenta+=.55+.4*rie;c.ceja+=.4;c.hincha+=.5;c.risa+=.5*rie
}
// Tumbada boca arriba en lo alto de la torre, con las piernas colgando por el borde. `cosq` 0–1: cuántas cosquillas le están haciendo en un pie.
export function colgandero(J,o){
 const {c,kL,grueso:g}=J,t=J.t,q=o.cosq||0,r=J.resp,rie=(o.rie||0)*abs(sin(t*19)),b=q*sin(t*23)
 J.cadera(.03*b,.128*(.5+.5*g),0,-PI/2+.05,.10*b,.05*b);J.pecho(.16+.012*r+.16*rie+.10*q,.05*J.ruido(1)+.14*b,0);J.nuca(.30+.10*rie-.20*q,.20*J.ruido(3,.4)+.22*b,.06*J.ruido(4),.2,1)
 // Los pies se mecen solos, cada uno a su aire; con las cosquillas, uno cocea y el otro se encoge.
 for(const s of [-1,1])if(s===(o.pie||1))J.zanca(s,.05+.20*q*abs(sin(t*11)),.06+.12*b,.05,1.42+.20*sin(t*2.1)*(1-q)-.62*q*max(0,sin(t*13)),.05+.45*q*sin(t*17),0,0);else J.zanca(s,.05-.34*q,.05,.06,1.36+.18*sin(t*2.1+2.2)*(1-q)+.25*q,.10-.35*q,0,0)
 J.sueltaManos();const w=o.tapa??1
 for(const s of [-1,1])if(w>.02)c.cabeza(s,w,[.012+.026*(s>0?1:0),-.150+.012*s,.290+.03*(s>0?1:0)],[-.86,.42*-s,-.10],[.05,.10,-1],[.7,-1,.3],{agarre:.10,estira:1.2});else J.mano(s,1,.30+.06*sin(t*15+s),.10+.08*abs(sin(t*13+s)),-.18,[.6,.5,-.3],[0,1,0],[.4,.2,-1],{agarre:.1,abre:.5})
 c.contenta+=.5+.5*max(rie,q);c.ceja+=.4+.3*q;c.hincha+=.6*w*(1-rie);c.risa+=.9*max(rie,q*.7);c.cierra+=.8*q
}
// Sentado de golpe en la arena, con las piernas por delante y la cabeza dando vueltas.
export function aturdido(J,o){
 const {c,kL}=J,t=J.t,u=t*5.2
 J.cadera(0,.112,0,-.36,0,.05*sin(u));J.pecho(.10+.03*cos(u),0,.05*cos(u));J.nuca(.16+.14*sin(u),.12*cos(u),.16*cos(u),0,1)
 for(const s of [-1,1])J.pie(s,.135,.066,.50*kL,[.25,1,0],-1.05+.08*sin(u+s),.30)
 J.sueltaManos();for(const s of [-1,1])J.mano(s,1,.25,.030,-.20,[.30,-.05,-.92],[0,-1,0],[.35,.25,-1],{agarre:.02,abre:.4})
 c.ceja+=.6;c.pasma=max(c.pasma||0,.35);c.tuerce=(c.tuerce||0)+.4*sin(u);c.cierra+=.30
}
