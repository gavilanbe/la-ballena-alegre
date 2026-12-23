// Gestos de los planes: los que celebran, los que juegan y los que dan o reciben algo.
// Son fichas como las de gestos.js, y se piden por su nombre: M.gesto(quien,'viva').
import {GESTOS} from '../gestos.js'
const {sin,cos,abs,min,max,PI,exp,floor}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),suave=v=>{const t=lim(v);return t*t*(3-2*t)},mez=(a,b,t)=>a+(b-a)*t
const sube=(t,a,b)=>suave((t-a)/(b-a)),tramo=(t,a,b,c,d)=>sube(t,a,b)*(1-sube(t,c,d))
Object.assign(GESTOS,{
 // Aplauso rápido, con los codos sueltos y los talones acompañando.
 // Un empujón suave con las dos manos: a una hamaca, a un columpio.
 empuja:{dura:[.95,1.05],manos:2,entra:.10,sale:.26,hace(c,t,D,q){
  const w=c.peso,e=t<.24?-.55*suave(t/.24):t<.46?mez(-.55,1,suave((t-.24)/.22)):1-suave((t-.62)/.3);c.tx+=.17*e*w;c.fondo+=.030*e*w;c.baja+=.030*w;c.contenta+=.6;c.aprieta+=.3*max(0,e)
  for(const s of [-1,1])c.libre(s,w,[-.10,-.34+.08*e,mez(.56,.98,.5+.5*e)],[-.06,.93,.30],[-.10,-.15,1],[1,-.75,-.25],{agarre:.06,abre:.22})}},
 aplaude:{dura:[2.2,3],manos:2,entra:.16,sale:.24,hace(c,t,D,q){
  const w=c.peso,f=(t*4.4+q.k)%1,ab=abs(cos(PI*f))
  for(const s of [-1,1])c.frente(s,w,.020+.110*ab,.205+.012*ab,.165,[-.26,.60,.74],[-.96,.10,.12],[.9,-.6,-.2],{agarre:.02})
  c.contenta+=w;c.baja+=.013*w*(1-ab);c.talones+=.22*w*ab;c.hx-=.05*w;c.ceja+=.4*w;c.tz+=.03*w*sin(t*4.4);if(f>.46&&f<.56)c.suceso='palmada'}},
 // Se encoge, salta con los brazos arriba, cae y repite más bajito.
 viva:{dura:[2.5,2.8],manos:2,entra:.08,sale:.24,hace(c,t,D,q){
  let y=0,ap=0,al=0
  for(const [a,h] of [[.24,.17],[.98,.13],[1.62,.07]]){const T0=.40,u=(t-a)/T0;if(u>-.42&&u<0)ap=max(ap,sin(PI*(u+.42)/.42));if(u>=0&&u<1){y=max(y,h*4*u*(1-u))}if(u>=1&&u<1.42)ap=max(ap,.8*sin(PI*(u-1)/.42))}
  al=tramo(t,.18,.34,D-.55,D-.10);const m=sin(t*15)*.05*al
  c.salto+=y;c.baja+=.052*ap;c.tx+=.10*ap-.05*al;c.talones+=y>0?.9:0;c.hx-=.16*al*(1-ap);c.contenta+=1.1*c.peso;c.ceja+=.8*al
  for(const s of [-1,1]){c.libre(s,max(al,.8*ap),[mez(.30,.42,al)+m*s,mez(-.55,.86,al)-.10*ap*al,mez(-.35,.12,al)],[mez(-.1,.20,al),mez(-.8,.96,al),mez(-.4,.05,al)],[-.2,.1,-1],[1,-.2,-.35],{agarre:.02,abre:.8*al,estira:.12*al})}
  c.tz+=.05*al*sin(t*7.5)}},
 // «¡Sí!»: el puño baja de golpe y el cuerpo lo remata.
 puno:{dura:[1.7,1.9],manos:1,entra:.08,sale:.22,hace(c,t,D,q){
  const s=q.s,pre=tramo(t,.02,.26,.30,.40),g=sube(t,.32,.44)*(1-sube(t,D-.36,D-.04)),k=g*(1+.22*exp(-max(0,t-.44)*9)*sin(max(0,t-.44)*38))
  c.libre(s,max(pre,g),[mez(.30,.20,g),mez(.62,-.34,g),mez(.42,.42,g)],[mez(-.05,-.25,g),mez(.95,.62,g),mez(.25,.74,g)],[-.9,-.1,.1],[1,-.5,-.6],{agarre:1})
  c.baja+=.050*k-.012*pre;c.talones+=.5*pre;c.tx+=.13*k-.07*pre;c.hx+=.12*k-.18*pre;c.ty+=s*(.16*k-.08*pre);c.cierra+=.7*tramo(t,.36,.46,.8,1.1);c.contenta+=.9*c.peso;c.aprieta+=.6*tramo(t,.30,.40,.8,1.0);c.sube+=.012*pre}},
 // Algo contra el pecho, meciéndose.
 abraza:{dura:[2.6,3.2],manos:2,entra:.26,sale:.34,hace(c,t,D,q){
  const w=c.peso,m=sin(t*3.1)
  for(const s of [-1,1])c.frente(s,w,s<0?-.045:-.035,s<0?.185:.140,.038+(s<0?.02:0),[-.92,.28,.12],[.05,.02,-1],[.9,-.72,.15],{agarre:.10,arco:.05})
  c.tz+=.09*m*w;c.lado+=.016*m*w;c.hz+=.10*m*w+.05*w;c.cierra+=1*tramo(t,.4,.7,D-.8,D-.4);c.contenta+=1.1*w;c.sube+=.014*w;c.hx+=.07*w}},
 // Las manos de bocina.
 grita:{dura:[1.7,2.1],manos:2,entra:.12,sale:.24,hace(c,t,D,q){
  const w=c.peso,pre=tramo(t,.02,.30,.34,.46),g=tramo(t,.40,.50,D-.5,D-.22)
  for(const s of [-1,1])c.cabeza(s,w,[.098,-.130,.300],[-.30,.58,.44],[-.78,.05,-.42],[.95,-.75,.1],{agarre:.10,arco:.05})
  c.tx+=-.08*pre+.12*g;c.hx+=-.16*pre-.05*g;c.fondo+=.022*g;c.baja+=.020*g;c.talones+=.45*g;c.hincha+=.5*pre;c.risa+=.9*g*(.75+.25*sin(t*19));c.ceja+=.5*g;c.sube+=.012*pre}},
 // A contar contra el pino: antebrazos cruzados y la frente encima.
 cuentaOjos:{dura:[60,60],manos:2,entra:.30,sale:.26,hace(c,t,D,q){
  const w=c.peso,n=sin(t*2*PI*.96)
  for(const s of [-1,1])c.cabeza(s,w,[s<0?-.050:-.062,s<0?.012:-.052,.262+(s<0?.03:0)],[-.95,.12,.02],[0,0,-1],[.85,-.55,.55],{agarre:.35})
  c.tx+=.16*w;c.hx+=.20*w+.03*n*w;c.cierra+=1*w;c.hz+=.035*w*sin(t*1.7);c.baja+=.014*w+.008*w*max(0,n);c.risa+=.5*w*max(0,n)}},
 // Una tarjeta entre las manos: los ojos van y vienen por las líneas.
 lee:{dura:[3.2,3.8],manos:2,entra:.26,sale:.30,hace(c,t,D,q){
  const w=c.peso,l=(t*.85)%1
  for(const s of [-1,1])c.frente(s,w,.058,.170,.185,[-.40,.52,.62],[-.62,.30,-.66],[.9,-.8,.1],{agarre:.7,pulgar:.6})
  c.mira(mez(-.14,.14,l),.52,w);c.hx+=.24*w;c.tx+=.03*w;c.contenta+=.35*w;c.ceja+=.35*tramo(t,1.2,1.5,2.4,2.8)}},
 // Alargar algo con una mano, con el cuerpo detrás.
 ofrece:{dura:[1.5,1.8],manos:1,entra:.16,sale:.28,hace(c,t,D,q){
  const s=q.s,w=tramo(t,.06,.40,D-.52,D-.10)
  c.libre(s,w,[.10,-.16,.90],[-.14,.10,.95],[-.45,.85,.1],[.7,-1,-.1],{agarre:.55,estira:.05});c.tx+=.09*w;c.fondo+=.022*w;c.hx-=.05*w;c.contenta+=.7*w;c.ceja+=.45*w;c.lado-=s*.012*w}},
 recibe:{dura:[1.7,2.0],manos:2,entra:.18,sale:.30,hace(c,t,D,q){
  const w=c.peso,g=.012*exp(-max(0,t-.62)*6)*sin(max(0,t-.62)*24)
  for(const s of [-1,1])c.frente(s,w,.052,.150-g,.215,[-.22,.10,.94],[-.30,.92,.05],[.8,-1,0],{agarre:.16})
  c.contenta+=.8*w;c.ceja+=.6*w;c.hx+=.10*w;c.tx+=.04*w;c.baja+=.010*w}},
 // «Shhh»: el índice en los labios y una risa que se escapa.
 chiton:{dura:[2.0,2.4],manos:1,entra:.12,sale:.22,hace(c,t,D,q){
  const s=q.s,w=c.peso,r=abs(sin(t*13))*tramo(t,1.0,1.2,D-.5,D-.2)
  c.cabeza(s,w,[.012,-.150,.292],[-.05,.96,-.05],[-.92,.05,-.3],[.9,-.8,.2],{agarre:1,indice:1,arco:.05})
  c.sube+=.018*w+.012*r;c.baja+=.030*w;c.tx+=.09*w;c.hx+=.05*w;c.aprieta+=.7*w*(1-r);c.risa+=.7*r;c.ceja+=.6*w}},
 // La cara al cielo, las manos abiertas y la lengua fuera, a ver si cae alguna gota.
 lluvia:{dura:[3.4,4.2],manos:2,entra:.26,sale:.34,hace(c,t,D,q){
  const w=tramo(t,.05,.60,D-.60,D-.08),n=sin(t*2.1),l=tramo(t,1.0,1.25,D-1.1,D-.8)
  for(const s of [-1,1])c.libre(s,w,[.78,-.60+.05*n,.20],[.70,.20+.06*sin(t*2.7+s),.62],[.05,1,-.10],[.9,-.7,-.2],{agarre:.04,abre:.7})
  c.hx-=.44*w;c.tx-=.07*w;c.hz+=.07*n*w;c.ty+=.10*sin(t*1.3)*w;c.cierra+=1.05*tramo(t,.45,.7,D-.8,D-.45);c.contenta+=1*w;c.saca+=.95*l;c.risa+=.22*w*(1-l);c.talones+=.30*w;c.ceja+=.5*w;c.lado+=.012*n*w}},
 // Una reverencia de artista.
 reverencia:{dura:[2.0,2.2],manos:2,entra:.12,sale:.22,hace(c,t,D,q){
  const s=q.s,b=tramo(t,.30,.72,1.12,1.62),ab=tramo(t,.04,.34,1.2,1.7)
  c.frente(s,max(b,.6*ab),-.03,.10,.045,[-.94,.02,.1],[0,0,-1],[.9,-.7,.1],{agarre:.08});c.libre(-s,ab,[mez(.72,.80,b),mez(.10,-.10,b),mez(.10,-.30,b)],[.95,.15,-.2],[0,.9,.2],[.3,-.6,-1],{agarre:.02})
  c.tx+=.58*b;c.hx+=.30*b;c.baja+=.045*b;c.fondo-=.035*b;c.contenta+=.8*c.peso;c.pie(-s,b,{x:.02,z:-.11,y:.0,punta:.30,gira:.2})}},
 // Un susto con salto y manos por delante.
 susto:{dura:[1.4,1.6],manos:2,entra:.04,sale:.26,hace(c,t,D,q){
  const g=tramo(t,.0,.09,.62,1.05),y=t<.34?.10*4*(t/.34)*(1-t/.34):0,m=.014*sin(t*52)*g
  for(const s of [-1,1])c.libre(s,g,[.34+m,.22,.52],[.12,.95,.10],[-.1,.1,.98],[1,-.5,-.3],{agarre:.02,abre:1})
  c.salto+=y;c.tx-=.17*g;c.hx-=.10*g;c.fondo-=.030*g;c.sube+=.026*g;c.ceja+=1.3*g;c.risa+=.8*tramo(t,.02,.10,.36,.55);c.baja+=.030*tramo(t,.34,.42,.46,.66)}},
 // Un lanzamiento por alto: carga atrás, latigazo y brazo que sigue.
 lanza:{dura:[1.15,1.15],manos:1,entra:.05,sale:.20,hace(c,t,D,q){
  const s=q.s,at=tramo(t,.0,.34,.40,.50),ad=tramo(t,.42,.54,.74,1.02),w=max(at,ad)
  c.libre(s,w,[mez(.48,.02,ad),mez(.58,.06,ad),mez(-.50,.88,ad)],[mez(.1,-.2,ad),mez(.72,-.45,ad),mez(-.65,.85,ad)],[-.2,-.4,1],[1,mez(.1,-.5,ad),-.5],{agarre:.5*at,estira:.06})
  c.libre(-s,.8*at,[.16,.18,.72],[-.1,.35,.92],[-.2,-.9,.2],[.8,-1,0],{agarre:.05})
  c.ty+=s*(-.42*at+.30*ad);c.cadera+=s*(-.16*at+.12*ad);c.tx+=-.08*at+.20*ad;c.lado-=s*(.030*at-.026*ad);c.baja+=.018*at+.026*ad;c.pie(-s,.9*max(at,ad*.9),{x:.004,z:.125,y:.05*at*(1-sube(t,.30,.42)),punta:-.18*at,gira:0});c.contenta+=.3*w;c.aprieta+=.6*at}},
 // Comerse algo con ganas.
 mordisco:{dura:[2.4,2.6],manos:1,entra:.20,sale:.26,hace(c,t,D,q){
  const s=q.s,w=c.peso,b=tramo(t,.30,.46,.56,.72)+tramo(t,1.28,1.42,1.50,1.66)
  c.cabeza(s,w,[.018,-.150-.050*(1-b),.340-.055*b],[-.32,.62,-.40],[-.75,.05,-.62],[.9,-.85,.2],{agarre:.7,arco:.05})
  c.risa+=.8*b;c.hincha+=.7*(1-b)*tramo(t,.62,.74,D-.5,D-.2);c.hx+=.06*b;c.contenta+=.8*w;c.cierra+=.8*tramo(t,.70,.85,1.15,1.30);c.hz+=.05*sin(t*8)*(1-b)*w}},
 // Rascar a un gato: una mano baja y va y viene.
 acaricia:{dura:[4,4],manos:1,entra:.30,sale:.34,hace(c,t,D,q){
  const s=q.s,w=c.peso,m=sin(t*4.6);c.bajo(s,w,[.10,-.24,.40+.07*m],[-.1,-.35,.92],[-.05,-.95,-.1],[.8,-.6,-.4],{agarre:.10})
  c.tx+=.42*w;c.baja+=.150*w;c.hx-=.02*w;c.contenta+=1*w;c.mira(0,.45,w)}}
})
