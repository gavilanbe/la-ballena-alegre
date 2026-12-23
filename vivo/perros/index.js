// La vida de los perros del camping: descansan en su parcela, salen a saludar, piden mimos, te acompañan un rato
// y vuelven a casa a dar tres vueltas antes de tumbarse. Quiénes son: fichas.js. Cómo se mueven: cuerpo.js.
import {PERROS} from './fichas.js'
import {crearCuerpo} from './cuerpo.js'
import {crearCaricias} from './caricias.js'
import {crearCorrea} from './correa.js'
import {caravanas,puntoParcela} from '../../acampada.js'
import {HOLAS,idioma} from '../gente/holas.js'
import {RECADOS} from '../gente/recados.js'
const {hypot,atan2,sin,cos,min,max,abs,PI,random}=Math
const vuelta=a=>atan2(sin(a),cos(a)),sv=u=>(u=max(0,min(1,u)))*u*(3-2*u),entre=(a,b)=>a+(b-a)*random()
const VE=46,OLVIDA=62

export function crearPerros(K,M){
 const lista=PERROS.map((f,n)=>({f,id:f.id,n,e:'casa',t:0,ocio:null,tO:2+n,visto:-99,alerta:0,d:99,x:0,z:0,a:0,puesto:false})),por=Object.fromEntries(lista.map(d=>[d.id,d]))
 let hace=0,ladro=-99,cerca=null
 const conoce=d=>!!M.V?.hallado.perros?.[d.id],cabeza=()=>K.player.head.getWorldPosition(M.ma||=new M.T.Vector3())
 // Libre de atender: ni en bici, ni en un juego, ni hablando.
 const libre=()=>K.empezada&&!K.modo&&!K.activo&&!K.enBici&&!K.enAgua&&!M.absorto&&!M.celebrando&&!M.hablaCon?.()
 const pasa=(d,e)=>{d.e=e;d.t=0;d.tO=0;d.ocio=null;d.G.calma()}
 function ladra(d,o={}){if(K.t-ladro<.5)return;ladro=K.t;d.G.di('guau',o)}

 // ── Dónde vive ──
 function coloca(d){
  const b=caravanas.find(b=>b.i===d.f.casa[0]);let q=null
  for(const [u,v] of d.f.casa[1]){const [x,z]=puntoParcela(b,u,v);if(M.claro(x,z,.55)&&!M.gentio.plazas.some(p=>hypot(p.x-x,p.z-z)<1.05)){q=[x,z];break}q||=[x,z]}
  d.x=q[0];d.z=q[1];d.a=-b.a+entre(-.6,.6);d.puesto=true}
 const aCasa=d=>{d.G.pon(d.x,d.z,d.a);pasa(d,'casa')}
 // El cuerpo se hace una sola vez, y de uno en uno.
 function nace(d){d.G=crearCuerpo(K,M,d.id);aCasa(d)}

 // ── Lo que hace un perro cuando no hace nada ──
 const OCIOS={
  duerme:{peso:3,d:[7,15],hace(d,k,t){const {C}=d.G;C.apoya=k;C.parpa=.97*k;C.orejas=-.25*k;C.cola=.05;if(d.f.siesta==='panza')d.G.postura='panza';C.rasca=t%5.3>4.7?.5*k:0}},
  otea:{peso:2,d:[2.5,5],entra(d){const a=d.G.g+entre(-1.1,1.1);d.mira={x:d.G.p.x+sin(a)*5,y:d.G.p.y+entre(.2,.9),z:d.G.p.z+cos(a)*5}},hace(d,k){d.G.C.orejas=.8*k;d.G.ojo=d.mira}},
  rasca:{peso:1.2,d:[1.9,2.8],hace(d,k,t){const {G}=d;G.postura='sienta';if(G.s.sienta>.7){G.C.rasca=k;G.C.ladea=.42*k;G.C.parpa=.6*k;G.C.boca=.15*k;if((d.pt=(d.pt||0)-1/60)<0&&d.d<7){d.pt=.2;M.sonar('patita',{x:G.p.x,z:G.p.z,fuerza:.35,tono:G.r.voz})}}}},
  bosteza:{peso:1.4,d:[1.6,1.6],hace(d,k){const {C}=d.G;C.boca=1.05*k;C.lengua=.55*k;C.parpa=.95*k;C.orejas=-.4*k;d.G.cab=.32*k}},
  jadea:{peso:1,d:[3,6],hace(d,k){d.G.C.jadea=.7*k;d.G.C.cola=.4}}}
 function haragan(d,dt){
  const {G}=d;if(!d.ocio){if((d.tO-=dt)<0){const L=Object.entries(OCIOS);let u=random()*L.reduce((s,[,o])=>s+o.peso,0);const [n,o]=L.find(([,o])=>(u-=o.peso)<=0)||L[0];d.ocio={n,o,t:0,d:entre(...o.d)};o.entra?.(d)}}
  else{const o=d.ocio;o.t+=dt;const k=sv(o.t/.5)*sv((o.d-o.t)/.45);if(o.t<o.d)o.o.hace(d,k,o.t);else{G.calma();G.cab=0;G.postura='tumba';d.ocio=null;d.tO=entre(.6,3)}}}
 const espabila=d=>{if(d.ocio){d.G.calma();d.G.cab=0;d.ocio=null}d.tO=max(d.tO,1.2)}

 // ── Qué decide ──
 const HACE={
  casa(d,dt,v){const {G}=d,{C}=G,ve=K.empezada&&d.d<8.5&&!K.oscuro,mio=conoce(d);G.postura=d.ocio?G.postura:'tumba'
   d.alerta=M.hacia(d.alerta,ve?1:0,ve?3.2:.8,dt)
   if(d.alerta<.45){haragan(d,dt);return}
   espabila(d);G.postura='tumba';G.ojo=cabeza;C.orejas=.95;C.apoya=0;C.menea=mio?.75:d.d<5?.4:.12;C.ritmo=mio?13:9;C.ceja=.6
   // Quien te conoce golpea el suelo con la cola antes de levantarse.
   if(mio&&(d.pt=(d.pt||0)-dt)<0&&d.d<7){d.pt=.25;M.sonar('patita',{x:G.p.x,z:G.p.z,fuerza:.30,tono:1.3*G.r.voz})}
   if(libre()&&d.d<(mio?5.6:4.3)&&v<3.6&&d.t>1&&K.t-d.visto>(mio?18:9))pasa(d,'estira')},
  // Primero se estira: el culo arriba, las manos delante y un bostezo.
  estira(d,dt){const {G}=d,t=d.t;G.ojo=cabeza;G.postura=t<.85?'juega':'pie';G.C.boca=t>.15&&t<.7?1:0;G.C.parpa=t>.15&&t<.7?.95:0;G.C.menea=.7;G.C.cola=.9;if(t>.35&&!d.uf){d.uf=true;G.di('gemido',{tono:G.r.voz*.8,fuerza:.6})}if(t>1.15){d.uf=false;pasa(d,'viene')}},
  viene(d,dt){const {G}=d,p=K.p;G.ojo=cabeza;G.C.menea=1;G.C.cola=.85;G.C.orejas=-.15;d.tO-=dt
   if(d.d<1.6&&(!G.ruta||G.vel<.35)&&d.t>.4||d.d<.86+G.r.L*.35&&abs(vuelta(atan2(G.p.x-p.x,G.p.z-p.z)-K.guinada))>.5){G.para();return pasa(d,'pide')}
   if(!K.empezada||lejosDeCasa(d)>d.f.radio)return pasa(d,'vuelve')
   // Se pone delante, a un lado: que se le vea.
   if(d.tO<=0){d.tO=.3;const b=vuelta(atan2(G.p.x-p.x,G.p.z-p.z)-K.guinada),a=K.guinada+(abs(b)<1.9&&abs(b)>.55?b:b>=0?.80:-.80),q=.80+G.r.L*.35;G.anda(p.x+sin(a)*q,p.z+cos(a)*q,{v:d.d>3?3.2:1.9})}
   if(d.t>9)pasa(d,'vuelve')},
  // Sentado a tus pies: con la cola, la pata, la cabeza ladeada… hasta que caes.
  pide(d,dt,v){const {G}=d,{C}=G,p=K.p;G.postura=d.t>12?'tumba':'sienta';G.ojo=cabeza;C.menea=1;C.ritmo=11+3*sin(d.t*.7);C.orejas=.35;C.ceja=.8;mirale(d,p.x,p.z,dt);d.pedia=K.t
   if((d.tO-=dt)<0){d.tO=entre(2,3.6);d.pi=['zarpa','ladea','guau','jadea','gime'][random()*5|0];d.pit=0;if(d.pi==='guau')ladra(d,{fuerza:.8});if(d.pi==='gime')G.di('gemido',{fuerza:.8});d.la=random()<.5?-1:1}
   d.pit=(d.pit||0)+dt;const k=sv(d.pit/.2)*sv((1.5-d.pit)/.3);C.zarpa=d.pi==='zarpa'?k:0;C.ladea=d.pi==='ladea'?.42*d.la*k:0;C.jadea=d.pi==='jadea'?k:0;if(d.pi==='ladea')C.orejas=.9
   if(d.d<.50+G.r.R){const a=atan2(G.p.x-p.x,G.p.z-p.z);G.anda(p.x+sin(a)*.95,p.z+cos(a)*.95,{v:.9})}
   if(d.d>1.75||v>3.4)return pasa(d,'sigue')
   if(d.t>26||!libre()&&d.t>4)pasa(d,'vuelve')},
  sigue(d,dt,v){const {G}=d,{C}=G,q=G.sigue(dt,{cerca:.95+G.r.L*.3,tope:5.4*min(1.1,G.e+.12)});d.quieto=v<.4?(d.quieto||0)+dt:0;C.menea=G.va?.3:.8;C.cola=.7;G.ojo=G.va&&v>1?null:cabeza
   // Si corres, corre; y de vez en cuando se adelanta y ladra.
   if(v>4&&(d.tO-=dt)<0){d.tO=entre(2.5,5);ladra(d)}
   if(d.quieto>.8&&d.d<1.9){G.para();return pasa(d,'pide')}
   if(K.enBici&&d.t>3||lejosDeCasa(d)>d.f.radio||d.d>13||d.t>60&&!conoce(d))pasa(d,'despide')},
  // Hasta aquí llega: se sienta, te mira marchar y se vuelve.
  despide(d,dt){const {G}=d,{C}=G;G.para();G.postura='sienta';G.ojo=cabeza;C.pena=1;C.orejas=d.t<1?.7:-.35;C.menea=.35;C.ritmo=6;mirale(d,K.p.x,K.p.z,dt);if(d.t>.9&&!d.uf){d.uf=true;G.di('gemido')}
   if(d.t>1.5&&d.d<3.2&&lejosDeCasa(d)<d.f.radio-1.5){d.uf=false;return pasa(d,'pide')}if(d.t>3){d.uf=false;pasa(d,'vuelve')}},
  vuelve(d,dt){const {G}=d;G.C.cola=.5;G.C.huele=G.vel>.2&&G.vel<1.5&&sin(d.t*.9)>.55?.8:0;if(!d.va){d.va=true;d.visto=K.t;G.anda(d.x,d.z,{v:1.55,al(){d.va=false;pasa(d,'rosca')}})}
   if(d.t>30&&!M.enPantalla(G.p.x,G.p.z,.4)){d.va=false;aCasa(d)}
   if(!G.ruta&&!G.va&&d.va){d.va=false;pasa(d,'rosca')}},
  // Ningún perro se tumba sin dar sus vueltas.
  rosca(d,dt){const {G}=d;if(!d.va){d.va=true;const w=random()<.5?1:-1,r=.14+.24*G.r.L,c=[G.p.x-cos(G.g)*r*w,G.p.z+sin(G.g)*r*w],a0=atan2(G.p.x-c[0],G.p.z-c[1]),R=[];for(let i=1;i<=13;i++){const a=a0+w*i*.62*-1;R.push([c[0]+sin(a)*r,c[1]+cos(a)*r])}const u=R.pop();G.C.huele=.55;G.anda(u[0],u[1],{v:.62+.2*G.e,ruta:R,al(){d.va=false;d.visto=K.t;pasa(d,'casa');M.sonar('pinaSuelo',{x:G.p.x,z:G.p.z,tono:.8,fuerza:.3})}})}if(d.t>9){d.va=false;pasa(d,'casa')}},
  // Lo lleva otro: las caricias, el palo o la correa.
  mimo(){},palo(){},
  atado(d,dt){pasea(d,dt)}
 }
 const lejosDeCasa=d=>hypot(d.G.p.x-d.x,d.G.p.z-d.z)
 const mirale=(d,x,z,dt)=>{const {G}=d,a=vuelta(atan2(x-G.p.x,z-G.p.z)-G.g);if(G.quieto&&abs(a)>.22)G.g+=a*(1-Math.exp(-5*dt))}

 // ── De paseo con su gente: tira, huele cada seto y se queda contigo si puede ──
 // `quien`: los que pasean por la calle preguntan si hay algún perro que sacar.
 function saca(enUso){
  const L=lista.filter(d=>d.puesto&&(d.e==='casa'||!d.G)&&d.d>34&&!(d.G?.visible&&M.enPantalla(d.x,d.z,.4)));if(!L.length)return null
  const d=L[random()*L.length|0],q=d.f.duenos.find(id=>!enUso(id));return q?{d,ids:[q]}:null}
 const alLado=o=>{const g=o.actor.root.rotation.y;return [o.p.x+sin(g)*.8-cos(g)*.35,o.p.z+cos(g)*.8+sin(g)*.35,g]}
 function ata(o,d){if(!d.G)nace(d);d.amo=o;o.can=d;d.G.pon(...alLado(o),'pie');d.correa||=crearCorrea(d.G.r.collar);d.G.ve(true);K.scene.add(d.correa);pasa(d,'atado');d.saludo=0;d.huele=entre(4,9)}
 function suelta(o){const d=o.can;if(!d||d.amo!==o)return;d.amo=null;o.can=null;d.correa?.parent?.remove(d.correa);if(d.e==='mimo'&&K.activo)K.soltar();aCasa(d);d.visto=K.t}
 const A=new M.T.Vector3(),B=new M.T.Vector3()
 // Sin nadie que los vea no hay cuerpo que mueva la correa: va al lado de su gente, y así sigue ahí cuando vuelven a verse.
 function atado(d,C){const o=d.amo;if(!o||o.fuera){d.amo=null;d.correa?.parent?.remove(d.correa);aCasa(d);return false}
  const ve=o.actor.root.visible&&hypot(o.p.x-C.x,o.p.z-C.z)<OLVIDA;if(ve&&d.G.visible)return true
  if(ve)d.G.pon(...alLado(o),'pie');else{const [x,z,g]=alLado(o);d.G.p.set(x,o.p.y,z);d.G.g=g;d.d=hypot(x-K.p.x,z-K.p.z);d.correa.visible=false}d.G.ve(ve);return ve}
 function pasea(d,dt){
  const o=d.amo,{G}=d,{C}=G;if(!o)return aCasa(d);const g=o.actor.root.rotation.y,yo=libre()&&d.d<3.1&&K.motion.speed<3&&d.saludo>=0
  if(yo||d.e==='mimo'){d.saludo+=dt;d.quieta=true;if(d.saludo>9)d.saludo=-16}else{d.quieta=false;if(d.saludo<0)d.saludo=min(0,d.saludo+dt);else d.saludo=max(0,d.saludo-dt)}
  if(yo){// Se planta delante de ti, hasta donde da la correa.
   o.espera=.35;const a=atan2(K.p.x-o.p.x,K.p.z-o.p.z),l=min(1.12,hypot(K.p.x-o.p.x,K.p.z-o.p.z)-.78),x=o.p.x+sin(a)*l,z=o.p.z+cos(a)*l;G.ojo=cabeza;C.menea=1;C.ritmo=13;C.orejas=.2;C.ceja=.6
   if(hypot(x-G.p.x,z-G.p.z)>.22)G.anda(x,z,{v:1.7,ruta:[]});else if(G.quieto){G.postura='sienta';mirale(d,K.p.x,K.p.z,dt)}return}
  if(d.nariz>0){d.nariz-=dt;o.espera=.25;G.para();C.huele=1;C.menea=.35;C.cola=.6;G.ojo=null;if((d.sn=(d.sn||0)-dt)<0&&d.d<6){d.sn=.26;M.sonar('olisqueo',{x:G.p.x,z:G.p.z,fuerza:.6,tono:G.r.voz})}if(d.nariz<=0){d.huele=entre(7,15);delete C.huele;delete C.menea}return}
  G.ojo=null;G.postura='pie';C.cola=.8;C.menea=.35;if((d.huele-=dt)<0&&o.vel>.4){d.nariz=entre(1.6,2.9);return}
  // Va un poco por delante, y si se queda atrás, corre.
  const w=.34*sin(d.t*.5)+.10,x=o.p.x+sin(g)*(.92+.12*sin(d.t*.8))-cos(g)*w,z=o.p.z+cos(g)*(.92+.12*sin(d.t*.8))+sin(g)*w,q=hypot(x-G.p.x,z-G.p.z);G.va=true;if(q>.05)G.pasea(dt,x,z,min(3.4,o.vel*.96+max(0,q-.10)*2.4),q<.2)}
 function correa(d,dt){const o=d.amo;o.actor.manos[0].getWorldPosition(A);d.G.enganche(B);const l=hypot(B.x-A.x,B.y-A.y,B.z-A.z);d.correa.visible=o.actor.root.visible&&d.G.visible;if(d.correa.visible)d.correa.pon(A,B,d.G.p.y,dt);d.correa.tensa_=M.hacia(d.correa.tensa_||0,l>d.correa.largo*.9?1:0,8,dt)
  // La correa manda: si no llega, el perro no va.
  if(l>d.correa.largo){const k=(l-d.correa.largo)/l;d.G.p.x-=(B.x-A.x)*k;d.G.p.z-=(B.z-A.z)*k}}

 // ── Acariciar ──
 const PIDEN=['pide','casa','viene','sigue','atado','estira','despide'],nombre=d=>d.G.r.nombre
 const sitio=M.sitio({x:0,z:-999,r:1.75,prio:-1.0,altura:.62,texto:()=>cerca&&conoce(cerca)?'Acariciar a '+nombre(cerca):'Acariciar al perro',icono:'perro',permite:()=>!!cerca&&libre()&&K.enSuelo&&K.motion.speed<2.6&&PIDEN.includes(cerca.e),usa:()=>acaricia(cerca)})
 // Quién dice cómo se llama: quien lo lleva, quien esté en su parcela o, si no hay nadie, la chapa del collar.
 function presenta(d){
  const q=d.amo||M.gentio.vivos.filter(o=>o.d<7&&o.f.contesta!==false&&!o.rec).sort((a,b)=>a.d-b.d)[0],n=nombre(d);if(!q){M.dice('yo',`${n}. ¡Lo pone en la chapa!`,{dur:2.2});return}
  const l=HOLAS[idioma(q.ficha.id)];M.gentio.G.dice(q,l.perro(n,d.f.ella),{dur:2.4});if(q.hola!==undefined){q.fija=1;q.harta=0}}
 function acaricia(d){
  const antes=d.e;d.e='mimo';d.t=0;d.G.para();const nueva=!conoce(d),m=crearCaricias(K,M,d,{nueva,amo:d.amo,al(){M.halla('perros',d.id,{callada:!nueva});if(nueva)M.luego(.5,()=>presenta(d));d.hecho=true}}),c=m.cerrar
  m.cerrar=()=>{c();d.visto=K.t;pasa(d,d.amo?'atado':antes==='casa'&&!d.hecho?'casa':'pide');if(d.amo)d.saludo=-14;d.hecho=false;d.amigo=K.t};K.motor(m,'');m.abrir()}

 function tick(dt){
  hace+=dt;if(!M.gentio.plazas.length)return
  const v=K.motion.speed,C=K.camera.position;cerca=null;let d0=1.75
  for(const d of lista){
   if(!d.puesto)coloca(d);if(d.e==='atado'&&!atado(d,C))continue;const q=d.G&&d.e!=='casa'?d.G.p:d;d.d=hypot(q.x-K.p.x,q.z-K.p.z);const dc=min(d.d,hypot(q.x-C.x,q.z-C.z)),ve=dc<(d.G?.visible?OLVIDA:VE)
   if(!d.G){if(ve&&hace>.12){hace=0;nace(d)}else continue}
   if(d.e!=='atado'&&d.G.visible!==ve){d.G.ve(ve);if(!ve&&d.e!=='mimo'&&d.e!=='palo'){d.va=false;aCasa(d)}}
   if(!ve&&d.e!=='atado')continue
   // De lejos, a menos pasos.
   d.acum=(d.acum||0)+dt;const cada=dc<13||d.e==='mimo'?0:dc<26?1/32:1/15;if(d.acum<cada-.002)continue;const h=min(.2,d.acum);d.acum=0
   d.t+=h;HACE[d.e](d,h,v);if(d.amo&&d.e==='mimo')d.amo.espera=.4;if(d.amo)correa(d,h);d.G.tick(h)
   if(d.d<d0&&PIDEN.includes(d.e)&&d.G.vel<1.2){d0=d.d;cerca=d}}
  if(cerca){sitio.x=cerca.G.p.x;sitio.z=cerca.G.p.z;sitio.altura=.42+cerca.G.r.h}else{sitio.x=0;sitio.z=-999}}
 function limpiar(){for(const d of lista){if(d.correa)d.correa.parent?.remove(d.correa);d.amo=null;d.va=false;if(d.G){aCasa(d);d.G.ve(false)}}cerca=null}
 return {tick,limpiar,lista,por,conoce,nombre,pasa,acaricia,saca,ata,suelta,ladra,libre,get cerca(){return cerca},
  // Para la colección: dónde está ahora cada cual.
  donde(id){const d=por[id];if(!d.puesto)return null;const q=d.G&&d.e!=='casa'?d.G.p:d;return {x:q.x,z:q.z}},
  // El que va de paseo y nadie ve ya puede estar en casa.
  recoge(d){if(d.amo&&!d.amo.seve)M.gentio.baja(d.amo);return !d.amo},
  // Y si lo estás viendo, su gente le suelta la correa para que juegue contigo.
  presta(r=6){
   const d=lista.filter(d=>d.e==='atado'&&d.G.visible&&d.d<r&&conoce(d)).sort((a,b)=>a.d-b.d)[0];if(!d)return null
   const o=d.amo;d.amo=o.can=o.mirada=null;o.rec=RECADOS.find(r=>r.id==='paseo');o.pose.ocupada=null;o.espera=1.4;d.correa.parent?.remove(d.correa);pasa(d,'pide');M.gentio.G.dice(o,HOLAS[idioma(o.ficha.id)].suelta,{dur:2});return d},
  // Quien ya te conoce y está a mano, para jugar.
  amigo:(r=9)=>lista.filter(d=>d.G?.visible&&d.d<r&&conoce(d)&&['pide','sigue','casa'].includes(d.e)&&!d.amo).sort((a,b)=>a.d-b.d)[0]}
}
