// Quién hace qué y cuándo: elige los gestos de cada persona, los suelta si echa a andar,
// reparte las posturas de manos de una conversación y decide a dónde mira.
import {GESTOS,SALUDOS,HABLAS,CHARLAS,suave,tramo} from './gestos.js'
import {Muelle,soplo} from './miembros.js'
const {min,max,exp,abs,sin,PI}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v))
export function crearDirector(p,yo){
 let s0=(yo.i*7919+104729)>>>0
 const azar=()=>((s0=Math.imul(s0,1664525)+1013904223>>>0)/4294967296),entre=(a,b)=>a+(b-a)*azar();azar();azar()
 let actual=null,ficha=null,t=0,D=0,corte=1,espera=entre(.8,3.2),ultimos=[],enReposo=false,quieta=0
 const q={s:1,libres:[],nino:yo.nino,k:yo.i*2.39996+.35,puno:azar()<.35?1:0,anda:false,ala:yo.ala}
 const libres=[]
 // Conversación
 let habla=0,postura='',previa='',mezcla=1,reloj=0,turno=0,baraja=[],callaba=true,mano=1,ladoHabla=azar()<.6?-1:1,ladoPrevio=1,saludaS=0
 const golpe=new Muelle(0,17,.5)
 // Mirada propia
 let vx=0,vy=0,cambia=entre(.4,2)
 const d={saludo:0,habla:0,nombre:''}
 const vale=n=>{
  const g=GESTOS[n];if(!g)return false
  return !(g.manos===2&&libres.length<2||g.manos===1&&!libres.length||g.nino===0&&yo.nino||g.mochila===1&&!yo.mochila||g.mochila===0&&yo.mochila||g.barba&&!yo.barba||g.gafas&&!yo.gafas||g.melena&&!yo.melena||g.sandalia&&!yo.sandalia||g.ala===0&&yo.ala||g.bolsillos&&!yo.bolsillos||q.anda&&!g.anda)
 }
 function empieza(n){
  ficha=GESTOS[n];actual=n;t=0;corte=1;D=entre(...ficha.dura);if(libres.length)q.s=libres[azar()*libres.length|0];else q.s=azar()<.5?-1:1
  if(n===p.reposo)D*=1.35;ultimos.push(n);if(ultimos.length>3)ultimos.shift()
 }
 function elige(){
  const lista=p.gestos.filter(n=>vale(n)&&!ultimos.includes(n));if(lista.length)return lista[azar()*lista.length|0]
  const otra=p.gestos.filter(vale);return otra.length?otra[azar()*otra.length|0]:null
 }
 // e: {quieto, anda, ocupadas, accion, reloj, voz, atento, libre}
 function avanza(dt,c,e){
  c.limpia();libres.length=0;if(!e.ocupadas?.[0])libres.push(-1);if(!e.ocupadas?.[1])libres.push(1);q.libres=libres;q.anda=!!e.anda
  const voz=e.voz,saluda=e.accion==='wave',mira=e.accion==='look',estira=e.accion==='stretch',calla=!saluda&&!voz&&e.accion!=='talk'&&!e.ocupado
  quieta=e.quieto?quieta+dt:0
  // ── El gesto suelto ──
  if(ficha){
   t+=dt;const estorba=!calla||(!e.quieto&&!ficha.anda)||(ficha.manos===2&&libres.length<2)||(ficha.manos===1&&!libres.includes(q.s))
   if(estorba)corte*=exp(-dt*(saluda||voz?13:10));else if(corte<1)corte=min(1,corte+dt*2)
   if(t>=D||corte<.02){ficha=null;actual=null;espera=e.quieto?entre(.5,2.2)/p.energia:entre(7,17)}
  }else if(calla){
   if(mira&&vale('visera')){empieza('visera')}
   else if(estira&&vale('estira')){empieza('estira')}
   else if((espera-=dt)<=0&&(e.quieto?quieta>.5:e.anda)&&e.libre!==false){
    const r=e.quieto&&p.reposo&&vale(p.reposo)&&ultimos.at(-1)!==p.reposo&&azar()<.5?p.reposo:elige()
    if(r)empieza(r);else espera=2
   }
  }
  d.nombre=actual||''
  if(ficha){
   c.peso=suave(t/ficha.entra)*(1-suave((t-(D-ficha.sale))/ficha.sale));ficha.hace(c,t,D,q)
   if(corte<1){for(const n in c)if(typeof c[n]==='number'&&n!=='peso')c[n]*=corte;for(const o of c.manos)o.w*=corte;for(const o of c.pies)o.w*=corte}
  }
  // ── Saludo ──
  if(saluda){
   if(!d.saludo||e.reloj<.05){saludaS=libres.includes(e.ladoMira)?e.ladoMira:libres.length?libres[0]:0}
   const w=suave(e.reloj/.34)*(1-suave((e.reloj-1.56)/.44));d.saludo=1
   const n=saludaS?p.saludo:'cabeza',s=q.s;q.s=saludaS||1;(SALUDOS[n]||SALUDOS.amplio)(c,e.reloj,w,q);q.s=s
   c.ceja+=1.1*tramo(e.reloj,.04,.16,.42,.66);c.contenta+=1.1*w;d.wave=w
  }else{d.saludo=0;d.wave=0}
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
  if(habla>.004&&libres.length){
   const w=suave(habla)*(e.sentado?.8:1)*lim(.55+.35*p.energia,.6,1),k=suave(mezcla)
   if(postura&&ladoHabla)HABLAS[postura]?.(c,ladoHabla,w*k,g,q);if(k<1&&previa&&ladoPrevio&&libres.includes(ladoPrevio))HABLAS[previa]?.(c,ladoPrevio,w*(1-k),g,q)
  }
  d.habla=habla
  if(voz){
   const f=voz.intensidad||0,n=voz.gesto,oye=voz.escucha||0,s=yo.i%2?1:-1
   c.hx+=1.15*(voz.asentir||0)+.045*g*habla;c.hz+=s*(.075*oye+(n==='curiosa'?.085*f:0));c.tx+=.045*oye+(n==='curiosa'?.05*f:n==='orgullo'?-.05*f:n==='asombro'?-.07*f:n==='nostalgia'?.025*f:0)-.05*(voz.respirar||0)
   c.sube+=.012*(voz.respirar||0)+(n==='asombro'?.014*f:0);c.fondo+=.012*oye;c.baja+=.006*g*habla;c.ceja+=.5*(voz.reaccion||0)+.35*g*habla
   if(n==='nostalgia'&&hablando)c.mira(.34*s,-.20,.55*f);else if(hablando&&(voz.pausa||0)>.3)c.mira(-.28*s,.12,.5*voz.pausa)
  }else if(e.accion==='talk'){c.hx+=.05*g;c.hz+=.05*sin(e.t*1.3+q.k)*habla}
  // ── Mirada propia: saltos y pausas, no un barrido ──
  if((cambia-=dt)<=0){cambia=entre(1.1,3.6);const lejos=azar();vx=lejos<.3?0:(azar()-.5)*(lejos>.8?1.5:.8);vy=lejos>.9?-.30:entre(-.10,.20)}
  d.vx=vx;d.vy=vy;d.g=g
  return d
 }
 return {avanza,get actual(){return actual},get reloj(){return t},forzar(n,dur){for(const s of [-1,1])if(!libres.includes(s))libres.push(s);empieza(n);if(dur)D=dur},suelta(){ficha=null;actual=null},azar,estado:d}
}
