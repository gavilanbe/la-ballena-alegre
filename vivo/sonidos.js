// Sonidos y musiquillas del camping vivo. Cada uno es una ficha: cuánto dura, a qué volumen
// y cómo se hace con las herramientas del sintetizador (efectos.js). Añadir uno es añadir una línea.
import {RUIDOS_BICI} from '../bici-ruidos.js'
import {RUIDOS_SELF} from '../self/ruidos.js'
import {RUIDOS_SUPER} from '../super/ruidos.js'
import {RUIDOS_ESCONDITE} from './escondite/ruidos.js'
import {RUIDOS_BAR} from './barplaza/ruidos.js'
const {sin,cos,PI,pow,abs,min,max,exp}=Math,hz=n=>440*2**((n-69)/12)
const NOTA={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);return NOTA[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)}

// ── Instrumentos: (k, segundo, nota midi, duración, volumen, lado) ──
export const INSTRUMENTOS={
 guitarra(k,t,m,d,v,p=0){const f=hz(m),D=min(1.5,.55+d);k.tono(t,f*1.004,f,D,.52*v,p,.002,5.4,4);k.tono(t+.001,2.003*f,2*f,D*.62,.26*v,-p,.002,6,4);k.tono(t,3.01*f,3.005*f,D*.40,.13*v,p,.0016,6.5);k.tono(t,4.03*f,4.02*f,D*.24,.06*v,p,.0014,7);k.aire(t,2100,700,.030,.16*v,p,1.2,.0008,6);k.tono(t,118,96,.07,.12*v,p,.002,7)},
 marimba(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f,f,.52,.74*v,p,.0022,6.4);k.tono(t,3.93*f,3.92*f,.13,.20*v,-p,.0012,8);k.tono(t,9.2*f,9.1*f,.045,.07*v,p,.0008,8);k.aire(t,900,360,.034,.22*v,p,1.6,.0008,6)},
 silbido(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f*.955,f,d*1.05,.50*v,p,.045,1.5,4,.006,5.6);k.tono(t,2*f*.96,2*f,d,.035*v,p,.05,1.6,4,.006,5.6);k.aire(t,f*1.01,f*1.02,d,.13*v,p,8,.035,1.8)},
 flauta(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f*.985,f,d*1.08,.44*v,p,.028,1.9,4,.0045,5.1);k.tono(t+.004,2*f,2*f,d,.12*v,-p,.04,2.1,2,.005,5.1);k.tono(t,3*f,3*f,d*.8,.045*v,p,.05,2.4);k.aire(t,f*2.1,f*1.9,d*.9,.055*v,p,3.2,.02,2.4)},
 acordeon(k,t,m,d,v,p=0){const f=hz(m);for(const [a,g] of [[.9972,.24],[1.0031,.24],[2.001,.12],[3.002,.075],[4.0,.03]])k.tono(t,f*a,f*a,d*1.06,g*v,p+(a<1?-.12:.12),.036,1.05,1,.0022,4.4)},
 celesta(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f,f,.95,.42*v,p,.0022,5.2);k.tono(t,2.76*f,2.76*f,.42,.13*v,-p,.0014,6.4);k.tono(t,5.4*f,5.38*f,.16,.05*v,p,.001,7)},
 ukelele(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f*1.006,f,.44,.56*v,p,.0016,6.2,4);k.tono(t,2.006*f,2*f,.26,.28*v,-p,.0014,6.6,4);k.tono(t,3.02*f,3.01*f,.13,.11*v,p,.0012,7);k.aire(t,2600,1100,.020,.15*v,p,1.3,.0006,6)},
 trompetilla(k,t,m,d,v,p=0){const f=hz(m);for(const [a,g] of [[1,.30],[2,.21],[3,.14],[4,.08],[5,.045]])k.tono(t,f*a*.985,f*a,d*1.02,g*v,p,.020,1.5,4,.004,5.4);k.aire(t,700,1500,.05,.05*v,p,1.6,.01,5)},
 // Lengüetas de metal con chapas que zumban.
 kalimba(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f*1.003,f,.95,.60*v,p,.0016,5.0);k.tono(t,2.02*f,2.01*f,.40,.12*v,-p,.0014,6);k.tono(t,5.42*f,5.38*f,.12,.10*v,p,.0008,8);k.tono(t+.004,3.01*f,3*f,.30,.075*v,-p,.003,4.4,1,.10,43);k.aire(t,3100,1500,.016,.20*v,p,1.4,.0005,7)},
 bajo(k,t,m,d,v,p=0){const f=hz(m);k.tono(t,f*1.015,f,.50+d*.4,.80*v,p,.004,4.6,4);k.tono(t,2*f,2*f,.24,.22*v,p,.003,6);k.aire(t,420,170,.045,.16*v,p,1.3,.001,6)},
 cajon(k,t,m,d,v,p=0){if(m<1){k.tono(t,112,62,.16,.82*v,p,.0016,6,4);k.aire(t,480,170,.07,.36*v,p,1.1,.001,6)}else{k.aire(t,1800,860,.055,.46*v,p,.9,.0008,6);k.tono(t,238,184,.055,.26*v,p,.001,7)}},
 palmada(k,t,m,d,v,p=0){k.aire(t,1240,640,.085,.62*v,p,1.5,.0010,6.4);k.aire(t+.0015,3300,2100,.05,.24*v,-p,.9,.0012,6)}
}
// Acordes de guitarra de campamento.
const ACORDE={C:[48,52,55,60,64],Cm:[48,51,55,60,63],D:[50,57,62,66],Dm:[50,57,62,65],E:[40,47,52,56,59],Em:[40,47,52,55,59],F:[41,48,53,57,60],G:[43,47,50,55,59],G7:[43,47,50,53,59],A:[45,52,57,61,64],Am:[45,52,57,60,64],Bb:[46,53,58,62],B7:[47,51,57,59,66],Gm:[43,50,55,58,62],Bm:[47,54,59,62,66],Fm:[41,48,53,56,60],Eb:[51,55,58,63],'F#m':[42,49,54,57,61],C7:[48,52,58,60,64],D7:[50,57,60,66],A7:[45,52,55,61,64],E7:[40,47,50,56,59]}
// Una musiquilla: aire (rumba, vals, nana, habanera, marcha, swing), compás por minuto, acordes y melodía.
// melodía: "C5 1, E5 .5, - .5, G5 2" (nota y tiempos). Dura lo que dure la frase, más la cola.
export const MUSICAS={}
export function musica(id,{aire='rumba',ritmo=112,acordes,melodia,timbre='guitarra',vol=.9,alto=0}){
 const s=60/ritmo,M=[];let b=0
 for(const q of melodia.split(',')){const [n,d]=q.trim().split(/\s+/);if(n!=='-')M.push([b*s,midi(n)+alto,+d*s]);b+=+d}
 const A=acordes.trim().split(/\s+/),porAc=aire==='vals'?3:aire==='nana'?3:4,dura=b*s+1.0
 MUSICAS[id]={dura:min(6.2,dura),toca(k){
  for(const [t,m,d] of M)INSTRUMENTOS[timbre](k,.02+t,m,d,.62*vol,.10)
  A.forEach((a,i)=>{
   const T=.02+i*porAc*s,ac=ACORDE[a],ult=i===A.length-1,ras=(t,v,arriba)=>ac.forEach((n,j)=>INSTRUMENTOS.guitarra(k,t+(arriba?ac.length-1-j:j)*.011,n,.3,v*.34,-.18)),B=ac[0]-(ac[0]>45?12:0)+(ac[0]<40?12:0)
   if(ult){ras(T,1.15);INSTRUMENTOS.bajo(k,T,B,1,.6*vol);INSTRUMENTOS.cajon(k,T,0,0,.5);if(aire==='rumba')INSTRUMENTOS.palmada(k,T,0,0,.42,.25);return}
   if(aire==='rumba'){INSTRUMENTOS.bajo(k,T,B,.5,.5*vol);INSTRUMENTOS.bajo(k,T+2.5*s,B+7,.4,.36*vol);for(const [q,v,u] of [[0,.8],[1,.6,1],[1.5,.75],[2,.5,1],[2.5,.8],[3,.55,1],[3.5,.7]])ras(T+q*s,v*.62,u);for(const q of [1,2.5,3])INSTRUMENTOS.palmada(k,T+q*s,0,0,.32,q>2?.3:-.3);for(const [q,m] of [[0,0],[1,1],[2.5,0],[3,1]])INSTRUMENTOS.cajon(k,T+q*s,m,0,.36)}
   else if(aire==='vals'){INSTRUMENTOS.bajo(k,T,B,.6,.52*vol);ras(T+s,.52);ras(T+2*s,.46,1)}
   else if(aire==='nana'){ac.concat(ac[2]).slice(0,6).forEach((n,j)=>INSTRUMENTOS.guitarra(k,T+j*.5*s,n+(n<48?12:0),.6,.36,-.16))}
   else if(aire==='habanera'){for(const [q,v] of [[0,.55],[1.5,.38],[2,.46],[3,.42]])INSTRUMENTOS.bajo(k,T+q*s,q===3?B+7:B,.4,v*vol);ras(T+1*s,.42);ras(T+2*s,.5);ras(T+3*s,.42,1)}
   else if(aire==='marcha'){for(const q of [0,2])INSTRUMENTOS.bajo(k,T+q*s,q?B+7:B,.4,.5*vol);for(const q of [1,3])ras(T+q*s,.5);for(const q of [0,1,1.5,2,3,3.5])INSTRUMENTOS.cajon(k,T+q*s,q%1||q%2?1:0,0,.3)}
   else{INSTRUMENTOS.bajo(k,T,B,.4,.5*vol);INSTRUMENTOS.bajo(k,T+2*s,B+7,.4,.42*vol);for(const q of [1,1.66,3,3.66])ras(T+q*s,.46,q%1>0);for(const q of [1,3])INSTRUMENTOS.palmada(k,T+q*s,0,0,.24,.2)}
  })
 }}
 return 'musica-'+id
}

// La conga se toca por capas de dos compases que dan la vuelta sin costura: se añade una según crece la fila.
export const CONGA={ritmo:124,tiempo:60/124,vuelta:480/124,capas:['congaRitmo','congaBajo','congaAire','congaCoro']}
const B=CONGA.tiempo,enTiempos=(k,quien,frase,v,p=0,t0=0)=>{let b=t0;for(const q of frase.split(',')){const [n,d]=q.trim().split(/\s+/);if(n!=='-')INSTRUMENTOS[quien](k,.004+b*B,midi(n),+d*B,v,p);b+=+d}}
// Un «¡eh!» de grupo: cinco gargantas con la misma vocal.
const eh=(k,t,v=1)=>{for(const [f,p,q] of [[185,-.3,1],[233,.25,.9],[294,-.1,.8],[349,.35,.6],[415,-.4,.45]]){const a=f*k.r(.985,1.015),t0=t+k.r(0,.016);for(let h=1;h<8;h++){const F=a*h,g=exp(-(((F-520)/210)**2))+.42*exp(-(((F-1850)/330)**2))+.10/h;if(g>.05)k.tono(t0,F*1.07,F*.93,.19,.26*g*q*v,p,.013,2.3,1,.006,7)}k.aire(t0,1700,1200,.09,.10*q*v,p,1.6,.008,4)}}

export const GIMNASIA={ritmo:134,tiempo:60/134,vuelta:480/134}
const gimnasia=(k,acordes,bajos,frase,fin)=>{
 const t=GIMNASIA.tiempo;acordes.forEach((a,i)=>{const T=.004+i*2*t,n=bajos[i],up=n<44?12:0
  for(const [q,m,d,v] of [[0,n,.40,.50],[.75,n+7-(n>45?12:0)+up*0,.22,.30],[1,n+12,.22,.36],[1.5,n+7,.26,.32]])INSTRUMENTOS.bajo(k,T+q*t,m,d,v)
  for(const q of [.5,1.5])ACORDE[a].slice(-4).forEach((m,j)=>INSTRUMENTOS.ukelele(k,T+q*t+j*.007,m+12,.16,.17,-.2))
  INSTRUMENTOS.cajon(k,T,0,0,.42);INSTRUMENTOS.cajon(k,T+.5*t,1,0,.14);INSTRUMENTOS.cajon(k,T+1.5*t,1,0,.16);INSTRUMENTOS.palmada(k,T+t,0,0,.36,.22)})
 let b=0;for(const q of frase.split(',')){const [n,d]=q.trim().split(/\s+/);if(n!=='-')INSTRUMENTOS.marimba(k,.004+b*t,midi(n),+d*t,.50,.14);b+=+d}
 if(fin)for(const q of [6.5,7,7.5])INSTRUMENTOS.palmada(k,.004+q*t,0,0,.40,q>7?.3:-.3)}

// La rumba de la guitarra. Cada ficha es un compás de cuatro golpes: el rato decide cuál va detrás.
export const RUMBA={ritmo:106,tiempo:60/106,vuelta:240/106}
const Q=RUMBA.tiempo,ras=(k,t,a,v,{sube=0,d=.3,abre=.010}={})=>ACORDE[a].forEach((m,j,A)=>INSTRUMENTOS.guitarra(k,t+(sube?A.length-1-j:j)*abre,m,d,v*(sube&&j<2?.35:1)*.42,-.12))
const tapa=(k,t,v)=>{k.aire(t,1700,640,.045,.60*v,-.1,1.1,.0009,6);k.tono(t,152,104,.055,.42*v,-.1,.0015,7);k.aire(t+.001,3500,2300,.018,.20*v,.1,1.4,.0008,6)}
const punteo=(k,frase,v=.60,t0=0)=>{let b=t0;for(const q of frase.split(',')){const [n,d]=q.trim().split(/\s+/);if(n!=='-')INSTRUMENTOS.guitarra(k,.004+b*Q,midi(n),+d*Q*1.1,v,.16);b+=+d}}
// Dos acordes por compás, con el rasgueo de la rumba: abajo, arriba, y la mano que tapa las cuerdas.
const rumbea=(k,a,frase)=>{a.forEach((ac,i)=>{const T=.004+i*2*Q,x=ACORDE[ac][0];INSTRUMENTOS.bajo(k,T,x,.5,.34);INSTRUMENTOS.bajo(k,T+1.5*Q,x+7,.25,.18)
 ras(k,T,ac,1);ras(k,T+.5*Q,ac,.42,{sube:1,d:.16});ras(k,T+.75*Q,ac,.40,{d:.08});tapa(k,T+Q,.9);ras(k,T+1.5*Q,ac,.74,{sube:1,d:.22});tapa(k,T+1.75*Q,.38)});punteo(k,frase)}
// «¡Olé!» entre unos cuantos: la o se cierra y la e se abre.
const ole=(k,t,v=1)=>{for(const [f,p,q] of [[175,-.3,1],[220,.25,.9],[277,-.1,.8],[330,.35,.62],[415,-.42,.5]]){const a=f*k.r(.985,1.015),t0=t+k.r(0,.022);for(const [u,d,f1,w1,f2,w2,ini,fin,g0] of [[0,.17,450,150,860,220,.92,1.0,.8],[.175,.50,500,170,1880,320,1.16,.98,1]])for(let h=1;h<9;h++){const F=a*h,g=exp(-(((F-f1)/w1)**2))+.40*exp(-(((F-f2)/w2)**2))+.09/h;if(g>.05)k.tono(t0+u,F*ini,F*fin,d,.24*g*q*v*g0,p,.022,1.7,1,.006,6.5)}}}

// Alguien que habla sin que se entienda qué: sílabas con su vocal. Devuelve cuándo acaba.
const habla=(k,t,n,{f=200,prisa=.12,sube=0,v=1,hueco=.03}={})=>{for(let i=0;i<n;i++){const d=prisa*k.r(.7,1.25),F0=f*(1+sube*i/n)*k.r(.92,1.08)*(i===n-1&&!sube?.86:1),q=k.r(.72,1.3);for(let h=1;h<9;h++){const F=F0*h,g=exp(-(((F-620*q)/220)**2))+.62*exp(-(((F-1420*q)/280)**2));if(g>.06)k.tono(t,F*.96,F*1.03,d,.34*g*v,0,.012,1.3,1,.012,9)}k.aire(t,1700,1200,d*.6,.10*v,0,2,.008,2);t+=d+hueco*k.r(.4,1.6)}return t}
// ── Las fichas ──
const S=(dura,vol,hace)=>({dura,vol,hace})
export const SONIDOS={
 // La conga de la última noche, por capas (ver CONGA)
 congaRitmo:S(CONGA.vuelta+.22,.25,k=>{for(let c=0;c<2;c++){const T=.004+c*4*B
  for(const [q,v] of [[0,.62],[1,.46],[2,.52],[3,1]])INSTRUMENTOS.cajon(k,T+q*B,0,0,.62*v)
  for(const [q,f,v] of [[0,205,.34],[.5,262,.20],[1,205,.30],[1.5,262,.22],[2,205,.34],[2.5,262,.28],[2.75,262,.18],[3,176,.62],[3.5,262,.16]]){k.tono(T+q*B,f*1.12,f,.13,.75*v,f>230?.22:-.18,.0016,5.4,3);k.aire(T+q*B,1300,620,.03,.45*v,f>230?.22:-.18,1.2,.0009,6)}
  for(let i=0;i<8;i++)k.aire(T+i*.5*B,k.r(4300,4900),k.r(3500,3900),i===6?.12:.034,(i===6?.34:i%2?.24:.15),.34,1.5,i===6?.03:.007,3)}}),
 congaBajo:S(CONGA.vuelta+.30,.22,k=>{[['C',48],['F',41],['G7',43],['C',48]].forEach(([a,n],i)=>{const T=.004+i*2*B,ac=ACORDE[a],par=i%2,ras=(t,v,u)=>ac.forEach((m,j)=>INSTRUMENTOS.ukelele(k,t+(u?ac.length-1-j:j)*.008,m+12,.2,v*.20,-.2))
  INSTRUMENTOS.bajo(k,T,n,.4,.52);if(par)INSTRUMENTOS.bajo(k,T+B,n,.5,.72);else INSTRUMENTOS.bajo(k,T+1.5*B,n+7,.25,.40)
  ras(T+.5*B,.7,1);ras(T+B,par?1.25:.6);if(!par)ras(T+1.5*B,.7,1)})}),
 congaAire:S(CONGA.vuelta+.30,.20,k=>{enTiempos(k,'marimba','G4 .5, C5 .5, E5 .5, C5 .5, F5 .5, A5 .5, G5 1, F5 .5, D5 .5, B4 .5, D5 .5, E5 .5, D5 .5, C5 1',.62,.12);enTiempos(k,'acordeon','G4 .5, C5 .5, E5 .5, C5 .5, F5 .5, A5 .5, G5 .9, F5 .5, D5 .5, B4 .5, D5 .5, E5 .5, D5 .5, C5 .8',.40,-.10)}),
 congaAire2:S(CONGA.vuelta+.30,.20,k=>{enTiempos(k,'marimba','E5 .5, E5 .5, G5 .5, E5 .5, F5 .5, C5 .5, A5 1, G5 .5, F5 .5, D5 .5, F5 .5, E5 .5, G5 .5, C5 1',.62,.12);enTiempos(k,'acordeon','E5 .5, E5 .5, G5 .5, E5 .5, F5 .5, C5 .5, A5 .9, G5 .5, F5 .5, D5 .5, F5 .5, E5 .5, G5 .5, C5 .8',.40,-.10)}),
 congaCoro:S(CONGA.vuelta+.30,.20,k=>{for(let c=0;c<2;c++){const T=.004+c*4*B;for(const q of [0,1,2])INSTRUMENTOS.palmada(k,T+q*B,0,0,.42,q%2?.3:-.3);eh(k,T+3*B)}}),
 maraca:S(.10,.10,k=>{k.aire(.001,k.r(4300,4900),3500,.045,.8,0,1.4,.008,3);k.aire(.03,3700,3000,.03,.3,0,1.4,.006,4)}),
 // La rumba al fresco (ver RUMBA): cuatro compases tocados, el corte en dos mitades y el remate
 rumbaA:S(RUMBA.vuelta+.5,.23,k=>rumbea(k,['Am','G'],'E5 .75, D5 .25, C5 .5, B4 .5, D5 .75, C5 .25, B4 1')),
 rumbaB:S(RUMBA.vuelta+.5,.23,k=>rumbea(k,['F','E'],'C5 .75, B4 .25, A4 .5, C5 .5, B4 .5, G#4 .5, E4 1')),
 rumbaC:S(RUMBA.vuelta+.5,.23,k=>rumbea(k,['Am','G'],'A4 .5, C5 .5, E5 .5, A5 .5, G5 .5, D5 .5, B4 1')),
 rumbaD:S(RUMBA.vuelta+.5,.23,k=>rumbea(k,['F','E'],'F5 .5, E5 .25, D5 .25, C5 .5, D5 .5, E5 .5, B4 .25, G#4 .25, E4 1')),
 rumbaCajon:S(RUMBA.vuelta+.2,.16,k=>{for(const [q,m,v] of [[0,0,.8],[.75,1,.32],[1,1,.62],[1.75,0,.40],[2.5,0,.62],[3,1,.72],[3.5,1,.34],[3.75,1,.24]])INSTRUMENTOS.cajon(k,.004+q*Q,m,0,v)}),
 rumbaPalmas:S(RUMBA.vuelta+.2,.10,k=>{for(const [q,v] of [[.5,.42],[1,.85],[1.5,.42],[2.5,.62],[3,.9],[3.5,.5]])for(const [d,p] of [[0,-.35],[.007,.3],[.013,.05]])INSTRUMENTOS.palmada(k,.004+q*Q+d*k.r(.6,1.4),0,0,.42*v*k.r(.8,1.1),p)}),
 rumbaOye:S(RUMBA.vuelta+.3,.23,k=>{ras(k,.004,'Am',1.15,{d:.12});tapa(k,.004+.42*Q,.9);for(const q of [1,2,3])k.golpe(.004+q*Q,88,.30,.1,.7)}),
 rumbaTuya:S(RUMBA.vuelta+.3,.23,k=>{for(const q of [0,1,2,3])k.golpe(.004+q*Q,88,q?.36:.46,.1,.75);tapa(k,.004+3.25*Q,.30);ras(k,.004+3.5*Q,'E',.62,{sube:1,d:.2})}),
 rumbaFinA:S(RUMBA.vuelta+.4,.25,k=>{[['Am',.7],['Am',.8],['G',.9],['G',1]].forEach(([a,v],i)=>{const T=.004+i*Q;ras(k,T,a,v,{d:.24});INSTRUMENTOS.bajo(k,T,ACORDE[a][0],.4,.34*v);INSTRUMENTOS.cajon(k,T,0,0,.36*v);tapa(k,T+.5*Q,.5*v)})}),
 rumbaFinB:S(RUMBA.vuelta+1.7,.27,k=>{[['F',.9],['F',.7],['F',1],['E',.8],['E',1.05]].forEach(([a,v],i)=>{const T=.004+i*.5*Q;ras(k,T,a,v,{d:.16,sube:i%2});INSTRUMENTOS.cajon(k,T,i%2,0,.42*v);if(!(i%2))INSTRUMENTOS.bajo(k,T,ACORDE[a][0],.3,.36)});const T=.004+3*Q;ras(k,T,'Am',1.5,{d:1.1,abre:.017});INSTRUMENTOS.bajo(k,T,45,1.2,.6);INSTRUMENTOS.cajon(k,T,0,0,.8);INSTRUMENTOS.palmada(k,T,0,0,.6,.2);ole(k,T+.05,.9)}),
 // La tormenta
 trueno:S(4.8,.40,k=>{k.aire(.0,900,190,.30,.8,.1,1.0,.002,3.2);for(const [t,v] of [[.05,.9],[.17,.6],[.33,.8],[.55,.45]]){k.aire(t,k.r(240,420),90,k.r(.20,.34),v,k.r(-.4,.4),1.3,.004,3.4);k.tono(t,k.r(66,88),36,.55,.75*v,0,.006,2.6,2)}k.aire(.10,120,44,4.4,1.1,-.2,1.9,.10,2.7,3.1);k.aire(.35,82,40,4.2,1.0,.25,2.1,.30,2.4,2.3);k.tono(.12,52,30,3.4,.60,0,.05,3.0,2,.10,5)}),
 truenoLejos:S(5.0,.24,k=>{k.aire(.05,92,40,4.6,1.0,-.35,2.2,.55,2.1,2.6);k.aire(.7,70,38,4.0,.9,.35,2.4,.45,2.3,1.9);k.tono(.2,46,29,3.6,.55,0,.3,2.6,2,.12,4.2)}),
 // Un pitido con su bolita dentro, visto desde lejos y sin pinchar.
 silbato:S(.62,.075,k=>{for(const [t,d,v] of [[.01,.10,.8],[.16,.38,1]]){for(let i=0;i<d*30;i++){const u=t+i/30;k.tono(u,2080*(i%2?1.018:.99),2080*(i%2?.99:1.018),.036,.40*v,0,.004,1.2,2);k.tono(u,2490,2470,.034,.16*v,.1,.004,1.4)}k.aire(t,2100,2000,d,.20*v,0,6,.012,1.6)}}),
 // La gimnasia de la piscina, de ocho en ocho golpes: el bajo salta, y el ukelele le contesta a contratiempo.
 gimnasiaA:S(GIMNASIA.vuelta+.30,.20,k=>gimnasia(k,['C','Am','F','G'],[48,45,41,43],'E5 .5, G5 .5, C6 .5, G5 .5, A5 .75, G5 .25, E5 1, F5 .5, A5 .5, C6 .5, A5 .5, G5 1, - .5, G5 .5')),
 gimnasiaB:S(GIMNASIA.vuelta+.30,.20,k=>gimnasia(k,['F','G','Em','Am'],[41,43,40,45],'A5 .5, A5 .5, C6 .5, A5 .5, B5 .75, A5 .25, G5 1, E5 .5, G5 .5, B5 .5, G5 .5, A5 1.5, - .5')),
 gimnasiaC:S(GIMNASIA.vuelta+.30,.20,k=>gimnasia(k,['F','G','C','C'],[41,43,48,48],'C6 .5, A5 .5, F5 .5, A5 .5, B5 .5, G5 .5, D5 .5, G5 .5, C6 1, G5 .5, E5 .5, C5 1, - 1',1)),
 burbujas:S(.9,.13,k=>{for(let i=0;i<9;i++){const t=.02+i*.085+k.r(0,.03),f=k.r(260,520);k.tono(t,f,f*1.7,.05,.55-.03*i,k.r(-.2,.2),.002,5,2)}k.aire(0,500,260,.7,.35,0,.8,.05,2)}),
 charco:S(.46,.15,k=>{k.tono(.001,270,130,.045,.4,0,.001,6,2);k.aire(.0,1700,620,.07,.8,0,.9,.0012,4);k.aire(.02,950,420,.20,.42,.06,.9,.006,3.2);k.gotas(.07,.26,8,1700,.24,.4)}),
 gotita:S(.22,.10,k=>{k.tono(.001,1180,2050,.020,.7,0,.0008,5);k.aire(.0,3300,1500,.018,.4,0,1.3,.0006,6);k.tono(.03,900,1500,.03,.25,.0,.002,5)}),
 pasoSuelo:S(.17,.09,k=>{k.aire(0,620,260,.05,.8,0,1.1,.002,5);k.tono(.002,130,78,.06,.6,0,.002,5);k.aire(.035,1700,900,.03,.16,0,1.4,.002,5)}),
 goterones:S(.9,.12,k=>{for(let i=0;i<9;i++){const t=.03+.09*i+k.r(-.03,.03),f=k.r(620,1500),p=k.r(-.6,.6);k.tono(t,f*1.5,f*.7,.030,.7*k.r(.5,1),p,.0008,6);k.aire(t,k.r(2200,3800),1300,.028,.5,p,1.2,.0008,6)}}),
 cajaGuitarra:S(.26,.30,k=>{k.tono(.001,232,178,.13,.85,0,.0014,6,3);k.tono(.001,418,392,.08,.42,.1,.0012,7);k.tono(.001,96,84,.16,.40,0,.002,6);k.aire(.0,1300,520,.05,.55,0,1.1,.0008,6)}),
 palmasCorro:S(.24,.16,k=>{for(const [t,p,v] of [[0,-.4,.7],[.008,.35,.62],[.017,-.1,.5],[.026,.5,.36]])INSTRUMENTOS.palmada(k,.001+t,0,0,v,p)}),
 olele:S(.85,.20,k=>ole(k,.004,1)),
 // La megafonía: alguien habla muy lejos del micro.
 megavoz:S(1.05,.17,k=>{let t=.01;for(let i=0;i<5;i++){const d=k.r(.11,.20),f=k.r(205,250)*(i===4?.86:1),q=k.r(.75,1.25);for(let h=1;h<9;h++){const F=f*h,g=exp(-(((F-640*q)/230)**2))+.6*exp(-(((F-1250*q)/260)**2));if(g>.06)k.tono(t,F*.95,F*1.03,d,.34*g,0,.02,1.2,1,.012,9)}k.aire(t,1500,1100,d,.09,0,2.2,.01,2);t+=d+k.r(.015,.05)}}),
 micro:S(.30,.16,k=>{k.pestillo(0,.5);k.golpe(.012,190,.7,0,.7);k.aire(.01,900,420,.09,.5,0,1.1,.003,4)}),
 tropel:S(2.7,.20,k=>{for(let i=0;i<44;i++){const t=.02+i*.055+k.r(-.02,.02),v=sin(PI*min(1,(i+2)/46));k.golpe(t,k.r(95,150),.42*v,k.r(-.5,.5),.7);k.aire(t,k.r(800,1300),500,.035,.30*v,k.r(-.5,.5),1.1,.002,5)}}),
 pitido:S(.12,.09,k=>{k.tono(.001,1568,1568,.09,.7,0,.003,2.6);k.tono(.001,3136,3136,.05,.12,0,.003,4)}),
 flash:S(.75,.20,k=>{k.pestillo(0,.9);k.golpe(.004,300,.5,0,.6);k.aire(.0,5200,2400,.10,.55,0,.9,.001,5);k.tono(.05,2400,5200,.62,.05,0,.2,1.2,1)}),
 pasaPagina:S(.72,.17,k=>{k.papel(.002,.34,.9);k.aire(.0,420,2300,.30,.62,-.3,.8,.12,2.2);k.aire(.24,1500,480,.26,.5,.3,.9,.03,3);k.papel(.36,.18,.5)}),
 // La petanca: acero, arena y madera
 bolaArena:S(.26,.34,k=>{k.tono(.002,168,74,.12,.75,0,.002,6,4);k.aire(.001,900,330,.09,.62,0,1.0,.0014,5);for(let i=0;i<7;i++)k.aire(.012+i*.017+.006*k.r(-1,1),k.r(2600,4600),k.r(1700,2600),.016,.20*(1-i/9),.4*k.r(-1,1),2.2,.001,6)}),
 bolicheArena:S(.16,.20,k=>{k.tono(.001,540,360,.045,.5,0,.001,7,3);k.aire(.001,1500,700,.05,.5,0,1.2,.001,6);for(let i=0;i<3;i++)k.aire(.012+i*.02,k.r(3000,4600),2400,.014,.14,.3*k.r(-1,1),2.4,.001,6)}),
 bolaAcero:S(.62,.30,k=>{for(const [f,g,d] of [[1480,.50,.30],[2310,.38,.24],[3620,.26,.17],[5180,.14,.10]]){k.tono(.001,f*1.006,f,d,g,.12,.0008,6.5,4);k.tono(.004,f*1.021,f*1.018,d*.8,g*.5,-.2,.0008,7,4)}k.aire(.001,5200,2600,.018,.5,0,1.0,.0006,7);k.tono(.001,320,190,.05,.42,0,.001,7,3)}),
 bolaMadera:S(.16,.26,k=>{k.tono(.001,1120,930,.05,.62,0,.001,6.5,4);k.tono(.001,2260,1900,.026,.24,.1,.0008,7);k.aire(.001,2900,1300,.016,.4,0,1.2,.0006,7)}),
 ruedaArena:S(.11,.085,k=>{k.aire(.002,k.r(620,820),k.r(440,560),.10,.8,0,1.1,.03,1.8);k.aire(.004,k.r(2300,3300),k.r(1700,2300),.07,.30,.3*k.r(-1,1),1.8,.016,2.4)}),
 cuenta:S(.12,.22,k=>{k.tono(.001,980,820,.035,.6,0,.0008,7,4);k.tono(.002,2050,1760,.020,.28,.1,.0006,7);k.aire(.001,3400,1500,.012,.42,0,1.1,.0005,7)}),
 palma:S(.12,.13,k=>{k.tono(.001,230,150,.05,.6,0,.0016,6,3);k.aire(.001,980,420,.045,.55,0,1.1,.001,6);k.tono(.002,1620,1600,.05,.07,0,.001,6)}),
 metro:S(.42,.12,k=>{for(let i=0;i<15;i++)k.aire(.004+i*.022,k.r(3000,3900),k.r(2200,2700),.012,.30+.02*i,.3,3,.0008,6);k.tono(.345,1500,1240,.03,.42,.2,.0008,7);k.aire(.345,2600,1200,.02,.4,.2,1.4,.0006,7)}),
 rastro:S(.24,.15,k=>{k.aire(.002,k.r(1050,1500),k.r(700,900),.22,.62,.2*k.r(-1,1),.9,.05,1.6);for(let i=0;i<7;i++)k.aire(.008+i*.028+.01*k.r(-1,1),k.r(2500,4300),k.r(1600,2500),.022,.24,.5*k.r(-1,1),1.8,.002,4);k.aire(.002,330,220,.20,.28,0,1.6,.05,1.8)}),
 // El cuaderno
 // La gente de fondo
 deslizaArena:S(.55,.15,k=>{k.aire(.0,1500,480,.40,.95,0,.8,.02,2.6);k.granos(.02,.36,40,2100,.5);k.tono(.004,150,80,.10,.4,0,.002,5)}),
 chancla:S(.12,.075,k=>{k.aire(0,900,420,.018,.7,0,1.3,.001,5);k.golpe?.(.045,2300,.02,.5);k.aire(.045,2600,1500,.022,.55,0,1.6,.001,6)}),
 loza:S(.22,.07,k=>{for(const [t,f,v] of [[0,2350,.5],[.045,3120,.32],[.11,2710,.22]])k.tono(t,f,f*.995,.09,v,0,.001,7)}),
 garrafaSuelo:S(.34,.13,k=>{k.tono(0,96,62,.12,.8,0,.002,5);k.aire(0,520,260,.07,.5,0,1.1,.002,5);k.tono(.07,210,260,.10,.24,0,.02,4);k.tono(.15,240,200,.10,.16,0,.02,4)}),
 papelito:S(.36,.07,k=>{k.papel(.002,.18,.55);k.aire(.02,1300,2700,.18,.32,0,1.2,.06,3)}),
 escobazo:S(.36,.070,k=>{k.aire(.0,1500,2600,.17,.55,-.15,.8,.05,2.2);k.aire(.13,2600,1500,.18,.70,.15,.8,.02,3);for(let i=0;i<7;i++)k.aire(.03+k.r(0,.24),k.r(2400,4200),2000,.014,.5,k.r(-.3,.3),1.4,.001,6)}),
 fritanga:S(1.5,.045,k=>{k.aire(0,k.r(3600,4200),k.r(3200,3700),1.45,.40,.1,.7,.12,1.2,1.1);for(let i=0;i<15;i++){const t=.05+k.r(0,1.3);k.aire(t,k.r(2600,5200),k.r(1500,2400),k.r(.010,.026),k.r(.35,.9),k.r(-.4,.4),1.3,.0006,6)}}),
 pss:S(.42,.10,k=>{k.aire(0,k.r(2100,2500),1200,.24,.8,0,.9,.012,3.2);k.tono(.0,130,96,.07,.35,0,.004,5)}),
 desinfla:S(2.4,.13,k=>{k.aire(0,3400,1500,2.3,.75,.1,1.1,.03,1.5,1.2);for(let i=0;i<26;i++){const t=.05+.085*i;k.tono(t,k.r(240,330)*(1-i*.012),k.r(190,260)*(1-i*.012),.06,.34*(1-i/34),k.r(-.1,.1),.006,3.4,4)}}),
 brum:S(.86,.075,k=>{for(let i=0;i<15;i++){const t=i*.053,f=86+38*sin(PI*i/15);k.tono(t,f*1.1,f,.050,.8,0,.004,3.2,5);k.aire(t,700,420,.040,.42,.05,1.1,.003,4)}}),
 choquecito:S(.26,.12,k=>{k.tono(.001,620,410,.06,.6,0,.0012,6);k.aire(0,2600,1100,.05,.7,0,1.1,.0008,6);k.tono(.085,880,700,.05,.32,.2,.0012,7);k.aire(.15,1900,900,.03,.3,.2,1.2,.001,7)}),
 ronquido:S(2.7,.085,k=>{for(let i=0;i<26;i++){const t=.02+i*.043,v=.25+.75*sin(PI*min(1,(i+1)/27));k.tono(t,k.r(66,72),k.r(48,54),.046,.72*v,0,.006,2,5);k.aire(t,k.r(420,560),300,.036,.20*v,0,1.4,.006,2.4)}k.aire(1.42,1500,820,.95,.30,0,3.2,.28,1.7);k.tono(1.44,640,520,.8,.05,0,.25,1.6,1)}),
 arenita:S(.32,.10,k=>{k.granos(0,.22,26,3000,.42);k.aire(0,2300,1300,.20,.45,0,.9,.02,3)}),
 lapiz:S(.20,.10,k=>{for(let i=0;i<3;i++)k.aire(.002+i*.055,k.r(2300,3100),k.r(1500,2000),.05,.5,0,1.5,.008,3)}),
 ceras:S(1.75,.12,k=>{for(let i=0;i<21;i++){const t=.01+i*.076+.012*k.r(-1,1),v=.30+.5*sin(PI*min(1,(i+1)/20))**.6;k.aire(t,k.r(1300,1750),k.r(820,1100),.074,v,.35*sin(i*1.9),1.15,.018,2.1);k.aire(t,k.r(420,520),k.r(300,380),.07,.24*v,.3*sin(i*1.9),1.6,.02,2.4)}}),
 cerita:S(.42,.12,k=>{for(let i=0;i<5;i++)k.aire(.004+i*.07,k.r(1300,1750),k.r(820,1100),.068,.6,.2*sin(i*2),1.15,.016,2.1)}),
 hojaEntra:S(.62,.11,k=>{k.papel(.004,.24,.72);k.aire(.0,520,1900,.26,.42,-.1,.8,.12,2.6)}),
 hojaCae:S(.34,.15,k=>{k.aire(.001,980,320,.09,.9,0,1,.0012,5);k.tono(.002,190,92,.10,.5,0,.002,6,4);k.papel(.03,.13,.4)}),
 hojaVuela:S(.6,.10,k=>{k.papel(.002,.20,.5,.1);k.aire(.04,700,2600,.34,.5,.2,.8,.16,2.8)}),
 pegatina:S(.30,.20,k=>{k.aire(.001,1500,520,.05,.95,0,1.1,.0008,6);k.tono(.001,320,150,.075,.75,0,.0014,6,4);k.aire(.012,3400,1800,.05,.3,.05,1,.001,5);k.tono(.055,540,560,.05,.10,0,.004,5)}),
 // Los ratos: el balón, las pompas
 chut:S(.34,.20,k=>{k.tono(.001,205,82,.13,.95,0,.0012,5.4,4);k.aire(.0,1250,320,.055,.75,0,1.0,.0007,5);k.tono(.004,430,300,.05,.24,0,.001,6);k.aire(.03,700,1500,.16,.12,0,1.4,.03,3)}),
 chutito:S(.20,.12,k=>{k.tono(.001,232,128,.085,.80,0,.0014,6,4);k.aire(.0,820,300,.035,.45,0,1.1,.0008,5)}),
 // Un globo de agua que revienta, y la goma al cogerlo
 chof:S(.75,.19,k=>{k.tono(.001,340,150,.05,.45,0,.001,6,2);k.aire(.0,2600,900,.09,.95,0,.8,.0008,4);k.aire(.012,1500,480,.34,.8,.08,.8,.004,3);k.gotas(.06,.46,20,1900,.30,.5);k.tono(.01,170,82,.12,.55,0,.002,5,2)}),
 goma:S(.22,.10,k=>{k.tono(.001,300,430,.06,.5,0,.004,4,3);k.tono(.075,410,270,.08,.42,0,.004,4,3);k.aire(.0,900,1500,.05,.22,0,2,.003,4)}),
 // El pato de goma, y el viento que llega de golpe
 patito:S(.30,.13,k=>{for(const [t,a,b,d,g] of [[.001,760,1240,.075,.8],[.095,1120,820,.13,.55]]){for(const [h,v] of [[1,.62],[2,.42],[3,.26],[4,.12]])k.tono(t,a*h,b*h,d,v*g,0,.010,1.6,1,.03,34);k.aire(t,2100,3000,d*.8,.22*g,0,2,.012,2.4)}}),
 racha:S(1.5,.13,k=>{k.aire(0,380,1250,.62,.9,-.35,.9,.30,1.3);k.aire(.42,1250,420,.95,.75,.35,.9,.10,1.6);k.aire(.10,2600,3600,.70,.16,.2,1.4,.25,1.6);for(let i=0;i<6;i++)k.papel(.25+i*.13,.07,.16)}),
 soplido:S(2.1,.055,k=>{k.aire(0,900,1500,1.4,.7,0,1.7,.10,1.1);k.aire(.05,2600,3400,1.2,.18,0,2,.15,1.2)}),
 pompa:S(.16,.13,k=>{k.tono(.001,560,1180,.045,.75,0,.0016,5.2,1);k.tono(.002,1120,2300,.03,.20,0,.001,6,1);k.aire(.004,3200,5200,.028,.35,0,1.2,.0008,5);k.gotas(.03,.08,3,2600,.10,.3)}),
 globito:S(.24,.12,k=>{k.tono(.002,430,820,.075,.75,0,.006,4.6,1);k.tono(.004,860,1640,.05,.16,0,.004,5,1);k.papel(.05,.08,.16)}),
 palote:S(.62,.15,k=>{INSTRUMENTOS.marimba(k,.004,72,.2,.95);k.aire(.0,2300,1500,.055,.42,0,1.4,.01,3)}),
 rasgaSobre:S(.52,.13,k=>{k.granos(.0,.40,42,2600,.60);k.aire(.0,1500,3900,.36,.62,.1,1,.03,1.8);k.aire(.34,1200,500,.09,.5,0,1,.002,5)}),
 cromo:S(.20,.14,k=>{k.aire(.001,2600,1200,.035,.75,0,1.2,.0008,5);k.tono(.001,250,180,.04,.35,0,.001,7);k.aire(.03,3000,2200,.04,.2,0,1,.004,4)}),
 // Lanzar y dar
 zas:S(.34,.12,k=>{k.aire(.0,420,1500,.20,.9,0,1.3,.09,3);k.aire(.05,900,520,.18,.5,0,1.6,.04,3.4)}),
 lata:S(.55,.16,k=>{const f=k.r(520,760);k.metal(.001,f,.46,.30);k.metal(.0015,f*1.83,.22,.18,.05);k.aire(.0,2100,760,.045,.5,0,1.1,.0008,5);k.metal(.09,f*1.31,.12,.12,-.05)}),
 lataCae:S(.66,.13,k=>{for(const [t,g] of [[.001,.8],[.12,.45],[.20,.28],[.26,.17]]){const f=k.r(600,980);k.metal(t,f,.34*g,.16);k.aire(t,1700,700,.04,.4*g,0,1.1,.0008,5)}}),
 pinaMadera:S(.34,.17,k=>{k.madera(.001,k.r(190,240),.9)}),
 pinaSuelo:S(.26,.12,k=>{k.aire(.001,620,220,.09,.9,0,1.2,.0012,5);k.granos(.004,.10,9,1700,.35)}),
 ramas:S(.62,.12,k=>{k.granos(0,.45,34,2100,.55);k.aire(0,1300,3000,.40,.5,0,.9,.05,2.4)}),
 // Ping-pong
 pala:S(.13,.26,k=>{k.tono(.0008,1180,1090,.050,.80,0,.0006,7,4);k.tono(.0008,2620,2480,.022,.30,0,.0004,8);k.aire(.0004,1900,900,.020,.62,0,1.3,.0004,6);k.tono(.001,410,330,.035,.36,0,.0008,7)}),
 palaCorta:S(.17,.18,k=>{k.aire(.0004,2300,1300,.075,.72,0,1.3,.004,4);k.tono(.001,920,860,.045,.5,0,.001,7,4)}),
 mesa:S(.12,.22,k=>{k.tono(.0006,1720,1640,.036,.72,0,.0004,7.5,4);k.tono(.0006,3380,3300,.016,.22,0,.0003,8);k.aire(.0003,2600,1300,.012,.42,0,1.4,.0003,6);k.tono(.001,260,205,.055,.34,0,.001,6.5)}),
 red:S(.26,.16,k=>{k.aire(.001,900,300,.10,.85,0,1.2,.002,5);k.tono(.002,150,104,.13,.55,0,.003,5.5);k.granos(.01,.10,8,1700,.25)}),
 canto:S(.18,.24,k=>{k.tono(.0006,2250,2100,.05,.62,0,.0004,7,4);k.aire(.0004,3000,1500,.02,.6,0,1.2,.0003,6);k.tono(.001,520,400,.05,.4,0,.0008,7)}),
 // Animales
 miau:S(.72,.15,k=>{const f=k.r(560,640);k.tono(.004,f*.78,f*1.28,.24,.42,0,.05,1.0,1,.012,9);k.tono(.004,2*f*.78,2*f*1.28,.24,.30,0,.05,1.0,1,.012,9);k.tono(.22,f*1.28,f*.70,.42,.46,0,.012,1.7,1,.014,8);k.tono(.22,2*f*1.28,2*f*.70,.40,.30,0,.012,1.9,1,.014,8);k.tono(.22,3*f*1.28,3*f*.72,.32,.16,0,.012,2.2,1);k.aire(.02,1900,1300,.5,.06,0,2.4,.08,2)}),
 bufido:S(.62,.16,k=>{k.aire(.0,5200,3300,.50,.85,0,.9,.02,2.2);k.aire(.02,2600,1500,.40,.45,0,1.4,.015,2.6);k.granos(.0,.22,26,4200,.35)}),
 trino:S(.36,.11,k=>{const f=k.r(330,380);k.tono(.004,f,f*1.72,.30,.6,0,.03,1.1,1,.05,27);k.tono(.004,2*f,2*f*1.72,.30,.30,0,.03,1.3,1,.05,27)}),
 olisqueo:S(.14,.07,k=>{k.aire(.0,1900,3000,.05,.6,0,1.6,.012,4);k.aire(.07,2800,1700,.05,.4,0,1.6,.012,4)}),
 lametea:S(.16,.08,k=>{k.aire(.0,900,2200,.05,.6,0,2.4,.006,5);k.tono(.045,520,300,.05,.35,0,.004,5)}),
 lataSuelo:S(.5,.12,k=>{k.metal(.0,1500,.24,.55);k.golpe(.0,240,.45,0,.6);k.metal(.09,1750,.16,.25)}),
 ronroneo:S(1.5,.10,k=>{for(let i=0;i<34;i++){const t=.004+i*.0425;k.tono(t,74,58,.036,.72*(.6+.4*sin(PI*i/34)),0,.004,4);k.aire(t,280,170,.03,.36,0,1.3,.005,4)}}),
 gaviota:S(1.1,.11,k=>{for(const [t,g] of [[.0,.8],[.30,1],[.60,.75]]){k.tono(t,980,1420,.09,.4*g,0,.012,1.2,1,.02,26);k.tono(t+.085,1420,860,.17,.5*g,0,.006,2.0,1,.02,26);k.tono(t+.085,2840,1720,.15,.16*g,0,.006,2.4,1);k.aire(t,1700,1200,.22,.10*g,0,3,.02,2)}}),
 abubilla:S(.86,.13,k=>{for(let i=0;i<3;i++){k.tono(.01+i*.22,545,505,.135,.8,0,.018,1.7,1);k.tono(.01+i*.22,1090,1010,.10,.10,0,.02,2)}}),
 cotorra:S(.6,.09,k=>{for(let i=0;i<4;i++){const t=.005+i*.13,f=k.r(1500,2100);k.tono(t,f,f*.72,.09,.42,0,.004,2.2,1,.06,55);k.aire(t,3000,2100,.08,.4,0,2.4,.004,3)}}),
 rana:S(.62,.13,k=>{for(const [t,g] of [[.004,.8],[.30,1]]){for(let i=0;i<9;i++){const q=t+i*.021,f=k.r(300,330)*(1+.02*i);k.tono(q,f,f*.86,.020,.55*g*sin(PI*(i+1)/10),0,.002,2,2);k.tono(q,f*2.7,f*2.4,.016,.22*g,0,.002,2.4)}}}),
 // La urraca: una carraca corta y áspera. Y el pico en la chapa.
 urraca:S(.66,.105,k=>{for(let i=0;i<6;i++){const t=.004+i*.092,f=k.r(1220,1400);k.tono(t,f,f*.78,.058,.36,0,.003,2.6,1,.075,46);k.tono(t,2.1*f,1.7*f,.045,.12,0,.003,3,1,.05,46);k.aire(t,k.r(2500,2900),1650,.060,.60,0,1.5,.003,3.2)}}),
 // Los tesoros: el carrete, la caracola (tirón, salida, la pedorreta y el toque bueno) y el ferri que contesta.
 trinquete:S(.09,.13,k=>{k.pestillo(0,.55);k.madera(.001,1480,.26);k.tono(.001,2650,2300,.018,.20,0,.0006,6)}),
 tirona:S(.36,.17,k=>{k.aire(0,240,520,.17,.95,0,2.6,.02,2.4);k.tono(0,88,150,.15,.46,0,.012,2.4,1);k.granos(.05,.22,15,1500,.42)}),
 descorcha:S(.42,.24,k=>{k.tono(.001,190,640,.075,.95,0,.002,4.0,1);k.aire(0,760,300,.10,.85,0,1.4,.001,5);k.golpe(.004,118,.6,0,.8);k.granos(.02,.30,20,1700,.42);k.gotas(.05,.28,7,1800,.2,.4)}),
 pedorreta:S(.78,.17,k=>{let t=.004;while(t<.58){const u=t/.58,f=(236-92*u)*k.r(.88,1.12);k.tono(t,f*1.25,f*.8,.026,.74*(1-.5*u),k.r(-.08,.08),.002,3,1);k.tono(t,f*2.7,f*1.9,.017,.30*(1-.5*u),0,.002,4);k.aire(t,980,520,.020,.55*(1-.4*u),0,1.2,.001,4);t+=(.020+.015*u)*k.r(.85,1.15)}k.gotas(.08,.5,10,1700,.24,.4)}),
 bocina:S(2.5,.25,k=>{const D=2.05;for(const [h,g] of [[1,.60],[2,.47],[3,.31],[4,.18],[5,.11],[6,.065],[7,.04]])k.tono(.004,h*160,h*196,D,g*.60,h%2?-.05:.05,.12,.85,4,.0055,5.1);k.aire(0,520,640,D*.96,.24,0,2.2,.09,1.1);k.aire(0,1700,1200,.16,.32,0,1.2,.01,3)}),
 inspira:S(1.1,.09,k=>{k.aire(0,520,1650,.95,.9,0,1.5,.35,.9);k.aire(.05,1500,2900,.85,.22,0,2,.4,1)}),
 hipido:S(.20,.14,k=>{k.tono(.001,520,980,.075,.8,0,.004,3,1);k.tono(.001,1040,1960,.05,.25,0,.004,4,1);k.aire(0,1500,2600,.05,.25,0,1.4,.004,4)}),
 barco:S(3.5,.24,k=>{for(const [f,g] of [[73.4,.55],[110,.44],[146.8,.28],[220,.16],[293.6,.08]]){k.tono(.01,f*.985,f,2.8,g*.55,-.06,.18,.5,1,.002,3.1);k.tono(.01,f*1.006,f*1.006,2.8,g*.40,.10,.24,.5)}k.aire(0,240,200,2.8,.5,0,1.4,.22,1);k.aire(0,900,700,2.6,.09,0,1.2,.2,1)}),
 // La radio del cajón: el mar de fondo, el silbido al pasar de una emisora a otra, el partido y el parte.
 estatica:S(2.0,.055,k=>{k.aire(0,2050,1850,1.95,.85,0,.6,.22,1);k.granos(.05,1.8,62,3000,.34);k.aire(.5,900,1100,.7,.25,0,1.4,.2,1.6)}),
 silboOnda:S(.17,.045,k=>{k.tono(0,930,970,.155,.55,0,.035,1.1,1,.022,13);k.tono(0,1860,1940,.14,.12,0,.035,1.2,1,.022,13)}),
 radioFutbol:S(2.45,.17,k=>{k.aire(0,600,760,2.4,.42,0,.6,.25,1);k.granos(.1,2.1,40,1500,.10);habla(k,.03,15,{f:196,prisa:.108,sube:.42,v:.85,hueco:.016})}),
 radioGol:S(2.9,.19,k=>{k.aire(0,620,1050,2.8,.95,0,.55,.10,1.1);k.aire(.1,1500,1900,2.4,.35,0,.8,.2,1.3);const f=262;for(let h=1;h<10;h++){const F=f*h,g=exp(-(((F-500)/170)**2))+.5*exp(-(((F-900)/210)**2))+.06/h;if(g>.04){k.tono(.02,F*.80,F*1.12,1.30,.30*g,0,.02,1,1,.012,6);k.tono(1.26,F*1.12,F*1.02,.66,.26*g,0,.03,1.6,1,.018,6.6)}}habla(k,1.98,4,{f:285,prisa:.15,v:.6})}),
 radioParte:S(2.7,.15,k=>{const t=habla(k,.02,6,{f:112,prisa:.155,hueco:.03});habla(k,t+.34,5,{f:106,prisa:.17,hueco:.04})}),
 sintoniza:S(.30,.12,k=>{k.pestillo(.001,.8);k.tono(.03,96,110,.2,.30,0,.02,2.4)}),
 pincha:S(.34,.13,k=>{k.tono(.001,2600,3300,.045,.55,0,.001,4,1);k.aire(.001,4200,2600,.03,.3,0,1.6,.0006,5);const f=k.r(540,600);for(const [h,g] of [[1,.5],[2,.34],[3,.16]])k.tono(.045,f*h,f*h*1.5,.13,g,0,.010,2,1,.02,14)}),
 // El mural: el mazazo, el grifo que chirría y la ballena cuando por fin echa agua.
 mazo:S(.30,.17,k=>{k.golpe(.001,150,.9,0,.9);k.madera(.001,520,.55);k.madera(.004,860,.30);k.metal(.003,2900,.10,.10);k.aire(.001,1300,500,.05,.35,0,.9,.0008,5);k.granos(.02,.10,6,1500,.2)}),
 chirria:S(.42,.055,k=>{k.tono(0,1150,1560,.17,.5,0,.03,1.6,1.6,.03,31);k.tono(.19,1500,1080,.18,.42,0,.03,1.8,1.4,.03,27);k.aire(0,2300,1900,.36,.14,0,3,.04,1.3)}),
 chorroAgua:S(2.6,.080,k=>{k.aire(0,1300,1450,2.6,.85,-.2,.5,.45,.9);k.aire(0,2900,2700,2.6,.30,.25,.7,.45,.9);k.gotas(.1,2.3,46,1700,.30,.7)}),
 revienta:S(1.1,.20,k=>{k.golpe(0,170,.7,0,.9);k.aire(0,700,3000,.16,1,0,.7,.002,2);k.aire(.07,2800,1300,.95,.8,0,.6,.01,1.6);k.gotas(.08,.9,34,2000,.4,.9)}),
 // La cámara que cuelga del pino: el coscorrón, la rama, el vaho y la manga en el cristal.
 coco:S(.26,.20,k=>{k.madera(.001,470,.75);k.golpe(.001,230,.55,0,.7);k.tono(.004,980,640,.07,.22,0,.001,4,1)}),
 astilla:S(.55,.13,k=>{k.madera(.001,760,.6);k.aire(.0,2600,1100,.05,.5,0,1.2,.0008,5);k.madera(.05,1120,.28);k.granos(.04,.42,16,2700,.30)}),
 vaho:S(.75,.10,k=>{k.aire(0,760,430,.56,.95,0,.9,.09,1.3);k.aire(0,2500,1500,.50,.24,0,1,.11,1.6)}),
 friega:S(.17,.08,k=>{k.tono(.001,1480,2050,.10,.42,0,.022,1.5,1,.018,38);k.tono(.001,2960,4100,.08,.12,0,.022,1.6,1,.018,38);k.aire(0,2600,3200,.11,.40,0,2.4,.02,2)}),
 // Las chapas: una lengüeta para su nota (Mi5), el brinco, en la cabeza y entre los dientes.
 kalimba:S(1.05,.20,k=>INSTRUMENTOS.kalimba(k,.003,76,1,1)),
 salta:S(.30,.13,k=>{k.pestillo(0,.7);k.tono(.004,900,2300,.10,.34,0,.002,3);k.metal(.012,4700,.13,.42);k.aire(.002,1900,3600,.09,.30,0,1.4,.002,3)}),
 clonc:S(.34,.17,k=>{k.madera(.001,430,.9);k.tono(.001,310,236,.13,.5,0,.0015,5);k.metal(.004,3900,.22,.5)}),
 tapon:S(.22,.15,k=>{k.pestillo(0,1);k.metal(.002,3300,.10,.6);k.madera(.002,980,.5)}),
 picochapa:S(.30,.10,k=>{k.aire(.001,5200,2600,.012,.9,0,1.2,.0006,6);k.tono(.001,2310,2290,.16,.34,-.1,.0008,7);k.tono(.001,3870,3850,.10,.22,.1,.0008,7.5);k.tono(.002,5640,5600,.06,.12,0,.0008,8)}),
 // Las alas secas al saltar, un trrr corto; y en el suelo, el muslo contra el ala.
 saltaAlas:S(.42,.085,k=>{k.aire(.001,1500,620,.035,.8,0,1.4,.0012,5);for(let i=0;i<17;i++){const t=.012+i*.0205,g=sin(PI*min(1,(i+2)/7)/2)*(1-i/19);k.aire(t,k.r(3300,4100),2200,.013,.75*g,k.r(-.12,.12),2.4,.0012,4)}}),
 saltamontes:S(.92,.045,k=>{for(let j=0;j<4;j++)for(let i=0;i<9;i++){const t=.004+j*.225+i*.0165;k.aire(t,k.r(5200,6000),4300,.011,.62*sin(PI*(i+1)/10)*(.6+.13*j),0,3.4,.0016,4)}}),
 aleteo:S(.50,.11,k=>{for(let i=0;i<7;i++)k.aire(.002+i*.058,k.r(700,900),k.r(320,420),.050,.85*(1-i*.10),k.r(-.2,.2),.9,.008,2.6)}),
 chasquido:S(.34,.09,k=>{for(let i=0;i<6;i++){const t=.002+i*.045;k.tono(t,k.r(2500,3000),1700,.026,.5,0,.0012,4,1);k.aire(t,2600,1500,.022,.6,0,1.6,.001,4)}}),
 pincitas:S(.24,.12,k=>{for(const t of [.001,.085,.15])k.madera(t,k.r(1150,1500),.5)}),
 polaroid:S(.92,.13,k=>{k.pestillo(0,.7);k.golpe(.02,210,.4,0,.7);for(const [t,d] of [[.10,.20],[.36,.17],[.56,.24]]){k.aire(t,520,640,d,.8,0,3.2,.02,1.2);k.tono(t,118,124,d,.34,0,.02,1.2,4);k.aire(t,2100,2300,d,.22,.1,4,.02,1.2)}k.papel(.62,.16,.5)}),
 enfoca:S(.12,.05,k=>{k.tono(.001,1760,1760,.03,.5,0,.002,5);k.tono(.055,2217,2217,.04,.5,0,.002,5)}),
 grillo:S(.5,.05,k=>{for(let i=0;i<9;i++)k.tono(.004+i*.034,4350,4280,.022,.6*sin(PI*(i+1)/10),0,.004,2)}),
 // Una risa que se escapa, tapada con la mano.
 risita:S(.72,.10,k=>{const f=k.r(430,520);for(let i=0;i<5;i++){const t=.004+i*.112,g=1-.13*i;k.tono(t,f*1.10*(1-.03*i),f*.86*(1-.03*i),.070,.62*g,0,.012,2.2,1,.01,18);k.tono(t,2.04*f*1.10,2.04*f*.86,.055,.26*g,0,.012,2.6,1);k.aire(t,1500,1050,.060,.30*g,0,2.4,.008,3)}}),
 riinriin:S(1.05,.13,k=>{for(const t of [0,.19]){for(let i=0;i<5;i++)k.metal(t+i*.026,2310*(i%2?1.004:1),.34,.34-.03*i);k.metal(t,3480,.55,.30);k.metal(t+.004,5230,.28,.14,.1)}}),
 saco:S(.42,.13,k=>{k.golpe(0,120,.8,0,1.1);k.aire(0,900,260,.20,.8,0,.8,.006,3);k.granos(.02,.16,10,1300,.35);k.pestillo(.07,.16)}),
 soga:S(.62,.050,k=>{for(let i=0;i<9;i++){const t=.02+i*.052+k.r(0,.02);k.tono(t,k.r(205,250)+i*7,k.r(180,215)+i*7,.045,.5*sin(PI*(i+1)/10),0,.004,4,0,2)}k.granos(.02,.44,16,820,.20)}),
 lona:S(.66,.17,k=>{k.golpe(0,96,.9,0,1.2);k.aire(0,520,190,.30,1,0,.8,.008,3);k.aire(.06,1500,700,.22,.35,.1,1.2,.02,3);k.tono(.16,150,118,.24,.28,0,.03,3)}),
 bostezo:S(1.5,.11,k=>{k.tono(.05,360,610,.55,.42,0,.20,1.2,1,.03,5);k.tono(.55,610,300,.72,.40,0,.05,1.5,1,.04,5);k.tono(.05,720,1220,.55,.12,0,.2,1.2);k.tono(.55,1220,600,.72,.11,0,.05,1.5);k.aire(.0,900,1700,.55,.5,0,1.4,.2,1.5);k.aire(.55,1700,600,.85,.6,0,1.2,.06,1.7)}),
 estornudo:S(.92,.17,k=>{k.aire(0,700,2100,.34,.6,0,1.6,.22,2);k.tono(.04,420,640,.28,.28,0,.14,2);k.aire(.40,3600,1100,.28,1.5,0,.8,.004,3.2);k.golpe(.40,260,.7,0,.7);k.tono(.40,720,300,.24,.55,0,.004,3.4)}),
 mordida:S(.16,.12,k=>{k.golpe(0,210,.55,0,.5);k.aire(0,2600,1200,.03,.5,0,1.2,.001,5);k.granos(.01,.05,6,2100,.22)}),
 paloSuelo:S(.20,.12,k=>{k.tono(0,560,430,.06,.6,0,.001,7);k.tono(.001,1380,1220,.035,.3,0,.001,8);k.golpe(0,170,.35,0,.5);k.tono(.055,520,420,.045,.3,.1,.001,8)}),
 zumbido:S(.62,.08,k=>{for(let i=0;i<7;i++)k.aire(.01+i*.075,900+60*i,520,.07,.7*(1-i*.11),0,1.8,.03,2.4)}),
 roe:S(.16,.07,k=>{k.granos(0,.10,9,1500,.40);k.tono(.01,330,250,.05,.3,0,.002,6)}),
 guau:S(.30,.20,k=>{const f=k.r(300,350);k.tono(0,f*1.55,f*.72,.15,.62,0,.006,3.2,1);k.tono(0,2*f*1.55,2*f*.70,.13,.50,0,.006,3.4,1);k.tono(0,3.1*f*1.5,3.1*f*.66,.10,.26,0,.005,4,1);k.aire(0,1500,620,.13,.55,0,1.1,.006,3.4);k.aire(.0,3000,1500,.05,.18,0,1.4,.004,5)}),
 gemido:S(.52,.09,k=>{const f=k.r(760,860);k.tono(.01,f,f*1.42,.20,.5,0,.05,1.0,1,.010,8);k.tono(.20,f*1.42,f*.96,.26,.46,0,.012,1.6,1,.012,8);k.tono(.01,2*f,2*f*1.42,.20,.12,0,.05,1.0,1);k.tono(.20,2*f*1.42,2*f*.96,.24,.10,0,.012,1.8,1)}),
 chapita:S(.22,.05,k=>{for(const [t,f] of [[0,4300],[.035,5150],[.06,4700]])k.metal(t+k.r(0,.008),f*k.r(.97,1.03),.14,.5)}),
 zarpas:S(.12,.07,k=>{k.golpe(0,118,.55,0,.5);k.granos(0,.05,9,2400,.30);k.golpe(.052,134,.42,0,.45)}),
 patita:S(.12,.12,k=>{k.golpe(0,122,.8,0,.7);k.aire(0,700,300,.05,.25,0,1.2,.004,4)}),
 sacudida:S(.78,.12,k=>{for(let i=0;i<9;i++){const t=.02+i*.075,f=1-i*.075;k.aire(t,900,420,.055,.75*f,0,1.1,.006,3.4);k.golpe(t+.01,160,.26*f,0,.45);if(i%2)k.metal(t+.012,k.r(4300,5200),.10,.22*f)}}),
 rascado:S(.20,.06,k=>{k.aire(0,2300,3100,.09,.55,0,1.4,.02,2.6);k.aire(.09,2900,2100,.09,.45,0,1.4,.02,2.8)}),
 jadeo:S(.30,.08,k=>{k.aire(0,700,1500,.13,.8,0,1.3,.05,2.6);k.aire(.15,1300,600,.13,.6,0,1.3,.03,3)}),
 tronco:S(.40,.22,k=>{k.golpe(.001,120,.9,0,1);k.madera(.002,165,.7);k.granos(.02,.22,18,1800,.35)}),
 // Cosas de los planes
 hielo:S(.40,.14,k=>{for(const [t,f,g] of [[.001,2350,.9],[.05,2980,.55],[.11,2140,.4],[.17,3260,.25]]){k.tono(t,f,f*.995,.11,.42*g,k.r(-.2,.2),.0008,7);k.tono(t,f*2.41,f*2.4,.05,.14*g,0,.0006,8);k.aire(t,3200,1900,.018,.3*g,0,1.3,.0005,6)}}),
 puertaNevera:S(.5,.14,k=>{k.golpe(.001,170,.5,0,.8);k.aire(.02,500,1700,.36,.55,0,.8,.10,2)}),
 gancho:S(.34,.15,k=>{k.metal(.001,1320,.42,.18);k.metal(.045,1760,.25,.14);k.pestillo(.0,.35)}),
 cuerdaTensa:S(.5,.12,k=>{k.tono(.0,86,132,.32,.6,0,.05,2.2,1);k.granos(.0,.32,18,900,.35);k.tono(.30,220,210,.16,.35,0,.002,6)}),
 farol:S(.95,.13,k=>{k.pestillo(0,.22);INSTRUMENTOS.celesta(k,.03,76,.5,.9);k.tono(.03,164.8,164.8,.7,.22,0,.09,2.2)}),
 palanca:S(.7,.22,k=>{k.pestillo(0,.6);k.golpe(.10,140,.95,0,1.2);k.metal(.11,310,.42,.4);k.tono(.16,58,58,.5,.34,0,.04,2)}),
 tarro:S(.40,.15,k=>{k.loza(.001,1480,.8,0);k.metal(.04,2100,.16,.12);k.aire(.05,900,500,.05,.3,0,1.4,.002,5)}),
 chispita:S(.7,.08,k=>{INSTRUMENTOS.celesta(k,.002,88,.4,.7,k.r(-.3,.3));INSTRUMENTOS.celesta(k,.075,95,.4,.42,k.r(-.3,.3))}),
 palada:S(.42,.13,k=>{k.granos(0,.28,34,2300,.55);k.aire(0,900,2100,.24,.7,0,.9,.04,3)}),
 flan:S(.44,.18,k=>{k.tono(.001,150,66,.16,.85,0,.002,5,4);k.aire(.0,480,190,.12,.7,0,1.1,.0015,5);k.granos(.03,.18,16,1900,.3)}),
 tiza:S(.36,.09,k=>{for(let i=0;i<4;i++)k.aire(.002+i*.075,k.r(2700,3500),k.r(2100,2600),.066,.55,0,2,.012,2.4)}),
 xilo:S(.60,.17,k=>{INSTRUMENTOS.marimba(k,.002,72,.3,.95)}),
 palmada:S(.12,.12,k=>{INSTRUMENTOS.palmada(k,.001,0,0,.95)}),
 piedrita:S(.34,.15,k=>{for(const [t,g] of [[.001,.9],[.10,.42],[.165,.22]]){k.madera(t,k.r(640,780),.55*g);k.aire(t,3200,1500,.02,.6*g,0,1.3,.0005,6)}}),
 brinco:S(.30,.17,k=>{k.golpe(.001,150,.8,0,.9);k.aire(.0,1500,600,.05,.4,0,1,.001,5)}),
 altavoz:S(1.3,.16,k=>{for(const [t,m] of [[.0,79],[.20,76],[.40,72],[.62,79]]){const f=hz(m);k.tono(t,f,f,.50,.40,0,.004,3.2);k.tono(t,2.01*f,2*f,.30,.12,0,.004,4);k.tono(t,3.02*f,3*f,.2,.07,0,.004,5)}}),
 acople:S(.55,.05,k=>{k.tono(.0,1900,2140,.42,.5,0,.16,1,1,.01,12);k.aire(0,1900,2200,.4,.2,0,9,.1,1.5)}),
 chorrito:S(.42,.12,k=>{k.aire(.0,1600,3000,.26,.8,0,1.2,.02,2.4);k.gotas(.16,.16,7,1500,.24,.3)}),
 bocata:S(.5,.13,k=>{k.granos(0,.12,12,2300,.5);k.aire(.0,900,380,.10,.5,0,1.2,.004,4);k.granos(.2,.12,8,1900,.3)}),
 carrito:S(2.0,.12,k=>{const n=[76,79,84,83,79,81,79];n.forEach((m,i)=>INSTRUMENTOS.celesta(k,.01+i*.21,m,.5,.8,(i%2?.15:-.15)))}),
 petanca:S(.42,.22,k=>{k.metal(.001,1480,.8,.30);k.metal(.0015,2210,.4,.20,.08);k.aire(0,2600,1000,.02,.6,0,1.1,.0005,6);k.golpe(.05,120,.5,0,.8)}),
 olita:S(2.6,.17,k=>{k.aire(0,360,1500,.95,.9,-.2,.8,.5,1.6);k.aire(.55,1500,420,1.5,.7,.2,.8,.3,1.8);k.granos(.8,1.3,60,3400,.20)}),
 caracola:S(1.4,.10,k=>{k.aire(0,300,760,.6,.7,-.2,1.4,.25,2);k.aire(.45,720,260,.85,.6,.2,1.3,.2,2.2)})
}
// Lo que efectos.js necesita saber de cada uno, músicas incluidas.
Object.assign(SONIDOS,RUIDOS_BICI,RUIDOS_BAR,RUIDOS_ESCONDITE,RUIDOS_SELF,RUIDOS_SUPER)
export const duracionViva=id=>id.startsWith('musica-')?MUSICAS[id.slice(7)]?.dura:SONIDOS[id]?.dura
export const volumenVivo=id=>id.startsWith('musica-')?.21:SONIDOS[id]?.vol
export function tocarVivo(id,k){id.startsWith('musica-')?MUSICAS[id.slice(7)].toca(k):SONIDOS[id].hace(k)}
// Una vuelta de guitarra sin final, para que se enlace con la siguiente: tres compases de arpegio y, si hay, un silbido.
export const VUELTA=9*60/104
function vuelta(id,acordes,melodia){const s=60/104,M=[];let b=0;if(melodia)for(const q of melodia.split(',')){const [n,d]=q.trim().split(/\s+/);if(n!=='-')M.push([b*s,midi(n),+d*s]);b+=+d}
 MUSICAS[id]={dura:VUELTA+1.1,toca(k){acordes.split(' ').forEach((a,i)=>{const ac=ACORDE[a],T=.01+i*3*s,B=ac[0]+(ac[0]<43?12:0);INSTRUMENTOS.guitarra(k,T,B-(B>50?12:0),1.4,.62,-.16);[1,2,3,2,1].forEach((j,n)=>INSTRUMENTOS.guitarra(k,T+(n+1)*.5*s+k.r(-.006,.008),ac[min(ac.length-1,j)],.7,n===2?.44:.34,n%2?.10:-.10))});for(const [t,m,d] of M)INSTRUMENTOS.silbido(k,.01+t,m,d,.20,.14)}}}
vuelta('sobremesa1','Am F C')
vuelta('sobremesa2','G Am F','- 3, E5 1.5, D5 1.5, C5 3')
vuelta('sobremesa3','C G Am','E5 2, G5 1, F5 1.5, E5 1.5, C5 3')
vuelta('sobremesa4','Dm Em Am','- 1, D5 1, F5 1, E5 1.5, B4 1.5, C5 3')
// La sardana que siempre pilla la radio.
// La tonada de las chapas, entera y con acompañamiento, en dos mitades.
musica('chapas1',{aire:'marcha',ritmo:216,timbre:'marimba',acordes:'C G C Am',melodia:'C5 1, E5 1, G5 1, A5 1, G5 1, E5 1, D5 2, E5 1, G5 1, C6 1, B5 1, A5 1, G5 1, E5 2'})
musica('chapas2',{aire:'marcha',ritmo:216,timbre:'marimba',acordes:'F C G C',melodia:'F5 1, A5 1, C6 1, A5 1, G5 1, E5 1, C5 2, D5 1, F5 1, E5 1, D5 1, G5 1, B4 1, C5 2'})
musica('sardana',{aire:'marcha',ritmo:112,timbre:'acordeon',acordes:'G D7 G',melodia:'D5 .5, G5 .5, B5 .75, A5 .25, G5 .5, B5 .5, D5 1, D5 .5, F#5 .5, A5 .75, G5 .25, F#5 .5, E5 .5, G5 1'})
