// Quién hace qué y cuándo: elige los gestos de cada persona, los suelta si echa a andar,
// reparte las posturas de manos de una conversación y decide a dónde mira.
import {GESTOS,MICRO,SALUDOS,HABLAS,CHARLAS,suave,tramo} from './gestos.js'
import {Muelle,soplo} from './miembros.js'
const {min,max,exp,abs,sin,PI}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v))
export function crearDirector(p,yo){
 let s0=(yo.i*7919+104729)>>>0 // `p` es el porte: se puede cambiar por otro con porta()
 const azar=()=>((s0=Math.imul(s0,1664525)+1013904223>>>0)/4294967296),entre=(a,b)=>a+(b-a)*azar();azar();azar()
 let actual=null,ficha=null,t=0,D=0,corte=1,espera=entre(.8,3.2),ultimos=[],quieta=0,camina=0
 const q={s:1,libres:[],nino:yo.nino,k:yo.i*2.39996+.35,puno:azar()<.35?1:0,anda:false,ala:yo.ala}
 const libres=[]
 // Conversación
 let habla=0,postura='',previa='',mezcla=1,reloj=0,turno=0,baraja=[],callaba=true,mano=1,ladoHabla=azar()<.6?-1:1,ladoPrevio=1,saludaS=0
 const golpe=new Muelle(0,17,.5)
 // Mirada propia
 let vx=0,vy=0,cambia=entre(.4,2)
 // La cara tiene vida propia: un gesto pequeño de vez en cuando, encima de lo que esté haciendo
 let mini=null,miniT=0,miniS=1,miniEspera=entre(.6,3),animo=0
 const TODAS=Object.keys(MICRO)
 const d={saludo:0,habla:0,nombre:'',wave:0},cola={n:'',t:0,k:0,s:0}
 const vale=n=>{
  const g=GESTOS[n];if(!g)return false
  return !(g.manos===2&&libres.length<2||g.manos===1&&!libres.length||g.nino===0&&yo.nino||g.mochila===1&&!yo.mochila||g.mochila===0&&yo.mochila||g.barba&&!yo.barba||g.gafas&&!yo.gafas||g.melena&&!yo.melena||g.sandalia&&!yo.sandalia||g.ala===0&&yo.ala||g.cordones&&!yo.cordones||g.bicho&&!yo.bicho||g.mucho||g.bolsillos&&!yo.bolsillos||q.anda&&!g.anda)
 }
 let fijo=false
 function empieza(n,f=false){
  fijo=f
  ficha=GESTOS[n];actual=n;t=0;corte=1;D=entre(...ficha.dura);if(libres.length)q.s=libres[azar()*libres.length|0];else q.s=azar()<.5?-1:1
  if(n===p.reposo)D*=1.35;ultimos.push(n);if(ultimos.length>3)ultimos.shift()
 }
 // Al azar entre los suyos, sin repetir los últimos. `gana` dice cuánto apetece cada uno ahora mismo.
 function elige(gana){
  const todos=p.gestos.filter(n=>vale(n)&&(!gana||gana(n)>0));if(!todos.length)return null
  const nuevos=todos.filter(n=>!ultimos.includes(n)),lista=nuevos.length?nuevos:todos;if(!gana)return lista[azar()*lista.length|0]
  let r=azar()*lista.reduce((a,n)=>a+gana(n),0);for(const n of lista)if((r-=gana(n))<=0)return n
  return lista.at(-1)
 }
 function alza(c,k){
  const s=q.s,w=cola.w;if(w<.0005&&cola.t>.4)return
  q.s=cola.s;(SALUDOS[cola.n]||SALUDOS.amplio)(c,cola.t,w,q);q.s=s
  c.ceja+=1.1*tramo(cola.t,.04,.16,.42,.66);c.contenta+=1.1*w;d.wave=w*k
  if(k<1)apaga(c,k)
 }
 function apaga(c,k){for(const n in c)if(typeof c[n]==='number'&&n!=='peso')c[n]*=k;for(const o of c.manos)o.w*=k;for(const o of c.pies)o.w*=k}
 // e: {quieto, anda, ocupadas, accion, reloj, voz, atento, libre}
 function avanza(dt,c,e){
  c.limpia();libres.length=0;if(!e.ocupadas?.[0])libres.push(-1);if(!e.ocupadas?.[1])libres.push(1);q.libres=libres;q.anda=!!e.anda
  const voz=e.voz,saluda=e.accion==='wave',mira=e.accion==='look',estira=e.accion==='stretch',calla=!saluda&&(fijo&&!!ficha||!voz&&e.accion!=='talk'&&!api.guion)&&!e.ocupado
  quieta=e.quieto?quieta+dt:0;camina=e.anda?camina+dt:0
  // ── El gesto suelto ──
  if(ficha){
   t+=dt;const estorba=!calla||(!e.quieto&&!ficha.anda)||(ficha.manos===2&&libres.length<2)||(ficha.manos===1&&!libres.includes(q.s))
   if(estorba)corte*=exp(-dt*(saluda||voz?13:10));else if(corte<1)corte=min(1,corte+dt*2)
   if(t>=D||corte<.02){ficha=null;fijo=false;actual=null;espera=e.quieto?entre(...p.pausa||[.5,2.2])/p.energia:entre(7,17)}
  }else if(calla){
   if(mira&&vale('visera')){empieza('visera')}
   else if(estira&&vale('estira')){empieza('estira')}
   else if(e.pide&&e.quieto&&libres.length>=GESTOS[e.pide].manos){empieza(e.pide)}
   else if((espera-=dt)<=0&&(e.quieto?quieta>(p.tarda||.5):e.anda&&camina>(p.camina||0))&&e.libre!==false){
    const r=e.quieto&&p.reposo&&vale(p.reposo)&&ultimos.at(-1)!==p.reposo&&azar()<.5?p.reposo:elige(e.gana)
    if(r)empieza(r);else espera=2
   }
  }
  d.nombre=actual||''
  if(ficha){
   c.peso=suave(t/ficha.entra)*(1-suave((t-(D-ficha.sale))/ficha.sale));ficha.hace(c,t,D,q)
   if(corte<1)apaga(c,corte)
  }
  // ── Saludo ──
  if(saluda){
   if(!d.saludo||e.reloj<.05){saludaS=libres.includes(e.ladoMira)?e.ladoMira:libres.length?libres[0]:0}
   const w=suave(e.reloj/.34)*(1-suave((e.reloj-(e.finSaludo||2)+.44)/.44));d.saludo=1
   cola.n=saludaS?p.saludo:'cabeza';cola.t=e.reloj;cola.k=1;cola.s=saludaS||1;cola.w=w;alza(c,1)
  }else{
   // Si lo dejan a medias, el gesto se apaga donde iba en lugar de desaparecer.
   d.saludo=0;d.wave=0;if(cola.k>.01){cola.k*=exp(-dt*11);cola.t+=dt*.5;if(!ficha)alza(c,cola.k);else cola.k=0}
  }
  // ── Conversación ──
  const hablando=!!voz?.habla&&!saluda
  habla+=((hablando?1:0)-habla)*(1-exp(-dt*(hablando?8.5:5)));if(habla<.002)habla=0
  const g=golpe.va(hablando?voz.acento||0:0,dt)
  if(hablando){
   reloj+=dt;if(callaba||reloj>.85&&(voz.pausa||0)>.45||reloj>2.1){
    const lista=CHARLAS[p.charla]||CHARLAS.serena;if(!baraja.length)baraja=[...lista].sort(()=>azar()-.5)
    previa=postura;ladoPrevio=ladoHabla;postura=(voz.tono||0)>.25&&azar()<.5?'encoge':baraja.pop();if(postura===previa&&baraja.length)postura=baraja.pop()
    if(!libres.includes(ladoHabla)||azar()<.3)ladoHabla=libres.length?libres[azar()*libres.length|0]:0
    mezcla=callaba?1:0;reloj=0
   }
  }
  callaba=!hablando;mezcla=min(1,mezcla+dt/.30)
  if(habla>.004&&libres.length&&!(fijo&&ficha)){
   const w=suave(habla)*(e.sentado?.8:1)*lim(.55+.35*p.energia,.6,1),k=suave(mezcla)
   if(postura&&ladoHabla)HABLAS[postura]?.(c,ladoHabla,w*k,g,q);if(k<1&&previa&&ladoPrevio&&libres.includes(ladoPrevio))HABLAS[previa]?.(c,ladoPrevio,w*(1-k),g,q)
  }
  d.habla=habla
  if(voz&&e.propia){
   // Quien juega ya asiente y escucha por su cuenta: aquí solo marca el golpe de cada sílaba fuerte.
   c.hx+=.045*g*habla;c.baja+=.006*g*habla;c.ceja+=.32*g*habla;c.sube+=voz.gesto==='asombro'?.014*(voz.intensidad||0):0
  }else if(voz){
   const f=voz.intensidad||0,n=voz.gesto,oye=voz.escucha||0,s=yo.i%2?1:-1
   c.hx+=1.15*(voz.asentir||0)+.045*g*habla;c.hz+=s*(.075*oye+(n==='curiosa'?.085*f:0));c.tx+=.045*oye+(n==='curiosa'?.05*f:n==='orgullo'?-.05*f:n==='asombro'?-.07*f:n==='nostalgia'?.025*f:0)-.05*(voz.respirar||0)
   c.sube+=.012*(voz.respirar||0)+(n==='asombro'?.014*f:0);c.fondo+=.012*oye;c.baja+=.006*g*habla;c.ceja+=.5*(voz.reaccion||0)+.35*g*habla
   if(n==='nostalgia'&&hablando)c.mira(.34*s,-.20,.55*f);else if(hablando&&(voz.pausa||0)>.3)c.mira(-.28*s,.12,.5*voz.pausa)
  }else if(e.accion==='talk'){c.hx+=.05*g;c.hz+=.05*sin(e.t*1.3+q.k)*habla}
  // ── El humor de cada cual y lo que se le escapa por la cara ──
  animo+=((voz||saluda||e.ocupado?0:1)-animo)*(1-exp(-dt*5));if(p.animo)for(const n in p.animo)c[n]+=p.animo[n]*animo
  if(mini){miniT+=dt;const D=mini.dura,a=min(.22,D*.3),w=suave(miniT/a)*(1-suave((miniT-(D-a*1.5))/(a*1.5)))*animo;mini.hace(c,w,miniS,miniT);if(miniT>=D){mini=null;miniEspera=entre(1.3,5)/p.energia}}
  else if((miniEspera-=dt)<0){if(animo>.9){const l=p.micro||TODAS;mini=MICRO[l[azar()*l.length|0]];miniT=0;miniS=azar()<.5?-1:1}else miniEspera=.5}
  // ── Mirada propia: saltos y pausas, no un barrido ──
  if((cambia-=dt)<=0){cambia=entre(1.1,3.6);const lejos=azar();vx=lejos<.3?0:(azar()-.5)*(lejos>.8?1.5:.8);vy=lejos>.9?-.30:entre(-.10,.20)}
  d.vx=vx;d.vy=vy;d.g=g
  // Un guion de fuera (un partido, un plan) escribe encima con la misma partitura.
  api.guion?.(c,dt,d)
  return d
 }
 const api={guion:null,avanza,get actual(){return actual},get reloj(){return t},forzar(n,dur){for(const s of [-1,1])if(!libres.includes(s))libres.push(s);empieza(n,true);if(dur)D=dur},deja(){if(ficha)D=min(D,t+ficha.sale)},viste(o){Object.assign(yo,o);q.ala=yo.ala},
  reset(semilla=true){ficha=null;actual=null;t=0;corte=1;quieta=habla=cola.k=0;ultimos=[];callaba=true;mini=null;miniT=0;if(semilla){s0=(yo.i*7919+104729)>>>0;azar();azar();espera=entre(...p.pausa||[.8,3.2]);miniEspera=entre(.6,3);cambia=entre(.4,2);animo=vx=vy=reloj=turno=0;baraja=[];golpe.pon(0)}},suelta(){ficha=null;actual=null},porta(n){if(n===p)return;p=n;ultimos=[];baraja=[];espera=entre(...p.pausa||[.8,3.2])},azar,estado:d}
 return api
}
