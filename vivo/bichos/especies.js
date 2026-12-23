// Los bichos del camping, cada uno con su cuerpo y su manera de moverse.
// hacer(variante) → {carne, pose(s,dt)}. En `s` llega lo que está haciendo:
//   t segundos · paso fase del andar · v lo deprisa que va (0 a 1) · alerta · mira (giro de cabeza) · alza (cabeza arriba o abajo)
//   vuela, come, bola, salto, canta, rapidez… cada especie usa los suyos.
import * as T from 'three'
import {crearCarne,ojo,Cadena} from './carne.js'
import {TAU,sv,mz,lim,fr,ruido,mezcla,lomo,costado,gira,con,codo,pisa} from './util.js'
export {sv,mz,lim}
const {sin,cos,min,max,abs,PI,exp,sqrt,pow,hypot,atan2}=Math

// ── Lagartija ──
function lagartija(){
 const piel=(u,a)=>{const l=lomo(a);if(l<-.35)return '#efe3bd';const raya=abs(l-.62)<.16,m=ruido(u*61|0,(a*3|0));if(raya)return m>.35?'#3e4a2a':'#c9cf86';return l>.62?mezcla('#8fa04c','#5f7436',m):mezcla('#a9824e','#6d4f30',m*.8)}
 const c=crearCarne('Lagartija',{tubos:[{id:'cuerpo',k:9,n:46,m:14,puntas:[.05,0],pinta:(u,a)=>u<.17?(lomo(a)<-.2?'#efe3bd':mezcla('#93a24e','#6d7f3a',ruido(u*40|0,a*4|0))):piel(u,a)},
  ...[0,1,2,3].map(i=>({id:'p'+i,k:4,n:11,m:7,puntas:[0,.12],pinta:u=>u>.8?'#7c6238':'#8c8a48'}))],
  bolas:[{id:'oD',pinta:ojo('#1b1620')},{id:'oI',pinta:ojo('#1b1620')},...[0,1,2,3].map(i=>({id:'m'+i,n:8,pinta:()=>'#7c6238'}))]},{roza:.62,radio:.34})
 const Z=[.082,.066,.048,.033,.010,-.024,-.054,-.120,-.205],R=[.0045,.0118,.0142,.0112,.0158,.0170,.0112,.0068,.0010],A=[.006,.004,.002,0,.004,.007,.005,.018,.026]
 return {carne:c,talla:.12,pose(s){
  const f=s.paso*TAU,v=s.v,fle=max(0,sin(s.t*5.2))*(s.flexion||0),g=s.mira||0,L=[],y0=.0155
  for(let i=0;i<9;i++){const on=A[i]*(sin(f-i*.72)*v+.35*sin(s.t*.9-i*.8)*(1-v)),del=i<4?1:0,h=i<5?fle*(.013-.0016*i):0;let x=on+sin(g)*del*(Z[i]-.033)*1.0,z=Z[i]-(1-cos(g))*del*(Z[i]-.033);const cola=i>6?.006*(i-6)*(1-v)*sin(s.t*1.3)+(s.sincola?0:0):0,late=i>1&&i<5?.0012*sin(s.t*9):0
   L.push([x+cola,y0+h+(i===0?-.002:i>6?-.007:0)+(i<3?.004+(s.alza||0)*.02*(3-i):0),z,R[i]*(i===1||i===2?1.14:i===4||i===5?1.18:1),R[i]*.80,R[i]*.72+late])}
  c.tubo('cuerpo',L,[-1,0,0])
  for(let i=0;i<4;i++){const lado=i%2?1:-1,tras=i>1,[dz,al]=pisa(s.paso+(i===0||i===3?0:.5),.046*v,.012*v),b=L[tras?6:4],h=[b[0]+lado*b[3]*.55,b[1]-.001,b[2]+(tras?.004:.006)],p=[b[0]*.4+lado*(tras?.043:.040),.0035+al,b[2]+(tras?-.010:.020)+dz],k=codo(h,p,1,lado*.006,.013+fle*.004,tras?.012:-.010)
   c.tubo('p'+i,[con(h,.0062),con(k,.0052),con([p[0]-lado*.003,p[1]+.003,p[2]],.0036),con([p[0]+lado*.004,p[1]+.0005,p[2]+.006],.0030,.0020)]);c.bola('m'+i,p[0]+lado*.0035,p[1],p[2]+.004,.0082,.26)}
  const h=L[1],ce=s.parpa||0;for(const q of [-1,1])c.bola(q<0?'oD':'oI',h[0]+q*cos(g)*.0108,h[1]+.0068,h[2]-q*sin(g)*.0108-.002,.0049,1-.9*ce);c.amolda()}}
}

// ── Ardilla ──
function ardilla(){
 const rojo=(u,a,b=.95)=>{const l=lomo(a);return l<-b?'#fbeedb':l<-b+.25?'#e9b98c':mezcla('#b9592c','#8e3f1d',ruido(u*30|0,a*5|0)*.55+max(0,l)*.25)}
 const pel=[];for(let i=0;i<210;i++){const u=.08+.88*fr(i*.618),a=fr(i*.7548)*TAU,t=mezcla('#a94c24','#c4683a',ruido(i,1));pel.push([u,a,.017+.009*ruido(i,3),.0088,t,mezcla(t,'#e3a468',.35+.5*u),-1.02])}
 const c=crearCarne('Ardilla',{tubos:[{id:'cuerpo',k:5,n:26,m:16,puntas:[.12,.05],pinta:(u,a)=>rojo(u,a,.55)},{id:'cabeza',k:5,n:18,m:16,puntas:[.22,.18],pinta:(u,a)=>u>.93?'#4a2c22':lomo(a)<-.45&&u>.35?'#fbeedb':mezcla('#bd5d2e','#9a4720',ruido(u*20|0,a*5|0)*.6)},
  {id:'cola',k:7,n:30,m:12,puntas:[.02,.16],pinta:(u,a)=>mezcla('#b1532a','#d98a4e',.25*ruido(u*40|0,a*4|0)+.55*u*u)},
  ...[-1,1].flatMap(s=>[{id:'oreja'+s,k:3,n:9,m:8,puntas:[0,.1],pinta:u=>u>.7?'#7a3518':'#b9592c'},{id:'brazo'+s,k:4,n:12,m:8,puntas:[0,.2],pinta:u=>u>.86?'#5a3324':'#c06232'},{id:'pata'+s,k:5,n:18,m:10,puntas:[.12,.1],pinta:u=>u>.8?'#8a4a2c':'#b4572b'}]),
  {id:'pina',k:4,n:12,m:10,puntas:[.3,.3],pinta:(u,a)=>(((u*8|0)+(a*1.6|0))%2)?'#7a5230':'#a87648'}],
  bolas:[{id:'oD',pinta:ojo()},{id:'oI',pinta:ojo()},{id:'nariz',n:8,pinta:(x,y)=>y>.7?'#8a6a62':'#3a2420'}],puas:[{id:'pelo',tubo:'cola',lista:pel}]},{roza:.9,radio:.5})
 const col=new Cadena(4,10,.30),colL=new Cadena(4,9,.32);let ant=null
 return {carne:c,talla:.26,pose(s,dt=1/60){
  const e=s.erguida??1,f=s.paso*TAU,v=s.v,g=s.mira||0,gal=v*sin(f),arq=v*max(0,cos(f+.5)),re=.0016*sin(s.t*3.2),y=(a,b)=>mz(a,b,e),bo=v*(1-e)*.022*max(0,sin(f+1.1))
  const C=[[0,y(.058,.030)+bo,y(-.083,-.042),.022],[0,y(.068+.012*arq,.046)+bo,y(-.052,-.022),y(.043,.053)],[0,y(.076+.026*arq,.092)+bo,y(-.008,-.010),y(.040,.047)+re],[0,y(.072-.010*gal,.134)+bo,y(.036+.012*gal,.006),y(.035,.037)],[0,y(.090,.164)+bo,y(.062+.014*gal,.018),.026]]
  c.tubo('cuerpo',C.map(q=>[...q,q[3]*.98]))
  const n=C[4],ca=[0,n[1]+y(.012,.018),n[2]+y(.022,.016)],in_=(s.alza||0)+(s.come||0)*(.10+.05*sin(s.t*17)),P=(x,Y,z)=>gira(ca,[x,Y,z],g,in_,s.ladea||0),mas=(s.come||0)*.0022*sin(s.t*24)
  c.tubo('cabeza',[con(P(0,.002,-.030),.020),con(P(0,.008,-.010),.0355,.034),con(P(0,.006,.014),.0350,.031,.030+mas),con(P(0,-.003,.036),.0205,.018,.017+mas),con(P(0,-.004,.052),.0085,.008)],[cos(g),0,-sin(g)])
  for(const q of [-1,1]){const te=.10*sin(s.t*2.1+q)*(1-v);c.tubo('oreja'+q,[con(P(q*.018,.030,-.006),.0115,.007),con(P(q*(.024+.004*te),.052,-.010),.0098,.005),con(P(q*(.027+.012*te),.080-.010*v,-.016-.012*v),.0014)],[cos(g),0,-sin(g)]);const o=P(q*.0268,.012,.016);c.bola(q<0?'oD':'oI',...o,.0116,1-.92*(s.parpa||0),g)}
  c.bola('nariz',...P(0,-.001,.058),.0052,.85)
  // La cola es una S que llega tarde a todo.
  const zc=C[0][2],ace=ant==null?0:lim((zc-ant)*9,-1,1);ant=zc;const D=col.va(-.30*v-ace+(s.sacude||0)*sin(s.t*21)*.42,dt),E=colL.va(-g*.12+.05*sin(s.t*1.2),dt),b=C[0]
  const S=[[0,0],[-.046,.018],[-.066,.078],[-.050,.144],[-.056,.196],[-.092,.214],[-.112,.196]],H=[[0,0],[-.050,.012],[-.098,.024],[-.142,.020],[-.180,.030],[-.212,.046],[-.236,.056]],RR=[.012,.028,.040,.045,.040,.026,.006],T_=[]
  for(let i=0;i<7;i++){const k=i<3?0:min(3,i-3),dz=mz(H[i][0],S[i][0],e),dy=mz(H[i][1],S[i][1],e),d=i?D[k]*i*.012:0;T_.push([b[0]+(i?E[k]*i*.030:0),b[1]+dy-abs(d)*.2+(1-e)*v*.030*sin(f-i*.6)*i/6,b[2]+dz+d,RR[i],RR[i]*.86])}
  c.tubo('cola',T_)
  const come=s.come||0
  for(const q of [-1,1]){const sh=[q*.029,C[3][1]+.004,C[3][2]+.010],[dz,al]=pisa(s.paso+(q>0?.08:0),.090*v,.030*v,.42),suelo=[q*.024,.006+al+bo,C[3][2]+.018+dz],P0=P(0,-.022,.052),alto=[q*.012,mz(C[3][1]-.018,P0[1]+.0,max(come,s.reza||0)),mz(C[3][2]+.040,P0[2]+.002,max(come,s.reza||0))+come*.002*sin(s.t*17)],m=[0,1,2].map(i=>mz(suelo[i],alto[i],e)),k=codo(sh,m,1,q*.012,-.012,-.010)
   c.tubo('brazo'+q,[con(sh,.0125),con(k,.0092),con(m,.0068),con([m[0]-q*.002*e,m[1]-.002*(1-e),m[2]+.010],.0058,.0045)])
   const [dz2,al2]=pisa(s.paso+.52+(q>0?.08:0),.100*v,.030*v,.42),hi=[q*.030,C[1][1]-.004,C[1][2]+.004],ro=[q*y(.040,.052),y(.052,.058)+bo+al2*.4,y(-.018,.026)+dz2*.3],ta=[q*.043,.010+al2+bo,y(-.052,-.006)+dz2*.8]
   c.tubo('pata'+q,[con(hi,.026,.030),con(ro,.021,.024),con([q*.046,mz(ro[1],ta[1],.55),mz(ro[2],ta[2],.6)],.012),con(ta,.0075),con([q*.045,.006+al2*.8+bo,ta[2]+.044],.0085,.0046)])}
  const pi=P(0,-.024,.058),kp=(s.pina??0);c.tubo('pina',[con([-.020*kp+pi[0],pi[1],pi[2]],.004*kp+1e-4),con([-.008*kp+pi[0],pi[1],pi[2]],.012*kp+1e-4),con([.010*kp+pi[0],pi[1],pi[2]],.013*kp+1e-4),con([.024*kp+pi[0],pi[1],pi[2]],.004*kp+1e-4)],[0,0,-1]);c.amolda()}}
}

// ── Aves ──
// El mismo esqueleto para todas; cambian las medidas, la pluma y los andares.
function ave(nombre,o){
 const E=o.escala,ala=(u,v)=>{const x=o.envergadura*u,le=.040*E-(u>.42?.17*E*pow(u-.42,1.35):-.02*E*sin(u/.42*PI)),cu=o.cuerda*E*(1-.30*u)*sqrt(max(0,1-pow(u,o.punta||7)))*(1+.05*abs(sin(u*(o.plumas||22)))*(v>.7?1:0));return [x,le-v*cu]}
 const tub=[{id:'cuerpo',k:7,n:34,m:18,puntas:[.08,.14],pinta:o.cuerpo},{id:'pico',k:4,n:12,m:9,puntas:[0,.12],pinta:o.pico},{id:'cola',k:3,n:8,m:10,puntas:[0,.18],pinta:o.cola}]
 for(const s of [-1,1])tub.push({id:'ala'+s,k:5,n:22,m:12,puntas:[.16,.05],pinta:o.ala},{id:'pata'+s,k:5,n:14,m:7,puntas:[0,.1],pinta:()=>o.patas})
 const def={tubos:tub,bolas:[{id:'oD',pinta:ojo(o.iris||'#16131a',o.aro)},{id:'oI',pinta:ojo(o.iris||'#16131a',o.aro)}],laminas:[-1,1].map(s=>({s,id:'vuelo'+s,nu:18,nv:5,forma:ala,pinta:o.vuelo})),puas:o.cresta?[{id:'cresta',tubo:'cuerpo',lista:o.cresta}]:[]}
 const c=crearCarne(nombre,def,{roza:.86,radio:o.envergadura*1.3}),B=o.B
 return {carne:c,talla:o.talla,pose(s,dt=1/60){
  const v=s.v,W=sv(s.vuela||0),f=s.paso,g=s.mira||0,in_=(s.alza||0),re=1+.02*sin(s.t*2.7),pica=s.pica||0
  // La cabeza se queda atrás y salta hacia delante: así andan las aves.
  const u=fr(f*2),cab=v*(u<.62?mz(.5,-.5,u/.62):mz(-.5,.5,sv((u-.62)/.38)))*o.cabecea*E,hon=pica*o.hondo*E,agu=W*.10
  const alt=o.alto*E*(1-.04*v*abs(sin(f*TAU)))-(s.agacha||0)*.05*E,ba=v*.010*E*sin(f*TAU),L=B.map(([y,z,r,b],i)=>{const q=i/6;let Y=(y-o.eje)*E,Z=z*E;const pi=-pica*.62*(1-W)-agu*0,cp=cos(pi),sp=sin(pi);[Y,Z]=[Y*cp+Z*sp,Z*cp-Y*sp];Y=mz(Y,(y-o.eje)*E*.45*(i>3?.55:1),W);Z=mz(Z,z*E*(i>3?1.28:1.05),W);return [ba*(1-W)+0,alt+Y,Z+(i>3?cab*(i-3)/2:0),r*E*(i<4?re:1),(b||r)*E*(i<4?re:1)]})
  // cuello y cabeza miran
  const nu=L[3],cz=L[5],P=(x,y,z)=>gira([cz[0],cz[1],cz[2]],[x*E,y*E,z*E],g,in_-pica*.75*(1-W),s.ladea||0),ch=P(0,0,-.004),ca=P(0,-.002,o.cara);L[5]=con(ch,B[5][2]*E,(B[5][3]||B[5][2])*E);L[6]=con(ca,B[6][2]*E,(B[6][3]||B[6][2])*E);L[4][0]=mz(L[4][0],L[5][0],.5);if(s.hincha)for(const i of [2,3,4]){L[i][3]*=1+.10*s.hincha;L[i][4]*=1+.10*s.hincha}
  c.tubo('cuerpo',L)
  const ab=(s.canta||0)*.5,pk=o.P;c.tubo('pico',pk.map(([y,z,a,b],i)=>con(P(0,y,o.cara+z),a*E,(b||a)*E*(1+ab*(i>0?.6:0)),(b||a)*E*(1+ab*(i>0?1.6:0)))),[cos(g),0,-sin(g)])
  const r=L[0],r1=L[1],dy=(r[1]-r1[1])/(r1[2]-r[2]||1),ti=(s.cola||0)+.04*sin(s.t*1.9),lc=o.colaL*E,ab2=1+W*.9;c.tubo('cola',[[r[0],r[1]+.004*E,r[2]+.02*E,o.colaA*E*.8,.010*E],[r[0],r[1]+(dy*.5+ti*.4)*lc*.5,r[2]-lc*.5,o.colaA*E*ab2,.0065*E],[r[0],r[1]+(dy*.5+ti)*lc,r[2]-lc,o.colaA*E*(o.colaP??.9)*ab2,.004*E]])
  // Alas: recogidas son un tubo plano; en vuelo, una lámina con codo.
  const kp=1-sv((W-.05)/.35),kv=sv((W-.10)/.4),fl=s.fase??0,bat=s.bate??1,al=sin(fl)*.80*bat+.10+(1-bat)*.16,cu=-(.5+.5*sin(fl-1.15))*.55*bat-.10*(1-bat)+(sin(fl-.9)>0?0:.10)*bat
  for(const q of [-1,1]){const S=nu,ab3=(s.abre||0)*.05*E,x=(k,m)=>S[0]+q*(k*E+m*ab3),X=o.A
   c.tubo('ala'+q,X.map(([ax,ay,az,a,b],i)=>{const y=alt+(ay-o.eje)*E*(1-.35*W)-(pica*az*.62*E*(1-W)),z=az*E;return [x(ax,i*.4)*1,y,z,a*E*max(.02,kp),b*E*max(.02,kp)]}),[0,1,0])
   c.lamina('vuelo'+q,{x:S[0]+q*o.hombro*E*.8,y:S[1]+.018*E,z:mz(S[2],0,.35),s:q,k:max(.001,kv),alza:al*kv,curva:cu*kv,codo:o.envergadura*.42,barre:-(1-kv)*.9-.10*(1-bat),cabecea:-.10*cos(fl)*bat})
   const [dz,al2]=pisa(f+(q>0?.5:0),o.zanca*E*v,o.zanca*.42*E*v),hy=alt+(o.cadera-o.eje)*E,hz=o.patasZ*E,m=1-W,hx=q*o.ancas*E,px=q*(o.ancas-.004)*E,pz=hz+.012*E+dz,py=.004*E+al2+(s.percha||0),tal=[mz(hx,px,.5),mz((hy+py)/2+.004*E,hy-.02*E,W),mz(mz(hz,pz,.5)-.016*E-al2*.3,hz-.06*E,W)]
   c.tubo('pata'+q,[[hx,hy,hz,.011*E,.011*E],con(tal,o.pataR*E*1.25),[mz(px,hx,W),mz(py+.004*E,hy-.030*E,W),mz(pz,hz-.115*E,W),o.pataR*E,o.pataR*E],[mz(px,hx,W),mz(py,hy-.030*E,W),mz(pz+.018*E,hz-.130*E,W),o.dedos*E*.8,.0040*E],[mz(px,hx,W),mz(py-.0005,hy-.028*E,W),mz(pz+.036*E,hz-.142*E,W),o.dedos*E,.0026*E]])
   const e=P(q*o.ojoX,o.ojoY,o.ojoZ);c.bola(q<0?'oD':'oI',...e,o.ojoR*E,1-.92*(s.parpa||0),g)}
  if(o.cresta)c.pua('cresta',{tumba:mz(1.28,-.10,sv(s.cresta||0)),k:mz(.90,1.08,s.cresta||0)});c.amolda()}}
}
const gaviota=()=>ave('Gaviota',{escala:1,talla:.34,envergadura:.50,cuerda:.150,alto:.178,eje:.178,cara:.034,cabecea:.030,hondo:.1,zanca:.105,cadera:.135,patasZ:.006,ancas:.032,pataR:.0052,dedos:.017,hombro:.062,colaL:.090,colaA:.032,ojoX:.0345,ojoY:.010,ojoZ:.016,ojoR:.0072,patas:'#efb23e',iris:'#2a2018',aro:'#f4e29a',punta:6,plumas:26,
 B:[[.166,-.135,.020],[.172,-.090,.050,.046],[.176,-.022,.074,.066],[.196,.044,.066,.062],[.246,.082,.040],[.290,.100,.041,.038],[.286,.134,.020,.018]],P:[[0,.004,.0125,.0120],[-.002,.026,.0095,.0105],[-.004,.048,.0070,.0095],[-.013,.060,.0018]],A:[[.040,.206,.050,.020,.006],[.070,.200,.015,.040,.014],[.066,.186,-.060,.036,.013],[.034,.180,-.145,.020,.008],[.012,.180,-.232,.006,.003]],
 cuerpo:()=>'#fbfcfd',cola:()=>'#ffffff',pico:(u,a)=>u>.55&&u<.85&&sin(a)<-.2?'#e2452f':'#f5c233',ala:(u,a)=>u>.80?(((u*50|0)%4)?'#23252e':'#ffffff'):u>.72?'#5b6674':mezcla('#a3b0bf','#8d9bab',ruido(u*18|0,1)*.6),vuelo:(u,v)=>u>.84?(v>.4&&((u*44|0)%3===0)?'#ffffff':'#22242c'):v>.86?'#ffffff':mezcla('#a9b6c4','#8f9dad',v)})
const abubilla=()=>{const cr=[];for(let i=0;i<9;i++){const u=.80+.018*i-.0,a=PI/2;const u0=.800+.0205*i,L=.056+.022*sin(i/8*PI),t=1.10-i*.13,y=a+(i%2?.10:-.10);cr.push([u0,y,L,.0112,'#e8975a','#f2b27c',t],[u0,y,L*1.03,.0068,'#241c22','#241c22',t,.60],[u0,y,L*.62,.0078,'#fff4e4','#fff4e4',t,.50])}
 return ave('Abubilla',{escala:.88,talla:.24,envergadura:.27,cuerda:.150,alto:.118,eje:.118,cara:.026,cabecea:.030,hondo:.1,zanca:.066,cadera:.088,patasZ:.004,ancas:.022,pataR:.0040,dedos:.007,hombro:.046,colaL:.105,colaA:.024,colaP:1.1,ojoX:.0225,ojoY:.006,ojoZ:.012,ojoR:.0058,patas:'#6d6470',punta:4,plumas:18,cresta:cr,
 B:[[.108,-.105,.014],[.112,-.068,.034,.031],[.114,-.016,.046,.042],[.128,.036,.040,.040],[.158,.060,.024],[.182,.074,.0265,.0255],[.180,.098,.012,.011]],P:[[0,.000,.0074,.0078],[-.001,.030,.0052,.0056],[-.007,.060,.0036,.0040],[-.021,.088,.0010]],A:[[.030,.132,.036,.014,.005],[.047,.130,.008,.028,.010],[.044,.118,-.045,.026,.009],[.024,.112,-.100,.015,.006],[.010,.110,-.150,.005,.002]],
 cuerpo:(u,a)=>u<.20?'#fff4e6':mezcla('#e39a66','#c97f50',ruido(u*24|0,a*4|0)*.7),cola:u=>u>.42&&u<.66?'#ffffff':'#26222a',pico:u=>u<.2?'#7a5a4e':'#3a3036',ala:u=>u<.14?'#d98f5e':((u*11|0)%2?'#fff6ea':'#26222a'),vuelo:(u,v)=>{const k=(v*5+u*.6|0)%2;return u>.80?(v<.42&&v>.18?'#fff6ea':'#26222a'):k?'#fff6ea':'#26222a'}})}
const cotorra=()=>ave('Cotorra',{escala:.92,talla:.24,envergadura:.25,cuerda:.120,alto:.112,eje:.112,cara:.021,cabecea:.014,hondo:.08,zanca:.050,cadera:.082,patasZ:.010,ancas:.024,pataR:.0052,dedos:.010,hombro:.048,colaL:.165,colaA:.021,colaP:.32,ojoX:.0270,ojoY:.006,ojoZ:.008,ojoR:.0062,patas:'#8f8a86',aro:'#e8e2cf',punta:4,plumas:16,
 B:[[.096,-.086,.016],[.102,-.058,.034,.032],[.114,-.016,.047,.045],[.142,.022,.043,.043],[.172,.040,.033],[.196,.050,.0325,.031],[.194,.070,.0195,.019]],P:[[.004,-.002,.0125,.0130],[.003,.014,.0115,.0135],[-.006,.022,.0080,.0085],[-.020,.020,.0015]],A:[[.032,.142,.028,.016,.006],[.050,.136,.002,.031,.011],[.046,.116,-.048,.028,.010],[.026,.102,-.100,.016,.006],[.010,.094,-.150,.004,.002]],
 cuerpo:(u,a)=>{const l=lomo(a);if(u>.82&&(u>.90||l<.45))return mezcla('#d6dbd3','#bfc7bf',ruido(u*40|0,a*4|0));return l<-.05&&u>.34?mezcla('#cfd6cb','#b9c4b4',ruido(u*36|0,a*5|0)):mezcla('#63b54b','#4b9a3e',ruido(u*26|0,a*4|0)*.8)},cola:u=>u>.5?'#3f8f5c':'#58aa46',pico:()=>'#f0a868',ala:u=>u>.62?'#3a6fae':mezcla('#5cb046','#468f3a',ruido(u*22|0,2)),vuelo:(u,v)=>u>.45&&v>.25?'#3a6fae':mezcla('#66b84e','#4a9a3e',v)})
// Blanca y negra de lejos; de cerca, el ala es azul y la cola, verde y morada según le da la luz.
const urraca=()=>ave('Urraca',{escala:1,talla:.30,envergadura:.29,cuerda:.150,alto:.150,eje:.150,cara:.027,cabecea:.020,hondo:.13,zanca:.090,cadera:.112,patasZ:.006,ancas:.024,pataR:.0046,dedos:.010,hombro:.052,colaL:.262,colaA:.023,colaP:.42,ojoX:.0258,ojoY:.0090,ojoZ:.013,ojoR:.0074,aro:'#6d6a8c',patas:'#22212a',punta:4.2,plumas:17,
 B:[[.146,-.104,.015],[.146,-.066,.040,.038],[.148,-.012,.053,.050],[.170,.042,.047,.046],[.204,.066,.031],[.231,.078,.0310,.0300],[.229,.104,.0160,.0155]],P:[[0,.000,.0092,.0100],[-.0005,.013,.0074,.0088],[-.003,.025,.0050,.0064],[-.008,.035,.0014]],A:[[.030,.186,.034,.012,.004],[.0490,.178,.004,.030,.009],[.0475,.165,-.050,.029,.009],[.026,.161,-.106,.016,.006],[.010,.161,-.152,.005,.002]],
 cuerpo:(u,a)=>{const l=lomo(a);if(u>.24&&u<.56&&l<.42-(u-.3)*.5)return mezcla('#fdfcf6','#e8e8e2',ruido(u*30|0,a*4|0)*.6);if(u>.10&&u<.24&&l>.1)return '#f4f3ee';return mezcla('#14151b','#242740',ruido(u*30|0,a*5|0)*.45+max(0,l)*.15)},
 cola:(u,a)=>u>.92?'#1b1c26':mezcla(u<.55?'#1c5550':'#2f3a78','#4a2f6a',u*.8*(.6+.4*sin(a*3))),pico:()=>'#1a1920',ala:(u,a)=>u>.07&&u<.46&&cos(a)>.10+abs(u-.26)*1.3?mezcla('#fdfcf6','#e6e7e4',ruido(u*20|0,1)*.7):u<.46?'#191a22':mezcla('#1f5b9a','#2a7fae',ruido(u*24|0,a*2|0)),vuelo:(u,v)=>u>.66?(v>.16&&v<.80&&((u*40|0)%4)?'#fdfcf6':'#181922'):v<.30?(u<.30?'#fdfcf6':'#20222e'):mezcla('#1f5b9a','#2a86b4',v)})
export const gorrion=()=>ave('Gorrión',{escala:.62,talla:.12,envergadura:.17,cuerda:.120,alto:.100,eje:.100,cara:.022,cabecea:.010,hondo:.08,zanca:.050,cadera:.070,patasZ:.010,ancas:.024,pataR:.0045,dedos:.008,hombro:.048,colaL:.095,colaA:.022,colaP:1,ojoX:.0280,ojoY:.006,ojoZ:.012,ojoR:.0070,patas:'#b98a6a',punta:4,plumas:14,
 B:[[.088,-.080,.016],[.094,-.055,.036,.034],[.102,-.014,.052,.050],[.124,.024,.048,.047],[.150,.040,.036],[.170,.048,.036,.034],[.166,.070,.020,.019]],P:[[0,-.002,.0120,.0120],[0,.010,.0090,.0095],[-.002,.020,.0050],[-.003,.028,.0012]],A:[[.034,.128,.028,.016,.006],[.053,.122,.002,.031,.011],[.048,.104,-.045,.026,.010],[.028,.094,-.086,.014,.006],[.012,.090,-.120,.004,.002]],
 cuerpo:(u,a)=>{const l=lomo(a);if(u>.78)return l>.55?'#8b8f98':l<-.2?'#3a2f2c':'#e8dccb';return l<0?'#e4d8c6':(((a*7|0)+(u*9|0))%3===0?'#4a3428':'#a4683a')},cola:()=>'#6a4a34',pico:()=>'#4a4038',ala:u=>((u*12|0)%2?'#8a5a34':'#5a3c28'),vuelo:(u,v)=>v>.6?'#5a3c28':'#9a6638'})

// ── Cangrejo ──
function cangrejo(){
 const rojo=(u,a)=>lomo(a)<-.3?'#f6d7ab':mezcla('#dd6338','#b8431f',ruido(u*14|0,a*3|0)*.8)
 const c=crearCarne('Cangrejo',{tubos:[{id:'cuerpo',k:5,n:20,m:16,puntas:[.22,.22],pinta:rojo},...[-1,1].flatMap(s=>[...[0,1,2].map(i=>({id:'p'+s+i,k:5,n:14,m:6,puntas:[0,.06],pinta:u=>u>.72?'#f0b58a':'#cf5630'})),{id:'brazo'+s,k:4,n:12,m:8,puntas:[0,.1],pinta:()=>'#d95d34'},{id:'pinza'+s,k:4,n:12,m:9,puntas:[.25,.05],pinta:u=>u>.72?'#fff0d8':'#e36a3c'},{id:'dedo'+s,k:3,n:8,m:7,puntas:[.1,.06],pinta:u=>u>.6?'#fff0d8':'#d95d34'},{id:'tallo'+s,k:2,n:4,m:6,puntas:[0,0],pinta:()=>'#e88a5c'}])],
  bolas:[{id:'oD',pinta:ojo()},{id:'oI',pinta:ojo()}]},{roza:.42,radio:.25})
 return {carne:c,talla:.10,pose(s){
  const v=s.v,am=s.alerta||0,f=s.paso,hun=s.entierra||0,y=.024+.003*sin(s.t*2.4)+.010*am-.040*hun+.004*v*sin(f*TAU*2),d=s.lado||1
  c.tubo('cuerpo',[[-.046,y,-.002,.012,.006,.006],[-.030,y+.002,0,.030,.015,.010],[0,y+.003,0,.036,.0185,.011],[.030,y+.002,0,.030,.015,.010],[.046,y,-.002,.012,.006,.006]],[0,0,-1])
  for(const q of [-1,1]){
   for(let i=0;i<3;i++){const z=-.024+i*.018,[dx,al]=pisa(f*d+(i%2?.5:0)+(q>0?.5:0),.030*v,.014*v),b=[q*.034,y,z*.8],p=[q*(.086-.006*abs(i-1))+dx,max(-.03,al-.03*hun),z*1.9-.004],k=[mz(b[0],p[0],.52),y+.022+.006*am-.02*hun,mz(b[2],p[2],.5)];c.tubo('p'+q+i,[con(b,.0062),con([mz(b[0],k[0],.6),mz(b[1],k[1],.75),mz(b[2],k[2],.6)],.0058),con(k,.0050),con([mz(k[0],p[0],.6),mz(k[1],p[1],.55),mz(k[2],p[2],.6)],.0036),con(p,.0010)])}
   const gr=q>0?1.18:.92,ab=.10+.55*(s.pinza?max(0,sin(s.t*9+q))*s.pinza:0)+.18*am,le=am*(.030+.006*sin(s.t*5+q*1.4)),co=(s.come||0)*max(0,sin(s.t*3.2+q*1.6)),b=[q*.028,y+.003,.022],k=[q*(.060-.012*co),y+.010+le*.6,.038],m=[q*(.050-.030*co),y+.006+le*1.5+.010*co,.058-.012*co],g=q*(-.55-.5*co)*(1-.6*am)-q*.0,up=.25+.95*am,dir=[sin(g)*cos(up),sin(up),cos(g)*cos(up)],la=[cos(g),0,-sin(g)]
   c.tubo('brazo'+q,[con(b,.0070),con([mz(b[0],k[0],.6),mz(b[1],k[1],.6)+.004,mz(b[2],k[2],.6)],.0066),con(k,.0068),con(m,.0060)])
   const pt=(t,l,al=0)=>[m[0]+dir[0]*t*gr+la[0]*l*gr,m[1]+dir[1]*t*gr+al*gr,m[2]+dir[2]*t*gr+la[2]*l*gr]
   c.tubo('pinza'+q,[con(pt(0,0),.0075*gr,.0062*gr),con(pt(.014,-q*.001),.0150*gr,.0105*gr),con(pt(.030,q*.006),.0082*gr,.0062*gr),con(pt(.046,q*.001),.0013*gr)],la);const e=-q*(.006+.020*ab);c.tubo('dedo'+q,[con(pt(.018,-q*.007),.0058*gr,.0048*gr),con(pt(.032,e-q*.004),.0042*gr,.0036*gr),con(pt(.044,e*.7),.0010*gr)],la)
   const ey=y+.030-.018*(s.parpa||0)-.012*hun,ex=q*.0125+.002*sin(s.t*1.7+q)+(s.mira||0)*.006;c.tubo('tallo'+q,[[q*.0115,y+.010,.024,.0030],[ex,ey,.029,.0026]]);c.bola(q<0?'oD':'oI',ex,ey+.003,.030,.0066)}
  c.amolda()}}
}

// ── Erizo ──
function erizo(){
 const pu=[];for(let i=0;i<230;i++){const u=.03+.60*pow(fr(i*.6180),.9),a=-.34+(PI+.68)*fr(i*.7548+.13);pu.push([u,a,.021+.008*ruido(i,2),.0040,mezcla('#5a4334','#7a5c44',ruido(i,5)),'#f3e3c6',.62+.25*ruido(i,7)])}
 const pu2=[];for(let i=0;i<110;i++)pu2.push([.60+.39*fr(i*.618),-.75+(PI+1.5)*fr(i*.7548+.4),.024+.008*ruido(i,2),.0048,mezcla('#5a4334','#7a5c44',ruido(i,5)),'#f3e3c6',.25*ruido(i,7)-.1])
 const c=crearCarne('Erizo',{tubos:[{id:'cuerpo',k:7,n:34,m:18,puntas:[.1,.03],pinta:(u,a)=>u>.62?mezcla('#e6c39a','#c99c70',ruido(u*30|0,a*3|0)*.6):lomo(a)>-.35?'#4c392e':'#d9b48c'},...[0,1,2,3].map(i=>({id:'p'+i,k:3,n:7,m:7,puntas:[0,.2],pinta:()=>'#b98a66'})),...[-1,1].map(s=>({id:'oreja'+s,k:2,n:6,m:8,puntas:[0,.6],pinta:()=>'#c4926a'}))],bolas:[{id:'oD',pinta:ojo()},{id:'oI',pinta:ojo()},{id:'nariz',n:8,pinta:(x,y,z)=>y>.5&&z>.2?'#7a6a72':'#1e181c'}],puas:[{id:'pua',tubo:'cuerpo',lista:pu},{id:'pua2',tubo:'cuerpo',lista:pu2}]},{roza:.9,radio:.3})
 const A=[[.030,-.082,.016],[.046,-.060,.042],[.054,-.016,.054],[.050,.026,.045],[.040,.056,.028],[.032,.082,.0145],[.031,.104,.0062]],B=[[.034,-.040,.022],[.044,-.040,.045],[.056,-.012,.056],[.056,.018,.054],[.046,.040,.040],[.034,.040,.022],[.030,.030,.012]]
 return {carne:c,talla:.15,pose(s){
  const b=sv(s.bola||0),v=s.v*(1-b),f=s.paso,g=(s.mira||0)*(1-b),h=(s.alza||0)*(1-b),os=(1-b)*(1-v)*.004*sin(s.t*11)*(s.husmea??1),L=A.map((q,i)=>{const w=B[i],k=i>3?(i-3)/3:0,z=mz(q[1],w[1],b),y=mz(q[0],w[0],b)+.0025*v*sin(f*TAU*2)+.0012*sin(s.t*(b?5:2.6));return [k*sin(g)*.050+(i>4?os:0),y+k*h*.05,z-(1-cos(g))*k*.03,mz(q[2],w[2],b)*(1+.012*sin(s.t*(b?5:2.6)))]});c.tubo('cuerpo',L.map(q=>[...q,q[3]*.94,q[3]*.86]))
  for(let i=0;i<4;i++){const q=i%2?1:-1,tr=i>1,[dz,al]=pisa(f+(i===0||i===3?0:.5),.044*v,.012*v),z=(tr?-.034:.030)*(1-.5*b);c.tubo('p'+i,[[q*.026,.026,z,.012],[q*.029,.012+al,z+dz*.6,.0088],[q*.029,.005+al+b*.012,z+dz+.008,.0092,.0050]].map(o=>{const k=1-b*.9;return [o[0]*(1-.3*b),o[1]+b*.02,o[2],o[3]*k,(o[4]||o[3])*k]}))}
  const H=L[4],n=L[6],k=1-b*.85;for(const q of [-1,1]){c.tubo('oreja'+q,[[H[0]+q*.017,H[1]+.020,H[2]-.006,.0085*k,.0045*k],[H[0]+q*.022,H[1]+.033,H[2]-.008,.0090*k,.0035*k]]);const e=L[5];c.bola(q<0?'oD':'oI',e[0]+q*.0112,e[1]+.0085,e[2]-.004,.0052*k,1-.9*(s.parpa||0),g)}
  c.bola('nariz',n[0],n[1]+.001,n[2]+.002,.0068*k,.9);c.pua('pua',{tumba:mz(.12-.10*v,-.34,b),k:mz(1,1.12,b)});c.pua('pua2',{k:max(.001,sv(b*1.5-.5))});c.amolda()}}
}

// ── Mariposa ──
const MARIPOSAS=[['#f07a34','#ffb04a','#2c1e22','#ffffff'],['#ffdc48','#fff2a4','#a86a26','#f0913a'],['#fbfbf4','#ffffff','#4a4650','#cfd4dc'],['#5aa6e8','#a4d2fa','#2a3a5c','#ffffff']]
function mariposa(k=0){
 const [base,claro,borde,punto]=MARIPOSAS[k%4],G=PI/180
 const alaS=(u,v)=>{const th=mz(-12,70,v),R=.041*(1+.36*exp(-pow((th-46)/20,2))-.10*exp(-pow((th-8)/14,2)))*(1+.012*sin(th*.9));return [cos(th*G)*R*u,sin(th*G)*R*u]},alaI=(u,v)=>{const th=mz(-88,-4,v),R=.035*(1+.10*sin((th+88)/84*PI)+.045*abs(sin(th*.115)));return [cos(th*G)*R*u,sin(th*G)*R*u]}
 const pS=(u,v)=>u>.90?borde:u>.80?((v*9|0)%2?punto:borde):hypot(u-.60,(v-.70)*1.5)<.12?borde:hypot(u-.60,(v-.70)*1.5)<.19&&k===0?punto:abs(fr(v*5)-.5)>.46?mezcla(base,borde,.45):mezcla(claro,base,u*1.3),pI=(u,v)=>u>.90?borde:hypot(u-.62,(v-.5)*1.4)<.11?(k===0?'#4a78c8':borde):hypot(u-.62,(v-.5)*1.4)<.18&&k===0?borde:mezcla(claro,base,.3+u*.7)
 const c=crearCarne('Mariposa',{tubos:[{id:'cuerpo',k:5,n:18,m:8,puntas:[.1,.12],pinta:u=>(u*16|0)%2?mezcla(borde,'#6a5444',.5):borde},...[-1,1].map(s=>({id:'an'+s,k:3,n:7,m:5,puntas:[0,.1],pinta:()=>borde}))],bolas:[{id:'oD',n:8,pinta:ojo()},{id:'oI',n:8,pinta:ojo()}],laminas:[-1,1].flatMap(s=>[{s,id:'S'+s,nu:16,nv:30,forma:alaS,pinta:pS},{s,id:'I'+s,nu:14,nv:28,forma:alaI,pinta:pI}])},{roza:.7,radio:.2})
 return {carne:c,talla:.09,pose(s){const W=s.vuela??1,q=W>.5?mz(-.35,1.32,.5+.5*sin(s.fase||0)):mz(.18,1.46,.5+.5*sin(s.t*1.5+sin(s.t*.4)*2)),in_=mz(.10,.35,W),y=.022
  c.tubo('cuerpo',[[0,y-.010-.014*in_,-.030,.0020],[0,y-.004-.004*in_,-.014,.0036],[0,y,0,.0046],[0,y+.003,.009,.0040],[0,y+.004,.015,.0026]])
  for(const e of [-1,1]){c.tubo('an'+e,[[e*.0014,y+.006,.015,.0007],[e*.007,y+.018,.024,.0006],[e*.012,y+.024,.036,.0015]]);c.bola(e<0?'oD':'oI',e*.0024,y+.0045,.0150,.0022)
   const at=.10*sin((s.fase||0)-.9)*W;c.lamina('S'+e,{x:e*.002,y:y+.003,z:.004,s:e,alza:q,curva:.10*cos((s.fase||0))*W,barre:0,cabecea:-in_*.5});c.lamina('I'+e,{x:e*.002,y:y+.0022,z:-.002,s:e,alza:q*.94+at,curva:0,cabecea:-in_*.5})}c.amolda()}}
}

// ── Libélula ──
function libelula(){
 const ala=(u,v)=>[.060*u,(.5-v)*.0145*(.55+.75*sin(min(1,u*1.08)*PI*.62))*sqrt(max(0,1-pow(u,9)))],p=(u,v)=>u>.80&&u<.90&&v<.4?'#22404e':abs(fr(u*7)-.5)>.46||abs(v-.35)<.09?'#9cc8d6':'#e6f6fb'
 const c=crearCarne('Libélula',{tubos:[{id:'cuerpo',k:6,n:30,m:9,puntas:[.02,.06],pinta:u=>u<.74?((u*22|0)%3===0?'#173b4c':'#1fa8c4'):'#1c6f8c'},...[-1,1].flatMap(s=>[0,1,2].map(i=>({id:'p'+s+i,k:3,n:5,m:4,puntas:[0,0],pinta:()=>'#1e2a34'})))],bolas:[{id:'oD',pinta:ojo('#2a8c6a','#2a8c6a')},{id:'oI',pinta:ojo('#2a8c6a','#2a8c6a')}],laminas:[-1,1].flatMap(s=>[0,1].map(i=>({s,id:'a'+s+i,nu:16,nv:3,forma:ala,pinta:p})))},{roza:.3,radio:.2})
 return {carne:c,talla:.09,pose(s){const y=.03,cu=.010*sin(s.t*2.2),W=s.vuela??1
  c.tubo('cuerpo',[[cu,y-.004+(s.dobla||0)*.02,-.080,.0022],[cu*.5,y-.001,-.052,.0024],[0,y+.001,-.026,.0028],[0,y+.002,-.006,.0055,.0062],[0,y+.002,.007,.0062,.0070],[0,y+.002,.015,.0030]])
  for(const q of [-1,1]){c.bola(q<0?'oD':'oI',q*.0042,y+.0045,.0165,.0054);for(let i=0;i<2;i++)c.lamina('a'+q+i,{x:q*.003,y:y+.007,z:.004-i*.009,s:q,k:1,alza:W>.5?.10+.30*sin((s.fase||0)+(i?PI:0)):.06-i*.03,barre:i?-.16:.10,curva:.03});for(let i=0;i<3;i++)c.tubo('p'+q+i,[[q*.003,y-.003,.006-i*.004,.0008],[q*.009,y-.012,.010-i*.007,.0007],[q*.007,y-.020*(1-W*.35),.008-i*.007,.0005]])}c.amolda()}}
}

// ── Caracol ──
function caracol(){
 const NC=16,c=crearCarne('Caracol',{tubos:[{id:'pie',k:7,n:26,m:14,puntas:[.12,.10],pinta:(u,a)=>lomo(a)<-.2?'#e7cfa4':mezcla('#c39a6c','#a57c52',ruido(u*34|0,a*5|0)*.8)},{id:'concha',k:NC,n:84,m:16,puntas:[.03,0],pinta:(u,a)=>{const b=fr(a/TAU*3+.1);return u>.985?'#fff3dc':((u*46|0)%5===0?.35:0)+(b<.36?1:0)>.9?'#7a4a2a':mezcla('#e8bd80','#cf9a5c',ruido(u*60|0,a*2|0)*.7)}},...[-1,1].flatMap(s=>[{id:'tl'+s,k:3,n:8,m:7,puntas:[0,.1],pinta:()=>'#cfa87c'},{id:'tc'+s,k:2,n:5,m:6,puntas:[0,.3],pinta:()=>'#cfa87c'}])],bolas:[{id:'oD',n:8,pinta:ojo()},{id:'oI',n:8,pinta:ojo()}]},{roza:.45,radio:.25})
 return {carne:c,talla:.10,pose(s){const v=s.v,e=1-(s.esconde||0),on=i=>.0028*v*sin(s.t*3.4-i*1.3),g=(s.mira||0)*e,L=[[0,.0035,-.058,.0045,.0028],[0,.0055+on(1)*.4,-.034,.0115,.0060],[0,.0090,-.008,.0165,.0095],[0,.0095,.018,.0160,.0098],[0,.0110+.004*e,.036,.0125,.0100],[sin(g)*.014,.0200+.012*e+.003*sin(s.t*1.1),.052*mz(.72,1,e),.0098,.0088],[sin(g)*.024,.0185+.012*e+.003*sin(s.t*1.1),.062*mz(.70,1,e),.0070,.0062]].map(q=>[q[0],q[1],q[2],q[3],q[4],q[4]*.9]);c.tubo('pie',L)
  const ca=.050*sin(s.t*1.5)*v+.03*sin(s.t*.7),cx=0,cy=.0500,cz=-.010,N=[];for(let i=0;i<NC;i++){const u=i/(NC-1),a=u*2.35*TAU+.9,r=.0045+.0275*pow(u,1.35),R=.0035+.0205*pow(u,1.25),x=(1-u)*.0165-.001;const Y=cy+sin(a)*r-.0,Z=cz-cos(a)*r;const dy=Y-.010,dz=Z-cz;N.push([x+dy*ca*.5,.010+dy*cos(ca)-dz*sin(ca),cz+dz*cos(ca)+dy*sin(ca),R,R*.96])}c.tubo('concha',N,[1,0,0])
  const h=L[5];for(const q of [-1,1]){const l=e*(1-.8*(q>0?s.tocaI||0:s.tocaD||0)),b=.0035*sin(s.t*1.9+q*1.1);const p=[h[0]+q*(.0105*l+.004)+b*l,h[1]+.006+.0275*l,h[2]+.006+.010*l];c.tubo('tl'+q,[[h[0]+q*.0040,h[1]+.005,h[2]+.004,.0028],[h[0]+q*(.007),h[1]+.006+.013*l,h[2]+.006+.004*l,.0021],[...p,.0019]]);c.bola(q<0?'oD':'oI',p[0],p[1]+.001,p[2],.0036*mz(.4,1,l));c.tubo('tc'+q,[[h[0]+q*.0040,h[1]-.003,h[2]+.010,.0022],[h[0]+q*.0080,h[1]-.006,h[2]+.010+.010*l,.0015]])}c.amolda()}}
}

// ── Rana ──
function rana(){
 const verde=(u,a)=>{const l=lomo(a);return l<-.25?'#eef0c0':abs(l-.42)<.10?'#d9e27a':ruido(u*13|0,a*2.4|0)>.80?'#3e6b2c':mezcla('#79b447','#5a9438',ruido(u*28|0,a*5|0))}
 const c=crearCarne('Rana',{tubos:[{id:'cuerpo',k:6,n:26,m:18,puntas:[.10,.16],pinta:verde},...[-1,1].flatMap(s=>[{id:'tras'+s,k:6,n:24,m:9,puntas:[.04,.05],pinta:u=>((u*12|0)%4===0?'#4a7c30':'#6ca840')},{id:'del'+s,k:4,n:12,m:8,puntas:[0,.08],pinta:()=>'#76b045'}])],bolas:[{id:'oD',n:14,pinta:(x,y,z)=>x*.35+y*.72+z*.58>.94?'#ffffff':abs(y-.05)<.24&&z>.15?'#17141c':'#eac24a'},{id:'oI',n:14,pinta:(x,y,z)=>x*.35+y*.72+z*.58>.94?'#ffffff':abs(y-.05)<.24&&z>.15?'#17141c':'#eac24a'},{id:'saco',n:14,pinta:()=>'#f6f2cf'}]},{roza:.34,radio:.3})
 return {carne:c,talla:.11,pose(s){const j=s.salto||0,k=s.carga||0,cr=s.canta||0,la=.0016*sin(s.t*14),y=-.010*k+.0008*sin(s.t*3),st=1+.24*j,L=[[0,.020+y+.010*j,-.044*st,.011],[0,.032+y+.006*j,-.026*st,.029,.021],[0,.040+y,0,.0355,.0255],[0,.046+y,.026*st,.0335,.0215],[0,.046+y,.043*st,.0245,.0130],[0,.0440+y,.053*st,.0110,.0065]].map(q=>[...q.slice(0,4),q[4]??q[3],(q[4]??q[3])*.94+la]);c.tubo('cuerpo',L)
  for(const q of [-1,1]){const hi=[q*.021,.028+y,-.024*st],A_=[hi,[q*.050,.036+y,.012],[q*.049,.022+y*.6,-.012],[q*.040,.008,-.038],[q*.056,.0035,-.004],[q*.066,.0025,.020]],B_=[hi,[q*.034,.026,-.052],[q*.037,.022,-.074],[q*.036,.017,-.100],[q*.040,.011,-.126],[q*.046,.007,-.150]],R=[.0120,.0112,.0088,.0056,.0062,.0095],H=[.0120,.0108,.0084,.0050,.0032,.0018];c.tubo('tras'+q,A_.map((a,i)=>[mz(a[0],B_[i][0],j),mz(a[1],B_[i][1],j),mz(a[2],B_[i][2],j),R[i],H[i]]))
   const sh=[q*.0265,.034+y,.022*st],pi=[mz(q*.036,q*.020,j),mz(.004,.022,j),mz(.036,-.004,j)];c.tubo('del'+q,[con(sh,.0086),con(codo(sh,pi,1,q*.009,-.002,-.006),.0066),con(pi,.0050),con([pi[0]+q*.005,pi[1]-.0015,pi[2]+.012*(1-2*j)],.0082,.0022)]);const ce=max(s.parpa||0,cr*.0);c.bola(q<0?'oD':'oI',q*.0200,.0645+y-.0125*ce,.022*st,.0118,1-.35*ce,q*.55)}
  c.bola('saco',0,.034+y-.006*cr,.040*st+.006*cr,.004+.0215*cr,.92);c.amolda()}}
}

// ── Murciélago ──
function murcielago(){
 const ala=(u,v)=>{const x=.105*u,le=.020*sin(min(1,u*1.7)*PI*.5)-.030*max(0,u-.5),fo=.052*(1-.55*u)*(1-.42*abs(sin(u*PI*3)))*sqrt(max(0,1-pow(u,8)));return [x,le-v*(fo+.004)]}
 const c=crearCarne('Murciélago',{tubos:[{id:'cuerpo',k:5,n:18,m:12,puntas:[.14,.16],pinta:(u,a)=>lomo(a)<-.3?'#a88a7c':mezcla('#7a5a4c','#5a4038',ruido(u*22|0,a*5|0))},...[-1,1].map(s=>({id:'oreja'+s,k:3,n:7,m:8,puntas:[0,.15],pinta:u=>u<.5?'#6a4c42':'#8f6a5e'}))],bolas:[{id:'oD',n:8,pinta:ojo()},{id:'oI',n:8,pinta:ojo()}],laminas:[-1,1].map(s=>({s,id:'ala'+s,nu:24,nv:5,forma:ala,pinta:(u,v)=>v<.12||abs(fr(u*3+.02)-.0)<.07?'#4a343a':mezcla('#7d5a62','#5e434c',v)}))},{roza:.85,radio:.25})
 return {carne:c,talla:.12,pose(s){const f=s.fase||0,al=.18+.92*sin(f),y=.03+.010*sin(f+PI);c.tubo('cuerpo',[[0,y-.004,-.032,.007],[0,y,-.016,.0125],[0,y+.002,.004,.0145],[0,y+.006,.018,.0120],[0,y+.004,.029,.0060]]);for(const q of [-1,1]){c.tubo('oreja'+q,[[q*.007,y+.014,.018,.0062,.0035],[q*.010,y+.024,.017,.0066,.0030],[q*.012,y+.034,.014,.0010]]);c.bola(q<0?'oD':'oI',q*.0062,y+.0095,.0265,.0030);c.lamina('ala'+q,{x:q*.009,y:y+.004,z:.006,s:q,k:1,alza:al,curva:-.75*(.5+.5*sin(f-1.3)),codo:.040,barre:-.12*cos(f),cabecea:-.1})}c.amolda()}}
}

// ── Saltamontes ── De alas azules (Oedipoda): en el suelo, pardo como la hierba seca; en el aire, el azul.
function saltamontes(){
 const G=PI/180,tierra=(u,a)=>{const l=lomo(a),m=ruido(u*40|0,a*3|0);if(u>.90)return l<-.1?'#e9cfa0':mezcla('#c79a62','#a3743f',m);if(l<-.35)return '#e6cd9e';if(u>.56)return abs(costado(a)-.62)<.13&&l>0?'#ead2a2':mezcla('#9a6c3e','#7a5230',m);return (u*15|0)%3===0?'#6d4a2e':mezcla('#c4965c','#a87a46',m)}
 const elitro=(u,v)=>[.046*u,(.5-v)*.0126*(.62+.46*sin(min(1,u*1.15)*PI*.5))*sqrt(max(0,1-pow(u,7)))],pE=(u,v)=>abs(u-.34)<.085||abs(u-.66)<.075?mezcla('#5a3e28','#74502f',ruido(u*30|0,v*4|0)):mezcla('#c69a62','#ad8048',ruido(u*34|0,v*5|0))
 const ala=(u,v)=>{const th=mz(-104,14,v),R=.041*(1+.035*sin(v*PI*9))*(1-.12*exp(-pow((v-.5)/.3,2)));return [cos(th*G)*R*u,sin(th*G)*R*u]},pA=(u,v)=>u>.84?'#d9e2d6':u>.60?mezcla('#262f49','#39466a',ruido(v*16|0,u*9|0)):abs(fr(v*9)-.5)>.45?'#1f86b8':mezcla('#2fb4e8','#86e0f4',u*1.1)
 const muslo=(u,a)=>u>.90?'#3a2a20':(u*8.4-abs(sin(a))*1.1+9|0)%2?'#74502f':'#cda26a'
 const c=crearCarne('Saltamontes',{tubos:[{id:'cuerpo',k:7,n:34,m:13,puntas:[.05,.10],pinta:tierra},...[-1,1].flatMap(s=>[{id:'fem'+s,k:4,n:16,m:9,puntas:[.05,.08],pinta:muslo},{id:'tib'+s,k:4,n:12,m:6,puntas:[0,.05],pinta:u=>u<.14?'#f0dfb6':u>.72?'#c9a878':'#5f9cba'},{id:'an'+s,k:3,n:12,m:5,puntas:[0,.06],pinta:u=>(u*9|0)%2?'#4a3424':'#c9a06c'},...[0,1].map(i=>({id:'p'+s+i,k:4,n:10,m:5,puntas:[0,.05],pinta:u=>(u*7|0)%2?'#8a6038':'#c69a62'}))])],
  bolas:[{id:'oD',n:10,pinta:ojo('#4a2c22')},{id:'oI',n:10,pinta:ojo('#4a2c22')}],laminas:[-1,1].flatMap(s=>[{s,id:'E'+s,nu:14,nv:4,forma:elitro,pinta:pE},{s,id:'A'+s,nu:14,nv:20,forma:ala,pinta:pA}])},{roza:.62,radio:.16})
 return {carne:c,talla:.085,pose(s){
  const j=s.salto||0,k=s.carga||0,W=s.abre||0,f=s.fase||0,ca=s.canta||0,re=.0005*sin(s.t*7)*(1-j),y=.0150-.0052*k*(1-j)+.004*j+re,al=.0030*k*(1-j),m=(s.mira||0)*.004
  const L=[[0,y-.0042-al,-.041,.0020,.0022],[0,y-.0022-al*.6,-.027,.0050,.0050],[0,y-.0002,-.011,.0068,.0066,.0072],[0,y+.0014,.004,.0076,.0082,.0084],[0,y+.0026+al*.5,.0140,.0070,.0084,.0074],[m,y+.0020+al,.0228,.0064,.0068,.0084],[m*1.4,y-.0034+al,.0272,.0044,.0044,.0050]];c.tubo('cuerpo',L)
  for(const q of [-1,1]){
   const roce=ca*.0040*sin(s.t*66+q*.7),H=[q*.0074,y+.0004,.001],K0=[q*.0125,y+.0170+.0030*k+roce,-.0290],K1=[q*.0088,y-.0070,-.0330],T0=[q*.0128,.0014,mz(-.0165,-.0070,k)],T1=[q*.0078,y-.0165,-.0640],D0=[q*.0150,.0009,mz(-.0080,.0015,k)],D1=[q*.0078,y-.0205,-.0740],z=(a,b)=>a.map((v,i)=>mz(v,b[i],j)),Q=z(K0,K1),P=z(T0,T1),D=z(D0,D1),en=(a,b,t)=>a.map((v,i)=>mz(v,b[i],t))
   c.tubo('fem'+q,[[...H,.0034,.0038],[...en(H,Q,.28),.0046,.0068],[...en(H,Q,.68),.0032,.0044],[...Q,.0023,.0027]]);c.tubo('tib'+q,[con(Q,.0017),con(en(Q,P,.5),.0013),con(P,.0013),con(D,.0010)])
   for(let i=0;i<2;i++){const h=[q*.0058,y-.0024,.0135-i*.0100],r=[q*(.0135+i*.001),mz(y+.0050-.002*k,y-.0060,j),.0195-i*.0170],pi=[q*mz(.0175,.0085,j),mz(.0007,y-.0125,j),mz(.0270-i*.0270,.0120-i*.0120,j)];c.tubo('p'+q+i,[con(h,.0017),con(en(h,r,.6),.0014),con(r,.0013),con(pi,.0008)])}
   const o=.0022*sin(s.t*2.3+q*1.7)+.0016*sin(s.t*5.1+q),b=j*.012;c.tubo('an'+q,[[q*.0024+m,y+.0088+al,.0262,.0010],[q*.0066+m,y+.0165+al+o-b*.4,.0360-b*.5,.0008],[q*.0118+m,y+.0205+al+o*2-b*.7,.0465-b*1.6,.0010]])
   c.bola(q<0?'oD':'oI',q*.0056+m,y+.0062+al,.0226,.0034,1.2)
   const bate=sin(f+q*.12);c.lamina('E'+q,{x:q*mz(.0033,.0056,W),y:y+mz(.0056,.0078,W),z:.0085,alza:mz(-1.06,.42+.24*bate,W),barre:mz(1.535,.02,W),curva:0,cabecea:mz(0,-.05,W)});c.lamina('A'+q,{x:q*.0046,y:y+.0062,z:-.0005,k:.02+.98*W,alza:mz(-.4,.18+.62*bate,W),barre:mz(.7,-.05,W),curva:.16*cos(f)*W,cabecea:-.06*W})}
  c.amolda()}}
}
export const HACER={lagartija,ardilla,abubilla,cotorra,gaviota,cangrejo,erizo,mariposa,libelula,caracol,rana,murcielago,urraca,saltamontes}
