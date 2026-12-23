// Los perros del camping. Un mismo cuerpo blando con las medidas de cada raza: anda, trota, corre, se sienta,
// se tumba, invita a jugar, huele, se sacude y se pone panza arriba. Añadir un perro es añadir una línea a RAZAS.
import {crearCarne,Cadena} from './carne.js'
import {TAU,sv,mz,lim,fr,ruido,mezcla,lomo,gira,con,pisa} from './util.js'
const {sin,cos,min,max,abs,PI,exp,hypot}=Math
const NEGRO='#26232a',ROSA='#e8929a'
// Manto: (u a lo largo, ang alrededor) → color. Cabeza igual, con u de la nuca a la trufa.
const mota=(u,a,k=1)=>ruido(u*30*k|0,a*5*k|0)
export const RAZAS={
 // Terrier blanco: patas cortas, barbas y dos orejas de punta.
 copito:{nombre:'Copito',h:.172,L:.255,R:.080,w:.050,c:.072,hl:.036,hr:.037,cuello:.030,pata:.0225,oreja:'punta',ot:1,cola:'zanahoria',ct:.105,cr:.018,collar:'#d6424f',brio:1.25,voz:1.35,
  cuerpo:(u,a)=>mezcla('#fbf8f0','#e9e0cf',(lomo(a)<-.3?.7:.15)+.25*mota(u,a)),cara:(u,a)=>mezcla('#fdfbf5','#ece3d3',.2+.3*mota(u,a)),patas:u=>u>.86?'#efe7d8':'#fbf8f0',orejas:(u,d)=>d?'#f0b9b0':'#fbf7ee',punta:'#fbf8f0',
  pelo:{n:190,l:.046,g:.0185,vuelo:.55,c:[['#ece3d2','#fffdf8'],['#f1e9da','#ffffff'],['#e6dccb','#fbf7ee']],falda:1.35},barba:{n:130,l:.034,g:.0135,vuelo:.75,c:[['#efe6d6','#ffffff'],['#f3ecdf','#fffdf8']]}},
 // Salchicha: largo como un día sin pan.
 fuet:{nombre:'Fuet',h:.128,L:.455,R:.064,w:.040,c:.056,hl:.072,hr:.026,cuello:.030,pata:.0190,oreja:'caida',ot:1.18,cola:'fina',ct:.190,cr:.0135,collar:'#2f8fc4',brio:1.15,voz:1.1,
  cuerpo:(u,a)=>lomo(a)<-.62&&u>.72?'#c98a4f':mezcla('#8d4a28','#6f3620',(lomo(a)>.4?.7:.1)+.3*mota(u,a)),cara:(u,a)=>u>.66&&lomo(a)<.35?'#cf9257':lomo(a)<-.45?'#c98a4f':mezcla('#8d4a28','#713821',.4*mota(u,a)),patas:u=>u>.58?'#cf9257':'#8d4a28',orejas:()=>'#64301c',punta:'#8d4a28',cejas:'#d89c60'},
 // Labradora color miel, tranquila.
 canela:{nombre:'Canela',h:.305,L:.420,R:.100,w:.060,c:.080,hl:.062,hr:.043,cuello:.062,pata:.0285,oreja:'caida',ot:.82,cola:'nutria',ct:.265,cr:.024,collar:'#3f9d5a',brio:.85,voz:.72,
  cuerpo:(u,a)=>mezcla('#e6b968','#f4dda6',(lomo(a)<-.2?.85:lomo(a)<.3?.3:0)+.18*mota(u,a)),cara:(u,a)=>mezcla('#e9bf72','#f5e0ad',(u>.6?.55:0)+(lomo(a)<-.2?.5:0)+.15*mota(u,a)),patas:u=>mezcla('#e6b968','#f4dda6',u),orejas:()=>'#cf9a4a',punta:'#e6b968'},
 // Trasto: de padre desconocido y madre muy suya. Una oreja sí y otra no.
 trasto:{nombre:'Trasto',h:.232,L:.315,R:.076,w:.047,c:.068,hl:.050,hr:.033,cuello:.045,pata:.0215,oreja:'mixta',ot:1,cola:'gancho',ct:.190,cr:.0165,collar:'#f0a72c',brio:1.2,voz:1.05,
  cuerpo:(u,a)=>lomo(a)<-.45||u>.80&&lomo(a)<.05?'#f4ede0':mezcla('#8f8276','#5f554e',(lomo(a)>.5?.8:.2)+.4*mota(u,a)),cara:(u,a)=>abs(cos(a))<.24&&lomo(a)>0&&u>.35||u>.74?'#f2eadb':lomo(a)<-.4?'#f2eadb':mezcla('#86796d','#5f554e',.3+.5*mota(u,a)),patas:u=>u>.66?'#f6f0e4':'#867a6e',orejas:(u,d)=>d?'#c9a39a':'#574d47',punta:'#f4ede0',cejas:'#cbbfae',
  pelo:{n:130,l:.040,g:.0165,vuelo:.62,c:[['#6a6058','#8d8177'],['#615750','#80746a'],['#746960','#978b80']],falda:1.2},barba:{n:64,l:.032,g:.0105,vuelo:.8,c:[['#dccfbc','#f7f0e3'],['#cfc2b0','#efe6d6']],solo:.55}},
 // Pelut, pastor catalán: un felpudo con patas.
 pelut:{nombre:'Pelut',h:.285,L:.370,R:.104,w:.062,c:.088,hl:.046,hr:.044,cuello:.042,pata:.0310,oreja:'caida',ot:.95,cola:'pluma',ct:.200,cr:.034,collar:'#7a5ab0',brio:.95,voz:.62,
  cuerpo:(u,a)=>mezcla('#b7935f','#6f5b48',(lomo(a)>.35?.75:.2)+.35*mota(u,a)),cara:(u,a)=>u>.70?mezcla('#d9c39a','#b7935f',.3*mota(u,a)):mezcla('#a98657','#6f5b48',.3+.5*mota(u,a)),patas:u=>mezcla('#a98657','#d9c39a',u),orejas:()=>'#5d4b3c',punta:'#8a7156',
  pelo:{n:230,l:.104,g:.0270,vuelo:.34,c:[['#8a6c47','#c19c66'],['#7f6342','#b48f5b'],['#94754d','#cba872'],['#86683f','#bb965f']],falda:1.25},barba:{n:128,l:.068,g:.0195,vuelo:.42,c:[['#97784f','#d0ae78'],['#8c6f49','#c5a26c']],flequillo:true}},
 // Beagle: la nariz primero y el resto detrás.
 bimba:{nombre:'Bimba',h:.222,L:.310,R:.078,w:.048,c:.066,hl:.052,hr:.034,cuello:.046,pata:.0225,oreja:'caida',ot:1.12,cola:'tiesa',ct:.175,cr:.0155,collar:'#e5503c',brio:1.1,voz:.95,
  cuerpo:(u,a)=>lomo(a)<-.30||u>.86?'#fbf6ea':lomo(a)>.10+.35*sin(u*7)&&u>.12&&u<.80?'#2f2a2c':'#c07a3c',cara:(u,a)=>u>.66||lomo(a)<-.42||abs(cos(a))<.20&&lomo(a)>0&&u>.40?'#fbf6ea':mezcla('#c17b3d','#a9652f',.4*mota(u,a)),patas:u=>u>.30?'#fbf6ea':'#c07a3c',orejas:()=>'#a05d2b',punta:'#fbf6ea',cejas:'#d79a5c'}
}
const iris=(x,y,z)=>x*.35+y*.72+z*.58>.90?'#ffffff':z>.2&&hypot(x,y)<.80?(hypot(x,y)<.42?'#161318':'#4a2c1a'):'#1d191e'
const mezclaP=(A,B,k)=>A.map((v,i)=>mz(v,B[i],k))

export function perro(id){
 const r=RAZAS[id],{h,L,R,w,c,hl,hr,cuello}=r,colaG={zanahoria:[1.15,.25],fina:[.25,.42],nutria:[.10,.55],gancho:[1.0,1.35],pluma:[.10,.60],tiesa:[1.05,.45]}[r.cola]
 const largos=[],cara=[],plum=[]
 // El pelo largo va en mechones: caen por su peso, y el viento, la carrera y las sacudidas los mueven.
 if(r.pelo)for(let i=0;i<r.pelo.n;i++){const P=r.pelo,u=.05+.90*fr(i*.618),a=fr(i*.7548)*TAU,l=lomo(a),[c,c2]=P.c[i%P.c.length];if(l<-.80)continue;largos.push([u,a,P.l*(.8+.4*ruido(i,1))*(l<.25?P.falda:1)*(u>.9?.7:1),P.g*(.8+.4*ruido(i,2)),c,c2,-1,P.vuelo*(.7+.6*ruido(i,6))])}
 if(r.barba)for(let i=0;i<r.barba.n;i++){const B=r.barba,u=.08+.80*fr(i*.618),a=fr(i*.7548)*TAU,l=lomo(a),[c,c2]=B.c[i%B.c.length],ojos=u>(B.flequillo?.54:.44)&&u<.72&&l>.02&&l<.94;if(ojos||B.solo&&u<B.solo&&l>-.5||u>.80&&l>.2)continue
  // El flequillo cae hacia delante; las barbas, hacia abajo; lo demás, hacia la nuca.
  const fle=B.flequillo&&u>.30&&u<=.54&&l>.1,ba=u>.64&&l<.25;cara.push([u,a,B.l*(.75+.45*ruido(i,3))*(u>.7&&l>0?.55:ba?1.1:1),B.g*(.8+.4*ruido(i,4)),c,c2,fle?1.1:ba?-.25:-.9,B.vuelo*(fle?1.3:.7+.6*ruido(i,5))])}
 if(r.cola==='pluma')for(let i=0;i<46;i++){const [c,c2]=r.pelo.c[i%r.pelo.c.length];plum.push([.05+.90*fr(i*.618),fr(i*.7548)*TAU,.092*(.8+.4*ruido(i,7)),.0205,c,c2,1.1,.35])}
 const pataT=i=>({id:'p'+i,k:6,n:20,m:11,puntas:[.10,.14],pinta:u=>r.patas(u)})
 const cu=crearCarne(r.nombre,{tubos:[{id:'cuerpo',k:8,n:34,m:20,puntas:[.13,.02],pinta:r.cuerpo},{id:'cabeza',k:8,n:30,m:22,puntas:[.14,.10],pinta:r.cara},{id:'mand',k:4,n:11,m:12,puntas:[.12,.20],pinta:(u,a)=>lomo(a)>.45?'#7c2f38':r.cara(.8,PI*1.5)},{id:'lengua',k:5,n:13,m:9,puntas:[.05,.22],pinta:(u,a)=>abs(cos(a))<.16&&lomo(a)>0?'#d9707c':ROSA},
   {id:'cola',k:8,n:24,m:11,puntas:[.02,.12],pinta:(u,a)=>u>.76?r.punta:r.cuerpo(.02,a)},{id:'collar',k:3,n:6,m:20,puntas:[.02,.02],pinta:()=>r.collar},...[0,1,2,3].map(pataT),
   ...[-1,1].map(s=>({id:'oreja'+s,k:5,n:15,m:11,puntas:[.04,.13],pinta:(u,a)=>r.orejas(u,r.oreja==='punta'||r.oreja==='mixta'&&s>0?sin(a)<-.30&&abs(cos(a))<.86&&u<.88:false)}))],
  bolas:[...[-1,1].flatMap(s=>[{id:'ojo'+s,n:16,pinta:iris},{id:'ceja'+s,n:9,pinta:()=>r.cejas||r.cara(.5,PI/2)},{id:'muslo'+s,n:13,pinta:(x,y,z)=>r.cuerpo(.10+.1*z,y>0?PI*.35:-.2)}]),{id:'nariz',n:12,pinta:(x,y,z)=>x*.3+y*.8+z*.5>.90?'#8b8790':NEGRO},{id:'boca',n:9,pinta:()=>'#54202a'},{id:'medalla',n:8,pinta:(x,y)=>y>.3?'#fff0a8':'#e8b23a'}],
  mechones:[...(largos.length?[{id:'pelo',tubo:'cuerpo',lista:largos}]:[]),...(cara.length?[{id:'barba',tubo:'cabeza',lista:cara}]:[]),...(plum.length?[{id:'pluma',tubo:'cola',lista:plum}]:[])]},{roza:.9,radio:.8})
 const rabo=new Cadena(7,24,.55),orej=new Cadena(4,12,.28),orejY=new Cadena(4,11,.26),E=Array.from({length:8},()=>[0,0,0,0,0,0]),W={}
 // Dónde queda cada nudo del lomo (alto, delante), la cabeza y los pies en cada postura. u va de la grupa al cuello.
 const lomoDe={
  pie:u=>[h*(1+.035*sin(u*PI))+(u>.8?(u-.8)*.55*cuello*2:0),-L*.5+L*u],
  sienta:u=>[mz(R*.92,h*1.02+cuello*.25,sv(u*1.02)),mz(-L*.36,L*.13,u)-.10*L*sin(u*PI)*.55],
  tumba:u=>[R*.93+(u>.6?(u-.6)*R*.9:0),-L*.5+L*u*.98],
  juega:u=>[mz(h*1.10,R*1.02,sv(u*1.05)),-L*.5+L*u],
  panza:u=>[R*.98,-L*.5+L*u]}
 const cabezaDe={pie:[h+R*.55+cuello*1.35,L*.5+cuello*.75],sienta:[h*1.02+R*.85+cuello*1.6,L*.13+cuello*.55+c*.10],tumba:[R*1.05+R*.62+cuello*1.15,L*.5+cuello*.75],juega:[R*1.20+R*.45+cuello*.7,L*.5+cuello*.95],panza:[R*1.05,L*.5+cuello*1.15+c*.35]}
 const del={pie:[w,0,L*.335],sienta:[w*.92,0,L*.13*min(1,.30/L)+R*.25],tumba:[w*1.05,.004,L*.5+R*.95],juega:[w*1.25,.002,L*.5+R*.95],panza:[w*.95,-R*.70,L*.42]}
 const tra={pie:[w*1.02,0,-L*.44],sienta:[w*1.62,0,-L*.36+R*.95],tumba:[w*1.75,.002,-L*.30],juega:[w*1.08,0,-L*.44],panza:[w*1.75,-R*.85,-L*.36]}
 const N=['pie','sienta','tumba','juega','panza']
 // La cabeza por nudos, en radios de cráneo: [delante, alto, ancho, arriba, abajo]. Con `piel` se apoya algo encima.
 const zN=.80+hl/c,kr=hr/c,CARA=[[-.95,-.02,.50,.50,.50],[-.50,.04,.96,.94,.86],[.05,.05,1.02,.94,.82],[.50,-.03,.86,.74,.66],[.82,-.18,mz(.62,kr*1.15,.55),kr*1.02,kr*.70],[.80+hl/c*.45,-.24,kr*1.06,kr*.86,kr*.55],[.80+hl/c*.88,-.25,kr*.96,kr*.80,kr*.46],[zN+.05,-.23,kr*.56,kr*.50,kr*.50]]
 const piel=(z,a,e=1)=>{let i=0;while(i<6&&CARA[i+1][0]<z)i++;const A=CARA[i],B=CARA[i+1],f=(z-A[0])/(B[0]-A[0]),q=n=>mz(A[n],B[n],f);return [q(2)*cos(a)*e,q(1)+(sin(a)>0?q(3):q(4))*sin(a)*e,z]}
 const OJO=piel(.56,.62,.88),CEJA=piel(.50,1.02,.98)
 return {carne:cu,raza:r,id,W,talla:h,
  // s: sienta tumba juega panza huele (0 a 1) · v paso galope · mira alza ladea ceja parpa boca lengua jadea orejas · cola menea ritmo · rasca sacude · mk mano · gruñe
  pose(s,dt=1/60){
   let suma=0;for(const n of N)if(n!=='pie'){W[n]=max(0,s[n]||0);suma+=W[n]}if(suma>1)for(const n of N)W[n]/=suma;W.pie=max(0,1-suma)
   const t=s.t,v=s.v||0,ga=s.galope||0,F=(s.paso||0)*TAU,g=s.mira||0,hu=(s.huele||0),sac=s.sacude||0,mk=s.mk||0,ja=s.jadea||0,re=.018*sin(t*(ja?15:2.3))*(ja?.55:1),me=s.menea||0,rt=s.ritmo||9
   const m=k=>{let a=0;for(const n of N)a+=W[n]*k(n);return a},C=[m(n=>cabezaDe[n][0]),m(n=>cabezaDe[n][1])],D=[0,1,2].map(k=>m(n=>del[n][k])),Tr=[0,1,2].map(k=>m(n=>tra[n][k]))
   // ── El lomo: se ondula al andar, se encoge y se estira al galope, y la grupa baila con la cola ──
   for(let i=0;i<8;i++){const q=E[i],u=i/7,k=[.62,.90,.93,.96,1.05,1.06,.90,.70][i]
    q[1]=m(n=>lomoDe[n](u)[0]);q[2]=m(n=>lomoDe[n](u)[1]);q[0]=.012*v*(1-ga)*sin(F-i*.5)*(R/.08)+me*.020*(1-u)**2*sin(t*rt)*(R/.08)-sac*.018*sin(t*38+i*.9)*(R/.08)
    q[1]+=sin(F*2-i*.5)*.0045*v*(1-ga)+ga*v*h*(.10*sin(F+.5-i*.32)+.13*cos(F)*exp(-(((i-3)/1.8)**2)))+mk*.018*exp(-(((1-u-(s.mano??.4))/.24)**2));q[2]-=ga*v*L*.055*cos(F)*(i-3.5)/3.5
    q[3]=R*k*(1+(i>1&&i<7?re:0));q[4]=q[3]*.98;q[5]=q[3]*(i>3&&i<7?1.10:i>0&&i<4?.94:1)}
   // ── La cabeza ──
   const hb=hu*W.pie,co=[E[7][0]+sin(g)*c*.35,mz(mz(C[0],c*.80,s.apoya||0),c*.72+.012*sin(t*9)*hb,hb)+.006*sin(F*2+1)*v-(s.baja||0)*c,mz(C[1],L*.5+cuello*1.2+c*.6,hb)-(1-cos(g))*c*.4+(s.avanza||0)+(s.apoya||0)*c*.55],H=(s.alza||0)*(1-(s.apoya||0))-.75*hb+(W.panza?.15*W.panza:0)+.035*sin(F*2+.6)*v+ja*.02*sin(t*15),Rr=(s.ladea||0)+sac*.75*sin(t*38+.6)
   const k=(x,y,z)=>gira(co,[x*c,y*c,z*c],g,H,Rr),La=gira([0,0,0],[1,0,0],g,H,Rr),Ar=gira([0,0,0],[0,1,0],g,H,Rr),bo=lim((s.boca||0)+ja*(.55+.10*sin(t*15)),0,1.2)
   {const n=k(0,-.30,-.55);E[7][0]=n[0];E[7][1]=n[1];E[7][2]=n[2];for(let j=0;j<3;j++)E[6][j]=mz(E[6][j],(E[5][j]*1.1+E[7][j]*.9)/2+(j===1?.10*R:0),.62)}
   cu.tubo('cuerpo',E.map(q=>[q[0],q[1],q[2],q[3],q[4],q[5]]))
   cu.tubo('cabeza',CARA.map(q=>con(k(0,q[1],q[0]),q[2]*c,q[3]*c,q[4]*c)),La)
   // La mandíbula, la lengua y la trufa
   const ang=-.62*bo,jm=(z,y)=>{const a=gira([0,-.42,.42],[0,y,z],0,ang);return k(0,a[1],a[2])};cu.tubo('mand',[con(jm(.02,.02),hr*.80,hr*.40),con(jm(.30+hl/c*.25,-.02),hr*.82,hr*.42),con(jm(.36+hl/c*.62,-.01),hr*.72,hr*.40),con(jm(.40+hl/c*.88,.02),hr*.48,hr*.30)],La)
   cu.bola('boca',...k(0,-.38,.62+hl/c*.15),max(.0006,hr*.62*min(1,bo*1.6)),.9,g)
   {const le=lim((s.lengua||0)+ja*.9,0,1),b0=jm(.20,.14),b1=jm(.40+hl/c*.55,.16),pt=jm(.42+hl/c*.98,.12),ca=.10+.05*sin(t*15)*ja,p2=[pt[0]+La[0]*c*.10*sin(t*1.7),pt[1]-c*.10*le,pt[2]+sin(g)*0+cos(g)*c*.10*le],p3=[p2[0]+La[0]*c*.06*le,p2[1]-c*(.34+ca)*le,p2[2]-c*.02],gr=max(.0006,hr*.115);cu.tubo('lengua',[con(b0,hr*.34,gr),con(b1,hr*.46,gr),con(mezclaP(b1,pt,le>.05?1:.4),hr*.46*(.6+.4*le),gr),con(mezclaP(b1,p2,le),hr*.46*(.55+.45*le),gr),con(mezclaP(b1,p3,le),hr*.38*(.5+.5*le),gr)],La)}
   cu.bola('nariz',...k(0,-.10-.02*hu*sin(t*17),zN+.02),hr*.40,.80,g)
   const pa=s.parpa||0,ce=s.ceja||0
   for(const q of [-1,1]){
    cu.bola('ojo'+q,...k(q*OJO[0],OJO[1],OJO[2]),c*.235,max(.06,1.04-.98*pa),g+q*.30);cu.bola('ceja'+q,...k(q*CEJA[0],CEJA[1]+.06+.13*ce-.10*pa,CEJA[2]+.06),c*.150,.50,g)
    // ── Orejas: caen, se levantan de golpe si algo interesa y siempre llegan tarde ──
    const o=s.orejas??0,sw=orej.x,sy=orejY.x,z0=-.08,tieso=r.oreja==='punta'||r.oreja==='mixta'&&q>0
    if(tieso){const at=max(0,-o),l=r.oreja==='mixta'?1.25:1.02,dob=r.oreja==='mixta'?.55:0;cu.tubo('oreja'+q,[con(k(q*.52,.62,z0),c*.34,c*.17),con(k(q*(.60+.10*at),.92-.12*at,z0-.10*at),c*.31,c*.15),con(k(q*(.66+.26*at+sw[1]*.25),.70+.62*l-.36*at,z0-.30*at),c*.22,c*.10),con(k(q*(.70+.42*at+sw[2]*.4),.70+(.92-dob*.28)*l-.62*at,z0-.45*at+.30*dob),c*.14,c*.07),con(k(q*(.72+.52*at+sw[3]*.5),.70+(1.10-dob*.85)*l-.80*at,z0-.55*at+.62*dob),c*.045,c*.03)],La)}
    else{const le=r.ot,al=max(0,o),at=max(0,-o),x=n=>q*(.76+[.16,.34,.38,.30][n]*(1+.35*al)-.10*at*n)+sw[n]*.22*(n+1)*.5,y=n=>.60+[.02,-.32,-.80,-1.18][n]*le*(1-.34*al)+al*.16-sy[n]*.16*(n+.5),zz=n=>z0-.02+[.0,.02,.05,.08][n]-.34*at*(n/3);cu.tubo('oreja'+q,[con(k(q*.62,.66+.10*al,z0-.06),c*.15,c*.24),con(k(x(0),y(0),zz(0)),c*.11,c*.31),con(k(x(1),y(1),zz(1)),c*.075,c*.38*le),con(k(x(2),y(2),zz(2)),c*.065,c*.36*le),con(k(x(3),y(3),zz(3)),c*.045,c*.17)],La)}}
   // ── Las patas: al trote en diagonal, al galope de dos en dos; y una que se dispara si le aciertan rascando ──
   for(let i=0;i<4;i++){const q=i%2?1:-1,tras=i>1,P=tras?Tr:D,fa=mz([0,.5,.5,0][i],[.50,.62,.98,.10][i],ga),[dz,al]=pisa((s.paso||0)+fa,mz(.62,.92,ga)*h*v,mz(.17,.30,ga)*h*v,mz(.58,.36,ga)),b=E[tras?1:5],pr=r.pata
    let x=b[0]*.7+q*P[0]*(1-.14*v),y=P[1]+al,z=P[2]+dz+(tras?0:-.0);const S=[b[0]+q*w*(tras?.92:.86),b[1]-(tras?.05:.30)*R+(W.panza?-R*.25*W.panza:0),b[2]+(tras?.02:.03)*L*0]
    if(tras&&q>0&&s.rasca){const u=sin(t*31);y+=s.rasca*R*(.35+.30*u);z+=s.rasca*R*.45*u}
    if(!tras&&s.zarpa&&q<0){y=mz(y,h*.62+.02*sin(t*9),s.zarpa);z=mz(z,L*.5+R*1.1,s.zarpa)}
    if(!tras&&W.panza){y+=W.panza*R*.12*sin(t*3.1+q);z+=W.panza*R*.10*sin(t*2.3+q)}
    const lar=tras?h*.98:h*.80,dob=max(0,lar-hypot(S[1]-y,S[2]-z)),su=y+pr*.72
    if(tras){const ro=[mz(S[0],x,.42)+q*.004,mz(S[1],y,.42)+dob*.12,mz(S[2],z,.40)+.055*h+dob*.62],cor=[x,mz(y+h*.30,y+pr*1.1,W.sienta+W.tumba),z-.075*h-.12*dob*(1-W.panza)-(W.sienta+W.tumba)*R*.62];cu.tubo('p'+i,[con(S,pr*1.55,pr*1.75),con(ro,pr*1.35,pr*1.45),con(cor,pr*.72),con([x,su+pr*.35,z-pr*.35],pr*.70),con([x,su,z+pr*.35],pr*.92,pr*.74),con([x,su-pr*.10,z+pr*1.05],pr*.84,pr*.58)])}
    else{const co2=[mz(S[0],x,.5)+q*.003,mz(S[1],y,.44)-dob*.10,mz(S[2],z,.44)-.030*h-dob*.52],mu=[mz(co2[0],x,.62),mz(co2[1],su,.62),mz(co2[2],z,.62)+.012*h];cu.tubo('p'+i,[con(S,pr*1.40,pr*1.70),con(co2,pr*1.02,pr*1.12),con(mu,pr*.78),con([x,su+pr*.30,z-pr*.25],pr*.72),con([x,su,z+pr*.40],pr*.94,pr*.74),con([x,su-pr*.10,z+pr*1.05],pr*.84,pr*.58)])}
    if(tras){const sn=W.sienta+W.tumba*.8;cu.bola('muslo'+q,b[0]+q*w*mz(.92,1.18,sn),b[1]-R*mz(.22,.10,sn),b[2]+R*mz(.05,.62,sn)+dz*.25,R*mz(.62,.80,sn),1.05)}}
   // ── La cola: la raíz manda y la punta llega cuando puede ──
   const X=rabo.va(me*1.05*sin(t*rt)+(s.latigo||0),dt),b0=E[0],su=s.cola??.6;let px=b0[0],py=b0[1]+R*.38,pz=b0[2]-R*.30,th=mz(-1.15,colaG[0],su);const col=[[px,py,pz-.0,r.cr*1.25]],seg=r.ct/7
   for(let i=1;i<8;i++){const la=X[i-1]*(.45+.09*i);th+=colaG[1]*.42*(.35+su)*(r.cola==='gancho'?1.1:.6);px+=sin(la*1.05)*seg;py+=sin(min(th,2.9))*seg*cos(la*.8);pz-=cos(th)*seg*cos(la*.8);col.push([px,W.panza>.5?py:max(r.cr*.8,py),pz,r.cr*(r.cola==='nutria'||r.cola==='pluma'?1.05-.45*(i/7):1-.62*(i/7))])}
   cu.tubo('cola',col,[1,0,0])
   // El collar, en mitad del cuello
   {const a=E[6],b=E[7],p=mezclaP(a,b,.42),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d.slice(0,3))||1,ra=mz(a[3],b[3],.42)*1.07,f=.012+.05*R;cu.tubo('collar',[-1,0,1].map(j=>con([p[0]+d[0]/l*f*j,p[1]+d[1]/l*f*j,p[2]+d[2]/l*f*j],ra,ra,ra*1.04)));const ab=[0,-d[2]/l,d[1]/l],sg=ab[1]>0?-1:1;this.enganche=[p[0],p[1]+(-sg)*ab[1]*ra*.9,p[2]+(-sg)*ab[2]*ra*.9];cu.bola('medalla',p[0]+sin(t*3)*.002*v,p[1]+sg*ab[1]*ra*1.10-.010,p[2]+sg*ab[2]*ra*1.10,.0125*(R/.08),1.15,0)}
   this.co=co;this.dientes=k(0,-.36,.60+hl/c*.72);this.cabeza=[g,H,Rr];this.hocico=k(0,-.12,zN+.05);this.nuca=k(0,.9,-.1);this.lomo=u=>{const f=lim(1-u,0,1)*6.2,i=min(6,f|0),e=f-i;return [mz(E[i][0],E[i+1][0],e),mz(E[i][1]+E[i][4],E[i+1][1]+E[i+1][4],e),mz(E[i][2],E[i+1][2],e)]}
   if(r.pelo){const q=sv(W.panza)*PI*.94*(this.rueda||1),me2=.05*sin(t*2.1)+.10*v*sin(F*2)+.55*sac*sin(t*38);for(const n of ['pelo','barba','pluma'])if(cu.por[n])cu.mechon(n,{gx:-sin(q),gy:-cos(q),atras:.25*v+.9*ga,mece:me2,abre:.9*sac+.35*ga*(.5+.5*sin(F*2))})}
   cu.amolda()},
  // Lo que cuelga se entera de los tirones: giro y sube, del cuerpo.
  tira(giro,sube,dt){orej.va(lim(giro,-1.6,1.6),dt);orejY.va(lim(sube,-1.6,1.6),dt)}}
}
