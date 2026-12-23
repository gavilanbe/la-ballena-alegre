// Percebe, el gato del camping: gris a rayas, con calcetines. El mismo cuerpo se sienta, se hace un pan,
// se agazapa, come, se eriza y arquea el lomo justo donde le pasan la mano.
import {crearCarne,Cadena} from './carne.js'
import {TAU,sv,mz,lim,fr,ruido,mezcla,lomo,costado,gira,con,pisa} from './util.js'
const {sin,cos,min,max,abs,PI,exp,hypot}=Math
const GRIS='#a19e9b',CLARO='#bdb9b3',RAYA='#5b5753',BLANCO='#f8f4ec',ROSA='#e79a94'
const pelaje=(u,a)=>{const l=lomo(a);if(l<-.62)return BLANCO;if(u>.80&&l<-.02)return BLANCO;if(l>.93)return RAYA;const f=fr(u*6.6+.20*abs(cos(a))+.05*sin(a*3));return l>-.34&&abs(f-.5)<.15+.05*l?mezcla(RAYA,GRIS,.18*ruido(u*40|0,a*6|0)):mezcla(GRIS,CLARO,(l<0?.55:.12)+.25*ruido(u*34|0,a*5|0))}
const careto=(u,a)=>{const l=lomo(a),c=cos(a);if(u>.74&&l<.10)return BLANCO;if(u>.62&&l<-.35)return BLANCO;if(l<-.75)return BLANCO;if(l>.42&&u>.26&&u<.80){const k=abs(fr(c*2.6+.5)-.5);if(k<.16)return RAYA}if(abs(c)>.72&&u>.16&&u<.60&&abs(fr(l*2.4+u*1.5)-.5)<.14)return RAYA;return mezcla(GRIS,CLARO,u>.6?.7:.2+.3*ruido(u*22|0,a*5|0))}
const iris=(x,y,z)=>x*.35+y*.72+z*.58>.93?'#ffffff':z>.22&&hypot(x,y)<.86?(abs(x)<.15&&abs(y)<.62?'#12131a':mezcla('#d9de62','#8fa638',.5+.5*y)):'#23242b'
// Cada postura: espina [y,z,ancho] de la grupa al cuello, cabeza [y,z], y dónde quedan muslos y patas [fuera,alto,delante].
const POSTURAS={
 pie:{e:[[.194,-.152,.030],[.200,-.120,.053],[.199,-.060,.057],[.194,.000,.058],[.200,.060,.055],[.220,.104,.047],[.250,.130,.039]],c:[.290,.160],m:[.030,.158,-.116,.044],d:[.033,0,.090],t:[.040,0,-.122]},
 sienta:{e:[[.036,-.108,.036],[.062,-.084,.064],[.110,-.064,.066],[.160,-.040,.061],[.206,-.010,.054],[.243,.016,.045],[.272,.034,.038]],c:[.320,.062],m:[.046,.058,-.058,.056],d:[.023,0,.056],t:[.058,0,-.002]},
 pan:{e:[[.058,-.142,.040],[.074,-.110,.066],[.079,-.050,.071],[.079,.008,.070],[.084,.060,.064],[.106,.098,.052],[.142,.120,.041]],c:[.188,.138],m:[.040,.058,-.090,.050],d:[.026,.004,.082],t:[.046,.002,-.064]},
 agazapa:{e:[[.110,-.160,.032],[.128,-.124,.056],[.118,-.062,.058],[.106,.000,.058],[.104,.062,.055],[.112,.112,.046],[.126,.146,.038]],c:[.152,.186],m:[.042,.104,-.112,.050],d:[.042,0,.112],t:[.054,0,-.086]},
 come:{e:[[.186,-.150,.031],[.190,-.118,.054],[.178,-.060,.058],[.156,.000,.058],[.132,.058,.055],[.114,.104,.045],[.098,.136,.037]],c:[.082,.172],m:[.032,.148,-.112,.046],d:[.046,0,.080],t:[.042,0,-.110]},
 arquea:{e:[[.196,-.098,.030],[.232,-.078,.052],[.284,-.036,.055],[.292,.008,.055],[.256,.046,.052],[.230,.078,.044],[.232,.104,.037]],c:[.246,.136],m:[.028,.176,-.074,.042],d:[.028,0,.066],t:[.032,0,-.064]}}
const N=Object.keys(POSTURAS)
export function gato(){
 const pelos=[],cresta=[];for(let i=0;i<150;i++){const u=.10+.86*fr(i*.618),a=fr(i*.7548)*TAU,t=abs(fr(u*7)-.5)<.22?RAYA:mezcla(GRIS,CLARO,ruido(i,1)*.5);pelos.push([u,a,.017+.007*ruido(i,3),.0078,u>.88?RAYA:t,u>.88?RAYA:mezcla(t,'#c9cacb',.4),-1.05])}
 for(let i=0;i<90;i++)cresta.push([.06+.80*fr(i*.618),PI/2+(fr(i*.7548)-.5)*1.1,.024+.010*ruido(i,2),.0075,RAYA,mezcla(RAYA,GRIS,.5),-.55])
 const big=[];for(const s of [0,1])for(let i=0;i<4;i++)big.push([.86-.015*(i%2),s*PI+(s?-1:1)*(-.34+i*.17),.050-.004*abs(i-1.5),.0010,'#ffffff','#ffffff',-.30])
 const c=crearCarne('Percebe',{tubos:[{id:'cuerpo',k:7,n:36,m:20,puntas:[.10,.02],pinta:pelaje},{id:'cabeza',k:6,n:24,m:22,puntas:[.16,.12],pinta:careto},{id:'cola',k:9,n:34,m:10,puntas:[0,.07],pinta:(u,a)=>u>.88||abs(fr(u*7)-.5)<.22?RAYA:mezcla(GRIS,CLARO,.3)},
  ...[0,1,2,3].map(i=>({id:'p'+i,k:5,n:19,m:10,puntas:[.10,.16],pinta:(u,a)=>u>(i>1?.70:.62)?BLANCO:abs(fr(u*5.5)-.5)<.15&&sin(a)>-.4?RAYA:GRIS})),
  ...[-1,1].map(s=>({id:'oreja'+s,k:3,n:9,m:10,puntas:[0,.12],pinta:(u,a)=>sin(a)<-.35&&abs(cos(a))<.80&&u<.86?ROSA:mezcla(GRIS,RAYA,u*.7)}))],
  bolas:[...[-1,1].flatMap(s=>[{id:'ojo'+s,n:18,pinta:iris},{id:'pupila'+s,n:10,pinta:()=>'#12131a'},{id:'muslo'+s,n:14,pinta:(x,y,z)=>y<-.62?BLANCO:abs(fr(y*1.6+z*.8)-.5)<.14?RAYA:mezcla(GRIS,CLARO,.25)},{id:'moflete'+s,n:10,pinta:()=>BLANCO}]),{id:'nariz',n:8,pinta:()=>'#e58a86'},{id:'barbilla',n:10,pinta:()=>BLANCO},{id:'boca',n:8,pinta:(x,y)=>y<-.2?'#e2737a':'#6a2430'}],
  puas:[{id:'pelo',tubo:'cola',lista:pelos},{id:'cresta',tubo:'cuerpo',lista:cresta},{id:'bigotes',tubo:'cabeza',lista:big}]},{roza:.86,radio:.7})
 const lado=new Cadena(8,8.5,.30),W={},E=Array.from({length:7},()=>[0,0,0,0,0]),col=Array.from({length:9},()=>[0,0,0,0])
 return {carne:c,talla:.36,W,
  // s: sienta pan agazapa come arquea (0 a 1) · v paso galope · mira alza ladea parpa pupila boca orejas · cola gancho cuelga eriza · mano (0 cabeza, 1 grupa) mk · lame · ronca
  pose(s,dt=1/60){
   let suma=0;for(const n of N)if(n!=='pie'){W[n]=max(0,s[n]||0);suma+=W[n]}if(suma>1)for(const n of N)W[n]/=suma;W.pie=max(0,1-suma)
   const cu=[0,0],mu=[0,0,0,0],dl=[0,0,0],tr=[0,0,0];for(let i=0;i<7;i++){E[i][1]=E[i][2]=E[i][3]=0}
   for(const n of N){const w=W[n];if(!w)continue;const P=POSTURAS[n];for(let i=0;i<7;i++){E[i][1]+=w*P.e[i][0];E[i][2]+=w*P.e[i][1];E[i][3]+=w*P.e[i][2]}cu[0]+=w*P.c[0];cu[1]+=w*P.c[1];for(let k=0;k<4;k++)mu[k]+=w*P.m[k];for(let k=0;k<3;k++){dl[k]+=w*P.d[k];tr[k]+=w*P.t[k]}}
   const v=s.v||0,ga=s.galope||0,f=s.paso||0,F=f*TAU,g=s.mira||0,re=.014*sin(s.t*2.1)+(s.ronca?.008*sin(s.t*95)*s.ronca:0),er=s.eriza||0,ju=s.junta||0,mk=s.mk||0
   // El lomo: se ondula al andar, se encoge y se estira al galope, y sube a buscar la mano.
   for(let i=0;i<7;i++){const q=E[i],u=1-i/6,W1=sin(F*2-i*.5)*.0045*v*(1-ga),gl=ga*v;q[0]=.010*v*(1-ga)*sin(F-i*.55)+(s.curva||0)*(i-3)*(i-3)*.0042*(i>3?1:-1)*(i>3?1:.6);q[1]+=W1+gl*(.020*sin(F+.5-i*.35)+.026*cos(F)*exp(-(((i-2.6)/1.6)**2)))+mk*.030*exp(-(((u-(s.mano??.4))/.21)**2))-(s.hunde||0)*.02*exp(-(((i-2.6)/1.4)**2));q[2]+=gl*.026*cos(F)*(i-3)/3*-1;q[4]=q[3]*(1+(i>0&&i<5?re:0)+er*.10)}
   // Cabeza
   const co=W.come,lm=s.lame||0,masca=co*sin(s.t*15)*.5,ho=[E[6][0]+sin(g)*.022+(s.asoma||0)*0,cu[0]+(E[6][1]-cu[0]>0?0:0)+.0035*sin(F*2+1)*v-.012*abs(g)*0+mk*.012*exp(-((((s.mano??.4))/.18)**2))-.030*lm,cu[1]-(1-cos(g))*.020+.012*lm+(s.avanza||0)],H=(s.alza||0)-.95*co+masca*.06-.45*lm+.10*lm*sin(s.t*9),R=s.ladea||0,k=(x,y,z)=>gira(ho,[x,y,z],g,H,R),L=(()=>{const a=gira([0,0,0],[1,0,0],g,H,R);return a})()
   // El cuello va adonde vaya la cabeza.
   {const n=k(0,-.020,-.030);E[6][0]=n[0];E[6][1]=n[1];E[6][2]=n[2];for(let j=0;j<3;j++)E[5][j]=mz(E[5][j],(E[4][j]+E[6][j])/2+(j===1?.004:j===2?.008:0),.55)}
   c.tubo('cuerpo',E.map((q,i)=>[q[0],q[1],q[2],q[4]*(i<5?1.02:1),q[4]*.98,q[4]*(i>0&&i<4?1.06:1)]))
   c.tubo('cabeza',[con(k(0,.002,-.050),.030,.030),con(k(0,.006,-.026),.0575,.050,.046),con(k(0,.005,.000),.0670,.0540,.050),con(k(0,-.001,.026),.0580,.0460,.043),con(k(0,-.009,.047),.0330,.0270,.026),con(k(0,-.012,.058),.0170,.0150)],L)
   const bo=s.boca||0,pa=s.parpa||0,di=s.pupila||0,o=s.orejas??.3
   for(const q of [-1,1]){
    const ojo=k(q*.0262,.0070,.0350);c.bola('ojo'+q,...ojo,.0182*(1-.14*pa),1-.93*pa,g);const pu=k(q*.0272,.0073,.0420+.0022*di);c.bola('pupila'+q,...pu,(.0035+.0092*di)*(1-pa),1-.9*pa,g)
    c.bola('moflete'+q,...k(q*.0118,-.0195,.0500),.0168,.82,g)
    // Orejas: de punta si algo le interesa; hacia los lados y atrás si se asusta.
    const at=max(0,-o),b=k(q*(.036+.006*at),.040-.006*at,-.006-.006*at),m1=k(q*(.044+.020*at+.003*(1-o)),.066-.022*at,-.004-.016*at+.004*o),p=k(q*(.049+.034*at+.006*(1-o)),.094-.044*at,-.004-.026*at+.006*o)
    c.tubo('oreja'+q,[con(b,.0235,.0110),con(m1,.0165,.0068),con(p,.0030,.0022)],L)}
   c.bola('nariz',...k(0,-.0085,.0675),.0062,.76,g);c.bola('barbilla',...k(0,-.0300-.013*bo,.0440-.006*bo),.0135,.80,g);c.bola('boca',...k(0,-.0275-.004*bo,.0505),max(.0005,.0125*bo),1.05,g)
   // Patas: cuatro tiempos al paso, en diagonal al trote y a pares al galope.
   for(let i=0;i<4;i++){const q=i%2?1:-1,tras=i>1,P=tras?tr:dl,fa=mz([.75,.25,.5,0][i],[.50,.60,.98,.08][i],ga),[dz,al]=pisa(f+fa,mz(.16,.215,ga)*v,mz(.026,.046,ga)*v,mz(.62,.36,ga)),base=E[tras?1:4],gui=E[tras?1:4][0]
    let x=q*P[0]*(1-.18*v),y=P[1]+al,z=P[2]+dz;const S=[gui+q*(tras?.028:.026),base[1]-(tras?.004:.012),base[2]+(tras?.000:.012)]
    if(!tras&&q<0&&lm){const u=sin(s.t*9)*.008;x=mz(x,-.012,lm);y=mz(y,ho[1]-.052+u,lm);z=mz(z,ho[2]+.040,lm)}
    if(!tras&&q<0&&s.zarpa){x=mz(x,-.016,s.zarpa);y=mz(y,.175,s.zarpa);z=mz(z,.170,s.zarpa)}
    if(!tras&&s.amasa){const u=max(0,sin(s.t*4.4+(q>0?0:PI)));y+=.026*u*s.amasa;z+=.012*u*s.amasa}
    const dob=max(0,(tras?.20:.19)-hypot(S[1]-y,S[2]-z))
    if(tras){const rod=[mz(S[0],x,.45)+q*.006,mz(S[1],y,.44),mz(S[2],z,.42)+.020+dob*.55],cor=[x,y+.050-.020*(W.sienta+W.pan),z-.026-.020*W.pan+.014*W.sienta];c.tubo('p'+i,[con(S,.026,.030),con(rod,.0215,.024),con(cor,.0125),con([x,y+.0155,z-.006],.0120,.0125),con([x,y+.0110,z+.020],.0148,.0112,.0108)])}
    else{const cod=[mz(S[0],x,.5)+q*.004,mz(S[1],y,.46),mz(S[2],z,.46)-.012-dob*.40];c.tubo('p'+i,[con(S,.0235,.027),con(cod,.0168,.0185),con([x,y+.044,z-.004],.0122),con([x,y+.0165,z-.002],.0122,.0125),con([x,y+.0112,z+.018],.0145,.0112,.0108)])}
    if(tras)c.bola('muslo'+q,gui+q*mu[0],mu[1]+(base[1]-mz(0,base[1],1)),mu[2]+dz*.30,mu[3]*(1-.10*v),1.06)}
   // La cola llega siempre tarde: tres caminos (levantada, enroscada a los pies, colgando) y un latigazo que la recorre.
   const X=lado.va((s.barre||0)*sin(s.t*(s.rabia?7:2.0))+(s.latigo||0),dt),r0=E[0],wa=(W.sienta+W.pan)*(1-(s.cuelga||0))*(1-lim(s.cola||0,0,1)*.9),wc=s.cuelga||0,wl=max(0,1-wa-wc),th0=mz(-.95,1.30,s.cola||0),gz=s.gancho||0
   let px=r0[0],py=r0[1]+.006,pz=r0[2]+.012,th=th0;for(let i=0;i<9;i++){const u=i/8,T1=[px,py,pz],la=X[min(7,i)]
    if(i){th+=mz(.24,.02,s.cola||0)*(1-u*.2)-gz*(i>5?.62:0);px+=sin(la*.9)*.036;py+=sin(th)*.036;pz-=cos(th)*.036;T1[0]=px;T1[1]=max(.012,py);T1[2]=pz}
    const ph=PI-u*mz(3.0,2.6,W.pan),en=[sin(ph)*(.074+.040*sin(u*PI))*1.0+.0*la,.017+.016*max(0,(s.punta||0)*sin(s.t*3.1))*max(0,(u-.75)*4),-.055+cos(ph)*(.075+.030*W.pan)+.02*u],cg=[r0[0]*(1-u)+la*.055*u*u*2,r0[1]+.004-.030*i*sv((i-.6)/1.6),r0[2]-.014-.022*min(i,2.2)]
    for(let k=0;k<3;k++)T1[k]=T1[k]*wl+en[k]*wa+cg[k]*wc;col[i][0]=T1[0];col[i][1]=T1[1];col[i][2]=T1[2];col[i][3]=(.0165-.0030*u+.006*max(0,1-i*.7))*(1+.35*er)}
   c.tubo('cola',col,[1,0,0]);c.pua('pelo',{k:mz(.55,1.55,er),tumba:mz(0,.95,er)});c.pua('cresta',{k:max(.001,er),tumba:mz(-.5,.45,er)});c.pua('bigotes',{k:1,tumba:-.22+.30*(s.olisquea||0)*sin(s.t*19)*.4-.35*at_(o)});c.amolda()}}
}
const at_=o=>max(0,-o)
