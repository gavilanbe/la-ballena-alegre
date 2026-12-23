// Posturas de cuerpo entero para quien descansa: tumbarse, sentarse en la arena, ir de rodillas,
// pedalear. Cada una escribe las articulaciones con J (la prepara extras.js), en medidas del patrón:
// la pierna mide .528·kL y el brazo L. El suelo está en y=0, bajo la cadera, y se mira hacia +z.
//
// `o` son las opciones de la postura. Las que valen para todas: `mira` (0..1, atiende a quien se
// acerca) y `saluda` (0..1, levanta la mano).
const {sin,cos,abs,min,max,PI,exp}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),sv=u=>(u=lim(u),u*u*(3-2*u)),mez=(a,b,t)=>a+(b-a)*t
// Una mano que saluda, desde donde esté el cuerpo: `p` es dónde llega, en medidas del patrón.
const saluda=(J,s,w,p,palma=[0,.05,1])=>{if(w<.002)return;const v=sin(J.t*9.5);J.cede(s,w);J.mano(s,w,p[0]+.06*v,p[1],p[2],[.12+.34*v,.95,.06],palma,[1,-.5,-.35*palma[2]],{agarre:.02,abre:.7})}
export const POSTURAS={
 // Boca arriba, los pies hacia +z. `brazos`: nuca, barriga, lados o cara; `rodilla`: cuál dobla (-1, 1 o 0).
 bocarriba(J,o){
  const {c,kL,grueso:g}=J,r=J.resp,m=o.mira||0,al=(o.alza||0)+.34*m,h=.128*(.5+.5*g)+(o.y||0),n1=J.ruido(1),b=o.brazos||'nuca'
  J.cadera(0,h,0,-PI/2+.05+.02*r*0,.03*n1,0)
  J.pecho(.20+al+.012*r,.05*n1*(1-m),0);J.body.scale.y=1+.006*r;J.body.position.y=.002*r
  J.nuca(b==='nuca'?.20:.10,.20*J.ruido(3,.4)*(1-m),.10*J.ruido(4,.35)*(1-m),m*.85,1.0)
  for(const s of [-1,1]){
   const dobla=o.rodilla===s?1:0,ritmo=o.ritmo?.16*max(0,sin(J.t*o.ritmo*PI*2+s))*(s>0?1:0):0
   if(dobla){const v=.05*J.ruido(6,.7);J.pie(s,.085+.02*v,J.tobillo,.255*kL,[.10+v*2.2,1,.05],0,.12,0)}
   else J.zanca(s,.085+al*.02,.34+.10*J.ruido(5+s,.6),.075+(o.cruza&&s<0?-.13:0),.04,.34+ritmo+.05*J.ruido(8+s,.8),0,0,.0)
  }
  J.sueltaManos()
  for(const s of [-1,1]){
   if(o.cosa&&o.cosa(J,s,1))continue
   const w=m>.4&&b==='nuca'?1-sv((m-.4)*1.6)*.0:1
   // Al incorporarse, los codos buscan el suelo.
   if(m>.02)J.mano(s,m,.27,.035,.02,[.35,-.10,.92],[0,-1,0],[.6,.1,-1])
   if(b==='nuca')c.cabeza(s,w*(1-m),[.105,-.05,-.262],[-.80,.42,-.10],[-.25,-.05,1],[1,.35,.05],{agarre:.12})
   else if(b==='barriga')c.frente(s,w*(1-m),s<0?-.005:.015,s<0?.120:.085,.022+(s<0?.018:0),[-.96,.10,.02],[0,0,-1],[1,-.5,-.3],{agarre:.12})
   else if(b==='cara'){if(s<0)c.cabeza(s,w*(1-m),[.02,.055,.262],[.96,.10,-.12],[0,.05,-1],[.9,.6,.3],{agarre:.18});else c.frente(s,w*(1-m),.02,.10,.022,[-.96,.10,.02],[0,0,-1],[1,-.5,-.3],{agarre:.12})}
   else if(b==='cruz')J.mano(s,w*(1-m*.6),.405+.012*J.ruido(9+s,.6),.105+.018*sin(J.t*1.6+s),-.30,[.96,-.02,-.10],[0,1,.1],[.4,.2,-1],{agarre:.16,abre:.2})
   else J.mano(s,w*(1-m),.30+.01*J.ruido(9+s,.4),.032,.10,[.10,-.04,1],[0,-1,.05],[1,.4,-.2],{agarre:.14})
  }
  saluda(J,-1,o.saluda||0,[.40,.62,-.16])
  c.cierra+=(1-m)*(o.duerme?1:.86);c.contenta+=.35+.4*m;c.ceja+=.35*m
 },
 // En una hamaca: la cadera hundida, la espalda y las piernas siguiendo la comba de la tela. `y`: a qué altura
 // queda la tela bajo la cadera; `cuelga`: qué pierna saca por el borde (-1, 1 o 0); `que`: mece, lee o duerme.
 hamaca(J,o){
  const {c,kL,grueso:g}=J,r=J.resp,m=o.mira||0,q=o.que||'mece',al=(o.alza||0)+.24*m,h=(o.y||.40)+.112*(.5+.5*g),n1=J.ruido(1),duerme=q==='duerme'
  J.cadera(0,h,.20,-PI/2+.27,.02*n1,0);J.pecho((duerme?.16:.24)+al+.014*r,.05*n1*(1-m),0);J.body.scale.y=1+.006*r;J.body.position.y=.002*r
  J.nuca(q==='lee'?.34:duerme?.06:.20,(duerme?.42:.14)*(duerme?1:J.ruido(3,.4))*(1-m),(duerme?.12:.08*J.ruido(4,.35))*(1-m),m*.9,1.05)
  for(const s of [-1,1]){
   if(o.cuelga===s){const e=o.empuja||0,v=.10*sin(J.t*1.7+J.semilla)*(1-e);J.zanca(s,-.44+.10*e,.24,.92,1.34+v-.55*e,.30-.55*e,.10,0,-.2);continue}
   const cr=o.cruza&&s>0;J.zanca(s,cr?-.98:-.88,.16+.05*J.ruido(5+s,.5),cr?-.19:.06,cr?.10:.13+.03*J.ruido(8+s,.6),.30+.10*J.ruido(8+s,.8)+(cr?.12*sin(J.t*2.4):0),.10,0)
  }
  J.sueltaManos()
  for(const s of [-1,1]){
   if(o.cosa&&o.cosa(J,s,1))continue
   if(q==='lee'){c.frente(s,1-.5*m*(s<0?0:1),.128,.235,.205,[-.34,.60,.72],[-.80,-.20,-.35],[1,-.55,-.30],{agarre:.62});continue}
   if(duerme)c.frente(s,1,s<0?-.005:.015,s<0?.125:.088,.022+(s<0?.018:0),[-.96,.10,.02],[0,0,-1],[1,-.5,-.3],{agarre:.12})
   else if(s<0)c.cabeza(s,1-m*.6,[.105,-.05,-.262],[-.80,.42,-.10],[-.25,-.05,1],[1,.35,.05],{agarre:.12})
   // El otro brazo cuelga por fuera y roza la pinaza.
   else c.libre(s,1-.4*m,[.62,-.10+.05*J.ruido(9,.5),-.62],[.18,-.12,-.98],[-.95,.05,-.2],[.5,.2,-.9],{agarre:.24})
  }
  saluda(J,-1,o.saluda||0,[.42,h+.66,-.10])
  c.cierra+=(1-m)*(duerme?1:q==='lee'?0:.72);c.contenta+=.45+.4*m;c.ceja+=.35*m
 },
 // Boca abajo, la cabeza hacia -z y los pies al aire. `que`: lee (libro delante), barbilla (cara entre las manos) o duerme.
 bocabajo(J,o){
  const {c,kL,grueso:g}=J,r=J.resp,m=o.mira||0,q=o.que||'lee',alza=q==='duerme'?.05:q==='plancha'?.22:q==='barbilla'?.60:.47,t=J.t
  J.lado=-1;J.cadera(0,.118*(.5+.5*g),0,PI/2-.03,PI+.02*J.ruido(1),0)
  J.pecho(-alza-.012*r-.05*m,.03*J.ruido(2)*(1-m),0);J.body.position.y=0
  if(q==='duerme')J.nuca(-.12,1.12,.10,0)
  else J.nuca(q==='lee'?mez(-.10,-.34,m):-.36,(q==='lee'?.10*J.ruido(3,.5):.16*J.ruido(3,.4))*(1-m),(q==='barbilla'?.10*J.ruido(4,.45):0)*(1-m),m*.9,1.15)
  // Los pies se columpian por turnos y a veces se cruzan.
  const cr=sv(.5+1.6*J.ruido(7,.35))
  for(const s of [-1,1]){
   if(q==='duerme'){J.zanca(s,-.06,.20,.10,.05,1.05,0,0);continue}
   if(q==='plancha'){J.zanca(s,-.22-.06*s,.12,.13,.30+.12*s,1.0,0,0);continue}
   const v=sin(t*2.1+s*1.35+.8*J.ruido(8)),k=1.42+.34*v*(1-.65*cr)
   J.zanca(s,-.045,s*0+.05,.035-.055*cr*(s<0?1.1:.7),k,.52+.12*sin(t*2.1+s*1.35-.7),0,-.10*cr)
  }
  J.sueltaManos()
  for(const s of [-1,1]){
   if(o.cosa&&o.cosa(J,s,1))continue
   if(q==='barbilla')J.nino?c.cabeza(s,1,[.098,-.196,.176],[.30,.88,-.05],[-.55,.62,-.45],[.45,-1,.50],{agarre:.34}):c.cabeza(s,1,[.150,-.150,.165],[.18,.96,.02],[-.92,.12,-.20],[.55,-1,.45],{agarre:.10,abre:.15})
   else if(q==='plancha')J.mano(s,1,.13,.05,-.98,[0,.05,-1],[0,-1,0],[1,.1,.2],{agarre:.05,abre:.5})
   else if(q==='duerme')J.mano(s,1,s<0?.26:.23,.035,s<0?-.52:-.40,[-.55,0,-.8],[0,-1,0],[1,.1,.1],{agarre:.1})
   else J.mano(s,1,.150,.072,-.630,[-.50,-.08,-.84],[-.35,-.92,.1],[.9,-.9,.35],{agarre:.30})
  }
  saluda(J,-1,o.saluda||0,[.36,.60,-.42],[0,.05,-1])
  if(q==='duerme')c.cierra+=1;c.contenta+=.25+.4*m;c.ceja+=.4*m
 },
 // Sentada en el suelo. `como`: abraza las rodillas, atras (apoyada en las manos), indio o corro (piernas estiradas).
 arena(J,o){
  const {c,kL}=J,r=J.resp,m=o.mira||0,q=o.como||'abraza',n=J.ruido(1),v=.02*sin(J.t*1.15+J.semilla)
  if(q==='abraza'){
   J.cadera(0,.112,0,-.30+v*.6,0,.015*n);J.pecho(.50+.014*r-.12*m,.05*n,.02*n)
   for(const s of [-1,1])J.pie(s,.080,J.tobillo,.335*kL,[.10,1,.12],0,.10,0)
  }else if(q==='atras'){
   J.cadera(0,.112,0,-.46,0,.02*n);J.pecho(.03+.012*r,.06*n,.02*n)
   for(const s of [-1,1])if(o.rodilla===s)J.pie(s,.085,J.tobillo,.270*kL,[.12,1,.05],0,.10);else J.pie(s,.080+(o.cruza?-.085:.035),.066,.505*kL,[.25,1,0],-1.05+.10*J.ruido(5+s,.7),.22)
  }else if(q==='indio'){
   J.cadera(0,.118,0,-.10,0,.015*n);J.pecho(.16+.014*r+(o.inclina||0),.05*n,.02*n)
   for(const s of [-1,1])J.pie(s,s<0?-.085:-.075,.058,s<0?.165:.235,[1,.34,.32],.35,-1.15,.75)
  }else{ // corro
   J.cadera(0,.115,0,-.06,0,.015*n);J.pecho(.18+.014*r+(o.inclina||0),.05*n,.02*n)
   for(const s of [-1,1])J.pie(s,.165,.066,.500*kL,[.3,1,0],-1.15+.14*max(0,sin(J.t*2.2+s)),.25)
  }
  J.nuca((q==='atras'?.30:q==='abraza'?-.16:-.04)+(o.agacha||0),.35*J.ruido(3,.35)*(1-m)*(o.agacha?0:1),.04*J.ruido(4,.5),max(m,o.fija||0)*.95,1.2)
  J.sueltaManos()
  for(const s of [-1,1]){
   if(o.cosa&&o.cosa(J,s,1))continue
   if(q==='abraza')J.mano(s,1,s<0?-.012:.010,.215+(s<0?.012:0),.345*kL+.055,[-.94,.02,.10],[0,.05,-1],[1,-.45,-.2],{agarre:.45})
   else if(q==='atras')J.mano(s,1,.255,.030,-.225,[.30,-.05,-.92],[0,-1,0],[.35,.25,-1],{agarre:.02})
   else if(q==='indio')J.mano(s,1,.150,.215,.235,[-.15,-.62,.75],[-.05,-1,-.2],[1,-.4,-.4],{agarre:.2})
   else J.mano(s,1,.120,.165,.200,[-.05,-.35,.92],[0,-1,-.1],[1,-.3,-.5],{agarre:.2})
  }
  saluda(J,o.manoS||1,o.saluda||0,[.38,q==='atras'?.70:.84,q==='atras'?-.02:.22])
  c.contenta+=.25+.35*m;c.ceja+=.3*m
 },
 // De rodillas, sentada en los talones: cavar, jugar, apretar la arena. `baja` acerca el pecho al suelo.
 rodillas(J,o){
  const {c,kL}=J,r=J.resp,m=o.mira||0,b=o.baja??.4,n=J.ruido(1)
  J.cadera(0,.205*kL+.012*(1-b)+(o.alto||0),-.02,.10+.36*b,0,.03*n+(o.ladea||0));J.pecho(.12+.50*b+.012*r,(o.gira||0)+.04*n,0)
  for(const s of [-1,1])J.pie(s,.105,.062,-.150*kL-.02,[.24,-.15,1],1.18,.06,0,.2)
  J.nuca(-.10-.10*b+(o.agacha||0),.12*J.ruido(3,.6)*(1-m),0,max(m,o.fija||0)*.95,1.25)
  J.sueltaManos()
  for(const s of [-1,1]){if(o.cosa&&o.cosa(J,s,1))continue;J.mano(s,1,.125,.260,.150,[-.1,-.55,.8],[0,-1,0],[1,-.3,-.4],{agarre:.2})}
  saluda(J,o.manoS||1,o.saluda||0,[.40,.98,.16])
  c.contenta+=.3+.4*m;c.ceja+=.35*m
 },
 // En bici. `o.bici` es la de bici.js: ella dice dónde están los pedales y los puños.
 bici(J,o){
  const {c}=J,k=1/(J.tall*(1)),B=o.bici,e=o.escala||1,t=J.t,de=o.pedaleo||0
  J.cadera(0,(o.sillin??.745)*e*k+.052,-.185*e*k,.16+.02*de,0,.045*sin(o.angulo||0)*de);J.pecho(.30+.05*de+.01*J.resp,.05*sin(o.angulo||0)*de,0)
  J.nuca(-.30,.10*J.ruido(3,.5),0,o.mira||0,1.1)
  J.sueltaManos()
  for(const s of [-1,1]){
   const a=B.contacto(s,o.v1,o.v2),x=abs(o.v1.x)*e*k,y=o.v1.y*e*k,z=o.v1.z*e*k,pun=.18*sin(-(o.angulo||0)+(s>0?0:PI))
   J.pie(s,x-.02,y+J.tobillo+.012,z-.055,[.10,.35,1],.10+pun*de,.05)
   const mx=abs(o.v2.x)*e,my=o.v2.y*e,mz=o.v2.z*e
   if(!(o.saluda>.5&&s===1))c.enRaiz(s,1,[s*(mx-.035),my+.022,mz-.045],[-.25*s,-.10,.95],[s*-.1,-1,.05],[.85,-.25,-.55],{agarre:.95})
  }
  saluda(J,1,o.saluda||0,[.42,1.42,.12])
  c.contenta+=.6;c.ceja+=.2
 }
}
