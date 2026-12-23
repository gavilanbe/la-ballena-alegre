// De cómo se mueve la pala a cómo sale la pelota. Lo usan quien juega y sus rivales.
import {lanzar,conRed,vuela,bota,L,W,SUP,RED,R,H} from './pelota.js'
const {min,max,abs}=Math,mez=(a,b,f)=>a+(b-a)*f,lim=(v,a,b)=>max(a,min(b,v))
// `sf`: la pala hacia delante (o hacia atrás, cortando); `sv`: hacia un lado; en metros por segundo.
// `fu`,`fy`: por dónde de la goma ha dado, de -1 a 1. `pala`: dónde está la pala.
export function golpeMio(b,{sf,sv,fu=0,fy=0,azar=Math.random}){
 const f=lim(sf/3.4,-1.15,1.55),alta=b.y-SUP,entra=-b.wv/160   // efecto que trae: >0 cortada, <0 liftada
 const canto=max(0,(Math.hypot(fu,fy)-.80)/.20)
 let tipo='toque',T,u,wv,ayuda=.42
 // A dónde va lo decide la dirección del gesto, no lo rápido que sea. Llegar corriendo de lado sin empujar apenas la desvía.
 const tope=mez(.34,1.05,min(1,abs(f)/.55)),v=lim(b.v*.30+lim(sv/(abs(sf)+1.25),-tope,tope)+fu*.16,-1.15,1.15),wy=lim(sv*17,-95,95)
 if(f>=0){const k=min(1,f);T=mez(.64,.33,k);u=mez(.60,1.02,k)+max(0,f-1)*.62;wv=-mez(6,185,k)
  if(alta>.36&&f>.62){tipo='remate';T=mez(.30,.225,min(1,(f-.62)/.6));u=mez(.80,1.06,min(1,f-.4));wv=-70}
  else if(k>.55)tipo='liftada';else if(k>.18)tipo='tiro'}
 else{const c=-f;tipo=c>.30?'cortada':'toque';T=mez(.64,.70,c);u=mez(.60,.36,min(1,c));wv=mez(-6,150,min(1,c))}
 // Lo que trae la pelota se nota: a una cortada hay que levantarla; a una liftada, taparla.
 if(entra>.12){const falta=max(0,entra*1.15-max(0,f)*1.7);ayuda-=falta*.62;T*=1-.24*falta;u-=.26*falta}
 else if(entra<-.12)u+=-entra*.24*(1-min(1,max(0,f)))
 if(canto){tipo='canto';T=mez(T,.80,.75*canto);u=mez(u,.72+(azar()-.45)*.80,canto)}
 const s=conRed(b,u,v+(canto?(azar()-.5)*.45*canto:0),T,{wv,wy,wu:0},{ayuda:max(0,ayuda)})
 return {...s,tipo,fuerza:max(0,f),destino:[u,v]}
}
// El tiro de un rival: lo que quiere hacer y, si falla, cuánto se le va.
export function golpeSuyo(b,{u,v,T,corta=0,lado=0},fallo){
 const s=-1,w={wv:s*-1*mez(120,-150,corta)*(corta?1:.55),wy:-lado*70,wu:0}
 if(fallo==='red'){const q=lanzar(b,s*u,v,T*.80,w);q.vy-=.55;return {...q,tipo:'fallo'}}
 if(fallo==='fuera')return {...conRed(b,s*(L+.30),v*1.1,T,w),tipo:'fallo'}
 return {...conRed(b,s*u,lim(v,-W+.05,W-.05),T,w,{ayuda:.8,margen:.05}),tipo:corta>.4?'cortada':T<.36?'remate':'tiro'}
}

// El saque: bota primero en lo suyo y de ahí salta la red. Se busca el primer bote que mejor deja el segundo.
export function saque(b,s,{u,v,V,wv=0,wy=0}){
 let mejor=null
 for(const k of [1,.90,1.10,.80,1.22])for(let i=0;i<8;i++){
  const u1=-s*(.42+.095*i),Vu=V*k,T=abs(u1-b.u)/Vu,q={...b,vu:s*Vu,vv:0,vy:(SUP+R-b.y+4.9*T*T)/T,wu:0,wv:-s*wv,wy};let red=9,botes=0,t=0
  const de={vu:q.vu,vy:q.vy};while(t<2&&botes<2){const a=q.u;vuela(q);t+=H;if(a*q.u<=0&&a!==q.u)red=q.y-RED-R;if(q.vy<0&&q.y<SUP+R){botes++;if(botes<2){q.y=SUP+R;bota(q)}}}
  const coste=abs(q.u-s*u)+(red<.03?2+8*(.03-red):0)+.06*abs(k-1);if(!mejor||coste<mejor.coste)mejor={coste,...de,T:t,wv:-s*wv,red}
 }
 return {vu:mejor.vu,vy:mejor.vy,vv:(v-b.v)/mejor.T,wu:0,wv:mejor.wv,wy,T:mejor.T,red:mejor.red}
}
